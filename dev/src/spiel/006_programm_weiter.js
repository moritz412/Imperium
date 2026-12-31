function regionHeld(f,reg){const R=REG[reg];return!!R&&f!=='frei'&&R.provs.every(i=>S.prov[i].owner===f);}

const START_U={rom:['sword','sword','spear'],samniten:['spear','spear','sword'],syrakus:['spear','sword','missile'],karthago:['spear','sword','cav','missile'],massilia:['spear','missile','sword'],arverner:['sword','sword','spear'],epirus:['spear','cav'],makedonien:['spear','spear','cav'],athen:['spear','spear','missile'],odrysen:['spear','missile','cav'],keltiberer:['sword','spear'],ptolemaeer:['spear','spear','sword','cav','missile'],seleukiden:['spear','spear','sword','cav','cav','missile'],numider:['missile','cav']};
Object.assign(START_U,{qin:['spear','missile','missile','sword','cav'],chu:['spear','sword','missile','cav'],qi:['spear','missile','sword'],zhao:['spear','cav','missile'],
  xiongnu:['cav','cav','missile'],gojoseon:['spear','missile','sword'],aulac:['spear','missile'],funan:['spear','missile','cav']});
function startArmies(){const out=[];for(const f in S.fac){if(f==='frei'||!S.fac[f].alive)continue;const own=provsOf(f);if(!own.length)continue;const cap=own.find(i=>PROV_DEF[i].cap)??own[0];out.push({f,p:cap,u:START_U[f]||['spear','missile']});const o2=own.find(i=>i!==cap);if(o2!=null&&START_SLOTS.includes(f))out.push({f,p:o2,u:['spear']});}return out;}
const WIN_PROVS=12;

/* ===================== WIRTSCHAFT, GEBÄUDE, FORSCHUNG ===================== */
const BUILDINGS={
  farm:{name:'Gutshof',fx:['Getreide +35 %, mehr Bevölkerung','Getreide +70 %, mehr Bevölkerung','Getreide +105 %, mehr Bevölkerung'],cost:[70,150,260],turns:[2,3,4],req3:'irrigation'},
  market:{name:'Markt',fx:['Steuern +12 %, Bürger ziehen zu, Fernwaren +0,5','Steuern +24 %, mehr Bürger, Fernwaren +1','Steuern +36 %, Fernwaren +1,5'],cost:[90,180,300],turns:[2,3,4],req3:'trade'},
  barracks:{name:'Kaserne',fx:['+1 Aushebung, Reiterei, Modernisieren','+2 Aushebungen, Artillerie, Truppen −10 %, Aufwerten','+4 Aushebungen, Truppen −20 %, Ausbildung +15 EP pro Runde'],cost:[80,170,280],turns:[2,3,4],req3:'iron'},
  schiess:{name:'Schießplatz',tru:1,fx:['Schützen ausheben','Bessere Schützen, Schützen −10 %','Elite der Schützen, −20 %, Ausbildung +15 EP pro Runde'],cost:[70,160,270],turns:[2,3,4]},
  stall:{name:'Stallungen',tru:1,fx:['Reiterei ausheben','Schwere Reiter, Reiterei −10 %','Elite der Reiterei, −20 %, Ausbildung +15 EP pro Runde'],cost:[90,190,310],turns:[2,3,4]},
  werkst:{name:'Zeughaus',tru:1,fx:['Einfache Geschütze bauen','Bessere Geschütze, Geschütze −10 %','Schwerste Geschütze, −20 %, Ausbildung +15 EP pro Runde'],cost:[110,220,340],turns:[2,3,4]},
  temple:{name:'Tempel',fx:['Ordnung +2, Forschung +0,5','Ordnung +4, Forschung +1','Ordnung +6, Forschung +1,5'],cost:[70,150,260],turns:[2,3,4],req3:'writing'},
  walls:{name:'Mauern',fx:['Garnison +40 %','Garnison +80 %','Garnison +120 %'],cost:[90,180,300],turns:[2,3,5],req3:'architecture'},
  port:{name:'Hafen',fx:['Seeweg zu allen eigenen Häfen, Fisch +1','Bessere Preise im Handel, Fisch +2','Werft: Schiffe −25 %, Fisch +3'],cost:[90,180,300],turns:[2,3,4],req3:'trade',need:F=>F.coast,why:'Braucht Küste'},
  strasse:{name:'Straßenstation',free:true,fx:['Transport −25 % je Schritt, Marsch im eigenen Land −15 %','Transport −45 %, Marsch −30 %','Transport −60 %, Marsch −40 %'],cost:[60,140,240],turns:[1,2,3],req3:'roads'},
  lagerhaus:{name:'Lagerhaus',fx:['Sammelt Waren im Umkreis von 2 Schritten, Lager +20','Umkreis 3 Schritte, Lager +40','Umkreis 4 Schritte, Lager +60'],cost:[80,160,280],turns:[2,3,4],req3:'trade'},
  kontor:{name:'Handelskontor',fx:['Verkauf +8 %, +3 Gold je Handelspartner','Verkauf +16 %, +6 Gold je Partner','Verkauf +24 %, +9 Gold je Partner'],cost:[100,200,340],turns:[2,3,4],req3:'trade',need:F=>F.coast,why:'Braucht Küste'},
  theater:{name:'Theater',ep:0,fx:['Ordnung +1','Ordnung +2','Ordnung +3'],cost:[110,220,360],turns:[2,3,4]},
  aquaedukt:{name:'Aquädukt',ep:0,fx:['Bevölkerungsgrenze +0,12','Bevölkerungsgrenze +0,24','Bevölkerungsgrenze +0,36'],cost:[120,240,380],turns:[3,4,5]},
  pfalz:{name:'Pfalz',ep:1,fx:['Ordnung +1, Nachbarorte +0,5','Ordnung +1,5, Nachbarn +0,5, Forschung +1','Ordnung +2, Nachbarn +1, Forschung +2'],cost:[100,200,330],turns:[2,3,4]},
  kloster:{name:'Kloster',ep:1,fx:['Forschung +1, Ordnung +1','Forschung +2, Ordnung +1','Forschung +3, Ordnung +2'],cost:[90,190,320],turns:[2,3,4]},
  zunfthaus:{name:'Zunfthaus',ep:2,fx:['Betriebe hier +20 %','Betriebe hier +40 %','Betriebe hier +60 %'],cost:[110,220,360],turns:[2,3,4]},
  hospital:{name:'Hospital',ep:2,fx:['Wachstum +, Ordnung +1','Wachstum ++, Ordnung +1','Wachstum +++, Ordnung +2'],cost:[100,200,330],turns:[2,3,4]},
  bank:{name:'Bank',ep:3,fx:['Steuern hier +10 %','Steuern hier +20 %','Steuern hier +30 %'],cost:[150,300,480],turns:[2,3,4]},
  druckerei:{name:'Druckerei',ep:3,fx:['+1 Schreibstoff, mit 1 Papier +3','+2 Schreibstoff, mit 2 Papier +6','+3 Schreibstoff, mit 3 Papier +9'],cost:[110,220,360],turns:[2,3,3]},
  manufaktur:{name:'Manufaktur',ep:3,fx:['3 Wolle → 4,5 Tuch','6 Wolle → 9 Tuch','9 Wolle → 13,5 Tuch'],cost:[120,240,380],turns:[2,3,4]},
  fabrik:{name:'Fabrik',ep:4,fx:['2 Metall oder Eisen + 1 Holz → 4 Werkzeug','4 Metall oder Eisen + 2 Holz → 8 Werkzeug','6 Metall oder Eisen + 3 Holz → 12 Werkzeug'],cost:[160,320,500],turns:[3,4,5]},
  kornspeicher:{name:'Kornspeicher',fx:['Missernten hier um 30 % gemildert, Hunger −10 %','Missernten um 60 % gemildert, Hunger −20 %','Missernten um 90 % gemildert, Hunger −30 %'],cost:[60,130,220],turns:[2,2,3]},
  grenzwall:{name:'Grenzbefestigung',free:true,fx:['Keine Plünderung hier, feindliche Heere müssen in den Nachbarorten anhalten','Dazu Verteidigung gegen Angriffe +15 %','Verteidigung +30 %, feindliche Heere hier verlieren 3 % je Runde'],cost:[70,150,260],turns:[2,2,3],req3:'architecture'},
  karawanserei:{name:'Karawanserei',free:true,pk:'ar',fx:['Wüstenstraße: zählt als Straßenstation I, keine Wüstenverluste, +3 Gold Zoll','Straßenstation II, +6 Gold Zoll','Straßenstation III, +9 Gold Zoll'],cost:[70,150,260],turns:[2,2,3]},
  weisheit:{name:'Haus der Weisheit',pk:'ar',cul:['arabisch','persisch','semitisch','aegyptisch','berber','griechisch'],fx:['Forschung +2, Bekehrung und Angleichung schneller','Forschung +4, Forschung im Reich +4 %','Forschung +7, Forschung im Reich +8 %'],cost:[160,320,520],turns:[3,4,5]},
  garten:{name:'Persischer Garten',pk:'ar',cul:['persisch','arabisch','semitisch','aegyptisch','kaukasisch'],fx:['Ordnung +1, Steuern +4 %','Ordnung +1,5, Steuern +8 %','Ordnung +2, Steuern +12 %'],cost:[90,190,320],turns:[2,3,4]},
  boerse:{name:'Börse',pk:'wi',ep:3,fx:['Steuern hier +10 %, Aktien ohne Aufschlag handeln','Steuern hier +20 %, Kompaniegewinn +10 %','Steuern hier +30 %, Kompaniegewinn +20 %'],cost:[180,340,540],turns:[3,3,4]},
  lehmmoschee:{name:'Lehmmoschee',pk:'af',ep:2,cul:['afrikanisch','berber'],rel:['islam'],fx:['Ordnung +1, Forschung +1','Ordnung +2, Forschung +2, Gelehrte ziehen zu','Ordnung +2, Forschung +4, Bekehrung schneller'],cost:[110,220,370],turns:[3,3,4]},
  stelen:{name:'Stelenfeld',pk:'af',cul:['habescha'],fx:['Ordnung +1, Steuern +3 %','Ordnung +1,5, Steuern +6 %','Ordnung +2, Steuern +9 %, Beziehungen +'],cost:[80,170,290],turns:[2,3,4]},
  felskirche:{name:'Felsenkirche',pk:'af',ep:2,cul:['habescha'],fx:['Ordnung +1, Bekehrung schneller, Forschung +1','Ordnung +2, Forschung +2','Ordnung +3, Forschung +3, Pilger bringen Gold'],cost:[120,240,400],turns:[3,4,5]},
  burh:{name:'Burh',ep:1,epMax:2,fx:['Erdwall und Palisade: Raubzüge hier −20 % Beute, Garnison +15 %','Raubzüge −35 % Beute, Garnison +30 %','Raubzüge −50 % Beute, Garnison +45 %'],cost:[60,130,220],turns:[2,2,3]},
  wirtshaus:{name:'Wirtshaus',fx:['Ordnung +1, Getreide +0,8','Ordnung +1,5, Getreide +1,5, Steuern +3 %','Ordnung +2, Getreide +2,5, Steuern +6 %'],cost:[45,100,190],turns:[1,2,3]},
  festplatz:{name:'Festplatz',fx:['Ordnung +1, Angleichung schneller (nur Dorf und Marktflecken)','Ordnung +1,5, Angleichung schneller','Ordnung +2, Angleichung deutlich schneller'],cost:[40,90,170],turns:[1,1,2],need2:pi=>lvlOf(pi)<=2,why:'Nur in Dörfern und Marktflecken'},
  library:{name:'Bibliothek',fx:['Forschung +1','Forschung +3 und ein Schwerpunkt','Forschung +6'],cost:[90,200,360],turns:[2,4,6],req3:'writing'},
};
const BKEYS=Object.keys(BUILDINGS);
// Bekannte Kulturbilder: Dateinamen img/b_<gebäude>_<kontext>.webp, z. B. 'farm_orient' (wird ergänzt, sobald Bilder vorliegen)
const BCUL_FB={afrika:['orient'],indien:['orient','suedost'],ostasien:['japan','suedost'],japan:['ostasien'],suedost:['ostasien','indien'],steppe:['orient'],meso:['anden','nordam'],anden:['meso'],nordam:['meso'],r_tewahedo:['afrika','orient'],r_islam:['orient'],aegyptisch:['orient'],persisch:['orient']};
const BIMG_CUL=new Set(['barracks_steppe','farm_afrika','farm_indien','farm_nord','farm_nordam','farm_orient','farm_steppe','farm_suedost','grenzwall_anden','grenzwall_meso','grenzwall_orient','grenzwall_ostasien','grenzwall_steppe','kloster_r_tewahedo','kontor_nord','library_ostasien','market_meso','market_steppe','port_suedost','strasse_steppe','temple_japan','temple_nordam','temple_suedost','walls_japan','walls_ostasien','walls_r_tewahedo','wirtshaus_orient','temple_anden','temple_meso','temple_r_islam','grenzwall_nord','grenzwall_afrika','farm_anden','farm_meso','market_orient','temple_r_druiden','temple_r_tengri','aquaedukt_orient','port_afrika']);
// Kulturbilder der Gebäude als ein Paket (spart Einzeldateien): img/bcul.json = {schlüssel: data-URL}
let BCUL={};try{fetch('img/bcul.json').then(r=>r.ok?r.json():{}).then(j=>{Object.assign(BCUL,j||{});}).catch(()=>{});}catch(e){}
// Weitere Kulturbilder (PC-Lieferung, 199 Bilder) in drei Paketen je Kulturraum, erst bei Bedarf geladen
const BC2_OF={'afrika': 'bcul2_a', 'orient': 'bcul2_a', 'indien': 'bcul2_a', 'steppe': 'bcul2_a', 'ostasien': 'bcul2_b', 'japan': 'bcul2_b', 'suedost': 'bcul2_b', 'nord': 'bcul2_b', 'anden': 'bcul2_c', 'meso': 'bcul2_c', 'nordam': 'bcul2_c'},BC2_ST={};for(const k of ['aquaedukt_afrika', 'aquaedukt_anden', 'aquaedukt_indien', 'aquaedukt_japan', 'aquaedukt_meso', 'aquaedukt_nord', 'aquaedukt_nordam', 'aquaedukt_ostasien', 'aquaedukt_steppe', 'aquaedukt_suedost', 'bank_afrika', 'bank_indien', 'bank_japan', 'bank_nord', 'bank_orient', 'bank_ostasien', 'bank_suedost', 'barracks_afrika', 'barracks_anden', 'barracks_indien', 'barracks_japan', 'barracks_meso', 'barracks_nord', 'barracks_nordam', 'barracks_orient', 'barracks_ostasien', 'barracks_suedost', 'druckerei_afrika', 'druckerei_indien', 'druckerei_japan', 'druckerei_nord', 'druckerei_orient', 'druckerei_ostasien', 'druckerei_suedost', 'fabrik_afrika', 'fabrik_indien', 'fabrik_japan', 'fabrik_nord', 'fabrik_orient', 'fabrik_ostasien', 'fabrik_suedost', 'farm_japan', 'farm_ostasien', 'festplatz_afrika', 'festplatz_anden', 'festplatz_indien', 'festplatz_japan', 'festplatz_meso', 'festplatz_nord', 'festplatz_nordam', 'festplatz_orient', 'festplatz_ostasien', 'festplatz_steppe', 'festplatz_suedost', 'grenzwall_indien', 'grenzwall_japan', 'grenzwall_nordam', 'grenzwall_suedost', 'hospital_afrika', 'hospital_anden', 'hospital_indien', 'hospital_japan', 'hospital_meso', 'hospital_nord', 'hospital_orient', 'hospital_ostasien', 'hospital_steppe', 'hospital_suedost', 'kloster_anden', 'kloster_indien', 'kloster_japan', 'kloster_meso', 'kloster_nord', 'kloster_nordam', 'kloster_orient', 'kloster_ostasien', 'kloster_steppe', 'kloster_suedost', 'kontor_afrika', 'kontor_indien', 'kontor_japan', 'kontor_orient', 'kontor_ostasien', 'kontor_steppe', 'kontor_suedost', 'kornspeicher_afrika', 'kornspeicher_anden', 'kornspeicher_indien', 'kornspeicher_japan', 'kornspeicher_meso', 'kornspeicher_nord', 'kornspeicher_nordam', 'kornspeicher_orient', 'kornspeicher_ostasien', 'kornspeicher_steppe', 'kornspeicher_suedost', 'lagerhaus_afrika', 'lagerhaus_anden', 'lagerhaus_indien', 'lagerhaus_japan', 'lagerhaus_meso', 'lagerhaus_nord', 'lagerhaus_nordam', 'lagerhaus_orient', 'lagerhaus_ostasien', 'lagerhaus_steppe', 'lagerhaus_suedost', 'library_afrika', 'library_anden', 'library_indien', 'library_japan', 'library_meso', 'library_nord', 'library_nordam', 'library_orient', 'library_steppe', 'library_suedost', 'manufaktur_afrika', 'manufaktur_indien', 'manufaktur_japan', 'manufaktur_nord', 'manufaktur_orient', 'manufaktur_ostasien', 'manufaktur_steppe', 'manufaktur_suedost', 'market_afrika', 'market_anden', 'market_indien', 'market_japan', 'market_nord', 'market_nordam', 'market_ostasien', 'market_suedost', 'pfalz_afrika', 'pfalz_anden', 'pfalz_indien', 'pfalz_japan', 'pfalz_meso', 'pfalz_nord', 'pfalz_orient', 'pfalz_ostasien', 'pfalz_steppe', 'pfalz_suedost', 'port_indien', 'port_japan', 'port_nord', 'port_nordam', 'port_orient', 'port_ostasien', 'strasse_afrika', 'strasse_anden', 'strasse_indien', 'strasse_japan', 'strasse_meso', 'strasse_nord', 'strasse_nordam', 'strasse_orient', 'strasse_ostasien', 'strasse_suedost', 'temple_afrika', 'temple_indien', 'temple_nord', 'temple_ostasien', 'theater_afrika', 'theater_indien', 'theater_japan', 'theater_meso', 'theater_nord', 'theater_orient', 'theater_ostasien', 'theater_suedost', 'walls_anden', 'walls_indien', 'walls_meso', 'walls_nord', 'walls_nordam', 'walls_orient', 'walls_steppe', 'walls_suedost', 'wirtshaus_afrika', 'wirtshaus_anden', 'wirtshaus_indien', 'wirtshaus_japan', 'wirtshaus_meso', 'wirtshaus_nord', 'wirtshaus_nordam', 'wirtshaus_ostasien', 'wirtshaus_steppe', 'wirtshaus_suedost', 'zunfthaus_afrika', 'zunfthaus_anden', 'zunfthaus_indien', 'zunfthaus_japan', 'zunfthaus_meso', 'zunfthaus_nord', 'zunfthaus_orient', 'zunfthaus_ostasien', 'zunfthaus_steppe', 'zunfthaus_suedost'])BIMG_CUL.add(k);
function bc2Need(ks){for(const q of ks||[]){const pk=BC2_OF[q];if(!pk||BC2_ST[pk])continue;BC2_ST[pk]=1;try{fetch('img/'+pk+'.json').then(r=>r.ok?r.json():{}).then(j=>{Object.assign(BCUL,j||{});BC2_ST[pk]=2;try{if(S)refresh();}catch(e){}}).catch(()=>{BC2_ST[pk]=0;});}catch(e){}}}
const BNAMES={schiess:['Schießplatz','Schießplatz','Bogenplatz','Schießhaus','Schießbahn'],stall:['Stallungen','Koppeln','Marstall','Reitschule','Reiterkaserne'],werkst:['Belagerungsbau','Belagerungsbau','Antwerkhaus','Zeughaus','Arsenal'],weisheit:['Museion','Haus der Weisheit','Haus der Weisheit','Haus der Weisheit','Haus der Weisheit'],wirtshaus:['Taberne','Krug','Wirtshaus','Gasthof','Gasthaus'],festplatz:['Festplatz','Dorfanger','Dorfanger','Festwiese','Festwiese'],grenzwall:['Limes','Wachtürme','Grenzburgen','Grenzfestungen','Festungslinie'],temple:['Tempel','Kirche','Kathedrale','Barockkirche','Dom'],library:['Bibliothek','Schreibschule','Universität','Akademie','Hochschule'],market:['Markt','Marktplatz','Messe','Kaufhalle','Handelskammer'],
  barracks:['Legionslager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],walls:['Stadtmauer','Wehrmauer','Burgmauer','Bastion','Festungsring'],strasse:['Straßenstation','Herberge','Zollstation','Poststation','Chausseehaus'],port:['Hafen','Hafen','Hafen','Werft','Dock']};
// Linie eines Gebäudes über die Epochen, aktuelle Epoche hervorgehoben
function bLine(k){if(!BNAMES[k])return'';const N=[0,1,2,3,4].map(i=>bName(k,i));const e=ep(),out=[];N.forEach((n,i)=>{const last=out[out.length-1];if(last&&last.n===n){if(i===e)last.cur=true;return;}out.push({n,cur:i===e,fut:i>e});});
  return out.length<2?'':`<small class="bline">${out.map(o=>o.cur?`<b>${esc(o.n)}</b>`:o.fut?`<i>${esc(o.n)}</i>`:esc(o.n)).join(' → ')}</small>`;}
// ---------- Gebäudenamen je Kultur und Glauben (statt pauschal römisch/europäisch) ----------
// Schlüssel der Kontexte: lat (Römer) → med; nord; orient; afrika; indien; steppe; meso/anden/nordam → amerika; Glaube: r_<rel> (vor allem für Tempel, Klöster, Spitäler)
const CUL_GRP={latein:'med',griechisch:'med',punisch:'med',iberisch:'med',thrakisch:'med',keltisch:'nord',germanisch:'nord',nordisch:'nord',britisch:'nord',slawisch:'nord',
  arabisch:'orient',persisch:'orient',semitisch:'orient',aegyptisch:'orient',berber:'orient',kaukasisch:'orient',afrikanisch:'afrika',habescha:'afrika',indisch:'indien',steppe:'steppe',indigen:'amerika'};
Object.assign(CUL_GRP,{chinesisch:'ostasien',koreanisch:'ostasien',japanisch:'japan',suedostasiatisch:'suedost'});
const BNAMES_CUL={
  grenzwall:{med:['Grenzkastelle','Wachtürme','Grenzburgen','Grenzfestungen','Festungslinie'],lat:['Limes','Limeskastelle','Grenzburgen','Grenzfestungen','Festungslinie'],nord:['Ringwälle','Wallburgen','Grenzburgen','Grenzfestungen','Festungslinie'],
    orient:['Grenzkastelle','Ribats','Ribats','Grenzfestungen','Festungslinie'],afrika:['Ringwälle','Wehrdörfer','Grenzfesten','Grenzfestungen','Grenzforts'],indien:['Grenzforts','Grenzforts','Bergfestungen','Bergfestungen','Festungslinie'],
    steppe:['Wachtlager','Grenzposten','Wachtlager','Grenzposten','Grenzposten'],meso:['Palisadenwälle','Palisadenwälle','Grenzfestungen','Grenzfestungen','Grenzforts'],anden:['Palisadenwälle','Palisadenwälle','Pukaras','Pukaras','Grenzforts'],amerika:['Palisadenwälle','Palisadenwälle','Palisadenwälle','Grenzforts','Grenzforts']},
  farm:{lat:['Villa rustica','Gutshof','Gutshof','Landgut','Landgut'],nord:['Gehöft','Fronhof','Fronhof','Gutshof','Gutshof'],orient:['Bewässerungsgut','Bewässerungsgut','Iqta-Gut','Landgut','Landgut'],
    afrika:'Feldgehöft',indien:['Reisfelder','Reisfelder','Dorfgut','Zamindar-Gut','Zamindar-Gut'],steppe:'Weidegründe',meso:'Chinampas',anden:'Terrassenfelder',amerika:'Maisfelder'},
  temple:{r_pantheon:'Tempel',r_baal:'Tempel',r_aegypt:'Tempel',r_zoro:'Feuertempel',r_druiden:'Heiliger Hain',r_germ:'Heiligtum',r_tengri:'Owoo-Heiligtum',r_hindu:'Tempel',
    r_islam:['Moschee','Moschee','Freitagsmoschee','Große Moschee','Große Moschee'],r_ortho:['Kirche','Kirche','Kathedrale','Kathedrale','Kathedrale'],r_tewahedo:['Kirche','Kirche','Felsenkirche','Kirche','Kathedrale'],
    r_evang:['Kirche','Kirche','Kirche','Predigtkirche','Dom'],meso:['Heiligtum','Heiligtum','Tempelpyramide','Tempelpyramide','Kirche'],anden:['Huaca','Huaca','Sonnentempel','Sonnentempel','Kirche'],r_natur:'Heiligtum'},
  market:{anden:'Markt',orient:['Markt','Suq','Basar','Basar','Basar'],indien:['Markt','Basar','Basar','Basar','Basar'],steppe:['Viehmarkt','Lagermarkt','Basar','Basar','Basar'],meso:'Tianguis'},
  barracks:{med:['Heerlager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],lat:['Legionslager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],nord:['Heerlager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],
    orient:['Heerlager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],afrika:['Heerlager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],indien:['Heerlager','Heerlager','Waffenhof','Exerzierhaus','Kaserne'],
    steppe:['Heerlager','Ordu','Ordu','Heerlager','Kaserne'],meso:['Kriegerhaus','Kriegerhaus','Telpochcalli','Telpochcalli','Kaserne'],anden:['Kriegerhaus','Kriegerhaus','Kriegerhaus','Kriegerhaus','Kaserne'],amerika:['Kriegerhaus','Kriegerhaus','Kriegerhaus','Kriegerhaus','Kaserne']},
  walls:{steppe:['Wagenburg','Wagenburg','Erdwall','Festungsmauer','Festungsring'],amerika:['Palisade','Palisade','Steinmauern','Steinmauern','Festungsring'],afrika:['Ringwall','Ringwall','Stadtmauer','Stadtmauer','Festungsring']},
  theater:{meso:'Ballspielplatz',anden:'Festplatz für Inti Raymi',steppe:'Naadam-Platz'},
  library:{meso:'Amoxcalli (Bücherhaus)',anden:'Quipu-Archiv',steppe:'Schreibkanzlei'},
  aquaedukt:{nord:'Wasserleitung',persisch:'Qanat',orient:['Zisternen','Qanat','Qanat','Qanat','Qanat'],aegyptisch:'Schöpfwerke am Nil',indien:'Stufenbrunnen',afrika:'Wasserbecken',steppe:'Brunnen',anden:'Bewässerungskanäle'},
  kloster:{r_islam:'Medrese',r_hindu:'Ashram',r_tengri:'Schamanenstätte'},
  hospital:{r_islam:'Bimaristan'},
  kornspeicher:{anden:'Qollqa-Speicher',meso:'Maisspeicher'},
  wirtshaus:{nord:['Methalle','Krug','Wirtshaus','Gasthof','Gasthaus'],orient:['Herberge','Funduq','Funduq','Kaffeehaus','Kaffeehaus'],indien:['Rasthaus','Dharamshala','Dharamshala','Sarai','Sarai'],
    steppe:'Gästejurte',afrika:['Bierhaus','Bierhaus','Herberge','Herberge','Gasthaus'],meso:'Pulque-Schenke',anden:'Chicha-Haus'},
  festplatz:{nord:['Thingplatz','Dorfanger','Dorfanger','Festwiese','Festwiese'],orient:'Maidan',indien:'Mela-Platz',afrika:'Dorfplatz',steppe:'Naadam-Platz',amerika:'Tanzplatz'},
  strasse:{steppe:['Wegstation','Wegstation','Jam-Station','Poststation','Poststation'],anden:'Tambo',indien:['Rasthaus','Rasthaus','Sarai','Sarai','Poststation'],meso:'Wegstation'},
  kontor:{orient:['Handelskontor','Funduq','Funduq','Handelskontor','Handelskontor'],nord:['Handelskontor','Handelskontor','Hansekontor','Hansekontor','Handelskontor']},
  stud:{anden:'Lamazucht',meso:'Hundezucht',steppe:'Pferdeweiden'}};
// Kontext: Liste der zu prüfenden Schlüssel (spezifisch zuerst)
BNAMES_CUL.kloster.r_tewahedo=['Kloster','Debre','Debre','Gedam','Gedam'];BNAMES_CUL.giesserei={p_osmanen:'Tophane',p_osman:'Tophane'};
BNAMES_CUL.wirtshaus.r_tewahedo=['Tella-Haus','Tella-Haus','Tedsch-Haus','Buna-Haus','Buna-Haus'];
BNAMES_CUL.festplatz.r_tewahedo='Meskel-Platz';
Object.assign(BNAMES_CUL.temple,{r_buddh:['Stupa','Klostertempel','Pagode','Pagode','Pagode'],r_konfuz:['Ahnentempel','Ahnentempel','Konfuziustempel','Konfuziustempel','Konfuziustempel'],r_shinto:'Schrein'});
Object.assign(BNAMES_CUL.kloster,{r_buddh:['Vihara','Kloster','Kloster','Kloster','Kloster'],r_konfuz:['Lehrhalle','Lehrhalle','Shuyuan-Akademie','Shuyuan-Akademie','Shuyuan-Akademie'],r_shinto:'Schreinkloster'});
Object.assign(BNAMES_CUL.farm,{ostasien:['Hirsefelder','Reisfelder','Reisfelder','Reisterrassen','Reisterrassen'],japan:['Reisfelder','Reisfelder','Shōen-Gut','Reisfelder','Reisfelder'],suedost:'Nassreisfelder'});
Object.assign(BNAMES_CUL.market,{ostasien:['Markt','Markt','Marktviertel','Marktviertel','Marktviertel'],japan:['Markt','Markt','Rakuichi-Markt','Rakuichi-Markt','Kaufmannsviertel'],suedost:['Markt','Hafenmarkt','Hafenmarkt','Basar','Basar']});
Object.assign(BNAMES_CUL.walls,{ostasien:['Stampflehmmauer','Stadtmauer','Stadtmauer','Ziegelmauer','Festungsmauer'],japan:['Palisade','Erdwall','Bergburg','Burg mit Steinsockel','Burg mit Steinsockel'],suedost:['Palisade','Erdwall','Stadtmauer','Stadtmauer','Festungsmauer']});
Object.assign(BNAMES_CUL.grenzwall,{ostasien:['Grenzwall','Große Mauer','Grenzfestungen','Große Mauer','Festungslinie'],japan:['Palisaden','Mizuki-Wall','Grenzburgen','Grenzburgen','Festungslinie'],suedost:['Palisaden','Erdwälle','Grenzfesten','Grenzfestungen','Grenzforts']});
Object.assign(BNAMES_CUL.barracks,{ostasien:['Heerlager','Garnison','Garnison','Garnison','Bannerlager'],japan:['Heerlager','Heerlager','Kriegerhaus','Burgstadt','Burgstadt'],suedost:['Heerlager','Heerlager','Heerlager','Zeughaus','Kaserne']});
Object.assign(BNAMES_CUL.wirtshaus,{ostasien:['Herberge','Herberge','Teehaus','Teehaus','Teehaus'],japan:['Herberge','Herberge','Herberge','Ryokan','Ryokan'],suedost:'Rasthaus'});
Object.assign(BNAMES_CUL.festplatz,{ostasien:'Laternenplatz',japan:'Matsuri-Platz',suedost:'Tempelfestplatz'});
Object.assign(BNAMES_CUL.strasse,{ostasien:['Poststation','Poststation','Yi-Station','Yi-Station','Poststation'],japan:['Wegstation','Wegstation','Umaya','Shukuba','Shukuba'],suedost:'Rasthaus'});
Object.assign(BNAMES_CUL.aquaedukt,{ostasien:'Kanäle',japan:'Bewässerungsteiche',suedost:'Barays'});
Object.assign(BNAMES_CUL.library,{ostasien:['Archiv','Archiv','Akademie','Hanlin-Akademie','Bibliothek'],japan:['Archiv','Archiv','Bunko','Bunko','Bunko'],suedost:'Palmblatt-Archiv'});
Object.assign(BNAMES_CUL.theater,{ostasien:['Musikhalle','Musikhalle','Zaju-Bühne','Opernbühne','Opernbühne'],japan:['Kagura-Bühne','Kagura-Bühne','Noh-Bühne','Noh-Bühne','Kabuki-Theater'],suedost:'Tanzhalle'});
// Spätantike in lateinischen Städten: keine Dorfnamen (Krug, Dorfanger, Koppeln) für das, was in Rom weiter Stadt ist
for(const[k,v]of[['barracks',['Legionslager','Kastell','Burghof','Kaserne','Kaserne']],['wirtshaus',['Taberne','Taberne','Wirtshaus','Gasthof','Gasthaus']],['festplatz',['Festplatz','Rennbahn','Dorfanger','Festwiese','Festwiese']],['stall',['Stallungen','Stallungen','Marstall','Reitschule','Reiterkaserne']],
  ['strasse',['Straßenstation','Poststation','Herberge','Poststation','Chaussee']],['library',['Bibliothek','Bibliothek','Universität','Akademie','Hochschule']]]){const N=BNAMES_CUL[k]=BNAMES_CUL[k]||{},B=BNAMES[k];N.lat=v.map((n,i)=>i===1||!B?n:B[i]);}
// Reichsstadt: Zunfthaus der Geschichte Nürnberg heißt Rathaus der Reichsstadt (über den Kontext des Volkes)
try{if(BNAMES_CUL.zunfthaus)BNAMES_CUL.zunfthaus.p_nuernberg_rs='Rathaus der Reichsstadt';else BNAMES_CUL.zunfthaus={p_nuernberg_rs:'Rathaus der Reichsstadt'};}catch(e){}
function bCtx(cul,lat,rel){const k=[];const UNI=['christ','ortho','evang','islam','tewahedo','hindu','buddh'];if(rel&&!UNI.includes(rel)&&typeof CUL_REL0!=='undefined'&&CUL_REL0[cul])rel=CUL_REL0[cul];if(rel&&rel!=='natur')k.push('r_'+rel);if(cul==='latein')k.push('lat');if(cul==='persisch'||cul==='aegyptisch')k.push(cul);const g=CUL_GRP[cul];
  if(g==='amerika'){k.push(lat>28?'nordam':lat>8?'meso':'anden','amerika');}else if(g)k.push(g);if(rel==='natur')k.push('r_natur');return k;}
let BCX_T=-1,BCX_V=null;
function bCtxPlayer(){if(typeof S==='undefined'||!S||S.player==null)return[];if(BCX_T===S.turn&&BCX_V&&BCX_V.f===S.player)return BCX_V.k;let k=[];try{const c=capitalOf(S.player);k=bCtx(facCul(S.player),c!=null?PROV_DEF[c].lat:45,c!=null?S.prov[c].rel:null);const pp=facPid(S.player);if(pp)k=['p_'+pp,...k];}catch(e){}BCX_T=S.turn;BCX_V={f:S.player,k};return k;}
function bCtxProv(P){try{const i=S.prov.indexOf(P);return bCtx(P.cul||facCul(P.owner),i>=0?PROV_DEF[i].lat:45,P.rel);}catch(e){return bCtxPlayer();}}
function bNameCul(k,e,keys){const N=BNAMES_CUL[k];if(!N)return null;for(const q of keys){const v=N[q];if(v!=null)return Array.isArray(v)?v[clamp(e==null?ep():e,0,4)]:v;}return null;}
function bNameP(P,k){const e=bOld(P,k)?P.bep[k]:null;return bNameCul(k,e,bCtxProv(P))||bName0(k,e);}
function bName(k,e){return bNameCul(k,e,bCtxPlayer())||bName0(k,e);}
function bName0(k,e){const N=BNAMES[k];return N?N[clamp(e==null?ep():e,0,4)]:BUILDINGS[k].name;}
// Linien mit Epochennamen veralten beim Epochenwechsel: Wirkung -30 %, Umbau zum halben Preis
function bOld(P,k){return!!(BNAMES[k]&&(P.b[k]||0)>0&&P.bep&&P.bep[k]!=null&&P.bep[k]<ep());}
function bLv(P,k){return(P.b[k]||0)*(bOld(P,k)?0.7:1);}
function modernCost(f,pi,k){const P=S.prov[pi];return Math.round(buildCost(f,k,Math.max(0,(P.b[k]||1)-1))*0.5*(1-Math.min(0.9,(P.dif&&P.dif[k])||0)));}
// Wissen breitet sich aus: ein modernes Vorbild in einer eigenen Nachbarprovinz (oder in der Hauptstadt) zieht veraltete Gebäude von selbst nach
function modSrc(pi,k){const o=S.prov[pi].owner;let best=null,bv=0;for(const n of ADJ[pi]){const Q=S.prov[n];if(Q.owner!==o||!(Q.b[k]>0)||bOld(Q,k))continue;const v=0.22+0.08*Math.max(roadLv(pi),roadLv(n));if(v>bv){bv=v;best=n;}}
  if(best==null){const c=capitalOf(o);if(c!=null&&c!==pi&&S.prov[c].b[k]>0&&!bOld(S.prov[c],k)){best=c;bv=0.08;}}return best==null?null:{pi:best,rate:bv};}
function modTxt(P,pi,k){const p=Math.round(((P.dif&&P.dif[k])||0)*100),sr=modSrc(pi,k);return sr?`Wandel ${p} % · Vorbild: ${esc(PROV_DEF[sr.pi].name)}, etwa ${Math.max(1,Math.ceil((1-p/100)/sr.rate))} Runden. Umbau jetzt kostet ${100-Math.min(90,p)} %.`:`Wandel ${p} % · Kein modernes Vorbild in der Nachbarschaft. Ein moderner Bau nebenan oder in der Hauptstadt steckt an.`;}
function diffRound(){const done={};S.prov.forEach((P,pi)=>{const f=P.owner;if(f==='frei'||f==='horde'||!isAct(pi))return;for(const k in BNAMES){if(!bOld(P,k)||P.build&&P.build.k===k)continue;const sr=modSrc(pi,k);if(!sr)continue;
  P.dif=P.dif||{};P.dif[k]=(P.dif[k]||0)+sr.rate*(1+techBonus(f,'rp')*0.5+techBonus(f,'diff'));if(P.dif[k]>=1){P.bep[k]=ep();delete P.dif[k];if(f===S.player)(done[k]=done[k]||[]).push(pi);}}});
  for(const k in done){const L=done[k];addLog(`Neue Bauweise: ${L.length===1?bNameP(S.prov[L[0]],k)+' in '+PROV_DEF[L[0]].name+' ist':L.length+' Gebäude ('+bName(k)+') sind'} nach dem Vorbild der Nachbarn modernisiert.`,true,'good');}}
function canModernize(f,pi,k){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(!bOld(P,k))return{ok:false,why:'Nicht veraltet'};if(P.build||P.rb)return{ok:false,why:'Es wird bereits gebaut'};
  const c=modernCost(f,pi,k);if(S.fac[f].gold<c)return{ok:false,why:'Zu wenig Gold',cost:c};return{ok:true,cost:c};}
function startModernize(f,pi,k){const c=canModernize(f,pi,k);if(!c.ok)return false;S.fac[f].gold-=c.cost;S.prov[pi].build={k,t:1,cost:c.cost,goods:{},turn:S.turn,mod:true};return true;}
const BETRIEBE={
  fishery:{name:'Fischerei',kind:'b',g:'fisch',fx:['+1,6 Fisch','+3,2 Fisch','+4,8 Fisch'],cost:[50,110,200],turns:[1,2,3],need:F=>F.coast,why:'Braucht Küste'},
  lumber:{name:'Holzfäller',kind:'b',g:'holz',fx:['+2 Holz','+4 Holz','+6 Holz'],cost:[40,90,170],turns:[1,2,3],need:F=>F.forest>0,why:'Braucht Wald'},
  quarry:{name:'Steinbruch',kind:'b',g:'stein',fx:['+2 Stein','+4 Stein','+6 Stein'],cost:[50,110,200],turns:[1,2,3],need:F=>F.stone>0||F.dep.includes('marmor'),why:'Braucht Gebirge oder Marmor'},
  mine:{name:'Mine',kind:'b',g:'erz',fx:['+2 Erz oder Salz bzw. +1 Edelmetall je Lagerstätte','+4 Erz oder Salz bzw. +2 Edelmetall je Lagerstätte','+6 Erz oder Salz bzw. +3 Edelmetall je Lagerstätte'],cost:[80,160,280],turns:[2,3,4],need:F=>F.dep.some(d=>d!=='marmor'&&!GOODS[DEPOSITS[d].g].fern),why:'Braucht eine Erz-, Salz-, Gold- oder Silberlagerstätte'},
  sheep:{name:'Schäferei',kind:'b',g:'wolle',fx:['+2 Wolle','+4 Wolle','+6 Wolle'],cost:[40,90,170],turns:[1,2,3],need:F=>F.pasture>0,why:'Braucht Weideland'},
  stud:{name:'Gestüt',kind:'b',g:'pferde',fx:['+1 Pferde','+2 Pferde','+3 Pferde'],cost:[70,150,260],turns:[2,3,4],need:F=>F.pasture>=2,why:'Braucht gutes Weideland'},
  vineyard:{name:'Weingut',kind:'b',g:'wein',fx:['+2 Wein und Öl','+4 Wein und Öl','+6 Wein und Öl'],cost:[50,110,200],turns:[2,3,3],need:F=>F.vine>0,why:'Braucht mildes Klima'},
  mill:{name:'Mühle',kind:'b',g:'brot',fx:['3 Getreide → 3 Brot','6 Getreide → 6 Brot','9 Getreide → 9 Brot'],cost:[60,130,230],turns:[1,2,3],need:()=>true},
  weaver:{name:'Weberei',kind:'b',g:'tuch',fx:['2 Wolle → 2 Tuch','4 Wolle → 4 Tuch','6 Wolle → 6 Tuch'],cost:[60,130,230],turns:[2,2,3],need:()=>true},
  smelter:{name:'Schmelze',kind:'b',g:'metall',fx:['2 Erz + 1 Holz → 2 Metall','4 Erz + 2 Holz → 4 Metall','6 Erz + 3 Holz → 6 Metall'],cost:[80,160,280],turns:[2,3,3],need:()=>true},
  scriptorium:{name:'Schreibstube',kind:'b',g:'schreib',fx:['1 Wolle → 1 Schreibstoff','2 Wolle → 2 Schreibstoff','3 Wolle → 3 Schreibstoff'],cost:[70,150,260],turns:[2,3,3],need:()=>true},
  smith:{name:'Waffenschmiede',kind:'b',g:'waffen',fx:['2 Metall + 1 Holz → 2 Waffen und Rüstungen','4 Metall + 2 Holz → 4 Waffen und Rüstungen','6 Metall + 3 Holz → 6 Waffen und Rüstungen'],cost:[80,160,280],turns:[2,3,3],need:()=>true},
  werkschmied:{name:'Werkzeugschmiede',kind:'b',g:'werkzeug',fx:['1 Metall + 1 Holz → 2 Werkzeug','2 Metall + 2 Holz → 4 Werkzeug','3 Metall + 3 Holz → 6 Werkzeug'],cost:[70,150,260],turns:[2,2,3],need:()=>true},
  brauerei:{name:'Brauerei',kind:'b',g:'bier',fx:['2 Getreide → 2 Bier (nur Überschuss)','4 Getreide → 4 Bier (nur Überschuss)','6 Getreide → 6 Bier (nur Überschuss)'],cost:[60,130,230],turns:[1,2,3],need:()=>true},
  toepferei:{name:'Töpferei',kind:'b',g:'keramik',fx:['1 Holz → 2 Geschirr','2 Holz → 4 Geschirr','3 Holz → 6 Geschirr'],cost:[50,110,200],turns:[1,2,3],need:F=>F.river||F.coast||F.fert>=3,why:'Braucht Ton an Fluss, Küste oder fruchtbarem Boden'},
  tischlerei:{name:'Tischlerei',kind:'b',g:'moebel',fx:['2 Holz → 1 Möbel','4 Holz → 2 Möbel','6 Holz → 3 Möbel'],cost:[70,150,260],turns:[2,2,3],need:()=>true},
  goldschmied:{name:'Goldschmied',kind:'b',g:'schmuck',fx:['1 Edelmetall → 2 Schmuck','2 Edelmetall → 4 Schmuck','3 Edelmetall → 6 Schmuck'],cost:[90,180,300],turns:[2,3,3],need:()=>true},
  plantage:{name:'Zuckerplantage',kind:'b',g:'zucker',ep:3,fx:['+2 Zucker','+4 Zucker','+6 Zucker'],cost:[90,180,300],turns:[2,3,3],need:F=>F.trop&&ep()>=3,why:'Braucht Tropen'},
  gewuerzgarten:{name:'Gewürzgarten',kind:'b',g:'gewuerz',ep:3,fx:['+1,5 Gewürze','+3 Gewürze','+4,5 Gewürze'],cost:[100,200,320],turns:[2,3,3],need:F=>F.spice&&ep()>=3,why:'Braucht Gewürzland'},
  imkerei:{name:'Imkerei',kind:'b',g:'honig',ep:1,fx:['+2 Honig','+4 Honig','+6 Honig'],cost:[40,90,170],turns:[1,2,3],need:F=>F.forest>0||F.pasture>0,why:'Braucht Wald oder Weide'},
  metsiederei:{name:'Metsiederei',kind:'b',g:'met',ep:1,fx:['2 Honig → 2 Met','4 Honig → 4 Met','6 Honig → 6 Met'],cost:[60,130,230],turns:[1,2,3],need:()=>true},
  glashuette:{name:'Glashütte',kind:'b',g:'glas',ep:1,fx:['1 Holz + 1 Stein → 1 Glas','2 Holz + 2 Stein → 2 Glas','3 Holz + 3 Stein → 3 Glas'],cost:[90,180,300],turns:[2,3,3],need:F=>F.coast||F.river,why:'Braucht Sand an Küste oder Fluss'},
  ziegelei:{name:'Ziegelei',kind:'b',g:'ziegel',ep:2,fx:['2 Holz → 3 Ziegel','4 Holz → 6 Ziegel','6 Holz → 9 Ziegel'],cost:[60,130,230],turns:[1,2,3],need:F=>F.river||F.coast||F.fert>=3,why:'Braucht Lehm an Fluss, Küste oder fruchtbarem Boden'},
  papiermuehle:{name:'Papiermühle',kind:'b',g:'papier',ep:3,fx:['2 Holz → 2 Papier','4 Holz → 4 Papier','6 Holz → 6 Papier'],cost:[80,160,280],turns:[2,2,3],need:F=>F.river,why:'Braucht einen Fluss'},
  kaffeeplantage:{name:'Kaffeeplantage',kind:'b',g:'kaffee',ep:3,fx:['+1,5 Kaffee','+3 Kaffee','+4,5 Kaffee'],cost:[100,200,320],turns:[2,3,3],need:F=>F.trop&&ep()>=3,why:'Braucht Tropen'},
  tabakplantage:{name:'Tabakplantage',kind:'b',g:'tabak',ep:3,fx:['+2 Tabak','+4 Tabak','+6 Tabak'],cost:[90,180,300],turns:[2,3,3],need:F=>(F.trop||F.vine>=2)&&ep()>=3,why:'Braucht warmes Klima'},
  zeche:{name:'Kohlenzeche',kind:'b',g:'kohle',ep:4,fx:['+2 Kohle','+4 Kohle','+6 Kohle'],cost:[90,180,300],turns:[2,3,3],need:F=>F.stone>0||F.dep.includes('eisen'),why:'Braucht Gebirge oder Erz'},
  hochofen:{name:'Hochofen',kind:'b',g:'eisen',ep:4,fx:['2 Erz + 1 Kohle → 3 Eisen','4 Erz + 2 Kohle → 6 Eisen','6 Erz + 3 Kohle → 9 Eisen'],cost:[120,240,380],turns:[2,3,4],need:()=>true},
  porzellanm:{name:'Porzellanmanufaktur',kind:'b',g:'porzellan',ep:4,fx:['1 Stein + 1 Kohle → 2 Porzellan','2 Stein + 2 Kohle → 4 Porzellan','3 Stein + 3 Kohle → 6 Porzellan'],cost:[130,260,400],turns:[2,3,4],need:()=>true},
  salpeterei:{name:'Salpetersiederei',kind:'b',g:'salpeter',ep:1,fx:['+1,5 Salpeter','+3 Salpeter','+4,5 Salpeter'],cost:[60,130,230],turns:[1,2,3],need:F=>F.pasture>0||F.fert>=3,need2:pi=>ep()>=2||facCul(S.prov[pi].owner)==='chinesisch',why:'Braucht Weide oder fruchtbares Land (Stallmist); ab dem Hochmittelalter, in China früher'},
  pulvermuehle:{name:'Pulvermühle',kind:'b',g:'pulver',ep:1,fx:['1 Salpeter + 1 Holz → 2 Pulver','2 Salpeter + 2 Holz → 4 Pulver','3 Salpeter + 3 Holz → 6 Pulver'],cost:[80,160,280],turns:[2,3,3],need:F=>F.river||F.forest>0,need2:pi=>(ep()>=2||facCul(S.prov[pi].owner)==='chinesisch')&&!indNoGun(S.prov[pi].owner)&&facCul(S.prov[pi].owner)!=='indigen',why:'Braucht Fluss oder Wald (Wasserkraft, Holzkohle); ab dem Hochmittelalter, in China früher'},
  giesserei:{name:'Geschützgießerei',kind:'b',g:'geschuetz',ep:2,fx:['2 Metall + 1 Holz → 1 Geschütz','4 Metall + 2 Holz → 2 Geschütze','6 Metall + 3 Holz → 3 Geschütze'],cost:[120,240,380],turns:[2,3,4],need:()=>true,need2:pi=>facCul(S.prov[pi].owner)!=='indigen'||ep()>=4,why:'In der Neuen Welt erst in der Napoleonischen Zeit'},
  pelzposten:{name:'Pelzhandelsposten',kind:'b',g:'pelz',ep:3,fx:['+2 Pelze','+4 Pelze','+6 Pelze'],cost:[70,150,260],turns:[1,2,3],need:F=>F.fur&&ep()>=3,why:'Braucht nördliche Wälder'},
};
const EKEYS=Object.keys(BETRIEBE);Object.assign(BUILDINGS,BETRIEBE);
const BRANCHES=['Militär','Wirtschaft','Kultur'];
const TECHS=[
  {id:'drill',br:0,name:'Exerzieren',cost:14,desc:'Alle Einheiten +10 % Angriff.'},
  {id:'iron',br:0,name:'Eisenwaffen',cost:22,req:'drill',desc:'Alle Einheiten +10 % Verteidigung. Öffnet Kaserne III.'},
  {id:'horses',br:0,name:'Pferdezucht',cost:28,req:'iron',desc:'Reiterei 20 % günstiger und 10 % schneller.'},
  {id:'siege',br:0,name:'Belagerungskunst',cost:36,req:'horses',desc:'Gegnerische Garnisonen zählen 25 % weniger.'},
  {id:'coinage',br:1,name:'Münzprägung',cost:12,desc:'Steuern +10 %.'},
  {id:'irrigation',br:1,name:'Bewässerung',cost:20,req:'coinage',desc:'Mehr Wachstum und Bevölkerung. Schaltet Gutshof III frei.'},
  {id:'trade',br:1,name:'Handelsrouten',cost:28,req:'irrigation',desc:'+3 Gold je Ort mit Markt. Schaltet Markt III frei.'},
  {id:'roads',br:1,name:'Straßenbau',cost:36,req:'trade',desc:'Halbiert die Marschkosten im eigenen Land.'},
  {id:'writing',br:2,name:'Schrift',cost:12,desc:'Forschung +20 %. Schaltet Tempel III frei.'},
  {id:'law',br:2,name:'Gesetzgebung',cost:20,req:'writing',desc:'Ordnung +2 in allen Orten.'},
  {id:'architecture',br:2,name:'Baukunst',cost:28,req:'law',desc:'Gebäude 25 % günstiger. Schaltet Mauern III frei.'},
  {id:'citizenship',br:2,name:'Bürgerrecht',cost:36,req:'architecture',desc:'Unruhe nach Eroberungen halbiert und schneller abgebaut.'},
  {id:'bauhuette',br:2,name:'Bauhütte',cost:34,req:'architecture',xc:1,desc:'Die Hauptstadt kann zwei Bauprojekte gleichzeitig errichten. Zählt nicht für den Epochenwechsel.'},
];
TECHS.forEach(t=>{if(t.ep==null)t.ep=0;});TECHS.push(...TECHS_LATER);
TECHS.push({id:'dombau',ep:2,br:2,name:'Dombauhütten',cost:56,req:'bauhuette',xc:1,fx:{},desc:'Großstädte und Metropolen können zwei Bauprojekte gleichzeitig errichten. Braucht die Bauhütte. Zählt nicht für den Epochenwechsel.'});
// Spezialeinheiten (Militär) und Doktrinen (je Zweig ein Paar, nur eine wählbar)
TECHS.push(...(()=>{const o=[],U=(ep,id,req,cost,v)=>o.push({id,ep,br:0,name:VARIANTS[v].n,cost,req,unit:v,desc:`Neue Einheit: ${VARIANTS[v].n}. ${VARIANTS[v].d}`,fx:{}});
  o.push({id:'bogenbau',ep:0,br:0,name:'Kompositbogen',cost:18,req:'drill',desc:'Neue Einheit: Kompositbogenschützen. Schützen können umgeschult werden.',fx:{},unit:'bogen'});U(0,'legion','iron',26,'legion');U(0,'elefanten','horses',32,'elef');U(0,'torsion','siege',40,'torsion');
  U(1,'huskarle','schildwall',30,'husk');U(1,'kataphrakten','steigbuegel',42,'kata');
  U(2,'ritterorden','lehnswesen',44,'ritter');U(2,'langbogen','armbrust',54,'lang');U(2,'bombarden','burgen',64,'bombarde');
  U(3,'kuerassiere','pulver',52,'kuerass');U(3,'grenadiere','pikemuskete',70,'grenad');
  U(4,'garde','divisionen',70,'garde');U(4,'jaeger','levee',58,'jaeger');U(4,'haubitzen','feldartillerie',84,'haubitze');
  const D=[[0,36,[['siege','d0a','Angriffsgeist','Angriff +8 %.',{atk:0.08}],['siege','d0b','Lagerdisziplin','Verteidigung +10 %, Garnisonen +20 %.',{def:0.1,gar:0.2}]],[['roads','d0c','Seehandel','+4 Gold je Handelspartner, Steuern +4 %.',{trade:4,tax:0.04}],['roads','d0d','Kornkammern','Wachstum +0,5 %, Steuern +3 %.',{grow:0.005,tax:0.03}]],[['citizenship','d0e','Toleranz','Ordnung +1, Eroberungsunruhe klingt schneller ab.',{order:1,unrest:0.3}],['citizenship','d0f','Akademien','Forschung +20 %.',{rp:0.2}]]],
    [1,46,[['kastelle','d1a','Comitatenses','Angriff +10 %.',{atk:0.1}],['kastelle','d1b','Limes','Verteidigung +12 %, Garnisonen +25 %.',{def:0.12,gar:0.25}]],[['muenzreform','d1c','Fernhändler','+5 Gold je Handelspartner, Steuern +5 %.',{trade:5,tax:0.05}],['muenzreform','d1d','Grundherrschaft','Wachstum +0,5 %, Sold −5 %.',{grow:0.005,upk:-0.05}]],[['gewoelbe','d1e','Kirchenfrieden','Ordnung +1,5.',{order:1.5}],['gewoelbe','d1f','Klosterschulen','Forschung +25 %.',{rp:0.25}]]],
    [2,60,[['burgen','d2a','Kreuzzugseifer','Angriff +12 %.',{atk:0.12}],['burgen','d2b','Burgenland','Verteidigung +12 %, Garnisonen +30 %.',{def:0.12,gar:0.3}]],[['messen','d2c','Hanse','+6 Gold je Handelspartner, Steuern +5 %.',{trade:6,tax:0.05}],['messen','d2d','Rodung','Wachstum +0,6 %, Steuern +3 %.',{grow:0.006,tax:0.03}]],[['gotik','d2e','Gottesfrieden','Ordnung +1,5, Unruhe klingt schneller ab.',{order:1.5,unrest:0.3}],['gotik','d2f','Scholastik','Forschung +30 %.',{rp:0.3}]]],
    [3,76,[['stehendesheer','d3a','Linientaktik','Angriff +12 %.',{atk:0.12}],['stehendesheer','d3b','Festungsgürtel','Verteidigung +15 %, Garnisonen +30 %.',{def:0.15,gar:0.3}]],[['agrarreform','d3c','Handelskompanien','+8 Gold je Handelspartner, Steuern +5 %.',{trade:8,tax:0.05}],['agrarreform','d3d','Kameralismus','Steuern +10 %.',{tax:0.1}]],[['barock','d3e','Religionsfrieden','Ordnung +2.',{order:2}],['barock','d3f','Akademie der Wissenschaften','Forschung +30 %.',{rp:0.3}]]],
    [4,92,[['festungsguertel','d4a','Bewegungskrieg','Angriff +15 %.',{atk:0.15}],['festungsguertel','d4b','Landwehr','Verteidigung +15 %, Sold −10 %.',{def:0.15,upk:-0.1}]],[['fruchtwechsel','d4c','Freihandel','+10 Gold je Handelspartner, Steuern +5 %.',{trade:10,tax:0.05}],['fruchtwechsel','d4d','Schutzzölle','Steuern +12 %.',{tax:0.12}]],[['klassizismus','d4e','Bürgerrechte','Ordnung +2, Unruhe klingt schneller ab.',{order:2,unrest:0.4}],['klassizismus','d4f','Polytechnik','Forschung +35 %.',{rp:0.35}]]]];
  const SPX={a:[{storm:1},'Sturm eine Runde früher möglich.'],b:[{levy:1},'Aufgebot: bedrohte Garnisonen wachsen +2 schneller.'],c:[{sale:0.1},'Verkauf +10 % des Marktpreises.'],d:[{food:0.08},'Getreide +8 %.'],e:[{diff:0.5},'Neue Bauweisen verbreiten sich 50 % schneller.'],f:[{eur:0.2},'Geistesblitze sparen 60 % statt 40 %.']};
  for(const[e,cost,...brs]of D)brs.forEach((pair,bi)=>{const[a,b]=pair;for(const[x,y]of[[a,b],[b,a]]){const sp=SPX[x[1].slice(-1)];o.push({id:x[1],ep:e,br:bi,name:x[2],cost,req:x[0],desc:`Doktrin: ${x[3]}${sp?' '+sp[1]:''}`,fx:Object.assign({},x[4],sp?sp[0]:{}),ex:y[1],doc:true});}});
  return o;})());
// Wahlknoten (je Epoche 2): zwei Techniken mitten in einer Kette, eine wählbar; die andere bleibt bis zur nächsten Epoche gesperrt (wahl). Das nächste Kettenglied braucht eine der beiden (reqAny).
// Zeitalterwende (je Epoche 0–3, br 3): braucht EPOCH_TECHS Techniken der Epoche, je Bereich mindestens 2 (need); erst damit kann man das nächste Zeitalter ausrufen.
TECHS.push(...(()=>{const o=[];
  const W=[[0,0,24,'iron','horses',['manipel','Manipeltaktik','Die Legion kämpft in drei beweglichen Treffen statt in einer starren Front. Angriff +6 %.',{atk:0.06},'mil'],['lagerbau','Marschlager','Jedes Heer schanzt am Abend ein befestigtes Lager. Verteidigung +5 %, Garnisonen +10 %.',{def:0.05,gar:0.1},'fest']],
    [0,1,24,'irrigation','trade',['latifundien','Latifundien','Große Landgüter erzeugen Wein, Öl und Getreide für den Markt. Steuern +6 %.',{tax:0.06},'geld'],['veteranen','Veteranenkolonien','Ausgediente Soldaten erhalten Land in den Provinzen. Wachstum +0,3 %, Ordnung +0,5.',{grow:0.003,order:0.5},'land']],
    [1,0,32,'kettenhemd','steigbuegel',['foederaten','Foederaten','Verbündete Stämme kämpfen gegen Land und Jahrgeld. Sold −8 %.',{upk:-0.08},'mil'],['limitanei','Limitanei','Bauernsoldaten bewachen die Grenzen und ihre Festungen. Garnisonen +20 %.',{gar:0.2},'fest']],
    [1,2,32,'kodex','skriptorium',['klosterregel','Klosterregel','Benedikt von Nursia schreibt um 529 seine Regel: beten, arbeiten, lesen. Forschung +8 %.',{rp:0.08},'wiss'],['reichskirche','Reichskirche','Bischöfe werden zu Stützen der Krone und verwalten Land für sie. Ordnung +1.',{order:1},'glaube']],
    [2,0,45,'plattenpanzer','armbrust',['turnier','Turnierwesen','Ritter üben im Turnier den geschlossenen Lanzenangriff. Angriff +6 %.',{atk:0.06},'mil'],['soeldner','Söldnerverträge','Kompanien kämpfen gegen festen Sold, statt dass Vasallen aufgeboten werden. Sold −8 %.',{upk:-0.08},'mil']],
    [2,1,45,'zuenfte','staedtebuende',['wechselbrief','Wechselbriefe','Kaufleute zahlen mit Papier statt mit Münzen, Geld reist sicher über weite Strecken. +3 Gold je Handelspartner, Steuern +3 %.',{trade:3,tax:0.03},'see'],['stadtrecht','Stadtrecht','Städte erhalten eigene Rechte, Märkte und Räte. Steuern +5 %, Ordnung +0,5.',{tax:0.05,order:0.5},'staat']],
    [3,0,58,'bastionen','pikemuskete',['oranisch','Oranische Heeresreform','Moritz von Oranien lässt um 1590 nach Vorschrift exerzieren und in Gliedern feuern. Angriff +8 %.',{atk:0.08},'mil'],['magazin','Magazinsystem','Heere werden aus festen Vorratslagern versorgt, statt das Land auszuplündern. Sold −6 %, Verteidigung +4 %.',{upk:-0.06,def:0.04},'mil']],
    [3,2,58,'konfession','absolutismus',['hofkultur','Hofkultur','Der Adel lebt am Hof des Fürsten statt auf seinen Burgen. Ordnung +1.',{order:1},'staat'],['sozietaet','Gelehrte Gesellschaften','Akademien wie die Royal Society (1660) prüfen Erkenntnisse durch Versuche. Forschung +10 %.',{rp:0.1},'wiss']]];
  for(const[e,br,cost,req,gate,a,b]of W){for(const[x,y]of[[a,b],[b,a]])o.push({id:x[0],ep:e,br,name:x[1],cost,req,fx:x[3],cat:x[4],desc:`Wahl: ${x[2]}`,ex:y[0],wahl:true,gate});}
  const Z=[[0,44,'wende0','Reichsreform','Verwaltung, Heer und Steuern werden neu geordnet, damit das Reich an allen Grenzen zugleich bestehen kann. Ordnung +0,5, Garnisonen +10 %.',{order:0.5,gar:0.1}],
    [1,52,'wende1','Erneuerung des Reiches','Nach Jahrhunderten der Wanderungen entstehen wieder große Reiche mit Kanzleien, Grafen und Gesetzen. Ordnung +0,5, Steuern +5 %.',{order:0.5,tax:0.05}],
    [2,72,'wende2','Renaissance','Gelehrte entdecken die Schriften der Antike neu, Künstler und Baumeister folgen ihnen. Forschung +10 %.',{rp:0.1}],
    [3,90,'wende3','Enzyklopädie','Gelehrte sammeln das Wissen ihrer Zeit in einem Werk, neue Ideen über Staat und Wirtschaft verbreiten sich. Forschung +8 %, Steuern +5 %.',{rp:0.08,tax:0.05}]];
  for(const[e,cost,id,name,d,fx]of Z)o.push({id,ep:e,br:3,name,cost,fx,cat:'staat',xc:1,wende:true,need:{per:2},desc:`Zeitalterwende: ${d} Erst damit kann das Zeitalter ${['der Völkerwanderung','des Mittelalters','der Frühen Neuzeit','des Napoleonischen Zeitalters'][e]} ausgerufen werden.`});
  return o;})());
TECHS.forEach(t=>{if(t.wahl&&t.gate){const g=TECHS.find(x=>x.id===t.gate);if(g)g.reqAny=[...new Set([...(g.reqAny||[]),t.id])];}});
// Spätere Epochen nutzen die Werte (fx) aller Technologien mit fx; Basis-Antike-Techs haben eigene Logik

// ---------- Forschung: Geistesblitze (Taten verbilligen Technologien) und historische Durchbrüche ----------
function stat(f,k,n){const F=S.fac[f];if(!F)return;try{blzEreignis(f,k);}catch(e){}F.st=F.st||{};F.st[k]=(F.st[k]||0)+(n||1);}
const stv=(f,k)=>(S.fac[f].st&&S.fac[f].st[k])||0;
const nB=(f,k,l)=>provsOf(f).filter(pi=>(k==='strasse'?roadLv(pi):(S.prov[pi].b[k]||0))>=(l||1)).length;
const nU=(f,r)=>S.armies.filter(a=>a.f===f).reduce((s,a)=>s+a.units.filter(u=>!r||u.r===r).length,0);
const nTP=f=>rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war').length;
const EUR={
 drill:['Zwei Schlachten gewonnen',f=>stv(f,'win'),2],iron:['Eine eigene Mine',f=>nB(f,'mine'),1],horses:['Ein Sieg mit Reiterei',f=>stv(f,'cavwin'),1],siege:['Eine Stadt durch Belagerung genommen',f=>stv(f,'siege'),1],
 coinage:['Gold oder Silber im Reich',f=>+provsOf(f).some(pi=>feat(pi).dep.some(d=>DEPOSITS[d].g==='edel')),1],irrigation:['Gutshof II an einem Fluss',f=>+provsOf(f).some(pi=>feat(pi).river&&S.prov[pi].b.farm>=2),1],
 trade:['Drei Märkte',f=>nB(f,'market'),3],roads:['Drei Straßenstationen',f=>nB(f,'strasse'),3],writing:['Eine Bibliothek',f=>nB(f,'library'),1],law:['Acht Orte',f=>provsOf(f).length,8],
 architecture:['Drei Tempel',f=>nB(f,'temple'),3],citizenship:['Fünf Eroberungen',f=>stv(f,'conq'),5],
 schildwall:['Zwei Angriffe abgewehrt',f=>stv(f,'defwin'),2],kettenhemd:['Zwei Waffenschmieden',f=>nB(f,'smith'),2],steigbuegel:['Zwei Siege mit Reiterei',f=>stv(f,'cavwin'),2],kastelle:['Mauern in drei Orten',f=>nB(f,'walls'),3],
 muehle:['Zwei Mühlen',f=>nB(f,'mill'),2],kloster:['Ein Kloster',f=>nB(f,'kloster'),1],fernhandel:['Zwei Handelspartner',f=>nTP(f),2],muenzreform:['1500 Gold im Schatz',f=>S.fac[f].gold,1500],
 mission:['Vier Tempel',f=>nB(f,'temple'),4],kodex:['Zehn Orte',f=>provsOf(f).length,10],skriptorium:['Eine Schreibstube',f=>nB(f,'scriptorium'),1],gewoelbe:['Mauern II',f=>nB(f,'walls',2),1],
 lehnswesen:['Zwölf Orte',f=>provsOf(f).length,12],plattenpanzer:['Drei Waffenschmieden',f=>nB(f,'smith'),3],armbrust:['Sechs Schützeneinheiten',f=>nU(f,'missile'),6],burgen:['Zwei Belagerungen gewonnen',f=>stv(f,'siege'),2],
 dreifelder:['Drei Gutshöfe III',f=>nB(f,'farm',3),3],zuenfte:['Ein Zunfthaus',f=>nB(f,'zunfthaus'),1],staedtebuende:['Drei Handelspartner',f=>nTP(f),3],messen:['Zwei Märkte III',f=>nB(f,'market',3),2],
 universitaet:['Zwei Bibliotheken II',f=>nB(f,'library',2),2],kathedralen:['Zwei Tempel III',f=>nB(f,'temple',3),2],lehnsrecht:['Zwei Statthalter',f=>Object.values(S.fac[f].gov||{}).filter(Boolean).length,2],gotik:['Eine Ziegelei',f=>nB(f,'ziegelei'),1],
 pulver:['Zwei Geschützeinheiten',f=>nU(f,'art'),2],bastionen:['Zwei Mauern III',f=>nB(f,'walls',3),2],pikemuskete:['Sechs Schlachten gewonnen',f=>stv(f,'win'),6],stehendesheer:['30 Einheiten unter Waffen',f=>nU(f),30],
 banken:['Eine Bank',f=>nB(f,'bank'),1],kolonialhandel:['Vier Häfen',f=>nB(f,'port'),4],merkantilismus:['Eine Manufaktur',f=>nB(f,'manufaktur'),1],agrarreform:['40 Bevölkerung',f=>provsOf(f).reduce((s,pi)=>s+S.prov[pi].pop,0),40],
 buchdruck:['Eine Druckerei',f=>nB(f,'druckerei'),1],konfession:['Acht Tempel',f=>nB(f,'temple'),8],absolutismus:['25 Orte',f=>provsOf(f).length,25],barock:['Drei Tempel III',f=>nB(f,'temple',3),3],
 levee:['40 Einheiten unter Waffen',f=>nU(f),40],divisionen:['15 Schlachten gewonnen',f=>stv(f,'win'),15],feldartillerie:['Vier Geschützeinheiten',f=>nU(f,'art'),4],festungsguertel:['Vier Mauern III',f=>nB(f,'walls',3),4],
 dampf:['Eine Kohlenzeche',f=>nB(f,'zeche'),1],fabriken:['Eine Fabrik',f=>nB(f,'fabrik'),1],kanaele:['Vier Straßenstationen III',f=>nB(f,'strasse',3),4],fruchtwechsel:['Sechs Gutshöfe III',f=>nB(f,'farm',3),6],
 aufklaerung:['Zwei Bibliotheken III',f=>nB(f,'library',3),2],codecivil:['30 Orte',f=>provsOf(f).length,30],nation:['20 Eroberungen',f=>stv(f,'conq'),20],klassizismus:['Zwei Hospitäler',f=>nB(f,'hospital'),2]};
function tCost(f,t){const F=S.fac[f];let m=1;try{m=techMult(f,t);}catch(e){}return Math.round(t.cost*(F&&F.eur&&F.eur[t.id]?0.6-techBonus(f,'eur'):1)*m);}
function eurDa(f,id){try{return EUR[id][1](f)>=EUR[id][2];}catch(e){return false;}}
function eurekaRound(f){if(blzAn()){blzRunde(f);return;}const F=S.fac[f];F.eur=F.eur||{};for(const id in EUR){if(F.eur[id]||hasTech(f,id))continue;const t=TECH_BY[id];if(!t||(t.ep||0)>ep())continue;
  if(eurDa(f,id)){F.eur[id]=S.turn;if(f===S.player)addLog(`Geistesblitz: ${EUR[id][0]}. ${t.name} kostet 40 % weniger Forschung.`,true,'good');}}}
// Historische Durchbrüche: wer eine Technik als erstes Reich erforscht, erhält einen bleibenden Vorteil
const BRK={
 writing:{y:'um 290 v. Chr.',n:'Bibliothek von Alexandria',d:'Gelehrte aus aller Welt sammeln das Wissen ihrer Zeit.',fx:{rp:0.1}},
 siege:{y:'212 v. Chr.',n:'Die Maschinen des Archimedes',d:'Die Verteidiger von Syrakus hielten Rom zwei Jahre lang stand.',fx:{gar:0.15}},
 roads:{y:'312 v. Chr.',n:'Via Appia',d:'Die Königin der Straßen verbindet das Reich.',fx:{trade:3,tax:0.03}},
 law:{y:'450 v. Chr.',n:'Zwölftafelgesetz',d:'Geschriebenes Recht für alle Bürger.',fx:{order:0.5}},
 steigbuegel:{y:'um 500',n:'Steigbügel aus der Steppe',d:'Reiter sitzen fest im Sattel und reiten mit eingelegter Lanze an.',fx:{atk:0.04}},
 muehle:{y:'537',n:'Die Schiffsmühlen auf dem Tiber',d:'Die Goten haben die Aquädukte Roms gekappt. Belisar lässt Mühlen auf Boote setzen, und der Fluss mahlt das Korn.',fx:{grow:0.002}},
 universitaet:{y:'1088',n:'Universität Bologna',d:'Die erste Universität des Abendlands.',fx:{rp:0.1}},
 staedtebuende:{y:'1358',n:'Die Hanse',d:'Ein Bund von Kaufleuten beherrscht Nord- und Ostsee.',fx:{trade:4}},
 pulver:{y:'1453',n:'Urbans Riesenkanone',d:'Vor Konstantinopel fallen die ältesten Mauern der Welt.',fx:{atk:0.05}},
 buchdruck:{y:'1454',n:'Gutenberg-Bibel',d:'Bücher werden billig, Wissen verbreitet sich rasend.',fx:{rp:0.12}},
 kolonialhandel:{y:'1492',n:'Neue Welt',d:'Eine Flotte erreicht unbekannte Küsten jenseits des Ozeans.',fx:{trade:5}},
 banken:{y:'1609',n:'Wisselbank von Amsterdam',d:'Die erste öffentliche Bank sichert Geld und Kredit.',fx:{tax:0.05}},
 dampf:{y:'1769',n:'Watts Dampfmaschine',d:'Die Kraft des Dampfes treibt Pumpen, Mühlen und Fabriken.',fx:{tax:0.06}},
 levee:{y:'1793',n:'Levée en masse',d:'Die ganze Nation wird zu den Waffen gerufen.',fx:{upk:-0.05}},
 codecivil:{y:'1804',n:'Code civil',d:'Ein Gesetzbuch, das halb Europa übernimmt.',fx:{order:1}},
 wende0:{y:'293',n:'Tetrarchie',d:'Diokletian teilt die Herrschaft unter vier Kaiser auf, damit jede Grenze ihren eigenen Herrscher hat.',fx:{gar:0.1}},
 wende1:{y:'800',n:'Kaiserkrönung in Rom',d:'Am Weihnachtstag krönt der Papst Karl den Großen. Im Westen gibt es wieder einen Kaiser.',fx:{order:0.5}},
 wende2:{y:'um 1460',n:'Platonische Akademie in Florenz',d:'Cosimo de’ Medici lässt Platons Schriften übersetzen. Florenz wird zum Treffpunkt der Gelehrten.',fx:{rp:0.05}},
 wende3:{y:'1751',n:'Encyclopédie',d:'Diderot und d’Alembert geben den ersten Band heraus, gegen den Widerstand von Kirche und Zensur.',fx:{rp:0.05}}};
function brkCheck(f,id){const B=BRK[id];if(!B)return;try{if(TREG_NW.has(techRegion(f))&&!nwContact(f)&&(TNAME_NWPRE[id]||NW_BLOCK.has(id)))return;}catch(e){}S.brk=S.brk||{};if(S.brk[id])return;{const prior=PLAYABLE.find(x=>x!==f&&S.fac[x]&&S.fac[x].tech&&S.fac[x].tech[id]);if(prior){S.brk[id]=prior;return;}}S.brk[id]=f;const F=S.fac[f];F.bfx=F.bfx||{};for(const k in B.fx)F.bfx[k]=(F.bfx[k]||0)+B.fx[k];
  const fx=Object.entries(B.fx).map(([k,v])=>({rp:'Forschung',gar:'Garnisonen',trade:'Gold je Handelspartner',tax:'Steuern',order:'Ordnung',atk:'Angriff',grow:'Wachstum',upk:'Sold'}[k]+' '+(k==='trade'||k==='order'?fmtNum(v):fmtNum(v*100)+' %'))).join(', ');
  if(f===S.player){try{chronAdd('brk',`Durchbruch: ${B.n} (${B.y})`);}catch(e){}addLog(S.scen?`Durchbruch (${B.y}): ${B.n}. ${B.d} Als erstes Reich erhältst du dauerhaft ${fx}.`:`Durchbruch: ${tName(f,TECH_BY[id])}. Als erstes Reich erhältst du dauerhaft ${fx}. In der Geschichte (${B.y}): ${B.n}. ${B.d}`,true,'good');try{setTimeout(()=>{if(!BATTLE)toast(`Durchbruch: ${B.n}`);},300);}catch(e){}}
  else if(knows(f))addLog(`${FACTIONS[f].name} gelingt als erstem Reich der Durchbruch „${S.scen?B.n:tName(f,TECH_BY[id])}“${S.scen?` (${B.y})`:''}.`,true,'info');}
// ---------- Forschung je Kulturkreis: Kategorien, Neigungen, eigenes Wissen, Wissensverbreitung ----------
const TCAT_N={mil:'Kriegswesen',kav:'Reiterei',fest:'Festung und Belagerung',pulv:'Schießpulver',see:'Seefahrt und Fernhandel',geld:'Geld und Gewerbe',land:'Landbau',wiss:'Schrift und Wissen',staat:'Recht und Staat',bau:'Bauwesen',glaube:'Glaube'};
const TREG_N={eu:'Europa',or:'Orient',af:'Afrika',in:'Indien',cn:'China',jp:'Japan',ko:'Korea',sea:'Südostasien',stp:'Steppe',meso:'Mesoamerika',and:'Anden',na:'Nordamerika'};
const TREG_NW=new Set(['meso','and','na']);
// Eigenes Wissen: nur im passenden Kulturkreis erforschbar, zählt nicht für den Epochenwechsel (xc)
const CUL_TECHS=[
 {id:'pruefung',reg:'cn',ep:1,br:2,cat:'staat',name:'Kaiserliche Prüfung',cost:34,fx:{order:1,rp:0.08},desc:'Beamte werden nach Prüfungen in den Klassikern ausgewählt (seit der Sui- und Tang-Zeit). Ordnung +1, Forschung +8 %.'},
 {id:'feuerlanze',reg:'cn',ep:1,br:0,cat:'pulv',name:'Feuerlanze',cost:38,fx:{atk:0.05},cheap:{pulver:0.25,bombarden:0.25},desc:'Bambusrohre voll Schießpulver an der Lanze, die frühesten Feuerwaffen (10. Jh.). Angriff +5 %; Schießpulver und Bombarden 25 % günstiger.'},
 {id:'kaiserkanal',reg:'cn',ep:1,br:1,cat:'bau',name:'Kaiserkanal',cost:40,fx:{trade:3,grow:0.002},desc:'Der Große Kanal verbindet Gelben Fluss und Jangtse. +3 Gold je Handelspartner, Wachstum +0,2 %.'},
 {id:'bisheng',reg:'cn',ep:2,br:2,cat:'wiss',name:'Bewegliche Lettern',cost:44,fx:{rp:0.1},cheap:{buchdruck:0.3},desc:'Bi Sheng druckt um 1040 mit Tonlettern. Forschung +10 %; Buchdruck 30 % günstiger.'},
 {id:'bushido',reg:'jp',ep:2,br:0,cat:'mil',name:'Weg des Kriegers',cost:40,fx:{atk:0.06,order:0.5},desc:'Der Kriegerstand der Samurai bildet eigene Regeln aus. Angriff +6 %, Ordnung +0,5.'},
 {id:'tanegashima',reg:'jp',ep:3,br:0,cat:'pulv',name:'Tanegashima-Musketen',cost:46,contact:'pulver',fx:{atk:0.08},cheap:{pulver:0.3},desc:'1543 bringen portugiesische Händler Luntenschlossflinten nach Tanegashima; bald schmieden Japans Werkstätten sie selbst. Nur nach Kontakt mit einem Reich, das Schießpulver kennt. Angriff +8 %; Schießpulver 30 % günstiger.'},
 {id:'jokamachi',reg:'jp',ep:3,br:1,cat:'bau',name:'Burgstädte',cost:50,fx:{tax:0.06,gar:0.1},desc:'Händler und Handwerker siedeln sich unter der Burg des Daimyō an (Jōkamachi). Steuern +6 %, Garnisonen +10 %.'},
 {id:'kumsok',reg:'ko',ep:2,br:2,cat:'wiss',name:'Metall-Lettern',cost:40,fx:{rp:0.1},cheap:{buchdruck:0.3},desc:'1377 wird das Jikji mit Lettern aus Metall gedruckt. Forschung +10 %; Buchdruck 30 % günstiger.'},
 {id:'hangeul',reg:'ko',ep:3,br:2,cat:'wiss',name:'Hangeul',cost:44,fx:{rp:0.12,order:0.5},desc:'König Sejong lässt 1443 eine leicht erlernbare Schrift schaffen. Forschung +12 %, Ordnung +0,5.'},
 {id:'geobukseon',reg:'ko',ep:3,br:0,cat:'see',name:'Schildkrötenschiffe',cost:50,fx:{def:0.08,gar:0.1},desc:'Gepanzerte Ruderschiffe verteidigen die Küsten (1592). Verteidigung +8 %, Garnisonen +10 %.'},
 {id:'dezimalheer',reg:'stp',ep:1,br:0,cat:'kav',name:'Dezimalheer',cost:34,fx:{atk:0.06,upk:-0.05},desc:'Zehner, Hunderter, Tausender, Tümen: die Ordnung der Steppenheere. Angriff +6 %, Sold −5 %.'},
 {id:'yam',reg:'stp',ep:1,br:1,cat:'staat',name:'Yam-Post',cost:38,fx:{trade:3,order:0.5},desc:'Reiterstafetten mit Wechselstationen tragen Befehle und Waren durch das Reich. +3 Gold je Handelspartner, Ordnung +0,5.'},
 {id:'paiza',reg:'stp',ep:2,br:1,cat:'geld',name:'Paiza-Geleitbriefe',cost:44,fx:{trade:4},desc:'Täfelchen des Khans sichern Gesandten und Kaufleuten freies Geleit. +4 Gold je Handelspartner.'},
 {id:'astrolab',reg:'or',ep:1,br:2,cat:'wiss',name:'Astrolab und Sternwarten',cost:36,fx:{rp:0.1,trade:2},desc:'Gelehrte vermessen den Himmel und bestimmen Gebetsrichtung und Kurs. Forschung +10 %, +2 Gold je Handelspartner.'},
 {id:'algebra',reg:'or',ep:1,br:1,cat:'wiss',name:'Algebra',cost:40,fx:{rp:0.06,tax:0.05},desc:'Al-Chwarizmi lehrt das Rechnen mit Gleichungen, Erbteilung und Vermessung. Forschung +6 %, Steuern +5 %.'},
 {id:'kanon',reg:'or',ep:2,br:2,cat:'wiss',name:'Kanon der Medizin',cost:44,fx:{grow:0.003,order:0.5},desc:'Ibn Sinas Lehrbuch prägt die Heilkunde für Jahrhunderte. Wachstum +0,3 %, Ordnung +0,5.'},
 {id:'janitscharen',reg:'or',fac:/osman/i,ep:3,br:0,cat:'mil',name:'Janitscharen-Ocak',cost:52,fx:{atk:0.08,upk:-0.05},desc:'Das stehende Fußvolk des Sultans mit eigenen Feuerwaffen. Nur für die Osmanen. Angriff +8 %, Sold −5 %.'},
 {id:'geez',reg:'af',cu:['habescha'],ep:0,br:2,cat:'wiss',name:'Ge\'ez-Schrift',cost:18,fx:{rp:0.08,order:0.5},desc:'Die Silbenschrift Aksums, bis heute Schrift der äthiopischen Kirche. Nur für die Habescha. Forschung +8 %, Ordnung +0,5.'},
 {id:'felsenkirchen',reg:'af',cu:['habescha'],ep:2,br:2,cat:'glaube',name:'Felsenkirchen',cost:44,fx:{order:1.5},desc:'In Lalibela werden Kirchen aus dem gewachsenen Fels gehauen. Nur für die Habescha. Ordnung +1,5.'},
 {id:'goldsalz',reg:'af',ep:1,br:1,cat:'geld',name:'Gold-Salz-Handel',cost:36,fx:{trade:4,tax:0.03},desc:'Karawanen tauschen Gold aus dem Süden gegen Salz aus der Sahara. +4 Gold je Handelspartner, Steuern +3 %.'},
 {id:'shunya',reg:'in',ep:1,br:2,cat:'wiss',name:'Null und Stellenwert',cost:34,fx:{rp:0.1,tax:0.03},desc:'Indische Rechner schreiben Zahlen mit Stellenwert und der Null. Forschung +10 %, Steuern +3 %.'},
 {id:'wootz',reg:'in',ep:1,br:0,cat:'mil',name:'Wootz-Stahl',cost:36,fx:{atk:0.05,def:0.05},desc:'Tiegelstahl aus Südindien, berühmt für seine Klingen. Angriff +5 %, Verteidigung +5 %.'},
 {id:'ayurveda',reg:'in',ep:0,br:2,cat:'wiss',name:'Ayurveda',cost:22,fx:{grow:0.003},desc:'Die Heilkunde der Charaka- und Sushruta-Schriften. Wachstum +0,3 %.'},
 {id:'monsun',reg:'sea',ep:1,br:1,cat:'see',name:'Monsunsegelei',cost:34,fx:{trade:5},desc:'Seefahrer nutzen den Wechsel der Monsunwinde zwischen Indien und China. +5 Gold je Handelspartner.'},
 {id:'barai',reg:'sea',ep:1,br:1,cat:'land',name:'Barai-Wasserbecken',cost:38,fx:{grow:0.005},desc:'Riesige Speicherbecken bewässern die Reisfelder Angkors. Wachstum +0,5 %.'},
 {id:'chinampas',reg:'meso',ep:0,br:1,cat:'land',name:'Chinampas',cost:24,fx:{grow:0.005},desc:'Schwimmende Gärten in den Seen des Hochtals. Wachstum +0,5 %.'},
 {id:'kalender',reg:'meso',ep:0,br:2,cat:'wiss',name:'Lange Zählung',cost:26,fx:{rp:0.1},desc:'Der Kalender der Maya zählt Tage über Jahrtausende. Forschung +10 %.'},
 {id:'pochteca',reg:'meso',ep:2,br:1,cat:'geld',name:'Pochteca-Fernhändler',cost:40,fx:{trade:3,tax:0.03},desc:'Fernhändler ziehen mit Trägern bis an die Grenzen der bekannten Welt. +3 Gold je Handelspartner, Steuern +3 %.'},
 {id:'blumenkrieg',reg:'meso',ep:2,br:0,cat:'mil',name:'Blumenkriege',cost:40,fx:{atk:0.06,order:0.5},desc:'Verabredete Kämpfe schulen Krieger und bringen Gefangene. Angriff +6 %, Ordnung +0,5.'},
 {id:'quipu',reg:'and',ep:0,br:1,cat:'staat',name:'Quipu',cost:24,fx:{tax:0.05,order:0.5},desc:'Knotenschnüre halten Abgaben, Vorräte und Menschen fest. Steuern +5 %, Ordnung +0,5.'},
 {id:'terrassen',reg:'and',ep:0,br:1,cat:'land',name:'Andenterrassen',cost:26,fx:{grow:0.005},desc:'Steinterrassen machen steile Hänge fruchtbar. Wachstum +0,5 %.'},
 {id:'qhapaqnan',reg:'and',ep:2,br:1,cat:'bau',name:'Qhapaq Ñan',cost:44,fx:{trade:3,upk:-0.05},desc:'Ein Wegenetz mit Rasthäusern und Hängebrücken durchzieht die Anden. +3 Gold je Handelspartner, Sold −5 %.'},
 {id:'mitma',reg:'and',ep:2,br:2,cat:'staat',name:'Mitma-Umsiedlung',cost:40,fx:{order:1,unrest:0.3},desc:'Ganze Dorfgemeinschaften werden umgesiedelt, um Grenzen zu sichern. Ordnung +1, Unruhe klingt schneller ab.'},
 {id:'dreischwestern',reg:'na',ep:0,br:1,cat:'land',name:'Drei Schwestern',cost:22,fx:{grow:0.004},desc:'Mais, Bohnen und Kürbis wachsen zusammen auf einem Feld. Wachstum +0,4 %.'},
 {id:'friedensbund',reg:'na',ep:2,br:2,cat:'staat',name:'Große Friedensbindung',cost:40,fx:{order:1.5},desc:'Der Bund der Haudenosaunee regelt Streit im Rat der Nationen. Ordnung +1,5.'},
 {id:'praeriepferd',reg:'na',ep:4,br:0,cat:'kav',name:'Präriereiterei',cost:52,contact:'horses',fx:{atk:0.08},desc:'Mit Pferden aus Europa werden die Völker der Plains zu Reitervölkern. Nur nach Kontakt mit einem Reich, das Pferde züchtet. Angriff +8 %.'},
 {id:'zement',reg:'eu',cu:['latein'],ep:0,br:2,cat:'bau',name:'Opus caementicium',cost:30,fx:{build:-0.08},desc:'Römischer Beton mit Puzzolanerde trägt Kuppeln und Hafenmolen. Nur für Latiner. Gebäude 8 % günstiger.'},
 {id:'griechfeuer',reg:'eu',cu:['griechisch'],ep:1,br:0,cat:'fest',name:'Griechisches Feuer',cost:40,fx:{def:0.06,gar:0.15},desc:'Eine geheime Brandwaffe rettet Konstantinopel 678. Nur für Griechen. Verteidigung +6 %, Garnisonen +15 %.'},
 {id:'karavelle',reg:'eu',cu:['iberisch'],fac:/portugal|kastilien|spanien|aragon|lusitan|venedig|genua|niederland/i,ep:2,br:1,cat:'see',name:'Karavelle',cost:52,fx:{trade:5},desc:'Wendige Schiffe mit Lateinersegel tasten sich an Afrikas Küste entlang. Für Seefahrervölker Iberiens und Italiens. +5 Gold je Handelspartner.'},
];
CUL_TECHS.forEach(t=>{t.xc=1;t.req=undefined;});
TECHS.push(...CUL_TECHS);
// Kategorie je Technologie
{const C={mil:'drill iron schildwall kettenhemd lehnswesen plattenpanzer armbrust pikemuskete stehendesheer levee divisionen',kav:'horses steigbuegel',fest:'siege kastelle burgen bastionen festungsguertel',
  pulv:'pulver feldartillerie',see:'trade fernhandel staedtebuende kolonialhandel',geld:'coinage kloster muenzreform zuenfte messen banken merkantilismus dampf fabriken',land:'irrigation muehle dreifelder agrarreform fruchtwechsel',
  wiss:'writing skriptorium universitaet buchdruck aufklaerung',staat:'law citizenship kodex lehnsrecht absolutismus codecivil nation',bau:'architecture bauhuette dombau gewoelbe gotik barock klassizismus roads kanaele',glaube:'mission kathedralen konfession'};
 const M={};for(const k in C)for(const id of C[k].split(' '))M[id]=k;
 for(const t of TECHS){if(t.cat)continue;if(M[t.id]){t.cat=M[t.id];continue;}
  if(t.unit){const r=(VARIANTS[t.unit]||{}).role;t.cat=r==='cav'?'kav':r==='art'?(t.ep>=2?'pulv':'fest'):'mil';continue;}
  const x=t.fx||{};t.cat=x.trade?'see':t.br===0?(x.def||x.gar||x.levy?'fest':'mil'):t.br===1?(x.food||x.grow?'land':'geld'):'staat';}}
// Neigungen je Kulturkreis (Anteil schnellere/langsamere Forschung, −0,25 bis +0,4); Europa je Epoche
const TLEAN={
 eu:e=>e===0?{staat:0.2,bau:0.25,fest:0.15,kav:-0.1}:e<=2?{fest:0.25,kav:0.2,glaube:0.15,wiss:e===1?-0.1:0.05,geld:e===2?0.1:0}:{pulv:0.3,see:0.25,wiss:0.25,geld:0.2,fest:0.1},
 or:e=>({wiss:0.35,geld:0.25,bau:0.15,see:0.1,kav:0.1,glaube:0.1,pulv:e>=3?0.1:0}),
 af:()=>({geld:0.2,bau:0.15,land:0.1,glaube:0.15,pulv:-0.2,see:-0.1,wiss:-0.1}),
 in:()=>({wiss:0.3,land:0.2,geld:0.25,see:0.1,kav:-0.1,pulv:-0.05}),
 cn:e=>({pulv:0.4,wiss:0.35,land:0.25,staat:0.3,bau:0.2,see:e===2?0.2:e>=3?-0.15:0,kav:-0.15}),
 jp:e=>({mil:0.2,fest:0.15,staat:0.1,see:e>=3?-0.2:-0.1,wiss:-0.05}),
 ko:()=>({wiss:0.3,fest:0.2,see:0.15,kav:-0.1}),
 sea:()=>({see:0.35,geld:0.2,land:0.2,bau:0.15,pulv:-0.15,kav:-0.25,wiss:-0.1}),
 stp:()=>({kav:0.4,mil:0.15,geld:0.1,see:-0.25,bau:-0.2,land:-0.2,wiss:-0.15,fest:-0.1,pulv:-0.1}),
 meso:()=>({land:0.3,wiss:0.2,bau:0.25,mil:0.1,glaube:0.1,kav:-0.25,see:-0.2,pulv:-0.25,fest:-0.1}),
 and:()=>({staat:0.3,land:0.35,bau:0.3,geld:-0.2,kav:-0.25,pulv:-0.25,see:-0.15,wiss:-0.1}),
 na:e=>({land:0.15,staat:0.15,mil:0.1,bau:-0.2,geld:-0.2,wiss:-0.2,kav:e>=4?0.2:-0.25,pulv:-0.25,see:-0.1})};
const TREG_CUL={habescha:'af',afrikanisch:'af',punisch:'or',berber:'or',aegyptisch:'or',semitisch:'or',persisch:'or',arabisch:'or',indisch:'in',chinesisch:'cn',koreanisch:'ko',japanisch:'jp',suedostasiatisch:'sea',steppe:'stp'};
let TRC={t:-1,reg:{},con:{},nw:{}};
function trcFresh(){if(!S)return;if(TRC.t!==S.turn||TRC.s!==S){TRC={t:S.turn,s:S,reg:{},con:{},nw:{}};}}
function techRegion(f){if(!S||!S.fac[f])return'eu';trcFresh();if(TRC.reg[f])return TRC.reg[f];let r='eu';
  try{const cul=facCul(f),pi=capitalOf(f),d=pi!=null?PROV_DEF[pi]:null;
   if(cul==='indigen')r=d?(d.lat>24?'na':d.lat<8?'and':'meso'):'meso';
   else if(cul==='steppe'&&d&&d.lon>=26&&d.lon<=63&&d.lat<=42)r='or';
   else r=TREG_CUL[cul]||'eu';}catch(e){}
  if(capitalOf(f)==null)return r;return TRC.reg[f]=r;}
function techMaritime(f){try{return/portugal|kastilien|spanien|aragon|venedig|genua|niederland|lusitan/i.test(f+' '+FACTIONS[f].name);}catch(e){return false;}}
function techLean(f,cat){const r=techRegion(f),L=(TLEAN[r]||(()=>({})))(ep());let v=L[cat]||0;
  if(r==='eu'&&cat==='see'&&ep()>=2&&techMaritime(f))v=0.4;
  if(cat==='pulv'&&r==='or'&&/osman/i.test(f+' '+((FACTIONS[f]||{}).name||'')))v=0.3;
  return clamp(v,-0.25,0.4);}
// Kontakte: Handel, Bündnis, Vasall, Nachbar, sonstiger Kontakt (Neue Welt erst nach Kontakt)
function techContacts(f){trcFresh();if(TRC.con[f])return TRC.con[f];const o=[];
  for(const x of PLAYABLE){if(x===f||x==='horde'||!S.fac[x]||!alive(x))continue;let c=false;try{c=inContact(f,x);}catch(e){}if(!c)continue;
   const d=dip(f,x);const w=(d.trade||d.st==='ally'||d.vas||d.trib)?0.08:sharesBorder(f,x)?0.05:0.02;o.push([x,w,d.trade?'Handel':d.st==='ally'?'Bündnis':d.vas||d.trib?'Vasall':w===0.05?'Nachbar':'Kontakt']);}
  return TRC.con[f]=o;}
function nwContact(f){trcFresh();if(TRC.nw[f]!=null)return TRC.nw[f];return TRC.nw[f]=techContacts(f).some(([x])=>!TREG_NW.has(techRegion(x)));}
const TDIFF_CAP=0.25;
function techDiff(f,t){if(!S||!S.fac[f]||t.reg)return{d:0,n:0,who:[]};let d=0;const who=[];
  let c=0;for(const[x,w,k]of techContacts(f))if(hasTech(x,t.id)){if(w<0.05)c+=w;else d+=w;who.push([x,k,w]);}
  who.sort((a,b)=>b[2]-a[2]);return{d:Math.min(TDIFF_CAP,d+Math.min(0.06,c)),n:who.length,who};}
function techCheap(f,t){let c=0;for(const u of CUL_TECHS)if(u.cheap&&u.cheap[t.id]&&hasTech(f,u.id))c=Math.max(c,u.cheap[t.id]);return c;}
// Gesamtfaktor auf die Forschungskosten (ohne Geistesblitz)
function techMult(f,t){if(!S||!S.fac[f]||t.rep)return 1;const L=techLean(f,t.cat),D=techDiff(f,t).d,C=techCheap(f,t);return Math.max(0.4,(1/(1+L))*(1-D)*(1-C)*(1-qvRabatt(f,t)));}
// Alte Welt-Techniken, die Völker Amerikas vor dem Kontakt nicht kennen können
const NW_BLOCK=new Set(['bombarden','kuerassiere','grenadiere','haubitzen','ritterorden','kataphrakten','elefanten']);
function techCulOk(f,t){if(t.reg){const r=techRegion(f);if(t.reg!==r)return false;let c='';try{c=facCul(f);}catch(e){}
   if(t.cu||t.fac){const okc=t.cu&&t.cu.includes(c),okf=t.fac&&t.fac.test(f+' '+((FACTIONS[f]||{}).name||''));if(!okc&&!okf)return false;}
   if(t.contact&&!techContacts(f).some(([x])=>hasTech(x,t.contact)))return false;return true;}
  if(NW_BLOCK.has(t.id)&&TREG_NW.has(techRegion(f))&&!nwContact(f))return false;return true;}
// Namen allgemeiner Technologien je Kulturkreis (Wirkung bleibt gleich)
const TNAME_REG={
 cn:{writing:'Schriftzeichen',coinage:'Kupfer-Käsch',law:'Legalismus',citizenship:'Mandat des Himmels',irrigation:'Deiche und Bewässerung',kloster:'Tempelgüter',muenzreform:'Papiergeld',universitaet:'Akademien (Shuyuan)',kathedralen:'Tempelklöster',gotik:'Pagodenbau',mission:'Lehre des Konfuzius',buchdruck:'Holzschnittdruck',pulver:'Huoyao-Schießpulver',lehnswesen:'Militärkolonien'},
 jp:{lehnswesen:'Shōen-Lehen',kathedralen:'Zen-Klöster',burgen:'Bergburgen (Yamajiro)',universitaet:'Tempelschulen',mission:'Lehre des Buddha'},
 ko:{universitaet:'Seonggyungwan',kathedralen:'Bergklöster',burgen:'Bergfestungen (Sanseong)'},
 or:{universitaet:'Madrasa',kloster:'Waqf-Stiftungen',kathedralen:'Freitagsmoscheen',gotik:'Spitzbogen und Muqarnas',mission:'Daʿwa',zuenfte:'Basarzünfte',messen:'Karawanenmärkte',staedtebuende:'Karawanenbünde',lehnswesen:'Iqta-Lehen'},
 in:{universitaet:'Lehrstätten wie Nalanda',kathedralen:'Tempelstädte',lehnswesen:'Jagir-Lehen',kloster:'Viharas'},
 af:{universitaet:'Gelehrtenschulen',lehnswesen:'Tributfürsten'},
 stp:{lehnswesen:'Tümen-Ordnung',burgen:'Lagerfestungen',universitaet:'Kanzleien des Khans'},
 sea:{kathedralen:'Tempelberge',universitaet:'Klosterschulen',lehnswesen:'Mandala-Fürstentümer'},
 meso:{coinage:'Kakaowährung',writing:'Glyphenschrift',iron:'Obsidianklingen',horses:'Adler- und Jaguarkrieger',steigbuegel:'Kriegerbünde',kathedralen:'Tempelpyramiden',universitaet:'Calmecac-Schulen'},
 and:{coinage:'Arbeitsdienst (Mit\'a)',writing:'Tocapu-Zeichen',iron:'Bronzewaffen',horses:'Lamakarawanen',steigbuegel:'Chaski-Läufer',kathedralen:'Sonnentempel',roads:'Bergpfade und Hängebrücken'},
 na:{coinage:'Wampum',writing:'Bildzeichen',iron:'Kupferklingen',horses:'Läuferboten',steigbuegel:'Kriegerbünde',kathedralen:'Ratshäuser'}};
// 26.12.: eigene Namen für alle Kulturräume und Epochen, vorhandene bleiben vorn
