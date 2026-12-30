# Gesamtkonzept Oberfläche (30.12.2026, Stand v507)

Auftrag Moritz: „UI, UX prüfen und ein Gesamtkonzept erarbeiten, damit jetzt alles stimmig ineinander greift.“
Nur Konzept, am Spielcode ist nichts geändert. Umbau erst nach Freigabe.

**Geprüft:** Quelltext und rund 300 Bilder aus sechs Läufen auf GitHub (1194×834, Rom, Antike, Grafik „Leicht“, Software-Grafik), Skript `dev/tests/ux_bild.js`.
**Nicht getestet:** echtes iPad, Handy, Hochformat, andere Völker und Epochen als Rom/Antike (außer Zufallsfunde), laufende Mehrspielerpartie, Seeschlacht, Epochenwende, Sturm auf Mauern, Heirat bis zur Hochzeit, Ladeliste mit vorhandenen Ständen. Bildraten wurden nicht gemessen.
Dateien ohne Ordner liegen in `dev/src/spiel/`. Mit „Bild 1–6“ sind die Belegbilder gemeint, die Moritz getrennt bekommt.

## 1. Kurz gesagt

Das Gefühl stimmt. Es gibt nicht ein paar doppelte Menüs, sondern **zwei vollständige Oberflächen übereinander**: die neue (Karte mit Leiste, Schauplätze) und die alte (Fenster mit Reitern).
Die neue ist an vielen Stellen noch auf die alte angewiesen und schickt den Spieler dorthin zurück. In den Geschichten läuft fast nur die alte.
Ziel ist deshalb nicht noch ein neues Kleid, sondern: die neue Oberfläche fertig machen, überall gelten lassen, die alte löschen.

## 2. Die zehn wichtigsten Mängel

Geordnet nach Wirkung auf den Spieler.

1. **In den Geschichten sind Hof, Wirtschaft und Diplomatie kaum lesbar.** Dunkle Schrift auf dunklem Bild, Kontrast der Titel am Bild gemessen nur rund 1,2 bis 1,3 zu 1. Dazu die ganze alte Oberfläche mit Pergament, roten Knöpfen und altem Baumenü. Ursache: Die neue Leiste gilt nur im freien Spiel (`lstAn` 087:2, `landAn` 081:4), der dunkle Bildgrund aber überall (`blattSync0`, 095:9). Betrifft nach Anzeige im Startmenü 37 Geschichten, geprüft wurde „Die Republik“. → Bild 4
2. **✕ wirft aus alten Unterseiten ganz hinaus.** Schatzkammer → „Haushalt genau“ → ✕ landet auf der Karte, nicht in der Schatzkammer. Ebenso Familie → „Stammbaum und Hausgesetz“ und Menü → Speichern, Laden, Einstellungen. Ursache: `altAuf` (089:10) schließt den Schauplatz, bevor das alte Fenster aufgeht, und merkt sich keinen Rückweg. Nachgespielt.
3. **Der wichtigste Knopf wechselt seine Bedeutung.** Unten rechts steht „Forschung wählen“ oder „Etwas bauen“ statt „Runde beenden“ (`uhrPunkt` 087:51). In der Probe waren drei Tipper nötig, um eine Runde zu beenden. Dass langes Drücken sofort beendet, steht nirgends sichtbar. → Bild 3
4. **Die Zahl verspricht mehr, als man sieht.** Am Rundenknopf steht 8, dahinter erscheinen vier Karten. Der Rest ist abgeschnitten (`slice(0,4)`, 084:108) und im freien Spiel habe ich keine Stelle mit der ganzen Liste gefunden. → Bild 3
5. **Fast jeder Bereich existiert zweimal.** Stände, Familie, Ämter, Glaube, Verhandeln, Schatzkammer, Heer: neue Seite und altes Fenster mit denselben Handlungen, anderem Aussehen und teils anderen Worten („Beschenken“ und „Geschenk“). Das alte Hof-Fenster zeigt sogar zwei Reiterzeilen übereinander. → Bild 2
6. **Drei Kleider für dasselbe Fenster.** Einstellungen und Laden: im Startmenü Pergament mit roten Knöpfen und Cinzel-Schrift, im Spiel dunkel, mal bildfüllend, mal als Kasten. Ursache: `look3` wird nur im freien Spiel abgeschaltet (`L3AUS`, 089:39). → Bild 1
7. **Funktionen ohne Weg.** Der Rat steht nur in den alten Fenstern; auf der neuen Hofseite fehlt er. Von 15 Kartenansichten (053:225) sind im freien Spiel durch Antippen nur sechs zu erreichen (Politik, Stimmung, Versorgung, Gefahr, Glaube, Diplomatie), der Knopf dafür ist unsichtbar (085:7). Der Erzfeind-Text sagt „Das Wappen oben zeigt dir jederzeit seine Lage“ (060:77), dieses Wappen gibt es dort nicht mehr.
8. **Folgen erfährt man zu spät.** Frieden kurz nach Kriegsbeginn: „Vorschlagen“ leuchtet, kostet einen von drei Versuchen und endet mit „Der Krieg hat gerade erst begonnen“. Die Regel steht im Code (047:221), aber nicht vorher auf dem Tisch. Beim Markt steht „Straße oder Hafen fehlt“, trotzdem ist Bauen möglich; was das bedeutet, steht nicht da.
9. **Zahlen passen nicht zusammen.** Dieselbe Schlacht: vorher „1.000 gegen 96 Mann“, in der Schlacht „353 gegen 46“, danach „30 gefallen von 1.000“. Dazu zwei Berichte hintereinander: Einheitenliste in der Schlacht, danach „Sieg bei Capua“.
10. **Jede Stadt zeigt dasselbe Gemälde.** Das Dorf Reate mit 4.200 Einwohnern hat dieselbe Akropolis am Meer wie Statthalter- und Feldherrenseite (`stzBild` 087:85 wählt nur nach Epoche und Kulturkreis). Das Spiel kann die echte Kartenstadt zeigen, nutzt sie hier aber nicht. → Bild 5

## 3. Uneinheitlich, in Zahlen

| Was | Heute | Ziel |
| --- | --- | --- |
| Schriftgrößen im Stil | 45 verschiedene (9 bis 58 px) | 7 |
| Angaben unter 14 px | 531 von 1.366 | 0 außerhalb von Kartenmarken |
| Farbwerte (Hex) | 744 | rund 14 benannte |
| davon Goldtöne | 229 | 5 |
| Eckenradien | 35 | 3 |
| `!important` | 1.291 | nur Ausnahmen |
| Knopfarten im ersten Lauf | 94 Kombinationen aus Grund, Rand, Radius, Schrift und Größe | 4 |
| Titel | 15 Kombinationen aus Größe und Schrift | 2 Größen, 1 Schrift |
| Schließen-Knopf | zwei Bauarten, 15 Stellen auf dem Schirm | 1 Bauart, 1 Stelle |

Stilwerte gezählt in `stil/`, `schlacht/001_kern.css` und den Stilblöcken der Skripte. „Goldton“ heißt hier Farbton 28 bis 50 Grad, kräftig und mittelhell. Drei Titelschriften sind im Einsatz: Alegreya, Marcellus und Cinzel.

**Tippflächen unter 44 px:** Heeresmarken 58–64×26 (Trefferfläche laut älterem Befund per Stil vergrößert, hier nicht nachgemessen), Häkchen 22×22, Schieberegler 36 hoch, leise Textknöpfe („Regeln“, „Glaubenskarte“, „Bau abbrechen“) 36 hoch, Blätterpfeile 30 breit, „i“ auf Truppenkarten 40×40.
**Abgeschnitten:** „noch 3 Runden“ unter dem Gebäude in der Leiste; „Haus und Ruf“ am unteren Rand der Verhandlung, sobald ein Handelsvertrag die Spalte verlängert; „Manipellegio-n“ bricht mitten im Wort. Heeresmarken liegen unter der rechten Leiste.
**Emojis statt Bronze:** Ware besorgen (🐟, 🌾), alte Stände, Erfolge, Stammbaum.
**Vorbild im eigenen Haus:** Die Ereignisfenster (`vbild`, 093) sind schon richtig: Bild füllt den Schirm, ein Satz, zwei Antworten mit Folge.

## 4. Dopplungen: was bleibt

| Information oder Handlung | Heute an | Bleibt | Entfällt oder verweist |
| --- | --- | --- | --- |
| Was braucht mich? | Zahl am Rundenknopf, Reich „Das braucht dich“, Rat, Lagebericht, Punkt an Forschung, Hinweise | **Lage** auf der Karte (Abschnitt 6) | Rat-Fenster, Karten unter Reich |
| Forschung wählen | Leiste, Rundenknopf, Lagekarte, Hinweis | Leiste und Lage | Rundenknopf |
| Ämter, Familie, Stände, Glaube | `HZS`-Seiten (091) und altes `openHof` (011:464) | neue Seiten | altes Fenster, vorher Hausgesetz, Stammbaum, Völker, Orden übernehmen |
| Statthalter | Hof → Statthalter, Regionsfenster | Reich → Region antippen | Hof-Seite, `openRegion` |
| Feldherren | Hof → Feldherren, Tafel am Heer, Leiste der Stadt | Tafel am Heer | Hof-Seite; Reich zeigt Heere in der Ansicht „Gefahr“ |
| Heerbefehle | Leiste und altes Blatt mit anderen Namen | Leiste und Tafel | altes Blatt; Teilen, Tauschen, Raubzug in die Tafel |
| Verhandeln | Tisch `vsz` (090:67) und altes Fenster hinter „Haus und Ruf“ | Tisch | altes Fenster; Haus und Ruf als Klappe im Tisch |
| Reiche ansehen | Diplomatiekarte, Herrscherwand, alte Liste, alte Karte, Mächte | Karte, Herrscherwand | die drei übrigen |
| Gold und Steuern | Kopf, Schatzkammer, „Haushalt genau“, Mächte | Kopf, Schatzkammer | Anleihe und Münze abwerten in die Schatzkammer |
| Ware | „woher?“ und „Ware besorgen“ | eine Seite je Ware | zweites Fenster |
| Orte im Reich | Reich-Karte, Alle Regionen, Siedlungen, Regionsfenster | Reich-Karte mit Versorgung | drei Listen |
| Erzfeind, Bedrohungen | eigene Seiten, Mächte, Diplomatie | Herrscherwand; Ansicht „Gefahr“ | eigene Seiten |
| Geschichten, Erfolge | Startmenü und Chronik | Startmenü | Reiter in der Chronik |
| Export, Import | Menü → Mehr, Startmenü → Mehr | bei Speichern und Laden | „Mehr“ |
| Ausheben | Leiste, Stadtseite, Heer | Tafel über der Leiste, von allen drei Stellen | nichts, es ist schon dieselbe Tafel |
| Rat-Häufigkeit | Rat-Fenster, Einstellungen, Statthalter | Einstellungen | die anderen zwei |

## 5. Alle Fenster und ihr Urteil

„Alt“ = `showModal`-Fenster, „neu“ = Schauplatz (`SZ`). Wege gelten für das freie Spiel.

| Fenster | Datei:Zeile | Wege dorthin | Schließen führt zu | Urteil |
| --- | --- | --- | --- | --- |
| Startmenü, Mehr | seite/008, 091, 073:381 | Start, Neues Spiel | – | bleibt; „Mehr“ auflösen |
| Endlos spielen, Volk | 073:341 | Startmenü | Auswahl | bleibt; Volk als Seite wie bei den Geschichten statt Pergament |
| Geschichten, Geschichtsseite | 091 | Startmenü | Auswahl | bleibt, Vorbild |
| Freie Schlacht, Berühmte Schlachten | 098 | Startmenü | Hauptmenü | bleibt |
| Karte mit Leiste | 087 | immer | – | bleibt, Kern |
| Tafel Ausheben, Bauen, Feldherr, Profil | 087:34 | Leiste, Stadt | Karte | bleibt |
| Altes Heer- und Provinzblatt | 079, 065 | „Truppen und weitere Befehle“; Geschichten | Karte | entfällt |
| Stadt mit Vierteln | 088:92 | Betreten, Bild, Viertel | Karte | bleibt, wird Bühne |
| Stadt ohne Viertel | 088:115 | andere Völker | Karte | bleibt, gleiche Bühne |
| Aufgabe der Stadt | 088:155 | Stadt, roter Faden | Karte | bleibt |
| Festung | 081:126 | Stadt → Festung | über „Zurück“ zur Stadt | zusammenlegen mit Stadt |
| Land ringsum | 081:44 | Reich → Region | Karte | zusammenlegen mit Region |
| Reich | 084:123 | Leiste, Zahl, Umland | Karte | bleibt |
| Alle Regionen, Ziele, Mächte | 066:301 | Reich oben | Karte | Ziele bleibt neu gestaltet, Rest entfällt |
| Regionsfenster | 011:238 | Statthalter ernennen, Meldungen | Karte | zusammenlegen mit Reich |
| Bedrohungen, Erzfeind | 060:115, 060:93 | Mächte | Karte | entfällt |
| Koalition, Aufsteiger | 044:174, 061:203 | Diplomatie, Meldung | Karte | zusammenlegen mit Tisch |
| Forschung | 084:87 | Leiste, Lage | Karte | bleibt |
| Diplomatiekarte | 089:69 | Leiste | Karte | bleibt |
| Alle Herrscher | 088, 089 | Diplomatie oben | Karte | bleibt |
| Verträge | 066:331 | Diplomatie oben | Karte | bleibt, neu gestaltet |
| Alte Diplomatie: Reiche, Karte | 066:331 | über Verträge | Karte | entfällt |
| Verhandlungstisch | 090:67 | Karte, Wand, Ort | Karte | bleibt |
| Altes Verhandeln | 047:405 | „Haus und Ruf“ | Karte | entfällt |
| Schatzkammer | 089:19 | Gold | Karte | bleibt |
| Haushalt, Siedlungen, Ketten, Handel | 011:341 | Schatzkammer oben | Karte | Handel bleibt, Rest zusammenlegen |
| Ware woher, Ware besorgen | 010:250, 072:208 | Vorräte | Karte | zusammenlegen |
| Hof: Ämter | 088:162 | Leiste | Karte | bleibt, wird Bühne |
| Hof: Familie, Stände, Glaube | 091 | Hof | Karte | bleibt |
| Hof: Statthalter, Feldherren | 091 | Hof | Karte | zusammenlegen (Reich, Heer) |
| Geheimes | 092:121 | Hof, fremder Ort | Karte | bleibt, Weg über fremden Ort und Diplomatie |
| Alter Hof mit Rat | 011:464, 072:455 | „Mehr“-Knöpfe, Ratskarten | Karte | entfällt |
| Person | 041:199 | Familie | Karte | zusammenlegen mit Familie |
| Großvorhaben | 096:46 | Ereignis, Meldung | Karte | bleibt, fester Weg über Ziele |
| Ambition, Epochenwertung, Epochenwende | 094:103, 094:127, 096:162 | Rundenwechsel | Karte | bleibt |
| Ereignis, Gesandtschaft, Angriff, Belagerung, Verlust | 043:323, 047:354, 066:44, 034:213 | Rundenwechsel, Befehl | nächste Meldung | bleibt, Vorbild |
| Erzfeind-, Rang-, Thronmeldung als Kasten | 060:85, 059:213, 043:125 | Rundenwechsel | nächste Meldung | gleiche Form wie Ereignis |
| Lagebericht, Bericht | 064:102, 064:107 | Rundenwechsel | Karte | Lagebericht bleibt; Bericht in die Chronik |
| Stadt fällt | 097:53 | nach Eroberung | Bericht | bleibt |
| Spielmenü | 089:57 | Leiste | Karte | bleibt |
| Speichern, Laden | 067:102, 067:112 | Menü, Start | Karte | bleibt, Schauplatz „Schreibstube“ |
| Einstellungen (4 Seiten) | 077:63 | Menü, Start | Karte | bleibt, 3 Seiten (Offline zu Grafik) |
| Mehr, Export, Import | 066:117, 067 | Menü | Karte | zusammenlegen mit Speichern/Laden |
| Hilfe, Lizenzen | 089:60, 066:128 | Menü, Start | Karte | bleibt; Lizenzen in die Hilfe |
| Chronik, Buch, Rückblick | 064:109, 036:272, 036:100 | Menü, Spielende | Karte | bleibt mit zwei Seiten |
| Mehrspieler | 073:132 | Start | Start | bleibt, gleiches Kleid |
| Rückfragen | `hzWahl` 091:73, `.vfr` 090, `showModal` | überall | – | eine Bauart |
| Schlacht: Aufstellung, Kampf, Ordnungen, Ton, Einzelheiten | schlacht/003, 022–024 | Angriff | Ende | bleibt |
| Alte Schlacht `#bui` | 068–071 | Schalter aus, Fehler, Mehrspieler | – | erst entfernen, wenn Ersatz geklärt |
| Hinweise, Kurzmeldung, roter Faden | 103, 093 | von selbst | – | bleibt, abschaltbar |

## 6. Wege durchgespielt

| Weg | Tipper | Was hakt |
| --- | --- | --- |
| Forschen | 2 | nichts |
| Stadt ausbauen | Ort + 2 | „fehlt“ ohne Erklärung; nach dem Bau kein Ziel für die nächste freie Stelle |
| Truppen ausheben | Ort + 2 | nichts; Tafel bleibt für die zweite Einheit offen |
| Marsch und Angriff | Heer, Ziel, Blase, dann Entscheidung | „Berechnen“ sagt nicht, dass sofort gekämpft wird |
| Schlacht und zurück | Schlagen, Beginnen, Weiter, Weiter | zwei Berichte, zwei Zahlenmaßstäbe |
| Handel schließen | 5 | nichts, der Weg ist klar bis zum Ende |
| Krieg erklären | 6 mit Kriegsziel | „Krieg erklären“ ist der fünfte von sieben gleich großen Knöpfen |
| Frieden schließen | 4 | Versuch geht verloren, ohne dass die Sperre vorher sichtbar war |
| Erbe bestimmen | 4, der letzte nicht ausgeführt | „Stammbaum und Hausgesetz“ führt ins alte Fenster, ✕ auf die Karte |
| Heirat | nicht bis zum Ende getestet | „Ehe stiften“ erscheint nur ohne Ehepartner; Heirat der Kinder ab 16 Jahren im alten Personenfenster |
| Speichern, Laden | 2 | ✕ führt auf die Karte statt ins Menü; Speichern selbst nicht getestet |
| Runde beenden | bis 3 | siehe Mangel 3 |

## 7. Zielbild

### Vier Fensterarten, mehr nicht
1. **Karte.** Oben Reich und Gold, rechts vier Orte und das Menü, unten nur die Auswahl, links die Lage. Tafeln wachsen aus der Leiste.
2. **Schauplatz.** Füllt den Schirm und ist ein Ort: Stadt, Hof, Schatzkammer, Verhandlung, Gelehrte. Oben links der Name, darunter höchstens vier Seiten als Wörter, unten die Entscheidung.
3. **Entscheidung.** Etwas geschieht oder steht bevor: Bild füllt den Schirm, links ein Satz und die Antworten in einer Spalte, je mit Folge. Heute schon da, wird Maßstab für alle Meldungen.
4. **Rückfrage.** Kleiner Kasten in der Mitte, nur für Unumkehrbares: Krieg, Abreißen, Neues Spiel.
Die Schlacht ist ein eigener Ort mit denselben Bausteinen.

### Wege
- **✕ geht immer genau eine Ebene zurück.** Von der Rückfrage zum Schauplatz, von der Unterseite zur Hauptseite, erst dann zur Karte. Ein zweites „Zurück“ gibt es nicht.
- Kein Weg führt aus einer neuen Seite in ein altes Fenster.
- **Runde beenden heißt immer Runde beenden.**
- **Die Lage** links oben zeigt bis zu drei Dinge mit Bild, ihrer Folge und der Zahl der übrigen („und 5 weitere“ klappt auf). Sie ersetzt Rat, Karten unter Reich und den wechselnden Rundenknopf. Der Lagebericht erscheint am selben Platz, erst Geschehenes, dann Offenes.
- Der Spieler entscheidet alles selbst. Nichts wird vorausgewählt oder ausgeführt.

### Wo was wohnt
| Ort | Seiten |
| --- | --- |
| Reich | Karte mit Ordnung, Versorgung, Gefahr, Glaube · Region antippen: Statthalter, Land, Orte · Ziele |
| Forschung | die Epoche · Früheres · Eigenes Wissen · Vertiefen |
| Diplomatie | Karte · Herrscher · Verträge; am Ort und am Tisch: Geheimes |
| Hof | Ämter · Familie · Stände · Glaube |
| Gold (oben) | Schatzkammer · Handel; Ware antippen |
| Menü | Weiterspielen · Speichern · Laden · Chronik · Einstellungen · Hilfe · Neues Spiel |

### Bausteine mit festen Werten
| Baustein | Wert |
| --- | --- |
| Schrift | Alegreya 700 für Namen, Zahlen, Knöpfe; Alegreya Sans 500 für Sätze. Marcellus nur für Namen auf der Karte, Cinzel entfällt |
| Größen | 40 Titel · 28 Frage · 22 Name · 18 Knopf · 17 Text · 15 Beiwort · 14 Kartenmarke |
| Farben | Grund `#0d0a07`, Fläche `#1d1812`, Elfenbein `#f3ead6`, Beiwort `#cbbd9f`, Gold `#e9c277`, Gold hell `#ffdf9a`, Bronze `#a07a3e`, gut `#a5cf80`, warnt `#f0b07f`, Gefahr `#e58a62`, Krieg `#b4553a` |
| Hauptknopf | Bronzeverlauf `#c79a4c` → `#9a6f2c`, Schrift `#1c1408`, 54 hoch, Radius 8. Höchstens einer je Entscheidung, immer Tat und Preis: „Bauen · 130 Gold“ |
| Stiller Knopf | nur Schrift in Gold, 44 hoch |
| Bildknopf | runde Bronzescheibe 68, Bild 52, Name darunter 15; gewählt: heller Rand mit Schein |
| Gefahrknopf | Rot `#b4553a` → `#7d3322`, nur Krieg und Vertragsbruch |
| Seitenwörter | 18, 44 hoch, gewählt Gold hell mit Strich |
| Kopf | links 34, oben 22; Titel 40, ein Satz darunter 18 |
| Karte | Bild oben oder links, Name 22, höchstens zwei Wirkungen, Preis; Radius 10, alle gleich groß |
| Zeile | mindestens 48 hoch, feine Linie, nur wo Listen nötig sind (Chronik, Spielstände) |
| Schließen | 48 rund, rechts 26, oben 18, eine Bauart |
| Abstände | 8 · 16 · 24 · 34 |
| Radien | 8 · 10 · rund |
| Gesperrt | Bild entsättigt, Text voll lesbar, Grund und Lösung in Worten |

## 8. Ein Wort je Sache

| Künftig | Ersetzt | Bemerkung |
| --- | --- | --- |
| **Ort** | Provinz, Siedlung, Stadt (als Sammelwort) | heute „3 Orte“ und „3 Provinzen“ für dasselbe |
| **Region** | Provinz im Sinn mehrerer Orte | „Provinzhauptstadt“ → „Hauptort der Region“ |
| Dorf, Marktflecken, Stadt … | Stufe des Orts | „Stufe“ nur noch für Bauten |
| **Schatzkammer** | Wirtschaft, Haushalt, Wirtschaft → Haushalt | |
| **Lage** | Rat, Lagebrett, „Das braucht dich“, Offenes | |
| **Berater** | Rat als Person | |
| **Stände** | Parteien | |
| **Beschenken** | Geschenk | |
| **Ordnung** | Stimmung, Zufriedenheit als Wert | auch die Ansicht „Stimmung“ unter Reich heißt dann „Ordnung“ |
| **Mut** | Moral | |
| **Eilmarsch, Lagern** | Gewaltmarsch, Befestigt | Leiste und Tafel gleich |
| **Friedenspakt** | Nichtangriff, Nichtangriffspakt, Pakt | |
| **Waffenruhe** | Waffenstillstand | |
| **Den Feldherrn kämpfen lassen** | Berechnen | |
| **Weiterspielen** | Fortsetzen | |
| **Forschung**, **Entdeckung** | Technik, Fortschritt, Wissen | eine Entdeckung wird erforscht |
| **Auf der Karte** | Auf Karte zeigen, Zur Karte, Auf der Karte zeigen, Religionskarte zeigen | |
| **Lieber nicht** | Abbrechen, Lassen, Behalten, Nein bei Rückfragen | „Weiter“ nur nach Berichten |

## 9. Umbau in Etappen

Jede Etappe ist für sich veröffentlichbar. Vor jeder ein Bildvergleich mit `ux_bild.js`, dazu immer `smoke.js`.

| Etappe | Inhalt | Dateien | Risiko | Tests |
| --- | --- | --- | --- | --- |
| **1. Lesbar und verlässlich** (klein) | Geschichten: dunkles Kleid auch dort, damit Hof, Wirtschaft, Diplomatie lesbar sind · Startmenü-Fenster im selben Kleid · ✕ geht eine Ebene zurück · Rundenknopf beendet immer (Entscheidung 1) · Zahl öffnet alle offenen Dinge · Friedenssperre vor dem Vorschlagen sichtbar · falsche Texte (Wappen oben, „fehlt“, Umbruch) | 089, 095, 087, 084, 090, 060, 073 | gering bis mittel: Geschichten haben eigene Knöpfe im alten Blatt | menu_t, leiste_t, lesbar_t, tisch_t, kampagnen_t, titel_t |
| **2. Hof und Familie ganz neu** | vier Seiten; Stammbaum, Hausgesetz, Person, Völker, Orden in die Schauplätze; alter Hof und Rat-Fenster weg | 091, 088, 041, 011, 072 | mittel: seltene Handlungen je Kultur (Kirche, Ratsfeuer, Mandat) | hof_t, fam3_t, glaube_t, glaube2_t, gbund_t, staende_t, personen_t |
| **3. Reich, Lage und Gold** | Lage links; Region mit Statthalter und Land; Ziele als Schauplatz; Schatzkammer mit Anleihe; eine Seite je Ware | 084, 079, 011, 010, 072, 081, 064 | mittel: viele Rücksprünge aus Meldungen | bote_t, land_t, leiste_t, oberflaeche_t, geheim_t, dez_t |
| **4. Heer, Tisch und Geschichten** | altes Blatt weg, Tafel mit Teilen und Tauschen; Haus und Ruf im Tisch; neue Leiste in den Geschichten | 087, 079, 065, 090, 047, 018–022 | hoch: 37 Geschichten mit eigenen Befehlen, einzeln prüfen | kampagnen_t, hn_kampagne_t, vk_kampagne_t, zi_kampagne_t, rm_kampagne_t, tisch_t, dip_t |
| **5. Bühnen** | Stadt als eigene Kartenstadt, Hof als Saal, Schatzkammer und Verhandlung im Raum (Abschnitt 10) | 088, 097, 091, 089 | mittel: Ladezeit und Grafikspeicher auf dem iPad | stadt_t, hof_t, viertel_t, stadtbesuch_t, dazu iPad durch Moritz |
| **6. Schlacht anschließen** | gleiche Maße und Worte, ein Bericht, ein Zahlenmaßstab, Übergang | schlacht/003, 022–024, 066, 070 | mittel | schlacht_ui2_t, eschlacht_integ_t, front_t, sturm_t, schlachtstand_t |
| **7. Aufräumen** | `look2`, `look3`, Umfärber, alte Fenster und tote Stile löschen; eine Werteliste | stil/, 080, 095, 089 | hoch, deshalb zuletzt; Handy und Mehrspieler müssen vorher umgestellt sein | voller Satz, quer_t, iphone_t |

**Nutzen vorher/nachher:** 1: Geschichten sind lesbar, niemand landet ungewollt auf der Karte. 2: ein Hof statt zwei. 3: ein Blick auf die Karte sagt, was ansteht. 4: ein Spiel statt zwei Spielen. 5: Orte statt Seiten. 6: die Schlacht gehört zum Feldzug. 7: jede spätere Änderung wirkt überall.

## 10. Gegenprobe

Zweiter Durchgang auf Wunsch von Moritz: der eigene Entwurf aus Sicht eines Rückkehrers nach zwei Wochen und eines Neulings, und die Frage, ob das optisch schon das Beste ist.
Das ist eine Durchsicht am Bild, kein Test mit echten Spielern.

### A. Verständlich?

| Bildschirm | In Sekunden klar | Bleibt unklar, auch nach dem ersten Entwurf | Lösung durch Gestaltung |
| --- | --- | --- | --- |
| Karte | Wo bin ich, wie viel Gold | Was wollte ich vor zwei Wochen? Marke „3 ⚔29“: Einheiten und Stärke, ohne Vergleich | Beim Laden zeigt die Lage zuerst das eigene Ziel und den letzten Krieg. Marke färbt sich gegen das gewählte Heer: unterlegen, gleich, überlegen |
| Ort (Leiste) | Name, Knöpfe | Leere Plätze „Handwerk“, „Geist“: wozu? „Geist“ ist kein Ort | „Tempel“ statt „Geist“; ein Wort der Wirkung unter dem leeren Platz: „Waren“, „Ordnung“ |
| Stadt | Was es gibt, was baubar ist | „2 von 3 Stufen belegt“, „Wächst: 25 von 100“, „Ordnung −0,2“: viel oder wenig? | „ein Platz frei“; Weg zur nächsten Größe als Balken; Ordnung immer mit Zustand: „ruhig, bleibt ruhig“ |
| Heer | Wer führt, was es kann | „Hinterhalt“ grau, Grund erst nach Tippen; Eilmarsch ohne Preis | Grund klein unter dem grauen Bild: „nur im Wald“; Preis: „schneller, müde“ |
| Forschung | Was geht, wie lange | Was bringt es mir jetzt? 25 fast gleiche graue Kreise neben 3 farbigen | Mögliches groß und farbig, der Rest als dünner Weg; neue Truppe oder Bau als Bild am Kreis |
| Diplomatie | Wer ist Freund, wer Feind | Drei Farben für viele Verhältnisse; was der andere will | Wunsch des Herrschers als ein Zeichen am Wappen, sobald ein Gesandter dort ist |
| Verhandlung | Geben und Verlangen | Was reicht? „Sein Blick wird hart“ sagt nicht, warum | Grund in Worten, sobald etwas grundsätzlich nicht geht, und der Knopf ist dann zu |
| Hof | Welches Amt frei ist | „Quästor“, „Legat“, „Prokonsul“: Was tun die? | Die Frage nennt die Aufgabe: „Wer soll deine Steuern eintreiben?“ |
| Lage (früher Rat) | Was ansteht | Was passiert, wenn ich es liegen lasse? | Jede Karte nennt die Folge: „sonst ruht die Forschung“ |
| Aufstellung | Wo die Truppen stehen | 35 antippbare Stellen gleichzeitig, dazu Hinweis und Ordnungen übereinander; Zahl im Ring ohne Bedeutung | Ordnungen sind der erste Schritt, Gesten erst danach; Ring wird Mut mit Farbe, Zahl nur im „i“ |
| Schlacht | Wer überlegen ist | „Siedlung: 0/60 s“; „Halten/Angreifen“ und „Locker/Eng“ zeigen zwei Wörter: Was gilt gerade? | „Halte die Siedlung eine Minute“; nur der jetzige Zustand steht da, das Bild zeigt ihn |

### B. Das optische Maximum?

Ehrliches Ergebnis: Der erste Entwurf war **nur aufgeräumt**. Einheitliche dunkle Kästen mit Goldschrift auf abgedunkelten Gemälden sind sauber, wirken aber wie eine gute Webseite. Die Bilder sind stark und werden zu oft unter Schwarz versteckt.

| Bildschirm | Wirkt noch nach Programm oder Einheitslook | Mutigere Fassung | Aufwand und Mittel |
| --- | --- | --- | --- |
| Karte | rechte Leiste liegt auf dem Land, Marken aus Pillen | Marken als Feldzeichen der Völker, Leiste als schmaler Kartenrand; Heerzug und Rauch als Meldung am Ort | jetzt machbar, mittel |
| **Stadt** | Kacheln vor einem Gemälde, unten Kasten im Kasten | **die eigene Kartenstadt als Bühne**, Viertel stehen an ihrem Platz, beim Betreten fliegt die Kamera hinab (Technik aus 097 vorhanden) | jetzt machbar, mittel; Bild der fertigen Viertel gibt es nur für Rom, für andere später mit FLUX |
| Heer | runde Knöpfe wie überall | Feldherr halb im Bild, Truppen als Reihe daneben | jetzt machbar, klein |
| Forschung | graue Kreise im Raster | Studierzimmer: Mögliches liegt als Fundstück auf dem Tisch | braucht neue Bilder (Tisch je Epoche, etwa 5) |
| Diplomatie | Wappen in Pillen | Karte bleibt; Herrscherwand als Empfang im Saal | jetzt machbar, klein |
| Verhandlung | brauner Kasten als Tisch | echter Tisch im Raum, Gaben als Gegenstände, Herrscher groß dahinter | braucht neue Bilder (Tischplatte, etwa 12 Gegenstände, größere Porträts) |
| **Hof** | Reihe von Kreisen, Kasten mit drei Karten | **der Saal selbst**, Amtsträger im Halbrund, Bewerber treten groß nach vorn | jetzt machbar, klein bis mittel; für volle Schärfe größere Porträts mit FLUX |
| Reich | Schaltflächen links | Karte reicht; Regionen glühen, statt beschriftet zu sein | jetzt machbar, klein |
| Aufstellung, Schlacht | dichte Knopfspalten | leeres Feld, Befehle erscheinen erst bei gewählter Truppe | jetzt machbar, klein; Eingriff in Gewohntes |
| Einstellungen, Laden | Häkchen und Textzeilen | Spielstände als Bild des Feldzugs mit Wappen | jetzt machbar, klein |

**Übergänge:** Karte → Stadt als Kameraflug, Karte → Schlacht als Fahrt zum Schlachtort, Türen und Räume mit kurzer Überblendung (0,2 bis 0,3 Sekunden, abschaltbar mit „weniger Bewegung“).

**Nicht sinnvoll auf dem iPad:** begehbare 3D-Räume für Hof und Verhandlung (zweite große Szene neben der Karte, Grafikspeicher war schon Absturzursache); durchgehend bewegte Gemälde als Video (Datenmenge, Wärme); Weichzeichner über der laufenden Karte (rechnet jedes Bild neu). Begründung aus Verlauf und Technik, nicht gemessen.

### Zwei Entwürfe zum Ansehen
- **Stadt** (`entwurf_stadt.html`, Bild 5): echte Kartenstadt Rom aus dem Spiel, aufgenommen in der Einstellung „Leicht“, Viertel darauf gesetzt, unten das Forum mit Vorschaubild. Stadt und Mauern wurden für das Bild ausgebaut, Staubpunkte wegretuschiert.
- **Hof** (`entwurf_hof.html`, Bild 6): vorhandenes Hofgemälde, sieben Ämter im Halbrund, drei Bewerber ohne Kasten. Besetzung und Zahlen sind Beispiele.
Beides sind Standbilder ohne Funktion.

### Was die Gegenprobe geändert hat
- Hof von sieben auf **vier Seiten**: Der erste Entwurf hatte noch sechs und brach die eigene Regel „wenige Reiter“.
- Neue Etappe 5 „Bühnen“; vorher war das Zielbild nur ein einheitliches Fenster.
- Die Lage nennt immer die **Folge**, nicht nur die Aufgabe.
- Regel „Gesperrt mit Grund und Lösung“ gilt auch für Angebote am Verhandlungstisch.
- Geschichten rückten auf Platz 1: Erst der Verdacht beim Gegenlesen führte zu dem Bild.
- „Geist“ und die Amtsnamen kamen als unklare Wörter dazu.

### Schwächen, die offen bleiben
- Die Kartenstadt wirkt aus der Nähe einfacher als die Gemälde. Bei kleinen Dörfern muss eine Probe zeigen, ob sie als Bühne trägt.
- Im Entwurf Stadt verdecken die Schilder einen Teil der Stadt; ab sechs Schildern wird es eng.
- Im Entwurf Hof wiederholen sich Gesichter, und helle Gemälde brauchen je Bild einen eigenen Schatten hinter der Schrift. Ob Text auf allen Kulturbildern lesbar ist, ist nicht getestet.
- Vier Seiten im Hof heißt: Wer Feldherren und Statthalter dort sucht, muss umlernen.
- Ordnung, Mut und Stärke bleiben Zahlenwerte mit eigener Rechnung. Gestaltung macht sie einschätzbar, nicht selbsterklärend.
- Ob Neulinge es wirklich in Sekunden verstehen, kann nur jemand zeigen, der das Spiel nicht kennt.

## 11. Entscheidungen für Moritz

**Entschieden 30.12., 17:01 (Moritz):** Empfehlungen angenommen („klangen plausibel soweit“). Vorerst EIN Design für alle Kulturen, weil es noch europäisch geprägt ist; in späteren Phasen darf das je Kultur wieder aufgeweicht werden. Die Bausteine deshalb als benannte Werte anlegen, damit spätere Kulturfassungen nur Werte tauschen. Stadt als 3D-Bühne: erst Probe Rom und Reate auf seinem iPad.

1. **Rundenknopf beendet immer die Runde, Offenes steht links?** Das ändert das führende Stundenglas vom 27.12. Empfehlung: ja.
2. **Bekommen die Geschichten die neue Oberfläche?** Empfehlung: ja, in zwei Schritten: Etappe 1 macht sie lesbar, Etappe 4 stellt sie um.
3. **Pergament und „Kulturstil“ aufgeben?** Kultur zeigt sich dann über Bilder, Wappen und Baustil statt über Fensterfarben. Empfehlung: ja.
4. **Hof mit vier Seiten, Statthalter ins Reich, Feldherren ans Heer, Geheimes zur Diplomatie?** Empfehlung: ja.
5. **Stadt als 3D-Bühne?** Empfehlung: zuerst eine Probe mit Rom und dem Dorf Reate auf deinem iPad, dann entscheiden.

## Anhang: Was aus `audit_menue.md` (v171) geworden ist
- **Erledigt:** Diplomatie als eigener Ort, flache Menüliste, Einstellungen gebündelt, Fußknopf „Schließen“, Hilfe erneuert, Hauptwahl „Volk“ vor den Erweiterungen, Forschung ohne lange Seite.
- **Teilweise:** Rückweg (nur zwischen alten Fenstern, nicht zu Schauplätzen), Dopplungen auf der Karte (weg im freien Spiel, da in Geschichten), einheitliche Fußknöpfe.
- **Offen:** Rat ohne festen Weg, ✕ wählt teils weiter nach Knopftext (066:97), Chronik mit vier verschiedenen Dingen, Wirtschaft und Hof mit alten Listen.
