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
| Verfolgung | wirkt | Reiter töten etwa 80 % einer fliehenden Einheit, ohne Verfolger entkommen alle (M). Fußvolk trifft Fliehende seit Umbau A mit 0,55-fachem Schaden (C) | so lassen | – | – |
| Panikansteckung | wirkt | fliehende Nachbarn bis 60 m: Mut −1,2 bei frischen, bis −4 bei angeschlagenen Fußtruppen (C) | so lassen | – | – |
| Enge | wirkt (neu) | Nachbarn im Umkreis von 1,1 m, gezählt im Augenblick des Hiebs: ab 4 Nachbarn lässt der Angriff nach, ab 6 −25 % und kein Ausweichen mehr (C). Gilt für beide Seiten und überall, auch in Tor, Gasse, Bresche, Furt und Kessel. In der offenen Linie fast nie, im Kessel oft (M). Anzeige „im Gedränge“ | so lassen | – | gering |
| Freie Sicht | wirkt (neu) | Musketen, Kanonen, Bombarden und Ballisten schießen flach: Hügel, Häuser, Mauern, Rauch und die eigene Reihe sperren den Schuss. Bögen, Armbrüste, Schleudern, Wurfspeere, Onager und Bliden schießen im Bogen darüber. Ein Strahl je Einheit und Ziel, höchstens alle 0,5 s (C). Karte „keine Sicht“, Grund im Einheitenfenster, einmaliger Hinweis je Grund. Die KI sucht nach 2 s eine andere Stellung | Einzelne Bäume sperren nicht | S | gering |
| Wald | wirkt (neu) | Tempo −30 %, Reihen lockern sich, Verstecken und Überfall. Bis 40 % der Geschosse bleiben im Holz (Brocken und Kugeln 25 %), Reiter haben zwischen Bäumen keinen wuchtigen Ansturm (C). Einheitenfenster „im Wald gedeckt“ | so lassen | – | keine |
| Boden (Acker, Sumpf, Sand) | fehlt | nur Bild und Staub | drei Stufen je Zelle: fest, weich, tief; Tempo und Ansturm | M | gering |
| Schnee, Matsch | wirkt (neu) | Schnee: Tempo −15 %, Ansturm −15 %. Regen: Tempo −10 %, Ansturm −30 %. Kanonenkugeln prallen bei Regen und Schnee nicht weiter (C) | so lassen | – | keine |
| Wetter | wirkt | Regen: Schaden aller Geschosse ×0,7, Reichweite ×0,85; Nebel: Sicht 60 m; Nacht: Sicht 75 m, Schaden ×0,75; Hitze: Ermüdung ×1,5 (C) | Pulverwaffen bei Regen stärker treffen als Bögen (Fehlzündung) | S | keine |
| Wind | wirkt teilweise | treibt Rauch, Fahnen, Laub und jetzt das Feuer. Richtung immer gleich | Richtung je Schlacht wechseln, Pfeile gegen den Wind kürzer | S | keine |
| Feuer | wirkt (neu) | Zellen von 4 m: reifes Korn und Stoppeln, trockenes Gras (Steppe, Hitze), Wald, Gehöfte. Einschläge zünden selten (Kanone 5 %, Stein 3 %, Muskete 0,06 % je Schuss, mal 0,7 bis 1,7 nach Klima), der Wind treibt es. Niemand läuft hinein, wer darin steht, verliert Leben und Mut. Die KI tritt heraus, dem Spieler zeigt es die Karte („im Feuer!“, „vor dem Feuer“). Aus bei Regen, Schnee, Hinterhalt und im Sturm (C) | Häufigkeit nach Spielgefühl nachstellen | S | siehe Rechenzeit |

## Geschütze (gegen 40 Mann Fußvolk, 90 und 150 m, M)

| Gerät | Tote je Volltreffer vorher | jetzt | höchster Wert jetzt | Ziel |
| --- | --- | --- | --- | --- |
| Blide | 2,2 | 3,6 bis 3,9 | 7 | 3 bis 5 |
| Onager | 1,4 bis 1,6 | 1,6 bis 1,8 | 4 | 1,5 bis 3 |
| Bombarde | 1,6 bis 1,7 | 1,8 bis 2,0 | 5 | 2 bis 4 |
| Kanone | 1,6 | 1,8 bis 1,9 | 5 | 2 bis 4, knapp darunter |
| Balliste (Bolzen, kein Wuchttreffer) | 0,6 je Schuss | 0,5 bis 0,6 je Schuss | – | – |

Etwa 40 % der Schüsse gehen beim ersten Einschlag daneben. Vollkugeln prallen seit 28.12. auf trockenem Boden bis zu zweimal ab (etwa 26 m und 15 m, Schaden 65 % und 40 %), nicht bei Regen oder Schnee, nicht im Wald, nicht hangauf und nicht durch Mauern (C). Gegen eine einzelne Einheit blieben die Toten je Volltreffer gleich (Kanone 1,8 bis 2,3, M); die Abpraller treffen vor allem, was dahinter steht.

## Hinterhalt

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Überraschung | wirkt | Überfall auf die Kolonne: Mut −8 bis −28, je nachdem wie viel der Kolonne in der Falle ist (C) |
| Kolonne in Marschordnung | wirkt | muss sich erst aufstellen |
| Enge zwischen den Hängen | wirkt (neu) | gleiche Regel wie überall |
| Deckung im Wald | wirkt (neu) | Geschosse in den Waldrand treffen bis 40 % seltener |

Nicht eigens gemessen. Der Test `hinterhalt_t.js` hatte drei Fehler, zwei davon waren echt und sind behoben: Reiter und Plänkler verrieten sich, bevor die Falle zuschlug (jetzt schießt auf der Lauer niemand, entdeckt wird erst unter 30 m), und der Füllstand der Falle lief nur mit dem Bild statt mit der Schlacht. Der dritte war der Rechner: Unter etwa 8 Bildern je Sekunde bricht das Spiel den Film absichtlich ab, der Test meldet das jetzt als „nicht getestet“.

## Fluss und Brücke

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Furt | wirkt | Tempo ×0,5, wer darin steht, bekommt 25 % mehr Schaden (C) |
| Tiefes Wasser | wirkt | gesperrt; neu: Fluss im Rücken nimmt den Fluchtweg (Test `kessel_t.js`) |
| Brücke im Feld | wirkt (v469) | 5 m breit, Stein oder Holz, ohne Tempoverlust, die Regel „Enge“ greift von selbst (Dichte im Kampf 0,81 bis 0,84, Test `bruecke_t.js`) |
| Ertrinken, Strömung | fehlt | nicht empfohlen, wenig sichtbar |

Nicht eigens gemessen.

## See (`seeschlacht.js`, eigene Seite, nicht gemessen)

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Wind auf Segel, Untiefen, Rammen, Entern, Feuer, Lecks | vorhanden | nur im Code gesehen, Werte nicht geprüft |
| Feuer springt mit dem Wind über | nicht geprüft | zusammen mit dem Feuer an Land ansehen |
| Messwerkzeug | fehlt | `window.SEE.rechne` gibt es, ein Messlauf wie hier wäre S |

## Burg und Stadt

Belagerung und Sturm misst der Hauptchat. **Die Nahkampf- und Mutwerte der Feldschlacht gelten dort nicht** (Schalter `WA` an den Konstanten), ebenso Kessel, Nachsetzen und Feuer. Enge, Wald, Regen, Abpraller und freie Sicht gelten auch im Sturm.
Ausnahme: stärkere Steinbrocken und Kugeln wirken auch im Sturm, wenn sie Männer am Boden treffen.

| Thema | Stand | Bemerkung |
| --- | --- | --- |
| Zinnen, Schanzkörbe | wirkt | fangen 50 bis 76 % bzw. 50 % der Geschosse ab (C) |
| Graben, Leitern | wirkt | Tempo ×0,3 bis ×0,6 im Graben (C) |
| Enge in Tor und Gasse | wirkt (neu) | gleiche Regel wie im Feld |
| Musketiere im Sturm | wirkt (neu) | Mauern und Häuser sperren ihnen die Sicht. Steht ein Weg offen und finden sie kein Ziel, geht die KI nach 300 s mit dem Bajonett hinein, statt draußen zu warten |

## Kampagne nach der Schlacht (nur gelesen, `eschEnde`, `concludeAttack` in `dev/imperium.html`)

- Mannstärke danach = Anteil aus **Rest + Geflohenen**. Alle Entkommenen kommen zurück, bei Sieger und Verlierer. Nur Gefallene fehlen.
- Weniger als 18 % der Sollstärke übrig: Die Einheit wird aufgelöst. Aufgeriebene Einheiten sind also endgültig weg.
- Rückzug kostet die eigene Seite zusätzlich 12 %.
- Siegt der Angreifer, weicht das geschlagene Heer in eine eigene Nachbarprovinz aus. Gibt es keine, ist das ganze Heer verloren.
- Einheiten bekommen 3 Erfahrung je Abschuss, höchstens 150.
- Folge der neuen Regeln: Kessel und Verfolgung lohnen sich jetzt auch auf der Karte. Bleibende Schäden darüber hinaus (Verwundete, geschwächter Mut für einige Runden) fehlen: Aufwand M.

## Balance der Feldschlacht, vorher und nachher (M, 28.12.2026)

Spiegelheere, 9 gegen 9 Einheiten, Computer gegen Computer, alle fünf Epochen. „Vorher“ ist der Stand vor diesem Umbau (60 Schlachten), „A“ nur die Balance (120), „jetzt“ mit Enge, Deckung, Sicht und Feuer (120).
Die Toten enthalten die Verfolgung; in Klammern ohne die auf der Flucht Getöteten. „A“ und „jetzt“ mit 20 m mehr Abstand je Seite, wie im Spiel.

| Wert | vorher | A | jetzt | Ziel |
| --- | --- | --- | --- | --- |
| Dauer im Mittel | 215 s | 368 s | 343 s | 360 bis 600 s, knapp darunter |
| Tote Verlierer | 54 % (37) | 42 % (25) | 42 % (26) | 25 bis 40 % |
| Tote Sieger | 30 % (23) | 27 % (17) | 26 % (17) | 10 bis 20 %, ohne Verfolgung erreicht |
| Sieger Epoche 3 | 37 % (29) | 28 % (18) | 26 % (18) | wie oben |
| Sieger Epoche 4 | 32 % (25) | 23 % (16) | 26 % (17) | wie oben |
| Mit je einem Geschütz | – | – | 393 s, 42 % / 32 % (60 Schlachten, ohne Feuer) | – |
| Schwert gegen Schwert, bis einer wankt | 65 s | 78 s | 78 s | 60 bis 90 s |
| Speer gegen Speer | 89 s | 99 s | 100 s | 60 bis 90 s, knapp darüber |
| Reiter gegen Reiter, bis einer wankt | 33 s (Median 26) | 68 s (68) | 67 s (60) | 60 bis 90 s |
| Reiter gegen Reiter, Tote Verlierer | 83 % | 54 % | 54 % | – |

Einzelne Läufe streuen stark (Tote des Siegers je Epoche etwa ±5 Punkte). Epoche 0 dauert am längsten (444 s), Epoche 4 am kürzesten (295 s).
Die eingebauten Gefechte Napoleon und Neuzeit bleiben mit etwa 2 bis 2,5 Minuten kurz: kleine Heere, viel Pulver, alter Abstand.

Was A geändert hat (C): Reiter gegen Reiter 0,12-facher Schaden, Reiter gegen Fußvolk 0,2, Fußvolk gegen Reiter 0,34, Flanke 0,22, Ansturm Reiter gegen Reiter 0,3; Pfeile, Speere, Steine und Musketenkugeln 0,7 (Geschütze unverändert);
Mutverlust in Flanke und Rücken 0,75 und 1,8 je Sekunde. Feldschlachten aus der Kampagne beginnen mit 20 m mehr Abstand je Seite, Zeitgrenze 900 statt 600 s.
Eine Fußeinheit der KI (ab vier, nicht auf „Leicht“) bleibt Reserve, bis die Linie wankt oder 130 s um sind; hat nur eine Seite die Reserve, gewann sie 58 % von 120 Schlachten (Streuung etwa ±9 Punkte), also höchstens ein kleiner Vorteil für die KI.
Behoben: Schlachten, in denen nur noch Geschütze oder zwei, drei Reiter übrig waren, liefen bis zur Zeitgrenze.

## Sturm: bleibt das Verhältnis gleich? (M)

Siege des Angreifers, alter gegen neuer Kern, gleiche Fälle.

| Fall | vorher | jetzt |
| --- | --- | --- |
| Stadt mit Ring, antike Heere, gleich stark, Verteidiger −30 %, Angreifer −30 % | 17 von 96 | 23 von 96 |
| Neuzeitliche Festung mit Musketen, gleich stark und Verteidiger −30 % | 5 von 64 | 3 von 64 |

Beides liegt in der Streuung. Bei der Festung schossen die Musketiere der Stadt früher durch Mauern und Häuser. Mit freier Sicht siegte der Angreifer dadurch 21 von 64 Mal, deshalb feuern die Geschütze der Bastionen jetzt alle 13 bis 18 statt 22 bis 30 s.
Die KI erobert eine neuzeitliche Festung also weiterhin fast nie.

**Großstadt:** Sammeln der Trupps hinter der Mauer (8 von 16, vorher 10 von 16) oder kurz vor dem Markt (13 von 32, ohne 17 von 32) brachte der angreifenden KI nichts. Beides ist wieder ausgebaut.

## Rechenzeit (M, ohne Bild, je Schritt, gleiche Gefechte, abwechselnd auf demselben Rechner)

Im Mittel +2,6 %. Offenes Feld +1 bis +3 %, Wald bei Regen −6 bis +5 %, Sturm +3 %, mit mindestens 40 brennenden Zellen +5 bis +8 %. Werkzeug: `dev/tests/rechen_mess.js`. Die Zeichenlast des Feuers (zwei zusätzliche Zeichenaufrufe) ist nicht gemessen.

## Offen

1. Bleibende Schäden in der Kampagne (macht der Hauptchat).
2. Windrichtung je Schlacht, Pfeile gegen den Wind kürzer (S).
3. Boden in drei Stufen, Brücke im Feld (M).
4. Fliehende, die durch eigene Reihen laufen, stören diese kurz (M).
5. Erledigt (v469): Leibwachen treffen im Feld mit 65 % Wirkung (`L_GEN`). 50 Gefechte je Wert: Anteil an allen Gefallenen 28 → 22 %, Tote Verlierer 45 → 37 %, Sieger 29 → 25 %, Dauer 372 → 342 s. Weniger Angriffswert (×0,78 und ×0,65) änderte nichts Messbares.
