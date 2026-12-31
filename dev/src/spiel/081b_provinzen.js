/* ===================== Provinzen und ihre Hauptstädte (Erobern nach Epochen, Etappe 1) =====================
   Im Spiel heißt ein Eintrag aus PROV_DEF „Ort“, ein Eintrag aus REGION_LIST „Provinz“ (Schlüssel und Variablen bleiben).
   Je Provinz und Epoche (Antike, Völkerwanderung, Mittelalter, Frühe Neuzeit, Napoleon) der historisch bedeutendste Ort.
   Ein Name = in allen Epochen derselbe. „-“ = in dieser Epoche noch kein Ort. Begründungen: dev/docs/provinzhauptstaedte.md.
   Nur Daten und Anzeige: An den Regeln ändert sich nichts. */
const PROV_SITZ={it_mitte:'latium',it_sued:'kampanien',it_nord:'insubrien insubrien insubrien venetien insubrien',inseln:'syrakus',africa:'karthago',
  maur:'caesariensis mauretanien volubilis caesariensis caesariensis',aegypten:'alexandria alexandria memphis memphis memphis',levante:'syrien damaskus damaskus damaskus damaskus',
  mesopotamien:'babylonien',kleinasien:'ionien ionien bithynien bithynien ionien',anatolien:'galatien galatien lykaonien lykaonien galatien',kaukasus:'armenien armenien iberia_k iberia_k iberia_k',
  hellas:'attika achaia boeotien achaia attika',makedonien:'makedonien byzantion byzantion byzantion byzantion',illyrien:'illyrien taulantier dardanien dardanien dardanien',
  dakien:'dakien moesien moesien transsilvanien transsilvanien',pannonien:'pannonien pannonien aquincum pannonien pannonien',gallien_sued:'narbo tolosa tolosa allobroger allobroger',
  gallien_mitte:'haeduer aquitanien aquitanien aquitanien aquitanien',gallien_nord:'treverer parisier parisier parisier parisier',hisp_ost:'tarraco carpetaner carpetaner carpetaner carpetaner',
  hisp_sued:'gades turdetaner oretaner turdetaner turdetaner',hisp_west:'lusitanien bracarer lusitanien lusitanien lusitanien',britannien:'trinovanten cantium trinovanten trinovanten trinovanten',
  hibernia:'laigin',germ_west:'ubier ubier ubier friesen friesen',germ_ost:'boier boier boier boier semnonen',weichsel:'gutonen kotiner kotiner veneter_w veneter_w',baltikum:'liven',
  skandinavien:'skane svear skane svear svear',steppe:'bosporus kalmuken kalmuken chersonesos olbia',rus:'budiner neurer neurer oka ilmen',persien:'medien isfahan isfahan isfahan isfahan',
  chorasan:'- parthien chorasan herat herat',arabien:'- hedschas hedschas hedschas hedschas',jemen:'- jemen jemen jemen jemen',nubien:'- dongola dongola dongola dongola',
  abessinien:'aksum aksum aksum amhara amhara',sahara:'- garamanten sidschilmasa air air',sahel_w:'- - ghana timbuktu timbuktu',sahel_o:'- - kanem gao hausa',
  wolga:'- astrachan wolgabulgaren astrachan orenburg',swahili:'- - kilwa mombasa sansibar',simbabwe:'- - zimbabwe mutapa butua',seen:'- - buganda buganda buganda',
  madagaskar:'- - imerina imerina imerina',neuspanien:'- - - tenochtitlan tenochtitlan',mittelamerika:'- - - guatemala guatemala',karibik:'- - - hispaniola kuba',
  nordost:'- - - quebec newyork',kolonien_s:'- - - virginia pennsylvanien',westen:'- - - - neumexiko',neugranada:'- - - kolumbien kolumbien',peru:'- - - lima lima',chile_r:'- - - santiago santiago',
  la_plata:'- - - buenosaires buenosaires',brasilien:'- - - bahia rio',hindustan:'- - - delhi delhi',afghanistan:'- - - kabul kabul',indus:'- - - multan multan',gujarat_r:'- - - gujarat gujarat',
  bengalen_r:'- - - bengalen kalkutta',dekkan_r:'- - - bijapur golkonda',sued_r:'- - - vijayanagara koromandel',
  cn_nord:'henan henan henan zhili zhili',cn_west:'guanzhong',cn_mitte:'hubei jiangnan zhejiang jiangnan jiangnan',cn_sued:'lingnan',mandschurei:'liaodong liaodong mandschurei liaodong liaodong',
  korea:'pjongan gyeongju hanseong hanseong hanseong',jp_west:'hakata',jp_mitte:'kinai',jp_ost:'- kanto kanto kanto kanto',mongolei:'orchon',tarim:'- turfan turfan turfan dsungarei',
  sea_fest:'angkor angkor angkor ayutthaya ayutthaya',sea_insel:'- srivijaya majapahit malakka sunda'};
// Der historische Sitz einer Provinz in Epoche e (ohne Rücksicht auf Besitz). Fällt der Eintrag aus (Kontinent abgewählt, Sonderfall), der reichste offene Ort
function provSitz(reg,e){const R=REG[reg];if(!R)return null;if(e==null)e=ep();const L=(PROV_SITZ[reg]||'').split(' '),id=L.length>1?L[e]:L[0],pi=PI[id];if(pi!=null&&isAct(pi))return pi;
  const A=R.provs.filter(isAct);return A.length?A.sort((a,b)=>PROV_DEF[b].tax-PROV_DEF[a].tax||a-b)[0]:null;}
/* Die Provinzhauptstadt, wie sie gilt – die eine Stelle für Karte und spätere Regeln. Liest nur, verändert den Spielstand nicht.
   1. Grundlage ist der historische Sitz. 2. Hat sein Besitzer die Reichshauptstadt in dieser Provinz, ist sie es.
   3. Gehört der Sitz dir, gilt deine Wahl (vqHaupt, auch nach dem Verlegen). Während eines Umzugs hat die Provinz keine (null).
   caps: Speicher Reich → Hauptstadt für Aufrufe über alle Provinzen. */
function provHaupt(reg,caps){const s=provSitz(reg);if(s==null||!S)return s;const o=S.prov[s].owner;if(o==='frei')return s;
  let c=caps&&caps.get(o);if(c===undefined){c=capitalOf(o);if(caps)caps.set(o,c);}if(c!=null&&PROV_DEF[c].reg===reg)return c;
  if(o===S.player&&typeof vqAn==='function'&&vqAn()){const h=((S.fac[o]||{}).vqH||{})[reg];if(h){if(h.p==null)return null;if(S.prov[h.p].owner===o&&isAct(h.p))return h.p;}}
  return s;}
// Alle Provinzhauptstädte als Menge von Orten
function provHaupte(){const M=new Set(),caps=new Map();for(const R of REGION_LIST){const p=provHaupt(R.id,caps);if(p!=null)M.add(p);}return M;}
