# Backlog – Imperium der Epochen 2

> **Zuerst lesen.** Kurz halten: nur Offenes. Verlauf steht in `docs/verlauf.md`, alles Ältere in `docs/archiv/backlog_bis_2026-12-27.md`.
> **Liste für Moritz:** https://claude.ai/artifact/EhfD9hHZ8gvTbkfnsr5gSe – dort trägt er Ideen und Entscheidungen ein (Datenbank `items`, Felder t Titel, n Text, s Status, b Bereich, w wichtig, m Notiz von Moritz).
> **Ablauf je Sitzung:** zuerst die Liste lesen (neue Ideen, Notizen im Feld m), dann arbeiten, am Ende Status in der Liste und hier angleichen. Ideen erst umsetzen, wenn Moritz sie freigibt.
> **Ableger Städte Roms:** eigener Backlog in `dev/staedte/BACKLOG.md`.

## Wartet auf Moritz
- **Mauer und Enge** (online seit v532, `docs/enge.md`): auf dem iPad ansehen. Offen: Höhenburg ist für den Angreifer schwerer geworden, Ringburg leichter.
- **Probeviertel noch einmal ansehen**: Das Punktmuster beim Überblenden ist weg. Bitte Seite neu laden und auf iPad und iPhone einmal messen: https://claude.ai/artifact/9VL8wL8jtrRh9xABTP6da1
- Spielprotokoll nach einer Schlacht schicken: Einstellungen, Grafik, Spielprotokoll, Kopieren. Zeigt Bildrate, Ruckler und Abstürze auf deinen Geräten.
- Seeschlacht ausprobieren: Steuerung und Tempo in der Freien Schlacht prüfen, bevor sie fest in die Kampagne kommt.
- Schwierigkeit beim Sturm auf eine volle Festung beurteilen: In Computerläufen hält die Stadt fast immer. Ist das zu schwer?

## Entscheidungen von Moritz am 31.12. (per Auswahl)
- **Erobern:** Mitfallen mit geschütztem Kernland bauen: ja. Frieden mit ganzer Provinz: ja. Ursache kleiner Computerreiche untersuchen und behutsam ändern, Ziel wenige starke Gegner: ja.
- **Kriegsideen nach Ausfall und Unterminieren:** Scheinflucht, Übergabe aushandeln, doppelter Belagerungsring (Tross nicht gewählt).
- **Personen statt Posten:** ja (höchstens sechs Leute, höchstens eine Entscheidung alle zehn Runden).
- **Kampagne:** Seegebiete beherrschen, Flüsse als Straßen, Forschung mit Geistesblitzen.
- **Elf Kartenstücke:** ins Spiel einbauen (vorher `python3 dev/film/musik/karte3.py /tmp/karte`).
- **Viertel und Wirtschaft, wörtlich:** „Es ist ok wenn die Aspekte sinnvoll greifen also muss ich zb noch in der Lage sein wirksam etwas gegen Unzufriedenheit zu machen und ich muss die wirtschaftlichen bedarfe erfüllen können. Das muss aber vllt grundsätzlich im balancing berücksichtigt werden.“ Auftrag: messen, ob der Spieler Unzufriedenheit wirksam beheben und Bedarfe decken kann, dann abgleichen.
- **Schlachttempo, wörtlich:** „Passt nur einzelenemtruppennwie Artillerie halten zu lange gegen Reiterei durch da stimmt das Schere Stein Papier Prinzip noch nicht.“ Auftrag: Rollen aller Truppen je Epoche messen und abgleichen, Geschützmannschaften brechen im Nahkampf schnell.
- **Reihenfolge:** Bauweisen Frankreich und England als Nächstes; Seeschlacht nach Erobern und Belagerung; Trailer erst, wenn die Grafik weiter ist; Mehrspieler-Oberfläche später. Fertige Pakete weiter ohne Rückfrage veröffentlichen, sobald die Tests grün sind.

## Gerade in Arbeit (Stand 1.1., 07:00, online v543)
- **Nur EINE Sitzung arbeitet am Spiel** (Moritz, 31.12., 23:27: „nicht unabhängig voneinander doppelarbeiten“). Das ist die Sitzung session_0126FgW6vSqHDHLcnyTPzJgP, die auf main veröffentlicht. Der Zweig `claude/project-thread-xb91pl` ist mit v538 vollständig enthalten: Wer von dort hier liest, beginnt bitte nichts Neues, sondern fragt Moritz. Vor jeder Veröffentlichung `git ls-remote origin` prüfen.
- Zurzeit läuft nichts. Alle fünf Zeitalter sind durchgesehen (v534 bis v543), Moritz testet.
- Danach: Städte für Balkan, Griechenland und Osmanen, Österreich in der Napoleonzeit abschwächen (Rom gewinnt 31 %), fehlende Gemälde (Listen in `docs/befund_epoche1.md` bis `befund_epoche4.md`), Eroberungsbild nach Kulturraum des Ortes statt des Eroberers (Murzuk zeigt eine deutsche Stadt).

## Online, aber mit offenen Punkten
- **Völkerwanderung (v534, v535)**: doppelte Landmauer Konstantinopels, germanische Holzstadt gleicht der keltischen, Wirtschaftskrise fehlt. Befunde `docs/befund_epoche1.md`, `docs/befund_epoche1_schlacht.md`.
- **Erobern nach Provinzen (v528, nur neue freie Partien)**: größtes Reich je Epoche 7 bis 17 %, Ziel 20 bis 35 % verfehlt. Offen: Sieg in Provinzen, Weltreich, Startwelten neu rechnen.
- **Seegebiete, Flüsse, Geistesblitze (v530)**: Forschung ab der Frühen Neuzeit läuft vor Epochenende leer.
- **Personen statt Posten (v531)**: `ev_person_bruch_n1` neu malen.
- **Wirtschaft (v525)**: Soll Vernachlässigung ab dem Hochmittelalter mehr kosten? (Moritz)
- **Napoleon-Schlacht**: Reiter von vorn gegen Linie 60 % (Ziel 25 bis 40), Schlacht mit 220 s etwas kurz (240 bis 360).
- **Frankreich und England (v534)**: Mittelalter (v534), Neuzeit und Napoleon (v538) fertig; keine eigenen Küstenforts und Ravelins.
- **Fehlende Gemälde Völkerwanderung (PC)**: Rom um 400 mit Basilika und Aurelianischer Mauer, Taufe in früher Basilika, zwei bis drei Männer mit Chlamys und Diadem.
- **Bresche und Lagerwall (v537)**: gerade Kante links am Mauerfuß, fleckige Steine, Aufgang wirkt wie Sandfleck. Höhenburg und Ringburg dauern Computer gegen Computer teils über 900 s. Scheinflucht bringt kaum Vorteil.
- **personen_t**: Hofteil allein grün (12 von 12), nach den anderen Teilen im selben Lauf bricht er ab; Rivalen-Szene hängt vom Zufall ab.
- **Mittelalter und Frühe Neuzeit (v539 bis v542)**: Balance außerhalb des Ziels: HRR gegen Mongolen 17 %, Rom gegen Seldschuken 33, Bulgaren 75, Venedig, Frankreich und Osmanen seit v543 im Ziel. Griechische Städte sehen in der Neuzeit deutsch aus. Vorschlag: Vormauer und gemauerter Graben für Konstantinopel, Kreuzkuppelkirchen.
- **Europas Städte**: Frankreich, England, Italien, Iberien, Al-Andalus, Norddeutschland, Polen/Ungarn/Böhmen, Russland, Skandinavien fertig (v534 bis v542). Offen: Balkan und Griechenland, Osmanen, danach Asien.
- **Fehlende Gemälde Mittelalter und Neuzeit**: Listen in `docs/befund_epoche2.md` und `docs/befund_epoche3.md`.
- **Veraltete Tests** (schon vor v534 rot, Spiel in Ordnung oder ungeklärt): epochen_t (UHR), epochenregeln_t (Verwaltungsgrenze zählt Besetztes halb), epochenregeln2_t, kapitel_t.

## Als Nächstes
- **Mauern, Tore und Türme in der neuen Bauweise**: Passend zu den neuen Häusern, mit echten Maßen.
- Boden der Stadt lebendiger: Pflaster, Rinnen, Schmutz, Marktstände und Karren aus dem Probeviertel in die umkämpfte Stadt übernehmen.
- Neue Häuser auch für Antike und Neuzeit: Hofhaus, Mietshaus und Tempel, später Bürgerhaus und verputzte Reihen.
- **Schlüsselorte in der Stadt**: Je Ausbaustufe ein bis vier Orte: Torhaus, Turm, Zeughaus, Kirche, Brücke. Jeder bringt seinem Besitzer einen Vorteil.
- **Burgen mit Ringen, Höfen und Bergfried**: Zuerst die deutsche Höhenburg. Bauplan ist fertig. Bergfried als kurzes Finale: Abzug, Feuer oder Sturm.
- Zitadelle in derselben Schlacht: Beginnt, wenn die Stadt fällt.
- Große Festungen nur in Provinzhauptstädten: Kleine Städte bleiben einfach befestigbar. Landburg ist ein Nebenort, den man gezielt ausbaut.
- Vier Viertel mit zwei Richtungen: Schritt 2 des Baukonzepts, Rom als Probe. Dazu werden Provinzhauptstädte wirtschaftlich wichtiger. Geld verlagern, nicht vermehren.
- Schäden bleiben nach der Schlacht sichtbar: Heilen von selbst, höchstens etwa zwei Runden Einkommen der Stadt.

## Später
- Zufriedenheit nach Ständen: Schritt 3 des Baukonzepts: Mangel wirkt langsam und mit Vorwarnung.
- Baukonzept für alle Völker und die KI: Schritte 4 und 5, danach Ruf und Erbe der Städte.
- Frankreich und England, dann Italien und Iberien, dann Osten und Norden: Eigene Bauweisen und eigene Kniffe im Kampf. Baupläne sind fertig.
- Japan mit eigenem Belagerungsspiel: Steinsockel erklettern, Knicktore, Hauptturm.
- China, Korea, Arabien, Persien, Indien, Afrika, Südostasien, Amerika: Baupläne liegen vor, viele Maße geschätzt. Vor dem Bauen je Gegend nachprüfen.
- Städte auf der Karte feiner: Näher am neuen Schlachtbild, auch in den späteren Epochen.
- Staub, Funken und Rauch auf die Grafikkarte: Entlastet den Prozessor in großen Schlachten.
- Rüstungen mit mehr Tiefe: Rest der Lichtliste vom 26.12.
- **Trailer 5** (Moritz 28.12.: „richtig stark … AAA-Game“): Drehbuch `dev/docs/drehbuch_trailer5.md`. Drehen, sobald die neue Grafik in main ist. Fassung A mit Schrift ohne PC, Sprecher danach vom PC. Stand 29.12.: Technik und Rohschnitt (60 s) im Zweig ag2-film (`dev/film/`), voller Dreh etwa 35 bis 46 Rechnerstunden, wartet auf Moritz' Urteil zum Rohschnitt.
- Gemalte Gesichter für Bauern und Bürger: Braucht den PC.
- Familien- und Hofszenen in antiker Kleidung malen: Bis dahin zeigt das Spiel Ersatzbilder. Braucht den PC.
- Sturm auf Sternfestungen dauert zu lange: Computer gegen Computer oft über 700 Sekunden.
- Rom-Kampagne vom Stadtstaat zum Herrn des Mittelmeers: Entwurf liegt vor, Umfang noch nicht entschieden.

## Große Projekte (Moritz, 28.12.)
1. **Deine Stadt wird echt** (freigegeben): Karte, Stadtseite und Schlachtstadt werden ein Ort. Von der Karte in die Straßen fliegen, eigene Bauten und Wahrzeichen stehen wirklich dort, Leben auf der Straße, Belagerung in genau dieser Stadt, Schäden bleiben. Zuerst Probe: Rom in der Antike. Start nach der Struktur-Umstellung.
   - Idee Moritz 28.12.: im Baumenü ist hinten der passende Stadtteil zu sehen und wächst sichtbar mit (fertige Standbilder, keine Ladezeit). Probe mit Rom.
2. **Bewegung und Menschen** (freigegeben, Probe online, Rückmeldung 28.12.: Kelten schlechter als heute, Römer besser; Kelten neu mit festen Gegnerpaaren, wartet auf Ansicht). Einbau ins Spiel erst danach.
   - Moritz 28.12., 12:17: keine sichtbare Lücke zwischen erstem und zweitem Glied, niemand schaut zu; freie Kämpfer umfassen die Flanken; Formationen auch bei anderen Völkern, sofern historisch belegt.
   - **Danach für alle Völker und Epochen** (Moritz: „akribisch genau durchgeprüft und umgesetzt“): Erfahrungswerte aus der Antike-Probe sammeln (`dev/docs/formationen.md`), dann je Kontinent, Land, Volk und Epoche Formation, Rollen, Bewegung und Bewaffnung mit Quellen prüfen und umsetzen. Reihenfolge: Antike übrige Völker, Mittelalter Europa, Neuzeit und Napoleon, dann Asien, Afrika, Amerika.
3. **Schlachtführung**: online mit v474.
4. **Besondere Einheiten Europas** (nach den Rüstungen): Prätorianer, Silberschilde, Heilige Schar Karthagos, Gaesaten; Plattenreiter auf Panzerpferd, Schweizer Gewalthaufen, Almogávares; Doppelsöldner, Lange Kerls, Graue Reiter.
5. **Kampagne wie ein Film** (PC ab 29.12.): Erzähler, Gemälde, Musik, vertonte Szenen, Trailer.
- Struktur: erledigt am 28.12., Quelltext in `dev/src/`, Regeln in `dev/docs/struktur.md`.
- **Seeschlacht überarbeiten** (Moritz 28.12.: keine Schiffsauswahl, sieht nicht gut aus, steuert sich komisch, kein Spaß; niedrigere Priorität als der Rest). Zwischenstand im Zweig `see-umbau`.

## Trailer (Moritz 29.12., 09:32)
Geschichte „Sie kamen alle“ verworfen („gekünstelt“). Neu: nur Echtzeitschlachten verschiedener Epochen und Völker, keine Zwischentafeln, keine Erzählung, am Ende Titel. Zittern und Wegfliegen beim Aufprall zuerst beheben. Voller Dreh erst nach dem neuen Licht.

## Look (Moritz 29.12., 08:12): Hauptthema Farbe und Beleuchtung
„Rom läuft flüssig.“ Noch puppenhaft: Haltung, Gesichter, Bärte, Krüge falsch gehalten. „Man spielt das Spiel in erster Linie von etwas weiter weg“ → Farbmischung und Licht vor Gesichtern. Ziel: kein matter, veralteter Look.
Befund: Bild wird je Material sofort in 8 Bit umgerechnet, Leuchten danach (kein HDR); keine Raumverschattung; eine Schattenkarte für alles; Umgebungslicht überall gleich; brauner Rand oben und unten; Erdtöne ohne Farbplan.

## Gesichter (Moritz 29.12., 10:29)
Kopf aus drei Fotos (Gemini, von Moritz) funktioniert im Spiel. Reihenfolge: 1. verschiedene Köpfe für die Truppen, 2. Gesichter bewegen (blinzeln, Blick zum Gegner, Kampfschrei), auch für den Film.
Danach (Moritz' Idee, erst nach Truppen und Film, vorher kurz beschreiben): Verhandlung mit sichtbarem, bewegtem Gegenüber; Berater mit bewegtem Gesicht.

## Eingereiht nach den laufenden Themen (Moritz testet, 28.12. nachmittags)
1. Erledigt mit v475: Umstellte Truppen fallen zügig, Lehmhäuser bei Gaugamela, Bodenspur, Ringe, Kopfleiste. Offen: Lehmhäuser brauchen Türen auf der Feldseite.
2. Erledigt mit v475: Mauer verteidigen, Zielzeichen für Belagerer, Rammbock antippen, Startabstand, Tonwache, Leichte im Nahkampf, Naphtha, Artilleriebilder. Offen: Naphthawerfer tragen noch die Bogenschützen-Figur.
3. Erledigt mit v477: Chinesische Städte der Antike.
4. Truppenkarten Chinas: Tigerschilde passen eher zu Ming/Qing, für die Antike neu malen (PC).
5. Feuerpfeile als Befehl für Schützen: gegen Dächer, Rammböcke, Belagerungstürme (gefragt am 28.12., Vorschlag, noch nicht freigegeben).
6. Formationen mit Wirkung (`dev/docs/formationen_werte.md`), nach dem Einbau der Bewegung.

7. Aus Moritz' Alcázar-Schlacht (28.12.): erledigt mit v477. 30.12. im Zweig ag4-befund behoben: Fels unter den Türmen der Höhenburg, schwarze Zacken am Graben, Höhenburg heller, Pferde im Haufen, Tür am Stall (Gaugamela); Cloud-Bilder, echtes iPad nicht getestet. Offen: helle Flecken am Alcázar-Graben nicht sicher nachgestellt.
8. Eigene Skills für das Projekt (Vorschlag nach Recherche, wartet auf Moritz): Prüfung, Bewegung, Grafik iPad.

## Aus dem Chat wiedergefunden (28.12., Moritz: in den Backlog)
Erledigt mit v474: Handel zwischen Kontinenten, Amerika vor 1492, mehr Geschichten für Afrika, Haltung „Sammeln“, Handelszeichen in der Diplomatie.
- Ego-Perspektive am Geschütz oder als Bogenschütze (für später).
- Hannibal: Zwischenbilder und vertonte Szenen, Umbau-Bilder der Wikinger (`vk_u_*`). Braucht den PC.
- Truppenrufe in der Schlacht (326 geplant, keine erzeugt), natürlichere Stimmen. Braucht den PC.
- Menschen außerhalb der Stadt: Bauern auf den Feldern, Verkehr vor den Toren. Gehört zu „Deine Stadt wird echt“.
- Nachsehen, ob noch vorhanden: Zitadellenmauern in Gebäuden, Kolosseum halb versunken, doppelte Brücken, Pixelbäume auf der Karte, rotes Kamel, Reiter durch eigene Truppen, Burggraben ohne Weiteres überquerbar, Endlosspiel mit zu fortschrittlichen Truppen, Aufzählungspunkte bei „Besetzen“, leere Volkskarte im Startmenü, Kartenausschnitt der Diplomatie, alte Stimmen bei Cäsar und Hannibal, grauer Rand unten am iPad.
- Test-Zweige auf GitHub löschen (244 + 244): von hier gesperrt, muss Moritz tun.
- Chat noch ungelesen: Beiträge 110–540, 729–755, große Teile 791–1090 (`ideen_6.md`).

## Ideen (nicht freigegeben)
- **Selbst kämpfen, Richtung Mount & Blade II** (Moritz 29.12., „alles für später“): mitten in der Schlacht einen Kämpfer oder ein Geschütz selbst übernehmen und die Truppen weiter führen. Reihenfolge nach Aufwand:
  1. Geschütz selbst richten und feuern (Blick übers Rohr, Entfernung, Wind).
  2. Bogenschütze oder Musketier aus der eigenen Sicht.
  3. Reiter: Kamera hinter dem Pferd, lenken, Lanze senken, in die Reihe reiten.
  4. Fußkämpfer mit Schlagrichtung und Schild; Feldherr als spielbare Figur.
  Grundsatz: freiwillig, jederzeit zurück zur Feldherrnsicht; die übrige Schlacht läuft nach den letzten Befehlen weiter. Vorher Konzept und Probe am Geschütz.
- **Schlachten im Hauptmenü ausbauen**: Freie Schlacht gibt es schon. Dazu könnten kommen: berühmte Schlachten, eine Belagerungsreihe, Aufgaben mit Medaillen, gespeicherte eigene Aufstellungen.
- Geführter Einstieg: Kurzer erster Weg durch das Spiel. Noch nicht freigegeben.

- Spätspiel: Ambitionen, Epochenwertung, Reichsteilung: Drittes Paket des Spätspiels.
- Besondere Orte: Flut, abziehendes Lager, Vorhof als Falle: Ideen aus der Recherche zu Südostasien, der Steppe und China.

## Zuletzt erledigt
- **v543 (erledigt):** Napoleon, Speicherleck
- **v542 (erledigt):** Fruehe Neuzeit, Osten und Norden
- **v541 (erledigt):** Bankrott
- **v540 (erledigt):** Italien, Iberien
- **v540 (erledigt):** Italien, Iberien, Ungarn
- **v539 (erledigt):** Mittelalter Rom und Byzanz, Kniffe
- **v538 (erledigt):** Schlachtoberfläche, Schlachtton, Seeschlacht (see_kurs_t), Gemälde Azteken, Donjon-Burg (burgarten_t, burgkampf_t, burgtor_t), Republik und Gemahlin (republik_t). Offen: im Jurtenlager hängt manchmal ein Trupp Plänkler (2 von 8 Läufen, schon vor v536, `feldlager_t`); an der Redoute stocken Trupps manchmal bis zu 20 s
- **GEPLANT, eigenes Projekt nach der Grafikrunde (Moritz 29.12.): Three.js von r128 auf den aktuellen Stand.** Zuerst nur WebGL2, WebGPU erst danach (Safari ab iPadOS 26).
  Nutzen: gepflegter Code, einheitliche Farb- und Lichtberechnung, Weg zu WebGPU; schöner wird das Bild davon allein nicht. Risiken laut Migrationsliste: Farbverwaltung (r152), Lichtstärken (r155),
  klassische Skriptdatei entfällt (r161), Schatten (r182); im Quelltext 57 Nennungen von `ShaderMaterial`, 48 von `onBeforeCompile`. In eigenem Zweig, mit Bildvergleich vorher/nachher, Städte Roms und Limes getrennt.
- **ENTSCHIEDEN (Moritz 29.12.): Unreal ist raus.** Kein offizieller Weg in den Browser gefunden, Streaming braucht dauerhaft einen Rechner, eine iPad-App im Kern Mac und Entwicklerkonto; es wäre ein Neubau. Nicht wieder vorschlagen.
- **OFFEN, nach der Grafik (Moritz, Spieltest iPad 29.12. 18:33, v493, Frühe Neuzeit im Schnee):**
  1. Reiter lösen sich nicht aus dem Kampf und gehen nicht auf das neue Ziel. Ursache gefunden: `angriff()` (021) setzt im Gefecht weder `abzug` noch `sperre`, nur `befehl()` tut das; der Angriffsbefehl bleibt gespeichert, die Einheit klebt am alten Gegner.
  2. Reiter werden unterwegs abgefangen: `kampfTick` (015) wertet jeden Feind unter 6 m als Kontakt, auch wenn er nicht das Ziel ist.
  3. Schützen halten gegen Speerträger viel zu lange stand, Drücken dauert allgemein zu lange (Moralwerte MV_* in 014).
  4. Wetter in der Freien Schlacht: normal → Schnee → normal lässt den Schnee liegen (098_freie_schlacht, `freiGel`).
- **v538 (erledigt):** Zusammenfuehrung
- **v537 (erledigt):** Karte Voelkerwanderung, Bresche, Lagerwall
- **v536 (erledigt):** Schwachstellen Belagerung
- **v535 (erledigt):** Voelkerwanderung im Reich, erster Teil
- **v535 (erledigt):** Voelkerwanderung im Reich und Balance
- **v534 (erledigt):** Voelkerwanderung in der Schlacht, Frankreich und England im Mittelalter (freng_t)
- **v533 (erledigt):** Grossmaechte, Thronfolge in Republiken
- **v532 (erledigt):** Lageroptik, Tuerme, Mauerkampf und Enge (enge_t, lager_wand_t, turm_t)
- **v531 (erledigt):** Schlachtstimmen eingebaut (rufe_t)
- **v531 (erledigt):** x
- **v531 (erledigt):** x
- **v531 (erledigt):** Personen statt Posten (personen_t), Schlachtstimmen (rufe_t)
- **v531 (erledigt):** x
- **v530 (erledigt):** Namen, Seegebiete, Fluesse, Geistesblitze (namen_welt_t, seegebiet_t, fluss_t, blitz_forsch_t)
- **v530 (erledigt):** x
- **v529 (erledigt):** Truppenrollen und Kessel (truppenrollen_t, kesselschlag_t)
- **v529 (erledigt):** x
- **v528 (erledigt):** Erobern Etappe 3 bis 5, Kriegsideen (erobern_t, uebergabe_t, ring_t, scheinflucht_t, bautrupps_t)
- **v528 (erledigt):** x
- **v527 (erledigt):** Aufstieg der Orte (aufstieg_t)
- **v526 (erledigt):** Ladeschirm schwarz
- **v525 (erledigt):** Unruhe und Bedarfe gemessen und abgeglichen (staende_t, viertel_t)
- **v524 (erledigt):** Ausfall der Besatzung und Unterminieren (ausfall_t, minen_t)
- **v523 (erledigt):** Portraets fuer Frauen und Kinder, Stadtansichten je Kultur (portraet_t)
- **v522 (erledigt):** Erobern Etappe 1 und 2 (provinz_t), elf Kartenstuecke
- **v521 (erledigt):** Feldlager und Feldbefestigung (feldlager_t)
- **v520 (erledigt):** UI-Etappe 4 Heer, Tisch und Geschichten (heerneu_t)
- **v519 (erledigt):** Napoleon-Schlacht Pakete 2 bis 4 (karree_t, feuer_t, waffen_t)
- **v518 (erledigt):** UI-Etappe 3 Reich, Lage und Gold (reichneu_t)
- **v517 (erledigt):** Burgkampf und Burg-Grafik nach Moritz Testbelagerung
- **v516 (erledigt):** Einheiten-Grafik Stufe 2
- **v515 (erledigt):** UI-Etappe 2 Hof und Familie (107-109, hofneu_t)
- **v514 (erledigt):** Speicherhaushalt iPad (speicher_ipad.md, speicher_mess, umschalt_mess)
- **v513 (erledigt):** Weisses Schlachtfeld, Startmenue, Menueblitzer behoben (shader_t, ruhmweg_t, blitz_t)
- **UI Etappe 4 (auf Zweig `ui-etappe4`, enthält 2 und 3, nicht in main, nicht veroeffentlicht):** Heerestafel, Haus und Ruf im Tisch, neue Oberflaeche in den Geschichten (116-118, heerneu_t.js). Offen: Mehrspieler alt; Vertraege-Seite und einige Dialoge (Feldzug, Soeldner) noch Fenster; rm_kampagne_t wackelt und „Konsulwahlen“ faellt auch ohne Etappe 4 durch; echtes iPad nicht getestet.
- **UI Etappe 3 (auf Zweig `ui-etappe3`, nicht in main, nicht veroeffentlicht):** Lage links (111), Region mit Statthalter und Land (112), Ziele als Schauplatz (113), Schatzkammer mit Anleihe und Handel (114), eine Seite je Ware (115), Stadtseiten Haupt- und Nebenort gleich aufgebaut; Test reichneu_t.js. Offen: Wort „Provinzhauptstadt“ steht noch in Regeltexten; Ortsbilder auf der Regionsseite wiederholen sich; Struktur-Waechter weiter ueber der Grenze; echtes iPad nicht getestet.
- **UI Etappe 2 (fertig auf Zweig `ui-etappe2`, nicht in main, nicht veroeffentlicht):** Hof als Saal mit vier Seiten, Unterseiten als Schauplaetze (107-109, hofneu_t.js). Offen: Portraets fuer Frauen und Kinder (FLUX), ev_glaubensbund hat Fahnen mit Hammer und Sichel (hier nur abgeschnitten, neu malen), Struktur-Waechter ueber der Grenze (schon auf main), aeltere Tests mit FAIL auch auf main. Naechste: Etappe 3.
- **v512 (erledigt):** Reichswahl als Karte (110_weltwahl.js, weltwahl_t.js)
- **v511 (erledigt):** Figuren-Probe uebernommen (Audit dev/docs/audit_figuren.md)
- **v510 (erledigt):** UI Etappe 1 erledigt (rueckweg_t.js 91). Naechste: Etappe 2 Hof und Familie.
- **v509 (erledigt):** Ereignisbilder auch fuer Korea, Suedostasien, Nordamerika (128).
- **v508 (erledigt):** UI-Gesamtkonzept freigegeben (dev/docs/konzept_ui_gesamt.md): ein Design fuer alle Kulturen, sieben Etappen; Etappe 1 laeuft.
- **v507 (erledigt):** Zweites Bildpaket je Kulturraum eingebaut (389 Bilder insgesamt).
- **v506 (erledigt):** Neue Sprecher im Spiel (Moritz: passt so). Schlachtrufe (104) noch als Schlachtvideo zeigen.
- **v505 (erledigt):** Kartenmusik: acht Kulturen komponiert (karte.py, karte2.py), elf folgen.
- **v504 (erledigt):** Startkamera bei Burgen und Feldschlachten zeigt das eigene Heer (startkamera_t.js).
- **v503 (erledigt):** 118 Ereignisbilder je Kulturraum (Pakete pk_ku_<raum>, laden erst bei Bedarf); Hochzeiten Orient, Rom-ferne Antike ohne Gitarre werden neu gemalt.
- **v502 (erledigt):** Kartenmusik Rom, europaeisches Mittelalter und China komponiert (dev/film/musik/karte.py, Einbau einbau.py); die uebrigen 16 Kulturen folgen als Hoerprobe.
- **v501 (erledigt):** Schlacht: Höhenburg heller, keine schwarzen Zacken am Graben, Fels unter den Türmen, Pferde stehen im dichten Kampf nicht mehr ineinander.
- **v500 (erledigt):** Schlacht: Knopf „Front schließen“ (Trupps Seite an Seite, Nachbarn decken die Flanke, Reiter außen, Schützen dahinter), Marsch ohne Lücken, Wartende in eigenen Haltungen, elfte Truppe rückt ein, sobald das Feld leerer wird.
- **v499 (erledigt):** Schlacht nach dem iPad-Test: Überzahl zählt, Umgehen in Flanke und Rücken, sichtbarer Reiterkeil, eigener Stand vor jeder Schlacht (die letzten drei), Kampagnenmeldungen verdecken die Schlacht nicht mehr, Kinomomente länger und mit Satz, Schlachtbericht im Spielprotokoll.
- **v498 (erledigt):** Neue Schlachtmusik aus dem Trailerthema (8 Stücke, eigenes Orchester aus gemeinfreien Aufnahmen).
- **v497 (erledigt):** Ladebildschirm: Siegel sofort sichtbar (war am iPad beim Start leer).
- **v496 (erledigt):** Schlacht: Lösen auf Angriffsbefehl, Reiter im Vorbeireiten frei, Schützen und Drücken kürzer. Siegel als Ladebildschirm und App-Symbol. Rund 100 neue Bilder.
- **v495 (erledigt):** Schlachtfeld aus Spielhöhe: Wiese, Stoppel und Acker aus echten Luftaufnahmen (CC0), natürlichere Sonnenfarbe morgens/abends (vorher alles orange), Berge mit Luftperspektive, Korn sandfarben, Garben zeltförmig
- **v494 (erledigt):** 23 neue Gesichter je Volk, Kornfelder ohne Kanten, Schnee weiß, Stahl grau, echte Werkstoffscans, Musketen und Bögen in der Ferne heil, Wetter in der Freien Schlacht gilt, weniger Grafikspeicher am Tablet (Absturz beim Spulen; am iPad ungeprüft).
- **v493 (erledigt):** Gras in der Schlacht neu: feinere Halme, dichter, je Klima eigene Farben, wird unter Kämpfenden und auf Laufwegen niedergetreten. Echtes iPad nicht getestet.
- **v492 (erledigt):** Aufprall mit Wucht (Stoss je Mann, Auflaufen des zweiten Glieds, Wurfbahn beim Reiterstoss), reine Darstellung, Kampfablauf bei gleicher Saat identisch.
- **v491 (erledigt):** Haar ohne Zebrastreifen, Streifenflecken am Boden deutlich seltener (Tiefenformat des Zwischenbilds seit v489; ein kleiner Rest an Büschen bleibt offen), ruhigere Umgebungsverschattung.
- **v490 (erledigt):** Neue Gesichter (3D-Koepfe aus Moritz' Bildvorlagen) fuer alle Truppen und Einwohner, Mimik (ruhig, angespannt, Schrei, tot, redend), Stand/Gang/Angriffe nach Bewegungsaufnahmen, Pferde mit Regungen, Haar in Straehnen, Haarknoten und Jingasa sitzen, Soldaten und Streuteile ausserhalb des Bildes werden nicht mehr gezeichnet.
- **v489 (erledigt):** Neues Licht und neue Farben
- **v488 (erledigt):** Kinomomente in der Schlacht
- **v487 (erledigt):** Einwohner tragen Lasten richtig, natürlichere Haltung, Bärte entschärft
- **v486 (erledigt):** Rom ohne Mehrkosten, Wetter stimmig, Stadtteilbilder neu.
- **v485 (erledigt):** Neue Häuser, Himmel und Licht in Rom, Getreidefelder, Pferde, Plänkler, Holztor. Offen: Bildkosten in Rom senken, Viertelbilder neu rechnen.
- **v484 (erledigt):** Rom aus der Kampagne besuchen, Stadtteil hinter dem Baumenü, neue Einwohner. Offen: Häuser und Licht, danach Etappe 3 (Sturm auf genau diese Stadt).
- **v483 (erledigt):** Formationen in allen Epochen, Flanke und Rücken entscheidend, Völker ausgeglichener. Vorschläge offen: Karree, Pfähle der Langbogner, Pike und Schuss.
- **v482 (erledigt):** Feuerpfeile. Offen: einzelne Schützen am Holztor laufen auf der Stelle; Kornfelder aus der Höhe schöner.
- **v481 (erledigt):** Trittspuren schwächer, Gesichter in Rom ohne Karomuster.
- **v480 (erledigt):** Formationen mit Wirkung in der Antike, Fehler bei der Angriffsrichtung behoben. Offen: Makedonien etwas schwach (38 %), Griechen stark (63 %), Reiterkeil und Peltasten wirkungsarm, spätere Epochen und übrige Völker.
- **v479 (erledigt):** Rom begehbar, Etappe 1
- **v478 (erledigt):** Besondere Einheiten Europas, Figurenfehler
- **v477 (erledigt):** Bewegung eingebaut, China antik, Alcázar-Befunde
- **v476 (erledigt):** Burgtore und Bliden (Befund Alcázar)
- **v475 (erledigt):** Befunde Probespiel 28.12.
- **v474 (erledigt):** Zitadelle, Burgarten, Schlachtführung, Kampagnen-Wünsche online (v474)
- **v473 (erledigt):** Rüstungen mit Tiefe, Gefallene, Animationsprüfstand
- **v472 (erledigt):** Schnellerer Start, Probe Bewegung online
- **v471 (erledigt):** Personen: wichtige Leute mit Wunsch, Makel und Gedächtnis
- **v470 (erledigt):** Neuzeit-Häuser, Kornfelder, Kulturen, Höhenburg, Stände
- **v469 (erledigt):** Brücken als Engstelle, Leibwachen schwächer
- **v468 (erledigt):** Abschaltbare Hinweise, Einzelheiten auf dem Handy, Leinenpanzer
- **v467 (erledigt):** Schlachtstädte und Umland je Kultur, Ruhehaltungen, Sarissa, Reiter
- **v466 (erledigt):** Kampagne auf dem iPhone quer, Herrscherhäuser je Kultur
- **v465 (erledigt):** Epochenwende als Bild, Simulation: Sicht, Deckung, Enge, Boden, Feuer
- **v464 (erledigt):** Weniger Fenster je Runde
- **v463 (erledigt):** Ambitionen je Epoche und Wertungsblatt an der Wende
- **v462 (erledigt):** Krise mit Ansage, Ereignisketten, Fernschatten, Todes- und Pikenhaltungen
- **v461 (erledigt):** Berühmte Schlachten und Belagerungsreihe im Hauptmenü
- **v460 (erledigt):** Schlacht-Balance, Kessel, Verfolgung, bleibende Schäden in der Kampagne
- **v459 (erledigt):** Viertel über die Epochen mit Wahrzeichen, große Schlachtstädte
- **v458 (erledigt):** Kriegsziele für Spieler und KI
- **v457 (erledigt):** Goldene Wörter (GWORT, goldWorte). Echtes iPad nicht getestet.
- **v456 (erledigt):** Stadt Teil 1 aus ag-stadt2 (plan, GRT, VORST), Lagebericht (boteZeigen). Größere Stadt folgt als Teil 2. Echtes iPad nicht getestet.
- **v455 (erledigt):** Belagerung (vorStellen, setzSofort, sturmBefehl), wuchtTreffer, Oberfläche ag-ui, Burg ag-burgkampf in der Freien Schlacht. Balance wird noch gemessen. Echtes iPad nicht getestet.
- **v454 (erledigt):** Gegner mit Charakter (WESEN_AN), Geheimaufträge (gehWahl, GEH), Geschütze zuerst in der Aufstellung. Echtes iPad nicht getestet.
- **v453 (erledigt):** Stundenglas (uhrPunkt, UHR_P: höchstens zwei Punkte je Runde), Animation aus ag-anim (Fußgleiten Gehen 20,0 auf 0,1 cm je Schritt), Startmenü-Blitzer behoben. Tode, Pike, Kamel und Elefant im Spiel noch nicht angesehen. Echtes iPad nicht getestet.
- **v452 (erledigt):** Viertel für Rom eingeschaltet (VQ_SCHALTER), Stadtseite stzVq, Kartenstädte aus ag-karte. viertel_t 31 Prüfungen bestanden, die letzte (Konsolenfehler) wegen Zeitlimit nicht getestet. Echtes iPad nicht getestet.
- **v451 (erledigt):** Effekte neu, 2,5 statt 43 KB Hochladen je Bild (Cloud-Messung), Regeln unverändert. Echtes iPad nicht getestet.
- **v450 (erledigt):** Neue Mauer, Tore und Türme im Mittelalter (rund 84.000 Dreiecke und 5 Zeichenaufrufe mehr im Torblick, Cloud). Echtes iPad nicht getestet.
- **v449 (erledigt):** Licht je Lage (review_2712, Maßnahmen A bis C) ohne zusätzlichen Durchlauf. Schlüsselorte: Vorteil nur für den Eroberer, gemessen 35 von 48 Siegen mit Orten gegen 36 von 48 ohne; in der Kampagne noch aus. Karte merkt sich gesenkte Auflösung nicht mehr dauerhaft. Echtes iPad nicht getestet.
- **v448 (erledigt):** Antike Stadt in der neuen Bauweise, 39 Musterhäuser je nach Kultur der Verteidiger. Nah +66 Zeichenaufrufe, +70.000 Dreiecke (Cloud). Echtes iPad nicht getestet.
- **v447 (erledigt):** iPad verlor in Schlachten den Grafikspeicher (Stadt, und beim Eintreffen der Geschütze): Cloud-Messung mit iPad-Kennung Renderpuffer 179 auf 115 MB, Zeichenflächen 151 auf 70 MB, Figurenbilder frei, Geschütze treffen ohne Speichersprung ein. Echtes iPad nicht getestet.
- **v446 (erledigt):** Stadtseite zeigt Stände und größtes Problem (Baukonzept Schritt 1, Teil 1). Vorschau vor dem Bau folgt mit den Viertel-Regeln.
- **v445 (erledigt):** Häuser aus Bauteilen (HAUS, proto/haus.js, tools/sync_haus.py) in der umkämpften Stadt des Mittelalters, Musterhäuser als Instanzen, Kirchen neu; Vergleich alt über ?haus=alt.

## Stand 27.12. 12:55 (falls das Limit greift)
- Agenten in eigenen Worktrees `/home/claude/wt/ag-*` (Zweige ag-mauer, ag-antike, ag-burg, ag-karte, ag-effekte, ag-licht, ag-viertel, ag-kampf). Regeln dafür: `dev/tools/cloud/` und `/home/claude/ag/AUFTRAG.md`. Nichts davon ist zusammengeführt.
- Prüfberichte: `docs/review_2712/` (Medien, Grafik fertig; Kampagne, Animation, Oberfläche offen, landen in `/home/claude/ag/review/`). Daraus Defizitliste bauen.
- Entscheidungen Moritz: `docs/entscheidungen_2712.md`.
- In `imperium.html` unveröffentlicht: Stadtseite mit Ständen und größtem Problem (`staende`, `stadtProblem`, `.sts`, `.stpr`). Syntax geprüft, im Bild noch nicht.
- iPad Pro Probeviertel: im Schnitt 72, an schweren Stellen 48 Bilder je Sekunde. Dächer zu einheitlich, Kirche zu grob, Schattenseiten zu dunkel.

## Rückmeldung Moritz 31.12., 10:45 bis 10:57
- Zu jeder Veröffentlichung Bilder schicken.
- Ortsnamen je Epoche, Personennamen je Kultur: Agent, Zweig `namen`.
- Lager, Wagenburg, Schanzen nach historischen Vorlagen: Agent, Zweig `optik`.
- Bautrupps statt fester Reihenfolge, Ausfall-Seite verständlich mit Blick von der Mauer: Agent, Zweig `kriegsideen`.
- Kämpfe auf der Mauer und in engen Gängen gesondert prüfen, mit Bildern von nahem.
- Ereignisbilder je Epoche und Kulturraum (Europa, Arabien, Ostasien, Indien, Amerika) für alle Ereignisse, nicht nur Belagerung.
- Ladeschirm: überall schwarz mit goldenem Schriftzug und roter Münze, keine alten Ladebilder mehr.
- Schlachtstimmen: XTTS abgelehnt („wie Vorleser“), filmreife Probe mit anderem Programm in Arbeit.

## Stand 31.12., 16:30 (v532)
Erledigt heute: Ausfall, Unterminieren, Übergabe, doppelter Ring, Scheinflucht, Bautrupps, Erobern nach Epochen, Truppenrollen, Kessel, Namen je Epoche, Meere, Flüsse, Geistesblitze, Personen am Hof, Bilder je Kulturraum, Lageroptik, Wachtürme, Mauerkampf und Enge, Schlachtrufe, Ladeschirm.
Offen, nach Wichtigkeit:
- Rückmeldungen vom iPad zuerst.
- Gemälde Azteken: mit v538 sieben neue (Mittelalter). Noch alt und unpassend (Römer, Bärtige, Schafe): Azteken/Inka Neuzeit (`*_meso_n1`) und Nordamerika (`*_na_*` bis auf den Hoftag). Rezept im Verlauf unter v538, geht auch ohne PC.
- bautrupps_t hängt vom Zufall ab (schlachtton_t mit v538 behoben).
- Seeschlacht: Steuerung und Oberfläche mit v538 überarbeitet, Rückmeldung vom iPad abwarten.
Arbeitsweise (Moritz 31.12.: „wieder super ineffizient“): höchstens zwei Agenten, kleine Schritte, Messreihen nur bei Balance.
Mit v536 bis v538 erledigt (31.12. abends): Alcázar-Graben, Scheinflucht mit Wirkung, Stufen am römischen Wall, Republik wählt ihr Oberhaupt, chinesische Gemahlin, Burg mit Donjon für Nord- und Westfrankreich, sonst Kegeldächer (England hat die Ringburg, jetzt auch die Angelsachsen).
