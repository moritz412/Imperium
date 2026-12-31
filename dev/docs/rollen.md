# Truppenrollen (31.12.)

Moritz: „einzelne Truppen wie Artillerie halten zu lange gegen Reiterei durch da stimmt das Schere Stein Papier Prinzip noch nicht.“
Nur Feldschlacht (nicht Sturm auf Stadt und Burg). Regeln: `dev/src/schlacht/015c_rollen.js` und `015d_umringt.js`. Echtes iPad nicht getestet.

Die Korridore stammen aus dem Auftrag. Sie standen nicht in diesem Papier, bevor die ersten Werte geändert wurden.

## Matrix je Epoche

Siegquote der zuerst genannten Seite in Prozent, vorher → nachher; gleiche Kosten, 12 gespiegelte Läufe (`rollen_mess.js`). In Klammern Sekunden Nahkampf bis zum Bruch (nachher). Vorher: Stand vor diesem Zweig. Epoche 0 Antike bis 4 Napoleon.

| Paarung | Ziel | E0 | E1 | E2 | E3 | E4 |
|---|---|---|---|---|---|---|
| Leichte Reiter gegen Geschütz | 75–100, Nahkampf ≤ 6 s | 92 → 100 (1,5 s) | 92 → 100 (1,9 s) | 92 → 100 (1,9 s) | 100 → 100 (1,4 s) | 0 → 100 (1,7 s) |
| Schwere Reiter gegen Geschütz | 90–100, Nahkampf ≤ 6 s | 100 → 100 (1,5 s) | 100 → 100 (1,8 s) | 100 → 100 (0,7 s) | 100 → 100 (1,4 s) | 100 → 100 (1,7 s) |
| Schwert gegen Geschütz | Nahkampf ≤ 12 s | 100 → 100 (6,8 s) | 100 → 100 (6,9 s) | 100 → 100 (6,7 s) | 100 → 100 (6,6 s) | 100 → 100 (8,1 s) |
| Speer gegen Geschütz | Nahkampf ≤ 12 s | 100 → 100 (6,9 s) | 100 → 100 (6,8 s) | 100 → 100 (6,7 s) | 100 → 100 (7,9 s) | 75 → 100 (11,3 s) |
| Speer gegen schwere Reiter | 90–100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Speer gegen leichte Reiter | 90–100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Schützen gegen schwere Reiter | 0–20 (bis Epoche 3) | 0 → 0 | 0 → 0 | 0 → 0 | 42 → 0 | 100 → 100 |
| Schwert gegen Speer | 70–100 (bis Epoche 3) | 8 → 100 | 0 → 100 | 0 → 100 | 0 → 100 | 8 → 8 |
| Schwere Reiter auf Speer, von vorn | 0–15 | 50 → 0 | 50 → 0 | 50 → 0 | 50 → 0 | 50 → 0 |
| Schwere Reiter auf Speer, in den Rücken | 75–100 | 50 → 100 | 50 → 100 | 50 → 100 | 50 → 100 | 50 → 100 |
| Schwere Reiter auf Schwert, in die Flanke | 75–100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Leichte Reiter auf Speer, von vorn | 0–25 | 50 → 0 | 50 → 0 | 50 → 0 | 50 → 0 | 58 → 8 |
| Schwere gegen leichte Reiter (Sieg der leichten) | ohne Korridor | 42 → 0 | 42 → 0 | 50 → 0 | 100 → 0 | 100 → 0 |
| Speer gegen Eliten | ohne Korridor | 50 → 0 | 42 → 0 | 100 → 8 | 100 → 0 | 75 → 83 |
| Schwert gegen leichte Reiter | ohne Korridor | 100 → 100 | 100 → 67 | 100 → 25 | 75 → 75 | 92 → 92 |
| Schwert gegen Schützen | ohne Korridor | 0 → 0 | 100 → 83 | 100 → 58 | 100 → 50 | 50 → 58 |

## Umringt (Kessel)

Wer steht und von drei Seiten durch mindestens drei Trupps umlagert ist, hat keine Deckung nach außen; Reiter trifft es hart, Fußvolk maßvoll. Wer aus dem Kessel flieht, wird zwischen den Feinden niedergemacht. Ausgenommen: Karree, Pikenhaufen, Speerwall.

`kesselschlag_t.js`, 6 Läufe, vorher (main v528) → nachher:

| Fall | Ausgeschaltet nach 20 s | nach 30 s | entkommen |
|---|---|---|---|
| 20 Reiter im Ring aus 8 Trupps (von 20) | 9,7 → 20 | 20 → 20 | 0 → 0 |
| dasselbe mit hohem Mut (von 20) | 0 → 16,3 | 7,2 → 20 | 0 → 0 |
| 20 Reiter, 3 Trupps auf drei Seiten (von 20) | 0 → 18,3 | 0 → 20 | 20 → 0 |
| 20 Reiter, 6 Trupps im Haufen (von 20) | 0 → 9 | 2,8 → 18,2 | 0 → 0 |
| Leibwache im Ring aus 8 (von 20) | 0 → 12 | 0,2 → 17,2 | 5,5 → 0 |
| 40 Schwerter im Ring aus 8 (von 40) | 1,2 → 10,3 | 14,8 → 30,8 | 0 → 0 |
| 40 Piken im Ring (ausgenommen) (von 40) | 18 → 16,8 | 40 → 40 | 0 → 0 |
| offenes Feld: Reiter gegen 2 Trupps (von 20) | 0 → 0 | 0 → 0 | 19,7 → 19,2 |
| offenes Feld: Schwert gegen 2 Trupps (von 40) | 1,2 → 2,2 | 2,7 → 3,8 | 29,2 → 28,7 |

„Im Gedränge“ ist nicht die Ursache: Die Angreifer verlieren dadurch im Mittel nur wenig Angriff (Wert 0,1 bis 0,3 von 1, höchstens 25 % Abzug). Begrenzt hatte die Zahl der Angreifer je Reiter (2, gemessen 1,3 in Reichweite; umringt jetzt 3) und die Deckung gegen Fußvolk (Schaden × 0,34).


## Feldschlacht gesamt

`rollen_mess.js SATZ=feld`, 96 Läufe je Epoche, gegen main v528. Dauer / Tote in Prozent je Seite.

| Epoche | main v528 | mit Rollen |
|---|---|---|
| 0 | 208 s, 18/18 | 189 s, 16/17 |
| 1 | 216 s, 15/16 | 221 s, 17/18 |
| 2 | 198 s, 16/17 | 195 s, 16/16 |
| 3 | 206 s, 23/23 | 208 s, 21/20 |
| 4 | 182 s, 20/18 | 172 s, 18/17 |

Mittel: Dauer 2,5 % kürzer, Tote etwa 4 % weniger. Einzeln liegen die Toten in Epoche 1 (+13 %) und 3 (−11 %) knapp über dem Rahmen von 10 %.
Napoleon (`napo_mess.js`, 48 Läufe): Heeresschlacht 219 → 229 s, 29 → 29 % Tote; neun Einheiten 254 → 228 s, 30 → 29 %.
Reiter gegen Linie von vorn: 33 % (vorher etwa 60 %), in der Flanke einer Linie 35 %, gegen das Karree 2 %.

## Seitenverzerrung

- Bajonettsturm: Stürmten beide zugleich, wurde immer zuerst die Seite mit der kleineren Nummer geprüft und verlor. Jetzt ein Würfelwurf.
- `lager_balance.js`: Seite 0 stand auf „halten“ und verfolgte nicht (Messfehler). Die Karte mit Zufallsstart 5 begünstigt in Epoche 3 eine Seite (Gelände).
- Offen: In einzelnen Spiegelfällen bleiben bis etwa 70 : 30 (vermutlich Reihenfolge der Berechnung). Die Matrix oben ist davon nicht betroffen, weil jede Seite die Hälfte der Läufe stellt.
