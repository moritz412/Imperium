# Befund: Rom geht in die Frühe Neuzeit

1\. Jan. 2027, Ausgangsstand main v539. Geprüft am Weg des Spielers: `newGame('rom')`, je rund 32 Runden Antike, Völkerwanderung und Mittelalter ohne Fenster, echter Wechsel über „Runde beenden“, danach Runden mit allen Fenstern. Wege: Rom bleibt Rom, Byzanz wird Rhomäerreich, Kirchenstaat und Sizilien. Test: `dev/tests/epoche3_t.js`. Nachbarn nur über die Tafel im Test (Titel, Ämter, Namen, Gesichter, Kapitel), nicht als eigene Partie. Echtes iPad nicht getestet.

## Vorab: Rom gegen Ungarn im Mittelalter
Nicht die Pfeile entschieden. Roms zwei Reitertrupps ritten nach 24 s allein in fünf ungarische und waren nach 36 s vernichtet. Neu (`015e_rosshalt.js`, nur Feldschlacht ab Mittelalter, nur Computer): Hat der Feind mindestens doppelt so viele Reitertrupps, bleibt die Reiterei am Flügel der eigenen Linie und greift an, was an die Linie kommt.
Gemessen ohne Nutzen und darum nicht drin: ermüdende Pferde, Schildbonus gegen Pfeile vom Pferd, Schützen zielen zuerst auf Bogenreiter, Fußvolk läuft Bogenreitern nicht nach.

| Paarung | vorher | nachher | | Paarung | vorher | nachher |
|---|---|---|---|---|---|---|
| Rom – Ungarn | 28 % | 50 % (64) | | Rom – Mongolen | 0 % | 50 % (32) |
| Byzanz – Ungarn | 42 % | 58 % (48) | | Byzanz – Mongolen | nicht gemessen | 50 % (32) |
| HRR – Ungarn | nicht gemessen | 42 % (48) | | HRR – Mongolen | 0 % | 17 % (48) |

Ungarn × 0,78 (war 0,76), Mongolen neu × 0,77. Hunnen sind nicht berührt, die Regel gilt erst ab Epoche 2. Offen: HRR – Mongolen 17 %, Rom – Seldschuken 33 %, Rom – Bulgaren 75 %.

## Mängel nach Wichtigkeit
| Nr. | Mangel (v539) | Stand |
| --- | --- | --- |
| 1 | Das neue Heer schlägt das gleich teure alte in 3 % der Schlachten, Modernisieren schadet | behoben, siehe Messung |
| 2 | „Die Schatzmeister melden 54.574 Gold Schulden“ bei voller Kasse; „Staatsbankrott“ löscht das Guthaben. Das Fenster wartete in der Schlange, bis die Kasse wieder voll war. Kann auch nach früheren Wechseln kommen | behoben: nur bei Gold unter 0 |
| 3 | Häuser des Mittelalters: 1500 herrschen „Crescentier“ und „Lakapenen“, an Roms Hof sitzen Sforza, Este und Medici | behoben |
| 4 | „Signore der Republik Venedig“, „Herzog von Süditalien“ für den Kirchenstaat, „Bey des Osmanischen Reichs“ | behoben: Doge, Gonfaloniere der Kirche, Sultan der Osmanen, König von Kastilien |
| 5 | Osmanen und Ungarn mit mongolischen Ämtern (Bitikchi, Noyan, Darughachi) | behoben, auch Seldschuken und Ungarn im Mittelalter |
| 6 | Hof und Heer mit Gehrock, Epauletten, Perücken und Uniformen von 1760 bis 1810 | behoben mit vorhandenen Bildern bis 1660, danach Barock |
| 7 | Alle außer den Osmanen haben dasselbe allgemeine Kapitel | behoben für Rom, Byzanz, Kirchenstaat, Italien, Venedig, Genua, Florenz, Sizilien, Neapel, Frankreich, Iberien, Habsburg, HRR |
| 8 | Forschung ab Runde 24 leer, das Zeitalter dauert 37 Runden | behoben: Das teuerste Drittel dauert mindestens zwei Runden, leer erst ab Runde 33 |
| 9 | Drei Entscheidungen in Runde 5 nach dem Wechsel | behoben: höchstens zwei |
| 10 | „Absolutismus“ für alle um 1500 | behoben: Kaiserreich, Republik, Ständemonarchie, Absolutismus erst ab 1660 |
| 11 | Roms Stadtansicht ist ein Kolonialhafen mit englischen Flaggen | besser: Stadt mit Kuppelkirchen, dasselbe Bild wie im Mittelalter |
| 12 | In der Schlacht tragen wieder fast alle dasselbe Kreuz | behoben: Adler, Stahlkreuz, Halbmond, Astkreuz, Lilie |
| 13 | „Bogenschützen“ der Osmanen tragen Musketen | Name geändert (Tüfek-Schützen), im Spiel nicht angesehen |

## Was schon gut war
- Fünf Fenster beim Wechsel (mit Siegmeldung), Zeitsprung und Nachfolger werden erklärt.
- Karte: Sternschanzen und dichte Städte, sofort als neue Zeit zu erkennen. Viertel heißen Manufaktur und Exerzierplatz.
- Schlacht: Bastionen, Zugbrücke, Piken, Musketen, Janitscharen. Der Unterschied zum Mittelalter ist auch aus Spielhöhe deutlich.

## Schlacht: woran es lag
Duell Rolle gegen Rolle (`rollen_mess.js SATZ=alt`) und Heer mit je einer alten Rolle (`SATZ=misch`):
- **Pfeile**: Musketiere haben oft keine Sicht, alte Bogenschützen schießen über alle hinweg und brachen den Mut. Alte Bögen jetzt mit Schaden × 0,4 und Schrecken × 0,5, Musketen laden schneller und erschüttern mehr (`NZ_WERT`).
- **Reiter**: Alte Ritter nahmen Pistolenreitern beim Stoß auf einen Schlag 14 Mut. Historisch war es umgekehrt. Duell neu gegen alt: 6 % → 92 %.

### Messung: Siege der erstgenannten Seite
Je acht gleich teure Truppen, gespiegelt, Computer gegen Computer. Streuung bei 48 Schlachten etwa 7 Punkte, dazu schwanken die Ergebnisse bei kleinen Wertänderungen stark.

| Paarung | vorher | nachher |
|---|---|---|
| Rom neu – Rom alt | 3 % (32) | 70 % (64) |
| Rhomäer neu – Rhomäer alt | 3 % (32) | 70 % (64) |
| Rom – Osmanen | 4 % (24) | 42 % (64) |
| Rhomäer – Osmanen | 8 % (24) | 38 % (48) |
| Rom – Frankreich | 46 % (24) | 33 % (48) |
| Rom – Kastilien | 50 % (24) | 52 % (48) |
| Rom – Habsburg | 29 % (24) | 54 % (48) |
| Rom – Venedig | 46 % (24) | 72 % (64) |

Offen: Neu gegen alt liegt über dem Ziel von 60 bis 65 %, Rom – Venedig zu hoch, Rom – Frankreich und Rhomäer – Osmanen zu niedrig. Mit Rom × 1,03 statt 1,06 lag Venedig bei 31 % und Osmanen bei 23 %, feinere Werte helfen also nicht.

## Offen, nicht gebaut
- Griechische Stadt der Neuzeit ist in der Schlacht eine deutsche Stadt mit Zwiebelturm. Italien und Iberien baut ein anderer Agent.
- Musketiere des Computers stehen oft verdeckt. Der Versuch, sie an die Flügel zu ziehen, brachte gemessen nichts.
- Byzanz hat am Hof weiter den antiken Marmorsaal.
- Ereignisbilder der Neuzeit mit Dreispitz bleiben in Krisen und nach Schlachten (`kr_…_n1`, `battle_win_n1`, `amb_…_n1`).
- England und die Langobarden haben nur das allgemeine Kapitel.

## Fehlende Gemälde (PC)
- Rom um 1500 mit Engelsburg und Baustelle der Peterskirche, 1600×900.
- Konstantinopel um 1500 ohne Minarette, 1600×900.
- Hafen der Renaissance ohne englische Flaggen für das Wechselfenster, 1600×900.
- Thronsaal der Renaissance und byzantinischer Thronsaal, je 1600×900.
- Sieg, Niederlage und Krise um 1550 (Piken, Landsknechte), je 1600×900.
- Je vier Männer um 1500 für Italien, Byzanz, Deutschland und England, 300×400.
