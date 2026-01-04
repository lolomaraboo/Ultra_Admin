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

class DockerService {
  private docker: Docker;
  private available: boolean = false;

  constructor() {
    this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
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
    if (!this.available) {
      console.warn('Docker service unavailable, returning empty container list');
      return [];
    }

    try {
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
    if (!this.available) {
      console.warn('Docker service unavailable, cannot get stats');
      return null;
    }

    try {
      const container = this.docker.getContainer(containerId);
      const stats = await container.stats({ stream: false });

      const cpuPercent = this.calculateCPUPercent(stats);
      const memoryUsage = stats.memory_stats?.usage || 0;
      const memoryLimit = stats.memory_stats?.limit || 0;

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

  isAvailable(): boolean {
    return this.available;
  }
}

// Export singleton instance
export const dockerService = new DockerService();
