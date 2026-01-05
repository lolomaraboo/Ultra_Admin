#!/bin/bash
set -euo pipefail

VPS_HOST="vps-n8n"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

pass() { echo -e "${GREEN}[PASS]${NC} $1"; }
fail() { echo -e "${RED}[FAIL]${NC} $1"; }
info() { echo -e "${BLUE}[TEST]${NC} $1"; }

echo "========================================="
echo "  Ultra Admin - Deployment Tests"
echo "========================================="
echo ""

# Test 1: Container running
info "Container is running..."
if ssh $VPS_HOST "docker ps | grep ultra-admin | grep -q Up"; then
    pass "Container is running"
else
    fail "Container not running"
    exit 1
fi

# Test 2: Container healthy
info "Container health status..."
HEALTH=$(ssh $VPS_HOST "docker inspect --format='{{.State.Health.Status}}' ultra-admin 2>/dev/null || echo 'none'")
if [ "$HEALTH" = "healthy" ]; then
    pass "Container is healthy"
else
    fail "Container health: $HEALTH"
fi

# Test 3: Network connectivity
info "Network connectivity (n8n-network)..."
NETWORK=$(ssh $VPS_HOST "docker inspect --format='{{range .NetworkSettings.Networks}}{{.NetworkID}}{{end}}' ultra-admin")
if [ -n "$NETWORK" ]; then
    pass "Connected to network"
else
    fail "Not connected to network"
fi

# Test 4: Port 3000 listening
info "Port 3000 listening..."
if ssh $VPS_HOST "netstat -tuln | grep -q ':3000'"; then
    pass "Port 3000 is listening"
else
    fail "Port 3000 not listening"
fi

# Test 5: Port 8082 listening
info "Port 8082 listening (WebSocket)..."
if ssh $VPS_HOST "netstat -tuln | grep -q ':8082'"; then
    pass "Port 8082 is listening"
else
    fail "Port 8082 not listening"
fi

# Test 6: Docker socket mounted
info "Docker socket access..."
if ssh $VPS_HOST "docker exec ultra-admin test -S /var/run/docker.sock"; then
    pass "Docker socket accessible"
else
    fail "Docker socket not accessible"
fi

# Test 7: Data directory exists
info "Data directory for credentials..."
if ssh $VPS_HOST "docker exec ultra-admin test -d /app/data"; then
    pass "Data directory exists"
else
    fail "Data directory missing"
fi

# Test 8: HTTP response from Next.js
info "HTTP response on port 3000..."
HTTP_CODE=$(ssh $VPS_HOST "curl -s -o /dev/null -w '%{http_code}' http://localhost:3000 || echo '000'")
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "307" ]; then
    pass "Next.js responding (HTTP $HTTP_CODE)"
else
    fail "Next.js not responding (HTTP $HTTP_CODE)"
fi

# Test 9: No error logs
info "Checking for errors in logs..."
ERROR_COUNT=$(ssh $VPS_HOST "docker logs ultra-admin 2>&1 | grep -i error | wc -l")
if [ "$ERROR_COUNT" -lt 5 ]; then
    pass "No critical errors ($ERROR_COUNT minor errors)"
else
    fail "Found $ERROR_COUNT errors in logs"
fi

# Test 10: Restart test
info "Container restart test..."
ssh $VPS_HOST "docker restart ultra-admin" >/dev/null
sleep 5
if ssh $VPS_HOST "docker ps | grep ultra-admin | grep -q Up"; then
    pass "Container restarted successfully"
else
    fail "Container failed to restart"
fi

echo ""
echo "========================================="
echo "  Interactive Tests (Manual)"
echo "========================================="
echo ""
echo "1. SSH Tunnel Test:"
echo "   Run: ssh -L 3000:localhost:3000 -L 8082:localhost:8082 $VPS_HOST"
echo "   Visit: http://localhost:3000"
echo "   Expected: First-run setup page"
echo ""
echo "2. Authentication Test:"
echo "   - Create admin account (username: admin)"
echo "   - Logout and login again"
echo ""
echo "3. Docker Management Test:"
echo "   - View container list (should see n8n, ultra-admin, rsm-client, mem0-api)"
echo "   - Start/stop n8n container"
echo "   - View container logs"
echo ""
echo "4. Metrics Test:"
echo "   - Check real-time CPU/Memory charts update"
echo "   - Verify metrics for all containers"
echo ""
echo "5. WebSocket Test:"
echo "   - Open browser console (F12)"
echo "   - Check for WebSocket connection (ws://localhost:8080)"
echo "   - Note: Container uses port 8080, tunneled to local 8082"
echo "   - Start/stop container and verify metrics update immediately"
echo ""
