#!/bin/bash
# mit.sh <befehl…>: Server sicherstellen, dann ausführen
curl -sI localhost:8772/ >/dev/null || { cd /home/claude/imperium; setsid nohup python3 -m http.server 8772 >/dev/null 2>&1 & sleep 1.5; }
cd /home/claude/imperium/dev/tests; "$@"
