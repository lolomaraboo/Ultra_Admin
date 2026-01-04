# Phase 2 Discovery: Backend Infrastructure

## Research Date
2026-01-03

## Technologies Researched

### 1. Docker API Client

**Options Compared:**
- **dockerode** (community-maintained)
- **@docker/node-sdk** (official Docker SDK)
- Note: `@docker/sdk` is deprecated/specialized for Azure integration only

**Recommendation:** **dockerode**

**Rationale:**

**Maturity & Adoption:**
- 2,062,083 weekly downloads vs minimal adoption for @docker/node-sdk
- 4,731 GitHub stars, battle-tested in production
- 1,157 other projects in npm registry using dockerode
- Active maintenance: v4.0.9 published 3 months ago (as of Jan 2026)

**TypeScript Support:**
- @types/dockerode v3.3.47 (published 1 month ago)
- Well-maintained type definitions from DefinitelyTyped
- @docker/node-sdk has native TypeScript but lacks ecosystem maturity

**API Completeness:**
- Feature-rich: ALL Docker Remote API features implemented and tested
- Stream support: Passes through Docker streams without breaking them
- Stream demux: Optional stream demultiplexing for logs/stats
- Dual interface: Callback and Promise-based APIs

**Performance Considerations:**
- Lightweight wrapper over Docker Remote API
- Direct access to streaming stats (CPU, memory, I/O)
- Known issue: Stream option for container.stats is hardcoded to true (manageable)

**Usage Example:**
```typescript
import Docker from 'dockerode';

const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// List containers
const containers = await docker.listContainers({ all: true });

// Get container stats (streaming)
const container = docker.getContainer(containerId);
const statsStream = await container.stats({ stream: true });

statsStream.on('data', (chunk) => {
  const stats = JSON.parse(chunk.toString());
  const cpuPercent = calculateCPUPercent(stats);
  const memoryUsage = stats.memory_stats.usage;
  // Push to WebSocket...
});

// Container control
await container.start();
await container.stop();
await container.restart();
```

**Sources:**
- [dockerode on npm](https://www.npmjs.com/package/dockerode)
- [dockerode GitHub](https://github.com/apocas/dockerode)
- [Docker Stats API](https://docs.docker.com/reference/cli/docker/container/stats/)
- [npm trends comparison](https://npmtrends.com/dockerode-vs-node-docker-api)

---

### 2. WebSocket Library

**Options Compared:**
- **socket.io** (feature-rich, automatic reconnection)
- **ws** (lightweight, raw WebSocket)
- **Next.js native** (not available as of Next.js 16)

**Recommendation:** **ws** (with custom server setup)

**Rationale:**

**Performance Benchmarks (2025-2026):**
- ws: 44,000+ messages/second at 1000 clients
- socket.io: 27,152 messages/second at 1000 clients
- ws provides 62% higher throughput

**Resource Efficiency (Critical for VPS):**
- ws: Lightweight, minimal overhead
- socket.io: ~2 GB memory for 10,000 connections
- WebSockets generally more efficient than polling for real-time monitoring

**Latency:**
- ws: Lower latency due to raw binary protocol
- socket.io: Custom event-based structure adds serialization overhead
- For metrics streaming, raw speed is prioritized

**Next.js 16 Compatibility:**
- No native WebSocket support in Next.js 16 (as of Jan 2026)
- Requires custom server alongside Next.js
- API routes are HTTP/HTTPS only (no WebSocket upgrade)

**Trade-offs Accepted:**
- Manual reconnection logic (vs socket.io auto-reconnect)
- Manual room/namespace management (vs socket.io built-in)
- Worth it for 62% performance gain and lower memory footprint

**Hybrid Approach Considered:**
- Could use ws for metrics streaming (high-frequency)
- Use socket.io for control commands (low-frequency) if needed
- Initial implementation: ws only for simplicity

**Usage Pattern:**
```typescript
// app/api/ws/route.ts (custom server needed)
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Client connected');

  // Send metrics every 2 seconds
  const interval = setInterval(async () => {
    const metrics = await collectDockerMetrics();
    ws.send(JSON.stringify(metrics));
  }, 2000);

  ws.on('close', () => {
    clearInterval(interval);
    console.log('Client disconnected');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clearInterval(interval);
  });
});
```

**Client-side:**
```typescript
// hooks/useMetrics.ts
const ws = new WebSocket('ws://localhost:8080');

ws.onmessage = (event) => {
  const metrics = JSON.parse(event.data);
  updateDashboard(metrics);
};

ws.onerror = () => {
  // Implement exponential backoff reconnection
  setTimeout(reconnect, backoffDelay);
};
```

**Sources:**
- [ws vs socket.io performance comparison](https://dev.to/alex_aslam/nodejs-websockets-when-to-use-ws-vs-socketio-and-why-we-switched-di9)
- [WebSocket vs Socket.IO Guide](https://ably.com/topic/socketio-vs-websocket)
- [Next.js WebSocket discussion](https://github.com/vercel/next.js/discussions/14950)
- [Streaming in Next.js 15: WebSockets vs SSE](https://hackernoon.com/streaming-in-nextjs-15-websockets-vs-server-sent-events)

---

### 3. Service Detection Strategy

**Docker Containers:**

**API Approach:**
```typescript
import Docker from 'dockerode';

async function detectDockerContainers() {
  const docker = new Docker({ socketPath: '/var/run/docker.sock' });

  const containers = await docker.listContainers({ all: true });

  return containers.map(container => ({
    id: container.Id,
    name: container.Names[0].replace('/', ''),
    image: container.Image,
    state: container.State, // running, exited, paused
    status: container.Status,
    created: container.Created,
    ports: container.Ports,
  }));
}
```

**systemd Services:**

**exec Approach (Recommended for simplicity):**
```typescript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function detectSystemdServices() {
  // List all services
  const { stdout } = await execAsync('systemctl list-units --type=service --all --no-pager --plain');

  const services = stdout
    .split('\n')
    .filter(line => line.includes('.service'))
    .map(line => {
      const parts = line.trim().split(/\s+/);
      return {
        name: parts[0],
        load: parts[1],
        active: parts[2],
        sub: parts[3],
        description: parts.slice(4).join(' '),
      };
    });

  return services;
}

async function getServiceStatus(serviceName: string) {
  const { stdout } = await execAsync(`systemctl status ${serviceName} --no-pager`);
  return parseSystemctlOutput(stdout);
}
```

**D-Bus Approach (Alternative - more complex but more efficient):**
```typescript
import dbus from 'dbus-next';

async function listSystemdServicesViaDbus() {
  const bus = dbus.systemBus();
  const systemd = await bus.getProxyObject(
    'org.freedesktop.systemd1',
    '/org/freedesktop/systemd1'
  );

  const manager = systemd.getInterface('org.freedesktop.systemd1.Manager');
  const units = await manager.ListUnits();

  return units.filter(unit => unit[0].endsWith('.service'));
}
```

**Comparison - exec vs D-Bus:**
- **exec:** Simpler implementation, familiar syntax, easier debugging
- **D-Bus:** More efficient (no process spawning), real-time notifications possible
- **Recommendation:** Start with exec, migrate to D-Bus if performance is an issue

**Process Detection (Node.js/Python standalone apps):**

```typescript
import psList from 'ps-list';

async function detectNodePythonProcesses() {
  const processes = await psList();

  const nodeProcesses = processes.filter(p =>
    p.name === 'node' || p.cmd?.includes('node')
  );

  const pythonProcesses = processes.filter(p =>
    p.name === 'python' || p.name === 'python3' || p.cmd?.includes('python')
  );

  return {
    node: nodeProcesses.map(p => ({
      pid: p.pid,
      name: p.name,
      cmd: p.cmd,
      cpu: p.cpu,
      memory: p.memory,
    })),
    python: pythonProcesses.map(p => ({
      pid: p.pid,
      name: p.name,
      cmd: p.cmd,
      cpu: p.cpu,
      memory: p.memory,
    })),
  };
}
```

**Libraries:**
- **ps-list:** Cross-platform, returns pid, name, cmd, cpu, memory (limited on Windows)
- **ps-node:** Uses `ps` on Linux/Mac, `wmic` on Windows
- **process-list:** Wraps ps command, Promise-based

**Auto-Detection Flow:**

```
1. Docker Detection (Priority 1)
   └─> dockerode.listContainers()
       └─> Store: { type: 'docker', id, name, state, ... }

2. systemd Detection (Priority 2)
   └─> systemctl list-units --type=service
       └─> Filter known services (nginx, postgresql, redis, etc.)
       └─> Store: { type: 'systemd', name, active, sub, ... }

3. Process Detection (Priority 3)
   └─> ps-list()
       └─> Filter Node.js/Python processes
       └─> Match against known patterns (pm2, gunicorn, uvicorn)
       └─> Store: { type: 'process', pid, cmd, cpu, memory, ... }

4. Deduplication
   └─> Remove processes already tracked by Docker/systemd
       └─> Match by port, PID, or command pattern

5. Persistence
   └─> Save to database with auto-discovery metadata
       └─> Mark auto-discovered vs manually added
```

**Storage Schema:**
```typescript
interface Service {
  id: string;
  type: 'docker' | 'systemd' | 'process';
  name: string;
  displayName?: string;
  autoDiscovered: boolean;
  discoveredAt: Date;
  lastSeen: Date;

  // Docker-specific
  containerId?: string;
  image?: string;

  // systemd-specific
  unitName?: string;

  // Process-specific
  pid?: number;
  cmd?: string;

  // Common
  status: 'running' | 'stopped' | 'error';
  enabled: boolean; // User can disable tracking
}
```

**Sources:**
- [systemd D-Bus documentation](https://www.freedesktop.org/wiki/Software/systemd/dbus/)
- [dbus-next GitHub](https://github.com/dbusjs/node-dbus-next)
- [ps-list on npm](https://www.npmjs.com/package/ps-list)
- [systemd Docker monitoring](https://gist.github.com/maxivak/859c5b01a81a150082838b4ef1b9b789)

---

### 4. Real-Time Architecture

**Chosen Approach:** **WebSocket with Hybrid Polling Fallback**

**Primary: WebSocket Streaming**

**Connection Pattern:**
```
Client (Dashboard)
   │
   ├─> HTTP: Initial page load (Next.js SSR)
   │
   └─> WebSocket: ws://vps-host:8080
       │
       ├─> Connection established
       │   └─> Server: Send initial state (all services)
       │
       ├─> Metrics Stream (2s interval)
       │   └─> Server pushes: { docker: [...], systemd: [...], processes: [...] }
       │
       ├─> Event-driven updates
       │   └─> Container start/stop → immediate push
       │
       └─> Reconnection logic
           └─> Exponential backoff: 1s, 2s, 4s, 8s, max 30s
```

**Server Architecture:**
```typescript
// server/ws-server.ts
import { WebSocketServer } from 'ws';
import Docker from 'dockerode';

const wss = new WebSocketServer({ port: 8080 });
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Track active connections
const clients = new Set<WebSocket>();

wss.on('connection', (ws) => {
  clients.add(ws);

  // Send initial state
  sendInitialState(ws);

  // Start metrics streaming
  const metricsInterval = setInterval(() => {
    collectAndSendMetrics(ws);
  }, 2000);

  ws.on('message', (data) => {
    handleClientCommand(ws, data);
  });

  ws.on('close', () => {
    clearInterval(metricsInterval);
    clients.delete(ws);
  });
});

// Docker event listener (real-time container events)
docker.getEvents((err, stream) => {
  if (err) return console.error(err);

  stream.on('data', (chunk) => {
    const event = JSON.parse(chunk.toString());

    if (event.Type === 'container') {
      // Broadcast to all clients
      broadcast({ type: 'docker-event', event });
    }
  });
});

function broadcast(message: any) {
  const data = JSON.stringify(message);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}
```

**Hybrid Fallback: Polling**

For environments where WebSocket is blocked (corporate firewalls, etc.):

```typescript
// app/api/metrics/route.ts
export async function GET() {
  const metrics = await collectAllMetrics();
  return Response.json(metrics);
}

// Client-side polling (if WebSocket fails)
const useFallbackPolling = () => {
  useEffect(() => {
    const interval = setInterval(async () => {
      const response = await fetch('/api/metrics');
      const metrics = await response.json();
      updateDashboard(metrics);
    }, 5000); // 5s for polling (less frequent than WebSocket)

    return () => clearInterval(interval);
  }, []);
};
```

**Resource Considerations (VPS Constraints):**

**Memory Usage:**
- ws: ~1-2 KB per connection (lightweight)
- Expected connections: 1-5 concurrent users (small VPS)
- Total overhead: ~10 KB + message buffers
- Docker stats streaming: ~100-500 KB depending on container count

**CPU Usage:**
- WebSocket idle: Minimal (event-driven)
- Metrics collection (2s interval):
  - dockerode.listContainers(): ~5-10ms
  - Container stats parsing: ~1-2ms per container
  - systemctl exec: ~20-50ms
  - ps-list: ~10-20ms
- Total per cycle: ~50-100ms for 5 containers

**Network Bandwidth:**
- Metrics payload: ~1-5 KB per update (JSON)
- Frequency: 0.5 Hz (every 2 seconds)
- Bandwidth: ~2.5 KB/s per client
- For 5 clients: ~12.5 KB/s (negligible)

**Optimization Strategies:**

1. **Lazy Loading:** Only stream stats for visible/enabled services
2. **Compression:** Use gzip for WebSocket messages (ws supports)
3. **Throttling:** Reduce frequency when browser tab is hidden
4. **Delta Updates:** Send only changed values, not full state
5. **Connection Pooling:** Reuse Docker API connections

**Server-Sent Events (SSE) - Considered but Rejected:**
- Pros: Simpler than WebSocket, auto-reconnect, HTTP-based
- Cons: Known issues with Next.js API routes (chunks not sent until res.end())
- Cons: Unidirectional (no client commands)
- Verdict: Not suitable for Next.js 16

**Implementation Phases:**

```
Phase 2.1: WebSocket Server Setup
└─> Custom Node.js server with ws
    └─> Basic connection handling
    └─> Initial state broadcast

Phase 2.2: Docker Metrics Streaming
└─> Integrate dockerode
    └─> Container list + stats
    └─> Event-driven updates

Phase 2.3: systemd Integration
└─> exec-based service detection
    └─> Status monitoring

Phase 2.4: Client Reconnection
└─> Exponential backoff
    └─> State reconciliation

Phase 2.5: Fallback Polling (Optional)
└─> HTTP API route
    └─> Auto-detect WebSocket failure
```

**Sources:**
- [WebSocket vs Polling performance](https://ably.com/blog/websockets-vs-long-polling)
- [Scaling WebSockets](https://dyte.io/blog/scaling-websockets-to-millions/)
- [Real-time monitoring with WebSockets](https://dev.to/joybtw/real-time-server-monitoring-with-go-and-websockets-23bj)
- [VPS resource monitoring guide](https://www.videosdk.live/developer-hub/websocket/long-polling-vs-websocket)

---

## Implementation Notes

### Critical Considerations

**Docker Socket Security:**
- `/var/run/docker.sock` requires root/docker group permissions
- VPS user must be in `docker` group: `sudo usermod -aG docker $USER`
- Alternatively: Run WebSocket server as systemd service with proper permissions
- Never expose Docker socket directly to clients (API abstraction required)

**systemd Access:**
- `systemctl` commands may require sudo depending on VPS setup
- Consider: Create systemd service for WebSocket server with appropriate permissions
- D-Bus access: Requires `dbus-next` native dependencies (more complex deployment)

**VPS Resource Constraints:**
- Typical VPS: 1-2 GB RAM, 1-2 CPU cores
- Keep WebSocket connections < 10 concurrent
- Implement connection limits to prevent resource exhaustion
- Monitor server memory usage with built-in metrics

**Next.js Deployment:**
- Custom server required = No Vercel deployment (use VPS/Docker)
- Dockerfile must run both Next.js and WebSocket server
- Consider: Single Node.js process with Next.js custom server + ws
- Port configuration: Next.js (3000), WebSocket (8080)

**Known Issues:**

1. **dockerode stats stream:** `isStream` hardcoded to `true`
   - Workaround: Manually close stream after single read if needed
   - For real-time: Keep stream open, handle properly on cleanup

2. **Next.js SSE limitations:** `res.write()` doesn't flush until `res.end()`
   - Solution: Use WebSocket instead of SSE for real-time

3. **ps-list Windows limitations:** cpu, memory, path not available
   - Impact: Low (target platform is Linux VPS)

4. **systemctl parsing:** Output format may vary by systemd version
   - Solution: Use `--plain --no-pager` flags for consistent output

**Error Handling:**

```typescript
// Docker connection failure
try {
  await docker.ping();
} catch (error) {
  // Fallback: Disable Docker monitoring, show error in UI
  console.error('Docker not available:', error);
}

// WebSocket reconnection
ws.addEventListener('close', () => {
  setTimeout(() => reconnect(), backoff);
});

// systemctl failure
try {
  await execAsync('systemctl status nginx');
} catch (error) {
  // Service doesn't exist or systemd unavailable
  return { status: 'unknown', error: error.message };
}
```

**Security Considerations:**

1. **Authentication:** Implement auth before exposing WebSocket endpoint
2. **Rate Limiting:** Prevent metrics API abuse
3. **Input Validation:** Sanitize service names in systemctl commands (prevent injection)
4. **CORS:** Configure WebSocket origin restrictions
5. **HTTPS/WSS:** Use secure WebSocket (wss://) in production

---

### Next Steps for Planning

**Task Breakdown for PLAN.md:**

1. **Setup Docker API Client**
   - Install dockerode + @types/dockerode
   - Create Docker service wrapper
   - Implement container listing
   - Test stats streaming

2. **Build WebSocket Server**
   - Install ws library
   - Create custom server alongside Next.js
   - Implement connection handling
   - Add basic authentication

3. **Integrate Docker Metrics**
   - Connect Docker service to WebSocket
   - Stream container stats (CPU, memory)
   - Handle Docker events (start/stop)
   - Implement error handling

4. **Add systemd Detection**
   - Create systemd service wrapper (exec-based)
   - List all services
   - Get service status
   - Parse systemctl output

5. **Implement Process Detection**
   - Install ps-list
   - Detect Node.js/Python processes
   - Filter and deduplicate
   - Integrate with WebSocket stream

6. **Client-side WebSocket Integration**
   - Create useWebSocket hook
   - Implement reconnection logic
   - Add exponential backoff
   - Handle connection states (connecting, connected, disconnected)

7. **Database Schema**
   - Create Service model
   - Auto-discovery metadata
   - User preferences (enabled/disabled services)

8. **Testing**
   - Unit tests: Docker service wrapper
   - Integration tests: WebSocket server
   - E2E tests: Client reconnection
   - Load testing: Multiple clients

9. **Documentation**
   - API documentation
   - Deployment guide (Docker permissions)
   - Troubleshooting guide

**Priority Order:**
1. Docker API integration (P0 - core functionality)
2. WebSocket server (P0 - real-time foundation)
3. systemd detection (P1 - important but not critical)
4. Process detection (P2 - nice to have)
5. Fallback polling (P2 - optional resilience)

**Research Gaps to Address in Planning:**
- Authentication strategy (JWT, session-based?)
- Database choice (SQLite, PostgreSQL?)
- Deployment strategy (Docker Compose, systemd service?)
- Monitoring interval tuning (2s optimal or adjustable?)

**Technical Debt Considerations:**
- Start with exec-based systemd (simpler)
- Migrate to D-Bus if performance is an issue
- Implement basic reconnection first
- Add advanced features (compression, delta updates) later
