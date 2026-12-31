# Erobern nach Epochen: vom Ort zur Provinz zum Weltreich

30\. Dez. 2026 · Idee von Moritz · Stand 31.12.: Etappen 1 bis 3 und Teile von 4 und 5 gebaut (Zweig `erobern3`), Zahlen im Backlog

## 1. Worum es geht

Heute erobert man unter Napoleon genauso Ort für Ort wie in der Antike. Das Reich wächst in jeder Epoche gleich langsam, ein Weltreich ist praktisch nicht zu erreichen.

**Ziel:** Jede Epoche fühlt sich beim Erobern anders an. Am Anfang zählt jede Stadt. Später fällt mit der Hauptstadt das Land, und die Fragen werden größer: halten, verwalten, Frieden schließen. Das Reich darf dann wirklich groß werden.

**Grundsatz:** Erobern wird schneller, Behalten wird die Aufgabe. Was für dich gilt, gilt für jeden Gegner.

## 2. Begriffe und heutiger Stand

Das Spiel nennt heute jeden einzelnen Ort „Provinz“ und die Gruppe darüber „Region“. Moritz und die Konzepte zur Belagerung sagen es anders, und so ist es verständlicher:

| Künftig | Heute im Spiel | Anzahl |
| --- | --- | --- |
| **Ort** (Stadt, Burg, Dorf mit Umland) | „Provinz“ | 560 |
| **Provinz** (hat einen Statthalter) | „Region“ | 91 |
| **Provinzhauptstadt** | gibt es nur für das eigene Reich („Hauptort“) | – |
| **Reichshauptstadt** | Hauptstadt | 1 je Reich |

Zahlen aus dem Code und den Startwelten:

- Eine Provinz hat im Mittel 6 Orte, die kleinste 1, die größte 15 (Rus). 15 Provinzen haben mehr als 8 Orte.
- Aktive Orte je Startwelt: 351, 414, 495, 519 (Völkerwanderung bis Napoleon). Das größte Reich hat dort 75, 33, 40 und 63 Orte.
- Sieg heute: 6, 12, 18, 25, 33 % der aktiven Orte je Epoche. Unter Napoleon sind das rund 170 Orte.
- Eine Epoche dauert 30 bis 45 Runden.
- Eroberte Orte haben Unruhe 3. Über der Verwaltungsgrenze (8 + 6 je Epoche + Statthalter, Rang, Recht) kostet jeder weitere Ort 2 % Steuern und Ordnung, höchstens 45 %.
- Im Frieden werden heute höchstens drei Grenzorte abgetreten.

## 3. Die Regel je Epoche

Jede Provinz hat eine feste Provinzhauptstadt. Fällt sie, entscheidet die Epoche, was mit den übrigen Orten **desselben Besitzers in dieser Provinz** geschieht.

| Epoche | Offene Orte | Ummauerte Städte | Burgen und Festungen |
| --- | --- | --- | --- |
| Antike | bleiben, verlieren aber ihren Markt: weniger Steuern, Garnison schrumpft | bleiben | bleiben |
| Völkerwanderung | ergeben sich nach 2 Runden ohne Entsatz | bleiben | bleiben |
| Mittelalter | fallen sofort mit | halten aus, ergeben sich nach 6 Runden ohne Entsatz | halten aus, müssen genommen oder ausgehungert werden |
| Frühe Neuzeit | fallen sofort mit | fallen sofort mit | halten aus, ergeben sich nach 4 Runden |
| Napoleon | fallen sofort mit | fallen sofort mit | halten aus, ergeben sich nach 2 Runden |

Alle Rundenzahlen sind Startwerte für die Messung (Abschnitt 12).

**Genauer:**

- **Offen** heißt: keine Mauer, höchstens Stufe 2, kein Heer des Besitzers im Ort.
- **Ein Heer hält den Ort.** Steht ein Feldheer des Besitzers darin, fällt er nie von selbst.
- **Gemischte Provinzen:** Orte anderer Reiche in derselben Provinz sind nicht betroffen.
- **Freie Orte** bleiben frei. Ab dem Mittelalter bieten offene freie Orte die Unterwerfung an, wenn dir Hauptstadt und Mehrheit der Provinz gehören (ein Fenster für alle zusammen).
- **Kernland:** Die Provinz mit der Reichshauptstadt fällt nie von selbst. Dort gilt in allen Epochen Ort für Ort. So endet kein Reich durch einen einzigen Schlag, auch deines nicht.
- **Napoleon:** Kein eigenes Sondergesetz. Der Durchmarsch entsteht aus kurzen Fristen der Festungen, schnellerem Marsch auf Straßen und dem Frieden auf Provinzebene (Abschnitt 6).

**Warum das Mittelalter nicht „alles auf einmal“ bekommt:** Dort ging es historisch langsam voran, weil jede Burg einzeln fallen musste. Das passt zum Burgkampf, der gerade ausgebaut wird. Burgen werden dadurch zur wichtigsten Entscheidung dieser Epoche, für Angreifer und Verteidiger.

**Welcher Ort ist Provinzhauptstadt?** Fest je Provinz und Epoche, einmal von Hand geprüft: der historisch bedeutendste Ort (Mailand in Norditalien, Paris in Nordgallien). Die Namen je Epoche sind schon vorhanden.

**Zu große Provinzen:** Die 15 Provinzen mit mehr als 8 Orten werden geteilt (Rus, Britannien, Nordgallien …), sonst fallen bis zu 14 Orte mit einer Stadt. Danach gibt es rund 105 Provinzen mit 3 bis 8 Orten.

**Offen (31.12., Abweichung in Etappe 1): Das Teilen ist nicht umgesetzt.** Die Messung (`messung_erobern_basis.md`) zeigt, dass die Mitfall-Regel damit noch weniger bringen würde, und die Boni der Regionen würden sich ändern. Entscheiden nach dem Hebel-Papier (`erobern_hebel.md`). Im laufenden Spiel sind es 77 Provinzen mit 519 Orten, nicht 91 und 560.

## 4. Halten: besetzt, dann eingegliedert

Mitgefallenes Land ist zuerst nur **besetzt**.

| | Besetzt | Eingegliedert |
| --- | --- | --- |
| Steuern | 40 % | 100 % |
| Ausheben | nicht möglich | ja |
| Unruhe | erhöht, Aufstand möglich | normal |
| Zählt für den Sieg | nein | ja |

- **Eingliedern** dauert als Startwert 6 Runden je Provinz. Schneller mit Statthalter, gleicher Kultur oder gleichem Glauben und einem Heer in der Provinz. Langsamer nach einer Plünderung.
- **Begrenzt:** Gleichzeitig lassen sich nur so viele Provinzen eingliedern, wie die Verwaltung trägt (Startwert: 1 und je zwei Statthalter eine weitere). Das ist die eigentliche Bremse: Man kann weit vorstoßen, aber nicht alles zugleich verdauen.
- **Befreiung:** Holt der alte Besitzer die Hauptstadt zurück, solange die Provinz besetzt ist, kehrt alles sofort und ohne Strafe zu ihm zurück. Gegenangriffe lohnen sich.
- **Eine Entscheidung je Provinz:** Besetzen, Plündern oder Härteres wird einmal für die Provinz gewählt, nicht für jeden Ort. Sonst kämen sechs Fenster hintereinander.
- Kein neues Dauer-Verwalten: Eingliedern läuft von selbst, du legst nur die Reihenfolge fest.

## 5. Verlieren

Dieselbe Regel trifft dich. Damit es fair bleibt:

- **Vorwarnung:** Eine Belagerung der Provinzhauptstadt dauert mindestens die heutige Mindestzeit. Sie erscheint sofort in der Liste der offenen Dinge und als Marke auf der Karte, mit dem, was auf dem Spiel steht („Mit Mediolanum fallen 4 Orte“).
- **Frist:** Deine Festungen halten aus wie in der Tabelle. Die Runden bis zur Übergabe stehen am Ort.
- **Kernland geschützt** (Abschnitt 3).
- **Verteidigen lohnt:** Mauern und Burgen in den richtigen Orten bestimmen, wie viel bei einem Durchbruch verloren geht. Die Grenzmark aus dem Spätspiel bleibt.

## 6. Krieg und Frieden

- **Kriegsziel:** Beim Angriff wählst du eine Provinz als Ziel. Der Gegner weiß, worum es geht, und andere Reiche auch.
- **Frieden auf Provinzebene:** Abgetreten werden ganze Provinzen statt einzelner Grenzorte. Startwert: das Kriegsziel, wenn du seine Hauptstadt hältst, und höchstens eine weitere Provinz nach einem klaren Sieg.
- **Napoleon, gemäßigt:** Wer eine große Feldschlacht gewinnt und die Reichshauptstadt des Gegners besetzt, bekommt ein Friedensangebot. Er kann es annehmen oder weiterkämpfen. Kein erzwungener Friede, keine Abtretung über zwei Provinzen hinaus.
- **Besetztes Land ohne Vertrag** bleibt unruhig. Erst der Friede macht es sicher. So enden Kriege durch Verträge und nicht erst, wenn der letzte Ort gefallen ist.

## 7. Gegengewichte gegen Davonlaufen

Vieles gibt es schon, es muss nur auf Provinzen umgestellt werden:

1. **Verwaltungsgrenze** zählt Provinzen statt Orte, besetzte halb. Werte werden neu gemessen.
2. **Koalitionen, Groll, aufsteigende Rivalen** (Spätspiel Paket 1) reagieren auf Provinzen je 10 Runden statt auf Orte.
3. **Statthalter und ihre Revolten** (Paket 2): Eine große Provinz in einer Hand ist mächtiger und gefährlicher.
4. **Völkermosaik:** Fremde Kultur verlängert das Eingliedern.
5. **Nachschub:** Wer tief vorstößt und eine Festung im Rücken lässt, verliert dort jede Runde Männer (Ausfallpforte, künftig Ausfall).

## 8. Gegner (KI)

Vorsichtig und hinter einem Schalter, jede Änderung mit Messlauf:

- Angriffsziele sind Provinzhauptstädte, wenn die Regel gilt. Nebenorte nur, um Entsatz zu verhindern.
- Die KI hält ein Heer oder eine starke Garnison in bedrohten Hauptstädten und baut Burgen an der Grenze.
- Sie versucht Befreiungen, solange Land nur besetzt ist.
- Sie gliedert ein, bevor sie weiterzieht, wenn ihre Verwaltung voll ist.
- Sie nimmt und bietet Frieden auf Provinzebene.

## 9. Karte

- **Provinzgrenzen** werden ab der Völkerwanderung die kräftigen Linien, Ortsgrenzen treten zurück. In der Antike umgekehrt.
- **Provinzhauptstadt** bekommt ein eigenes Zeichen am Stadtschild. Die Reichshauptstadt bleibt deutlich größer.
- **Besetzt** ist schraffiert: Farbe des Besatzers über der Farbe des alten Herrn.
- **Aushaltende Festungen** tragen eine kleine Fahne mit den Runden bis zur Übergabe.
- **Vorschau:** Wählst du ein Heer und tippst auf eine Provinzhauptstadt, leuchtet auf, was mitfällt und was aushält. Ein Satz dazu: „Mit Mediolanum fallen 4 Orte. Zwei Burgen halten aus.“
- **Aus der Ferne** zeigt die Karte Provinznamen, aus der Nähe Orte.
- **Epochenwechsel:** Der vorhandene Moment zeigt die neue Regel in einem Bild und einem Satz („Das Land folgt nun seiner Hauptstadt“).

## 10. Menüs

| Wo | Was sich ändert |
| --- | --- |
| Angriff und Belagerung | Vorschau: was fällt mit, was hält aus |
| Eroberung | ein Fenster je Provinz statt je Ort |
| Reich | Seite je Provinz: Hauptstadt, Orte, Statthalter, Stand der Eingliederung, Reihenfolge wählen. Passt zu Etappe 3 des UI-Konzepts („Region mit Statthalter und Land“) |
| Offene Dinge | „Provinz besetzt: eingliedern“, „Hauptstadt belagert“, „Festung ergibt sich in 2 Runden“ |
| Diplomatie | Friedensverhandlung mit Provinzen als Karten, Kriegsziel sichtbar |
| Sieg und Ziele | Fortschritt in Provinzen |
| Startmenü und Reichswahl | Größe in Provinzen und Orten |
| Hinweise | abschaltbar, einmal je neuer Regel |
| Alle Texte | „Provinz“ und „Ort“ einheitlich (Abschnitt 2) |

## 11. Nebenorte, Burgen und Wirtschaft

- **Nebenorte bleiben wertvoll,** nur anders: Sie liefern Getreide, Erz, Holz und Männer, die Hauptstadt veredelt und verkauft. Das steht schon im Baukonzept („Geld verlagern, nicht vermehren“) und wird damit zur Voraussetzung.
- **Überfälle:** Nebenorte plündern oder besetzen schwächt die Hauptstadt (kürzere Belagerung). So bleibt der kleine Krieg in jeder Epoche sinnvoll.
- **Burgen** sind ab dem Mittelalter der Grund, warum eine Provinz nicht ganz fällt. Ein Ort lässt sich wie heute gezielt zur Burg ausbauen.
- **Große Festungen** nur in Provinzhauptstädten (steht schon im Backlog).

## 12. Sieg, Weltreich und Spiellänge

- **Sieg je Epoche** wird in eingegliederten Provinzen gemessen. Die Prozentwerte werden nach der Messung neu gesetzt.
- **Weltreich:** freiwilliges Ziel nach dem normalen Sieg, eigenes Ende. Vorschlag: 60 % aller Provinzen eingegliedert und auf jedem Kontinent vertreten.
- **Spiellänge:** Die Epochen bleiben 30 bis 45 Runden lang. Die Runden selbst sollen ab dem Mittelalter nicht länger dauern als heute, eher kürzer, weil weniger einzelne Eroberungen anfallen.

## 13. Balancing: erst messen, dann einschalten

Die Regel bekommt einen Schalter. Gemessen wird mit ganzen Partien ohne Bild, alle Reiche vom Computer geführt (`partie_lauf.js`), je Startepoche 20 Partien, heutige Regel gegen neue.

| Messgröße | Ziel (Vorschlag) |
| --- | --- |
| Größtes Reich am Ende der Epoche | wächst je Epoche, aber höchstens 35 % der Welt vor Napoleon |
| Partien, in denen ein Reich vor Napoleon über 50 % kommt | unter 10 % |
| Lebende Reiche am Ende jeder Epoche | mindestens zwei Drittel des heutigen Werts |
| Eroberte Orte je 10 Runden, größtes Reich | Antike wie heute, Napoleon etwa dreimal so viel |
| Anteil besetzter Provinzen, die befreit werden | 15 bis 35 % |
| Dauer einer Runde | nicht länger als heute |

Stellschrauben: Fristen aus Abschnitt 3, Dauer und Zahl gleichzeitiger Eingliederungen, Steuern besetzter Provinzen, Verwaltungsgrenze, Schwelle der Koalition.

Danach spielst du je eine Epoche auf dem iPad. Erst dann wird die Regel für alle eingeschaltet. Zahlen in diesem Papier sind Startwerte, gemessen ist noch nichts.

## 14. Was sonst mitziehen muss

- **Startwelten** (vorbereitete Welten ab Völkerwanderung) werden mit der neuen Regel neu gerechnet, sonst passen die Reichsgrößen nicht.
- **37 Geschichten:** Regel dort zunächst aus. Später einzeln prüfen, welche sie vertragen.
- **Mehrspieler:** zunächst aus.
- **Alte Spielstände:** Die Regel gilt nur in neuen Partien. Alte laufen unverändert weiter.
- **Erfolge, Chronik, Meldungen, Sprecher:** neue Sätze für „Provinz gefallen“, „befreit“, „eingegliedert“.
- **Tests:** eigener Test für jede Zeile der Tabelle in Abschnitt 3, dazu Befreiung, Kernland, gemischte Provinz, Frieden.
- **Abhängig von:** UI-Etappe 3 (Seite je Provinz), Baukonzept Schritt 2 (Hauptstadt wirtschaftlich wichtiger), Burgkampf, Feldlager und Ausfall.

## 15. Umsetzung in Etappen

Jede Etappe ist für sich veröffentlichbar. Bis Etappe 4 ändert sich an den Regeln nichts.

| Etappe | Inhalt | Risiko |
| --- | --- | --- |
| 0 | Messbasis: 20 Partien je Epoche mit heutiger Regel | keins |
| 1 | Daten: Provinzhauptstädte (`provinzhauptstaedte.md`), Begriffe „Provinz“ und „Ort“; Teilen großer Provinzen offen | mittel: viele Texte |
| 2 | Karte: Provinzgrenzen, Hauptstadtzeichen, Vorschau (nur Anzeige) | gering |
| 3 | Regel hinter Schalter: Mitfallen, besetzt und eingliedern, ein Eroberungsfenster je Provinz | hoch |
| 4 | KI, Messläufe, Stellschrauben; dein Test auf dem iPad; einschalten | hoch |
| 5 | Kriegsziel und Frieden auf Provinzebene, Koalition und Verwaltung umstellen | mittel |
| 6 | Sieg in Provinzen, Weltreich, Startwelten neu, Geschichten prüfen | mittel |

## 16. Risiken

- **Davonlaufen** eines Reichs: dagegen Abschnitte 4, 7 und 13.
- **Plötzlicher großer Verlust** frustriert: dagegen Vorwarnung, Fristen, Kernland, Befreiung.
- **Zu viel Verwaltung:** Eingliedern läuft von selbst, eine Entscheidung je Provinz.
- **KI versteht die Regel nicht** und verliert Provinzen kampflos: deshalb Etappe 4 vor dem Einschalten.
- **Antike fühlt sich danach zäh an:** Sie bleibt, wie sie ist. Der Kontrast ist gewollt, wird aber im Test beobachtet.

## 17. Entscheidungen für Moritz

**Angenommen am 30.12. („Klingt gut“), alle fünf wie empfohlen.**

1. **Begriffe:** Orte heißen künftig „Ort“, Regionen „Provinz“. Empfehlung: ja.
2. **Stufen wie in Abschnitt 3** statt eines harten Schnitts ab dem Mittelalter. Empfehlung: Stufen.
3. **Kernland geschützt.** Empfehlung: ja.
4. **Große Provinzen teilen** (rund 105 statt 91). Empfehlung: ja.
5. **Weltreich als freiwilliges Ziel nach dem Sieg.** Empfehlung: ja.

## 18. Was sich nicht ändert

Rundenablauf, Schlachten, Bauen, Forschung, Hof, Antike als Ganzes. Kein Autoberater, kein geführter Einstieg, kein zusätzliches Micromanagement.
