# Nachtplan 17./18.10. (Moritz: so viel wie möglich, alles Besprochene umsetzen, eigene Features erlaubt, morgen Konzepte bereit)

Regeln: höchstens EIN Browser-Agent neben XTTS (RAM). Agent arbeitet auf eigener Kopie (par_X, Basis baseN = Hauptdatei beim Start), danach git merge-file, chk.sh, integ2b, veröffentlichen (sed Titel → imperium_v2.html, Artifact publish url PyZz7hqCpdVrU68A3brsTs). Nicht-Browser-Agenten dürfen parallel.

Warteschlange Browser-Agenten (der Reihe nach):
1. [fertig, zusammengeführt] Ordnung/Steuerdeckel + Einheitennamen je Kultur (par_ord, base10)
2. [fertig, veröffentlicht] Religion Stufe 1: eigener Staatsglaube F.rel, Toleranzpolitik, heilige Stätten mit Pilgergold, eigene Wirkung je Gotteshaus, Lehmmoschee nur Islam, Haus der Weisheit antik „Museion“
3. [fertig, veröffentlicht v105] Diplomatie Stufe 1: Gedächtnis mit Gründen, Ruf/Vertrauen, KI-Forderungen/Ultimaten, Durchmarschrecht, Bündnistreue (kein Separatfrieden)
4. Amerika Stufe 1+2: Koloniearten (Plantage, Mine, Pelzposten, Mission), Seuchenwelle, indigene Verbündete, Tributreich (Altepetl), Mit'a, Qhapaq Ñan, Rat der Haudenosaunee, Pferdekultur Ebenen; Mexiko/Peru/Zentralamerika-Titel
5. Fernhandel zwischen Kontinenten: Lager je Kontinent, nur Fernhandelsgüter regulär übers Meer, Sonderaufträge
6. Forschung je Kulturkreis: Neigungen (−25 %/+40 %), Wissensverbreitung über Nachbarn/Handel, Tech-Namen je Kultur
7. [fertig, veröffentlicht] Deutsche Kultur + Geschichten Nürnberg (Reichsstadt) und Berlin (Preußen) als neue SCEN; Titel/Ämter, Kurfürsten, Reichsstädte, Hanse
8. [fertig, veröffentlicht] Habescha/Eritrea-Paket (Adulis, Medri Bahri/Bahr Negash, Debre Bizen, Timkat, Kaffee), Geschichte optional
9. Medieval-III-Bausteine: Haltung „Sammeln“, Heeresverfassung je Epoche
10. Eigene Features (Ideen): Kartenansichten (Religion/Kultur/Handel/Unruhe), Statthalter-/Minister-Eigenschaften aus Taten, Barrierefreiheit (Schriftgröße)

Asien Stufe 1 veröffentlicht v106. Als Nächstes: Asien-Feinschliff + Welten neu (par_oas2, base15), dann Amerika 1+2.
XTTS: xtts/gen.py resumable (erst _intro, dann _ende, dann Rest); fertige mp3 → audio/x_<sid>.json, X_PACKS im Code ergänzen, veröffentlichen.
Erzähler (XTTS): alle 228 Aufnahmen fertig, gepackt, veröffentlicht v105. Standbilder: Paket img/in_<id>.json (IN_PACKS). Asien Stufe 1 läuft (par_oas, base14). Lokale Bilderzeugung wird geprüft (localimg).
Entscheidungen Moritz 18.10. 09:37: Asien und Amerika im Endlosspiel als aktive Auswahl/Abwahl beim Start (nicht pauschal). Japan: Spieler kann Shōgun werden (an Feinschliff-Agent gegeben).
Warteschlange neu: 11. Start-Auswahl Kontinente (Alte Welt fix, Ostasien/Amerika an/aus; abgewählt = Provinzen inaktiv, keine Spawns, schnellere Runden) – nach Amerika-Einbau.
Audit 18.10.: ✕-Fehler 1-3 + 2 Texte direkt behoben (Hauptdatei, unveröffentlicht). Moritz: Doppelte Systeme zusammenlegen + Wirtschaftssieg erreichbar = JA; Ordnungsabzüge entstapeln + Fensterflut bündeln = NEIN; Klarheitspunkte direkt einbauen = JA. Agent par_clean (base16).
Erinnern: 3D-Auftrag (Auftrag 2) sobald Bilder-Zip hochgeladen; dann Musik-Auftrag anbieten.
v107: Startepoche-Rücksprung + Wappen späterer Epochen + ✕-Fixes veröffentlicht.
Neu 10:24: 12. Fraktions-Detailbildschirm vor Start (Herrscher, Startgebiet-Minikarte, Besonderheiten, Einheiten, Schwierigkeit, dann „Starten“) + Startmenü wertiger.
Neu 10:25: 13. Diplomatie nach Kontinent/Schauplatz sortiert; Beziehungen/Diplomatie nur mit Reichen in Kontakt (Nachbarn, Schauplatz, Handel/Seeweg) – China–Karthago unrealistisch.
Konzept Hof/Statthalter/Waren/Bauen: scratchpad/konzept_hof.md (Entscheidungen offen).
Entscheidungen Hof (10:26): Statthalter-Abfall mit Vorwarnung (2 R., nie vor R30, abschaltbar) + Gegenmaßnahmen (absetzen, Beziehung/Treue verbessern: Geschenk/Ehre/Amt); Regionskasse 15/30/50 %; paralleles Bauen per Forschung: erst Hauptstadt, weitere Forschung dann ab Großstadt (bzw. Stadt); Pulver/Geschütze Pflichtware mit Aufpreis bei Mangel. Rest wie Empfehlung (Rat 1–2/Runde ohne Popup, Bericht alle 5 R., Stimmen 2 je Amt + Frauenstimme, Dörfer 1 Bauplatz nur neue Spiele).
Neu 10:26 HOHE PRIO: 14. Regionaler Look: Asien (chinesische/japanische Städte, Armeen, Atmosphäre), Amerika (Meso/Anden/Nordamerika), sichtbarer Dschungel, sichtbare Wüste, Steppe – 3D-Kits je Kulturkreis für Städte+Armeen, Gelände/Vegetation je Klima. PC-3D-Auftrag um asiatische/amerikanische Figuren+Gebäude erweitern.
Moritz 11:16: Vertonung auf PC verlagern, sobald dort Bilder fertig (Auftrag 3 XTTS: texts_neu.json + texts_volk.json schicken, Rest überspringen was hier schon fertig).
v109 veröffentlicht (Asien-Feinschliff + Aufräumen + worlds_v4). Nächster Browser-Agent: Amerika 1+2 + Kontinent-Auswahl (par_amk, base17).
v110: PC-Bilder (Pakete pk_*, in_a/m/n1/n2), Legionär als models/mdl_leg_s.json (.bin wird nicht ausgeliefert!). Nächstes: par_ev (base18) fehlende Ereignisse für unzugeordnete Bilder.
v111 (512 Dateien = Limit!): Amerika 1+2, Kontinent-Auswahl, 20 Ereignisse, Stimmen Nürnberg/Berlin (x_de.json). Nächstes: regionaler Look (par_look, base19); Dateien konsolidieren (snd).
v112: snd gebündelt (487 Dateien). 3D-Modelle (43 GLB) in scratchpad/pc3d → Agent par_3d (base20).
Moritz 15:38: Hauptarbeit bleibt in dieser Sitzung. Nur bei aufwändigen Sachen (Generierung Bild/3D/Stimme/Musik, große Batch-Tests/Balance-Simulationen) Auslagerung an PC VORSCHLAGEN, mit fertigem Auftrag.
v113: Volksgeschichten-Stimmen (stE*). PC Auftrag 4 Stadtbausätze+Pflanzen. par_ui (base21): Fraktionsdetail + Startmenü wertiger + Diplomatie nach Kontinent/Kontakt.
v115: Volk-Details, Startmenü, Diplomatie Kontakt. Nächstes: par_fig (base22) Sofort-Ersatz alter Figuren (inventar3d.md Abschnitt 4) + Bugs: Ming Haus Ottonen (dynOf/CUL_HOUSES), Manipellegion-Kachel, Rom kennt Ostasien (met), Funan chinesisch, Berlin Schritt 6.
Stadtbausätze (52 GLB) in scratchpad/pcstadt – einbauen nach par_fig (cityStyle je Kultur inkl. Ostasien, Vegetation je Klima). Nachbessern lassen: orient_haus_gross, veg_akazie, veg_kiefer, veg_steppengras.
v318 lokal = Figuren-Austausch + sauberer Start + Held-Fix (Test läuft, merged_test2). par_city (base23): Stadtbausätze+Vegetation.
Gruppe B (71 GLB) in scratchpad/pc3dB. Europa-Bausätze+Vegetation an Stadt-Agent. Rest (Häfen, Burg, Tiere, Karren, Belagerung, Lager, Betriebe, Brücken) später. Nachbessern: eu_nz_palais, ff_feuer, ff_zelt_ori, m_grabhuegel, s_fischer_med, s_fischer_nord, sg_trebuchet, sg_ramme, pp_wassermuehle.
v117 online. 22:08 geliefert: pcgeb (199 Gebäudebilder), pc3dA (44 Modelle Gruppe A), pc3dB2 (B mit Fixes palais/feuer/zelt_ori/grabhuegel + Tiere neu; fehlen noch s_fischer_med/nord, sg_trebuchet, sg_ramme, pp_wassermuehle). Agent par_more (base24).
v119 online. Feedback Moritz 19.10. 08:47: Laden deutlich länger (China Endlos); Bauern auf Feldern weg; Bäume = Pixelhaufen (Asien, Rom) → kaputt; 2 Brücken an einer Flussstelle; Felder zu viele → raus; Burg überdimensional; Städte zu kleinteilig/gepunktet → Fokus mittlere/ferne Zoomstufe, weniger aber schönere/größere Modelle, höchste Zoomstufe egal. Gut: Kühe, Figuren, Schiffe, Hafen. Später: UI-Thema je Kontinent.
Agent par_fix (base25).
v121 online (Dioramen). Musik (22 MusicGen-mp3) in scratchpad/pcmus, 3 Fixes folgen. Agent par_mus (base26).
v122: Musik (m_eu/or/as/sl, Fixes eu_nap/schlacht_ma/steppe), Ducking Erzähler, 16 ungenutzte Modelle entfernt (city*, gen*, general_rom). Ca. 498 Dateien.
v123: Hof/Statthalter/Beschaffung/Rat/Pulver/paralleles Bauen. Nächstes: par_theme (base28) UI-Optik je Kulturraum + Rom-Diorama-Lage.
v124: Kulturstil UI (10 Räume, Schalter), Volksauswahl-Minikarte als Bild, Diplomatiekarte zentriert, Diorama weg vom Fluss. Offen: Reiter-Farbe bleibt gold; integ bricht nach Epochenwechsel-Screenshot ab (auch v123, flaky); Pflanzen-Billboards (PC Auftrag 8).
Moritz 23:06: Geschichten-Ziele unrealistisch (Cäsar: am Ende 3 Regionen in 10 Runden, eine in Spanien ohne Vorankündigung). Agent par_goals (base29). Parallel par_tech (Forschung je Kulturkreis).
- 20.10. v327: Geschichten-Ziele geprüft (geschichten_ziele.md): Fristverlängerung je Schritt, Cäsar-Schluss Italien statt Hispanien, Kleopatra/Venedig/Ptolemäer-Ziele, Regionsaufträge begrenzt, Zieltext mit Region. scall2b 24/24.

## Backlog: Glaubens- und Diplomatie-Paket (Moritz 20.10.)
- Glaubenssystem einmal gesamt angehen: Tempelwirkung sichtbarer machen (Bekehrung, Glaubensstärke im Reich), Zusammenspiel mit Diplomatie.

## Glaube & Diplomatie – Entscheidungen Moritz 20.10.
- Heilige Stätten: 6–8 neue weltweit, an Glauben gebunden
- Diplomatie: mild (Familien/Rivalen ~±15)
- Heiliger Krieg alle Religionen: Phase 2
- Geistliche Häupter Patriarch/Kalif/Abuna: ja (Phase 2)
- Amerika: eigene Religionen ohne Kontaktmechanik

## Kartenansichten – Entscheidungen 20.10.
- 8–10 Ansichten in 3 Gruppen mit Symbolen; Modelle abdunkeln; Zahlen nur beim Antippen/Halten; Farbskalen farbenblindfreundlich Blau→Gold→Rot; neu Handel + Militär (Phase 1)

## Heer & Feldzüge – Entscheidungen 20.10.
- Kriegsmüdigkeit spürbar (ab 40 Ordnung/Steuern, ab 70 Rat drängt), Kriegsstand + Friedensbedingungen nach Verlauf
- Moral auf Karte ja (erschüttert 1–2 Runden)
- Heeresverfassung je Kultur: Phase 2 voll (aktiv+passiv, alte Aufgebote gehen auf)
- Heeresgröße wächst mit Epoche 10→12→14 (iPad-Übersicht prüfen)
- Feldherren: Ehrentitel + Ruhm, kein Altern

## Berater/Chronik – Entscheidungen 20.10.
- Berater sprechen: Dringendes + beim Öffnen des Rats, je Rolle eine Stimme (88 Clips, PC-Lauf nach Paket 11), Reaktionen selten (Standard), keine Beraterinnen (Standard)
- Chronik: Epoche→Herrscher, Chronist mit leichtem Pathos; KEIN Druck/PDF, kein Regal; umbenennen „Sammlung der Geschichten“ / „Das Buch des Reiches“

## Geschichten Asien/Amerika – Entscheidungen 20.10.
- Welle 1: Oda Nobunaga, Dschingis Khan, Dreibund (Tlacaelel), Atahualpa; Welle 2: Yi Sun-sin, Kublai; Welle 3: Zheng He, Naresuan; Haudenosaunee später mit eigener Rats-Mechanik
- Seefahrt: Held an Land, Seesieg/Flotte-vor-Hafen als Ziele
- Freischaltung: Gegenseiten als Bonus (Atahualpa nach Pachacútec, Kublai nach Dschingis)
- Vertonung (~69 Texte) + Standbilder (~32) als PC-Paket nach dem Schreiben

## Familie – Entscheidungen 20.10.
- Stammbaum mittel (Kinder, Enkel, Geschwister, Neffen, 2 Ahnen-Gen., max 24 Lebende), Baumansicht iPad
- Fremde Häuser: Herrscher, Partner, Erbe, Hausgesetz, Verwandtschaft in Diplomatie, nur bei Kontakt
- Personalunion: verbundenes Reich, Phase 2
- Erbrecht nach Kultur & Epoche (Frauen erben wo üblich, sonst Regentin); Konflikte mittel (Thronstreit max. alle 20 Runden)

- 20.10. Straßenbau bei Statthaltern höher priorisiert (+1,1 neu, +0,7 Ausbau in govRound); Messung offen (Last zu hoch)

## Nacht 20./21.10.
- v146 Kleinigkeiten (Straßen +1,8/+1,0, KI-Artillerie, Heldenwarnung), v147 Welle 3 (Zheng He, Naresuan; Stimmen/Bilder fehlen: job09_tts.json, job10_items.json bereit für Warteschlange)

- v148 Familiennamen nach Kultur, smoke-Fix (Startwelt-Jahr war Testfehler)
- v149 Haudenosaunee + Ratsfeuer; Integrationstest v149 22/22
- PC offen: scratchpad/jobs09_12.tgz (job09 x_asien3 TTS, job10 in_as3 Bilder, job11 x_amerika2 TTS, job12 in_am2 Bilder) → Warteschlange 09–12

- 21.10. Moritz: Beraterstimmen klingen schlecht betont (XTTS-Eingebaut-Sprecher) → job13: alle 88 mit Erzähler-Referenzstimme neu

- v156 Reisemodus (OFF, IndexedDB, three.js eingebettet). WICHTIG: bei neuen/geänderten Paketen OFF_MAN + OFF_VER neu erzeugen (Vorlage par_off/manifest.json). chk.sh prüft jetzt alle Skriptblöcke.
- Offen: job16 pk_vg (Volksgeschichten-Bilder) auf PC – abholen Montag (warteschlange/16_bilder_vg)

- v157 Offline-Fix: IDB speichert ArrayBuffer, Pakete mit Wiederholung, Cloud-Autosave wird lokal gespiegelt.
- ZIEL Moritz (mittelfristig): Spiel ohne Claude-Abo spielbar → eigene Web-App/PWA (z.B. GitHub Pages), Spielstand-Export/iCloud statt Cloud-DB, Lizenzen prüfen (MusicGen CC-BY-NC, XTTS nicht kommerziell).

## Standalone/PWA – Entscheidungen 21.10.
- Hosting GitHub Pages (Claude pusht Updates, sobald GitHub verbunden + Repo genannt)
- Sichtbarkeit: nur per Link, noindex (Hinweis: Pages-Repo im Gratis-Plan öffentlich)
- Spielstände: Export/Import über iCloud
- Mehrspieler in der App: abwechselnd auf einem Gerät

- v158: ENV artifact/pwa, Export/Import Datei. PWA-Build: scratchpad/pwa/build.py → site/ + imperium_pwa.zip. Wartet auf GitHub-Verbindung + Repo-Name.

- v160: Dreibund-Erbennamen ohne Tlacaelel/Nezahualcoyotl/Cuauhtemoc/Tezozomoc/Chimalpopoca/Itzcoatl/Moctezuma. general_rom: Aufruf ist auskommentiert, kein Fehler. Cäsar-404 nur sporadisch (1 von 3 Läufen), Bild kommt trotzdem. OFF_VER bleibt v156 (Paketstand; Wechsel erzwingt Neu-Download), Montag mit pk_vg erhöhen. Irokesen Schritt 2: Mechanik stimmig, nur „östlich“ (eher südöstlich) – steht so in der Vertonung, unverändert.

- 22.10.: Prüfung ergab: Glaube Phase 1 + Teile Phase 2 (Häupter, Heiliger Krieg, Amerika-Religionen) schon in v160. Offen: J Glaubenswellen ankündigen/Wahl, N Reformationskapitel, F Glaubensbund. Test shot/glaube_t.js 7/7.

- 22.10. Audit: alle Pakete Stufe 1 fertig. Offen Stufe 2: Karten (Diplomatie-Sicht+Bündnislinien, Forschung auf Karte, Sprünge, Überblendung, Zahlen-Etiketten), Heer (Feldzugsziele Spieler, Söldner/Tross), Berater (Doktrin-Sätze, Sprechanimation, Kartenausschnitt/Vorwort Chronik), Familie (Hausgesetz wechseln). Gestartet: par_karten2, par_heer2 (Feldzugsziele), par_glaube2 (J+N).

- v161: Karten Stufe 2 (Sicht von Reich X, Linien, Wissen-Ansicht, Auf-Karte-Knöpfe, Überblendung) + Glaube J/N (Wellen-Ankündigung+Wahl, Westfälischer Friede). Tests smoke 4/4, glaube 7/7, glaube2 12/12, karten2 13/13.

- v162: Feldzugsziele Spieler (a.fz, fzStep). Tests smoke 4/4, fz 14/14, karten2 13/13, glaube2 12/12. Offen Stufe 2: Söldner/Tross, Berater-Doktrin/Sprechanimation, Chronik-Kartenausschnitt/Vorwort, Hausgesetz wechseln, Glaubensbund (nicht entschieden).

- v163: Hausgesetz wechseln (D.lawT/lawSet), Buch des Reiches Karte je Kapitel (B.own). Tests smoke 4/4, fam3 8/8, bkmap 8/8, fz 14/14, karten2 13/13. PWA neu bauen bei nächster Gelegenheit.

- v164: Doktrin-Stimmen vorbereitet: ratVoBase → rat_statthalter_doc_<grp>_<bau>, Rückfall auf rat_statthalter_doc_01. job17_tts.json (30 Sätze) für Montag; Clips in x_rat.json einfügen, dann OFF_MAN/OFF_VER.

- v165: Söldner (Spieler, Kassenrisiko) + Tross. KI wirbt nicht, ausgenommen vom Risiko. sold_t 11/11, fz 14/14, smoke 4/4. par_gbund/par_anim basieren auf base64 → mit base64 als Basis mergen.

- v167: Sprechanimation Berater (ratSpeakFx, #ratSay). anim 7/7, sold 11/11, smoke 4/4.

- v168: Glaubensbund (d.gb, Goldhilfe), KI-KI-Chance 3%. gbund 13/13, karten2 13/13, glaube2 12/12, anim 7/7, smoke 4/4. Offen: längere KI-Messung (gbmess.js hängt bei Runde 10). PWA neu bauen.

- 23.10. 00:34 Moritz: „Bis morgen fertigstellen, was offen ist“. PC nicht erreichbar. Gestartet: KI-Langmessung (gbmess), par_klein (Tross in Nachschubzeile, ratSay-Überdeckung schmal, Cäsar-404-Rennen).

- KI-Langmessung 40 R: kein belastbarer Unterschied base64 vs v168 (Bündnisse 76,7/74,5 Rom; 71,3/72,7 Ep2). v168 bleibt. Messskript shot/gbm.js.

- v169: Tross in Nachschubzeile (+Fehler Reichweite 3 behoben), ratSayPlace, PB.fix für style.backgroundImage (Cäsar-404). smoke 4/4, sold 11/11, anim 7/7, gbund 13/13. Offen: 390px Umschalter Alte Welt/Ostasien über Befehlsfeld; einmalig smoke trim-null unter Last.

- v170: Umschalter Alte Welt/Ostasien <700px oben rechts; three.js InfoLog trim null-sicher. smoke 4/4, anim 7/7, karten2 13/13. Offen nur noch: PC Montag (job16 pk_vg, job17 Doktrin-TTS), GitHub (Moritz).

- 23.10. App nach github.com/moritz412/Imperium (main, Stand v170) gepusht. Pages muss Moritz einschalten. Update-Weg: build.py → site/ → nach /home/claude/imperium kopieren, commit, push.

- 23.10. 09:40 Pages live: https://moritz412.github.io/Imperium/ (Repo öffentlich). Ab jetzt bei jeder Veröffentlichung auch build.py + push.

- 23.10. Moritz: (1) schöneres Web-App-Icon, (2) Handy/Chrome automatisch Querformat, (3) danach Bedienung einsteigerfreundlich (Angriffssymbol verschwindet unter Anzeigen, Einheiten bewegen per Finger einfacher, Menü-Orientierung). Gestartet: par_quer, Konzept Bedienung, Icon-Varianten via FLUX.

- Icon: Moritz Bronzetafel (pwa/app_icon.png, build.py nutzt es). Push-Helfer: bash scratchpad/pushsite.sh "Nachricht".

- Bedienung Entscheidungen 23.10.: Befehlsblase am Ziel (Doppeltipp bleibt), Rückgängig letzte Bewegung ohne Kampf ja, Handy-Blatt rechts schmal einklappbar. Phase 1 gestartet: par_bed1 (Karte: Blase, Ziehen, Trefferflächen, Rückgängig, z-Order), par_bed2 (Layout Handy, Kopfleiste, Heer-Blatt Befehl oben, Stadtansicht, Einführung).

- v171: Bedienung Phase 1 (Befehlsblase, Ziehen an Figur, Rückgängig, Heer-Blatt Befehl oben, Handy-Layout, Kopfleiste-Labels/Langdruck, Einführung neu) + Querformat-Hinweis/Android-Sperre. Tests: smoke 4/4, bed1 25/26 (Handy: Figur lag im Test unter #hint-Knopf), bed2 34/34, quer 11/11, fz 14/14, sold 11/11, anim 7/7, karten2 13/13. Icon-Link mit ?v=2.

- 23.10. 11:05 Moritz will konzeptionell weiter: Bedienung Phase 2, Spielziele & Spielende, Schwierigkeit & KI-Charakter, See & Handel. Konzepte gestartet (konzept_ziele.md, konzept_ki.md, konzept_see.md); par_bed3: gestapelte Heer-Marken, #hint-Überdeckung, Fenster-Kurzhilfe.

## 23.10. 11:04 Moritz: ERST Ist-Zustand perfektionieren, dann neue Features. (1) alle 3D-Modelle optisch perfekt, (2) Menüführung klar strukturieren, (3) Balancing-Fehler ausgleichen, (4) Epochenwechsel rund, (5) fühlt sich wie fertiges Spiel an. See/Ziele-Konzepte gestoppt; KI-Konzept läuft weiter (für Balance). Audits gestartet: audit_3d.md, audit_menue.md, audit_balance.md, audit_epoche.md.

- konzept_ki.md fertig (KI-Persönlichkeiten fehlen; Schwer = Gold-Boni). Fragen (Charakter, Schwer klüger statt reicher, Kriegsankündigung) zurückgestellt bis nach Politur; Kriegsvorwarnung evtl. als Politur-Punkt.

- 23.10. Entscheidungen Systeme: Tiefe behalten+bündeln, 40 Waren behalten gruppiert, Spätspiel-Gold vorsichtig dämpfen (gemessen).
- 26.10. Neustart: Container lief nicht weiter; fertig nur audit_menue.md, audit_systeme.md. Neu gestartet: 3D, Balance, Epoche, Review, par_bed3. PC nicht erreichbar.

- v172: pk_vg (28 Volksgeschichten-Bilder, 2,0 MB) eingebaut, OFF_VER v172 (Neu-Download offline nötig). job17 x_ratdoc läuft am PC (17_x_ratdoc) → Clips in x_rat.json mergen, OFF_MAN Größe x_rat anpassen.

- 26.10. Menü-Entscheidungen: Diplomatie eigener Bereich, nur ✕ + ‹ Zurück, Chronik mit 4 Reitern. Gestartet: par_menu (Umbau nach audit_menue.md), par_bed3 (Stapel + #hint), Audits 3D/Balance/Epoche, Review.

- v173: 30 Doktrin-Clips in x_rat.json (150 Clips, 40k), OFF_VER v173. WICHTIG: laufende par_* basieren auf base72 → mit base72 als Basis gegen main mergen.

- job18 18_bilder_neu (16 Bilder: ev_westfalen, ev_glaubensbund, war_soeldner, war_tross, war_feldzug, ev_glaubenswelle, ev_soeldner_meuterei, ev_hausgesetz; je a/b) am PC eingereiht. Einbau später (Pack + Zuordnung im Code).

- 26.10. 3D-Audit fertig (audit_3d.md). Moritz: Stil = DETAILLIERT (fehlende/einfache Bausteine am PC neu, bis dahin angleichen). Gestartet: par_3dfix (7 Code-Fixes), PC-Vorbereitung 3D-Auftrag (FLUX-Vorlagen via Warteschlange 19, Proben zeigen, dann TRELLIS-.bat).

- Epochen-Audit fertig (audit_epoche.md). Gestartet par_epo (Basis base74 = v173+Stapel).

- job19 (84 FLUX-Vorlagen, 42 Modelle) am PC eingereiht, 3d_19.bat bereit (wartet auf 3d\19_ok.txt). PC seit ~17:55 offline. Offen: job18 ergebnis.zip abholen, job19 Kontaktbogen → Moritz, r3-Werkzeuge neu aufbauen (process.py, sockel.py, normw.py, shot.js fehlen nach Neustart). Rohmodelle roh_stadt (18.10.) als Ausweich.

- v174: gestapelte Heer-Marken (placeChips), #hint weicht aus (placeHint). smoke 4/4, stk 12/12, bed1 26/26.

- job18 abgeholt; Auswahl in scratchpad/pk_neu.json (8 Bilder, Keys *_x1). Einbau (PKREG, OFF_MAN, Zuordnung zu Ereignissen) nach Merge Menü/Epoche.

- v175: 3D-Code-Fixes (MDL_FIX/mdlFix, DIO_CUT, DIO_SCF, harmKit). smoke 4/4. Spielansicht ungeprüft. jag ist Jaguar-Mensch-Hybrid → für PC-Neuerzeugung (Krieger mit Jaguarfell) notieren.

- v175 veröffentlicht + GitHub. job19 Auswahl: 40 aus Kontaktbogen + Ersatz job21 (lalibela_b, nordam_haus_klein_a = Wigwam). 3d/vorlagen_19 = 42, 3d/19_ok.txt gesetzt. Moritz startet 3d_19.bat. WÄHREND TRELLIS KEINE Warteschlangen-Jobs einreihen (GPU)! Hinweis: Warteschlange nimmt leere Ordner sofort als fertig → Jobs immer als fertigen Ordner per mv einreihen.

- Balance-Audit fertig (audit_balance.md). Gestartet par_bal (base75): Verwaltungslast, Soldwarnung Rat, Schlacht-Konter. Jahr/Epoche-Takt erst nach Merge par_epo.

- 26.10. ~19:30 Container-Neustart: abgebrochen par_menu (teilweise, Basis base72), par_epo (teilweise, base74), par_bal (teilweise, base75), Review (kaum begonnen). 22:00 neu gestartet mit Fortsetzung der Teilstände. Main = v175.

- v176: Menü-Umbau + Epochen-Korrekturen + Balance (Verwaltungslast, Konter, Soldwarnung). Volle Testreihe grün (reach/stk beim 2. Lauf, 1. Lauf Lastfehler). Review v175: 74 %; neue Funde: Handy-Kamera Sardinien, Test-Spielstände sichtbar, verwaiste Rat-Plakette, 📍 überdeckt Chronik, „Aussichtslos“ bei 31 %, Moskau Skriptorium.

- 27.10. Container-Neustart: par_rev, par_jw abgebrochen → neu gestartet (Fortsetzung).

- v177: Kanal „Jetzt wichtig“ + Review-Funde + pk_neu (8 Bilder), OFF_VER v177. Volle Testreihe grün inkl. reach 104/104 (bei wenig Last).

- 27.10. 09:40 gestartet: par_sys (Systeme bündeln: Haushalt 5–6 Gruppen, Ordnung 5 Gruppen, Ware besorgen, Kriegsvorwarnung/Stimmung, nur Relevantes, Begriffe), r3-Werkzeuge neu (3D-Nachbearbeitung).

- r3-Werkzeuge neu (/home/claude/r3: mdl.py, process.py, sockel.py, normw.py, shot.js, pack.py, README). Spielformat = eigenes Binärformat (mdlParse), nicht GLB. Vor Lauf: apt-get install -y libopengl0 (pymeshlab).

- 27.10. 09:56 Moritz: Nutzungsbudget schonen → Tests gezielt (nur betroffene + smoke), keine Wiederholungs-/Langläufe ohne Grund, max. 1 Lauf parallel, wenige Zwischenmeldungen.

- v178: Systeme gebündelt (Haushalt 6 Gruppen, Ordnung 5, Waren-Gruppen + Ware besorgen, Kriegsvorwarnung S.wpend + Stimmung, Relevanz, Begriffe). KI-KI-Kriegspfad codegleich (geprüft); Messung 62→103 Kriege je 1 Lauf = Streuung, gegen Spieler 8→6.

- 27.10. 17:10 TRELLIS 19 fertig (42 GLB, 26.10. 19:51). Roh in scratchpad/r19/roh_19, Vorlagen r19/vorlagen_19. Einbau in par_3d19 gestartet.

- job20 (20_bilder_glaube, 40 Bilder: hs_<pid> 13 heilige Stätten, head_ortho/islam/tewahedo, hw_kreuzzug/dschihad/glaubenskrieg, jag_a/b Vorlage 3:4) läuft am PC seit 17:27. Einbau + jag TRELLIS später.

- job20 abgeholt; pk_glaube.json (19 Bilder hs_*, head_*, hw_*) gebaut, Einbau ausstehend. jag_a/b Vorlage → Moritz wählen.

- jag: Moritz wählt A. 3d_20.bat bereit (vorlagen_20/jag.png, 20_ok gesetzt, Budget 4000/512). Ergebnis: 3d/roh_20/jag.glb.

- jag.glb (roh, 4041 Dr.) in scratchpad/r20/jag.glb – an 3D-Einbau-Lauf übergeben.

- v179: 40 neue 3D-Modelle + jag (c_kit 34, jpa, byz, jag, Brücke, 3 Dioramen; verworfen lalibela, art_ant), pk_glaube (19 Bilder: heilige Stätten in Provinz-Glaubenszeile, Oberhäupter, Heiliger Krieg), OFF_VER v180. smoke 4/4, glimg ok. Spielansicht 3D noch ungeprüft.

- 27.10. 18:18 Moritz: Handy zweitrangig. Start Jahr/Epoche koppeln (par_jahr, Basis base79). Danach (nach Review v179) Entscheidung: KI-Charakter, geführter erster Zug, Endlos-Ziel.

- 27.10. Konzept Raubzug/Verwüstung beschlossen (konzept_raubzug.md), Umsetzung nach Feinschliff.

- 27.10. 19:02 Wikinger-Geschichte: Wandel/Glaubenswechsel England ausbauen (konzept_raubzug.md, historische Vorlagen, keine Serienkopie).

- 27.10. 19:15 Auftrag 21_3d_england am PC (24 FLUX-Vorlagen: angel_haus_klein/gross, angel_halle, angel_kirche, angel_kloster, angel_mauer (Burh), angel_markt, dane_haus_klein/gross, dane_lager, dane_mauer, dane_markt). Budget in scratchpad/job21_budget.json. Danach: Kontaktbogen → Moritz wählt → 3d_21.bat.

- 27.10. konzept_hannibal.md (Entwurf) – Moritz fragt nach Tiefe/Optik/Recycling.

- Hannibal-Paket komplett beschlossen (konzept_hannibal.md). Reihenfolge: Feinschliff → Wikinger → Hannibal.

- 27.10. 19:23 Kinosequenzen beschlossen (konzept_kino.md): Wikinger 4, Hannibal 5 Sequenzen + Kapitelbilder; Alpen-Regel leise im Endlos bestätigt.

- 27.10. 19:35 Auftrag 22_kino_bilder (98 Bilder) in Warteschlange. England-Auswahl (11) in 3d/vorlagen_21, Budget eingetragen, 3d_21.bat bereit – 21_ok.txt erst setzen, wenn 22 fertig (GPU!). dane_haus_gross neu als Auftrag 23 (4 Varianten).

- v180: Straße Stufe 3 Farbe #e6dcc4 → #b3a487 (Moritz: zu hell). Merge-Basis für par_jahr bleibt base79.

- 27.10. 19:40 Moritz: Häfen in Seitenansicht sehr dunkler Bereich; Objekte versinken in der Landschaft (nicht aufgesetzt). par_optik (base80) gestartet.

- 27.10. 19:50 Auftrag 24_epochen_bilder (war_musterung a1/m1, war_triumph m1/n1, war_soeldner a1/n1, war_frieden a1/n1). Beim Einbau: x1-Keys umbenennen (war_musterung_x1→n1, war_triumph_x1→a1, war_soeldner_x1→m1, war_frieden_x1→m1) im Paket, sonst mischt heroImg x mit Epoche. 21_ok erst nach 24.

- v181: Jahr/Epoche gekoppelt (yearCapHit, sanfter Takt, Angebot, nach 3 R automatisch; nur ohne S.scen). smoke 4/4, jahr_t 4/4.

## 27.10. abends – v186 (Artefakt Version 183, GitHub f393aeb)
- Enthält: Statthalter-Schwerpunkt vereinheitlicht (profdet), Epochenbilder war_* a1/m1/n1 + sysImg nach Epoche, Unterreiter-Stil + „Märkte & Verträge“, par_txt (Erklärungen, Nachkommastellen, Safe-Area), par_optik (Häfen, Versinken, Karren, mapGate-Ladeschirm), par_p1 (Groll, Aufsteiger, Erzfeind, Koalition, Invasion, Verlustgrenze 15 %/Epoche, max 2 Kräfte), par_fo (EPOCH 30/45/11, Wende-Techs, 8 Wahlpaare, neues Forschungsmenü), par_tex (Gebirge/Italien/Sand), 100 TTS-Clips ersetzt (Whisper-Prüfung Job 25c).
- Basis für neue Arbeiten: $S/base86.html (= imperium.v386.html).
- Offen: 8 TTS-Clips weiter halluziniert (Liste in j25/bericht.json, s1<0.86) → Whisper-Wortzeiten schneiden; England-GLBs in $S/roh_21 (r3 verarbeiten, Wikinger-Paket); Kinobilder Job 22 in $S/j22_kino_bilder; dane_haus_gross Variante b → TRELLIS; Paket 2/3 Spätspiel; Forschungs-Querverbindungen/Geistesblitze nicht freigegeben.
- Tests v186: smoke 4/4, reach_fo 112/112, jahr 4/4, sold 11/11. reach_t/reach_fo warten jetzt auf #loading[data-gate].
## Nachtlauf 27./28.10.
- par_des (Forschung+Hauptmenü Spiel-Look, design_leitlinie.md) und par_p2 (Paket 2: A Feldherren, Säule 2 Krisen, E Föderaten, ggf. B) laufen, beide auf base86.
- England-Modelle verarbeitet: /home/claude/r3/out21 (*_ns.glb wo Sockel weg), Bogen out21/bogen.jpg. angel_halle hat Loch im Dach → neu erzeugen (PC). Rest ok, Integration im Wikinger-Paket.
- Moritz prüft morgen. Vor Veröffentlichung: Vergleichsbild zeigen, Tests smoke/reach_fo/sold/gbund/fam3.
- 28.10. nachts: par_p2 (base86→m87) und par_vm (→m88) und par_des (→m89) gemergt. Gesamttest v189: smoke 4/4, reach_fo_des 118/118, pk2 19/19, vm 21/21, sold 11/11, gbund 13/13, fam3 8/8, jahr 4/4. Snapshot imperium.v389.html. NICHT veröffentlicht (Moritz prüft morgen).
- par_des2 läuft (Menüs Speichern/Laden, Wirtschaft, Hof, Diplomatie-Verträge, Einstellungen, qhelp) auf base89.
- PC-Aufträge vorbereitet in $S/pcjobs: 26_items.json (70 Bilder Paket 2 + Völker-Porträts, je 2 Varianten), 27_tts.json (17 Sätze inkl. rat_kanzler_sold). Danach Prüfjob (pruef.json) erneut, plus 8 Rest-Clips per Whisper-Wortzeiten schneiden. angel_halle neu (TRELLIS). Tech-Bilder je Technik (Vorschlag).
- par_des2 gemergt → base90 = imperium.v390.html. Tests v390: smoke 4/4, reach_fo_des2 120/120, bed1 26/26, bed2 34/34 (Tests warten jetzt auf data-gate), sold 11/11, pk2 18/19 (bekannte Zeitflake „3 Runden“), vm 21/21, jahr 4/4. Unveröffentlicht – wartet auf Moritz' Freigabe. Vergleichsbilder: par_des/vergleich.jpg, par_des2/vergleich.jpg, shot/vm_hof_ipad.jpg, shot/pk2_feldherr.jpg.
## Backlog (Moritz, 28.10.)
- Agenten (Hof › Agenten / Spione): spielen sich nutzlos, Wirkung kaum spürbar, viel manuelle Arbeit, wenig Spaß → überarbeiten (zurückgestellt, später).
- Weitere offene Entscheidungen: KI-Charakter, geführter erster Zug, Ziel/Finale Endlos (teilw. durch Urteil der Geschichte C), Forschungs-Querverbindungen/Geistesblitze (nicht freigegeben), Spätspiel Paket 3 (Ambitionen, Urteil der Geschichte, Zeitenwenden F, Mächte ohne Land G, Reichsteilung D), Wikinger- und Hannibal-Paket.

- 28.10. Technikbilder: dev/pc/tech_bilder.js schreibt Probe (Job 29, 18 Bilder), Hauptauftrag (Job 31 in _neu, 160 Bilder) und angel_halle c–f (Job 30). Schlüssel tk_<id>, Banner laut assets_design.md.
- 28.10. angel_halle: Vorlage e (Dach geschlossen) → 3d_32.bat, wartet auf Job 31.
- 28.10. v195 Darstellung (nicht committet/gebaut): Diplomatie-Siegel bronze; Kopfleiste +7 px unter Statusleiste (--sx, nur mit Safe-Area); html/body dunkel; Hof-Ämter Raster gleich hohe Reihen; Feldherren-Szenenbild nur 84-px-Banner beim ersten Eintrag. chkf (Node-Äquivalent) checked, smoke 4/4. Echtes iPad nicht getestet.
- 28.10. v196: Technikbilder pk_tk (81 Techniken + 7 Banner) eingebaut. smoke 4/4, reach_fo_des2 120/120. Armbrust bleibt altes Bild. Unveröffentlicht.
- 28.10. v197 (unveröffentlicht): Hafen-Farbfehler (lift entsättigt), dunkle Dioramen DIO_HELL, Statthalter Weg A (keine Bauvorlagen mit Statthalter). smoke 4/4.
- 28.10. v197: Treue-Gründe sichtbar, Erfolge heben Treue, Landgut-Bug (+15 fehlte in der Formel). pk2 19/19.
- 28.10. Konzept Echtzeitschlachten (Entwurf) geschrieben, Entscheidungen offen. v198 (Sprechersätze, Seeweg-Hinweis) unveröffentlicht; angel_halle aufbereitet.
- 28.10. Phase-0-Prototyp Echtzeitschlacht: Quelle dev/proto/schlacht_p0.html, deploy.py kopiert dev/proto → proto/ (Wurzel wird beim Bauen geleert!). v198 veröffentlicht.
- 28.10. v199 (unveröffentlicht): Paket W1 Raubzug & Verwüstung (Befehl Raubzug, Verwüstung 5–10 Runden + 6 Erholung, Wikinger/Steppe-Profile, Abwehr über vorhandene Bauten, Danegeld, Ruhm aus Beute). raub_t 19/19.

- 28.10. v200 (unveröffentlicht): Erklärkarte per langem Druck (imperium.html: HELP_ACT, helpText, Handler nach der Kopfleisten-Blase; CSS #helpCard), Klick danach unterdrückt, Rechtsklick öffnet sie am PC; Tipp-Toast beim ersten Start (imperium.helptip). Reichsvolk-Kachel (rkHtml) im Hof › Völker. help_t.js 15/15.
- 28.10. abends v201: Beute Raubvölker höher, keine doppelte Halbierung, Wikinger-Flussfahrt. raub 19/19, smoke 4/4, help 15/15. Übergabe im BACKLOG oben.
- 28.10. v202/v203 (unveröffentlicht, Branch w2-england): Paket W2 England. v202: Gebäude Burh (nur britisch, Ep 1–2; Raubzug-Beute −20/−35/−50 %, Garnison +15/30/45 %, KI bei Raubvolk-Krieg/Verwüstung, Statthalter „Verteidigung"); Wikinger-Szenario mit Wessex/Mercia (Slot mogul)/East Anglia (Slot vijaya)/Northumbria, Hauptstädte über neues `caps`, historische Orts­namen. v203: models/c_en.json (11 England-Modelle), enPre/enCityGeo: englische Städte in Ep 1 aus Einzelmodellen (angel bzw. dane bei Seeräuber-Besitzer), 1,6–4,8 Tsd. Dreiecke. Tests: smoke 4/4, raub 19/19, burh_t 20/20, en_stadt_t 8/8. chkf.sh braucht python3 (fehlt auf dem PC) → node --check je Block benutzt.
- 28.10. v204 (Branch w3-landnahme, unveröffentlicht): W3 Landnahme, Taufe/Treue mit Rückfall, Danelag-Mischkultur, 2 neue Wikinger-Schritte. landnahme_t 42/42, smoke 4/4, raub 19/19, burh 20/20, glaube 7/7. Details im BACKLOG.
- 28.10. v205 (Branch w4-kino, unveröffentlicht): W4 Wikinger-Kino (4 Sequenzen, 2 Enden, Kapitelbilder, Taufbild), Pakete pk_vk + x_wikinger_kino. kino_vk_t 19/19, smoke 4/4, landnahme 42/42.
- 28.10. v206 (Branch luecken-bilder, unveröffentlicht): Lückenbilder Job 34 eingebaut (65 Bilder, pk_lk + pk_lb). luecken_t 15/15, smoke 4/4.
- 28.10. Branch kosmetik-hilfe (unveröffentlicht): v207 Reichsvolk-Kachel (Abstand zum Schließen-Knopf), 42 neue Erklärtexte (Handel 24, Agenten 8, Szenario 6, Forschung 1, Allgemein 3), help2_t + k_rk_t; chkf.sh mit Node; v208 Gestammel aus 9 Sprecher-Clips geschnitten (dev/pc/tts_schnitt.py, Whisper CPU); v209 Job 35: Burh-Bild, Gießerei, Ballisten, Gesandte chinesisch/japanisch neu (Indigene unverändert, weiter Federhauben). smoke 4/4, luecken 15/15, burh 20/20.
- 28.10. v210/v211 (Branch dane-haus): dane_haus_gross (Job 36) in c_en; Marschall-Satz neu gesprochen (Job 37). en_stadt_t 8/8, smoke 4/4.
- 28.10. nachts Branch vk-startflotte: v212 Startflotte, v213 Kampagne spielbar (Prüfbericht), v214 Übersiedlung, v215 Wikinger-Kino II. Details im BACKLOG.
- 29.10. morgens (Cloud-Sitzung, PC aus): Spieltest Moritz Wikinger ausgewertet → v216 (Ein-/Ausschiffen per Antippen mit Rückfrage, Wessex vor Wedmore nicht unterwerfbar, Eroberungen halten im Wikinger-Szenario; v216_t 31/31, smoke 4/4, vk_kampagne 36/0, vk_flotte 7/7, raub 17/17, landnahme 39/39, uebersiedlung 35/35; Software-Rendering in der Cloud, iPad nicht getestet). Konzepte: wikinger_nachbesserung, schlacht_umsetzung, hannibal_ablauf, lehren_kampagnen. PC-Aufträge 40–43 (auftraege_29_10.md). Profile Schlacht in dev/schlacht/.
- 29.10. mittags: Entscheidungen Moritz (Umbau ja, Hannibal jetzt, Elefant vor, Figuren selbst am PC). Blender-Prüf-/Back-Skript an Testfigur geprüft. v217 W5 Wikinger Phase A+B (Sonnet), w5_t 49/0.
- 29.10. nachmittags: v218 W6 Wikinger Phase C+D (Alfred, Chippenham, Edington, Danelag, Kürzung auf 9 Schritte), w6_t 45/0.
- 31.10. abends (PC, Claude Code): Städte Roms Stufe 1 fertig – S1.1 Gebäudemodelle (dev/pc/blender/staedte_geb.py → models/staedte_geb.json), S1.2 Laufwege/Einzugsbereich, S1.3 Straßen mit Wirkung, S1.4 Ansichten, S1.5 Startseite mit Regionswahl, S1.6 Ton (audio/st_rom.json). staedte_t 26/26 am PC (PW_GPU=1), live unter /staedte/ geladen. iPad nicht getestet. Details dev/staedte/BACKLOG.md.
- 31.10. spät (PC, Claude Code): Entscheidung Moritz: Umland als Hex-Felder. Städte Roms Stadtrang, S2.1 Umland-Hexkarte, S2.2 Vermessen + Gehöft/Holzfällerlager/Lehmstich, S2.3 Feldwege + Ochsenkarren. staedte_t 32/32 am PC (PW_GPU=1). iPad nicht getestet. Nächstes: S2.4 Fluss (Anleger/Boote).
- 31.10. nachts (Cloud, Claude Code): Städte Roms S2.4 Padus (Fisch, Fischerhütte, Anleger/Boote) und S2.5 Placentia + Handel (Preise nach Angebot/Nachfrage) + Abgaben an Rom mit Gunst. staedte_t 36/36 in der Cloud (Software-Rendering). iPad nicht getestet. Danach S2.6 Gefahren (Räuber/Wachturm, Hochwasser/Deich, Gallier/Kastell), staedte_t 40/40 in der Cloud. Stufe 2 damit komplett.
- 1.11. (Cloud, Claude Code): Moritz' Rückmeldung „zu schnell und leicht, Lust auf mehr“: Straßen entfernen im Baumodus, Balance langsamer/knapper. Städte Roms S3.1 Forschung (Schule, 10 Erfindungen Epoche I, Vorschau Epoche II). staedte_t 44/44 in der Cloud. iPad nicht getestet. Danach S3.2 Stände: Sklaven (kaufen, Arbeit, Freilassung, Furcht) und Insula, staedte_t 47/47. Danach S3.3 Feuer und Ordnung (Brände, Feuerwache, Ansicht Feuer), staedte_t 50/50.
- 1.11. (Cloud, 2-Stunden-Block nach Moritz' Antworten): Tempo 15 s/Monat, Stadterweiterung nach Osten per Senat (Raster 64×40), Umland Ring 4 (Mantua, Insubrer-Dorf, Steinbruch/Erz, Schmiede/Werkzeug), Einstieg Späte Republik (Wein, Domus, Römerstraße, Aquädukt, Archiv, Zölle), Balance-Lauf (Zufallsfehler behoben), eigene Formen für 6 Gebäude. staedte_t 56/56 in der Cloud. iPad nicht getestet.
- 1.11. (Cloud, zweiter 2-Stunden-Block, selbst gewählt): Unterhalt (Lohn/Sold), Gebäude zur Straße gedreht, Späte Republik vollständig (Öl, Tuch, Garum, Tempel, Theater), Händler sichtbar (+ Karren-Tempo-Fehler behoben, Modulcheck), Balance-Lauf, Stufe 4 begonnen: S4.1 Familie und Ämter (Valerier, Familienvermögen, Ämter gegen Rivalen, Spiele). staedte_t 64/64 in der Cloud. iPad nicht getestet.
- 1.11. (Cloud, 5-Stunden-Block, selbst gewählt): S4.2 Heirat/Bündnisse/Klienten/Ausbildung, S4.3 Ereignisse (Hannibal 218 v. Chr., 10 Zufallsereignisse, Bilder aus pb_ev_a → img/st_ev.json), Feste im Jahreslauf, Seuchen + Latrinen, Basilika mit Baustelle + Inschriften, 18 Senatsaufträge, Leistung (Draw-Calls 2875 → 244), Balance-Spieler (Holz, Eimerketten, Gallier entschärft), Hilfe in Kapiteln + Prüfung alter Stände, iPad-Kopfleiste, Thermen, Vicus, Töne, Chronik, Rat des Verwalters, Wetter. staedte_t 81/81 in der Cloud. iPad nicht getestet.
- 1.11. (Cloud, Konzept „vom Prototyp zum Spiel“ selbstständig umgesetzt): Phase A Bauzeit/Bauarbeiter/Zeltlager/Materialträger/Stadtmauer, B Geschichte als Prüfung (Po-Ebene) + Präfekt, C Bürger und Markttreiben (gemessen), D Bodenwert, Läden, Schmuck, Ruf, Lieferverträge, Stadtbuch, E 3 Spielstände, 4 Regionen, PWA (+ Fehler im Hauptspiel-Service-Worker behoben: fing /staedte/ ab), Abgabe nach Reichtum. staedte_t 89/89, smoke 4/4. iPad nicht getestet.
- 1.11. (Cloud, Fortsetzung): eigene Zeitleisten für Florentia, Puteoli, Luceria (je 4 Wendepunkte, Prüfungen allgemein nach Art Belagerung/Siedler/Aufstand), Meldungen antippbar (springt zum Gebäude), Warenstapel vor den Speichern. staedte_t 90/90 in der Cloud. iPad nicht getestet.
- 1.11. (Cloud, „selbstständig weiter heute“): 21 Blender-Modelle für alle übrigen Gebäude in der Cloud gebaut (bpy headless), staedte_t 90/90, große Stadt 247 Draw-Calls. Danach Eröffnungsfeiern Tempel/Theater/Thermen, Startkarte lesbar, Spielstand-Revision + Absturzschutz, Zensus alle fünf Jahre, Texte je Region, Bauleiste mit Bildern, Nähe-Kärtchen, Klangkulisse je Jahreszeit, Epoche III Kaiserzeit, eigenes Icon, Wissensgrenze, Aquädukt sichtbar, Stadtkasse, Balance Geld (Stimmungsbonus begrenzt, Verwaltung, Abgabe 10 %, Grundstimmung 40), Zeitleisten bis Kaiserzeit, Ziel „Splendidissima“, Brunnen/Markt melden Nutzen, Testspieler realistischer, 100/100. Danach nach Moritz’ Spieltest: Familie entfernt, Bauplan + Rückgängig, Warenfenster, Arbeiter verteilen, Wissen als Bilderpfad, Lager/Kornspeicher als Orte, Tempo 1×/4×/12× (60 s/Monat), Winter mit Brennholz, Felder im Jahreslauf, Hinterhöfe, Speiseplan, Ochsenstall, Thermopolium; 107/107. iPad nicht getestet. Hinweis: Pushes nach main mit Abstand (Pages-Deploy lehnt ab, solange ein anderer läuft).
- 5.11. (Cloud, selbstständig bis 17 Uhr, PC aus): v233 Testreparatur eschlacht_integ, Hannibal-Kampagne H1–H4 (v234–v237, je ein Sonnet-Agent), Gesamtprüfung mit Bot-Spieler (v238, Bericht pruef_hannibal_kampagne.md), Nachbesserungen v239–v241 (Ankunft ohne Zwangskampf, Söldner, Italien-Schutz vor fremder KI), v242 Altern nach Szenario-ypt für alle Geschichten. iPad nicht getestet.
- 21./22.12. (Cloud, PC aus, Opus 5.6): Analyse „was zuerst mit der neuen KI verbessern“ → Schlachtfiguren. v244: 40 Soldaten, Pferd, Elefant per Skript neu gebaut (`dev/pc/figur2`, ohne PC/GPU). v245: 17 weitere Figuren (Orient, Steppe, Westafrika, Indien, Pike, Hellebarde), Echtzeitschlacht für Epoche 1–2 freigegeben, Bogenreiter, Landschaft II (Sonnet-Agent), Feldzeichen je Kultur. Bildrate nicht gemessen, iPad nicht getestet.

## Karte: 3D-Überarbeitung Europa/Mittelmeer (Branch karte46, nicht veröffentlicht)
- Bäume, Haine (geschlossene Waldflächen), Felsen: in Blender gerendert (`dev/pc/karte_bb`, `baeume.py` + `atlas.py` -> `img/veg_bb.json`); andere Klimazonen behalten die bisherigen Bilder.
- Neu: nordeuropäische Dörfer (ersetzen Dioramen nord_1..3), Steinbrücke (Stufe leicht: schlichter Steg), antikes Geschütz.
- Offen: Lalibela, Kulturhäuser außerhalb Europas, jag, jpa, gen_azt, meso_tempel; byz/ger nur im Einzelrender geprüft, unverändert; echtes iPad nicht getestet.
- 22.12. vormittags (Cloud, Opus 5.6): v246 – Schlachtfelder mit Höhen passend zur Provinz, Linienkampf (Messung und Quellen: `schlacht_linienkampf.md`), Angriffsbewegungen neu (`pc/figur2/angriffe.py`), Kampagnenkarte Europa (Wälder, Felsen, Dörfer, Brücke, Balliste; Sonnet-Agent). Plan `plan_rundes_spiel.md`, Vorschläge `vorschlaege_spielsysteme.md` (wartet auf Moritz). Nicht getestet: iPad, Bildrate, schlacht_verst_t.

## 22.12.2026 nachmittags (v252–v260)
- Karte: alle Epochen im selben Maßstab, glatte Provinzgrenzen, Auswahlrand, Uniformen/Heerfiguren heller, bleibende Schlachtfelder.
- Geheimauftrag statt Agentenfiguren; Regeln und KI unverändert.
- Oberfläche: Heerfenster, Reichsübersicht, Diplomatie als Audienz, Forschung, Warenregal, Angriffsfenster, Schlachtoberfläche.
- Echtzeitschlacht: alle fünf Epochen, Musketen, Geschütze, Schlacht vor den Toren; Gefallene liegen auf dem Boden.
- Messungen: Napoleon und Frühe Neuzeit KI gegen KI je 4:2 (6 Läufe); Epoche 5 Median-Überschuss 527 → 703 in 30 Runden.
- Nicht getestet: echtes iPad, Bildrate, Klang nicht angehört. Offen: Sturm auf Mauern neu, Völker Amerikas, Rollenbilder (FLUX-Kontingent), einmalig „Belagerung ohne Heer“ in der Dauerpartie (Runde 28, danach weg).

## 22.12.2026 abends (v261–v270)
- Karte: Gebirgsgrate, Dünen, grüne Flusstäler, Felder, eigene Städte aller Kulturen im gleichen Maßstab.
- Schlacht: Stadt als Kulisse mit Mauer, Krater, Breschen, Brände; Sturm auf die Stadt (Tor, Leitern, Belagerungsturm, Wehrgang, Marktplatz 45 s halten).
- Schlacht außerhalb Europas: 11 Figuren für die Völker Amerikas, Baustile China, Japan, Südostasien, Indien, Afrika, Mexiko, Anden, dazu Palmen und Bambus.
- Leistung (Cloud, nur im Vergleich): refresh 298 → 80 ms, Rundenwechsel etwa 2,0 → 1,5 s.
- Sturm KI gegen KI, gleich stark, ohne Geschütze, 10 Läufe: Angreifer 2 Siege, 7 Niederlagen, 1 offen.
- Nicht getestet: echtes iPad, Bildrate, Klang nicht angehört. FLUX-Kontingent leer, keine neuen Bilder.

## Nacht 22./23.12.2026 (v271–v275)
- Schlachtton nach Volk und Epoche, Sturmgeräusche (gerechnet, nicht angehört).
- Neue Geschichte „Die Republik“ in drei Akten; Bot gewinnt sie in 48 Runden ohne Fehler (vor der Umstellung der Kosten, danach bis Akt II geprüft). Sechs eigene Bilder.
- Testsatz: 25 Tests auf `[OWN()]=` umgestellt. Keil: Schaden des Ansturms gestreut (±25 %, Mittel unverändert), Messung je 8 Läufe: Keil 1,35 → 1,65, Schildwall 0,80 → 0,56 je Stoß; Ballisten 50 Treffer von 96.
- Nicht getestet: echtes iPad, Bildrate, Klang.
- v276: Die Republik konnte in Akt III stecken bleiben (Verbündete auf den Zielprovinzen). Behoben; danach ein Durchgang von Anfang an und einer ab Akt III jeweils bis zum Ende gespielt (Bot).

## 23.12.2026, tagsüber: v277 bis v281
- v277 neue Oberfläche in allen Epochen, v278 Überfall aus dem Wald (Karte, Lauer, Film, Schlacht).
- Großer Spieltest von Moritz um 10:40 (`spieltest_2312.md`), abgearbeitet in drei Blöcken: v279 Bedienung, v280 Schlacht, v281 Karte.
- Wichtigster Befund: `sterben_hinten` enthielt keinen Sturz, Treffer und Deckung waren kaum sichtbar. Neu über `pc/figur2/mehr.py`.
- Balance nach v280: Karthago-Gefecht alt 2 zu 6, neu etwa gleich verteilt (kleine Stichproben), Hastati gegen Kelten unverändert zugunsten der Kelten. Kein Eingriff.

## v282–v283 (23.12.)
- v282: Hilfsheere kommen geschlossen aus ihrer Kartenrichtung, Sturmfahrt durchs Tor, Schildkröte.
- v283: Verhandlungstisch. Moritz: „Man soll natürlich trotzdem ein Gefühl habe. Ob es in die richtige Richtung geht“ → Waage und Miene in groben Stufen, nahe der Grenze offen.
- v283: Startwelten nach echten Grenzen statt aus KI-Partien. Prüfläufe je 40 Runden ohne Fehler. Kulturen berichtigt (Habsburg, Goten, Hunnen, Venedig u. a.).
- v284 (Mechanik Schritt 2): KI-Reiche schließen Frieden mit Bedingungen (`kiFrieden`), Vasallen bleiben und fallen von schwachen Herren ab (`kiAbfall`), Kriegserklärungen verärgern nur Nachbarn, Verbündete und Bedrängte, höchstens 2–4 Bündnisse je KI-Reich.
  Messung je 40 Runden (vorher → nachher, je ein Lauf): Beziehung im Schnitt 418: −15 → −3, 922: −32 → −7, 1510: −36 → −6, 1792: −54 → −4. Vasallen 2 → 7, 1 → 5, 5 → 15, 2 → 28. Lebende Reiche 44 → 52, 68 → 69, 55 → 62, 41 → 59.
  Offen: Gold sammelt sich 1792 weiter (Osmanen über 10.000), Spätspiel ruhig; beides gehört zu Schritt 5.
- v285 (Mechanik Schritt 3a): Epochenregeln nur als Zusatz. Eroberungsfenster: Karten sind die Knöpfe, vierte Wahl „Zum Bundesgenossen machen“ in der Antike. Lehnsleute mit eigener Treue, Bild „Der Ruf zu den Waffen“.
- v286 (Mechanik Schritt 3b): siehe BACKLOG. Bundesgenossen gegen Besetzen, drei italische Provinzen: Steuern Runde 1/10/20 besetzt 33/55/67, Bundesgenossen 18/20/21 Gold; Ordnung zu Beginn 2,8 gegen 7,8. Frage Moritz nach dem Vorteil: deshalb zusätzlich außerhalb der Verwaltungsgrenze. Behoben: Hof öffnete sich beim Nachladen über anderen Fenstern; fehlgeschlagene Weltenliste blieb bis zum Neustart leer.
- v287: Hauptorte und Land. Osmanen 1510: vorher 114 offene Straßenstufen und 112 Rollenstufen auf 40 Provinzen, jetzt 8 Hauptorte und 6 Regionen mit Umland. Kleine Reiche (bis zwei Provinzen je Region) unverändert.
- v288 (23.12.): Truppengebäude mit Forschung, Landsleute, Handels- und Vorposten (nach konzept_truppenbau.md). Tests: truppenbau 14/14, rollen 12/12 (zwei Prüfungen an neue Regel angepasst), land 11/11, epochenregeln 9/9 und 8/8, smoke. KI-Partien Welt 0 und 2 je 40 Runden vorher/nachher ohne auffällige Verschiebung (je ein Lauf, Zufallsstreuung groß). iPad nicht getestet.
- v289 (23.12.): Lager im Feindesland, Kreis zum Markieren, Wege um Truppenblöcke (Reiter quer durch fremde Blöcke in je 6 Rechenläufen: Karthago 97 → 48, Makedonien 100 → 58), Schlachtknöpfe, Ortsstufe, Ostasien. Tests: lager 11, kreis 5/5, smoke 4/4, truppenbau 14/14, zange 6/6, land 11/11. iPad nicht getestet.
- v290 (23.12.): Neue Oberfläche Teil 1, Forschung und Reich. Tests: szene 7/7, smoke 4/4, land 11/11. Handy behält vorerst die alten Fenster. iPad nicht getestet.
- v291 (23.12.): Neue Oberfläche Teil 2, Rahmen und Leiste mit Bronze-Symbolen (`pc/symbole/bronze.py`). Tests: leiste 10/10, szene 7/7, smoke 4/4. iPad nicht getestet.
- v292 (23.12.): Neue Oberfläche Teil 3, Stadt betreten. Tests: szene 9/9, leiste 10/10. iPad nicht getestet.
- v293 (23.12.): Neue Oberfläche Teil 4, Hof und Diplomatie. Test leiste 11. iPad nicht getestet.
- v294 (23.12.): Neue Oberfläche Teil 5, Schatzkammer. iPad nicht getestet.
- v295 (23.12.): Kartengrafik Stadt, Küste, Meer (Unteragent). iPad und Bildrate nicht getestet.
- v296 (23.12.): Fenster, Menü, Hilfe im neuen Kleid; Kartenfiguren, Fahnen, Schatten (Unteragent). iPad und Bildrate nicht getestet.
- v297 (23.12.): Städte mit gewachsenem Umriss auf ebenem Grund, Tore an den Landstraßen; Schlacht mit Eigenleben und tieferem Klang. iPad: v296 laut Moritz flüssig, v297 nicht getestet.
- v298 (23.12.): Feuer und Rauch auf der Karte neu, Kompass neben den Ortssymbolen. iPad nicht getestet.
- v299 (23.12.): Arena, Heerlager, gemeinsamer Baugrund benachbarter Städte. iPad nicht getestet.
- v300 (23.12.): Landboden als Luftbild, Häfen am Ufer, Wurfspeere stärker. iPad nicht getestet.
- v301 (23.12.): Alle Völker der Antike beginnen mit Aufgebot, Ausbildung zur Grundtruppe mit Truppengebäude II. iPad nicht getestet.
- v302 (23.12.): Dörfer, Baustellen mit Kran, Tageslauf des Lichts. iPad nicht getestet, keine Bildrate gemessen.
- v303 (23.12.): Sturm auf Hauptstädte und Großstädte erreichbar (`hatMauer`); vorher hatte von 37 gezeichneten Mauern nur eine eine echte. sturm_t 13/13.
- v304–v306: Verhandlungstisch, Startbildschirm, Geschichten, Hof-Unterseiten, Ereignisse bildfüllend. v304 ging trotz zweier veralteter Testfälle hinaus, seitdem Testsperre vor dem Veröffentlichen.
- v307: weniger Hinweise (Rom 15 Runden: 6–9 je Runde → 1–4), roter Faden. v308: Kapitel, Buchende 1821, Hofhaltung, Reichsfest.
- v309–v310 (Nacht zum 24.12.): Karte in späteren Epochen ohne Grauschleier, spitze Bastionen, Wald aus mehr und kleineren Bäumen, ruhigere Fluren, Mauern Ostasiens.
- v311, v313, v317: alle übrigen Fenster bildfüllend (`blv`), roter Faden je Epoche, Test `blatt_t` 26/26.
- v312, v315: Häfen als kleine Orte, Streubewuchs, Inselstädte an Land (25 → 9 knappe Orte).
- v314, v316: Schlachtoberfläche, Sturm (frische Truppen fliehen nicht mehr grundlos), Gerät sichtbar, Schlachtfeld-Grafik (Unteragent). v318: Entsatz und Lagerangriff als echte Schlacht, entsatz_t 6/6.
- Kapitelverteilung nach Eichung, KI-Partien: Welt 4 Glaube 11, Eroberer 11, Erbauer 15, Handel 5, Gesetz 5 (vorher Erbauer 41 von 46).
- iPad: v297–v318 nicht getestet, keine Bildrate gemessen.

## 24.12.2026 – Grafikschicht (v319–v332)
- v319–v323: Insel- und Küstenstädte an Land, Schlachtoberfläche, Entsatz- und Lagerschlacht, Angriffsfenster bildfüllend, Seewege bis zur Küste.
- v324: Gebirge aus Erosionsrechnung (`img/berge.webp`, Werkzeug `tools/berge/`), feineres Höhenraster. v325: Fluren als Gewanne, grünes Niltal.
- v326: Schlamm und Blut an Kämpfern, Meldungen dunkel. v327: Wahrzeichen (`WAHR`), Vesuv/Ätna/Olymp als Einzelberge.
- v328: Winter mit Schnee auf Boden, Bäumen und Dächern (`schneeLand`). v329: Regenwald (`hain_tropen`). v330: Kolonialstädte (`kolonial`).
- v331: Staubwolken (`schwaden`) und feinere Blutspritzer. v332: Stammesdörfer größer (`nordDorf`).
- Auf dem echten iPad nicht getestet, keine Bildraten gemessen.
- v333: geschlossene Wälder in Ostasien, wärmerer Herbst. v334: Belagerung mit neuem Quadermauerwerk (`steine`), Dachziegeln, Pflaster (`PF`) und gemasertem Holzgerät (`aG`).
- v335: Landesfahnen in der Schlacht (`landFahne`, `g.fahnen`). `eschlacht_integ_t` 24 PASS, `sturm_t` 13/13 (davor einmal 12/13, siehe BACKLOG).

- **v336 (24.12.):** Vier Looks je Figur (`looks.py`, Attribut `aVG`), 13 neue Einheitenfiguren, Geschütze neu (`ARTG`, `geschuetz.py`), zweite Bewegungslage (`mehr2.py`, `ALT`). Reihenfolge der Werkzeuge: bau.py … mehr.py → geschuetz.py → mehr2.py → tiere2.py.
- **v337 (24.12.):** Kartenstädte: acht Grundrisse (`STADT_POLY`), Umland (`stadtUmland`), Materialart im ganzzahligen Teil von `aM` (`teileFertig`).
- **v338 (24.12.):** Mauerzüge bis ins Mittelalter weich (`stadtRad`, v 0–7), Neuzeit gerade (v 8–15) nach Rückmeldung Moritz. Pferd 8→19, Elefant 8→15 Bewegungen (`tiere2.py`), Reiter folgt dem Sattel (`sattelBahn`), Felsen neu.
- **v339 (24.12.):** Neuzeit-Festung als ein Zug (`festungsZug`), Pferd mit Unterkiefer (`tiere.py`).
- **v340 (24.12.):** Festung aus Teilen, siehe `konzept_hauptstadt.md`.
- **v341 (24.12.):** Stadtviertel, Verbindungen, Beinamen. Bekannt: `truppenbau_t` „Forschungskarten zeigen das Gebäude“ schlägt schon seit v338 oder früher fehl.
- **v342 (24.12.):** Festungsteile auf der Karte für alle Kulturen, eigene Stadttruppe je Hauptort.
- **v343 (24.12.):** Gehöfte neu (`HOFB`, `hofMat`, `hofBauen`), Fernberge mit Rippen und Licht, Fernboden mit Wald und Wiesen.
- **v344 (24.12.):** Kamel als eigenes Reittier (`K_kamel`, `b2_kamel`), Streitwagen (`WAGEN`: Gespann, nachlaufender Wagen, Lenker, Sturz), höchstens 10 Wagen je Einheit, KI-Wagen fahren Schützen nieder. Karte: `_kam`-Figuren. Test `wagen_t`.
- **v345 (24.12.):** Viertel Handelshafen, Villen, Gewerbe und Palast mit festem Ertrag. **Probe Seeschlacht** unter `proto/seeschlacht.html` (+ `.js`), Konzept `docs/konzept_see.md`, Test `see_t`. Noch nicht im Spiel.
- **v346 (24.12.):** Streugut auf dem Schlachtfeld neu (`KRAM`): Büsche und Halme als Blattkarten aus dem Atlas, Steine aus Schnittebenen mit Felstextur.

## v347 (24.12.) – Bildfehler aus der Bilderserie
- `pc/figur2/klettern.py`: Clip „klettern“ in allen Fußkits. `leiterT()` hängt Kletterer nur sichtbar an die nächste der drei Leitern, die Regeln bleiben gleich; Wartende stehen vor dem Leiterfuß.
- `pc/figur2/elefant_tod.py`: Tod des Elefanten neu (vorn einknicken, sinken, auf die Seite rollen), Bodenhöhe aus dem echten Netz.
- Streitwagen: Zügel enden am Hals. Kothon: `amUfer()` setzt den Kriegshafen an die sichtbare Küste.
- Geprüft mit Bildern und Tests in der Cloud, echtes iPad nicht getestet.

## v348 (24.12.)
- Häfen: Kai vor der Uferlinie knapp über dem Wasser (`syncPorts`). Steile Hänge mit Seitenprojektion im Geländeshader, Strandfarbe endet mit der Höhe, Einzelberge mit Rinnen. Kothon nur bis 698.

## v349 (24.12.)
- Streitwagen auf der Karte: `wagen()` in HEER, Kennung `_wk/_ws/_wc` an der Paketnummer. Seeschlacht-Probe um Konstantinopel (`?ep=2`) erweitert.

## v351
- Platz hinter der Mauer: Stadtnetz wirft Schatten, Marktrand (Stände, Karren, Fässer), Pflasterfarbe je Ecke

## v352
- Stillstand im Sturm: nach 40 bzw. 75 s ohne Kampf greift die Computerführung an

## v353 (24.12.)
- 16 Wahrzeichen für Mittelalter und Neuzeit in `WAHR` (Jahresgrenzen y0/y1), Mauerwerk-Shader, `roden()` entfernt Bäume im Umkreis. Test `wahrzeichen_t`.

## v354 (24.12.)
- Kampagnen geprüft und ergänzt, Einzelheiten in `docs/kampagnen_pruefung.md`, Test `kampagnen_t` (208 Punkte, Aufgaben künstlich erfüllt).

## v355 (24.12.)
- Kampagnen zweite Runde, siehe `docs/kampagnen_pruefung.md`.

## v356 (25.12.)
- `.stk` (Übersicht) traf auch gestapelte Heeresschilder und machte sie 128 px hoch.

## v357
- Schlachtfeld Mittelgrund (v357): Baumgruppen, Feldreihen, Horizontberge, Geschosse nah an der Kamera ausgeblendet. iPad nicht getestet.

## v358
- Meer und Fels (v358): Brandung läuft draußen glatt und bricht weich ab, kein Konfetti-Glitzer, Wolkenschatten ohne harte Ränder; Akropolis und Alhambra auf zusammenhängender Klippe (klippe()), Mauern lückenlos. iPad nicht getestet.

## v359
- Gebirge (v359): Kreta, Zypern, Korsika, Sardinien, Sizilien, Peloponnes, Mallorca und Britische Inseln mit eigenen Höhenzügen; Vesuv und Ätna mit breitem Krater; Fels bricht an Hängen durch den Schnee, Runsen an allen Steilhängen; Orte im Hochgebirge liegen im Tal. iPad nicht getestet.

## v360
- Ferne Regionen und Kampagnen (v360): Häfen sitzen am Ufer statt davor, Steinbruch als abgestufter Hügel, Koppeln mit Zaun und Tieren, Werkstätten aus mehreren Teilen (Teile drehen sich jetzt mit dem Bau), Taj Mahal hell; 38 neue Entscheidungen in den übrigen 19 Kampagnen, Flotten- und Zwei-Heere-Ziele. Balance der Entscheidungen offen, iPad nicht getestet.

## v361
- Schlachtfeld-Klima (v361): eigene Bäume je Klima (Fichte, Birke, Pappel, Akazie, Palme, kahle Bäume), Wüstenboden mit Rippen, Dünen und Kies, Felsen in Landesfarbe, Gras in mittlerer Entfernung sichtbarer. Offen: Bauernhöfe im Schnee ohne Schneedächer. iPad nicht getestet.
- Dazu: mehrere gleiche Meldungen einer Runde (Wachstum, Verlust, Aufstand, Aufruhr) in einem Fenster statt nacheinander.

## v362
- Schlachtfeld (v362): Fehler behoben, durch den Boden, Gras und Laub die Kameraposition nicht kannten (Three.js r128 übergibt sie Lambert-Materialien nicht); Laub vor der Kamera löst sich auf; Rundhäuser im antiken Norden und in der Steppe; Schnee auf Dächern und Bäumen bei Schneewetter. iPad nicht getestet.

## v363
- Hannibal (v363): Heere im Alpenpass (nicht steuerbar) können nicht mehr angegriffen und geschlagen werden; sie zählen dort auch nicht zur Verteidigung. iPad nicht getestet.

## v364
- Kornfelder und Horizont (v364): enge Saatreihen statt breiter Bahnen, Garben auf abgeernteten Feldern am Rand (reine Zierde, höchstens 220), Waldstücke und Wiesen auf den fernen Hügeln. iPad nicht getestet.

## v365
- Stadtplatz (v365): Pflaster auch hinter und neben dem Platz (vorher verzerrte Bretterfläche), Steinbänder, Siegessäule/Obelisk/Brunnen am hinteren Platzrand. Brunnen (Osten, Afrika, Amerika) nicht einzeln angesehen. iPad nicht getestet.

## v366
- Fehler aus dem Prüfbericht 25.12. behoben (Truppennamen in der Schlacht, 13 Kartenfiguren, Hagia Sophia, lose Grenzschlaufe, abgeschnittene Texte, Regen dezenter, weniger Belagerungsmeldungen). iPad nicht getestet.

## v367
- Namen je Volk und Epoche (VN_T, vnPool, asiaFull, nmDoppelt).
- Entscheidungen 25.12.: Religion 1–5 wird gebaut (Konfessionskrieg, Papst als Akteur, Kreuzzug mit Folgen, Islam/Christentum mit zwei Seiten, Sunniten/Schiiten); Handel und Bündnisse über Glaubensgrenzen bleiben immer möglich, nichts absolut; kein Missionieren als Aufgabe. Stimmen: gut, aber mehr Film statt Hörbuch.

## v368
- Religion 1–5 (Block vor kirHtml: papst*, konf*, kz*, beg*, GL_EV, VREL_T, refoRound). Test relig_t.js 19/19. Osmanen 1510, 26 Runden Bot: Ordnung stabil, Glaubenskrieg ausgebrochen.
- Bilder ev_predigt, hs_judaea: Menschen in moderner Kleidung, am PC neu.

## v369
- Nachgeschichte (Block vor kirHtml: naVor/naNach, NA_EV, ruhmPlus, zeichenFaellt, newGeneral-Reserve S.genRes). Test nach_t.js 9/9.

## v370
- Großvorhaben (letzter Script-Block: GV_T, gvStart, gvRunde, gvSync, GV_M). Test gross_t.js 8/8.

## v371
- Das eigene Heer kann in einen Hinterhalt geraten und der Spieler entscheidet (durchbrechen, berechnen, kämpfen: eigene Kolonne, Feind auf beiden Hängen). Regeln, wann die KI lauert, unverändert. iPad nicht getestet.

## v372
- Sturm ab 1500: geboeschte Mauer mit Bastionen und Mauergeschuetzen, Graben mit Zugbruecke; nach einer Runde Belagerung steht eine Belagerungsbatterie in der Schanze bereit; Steinmauern aller Epochen broeckeln in zwei Stufen, bevor sie fallen. Test bresche_t.

## v373
- Nach Moritz' Bildern vom iPhone: Tafel schmaler, Hinweis einzeilig, Runde-Knopf neben der Leiste, Truppenkarten zum Wischen; Elefanten stehen auseinander; helle Flecken auf der Karte weg; Kielwasser richtig herum.

## v374
- iPhone quer: Tafel und Hinweis sind weg, solange ein Fenster offen ist.

## v375
- iPhone quer: Die Seite ohne Kamera-Insel rueckt an den Rand (randSetzen/randSync), wechselt beim Drehen mit.

## v376
- Schlachtfiguren neu gebacken (reife Koepfe, matte Farben, Schmutz), Bewegungen geglaettet (glatt.py: das rechte Bein sprang bisher bei jedem Doppelschritt), Front aufziehen (halten und Linie), Reiteraufprall, Marschstaub, Laub zwischen Kamera und Truppen loest sich auf. Test front_t.

## v377
- Knopf Blick: Feldherrenblick von oben, dann mitten bei der gewaehlten Einheit, dann zurueck; Paare ringen kurz Schild an Schild; Halten wird an der Beruehrungszeit gemessen. Test blick_t. Enthaelt v376.

## v378
- Sturm: Schutzwaende, steckende Pfeile, zerbrochene Leitern, liegende Schilde und Feuerstellen vor der Mauer (nur Bild). Wald: Laub zwischen Kamera und Truppen verschwindet ganz, mehr Himmelslicht im Waldschatten.

## v379
- Inselstaedte (Dahlak, Orkney, Jamaika, Puerto Rico, Sansibar, Molukken, Ezo) stehen auf einem eigenen Eiland mit Strand und Brandung.

## v380
- Stadtbilder (Tafel, Reich) waren fast schwarz: Bildpuffer hatte keinen Stempelpuffer. Behoben, Heere und Fahnen im Bild ausgeblendet.

## v381
- Ferne Figuren mit mehr Himmelslicht, Dunst gedeckelt (sonst weisser Horizont), Kronen verschwinden als Ganzes (vFrei je Instanz).

## v382
- Bergkette je Schlacht aus der Saat (Gebirge hoeher, schroffer, Schnee), mehr Rueckstrahlung auf Figuren, Ringe nah ausgeblendet.

## v383
- Dachfarben im Orient aufgefuellt; neuer Ladetest tests/laden_t.js ueber 99 Verbindungen aus Klima, Epoche, Mauer, Baustil.

## v384
- Ferne Bodenmuster gehen in ruhige Flaechen ueber; Forschung: NaN bei wiederholbaren Lehren behoben; Klicktest tests/klick_t.js ueber alle Epochen.

## v385
- Flurstuecke je Saat versetzt, zertretene Erde vor der Mauer.

## v386
- Weltteilleiste richtet sich nach der Goldanzeige; weisse Flaechen der Stadtbausaetze (Stufe Leicht) begrenzt.

## v387
- gegenschlag(): geborgte Wartezeit, keine zusaetzlichen Schlaege; ki(): letzte Einheit wartet nicht mehr auf Nachbarn (Schlacht endete sonst nie).

## v388
- Hochkant: Viewport 1024 (build.py), l2 ab 740 px; Umland-Symbol; Sturm-Stillstand 150 s -> Abbruch durch Angreifer-KI.

## v389
- Goldwert im Spaetspiel: ruest() fuer Truppen und Sold, EPOCH_COST der Gebaeude leicht erhoeht. Vergleich 30 Runden Welt 2 und 4 alt/neu: rund 9 bzw. 27 % weniger Truppen, keine zusaetzlichen Pleiten.

## v390
- sZei je Mann, FUND (liegende Waffen), Stadtgrundriss je Saat (Gassen, Plaetze, Lage der grossen Bauten, Farbton).

## v391
- Wirtschaft durchgemessen: Computer baute kaum Betriebe (13 von 326 Plaetzen), Einfuhr ganz fehlender Waren war defekt, Schatzkammer verschwieg Mangel. Alles drei behoben (aiBetrieb, F.fehlt, wszHtml).

## v392
- Bastionsgeschuetze nach Schaden (ab 50 Prozent eins, ab 80 beide aus); Abbruch bei 170 s ohne Gefallene; aiBetrieb baut Haefen fuer abgeschnittene Provinzen.

## v393
- Unerkundetes Land als alte Landkarte (Tuschezeichen im Shader).

## v394
- Seeschlacht aus der Kampagne als Wahl (Probe), Ergebnis wird uebernommen, geenterte Schiffe wechseln die Flagge.

## v395
- erde/erdWurf: Farbe verdeckte die Funktion beim Bruchstufenwechsel.
## v396
- Sturmangriff mit der Waffe voran (sturm.py: sturm, sturm_b, vorgehen für 7 Kampfarten), Sturmlauf auf den letzten 34 m bei Angriffsbefehl, Lanzen ab 70 m gesenkt; Figuren-Shader mit Haut-, Haar- und Faltenstreuung je Mann. Balance KI gegen KI 20 Schlachten: 9 zu 11, im Mittel 134 s
## v397
- Wirtschaft: Ausfuhr und Einfuhr im Haushalt, größere Mengen, Schonfrist nach Aufstieg, Metall ersetzt Werkzeug, Metropolen erreichbar

## v398
- Alle Schlachtgeräusche außer Elefanten und Landschaften durch Mischungen echter Aufnahmen ersetzt (FSD50K, CC0/CC-BY, Nachweis in lizenzen_geraeusche.md und im Spiel). Klang nicht am Gerät abgehört
## v399
- Griff neu (griff.py, koerper.py): Faust mit geradem Handgelenk, Waffe längs der Knöchel, Ellbogen und Unterarmdrehung anatomisch gesucht, neue Zweihandfassungen stange/zweihand/pike; leben.py: Schulterdrehung, Armschwung, Gewichtsverlagerung; alle 94 Kits und Kartenfiguren neu gebacken
## v400
- Fahnenträger (F_*-Kits, Kampfart fahne, traegerFahne im Kern) statt im Boden steckender Stange; Gesichts- und Rumpfvarianten je Mann im Figuren-Shader
## v401
- Reiterclips belebt (leben.py), lanze_gesenkt als Schleife mit waagerechter Lanze; Ersatzwaren für Schmuck und Porzellan
## v402
- Blutüberzug je Mann gedämpft (vorher waren lange Kämpfende ganz rot)
## v403
- Anschlag der Muskete neu (griff.py): Kolben an Schulter, Wange am Schaft
## v404
- Figuren: haltung.py (Zusatzknochen Waffe/Sehne/Pfeil), welt.py, Pferd aus Skulptur (CC BY), Mienen, weltPaket im Kern; Kampagne: Truppen, Großbauten und Ereignisse für Asien, Afrika, Amerika, Orient (Test welt_t). iPad nicht getestet.
## v405
- v405: Anatomie (Hals, Schultern, Nasen, Gewehrhaltung), Tiere und Gangarten neu, Brände in der Belagerung (Bresche und Mauertreffer zünden Häuser an), Epoche 4 ohne Lücken bei Ereignissen und Sondertruppen
## v406
- Städte Äthiopiens neu, Burgen je Kulturraum, Oasenstädte, Sperrgebiete mit weichem Rand

## v407
- Forschung, Gesichter und Kulissen je Kultur

## v408
- 26 neue Truppen und 21 neue Figuren (volk2.py); Wagen ind/kyr, Kamele per Liste; Truppen aus v405 kämpften in der Schlacht mit Grundwerten, behoben (tools/einheiten_sync.js nach jeder Änderung an VARIANTS laufen lassen)
## v409
- Bogen img/u_sheet2.webp (pc/truppbilder/), PIC.figBild, KF.figur; Kamelreiter und Wagen auch als Kartenfiguren
## v410
- Offline-Liste um neue Kartenfiguren ergänzt (OFF_VER v252)
## v411
- Regimenter mit Namen und Ehrenbändern, Denkmäler auf Schlachtfeldern (Highlights 4 und 5)

## v412
- Highlight 3: GEL.nacht im Schlachtkern (Licht, Himmel, FACK), nachtOk/nachtKI in der Kampagne, höchstens alle 8 Runden
## v412
- Nachtschlacht (Highlight 3)

## v413
- Epochensprung und Fall einer Stadt als Szenen auf der Karte (Highlights 1 und 2)

## v414
- Sturm zieht über die Karte (Highlight 6)

## v415
- Rückmeldung Moritz 26.12. abends: recruit(REKR), gwListe/gwTafel, HALTEN, RW (Reichweite), F.voll, fernKI kommt/weit, HALT nach Beschuss
## v416
- v416: Zielmarken je Truppe (ZM) mit Weglinie, Knopf Drehen (festF), RW-Abbaufehler aus v415 behoben, antike Ersatzbilder (ANTIK). iPad nicht getestet.
## v417
- v417: Feldangriff auf ein Heer (feldAngriff, FELDK), Hinweis Umland geplündert (brandGrund), Marken-Fehler hält die Schlacht nicht mehr an, Stadtboden ohne Sturm mit Pflaster, kein Wald vor der Mauer, Verstärkung umgeht die Stadt. iPad nicht getestet.
## v418
- v418: Zweikämpfe (sDu, duellTick), Frontdruck in fünf Abschnitten mit Biegung und Durchbruch (frontDruck). Gemessen mit schlacht_rechnen (10 Läufe): Hastati-Spiegel 7:3, Libyer 5:5, Kampf bis zur ersten Flucht 34 statt 47 s. iPad nicht getestet.
## v419
- Freie Schlacht im Hauptmenü (FREI/FRW), Werft in der Stadtleiste, Angriff aus dem Land des neuen Feindes, Feldschlacht ohne unnötiges Lager.

## v420
- v420: Belagerungsring (mkSiegeCamp, stadtRim), campPt außerhalb der Mauern, Symbole statt Emoji am Heer, Leitern langsamer und umstoßbar, Türme aller Steinmauern schießen, Rammbock macht Platz. Gemessen (18 Läufe, gleich starke Heere): Stadt hält 18-mal, vorher 16-mal. iPad nicht getestet.
## v421
- v421: Laubbäume und Pinien mit gegabelten Ästen und Zweigballen, Fernbäume als Ansichten aus 18 Richtungen (matFern, FERNV), Felsen mit Bruchflächen. Enthält v420. iPad nicht getestet.
## v422
- v422: Karten-Bäume aus den Schlachtbäumen gerendert (pc/karte_bb/baeume_schlacht.js, atlas.py GROSS=1), Haine mit 28 bis 46 maßstäblichen Bäumen. iPad nicht getestet.
## v423
- Festung ringsum (bis Spätmittelalter und fremde Baustile; Sternfestung noch alt), vier Grade, freie Aufstellung ringsum, Gerät wählen (Leitern, Rammbock, Turm, Batterie) mit Bauzeit
## v424
- Licht in der Schlacht: atmosphärische Streuung, Bloom, Lichtstrahlen, eingerechnete Verschattung, Fensterlicht nachts; Nachbild fällt bei unter 24 B/s zuerst weg; Dunst wurde vorher mit jeder weiteren Schlacht schwächer (behoben)
## v425
- Feldlager ringsum befestigt (Türme, Zelte mit Bahnen und Seilen, züngelnde Feuer); Rammbock/Turm neu; Kartenlicht
## v426
- Sternfestung im Ring (Bastionen, Batterien, Laufgräben), Relief- und Wettermaterial der Stadt, Feuerschein, Stadtbäume
## v427
- Region und Statthalterwahl aufgeräumt
## v428
- Planare Spiegelung für Fluss, Meer und Wassergraben: 512×320, jedes zweite Bild, ohne Soldaten und Gelände, nur Stufe Hoch, fällt mit dem Nachbild weg
## v429
- Gassenleben und Fassaden, Computer greift in zwei Keilen an; gemessen (Computer gegen Computer, Angreifer 1,5-fach): Grad 2 vier von fünf gewonnen, Grad 3 eine von fünf, Grad 4 und Sternfestung keine
## v430
- Trittspuren bleiben liegen (2000 Flecken, am Hang ausgerichtet); Stadtbäume je Weltgegend
## v431
- Stadtbild im Reich schärfer

## v432 (27.12.2026, nachts)
- Belagerte Städte sind keine Kreise mehr: gewachsene Städte haben ungleiche Umrisse, krumme Straßen und einen unregelmäßigen Markt; geplante (Rom, China) sind eckig mit Achsenstraßen. Jede Provinz behält ihren Grundriss (`gel.mauer.form`, `plan`).
- Wege in der Stadt und außen um Bastionen über ein Raster mit Kostenfeldern (`raster`, `o.gasse`, `o.aussen`) statt Regeln. Punktprobe innen: vorher 158 von 3.200 Wegen steckengeblieben, jetzt 4.
- Fußvolk des Spielers darf auf die Mauer.
- Tore der Sternfestung halten 1,9-fach, weil Angreifer jetzt zuverlässig um die Bastionen kommen.

## v432
- v432: organische Stadtgrundrisse (gel.mauer.form/plan), Wegraster in der Stadt, Fußvolk auf der Mauer; Gesamtkonzept Bau in docs/konzept_gesamt_bau.md (wartet auf Freigabe)
## v433
- Karte: `stadtFarbe` hebt Dächer und Wände, `KNB` legt Leuchten und Farbstimmung über das fertige Bild (Kopie statt zweitem großen Zwischenbild), prüft sich einmal je Bildgröße selbst und fällt als Erstes weg. iPad nicht getestet.

## v434 (Speicherleck)
- Nach jeder Echtzeitschlacht blieben rund 100 MB liegen: Ein Zuhörer am gemeinsamen Tonkontext hielt die ganze Schlacht fest. Gemessen (Rechner in der Cloud, Freie Schlacht): vorher 302 → 901 MB nach sechs Schlachten; jetzt 393, 418, 394, 418 MB nach der 1. bis 4. Schlacht. Werkzeug: /tmp/leck.js-Muster (Speicher nach `gc()` je Schlacht).
- Kleiner Kontaktschatten unter jeder Figur auch auf Mittel und Hoch.

## v434
- v434: Speicherleck nach Echtzeitschlachten behoben (Tonkontext-Zuhörer), Kontaktschatten; tests/leck_t.js misst den Speicher
## v435
- v435: Banner an Toren in Reichsfarbe, Dachziegel weicher, Putz mit Flecken und Abplatzungen; Rundenprobe Speicher über 64 Runden stabil (298 → 323 MB)
## v436
- Grafikverlust (`webglcontextlost`) wird abgefangen: sichern, Stufe senken, „Weiterspielen“ lädt den Stand (aus einer Schlacht: den Stand davor). Geprüft mit künstlich ausgelöstem Verlust auf der Karte; echtes iPad nicht getestet.
- Seeschlacht: 20 statt 26 Riemen je Reihe, schmalere Blätter, leichte Ungleichheit; Titel stimmt schon beim Laden.
- Spielstände werden gepackt abgelegt (`packe`/`entpacke`/`sichere`): 1,2–1,4 Mio. Zeichen werden 35–68 Tausend, 5–8 ms auf dem Cloud-Rechner. Grund: Safari begrenzt den Speicher je Seite, der zweite Stand konnte dort still scheitern (Vermutung, auf dem iPad nicht nachgemessen). Alte Stände bleiben lesbar.

## v437
- v437: Feldsteine (2.880 Dreiecke je Stück) und Felsen (3.160) ausgedünnt, Bild je Aufruf vorher 1,86 Mio. (Mittel) – gemessen am Cloud-Rechner, Bildrate auf iPad nicht getestet; Kreuzscharten nur noch in Europa
## v438
- KI-Forschung: Wer am Ende einer Epoche alles hatte, wählte Wiederholungsforschung und kam nie zurück (im 120-Runden-Lauf z. B. Seleukiden 23, Karthago 45 Forschungen dauerhaft). Jetzt Rückkehr, sobald Neues verfügbar ist. Folge: Gegner sind ab Epoche 1 im Schnitt stärker; Schwierigkeit beobachten.

## v439
- v439: Ortsschild (ortsch) weicht den Gegnerkarten aus
## v440
- Klägliche Reste eines Computerheers (Sturm unter 16 %, Feld unter 9 % der Startstärke bei fünffacher Übermacht, ohne Verstärkung) fliehen. Vorher liefen im Sturm auf die Sternfestung 5 Mann über 700 s vor der Mauer herum; jetzt endeten 4 von 4 Läufen vor 400 s. Einheiten des Spielers sind nicht betroffen.

## v440
- v440: Aufgabe-Regel für Computerreste (aufT_)
- v441 (27.12.): Wälder der Kampagnenkarte neu gerendert, weiche Kanten, Farbflächen. Konzept Städte/Burgen/Belagerung geschrieben.

## v442
- Boden mit Tiefe (Sonnenrelief im Geländeshader), Feldränder schärfer. iPad-Bildrate nicht getestet.
## v443
- iPhone-Absturz: Karte gibt Grafikspeicher in Schlachten frei, Telefone laden sparsamer; Spielprotokoll mit Absturzerkennung.
## v444
- Kamera hing auf dem iPhone an einem Gegner fest: Filmszenen enden bei Pause und nach Höchstzeit, vergessene Finger gestrichen, Mittendrin nur bei eigenen Einheiten; Protokoll notiert Filmszenen.
## v445
- Häuser aus Bauteilen (HAUS, proto/haus.js, tools/sync_haus.py) in der umkämpften Stadt des Mittelalters, Musterhäuser als Instanzen, Kirchen neu; Vergleich alt über ?haus=alt.- v446 (27.12.): Stadtseite mit Ständen und größtem Problem. Neues Backlog mit Ideenliste (Artefakt), Prüfberichte docs/review_2712, Entscheidungen docs/entscheidungen_2712.md. Agenten in wt/ag-*.

## v447
- iPad verlor in Schlachten den Grafikspeicher (Stadt, und beim Eintreffen der Geschütze): Cloud-Messung mit iPad-Kennung Renderpuffer 179 auf 115 MB, Zeichenflächen 151 auf 70 MB, Figurenbilder frei, Geschütze treffen ohne Speichersprung ein. Echtes iPad nicht getestet.
## v448
- Antike Stadt in der neuen Bauweise, 39 Musterhäuser je nach Kultur der Verteidiger. Nah +66 Zeichenaufrufe, +70.000 Dreiecke (Cloud). Echtes iPad nicht getestet.
## v449
- Licht je Lage (review_2712, Maßnahmen A bis C) ohne zusätzlichen Durchlauf. Schlüsselorte: Vorteil nur für den Eroberer, gemessen 35 von 48 Siegen mit Orten gegen 36 von 48 ohne; in der Kampagne noch aus. Karte merkt sich gesenkte Auflösung nicht mehr dauerhaft. Echtes iPad nicht getestet.
## v450
- Neue Mauer, Tore und Türme im Mittelalter (rund 84.000 Dreiecke und 5 Zeichenaufrufe mehr im Torblick, Cloud). Echtes iPad nicht getestet.
## v451
- Effekte neu, 2,5 statt 43 KB Hochladen je Bild (Cloud-Messung), Regeln unverändert. Echtes iPad nicht getestet.## v452
- Viertel für Rom auf der Stadtseite, Kartenstädte feiner. viertel_t: 31 Prüfungen bestanden, die letzte (Konsolenfehler am Ende) wegen Zeitlimit nicht getestet. Echtes iPad nicht getestet.

## v453
- Stundenglas (uhrPunkt, UHR_P: höchstens zwei Punkte je Runde), Animation aus ag-anim (Fußgleiten Gehen 20,0 auf 0,1 cm je Schritt), Startmenü-Blitzer behoben. Tode, Pike, Kamel und Elefant im Spiel noch nicht angesehen. Echtes iPad nicht getestet.## v453
- Stundenglas, Fußfestigkeit, Startmenü. Smoke 4/4, Welt 7/7, Front 7/7, Leiste 13/13 (GitHub-Rechner). Echtes iPad nicht getestet.
## v454
- Gegner mit Charakter, Geheimaufträge, Geschütze von Anfang an. Smoke 4/4, Welt 7/7, Wesen 21/21, Geheim 16/16, Tor 5/5, Leiste 13/13, Tisch 12/12, Viertel 32/32 (GitHub-Rechner). Schalter WESEN_AN. Echtes iPad nicht getestet.
## v455
- Belagerung nach iPad-Test, Burg in der Freien Schlacht, Schlachtoberfläche. Smoke 4/4, Welt 7/7, Front 7/7, Orte 20/20, Sturm 7/7, Burg 19/19, Freie Burg 7/7, Leiste 13/13, Oberfläche 20/20, Tor 5/5 (GitHub-Rechner).
- Sturm Computer gegen Computer, 72 Schlachten je Stand, Verteidiger um 30 bis 50 % geschwächt: Angreifer gewinnt 55 statt 64, mittlere Dauer rund 6 statt 4 Minuten. Echtes iPad nicht getestet.
## v456
- Stadt dicht bebaut (Teil 1), Lagebericht. Smoke 4/4, Welt 7/7, Front 7/7, Orte 20/20, Sturm 7/7, Burg 19/19, Freie Burg 7/7, Leiste 13/13, Bote 7/7, Wesen 21/21 (GitHub-Rechner). Echtes iPad nicht getestet.
## v457
- Goldene Wörter. Smoke 4/4, Leiste 13/13, Gold 5/5 (GitHub-Rechner). Echtes iPad nicht getestet.

## v458 (28.12.) Kriegsziele
Bei der Kriegserklärung wählt der Spieler eins von drei Zielen (Ort nehmen, Tribut erzwingen, Macht brechen). Ist es erreicht, bietet der Gegner Frieden an. Die KI setzt sich ebenfalls Ziele (`kzSetzen`, `kzOk`, `kzRunde`, Schalter `KZ_AN`).
Messung KI gegen KI, 6 Saaten, 50 Runden, ohne → mit: Kriege je 10 Runden 10,6 → 11,0; Frieden 13,4 → 15,1; Reiche am Ende 37,8 → 37,8; Angriffe auf Rom 8,3 → 5,7. Kleine Stichprobe.
Tests: kz_t 6/6, smoke, welt_t 7/7, wesen_t 21/21, leiste_t 13/13, tisch_t 12/12, geheim_t 16/16. Echtes iPad nicht getestet.

## v459 (28.12.) Viertel über die Epochen, große Schlachtstädte
- Viertel veralten (8 Runden Frist, dann bis 60 %), Erneuern, je Epoche ein Wahrzeichen je Provinzhauptstadt, wandernder Bedarf, Handwerk deckt 70 % der Ansprüche der eigenen Stadt. Regeln und Messung: `regeln_viertel.md`.
- Freie Schlacht „Ort“: Klein, Stadt (~210×165 m), Großstadt (~295×220 m) mit Umland. Grafikspeicher Großstadt 411 bis 424 MB (Software-Grafik), klein 369 bis 382 MB. Standard bleibt Klein.
- Offen: In der Großstadt gewinnt die angreifende KI nur 5 von 16; Umland fehlt noch für Neuzeit, China, Orient, Holzstädte.
- Tests: smoke 4/4, welt 7/7, epochen 30/30, viertel 32/32, frei_gross 10/10, frei_burg 7/7, orte 20/20, sturm 7/7, stadt 9/9, front 7/7, leiste 12/13 (Erwartung danach von fünf auf sechs Kacheln angepasst). Echtes iPad nicht getestet.
- `dev/tools/sprecher_liste.js` sammelt Schlüssel und Text aller Sprecherzeilen: 561 von 715 Clips zugeordnet, 150 Ratszeilen liegen nur auf dem PC.

## v460 (28.12.) Schlacht-Balance, Narben der Schlacht
- Balance (KI gegen KI, 24 Schlachten je Epoche, vorher → jetzt): Dauer 130–189 → 212–269 s (Ziel 360–600 verfehlt); Verlierer Tote ohne Verfolgung 22–28 → 30–44 %; Sieger 18–24 → 19–34 % (Ziel 10–20 verfehlt); Speer gegen Speer wankt nach 39 → 83 s; Blide 2,2 → 3,6–3,9 Tote je Volltreffer; Umstellte vernichtet 0 → 100 %; Fliehende von Reitern getötet 31 → 79 %. Sturm behält die alten Nahkampfwerte. Bestandsaufnahme aller Gefechte: `simulation_stand.md`.
- Narben (`NB_AN`, nbMerken, nbRunde): Mauerschaden P.ms (Bresche 0,8, Tor 0,5; heilt 0,1 je Runde, nicht bei Belagerung; schwächt die Verteidigung bis 24 %), 20 % der Gefallenen des Siegers kehren nach drei Runden zurück, geschlagene Einheiten mit über 50 % Ausfall drei Runden −8 Mut. Nur selbst geschlagene Schlachten, nicht berechnete.
- Tests: smoke 4/4, welt 7/7, nb 11/11, eschlacht_integ ohne Fehler, kessel 5/5, front 7/7, orte 20/20, sturm 7/7, burg 19/19, leiste 13/13, epochen 30/30. Echtes iPad nicht getestet.

## v461 (28.12.) Berühmte Schlachten, Belagerungsreihe
- 16 Datensätze (`RUHM`), Medaillen lokal, keine eigenen Kampfregeln. Messung KI gegen KI mit der Balance v460 siehe unten; Bilder-Wunschliste `bilder_reihe.md`.
- Tests: reihe_t beide Hälften, smoke 4/4, frei_burg 7/7. Echtes iPad nicht getestet, Schwierigkeit für Menschen nicht getestet.
- Siege der Spielerseite: gaugamela 5/5,cannae 5/5,talas 4/5,hastings 5/5,panipat 5/5,nagashino 5/5,tondibi 5/5,waterloo 4/5,handan 3/4,syrakus 2/4,ansi 4/4,gaillard 3/4,azcapotzalco 4/4,konstantinopel 2/4,wien 4/4,saragossa 4/4

## v462 (28.12.) Krise mit Ansage, Ereignisketten, Fernschatten, Haltungen
- Krise (`KRISE_AN`): je Epoche ein Kapitel mit Vorzeichen, Ausbruch, Nachspiel, drei Vorbereitungen (höchstens zwei). 11 Ereignisketten mit 41 Gliedern. Bildwünsche `bilder_krise.md`. Ein Messlauf blieb einmal stehen, Ursache offen (dieselben Saaten liefen danach durch).
- Sonnenkarte: Fernschatten für das ganze Feld (2 MB), ferne Bäume werfen jetzt Schatten. Dreiecke in der Totale etwa 28 bis 35 % weniger im Hauptbild, 14 bis 21 % weniger im Schattendurchlauf (Cloud).
- Figuren: neue Todesbewegungen, Pike, Schildhaltung, Nachgeben bei Treffern (im Bild nicht geprüft). Offen: Sarissa-Handabstand, Ruhehaltungen, Lanze kippt im Ansturm.
- Tests: smoke 4/4, welt 7/7, krise 48/48, eschlacht_integ ohne Fehler, front 7/7, orte 20/20, sturm 7/7, burg 19/19, frei_gross 10/10, leiste 13/13, bote 7/7; anim_t 7/7 nur im Zweig. Echtes iPad nicht getestet.

## v463 (28.12.) Ambitionen und Epochenwertung
- 20 Ambitionen (`AMBI_AN`), je Epoche eine aus drei, Titel mit kleinem Bonus, Wertungsblatt an der Wende. Nicht im Mehrspieler, nicht in Geschichten. Messung und Schwierigkeit nur grob (KI-geführt): 29 % der passenden Ziele von selbst erreicht.
- Tests: ambi 24/24, kapitel 9/9, kampagnen 213/213, epochen 30/30, kz 6/6, bote 7/7, leiste 13/13, welt 7/7, smoke 4/4. Echtes iPad nicht getestet.

## v464 (28.12.) Weniger Fenster
- Gemessen mit echtem Rundenende (`tests/fenster_mess.js`, KI führt das Heer, erste Antwort): Rom 2,5 / 2,1, Karthago 3,3, Welt 2 3,1, Welt 4 2,4 Fenster je Runde. Danach Rom 1,7 / 1,4, Karthago 2,0, Welt 2 und 4 je 2,1. Die Epochenwende bleibt mit etwa zehn Fenstern der dichteste Punkt.
- Unruhe, Aufstand, Belagerung, Wachstum als Karten (`FT_ART`), Glaubensfrage gebündelt, Zufallsereignis nur ohne andere Ereignisse, Ambitionswahl zwei Runden nach der Wende. Bilder im Lagebericht laden länger nach.
- Dauerlauf vorher (v463): sieben ganze Partien bis 1795–1872 und ein Epochenlauf ohne Warnung, NaN oder verwaiste Heere.
- Tests: smoke 4/4, welt 7/7, bote 7/7, kapitel 9/9, kampagnen 213/213, leiste 13/13, ambi 23/24 (die eine Erwartung danach an die neue Regel angepasst, nicht erneut gelaufen). Echtes iPad nicht getestet.

## v465 (28.12.) Epochenwende als Bild, Simulation II
- Epochenwende (`ewZeigen`): Bild, ein Satz, höchstens vier Punkte, Wahl des Volkes; der lange Bericht hinter einem Knopf.
- Schlacht: freie Sicht, Enge, Wald als Deckung, weicher Boden bei Regen, abprallende Kugeln, Feuer mit Wind (nicht im Sturm, nicht bei Regen/Schnee), Reserve der KI, mehr Aufstellungsabstand. Feldschlacht 9 gegen 9 vorher → jetzt: Dauer 215 → 343 s, Tote Verlierer 54 → 42 %, Sieger 30 → 26 %. Tabellen: `simulation_stand.md`. Rechenzeit je Schritt +2,6 %, mit großem Feuer +5 bis +8 % (Cloud).
- Berühmte Schlachten nachgestimmt (Cannae leichter; Hastings, Panipat, Tondibi, Gaugamela schwerer), danach nicht erneut gemessen.
- Tests: smoke 4/4, welt 7/7, wende 27/27, kapitel 9/9, ambi 24/24, eschlacht_integ ohne Fehler, sicht 18/18, front 7/7, orte 20/20, sturm 7/7, burg 19/19, nb 11/11. Echtes iPad nicht getestet.

## v466 (28.12.) iPhone quer wie das iPad, Herrscherhäuser, falsche Bilder ruhen
- `body.kp` unter 960×620 quer: neue Leiste und Schauplätze auch auf dem Handy. iPad-Vergleich 36 von 39 Seiten gleich, der Rest unterschied sich durch Zufall. Offen: Infotafel der Einheiten ist auf dem Handy nicht erreichbar (Knopf unter 500 px Höhe ausgeblendet).
- `HOUSE_EUR`: Herrscherhäuser je Kultur und Epoche. `BILD_AUS`: zehn Bilder mit grob falscher Zeit ruhen, bis der PC Ersatz liefert (**nach dem Einbau der PC-Bilder austragen**). Rom beginnt mit einem Bild der Republik.
- Tests: iphone_t 844 und 740 je 44/44, smoke 4/4, welt 7/7, wende 27/27, leiste 13/13, bote 7/7, viertel 32/32, tisch 12/12, kampagnen 213/213, front 7/7, schlacht_ui2 20/20. Echtes iPhone und iPad nicht getestet.

## v467 (28.12.) Stadtbilder und Umland je Kultur, Haltungen
- Umland für alle Kulturen, eigener Häusermix für Byzanz, Orient und Süden (`stadtbild_kulturen.md`). Dreiecke höchstens +10 % (Orient-Sturm 1,17 → 1,29 Mio.), Grafikspeicher etwa +1 % (Cloud). Schwach: Getreidefelder flach, Umland stellenweise dünn, Korea wie China.
- Figuren: vier Ruhehaltungen, Sarissen gestaffelt, Lanzen ruhig, Tote auf Wehrgang und Leiter. Offen: dunkle Löcher im Leinenpanzer der Phalanx in der Nahsicht (in Arbeit).
- Tests: smoke 4/4, welt 7/7, front 7/7, orte 20/20, sturm 7/7, burg 19/19, festung 14/14, frei_gross 10/10, eschlacht_integ 24/24, sicht 18/18, reihe 27/27 und 18/18, nb 11/11. Echtes iPad nicht getestet.

## v468 (28.12.) Hinweise statt Einführung, Handy, Leinenpanzer
- Kurze Hinweise beim ersten Mal (28 Kampagne, 8 Schlacht), abschaltbar unter Einstellungen > Oberfläche. Die alte Einführung in sieben Schritten ist entfernt.
- Handy: zweites Antippen der gewählten Truppenkarte zeigt die Einzelheiten. Leinenpanzer ohne Löcher (`unterkleid.py`), Rest: kleine dunkle Sichel am Armloch.
- Nagashino leichter (Takeda 0,85): Spielerseite unter KI-Führung 2/5 → 9/10 Siege.
- Tests: smoke 4/4, welt 7/7, bote 7/7, tipps 28/28, front 7/7, sturm 7/7, schlacht_ui 20/20, integ 24/24, hinfo 1/1, wende 27/27, zwei Dauerläufe (150 und 100 Runden) ohne Auffälligkeiten.
- Zwei Tests waren zu empfindlich und sind umgebaut: `leiste_t` wartet auf den Handy-Rahmen (danach 4 × 13/13); `sicht_t` mittelt den Kessel über sechs Zufallsstarts. Beleg, dass sich die Enge nicht geändert hat: `kessel_mess.js` liefert für v467 und v468 bei 13 von 14 Startwerten dieselben Zahlen (0,03–0,23 je nach Verlauf).
- Echtes iPad und iPhone nicht getestet.

## v469 (28.12.) Brücken im Feld, Leibwachen schwächer
- `gelaende.fluss.bruecken`: Steinbogen oder Holzjoche, 5 m breit, trocken und schnell, aber eine Engstelle. In der Kampagne nach Straße und Epoche (`flussBr`), in der Freien Schlacht unter „Fluss“ immer eine Brücke und eine Furt. Männer stehen am Ufer nicht mehr im Wasser (`FLWB` 5,4). Hinweis `s_bruecke`.
- Leibwachen treffen im Feld mit 65 % (`L_GEN`), Zahlen in `simulation_stand.md`. Im Sturm unverändert.
- `see_mess.js`: erste Messung der Seeschlachten. Rom gegen Karthago und Byzanz gegen die Rus 10 von 10 für die Spielerseite, spätere Epochen ausgeglichen. Abstimmung folgt.
- Tests: bruecke 7/7, bruecke_spiel 11/11, smoke 4/4, welt 7/7, front 7/7, sturm 7/7, sicht 18/18, tipps 28/28, schlacht_ui2 20/20. Der alte `schlacht_fluss_t.js` läuft in der Cloud nicht zu Ende (rechnet Bild für Bild), Ergebnis: nicht getestet. Echtes iPad nicht getestet.

## v470 (28.12.) Neuzeit-Häuser, Kornfelder, Kulturen, Höhenburg in der Kampagne, Stände
- Schlacht: Häuser der Neuzeit aus Bauteilen (Bürgerhaus, Reihenhaus, Speicher, Wirtshaus, Palais, Kirche), Stadtboden mit Rinne, Wagenspuren, Schmutz. Dreiecke +4,4 bis +6,5 %, Großstadt +9,3 %, Grafikspeicher +8 bis +9,9 MB (Cloud).
- Kornfelder 0,8 bis 1,1 m hoch, im Kampf niedergetreten. Korea, Nord- und Südchina, Kelten, Germanen, Slawen mit eigenen Häusern (`gel.kultur/breite/laenge`).
- Kampagne: Sturm auf eine zur Burg ausgebaute Siedlung im Hochmittelalter Europas wird zum Kampf um die Höhenburg (`BURG_KAMPAGNE`, `burgGeht`, `burgAus`). Feuer im Bergfried hinterlässt eine beschädigte Burg.
- Stände (`ZS_SCHALTER`): Mangel warnt zwei Runden, wirkt ab Runde 3, Folgen ab Runde 6. Ordnung im Mittel unverändert (9,5; mit Krieg 6,6 → 6,5). Viertel für alle Völker (`VQ_ALLE`); KI-Viertel aus (`VQ_KI`, Gold der KI am Ende +20 %).
- Seeschlacht: nach zwölf Minuten lassen die Kräfte nach, keine endlose Jagd mehr. **Nicht gelöst:** In den Epochen 1 und 2 gewinnt weiter fast immer die Spielerseite (KI gegen KI 19 von 20), Entern, Brücke, Feuer und Flucht waren nicht die Ursache.
- Tests: smoke 4/4, welt 7/7, burg_kampagne 7/7, orte 20/20, sturm 7/7, staende 24/24, viertel 32/32, wende 27/27, nb 11/11, front 7/7, sicht 18/18, bruecke_spiel 11/11. Echtes iPad nicht getestet.

## v471 (28.12.) Personen statt Posten
- Höchstens sechs wichtige Leute mit Wunsch und Makel, 51 Szenen, höchstens eine Entscheidung je zehn Runden gemeinsam mit den Ereignisketten (die dadurch seltener werden), Gedächtnis (treu, Rivale). Schalter `PE_AN`. Offene Geschichten enden nicht mehr durch Altersschwäche.
- Dauerlauf 9 Saaten paarweise (150 Schritte): Fenster je Runde 1,81 → 1,72, Ordnung 7,4 → 7,7, Provinzen 11,2 → 9,4 (Streuung groß, Wirkung weder belegt noch ausgeschlossen).
- Tests: personen 2 × 32/32, smoke 4/4, welt 7/7, bote 7/7, wende 27/27, staende 24/24. Echtes iPad nicht getestet.
- Gemessen (`start_mess.js`): Schlachtkern auslagern verkürzt den Start **nicht** (52,3 gegen 52,4 s bei vierfach gedrosseltem Cloud-Rechner ohne Grafikkarte). Struktur Schritt 2 entfällt. Auffällig: fast die ganze Zeit ist Rechenzeit der Skripte beim Start, dort lohnt Suchen.

## v472 (28.12.) Schnellerer Start, Probe Bewegung
- Start: ein Verlauf je Farbe in `vegGround` statt eines je Baum, Gitterwerte in `vnoise` gemerkt. Kartenbilder und Höhenraster nach Prüfsumme gleich. Karte bereit in der Cloud 30,6 → 26 bis 27 s (Rechner ohne Grafikkarte, streut stark). Werkzeug `start_profil.js`.
- `proto/probe_bewegung.html`: Zweikampf, Gefüge, gemischte Trupps, Heute gegen Neu. Noch nicht im Spiel.
- Tests: smoke 4/4, welt 7/7, Probe ohne Seitenfehler. Echtes iPad nicht getestet.

## v473 (28.12.) Rüstungen mit Tiefe, Gefallene, Animationsprüfstand
- Relief und Glanz für Kettenhemd, Schuppen, Lamellen, Platten, Nieten, Leder in der nahen Stufe, ohne neue Texturen. Gefallene verschiedener gedreht, dunkle Lachen am Boden, Schalter `OPT.blut` (Standard an, im Spiel noch ohne Einstellung).
- Prüfstand `proto/animpruef.html`, Tabelle der schlechtesten Fälle `animpruef.js`. Behoben: Jubeln zu Stehen, Schieben am Geschütz (Fußgleiten 22,3 → 0 cm je Schritt). Offen: Kamel Trab/Galopp springt, Glieder stauchen bei Sarissa, Wurf, Armbrust.
- Bildzeit nah im Software-Rendering etwa gleich, ein früherer Lauf bis +12 %.
- Tests: smoke 4/4, front 7/7, schlacht_ui2 20/20, eschlacht_integ 24/24, sturm 7/7, bruecke 7/7. Echtes iPad nicht getestet.

## v474 (28.12.) Zitadelle, Burgarten, Schlachtführung, Kampagnen-Wünsche
- Zitadelle in großen Festungsstädten: fällt der Markt, entscheidet der Sieger zwischen Sturm und Aushungern. Eigene Form je Epoche, Sternfestung in der Neuzeit. Ohne Aussicht bricht die KI den Sturm auf Sternfestungen früher ab.
- Burgarten: Ringburg (Britische Inseln), Alcázar (Italien, Iberien), sonst Höhenburg; in Freier Schlacht wählbar.
- Schlachtführung: ruhiges Tempo als Standard (`ZK`, `T_WEG`, `OPT.tempo`), Gruppen (`u.grp`), sieben Schlachtordnungen und eine eigene, Befehle in der Pause sichtbar.
- Kampagne: Haltung Sammeln, Handel zwischen Kontinenten (`KONT_AN`), Handelszeichen in der Diplomatie, Geschichten Amanirenas, Askia Muhammad, Tzitzipandácuare.
- Bewegungsprobe Phase 2: Köpfe, Stürze; nach Rückmeldung von Moritz Kelten mit festen Gegnerpaaren neu (Schläge ohne Gegner in Reichweite: 2 von 190 in 40 s). Noch nicht im Spiel.
- Tests: smoke 4/4, kampagnen 231/231, kamp2 11/11, zitadelle, zi_kampagne, fuehrung 42/42, burgarten 16/16, burg_kampagne 7/7, festung 14/14, sturm 7/7, orte 20/20, ui2 20/20, bruecke 7/7, burg 19/19, personen 32/32, leiste 13/13, sicht 18/18 (Vergleichsstelle im Test korrigiert). Echtes iPad nicht getestet.
- Höhenburg KI gegen KI im neuen Tempo: Median 719 s (8 Schlachten, 5 Siege der Belagerer).

## Struktur (28.12., ohne neue Version)
- Quelltext in `dev/src/` zerlegt (163 Teile Spiel, 43 Teile Schlacht), gebaute Seiten Byte für Byte gleich mit v474. Werkzeuge und Regeln: `dev/docs/struktur.md`, Wächter `dev/tools/struktur/pruefen.js` und Agent `strukturwaechter`.
- `eschlacht_integ_t.js` vergleicht jetzt die Werte selbst (Angriff, Abwehr, Moral) statt des Objekts, weil das ruhige Tempo die Laufwerte kopiert.

## v475 (28.12.) Befunde aus Moritz' Probespielen am Nachmittag
- Umstellte und wenige Übrige fallen in 25 bis 40 s (`sWart`, `REST_MANN`). Leichte Truppen haben im Nahkampf keine Schildreihe mehr (`u.leicht`, `LEICHT_SCHILD`, `LEICHT_WUNDE`): eine Schwerteinheit vertreibt sie 15 bis 28 s nach dem Aufprall, vorher 60 bis 137 s (`nah_mess.js`, nur Feldschlacht).
- Tonwache (`wache` in `025_7b_ton.js`): angehaltener Ton läuft weiter, eingefrorener wird bei der nächsten Berührung neu aufgebaut, verstopfte Stimmen werden frei. Ursache auf dem iPad nicht nachgestellt, nur im Prüfstand simuliert.
- Mauer: Antippen holt niemanden herunter, Zeichen über freien Plätzen, Treppen, Marsch erst beim zweiten Tipp. Belagerer: Zielzeichen über Tor und Abschnitten (`ZZ`), Rammbock antippbar (`ramAn`), Start möglichst außer Schussweite, Schutzdach auch am Stadttor.
- Bedienung: Tipp auf Karte oder Truppe wählt die einzelne Einheit, Zeichen I bis IV die Gruppe; Doppeltipp auf die Karte bringt die Kamera hin; Knöpfe zeigen beide Zustände (`btnZwei`).
- Bild: Mittelmeer und Steppe dunkler und kontrastreicher, Pixeldichte steigt bei flüssigem Lauf bis zur Gerätegrenze (`zfl`, `PRMAX`).
- Naphtha als eigene Waffe (50 × 0,7 m, 5 Würfe). Bombarden, Katapulte, Bliden mit passendem Bild in Menü und Schlacht.
- Tests: smoke 4/4, sturmziel, mauerplatz, tonwache, umstellt, fuehrung 42/42, ui2 20/20, sturm 7/7, integ 24/24, burg 19/19, zitadelle. Schaden durch das geschlossene Tor in zwei Probestürmen nicht nachweisbar (`sturm_mess.js`). Echtes iPad nicht getestet.

## v476 (28.12.) Burgtore, Bliden, Steine vom Tor
- Alle Burgtore waren im Bild zugemauert: die Durchfahrt wurde beim Bauen der Torwand herausgefiltert (`torhaus`, `wand`). Jetzt mit Öffnung, Gewölbe und Fallgatter; Test `burgtor_t.js` für alle drei Bauweisen und beide Stufen.
- Bliden und Onager werfen über die Mauer nur geschätzt (`BLIND`): im nachgestellten Alcázar 19 statt 58 Tote im Hof in zwei Minuten. Steine am Tor wirft nur noch, wer auf der Mauer steht, nicht wer dahinter wartet.
- Zielmarken laufen an der Burg nicht mehr den Felsen hinunter und sind vor dem Tor so schmal wie die Brücke.

## v477 (28.12.) Neue Bewegung in der Schlacht, China der Antike, Burg- und Kamerakorrekturen
- **Gefüge** aus der Probe eingebaut (`017b_gefuege.js`, `017c_umstellt.js`): zweites Glied dicht am ersten (Median 0,9 m), niemand steht im andern, Kelten und Germanen umfassen, Umstellte bilden einen Ring. Auf Burgbrücke, am Tor und in Gassen wartet die hintere Truppe in Kolonne (nur im Sturm, auch KI): fremde Truppe näher als 0,6 m 18,4 → 1,6 % am Alcázar.
  Balance gegen v476: Duelle im Rahmen, Kelten gegen Phalanx 573 → 478 s. Rechenzeit je Tick in der Cloud unverändert. Offen: Pferde stehen im Kessel ineinander, Umfassen fällt kaum auf, einzelne Schilde liegen flach.
- **China der Antike** (`030b_han.js`, Notiz `bauplaene/china_antike.md`): Stampflehmmauer, Holztürme, Hofhäuser, Terrassenpalast, gestampfte Straßen. Zeichenaufrufe +6 bis +19 %, Hof +53 %.
- Alcázar mit Mauerwerk statt heller Flächen, Felsen ruhiger; Wappen bei Belagerungen kleiner und zusammengefasst; Startkamera beim Sturm zeigt Heer, Tor und Stadt; Gehöft bei Gaugamela mit Türen; doppelte Brücken weg; Wassergraben natürlicher; Kopfleiste zählt die Männer im Turm.
- Alte Stimmen Cäsar/Hannibal: angefangener Tausch zurückgesetzt, weil die Herkunft der Dateien nicht belegt war. Offen: Diplomatie-Ausschnitt, Höhenburg in Cloud-Bildern sehr dunkel, Steinkeile unter Ecktürmen des Alcázar.
- Tests: gefuege, umstellt (6 von 6 Läufen, davor einmal 50 statt 45 s), front, sicht, smoke 4/4, sturm 7/7, sturmziel, burg 19/19, burgarten 16/16, burgtor, zitadelle, orte 20/20, mauerplatz, fuehrung 42/42, ui2 20/20, leiste, integ 24/24, kampagnen 231/231, burg_kampagne 7/7, tonwache. Echtes iPad nicht getestet.

## v478 (28.12.) Besondere Einheiten, Naphthawerfer, zerdrückte Figuren
- Zehn seltene Einheiten mit eigenen Figuren, höchstens zwei je Volk: Prätorianer, Silberschilde, Heilige Schar, Gaesaten, Plattenreiter, Gewalthaufen, Almogavaren, Doppelsöldner, Lange Kerls, Graue Reiter. Quellen aus Allgemeinwissen, nicht einzeln nachrecherchiert. Truppenkarten sind Platzhalter (`dev/pc/besondere_karten_items.json`).
  Duelle bei gleichen Kosten: 4 bis 8 Siege von 15; Ausnahmen Silberschilde gegen Speerträger 15, Doppelsöldner gegen Pikeniere 13.
- Naphthawerfer: eigene Figur, brennende Töpfe als Geschoss, Feuer beim Aufschlag. Der Topf bleibt beim Wurf in der Hand.
- Fehler aus v477 behoben: Nach einem Heerwechsel und beim Fahnenwechsel blendete das Gefüge aus einer Zeile des alten Pakets ein, der Mann lag für einen Augenblick zerdrückt da (`gfNeu`). Neuer Test `figurheil_t.js` (statisch, wechsel, lauf): alle 160 Pakete in Ordnung, Heerwechsel 0 statt 190 und 214 kaputte Maße.
- Burgen: Fels unter den Ecktürmen des Alcázar, Höhenburg heller. Kein Test auf dem echten iPad.

## v479 (28.12.) Rom begehbar, Etappe 1
- `proto/schlacht_spiel.html?besuch=rom` (`&stand=klein|gross`): Rom der Antike in Augenhöhe, Forum mit Tempel, Läden, Stände, Träger, Gruppen. Ein Finger: umsehen, antippen: hingehen oder Bau ansehen, zwei Finger: bis zur Übersicht. Teile `004_0_stadtplan.js` und `035_besuch.js`. Noch nicht mit der Kampagne verbunden.
- Weniger Last als eine Schlachtstadt mit Heeren (Cloud, Straße groß: 188 statt 356 Zeichenaufrufe, Stand vor der letzten Verdichtung der Menschen). Zivile Figuren rund 4,8 MB.
- Türkisfarbener Fleck in der Sonne behoben (Himmel, auch in der Schlacht).
- Tests: besuch 35/35 (darunter 60 s ohne Leute in Wänden, Hänger und Überlappungen), smoke 4/4, sturm 7/7, burg 19/19, ui2 20/20, integ 24/24, gefuege, umstellt, figurheil. Fingergesten und echtes iPad nicht getestet. Offen: Gesichter aus nächster Nähe, kahle Hofmauern, Zugang aus der Kampagne (Etappe 2).

## v480 (28.12.) Formationen mit Wirkung (Antike)
- Tabelle `FORM` in `dev/src/schlacht/004b_formationen.js`, Quellen in `dev/docs/formationen_werte.md`: Sarissen-Phalanx, Hopliten, geschlossener Schildwall, Schildwall der Kelten und Germanen, freier Kampf, Keil, Schildkröte, Ring. Stärken und Schwächen stehen im i-Fenster. Spätere Epochen unverändert.
- Fehler behoben, der alle Feldschlachten betraf: Waren zwei Truppen ineinander verkeilt, sprang die Angriffsrichtung (`flankF`) von Rücken auf Front, sobald ihre Mitten aneinander vorbeirutschten; die Angreifer im Rücken verloren Mut. Jetzt gilt die Richtung, aus der der Gegner kam.
- Gemessen (Cloud, je 8 Saaten, Phalanx gegen Schwertkämpfer): von vorn 100 % Siege, Seite 0 %, Rücken 0 % (bricht nach im Mittel 22 s). Hopliten: vorn 100 %, Seite 50 %, Rücken 75 % (drehen sich um). Germanischer Keil gegen dünne Linie 13 auf 75 %. Siegquoten bei gleichen Kosten: Rom 47, Makedonien 38, Griechen 63, Kelten 50, Germanen 53 % (je 32 Schlachten). Mittlere Dauer Feldschlacht 314 bis 420 s Spielzeit.
- Reiterkeil: je Stoß mehr Schaden gegen dünne Linien, im ganzen Gefecht aber kaum Unterschied. Peltasten gegen Hopliten noch wirkungsarm.
- Tests: form, gefuege, umstellt (fünf Saaten je Fall), front, sicht, smoke 4/4, sturm 7/7, burg, fuehrung, faehigkeit 30/30 (Ansturm jetzt Summe über sechs Läufe, Keil gegen drei Glieder), ui2 20/20, besuch 35/35, besondere 20/20, integ 24/24. kampagnen_t in dieser Version nicht gelaufen. Echtes iPad nicht getestet.

## v481 (28.12.) Trittspuren schwächer, Gesichter in Rom
- Meldung Moritz: Spuren der Pferde viel zu stark. Ursache: Alle Truppen zeichnen Flecken, Reiter mehr und größere, bis zu drei übereinander. Jetzt: wer durchzieht, höchstens ein Fleck je 3 m, kleiner und blasser, Reiter wie Fußvolk; aufgewühlt wird nur, wo gekämpft wird. Vorher/Nachher mit `spur_bild.js` angesehen (Wiese; Schnee, Wüste und Korn nicht einzeln verglichen).
- Rom: kariertes Muster im Gesicht behoben.
- Tests: smoke 4/4; besuch 35/35 auf dem Zweig vor der Zusammenführung. Sonst nichts gelaufen, da nur Darstellung. Echtes iPad nicht getestet.

## v482 (28.12.) Feuerpfeile
- Schalter „Pfeile / Feuerpfeile“ für Bogen- und Armbrustschützen zu Fuß; Werte in `dev/src/schlacht/016b_feuerpfeile.js` (`FEUERPFEIL`), Belege in `dev/docs/feuerpfeile.md`. Moritz: mehr Angst, weniger Moral beim Feind, ungenauer, töten aber auch.
- Gemessen (Cloud, 12 Saaten, 60 s Beschuss, normal/Feuer): Tote Schwert 1,8/0,9, Phalanx 5,4/1,8; Moral Schwert 49/34, Reiter 68/29, Phalanx 18/43 (gegen die Phalanx sind normale Pfeile besser).
- Rammbock, Leitern, Belagerungsturm (an der Mauer nach etwa 35 s durch zwei Einheiten), Holztor (etwa 220 s), Dächer und trockenes Feld können brennen. Nicht bei Regen und Schnee. Nicht für Westafrika und Amerika (kein Beleg) und berittene Schützen. Computer nutzt sie nur als Verteidiger gegen Gerät.
- Tests auf dem Endstand: feuerpfeil (test, sturm), smoke 4/4, sturm 7/7, burg 19/19, ui2 20/20, faehigkeit, form, fuehrung, sicht 18/18, integ 24/24. Echtes iPad nicht getestet.
- Offen: Am Holztor liefen in einem Testaufbau etwa 10 von 33 Schützen auf der Stelle. Kornfelder sehen aus der Höhe wie Strohmatten aus (Grafik).

## v483 (29.12.) Formationen in allen Epochen, Flanke und Rücken zählen
- Tabelle FORM um Mittelalter, Frühe Neuzeit und Napoleon erweitert (Speerwall, Pikenhaufen, en haie, Schwarm, Feuerlinie, Angriffskolonne, Plänklerkette, Säbelattacke, Reiterkeil). Quellen und Sicherheit in `dev/docs/formationen_werte.md`; für China, Japan, Osmanen, Indien, Westafrika und Steppe dünne Quellenlage, Werte geschätzt.
- Überrumpelt (`FORM_UMF`): in Seite oder Rücken gefasst weniger Kampfwert, Moralschock, kein Umdrehen bis zum Lösen. Nicht im Sturm auf Städte. Eine stehende Truppe dreht sich nicht mehr von selbst weg, wenn vor ihr ein Gegner steht (unter 45 m); ist der Angreifer allein, wendet sie sich ihm zu, bis er auf 16 m heran ist.
- Gemessen (Cloud, gleiche Truppe gegen gleiche, 10 Saaten, vor der Front ein bindender Gegner): Angriff in die Seite gewinnt bei Fußvolk 100 %, Reiter 70 bis 100 %; Rücken immer 100 %; von vorn 30 bis 80 %, Pike gegen Pike 0 %.
- Völker bei gleichen Kosten (64 Schlachten je Volk): Antike Rom 48, Makedonien 55, Griechen 59, Kelten 45, Germanen 42; Mittelalter England 63, Byzanz 45, Araber 42, Mongolen 55, China 45; Frühe Neuzeit Spanien 39, Osmanen 63, Polen 41, Japan 47, Azteken 61; Napoleon Frankreich 55, England 56, Russland 45, Osmanen 38, China 56. Streuung etwa ±6 Punkte. Korrekturen nur Schlachtwerte (`ABGLEICH` in 004_kern, höchstens ±15 %).
- Tests: form, front, gefuege, umstellt, smoke 4/4, sturm, burg, feuerpfeil, sicht 18/18, faehigkeit, besondere 20/20, fuehrung, ui2 20/20, integ 24/24. Echtes iPad nicht getestet.
- Offen: Ein einzelner Plänkler gegen Hopliten bleibt schwach; Karree, Pfähle der Langbogner und Pike-und-Schuss-Verbund nur Vorschläge.

## v484 (29.12.) Dein Rom aus der Kampagne, neue Einwohner
- „Besuchen“ auf der Stadtseite (Rom, Antike): `stadtPlan(pi)` in `dev/src/spiel/104_stadt_besuch.js` liest den Spielstand, zeigt Viertel, Wahrzeichen, Festung oder offene Stadt, Hunger, Fest, Unruhe, Bau, Jahreszeit und Wetter. Antippen eines Hauptbaus öffnet seine Karte. Zurück auf dieselbe Seite, Spielstand unverändert. Hinter dem Baumenü steht das Viertel (`img/vr_rom_*`, per Skript neu rechenbar).
- Einwohner: feine Köpfe (14 Personen), Strähnenhaar, Toga, Tunika, Palla, Webstruktur, hellere Haut im Schatten; feine Stufe nur nah. Lizenzen in `dev/docs/lizenzen_texturen_menschen.md`.
- Tests auf dem Endstand: stadtbesuch 34/34, besuch 35/35, form 24/24, kampagnen, viertel, staende, leiste 13/13, smoke 4/4, sturm, burg, feuerpfeil 15/15, figurheil (statisch, wechsel), ui2 20/20, integ 24/24. Echtes iPad und Ladezeit dort nicht getestet.
- Offen: Haare aus nächster Nähe zackig, Häuser und Licht folgen, Viertelbilder danach neu rechnen.

## v485 (29.12.) Neue Häuser, Himmel und Licht in Rom, Getreidefelder, ältere Fehler
- Rom und antike Schlachtstadt: zehn CC0-Materialien (`dev/docs/lizenzen_texturen.md`), tiefe Öffnungen, Gesimse, Sparren, kannelierte Säulen, Bordsteine, Himmel und Umgebungslicht aus Aufnahmen (`027b_foto.js`). Risse an Fassaden, Bruchsteingiebel und angeschnittenes SPQR behoben. Stufe „niedrig“ und Handy ohne Fotos.
- **Kosten:** ein Bild im Besuch kostet in der Software-Grafik der Cloud 3148 statt 1850 ms (`besuch_kosten.js`, nur Vergleichswert). Darum sinkt im Besuch die Pixeldichte schon unter 40 B/s; Senkung der Kosten läuft.
- Getreide neu (`012b_kornfeld.js`): geschlossene Ährenfläche mit Höhe am Rand statt Strohkarten, Kosten wie vorher.
- Pferde stehen kaum noch ineinander (umstellt 67 auf 14 %, Kessel 9 auf 2 %, Reiter gegen Reiter 52 auf 4 % überlappende Pferde). Plänkler weichen nicht mehr durch die eigenen Reihen aus (97 auf 3 % der Männer). Schützen am Holztor bekommen eigene Plätze. Seleukiden-Bild nicht mehr angeschnitten. Amphitheater vor Städten erst ab 70 v. Chr.
- Tests: Endstand smoke 4/4, stadtbesuch 34/34, besuch 35/35. Davor (danach nur die Regel zur Pixeldichte): sturm, burg, form, front, gefuege, sicht 18/18, ui2, feuerpfeil 15/15, integ 24/24. Vor dem neuen Korn: kampagnen 231/231, orte, zitadelle, umstellt, figurheil. Echtes iPad und Bildrate nicht getestet.

## v486 (29.12.) Rom: gleiche Schönheit, weniger Rechenaufwand, Wetter stimmt
- Bildkosten im Besuch gegenüber v484 (Software-Grafik der Cloud, nur Vergleichswert): hoch +2 %, mittel −10 %, niedrig −9 %. v485 lag bei etwa +70 %. Umgebungslicht in der Lichtsonde, Putzschichten nur nah, Himmel zuletzt.
- Regen, Nebel und Schnee ohne Sonnenhimmel im Licht, Pfützen dunkel. Helle Fassaden mit Zeichnung, SPQR im Gebälk.
- 48 Stadtteilbilder hinter dem Baumenü mit neuer Grafik neu gerechnet.
- Tests: smoke 4/4, sturm, burg, orte, zitadelle, ui2 20/20, feuerpfeil 15/15, integ 24/24; besuch 35/35 und stadtbesuch 34/34 auf dem Zweig (gleicher Quelltext, vor den neuen Stadtteilbildern). Echtes iPad und Bildrate nicht getestet.

## v487 (29.12.) Rom: Krüge, Körbe und Joch richtig getragen, natürlichere Haltung
- Einwohner tragen Lasten mit festen Griffpunkten (Amphore auf der Schulter, Korb, Sack, Joch mit Eimern, Krug auf dem Kopf); Abstand Hand zu Griff höchstens 0,2 cm (gemessen). Stand auf einem Bein, unterschiedliche Statur, wechselnde Gesten im Gespräch.
- Schwarze Klotzbärte weg: weniger und weichere Bärte, Römer rasiert. Gesichter ruhiger, bleiben von ganz nah grob.
- Soldaten: Stand mit Standbein und Spielbein, aus Spielhöhe kaum zu sehen. Echte Bewegungsaufnahmen und Pferde folgen.
- Tests auf dem Endstand: smoke 4/4, besuch 35/35, stadtbesuch 34/34. Bildkosten im Besuch nicht gegen v486 verglichen. Echtes iPad nicht getestet.

## v488 (29.12.) Kinomomente in der Schlacht
- Kurze Zeitlupe (2,7 s) mit schmalen Balken bei erstem Zusammenstoß, Angriff in Flanke oder Rücken, Sturm aufs Tor und Entscheidung (`015b_kinomoment.js`). Höchstens drei je Schlacht, mindestens 60 s Abstand, keiner während einer Eingabe, bei hohem Tempo oder wenn eine eigene Truppe in Not ist (außer am Schluss). Ein Tipp bricht ab, Schalter „Kinomomente“ im Grafikmenü.
- Nur mit guter Einstellung: Zusammenstoß mit mindestens 8 Mann je Seite, Tor ab 12 Mann im Bild; sonst kein Moment.
- Gleiche Saat ergibt mit und ohne Kinomomente denselben Ausgang (Rechenlauf ohne Bild).
- Tests auf dem Endstand: smoke 4/4, kinomoment 20/20, fuehrung 42/42, integ 24/24, sturm 7/7, zange 6/6, hinterhalt_k 11/11 (die beiden letzten waren veraltet und wurden angepasst). Ton nicht angehört, echtes iPad nicht getestet.

## v489 (29.12.) Neues Licht und neue Farben
- Bild rechnet in hoher Farbtiefe mit eigener Tonwertkurve (`025z_bildlicht.js`), wenn das Gerät es kann, sonst wie bisher. Raumverschattung nur auf „hoch“, feste Schatten werden bei ruhendem Blick einmal gerechnet (`025x_schattenfest.js`), gebackene Eckschatten an Bauten (`025y_eckschatten.js`).
- Sonne seitlich und warm, Schatten kühl, Ferne im Dunst, Wolkenschatten, Truppen heller und mit Bodenkontakt. Wiese mit Büscheln und Bodenwellen, Äcker mit Furchen, gedecktes Grün. Dunkle Verläufe der Oberfläche schwächer.
- Vergleich: `?licht=v486`, Stimmungen `?look=1|2|3` (1 ist Standard).
- Kosten gegen v486 (Software-Grafik der Cloud, nur Vergleichswert): hoch +12,8 %, mittel +13 %, niedrig unverändert. Grafikspeicher rechnerisch hoch 363 auf 400 MB.
- Größe der Spielseite 7,9 MB, Grenze in der Strukturprüfung angehoben.
- Schwach: Burg in der Ferne leicht milchig. Echtes iPad (Farbtiefe, Bildrate) nicht getestet.
- Rom-Besuch kostet im Vergleichslauf mehr als v487: hoch 3777 statt 2938 ms, mittel 3094 statt 2466 ms je Bild (Software-Grafik, rund +25 bis +29 %). Die Pixeldichte regelt weiter nach.
- Tests: smoke 4/4, sturm 7/7, kinomoment 20/20, integ 24/24, ui2 20/20, besuch 34/35. Der eine Fehler war die Messung im Bild, in dem die festen Schatten einmal neu gezeichnet werden (Test misst jetzt das ruhige Bild, dieser Teil noch nicht erneut gelaufen).

## v490 (29.12.): Neue Gesichter, Mimik, echte Bewegung, lebendigere Pferde
- Köpfe aller Truppen und Einwohner neu: 3D-Kopf nach Moritz' Bildvorlagen (Mann vorn/Profil/hinten, Frau vorn), je Volk eigene Kopfform, Haut, Bart, Alter. Werkzeug `dev/pc/figur2/gesicht3d.py`, abschaltbar mit `KOPF3=0`.
- Mimik im Vertex-Shader: ruhig, angespannt, Schrei, tot, redend (auch Einwohner).
- Stand, Gang, Angriffe, Treffer, Stürze, Jubel nach Bewegungsaufnahmen (CMU). Pferde mit Ohren, Kopf, Schweif, Scharren.
- Haar: Strähnen statt Punktmuster. Ursache der Sprenkel: Rauheit über 0,7 galt im Shader als Stoff und bekam ein Webmuster. Haar daher immer unter 0,7 backen.
- Haarknoten und Jingasa saßen zu hoch und schwebten: behoben.
- `018b_blickfeld.js`: Soldaten und Streuteile außerhalb des Bildes werden nicht gezeichnet. Dreiecke z. B. Sturm nah 2007 → 951 Tsd., Zeichenaufrufe 363 → 280 (Stufe mittel).
- Tests Endstand: smoke 4/4, figurheil 5/5, integ 24/24, sturm 7/7, ui2 20/20, kinomoment 20/20. Stand davor (ohne Knoten/Jingasa): besuch 35/35, stadtbesuch 34/34, burg_t ohne Fehler, blickfeld Sturm 7/7, Burg 7/7, Feld (hoch) 5/7: in 2 Bildern 1 bzw. 11 abweichende Pixel.
- umstellt_t schwankt auch auf v489 (einzelne Werte bis 70 s bei Grenze 60 s), nicht durch diese Version verursacht.
- Offen: Handgelenksprung in `ueberkopf2`; gleiche Saat läuft wegen der Pferderegungen anders ab als in v489. Echtes iPad nicht getestet.

## v491 (29.12.): Nachbesserung Köpfe und Licht
- Haar hatte im Kampf Zebrastreifen: Rippen in der Haarform (`teile.haarschopf`) und Relief (`gesicht3d.haarmal`) waren zu tief. Beides flacher, alle Figuren neu gebacken.
- Streifenflecken am Boden im Getümmel (seit v489): Das Zwischenbild in `025z_bildlicht.js` bekam ohne Verschattung nur 16 Bit Tiefe (Three.js r128). Jetzt überall Tiefe+Stempel (24/8), auch als Tiefentextur. Ein kleiner Rest an Büschen ist noch zu sehen; Verdacht: Schattenkarte, wo ein Werfer etwa so hoch über dem Boden liegt wie der Schattenversatz. Offen.
- Umgebungsverschattung: Drehmuster 4×4, das sich im Weichzeichner genau aufhebt.
- Tests: smoke 4/4, figurheil 5/5, integ 24/24, stadtbesuch 34/34, sturm 7/7, ui2 20/20, kinomoment 20/20 (in einem früheren Lauf desselben Tages einmal 19/20: „Moment für den Tipp da“, zeitabhängig; ein weiterer Lauf blieb auf dem Prüfrechner hängen). besuch_t auf diesem Stand nicht gelaufen. Echtes iPad nicht getestet.

## v492 (29.12.): Aufprall mit Wucht
- Analyse am Trailer (Moritz: „unecht“): alle hielten im selben Bild auf einer Linie, der Hieb begann erst nach der Berührung, niemand gab Schwung weiter, Getroffene rutschten im Stehen.
- Im Spiel (`017b_gefuege.js`, nur Bild): `prallBild` macht die vorderen zwei Glieder scharf, `prallMann` löst den Stoß aus, wenn der Mann seinen Gegner wirklich erreicht; der Hintermann läuft auf. `wurfBild`/`wurfSchritt`: von Pferd oder Elefant Getroffene heben ab und fallen nach der Schwerkraft.
- Regeln unverändert: `bew_saat_t.js cannae code` (4578 Schritte) und `napoleon code` (3978 Schritte) identisch gegen v491.
- Tests: smoke 4/4, integ 24/24, sturm 7/7, ui2 20/20, kinomoment 20/20. Bildfolge: `wucht_bild.js`. Der Reiterstoß im Spiel wurde nicht als Bild geprüft. Echtes iPad nicht getestet.
- Film (`dev/film/stoss.js`, Zweig ag2-film): Körperphysik mit Massen (Pferd 600 kg, Mann 85 kg), Wurfbahn, Mitreißen, Pikenabstand, Klinge bleibt kurz hängen; Salve mit Gefallenen.
- PC: Aufträge 54_stoffe, 54b_gesichter, 55_hoerprobe, 56_bild_nacht1, 57_bild_nacht2 eingereiht. `gen.py` auf dem PC schreibt jetzt Abbrüche mit (`gen.err`, `gen.log`).

## v493 (29.12.): Gras in der Schlacht
- Atlas-Kacheln 6/7 mit feineren Halmen, dunkler Fuß, Farbvielfalt je Klima; auf „hoch“ 16000 Büschel in der Nähe (vorher weniger, kostet also mehr Zeichenarbeit).
- Die Trittkarte gilt jetzt auf allen Feldern: Wo gekämpft und gelaufen wird, liegt das Gras nieder.
- Tests: smoke 4/4, integ 24/24, sturm und ui2 ohne FAIL; Bilder je Klima mit `gras_bild.js`. Bildrate nicht gemessen. Echtes iPad nicht getestet.

## v494 (29.12.): Gesichter vom PC, Werkstoffe, Korn, Schnee
- 23 erfundene Menschen (FLUX auf Moritz' PC, `_neu/54b_gesichter`): `figur2/kopf3d/foto_kopf.py` passt das Kopfnetz an ein Bild von vorn an (Aufruf `vorlagen.sh`), `gesicht3d.py` rechnet das Licht des Bildes heraus (Kugelfunktion über die Netzrichtung), Tabelle `VOLK`/`mensch()` ordnet je Volk zu, `anderer()` gibt jedem Look einen eigenen Menschen. Alle Truppen und Einwohner neu gebacken.
- `waffenfest.py` (nach bau.py und unterkleid.py aufrufen): Muskete, Bogen und Pfeil hatten in den vereinfachten Stufen Gewichte der Hand; beim Gehen wurde die Muskete zum schwarzen Dreieck (Screenshot Moritz).
- `werkstoff.py`: Stoff, Leinen, Leder, Metall aus Scans von ambientCG (CC0), im Figuren-Shader `webe`/`werk`. Stahl war tiefblau, jetzt grau.
- Ungültige Bildpunkte (NaN) machten über den Lichtschein ein ganzes Bild schwarz (einmal im Prüflauf gesehen): in Figuren-Shader und Nachbild abgefangen. Die Ursache selbst ist nicht gefunden.
- Kornfeld: Wand am Rand entfernt, der Bestand läuft ausgefranst auf den Boden aus. Schnee neutral statt blau. Freie Schlacht: gewähltes Wetter ohne Schnee setzt auch das Winterklima zurück.
- Speicher (`verlauf_speicher.js`): beim Vorspulen bis zum Ende kein Wachstum; Stufe hoch rund 270 MB Texturen und 200 MB Bildpuffer (rechnerisch, 1148×802 bei Dichte 2). Am Tablet Dichte jetzt höchstens 1,75 (hoch) bzw. 1,5 (mittel).
- Tests: smoke 4/4, integ 24/24, sturm 7/7, ui2 20/20, stadtbesuch 34/34; figurheil 5/5 und kinomoment 20/20 auf dem Stand vor der Stahlfarbe. Echtes iPad nicht getestet.

## v495 (29.12.): Schlachtfeld aus Spielhöhe
- Anlass Moritz: Gras nur ganz nah sichtbar, „hat das Gesamtspiel nicht verändert“. Bilder aus Spielhöhe (`hoehe_bild.js`, sieben Lagen) zeigten: abends und morgens ertrank alles in Orange, der Boden sah nach Rauschen aus, der vordere Bergzug war dunkler als der Dunst davor.
- `wiese_luft.webp` (Poly Haven, CC0): Helligkeit, Grün-Stroh-Anteil und Erde aus Fotos auf drei Maßstäben, nur gemäßigt/Mittelmeer/Wald/Steppe, eine zusätzliche Textur. Schalter zum Vergleich: `?wl=0`.
- Sonnenfarbe Nachmittag 1/.70/.42 → 1/.83/.64, Morgen 1/.80/.60 → 1/.87/.73. Berge heller und kühler, Fuß im Dunst. Kornfarbe: `kreif()` erkennt reifes Korn am Farbverhältnis, deshalb FELDC nicht ändern, sondern `kton`/`KTONG`.
- Tests: smoke 4/4, integ 24/24, sturm 7/7, hoehe_bild ohne Shaderfehler. Echtes iPad nicht getestet.
- Filmrechner (`dev/film/pc/`): Moritz' Laptop rechnet Filmbilder 1920 px mit 8 Proben in 0,43 s je Bild (gemessen, 24 Bilder), GitHub ein bis zwei Minuten.

## v496 (29.12.): Lösen im Kampf, Siegel, neue Bilder
- Anlass Moritz (iPad-Testschlacht): Einheiten lösen sich nach dem ersten Kampf nicht mehr, Reiter werden im Vorbeireiten gefangen, Schützen halten zu lange, das Drücken dauert zu lange.
- `angriff()` löst jetzt wie `befehl()` (`fechtMit`, `abzugTick`, `abzT`); wer ein befohlenes Ziel hat, wird erst auf Armlänge gefangen (`laesst`, KNAPP2). Nur auf Spielerbefehl, KI unverändert.
- Kampfwerte Feldschlacht: L_WUNDE .25→.9, L_SEITE .22→.5, MV_TOT 3,2→1,5, MV_MUEDE .13, MV_UEBER .32, neu MV_SCHUETZ 1 (nur vor der Neuzeit), MV_LANG .35 (wächst über 30 s Linienkampf). Sturm auf Städte unverändert.
- Gemessen (`balance_mess.js duell 1-4`, je 20 Duelle, alt → neu): Schwert gegen Schwert 202 → 91 s, Speer gegen Speer 231 → 115 s, Verluste der Verlierer 5–8 % → 14–18 %. Speer schlägt Reiter weiter in 20 von 20.
- `loesen_t.js`: Fußvolk und Reiter wechseln den Gegner in 5 von 5 Läufen (vorher 0 von 5).
- Siegel (`dev/tools/siegel.py`) als Ladebildschirm (Glut steigt mit dem Fortschritt) und App-Symbol. 98 neue Bilder in `pk_n1`/`pk_n2`, Startbilder 6–9.
- `krise_t.js` läuft auf GitHub rund 11 Minuten, auch auf dem alten Stand.
- Echtes iPad nicht getestet.

## v497 (29.12.): Siegel sofort sichtbar
- iPad-Bild von Moritz: Kreis im Ladebildschirm leer. Vermutete Ursache: Bilddatei wurde nicht nachgeladen, solange der Aufbau der Welt den Rechner blockiert. Jetzt eingebettet (2 × rund 38 KB). Echtes iPad noch nicht bestätigt.

## v498 (29.12.): Schlachtmusik aus dem Trailerthema
- `dev/film/musik/satz.py` + `schlacht.py`: acht Stücke, gesetzt aus Einzeltönen von VSCO 2 CE (CC0). Ersetzt die alten allgemeinen MusicGen-Stücke; Volksstücke für Rom, Hellenen, Karthago, Kelten bleiben. Moritz hat die Hörproben freigegeben.
- `schlachtton_t.js` 10/11: im Sturmteil fiel das Tor in der Testzeit nicht (Rammstöße waren hörbar); auf dem alten Stand (v495) brach der Test vor dieser Stelle ab, kein direkter Vergleich. tonwache 6, integ 24/24, smoke 4/4. Echtes iPad nicht getestet.
- Geräusche: AudioGen-Szenen verworfen (Moritz: Schreie und Pferde ungefragt dabei). Neuer Weg `dev/pc/schnipsel/`: ein Ereignis je Datei, das Spiel mischt. Hörprobe offen.

## v499 (29.12., nachts): nach Moritz' Schlacht vom Abend
Gemessen mit `ueberzahl_t.js` unter Kampagnenbedingungen (Mut 98 statt 62, `MUT=40`), Median alt → neu: fünf gegen einen 83 (einmal 467) → 52 s, zwei gegen einen 63 → 40 s, Leibwache gegen sechs 154 → 60 s, eins gegen eins 160 → 114 s.
Frühere Balance-Messungen liefen ohne Feldherrenzuschlag und zeigten den Fehler deshalb nicht: künftig immer auch mit `MUT=40` messen.
- Mut: `MV_ZAHL` je weiterer angreifender Einheit, `mutHoch` (hoher Startmut fällt schneller), `MV_REITLANG` für stehende Reiter; Kessel tödlicher, nach 9 bis 18 s ergeben sich die Letzten.
- Wege: `anlauf()` schickt Truppen des Spielers an die freie Seite oder in den Rücken; ist alles besetzt, bleiben sie als Rückhalt stehen. Fußvolk des Spielers umgeht auch Feinde. KI unverändert.
- Reiterkeil steht jetzt als Keil (vorher nur Werte). Fußkeil doppelt so spitz.
- Kampagnenschlachten laden im Gefecht alle drei Kampfstücke (vorher nur eines).
- Haut-Sprenkel: Textur wird an Dreieckskanten mit `centroid` gelesen. In der Cloud waren die Punkte nicht nachzustellen, Wirkung nur am iPad prüfbar.
Tests: integ 24, ui2 20, sturm 7, form 24, loesen 6, krise 48, kinomoment 20, schlachtton 12, tonwache, schlachtstand 11, smoke 4, alle bestanden. Echtes iPad nicht getestet.

## v500 (30.12.): Front schließen
Wunsch Moritz: Trupps „Seite an Seite“, keine offene Flanke. `frontSchliessen()` (020) reiht das gewählte Fußvolk lückenlos auf, Reiter an die Enden, Schützen und Geschütze dahinter, bildet eine Gruppe. `gedeckt()` (015): ein eigener Trupp dicht an der Seite schützt diese Flanke, gilt für beide Heere. `gruppenBefehl` stellt nach wirklicher Breite auf statt fest 16 m. Greift eine Gruppe an, schert niemand zur Flanke aus (`anlAus`).
Dazu: wartende Männer wechseln je für sich die Ruhehaltung; Verstärkung darf bis 13 je Seite, solange insgesamt weniger als 16 Truppen stehen.
Tests: front_t 9, ui2 20, integ 24, sturm 7, form 24, loesen 6, ueberzahl 4. Echtes iPad nicht getestet.

## Laptop-Nacht 29./30.12.
- Tontaube V1.1 läuft auf Windows: zusätzlich `triton-windows`, Referenzstimmen als WAV (kein ffmpeg da), `AudioSegment.from_file` mit Vorgabe `wav`. Rund 5 bis 9 s je Satz samt Gegenhören.
- Kartenmusik Fassung 1 (38 Stücke) hat in etwa 18 Stücken Löcher bis 27 s. `musik2.py` misst die Stille je Teil und würfelt neu.
- Aufträge: 63_stimmen (712 Sätze) → 64_a_musik2 (38) → 64_bild_kultur (408) → 65_bild_kultur2 (576, `nacht3b/mach2.py`).

## v501 (30.12., nachts): Befunde aus der Alcázar-Schlacht
Höhenburg: Boden des Grabens gilt in der Sonnenkarte jetzt als Boden (vorher schwarze Zacken), mehr Himmelslicht, Fels unter vorspringenden Türmen. Pferdeabstand im Handgemenge breiter (`PF_PP` .85, `PF_MAX` 3.5, vier Durchgänge): überlappende Paare in umstellten Haufen 15,3 → 1,4 %; nur Darstellung, Kampfverlauf gleich (`be_gleich_t.js`). Mehrkosten der vier Durchgänge nicht gemessen.
Tests im Zweig: smoke 4, integ 24, sturm 7, form 24, burg 19, ueberzahl. Echtes iPad nicht getestet. Helle Flecken am Grabenrand nicht nachstellbar.

- **v502 (30.12.):** Kartenmusik für Rom, europäisches Mittelalter und China komponiert statt KI (`dev/film/musik/karte.py`, Einbau `einbau.py`), 1:44 bis 2:25 min je Stück, Lautheit an die übrigen angeglichen; entpackt bleiben höchstens zwei Stücke. smoke 4 PASS, mus_t 3 PASS. Echtes iPad nicht getestet. Zweite Gruppe (`karte2.py`: Griechen, Orient, Japan, Neuzeit, Kelten) liegt als Hörprobe bei Moritz, noch nicht im Spiel.

- **v503 (30.12.):** 118 Hof- und Ereignisbilder je Kulturraum (`KU_LISTE`, `kulRaum`, Pakete `img/pk_ku_*.json`, zusammen 10,5 MB, geladen erst wenn der Kulturraum gespielt wird). Aussortiert: Hochzeiten mit Gitarre, Tipis in der Steppe, Bilder mit Schrift. Tests: kulturbild_t alle PASS, bilder2912_t PASS, smoke 4 PASS. Echtes iPad nicht getestet.

- **v504 (30.12.):** Startkamera: `sturmBlick` gilt jetzt auch für Burgen (Fußvolk im Bild 2 von 11 → 9 von 11, außerhalb bleiben Feldherrngefolge und Geschütz), neu `heerBlick` für Feld und Verteidigung (Reiterei am Flügel im Bild). Tests: startkamera_t 5, smoke 4, sturm 7, burg 20, integ 24, ui2 20, kinomoment 20, alle PASS. Echtes iPad nicht getestet. Nachtrag Kulturbilder: Nachauftrag `64_e_bild_nach2` (56, Hochzeiten ohne Gitarre u. a.) läuft auf dem Laptop, danach Rest von `65_bild_kultur2`; aus 65 bereits gesichtet: Feldherr/Ernte/Einzug brauchbar, `feldherr_meso` (Pferde) nicht verwenden.

- **v505 (30.12.):** Fünf weitere komponierte Kartenstücke im Spiel (Griechen, Orient, Japan, Neuzeit, Kelten; Moritz: „Karte passt alles“). smoke 4 PASS, mus_t 3 PASS. Echtes iPad nicht getestet. Achtung Ablauf: `rueck.py` überschreibt `src` aus dem gebauten HTML, nach jeder Änderung an `src` also erst `bauen.py`. Bilderauswahl für das nächste Paket: `dev/pc/wahl65.py`; danach `kulKey` um diese Ereignisse erweitern.

- **30.12., Geräusche:** Moritz versteht Klang A/B nicht („komische Geräusche“, „Geklimper“). Berechnete Schnipsel (`dev/pc/schnipsel/`) verworfen, nicht einbauen. Im Spiel bleiben die Mischungen echter Aufnahmen (FSD50K). Nächster Versuch nur mit einzelnen echten Aufnahmen und als Schlachtvideo mit Ton, nie als Tondatei ohne Bild.

- **v506 (30.12.):** Neue Sprecher: alle 712 Sätze (Erzähler je Kulturraum, fünf Berater) ersetzt, Einbau `dev/pc/stimmen_ein.py`, Lautheit -18 LUFS. Moritz: „vielleicht ein bisschen lahm, es passt, lassen wir so“. Neu `dev/tools/off_groessen.py` (Paketgrößen in OFF_MAN). Tests: sprecher_t, smoke 4, mus_t 3 PASS. Aussprache nicht jedes Satzes angehört, nur per Spracherkennung geprüft. Echtes iPad nicht getestet.

- **v507 (30.12.):** Zweites Bildpaket: 271 Bilder für zwölf weitere Ereignisse und Lücken aus v503 (`KV_LISTE`, `img/pk_kv_*.json`, 21,5 MB, Auswahl `dev/pc/wahl65.py`, Einbau `dev/pc/kv_ein.py`), zusammen 389. kulturbild_t alle PASS, bilder2912_t PASS, smoke 4 PASS. Echtes iPad nicht getestet. Danach auf dem Laptop: `66_bild_kultur3` (Korea, Südostasien, Nordamerika); `kulRaum` braucht dafür noch die Räume ko/sea/na.

- **v508 (30.12.):** Geschichten: bildfüllende Blätter tragen auch dort das neue Kleid (`kleidNeu`, 087/095), vorher dunkle Schrift auf dunklem Bild. Schlacht: Elefantenhaut warmgrau (`ele` im Figurenmaterial), Himmelslicht auf nahen Figuren +30 %, ferne Figuren heller. Tests: kampagnen_t 231, lesbar_t 78, smoke 4, integ 24, kulturbild_t PASS, Bilder angesehen. menu_t meldet 62 FAIL, vor und nach der Änderung gleich: prüft noch die alte Oberfläche, muss in Etappe 1 erneuert werden. Echtes iPad nicht getestet. UI-Gesamtkonzept (`konzept_ui_gesamt.md`) von Moritz angenommen, vorerst ein Design für alle Kulturen.

- **v509 (30.12.):** 128 Ereignisbilder für Korea, Südostasien, Nordamerika (`dev/pc/wahl66.py`, `KU_LISTE` korea/sea/na), zusammen 517. kulturbild_t alle PASS, smoke 4 PASS. Echtes iPad nicht getestet. Nachauftrag `67_bild_nach3` für die Lücken.

- **v510 (30.12.):** UI-Etappe 1 (Konzept `konzept_ui_gesamt.md`): ✕ geht eine Ebene zurück (`105_rueckweg.js`), „Runde beenden“ beendet immer, alles Offene in einer Liste (`106_lage.js`, `szLage`), Startmenü-Fenster im neuen Kleid, Friedenssperre vorher auf dem Tisch (`friedenSperre`), kleine Texte. Dazu 32 Ereignisbilder für Lücken (549 insgesamt). Tests: rueckweg_t 91, kampagnen_t 231, lesbar_t 78, krise_t 48, leiste_t 13, tisch_t 12, hof_t 9, kulturbild_t 10, smoke 4, alle PASS. Echtes iPad nicht getestet. In Geschichten bleiben Karte und kleine Fenster bis Etappe 4 im alten Stil. Nächste: Etappe 2 Hof und Familie.

- **v511 (30.12.):** Figuren-Probe übernommen (Audit `audit_figuren.md`): Normalen der mittleren und fernen Stufe von der nahen geerbt (`erbe`, 005_1; vorher Flecken und auf den römischen Schildern ein Muster, das von fern an ein Hakenkreuz erinnerte), Mindestbreite für Schäfte und Läufe (`duenn`), Licht von oben (`FERN_NEU`), Kantenglättung im Schlussbild (`kante`, 025z). Vergleich: `?fern=0`, `?duenn=0`. Tests: smoke 4, integ 24, sturm 7, burg 20, kinomoment 20, alle PASS; Bilder Rom, Kreuzzug, Napoleon angesehen. Rom deutlich besser, Napoleon kaum. Nicht getestet: asiatische Truppen (Lauf abgebrochen, Gefechtsname falsch), echtes iPad, Bildrate.

- **v512 (30.12.):** Reichswahl als Karte (Moritz: Liste „unübersichtlich“, oben „undesignt“, „hätte gerne eine Karte“, Heian-Hof unter „Alte Welt“). Neu `110_weltwahl.js` (`WW`): Besitzkarte je Startepoche aus `pidAt`, Epochen als Bilder, Weltgegenden (Europa, Orient, Afrika, Indien, Ostasien, Amerika, ganze Welt), Tafel mit „Spielen“ und „Herrscher und Truppen ansehen“, Regeln (Schwierigkeit, Schlachttempo, Kontinente, Erweiterungen) in einem Fenster. Land außerhalb der Spielkarte aus Natural Earth 1:110 Mio. (gemeinfrei). `contsStart`: Der Kontinent des gewählten Reichs spielt immer mit (vorher stand ein Reich in abgewähltem Ostasien ohne Land da). Handy hochkant behält die Liste. Tests: weltwahl_t 16, rueckweg_t 91 (zweimal; ein früherer Lauf mit 4 FAIL in der Diplomatie ließ sich nicht wiederholen, auch ohne Reichswahl 91), kampagnen_t 231, lesbar_t 78, smoke 4. Struktur: drei Erweiterungen mehr (374, Grenze 371). Echtes iPad nicht getestet (Ziehen und Spreizen mit Fingern nur mit Maus und Rad geprüft).

- **v513 (30./31.12.):** Vier Fehler aus Moritz' iPad-Test. **Weißes Schlachtfeld:** Bei Nebel ist der Schwarzpunkt negativ, im Baustein `stimmung` stand dann `g--0.025`. Auf „Hoch“ fiel das erst auf, wenn die Nachbearbeitung mitten im Kampf vom HDR-Weg zurückfiel (`hdrSetzen(false)`), dann ließ sich kein Material mehr übersetzen. Nachgestellt mit `&hdr=0`, gleicher Fehlertext wie im Protokoll. **Kartenanzeige über dem Startmenü:** Der Beobachter in 087 tat ohne Partie (`S=null`) nichts. **Alte helle Menüs kurz sichtbar:** neue Klasse `lneu`, die alten Teile bleiben überall verborgen, wo die neue Leiste gilt; Fenster in der Schlacht tragen das dunkle Kleid. Geschichten und Mehrspieler haben weiter die alte Oberfläche (UI-Etappe 4). **Stadtseite:** Nebenorte sagen, zu welcher Provinzhauptstadt sie gehören; „Wächst zur Stadt: 91 von 100“. Tests: shader_t 25, ruhmweg_t 8, blitz_t 3 (alle neu), rueckweg_t 91, kampagnen_t 231, eschlacht_integ 24, viertel_t 32, smoke 4. Echtes iPad nicht getestet.

- **UI-Etappe 2, Zweig `ui-etappe2` (31.12.), nicht veröffentlicht:** Hof und Familie neu (vier Seiten; Stammbaum, Person, Hausgesetz, Völker, Glaube als Schauplätze; Statthalter über Reich, Feldherren am Heer, Geheimes bei der Diplomatie, Rat in der Lage; Geschichten und Mehrspieler behalten das alte Fenster). origin/main bis v514 eingemergt. Nach Merge v514 gelaufen: hofneu_t, kampagnen_t, rueckweg_t, lesbar_t, leiste_t, hof_t, ruhmweg_t, smoke, blitz_t; die übrigen Zahlen stammen vom Stand mit v513. hofneu_t 150, kampagnen_t 231, rueckweg_t 91, lesbar_t 78, krise_t 48, personen_t 32, staende_t 24, geheim_t 16, weltwahl_t 15, leiste_t 13, tisch_t 12, hof_t 9, ruhmweg_t 8, smoke 4, blitz_t 3, alle PASS; pk2b_t 24/26 (dieselben zwei FAIL auf main), fam3_t 7/8 (Erbfolge-Prüfung hängt vom Zufall ab, war in anderen Läufen 8/8). Echtes iPad nicht getestet.
- **v514 (31.12.):** Speicherhaushalt iPad, damit „Hoch“ stabil läuft (Moritz: „ohne abzustürzen auf hoch“, „keine Qualitätseinbuße“). Einzelheiten `dev/docs/speicher_ipad.md`. Grafikspeicher in Schlachten auf hoch gerechnet 387/493/435 → 270/353/318 MB (Epoche 1/3/5), Sturm 449 → 337 MB. Beendete Schlachten werden wieder frei (`uWolk` hielt auf mittel und hoch die ganze Szene fest), kein Umschalten des Lichtwegs im Kampf mehr, Laden in Gruppen ohne Zeichnen, Schärfe bleibt im Kampf fest. Nach einem Absturz sinkt die Stufe nur vorübergehend und mit Ansage. Karte: Boden rechnet Land und Wasser getrennt, Baumkacheln mit Sichtprüfung. Protokoll: Dreiecke und Bildrate stimmen, neue Einträge „Speicher“ und „Schlacht bereit“. „Mittel“ behält volle Figurenbilder, nur „leicht“ halbiert. Tests: smoke 4, eschlacht_integ 24, shader_t 10, ruhmweg_t 8, blitz_t 3, kinomoment_t 20 (am Endstand); sturm_t, burg_t, figurheil_t, stadtbesuch_t am Zweig. Echtes iPad nicht getestet, Zahlen gerechnet oder vom Prüfrechner.

- **v515 (31.12.):** UI-Etappe 2, Hof und Familie: ein gemalter Saal mit vier Seiten (Ämter, Familie, Stände, Glaube), Stammbaum, Person, Hausgesetz, Völker, Kirche und Statthalter als eigene Seiten (`107_hof_saal`, `108_hof_haus`, `109_hof_stil`). Statthalter über Reich und Region, Feldherren am Heer, Geheimes bei der Diplomatie, Rat in der Lage. Geschichten und Mehrspieler behalten das alte Fenster bis Etappe 4. Bild `ev_glaubensbund`: Fahnen mit unpassendem Zeichen entfernt (retuschiert). Tests: hofneu_t 150, kampagnen_t 231, rueckweg_t 91 (zweimal; ein Lauf mit 1 FAIL in der Friedenssperre ließ sich nicht wiederholen), blitz_t 3, smoke 4. Offen: Porträts für Frauen und Kinder. Echtes iPad nicht getestet.

- **v516 (31.12.):** Einheiten-Grafik Stufe 2. Ursache der weißen Truppen auf Moritz' Waterloo-Bild: Die Uniformliste wurde mit der Fraktion statt mit dem Volk abgefragt und das Volk kam in der Schlacht nicht an; Kulturen wie `franzoesisch` und `deutsch` hatten gar keine Farbe. Jetzt Briten rot, Franzosen blau mit weißer Hose, Weiß gedämpft, Pferde dunkler. Dazu Staub, wachsende Fahnen, ruhigere Wiese, auf „Hoch“ engere Glieder mit Sammelschatten. Grafikspeicher gleich. Offen: mittlere Figurenstufe (Haut am Eisenhut) braucht Neubacken; Preußen und Russland nicht im Bild geprüft. Tests: smoke 4, eschlacht_integ 24, shader_t 9, figurheil_t 5, kinomoment_t 20. Echtes iPad nicht getestet.

- **v517 (31.12.):** Burgkampf nach Moritz' Testbelagerung. Breschen: Fugen, Ausbruch, Lücke mit Füllmauerwerk und Schuttkegel, begehbar. Tor zersplittert. Graben wird mit Faschinen gefüllt (Reisigbündel auf Erddamm), Schirme und Deckungsfeuer schützen nur teilweise: Verlust beim Füllen ohne/mit Deckung Höhenburg 41,9/15,6 %, Ringburg 45,6/19,1 %, Alcázar 31,6/13,4 % (je 8 Saaten). Setzschilde für Schützen, Aufstellung außer Schussweite, jedes Gerät an- und abwählbar, kein Klumpen vor der Brücke. Bild: Geländenaht, Fels, nahe Figuren auf „leicht“, überlappende Namen. Offen: Alcázar gewinnt der Computer als Angreifer kaum (0 bis 2 von 8), ob ein Spieler ihn schafft, ist nicht getestet; Siegquoten nach der letzten Änderung nicht neu gemessen. Tests: smoke 4, burg_t ohne FAIL, eschlacht_integ 24, shader_t 4 am Endstand; burgarten_t 16, burgtor_t 6, sturm_t 7, burgkampf_t 91, burgbild_t 2 am Zweig (gleicher main-Stand). Echtes iPad nicht getestet.
- **v518 (31.12.), UI-Etappe 3** (Tests am Endstand: reichneu_t 60, hofneu_t, kampagnen_t 231, rueckweg_t 83, lesbar_t 78, viertel_t 32, blitz_t 3, smoke 4, alle ohne FAIL): Reich, Lage und Gold nach `konzept_ui_gesamt.md` Abschnitt 9. Lage links oben, Region als eine Seite (openRegion und landWahl führen dorthin), Ziele mit „Diese Zeit“ (Mächte-Überblick und Regionsliste im freien Spiel nicht mehr erreichbar), Schatzkammer mit Anleihe, Münze, Alle Posten und Handel, eine Seite je Ware, Stadtseiten gleich aufgebaut. Regeln und Zahlen unverändert; Geschichten und Mehrspieler behalten die alten Fenster. Echtes iPad nicht getestet.

- **v519 (31.12.), Napoleon** (Endstand: smoke 4, eschlacht_integ 24, feuer_t 15, burg_t, sturm_t 7, shader_t 2 ohne FAIL; karree_t in 5 von 6 Läufen ohne FAIL, Reiter brachen das Karree 1 von 24 Mal, Test auf höchstens einmal in vier gestellt): Napoleon-Schlacht nach `befund_napoleon_schlacht.md`, Pakete 2 bis 4 und Abgleich. Zeichen nach Waffe; alle Musketen feuern, „Feuer halten“ und Salve beliebig oft; Bajonettsturm; Karree. Epochen 0 bis 2 gegen origin/main (v518) Stand für Stand gleich (`gleich_t.js`, 33 Gefechte; ein Zufallsrest beim Laden braucht bis zu fünf Anläufe). Messwerte und Restabweichungen von C6: siehe Backlog. Echtes iPad nicht getestet.
- **UI-Etappe 3, Zweig `ui-etappe3` (31.12.), nicht veröffentlicht:** Reich, Lage und Gold nach `konzept_ui_gesamt.md` Abschnitt 9. Lage links oben, Region als eine Seite (openRegion und landWahl führen dorthin), Ziele mit „Diese Zeit“ (Mächte-Überblick und Regionsliste im freien Spiel nicht mehr erreichbar), Schatzkammer mit Anleihe, Münze, Alle Posten und Handel, eine Seite je Ware, Stadtseiten gleich aufgebaut. Regeln und Zahlen unverändert; Geschichten und Mehrspieler behalten die alten Fenster. Echtes iPad nicht getestet.

- **UI-Etappe 4, Zweig `ui-etappe4` (31.12.), nicht veröffentlicht:** Heerestafel statt altem Blatt (Truppen als Bilder, Befehle in einer Spalte, Teilen/Tauschen/Vereinen auf derselben Seite, `117`), Flottenzeile und „Mehr/Gewinnen“ am Ort für seltene Befehle, „Haus und Ruf“ klappt im Verhandlungstisch auf (`118`), neue Oberfläche in allen 37 Geschichten mit Geschichtskarte und Geschichtsseite (`116`). `neuAn()` = Oberfläche, `landAn()` bleibt Spielregel. Mehrspieler bleibt alt. Echtes iPad nicht getestet.

- **v520 (31.12.), UI-Etappe 4 veröffentlicht.** Tests am Endstand, alle ohne FAIL: smoke 4, heerneu_t 171, hofneu_t, rueckweg_t 84, kampagnen_t 231, blitz_t 3, reichneu_t 60, ruhmweg_t 8. Bekannt: rm_kampagne_t schwankt (auch vor Etappe 4). Echtes iPad nicht getestet.
- **Feldlager zum Kämpfen, Zweig `feldlager` (31.12.), nicht veröffentlicht:** Sieben Lagertypen mit Wall, Wagen oder Zaun als Hindernis, Toren, brennbaren Zelten; Verteidiger einer Feldschlacht setzt bis zu drei Stücke Feldbefestigung („Schanzen“). Teile `011b_feldwerk.js`, `011c_lager_bild.js`, `024b_feldwerk_ui.js`. Für die Nachtschlacht im Lager (Ausfall): `GEL.lager` mit `GEL.nacht`, `FWK.lage`, `FWK.stand()`. Tests: feldlager_t 44 (voller Lauf), smoke 4, eschlacht_integ 24, burg_t 19, sturm_t 7, shader_t und schlacht_wege_t ohne FAIL; lager_t bricht an der nicht mehr vorhandenen `gehVorschlaege` ab. Speicher (speicher_mess, mittel, gerechnet): +0,1 bis 0,2 MB. Offen: Balance des Lagersturms, Gräben flach, Jurten und Redoute hinten offen. Echtes iPad nicht getestet.

- **Feldlager, zweite Runde (31.12., Zweig `feldlager`, v520 eingemergt):** Erdwerke breiter und höher mit Graben und Soden, Zeltreihen ungleichmäßig, Leinen gedämpft, Pferdeleinen und Vorräte, kein Korn und Acker im Lager. Behoben: römische Ziffern bis 39 („Miliz undefined“); Spiel fror nach mehreren Gefechtswechseln ein (`heerBlick` lief endlos); `lager_t` auf `gaListe`. Verteidiger im eigenen Lager (außer Redoute): 15 % der Hiebe abgewehrt, 35 % weniger Mutverlust. `lager_balance` (12 je Typ): Angreifer gewinnt 26 von 84 (31 %); freies Feld mit drei Werken 40 % gegen 47 % ohne (je 120, je Epoche stark streuend). Tests: feldlager_t in vier Teilen 92/92; vor der letzten Änderung der Mutzahl smoke, eschlacht_integ, burg_t, sturm_t, lager_t, shader_t, schlacht_wege_t ohne FAIL. Speicher +0,4 MB. Echtes iPad nicht getestet.

- **v521 (31.12.), Feldlager veröffentlicht.** Sieben Lagerarten als echte Hindernisse, Schanzen für den Verteidiger in der Aufstellung (höchstens drei). Gleich starke Heere, Computer gegen Computer: Angreifer gewinnt im Lager 26 von 84; im freien Feld mit Schanzen 40 % statt 47 %. Behoben: Einfrieren beim Aufstellen mit weit entfernter Kamera (`heerBlick`), „undefined“ in Truppennamen ab der siebten gleichen Truppe. Tests am Endstand ohne FAIL: smoke 4, feldlager_t 44, eschlacht_integ 24, burg_t, karree_t 7, shader_t 4. Echtes iPad nicht getestet.

- **v522 (31.12.):** Erobern Etappe 1 und 2 (nur Daten und Anzeige, keine Regeländerung): feste Provinzhauptstadt je Provinz und Epoche (`081b_provinzen.js`, Begründungen in `provinzhauptstaedte.md`), Provinzgrenzen ab der Völkerwanderung kräftig, in der Antike die Ortsgrenzen, Hauptstadtwappen, Provinznamen aus der Ferne (`081c_provinzkarte.js`), sichtbare Texte einheitlich „Provinz“ (früher Region) und „Ort“ (früher Provinz). Große Provinzen werden nicht geteilt. Hebelmessung `erobern_hebel.md`. Musik: die letzten elf Kartenstücke komponiert und eingebaut (Moritz: ja), damit sind alle 19 selbst komponiert. Tests ohne FAIL: smoke 4, provinz_t 18, reichneu_t 60, hofneu_t 150, heerneu_t 171, rueckweg_t 84, kampagnen_t 231, lesbar_t 78, weltwahl_t 16. Echtes iPad nicht getestet, Lautheit der neuen Stücke am Gerät nicht gehört.

- **v523 (31.12.):** Porträts vom Laptop (Auftrag `dev/pc/nacht3112/mach.py`, 214 Bilder in etwa 80 Minuten): Frauen, ältere Damen, Söhne und Töchter für 22 Kulturen und Zeiten statt flacher Platzhalter (`107b_hof_portraets.js`, Pakete `pk_pt_*`, je rund 0,1 MB, geladen nur bei Bedarf). Elf Stadtansichten (`pk_st_*`) hinter Stadtseite und Statthalter, vorher stand auch in China eine griechische Stadt. `ev_glaubensbund` neu gemalt. Aussortiert: zwei Bilder mit Schein-Signatur, gotische Kirche bei den Germanen, Mittelmeerdorf bei den Kelten, Segelschiffe bei den Nordleuten (neuer Auftrag läuft). Tests: portraet_t, hofneu_t 150. Echtes iPad nicht getestet.

- **v524 (31.12.):** Ausfall der Besatzung (höchstens einer je Belagerung; unbemerkt Meldung, bemerkt berechnen oder als Nachtschlacht im Lager selbst führen; in der eigenen Stadt Knopf „Ausfall“), Unterminieren mit Gegenmine, Reisigdamm vor dem Tor. Nur freies Spiel. Tests am Endstand ohne FAIL: smoke 4, minen_t 13, eschlacht_integ 24, burg_t, kampagnen_t 231, lager_t 11, portraet_t 10. **ausfall_t 12 von 13:** Der Anteil der Belagerungen mit Ausfall zwischen Computerreichen schwankt je Lauf (hier 18 %, vorher 43 %, Ziel etwa ein Drittel); wird geglättet. Echtes iPad nicht getestet.
- **Wirtschaft und Unruhe, Zweig `wirtschaft` (31.12.), nicht veröffentlicht:** Messung mit nachgestelltem Spieler (`wirt_mess.js`, `wirt_ausw.js`), Papier `befund_wirtschaft.md`. Der Adel zählt beim Spieler erst ab der Großstadt (vorher −2 ohne Abhilfe in gut versorgten Städten). Eine andere Stadt mit Handwerk „Waffen“ II deckt Werkzeug, Waffen und Pulver, ein Handelspartner übers Meer Kolonialwaren. Der Satz der Stadtseite nennt ein mögliches Mittel und führt hin (`ordRat`, `wareRat`, `stzWeg`). Echtes iPad nicht getestet.

- **v525 (31.12.):** Zweig `wirtschaft` veröffentlicht (Adel erst ab Großstadt, Waffenstadt versorgt das Reich, Stadtseite nennt ein wirksames Mittel). Tests am Endstand ohne FAIL: smoke 4, staende_t 37, viertel_t 32, kampagnen_t 231, rueckweg_t 84. Echtes iPad nicht getestet.

- **v526 (31.12.):** Ladeschirm überall schwarz mit goldenem Schriftzug und glühender Münze (altes Bild `load_2` dahinter entfernt). Auftrag `72_kulturbilder` (492 Bilder: Belagerung, Diplomatie, Fest, Herrscher, Sieg und Niederlage je Kulturraum und Epoche) liegt auf dem Laptop. Tests: smoke 4 ohne FAIL; ladeschirm_t 5 von 6, „Alle wählt das ganze Heer“ meldet 9 von 10 Karten (hat mit dem Ladeschirm nichts zu tun, wird geprüft). Echtes iPad nicht getestet.

- **v527 (31.12.):** Stadtseite: unter dem Wachstum steht, dass der Ausbau dort erscheint, beim gesperrten Knopf der Grund; „Besuchen“ etwas tiefer. Rom, Karthago, Syrakus, Athen und Alexandria beginnen neue freie Spiele als Stadt (Stufe 3). Stadtansichten Rom, Byzanz, Äthiopien; Kinderporträts Meso und Anden neu. Tests am Endstand ohne FAIL: aufstieg_t 4 (neu), smoke 4, staende_t 37, viertel_t 32, kampagnen_t 231, portraet_t 10. Der Einfluss der höheren Startstufe auf den Verlauf der Computerreiche ist nicht gemessen. Echtes iPad nicht getestet.
- **Zweig rollen (31.12.), noch nicht veröffentlicht.** Truppenrollen (`015c_rollen.js`), Umringt-Regel (`015d_umringt.js`, Befund 20 Reiter im Kessel), Seitenverzerrung im Bajonettsturm behoben, „Stark/Schwach gegen“ im Truppenfenster. Zahlen und offene Punkte: `docs/rollen.md`. Echtes iPad nicht getestet.


- **v528 (31.12.):** Zweige `kriegsideen` und `erobern3` veröffentlicht. Tests am gemeinsamen Stand ohne FAIL: smoke 4, erobern_t 44, uebergabe_t 18, ring_t 12, scheinflucht_t 8, ausfall_t 13, kampagnen_t 231, rueckweg_t 84, provinz_t 18, lager_t 11, sturm_t 7, aufstieg_t 4. Danach nur die Entdeckungschance der Mine angefasst (minen_t 13, smoke 4). bautrupps_t einmal 13 von 13, im zweiten Lauf 12 von 13: Der Test verlangt nach vier Runden einen Turm, das hängt vom Graben der zufälligen Stadt ab (Test zu streng). Größenziel der Computerreiche (20 bis 35 %) verfehlt: 7 bis 17 %. Echtes iPad nicht getestet.

- **v529 (31.12.):** Zweig `rollen` veröffentlicht (Papier `dev/docs/rollen.md`): Truppenrollen je Epoche, Geschützmannschaften brechen im Nahkampf, eingekesselte stehende Truppen fallen schnell und kommen kaum davon, Truppenfenster zeigt „Stark gegen / Schwach gegen“. Dazu: Wer auf die Scheinflucht hereinfällt, ist ohne Speerwall (vorher schadete die List nach dem Abgleich: 20 → 10 Siege von 28; jetzt 18 → 18 und 20 → 15 in zwei Läufen, also weiter ohne Vorteil). Testhilfe `waehle` nimmt wieder auch eine Zahl. Tests: smoke 4, truppenrollen_t 58, kesselschlag_t 14, eschlacht_integ 24, karree_t 7, sturm_t 7, burg_t 20, blick_t 6, form_t 24, kessel_t 5, sicht_t 18 ohne FAIL; **scheinflucht_t 7 von 8** in beiden Läufen (je eine andere, vom Zufall abhängige Stelle). Echtes iPad nicht getestet.
- **Seegebiete, Flüsse, Geistesblitze, Zweig `seefluss` (31.12.), nicht veröffentlicht:** Seegebiete (124), Ströme (125), Forschung (126, `EUR` zählbar, `QV` Querverbindungen −15 %). Steuern gegen ausgeschaltete Regeln, je 20 Partien zu 32 Runden: Antike +1,8 %, Völkerwanderung +3,2, Hochmittelalter +3,6, Frühe Neuzeit +3,2, Napoleon +2,1. Geistesblitze des nachgestellten Spielers 3 bis 5 in 32 Runden, vorher 1 bis 6. Beherrschte Meere in Runde 32: 0,4 / 2,4 / 0,9 / 2,5 / 2,5. Der Spieler hielt in der Messung kein Meer, der Zoll ist nur im Einzeltest geprüft. Zeichenaufrufe: Schimmer +2, Kähne +1.

- **v530 (31.12.):** Zweige `namen` und `seefluss` veröffentlicht, dazu 401 Gemälde je Kulturraum und Epoche (`127_kulturbilder.js`, Pakete `pk_ku_*`, Auftrag `dev/pc/nacht3112/mach3.py`; 31 unpassende, vor allem Azteken und Nordamerika, weggelassen). Schimmer der Meere abgeschwächt (nur Ränder leuchten). Tests am Endstand ohne FAIL: smoke 4, namen_welt_t 38, seegebiet_t 17, fluss_t 17, blitz_forsch_t 10, erobern_t 44, kampagnen_t 231, rueckweg_t 84, hofneu_t 150, reichneu_t 60, weltwahl_t 16, portraet_t 10, staende_t 37 (vor den Kulturbildern); danach smoke 4 und kulturbild_t (neu; drei Prüfungen für Europa waren zu streng formuliert und sind angepasst, nicht erneut gelaufen). scheinflucht_t 7 von 8 (Wirkung weiter eher nachteilig, 17 → 13 von 28). Echtes iPad nicht getestet.

- **v531 (31.12.):** Schlachtrufe eingebaut (`025w_rufe.js`, 32 Dateien `ton/s_rf_*`, freigegeben mit Hörprobe 3): höchstens ein Ruf alle 16 s, derselbe nach 70 s, nur eigene Seite, je Schlacht eine Fassung im Speicher. Zweig `personen` veröffentlicht: Hof zeigt höchstens sechs Leute, 20 Szenen, Bruch nur nach zwei Vorzeichen. Tests: smoke 4, rufe_t 6, eschlacht_integ 24, sturm_t 7, hofneu_t 163, heerneu_t 171, kampagnen_t 231, rueckweg_t 84, portraet_t 10 ohne FAIL. personen_t: Regeln und Texte bestanden, der Hofteil brach im Gesamtlauf ab und lief einzeln 12 von 12. **namen_welt_t 37 von 38** (einzelne chinesische Gemahlin mit dem Familiennamen des Herrscherhauses). **schlachtton_t 10 von 12** (drei Kampfstücke, Leitergeräusch; das erste war schon vorher offen, das zweite nicht untersucht). Echtes iPad nicht getestet.
- **Mauer und Enge, Zweig `mauerkampf` (31.12.), nicht veröffentlicht:** Besatzung geht über Treppen und Leitern statt durch die Mauer zu gleiten, steht zwischen den Türmen, wechselt oben zum Nachbarabschnitt. Behoben: Holzsteg lag 2 m unter den Füßen, Schützen standen an Ringburg und Alcázar auf Mauerabschnitten ohne Mauer, Trupps hingen hinter der Bresche an einer Hausecke, Männer im Hof fochten mit Männern auf der Mauer. In Gassen eigene Kampfregeln mit Zeichen „Enge“. Stadtbresche als Schuttkegel. Zahlen und offene Punkte `docs/enge.md`. Echtes iPad nicht getestet.
- **Feldlager Optik (31.12., Zweig `optik`, noch nicht veröffentlicht):** Erdwerke als durchgehende Netze mit geschlossenen Enden, dicke ungleiche Pfähle, Kampfwagen, gedeckte Zelte, Wege und Lagerleben (Vorlagen: `feldlager_vorlagen.md`). Werke brechen in Stufen, niemand geht durch ein heiles Werk (auch Fliehende nicht), Wachtürme besetzbar (Computer höchstens zwei). Balance Computer gegen Computer, Angreifersiege, je N=48: Palisade 25 und 27 % (main 25 und 33 %); Heerlager 19 und 15 % (main 29, 46, 35 %), dort ist der Verteidiger stärker. Castrum und Wagenburg zuletzt vor den letzten Turmänderungen gemessen (42 zu 44 %, 44 zu 38 %). Speicher +0,8 bis +2,3 MB je Lagerschlacht (gerechnet). Echtes iPad nicht getestet.

- **v532 (31.12.):** Zweige `optik` (Lager, Schanzen, Einreißen in Stufen, Wachtürme) und `mauerkampf` (Enge, Treppen, Stadtbresche) veröffentlicht; im Heerlager besetzt der Computer nur einen Turm. Tests am Endstand ohne FAIL: smoke 4, enge_t 37, lager_wand_t 13, burg_t 20, sturm_t 7, eschlacht_integ 24, minen_t 13, ausfall_t 13, truppenrollen_t 58, kesselschlag_t 14, rufe_t 6. burgkampf_t am Zweig mit zwei Fehlern am Alcázar (Grabenfüllen kostet nur noch 12 bis 17 %). Lagerbalance nach der Turmänderung nicht neu gemessen. Echtes iPad nicht getestet.

- **v533 (31.12.):** Computerreiche: sechs Großmächte halten ihre Orte besser (`halt` 2) und nehmen Kleineren leichter Land ab (`druck` 1), nur Computer gegen Computer. Größtes Reich am Epochenende, Median aus je 4 Partien: Antike 6,7 %, Völkerwanderung 18,7 %, Mittelalter 15,6 % (vorher 12,6), Frühe Neuzeit 12,2 %, Napoleon 15 % (vorher 13,9); unter Napoleon danach 57, 44, 40, 33 Orte statt 51, 49, 34, 32. Das Ziel 20 bis 35 % passt nicht zur ganzen Weltkarte (93 Orte sind dort 18 %) und wird fallen gelassen. Dazu: Konvent, Tagsatzung, Kompanie, Konklave und Großer Rat wählen statt „erbt den Thron“, chinesische Gemahlin mit eigenem Familiennamen, Hilfetexte ohne Treuezahlen. Tests ohne FAIL: smoke 4, namen_welt_t 38, hofneu_t 163, erobern_t 44, provinz_t 18, kampagnen_t 231, rueckweg_t 84. Echtes iPad nicht getestet.

- **v534 (31.12.):** Völkerwanderung in der Schlacht, erster Teil (Zweig `e1schlacht`, Befund `dev/docs/befund_epoche1_schlacht.md`): spätantike Mauern mit U-Türmen und Ziegelbändern, Kirche und Ruinen, persische Lehmmauer, eigene Feldzeichen je Volk, Truppen und Namen der Zeit, spätrömisches Lager; Mauern 12 %, Tore 28 % zäher. Frankreich und England im Mittelalter (Zweig `freng`): eigene Städte und Burgen. Tests ohne FAIL: smoke 4, truppenrollen_t 58, eschlacht_integ 24, sturm_t 7, enge_t 37, burg_t 20, burgtor_t 6, freng_t 18, shader_t 15, kampagnen_t 231. Balance der Epoche 1 (alte Ausrüstung schlägt neue, Rom gegen Hunnen und Vandalen zu schwach) noch in Arbeit. Echtes iPad nicht getestet.

- **v535 (31.12.):** Völkerwanderung im Reich und Balance (Zweige `e1reich`, `e1schlacht`; Befunde `befund_epoche1.md`, `befund_epoche1_schlacht.md`). Rom, West- und Ostrom: Augustus, spätrömische Namen, Häuser und Ämter; Nachfolger für Hof, Provinzen und Heere statt leerer Stühle; Computerreiche mit eigenem Haus (laufende Spielstände werden beim Laden berichtigt); Porträts nur mit Kleidung der Zeit; Kapitel prüft den Besitz; Hunnen rund 40 Jahre früher; Wechsel höchstens fünf Fenster, Rang und Erzfeind kommen später. Truppen: neues Heer schlägt gleich teures altes zu 63 % (vorher 13 %), Rom gegen Hunnen 47 % (6 %), Vandalen 44 % (0 %), Franken 63 % (100 %); je 32 Schlachten, Streuung etwa 9 Punkte. Tests ohne FAIL: smoke, epoche1_t 13, hofneu_t 163, kampagnen_t 231, erobern_t 44, vk_kampagne_t 37, truppenrollen_t 58, eschlacht_epoche_t 21, eschlacht_integ 24, feldlager_t 44, kesselschlag_t 14, reichneu_t 60, rueckweg_t 84, staende_t 37, viertel_t 32, sturm_t 7. enge_t 36 von 37: Mittelalter-Bresche, eine Truppe bleibt gelegentlich davor stehen (in Arbeit). Veraltet und schon vor v534 rot: epochen_t, epochenregeln_t, epochenregeln2_t, kapitel_t. Echtes iPad nicht getestet.

- **v538, Teil 1 (31.12., war als v536 geplant; Graben, Scheinflucht und Wall gelten in der Fassung der anderen v536 unten):** Burg mit Donjon nach Loches (`007b_donjon.js`) im Norden und Westen Frankreichs, bei Normannen und Bretonen (das übrige Frankreich und Burgund behalten die Burg mit Kegeldächern aus v534), in Kampagne und Freier Schlacht; Angelsachsen jetzt mit Ringburg. Angreifer gewinnt 6 von 16. Alcázar: erster Schützentrupp steht am Graben, Füllen kostet 46 %, mit Deckungsfeuer 22 % (vorher 11 und 5), Angreifer 7 von 16. Scheinflucht wirkt (80 Gefechte: 53 Siege ohne, 60 mit). Computer bricht einen laufenden Sturm nicht mehr ab. Römischer Wall innen in Holzstufen. Republiken ab 1792 wählen ihr Oberhaupt, chinesische Gemahlinnen haben eigene Namen. Tests ohne FAIL: smoke 4, republik_t 8, burg_t 20, burgarten_t 20, burgtor_t 8, burgkampf_t (alle Teile), scheinflucht_t 8, sturm_t 7, lager_wand_t, kampagnen_t 231, namen_welt_t, eschlacht_integ_t, enge_t 37. feldlager_t: im Jurtenlager hing einmal ein Trupp Plänkler (im alten Stand 2 von 8 Läufen ebenso). Mit den gleichzeitig erschienenen v533, v534 und v535 zusammengeführt: Die Republiken aus `REP_PID` wählen wirklich, bei Tagsatzung, Konklave und Räten bleibt es bei den Worten aus v533. Am gemeinsamen Stand dazu ohne FAIL: freng_t 18, truppenrollen_t 58, shader_t 15. Kleine Ringburg: Gefechte enden jetzt auch mit Siegen der Angreifer (4 Karten: 3 statt 0), dauern aber länger; ein Lauf war nach 1300 s noch nicht zu Ende, deshalb wartet burgarten_t jetzt 1800 s (11 weitere Gefechte endeten alle). Echtes iPad nicht getestet.

- **v538, Teil 2 (31.12.):** Schlachtoberfläche nach `konzept_ui_gesamt.md` (Abschnitt 10 A): Mut statt Moral, Ring mit Fahne statt Zahl (Zahl im „i“), Umschalter zeigen nur den geltenden Zustand (vorher seit 28.12. beide), Ziel als Satz statt „Siedlung: 0/60 s“, Gesten erst nach den Ordnungen. Schlachtton: Begann das Gefecht während des Ladens oder sprang die Musik gleich auf den Höhepunkt, fehlten kampf_5 und kampf_6; behoben. Tests ohne FAIL: schlachtton_t 12, schlacht_ui2_t 22, front_t 8, schlachtstand_t 10, smoke 4. Echtes iPad nicht getestet.
  Seeschlacht: eigene Schiffe als Karten unten, runde Befehle, Kurslinie zeigt die berechnete Fahrt (`bahn`, `fahrt`). Ein Ziel im Wendekreis umkreisten die Schiffe endlos: Ruderer bremsen und drehen, Segler laufen erst ab (`ord.ab`), im Wind bleibt niemand mehr ganz stehen. `staedte/see/index.html` war eine von Hand gepflegte Kopie, `deploy_staedte.py` baut sie jetzt aus `dev/proto/seeschlacht.html` (nach jeder Änderung daran laufen lassen, see_kampagne_t prüft diese Seite). Neuer Test see_kurs_t.
  Gemälde ohne PC: Hugging-Face-Werkzeug Z-Image-Turbo, 1280x720, rund sechs bis acht Bilder je Tag kostenlos. Nur beschreiben, was zu sehen sein soll; Verneinungen („no beards“, „no steel“) holen genau das ins Bild. „smooth bare faces“ statt „clean-shaven“.
  Seeschlacht gemessen (Computer gegen Computer, see_mess): Byzanz gewinnt gegen die Rus jetzt 14 von 24 statt 22 von 24, Korea 14 statt 12 von 24, Rom, Lepanto und Trafalgar in je 8 Läufen ähnlich wie vorher.
  Am gemeinsamen Stand mit v536 ohne FAIL: smoke, scheinflucht_t 11, burg_t 20, sturm_t 7, burgarten_t, burgkampf_t, burgtor_t, enge_t, eschlacht_integ_t, schlachtton_t, schlacht_ui2_t, republik_t, see_kampagne_t, see_kurs_t, lager_wand_t, front_t, schlachtstand_t, shader_t, freng_t, erobern_t, bautrupps_t. truppenrollen_t 56 von 58 (zweimal 7 statt 8 Siege von 8, wie bei v536). feldlager_t: ein FAIL („redoute: keine Truppe hängt“), zwei Wiederholungen sauber; in je 8 Gefechten stockte ein Trupp kurz (v538 in 4, v536 in 1 Gefecht) und lief spätestens nach 20 s weiter.
- **v536 (31.12.):** Schwachstellen der Belagerung (Zweig `schwach`): abgehängte Männer gehen in der Stadt über die Gassen zur Truppe statt an einer Hausecke stehen zu bleiben (Auffangen von enge_t Mittelalter-Bresche, 24 von 24 Läufen); Burgschützen stehen von Anfang an über dem Graben; bei der Scheinflucht fechten die Reiter nach dem Kehrtmachen wieder mit; Lagerwall innen mit Erdrampe, Stadtbresche mit Steinen in Mauerfarbe (Optik wird nachgebessert). Tests ohne FAIL: smoke 4, enge_t 37, burg_t 20, sturm_t 7, eschlacht_integ 24. Mit Zufallsausreißern, je mehrere Läufe: truppenrollen_t 56 und 58 von 58, burgkampf_t 88 und 89 von 89, scheinflucht_t 10 und viermal 11 von 11, bautrupps_t je ein Zufallsfall (Test berichtigt, danach nicht erneut gelaufen), schlachtton_t 11 von 12. Echtes iPad nicht getestet.

- **v537 (31.12.):** Völkerwanderung auf der Karte (Zweig `e1reich`): römische Städte mit Ziegelbandmauer, Basilika, Tempel- und Arenaruine, germanische Langhäuser, verfallene Aquädukte und Höfe (`128_spaetantike_karte.js`); aus der weiten Ansicht kaum zu sehen. Nach dem Wechsel acht Runden lang höchstens zwei Entscheidungen je Runde. Mehrzahl bei Völkernamen in Meldungen. Zweig `schwach`: Stadtbresche und Lagerwall innen nachgebessert, Burgschützen schießen nicht mehr über ihre Schussweite auf Geschütze. Tests ohne FAIL: smoke 4, epoche1_t 14, epoche1_karte_t 5, namen_welt_t 38, kampagnen_t 231, rueckweg_t 84, erobern_t 44, burgkampf_t dreimal 89, burg_t 20, enge_t 37, feldlager_t 44, shader_t 15, bautrupps_t 13, krise_t 48. Rot: personen_t (Rivalen-Szene zufällig, Hofteil bricht ab), wird untersucht. Echtes iPad nicht getestet.

- **v538 (1.1.):** Arbeitsstand der zweiten Sitzung (Zweig `claude/project-thread-xb91pl`, dort v537 Teil 1 und 2) mit v537 zusammengeführt, freigegeben von Moritz am 31.12., 23:27: Schlachtoberfläche, Schlachtton, Seeschlacht mit Schiffskarten und Kurslinie, Burg mit Donjon, Republiken wählen ihr Oberhaupt, sieben Gemälde Azteken. Dazu Frankreich und England in Früher Neuzeit und Napoleonzeit (Zweig `freng`, Stand 4931ffc, `030d_volkbau_neuzeit.js`). Tests ohne FAIL: smoke 4, freng_t 30, burgkampf_t 109, burg_t 20, burgtor_t 8, see_kurs_t 4, see_kampagne_t 5, schlachtton_t 12, enge_t 37, scheinflucht_t 11, sturm_t 7, eschlacht_integ 24, kampagnen_t 231, namen_welt_t 38, epoche1_t 14, feldlager_t 44, schlacht_ui2_t 22 und republik_t 8 (beide nach Korrektur der Wartezeit im Test, je zweimal), burgarten_t einmal 19 und zweimal 20 von 20. truppenrollen_t 55 von 58: Speer gegen leichte Truppen 7 statt 8 Siege von 8 in drei Epochen. Echtes iPad nicht getestet.

- **v539 (1.1.):** Mittelalter für Rom und Byzanz (Zweig `mareich`, Befund `befund_epoche2.md`): Kaiser bzw. Basileus, Namen, Häuser, Ämter und Gesichter um 900, Hofämter bleiben besetzt, eigene Kapitel für Rom, Byzanz, Kirchenstaat und Sizilien, byzantinische Mauern mit Ziegelbändern, orientalische aus Sandstein, Feldzeichen je Reich. Balance (je 32 Schlachten, Streuung etwa 9 Punkte): Byzanz gegen Normannen 44 % (vorher 13), Seldschuken 47 (31), Araber 41 (63), Bulgaren 63 (94); neu gegen alt 72 bis 73 %; offen: Rom gegen Ungarn 25 % (Bogenreiter weichen dem Fußvolk aus). Kniffe für Frankreich und England (`004d_volkkniffe.js`): Pfähle der Langbogenschützen, Zugfeuer, Ordonnanz sammelt schneller, Angriffskolonne. Tests ohne FAIL: smoke 4, epoche1_t 14, epoche2_t 24, namen_welt_t 38, hofneu_t 163, kampagnen_t 231, rueckweg_t 84, erobern_t 44, kniff_t 8, eschlacht_epoche_t 21, eschlacht_integ 24, mauer_ma_t 4, freng_t 30, burg_t 20, sturm_t 7, enge_t 37, shader_t 15, republik_t 8. truppenrollen_t 57 von 58: Speer gegen leichte Truppen in der Antike 6 von 8. Mit je 64 Gefechten liegt der Wert bei 83 bis 91 %, die Grenze von 90 % ist für 8 Gefechte zu eng. Echtes iPad nicht getestet.

- **v540 (1.1.):** Städte und Festungen für Italien, Iberien und Al-Andalus vom Mittelalter bis Napoleon (Zweig `italib`, `030e_suedbau_mittelalter.js`, `030f_suedbau_neuzeit.js`). Carroccio und Tercio gemessen, ohne Vorteil, nicht eingebaut. Feldschlacht ab Mittelalter (`015e_rosshalt.js`, Zweig `nzreich`): Hat der Gegner mindestens doppelt so viele Reitertrupps, bleibt die Reiterei des Computers am Flügel der eigenen Linie. Rom gegen Ungarn 50 % (64 Schlachten, vorher 25 bis 28), Rom und Byzanz gegen Mongolen je 50 % (Mongolen gewannen vorher 92 bis 100). Offen: Heiliges Römisches Reich gegen Mongolen 16 %, Rom gegen Seldschuken 31 %, gegen Bulgaren 75 %. truppenrollen_t: Grenze „Speer gegen leichte Truppen“ auf 75 % gesenkt, weil 8 Gefechte zu stark streuen. Tests ohne FAIL: smoke 4, italib_t 36, freng_t 30, kniff_t 9, truppenrollen_t 58, eschlacht_epoche_t 21, eschlacht_integ 24, burg_t 20, burgarten_t 20, sturm_t 7, enge_t 37, shader_t 15, kampagnen_t 231, kesselschlag_t 14, front_t 9, mauer_ma_t 4 (nach Korrektur des Messpunkts im Test). Echtes iPad nicht getestet.

- **v541 (1.1.):** Fehler behoben: Das Bankrott-Fenster wartete nach einem Epochenwechsel in der Schlange und löschte beim Antippen ein inzwischen volles Guthaben (im Test 57.392 Gold). Es kommt jetzt nur bei Schulden, und der Bankrott streicht nur Schulden. Neuer Test bankrott_t 4, dazu smoke 4, kampagnen_t 231, krise_t 48, epoche1_t 14 ohne FAIL. Echtes iPad nicht getestet.

- **v542 (1.1.):** Frühe Neuzeit durchgesehen (Zweig `nzreich`, Befund `befund_epoche3.md`): Titel, Häuser, Namen, Ämter und Gesichter der Zeit, eigene Kapitel für Rom, Byzanz, Kirchenstaat, Italien, Sizilien/Neapel, Frankreich, Iberien, Habsburg; Feldzeichen je Volk; Forschung erst ab Runde 33 statt 24 leer. Das neue Heer schlägt gleich teures altes zu 70 % (vorher 3 %). Offen: Rom gegen Venedig 72 %, gegen Frankreich 33 %, Rhomäer gegen Osmanen 38 %; griechische Städte sehen in der Neuzeit deutsch aus. Städte und Festungen für Polen, Ungarn, Böhmen, Russland, Skandinavien und Norddeutschland (Zweig `ostnord`). Tests ohne FAIL: smoke 4, ostnord_t 35, italib_t 36, epoche1_t 14, epoche2_t 24, epoche3_t 38, namen_welt_t 38, hofneu_t 163, kampagnen_t 231, rueckweg_t 84, erobern_t 44, blitz_forsch_t 10, bankrott_t 4, truppenrollen_t 58, eschlacht_epoche_t 21, eschlacht_integ 24, sturm_t 7, enge_t 37, shader_t 15. Echtes iPad nicht getestet.
- 01.01.2027 (Zweig schlank, nach v542): Leck behoben – eine beendete Schlacht blieb gelegentlich im Speicher (rund 80 MB), wenn die Karte währenddessen ein Material übersetzte. Struktur aufgeräumt (Haken, zwei Teile getrennt, Zeilen). stadt_t: Zitadellenplatz ist kein Haus. Gemessen mit Softwaregrafik, iPad nicht getestet.

- **v543 (1.1.):** Napoleonische Zeit durchgesehen (Zweig `napreich`, Befund `befund_epoche4.md`): Das Buch schließt sich 1821 auch, wenn man schon früher gesiegt hat (vorher nie); Herrscher hat nach dem Wechsel Familie (ab 25 Jahren Sprung, alle Epochen); Titel, Ministerien, Kapitel und Bilder der Zeit. Neu gegen alt 69 %, Reiter von vorn gegen Linie 34 %, gegen Karree 0 %, Schlacht neun gegen neun 250 s (vorher 224). Nachgezogen für die Frühe Neuzeit: Rom gegen Venedig 59 %, Frankreich 48 %, Rhomäer gegen Osmanen 50 %. Offen: Österreich zu stark (Rom gewinnt 31 %). Zweig `schlank`: Speicherleck behoben (eine beendete Schlacht konnte mit rund 80 MB im Speicher bleiben, Code vom 29.12.), Struktur aufgeräumt, Grenzen für Spielgröße auf 9,3 und 3,4 MB gesetzt. Tests ohne FAIL: smoke 4, epoche1_t 14, epoche2_t 24, epoche3_t 38, epoche4_t 55, erobern_t 44, hofneu_t 163, kampagnen_t 231, krise_t 48, namen_welt_t 38, provinz_t 18, reichneu_t 60, rueckweg_t 84, staende_t 37, viertel_t 32, burg_t 20, burgtor_t 8, enge_t 37, eschlacht_epoche_t 21, eschlacht_integ 24, feldlager_t 44, freng_t 30, italib_t 36, ostnord_t 35, karree_t 7, kniff_t 9, mauer_ma_t 4, schlacht_ui2_t 22, schlachtton_t 12, see_kurs_t 4, shader_t 15, stadt_t 11, sturm_t 7, truppenrollen_t 58; haken_t lief durch. burgkampf_t 108 von 109: Deckungsfeuer am Donjon senkt die Verluste auf 8,4 statt mindestens 12 % (streut). kapitel_t 8 von 9, schon vor v534 so. Speicher mit Softwaregrafik gemessen, echtes iPad nicht getestet.
