# Trailer 5 – Drehbuch, 3. Fassung (28.12., Kino)

Moritz, 28.12.: „Trailer soll maximal cinematic sein … echt episch … wirklich wie ein Kinotrailer und weniger wie ein Spieltrailer. Es soll einfach beeindrucken. Deswegen auch keine Stadt ploppt auf und Stadt verschwindet Effekte, sondern wirklich cineastisch pur.“
Gedreht wird, wenn die neue Grafik in main ist.

## Entscheidungen
- **Keine Gemälde.** Sie brechen die Illusion. **Keine Kampagnenkarte, keine Oberfläche, keine Verwandlungen, keine Zeitraffer, kein Vorher/Nachher.** Nur harte Schnitte, Schwarz und langes Hinsehen.
- **Silhouette, Gegenlicht, Dunst, Rauch, Staub** tragen den Film. Das ist groß und verdeckt zugleich, was die Figuren aus der Nähe nicht können. Gesichter nur im Streiflicht oder halb im Schatten.
- **Offline gedreht:** Der Film muss nicht in Echtzeit laufen. Also je Bild mehrfache Abtastung, weiche große Schatten, volle Figurendichte bis in die Ferne, Bewegungsunschärfe über Zwischenbilder, Lichtstrahlen im Dunst. Dieselben Modelle wie im Spiel, nur teurer gerechnet. Am Schluss klein: „Gedreht mit den Modellen des Spiels.“
- Breitbild 2,39:1, 24 Bilder/s, 1920 breit. Sehr leichtes Filmkorn, weicher Glanz an Lichtern, eine Farbstimmung je Akt (kaltes Blau – Gold – Asche).
- Kamera mit Gewicht: Kran, Schiene, Hand nur in der Schlacht. Brennweiten 35 bis 85 mm. Schärfe mit Maß, nie der Miniatur-Effekt.
- Keine nachgestellten Einstellungen, Musik oder Schrift bekannter Filme und Spiele. Gewalt glaubwürdig, ohne Großaufnahme von Wunden.

## Ablauf (etwa 75 s): „Sie kamen alle“
Moritz zur 2. Fassung (21:57): Story nicht verständlich; Schlachtaspekt wichtig, „Truppen knallen aneinander“ sah im letzten Trailer gut aus; epochenübergreifend, dazu gern ein eigener Rom-Trailer.
**Die Geschichte in einem Satz:** Eine Stadt wird zweitausend Jahre lang angegriffen, jede Zeit mit schlimmeren Waffen, und sie steht immer noch. Jetzt ist es deine.
Immer derselbe Ort (Hügel, Tor, Fluss), immer dieselbe Lage: Verteidiger davor, Angreifer kommen. So versteht man es ohne Erklärung. Die Zeit wechselt nur durch harten Schnitt im Moment des Aufpralls: Schilde krachen – Schnitt – Lanzen krachen.
| Zeit | Bild | Ton |
|---|---|---|
| 0–8 | Morgengrauen. Eine Stadt auf dem Hügel, still. Ein Wächter auf der Mauer sieht etwas. Gegenschuss: Der ganze Horizont bewegt sich. | „Sie kamen wegen dieser Stadt.“ |
| 8–22 | **Antike.** Zwei Linien gehen aufeinander zu, Schritt wird Lauf, Speere senken sich, Kamera läuft mit. Der Aufprall: Schild auf Schild, Zeitlupe, volles Tempo. Reiter in die Flanke. | Schritte, Herzschlag, dann alles auf einmal |
| 22–34 | Im nächsten Schildstoß Schnitt: **Mittelalter**, Regen. Ritter im vollen Galopp gegen Speere. Feuerpfeile über der Mauer, Leitern, das Tor bricht. | „Erst mit Schwertern. Dann mit Feuer.“ |
| 34–44 | Das Tor splittert, Schnitt: **Neuzeit**. Kanonenkugel in die Mauer, Pikenwald, Reiter im Pulverdampf. | „Dann mit Kanonen.“ |
| 44–54 | **Napoleon.** Endlose Linien, Salve, Rauch, der Bajonettangriff. Danach Schnitt auf Schnitt: Aufprall Antike, Mittelalter, Neuzeit, Napoleon, immer schneller, dieselbe Bewegung. | Musik auf dem Höhepunkt, abrupt aus |
| 54–62 | Stille. Rauch zieht ab. Die Stadt steht noch. Ein einzelner Mann richtet auf der Mauer die Fahne auf. | „Sie steht noch.“ |
| 62–68 | Der Horizont bewegt sich wieder. Hinter dem Wächter stellt sich ein ganzes Heer auf, Blick von hinten über die Schultern. | „Und jetzt gehört sie dir.“ |
| 68–74 | Schwarz. Titel | ein Schlag |
Mindestens die Hälfte der Zeit ist Schlacht, mindestens vier große Zusammenstöße. Die Stadt sieht je Zeit so aus, wie sie in dieser Zeit aussähe, wird aber nie verwandelt gezeigt.
**Zweiter, kurzer Film „Rom“ (30 bis 40 s), danach:** Gasse, Forum, Legion zieht aus, eine einzige Schlacht. Nur Antike.

## Ton
Weniger ist größer: am Anfang fast nur Geräusch, Musik erst mit dem Heer. Fassung A: Sätze als schlichte Schrift auf Schwarz. Fassung B: ein Erzähler (tief, ruhig, älter) vom PC, alle Sätze in einem Lauf, letztes Wort höchstens 0,6 s.

## Arbeitsweise
1. Je Einstellung drei Standbilder in Endqualität. Messlatte: Könnte das Bild als Filmplakat hängen? Wenn nicht: andere Kamera, anderes Licht oder streichen. Lieber acht starke Einstellungen als fünfzehn mittelmäßige.
2. Rohschnitt mit Standbildern und Ton, erst dann drehen (GitHub, fester Zeitschritt, je Einstellung eine Datei).
3. Kontaktbogen, Bewegungsprüfung an Bildfolgen, Tonmessung, dann Moritz zeigen.
Neu zu bauen: ein gemeinsamer Ort für alle vier Zeiten, Wächter auf der Mauer, splitterndes Tor, Bodennebel und Lichtstrahlen, Filmausgabe mit Zwischenbildern. Aufprallszenen des alten Trailers (Zweig film, `szenen.js`) als Ausgangspunkt nehmen.
