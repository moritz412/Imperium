# Freie Bewegungsdaten – Lizenzbefund (28.12.2026)

Geprüft per WebFetch/WebSearch (gespeicherte Seitenfassungen, keine Rechtsberatung). Maßstab: Bearbeitung **und** Weitergabe im öffentlichen Repo müssen erlaubt sein.

| Quelle | Wortlaut / Lizenz | Nutzbar? | Passt inhaltlich? |
|---|---|---|---|
| CMU Motion Capture (mocap.cs.cmu.edu) | „This data is free for use in research projects.“ · „You may include this data in commercially-sold products, but you may not resell this data directly, even in converted form.“ · Danksagung erbeten: „The data used in this project was obtained from mocap.cs.cmu.edu.“ | Ja (schon im Spiel). Kein CC0; die Danksagung gehört in die Credits. | Gehen, Laufen, Stürze, etwas Schwertspiel; kein Schild, kein Speer |
| 100STYLE (zenodo.org/record/8127870) | CC BY 4.0 | Ja, mit Namensnennung | Nur Fortbewegung in 100 Stilen (Gänge gegen Gleichschritt), kein Kampf. 100STYLE.zip 1,5 GB |
| HDM05 (resources.mpi-inf.mpg.de/HDM05) | CC BY-SA 3.0 | Möglich, aber Weitergabe abgeleiteter Daten unter gleicher Lizenz | Alltags- und Sportbewegungen; lohnt nicht |
| Quaternius Universal Animation Library 1/2 (quaternius.com) | CC0; nur ein Teil gratis | Ja | Spielanimationen (Nahkampf), anderes Skelett, Stil eher Figurenspiel; nicht angesehen |
| LAFAN1 (Ubisoft) | CC BY-NC-ND 4.0 | **Nein** (keine Bearbeitung) | – |
| Mixamo | Rohdaten nicht weiterverteilbar (Stand Review 27.12., hier nicht neu geprüft) | **Nein** | – |

## Was verwendet wurde
Stand 28.12. (Probe): keine neuen Daten. Die Zweikampf- und Gefügebewegungen sind aus Schlüsselhaltungen berechnet (`dev/pc/figur2/probe_paare.py`), Beine und Stürze der
Grundclips stammen wie bisher aus CMU.

## Downloads
Die Shell-Umgebung hat mocap.cs.cmu.edu und zenodo.org abgewiesen (Netz-Einstellung); nicht umgangen.
Falls Moritz am PC laden will (nur für abwechslungsreichere Gänge, für den Kampf nicht nötig):
- 100STYLE.zip von https://zenodo.org/record/8127870 (BVH; CC BY 4.0, Nennung „Ian Mason et al., 100STYLE“).
- Eine freie, kampftaugliche Aufnahme mit Schild/Speer wurde nicht gefunden.

## Verwendete Schnitte (29.12., `dev/pc/figur2/aufnahme.py`)
Quelle: CMU Motion Capture Database (mocap.cs.cmu.edu), BVH-Umwandlung von cgspeed über den Spiegel github.com/una-dinosauria/cmu-mocap.
Rohdaten liegen nicht im Repo; in `b2_<art>.json` stehen nur kurze, umgerechnete Schleifen. Nennung in LIZENZEN.html (`dev/tools/build.py`).

| Clip | Aufnahme | Inhalt laut CMU |
|---|---|---|
| gehen, gehen_b | 07_01, 35_01 (Muskete: 20_06, 21_06) | walk (soldiers march) |
| vorgehen | 16_15 | walk |
| laufen, laufen_b | 35_17, 09_01 | run/jog, run |
| sturm, sturm_b | 09_03, 16_55 | run |
| stehen | 139_02 | shifting weight |
| stehen_b | 140_06 | idle |
| stehen_bereit | 137_28 | normal wait |
| kampf_bereit (Rumpfbewegung) | 144_07 | left blocks |

Bandai-Namco-Motiondataset wurde nicht verwendet.
