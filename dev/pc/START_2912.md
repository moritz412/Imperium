# PC ab 29.12.

Vorher: im Repo-Ordner `git pull`. TRELLIS (`3d_NN.bat`) nicht gleichzeitig laufen lassen.
Einreihen heißt: Ordner unter `Desktop\imperium-bilder\_neu` anlegen, **eine** Datei hineinkopieren, den fertigen Ordner nach `warteschlange` verschieben. Nie leer verschieben (gilt sonst als erledigt).

| # | Was | Datei (aus `dev\pc`) | Ordner unter `_neu` | Dauer |
|---|---|---|---|---|
| **0** | **Zuerst: Gesichter, 78 Bilder (26 Köpfe, je 3)** | `gesichter\items.json` | `48_gesichter` | nicht gemessen |
| **0b** | **Stoffe, Leder, Metall, Pferdefell, 30 Bilder** | `gesichter\stoffe_items.json` (als `items.json` hineinkopieren) | `49_stoffe` | nicht gemessen |
| 1 | Ratstexte einsammeln: `python dev\pc\hoerprobe\einsammeln.py` | – | – | nicht gemessen |
| 2 | Hörprobe, 20 Zeilen | `hoerprobe\tts.json` | `54_hoerprobe` | nicht gemessen |
| 3 | Bilder Nacht 1, 90 Stück (Fehler, Familie, Antike) | `nacht1\items.json` | `50_bild_nacht1` | 90 nicht gemessen; Job 34 mit 130 Bildern lief über Nacht (`auftraege_29_10.md`) |
| 4 | Am nächsten Tag: Hörprobe anhören (`hoerprobe\ANLEITUNG.md`), Kontaktbogen Nacht 1 schicken | – | – | – |
| 5 | Bilder Nacht 2, 226 Stück | `nacht2\items.json` | `51_bild_nacht2` | nicht gemessen (mehr Bilder als Job 34) |

**Alte Aufträge:** In `warteschlange` nachsehen, ob `41_schlacht_lade` (54 Bilder) und `42_wikinger2` (22 Bilder) Bilder enthalten. Im Spiel sind sie noch nicht. Fehlen sie dort, nach Schritt 5 erzeugen und einreihen:
`node dev\pc\schlacht_ladebilder.js <Ordner>\items.json` und `node dev\pc\wikinger_umbau_bilder.js <Ordner>\items.json`.

**Nicht jetzt:** `43_hannibal_kino` und der große Sprecherlauf erst nach deinem Urteil zur Hörprobe.
**Keine `pruef.json` dazulegen:** `tts_pruef.py` überschreibt sonst Schnitte in alten Aufträgen.

**Gegenlesen (ohne PC):** `dev\pc\sprecher\auftakte_kurz.json`, 33 gekürzte Auftakte. Jahreszahlen und viele Einzelheiten fehlen dort; die Jahreszahl müsste als Schrift ins Bild. Noch nicht im Spiel.

Nicht getestet: Die Aufträge sind auf dem PC nicht gelaufen; geprüft wurden nur die Dateien (`node dev\pc\nacht1\pruefe.js`).
