/* ===================== Herrscherhäuser je Volk und Epoche (31.12.) =====================
   Vorher galt nach Epochenwechsel, Thronkrise oder Ende einer Personalunion eine grobe Liste je Kultur (Sueben „Theodosianer“, Schottland „Normandie“, Oman „Afschariden“).
   Zeile: Volk|Epoche|erstes Haus, weitere. Das erste gilt am Anfang, die weiteren bei einem Dynastiewechsel. Fehlt eine Epoche, gilt die nächstliegende des Volkes.
   Fehlt ein Volk, gilt weiter die Liste der Kultur (033). hausN macht daraus die richtige deutsche Form. */
const HAUS_T=`samniten|0|Pontier,Egnatier,Haus des Papius
etrusker|0|Tarquinier,Cilnier,Haus der Spurinna
syrakus|0|Agathokleer,Deinomeniden,Haus des Hieron
tarent|0|Archyteer,Haus des Nikon
massilia|0|Protiaden,Haus des Euxenos
arverner|0|Haus des Luernios,Haus des Celtillus
belger|0|Suessionen,Haus des Galba
boier|0|Boier,Haus des Britomaris
epirus|0|Aiakiden,Haus des Tharypas
makedonien|0|Antipatriden,Antigoniden,Argeaden
athen|0|Philaiden,Alkmaioniden,Eteobutaden
sparta|0|Agiaden,Eurypontiden
odrysen|0|Odrysen,Haus des Seuthes
illyrer|0|Taulantier,Haus des Bardylis
dakier|0|Geten,Haus des Dromichaites
seleukiden|0|Seleukiden,Haus des Achaios
ptolemaeer|0|Ptolemäer,Haus des Magas
pergamon|0|Attaliden,Gongyliden
bithynien|0|Zipoitiden,Haus des Prusias
pontus|0|Mithridatiden,Haus des Pharnakes
karthago|0|Magoniden,Barkiden,Hannoniden
numider|0|Massyler,Masaesyler
keltiberer|0|Areväker,Haus des Leukon
lusitaner|0|Lusitaner,Haus des Punicus
qin|0|Ying,Bai,Wei
chu|0|Xiong,Qu,Jing
qi|0|Tian,Jiang
zhao|0|Zhao,Lian,Li
xiongnu|0|Luanti,Huyan,Xubu
gojoseon|0|Gija,Wiman
aulac|0|Thục,Triệu
funan|0|Funan,Haus des Kaundinya
westrom|1|Theodosianer,Anicier,Symmachier
ostrom|1|Theodosianer,Haus des Leon,Haus des Justinian
altsachsen|1|Wodansöhne,Haus des Hadugato
garamanten|1|Garamanten,Haus des Ierna
mauren|1|Haus des Masuna,Haus des Nubel
langobarden|1|Gugingen,Lethinger,Gausen
langobarden|2|Landulfiden,Haus des Arichis,Haus des Atto
alanen|1|Haus des Goar,Haus des Respendial
gepiden|1|Haus des Ardarich,Haus des Elemund
hunnen|1|Attiliden,Haus des Uldin
armenien_r|1|Arsakiden,Mamikonjan,Bagratiden
armenien_r|2|Bagratiden,Arzruni,Siuni
wenden|1|Haus des Boz,Haus des Dervan
sueben|1|Haus des Hermerich,Haus des Maldras
thueringer|1|Haus des Bisinus,Haus des Radulf
balten|1|Haus des Videvut,Haus des Skomantas
balten|2|Haus des Skomantas,Haus des Mindaugas
georgien_kgr|1|Chosroiden,Guaramiden
georgien_kgr|2|Bagratiden,Orbeliani
georgien_kgr|3|Bagratiden,Dadiani,Orbeliani
makuria|1|Haus des Silko,Haus des Merkurios
makuria|2|Haus des Zakaria,Haus des Georgios
sassaniden|1|Sassaniden,Mihran,Karen,Suren
himyar|1|Haus des Abkarib,Haus des Yusuf
ostgoten|1|Amaler,Haus des Witigis
skandinavier|1|Ynglinger,Skjöldunger
daenen|1|Skjöldunger,Haus des Froda
iren|1|Uí Néill,Connachta,Eóganachta
iren|2|Uí Néill,Ua Briain,Ua Conchobair,Mac Murchada
vandalen|1|Hasdingen,Silingen
franken|1|Merowinger,Arnulfinger,Agilolfinger
alemannen|1|Haus des Gibuld,Haus des Chnodomar
burgunder|1|Nibelungen,Haus des Gundowech
burgunder|2|Welfen,Bosoniden,Anskarier
burgunder|3|Valois-Burgund,Croÿ,Lalaing
briten|1|Haus des Vortigern,Haus des Cunedda,Haus des Coel
westgoten|1|Balthen,Haus des Leovigild
araber|1|Quraisch,Kinda,Lachmiden
aksum|0|Aksumiten,Haus des Zoskales
aksum|1|Haus des Ezana,Haus des Kaleb
aksum|2|Aksumiten,Zagwe
hephthaliten|1|Kidariten,Alchon
liang_n|1|Juqu,Duan,Lü
yan_h|1|Feng,Murong,Gao
qin_h|1|Yao,Fu
nwei|1|Tuoba,Yuwen,Dugu
jin_s|1|Sima,Huan,Xie,Liu
tarumanagara|1|Taruma,Haus des Purnavarman
linyi|1|Phạm,Haus des Gangaraja
pyu|1|Vikrama,Haus des Varman
rouran|1|Yujiulü,Haus des Shelun
goguryeo|1|Go,Yeon
baekje|1|Buyeo,Hae,Jin
silla|1|Gim,Bak,Seok
silla|2|Bak,Gim,Seok
buyeo|1|Hae,Haus des Dongmyeong
yamato|1|Yamato,Soga,Mononobe
kirchenstaat|2|Tusculum,Crescentier,Pierleoni,Conti
kirchenstaat|3|della Rovere,Medici,Farnese,Borghese,Colonna
kirchenstaat|4|Braschi,Chiaramonti,Rezzonico
venedig|2|Partecipazio,Candiano,Orseolo,Dandolo
venedig|3|Loredan,Gritti,Mocenigo,Venier
venedig|4|Manin,Mocenigo,Pisani
polanen|2|Piasten,Haus des Popiel
polen|3|Jagiellonen,Wasa,Sobieski,Radziwiłł
polen|4|Poniatowski,Czartoryski,Potocki
asturien|2|Haus des Pelayo,Jiménez,Haus des Ordoño
nordleute|2|Rolloniden,Tosny
kroatien|2|Trpimirović,Šubić,Svačić
ungarn|2|Árpáden,Aba,Csák
ungarn|3|Jagiellonen,Szapolyai,Báthory
sveakoenige|2|Munsö,Stenkil,Haus des Erik
angelsachsen|2|Wessex,Godwinson
northumbria|2|Uí Ímair,Haus Bamburgh
italien|2|Unruochinger,Anskarier,Widonen,Bosoniden
italien|4|Bonaparte,Savoyen,Este
cordoba|2|Umayyaden,Haus des al-Mansur,Abbadiden
granada|2|Nasriden,Ziriden
granada|3|Nasriden,Abencerragen
fatimiden|2|Fatimiden,Ziriden,Kalbiten
almohaden|2|Almohaden,Hafsiden,Meriniden
almoraviden|2|Almoraviden,Sanhadscha
wolgabulgaren_v|2|Haus des Almysch,Haus des Abdallah
chasaren|2|Aschina,Bulaniden
byzanz|2|Lakapenen,Makedonen,Dukas,Komnenen,Angeloi
rhomaeer|3|Palaiologen,Kantakuzenen,Laskariden
petschenegen|2|Haus des Kurya,Haus des Kegen
serbien|2|Vlastimirović,Vukanović,Nemanjiden
serbien|3|Branković,Lazarević,Mrnjavčević
serbien_f|4|Karađorđević,Obrenović,Nenadović
bulgaren|2|Krum,Kometopulen,Asen,Schischman
schottland|2|Alpin,Dunkeld,Moray,Bruce
schottland|3|Stuart,Douglas,Hamilton
frankreich|2|Karolinger,Robertiner,Kapetinger,Vermandois
frankreich_nz|3|Valois,Bourbon,Guise,Montmorency
frankreich_kaiser|4|Bonaparte,Bourbon,Orléans
frankrep|4|Bonaparte,Bourbon,Orléans
burgund_hz|2|Kapetinger,Bosoniden
burgund_hz|3|Valois-Burgund,Croÿ,Lalaing
boehmen|2|Přemysliden,Slavnikiden,Vršovci
ostfranken|1|Karolinger,Agilolfinger
ostfranken|2|Liudolfinger,Konradiner,Luitpoldinger,Salier
hrr|2|Liudolfinger,Salier,Staufer,Welfen
hrr|3|Habsburg,Luxemburg,Wittelsbacher
sachsen|2|Liudolfinger,Billunger,Welfen,Askanier
daenemark|2|Jelling,Estridsson,Haus des Gorm
daenemark|3|Oldenburg,Rantzau,Hvide
daenemark|4|Oldenburg,Augustenburg,Bernstorff
kiewer_rus|2|Rurikiden,Haus des Swenald
wikinger|1|Ynglinger,Haus von Lade
wikinger|2|Hårfagre,Haus von Lade,Haus von Møre
marokko|2|Idrisiden,Meriniden,Almohaden
marokko|3|Wattasiden,Saadier,Alawiden
marokko|4|Alawiden,Saadier
ghana|2|Cissé,Soninke,Sosso
seldschuken|2|Seldschuken,Danischmendiden,Ortokiden
swahili|2|Schirazi,Mahdali
swahili|3|Mahdali,Nabhani,Schirazi
swahili|4|Nabhani,Mazrui
karmaten|2|Dschannabi,Uyuniden
abbasiden|2|Abbasiden,Haus des Buya,Barmakiden
buyiden|2|Buyiden,Ziyariden,Kakuyiden
samaniden|2|Samaniden,Simdschuriden,Ghaznawiden
zaiditen|2|Rassiden,Yufiriden
zaiditen|4|Qasimiden,Rassiden
shu_q|2|Wang,Meng
nanhan|2|Liu,Zhao
wuyue|2|Qian,Wu
chu_ma|2|Ma,Zhou
jin_shatuo|2|Li,Shi,Liu
wu_s|2|Yang,Xu
hou_liang|2|Zhu,Li,Shi
min_k|2|Wang,Zhu
nantang|2|Li,Xu
tang|2|Li,Wu
song|2|Zhao,Yang
xixia|2|Weiming,Liang,Mozang
balhae|2|Dae,O
hubaekje|2|Gyeon,Bak
goryeo|2|Wang,Choe,Yi
uiguren|2|Yaghlakar,Ädiz
champa_k|2|Indrapura,Simhapura
champa_k|3|Vijaya,Panduranga
srivijaya|1|Haus des Jayanasa,Śailendra
srivijaya|2|Śailendra,Mauli
liao|2|Yelü,Xiao
heian|2|Yamato
emishi|2|Abe,Kiyohara,Isawa
khmer|2|Haus des Jayavarman,Mahidharapura
khmer|3|Varman,Haus des Ponhea Yat
daiviet|2|Khúc,Ngô,Đinh,Lý,Trần
daiviet|3|Lê,Mạc,Trịnh,Nguyễn
pagan|2|Haus des Pyinbya,Haus des Anawrahta
mataram_h|2|Sanjaya,Śailendra
mataram_h|4|Mataram,Mangkunegaran
zagwe|2|Zagwe,Salomoniden
medri_bahri|2|Bahr Negasch,Haus von Hamasien
medri_bahri|4|Bahr Negasch,Haus von Tsazega,Haus von Hazega
kanem|1|Duguwa,Sefuwa
kanem|2|Sefuwa,Bulala
bornu|3|Sefuwa,Bulala
bornu|4|Sefuwa,Haus des Kanemi
mali|2|Keita,Haus des Sakura
mali|3|Keita,Traoré
zimbabwe|2|Torwa,Haus des Mutota
mutapa|3|Mutapa,Torwa
rozvi|4|Changamire,Torwa
buganda|2|Kintu,Haus des Kimera
merina|2|Merina,Haus des Andriamanelo
sizilien_kgr|2|Hauteville,Staufer,Anjou,Barcelona
aragon|2|Jiménez,Barcelona,Cardona
aragon|3|Trastámara,Cardona,Luna
litauen_gf|2|Haus des Mindaugas,Gediminiden
songhai|3|Askia,Sonni
irland_l|3|FitzGerald,O’Neill,O’Donnell,Butler
irland_l|4|O’Neill,FitzGerald,Butler
habsburg|3|Habsburg,Starhemberg,Liechtenstein
habsburg|4|Habsburg-Lothringen,Liechtenstein,Schwarzenberg
oesterreich|4|Habsburg-Lothringen,Liechtenstein,Schwarzenberg
schweiz|3|von Diesbach,von Erlach,Reding
schweiz|4|von Erlach,Reding,von Salis
walachei|3|Basarab,Dănești,Drăculești,Craiovești
walachei|4|Phanarioten,Ghica,Cantacuzino
fundsch|3|Fundsch,Abdallab
fundsch|4|Fundsch,Hamadsch
florenz|3|Medici,Soderini,Strozzi
toskana|4|Habsburg-Lothringen,Bourbon-Parma,Medici
aethiopien|3|Salomoniden,Haus von Schoa
aethiopien|4|Salomoniden,Haus von Yedschu,Haus von Tigray
mamluken|3|Mamluken,Burdschi
mamluken|4|Mamluken,Haus des Ali Bey,Fikari
aegypten|4|Haus des Muhammad Ali,Mamluken
safawiden|3|Safawiden,Afschariden,Ustadschlu
krimkhanat|3|Giray,Schirin,Mansur
moskau_gf|3|Rurikiden,Godunow,Romanow,Schuiski
russland|4|Romanow,Orlow,Golizyn
deutschorden|3|Hohenzollern,Wettiner,Plettenberg
portugal|3|Avis,Braganza
portugal|4|Braganza,Cadaval
reichsfuersten|3|Wittelsbacher,Württemberg,Hessen
reichsfuersten|4|Wittelsbacher,Württemberg,Hessen,Baden
rheinbund|4|Wittelsbacher,Württemberg,Baden,Hessen
kursachsen|3|Wettiner,Askanier
kursachsen|4|Wettiner,Brühl
england|3|Tudor,Stuart,Howard,Seymour
kastilien|3|Trastámara,Habsburg,Mendoza
spanien|4|Borbón,Alba,Bonaparte
schweden|3|Sture,Wasa,Trolle,Oxenstierna
schweden|4|Holstein-Gottorp,Bernadotte,Fersen
brandenburg|3|Hohenzollern,Askanier
preussen|4|Hohenzollern,Hohenzollern-Schwedt
osmanen|2|Osmanen,Karesi
osmanen|3|Osmanen,Köprülü
osmanen|4|Osmanen,Köprülü
usbeken|3|Scheibaniden,Dschaniden,Mangiten
usbeken|4|Mangiten,Dschaniden
kasan|3|Haus des Ulug Mehmed,Giray
azteken|3|Haus des Acamapichtli,Haus des Tezozomoc
inka|3|Hanan Cusco,Hurin Cusco,Tomebamba
maya|3|Xiu,Cocom,Canek
tarasken|3|Uacúsecha,Haus des Tariácuri
muisca|3|Haus von Bacatá,Haus von Hunza
mapuche|3|Lof von Arauco,Lof von Purén,Lof von Tucapel
irokesen_v|3|Bärenclan,Wolfsclan,Schildkrötenclan
irokesen_v|4|Wolfsclan,Bärenclan,Schildkrötenclan
haudenosaunee|3|Bärenclan,Wolfsclan,Schildkrötenclan
komantschen|4|Kotsoteka,Penateka,Yamparika
mogulreich|3|Timuriden,Suriden
mogulreich|4|Timuriden,Barha
vijayanagara|3|Tuluva,Aravidu,Saluva
gujarat_s|3|Muzaffariden,Haus des Bahadur
bengalen_s|3|Husain Schahi,Karrani
hanthawaddy|3|Haus des Wareru,Haus des Dhammazedi
taungoo|3|Taungoo,Ava
aceh_s|3|Meukuta Alam,Haus des Ali Mughayat
aceh_s|4|Bugis,Meukuta Alam
radschputen|3|Sisodia,Rathore,Kachwaha
radschputen|4|Kachwaha,Sisodia,Rathore
lodi|3|Lodi,Sayyid,Suriden
merina|3|Merina,Haus des Ralambo
lanxang_k|3|Khun Lo,Haus des Visoun
dekkan_s|3|Adil Schahi,Nizam Schahi,Qutb Schahi
brunei_s|3|Bolkiah,Haus des Scharif Ali
uesugi|3|Uesugi,Nagao
hojo_g|3|Go-Hōjō,Ōta
hosokawa|3|Hosokawa,Miyoshi
ouchi|3|Ōuchi,Sue
imagawa|3|Imagawa,Asahina
oda|3|Oda,Shiba
mori|3|Mōri,Kikkawa,Kobayakawa
zamorin|3|Samuthiri,Haus Eranad
moghulistan|3|Tschagatai,Dughlat
tunis|3|Hafsiden,Muradiden
tunis|4|Husainiden,Muradiden
demak|3|Demak,Pajang
joseon|3|Yi,Kim,Yun
joseon|4|Yi,Kim,Hong
ming|3|Zhu,Li,Zheng
suedming|3|Zhu,Zheng
tungning|3|Zheng,Liu
qing|4|Aisin Gioro,Niohuru,Fuca
taiping|4|Hong,Yang
ayutthaya|3|Suphannaphum,Sukhothai,Prasat Thong
siam|4|Chakri,Bunnag
konbaung|4|Konbaung,Haus des Naungdawgyi
tayson|4|Nguyễn,Trần
nguyen|4|Nguyễn,Tống
malakka_s|3|Haus von Malakka,Bendahara
johor|4|Bendahara,Temenggong
nyuan|3|Borjigin,Choros
khalkha|4|Borjigin,Haus des Abatai
dsungaren|3|Choros,Choschut
jurchen|3|Aisin Gioro,Nara,Tunggiya
tuareg|3|Kel Ayr,Itisan
tuareg|4|Kel Ayr,Kel Ahaggar
algier|3|Barbarossa,Haus des Salih Reis
algier|4|Haus des Baba Ali,Haus des Hassan
neapel|3|Trastámara,Aragona,Carafa
neapel|4|Bourbon-Sizilien,Murat,Ruffo
sardinien_p|4|Savoyen,Carignan
genua|3|Doria,Spinola,Fieschi
genua|4|Cambiaso,Doria,Durazzo
niederlande|3|Oranien-Nassau,Wassenaer,Brederode
niederlande|4|Oranien-Nassau,Bonaparte
grossbritannien|4|Hannover,Stuart,Wellesley
venedig|4|Manin,Mocenigo
griechenland|4|Kapodistrias,Mavromichalis,Ypsilantis
rumaenien|4|Ghica,Sturdza,Cantacuzino
perser|4|Kadscharen,Zand
durrani|4|Durrani,Barakzai
scherifen|3|Haschimiten,Haus des Barakat
wahhabiten|4|Saud,Haus des Scheichs
oman_sultanat|3|Nabhaniden,Yaruba
oman_sultanat|4|Said,Yaruba
sokoto|4|Haus des Usman dan Fodio,Haus des Abdullahi
fulbe|4|Haus des Karamoko Alfa,Haus des Ibrahima Sori
haiti|4|Louverture,Dessalines,Christophe,Pétion
neuspanien_v|3|Mendoza,Velasco
neuspanien_v|4|Güemes,Gálvez
neugranada_v|3|Mendoza,Quesada
neugranada_v|4|Ezpeleta,Caballero
peru_v|3|Pizarro,Toledo
peru_v|4|Taboada,Amat
la_plata_v|3|Mendoza,Garay
la_plata_v|4|Arredondo,Vértiz
brasilien_v|3|Albuquerque,Sousa
brasilien_v|4|Braganza,Andrada
brasilien|4|Braganza,Andrada
neufrankreich|3|Champlain,Frontenac
neufrankreich|4|Montcalm,Le Moyne
virginia_c|3|Berkeley,Dale
kanada|4|Carleton,Simcoe
usa|4|Washington,Adams,Jefferson
mexiko|4|Iturbide,Guerrero
zentralamerika|4|Aycinena,Morazán
grosskolumbien|4|Bolívar,Santander
peru|4|San Martín,La Mar
chile|4|O’Higgins,Carrera
argentinien|4|Belgrano,Alvear
eic|4|Cornwallis,Hastings,Clive
marathen|3|Bhonsle,Ghorpade
marathen|4|Bhat,Shinde,Holkar
sikh|4|Sukerchakia,Ahluwalia,Kanhaiya
haiderabad|4|Asaf Dschahi,Haus des Tegh
mysore_k|4|Wodeyar,Haus des Haidar Ali
bengalen_n|4|Haus des Mir Dschafar,Haus des Aliwardi
satsuma_h|4|Shimazu,Komatsu
choshu|4|Mōri,Kikkawa
aizu|4|Matsudaira,Hoshina
tokugawa|4|Tokugawa,Matsudaira`;
const HAUS={};for(const z of HAUS_T.split('\n')){const[p,e,h]=z.split('|');(HAUS[p]=HAUS[p]||[])[+e]=h.split(',');}
// Häuser dieses Volkes in Epoche e (oder der nächstliegenden), sonst null
function hausListe(f,e){const H=HAUS[facPid(f)];if(!H||fremdCul(f))return null;e=clamp(e==null?ep():e,0,4);for(let k=0;k<5;k++){if(H[e-k])return H[e-k];if(H[e+k])return H[e+k];}return null;}
// Neues Haus bei Dynastiewechsel: aus dem eigenen Volk, dann der eigenen Kultur, dann ein Geschlecht aus dem Namensvorrat. Nie ein fremdes
function neuesHaus(f,alt,frei){const ok=h=>h&&h!==alt&&(!frei||frei(h)),A=(hausListe(f)||[]).filter(ok);if(A.length)return rnd1x(A);
  if(!hausListe(f)){const B=(houseList(f)[clamp(ep(),0,4)]||[]).filter(ok);if(B.length)return rnd1x(B);}
  let C=[];try{C=((cpool(f)||{}).s||[]).filter(h=>/^\p{Lu}/u.test(h)&&!/^(Khan|Beg|Pascha|Bey|Reis|Mirza|Efendi|Agha|Sultan|Dey|Jarl)$/.test(h)&&ok(h));}catch(e){}return C.length?rnd1x(C):alt;}
/* Deutsche Form: „Haus der Fabier“, „Haus Tudor“, „Haus des Ezana“, „Wolfsclan“. Passt nach „aus dem“, „im“, „das“ und allein. */
const HAUS_PL=new Set('Amaler Babenberger Catuvellauner Ilergeten Seldschuken Árpáden Boier Geten Odrysen Lusitaner Taulantier Garamanten Seleukiden Welfen Salier Staufer Ottonen Piasten Jagiellonen Balthen Balten Kuschiten Makurier Mamluken Rajputen Mexica Wodansöhne Masyler Uacúsecha Medici Gausen Makedonen Palaiologen Kantakuzenen Lakapenen Komnenen Angeloi Kometopulen Widonen Bourbonen Phanarioten Osmanen Alanen Gepiden Thüringer Alemannen Quaden Anten Wenden Prußen Petschenegen Fundsch Skjöldungen Ynglinge Sayfawa Abdallab Hamadsch Quraisch Connachta Eóganachta Soninke Sanhadscha Kinda Drăculești Dănești Craiovești Vršovci Alawiten Haschimiten Almoraviden Almohaden Suessionen Senonen Teutonen Askanier Wettiner Rassiden Taranesen Kalbiten Kidariten Mangiten Cherusker Markomannen Chatten Sueben Briganten Icener Trinovanten Häduer Allobroger Arverner Aksumiten Kantabrier Magoniden Theodosianer Konstantiner Kadscharen Wittelsbacher Abencerragen Hohenzollern'.split(' '));
const HAUS_EZ=new Set(['Habsburg-Lothringen','Venier']);
// Diese Reiche kennen keinen Thron, der vererbt wird: Rat, Versammlung oder Konklave wählt. Nur Worte, die Regeln der Nachfolge bleiben (31.12.)
const RAT_WAHL=new Map([['Nationalkonvent','Der Konvent'],['Tagsatzung','Die Tagsatzung'],['Ostindien-Kompanie','Der Rat der Kompanie'],['Stuhl Petri','Das Konklave'],['Rat von Onondaga','Der Große Rat']]);
const ratWahl=f=>{try{return RAT_WAHL.get(S.fac[f].dyn.house)||'';}catch(e){return'';}};
function hausN(h){h=String(h||'?').trim();if(h==='Stuhl Petri')return'Haus Petri';if(RAT_WAHL.has(h)||/^(Haus|Lof|Rat|Cacicazgo)\b|clan$/.test(h))return h;if(h==='Deys von Algier')return'Haus der '+h;if(/^Zipa /.test(h))return'Haus des '+h;
  if(HAUS_EZ.has(h))return'Haus '+h;
  return(HAUS_PL.has(h)||/[a-zäöüß](iden|uden|aner|iner|inger|ingen|unger|ier|yler|äker|äer|ianer|lfinger|aden|aken|eer|äern|ichen|tiden|burger|osianer|enser)$/.test(h)&&!/(Nibelungen)$/.test(h))||h==='Nibelungen'?'Haus der '+h:'Haus '+h;}
