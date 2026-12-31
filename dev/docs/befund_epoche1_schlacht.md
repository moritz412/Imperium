# Befund: Epoche 1 (Völkerwanderung) in der Schlacht, Sicht Roms (31.12.2026)

Stand v533, geprüft mit `dev/tests/epoche1_bild.js` (Bilder) und `rollen_mess.js SATZ=volk` (16 gespiegelte Schlachten je Paarung, gleiche Kosten, Computer gegen Computer).
Bilder: `/home/claude/ablage/e1schlacht/vorher/` (nicht im Repo). Echtes iPad nicht getestet.

## Mängel nach Wichtigkeit

| # | Mangel | Beleg |
|---|---|---|
| 1 | **Stadtmauern sehen nach Hochmittelalter aus**: runde Türme mit spitzen Schieferkegeln vor einer antiken Stadt. Gilt für Rom West, Ost und jede Steinstadt ohne eigenen Stil | `rom1_mauer`, `ost1_mauer` |
| 2 | **Alte Truppen schlagen die neuen**: Heer der Antike mit alter Ausrüstung gewinnt in Epoche 1 gegen das gleich teure neue Heer 14 von 16. Modernisieren schadet | `rom-romalt` 13 % |
| 3 | **Gegner ungleich**: Rom gegen Vandalen 0 %, Hunnen 6 %, Briten 25 %, Goten 44 %, Alemannen 50 %, Franken 100 %. Ostrom gegen Sassaniden 13 %, Hunnen 13 %, China 0 %, Goten 63 % | Messung |
| 4 | **Alle Fahnen tragen dasselbe dicke Kreuz**: Rom, Goten, Franken, Briten. Wirkt modern und trennt kein Volk | `goten_nah2` |
| 5 | **Germanen und Briten sind Wikinger**: jeder Schwertkämpfer im langen Kettenhemd mit Nasalhelm, Franken, Goten, Alemannen und Briten gleich | `franken_schraeg` |
| 6 | **Namen**: Roms Truppen heißen „Kettenhemdkrieger“, „Speerträger“, „Panzerreiter“. Ostrom hat um 400 „Thematen“ (erst 7. Jh.) | Protokoll |
| 7 | **Evocati** stehen auch mit neuer Ausrüstung mit eckigem Scutum der frühen Kaiserzeit da | `romsonder_schraeg` |
| 8 | **Innenstadt wie in der Antike**: unversehrter Tempel, Theater, kein Kirchenbau, kein Verfall | `rom1_innen` |
| 9 | **Persische Mauer** gleich wie in der Antike: Quader, eckige Türme | `pers0_mauer`, `pers1_mauer` |
| 10 | **Römisches Marschlager** in beiden Epochen gleich | `castrum0`, `castrum1` |
| 11 | Germanische Holzstadt gleicht der keltischen bis auf die Hausgrößen | `germ1`, `kelt0` |

## In Ordnung

- Roms Fußvolk ist neu: Ovalschild mit Kreismuster, Kammhelm, lange Tunika, Hosen, Spatha (`R1_comitat`, `R1_speer`). Aus Spielhöhe deutlich heller und anders als Hastati. Mit alter Ausrüstung bleiben Hastati Hastati, das ist gewollt.
- Reiterei: Schuppenpanzer, lange Lanze. Bogenschützen mit Kompositbogen statt Velites.
- Berufslegion mit neuer Ausrüstung trägt die Figur der Comitatenses.
- Gotische Wagenburg und Jurtenlager sind eigen. Belagerungsgerät: Onager statt Ballista.
- Musik kommt nach Volk und Epoche aus der Kampagne, Rufe sind zeitneutral.
