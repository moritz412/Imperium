#!/bin/bash
# Einmalig: in der Repo-Wurzel ausführen. Zerlegt die beiden Seiten und nimmt sie aus dem Repo.
set -e; cd "$(git rev-parse --show-toplevel)"; cp dev/imperium.html /tmp/u_i.html; cp dev/proto/schlacht_spiel.html /tmp/u_s.html
python3 dev/tools/struktur/zerlegen.py; rm dev/imperium.html dev/proto/schlacht_spiel.html; python3 dev/tools/bauen.py
cmp dev/imperium.html /tmp/u_i.html; cmp dev/proto/schlacht_spiel.html /tmp/u_s.html; echo "Byte fuer Byte gleich"
git rm -q --cached dev/imperium.html dev/proto/schlacht_spiel.html; printf 'dev/imperium.html\ndev/proto/schlacht_spiel.html\n' >> .gitignore; node dev/tools/struktur/pruefen.js --stand --erzwingen
