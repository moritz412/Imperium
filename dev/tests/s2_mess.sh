#!/bin/bash
# Speicher vorher (origin/main) und nachher: s2_mess.sh <stufe> <szenen>
set -e
git fetch -q --depth 1 origin main; git worktree add -q -f /tmp/m FETCH_HEAD; (cd /tmp/m && python3 dev/tools/bauen.py >/dev/null)
echo "=== NACHHER"; node -r ./cloud.js speicher_mess.js $1 $2
echo "=== VORHER"; rm -rf /tmp/m/dev/tests/node_modules; cp -r /tmp/m/dev/proto/schlacht_spiel.html /tmp/schl_vor.html; cp /tmp/schl_vor.html ../proto/schlacht_spiel.html; HTML=/tmp/m/dev/imperium.html node -r ./cloud.js speicher_mess.js $1 $2
