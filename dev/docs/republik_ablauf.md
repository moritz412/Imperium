# Die Republik – Ablauf der Rom-Kampagne (23.12.2026)
Code: `SCEN.republik` und Block „v272 (R1)“ in `imperium.html`, Funktionen `rm*`, Zustand in `S.scen.flags.rm_*`.

**Kern:** Jedes Jahr (4 Runden) wird ein Konsul gewählt. Er bringt einen Bonus und ein Versprechen mit (`RM_KON`, `RM_VER`).
Gehalten: Ruhm +10, 120 Gold. Gebrochen: Ruhm −5, Ordnung −0,5 für ein Jahr. Jede Wahl hebt eine Einheit aus.
Ruhm ist die Währung für Bundesgenossen (`rmBund`: 6 + 4 je Bund, höchstens 30, dazu 40 + 15 Gold; Socii kosten in dieser Geschichte 60 % weniger Unterhalt). Sieg +5, Eroberung +8.

| Akt | Schritte | Eigene Regel |
|---|---|---|
| I Samniten (298) | Bundesgenosse, Samnium/Hirpinien, Straße, Sentinum, Friede | Der große Bund steht zehn Runden, dann greift er alle drei Runden an (`rmSenRound`). Drei Pläne: Etrurien plündern, Weihe des Decius, Abwarten |
| II Pyrrhus (282) | Tarent, Zermürbung, Beneventum, Tarent nehmen | Pyrrhus greift alle drei Runden an; jeder seiner Siege kostet ihn 10 % (`rmPyrTally`). Bei 50 % zieht er ab und kommt nach fünf Runden wieder |
| III Sizilien (264) | Messana, drei Schiffe, Mylae, Westsizilien | Hieron als Verbündeter, Wrack, Enterbrücke (+35 % Flottenstärke) |

Triumph: nach Sentinum, Beneventum und nach je drei Siegen (Abstand mindestens 8 Runden).

## Fehlende Bilder (Z-Image-Turbo, 1248x832, Stil: „Historical oil painting, muted earthy colors, gritty realism“)
Beneventum mit Elefanten ohne Türme · Theater von Tarent mit römischen Schiffen im Hafen · nächtliche Überfahrt nach Messana · Werft am Strand mit übenden Ruderern · Enterbrücke bei Mylae · Bau der Via Appia · Triumphzug mit vier Elefanten · Hieron mit dem jungen Archimedes. Paket `img/pk_rom.json`, Schlüssel `rm_*_x1`.
