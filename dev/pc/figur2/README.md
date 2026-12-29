# Figuren v2 (Dez. 2026) – Figurenproduktion ohne PC

Läuft komplett per Python in der Cloud (oder am PC): `pip install bpy trimesh embreex numba xatlas scikit-image opencv-python-headless scipy`,
dazu MPFB 2 (https://github.com/makehumancommunity/mpfb2, `src/mpfb` als Erweiterung nach `<blender-extensions>/user_default/mpfb`, Grundnetz CC0).

| Schritt | Aufruf | Ergebnis |
|---|---|---|
| Körper mit Griffhänden | `python3 koerper.py <ordner>` | `koerper_eu|af|as.npz` |
| Soldaten (40 Kits) | `python3 bau.py <ordner> <ausgabe> alle` oder Kit-Namen | `f2_<kit>.json` + `_a` Farbe, `_n` Normale+Maske, `_r` AO/Rauheit/Metall (.webp) |
| Pferd, Elefant | `python3 tiere.py <alte k_-Pakete> <ausgabe>` | `f2_P_pferd`, `f2_E_elefant`, `b2_pferd`, `b2_elefant` |
| Bewegungen | `python3 bewegung.py <alte k_-Pakete> <koerper_eu.npz> <ausgabe>` | `b2_<kampfart>.json` (gemeinsam für alle Figuren der Kampfart) |

Ausgabe nach `dev/proto/figuren/`, dann `node dev/tools/off_schlacht.js`. Die alten `k_*.json` (Quelle der CMU-Bewegungen) stehen nur noch im
Git-Verlauf: `git show 46a01a3:dev/proto/figuren/k_A1_hastatus.json`.
- `kits.py` beschreibt jede Figur in wenigen Zeilen (Kleidung, Panzer, Helm, Schildmuster, Waffe). Neue Einheit = neuer Eintrag.
- `teile.py` Ausrüstung, `malen.py` Materialien (Stoff, Leder, Bronze, Eisen, Kettengeflecht, Haut …), `backen2.py` Atlas und Texturen, `netz.py` Werkzeuge.
- Drei Stufen: nah 6.500–9.900 Dreiecke, mittel 1.700, fern 480; Schatten immer aus der Fernstufe. Grenzen je Grafikstufe: `f0/f1/fmax` in `STUFEN`.
- Tönung in Volksfarbe über Maske (1 Stoff, 2 Schild bzw. Fell beim Pferd). Material `F2.material` im Schlachtkern (`dev/proto/schlacht_spiel.html`), Kopie `dev/proto/figur2.js` für die Ansichtsseite `dev/proto/figuren_ansicht.html`.

Nach `bewegung.py` noch `python3 reiterbogen.py ../../proto/figuren/b2_r_bogen.json` (Clip „bogen_reiter“, Bogenschuss im Sattel).
Danach `python3 muskete.py ../../proto/figuren <koerper_eu.npz>` (Musketenträger) und zuletzt `python3 boden.py ../../proto/figuren` (Gefallene liegen auf dem Boden).
Danach `python3 angriffe.py ../../proto/figuren` (Hieb, Stich, Lanze, Bogenschuss aus Schlüsselhaltungen; auf frischen b2-Dateien aufrufen, nicht zweimal).
Zuletzt `python3 mehr.py ../../proto/figuren [koerper_eu.npz]`: Stürze, Treffer, Deckung und die Zusatzclips (Überkopfhieb, tiefer Stich, Drängen, Gnadenstoß, Schrei, drei Tode). Danach `node dev/tools/off_schlacht.js` und OFF_VER erhöhen.

Reihenfolge aller Zusatzläufe: mehr.py → geschuetz.py → mehr2.py → tiere2.py → `python3 kamel.py ../../proto/figuren` (Dromedar auf dem Pferdegerüst, nimmt die Bewegungen aus b2_pferd), danach pc/kartenfiguren/backen.py.

Danach `python3 klettern.py ../../proto/figuren` (Leitern) und `python3 elefant_tod.py ../../proto/figuren` (Tod des Elefanten).

**Ganz zuletzt, einmal:** `python3 glatt.py ../../proto/figuren` (25.12.2026): macht aus den Gangarten nahtlose Schrittzyklen (vorher sprang ein Bein bei jedem Durchlauf), glättet alle Clips, belebt die Kampfhaltung und misst das Schritttempo. Kennzeichen `glatt` in der Datei verhindert einen zweiten Lauf.
Reife Köpfe: `NUR=eu_reif,af_reif,as_reif python3 koerper.py <ordner>`; `figur.py` nimmt sie automatisch, wenn die Dateien da sind.

## 26.12.2026: Waffen in der Faust, Leben in den Bewegungen
Reihenfolge nach neuen Rohclips (`b2_*.json`): `sturm.py` → `griff.py --ableiten <ordner> x` (legt stange, zweihand, pike an) → `leben.py` → `griff.py <ordner> <koerper_eu.npz>`.
Fertige Clips tragen das Kennzeichen `g`, fertige Dateien `leben`; die Rohfassung vor diesem Schritt steht in git (Stand v398).
`griff.json` hält je Kampfart die Lage der Waffe in der Faust. Ändert sie sich, müssen die Kits dieser Kampfart neu gebacken werden (`bau.py`, etwa 40 s je Kit).
`koerper.py` erzeugt die Fäuste mit geradem Handgelenk (`H_faust`, `H_faustl`).

Reiter: `lanze_gesenkt` ist seit v401 eine Schleife (loop in der Datei gesetzt).

## Haltung und Anatomie (26.12.2026)
- `haltung.py <ordner> <koerper_eu.npz> [art]` ist seit v404/v405 der **letzte Schritt** nach `griff.py`: senkt hochgezogene Schultern, richtet Hals und Blick,
  verbreitert die Spur, stellt Gewehr (bei Fuß, über, quer, am langen Arm, gefällt, Anschlag, Laden), Armbrust, Bogen (Vollauszug bis zum Kiefer), Pike/Hellebarde und die Zügelhand.
  Zusatzknochen `Waffe`, `Sehne`, `Pfeil` (p = -2, Lage in `d['frei']`): Kits der Arten muskete/armbrust/bogen/r_bogen müssen dazu passend gebacken sein.
  Ausgangsstand ohne `haltung`: `git show 91d3555:dev/proto/figuren/b2_<art>.json`.
- `studie.py <ordner> [art]` misst Rumpf, Hals, Blick, Hüfte, Knie, Spur gegen Referenzwerte des Menschen. Nach jeder Änderung an Clips laufen lassen.
- `welt.py`: Truppen außerhalb Roms (Spätrom, Südostasien, Korea, Qing, Strelitzen, Flügelhusaren, Nizam). Zuordnung im Schlachtkern: `weltPaket`.
- Gesichter: `figur.miene` (Ausdruck), `figur.gesichtsform` (eigene Kopfform je Kit und Look), Hautbemalung `malen.haut`.
- Pferd: `tiere.py <ordner mit k_P_pferd.json> <aus> pferd` (Grundnetz `pferd_grund.npz`, Lizenz in `dev/docs/lizenzen_modelle.md`); `b2_pferd.json` danach nicht übernehmen.

## 27.12.2026: Füße fest, Schild am Mann (nach haltung.py, jetzt die letzten Schritte)
- `fussfest.py <ordner>`: Stützfuß bleibt per IK am Boden, `speed` je Gang passt dazu; Huf rollt ab, Kamel im Pass, Elefant mit neuem Gang. Einmal je Datei (Kennzeichen `fest`).
- `tragen.py <ordner> <koerper_eu.npz>`: Schild nah am Körper, Klinge fest in der Hand, Pike waagrecht mit weitem Griff und Stoß, Gefallene lassen Arme und Schild sinken (Kennzeichen `trag`; Gewehr, Armbrust, Bogen unverändert).
- Prüfung: `node dev/tests/fussgleiten.js` (cm Rutschen je Schritt, vorher und nachher). Ausgangsstand ohne beide Schritte: `git show a19ee36:dev/proto/figuren/b2_<art>.json`.

## 28.12.2026: Tod, Pikengriff, Schild im Vorgehen (nach tragen.py, jetzt die letzten Schritte)
- `fallen.py <ordner> [art…]`: neun Todesbewegungen aus Schlüsselhaltungen mit IK, Endlage flach am Boden, Waffe und Schild liegen (Kennzeichen `fall`; beliebig oft wiederholbar, Cliplängen unverändert). Braucht die Kits der Kampfart.
- `pike2.py <ordner> [koerper_eu.npz]`: nur Pike: hintere Hand an der Hüfte, Stoß aus Hüfte und hinterem Bein. Einmal je Datei (Kennzeichen `pike2`); die Sarissa bleibt, weil der Schild an der vorderen Hand hängt.
- `schild2.py <ordner>`: Vorgehen und Sturm: Schild tiefer (Gesicht frei), Klinge nach vorn. Einmal je Datei (Kennzeichen `schild2`).
- Ausgangsstand ohne diese Schritte: `git show 5452f12:dev/proto/figuren/b2_<art>.json`.

## 28.12.2026: Ruhehaltungen, Sarissa, Reiterei (ganz zuletzt, in dieser Reihenfolge)
- Reihenfolge: … → fallen.py → `python3 reiter2.py ../../proto/figuren` → `python3 sarissa2.py ../../proto/figuren` → `python3 ruhe.py ../../proto/figuren`. Nach jedem neuen Lauf von fallen.py wieder sarissa2.py aufrufen (richtet nur den Schild der Gefallenen).
- `reiter2.py`: Pferdebeine in der Schwebe begrenzt, gesenkte Lanze bleibt im Ansturm ruhig (Kennzeichen `r2`).
- `sarissa2.py`: A7_phalangit-Schild am linken Unterarm, weiter Griff, Clips `sarissa_schraeg`, `sarissa_hoch`, `gehen_sarissa_hoch` (Kennzeichen `sar2`). Wird das Kit neu gebacken, sarissa2.py erneut aufrufen (bindet den Schild wieder an den Arm).
- `ruhe.py`: Ruhehaltungen `ruhe_bein`, `ruhe_ab`, `ruhe_stuetz`, `ruhe_blick` (Reiter ohne `ruhe_ab`); beliebig oft wiederholbar.
- Nach `bau.py` (oder wenn ein Kit mit Panzer neu gebacken wird): `python3 unterkleid.py ../../proto/figuren` – schiebt die Tunika unter Linothorax/Kürass, damit nichts durchsticht (beliebig oft wiederholbar).

## 28.12.2026: Seltene europäische Einheiten (`besondere.py`, Rossharnisch)
- `python3 bau.py <koerper> <ausgabe> A1_praetorianer …` (Kits in `besondere.py`; die Bewegungen kommen aus den vorhandenen b2-Dateien).
- Danach `unterkleid.py` (Panzerkits) und `sarissa2.py` (A7_silberschild, Schild am Arm).
- Pferd im Harnisch: `python3 tiere.py <ordner mit b2/k_pferd> <ausgabe> harnisch` → `f2_P_harnisch` (Profilfeld `pferd`).
- Profilfelder in `einheiten_kampagne.json`: `pferd` (Reittierpaket), `fell:'schimmel'`, `gross` (Körpergröße), `schlacht` (Faktor auf die Stärke nur in der Echtzeitschlacht, gemessen mit `balance_mess.js besondere`).

## 28.12.2026: Einwohner mit feinen Köpfen (`koepfe.py`, `kopf.py`, `zivil.py`)
- `python3 koepfe.py <koerper>` erzeugt 14 eigene Kopf-Grundnetze (`koerper_k_*.npz`), danach `python3 zivil.py <koerper> <ausgabe> bew alle` (etwa 2 min). `<ausgabe>` braucht `b2_schwert.json`.
- Je Kit 2–3 Köpfe als Looks; der Schlachtkern wählt sie aus der Zufallszahl der Person. `b2_zivil.json` hat 5 Haltungsblöcke (Mann, Alter, Frau, Amphore, Korb), Zuordnung in `F2.texturen`.
- Materialkanal der Einwohner = Stoffklasse (Haut .5, Stoff 1, Haar .25). `stufen[0].billig` ist die Nahfigur der Grafikstufe „niedrig“.
- Für Soldaten nutzbar: `kopf.setze(f, ordner, name, stil, marke)`.

## 29.12.2026: Traglasten, Haltung, Bärte
- Einwohner: `zivil.py <koerper> <ausgabe> bew alle` ruft `zivil_bew.py` (braucht `<ausgabe>/b2_schwert.json`). Lasten und Griffpunkte stehen nur in `lasten.py`; danach `mess_griff.py <ausgabe>` (Ziel höchstens 3 cm).
  Sack, Joch und Krug hängen am Zusatzknochen `Last` und sind nur in ihren Tragebewegungen sichtbar; `*_steht` hält die Last beim Stehen.
- Soldaten, einmal je Datei, nach allen anderen Schritten: `stand2.py ../../proto/figuren` (Standbein/Spielbein in `stehen`, `stehen_b`, `umsehen`), `bartweich.py ../../proto/figuren` (nach jedem Neubacken eines Kits erneut).
- `schau.py`: Figuren ohne Browser ansehen.

## 29.12.2026: Pferde, die teilnehmen
`pferd_fein.py ../../proto/figuren` (einmal; neue Knochen für Ohren, Kiefer, Mähne, Schweif, Muskeln, Augen), danach `pferd_fell.py` (einmal; Muskeln und Adern aus `vorlagen/pferd_braun.jpg`, KI-erzeugt mit Google Gemini, von Moritz) und `pferd_kampf.py` (wiederholbar; Kampf- und Standbewegungen).

## 29.12.2026: Gesichter aus Fotos (`gesicht3d.py`, Werkstatt `kopf3d/`)
- Vorlagen (KI-erzeugt mit Google Gemini, von Moritz; erfundene Personen): `vorlagen/gesicht_a*.jpg` (Mann: vorn, Profil, hinten), `gesicht_b.jpg` (Frau: vorn).
- `kopf3d/`: Gesichtspunkte (`lm.py`, MediaPipe Face Landmark, Apache 2.0) -> Kopfform (`warp.py`, drei Bilder; `frau.py`, ein Bild) -> `vorlagen/kopf_<x>.npz`. Pfade darin zeigen auf /home/claude/kopf.
- `gesicht3d.py` malt durch Projektion und macht daraus viele Männer: Kopfform (`SPENDER`), Hautton, Haarfarbe, Bart, Schnurrbart, Alter. Gilt für alle Soldaten (`figur.py`, aus mit `KOPF3=0`) und Einwohner (`stil(vorlage='a'|'b')`).
- Mimik: `mimikgewicht` schreibt je Ecke Kiefer/Lid/Braue nach `stufen[0].mk`; der Schlachtkern bewegt sie (005 `MIMIK`, 018 `mimik()`).
- Alles neu: `bau.py <koerper> <ausgabe> alle`, `zivil.py …`, dann `unterkleid.py`, `sarissa2.py`. `bartweich.py` und `foto.py` sind damit überholt.

## 29.12.2026: Echte Aufnahmen für Stand und Gang (`aufnahme.py`, ganz zuletzt)
- `python3 aufnahme.py ../../proto/figuren <ordner für BVH>` (fehlende CMU-BVH werden geladen; einmal je Datei, Kennzeichen `aufn`). Danach `node dev/tools/off_schlacht.js`.
- Ersetzt stehen/_b/_bereit, kampf_bereit, gehen/_b, vorgehen, laufen/_b, sturm/_b der Fußtruppen. Arme, Waffe, Schild aus dem bisherigen Clip (fest am Brustkorb), Füße per IK fest.
- Ausgangsstand ohne diesen Schritt: `git show a3a8fde:dev/proto/figuren/b2_<art>.json`. Schnitte: `dev/docs/lizenzen_bewegung.md`.

## 29.12.2026: Wucht und Vielfalt (`schwung.py`, nach `aufnahme.py`, ganz zuletzt)
- `python3 schwung.py ../../proto/figuren` (einmal je Datei, Kennzeichen `schwung`; `KOERPER=<koerper_eu.npz>`). Danach OFF_MAN und OFF_VER nachziehen.
- Angriffe mit Ausfallschritt, Hüfte vor Arm, Nachschwung; Treffer mit Kopfschlag und Rückschritt; Stürze mit nachziehenden Gliedern; Jubel in bis zu fünf Arten.
- Gleiche Saat = gleicher Ablauf: Längen der Einmal-Clips bleiben; ersetzte Schleifen tragen `len0` (alte Länge, nur sie sehen die Regeln), `tief` hält die
  Jubel-Sperre fest, `ruhe_hand` die alten Ruhehände. Prüfen: `node -r ./cloud.js bew_saat_t.js <gefecht> [gleich|code]` (alter Stand in `dev/tests/tmp_alt/`, nicht im Repo).
