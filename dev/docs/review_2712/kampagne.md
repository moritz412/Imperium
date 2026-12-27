# Review Kampagne – Imperium der Epochen 2 (27.12.2026, Agent „kampagne“)

Stand: `dev/imperium.html` vom 27.12., 12:10 Uhr (v445, die Stände-Zeile der neuen Stadtseite kam während der Prüfung dazu). Nichts am Spiel geändert.
Kennzeichen: **[C]** im Code gelesen · **[B]** im Bild gesehen (Bilder des Oberflächen-Agenten von heute, `/tmp/rv_oberflaeche_*.jpg`, und vom 25.12., v363, `/tmp/pruef/img/`) · **[L]** eigener Lauf · **[A]** älterer Lauf oder Bericht, nicht neu gemessen · **[V]** vermutet.
Echtes iPad nicht getestet. Keine Bildraten gemessen.

## 0. Einordnung nach den Entscheidungen von Moritz (27.12.)
Ihm fehlen vor allem **Gegner mit Charakter, Geschichten und Ereignisse, ein spannendes Spätspiel**; Rundenlänge ist egal, wenn es spannend ist; **kein geführter Einstieg, nur abschaltbare Hinweise**; Geheimaufträge kommen diese Woche.
Daraus folgt für diesen Bericht: Schwächen 4 (KI), 2 (Ziele), 8 (Geschichten) und 10 (Kriege) sind die wichtigsten. Schwäche 3 ist kein Längenproblem, sondern eines der Spannung. Bei Schwäche 7 gilt nur noch: Hinweise richtig, knapp und abschaltbar. Reihenfolge der Features in Abschnitt 4 ist danach sortiert.

## Eigener Lauf (ein Lauf, Rechner in der Cloud, Bild abgeschaltet)
`/tmp/rv_kampagne_lauf.js rom 0 ki 40`, Protokoll `/tmp/rv_kampagne_l3.log`. Rom, neues freies Spiel, 40 Runden mit echtem `endTurn`; für Rom zieht `aiFaction`, Fenster werden automatisch beantwortet (erster Knopf). Ein Bot ist kein Mensch, Zahlen sind Richtwerte. Zwei frühere Versuche scheiterten am Laden (Adresse `/dev/imperium.html` lud in 240 s nicht; über die Wurzel wie in den Tests 30 s).
- **Keine Seitenfehler, kein Hänger**, 40 Runden in 59 s.
- Je Runde im Schnitt **6,1 eigene Meldungen, 4,2 Hinweise, 1,6 Fenster, 0,9 Fenster mit echter Wahl**. **17 von 40 Runden ohne ein einziges Wahlfenster**, Runde 36 bis 39 vier am Stück. Spitze: Epochenwende Runde 40 mit **10 Fenstern und 5 Entscheidungen in einer Runde**, die Runde davor 24 Meldungen.
- Dauerhinweise: „Heer ohne Befehl“ 23 von 40 Runden, „Städte können ausgebaut werden“ 18, „Gelehrte sitzen untätig“ 16, „Uns fehlt Tuch“ 9, „Regionen ohne Statthalter“ 8.
- Rom wächst von 2 auf 7 Provinzen, Netto +26 bis +69, Gold nie über 450. **Kein Ort kommt in 40 Runden über den Marktflecken hinaus** (Stufen am Ende 2222222); „Roma braucht Kleidung (Tuch)“ ab Runde 6. Roma fällt nicht mehr zum Dorf (Befund aus v288 behoben), wächst aber auch nicht.
- Ereignisse sind abwechslungsreich (rund 25 verschiedene in 40 Runden), am häufigsten „Eine Gesandtschaft“ (9-mal). Dreimal dasselbe Fenster „Der Glaube in …“ mit denselben drei Antworten.
- Ordnung im Schnitt 4,1 bis 5,9, nie eine Provinz unter 0. Angekündigte Krise in der Antike vorhanden („Kimbern und Teutonen: noch etwa n Runden“, „Thronstreit droht“).
- Größte KI-Reiche nach 40 Runden 15 bis 18 Provinzen, 30 bis 38 Reiche leben.
- Start: 320 Gold, +23 je Runde, Ziel 18 Provinzen („gilt im Napoleonischen Zeitalter“), 6 Hinweise in Runde 1.
- Der rote Faden war in meinem Lauf nicht aktiv (`S.fd` leer, weil der Lauf über `newGame` statt über das Startmenü beginnt). Sein Verhalten ist deshalb nur am Code geprüft.

## 1. Die zehn größten Schwächen

### 1. Bauen spricht fünf Sprachen, der Spieler sieht drei davon zugleich
- **Beleg [C][B]:** Dieselbe Hauptstadt zeigt auf der Karte vier Viertel plus Festung (`vtLeiste`, Bild `ipad_stadt.png`), nach „Betreten“ aber Einzelgebäude, zwei freie Bauplätze, drei freie Betriebe und „Aufgabe: noch keine“ (`stzHtml`, Bild von heute `rv_oberflaeche_10_stadt.jpg`, schon mit der neuen Stände-Zeile). Im Viertelfenster kostet „Heiligtum Stufe II“ 130 Gold (`rv_oberflaeche_14_viertel.jpg`); denselben Tempel kann man nach „Betreten“ einzeln ausbauen. Das Viertelfenster ist zudem noch ein Pergamentfenster im alten Kleid. Dazu kommen Umland je Region (`LAND`, nur unter Reich, Regionen), Festung aus Teilen (`FEST`), Ortsstufe Dorf bis Metropole mit Warenbedarf (`LVL_NEEDS`), Truppengebäude (`TRU_*`), Großvorhaben (`GV_T`) und Wunder.
- Alle Schichten schreiben am Ende in dieselben alten Gebäudestufen `P.b`. Viertel, Aufgabe und Einzelbau können also dasselbe Gebäude bauen, zu drei Preisen an drei Stellen.
- Hilfe und roter Faden nennen die alte Sprache: Hilfe „Gib deinen Orten eine Aufgabe“, Faden Schritt 2 „Gib deiner Hauptstadt eine Aufgabe“ (öffnet `rolleWahl`), Schritt 5 „Baue deine Kaserne aus“ (öffnet die Einzelbau-Seite). Die Viertel, die der Spieler als Erstes sieht, erklärt niemand.
- Die KI baut weiter nur Einzelgebäude; Viertel, Umland, Festungsteile und Truppengebäude gelten nur für den Spieler (`vtAn`, `landAn`, `truAn`).
- **Wirkung:** Der Spieler weiß nicht, wo „richtig“ gebaut wird, und kann nicht einschätzen, was eine Wahl bringt. Das ist die größte Verständnishürde der Kampagne. Die neue Stadtseite (in Arbeit) löst es nur, wenn danach Aufgabe, Bauplatz und Betrieb für Hauptorte wirklich verschwinden.

### 2. Bis zur letzten Epoche gibt es kein erreichbares Ziel
- **Beleg [C]:** `checkVictory`: Herrschaft zählt nur in Epoche 4 (`ep()===EPOCHS.length-1`), Kultur ab 2.000 Punkten, Vermächtnis 1821 unter den drei Mächtigsten (`kapEnde`). Eine Epoche dauert 30 bis 45 Runden (`EPOCH_MIN/MAX`). Wer 300 v. Chr. beginnt, spielt rund 150 bis 200 Runden ohne Sieg oder Zwischenwertung.
- Die Kapitel (`kapSchreiben`) sind ein Etikett nach der Epoche, kein Ziel davor: Man wählt nichts, man bekommt nichts.
- **Wirkung:** Kein Spannungsbogen je Epoche, kein „noch drei Runden, dann schaffe ich es“. Civilization (Zeitalterpunkte), Old World (Ambitionen) und Total War (Kapitelziele) geben genau hier Halt.

### 3. Eine Runde hat ein bis zwei echte Entscheidungen, der Rest ist Lesen und Bestätigen
- **Beleg [L]:** 0,9 Wahlfenster je Runde, 17 von 40 Runden ohne, dann 5 Entscheidungen auf einmal an der Wende (siehe Lauf). **[A]** `ist_systeme.md` (v288): 1 bis 2 lohnende Wahlen je Runde. `pruefbericht_2512.md` (v363): spät 15 bis 18 eigene Meldungen je Runde, Spitze 38. **[L]:** Runde 1 zeigt 6 Hinweise.
- **[C]:** Seit v307 ruhen Hinweise nach zwei Runden (`hinweisFrisch`). Das senkt die Menge, ändert aber nichts daran, dass Hinweise Pflege sind („Heer ohne Befehl“, „Amt frei“) und keine Wahl mit Preis.
- Scheinentscheidungen: Hofämter (Quästor: Steuern +5 % für 40 Gold, +15 % für 80, +10 % für 80 [L]), Forschung der Art „+10 %“, Ausbaustufe II nach I, Hofhaltung (drei Stufen, einmal gesetzt).
- Echte Entscheidungen: wohin das Heer zieht, wen man angreift, Eroberungsfenster (besetzen, Bund, plündern), Ereignisse, Epochenwende, Verhandlung.
- **Wirkung:** In Friedenszeiten Leerlauf, im großen Reich Meldungsflut, an der Wende alles auf einmal. Lange Runden wären kein Problem; es fehlt die spannende Wahl in den ruhigen.

### 4. Die KI spielt ein anderes, einfacheres Spiel
- **Beleg [C]:** `aiFaction` hebt aus, verschiebt Heere von Provinz zu Provinz und ruft `resolveAttack`. Sie kennt keine Viertel, kein Umland, keine Truppengebäude; Schwierigkeit wirkt über Einnahmen ×0,75 bis ×1,3, Heeresgrenze und Angriffsschwelle (`DIFF`). Kein Charakter je Reich (0 Treffer), nur der Erzfeind hat ein eigenes Verhalten.
- `armyPower` zählt weiter nur Stärke × Mann; Zusammensetzung spielt in berechneten Kämpfen keine Rolle. Der Befund aus `audit_balance.md` (Speerträger am günstigsten) gilt unverändert.
- Durchschaubar: Die KI greift den Spieler erst ab Überlegenheit 1,4 an (`dif().need`). Eine volle Garnison an der Grenze hält sie dauerhaft fern. Freie Orte nimmt sie höchstens 3 bis 5 in 10 Runden (`frL`).
- **[A]** Lauf vom 27.12., 02:55 Uhr (`/tmp/pl0.log`, alle Reiche KI, 121 Runden): Rom bleibt 50 Runden bei 4 Provinzen und verschwindet danach aus der Liste. Unruhe in 6 bis 33 von 141 bis 481 Provinzen: Ordnung erzeugt bei der KI kaum Druck.
- **Wirkung:** Gegner fühlen sich gleich an, große Namen (Rom, Karthago) spielen keine Rolle, und wer die Schwelle kennt, wird nicht mehr überrascht.

### 5. Wirtschaft: viel Buchhaltung, eine Stellschraube
- **Beleg [C]:** 85 Gebäude, 51 Waren, `provIncome` und `orderParts` mit je 5 Hüllen, `orderParts` mit rund 60 Einträgen im Grundteil. **[A]** `audit_balance.md`: fast das ganze Netto ist Grundsteuer, 15 weitere Posten zusammen unter 30 Gold.
- Waren sind vor allem eine Sperre für die Ortsstufe (Tuch, Geschirr, Wein, Werkzeug …). Fehlt etwas, sinkt die Stadt nach einigen Runden wieder ab. Das ist ein Anno-Kern ohne Anno-Werkzeuge (keine Kettenansicht am Ort, kein „hier bauen“ im Hinweis; Stand v397 nicht neu durchgespielt).
- **[A]** Spätspiel: Osmanen als KI +1.428 bis +2.411 Gold je Runde (`/tmp/pl3.log`, 27.12.); im Bot-Lauf vom 25.12. 9.201 → 36.936 Gold in 27 Runden. Gegenmittel sind Großvorhaben, Hofhaltung, Reichsfest und eine Verwahrgebühr auf den Schatz (`hortCap`). Die Gebühr bestraft das Symptom; die Senken sind wieder Prozentwerte.
- **Wirkung:** Früh ist Gold knapp und jede Wahl zählt, ab etwa 15 Provinzen ist Gold egal. Die vielen Posten machen das Fenster voll, aber keine Entscheidung interessanter.

### 6. Fünf Epochen, eine Schleife
- **Beleg [C]:** Je Epoche ein bis zwei Zusatzregeln: Bundesgenossen (Antike), Wanderzüge (Völkerwanderung), Lehnstreue (Mittelalter), Ständetag, Kolonien und Großvorhaben (Frühe Neuzeit), Nation und Koalition (Napoleon). `EP_FOCUS` verschiebt Wahrscheinlichkeiten. Der Faden hat je Epoche vier Schritte, drei davon gleich (Forschung, Heer umrüsten, Hof).
- Bauen, Ordnung, Hof, Diplomatie, Forschung und Sieg bleiben gleich. Die Regeln sind „freiwilliger Zusatz“ (Kommentar im Code) und gelten nur im freien Spiel.
- Epoche 4 dauert 31 Runden (1790 bis 1821 bei einem Jahr je Runde) und ist zugleich das Finale; für ein eigenes Spielgefühl bleibt kaum Zeit.
- Gut ist die Wende selbst: Kapitel, eine Entscheidung (`EP_TRANS`), ein Vermächtnis und eine dauerhafte Reform (`epochChoices`). Das sind aber vier Fenster hintereinander, und danach spielt man weiter wie zuvor.
- Der Volkswechsel ist eine Wahl mit „Rom bleiben“ als erster Antwort [L]; das ist gut gelöst.
- **Wirkung:** Epochen wirken wie neue Kulissen und Truppen. Der Unterschied zwischen Stammeskrieger und Linieninfanterie liegt in der Schlacht, nicht in der Kampagne.

### 7. Hinweise und Einführung erklären die alte Oberfläche und lassen das Wichtige aus
- **Beleg [C]:** Die Einführung (`TUT`, 7 Schritte) spricht vom „Blatt am Rand“, vom „Pfeil oben im Blatt“, von der Leiste mit „Wirtschaft … Chronik“ und vom Rat mit „Annehmen“. Nur die Leuchtziele wurden umgehängt (`TUT_NEU`), die Texte nicht.
- Die Hilfe (`HILFE`, 8 Seiten) ist neu und knapp, sagt aber nichts zu Vierteln, Umland, Festung, Ordnung, Glaube, Belagerung, Nachschub, See, Epochenwende und Sieg.
- Der Faden (9 Schritte, abschaltbar mit ✕) passt zu Moritz' Vorgabe „nur abschaltbare Hinweise“. Er führt aber über Aufgabe und Kaserne (siehe 1): Schritt 2 öffnet „Was soll Roma werden?“ mit neun Aufgaben und dem Satz „Bauen kannst du weiterhin alles“ [L], während die Leiste darunter Viertel zeigt.
- **Wirkung:** Viertel, Ortsstufe, Warenmangel und Siegbedingung muss man erraten. Nötig ist kein geführter Einstieg, sondern dass die vorhandenen Hinweise die heutigen Regeln nennen.

### 8. Geführte Kampagnen: breit, aber keine ist rund
- **Beleg [A][C][B]:** 34 Geschichten in `SCEN`, im Startmenü „29 Geschichten und 5 Bonus-Geschichten“. `kampagnen_t.js` erfüllt Aufgaben künstlich und lässt 30 Runden ohne Spieler laufen; durchgespielt wie ein Mensch wurde keine.
- Hannibal (`pruef_hannibal_kampagne.md`): Ankunft in der Poebene zu spät, Runde 17 bis 30 ohne klare Aufgabe, Capua-Schritt 29 Runden, 3.000 bis 4.300 Gold ohne Verwendung, KI-Reiche nehmen Süditalien vor Hannibal, Provinzen wechseln bis zu sechsmal. Laut `kampagnen_pruefung.md` (v355+) weiter „nicht untersucht“.
- Wikinger: spielbar seit v213, offen laut Bericht Landnahme-Kosten, Ersatzbilder, fehlende Sprecher, Bilanz leicht negativ.
- Republik: drei von fünf geplanten Akten (Samniten, Pyrrhus, Sizilien), acht Bilder fehlen (`republik_ablauf.md`). Hannibal-Akt und Ende fehlen; die große Rom-Kampagne ist „Umfang nicht entschieden“.
- Die 38 + 16 neuen Entscheidungen vom 24.12. haben keine Sprecher, die Balance ist nicht getestet, und eine geschlossene Frage kommt nicht wieder.
- **Wirkung:** Die Geschichten sind das Aushängeschild, aber ihnen fehlt, was `plan_rundes_spiel.md` selbst fordert: Auftakt, drei Akte, Wendeschlacht, Ende, nie mehr als 5 Runden ohne Aufgabe.

### 9. Hof, Glaube, Völker, Stände, Geheimes: viele Systeme, wenig Verbindung
- **Beleg [B][C]:** Der Hof hat 7 Reiter (Ämter, Statthalter, Stände, Familie, Feldherren, Geheimes, Glaube); die Leitlinie erlaubt 4. Statthalter bauen seit v287 nicht mehr und bringen nur Ordnung. Lehnsleute (Mittelalter) und Bundesgenossen (Antike) lösen dieselbe Aufgabe mit anderen Regeln.
- „Handelsposten“ gibt es weiter in mehreren Bedeutungen (25 Fundstellen: alter Posten `addPost`, Fuß fassen `S.fuss`, Ereignis). Der Rat mit Ausführknopf lebt weiter (`openRat`, 8 Aufrufe).
- Religion 1 bis 5, Völkermosaik, Stände und Feldherren-Ehrgeiz laufen je in eigenen Rundenfunktionen (`faithRound`, `vmRound`, `fhRound`, `pk2*`). Auslöser über Systemgrenzen sind selten (Befund 5 aus `gesamtbild.md`, weiter gültig [V]).
- **Wirkung:** Der Spieler pflegt sieben Listen, statt mit Menschen umzugehen. Crusader Kings zeigt, dass ein einziges System (Personen mit Wünschen) all das tragen kann.

### 10. Kriege enden nicht, und das Meer ist Kulisse
- **Beleg [A]:** Pingpong um Provinzen in Hannibal- und Wikinger-Läufen; im KI-Lauf ab 1510 (`pl3.log`) 56 bis 129 Kriege gleichzeitig bei 60 bis 74 Reichen. **[C]:** Frieden hängt an Müdigkeit und Machtverhältnis (`aiDiplomacy`), nicht an einem Kriegsziel. `lehren_kampagnen.md` nennt es selbst: kein Ende eines Krieges außer völliger Vernichtung.
- See: Flotten fahren Einzelfahrten, Seeschlacht ist eine Probe (v394); „Seegebiete“ steht unter „nicht freigegeben“. Handel über See hat keinen Ort, den man halten oder sperren kann.
- **Wirkung:** Kriege fühlen sich wie Abnutzung an, nicht wie Feldzüge mit Anfang und Ende. Ein Seereich (Karthago, Venedig, England) spielt sich wie ein Landreich mit Fähre.

## 2. Vollständige Defizitliste

| Titel | Bereich | Schwere | Aufwand | PC? | Vorschlag |
|---|---|---|---|---|---|
| Viertel, Aufgabe, Einzelbau, Betrieb nebeneinander | Bauen | hoch | L | nein | Hauptorte nur noch Viertel und Festung; „Betreten“ zeigt dieselben fünf Plätze groß. Aufgabe und Bauplatz dort entfernen |
| Faden und Hilfe nennen Aufgabe und Kaserne | Einstieg | hoch | S | nein | Schritt 2 „Bau dein erstes Viertel“, Schritt 5 „Heerlager auf Stufe II“; Hilfe-Seite „Städte“ neu |
| Einführung beschreibt alte Oberfläche | Einstieg | mittel | S | nein | 7 Texte neu oder streichen; der abschaltbare Faden genügt |
| Kein Ziel vor Epoche 4 | Sieg | hoch | M | Bilder | Je Epoche drei Ambitionen zur Wahl, Wertung an der Wende |
| Kapitel ist nur Etikett | Sieg | mittel | S | nein | Kapitel vorher als Ziel zeigen („Jetzt: Erbauer, dicht dahinter …“ steht schon in `victoryHtml`), an der Wende belohnen |
| Herrschaft nur über Provinzzahl | Sieg | mittel | M | nein | Sieg über gehaltene Regionen oder Hauptstädte statt bloßer Menge |
| Runden ohne Wahl im Frieden | Kernschleife | hoch | M | nein | Je Runde höchstens drei Karten „Entscheide“, jede mit Preis und Folge; reine Pflege gebündelt |
| Meldungsflut im großen Reich | Kernschleife | hoch | M | nein | Rundenbericht als eine Seite mit drei Bildern; Wiederholungen („hält stand“) zusammenfassen |
| Hofämter sind Preisvergleich | Hof | mittel | M | nein | Bewerber mit Vorzug und Makel, der später ein Ereignis auslöst |
| Hof mit 7 Reitern | Hof | mittel | M | nein | Vier Seiten: Familie, Rat (Ämter und Statthalter), Heer, Glaube und Geheimes |
| Statthalter, Lehnsmann, Bundesgenosse dreifach | Verwaltung | mittel | M | nein | Eine Frage „Wer hält die Region?“, drei Antworten je Epoche |
| „Handelsposten“ mehrdeutig, alter Posten lebt | Wirtschaft | niedrig | S | nein | Alten Posten in Fuß fassen überführen |
| Rat mit „Annehmen“ lebt weiter | Oberfläche | niedrig | S | nein | Entscheidung Moritz: entfernen oder als Vorschlag ohne Ausführen |
| Backlog führt „Verhandlungstisch“ noch als nicht freigegebene Idee, im Code ist er seit v304 da (`tischHtml`, Geduld, Wunsch) | Backlog | niedrig | S | nein | Eintrag streichen oder sagen, was noch fehlt (Waage) |
| Start-Welten: sehr ungleiche Größen (1792: Osmanen 63, Russland 36, Großbritannien 25, kleinste 1 Provinz; `worlds.json`) | Welten | niedrig | M | nein | Empfohlene Reiche je Welt mit Schwierigkeit kennzeichnen (nicht geprüft, ob das Startmenü das schon tut) |
| Grundsteuer trägt alles | Wirtschaft | hoch | M | nein | Geld in Hauptorte und Handel verlagern (steht im Backlog bei „Vier Viertel“), Kleinposten zusammenfassen |
| Gold im Spätspiel ohne Wert | Wirtschaft | hoch | M | Bilder | Unterhalt der Größe statt Verwahrgebühr; Senken mit Spielwirkung (Flottenprogramm, Festungsgürtel, Reformen) |
| Warenmangel ohne Handgriff am Ort | Wirtschaft | mittel | M | nein | Stadtseite: „Tuch fehlt. Weberei im Viertel Wasser oder aus Etrurien einführen“, ein Tipp |
| 85 Gebäude, 51 Waren | Wirtschaft | mittel | L | nein | Waren in 8 bis 10 Gruppen zeigen, Rest rechnet im Hintergrund |
| Ordnung mit rund 60 Faktoren, bei der KI kaum Unruhe | Ordnung | mittel | M | nein | Drei sichtbare Ursachen je Ort (macht `stadtProblem` schon), Rest bündeln; Unruhe der KI messen |
| KI ohne Viertel, Umland, Truppengebäude | KI | mittel | L | nein | Steht im Backlog (Schritte 4 und 5); bis dahin offen sagen, dass Gegner einfacher bauen |
| KI ohne Charakter | KI | hoch | M | nein | `konzept_ki.md` B und C: zwei Werte je Volk, sichtbar als zwei Wörter |
| Angriffsschwelle 1,4 durchschaubar | KI | mittel | S | nein | Schwelle je Charakter und Lage streuen (1,1 bis 1,6), messen |
| „Schwer“ = mehr Gold | KI | mittel | M | nein | `konzept_ki.md` D, schrittweise, gemessen |
| Rom als KI bleibt 50 Runden bei 4 Provinzen [A] | KI | mittel | M | nein | Je Epoche zwei bis drei Reiche mit Aufstiegshilfe und Drehbuch (`riseStr` gibt es) |
| Berechnete Kämpfe ohne Waffengattung | Heer | mittel | S | nein | Vorschlag 4 aus `audit_balance.md`: kleiner Bonus für gemischte Heere |
| Kriege ohne Ziel und Ende | Diplomatie | hoch | M | Bilder | Kriegsziel beim Erklären, Friedensangebot bei Erreichen |
| Keine sichtbare Absicht der Nachbarn | Diplomatie | mittel | S | nein | `konzept_ki.md` A: Stimmung je Reich aus dem vorhandenen Kriegswert |
| See ohne Gebiete | See | mittel | L | nein | Idee „Seegebiete“ freigeben, erst Mittelmeer |
| Epochen nur mit Zusatzregel | Epochen | hoch | L | Bilder | Je Epoche eine Regel, die eine alte ersetzt (siehe Ideen) |
| Epochenwende: 10 Fenster in einer Runde [L] | Epochen | mittel | M | nein | Auf drei Runden verteilen: Vorzeichen, Wende, Folgen |
| Ereignis „Der Glaube in …“ wiederholt sich je Provinz | Ereignisse | niedrig | S | nein | Einmal je Region fragen, Antwort merken |
| Kein Ort wächst in 40 Runden über den Marktflecken (Bot) [L] | Wirtschaft | mittel | M | nein | Mit einem Spieler nachprüfen; Tuch und Geschirr am Start erreichbar machen |
| Epoche 4 nur 31 Runden | Epochen | niedrig | S | nein | Buchende später oder zwei Jahre je Runde ab 1805 |
| Forschung: viele Prozentwerte | Forschung | mittel | M | nein | Je Epoche 4 bis 5 Schlüsseltechniken groß, Rest als Beifang (Entscheidung vom 22.12.) |
| Hannibal: Leerlauf, Gold, Süditalien | Kampagnen | hoch | M | nein | Befunde 6, 8, 9, 11 aus dem Prüfbericht abarbeiten, dann 60 Runden wie ein Spieler |
| Republik endet nach Akt III | Kampagnen | mittel | L | ja | Akt IV und V oder klares Ende mit Ausblick; 8 Bilder |
| Wikinger: Reste | Kampagnen | mittel | M | ja | Landnahme-Kosten, Bilder, Sprecher |
| 31 übrige Geschichten nur künstlich geprüft | Kampagnen | mittel | L | teils | Drei auswählen und rund machen, Rest als „Skizze“ kennzeichnen oder ausblenden |
| Neue Entscheidungen ohne Sprecher, einmalig | Kampagnen | niedrig | M | ja | Sprecher nachziehen; Frage im Geschichte-Fenster erneut anbieten |
| Start-Welten: geschichtliche Brüche [A] | Welten | mittel | M | nein | `gesamtbild.md` Befund 6 nachprüfen (Russland mit Theben, „Renaissance“ 1792) |
| `saves/e0–e4.json` vom 21.12. neben `w1–w4` | Welten | niedrig | S | nein | Prüfen, ob noch geladen; sonst entfernen [V] |
| 5 bis 6 Hüllen um `todoItems`, `provIncome`, `orderParts`, `newRound` | Code | mittel | L | nein | Zusammenführungen Z1 bis Z5 aus `ist_systeme.md` vor weiteren Systemen |

## 3. Die fünf Ideen mit dem größten Gewinn
1. **Ambitionen je Epoche** (Konzept liegt vor: `konzept_spaetspiel.md`, Säule 4; im Backlog unter „nicht freigegeben“). An jeder Wende wählt der Spieler eine von drei Ambitionen, die zu seinem Reich passen („Herr des Tyrrhenischen Meers“, „Zehn Städte mit Mauern“, „Erbe verheiraten“). Erfüllt bringt sie einen bleibenden Titel und Punkte fürs Buchende. Löst Schwäche 2, 3 und 6 mit einem System. Aufwand M, Bilder vom PC.
2. **Eine Stadt, eine Sprache.** Die neue Stadtseite zu Ende führen: Hauptorte haben vier Viertel und die Festung, sonst nichts. Faden, Hilfe und Hinweise sprechen nur noch davon. Aufwand L, kein PC.
3. **Krise mit Ansage je Epoche.** Was es schon gibt (Kimbern mit Rundenzähler, Thronstreit, Zeitenwende, Koalition) zu einem Kapitel in drei Stufen bündeln, mit eigener Karte und einer Wahl je Stufe. Trifft Moritz' Wunsch nach Geschichten und spannendem Spätspiel. Aufwand M, Bilder vom PC.
4. **Kriege mit Ziel.** Beim Erklären ein Ziel wählen (Stadt, Region, Tribut, Demütigung). Ist es erreicht, bietet der Gegner Frieden an, und der Spieler entscheidet. Aufwand M.
5. **Nachbarn mit Gesicht** (laut Moritz das, was am meisten fehlt; gehört an die erste Stelle der Umsetzung). Zwei Wesenszüge je Reich und eine sichtbare Stimmung („rüstet“, „sucht Freunde“). Kein neues System, nur Zuschläge in vorhandenen Formeln und eine Zeile im Diplomatiebild. Aufwand M, gemessen einführen.

## 4. Zehn Features, die das Spiel deutlich besser machen würden
Alle so gebaut, dass der Spieler selten, aber groß entscheidet und nichts ohne ihn geschieht.

| # | Feature | Begründung | Vorbild | Aufwand |
|---|---|---|---|---|
| 1 | **Ambitionen und Epochenwertung** | Gibt 150 Runden ein Ziel in Sichtweite; macht Kapitel zum Spielziel | Old World (Ambitionen), Civilization VI (Zeitalter) | M, Bilder PC |
| 2 | **Eine Stadtseite mit Vierteln** als einzige Bausprache der Hauptorte | Beseitigt die größte Verständnishürde; fünf Plätze je Stadt statt 85 Gebäude | Civilization VI (Bezirke), Total War: Rome II (Provinzbau) | L |
| 3 | **Kriegsziele und Friedensschluss** | Kriege bekommen Anfang, Höhepunkt und Ende; weniger Pingpong | Crusader Kings III (Kriegsgrund mit Ziel), Europa Universalis (Kriegswert) | M |
| 4 | **Wesenszüge und sichtbare Absichten der Reiche** | Gegner werden unterscheidbar und lesbar, Überraschung bleibt möglich | Civilization (Agenden), Total War: Three Kingdoms (Haltung mit Gründen) | M |
| 5 | **Lagebericht statt Protokoll**: eine Seite je Runde mit höchstens drei Bildkarten „Entscheide“ und einer Zeile „Sonst geschah“ | Weniger Text, klare Reihenfolge, keine übersehene Wahl | Old World (Ereigniskarten), Humankind (Rundenbanner) | M |
| 6 | **Personen statt Posten**: Amtsträger, Statthalter und Feldherren mit einem Wunsch und einem Makel, die alle 10 bis 15 Runden eine Entscheidung auslösen | Verbindet Hof, Familie, Feldherren und Ordnung zu einem System | Crusader Kings III, Old World | M bis L, Gesichter PC |
| 7 | **Seegebiete** | Macht Flotten, Häfen und Seehandel zu einer Entscheidung auf der Karte | Empire: Total War (Handelsgebiete), Anno 1800 (Routen) | L |
| 8 | **Feldzug als Auftrag**: Ein Heer bekommt ein Ziel über mehrere Runden (belagere, sichere Grenze, verfolge), zeigt den Weg und fragt bei jeder Schlacht | Nimmt das Schieben vieler Heere ab, ohne die Schlacht abzugeben | Civilization (Wegbefehl), Hearts of Iron (Frontbefehl, stark vereinfacht) | M |
| 9 | **Krise mit Ansage** je Epoche: ein angekündigtes Kapitel in drei Stufen (Völkersturm, Thronstreit, Glaubenskrieg, Koalition) mit eigener Karte und Wahl in jeder Stufe | Bündelt Paket 1 und 2 zu einem Höhepunkt, den man kommen sieht | Total War: Attila, Stellaris (Endkrise) | M, Bilder PC |
| 10 | **Ereignisketten mit Gedächtnis**: Ereignisse, die auf frühere Antworten zurückkommen (der geförderte Denker, der übergangene Feldherr, die abgewiesene Gesandtschaft) | Aus Einzelfenstern werden Geschichten; nutzt die 120 vorhandenen Ereignisse | Crusader Kings III, Old World | M, Sprecher PC |

Reihenfolge nach Moritz' Entscheidungen vom 27.12.: 4 (Charakter), 9 (Krise), 10 (Ereignisketten), 1 (Ambitionen), 3 (Kriegsziele), 6 (Personen), dann 2, 5, 8, 7. Ein geführter Einstieg entfällt; dafür Faden und Hilfe berichtigen (klein).

## 5. Systeme im Überblick: lebendig, doppelt, tot
| System | Urteil | Beleg |
|---|---|---|
| Verhandlungstisch (6 Vertragsarten, Geduld, Wunsch des Gegenübers) | modern, nicht im Lauf beobachtet | [C] `tischHtml` |
| Epochenwende (Kapitel, Entscheidung, Reform, Volk behalten oder wechseln) | stark, aber zu viel auf einmal | [L] |
| Heer, Marsch, Belagerung, Echtzeitschlacht | trägt das Spiel | [C] `endTurn`, [A] Berichte |
| Forschung | funktioniert, viele Prozentwerte | [C] `TECHS` |
| Eroberungsfenster, Ereignisse | gute Entscheidungen | [C] `conqWahl`, 122 Ereignisse |
| Viertel, Aufgabe, Einzelbau, Betrieb | doppelt bis dreifach | Schwäche 1 |
| Umland je Region | gut gedacht, versteckt unter Reich, Regionen | [C] `LAND` |
| Ortsstufe und Warenbedarf | dominiert die Stadtentwicklung, schlecht erklärt | [C] `LVL_NEEDS` |
| Ordnung | viele Faktoren, wenig Druck | [C], [A] `pl0.log` |
| Hofämter, Hofhaltung, Reichsfest | Routine nach der ersten Wahl | [B], [C] `HOFH` |
| Statthalter, Lehen, Bundesgenossen | dreifach | [C] |
| Familie und Nachfolge | eigenständig, löst wenig anderes aus | [C] `dynRound` [V] |
| Glaube und Religion 1 bis 5 | großer Block, erst ab Mittelalter spürbar | [C] [V] |
| Völkermosaik, Paket 1 und 2 | nur Spieler, nur freies Spiel, schwer vorherzusehen | [C] `pk1F`, `vmRound` |
| Geheimauftrag | neu, darunter alte Agenten für Mehrspieler | [C] `GEH`, `AG_ACTS` |
| Alter Handelsposten, Bauvorlage `P.tpl`, Rat mit Annehmen | Reste | [C] |
| See | Kulisse | Schwäche 10 |
| Siegbedingungen | spät und grob | Schwäche 2 |

## 6. Was ich nicht prüfen konnte
- Kein Spiel von Hand, kein Touch, kein echtes iPad, kein Ton.
- Geführte Kampagnen nicht gestartet; Urteil aus Code und älteren Prüfberichten (Hannibal v237 bis v243, Wikinger v212/213, Kampagnenprüfung v349 bis v360).
- Diplomatie (Verhandlungstisch), Familie, Glaube, Völkermosaik, Paket 1 und 2 nur am Kopf der Codeblöcke und in den Konzepten gelesen, nicht im Lauf beobachtet.
- Der rote Faden im Lauf (war dort nicht aktiv). Späte Epochen im eigenen Lauf: nur Antike bis zur ersten Wende; Zahlen ab 1510 stammen aus fremden Läufen.
- Balance der Schlacht und der Belagerung (andere Agenten).
- Zahlen aus `pl0.log`, `pl3.log` und den Berichten sind je ein Lauf und stammen nicht von mir.
