# Der Look mit Tricks (Moritz, 29.12., 08:18)
„… wie wir den Look herbei ‚tricksen‘ können, dass es aussieht wie ein Titel und wir es trotzdem im Browser hinbekommen … gezielt nur den Bereich rendern, der gerade gezeigt wird … Anspruch … Erwartungen übertreffen.“
Grundsatz: Rechenzeit dort ausgeben, wo das Auge hinsieht; alles Feste vorher rechnen; nichts zeichnen, was niemand sieht.
1. Nur zeichnen, was im Bild ist. Befund v486: `baueInstanzen` (018) schreibt alle Soldaten jedes Bild, ohne Prüfung des Blickfelds; Bäume, Büsche, Gras und Korn sind als Ganzes „nie ausblenden“. Die feine Stufe wird nach Entfernung vergeben, auch hinter der Kamera.
2. Schatten der festen Welt einmal rechnen und behalten, nur Truppen jedes Bild.
3. Verschattung und Licht fester Bauten vorab backen (Blender in der Cloud).
4. Gelände beim Laden zu einem großen, fertig beleuchteten Bild verrechnen; nah kommt nur feines Detail dazu.
5. Ruhende Kamera: das Bild über mehrere Bilder hinweg verfeinern (Kanten, Schatten), in Bewegung einfacher. Bewegte Truppen ausnehmen.
6. Ferne als vorgerechnete Kulisse: Berge, Wälder, Städte am Horizont aus Blender in Filmqualität.
7. Ferne Truppen als vorgerechnete kleine Bilder aus mehreren Winkeln: riesige Heere fast kostenlos.
8. Etwas kleiner rechnen und klug hochskalieren; Schrift und Knöpfe bleiben scharf.
9. Inszenierte Augenblicke: Beginn, erster Zusammenstoß, Tor bricht, Sieg. Kurz, abschaltbar, mit Kinokamera; wenige Figuren im Bild, dafür in höchster Stufe.
Reihenfolge: 1 (Arbeit ag2-spar), 2 und 3 (ag2-licht), danach 4 und 6, dann 5, 7, 8. Punkt 9 freigegeben (Moritz 08:20: „Ja, an sich gerne, natürlich auch nicht übertrieben“).

## Abgleich mit der zweiten fremden Analyse (29.12., 08:25)
- Vorhanden: Instancing, drei Figurenstufen, Reliefbilder in der antiken Stadt, Auflösung nach Bildrate, Flecken am Boden, Stadt am Horizont als Kulisse.
- Bestätigt laufende Arbeiten: gebackenes Licht, feste und bewegte Schatten getrennt, Verschattung an den Füßen, Blickfeld, Kinokamera.
- Übernommen: (a) Material nach Entfernung vereinfachen, Schwellen aus unserer Spielhöhe messen; (b) ferne Truppen seltener neu animieren; (c) Auflösung feiner und unmerklich regeln, nach gemessener Bildzeit; (d) **fester Grafikstandard**: Wenn die Referenzschlacht von Moritz abgenommen ist, werden Licht, Farbe, Materialmaße, Budgets und Vergleichskameras als Prüfliste festgehalten, jeder neue Ort muss sie bestehen.
- Prüfen: KTX2, sobald der Grafikspeicher begrenzt (braucht zusätzlichen Lader, r128 kann es über das Beispielmodul).
- Nicht: Stadt in Ladezonen (unsere Orte sind klein und ganz geladen), aufwendige Verdeckungsprüfung (Blick von oben), Wechsel der Three.js-Version, Warten auf Freigabe vor jeder Phase.
