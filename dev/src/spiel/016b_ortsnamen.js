/* ===================== Ortsnamen je Epoche (31.12.) =====================
   Der Name folgt der Epoche, nicht dem Besitzer. Epochen: 0 Antike, 1 Völkerwanderung, 2 Mittelalter, 3 Frühe Neuzeit, 4 Napoleon.
   Zeile: Schlüssel; Landschaft; Stadt. Eintrag „2 Mark Tuszien“ = ab Epoche 2, bis der nächste Eintrag kommt. Leer = Grundname (005) bzw. EP_CITY (016).
   Nur Anzeige: Schlüssel, Regeln und Spielstände bleiben. Begründungen und Zweifel: dev/docs/ortsnamen.md.
   Alle Texte lesen weiter PROV_DEF[i].name/.city und REG[id].name; gesetzt werden sie nur hier (applyEpochNames), danach von Geschichten (scenNames). */
const ORT_T=`sabina;1 Sabina;2 Rieti
etrurien;1 Tuszien,2 Römisches Tuszien,3 Patrimonium Petri;1 Tarquinii,2 Viterbo
arretium;1 Nordtuszien,2 Mark Tuszien,3 Toskana;1 Florentia,2 Florenz
umbrien;2 Spoleto,3 Umbrien;2 Spoleto,3 Perugia
picenum;2 Mark Ancona,4 Marken;2 Ancona
samnium;2 Molise;2 Bojano,3 Campobasso
hirpinien;2 Benevent,3 Principato;2 Benevent
kampanien;3 Terra di Lavoro
apulien;2 Capitanata;2 Lucera,3 Foggia
daunien;2 Apulien,3 Terra di Bari;1 Canusium,2 Trani,3 Barletta
tarent;1 Salento,3 Terra d’Otranto
lukanien;2 Basilikata;2 Potenza
bruttium;2 Kalabrien;2 Cosenza
taurini;2 Mark Turin,3 Piemont
salasser;1 Grajische Alpen,2 Mark Ivrea,3 Aostatal;2 Ivrea,3 Aosta
insubrien;1 Transpadanien,2 Lombardei,3 Herzogtum Mailand,4 Lombardei
cenomanen;1 Brixia,2 Brescia;2 Brescia
aemilia;1 Aemilia,2 Emilia
ariminum;1 Flaminia,2 Pentapolis,3 Romagna;2 Rimini
messana;;2 Messina
lilybaeum;;2 Marsala,3 Trapani
sardinien_s;;2 Cagliari
sardinien_n;;2 Terranova,3 Sassari
korsika;;1 Aleria,2 Bonifacio,3 Bastia
karthago;1 Africa,2 Ifriqiya,3 Tunis
byzacena;2 Kairouan;2 Kairouan
numidien;2 Constantine;1 Constantina,2 Constantine
gaetulien;2 Dscherid;2 Tozeur
emporia;1 Tripolitanien
kyrenaika;;1 Ptolemais,2 Barka,3 Bengasi
marmarika;;2 al-Baratun
akordat;1 Barka-Tal
phazania;2 Waddan;1 Waddan
westnumidien;1 Altava,2 Tlemcen;1 Altava,2 Tlemcen
mauretanien;1 Tingitana,2 Tanger
volubilis;2 Fes;2 Fes
atlas;2 Marrakesch;2 Marrakesch
caesariensis;1 Caesariensis,2 Algier
ksour;2 Tahert,3 Tiaret;0 Tingartia,2 Tahert,3 Tiaret
memphis;2 Kairo
thebais;2 Oberägypten;2 Qus,3 Girga
pelusion;;1 Pelusium,2 Damiette
zypern;;1 Constantia,2 Nikosia
sinai;;2 al-Arisch
assuan;2 Assuan;2 Assuan
faras;;3 Derr
dongola;3 Dongola
meroe;2 al-Abwab,3 Schendi;2 al-Abwab,3 Schendi
alwa;3 Sennar;3 Sennar
aksum;2 Tigray;4 Adua
judaea;1 Palästina
phoenikien;2 Libanon
damaskus;2 Damaskus
nabataea;1 Arabia Petraea,2 Transjordanien;2 Kerak
palmyra;2 Tadmur;2 Tadmur
osroene;2 Edessa,3 Urfa
assyrien;2 Mossul;2 Mossul
babylonien;2 Irak
mesene;2 Basra;2 Basra
dura;;1 Circesium,2 Rahba
adiabene;2 Erbil;2 Erbil
nisibis;1 Nisibis,2 Dschazira,3 Mardin;2 Nisibin,3 Mardin
samarra;1 Bet Garmai,2 Samarra;0 Apollonia,1 Dastagird,2 Samarra
hira;0 Chaldäa,1 Hira,2 Kufa,3 Nadschaf;0 Borsippa,1 Hira,2 Kufa,3 Nadschaf
elymais;2 Luristan;0 Elymais,1 Schapurchast,3 Chorramabad
susiana;1 Chusistan;1 Gundischapur,2 Ahwas,3 Schuschtar
medien;2 Dschibal,3 Hamadan;1 Hamadan
persis;1 Pars,2 Fars;1 Istachr,2 Schiras
rhagai;1 Rai,3 Teheran;1 Rai,3 Teheran
hyrkanien;2 Tabaristan,3 Masandaran;3 Astarabad
siraf;;3 Lar
atropatene;2 Aserbaidschan;2 Täbris
herat;2 Herat
parthien;2 Nischapur,3 Maschhad;3 Maschhad
choresm;;3 Chiwa
hormus;;4 Bandar Abbas
ionien;2 Thrakesion,3 Aydın
lydien;3 Saruhan;3 Manisa
mysien;3 Karesi;3 Bergama
troas;3 Dardanellen;1 Ilium,2 Abydos,3 Çanakkale
karien;3 Menteşe;3 Bodrum
lykien;3 Teke;1 Myra,3 Meğri
pamphylien;3 Antalya;2 Attaleia,3 Antalya
phrygien;2 Anatolikon,3 Germiyan;2 Amorion,3 Kütahya
bithynien;2 Opsikion,3 Bursa;2 Nikaia,3 Bursa
paphlagonien;3 Kastamonu;3 Kastamonu
pontus;2 Armeniakon,3 Amasya;3 Amasya
galatien;2 Bukellarion,3 Angora;3 Angora
kappadokien;3 Kayseri;2 Kaisareia,3 Kayseri
lykaonien;3 Karaman
kilikien;3 Adana;3 Adana
kommagene;1 Euphratesia,3 Marasch;3 Marasch
melitene;2 Melitene,3 Malatya;3 Malatya
armenien;;1 Dwin,2 Ani,3 Eriwan
sophene;2 Diyar Bakr,3 Kurdistan;1 Martyropolis,3 Diyarbakır
kolchis;1 Lasika,2 Abchasien,3 Imeretien
iberia_k;1 Iberien,2 Georgien
albania_k;2 Dagestan;2 Kumuch
maeoten;1 Zichien,3 Kuban;2 Tmutarakan,3 Anapa
aetolien;;2 Naupaktos,3 Lepanto
thessalien;;1 Larissa
achaia;2 Peloponnes,3 Morea;2 Korinth
lakonien;;2 Mistra
messenien;;2 Modon
kreta;;1 Gortyn,2 Candia
chalkidike;;2 Hierissos
paionien;2 Vardarland;2 Prilep
odrysen;3 Rumelien;1 Beroë,3 Eski Zagra
philippopolis;0 Oberer Hebros,2 Obere Maritza;3 Philippopel
abdera;1 Rhodope,2 Boleron,3 Ägäisthrakien;2 Xanthi
serdica;1 Serdica,2 Sredez,3 Sofia
epirus;;1 Nikopolis,2 Arta,4 Ioannina
chaonien;1 Altepirus,2 Vagenetia,3 Delvina;2 Butrint,3 Delvina
illyrien;1 Praevalitana,2 Zeta,3 Skutari;2 Skutari
taulantier;1 Neuepirus,2 Albanien;1 Dyrrhachion,2 Durazzo
dalmatien;;1 Salona,2 Spalato
liburnien;2 Kroatien,3 Norddalmatien;1 Iadera,2 Zara
dardanien;2 Raszien,3 Amselfeld;3 Üsküb
japoden;1 Japodien,2 Krain;1 Emona,2 Laibach
dakien;2 Hunyad
transsilvanien;0 Apuler,1 Gepidien,2 Siebenbürgen;3 Weißenburg,4 Karlsburg
getien;1 Gotenland,2 Walachei;2 Tirgowischte,4 Bukarest
moldau;2 Moldau;2 Suczawa,3 Jassy
dobrudscha;0 Kleinskythien,2 Dobrudscha;2 Konstanza,3 Küstendsche
moesien;2 Bulgarien
triballer;1 Obermoesien,2 Serbien;2 Nisch
bastarnen;1 Terwingen,2 Bessarabien;2 Belgorod,3 Akkerman
pannonien;2 Österreich
aquincum;1 Pannonia Valeria,2 Ungarn
jazygen;;2 Szegedin
savia;2 Slawonien,3 Kroatien
noricum;2 Kärnten,3 Innerösterreich;2 Karnburg,3 Graz
raetien;1 Rätien,2 Ostschwaben
helvetier;1 Helvetien,2 Hochburgund,3 Schweiz
massalia;1 Massilia,2 Provence
narbo;1 Septimanien,3 Niederlanguedoc
tolosa;2 Toulouse,3 Oberlanguedoc
allobroger;1 Viennensis,2 Lyonnais
seealpen;3 Nizza
vasconen;2 Gascogne;2 Bayonne
segusiner;1 Cottische Alpen,2 Savoyen;2 Susa,3 Chambéry
vocontier;2 Dauphiné;2 Valence,3 Grenoble
arverner;2 Auvergne
lemoviker;2 Limousin;2 Limoges
bituriger;2 Berry
haeduer;2 Burgund
sequaner;1 Sequanien,2 Freigrafschaft
aquitanien;3 Guyenne
santonen;2 Saintonge;2 Saintes
piktonen;2 Poitou
mandubier;2 Auxois;2 Semur
lingonen;2 Langres;2 Langres
armorika;2 Bretagne;3 Rennes
osismer;2 Cornouaille,4 Finistère;2 Quimper,4 Brest
carnuten;2 Orléanais
parisier;1 Parisier,2 Franzien,3 Île-de-France
remer;2 Champagne
nervier;2 Flandern,3 Brabant
bellovaker;2 Beauvaisis;1 Caesaromagus,2 Beauvais
ambianer;2 Picardie;2 Amiens
atrebaten;2 Artois;2 Arras
eburonen;1 Tungrer,2 Haspengau,3 Lüttich;2 Lüttich
treverer;1 Belgica,2 Lothringen,3 Kurtrier
kaleter;2 Normandie
lexovier;2 Niedernormandie;2 Caen
tarraco;1 Tarraconensis,2 Katalonien
ilergeten;1 Ilerda,2 Lérida;2 Lérida
ilerkavonen;1 Dertosa,2 Tortosa;2 Tortosa
edetaner;1 Edetanien,2 Valencia
contestaner;1 Carthaginiensis,2 Murcia;1 Carthago Nova,2 Murcia
carpetaner;1 Carpetanien,2 Toledo,3 Neukastilien
keltiberien;2 Aragonien
belli;1 Bilbilis,2 Calatayud;1 Bilbilis,2 Calatayud
turdetaner;1 Baetica,2 Andalusien
gades;1 Gades,2 Cádiz
oretaner;1 Oretanien,2 Córdoba
malaka;1 Malaka,2 Granada
lusitanien;2 Portugal
konier;1 Ossonoba,2 Algarve;2 Silves,3 Faro
vettonen;1 Vettonien,2 Salamanca
gallaecia;2 Galicien;1 Lucus,2 Santiago de Compostela
asturer;1 Asturien;1 Legio,2 León,3 Oviedo
kantabrer;1 Kantabrien,2 Kastilien,3 Altkastilien;2 Burgos
vaccaeer;1 Campi Gothici,2 Tierra de Campos;2 Valladolid
bracarer;1 Bracara,2 Portucale,3 Minho
cantium;2 Kent
trinovanten;2 Essex
belgae_b;2 Wessex,3 Hampshire
dumnonier;1 Dumnonien,2 Devon;2 Exeter
dobunner;2 Gloucester;2 Gloucester
icener;2 Ostanglien;2 Norwich
corieltauver;2 Mercia,3 Midlands;2 Leicester
silurer;2 Wales;2 Mathrafal,3 Cardiff
briganten;2 Northumbrien,3 Yorkshire
votadiner;1 Gododdin,2 Lothian
kaledonier;1 Dalriada,2 Alba,3 Schottland;2 Scone,3 Perth
nordkaledonien;1 Pikten,2 Moray,3 Highlands;2 Inverness
orkney;;3 Kirkwall
laigin;2 Leinster
connacht;;2 Galway
ulaid;2 Ulster;1 Armagh,4 Belfast
mumu;2 Munster;2 Cashel,3 Cork
ubier;1 Ripuarien,2 Niederlothringen,3 Kurköln
chatten;2 Hessen
cherusker;1 Engern,3 Hannover
friesen;1 Friesland,3 Holland
sugambrer;1 Brukterer,2 Westfalen;2 Dortmund,3 Münster
suebi;1 Alamannien,2 Schwaben,3 Württemberg
vindeliker;1 Vindelikien,2 Bayern
hermunduren;1 Südthüringen,2 Franken
hermionen;1 Thüringen,2 Mark Meißen,3 Kursachsen
chauken;1 Sachsen,2 Bremen
boier;2 Böhmen
quaden;2 Mähren
semnonen;2 Brandenburg
langobarden_g;2 Lüneburg;2 Lüneburg,3 Lüneburg
nordalbingien;2 Holstein;2 Hamburg
angeln;2 Schleswig
kimbern;1 Jütland
rugier;2 Pommern;3 Stettin
lugier;1 Silingen,2 Schlesien
gutonen;1 Vidivarier,2 Pommerellen,3 Königlich Preußen,4 Westpreußen
veneter_w;1 Wenden,2 Masowien
kotiner;1 Wislanen,2 Kleinpolen
aestier;2 Prußen,3 Preußen,4 Ostpreußen
kuren;2 Kurland;2 Goldingen,3 Libau
aukstaiten;2 Litauen;3 Wilna
liven;2 Livland
esten;2 Estland
fennen;1 Finnen,2 Finnland
karelien;;3 Kexholm
dnjepr_o;2 Polozk
ostgauten;;2 Linköping
gautar;;3 Göteborg
smaland;;2 Växjö
haelsingland;;3 Gävle
vestland;;2 Bergen
viken;3 Akershus
seeland;;2 Roskilde,3 Kopenhagen
chersonesos;2 Krim,4 Taurien
bosporus;1 Bosporus,2 Kertsch
olbia;2 Unterer Dnjepr,3 Jedisan,4 Neurussland;2 Oleschje
skythen;1 Greutungen,2 Dnjeprsteppe,3 Saporoschje;2 Chortyzja,3 Sitsch
roxolanen;1 Donsteppe,3 Donkosaken
sarmaten;1 Wolgasteppe;3 Zarizyn
aorsen;1 Alanen,2 Alanien,3 Kabarda;2 Magas,3 Terki
kalmuken;4 Kalmückensteppe;0 Untere Wolga,1 Semender,2 Sarai,3 Sarai,4 Jenotajewsk
astrachan;3 Astrachan;3 Astrachan
budiner;1 Anten,2 Perejaslaw,3 Sloboda-Ukraine;2 Perejaslaw,3 Charkow
neurer;1 Poljanen,2 Kiewer Land,3 Ukraine;0 Chotiw,1 Kiew
sewerien;0 Melanchlänen,1 Sewerien;0 Desnaland,1 Tschernigow
woronesch;3 Woronesch;0 Donland,3 Woronesch
dregowitschen;0 Nordneurer,1 Dregowitschen,2 Turow,3 Weißrussland;0 Pripjetland,2 Turow,3 Minsk
smolensk;0 Oberer Dnjepr,1 Kriwitschen,2 Smolensk;0 Dnjeprland,1 Gnjosdowo,2 Smolensk
ilmen;2 Nowgorod,4 Ingermanland
oka;2 Moskau
rostow;1 Merja,2 Susdal,3 Obere Wolga;2 Wladimir,3 Jaroslawl
mordwinen;;0 Mordwa,3 Saransk
wjatka;2 Wjatka
wolgabulgaren;3 Kasan;3 Kasan
samara;;0 Samarabogen,2 Samarabogen,3 Samara,4 Saratow
waldai;2 Twer;0 Waldaihöhen,2 Torschok,3 Twer
kursk;2 Kursk;0 Seimland,2 Kursk
jaik;4 Uralkosaken;2 Jaizk,4 Uralsk
nogaier;;4 Gurjew
perm;;2 Tscherdyn,4 Perm
garamanten;2 Fessan;2 Zawila,3 Murzuk
siwa;;2 Siwa
yathrib;2 Medina;2 Medina
jemen;1 Himyar,2 Jemen
hegra;2 al-Ula;2 al-Ula
nadschd;;4 Diriyya
ghana;3 Walata;3 Walata
audaghost;3 Tagant;3 Tagant
takrur;3 Futa Toro
bono;4 Aschanti;4 Kumasi
zhili;0 Yan,1 Youzhou,2 Hebei,3 Zhili
shandong;0 Qi,1 Qingzhou,2 Shandong
henan;0 Zhongyuan,2 Henan
shanxi;0 Jin,1 Bingzhou,2 Hedong,3 Shanxi
guanzhong;3 Shaanxi
hexi;3 Gansu
amdo;4 Qinghai
sichuan;0 Shu,1 Yizhou,2 Sichuan
yunnan;1 Nanzhong,2 Dali,3 Yunnan
hubei;0 Chu,1 Jingzhou,2 Jinghu,3 Huguang,4 Hubei
jiangnan;0 Wu,1 Yangzhou,2 Jiangnan
zhejiang;1 Kuaiji,2 Liangzhe,3 Zhejiang
jiangxi;1 Jiangzhou,2 Jiangxi
hunan;0 Süd-Chu,1 Xiangzhou,2 Hunan
fujian;1 Min,2 Fujian
lingnan;0 Baiyue,1 Guangzhou,2 Lingnan,3 Guangdong
guangxi;1 Yulin,2 Guangxi
mandschurei;1 Buyeo,2 Balhae,3 Jurchen,4 Mandschurei
pjongan;0 Gojoseon,1 Nakrang,2 Seogyeong,3 Pyeongan
hamgyong;1 Okjeo,2 Donggye,3 Hamgyeong
hanseong;0 Hanland,2 Gyeonggi
gongju;0 Mahan,1 Ungjin,2 Chungcheong
gyeongju;0 Jinhan,1 Seorabeol,2 Gyeongsang
jeolla;1 Wansan,2 Jeolla
hakata;0 Tsukushi,2 Kyūshū
satsuma;1 Hayato,2 Satsuma
chugoku;1 Kibi,2 San’yō,3 Chūgoku
kinai;0 Yamato,2 Kinai
kanto;1 Bandō,2 Kantō
shangdu;0 Südliche Gobi,2 Chitan,3 Tschachar,4 Innere Mongolei
dsungarei;1 Jushi,2 Beschbalik,3 Moghulistan,4 Dsungarei
turfan;1 Gaochang,2 Qocho,3 Turfan
daiviet;0 Âu Lạc,1 Giao Châu,2 Đại Việt,4 Tonkin
champa;4 Cochinchina
angkor;0 Funan,2 Kambuja,3 Kambodscha
ayutthaya;2 Lavo,3 Ayutthaya,4 Siam
lanxang;2 Muang Sua,3 Lan Xang,4 Luang Prabang
pagan;1 Pyu,2 Pagan,3 Ava
pegu;1 Thaton,3 Pegu
malakka;2 Temasek,3 Malakka
srivijaya;3 Palembang
aceh;2 Lamuri,3 Aceh
golkonda;4 Haiderabad;4 Haiderabad
dekkan;4 Maharashtra;4 Pune
konkan;;4 Bombay
gondwana;;3 Deogarh,4 Nagpur
malwa;;4 Indore
vijayanagara;4 Karnataka;4 Bellary
koromandel;4 Karnatik;3 Kanchipuram,4 Madras
tenochtitlan;4 Mexiko;4 Mexiko
veracruz;4 Veracruz
michoacan;;4 Valladolid
yucatan;;4 Mérida
guatemala;;4 Guatemala
cusco;4 Cusco
newyork;4 New York;4 New York
quebec;4 Niederkanada
montreal;;4 Montréal
akadien;4 Neuschottland;4 Halifax
neufundland;;4 Saint John’s
huronen;4 Oberkanada;4 Kingston
jamaika;;4 Kingston
hispaniola;4 Saint-Domingue;4 Cap-Français
louisiana;;4 New Orleans
carolina;;4 Charleston
virginia;;4 Richmond
araukanien;;4 Arauco
collao;;4 Puno
rio;;3 Rio de Janeiro`;
const REG_T=`inseln;2 Sizilien und Sardinien
africa;2 Ifriqiya,3 Tunis und Tripolis
maur;2 Maghreb,3 Marokko und Algier
levante;0 Syrien und Phönikien,2 Syrien,3 Levante
kleinasien;3 Westanatolien
anatolien;0 Östliches Kleinasien,2 Anatolien
hellas;2 Griechenland
makedonien;3 Rumelien
illyrien;2 Dalmatien und Serbien
dakien;2 Bulgarien und Walachei,3 Donaufürstentümer
pannonien;2 Ungarn und Alpen,3 Österreich und Ungarn
gallien_sued;2 Südfrankreich
gallien_mitte;2 Mittelfrankreich
gallien_nord;2 Nordfrankreich
hisp_ost;2 Ostspanien
hisp_sued;2 Andalusien
hisp_west;2 Portugal und Galicien
britannien;2 England und Schottland,4 Großbritannien
hibernia;2 Irland
germ_west;2 Franken und Schwaben,3 Rheinlande und Bayern
germ_ost;2 Sachsen und Böhmen,3 Brandenburg und Böhmen
weichsel;2 Polen und Preußen
baltikum;0 Bernsteinküste,2 Livland und Finnland
steppe;3 Krim und Wildes Feld,4 Neurussland
rus;0 Nördliche Wälder,2 Rus,3 Moskowien,4 Russland
nubien;3 Nubien und Sennar
abessinien;0 Aksum und Horn,2 Abessinien und Horn
neuspanien;3 Mexiko,4 Neuspanien
nordost;3 Nordostamerika,4 Neuengland und Kanada
afghanistan;3 Kabul und Kandahar,4 Afghanistan
mandschurei;0 Liaodong,3 Mandschurei
mongolei;0 Nördliche Steppe,2 Mongolei`;
const ortLies=s=>{const L=[];if(s)for(const x of s.split(',')){const m=/^(\d) (.+)$/.exec(x);if(m)L[+m[1]]=m[2];}return L;},ortBis=(L,e)=>{for(let k=e;k>=0;k--)if(L&&L[k])return L[k];return null;};
const ORT={},ORT_REG={};
for(const z of ORT_T.split('\n')){const[id,n,c]=z.split(';');ORT[id]={n:ortLies(n)};if(c){const L=ortLies(c),B=(EP_CITY[id]||[]).slice();L.forEach((x,k)=>B[k]=x);EP_CITY[id]=B;}}
for(const z of REG_T.split('\n')){const[id,n]=z.split(';');ORT_REG[id]=ortLies(n);}
for(const d of PROV_DEF){d.city0=d.city;d.name0=d.name;}for(const R of REGION_LIST)R.name0=R.name;
/* Die eine Stelle für Namen: Landschaft (n) und Stadt (c) eines Orts in Epoche e. Heißt die Landschaft wie ihre Stadt und hat keinen eigenen Eintrag, wandert sie mit.
   Einzige Ausnahme vom „Epoche, nicht Besitzer“: die Stadt am Bosporus. Ab der Frühen Neuzeit Istanbul, in christlicher Hand weiter Konstantinopel. */
function ortName(id,e){const d=PROV_DEF[PI[id]];e=clamp(e==null?ep():e,0,4);let c=epCity(id,e)||d.city0;
  if(id==='byzantion'&&e>=3&&S&&S.prov){const o=S.prov[PI[id]].owner;try{if(o!=='frei'&&o!=='horde'&&facRel(o)!=='islam')c='Konstantinopel';}catch(x){}}
  return{n:ortBis(ORT[id]&&ORT[id].n,e)||(d.name0===d.city0?c:d.name0),c};}
function regName(id,e){return ortBis(ORT_REG[id],clamp(e==null?ep():e,0,4))||REG[id].name0;}
function applyEpochNames(){if(typeof S==='undefined'||!S)return;const e=ep();LOCIDX=null;for(const R of REGION_LIST)R.name=regName(R.id,e);
  PROV_DEF.forEach((d,i)=>{const o=ortName(d.id,e);d.city=o.c;d.name=o.n;ortSchild(i);});}
function ortSchild(i){const el=PLAB[i],t=el&&el.childNodes[1];if(t&&t.nodeType===3&&t.textContent!==PROV_DEF[i].name)t.textContent=PROV_DEF[i].name;}
// Wechselt der Bosporus den Besitzer, zieht der Name nach (Aufruf beim Neuzeichnen der Kartennamen). Geschichten behalten ihren festen Namen.
function ortBosporus(){if(!S||ep()<3||S.scen)return;const i=PI.byzantion,d=PROV_DEF[i],o=ortName('byzantion');if(d.city===o.c)return;d.city=o.c;d.name=o.n;LOCIDX=null;ortSchild(i);}
// Alte Meldungen nennen Namen früherer Epochen: Sprungmarken finden auch die
let ORT_ALT=null;function ortAlt(){if(ORT_ALT)return ORT_ALT;const L=[];for(const d of PROV_DEF)for(let e=0;e<5;e++){const o=ortName(d.id,e);L.push([o.n,PI[d.id]],[o.c,PI[d.id]]);}for(const d of PROV_DEF)L.push([d.name0,PI[d.id]],[d.city0,PI[d.id]]);return ORT_ALT=L.sort((a,b)=>b[0].length-a[0].length);}
