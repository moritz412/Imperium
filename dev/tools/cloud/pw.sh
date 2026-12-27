#!/bin/bash
# pw.sh <name> <skript.js> [argumente…]  Browserlauf für wt/ag-<name>. Wartet auf die gemeinsame Sperre, höchstens 280 s Laufzeit.
# Im Hintergrund starten: Ausgabe landet in /tmp/ag_<name>.log, Ende mit Zeile FERTIG
declare -A P=([mauer]=8811 [antike]=8812 [burg]=8813 [effekte]=8814 [karte]=8815 [viertel]=8816 [kampf]=8817 [licht]=8818 [sonne]=8819 [geheim]=8820 [gegner]=8821 [anim]=8822 [ui]=8823); N=$1; S=$2; shift 2
D=/home/claude/wt/ag-$N; curl -sI localhost:${P[$N]}/ >/dev/null || { (cd $D && setsid nohup python3 -m http.server ${P[$N]} >/dev/null 2>&1 &); sleep 1.5; }
export NODE_PATH=/home/claude/imperium/dev/tests/node_modules PORT=${P[$N]}; cd $D/dev/tests
L=/tmp/pw.lock; case $N in viertel|kampf|geheim|gegner) L=/tmp/pw2.lock;; esac
(flock $L timeout -k 5 280 node -r /home/claude/wt/schlacht/dev/tests/cloud.js "$S" "$@" 2>&1 | grep -v "proxy\|HTTP 403\|GPU stall\|Allowed dom\|If a host\|README"; echo FERTIG) > /tmp/ag_$N.log 2>&1
