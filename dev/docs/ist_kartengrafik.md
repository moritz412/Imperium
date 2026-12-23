# Bestandsaufnahme Kartengrafik (v288, Stand 23.12.)

Grundlage: `/tmp/ist_v288.html` (Zeilennummern gelten dafür), Bilder in `/tmp/ist_karte/`, Software-Rendering in der Cloud
(1180x820, Pixeldichte 1, Stufe „hoch“). **Echtes iPad nicht getestet, keine Bildraten gemessen.**

## Messwerte (`renderer.info`, ein Kartenbild)
| Ansicht | Zeichenaufrufe | Dreiecke | Texturen |
|---|---|---|---|
| Heer nah (d 1,8) | 63 | 289 Tsd. | 20 |
| Rom nah (d 2,2) | 63 | 318 Tsd. | 20 |
| Küste (d 2,3) | 59 | 302 Tsd. | 20 |
| Mittel (d 6,5) | 84 | 610 Tsd. | 28 |
| Rom Epoche 3 | 74 | 525 Tsd. | 52 |
| Rom Epoche 5 | 79 | 888 Tsd. | 59 |

Bei Rom nah: Heerfiguren rund 160-200 Tsd. Dreiecke (größter Posten, auch Heere außerhalb des Bildes, `frustumCulled=false`),
Gelände 93 Tsd., Bäume 55 Tsd., Stadt Rom nur 6,5 Tsd. Ruhige Nahsicht (d<12) zeichnet laut `frame` alle 45 ms neu.

## Bestand je Bestandteil
| Bestandteil | Funktion (Zeile) | Material / Textur | Normal/Rauheit | Bewegung | Schatten |
|---|---|---|---|---|---|
| Boden | Shader `TF` (ab 20090), `BODTEX` 512, `detTex` 128, `TEXC` 13 Texel je Einheit (Alte Welt) | ShaderMaterial | gerechnete Normalen | Wolkenschatten | gebacken (`bakeShade`, `vSh`) |
| Relief | Höhenraster 5,2 je Einheit, Kacheln 72x72 (≈10 Tsd. Dreiecke) | wie Boden, Grate im Shader | gerechnet | nein | nur gebacken |
| Küste/Meer | im Gelände-Shader (`cd`, `foam`, Brandungsband, Glanz; bis 20215) | prozedural | Wellennormale aus `bod` | ja | Wolken |
| Flüsse, Brücken | `buildRivers`, `RIVMAT`, `riverBridges`/`bridgeG` | Shader; Brücke Lambert, Vertexfarbe | Wellen | Strömung | nein |
| Wald | `vegBBLoad/vegBBMesh/vegBBMat`, Atlas `img/veg_bb` 2048x1024, 2 Dreiecke je Baum | Shader, hartes `alphaTest` .5 | nein | keine | keine |
| Felder | Voronoi-Gewanne im Gelände-Shader | prozedural | nein | nein | nein |
| Straßen | `roadPts`, `syncRoads`, `ROADMAT` (20479) | MeshBasic, einfarbig | nein | nein | nein |
| Städte | `dioAttach` -> `stadtBau`/`nordDorf`/`weltStadt`, `enMat`+`stadtDetail` | Lambert, Vertexfarben, **keine Textur** | nein | Rauch `SMOKE` | keine |
| Stadtboden | `cityGround`, `GROUNDTEX` 64 px weicher Fleck | Lambert, transparent | nein | nein | nein |
| Häuser/Mauern | Teile der Stadtgeometrie bzw. `kit0-4` (`rebuildKit`, `KITMAT`) | Lambert, Vertexfarben | nein | nein | keine |
| Stadtfahne | Kit-Teil `flag`, **33 Dreiecke, eine Farbe**, `KITMATFL` | Lambert | nein | sehr kleine Welle | keine |
| Standarte Heer | `KF` `pole`+`tuch` (22206), Tuch 1x4 Segmente | Lambert, einfarbig, ohne Wappen | nein | **keine** | keine |
| Heerfiguren | `KF` (22183), `proto/kf` 320-px-Textur, 1700 bzw. 3049 (Reiter+Pferd) Dreiecke | Lambert | nein | **nur beim Ziehen**, 6 Posen | ein weicher Fleck je Heer (`TOKSHG`) |
| Schiffe/Boote | `SHIPLIB`, `shipLoGeo`, `updateShips`, `fleetAnim` | Vertexfarben | nein | Schaukeln, Fahrt | keine |
| Dörfer/Kleinleben | `DORF`, `AMB` (Vögel, Rauch, Wolken), `LIFE` | Lambert/Basic | nein | ja | keine |
| Himmel/Wolken/Nebel | kein Himmel (Blick von oben); Wolkenscheiben erst ab d>11; `scene.fog`, `KWET` | Basic | nein | ja | - |
| Licht | Hemisphäre 0,78 + Sonne 1,0 (20028), `SEALIGHT`, `seasonLight` | - | - | Jahreszeit | **keine Schattenkarte** |
| Nachbearbeitung | `STIMMUNG` (Farbton im Shader), CSS-Vignette `#vig` | - | - | - | - |

## Was in den Bildern unecht wirkt
- **Heer** (`07_figur_zoom.png`): alle Figuren eingefroren in Kampfbereitschaft, gleiche Blickrichtung, feste Plätze (`FO`), kein Schatten je
  Figur, sie schweben. Die Standarte ist ein starres rotes Fünfeck. Grund: `KF.zeichnen` gewichtet die Posen mit `uW`, im Stand 0.
  „General mit zwei Begleitern“ folgt aus `plan()`: Anführer plus ceil(Einheiten/1,8) Mann.
- **Stadt** (`02_rom_nah.png`, `08_stadt_zoom.png`): Raster gleicher Klötzchen auf leerem Sand, keine Straßen, Höfe, Schatten; Mauer grau mit
  Lücken; Kolosseum ein Ring aus Blöcken. Die gerechneten Fenster/Ziegel (`stadtDetail`) blenden bei dieser Größe fast ganz aus.
- **Fahnen**: dunkelrote Fetzen auf schwarzen Stöcken, ohne Zeichen, Saum, Faltenlicht.
- **Küste** (`03_kueste_nah.png`): Sägezahnlinie, brauner Schmierrand statt Strand/Fels, gleichförmiger Schaumstrich. **Der Fluss endet als
  abgeschnittenes Band vor dem Meer.** Offenes Meer: dunkle, unscharfe Flecken ohne erkennbare Wellen.
- **Wald**: ausgestanzte Ränder, keine Baumschatten, kein Wind, verdeckt Heere.
- **Boden**: nah matschig (13 Texel je Einheit), Feldstreifen wie aufgeklebtes Tuch, auch am Steilufer.
- **Sonstiges**: Vögel wie weiße Papierschnipsel, Rauch als weiße Kleckse, Seeweg-Striche liegen hart auf dem Wasser,
  Boote in Epoche 3/5 wie Kisten und Bretter (`05_`, `06_`; ob Ersatzgeometrie, ist **nicht geprüft**).
- Nicht fotografiert: ein Heer in Epoche 5 (das erste Heer lag auf einem anderen Schauplatz, Bild verworfen).

## Wiederverwendung aus der Schlacht
| Baustein | Ort | Aufwand / Kosten |
|---|---|---|
| Figuren `f2_*` + Bewegungen `b2_*` (stehen, stehen_b, jubeln, gehen, laufen; Pferd stehen, schritt, trab, steigen) | `F2` (2487), `proto/figuren` | Schon im Repo und in `OFF_MAN`, kein neuer Download-Umfang. Je Paket ≈0,9 MB, je Bewegungsart ≈0,4-0,5 MB (nachgeladen). Stufen ≈8-9 Tsd. / 1,7 Tsd. / 480 Dreiecke, Pferd 5,2 Tsd. / 1,35 Tsd. / 420 |
| Fahnenstoff `fahnenStoff`, `fahnenBild` | 3891-3928, in `schlachtKern` | Funktion herausziehen; auf der Karte besser `HER.paint`/`BANTEX` als Bild |
| Bodentexturen `bodenTex`, `TG`, `TE` (512) | ab 2817 | ≈1,4 MB Grafikspeicher je Textur, gerechnet, kein Download |
| Wasser `wasserMat` | 2974 | Bringt wenig: das Meer der Karte ist schon aufwendiger |
| Himmel `skyMat`, `cloudTex` | 3688 | Nur als Spiegelung im Wasser sinnvoll |

Achtung: `F2`, `fahnenStoff`, `bodenTex` liegen in `schlachtKern` hinter dem `return` für `nurPaket` (2449); die Karte kommt so nicht heran.
`F2.material` rechnet für die Schlacht-Ausgabe (`pow 2.2`, eigene Umgebungsspiegelung); auf der Karte (linear + `STIMMUNG`) braucht es einen Schalter,
sonst werden die Figuren voraussichtlich zu dunkel.

## Rangliste (Wirkung je Aufwand; Kosten sind Schätzungen)
Alle ohne Grafikkarte machbar (Code/Skript in der Cloud). PC/KI-Bilder sind nur wahlweise genannt.

| Nr. | Maßnahme | Wo | iPad-Kosten | PC nötig? |
|---|---|---|---|---|
| 1 | **Fahnen und Standarten**: Wappentuch mit Saum, Fransen, Wind, Faltenlicht, vergoldete Spitze | `KF` pole/tuch, Kit `flag`, `updateBanner` | +1 Aufruf je sichtbarem Volk, <5 Tsd. Dreiecke | nein |
| 2 | **Schlagschatten**: Figuren je Stück, Stadt und Mauern flach auf den Boden projiziert, Fleck unter Bäumen | `KF`, `dioAttach`, `vegBBMesh` | 1-3 Aufrufe, Dreiecke der Werfer nochmals; keine Schattenkarte | nein |
| 3 | **Lebende Heerfiguren** (`F2`-Bewegungen), vorher Sichtprüfung je Heer | `KF` ersetzt nah durch F2 | Vertex-Last steigt, +5-15 MB GPU je 3 Pakete bei halber Textur | nein |
| 4 | **Küste und Mündung**: Linie mit feinem Rauschen brechen, Sandstrand/Felskante, auslaufende Brandung, Fluss ins Meer ausblenden | `TF`, `buildRivers` | wenige Texturzugriffe nur am Saum | nein |
| 5 | **Stadt**: Straßen- und Hofboden, Farbwechsel, Gärten, Markt, geschlossene Mauer mit Türmen | `stadtBau`, `cityGround` | +5-10 Tsd. Dreiecke je Stadt, 1 Textur 512 | nein (wahlweise Atlas vom PC) |
| 6 | **Wasser**: sichtbare Wellenzüge, Glitzerbahn, Wolkenspiegel, Grundschimmer im Flachen, Kielwasser | `TF`, `updateShips` | Füllrate, größtes Risiko bei Pixeldichte 2; nur „hoch“ | nein |
| 7 | **Wald**: weiche Ränder, Wind im Vertex-Shader, größere Lichtung um Heere | `vegBBMat` | fast nichts | nein |
| 8 | **Boden nah**: Gras-/Erdkorn aus `bodenTex` ab d<3, Felder an Hängen aus | `TF` | +2 Texturzugriffe | nein |
| 9 | **Kleinleben**: kleinere, dunklere Vögel; weicher steigender Rauch; Seewege blasser | `AMB`, `SMOKE`, Seelinien | keine | nein |
| 10 | **Schiffe**: zuerst Ursache der Kisten prüfen, dann Rumpf, Segel mit Wappen, Heckwelle | `shipLoGeo`, `SHIPLIB` | +1-3 Tsd. Dreiecke je Schiff | nur falls neue Modelle |
| 11 | **Straßen**: Spurrinnen, weicher Rand, schmaler | `syncRoads`, `ROADMAT` | keine | nein |
| 12 | **Licht**: tiefere, wärmere Sonne, kühlere Schatten, Dunst zum oberen Bildrand | `SEALIGHT`, `STIMMUNG` | keine | nein |

Ehrlich zur Messlatte: Schatten, lebende Figuren, Fahnen, Küste und Stadt bringen den größten Sprung. Ob das Ergebnis „besser als Rome 2“
ist, lässt sich erst am Vergleich auf dem echten iPad beurteilen.

## Umsetzungsplan Heerfiguren
1. `F2` aus `schlachtKern` auf oberste Ebene ziehen (nur verschieben; Schlachttests laufen lassen).
2. `F2.material` bekommt `karte:true`: ohne `pow 2.2`, ohne Umgebungsblock.
3. Neues Modul in `KF`: Pakete wie `plan()`, `F2.geometrie(stufen[0|1])`, `F2.texturen(pfad,.5)`, `F2.bewegung` je `b2_*`;
   `aTon` mit Volksfarben-Palette; Instanzattribute `aAnim` (Zeile, Länge, Start, Tempo), `aLoop`.
4. Sichtprüfung je Heer (Frustum) in `zeichnen`; Feldherr Stufe 0 nur bei d<3 und höchstens 3 Heere, sonst Stufe 1; ab d>8 alte `KF`-Figuren.
5. Verhalten: eigener Zeitversatz je Figur; Stehen wechselt zwischen `stehen`/`stehen_b`; selten Kopf des Pferdes/`steigen`,
   `jubeln` bei Auswahl und Sieg; Blickrichtungen leicht streuen, zwei Mann einander zugewandt, Standartenträger neben dem Feldherrn.
6. Reiter: Clip `reiten` im Stand stark verlangsamt (ob das gut aussieht, am Bild prüfen), Pferd `stehen`.
7. Ziehen: Marschkolonne, `gehen`/`schritt`, Cliptempo aus der echten Bodengeschwindigkeit (sonst Rutschen), Staub.
8. Bildtakt bei sichtbaren Figuren von 45 auf 33 ms (Akku beachten); `REDUCED` und „leicht“ behalten `KF`.
9. Vor Schlachtbeginn Kartenpakete freigeben. Test: `smoke.js`, Schlachttests, zwei Bilder im Abstand (Bewegung), `renderer.info`.

## Umsetzungsplan Stadt
1. `cityGround`: statt 64-px-Fleck ein Canvas 512 je Stadttyp mit Pflaster, Hauptstraßen zu den Toren, Höfen, Gärten, Schmutzrand.
   Straßen aus `roadPts` an die Tore führen.
2. `stadtBau`: Dachfarben in Vierteln gebündelt, Höhen und Drehungen streuen, Hofhäuser statt Einzelklötzchen, Bäume, Marktstände,
   größere Leitbauten (Tempel, Forum). Nur diese Funktion, `weltStadt`/`nordDorf` danach.
3. Mauer: durchgehender Ring mit Zinnenkante und Türmen; Kolosseum mit Bogenreihen (gerechnet in `stadtDetail`).
4. Schatten: flache Projektion der Stadtgeometrie entlang `SUN` (eigener Vertex-Shader, Stencil gegen Doppelabdunklung).
5. `stadtDetail`: Muster gröber (in Bildpunkten sichtbar), Verschmutzung unten, First hell. Feine Fototexturen lohnen bei dieser Hausgröße nicht.
6. Bilder Epoche 1, 3, 5 vorher/nachher.

## Umsetzungsplan Fahne
1. `bannerGeo()`: Tuch 8x12 Segmente, Querholz oder seitliche Flagge je Epoche; Stange mit Spitze (Adler, Lanze).
2. `bannerMat(f)`: Lambert mit `BANTEX[f]` (Wappen, Fransen, schon vorhanden über `HER.paint`), Gewebestreifen und Saum dazuzeichnen,
   `alphaTest`; Welle und Normale im Vertex-Shader wie `fahnenStoff`, damit Falten Licht und Schatten bekommen.
3. `KF.zeichnen`: ein InstancedMesh je sichtbarem Volk statt `tuch.setColorAt`.
4. Stadt: `add('flag',…)` in `cityLayout` durch dasselbe Banner ersetzen; `k.startsWith('flag')` in `rebuildKit` anpassen.
5. Schatten mit Maßnahme 2.

## Umsetzungsplan Wasser
1. `buildRivers`: an der Mündung 4-6 Punkte ins Meer verlängern, Breite aufweiten, Alpha auf 0; Farbe zum `wc` des Meeres angleichen.
2. `TF` Küste: `cd` mit zweiter feiner Rauschoktave stören; Saum nach Hang (`vN`) als Sand oder dunkler Fels; nasser Sand auf der Landseite.
3. Brandung: zwei Bänder mit verschiedener Phase, unterbrochen durch `bod`-Rauschen, Gischt vor Fels.
4. Fläche: dritte, gerichtete Wellenlage mit Windrichtung `WIND`, Glitzern nur in der Sonnenbahn, Wolkenschatten `cs` als Spiegelton.
5. Schiffe: Heckwelle als Instanzband in `fleetAnim`.
6. Jede Stufe einzeln, Bild bei d 2,3 und 6,5; Füllrate auf dem iPad prüfen lassen, `prWatch` senkt sonst die Pixeldichte.

## Bilder
`/tmp/ist_karte/`: `01_heer_nah`, `02_rom_nah`, `03_kueste_nah`, `04_mittel`, `05_epoche3_stadt`, `05_epoche3_heer`,
`06_epoche5_stadt`, `07_figur_zoom`, `08_stadt_zoom` (alle `.png`).
