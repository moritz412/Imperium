# Prüfbericht „medien“ – Filme, gemalte Bilder, Ton, Sprecher (27.12.2026)

Nichts am Spiel geändert. Kennzeichnung: **[Code]** = im Code/in Dateien gelesen, **[Bild]** = im Bild gesehen, **[Mess]** = mit ffmpeg/Python gemessen, **[verm.]** = vermutet.
**Nichts davon wurde angehört** (keine Lautsprecher). Alle Tonurteile sind technisch oder am Text. PC-Zeiten sind Schätzungen, nicht gemessen. iPad nicht getestet.
Hilfsdateien: `/tmp/rv_medien_img/b1…b12.jpg` (Kontaktbögen, rund 150 Bilder angesehen), `/tmp/rv_medien_film/` (Trailer-Standbilder), `/tmp/rv_medien_ton.json` (Messwerte aller 738 Clips), `/tmp/rv_medien_zeilen.tsv` (alle 715 Sprecherzeilen mit Paket, Schlüssel, Dauer, Gruppe).

---

## 1) Die zehn größten Schwächen

1. **Trailer wirkt wie Spielzeug, weil er die Figuren aus der Nähe mit starker Unschärfe zeigt.** [Bild] `/tmp/ausgabe/Imperium_der_Epochen_Trailer.mp4` (76,6 s, 720p), Standbilder `s_17.jpg`, `s_33z.jpg`, `s_50.jpg`. Kamera 1–2 m über dem Boden, Brennweite 24–27°, Vorder- und Hintergrund stark weichgezeichnet (`szenen.js`: `fov:24…27`, `f:` Schärfeebene, `a:` Blende). Das ist genau der Miniatur-Effekt (Tilt-Shift). Dazu glatte einfarbige Figuren ohne Gesicht in der Nahaufnahme, rasenartiger Boden, saubere Mauern mit schwarzen Schlitzen, Flammen als flache Flächen auf der Mauerkrone, übergroße Fahnen. Wirkung: genau Moritz' „Playmobil“.
2. **Antike Bilder zeigen Mittelalter und Barock.** [Bild] b1, b2, b3. Alle 11 Familienbilder `fam_*_x1` (pk_sys) sind Mittelalter bis 19. Jh. (`fam_tochterhilfe_x1`: Mann mit Hut und Mantel um 1850; `fam_fremdheirat_x1`: weißes Brautkleid, Kutsche). In den Antike-Varianten: `ev_thron_a1` Barocksaal mit Glasfenstern, `ev_ring_a1` mittelalterliche Bergstadt mit Kirchturm, `ev_gelehrte_a1` Fachwerkhalle, `ev_conq_a1` Kreuzbanner, `crisis_a1` Kuppeldom, `ruler_new_a1`/`war_triumph_a1`/`ev_statthalterkrone_a1`/`ev_gegenkoenig_a1` Zackenkronen und Hermelin, `ruler_death_a1` Renaissance-Straße, `hunger_a1` Mönch. Wirkung: Wer 300 v. Chr. spielt, sieht bei Hof- und Familienereignissen fast immer die falsche Zeit.
3. **Zwei Malstile nebeneinander.** [Bild] Die älteren Pakete `pb_*` (Ereignisse, Kampf, Szenarien, Startbilder) sind hell, figurenreich, fein gemalt. Die FLUX-Pakete `pk_*` und `in_*` sind dunkel, braun, wenige große Figuren, hartes Seitenlicht, teils fotoähnliche Gesichter (`in_caesar_1`, `in_hannibal_2`). Im selben Ereignisfenster wechselt der Stil von Runde zu Runde.
4. **Grobe Bildfehler in ausgelieferten Bildern.** [Bild] b11: `battle_win_steppe_m1` hat ein **Flugzeug am Himmel**; `dip_krieg_n1` zeigt Uniformen und Schirmmützen des 20. Jh.; `mil_samurai_x1` zeigt ein chinesisches Tor und Rundschilde mit Kreuz; `hs_judaea_x1`, `hs_latium_x1`, `ev_predigt_x1` moderne Kleidung und Petersdom (teils im Backlog bekannt); `game_win_x1` Kapitol des 19. Jh. Neun Bilder haben schwarze Balken [Mess], fünf eine Schein-Signatur in der Ecke.
5. **Sprecher klingt nach Hörbuch, weil die Stücke lang sind und allein stehen.** [Mess] 715 Clips, 3,6 Stunden. 33 Szenario-Auftakte dauern 40–66 s (Mittel 53 s), Kapitel im Mittel 21 s. Die Texte selbst sind gut (Satzlänge im Mittel 10–11 Wörter, nur 14 Sätze über 25 Wörter [Code]). Das Problem ist Länge je Bild und fehlende Inszenierung, nicht der Satzbau. Moritz am 25.12.: „gut, aber mehr Film statt Hörbuch“.
6. **Sprecher technisch dumpf und zu heiß ausgesteuert.** [Mess] Alle XTTS-Clips 24 kHz mono, 40–64 kbit/s (Höhen enden bei 12 kHz), Musik 32 kHz. Lautheit sehr gleichmäßig (aktiver Pegel −16,4 bis −17,4 dB, gut), aber Spitzen bis −0,0 dBFS in 7 Paketen (weitere 3 bei −0,1): nach mp3-Dekodierung drohen Übersteuerungen. 18 Clips haben Löcher von 1,2–4 s mitten im Satz (Liste unten), Verdacht auf XTTS-Aussetzer.
7. **Musik: ein Stück je Kulturraum für 2100 Jahre, mono, 84 s.** [Code `musTrackId`, Mess] 22 Stücke, alle exakt 83,8 s, 32 kHz mono 64 kbit/s, als Schleife (`s.loop=true`). Nur Europa hat Epochen (rom_ant, eu_ma, eu_nz, eu_nap). China, Japan, Indien, Steppe, Afrika, Amerika: je ein Stück von 300 v. Chr. bis 1815. Antiker Orient, Persien, Ägypten bekommen `orient_ma` (Mittelalter), Karthago bekommt `rom_ant`. Epoche 1 (Spätantike) hat nichts Eigenes. `m_or/afrika` endet mit **7,7 s Stille** → Loch in jeder Schleife.
8. **Schlacht: keine einzige Stimme, Musik nur für die Antike.** [Code, Dateien] `dev/pc/schlacht_stimmen.json` plant 326 Zeilen (Adjutant, Reden, Rufe in 16 Sprachen). Davon ist keine erzeugt (`proto/ton` hat 0 `v_*`-Dateien) und nichts im Schlachtcode angeschlossen. Schlachtmusik: 24 Stücke, kulturell nur Rom, Karthago, Kelten, Hellenen; nichts für Mittelalter, Neuzeit, Orient, Asien.
9. **Bedienklänge der Kampagne sind errechnet, nicht aufgenommen.** [Code `AUDIO.sfx`] 16 Klangarten aus Oszillatoren und Rauschen, `click` an 211 Stellen. Seit 22.12. auf „Holz, Pergament, Münzen“ getrimmt, aber synthetisch. Für den Trailer wurden schon echte freie Aufnahmen (FSD50K, CC0/CC-BY) verarbeitet, im Spiel nicht.
10. **Bilder sind europäisch und männlich; Rot überall.** [Bild, Mess] Alle fünf Startbilder Europa (Rom, Burg, Burg, Segelschiffe, Napoleon). Allgemeine Ereignisse haben nur a/m/n-Varianten, also zeigt auch Qin oder Maurya griechisch-römische Säle. Indigene durchweg mit Plains-Federhaube (`vm_indigen_x1`, `av_ev_rat_x1` im Langhaus, `av_ruler_tikal_x1` Maya mit Leopardenfell). Rote Fahnen/Mäntel in fast jedem FLUX-Bild; Anteil kräftig roter Fläche am höchsten in `pk_lk` (14 von 55 Porträts über 5 %), `pk_p2`, `pk_asien`.

---

## 2) Filme

### Bestand [Dateien, Bild, Mess]
- Trailer, neueste Fassung: `/tmp/ausgabe/Imperium_der_Epochen_Trailer.mp4` = `/tmp/trailer/final.mp4` (76,6 s, 1280×720, 30 B/s, 35 MB; liegt nur in /tmp, **nicht im Repo**). Im Zweig `film`: `dev/proto/film/trailer/trailer.mp4` (71,9 s, ältere Fassung). Filmprobe `dev/proto/film/probe/filmprobe.mp4` (28 s).
- Aufbau (`zeit.py`): Medaillon mit Tor 4,5 s → Stadtfahrt durch fünf Zeitalter 11 s → 4 Märsche → 3 Sturmläufe → 3 Aufpralle → 2 Reiterangriffe → 3 Mauerstürme → Taktmontage → Schwarz → Logo 8 s. Sieben Sätze, als Untertitel und Stimme.
- Ton der Endfassung: −15,2 LUFS, Spitze −0,9 dBTP, Dynamik 9,8 LU [Mess]. Technisch sauber.
- Sprecher: 7 Typen A–G probiert (Qwen3-TTS in der Cloud, `dev/pc/film/ton/*.py`). `klon_ab.py` vermerkt selbst: „A und B wechselten zwischen den Sätzen die Stimme“. Das erklärt „nur EINEN Sprecher“: jeder Satz wurde einzeln entworfen. Letzter Satz in Fassung G: 3,9 s für vier Wörter, in D 2,5 s [Mess] → passt zu „letztes Wort gezogen“.
- Kino im Spiel (`playCine`): Wikinger fertig (9 Sprecherstücke 36–54 s, Bilder pk_vk/pk_vk2). Hannibal: Texte liegen als `dev/pc/43_hannibal_kino_tts.json` (7 Stücke, 631 Wörter), `audio/x_hannibal_kino.json` fehlt.

### Urteil
- **Bildsprache:** siehe Schwäche 1. Die Stadtfahrt am Anfang ist die beste Idee (eine Stadt wächst durch die Zeitalter), wirkt aber aus der Ferne wie eine Modellbahn: Stadt als Block auf leerer Wiese, kein Umland, keine Menschen. Die Mauerstürme zeigen den schwächsten Teil der Grafik am größten.
- **Schnitt/Tempo:** Match-Cuts (gleiche Kamera, andere Epoche) sind klug, aber 15 Einstellungen lang dasselbe Muster: Heer läuft durchs Bild. Kein Wechsel von Maßstab und Thema. Karte, Hof, Bauen, Diplomatie fehlen ganz; der Trailer verkauft nur die Schlacht.
- **Text:** knapp und gut. „Die Länder wechseln. Die Waffen auch. / Der Augenblick vor dem Aufprall nicht.“ ist über zwei Tafeln verteilt und schwer zu verstehen. Schlusssatz endet auf unbetontem „-te“, das zieht jede Stimme.
- **Ton:** Pegel in Ordnung; ob Musik und Geräusche zusammenpassen: nicht angehört.

### Vorschlag „Trailer 5“ (60 s, vorhandene Mittel)
Grundsatz: Die Engine nur dort zeigen, wo sie stark ist (Masse, Weite, Karte), das Erwachsene über gemalte Bilder holen.
| Zeit | Inhalt | Mittel |
|---|---|---|
| 0–5 s | Schwarz, ein Trommelschlag, Schrifttafel „300 v. Chr.“ | Schrift (Cinzel/vorhandene Schrift), `ton.py` |
| 5–14 s | **Neuer Anfang:** Kartentisch `load_1` → Überblendung in die echte Kampagnenkarte, langsamer Flug über Küste, Grenzen, brennendes Land | Bild mit langsamer Fahrt; Karte aus `dev/imperium.html` (sieht gut aus, vgl. `/tmp/ausgabe/Sturm.jpg`) |
| 14–24 s | Stadt: 3 Einstellungen aus der neuen Stadt (Zweig `stadt`), Kamera 20–40 m hoch, lange Brennweite, Morgenlicht, **ohne Unschärfe** | Spielszene |
| 24–34 s | 4 gemalte Bilder mit Tiefe (Vordergrund/Hintergrund getrennt bewegt, Staub/Funken davor): Hof, Vertrag, Hunger, Krönung – je eines aus Antike, Mittelalter, Orient, Ostasien | `sc_*`, `pb_ev_*`; Ebenentrennung: zu prüfen, ob eine Tiefenschätzung in der Cloud läuft, sonst einfache Fahrt |
| 34–50 s | Schlacht: Aufmarsch aus der Höhe (ganze Linie), Reiter von der Seite in voller Breite, ein Aufprall in Halbtotale, Mauer nur aus der Ferne mit Rauch. Match-Cut nur **einmal** je Motiv (Antike → 1800) | `szenen.js`: vorhandene Szenen `p_*`, `r_*`, `salve`, neue Kameras; `fov` 12–18, Kamerahöhe 8–30 m, `a` (Unschärfe) auf 0–0,2 |
| 50–60 s | Schwarz, Tafel „Zweitausend Jahre.“, Logo, ein Satz | vorhanden |
- **Ein Sprecher, höchstens 4 Sätze:** eine Referenzaufnahme (10–15 s), alle Sätze in **einem** Lauf davon geklont (so wie `klon_ab.py`), Auswahl nach Stimmähnlichkeit (Einbettung, schon in `sprecher_wahl.py`). Vorschlag Text: „Am Anfang ist es nur eine Stadt.“ / „Dann wächst sie. Und sie macht sich Feinde.“ / „Zweitausend Jahre.“ / „Was daraus wird, bestimmst du.“ (endet betont auf „du“ → kein gezogenes Wort). Zusätzlich automatisch prüfen: Dauer des letzten Wortes aus Whisper-Wortzeiten ≤ 0,6 s.
- **Kosten:** Wiederverwendbar sind `regie.js`, `render.js`, `schnitt.py`, `ton.py`, `zeit.py`, Musik, Geräusche. Neu: etwa 10 Kameraeinstellungen, 4 Bildfahrten, Karten-/Stadtaufnahme, 4 Sprechersätze. Token sparen: Aufnahme der Spielszenen **auf dem PC mit echter Grafik** (`PW_GPU=1`, `render.js`) statt Software-Rendering in der Cloud; in der Cloud nur schneiden; je Durchgang **ein** Kontaktbogen statt Einzelbilder; kein Video ansehen. Umfang: ein Chat Drehbuch + Szenen, ein Chat Schnitt + Ton; PC geschätzt 1–2 h Aufnahme. Ob `render.js` auf dem PC ohne Anpassung läuft: nicht geprüft.

---

## 3) Gemalte Bilder

Bestand [Code/Dateien]: 1757 Bilder in 47 JSON-Paketen (80 MB), dazu 8 Einzelbilder. Formate 960×508 (pb_ev), 1024×585 (pk_sys/neu/p2/schlacht/vg), 1280×731 (pk_reich/asien/amerika), 1376×768 (pb_sc), Porträts 480×640, Kleinbilder 192².

### Neu malen (nach Wichtigkeit). Fertige Beschreibungen
Format wie `dev/pc/26_items.json` (`f`, `p`, `r`, `g`, `seed`), je 2 Fassungen (`_a`, `_b`). An jede Beschreibung den Stilsatz hängen. **Vorschlag neuer Stilsatz** (heller, weniger Rot, mehr Figuren, näher am pb-Stil):
`STIL2 = "Oil painting in the style of a 19th-century academic history painting, fine detailed brushwork, bright natural daylight, clear readable faces, wide view with many figures, muted earthy palette with ochre, white, deep blue and green accents, no red banners, no crowns with points, no text, no lettering, no signature, no black bars, no modern objects. Wide cinematic 16:9 landscape format."`

**A. Familie und Hof in der Antike (fehlt ganz; Moritz' Punkt).** Neue Schlüssel `fam_<x>_a1` (11 Stück); IMGLIB je `fam_*` um `'a1'` ergänzen. Nicht nur Rom: Motive wechseln zwischen hellenistisch, persisch, karthagisch, keltisch, Han.
| Datei | Beschreibung (englisch, + STIL2) |
|---|---|
| fam_enkel_a1 | A Hellenistic royal family around 250 BC presenting a newborn grandchild in a sunlit palace courtyard with painted columns, old king in a simple white diadem ribbon and himation holding the swaddled baby, mother in a draped chiton, nurse, courtiers and a household altar with incense |
| fam_exil_a1 | A banished Carthaginian nobleman around 250 BC leaving the harbour gate of a Punic city at dawn, plain travelling cloak, one servant with a mule, relatives watching silently from the gate, merchant ships with painted eyes in the harbour |
| fam_fremdheirat_a1 | A foreign bride arriving at an Achaemenid-style Persian court around 300 BC, veiled princess stepping from a curtained wagon, attendants with gift chests, nobles in long sleeved robes and soft caps on a columned terrace |
| fam_geisel_a1 | A young Celtic chieftain's son handed over as hostage to Roman officers at a river ford around 200 BC, boy in a checked wool cloak and torc, father with long moustache, legionaries with oval shields waiting, grey morning light |
| fam_lehen_a1 | A Hellenistic king granting a city to his younger son, the youth kneeling to receive a signet ring, map scroll and city model on a table, officers in muscle cuirasses and Macedonian cavalry cloaks, marble hall open to the sea |
| fam_onkelmacht_a1 | A child king of ancient Egypt under the Ptolemies sitting small on a large throne, a powerful uncle in Greek dress standing behind with a hand on the throne, priests with shaved heads and courtiers bowing, painted lotus columns |
| fam_personalunion_a1 | Two ancient kingdoms united by inheritance, a queen in a diadem ribbon receiving the standards of two peoples in a Hellenistic palace hall, envoys of both lands in different dress laying down sceptres, no crowns with points |
| fam_regentschaft_a1 | A queen mother ruling as regent in a Han dynasty Chinese palace around 180 BC, seated behind a low table in layered silk robes, the boy emperor beside her, ministers in black caps kneeling with bamboo slip documents, lacquered pillars |
| fam_tochterhilfe_a1 | A married daughter in a Greek-Bactrian or Indian Mauryan court sending help to her father, noblewoman dictating to a scribe with palm leaf and stylus, messenger waiting with a horse in the courtyard, soldiers loading supplies, warm light |
| fam_verlobung_a1 | An ancient betrothal in a Roman-Italic atrium around 280 BC, two fathers clasping right hands over a small household altar, the girl receiving an iron ring, mothers and siblings watching, wax ancestor masks in a cupboard, daylight from the roof opening |
| fam_zwist_a1 | Two brothers of a Hellenistic royal house quarrelling at a banquet, reclining couches, one has leapt up and overturned a bronze cup, mother between them, guests in himations frozen, oil lamps and wall paintings |

**B. Antike-Varianten mit falscher Zeit ersetzen** (gleiche Schlüssel, altes Bild überschreiben).
| Datei | Beschreibung (+ STIL2) |
|---|---|
| ev_thron_a1 | An empty throne in an ancient Mediterranean palace hall around 250 BC, rival claimants in tunics and cloaks arguing over a will on a low stone table, guards with round shields at painted columns, open doorway to a courtyard, no glass windows, no baroque furniture |
| ev_ring_a1 | An ancient siege ring around a fortified hill town around 200 BC, soldiers in linen and bronze armour digging ditches and raising a wooden palisade with towers, the town with flat roofs and mudbrick walls on the hill, no church, no medieval armour |
| ev_gelehrte_a1 | Scholars in an ancient library hall like Alexandria, papyrus scrolls in wall niches, men and one woman in Greek dress reading and measuring with a bronze instrument, open colonnade with daylight, no books with spines, no glass windows, no timber framing |
| ev_unrest_a1 | Night unrest in an ancient Mediterranean town around 250 BC, crowd with torches before a columned magistrate building, a line of soldiers with large shields, flat-roofed whitewashed houses, no tiled farmhouses |
| ev_conq_a1 | A victorious ancient general riding through the opened gate of a captured mudbrick city at sunset, soldiers with bronze helmets lining the way, defeated townspeople watching, plain cloth standards with animal emblems, no crosses |
| ruler_new_a1 | Acclamation of a new ruler in antiquity, soldiers raising a young king on a large shield before the army, white diadem ribbon tied around his head, spears and cloth standards in ochre and blue, Hellenistic armour, bright sky |
| ruler_death_a1 | Funeral of an ancient king, the body on a bier carried to a tall wooden pyre outside the city walls, mourners with covered heads, soldiers with reversed spears, incense smoke, Mediterranean evening light |
| crisis_a1 | An ancient realm in crisis, refugees with carts leaving burning farms, a walled Mediterranean city with temples in the distance, horsemen raiding on the plain, no domes, no church towers |
| dip_krieg_a1 | An ancient herald throwing a spear into enemy ground before a mudbrick city gate as declaration of war, envoys in cloaks behind him, defenders watching from the wall, full frame without borders |
| dip_tribut_a1 | Tribute bearers before an ancient Near Eastern king on a simple high-backed throne on a stone terrace, delegations in different dress bringing gold vessels, cloth and animals, guards with spears, relief-carved walls |
| dip_buendnis_a1 | Two ancient rulers sealing an alliance with an oath over a sacrificed animal before a small temple, both bareheaded with diadem ribbons, officers of two different peoples behind them, no signature |
| hunger_a1 | Famine in an ancient city, a magistrate in a tunic handing out grain from clay storage jars at a granary door, thin townspeople with bowls, mudbrick walls, harsh noon light, no monks |
| war_triumph_a1 | A victorious ancient general on horseback raising a laurel wreath before cheering troops, laurel on his bare head, standards with cloth pennants in ochre and white, no crown |
| ev_statthalterkrone_a1 | A provincial governor in antiquity proclaiming himself king, tying a white diadem ribbon around his own head in a columned hall, startled officials, soldiers striking shields in approval, no medieval crown, no ermine |
| ev_gegenkoenig_a1 | A rival king acclaimed by rebellious nobles in an ancient provincial hall, a purple cloak laid on his shoulders, officers swearing with raised hands, cloth standards, no pointed crown |

**C. Fehlerbilder** (überschreiben).
| Datei | Fehler [Bild] | Beschreibung (+ STIL2) |
|---|---|---|
| battle_win_steppe_m1 | Flugzeug am Himmel | Victorious medieval steppe horsemen around 1250 cheering on the grassland, lamellar armour, fur-trimmed caps, composite bows raised, horsetail standards, empty sky with clouds only |
| dip_krieg_n1 | Uniformen 20. Jh. | A declaration of war read aloud in a baroque audience room around 1700, ambassador in long coat, wig and tricorne handing a sealed letter to a minister, officers in justaucorps coats, tall window |
| mil_samurai_x1 | chin. Tor, Kreuzschilde | Samurai retainers mustering before a Japanese castle gate around 1580, lacquered lamellar armour, sashimono back banners with simple round mon crests in black and white, long spears, no shields, curved tiled roofs and white plaster walls |
| battle_win_china_a1 | moderne Helme, rote Sternfahnen | Victorious Han dynasty infantry around 100 BC raising crossbows and halberds, lamellar armour and cloth caps, plain triangular pennants in black and yellow, loess hills behind |
| mil_legion_x1 | griech. Rundschilde | Roman legion of the middle Republic around 200 BC on the march, large oval scutum shields, Montefortino helmets with horsehair, pila on the shoulder, mail shirts, standard bearer with wolf-skin |
| hs_judaea_x1 | Felsendom, moderne Kleidung | Ancient Jerusalem around 100 BC seen from the Mount of Olives, the Second Temple on its platform, pilgrims in tunics and mantles on the road, no domes, no minarets |
| hs_latium_x1 | Petersdom, Mann mit Hut | Ancient Rome of the Republic seen from a hill, temples with terracotta roofs on the Capitoline, the Tiber and wooden bridge, citizens in togas on the road, umbrella pines, no domes |
| ev_predigt_x1 | moderne Kleidung | A preacher speaking to a crowd in a late medieval market square around 1400, friar in a plain habit on a wooden platform, townspeople in hoods and caps, timber houses, no modern clothing |
| game_win_x1 | Balken, 19. Jh. | Triumph of an empire across the ages, a great procession entering a capital with monuments of many eras, banners of many peoples, crowd in historical dress, golden light, full frame without borders |
| ruler_new_n1 | wirkt wie Mittelalter | Coronation of an early modern monarch around 1700 in a baroque cathedral, king in ermine mantle and full wig, bishops, courtiers in silk coats and court dresses, tall candles |
| av_ev_rat_x1 | Plains-Hauben im Langhaus | A council of Haudenosaunee sachems inside a bark longhouse around 1500, men with roached hair and single feathers, deerskin and trade cloth, wampum belts held up by the speaker, central fire, women elders seated at the side |
| av_ruler_tikal_x1 | Leopard, Plains-Federn | Portrait of a Classic Maya king of Tikal around 700 AD, tall headdress of green quetzal feathers and jade mask, jade ear flares and pectoral, jaguar pelt cape, stucco temple wall behind. Vertical portrait 3:4 format |
| vm_indigen_x1 | Federhaube als Sammelbild | Portrait of a Mississippian envoy from Cahokia around 1100 AD, copper ear spools, shell gorget, hair in a beaded forelock, woven mantle, earthen mound behind. Vertical portrait 3:4 format |
| vk_e1_taufe_x1 | Fantasiekronen | Baptism of the Viking leader Guthrum in a river in 878, bare-headed Dane in a white linen robe standing in the water, King Alfred as godfather in a plain cloak with a simple gold circlet, bishop with staff, warriors of both sides on the bank |

**D. Fehlende Motive.**
| Datei | Beschreibung (+ STIL2) |
|---|---|
| start_6 | Han dynasty frontier around 100 BC, a column of crossbowmen and chariots along a rammed-earth wall with beacon towers, loess hills, morning haze |
| start_7 | A trans-Saharan gold caravan arriving at a mud-brick city of Mali around 1320, camels, horsemen in quilted armour, a great mosque with wooden beams |
| start_8 | Tenochtitlan around 1500 seen from a causeway, canoes on the lake, twin temple pyramid, warriors in feather suits and porters crossing |
| start_9 | An Abbasid army leaving the round city of Baghdad around 800, black banners, lancers and camel train, palm groves by the Tigris |
| hof_szene_a1…a4 (neu, falls gewünscht) | Everyday court scenes in antiquity: (1) a Persian satrap hearing petitioners in a garden pavilion; (2) a Carthaginian council of elders in a hall above the harbour; (3) a Celtic chieftain's feast hall with bards and hounds; (4) a Mauryan court with ministers and an elephant in the courtyard |
Dazu als zweite Stufe: Antike-Varianten der Allgemeinereignisse für Ostasien/Indien (`ev_heirat`, `ev_thron`, `ev_erbstreit`, `ev_gelehrte`, `ev_haendler`, `ev_krank` je `_a2` Han/Maurya). Dafür muss der Hauptchat entscheiden, ob Varianten nach Kultur statt per Zufall gewählt werden (bei `battle_win_<kultur>_a1` gibt es das Muster schon).

### Ohne PC behebbar (Cloud, Aufwand S)
- Schwarze Balken wegschneiden [Mess]: `dip_krieg_a1` (31+35 px), `game_win_x1` (44+46), `de_ev_hoftag_x1` (37+38), `ev_bann_x1` (49+49), `mil_sahel_x1` (69+69), `vg_liao_2_x1` (20+20), `oa_cn_ev_himmelsopfer_x1` (16+18), `ev_ueberfall_m3` (unten 11), `av_tikal_x1` (oben 24).
- Schein-Signaturen in der Ecke [Bild] wegschneiden/übermalen: `dip_buendnis_a1`, `dip_handel_a1`, `dip_frieden_a1`, `ruler_new_n1`, `vm_germanisch_x1`. Mit einem Skript alle Ecken prüfen: nicht gemacht.
- Stile annähern: FLUX-Pakete leicht aufhellen (Schatten anheben, Sättigung Rot senken) per Stapelskript. Wirkung nur am Bild beurteilbar; erst an 10 Bildern proben.
- `wi_boerse_x1` (pk_reich) ist ein Modellbild auf dunklem Grund, kein Gemälde [Bild]; wo es erscheint: nicht geprüft.

### Sonst gesehen
- Gut und stimmig: `pb_kampf`, `pb_sc` (Hannibal, Kleopatra, Mansa Musa, USA), Startbilder, `hist_cannae_x1`, `hist_olympia_a1`, `ev_triumph_a1`, `war_frieden_a1`, `hb_ev_timkat_x1`, `oa_jp_ev_sekigahara_x1`, die Berater-Kleinbilder `pk_hof`.
- Wiederholung: FLUX-Schlachtbilder `pk_schlacht` (54) folgen einem Muster: Rückenansicht jubelnder Männer, rote Fahne, leere Ebene. Bei Gelegenheit je Kultur ein zweites Motiv mit anderem Aufbau.
- Hände/Gesichter: in der Verkleinerung keine groben Fehler gesehen; nicht jedes Bild in voller Größe geprüft.

---

## 4) Ton

### Messwerte [Mess]
| Bereich | Dateien | Format | Dauer | Pegel (aktiv, RMS) | Auffälligkeiten |
|---|---|---|---|---|---|
| Kampagnenmusik `audio/m_*.json` | 22 Stücke + `st_rom` (identische Kopie von `rom_ant`, für Städte Roms) | mp3 32 kHz mono 64 kbit/s | je 83,8 s | −21,4 bis −24,3 dB | `afrika`: 7,7 s Stille am Ende; `gri_ant` 2 dB, `eu_nap` 1,6 dB leiser; Anfang 0,3–1,4 s, Ende 0,7–2,5 s Stille/Ausblendung → Pause in jeder Schleife |
| Erzähler/Rat `audio/x_*.json` | 715 Clips, 3,6 h, 69 MB | mp3 24 kHz mono 40–64 kbit/s | Rat Median 6,4 s; Kapitel 21 s; Auftakte 40–66 s | −16,4 bis −17,4 dB (Rat bis −19,7) | Spitzen bis −0,0 dBFS; Anfang sauber (≤ 0,1 s), Ende einheitlich 0,6 s |
| Schlachtmusik `proto/ton/m_*` | 24 | mp3 32 kHz mono 96 kbit/s | je 101,7 s | −18 bis −21 dB | nur Antike + allgemein |
| Schlachtgeräusche `proto/ton/s_*` | 182 in 62 Arten | 44,1 kHz mono; **13 Arten nur 16 kHz** | 0,3–10,5 s | −11 bis −31 dB | 16 kHz (dumpf): alle Elefanten, `flucht`, `fluss`, `regen`, `sumpf`, `wald`, `wiese`, `wueste`, `schleuder`, `wurf`; Teppiche nur 9–10 s lang; leichtes Übersteuern in `koerperfall`, `aechz`, `wurf` (0,01–0,04 % der Abtastwerte) |
| Trailer | 1 | AAC 48 kHz stereo | 76,6 s | −15,2 LUFS, −0,9 dBTP | in Ordnung |
| Instrumente `snd/g_*.json` | 29 Instrumente | (Tonproben für die errechnete Ersatzmusik) | – | – | nicht gemessen |

- Clips mit Loch im Satz (> 1,2 s): `atahualpa_k2` 3,2 · `vgas_tang_2_intro` 4,0 · `stE0b_seleukiden_0_k2` 3,4 · `vgas_ming_3_intro` 3,2 · `mansa_intro` 2,6 · `stE0b_aksum_0_intro` 2,3 · `wikinger_kino4b` 2,2 · `vgas_shogunat_3_k2` 1,7 · `augustus_intro` 1,6 · `stE0a_epirus_0_intro` 1,6 · `haudenosaunee_k7` 1,6 · `saladin_k2` 1,5 · `napoleon_k3` 1,3 · `stE0a_arverner_0_intro` 1,3 · `stE2_zagwe_2_intro` 1,3 · `vgas_goryeo_2_k2` 1,3 · `rat_kanzler_warn_bankrott_01` 1,2 · `rat_diplomat_warn_bund_01` 1,2. Ob das gewollte Pausen oder Aussetzer sind: nur durch Anhören oder Whisper zu klären.
- Zu leise im Rat: `rat_marschall_erobert_01` (−19,7), `rat_statthalter_ja_01` (−19,1, dazu 1,9 s Stille am Ende), `rat_diplomat_frieden_01`, `rat_diplomat_ja_01`, `rat_diplomat_nein_01`. Zu lang: `rat_marschall_ruestung_pulver_01` (11,5 s).

### Was fehlt
- **Startmenü und Menüs:** eigenes Titelthema gibt es nicht; es läuft das Kartenstück oder die errechnete Musik [Code: `setTheme('map')`, kein Menüthema gefunden]. Ob das Startmenü vor der ersten Berührung still ist: nicht im Browser geprüft.
- **Kurze Signale als Aufnahme:** Epochenwechsel, Kriegserklärung, Friedensschluss, Herrschertod, Stadt gefallen, Aufstand, Forschung fertig. Bisher nur errechnete Klänge (`horn`, `win`, `tech` …) und ein echter Siegklang (`s_sieg_kurz_1.mp3`).
- **Musik:** Spätantike/Völkerwanderung; antiker Orient/Persien/Ägypten; Karthago; Ostasien und Indien je Antike/Mittelalter/Neuzeit; Titelthema; ruhige Zweitstücke (jedes Volk hört 84 s in Dauerschleife).
- **Schlacht:** Stimmen (0 von 326), Musik Mittelalter/Neuzeit/Orient/Asien, Wetter- und Landschaftsteppiche in 44 kHz, längere Teppiche (30 s).
- **Sprecher:** `audio/x_hannibal_kino.json` (Auftrag 43, 7 Stücke).

---

## 5) Sprecher neu – Plan

### Bestand: alle Zeilen mit Fundstelle
Vollständige Liste je Schlüssel: `/tmp/rv_medien_zeilen.tsv` (715 Zeilen). Texte stehen im Code, die Schlüssel werden zusammengesetzt:
| Gruppe | Clips | Dauer | Schlüssel | Text im Code (`dev/imperium.html`) |
|---|---|---|---|---|
| Szenario Auftakt | 33 | 28,9 min | `<id>_intro` | `SCEN`/Geschichten: Felder `vo` bzw. `txt` des Kapitels + ersten Schritts; Aufruf Zeile ~18587 |
| Szenario Kapitel | 248 | 87,8 min | `<id>_k<N>` | Schritte der Geschichten (`vo`/`txt`), `stVk` Zeile ~27976 |
| Szenario Ende | 33 | 10,1 min | `<id>_ende` | Feld `vo`/`txt` des Endes, Zeile ~18583 |
| Volksgeschichten je Epoche | 84 | 29,0 min | `stE<e><a/b>_<volk>_<e>_intro/k2/k3/ende` | `STORY[pid][e]`, `stPack` |
| Volksgeschichten Welt | 112 | 27,9 min | `vgas_/vgam_/vgeu_…` | wie oben |
| Endlos-Kapitel | 5 | 1,0 min | `gen_intro_kern/mauern`, `gen_k2/k3`, `gen_ende` | `stGeneric`, `genVk` Zeile ~18467 |
| Chronik | 24 | 9,6 min | `chronik_<id>` | `CHRON_TXT` Zeile ~31782 |
| Kino Wikinger | 9 | 6,3 min | `wikinger_kino1…6`, `4a/4b`, `landnahme`, `wedmore` | `VK_KINO`; Texte auch in `dev/pc/29_vk_kino_tts.json` |
| Kino Hannibal (fehlt) | 7 | ~4,5 min geschätzt | `hannibal_kino*` | `dev/pc/43_hannibal_kino_tts.json` |
| Rat | 167 | 17,3 min | `rat_<rolle>_<anlass>_<nn>`: kanzler 40, statthalter 48, marschall 30, diplomat 23, gelehrter 20, gov 6 | `RATV`, `ratVoBase`, `ratVoiceOpen` Zeile ~21286–21301; Auftragsdateien u. a. `dev/pc/27_tts.json` |
| Schlacht (geplant, nicht erzeugt) | 326 | – | `v_adj_*` 62, `v_rede_*` 14, `v_<sprache>_*` 250 | `dev/pc/schlacht_stimmen.json` |
| Trailer | 4–7 | < 20 s | `t1…t7` | `dev/proto/film/trailer/zeit.py` (Zweig film) |
Im Code gibt es 189 `vo`- und 541 `txt`-Felder. Ein Skript, das Schlüssel und Text sicher zusammenführt, gibt es nicht; **das ist die erste Aufgabe** (Hauptchat, Cloud): `dev/tools/sprecher_liste.js` → `zeilen.json` `{id, rolle, text, quelle}`. Ohne diese Liste kein Neulauf.

### Rollen
| Rolle | Umfang | Stimmcharakter | Referenz |
|---|---|---|---|
| **Erzähler** (einer für alles: Geschichten, Chronik, Kino, Trailer) | ~550 Clips | Mann um 50, tief, ruhig, nah am Mikrofon, erzählt wie am Feuer, nicht vorlesend; Pausen statt Betonung | `dev/pc/stimmref/erzaehler.mp3` oder neue Referenz aus dem Trailer-Entwurf, den Moritz wählt. **Eine** Datei, nie wechseln |
| Kanzler | 40 | trocken, genau, älter | `stimmref/kanzler.mp3` |
| Marschall | 30 | rau, knapp, laut gedacht | `stimmref/marschall.mp3` |
| Diplomat | 23 | glatt, leise, höflich | `stimmref/diplomat.mp3` |
| Gelehrter | 20 | hell, schnell, begeistert | `stimmref/gelehrter.mp3` |
| Statthalter (+ gov) | 54 | bodenständig, meldet | `stimmref/statthalter.mp3` |
| Adjutant (Schlacht) | 62 + 14 Reden | jung, atemlos, ruft gegen Lärm | neu |
| **Herolde je Kulturraum: nicht empfohlen** als eigene Stimmen für alle Zeilen (vervielfacht alles ×7, Akzent-Deutsch wird schnell peinlich). Stattdessen: Truppenrufe der Schlacht in Originalsprache nur als Chor im Hintergrund (Geräusch, nicht Sprecher) und erst nach einer Probe |
Erzählerin (Frauenstimme) für Geschichten mit weiblicher Hauptfigur (Kleopatra) wäre eine billige Abwechslung: Entscheidung Moritz.

### Textrichtlinie
- Ein Gedanke je Satz. Höchstens 14 Wörter, höchstens ein Komma. Keine Klammern, keine Doppelpunkte, keine Einschübe.
- Gegenwart. Verb früh. Hauptwort am Satzende, betont und kurz („… bestimmst du.“ statt „… deine eigene Geschichte.“).
- Jahreszahlen nicht sprechen („siebenhundertdreiundneunzig“ ist ein XTTS-Risiko): Jahr als Schrift ins Bild, gesprochen „in jenem Frühjahr“.
- Höchstens ein fremder Name je Satz; Ausspracheliste führen (Tlacaelel, Huitzilopochtli, Guthrum …) und im Auftrag lautnah schreiben.
- Längen: Rat ≤ 12 Wörter (≤ 5 s). Kapitel ≤ 30 Wörter (≤ 14 s). Auftakt ≤ 45 Wörter (≤ 20 s) **oder** als Kino in 4–5 Bildern mit je 2 Sätzen.
- „Film statt Hörbuch“: Auftakte in Bildfolgen zerlegen (`playCine` kann das), Musik darunter, 0,8 s Luft zwischen den Sätzen, erster Satz erst 1 s nach dem Bild.
- Vorhandene Texte: 14 Sätze über 25 Wörter kürzen (z. B. Tlacaelel-Satz 33 Wörter, Tempel-Satz 29, Livius-Satz 26; Skript findet sie).

### Pipeline auf dem PC
1. `zeilen.json` aus dem Code (Cloud). Aufteilen in Aufträge je Rolle, `tts.json` wie bisher (`{"paket","saetze":[{"id","text"}]}`), Rolle → Referenzdatei.
2. **Hörprobe zuerst** (20 Zeilen: 8 Erzähler, 2 je Ratsrolle, 2 Kino): dieselben Zeilen mit XTTS und mit einem zweiten Modell. Moritz hört und wählt. Vorher keinen Großlauf.
3. Großlauf: je Zeile 3 Fassungen mit festen Startwerten.
4. Prüfen mit `tts_pruef.py` (Whisper): Wortähnlichkeit ≥ 0,92, keine Zusatzwörter. Zusätzlich neu einbauen: Sprechtempo 11–17 Zeichen/s, Loch im Satz ≤ 0,9 s, letztes Wort ≤ 0,7 s, Stimmähnlichkeit zur Referenz (Einbettung wie in `sprecher_wahl.py`). Beste Fassung automatisch wählen; Durchfaller neu sprechen (bis 3 Runden).
5. Rest mit `tts_schnitt.py` (schneidet eingefügte Wörter). Achtung laut `auftraege_29_10.md`: `tts_pruef.py` nicht über alte Aufträge laufen lassen, sonst werden Schnitte überschrieben.
6. Schnitt und Pegel (neues kleines Skript): Anfang 0,05 s, Ende 0,25 s, 10 ms Blenden; Lautheit −18 LUFS (Rat −19), **Spitze ≤ −1,5 dBTP**; mp3 mono 64 kbit/s (Kino 80).
7. Packen in `audio/x_*.json`, `OFF_MAN`-Größen und `OFF_VER` anpassen, `smoke.js` + Sprechertest.

### Modelle für RTX 4060 8 GB, nicht kommerziell
| Modell | Stand im Projekt | Urteil |
|---|---|---|
| XTTS v2 (Coqui) | läuft seit Oktober; 24 kHz; Coqui Public Model License (nicht kommerziell erlaubt) | sicher. Schwächen bekannt: erfindet Wörter, zieht Satzenden, dumpf |
| Qwen3-TTS 1.7B (`Base` = Klon von Referenz, `VoiceDesign` = Stimme aus Beschreibung) | für den Trailer **in der Cloud auf dem Prozessor** benutzt (`dev/pc/film/ton/klon_ab.py`, `sprecher.py`); 48-kHz-Dateien im Trailer | läuft hier nachweislich, Deutsch ja. Auf der Grafikkarte des PC: **nicht gelaufen, zu prüfen**. Lizenz laut meiner Erinnerung Apache 2.0, **vor dem Lauf auf der Modellkarte nachsehen** |
| MOSS-TTS „voice acting“ 4.55B (laion) | Skript fertig (`dev/pc/film/stimmen_film.py`, 8 Bit, Regieanweisungen je Satz); laut BACKLOG „auf dem PC noch nicht gelaufen“ | **zu prüfen** (Speicher, Tempo, Qualität). Lizenz laut Skriptkommentar Apache 2.0, nicht von mir geprüft |
| Chatterbox Multilingual (Resemble AI) | nicht im Projekt | **zu prüfen**: nach meinem Wissen MIT, Deutsch enthalten, klein genug für 8 GB; Qualität auf Deutsch unbekannt |
| F5-TTS | nicht im Projekt | **zu prüfen**: Gewichte nicht kommerziell, Deutsch nur über Fremd-Feinabstimmungen |
Empfehlung: Erzähler und Kino mit dem Modell, das die Hörprobe gewinnt (Favorit nach Aktenlage Qwen3-TTS-Klon, weil es hier schon lief und 48 kHz liefert); die 167 kurzen Ratszeilen können bei XTTS bleiben, wenn die Probe keinen klaren Unterschied zeigt.

### Aufwand PC (geschätzt, nichts gemessen; im Verlauf steht keine einzige gemessene Laufzeit)
- Hörprobe 20 Zeilen × 2–3 Modelle: unter 1 h, dazu einmalig Modelle laden/einrichten 1–2 h.
- Vollauf XTTS, 3,6 h Ton × 3 Fassungen + Whisper-Prüfung: etwa eine Nacht (8–10 h).
- Qwen3/MOSS: Tempo auf der 4060 unbekannt → erst aus der Hörprobe hochrechnen. Annahme zum Planen: zwei Nächte.
- Schlacht Adjutant + Reden (76 Zeilen × 3): unter 1 h.

---

## 6) Vollständige Defizitliste

| Titel | Bereich | Schwere | Aufwand | PC? | Vorschlag |
|---|---|---|---|---|---|
| Trailer: Nahaufnahmen mit Miniatur-Unschärfe | Film | hoch | M | teils (Aufnahme) | Trailer 5: Höhe, lange Brennweite, keine Unschärfe, Karte + Stadt + Gemälde |
| Trailer zeigt nur Schlacht, 15× gleiches Muster | Film | hoch | M | nein | Aufbau Karte → Stadt → Hof (Gemälde) → Schlacht |
| Trailer: Stimme wechselt je Satz, Schluss gezogen | Film | hoch | S | nein (Cloud lief schon) | eine Referenz, ein Klonlauf, 4 Sätze, Schluss auf „du“; Wortdauer prüfen |
| Neueste Trailer-Fassung nur in /tmp | Film | mittel | S | nein | sichern (nicht ins öffentliche Repo, wenn zu groß: 35 MB) |
| Hannibal-Kino ohne Sprecher | Film/Ton | mittel | S | ja | Auftrag 43 laufen lassen |
| Familienbilder Antike fehlen (11) | Bild | hoch | M | ja | Liste A |
| 15 Antike-Bilder mit Mittelalter/Barock | Bild | hoch | M | ja | Liste B |
| 14 Fehlerbilder (Flugzeug, 20. Jh., falsche Kultur) | Bild | hoch | M | ja | Liste C |
| Stilbruch pb_* gegen pk_*/in_* | Bild | mittel | M | teils | neuer Stilsatz STIL2; alte FLUX-Bilder aufhellen (Cloud) |
| Schwarze Balken in 9 Bildern | Bild | mittel | S | nein | zuschneiden |
| Schein-Signaturen (mind. 5) | Bild | niedrig | S | nein | Ecken prüfen, zuschneiden |
| Startbilder nur Europa | Bild | mittel | S | ja | start_6–9 |
| Allgemeinereignisse Antike nur griechisch-römisch | Bild | mittel | L | ja | Kulturvarianten `_a2` + Auswahl nach Kultur (Code) |
| Indigene als Federhauben-Klischee | Bild | mittel | S | ja | 3 Bilder Liste C |
| Zu viel Rot in FLUX-Bildern | Bild | niedrig | S | ja (künftig) | Fahnenfarben im Auftrag nennen, „no red banners“ |
| `pk_schlacht`: 54 Bilder, ein Bildaufbau | Bild | niedrig | M | ja | je Kultur ein zweites Motiv |
| Fotoähnliche Gesichter in `in_*` | Bild | niedrig | M | ja | bei Gelegenheit mit STIL2 |
| Sprecher: Auftakte 40–66 s | Ton/Text | hoch | M | ja | kürzen oder als Kino in Bildern |
| Sprecher 24 kHz, Spitzen bei 0 dBFS | Ton | mittel | M | ja | Neulauf, −18 LUFS, −1,5 dBTP |
| 18 Clips mit Loch im Satz | Ton | mittel | S | ja (Whisper) | prüfen, schneiden oder neu |
| 7 Ratsclips zu leise, 1 zu lang | Ton | niedrig | S | nein (Pegel) | angleichen; Text kürzen |
| Keine Liste Schlüssel → Text | Ton | hoch | M | nein | `sprecher_liste.js` bauen |
| Musik ohne Epochen außerhalb Europas | Ton | hoch | M | ja | 16 neue Stücke (Liste unten) |
| `afrika`: 7,7 s Stille in der Schleife | Ton | mittel | S | nein | Ende abschneiden, neu packen |
| Musik mono 32 kHz, 84 s Dauerschleife | Ton | mittel | M | ja | neue Stücke stereo (`musicgen-stereo-*` lief im Trailer), je Raum 2 Stücke |
| Kein Titelthema, Menüs ohne eigene Musik | Ton | mittel | S | ja | 1 Titelstück + ruhige Fassung |
| Bedienklänge errechnet | Ton | mittel | M | nein | 12–16 echte Kurzklänge aus freien Aufnahmen (wie Trailer) |
| Keine aufgenommenen Signale für große Ereignisse | Ton | mittel | S | nein/ja | 8 Signale aus freien Aufnahmen oder AudioGen |
| Schlacht: 0 von 326 Stimmen | Ton | hoch | M | ja | zuerst Adjutant + Reden (76), dann anschließen |
| Schlachtmusik nur Antike | Ton | hoch | M | ja | 10 Stücke Mittelalter/Neuzeit/Orient/Asien |
| 13 Geräuscharten nur 16 kHz | Ton | mittel | S | nein/ja | aus freien 44-kHz-Aufnahmen neu bauen |
| Teppiche nur 9–10 s | Ton | niedrig | S | nein | 30 s aus freien Aufnahmen |
| Leichtes Übersteuern in 3 Geräuscharten | Ton | niedrig | S | nein | 1 dB absenken |

---

## 7) Fertige Auftragsliste für den PC (sortiert; der Hauptchat gießt sie in `_neu\<job>`)

**Nacht 1 – Bilder (FLUX, `items.json`), 44 Motive × 2 Fassungen = 88 Bilder** (geschätzt eine Nacht; Vergleich: Auftrag 34 mit 130 Bildern lief über Nacht)
1. `50_familie_antike`: Liste A, 11 Motive, `g:"Familie"`, 16:9.
2. `51_antike_ersatz`: Liste B, 15 Motive.
3. `52_fehlerbilder`: Liste C, 14 Motive (2 davon Porträt 3:4).
4. `53_startbilder`: Liste D, 4 Motive (16:9, 1280×720).
Danach Kontaktbogen je Auftrag, Auswahl durch Moritz, Einbau in `pk_sys`/`pk_reich`/`pb_ev_a` usw., `OFF_MAN`/`OFF_VER`.

**Abend 2 – Sprecher-Hörprobe (vor allem anderen Sprecherlauf)**
5. `54_hoerprobe`: 20 Zeilen (8 Erzähler aus `caesar_intro` gekürzt, `wikinger_kino1` erster Absatz, je 2 Ratszeilen, 2 Trailer-Sätze) × XTTS / Qwen3-TTS-Klon / MOSS, je mit `stimmref`. Ergebnis: Ordner mit mp3 zum Durchhören + Whisper-Bericht + Laufzeit je Modell (damit es endlich eine gemessene Zahl gibt).
6. `43_hannibal_kino` (liegt bereit, 7 Stücke) mit dem Sieger der Probe.
7. Trailer: 4 Sätze, eine Referenz, 6 Fassungen je Satz.

**Nacht 3–4 – Sprecher Vollauf** (erst nach Probe und nach `zeilen.json` mit gekürzten Texten)
8. `55_erzaehler`: Szenarien, Volksgeschichten, Chronik, Endlos, Kino (~550 Clips), 3 Fassungen, Prüfung, Pegel.
9. `56_rat`: 167 Zeilen, 5 Rollen.
10. `57_schlacht_adjutant`: 62 + 14 Zeilen aus `schlacht_stimmen.json` (nur `lang:"de"`, Adjutant und Reden).

**Nacht 5 – Musik (MusicGen, möglichst Stereo-Modell; je Stück 2 Fassungen, 90–120 s, „no vocals“)**
11. Kampagne, 16 Stücke: `titel` (ruhiges großes Thema, tiefe Streicher, eine Solostimme Horn); `spaetantike` (düster, tiefe Hörner, ferne Chöre); `orient_ant` (Leier, Rahmentrommel, Doppelrohrflöte); `persien_ant`; `aegypten_ant` (Harfe, Sistrum); `karthago_ant`; `china_ant` (Guqin, Steinglocken), `china_ma` (Pipa, Dizi), `china_nz`; `indien_ant`, `indien_nz` (Sitar, Tabla, Mogulhof); `japan_nz` (Shamisen, Shakuhachi); `steppe_ma` (Pferdekopfgeige, Kehlgesang ohne Text → als Instrument beschreiben); `afrika_ma` (Kora, Balafon); `meso_ma`; `nord_ma` (Leier, Hörner, Wikingerzeit).
12. Schlacht, 10 Stücke nach dem Muster von `schlacht_musik.json`: `aufmarsch_ma`, `kampf_ma`, `aufmarsch_orient`, `kampf_orient`, `aufmarsch_nz` (Pfeifen und Trommeln), `kampf_nz`, `kampf_steppe`, `kampf_ostasien`, `hoehepunkt_3`, `niederlage_3`.
Geschätzt 52 Fassungen, wenige Stunden; Laufzeit je Stück mitschreiben.

**Ohne PC (Cloud, je ein kleiner Chat)**
- Balken und Signaturen zuschneiden; `afrika`-Stille kürzen; Ratspegel angleichen.
- `sprecher_liste.js` und Kürzung der 33 Auftakte + 14 Langsätze (Moritz liest gegen).
- Bedienklänge und 8 Ereignissignale aus freien Aufnahmen (Werkzeuge aus `dev/pc/film/ton`: `such.py`, `pool.py`, `bau.py`).
- Trailer 5: Drehbuch und Szenen.

---

## 8) Die fünf Ideen mit dem größten Gewinn
1. **Auftakte als Kino statt als 50-Sekunden-Vorlesung:** vorhandene `in_*`-Bildfolgen (4 je Szenario liegen schon da) mit je zwei kurzen Sätzen, Musik darunter. Gleiches Material, aber „Film“.
2. **Familie und Hof der Antike in einem Auftrag (26 Bilder):** behebt den auffälligsten Zeitfehler der ersten Spielstunden.
3. **Trailer aus Karte, Stadt und Gemälden,** Schlacht nur aus der Höhe: zeigt das ganze Spiel und versteckt die Figurennähe.
4. **Hörprobe mit drei Modellen an 20 Zeilen,** bevor 3,6 Stunden neu gesprochen werden; dabei erstmals Laufzeiten messen.
5. **Echte Kurzklänge für Bedienung und große Ereignisse** aus freien Aufnahmen: ohne PC, bei jedem Antippen hörbar.

## 9) Nicht geprüft
- Kein Ton angehört: Klangqualität, Betonung, Stimmwechsel, ob Musik in der Schleife knackt, Mischung im Spiel.
- Kein Browserlauf: wann welche Musik wirklich spielt, ob Menüs still sind, wie `playCine` aussieht.
- Trailer nur an einem Kontaktbogen (24 Bilder) und 4 Standbildern beurteilt, nicht in Bewegung; Schnittrhythmus aus `zeit.py` gelesen.
- Von 1757 Bildern rund 150 angesehen, meist verkleinert; Hände und Gesichter nicht systematisch. Gebäude-, Technik- und Einheitenkacheln (`pk_fb`, `pk_fk*`, `pk_tk`, `pk_kt`, `bcul*`, `pb_bau`) nur gezählt.
- Lizenzen der TTS-Modelle nicht nachgeschlagen (kein Netz dafür genutzt); Angaben wie gekennzeichnet.
- Ob `render.js` und die Filmwerkzeuge auf dem PC laufen; alle PC-Laufzeiten.
- Städte Roms und Limes: Bilder und Ton nicht geprüft.
- Echtes iPad nicht getestet.
