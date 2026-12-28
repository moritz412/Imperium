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
Für die Probe **keine neuen Daten**. Die Zweikampf- und Gefügebewegungen sind aus Schlüsselhaltungen berechnet (`dev/pc/figur2/probe_paare.py`), Beine und Stürze der
Grundclips stammen wie bisher aus CMU.

## Downloads
Die Shell-Umgebung hat mocap.cs.cmu.edu und zenodo.org abgewiesen (Netz-Einstellung); nicht umgangen.
Falls Moritz am PC laden will (nur für abwechslungsreichere Gänge, für den Kampf nicht nötig):
- 100STYLE.zip von https://zenodo.org/record/8127870 (BVH; CC BY 4.0, Nennung „Ian Mason et al., 100STYLE“).
- Eine freie, kampftaugliche Aufnahme mit Schild/Speer wurde nicht gefunden.
