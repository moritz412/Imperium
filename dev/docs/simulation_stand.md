# Gefechtssimulation: was wirkt, was fehlt

Stand 28.12.2026. Quelle der Zahlen: **C** = steht so in `dev/proto/schlacht_spiel.html`, **M** = gemessen mit `dev/tests/balance_mess.js`
(Computer gegen Computer, ohne Bild). Wo weder C noch M steht, ist es eine Einschätzung. Das echte iPad ist nicht getestet.
Aufwand: S = bis ein halber Tag, M = ein bis zwei Tage, L = mehr.

## Feldschlacht

| Thema | Stand | Was heute passiert | Empfehlung | Aufwand | Rechenlast |
| --- | --- | --- | --- | --- | --- |
| Hang | wirkt | Angriff bergab bis +22 %, bergauf bis −18 %; Tempo bergauf bis −40 %, bergab bis +12 %; Schützen von oben weiter (C) | so lassen | – | – |
| Flanke, Rücken | wirkt | Treffer von der Seite 1,15-facher, von hinten 1,35-facher Schaden; Mut −0,6 bzw. −1,5 je Sekunde (C) | so lassen | – | – |
| Erschöpfung | wirkt | voll erschöpft −40 % Angriff und Abwehr; Atempausen, vorderes Glied wird abgelöst (C) | so lassen | – | – |
| Einkesselung | wirkt (neu) | von vier Seiten umstellt: 100 % der Fälle vernichtet, vorher flohen Überlebende (M) | so lassen | – | – |
| Verfolgung | wirkt (neu) | Reiter töten 79 % einer fliehenden Einheit, vorher 31 %; ohne Verfolger entkommen alle (M) | so lassen | – | – |
| Panikansteckung | wirkt (neu abgestuft) | fliehende Nachbarn bis 60 m: Mut −1,2 bei frischen, bis −4 bei angeschlagenen Fußtruppen (C). Vorher pauschal −7, das riss frische Einheiten mit | Fliehende, die durch eigene Reihen laufen, sollten diese kurz stören | M | gering |
| Enge | zu schwach | enge Reihe sperrt Platz, aber wer zusammengedrückt wird, kämpft gleich gut (Ausnahme: Kessel) | Dichte je Zelle aus dem vorhandenen Raster lesen: ab etwa 3 Mann je m² Angriff −25 %, Ausweichen aus | S | gering |
| Deckung, freie Sicht | fehlt | Schützen und Geschütze schießen über alles hinweg, auch über Hügel, Wald und eigene Leute | je Einheit und Ziel ein Sichtstrahl alle 0,5 s: Hügel dazwischen sperrt Flachfeuer, eigene Reihe sperrt Musketen und Kanonen | M | gering (je Einheit, nicht je Mann) |
| Wald | zu schwach | Tempo −30 %, Reihen lockern sich, Verstecken und Überfall; **kein** Schutz vor Geschossen (C) | Pfeile und Speere im Wald 40 % weniger Treffer, Reiteransturm im Wald ohne Wucht | S | keine |
| Boden (Acker, Sumpf, Sand) | fehlt | nur Bild und Staub | drei Stufen je Zelle: fest, weich, tief; Tempo und Ansturm | M | gering |
| Schnee, Matsch | zu schwach | Schnee: Tempo −15 % (C). Regen macht den Boden **nicht** langsamer | bei Regen weicher Boden: Ansturm −30 %, Tempo −10 %, Kanonenkugeln prallen nicht weiter | S | keine |
| Wetter | wirkt | Regen: Schaden aller Geschosse ×0,7, Reichweite ×0,85; Nebel: Sicht 60 m; Nacht: Sicht 75 m, Schaden ×0,75; Hitze: Ermüdung ×1,5 (C) | Pulverwaffen bei Regen stärker treffen als Bögen (Fehlzündung) | S | keine |
| Wind | fehlt | nur Rauch, Fahnen und Laub, Richtung immer gleich | zusammen mit Feuer: Windrichtung je Schlacht, Pfeile gegen den Wind etwas kürzer | S | keine |
| Feuer | fehlt | kein brennendes Feld, kein brennender Wald | Zellenraster 4 m, breitet sich mit dem Wind aus, Truppen meiden es | L | mittel |

## Geschütze (gegen 40 Mann Fußvolk, 90 und 150 m, M)

| Gerät | Tote je Volltreffer vorher | jetzt | höchster Wert jetzt | Ziel |
| --- | --- | --- | --- | --- |
| Blide | 2,2 | 3,6 bis 3,9 | 7 | 3 bis 5 |
| Onager | 1,4 bis 1,6 | 1,6 bis 1,8 | 4 | 1,5 bis 3 |
| Bombarde | 1,6 bis 1,7 | 1,8 bis 2,0 | 5 | 2 bis 4 |
| Kanone | 1,6 | 1,8 bis 1,9 | 5 | 2 bis 4, knapp darunter |
| Balliste (Bolzen, kein Wuchttreffer) | 0,6 je Schuss | 0,5 bis 0,6 je Schuss | – | – |

Etwa 40 % der Schüsse gehen daneben. Kugeln prallen nicht ab und rollen nicht weiter: das wäre der nächste Schritt zu echten Schneisen (S, Rechenlast gering).

## Hinterhalt

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Überraschung | wirkt | Überfall auf die Kolonne: Mut −8 bis −28, je nachdem wie viel der Kolonne in der Falle ist (C) |
| Kolonne in Marschordnung | wirkt | muss sich erst aufstellen |
| Enge zwischen den Hängen | zu schwach | siehe Enge; hier würde sie am meisten bringen |
| Deckung im Wald | fehlt | der Verteidiger beschießt den Waldrand wie freies Feld |

Nicht eigens gemessen. Der Test `hinterhalt_t.js` meldet 3 bis 4 Fehler (Reiter nicht versteckt, Falle füllt sich nicht, Kameraszenen brechen ab), auch in der Fassung vor diesem Umbau.

## Fluss und Brücke

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Furt | wirkt | Tempo ×0,5, wer darin steht, bekommt 25 % mehr Schaden (C) |
| Tiefes Wasser | wirkt | gesperrt; neu: Fluss im Rücken nimmt den Fluchtweg (Test `kessel_t.js`) |
| Brücke im Feld | fehlt | es gibt nur Furten. Brücke mit Enge auf 4 bis 6 m wäre der beste Ort für die Regel „Enge“ (M) |
| Ertrinken, Strömung | fehlt | nicht empfohlen, wenig sichtbar |

Nicht eigens gemessen.

## See (`seeschlacht.js`, eigene Seite, nicht gemessen)

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Wind auf Segel, Untiefen, Rammen, Entern, Feuer, Lecks | vorhanden | nur im Code gesehen, Werte nicht geprüft |
| Feuer springt mit dem Wind über | nicht geprüft | zusammen mit dem Feuer an Land ansehen |
| Messwerkzeug | fehlt | `window.SEE.rechne` gibt es, ein Messlauf wie hier wäre S |

## Burg und Stadt

Belagerung und Sturm misst der Hauptchat. **Alle neuen Nahkampf- und Mutwerte gelten dort nicht** (Schalter `WA` an den Konstanten), ebenso Kessel und Nachsetzen.
Ausnahme: stärkere Steinbrocken und Kugeln wirken auch im Sturm, wenn sie Männer am Boden treffen.

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Zinnen, Schanzkörbe | wirkt | fangen 50 bis 76 % bzw. 50 % der Geschosse ab (C) |
| Graben, Leitern | wirkt | Tempo ×0,3 bis ×0,6 im Graben (C) |
| Enge in Tor und Gasse | zu schwach | siehe Enge, gleicher Umbau |

## Kampagne nach der Schlacht (nur gelesen, `eschEnde`, `concludeAttack` in `dev/imperium.html`)

- Mannstärke danach = Anteil aus **Rest + Geflohenen**. Alle Entkommenen kommen zurück, bei Sieger und Verlierer. Nur Gefallene fehlen.
- Weniger als 18 % der Sollstärke übrig: Die Einheit wird aufgelöst. Aufgeriebene Einheiten sind also endgültig weg.
- Rückzug kostet die eigene Seite zusätzlich 12 %.
- Siegt der Angreifer, weicht das geschlagene Heer in eine eigene Nachbarprovinz aus. Gibt es keine, ist das ganze Heer verloren.
- Einheiten bekommen 3 Erfahrung je Abschuss, höchstens 150.
- Folge der neuen Regeln: Kessel und Verfolgung lohnen sich jetzt auch auf der Karte. Bleibende Schäden darüber hinaus (Verwundete, geschwächter Mut für einige Runden) fehlen: Aufwand M.

## Reihenfolge (Empfehlung)

1. Enge (S) und Wald als Deckung (S): größte Wirkung je Aufwand, helfen Hinterhalt, Tor und Brücke zugleich.
2. Freie Sicht für Schützen und Geschütze (M).
3. Weicher Boden bei Regen (S), Kugeln prallen weiter (S).
4. Bleibende Schäden in der Kampagne (M).
5. Feuer mit Wind (L), zuletzt, weil Bild, Verhalten und Rechenlast zusammenkommen.
