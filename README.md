# Ultra Admin

A centralized dashboard for monitoring and managing all services on your VPS from a modern web interface.

## Overview

Ultra Admin is a comprehensive VPS management dashboard built with Next.js 16, React 19, and Tailwind CSS V4. It provides real-time monitoring, service control, and a unified view of all your deployed services in one elegant interface.

## Tech Stack

- **Frontend**: Next.js 16.0.10 + React 19.2.0
- **Styling**: Tailwind CSS V4.1.17
- **UI Components**: TailAdmin template (500+ components)
- **Deployment**: Docker + Docker Compose
- **Runtime**: Node.js 20 Alpine (optimized for VPS)

## Quick Start

### Development Mode

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Open browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Production Build

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm start
   ```

## Docker Deployment

### Local Docker Build

1. **Build Docker image**:
   ```bash
   docker build -t ultra-admin:latest .
   ```

2. **Run container**:
   ```bash
   docker run -p 3000:3000 ultra-admin:latest
   ```

### Docker Compose (Recommended)

1. **Start services**:
   ```bash
   docker-compose up -d
   ```

2. **Stop services**:
   ```bash
   docker-compose down
   ```

3. **View logs**:
   ```bash
   docker-compose logs -f ultra-admin
   ```

## VPS Deployment

### Prerequisites

- Docker and Docker Compose installed on VPS
- SSH access to VPS
- Port 3000 available (or configure different port in docker-compose.yml)

### Deployment Steps

1. **Transfer files to VPS**:
   ```bash
   rsync -avz --exclude 'node_modules' --exclude '.next' \
     ./ user@your-vps:/path/to/ultra-admin/
   ```

2. **SSH into VPS**:
   ```bash
   ssh user@your-vps
   cd /path/to/ultra-admin
   ```

3. **Build and start with Docker Compose**:
   ```bash
   docker-compose up -d --build
   ```

4. **Access via SSH tunnel** (localhost only):
   ```bash
   ssh -L 3000:localhost:3000 user@your-vps
   ```
   Then open [http://localhost:3000](http://localhost:3000) on your local machine.

### Environment Variables

Create a `.env` file for production settings:

```env
NODE_ENV=production
PORT=3000
# Add more environment variables as needed in future phases
```

## Project Structure

```
Ultra_Admin/
├── src/                 # Source code
│   ├── app/            # Next.js App Router pages
│   ├── components/     # React components
│   └── types/          # TypeScript types
├── public/             # Static assets
├── .planning/          # Project planning documents
├── Dockerfile          # Multi-stage Docker build
├── docker-compose.yml  # Docker Compose configuration
├── next.config.ts      # Next.js configuration
├── tailwind.config.ts  # Tailwind CSS configuration
└── package.json        # Dependencies and scripts
```

## Available Scripts

- `npm run dev` - Start development server (with hot reload)
- `npm run build` - Build production application
- `npm start` - Start production server
- `npm run lint` - Run ESLint for code quality

## Docker Image Details

- **Base Image**: node:20-alpine (lightweight)
- **Build Type**: Multi-stage (optimized for size)
- **Image Size**: ~317MB (disk usage)
- **Content Size**: ~81MB (compressed)
- **Security**: Non-root user (nextjs:nodejs)
- **Health Check**: Enabled (30s interval)

## Performance Optimizations

- Standalone Next.js output for minimal runtime
- Alpine Linux base (reduced image size)
- Multi-stage Docker build (only production dependencies)
- Static page pre-rendering where possible
- Turbopack for faster builds

## Security Features

- Non-root container user (UID 1001)
- No sensitive files in Docker image (.dockerignore)
- Localhost-only access via SSH tunnel
- Production environment isolation

## Future Phases

This is Phase 1 (Foundation & Setup). Upcoming phases will add:

- **Phase 2**: Backend Infrastructure (API, WebSocket, service auto-detection)
- **Phase 3**: Dashboard UI (sidebar navigation, hierarchical view)
- **Phase 4**: Service Management (start/stop/restart controls)
- **Phase 5**: Monitoring & Metrics (real-time stats, logs, graphs)
- **Phase 6**: Authentication & Security (login system, session management)

## Troubleshooting

### Build Errors

If you encounter build errors:
1. Clear Next.js cache: `rm -rf .next`
2. Clear node_modules: `rm -rf node_modules && npm install`
3. Check Node.js version: `node --version` (should be 18+ or 20+)

### Docker Build Issues

If Docker build fails:
1. Check Docker is running: `docker ps`
2. Clear Docker cache: `docker builder prune`
3. Rebuild without cache: `docker build --no-cache -t ultra-admin:dev .`

### Port Already in Use

If port 3000 is occupied:
1. Find process: `lsof -i :3000`
2. Kill process: `kill -9 <PID>`
3. Or use different port in docker-compose.yml

## License

Based on TailAdmin template (MIT License).

## Support

For issues and questions, refer to:
- Project planning: `.planning/` directory
- TailAdmin documentation: [https://tailadmin.com](https://tailadmin.com)
- Next.js documentation: [https://nextjs.org/docs](https://nextjs.org/docs)

---

**Status**: Phase 1 Complete - Foundation established, ready for Phase 2 (Backend Infrastructure)
