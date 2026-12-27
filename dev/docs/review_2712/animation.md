# Review „animation“ – Figuren und Animation (Schlacht, Karte), 27.12.2026

Kennzeichnung: **[Code]** im Code gelesen · **[Daten]** aus `b2_*.json` gemessen (`/tmp/rv_animation_mess.py`) · **[Strich]** im Strichbild der Knochen gesehen (`/tmp/rv_animation_b/strich_mensch.png`, `strich_tier.png`, aus den Daten gerechnet, ohne Browser) · **[Bild]** im gerenderten Bild gesehen · **[vermutet]**.
Nichts am Spiel geändert. Echtes iPad nicht getestet. Keine Bildraten gemessen.

## 0. Bestandsaufnahme (kurz)

- **Aufbau [Code]:** Echte Knochenanimation. Mensch 31 Knochen (MPFB-Skelett `cmu_mb`, CMU-Namen), dazu Zusatzknochen `Waffe`, `Sehne`, `Pfeil`. Pferd/Kamel 19, Elefant 22 Knochen. Je Kampfart eine Bewegungsdatei `dev/proto/figuren/b2_<art>.json` (20 Stück): je Bild und Knochen eine Welt-Drehung (Quaternion, int16) plus Hüftort; 30 Bilder/s.
- **Abspielen [Code]:** `F2.bewegung` macht daraus eine Float-Textur (4 Spalten je Knochen, eine Zeile je Bild; 1–5 MB je Kampfart, alle 20 zusammen 77 MB, geladen wird nur das Gefecht). Der Vertex-Shader (`SKIN`/`SKMAT`, Schlachtkern Zeile 775–792) mischt zwei Nachbarbilder und bis zu 4 Knochen. Kein Rechnen auf der CPU je Figur außer Clip, Startzeit, Tempo (12 Zahlen je Soldat, `sAn`).
- **Überblenden [Code]:** fest 0,2 s, linear, **Matrizen** des alten und neuen Clips werden gemischt (`skM=skO+(skM-skO)*blN`). Mindesthaltezeit 0,3 s (`CLIP_HALT`).
- **Zustände [Code/Daten]:** 60–68 Clips je Fußkampfart: stehen (3), kampf_bereit, gehen/laufen (je 2), sturm (2), vorgehen, fliehen (2), hinken, klettern, 5–9 Hiebe/Stiche, Schildstoß, Parade, Schildabwehr, Ausweichen, 3 Treffer, 2 Stolpern, 9 Tode, Testudo (4), Drängen, Brüllen, Jubel (3), 5 Regungen im Stand, Laden (Muskete 8,5 s), Sarissa (3). Reiter: reiten, lanze_gesenkt, Stoß/Hieb/Wurf/Bogen im Sattel. Pferd 19 Clips (Schritt, Trab, Galopp links/rechts, Ansturm, Steigen, Scharren …), Elefant 15.
- **Clipwahl [Code]:** nach tatsächlichem Tempo (`pferdClip`, Marschblock ab Zeile 4490), Abspielrate = Tempo / `speed` des Clips, begrenzt auf 0,55–1,6 (Pferd 0,5–1,7). Nahkampf mit Paaren, Reaktion vor dem Treffer (Parade, Schild, Ausweichen), Gegenschlag, Tod nach Schlagrichtung und Wucht.
- **Vielfalt [Code]:** je Mann Tempo ±12 % (`sJit`), zufällige Phase, Variante `_b`, Zufallswahl unter 2–3 Spielarten (`ALT`), Regungen (`eigenleben`), Versatz in der Reihe, Looks über Eckengruppen, Farbtöne. **Keine Größenstreuung.**
- **Detailstufen [Code/Daten]:** nah 9–12 Tsd. Dreiecke (README nennt 6,5–9,9 Tsd., Hastatus hat 12.041), mittel 2,5 Tsd., fern 0,75 Tsd.; Grenzen `f0/f1/fmax` je Grafikstufe. Alle Stufen nutzen denselben Shader. Im Mittel 1,6 Knochen je Ecke (Mensch), 2,9 (Pferd) → rund 13 bzw. 23 Texturzugriffe je Ecke, doppelt während der 0,2 s Überblendung und noch einmal im Schattenbild.
- **Karte [Code]:** `KF` in `imperium.html` (Zeile 24769): dieselben Figuren, eingefroren gebacken, Gehen über eine Versatz-Textur mit **6 Haltungen**; sonst starr.
- **Herkunft [Code/Doku]:** Beine und Grundbewegungen stammen bereits aus **CMU-Mocap** (`dev/pc/blender/cmu_auswahl.tsv`, 45 Aufnahmen), alles Weitere aus Python-Skripten in `dev/pc/figur2/` (rund 20 Nachbearbeitungsläufe in fester Reihenfolge).

## 1. Die zehn größten Schwächen

1. **Füße gleiten im Lauf, beim Pferd in Schritt und Trab, beim Elefanten immer.** [Daten] Der Stützfuß muss sich im Clip genau mit dem eingetragenen `speed` nach hinten bewegen. Gemessen: Mensch gehen 1,0–1,2 m/s bei `speed` 1,09 (passt). Mensch laufen/sturm/fliehen 2,1–2,2 m/s bei `speed` 2,86 (−25 %); Einheiten laufen 3,6–4,0 m/s. Pferd Schritt 1,2 m/s bei 1,7 (−30 %), Trab 2,5 bei 3,8 (−34 %), Galopp 7,0–8,6 bei 8,0 (passt etwa). Elefant gehen: Stützfuß 2,5–2,7 m/s bei 1,8, Stütze nur etwa 35 % des Zyklus (ein gehender Elefant hat immer mindestens zwei Füße am Boden). Kamel-Galopp: hinten 14,4, vorn 10,2 bei 10,0. Zusätzlich schwankt das Stütztempo innerhalb eines Schritts (Pferd Schritt 0,6–1,8 m/s), der Huf steht also bei keinem Tempo still. Ursache: `gangart.py` baut die Beine aus Winkelkurven, nicht aus einem am Boden festgehaltenen Huf. Wirkung: Reiterei „schwimmt“ über den Boden, laufende Infanterie rutscht – das fällt aus der Nähe als Erstes auf.
2. **Beim Wechsel zwischen Gangclips geht die Schrittphase verloren.** [Code] `setClip` startet jede Schleife bei zufälliger Phase (`A[o+2]=spielzeit-Math.random()*dur`). gehen/vorgehen/hinken und laufen/sturm/fliehen haben dieselben Beine [Daten], Pferd Schritt→Trab→Galopp ebenso über `setClipP`. Beim Umschalten springen die Beine mitten im Schritt in eine andere Stellung; die 0,2 s Überblendung macht daraus ein kurzes Verschmieren. Das passiert genau im auffälligsten Moment (Truppe geht in den Sturm über, Reiter galoppieren an).
3. **Überblendung mischt Matrizen linear.** [Code] Bei großen Unterschieden zwischen zwei Haltungen schrumpfen und scheren Glieder in der Mitte der Blende (bei 90° Unterschied auf rund 70 % Länge). Betroffen: Stand → Tod, Lanze gesenkt (41 cm Abstand zur Reithaltung), Parade (23 cm), Stand → Schlag (16 cm) [Daten]. Blende ist fest 0,2 s und linear, auch für Treffer und Tod. [Bild: nicht geprüft]
4. **Es gibt nur einen Gang und einen Lauf für alle Menschen.** [Daten] `gehen_b` ist `gehen` um 26 % der Phase verschoben, `laufen_b` ebenso; `sturm`, `vorgehen`, `fliehen`, `hinken` nutzen dieselben Beine. In `vorgehen` und `sturm` sind die Arme praktisch eingefroren (Handweg 2–6 cm, Schulterdrehung 8–12° statt 23–44° beim freien Gehen/Laufen, keine Gegenbewegung zur Hüfte mehr). Das ist der Kern von „wirkt steif“: unten läuft ein Mensch, oben steht eine Statue. [Strich] bestätigt: Oberkörper in allen 8 Bildern deckungsgleich.
5. **Angriffe ohne Schritt, Pikenstoß fast ohne Bewegung.** [Daten] Alle Hiebe: Füße bewegen sich 1–5 cm, die Hüfte fährt 26–50 cm vor und zurück – ein Vorbeugen auf der Stelle, immer symmetrisch hin und zurück in 0,8 s. `sarissa_stoss`: Hand höchstens 1,2 m/s, Hüfte 0 cm (ein Speerstoß erreicht hier 9 m/s). Im Schwert-Paket ist `stoss_speer` ein reiner Armclip (Hüfte 0 cm, 3,1 m/s). Wirkung: Phalanx und Pikenblock wirken im Kampf unbeteiligt.
6. **Schuss ohne Auslösen und Rückstoß.** [Daten/Strich] Bogen: um den Abschuss (72 % des Clips) bewegt sich die Zughand 0–1,2 m/s, kein Vorschnellen des Bogenarms, Schulter 0,1 cm. Muskete: Schulterhub 1,3 cm, Kopf 5 cm. [Bild] `R_schuss.png`: Der Bogenschütze hält den Vollauszug über 0,6 s unbewegt, nach dem Abschuss bleibt die Zughand am Ohr und der Bogenarm starr. Bei der Muskete kippt nur die Waffe für ein einziges Bild (rund 0,12 s) um etwa 10° hoch, der Körper bleibt deckungsgleich. Wirkung: Salven sehen aus wie Standbilder mit Rauch.
7. **Reiter und Pferd laufen nicht im selben Takt.** [Code/Daten] `reiten` ist eine eigene 0,67-s-Schleife (Hüfte 3 cm, Hände 0,4 m/s) mit eigener Rate `.8+sp*.12`; das Pferd hat 0,5 s (Galopp), 0,7 s (Trab), 1,1 s (Schritt). Die Sattelbahn (`sattelBahn`) hebt und neigt den Sitz mit dem Pferderücken, aber der Reiter federt nicht, lehnt sich im Ansturm nicht vor, die Beine hängen in jeder Gangart gleich. Im Strichbild sind 7 Bilder „reiten“ deckungsgleich. Die Ansichtsseite `figuren_ansicht.html` setzt den Reiter starr auf 0,62 m und zeigt damit nicht, was die Schlacht zeigt.
8. **Tod und Treffer wirken umgeklappt.** [Strich] `sterben_hinten`: bis 0,42 s leichtes Zurücklehnen, bei 0,58 s stark, bei 0,74 s liegt der Mann flach; kein Einknicken, kein Abstützen, die Füße bleiben fast am Ort. `treffer` (0,47 s): Kopf 23 cm, Hüfte 12 cm, danach exakt zurück in die Ausgangshaltung. Kein gerichteter Treffer (links/rechts/Kopf/Bein). Gut dagegen: Todesrichtung nach Schlagrichtung, weggeschleudert bei Reiterwucht [Code].
9. **Elefant steif, Kamel ist ein umgerechnetes Pferd.** [Strich/Daten] Elefant: Beine schwingen als fast gerade Stangen, Rüssel und Kopf im Gehen unbewegt, Hub des Fußes 9–15 cm. Kamel nutzt Pferdeknochen und Pferdetakt; ein Kamel geht im **Pass** (beide Beine einer Seite zusammen), hier geht es wie ein Pferd im seitlichen Viertakt und trabt diagonal.
10. **Kein Prüfstand, keine Regelprüfung.** [Code] Clips entstehen aus Zahlenlisten in Python und rund 20 Nachläufen mit Kennzeichen (`glatt`, `leben`, `g`, `haltung`, „nicht zweimal aufrufen“). `studie.py` druckt nur Winkelbereiche. Es gibt keine Prüfung auf Fußgleiten, Naht, Gelenkgrenzen oder Griff, keine Zeitlupe, kein Einzelbild, keine Übergangsprobe; `dev/tests/anim_t.js` prüft die Berater-Sprechanimation, nicht die Figuren. `figur2.js` ist eine Handkopie des Schlacht-Shaders und kann auseinanderlaufen. Folge: Fehler wie Punkt 1 findet erst Moritz am iPad.

Was gut ist (nicht anfassen): Fußfolge des Pferds stimmt in allen drei Gangarten (Schritt seitlicher Viertakt, Trab diagonal, Galopp mit Schwebephase und Hand links/rechts) [Daten]; Menschengang mit richtiger Gegenbewegung Hüfte/Schulter (Korrelation −0,95) und sauberer Naht; Kampfablauf mit Paaren und Reaktionen; Kosten je Figur niedrig.

## 1a. Was die gerenderten Bilder zusätzlich zeigen [Bild]

Bilder in `/tmp/rv_animation_b/`: `R_gang.png`, `R_hieb.png`, `R_tod.png`, `R_schuss.png`, `R_pike.png`, `R_pferd1.png`, `R_pferd2.png`, `R_ele.png` (Einzelfiguren, Nahstufe, Seitenansicht, 6–8 Bilder im Abstand 80–120 ms) und `s_marsch_0…5.png` (echte Schlacht, Kelten im Anmarsch von vorn, je 100 ms).

- **Schild schwebt vor dem Körper** (`R_gang.png`, gehen): Der Schildarm ist fast gestreckt nach vorn, das Scutum hängt rund eine Unterarmlänge vor dem Mann und bewegt sich über den ganzen Schritt nicht. Getragen wird ein Schild am Körper, Oberkante unter dem Kinn, mit leichtem Pendeln.
- **Schwert kippt im Gehen im Handgelenk** (`R_gang.png`): in der ersten Schritthälfte zeigt die Klinge schräg nach hinten unten, in der zweiten waagrecht nach vorn. Das wirkt wie ein loses Handgelenk.
- **Sturm: Oberkörper in allen 8 Bildern gleich** (`R_gang.png`): Schwert quer vor der Brust, Ellbogen nach hinten gestreckt, Schild starr; nur die Beine laufen. Bestätigt Punkt 4.
- **Anmarsch in der Schlacht** (`s_marsch_0.png` → `s_marsch_3.png`): Beim Wechsel gehen → vorgehen heben alle sichtbaren Männer innerhalb von 0,2–0,3 s gleichzeitig den Schild; bei den vorderen verdeckt er danach das ganze Gesicht. Die Klingen stehen in `vorgehen` waagrecht und im Bild seitlich vom Mann ab statt nach vorn (eine Ansicht, Winkel nicht nachgemessen). Im Gehen hängen die Schwerter schräg vor den Beinen bis knapp über den Boden. Schritte der Männer sind gegeneinander versetzt (gut), Schildhöhe und Schildwinkel dagegen bei allen gleich.
- **Hieb und Speerstoß** (`R_hieb.png`): lesbar als Ausfall aus dem Stand, Füße bleiben stehen, Schild bleibt an derselben Stelle. Der „Hieb“ `schlag_a` ist im Bild ein waagrechter Stich. Akzeptabel, aber ohne Schritt und ohne Schildarbeit.
- **Pike im Vorgehen** (`R_pike.png`): Schaft auf Hüfthöhe, Spitze zeigt leicht zum Boden, beide Hände dicht beieinander vor dem Bauch; Oberkörper in allen Bildern gleich. Eine gefällte Pike liegt waagrecht bis leicht steigend, die Hände eine Armlänge auseinander.
- **Tod nach hinten** (`R_tod.png`): Der Schild klappt mit dem Arm hoch über den Kopf und zeigt seine Rückseite (wirkt riesig). In der Endlage steht der Schwertarm mit der Klinge schräg in die Luft und der Schild hochkant hinter dem Kopf; drei Bilder (0,75–0,99 s) sind gleich. Ein Toter liegt nicht so.
- **Treffer** (`R_tod.png` oben): zwei Bilder lang schwenkt der Schild nach außen, sonst kaum etwas; aus Spielhöhe vermutlich nicht zu sehen. [vermutet]
- **Pferd** (`R_pferd1.png`, `R_pferd2.png`): Gelenke beugen in die richtige Richtung, Trab und Schritt sehen stimmig aus. Im Galopp und Ansturm sind in der Sammelphase alle vier Beine zu einem Knäuel unter dem Bauch gefaltet, die Hufe überkreuzen sich – zu stark. Hals und Kopf nicken im Galopp kaum.
- **Reiter** (gleiche Bilder; hier starr aufgesetzt wie in der Ansichtsseite, also ohne die Sattelbahn der Schlacht): in allen Bildern dieselbe Haltung, aufrecht, Speer senkrecht, Beine gerade nach unten mit gestreckten Füßen. Im Ansturm liegt die Lanze waagrecht richtig, der Mann bleibt aber aufrecht sitzen.
- **Elefant** (`R_ele.png`): Körper und Proportion gut, Rüssel pendelt leicht; Beine beugen kaum, Schritt sehr kurz.

## 2. Defizitliste

| Titel | Bereich | Schwere | Aufwand | PC? | Vorschlag |
|---|---|---|---|---|---|
| Schild schwebt mit gestrecktem Arm vor dem Mann | Clips (`haltung.py`) | hoch | S | nein | Ellbogen 90°, Schild am Körper, 2–3 cm Pendeln im Schritt |
| Schwert kippt im Gehen im Handgelenk | Clips | mittel | S | nein | Handgelenk in gehen festlegen, Klinge schräg nach vorn unten |
| Klinge in `vorgehen` seitlich, Schild verdeckt das Gesicht | Clips | mittel | S | nein | Klinge nach vorn, Schildoberkante auf Augenhöhe |
| Ganze Front hebt den Schild im selben Augenblick | Schlachtkern | mittel | S | nein | Wechsel je Mann um 0–0,6 s verzögern (`sDelay`) |
| Endlage im Tod: Arm und Schild stehen hoch | Clips (`boden.py`) | mittel | S | nein | Endlage nachsetzen: Arm auf dem Boden, Schild flach |
| Pike zeigt zum Boden, Hände zu eng | Clips | mittel | S | nein | waagrecht, Hände 60–80 cm auseinander |
| Galopp: Beine unter dem Bauch verknäuelt | Gangart-Generator | mittel | S | nein | Beugung in der Sammelphase begrenzen (Vorderfußwurzel −98° → etwa −70°) |
| `speed` der Gangclips stimmt nicht mit dem Stützfuß | Daten | hoch | S | nein | `speed` aus dem Stützfuß messen und eintragen (Lauf 2,15, Pferd Schritt 1,2, Trab 2,5, Elefant 2,6); sofortiger Gewinn ohne neue Clips |
| Huf/Fuß nicht am Boden gehalten | Gangart-Generator | hoch | M | nein | Stützphase per IK auf einen Punkt legen, der mit −Tempo nach hinten wandert; Schwungbein als Bogen |
| Schrittphase geht beim Clipwechsel verloren | Schlachtkern `setClip`, `setClipP` | hoch | S | nein | Gangfamilien (gehen, vorgehen, hinken · laufen, sturm, fliehen · Pferdegänge): Phase anteilig übernehmen |
| Lauf zu kurzer Schritt für 3,6–4 m/s | Clips | mittel | M | nein | zweiter Laufclip (Sprint) aus CMU 143_01/141_01, Wahl nach Tempo |
| Nur ein Gang, ein Lauf | Clips | hoch | M | nein | 2 weitere Gänge (CMU 143_32, Marsch 20_06/91_19), `_b` als echte Variante |
| Arme starr in sturm/vorgehen | Clips | hoch | M | nein | Oberkörper als Zusatzschicht über dem Gang (Schulter gegenläufig 30–50 % des freien Gangs, Waffe wippt, Schild federt) |
| Blende mischt Matrizen | Shader | mittel | M | nein | je Knochen Quaternion+Ort (2 Texel statt 4) und nlerp; halbiert nebenbei die Texturzugriffe |
| Blende fest 0,2 s linear | Schlachtkern | mittel | S | nein | Dauer je Wechsel (Treffer 0,08, Stand↔Gang 0,25, Tod 0,12), weiche Kurve |
| Hiebe ohne Schritt | Clips | mittel | M | nein | Ausfallschritt mit Fußsperre, Gewicht aufs vordere Bein, Nachschwingen ungleich lang |
| Pikenstoß fast starr | Clips | hoch | S | nein | Stoß aus Hüfte und hinterem Bein, 40–60 cm Weg, 6–8 m/s |
| `stoss_speer` im Schwert-Paket reiner Armclip | Daten | niedrig | S | nein | aus dem Speer-Paket übernehmen oder streichen |
| Bogen ohne Auslösen | Clips | mittel | S | nein | Zughand schnellt 15–20 cm zurück, Bogenarm kippt vor, Kopf folgt dem Pfeil |
| Muskete ohne Rückstoß | Clips | mittel | S | nein | 4–6 cm Schulterstoß, Lauf steigt, Kopf weicht dem Rauch |
| Reiter nicht im Takt des Pferds | Schlachtkern + Clips | hoch | M | nein | je Gangart ein Reitclip gleicher Länge, Phase ans Pferd gekoppelt; Leichttraben/Mitschwingen, Vorlehnen im Ansturm |
| Reiterbeine in jeder Gangart gleich | Clips | mittel | S | nein | Knie am Pferd, Unterschenkel schwingt gegen die Bewegung |
| Tod klappt um | Clips | mittel | M | nein | Einknicken, Zwischenhalt auf Knie/Hand, Nachfedern; CMU 90_16/90_18 neu zuschneiden |
| Treffer ungerichtet | Schlachtkern + Clips | mittel | M | nein | 4 Richtungen, Wahl nach Schlagwinkel wie beim Tod |
| Elefant steif | Clips | mittel | M | nein | Stütze 60–65 %, Knie/Handgelenk beugen, Kopf nickt, Rüssel pendelt, Ohren |
| Kamel im Pferdegang | Clips | mittel | S | nein | Passgang: `reihe` hl/vl gleichphasig; Hals pendelt stärker |
| Kamel-Galopp vorn/hinten ungleich schnell | Daten | niedrig | S | nein | fällt mit der Fußsperre weg |
| Keine Größenstreuung | Schlachtkern | niedrig | S | nein | ±4 % Maßstab je Mann in der Instanzmatrix |
| Karte: 6 Haltungen, sonst starr | Kampagne `KF` | niedrig | M | nein | 8–10 Haltungen, leichtes Atmen im Stand; nachrangig |
| Ansichtsseite zeigt Reiter starr, ohne Zeitlupe/Einzelbild | Werkzeug | mittel | S | nein | geht im Prüfstand (Abschnitt 4) auf |
| `figur2.js` ist Handkopie | Werkzeug | niedrig | S | nein | aus dem Schlachtkern erzeugen (Skript) |
| Keine Regelprüfung der Clips | Tests | hoch | S | nein | `anim_regeln_t.js` in Node (Abschnitt 4) |
| Nachlauf-Kette mit Reihenfolge und Kennzeichen | Pipeline | mittel | L | nein | Quelle je Clip als Schlüsselposen-JSON, ein Backschritt |
| README-Zahlen veraltet (Dreiecke) | Doku | niedrig | S | nein | nachziehen |

## 3. Fünf Ideen mit dem größten Gewinn

1. **Phase halten + `speed` richtig eintragen** (ein Tag, nur Schlachtkern und 6 Zahlen): beseitigt Beinsprünge beim Antritt und den größten Teil des Gleitens bei Schritt, Trab, Lauf.
2. **Gangart-Generator mit Fußsperre** für Pferd, Kamel (Pass), Elefant: Huf steht, Tempo stimmt per Bauart. Dieselbe Sperre für Menschenlauf.
3. **Oberkörper-Schicht**: Arme, Schultern, Waffe leben über dem Gang mit; ein Baustein für sturm, vorgehen, fliehen, Sarissa.
4. **Reiter an die Pferdephase koppeln** mit drei Reitclips: größter Gewinn bei der Reiterei, die Moritz ausdrücklich kritisiert hat.
5. **Prüfstand mit Regeln** (Abschnitt 4): macht die Punkte 1–4 messbar und verhindert Rückfälle.

## 4. Animationswerkzeug `dev/tools/anim/`

**Urteil:** Ein eigenes Werkzeug lohnt sich – aber als **Prüfstand mit Regeln und kleinem Poseneditor**, nicht als freier Animationseditor. Grund: Die Clips baut Claude per Skript, nicht ein Mensch mit der Maus. Der Engpass ist nicht das Setzen von Posen, sondern dass niemand sieht und misst, was herauskommt. Ein voller Editor (Kurven, Zeitleiste, Ebenen) kostet 2–3 Wochen und ersetzt die Skripte trotzdem nicht. Der Prüfstand kostet 2–3 Tage und hätte jeden Befund aus Abschnitt 1 von selbst gezeigt.

**Stufe 1 – Prüfstand (erste nutzbare Fassung, 2–3 Tage):**
- `dev/tools/anim/index.html` lädt `b2_*.json` und `f2_*.json` genau wie die Schlacht (gleicher Shader, aus dem Kern erzeugt).
- Zeitleiste mit Einzelbild, Zeitlupe (0,1–1×), Schleife; Knochen als Linien über der Figur, Gelenknamen beim Antippen.
- **Laufband:** Boden mit Raster fährt mit dem `speed` des Clips; Stützfuß wird rot, wenn er mehr als 2 cm je Bild rutscht. Tempo-Regler zeigt die Abspielrate wie im Spiel (0,55–1,6).
- **Übergangsprobe:** Clip A → Clip B mit der Blende des Spiels, Phase wählbar; zeigt Schrumpfen und Beinsprünge.
- **Reiter auf Tier** mit `sattelBahn`, Gangart umschaltbar.
- Zwiebelhaut (3 Bilder davor/danach), Bezugsmaße als Schablone (Mensch 1,75 m, Pferd Stockmaß 1,45 m, Elefant 2,7 m), Seiten-/Vorder-/Draufsicht.
- **100 Figuren** in Formation mit Phasen- und Tempostreuung, Anzeige der gemessenen Bildzeit (auf dem iPad selbst ablesen; in der Cloud nur Software-Rendering, dort nicht aussagekräftig).
- **Regeln als Modul** `regeln.js`, läuft im Browser und in Node (`dev/tests/anim_regeln_t.js`, ohne Browser): Fußgleiten (Stützfuß gegen `speed`, Grenze 8 %), Fuß unter dem Boden, Naht der Schleife, Gelenkgrenzen (Knie/Ellbogen nur in eine Richtung, Pferd: Vorderfußwurzel nur nach hinten, Sprunggelenk nur nach vorn), Waffe in der Faust (Abstand Griffpunkt–Hand), zweite Hand am Schaft, Blick zum Ziel, Stützanteil je Gangart, Fußfolge. Ausgabe als Tabelle je Clip mit Ampel.

**Stufe 2 – Poseneditor und Generator (3–4 Tage):**
- Griffe an Hüfte, Füßen, Händen, Kopf; Zwei-Glied-IK für Beine und Arme (die Rechnung steht schon in `angriffe.py` `Fig.ik`), Fußkontakt-Sperre je Bildbereich, Waffenhand führt, zweite Hand folgt dem Schaft.
- Schlüsselposen als JSON (`dev/tools/anim/clips/<art>/<clip>.json`: Zeit, Griffziele, Rumpfwinkel, Kurvenart), Spiegeln links/rechts, Kopieren zwischen Clips.
- **Gangart-Generator:** Phasenversatz je Bein, Stützanteil, Schrittlänge, Hub, Rückenwelle → Vorschau sofort; Voreinstellungen Schritt, Trab, Galopp, Pass, Elefantengang. Schrittlänge folgt aus Tempo × Dauer, damit kann nichts gleiten.
- **Export** direkt in das Format der Schlacht (`q` int16-Quaternionen, `hip` Float32, `clips` mit `row/len/loop/speed`): ersetzt einzelne Clips in `b2_<art>.json`. Dazu `backe.js` für Node, damit Claude ohne Browser bauen kann.
- Wichtig: Die JSON-Schlüsselposen werden zur Quelle; die Python-Nachläufe dürfen diese Clips danach nicht mehr überschreiben (Kennzeichen `quelle:'anim'`).

**Stufe 3 (später, nur bei Bedarf):** Kurveneditor, Import von CMU-Aufnahmen mit Bereichswahl, Schleifenbildung und Fußsperre.

**Kleinere Lösung statt Werkzeug?** Nur „bessere Posen“ ohne Prüfstand wäre der bisherige Weg (22., 25., 26.12. je ein großer Nachlauf) – er hat sichtbar verbessert, aber Punkt 1 und 2 nicht gefunden. Empfehlung daher: Stufe 1 ja, Stufe 2 in der Folgewoche, Stufe 3 offen lassen.

## 5. Freie Bewegungsdaten

- **CMU ist bereits die Quelle** [Code/Doku]: `dev/pc/figuren_bauen.md` und `cmu_auswahl.tsv` (45 Aufnahmen aus 16 Personen, ASF/AMC, liegen auf dem PC unter `blender\cmu`, nicht im Repo). Das Skelett `cmu_mb` trägt die CMU-Knochennamen, eine Übertragung ist deshalb fast geschenkt (`cmu_auf_koerper.py`). Die alten Pakete `k_*.json` stehen nur noch im Git-Verlauf.
- Lizenz laut `figuren_bauen.md`: frei nutzbar, Daten nicht als solche weiterverkaufen, Nennung erbeten. „Gemeinfrei“ im strengen Sinn ist das nicht; für ein nicht kommerzielles Spiel mit Nennung unkritisch. [nicht online nachgeprüft]
- **Was sich daraus noch holen lässt:** zweiter und dritter Gang (143_32, Marsch 20_06/21_06/91_19), Sprint (143_01, 141_01), Anlaufen/Abbremsen (143_03/143_02) für echte Übergänge, Verwundete (77_19, 91_26, 139_19), Stürze (90_16/17/18), Aufstehen (140_01/08), Wurf (141_11, 143_20, 79_91), Schwertspiel (02_07–09), Bogen (79_86), Tragen/Schieben (79_25). Heute ist davon im Spiel nur je ein Gang und ein Lauf übrig.
- **Was CMU nicht hat:** Schild, Speer- und Pikenstoß, Laden der Muskete, Reiten, alle Tiere. Das bleibt Handarbeit über Schlüsselposen und den Generator.
- **Bedingungen:** Rohdaten haben 120 Bilder/s, Rauschen und selbst Fußgleiten; brauchbar erst nach Bereichswahl, Schleifenbildung und Fußsperre – genau die Bausteine aus Stufe 2. Schlüsselposen daraus abzuleiten (4–6 je Schritt) ist möglich und sinnvoll, weil sie sich dann mit Waffe und Schild überlagern lassen.
- Mixamo scheidet aus (nicht weiterverteilbar). Andere freie Sätze habe ich nicht geprüft (kein Netz).
- Für Pferd, Kamel, Elefant kenne ich keine sicher freie Mocap-Quelle; dort ist der Generator mit Fußsperre der richtige Weg. [vermutet]

## 6. Reihenfolge für eine Woche

| Tag | Arbeit | sichtbarer Gewinn |
|---|---|---|
| 1 | Phase beim Clipwechsel halten (`setClip`, `setClipP`); `speed` der Gangclips aus dem Stützfuß eintragen; Blenddauer je Wechsel | Reiterei und Sturm rutschen und zucken deutlich weniger – **größter Gewinn je Stunde** |
| 2–3 | Prüfstand Stufe 1 mit `regeln.js` und Node-Test | Fehler werden messbar, Moritz kann am iPad in Zeitlupe prüfen |
| 4 | Gangart-Generator mit Fußsperre: Pferd Schritt/Trab neu, Kamel im Pass, Elefant mit 60 % Stütze | Tiere stehen auf dem Boden |
| 5 | Reiter an Pferdephase koppeln, 3 Reitclips | Reiter sitzt im Pferd statt darauf |
| 6 | Schild an den Körper, Handgelenk und Klinge, Endlage im Tod; Oberkörper-Schicht für sturm/vorgehen; Pikenstoß, Bogen-Auslösen, Rückstoß | Fußvolk wirkt nicht mehr steif |
| 7 | Regeln über alle 20 Pakete, Bilder, iPad-Probe durch Moritz | Abnahme |

Nicht in dieser Woche: Poseneditor (Stufe 2), neue CMU-Gänge, Tode, Quaternion-Blende.

## 7. Nicht geprüft

- **Browserläufe:** drei verbraucht. Lauf 1 (Reihenbild) scheiterte an einem Fehler in meinem Skript, ohne Bild. Lauf 2 (Schlacht) lieferte 6 Marschbilder, dann lief die Zeit ab (rund 37 s je Bild bei voller Warteschlange): **Reiter im Galopp in der Schlacht, Nahkampf in der Schlacht und Schützen in der Schlacht habe ich nicht im Bild gesehen.** Lauf 3 (Reihenbild, berichtigt) lieferte 14 Bildfolgen einzelner Figuren.
- Reitersitz mit Sattelbahn, wie ihn die Schlacht zeigt; Kamel im Bild; Trefferreaktion und Sterben im Gedränge; Einfrieren beim Zustandswechsel und Schrumpfen in der Blende im Bild (nur aus dem Code abgeleitet).
- Echtes iPad, Bildraten, Kosten des Shaders auf dem Gerät.
- Waffenwinkel und Griff nachgemessen (nur im Bild beurteilt). `griff.py`/`haltung.py` nur überflogen.
- Lizenztext von CMU online; andere freie Datensätze.
- Kartenfiguren im Bild.
- Die Messung des Stützfußes nutzt das Fußgelenk und eine Höhenschwelle; Werte auf etwa ±10 % genau.

Hilfsdateien: `/tmp/rv_animation_mess.py` (Messung), `/tmp/rv_animation_strich.py` (Strichbilder), `/tmp/rv_animation_reihe.js`, `/tmp/rv_animation_schlacht.js`, Bilder in `/tmp/rv_animation_b/`.
