# Struktur des Quelltexts (ab 28.12.2026)

**Quelle ist `dev/src/`.** `dev/imperium.html` (Spiel) und `dev/proto/schlacht_spiel.html` (Testseite der Schlacht) werden daraus zusammengesetzt, liegen nicht im Repo und werden nie von Hand geändert.

| Ordner | Inhalt |
| --- | --- |
| `spiel/` | Kampagne, Oberfläche, Karte, Geschichten |
| `schlacht/` | Schlachtkern, gilt für Spiel und Testseite zugleich |
| `stil/` | CSS |
| `seite/` | HTML-Gerüst und fremder Code (Three.js) |
| `testseite/` | nur Testseite der Schlacht |
| `*.teile` | Reihenfolge der Teile. Neue Datei: hier an der richtigen Stelle eintragen |

Alle Teile laufen im selben Namensraum, die Reihenfolge zählt. `daten_…` sind lange Datenzeilen: nie ganz ausgeben.

## Werkzeuge
- `python3 dev/tools/bauen.py` nach jeder Änderung, vor jedem Test. `--pruef` vergleicht nur.
- `node dev/tools/wo.js name` zeigt Definition, spätere Erweiterungen und Verwendungen. `-z name` gibt nur diese Funktion aus, `-t Text` sucht Text. **Immer zuerst so suchen**, statt ganze Teile zu lesen.
- `python3 dev/tools/rueck.py` schreibt Änderungen eines Werkzeugs an der gebauten Seite in die Teile zurück (für `sync_stadt.py`, `burg_einsetzen.py`, `off_schlacht.js`).
- `node dev/tools/struktur/pruefen.js` misst Größe, lange Zeilen, Erweiterungsketten, Unbenutztes und vergleicht mit `struktur_stand.json`. Läuft bei jeder Version mit.

## Regeln
1. Ein Thema, eine Datei, höchstens 90 KB. Neues System = neue Datei.
2. Bestehendes an der Grundfunktion ändern, nicht hinten mit `{const _x=x;x=function…}` überschreiben. Ausnahme: Schalter für Versuche. Soll ein Thema nach `newRound`, `orderParts`, `refresh`, `afterAction` oder `siegeRound` mitlaufen: Haken eintragen (`NACH_RUNDE.push(…)`, `NACH_ORDNUNG`, `NACH_BILD`, `NACH_ZUG`, `NACH_BELAGERUNG`).
3. Zeilen höchstens 500 Zeichen, neue Daten in eigene `daten_…`-Dateien oder in `img/`, `proto/`.
4. Größere Umbauten nur, wenn ohnehin an der Stelle gearbeitet wird. Ein Umbau je Commit.
5. Der Agent `strukturwaechter` sieht etwa alle zehn Versionen durch.

## Durchsichten
- 28.12.2026: Aufteilung aus einer Datei mit 7,4 MB in 172 Teile, gebaute Seiten Byte für Byte gleich.
- 01.01.2027 (Stand v542, Commit ea9d9d7): zwei Teile getrennt, 30 Nachläufe auf Haken (`dev/tests/haken_t.js`: Reihenfolge und Spielstand gleich), 275 Zeilenumbrüche (Syntaxbaum gleich). Offen bei Moritz: Grenzen `spiel_mb` und `spiel_gepackt_mb` (neue Inhalte, 9,07 / 3,28 MB).
