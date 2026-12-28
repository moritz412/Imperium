# Konzept „Bewegung“ – Zweikampf, Gefüge, keine Klone (Probe 28.12.2026)

Probe: `dev/proto/probe_bewegung.html` (`?szene=A|B|C`, `p=1..6`, `modus=beide|alt|neu`). Der Schlachtkern ist **unverändert**; die Probe holt sich nur seinen Figuren-Shader (F2).
Echtes iPad nicht getestet. Keine Bildraten gemessen.

## Was die Probe zeigt
- **A Zweikampf:** 6 abgestimmte Abläufe (Stich nach Parade · Hieb mit Treffer · Schildstoß und Stich · Niederringen und Stich am Boden · Speer in die Lücke · Abwehr und Gegenstoß ohne Tod).
  Beide Männer sind in einem gemeinsamen Raum geschrieben (Waffenspitze/Schildmitte als Ziel, Arm- und Bein-IK, feste Füße, Blick zum Gegner). Abstand Spitze–Ziel an den Netzen
  im Treffbild (±1 Bild): 0,3 bis 5,5 cm (`figuren/probe_paare.json`; nächster Netzpunkt, keine Durchdringungsprüfung).
- **B Gefüge 40 gegen 40:** Römer: vorn Deckung/Stich, zweites Glied sticht über die Schulter, hinten schieben (Druckwellen), Ablösung durch die Gasse, Lücken und leere Rotten schließen.
  Kelten: lockerer Haufen, einzeln vorspringen, ausholen, zurückweichen, nachdrängen, brüllen. Das ist eine eigene kleine Simulation der Probe, **nicht** die Kampfregeln.
- **C Keine Klone:** Baukasten je Volk (4–5 Köpfe, Haar, Bart, Helm, Rumpf, Mantel, Schild, Waffe) mit einer Textur; je Mann Statur (Höhe 0,93–1,07), Haar- und Stofffarbe.
  Keine realen Personen (Kopfformen sind zufällige Verformungen des MPFB-Grundkopfs).
- „Heute“ ist in der Probe **nachgestellt** (gleiche Clips, Reaktionslogik wie `reaktion()`), nicht der laufende Kern.

## Gemessen (Cloud)
| | heute (nachgestellt) | neu |
|---|---|---|
| Dreiecke je Mann, nahe Stufe | 7.300–8.900 sichtbar je Look (Paket 12.000–12.600) | 6.300 (Kelten) · 8.100 (Legion) |
| Zeichenaufrufe B, 80 Mann, 2 Bausätze, mit Schatten | 5 | 73 |
| Zeichenaufrufe C, 42 Mann, 3 Bausätze | 7 | 107 |
| Instanzdaten je Bild, 80 Mann (CPU) | 0,03–0,06 ms | 0,10–0,17 ms |
| Probe-Simulation je Bild, 80 Mann | 0,21–0,22 ms | 0,20–0,32 ms |

Die Dreieckszahl der Seite „heute“ in der Probe (2 Mio. bei 80 Mann) ist zu hoch, weil sie alle vier Looks mitrechnet; der Kern teilt sie auf.
Grafikspeicher: Bausatz-Textur 1024² + 1024² + 512² ≈ 12 MB, so groß wie ein heutiger Bausatz. **Ersetzt** er ihn: ±0. Neue Clips als Float-Textur: +1,5 MB (Schwert), +1,4 MB (Lang), +0,6 MB (Speer).
Zusammen ≈ +3,5 MB; kommt ein Baukasten *zusätzlich* dazu, sind es +12 MB je Stück und das Budget von 10 MB ist gerissen.

## Einbauplan in den Schlachtkern
| # | Schritt | Aufwand | Regeln berührt? |
|---|---|---|---|
| 1 | Statur je Mann (±7 % Höhe, ±10 % Breite) in `instSchreiben` | 0,5 Tag | nein (nur Bild; Trefferflächen bleiben) |
| 2 | Gefüge-Clips `g_deckung`, `g_stich`, `g_schulter`, `g_schieben`, `g_hieb` in `b2_schwert/lang/speer`; im Linienkampf je Glied wählen (heute steht hinten `stehen_bereit`) | 1–1,5 Tage | nein, solange nur `setClip` in Leerlauf-Zweigen. Sticht Glied 2 heute schon mit Speer (Reichweite über `gliedVon`): nur Bild tauschen |
| 3 | Zweikampf-**Bausteine** statt ganzer Abläufe: Ausholen/Stich (Treffer bei 50 %, wie `sHitT`), Deckung, Gegenstoß, Sturzvarianten; Auswahl in `reaktion()` nach dem schon feststehenden `out` | 2–3 Tage | Zeiten (`sHitT`, `sPer`, `sCool`) unverändert lassen; KI und Werte nicht anfassen |
| 4 | **Finisher** (Parade-Stich, Schildstoß-Stich, Niederringen, Speerlücke), wenn `out===3` und der Schaden tödlich ist; Partner kurz auf den Paarabstand drehen/rücken (nur Bild, wie `sKX`) | 2–3 Tage | Risiko: der Tod fällt heute im Augenblick des Treffers – Finisher dürfen Tod, Moral und Nachrücken nicht verzögern |
| 5 | Bausatz-Figuren (Kelten, Legion, Aufgebot) in `kitBauen`: je Baustein ein Netz, je Mann feste Bausteinliste aus der Saat | 2–3 Tage | nein |
| 6 | Weitere Völker/Bausätze, Reiter ausgenommen | je Bausatz 0,5 Tag | nein |

Empfohlene Reihenfolge: 1, 2, 5, 3, 4.

## Risiken
- **Zeichenaufrufe:** ein Bausatz braucht 25–35 Netze je Detailstufe, mit Schatten doppelt. Deshalb Bausätze nur in der nahen Stufe, mittel/fern beim heutigen 4-Look-Netz (dafür 4 feste Zusammenstellungen backen).
  Alternative: ein Netz mit Bausteinmaske je Ecke (1 Aufruf, aber etwa dreifache Eckenarbeit). Auf dem iPad messen, bevor entschieden wird.
- **Abstand:** die Paare sind auf 1,62 m (Speer 2,05 m) geschrieben. Im Kern schwankt der Abstand; ohne Ausrichten treffen die Waffen daneben. Den Abstand im Kern zuerst messen.
- **Fußarbeit:** die Ausfallschritte verschieben die Hüfte bis 1,3 m (Niederringen). Für den Kern auf etwa 0,5 m kürzen oder den Anker nachziehen.
- **Hang:** Paare sind für ebenen Boden gebaut.
- **Menge:** in einer Schlacht sieht man 6 Abläufe schnell wieder; je Waffenpaarung braucht es 3–4 Finisher, mit Spiegelungen und Tempostreuung.
- **Schatten:** Der Kern nutzt für Schatten die fernste Stufe in einem Netz; ein Bausatz braucht dafür eine eigene feste Fassung.

## Was noch nicht überzeugt
- Treffer haben wenig Wucht: kein kurzes Stocken der Klinge im Moment des Kontakts, die Stürze sind die alten Todesclips (teils fliegen Schild und Arm hoch).
- Beim Niederringen sitzt der Gestoßene kurz aufrecht, bevor er liegt.
- Klingen und Schilde können sich und Körper beim Ausholen und Zurückziehen durchdringen (nicht geprüft).
- Gesichter wirken auf Schlachtentfernung vor allem über Bart, Haar, Helm und Haut; die Kopfform selbst sieht man erst nah. Vollbärte sind eine einfache Schale.
- Filzkappen wirken wie hoher Haarschopf; Aufgebot-Stoffe etwas streifig.
- Gefüge: die Männer gleiten beim Aufschließen stellenweise (Schritttempo nicht an den Clip gekoppelt).
- Speer: nur ein Überhandstoß.

## Zweite Runde (28.12.): Masse, Einkreisung, Formationen
Alle drei Szenenarten laufen in **einer** kleinen Simulation (`PS.masse` in `probe_szenen.js`): Plätze je Formation, feste Rotten (Vorder- und
Hintermann), freie Männer an den Flanken. Es ist weiter eine eigene Simulation der Probe, **nicht** die Kampfregeln. Belege und Erfahrungswerte:
`dev/docs/formationen.md`. Bildraten nicht gemessen, echtes iPad nicht getestet.

### Einbau in den Schlachtkern, je Szene
**Gefüge.** Der Kern kennt Glieder (`gliedVon`, `sSlot`), aber keine festen Rotten. Nötig: je Mann ein Verweis auf den Vordermann; das zweite
Glied zieht seinen Zielpunkt aus dessen wirklicher Lage (0,86 m dahinter) und bekommt beim Fall des Vordermanns sofort dessen Gegner.
Haltungen des zweiten Glieds nur in Leerlauf-Zweigen (`017_bewegung.js`), dafür die Clips `g_*` und `schild_hoch` in die Bausätze.
Umfassen braucht Zielplätze an der Flanke der gegnerischen Einheit (Breite und Ausrichtung sind je Einheit bekannt) und einen Umweg vor oder
neben dem Block. Das **ändert das Verhalten** (wer wen erreicht) und damit die Balance: vorher mit Kampfläufen vergleichen.
Fußarbeit: Cliptempo an den wirklichen Weg koppeln (`setClip` mit Tempo = Weg je Sekunde / Schrittempo × Größe), quer mit `g_seit`.

**Eingekreist.** Der Kern hat schon `kessel` (`kesselAn`) und die Enge (`enge(i)`, `u.gedr`). Neu wäre nur das Bild: beim Kessel Plätze auf
einem gerundeten Viereck (Umfang = Lebende × 0,78 m / 0,74), Blick nach außen, Innenreserve; die Angreifer verteilen sich nach Winkel.
`enge` wirkt unverändert weiter. Die Plätze sollten die Einheit nicht gegen den Befehl des Spielers festhalten.

**Formationen.** `u.fa` kennt `schildwall`, `schildkroete`, `keil`. Schildwall: vorn Deckung (heute `testudo_vorn`), Glied 2 stößt über die
Schulter (Reichweite je Waffe prüfen), Abstand 0,64 m. Phalanx (`def.sar`): Gegner an der Front bleiben an den Spitzen (etwa 3,5 m), Flanke
ist verwundbar. Keil: nur Plätze und Schiebegewicht (Keilmänner geben weniger nach). Aufbrechen des keltischen Walls wäre ein neuer Zustand
(Formation fällt auf `locker`, ausgelöst von Verlusten oder Moral) – eine Regeländerung, die Moritz freigeben müsste. Völker je Formation nach
der Tabelle in `formationen.md`.

### Gemessen in der zweiten Runde (Cloud, Chromium mit Software-Grafik, je 30–55 s)
| Szene | Kelten* kämpft/drängt/läuft/wartet % | Glied 1–2 Median / 90 % (m) | Lücke gefüllt Median / 90 % (s) | Standfuß (m/s) |
|---|---|---|---|---|
| Gefüge | 53/29/18/0 | 0,87 / 1,08 | 0,3 / 1,0 | 0,24 |
| Kelten-Schildwall | 48/31/21/1 | 0,86 / 1,02 | 0,4 / 0,5 | 0,21 |
| Hopliten-Wall | 56/30/14/0 | 0,86 / 1,00 | 0,3 / 0,9 | 0,23 |
| Phalanx | 50/31/18/0 | 0,86 / 2,0 | 0,4 / 0,5 | 0,22 |
| Germanen-Keil* | 34/28/28/10 | 0,86 / 1,02 | 0,4 / 0,7 | 0,17 |
| Schildkröte | 42/39/17/3 | 0,86 / 0,91 | – | 0,17 |
| Eingekreist | 34/25/35/5 | 0,87 / 0,98 | 0,3 / 0,6 | 0,21 |

*„Kelten“ = angreifende Seite (im Keil die Römer; im Schildwall anfangs die Römer). Schläge ohne Gegner in Reichweite: 0 in allen Szenen
(Hiebe auf Sarissenschäfte werden getrennt gezählt). Standfuß = Tempo des aufgesetzten Fußes, während der Mann geht; die alte Zählweise
(auch Schwebephase) ergibt 0,38–0,60, vorher 0,7 im Gefüge.
