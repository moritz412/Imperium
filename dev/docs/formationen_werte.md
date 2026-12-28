# Formationen mit Wirkung (Moritz, 28.12.: „sollen Effekte und Werte haben, spielerische Relevanz“)

Stand 28.12.: eingebaut und gemessen (Bewegung seit v477, Wirkung im Zweig ag2-form). Die Zahlen unten sind die gemessenen Endwerte.

## Grundsatz
Jede Formation hat eine Stärke, eine Schwäche und einen klaren Gegner. Kein Pflicht-Klicken: Truppen stehen von selbst in ihrer üblichen Ordnung, der Spieler wechselt nur, wenn es sich lohnt. Wechsel dauert einige Sekunden und ist im Nahkampf nicht möglich (Ring ausgenommen).

| Formation | Wer / wie | Front | Seite, Rücken | Geschosse | Tempo |
|---|---|---|---|---|---|
| Sarissen-Phalanx | von selbst (Piken) | Abwehr ×1,4, Angriff ×1,35, Schaden ×0,8, Ansturmwucht ×0,25, hält Reiter mit 0,95 | Abwehr ×0,7, Angriff ×0,45, Schaden ×1,15, kaum Parade, keine Schildreihe, Moralverlust ×0,7 (Rücken ×1,6 dazu), dreht im Nahkampf nicht | ×0,8 | ×0,95 |
| Hopliten-Schildwall | von selbst (griech. Speer) | Abwehr ×1,15, Schaden ×0,9, Ansturm ×0,5, hält 0,8 | Abwehr ×0,6, Angriff ×0,6, Schaden ×1,3, Ansturm ×1,25, Moral ×1,2 (Rücken ×1,3) | Schild vorn +0,15 | ×0,88 |
| Geschlossener Schildwall | Hopliten mit Knopf | Abwehr ×1,3, Ansturm ×0,4 | wie oben, etwas milder | ×0,8, Schild +0,25 | ×0,85, kein Lauf |
| Schildwall | Knopf: Kelten, germanische Speere, Triarier u. a. | Abwehr ×1,2, Ansturm ×0,5 | Abwehr ×0,9, Schaden ×1,05 | ×0,8, Schild +0,25 | kein Lauf |
| Freier Kampf | von selbst (Kelten, Germanen) | Ansturm ×1,15; gegen geschlossene Front Angriff ×0,93 | Angriff auf offene Flanke ×1,15 | – | – |
| Keil zu Fuß | Knopf: germanische Schwerter | Abwehr ×0,85; bricht Linie bis 3 Glieder oder Schildwall (Angriff ×1,25, Moral −12, Durchbruch), gegen tiefe/Speere ×0,85 | Abwehr ×0,8 | – | – |
| Reiterkeil | Knopf | wie bisher; Ansturm gegen dünn ×1,45 / mittel ×1,25 / tief ×1,05 | wie bisher | – | – |
| Schildkröte | Knopf (Legionäre) | Abwehr ×0,75, Angriff ×0,8, Ansturm ×1,4 | wie Front | ×0,25 | ×0,4 |
| Ring (eingekreist) | von selbst | – | keine Flanke | ×1,25 | steht |

Wechsel: Schildwall und Keil 4 s, Schildkröte 5 s. Im Nahkampf kein Wechsel; ein begonnenes Auflösen läuft zu Ende, ein begonnenes Bilden bricht ab.
Hang und Wald: ab Neigung 0,05 schrumpfen die Frontvorteile der Phalanx (Hopliten halb), die Sarissen-Phalanx verliert bis 30 % Abwehr.
Die Tabelle oben gilt für Epoche 0 und 1 (spätere: unten). **Verbindliche Werte: `dev/src/schlacht/004b_formationen.js`.** Messen: `dev/tests/form_mess.js`, Prüfen: `dev/tests/form_t.js`.

## Quellen
- Phalanx: Polybios XVIII 28–32: vorn unwiderstehlich, solange sie geschlossen auf ebenem Boden steht; die hinteren Glieder können sich nicht umdrehen. Die schräg gehaltenen Sarissen der hinteren Glieder fangen Geschosse ab, die über die vorderen fliegen. Also **etwas** Schutz von oben, nicht keiner.
- Leichte Truppen gegen Hopliten: Lechaion 390 v. Chr. (Xenophon): Peltasten vernichten einen großen Teil einer spartanischen Abteilung, die sie nicht einholen kann.
- Schildkröte: Cassius Dio XLIX 30 (Schutz gegen Pfeile); er berichtet auch, dass parthische Panzerreiter eine römische Schildordnung zerschlugen.
- Rest siehe `formationen.md`.

## Mittelalter, Frühe Neuzeit, Napoleon (28.12.)
Übliche Ordnung von selbst (`formSpaet`), keine neuen Knöpfe. „Schildwall“ (Speere) und „Keil“ (Ritter, Epoche 2) wirken epochengerecht, Wechsel wie bisher sofort.

| Ordnung | Wer | stark | schwach | Quelle | Sicherheit |
|---|---|---|---|---|---|
| Speerlinie | Speerträger Epoche 2/3 | Reiter von vorn | Flanke, Beschuss | wie Speerwall | wahrscheinlich |
| Speerwall (Knopf) | Speere mit „Schildwall“ | Reiter von vorn | Pfeile/Kugeln, Umfassen | [Schiltron, Falkirk 1298](https://en.wikipedia.org/wiki/Schiltron) | belegt (Schottland), sonst übertragen |
| Pikenhaufen | lange Piken ab Epoche 2 | Reiter und Fußvolk von vorn | Pfeile, Kugeln | [Bicocca 1522](https://en.wikipedia.org/wiki/Battle_of_Bicocca) | belegt (Beschuss); Rundumfront wahrscheinlich |
| Ritter en haie | schwere Lanzenreiter | Fußvolk ohne Speere | Speere, langer Nahkampf | nur allgemein; [Angriffe auf Bogenschützen mit Pfählen](https://deremilitari.org/?p=1317) | geschätzt |
| Reiterkeil (Knopf) | Reiter Epoche 2 | dünne Linien | tiefe Linien, Speere | wie Antike | geschätzt |
| Offener Schwarm | berittene Schützen | Beschuss | Nahkampf, Reiteransturm | nicht an einer Quelle geprüft | geschätzt |
| Feuerlinie | Musketen ab Epoche 3 | Beschuss (dünnes Ziel) | Flanke, Reiter von der Seite | [Napoleonische Taktik](https://en.wikipedia.org/wiki/Napoleonic_tactics) | belegt (Flanke/Reiter); „dünnes Ziel“ Spielregel |
| Angriffskolonne | Grenadiere | Sturm mit dem Bajonett | Feuer | ebd. (großes Ziel) | belegt (Schwäche), Sturmwucht wahrscheinlich |
| Plänklerkette | Jäger, Guerilla | Beschuss | Reiter, Nahkampf | ebd. (offene Ordnung) | belegt (Ordnung), Werte geschätzt |
| Attacke mit blankem Säbel | Kürassiere, Husaren, Reiter ab Epoche 3 | Schützen, offene Reihen | Speere, langer Nahkampf | [Karakole](https://en.wikipedia.org/wiki/Caracole): Gustav Adolf ließ mit der Klinge angreifen | wahrscheinlich |

**Werte** (nur in `004b_formationen.js`, Tabelle `FORM`).

**Ohne eigene Ordnung, mit Grund:**
- Amerika: Nach der Eröffnung Einzelkampf ([Azteken](https://www.worldhistory.org/Aztec_Warfare/.md)). Ein Bonus („freier Kampf“) machte die Azteken in der Messung zu stark.
- China, Japan, Korea, Osmanen, Indien, Westafrika: dünne Quellenlage (nichts Belastbares nachgeschlagen; Japan nur eine Seite ohne Einzelbelege). Sie bekommen dieselben Ordnungen nach Waffe (Speer, Pike, Muskete, Reiter). Das ist geschätzt.
- Speere im napoleonischen Zeitalter: keine Ordnung.

**Vorschläge (nicht gebaut):** Karree für Musketenfußvolk gegen Reiter (stark rundum gegen Reiter, schwach gegen Geschütze und Feuer; braucht Knopf und Figurenumbau, [Quelle](https://en.wikipedia.org/wiki/Napoleonic_tactics)). Pfähle vor Langbogenschützen (Agincourt; braucht sichtbare Pfähle). Pike und Schuss als Nachbarschaftsschutz. Runder Schiltron (Figuren nach außen). Pistolenreiter mit Schuss.

### Messung (28.12., Cloud, Computer gegen Computer; `form_mess.js spaet|volk2|volk3|volk4`)
Völker bei gleichen Kosten, je 16 Saaten (64 Schlachten je Volk), vorher → nachher, Siegquote in %:
- Mittelalter: England 47→50, Byzanz 73→73, Araber 52→64, Mongolen 16→19, China 63→44. Dauer 261→261 s.
- Frühe Neuzeit: Spanien 64→61, Osmanen 47→42, Polen 48→42, Japan 28→33, Azteken 63→72. Dauer 303→296 s.
- Napoleon: Frankreich 63→73, England 28→41, Russland 47→48, Osmanen 45→41, China 67→47. Dauer 268→274 s.
Ziel 40–60 % nicht überall erreicht, schon vorher nicht (Einheitenwerte und Preise). Der Computerkampf ist nicht exakt wiederholbar (gleicher Stand, gleiche Saaten: bis ±9 Punkte bei 32 Schlachten).

## Nacharbeit 28.12.: Flanke, Balance, Reiterstoß
**Ursache der schwachen Flanke:** Jede Linie drehte sich vor dem Kontakt und 1,5 s danach zum Angreifer; die Flanke erlosch sofort (nur die starre Phalanx behielt sie).
**Regel jetzt** (`FORM_UMF` in 004b): Ein Gegner näher als 45 m dreht eine stehende Truppe nicht mehr von selbst (Befehl „Drehen“ geht). Wer in Seite/Rücken gefasst wird, bleibt überrumpelt: Kampfwert ×0,8 / ×0,75, Moral −7 / −9 (Reiter mehr), kein Drehen, bis er 6 s aus dem Nahkampf ist. Geschosse von Seite/Rücken erschüttern stärker. Ausgenommen: Plänkler, Schwärme, Elefanten, Geschütze, Stürme auf Städte.
**Reiterstoß** (`FORM_STOSS`): Keil gegen dünne Linie Moral −14 und Durchbruch, in tiefer Linie selbst −10; en haie gegen Reiter und Lockere −14.
**Grundordnungen:** Das Tempo (Sarissen ×0,95, Hopliten ×0,88) gilt von Anfang an.
**Balance:** nur Schlachtwerte, Tabellen `ABGLEICH` und `ABGLEICH_LEBEN` in `004_kern.js`, jeder Wert höchstens ±15 %; Kampagne und Preise unverändert.

Völker, je 128 Schlachten (Siegquote %, mittlere Dauer):
- Antike: Rom 43, Makedonien 54, Griechen 55, Kelten 48, Germanen 51 (355 s)
- Mittelalter: England 47, Byzanz 59, Araber 48, Mongolen 45, China 50 (257 s)
- Frühe Neuzeit: Spanien 39, Osmanen 45, Polen 39, Japan 63, Azteken 63 (257 s)
- Napoleon: Frankreich 63, England 49, Russland 38, Osmanen 56, China 44 (244 s)

Gleiche Truppe gegen gleiche (16 Saaten, Verteidiger gedreht): Seite und Rücken Fußvolk 94–100 %, Reiter Seite 63–84 %, Rücken 100 %. Von vorn streut 38–75 %, Ausreißer Piken (13–25 %, Angreifer im Nachteil) und Reiter (bis 91 %).
