# Imperium der Epochen: Städte, Burgen und Belagerung

27\. Dez. 2026 · @Moritz

## Ziel

Eine Stadt soll aussehen, als hätte dort bis gestern jemand gelebt. Und jede Straße soll im Kampf eine Entscheidung bedeuten.

## Warum es heute wie Pappe wirkt

Ich habe die Bauweise im Code geprüft. Das Problem sitzt in der Grundkonstruktion, mehr Effekte helfen dagegen nicht:

- **Jedes Haus ist ein Kasten.** Eine Wand hat ein einziges Bild, das auf die volle Höhe gezogen wird. Bei zwei Stockwerken wird das Fachwerk doppelt so hoch, die Balken wirken wie aufgemalt.
- **Dächer sind glatte Platten.** Auch hier streckt sich ein Bild über die ganze Fläche. Je größer das Dach, desto größer die Ziegel.
- **Es fehlt alles, was Tiefe gibt:** Dachüberstand mit Balkenköpfen, zurückgesetzte Fenster, Türschwellen, vorkragende Stockwerke.
- **Die Häuser stehen nur nebeneinander.** Es gibt keine Höfe, Anbauten, Brandmauern oder Gärten, die sie verbinden.
- **Der Boden ist überall gleich.** Echte Straßen haben Rinnen, Schlamm, Stufen und ausgetretene Mitten.

## Häuser aus echten Teilen

Ein Haus wird künftig aus Bauteilen in festen Maßen zusammengesetzt. Ein größeres Haus bekommt mehr Balken und mehr Ziegel, aber nie größere.

| Teil | Maß als Richtwert |
| --- | --- |
| Mann zum Vergleich | 1,7 m |
| Stockwerk | 2,3 bis 2,8 m |
| Tür | 0,9 m breit, 1,9 m hoch |
| Fenster | 0,6 bis 0,9 m breit |
| Balken im Fachwerk | 15 bis 25 cm stark, Felder rund 1 m breit |
| Sichtbare Ziegelreihe | 15 bis 30 cm, je nach Zeit und Region |
| Dachüberstand | 30 bis 60 cm |
| Gasse / Hauptstraße | 2 bis 4 m / 6 bis 10 m |

**Bausteine jedes Hauses:** Steinsockel, Erdgeschoss mit Tür und Laden, Obergeschoss (im Mittelalter vorkragend), Dach mit First, Überstand und leicht durchhängender Linie, dazu Schornstein, Anbau oder Hof.

**Je Zeit eigene Haustypen**, etwa acht bis zwölf, statt einer Form mit anderer Farbe:

| Zeit | Typische Häuser |
| --- | --- |
| Antike | Hofhaus mit offenem Atrium, Mietshaus mit Läden unten, Werkstatt, Bad, Tempel |
| Frühmittelalter | Langhaus aus Holz, Grubenhaus, alte römische Mauern als Steinbruch, Kirche |
| Hochmittelalter | Giebelhaus mit Vorkragung, Kaufmannshaus aus Stein, Zunfthaus, Speicher |
| Frühe Neuzeit | Bürgerhaus mit Treppengiebel, Arkaden, Rathaus, Zeughaus |
| Napoleon | verputzte Reihen mit gleichmäßigen Fenstern, Kaserne, Manufaktur |

Andere Weltgegenden bekommen eigene Sätze: Lehm und Flachdach, geschwungene Ziegeldächer, Rundhäuser, Stein ohne Mörtel.

## Wie eine Stadt aufgebaut ist

Eine Stadt wird aus Baublöcken gebaut: Häuser schließen Wand an Wand zur Straße, dahinter liegen Höfe, Ställe und Gärten. So entstehen Straßenfluchten statt verstreuter Kästen.

**Jede Stadt hat Bereiche, die man sofort erkennt:**

- Markt oder Forum mit den großen Bauten
- Händlerstraße vom Haupttor zum Markt, breit und voller Läden
- Handwerkergasse mit Schmieden, Gerbern und Töpfern
- arme Viertel an der Mauer, eng und niedrig
- Tempel- oder Kirchenbezirk mit eigenem Hof
- Freiflächen: Gärten, Weinberge, Viehplatz
- draußen vor dem Tor: Vorstadt, Friedhof, Felder, Brücke

Gelände gehört dazu. Städte liegen am Hang, am Fluss oder auf einem Hügel, mit Treppen und Stützmauern.

**Die Kampagne wird sichtbar.** Ortsgröße, Befestigung und die vier Viertel aus dem Baukonzept bestimmen, was hier steht. Eine Stadt mit starkem Handwerk hat Schmieden, eine Handelsstadt einen großen Markt.

## Wo wird überhaupt belagert

Jede Provinz dreht sich um ihre Hauptstadt. Nur dort gibt es die große, mehrstufige Belagerung.

| Ort | Befestigung | Kampf |
| --- | --- | --- |
| Provinzhauptstadt | alle drei Mauerstufen, mehrere Ringe, Türme, Zitadelle | großer Sturm in mehreren Abschnitten |
| Nebenort | nach Wahl offen, Palisade oder einfache Stadtmauer | kurzer Sturm: Tor oder Mauer, dann der Markt |
| Landburg | klein, aber stark, an Pass, Fluss oder Grenze | enger Kampf mit wenigen Truppen |

**Kleine Städte bleiben befestigbar.** Viele kleine Städte hatten im Mittelalter eine Mauer, ein Verbot wäre also falsch. Der Unterschied liegt in der Obergrenze: Nebenorte enden bei der einfachen Mauer. Ringe, Zitadelle und große Türme gibt es nur in der Hauptstadt.

**Das ändert heutige Regeln:** Bisher kann jeder Ort bis zur höchsten Mauerstufe ausbauen, und große Orte gelten auch ohne gebaute Mauer als ummauert. Künftig steht in einem Nebenort nur dann eine Mauer, wenn dort eine gebaut wurde.

## Die Hauptstadt ist das Herz der Wirtschaft

Eine große Festung lohnt sich nur, wenn dahinter etwas Wertvolles liegt. Deshalb laufen Waren und Steuern der Provinz in der Hauptstadt zusammen.

- **Nebenorte liefern:** Getreide, Erz, Holz, Fisch. Jeder behält seine eigene Stärke.
- **Die Hauptstadt veredelt und verkauft.** Die höchste Stufe der Viertel und die größten Ortsstufen gibt es nur dort. Ihr Markt und ihre Verwaltung heben den Ertrag aller Nebenorte.
- **Belagerung trifft die ganze Provinz.** Solange die Hauptstadt eingeschlossen ist, sinkt auch der Ertrag der Nebenorte. Startwert zum Testen: ein Viertel weniger.
- **Fällt die Hauptstadt,** bleiben die Nebenorte beim alten Herrn, verlieren aber ihren Markt. Der Eroberer bekommt den vollen Nutzen erst, wenn er auch Nebenorte hält.

**So bleibt es ausgewogen:** Das Geld wird verlagert und nicht vermehrt. Eine ganze Provinz bringt insgesamt etwa so viel wie heute, nur liegt ein größerer Teil in der Hauptstadt.

**Was das im Krieg bedeutet:** Der Angreifer wählt zwischen schnellen Überfällen auf Nebenorte, die die Provinz aushungern, und dem teuren Sturm auf die Hauptstadt, der sie entscheidet.

## Stadt, Burg und Zitadelle spielen sich verschieden

|  | Stadt | Burg | Zitadelle |
| --- | --- | --- | --- |
| Wozu | Reichtum und Menschen | einen Ort beherrschen | Stadt schützen und kontrollieren |
| Raum | weit, viele Straßen | eng, steil, wenige Wege | eigener Ring in oder an der Stadt |
| Truppen | große Heere | kleine Besatzung hält lange | Rest der Stadtwache |
| Verlauf | mehrere Wege, Schlüsselorte in freier Reihenfolge | Hof für Hof, feste Reihenfolge | beginnt erst, wenn die Stadt fällt |
| Entscheidung | Markt und Mehrheit der Schlüsselorte | innerster Hof | Tor oder Bresche der Zitadelle |
| Schwäche | lange Mauer, schwer überall zu besetzen | Hunger, wenig Platz | klein, von der Stadt aus angreifbar |

**Burgringe wachsen mit dem Ausbau:** erst ein Hof, dann Vorburg und Hauptburg, zuletzt eine zweite Ringmauer mit Zwinger. Im Zwinger steht der Angreifer unter Beschuss von oben.

## Lohnt sich der Bergfried?

Ja, als kurzes Finale und nicht als eigene Schlacht. Kämpfe im Treppenhaus wären unübersichtlich und teuer für das iPad.

- **Solange der Hof umkämpft ist,** schießt der Turm in den Hof und stärkt den Mut der Verteidiger.
- **Fällt der Hof,** zieht sich eine letzte Truppe in den Turm zurück.
- **Der Angreifer wählt:** freien Abzug anbieten (schnell, aber die Truppe entkommt), Feuer legen (der Turm ist beschädigt) oder stürmen (Verluste, dafür Gefangene).

Historisch war der deutsche Bergfried meist ein Wehrturm, der Donjon in Frankreich und England oft zugleich Wohnsitz. Das unterscheidet auch das Aussehen.

## Europa zuerst, mit klaren Unterschieden

Drei Dinge bestimmen, wie ein Ort aussieht und sich spielt:

1. **Rang:** Provinzhauptstadt, Nebenort oder Landburg
2. **Zeit:** fünf Epochen, das Mittelalter dazu in früh, hoch und spät
3. **Gegend:** eigene Bauweise und je ein eigener Kniff im Kampf

Der Rang legt die Größe fest, Zeit und Gegend den Stil. Eine Hauptstadt im Norden kann also groß und trotzdem aus Holz sein.

### Antike (ab 300 v. Chr.)

| Gegend | Bauweise | Im Kampf anders |
| --- | --- | --- |
| Rom und Italien | Quadermauer, gerade Straßen, Forum | breite Achsen, Reserven kommen schnell |
| Griechische Welt | Steinmauer mit Türmen, Akropolis über der Stadt | nach dem Markt folgt der Hügel |
| Gallien | Mauer aus Balken, Stein und Erde | Ramme und Feuer wirken schlecht |
| Kelten östlich des Rheins | senkrechte Pfosten in der Steinfront, langes Zangentor | Beschuss von drei Seiten in der Torgasse |
| Iberien | kleine Bergorte mit Steinmauer | steiler Weg, viele kurze Kämpfe |
| Germanien | meist offene Höfe, selten Wälle | Überfall und Verfolgung statt Belagerung |
| Daker | Bergfestung aus Stein und Holz | gestaffelte Terrassen |

### Völkerwanderung (ab 400)

| Gegend | Bauweise | Im Kampf anders |
| --- | --- | --- |
| Weströmische Städte | geschrumpft, hastig gebaute Mauer aus alten Steinen, Ruinen davor | Deckung in den Ruinen, zu lange Mauer für wenige Verteidiger |
| Ostrom | starke Doppelmauer mit Graben | zwei Mauern nacheinander |
| Britannien und Germanien | alte Höhenfestungen neu besetzt, Holzhallen | die Halle ist der Kern |
| Slawen und Osten | offene Dörfer, später Holz-Erde-Wälle | Wasser und Sumpf schützen mehr als Mauern |

### Mittelalter (ab 900)

**Abstufung nach Zeit:**

- **Früh:** Holz und Erde, Turmhügel mit Vorburg
- **Hoch:** Stein, Ringmauer, Hauptturm, Zwinger
- **Spät:** mehrere Ringe, runde Türme, erste Geschütze

| Gegend | Bauweise | Im Kampf anders |
| --- | --- | --- |
| Deutsches Reich | Höhenburg mit Bergfried, Fachwerkstadt | Hof für Hof bergauf, Brandgefahr in der Stadt |
| Frankreich | bewohnter Hauptturm, später runde Flankentürme | starker Kern, Türme decken sich gegenseitig |
| England und Wales | Turmhügel, eckiger Hauptturm, später zwei Ringe ineinander | der innere Ring schießt über den äußeren |
| Schottland und Irland | einzelne Turmhäuser, spät im Mittelalter | viele kleine Ziele, schnelle Raubzüge |
| Italien | reiche Städte mit hohen Familientürmen | jeder Turm ist ein eigener Schützenplatz |
| Iberien | Burgbezirk über der Stadt, Mauern oft aus Stampflehm, vorgestellte Türme | vorgestellter Turm muss zuerst fallen |
| Ostseeraum | Backsteinburg des Ordens: vier Flügel um einen Hof, große Vorburg | geschlossener Block, kaum Fläche für Leitern |
| Skandinavien | Ringwälle, Holzstädte, wenige Steinburgen | Angriff vom Wasser |
| Rus | [befestigter Kern](https://en.wikipedia.org/wiki/Detinets), davor die offene Handwerkerstadt. [Holzwände mit Erde gefüllt](https://www.old.archeo.ru/doi/av/av-30/21-Koval.pdf) | erst Vorstadt, dann Kern. Feuer ist die größte Gefahr |
| Polen und Ungarn | Holz-Erde-Burgen, später mehr Steinburgen | weites Umland, Reiter stören die Belagerer |
| Byzanz und Balkan | alte Doppelmauern, Bergklöster und Passburgen | zwei Mauern, dazwischen kein Platz zum Sammeln |

### Frühe Neuzeit (ab 1500)

| Gegend | Bauweise | Im Kampf anders |
| --- | --- | --- |
| Italien | Bastionen aus Mauerwerk mit trockenem Graben | Kreuzfeuer, tote Winkel suchen |
| Niederlande | niedrige Erdwälle, breite Wassergräben, geflutetes Land | nur wenige Dämme führen hin |
| Frankreich | gestaffelte Außenwerke | Werk für Werk, Laufgräben entscheiden |
| Deutsches Reich | runde Geschütztürme, Schloss als Festung | Mischung aus alter Mauer und neuem Wall |
| Ungarn und osmanische Grenze | Holz-Erde-Posten und wenige große Festungen | Grenzkrieg mit kleinen Überfällen |
| England | Küstenforts, Städte im Inland oft mit alten Mauern | Landung verhindern |
| Russland | steinerner Kern, dahinter und davor Holzstadt | Stadt brennt, Kern hält |

### Napoleon (ab 1790)

Viele Stadtmauern sind veraltet oder abgetragen. Entscheidend sind wenige große Festungen und die offene Feldschlacht.

| Gegend | Bauweise | Im Kampf anders |
| --- | --- | --- |
| Frankreich, Rhein, Norditalien | große Festungsgürtel | Einschließen oder Beschuss, Sturm nur im Notfall |
| Spanien | dichte Altstädte und Klöster aus Stein | Häuserkampf wie in Saragossa, Bewohner kämpfen mit |
| Portugal | befestigte Höhenlinien vor der Hauptstadt | Linie umgehen oder verhungern |
| Russland | große Städte mit viel Holz | Verteidiger kann räumen und niederbrennen |
| Großbritannien | Küstentürme, Flotte | Seeherrschaft zählt vor der Mauer |
| Offene Residenzstädte | Zollmauer, breite Straßen, Kasernen | Kampf um Brücken und Plätze |

### Wie das machbar bleibt

Ich baue je Zeit wenige Baukästen und mische sie: Stein, Backstein, Holz und Erde, Putz und Stampflehm. Dazu kommen Dachformen und je Gegend ein bis zwei besondere Bauten, etwa der Bergfried oder der italienische Familienturm. Jeder Kniff im Kampf nutzt dieselben Regeln: Höfe, Schlüsselorte, Feuer, Wasser und Aufgänge.

**Reihenfolge in Europa:** Deutsches Reich im Hochmittelalter als Muster, danach Frankreich und England, Italien und Iberien, dann Osten und Norden. Anschließend Antike, Völkerwanderung, Frühe Neuzeit und Napoleon.

**Zur Genauigkeit:** Die Tabellen zeigen das Typische, Ausnahmen gab es überall. Die keltische Bauweise ist am [Heidengraben](https://books.ub.uni-heidelberg.de/propylaeum/catalog/view/636/1036/87771) gut belegt. Für jede Gegend prüfe ich vor dem Bau ein bis zwei echte Vorbilder.

## Danach die anderen Weltgegenden

Wer weiterzieht, erobert fremde Bauweisen und muss anders angreifen. Eroberte Burgen behalten ihren Stil.

| Gegend | Idee für die Belagerung | Stand |
| --- | --- | --- |
| Japan | Stufen aus schrägen Steinsockeln. Fußvolk kann fast überall klettern, wird aber erschöpft und beschossen. Verwinkelte Tore, Ziel ist der Hauptturm. | Richtung steht, Details prüfen |
| China | große, starke Stadtmauern, Tore mit Vorhof als Falle | noch recherchieren |
| Arabien und Levante | Stadt mit Zitadelle auf dem Hügel, enge Altstadt, Wasser als Schwachpunkt | noch recherchieren |
| Indien | Bergfestungen mit langer Rampe und mehreren Toren, Schutz gegen Elefanten | noch recherchieren |
| Amerika | meist offene Orte, Palisaden, einzelne Höhenfestungen. Belagerung selten. | noch recherchieren |

## Was andere Spiele gut machen

- **Shogun 2:** Der Angreifer gewinnt, wenn er den [Hauptturm erreicht und eine Zeit lang hält](https://shogun2-encyclopedia.com/how_to_play/057_enc_manual_battle_conflict_sieges.html). Die Entwickler beschrieben die Burgen als [Folge von Höfen auf mehreren Stufen](https://www.pcgamer.com/exclusive-shogun-ii-the-return-of-total-war/2) mit vielen möglichen Wegen.
- **Medieval 3:** Gezeigt wurden [kleinere Burgkämpfe](https://www.gamewatcher.com/total-war-medieval-3-reveals-castle-sieges-campaign-updates-and-faction-vote-results) mit engen Räumen, mehreren Verteidigungsschichten, Höhe und Engstellen. Das Spiel ist noch früh in der Entwicklung, das kann sich ändern.

Beides stützt unsere Trennung von Stadt und Burg. Wir übernehmen Ideen, keine Oberfläche und keine Grafik.

## Spuren von Leben

Die Bewohner sind geflohen oder verstecken sich. Man sieht, was sie zurückgelassen haben.

- **Straße:** umgekippte Karren, verlorene Bündel, Körbe mit Gemüse, Wasserrinnen, Karrenspuren, Pfützen
- **Haus:** Wäsche auf der Leine, offene Läden, Rauch aus einzelnen Schornsteinen, Licht hinter Fenstern bei Nacht
- **Arbeit:** glühende Esse, halb fertiges Fass, Häute am Gestell, Brot im Ofen
- **Tiere:** Hühner und Hunde, die weglaufen, Tauben, die vom Dach auffliegen, angebundene Esel
- **Menschen:** wenige Fliehende am Anfang, danach Köpfe hinter Fenstern, Glocken und Rufe
- **Belagerung:** zugemauerte Nebentore, Sandsäcke oder Holz vor Türen, Wassereimer gegen Brand

**Die Stadt altert durch den Kampf.** Einschläge reißen Löcher in Dächer, man sieht die Balken darunter. Feuer greift auf Nachbarn über, Ruß bleibt. Nach einer langen Belagerung sind Gärten kahl und Dächer geflickt.

## Belagerung als Spiel

Heute entscheidet meist, ob das Tor fällt. Künftig hat ein Sturm drei Abschnitte mit eigenen Fragen.

1. **Hineinkommen.** Wo greifst du an? Tor, Bresche, Leitern oder heimliche Pforte. Jeder Weg führt in ein anderes Viertel.
2. **Straßen gewinnen.** Zwischen Mauer und Markt liegen Schlüsselorte. Ihre Zahl wächst mit der Ausbaustufe: Stufe 1 nur der Markt, Stufe 2 zwei, Stufe 3 drei, Stufe 4 vier. Der Markt zählt mit.
3. **Den Kern nehmen.** Markt, Burg oder Innenhof. Der Verteidiger kann sich dorthin zurückziehen und noch einmal halten.

**Schlüsselorte geben dem Besitzer etwas:**

| Ort | Vorteil |
| --- | --- |
| Torhaus | eigene Verstärkung kommt hier herein |
| Turm | Schützen beherrschen die Straße davor |
| Zeughaus | Schützen füllen Munition auf |
| Kirche oder Tempel | eigene Truppen halten länger stand |
| Brücke | einziger schneller Weg über den Fluss |

**Enge verändert den Kampf:**

- In Gassen kämpfen nur wenige nebeneinander. Speere halten sie, Reiter sind dort verloren.
- Auf dem Markt drehen Reiter die Schlacht.
- Schützen auf Dächern und Mauern brauchen einen Aufgang. Wer ihn nimmt, schaltet sie aus.
- Barrikaden verlegen einen Weg, bis sie eingerissen oder verbrannt sind.

**Verteidiger entscheiden vorher.** Beim Aufstellen legst du mit wenigen Punkten fest: Barrikade, siedendes Öl am Tor, Ausfallpforte oder Reserve im Kern.

**Zerstörung hat einen maßvollen Preis.** Feuer öffnet Wege und bricht den Mut, aber du eroberst eine beschädigte Stadt. Die Schäden erscheinen in der Kampagne und heilen über einige Runden von selbst. Wer zahlt, ist schneller fertig. Vorschlag für die Obergrenze: höchstens etwa zwei Runden Einkommen dieser Stadt.

Es bleibt bei wenigen Einheiten und klaren Befehlen. Niemand muss einzelne Häuser verwalten.

## Damit das iPad mitkommt

- Bauteile und Haustypen werden einmal geladen und oft wiederholt.
- Drei Stufen nach Abstand: nah mit Balken und Fenstertiefe, mittel vereinfacht, fern als schlichter Körper.
- Kleinteile wie Körbe und Wäsche gibt es nur nah an der Kamera.
- Vor jeder Veröffentlichung messe ich die Dreiecke je Bild. Eine Stadtschlacht soll nicht schwerer werden als heute. Die Bildrate kannst nur du am iPad prüfen.

## Umsetzung

Jeder Schritt geht erst als Bild an dich und wird danach eingebaut.

1. **Eine Straße als Probe.** Sechs Häuser aus echten Bauteilen im Hochmittelalter, dazu Boden und Spuren von Leben. Daran entscheidest du, ob der Stil stimmt.
2. **Haustypen** für Hochmittelalter und Antike, Baublöcke mit Höfen, neue Dächer überall.
3. **Mauern, Tore und Türme** in derselben Bauweise.
4. **Schlüsselorte und Kampf in Gassen**, zuerst in einer mittelalterlichen Stadt.
5. **Burgen und Zitadelle:** zuerst die Höhenburg mit Ringen und Bergfried. Zugleich gilt die neue Regel für Nebenorte.
6. **Übrige Zeiten in Europa**, dann bleibende Schäden in der Kampagne. Danach Japan, und weitere Gegenden jeweils nach eigener Recherche.

## Entschieden am 27.12.

- Schlüsselorte je nach Ausbaustufe
- Schäden bleiben in der Kampagne, aber nicht zu teuer
- erst Aussehen, dann Spielregeln
- Stadt, Burg und Zitadelle funktionieren verschieden, dazu mehrere Burgringe
- große Festungen nur in Provinzhauptstädten, kleine Städte bleiben einfach befestigbar
- Europa zuerst, dann die anderen Weltgegenden

## Noch offen

**Zitadelle:** Wird sie in derselben Schlacht genommen (mein Vorschlag, kürzer und klarer)? Oder hält sie nach dem Fall der Stadt noch einige Runden auf der Karte durch?
