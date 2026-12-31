# Personen statt Posten (freigegeben 31.12.2026, umgesetzt auf Zweig `personen`)

Höchstens sechs Leute, die man kennt, höchstens eine Entscheidung alle zehn Runden. Nur freies Spiel, nur der Spieler; KI, Geschichten und Mehrspieler bleiben, wie sie waren. Schalter `PE_AN`.

## Was es vorher schon gab (nichts doppelt gebaut)
| Bestand | Teil | Heute |
| --- | --- | --- |
| Feldherren: Stufe, Gaben, Taten, Ehrentitel, Treue, Ehrgeiz, Putsch | 032, 062 | bleibt; Putsch eines Bekannten wartet auf das erste Vorzeichen (`peReif`) |
| Ämter: sieben Posten, Bewerber, Räte | 032, 072, 107 | bleibt, liegt am Hof hinter den Leuten |
| Statthalter: Auftrag, Kasse, Treue, Abfall, Statthalterkrone | 011, 072, 062 | bleibt; Abfall eines Bekannten wartet auf das erste Vorzeichen |
| Familie: Stammbaum, Erbe, Thronstreit, Gegenkönig, Exil | 033, 034, 041, 042 | bleibt; die Geschichten setzen nur `loyal`, `groll`, `dynExile` |
| Stände, Verschwörung, Ereignisketten | 088, 100 | bleibt; Ketten teilen sich den Takt mit den Personen |
| Wunsch, Makel, vertrösten, Rivale (v471) | 101 | Grundlage, erweitert |

## Regeln
1. **Wer:** zwei Feldherren, zwei Amtsträger, ein Statthalter, ein Verwandter. Beim Verwandten geht der Übergangene vor dem Erben. Wer die Rolle wechselt (Feldherr wird Statthalter), bleibt derselbe Mensch.
2. **Wesen:** Gesicht, Name, Herkunft je Kultur und Zeit, eine Stärke, ein Makel, ein Wunsch. Einer am Hof ist der alte Lehrer.
3. **Gedächtnis:** höchstens acht Einträge (`pe.g`): gegeben, verweigert, gemeinsame Siege, Kränkungen. Drei davon stehen am Hof.
4. **Takt:** eine Entscheidung je zehn Runden, gemeinsam mit den Ereignisketten. Vorrang: Verbitterte, dann was wiederkehrt, dann wer schon wartet, dann neue Geschichten; jede dritte neue Entscheidung ist ein Wunsch.
5. **Wiederkehr:** `peSaat(id, Runden, Kontext)` legt die Folge 13 bis 25 Runden später an, als Szene (`PE_G`, `folge`) oder als kurze Nachricht ohne Fenster (`PE_ECHO`, höchstens alle vier Runden).
6. **Treue in Worten:** `peNaehe`, `peVerhalten`, `peWorte`. Keine Treuezahl mehr am Hof, beim Statthalter, beim Feldherrn und bei der Familie (freies Spiel).
7. **Untergang mit Ansage:** verbittert nach zwei Absagen oder Kränkungen oder zweimal Vertrösten; bei Eitlen, Jähzornigen, Grausamen und Geizigen reicht eine Kränkung, die acht Runden lang niemand heilt; Gekränkte melden sich eher wieder. Erstes Vorzeichen sofort, zweites frühestens nach sechs Runden und erst nach einer Aussprache (oder 16 Runden), Bruch frühestens fünf Runden danach. Was mitgeht, begrenzt wie bisher `pk2Room`.
8. **Abschied:** kurze Würdigung im Buch und in den Meldungen, zwölf Runden ein Platz am Hof. 15 bis 21 Runden später steht der Sohn am Tor.
9. **Kein Text zweimal in 40 Runden** (`S.pe.used`, `S.pe.ts`).

## Neue Geschichte anlegen
In `101c` ein Eintrag `G('id',{b,ro,start,t,s,o})`: `start(p)` liefert den Kontext oder `null`, `o` sind drei Antworten mit `l` Name, `p` Preis, `d` Folge, `f` Wirkung. Mindestens eine Antwort ohne Preis. Folge mit `folge:1`. Danach die Lage in `personen_t.js` (Teil `geschichten`) ergänzen.

## Messen
`node -r ./cloud.js personen_mess.js epoche partien runden`. Vergleicht in jeder Runde denselben Stand mit und ohne die Wirkungen der Personen.
