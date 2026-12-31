# Befund: Epoche 1 (Völkerwanderung) in der Schlacht, Sicht Roms (31.12.2026)

Mängelliste zum Stand v533, geprüft mit `dev/tests/epoche1_bild.js` (Bilder) und `rollen_mess.js SATZ=volk` (16 gespiegelte Schlachten je Paarung, gleiche Kosten, Computer gegen Computer).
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

## Behoben (Zweig `e1schlacht`)

| # | Neu | Datei |
|---|---|---|
| 1, 9 | Vorspringende U-Türme, Ziegelbänder, Rundbogentor, Werksteine alter Bauten im Sockel; Ostrom mit höheren Türmen; Persien mit Lehmziegeln, Blendnischen, Stufenzinnen. Im Spiel: Mauer 12 %, Tor 28 % zäher als in der Antike | `030c_spaetantike.js`, `009` |
| 8 | Basilika statt Tempel, Tempelruine, jedes neunte Haus ohne Dach, niedrigere Häuser, matter Putz, kein Theater | `030c`, `028` |
| 4 | Rom: Vexillum mit Christogramm, Reiter mit Draco. Goten Adler, Franken gekreuzte Äxte, Vandalen und Sachsen Eber, andere Germanen Raute, Briten Ringe | `013b_feldzeichen_spaet.js` |
| 5 | Zwei neue Figuren ohne Kettenhemd (`M1_krieger`, `M1_franke` mit Axt), sie ersetzen den Huskarl im Paketbestand der Schlacht. Kettenhemd nur noch für Veteranen, Gefolge, Foederaten | `004_kern.js`, `figur2/spaetzeit.py` |
| 6 | Comitatenses, Limitanei, Sagittarii, Catafractarii; Veteranen Palatini, Lanciarii, Clibanarii; Ostrom ohne Thematen; Goten, Vandalen, Alemannen, Franken, Hunnen mit eigenen Namen. Karten zeigen die Schlachtfiguren | `014`, `015`, `048` |
| 7 | Evocati, Hilfsreiter und Reiter mit Fußkämpfern tragen mit neuer Ausrüstung neue Figuren | `004_kern.js` |
| 10 | Leinenzelte, runde Zelte der Foederaten, Trosswagen | `011c_lager_bild.js` |
| 2, 3 | siehe Messung. Comitatenses können Schildkröte und werfen vor dem Zusammenstoß einmal, Franken werfen Äxte; der Computer nutzt beides, nur in Epoche 1 und im Feld. Alte Fernwaffen schwächer (alle Epochen), alte Truppen in Epoche 1 mit 3 Punkten weniger Mut | `004_kern.js`, `016` |

## Messung: Siege der erstgenannten Seite

Vorher 16, nachher 32 gespiegelte Schlachten. Streuung bei 32 Läufen etwa 9 Punkte.

| Paarung | vorher | nachher | | Paarung | vorher | nachher |
|---|---|---|---|---|---|---|
| Rom – Westgoten | 44 % | 53 % | | Ostrom – Westgoten | 63 % | 69 % |
| Rom – Vandalen | 0 % | 44 % | | Ostrom – Hunnen | 13 % | 50 % |
| Rom – Franken | 100 % | 63 % | | Ostrom – Sassaniden | 13 % | 56 % |
| Rom – Alemannen | 50 % | 66 % | | Ostrom – China | 0 % | 50 % |
| Rom – Hunnen | 6 % | 47 % | | Rom – Briten | 25 % | 41 % |
| Rom neu – Rom alt | 13 % | 63 % | | | | |

Die Heere bestehen aus je acht gleich teuren Truppen (`HEER` in `rollen_mess.js`), Rom mit einem Reitertrupp, Vandalen und Goten mit drei. Andere Zusammensetzungen sind nicht gemessen.
Der Ausgleich steht in `ABGLEICH_SPAET`. Franken (× 1,3) und Alemannen (× 1,22) liegen über den sonst üblichen 15 %, weil ihr schwertlastiges Heer unter Pfeilen leidet.

## Offen

- Doppelte Landmauer von Konstantinopel fehlt: Eine zweite Mauer wäre ein neues Hindernis für Wege und Leitern. Höhere Türme gibt es, den Graben nur, wenn er in der Festung ausgebaut ist.
- Ostrom gegen Goten, Rom gegen Franken und Alemannen liegen über 60 %.
- Germanische Holzstadt gleicht weiter der keltischen (Punkt 11).
