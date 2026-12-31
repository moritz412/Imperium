# Befund: Rom geht in die Völkerwanderung

31\. Dez. 2026, Stand main v533. Geprüft am Weg des Spielers: `newGame('rom')`, 30 bis 32 Runden Antike (Eroberungen, Viertel, Forschung nachgestellt), echter Wechsel über „Runde beenden“, danach 20 Runden. Test: `dev/tests/epoche1_t.js`. Echtes iPad nicht getestet.

## Mängel nach Wichtigkeit
| Nr. | Mangel (v533) | Stand |
| --- | --- | --- |
| 1 | Roms Herrscher heißt „Herzog von Süditalien“, mit wenig Land „Dux“, mit viel Land „König“ | behoben: Augustus, solange Rom, West- oder Ostrom besteht |
| 2 | Wer „Rom“ behält, bekommt weiter republikanische Namen (Quintus Domitius) | behoben: Flavius Aëtius, Honorius, Placidia |
| 3 | Computerreiche behalten beim Volkswechsel Haus und Herrscher der Antike: Franken unter dem „Haus des Luernios“, Vandalen unter „Magoniden“, Sassaniden unter „Seleukiden“ | behoben, laufende Spielstände werden beim Laden berichtigt |
| 4 | Ämter der Republik: Quästor, Legat, Prokonsul | behoben: Praefectus Praetorio, Magister Militum, Quaestor Sacri Palatii, Vicarius |
| 5 | Nach dem Wechsel sind alle Hofämter ohne ein Wort leer, die Boni weg | behoben: Nachfolger mit gleicher Fähigkeit |
| 6 | Statthalter bleiben über hundert Jahre dieselben Menschen | behoben: Nachfolger, Auftrag und Kasse bleiben |
| 7 | Kapitel „Das letzte Rom im Westen“ behauptet ein geteiltes Reich und fremde Herren in Italien, auch wenn der Spieler alles hält; „Rom“ hat nur das allgemeine Kapitel | behoben: eigenes Kapitel, das den Besitz prüft |
| 8 | „Franken gelingt als erstem Reich der Durchbruch Domesday Book (1086)“ im Jahr 400 | behoben |
| 9 | Hunnen erst um 484, „Attila vor den Toren (451)“ um 540 | behoben: rund 40 Jahre früher, ohne falsche Jahreszahl |
| 10 | Staatsform „Stammesreich“, auch für Rom, China und Persien | behoben |
| 11 | Wertung der Antike kommt nach Volkswahl und Glauben, also mitten in der neuen Zeit | behoben: zuerst die Bilanz, dann das neue Bild |
| 12 | Frauen, Kinder, Hof und Stadtansicht Roms sind dieselben Bilder wie in der Antike; römische Feldherren mit Pelz und langem blondem Haar | behoben mit vorhandenen Bildern |
| 13 | In Rom heißen Taberne „Krug“, Stallungen „Koppeln“, Festplatz „Dorfanger“ | behoben |
| 14 | „Vandalen erklärt Rom den Krieg“, „Fürst von Franken“ | behoben in Meldungen und Titeln; einzelne Fenster offen |
| 15 | Titel fremder Zeiten: Wesir und Wali bei den Sassaniden, Mogultitel bei den Gupta, Darughachi bei den Hunnen, Shugo in Yamato | behoben |

## Was schon gut war
- Der Übergang hat einen Moment: Die eigene Hauptstadt versinkt im Staub, die neue wächst, die Jahre laufen. Danach ein Bild, höchstens vier Punkte, die Wahl des Volkes.
- Alte Einheiten bleiben, Umrüsten kostet sechs Runden lang die Hälfte. Viertel sind veraltet und wirken acht Runden voll.
- Es spielt sich anders: Wanderzüge auf der Karte, Hunnen, „Völker am Grenzfluss“, Forderungen der Nachbarn. Das Einkommen wächst trotzdem weiter.

## Funde für andere (nicht geändert)
- **Karte (behoben):** Bis v535 nutzten Antike und Völkerwanderung denselben Stadtbausatz. Jetzt: Mauer mit Ziegelbändern und runden Türmen, Basilika, Tempel und Arena als Ruine, leere Viertel, Langhäuser statt Rundhütten, dazu Aquädukte, Höfe und Meilensteine im Land (`128_spaetantike_karte.js`, Kennzeichen `s` in `KST.kx`). Test `epoche1_karte_t.js`. Aus der weiten Ansicht kaum zu sehen.
- **Stadtansicht:** Hintergrund ist dasselbe Gemälde der römischen Stadt wie in der Antike. `st_byz` zeigt ein Minarett und taugt für 400 n. Chr. nicht.
- **Runde danach (behoben):** `evFrei` in 033d, acht Runden lang höchstens zwei Entscheidungen, danach vier Runden drei. Wartendes bleibt in seiner Schlange im Spielstand; Frieden, Krisen und Putsch gehen vor.
- **Fehlende Gemälde:** Rom um 400 (Basilika, Aurelianische Mauer, leere Viertel), 1600×900; Taufe oder Predigt in früher Basilika, 1600×900; zwei bis drei spätrömische Männer (Chlamys mit Fibel, Diadem), 300×400.
- **Truppen (zweiter Agent):** Rom stellt „Speerträger“, „Kettenhemdkrieger“, „Bogenschützen“, „Panzerreiter“. Passend wären Limitanei, Comitatenses, Sagittarii, Clibanarii (oder Equites Cataphractarii).
