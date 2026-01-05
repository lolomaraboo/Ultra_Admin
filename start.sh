#!/bin/sh
set -e

# Start WebSocket server in background
echo "Starting WebSocket server on port 8080..."
npm run ws-server &

# Start Next.js server in foreground
echo "Starting Next.js server on port 3000..."
exec node server.js
