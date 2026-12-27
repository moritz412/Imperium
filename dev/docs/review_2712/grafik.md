# Review Grafik (Echtzeit-Rendering) – Schlacht und Kampagnenkarte, 27.12.2026

Geprüft: `wt/schlacht/dev/proto/schlacht_spiel.html` (Schlacht), `imperium/dev/imperium.html` (Karte, ab `RENDER (Three.js)`), eingebettetes Three.js r128.
Bilder: `/tmp/lv_*_neu.png` (26./27.12., Stufe Hoch, Nachbild an), `/tmp/stadt_v445.jpg`, `/tmp/kanb0.png`, `/tmp/karte_vorher_nachher.jpg`; Kontaktbögen `/tmp/rv_grafik_bogen0-2.jpg`, `/tmp/rv_grafik_karte.jpg`.
Kennzeichnung: **[Code]** im Code gelesen · **[Bild]** im Bild gesehen (Software-Rendering in der Cloud) · **[vermutet]** Schluss ohne Beleg am Gerät.
**Echtes iPad und iPhone nicht getestet. Keine Bildraten gemessen. Alle Kosten sind Schätzungen aus Pipeline und Auflösung.**
Eigener Messlauf (Zeichenaufrufe je Durchlauf): siehe Abschnitt 6.

Kurzurteil: Die Bausteine sind weiter als die Konzepte sagen (Nachbild, Streuung, Spiegelung, Kontaktflecken, Wolkenschatten sind da). Billig wirkt das Bild
heute vor allem wegen des **Lichts zwischen den Dingen**: ein zweifarbiges Himmelslicht ohne Richtung und ohne Rückstrahlung, Schatten nur im Umkreis der Kamera,
eine einzige feste Farbstimmung für jede Lage. Das lässt sich fast ganz mit gebackenen und analytischen Mitteln beheben, ohne neuen Bilddurchlauf.

---

## 1. Die zehn größten Schwächen

| # | Schwäche | Beleg | Wirkung auf den Spieler |
|---|---|---|---|
| 1 | **Flaches Himmelslicht, kein indirektes Licht.** Ein `HemisphereLight` (zwei Farben, Stärke 0,86 gegen Sonne 2,45; im Wald ×1,55, Hinterhalt ×2,35). Bodenfarbe des Lichts ist fest, egal ob daneben sonniger Sand oder Schatten liegt. Verdeckung nur an Bäumen (Eckfarbe) und als Verlauf an Hauswänden. | [Code] Abschnitt „Licht“, `hemi`/`sun`; [Bild] `lv_s0` (antike Stadt: Schattenseiten kaum dunkler als Sonnenseiten, Gassen so hell wie der Platz), `stadt_v445` (Mittelalter: Schattenflächen fast schwarz – das Gegenteil, uneinheitlich), `lv_l0` (Lager: Zelte wie Pappe) | Städte und Lager wirken wie Modellbau. Keine Tiefe in Gassen, keine warme Wand neben sonnigem Boden. |
| 2 | **Schatten nur 30–130 m um den Blickpunkt, Rand ohne Übergang.** Eine Schattenkarte 2048², keine zweite Stufe. Dahinter ist alles unbeschattet. | [Code] `sonneNachfuehren` (`ext`), r128 blendet nicht aus; [Bild] `lv_oh0`, `lv_og0`, `lv_s0` oben, eigener Lauf `rv_grafik_feld_weit` (Sonnenhöhe 19°): Bäume und ferne Häuser ohne Schatten | In der Totale – der häufigsten Ansicht eines Strategiespiels – schweben Bäume, das Feld wirkt flach. |
| 3 | **Gelände ohne Formlicht.** Lambert je Eckpunkt auf 3–6-m-Raster, kein Eigenschatten der Hügel jenseits der Schattenkarte, keine Verdeckung in Senken. | [Code] `matGel` (Kommentar „Licht je Eckpunkt“); [Bild] `lv_oh0`, `lv_t0`: Boden wie bemaltes Tuch mit verwaschenen Flecken | Höhen sind taktisch wichtig, aber nicht lesbar. Bild wirkt verwaschen. |
| 4 | **Eine Farbstimmung für alles.** `STIMMUNG` ist eine feste Kurve (Sättigung, kühle Schatten, warme Lichter, S-Kurve), Belichtung fest 1. Morgen, Mittag, Regen, Schnee, Wüste, Nacht unterscheiden sich nur über Lichtfarben. | [Code] `STIMMUNG`, `toneMappingExposure=1`; [Bild] `lv_d0` (Schnee grau und schmutzig), `lv_e0` (Regen flau, ohne Schwärzen), `lv_c0` (Wüste gleichmäßig gelb) | Wetter und Tageszeit fühlen sich nicht verschieden an. Keine „Filmstimmung“. |
| 5 | **Tiefenpuffer im Nachbild nur 16 Bit.** `WebGLMultisampleRenderTarget` mit `depthBuffer:true, stencilBuffer:false` wird in r128 als `DEPTH_COMPONENT16` angelegt; Kamera 0,5–3200 m. Rechnerische Tiefenstufe ≈ d²/33.000: 0,3 m bei 100 m, 1,2 m bei 200 m. | [Code] `NACHB.rt`, Three r128 `renderbufferStorageMultisample(…,33189,…)`; Auswirkung **[vermutet]**, im Softwarebild nicht sicher erkennbar | Flimmern von Flecken, Wegen, Wasserkante und Füßen in der Mitteldistanz, nur wenn das Nachbild an ist (also gerade auf „Mittel“ und „Hoch“). |
| 6 | **Wasser wie eine Glasplatte.** Feste Deckkraft, harte Uferkante, Spiegel zu sauber, keine Tiefe, kein Schaum, keine Nässe am Ufer; Soldaten spiegeln sich nicht. | [Code] `wasserMat`, `SPIEGEL` (512×320, jedes 2. Bild, ohne Soldaten und Gelände); [Bild] `lv_f0` | Fluss und Graben sehen aufgesetzt aus; die teure Spiegelung zahlt sich nicht aus. |
| 7 | **Figuren in Mitte und Ferne schlecht verankert.** Kontaktfleck rund, waagrecht (nicht am Hang), fester Versatz (+0,35/−0,28) statt Sonnenrichtung; keine Verdunkelung unter der Masse; Wolkenschatten treffen Boden und Bäume, aber nicht Figuren, Häuser, Mauern. | [Code] `baueInstanzen` (Blob), `wsch()` nur in Landschaftsmaterialien; [Bild] `lv_f0` linke Reiter, `lv_a0` | Einheiten liegen „auf“ dem Bild statt im Gelände; Heere bleiben im Wolkenschatten hell. |
| 8 | **Kosten falsch verteilt.** (a) „Mittel“ nutzt `PCFShadowMap` = 17 Abrufe je Bildpunkt, „Hoch“ `PCFSoft` = 9. (b) Schattenkarte jedes Bild komplett neu, samt Gelände, Bäumen und Figuren (Figuren: 32 Texturabrufe je Eckpunkt fürs Skinning). (c) Mit Nachbild zwei Mehrfachabtast-Puffer (Canvas `antialias:true` + Zwischenbild). (d) Auflösung sinkt nur, steigt nie; Schwelle erst unter 24 B/s; die Karte speichert die gesenkte Auflösung dauerhaft (`imperium.pr`). | [Code] `setGrafik`, r128-Shader gezählt, `NACHB`, `schleife`, `prWatch` | Leistung, die für sichtbares Licht fehlt. Ein einziger Ruckler beim Laden macht die Karte dauerhaft unscharf. Speicher **[gerechnet]** s. Abschnitt 2. |
| 9 | **Sichtbare Muster.** Saatreihen als Sinus-Streifen (Kordsamt bei flachem Blick), Dachziegel mit Moiré, große leere Grasflächen, ferne Baumkarten heller als nahe Bäume. | [Bild] `lv_a0`, `lv_b0` (Felder), `lv_s0` (Dächer), `lv_fi0` (leere Wiese), `lv_oh0` unten links (graugrüne Fernbäume) | „Computergrafik“-Eindruck, Sprung beim Zoomen. |
| 10 | **Karte: Relief und Dichte.** Gebackener Geländeschatten dunkelt nur 34 % ab, Sonne mit 24 % Umgriff, Umgebung 0,45: Berge lesen sich als braune Flecken. Wald gestochen scharf auf weichem Boden. Meer dunkel und fleckig. Geländeshader mit 101 Texturabrufen im Quelltext (viele in Zweigen). | [Code] `TF` (`shd=1.0-vSh.y*0.34`, `dif=…*0.76+0.24`); [Bild] `kanb0` (Vesuv), `karte_vorher_nachher` | Die Karte ist stimmungsvoll, aber flach; Füllrate bei Pixeldichte 2 ist das Risiko **[vermutet]**. |

---

## 2. Bestandsaufnahme der Pipeline [Code]

### Schlacht
| Teil | Stand |
|---|---|
| Renderer | `antialias:true`, `powerPreference:'high-performance'`; in der Kampagne derselbe Renderer wie die Karte (Zustand `R0` wird zurückgesetzt). |
| Farbraum, Tonwerte | `sRGBEncoding`, `ACESFilmicToneMapping`, Belichtung 1. Danach `stimmung()` in jedem eingebauten Material (an `encodings_fragment` gehängt), also im 8-Bit-Bild, Konstanten fest. Himmel rechnet direkt in Anzeigefarben. Kein HDR-Zwischenbild. |
| Licht | 1 Sonne (2,45 × Tageszeit/Wetter), 1 Hemisphäre (0,86 × …). Drei Sonnenstände (`TAGZ`, Höhe rund 19–33°), Mond nachts. Nachts 4 Punktlichter (Fackeln). Kein IBL, keine Umgebungskarte; Figuren haben eine gerechnete Himmelsspiegelung mit Fresnel. |
| Schatten | 1 Karte 2048² (Telefon 1536²), orthografisch ±30–130 m um das Blickziel, auf Texelraster gerastet (stabil), Bias −0,0006 / 0,35. Hoch `PCFSoft`, Mittel `PCF`, Niedrig aus. Jedes Bild neu. Keine Kaskaden, kein Ausblenden am Rand. Figuren werfen über ein eigenes Netz der gröbsten Stufe. |
| Materialien | 12 Lambert, 13 Standard, 3 Phong, 7 Basic, 10 eigene Shader, 21 `onBeforeCompile`. Gelände Lambert + 16 Texturabrufe; Bewuchs Lambert mit Alpha-Test, `alphaToCoverage`, Durchlicht, eingerechneter Verdeckung; Figuren Standard mit Farb-/Normal-/Materialtextur (+5 Abrufe für Schlamm/Blut, Rauschen nah); Häuser Standard mit Normalkarte. |
| Nachbild | Szene in ein Zwischenbild voller Größe mit 4-facher Kantenglättung (RGBA8, sRGB, Tiefe 16 Bit). Dann in Viertelgröße: Hellstellen (4 Abrufe; Glut über Rot-Blau-Abstand, Glanz ab 0,9), Strahlen (24 Abrufe, nur wenn die Sonne im Bild ist; Himmelsmaske aus dem Alphakanal), 2–3 weiche Durchgänge (je 2×5 Abrufe). Schluss in voller Größe: 3 Abrufe, „Screen“-Mischung, Vignette. Zusammen 1 Szenenbild + 6–8 kleine + 1 volles Bild. Leuchten rechnet auf fertigen 8-Bit-Farben, nicht auf Lichtmengen. Fällt bei < 24 B/s für die Schlacht ganz weg. |
| Nebel, Luft | Linearer Nebel 55→1350 m (Wetter enger), Baustein umgeschrieben: zur Sonne warm, abgewandt kühl; Bodendunst unter 8 m nur am Gelände (`DUNST`). Himmelskuppel mit Verlauf, Sonnenhof, zwei Wolkenlagen (6–7 Abrufe), Sterne, Mond. Ferne Hügelketten. |
| Wasser | Phong, 2 Wellenabrufe, Fresnel zu fester Himmelsfarbe, auf Hoch planare Spiegelung 512×320 jedes zweite Bild (Himmel, Berge, Fernbäume, Stadtwand). Keine Tiefe, keine Uferblende. |
| Gelände | Netz 3–6 m, 17 Außenringe mit derselben Höhenformel, Bodenkarte (Splat), Feldkarte, gerechnete Kacheltexturen; Trittspuren werden alle 2,5 s in die Bodenkarte geschrieben. Relief der Krume steckt als „Sonnenfaktor“ in der Farbe. |
| Bewuchs | Instanzen; nahe Bäume bis 45/70 m, dahinter eine Karte je Art aus 6 Richtungen × 3 Höhen (128/192 px je Ansicht). Gras 4.400–22.000 Büschel um das Blickziel. Laub löst sich zwischen Kamera und Truppen auf. |
| Figuren | `InstancedMesh` je Paket × 3 Stufen × bis 4 Aussehen. Skinning auf der Grafikkarte aus Float-Textur: 4 Knochen × 2 Bilder × 4 Texel = 32 Abrufe je Eckpunkt, 0,2 s lang doppelt beim Überblenden. Stufen bei 20/70 m (Hoch), höchstens 90 Figuren in Stufe 0. Alle Instanzdaten schreibt der Prozessor jedes Bild. |
| Teilchen | Staub/Rauch/Pulver: 1.440 Punkte, Prozessor, unbeleuchtet, bis 300 px groß, keine weiche Kante am Boden. Regen, Schnee, Brände ganz im Shader. |
| Auflösung | Pixeldichte-Grenze 1 / 1,5 / 2. Unter 24 B/s (2-s-Mittel): erst Nachbild und Spiegelung aus, dann Pixeldichte in 0,25-Schritten bis 1,25. Kein Weg zurück nach oben. |
| Stufen | Niedrig: keine Schatten, Flecken, kein Nachbild. Mittel: Schatten 2048² nur nahe Figuren, Nachbild an. Hoch: alle Figuren werfen Schatten, Spiegelung. |
| Telefon (`HANDY`) | Vorgabe „Mittel“, Schatten 1536², Fernbaum-Karten 128 px, Bilddaten nach dem Hochladen freigegeben, Stadtdetail 0,7. Nachbild bleibt an. |

Speicher **[gerechnet, nicht gemessen]**, iPad Pro 11 bei Pixeldichte 2 (2388×1668 ≈ 4,0 Mio. Bildpunkte): Zwischenbild 4-fach ≈ 64 MB Farbe + 32 MB Tiefe + 16 MB aufgelöstes Bild;
dazu der ebenfalls mehrfach abgetastete Canvas-Puffer, der mit Nachbild nur noch ein Dreieck zeigt. Ob Safari den Canvas-Puffer wirklich doppelt hält, ist nicht geprüft.

### Karte
| Teil | Stand |
|---|---|
| Renderer | `antialias:true`, kein Tonemapping, lineare Ausgabe + `stimmung()`; zeichnet nur bei Bedarf (`needRender`). Pixeldichte 1,25 / 1,75 / 2. |
| Licht | Hemisphäre 0,78 + Sonne 1,0 aus Westen, Farben je Jahreszeit (`SEALIGHT`). Keine Schattenkarte. |
| Gelände | Eigener Shader `TF`. Verdeckung und Sonnenschatten **aus dem Höhenfeld gebacken** (`bakeShade`, 90 Schritte je Punkt, je Eckpunkt `vSh`). Wolkenschatten, Dunst zum Horizont mit Sonnenfarbe, Nebel 24→52. |
| Schatten sonst | Stadt einmal auf den Boden gerechnet, Bäume als gestreckte Ellipsen, Figuren als Vierecke in Sonnenrichtung, Kontaktflecken. Alles ohne Schattenkarte – vorbildlich billig. |
| Nachbild | `KNB`: fertiges Bild kopieren (`copyFramebufferToTexture`), Leuchten in Viertelgröße, ein Schlussdurchgang mit Farbstimmung. Fällt bei Mittel über 34 ms je Bild weg, danach sinkt die Pixeldichte und wird gespeichert. |

### Konzepte gegen Code
`konzept_grafik2.md` nennt „kein Nachbild“ als Stand – überholt: Nachbild, Streuung im Nebel, Lichtstrahlen, Spiegelung, eingerechnete Verdeckung (Bäume, Wandverlauf),
Kontaktflecken, Wolkenschatten und eine einfache Qualitätsautomatik sind im Code. Offen aus der Liste: PBR für Boden (Gelände ist Lambert), Licht von Feuer am Tag,
bleibende Nässe, Teilchen auf der Grafikkarte, Automatik nach oben. `ist_kartengrafik.md` Punkte 2, 4, 7, 12 (Schatten, Küste, Wald, Dunst) sind umgesetzt.

---

## 3. Maßnahmenkatalog „Next Level ohne Einbruch“

Kosten: Schätzung für iPad Pro 11 (kachelbasierte GPU). „Abruf“ = Texturzugriff je Bildpunkt. Aufwand S ≤ 1 Tag, M 2–3 Tage, L eine Woche.

| # | Maßnahme | Sichtbarer Gewinn | Kosten mobil | Risiko in r128 | Aufwand |
|---|---|---|---|---|---|
| A | **Sofortpaket Technik:** Zwischenbild mit 24-Bit-Tiefe (`stencilBuffer:true` oder Tiefentextur `UnsignedIntType`); „Mittel“ auf `PCFSoft` (9 statt 17 Abrufe); Kontaktfleck-Versatz aus `SD`; Karte: gesenkte Auflösung nicht dauerhaft speichern. | Kein Flimmern in der Ferne; sonst unsichtbar, schafft Luft. | +32 MB bei 24-Bit-Tiefe (gerechnet); Schattenfilter „Mittel“ etwa halbiert. | gering | S |
| B | **Farbstimmung und Belichtung je Lage.** `STIMMUNG` bekommt je Schlacht eingesetzte Werte (wie heute schon der Nebel-Baustein): Schattenfarbe, Lichterfarbe, Sättigung, Kontrast, Belichtung; Tabelle Tageszeit × Wetter × Klima. Karte: je Jahreszeit. | Morgen golden, Mittag hart, Regen kalt mit satten Schwärzen, Schnee sauber weiß mit blauen Schatten, Nacht blau statt grau. Größter Stimmungsgewinn je Zeile Code. | 0 (Konstanten im vorhandenen Code). | gering; Baustein wird von Karte und Schlacht geteilt → beim Abbau zurücksetzen wie beim Nebel. | S |
| C | **Himmelslicht aus Koeffizienten (SH) statt Hemisphäre.** `THREE.LightProbe` ist Teil von r128 (kein Zusatz). 9 Koeffizienten je Schlacht aus dem gerechneten Himmel (`HOR`, `ZEN`, `SUNC`) plus Rückstrahlung des Bodens (Klimafarbe × Sonne). Hemisphäre entfällt. | Schattenseiten bekommen Richtung: zur Sonne warm vom Boden, abgewandt kühl vom Himmel. Häuser, Zelte, Gerät werden plastisch. | Nur Rechnung (Polynom), kein Abruf; bei Lambert je Eckpunkt. | gering–mittel: alle `onBeforeCompile`-Stellen, die `hemi` annehmen (Figuren-Fernaufhellung, Wald ×1,55), neu abstimmen. | M |
| D | **Sonnenkarte: gebackene Fernschatten und Geländeverdeckung.** Einmal je Schlacht: Sonnensicht und Himmelssicht aus der Höhenfunktion (Verfahren steht schon in `bakeShade` der Karte), dazu statische Werfer (Bäume, Häuser, Mauern) einmal von der Sonne aus gerendert und weichgezeichnet → Textur 1024² über das Feld (R Sonne, G Himmel). Gelände, Gras, Bewuchs lesen sie je Bildpunkt, Figuren und Staub je Instanz. Echtzeit-Schatten bleiben nah und blenden am Rand in die Sonnenkarte über (Schattenbaustein um einen Randverlauf ergänzen). | Totale mit langen weichen Schatten über das ganze Feld, dunkle Senken, Bäume stehen. Heere werden dunkler, wenn sie in einen Waldschatten ziehen. | +1 Abruf; 1 MB Textur; einmalig 2 Durchläufe beim Laden. Danach kann die Echtzeit-Karte Gelände und ferne Bäume als Werfer weglassen. | mittel: Eingriff in `shadowmap_pars_fragment` (global), Doppelabdunklung vermeiden (im Nahbereich nur Geländeanteil). | L |
| E | **Wolkenschatten richtig und überall.** Nur das Sonnenlicht dämpfen (heute Farbe × 0,7, also auch der Schatten), Stärke bis 0,6; auch auf Figuren (ein Abruf je Eckpunkt über die Instanzposition), Häuser, Mauern, Staub. | Licht wandert über Heere und Stadt – der „große Strategiespiel“-Moment in jeder Totale. | +1 Abruf im Vertex-Shader der Figuren, +1 je Bildpunkt an Häusern. | gering | S–M |
| F | **Verankerung.** Kontaktflecken als Ellipse entlang der Sonne, Länge nach Sonnenhöhe, am Hang ausgerichtet (Code der Karte übernehmen); ein weicher dunkler Teppich je Einheit (1 Viereck je Einheit, Dichte nach Kopfzahl); Beine in dichter Formation dunkler (Höhe über Boden liegt schon als `vSm.x` vor). | Blöcke haben Gewicht, auch ohne Echtzeit-Schatten und in der Ferne. | 20–40 Vierecke mehr, sonst nichts. | gering | S–M |
| G | **Schatten-Haushalt.** Schattenkarte nur neu, wenn sich Kamera oder Figuren bewegen; unter Last jedes zweite Bild (Sonnenkamera dann nur in diesen Bildern nachführen, sonst schwimmt der Schatten); ferne Figuren ab 60 m werfen nicht (Sonnenkarte + Fleck übernehmen). Eigener 4–5-Abruf-Filter statt 9/17. | Keiner – bezahlt C bis F. | Schattendurchlauf etwa halbiert (Schätzung). | gering–mittel | M |
| H | **Auflösung nach Bildzeit, in beide Richtungen.** Regler auf den Median der Bildzeit (Ziel 60, sonst 30 B/s), Schritte 0,125, Wartezeit 4 s, wieder hoch nach 10 s Reserve; Reihenfolge: Pixeldichte → Spiegelung → Strahlen → Schattenweite → Nachbild. | Bild bleibt scharf, wo es geht; kein dauerhaftes Abschalten des Nachbilds nach einem Ruckler. | Neuanlage des Zwischenbilds je Schritt (kurzer Hänger) – deshalb selten schalten. | mittel (Zucken, Pumpen) | M |
| I | **Wasser und Nässe.** Wassertiefe analytisch (Wasserspiegel − Geländehöhe, im Vertex): Ufer weich, flach = klar und hell, tief = dunkel; Schaumsaum; nasser dunkler Uferstreifen im Geländeshader; Spiegelung dämpfen und nach Rauheit verwischen (niedrigere Mip-Stufe). Regen: Pflaster und Wege mit niedriger Rauheit und der gerechneten Himmelsspiegelung der Figuren; nachts spiegeln sich Fenster und Fackeln als gestreckte Glanzlichter. | Fluss gehört zur Landschaft; Regennacht in der Stadt wird zum Schaubild. | 0–1 Abruf; Spiegelung kann auf 384×240 sinken. | gering | M |
| J | **Karte: Relief, Dunst, Wald.** Schattentiefe 0,34 → 0,55–0,6 mit Blauanteil, Verdeckung in Tälern stärker, Talnebel nach Höhe (`vW.y`) am Morgen/Herbst; Wald je Baum mit `vSh` und Hangrichtung tönen; Meer: grobe Flecken durch gerichtete Dünung ersetzen. | Gebirge werden zu Gebirgen; Karte gewinnt Tiefe ohne neue Texturen. | 0 Abrufe (Werte liegen an). | gering | S–M |
| K | **Glanz auf Metall bei tiefer Sonne.** In der vorhandenen Himmelsspiegelung der Figuren einen Sonnenhof ergänzen (`pow(dot(r,SD),n)*SUNC`), Randlicht über Fresnel. | Helme und Schildbuckel blitzen im Gegenlicht; füttert das Leuchten. | 3 Rechenzeilen. | gering | S |
| L | **Muster brechen.** Saatreihen mit Rauschen in Phase und Breite, ab 60 m in ruhige Fläche; Dachziegel mit Mip-Vorgabe und leichter Farbstreuung je Haus; Fernbaum-Karten an die Helligkeit der Nahstufe angleichen. | Weniger „gerechnet“, ruhigere Totale. | 0 | gering | S |
| M | **Staub im Licht.** Staubfarbe aus Sonnenkarte und Sonnenrichtung (Gegenlicht hell, im Schatten dunkel); Größe deckeln, wenn die Pixeldichte 2 ist. | Staubfahnen leuchten im Gegenlicht – mit den Strahlen zusammen sehr filmisch. | 1 Abruf je Punkt im Vertex-Shader; weniger Überzeichnung. | gering | S |

### Was man lassen sollte
- **SSAO in voller Auflösung**: braucht eine Tiefentextur, also einen zweiten Geometriedurchlauf mit Skinning, plus 8–16 Abrufe je Bildpunkt und Weichzeichner. D und F liefern 80 % der Wirkung für einen Abruf.
- **HDR-Zwischenbild (RGBA16F) mit vierfacher Abtastung bei Pixeldichte 2**: doppelter Speicher (rund 130 MB allein Farbe, gerechnet). Wenn, dann nur bei Pixeldichte ≤ 1,5.
- **Drei Schattenkaskaden in Echtzeit**: dreifacher Durchlauf mit Skinning. Die gebackene Sonnenkarte ist die zweite Stufe.
- **Zeitliche Kantenglättung, Bewegungsunschärfe, Tiefenunschärfe, Bildraum-Spiegelung**: Schlieren bei tausend kleinen Figuren, tiefe Kette, Wärme. Nur für Trailer.
- **Echte Punktlichter für Feuer am Tag** oder mehr als 4 nachts: jedes Licht verteuert jeden Bildpunkt aller Standard-Materialien. Besser Lichtflecken als additive Bodenscheiben.
- **Volumetrischer Nebel**: die Strahlen in Viertelgröße genügen.
- **Noch mehr Abrufe im Kartenshader**: erst am Gerät messen.

---

## 4. Wochenplan: die acht Maßnahmen mit dem besten Verhältnis

| Woche | Maßnahme | Prüfung |
|---|---|---|
| 1 | **A Sofortpaket** (1 Tag) und **B Farbstimmung je Lage** | Bildreihe 3 Tageszeiten × 4 Wetter × 2 Klimata vorher/nachher; Moritz prüft auf dem iPad Flimmern in der Ferne |
| 1–2 | **C Himmelslicht (SH) mit Bodenrückstrahlung** | `lv_s0`, `lv_l0`, `stadt_v445` neu: Schattenseiten farbig, nicht grau und nicht schwarz |
| 2–3 | **D Sonnenkarte** mit weichem Rand der Echtzeit-Schatten | `lv_oh0`, `lv_og0`, `lv_t0` neu; Ladezeit messen |
| 3 | **E Wolkenschatten überall** und **F Verankerung** | Totale mit ziehendem Schatten als kurzes Video; Nahbild Einheit am Hang |
| 4 | **G Schatten-Haushalt** und **H Auflösungsregler** | Spielprotokoll von Moritz (Bildzeit vorher/nachher) – nur er kann das messen |
| 4 | **I Wasser und Nässe** | `lv_f0` neu, Regennacht in der Stadt |

Danach J (Karte), K, L, M als kleine Einzelschritte. Jeder Schritt bekommt einen Schalter, damit Vorher/Nachher auf dem Gerät vergleichbar bleibt.

---

## 5. Vollständige Defizitliste

| Titel | Bereich | Schwere | Aufwand | braucht PC? | Vorschlag |
|---|---|---|---|---|---|
| Himmelslicht zweifarbig, ohne Rückstrahlung | Schlacht Licht | hoch | M | nein | C |
| Schatten enden nach 30–130 m hart | Schlacht Schatten | hoch | L | nein | D |
| Gelände ohne Eigenschatten und Verdeckung | Schlacht Gelände | hoch | L | nein | D |
| Feste Farbstimmung und Belichtung | beide | hoch | S | nein | B |
| Tiefe 16 Bit im Nachbild | Schlacht Technik | hoch (falls am Gerät sichtbar) | S | nein | A |
| Auflösung und Nachbild nur abwärts, Karte merkt es sich | beide | mittel | M | nein | A, H |
| „Mittel“ mit teurerem Schattenfilter als „Hoch“ | Schlacht Leistung | mittel | S | nein | A |
| Schattenkarte jedes Bild komplett | Schlacht Leistung | mittel | M | nein | G |
| Zwei Mehrfachabtast-Puffer, Tiefe wird mit aufgelöst | Schlacht Speicher | mittel | M | nein | Canvas ohne `antialias`, immer über das Zwischenbild; am Gerät messen |
| Wolkenschatten dunkeln Farbe statt Sonnenlicht, fehlen auf Figuren und Bauten | Schlacht Licht | mittel | S | nein | E |
| Kontaktflecken rund, fester Versatz, nicht am Hang | Schlacht Figuren | mittel | S | nein | F |
| Keine Verdunkelung unter und in der Formation | Schlacht Figuren | mittel | S | nein | F |
| Wasser: harte Kante, Spiegel zu sauber, keine Tiefe | Schlacht Wasser | mittel | M | nein | I |
| Kein nasser Glanz bei Regen (nur Pfützenton) | Schlacht Wetter | mittel | M | nein | I |
| Leuchten aus 8-Bit-Farben (Farbregel statt Lichtmenge) | Schlacht Nachbild | niedrig | – | nein | lassen; Schwellen mit B neu abstimmen |
| Strahlen nur mit Sonne im Bild, 24 Abrufe | Schlacht Nachbild | niedrig | S | nein | bei Last 12 Abrufe |
| Staub unbeleuchtet, große Punkte | Schlacht Teilchen | niedrig | S | nein | M |
| Saatreihen-Streifen, Dach-Moiré | Schlacht Muster | mittel | S | nein | L |
| Leere Grasflächen, wenig Kleinform | Schlacht Gelände | mittel | M | nein | Sonnenkarte + Krautflecken, Steine, Blumeninseln als Instanzen |
| Fernbäume heller als Nahbäume | Schlacht Bewuchs | niedrig | S | nein | L |
| Lager, Zelte, Belagerungsgerät flächig (`lv_l0`, `lv_w0`) | Schlacht Modelle | mittel | M | nein | Eckfarben-Verdeckung wie bei Bäumen, Holzmaserung im Shader; profitiert von C |
| Feuer ohne Licht auf der Umgebung am Tag | Schlacht Licht | niedrig | S | nein | additive Bodenscheibe je Brand |
| Rauchsäule als schwarzer Klumpen (`lv_s0`) | Schlacht Teilchen | niedrig | S | nein | Farbe aus Himmelslicht, oben auflösen |
| Kein Glanzlicht der Sonne auf Metall | Schlacht Figuren | niedrig | S | nein | K |
| Karte: Relief zu schwach beleuchtet | Karte Licht | mittel | S | nein | J |
| Karte: Wald scharf auf weichem Boden, gleichmäßig hell | Karte Bewuchs | mittel | S | nein | J |
| Karte: Meer dunkel-fleckig | Karte Wasser | niedrig | M | nein | J |
| Karte: Geländeshader sehr schwer (101 Abrufe im Quelltext) | Karte Leistung | mittel (unbelegt) | M | nein | erst messen; ruhende Anteile in eine Kacheltextur vorrechnen |
| Gelände ohne Normal-/Rauheitstextur (Lambert) | Schlacht Material | niedrig | L | nein | nicht jetzt; D und B bringen mehr |

---

## 6. Messlauf (Zeichenaufrufe und Dreiecke je Ziel)
Ein eigener Browserlauf (`/tmp/rv_grafik_mess.js`, Log `/tmp/rv_grafik_feld.log`): Testschlacht Mittelmeer, späte Sonne (Höhe rund 19°), **nur 6 Einheiten mit 191 Mann**, Bild 1100×620, Software-Rendering.
Gezählt wurden die WebGL-Zeichenaufrufe je Zielgröße, Mittel aus 3 Bildern. **Keine Bildraten** (Software-Rendering sagt darüber nichts).

| Lage | Schattenkarte 2048²: Aufrufe / Dreiecke | Hauptbild: Aufrufe / Dreiecke | Nachbild (Viertelgröße) |
|---|---|---|---|
| Hoch, nah an der Einheit, Nachbild an | 67 / 570 Tsd. | 138 / 1,53 Mio. | 6 Aufrufe |
| Hoch, Totale, Nachbild an | 78 / 585 Tsd. | 142 / 1,16 Mio. | 5 Aufrufe |
| Hoch, Totale, Nachbild aus | 78 / 585 Tsd. | 141 / 1,16 Mio. | – |
| Mittel, Totale | 59 / 250 Tsd. | 119 / 729 Tsd. | – (hier abgeschaltet) |
| Niedrig, Totale | – | 119 / 582 Tsd. | – |

Lesart: Schon mit 191 Mann zeichnet „Hoch“ je Bild rund 1,7–2,1 Mio. Dreiecke, davon ein Drittel nur für die Schattenkarte – die Landschaft (Bäume, Gras, Felsen) trägt die Last, nicht die Truppe.
Das Nachbild selbst kostet nur 5–6 kleine Aufrufe; teuer daran sind allenfalls Zwischenbild und Auflösen (Speicher, Bandbreite), nicht die Rechnung. Das stützt G (Schatten nur bei Bedarf, Gelände und ferne Bäume aus der Sonnenkarte).
Eine große Schlacht (über 1.000 Mann), Stadt und Karte wurden **nicht gemessen** (Warteschlange der Browserläufe; für die Karte stehen ältere Werte in `ist_kartengrafik.md`: 59–84 Aufrufe, 0,3–0,9 Mio. Dreiecke, Stand v288).

Bilder aus diesem Lauf: `/tmp/rv_grafik_feld_nah.png`, `/tmp/rv_grafik_feld_weit.png`. Gesehen:
- Nah: Truppe im Gegenlicht als dunkelbraune Masse, kein Glanz auf Helmen und Schildrändern (→ K); Saatreihen als harte waagrechte Streifen (→ L); tiefe Sonne färbt den Boden kaum, das Bild bleibt graugrün (→ B).
- Totale: nahe Figuren und Bäume werfen lange Schatten, ab etwa der Bildmitte keiner mehr; ferne Bäume links oben blassgrau; Gelände ohne jede Form; Feldgrenzen mit harten Ecken (→ D, L).

---

## 7. Die fünf Ideen mit dem größten Gewinn
1. **Sonnenkarte (D):** gebackene Schatten und Verdeckung über das ganze Feld, ein Abruf. Macht die Totale erst „groß“.
2. **Himmelslicht aus SH mit Bodenrückstrahlung (C):** Richtung und Farbe im Schatten, ohne Bilddurchlauf.
3. **Farbstimmung und Belichtung je Tageszeit, Wetter, Klima (B):** null Kosten, sofort sichtbar.
4. **Wolkenschatten über Heere und Städte (E)** zusammen mit **Verankerung (F).**
5. **Nässe und Spiegel in Regen und Nacht (I):** aus dem schwächsten Wetter wird ein Schaubild.

## 8. Nicht geprüft
- Echtes iPad und iPhone: Bildrate, Wärme, Speicher, Flimmern. Alle Kostenangaben sind Schätzungen.
- Ob die 16-Bit-Tiefe am Gerät sichtbar flimmert und ob Safari den Canvas-Puffer neben dem Zwischenbild voll belegt.
- Karte: nur Bilder vom 27.12. angesehen, kein eigener Lauf; Waldmaterial `vegBBMat` und Meeresteil des Shaders nur überflogen.
- Seeschlacht, Hinterhalt im Wald, Nebel und Hitze: keine Bilder angesehen.
- Übereinstimmung der in `imperium.html` eingebetteten Schlacht mit `schlacht_spiel.html`: nur stichprobenhaft (gleiche Bausteine an gleicher Stelle).
- Animation, Modelle, Oberfläche: nicht Teil dieses Berichts.
