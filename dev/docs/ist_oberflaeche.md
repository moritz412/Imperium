# Ist-Stand Oberfläche – Imperium der Epochen 2, v288 (23.12.)

Geprüft: `/tmp/ist_v288.html`, Chromium mit Software-Grafik, 1180×820 und 844×390, freies Spiel Rom, Antike, Runde 6 (Provinzen und Gold im Test gesetzt).
**Nicht getestet:** echtes iPad/Safari, Hochformat, Einstellungen, Speichern/Laden, Mehrspieler, Ereignisfenster, Buch des Reiches, Geschichten-Modus, Epochen 1–4.
Bilder: `/tmp/ist_ui/` (Nummern unten in Klammern).

## 0. Befunde zur Kritik
- **Stadtansicht, freier Bauplatz (08/09):** Antippen tut sichtbar **nichts**. `openCityView` setzt `UI.mode='buildmenu'`, aber `body.cityopen #sheet{visibility:hidden}` versteckt das Blatt. Gleicher Code für „Bauen“ und „Ausheben“ (nur „Bauplatz“ angetippt). Nach ✕ liegt unerwartet das alte Baumenü links (10). Ein Übereinanderliegen ließ sich hier nicht nachstellen.
- Bei ≤560 px Höhe (`citySmall`) wird die Stadtansicht vorher geschlossen; dort greift der Fehler laut Code nicht.
- **Dorf → Marktflecken (06):** Weg: Versorgung ≥75 % → Wachstumsbalken 100 % → Knopf „Aufstieg“ (`tierHtml`). Er liegt im zugeklappten Fach „Siedlung“ unter „Land und Leute“, ganz unten im Provinzblatt (Inhalt 2035 px, sichtbar 580). Dazu zwei „Stufen“: Aufgabe I–III und Siedlung Dorf…Metropole; Land-Ausbau hebt Orte automatisch (`landRunde`).
- **Rechte Leiste (01):** sieben Zeichen mit Wort frei auf der Karte ohne Grund; Ortsnamen und Heeresmarken liegen darunter („Forschung“ über Heer, „Chronik“ über Samnium).
- **Schlacht (29/30):** 12 Knöpfe 152×44 rechts, Untertitel abgeschnitten („ganzes Heer w…“, „Schlacht verlas…“). 844×390: 122×30 px; Grafik, Ton, Rückzug im Kampf per CSS ausgeblendet (nur in Pause).

## 1. Fenster, Blätter, Leisten, Popups
| Element | Öffner / Füller | Erreichbar über | Doppelt mit |
|---|---|---|---|
| Kopf `#top` (Reich, Gold, Weltteile, Kartenwahl, Erzfeind, Bedrohung) | `renderTop` | immer | Gold/+je Runde: Reich, Wirtschaft, Hof |
| Leiste `#rail` | `RAIL` | ≥900×600 / Handy quer (`L2MQ`) | sonst alte Kopfknöpfe `.topnav` |
| Runde-Knopf `#endMed` / `#endBtn` | – | immer | – |
| Rat-Blatt `#ratK`, Knopf „Rat n“ | `ratFuellen`, `todoItems` (6× überschrieben) | Karte ohne Auswahl | Hof → Rat (`openRat`), `#todo`, `#ratSay` |
| Provinzblatt `#sheet` | `selProv`, `renderSheet` (5 Schichten) | Karte, Rat, Chronik-📍 | Stadtansicht, Regionsfenster |
| Ausheben | `UI.mode='recruit'` | Blatt, Stadtansicht | zwei Knöpfe, gleiche Liste |
| Altes Baumenü „Bauen“ | `UI.mode='buildmenu'` | Blatt-Fach „Verwaltung“, Stadtansicht, Wirtschaft, Rat, Regionsfenster | Stadtaufgaben, Land-Ausbau |
| Heer-Blatt + Truppenkarten | `UI.mode='army'` | Karte, Blatt, Rat | Heerliste im Rat-Blatt |
| Weg/Angriffs-Vorschau, Kriegsziel, Söldner | `UI.preview`, `openFzPick`, `openSldPick` | Heer | – |
| Fußleiste `#slotBar` | `renderSlotBar` | nur schmale Ansicht/fremde Provinz | Bauplätze im Blatt |
| Stadtansicht `#cityPanel` | `openCityView`, `renderCityPanel` | „Ansehen ›“, „Stadtansicht“ | Aufgabe, Ausheben, Bauen, Werte des Blatts |
| Aufgabe der Stadt: Kacheln im Blatt / Fenster / Karte | `rolle3` / `rolleWahl` / `rolleKarte` | Blatt, Stadtansicht | drei Darstellungen derselben Wahl |
| Land-Bestimmung | `landWahl`, `landHtml` | Blatt (Umland), Reich → Regionen | Statthalter-Bau, altes Baumenü |
| Regionsfenster (32) | `openRegion` | Blatt „Regionsansicht“ | Reich → Regionen, Hof → Statthalter |
| Reich: Überblick/Regionen/Ziele | `openOverview` | Leiste | Ziele: Überblick + Ziele + Blattfuß |
| Bedrohungen, Erzfeind | `openThreats`, `openNemesis`, `openRiser`, `openCoalition` | Reich-Seiten, Kopf | Erzfeind: Kopf, Überblick, eigene Seite, Diplo-Liste |
| Diplomatie: Reiche/Verträge/Karte | `openDipHub` | Leiste | Kartenwahl `#modePop` |
| Verhandlungstisch | `openDiplomacy` | Liste, Karte | – |
| Wirtschaft: Schatzkammer/Waren/Siedlungen/Handel, Beschaffen, Ware | `openEconomy`, `openProcure`, `openGoodSrc` | Leiste | Siedlungen: Regionsfenster |
| Hof (8 Seiten), Geheimauftrag, Kirche/Haus | `openHof`, `gehWahl`, `openRat`, `openHau` | Leiste, Blatt | Statthalter, Rat, Glaube |
| Forschung | `openResearch` | Leiste, Rat | – |
| Chronik/Buch/Geschichten/Erfolge | `openChronicle`, `openReichBook`, `openChronik`, `openAch` | Leiste; Startmenü „Mehr“ | Start ↔ Chronik |
| Menü, Mehr, Einstellungen, Speichern, Laden, Export, Import, Hilfe, Lizenzen, MP, Offline | `openMenu`, `openMenuMore`, `openSettings`(`openAudio`,`openGfx`,`openOffline`), `openSaveSlots`, `openLoad`, `openExport`, `openImport`, `openHelp`, `openLicenses`, `openMP`, `openPwaOffline` | Leiste/Start | Start ↔ Menü |
| Startmenü `#start` | `showStart` | Start, „Neues Spiel“ | – |
| Meldefenster | `showEvent`, `showReport`, `showConquest`, `showBattle`, `showSiegeStart`, `showNaval`, `showProposals`/`showDemand`/`showDane`, `showEpochNews`, `showCrisisNews`, `showRankNews`, `showNemNews`, `showBookNews`, `staendetag`, `rufZeigen`, `showDefeat`, `openReview` | Rundenwechsel | Bericht ↔ Chronik-Protokoll |
| Hinweise | `#hint`, `#toast`, `#legend`, `showTut`, `#resumeBtn` | – | – |
| Schlacht neu `#esch` | `eschStart` | Standard (`ESCFG.an`) | **zweite Schlacht** `#bui` + Vorfenster (28/31): Schalter aus, Ladefehler, Mehrspieler |

Insgesamt 115 `showModal(`-Aufrufe im Code.

## 2. Bilder und Mängel (Höhen/Breiten per getBoundingClientRect, px)
- **01 Karte:** Rat-Karten 66/85/67 hoch. 83 Wörter im Blatt. Leiste ohne Grund über Marken.
- **02/05 Provinzblatt:** 279–285 Wörter (46–52 sichtbar), **14 Schriftgrößen** (10,5–34). „Ausheben“ steht über der wichtigeren Stadtaufgabe und wirkt grau/gesperrt, obwohl aktiv. „Dafür weicht: Schießplatz“ klein in Rot. Heere darunter abgeschnitten.
- **03 Umland:** hier ist „Ausheben“ rot, in 02 grau: gleicher Knopf, zwei Gewichte. Titelbild identisch zu Roma, obwohl Dorf.
- **04 Aufgabenwahl (Fenster):** Zeilen 98/86 hoch; liegt über den 3 Kacheln mit derselben Frage; 9. Eintrag abgeschnitten (996 px in 733).
- **06 Blatt unten:** Stufenkette bricht um („Metropole“ allein), Knöpfe „Zeigen“ klein, „0 % Plebejer · 0 % Patrizier“ ohne Nutzen, Zahlen ohne Handlung (Einwohner, Verteidigung, Erzeugung, Nachbarn, „Ordnung/Steuern im Detail“).
- **07 Stadtansicht:** Gebäudekarten 181/166 hoch (mit/ohne aktiven Knopf); gesperrter „Ausbau II“ ohne Grund (nur `title`, auf Touch unsichtbar). Aufgabe „Stufe II“ und Einzel-„Ausbau II“ nebeneinander. 1067 px Inhalt in 742. Gutshof/Villa rustica und Kaserne/Legionslager heißen je Stelle anders. ✕ = einziger Rückweg.
- **08/09:** siehe 0. Unten ~110 px leer.
- **10 Altes Baumenü:** Titel „Sabinerland“, in Stadtansicht „Reate“; 284 Wörter; Kartenhöhe ungleich (159–170); Fließtext-Liste „Ab Marktflecken: … Ab Stadt: …“.
- **11 Ausheben:** öffnet mit alter Rollposition (Liste mittendrin); 2 Knopflayouts („65 Gold“+„Alle 2“ gegen volle Breite); gesperrt nur „Braucht Stallungen“ ohne Weg dahin.
- **12 Heer:** Feldherrnname liegt unter dem Einklapp-Kreis (oben abgeschnitten); 6 Befehlskacheln, 2 grau mit Langtext; Truppenkarten getrennt am Kartenrand.
- **13/14 Forschung:** 902 Wörter, **16 Schriftgrößen**, 4134 px in 750. Wahlkarten gleich (251×296), Baum nicht: Karten **99–172 hoch, 337–996 breit**, Stufen 115–180; Bereichschips 215/165/139 breit. Beim Rollen läuft ✕ unter die Sprungleiste (14). Angebot oben und Baum unten zeigen dieselbe Technik doppelt.
- **15 Reich Überblick:** Kopfzeile oben angeschnitten, ✕ liegt auf „Livia, 3“; Abschnitte 223/223/122/122; reine Statistik (Mächte, Stimmung, Schatz), Handlung fast nur „Ansehen“; kein Titel.
- **16 Regionen:** Legende als Fließtext; Orte als unterstrichene Links; rechte Spalte anders aufgebaut als linke; untere 250 px leer; kein Bild (Leitlinie 1).
- **17 Ziele:** 56 Wörter, **~500 px leer**; rote Balken randvoll bei 5/18 und 0/2000 (Balken zeigt keinen Fortschritt).
- **18 Diplomatie:** Kacheln 88/104; Krieg/Nachbarn halbe Breite, Rest leer; Wappenliste ohne Gesichter; 1842 px.
- **19 Tisch:** bestes Fenster. ✕ fast unsichtbar auf dem Bild; „1 Provinzen“; unten Links abgeschnitten.
- **20 Schatzkammer:** „Steuern und …“ abgeschnitten; Säulenfläche fast leer; Gold/Bilanz dreimal (Kopf, Banner, Kachel).
- **21 Waren:** 613 Wörter, 4420 px, 17 Schriftgrößen; eine Ware je Zeile lässt 2/3 leer; Kettenkarten 132–361 hoch.
- **22 Hof:** 440 Wörter, 2591 px; Amtskarten 102–454 hoch; Bewerber-Porträts identisch; Gehälter/Gold zweimal direkt untereinander.
- **23 Geheimes:** ruhig und gleichmäßig; Vorbild für Listen.
- **24 Chronik:** Protokollzeilen wie Log; 📍 30×28 px (unter 44); sieben „Erster Kontakt“ hintereinander.
- **25 Menü:** ordentlich (74/62). Eigener Knopfstil (Achteck), sonst nirgends.
- **26 Eroberung:** gutes Bild (aber Fachwerk/Segelschiff in der Antike); Knöpfe 62/82/82/101, reine Textwahl.
- **27 Startmenü:** eigene Optik (dunkles Holz, andere Schrift als im Spiel), Napoleon-Bild bei „Antike 300 v. Chr.“ (Bild ist Zufall).
- **28/31 Alte Schlacht:** andere Oberfläche (Knöpfe unten, Karten breit); Bildfelder der Truppenkarten im Test leer; Vorfenster = Textwand mit Regeln.
- **29/30 Schlacht neu:** siehe 0; Hinweiskasten liegt **hinter** Kopfbalken und Feindkarten (unlesbar); Namen abgeschnitten („Leibwache des Mani…“).
- **32 Regionsfenster:** alte Optik/Logik neben dem neuen Reich → Regionen; „Plus oder Gebäude antippen“; Statthaltertext widerspricht sich („baut nach Auftrag aus seiner Kasse“ / „Gebaut wird nur, was du anordnest“).
- **844×390 (m_collage):** Provinzblatt zeigt die Aufgaben nur angeschnitten, ohne Namen und „Gründen“; Leiste nur Zeichen; Stadt- und Forschungsfenster brauchbar. Schlacht: Meldung unter dem Kopfbalken.

## 3. Stilschichten
| Schicht | Zeilen | Umfang |
|---|---|---|
| Grund-`<style>` (dunkles Leder, Bronze, Gold; darin „DES2“ ab 1378, ESCH-CSS 1616–1835) | 5–1838 | 214 KB, ~2500 Regeln, 27 `!important` |
| Ladeschirm o. ä. | 1922–1942 | 26 Regeln |
| `look2` (v248, Eisen/Pergament, Leiste, Blatt; `body.l2`) | 28025–28186 | ~500 Regeln, 31 `!important` |
| `look3` (v277, „Zeichnung statt Material“) | 28459–28570 | ~236 Regeln, **324 `!important`** |
| `HELL3` (JS): rechnet dunkle Farben zur Laufzeit hell um, setzt Inline-`!important` | nach 28602 | Forschung 287 von 541 Elementen, Hof 125/226, Menü 22/31 |
- Reihenfolge: Grund → look2 überschreibt → look3 überschreibt beide → HELL3 überschreibt alles (per MutationObserver). Jede Farbänderung im Grund-CSS wird so wieder umgerechnet.
- `body.l2` wird nur bei ≥900×600 oder Handy quer gesetzt: in schmalen/hochkanten Fenstern gilt laut Code die **alte Optik samt alter Kopfleiste**. Das passt zu „alte Version kollidiert“ (nicht fotografiert).
- Funktionen mehrfach überwickelt: `renderSheet` 5 Schichten, `rolleKarte` 4, `todoItems` 7.
- CSS gesamt: 387 `!important`; **41 Schriftgrößen-Werte** (häufig 13/12/14/12,5/11/13,5 px, bis hinab 9 px); 614 Hex-Farben, 360 rgba-Werte.
- Knopfarten sichtbar: `.btn`, `.btn.primary`, `.stbig`, `.stbig.mbig`, `.plak`, `.iconbtn`, `.dlgx`, `.dlgback`, `.qhelp`, `.fnk`, `.fchip`, `.tech`, `.taxk`, `.dk`, `.rk`, `.cvcard`, `.rolle`, `.dynline`, `.regline`, `.kindopt` (≥20).
- Kartenarten: `fnk`, `tech`, `fwende`, `ecard`, `ebox`, `tzc`, `hoff`, `hcand`, `dk`, `cvcard`, `rok`, `rankcard`, `nemcard`, `milsys`, `esec/cnode`, `gk`, `rk`.
- Vermutlich tot: 55 von 897 CSS-Klassen kommen außerhalb des CSS nicht vor (Reste des alten Forschungsbaums `ttree, tnode, tpair, tban, rsheet, rtabs, rflow, rwend…`, `slotrow/slotnew`, `start-actions`, `strow`, `office`). Vor dem Löschen prüfen: Namen können zusammengesetzt sein (`q-leicht`, `sb0`).

## 4. Die 15 größten Schwächen (nach Wirkung)
1. Bauplatz/„Bauen“/„Ausheben“ in der Stadtansicht wirkungslos (1180×820).
2. Drei Bauwege nebeneinander: Aufgabe, Einzelausbau/altes Baumenü, Land/Statthalter.
3. Stadtaufstieg versteckt; zwei Stufen-Begriffe.
4. Provinzblatt überladen: eine lange Liste, wichtigste Entscheidung nicht vorn, Rest Statistik.
5. Drei Stilschichten plus Umfärber; Start, Schlacht, Menü, Fenster sehen verschieden aus.
6. Schlacht: 12 Knöpfe, abgeschnittene Texte.
7. Ungleiche Kästen (Forschungsbaum, Stadtkarten, Hof, Waren, Eroberung).
8. Forschung 4100 px lang, 900 Wörter.
9. Reich-Seiten: Statistik ohne Handlung, halb leer.
10. Rechte Leiste ohne Halt, überdeckt Karte.
11. Wirtschaft/Waren und Hof: sehr lange Textlisten.
12. Überlagerungen: Heerkopf, Reich-Kopf/✕, Schlachtmeldung, Forschungs-✕.
13. Gleiche Werte vielfach (Gold, Bilanz, Ziel 18, Erzfeind).
14. Gesperrtes ohne Grund oder ohne Weg zur Lösung.
15. Kleine Schrift und zu viele Größen (10–13 px, bis 17 Größen je Fenster).

## 5. Zusammenlegen / Streichen (Vorschlag)
- **Eine Stadtseite:** Blatt = Name, 3 Werte, *eine* nächste Handlung (Aufgabe oder Aufstieg), Ausheben. Stadtansicht nur Bild + dieselbe Karte. Gebäudekarten mit Einzel-„Ausbau“ und `buildmenu` streichen (nur für Geschichten/MP behalten, falls nötig).
- **Aufstieg** als Kopfzeile der Stadtkarte („Dorf → Marktflecken: 60 %, es fehlt Tuch“).
- **Aufgabenwahl:** nur die Kacheln; `rolleWahl`-Fenster als „mehr“ darin statt eigenes Fenster.
- `openRegion` streichen; Statthalter nach Reich → Regionen (Hof → Statthalter verweist dorthin).
- **Reich:** Überblick + Ziele eine Seite; Bedrohungen + Erzfeind eine Seite „Feinde“.
- **Wirtschaft:** Siedlungen streichen (= Reich → Regionen); Waren als Raster.
- **Hof:** Rat-Seite streichen (Rat-Blatt reicht); Feldherren zu den Heeren.
- **Chronik:** nur Protokoll + Buch; Geschichten/Erfolge nur im Startmenü.
- **Schlacht:** ständig sichtbar Pause, Tempo, Alle, Halten, Formation, Fähigkeit; Sammeln/Anfeuern am Feldherrnbild; Grafik, Ton, Rückzug, Laufen ins Pausenmenü bzw. zur Auswahl. Alte Schlacht `#bui` entfernen, sobald MP/Fallback geklärt.
- **Stil:** eine Token-Liste (6 Größen, 2 Knopfarten, 2 Kartenarten), look2/look3 ins Grund-CSS einarbeiten, HELL3 danach löschen.
