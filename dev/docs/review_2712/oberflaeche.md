# Prüfbericht Oberfläche und Verständlichkeit (Agent „oberflaeche“, 27.12.2026, Stand v445)

Blick eines neuen Spielers am iPad quer (1180×820, Finger) und am iPhone quer (844×390). Am Spiel wurde nichts geändert.
**Nicht getestet: echtes iPad, echtes iPhone, Safari.** Alles lief in Chromium mit Software-Grafik; Bildraten wurden nicht gemessen.

Kennzeichen: **[B]** im Bild gesehen · **[M]** im Lauf gemessen (Größen, Wörter) · **[C]** im Code gelesen · **[A]** älteres Bild vom 25.12. (v363, `/tmp/pruef/img/`) · **[V]** vermutet.

## 0. Was die drei Browserläufe taugen (bitte zuerst lesen)
- **Lauf A** (Kampagne): Hauptmenü, Freie Schlacht und Stadt sind brauchbar. Die Kartenbilder 03–09 sind wertlos, das Startmenü lag darüber (mein Fehler im Skript).
- **Lauf B** (Schlacht-Prototyp): vollständig, iPad und iPhone.
- **Lauf C** (Kampagne): Alle Schauplätze („SZ“) sind echt. Zwei Einschränkungen durch meinen Testaufbau (`#top` blieb versteckt):
  1. Auf den Kartenbildern c01–c04 fehlt der Rahmen (Kopf, rechte Leiste, untere Leiste). Für den Rahmen gelten die Bilder vom 25.12. [A].
  2. Die alten Fenster (Viertel, Festung, Speichern, Ereignis, Einstellungen, Rundenmeldung) erscheinen in meinen Bildern im Pergament-Stil. Am iPad sind sie im echten Spiel dunkel (siehe `ipad_einst.png` [A]). **Aufbau und Wörter stimmen, das Aussehen nicht.** Den Pergament-Stil bekommt aber das iPhone wirklich.
- Rundenbericht, Eroberungsfenster, Schlacht-Vorfenster, Laden, Hilfe: nicht fotografiert.
- Bilder: `/tmp/rv_oberflaeche_*.jpg`, Messwerte: `/tmp/rv_oberflaeche_{a,b,c}.json`.

## 1. Die zehn größten Schwächen

**1. Das iPhone bekommt ein anderes Spiel.** [C][B][A]
`SZ.ok()` verlangt 960×620 (`imperium.html` Z. 33217), `lstAn()` hängt daran. Unter dieser Größe gibt es keinen Schauplatz und keine neue Leiste: altes Pergament, rechte Leiste nur aus acht Zeichen ohne Namen, roter Rundenknopf, altes „Rat“-Blatt (`quer_karte.png`), Forschung als Fenster mit 841 Wörtern und 4574 px Rollhöhe (`h3_forschung.jpg` [M]), altes Achteck-Menü (`h4_menue.jpg`), Stadt als Liste mit 1106 px (`h2_stadt.jpg`).
Wirkung: Wer am iPad gelernt hat, findet am iPhone nichts wieder. Jede Änderung muss doppelt gepflegt werden.

**2. Der wichtigste Bauweg der Hauptstadt ist ein altes Fenster, und es gibt zwei Bausysteme.** [B][C]
Die Leiste zeigt für Roma vier Viertel und die Festung (`ipad_stadt.png` [A]). Antippen öffnet `vtAuf` / `festAuf` als `showModal` (`c06_viertel.jpg`, `c05_festung.jpg`): vier Reiter „Herz, Höhe, Wasser, Vorstadt“ und eine Liste. „Betreten“ zeigt dagegen Einzelgebäude, Bauplätze, Betriebe und „Aufgabe: noch keine“ (`10_stadt.jpg`). Der Kampagnen-Bericht (`kampagne.md`, Punkt 1) beschreibt dasselbe von der Regelseite.
Wirkung: Der Spieler weiß nicht, wo er baut. Der schönste Bildschirm (Stadt) und der wichtigste Bauweg (Viertel) gehören nicht zusammen.

**3. Das Rundenende ist eine Folge alter Fenster ohne Zusammenfassung.** [B][C]
Nach „Runde beenden“ kommt ein Textfenster nach dem anderen (`c20_runde.jpg`: „Erzfeind: Karthago“, zwei Knöpfe). Im Code stehen dafür über 15 eigene Fenster (`showReport`, `showEvent`, `showConquest`, `showEpochNews` …), alle über `showModal`. Der Bericht verweist mit „📍 zeigt den Ort auf der Karte“ (Z. 28166) auf ein Emoji. `endTurn` fragt nie nach, obwohl ohne Forschungsziel „die Forschung dieser Runde verfällt“ (Text in `c07_reich.jpg`).
Wirkung: Der wichtigste Takt des Spiels fühlt sich wie Wegklicken an. Verlust ohne Warnung.

**4. Begriffe und Zahlen werden nirgends erklärt.** [B][C]
Beispiele: „Braucht Stadt“ (Festung, Roma ist „Marktflecken“), „Hofhaltung: Bescheiden, Standesgemäß, Prächtig“ ohne Kosten (`c12_hof.jpg`), „Kundschafter · 60“ (`c10_diplomatie.jpg`), „Kampagnenstärke 9“, „Tempo 1,4 · 3,8 m/s“ (`s4_info.jpg`), die Zahlen 213/293 am Kraftbalken und 62/65 im Ring der Truppenkarten (`s1_aufstellung.jpg`). 60 `title`-Attribute im Code wirken am Finger nicht. Langes Drücken gibt es nur auf der Karte (`holdInfo`).
Wirkung: Der Spieler rät. Genau hier sind große Strategiespiele heute am weitesten.

**5. Die Schlacht sagt am Anfang nicht, was zu tun ist.** [B][C]
`s1_aufstellung.jpg`: kein Satz, nur „Beginnen“. Der Hinweis „Truppen wählen, kurz halten und eine Linie ziehen“ steht im Code (Z. 5802), im Bild ist er nicht zu sehen. Lasso, Linie ziehen und Drehen muss man kennen.
Wirkung: Neulinge drücken „Beginnen“ und sehen zu.

**6. Das Schlachtergebnis ist eine Tabelle und nennt keine Folgen.** [B]
`s6_ende.jpg`: sechs Zeilen „Rest 39 · geflohen 0 · gefallen 1 · Abschüsse 7“ und drei Summenzeilen. „Abschüsse“ steht auch bei Schwertkämpfern. Kein Bild des Sieges, kein Wort zu Beute, Stadt, Feldherr. Im Prototyp nur „Noch einmal“ (kein Weg ins Menü; im Hauptspiel nicht geprüft). Am iPhone sieht man anderthalb Zeilen (`sh4_ende.jpg`).

**7. Vier Arten von Knöpfen nebeneinander.** [B]
Startmenü: Bronze-Plaketten mit Zeichen und Erklärzeile (`01_start.jpg`). Spielmenü: reine Textzeilen ohne Zeichen (`c15_menue.jpg`). Leiste und Verhandlung: runde Bronze-Zeichen mit Namen (so wie Moritz es will). Stadt: „Aufgabe: noch keine“ und „Ausheben“ als bloßer Text (`10_stadt.jpg`). Dazu Textreiter (Hof, Forschung, Reich) und dunkle Kästen („Stimmung, Versorgung …“ in `c07_reich.jpg`).
Wirkung: Man erkennt nicht auf einen Blick, was antippbar ist.

**8. Zu viele Reiter, Unterseiten führen ins Alte zurück.** [B][C]
Hof: sieben Reiter plus drei Hofhaltungs-Stufen plus „Reichsfest“ in zwei Zeilen (`c12_hof.jpg`). Schatzkammer: „Haushalt genau, Siedlungen, Warenketten, Handel“ öffnen alte Fenster (`WSZ_T`, `altAuf`). Reich: „Alle Regionen, Ziele, Mächte“ ebenso (`szene_t.js` prüft das sogar: „alte Seiten führen weiter“). Chronik: vier Reiter über einer Protokoll-Liste (`ipad_chronik.png` [A]).
Zahlen: 137 `showModal`-Aufrufe gegen 19 `SZ.zeigen`.

**9. Gesperrtes ohne Weg, Sackgassen.** [B]
Festung: Knopf „Mauern bauen · Braucht Stadt“, darunter noch einmal „Braucht Stadt“, sonst nur „Zurück“ (`c05_festung.jpg`). Kein Hinweis, wie Roma „Stadt“ wird. Forschung „Reichsreform“: derselbe Sachverhalt zweimal mit verschiedenen Wörtern („Fortschritte“ / „Techniken“, „Heer“ / „Militär“, „Geist und Staat“ / „Kultur“) (`c09_forschung_wahl.jpg`). Gut gelöst ist es in der Leiste: gesperrte Zeichen nennen beim Antippen den Grund (`data-lz`, [C]).

**10. Rückmeldung und Rückgängig nur für den Marsch.** [C]
Bauen, Ausheben, Ernennen und Steuern gelten beim ersten Tipp. Rückgängig gibt es nur für Märsche ohne Kampf (`undoBub`). Bau lässt sich abbrechen, Ausheben nicht (kein Weg im Code gefunden). Die Schauplätze zeigen die Folge vorher (Kosten, Dauer, Wirkung), aber keine Bestätigung nach dem Tipp außer einer kurzen Zeile (`toast`).

## 2. Jeder Bildschirm einzeln
Spalten: Wörter [M] · kleinste Ziele [M] · Art · Urteil nach drei Sekunden.

| Bildschirm | Wörter | Ziele < 44 px | Art | Urteil | Bild |
|---|---|---|---|---|---|
| Hauptmenü | 54 | keine | eigen | Klar. Sechs Plaketten in einer Spalte. „Weiterspielen“ fehlt ohne Spielstand, gut. | `/tmp/rv_oberflaeche_01_start.jpg` |
| Freie Schlacht | 75 | keine | eigen | Klar, schön. „In die Schlacht“ verdeckt die letzte Truppenkarte, dritte Reihe abgeschnitten. | `/tmp/rv_oberflaeche_02_frei.jpg` |
| Karte mit Leiste | etwa 20 | Heermarken 62–68×26 | neu | Ruhig, Karte frei. Zahl am Stundenglas („7“) ohne Wort. Auf der Karte ⚔ und 🕊 als Schriftzeichen. | `/tmp/pruef/img/ipad_stadt.png` [A] |
| Heer gewählt | – | – | neu | Fünf Zeichen mit Namen, Zustand „bereit“. Gesperrtes grau, Grund beim Antippen. | `/tmp/pruef/img/ipad_heer.png` [A] |
| Marschziel | 5 | – | alt gefärbt | „➜ Einrücken, Gebiet von Etrusker“ plus „Am Ziel bestätigen oder ✕ Abwählen“ oben rechts, weit vom Ziel. | `/tmp/rv_oberflaeche_c03_heer_ziel.jpg` |
| Ausheben | – | – | neu | Acht gleiche Karten, Preis, Zweck. „stark im…“ abgeschnitten. | `/tmp/tr_ausheben2.png` (24.12.) |
| Stadt betreten | 87 | „Abreißen“ 86×36 | SZ | Schönstes Bild. Graue Zeilen auf hellem Himmel schwer lesbar, zwei Textknöpfe, „90 Gold · 2 Runden“ bricht um. | `/tmp/rv_oberflaeche_10_stadt.jpg` |
| Aufgabe der Stadt | 95 | keine | SZ | Neun gleiche Kacheln mit Grund in Gold. Gut. Nicht sichtbar, was gewählt ist. | `/tmp/rv_oberflaeche_c19_aufgabe.jpg` |
| Viertel | 55 | Reiter 110×42 | Fenster | Vier Reiter, Liste, „Dafür weicht Tempel“ rot. Software-Aufbau. | `/tmp/rv_oberflaeche_c06_viertel.jpg` |
| Festung | 21 | keine | Fenster | Sackgasse, siehe Schwäche 9. | `/tmp/rv_oberflaeche_c05_festung.jpg` |
| Reich | 56 | keine | SZ | „Das braucht dich“ mit vier Bildkarten ist der beste „Was jetzt?“-Ort. Links vier Kästen ohne Zeichen. | `/tmp/rv_oberflaeche_c07_reich.jpg` |
| Forschung | 79–116 | keine | SZ | Fertig. Ganze Epoche auf einen Blick, „oder“-Paare, „Das öffnet“ mit Bild. | `/tmp/rv_oberflaeche_c08_forschung.jpg` |
| Diplomatie (Karte) | 23 | keine | SZ | „Tippe ein Reich auf der Karte an.“ Legende als Text. Kleine Reiche schwer zu treffen [V]. | `/tmp/rv_oberflaeche_c10_diplomatie.jpg` |
| Verhandlung | 49 | keine | SZ | Fertig. Gesicht, Waage, zwei Seiten. Elf Zeichen sind viel, aber geordnet. | `/tmp/rv_oberflaeche_c11_verhandlung.jpg` |
| Hof | 78 | keine | SZ | Stühle gut. Elf Reiter-Ziele oben, 200 px leer, zwei Bewerber mit demselben Gesicht. | `/tmp/rv_oberflaeche_c12_hof.jpg` |
| Statthalter | 42 | „Regeln“ 36 hoch | SZ | Hintergrund ist das Stadtbild von Roma. Eine Kachel, viel Leere. | `/tmp/rv_oberflaeche_c13_statthalter.jpg` |
| Schatzkammer | 53 | keine | SZ | Gut. Steuern mit Münzen, Folge in Worten („wie gewohnt“). | `/tmp/rv_oberflaeche_c14_wirtschaft.jpg` |
| Spielmenü | 18 | keine | SZ | Klar, aber ohne Zeichen, anders als das Startmenü. | `/tmp/rv_oberflaeche_c15_menue.jpg` |
| Speichern | 23 | keine | Fenster | Verständlich. Eingabefeld und Knopf wie ein Formular. | `/tmp/rv_oberflaeche_c16_speichern.jpg` |
| Einstellungen | 106 | Haken 22×22, Regler 36 hoch | Fenster | Systemregler. Text „Bedienungshilfen → Gesprochene Inhalte → Stimmen“. | `/tmp/pruef/img/ipad_einst.png` [A] |
| Chronik | – | – | Fenster | Protokoll-Liste, vier Reiter. | `/tmp/pruef/img/ipad_chronik.png` [A] |
| Ereignis | 29 | keine | Fenster mit Bild | Aufbau gut: großes Bild, zwei Wahlen mit Folge. Lesbarkeit in meinem Bild nicht beurteilbar. | `/tmp/rv_oberflaeche_c17_ereignis.jpg` |
| Rundenmeldung | 38 | keine | Fenster | Text, zwei Knöpfe. | `/tmp/rv_oberflaeche_c20_runde.jpg` |
| Schlacht Aufstellung | 74 | „i“ 40×40 | Schlacht | Schön, aber stumm. Unten „0,8 B/s“ sichtbar (Prototyp, Software-Grafik, keine echte Bildrate). | `/tmp/rv_oberflaeche_s1_aufstellung.jpg` |
| Schlacht Kampf | 92 | „i“ 40×40 | Schlacht | Gut: acht Bronze-Zeichen mit Namen, Karten mit Zustand „kämpft“. | `/tmp/rv_oberflaeche_s3_kampf.jpg` |
| Einheiten-Info | 128 | „×“ klein | Schlacht | Tabelle mit sieben Werten, Zeile „Figuren: eigenes Paket (A6_keltisch)“ gehört nicht ins Spiel. | `/tmp/rv_oberflaeche_s4_info.jpg` |
| Pause | 88 | – | Schlacht | „Pause“ steht zweimal. Kein Rückzug, kein Ton im Prototyp. | `/tmp/rv_oberflaeche_s5_pause.jpg` |
| Schlacht Ergebnis | 100 | keine | Schlacht | Siehe Schwäche 6. | `/tmp/rv_oberflaeche_s6_ende.jpg` |
| iPhone Kampf | 68 | Schrift ab 9,5 px | Schlacht | Spielbar. Fahnen überdecken sich und die linken Knöpfe. | `/tmp/rv_oberflaeche_sh3_kampf_ohne_info.jpg` |
| iPhone Info | 103 | – | Schlacht | Tafel verdeckt die Hälfte der eigenen Karten. | `/tmp/rv_oberflaeche_sh2_kampf.jpg` |
| iPhone Kampagne | 841 (Forschung) | „?“ 34×34 | alt | Siehe Schwäche 1. | `/tmp/rv_oberflaeche_h3_forschung.jpg` |

Schauplätze zusammen: 18 bis 116 Wörter, kein Ziel unter 44 px außer zwei Textknöpfen, kein abgeschnittener Text, kleinste Schrift 13,5 px [M]. Das ist der Maßstab für den Rest.

## 3. Wege: Tipps für die zehn häufigsten Handlungen
Aus Code und Bildern gezählt, nicht mit dem Finger nachgespielt.

| Handlung | Tipps | Weg | Anmerkung |
|---|---|---|---|
| Bauen (Viertel) | 3 + 1 | Stadt → Viertel in der Leiste → Wahl, dann „Zurück“ | baut sofort, Fenster bleibt offen |
| Bauen (Einzelgebäude) | 3 + 1 | Stadt → Betreten → Gebäude (freier Platz ist vorgewählt), dann ✕ | zweiter Weg für dieselbe Stadt |
| Ausheben | 3 | Stadt → Ausheben → Truppe | gut, Tafel bleibt für die nächste offen |
| Heer bewegen | 3 | Heer → Ziel → am Ziel bestätigen | oder ziehen; Rückgängig vorhanden |
| Angreifen | 3 | wie Bewegen; Marke nennt Aussicht und „Bedeutet Krieg mit …“ [C] | Schlacht-Vorfenster nicht geprüft |
| Forschen | 2–3 | Forschung → (Technik) → Erforschen | erste Technik ist vorgewählt |
| Vertrag | 4 | Diplomatie → Reich auf der Karte → Vertragsart → Vorschlagen | Antwort nicht geprüft |
| Steuern | 2 | Gold oben → Stufe | sehr gut |
| Statthalter | 4 | Hof → Statthalter → Ernennen → Mann | letzter Schritt vermutet; oder Reich → Karte „Statthalter möglich“ |
| Runde beenden | 1 + n | Stundenglas, dann je Meldung ein Tipp | keine Rückfrage |
| Speichern | 3 | Menü → Speichern → Neu speichern | gut |

Kein Weg ist zu lang. Schwach sind die Enden: Fenster bleibt offen, kein Zeichen „erledigt“, Meldungen einzeln.

## 4. Vergleich mit dem Stand der Technik
Aus meinem Wissen über aktuelle Strategiespiele, ohne neue Recherche; `dev/docs/recherche_oberflaeche.md` habe ich nicht erneut gelesen.

| Baustein | Stand der Technik | Imperium heute | Vorschlag im Stil „Spiel statt Software“ |
|---|---|---|---|
| Erklärung beim Antippen von Begriffen | Begriff im Text antippen, Karte geht auf, darin weitere Begriffe | fehlt; nur langes Drücken auf der Karte | Goldene Wörter im Text. Antippen zeigt ein kleines Pergament mit Bild und einem Satz, darin höchstens ein weiteres goldenes Wort. Eine Wortliste für alle Bildschirme. |
| Vorschau der Folgen | Vorher/Nachher vor jeder Entscheidung | gut in Stadt, Forschung, Steuern, Angriff; fehlt bei Viertel-Umbau (nur „Dafür weicht Tempel“), Hofhaltung, Vertrag | Unter jeder Wahl eine Zeile „danach“: zwei Werte mit Pfeil, grün oder rot. |
| „Was jetzt?“ | Ein Knopf führt zum nächsten offenen Punkt und wird erst dann „Runde beenden“ | Zahl am Stundenglas, Karten in „Reich“, Faden-Karte oben links ([C], im Bild nicht gesehen) | Das Stundenglas trägt Bild und Wort des nächsten offenen Punkts („Forschung wählen“). Antippen springt hin. Erst wenn nichts wartet, heißt es „Runde beenden“. Lang drücken beendet immer. |
| Benachrichtigung mit Sprung | Meldungen als Bildmarken am Rand, Antippen fliegt zum Ort | einzelne Fenster, „📍“ im Bericht | Nach der Runde legt ein Bote bis zu fünf Bildmarken links ab. Antippen fliegt zur Stelle und zeigt dort die Karte. Nur Wahlen (Ereignis, Forderung) öffnen sich von selbst. |
| Rückgängig | ein Schritt zurück, solange nichts aufgedeckt wurde | nur Marsch | Derselbe Bronze-Pfeil auch nach Bauen, Ausheben, Ernennen und Steuern, bis zum Rundenende. |
| Lernen im Spiel | kurze Aufgaben statt Einführungstext | Faden mit neun Schritten, dazu alte Einführung | Faden behalten, alte Einführung streichen (siehe `kampagne.md`). In der Schlacht drei stumme Gesten-Bilder beim ersten Mal. |

## 5. Vollständige Defizitliste

| Titel | Bereich | Schwere | Aufwand | braucht PC? | Vorschlag |
|---|---|---|---|---|---|
| iPhone bekommt alte Oberfläche | Rahmen | hoch | L | nein | Schauplätze mit eigener Anordnung für 844×390 (eine Spalte weniger, Tafel unten rollt), dann alte Wege löschen |
| Viertel als altes Fenster | Stadt | hoch | M | nein | Viertel in die Stadtseite: vier Orte im Bild statt Bauplätze, Wahl unten wie heute |
| Zwei Bausysteme in einer Stadt | Stadt | hoch | L | nein | läuft schon („Neue Stadtseite“); Leiste und „Betreten“ müssen dasselbe zeigen |
| Festung als altes Fenster mit Sackgasse | Stadt | hoch | S | nein | Grund ausschreiben: „Mauern ab Stadt. Roma wächst: 25 von 100.“ Später fünfter Ort der Stadtseite |
| Rundenende ohne Zusammenfassung | Runde | hoch | L | nein | Bote mit Bildmarken, siehe Abschnitt 4 |
| Keine Rückfrage bei verfallender Forschung | Runde | hoch | S | nein | Stundenglas zeigt den offenen Punkt statt zu beenden |
| Keine Begriffserklärung am Finger | alle | hoch | M | nein | goldene Wörter, eine Wortliste |
| Schlacht-Aufstellung ohne Hinweis | Schlacht | hoch | S | nein | ein Satz über den Karten beim ersten Mal, drei Gesten-Bilder |
| Schlachtergebnis als Tabelle | Schlacht | mittel | M | ja (Sieg- und Niederlagebild) | Bild, ein Satz, drei Folgen; Einheitenliste auf Antippen |
| Zahlen ohne Bedeutung in der Schlacht | Schlacht | mittel | S | nein | 213/293 mit Wort „Mann“; Ringzahl als Wort beim Antippen („Moral gut“) |
| Entwicklerzeilen in der Einheiten-Info | Schlacht | mittel | S | nein | „Figuren: eigenes Paket …“ und „Kampagnenstärke“ nur im Prüfmodus |
| „B/s“-Anzeige sichtbar | Schlacht | niedrig | S | nein | nur mit Schalter (im Hauptspiel nicht geprüft) |
| „Abschüsse“ bei Nahkämpfern | Schlacht | niedrig | S | nein | „besiegt“ |
| iPhone: Info verdeckt eigene Karten, Schrift 9,5 px | Schlacht | mittel | S | nein | Tafel oben rechts, Schrift mindestens 12 px |
| iPhone: Fahnen überdecken Knöpfe | Schlacht | niedrig | S | nein | Fahnen am Rand ausblenden oder verkleinern |
| Vier Knopfarten | alle | mittel | M | nein | zwei Arten: Bronze-Zeichen mit Name, Bronze-Balken für die Hauptwahl |
| Spielmenü ohne Zeichen | Menü | mittel | S | nein | dieselben Plaketten wie im Startmenü (Bilder `ui_*` sind da) |
| Textknöpfe in der Stadt | Stadt | mittel | S | nein | „Aufgabe“ und „Ausheben“ als Bronze-Zeichen wie in der Leiste |
| Graue Zeilen auf hellem Bild | Stadt, Statthalter | mittel | S | nein | dunkler Verlauf oben stärker oder Schrift Elfenbein |
| Hof: elf Reiter-Ziele | Hof | mittel | M | nein | vier Orte als Bild-Chips; Hofhaltung als eigene Wahl mit Kosten |
| Hofhaltung ohne Folge | Hof | mittel | S | nein | je Stufe eine Zeile: Kosten und Wirkung |
| Gleiche Gesichter bei Bewerbern | Hof | niedrig | S | ja (mehr Porträts) | bis dahin gleiche Bilder nie nebeneinander |
| Statthalter mit Stadtbild | Hof | niedrig | S | ja (eigenes Bild) | bis dahin Hofbild |
| Unterseiten fallen ins Alte | Reich, Schatz, Chronik | mittel | L | nein | Reihenfolge: Ziele, Alle Regionen, Haushalt; Rest streichen oder zusammenlegen |
| Diplomatie nur über Kartentipp | Diplomatie | mittel | S | nein | Wappenreihe der Nachbarn unten als zweiter Weg |
| „Kundschafter · 60“ | Diplomatie | niedrig | S | nein | Zeichen mit Name und Preis |
| Reichsreform doppelt erklärt, zwei Wortfelder | Forschung | niedrig | S | nein | eine Zeile, Wörter wie in den Überschriften |
| Marsch-Hinweis weit vom Ziel | Karte | niedrig | S | nein | nur die Marke am Ziel, Hinweis oben streichen |
| Emoji und Schriftzeichen als Symbole | alle | mittel | M | teils (neue Zeichen) | ⚔ 38×, ⚖ 24×, 📜 20×, ⚑ 19×, ⚠ 18×, 👑 13× im Quelltext; nach Häufigkeit durch `ui_*`-Bilder ersetzen |
| Einstellungen als Systemregler | Menü | niedrig | M | nein | Haken 44 px, Regler dicker; drei Bildkarten für die Grafikstufe (Leitlinie) |
| Chronik als Protokoll | Menü | niedrig | M | nein | nach Runden gruppiert mit Ereignisbild |
| Speichern als Formular | Menü | niedrig | S | nein | Name vorgeben, ein Bronze-Knopf; Umbenennen später |
| Hof → Rat erklärt alte Oberfläche | Hof | mittel | S | nein | Seite streichen („oben links unter Jetzt wichtig“ gibt es nicht mehr) [A] |
| Freie Schlacht: Startknopf verdeckt Karte | Start | niedrig | S | nein | Liste endet über dem Knopf |
| Zahl am Stundenglas ohne Wort | Karte | niedrig | S | nein | siehe „Was jetzt?“ |
| Kein Rückgängig außer Marsch | alle | mittel | M | nein | siehe Abschnitt 4 |

## 6. Rangliste der Bildschirme
**Fertig**
1. Forschung · `/tmp/rv_oberflaeche_c08_forschung.jpg`
2. Verhandlungstisch · `/tmp/rv_oberflaeche_c11_verhandlung.jpg`
3. Freie Schlacht · `/tmp/rv_oberflaeche_02_frei.jpg`
4. Hauptmenü · `/tmp/rv_oberflaeche_01_start.jpg`
5. Karte mit Leiste, Heer, Ausheben · `/tmp/pruef/img/ipad_heer.png` [A]
6. Aufgabe der Stadt · `/tmp/rv_oberflaeche_c19_aufgabe.jpg`
7. Schatzkammer · `/tmp/rv_oberflaeche_c14_wirtschaft.jpg`

**Fast fertig (Feinschliff)**
8. Stadt betreten · `/tmp/rv_oberflaeche_10_stadt.jpg`
9. Reich · `/tmp/rv_oberflaeche_c07_reich.jpg`
10. Schlacht Kampf am iPad · `/tmp/rv_oberflaeche_s3_kampf.jpg`
11. Hof, Ämter · `/tmp/rv_oberflaeche_c12_hof.jpg`
12. Spielmenü · `/tmp/rv_oberflaeche_c15_menue.jpg`

**Braucht Arbeit**
13. Schlacht Aufstellung · `/tmp/rv_oberflaeche_s1_aufstellung.jpg`
14. Diplomatie-Karte · `/tmp/rv_oberflaeche_c10_diplomatie.jpg`
15. Statthalter · `/tmp/rv_oberflaeche_c13_statthalter.jpg`
16. Einheiten-Info in der Schlacht · `/tmp/rv_oberflaeche_s4_info.jpg`
17. Schlacht am iPhone · `/tmp/rv_oberflaeche_sh2_kampf.jpg`
18. Einstellungen · `/tmp/pruef/img/ipad_einst.png` [A]
19. Ereignis (Aufbau gut, Aussehen nicht beurteilt) · `/tmp/rv_oberflaeche_c17_ereignis.jpg`

**Muss neu**
20. Schlacht Ergebnis · `/tmp/rv_oberflaeche_s6_ende.jpg`
21. Speichern · `/tmp/rv_oberflaeche_c16_speichern.jpg`
22. Chronik · `/tmp/pruef/img/ipad_chronik.png` [A]
23. Rundenmeldungen · `/tmp/rv_oberflaeche_c20_runde.jpg`
24. Viertel · `/tmp/rv_oberflaeche_c06_viertel.jpg`
25. Festung · `/tmp/rv_oberflaeche_c05_festung.jpg`
26. Hof → Rat · `/tmp/pruef/img/ipad_rat.png` [A]
27. Kampagne am iPhone insgesamt · `/tmp/rv_oberflaeche_h3_forschung.jpg`, `/tmp/pruef/img/quer_karte.png` [A]

## 7. Die fünf Ideen mit dem größten Gewinn
1. **Das Stundenglas führt.** Es zeigt den nächsten offenen Punkt mit Bild und Wort und springt hin; erst danach beendet es die Runde. Löst „Was jetzt?“, die fehlende Rückfrage und die stumme Zahl. Aufwand S bis M, kein PC. Daten sind da (`ratListe`, `fadenL`).
2. **Der Bote statt der Fensterfolge.** Meldungen nach der Runde als Bildmarken am linken Rand, Antippen fliegt zum Ort. Aufwand L, kein PC (Bilder `ev_*` vorhanden).
3. **Viertel und Festung auf die Stadtseite.** Ein Bild, fünf Orte, Wahl unten. Entfernt zwei alte Fenster und das doppelte Bausystem. Aufwand M bis L, kein PC. Passt zur laufenden Arbeit „Neue Stadtseite“.
4. **Goldene Wörter.** Eine Wortliste mit etwa 40 Begriffen (Marktflecken, Stadt, Ordnung, Moral, Hofhaltung, Kundschafter …), Antippen zeigt ein kleines Pergament. Aufwand M, kein PC.
5. **Schlacht mit Anfang und Ende.** Drei Gesten-Bilder vor der ersten Schlacht, Ergebnis als Bild mit drei Folgen. Aufwand M, Sieg- und Niederlagebilder vom PC.

Erst danach lohnt das iPhone: Die Schauplätze kommen mit wenig Text aus und lassen sich für 844×390 umstellen, wenn die alten Fenster weg sind.

## 8. Was ich nicht prüfen konnte
- Echtes iPad und iPhone, Safari, Hochformat, Fingerbedienung, Bildrate.
- Kartenrahmen im heutigen Stand (nur Bilder vom 25.12. und `/tmp/ui0.png` von heute früh ohne Auswahl).
- Aussehen der alten Fenster am iPad im echten Zustand (Viertel, Festung, Speichern, Ereignis, Rundenmeldung): nur Aufbau und Wörter.
- Rundenbericht, Eroberung, Schlacht-Vorfenster und Schlachtergebnis im Hauptspiel, Laden, Hilfe, Mehrspieler, Geschichten, Epochen 1–4.
- Faden-Karte oben links: im Code vorhanden, in keinem Bild gesehen.
- Ob das Ereignisfenster am iPhone lesbar ist: In meinem Bild steht dunkle Schrift auf dunklem Verlauf. Das kann an meinem Testaufbau liegen; bitte einmal am iPhone-Format nachsehen.
- Trefferfläche der Heermarken (26 px hoch gemessen, laut altem Konzept per `::after` vergrößert).
- Wege wurden gezählt, nicht getippt.
