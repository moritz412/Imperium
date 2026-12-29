# Trailer 5 – nur Schlachten (29.12.)

Moritz: keine Geschichte, keine Texttafeln, kein Sprecher, „zeig einfach coole Bilder“. Höchstens 45 s, eher 30.

| s | Einstellung (`dev/film/szenen.js`) | Völker |
|---|---|---|
| 1,8 | Prägesiegel (Adler des App-Symbols) | |
| 3,0 | `aufmarsch`: ein Heer kommt aus der Stadt | Karthago |
| 3,0 | `anmarsch`: zwei Heere marschieren aufeinander zu | Rom, Arverner |
| 3,4 | `stoss_antike` | Rom, Arverner |
| 2,8 | `stoss_ritter`: Reiter in die Speere | Frankreich, England |
| 2,8 | `stoss_neuzeit`: Pikeniere | Spanien, Schweden |
| 3,0 | `stoss_napoleon` | Frankreich, Habsburg |
| 3,0 | `feuerpfeile` | Sarazenen, Kreuzfahrer |
| 2,4 | `salve` | Frankreich, Habsburg |
| 5,0 | `finale`: Gefallene vor der brennenden Stadt | |
| 2,8 | Siegel und Titel | |

Regeln: ruhige Kamera ohne Rütteln, Zeitlupe nur weich ein- und ausgeblendet, niemand fliegt (Sturzversatz Fußtruppen
um 1 m, beim Reiteraufprall bis 2 m), keine Wunden in Großaufnahme.

## Drehen (in `dev/film/`)
- Tagesfassung 1280×544, 24 B/s: `python3 trailer.py dreh <ordner>` und `python3 trailer.py montage <ordner> <ziel.mp4>`
- Endfassung 1920×816, 30 B/s: `python3 trailer.py alles <ordner> <ziel.mp4> 1920 8 30` (vorher das fertige Licht in den Zweig holen)
- Schnittfolge und Längen: `LISTE` in `trailer.py`. Ton: `dev/proto/ton`, −15 LUFS. Schrift Marcellus (OFL) über `SCHRIFT=<ttf>`.
- Messung Zittern/Stürze: `dev/tests/film_mess.js`.
