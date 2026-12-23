# Konzept Mechanik (23.12.2026) – Vorlage für Moritz, noch nicht umgesetzt
Grundlage: Messung und Befunde in `gesamtbild.md`. Gilt für das freie Spiel, nicht für Kampagnen.

## Leitsatz
Das Reich ist die Hauptfigur, die Epochen sind seine Lebensalter. Jede Epoche stellt eine andere Frage, und die Antwort bleibt in der nächsten sichtbar.
Prüfstein für jede Änderung: Entscheidet der Spieler etwas, das er ohne Zahlenvergleich versteht, das jemand anderem wehtut und das man später auf der Karte sieht?

## 1. Eine Frage je Epoche
Bisher ändert `EP_FOCUS` nur Wahrscheinlichkeiten. Neu: je Epoche eine Regel, die nur dort gilt, und ein Erbe.

| Epoche | Frage | Eigene Regel | Erbe |
|---|---|---|---|
| Antike | Bürger oder Beute? | Unterworfene plündern (Gold sofort, Groll) oder zu Bundesgenossen machen (stellen Truppen, keine Steuern) | Bundesgenossen werden Kernland, Geplünderte bleiben Unruheherd |
| Völkerwanderung | Wen lässt du herein? | Wandernde Völker stehen als Züge auf der Karte: ansiedeln, durchlassen, abwehren | Angesiedelte Völker prägen Einheiten und Glauben der Provinz |
| Mittelalter | Wem gibst du Land? | Lehen statt Statthalter: Lehnsmann hält Provinz und Heer, kommt auf Ruf oder bleibt aus | Starke Häuser werden Stände oder Rivalen |
| Frühe Neuzeit | Krone oder Stände? | Stehendes Heer kostet Geld, das nur die Stände bewilligen; sie verlangen Rechte, Glauben oder Handel | Bewilligte Rechte werden zu Verfassung oder Revolutionsgrund |
| Napoleon | Untertanen oder Nation? | Große Koalitionen gegen den Stärksten, Massenaushebung, Völker wollen Staaten | Friedensordnung als Schlussbild |

Erweitert Vorhandenes: Völkermosaik, Föderaten, Statthalter, Stände, Koalition.

## 2. Bauen: Ort vor Liste
- Die Stadtrolle ist die einzige Bauentscheidung im Alltag, Einzelbau bleibt unter „Mehr“.
- Jede Stadt erhält zwei bis drei Orte im Umland, die man auf der Karte sieht (Furt, Erzberg, Hafenbucht, heiliger Hain). Der Ort bestimmt, was die Rolle hier besonders kann.
- Rollen brauchen einander: Kornkammer ernährt Heerlager, Bergstadt beliefert Waffenhof. Fällt die Kornkammer, hungert das Heer zwei Provinzen weiter. Der Wagenzug auf der Karte zeigt es, und der Feind kann ihn abfangen.
- KI wählt Rollen (heute 0). Vorsichtig, mit Messung vorher und nachher.

## 3. Diplomatie: ein Verhandlungstisch
Statt rund 20 Einzelknöpfen ein Tisch: links was ich gebe, rechts was ich will (Gold, Provinz, Geisel, Heirat, Handel, Durchmarsch, Kriegshilfe, Frieden).
- Gegenüber sitzt der Herrscher mit Miene und einem Satz. Keine Vorschau der Antwort. Er macht Gegenangebote.
- Man erfährt, was er fürchtet und will, durch Gesandte, Heirat und Geheimaufträge. Wissen ist Verhandlungsmacht.
- Wort halten zählt: gebrochene Verträge merken sich alle Nachbarn eine Generation lang.
- Frieden wird verhandelt. Der Verlierer wird Vasall, zahlt, tritt ab oder stellt Geiseln. Dadurch entstehen Vasallen (heute höchstens drei weltweit).
- Beziehungen sinken nicht mehr von allein ins Minus: Grenzstreit nur bei echtem Anlass.

## 4. Spätspiel mit Gegendruck
- Größe kostet: Wer groß ist, bekommt größere Fragen, keine höheren Prozentwerte. Koalition, Erbteilung, Hauptstadt zu weit weg, Provinz mit eigenem Heer.
- Gold hat Ziele: Weltwunder in Bauabschnitten, Feldzüge, Hofhaltung, Bestechung am Verhandlungstisch.
- Forschung endet nicht: nach dem letzten Fach laufen Akademien, die einzelne Einheiten, Städte oder Künste verfeinern.

## 5. Siegwege als Vermächtnis
„Gold horten“ entfällt. Statt eines Schwellenwerts am Ende sammelt jede Epoche ein Kapitel: Eroberer, Gesetzgeber, Handelsherr, Erbauer oder Hüter des Glaubens, je nachdem was man wirklich getan hat. Fünf Kapitel ergeben die Chronik des Reichs und das Ende. Herrschaft bleibt als sofortiger Sieg.

## 6. Verkettung statt Nebeneinander
Heirat bringt Anspruch → Anspruch bringt Krieg → Feldherr wird berühmt → Haus wird mächtig → Lehen oder Verschwörung. Je Runde höchstens eine solche Kette in den Vordergrund, mit Bild.

## 7. Aufräumen
Geschichtliche Brüche der Startwelten (Hauptstadt Theben für Russland, Persien in Griechenland, „Renaissance“ 1792, „Marco“ in Frankreich), veraltete Einheiten in späten Epochen, Emojis als Warenzeichen.

## Reihenfolge und Messung
1. Aufräumen (7) und Verhandlungstisch (3) · 2. Frieden, Vasallen, Beziehungen · 3. Epochenregeln, zuerst Antike und Mittelalter · 4. Orte und Versorgung (2) · 5. Spätspiel und Vermächtnis (4, 5) · 6. Ketten (6)
Nach jedem Schritt `partie_epochen.js` gegen die Tabelle in `gesamtbild.md`: Unruhe im Spätspiel über 0, Median Gold unter 2000, Vasallen über 10, Beziehung im Schnitt um 0.
Alte Spielstände bleiben ladbar; neue Regeln greifen dort ab der nächsten Epoche.

## Entscheidungen für Moritz
A. Verhandlungstisch ohne Vorschau der Antwort (Vorschlag: ja, dafür Miene und Gegenangebot).
B. Goldsieg streichen (Vorschlag: ja).
C. Einzelbau verstecken oder ganz entfernen (Vorschlag: verstecken).
