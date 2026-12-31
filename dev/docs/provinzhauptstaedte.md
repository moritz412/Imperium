# Provinzhauptstädte

31\. Dez. 2026 · zu `konzept_eroberung_epochen.md`, Etappe 1 · Daten: `dev/src/spiel/081b_provinzen.js` (`PROV_SITZ`, `provSitz`, `provHaupt`)

Die Auswahl ist aus dem Gedächtnis getroffen. Die Spalte „Zweifel“ nennt die strittigen Fälle; fünf davon wurden am 31.12. nachgesehen (Abschnitt „Nachgesehen“), die übrigen nicht.
Stand des Spiels: 77 Provinzen, 519 Orte (das Konzept nennt 91 und 560).

## Wie der Sitz gilt

1. Fester historischer Ort je Provinz und Epoche (Tabelle).
2. Liegt die Reichshauptstadt seines Besitzers in der Provinz, ist sie die Provinzhauptstadt.
3. Gehört der Ort dem Spieler, gilt die eigene Wahl der Viertel (`vqHaupt`, auch nach dem Verlegen). Während eines Umzugs hat die Provinz keine.

Hält der Spieler nur andere Orte der Provinz, bleibt deren Markt-Hauptstadt der Viertel wie bisher (Regel unverändert); die Karte zeigt den historischen Sitz.

## Tabelle

Die Namen sind die Ortsnamen der Epoche. „–“ = Provinz noch ohne Orte.

| Provinz | Antike | Völkerwanderung | Mittelalter | Frühe Neuzeit | Napoleon | Begründung | Zweifel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mittelitalien | Roma | Roma | Rom | Rom | Rom | Rom, Mittelpunkt in jeder Epoche |  |
| Süditalien | Capua | Capua | Neapel | Neapel | Neapel | Capua, später Neapel, größte Stadt des Südens | Antike: Tarent; Völkerwanderung: Benevent |
| Norditalien | Mediolanum | Mediolanum | Mailand | Venedig | Mailand | Mailand: spätrömische Residenz, Signorie, Hauptstadt des Königreichs Italien. Frühe Neuzeit: Venedig | Völkerwanderung: Ravenna fehlt als Ort; Venedig oder Mailand |
| Tyrrhenische Inseln | Syrakus | Syrakus | Syrakus | Syrakus | Syrakus | Syrakus, Sitz Siziliens in Antike und byzantinischer Zeit | Ab dem Mittelalter wäre Palermo richtig, fehlt als Ort |
| Africa | Karthago | Karthago | Tunis | Tunis | Tunis | Karthago, später Tunis | Mittelalter: Kairouan |
| Mauretanien | Iol | Tingis | Volubilis | Algier | Algier | Caesarea, Residenz Mauretaniens; dann Tanger; im Mittelalter Fès (beim Ort Volubilis); danach Algier | Frühe Neuzeit und Napoleon: Fès oder Algier |
| Ägypten | Alexandria | Alexandria | Kairo | Kairo | Kairo | Alexandria, dann Kairo (beim Ort Memphis) |  |
| Levante | Antiochia | Damaskus | Damaskus | Damaskus | Damaskus | Antiochia, dann Damaskus (Omaijaden, Mamluken, Provinzsitz) | Frühe Neuzeit: Aleppo |
| Mesopotamien | Seleukeia | Ktesiphon | Bagdad | Bagdad | Bagdad | Seleukeia, Ktesiphon, Bagdad am selben Ort |  |
| Westliches Kleinasien | Ephesos | Ephesos | Bursa | Bursa | Izmir | Ephesos, Sitz der Provinz Asia; Bursa als erste osmanische Hauptstadt; Smyrna als Handelsstadt um 1800 | Mittelalter: Smyrna, Nikaia fehlt |
| Anatolien | Ankyra | Ankyra | Konya | Konya | Ankara | Ankyra, Sitz Galatiens; Konya, Sitz der Seldschuken von Rum | Antike: Amaseia; Frühe Neuzeit: Ankara |
| Kaukasus und Armenien | Armavir | Armavir | Tiflis | Tiflis | Tiflis | Armavir (Armenien), dann Tiflis | Mittelalter: Ani fehlt |
| Hellas | Athen | Korinth | Theben | Korinth | Athen | Athen; byzantinisch Korinth, dann Theben (Seide); Morea; Athen | Mittelalter und Frühe Neuzeit |
| Makedonien und Thrakien | Pella | Konstantinopel | Konstantinopel | Istanbul | Istanbul | Pella und Thessalonike, dann Konstantinopel |  |
| Illyrien und Epirus | Scodra | Epidamnos | Skopje | Skopje | Skopje | Scodra (illyrisches Königreich), Dyrrhachion, dann Skopje (serbisches Zarenreich) | Frühe Neuzeit: Sarajevo fehlt |
| Dakien und Moesien | Sarmizegetusa | Oescus | Tarnowo | Karlsburg | Karlsburg | Sarmizegetusa; Moesien mit Tarnowo (Bulgarien); Siebenbürgen mit Weißenburg | Napoleon: Bukarest fehlt |
| Pannonien und Alpen | Carnuntum | Vindobona | Buda | Wien | Wien | Carnuntum, später Wien; im Mittelalter Buda | Völkerwanderung: kein klarer Ort |
| Südgallien | Narbo | Tolosa | Toulouse | Lyon | Lyon | Narbo (Gallia Narbonensis), Toulouse (Westgoten), Lyon | Antike: Massalia |
| Mittelgallien | Bibracte | Burdigala | Bordeaux | Bordeaux | Bordeaux | Bibracte und Augustodunum, dann Bordeaux (Aquitanien) | Antike und Völkerwanderung mehrere Kandidaten |
| Nordgallien | Durocortorum | Lutetia | Paris | Paris | Paris | Reims, Hauptstadt der Remer und der Gallia Belgica; ab den Franken Paris |  |
| Osthispanien | Tarraco | Toletum | Toledo | Madrid | Madrid | Tarraco (Hauptstadt der Tarraconensis), dann Toledo und Madrid | Mittelalter: Barcelona |
| Südhispanien | Gades | Hispalis | Córdoba | Sevilla | Sevilla | Gades; westgotisch Sevilla; Córdoba im Kalifat; Sevilla | Antike: Corduba |
| Westhispanien | Scallabis | Bracara | Lissabon | Lissabon | Lissabon | Olisipo; Bracara als Sitz der Sueben; Lissabon | Antike: eher Emerita, fehlt |
| Britannien | Camulodunum | Durovernum | London | London | London | London; in der Völkerwanderung Canterbury (Kent) | Völkerwanderung |
| Hibernia | Dún Ailinne | Dún Ailinne | Dublin | Dublin | Dublin | Dún Ailinne, später Dublin | Antike: Emain Macha, Tara fehlt |
| Westgermanien | Goldberg | Colonia Agrippina | Köln | Amsterdam | Amsterdam | Köln; ab der Frühen Neuzeit Amsterdam | Frankfurt oder München wären vertretbar |
| Ostgermanien und Böhmen | Závist | Závist | Prag | Prag | Berlin | Böhmen mit Prag; um 1800 Berlin | Frühe Neuzeit: Berlin |
| Weichselland | Weichselmündung | Wawel | Krakau | Warschau | Warschau | Bernsteinküste, dann Krakau, ab 1596 Warschau | Antike: kaum Städte |
| Baltikum und Finnland | Daugmale | Daugmale | Riga | Riga | Riga | Daugmale, später Riga | Wenig Städte, auch Polozk |
| Skandinavien | Uppåkra | Uppsala | Lund | Stockholm | Stockholm | Uppåkra (Lund); Uppsala; Lund als Erzbistum; Stockholm | Kopenhagen fehlt |
| Pontische Steppe | Pantikapaion | Itil | Sarai | Bachtschyssaraj | Odessa | Pantikapaion; Itil und Sarai; Bachtschysaraj (Krimkhanat); Odessa | Napoleon |
| Russische Wälder | Gelonos | Kiew | Kiew | Moskau | Sankt Petersburg | Gelonos; Kiew; Moskau; Sankt Petersburg | Napoleon: Moskau |
| Persien | Ekbatana | Isfahan | Isfahan | Isfahan | Isfahan | Ekbatana; dann Isfahan | Völkerwanderung: Istachr bei Persepolis |
| Chorasan und Choresmien | – | Nischapur | Merw | Herat | Herat | Nischapur; Merw; Herat |  |
| Arabien | – | Mekka | Mekka | Mekka | Mekka | Mekka | Völkerwanderung: Medina |
| Jemen und Oman | – | Sanaa | Sanaa | Sanaa | Sanaa | Sanaa | Napoleon: Maskat |
| Nubien | – | Dongola | Dongola | Dongola | Dongola | Dongola (Makuria) | Ab der Frühen Neuzeit: Sennar fehlt |
| Abessinien und Horn | Aksum | Aksum | Aksum | Gondar | Gondar | Aksum, dann Gondar | Mittelalter: Lalibela fehlt |
| Sahara | – | Garama | Sidschilmasa | Agadez | Agadez | Garama; Sidschilmasa; Agadez |  |
| Westlicher Sudan | – | – | Koumbi Saleh | Timbuktu | Timbuktu | Koumbi Saleh (Ghana), Timbuktu |  |
| Mittlerer Sudan | – | – | Ndschimi | Gao | Kano | Ndschimi (Kanem), Gao (Songhai), Kano | Frühe Neuzeit: Ngazargamu |
| Wolga und Ural | – | Itil | Bolgar | Itil | Orenburg | Itil; Bolgar; Astrachan; Orenburg | Kasan liegt in der Provinz Rus |
| Swahili-Küste | – | – | Kilwa Kisiwani | Mombasa | Unguja | Kilwa, Mombasa, Sansibar |  |
| Hochland von Simbabwe | – | – | Groß-Simbabwe | Zvongombe | Khami | Groß-Simbabwe, Mutapa, Rozwi | Napoleon |
| Große Seen | – | – | Mengo | Mengo | Mengo | Buganda |  |
| Madagaskar | – | – | Antananarivo | Antananarivo | Antananarivo | Antananarivo |  |
| Neuspanien | – | – | – | Tenochtitlan | Tenochtitlan | Mexiko (beim Ort Tenochtitlan) |  |
| Mittelamerika | – | – | – | Iximché | Iximché | Guatemala |  |
| Karibik | – | – | – | Santo Domingo | Havanna | Santo Domingo, dann Havanna |  |
| Neufrankreich und Neuengland | – | – | – | Québec | Neu-Amsterdam | Québec; um 1800 New York | Napoleon: Boston oder Québec |
| Virginia und Carolina | – | – | – | Jamestown | Philadelphia | Jamestown, dann Philadelphia |  |
| Der Westen | – | – | – | – | Santa Fe | Santa Fe |  |
| Neugranada | – | – | – | Santafé de Bogotá | Santafé de Bogotá | Bogotá, Sitz des Vizekönigs |  |
| Peru | – | – | – | Lima | Lima | Lima, Sitz des Vizekönigs | Frühe Neuzeit: Cusco |
| Chile | – | – | – | Santiago | Santiago | Santiago |  |
| Río de la Plata | – | – | – | Buenos Aires | Buenos Aires | Buenos Aires |  |
| Brasilien | – | – | – | Salvador | São Sebastião | Salvador, ab 1763 Rio |  |
| Hindustan | – | – | – | Delhi | Delhi | Delhi |  |
| Afghanistan | – | – | – | Kabul | Kabul | Kabul | Napoleon: Kandahar |
| Indus | – | – | – | Multan | Multan | Multan |  |
| Gujarat und Malwa | – | – | – | Ahmedabad | Ahmedabad | Ahmedabad |  |
| Bengalen | – | – | – | Dhaka | Kalkutta | Dhaka, dann Kalkutta |  |
| Dekkan | – | – | – | Bijapur | Golkonda | Bijapur, dann Haidarabad (beim Ort Golkonda) |  |
| Südindien | – | – | – | Hampi | Madras | Vijayanagara, dann Madras |  |
| Nordchina | Luoyang | Luoyang | Kaifeng | Peking | Peking | Luoyang und Kaifeng, ab den Ming Peking |  |
| Westchina und Sichuan | Xianyang | Chang'an | Chang'an | Xi'an | Xi'an | Chang'an (Xi'an) | Ab der Frühen Neuzeit: Chengdu |
| Mittelchina am Jangtse | Ying | Jiankang | Hangzhou | Nanjing | Jiangning | Ying (Chu), Nanjing; im Mittelalter Hangzhou |  |
| Südchina | Panyu | Panyu | Guangzhou | Guangzhou | Kanton | Kanton | Mittelalter: Quanzhou |
| Mandschurei | Xiangping | Xiangping | Huining | Liaoyang | Mukden | Liaoyang, später Mukden; unter den Jin Huining |  |
| Korea | Wanggeom | Seorabeol | Kaegyŏng | Hanseong | Hanseong | Pjöngjang (Gojoseon), Gyeongju (Silla), Kaesong und Seoul |  |
| Westjapan | Na | Na | Dazaifu | Hakata | Fukuoka | Dazaifu und Hakata |  |
| Mitteljapan | Makimuku | Naniwa | Heian-kyō | Kyōto | Kyōto | Kyoto und Umgebung |  |
| Ostjapan | – | Musashi | Kamakura | Edo | Edo | Musashi, Kamakura, Edo |  |
| Mongolei | Longcheng | Mumocheng | Ordu-Baliq | Karakorum | Erdene Zuu | Orchontal (Karakorum) |  |
| Dsungarei und Turfan | – | Gaochang | Qocho | Turfan | Ürümqi | Turfan; um 1800 Ürümqi |  |
| Festland-Südostasien | Vyadhapura | Vyadhapura | Yasodharapura | Ayutthaya | Bangkok | Angkor und die Vorgänger, dann Ayutthaya und Bangkok | Völkerwanderung: Champa |
| Inselwelt Südostasiens | – | Palembang | Medang | Malakka | Batavia | Palembang (Srivijaya), Trowulan (Majapahit), Malakka, Batavia |  |

## Nachgesehen (31.12.)

Gelesen wurde je ein Artikel der englischen Wikipedia, keine Fachliteratur.

| Provinz | Frage | Ergebnis | Folge | Quelle |
| --- | --- | --- | --- | --- |
| Nordgallien, Antike | Titelberg oder Reims | Durocortorum war Vorort der Remer und wurde unter Augustus Hauptstadt der Gallia Belgica | geändert auf Reims (`remer`) | [Durocortorum](https://en.wikipedia.org/wiki/Durocortorum) |
| Südhispanien, Antike | Gades oder Corduba | Corduba war Hauptstadt der Hispania Ulterior (197 bis 19 v. Chr.) | bleibt Gades: Der Ort heißt im Spiel in der Antike Castulo, Corduba erst ab dem Mittelalter | [Hispania Ulterior](https://en.wikipedia.org/wiki/Hispania_Ulterior) |
| Anatolien, Frühe Neuzeit | Konya oder Ankara | Sitz der Provinz Anatolien war zuerst Ankara, ab dem späten 15. Jh. Kütahya | bleibt Konya: Ankara war da nicht mehr Sitz | [Anatolia Eyalet](https://en.wikipedia.org/wiki/Anatolia_Eyalet) |
| Hellas, Frühe Neuzeit und Napoleon | Korinth, Athen | Korinth war erster Sitz der osmanischen Morea (ab 1458–1460), danach mehrere Wechsel, ab 1786 Tripolitza | Korinth bestätigt; Tripolitza fehlt als Ort, Athen bleibt | [Morea Eyalet](https://en.wikipedia.org/wiki/Morea_Eyalet) |
| Illyrien, Frühe Neuzeit und Napoleon | Skopje oder Sarajevo | Sitz Bosniens wechselte zwischen Sarajevo, Banja Luka und Travnik | bleibt Skopje: Keiner der drei ist im Spiel ein Ort | [Bosnia Eyalet](https://en.wikipedia.org/wiki/Bosnia_Eyalet) |
