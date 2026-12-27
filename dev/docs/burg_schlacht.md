# Burg in der Echtzeitschlacht: technischer Entwurf

Stand 27.12.2026. Schalter `GEL.burg` bzw. `?burg=1`. Regeln: `regeln_belagerung.md` Teil B und C. Modell: `burg.js`, Daten: `bauplan_format.md`.

## Grundgedanke

Die Schlacht kennt schon Mauerabschnitte (`WA.L`), Öffnungen (`WA.o`: Tor, Leiter), Tor rammen, Leitern anlegen, Schützen auf der Mauer (`u.wehr`).
Das bleibt. Neu ist nur die **Lage**: statt eines Rings mit `s` und `d` gibt es bis zu drei Ringe hintereinander. Alles, was davon abhängt,
geht über einen Block `BU` mit denselben Funktionen wie bisher (`wandZiel`, `wandPush`, `wandTrennt`, `wandHoehe`, `leiterT`, `wandTempo`): am Anfang steht jeweils `if(BU)`.
Ohne Burg ist `BU` `null` und es ändert sich nichts.

## Vereinfachungen am Modell (nur `plan({schlacht:true})`)

1. **Bergsporn statt Gipfel.** Die Burg steht am Ende einer Hochfläche, die zum Feld hin schnell breit wird. Das Schlachtfeld ist diese Hochfläche. Ein Serpentinenweg wäre für Einheiten von 15 m Breite unspielbar. Die drei anderen Seiten fallen steil ab (rund 27 statt 38 m) und sind gesperrt.
2. **Zwei Zugänge je Ring:** das Tor (über die Brücke) und eine **Sturmstelle** für Leitern. Vor dem äußersten Ring ist der Halsgraben dort zugeschüttet, innen führt eine breite Holztreppe vom Wehrgang in den Hof. Der Kern der vollen Burg hat keine Sturmstelle (Fels).
3. Brücke 4,4 statt 3,2 m, Durchfahrten 3,8 statt 3 m, damit drei Mann nebeneinander gehen.
4. Kleine Burg: Der Bergfried steht 10 m weiter hinten, die Mauer der Sturmstelle ist 7,6 statt 12,5 m hoch.

Der Maßstab bleibt 1:1.

## Einhängen

| Was | Wie |
| --- | --- |
| Achsen | Burg +x (Angriffsseite) zeigt zum Angreifer. Drehung um 90 Grad, `BU.toB` und `BU.toW`. |
| Höhe | `hoeheFormel` nimmt außerhalb des Burgkastens `P.hoehe`, `H()` innerhalb ein eigenes 1-m-Raster samt Brücke. Das Bodennetz der Schlacht hat dort ein Loch, die Burg bringt ihr Stück Gelände mit. |
| Sperrflächen | Ein Raster von 0,5 m: Höfe, Rampen, Brücke, Damm und Hochfläche sind frei, davon ab gehen Mauern, Türme, Bauten und Treppen. Daraus ein Abstandsfeld. `wandPush` schiebt entlang des Gefälles heraus, Fels und Mauern sind damit immer dicht. |
| Drei Fassungen des Felds | Angreifer ohne Leiter (Reiter), Angreifer mit Leiter, Verteidiger (geht durch die eigenen Tore). Neu gerechnet nur, wenn ein Tor fällt oder Leitern stehen. |
| Wege | Knoten alle 1,25 m, je Ziel ein Kostenfeld. Liegt das Ziel in einem anderen Hof, geht es zuerst zum nächsten offenen Zugang. So reichen wenige Felder. |
| Platz im Verband | Liegt der Platz eines Mannes in einer Mauer, wird er zur Mitte der Einheit hin vorgezogen (`BU.platz`). |
| Leiter, Wehrgang | Höhe je Abschnitt (`q.oben`) statt einer festen Mauerhöhe. |
| Kamera, Antippen | Kamera unverändert über `H()`. Antippen: Sehstrahl gegen Torhaus und Sturmstellen. |
| Aussehen | `BURG.bauen` in einer gedrehten Gruppe. Tore, Leitern als eigene Netze zum Umschalten. Wald und Geröll stark ausgedünnt, keine Hoffiguren. |

## Ablauf

Nur der **nächste** Hof ist angreifbar (Tor, Leitern, Uhr). 15 s allein im Hof, höchstens zwei Einheiten je Seite. Danach zählt der nächste Ring.
Nach der Kernburg, oder wenn alle Verteidiger geflohen sind, folgt das Finale am Bergfried.
