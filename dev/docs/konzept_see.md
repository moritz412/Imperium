# Seeschlachten und die See (Entscheidungen von Moritz, 24.12.2026)

**Gewählt:** Echtzeit wie an Land · 6–10 große Schiffe je Seite, jedes einzeln lenkbar, Mannschaft an Deck sichtbar ·
Rammen und Ruder brechen, Entern mit Kampf an Deck, Feuer/Geschütze/Breitseiten, Wind/Wellen/Untiefen ·
Karte: Handelswege schützen und sperren, Truppen landen und Häfen stürmen, Seegebiete beherrschen.

## Schritt 1 – Probeschlacht (eigene Seite `proto/seeschlacht.html`, Spiel bleibt unberührt)
- Antike: Rom gegen Karthago, Ruderschiffe mit Rammsporn, Rabe (Enterbrücke), Bolzengeschütz.
- Bedienung wie an Land: Schiff antippen, aufs Wasser tippen = Kurs, auf den Feind = Angriff (Rammen, Entern, Beschießen).
- Zustand sichtbar am Schiff: gebrochene Ruder, Lecks und Schlagseite, Feuer und Rauch, Mannschaft an Deck. Wenige Zahlen.
- Danach Moritz fragen, bevor es ins Spiel kommt.
## Schritt 2 – Epochen
Frühmittelalter: Dromone mit Siphon (Griechisches Feuer), Langschiff. Hochmittelalter: Kogge mit Kastellen. Frühe Neuzeit: Galeone, Galeere.
Neuzeit: Linienschiff mit Breitseiten, Wind entscheidet. Ostasien: Dschunke, Atakebune.
## Schritt 3 – Einbau: Kampagnenflotte (`S.fleets`, `navalBattle`) → Schlacht, Ergebnis zurück; automatisch auflösen bleibt möglich.
## Schritt 4 – Karte
- **Seegebiete** (Tyrrhenisches Meer, Adria, Ägäis …): Wer dort die stärkste Flotte hält, herrscht. Wirkung: Handel sicher, Feinde können schwerer übersetzen.
- **Handelswege** sichtbar mit Schiffen; Flottenauftrag „Schützen“ oder „Sperren“. Aufträge sind Entscheidungen, keine Selbstläufer mit Rat.
- **Landung und Hafensturm:** Flotte mit Truppen greift Hafenstadt an, Sturm vom Wasser aus auf die Seeseite.
Grundsatz: ergänzen, nicht ersetzen. Kein zusätzliches Klein-Klein, keine Automatik, die Entscheidungen abnimmt.

## Stand 24.12.2026, 17 Uhr
- Probe online: https://moritz412.github.io/Imperium/staedte/see/ (Trafalgar: `?ep=4`). Der Umweg über `staedte/` ist nötig, weil der Service Worker des Hauptspiels andere Adressen abfängt.
- Quelle `proto/seeschlacht.html` + `.js` (`LZ` = Linienschiffe), Tests `see_t`, `see4_t`. Moritz: „sieht gut aus bis auf die Felsen“ → Klippen neu, Kielwasser war gespiegelt → behoben.
- Offen: Urteil zur Bedienung, dann Mittelalter/Frühe Neuzeit/Ostasien, Einbau in die Kampagne, Seegebiete, Handelswege, Landungen.
- **Mittelalter (24.12.):** `?ep=2` „Vor Konstantinopel“, Dromonen gegen Drachenboote der Rus (`MA`, `dromone()`, `drachen()`). Feuerrohr am Bug: speit bis 23 m nach vorn, Kessel hält 8,5 s und heizt 32 s nach (`siphon`, `speien`). Rus rudern schneller und kämpfen an Deck stärker. KI gegen KI gewinnt Byzanz meist, oft mit 2 bis 4 Schiffen übrig. Test `see2_t`.
- **Renaissance (`?ep=3`, `RE`, `renner()`):** „Vor Lepanto“, Venedig gegen Osmanen. Fünf Buggeschütze nur nach vorn (`bugsalve`, 24 s laden), Musketen, dann Entern. KI gegen KI 4 zu 2 für Venedig. Test `see3_t`.
- **Ostasien (`?ep=5`, `OA`):** „Vor Hansando“, Panokseon und zwei Schildkrötenschiffe (`u.geo`) gegen Atakebune. Breitseiten je Seite (`flanke`), Korea lädt 15 s, Japan 30 s und entert stärker. KI gegen KI 4 zu 1 für Korea, Dauer 4 bis 6 min. Test `see5_t`.
- **Schnittstelle zur Kampagne vorbereitet (24.12.):** `window.SEE_AUFTRAG` (Ort, Schiffe mit Namen, Mannschaft, Rumpf, Mut; 1 bis 10 je Seite), Ergebnis per `postMessage`. Noch nicht an die Karte angeschlossen, wartet auf Moritz’ Urteil. Test `see_auftrag_t`.

## Seegebiete im freien Spiel (31.12.2026, Zweig `seefluss`)
27 Meere (`MEERE` in 124). Herr wird, wer dort einen Hafen und zwei Runden lang die stärkste Flotte hat (2 bis 4 Schiffe nach Zahl der Häfen). Wirkung: Zoll bis 5 % der Steuern, eigene Überfahrten frei, die der Kriegsgegner zu, weniger Überfälle auf Handelswege. Befehl „Streife“ (`fl.str`), auf Wunsch mit Hafensperre. Die KI schickt müßige Flotten ab zwei Schiffen auf Streife.
