# Grafik 2.0 – Reihenfolge (26.12.2026)
Moritz: Leistung ist gut, grafisch überall deutlich besser werden. Auffällig sind Städte, Belagerungsgerät, Bäume, Feuer und Lager gegenüber den Figuren.
Grundsatz: gleiche Dichte an Einzelheiten wie bei den Figuren; nah fein, fern vereinfacht (Stufen nach Abstand); jede Stufe erst am Bild prüfen, dann veröffentlichen. Eine Rückfallstufe für schwächere Geräte bleibt.

| Schritt | Was | Warum hier | Fertig, wenn |
|---|---|---|---|
| 1 Bäume | Stämme mit Ästen, Blattwerk aus Büscheln mit Durchlicht, 5–6 Arten je Klima, Wind; dieselben Arten auf Karte und Schlachtfeld | auf fast jedem Bild, größter Abfall gegenüber den Figuren | Nahbild neben einer Einheit fällt nicht ab |
| 2 Festungskern | echter Grundriss mit Mauer ringsum, begehbare Wehrgänge, Türme, Tore auf mehreren Seiten, Angriff aus jeder Richtung; zuerst Ringburg und antike Stadt | Grundlage für alles Weitere an Städten; Details vorher wären doppelte Arbeit | Sturm von drei Seiten spielbar, Befestigung in vier Graden |
| 3 Häuser und Gassen | Fachwerk, Putz mit Schäden, Ziegel mit Tiefe, Dachgauben, Höfe, Marktstände, Wäsche, Karren | füllt den neuen Grundriss | Straßenbild aus 15 m Höhe überzeugt |
| 4 Belagerungsgerät | Rammbock, Turm, Leitern, Blide, Onager neu mit Balken, Seilen, Häuten, Nägeln; Bedienung sichtbar | im Trailer und im Sturm im Vordergrund | Nahbild wie bei den Kanonen |
| 5 Feuer und Rauch | räumliche Flammen aus mehreren gekreuzten Lagen mit Glut, Funken, Licht auf der Umgebung; Karte und Schlacht | wirkt heute flach | Kamera kann das Feuer umkreisen |
| 6 Feldlager | Wall und Palisade ringsum, vier Tore, Zelte, Wachen | mit Schritt 2 fast geschenkt | |
| 7 Karte | Städte näher am Schlachtbild, Wald, Felder, Wasserkante | zum Schluss, nutzt 1 und 3 | |
| 8 Trailer | neu aufnehmen: ein Sprecher („Dann marschieren sie“), letztes Wort nicht gezogen, neuer Anfang statt Städtewischer | erst mit neuen Bildern sinnvoll | |

Messen: Bildrate auf dem echten iPad kann nur Moritz prüfen. Nach Schritt 1 und 2 kurz nachfragen.

## Licht und Nachbild (Moritz, 26.12., 21:19; Karte und Schlacht)
Wunsch: Beleuchtung, Spiegelung, sichtbare Lichtstrahlen, Leuchten (Bloom), PBR-Texturen, Farbstimmung. Eigene Shader, keine neue Bibliothek.
Heute vorhanden: ACES-Tonwertkurve, Schatten, Nebel, Detailtexturen; Schlacht und Karte haben KEIN Nachbild (kein Bloom, kein Grading, keine Strahlen, keine echte Spiegelung).
1. Nachbild-Stufe, gemeinsam für beide: Farbstimmung je Klima/Tageszeit/Wetter + dezentes Bloom nur für Feuer, Glut, Metallglanz, Sonne auf Wasser.
2. Lichtstrahlen: Schlacht bei tiefer Sonne, Staub und Rauch (Bildraum, Viertelauflösung); Karte nur Wolkenlücken und Dunst.
3. PBR-Texturen (Normal, Rauheit, Verschattung) für Mauern, Boden, Rüstung; zusammen mit den neuen Häusern.
4. Spiegelung zuletzt: nur Seeschlacht, Fluss, Wassergraben, halbe Auflösung ohne Soldaten; Karte nur Himmel im Wasser.
Achtung: Nachbild braucht Kantenglättung im Zwischenbild (WebGL2 Multisample), sonst flimmert es. Abschaltbar, mit automatischem Rückfall. Vorher/Nachher-Bild an Moritz.
Nachtrag 21:31 (Moritz: bewerten und dann umsetzen):
5. Atmosphärische Streuung: ja, früh – Dunst je Blickrichtung (zur Sonne warm, weg davon blau), Himmel passend, Höhennebel; Rechnung im vorhandenen Nebel, kostet fast nichts. Karte: Dunst zum Horizont.
6. GPU-Partikel: Brände laufen schon ganz im Shader; Staub, Funken, Rauch, Regen darauf umstellen, wo noch der Prozessor rechnet.
7. Bewegungsunschärfe: im Spiel nein (Kamera per Finger -> Bild verschmiert, Einheiten schlecht erkennbar, teuer); nur Trailer/Zwischenszenen, dort beim Aufnehmen gemittelt.
Nachtrag 21:32 (Moritz fragte, was fehlt): Umgebungsverschattung (an Häusern eingerechnet), Kontaktschatten, ziehende Wolkenschatten, bleibende Bodenspuren, Nässe/Schnee, Licht von Feuer auf Umgebung, Kantenglättung, automatische Qualitätsstufe. Für heute Nacht zugesagt: Verschattung, Kontaktschatten, Wolkenschatten, Qualitätsstufe.
