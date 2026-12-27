# Bauplan-Format (BURG.plan)

Stand 27.12.2026. Probe in `dev/proto/burg.js`, noch nicht in der Schlacht. Nicht auf dem iPad getestet.

`BURG.plan({saat, stufe})` liefert reine Daten (läuft ohne Three.js). `stufe` 1 = kleine Burg (nur Kernring), 2 = volle Burg.
`saat` verändert Umriss, Mauerhöhen, Gelände und Einzelheiten. `BURG.bauen(szene, plan)` macht daraus das Aussehen.

**Achsen (Meter):** x nach Osten (Angriffsseite), z nach Süden, y Höhe über dem Talboden. Winkel `ry` wie in Three.js:
Die Richtung „vorn“ ist `(sin ry, cos ry)` in x/z.

| Feld | Inhalt |
| --- | --- |
| `plan.hoehe(x,z)` | Geländehöhe mit Fels, Halsgraben, Serpentinenweg und Rampen. `BURG.hoehe(x,z)` nimmt den zuletzt erzeugten Plan. Brücke, Mauern, Treppen und Gebäude sind **nicht** enthalten. |
| `ringe[]` | `{id, name, boden, umriss:[[x,z]], mauern[]}`. `umriss` ist der geschlossene Hof (für „innen/außen“). |
| `ringe[].mauern[]` | `{id, von:[x,z], nach:[x,z], hoehe, oben, dicke, art, gang}`. `von/nach` ist die Mauermitte, `oben` die Höhe des Wehrgangs (Brustwehr +1,0 m, Zinne +1,9 m). `art`: `mauer`, `schild`, `zwinger`. `gang`: `offen` oder `gedeckt`. Die Ringe sind offene Züge, die aneinander anschließen. |
| `tore[]` | `{id, name, ring, mauer, x, z, n:[nx,nz], ry, b, t, boden, breite, durch, hoch, zugbruecke?}`. `n` zeigt nach außen, `b` längs der Mauer, `t` Tiefe, `breite`/`durch` Durchfahrt. |
| `tuerme[]` | `{id, name, x, z, form:'eck'\|'rund', b,t \| r, boden, hoehe, dach?, eingang?}`. Bergfried: `id:'bergfried'`, `eingang` = Höhe des Hocheingangs über `boden` (Westseite), `hoehe` = Wehrplatte. |
| `bauten[]` | `{id, name, art, x, z, b, t, ry, boden, traufe?}`. Grundfläche b × t um (x,z), Front = lokal +z. |
| `hoefe[]` | `{id, name, ring, boden, umriss}` |
| `treppen[]` | `{id, mauer, von:[x,y,z], nach:[x,y,z], breite}`: Steintreppen vom Hof auf den Wehrgang. |
| `laufwege[]` | `{id, art:'wehrgang', mauer, breite, punkte:[[x,y,z]]}` |
| `wege[]` | `{id, name, breite, punkte:[[x,y,z]]}`: `aufweg` (Serpentinen) und `angriff` (Weg des Angreifers bis zum Bergfried). |
| `rampen[]` | `{von:[x,z,y], nach:[x,z,y], breite, mauer?}` |
| `orte[]` | Schlüsselorte `{id, name, x, y, z}`: `bruecke, tor1, tor2, tor3, vorhof, brunnen, schmiede, kernhof, zisterne, palas, hocheingang, wehrplatte` (kleine Burg: weniger). |
| `graben` | `{x, halbbreite, sohle, breite}`: Halsgraben quer zum Rücken. |
| `bruecke` | `{von:[x,y,z], nach:[x,y,z], breite, zugbruecke}`: `zugbruecke` = Länge des beweglichen Stücks am Tor. |

**Für die Schlacht noch nötig:** Sperrflächen (Mauern, Türme, Gebäude) als Wegenetz, begehbare Höhe auf Brücke und Treppen,
Trefferpunkte für Tore und Zugbrücke. `BURG.pruefen(plan)` meldet je Bau, wie weit das Gelände unter oder über seinem Boden liegt
(Türme am Fels dürfen unten weit hinabreichen, ihr Sockel folgt dem Gelände).
