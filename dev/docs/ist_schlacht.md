# Bestandsaufnahme Echtzeitschlacht, Bewegung, Klang (23.12.2026)
Quelle: `dev/proto/schlacht_spiel.html` (wird parallel geändert, deshalb Funktionsnamen statt Zeilen). Gemessen mit `/tmp/ist_schlacht/clips*.js`
(Rom gegen Karthago und gegen Makedonien, KI auf beiden Seiten, ohne Bild, Stichprobe 0,25 s, 2–3 Läufe je Gefecht) und `mess.py` (ffmpeg).
**Nicht geprüft:** Höreindruck (nur Code und Messwerte), iPad, Bildraten, Kampagnenfassung mit `OPT.musik`.

## 1. Ablauf eines Zusammenstoßes
| Phase | Code / Werte | Was man sieht | Gleichförmig, weil |
|---|---|---|---|
| Anmarsch | `ki`, `bewegen`, `slotPos`; walk 1,3–1,4, run 3,6–4; `sJit` 0,88–1,12; Versatz ±0,25 m | Blöcke im Raster gehen oder laufen | alle gleich groß; 2 Geh- und 2 Lauf-Varianten; keine Führung, keine Rufe unterwegs |
| Zögern | gibt es nicht | ohne Halt in den Gegner | Lücke im Ablauf |
| Aufprall Fußvolk | `beginEngage`: ab 6 m (`KONT_R`), `sDelay` 0–0,3 s, `stoss` nur wenn gelaufen: Kriegsgeschrei, Moral −3 | kein Einschlag: `linienAnker` bremst auf Abstand der ersten Glieder | kein Geräusch, kein Ruck, Testudo, Sarissa und Kelten kommen gleich an |
| Aufprall Reiter | `aufprall`: ab 5,2 m/s; Speere vorn halten 52–92 % | Sturz, Rückstoß, Steigen | einzige Stelle mit echtem Einschlag |
| Linie | `LEINE` 1,7/1,15/0,6/0,45 m, `LTAKT` 1,85, `LSCHILD` 0,84; Schlagtakt (1,1–1,8 s)×1,85 | vorn Einzelhiebe, hinten Warten und Nachrücken | viel Trippeln an der Leine (unten) |
| Atempause | `linienTick`: Ringen 16–26 s, Pause 5–7 s, `abloesen` | Linien lösen sich auf etwa 3 m | selten: 3 (Karthago) bzw. 6 (Makedonien) je Schlacht (`zaehler.pausen`) |
| Ermüdung | `sFat`: Tempo −25 %, Angriff/Abwehr −40 %, Takt +40 % | praktisch nur etwas langsamer | keine Haltung, kein Laut |
| Weichen | `u.pr` > 0,1 drückt den Anker zurück; `rueckweichen` nur ohne Linie | Block rutscht rückwärts | kein Stolpern, kein Schildheben |
| Flucht | `floh`: Moral < 25, alle binnen 0–0,7 s, Richtung ±25°; `soldatWeg` | ganzer Block dreht zugleich um | kein Wanken vorher, nichts fällt weg, ein Fluchtclip, kein Jubel der Gegner |

Zeiten: erster Kontakt 10 s / erste Flucht 17–19 s (Karthago), 14 s / 42–59 s (Makedonien); Schlacht 124–402 s.
Im Zustand „Kampf“ bewegen sich 57–63 % der Männer schneller als 0,3 m/s; je Mann 0,76 Clipwechsel je Sekunde. Das dürfte das „Gepralle“ mit ausmachen
(Vermutung aus Zahlen und `figuren`: Totzone nur 0,18 m, dazu Abstandsschieben `SEP`).

## 2. Clips: Häufigkeit (Starts je Schlacht, Mittel aus 3 Läufen, K = Karthago / M = Makedonien, Fußvolk und Reiter getrennt)
| Gruppe | Clips K / M |
|---|---|
| Gehen/Stehen | gehen 8536/7425 · kampf_bereit 5188/4422 · gehen_b 2500/1832 · stehen_bereit 2037/2000 · laufen 1694/1067 · laufen_b 739/608 · draengen 1262/1323 |
| Pike | gehen_sarissa –/3245 · sarissa_bereit –/3136 · sarissa_stoss –/857 |
| Angriff (Fuß) | stoss_speer 593/593 · ueberkopf 350/361 · schild_stoss 241/237 · schlag_c 226/208 · schlag_a 125/110 · tiefstich 122/108 · schlag_a_b 79/79 · schlag_b 75/67 · schlag_b_b 48/48 |
| Abwehr/Treffer | abwehr_schild 731/1089 · parade 241/369 · ausweichen 178/301 · treffer 240/326 · stolpern 64/34 · schild_hoch 237/235 |
| Fernkampf | schleuder 825/– · bogen –/660 · speerwurf 62/144 |
| Selten | bruell 6/12 · niederstoss 8/8 · testudo vorn/dach/seiten 82+34+8 / 95+73+15 · jubeln 102/82 (nur am Ende) |
| Reiter | reiten 1155/1285 · lanze_gesenkt 443/427 · Hiebe/Stöße 30–200 · treffer 207/252 |
| Tode (2 Läufe) | vorn 91/58 · hinten 49/49 · dreh 56/40 · langsam 32/27 · wurf 39/12 · knie 17/18 |
| Nie | **nachsetzen** (liegt in allen Menschen-Paketen, im Spiel nicht in `CN`) · stehen · stehen_b nur Aufstellung · Pferd/Elefant nicht gezählt |

Zeitanteil im Kampfzustand (K): gehen/gehen_b/laufen ≈ 47 %, kampf_bereit 22 %, reiten 15 %, alle Angriffsclips zusammen ≈ 7 %, Abwehr ≈ 3 %.

## 3. Gattungen und Epochen: Unterschiede im Verhalten
| Wer | Eigenes Verhalten | Sonst nur Zahlen/Aussehen |
|---|---|---|
| Schwert | `ai` spät/sturm (`ans` ≥ 1,6 stürmt); Hastati/Legion: Testudo, Salve | Kelten, Iberer, Legion kämpfen mit denselben Clips und Takten |
| Speer | stoßen aus hinteren Gliedern, halten Reiter; Schildwall | Triarier, Libyer, Hopliten optisch gleiches Ringen |
| Pike (`sar`) | gesenkt unter 40 m, drei Glieder stechen | beim Aufeinandertreffen keine eigene Szene, kein eigener Klang |
| Fernkampf | `fernKI`: plänkeln, weichen; Muskete: Salve, dann Bajonett | Bogen und Schleuder verhalten sich gleich |
| Reiter | `reitKI`: Flanke suchen, lösen, neu anreiten; Aufprall, Keil | alte Kampfform ohne Linie; Hufe verstummen im Nahkampf |
| Elefant | Stampfen, Trampeln, Panik, Furcht | |
| Geschütz / Sturm | eigene Bedienung; `sturmKI`, Leitern, Tor | |
| Epochen | ab Neuzeit Pulver (Salve, Bajonett, Pulverdampf, Rührtrommeln) | Antike bis Spätmittelalter: gleiche KI, gleiche Linie, gleiche Bewegungen |

## 4. Klang
### 4.1 Geräusche (`const TON`; Anzahl × Dauer; Anteil unter 300 Hz)
| Art | Dateien | <300 Hz | Auslöser (Mindestabstand) |
|---|---|---|---|
| klirren / schild | 8×1,2 / 6×2,0 s | **6 / 10 %** (>2 kHz: 66 / 59 %) | Parade (0,07 / 0,09 s) |
| schildstoss / speer | 4×2,0 / 3×1,8 s | 37 / 60 % | Treffer ohne Tod (0,2 / 0,15 s) |
| treffer / tod | 6×2,0 / 6×1,5 s | 50 / 1 % | nur 30 % / 25 % der Ereignisse (0,9 / 2,2 s) |
| reiter_aufprall | 3×3,1 s | 83 % | nur Reiter |
| kriegsgeschrei / horn | 4×4,2 / 4×2,7 s | 2 / 0 % | stürmender Angriff / Beginn, Flucht |
| wurf, schleuder, pfeil, pfeil_treffer | 3, 3, 4, 4 × 0,6–2 s | 6–64 % | Schuss, Einschlag; Fehlschuss stumm |
| muskete, kanone, katapult | 5, 3, 2 × 1,5–3,4 s | 29–90 % | Schuss |
| Pferd/Elefant | wiehern 4, pferd_tod 2, trompete 4, panik 2, tod 2 | 0–71 % | Ereignis |
| feldherr_ruf, anfeuern_jubel, flucht, sieg_jubel | 3, 2, 1, 2 × 3–10 s | 1–51 % | Fähigkeit, Flucht, Sieg |
| Sturm | ramme 3, mauer_treffer 3, sturz 2, tor 1, leiter 2, glocke, gong, donner 2, feuer | | Sturm/Wetter |
| **ruestung** | 4×2 s | 9 % | **wird geladen, nie abgespielt** |

Teppiche (Schleifen, 7–10 s): kampflaerm_nah 3 (4 % <300 Hz, RMS −25 dB), kampflaerm_fern 2 (63 %, −18 dB), marsch 2, sturm 2, wind 2, wiese/wald/wueste/kueste/fluss/regen je 1,
hufe_galopp 2 / trab 1, elefant_schritte 1, trommel_marsch/krieg je 1. `ambStart` wählt **einmal** eine Variante und wiederholt sie die ganze Schlacht.

### 4.2 Mischung und Raum
- Höchstens 12 Einzelstimmen (`POLY`), dazu Teppiche, Hufe je Reitereinheit, 1–2 Musikstücke. Ein Kompressor, kein Nachhall-Bus.
- Raumklang vorhanden: Panorama, Abfall (1−d/R)^1,4, Tiefpass ab 60 m, Laufzeit bis 0,9 s, Tonhöhe ±8 %. Hörweite 60 m + 0,3×Kameraabstand um das Blickziel.
- Ereignisse je Sekunde (vor Drosselung/Hörweite), K / M: schild 3,1/4,4 · klirren 1,55/1,54 · speer 0,5/0,95 gegen treffer 1,75/1,3 (×0,3) · tod 1,07/0,96 (×0,25).
  Also etwa 5–7 helle Klicks je Sekunde gegen unter 1 Stimme. **Das erklärt „Geklimper“** (gerechnet, nicht angehört).
- Schichten: Ferne = `fern`-Teppich; Mitte = Waffen-Einzelschläge; Nähe = fehlt fast (kein Keuchen, Ächzen, Körperfall, Verwundete, Zurufe, Schritte Einzelner).
- Nah-Teppich ist leiser als der Fern-Teppich und ohne Tiefen; ihm fehlt „Körper“.

### 4.3 Musik
24 Dateien à 101,7 s, meist 60–99 % Energie unter 300 Hz, RMS −18 bis −21 dB. Zustände ruhe, aufmarsch, kampf, hoehepunkt, sieg, niederlage; Blende 3,5 s; −28 % im Getümmel.
`MAXM`=7 (Doku sagt 10): auf der Testseite werden `kampf_2`, `kampf_3`, `hoehepunkt_2`, `sieg_2`, `*_2` **nie geladen** (aus Ladereihenfolge gelesen).

## 5. Bilder (`/tmp/ist_schlacht/`, Software-Rendering, angesehen)
`1_anmarsch`, `2_aufprall` (11 s, Block noch im Marsch), `3_linie_nah` (Gedränge, gleiche Posen, Elefant vor der Kamera), `4_flucht` (Block läuft geschlossen davon), `5_pike_linie` (38 s, Rom rückt an, Phalanx noch abseits).
Eine ruhige, ausgebildete Frontlinie in Nahsicht ist nicht erwischt.

## 6. Maßnahmen (Rang nach Wirkung je Aufwand) — alle ohne PC/KI-Dienst, außer 11 und 12
1. **Entklimpern** (`EV`, `TON_ANTEIL`, `spiele`): klirren/schild t 0,2 s, v 0,5, Tiefpass 4–5 kHz, Tonhöhe 0,85–1,0; treffer Anteil 0,6, t 0,35 s; jede Parade mit leisem dumpfem Stoß.
   Wenige Zeilen. Balance: keine. Leistung: keine (POLY bleibt).
2. **Körper- und Nahschicht per Skript** (neues `pc/ton_nah.py` wie `ton_sturm.py`): `koerperfall` (8), `aufprall_linie` (4), `schild_dumpf` (6), `schritt_nah` (6), Bett `gedraenge_tief` (3, tiefes Rauschen + Stöße
   + tiefer gelegte Schnipsel aus vorhandenen treffer/schild); `ruestung` endlich beim Marsch nahe der Kamera. Risiko: synthetisch klingende Körper, Anhören nötig; +1–2 MB, mehr Dekodierzeit.
3. **Teppiche und Musik lebendig** (`ambStart`, `teppiche`, `MAXM`): alle 8–15 s auf eine andere Variante überblenden, Lautstärke atmen lassen, Nah-Teppich anheben; kampf_2/3 nachladen (alte freigeben).
   Risiko Speicher auf dem iPad (je Stück rund 20 MB laut `schlacht_ton.md`).
4. **Zappeln abstellen** (`figuren`, Clipwahl): unter 0,45 m/s im Kampf `kampf_bereit`/`draengen` statt `gehen`; hinten größere Totzone; `CLIP_HALT` 0,6 s. Erst nur Clipwahl (Balance keine),
   dann Totzone (Balance prüfen mit `tests/schlacht_rechnen.js`).
5. **Aufprall des Fußvolks** (`beginEngage`, `linienAnker`): Ereignis `aufprall_linie`, erstes Glied 1 Schritt Ruck + `stolpern`/`schild_stoss`, Staub. Je Gattung: Kelten einzeln vorprellend (Streuung `sDelay`), Römer
   Schildstoß gemeinsam, Hopliten Schieben (`draengen`, Knirschen), Pike Stocken an den Spitzen (Stangenklappern), Reiter gegen Plänkler Durchbruch. Nur Darstellung: Balance keine; Positionsruck: gering.
6. **Individualität ohne neue Clips** (`instSchreiben`-Aufruf, `figuren`): Größe 0,93–1,06 je Mann; Phase/Tempo der Bereitschaft streuen; hinten gelegentlich `bruell`, `jubeln`, `schild_hoch`; `nachsetzen` beim
   Verfolgen/Vorrücken einsetzen; einzelne Vorkämpfer kurz aus der Reihe. Balance: keine (Clips nur im Leerlauf). Leistung: vernachlässigbar.
7. **Zögern vor dem Kontakt** (`linienAnker`/`bewegen`): bei 8–14 m 1–3 s Tempo ×0,3, Schlachtruf, Schild an Schild; Rekruten länger, Veteranen kurz, Sturmtrupp (`ai`=sturm) gar nicht, Phalanx stetig;
   kurz vorher Musik leiser (`TON.dicht`). Risiko Balance mittel (Pilum, Ansturm, Befehlsgefühl).
8. **Wanken statt Umschalten** (`floh`, Moralbereich 25–35): hintere Glieder drehen sich um, einzelne lösen sich; Flucht von hinten nach vorn über 0–2,5 s; Sieger rufen (`jubeln`, `anfeuern_jubel`);
   liegen gelassene Schilde als Instanzen. Balance mittel (spätere Flucht = mehr Verluste), Leistung gering.
9. **Neue Clips in `pc/figur2/mehr.py`** (`NEU`, `CN`, `CN_ERSATZ`; `koerper_eu.npz` liegt in der Cloud): `schild_schlagen`, `zurueckweichen_gedeckt`, `keuchen`, `verwundet_knien` (Schleife), `aufhelfen`,
   `fliehen_b` (Blick zurück), `rufen_zeigen` (Anführer), `ringen_schild`, zwei weitere Tode. Aufwand groß (ansehen nötig). Leistung: größere Animationstextur.
10. **Atempause spürbar** (`linienTick`): früher (`ringZ` 9–15 s), `keuchen`, Verwundete bleiben liegen und stöhnen, Zuruf zum neuen Ansturm. Balance hoch (Verlustrate ändert sich): messen.
11. **Menschliche Stimmen** (braucht PC: AudioGen/XTTS): Befehle je Volk, Schmerz, Keuchen, Sprechchöre, Murmeln vor der Schlacht, je 6–12 Varianten. Ohne PC nur Behelf durch Schichten/Stimmen der vorhandenen
    Schreie. Per Skript nicht glaubwürdig erzeugbar. Balance keine, Speicher +.
12. **Musik in Schichten** (braucht PC: MusicGen): Anspannung, Einschlag, Kipppunkt als eigene Stücke oder Stinger (`konzept_momente.md` C). Stille vor dem Einschlag geht sofort (Teil von 7).

Empfohlenes erstes Paket: 1, 3, 4 (nur Clipwahl), 5, 6 — ohne Balanceeingriff. Danach 2, 7, 8 mit Messlauf.
