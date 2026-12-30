# Audit Figuren: Sind wir grafisch am Maximum? (30.12.2026, Stand v508)

**Antwort: Nein.** Aus der Strategieperspektive war der größte Mangel kein fehlendes Detail, sondern ein Fehler: Ab 20 m Abstand zeigten die Oberflächen der gröberen Figuren teils nach hinten (Flecken, „Hakenmuster“ auf Schilden). Dazu fehlt auf dem iPad die echte Kantenglättung. Beides ist in der Probe angegangen. Danach begrenzen vor allem Ordnung und Dichte der Truppe, Staub, Farbwahl und die fernste Figurenstufe den Eindruck, nicht die Zahl der Dreiecke in der Nähe.

**Wie geprüft:** Bilder der echten Schlacht (`dev/tests/figur5_bild.js`), 1194×834, `deviceScaleFactor` 2, Browser gibt sich als iPad aus. Das Spiel rechnet dann mit Dichte 1,75 = 2089×1459. Rom–Karthago, Rom–Kelten, Kreuzzug, Napoleon; Wiese/Korn, dunklere Wiese, Wüste. Belegbilder: `/tmp/gfx_belege/` (nicht im Repo).
**Nicht getestet:** echtes iPad, Bildrate, Wärme, tatsächlicher Speicher. Die Cloud rechnet Grafik per Software, Bildraten daraus sind wertlos.

## 1. Zahlen

| Was | Wert |
|---|---|
| Dreiecke je Figur (167 Pakete, Median) | nah 11.103 (alle vier Aussehen zusammen, gezeichnet je Mann rund 7.100–9.600) · mittel 2.375 · fern 742 |
| Umschalten, Stufe „Hoch“ | 20 m und 70 m; höchstens 90 Männer je Paket in der nahen Stufe |
| Texturen je Paket | Farbe und Normale 1024², Material 512²; rund 12,6 MB auf der Grafikkarte (unkomprimiert, mit Mipmaps) |
| Texturdichte | 230 Bildpunkte je Meter (A1_legion, beim Backen gemessen) |
| Knochen | Mensch 31 (+ Waffe/Sehne/Pfeil), Pferd 24, Elefant 22, Kamel 19. Keine Fingerknochen |
| Abläufe | 44–88 je Kampfart, 30 Bilder/s, linear zwischengerechnet, 0,2 s Überblendung (Matrizen) |
| Bewegungstextur | 3,0–7,0 MB je Kampfart zu Fuß und zu Pferd |
| Kantenglättung iPad „Hoch“ | **keine Mehrfachproben** (`025z_bildlicht.js`, `KNAPP&&px>2e6?0`), nur Glättung im Schlussbild. Desktop: 4-fach |
| Mann (1,75 m) im Bild, gerechnet | 25 m: 123 Bildpunkte hoch · 45 m: 69 · 70 m: 44 · 110 m: 28 |
| Ein Bild bei 45 m, alle Durchgänge | Rom–Karthago 1,10 Mio. Dreiecke, 289 Aufrufe (vor der Probe) |

Folge: Unsere bisherigen Cloud-Bilder hatten 4-fache Kantenglättung. Das iPad nicht. Prüfbilder für das iPad ab jetzt immer mit `ipad` aufnehmen.

## 2. Befund Strategieperspektive (25–110 m)

| Thema | Was man sieht | Ursache |
|---|---|---|
| **Flecken und Streifen auf Schilden, Röcken, Helmen** (Bild 01, 04, 09) | rosa Zacken, zerrissene Buckel; die Truppe wirkt billig und unruhig | `backen2.py`, `dez()`: Vorder- und Rückseite dünner Teile verschweißt, Normalen gemittelt. Anteil der Fläche, die nach hinten zeigt (Median, 167 Pakete): mittel 6,0 %, fern 7,8 %; Hastatus 11,4 % und 15,7 %. Nahe Stufe: 0,4 % |
| **Sichtbares Umschalten** (Bild 04) | bei 20 m springen Schilde von glatt auf fleckig | derselbe Fehler |
| **Speere und Läufe zerfallen in Striche** | gepunktete Linien, je nach Winkel weg | dünner als ein Bildpunkt; in der fernen Stufe nur ein flaches Blatt aus 2 Dreiecken |
| **Treppenkanten** | an Schildrand, Helm, Fahne | keine Mehrfachproben am iPad, alte Glättung verwischte nur |
| **Volumen** | Männer als Farbfläche, Beine so hell wie Schultern | ab 12 m wurde die Verschattung zu 60 % ausgeblendet und viel gleichmäßiges Himmelslicht zugegeben |
| **Bodenkontakt** | Schatten vorhanden und richtig. Unter der Truppe fehlt eine gemeinsame Verdunkelung | nur Einzelflecken je Mann |
| **Gruppe als ein Körper** | Lücken zwischen den Gliedern, Kanten der Truppe ausgefranst. Wirkt wie 40 Einzelne | Raster 1,2 m (`ABST`), 40 Mann je Einheit |
| **Handgemenge** (Bild 08) | Staub liegt als graubraune Wolke über den Kämpfern, Farben beider Seiten verschwinden | Staubmenge und Höhe |
| **Freund/Feind** | Rom gegen Kelten gut. Im Napoleon-Gefecht trennt fast nur Blau/Weiß. Fahnen klein, ab 70 m kaum Blickfang | Fahnenmaß |
| **Farbe Neuzeit** (Bild 03) | reines Blau und Reinweiß: Spielzeugsoldaten | Volksfarbe und Uniformtextur |
| **Gleichtakt** | gut gelöst: Schrittphasen und Haltungen streuen | – |
| **Boden** | niedergetretenes Korn vorhanden. Korn zerfällt in waagrechte Striche und lenkt von Truppen ab | Kornhalme flach gelegt |

## 3. Befund Nahsicht und Bewegung (Bild 06, 07)

**„Pixelknicke“, alle vier Lesarten:**
- *Eckige Umrisse:* ja. Schildränder sind auch nah ein Vieleck.
- *Knicke an Gelenken:* in den Streifen Gehen, Sturm, Hieb, Treffer und Tod keine groben. Rechnerisch stauchen einzelne Überblendungen Glieder stark, am schlimmsten Sarissa gehen↔vorgehen (60,4 %) und Armbrust (53,1 %).
- *Treppenkanten:* ja, am iPad (siehe 1).
- *Unscharfe Texturen:* ja, näher als etwa 8 m. Bei 5 m kommen rund 350 Bildpunkte auf einen Meter, die Textur hat 230.

**Weiter:** Fäuste bleiben ohne Waffe geschlossen. Waffenrock und Gurte des Linieninfanteristen wirken wattiert. Blonde Haare sitzen wie Helme.

**Bewegung:** besser als die Gestaltung. Fußgleiten gemessen 0,0–0,5 cm je Schritt (Mensch, Pferd). Ausreißer: seitlicher Schritt im Gefüge `g_seit` 34 cm, Elefant 6,3 cm, Kamel springt beim Wechsel Trab↔Galopp um 127 cm. Im Sturm bewegen sich nur die Beine, Schild und Schwertarm stehen. Beim Tod nach hinten sitzt der Mann kurz wie auf einem Stuhl.
**Nicht beurteilt:** Durchdringen von Waffen und Schilden im Handgemenge (nicht gemessen), Pferdehufe beim Wenden auf der Stelle.

## 4. Die Probe

Alles im Schlachtkern, wirkt für alle Epochen. Keine Regel, kein Zufall der Schlacht berührt.

1. **Normalen geerbt** (`erbe`, 005): Jede Ecke der gröberen Stufen übernimmt die Normale der feinen Stufe an derselben Texturstelle. Fläche nach hinten danach: mittel 0,1 %, fern 0,6 %. Einmal beim Laden, 104 ms für 24 Netze (Cloud-Rechner, nicht iPad). Gleiche Dreiecke, kein Speicher.
2. **Dünne Teile** (`duenn`, `DUENN`, 005): Schäfte, Klingen, Läufe nie schmaler als gut ein Bildpunkt; verkümmerte Schäfte drehen sich als Band zur Kamera. Kein neues Attribut.
3. **Körper durch Licht** (`FERN_NEU`, 005): oben hell, unten dunkel, Rückstrahlung vom Boden, verschieden verschossene Tücher.
4. **Kantenglättung im Schlussbild** (`kante`, 025z): sucht den Verlauf der Kante. Flächen 5 Abrufe wie bisher, Kanten bis etwa 20.

**Was man sieht:** Rom deutlich ruhiger und runder bei 25 und 45 m, Umschalten bei 20 m kaum noch zu sehen (Bild 01, 02, 04, Film). **Kreuzzug wenig, Napoleon kaum Gewinn** (Bild 03): Dort ist die Farbe das Problem. Bei 110 m ist der Unterschied klein (Bild 05).

**Flimmern** (Kamera wandert unter einem Bildpunkt; Anteil der Bildpunkte mit starkem Helligkeitssprung):

| | Marsch 45 m | Marsch 95 m | Kampf 45 m | Kampf 95 m |
|---|---|---|---|---|
| Rom vorher → nachher | 4,11 → 3,28 % | 3,76 → 2,82 % | 6,49 → 5,49 % | 4,15 → 3,04 % |
| Napoleon vorher → nachher | 6,55 → 5,67 % | 6,10 → 5,98 % | 8,82 → 9,71 % | 6,82 → 8,06 % |

Je ein Lauf; im Kampf stehen die Männer nicht gleich, diese Werte sind nur grob vergleichbar. Für Napoleon ist keine Besserung belegt.

Kosten: Dreiecke und Aufrufe im Rahmen der Laufunterschiede gleich (1,10 → 1,12 Mio., 289 → 286). Etwas mehr Rechnung je Bildpunkt; auf dem iPad nicht gemessen. Vergleich im Spiel: `?fern=0` schaltet 1 und 3 ab, `?duenn=0` schaltet 2 ab, 4 hat keinen Schalter.
Bild 04 zeigt einen Zwischenstand mit dunkleren Farben als der Endstand.

## 5. Verbesserungen, nach Wirkung

### Spielhöhe
| # | Was | Aufwand | Kosten iPad (gerechnet) | Womit |
|---|---|---|---|---|
| 1 | Probe übernehmen, am iPad ansehen | klein | siehe 4 | fertig |
| 2 | **Geschlossene Truppe**: Glieder im Bild enger, Ränder gerade, gemeinsamer weicher Schatten unter der Einheit | mittel | 1 Aufruf mehr, 2 Dreiecke je Einheit | Code, nur Bild (`gOX/gOZ`) |
| 3 | **Staub im Kampf** niedriger, dünner, eher hinter und unter den Männern | klein | eher weniger | Code |
| 4 | **Uniformfarben**: Blau entsättigt, Weiß als Leinen und Leder, Stoffe matt | klein bis mittel | 0 | Farbtabelle, Neubacken in der Cloud (26 s je Figur gemessen) |
| 5 | **Ferne Stufe neu**: eigenes Netz mit rundem Schild, Helm, Schultern statt blindem Verkleinern, 1.100 statt 742 Dreiecke | mittel | 400 Männer: +143.000 Dreiecke, mit Schatten doppelt; Speicher rund +50 KB je Paket | Figurenbau |
| 6 | **Fahnen** größer, mit Wind, je Volk klarer | klein | 0 | Code |
| 7 | Weiches Umschalten durch Rastermuster zwischen den Stufen | mittel | im Übergang kurz doppelte Figuren | Shader |
| 8 | Korn: niedergetretene Halme ohne waagrechte Striche | klein | 0 | Code |

### Nahsicht und Film
| # | Was | Aufwand | Kosten iPad (gerechnet) | Womit |
|---|---|---|---|---|
| 1 | Schildrand, Helm, Schultern runder in der nahen Stufe | klein | +200 bis 400 Dreiecke, bei 90 Mann höchstens +36.000 | Figurenbau |
| 2 | Offene und greifende Hände | mittel | 0 (Aussehen je Figur) | Figurenbau |
| 3 | Sturm mit lebendigem Oberkörper; `g_seit`, Kamel, Armbrust reparieren | mittel | 0 | Skripte in `figur2` |
| 4 | Hochaufgelöste Vorlagen für Stoff und Rüstung auf die Normalen backen | mittel | 0 bei 1024² | Blender in der Cloud |
| 5 | 2048²-Texturen | klein | **+33,6 MB je Paket** – nur mit Texturkompression, höchstens für den Film | – |

### Lohnt nicht oder geht nicht
- **2-fache Mehrfachproben bei Dichte 1,75:** rechnerisch rund 73 MB zusätzlich (3,05 Mio. Bildpunkte × 2 × 12 Byte). Grafikspeicher war schon Absturzursache.
- Mehr Dreiecke in der nahen Stufe über alles: aus Spielhöhe unsichtbar.
- Bewegungs- und Tiefenunschärfe im Spiel.

## 6. Werkzeuge

| Werkzeug | Urteil | Aufwand | Lizenz und Kosten |
|---|---|---|---|
| **Blender/bpy**, hohe Vorlagen auf Normalen und Verdeckung backen | **jetzt** | läuft schon in der Cloud; je Rüstungsart 1–2 Arbeitsschritte | GPL (Werkzeug, Ergebnisse frei), kostenlos |
| **FLUX** auf dem Laptop für Stoffe, Schildbilder, Schmutz | **jetzt**, für Punkt 4 | klein, Strecke besteht | je nach Modell; vor Veröffentlichung die Lizenz des benutzten Modells prüfen (hier nicht geklärt) |
| **TRELLIS** auf dem Laptop | **später**, nur Vorlagen für Helme und Rüstungsteile zum Backen, keine ganzen Männer | mittel, Netze brauchen Nacharbeit | vorhandene Fassung weiter nutzbar. [TRELLIS.2](https://huggingface.co/microsoft/TRELLIS.2-4B/blob/main/README.md): MIT, verlangt laut Seite 24 GB → auf 8 GB nein |
| **CMU-Aufnahmen** | **jetzt**, weiter Hauptquelle | klein | Nutzung frei, Daten nicht direkt weiterverkaufen (Wortlaut: `lizenzen_bewegung.md`) |
| **[100STYLE](https://zenodo.org/record/8127870)** | **später**: viele Gangarten gegen Gleichförmigkeit | mittel (Umrechnung aufs Skelett) | CC BY 4.0, mit Namensnennung für das öffentliche Repo geeignet |
| **[Bandai Namco](https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset/blob/master/README.md)** | **später**, kleiner Nutzen | mittel | Seite nennt CC BY-NC 4.0: nur nicht kommerziell, mit Nennung |
| **[LAFAN1](https://github.com/ubisoft/ubisoft-laforge-animation-dataset)** (Ubisoft) | **nein** | – | CC BY-NC-ND 4.0: umgerechnete Fassungen dürfen nicht verteilt werden |
| **Bildtafeln für ferne Figuren** | **nein, vorerst**: 44 Bildpunkte große Männer sind mit 750–1.100 Dreiecken billig; Tafeln brauchen je Aussehen viele Winkel und Haltungen (Beispiel 16×12 zu 64×96: 4,7 MB ohne Normalen) und reißen im Licht auf. Erst ab mehreren Tausend Männern | groß | eigen |
| **Zeitliche Kantenglättung in r128** | **nein**: braucht Bewegungsvektoren für jede Figur und zwei weitere Bildpuffer, dünne Speere ziehen Schlieren. **Leichtes Nachschärfen**: später, ein Durchgang | groß / klein | eigen |
| **Neueres Three.js/WebGPU** | **nein** (Vorgabe r128). [WebGPU läuft laut web.dev ab iPadOS 26](https://web.dev/blog/webgpu-supported-major-browsers), löst aber keinen der Mängel hier und hieße, alle Shader-Eingriffe neu zu schreiben | sehr groß | MIT |
| **Texturkompression (KTX2)** | **später**: gerechnet 12,6 → etwa 3,2 MB je Paket, schafft Platz für schärfere Texturen | mittel, zusätzlicher Lader | frei |

## 7. Was im iPad-Browser nicht erreichbar ist – und was stattdessen wirkt
| Nicht erreichbar mit Hunderten Männern | Stattdessen |
|---|---|
| Shooter-Figuren mit 50.000 und mehr Dreiecken, 4K-Texturen, Haarsimulation | saubere Umrisse und Licht auf 44–123 Bildpunkten Höhe; Feinheiten nur für wenige Männer im Film |
| Stoffphysik je Mann | vorgerechnete Falten, schwingender Rock im Shader |
| Strahlverfolgung, indirektes Licht in Echtzeit | gebackene Verdeckung, Rückstrahlung vom Boden (in der Probe), Sammelschatten |
| Jeder Kampf ein abgestimmtes Paar | Paare vorn und im Blick der Kamera, dahinter Druck und Drängen |
Der Eindruck eines großen Titels entsteht von oben durch Ordnung, Licht, gedeckte Farben und ruhige Kanten.

## 8. Übrige Grafik (kurz, nur aus den Schlachtbildern)
- **Gelände:** Fernblick gut. Wiese hat harte gelbgrüne Flecken und viel Sättigung, sie zieht den Blick von den Truppen ab. Bei 25 m wirkt das Gras körnig.
- **Korn:** stehende Ränder wie Kulissenkanten, niedergetreten waagrechte Striche.
- **Licht:** stimmige Richtung und Schatten. Insgesamt sehr gelb.
- **Bäume und Felsen:** auf Spielhöhe gut, Felsen zu blaugrau.
- **Effekte:** Staub zu dicht (siehe 5), Pulverdampf lesbar, aber sehr blau.
- **Städte und Kampagnenkarte:** in diesem Auftrag nicht angesehen, kein Urteil.

## 9. Reihenfolge
1. Probe auf dem iPad ansehen. 2. Staub, Fahnen, Korn, Uniformfarben. 3. Geschlossene Truppe mit Sammelschatten. 4. Ferne Stufe neu bauen. 5. Nahsicht: Schildrand, Hände, Sturm. 6. Hochaufgelöste Vorlagen backen, danach Texturkompression.
