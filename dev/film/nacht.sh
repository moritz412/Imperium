#!/bin/bash
# Endfassung des Trailers 1920x816, 30 B/s:  bash dev/film/nacht.sh
#   bash dev/film/nacht.sh probe   nur ein Standbild je Einstellung mit dem heutigen Stand (vorher ansehen!)
# Braucht: neues Licht und neue Gesichter in main, die Pruef-Werkzeuge unter /home/claude/ght, Schrift Marcellus (SCHRIFT=<ttf>).
# Dauert rund 4 bis 5 Stunden (Schaetzung: 33 Rechnerstunden, je 8 gleichzeitig). Laenger als ein Werkzeugaufruf, also:
#   nohup bash dev/film/nacht.sh > /tmp/nacht.log 2>&1 &
# Abgebrochen? Denselben Befehl noch einmal: schon gedrehte Bilder in $ORDNER werden nicht neu gerechnet.
# Nach Aenderungen am Code oder Licht den Ordner vorher leeren, sonst mischen sich alte und neue Bilder.
set -euo pipefail
W=$(cd "$(dirname "$0")/../.." && pwd);ORDNER=${ORDNER:-/tmp/trailer5/end};ZIEL=${ZIEL:-/tmp/morgen/Trailer_final.mp4}
cd "$W"
export SCHRIFT=${SCHRIFT:-/tmp/trailer5/schrift/Marcellus-Regular.ttf}
[ -f "$SCHRIFT" ] || { echo "ABBRUCH: Titelschrift Marcellus fehlt ($SCHRIFT)";exit 1; }
if [ -z "${OHNE_PRUEFUNG:-}" ]; then
  for z in ag2-licht ag2-mensch2; do
    if git rev-parse -q --verify "$z" >/dev/null && ! git merge-base --is-ancestor "$z" main; then
      echo "ABBRUCH: $z ist noch nicht in main. Erst zusammenfuehren (oder OHNE_PRUEFUNG=1 setzen).";exit 1; fi
  done
fi
git merge --no-edit main || { git merge --abort;echo "ABBRUCH: Konflikt beim Holen von main";exit 1; }
python3 dev/tools/bauen.py
if [ "${1:-}" = probe ]; then
  /home/claude/ght/pruef.sh trlprobe "$W" "s|node -r ./cloud.js film_t.js still aufmarsch:0,anmarsch:0,stoss_antike:0,stoss_ritter:0 1280 8" "t|node -r ./cloud.js film_t.js still stoss_neuzeit:0,stoss_napoleon:0,feuerpfeile:0,salve:1,finale:0 1280 8"
  for i in $(seq 1 45); do /home/claude/ght/hol.sh trlprobe 60 && exit 0; done;echo "kein Ergebnis";exit 1
fi
mkdir -p "$ORDNER" "$(dirname "$ZIEL")"
python3 dev/film/trailer.py alles "$ORDNER" "$ZIEL" 1920 8 30
ls -la "$ZIEL"
