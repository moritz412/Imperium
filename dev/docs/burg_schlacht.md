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

## Umsetzung (27.12.2026)

Alles in `dev/proto/schlacht_spiel.html`, überall mit `BU` zu finden: Teil 1 (Lage, Sperrflächen, Wege) vor `const WA`, Teil 2 (Höfe, Führung, Finale) vor `befehl`, Teil 3 (Aussehen) vor `STADTWAND`.
Das Burgmodell ist eine Kopie von `burg.js`. **Nach jeder Änderung an `burg.js`:** `python3 dev/proto/burg_einsetzen.py`.

- **Zutritt:** Höchstens zwei Einheiten je Seite im umkämpften Hof. Beim Spieler wartet die dritte vor dem Hof, ein Satz sagt warum. Gegen Verteidiger, die herausgefallen sind, kämpfen alle.
- **Tore:** Verteidiger gehen durch die Tore hinter sich, nicht durch das umkämpfte.
- **Finale:** beginnt nach dem letzten Hof, oder wenn die Besatzung geflohen oder auf einen kleinen Rest geschmolzen ist. Sind weniger als drei Mann übrig, steht der Turm leer und die Burg fällt sofort.
- **Zeitende:** Die Burg hält.
- **Abweichungen von `regeln_belagerung.md`:** kein Aufschlag von 25 % auf die Reichweite (es gilt der vorhandene Höhenbonus). Zinnen decken zu 66 statt 50 %. Das Dach des Rammbocks hält 45 % der Geschosse ab. Verstärkung der Belagerer kommt immer von hinten, die der Burg im letzten Hof an.
  Der Computer als Belagerer bricht ab, wenn weniger als 22 % seiner Männer übrig sind.

## Felder für die Freie Schlacht und die Kampagne

```js
gelaende.burg = {            // Kurzform: 1 oder 2
  stufe: 1,                  // 1 = kleine Burg (ein Hof), 2 = volle Burg (Zwinger, Vorburg, Kernburg)
  seite: 1,                  // wer verteidigt: 1 = Gegner, 0 = Spieler
  saat: 7,                   // Form der Burg (fehlt: aus gelaende.saat)
  schaden: 0,                // Vorschaden 0 bis 1, ab 0,75 ist das äußere Tor schon offen
  vorrat: 3,                 // Runden, die die Burg noch aushält (ab 2 ein Grund zum Ausharren)
  entsatz: false,            // eigenes Heer kann in der nächsten Runde kommen
  pluendert: false           // Computer als Belagerer legt Feuer statt zu stürmen
}
```

`gelaende.mauer` braucht es nicht, `mauer.geraet` (`ram`, `lad`) wird beachtet. `fluss`, `orte` und `fest` wirken nicht. Epoche ist immer Hochmittelalter.
Aufstellung: Die Plätze der Besatzung setzt die Schlacht selbst, die Belagerer werden auf die Hochfläche geschoben.
**Größe:** Belagerer 5 bis 7 Einheiten zu Fuß und 2 Schützen. Besatzung klein 2 Nahkampf, 2 Schützen, Feldherr. Voll 4 Nahkampf, 1 Schützen, Feldherr. Reiter und Geschütze der Besatzung haben kaum Platz.

Ergebnis: `ergebnisDaten().burg = {hof, von, ergebnis: {wahl: 'abzug'|'feuer'|'sturm'|'leer', turm, gefallen, gefangen, entkommen, schaden, abgelehnt}}`, je Einheit zusätzlich `gefangen`.
Bei `schaden: true` zählt die Burg eine Stufe niedriger, bis sie repariert ist (Kampagne, nicht eingebaut).

Testseite: `schlacht_spiel.html?gel=plain&klima=gemaessigt&burg=1|2`, dazu `&vert=1` (Spieler verteidigt), `&bsaat=`, `&schaden=`.

## Messung (27.12.2026)

Computer gegen Computer, reiner Rechenlauf des Schlachtkerns in Node (Anzeige durch Attrappen ersetzt, 20 Schritte je Sekunde, gesäter Zufall, eine Burgform `saat=1`). Wenige Schlachten, also nur ein grober Anhalt.

| Fall | Männer (Belagerer / Burg) | Siege der Belagerer | Dauer (Median, Spanne) |
| --- | --- | --- | --- |
| Kleine Burg | 286 / 166 | 10 von 10 (im Lauf davor 6 von 8) | 5:35 (3:54 bis 8:07) |
| Volle Burg | 366 / 213 | 5 von 10 (im Lauf davor 3 von 8) | 7:31 (5:18 bis 9:51) |
| Volle Burg, Besatzung um ein Viertel geschwächt | 366 / 213 | 6 von 6 | 6:06 (5:11 bis 6:53) |
| Kleine Burg, Spielerseite verteidigt | 286 / 166 | 2 von 4 | 3:22 (2:32 bis 4:22) |

In keinem Lauf stand ein Mann in Mauer oder Fels (sekündlich geprüft, Männer auf dem Wehrgang ausgenommen).
Burgformen: volle Burg `saat` 1 bis 48 und kleine 1 bis 48 auf durchgehende Wege geprüft.

Grafik (Stufe Mittel, Software-Rendering, dieselbe Szene mit und ohne Burggruppe, Schatten mitgezählt): kleine Burg +30 Zeichenaufrufe und +239.000 Dreiecke, volle Burg +38 und +368.000.
Bilder je Sekunde und das echte iPad sind nicht getestet.

## Bauweisen (28.12.2026)

`gelaende.burg.art`: `'hoehe'` (Standard), `'ring'`, `'castello'`, `'donjon'`. Testseite: `&art=ring|castello|donjon`. Gleiche Regeln (Höfe nacheinander, Finale am Turm), gleiche Schnittstellen.
Kampagne: `burgArt(ti)` wählt nach Verteidiger und Lage (Italien und Iberien Alcázar, Britische Inseln Ringburg, Nord- und Westfrankreich, Normannen und Bretonen Donjon, übriges Frankreich und Burgund Höhenburg mit Kegeldächern (`volkBauVon`), sonst Höhenburg). Freie Schlacht: Auswahl „Bauweise“.
Volle Burg hat bei den neuen Bauweisen **zwei** Höfe (Höhenburg drei), kleine Burg einen.

| Bauweise | Form und Maße | Eigener Kniff |
| --- | --- | --- |
| Ringburg (nach Beaumaris) | Wassergraben; außen 5,6 m hoch, 2,2 m dick; innen 10,6 m hoch, 4,7 m dick; großes Torhaus als letzter Turm | Kreuzfeuer: Die Türme beiderseits des inneren Torhauses schießen in den Zwischenraum, Schützen dürfen beide Ringe besetzen |
| Alcázar | Fels mit Halsgraben, Stampflehm mit Ziegelecken; Mauern 7,6 und 8,4 m; Knicktor; Torre del Homenaje | Albarrana-Turm vor der Mauer schießt auf den Vorplatz und Außenhof; er verstummt, wenn der Angreifer 8 s an seinem Zugang steht |
| Donjon (nach Loches, 31.12., `007b_donjon.js`) | Fels mit Halsgraben; rechteckiger Wohnturm 14 × 25 m, 36,5 m hoch, mit Vorbau; Mantelmauer 7 m (Vorbild 9 m); außen 7,4 m (Vorbild 10 m) mit runden, schiefergedeckten Türmen | Flankenfeuer: Die beiden runden Türme neben der Sturmstelle beschießen den Mauerfuß und den unteren Hof |

Messung Computer gegen Computer im Browser (`burg_mess.js`, volle Burg, Saaten 1 bis 12):

| Bauweise | Siege der Belagerer | Dauer (Median, Spanne) | Hängt / in der Mauer |
| --- | --- | --- | --- |
| Ringburg | 5 von 12 (42 %) | 516 s (378 bis 600) | 0 / 0 % |
| Alcázar | 4 von 12 (33 %) | 600 s (416 bis 750) | 0 / 0 % |

Der Alcázar liegt an den Grenzen der Vorgabe (Siege 30 bis 60 %, Median 300 bis 600 s). Kleine Burg: nur je eine Schlacht (`burgarten_t.js`), nicht ausgemessen.
Grafik volle Burg (Dreiecke / Speicher der Burgnetze): Höhenburg 187.750 / 11,4 MB, Ringburg 196.892 / 12,5 MB, Alcázar 190.408 / 11,6 MB.
Bilder je Sekunde und das echte iPad sind nicht getestet.

Offen: Ordensburg (Backstein-Muster liegt im Stadtmaterial bereit), Japan.

Nachtrag 31.12. (`burg_mess.js`, volle Burg, Computer gegen Computer): Donjon 6 von 16 Siege der Belagerer (Median rund 870 s, die Mauern sind wegen der Balance niedriger als in Loches); Alcázar 7 von 16, seit der erste Schützentrupp am Graben steht. Niemand in der Mauer.
Torbauten höchstens 8 m tief bauen (im Plan `t` ≤ 7), sonst reicht der Rammbock nicht ans Tor. Der Computer gibt einen Sturm nicht mehr auf, während er das Tor rammt, den Graben gefüllt oder einen Hof genommen hat (`WA.kT`, `stillT` in `021`, `021b`).
