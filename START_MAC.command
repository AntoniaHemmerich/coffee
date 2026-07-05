#!/bin/bash
cd "$(dirname "$0")" || exit 1

PORT=4173
URL="http://127.0.0.1:${PORT}/index.html"
LOG_FILE="/tmp/kaffee-journey-server.log"

if lsof -iTCP:${PORT} -sTCP:LISTEN >/dev/null 2>&1; then
  open "$URL"
  exit 0
fi

python3 -m http.server "$PORT" > "$LOG_FILE" 2>&1 &
SERVER_PID=$!

sleep 1
open "$URL"

echo "Kaffee Journey laeuft unter: $URL"
echo "Dieses Fenster offen lassen, solange die Website genutzt wird."
echo "Zum Beenden: Ctrl + C"

wait "$SERVER_PID"
