#!/bin/bash
# Starts both the backend (port 5001) and frontend (port 5173) together.
# Stop everything by pressing Ctrl+C in this terminal.

cd "$(dirname "$0")"

echo "Starting backend..."
(cd server && npm run dev) &
BACKEND_PID=$!

echo "Starting frontend..."
(cd client && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5001/api/health"
echo ""

# Wait until one of them stops, then stop the other too.
trap 'kill $BACKEND_PID $FRONTEND_PID 2>/dev/null' EXIT
wait
