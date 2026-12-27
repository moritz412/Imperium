#!/bin/bash
# ueb.sh <n> "<changelog>" "<backlog>" "<commit>" tests… : Schlachtkern übernehmen und veröffentlichen
N=$1; C="$2"; B="$3"; M="$4"; shift 4
cd /home/claude/wt/schlacht && bash dev/tools/chkf.sh $PWD/dev/proto/schlacht_spiel.html | tail -1 && git add -A dev && git commit -qm "$M"
cd /home/claude/imperium && git add -A && (git diff --cached --quiet || git commit -qm "Zwischenstand") ; git merge --no-commit --no-ff nacht-schlacht 2>&1 | tail -1; git diff --name-only --diff-filter=U
cd dev && node tools/sync_schlacht.js | tail -1; if git diff --cached --name-only | grep -q "proto/figuren/\|proto/ton/"; then node tools/off_schlacht.js --ver | tail -1; fi
python3 /tmp/neu.py $N "$C" "$B" | tail -1; printf "%s" "$(echo; echo "## v$N"; echo "- $B")" >> docs/verlauf.md
bash /tmp/pubt.sh "v$N: $M" "$@" 2>&1 | grep -v "proxy\|^- \|If a host\|Allowed dom\|Use the Read" | cut -c1-250
