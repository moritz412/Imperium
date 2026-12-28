# Deine Stadt wird echt (freigegeben von Moritz am 28.12.2026)

## Kern
Karte, Stadtseite und Schlachtstadt zeigen **denselben Ort**. Was du baust, steht dort. Was brennt, fehlt danach.

## Der Weg technisch: ein Stadtplan, drei Ansichten
1. **Stadtplan** `stadtPlan(pi)` (Kampagne): rechnet aus dem Spielstand eine kleine, feste Beschreibung: Saat des Orts, Kultur, Epoche, Größe, je Viertel Richtung und Stufe, Wahrzeichen, Festung, Schäden, Stimmung der Stände, Jahreszeit, Wetter. Gleicher Stand ergibt immer dieselbe Stadt.
2. **Schlachtkern baut daraus die Stadt** (`gelaende.stadt`): dieselbe Mauer und dieselben Gassen wie bisher, aber jeder Sektor bekommt die Häuser und den Hauptbau seines Viertels. Grundflächen bleiben, damit Kampf und Wege unverändert sind.
3. **Besuch** (`OPT.besuch`): derselbe Kern ohne Heere. Kamera auf Straßenhöhe, Antippen eines Baus öffnet die vorhandene Stadtkarte dazu. Kein zweiter Stadtbau, kein zweites Aussehen.

Übergang: Zoom auf die Stadt, Kamera taucht ab, Dunst deckt das Laden, die Straße erscheint. Lädt im Hintergrund, sobald die Karte nah an der Stadt ist.

## Leben
- 40 bis 80 Einwohner als vorhandene Figuren in ziviler Kleidung: gehen, stehen, tragen, handeln, je Viertel passend. Ziele aus dem Gassennetz, keine Kampfrechnung.
- Zustand statt Zahl: Hunger (leere Stände, Schlange am Speicher), Fest (Banner, Musik), Unruhe (Gruppen, Feuer am Markt), Belagerung (Tore zu, Vorräte, Wachen), Bau (Gerüst am Viertel).
- Menschen auch vor der Mauer auf Feldern und Wegen (Wunsch aus dem Chat).

## Stadtteil hinter dem Baumenü (Idee Moritz, 28.12.)
- Im Baumenü steht hinten das passende Viertel. Beim Bauen blendet es von vorher zu nachher über, dazwischen kurz ein Gerüst. Beim Ansehen eines Baus zeigt es die Vorschau.
- Kein Laden, kein 3D im Menü: fertige Standbilder aus demselben Stadtkern, je Viertel ein fester Blickpunkt, linke Bildhälfte ruhig für den Text. Das heutige Menübild steht sofort, das Viertelbild blendet ein, sobald es da ist.
- Probe Rom Antike: vier Viertel, zwei Richtungen, alle Stufen. Größe messen (Ziel unter 6 MB). Vor weiteren Kulturen entscheiden: Bilder mitliefern oder im Leerlauf auf dem Gerät rechnen und merken.

## Belagerung
- Sturm auf diese Stadt nutzt denselben Stadtplan. Zerstörte Hauptbauten kommen als Schaden in die Kampagne zurück: der Bau verliert eine Stufe oder ist einige Runden außer Betrieb, nie mehr als zwei Runden Einkommen (Regel vom 27.12.).

## Schritte
| Nr. | Inhalt | Aufwand | Probe-Kriterium |
| --- | --- | --- | --- |
| 1 | Stadtplan, Sektoren nach Vierteln, Hauptbauten, Rom Antike | M | zwei verschieden ausgebaute Rom-Stände sehen klar verschieden aus |
| 2 | Besuch: Kamera, Übergang, Antippen, zurück | M | ohne Menü hinein und heraus, unter dem Speicher einer Schlachtstadt |
| 3 | Einwohner und vier Zustände | M | Straße wirkt belebt, Rechenzeit unter der einer kleinen Schlacht |
| 4 | Sturm auf dieselbe Stadt, Schäden zurück | M | nach dem Sturm fehlt der zerstörte Bau beim Besuch |
| – | **Halt: Moritz spielt die Probe** | | |
| 5 | Mittelalter und Neuzeit, dann weitere Kulturen | L | |
| 6 | Kartenmodell der Stadt aus demselben Plan | M | |

## Risiken
- Speicher auf dem iPad: Besuch lädt keine Heere, spart also gegenüber der Schlacht. Karte und Stadt gleichzeitig ist der kritische Punkt, deshalb wie bei der Schlacht den gemeinsamen Zeichner nutzen und die Karte ruhen lassen.
- Zivile Figuren: vorhandene Körper mit neuer Kleidung, keine Waffen. Gemalte Gesichter brauchen den PC, sind aber nicht nötig.
- Nicht tun: Straßen ziehen, Einwohner verwalten, Pflichtbesuche, Boni nur durch Hinsehen.
