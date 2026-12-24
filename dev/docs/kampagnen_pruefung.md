# Prüfung der historischen Kampagnen (24.12., Zweig `kampagnen`, Stand v349)

Test: `dev/tests/kampagnen_t.js` (208/208). Er startet alle 34 Kampagnen, erfüllt jede Aufgabe **künstlich**,
wählt jede Entscheidung einmal an, prüft Bauziele mit `canBuild` und lässt 30 Runden ohne Spielerhandeln laufen
(KI zieht, Angriffe berechnet). Das ersetzt kein Durchspielen. Nicht getestet: echtes iPad, Aussehen der neuen
Fenster, Balance der neuen Entscheidungen.

## Für alle Kampagnen
| Gefunden | Behoben |
|---|---|
| Start tief im Minus (Dörfer, wenig Steuern, voller Sold): Temüjin −129, Mongolen −117 Gold je Runde | Liegt der Start unter −20, tragen „Heimat und Hausschatz“ den Fehlbetrag als festen Betrag (höchstens den jetzigen Sold). Zeile im Haushalt. |
| Bauziele an Orten, die dafür zu klein sind (Bibliothek, Mauern, Spital brauchen eine Stadt) oder ohne freien Bauplatz | Beim Schritt wächst der Ort auf die nötige Größe; ohne Bauplatz kommt je Vorhaben einer dazu. |
| Protokollzeile „erfüllt. .“ ohne Belohnung | Berichtigt. |

## Je Kampagne
| Kampagne | Gefunden | Behoben | Verbessert | Offen |
|---|---|---|---|---|
| Augustus | keine Entscheidung | | Testament des Antonius, Veteranen, Cäsarion | |
| Cuauhtémoc | keine Entscheidung | | Verbündete (Tlaxcala/Tribut), eiserne Waffen | |
| Hundert Tage | keine Entscheidung | | Zusatzakte, Grouchy | |
| Süleyman | keine Entscheidung | | Ritter von Rhodos, Brief aus Frankreich | |
| Mansa Musa | keine Entscheidung; Gelehrte brauchen einen Bau in Niani, stand nirgends | Zieltext, längere Frist | Gold in Kairo, Prinzen von Gao | |
| Yi Sun-sin | keine Entscheidung | | Felder/Geschütze, dreizehn Schiffe (Flottenverlust kommt jetzt mit diesem Schritt) | |
| Naresuan | keine Entscheidung; Start −100 | Heimat-Sold | säumige Feldherren, Portugiesen/Manila | |
| Portugal | drei Faktoreien erst ab 8 Provinzen möglich; Start −45 bis −52 | +1 Faktorei-Platz, Heimat-Sold | | |
| Haudenosaunee | „Bündnis mit europäischer Macht“ zählte jedes Bündnis | nur Niederlande, Frankreich, England | | |
| Harun | Gelehrte: Frist zu knapp (15 Runden Abstand) | längere Frist | | |
| Nürnberg, Berlin | Bauziele, Start im Minus | siehe oben | | ohne Handeln Stadt bzw. Heer nach rund 23 Runden weg |
| Nobunaga, Kublai | Mauern brauchen eine Stadt; Nobunaga −46 | siehe oben | | |
| Kleopatra | Alexandria ohne freien Bauplatz | zusätzlicher Bauplatz | | |
| Temüjin, Mongolen, Venedig, Ostindien, Atahualpa | Start im Minus | Heimat-Sold | | |
| Kaleb, USA | ohne Handeln Hauptstadt nach 12 bzw. 10 Runden verloren | nicht geändert | | Moritz entscheidet |
| Cäsar, Republik, Hannibal, Karl, Wikinger, Aksum u. a. übrige | Kette läuft durch | | | Kurzprüfung, nicht inhaltlich überarbeitet |

## Weiteres
- Die neuen Schritte haben keinen Sprecher und nutzen vorhandene Bilder. Die alten Sprecher-Schlüssel bleiben gleich.
- `D.img` von Portugal, Ostindien, Akbar, Pachacútec, USA zeigt auf fehlende Bilder. Sichtbar ist `sc_<id>`, daher nicht geändert.
- Headless meldet in mehreren Partien „Baukasten Error: kit0/kit1“, „Kartenfigur …“ (Grafikpakete). Der Test blendet das aus, nicht untersucht.
- Andere Tests: `kapitel_t.js` 9/9, `hn1_t.js` 57/57, `hn4_t.js` 39/39. `hn2_t.js` und `hn3_t.js` hatten je einmal einen
  FAIL bei einem streuenden Messziel und liefen beim Wiederholen grün (45/45, 38/38).
  `rm_kampagne_t.js`, `vk_kampagne_t.js`, `hn_kampagne_t.js`: nicht ausgeführt.
