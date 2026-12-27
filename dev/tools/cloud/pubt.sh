#!/bin/bash
# pubt.sh "<nachricht>" test1 test2 … : Syntax + Tests, nur bei vollem Erfolg veröffentlichen
export PWLOCK=/tmp/pw3.lock; cd /home/claude/imperium/dev; M="$1"; shift
bash tools/chkf.sh $PWD/imperium.html | tail -1 | grep -q checked || { echo SYNTAX; exit 1; }
for t in smoke "$@"; do O=$(/tmp/mit.sh nice -n -12 timeout 800 node -r ./cloud.js $t.js 2>&1); echo "$O" | grep "FAIL\|PASS /\|SMOKE\|ABB\|^[0-9]*/[0-9]*" | cut -c1-300; echo "$O" | grep -q "^FAIL\|ABBRUCH" && { echo "NICHT VERÖFFENTLICHT ($t)"; exit 1; }; echo "$O" | grep -q "SMOKE\|^[0-9]*/[0-9]\|^[0-9]* PASS / 0 FAIL" || { echo "NICHT VERÖFFENTLICHT ($t ohne Ergebnis)"; exit 1; }; done
cd ..; bash /home/claude/fig/pub.sh "$M" 2>&1 | tail -1; git log -1 --oneline
