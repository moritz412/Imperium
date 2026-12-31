#!/bin/bash
# s2_lauf.sh <gefecht> [1=berühmte Schlacht] : Vorher (origin/main) und Nachher
set -e
git fetch -q --depth 1 origin main; git worktree add -q -f /tmp/m FETCH_HEAD; (cd /tmp/m && python3 dev/tools/bauen.py >/dev/null)
export RUHM=$2
node -r ./cloud.js s2_bild.js $1 nach; VOR_DIR=/tmp/m/dev node -r ./cloud.js s2_bild.js $1 vor
