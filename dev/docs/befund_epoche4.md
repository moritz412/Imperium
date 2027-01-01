# Befund: Rom geht in die Napoleonische Zeit

1\. Jan. 2027, Ausgangsstand main v542. Geprüft am Weg des Spielers: `newGame('rom')`, je rund 32 Runden Antike, Völkerwanderung, Mittelalter und Frühe Neuzeit ohne Fenster, echter Wechsel über „Runde beenden“, Runden mit allen Fenstern, dann bis zum Ende 1821. Wege: Rom bleibt Rom, Rhomäerreich, Italien. Test: `dev/tests/epoche4_t.js`. Andere Reiche und Republiken nur über die Tafel im Test, nicht als eigene Partie. Echtes iPad nicht getestet.

## Mängel nach Wichtigkeit
| Nr. | Mangel (v542) | Stand |
| --- | --- | --- |
| 1 | Wer schon früher siegte (im Test Kultursieg 1500), bekommt 1821 kein Ende, das Buch schließt sich nie | behoben: Endfenster mit allen fünf Kapiteln, im Partielauf gesehen |
| 2 | Nach dem Wechsel hat der Herrscher weder Frau noch Kinder, die Thronkrise droht sofort. Die Regel griff erst ab 40 Jahren Sprung, hier waren es 34 | behoben: Familie ab 25, neue Generation am Hof ab 30 Jahren (gilt für alle Zeitalter) |
| 3 | „Fürst des Französischen Kaiserreichs“, „König von Preußen von Italien und Maghreb“, „Signore der Römischen Republik“ | behoben: Kaiser der Franzosen, Kaiser von Österreich, Zar aller Reußen, Präsident der Vereinigten Staaten |
| 4 | Osmanen wieder mit mongolischen Ämtern, sonst überall „Kanzler“ und „Reichsverweser“ | behoben: Ministerien je Land |
| 5 | Roms Stadtansicht ist ein Schlachtfeld mit Generälen | behoben mit vorhandenem Bild, dasselbe wie in der Frühen Neuzeit |
| 6 | Rotes Barett und Halskrause am Hof von 1790, Namen wie „Cosimo Visconti“, Frankreich unter den Valois | behoben |
| 7 | Alle haben dasselbe allgemeine Kapitel und die Staatsform „Nationalstaat“ | behoben, Schweden und Polen weiter mit allgemeinem Kapitel |
| 8 | „das Zeitalter des Napoleonischen Zeitalters“ | behoben: das Zeitalter Napoleons |
| 9 | Byzanz stellt „Kataphrakten“ | behoben |

## Was schon gut war
- Fünf Fenster beim Wechsel, danach höchstens zwei Entscheidungen je Runde.
- Forschung reicht bis 1821.
- Republiken: Niemand erbt, die Versammlung wählt, oft einen Feldherrn. Geprüft für Frankreich, USA und Rom.
- Uniformen, Bärenfellmützen, Linien und Karrees sind auf einen Blick eine neue Zeit, Karte mit Fabriken ebenso.

## Schlacht
Nur Werte geändert, keine neuen Verhaltensregeln. Alte Spießhaufen brachen im Musketenfeuer nach Sekunden. Fußvolk mit alter Ausrüstung nimmt dort jetzt 40 % weniger Schaden und Schrecken (`NAP_WERT`). Der Mut sinkt im Feld 15 % langsamer (`ROLLE.zaeh`), darum dauern Schlachten länger. Dazu ein Faktor je Volk (`ABGLEICH_NAP`).

| Größe | Ziel | vorher | nachher |
|---|---|---|---|
| Rom neu – alt / Rhomäer neu – alt | 60–65 % | 88 / 100 % (32) | 69 / 66 % (64) |
| Reiter von vorn gegen Füsiliere / Linie | 25–40 % | 17 / 29 % (24) | 22 / 34 % (32) |
| Reiter gegen Karree | höchstens 10 % | 0 % | 0 % |
| Schlacht neun gegen neun | 240–360 s | 224 s | 250 s |
| Vorlage „Napoleon“ | – | 194 s | 204 s |

| Paarung | vorher (32) | nachher (48) | | Paarung | vorher (32) | nachher (48) |
|---|---|---|---|---|---|---|
| Rom – Frankreich | 28 % | 58 % | | Rom – Osmanen | 50 % | 58 % |
| Rom – Preußen | 28 % | 47 % (64) | | Rhomäer – Osmanen | 41 % | 54 % |
| Rom – Großbritannien | 34 % | 42 % (64) | | Frankreich – Österreich | 53 % | 54 % |
| Rom – Russland | 50 % | 55 % (64) | | Frankreich – Großbritannien | 56 % | 53 % (64) |
| Rom – Österreich | 13 % | 31 % | | Italien – Österreich | 9 % | 38 % |

Offen: Österreich bleibt gegen Rom und Italien zu stark. Schwächere Werte (× 0,87 auf 0,83) änderten kaum etwas, es liegt an seinen zwei schweren Reitertrupps.

## Nachgezogen aus der Frühen Neuzeit
- Dreispitz und Uniform vor 1660: Krisen, Ambitionen, Siege und Niederlagen zeigen vorhandene Bilder der Renaissance (`NZ_BILD`). Bilder der Ereignisketten (`ke_…_n1`) sind unverändert.
- Rom – Venedig 59 %, Rom – Frankreich 48 %, Rhomäer – Osmanen 50 % (je 64 Schlachten).

## Offen, nicht gebaut
- Griechische Städte sehen in der Schlacht deutsch aus, Rom in der Testschlacht auch (Italien baut ein anderer Agent).
- Zwei Köpfe mit Hüten späterer Zeit kommen noch vor, wenn viele Leute am Tisch sitzen.

## Fehlende Gemälde (PC)
- Rom und Konstantinopel um 1800, je 1600×900.
- Ein Kabinett um 1800 ohne Perücken, 1600×900.
- Parlament oder Nationalversammlung für Republiken, 1600×900.
- Je drei Männer um 1800 für Italien, Griechenland, Deutschland und Russland, 300×400.
