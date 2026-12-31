/* ===================== Personennamen: Lücken und Trennungen (31.12.) =====================
   Ergänzt VN (032, gleiches Zeilenformat: Volk|Epochen|Männer|Frauen|Beinamen). Was hier steht, geht der Tabelle in 032 vor.
   Anlass: Völker ohne eigene Zeile fielen auf die Kultur zurück (Sokoto hieß „Sundiata“, Caesars Hof in Ägypten „Petosiris“),
   geteilte Zeilen mischten Fremdes (Scherifen „al-Yarubi“, Abbasiden „Schirkuh“, Moghulistan „Galdan“). */
const VN_NEU=`italien_staaten|3-3|Ludovico,Galeazzo,Francesco,Federico,Alfonso,Ercole,Guidobaldo,Ferrante,Bartolomeo,Gian Giacomo|Beatrice,Isabella,Lucrezia,Caterina,Bianca,Elisabetta|Sforza,Este,Gonzaga,da Montefeltro,Malatesta,Bentivoglio,Colleoni,Trivulzio
italien,rom_rep|4-4|Francesco,Giuseppe,Carlo,Teodoro,Achille,Domenico,Luigi,Pietro,Giovanni,Antonio|Augusta,Teresa,Giulia,Carolina,Luisa|Melzi d’Eril,Pino,Lechi,Zucchi,Fontanelli,Severoli,Prina,Caprara
sizilien_kgr|2-2|Roger,Wilhelm,Tankred,Robert,Simon,Maio,Stephan,Friedrich,Manfred,Walter,Matthäus|Adelasia,Konstanze,Margarete,Elvira,Sibylla|von Hauteville,von Bari,von Lecce,von Acerra,von Ajello,von Molise
aegypten|4-4|Muhammad Ali,Ibrahim,Tusun,Ismail,Abbas,Said,Umar,Murad,Ali,Ahmad|Amina,Zaynab,Tawhida,Nazli,Fatima|Pascha,Bey,Makram,al-Dschabarti,Agha
mongolen|0-4|Batu,Subutai,Möngke,Dschebe,Toghril,Berke,Tolui,Kadan,Ögedei,Güyük,Dschötschi,Tschagatai,Orda,Buri,Baidar|Börte,Sorghaghtani,Töregene,Oghul Qaimisch,Altalun,Alaqai|Khan,Noyan,Bahadur,Tarkhan
rumaenien|4-4|Tudor,Ioan,Alexandru,Grigore,Barbu,Nicolae,Constantin,Gheorghe,Mihail,Iordache|Elena,Maria,Zoe,Smaranda,Safta|Ghica,Sturdza,Văcărescu,Știrbei,Golescu,Bălăceanu,Rosetti
litauen_gf|2-3|Mindaugas,Gediminas,Algirdas,Kęstutis,Vytautas,Jogaila,Traidenis,Vytenis,Skirgaila,Švitrigaila,Daumantas,Liubartas|Birutė,Morta,Ona,Aldona,Uliana|von Trakai,von Kernavė,von Wilna,Astikas,Goštautas,Radvila,Manvydas
buyiden|2-2|Ali,Hasan,Ahmad,Fanna Chosrau,Bachtiyar,Firuz,Marzuban,Abu Kalidschar,Rustam,Schirzad|Sayyida Schirin,Mahin,Fatima,Zaynab|ibn Buya,al-Muhallabi,ibn al-Amid,ad-Dailami,ibn Abbad
zagwe|2-2|Mara Takla Haymanot,Tatadim,Yemrehana Krestos,Kedus Harbe,Lalibela,Naakueto Laab,Yetbarak,Gebre Mesqel|Masqal Kibra,Eleni,Walatta,Sofya|von Lasta,von Roha,von Adefa,von Bugna,von Wag
almoraviden|2-2|Yusuf,Abu Bakr,Yahya,Ali,Tashfin,Sir,Muhammad,Ibrahim,Abdallah,Mazdali,Dawud,Ishaq|Zaynab,Tamima,Hawwa,Fannu,Aischa|ibn Taschfin,al-Lamtuni,al-Guddali,ibn Umar,al-Massufi,ibn Yasin
hausa_s|2-4|Muhammad Rumfa,Yunfa,Bawa,Abdullahi,Kanajeji,Yaji,Umaru,Ibrahim,Muhammad Kisoki,Kutumbi|Amina,Daura,Auwa,Hauwa,Zaynab|von Kano,von Katsina,von Zaria,von Gobir,von Kebbi
mossi_k,mossi_r|2-4|Ouedraogo,Oubri,Naba Rawa,Naba Zoungrana,Naba Yadega,Naba Kumdumye,Naba Warga,Naba Dulugu,Naba Kango|Yennenga,Pabre,Poko|von Wagadugu,von Yatenga,von Tenkodogo,von Boussouma
bengalen_n|4-4|Mir Dschafar,Mir Qasim,Nadschm ud-Daula,Saif ud-Daula,Mubarak ud-Daula,Muhammad Reza,Siradsch ud-Daula,Aliwardi|Munni Begum,Ghaseti Begum,Lutf un-Nisa,Amina Begum,Babbu Begum|Khan,Ali Khan,Jah,Bahadur
awaren_k|1-1|Bajan,Theodor,Abraham,Isaak,Kandich,Solachos,Apsich,Samur,Targitios|Ayana,Altan,Altun|der Aware,vom Ring,Tudun,Tarchan
papst|1-1|Hadrian,Paschalis,Leo,Campulus,Stephan,Theodor,Gregor,Eustachius,Christophorus,Sergius|Theodora,Stefania,Marozia,Tullia|von Rom,Primicerius,von der Via Lata,von Nepi
kimbern|0-0|Boiorix,Teutobod,Lugius,Claodicus,Gaesorix|Ganna,Veleda,Thusnelda|der Kimber,der Teutone,der Ambrone
rafi|1-2|Rafi,Harthama,Taimur,Yahya,Abdallah,Aschnas,Tahir,Husain,Ali,Nasr|Fatima,Mahin,Schirin,Zaynab|ibn Laith,ibn Sayyar,al-Buchari,as-Samarqandi
durrani|4-4|Ahmad,Timur,Zaman,Mahmud,Schudscha,Payinda,Humayun,Firuz,Fateh,Dost Muhammad|Zarghuna,Zaynab,Maryam,Aischa|Durrani,Barakzai,Popalzai,Sadozai,Khan
scherifen|2-4|Barakat,Abu Numayy,Hasan,Ghalib,Surur,Musaid,Ahmad,Muhammad,Yahya,Said,Zaid,Abdallah|Fatima,Zaynab,Maryam,Aischa|al-Hasani,ibn Barakat,ibn Musaid,al-Haschimi,ibn Abi Numayy,ibn Zaid
wahhabiten|3-4|Abd al-Aziz,Saud,Abdallah,Turki,Thunayyan,Muhammad,Faisal,Fahd,Ibrahim,Hamad|Mudi,Dschauhara,Fatima,Sara,Nura|ibn Saud,ibn Muhammad,ibn Abd al-Wahhab,ibn Ufaisan,ibn Muqrin
karmaten|2-2|Abu Said,Abu Tahir,Said,Ahmad,Yusuf,Hasan,Sabur,Zakaruya,Hamdan|Fatima,Zaynab,Maryam|al-Dschannabi,ibn Zakaruya,al-Qarmati,al-Isfahani,ibn Sanbar
oman_sultanat|2-4|Nasir,Sultan,Saif,Balarab,Said,Hamad,Ahmad,Qais,Badr,Khalfan,Azzan|Mauza,Aischa,Zaynab,Fatima|al-Yarubi,al-Busaidi,al-Ghafiri,al-Hinai,ibn Sultan,ibn Murschid
abbasiden|2-2|Harun,Muhammad,Ahmad,Ali,Dschafar,Munis,Hamdan,al-Fadl,Ismail,Ibrahim,Yahya,Ubaidallah,Bajkam,Musa|Zubaida,Schaghab,Fatima,Buran,Qabiha,Ulayya,Chaizuran|al-Muzaffar,ibn al-Furat,ibn Raiq,al-Baghdadi,ibn Isa,al-Barmaki,ibn Muqla,as-Suli
moghulistan|3-3|Yunus,Ahmad,Mahmud,Mansur,Said,Abd ar-Raschid,Esen Buqa,Haidar,Babadschaq|Qutlugh Nigar,Mihr Nigar,Dawlat,Sultan Nigar|Khan,Dughlat,Beg,Sultan,Mirza
liao|2-2|Yelü Deguang,Yelü Xiezhen,Yelü Xiuge,Yelü Longxu,Yelü Dashi,Yelü Lihu,Xiao Dalin,Xiao Hulu,Han Derang,Han Yanhui|Shulü Ping,Xiao Chuo,Xiao Guanyin,Xiao Noujin|
jurchen,jin_j|2-3|Aguda,Wuqimai,Nianhan,Wuzhu,Wulu,Fanca,Möngke Temür,Cungšan,Giocangga,Taksi,Nurhaci,Šurhaci|Ogodai,Pugiyang,Wulinda|Beile,von Jianzhou,von Haixi,von Hetu Ala,von Huining
neufrankreich|3-4|Samuel,Louis-Joseph,Louis,Pierre,Jean,François,Philippe,Jacques,Charles,Antoine|Madeleine,Marguerite,Jeanne,Marie,Hélène|de Champlain,de Montcalm,de Frontenac,Le Moyne,de Lévis,de Vaudreuil,de La Salle
kanada|4-4|Isaac,Guy,James,John,Frederick,William,Charles,Thomas,Peter,Robert|Laura,Elizabeth,Anne,Charlotte|Brock,Carleton,Simcoe,Haldimand,Murray,Prescott,Sherbrooke
virginia_c|3-3|John,William,Thomas,George,Edward,Francis,Samuel,Nathaniel,Ralph|Mary,Elizabeth,Anne,Martha,Temperance|Smith,Berkeley,Dale,Yeardley,Wyatt,Percy,Bacon,Spotswood
hephthaliten|1-1|Toramana,Mihirakula,Khingila,Akhschunwar,Kidara,Grumbates,Nizak,Mepame|Denag,Schirin,Gordia|von Baktrien,der Alchone,der Kidarit,von Balch,Tegin
emishi|1-2|Aterui,More,Azamaro,Yoritoki,Sadatō,Munetō,Takenori,Kiyohira|Kane,Aki,Haru,Masa|von Isawa,von Shiwa,von Koromogawa
pyu|1-1|Suriyavikrama,Harivikrama,Sihavikrama,Prabhuvarman,Jayachandravarman|Prabhudevi,Panhtwar,Sanda Devi|von Sri Ksetra,von Halin,von Beikthano
funan|0-1|Kaundinya,Fan Shiman,Fan Xun,Fan Zhan,Jayavarman,Rudravarman,Gunavarman|Soma,Kulaprabhavati,Liuye|von Vyadhapura,von Óc Eo,von Angkor Borei
khmer|2-2|Jayavarman,Indravarman,Yaschovarman,Harschavarman,Rajendravarman,Udayadityavarman,Suryavarman,Dharanindravarman,Ischanavarman|Indradevi,Jayarajadevi,Viralakshmi,Jayadevi,Kambujarajalakshmi|von Angkor,von Koh Ker,von Hariharalaya,von Banteay Srei
lanxang_k|2-4|Fa Ngum,Samsenethai,Lan Kham Daeng,Visoun,Photisarath,Setthathirath,Sourigna Vongsa,Nokeo Koumane,Vorouvongsa|Keo Keng Nya,Maha Thevi,Nang Keo Phimpha,Sumangala|von Luang Prabang,von Vientiane,von Xieng Khouang,Phagna
malakka_s,johor,aceh_s,brunei_s|3-4|Muzaffar,Mansur,Alauddin,Mahmud,Ahmad,Iskandar,Abdullah,Ibrahim,Sulaiman,Abdul Dschalil,Hasan,Umar|Fatimah,Safiatuddin,Kamalat,Zainab,Puteh|Schah,Laksamana,Temenggong,Bendahara,Tun Perak
demak,mataram_h|3-4|Trenggana,Prawata,Hadiwijaya,Senapati,Krapyak,Amangkurat,Pakubuwana,Mangkubumi,Puger,Pangiri,Benawa|Kalinyamat,Kencana,Sekar,Ratna,Ageng|von Demak,von Pajang,von Kartasura,von Madiun,von Jepara`;
{const neu={};for(const z of VN_NEU.split('\n')){const[a,e,m,w,b]=z.split('|'),q={e:e.split('-').map(Number),m:m.split(','),f:w.split(','),s:b.split(',')};for(const k of a.split(','))(neu[k]=neu[k]||[]).push(q);}
 for(const k in neu)VN[k]=neu[k].concat(VN[k]||[]);}
// Gleiche Namen wie ein verwandtes Volk
VN.sokoto=VN.fulbe;VN.sonni=VN.songhai;VN.rheinbund=VN.reichsfuersten;VN.brasilien_v=VN.brasilien_v.concat(VN.portugal);
for(const k of['caesar_p','octavian','senat_rom'])VN[k]=[CUL_NAMES.latein[0]];VN.gallbund=[CUL_NAMES.keltisch[0]];
// Männernamen in Frauenlisten (Nur Devlet, Aepa, Basich und Chaminuka waren Männer)
{const raus=(id,n,neu)=>{for(const q of VN[id]||[])q.f=[...new Set(q.f.map(x=>x===n?neu:x))].filter(Boolean);};
 raus('krimkhanat','Nur Devlet','Nur Sultan');raus('petschenegen','Aepa','Altun');raus('hunnen','Basich','Ayana');for(const k of['mutapa','rozvi','zimbabwe'])raus(k,'Chaminuka',null);}
/* Bildkultur: Kleidung und Gesicht, wo die Spielkultur (Regeln) eine andere ist als das Aussehen, z. B. das griechische Massalia in Gallien, Córdoba in Hispanien, Ungarn als „Steppe“ um 1500 */
const BILD_CUL={massilia:'griechisch',syrakus:'griechisch',tarent:'griechisch',seleukiden:'griechisch',numider:'berber',keltiberer:['keltisch'],lusitaner:['keltisch'],gepiden:'germanisch',boier:['keltisch'],
  cordoba:'arabisch',granada:'arabisch',almohaden:'berber',almoraviden:'berber',tunis:'berber',fatimiden:'arabisch',seldschuken:'persisch',osmanen:'arabisch',ungarn:[,,'slawisch','germanisch','germanisch'],oesterreich:'germanisch',serbien_f:'thrakisch'};
function bildCul(f){let c=null;try{c=facCul(f);const B=!fremdCul(f)&&BILD_CUL[facPid(f)];if(B)c=typeof B==='string'?B:(B[clamp(ep(),0,4)]||c);}catch(e){}return c;}
