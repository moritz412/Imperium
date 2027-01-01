# Befund: Rom geht ins Mittelalter

31\. Dez. 2026, Stand main v537. Geprüft am Weg des Spielers: `newGame('rom')`, 32 Runden Antike, 32 bis 39 Runden Völkerwanderung, echter Wechsel über „Runde beenden“, danach Runden mit allen Fenstern. Wege: Rom bleibt Rom, Ostrom wird Byzanz, Westrom wird Kirchenstaat. Test: `dev/tests/epoche2_t.js`. Echtes iPad nicht getestet.

## Mängel nach Wichtigkeit
| Nr. | Mangel (v537) | Stand |
| --- | --- | --- |
| 1 | Roms Kaiser heißt nach dem Wechsel „Signore von Rom“, „Herzog von Süditalien“ oder „König von Italien“, Byzanz führt ein „Archon“ | behoben: Kaiser und Basileus, solange das Reich besteht |
| 2 | Um 900 sitzen „Ludovico Medici“ und „Francesco Farnese“ am Hof, das Herrscherhaus heißt „Theodosianer“ | behoben: Stadtadel des 10. und 11. Jh. (Crescenzi, Tusculum, Frangipani) |
| 3 | Gesichter mit rotem Barett, Halskrause, Pelzmütze und Uniform der Napoleonzeit | behoben mit vorhandenen Bildern |
| 4 | Wer die Völkerwanderung ausspielt, springt nur 14 Jahre. Dann sind alle Hofämter ohne ein Wort leer | behoben: dieselben Menschen bleiben im Amt |
| 5 | Nach einem Sprung von Jahrzehnten steht der Herrscher ohne Frau und Kinder da, die Thronkrise folgt sofort | behoben |
| 6 | Alle Völker haben nur das allgemeine Kapitel | behoben für Rom, Westrom, Ostrom, Byzanz, Kirchenstaat, Sizilien |
| 7 | Bis 968 bitten Alanen und Awaren um Land („Völkerwanderung · Wanderzug“) | behoben |
| 8 | „Fürst von Königreich Frankreich“, „Krieg mit Byzantinisches Reich“, „Scheich der Fatimiden“ | behoben: Artikel und Fälle (`artN`), Titel aus dem Reichsnamen |
| 9 | Ämter ohne Zeit: Feldmarschall und Hofgelehrter um 900 | behoben: eigene Ämter für Rom, Byzanz, Kirchenstaat, Sizilien, übriges Europa |
| 10 | Ostrom bekommt Byzanz nicht angeboten, wenn der Schwerpunkt in Italien liegt | behoben |
| 11 | Rom als deutsche Höhenburg am Fluss (Stadtansicht) | besser: Stadt mit Kuppelkirchen am Meer, Moschee darin wegretuschiert. Eigenes Bild fehlt |
| 12 | Dieselbe Einladung zur Koalition kommt zweimal in einer Runde | behoben |

## Was schon gut war
- Vier bis fünf Fenster beim Wechsel, danach höchstens zwei Entscheidungen je Runde (`evFrei` greift auch hier).
- Fortschritt ist sichtbar: Städte auf der Karte dicht und steinern statt spätantik, Burgen und Viertel mit neuen Bildern, Heere mit zwölf statt zehn Truppen.
- In der Schlacht neue Figuren für West, Byzanz und Orient, ummauerte Stadt mit Ziegeldächern und Kirche.

## Schlacht
| Mangel | Stand |
| --- | --- |
| Alle Reiche Europas tragen dasselbe dicke Kreuz | behoben: Adler, Kreuz mit vier Feuerstählen, Lilie, Schachband, Schlüssel, Rabe, Doppelkreuz (`013c_feldzeichen_mittelalter.js`) |
| Alte Truppen fast so gut wie neue, Völker ungleich | siehe Messung |
| Byzanz und Orient stehen hinter deutschen Stadtmauern mit Spitzdächern, über dem arabischen Tor hängt ein Kreuz | behoben mit dem Baukasten der Stadtmauer: Byzanz mit Ziegelbändern, Orient in Sandstein, beide mit flachen Zinnentürmen, kein Kreuz im Orient. In der Kampagne geprüft mit `mauer_ma_t.js` |
| Westliche Schilde tragen fast alle ein weißes Kreuz, auch bei Rom und Bulgarien | offen |

## Messung: Siege der erstgenannten Seite
Je acht gleich teure Truppen, gespiegelt, Computer gegen Computer (`rollen_mess.js SATZ=volk EP=2`). Vorher 16, nachher 32 Schlachten, Streuung bei 32 etwa 9 Punkte. Andere Zusammensetzungen sind nicht gemessen.

| Paarung | vorher | nachher | | Paarung | vorher | nachher |
|---|---|---|---|---|---|---|
| Rom neu – Rom alt | 56 % | 73 % (64 Schlachten) | | Byzanz neu – Byzanz alt | 44 % | 72 % |
| Rom – Frankreich | 25 % | 47 % | | Byzanz – Abbasiden | 63 % | 41 % |
| Rom – Heiliges Römisches Reich | 63 % | 63 % | | Byzanz – Seldschuken | 31 % | 47 % |
| Rom – Langobarden | 50 % | 53 % | | Byzanz – Bulgaren | 94 % | 63 % |
| Rom – Normannen Siziliens | 19 % | 56 % | | Byzanz – Normannen Siziliens | 13 % | 44 % |
| Rom – Abbasiden | 50 % | 59 % | | Rom – Byzanz | 38 % | 50 % |
| Rom – Ungarn | 6 % | 25 % | | | | |

Der Ausgleich steht in `ABGLEICH_MA` (`004_kern.js`). Bulgaren (× 1,24) und Ungarn (× 0,76) liegen über den sonst üblichen 15 %.

Offen: Rom verliert weiter klar gegen Ungarn. Noch schwächere Werte halfen nicht (16 % bei × 0,72), die Bogenreiter weichen dem Fußvolk aus. Das ist eine Frage der Taktik des Computers, nicht der Werte. Neu gegen alt liegt über dem Ziel von 60 bis 65 %.

## Vorschläge, nicht gebaut
- Theodosianische Landmauer: niedrige Vormauer und gemauerter Graben. Neues Hindernis für Wege und Leitern, darum eigenes Paket.
- Kreuzkuppelkirche als großer Bau in griechischen Städten, eigene Hofhäuser.
- Schildzeichen je Volk in den Figurentexturen.

## Fehlende Gemälde (PC)
- Rom um 900: Türme des Adels in Ruinen, Basilika, 1600×900.
- Konstantinopel mit Landmauer und Hagia Sophia ohne Minarette, 1600×900.
- Thronsaal von Byzanz, 1600×900.
- Vier Männer für Italien und vier für Byzanz (Tunika, Chlamys, Mönch, Krieger im Lamellenpanzer), 300×400.
