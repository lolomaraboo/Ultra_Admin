import { WebSocketServer, WebSocket } from 'ws';
import { dockerService, ContainerInfo, ContainerStats, OperationResult, MetricsDataPoint } from '../lib/docker-service';

const PORT = 8080;
const METRICS_INTERVAL = 2000; // 2 seconds

interface MetricsMessage {
  type: 'metrics';
  data: {
    containers: ContainerInfo[];
    stats: (ContainerStats | null)[];
  };
}

interface ErrorMessage {
  type: 'error';
  message: string;
}

interface ActionMessage {
  type: 'action';
  action: 'start' | 'stop' | 'restart';
  containerId: string;
}

interface ActionResultMessage {
  type: 'action-result';
  result: OperationResult;
}

interface LogMessage {
  type: 'logs';
  containerId: string;
  log: string;
}

interface SubscribeLogsMessage {
  type: 'subscribe-logs';
  containerId: string;
}

interface UnsubscribeLogsMessage {
  type: 'unsubscribe-logs';
  containerId: string;
}

interface GetHistoryMessage {
  type: 'get-history';
  containerId: string;
}

interface MetricsHistoryMessage {
  type: 'metrics-history';
  containerId: string;
  history: MetricsDataPoint[];
}

type WebSocketMessage = MetricsMessage | ErrorMessage | ActionResultMessage | LogMessage | MetricsHistoryMessage;
type ClientMessage = ActionMessage | SubscribeLogsMessage | UnsubscribeLogsMessage | GetHistoryMessage;

// Track connected clients
const clients = new Set<WebSocket>();

// Track active log streams per client: Map<WebSocket, Map<containerId, cleanup function>>
const clientLogStreams = new Map<WebSocket, Map<string, () => void>>();

// Create WebSocket server
const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server starting on port ${PORT}...`);

// Broadcast message to all connected clients
function broadcast(message: WebSocketMessage): void {
  const data = JSON.stringify(message);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

// Collect and send Docker metrics
async function collectAndSendMetrics(ws?: WebSocket): Promise<void> {
  try {
    // Check if Docker is available
    if (!dockerService.isAvailable()) {
      const errorMessage: ErrorMessage = {
        type: 'error',
        message: 'Docker service unavailable',
      };

      if (ws) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(errorMessage));
        }
      } else {
        broadcast(errorMessage);
      }
      return;
    }

    // Get container list
    const containers = await dockerService.listContainers();

    // Get stats for each container
    const statsPromises = containers.map(container =>
      dockerService.getContainerStats(container.id)
    );
    const stats = await Promise.all(statsPromises);

    // Send metrics
    const metricsMessage: MetricsMessage = {
      type: 'metrics',
      data: {
        containers,
        stats,
      },
    };

    if (ws) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(metricsMessage));
      }
    } else {
      broadcast(metricsMessage);
    }
  } catch (error) {
    console.error('Error collecting metrics:', error instanceof Error ? error.message : error);

    const errorMessage: ErrorMessage = {
      type: 'error',
      message: error instanceof Error ? error.message : 'Unknown error collecting metrics',
    };

    if (ws) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(errorMessage));
      }
    } else {
      broadcast(errorMessage);
    }
  }
}

// Handle new connections
wss.on('connection', (ws: WebSocket) => {
  console.log('Client connected');
  clients.add(ws);

  // Send initial state
  collectAndSendMetrics(ws).catch(error => {
    console.error('Error sending initial state:', error);
  });

  // Start metrics streaming interval
  const metricsInterval = setInterval(() => {
    collectAndSendMetrics(ws).catch(error => {
      console.error('Error in metrics interval:', error);
    });
  }, METRICS_INTERVAL);

  // Handle incoming messages
  ws.on('message', async (data: Buffer) => {
    try {
      const message: ClientMessage = JSON.parse(data.toString());
      console.log('Received message:', message);

      if (message.type === 'action') {
        // Handle container control action
        const { action, containerId } = message;
        console.log(`Processing action: ${action} on container ${containerId}`);

        let result: OperationResult;

        switch (action) {
          case 'start':
            result = await dockerService.startContainer(containerId);
            break;
          case 'stop':
            result = await dockerService.stopContainer(containerId);
            break;
          case 'restart':
            result = await dockerService.restartContainer(containerId);
            break;
          default:
            result = {
              success: false,
              message: `Unknown action: ${action}`,
              containerId,
              timestamp: new Date(),
            };
        }

        // Broadcast result to all clients
        const actionResultMessage: ActionResultMessage = {
          type: 'action-result',
          result,
        };
        broadcast(actionResultMessage);

        // Immediately send updated metrics to reflect state change
        await collectAndSendMetrics();
      } else if (message.type === 'subscribe-logs') {
        // Handle log subscription
        const { containerId } = message;
        console.log(`Subscribing to logs for container ${containerId}`);

        try {
          // Start log stream
          const cleanup = await dockerService.streamLogs(containerId, (log: string) => {
            // Send log to this specific client only (not broadcast)
            if (ws.readyState === WebSocket.OPEN) {
              const logMessage: LogMessage = {
                type: 'logs',
                containerId,
                log,
              };
              ws.send(JSON.stringify(logMessage));
            }
          });

          // Track the cleanup function for this stream
          if (!clientLogStreams.has(ws)) {
            clientLogStreams.set(ws, new Map());
          }
          clientLogStreams.get(ws)!.set(containerId, cleanup);

          console.log(`Log stream started for container ${containerId}`);
        } catch (error) {
          console.error(`Error subscribing to logs for ${containerId}:`, error instanceof Error ? error.message : error);

          const errorMessage: ErrorMessage = {
            type: 'error',
            message: `Failed to subscribe to logs: ${error instanceof Error ? error.message : 'Unknown error'}`,
          };

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(errorMessage));
          }
        }
      } else if (message.type === 'unsubscribe-logs') {
        // Handle log unsubscription
        const { containerId } = message;
        console.log(`Unsubscribing from logs for container ${containerId}`);

        const streams = clientLogStreams.get(ws);
        if (streams) {
          const cleanup = streams.get(containerId);
          if (cleanup) {
            cleanup(); // Stop the stream
            streams.delete(containerId);
            console.log(`Log stream stopped for container ${containerId}`);
          }
        }
      } else if (message.type === 'get-history') {
        // Handle metrics history request
        const { containerId } = message;
        console.log(`Fetching metrics history for container ${containerId}`);

        try {
          const history = dockerService.getMetricsHistory(containerId);

          const historyMessage: MetricsHistoryMessage = {
            type: 'metrics-history',
            containerId,
            history,
          };

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(historyMessage));
            console.log(`Sent ${history.length} historical data points for container ${containerId}`);
          }
        } catch (error) {
          console.error(`Error fetching history for ${containerId}:`, error instanceof Error ? error.message : error);

          const errorMessage: ErrorMessage = {
            type: 'error',
            message: `Failed to fetch metrics history: ${error instanceof Error ? error.message : 'Unknown error'}`,
          };

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(errorMessage));
          }
        }
      }
    } catch (error) {
      console.error('Error parsing message:', error instanceof Error ? error.message : error);
    }
  });

  // Handle disconnect
  ws.on('close', () => {
    console.log('Client disconnected');
    clearInterval(metricsInterval);

    // Cleanup all log streams for this client
    const streams = clientLogStreams.get(ws);
    if (streams) {
      streams.forEach((cleanup, containerId) => {
        console.log(`Cleaning up log stream for container ${containerId}`);
        cleanup();
      });
      clientLogStreams.delete(ws);
    }

    clients.delete(ws);
  });

  // Handle errors
  ws.on('error', (error: Error) => {
    console.error('WebSocket error:', error.message);
    clearInterval(metricsInterval);

    // Cleanup all log streams for this client
    const streams = clientLogStreams.get(ws);
    if (streams) {
      streams.forEach((cleanup) => cleanup());
      clientLogStreams.delete(ws);
    }

    clients.delete(ws);
  });
});

// Handle server errors
wss.on('error', (error: Error) => {
  console.error('WebSocket server error:', error.message);
});

// Handle server start
wss.on('listening', () => {
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down WebSocket server...');
  wss.close(() => {
    console.log('WebSocket server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\nShutting down WebSocket server...');
  wss.close(() => {
    console.log('WebSocket server closed');
    process.exit(0);
  });
});
