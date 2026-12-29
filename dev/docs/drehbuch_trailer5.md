# Trailer 5 – nur Schlachten (29.12.)

Moritz: keine Geschichte, keine Texttafeln, kein Sprecher, „zeig einfach coole Bilder“. Höchstens 45 s, eher 30.

Tagesfassung vom 29.12. (30,3 s): `/tmp/morgen/Trailer.mp4`.

| s | Einstellung (`dev/film/szenen.js`) | Völker |
|---|---|---|
| 1,8 | Prägesiegel (Adler des App-Symbols) | |
| 3,0 | `aufmarsch`: ein Heer kommt aus der Stadt | Karthago |
| 3,0 | `anmarsch`: zwei Heere marschieren aufeinander zu | Rom, Arverner |
| 3,05 | `stoss_antike` | Rom, Arverner |
| 2,8 | `stoss_ritter`: Reiter in die Speere | Frankreich, England |
| 2,8 | `stoss_neuzeit`: Pikeniere | Spanien, Schweden |
| 2,75 | `stoss_napoleon` | Frankreich, Habsburg |
| 1,9 | `feuerpfeile` | Sarazenen, Kreuzfahrer |
| 2,25 | `salve` | Frankreich, Habsburg |
| 4,2 | `finale`: Gefallene vor der brennenden Stadt | |
| 2,8 | Siegel und Titel | |

Regeln: ruhige Kamera ohne Rütteln, Zeitlupe nur weich ein- und ausgeblendet, niemand fliegt (Sturzversatz Fußtruppen
um 1 m, beim Reiteraufprall bis 2 m), keine Wunden in Großaufnahme.

## Drehen (in `dev/film/`)
- Tagesfassung 1280×544, 24 B/s: `python3 trailer.py dreh <ordner>` und `python3 trailer.py montage <ordner> <ziel.mp4>`
- Endfassung 1920×816, 30 B/s, in einem Befehl: `bash dev/film/nacht.sh` (vorher `bash dev/film/nacht.sh probe` und die
  Standbilder ansehen). Licht und Gesichter müssen in main sein. Rund 4–5 h (Schätzung). Mit 1920 px und 8 Proben noch nicht gedreht.
- Schnittfolge: `LISTE`, Kürzungen/Ausschnitte: `SCHNITT`, Toneinsätze: `ton()` in `trailer.py`.
  Nach neuem Dreh die Aufprall-Zeitpunkte am Bild prüfen. Ton: `dev/proto/ton`, −15 LUFS. Schrift Marcellus (OFL) über `SCHRIFT=<ttf>`.
- Messung Zittern/Stürze: `dev/tests/film_mess.js`.

## Offen / schwach (29.12.)
- Feuerpfeile: ab etwa 2 s wirken die Pfeile wie leuchtende Flecken (deshalb gekürzt); Pfeilspur im Film überarbeiten.
- Salve: Gegner nicht im Bild, Mündungsfeuer schwach. Finale: Gefallene klein, Stadtmauer flach und dunkel.
- Messung `stoss_ritter` (29.12.): Versatz höchstens 2,0 m, größtes Anheben 0,16 m (Grenze im Messskript 0,12), 10 Clip-Neustarts
  bei Gestürzten. Das Skript meldet deshalb FAIL. Die anderen Einstellungen wurden in diesem Stand nicht neu gemessen.
- Ton nur gemessen (−14,9 LUFS, Spitze −0,9 dBFS), nicht angehört.
