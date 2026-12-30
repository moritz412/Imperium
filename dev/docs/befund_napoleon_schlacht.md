# Befund: Feldschlacht der Napoleonzeit (Epoche 4)

Stand 30.12.2026, v511. Nur Analyse, kein Spielcode geändert. Anlass: Test von Moritz am iPad (20:59 bis 21:04, Freie Schlacht, Russisches Reich gegen Französische Republik) und sein Spielprotokoll.

## Kurzfassung

1. **Symbole:** Das Zeichen hängt an der alten Rolle (Speer, Schwert, Bogen), nicht an der Waffe. Darum tragen Musketentruppen Schild, Speer oder Bogen, Kanonen sogar einen Wurfspeer.
2. **Salve:** Sie geht wirklich nur einmal je Schlacht. Der Knopf bleibt danach stehen und meldet weiter „bereit“. Nur „Linieninfanterie“, Jäger und Voltigeure feuern dauernd. Füsiliere, Garde und Grenadiere sind im Kern Nahkämpfer.
3. **Der Computer nutzt die Salve nie.** Dragoner schießen trotz ihres Textes nicht. Haubitzen schießen wie Kanonen.
4. **Geschütze verstummen nach 12 Schuss je Rohr**, die Karte zeigt dann noch zwei Drittel Vorrat. Moritz' Haubitzen (96 von 144) waren wohl leer.
5. **Balance:** Reiter verlieren von vorn gegen jedes stehende Fußvolk außer Jägern. Geschütze machen ein Drittel aller Toten, die Schützen nur ein Zehntel.
6. **Absturz:** Das Feuer ist nicht die Ursache, es kostet kaum Speicher. Die Fehlerzeile im Protokoll ist eine Folge des Absturzes, nicht sein Grund (nachgestellt).
7. **Verdacht:** Jede Schlacht lässt rund 62 MB Arbeitsspeicher liegen (gemessen im Chromium). Beide Abstürze im Protokoll kamen in der zweiten Schlacht der Sitzung.
8. Das iPad lief schon auf der niedrigsten Stufe. „Weiterspielen“ führte ins Menü, weil Freie Schlachten nicht gesichert werden.
9. **Vorschlag:** erst Absturz und Klarheit, dann Dauerfeuer für alle Musketen, Karree, Kartätsche, danach Balance und Schanzen.

**Lesehilfe:** **[G]** gemessen (Prüfrechner auf GitHub oder iPad-Protokoll), **[C]** aus dem Code gelesen, **[V]** Vorschlag. Geschichtliches stammt aus allgemeinem Wissen und den vorhandenen Dokumenten, es wurde nicht neu nachgeschlagen. Das echte iPad wurde von mir nicht getestet.

---

## A. Ist-Zustand

### A1. Truppen Europas in Epoche 4 [C]

Quelle: `004_kern.js` (`ECHT_ROLLE`, `ECHT_FERN`, `paketNeuzeit`, `PAK_EIGEN`, `FAEH`), `004b_formationen.js` (`formSpaet`), `proto/einheiten_kampagne.json`. Werte mit * am laufenden Kern abgelesen [G].

| Truppe | Rolle intern | Zeichen heute | Schießt dauernd? | Knopf | Ordnung | Angriff / Abwehr / Moral |
| --- | --- | --- | --- | --- | --- | --- |
| Füsiliere | spear | Speer mit Rundschild | nein | Salve (einmal) | Feuerlinie | 8 / 9,4 / 65 * |
| Kaiserliche Garde | spear | Speer | nein | Salve (einmal) | Angriffskolonne | 8,8 / 11,9 / 90 * |
| Sturminfanterie | sword | Schild | nein | Salve (einmal) | Angriffskolonne | 11 / 10 / 62 * |
| Grenadiere | sword | Schild | nein | Salve (einmal) | Angriffskolonne | 14 / 10,6 / 78 * |
| Linieninfanterie | missile | Bogen | **ja**, 85 m | keiner (nur Plänkeln an/aus) | Feuerlinie | 6 / 6 / 55 * |
| Jäger | missile | Bogen | **ja**, 102 m | keiner | Plänklerkette | Schaden ×1,15 |
| Voltigeure | missile | Bogen | **ja**, 85 m | keiner | Plänklerkette | schwächer, schnell |
| Linienkavallerie, Dragoner, Kürassiere, Husaren, Ulanen | cav | Pferdekopf | nein | Keil | Attacke | Dragoner 12,9 / 9,7 / 70 * |
| Feldkanonen | art | Wurfspeer | ja, 260 m | keiner | – | Bedienung schwach |
| Haubitzen | art | Wurfspeer | ja, 286 m | keiner | – | 3,4 / 3,4 / 50 * |

Drei Truppen heißen fast gleich (Füsiliere, Linieninfanterie, Sturminfanterie), tragen dieselbe Muskete und verhalten sich völlig verschieden. Das ist der Kern der Unklarheit.

**Andere Völker [C]:**

| Gegend | Schützen | „spear“ | „sword“ | Reiter |
| --- | --- | --- | --- | --- |
| Orient, Persien, Berber | Musketen | echte Lanzen, auch wenn sie „Nizam-Infanterie“ heißen (`weltPaket`) | Säbel | Lanzen und Säbel |
| Osmanen | Musketen, Janitscharen | Nizam mit Muskete, Salve | Säbel | Sipahi |
| China, Japan, Korea, Südostasien | Musketen | Speere | Schwerter | China: Bogenreiter |
| Indien | Musketen, Sepoys | Speere | Schwerter | Mansabdar |
| Afrika | Profil „Musketenschützen“ | Speere | Schwerter | Lanzen |
| Amerika | Bogen, je nach Volk Musketen | Speere | Keulen | Reiter |
| Eigene Musketentruppen | Minutemen, Grenzer, Guerilleros | Kontinentalarmee, Karoliner, Lange Kerls | Hochländer | Bannerreiter (Bogen) |

Folge für jede Lösung: Zeichen und Fähigkeit müssen nach der **Waffe** gehen, nicht nach der Epoche.

### A2. Ursache zu Punkt 1: Symbole [C]

- `schlachtEinheit` setzt `sym` so: Reiter → Reiter; sonst mit Fernwaffe → Bogen (auch bei `kugel`), Schleuder oder **Wurfspeer (der Rest, also auch Kanonen)**; sonst Zeichen der Rolle.
- Es gibt nur sieben Zeichen (`002_kern_defs.defs.html`): Reiter, Elefant, Schwert (als Schild gezeichnet), Wurfspeer, Speer, Bogen, Schleuder. **Kein einziges für Pulverwaffen.**
- Dasselbe `sym` erscheint im Wappen über der Truppe, in der eingeklappten Gegnerleiste und als Platzhalter der Karten (`024`, `uiBauen`, `bildHTML`).
- Die **Kartenbilder** kommen aus Bildbogen oder Kampagnenbild. Sie zeigen im Foto richtig Musketen. Ausnahme: Das Bild der Dragoner zeigt Schützen zu Pferd, im Spiel schießen sie nicht.
- **Zusatzursache:** Das Wappen schwebt 9 m über der Truppe (`bannerSchritt`). Bei schrägem Blick liegt es im Foto neben oder über der Nachbartruppe. Der Bogen gehört zu Linieninfanterie oder Voltigeuren, nicht zu den Füsilieren.

### A3. Ursache zu Punkt 2: Salve

| Frage | Antwort | Beleg |
| --- | --- | --- |
| Wie oft? | Einmal je Schlacht (`salveVerbr`), kein Nachladen | [C] `016`, `faehigAnwenden` |
| Wer? | Fußvolk mit Muskete **ohne** Fernrolle, dazu römische Legionäre mit dem Pilum | [C] `FAEH`, `faehigListe` |
| Wann? | Feind näher als 54 m, nicht im Nahkampf. Der Text sagt 55 m, der Schuss reicht 58 m | [C] `salveZiel`, `SALVE_K` |
| Wirkung? | 40 Schuss, im Mittel 2,6 Tote von 40 (24 Versuche, 45 m) | [G] |
| Nach der Salve? | Der Knopf bleibt, zeigt „Salve · bereit“ und tut nichts, ohne Hinweis | [G] und [C] `faehigWahl`, Zeile 269 in `024` |
| Im Nahkampf? | Knopf ebenfalls sichtbar und wirkungslos, so im Absturzbild | [C] |
| Bild und Wort? | Bild zeigt drei Speere, der Zustand heißt „Wurfsalve“ | [C] |
| Computer? | Löst sie nie aus (`kiFaehig` kennt nur Schildwall und Schildkröte) | [C] |

### A4. Weitere Funde

1. **Vorrat der Geschütze [G]:** Jeder der drei Männer je Rohr bekommt 12 Schuss, aber nur der erste lebende feuert (`artSchuetze`). Nach 160 Sekunden: Anzeige 116, wirklich verfügbar 20. Nach 12 Schuss schweigt das Rohr, bis der Schütze fällt. Moritz' Haubitzen: 144 → 96, also 48 = 4 Rohre × 12.
2. **Haubitze [C]:** benutzt dieselben Werte wie die Kanone, nur 10 % weiter. Flacher Schuss, braucht freie Sicht, Kugel prallt ab. Der Text verspricht „Steilfeuer über Mauern“.
3. **Dragoner [G]:** 0 Schuss in 6 Versuchen. Der Bonus aus den Kampagnendaten wird für Musketen zu Pferd nicht gelesen.
4. **Bajonett [C]:** Rolle „spear“ gilt weiter als Speer. Füsiliere und Garde wehren einen Teil der Reiter von vorn wie mit Piken ab, Grenadiere und Linieninfanterie gar nicht, obwohl alle dasselbe Bajonett tragen.
5. **Nachladen [C]:** 11 bis 15 s, im ruhigen Tempo ×1,85, also 20 bis 28 s je Schuss.
6. **Karree:** gibt es nicht, nur als nicht gebauter Vorschlag in `formationen_werte.md`.

---

## B. Soll-Bild: Linienschlacht um 1800

Leitgedanke [V]: **Feuer lockert, Bajonett entscheidet, Reiter bestrafen Unordnung, Geschütze zwingen zum Handeln.** Der Spieler stellt auf, wählt Ordnung und Zeitpunkt. Laden, Zielen und Gliederfeuer laufen von selbst. Nur Mechanik und Geschichte, keine Oberfläche, Namen oder Bilder anderer Spiele.

### B1. Elemente

| Element | Geschichtlicher Kern | Heute | Vorschlag fürs iPad | Wert | Aufwand | Risiko |
| --- | --- | --- | --- | --- | --- | --- |
| Dauerfeuer aller Musketen | Jeder Infanterist schoss, nicht nur „Schützen“ | teilweise | Alle feuern von selbst in Reichweite. Schalter „Feuer frei / Feuer halten“ | sehr hoch | mittel | Balance kippt, neu messen |
| Erste Salve | Geladene, geordnete Salve aus der Nähe war die stärkste | teilweise | Feuer halten lädt auf: erste Salve unter 40 m wirkt stärker und erschüttert. Beliebig oft, je Nachladen | sehr hoch | klein | gering |
| Feuer nach Pelotons oder Gliedern | Rollendes Feuer hielt die Linie nie leer | fehlt | Nur sichtbar: Schüsse laufen in Wellen durch die Linie | mittel | klein | Ton und Rauch bündeln |
| Reichweite, Treffer | Wirksam bis etwa 100 m, tödlich unter 50 m | teilweise (85 m, 27 % bei 60 m [G]) | Kurve steiler: fern wenig, nah viel | hoch | klein | mittel |
| Pulverdampf | Verdeckte nach wenigen Salven die Sicht | teilweise (nur Bild) | Bleibt Bild. Sichtregel nur, wenn sie erklärbar ist | klein | klein | verwirrt leicht |
| Bajonettangriff | Selten Handgemenge, meist wich eine Seite vorher | teilweise | Befehl „Sturm“: Moralprobe auf 25 m, der Schwächere weicht oft | sehr hoch | mittel | mittel |
| Linie | Meiste Musketen, schwache Flanke | vorhanden | Standard, 3 Glieder breit | hoch | klein | Platz auf dem Feld |
| Kolonne | Schnell, wuchtig, leidet im Feuer | teilweise (fest je Truppe) | Wird beim Sturm und beim Marsch von selbst gebildet | hoch | mittel | Umstellen im Kontakt |
| Karree | Hält Reiter, ist Ziel für Geschütze | fehlt | Ein Knopf „Karree“, 5 s, hält die Stellung. Computer bildet es selbst | sehr hoch | groß | Figurenplätze, Flankenregel |
| Plänkler | Offene Kette vor der Linie | vorhanden | Jäger und Voltigeure, weichen aus, zielen auf Bedienungen | hoch | klein | gering |
| Reiter gegen Linie | Flanke tödlich, Front unsicher, Karree fast aussichtslos | teilweise | Front: Moralprobe. Flanke: Einbruch. Karree: Pferde scheuen | sehr hoch | mittel | mittel |
| Vollkugel | Schneise durch tiefe Reihen, prallt ab | vorhanden | Tiefe zählt: Kolonne und Karree leiden mehr | hoch | klein | gering |
| Kartätsche | Unter etwa 300 m verheerend | fehlt | Von selbst unter 80 m: Streukegel | sehr hoch | mittel | zu stark, messen |
| Haubitze | Granate im Bogen, hinter Deckung, Brand | fehlt | Steilfeuer ohne Sichtlinie, Sprengkreis, wenig Durchschlag | hoch | mittel | Brand begrenzen |
| Auf- und Abprotzen | Fahren oder schießen | fehlt | 6 s Pause nach dem Halt, reitende Artillerie 3 s | mittel | mittel | Gespann fehlt |
| Gelände, Deckung | Mauer, Hohlweg, Gehöft als Stützpunkt | teilweise (Wald, Hügel, Sicht) | Deckung hinter Mauer und Schanze | hoch | mittel | mittel |
| Ermüdung | – | vorhanden | lassen | – | – | – |
| Munition | Etwa 40 bis 60 Patronen je Mann | teilweise | Fußvolk: knapp erst in langen Schlachten. Geschütze: Zahl der Schüsse zeigen | mittel | klein | gering |

### B2. Klare Rollen und Zeichen [V]

Neue Bronzezeichen im Stil der Befehlsknöpfe. Einheitlich in Wappen, Gegnerleiste und Karte. Bei Fußvolk zeigt das Zeichen die **Art zu kämpfen**, der Name steht darunter.

| Truppe | Wofür man sie nimmt | Zeichen |
| --- | --- | --- |
| Linieninfanterie (mit Füsilieren zusammenlegen) | Hält die Front mit stetigem Feuer | **Muskete**, schräg |
| Grenadiere (mit Sturminfanterie) | Eine Salve, dann mit dem Bajonett durch die Linie | **Bajonett**, Spitze nach oben |
| Jäger, Voltigeure | Stören aus der Ferne und weichen aus | **Büchse** mit Jagdhorn |
| Garde | Die Reserve, die nicht wankt, wenn alles wankt | **Muskete im Lorbeerkranz** |
| Dragoner | Schnelles Feuer an jeder Stelle, dann Säbel | **Karabiner und Säbel gekreuzt** |
| Kürassiere | Der schwere Stoß in eine wankende Linie | **Kürass mit Pallasch** |
| Husaren, Chasseurs | Jagen Geschütze, Plänkler und Fliehende | **Säbel**, stark gebogen |
| Ulanen | Erster Stoß mit der Lanze, schwach im langen Kampf | **Lanze mit Fähnchen** |
| Fußartillerie | Zermürbt aus der Ferne, tötet nahe mit Kartätschen | **Kanone** |
| Reitende Artillerie (neu, später) | Kanonen, die mit den Reitern mithalten | **Kanone mit Rad und Hufeisen** |
| Haubitzen | Trifft hinter Hügel, Mauer und Schanze | **Kurzes Rohr mit Bogenflug** |

Echte Speere, Säbel und Bögen außerhalb Europas behalten Speer, Schwert und Bogen. Das Zeichen für „Schwert“ sollte dabei ein Schwert zeigen statt eines Schilds.

### B3. Kriegsgerät und Hindernisse der Zeit [V]

Bezug: freigegebenes Vorhaben „Feldlager zum Kämpfen“ (Backlog), dessen Bausteine ausdrücklich auch auf dem freien Feld dienen sollen. Wall und Graben gibt es als Bild (`lagerBauen`, `011`), Schanzkörbe schon mit Wirkung im Sturm (Hälfte der Treffer, `015_4`).

| Gerät | Wirkung | Sinnvoll? | Reihenfolge |
| --- | --- | --- | --- |
| Schanzkörbe, Brustwehr | Deckung für Geschütze und Fußvolk | ja, größter Nutzen für kleinste Regel | 1 |
| Flesche (offener Winkel) | Deckung von vorn, offen hinten | ja, gut lesbar | 1 |
| Spanische Reiter | Halten Reiter auf, Fußvolk räumt sie weg | ja, gibt Reitern ein Gegenmittel | 2 |
| Verhau | Bremst alle, brennt | ja, am Waldrand | 2 |
| Redoute (geschlossen) | Stützpunkt mit Geschützen | ja, als Ziel „nimm die Schanze“ | 3 |
| Gehöft besetzen | Festes Haus als Stützpunkt | reizvoll, eigenes großes Paket | später |
| Raketen | Ungenau, erschrecken Pferde | nur als seltene britische Truppe | zuletzt |
| Minen, Fußangeln | – | nein, auf dem Feld schwer lesbar | – |

Setzen nur in der Aufstellung, höchstens drei Stück für den Verteidiger, kein Bauen im Kampf.

### B4. Folgen für Epoche 3 (Pike und Muskete) [V]

- Zeichen: **Muskete mit Gabelstütze**, **Pike**, **Hellebarde**, **Pistole** (Pistolenreiter), Kanone. Das löst dort denselben Fehler.
- Musketiere sind richtig getrennt, sie brauchen aber Schutz: Stehen Piken neben ihnen, sollen Reiter scheuen (Vorschlag steht schon in `formationen_werte.md`).
- Kein Karree und kein Bajonett in Epoche 3. Dadurch fühlt sich Epoche 4 wirklich anders an.
- Pistolenreiter und Dragoner bekommen denselben Schuss vom Pferd wie in Epoche 4.

---

## C. Balancing

### C1. Messweg

`balance_mess.js` unverändert auf GitHub, Computer gegen Computer, ruhiges Tempo, Ebene. **Einschränkungen:** Der Computer löst keine Salve aus. Die Duelle rechnen mit gleichen Kosten, nur Grundtruppen. Auf GitHub blieb das Werkzeug mehrfach nach wenigen Gefechten je Seite stehen; ich habe in kleinen Portionen wiederholt, einzelne Läufe fehlen. Stichproben von 5 bis 12 sind klein: 75 % aus 12 heißt nur „eher ja“.

### C2. Duelle bei gleichen Kosten [G]

Verluste: Tote des Verlierers / des Siegers. Fernanteil: Anteil der Toten durch Schüsse.

| Paarung (erste gegen zweite) | E4 Sieg der ersten | n | Dauer s | Verluste | Fernanteil | E3 Sieg der ersten | n | Dauer s | Verluste |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spear – sword (Füsiliere – Sturminf.) | 92 % | 12 | 102 | 18 / 9 % | 0 % | 100 % | 9 | 110 | 22 / 2 % |
| spear – missile (Füsiliere – Linieninf.) | 100 % | 7 | 88 | 17 / 8 % | 32–42 % | 43 % | 7 | 105 | 10 / 9 % |
| sword – missile | 63 % | 8 | 92 | 19 / 15 % | 51–66 % | 50 % | 6 | 62 | 16 / 8 % |
| spear – cav | 100 % | 12 | 55 | 12 / 1 % | 0 % | 100 % | 9 | 61 | 44 / 1 % |
| sword – cav | 75 % | 12 | 59 | 5 / 2 % | 0 % | 100 % | 9 | 52 | 1 / 3 % |
| cav – missile | 42 % | 12 | 72 | 13 / 4 % | 0–5 % | 100 % | 9 | 59 | 18 / 0 % |
| missile – missile (Spiegel) | – | 10 | 85 | 26 / 19 % | 100 % | – | 7 | 85 | 21 / 17 % |
| spear – spear (Spiegel) | – | 12 | 111 | 16 / 12 % | 0 % | – | 9 | 148 | 17 / 15 % |

### C3. Frontalangriff der Reiter auf stehendes Fußvolk, Epoche 4 [G]

Übliche Mannschaft (20 Reiter gegen 40 oder 33 Mann), je 6 Versuche. Schützen feuern dabei von selbst. Ein Fall endete ohne klaren Sieger.

| Ziel | Linienkavallerie | Kürassiere | Ulanen | Abgewehrte Anstürme |
| --- | --- | --- | --- | --- |
| Füsiliere, Garde | 0 von 12 Siegen | 0 von 12 | 0 von 12 | 30 bis 46 % |
| Sturminfanterie, Grenadiere | 0 von 12 | 0 von 12 | 0 von 12 | 0 % |
| Linieninfanterie | 0 von 6 | 1 von 6 | 2 von 6 | 0 % |
| Jäger | 1 von 6 | 4 von 6 | 6 von 6 | 0 % |

Angriffe in die Flanke: nicht gemessen.

### C4. Feld und Geschütze [G]

| Fall | n | Dauer s | Tote Verlierer / Sieger | Nahkampf / Schützen / Geschütze an allen Toten |
| --- | --- | --- | --- | --- |
| E4, 9 gegen 9 mit je 1 Geschütztruppe | 12 | 261 (195–358) | 36 / 31 % | 58 / 10 / 32 % |
| E4, 9 gegen 9 ohne Geschütze | 6 | 220 | 36 / 24 % | 78 / 22 / 0 % |
| E3, 9 gegen 9 mit Geschützen | 6 | 315 (224–510) | 39 / 36 % | 55 / 13 / 32 % |
| E4, Vorlage „Napoleon“ (4 Schützentruppen je Seite) | 6 | 228 | 33 / 26 % | 34 / 35 / 31 % |

Tötungen je eigenem Mann im E4-Feld: Geschützbedienung 3,6 · Leibwache 0,9 · Fußvolk 0,2 · Reiter 0,2 · Schützen 0,2. Das Messheer enthält nur 2 Schützentruppen unter 9, die Freie Schlacht von Moritz ebenso.

| Waffe E4 gegen stehendes Fußvolk | n | Treffer | Tote je Schuss |
| --- | --- | --- | --- |
| Muskete, 60 m | 5 | 27 % | 0,1 |
| Kanone, 90 m | 6 | mehrere je Kugel | 1,7 |
| Kanone, 150 m | 6 | mehrere je Kugel | 1,2 |

### C5. Schieflagen

1. **Die Linienschlacht ist ein Handgemenge.** Im gemischten Heer fallen 58 % im Nahkampf, 10 % durch Musketen.
2. **Die feuernde Linie verliert** gegen Füsiliere, die nie schießen (0 von 7).
3. **Füsiliere sind die beste Grundtruppe** und zugleich die billigste: schlagen Sturmtruppen, Schützen und Reiter.
4. **Sturmtruppen stürmen schlechter** als die Linie (8 % gegen Füsiliere).
5. **Reiter haben von vorn kaum ein lohnendes Ziel**, außer Jäger.
6. **Geschütze:** pro Kopf rund zwanzigmal so tödlich wie andere, aber nach 12 Schuss still.
7. **Epoche 3:** Spieße schlagen Schwerter 9 von 9. Musketiere ohne Schutz sind Reitern ausgeliefert, das passt.

### C6. Zielkorridore [V]

| Größe | Ziel Epoche 4 |
| --- | --- |
| Anteil der Toten: Musketen / Geschütze / Nahkampf | 40–50 / 20–30 / 25–35 % |
| Linie gegen Linie im Feuer, bis eine weicht | 70–110 s, Verlierer 20–30 % Tote |
| Grenadiere im Sturm gegen unerschütterte Linie | 35–45 % Sieg, gegen wankende 75–85 % |
| Schwere Reiter: Front / Flanke der Linie | 25–40 % / 75–90 % |
| Reiter gegen Karree | höchstens 10 % |
| Geschütz gegen Karree statt Linie | 1,5- bis 2-mal so viele Tote |
| Kartätsche unter 80 m | 3–5 Tote je Schuss, höchstens 2 bis 3 Schuss vor dem Einbruch |
| Schlacht 9 gegen 9 | 240–360 s, Verlierer 25–40 % Tote |

---

## D. Absturz

### D1. Was das Protokoll sagt [G]

| Beobachtung | Wert |
| --- | --- |
| Absturz | 30.12., 3741 s nach 20:01:42, also 21:04. Passt zum Bild |
| Früherer gleicher Fehler | 29.12., 555 s, „Schlacht ende“, Ruckler 2160 ms |
| Stufe | jede Zeile „leicht“, Schlacht „Grafik niedrig“, Schärfe 1. Früheste Zeile 29.12., 08:04 |
| Kurz vor dem Absturz | 58 B/s, 60 Bilder, 187 Netze, 272.000 Dreiecke, kein Anstieg der Bilder |
| Bildrate in den Schlachten | meist 34 bis 59 B/s, beim Laden Ruckler bis 12 s |
| Karte | teils 18 bis 27 B/s |
| Schlacht in der Sitzung | Beide Abstürze in der **zweiten** geladenen Schlacht. Eine andere zweite Schlacht (29.12., Olbia) lief durch |

Die hohe Bildrate direkt davor spricht gegen eine überlastete Grafik durch Flammen.

### D2. Die Fehlerzeile ist eine Folge, nicht die Ursache [G]

Vermutung war: Das Hochladen einer Textur scheitert und löst den Absturz aus. Nachgestellt mit künstlichem Entzug des Grafikkontexts in einer Napoleon-Schlacht:

| Schritt | mit iPad-Kennung | ohne |
| --- | --- | --- |
| 60 s Schlacht | kein Fehler | kein Fehler |
| Kontext entzogen | „Context Lost“, kein Texturfehler | ebenso |
| Kontext zurückgegeben | **18-mal `THREE.WebGLState … texImage2D`** | kein Fehler |

Grund [C]: Auf iPad und Handy gibt `texturen()` (`005_1`) das Originalbild nach dem ersten Hochladen frei und setzt `{width:1,height:1}` ein. Nimmt das Gerät den Kontext weg und gibt ihn zurück, lädt Three.js alles neu und stolpert über diesen Platzhalter. Der erste Eintrag landet im Protokoll. Der Verlust selbst wird **nicht** protokolliert. Der Ablauf passt zum Protokoll; bewiesen ist er für das iPad nicht.

### D3. Kostet das Feuer Speicher? Nein [G]

Napoleon-Schlacht, 6 Brandherde nach 40 s gesetzt, 180 s, „niedrig“:

| Zeit | Brandzellen | gebrannt gesamt | Texturen MB | Puffer MB | Netze | Texturen |
| --- | --- | --- | --- | --- | --- | --- |
| 40 s | 0 | 0 | 280,9 | 16,3 | 152 | 84 |
| 60 s | 104 | 104 | 280,9 | 18 | 165 | 84 |
| 80 s | 164 | 239 | 280,9 | 18 | 165 | 84 |
| 180 s | 68 | 484 | 280,9 | 18 | 165 | 84 |

(Testseite ohne iPad-Kennung, mit Paketen eines zweiten Gefechts, daher höhere Grundwerte als im Spiel.)

- Alles ist gedeckelt [C]: 170 Brandzellen, 420 Aschflecken, 1440 Wolken, 640 Funken, 130 Krater, 700 Blutflecken, 600 Geschosse. Rauch nutzt den vorhandenen Vorrat. Kein Leck je Brand.
- Das Feuer ist aber **spielerisch groß**: bis 779 verbrannte Zellen zu 16 m² und bis 41 Tote je Schlacht. Es entstand auch ohne mein Zutun durch Kanonen.

### D4. Was wird während der Schlacht hochgeladen?

| Textur | Größe | Wie oft | Alte frei? |
| --- | --- | --- | --- |
| Tritt und Brand im Korn (`KTRIT`) | 256 × 216, 0,1 MB | höchstens etwa alle 0,4 s, nur bei Kornfeldern [C]; 7-mal in 20 s [G] | ja, gleiche Textur |
| Bodenkarte (`splTex`, aufgewühlte Erde) | 512 × 432, 0,8 MB | höchstens alle 2,5 s [C] | ja, gleiche Textur |
| Fahnen, Bilder neuer Truppen | einmalig | beim ersten Auftritt | beim Abbau |
| Krater, Blut, Asche, Flammen | keine neue Textur | nur kleine Puffer | – |
| Schlachtende (Phase „ende“) | kein eigenes Endbild | – | – |
| Rückkehr zur Karte | Bilder und Netze der Karte (`karteRuht` gab sie frei) | einmal | Schlachttexturen vorher frei |

Rechnerisch unter 0,5 MB je Sekunde. Kein Kandidat für sich allein, höchstens der letzte Tropfen.

### D5. Der stärkste Verdacht: Speicher früherer Schlachten bleibt liegen [G]

Ganzes Spiel, Stufe leicht, iPad-Kennung, drei Freie Schlachten Epoche 4 nacheinander:

| Zeitpunkt | Texturen MB | Bildpuffer MB | JS-Speicher MB |
| --- | --- | --- | --- |
| Auswahl Freie Schlacht | 54,9 | 0 | 331 |
| 1. Schlacht / danach | 159,4 / 73,4 | 9 / 0 | 402 / 402 |
| 2. Schlacht / danach | 146,1 / 73,4 | 4 / 0 | 464 / 464 |
| 3. Schlacht / danach | 146,1 / 73,4 | 4 / 0 | 525 / 525 |

- Grafikspeicher wird sauber frei. **Der JS-Speicher wächst je Schlacht um rund 62 MB und kommt nicht zurück.** Nach drei Schlachten leben alle drei noch (geprüft mit schwachen Verweisen).
- Haltende Stellen laut Speicherabbild: `TIPP.sApi` (`103_hinweise_einstieg.js:99`) hält die letzte Schlacht. Ältere hängen an Bildern, deren `onload`-Funktion den ganzen Schlachtkern festhält. Die größten Brocken sind die Bewegungstexturen (`TEXS`, je 4 bis 5 MB).
- Gemessen im Chromium. Safari verwaltet Bilder anders, die Höhe kann dort abweichen. `TIPP.sApi` hält unabhängig vom Browser.

### D6. Was auf „niedrig“ gleich groß bleibt

| Posten | Größe | Auf „niedrig“ kleiner? | Mögliche Ersparnis [V, gerechnet] |
| --- | --- | --- | --- |
| Figurenbilder: 2 × 1024² und 1 × 512² je Paket | 12 MB je Paket, bei 8 Paketen 96 MB | nein | Halbe Kantenlänge: etwa 64 MB. Der Weg ist da (`mass` in `texturen`), greift nur auf dem iPhone |
| Bewegungstexturen je Kampfart (Gleitkomma) | rund 3 bis 7 MB, doppelt: Grafik und JS | nein | Halbe Genauigkeit: Hälfte. JS-Kopie nach dem Hochladen freigeben |
| Fernbilder der Bäume | 10,7 statt 24 MB | erst ab der zweiten Schlacht | Stufe vor dem Laden festlegen: 13 MB in der ersten Schlacht |
| Bildpuffer | 4 bis 9 MB (hoch: rund 200 MB auf der Testseite) | ja | keine |
| Netze | rund 24 MB | kaum | gering |

Die niedrigste Stufe senkt also Schärfe und Schatten, was man sieht, aber kaum den Speicher der Truppen.

### D7. „Weiterspielen“ und Grafikstufe

- Im Bild fehlen beide Zusatzsätze der Meldung. Das heißt [C]: nichts gesichert (`FREI` gesetzt) und Stufe schon unten. In Freien Schlachten führt der Knopf ins Hauptmenü, der Aufbau ist weg. In der Kampagne geht es beim Stand vor der Schlacht weiter.
- Die Stufe sinkt an zwei Stellen (`073` bei Kontextverlust, `012` nach unerwartetem Ende) und **steigt nie wieder**. Wann Moritz' Gerät gesenkt wurde, steht nicht im Protokoll; eigene Wahl ist möglich.
- **Bewertung:** Dauerhaft und fast unbemerkt zu senken ist falsch. Es kostet die halbe Schärfe und half hier nicht. **Vorschlag:** nur für die laufende Sitzung senken, klar sagen („Bild vorerst einfacher“), nach zwei Schlachten ohne Absturz wieder anheben, Knopf „Wieder scharf“ direkt in der Meldung und in den Einstellungen. Zuerst Figurenbilder halbieren, die Schärfe zuletzt.

### D8. Begrenzungen und Messweg [V]

1. Beim Abbau `TEXS`, `KIT`, `BEW` leeren, `onload`/`onerror` lösen, `TIPP.sApi` auf null.
2. Bewegungsdaten nach dem Hochladen freigeben, dann aber bei Kontextverlust nie weiterzeichnen: Schleife anhalten.
3. Kontextverlust, letzte Schlachtsekunde, Zahl der Schlachten seit Start und Brandzellen ins Protokoll. Fehlertext zusätzlich zum Stapel schreiben, Safari lässt ihn dort weg.
4. Brand: höchstens 90 gleichzeitige Zellen auf „niedrig“, 250 je Schlacht insgesamt.
5. Freie Schlacht vor dem Start sichern, „Weiterspielen“ öffnet dieselbe Aufstellung.
6. **Neuer Test `napoleon_speicher_t.js`:** drei Schlachten im ganzen Spiel mit gesetztem Brand, alle 20 s `renderer.info`, Texturen in MB, Brandzellen, JS-Speicher. Rot, wenn nach der dritten Schlacht mehr als 15 MB über der ersten liegen oder eine alte Schlacht noch lebt. Vorlagen liegen vorerst unter `/tmp/nap_arbeit/` (`brand.js`, `zweite.js`, `kontext.js`, `leck3.js`).

### D9. Was nur das iPad klären kann

- Warum das Gerät den Kontext nahm: Speicher, Wechsel der App oder Fehler im Safari-Grafikprozess. „Das Gerät brauchte den Speicher“ ist eine Annahme im Text.
- Wie viel Safari je Schlacht wirklich behält.
- Gegenprobe für Moritz: Spiel frisch laden, eine Napoleon-Schlacht mit Brand zu Ende spielen. Dann ohne Neuladen eine zweite und dritte. Bricht nur die spätere ab, stützt das D5.

---

## E. Plan

### E1. Pakete

| Nr. | Paket | Inhalt | Dateien | Aufwand | Tests | Hängt ab von |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Absturz und Grafikstufe** | D8 Punkte 1 bis 5, Figurenbilder auf „niedrig“ halbieren, Stufe nur vorübergehend senken | `005_1`, `026`, `031` (abbau), `015_4`, spiel `012`, `073`, `098`, `103` | mittel | neu `napoleon_speicher_t`, `leck_t`, `verlauf_speicher`, `smoke` | mit den laufenden Arbeiten am Startmenü (`073`, `091`) abstimmen |
| 2 | **Klarheit** | Zeichen nach Waffe, neue Bronzezeichen, Wappen näher an die Truppe, Knopf der Salve verschwindet nach Gebrauch oder nennt den Grund, Schussvorrat der Geschütze echt, Texte zu Dragonern und Haubitzen ehrlich | `002`, `004_kern`, `015_4`, `016`, `023`, `024` | klein | `schlacht_ui2_t`, `schlacht_faehigkeit_t`, `schlacht_art_t`, ein Bildvergleich | UI-Konzept Etappe 6 (gleiche Maße und Worte: „Mut“ statt „Moral“) |
| 3 | **Feuer für alle** | Musketen feuern dauernd, „Feuer frei / halten“, starke erste Salve, Sturm mit Moralprobe, Computer nutzt beides, Dragoner schießen | `004_kern`, `015_4`, `016`, `024` | mittel | `balance_mess`, `sicht_t`, `schlacht_faehigkeit_t` | 2 |
| 4 | **Ordnungen und Reiter** | Karree, Kolonne im Sturm, Front, Flanke und Karree gegen Reiter, Bajonett für alle gleich | `004b`, `016`, `017`, `017b`, `018` | groß | `form_t`, `schlacht_reiter_t`, neu `karree_t` | 3 |
| 5 | **Geschütze** | Kartätsche, Haubitze im Bogen, kurzes Abprotzen | `004_kern`, `015_4`, `031` | mittel | `schlacht_art_t`, `geschuetz_bild`, `balance_mess geschuetz` | 2, Brandgrenze aus 1 |
| 6 | **Balance** | Messwerkzeug gegen Stehenbleiben sichern, Flankenfall ergänzen, Werte auf C6 einstellen, Epoche 0 bis 2 unverändert halten | `balance_mess.js`, Tabellen in `004_kern`, `004b` | mittel | je Fall mindestens 20 Läufe | 3, 4, 5 |
| 7 | **Epoche 3** | Zeichen, Pike schützt Muskete, Pistolenreiter mit Schuss | wie 3 und 4 | klein bis mittel | `balance_mess` EP=3, `partie_epochen` | 6 |
| 8 | **Feldbefestigung** | Schanzkorb, Flesche, Spanische Reiter, Verhau, dann Redoute | neue Datei `011b_feldwerk.js`, `011`, `017`, spiel `070` | groß | `lager_t`, neu `feldwerk_t`, `sicht_t` | Feldlager zum Kämpfen (dieselben Bausteine), 5, 6 |

Paket 1 und 2 können parallel laufen. Die **Einheiten-Grafik Stufe 2** (gedeckte Uniformfarben) ist unabhängig, sollte aber vor dem Bildvergleich von Paket 4 feststehen, weil Karree und Linie neue Figurenplätze brauchen. Sie darf je Paket nicht mehr Texturspeicher kosten als heute.

Zusammenlegen von Truppen (Entscheidung 1) berührt Kampagne und Spielstände: nur Namen und Schlachtverhalten ändern, die Schlüssel `spear`, `sword`, `missile` bleiben.

### E2. Entscheidungen für Moritz

1. **Sollen alle Musketentruppen dauernd feuern und sich nur in ihrer Stärke unterscheiden?** Empfehlung: ja. Linie = Feuer, Grenadiere = Sturm, Jäger = Abstand.
2. **Salve als „Feuer halten, dann aus der Nähe auslösen“, beliebig oft?** Empfehlung: ja, statt einmal je Schlacht.
3. **Karree von Hand oder von selbst?** Empfehlung: Knopf, dazu warnt ein Hinweis. Der Computer bildet es selbst.
4. **Grafikstufe nach einem Absturz nur vorübergehend senken?** Empfehlung: ja, mit klarer Meldung und Weg zurück.
5. **Schanzen zuerst nur für den Verteidiger, in der Aufstellung?** Empfehlung: ja, höchstens drei, gebaut mit dem Feldlager.

### E3. Nicht getestet

Echtes iPad durch mich, Safari allgemein, Flankenangriffe der Reiter, Garde, Jäger und Haubitzen im Feld 9 gegen 9, andere Völker als Europa, Wirkung der Salve in ganzen Schlachten.
