import Docker from 'dockerode';

export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  state: string;
  status: string;
  created: number;
  ports: Array<{PrivatePort: number, PublicPort?: number, Type: string}>;
}

export interface ContainerStats {
  containerId: string;
  cpuPercent: number;
  memoryUsage: number;
  memoryLimit: number;
  timestamp: Date;
}

export interface OperationResult {
  success: boolean;
  message: string;
  containerId?: string;
  timestamp: Date;
}

export interface MetricsDataPoint {
  timestamp: number;
  cpu: number;
  memory: {
    used: number;
    limit: number;
  };
}

class DockerService {
  private docker: Docker;
  private available: boolean = false;
  private metricsHistory: Map<string, MetricsDataPoint[]> = new Map();
  private readonly MAX_HISTORY_POINTS = 300; // 10 min * 30 points/min at 2sec interval

  constructor() {
    this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
    // Initialize connection check (fire and forget)
    this.checkConnection();
  }

  private async checkConnection(): Promise<void> {
    try {
      await this.docker.ping();
      this.available = true;
      console.log('Docker connection established');
    } catch (error) {
      this.available = false;
      console.warn('Docker not available:', error instanceof Error ? error.message : error);
    }
  }

  async listContainers(): Promise<ContainerInfo[]> {
    // Always try, don't rely on cached availability flag
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const containers = await this.docker.listContainers({ all: true });

      return containers.map(container => ({
        id: container.Id,
        name: container.Names[0].replace('/', ''),
        image: container.Image,
        state: container.State,
        status: container.Status,
        created: container.Created,
        ports: container.Ports.map(port => ({
          PrivatePort: port.PrivatePort,
          PublicPort: port.PublicPort,
          Type: port.Type,
        })),
      }));
    } catch (error) {
      console.error('Error listing containers:', error instanceof Error ? error.message : error);
      return [];
    }
  }

  async getContainerStats(containerId: string): Promise<ContainerStats | null> {
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const container = this.docker.getContainer(containerId);
      const stats = await container.stats({ stream: false });

      const cpuPercent = this.calculateCPUPercent(stats);
      const memoryUsage = stats.memory_stats?.usage || 0;
      const memoryLimit = stats.memory_stats?.limit || 0;

      // Store in historical metrics
      this.appendMetricsHistory(containerId, cpuPercent, memoryUsage, memoryLimit);

      return {
        containerId,
        cpuPercent,
        memoryUsage,
        memoryLimit,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error(`Error getting stats for container ${containerId}:`, error instanceof Error ? error.message : error);
      return null;
    }
  }

  private appendMetricsHistory(
    containerId: string,
    cpu: number,
    memoryUsed: number,
    memoryLimit: number
  ): void {
    // Get or create history array for this container
    if (!this.metricsHistory.has(containerId)) {
      this.metricsHistory.set(containerId, []);
    }

    const history = this.metricsHistory.get(containerId)!;

    // Create new data point
    const dataPoint: MetricsDataPoint = {
      timestamp: Date.now(),
      cpu,
      memory: {
        used: memoryUsed,
        limit: memoryLimit,
      },
    };

    // Append to history
    history.push(dataPoint);

    // Trim to max points (remove oldest if exceeding limit)
    if (history.length > this.MAX_HISTORY_POINTS) {
      history.shift(); // Remove oldest point
    }
  }

  getMetricsHistory(containerId: string): MetricsDataPoint[] {
    return this.metricsHistory.get(containerId) || [];
  }

  private calculateCPUPercent(stats: any): number {
    // Calculate CPU percentage based on Docker stats API
    // https://docs.docker.com/engine/api/v1.41/#operation/ContainerStats

    const cpuDelta = stats.cpu_stats?.cpu_usage?.total_usage -
                     (stats.precpu_stats?.cpu_usage?.total_usage || 0);
    const systemDelta = stats.cpu_stats?.system_cpu_usage -
                        (stats.precpu_stats?.system_cpu_usage || 0);
    const cpuCount = stats.cpu_stats?.online_cpus || 1;

    if (systemDelta > 0 && cpuDelta > 0) {
      return (cpuDelta / systemDelta) * cpuCount * 100.0;
    }

    return 0;
  }

  async startContainer(containerId: string): Promise<OperationResult> {
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const container = this.docker.getContainer(containerId);
      await container.start();
      return {
        success: true,
        message: 'Container started successfully',
        containerId,
        timestamp: new Date(),
      };
    } catch (error) {
      const message = `Failed to start container: ${error instanceof Error ? error.message : error}`;
      console.error(message);
      return {
        success: false,
        message,
        containerId,
        timestamp: new Date(),
      };
    }
  }

  async stopContainer(containerId: string): Promise<OperationResult> {
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const container = this.docker.getContainer(containerId);
      await container.stop();
      return {
        success: true,
        message: 'Container stopped successfully',
        containerId,
        timestamp: new Date(),
      };
    } catch (error) {
      const message = `Failed to stop container: ${error instanceof Error ? error.message : error}`;
      console.error(message);
      return {
        success: false,
        message,
        containerId,
        timestamp: new Date(),
      };
    }
  }

  async restartContainer(containerId: string): Promise<OperationResult> {
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const container = this.docker.getContainer(containerId);
      await container.restart();
      return {
        success: true,
        message: 'Container restarted successfully',
        containerId,
        timestamp: new Date(),
      };
    } catch (error) {
      const message = `Failed to restart container: ${error instanceof Error ? error.message : error}`;
      console.error(message);
      return {
        success: false,
        message,
        containerId,
        timestamp: new Date(),
      };
    }
  }

  isAvailable(): boolean {
    return this.available;
  }

  async streamLogs(containerId: string, callback: (log: string) => void): Promise<() => void> {
    try {
      // If not yet initialized, do it now
      if (!this.available) {
        await this.docker.ping();
        this.available = true;
      }
      const container = this.docker.getContainer(containerId);

      // Start log stream (follow: true for tail -f behavior)
      const stream = await container.logs({
        follow: true,
        stdout: true,
        stderr: true,
        tail: 100, // Last 100 lines initially
        timestamps: true
      }) as unknown as NodeJS.ReadableStream;

      // Pipe to callback
      stream.on('data', (chunk: Buffer) => {
        callback(chunk.toString('utf-8'));
      });

      // Handle stream errors
      stream.on('error', (error: Error) => {
        console.error(`Log stream error for container ${containerId}:`, error.message);
      });

      // Return cleanup function
      return () => {
        if (stream && typeof (stream as any).destroy === 'function') {
          (stream as any).destroy();
        }
      };
    } catch (error) {
      console.error(`Error starting log stream for container ${containerId}:`, error instanceof Error ? error.message : error);
      throw error;
    }
  }
}

// Export singleton instance
export const dockerService = new DockerService();
