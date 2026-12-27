#!/bin/bash
# mit.sh <befehl…>: Server sicherstellen, dann ausführen (Sperre: nur ein Browserlauf gleichzeitig)
curl -sI localhost:8772/ >/dev/null || { cd /home/claude/imperium; setsid nohup python3 -m http.server 8772 >/dev/null 2>&1 9>&- & sleep 1.5; }
curl -sI localhost:8792/ >/dev/null || { bash /tmp/srv.sh >/dev/null 2>&1; sleep 1.5; }
cd /home/claude/imperium/dev/tests; exec flock ${PWLOCK:-/tmp/pw.lock} "$@"
