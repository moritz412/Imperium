# Messbasis Erobern (Etappe 0)

30. Dez. 2026 · zu `konzept_eroberung_epochen.md`, Abschnitt 13 · Spielregeln unverändert · echtes iPad nicht getestet

## Was gemessen wurde
- 100 Partien: je Startepoche 20 (Saaten 1–20), eine Epoche lang (bis zum Epochenwechsel; Napoleon 45 Runden).
- 8 lange Läufe ab Antike (Saaten 1–8), 170 Runden, alle fünf Epochen.
- Alle Reiche vom Computer, Schwierigkeit Normal, ohne Bild, `Math.random` je Saat gesät. GitHub-Runner.
- Gleiche Saat ergibt nicht immer denselben Verlauf: Antike Saat 1 war über 10 Runden dreimal gleich, Frühe Neuzeit Saat 1 wich zwischen Runde 10 und 15 ab (Ursache nicht geprüft, vermutlich Zeitgeber, die zwischen den Runden Zufall verbrauchen). Alt gegen neu daher über viele Partien vergleichen, nicht Partie für Partie.
- Test `dev/tests/erobern_mess.js`, Auswertung `dev/tests/erobern_ausw.js`.
- Zellen: Median über die Partien (kleinster–größter Wert). Anteile: Orte durch alle aktiven Orte, freie zählen mit.

## Lesart
- „Ort“ = heutige Provinz im Code, „Region“ = künftige Provinz. Im Lauf vorhanden: 519 Orte, 77 Regionen (das Konzept nennt 560 und 91; Ursache nicht geprüft).
- Hauptort einer Region (Annahme): höchste Stadtstufe, dann höchster Steuerwert, dann größte Grundgarnison; festgelegt zu Beginn und bei jedem Epochenwechsel.
- Offen: keine Mauer, höchstens Stufe 2, keine Burg, kein Heer des Besitzers.
- „Zuerst/zuletzt“: betrachtet werden die Orte desselben Besitzers in der Region und seine Verluste dort in den 10 Runden davor.
- Siegschwelle: Grundwert ohne den Zuschlag für das Startreich des Spielers.

## Befunde
- Kein Reich kommt über 35 %, weder in 100 Partien noch in 8 langen Läufen. Höchstwert: 23,4 % (Völkerwanderung, Startwelt beginnt schon bei 21,4 %).
- Das größte Reich wächst in Antike, Mittelalter und Früher Neuzeit, schrumpft in Völkerwanderung (75 → 67) und leicht unter Napoleon (63 → 59).
- Die Mitfall-Regel allein dürfte wenig bewirken (Schätzung aus der heutigen Partie, nicht simuliert): Rund die Hälfte der Hauptort-Fälle liegt im Kernland, sonst stehen im Mittel nur 1–1,6 weitere Orte desselben Besitzers in der Region. Mit der Konzeptregel fielen je Hauptort 0–0,5 Orte zusätzlich. Die Teilung großer Regionen würde das weiter senken. Folgeeffekte (andere Angriffsziele, größere Reiche) sind darin nicht enthalten.
- Viele Kriege gleichzeitig: am Ende im Median 17 (Antike) bis 67 (Frühe Neuzeit) Paare, höchstens 96. Hängende Kriege (mind. 25 Runden) sind selten: Median 0, höchstens 4.
- Überlebende Reiche, die nie angreifen oder belagern, gibt es in jeder Epoche. Häufigste: Antike funan, xiongnu (je 12 von 20); Völkerwanderung keltiberer (11); Mittelalter mongol_o (19); Frühe Neuzeit ayutthaya (10); Napoleon shogunat (14), song (11).
- Freie Orte sind außer in der Antike nach einer Epoche fast alle vergeben.
- Keine Fehler in KI oder Rundenrechnung. Konsole: 17 Warnungen „Kartenfigur …“ (vermutlich, weil der Test das Nachladen der Bildpakete abschaltet; nicht geprüft).

## Spieler-Sitz
Ein als Spieler geführtes Reich verhält sich nicht wie ein KI-Reich, auch wenn die KI seine Züge macht. Unterschiede laut Code (nicht durch Vergleichsläufe gemessen):
- Schutz: die ersten 10 Runden (Normal) und 6 Runden nach jedem Epochenwechsel kein Angriff; Angreifer brauchen Übermacht 1,4 statt 1,3; Kriegswarnung vorab; Verlustgrenze.
- Gegenkräfte nur gegen den Spieler: Groll, aufsteigende Rivalen, Erzfeind (dessen Reich auch +20 % Einkommen erhält), Paket 2.
- Frieden: KI gegen KI regelt `kiFrieden` (Abtretung, Vasall); der Spieler bekommt nur Angebote.
- Eroberung: Die KI entscheidet sofort (besetzen, plündern, Bund), beim Spieler wartet ein Fenster.
- Epochenwechsel: ohne Spieler sofort bei erfüllter Bedingung; der Spieler kann bis Runde 45 warten.
- Ausbau und Einkommen: eigene Regeln für Stadtausbau, Viertel und Personen; auf „Leicht“ +15 % Steuern.

Für die Messung sitzt der Spieler auf einem Reich ohne Land (`S.player='niemand'`). Damit sind alle Reiche gleich, aber die Gegenkräfte gegen den Spieler fehlen in allen Zahlen. Krisen gegen sehr große KI-Reiche laufen weiter.

## Nicht gemessen
- Ein Reich, das ein Mensch führt.
- Schwierigkeit Leicht und Schwer, Geschichten, Mehrspieler.
- Dauer einer Runde auf dem iPad (die Zeiten unten stammen vom Runner und taugen nur zum Vergleich alt gegen neu auf gleicher Maschine).
- Die neue Regel selbst („besetzt“, Befreiung, Fristen).
- Partien über Runde 170 hinaus.

## Tabellen

### Länge und Welt

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Partien | 20 | 20 | 20 | 20 | 20 |
| Runden bis Epochenende | 31,5 (30–35) | 35 (34–35) | 34 (34–34) | 35 (33–35) | 45 (45–45) |
| davon mit Epochenwechsel | 20 | 20 | 20 | 20 | 0 |
| aktive Orte Anfang | 293 (293–293) | 351 (351–351) | 414 (414–414) | 495 (495–495) | 519 (519–519) |
| freie Orte Anfang → Ende | 218 → 71,5 | 58 → 5 | 93 → 6 | 95 → 1,5 | 47 → 1,5 |
| Siegschwelle heute (Orte) | 18 (18–18) | 42 (42–42) | 75 (75–75) | 124 (124–124) | 171 (171–171) |

### Größtes Reich

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Orte am Anfang | 10 (10–10) | 75 (75–75) | 33 (33–33) | 40 (40–40) | 63 (63–63) |
| Orte am Ende | 18 (13–23) | 67 (53–80) | 44,5 (33–51) | 48,5 (36–58) | 59 (52–69) |
| Anteil am Anfang % | 3,4 (3,4–3,4) | 21,4 (21,4–21,4) | 8 (8–8) | 8,1 (8,1–8,1) | 12,1 (12,1–12,1) |
| Anteil am Ende % | 6,1 (4,4–7,8) | 19,1 (15,1–22,8) | 10,8 (8–12,3) | 9,8 (7,3–11,7) | 11,4 (10–13,3) |
| Regionen mit Mehrheit, Anfang | 1 (1–1) | 10 (10–10) | 4 (4–4) | 5 (5–5) | 7 (7–7) |
| Regionen mit Mehrheit, Ende | 4 (3–5) | 8 (6–10) | 4 (3–6) | 5,5 (4–7) | 7 (6–8) |
| höchster Anteil je Partie % | 6,1 (4,4–7,8) | 21,5 (21,4–23,4) | 10,9 (9,4–12,3) | 10 (8,7–11,7) | 12,4 (12,1–13,3) |
| Partien mit Reich über 35 % | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) |
| Partien mit Reich über 50 % | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) | 0 % (0/20) |

### Lebende Reiche

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Anfang | 34 (34–34) | 44 (44–44) | 62 (62–62) | 80 (80–80) | 74 (74–74) |
| Ende | 32 (30–34) | 38 (34–41) | 54,5 (50–59) | 64 (57–70) | 61,5 (49–65) |
| Ende in % vom Anfang | 94,1 (88,2–100) | 86,4 (77,3–93,2) | 87,9 (80,6–95,2) | 80 (71,3–87,5) | 83,1 (66,2–87,8) |

### Eroberungen je 10 Runden (Sturm, Feld, Belagerung)

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| größtes Reich, mit freien Orten | 4,3 (2,9–5,6) | 4 (1,1–8,6) | 5,6 (3,8–8,2) | 4,2 (2,6–8,6) | 4,4 (3,1–6,9) |
| größtes Reich, nur von Reichen | 1,4 (0–2,9) | 2,1 (0,9–4,6) | 3,1 (2,4–6,5) | 3 (1,8–7,1) | 2,8 (1,6–4,7) |
| je lebendem Reich, mit freien | 2,4 (2,2–2,5) | 1,7 (1,4–1,9) | 1,6 (1,4–2) | 1,4 (1,2–1,6) | 0,9 (0,7–1) |
| je lebendem Reich, nur von Reichen | 0,7 (0,5–0,8) | 1 (0,7–1,2) | 0,8 (0,8–1,2) | 0,9 (0,7–1,1) | 0,7 (0,5–0,7) |
| ganze Welt, nur von Reichen | 22,1 (16,9–27,7) | 41 (28,6–50,6) | 50 (45,3–69,1) | 66,7 (48,6–75,3) | 44,2 (37,1–48,7) |
| Anteil davon nach Belagerung | 13,7 % (194/1411) | 10,2 % (284/2796) | 14,2 % (506/3553) | 13,7 % (615/4474) | 25,8 % (1023/3958) |
| im Frieden abgetreten je Partie | 5,5 (3–10) | 14 (9–18) | 13,5 (9–21) | 22 (14–27) | 19 (13–27) |
| sonst übertragen je Partie (Erbe, Vasall …) | 0 (0–0) | 0 (0–0) | 0 (0–0) | 7 (6–7) | 3 (3–3) |
| ohne Beobachter gewechselt je Partie (Aufstand, Krise …) | 83,5 (56–114) | 64 (52–83) | 86,5 (71–114) | 37 (32–64) | 31 (12–53) |

### Rückeroberung binnen 10 Runden (nur Orte von Reichen, mit vollem Beobachtungsfenster)

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| zurück beim alten Besitzer | 15,9 % (143/898) | 11,4 % (211/1847) | 11,1 % (285/2557) | 12,4 % (381/3067) | 11,2 % (359/3209) |
| davon mit Waffen zurückgeholt | 15 % (135/898) | 10,7 % (197/1847) | 10,4 % (267/2557) | 11,2 % (344/3067) | 10,4 % (333/3209) |

### Fall des Hauptorts einer Region (Reich gegen Reich, Eroberung, Abtretung oder Übertragung)

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Fälle | 144 | 239 | 314 | 568 | 495 |
| einziger Ort des Besitzers dort | 25 % (36/144) | 26,8 % (64/239) | 40,1 % (126/314) | 28,5 % (162/568) | 28,3 % (140/495) |
| zuerst (andere stehen noch, keiner vorher) | 30,6 % (44/144) | 32,2 % (77/239) | 34,7 % (109/314) | 36,6 % (208/568) | 43 % (213/495) |
| mittendrin | 19,4 % (28/144) | 23,4 % (56/239) | 13,1 % (41/314) | 22 % (125/568) | 19,6 % (97/495) |
| zuletzt (nur vorher andere) | 25 % (36/144) | 17,6 % (42/239) | 12,1 % (38/314) | 12,9 % (73/568) | 9,1 % (45/495) |
| in der Kernland-Region | 58,3 % (84/144) | 58,6 % (140/239) | 49,4 % (155/314) | 52,5 % (298/568) | 45,9 % (227/495) |
| stehende Orte je Fall, Mittel | 1 | 1,2 | 1,1 | 1,4 | 1,6 |
| – davon offen | 0,6 | 0,7 | 0,5 | 0,3 | 0,2 |
| – davon ummauert/Stufe über 2 | 0 | 0,1 | 0,1 | 0,5 | 0,7 |
| – davon Burg | 0 | 0 | 0 | 0,2 | 0,2 |
| – davon mit eigenem Heer | 0,4 | 0,4 | 0,4 | 0,4 | 0,5 |
| mit der Konzeptregel zusätzlich je Fall (sofort oder nach Frist, ohne Entsatz; Kernland ausgenommen) | 0 | 0,5 | 0,3 | 0,4 | 0,4 |

### Rundenrechenzeit (GitHub-Runner, ohne Bild, nicht iPad)

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Median je Partie, ms | 180 (152–250) | 495,5 (391–820) | 1262 (952–1360) | 1774,5 (975–2102) | 2063,5 (1210–2386) |
| langsamste Runde je Partie, ms | 455,5 (332–905) | 1180 (850–2040) | 2292 (1770–3026) | 2672,5 (1513–3796) | 3051 (1894–4416) |

### Auffälligkeiten

| | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| laufende Kriege am Ende | 17 (7–35) | 31,5 (19–44) | 49,5 (33–69) | 67 (53–87) | 64,5 (46–96) |
| Kriege seit mind. 25 Runden am Ende | 0 (0–1) | 0 (0–2) | 0 (0–1) | 0 (0–3) | 0 (0–4) |
| Reiche, die überleben und nie angreifen oder belagern | 1 (0–3) | 1 (0–4) | 4 (1–5) | 3,5 (1–8) | 6 (3–8) |
| Fehler in KI/Rundenrechnung | 0 | 0 | 0 | 0 | 0 |
| Konsolenmeldungen | 0 | 5 | 9 | 2 | 0 |

Wer ist am Ende am größten (Startepoche Reich Anzahl): Antike: ptolemaeer 9, seleukiden 6, arverner 2, belger 2 | Völkerwanderung: rom 11, bithynien 9 | Mittelalter: bithynien 18, buganda 2 | Frühe Neuzeit: osmanen 19, ptolemaeer 1 | Napoleon: osmanen 19, slawen 1
