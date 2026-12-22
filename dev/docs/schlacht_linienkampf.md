# Linienkampf und Schlachtfelder (v246, 22.12.2026)
Auftrag Moritz: kein Zusammentreffen von Knäueln, realistisch, durchgerechnet; Schlachtfelder mit Höhe, grob zur Provinz passend.

## Kampfmodell (Fußtruppen, `u.linie`)
- Jeder Mann bleibt an seinem Platz angeleint (`LEINE` je Glied), vorn wird gefochten, hinten nachgerückt (`slotFrei` schließt auch leere Spalten).
- Der Anker regelt den Abstand der ersten Glieder (`linienAnker`), unter Druck weicht die Linie, bergauf langsamer.
- Ringen 16–26 s, dann Atempause 5–7 s, müde Männer vorn werden abgelöst (`linienTick`, `abloesen`).
- Wer am Rand keinen Gegner hat, schwenkt nach 3 s ein. Von vorn trifft das meiste nur den Schild (`LSCHILD`), Flanke und Rücken voll.
- Hang: bis +22 % / −18 % Angriff nach Neigung, Fernkampf von oben bis +25 % Reichweite.
- Gegner: hält den Höhenzug, bis man auf 34 m heran ist, stapelt nicht, umfasst bei Überzahl (`ki`, `hoeheHalten`).
Quellen: P. Sabin, The Face of Roman Battle (JRS 90, 2000); P. Krentz, Casualties in Hoplite Battles (GRBS 26, 1985).

## Messung (`tests/schlacht_rechnen.js`, 8 Läufe je Fall, ohne Bild)
| Fall | vorher (v245, 4 Läufe) | jetzt |
|---|---|---|
| Hastati gegen Hastati: Gefallene bis zur ersten Flucht | 76 % | 19 % |
| – Gefallene Sieger / Verlierer | 67 / 98 % | 19 / 24 % |
| Knäuel (Feind im Rücken) | 13 % | 1 % |
| Flankenangriff: Kampf bis zur Flucht | 31 s | 23 s, 8 von 8 Siege |
| Verteidiger auf dem Höhenzug | 4 von 4 | 8 von 8, 5 % eigene Verluste |
| Hastati frontal gegen Phalanx | 1 : 3 | 0 : 8 |
| Überzahl 4 gegen 2 (KI) | nicht gemessen | 8 von 8, 3 % eigene Verluste |
Offen: gemischte Heere verlieren noch 30–50 % (Reiter und Elefanten kämpfen weiter nach dem alten Modell); Rom gegen Karthago 1 : 7 (kleine Stichprobe).

## Schlachtfelder (`Landschaft III`)
`GEL.form`: ebene, huegel, hoehenzug, talkessel, pass (sonst aus typ und saat) · `wald`, `acker` 0–1 · `jahr` · `vorteil` (Seite auf dem Höhenzug) · `kueste` · `dorf`. Die Werte kommen in `eschStart` aus Gebirgs- und Waldkarte, Fruchtbarkeit, Küste, Fluss, Breite und Jahreszeit der Provinz.
Testseite: `proto/schlacht_spiel.html?gel=rough&klima=gemaessigt&form=huegel&saat=9`.
