/* ===================== Völkerwanderung: Menschen, Ämter, Häuser (31.12.) =====================
   Anlass: Wer mit Rom aus der Antike kam, behielt 400 n. Chr. „Quintus Domitius“, Legaten und Prokonsuln und hieß „Herzog von Süditalien“.
   Computerreiche behielten beim Volkswechsel ihr altes Haus: Franken unter dem „Haus des Luernios“, Sassaniden unter den Seleukiden.
   Nur freies Spiel; Geschichten benutzen weiter 032/033. Befund und Quellen: dev/docs/befund_epoche1.md */
const spFrei=()=>!!S&&!S.scen;
// frei: gilt nicht in Geschichten. k: Namen der Herrscherfamilie, m und s für Feldherren und Beamte
{const Q=(m,s,k,f)=>({e:[1,1],frei:1,m:m.split(','),s:s.split(','),k:k.split(','),f:f.split(',')});
 const rom=Q('Flavius,Flavius,Flavius,Valerius,Aurelius,Claudius,Iulius,Petronius,Anicius,Aelius,Rufius,Caecina',
  'Stilicho,Aëtius,Constantius,Castinus,Litorius,Bonifatius,Felix,Asterius,Gaudentius,Merobaudes,Sigisvult,Aegidius,Marcellinus,Agricola,Sidonius,Paulinus,Symmachus,Rutilius,Avienus,Probus,Nicomachus,Eutropius',
  'Honorius,Valentinian,Theodosius,Constantius,Gratian,Constans,Majorian,Anthemius,Avitus,Olybrius,Eugenius,Iovinus,Severus,Romulus',
  'Placidia,Honoria,Eudoxia,Serena,Flaccilla,Thermantia,Grata,Iusta,Proba,Euphemia,Pelagia,Marcella');
 const ost=Q('Flavius,Flavius,Flavius,Aelius,Anastasios,Ioannes,Petros,Konstantinos',
  'Belisarios,Narses,Mundus,Sittas,Germanos,Anthemios,Ardabur,Aspar,Zenon,Areobindos,Priskos,Philippikos,Plinta,Hypatios,Patrikios',
  'Arkadios,Theodosios,Markian,Leon,Zenon,Anastasios,Justin,Justinian,Tiberios,Maurikios,Anthemios,Germanos',
  'Eudokia,Pulcheria,Theodora,Sophia,Verina,Ariadne,Euphemia,Marina,Arkadia,Leontia');
 for(const k of['rom','westrom'])(VN[k]=VN[k]||[]).unshift(rom);(VN.ostrom=VN.ostrom||[]).unshift(ost);
 (HAUS.rom=HAUS.rom||[])[1]=['Theodosianer','Valentinianer','Anicier','Symmachier'];HAUS.westrom[1]=['Theodosianer','Valentinianer','Anicier','Symmachier'];
 HAUS.rom[0]=['Fabier','Claudier','Aemilier','Cornelier','Valerier','Julier'];}
// ---------- Ämter bis zum Frühmittelalter: die Tafel in 032 nennt Titel der Mongolen, Moguln, Kalifen und des Shogunats ----------
const OFF_F={rom:{kanzler:'Praefectus Praetorio',marschall:'Magister Militum',gelehrter:'Quaestor Sacri Palatii',baumeister:'Curator Operum',diplomat:'Magister Officiorum',heermeister:'Comes Rei Militaris',statthalter:'Praefectus Urbi',gov:'Vicarius'},
 german:{kanzler:'Kämmerer',marschall:'Herzog',gelehrter:'Referendar',diplomat:'Gesandter',statthalter:'Hausmeier',gov:'Graf'},
 persisch:{kanzler:'Wuzurg Framadar',marschall:'Eran Spahbed',gelehrter:'Mobed',diplomat:'Gesandter',heermeister:'Spahbed',statthalter:'Hazarbed',gov:'Marzban'},
 indisch:{kanzler:'Kumaramatya',marschall:'Mahasenapati',gelehrter:'Pandita',diplomat:'Sandhivigrahika',statthalter:'Mahamantrin',gov:'Uparika'},
 steppe:{kanzler:'Hüter des Schatzes',marschall:'Heerführer',gelehrter:'Schreiber',diplomat:'Gesandter',heermeister:'Anführer der Vorhut',statthalter:'Wort des Khans',gov:'Stammesfürst'},
 chinesisch:{gelehrter:'Boshi'},
 japanisch:{kanzler:'Ōomi',marschall:'Ōmuraji',gelehrter:'Fuhito',diplomat:'Gesandter',heermeister:'Heermeister',statthalter:'Reichsverweser',gov:'Kuni no Miyatsuko'},
 koreanisch:{kanzler:'Daedaero',marschall:'Feldherr des Reiches',gelehrter:'Baksa',gov:'Yoksal'}};
function fruehAmt(o,f){if(!spFrei()||ep()>1)return null;const c=facCul(f),p=facPid(f),e=ep();
  const g=e===1&&(c==='latein'||p==='ostrom')?'rom':e===1&&['germanisch','nordisch','britisch','slawisch','keltisch','iberisch'].includes(c)?'german':['chinesisch','japanisch','koreanisch'].includes(c)||(e===1&&['persisch','indisch','steppe'].includes(c))?c:null;
  return g&&OFF_F[g][o]||null;}
// Der Kaiser bleibt Kaiser, auch wenn ihm nur noch eine Provinz gehorcht
const KAISER_E1=new Set(['rom','westrom','ostrom']);
const kaiserE1=f=>spFrei()&&ep()===1&&KAISER_E1.has(facPid(f));
// ---------- Zeitsprung: Neue Generation, und wer ein neues Volk wird, bekommt dessen Haus ----------
const HAUS_ANTIK=new Set(Object.values(HAUS).flatMap(H=>H[0]||[]));
function nameNeu(p,f){if(!p)return;p.e=ep();const alt=p.n;for(let i=0;i<6;i++){orName(p,f);if(p.n!==alt)break;}}
function neuesVolkHof(f){const D=S.fac[f]&&S.fac[f].dyn;if(!D||D.pu||isHumanP(f))return false;const L=hausListe(f);if(L&&L.includes(D.house))return false;const h=neuesHaus(f,D.house);if(!h||h===D.house)return false;
  D.house=h;D.since=S.turn;const da=new Set(),P=[D.ruler,...(D.kids||[]),...(D.kin||[])];for(const p of P)for(let i=0;i<5;i++){nameNeu(p,f);if(!da.has(p.n)){da.add(p.n);break;}}
  for(const p of P)if(p&&p.sp&&!p.sp.from)nameNeu(p.sp,f);return true;}
// Nach Jahrzehnten trägt eine neue Generation die Namen ihrer Zeit. Ein Herrscher, der den Sprung überlebt, behält seinen
function generationNeu(f,jahre,altId){const F=S.fac[f],D=F&&F.dyn;if(!F||!F.alive||!spFrei()||jahre<40)return;
  if(D&&!D.pu){const L=(namenVorrat(f)||{}),da=new Set(),neu=p=>{if(!p||p.id===altId)return;const V=(p.sex==='f'?L.f:(L.k||L.m))||[];if(V.length&&!namePasst(p.n,V))for(let i=0;i<6;i++){nameNeu(p,f);if(!da.has(p.n))break;}p.e=ep();da.add(p.n);};
    for(const p of[D.ruler,...(D.kids||[]),...(D.kin||[])]){neu(p);if(p&&p.id!==altId&&p.sp&&!p.sp.from)neu(p.sp);}}
  // Statthalter: dieselbe Hand im Amt, ein neuer Mensch
  for(const r in F.gov||{}){const G=F.gov[r];if(!G||G.fam)continue;const n=cFull(f,ep());if(!n)continue;F.gov[r]=govMigrate({n,s:G.s,t:G.t,face:Math.floor(Math.random()*4),e:ep(),dir:G.dir,auto:G.auto,since:S.turn,loy:null,pot:G.pot,bud:G.bud});}
  F.govC={};
  // Hofämter bleiben besetzt: Nachfolger mit gleicher Fähigkeit statt leerer Stühle
  for(const o of OKEYS){const m=F.hof&&F.hof[o];if(!m||m.e>=ep())continue;const n=newMinister(o,f);n.s=m.s;n.t=m.t;F.hof[o]=n;}
  F.cand=null;}
// Vor dem Zeitsprung (doEpoch): Erben tragen dann schon ihren neuen Namen, wenn die Thronfolge gemeldet wird
function generationenNeu(jahre){for(const f of PLAYABLE)if(f!=='horde'&&S.fac[f])try{const D=S.fac[f].dyn;generationNeu(f,jahre,D&&D.ruler?D.ruler.id:null);}catch(e){console.warn('Neue Generation',e);}}
// Laufende Spielstände: Computerreiche mit Häusern der Antike einmal berichtigen, Bewerber mit alten Namen neu ausrufen. Des Spielers Leute bleiben
function spaetantikHeilen(){if(!spFrei()||S.mp||ep()<1||S.e1heil)return;S.e1heil=1;for(const f of PLAYABLE){const F=S.fac[f];if(!F||!F.alive||f==='horde')continue;
  if(isHumanP(f)){if(ep()===1){F.cand=null;F.govC={};}continue;}if(F.dyn&&HAUS_ANTIK.has(F.dyn.house))neuesVolkHof(f);}}
