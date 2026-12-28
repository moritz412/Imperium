# Stadtbild und Umland je Kulturraum (Schlacht, 28.12.2026)

Gilt für Stürme auf ummauerte Städte mit Ring (`GEL.mauer.ring`). Code: `dev/proto/stadt.js` (`umlandTyp`, `land`, `malen`,
`mixWahl`, `mix`), Aufruf in `STADTWAND` (`schlacht_spiel.html`). Maße und Bauweisen: `bauplaene/welt.md`.

## Häuser in der Stadt

| Bedingung (in dieser Reihenfolge) | Epoche | Hausmix |
|---|---|---|
| Baustil gesetzt (`stil`) oder Holzstadt (`art: holz`) | alle | wie bisher: Bildatlas je Stil |
| Stein oder Orient | Antike (0, 1) | `haus_antike.js`: rom, ost, kelt nach Kultur der Verteidiger |
| Orient (`art: orient`) oder Klima Wüste | Mittelalter (2) | **orient**: Flachdächer, Holzerker mit Gitter, Hofhäuser |
| Kultur griechisch | Mittelalter | **byz**: Bruchstein mit Ziegelbändern, Rundbogenfenster, flache Ziegeldächer, Obergeschoss auf Konsolen |
| Kultur arabisch, berber, semitisch, persisch, ägyptisch, kaukasisch | Mittelalter | **orient** |
| Kultur iberisch, latein, punisch (außer Klima Schnee) | Mittelalter | **sued**: Stein oder Putz, flache Dächer mit Überstand, Läden, Loggien, Arkaden |
| andere, Klima Mittelmeer (nicht germanisch, nordisch, slawisch, britisch, keltisch) | Mittelalter | **sued** |
| sonst | Mittelalter | Fachwerk (Mitteleuropa) |
| Stein, ohne Stil | Neuzeit, Napoleon (3, 4) | wie bisher: Bildatlas |

Kultur = Mehrheit der Verteidiger-Einheiten (Leibwache zählt dreifach). Zum Ansehen: `?bau=byz|sued|orient|nord`.
Große Bauten (byz, sued, orient) sind verkleinerte Typen ohne Vorbild und ohne religiöse Zeichen. Grundflächen wie bisher.

## Umland vor der Mauer

| Typ | Wann | Inhalt |
|---|---|---|
| (bisher) | Mitteleuropa und Mittelmeer bis Mittelalter | Hütten, Handwerk, Felder, Ruinen; Antike Gräber und Landgüter |
| neuzeit | Stein ohne Stil, Epoche 3, 4 | Glacis frei; weiter draußen Bauernhäuser, Scheunen, Wirtshaus, Landhäuser mit Garten, Windmühlen, Felder, Obstwiesen |
| orient | Orient oder Wüste, alle Epochen | Lehm- und Steinhäuser, Gehöfte, Dattel- und Obstgärten mit Mauern, Friedhof ohne Zeichen, Ziegelöfen, Brunnen, bewässerte Felder |
| japan | `ostasien_jp` | Höfe mit Zaun, Speicher auf Stützen, Reisfelder, Bambus, kleine Schreine |
| korea | `ostasien_cn` mit Kultur koreanisch oder Lage 124,3–131° O, 33–41,5° N | Hanok: Steinsockel, helle Wände, dunkles Holz, geschwungenes graues Ziegeldach, Ondol-Kamin, niedrige Feldsteinmauer |
| chinanord | `ostasien_cn`, Breite ab 33,5° | Lehmziegel, gerade Satteldächer, hohe Lehmmauern, Hirse- und Weizenfelder |
| chinasued | `ostasien_cn`, Breite unter 33,5° | weiße Wände, schwarze Ziegel, Stufengiebel, viele Reisfelder und Bambus |
| china | `ostasien_cn` ohne Breite | wie bisher |
| suedost | `suedost` | Pfahlhäuser, Palmen, Reisfelder, Speicher |
| indien | `indien` | Lehmhäuser, Gehöfte, Reis, Hirse, Obstgärten, Brunnen, Ziegelofen |
| holzkelt | Holzstadt, Kultur keltisch/britisch | Rundhäuser mit Kegeldach im Flechtzaun |
| holzgerm | Holzstadt, Kultur germanisch/nordisch | Langhäuser mit Strohdach, Grubenhäuser |
| holzslaw | Holzstadt, Kultur slawisch | Blockhäuser aus liegenden Stämmen, Speicher |
| holz | andere Holzstadt oder ohne `GEL.kultur` | wie bisher |
| nordam | Holzstadt mit karger Flora | Rindenhäuser, Trockengestelle, Mais |
| meso | `meso` | Adobehäuser, Milpa (Mais), Gärten, Speicher |
| anden | `anden` | Steinhäuser mit Stroh, Terrassen, Speicher, Pferche |
| afrika, habescha | `afrika`, `habescha` | Rundhöfe, Speicher, Pferche, Hirse bzw. Terrassenfelder |

Vor dem Haupttor stehen nahe der Mauer nur niedergebrannte Häuser und verlassene Karren.
Neues Umland ist kein Hindernis (Ausnahme: antike große Orientstadt, wo es vorher schon Hindernisse gab).
Es nutzt Bildatlas und Netz der Stadt und keine neuen Bilder. Die Orient-Häuser aus Bauteilen kosten im großen Sturm rund 55 Zeichenaufrufe mehr (320 auf 375).

## Offen

- Chinampas (Seefelder) fehlen; Mesoamerika zeigt nur Milpa.
- Stadt und Umland brauchen `GEL.kultur`, `GEL.breite`, `GEL.laenge` aus dem Hauptspiel.
- Häuser der Stadt selbst sind in der Neuzeit und in den Stil-Städten noch der alte Bildatlas.

## Gehöfte in der Feldschlacht

`hofBauen` nimmt `GEL.kultur`, sonst die Mehrheit der Gegner: Korea Hanok, Nordchina Lehmhaus, Südchina weißes Haus mit
Stufengiebel; bei den Nordhäusern Rundhaus (Kelten), Langhaus (Germanen), Blockhaus (Slawen). Grundflächen und Hindernisse unverändert.
