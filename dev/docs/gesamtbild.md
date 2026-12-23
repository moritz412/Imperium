# Gesamtbild (23.12.2026) – Auftrag Moritz
Paket 1: Oberfläche und Grafik als authentisches Spieldesign. Paket 2: Mechaniken und Spielprinzipien, epochenübergreifend, ohne Einzelkampagnen.

## Messung: eine Welt durch alle fünf Epochen
`node -r ./cloud.js partie_epochen.js 320 rom` (alle Reiche KI, ein Lauf, Siegabbruch abgeschaltet). Keine Fehler, 0,81 s je Runde in der Cloud.

| Runde | Epoche | Median Gold | Median Einnahme | Unruhige Provinzen | Beziehung Schnitt | Handel / Paare | Vasallen |
|---|---|---|---|---|---|---|---|
| 21 | Antike | 81 | 27 | 16 von 172 | −2 | 13 / 387 | 1 |
| 81 | Mittelalter | 115 | 69 | 1 von 377 | −25 | 27 / 459 | 1 |
| 121 | Frühe Neuzeit | 173 | 121 | 3 von 476 | −28 | 33 / 911 | 2 |
| 181 | Napoleon | 312 | 538 | 5 von 505 | −46 | 21 / 636 | 1 |
| 241 | Napoleon | 1287 | 1060 | 0 von 515 | −40 | 23 / 556 | 0 |
| 321 | Napoleon | 8900 | 1130 | 0 von 515 | −31 | 35 / 500 | 0 |

KI-Reiche wählen keine Stadtrollen (0 in allen Messungen). Techniken: Median ab Runde 221 bei 111 fest.

## Befunde
1. Epochen sind Kulisse: gleiche Oberfläche, gleiche Handlungen, gleiche Verträge. `EP_FOCUS` ändert nur Wahrscheinlichkeiten.
2. Spätspiel ohne Gegendruck: Unruhe verschwindet, Gold sammelt sich, Forschung endet.
3. Diplomatie: rund 20 Einzelknöpfe, Vorschau verrät die Antwort (`dpv`), Beziehungen sinken im Schnitt; kaum Vasallen, auch im Mittelalter.
4. Bauen: Stadtrollen liegen über 64 Gebäuden; die KI nutzt sie nicht; Boden, Waren, Volk und Lage zählen in der Wahl kaum sichtbar.
5. Systeme laufen nebeneinander (Hof, Glaube, Völker, Waren, Diplomatie), selten löst eines im anderen etwas aus.
6. Geschichtliche Brüche: Startwelt 1792 mit Hauptstadt Theben für das Russische Reich, „Persien“ in Griechenland, „Renaissance“ als neue Technik 1792, französischer Herrscher „Marco“.
7. Siegwege: Wirtschaft = Gold horten, das belohnt Nichtstun.
8. Oberfläche: eine dunkle Tafel mit Goldschrift, Haarlinien, Pillen und Kennzahlkästen für alles; Emojis als Symbole.

## Vorschlag Oberfläche: ein Gerüst, fünf Zeichenstile (erste Idee „Materialwelten“ verworfen, siehe Rückmeldungen unten)
Plätze und Bedienung bleiben in allen Epochen gleich, Material, Schrift, Bildtechnik und Wortwahl wechseln.
Antike: Wandputz, Marmor, Mäander, Fresko · Völkerwanderung: Holz, Eisen, Flechtband · Mittelalter: Pergament, Initialen, Wachssiegel, Buchmalerei · Frühe Neuzeit: Leder, Kartusche, Holzschnitt · Napoleon: Bütten, Kupferstich, Uniformtuch, Messing.
Entwürfe: `bilder/entwurf_*.jpg`, Werkzeuge `dev/pc/oberflaeche/`. Vorhandene Bilder werden per Rechnung umgezeichnet, keine neuen Aufträge nötig.
Außerhalb Europas später eigene Materialwelten auf demselben Gerüst.
Rückmeldung Moritz 23.12.: Rot auf Dauer zu viel, Napoleon zu grau. Zweite Fassung: Antike heller Putz, Rot nur als Akzent; Napoleon handkolorierte Stiche auf warmem Bütten.
Zweite Rückmeldung 23.12.: Materialnachahmung (Steinknöpfe, Rahmen, Relief) wirkt wie Anfang der 2000er, „drüber“; Napoleon farblich unrund.
Dritte Fassung (gilt): **Epoche nur durch Zeichnung, Schrift, Wortwahl und Bannerform.** Glatte ruhige Flächen, keine Rahmen, keine Materialtexturen, keine Reliefs, keine Verzierung an Knöpfen. Eine Akzentfarbe (Reichsfarbe) für Auswahl und Haupthandlung. Karten stehen frei auf der Landkarte, Jahr und Rundenende sind ein Knopf. Werkzeuge: `fig2.py`, `mock2.py`.
Status: freigegeben 23.12. („richtige Richtung“), eingebaut in v277.
