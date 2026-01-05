#!/bin/bash
set -euo pipefail

# Configuration
VPS_HOST="vps-n8n"
VPS_DIR="/opt/ultra-admin"
LOCAL_DIR="/Users/marabook_m1/Documents/APP_HOME/Ultra_Admin"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info() { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }

echo "========================================="
echo "  Ultra Admin - VPS Deployment"
echo "========================================="
echo ""

# Step 1: Check VPS connectivity
info "Testing SSH connection to $VPS_HOST..."
if ! ssh -q $VPS_HOST exit 2>/dev/null; then
    error "Cannot connect to $VPS_HOST"
    echo "Try: ssh $VPS_HOST"
    exit 1
fi
success "SSH connection OK"
echo ""

# Step 2: Check port availability
info "Checking port availability on VPS..."
PORTS_IN_USE=$(ssh $VPS_HOST "netstat -tuln | grep -E ':(3000|8082)' || true")
if [ -n "$PORTS_IN_USE" ]; then
    warn "Ports already in use on VPS:"
    echo "$PORTS_IN_USE"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    [[ ! $REPLY =~ ^[Yy]$ ]] && exit 1
else
    success "Ports 3000 and 8082 available"
fi
echo ""

# Step 3: Check n8n_n8n-network exists
info "Verifying n8n_n8n-network exists..."
if ! ssh $VPS_HOST "docker network inspect n8n_n8n-network &>/dev/null"; then
    error "n8n_n8n-network does not exist on VPS"
    echo "Available networks:"
    ssh $VPS_HOST "docker network ls"
    exit 1
fi
success "n8n_n8n-network exists"
echo ""

# Step 4: Create directory structure
info "Creating directory structure on VPS..."
ssh $VPS_HOST "mkdir -p $VPS_DIR/data"
success "Directory created: $VPS_DIR"
echo ""

# Step 5: Transfer files using rsync
info "Transferring files to VPS (excluding node_modules, .next)..."
rsync -avz --progress \
    --exclude 'node_modules' \
    --exclude '.next' \
    --exclude '.git' \
    --exclude '.claude' \
    --exclude '.planning' \
    --exclude 'data/credentials.json' \
    --exclude '*.log' \
    --exclude '.DS_Store' \
    "$LOCAL_DIR/" \
    "$VPS_HOST:$VPS_DIR/"
success "Files transferred"
echo ""

# Step 6: Copy VPS-specific docker-compose
info "Setting up VPS docker-compose configuration..."
ssh $VPS_HOST "cd $VPS_DIR && cp docker-compose.vps.yml docker-compose.yml"
success "docker-compose.yml configured"
echo ""

# Step 7: Build Docker image on VPS
info "Building Docker image on VPS (this may take 5-10 minutes)..."
ssh $VPS_HOST "cd $VPS_DIR && docker compose build --no-cache"
success "Docker image built"
echo ""

# Step 8: Start container
info "Starting Ultra Admin container..."
ssh $VPS_HOST "cd $VPS_DIR && docker compose up -d"
success "Container started"
echo ""

# Step 9: Wait for healthcheck
info "Waiting for container to be healthy (max 60s)..."
for i in {1..20}; do
    HEALTH=$(ssh $VPS_HOST "docker inspect --format='{{.State.Health.Status}}' ultra-admin 2>/dev/null || echo 'starting'")
    if [ "$HEALTH" = "healthy" ]; then
        success "Container is healthy"
        break
    fi
    echo "  Health status: $HEALTH (attempt $i/20)"
    sleep 3
done
echo ""

# Step 10: Show container status
info "Container status:"
ssh $VPS_HOST "docker ps -f name=ultra-admin"
echo ""

# Step 11: Show logs
info "Recent logs:"
ssh $VPS_HOST "docker logs --tail 20 ultra-admin"
echo ""

# Final instructions
echo "========================================="
echo "  Deployment Complete!"
echo "========================================="
echo ""
echo "SSH Tunnel setup:"
echo "  ssh -L 3000:localhost:3000 -L 8082:localhost:8082 $VPS_HOST"
echo ""
echo "Access in browser:"
echo "  http://localhost:3000"
echo ""
echo "Note: WebSocket uses container port 8080, tunneled to local port 8082"
echo "      (VPS ports: 8080=rsm-client, 8081=mem0-api)"
echo ""
echo "Useful commands:"
echo "  ssh $VPS_HOST 'docker logs -f ultra-admin'    # Follow logs"
echo "  ssh $VPS_HOST 'cd $VPS_DIR && docker compose restart'  # Restart"
echo "  ssh $VPS_HOST 'cd $VPS_DIR && docker compose down'     # Stop"
echo ""
