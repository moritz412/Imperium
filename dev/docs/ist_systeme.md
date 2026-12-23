# Bestandsaufnahme Spielsysteme und Codeschichten – v288 (23.12.2026)

Grundlage: `/tmp/ist_v288.html` (Zeilennummern gelten dort, nicht in `dev/imperium.html`; dort nach Funktionsnamen suchen).
Belege: „Lauf“ = im Browser ohne Grafikkarte ausgeführt; „Code“ = nur gelesen. Nicht auf iPad getestet.

## 0. Strategie in Kürze
1. Erst reparieren, was eine Runde kaputt macht (Abschnitt 5, Nr. 1–3), dann aufräumen, dann Neues.
2. Regel „neu ersetzt alt“: Kein System gilt als fertig, solange alte Knöpfe, Rat-Regeln, Hinweise, Erklärtexte und Hilfe den alten Weg nennen.
3. Vor dem Weiterbauen die fünf Zusammenführungen (Abschnitt 3), jeweils ohne Regeländerung und mit Vorher/Nachher-Vergleich.
4. Alt-Code für KI, Geschichten und Mehrspieler (`landAn()`, `truAn()` = falsch) bleibt. Es gibt also zwei Regelwerke; jede Änderung in beiden Fällen prüfen.

## 1. Systemkarte (freies Spiel)
| System | Zweck | Wo | Handeln | Status |
|---|---|---|---|---|
| Stadtaufgaben (`ROLLEN`, 9) | Bündel aus Gebäuden, 3 Stufen | Provinzfenster, Rat | je Hauptort bis 3× je Epoche | neu |
| Einzelbau (Gebäude, Betriebe, Bauplätze, Warteschlange `P.q`) | Feinsteuerung, Waren | Verwaltung → „Einzelne Gebäude bauen“ | frei | alt, teils einziger Weg |
| Landausbau (`S.land`, v287) | Umland je Region als Ganzes | Reich → Regionen | 1 Wahl je Region, 2 Ausbauten | neu |
| Truppengebäude (`TRU_*`, v288) | 4 Gebäude statt Kaserne | Hauptorte, Aushebefenster | selten | neu, Kaserne-Regeln noch daneben |
| Ortsstufe Dorf–Metropole (`lvlOf`, `LVL_NEEDS`) | Plätze, Wachstum, Warenbedarf | Provinzfenster → „Land und Leute“ → Falte | je Aufstieg 1 Knopf | alt, kaum sichtbar |
| Burg/Stadt, Sonderweg (`KIND`, `SWAY`) | Ortsprofil | auf iPad ausgeblendet | automatisch | alt, halb entfernt |
| Bauvorlage (`P.tpl`), Profil (`P.prof`) | Automatik | Region/Provinz | – | alt |
| Statthalter | Ordnung, Regionskasse, Treue | Hof, Region | Ernennen, Pflege | alt; baut beim Spieler nicht mehr |
| Rat (`RAT_RULES`) | bis 3 Vorschläge | Rat-Karten, Hof → Rat | 0–1 je Runde | alt, Regeln teils veraltet |
| „Jetzt wichtig“ (`todoItems`) | Aufgabenliste | = Ratkarten ab 900×600 | jede Runde | 6 Schichten |
| Heer (Aushebung, Marsch, Feldherr, Schlacht) | Krieg | Karte, Heerfenster | jede Runde | Schlacht neu, alte wählbar |
| Forschung | Techniken, Epochenwende | Forschung | alle 2–4 Runden | gut |
| Diplomatie (Verhandlungstisch) | Verträge, Frieden | Diplomatie | bei Anlass | neu; Mehrspieler alt |
| Hof/Haus | Ämter, Familie, Stände | Hof | Ämter einmalig, Ereignisse | alt |
| Glaube, Völker | Ordnung, Angleichung | Hof | selten | alt |
| Wirtschaft/Waren/Handel | Lager, Routen, Kompanien, Anleihen | Wirtschaft | bei Mangel | alt |
| Handelsposten ALT (`posts`, `addPost`) | +6 Gold bei Handelspartner | Karte ⚖, Provinz, Wirtschaft → Handel | 1 je Partner | doppelt |
| Fuß fassen NEU (`S.fuss`) | Handelsposten oder Vorposten in Teilregion | Reich → Regionen | selten | doppelt (Name) |
| Kolonien (`canColonize`, ab Ep. 3), Lehen (`canFief`), Bundesgenossen, Lehnstreue, Ständetag, Nation, Koalition | Epochenregeln | Provinz, Hof, Reich, Diplomatie | epochenweise | neu als Zusatz; Lehen neben Statthalter |
| Wanderzüge (`S.zuege`) | Ansiedeln/abwehren | Karte, Hinweis | Ep. 1 | neu |
| Geheimauftrag (`GEH`) | ein verdeckter Auftrag | Hof, Provinz, Rat | alle paar Runden | neu über altem `AG_ACTS`; Agenten im Mehrspieler |
| Ereignisse | Wahlfenster | Rundenwechsel | ca. jede 2. Runde (Lauf) | gut |
| Ziele/Aufträge, Siege | Herrschaft, Kultur | Reich → Ziele | – | Goldsieg entfernt, Hilfe nennt ihn |

## 2. Kollisionen
| # | Stelle | Befund | Beleg |
|---|---|---|---|
| K1 | Burg oder Stadt | `canLvlUp` sperrt ab Stadt („Erst Burg oder Stadt wählen“), Hinweis fordert die Wahl, `sheetOrdnen` entfernt die Wahlkästen. 0 Knöpfe in Blatt und Stadtansicht (Lauf, 1180×820). Nur ein späterer Rollen-Abschluss (`rolleRunde`) oder Umland (`landRunde`) setzt den Typ | 8972, 26865, 28408ff |
| K2 | Aufstieg Dorf → Marktflecken | Hinweis erst ab Stufe 2 (`lvlOf(pi)>=2`), Rat-Regel `aufstieg` ebenso (`<2 continue`). Ein Dorf bei 100 % wird nie angeboten (Lauf) | 26860, `RAT_RULES` |
| K3 | Warenbedarf gegen Angebote | Rom braucht Tuch und Geschirr; keine Rolle und kein Landausbau am Start bietet Weberei/Töpferei an (`rolleKeys(rom,'werk')` = Mine, Steinbruch, Mühle; Lauf). Nur Einzelbau oder Einfuhr | 28251 |
| K4 | Statthalter | v287: bauen nicht mehr (`govRound` 27206). Trotzdem „bauen selbst“: `HELP.hof.gov` 27948, `RAT_SUB.gov` 28375, `HELP_ACT` govdir/govpot/govapp 24406ff, `profHtml` 8743, Text 9060, Epochentexte 14032f | Code |
| K5 | Kaserne | Rat `kaserne`: „ohne Kaserne II keine Geschütze“; für den Spieler gilt jetzt das Zeughaus. Forschungstext „Öffnet Kaserne III“ (8170), Heeres-/Rat-Texte ebenso | 27318, 28750 |
| K6 | „Handelsposten“ dreifach | alter Posten, `FUSS.handel`, Ereignis `haendler` („Handelsposten finanzieren“ = +10 % Steuern, 17924). Kompanie zählt nur alte Posten (`compBase`) | 18701ff, 28786 |
| K7 | Einzelbau gegen Stadtaufgabe | Rat schlägt Einzelbauten vor (Mauern, Tempel, Doktrin, `voll`, `bauplatz`), auch in Umland-Orten. Nur `ratListe` filtert schwache, `openRat` zeigt alle | 27303ff, 28377 |
| K8 | Bauvorlage | UI bei `landAn()` versteckt, `newRound` baut aber weiter nach `P.tpl` aus alten Ständen (ohne Statthalter) | 9295, 19979 (Code) |
| K9 | Regionsbonus | Leiste: „ganz“ +12 % (`REG_TAX`), „unvollständig“ verspricht 15 % | `showRegion` |
| K10 | Hilfe | „3 Bauplätze, Hauptstädte 4“ (gilt `slotsOf`: Stufe+1 …), „Agenten“, „Wirtschaft: 20.000 Gold“; kein Wort zu Ortsstufe, Aufgabe, Land, Truppengebäuden | `openHelp` 24693ff, `checkVictory` |
| K11 | Geheimauftrag-Hinweis | `gehPlan` überschreibt den Text `t` mit der Dauer; der Ratvorschlag heißt „6“ (Lauf) | 28307, 28314 |
| K12 | Sortierung | `todoItems` sortiert in der Basis; später angehängte (Land, Fuß, Zug, Schwerpunkt) stehen hinten und fallen aus den drei Ratkarten. Wanderzug hat keine Priorität | 28650, 28745, 28801 |
| K13 | Völker-Truppen | Wrapper 28762 ruft bei `truAn` das Original nicht mehr; die Ortsbindung aus 23655 (`vmVarHere`) entfällt | Code, nicht im Lauf geprüft |

## 3. Codeschichten
- Zwei Hauptteile: `schlachtKern` (2101, 4904 Z., erzeugt per `sync_schlacht.js`, nicht direkt anfassen) und der Spielblock 7007–27879; danach Nachträge bis 28805.
- 184 Neuzuweisungen an 121 deklarierte Funktionen: 179 Verkettungen, 5 Vollersatz (`dynHeir` 17410, `kidWed` 17455, `dynTreeHtml` 17520; Originale bei 15031/15125/15170 sind tot; `f`/`miss` Fehltreffer). 167 Zeilen `{const _x=`.

| Funktion | Hüllen | Zeilen |
|---|---|---|
| `todoItems` | 6 | 23588, 23615, 23930, 28650, 28745, 28801 |
| `provIncome` | 5 | 23419, 23552, 28198, 28718, 28790 |
| `runEvents` | 5 | 15166, 17438, 18145, 23346, 23781 |
| `scenNeed` / `scenChoice` | 5 / 5 | 11071ff / 13345ff |
| `renderSheet` | 4 | 28334, 28457, 28602, 28648 |
| `doEpoch` | 4 | 23513, 23614, 28232, 28680 |
| `orderParts` | 4 | 23802, 28199, 28669, 28719 |
| `succeed`, `famHtml`, `dynRival`, `cbOf` | je 4 | 15054/15089/15130/18443 ff |
| `rolleKarte` | 3 | 28599, 28737, 28799 |
| `declareWar`, `dynRound` | je 3 | 13814…, 15165… |

- 2 Hüllen u. a.: `canRecruit`, `recruitCost`, `makePeace`, `pk2Round`, `faithRound`, `openDiplomacy`, `polHtml`, `integHtml`.
- Reihenfolgefallen: K12, K13; `landHtml` wird per DOM nachbearbeitet (`.lreg>section` nach Index, 28800); `rolleKarte`-Hülle ändert HTML per regulärem Ausdruck; `sheetOrdnen` sucht Elemente per Klasse/Text (`/^Grenzt an/`) und löscht dabei (K1).
- Doppelt definiert: `regTax` (17419 Regentschaft, 27154 Region; die zweite gewinnt, die erste ruft niemand; Lauf: `regTax({rg})` = 0).
- Ohne Aufruf (Namenssuche): `tierReq`, `vicGold`, `adminParts`, `techOpensList`, `openBooks`, `seaClose`, `startWorld`, `heatCol`, `mdlLoad`, `flussHoehe`, `lauerAn`, `hnPct`, `hnFabOn`. Vor dem Löschen Tests durchsuchen.
- Größte Funktionen (Zeilen): `buildHero` 276, `figuren` 181, `buildWorld` 191, `kampfTick` 147, `renderSheet` 136, `openEconomy` 119, `titleSet` 98.

### Fünf Zusammenführungen vor dem Weiterbauen
| # | Was | Wie | Absichern |
|---|---|---|---|
| Z1 | Hinweise: `todoItems`-Hüllen, `ratListe`, `RAT_SUB`, `PR` | eine Liste von Gebern, eine Sortierung, jede Art mit Priorität und Ziel | neuer `hinweise_t.js` (15 Runden Rom, Liste je Runde vorher=nachher, jeder Eintrag Text); `land_t`, `pk2_t`, `vm_t` |
| Z2 | Provinzfenster: `renderSheet` ×4, `sheetOrdnen`, `rolleKarte` ×3, `renderCityPanel` | Abschnitte benannt zusammensetzen statt nachträglich umräumen | neuer Test „jede `data-act`-Aktion erreichbar“ je Stufe 1–5, eigen/fremd/Umland; `oberflaeche_t`, `rollen_t`, `land_t` |
| Z3 | Aushebung: `canRecruit`, `truFehlt`, `recruitCost`, `variantsNow`, `recMax` | eine Regelfunktion mit Begründung | `truppenbau_t`, `vm_t`, neuer Fall Völker-Truppe außerhalb ihres Orts |
| Z4 | Erträge/Werte: `provIncome` ×5, `orderParts` ×4, `garMax`, `slotsOf` | Beitragsliste wie `orderParts` | Abzug aller Provinzwerte je Testwelt vor/nach (identisch); `sys_t`, `sold_t` |
| Z5 | Rundenwechsel: `newRound`, `runEvents`, `doEpoch`, `pk2Round`, `faithRound`, `epSysRound`, `succeed` | eine geordnete Liste von Schritten | fester Zufallswert, `partie_lauf.js 80` und `partie_epochen.js 320` Zustand vor/nach; `smoke` |

Allgemein: Die Tests `bed1–3`, `menu`, `help`, `help2`, `reach`, `jw`, `karten2` prüfen laut BACKLOG noch die alte Oberfläche; vor Z2 anpassen oder streichen.

## 4. Erste 15 Runden Rom (Lauf, `newGame('rom')`)
Spielweise: Forschung billigste, Rat angenommen, Aufgaben und Aufstiege sobald bezahlbar, Ereignisse erste Wahl, Heere nur gegen schwache freie Nachbarn. Ein Lauf voll; zwei Gegenläufe (aktiv 10, passiv 19 Runden, Abbruch im Schlachtdialog).

| Rd. | Angebote (Arten) | eigene Handgriffe + Ereignis/Angebot |
|---|---|---|
| 1 | 6: Heer, Forschung, Städte ohne Aufgabe, Statthalter, Ämter, Schwerpunkt | 4 + Einführung |
| 2 | 7: neu „Roma braucht Tuch“ | 1 |
| 3 | 8: Rat Forschung, Bericht | 2 |
| 4 | 8: neu Geheimauftrag, Fuß gefasst | 0 |
| 5–8 | 7–9 | 1+1, 0+1, 1, 0 |
| 9–11 | 9, 5, 6 | 3+1, 2+1 (erster Aufstieg), 1+1 |
| 12 | 4: Rat „Tuch einführen“ | 1 · **Roma verfällt zum Dorf** |
| 13–15 | 6–7 | 1+1, 0, 2+1 |

- Im Schnitt 6,9 Einträge je Runde. Dauergäste: Ämter 15/15, Statthalter 15/15, „braucht Waren“ 13, Schwerpunkt 12 (reine Info), Heer 12, „Fuß gefasst“ 8.
- Echte, lohnende Wahlen (meine Einschätzung): Forschung (5), Aufgabe/Stufe (etwa 5), Ereignisse (etwa 5), Eroberung, Landbestimmung. Rund 1–2 je Runde; Runden 4, 8, 14 ohne Handgriff außer Marsch.
- Roma startet als Marktflecken, Versorgung 33 %, Wachstum 25 → 0 in 5 Runden; nach 8 Runden bei 0 Abstieg. In allen Läufen, die so weit kamen (aktiv 15, passiv 19), Ende Runde 12. Bauplätze danach 5/4.
- Reate/Olbia: Dorf → Marktflecken. Bedingungen: Wachstum 100 (bei guter Versorgung +9 je Runde, ab 25 also 9 Runden), Holz 20 + Stein 10 (rund 45–80 Gold), 2 Runden Ausbau, kein Typ nötig: etwa 12 Runden, nur wenn man selbst in der Provinz den Knopf findet (K2). Danach Versorgung 33 %, Wachstum 0, Abstieg etwa 8 Runden später (Pendel).
- Erklärt: nur in der zugeklappten Siedlungs-Falte unter „Land und Leute“ und im Wirtschaftsfenster (Siedlungen). Hilfe: nichts. Der Hinweis „braucht Tuch“ öffnet die Wirtschaft, nennt keinen Bauort und verschweigt das Geschirr.

## 5. Die 12 größten Schwächen (Spielersicht)
| # | Schwäche | Vorschlag |
|---|---|---|
| 1 | Hauptstadt verhungert ohne verständlichen Grund und wird Dorf | **erklären + ändern:** Schonfrist am Start oder Startversorgung; Hinweis mit Knopf „Weberei in Roma / Schäferei in Reate / einführen“; Warenbetriebe in Aufgaben/Landausbau |
| 2 | Burg/Stadt verlangt, aber nicht wählbar (K1) | **streichen:** Typ folgt automatisch der Aufgabe, Sperre und Hinweis weg |
| 3 | Dorf wächst, niemand bietet den Aufstieg an (K2) | **ausbauen:** Aufstieg ab Stufe 1 als Karte mit Bild, oder automatisch |
| 4 | Vier Bausprachen (Aufgabe, Einzelbau, Land, Ortsstufe) an drei Orten | **zusammenlegen:** eine Regionsseite; Einzelbau nur als „Mehr“; Rat spricht in Aufgaben |
| 5 | Texte erklären alte Regeln (K4, K5, K9, K10) | **erklären:** ein Durchgang Hilfe/`HELP_ACT`/Rat, Test auf verbotene Wörter („Agent“, „Kaserne II“, „bauen selbst“) |
| 6 | Dauerhinweise, die man nicht loswird | **zusammenlegen:** nur bei Änderung zeigen, „gesehen“ merken; Ämter/Statthalter in eine Karte |
| 7 | Neue Dinge verschwinden hinter „weitere“ (K12) | **zusammenlegen** (Z1) |
| 8 | Zwei bis drei „Handelsposten“ (K6) | **streichen:** alten Posten in „Fuß fassen“ überführen oder umbenennen; Ereignis umbenennen |
| 9 | Statthalter nach v287 ohne klare Aufgabe, daneben Lehen und Landausbau | **zusammenlegen:** ein „Wer hält die Region“ (Statthalter/Lehnsmann) auf der Regionsseite |
| 10 | Geheimauftrag-Vorschlag zeigt eine Zahl (K11) | Fehler beheben (Feld umbenennen) |
| 11 | Ruhige erste Runden: wenig zu entscheiden, viel zu lesen | **ausbauen:** ein geführter Faden (Versorgung → Aufstieg → neuer Bauplatz) |
| 12 | Systeme laufen nebeneinander, Spätspiel ohne Gegendruck (ältere Messung `gesamtbild.md`, hier nicht neu gemessen) | **ausbauen erst nach 1–9**; keine neuen Nebensysteme davor |

Nebenbefunde für die Balance: Ereignisse und Schlachten wurden automatisch beantwortet; Zahlen sind Einzelläufe, keine Messreihe.
