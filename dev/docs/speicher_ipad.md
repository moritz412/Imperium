# Speicher und Bildrate auf dem iPad (30./31.12.2026)

Gerät: iPad Pro 11" 2. Gen (2020), Safari 27.2. Ziel von Moritz: „läuft ohne abzustürzen auf hoch“, „keine Qualitätseinbuße“.

**Lesehilfe:** Alle Zahlen hier stammen vom Prüfrechner (Chromium, Software-Grafik, iPad-Kennung, 1194×834 bei Dichte 2). Grafikspeicher ist gerechnet (`dev/tests/speicher_mess.js`), nicht am Gerät gemessen. **Auf dem echten iPad ist nichts davon getestet.** Bildraten für das iPad lassen sich daraus nicht ableiten.

## Schlacht auf „hoch“, Grafikspeicher in MB (22 Einheiten)

| Szene | vorher (v512) | jetzt |
| --- | --- | --- |
| Epoche 1 | 387 | 270 |
| Epoche 5 | 435 | 318 |
| Epoche 3 | 493 | 353 |
| Sturm auf eine Stadt | 449 | 337 |
| Karte Epoche 1 / 5 | 286 / 372 | 282 / 368 |

Die Karte ist damit der größte Verbraucher. 137 MB davon sind das vierfach geglättete Ziel in voller Schärfe.

| Gespart durch | Datei |
| --- | --- |
| Bildschirm ohne Mehrfachproben und ohne Tiefe, geglättet wird in einem eigenen Ziel, das in der Schlacht frei ist | `051_render.js` |
| Keine zweite, einfache Tiefe neben dem geglätteten Ziel; Mehrfachproben werden nach dem Auflösen verworfen (`msSchlank`, `msFertig`) | `051_render.js`, `025z` |
| Bewegungsdaten drei statt vier Werte je Knochen | `005_1` |
| Häuserbilder-Leck | `004_kern.js` |

„Leicht“ rechnet auf dem iPad mit halb so großen Figurenbildern und halber Genauigkeit der Bewegungen. „Mittel“ und „Hoch“ sind unverändert (für „Mittel“ am 31.12. zurückgenommen: keine Einbußen, Waterloo lief dort stabil).

## Hauptspeicher: Schlachten bleiben nicht mehr liegen

- Drei Schlachten Epoche 5 auf „mittel“: 709, 709, 709 MB danach. Vorher kamen laut Befund je Schlacht rund 62 MB dazu.
- `47a6468` ließ die großen Daten los, der Schlachtkern lebte auf „mittel“ und „hoch“ aber weiter (23 MB je Schlacht). Ursache laut Speicherabbild: `ShaderLib.*.uniforms.uWolk`. Wird jetzt in `abbau()` gelöscht.
- Die jeweils letzte Schlacht kann noch leben, es sammelt sich nichts an.

## Kein Umschalten mitten im Kampf

Früher fiel das Nachbild bei wenigen Bildern je Sekunde stufenweise weg. Die letzte Stufe wechselte den Lichtweg und übersetzte alle Programme neu. Gemessen (`dev/tests/umschalt_mess.js`): 29 Programme, das erste Bild danach brauchte 4,5 statt 3,0 s (Software), das Licht sprang sichtbar. Jetzt 0 Programme und 0 neue Ziele auf allen Stufen, Bildunterschied im Mittel unter 1 von 255 statt bis 21.

- iPad und Handy: Raumverschattung und Strahlen blenden nur noch aus. Kein neues Ziel, kein neues Programm.
- iPad: Die Schärfe ändert sich im Kampf nicht.
- `probelauf()` (026b) zeichnet unter dem Ladeschirm sechs echte Bilder. Nur unter 13 Bildern je Sekunde startet die Schlacht ohne Raumverschattung und Strahlen. Der Messwert steht im Protokoll („Schlacht bereit“). `?probe=0` schaltet ab.

## Laden

- Unter dem Ladeschirm wurde das halbfertige Feld in jedem Bild mitgezeichnet. Das entfällt.
- `vorwaermen()` arbeitet in kleinen Gruppen mit Pausen, der Ladebalken läuft weiter. Im Kampf entstand in allen gemessenen Szenen kein Programm neu.
- Eine Schlacht Epoche 5 auf „hoch“ lud am Prüfrechner in 47 statt 142 s. Das übertreibt den Gewinn, weil Zeichnen dort besonders teuer ist.

## Karte

- Der Bodenshader macht rund drei Viertel eines Kartenbilds aus (Software gemessen). Er rechnete für jeden Punkt Land und Wasser. Jetzt nur noch, was zu sehen ist, an der Küste beides.
- Vergleich alt gegen neu in den verglichenen Blicken: höchstens 1 von 255 Abweichung an 3 Farbwerten, sonst gleich.
- Baumkacheln außerhalb des Bildes werden nicht mehr gezeichnet, Bild identisch, je nach Blick 0 bis 45 % weniger Dreiecke.
- Laderuckler senken die Schärfe der Karte nicht mehr (12 s Schonzeit, Mittelwert der Reihe). Läuft es lange mit 60, kommt die Schärfe höchstens zweimal je Sitzung zurück.
- Die ruhige Karte zeichnet absichtlich höchstens 30-mal je Sekunde.

## Anzeigen

- Dreiecke zählen über das ganze Bild (`DREI`), vorher nur der letzte Durchgang („0k“).
- Die kleine Anzeige zählt Bilder wie Schlacht und Protokoll und nennt die gezeichneten Kartenbilder getrennt. In der Schlacht ist sie aus.
- Protokoll: „Speicher“ (Bilder/Ziele/Netze/Bildschirm), Höchststand, Hochgeladenes.

## Offen

- Alles am echten iPad: Absturz, Ladezeit, Bildrate der Karte auf „hoch“, Wert von „Probebild“.
- Weitere Einsparungen auf „hoch“ wären sichtbar (kleinere Figurenbilder, zweifache Glättung der Karte) und brauchen Moritz' Freigabe.
