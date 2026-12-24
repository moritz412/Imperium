# Konzept Hauptstädte mit Charakter (24.12.2026) – von Moritz freigegeben (24.12., 12:30)
Wunsch: Nur noch die Hauptstädte ausbauen, der Rest bekommt einen Schwerpunkt (steht seit v287). Die Hauptstadt soll eine viel größere Rolle spielen und sich je nach Bau stark unterscheiden. Vorbild der Richtung: Medieval 3 (Gebiete unterscheiden sich nach Vorkommen, neue Orte und Burgen an passender Stelle, Bevölkerung und Kultur bestimmen die Truppen, enge Burgen mit mehreren Verteidigungslinien; Vorschau vom 2.12.2026). Nichts davon wird kopiert.

**Leitsatz: Eine Region, eine Stadt mit Gesicht. Jede Wahl schließt eine andere aus und ist auf Karte und Schlachtfeld zu sehen.**

## Was bleibt
Rolle der Stadt (sieben Aufgaben, drei Stufen), Umland mit Bestimmung, Truppengebäude, Wunder, KI-Regeln. Die Rolle sagt, WOZU die Stadt da ist; neu ist, WIE sie es tut.

## Neu 1: Fünf Orte in der Stadt (Stadtansicht, kein Kästchenmenü)
Antippen in der vorhandenen Stadtansicht (`openCityView`), Schild am Gebäude mit Namen, daneben die Wahl als Spalte.
| Ort | Wahl (je eine, Beispiele Antike) | wirkt auf |
|---|---|---|
| Herz | Forum · Palast · Heiligtum | Gold / Einfluss auf die Region / Ordnung |
| Höhe | Zitadelle · Tempelberg · Villenviertel | letzte Linie im Sturm / Glaube / Steuern |
| Wasser (nur mit Fluss oder Küste) | Handelshafen · Kriegshafen · Mühlen und Gerbereien | Handel / Flotte / Waren |
| Vorstadt | Markt vor dem Tor · Lagerstadt · Gärten und Aquädukt | Gold, aber brennt bei Belagerung / Truppen / Wachstum |
| Mauer | siehe Neu 2 | Sturm |
Drei Stufen je Ort, Name und Aussehen wechseln je Epoche. Umbau möglich, kostet Zeit und den alten Bau. Das Gelände entscheidet mit: Hügelstadt, Flussstadt und Hafenstadt haben andere Orte.

## Neu 2: Festung aus Teilen
Mauerring (niedrig und weit / hoch und eng / doppelt), Türme (Schützen / Geschütz), Tor (Doppeltor / Torburg / Ausfallpforte), Vorfeld (Graben / Wassergraben / Pfähle), innen (Zitadelle). Punkte nach Mauerstufe, nicht alles zugleich.
**Genau diese Festung steht im Sturm**, als Angreifer sieht man sie vorher auf der Karte. Heute gibt es im Sturm nur Stufe, Epoche und Bauart.

## Neu 3: Stadt und Umland greifen ineinander
Die Bestimmung des Umlands verstärkt passende Orte, z. B. Kornland + Handelshafen = Kornflotte, Bergland + Lagerstadt = Waffenschmiede, Grenzland + Zitadelle = Bollwerk. Etwa zwölf benannte Verbindungen, im Spiel als „passt zusammen“ angedeutet, nicht als Zahlentabelle.

## Neu 4: Beiname und eigene Truppe
Aus Rolle, Orten und Verbindung entsteht ein Beiname („Tarent, die Hafenfestung“) mit einer Besonderheit und einer Stadttruppe: vorhandene Einheit mit eigenem Schild und Namen (über die Looks aus v336).

## Neu 5: Gewicht im Reich
Fällt die Hauptstadt, verliert die Region ihren Ausbau zur Hälfte und die Verbindung; wer sie hält, bekommt das Umland leichter. Damit lohnen Belagerung und Verteidigung.

## Aufwand für den Spieler
Gemessen sind 6 bis 13 Regionen bei großen Reichen, also 6 bis 13 Städte. Fünf Orte × drei Stufen über eine ganze Epoche: etwa eine Bauentscheidung je Runde. Keine laufende Pflege, nichts baut sich allein.

## Reihenfolge
1. Festung aus Teilen, Karte und Sturm (sichtbarster Gewinn) · 2. Fünf Orte in der Stadtansicht · 3. Verbindungen, Beiname, Stadttruppe · 4. Gewicht im Reich und KI. Nach jedem Schritt spielen und Balance messen.

## Offene Entscheidungen
A Einzelgebäude in Hauptstädten: gehen in den fünf Orten auf (empfohlen) oder bleiben daneben? · B Darf man neue Burgen frei an Pässe und Furten setzen? (Empfehlung: später, höchstens eine je Region) · C KI baut nach Profil ihres Volks mit (empfohlen).

## Entscheidungen (24.12., 12:30)
Moritz folgt der Empfehlung: Festung zuerst, Einzelgebäude gehen in den fünf Orten auf (A), B später, C KI baut mit.

## Stand
- **Schritt 1 Festung – v340 fertig:** `FEST`, `festVon`, `festKI`, `festStart`, `festRunde`, `festFoto` (Aufnahme aus dem Kartenmodell), Karte über `festCode` in `stadtBau`, Sturm über `GEL.mauer.fest` (`WA.fest`, `festungTick`, `grabenBauen`). Test `festung_t.js`. Offen: Städte außerhalb Europas und des Orients zeigen die Bauten auf der Karte noch nicht (im Sturm schon), dort Zeichnung statt Aufnahme.
- **Schritt 2 und 3 – v341 fertig:** vier Viertel (`VT`, `vtVon`, `vtSchritt`, `vtRunde`), Leiste `vtLeiste`, Fenster `vtAuf`, 14 Verbindungen (`VBD`), Beiname (`vtBeiname`), Rolle folgt aus den Vierteln (`vtRolle`). Einzelgebäude in Hauptorten entfallen in der Oberfläche, darunter gilt weiter `P.b`. Verlust eines Hauptorts halbiert den Ausbau des Umlands. Test `viertel_t.js`.
- **Offen:** eigene Stadttruppe; KI nutzt weiter Rollen; Viertel auf der Karte nur über die Rolle sichtbar; Einnahmen über ein ganzes Spiel noch nicht gegen v340 gemessen.
- **v342:** Festungsteile auf der Karte für alle Kulturen (`festRing`), Stadttruppe (`STT`, `sttFuer`, `sttAus`, Merker `u.stt`, `u.stn`).
