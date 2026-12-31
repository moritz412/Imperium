# Orts- und Personennamen je Epoche

31\. Dez. 2026 · Anlass (Moritz): 1792 standen „Nordetrurien“ und „Pannonien und Alpen“ auf der Karte.

## Wo die Namen stehen
| Was | Datei |
| --- | --- |
| Grundname (Antike) und Schlüssel | `005_programm.js` (`PROV_DEF`, `REGION_LIST`) |
| Städte je Epoche, ältere Tabelle | `016_asien_1.js` (`EP_CITY`) |
| Landschaften, weitere Städte, Provinzen; **die eine Funktion** | `016b_ortsnamen.js` (`ORT_T`, `REG_T`, `ortName`, `regName`) |
| Feste Namen einer Geschichte | `names` in der Geschichte, gehen vor |
| Häuser je Volk, deutsche Form | `033b_haeuser.js` (`HAUS_T`, `neuesHaus`, `hausN`) |
| Personennamen | `032` (`VN_T`), Ergänzungen und Bildkultur `033c_namen_luecken.js` |

`applyEpochNames` setzt `PROV_DEF[i].name/.city` und `REG[id].name`. Karte, Menüs, Meldungen und Schlacht lesen nur diese Felder. Test: `dev/tests/namen_welt_t.js`.

## Regeln
1. Der Name folgt der Epoche, nicht dem Besitzer. Er gilt für die ganze Epoche; bei Wechseln darin zählt der längere oder bekanntere Abschnitt.
2. Deutsche Bezeichnung, wo sie üblich war (Laibach, Üsküb, Angora, Küstendsche).
3. In Gallien und Britannien bleiben Stammesnamen in der Völkerwanderung: Die spätrömischen Gemeinden hießen weiter nach ihnen (Remer, Arverner).
4. Wo kein Name belegt ist, steht eine Beschreibung (Vardarland, Unterer Dnjepr), kein erfundener Name.
5. Eine Ausnahme von Regel 1: Die Stadt am Bosporus heißt ab der Frühen Neuzeit Istanbul, in christlicher Hand Konstantinopel.

## Geprüfte Fälle
| Fall | Entscheidung | Quelle |
| --- | --- | --- |
| Etrurien | „Tuscia“ löst Etruria ab. Das römische Tuszien ist Nordlatium (Viterbo, Patrimonium Petri), das langobardische die spätere Toskana. Darum liegt Florenz jetzt bei `arretium`, Viterbo bei `etrurien` | [Tuscia](https://wikiwand.com/EN/Tuscia) |
| Istanbul | Beide Namen waren osmanisch in Gebrauch, amtlich meist Kostantiniyye; im Westen bis ins frühe 20. Jh. Konstantinopel | [Names of Istanbul](https://en.wikipedia.org/wiki/Names_of_Istanbul) |
| Westgeorgien | Mittelalter „Abchasien“: Königreich bis 1008 mit Sitz Kutaissi | [Kingdom of Abkhazia](https://en.wikipedia.org/wiki/Kingdom_of_Abkhazia) |
| Meroe im Mittelalter | „al-Abwab“, belegt vom 10. bis 15. Jh. zwischen Makuria und Alwa | [al-Abwab](https://en.wikipedia.org/wiki/Kingdom_of_al-Abwab) |
| Weichselmündung | ab 1466 Königlich Preußen, ab 1772 Westpreußen | [Königliches Preußen](https://de-academic.com/dic.nsf/dewiki/812258) |
| Spätantike Provinzen (Flaminia, Cottische Alpen, Tarraconensis …) | Namen der Notitia Dignitatum | [Late Roman provinces](https://wiki.riteme.site/wiki/List_of_Late_Roman_provinces) |

Alle übrigen Einträge stammen aus dem Gedächtnis und sind **nicht** einzeln gegen Quellen geprüft.

## Zweifel
- Beginn der Epoche: „Mittelalter“ startet um 900, manche Namen sind erst später belegt (Neukastilien ab 1085, Livland, Mark Brandenburg 1157, Schlesien, Dauphiné).
- „Völkerwanderung“ startet 400: Engern, Wislanen, Poljanen und Kriwitschen sind erst Jahrhunderte später bezeugt.
- Neue Welt um 1500: Namen der Kolonialzeit gelten für die ganze Epoche (Zacatecas, Neu-Niederland), weil sie dort überwiegt.
- Korea und China tragen je Epoche die Namen der damaligen Bezirke; wo mehrere bestanden, der bekannteste.
- Gleiche Stadtnamen auf zwei Kontinenten (Córdoba, Valladolid, Kingston, Port Royal) sind historisch richtig.

## Personen
- Reihenfolge: eigene Zeile des Volkes, dann Kultur. Abgefallene Völker (Völkermosaik) nehmen Namen und Haus ihrer Kultur.
- `BILD_CUL` trennt Aussehen und Spielregeln, z. B. Massalia (Regeln keltisch, Bild griechisch), Córdoba (iberisch, arabisch), Ungarn um 1500 (Steppe, europäisch).
- Lücken: Für Nordamerika (Irokesen, Komantschen) gibt es keine eigenen Frauen- und Kinderbilder, dort stehen die mittelamerikanischen.
