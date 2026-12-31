# Regeln: Vier Viertel und Provinzhauptstadt (Schritt 2, Probe für Rom)

Stand 27.12.2026 · Code: `dev/imperium.html`, Block „Viertel 2“ (v446) · Schalter `VQ_SCHALTER`, steht auf **AN** · Ergänzung „Über fünf Epochen“ siehe unten

Grundlage: `konzept_gesamt_bau.md` und `konzept_stadt_belagerung.md` („Wo wird überhaupt belagert“, „Die Hauptstadt ist das Herz der Wirtschaft“).
Alle Zahlen sind Startwerte. Was gemessen ist, steht unter „Messung“. Das echte iPad ist nicht getestet.

## Geltung

| Schalter | Wer | Was gilt |
| --- | --- | --- |
| AUS | alle | wie bisher: Viertel v341 (Herz, Höhe, Wasser, Vorstadt), Verbindungen, alte Mauerregeln |
| AN | Spieler Rom im freien Spiel | vier Viertel, Provinzhauptstadt, Hauptstadt-Anteil, große Mauer nur in der Hauptstadt |
| AN | alle anderen Völker, KI, Geschichten, Mehrspieler | wie bisher |

Die KI baut keine Viertel und wurde nicht verändert.

## Begriffe

| Konzept | Code |
| --- | --- |
| Provinz | Region (`REG[reg].provs`) |
| Ort | Provinz (`S.prov[pi]`) |
| Provinzhauptstadt | ein Hauptort je Region: `vqHaupt(reg)` |
| Nebenorte | alle anderen eigenen Orte der Region (weitere Hauptorte und das Umland) |

Viertel gibt es wie bisher nur in Hauptorten (`vtAn`). Das Umland wird weiter mit einem Auftrag je Region gebaut, die Festung bleibt ein eigener Auftrag.

## Entscheidung: vorhandene Maschinerie weiterverwenden

Kein zweites System. Die neue Tabelle `VQ` läuft über dieselben Merker und Abläufe wie v341:

- `P.vo[viertel] = {w: Richtung, s: Stufe, e: Epoche, m: Mangelrunden}`, laufender Bau in `P.vb`
- `vtStart`, `vtAb`, `vtRunde` unverändert im Ablauf; `vtVon`, `vtSchritt`, `vtSum`, `vtRolle`, `vtBeiname`, `sttFuer`, `vtKarte`, `vtLeiste`, `vtAuf` verzweigen bei Schalter AN auf `vq…`
- darunter stehen weiter die bekannten Gebäude in `P.b`. Deren Wirkung, Karte und KI-Bewertung bleiben gleich
- die eigene Wirkung der Viertel hängt an den Haken, die schon die Verbindungen nutzten (Einnahmen, Ordnung, Garnison, Aushebung, Forschung)

Grund: Bau, Abbruch, Erneuern nach Epochenwechsel, Verlust, Protokoll und Speichern sind dort schon gelöst und geprüft.

## Die vier Viertel

Stufe I hat noch keine Richtung. Mit dem Schritt auf Stufe II wählst du eine von zwei Richtungen. Stufe III gibt es nur in der Provinzhauptstadt.

### Gebäude je Stufe (I / II / III)

| Viertel | Richtung | Gebäude und ihre Stufen |
| --- | --- | --- |
| **Markt** | ohne (I) | Markt 1 · Straßenstation 1 |
| | Fernhandel | Markt 1/2/3 · Straßenstation 1/2/2 · Lagerhaus –/1/2 · an der Küste Handelskontor –/1/2, sonst Zunfthaus (Hochmittelalter) oder Bank (ab Neuzeit) |
| | Volksmarkt | Markt 1/2/3 · Straßenstation 1/1/2 · Wirtshaus –/1/2 · Festplatz –/1/2 |
| **Handwerk** | ohne (I) | der Betrieb, der am besten zum Boden passt, 1 |
| | Güter | dieser Betrieb 1/2/3 · zwei aus Weberei, Töpferei, Tischlerei, Brauerei, Werkzeugschmiede –/1/2 |
| | Waffen | dieser Betrieb 1/2/3 · Schmelze –/1/2 · Waffenschmiede –/1/2 (ab Hochmittelalter auch Geschützgießerei) |
| **Heer** | ohne (I) | Kaserne 1 |
| | Fußvolk | Kaserne 1/2/3 · Zeughaus –/1/2 |
| | Reiter und Schützen | Kaserne 1/1/2 · Stallungen –/2/3 · Schießplatz –/1/2 |
| **Geist** | ohne (I) | Tempel 1 |
| | Glaube | Tempel 1/2/3 · Theater –/1/2 (Antike), ab Frühmittelalter Kloster –/1/2 |
| | Wissen | Tempel 1/1/1 · Bibliothek –/2/3 · Schreibstube –/1/2, ab Neuzeit Druckerei |

Was an einem Ort nicht geht (falscher Boden, fehlende Forschung, zu kleine Siedlung), wird ausgelassen. Nur das erste Gebäude der Zeile ist Pflicht. Nachgeholt wird mit der nächsten Stufe. Ist die gesperrt (Ortsgröße, Stufe III), bietet das Viertel „Nachholen“ auf der erreichten Stufe an.
In trockenen Gegenden steht statt der Straßenstation die Karawanserei. Der Markt baut seine Straße selbst mit, weil in Hauptorten keine Einzelgebäude mehr gebaut werden.
Die Namen der Viertel wechseln mit der Epoche (Forum, Marktplatz, Handelsplatz …).

### Braucht, bringt, belastet

Die Spalte „braucht“ gilt so für die Antike. Danach wandert der Bedarf, siehe „Über fünf Epochen“.

„Bringt“ ist der eigene Vorteil des Viertels, zusätzlich zu den Gebäuden darunter. Er zählt je Stufe und wird mit der Kraft malgenommen. „Belastet“ zählt je Stufe und immer.

| Viertel | braucht | bringt je Stufe | belastet je Stufe |
| --- | --- | --- | --- |
| **Markt** | Straße oder Hafen | +1,5 Gold; in der Hauptstadt kommt der Anteil der Nebenorte besser an | Ordnung −0,15 (mehr Bürger, höhere Ansprüche) |
| · Fernhandel | dazu: ein Handelspartner, keine Blockade | dazu +2 Gold und Steuern des Ortes +3 % | |
| · Volksmarkt | dazu: Nahrung zu 75 % gedeckt | dazu Ordnung +0,5 und Steuern +2 % | |
| **Handwerk** | Rohstoffe (Holz, Erz, Wolle, Stein, Salz, Edelmetall) aus der Region oder mindestens 2 im Lager; ab II Werkzeug | Steuern +2 % | −0,5 Gold; die Betriebe verbrauchen Holz und Erz |
| · Güter | | dazu Steuern +3 %, Ordnung +0,25 | |
| · Waffen | | dazu Ausheben 6 % billiger, Garnison +8 % | |
| **Heer** | Nahrung zu 50 % gedeckt; ab II Waffen (Fußvolk) oder Pferde (Reiter) | Garnison +10 % | −1 Gold (Sold) |
| · Fußvolk | | dazu Garnison +12 %, Ausheben 4 % billiger | |
| · Reiter und Schützen | | dazu Ausheben 8 % billiger | |
| **Geist** | I nichts; ab II Schreibstoff; III Luxuswaren | Ordnung +0,4 | −1 Gold (Unterhalt) |
| · Glaube | | dazu Ordnung +0,5 | |
| · Wissen | | dazu Forschung +1,5 | dazu Ordnung −0,2 (gebildete Bürger verlangen mehr) |

Gold-Beträge gelten in der Antike und steigen mit der Epoche (wie alle festen Erträge, `EPOCH_INC`).

Abweichung vom Konzept: Geist braucht erst ab Stufe II Schreibstoff und Heer erst ab Stufe II Waffen oder Pferde. Sonst hätte Rom in Runde 1 schon zwei Viertel im Mangel.

**Zwei Wege aus jedem Mangel.** Neben dem Herstellen oder Einhandeln erfüllt auch das passende Umland die Voraussetzung:

| Umland | deckt |
| --- | --- |
| Handelsland | Straße oder Hafen |
| Kornland | Nahrung |
| Bergland / Handwerksland | Rohstoffe |
| Grenzland | Waffen |
| Tempelland / Klosterland | Schreibstoff |

Gutes Weideland am Ort deckt Pferde.

Seit 31.12.: Eine andere eigene Stadt mit Handwerk „Waffen“ ab Stufe II deckt Werkzeug, Waffen und Schießpulver im ganzen Reich (nicht den eigenen Bedarf, nicht während einer Belagerung). Kolonialwaren deckt auch ein Handelspartner, zu dem der Weg übers Meer führt. Grund: Ohne Umland, Erz oder Händler gab es sonst keinen Weg (`befund_wirtschaft.md`).

### Kraft und Mangel

| Lage | Kraft |
| --- | --- |
| alles da | 1 |
| 1. Runde Mangel | 1, Meldung mit dem, was fehlt |
| ab 3. Runde Mangel | 0,5, Meldung |
| wieder versorgt | sofort 1, Meldung |
| Viertel wird umgewidmet | 0 |
| Markt, während der Ort belagert wird | 0 |

Die Gebäude darunter arbeiten immer normal weiter. Ein Mangel halbiert nur den eigenen Vorteil des Viertels. Das ist der einzige Hebel.

### Stufen je Ortsgröße

| Ort | Viertelstufen insgesamt |
| --- | --- |
| Dorf | 1 |
| Marktflecken | 3 |
| Stadt | 5 |
| Großstadt | 7 |
| Metropole | 9 |

### Kosten und Dauer

Gebäudepreise mal 0,85 wie bei v341, mindestens 40 Gold. Dauer: längstes Gebäude, plus eine Runde bei mehreren Gebäuden. Ein Bau je Ort gleichzeitig. Abbruch in derselben Runde erstattet alles, später die Hälfte.

## Provinzhauptstadt

| Regel | Wert |
| --- | --- |
| Wer | Reichshauptstadt, sonst der größte Hauptort der Region. Bleibt, solange er gehalten wird |
| Vorrecht | Stufe III der Viertel, Mauern III (damit fünf statt drei Festungsorte) |
| Anteil | 25 % der Einnahmen jedes Nebenorts laufen über den Markt der Hauptstadt |
| Ankunft | mal 0,8 / 0,9 / 1,0 / 1,1 bei Marktstufe 0 / I / II / III. Bei Mangel am Markt liegt der Faktor in der Mitte zwischen 0,8 und dem Stufenwert |
| Region mit nur einem eigenen Ort | kein Anteil, alles wie bisher |

**Keine Doppelzählung.** Der Anteil wird in `provIncome` verrechnet: Der Nebenort zeigt 75 % seiner Einnahmen, die Hauptstadt ihre eigenen plus die Summe der Anteile mal Faktor. `income()` zählt jeden Ort einmal. Bei Marktstufe II ist die Summe der Region genau so groß wie ohne die Regel (geprüft in `viertel_t.js`).

**Nebenwirkung:** Auch die KI liest `provIncome`, wenn sie römische Orte bewertet. Nebenorte wirken für sie etwas ärmer, die Hauptstadt reicher. Das passt zum Konzept, ist aber nicht einzeln gemessen.

### Hauptstadt verlegen (Moritz 27.12.)

| | |
| --- | --- |
| Funktion | `vqVerlegenVorschau(reg, pi)`, `vqVerlegen(reg, pi)`; noch keine Oberfläche |
| Ziel | ein eigener Hauptort derselben Region |
| Kosten | 300 Gold mal Epochenfaktor, plus 25 % je Ortsgröße über dem Marktflecken |
| Dauer | 3 Runden Umzug. So lange hat die Region keine Hauptstadt: der Markt ruht, den Nebenorten fehlt der Anteil |
| Nicht möglich | in der Region der Reichshauptstadt, während einer Belagerung, während eines laufenden Umzugs |
| Alte Hauptstadt | behält ihre Gebäude, Stufe III zählt dort als II |

## Randfälle

| Fall | Regel |
| --- | --- |
| **Belagerung der Hauptstadt** | Der Anteil aller Nebenorte geht verloren (sie bringen 75 %), der Markt der Hauptstadt hat Kraft 0. Dazu wie bisher: halbe Steuern im belagerten Ort, kein Bau |
| **Hauptstadt fällt** | Die Nebenorte bleiben beim alten Herrn und verlieren 3 Runden lang den Anteil. Danach wird der größte verbliebene Hauptort Hauptstadt, meist mit kleinem Markt (Faktor 0,8 oder 0,9) |
| **Rom erobert eine fremde Hauptstadt** | Für das fremde Volk ändert sich nichts (Regel gilt nur für Rom). Rom bekommt Anteile nur von Nebenorten, die es selbst hält |
| **Eroberter Ort** | Viertel werden aus den Grundgebäuden gelesen: je vorhandenes Grundgebäude Stufe I ohne Richtung, bis die Ortsgröße erschöpft ist |
| **Verlorener Ort** | Wahl und Beiname sind weg, das Umland der Region verliert die Hälfte seines Ausbaus (wie v341) |
| **Epochenwechsel** | Viertel gelten als veraltet und verlieren nach 8 Runden an Kraft, siehe „Über fünf Epochen“. „Erneuern“ bringt die Gebäude auf den Stand der Zeit, Stufe und Richtung bleiben |
| **Umwidmen** | Andere Richtung bei gleicher Stufe. Kostet die neuen Gebäude, dauert mindestens 3 Runden, in denen das Viertel nichts bringt. Gebäude der alten Richtung, die sonst niemand braucht, weichen am Ende. Der Beiname ist weg, bis die neue Richtung steht |
| **Ort schrumpft** | Vorhandene Stufen bleiben, neue gibt es erst wieder, wenn Platz ist |
| **Hauptstadt wird Nebenort** | Stufe III zählt als II, die große Mauer bleibt stehen |
| **Ort ohne Küste** | Fernhandel baut statt des Kontors ab dem Hochmittelalter Zunfthaus oder Bank. Ein übernommener Markt ohne Straße und Hafen hat Mangel, bis er ausgebaut oder vervollständigt ist |
| **Ort ohne Rohstoff** | Handwerk läuft, aber nach 3 Runden mit halber Kraft, bis die Region liefert, das Lager gefüllt ist oder das Umland Handwerksland wird |
| **Kein Weideland, keine Pferde** | Reiter und Schützen wirkt halb. Völker ohne Pferde können die Reiterei ohnehin nicht ausheben |
| **Alter Spielstand** | Alte Wahl (Herz, Höhe …) wird bei Schalter AN nicht gelesen, die Gebäude bleiben und werden als Stufe I erkannt |

## Über fünf Epochen (27.12.2026)

Gilt wie die Viertel nur für den Spieler Rom im freien Spiel bei Schalter AN. KI, Szenarien und Mehrspieler sind unverändert.

### Veralten

| Runden nach dem Epochenwechsel | Kraft |
| --- | --- |
| 1 bis 8 | 100 % |
| 9 bis 11 / 12 bis 14 / 15 bis 17 | 90 / 80 / 70 % |
| ab 18 | 60 %, weniger wird es nicht |
| zusammen mit Mangel | nie unter 50 % |
| nach dem Erneuern | sofort 100 % |

Die Frist beginnt in alten Spielständen beim ersten Rundenwechsel neu (`P.vo[q].a`). Sie ist länger als die vorgeschlagenen 6 Runden, weil allein die Bauzeit für vier Viertel einer Stadt 5 bis 7 Runden braucht.

### Wahrzeichen (`WZ`, `P.wz`, `P.wb`)

- Eines je Provinzhauptstadt und Epoche, jede Art nur einmal im Reich. Voraussetzung: eines der genannten Viertel hat Stufe II.
- Eigene Bauleute: Der Bau läuft neben dem Viertelbau. Abbruch wie bei den Vierteln.
- Preis 360 / 520 / 700 / 900 / 1.100 Gold je Epoche plus Stein und Holz, 5 / 6 / 7 / 7 / 6 Runden.
- Frühere Wahrzeichen wirken zu 60, 50, dann 40 %, ihre Last sinkt mit.
- Fällt die Stadt, ist das Wahrzeichen verloren. Eine frühere Provinzhauptstadt behält ihres, die Provinz hat damit gewählt.

| Epoche | Wahrzeichen | braucht II | bringt | belastet |
| --- | --- | --- | --- | --- |
| Antike | Amphitheater | Geist | Ordnung +1,5, Nebenorte +0,5 | 2 Gold |
| | Aquädukt | Markt oder Handwerk | Wachstum +1,5 je Runde | 1,5 Gold |
| | Zeughaus | Heer | Ausheben 8 % billiger, Garnison +15 % | 1,5 Gold |
| Völkerwanderung | Klosterschule | Geist | Forschung +3, Ordnung +0,5 | 2 Gold |
| | Pfalz | Heer | Ordnung der Nebenorte +1, Garnison +10 % | 2,5 Gold |
| | Münze | Markt oder Handwerk | Anteil der Nebenorte +10 Punkte, Steuern +3 % | Ordnung −0,4 |
| Mittelalter | Dom | Geist | Ordnung +2,5, Nebenorte +0,5 | 3 Gold |
| | Universität | Geist oder Markt | Forschung +5 | Ordnung −0,6 |
| | Zunfthalle | Handwerk oder Markt | Mangel schadet 3 Runden später, Steuern +3 % | Ordnung −0,4 |
| Frühe Neuzeit | Börse | Markt | Anteil der Nebenorte +15 Punkte, +3 Gold | Ordnung −0,6 |
| | Werft (Küste) | Handwerk oder Markt | Steuern +5 %, Garnison +10 % | Ordnung −0,4 |
| | Akademie (Binnenland) | Geist | Forschung +4, Erneuern 25 % billiger | 3 Gold |
| | Arsenal | Heer oder Handwerk | Ausheben 12 % billiger, Garnison +20 % | 3 Gold |
| Napoleon | Fabrik | Handwerk | Werkzeug +2 je Runde, Steuern +5 % | Ordnung −0,8 |
| | Kriegsschule | Heer | neue Truppen mit 150 Erfahrung, Ausheben 5 % billiger | 3 Gold |
| | Museum | Geist oder Markt | ältere Wahrzeichen der Stadt wirken voll, Ordnung +1 | 3 Gold |

Abgrenzung: Großbauten (`WONDERS`) gibt es einmal auf der Welt, sie wirken im ganzen Reich. Festungswerke dienen der Belagerung. Einzelgebäude werden in Hauptorten nicht mehr gebaut. „Kriegsschule“ statt Kaserne, weil das Heerviertel dort schon eine Kaserne baut.

### Bedarf ab Stufe II

| Viertel | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon |
| --- | --- | --- | --- | --- | --- |
| Fernhandel (dazu Handelspartner) | Straße | Salz | Salz | Kolonialwaren | Kolonialwaren |
| Volksmarkt (dazu Nahrung) | Straße | Wein, Bier oder Met | ebenso | ebenso | Kolonialwaren |
| Güter (dazu Werkzeug) | Rohstoffe | Rohstoffe | Rohstoffe | Wolle | Kohle |
| Waffen | Rohstoffe, Werkzeug | ebenso | Rohstoffe, Metall | Metall, Schießpulver | Kohle, Eisen oder Metall |
| Fußvolk | Nahrung, Waffen | ebenso | ebenso | Nahrung, Schießpulver | Tuch, Schießpulver |
| Reiter und Schützen | Nahrung, Pferde | ebenso | ebenso | ebenso | Tuch, Pferde |
| Glaube (III dazu Luxuswaren) | Schreibstoff | Honig und Wachs | Glas oder Weihrauch | ebenso | ebenso |
| Wissen (III dazu Luxuswaren) | Schreibstoff | ebenso | ebenso | Papier | Papier |

Zwei Wege wie bisher: Handel oder passendes Umland. Handelsland deckt Salz und Kolonialwaren, Kornland Nahrung und Getränke, Bergland Rohstoffe, Metall, Werkzeug, Wolle, Kohle, Eisen und Tuch, Grenzland Waffen und Schießpulver, Tempelland Schreibstoff, Honig, Glas und Papier. Neu: Handelspartner liefern, was einem Viertel fehlt, von selbst mit (`vqWaren`). Vorher kauften sie nur, was schon verbraucht wurde.

### Wachstum

Ursache des Stillstands: Marktflecken brauchen Tuch und Geschirr. Roma hat von Beginn an Heer I und Geist I, mit dem dritten Viertel ist der Ort voll. Handwerk II (Weberei und Töpferei) war deshalb vor der Stadt nur möglich, wenn der Spieler nichts anderes baute.

| Regel | Wert |
| --- | --- |
| Handwerk versorgt seine Stadt | je Stufe die Ansprüche einer Ortsgröße (I Marktflecken, II Stadt, III Großstadt) zu 70 %, mal Kraft; ohne Fern- und Kolonialwaren |
| Satt, aber ohne Waren | wächst mit 20 % des Tempos statt zu schrumpfen |
| Tempo der Hauptorte bei guter Versorgung | Marktflecken und Stadt halb, Großstadt anderthalbfach |

Die Kosten des Aufstiegs (`LVL_UP`) sind unverändert. Fehlende Waren werden wie bisher als Zukauf in Gold bezahlt.

### Messung „Über fünf Epochen“

Skript `viertel_mess.js` mit `PLAN=zug HANDEL=2 FOLGE=handwerk,geist,markt,heer`, vorher = v452, Prüfrechner ohne Grafikkarte, nicht auf dem iPad. Steuern je Runde, Mittel der Saaten, in denen Rom noch lebt.

| Runde | Frieden, 8 Saaten: vorher → neu | mit KI, 14 Saaten: vorher → neu | mit KI, 8 Saaten lang: vorher → neu |
| --- | --- | --- | --- |
| 11 | 53 → 64 | 83 → 82 | 70 → 80 |
| 31 | 69 → 83 | 133 → 125 | 158 → 170 |
| 51 | 75 → 138 | 198 → 214 | 277 → 281 |
| 71 | 82 → 162 | 309 → 438 | 493 → 470 |
| 111 | 90 → 235 | | 926 → 798 |
| 171 | 122 → 315 | | 1.070 → 1.563 |

- **Frieden:** Roma blieb vorher in allen Saaten 175 Runden Marktflecken. Jetzt Stadt in Runde 35 (alle 8), Großstadt in Runde 86 bis 156 (7 von 8), Metropole einmal in Runde 173. Ohne Handwerk Stadt in Runde 57 bis 68, Großstadt ab Runde 126 (gemessen vor der letzten Änderung am Tempo der Großstadt).
- **Mit KI, lang:** Stadt in Runde 27 bis 65, Großstadt meist 71 bis 109 (einmal 171), Metropole in 4 von 8 Läufen in Runde 111 bis 176. Vorher ähnlich weit, der Stillstand traf vor allem ruhige Partien.
- **Mit KI streut alles stark.** Ein früherer Lauf der 14 Saaten mit fast gleichen Regeln ergab in Runde 71 nur 338 statt 438. Rom ging in 2 von 14 Läufen unter, vorher in 1 von 14; lang in 3 von 8, vorher in 2 von 8. Daraus lässt sich nichts Sicheres ableiten.
- **Nie erneuern** (Frieden): Forschung in Runde 171 36 statt 45. Bei den Steuern kein klarer Unterschied, zu wenige überlebende Läufe.
- **Erneuern der Provinzhauptstädte** kostet je Stadt 130 bis 380 Gold (Völkerwanderung), später 170 bis 840 Gold. Aus Kasse und laufendem Überschuss war das rechnerisch in 42 von 58 Fällen in 8 Runden zu schaffen, mit KI in 23 von 27. Es reicht nicht, wenn ein Reich mit leerer Kasse und Verlust in die Epoche geht.
- **Mangel** mit KI: Werkzeug, Papier und Kolonialwaren fehlen zeitweise bei je 5 bis 20 % der Viertel. Ohne KI-Züge fehlt Werkzeug fast immer, weil dann niemand welches herstellt.
- **Aufstieg** mit leerem Lager: Stadt 210 Gold (Antike), Großstadt 1.073 (Mittelalter), Metropole 2.724 (Frühe Neuzeit).

## Was aus den alten Teilen wird (bei Schalter AN)

| Alt | Neu |
| --- | --- |
| Verbindungen Umland–Viertel (Kornflotte, Stapelplatz …) | entfallen als Boni. Das passende Umland erfüllt stattdessen „braucht“ |
| Verbindungen Viertel–Viertel (Hofstadt, Reiche Zünfte …) | entfallen. Ersatz ist der eigene Vorteil jedes Viertels |
| Verbindungen mit der Festung (Bollwerk, Seefestung) | entfallen. Garnison kommt aus Heer und Waffenhandwerk |
| Feste Erträge `VT_GOLD` | ersetzt durch den Goldertrag des Marktes |
| Palast-Ordnung für die Region | entfällt, Ordnung kommt aus Geist und Volksmarkt |
| Beinamen | bleiben, jetzt aus der stärksten Richtung ab Stufe II: die Reiche, die Gastliche, die Betriebsame, Schmiede des Reiches, Stadt der Waffen, Stadt der Reiter, die Fromme, die Gelehrte; auf Stufe III „Tor der Welt“ (Fernhandel mit Hafen) und „die Heilige“; mit vier Festungsorten „die Feste“ |
| Stadttruppe | bleibt: Heer ab Stufe II stellt Stadtgarde (Fußvolk) oder Reitergarde (Reiter), Waffenhandwerk ab II die Stadtgeschütze. Eine je Stadt |
| Rollen | folgen weiter aus dem stärksten Viertel |
| Kriegshafen | hat kein eigenes Viertel mehr. Offen, siehe unten |

## Funktionen für die Oberfläche

| Funktion | liefert |
| --- | --- |
| `viertelStand(pi)` | `{an, ort, haupt, stufen, max, beiname, markt:{faktor, vonNebenorten}, ohneHauptstadt:{runden, ziel}, viertel:[{v, titel, name, stufe, wirkt, richtung, kraft, veraltet, mangel, mangelAb, fehlt[], hilft[], bau:{richtung, name, stufe, runden, von, umwidmen}, richtungen[]}]}` |
| `viertelVorschau(pi, v, richtung)` | `{braucht[], bringt[], belastet[], kosten, runden, ok, warum, stufe, richtung, name, umwidmen, erneuern, nachholen, gesperrt, fertig, fehlt[], kurz:{braucht, bringt, belastet}}`, Sätze auf Deutsch; `kurz` für enge Flächen |
| `vtStart(pi, v, richtung)`, `vtAb(pi)` | Bau beginnen (Stufe I: Richtung leer), abbrechen |
| `vqVerlegenVorschau(reg, pi)`, `vqVerlegen(reg, pi)` | Hauptstadt verlegen |
| `vqHaupt(reg)`, `vqAnteil(reg)` | Hauptstadt der Region; Anteil der Nebenorte vor und nach dem Markt |

Die Fenster `vtKarte`, `vtLeiste` und `vtAuf` zeigen bei Schalter AN die vier Viertel mit Vorschau, damit das Spiel bedienbar bleibt. Die Stadtseite ist nicht angefasst.

## Messung

Skript: `dev/tests/viertel_mess.js`. Rom baut in beiden Systemen nach derselben einfachen Vorschrift: Umland nach Eignung, in den Hauptorten immer das Viertel mit der niedrigsten Stufe (alt: Forum, Heerlager, Akademie, Handwerkerviertel; neu: Fernhandel, Fußvolk, Wissen, Güter). Rendern aus, gleiche Saat für beide Systeme. Gelaufen am 27.12.2026 im Cloud-Browser (Software-Rendering), nicht auf dem iPad.

### Lauf A: ohne Krieg (keine KI zieht), 12 Saaten, 60 Runden

Der saubere Vergleich der Wirtschaft: Nur das Bauen unterscheidet sich. Mittel über die Saaten, in denen Rom in beiden Systemen noch lebt (n).

| Runde | n | Einnahmen bisher alt → neu | je Saat: Median (Spanne) | Steuern je Runde | Ordnung | Forschung | Viertelstufen | Gold in der Kasse |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 12 | 499 → 559 (+12 %) | +11 % (+10 bis +22) | 55 → 63 | 4,2 → 5,9 | 8,1 → 7,8 | 4,1 → 4,0 | 148 → 245 |
| 20 | 12 | 1.128 → 1.222 (+8 %) | +8 % (+6 bis +13) | 69 → 71 | 7,2 → 10,1 | 9,8 → 10,0 | 6,6 → 6,0 | 148 → 305 |
| 30 | 11 | 1.862 → 1.965 (+6 %) | +5 % (+2 bis +12) | 76 → 77 | 5,8 → 9,5 | 12,1 → 10,6 | 9,9 → 6,0 | 205 → 477 |
| 40 | 11 | 2.623 → 2.755 (+5 %) | +4 % (+2 bis +12) | 76 → 84 | 4,9 → 7,3 | 12,6 → 11,2 | 12,5 → 6,0 | 267 → 745 |
| 50 | 10 | 3.468 → 3.662 (+6 %) | +4 % (+1 bis +18) | 90 → 98 | 8,1 → 9,9 | 14,4 → 12,1 | 12,8 → 6,4 | 397 → 801 |
| 60 | 9 | 4.373 → 4.745 (+9 %) | +3 % (+1 bis +22) | 92 → 110 | 9,8 → 9,9 | 14,6 → 12,6 | 12,9 → 7,2 | 657 → 1.021 |

Ortsgrößen: In beiden Systemen bleiben Roms Orte 60 Runden lang Marktflecken. Gebiet: alt 2,0 Orte, neu am Ende 2,6 (einzelne Saaten gewinnen ohne Krieg einen Ort dazu; warum, ist nicht untersucht). In drei Läufen ging Rom auch ohne KI unter (einmal neu in Runde 50, zweimal alt in Runde 22 und 56); die Ursache ist nicht untersucht.

**Ergebnis A:**

- **Ziel ±10 % erreicht ab Runde 20** (+5 bis +9 % im Mittel, Median +3 bis +8 %). In den ersten zehn Runden liegt das neue System mit +12 % knapp darüber.
- Der Vorsprung am Anfang kommt nach den Zahlen nicht aus den neuen Regeln (siehe nächster Punkt), sondern sehr wahrscheinlich aus der Bauvorschrift: Im alten System ersetzt „Forum“ in Rom den Tempel (das Herz kann nur eines sein), die Ordnung liegt in Runde 10 bei 4,2 statt 5,9, und mit ihr sinken die Steuern. Im neuen System bleibt der Tempel als Geist-Viertel stehen. Einzeln nachgewiesen ist das nicht.
- **Die Regeln selbst verlagern nur.** Einnahmen mit Regel geteilt durch Einnahmen ohne Hauptstadt-Anteil und ohne festen Ertrag der Viertel, am selben Spielstand: 0,98 bis 1,02.
- **Auffällig: Es wird nur halb so viel gebaut.** Zwei Marktflecken tragen zusammen 6 Stufen, im alten System wurden es 13. Das Gold bleibt liegen (Kasse etwa doppelt so voll). Die Forschung liegt 11 bis 17 % niedriger, weil die feste Vorschrift alle Viertel gleichmäßig auf Stufe I hält und „Wissen“ erst ab Stufe II zählt. Ein Spieler würde ein Viertel auf II heben und ein anderes weglassen.

### Lauf B: mit Krieg (KI für alle anderen und für Roms Heere), 4 Saaten, 50 Runden

| Runde | Einnahmen bisher alt → neu | je Saat: Median (Spanne) | Orte | Ordnung | Forschung | Viertelstufen |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 693 → 684 (−1 %) | +7 % (−43 bis +21) | 5,0 → 4,8 | 4,8 → 4,1 | 12,5 → 10,2 | 6,0 → 4,0 |
| 20 | 1.613 → 1.643 (+2 %) | −11 % (−35 bis +81) | 4,8 → 4,8 | 5,8 → 7,5 | 11,9 → 12,1 | 6,8 → 6,8 |
| 30 | 2.820 → 2.800 (−1 %) | −11 % (−57 bis +124) | 5,3 → 5,0 | 4,4 → 4,8 | 13,0 → 14,4 | 10,3 → 7,0 |
| 40 | 4.118 → 4.504 (+9 %) | +7 % (−67 bis +175) | 4,5 → 7,0 | 1,6 → 3,6 | 14,3 → 16,9 | 11,5 → 11,3 |
| 50 | 5.750 → 7.153 (+24 %) | +47 % (−73 bis +189) | 5,3 → 10,0 | 6,8 → 6,7 | 18,6 → 23,8 | 13,8 → 14,8 |

Ortsgrößen am Ende (Dorf/Marktflecken/Stadt): alt 0/6/2, 0/1/1, 0/2/0, 0/2/7; neu 2/17/3, 0/6/5, 1/4/0, 0/2/0.

**Ergebnis B:** Mit Krieg entscheidet der Kriegsverlauf. Dieselbe Saat endet je nach System mit 2 oder 22 Orten, die Spanne reicht von −73 % bis +189 %. Aus vier Saaten lässt sich **keine Aussage auf ±10 % ableiten**, weder dafür noch dagegen. Ein früherer Lauf mit sechs Saaten (Stand vor zwei kleinen Regeländerungen) zeigte dasselbe Bild: −49 % bis +154 %. Sichtbar ist nur: kein Einbruch, und der direkte Einfluss der Regeln am selben Spielstand liegt bei 0,97 bis 1,00.

Die Saat legt nur den Zufall des Spiels fest. Ein zweiter Lauf mit derselben Saat verlief trotzdem anders, die Partie ist also nicht vollständig wiederholbar.

**Nicht gemessen:** Belagerung und Verlust einer Hauptstadt im laufenden Spiel (nur als Regel in `viertel_t.js` geprüft), spätere Epochen als das Frühmittelalter, Großstädte und Metropolen, das Verhalten eines echten Spielers, Bildrate.

## Offene Entscheidungen für Moritz

| Frage | Empfehlung |
| --- | --- |
| Anteil 25 % und Faktoren 0,8 bis 1,1 | so lassen und im Spiel ansehen. 25 % ist genau „ein Viertel weniger“ bei Belagerung |
| Frist ohne Hauptstadt nach Verlust (3 Runden) | lassen. Kürzer macht den Sturm auf die Hauptstadt wertlos |
| Verlegen: 300 Gold und 3 Runden | lassen; teurer erst, wenn es im Spiel als Trick benutzt wird |
| Kriegshafen als Richtung | vorerst nicht. Vorschlag für Schritt 4: an der Küste wird „Fußvolk“ zu „Flotte und Fußvolk“ |
| Mangel setzt sofort aus, sobald wieder versorgt | lassen, sonst wird es undurchsichtig |
| Lagerhaus verlängert die Frist (Konzept) | noch nicht eingebaut. Vorschlag: je Lagerhausstufe eine Runde mehr, mit Schritt 3 |
| „Braucht“ für Geist und Heer erst ab Stufe II | lassen, siehe oben |
| Stufe III in Nebenorten, die schon eine haben | zählt als II, nichts wird abgerissen |
| Hinweis „Stadt kann ausgebaut werden“ | rechnet noch nach alter Regel und meldet bei Schalter AN manchmal zu früh. Mit der Stadtseite angleichen |
| **Es wird nur halb so viel gebaut** (Messung A): Marktflecken tragen 3 Stufen, das Gold bleibt liegen | Erst im Spiel ansehen. Wenn es sich leer anfühlt: Reichshauptstadt +2 Stufen oder Stufen teurer machen. Nicht die Staffel 1/3/5/7/9 aufweichen, sie erzwingt das Verteilen |
| Roms Orte wachsen in 60 Runden ohne Krieg nicht über den Marktflecken hinaus (beide Systeme) | gehört nicht zu diesem Schritt, begrenzt aber die Viertel. Getrennt prüfen |
| Wachstum durch den Volksmarkt (Konzept) | noch nicht eingebaut, zurzeit Ordnung und Steuern. Kommt mit den Ständen in Schritt 3 |

## Schritt 3: Zufriedenheit nach Ständen (v469, Schalter `ZS_SCHALTER`, AN)

Gilt für eigene Orte im freien Spiel, für jedes geführte Volk. KI, Geschichten und Mehrspieler: wie bisher.

| Runden mit Mangel | Folge |
| --- | --- |
| 1 und 2 | nur Warnung: Satz auf der Stadtseite |
| ab 3 | derselbe Ordnungsposten wie früher: Hunger −2, Bürger unzufrieden −1, Adel unzufrieden −2 |
| ab 6 | Bauern wandern ab (Bevölkerung −0,5 % und Wachstum −3 je Runde), Bürger streiken (Steuern der Stadt −10 %), Adel grollt (Ausheben dort 10 % teurer) |
| wieder versorgt | sofort vorbei |

Schwellen wie bisher (Nahrung unter 80 %, Stände unter 50 %). Der Adel zählt erst ab der Großstadt; vorher hat er keine Ansprüche (bis 31.12. galt jede gut versorgte Stadt als Mangel, −2 ohne Abhilfe). Im Lagebericht höchstens eine Karte je Runde, nur bei Neuem (Runde 1, 3, 6).
Kein Posten kommt dazu; die früheren sofort wirkenden Posten sind durch die verzögerten ersetzt.

## Schritt 4: Alle Völker (v469, `VQ_ALLE`, AN)

Viertel und Wahrzeichen gelten für jedes geführte Volk. Regeln für alle gleich, nur die Namen folgen Kulturkreis und Glaube (`VK_Q`, `VK_W`).
Pferdelose Völker: „Schützen“ statt „Reiter und Schützen“, ohne Stallungen und Pferdebedarf. Islamische Reiche: Volksmarkt braucht „Honig oder Kaffee“.
Eigene Wahrzeichenbilder: Auftrag `dev/pc/nacht_viertel/items.json`; Einbau als `x_wz_<Art>_<Kreis>` in ein geladenes Bildpaket (z. B. `pk_fb`).

### Computerreiche (`VQ_KI`, steht auf AUS)

Vereinfachte Fassung: Staffel der Ortsgröße für Markt, Handwerk, Kaserne, Tempel; dafür Ertrag und Last der Viertel. Ohne Mangel, Anteil, Wahrzeichen.
Messung `viertel_mess.js … ki0,ki1`, 8 Saaten, 120 Runden, ohne Spieler (Cloud ohne Grafikkarte):

| | ohne | mit |
| --- | --- | --- |
| Provinzen am Ende | 464 ± 6 | 465 ± 10 |
| Heere am Ende | 185 ± 6 | 182 ± 11 |
| Gold aller Reiche am Ende | 9.974 ± 1.275 | 11.942 ± 1.763 |
| Gold im Mittel aller Runden | 7.328 ± 433 | 7.580 ± 112 |
| Kriege am Ende | 43 ± 9 | 46 ± 21 |
| Kriege insgesamt | 316 ± 18 | 323 ± 21 |

Provinzen, Heere und Kriege bleiben in der Streuung, das Gold am Ende liegt 20 % höher. Deshalb bleibt der Schalter aus.
