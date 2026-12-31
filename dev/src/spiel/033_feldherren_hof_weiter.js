// Ein abgefallenes Volk (Völkermosaik, pk2.c0) nimmt Namen und Häuser seiner Kultur, nicht die des Mutterreichs
function fremdCul(f){const F=S&&S.fac[f];return!!(F&&F.culO&&F.pk2&&F.pk2.c0);}
function vnPool(f,e){const L=VN[facPid(f)];if(!L||fremdCul(f))return null;e=e==null?ep():e;return L.find(x=>e>=x.e[0]&&e<=x.e[1]&&!(x.frei&&S&&S.scen))||null;}
// Ostasien, Suedostasien: Heerfuehrer und Beamte mit eigenem Familiennamen (nicht dem des Herrscherhauses) statt beruehmter Personen aus anderen Jahrhunderten
const ASS={cn0:'Meng,Wang,Bai,Li,Tian,Zhao,Wei,Gongsun,Sima,Zhang,Guo,Pang,Yue,Ying',cn1:'Wang,Xie,Huan,Yin,Cui,Lu,Yuan,Liu,Shen,Tan,Zhu,Xiahou',cn2:'Zhao,Li,Yang,Wang,Han,Zhang,Liu,Cao,Pan,Di,Shi,Chen,Guo,Meng',cn3:'Wang,Yang,Li,Yu,Xu,Zhang,Liu,Chen,Hu,Qi,Shen,Ma,Tang,Lin',cn4:'Zhang,Yue,Yang,Sun,Lin,Chen,Fuca,Niohuru,Guwalgiya,Li,Zeng,Luo,Wang,Liu',
 jp0:'Soga no,Mononobe no,Ōtomo no,Kose no,Ki no,Abe no,Nakatomi no,Hata no',jp2:'Taira no,Minamoto no,Fujiwara no,Tachibana no,Sakanoue no,Ki no,Abe no,Sugawara no',jp3:'Honda,Sakai,Naoe,Yamagata,Baba,Shibata,Kakizaki,Sue,Naitō,Miyoshi,Hosokawa,Matsuda,Asahina,Amago',jp4:'Matsudaira,Ii,Sakai,Honda,Mizuno,Abe,Kuroda,Hotta,Saigō,Ōkubo,Katsura,Murata,Tanuma,Inoue',
 kr0:'Eul,Yeon,Go,Hae,Gye,Heukchi,Kim,Bak,Seok,Buyeo,Myeongnim,Jin',kr2:'Choe,Gang,Yun,Seo,Kim,Bae,Yu,Bok,Shin,Yang,Jeong,Park',kr3:'Yi,Kim,Kwon,Jeong,Hwang,Shin,Ryu,Park,Hong,Jo,Han,Nam',vn:'Lý,Trần,Phạm,Lê,Nguyễn,Đinh,Ngô,Võ,Đỗ,Trịnh,Bùi,Mạc'};
for(const k in ASS)ASS[k]=ASS[k].split(',');
const AST={th:['Phraya','Okya','Khun','Luang'],my:['Min','Bala','Thado','Nanda'],km:['Okña','Kralahom','Vara'],ch:['Po','Cei'],ml:['Tun','Datuk','Hang','Laksamana'],ml0:['Rakryan','Mpu','Dapunta','Patih']};
function asiaFull(f,e){if(vnPool(f,e))return null;const c=facCul(f);if(!['chinesisch','japanisch','koreanisch','suedostasiatisch'].includes(c))return null;let k,sk;
  if(c==='chinesisch'){k=e<=1?'cn0':'cn2';sk='cn'+e;}else if(c==='japanisch'){k=e<=1?'jp0':'jp2';sk=e<=1?'jp0':'jp'+e;}else if(c==='koreanisch'){k='kr';sk=e<=1?'kr0':e===2?'kr2':'kr3';}
  else{k=asiaSub(f);if(k==='vn')sk='vn';else{if(k==='ml'&&e<=2)k='ml0';const t=k==='th'&&e<=2?ASN_L.th0:ASN_L[k];return rnd1x(AST[k])+' '+rnd1x(t.m);}}
  return rnd1x(ASS[sk])+' '+rnd1x(ASN_L[k].m);}
function cpool(f,e){const v=vnPool(f,e);if(v)return v;try{const c=facCul(f),L=(c==='indigen'&&AM_NAMES[amGroup(f)])||CUL_NAMES[c];if(!L)return null;e=e==null?ep():e;return L.find(x=>e>=x.e[0]&&e<=x.e[1])||null;}catch(err){return null;}}
// Ostasien/Südostasien: Vornamen ohne berühmte Vollnamen; Familienname aus dem eigenen Haus (China, Japan, Korea, Vietnam), Teilregion nach Hauptstadt
const ASN={
 jp0:{m:'Wakatakeru,Ohatsuse,Umako,Emishi,Iruka,Kamatari,Fuhito,Muchimaro,Nakamaro,Otomaro,Hirotsugu,Yakamochi,Kiyonari,Isotari',f:'Nukata,Asuka,Kaya,Hiroko,Otohime,Tamayori,Iwa,Kusaka'},
 jp2:{m:'Nobutada,Nobukatsu,Nobutaka,Nobuhide,Nobuyuki,Nobumori,Hidekatsu,Hidenori,Tadamasa,Tadanori,Masamori,Masatsugu,Yoshinori,Yoshikazu,Takanori,Takamasa,Kagemori,Tsunenori,Morinaga,Shigenori,Sadamasa,Akimasa,Haruhisa,Munenori,Tomonari',f:'Chiyo,Hana,Kiku,Matsu,Sen,Tama,Fuku,Haru,Natsu,Aki,Kane,Sato,Masa,Toku,Yuki,Kaede'},
 cn0:{m:'Ji,Tong,Kuan,Zhan,Heng,Qi,Che,Xiu,Yan,Mao,Wen,Rui,Jun,Lang,Hong,Shao,Kai,Ping,Ang,Zhi',f:'Yuying,Shuzhen,Lihua,Ruolan,Huiying,Yuzhen,Wanrou,Jingxian'},
 cn2:{m:'Gaochi,Zhanji,Qiyu,Jianshen,Youtang,Houcong,Zaihou,Yijun,Changluo,Biao,Shuang,Gang,Su,Fu,Gui,Bai,Zhen,Yun,Xuan,Heng,Zhi,Ming,Cheng,Tao',f:'Yuying,Xiuying,Meiniang,Shuzhen,Lihua,Ruolan,Huiying,Yuzhen,Jingxian,Wanrou,Qiuyue,Baozhu'},
 kr:{m:'Banggwa,Bangwon,Do,Hyang,Hongwi,Yu,Hwan,Yong,Yeon,Hon,Jong,Gwang,Seok,Su,Jin,Hyeon,Geon,Ho,Seung,Taek',f:'Seonhwa,Yeongsuk,Sukhui,Hyeyeon,Okseon,Sunhwa,Jeongsuk,Myeongsun'},
 vn:{m:'Duy,Hoằng,Bang,Khoáng,Tuấn,Hiệu,Phúc,Thuần,Nghi,Huy,Cương,Kính,Khải,Toàn,Khang,Tông,Hạo',f:'Ngọc Hân,Ngọc Lan,Thị Hoa,Thị Mai,Thị Liên,Thị Hằng'},
 th:{m:'Ekathotsarot,Songtham,Chettha,Athittayawong,Prasat Thong,Chai,Narai,Phetracha,Phumintharacha,Borommakot,Uthumphon,Chakkraphat,Mahin,Ramesuan,Intharacha,Borommaracha,Trailok,Ekathotsarat',f:'Suriyothai,Thepkasattri,Sudachan,Mali,Kesini,Kanya,Sri Chulalak,Wisutkasat'},
 my:{m:'Thado,Minye,Kyawswa,Sawlu,Thihathu,Minkhaung,Thalun,Pindale,Pye,Narawara,Mahadhammaraza,Thiri Zeya,Minyekyawdin,Sanay',f:'Shin Saw,Thiri,Yadana,Atula,Khin Myo,Saw Min'},
 km:{m:'Ang Chan,Barom Reachea,Sattha,Chey Chettha,Ponhea Yat,Thommo Reachea,Ang Non,Outey,Ang Eng,Ang Duong,Srei Thomma,Kaev Hua',f:'Ang Mey,Sophea,Bopha,Chantrea,Sothea,Kanha'},
 ch:{m:'Jaya Simhavarman,Indravarman,Harivarman,Paramesvaravarman,Vijaya,Rudravarman,Bhadravarman,Po Romé',f:'Paramesvari,Tapasi,Ratnavati,Sri Devi'},
 ml:{m:'Wikramawardhana,Kertawijaya,Rajasawardhana,Girisawardhana,Suraprabhawa,Trenggana,Prawata,Hadiwijaya,Muzaffar,Mansur,Alauddin,Ahmad,Ibrahim,Abdullah,Iskandar,Sulaiman',f:'Suhita,Ratna,Kencana,Puteri,Fatimah,Dyah Ayu,Sekar'}};
const ASN_L={};for(const k in ASN)ASN_L[k]={m:ASN[k].m.split(','),f:ASN[k].f.split(',')};
Object.assign(ASN_L,{ml0:{m:'Nala,Tantular,Wijaya,Singa,Wira,Aditya,Jayanasa,Mundarang,Sora,Nambi,Lembu,Kebo Anabrang,Adityawarman,Panji'.split(','),f:'Suhita,Ratna,Kencana,Dyah Ayu,Sekar,Gayatri,Dedes'.split(',')},th0:{m:'Indra,Phrom,Sai,Khun Bang,Ram,Lue,Ngua,Yi,Saen,Kham'.split(','),f:'Mali,Kesini,Kanya,Sri Chulalak'.split(',')}});
function asiaSub(f){try{const pi=capitalOf(f);if(pi==null)return'th';const d=PROV_DEF[pi],lo=d.lon,la=d.lat;if(lo==null||la==null)return'th';
  if(la<8)return'ml';if(lo<98.5&&la>12)return'my';if(lo>=104.5&&la>=16)return'vn';if(lo>=107&&la<16)return'ch';if(lo>=102.5&&la<14.6)return'km';return'th';}catch(e){return'th';}}
function asiaSur(f,c){try{const F=S&&S.fac[f];let h=(F&&F.dyn&&F.dyn.house)||cHouse(f)||'';if(h==='Go-Hōjō')h='Hōjō';if(c==='koreanisch'||c==='suedostasiatisch')h=h.split(/\s+/).pop();if(!h||/\s|-/.test(h)&&c!=='chinesisch')return'';if(['Yamato','Wiman','Kaundinya','Varman','Mahidharapura','Rajasa','Suphannaphum','Chakri','Konbaung','Sukhothai'].includes(h))return'';return h;}catch(e){return'';}}
function asiaName(f,c,sex,e){e=e==null?ep():e;let k=null;
  if(c==='japanisch')k=e<=1?'jp0':'jp2';else if(c==='chinesisch')k=e<=1?'cn0':'cn2';else if(c==='koreanisch')k='kr';else if(c==='suedostasiatisch'){k=asiaSub(f);if(k==='ml'&&e<=2)k='ml0';}
  if(!k)return null;const L=ASN_L[k],g=rnd1x(sex==='f'?L.f:L.m);
  if(['jp0','jp2','cn0','cn2','kr','vn'].includes(k)&&!(k==='jp0')){const sur=asiaSur(f,c);if(sur)return sur+' '+g;}return g;}
// Familiennamen nachziehen, wenn das Haus wechselt oder eine Geschichte es setzt (sonst „Ashikaga …“ im Haus Oda)
function surSync(f,D){const c=facCul(f);if(!['japanisch','chinesisch','koreanisch','suedostasiatisch'].includes(c))return;if(c==='suedostasiatisch'&&asiaSub(f)!=='vn')return;
  const sur=asiaSur(f,c);if(!sur)return;const K=new Set([...(CUL_HOUSES[c]||[]),...(HOUSE_XTRA[c]||[]),...(HAUS[facPid(f)]||[]).flat().filter(h=>h&&!/ /.test(h))].map(h=>String(h).split(/\s+/).pop()));['Kusunoki','Taira','Minamoto','Toyotomi','Oda','Ashikaga','Hōjō','Takeda','Uesugi','Date','Shimazu','Mōri','Sanada','Tokugawa','Zhao','Zhu','Wang','Li','Liu','Yi','Kim','Park','Trần','Lê','Nguyễn'].forEach(x=>K.add(x));
  const L=[...(D.kids||[]),...(D.kin||[])];if(!S.scen&&D.ruler)L.push(D.ruler);
  for(const p of L){if(!p||!p.n||p.from)continue;const t=String(p.n).split(' ');if(t.length>=2&&K.has(t[0])&&t[0]!==sur){t[0]=sur;p.n=t.join(' ');}}}
(function(){const o=dynOf;dynOf=function(f){const D=o(f);try{if(D&&D._sur!==D.house){D._sur=D.house;surSync(f,D);
  /* Wechselt das Haus, kann der neue Familienname der der Gemahlin sein: Wer eingeheiratet hat, behält einen anderen */
  if(!S.scen)for(const p of[D.ruler,...(D.kids||[]),...(D.kin||[])])if(p&&p.sp&&!p.sp.from)einheirat(p.sp,f);}}catch(e){}return D;};})();
// In Geschichten keine Namen aus der laufenden Geschichte (Gegner, Feldherren, Held) für Familienmitglieder
let SCEN_NM=null;function scenNameBad(n){try{if(!S||!S.scen||!n)return false;if(!SCEN_NM||SCEN_NM.id!==S.scen.id)SCEN_NM={id:S.scen.id,t:JSON.stringify(SCEN[S.scen.id]||{})};const g=String(n).split(' ').pop();return SCEN_NM.t.includes(n)||(g.length>3&&SCEN_NM.t.includes(g));}catch(e){return false;}}
function cGiven(f,sex,e){for(let k=0;k<12;k++){const n=cGiven0(f,sex,e);if(!scenNameBad(n)||k===11)return n;}}
function cGiven0(f,sex,e){if(!vnPool(f,e)){const c=facCul(f),X=(c==='japanisch'||c==='chinesisch'||c==='koreanisch'||c==='suedostasiatisch')?asiaName(f,c,sex,e):null;if(X)return X;}const P=cpool(f,e);if(!P)return null;return rnd1x(sex==='f'?P.f:P.k||P.m);}
// v220 (30.10.): Neue Schlacht: Kriegselefanten mit Treiber (Trampeln, Furcht, Panik), Umgebung (Felsen, Gehöft, Rundhäuser) als Hindernisse.
// keine zwei gleichen Namen im Reich, kein General mit dem Namen des Herrschers
function nmDoppelt(f,n){try{const F=S.fac[f],v=n.split(' ')[0];if(F.dyn&&F.dyn.ruler&&F.dyn.ruler.n.split(' ')[0]===v)return true;if(S.armies.some(a=>a.f===f&&a.gen&&(a.gen.n===n||a.gen.n.split(' ')[0]===v&&Math.random()<.7)))return true;return Object.values(F.hof||{}).some(m=>m&&m.n===n);}catch(e){return false;}}
function cFull(f,e){e=e==null?ep():e;const A=asiaFull(f,e);if(A)return A;for(let k=0;;k++){const P=cpool(f,e);if(!P)return null;const n=(rnd1x(P.m)+' '+rnd1x(P.s)).trim();if(k>10||!scenNameBad(n)&&!nmDoppelt(f,n))return n;}}
CUL_NAMES.habescha=[0,1,2,3,4].map(e=>({e:[e,e],m:HAB_M[e],f:HAB_F[e],s:e<2?['von Aksum','von Adulis','von Matara','von Yeha']:['von Lasta','von Schoa','von Tigray','von Lalibela']}));
Object.assign(CUL_NAMES,{
 chinesisch:[NP(0,1,'Ying Zheng,Liu Bang,Xiang Yu,Han Xin,Bai Qi,Wang Jian,Meng Tian,Li Si,Shang Yang,Lü Buwei,Wei Qing,Huo Qubing,Ban Chao,Cao Cao,Liu Bei,Sun Quan,Zhuge Liang,Sima Yi,Xie An,Fu Jian','Lü Zhi,Wei Zifu,Ban Zhao,Wang Zhaojun,Zhuo Wenjun,Sun Shangxiang,Zhen Ji,Xie Daoyun',"aus Xianyang,aus Pei,aus Luoyang,aus Chu,aus Qi,aus Langya,aus Hedong,aus Chang'an"),
  NP(2,4,'Zhao Kuangyin,Yue Fei,Wang Anshi,Sima Guang,Su Shi,Fan Zhongyan,Zhu Yuanzhang,Zheng He,Yu Qian,Qi Jiguang,Wang Yangming,Hai Rui,Yuan Chonghuan,Wu Sangui,Zheng Chenggong,Nian Gengyao,Fuk’anggan,Heshen','Li Qingzhao,Liang Hongyu,Qin Liangyu,Ma Xiuying,Xiao Chuo,Zheng Yi Sao','aus Kaifeng,aus Hangzhou,aus Nanjing,aus Peking,aus Suzhou,aus Quanzhou,aus Shaoxing')],
 japanisch:[NP(0,1,'Yamato Takeru,Ōjin,Nintoku,Yūryaku,Keitai,Kinmei,Mononobe no Moriya,Soga no Umako,Ōtomo no Kanamura,Shōtoku','Himiko,Iyo,Jingū,Suiko,Kōgyoku','von Yamato,von Izumo,von Kibi,von Tsukushi,von Kawachi'),
  NP(2,4,'Taira no Kiyomori,Minamoto no Yoritomo,Minamoto no Yoshitsune,Hōjō Tokimune,Ashikaga Takauji,Kusunoki Masashige,Oda Nobunaga,Toyotomi Hideyoshi,Tokugawa Ieyasu,Takeda Shingen,Uesugi Kenshin,Date Masamune,Shimazu Yoshihiro,Mōri Motonari,Sanada Nobushige,Tokugawa Yoshimune','Hōjō Masako,Tomoe Gozen,Murasaki Shikibu,Sei Shōnagon,Nene,Oichi,Kasuga no Tsubone','aus Kyōto,aus Kamakura,aus Owari,aus Kai,aus Satsuma,aus Edo,aus Echigo')],
 koreanisch:[NP(0,1,'Jumong,Gwanggaeto,Jangsu,Geunchogo,Onjo,Hyeokgeose,Wiman,Jun,Eulji Mundeok,Yeon Gaesomun,Gyebaek,Kim Yusin','Soseono,Yuhwa,Seondeok,Jindeok','aus Pjöngjang,aus Gungnae,aus Wiryeseong,aus Seorabeol,aus Sabi'),
  NP(2,4,'Wang Geon,Gang Gam-chan,Seo Hui,Yun Gwan,Choe Yeong,Yi Seong-gye,Sejong,Jeong Do-jeon,Yi Sun-sin,Gwon Yul,Yi Hwang,Yi I,Jeongjo,Jeong Yak-yong','Heo Nanseolheon,Sin Saimdang,Hyegyeong,Jang Nok-su','aus Kaegyŏng,aus Hanseong,aus Jeonju,aus Andong,aus Gyeongju')],
 suedostasiatisch:[NP(0,1,'An Dương Vương,Kaundinya,Fan Shiman,Fan Xun,Bhadravarman,Rudravarman,Purnavarman,Mulavarman,Lý Bí,Triệu Quang Phục','Soma,Trưng Trắc,Trưng Nhị,Bà Triệu','von Óc Eo,von Cổ Loa,von Vyadhapura,von Simhapura,von Taruma'),
  NP(2,4,'Jayavarman,Suryavarman,Anawrahta,Kyansittha,Ramkhamhaeng,Lý Thái Tổ,Trần Hưng Đạo,Lê Lợi,Hayam Wuruk,Gajah Mada,Parameswara,Bayinnaung,Naresuan,Taksin,Alaungpaya,Nguyễn Huệ,Nguyễn Ánh,Sultan Mahmud','Indradevi,Suriyothai,Tribhuwana,Ratu Kalinyamat,Ỷ Lan','von Angkor,von Pagan,von Ayutthaya,von Thăng Long,von Majapahit,von Malakka,von Pegu')]});
// Herrscherhäuser je Kultur, nach Epoche (Antike … Napoleon)
const CUL_HOUSES={latein:['Iulier','Konstantiner','Visconti','Medici','Savoyen'],griechisch:['Antigoniden','Theodosianer','Komnenen','Palaiologen','Glücksburger'],punisch:['Barkiden','Magoniden','Barkiden','Magoniden','Barkiden'],
 berber:['Masyler','Rustamiden','Almohaden','Saadier','Alawiden'],aegyptisch:['Ptolemäer','Tuluniden','Ayyubiden','Mamluken','Muhammad Ali'],semitisch:['Herodianer','Ghassaniden','Zengiden','Maan','Schihab'],
 arabisch:['Lachmiden','Abbasiden','Abbasiden','Haschimiden','Saud'],persisch:['Arsakiden','Sassaniden','Buyiden','Safawiden','Kadscharen'],kaukasisch:['Artaxiden','Bagratiden','Bagratiden','Mukhrani','Bagratiden'],
 steppe:['Dulo','Attiliden','Borjigin','Dschötschiden','Giray'],keltisch:['Arverner','Merowinger','Kapetinger','Bourbonen','Bonaparte'],germanisch:['Cherusker','Amaler','Staufer','Wettiner','Hohenzollern'],
 nordisch:['Ynglinger','Jelling','Folkunger','Wasa','Bernadotte'],britisch:['Catuvellauner','Wessex','Plantagenet','Stuart','Hannover'],iberisch:['Turdetaner','Balthen','Trastámara','Habsburg','Borbón'],
 slawisch:['Samo','Rurikiden','Piasten','Romanow','Romanow'],thrakisch:['Odrysen','Asen','Nemanjiden','Basarab','Obrenović'],afrikanisch:['Kuschiten','Makurier','Keita','Askia','Sayfawa'],
 indigen:['Mexica','Hanan Cusco','Kʼinich','Inka','Mexica'],indisch:['Maurya','Gupta','Rajputen','Timuriden','Bhonsle'],habescha:['Aksumiten','Aksumiten','Zagwe','Salomoniden','Salomoniden']};
Object.assign(CUL_HOUSES,{chinesisch:['Ying','Sima','Zhao','Zhu','Aisin-Gioro'],japanisch:['Yamato','Yamato','Fujiwara','Ashikaga','Tokugawa'],
  koreanisch:['Wiman','Go','Wang','Yi','Yi'],suedostasiatisch:['Kaundinya','Kaundinya','Varman','Suphannaphum','Chakri']});
// Amerika: eigene Namen, Häuser und Titel je Volk und Region (die Kultur bleibt 'indigen')
const AM_NAMES={
 meso:[NP(0,4,'Axayacatl,Tizoc,Ahuitzotl,Cuitlahuac,Tlacotzin,Acolmiztli,Quauhpopoca,Tenoch,Mazatl,Tecpatl,Coyotl,Cacamatzin,Xicotencatl,Tochtli,Ocelotl,Cuauhtli,Itztli,Mixcoatl,Tototl,Yaotl,Huitzilin,Matlal','Tecuichpo,Papantzin,Azcalxochitzin,Chimalma,Atotoztli,Xiuhtototzin,Xochitl,Citlali,Quetzalli,Miahuatl','von Tenochtitlan,von Texcoco,von Tlacopan,von Tlatelolco,der Adler,der Jaguar')],
 maya:[NP(0,4,'Hunac Ceel,Tutul Xiu,Ah Xupan,Nachi Cocom,Kan Ek,Tecun Uman,Oxlahuh Tzi,Belehe Qat,Cahi Imox,Nacom Balam,Ah Kin Chel,Ah Dzun','Ix Chel,Ix Kanil,Ix Nicte,Ix Chab,Ix Tzutz,Ix Sak','Cocom,Xiu,Canek,Chel,Pech,Cupul')],
 tarasken:[NP(0,4,'Tariácuri,Tangáxuan,Hiripan,Hiquíngaje,Tzitzipandácuare,Zuangua,Tímas,Huitzimengari,Cuinierángari','Eréndira,Atzimba,Mintzita,Tzintzuni','von Tzintzuntzan,von Pátzcuaro,von Ihuatzio,Uacúsecha')],
 anden:[NP(0,4,'Pachacútec,Túpac Yupanqui,Huayna Cápac,Huáscar,Atahualpa,Manco,Sayri Túpac,Titu Cusi,Túpac Amaru,Viracocha,Inca Roca,Quisquis,Rumiñahui,Calcuchimac,Minchançaman,Huaman,Cusi,Amaru,Sinchi,Apu,Tito,Quispe,Waman','Mama Ocllo,Mama Huaco,Chimpu Ocllo,Cusi Rimay,Mama Anahuarque,Cura Ocllo,Quispe Sisa,Chaska,Killa,Sumaq,Urpi','Inca,Yupanqui,Cápac,von Cusco,Inca Yupanqui,Cápac Inca')],
 muisca:[NP(0,4,'Nemequene,Tisquesusa,Sagipa,Quemuenchatocha,Aquiminzaque,Saguamanchica,Michuá,Tundama,Sugamuxi','Furatena,Bachué,Chía,Zuhé','der Zipa,der Zaque,von Bacatá,von Hunza,von Sugamuxi')],
 mapuche:[NP(0,4,'Lautaro,Caupolicán,Colocolo,Galvarino,Pelantaro,Anganamón,Lientur,Butapichón,Michimalonco,Lincoyán,Kilapán','Janequeo,Fresia,Guacolda,Tegualda','von Arauco,von Tucapel,von Purén,von Elicura,der Toqui')],
 nord:[NP(0,4,'Hiawatha,Deganawida,Tadodaho,Kiotsaeton,Garakontié,Canasatego,Theyanoguin,Thayendanegea,Gaiantwaka,Sagoyewatha,Skenandoah,Teedyuscung','Jigonhsasee,Konwatsitsiaienni,Aliquippa,Tekakwitha,Kahenta','der Onondaga,der Mohawk,der Seneca,der Oneida,der Cayuga,vom Wolfsclan,vom Bärenclan')],
 komantschen:[NP(0,4,'Cuerno Verde,Ecueracapa,Pohebits Quasho,Potsanaquahip,Peta Nocona,Quanah,Isatai,Paruasemena,Mupitsukupʉ,Tosawi','Naduah,Topsannah,Tekwashana,Wekeah','der Kotsoteka,der Yamparika,der Penateka,der Kwahadi,der Nokoni')],
 taino:[NP(0,4,'Hatuey,Guarionex,Caonabo,Guacanagarí,Agüeybaná,Enriquillo,Cotubanamá,Mayobanex','Anacaona,Higüamota,Yuisa,Casiguaya','von Jaragua,von Maguá,von Boriquén,von Cubanacán')],
 tupi:[NP(0,4,'Cunhambebe,Arariboia,Tibiriçá,Aimberê,Piragibe,Poti,Sepé Tiaraju,Nheçu','Bartira,Paraguaçu,Moema,Potira','der Tupinambá,der Tamoio,der Potiguara,der Guarani')]};
const AM_HOUSES={meso:'Acamapichtli',maya:'Cocom',tarasken:'Uacúsecha',anden:'Hanan Cusco',muisca:'Zipa von Bacatá',mapuche:'Lof von Arauco',nord:'Rat von Onondaga',komantschen:'Kotsoteka',taino:'Cacicazgo von Jaragua',tupi:'Tupinambá'};
const AM_PG={azteken:'meso',tarasken:'tarasken',maya:'maya',inka:'anden',chimu:'anden',chanka:'anden',colla:'anden',quitu:'anden',muisca:'muisca',mapuche:'mapuche',irokesen_v:'nord',komantschen:'komantschen'};Object.assign(AM_PG,{inka_n:'anden',huascar:'anden',mixteken:'meso',totonaken:'meso',kiche:'maya'});// Geschichten-Völker (Welle 1)
function amGroup(f){try{const g=AM_PG[facPid(f)];if(g)return g;const c=capC(f);if(c==null)return'meso';const d=PROV_DEF[c],r=d.reg;
  if(r==='mittelamerika')return'maya';if(r==='neuspanien')return'meso';if(r==='karibik')return'taino';if(r==='neugranada')return'muisca';if(r==='chile_r')return'mapuche';if(r==='brasilien'||r==='la_plata')return'tupi';if(r==='westen')return'komantschen';if(d.lat>24)return'nord';return'anden';}catch(e){return'meso';}}
// Kolonialreiche und junge Staaten Amerikas sprechen die Sprache ihrer Gründer, nicht die der Provinz
// Völker, die als KI ihr Volk über den Epochenwechsel behalten (blieben historisch unabhängig)
const AM_KEEP=new Set(['mapuche','irokesen_v','komantschen']);
const PEOPLE_CUL={usa:'britisch',kanada:'britisch',virginia_c:'britisch',neufrankreich:'keltisch',haiti:'keltisch',neuspanien_v:'iberisch',neugranada_v:'iberisch',peru_v:'iberisch',la_plata_v:'iberisch',mexiko:'iberisch',zentralamerika:'iberisch',grosskolumbien:'iberisch',peru:'iberisch',chile:'iberisch',argentinien:'iberisch',brasilien_v:'iberisch',brasilien:'iberisch'};
// Ostasien: Kultur je Volk fest (sonst entscheidet die Region; Goguryeo fiel über die Mandschurei an „chinesisch“ und bekam das Mandat)
(()=>{const A={chinesisch:'suedming shun_d wu_s tungning taiping pingnan qin chu qi zhao han_r qin_h yan_h liang_n nwei jin_s sui tang hou_liang jin_shatuo shu_q wuyue nantang nanhan chu_ma min_k song ming qing',
  koreanisch:'gojoseon buyeo goguryeo baekje silla hubaekje goryeo joseon balhae',japanisch:'yamato emishi heian ouchi hosokawa hojo_g shogunat tokugawa oda mori uesugi satsuma_h choshu aizu',
  steppe:'xiongnu rouran uiguren nyuan moghulistan khalkha liao jurchen dsungaren',
  suedostasiatisch:'aulac funan linyi pyu champa_k khmer daiviet pagan ayutthaya taungoo hanthawaddy lanxang_k siam konbaung tayson nguyen srivijaya tarumanagara mataram_h malakka_s aceh_s demak brunei_s johor majapahit'};
  for(const c in A)for(const id of A[c].split(' '))PEOPLE_CUL[id]=c;
  // Altfehler: Seldschuken/Osmanen erbten „griechisch“ aus Anatolien, Ungarn „keltisch“ aus Pannonien
  Object.assign(PEOPLE_CUL,{seldschuken:'steppe',osmanen:'steppe',ungarn:'steppe'});})();
Object.assign(PEOPLE_CUL,{qin:'chinesisch',chu:'chinesisch',qi:'chinesisch',zhao:'chinesisch',han_r:'chinesisch',sui:'chinesisch',tang:'chinesisch',xiongnu:'steppe',
  habsburg:'germanisch',hunnen:'steppe',venedig:'latein',niederlande:'germanisch',burgunder:'germanisch',langobarden:'germanisch',vandalen:'germanisch',westgoten:'germanisch',sueben:'germanisch',ostgoten:'germanisch',alanen:'steppe',franken:'germanisch',mauren:'berber',armenien_r:'kaukasisch',bulgaren:'thrakisch',haiti:'afrikanisch',ostfranken:'germanisch',kroatien:'thrakisch',boehmen:'slawisch',petschenegen:'steppe',schottland:'britisch',deutschorden:'germanisch',florenz:'latein',schweiz:'germanisch',lodi:'indisch',toskana:'latein',algier:'berber',altsachsen:'germanisch',daenen:'nordisch',sveakoenige:'nordisch',nordleute:'nordisch',northumbria:'nordisch',reichsfuersten:'germanisch',kursachsen:'germanisch',sardinien_p:'latein',genua:'latein',frankrep:'keltisch',eic:'britisch',zamorin:'indisch',radschputen:'indisch',imagawa:'japanisch',gojoseon:'koreanisch',aulac:'suedostasiatisch',funan:'suedostasiatisch',liao:'steppe',jurchen:'steppe',qing:'chinesisch',xixia:'chinesisch',mongolen:'steppe'});
const VN_H={0:{rom:'Fabier',samniten:'Pontier',etrusker:'Tarquinier',syrakus:'Agathokleer',tarent:'Archyteer',massilia:'Protiaden',arverner:'Haus des Luernios',belger:'Suessionen',boier:'Boier',epirus:'Aiakiden',makedonien:'Antipatriden',athen:'Philaiden',sparta:'Agiaden',odrysen:'Odrysen',illyrer:'Taulantier',dakier:'Geten',seleukiden:'Seleukiden',ptolemaeer:'Ptolemäer',pergamon:'Attaliden',bithynien:'Zipoitiden',pontus:'Mithridatiden',karthago:'Magoniden',numider:'Massyler',keltiberer:'Areväker',lusitaner:'Lusitaner',aksum:'Aksumiten',qin:'Ying',chu:'Xiong',qi:'Tian',zhao:'Zhao',xiongnu:'Luanti',gojoseon:'Gija',aulac:'Thục',funan:'Funan'}};
const VN_R={rom:['Quintus Fabius',45],samniten:['Gellius Egnatius',44],syrakus:['Agathokles',61],tarent:['Archytas',40],epirus:['Pyrrhos',19],makedonien:['Kassandros',50],sparta:['Areus',30],odrysen:['Seuthes',55],illyrer:['Glaukias',52],dakier:['Dromichaites',40],seleukiden:['Seleukos',58],ptolemaeer:['Ptolemaios',64],pergamon:['Philetairos',43],bithynien:['Zipoites',54],pontus:['Mithridates',50],karthago:['Hamilkar',44],athen:['Lachares',42],qin:['Ying Ji',25],chu:['Xiong Huai',50],qi:['Tian Di',35],zhao:['Zhao Yong',40]};
function cHouse(f){try{const hl=hausListe(f);if(hl)return hl[0];const vh=VN_H[ep()];if(vh&&vh[facPid(f)])return vh[facPid(f)];const c=facCul(f);if(c==='indigen')return AM_HOUSES[amGroup(f)]||null;const L=CUL_HOUSES[c];return L?L[clamp(ep(),0,4)]:null;}catch(e){return null;}}

function habOf(f){try{return!!(S&&f&&f!=='frei'&&addonOn('af')&&facCul(f)==='habescha');}catch(e){return false;}}
// Herrscherhäuser außerhalb Europas: Pool aus der eigenen Kultur (sonst wählte ein Dynastiewechsel europäische Häuser, z. B. Ming „Haus Ottonen“)
const HOUSE_EU=new Set(['latein','griechisch','keltisch','germanisch','nordisch','britisch','iberisch','slawisch','thrakisch','baltisch','ungarisch','italisch']);
const HOUSE_XTRA={chinesisch:['Liu','Yang','Li','Zhao','Zhu','Aisin-Gioro','Yuwen','Chen'],japanisch:['Taira','Minamoto','Hōjō','Ashikaga','Oda','Toyotomi','Tokugawa','Fujiwara'],koreanisch:['Go','Wang','Yi','Kim','Park','Buyeo'],
  suedostasiatisch:['Varman','Mahidharapura','Rajasa','Trần','Lê','Nguyễn','Chakri','Konbaung'],steppe:['Ashina','Borjigin','Dulo','Giray','Choros'],persisch:['Achämeniden','Sassaniden','Safawiden','Afschariden','Kadscharen'],
  arabisch:['Umayyaden','Abbasiden','Fatimiden','Haschimiden','Saud'],indisch:['Maurya','Gupta','Chola','Mogul','Maratha'],afrikanisch:['Keita','Askia','Sayfawa','Kuschiten','Makurier']};
function housePool(f){try{const c=facCul(f);if(!c||HOUSE_EU.has(c))return null;const L=[...new Set([...(CUL_HOUSES[c]||[]),...(HOUSE_XTRA[c]||[])])];return L.length?L:null;}catch(e){return null;}}
// v466: auch in Europa nur Häuser der eigenen Kultur und Zeit (vorher z. B. „Haus der Sassaniden“ in Rom, „Jagiellonen“ im Kirchenstaat)
const HOUSE_EUR={
 latein:[['Claudier','Fabier','Aemilier','Cornelier','Valerier','Julier'],['Konstantiner','Theodosianer','Anicier','Symmachier'],['Visconti','Colonna','Orsini','Este','Della Scala'],['Medici','Farnese','Gonzaga','Sforza','Este'],['Savoyen','Habsburg-Lothringen','Bourbon-Parma','Bonaparte']],
 griechisch:[['Antigoniden','Argeaden','Attaliden','Aiakiden','Agiaden'],['Theodosianer','Leoniden','Haus des Justinian','Haus des Herakleios'],['Komnenen','Dukas','Angeloi','Laskariden'],['Palaiologen','Kantakuzenen','Gattilusi'],['Ypsilantis','Mavrokordatos','Kantakuzenen']],
 keltisch:[['Arverner','Häduer','Senonen','Allobroger'],['Merowinger','Haus des Syagrius','Arnulfinger'],['Kapetinger','Robertiner','Blois','Anjou'],['Valois','Bourbonen','Guise','Condé'],['Bonaparte','Bourbonen','Orléans','Murat']],
 germanisch:[['Cherusker','Markomannen','Chatten','Sueben'],['Amaler','Agilolfinger','Hasdingen','Lethinger','Merowinger'],['Ottonen','Salier','Staufer','Welfen','Babenberger'],['Habsburger','Wettiner','Wittelsbacher','Hohenzollern'],['Hohenzollern','Wittelsbacher','Wettiner','Habsburg-Lothringen','Württemberg']],
 nordisch:[['Ynglinger','Skjöldunger','Skilfinger'],['Ynglinger','Skjöldunger','Jelling'],['Jelling','Folkunger','Estridsen','Hårfagre'],['Wasa','Oldenburger','Estridsen'],['Bernadotte','Oldenburger','Holstein-Gottorp']],
 britisch:[['Catuvellauner','Icener','Briganten','Trinovanten'],['Wessex','Mercia','Kent','Gwynedd'],['Plantagenet','Normandie','Lancaster','York'],['Tudor','Stuart'],['Hannover','Stuart','Sachsen-Coburg']],
 iberisch:[['Turdetaner','Ilergeten','Barkiden','Areväker'],['Balthen','Haus des Pelayo','Kantabrier'],['Trastámara','Jiménez','Barcelona','Burgund'],['Habsburg','Avis','Trastámara'],['Borbón','Braganza','Bonaparte']],
 slawisch:[['Samo','Anten','Wenden'],['Samo','Mojmiriden','Rurikiden'],['Piasten','Rurikiden','Přemysliden','Nemanjiden'],['Romanow','Jagiellonen','Wasa'],['Romanow','Poniatowski','Karađorđević']],
 thrakisch:[['Odrysen','Asteer','Geten'],['Asen','Dulo','Krum'],['Asen','Nemanjiden','Basarab','Schischman'],['Basarab','Mușat','Branković'],['Obrenović','Karađorđević','Ypsilantis']]};
function houseList(f){if(habOf(f))return HAB_HOUSES;if(satrapOf(f))return OR_HOUSES;const P=housePool(f);if(P)return[P,P,P,P,P];try{const E=HOUSE_EUR[facCul(f)];if(E)return E;}catch(e){}return HOUSES;}
// Alte Spielstände: europäischen Hausnamen bei nichteuropäischer Kultur ersetzen
const HOUSE_ALLEU=new Set(HOUSES.flat());function houseFix(){try{if(!S)return;for(const f in S.fac){const D=S.fac[f]&&S.fac[f].dyn;if(!D||!D.house||!HOUSE_ALLEU.has(D.house))continue;if(habOf(f)||satrapOf(f)||(hausListe(f)||[]).includes(D.house))continue;const P=housePool(f);if(!P)continue;const h=cHouse(f);D.house=h&&(hausListe(f)||P.includes(h))?h:P[0];}}catch(e){}}
function orName(p,f){try{if(p&&!vnPool(f,p.e)&&(satrapOf(f)||habOf(f))){const e=clamp(p.e==null?ep():p.e,0,4),hab=habOf(f),L=p.sex==='f'?(hab?HAB_F:OR_F)[e]:(hab?HAB_M:OR_M)[e];p.n=L[Math.floor(Math.random()*L.length)];}else if(p&&f){const g=cGiven(f,p.sex,p.e);if(g)p.n=g;}}catch(e){}return p;}
function dynOf(f){const F=S.fac[f];if(!F)return null;if(!F.dyn){const r=newPerson(Math.random()<0.9?'m':'f',28+Math.floor(Math.random()*20));adultTraits(r);
  const D={house:rnd1x(HOUSES[ep()]),ruler:r,kids:[],heir:null,edu:'verw',since:S.turn,regent:0};
  if(f===S.player||Math.random()<0.75){const sp=newPerson(r.sex==='m'?'f':'m',r.age-4+Math.floor(Math.random()*6));sp.from=null;r.sp=sp;
    const nk=f===S.player?1+Math.floor(Math.random()*2):Math.floor(Math.random()*3);for(let i=0;i<nk;i++){const k=newPerson(Math.random()<0.5?'m':'f',2+Math.floor(Math.random()*14));if(k.age>=16)adultTraits(k);D.kids.push(k);}}
  D.kin=[];for(let i=0,n=1+Math.floor(Math.random()*2);i<n;i++){const k=newPerson(Math.random()<0.7?'m':'f',Math.max(18,r.age-8+Math.floor(Math.random()*12)));adultTraits(k);k.rel=rnd1x(['Bruder','Vetter','Neffe']);if(k.sex==='f')k.rel=rnd1x(['Schwester','Base','Nichte']);D.kin.push(k);}
  {const h=cHouse(f);if((satrapOf(f)||habOf(f))&&!hausListe(f)&&!(VN_H[ep()]||{})[facPid(f)])D.house=rnd1x(houseList(f)[ep()]);else if(h)D.house=h;}{const used=new Set();[r,r.sp,...D.kids,...D.kin].forEach(p=>{if(!p)return;for(let t=0;t<4;t++){orName(p,f);if(p===r.sp)einheirat(p,f);if(!used.has(p.n))break;}used.add(p.n);});}
  {const q=ep()===0&&!S.scen&&S.turn<=1&&VN_R[facPid(f)];if(q){r.n=q[0];r.sex='m';r.age=q[1];r.face=r.face||0;D.kids=D.kids.filter(k=>k.age<q[1]-16);if(r.sp&&r.sp.sex==='m'){r.sp.sex='f';orName(r.sp,f);einheirat(r.sp,f);}}}
  F.dyn=D;}if(!F.dyn.kin){const r=F.dyn.ruler,k=orName(newPerson('m',Math.max(18,r.age-6)),f);adultTraits(k);k.rel=rnd1x(['Bruder','Vetter','Neffe']);F.dyn.kin=[k];}return F.dyn;}
function dynHeir(f){const D=dynOf(f);if(!D)return null;let h=D.kids.find(k=>k.id===D.heir);if(!h){const ks=[...D.kids].sort((a,b)=>b.age-a.age);h=ks[0]||null;}return h;}
function rulerSum(f,k){if(!S||!S.fac[f]||!S.fac[f].dyn)return 0;const D=S.fac[f].dyn;let s=0;for(const t of D.ruler.tr){const T=RUL_TRAITS[t];if(T&&T.fx[k])s+=T.fx[k];}if(D.regent){const q=D.rg&&D.rg.k;if(k==='tax')s-=q==='mutter'?0.05:q==='kanzler'?0:0.1;if(k==='atk'&&q==='onkel')s+=0.05;}return s;}
function deathRisk(p){if(!p)return 0;const base=p.age<40?0.004:0.01*Math.pow(1.11,p.age-40);if(p.age>=92)return 1;return Math.min(0.6,base*((p.tr||[]).includes('kraenklich')?2:1));}
function personTxt(p){return`${esc(p.n)}, ${p.age} Jahre`;}
// Zeitsprung beim Epochenwechsel: Alle Mitglieder der Herrscherhäuser altern mit, alte Herrscher werden abgelöst
function dynJump(years){if(!(years>=20))return;const yy=Math.min(years,60);for(const f of PLAYABLE){if(f==='horde'||!S.fac[f]||!S.fac[f].alive)continue;const D=dynOf(f);if(!D)continue;
    const all=[D.ruler,D.ruler.sp,...D.kids,...D.kin].filter(Boolean);for(const p of all){p.age+=yy;if(p.age>=16&&(!p.tr||!p.tr.length))adultTraits(p);}
    if(D.ruler.sp&&D.ruler.sp.age>78)D.ruler.sp=null;D.kin=D.kin.filter(k=>k.age<=80);D.kids=D.kids.filter(k=>k.age<=80);
    let g=0;while(D.ruler.age>70&&g++<4)succeed(f,'tod');}}
function dynRound(f){const D=dynOf(f);if(!D)return;const me=f===S.player,dy=AGE_TURN(),R=D.ruler;
  R.age+=dy;if(R.sp)R.sp.age+=dy;
  if(!(me&&typeof quietStart==='function'&&quietStart())&&!(me&&S.scen&&(S.scen.id==='hannibal'||S.scen.id==='republik'))&&Math.random()<deathRisk(R)){succeed(f,'tod');return;}
  for(const k of D.kids){k.age+=dy;if(k.age>=16&&(!k.tr.length||k.tal===1)){if(k.tal===1){k.tal=2;const keep=k.tr.slice();adultTraits(k,null);k.tr=[...new Set(keep.concat(k.tr.filter(t=>RUL_TRAITS[t].neg)))];}else adultTraits(k,k.id===dynHeir(f)?.id?D.edu:null);if(me)addLog(`${k.n} aus dem ${hausN(D.house)} ist volljährig: ${k.tr.map(t=>RUL_TRAITS[t].n).join(', ')}.`,true,'good');}}
  for(const k of D.kin){k.age+=dy;}D.kin=D.kin.filter(k=>Math.random()>deathRisk(k));
  // Kindersterblichkeit (gering)
  D.kids=D.kids.filter(k=>{if(k.age<6&&Math.random()<0.012){if(me)addLog(`Trauer am Hof: ${k.n} ist im Kindesalter gestorben.`,true,'bad');return false;}return true;});
  // Geburten
  if(R.sp&&R.age>=18&&R.age<=52&&R.sp.age<=42&&D.kids.length<6&&Math.random()<0.16){const k=orName(newPerson(Math.random()<0.5?'m':'f',0),f);D.kids.push(k);if(me)addLog(`Geburt im Herrscherhaus: ${k.sex==='m'?'ein Sohn':'eine Tochter'}, ${k.n}.`,true,'good');}
  // Ehepartner kann sterben
  if(R.sp&&Math.random()<deathRisk(R.sp)*0.7){if(me)addLog(`${R.sp.n}, Gemahl${R.sp.sex==='f'?'in':''} des Herrschers, ist gestorben.`,true,'bad');R.sp=null;}
  // KI heiratet aus dem eigenen Adel
  if(!me&&!R.sp&&R.age>=16&&R.age<50&&Math.random()<0.2){R.sp=einheirat(orName(newPerson(R.sex==='m'?'f':'m',Math.max(16,R.age-6)),f),f);if(Math.random()<0.4){const g=rnd1x(rivals(f).filter(x=>x!=='horde'&&alive(x)&&!isHumanP(x)&&!atWar(f,x)&&relation(x,f)>=20)||[]);if(g){R.sp.from=g;const d=dip(f,g);d.wed=S.turn;d.rel+=15;}}}
  if(D.regent){D.regent=0;const h=R;if(h.age<16)D.regent=1;else if(me)addLog(`${R.n} ist volljährig und regiert nun selbst. Die Regentschaft endet.`,true,'good');}}
// Republik: Die Versammlung wählt das neue Oberhaupt, am ehesten den bekanntesten Feldherrn. Keine Krise, nur kurze Unruhe
function repWahl(f,D,old,me){const da=new Set([old,old.sp,...(D.kids||[]),...(D.kin||[])].filter(Boolean).map(p=>p.n)),
    G=S.armies.filter(a=>a.f===f&&a.gen&&a.gen.n&&!a.hero&&!da.has(a.gen.n)).sort((a,b)=>(b.gen.lvl||1)-(a.gen.lvl||1))[0],r=newPerson('m',34+Math.floor(Math.random()*18)),n=G&&Math.random()<.6?G.gen.n:cFull(f);
  if(n)r.n=n;else orName(r,f);adultTraits(r);D.ruler=r;D.since=S.turn;D.heir=null;D.kids=[];D.kin=[];const h=String(r.n).split(' ').pop();if(h!==r.n&&D.house!=='Nationalkonvent')D.house=h;
  addMod(f,'order',-1,3,'Wahl eines neuen Oberhaupts');
  if(me){addLog(`${old.n} ist gestorben. Die Versammlung wählt ${r.n} zum neuen Oberhaupt der Republik. Ordnung −1 für 3 Runden.`,true,'info');try{chronAdd('ruler',`${r.n} wird nach dem Tod von ${bnN(old)} zum Oberhaupt gewählt`);}catch(e){}}
  else if(knows(f))addLog(`${FACTIONS[f].name}: Die Versammlung wählt ${r.n} zum neuen Oberhaupt.`,false);}
function succeed(f,why){if(!S.fac[f]||!S.fac[f].alive)return;const D=dynOf(f),me=f===S.player,old=D.ruler;if(istRep(f)){repWahl(f,D,old,me);return;}let h=dynHeir(f);const nm=FACTIONS[f].name;
  if(!h&&!(D.kin&&D.kin.length)){try{const cl=heirClaim(f);if(cl){if(inheritOk(cl,f)&&Math.random()<0.5){inheritRealm(cl,f);return;}addClaim(cl,f);}}catch(e){console.warn('Erbfall',e);}}
  // übrige Kinder des alten Herrschers werden Verwandte der Seitenlinie
  const sib=()=>{for(const k of D.kids)if(!h||k.id!==h.id){k.rel=k.sex==='m'?'Bruder':'Schwester';D.kin.push(k);}};
  if(h&&h.adopt){D.kids=D.kids.filter(k=>k.id!==h.id);sib();D.kids=[];D.heir=null;D.ruler=h;D.since=S.turn;addMod(f,'order',-1,3,'Thronwechsel');if(me)addLog(`${old.n} ist gestorben. Der Adoptivsohn ${h.n} folgt auf den Thron, wie es der Verstorbene bestimmt hat.`,true,'info');try{chronAdd('hist',`${h.n} folgt ${bnN(old)} als Adoptivsohn`);}catch(e){}return;}
  if(!h&&D.kin.length){const k=D.kin.filter(x=>x.sex==='m').sort((a,b)=>b.age-a.age)[0]||D.kin.sort((a,b)=>b.age-a.age)[0];D.kin=D.kin.filter(x=>x!==k);D.ruler=k;D.since=S.turn;D.heir=null;D.kids=[];addMod(f,'order',-2,5,'Seitenlinie');if(me){addLog(`${old.n} starb ohne Kinder. ${k.rel||'Ein Verwandter'} ${k.n} besteigt den Thron. Die Seitenlinie bewahrt das ${hausN(D.house)}, aber der Adel murrt: Ordnung −2 für 5 Runden.`,true,'bad');try{chronAdd('hist',`${k.n} aus der Seitenlinie folgt auf den Thron`);}catch(e){}}return;}
  if(h){D.kids=D.kids.filter(k=>k.id!==h.id);sib();D.kids=[];D.heir=null;
    // Geschwister bleiben am Hof (ältere Kinder des alten Herrschers)
    D.ruler=h;D.since=S.turn;
    if(me)try{chronAdd('ruler',h.age<16?`${bnN(old)} stirbt; der junge ${h.n} folgt nach, ein Regent führt die Geschäfte`:`${bnN(old)} stirbt; ${h.n} ${ratWahl(f)?'wird gewählt':'besteigt den Thron'}`);}catch(e){}
    if(h.age<16){D.regent=1;addMod(f,'order',-1,4,'Regentschaft');if(me)addLog(`${old.n} ist gestorben. ${h.n} (${h.age} Jahre) folgt nach; bis zur Volljährigkeit führt ein Regent die Geschäfte (Steuern −10 %).`,true,'bad');}
    else{addMod(f,'order',-1,3,'Thronwechsel');if(me)addLog(`${old.n} ist gestorben. ${h.n} besteigt den Thron von ${nm}.`,true,'bad');}
  }else if(!me&&Math.random()<0.7){const r=orName(newPerson(Math.random()<0.85?'m':'f',28+Math.floor(Math.random()*16)),f);adultTraits(r);D.ruler=r;D.since=S.turn;D.heir=null;addMod(f,'order',-1,3,'Thronwechsel');
  }else{
    const r=orName(newPerson(Math.random()<0.85?'m':'f',30+Math.floor(Math.random()*16)),f);adultTraits(r);D.ruler=r;D.since=S.turn;D.heir=null;D.house=neuesHaus(f,D.house);
    addMod(f,'order',-3,8,'Thronfolgekrise');
    const own=provsOf(f).filter(pi=>pi!==capitalOf(f));for(let i=0;i<Math.min(2,own.length);i++){const pi=rnd1x(own);S.prov[pi].unrest=(S.prov[pi].unrest||0)+3;}
    if(me)try{chronAdd('lost',`Thronfolgekrise nach dem Tod von ${bnN(old)}`);}catch(e){}if(me)addLog(`${old.n} starb ohne Erben. Nach Machtkämpfen setzt sich ${r.n} aus dem ${hausN(D.house)} durch. Thronfolgekrise: Ordnung −3 für 8 Runden, Unruhe in Orten.`,true,'bad');
    else if(knows(f))addLog(`In ${nm} herrscht ein Thronfolgestreit. Das ${hausN(D.house)} übernimmt die Macht.`,false);}
}
// Ehen: mit einem anderen Reich (Beziehung) oder aus dem eigenen Adel (Ordnung)
function marryTargets(f){return rivals(f).filter(x=>x!=='horde'&&S.fac[x]&&S.fac[x].alive&&knows(x)&&!atWar(f,x)&&inContact(f,x));}
const WED_REL=25;// Heirat zwischen zwei Häusern: immer dieselbe Wirkung, egal auf welchem Weg
function marryCost(){return Math.round(60*EPOCH_COST[ep()]);}
function canMarry(f,g){const D=dynOf(f),R=D.ruler;if(R.sp)return{ok:false,why:'Bereits verheiratet'};if(R.age<16)return{ok:false,why:'Noch minderjährig'};
  if(g==null)return{ok:true};const d=dip(f,g);if((d.wed||-99)+12>S.turn)return{ok:false,why:'Erst kürzlich verschwägert'};if(relation(g,f)<0)return{ok:false,why:`${FACTIONS[g].name} lehnt ab (Beziehung zu schlecht)`};if(S.fac[f].gold<marryCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function marry(f,g){const c=canMarry(f,g);if(!c.ok)return false;const D=dynOf(f),R=D.ruler;
  if(g==null){R.sp=orName(newPerson(R.sex==='m'?'f':'m',Math.max(16,R.age-5)),f);addMod(f,'order',1,6,'Hochzeit');if(f===S.player)addLog(`${R.n} heiratet ${R.sp.n} aus dem eigenen Adel. Ordnung +1 für 6 Runden.`,true,'good');return true;}
  return!!dynWed(f,R,g);}
function adoptCands(f){const L=S.armies.filter(a=>a.f===f&&a.gen).map(a=>{if(a.gen.age==null)a.gen.age=28+Math.floor(Math.random()*14);return{n:a.gen.n||'Feldherr',lvl:a.gen.lvl||1,aid:a.id,age:a.gen.age,src:'Feldherr von '+a.name};});const D=dynOf(f);for(const k of D.kin)if(k.sex==='m'&&k.age<45)L.push({n:k.n,lvl:0,kin:k.id,age:k.age,src:k.rel||'Verwandter'});return L.slice(0,5);}
function adoptCost(){return Math.round(120*EPOCH_COST[ep()]);}
function adopt(f,c){const D=dynOf(f),F=S.fac[f];if(F.gold<adoptCost())return false;F.gold-=adoptCost();let p;
  if(c.kin!=null){p=D.kin.find(k=>k.id===c.kin);D.kin=D.kin.filter(k=>k.id!==c.kin);}
  else{const a=getArmy(c.aid);p=newPerson('m',a&&a.gen&&a.gen.age!=null?a.gen.age:30+Math.floor(Math.random()*10));p.n=c.n;p.tr=['kriegerisch'];if(a&&a.gen&&(a.gen.lvl||1)>=3)p.tr.push(rnd1x(RT_POS.filter(t=>t!=='kriegerisch')));}
  p.adopt=true;D.kids.push(p);D.heir=p.id;addMod(f,'order',-1,4,'Adoption');if(f===S.player){addLog(`${D.ruler.n} adoptiert ${p.n} und bestimmt ihn zum Erben.`,true,'good');try{chronAdd('hist',`${p.n} wird adoptiert und zum Erben bestimmt`);}catch(e){}}return true;}
function famHtml(f){const D=dynOf(f),R=D.ruler,h=dynHeir(f),e=ep();
  const port=(p,cls)=>p.sex==='m'?`<img class="${cls}" src="${p===R&&habOf(f)?'img/af_ruler_a1.webp':p===R&&amRuler(f)?amRuler(f):p===R&&satrapOf(f)?`img/ar_ruler_${eraOf(e)}1.webp`:rulerPk(f)&&p===R?rulerPk(f):kopfUrl(f,p.n||p.name,p.face,clamp(p.e==null?e:p.e,0,4)).u}" alt="" style="object-fit:cover;object-position:50% 12%">`:`<span class="${cls} ge" style="${cst(f)}"><span class="crest" style="${cst(f)}"></span></span>`;
  const trs=p=>p.tr.length?`<div class="trs">${p.tr.map(t=>`<span class="tr${RUL_TRAITS[t].neg?' neg':''}" title="${RUL_TRAITS[t].d}">${RUL_TRAITS[t].n}</span>`).join('')}</div>`:'';
  const risk=Math.round(deathRisk(R)*100);
  let h0=`<p class="note">Das Herrscherhaus bestimmt die Thronfolge. Die Eigenschaften des Herrschers wirken im ganzen Reich. Erbt kein Kind, springt die Seitenlinie (Bruder, Vetter) ein, das kostet etwas Ordnung. Erst wenn auch sie fehlt, droht eine Thronfolgekrise. Fehlt ein Erbe, kannst du einen Feldherrn oder Verwandten adoptieren.</p>`;
  h0+=`<div class="gencard">${port(R,'gport')}<div><span class="eyebrow">${R.sex==='m'?'Herrscher':'Herrscherin'} · ${esc(hausN(D.house))}${D.regent?' · unter Regentschaft':''}</span><b>${personTxt(R)}</b>${trs(R)}<small>${R.tr.map(t=>RUL_TRAITS[t].d).join(' · ')||'Keine besonderen Eigenschaften'} · regiert seit ${Math.max(0,S.turn-D.since)} Runden · Sterberisiko je Runde ${risk<1?'unter 1':risk} %</small></div></div>`;
  h0+=`<div class="famline"><span>Ehe</span><b>${R.sp?`${personTxt(R.sp)}${R.sp.from&&FACTIONS[R.sp.from]?` · aus ${esc(FACTIONS[R.sp.from].name)}`:' · eigener Adel'}`:'unverheiratet'}</b></div>`;
  h0+=`<div class="famline"><span>Erbe</span><b>${h?`${personTxt(h)}${h.adopt?' · adoptiert':''}${h.age<16?' · minderjährig':''}`:D.kin.length?`<span style="color:var(--bronze-hi)">Kein Kind – die Seitenlinie (${esc(D.kin[0].n)}) würde erben</span>`:'<span class="badc">Kein Erbe – Thronfolgekrise droht</span>'}</b></div>`;
  if(D.kin.length)h0+=`<div class="famline"><span>Verwandte</span><b>${D.kin.slice(0,5).map(k=>`${esc(k.n)} (${esc(k.rel||'Verwandt')}, ${k.age})${k.tr.length?' · '+k.tr.map(t=>RUL_TRAITS[t].n).join(', '):''}`).join(' · ')}${D.kin.length>5?` · und ${D.kin.length-5} weitere (siehe Stammbaum)`:''}</b></div>`;
  if(!h||h.age<16&&R.age>=50){const C=adoptCands(f),c0=adoptCost();if(C.length)h0+=`<h3>Adoption</h3><p class="note" style="margin:0 0 6px">Wie die römischen Kaiser kannst du einen fähigen Mann adoptieren und zum Erben machen. ${c0} Gold, Ordnung −1 für 4 Runden. Feldherren bringen ihre Erfahrung mit.</p><div class="list">${C.map((c,i)=>`<div class="kidrow"><span class="kn"><b>${esc(c.n)}</b><small>${esc(c.src)}${c.age!=null?' · '+Math.floor(c.age)+' Jahre':''}${c.lvl?' · Stufe '+c.lvl:''}</small></span><button class="btn" data-adopt="${i}"${S.fac[f].gold>=c0?'':' disabled'}>Adoptieren</button></div>`).join('')}</div>`;}
  h0+=`<div class="famline"><span>Erziehung</span><div class="seg">${Object.entries(EDU).map(([k,E])=>`<button data-edu="${k}" class="${D.edu===k?'on':''}">${E.n}</button>`).join('')}</div></div><p class="note" style="margin-top:2px">Bestimmt, welche Stärke der Erbe mit 16 Jahren wahrscheinlich bekommt.</p>`;
  if(D.kids.length)h0+=`<h3>Kinder</h3><div class="list">${[...D.kids].sort((a,b)=>b.age-a.age).map(k=>`<div class="kidrow"><span class="kn"><b>${esc(k.n)}</b><small>${k.sex==='m'?'Sohn':'Tochter'} · ${k.age} Jahre${k.tr.length?' · '+k.tr.map(t=>RUL_TRAITS[t].n).join(', '):''}</small></span>${h&&h.id===k.id?'<em class="okc">Erbe</em>':`<button class="btn" data-heir="${k.id}">Zum Erben</button>`}</div>`).join('')}</div>`;
  else h0+=`<p class="note">Noch keine Kinder.${R.sp?'':' Ohne Ehe gibt es keine Nachkommen.'}</p>`;
  if(!R.sp&&R.age>=16){const own=canMarry(f,null);h0+=`<h3>Ehe stiften</h3><div class="list"><div class="kidrow"><span class="kn"><b>Eigener Adel</b><small>Kostenlos · Ordnung +1 für 6 Runden</small></span><button class="btn" data-marry=""${own.ok?'':' disabled'}>Heiraten</button></div>`+
    marryTargets(f).map(g=>{const c=canMarry(f,g);return`<div class="kidrow"><span class="crest" style="${cst(g)}"></span><span class="kn"><b>${esc(FACTIONS[g].name)}</b><small>Beziehung ${fmtNum(relation(g,f))} · ${c.ok?'Beziehung +25':c.why}</small></span><button class="btn${c.ok?' primary':''}" data-marry="${g}"${c.ok?'':' disabled'}>${marryCost()} Gold</button></div>`;}).join('')+'</div>';}
  return h0;}

