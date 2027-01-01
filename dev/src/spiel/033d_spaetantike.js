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
 (VN.illyrer=VN.illyrer||[]).unshift({e:[1,1],frei:1,m:'Bato,Pinnes,Dasius,Epicadus,Verzo,Plator,Genthius,Panes,Tritus'.split(','),s:'von Doclea,von Salona,der Dalmater,der Pannonier,von Scodra'.split(','),f:'Teuta,Etuta,Birkenna,Baska,Aplis'.split(',')});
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
function fruehAmt(o,f){if(nzFrei())return nzAmt(o,f);if(napFrei())return napAmt(o,f);if(!spFrei()||ep()>2)return null;if(ep()===2)return maAmt(o,f);const c=facCul(f),p=facPid(f),e=ep();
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
function generationNeu(f,jahre,altId){const F=S.fac[f],D=F&&F.dyn;if(!F||!F.alive||!spFrei())return;
  // Nur wenige Jahre: Es sind dieselben Menschen. Sie behalten ihr Amt, sonst räumt hofOf die Stühle, weil die Epoche eine andere ist
  if(jahre<30){for(const o of OKEYS){const m=F.hof&&F.hof[o];if(m)m.e=ep();}F.cand=null;return;}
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
// ---------- Kapitel für Rom: behauptet nur, was in dieser Partie stimmt (das ältere Kapitel setzt ein geteiltes Reich und ein verlorenes Italien voraus) ----------
function romKapitel(f){const own=id=>PI[id]!=null&&S.prov[PI[id]].owner===f,c=capitalOf(f),ort=c!=null?PROV_DEF[c].city:'Rom',fehlt=['etrurien','umbrien','kampanien'].filter(id=>PI[id]!=null&&isAct(PI[id])&&!own(id)),W=own('latium')?'latium':'cap',wp=W==='latium'?PI.latium:c;
  const lv=Math.min(3,((wp!=null&&S.prov[wp].b.walls)||0)+1),n=fehlt.map(id=>PROV_DEF[PI[id]].name);
  return{t:'Ein Reich, viele Grenzen',gen:true,stumm:1,img:'vg_westrom_1',txt:`Von ${ort} aus regiert der Kaiser ${provsOf(f).length} Orte. An den Grenzen warten ganze Völker mit Wagen, Kindern und Vieh. Sie suchen Land. Das Reich kann sie abweisen, oder es kann sie brauchen.`,steps:[
    {t:W==='latium'?'Die Mauern Roms':`Die Mauern von ${ort}`,txt:`Lange hat sich ${W==='latium'?'Rom':ort} auf seine Legionen verlassen. Jetzt ziehen Maurer einen Ring um die ganze Stadt, mit Toren und Türmen. Baue die Mauern aus.`,g:{build:['walls',lv,W]},rew:{order:1,gold:150}},
    n.length?{t:'Ganz Italien',txt:`${n.length>1?n.slice(0,-1).join(', ')+' und '+n[n.length-1]+' gehorchen':n[0]+' gehorcht'} dem Kaiser nicht. Wer Italien nur halb besitzt, dem glauben die Provinzen nicht. Gewinne eine dieser Landschaften.`,g:{any:[fehlt,1]},rew:{gold:220,atk:.1}}
      :{t:'Mehr als verteidigen',txt:'Ein Kaiser, der nur seine Grenzen bewacht, verliert jedes Jahr ein Dorf. Gewinne neue Orte.',g:{up:2},rew:{gold:220,atk:.1}},
    {t:'Dem Sieger folgen sie',txt:'Garden, Grenztruppen und Föderaten kämpfen für den, der gewinnt. Gewinne zwei Schlachten.',g:{wins:2},rew:{gold:300,order:1}}],
    end:{t:'Rom besteht',txt:'Das Reich hat dem Sturm standgehalten. Der Kaiser entscheidet, worauf er seine Herrschaft stützt.',opts:[{l:'Die Föderaten binden',d:'Angriff +10 %, Ordnung +1 für 40 Runden',fx:{atk:.1,order:1}},ST_END[1],ST_END[0]]}};}
// ---------- Staatsform in Worten ----------
function staatsformE1(f){if(kaiserE1(f))return'Kaiserreich unter dem Augustus';const c=facCul(f);return{chinesisch:'Kaiserreich',persisch:'Großkönigtum',indisch:'Königreich',habescha:'Königreich',griechisch:'Königreich',latein:'Königreich',kaukasisch:'Königreich',koreanisch:'Königreich',japanisch:'Hof von Yamato',suedostasiatisch:'Königreich'}[c]||'Stammesreich';}
// ---------- Gesichter: Hofbeamter in Purpurseide, Bart, spätrömischer Helm statt des Mannes mit Pelz und langem Haar (der bleibt den Germanen) ----------
const SP_KOPF=['vm_griechisch_m1','vm_latein_x1','gp_e1_1'];
function spaetKoepfe(f,e){if(e===3)return maKopf(f,NZ_KOPF);if(e===4)return maKopf(f,NAP_KOPF);if(e===2)return maKopf(f,MA_KOPF);return e===1&&spFrei()&&['latein','griechisch'].includes(bildCul(f))?SP_KOPF:null;}
// Wenn mehr Leute am Tisch stehen als Gesichter da sind; alles, was hier steht, trägt Kleidung vor 700
const SP_ERSATZ=['hof_statthalter_rom','hof_berater_rom','vm_griechisch_x1','gp_e0_0','gp_e0_1'];
// In laufenden Spielständen haften noch Köpfe mit Barett (hof_…_eu_ma) an den Leuten
const spErsatz=()=>ep()===4?maKopf(S.player,NAP_ERSATZ)||[]:ep()===3?maKopf(S.player,NZ_ERSATZ)||[]:ep()===2?maKopf(S.player,MA_ERSATZ)||[]:SP_ERSATZ;
const spaetKpOk=kp=>{const L=spaetKoepfe(S.player,ep()),n=kp.split('|')[0];return!L||L.includes(n)||spErsatz().includes(n);};
// Direkt nach dem Wechsel gibt es genug zu lesen: Rang wartet eine Runde, die Vorstellung des Erzfeinds zwei (Kriege und Feldzüge nicht)
// S.wechselT setzt nur doEpoch: Startwelten beginnen auch „frisch“, dort hat aber niemand einen Wechsel erlebt
const nachWechsel=n=>spFrei()&&!S.mp&&S.wechselT===S.epochTurn&&S.turn-S.epochTurn<=n;
// ---------- Nach dem Wechsel höchstens zwei Entscheidungsfenster je Runde. Was wartet, bleibt in seiner Schlange im Spielstand (S.krQ, S.dipQ, F.migQ …) und kommt in den Runden danach ----------
const EV_B={t:-1,n:0},evZahl=()=>{if(EV_B.t!==S.turn){EV_B.t=S.turn;EV_B.n=0;}EV_B.n++;};
const evFriede=p=>p.type==='peace'&&(!p.to||p.to===S.player);
// eilig: Friedensangebote, Krisen und Putsch haben Fristen, sie bekommen ihren Platz vor allem anderen
function evFrei(schon,eilig){if(!nachWechsel(12))return true;const d=S.turn-S.epochTurn;if(d<1)return false;const E=eilig?0:((S.krQ||[]).length+((S.pk2&&S.pk2.q)||[]).length+(S.props||[]).filter(evFriede).length);return(EV_B.t===S.turn?EV_B.n:0)+(schon||0)+E<(d<=8?2:3);}
// Warteschlange nur so weit leeren, wie Platz ist
function evTeil(Q,schon,holen){if(!nachWechsel(12))return holen();let n=0;while(evFrei((schon||0)+n)&&n<9)n++;if(!n)return[];EV_B.platz=n;const rest=Array.isArray(Q)?Q.splice(n):[],o=holen();if(rest.length)Q.push(...rest);return o;}
