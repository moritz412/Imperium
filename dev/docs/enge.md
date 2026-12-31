# Enge und Wehrgang im Sturm (31.12.2026)

Code: `dev/src/schlacht/017e_enge.js`, Bresche der Stadt `029c_stadtbresche.js`. Test: `dev/tests/enge_t.js`. Alles nur im Sturm auf Stadt und Burg.
Vergleich mit dem Stand davor: `?enge=alt` (Regeln und Wege), `?bresche=alt` (Bild der Stadtbresche). Echtes iPad nicht getestet.

## Wehrgang
- Zwei Glieder, neben Türmen und Toren kürzer; reicht die Länge nicht, stehen drei.
- Hinauf und herunter geht jeder Mann einzeln über die Treppe (Stadt) oder zwei Leitern nebeneinander (Burg), je zwei Mann zugleich. `aufgang(q)` liefert die Maße für Weg und Bild zugleich.
- Bis drei Abschnitte weiter wechselt eine Truppe in der Stadt oben auf dem Gang, wenn keine Bresche und keine Truppe dazwischen liegt. An der Burg geht das über Eck und durch Türme desselben Rings. Sonst über den Hof.
- Männer oben und unten fechten nicht miteinander (`gangTrennt`). Steht der Feind am Aufgang, stellt sich die Besatzung: Computer nach 4 s, Spieler nach Hinweis und weiteren 10 s.

## Enge (freie Breite unter 10,5 m, oder auf dem Wehrgang)
| Regel | Wert |
| --- | --- |
| Reihe | wird von selbst so schmal wie die Gasse, danach wieder breit |
| es fechten | nur die ersten zwei Glieder |
| Waffen (Verhältnis beider Seiten) | Schwert mit Schild, Axt 1,12 · Speer 0,9 · Pike 0,62 · Reiter 0,6, kein Ansturm |
| Seite | zählt nicht, der Rücken weiter |
| Übermacht für den Mut | hintere Männer zählen 0,06 statt 0,25 |
| Ermüdung | vorn etwas schneller, ab dem dritten Glied Erholung; alle 11 s (mal ZK) löst sich das erste Glied ab |
| Steine von Dächern und Mauer | nur Stadt, auf Angreifer, alle 5 bis 9 s (mal ZK) höchstens ein Mann |

Anzeige: Bronzezeichen „Enge“ an eigenen kämpfenden Truppen (höchstens drei), höchstens zwei kurze Sätze je Schlacht.

## Bresche der Stadtmauer
Die heile Wand wird am Schaden aufgeschnitten (`TRM.kerbe`, gemeinsam mit der Burg). Stufe 1 Risse, 2 Ausbruch, 3 Lücke mit Schuttkegel nach `wandHoehe()`. 14 000 bis 22 000 Dreiecke je offener Bresche, erst beim Schaden gebaut.
Holzwände und die Zitadelle zeigen weiter das alte Bild.

## Messung (Computer gegen Computer, gleicher Stand mit und ohne `?enge=alt`)
| | vorher | nachher |
| --- | --- | --- |
| Stadtsturm, 8 Saaten, 2 Städte, 2 Kräfteverhältnisse, mit und ohne Orte | 56 von 64 | 53 von 64 |
| Höhenburg, 32 Saaten (17 bis 32 mit der Endfassung) | 24 | 15 bis 18 |
| Ringburg, 32 Saaten | 16 | 23 bis 26 |
| Alcázar, 32 Saaten | 11 | 7 bis 9 |
| Gasse: Reiter gegen Schwert, Siege der Reiter von 8 | 8 (6 s) | 0 bis 1 |
| Gasse: Piken gegen Schwert, eigene Verluste | 0,8 | 3,3 |
| Gasse: zugleich Fechtende, Schwert gegen Schwert | 24,8 | 17,4 |

Dieselben Saaten ergeben nicht jedes Mal dasselbe (Höhenburg 6 und 11 von 16 mit gleichem Code). Burgschlachten dauern rund ein Fünftel länger, 3 von 48 waren nach 1300 s nicht entschieden (vorher 0).
Drei gegen eins hält in der Gasse etwa so lange wie vorher (50 zu 53 s), also doppelt so lange wie im Feld.

## Offen
- Höhenburg für den Angreifer schwerer, Ringburg leichter.
- Alcázar: Geführte Burgschützen kommen zu spät über den Graben, Füllen kostet 13 statt 32 %. **Behoben 31.12.:** Der erste Schützentrupp steht von Beginn an auf der Mauer am Graben (46 %, mit Deckungsfeuer 22 %).
- Bresche in Holzwand und Zitadelle: altes Bild.
