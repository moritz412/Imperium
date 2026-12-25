# Prüfbericht 25.12.2026 (Zweig `kampagnen`, Stand v363, f3d6e90)

Reine Analyse, kein Spielcode geändert. **Echtes iPad nicht getestet, keine Bildraten gemessen.** Cloud, Software-Rendering.
Kennzeichen: **[G]** gesehen/gemessen · **[C]** im Code gelesen · **[V]** Vermutung.
Fundstellen ohne Dateiname = `dev/imperium.html`. Skripte und Bilder in `/tmp/pruef/` (flüchtig).

## Vorgehen und Grenzen

- Lange Spiele mit echtem `endTurn`, Fenster automatisch weitergeklickt, „KI-Spielweise“ = `aiFaction` zieht für den Spieler
  (`/tmp/pruef/lauf.js <reich> <epoche> ki|nichts <runden>`):
  Rom ab 300 v. Chr. (60 und 40 Runden), Frankreich ab 922 (37), Osmanen ab 1792 (36), Großbritannien ab 1792 untätig (24).
  Ein Bot gibt anders Gold aus als ein Mensch; Zahlen zur Wirtschaft sind Richtwerte, je ein Lauf.
- Ergebnis: **keine Seitenfehler (pageerror), keine NaN, kein echter Festhänger.** Zwei „Hänger“ waren Folgen meines Skripts
  (abgeschaltetes Bildsignal bzw. geöffnete Echtzeitschlacht).
- Fotografiert: Hauptmenüs iPad 1180×820, Handy 844×390, Karte (Epoche 0, 2, 4), Schlachtfeld aus der Kampagne (0, 2, 4),
  Sturm über die Testseite (0, 2, 3, 4). Handy 390×844 zeigt nur „Bitte Gerät drehen“ (beabsichtigt), deshalb quer geprüft.
- Nicht geprüft: Echtzeitschlacht bis zum Ende, Nahkampf aus der Nähe, Ton, Kampagnen/Geschichten durchspielen, Seeschlacht,
  Mehrspieler, Karte Epoche 1 und 3, Amerika/Ostasien nah, Touch, Speichern/Laden, Testsuite (nicht ausgeführt).

## Fehler nach Schwere

| # | Schwere | Befund | Fundstelle | Nachstellen | Beleg |
|---|---|---|---|---|---|
| 1 | hoch | Spätspiel: Gold läuft davon. Osmanen 9.201 → 36.936 in 27 Runden (+3.283/Runde). Frankreich 289 → 8.770 (1075–1500). Großbritannien **ohne jede Handlung** 12.625 → 23.158. | `income` 15993 | `lauf.js osmanen 4 ki 40`, `lauf.js briten 4 nichts 40` | [G] Bot-Partien; schon im Verlauf als offen notiert |
| 2 | hoch | Echtzeitschlacht benutzt eigene Einheitennamen/-bilder statt der Kampagne: die **Samniten** treten mit „Triarii“, „Hastati“ und römischen Karten an. | `eschDesc` 28048 gibt kein `name` mit; `unitName` 11569 / `UNIT_NAMES` 8216 („Linteata-Krieger“) bleibt ungenutzt | Rom, Runde 1, Samnium angreifen | [G] `img/z_f0top.png`; [C] |
| 3 | hoch | Kartenfiguren fehlen für 13 Truppen (Hetairoi, A6_nackt/_speer/_reiter, Berserker, Templer, Janitscharen, Landsknechte, Rodeleros, Husaren, Jäger, Kürassiere, Ashigaru): 404 auf `proto/kf/*.json`. | 24186, Ordner `proto/kf/`; Werkzeug `dev/pc/kartenfiguren/backen.py` | Spiel ab 1792 oder lange Antike, Konsole | [G] Konsole für 9 davon; übrige [C] Ordnervergleich. Ersatzdarstellung nicht am Bild geprüft [V] |
| 4 | mittel | Hagia Sophia steht weit außerhalb von Konstantinopel/Istanbul auf freiem Feld, etwa so groß wie ein Stadtviertel. | `WAHR` 32011 `beiStadt('byzantion',-.60,.34,.17)` | Karte ab 922 oder 1792, Byzantion nah | [G] `img/k2_byzantion.png`, `img/k4_byzantion.png`; [C] Versatz ist gesetzt |
| 5 | mittel | Loses blaues Grenzstück (Schlaufe) mitten im Gelände bei Neu-Niederland. | Grenzzeichnung | Welt 1792, `newyork`, Zoom 3 | [G] `img/z_ny.png` |
| 6 | mittel | Sturm 1510/1792 ohne ausgebaute Festung: gerade Quadermauer mit Torbau wie im Mittelalter, Epoche 3 und 4 nicht unterscheidbar; die Karte zeigt dagegen Sternschanzen. | `eschStart` `gel.mauer` 28133 ff. (`fest:festVon(ti)`), `dev/proto/schlacht_spiel.html` | Testseite `?gel=plain&mauer=3,4,stein,0,sturm`; Kampagne Großbritannien gegen Niederlande | [G] `img/s_e3.png`, `img/s_e4.png`, `img/f4_a.png` |
| 7 | mittel | Wichtiger Text abgeschnitten: Hof-Bewerber „…verlässt den Hof aber…“ (der Nachteil fehlt), Ausheben „stark im…“, Stadt-Baukarte Hafen „…Häfen,…“. | `hszHtml` 31502, `szStadt` 31484, Aushebetafel | iPad 1180×820: Hof › Ämter; Ausheben in Rom | [G] `img/ipad_hof.png`, `ipad_ausheben.png`, `ipad_stadtsz.png` |
| 8 | mittel | Meldungsmenge spät: im Schnitt 15–18 eigene Protokollzeilen je Runde (Spitze 38). Wiederholt: „Die Verteidiger sind geschlagen, doch die Stadt hält stand“ + Gegenzeile (bis 6× je 10 Runden je Stadt), „X plündert …“ (5× je 10 Runden). | 18154 / 26846 | Osmanen 1792, 30 Runden; Rom Antike | [G] Zählung; mit Bot, beim Menschen [V] ähnlich |
| 9 | mittel | Berater mit Ausführ-Knopf besteht noch: Hof › **Rat** („Annehmen führt den Vorschlag aus“), auf dem Handy als Leiste auf der Karte; dazu Einstellung „Berater-Stimmen“. Widerspricht der Vorgabe „keine Berater“. | `openRat` 29629, `ratHtml` 29620 | Handy quer: Karte oben links „Rat“; Fenster per `openRat()` | [G] `img/ipad_rat.png`, `quer_karte.png`; Erreichbarkeit auf dem iPad nicht geprüft. **Frage an Moritz** |
| 10 | niedrig | Regen in der Schlacht: lange helle Striche wirken wie Kratzer und verschleiern besonders die Stadt 1792. Alle drei Kampagnenschlachten hatten „Regen“. | `wetterVon` / Kern | Schlacht zu Spielbeginn | [G] `img/f4_a.png`; Häufigkeit nicht gemessen |
| 11 | niedrig | Alexandria liegt in reiner Dünenwüste, das Nildelta beginnt erst weit östlich. | Geländefarbe | Welt 300 v. Chr., `alexandria` | [G] `img/k0_alexandria.png` |
| 12 | niedrig | Menü „Mehr“ und Einstellungen noch im alten Muster: „Mehr“ als schmale zentrierte Spalte ohne Bezug zur Überschrift, ohne Symbole; Sprecher mit langer Anleitung. | `openMenuMore` 26911 | Menü › Mehr | [G] `img/ipad_mehr.png`, `ipad_einst.png` |
| 13 | niedrig | Leitlinie: Erfolge mit Emojis statt Bildern (38 Textzeilen); Hof mit 7 Reitern (Leitlinie max. 4). | `openAch` 17362, `hszHtml` | Chronik › Erfolge; Hof | [G] `img/ipad_erfolge.png`, `ipad_hof.png` |
| 14 | niedrig | `img/siege_n1.webp` direkt angefragt → 404. | Bildzuordnung `siege_n1` (liegt in `pb_kampf`) | Lauf ab 1792 | [G] Konsole; sichtbare Folge nicht geprüft |
| 15 | niedrig | Handy quer: durchgehend altes Pergament-Kleid, iPad dunkel. Bekannt, Handy zweitrangig. | `SZ` (unter 960×620) | 844×390 | [G] `img/quer_*.png` |

Gut gesehen: Startbildschirm, Forschung, Stadt betreten, Verhandlungstisch, Schatzkammer, Reich, Speichern, Hilfe,
Karte mit Städten und Küsten, Sturm Antike/Mittelalter. Keine englischen Reste, keine Zahlen mit mehr als einer Nachkommastelle gefunden.

## Backlog-Abgleich

### Laut Code/Verlauf erledigt, im Backlog aber noch als offen zu lesen
| Eintrag | Beleg |
|---|---|
| `[ ] Geheimauftrag statt Agentenfiguren` | v252; `GEH`/„Geheimauftrag“ 16186, 20686, 30389 ff. |
| v246: Reiter/Elefanten ins Kampfmodell, Rom–Karthago, Schalter „Test“ weg | v251 (Standard, 8:16); Text „Neue Echtzeitschlacht (Test)“ nicht mehr vorhanden |
| v245: Muskete/Kanone Epoche 3–4; mittelalterliche Geschütze; Heerfiguren | v257; v336 (`ARTG`); v281/v296 (`HEER`) – Lücken siehe Fehler 3 |
| Schlacht-Plan R5, R6, R8, F1 | R5 v230, R6 v231, R8 v232/v265 (Sturm), Körpervarianten v336 (vier Looks) |
| Feldherr wirkt in der Kampagne nicht | `eschGenSchicksal` 28171 |
| Artillerie „Kanonen“/„undefined“ (28.10.) | `EPOCH_UNIT_NAMES` 11370, `unitName` 11569 |
| Fehlende Gebäudebilder und Völkerporträts | `b_salpeterei_x1`, `b_pulvermuehle_x1`, `b_giesserei_x1`, `b_stelen_x1`, `b_boerse_x1`, `vm_habescha_x1`, `vm_indigen_x1`, `vm_japanisch_x1`, `vm_koreanisch_*`, `vm_suedostasiatisch_*` |
| `img/g_gewuerz` fehlt | kein Verweis mehr |
| v277/v268: Städte anderer Kulturen alte Dioramen | v268 `weltStadt` |
| v281: Geschütze/Kamele/Streitwagen ohne Kartenfigur | v344, v349 (`wagen()`, `_kam`) |
| v259: Sturm auf Mauern in neuer Schlacht | v265 |
| v361: Höfe im Schnee ohne Schneedächer | v362 |
| v256-Liste „Grafikfehler Bilderserie“ (Leitern, Elefant, Häfen) | v347–v349; Amphitheater laut Entscheidung 25.12. erledigt |
| Kopf „Stand 22.12., v246“ | Stand ist v363; Abschnitte „Läuft / gleich als Nächstes“ (v198–v200) sind überholt |

### Noch offen (soweit prüfbar)
- Spätspiel-Gold (Fehler 1). Stadtbilder/Karte Epoche 1–4 (Daueraufgabe; Fehler 4–6).
- Sturm hängt selten (24.12.) – nicht nachgestellt. `truppenbau_t` „Forschungskarten“ – nicht ausgeführt.
- Hannibal: Ankunft Poebene, Gallier-Aufstände; Kaleb/USA-Balance und neue Entscheidungen – Designfragen, nicht geprüft.
- Umgekehrter Hinterhalt (Spieler wird überfallen), Falle/Kessel, Nachbild (`konzept_momente.md`).
- Zurückgestellt: KI-Charakter, Finale im Endlosspiel (Buchende 1821 deckt es teilweise), Forschungs-Querverbindungen.
- Moritz testet selbst: Seeschlacht, Sturm auf volle Festung. iPad-Bildrate.

## Vorschläge (nur Ergänzungen, Spieler entscheidet selbst)

| # | Vorschlag | Nutzen | Aufwand |
|---|---|---|---|
| 1 | **Großvorhaben als Goldsenke:** ab 1510 sichtbare, teure Bauten auf der Karte (Residenz, Kanal, Arsenal) in Stufen, mit Feier und Chronikbild; man wählt selbst, was und wo. | Spätspiel bekommt Ziele, löst Fehler 1 | mittel (neue Gemälde: PC) |
| 2 | **Eigene Truppen in der Schlacht:** Namen, Karten und Farben aus der Kampagne, dazu Ehrennamen der Veteranen an Fahne und Karte. | Gegner haben Gesicht, Bindung ans Heer | klein |
| 3 | **Sturm der Neuzeit:** Bastionen, Belagerungsbatterie, Bresche wächst sichtbar; Sturmzeitpunkt wählen. | Epoche 3–4 fühlt sich anders an | groß |
| 4 | **Schlachtorte auf der Karte:** Marker mit Namen („Feld von Reate“), antippen zeigt Nachbild und Verluste. | Eigene Geschichte, mehr als Rome 2 | klein–mittel |
| 5 | **Belagerung auf der Karte lesbar:** Lagerring, Vorrat der Stadt als Balken, statt Protokollzeilen je Runde. | Weniger Text, klare Entscheidung Sturm/Warten | klein–mittel |
| 6 | **Erzfeind tritt auf:** Herrscherbild vor Krieg, nach Niederlage, bei Friedensbitte; ohne Vorschau, KI-Verhalten unverändert. | Persönliche Rivalität | mittel |
| 7 | **Überfall auf den Spieler** und Falle/Kessel als Schlachtart (Konzept vorhanden). | Abwechslung, Spannung beim Marschieren | mittel |
| 8 | **Triumphzug** nach Fall einer Hauptstadt: eigene Truppen ziehen durch das Stadtbild, Wahl: schonen, Beute, Fest. | Höhepunkt pro Eroberung | mittel (bestes Ergebnis mit PC-Bildern) |
| 9 | **Wetter und Stunde vor der Schlacht** zeigen, Wahl „jetzt“ oder „im Morgengrauen“; Regen dezenter. | Mehr Taktik, schöneres Bild | klein |
| 10 | **Schlachtfeld passt zur Karte:** Wahrzeichen, Stadtsilhouette, Fluss/Küste aus genau dieser Lage am Horizont. | Ortsgefühl | mittel |
| 11 | **Krisen als Kapitel im Spätspiel** (Aufstand, Koalition, Seuche) mit sichtbarem Verlauf und eigener Entscheidung. | Gegen ruhiges Spätspiel | mittel |
| 12 | **Die KI-Züge sehen:** wichtige fremde Märsche kurz mit Kamera zeigen, abbrechbar. [V] Ob das heute schon teilweise geschieht, nicht geprüft. | Welt wirkt lebendig | klein–mittel |
