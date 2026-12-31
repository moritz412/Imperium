# Befund Wirtschaft: Kann der Spieler Unruhe senken und Bedarf decken?

Stand 31.12.2026 · Zweig `wirtschaft` (auf v521) · Werkzeug `dev/tests/wirt_mess.js`, Auswertung `wirt_ausw.js`

**Kurz:** Ja, wer sich kümmert, hat Unruhe in wenigen Runden im Griff und verdient deutlich mehr als bei Nichtstun. Drei Stellen waren aussichtslos: Adel, den es in einer Stadt noch gar nicht zu versorgen gibt; Werkzeug und Pulver ohne Erz, Umland oder Händler; und ein Rat auf der Stadtseite, der oft nicht half. Alle drei sind geändert.

## Wie gemessen

120 Partien vorher, 120 nachher: je Epoche vier Völker, zwei Saaten, drei Spielweisen, 45 Runden. Rom ist in jeder Epoche dabei (ab dem Hochmittelalter als Kirchenstaat).

- **kümmern:** reagiert auf Unruhe und Bedarf, heiratet und sorgt für einen Erben · **Geld:** baut nur Markt, Handwerk, Handelsland · **wenig:** forscht nur
- In Runde 12 und 24 werden je zwei Nachbarorte erobert. Je Partie wird an den unruhigsten Orten jedes Gegenmittel einzeln gegen „nichts tun“ über 8 Runden gerechnet.

**Grenzen:** Der Spieler ist nachgestellt. Die anderen Reiche greifen ihn nicht an (jede Runde Frieden), Ereignisfenster sind aus, Truppen stehen beim Verlegen sofort am Ziel. Kriegsmüdigkeit und Blockade sind deshalb nicht gemessen. Partien mit gleicher Saat laufen nicht gleich ab. Gerechnet im Browser ohne Grafikkarte, nicht auf dem iPad.

## Antworten

**1. Unzufriedenheit binnen 5 Runden senken: ja.** 92 % der Orte unter 0 hatten nach 5 Runden mindestens ein bezahlbares Einzelmittel mit +1,5 oder mehr. Mit mehreren Mitteln zusammen waren 24 von 25 wieder bei 0 oder darüber, ohne Zutun 12.

| Mittel (Orte unter 0) | Gold, Mitte | nach 1 / 3 / 5 / 8 Runden | |
| --- | --- | --- | --- |
| Fest | 53 | +2,3 / +2,3 / +0,3 / +0,6 | sofort, hält 4 Runden |
| Heer in die Stadt verlegen | 0 | +2,1 / +2,1 / +2,2 / +2,9 | solange es bleibt |
| Viertel Geist, Tempel | 40 | +0,3 / +2,1 / +2,0 / +2,7 | auf Dauer |
| Steuern senken | 0, kostet rund 85 je Runde | +1,6 / +1,6 / +1,9 / +2,4 | ganzes Reich |
| Umland zu Tempelland | 470 | +1,0 / +1,4 / +2,0 / +2,8 | bei 44 % möglich |
| Fremden Glauben dulden | 0 | +1,1 / +1,1 / +1,3 / +1,6 | |
| Statthalter | 100 | +0,8 / +0,9 / +1,2 / +1,3 | dazu mehr Verwaltung |
| Markt Stufe I | 105 | 0 / −0,1 / 0 / +0,4 | beruhigt erst ab II als Volksmarkt |

**2. Bedarf decken, ohne pleitezugehen: ja, mit Lücken bei Großstädten.** Kümmern deckt 86 bis 95 % des Warenbedarfs und endet mit gefüllter Kasse. Nahrung ist nie knapp. Knapp bleiben Schmuck, Bücher, Kolonial- und Fernwaren. Der Adel ist trotzdem zufrieden, sobald die Hälfte da ist.

**3. Kümmern lohnt sich.** Steuern über die Partie gegen „wenig“: ×2,0 / 2,0 / 1,6 / 1,4 / 1,2 (Antike bis Napoleon). Gegen „Geld“ kostet es in der Antike 12 % Steuern, bringt in der Völkerwanderung 28 % mehr und ist später etwa gleich (±3 %). Dafür gab es beim Kümmern keinen Aufstand, bei „Geld“ in den ersten beiden Epochen 0,8 bis 1,1 je Partie.

**4. Wo egal?** Ab dem Hochmittelalter liegt die Ordnung auch bei „Geld“ und „wenig“ selten unter 0 (1 bis 4 % der Orte), Aufstände gibt es kaum.

**5. Hauptorte, Nebenorte, Völker ohne Viertel.** Unruhe lässt sich überall senken: +1,5 nach 5 Runden bei 97 % der Provinzhauptstädte, 100 % der weiteren Hauptorte, 91 % der Nebenorte. In Hauptorten wirkt Geist (+2,3 bis +2,5), in Nebenorten eher das Umland (+2,5) als ein einzelnes Haus (+1,0). Jedes geführte Volk hat heute Viertel; ohne sind nur die Computerreiche: Ordnung 4,7 bis 8,8, unter 0 bei 1 bis 9 % der Orte.

## Was geändert ist

| Loch | Ursache | Änderung |
| --- | --- | --- |
| Gut versorgte Stadt: „Adel unzufrieden“, Ordnung −2, Ausheben teurer, ohne Abhilfe | Ab 90 % Versorgung wuchs der Adel über die Schwelle, hat vor der Großstadt aber keine Ansprüche. Das zählte als 0 % versorgt | Der Adel zählt erst ab der Großstadt. Nur beim Spieler |
| Werkzeug (Güter II) und Schießpulver (Fußvolk II): in 45 bis 55 % der Mangelfälle in Antike, Hochmittelalter und Napoleon kein Weg | kein Erz, kein Umland, kein Händler | Eine andere eigene Stadt mit Handwerk „Waffen“ ab II beliefert das Reich |
| Kolonialwaren für den Fernhandel, etwa Japan um 1800 | ebenso | Es genügt ein Handelspartner übers Meer |
| Satz der Stadtseite nannte oft Unmögliches („Statthalter einsetzen“, obwohl einer da ist) oder nur die Folge | feste Texte je Grund | nennt ein Mittel, das hier jetzt geht und bezahlbar ist, bei Ereignissen die Dauer. Antippen führt hin, ✕ zurück. Getan wird nichts von selbst |

Gold, Preise und Wirkungen der Gebäude sind unverändert.

## Vorher und nachher

| Kümmern | Antike | Völkerw. | Hochmittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Adel unzufrieden in Städten | 60 → 0 % | 60 → 0 % | 62 → 0 % | 86 → 0 % | 81 → 0 % |
| Adel unzufrieden in Großstädten | 91 → 55 % * | 43 → 17 % | 16 → 3 % | 9 → 1 % | 16 → 10 % |
| Ordnung der Provinzhauptstädte | 8,6 → 8,7 | 8,3 → 8,8 | 11,7 → 12,2 | 9,1 → 10,4 | 9,9 → 10,7 |
| Güter II nur halb wirksam | 35 → 31 % | 10 → 6 % | 13 → 7 % | 6 → unter 5 % | beide unter 5 % |
| Fußvolk II nur halb wirksam | unter 5 % | unter 5 % | unter 5 % | unter 5 % | 56 → 6 % |
| Steuern gesamt (8 Partien) | −3,5 % | +1,6 % | +0,5 % | +2,0 % | +0,7 % |
| Netto gesamt | −4,9 % | +2,2 % | +1,4 % | −0,2 % | −1,0 % |

\* nur 22 und 11 Ortsrunden, nicht belastbar. Einzelne Partien schwanken beim Netto um −25 bis +64 %, die Summen sind also grob.

| Satz bei Unruhe | vorher (36 Orte) | nachher (33 Orte) |
| --- | --- | --- |
| erstgenanntes Mittel ist dort möglich | 75 % | 97 % |
| es bringt mindestens +1,5 | 50 % | 67 % |
| führt zur passenden Seite | nein | immer |

**Computerreiche** (`erobern_mess.js`, je 5 Partien, Mittel und Streuung): größtes Reich in der Antike 17,0 ± 1,3 → 18,0 ± 2,8 Orte, im Hochmittelalter 46,8 ± 4,5 → 42,2 ± 3,9; Reiche am Ende 32,0 → 33,2 und 55,4 → 56,6. Die neuen Regeln gelten nur für den Spieler. Auch derselbe Stand weicht bei gleicher Saat nach etwa 15 Runden von sich selbst ab, die Unterschiede sind also Zufall des Messwerkzeugs.

## Offen

- **Geschlossene Reiche:** Wer weder Umland noch Seehandel hat, muss für Kolonialwaren erst Beziehungen aufbauen. In Japan blieb der Adel in rund der Hälfte der Großstadt-Runden unzufrieden.
- **Wer nur einen Hauptort hat,** kann keine zweite Waffenstadt gründen. Dort bleiben Handel und Eroberung.
- **Computerreiche und Geschichten:** Der Fehler beim Adel gilt bei der KI weiter; ihn zu beheben würde ihren Verlauf ändern.
- **Spätere Epochen sind ruhig** (Antwort 4). Ob Vernachlässigung dort mehr kosten soll, entscheidet Moritz.
