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
