# Regeln der Belagerung: Schlüsselorte, Burg, Bergfried, Zitadelle

Stand 27.12.2026. Ergänzt `konzept_stadt_belagerung.md` um genaue Regeln.

**Umgesetzt** ist nur Teil A (Schlüsselorte in der Stadt), hinter dem Schalter `GEL.mauer.orte` bzw. `?orte=1`, Standard AUS.
Teil B bis D (Burg, Bergfried, Zitadelle) sind Regelgerüst, im Code gibt es dafür nur benannte Einstiegspunkte.
Messwerte stehen in Abschnitt G. Auf dem echten iPad ist nichts getestet.

Vorgaben von Moritz, die hier gelten: kein Kontrollverlust, kein Micromanagement, wenig Text. Der Sturm auf eine voll ausgebaute
Festung bleibt so schwer wie heute (Aushungern und Gerät sind der Weg). Heilige Stätten werden gehalten, nie zerstört oder angezündet.
Filmische Momente: nicht mehr als heute.

---

## A. Stadt: Schlüsselorte (umgesetzt, Schalter AUS)

### A1. Wie viele Orte, welche, wo

Die Zahl folgt dem Ausbaugrad der Festung (`WA_GRAD()` bzw. `GEL.mauer.grad`). Der Markt zählt mit.

| Grad | Orte | Angreifer braucht |
| --- | --- | --- |
| 1 | Markt | Markt |
| 2 | Markt, Kirche | Markt und Kirche |
| 3 | Markt, Kirche, dazu Zeughaus oder Torturm | Markt und einen weiteren |
| 4 | Markt, Kirche, Torhaus, dazu Torturm oder Zeughaus | Markt und zwei weitere |

- „Zeughaus oder Torturm“ entscheidet die Stadtform (Saat), damit sich Städte unterscheiden.
- In der Antike und in fremden Baustilen heißt die Kirche „Tempel“.
- **Verankerung:** kein neues 3D-Modell. Kirche und Zeughaus liegen auf der Straße vor dem ersten bzw. zweiten großen Bau der Stadt
  (die Liste `ORTE_LM` füllt die Stadt beim Bauen). Der Torturm liegt innen am Haupttor, das Torhaus innen am entferntesten Nebentor.
  Findet sich kein großer Bau (Holzstadt), liegt der Ort auf halber Strecke einer Straße.
- Orte liegen immer auf freiem Straßengrund, mindestens 26 m voneinander und nicht im Marktkreis.
- **Brücke:** Regel steht (A3), ist aber nicht eingebaut. Im Sturm gibt es heute keinen Fluss (`FLU` ist dann aus).

### A2. Einnehmen und verlieren

- Jeder Ort ist ein Kreis mit 9 m Radius. Am Anfang gehören alle dem Verteidiger.
- Steht eine Seite **10 s allein** im Kreis, gehört der Ort ihr. Sind beide drin, steht die Uhr. Ist keiner drin, läuft sie halb so schnell zurück.
- Es zählen nur kampffähige Einheiten am Boden (keine Fliehenden, keine Schützen auf der Mauer).
- Ein genommener Ort **bleibt** beim Besitzer, auch wenn niemand dort stehen bleibt. Keine Besatzung nötig, also kein Micromanagement.
- Der Verteidiger kann jeden Ort auf dieselbe Weise zurückholen.
- **Vorteil erst durch Eroberung (entschieden 27.12.):** Kirche/Tempel, Zeughaus und Torturm bringen am Anfang niemandem etwas. Erst wenn eine Seite den Ort
  in dieser Schlacht erobert oder zurückerobert hat, wirkt der Vorteil aus A3, und nur für sie. Der Verteidiger hat also nichts von Orten, um die nie gekämpft wurde.
- Beim Wechsel: Moral +3 für alle Truppen des neuen Besitzers, −3 für die anderen. Ein Hornsignal, ein Satz als Hinweis.

### A3. Was ein Ort bringt

Gilt nur für die Seite, die den Ort in dieser Schlacht erobert oder zurückerobert hat (A2). Ausnahme ist das Torhaus: Es nützt nur dem Angreifer.

| Ort | Vorteil nach der Eroberung | Zahlen |
| --- | --- | --- |
| Kirche / Tempel | eigene Truppen in der Nähe halten länger stand | Umkreis 30 m: Moral +0,4 je Sekunde, auch im Kampf, bis zum Höchstwert |
| Zeughaus | Schützen füllen Munition auf | Umkreis 14 m, nicht im Nahkampf: alle 1,5 s ein Schuss je Mann |
| Torturm | Schützen beherrschen die Straße davor | alle 4 s ein Pfeil auf den nächsten Feind innerhalb 42 m in der Stadt. Steht ein Feind im Kreis (am Aufgang), schweigt der Turm |
| Torhaus | eigene Verstärkung kommt hier herein | Nimmt es der Angreifer: das Nebentor steht offen (zweiter Weg, auch für Reiter), seine Verstärkung erscheint hier statt am Feldrand. Hält es der Verteidiger: das Tor bleibt zu |
| Brücke (zurückgestellt) | einziger schneller Weg über den Fluss | Vorschlag: wer sie hält, quert ohne Abzug. Der andere muss durch die Furt (langsam, ungeordnet, wie heute bei `FLU`) |
| Markt | entscheidet die Schlacht | siehe A4 |

Das geöffnete Tor am Torhaus bleibt offen, auch wenn der Verteidiger das Torhaus zurückholt. Es gibt dafür keinen filmischen Moment.

### A4. Entscheidung

- Der Angreifer gewinnt, wenn er **45 s allein auf dem Markt** steht (wie heute; mit Zitadelle 80 s, siehe D) **und die Mehrheit aller Orte hält**. Der Markt zählt mit.
- Fehlt die Mehrheit, läuft die Marktuhr nur **bis zur Hälfte** und bleibt dort stehen. Hinweis: „Der Markt allein genügt nicht: nimm noch einen Ort.“
- Sonst gilt alles wie bisher: Heer zerschlagen oder geflohen beendet die Schlacht sofort.

### A5. Ablauf aus Sicht des Spielers

1. **Aufstellung.** Über jedem Ort steht eine kleine Bronzescheibe mit Zeichen und Namen. Farbe: Gold = meiner, Rot = Feind.
2. **Nach 9 s** ein Satz: „Schlüsselorte: nimm den Markt und einen weiteren Ort.“ Danach verschwinden die Namen, die Scheiben bleiben.
3. **Hineinkommen** wie heute: Tor, Bresche, Leitern.
4. **Ort nehmen:** Einheit hinschicken. Unter der Scheibe läuft ein Balken, 10 s. Dann Horn und ein Satz, zum Beispiel
   „Zeughaus genommen: Schützen füllen hier Munition auf. Jetzt den Markt!“
5. **Markt:** das Schild über dem Markt sagt, was fehlt („Erst noch einen Ort nehmen“) oder zählt die Sekunden.
6. Kein neues Fenster, kein Menü, kein Knopf.

Als Verteidiger: dieselben Zeichen. Verlorene Orte werden rot, „Die Kirche ist verloren!“.

### A6. Führung durch den Computer (vorsichtig)

Die bisherige Führung (`sturmKI`, `punktKI`) bleibt. Davor entscheidet `ORTE.ki(u)` nur für wenige Einheiten:

**Verteidiger**
- Eine Wache am Markt wie bisher.
- Dazu je zwei Nahkampf-Einheiten über drei hinaus **eine** Wache an einem Ort (5 Einheiten: 1 Wache, 7: 2, 9: 3). Innere Orte zuerst.
- Eine Wache greift Feinde an, die näher als 30 m an ihren Ort kommen. Ist der Ort verloren und frei, geht sie zurück und holt ihn.
- Alle anderen verteidigen Mauer und Öffnungen wie bisher.

**Angreifer**
- Solange Orte zur Mehrheit fehlen: **zwei** Nahkampf-Einheiten, die schon in der Stadt sind, gehen gemeinsam zum nächstgelegenen fremden Ort (vom ersten Durchbruch aus gerechnet). Ein Ort nach dem anderen, damit der Angriff geballt bleibt.
- Ist ein Feind näher als 16 m, kämpfen sie zuerst wie gewohnt.
- Hat er die Mehrheit, gilt wieder die alte Regel: ein bis zwei Einheiten auf den Markt.

**Beide**
- Schützen in der Stadt mit weniger als 10 % Munition gehen zum **eroberten** eigenen Zeughaus und bleiben, bis sie 80 % haben. Schützen auf der Mauer bleiben oben.
- Reiter, Geschütze, Elefanten und Feldherren kümmern sich nicht um Orte.
- Sicherungen: Bei langem Stillstand (60 s ohne Kampf) und für den Verteidiger nach 260 s gilt nur noch die alte Führung.

### A7. Sonderfälle

| Fall | Regel |
| --- | --- |
| Angreifer ignoriert die Orte und rennt zum Markt | Marktuhr läuft bis zur Hälfte, bleibt stehen, Hinweis höchstens alle 40 s. Er verliert nichts, gewinnt aber so nicht |
| Verteidiger zu schwach für alle Orte | Bis drei Nahkampf-Einheiten: nur Marktwache. Unbewachte Orte fallen dem Angreifer nach 10 s zu. Der Spieler als Verteidiger entscheidet selbst |
| Zeitende (entschieden) | Die Stadt hält. Ausnahme: Der Angreifer steht in diesem Moment allein auf dem Markt und hat die Mehrheit, dann siegt er. (Bisher ohne Orte: das stärkere Heer) |
| Pause | Alle Uhren stehen, weil sie im Schlachttakt laufen |
| Rückzug, Szenenabbruch | Niederlage wie heute. Der Stand der Orte geht im Ergebnis mit (`orte: [{typ, bes}]`), die Kampagne kann ihn nutzen |
| Neustart (`neu`) | Alle Orte zurück an den Verteidiger, ohne Vorteil, das am Torhaus geöffnete Tor ist wieder zu |
| Schlacht ohne Ring (gerade Mauer, Siedlung, Lager) | Keine Orte. Alles wie heute, nur der Markt bzw. der Kreis |
| Grad 1 | Nur der Markt, Verhalten genau wie heute |
| Automatische Auswertung in der Kampagne | Orte zählen dort nicht einzeln. Vorschlag: nichts ändern, der Ausbaugrad steckt schon in der Mauerstärke. Sonst würde die Festung doppelt belohnt |
| Verstärkung des Verteidigers | Erscheint wie heute am Markt, mit oder ohne Torhaus |
| Feuer | Nichts an einem Ort brennt durch die Regel. Kirche und Tempel sind nie Ziel |

### A8. Wo es im Code sitzt

Ein Block in `dev/proto/schlacht_spiel.html` direkt nach `punktKI`: `ORTE_LM` und `ORTE` (rund 110 Zeilen). Einhängepunkte, alle mit `ORTE` zu finden:

| Stelle | Zweck |
| --- | --- |
| `punktTick` | `ORTE.tick(dt)`, Deckel der Marktuhr `ORTE.deckel()`, `ORTE.stadtFaellt()` |
| `punktBauen`, `punktWeg` | Bodenringe an- und abbauen |
| `ki(u)` | `ORTE.ki(u)` vor `sturmKI` |
| `bannerSchritt` | Zeichen `ORTE.zeige`, Text am Marktschild `ORTE.marktText` |
| `verstAnkunft` | Torhaus `ORTE.ankunft` |
| Zeitgrenze in `schritt` | `ORTE.zeitende()` |
| `lm` in `STADTWAND` | füllt `ORTE_LM` (Lage der großen Bauten) |
| `ergebnisDaten`, `SCHLACHT.orte` | Stand für Kampagne und Tests |

Für Tests: `?orte=1`, dazu `?ortw=kirche,zeughaus,torhaus,turm` erzwingt eine Auswahl.

---

## B. Burg: Hof für Hof (Regelgerüst, nicht umgesetzt)

**Unterschied zur Stadt:** feste Reihenfolge statt freier Wahl, eng statt weit, kleine Besatzung.

### B1. Aufbau nach Ausbau

| Stufe | Höfe | Reihenfolge |
| --- | --- | --- |
| 1 | Kernhof | Tor → Kernhof → Bergfried |
| 2 | Mittelhof, Kernhof | Tor 1 → Mittelhof → Tor 2 → Kernhof → Bergfried |
| 3 | Vorburg, Zwinger, Mittelhof, Kernhof | Tor 1 → Vorburg → Tor 2 (im Zwinger unter Beschuss) → Mittelhof → Tor 3 → Kernhof → Bergfried |

Maße aus `bauplaene/burgen_europa.md`, Höhenburg: Vorburg 35 × 38 m, Mittelhof 30 × 42 m, Kernhof 42 × 45 m, jeder Hof 5 m höher.

### B2. Regeln

1. **Nur der nächste Hof ist angreifbar.** Ein Hof gilt als genommen, wenn der Angreifer **15 s allein** darin steht. Entschieden als Startwert: ein Hof ist größer als ein Ortskreis.
2. **Genommene Höfe bleiben genommen,** solange der Angreifer das Tor dorthin hält. Holt der Verteidiger den Hof zurück (15 s allein), ist der nächste wieder gesperrt.
3. **Jedes Tor liegt unter Beschuss vom nächsthöheren Hof.** Schützen des Verteidigers auf der höheren Mauer schießen 25 % weiter in den unteren Hof. Im Zwinger gilt das von beiden Seiten.
4. **Enge:** Durch ein Tor passen höchstens zwei Reihen. Leitern gehen nur an der Vorburg und am Mittelhof, der Kern steht auf Fels.
5. **Kleine Besatzung hält lange:** Im Hof kämpfen höchstens **zwei Einheiten je Seite und Hof** (entschieden als Startwert, am Modell der Höhenburg zu messen). Wer wartet, steht draußen im Beschuss.
6. **Rückzug des Verteidigers:** Er darf eine Einheit durch das nächste Tor zurücknehmen, solange es zu ist. Ein Knopf am Hof („Zurück in den Mittelhof“), keine Einzelsteuerung.
7. **Ende:** Fällt der Kernhof, folgt der Bergfried (C). Hat die Burg keinen, endet die Schlacht dort.
8. **Zisterne** (nur Kampagne): bestimmt, wie viele Runden die Burg das Aushungern übersteht.

### B3. Führung durch den Computer

- Verteidiger: Schützen auf die Mauer des nächsthöheren Hofs, Nahkämpfer hinter das aktuelle Tor. Fällt das Tor, zieht er die schwächste Einheit einen Hof zurück.
- Angreifer: alles auf das eine Tor. Keine Verteilung auf mehrere Ziele (das ist der Unterschied zur Stadt). Leitern nur als zweiter Weg neben dem Tor.

### B4. Einstieg im Code

`ORTE.burg` (heute `null`). Gedacht: `ORTE.burg(plan)` liest den Bauplan (F), legt die Höfe als Orte mit Feld `stufe` an,
und `tick()` lässt nur den Ort mit der kleinsten offenen Stufe einnehmen. Die Wege liefert der Bauplan (`wege`), nicht das Straßenraster der Stadt.

---

## C. Bergfried: kurzes Finale (entschieden, nicht umgesetzt)

- **Solange der Kernhof umkämpft ist:** Der Turm schießt in den Hof (wie der Torturm: ein Pfeil alle 4 s, 42 m) und stärkt den Verteidiger im Hof (Moral +0,4 je Sekunde, wie die Kirche).
- **Fällt der Kernhof:** Die Schlacht hält an. Die letzte Einheit des Verteidigers steht im Turm. Es wird nicht im Turm gekämpft.
- **Der Angreifer wählt** auf einem einzigen Schild am Turm (drei Bildknöpfe in einer Spalte):

| Wahl | Dauer | Folge in der Schlacht | Folge in der Kampagne |
| --- | --- | --- | --- |
| Freien Abzug anbieten | sofort | Sieg ohne weitere Verluste | Die Turmbesatzung entkommt in die nächste eigene Provinz. Burg unbeschädigt |
| Feuer legen | 20 s | Sieg, keine eigenen Verluste, Besatzung tot oder gefangen (halb und halb) | Bergfried beschädigt: Burg zählt eine Stufe niedriger, bis sie repariert ist |
| Stürmen | 30 s | Sieg. Eigene Verluste: etwa so viele Männer, wie im Turm stehen. Besatzung gefangen | Gefangene (Lösegeld oder Feldherr), Burg unbeschädigt |

- **Der Verteidiger darf den Abzug ablehnen** (entschieden). Dann bleiben dem Angreifer Feuer und Sturm. Das Angebot gibt es nur einmal.
  - **Spieler als Verteidiger:** entscheidet selbst, zwei Bildknöpfe („Abziehen“, „Ausharren“). Darunter stehen seine drei Gründe als Zeichen: Mut, Vorräte, Entsatz.
  - **Computer als Verteidiger:** ein Punkt je zutreffender Zeile, bei **zwei oder drei Punkten lehnt er ab**, sonst zieht er ab. Kein Zufall, damit der Spieler es vorhersehen kann.

    | Grund | Punkt, wenn |
    | --- | --- |
    | Moral | Die Turmbesatzung hat mindestens die Hälfte ihrer vollen Moral |
    | Vorräte | Die Burg reicht noch für mindestens zwei Runden Belagerung (Kampagne). In der Freien Schlacht: Punkt, außer der Vorschaden der Mauer ist 0,5 oder höher |
    | Entsatz | In der Schlacht ist noch Verstärkung angekündigt, oder ein eigenes Heer kann die Provinz in der nächsten Runde erreichen |

  - **Folge der Ablehnung:** Wer ausharrt, verliert bei Feuer oder Sturm die ganze Besatzung (tot oder gefangen, wie in der Tabelle). Kommt in der Schlacht angekündigte Verstärkung an,
    bevor Feuer (20 s) oder Sturm (30 s) fertig ist, geht der Kampf um den Kernhof weiter. Die Zahlen sind Startwerte und nicht gemessen.
- Spielt der Computer den Angreifer: Abzug, wenn er über die Hälfte seiner Männer verloren hat, sonst Sturm. Feuer nur bei Völkern, die plündern.
- **Kapelle im Turm oder im Hof:** wird nie angezündet. „Feuer legen“ trifft nur den Turm selbst.
- Ein filmischer Moment ist hier nicht vorgesehen (nicht mehr Momente als heute). Die Wahl ersetzt den heutigen Schlussmoment nicht.

**Einstieg im Code:** `ORTE.bergfried` (heute `null`), aufgerufen aus `ORTE.stadtFaellt()`, sobald der letzte Hof gefallen ist.

---

## D. Zitadelle: zweiter Abschnitt derselben Schlacht (entschieden, nicht umgesetzt)

**Entschieden am 27.12.:** Die Zitadelle wird in derselben Schlacht gespielt. Fällt die Stadt, wählt der Angreifer auf einem Schild: **„Stürmen“** (Punkte 1 bis 4, Ende nach 5)
oder **„Stadt halten, Zitadelle aushungern“** (die Schlacht endet mit der Stadt in seiner Hand, Folge auf der Karte siehe 5).

Heute: `fest.innen==='zitadelle'` verlängert nur die Marktuhr von 45 auf 80 s.

Künftig:

1. **Beginn:** wenn die Stadt fällt, also die Marktuhr voll ist und die Mehrheit steht. Die Schlacht endet nicht, ein Satz: „Die Stadt ist gefallen. Die Zitadelle hält noch.“ Die Marktuhr beträgt dann wieder 45 s.
2. **Wer drin ist:** der Rest der Stadtwache. Alle Einheiten des Verteidigers, die noch stehen und näher als 60 m an der Zitadelle sind, ziehen sich hinein. Wer weiter weg ist, ist abgeschnitten und ergibt sich. Kein Befehl nötig.
3. **Ziel:** Tor oder Bresche der Zitadelle. Sie ist klein: ein Tor, kein Leiterangriff bei Stufe 4, Geschütze der Stadtmauer wirken nicht mehr.
4. **Vorteil aus der Stadt:** Jeder Schlüsselort, den der Angreifer hält, hilft. Es gilt A2: nur eroberte Orte wirken. Zeughaus: Munition. Torturm: Pfeile, falls in Reichweite. Kirche: Moral. Torhaus: Verstärkung.
5. **Ende:** 30 s allein im Hof der Zitadelle. Oder der Angreifer wählt am Anfang oder später **„Stadt halten“**: Die Zitadelle bleibt dann auf der Karte belagert (ohne Markt, ohne Nachschub, fällt nach wenigen Runden). Das ist kein Verlust, sondern eine Wahl.
6. **Burg als Zitadelle** (Akropolis, iberischer Burgbezirk): Abschnitt 2 läuft nach den Burgregeln (B), aber nur mit einem Hof.

**Einstieg im Code:** `ORTE.stadtFaellt()` gibt heute `false` zurück (die Schlacht endet). Künftig startet es Abschnitt 2 und gibt `true` zurück. `ORTE.zitadelle` ist heute `null`.

---

## E. Stadt, Burg, Zitadelle im Vergleich

|  | Stadt | Burg | Zitadelle |
| --- | --- | --- | --- |
| Ziele | 1 bis 4 Orte, freie Reihenfolge | 1 bis 3 Höfe, feste Reihenfolge | ein Hof |
| Einnehmen | 10 s allein im Kreis | 15 s allein im Hof | 30 s allein im Hof |
| Entscheidung | Markt 45 s und Mehrheit | innerster Hof, dann Bergfried | Tor oder Bresche, dann Hof |
| Verteidiger | verteilt sich, Wachen an Orten | staffelt sich nach hinten | Rest der Stadtwache |
| Angreifer | teilt sich auf | bleibt geballt | bleibt geballt, nutzt die Stadt |
| Schluss | Sieg oder Abschnitt Zitadelle | Wahl am Bergfried | Sieg oder Stadt halten |

---

## F. Datenformat für Burgen (Vorschlag)

Schlicht: Ringe als Polygonzüge in Metern mit Höhe und Dicke, Tore und Orte als benannte Punkte.
Das 3D-Modell der Höhenburg hat inzwischen ein eigenes Format: `BURG.plan` in `dev/docs/bauplan_format.md` (Zweig `ag-burg`, gelesen am 27.12.).
**Empfehlung: die Regeln lesen `BURG.plan` direkt**, ein zweites Format wäre doppelte Pflege. Abgleich:

| Regel braucht | in `BURG.plan` | fehlt noch |
| --- | --- | --- |
| Ringe als Polygonzug mit Höhe und Dicke | `ringe[].mauern[]` (`von`, `nach`, `hoehe`, `dicke`), `ringe[].umriss` | nichts |
| Tore als benannte Punkte | `tore[]` (`id`, `ring`, `x`, `z`, `n`, `durch`) | Torstärke (`hp`), Reihenfolge |
| Höfe | `hoefe[]` (`id`, `ring`, `umriss`) | `stufe` (Reihenfolge), `zeit` (15 s), `max` (Einheiten je Seite) |
| Laufwege | `wege[]` (`angriff`), `laufwege[]`, `treppen[]`, `rampen[]` | Sperrflächen als Wegenetz (steht dort selbst als offen) |
| Schlüsselorte | `orte[]` (`id`, `x`, `y`, `z`) | `typ` (Vorteil), `r`, `heilig` |
| Leitern erlaubt | nicht vorhanden | Liste der Ringe |

Achtung Achsen: `BURG.plan` hat x nach Osten zur Angriffsseite, die Schlacht greift entlang z an. Beim Einbau einmal drehen.

Die folgende Skizze zeigt nur die **Zusatzfelder** der Regeln in einer schlichten Form (Zahlen sind Platzhalter, nicht mit `burg.js` erzeugt):

```js
{
  id: 'hoehenburg_3', typ: 'burg',            // 'burg' | 'zitadelle'
  einheit: 'm', nord: 0,                      // x nach rechts, z zum Angreifer hin negativ, y = Höhe über dem Vortor
  ringe: [                                    // von außen nach innen
    { id: 'zwinger',  h: 4,  d: 1.2, y: 0,  zu: true,  pkt: [[-18,-30],[20,-30],[22,-12],[-20,-12]] },
    { id: 'vorburg',  h: 6,  d: 1.5, y: 0,  zu: true,  pkt: [[-20,-12],[22,-12],[20,26],[-18,26]] },
    { id: 'mittel',   h: 8,  d: 2.0, y: 5,  zu: true,  pkt: [...] },
    { id: 'kern',     h: 10, d: 2.2, y: 10, zu: true,  pkt: [...] }
  ],
  tore: [                                     // benannte Punkte auf einem Ring
    { id: 'tor1', ring: 'vorburg', x: 0,  z: -12, b: 3, r: 0,    hp: 1.0, zug: true },   // b = Breite, r = Blickrichtung, hp = Anteil der Torstärke
    { id: 'tor2', ring: 'mittel',  x: 14, z: 26,  b: 3, r: 1.57, hp: 1.3 },
    { id: 'tor3', ring: 'kern',    x: -8, z: 60,  b: 3, r: 0,    hp: 1.3 }
  ],
  hoefe: [                                    // Flächen zwischen den Ringen, in fester Reihenfolge
    { id: 'vorburg', stufe: 1, ring: 'vorburg', innen: 'mittel', x: 0, z: 8,  r: 14, zeit: 15, max: 2 },
    { id: 'mittel',  stufe: 2, ring: 'mittel',  innen: 'kern',   x: 4, z: 44, r: 13, zeit: 15, max: 2 },
    { id: 'kern',    stufe: 3, ring: 'kern',                     x: 0, z: 78, r: 15, zeit: 15, max: 2 }
  ],
  orte: [                                     // benannte Punkte mit Vorteil, wie in der Stadt
    { id: 'bergfried', typ: 'bergfried', x: 6,  z: 88, r: 5 },
    { id: 'zisterne',  typ: 'zisterne',  x: -6, z: 74, r: 4 },
    { id: 'kapelle',   typ: 'kirche',    x: 10, z: 70, r: 6, heilig: true }             // heilig: nie Ziel von Feuer
  ],
  wege: [                                     // Laufwege als Punktfolgen, Breite in m; die Führung läuft nur auf Wegen und in Höfen
    { von: 'feld', nach: 'tor1', b: 4, pkt: [[0,-60],[0,-30],[0,-12]] },
    { von: 'tor1', nach: 'tor2', b: 3, pkt: [[0,-12],[6,10],[14,26]] },
    { von: 'tor2', nach: 'tor3', b: 3, pkt: [[14,26],[4,44],[-8,60]] }
  ],
  leitern: ['vorburg', 'mittel']              // Ringe, an denen Leitern erlaubt sind
}
```

Pflicht für die Regeln: `ringe` (pkt, h, d), `tore` (ring, x, z), `hoefe` (stufe, x, z, r), `wege`. Alles andere ist optional.
Die Zahlen im Beispiel sind Platzhalter aus den Richtmaßen der Höhenburg, kein vermessener Plan.

---

## G. Messung

### G1. Heutige Regel: Vorteile nur für den Eroberer (Fassung 3)

Gemessen am 27.12.2026 mit `dev/tests/orte_mess.js`: Computer gegen Computer, Rechenlauf ohne Bild (`SCHLACHT.rechne`, 20 Schritte je Sekunde),
Software-Rendering in der Cloud. Grundfall: `gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=<Grad>&saat=<1 bis 8>`, Heere der Testseite
(Angreifer 213 Mann, Verteidiger 293). „Vorteil 30 % / 50 %“ = dem Verteidiger fehlen zu Beginn so viele seiner Männer.
Mit und ohne Orte liefen dieselben Saaten, Kräfteverhältnisse und derselbe gesäte Zufall. 96 Schlachten bei Grad 2 bis 4, dazu 16 mit voll ausgebauter Festung
(Grad 4 mit `fest=graben,schuetzen,torburg,hoch,zitadelle`, Saat 1 bis 4). Keine Seitenfehler. iPad nicht getestet.

**Siege des Angreifers:**

| Stadt | Kräfte | ohne Orte | mit Orten | Dauer ohne / mit (Median, s) | Gefallene Angreifer ohne / mit (Median) |
| --- | --- | --- | --- | --- | --- |
| Grad 2 | Vorteil 30 % | 4 von 8 | 4 von 8 | 378 / 308 | 120 / 101 |
| Grad 2 | Vorteil 50 % | 7 von 8 | 7 von 8 | 220 / 271 | 70 / 72 |
| Grad 3 | Vorteil 30 % | 3 von 8 | 4 von 8 | 312 / 274 | 106 / 112 |
| Grad 3 | Vorteil 50 % | 8 von 8 | 8 von 8 | 198 / 290 | 68 / 78 |
| Grad 4 | Vorteil 30 % | 7 von 8 | 6 von 8 | 269 / 275 | 88 / 100 |
| Grad 4 | Vorteil 50 % | 7 von 8 | 6 von 8 | 248 / 296 | 82 / 86 |
| **Grad 2 bis 4 zusammen** | | **36 von 48 (75 %)** | **35 von 48 (73 %)** | 243 / 286 | 82 / 87 |
| Voll ausgebaut | Vorteil 30 % | 0 von 4 | 0 von 4 | 212 / 195 | 142 / 131 |
| Voll ausgebaut | Vorteil 50 % | 0 von 4 | 0 von 4 | 204 / 224 | 137 / 134 |

Je Seite waren 2 Schlachten nach 900 s noch nicht entschieden, sie zählen hier als nicht gewonnen.

**Was das heißt**

- **Ziel erreicht:** Die Siegquote mit Orten ist ungefähr wie ohne. An den Zahlen des `ORTE`-Blocks wurde deshalb nichts weiter geändert.
- **Was die Stichprobe hergibt:** In 15 der 48 Paare ging die Schlacht verschieden aus (8-mal gewann der Angreifer nur ohne Orte, 7-mal nur mit).
  Der Unterschied beträgt −2 Prozentpunkte, die Unsicherheit rund ±16. Ein so großer Nachteil wie in Fassung 2 (−23 Punkte) ist damit unwahrscheinlich,
  ein kleiner von etwa 10 Punkten nicht ausgeschlossen. Einzelne Zeilen (8 Schlachten) sagen für sich wenig.
- **Voll ausgebaute Festung:** bleibt so schwer wie heute, 0 von 8 ohne und 0 von 8 mit Orten.
- **Dauer:** Median rund 40 s länger (243 zu 286 s), im Mittel 325 zu 340 s. Über 700 s: 6 von 48 ohne, 2 von 48 mit Orten.
- **Orte werden genutzt:** In 34 von 48 Schlachten nahm der Angreifer mindestens einen Ort, in 4 holte der Verteidiger einen zurück.
  Die meisten Siege fallen weiter durch das Zerschlagen des Heeres, nicht über den Markt (Markt: 5 mit, 7 ohne Orte).
- **Nicht gemessen:** gleich starke Heere und Verteidiger im Vorteil in Fassung 3, andere Epochen und Baustile, Sternfestungen, Mensch gegen Computer.
- `orte_t.js` weist die Wirkung von Kirche und Torturm vor und nach der Eroberung eigens nach. Zeughaus (Munition), Verstärkung am Torhaus und Zeitende
  haben keinen eigenen Nachweis.

**Folgerung:** Aus Sicht der Balance spricht nichts mehr gegen das Einschalten. Der Schalter bleibt bis zur Freigabe AUS. Empfehlung: vorher eine Schlacht
als Angreifer und eine als Verteidiger auf dem iPad mit `?orte=1` spielen, denn Bedienung und Lesbarkeit sind dort nicht getestet.

### G2. Frühere Fassungen (überholt)

- **Fassung 2** (Vorteile von Beginn an beim Verteidiger): bei Grad 2 bis 4 mit Vorteil für den Angreifer 31 von 40 Siegen ohne und 13 von 24 mit Orten.
  Das war der Anlass für Entscheidung 1 in Abschnitt I. Die Läufe hatten ungleiche Saaten und keinen gesäten Zufall, sind also nicht direkt mit G1 vergleichbar.
  Bei gleichen Kräften gewann der Angreifer 1 von 20 ohne und 2 von 12 mit Orten.
- **Fassung 1** (Kirche +0,8 Moral je Sekunde in 35 m, Torturm zwei Pfeile alle 3,5 s, je fehlendem Ort zwei Einheiten): bei Grad 3 mit Vorteil 0 von 5 Siegen.
  Daraufhin wurden Kirche und Torturm halbiert, und der Angreifer geht nur noch einen Ort nach dem anderen an.

---

## H. Belagerungsreihe im Hauptmenü (Skizze)

Entscheidung vom 27.12.: Neben der Freien Schlacht kommen „Berühmte Schlachten“ und eine „Belagerungsreihe“ ins Hauptmenü.
Hier nur, welche Belagerungen sich eignen und was die Schlacht dafür heute schon kennt. Die Reihenfolge ist ein Vorschlag, nichts davon ist gebaut oder gespielt.

### H1. Was die Schlacht heute schon kann

| Parameter | Werte | Wirkung |
| --- | --- | --- |
| `mauer.stufe` | 1 bis 3 | Höhe und Stärke der Mauer |
| `mauer.ep` | 0 bis 4 | Epoche: Antike, Völkerwanderung, Mittelalter, Frühe Neuzeit (ab 3 Bastionen und Batterien), Napoleon |
| `mauer.art` | `holz`, `stein`, `orient` | Palisade, Steinmauer, Lehm |
| `mauer.stil` | `ostasien_cn`, `ostasien_jp`, `suedost`, `indien`, `afrika`, `meso`, `anden` | Baustil außerhalb Europas |
| `mauer.sturm` | an | Mauer steht im Feld, Sturm wird gespielt |
| `mauer.ring`, `mauer.grad` | Grad 1 bis 4 | geschlossene Stadt, Größe, Zahl der Tore (1, 2, 3, 3) |
| `mauer.plan`, `mauer.form` | an/aus, Zahl | geplante (eckige) oder gewachsene Stadt, eigene Stadtform |
| `mauer.schaden` | 0 bis 1 | Vorschaden aus der Belagerung, ab 0,75 eine Bresche |
| `mauer.seite` | 0 oder 1 | wer verteidigt (Spieler als Verteidiger möglich) |
| `mauer.fest.graben` | Graben, `wasser`, `pfahl` | Hindernis vor der Mauer |
| `mauer.fest.turm` | `schuetzen`, `geschuetz`, `feuer` | Besatzung der Türme |
| `mauer.fest.tor` | `torburg`, `doppel` | stärkeres Tor |
| `mauer.fest.wall` | `hoch`, `dick`, `wehrgang` | Leitern dauern länger, Mauer hält mehr aus |
| `mauer.fest.innen` | `zitadelle` | heute nur längere Marktuhr |
| `mauer.geraet` | `ram`, `lad`, `tow`, `bat` | Ramme, Leitern, Belagerungsturm, Batterie des Angreifers |
| `mauer.orte` | an | Schlüsselorte (dieses Dokument, Standard aus) |
| Heere | Liste der Einheiten, `verst` (Verstärkung mit Zeit und Rand) | Kräfteverhältnis, Entsatz |
| `bdiff` | 0 bis 3 | Schwierigkeit der Führung |
| `klima`, `wetter`, `nacht`, `jahr` | wie in der Feldschlacht | Stimmung, Nachtangriff |
| `limit`, `zeitSieg` | Sekunden | Zeitgrenze |

Es fehlt für die Reihe: Burg mit Höfen (B), Bergfried (C), Zitadelle als Abschnitt (D), Fluss und Brücke im Sturm, Hafen.

### H2. Vorschlag für die Reihe (steigende Schwierigkeit)

Die Belagerungen sind nach Schwierigkeit geordnet, nicht nach Zeit. Daten und Abläufe sind Allgemeinwissen und **vor dem Bau zu prüfen**.

| Nr. | Belagerung | Epoche | Art | Seite des Spielers | Einstellung | Geht heute? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Keltisches Oppidum (Typ Avaricum, 52 v. Chr.) | Antike | Stadt, Holz-Erde-Mauer | Angreifer | Grad 1, Holz, Ramme und Leitern | ja |
| 2 | Iberischer Bergort (Typ Numantia, 133 v. Chr.) | Antike | Stadt, klein | Angreifer | Grad 2, Stein, Stufe 1, Orte an | ja |
| 3 | Syrakus (212 v. Chr.) | Antike | Stadt, geplant | Angreifer | Grad 3, Stufe 2, Türme mit Geschütz | ja, ohne Hafen |
| 4 | Weströmische Stadt hält gegen Belagerer (5. Jh.) | Völkerwanderung | Stadt, zu lange Mauer | **Verteidiger** | Grad 3, Vorschaden 0,4, wenige Einheiten | ja |
| 5 | Turmhügelburg (11. Jh.) | Mittelalter früh | Burg, ein Hof | Angreifer | Holz, ein Hof | braucht B |
| 6 | Höhenburg mit drei Höfen (Typ Marksburg) | Mittelalter hoch | Burg | Angreifer | drei Höfe, Bergfried | braucht B und C |
| 7 | Jerusalem (1099) | Mittelalter | Stadt mit Zitadelle | Angreifer | Grad 4, Belagerungsturm, Zitadelle. Heilige Stätten nur halten | braucht D |
| 8 | Château Gaillard (1203/04) | Mittelalter hoch | Burg, Werk für Werk | Angreifer | drei Höfe, Donjon | braucht B und C |
| 9 | Konstantinopel (1453) | Mittelalter spät | Stadt, Doppelmauer | **Verteidiger** | Grad 4, Wall dick, Gegner mit Batterie, Entsatz bleibt aus | ja, ohne zweite Mauer |
| 10 | Wien (1529) | Frühe Neuzeit | Stadt, alte Mauer mit neuem Wall | Verteidiger | Grad 4, Epoche 3, Zeitgrenze als Rettung | ja |
| 11 | Sternfestung (Typ Neuf-Brisach) | Frühe Neuzeit | Festung | Angreifer | Epoche 3, Bastionen, Vorschaden aus Laufgräben wählbar | ja, sehr schwer |
| 12 | Saragossa (1808/09) | Napoleon | Stadt, Häuserkampf | Angreifer | Epoche 4, Grad 4, viele Orte, Klöster nur halten | ja, Häuserkampf fehlt |

**Wie die Schwierigkeit steigt:** erst Grad und Mauerstufe, dann Ausbauten (`fest`), dann weniger Gerät, zuletzt `bdiff` und Zeitgrenze.
Die letzte Stufe (voll ausgebaute Festung ohne Vorschaden) soll ausdrücklich fast aussichtslos bleiben. Die Reihe bietet dort
einen wählbaren Vorschaden an („zwei Runden Beschuss“), damit der Spieler den Weg über Gerät und Geduld lernt.

**Außerhalb Europas** (später, wenn die Bauweisen stehen): Himeji-Typ (Japan, Höfe und Knicktor), Xiangyang (China, Vorhof), Chittorgarh (Indien, Rampe mit drei Toren).

**Gewalt:** darf realistisch gezeigt werden (Entscheidung 27.12.). Das ändert an diesen Regeln nichts. Heilige Stätten bleiben trotzdem nie Zerstörungsziel.

---

## I. Entscheidungen von Moritz (27.12.2026)

**Entschieden**

1. **Vorteile nur für den Eroberer.** Kirche/Tempel, Torturm und Zeughaus wirken nicht von Beginn an für den Verteidiger, sondern nur für die Seite, die den Ort
   im Kampf erobert oder zurückerobert hat. Mittlere Städte sollen durch die Orte nicht härter werden. **Umgesetzt**, Messung in G.
2. **Torhaus öffnet dem Angreifer das Nebentor** (ohne filmischen Moment): bleibt.
3. **Marktuhr ohne Mehrheit** läuft bis zur Hälfte und steht dann: bleibt.
4. **Zeitende:** Die Stadt hält, außer der Angreifer steht allein auf dem Markt und hat die Mehrheit: bleibt.
5. **Zitadelle** in derselben Schlacht, mit der Wahl „Stürmen“ oder „Stadt halten, Zitadelle aushungern“ (D): ja. Noch nicht gebaut.
6. **Bergfried:** Abzug, Feuer oder Sturm. Der Verteidiger darf den Abzug ablehnen, Regel in C. Noch nicht gebaut.
7. **Burg:** 15 s je Hof, höchstens zwei Einheiten je Seite im Hof als Startwert (B). Noch nicht gebaut.
8. **Brücke:** zurückgestellt, bis es Sturmschlachten mit Fluss gibt.

**Noch nicht ausdrücklich entschieden** (gilt bis dahin wie empfohlen)

- Verstärkung des Verteidigers kommt weiter am Markt an, auch wenn das Torhaus verloren ist.
- Automatische Auswertung in der Kampagne: Orte zählen dort nicht eigens.
