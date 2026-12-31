# Erobern: Welcher Hebel wirkt?

31. Dez. 2026 · zu `konzept_eroberung_epochen.md` und `messung_erobern_basis.md` · Spielregeln unverändert · echtes iPad nicht getestet

## Kurz
- **Keiner der Hebel macht das größte Reich deutlich größer.** Die Mediane liegen innerhalb der Streuung der Basis (Mittelalter 29–65 Orte, Napoleon 48–65).
- Am meisten Orte je Partie bewegen „Frieden mit ganzer Provinz“ und (nur im Mittelalter) „freie Orte schließen sich an“. Auch das verschiebt die Spitze kaum.
- **Empfehlung:** Mitfallen wie im Konzept und den Frieden mit ganzer Provinz bauen, weil der Spieler beides direkt sieht. Die übrigen Hebel nicht bauen. Von keinem größere Reiche erwarten.

## So wurde gemessen
- 16 Läufe zu je 10 Partien (Saaten 1–10), Start Mittelalter und Napoleon, je eine Epoche, alle Reiche vom Computer, GitHub-Runner.
- Regeln nur im Testbrowser überschrieben: `dev/tests/erobern_hebel.js` (mit `VAR=…` über `erobern_mess.js`), Auswertung `erobern_hebel_ausw.js`.
- Jede Variante außer der Basis enthält das Mitfallen (K).

| Kürzel | Regel im Test |
| --- | --- |
| K Mitfallen | Fällt die Provinzhauptstadt, fallen die Orte desselben Besitzers ohne eigenes Heer mit: sofort oder nach Frist je Epoche. Im Kernland nur offene Orte. Rückeroberung der Hauptstadt binnen 6 Runden gibt sie zurück. |
| 1 Kernland | Im Kernland gilt dieselbe Regel wie überall. |
| u Kleinreiche | Reiche mit höchstens 2 Orten geben ihre Orte in dieser Provinz an den Eroberer (nicht an Verbündete). |
| f Frieden | Ab Kriegsstand 30 erhält der Sieger im Frieden alle Orte des Verlierers in einer Provinz (nicht im Kernland). |
| o Freie | Freie offene Orte schließen sich jede Runde dem Besitzer der Provinzhauptstadt an. |
| v Verwaltung | Verwaltungsgrenze zusätzlich +6 je Epoche (Mittelalter +12, Napoleon +24). |

## Zahlen
Median über 10 Partien; in Klammern kleinster und größter Wert. „Zusätzlich“ = alle durch die Variante übertragenen Orte, geteilt durch die Hauptstadtfälle.

### Mittelalter
| Variante | größtes Reich, Orte | Anteil % | höchster Anteil % | zusätzlich je Fall | Reiche am Leben % |
| --- | --- | --- | --- | --- | --- |
| Basis | 46 (29–65) | 11,1 | 15,7 | 0 | 90,3 |
| K | 45 (41–53) | 10,9 | 12,8 | 0,6 | 87,9 |
| K + 1 Kernland | 44 (37–54) | 10,7 | 13 | 1 | 88,7 |
| K + u Kleinreiche | 44,5 (37–62) | 10,8 | 15 | 0,9 | 90,3 |
| K + f Frieden | 47 (39–55) | 11,4 | 13,3 | 3 | 87,9 |
| K + o Freie | 43 (33–53) | 10,4 | 12,8 | 6,2 | 89,5 |
| K + v Verwaltung | 44,5 (34–52) | 10,8 | 12,6 | 0,6 | 86,3 |
| K + 1, u, f, o | 48,5 (34–54) | 11,7 | 13 | 8,7 | 84,7 |

### Napoleon
| Variante | größtes Reich, Orte | Anteil % | höchster Anteil % | zusätzlich je Fall | Reiche am Leben % |
| --- | --- | --- | --- | --- | --- |
| Basis | 58 (48–65) | 11,2 | 12,5 | 0 | 79,7 |
| K | 64 (52–71) | 12,3 | 13,7 | 0,6 | 81,1 |
| K + 1 Kernland | 58 (51–72) | 11,2 | 13,9 | 0,7 | 83,1 |
| K + u Kleinreiche | 60,5 (50–66) | 11,7 | 12,7 | 0,8 | 81,8 |
| K + f Frieden | 63 (49–72) | 12,1 | 13,9 | 2 | 81,8 |
| K + o Freie | 60,5 (52–68) | 11,7 | 13,1 | 0,8 | 81,1 |
| K + v Verwaltung | 59,5 (55–77) | 11,5 | 14,8 | 0,8 | 84,5 |
| K + 1, u, f, o | 58 (45–74) | 11,2 | 14,3 | 2,3 | 81,8 |

## Je Hebel
- **K Mitfallen:** 0,6 zusätzliche Orte je Fall in beiden Epochen. Napoleon +6 Orte an der Spitze, Mittelalter −1. Befreiungen kommen vor (0,4 und 1,1 je Partie).
- **1 Kernland:** wenig mehr mitgefallene Orte, keine größeren Reiche. Den Schutz lassen.
- **u Kleinreiche:** 1 bis 1,5 Orte je Partie. Praktisch wirkungslos.
- **f Frieden:** rund 31–33 Orte je Partie, Spitze +2 (Mittelalter) und −1 (Napoleon) gegen K. Spürbar für den, der Frieden schließt, nicht für die Weltlage.
- **o Freie:** Mittelalter 83 Orte je Partie (Napoleon 2,6, dort gibt es kaum noch freie). Sie verteilen sich auf viele Reiche; die Spitze wächst nicht.
- **v Verwaltung:** keine Wirkung auf die Spitze. Die Verwaltungsgrenze ist in diesen Läufen nicht der Engpass.

## Was nicht gemessen ist
- **Der Spieler.** Alle Reiche führt der Computer. Wer gezielt Provinzhauptstädte angreift, kann mehr gewinnen als die KI.
- Vereinfacht: kein Zustand „besetzt“ mit weniger Steuern, keine Eingliederungsdauer, keine Koalition.
- Warum die Reiche nicht wachsen, wurde nicht untersucht. Als Nächstes prüfen: Angriffslust, Heerzahl und Belagerungsdauer der KI (vorsichtig).
- Antike, Völkerwanderung, Frühe Neuzeit: nicht gemessen. Gleiche Saat ergibt nicht immer denselben Verlauf.

## Fragen (Ja/Nein)
1. Mitfallen wie im Konzept bauen, mit geschütztem Kernland, auch wenn die Reiche dadurch nicht größer werden?
2. Zusätzlich den Frieden mit ganzer Provinz bauen?
3. Große Reiche der Computergegner als eigenes Ziel untersuchen?
4. Große Provinzen vorerst nicht teilen?
