function scenChoice2(act){const Z=S.scen,f=S.player;if(!Z)return;try{scenChoice3(act);}catch(e){console.warn('Geschichte Wahl',e);}
  if(act==='karl_all'){Z.flags.karlmann=1;for(const i of provsOf('belger'))S.prov[i][OWN()]=f;S.armies.filter(a=>a.f==='belger').forEach(a=>{a.f=f;});try{S.fac.belger.alive=false;}catch(e){}try{declareWar('etrusker',f,true);}catch(e){}addLog('Karl übernimmt das Reich seines Bruders.',true,'good');}
  if(act==='karl_share'){Z.flags.karlmann=1;addMod(f,'order',1,20,'Brüderliche Einigung');}
  if(act==='erbe_eins'){Z.flags.erbe=1;addMod(f,'order',-1,10,'Unruhe im Adel');}
  if(act==='erbe_teilen'){Z.flags.erbe=1;Z.flags.erbe_teilen=1;const L=provsOf(f).filter(pi=>!isCapProv(pi));const n=Math.floor(L.length/3);const sl='belger';const F=S.fac[sl];F.alive=true;F.born=true;F.people='karlmann';applyPeople(sl);L.slice(-n).forEach(pi=>S.prov[pi][OWN()]=sl);const d=dip(f,sl);d.st='ally';d.rel=60;addLog(`Das Reich wird geteilt: ${n} Orte gehen an einen Sohn.`,true,'info');}
  if(act==='normandie_ja'){Z.flags.normandie=1;const NI=[];for(const id of ['kaleter','lexovier']){const i=PI[id];if(i!=null){const fo=S.prov[i].owner;S.prov[i][OWN()]=f;NI.push([i,fo]);}}try{for(const a of S.armies.slice()){const nj=NI.find(x=>x[0]===a.p&&a.f!==f&&a.f===x[1]);if(!nj)continue;if(a.st==='belagern')liftSiege(a);const seen=new Set([a.p]);let q=[a.p],back=null;while(q.length&&back==null){const nx=[];for(const c of q)for(const n of ADJ[c]){if(seen.has(n)||isSeaLink(c,n))continue;seen.add(n);if(S.prov[n].owner===a.f){back=n;break;}nx.push(n);}q=nx;}if(back!=null){a.p=back;a.pos=null;a.mp=0;}}}catch(e){console.warn('Normandie Heere',e);}try{const d=dip(f,'arverner');d.st='peace';d.truce=10;}catch(e){}}
  if(act==='normandie_nein'){Z.flags.normandie=1;S.fac[f].gold+=400;Z.flags.beute=(Z.flags.beute||0)+400;}
  if(act==='mikla_garde'){Z.flags.miklagard=1;const c=capitalOf(f);if(c!=null)scenArmy(f,c,[['sword','varanger'],['sword','varanger']],'Harald Hardrada');S.fac[f].gold+=400;}
  if(act==='mikla_handel'){Z.flags.miklagard=1;addMod(f,'tax',0.1,30,'Handel mit Miklagard');}
  if(act==='island'){if(S.fac[f].gold>=300){S.fac[f].gold-=300;Z.flags.island=1;scenFame(f,20);addLog('Siedler gründen Höfe auf Island und in Grönland.',true,'good');}else toast('Zu wenig Gold');}
  if(act==='vinland_island'){if(S.fac[f].gold>=700){S.fac[f].gold-=700;Z.flags.island=1;Z.flags.vinland=1;scenFame(f,50);addLog('Siedler gründen Höfe auf Island und in Grönland, und ein Langschiff erreicht Vinland. Eine kleine Siedlung entsteht am Rand der Welt.',true,'good');}else toast('Zu wenig Gold');}
  if(act==='vinland'){if(S.fac[f].gold>=400){S.fac[f].gold-=400;Z.flags.vinland=1;scenFame(f,30);addLog('Ein Langschiff erreicht Vinland. Eine kleine Siedlung entsteht am Rand der Welt.',true,'good');}else toast('Zu wenig Gold');}}

/* ===================== ZWEITE SIEDLUNGEN: neue Städte beim Epochenwechsel ===================== */
// Je Provinz höchstens eine zweite Stadt: entweder eine Neugründung oder die alte Stadt, wenn die Hauptstadt der Provinz eine neue ist.
const TOWNS={ubier:[1,'Aachen'],insubrien:[1,'Pavia'],byzacena:[2,'Sousse'],venetien:[2,'Padua'],volubilis:[2,'Meknes'],arretium:[2,'Arezzo'],pannonien:[2,'Pressburg'],hedschas:[2,'Dschidda'],
  carpetaner:[3,'Toledo'],svear:[3,'Uppsala'],semnonen:[3,'Brandenburg'],friesen:[3,'Utrecht'],nordalbingien:[2,'Lübeck'],ilmen:[4,'Nowgorod'],olbia:[4,'Otschakow']};
function townOf(pi){const d=PROV_DEF[pi],T=d&&TOWNS[d.id];return T&&S&&ep()>=T[0]&&isAct(pi)?T[1]:null;}
const TOWNG=new THREE.Group(),TOWNL=[];let TOWNSIG='';
function townGeo(seed){const P=[],wall='#cdbb9a',roof='#8a5a3c',dk='#5a4a3a';let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280;};
  for(let k=0;k<7;k++){const a=k*0.9+r()*0.5,d=0.02+0.045*r(),x=Math.cos(a)*d,z=Math.sin(a)*d,w=0.022+0.012*r(),hh=0.016+0.01*r(),ry=r()*3;
    P.push(part(PG.box,x,hh/2,z,w,hh,w*0.8,k%3?wall:'#bfa98a',ry),part(PG.roof,x,hh+0.008,z,w*1.05,0.016,w*0.85,k%2?roof:'#9a6a46',ry));}
  P.push(part(PG.box,0,0.03,0,0.014,0.06,0.014,'#b8a582'),part(PG.roof,0,0.068,0,0.018,0.02,0.018,dk));
  return kitGeo(P);}
function syncTowns(){if(!S)return;const L=[];for(let i=0;i<PROV_DEF.length;i++){const n=townOf(i);if(n&&isKnown(i)&&CAP[i])L.push(i);}const sig=L.join(',')+'|'+ep();if(sig===TOWNSIG)return;TOWNSIG=sig;
  for(const m of TOWNG.children.slice()){m.geometry.dispose();TOWNG.remove(m);}while(TOWNL.length){const x=TOWNL.pop();x.el.remove();}
  if(!TOWNG.parent)scene.add(TOWNG);
  for(const i of L){const c=CAP[i],T=PROV_TILES[i]||[];let best=null,bd=1e9;for(const t of T){const r=Math.hypot(t.x-c.x,t.z-c.z);if(r<0.85)continue;const d=Math.abs(r-1.0);if(d<bd&&pidAt(t.x,t.z)===i&&heightAt(t.x,t.z)>0.02){bd=d;best=t;}}if(!best)continue;
    const m=new THREE.Mesh(townGeo(i*7+3),KITMAT);const y=heightAt(best.x,best.z);m.position.set(best.x,y,best.z);m.scale.setScalar(.5);TOWNG.add(m);
    const el=document.createElement('div');el.className='plabel town';el.textContent=townOf(i);labelsEl.appendChild(el);TOWNL.push({el,x:best.x,y:y+0.22,z:best.z,pi:i});}
  needRender=3;}

/* ===================== HAUPTSYSTEM JE EPOCHE ===================== */
// Antike: Eingliedern · Völkerwanderung: Wanderzüge · Mittelalter: Heerfolge · Frühe Neuzeit: stehendes Heer · Napoleonisch: Massenaushebung
// --- Antike: Eroberte Provinzen sind erst Bundesgenossen ---
const integOf=pi=>{const P=S.prov[pi];return P&&P.integ!=null&&ep()===0?P.integ:null;};
function integRound(){const e=ep();for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(!isAct(i))continue;const o=P.owner;
  if(e===0&&P.own0!=null&&o!==P.own0&&o!=='frei'&&o!=='horde')P.integ=0;
  if(P.own0!=null&&o!==P.own0){scenFame(o,8);try{relConq(o,i);}catch(e){}}
  if(o==='frei'||e>0)P.integ=null;
  P.own0=o;
  if(P.integ!=null){P.integ+=8+(roadLv(i)>0?4:0)+(P.b.temple>0?4:0);if(P.integ>=100){P.integ=null;if(o===S.player)addLog(`${PROV_DEF[i].name} ist jetzt Kernland. Volle Steuern.`,true,'good');}}}}
function integHtml(pi){const eb=eroOrtHtml(pi);if(eb)return eb;const v=integOf(pi);if(v==null||S.prov[pi].owner!==S.player||typeof bgOn==='function'&&bgOn(pi))return'';
  return`<p class="note" style="color:var(--bronze-hi)">Frisch erobert: Eingliederung ${Math.round(v)} %. Bis 100 % nur halbe Steuern. Straßenstation und Tempel beschleunigen es.</p>`;}
// --- Völkerwanderung: Wanderzüge bitten um Land ---
const MIG_FOLK=['Goten','Vandalen','Sueben','Alanen','Burgunder','Langobarden','Heruler','Gepiden','Sachsen','Angeln','Slawen','Awaren','Bulgaren'];
function migTarget(f){const fr=frontierOf(f).filter(pi=>isAct(pi));if(!fr.length)return null;return fr[Math.floor(Math.random()*fr.length)];}
function migAccept(f,pi,folk){const roles=['sword','spear','missile'];try{createArmy(f,pi,roles,1);}catch(e){}const P=S.prov[pi];P.unrest=Math.min(8,(P.unrest||0)+2);P.uw='Ansiedlung';P.pop=(P.pop||1)*1.04;
  if(f===S.player)addLog(`Die ${folk} siedeln in ${PROV_DEF[pi].name} als Föderaten. Ein Heer steht bereit, der Ort ist unruhig.`,true,'info');}
function migRefuse(f,pi,folk){const P=S.prov[pi],strong=P.gar>=6||S.armies.some(a=>a.f===f&&a.p===pi&&a.units.length>=3);
  if(strong){addMod(f,'order',1,5,'Wanderzug abgewiesen');if(f===S.player)addLog(`Die ${folk} ziehen weiter. Die Grenze in ${PROV_DEF[pi].name} hat gehalten.`,true,'good');return true;}
  const loss=Math.min(S.fac[f].gold,Math.round(60*EPOCH_COST[ep()]));S.fac[f].gold-=loss;try{popProv(pi,0.9);}catch(e){P.pop*=0.9;}
  if(f===S.player)addLog(`Die ${folk} plündern ${PROV_DEF[pi].name}: −${loss} Gold, Bevölkerung −10 %.`,true,'bad');return false;}
function migRound(){if(ep()!==1)return;for(const f of PLAYABLE){if(!alive(f)||f==='horde')continue;const F=S.fac[f];if(F.migT==null)F.migT=S.turn+4+Math.floor(Math.random()*6);if(S.turn<F.migT)continue;
  F.migT=S.turn+Math.round((6+Math.floor(Math.random()*5))/(isHumanP(f)?epF('mig'):1));const pi=migTarget(f);if(pi==null)continue;const folk=MIG_FOLK[Math.floor(Math.random()*MIG_FOLK.length)];
  if(isHumanP(f)){(F.migQ=F.migQ||[]).push({pi,folk});continue;}
  if(Math.random()<0.5)migAccept(f,pi,folk);else migRefuse(f,pi,folk);}}
function migEvents(f){const F=S.fac[f],out=[];if(!F||!F.migQ||!F.migQ.length)return out;if(ep()!==1){F.migQ=[];return out;}for(const m of F.migQ.splice(0)){if(S.prov[m.pi].owner!==f)continue;
  out.push({E:{id:'mig',img:'ev_wanderzug',eb:'Völkerwanderung · Wanderzug',title:()=>`Die ${m.folk} bitten um Land`,text:()=>`Ein Zug der ${m.folk} steht an der Grenze von ${PROV_DEF[m.pi].name}: Männer, Frauen, Wagen und Vieh. Ihre Anführer bitten um Land, gegen Heerfolge. Weist du sie ab, versuchen sie es mit Gewalt.`,
    opts:[{label:'Als Föderaten aufnehmen',desc:()=>'Sofort ein Heer aus drei Einheiten dort, Bevölkerung +4 %, Unruhe +2 im Ort',fx:ff=>{migAccept(ff,m.pi,m.folk);return null;}},
      {label:'Abweisen',desc:()=>`Bei starker Garnison (6+) oder eigenem Heer ziehen sie weiter (Ordnung +1). Sonst Plünderung: Gold und 10 % Bevölkerung`,fx:ff=>{migRefuse(ff,m.pi,m.folk);return null;}}]},ctx:{pi:m.pi}});}
  return out;}
// --- Mittelalter: Heerfolge der Lehnsleute ---
const HF_CD=10,HF_DUR=12;
function hfReady(f){return fiefsOf(f).length>0&&(S.fac[f].hfT==null||S.turn>=S.fac[f].hfT+HF_CD);}
function heerfolge(f){if(!hfReady(f))return 0;const F=S.fac[f];F.hfT=S.turn;const c=capitalOf(f);if(c==null)return 0;let n=0,ref=0;
  for(const pi of fiefsOf(f)){const loyal=!polOn(f)||polOf(f).adel>=30||Math.random()<0.5;if(loyal)n++;else{ref++;const P=S.prov[pi];P.unrest=Math.min(8,(P.unrest||0)+1);}}
  n=Math.min(armyMax(f),n);if(n>0){const a=createArmy(f,c,Array(n).fill('cav'),1);a.levy=S.turn+HF_DUR;a.name='Lehnsaufgebot';}
  if(f===S.player)addLog(`Heerfolge: ${n} Lehnsleute reiten mit ihren Rittern nach ${PROV_DEF[c].name}${ref?`, ${ref} verweigern`:''}. Kein Sold, nach ${HF_DUR} Runden ziehen sie heim.`,true,n?'good':'bad');return n;}
function levyRound(){for(const a of S.armies.slice()){if(a.levy!=null&&S.turn>=a.levy){if(a.f===S.player&&a.units.length)addLog(`${a.name||'Das Lehnsaufgebot'} zieht heim.`,true,'info');a.units=[];}}removeEmpty();
  for(const f of PLAYABLE)if(alive(f)&&!isHumanP(f)&&f!=='horde')try{aiMil(f);}catch(e){console.warn('Heerwesen KI',e);}}
// --- Frühe Neuzeit: stehendes Heer mit Drill ---
function drillRound(){if(ep()<3)return;for(const a of S.armies){const F=S.fac[a.f];if(!F||F.gold<0||a.levy!=null)continue;if(S.prov[a.p]&&S.prov[a.p].owner===a.f)for(const u of a.units)u.xp=Math.min(1000,(u.xp||0)+3);}}
// --- Napoleonisch: Nationalgefühl und Massenaushebung ---
const natOf=f=>{const F=S.fac[f];if(F.nat==null)F.nat=50;return F.nat;};
function natChange(f,d){if(ep()<4||!S.fac[f])return;S.fac[f].nat=clamp(natOf(f)+d,0,100);}
function natRound(){if(ep()<4)return;for(const f of PLAYABLE){if(!alive(f))continue;const v=natOf(f);S.fac[f].nat=v+(v<50?1:v>50?-0.5:0);
}}
const leveeN=f=>clamp(Math.floor(provsOf(f).length/4),1,10);
function levee(f){if(ep()<4||natOf(f)<60)return 0;const c=capitalOf(f);if(c==null)return 0;let n=leveeN(f);const tot=n;
  while(n>0){const k=Math.min(armyMax(f),n);const a=createArmy(f,c,Array(k).fill('spear'),1);a.name='Volksheer';n-=k;}
  S.fac[f].nat=natOf(f)-40;addMod(f,'order',-1,10,'Massenaushebung');
  if(f===S.player)addLog(`Massenaushebung: ${tot} Einheiten Volksheer sammeln sich in ${PROV_DEF[c].name}. Ordnung −1 für 10 Runden.`,true,'good');return tot;}
// ---------- Heeresverfassung je Kultur und Epoche (Heer Phase 2): je 1 passive Wirkung + 1 Aufgebot/Handlung ----------
// Die alten Epochen-Aufgebote (Heerbann, Heerfolge, Massenaushebung, Tümen) gehen hier auf; Drill (ab Ep. 3) und Ehrentitel bleiben allgemein.
const MIL_LV=(f,lo,hi,k)=>clamp(Math.floor(provsOf(f).length/(k||4)),lo,hi);
function milLevy(f,roles,n,dur,name){const c=capitalOf(f);if(c==null||n<=0)return 0;let left=n,i=0;
  while(left>0){const k=Math.min(armyMax(f),left);const L=[];for(let j=0;j<k;j++)L.push(roles[(i++)%roles.length]);const a=createArmy(f,c,L,1);a.levy=S.turn+dur;a.name=name;left-=k;}
  if(f===S.player)addLog(`${name}: ${n} Einheiten sammeln sich in ${PROV_DEF[c].name}. Kein Sold, nach ${dur} Runden ziehen sie heim.`,true,'good');return n;}
function milHire(f,roles,mul,name){const c=capitalOf(f);if(c==null)return 0;const cost=Math.round(roles.reduce((s,r)=>s+unitStat(f,r).cost,0)*mul*ruest(f));if(S.fac[f].gold<cost)return 0;
  S.fac[f].gold-=cost;const a=createArmy(f,c,roles.slice(0,armyMax(f)),1);a.name=name;if(f===S.player)addLog(`${name}: ${roles.length} Einheiten stehen in ${PROV_DEF[c].name} bereit · ${cost} Gold.`,true,'good');return roles.length;}
const milHireCost=(f,roles,mul)=>Math.round(roles.reduce((s,r)=>s+unitStat(f,r).cost,0)*mul*ruest(f));
const MIL_SYS={
  buerger:{n:'Bürgeraufgebot',d:'Freie Bürger und Bauern stellen sich selbst ihre Waffen. Wer Land hat, zieht mit.',pas:{t:'Speerträger ausheben 10 % billiger',rec:{spear:-0.1}},
    act:{n:'Bürger aufbieten',t:f=>`${MIL_LV(f,2,6)} Einheiten Speerträger ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['spear'],MIL_LV(f,2,6),6,'Bürgeraufgebot')}},
  legion:{n:'Legion',d:'Berufssoldaten mit Drill, Marschlager und langer Dienstzeit. Rom zahlt, dafür kämpfen sie geschlossen.',pas:{t:'Nahkampf-Einheiten +5 % Kampfkraft',atk:{sword:0.05}},
    act:{n:'Legion ausheben',t:f=>`4 Einheiten Nahkampf zum halben Preis (${milHireCost(f,['sword','sword','sword','sword'],0.5)} Gold), mit Sold`,cd:15,cost:f=>milHireCost(f,['sword','sword','sword','sword'],0.5),run:f=>milHire(f,['sword','sword','sword','sword'],0.5,'Neue Legion')}},
  phalanx:{n:'Phalanx und Hetairoi',d:'Die Bürger stehen als Phalanx, der Adel reitet als Gefährten des Königs.',pas:{t:'Speerträger +6 % Kampfkraft',atk:{spear:0.06}},
    act:{n:'Hetairoi rufen',t:()=>'2 Einheiten Reiterei ohne Sold für 6 Runden',cd:14,run:f=>milLevy(f,['cav'],2,6,'Hetairoi')}},
  heerbann:{n:'Heerbann',d:'Jeder freie Mann ist zur Heerfahrt verpflichtet. Im Frühjahr ruft der König, im Herbst geht man heim.',pas:{t:'Im eigenen Land +5 % Kampfkraft',home:0.05},
    act:{n:'Heerbann aufbieten',t:f=>`${clamp(Math.floor(provsOf(f).length/3),2,8)} Einheiten freier Bauern ohne Sold, nur im Frühjahr, für 3 Runden`,ready:f=>hbReady(f),why:()=>'nur im Frühjahr',run:f=>heerbann(f)}},
  lehen:{n:'Lehnsaufgebot',d:'Lehnsleute schulden dem Herrn Heerfolge mit ihren Rittern. Unzufriedener Adel bleibt zu Hause.',pas:{t:'Reiterei +5 % Kampfkraft',atk:{cav:0.05}},
    act:{n:'Heerfolge rufen',t:f=>`je Lehen eine Ritter-Einheit ohne Sold für ${HF_DUR} Runden (${fiefsOf(f).length} Lehen)`,ready:f=>hfReady(f),why:f=>fiefsOf(f).length?'noch nicht wieder':'vergib zuerst Lehen',run:f=>heerfolge(f)}},
  condottieri:{n:'Condottieri',d:'Die Städte kaufen ihren Krieg bei Söldnerführern. Die Bürger zahlen, statt zu kämpfen.',pas:{t:'Kriegsmüdigkeit steigt 25 % langsamer',ww:-0.25},
    act:{n:'Condottiere anwerben',t:f=>`3 Einheiten Nahkampf und 1 Reiterei sofort, ohne Rekrutierungsplatz (${milHireCost(f,['sword','sword','sword','cav'],1.3)} Gold), mit Sold`,cd:8,cost:f=>milHireCost(f,['sword','sword','sword','cav'],1.3),run:f=>milHire(f,['sword','sword','sword','cav'],1.3,'Condotta')}},
  stehend:{n:'Stehendes Heer',d:'Bezahlte Regimenter in Kasernen, gedrillt im Frieden. Teuer, aber jederzeit bereit.',pas:{t:'Fernkampf +4 % Kampfkraft (Drill +3 Erfahrung je Runde gilt ohnehin ab dieser Epoche)',atk:{missile:0.04}},
    act:{n:'Rekrutenjahrgang einziehen',t:()=>'In allen eigenen Orten diese Runde +1 Aushebung',cd:10,run:f=>{let n=0;for(const pi of provsOf(f)){const P=S.prov[pi];P.rec=(P.rec||0)+1;n++;}if(f===S.player)addLog(`Rekrutenjahrgang: ${n} Orte haben einen zusätzlichen Rekrutierungsplatz.`,true,'good');return n;}}},
  levee:{n:'Massenaushebung',d:'Die Nation unter Waffen: Wehrpflicht, Volksheere, Begeisterung. Nationalgefühl trägt den Krieg.',pas:{t:'Speerträger und Fernkampf ausheben 10 % billiger',rec:{spear:-0.1,missile:-0.1}},
    act:{n:'Massenaushebung',t:f=>`${leveeN(f)} Einheiten Volksheer, kostet 40 Nationalgefühl und Ordnung −1 für 10 Runden (ab Nationalgefühl 60)`,ready:f=>ep()>=4&&natOf(f)>=60,why:()=>'Nationalgefühl unter 60',run:f=>levee(f)}},
  tumen:{n:'Tümen',d:'Das Heer der Steppe ist in Zehner, Hunderter und Tausender geordnet. Jeder Krieger reitet mit mehreren Pferden.',pas:{t:'Heere mit mindestens 70 % Reiterei haben keine Versorgungsverluste'},
    act:{n:'Nerge-Jagd ausrufen',t:f=>`${MIL_LV(f,3,6,5)} Einheiten Reiterei ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['cav'],MIL_LV(f,3,6,5),6,'Nerge-Aufgebot')}},
  iqta:{n:'Iqta-Reiterei',d:'Reiterführer erhalten die Steuern eines Landstrichs und stellen dafür gerüstete Reiter.',pas:{t:'Sold der Reiterei −10 %',upk:{cav:-0.1}},
    act:{n:'Iqta-Reiter rufen',t:f=>`${MIL_LV(f,2,6)} Einheiten Reiterei ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['cav'],MIL_LV(f,2,6),6,'Iqta-Reiter')}},
  kapikulu:{n:'Kapıkulu-Heer',d:'Die Sklaven der Pforte: Janitscharen zu Fuß und Sipahi des Hofes, besoldet direkt vom Sultan.',pas:{t:'Fernkampf +6 % Kampfkraft',atk:{missile:0.06}},
    act:{n:'Ocak einberufen',t:f=>`3 Einheiten Fernkampf zum halben Preis (${milHireCost(f,['missile','missile','missile'],0.5)} Gold), mit Sold`,cd:15,cost:f=>milHireCost(f,['missile','missile','missile'],0.5),run:f=>milHire(f,['missile','missile','missile'],0.5,'Janitscharen-Ocak')}},
  samurai:{n:'Samurai-Gefolge',d:'Jeder Daimyō führt sein Gefolge aus Samurai und Ashigaru in den Krieg.',pas:{t:'Nahkampf +5 % Kampfkraft',atk:{sword:0.05}},
    act:{n:'Daimyō-Aufgebot',t:f=>`${MIL_LV(f,2,6)} Einheiten Nahkampf und Fernkampf ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['sword','missile'],MIL_LV(f,2,6),6,'Daimyō-Aufgebot')}},
  banner:{n:'Militärkolonien',d:'Soldatenbauern an den Grenzen bestellen ihre Felder und greifen im Krieg zu den Waffen (Tuntian).',pas:{t:'Speerträger und Fernkampf ausheben 10 % billiger',rec:{spear:-0.1,missile:-0.1}},
    act:{n:'Grenzaufgebot',t:f=>`${MIL_LV(f,2,6)} Einheiten Speerträger und Fernkampf ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['spear','missile'],MIL_LV(f,2,6),6,'Grenzaufgebot')}},
  mansab:{n:'Rajputen und Mansabdari',d:'Rangträger des Hofes halten Reiter nach ihrem Rang, die Rajputen-Fürsten folgen mit ihren Clans.',pas:{t:'Reiterei +5 % Kampfkraft',atk:{cav:0.05}},
    act:{n:'Rajputen rufen',t:f=>`${MIL_LV(f,2,6)} Einheiten Reiterei ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['cav'],MIL_LV(f,2,6),6,'Rajputen-Aufgebot')}},
  corvee:{n:'Fronaufgebot',d:'Die Dörfer schulden dem König Arbeit und Waffendienst. Der Reis bezahlt das Heer.',pas:{t:'Speerträger ausheben 15 % billiger',rec:{spear:-0.15}},
    act:{n:'Dörfer aufbieten',t:f=>`${MIL_LV(f,2,6,3)} Einheiten Speerträger ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['spear'],MIL_LV(f,2,6,3),6,'Fronaufgebot')}},
  orden:{n:'Kriegerorden',d:'Adler- und Jaguarkrieger steigen durch Taten im Feld auf. Ruhm zählt mehr als Beute.',pas:{t:'Nahkampf +5 % Kampfkraft',atk:{sword:0.05}},
    act:{n:'Kriegerorden rufen',t:()=>'3 Einheiten Nahkampf ohne Sold für 6 Runden',cd:14,run:f=>milLevy(f,['sword'],3,6,'Kriegerorden')}},
  mita:{n:'Mitʼa-Aufgebot',d:'Jede Gemeinschaft schuldet dem Inka Arbeit und Kriegsdienst. Auf den Königsstraßen marschiert das Heer schnell.',pas:{t:'Im eigenen Land +10 Bewegung',mp:10},
    act:{n:'Mitʼa aufbieten',t:f=>`${MIL_LV(f,2,6,3)} Einheiten Speerträger ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['spear'],MIL_LV(f,2,6,3),6,'Mitʼa-Aufgebot')}},
  habesha:{n:'Aufgebot der Ras',d:'Die Provinzfürsten (Ras) führen ihre Krieger zum Negus. Wer im eigenen Land kämpft, kämpft für Kirche und Krone.',pas:{t:'Im eigenen Land +5 % Kampfkraft',home:0.05},
    act:{n:'Ras rufen',t:f=>`${MIL_LV(f,2,6)} Einheiten Speerträger und Reiterei ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['spear','spear','cav'],MIL_LV(f,2,6),6,'Aufgebot der Ras')}},
  sahel:{n:'Reiteradel der Savanne',d:'Gepanzerte Reiter auf Pferden aus dem Norden sind der Stolz des Mansa.',pas:{t:'Sold der Reiterei −15 %',upk:{cav:-0.15}},
    act:{n:'Reiteradel rufen',t:f=>`${MIL_LV(f,2,6)} Einheiten Reiterei ohne Sold für 6 Runden`,cd:14,run:f=>milLevy(f,['cav'],MIL_LV(f,2,6),6,'Reiteradel')}},
  bund:{n:'Kriegerbund',d:'Junge Krieger schließen sich für einen Kriegszug zusammen. Sie kennen jeden Pfad im Wald.',pas:{t:'Im eigenen Land +5 % Kampfkraft',home:0.05},
    act:{n:'Kriegerbund rufen',t:()=>'3 Einheiten Fernkampf ohne Sold für 5 Runden',cd:12,run:f=>milLevy(f,['missile'],3,5,'Kriegerbund')}},
};
const MIL_IT=/venedig|genua|florenz|mailand|pisa|siena|neapel|kirchenstaat|papst/i;
function milDocId(f){const e=ep(),r=techRegion(f),cul=facCul(f),nm=f+' '+facPid(f)+' '+((FACTIONS[f]||{}).name||'');
  if(r==='or'&&e>=3&&/osman/i.test(nm))return'kapikulu';
  if(cul==='steppe')return r==='or'&&e>=1?'iqta':'tumen';
  if(r==='jp')return e>=1?'samurai':'buerger';if(r==='cn'||r==='ko')return'banner';if(r==='in')return e>=1?'mansab':'buerger';if(r==='sea')return'corvee';
  if(r==='meso')return'orden';if(r==='and')return'mita';if(r==='na')return'bund';
  if(r==='af')return cul==='habescha'?'habesha':'sahel';
  if(r==='or')return e>=1?'iqta':'buerger';
  if(e===0){if(/^rom|römer|roemer/i.test(nm)||cul==='latein')return'legion';if(cul==='griechisch')return'phalanx';if(['germ','germanisch','keltisch','nordisch','slawisch'].includes(cul))return'heerbann';return'buerger';}
  if(e===1)return'heerbann';if(e===2)return MIL_IT.test(nm)?'condottieri':'lehen';if(e===3)return MIL_IT.test(nm)?'condottieri':'stehend';return'levee';}
let MILC={t:-1,e:-1,m:{}};
function milDoc(f){if(!S||!S.fac[f]||f==='horde'||f==='frei')return null;if(MILC.t!==S.turn||MILC.e!==ep())MILC={t:S.turn,e:ep(),m:{}};let id=MILC.m[f];if(id===undefined){try{id=milDocId(f);}catch(e){id=null;}MILC.m[f]=id;}return id?Object.assign({id},MIL_SYS[id]):null;}
function milAtk(a,role){const D=milDoc(a.f);if(!D)return 0;let v=(D.pas.atk&&D.pas.atk[role])||0;if(D.pas.home&&S.prov[a.p]&&S.prov[a.p].owner===a.f&&!a.boat)v+=D.pas.home;return v;}
function milRec(f,role){const D=milDoc(f);return D&&D.pas.rec&&D.pas.rec[role]||0;}
function milUpk(f,role){const D=milDoc(f);return D&&D.pas.upk&&D.pas.upk[role]||0;}
function milMp(a){const D=milDoc(a.f);return D&&D.pas.mp&&!a.boat&&S.prov[a.p]&&S.prov[a.p].owner===a.f?D.pas.mp:0;}
function milWw(f){const D=milDoc(f);return D&&D.pas.ww||0;}
function milCd(f,D){const F=S.fac[f],t=(F.milT||{})[D.id];return t==null?0:Math.max(0,t+(D.act.cd||0)-S.turn);}
function milReady(f){const D=milDoc(f);if(!D||!D.act)return{ok:false,why:''};const A=D.act;
  if(A.ready){const ok=!!A.ready(f);return{ok,why:ok?'':(A.why?A.why(f):'noch nicht bereit')};}
  const cd=milCd(f,D);if(cd>0)return{ok:false,why:`wieder in ${cd} ${cd===1?'Runde':'Runden'}`};
  if(A.cost&&S.fac[f].gold<A.cost(f))return{ok:false,why:'zu wenig Gold'};if(A.can&&!A.can(f))return{ok:false,why:A.no||'gerade nicht möglich'};return{ok:true,why:''};}
function milAct(f){const D=milDoc(f);if(!D||!milReady(f).ok)return 0;let n=0;try{n=D.act.run(f)||0;}catch(e){console.warn('Heerwesen',e);}if(n){const F=S.fac[f];(F.milT=F.milT||{})[D.id]=S.turn;}return n;}
// KI: Aufgebot nur im Krieg, vorsichtig
function aiMil(f){if(isHumanP(f)||f==='horde'||S.scen)return;const D=milDoc(f);if(!D||!D.act)return;if(!rivals(f).some(x=>atWar(f,x)&&x!=='horde'))return;
  if(D.act.cost&&S.fac[f].gold<D.act.cost(f)+150)return;if(milReady(f).ok&&Math.random()<0.25)milAct(f);}
function milHtml(f){const D=milDoc(f);if(!D)return'';const R=milReady(f);
  return`<div class="milsys"><p><b>Heerwesen: ${esc(D.n)}.</b> ${esc(D.d)}</p><p class="note">Dauerhaft: ${esc(D.pas.t)}.${D.act?` Handlung: ${esc(D.act.n)} – ${esc(D.act.t(f))}.`:''}</p>${D.act?`<div class="row"><button class="btn" id="milBtn"${R.ok?'':' disabled'}>${esc(D.act.n)}${R.ok?'':` (${esc(R.why)})`}</button></div>`:''}</div>`;}
function milWire(){const b=$('#milBtn');if(b)b.onclick=()=>{const D=milDoc(S.player),n=milAct(S.player);AUDIO.sfx(n?'horn':'error');refreshOwnership();refresh();if(n)toast(`${D.act.n}: ${n} ${D.id==='stehend'?'Provinzen':'Einheiten'}`);else toast('Gerade nicht möglich');openOverview();};}
// ---------- Vermächtnisse: Freischaltungen aus gewonnenen Geschichten (nur Endlosspiel) ----------
// Bronze: legendärer Feldherr erscheint (passende Kultur, Epoche der Geschichte oder die nächste) · Silber: dazu eine Reliquie · Gold: dazu eine Leibgarde
const SC_LEG={
  caesar:{h:'Gaius Iulius Caesar',cul:['latein'],tr:['taktiker','sieggewohnt'],r:{n:'Adler der Zehnten Legion',d:'Angriff aller Heere +4 %',k:'atk',v:0.04}},
  hannibal:{h:'Hannibal Barkas',cul:['punisch','iberisch','berber'],tr:['taktiker','schnell'],r:{n:'Schatz der Barkiden',d:'Steuern +5 %',k:'tax',v:0.05}},
  kleopatra:{h:'Kleopatra VII.',cul:['aegyptisch','griechisch'],tr:['beliebt','sparsam'],r:{n:'Rollen aus Alexandria',d:'Forschung +6 %',k:'rp',v:0.06}},
  karl:{h:'Karl der Große',cul:['germanisch','latein','keltisch'],tr:['ausbilder','standhaft'],r:{n:'Reichskrone',d:'Ordnung +1 in allen Orten',k:'order',v:1}},
  wikinger:{h:'Ragnar Lodbrok',cul:['nordisch','germanisch','britisch'],tr:['ungestuem','pluenderer'],r:{n:'Drachenkopf vom Langschiff',d:'Angriff aller Heere +3 %',k:'atk',v:0.03}},
  kaleb:{h:'Kaleb von Aksum',cul:['habescha','afrikanisch','arabisch'],tr:['standhaft','beliebt'],r:{n:'Stele von Aksum',d:'Ordnung +1 in allen Orten',k:'order',v:1}},
  harun:{h:'Harun ar-Raschid',cul:['arabisch','persisch','semitisch'],tr:['sparsam','taktiker'],r:{n:'Bücher aus dem Haus der Weisheit',d:'Forschung +6 %',k:'rp',v:0.06}},
  saladin:{h:'Saladin',cul:['arabisch','semitisch','aegyptisch','kaukasisch'],tr:['reiter','beliebt'],r:{n:'Schwert des Sultans',d:'Verteidigung aller Heere +4 %',k:'def',v:0.04}},
  mongolen:{h:'Dschingis Khan',cul:['steppe'],tr:['reiter','schnell'],r:{n:'Paiza des Großkhans',d:'Handel +6 %',k:'trade',v:0.06}},
  mansa:{h:'Mansa Musa',cul:['afrikanisch','berber'],tr:['sparsam','beliebt'],r:{n:'Gold von Mali',d:'Steuern +6 %',k:'tax',v:0.06}},
  venedig:{h:'Enrico Dandolo',cul:['latein','griechisch'],tr:['belagerer','sparsam'],r:{n:'Siegel des Arsenals',d:'Bauen 8 % billiger',k:'build',v:0.08}},
  suleiman:{h:'Süleyman der Prächtige',cul:['griechisch','steppe','arabisch','thrakisch'],tr:['staedte','ingenieur'],r:{n:'Kanun-Kodex',d:'Ordnung +1 in allen Orten',k:'order',v:1}},
  kastilien:{h:'Gonzalo Fernández de Córdoba',cul:['iberisch','latein'],tr:['taktiker','ausbilder'],r:{n:'Schlüssel von Granada',d:'Angriff aller Heere +4 %',k:'atk',v:0.04}},
  portugal:{h:'Vasco da Gama',cul:['iberisch','latein'],tr:['schnell','sparsam'],r:{n:'Astrolab der Karavelle',d:'Handel +8 %',k:'trade',v:0.08}},
  akbar:{h:'Akbar der Große',cul:['indisch','persisch'],tr:['beliebt','staedte'],r:{n:'Edikt der Toleranz',d:'Ordnung +1 in allen Orten',k:'order',v:1}},
  pachacutec:{h:'Pachacútec',cul:['indigen'],tr:['ingenieur','standhaft'],r:{n:'Quipu des Reiches',d:'Forschung +6 %',k:'rp',v:0.06}},
  ostindien:{h:'Robert Clive',cul:['britisch','germanisch'],tr:['ungestuem','pluenderer'],r:{n:'Kompaniesiegel',d:'Handel +8 %',k:'trade',v:0.08}},
  usa:{h:'George Washington',cul:['britisch','keltisch'],tr:['standhaft','beliebt'],r:{n:'Unabhängigkeitserklärung',d:'Ordnung +1 in allen Orten',k:'order',v:1}},
  napoleon:{h:'Napoleon Bonaparte',cul:['keltisch','latein','germanisch'],tr:['taktiker','sieggewohnt'],r:{n:'Code civil',d:'Steuern +5 %, Ordnung +0,5',k:'tax',v:0.05,k2:'order',v2:0.5}}};
const SC_RANKS=['Bronze','Silber','Gold'];
function legWins(){try{return JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};}catch(e){return{};}}
function legOff(){try{return new Set(JSON.parse(localStorage.getItem('imperium.legOff')||'[]'));}catch(e){return new Set();}}
function legActive(){const W=legWins(),off=legOff(),o={};for(const k in SC_LEG)if(W[k]&&!off.has(k))o[k]=W[k];return o;}
function legCulTxt(L){return L.cul.map(c=>CULT[c]?CULT[c].n[Math.min(4,(SCEN_EP(L)))]:c).filter((x,i,a)=>a.indexOf(x)===i).join(', ');}
function SCEN_EP(L){for(const k in SC_LEG)if(SC_LEG[k]===L)return SCEN[k]?SCEN[k].ep:0;return 0;}
function legacyInit(){if(!S||S.scen)return;const A=legActive();S.leg={on:A,done:{}};
  // Reliquien mit gleichem Effekt stapeln abnehmend: stärkste voll, zweite halb, weitere ein Viertel; Ordnung höchstens +2
  const R={};for(const k in A){const L=SC_LEG[k],ri=SC_RANKS.indexOf(A[k]);if(ri>=1&&L.r){(R[L.r.k]=R[L.r.k]||[]).push([L.r.v,L.r.n]);if(L.r.k2)(R[L.r.k2]=R[L.r.k2]||[]).push([L.r.v2,L.r.n]);}}
  for(const key in R){let sum=0;R[key].sort((a,b)=>b[0]-a[0]).forEach(([v,n],i)=>{let w=v*(i===0?1:i===1?0.5:0.25);if(key==='order'){w=Math.min(w,Math.max(0,2-sum));}sum+=w;if(w>0)addMod(S.player,key,Math.round(w*1000)/1000,99999,'Vermächtnis: '+n);});}}
function legacyRound(){if(!S||S.scen||!S.leg||!S.leg.on)return;const f=S.player,cu=facCul(f),e=ep();
  for(const k in S.leg.on){if(S.leg.done[k]||!SCEN[k])continue;const L=SC_LEG[k],e0=SCEN[k].ep;if(!L.cul.includes(cu)||e<e0||e>e0+1)continue;
    const cap=capitalOf(f);if(cap==null)continue;S.leg.done[k]=S.turn;const gold=S.leg.on[k]==='Gold';
    let a=S.armies.filter(x=>x.f===f&&!x.hero).sort((x,y)=>y.units.length-x.units.length)[0];
    if(!a||a.units.length>=armyMax(f)-1)a=createArmy(f,cap,['sword','spear'],1);
    a.gen={n:L.h,lvl:5,xp:GEN_LV[4]||0,tr:L.tr.slice(),e,face:0,leg:k};
    if(gold){for(const r of['sword','cav']){if(a.units.length>=armyMax(f))break;const u=newUnit(f,r);u.xp=400;a.units.push(u);}}
    addLog(`Vermächtnis: ${L.h} tritt in deine Dienste.`,true,'good');
    try{picMsg('sc_'+k,`${L.h} tritt hervor`,`Ein Name, der die Geschichte prägen wird: ${L.h} übernimmt den Befehl über ${a.name||'ein Heer'}. Stufe 5, ${L.tr.map(t=>GEN_TRAITS[t]?GEN_TRAITS[t].n:t).join(' und ')}${gold?', dazu eine erfahrene Leibgarde':''}.`);}catch(err){}}}
function legacyHtml(){const W=legWins(),off=legOff(),ids=Object.keys(SC_LEG).filter(k=>SCEN[k]).sort((a,b)=>(SCEN[a].year||0)-(SCEN[b].year||0)),n=ids.filter(k=>W[k]).length;
  return`<p class="note" style="margin:0 0 8px">${n} von ${ids.length} freigeschaltet. Bronze: der Feldherr erscheint, wenn du ein passendes Volk in seiner Epoche spielst. Silber: dazu eine Reliquie. Gold: dazu eine Leibgarde. Gleiche Reliquien-Effekte zählen abnehmend (stärkste voll, zweite halb, weitere ein Viertel; Ordnung höchstens +2).</p><div class="leggrid">${ids.map(k=>{const L=SC_LEG[k],r=W[k],on=r&&!off.has(k),ri=SC_RANKS.indexOf(r);
    return`<button class="legcard${r?'':' locked'}${on?' on':''}" data-leg="${k}"${r?'':' disabled'}><span class="lgh"><b>${esc(L.h)}</b>${r?`<span class="lgr r${ri}">${r}</span>`:''}</span><small>${r?`${on?'✓ aktiv':'aus'} · ${esc(legCulTxt(L))}`:`Gewinne „${esc(SCEN[k].n)}“`}</small>${r&&ri>=1?`<small class="lgrel">${esc(L.r.n)}: ${esc(L.r.d)}</small>`:r?`<small class="lgrel dim">Reliquie ab Silber</small>`:''}</button>`;}).join('')}</div>`;}
function renderLegacy(){const el=$('#legGrid');if(!el)return;el.innerHTML=legacyHtml();el.querySelectorAll('[data-leg]').forEach(b=>b.onclick=()=>{const k=b.dataset.leg,o=legOff();if(o.has(k))o.delete(k);else o.add(k);try{localStorage.setItem('imperium.legOff',JSON.stringify([...o]));}catch(e){}renderLegacy();});}
function epSysRound(){try{legacyRound();}catch(e){console.warn('Vermächtnis',e);}try{relRound();}catch(e){console.warn('Glaube',e);}try{indGunRound();}catch(e){console.warn('Feuerwaffen',e);}try{amkRound();}catch(e){console.warn('Amerika',e);}try{integRound();}catch(e){console.warn('Eingliedern',e);}try{migRound();}catch(e){console.warn('Wanderzüge',e);}try{levyRound();}catch(e){console.warn('Heerfolge',e);}try{drillRound();}catch(e){console.warn('Drill',e);}try{natRound();}catch(e){console.warn('Nation',e);}try{oasRound();}catch(e){console.warn('Asien',e);}}
// Karte im Reich: das System der aktuellen Epoche
function epSysHtml(){const f=S.player,e=ep();let b='';
  if(e===0){const L=provsOf(f).filter(pi=>integOf(pi)!=null);b=`<p><b>Eingliedern.</b> Eroberte Orte zahlen zuerst halbe Steuern. Jede Runde +8 % Eingliederung, Straßenstation und Tempel je +4 %.</p>${L.length?`<p class="note">${L.map(pi=>`${esc(PROV_DEF[pi].name)} ${Math.round(S.prov[pi].integ)} %`).join(', ')}</p>`:'<p class="note">Alle Orte sind Kernland.</p>'}`;}
  else if(e===1){const t=S.fac[f].migT;b=`<p><b>Wanderzüge.</b> Alle 6 bis 10 Runden bittet ein Volk an deiner Grenze um Land. Aufnehmen bringt ein Heer und Unruhe, Abweisen braucht eine starke Garnison.</p>${t!=null?`<p class="note">Nächster Wanderzug in etwa ${Math.max(0,t-S.turn)} Runden.</p>`:''}`;}
  else if(e===2){const n=fiefsOf(f).length;b=`<p><b>Lehen.</b> Vergebene Lehen binden den Adel. ${n} ${n===1?'Lehen':'Lehen'} vergeben.</p>`;}
  else if(e===3)b=`<p><b>Zeitalter der Regimenter.</b> Bezahlte Heere im eigenen Land gewinnen jede Runde Erfahrung durch Drill. Ausheben ist 15 % billiger, Sold 10 % teurer.</p>`;
  else{const v=Math.round(natOf(f));b=`<p><b>Nationalgefühl ${v} von 100.</b> Siege heben es, Niederlagen senken es.</p>`;}
  try{b+=milHtml(f);}catch(e){console.warn('Heerwesen',e);}
  try{b+=feat3SysHtml();}catch(e){console.warn('Funktionen',e);}
  return`<h3>Zeichen der Zeit: ${esc(EPOCHS[e].name)}</h3>${b}`;}
function epSysWire(){try{milWire();}catch(e){}const h0=$('#hbBtn');if(h0)h0.onclick=()=>{const n=heerbann(S.player);AUDIO.sfx(n?'horn':'error');refreshOwnership();refresh();openOverview();};const h1=$('#hfBtn');if(h1)h1.onclick=()=>{const n=heerfolge(S.player);AUDIO.sfx(n?'horn':'error');refreshOwnership();refresh();if(n)picMsg('ev_heerfolge','Heerfolge',`${n} Lehnsleute folgen dem Ruf und reiten mit ihren Rittern zur Hauptstadt.`,openOverview);else{toast('Niemand folgt dem Ruf');openOverview();}};
  const h2=$('#leveeBtn');if(h2)h2.onclick=()=>{const n=levee(S.player);AUDIO.sfx(n?'horn':'error');refreshOwnership();refresh();if(n)picMsg('ev_levee','Massenaushebung',`${n} Einheiten Volksheer sammeln sich in der Hauptstadt.`,openOverview);else{toast('Nationalgefühl zu niedrig');openOverview();}};try{feat3Wire();}catch(e){}}


/* ---------- Funktionen aus den weiteren Einzelgeschichten (gelten auch in der großen Kampagne) ---------- */
// Nilflut: jedes Frühjahr steigt der Nil verschieden hoch und bestimmt die Ernte im Niltal
const NIL_LV=[{n:'niedrig',m:0.8},{n:'gut',m:1},{n:'hoch',m:1.2}],NIL_PROV=new Set(['alexandria','memphis','pelusion','thebais']);
function nilRound(){if(ep()>3||season()!==0||S.nilT===S.turn)return;S.nilT=S.turn;const r=Math.random();S.nil=r<0.25?0:r<0.8?1:2;
  if(provsOf(S.player).some(pi=>NIL_PROV.has(PROV_DEF[pi].id)))addLog(`Die Nilflut ist ${NIL_LV[S.nil].n}: Steuern im Niltal ${S.nil===0?'−20 %':S.nil===2?'+20 %':'normal'} für ein Jahr.`,true,S.nil===0?'bad':S.nil===2?'good':'info');}
function nilMul(pi){return S&&S.nil!=null&&ep()<=3&&NIL_PROV.has(PROV_DEF[pi].id)?NIL_LV[S.nil].m:1;}
// Durst in der Wüste: im Sommer verlieren fremde Heere in Wüstenland Männer, Wüstenvölker und Kamele nicht
const DESERT_CUL=['arabisch','berber','aegyptisch','semitisch','persisch','afrikanisch','steppe','habescha'];
function thirstRound(){if(season()!==1)return;for(const a of S.armies){if(!a.units.length||a.boat||a.f==='horde'||a.f==='frei'||a.levy!=null)continue;const d=PROV_DEF[a.p];let ar=0;try{ar=aridAt(d.lon,d.lat);}catch(e){}if(ar<0.6)continue;
  const o=S.prov[a.p].owner;if(o===a.f||isAlly(a.f,o))continue;if(DESERT_CUL.includes(facCul(a.f)))continue;if(a.units.filter(u=>u.v&&/^(kamel|nabat|dromed|beduin|mehari)$/.test(u.v)).length*2>=a.units.length)continue;
  for(const u of a.units)u.men=Math.max(1,Math.round(u.men*0.96));if(a.f===S.player)addLog(`${a.name} leidet Durst in ${d.name}: 4 % Verluste. Eigene oder verbündete Brunnen helfen.`,true,'bad');}}
// Steppenreiter (Tumen): Reiterheere der Steppe leben vom Land und verlieren fern vom Nachschub nichts
function tumen(a){if(facCul(a.f)!=='steppe')return false;const c=a.units.filter(u=>u.r==='cav').length;return c>=a.units.length*0.7;}
// Gefrorene Flüsse: im Winter sind die Flüsse im Norden kein Hindernis
function frozen(i,j){return season()===3&&PROV_DEF[i].lat>52&&PROV_DEF[j].lat>52;}
// Gelehrte fördern (Haus der Weisheit, Sankore): Forschung +25 % für 10 Runden
const gelCost=()=>Math.round(150*EPOCH_COST[ep()]);
function gelReady(f){const c=capitalOf(f);if(c==null||ep()<1||ep()>2)return false;const b=S.prov[c].b;if(!((b.library||0)+(b.weisheit||0)+(b.lehmmoschee||0)+(b.kloster||0)))return false;return S.fac[f].gelT==null||S.turn>=S.fac[f].gelT+15;}
function gelehrte(f){if(!gelReady(f)||S.fac[f].gold<gelCost())return false;S.fac[f].gold-=gelCost();S.fac[f].gelT=S.turn;addMod(f,'rp',0.25,10,'Gelehrte am Hof');
  if(S.scen&&f===S.player)S.scen.flags.gel=(S.scen.flags.gel||0)+1;if(f===S.player)addLog('Gelehrte aus aller Welt übersetzen und schreiben an deinem Hof: Forschung +25 % für 10 Runden.',true,'good');return true;}
// Pilgerfahrt nach Mekka (Hadsch): viel Gold für Ansehen, Ordnung und Freunde im Glauben
const hadCost=()=>Math.round(500*EPOCH_COST[ep()]);
function hadReady(f){return ep()===2&&facRel(f)==='islam'&&(S.fac[f].hadT==null||S.turn>=S.fac[f].hadT+60);}
function hadsch(f){if(!hadReady(f)||S.fac[f].gold<hadCost())return false;S.fac[f].gold-=hadCost();S.fac[f].hadT=S.turn;addMod(f,'order',2,30,'Pilgerfahrt nach Mekka');addMod(f,'tax',-0.1,8,'Gold der Pilgerfahrt im Umlauf');
  for(const x of rivals(f)){if(facRel(x)!=='islam')continue;try{const d=dip(f,x);d.rel=Math.min(100,(d.rel||0)+15);}catch(e){}}
  if(S.scen&&f===S.player){S.scen.flags.hadsch=1;scenFame(f,30);}if(f===S.player)addLog('Die Karawane zieht nach Mekka. In Kairo spricht man noch Jahre vom Gold, das sie verschenkt hat.',true,'good');return true;}
// Gesetzbuch (Kanun): großes Reich, einmal je Partie: Ordnung +1 und Steuern +5 % dauerhaft
const kanCost=()=>Math.round(600*EPOCH_COST[ep()]);
function kanReady(f){return ep()>=2&&!S.fac[f].kanun&&provsOf(f).length>=25;}
function kanun(f){if(!kanReady(f)||S.fac[f].gold<kanCost())return false;S.fac[f].gold-=kanCost();S.fac[f].kanun=S.turn;addMod(f,'order',1,9999,'Gesetzbuch');addMod(f,'tax',0.05,9999,'Gesetzbuch');
  if(S.scen&&f===S.player)S.scen.flags.kanun=1;if(f===S.player)addLog('Ein Gesetzbuch gilt nun im ganzen Reich: Ordnung +1, Steuern +5 % dauerhaft.',true,'good');return true;}
// Faktorei: Handelsposten in einem fremden Küstenort; bringt Gold, solange Frieden herrscht
const faktCost=()=>Math.round(150*EPOCH_COST[ep()]);
const faktMax=f=>2+Math.floor(provsOf(f).length/8)+(f===S.player&&scenRuleV('fakt')||0);
const faktOf=f=>S.prov.map((P,i)=>P.fakt===f?i:-1).filter(i=>i>=0);
function faktOk(f,pi){const P=S.prov[pi],o=P.owner;if(ep()<3||o===f||o==='frei'||o==='horde'||P.fakt||!coastal(pi)||atWar(f,o))return false;if(!provsOf(f).some(i=>(S.prov[i].b.port||0)>=1))return false;return faktOf(f).length<faktMax(f);}
function buildFakt(f,pi){if(!faktOk(f,pi)||S.fac[f].gold<faktCost())return false;S.fac[f].gold-=faktCost();S.prov[pi].fakt=f;try{const d=dip(f,S.prov[pi].owner);d.rel=Math.min(100,(d.rel||0)+5);}catch(e){}
  if(S.scen&&f===S.player)S.scen.flags.fakt=faktOf(f).length;if(f===S.player)addLog(`Eine Faktorei in ${PROV_DEF[pi].name} öffnet ihre Lager.`,true,'good');return true;}
// Einnahmen dieser Funktionen (Faktoreien, Rotes Meer, Galeerenkonvoi)
// Gehortetes Gold kostet: 5 % je Runde auf alles über der Grenze (Verwaltung, Diebstahl, Verlust an Wert)
const hortCap=()=>Math.round(3000*EPOCH_COST[ep()]);
// Gestaffelt: 5 % über der Grenze, +7 % über dem Doppelten, +8 % über dem Vierfachen (gegen die Goldschwemme im Spätspiel)
// Für Spieler höchstens HORT_MAX der Steuern je Runde, damit der Wirtschaftssieg erreichbar bleibt (KI-Reiche geben Überschüsse ohnehin aus)
const HORT_MAX=0.2;
function hortCost(f,tax){if(!S||!S.fac[f])return 0;const g=S.fac[f].gold,c=hortCap();if(g<=c)return 0;let v=Math.round((g-c)*0.05+Math.max(0,g-2*c)*0.07+Math.max(0,g-4*c)*0.08);
  if(isHumanP(f)){const tx=tax!=null?tax:provsOf(f).reduce((s,pi)=>s+provIncome(pi),0);v=Math.min(v,Math.round(HORT_MAX*tx));}return v;}
// KI gibt Überschüsse aus: Truppen umschulen, Provinzen bestechen, Verbündete unterstützen
function aiSpend(f){const F=S.fac[f],EC=EPOCH_COST[ep()];if(!F||isHumanP(f)||f==='horde'||F.gold<1500*EC)return;
  let n=0;for(const a of S.armies){if(n>=2||F.gold<1200*EC)break;if(a.f!==f||!a.units.length||S.prov[a.p].owner!==f)continue;for(const u of a.units){const T=retrainTargets(f,u);if(!T.length)continue;if(doRetrain(f,a,u,T[T.length-1])){n++;break;}}}
  if(F.gold>2000*EC&&Math.random()<0.3){const L=[];for(const a of S.armies){if(a.f!==f||!a.units.length)continue;for(const q of [a.p,...ADJ[a.p]])if(canDefect(f,q)&&!L.includes(q))L.push(q);}
    if(L.length){const pi=L[Math.floor(Math.random()*L.length)];const o=S.prov[pi].owner;const ok=tryDefect(f,pi);if(ok&&o===S.player)addLog(`${FACTIONS[f].name} hat ${PROV_DEF[pi].name} mit Gold zum Abfall bewegt.`,true,'bad');}}
  if(F.gold>2500*EC&&F.res){const v=Math.min(Math.round((F.gold>2*hortCap()?1600:800)*EC),Math.round((F.gold-2500*EC)*0.15));F.gold-=v;F.res.prog+=v/(25*EC);}
  if(F.gold>3000*EC){const al=PLAYABLE.filter(x=>alive(x)&&isAlly(f,x)&&!isHumanP(x)&&S.fac[x].gold<F.gold/3&&rivals(x).some(y=>atWar(x,y)));
    if(al.length){const x=al[0],v=Math.min(Math.round(500*EC),Math.round(F.gold*0.05));F.gold-=v;S.fac[x].gold+=v;}}}
function featIncome(f){if(!S||!S.fac[f])return 0;let v=pilgrimGold(f);const e=ep(),I=EPOCH_INC[e];
  for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.fakt!==f)continue;if(P.owner===f||P.owner==='frei'){P.fakt=null;continue;}if(!atWar(f,P.owner))v+=10*I;}
  if(e>=1&&e<=2){const own=id=>PI[id]!=null&&S.prov[PI[id]].owner===f;if(own('adulis')&&(own('aden')||own('jemen')))v+=15*I;}
  if(e>=2&&e<=3){const L=provsOf(f);if(L.some(pi=>(S.prov[pi].b.kontor||0)>=1)){const n=L.filter(pi=>(S.prov[pi].b.port||0)>=2).length;if(n>=3&&rivals(f).filter(x=>{try{return dip(f,x).trade;}catch(e){return false;}}).length>=2)v+=3*n*I;}}
  return Math.round(v);}
// Miliz: ab der Revolution in einer bedrohten eigenen Provinz drei Einheiten ohne Sold für 6 Runden
const milCost=()=>Math.round(80*EPOCH_COST[ep()]);
function milOk(f,pi){return ep()===4&&S.prov[pi].owner===f&&(S.fac[f].milT==null||S.turn>=S.fac[f].milT+10)&&threat(pi,f)>0;}
function miliz(f,pi){if(!milOk(f,pi)||S.fac[f].gold<milCost())return false;S.fac[f].gold-=milCost();S.fac[f].milT=S.turn;const v=typeAvail(f,'minute')?'minute':null;
  const a=scenArmy(f,pi,[['missile',v],['missile',v],['spear',typeAvail(f,'kontin')?'kontin':null]]);a.levy=S.turn+6;a.name='Miliz';if(f===S.player)addLog(`Die Miliz von ${PROV_DEF[pi].name} greift zu den Waffen: drei Einheiten für 6 Runden, ohne Sold.`,true,'good');return true;}
function feat3Round(){try{nilRound();}catch(e){console.warn('Nil',e);}try{thirstRound();}catch(e){console.warn('Durst',e);}
  try{for(const f of PLAYABLE){if(!alive(f)||isHumanP(f)||f==='horde')continue;if(kanReady(f)&&S.fac[f].gold>kanCost()*2&&Math.random()<0.03)kanun(f);}}catch(e){console.warn('KI-Gesetzbuch',e);}}
// Oberfläche: Übersicht (Zeichen der Zeit) und Provinz
function feat3SysHtml(){const f=S.player,F=S.fac[f],out=[];
  if(ep()>=1&&ep()<=2){const ok=gelReady(f);out.push(`<p><b>Gelehrte fördern.</b> Mit Bibliothek, Kloster, Haus der Weisheit oder Lehmmoschee in der Hauptstadt: Forschung +25 % für 10 Runden. Alle 15 Runden.</p><div class="row"><button class="btn" id="f3gel"${ok&&F.gold>=gelCost()?'':' disabled'}>Gelehrte fördern · ${gelCost()} Gold${ok?'':' (Bau oder Wartezeit fehlt)'}</button></div>`);}
  if(ep()===2&&facRel(f)==='islam'){const ok=hadReady(f);out.push(`<p><b>Pilgerfahrt nach Mekka.</b> Ordnung +2 für 30 Runden, bessere Beziehungen zu allen islamischen Reichen. Das verschenkte Gold senkt die Steuern 8 Runden um 10 %.</p><div class="row"><button class="btn" id="f3had"${ok&&F.gold>=hadCost()?'':' disabled'}>Pilgerfahrt · ${hadCost()} Gold${ok?'':' (noch nicht wieder)'}</button></div>`);}
  if(ep()>=2){if(F.kanun)out.push(`<p class="note">Gesetzbuch erlassen: Ordnung +1, Steuern +5 % dauerhaft.</p>`);else{const ok=kanReady(f);out.push(`<p><b>Gesetzbuch.</b> Ab 25 Orten einmal je Partie: Ordnung +1 und Steuern +5 % dauerhaft.</p><div class="row"><button class="btn" id="f3kan"${ok&&F.gold>=kanCost()?'':' disabled'}>Gesetzbuch erlassen · ${kanCost()} Gold${ok?'':' (zu wenige Orte)'}</button></div>`);}}
  if(ep()>=3){const n=faktOf(f).length;out.push(`<p class="note">Faktoreien: ${n} von ${faktMax(f)}. Gründen in einem fremden Küstenort (Ort wählen), bringt Gold, solange Frieden herrscht.</p>`);}
  return out.join('');}
function feat3Wire(){const w=(id,fn,ok)=>{const b=$(id);if(b)b.onclick=()=>{const r=fn(S.player);AUDIO.sfx(r?'click':'error');if(r&&ok)toast(ok);renderTop();refresh();openOverview();};};
  w('#f3gel',gelehrte,'Gelehrte am Hof');w('#f3had',hadsch,'Die Karawane bricht auf');w('#f3kan',kanun,'Das Gesetzbuch gilt');}
function feat3ProvHtml(pi){if(!S)return'';const f=S.player,P=S.prov[pi];let h='';
  if(P.fakt===f)h+=`<p class="note">Deine Faktorei: ${atWar(f,P.owner)?'geschlossen, solange Krieg ist':'+'+Math.round(10*EPOCH_INC[ep()])+' Gold je Runde'}.</p>`;
  else if(faktOk(f,pi))h+=`<div class="row" style="margin:6px 0"><button class="btn" data-act="f3" data-k="fakt" data-p="${pi}"${S.fac[f].gold>=faktCost()?'':' disabled'}>Faktorei gründen · ${faktCost()} Gold · +${Math.round(10*EPOCH_INC[ep()])} je Runde</button></div>`;
  if(milOk(f,pi))h+=`<div class="row" style="margin:6px 0"><button class="btn" data-act="f3" data-k="miliz" data-p="${pi}"${S.fac[f].gold>=milCost()?'':' disabled'}>Miliz aufbieten · ${milCost()} Gold · 3 Einheiten für 6 Runden</button></div>`;
  if(NIL_PROV.has(PROV_DEF[pi].id)&&S.nil!=null&&ep()<=3)h+=`<p class="note">Nilflut dieses Jahr: ${NIL_LV[S.nil].n} (Steuern ×${NIL_LV[S.nil].m}).</p>`;
  return h;}
function feat3Act(k,pi){let r=false;if(k==='fakt')r=buildFakt(S.player,pi);else if(k==='miliz'){r=miliz(S.player,pi);if(r)refreshOwnership();}AUDIO.sfx(r?'click':'error');renderTop();refresh();}

/* ---------- Weitere Einzelgeschichten ---------- */
Object.assign(PEOPLE,{
  kleo_p:{name:'Ägypten der Kleopatra',color:'#c9a43a',prefix:'Heer',desc:'Das Reich der letzten Ptolemäer.',next:[]},
  ptol13:{name:'Hof Ptolemaios XIII.',color:'#8a6a3a',prefix:'Heer',desc:'Der Bruder und seine Berater.',next:[]},
  caesar_p:{name:'Caesar und Antonius',color:'#9a2a2a',prefix:'Legio',desc:'Die Partei Caesars im Osten.',next:[]},
  octavian:{name:'Octavian',color:'#5a2a6a',prefix:'Legio',desc:'Caesars Erbe in Rom.',next:[]},
  rafi:{name:'Aufständische in Chorasan',color:'#6a6a2a',prefix:'Heer',desc:'Rafi ibn al-Layth und seine Anhänger.',next:[]},
  ayyub:{name:'Ayyubiden',color:'#c8a028',prefix:'Askar',desc:'Saladin und sein Haus.',next:[]},
  zengiden:{name:'Zengiden',color:'#4a6a3a',prefix:'Askar',desc:'Nur ad-Din und seine Erben in Syrien.',next:[]},
  kreuzfahrer:{name:'Königreich Jerusalem',color:'#d8d8d0',prefix:'Heer',desc:'Die Kreuzfahrerstaaten in der Levante.',next:[]},
  kumanen:{name:'Kumanen',color:'#8a7a4a',prefix:'Horde',desc:'Steppenvolk zwischen Dnjepr und Wolga.',next:[]},
  genua:{name:'Genua',color:'#b02828',prefix:'Flotte',desc:'Venedigs große Rivalin.',next:[]},
  johanniter:{name:'Johanniter auf Rhodos',color:'#2a2a2a',prefix:'Heer',desc:'Ein Ritterorden auf einer Festungsinsel.',next:[]},
  frankrep:{name:'Französische Republik',color:'#2a4a9a',prefix:'Armée',desc:'Die Revolution unter Waffen.',next:[]},
  sardinien_p:{name:'Piemont-Sardinien',color:'#6a8aba',prefix:'Armata',desc:'Das Königreich zwischen Alpen und Meer.',next:[]},
  eic:{name:'Ostindien-Kompanie',color:'#b03a2a',prefix:'Regiment',desc:'Eine Handelsgesellschaft mit eigenem Heer.',next:[]},
  zamorin:{name:'Zamorin von Calicut',color:'#7a5a2a',prefix:'Heer',desc:'Herr des Pfefferhafens.',next:[]},
  frz_indien:{name:'Französisch-Indien',color:'#3a5aaa',prefix:'Régiment',desc:'Die Kompanie Frankreichs in Pondichéry.',next:[]},
  sur:{name:'Suriden',color:'#6a4a2a',prefix:'Heer',desc:'Die afghanischen Herren Delhis und ihr Feldherr Hemu.',next:[]},
  radschputen:{name:'Radschputen',color:'#c86a2a',prefix:'Heer',desc:'Die Kriegerfürsten von Mewar und Amber.',next:[]},
  chanka:{name:'Chanka',color:'#7a4a3a',prefix:'Heer',desc:'Bergvolk nordwestlich von Cusco.',next:[]},
  colla:{name:'Colla und Lupaca',color:'#5a6a8a',prefix:'Heer',desc:'Reiche am Titicacasee.',next:[]},
  chimu:{name:'Chimor',color:'#3a7a6a',prefix:'Heer',desc:'Das Küstenreich von Chan Chan.',next:[]},
  quitu:{name:'Quitu',color:'#5a7a3a',prefix:'Heer',desc:'Völker im Hochland des Nordens.',next:[]},
  mossi_k:{name:'Mossi',color:'#8a5a3a',prefix:'Reiter',desc:'Reiterreiche südlich des Nigerbogens.',next:[]}});
const SC_HOLDFOR=(ids,n,key)=>{const Z=S.scen,f=S.player;const ok=ids.every(id=>PI[id]!=null&&S.prov[PI[id]].owner===f);if(!ok||Z.flags[key]==null)Z.flags[key]=S.turn;return[Math.min(n,S.turn-Z.flags[key]),n];};
Object.assign(SC_COND,{
  holdfor:(f,g)=>SC_HOLDFOR(g.ids,g.n,g.k),
  gel:(f,g)=>[Math.min(g.n,S.scen.flags.gel||0),g.n],
  hadsch:(f,g)=>[S.scen.flags.hadsch?1:0,1],
  fakt:(f,g)=>[Math.min(g.n,faktOf(f).length),g.n],
  kanun:(f,g)=>[S.fac[f].kanun||S.scen.flags.kanun?1:0,1],
  dort:(f,g)=>[g.ids.some(id=>S.scen.flags['in_'+id]||(PI[id]!=null&&S.prov[PI[id]].owner===f))?1:0,1]});
const SEN_EIC={eb:'Die Aktionäre',title:'Die Aktionäre in London verlangen Dividende',txt:'Die Direktoren der Kompanie fragen, warum Kriege Geld kosten statt bringen.',gift:'Dividende auszahlen',bar:'Vertrauen der Aktionäre',btn:'Dividende',lose:'Die Aktionäre haben dich abberufen. Ein anderer Gouverneur übernimmt.'};
Object.assign(SCEN,{
 kleopatra:{n:'Kleopatra',sub:'Die letzte Pharaonin',ep:0,year:-51,ypt:0.25,slot:'ptolemaeer',turns:72,img:'naval_win',
  desc:'51 v. Chr. Die achtzehnjährige Kleopatra soll mit ihrem kleinen Bruder über Ägypten herrschen. Seine Berater wollen sie beseitigen, und im Norden zerfleischt sich Rom. Kann die letzte Pharaonin ihr Land frei halten?',win:'Diese Chronik weicht von der Geschichte ab. Im Jahr 30 vor Christus nahm Octavian Alexandria ein. Antonius stürzte sich in sein Schwert, und Kleopatra nahm sich das Leben, bevor man sie im Triumph vorführen konnte. Ägypten wurde römisch. Über Kleopatra schrieben fortan ihre Feinde.',lose:'Alexandria fällt. Die Legionen marschieren durch das Sonnentor, und Ägypten wird eine Provinz Roms. Die letzte Pharaonin geht in die Geschichte ein, wie ihre Sieger sie erzählen.',
  feats:['Nilflut: jedes Jahr gute oder schlechte Ernte im Niltal','Bündnisse mit Rom','Neue Einheiten: Machimoi, Galatische Leibwache, Nubische Bogenschützen'],
  own:{ptolemaeer:['alexandria','memphis','thebais','sinai','zypern'],sparta:['pelusion'],
   rom:['syrien','phoenikien','damaskus','kilikien','pamphylien','ionien','lydien','mysien','karien','bithynien'],
   samniten:['latium','kampanien','etrurien','umbrien','sabina','samnium','apulien','attika','achaia','makedonien','epirus'],
   seleukiden:['babylonien','assyrien','mesene','samarra','medien','susiana'],araber:['nabataea','judaea']},
  peopleOf:{ptolemaeer:'kleo_p',sparta:'ptol13',rom:'caesar_p',samniten:'octavian',seleukiden:'perser'},
  armies:[{f:'ptolemaeer',p:'alexandria',hero:'Kleopatra',u:[['spear','machimoi'],['spear','machimoi'],['sword','galater'],['missile','nubbow'],['cav','kamel'],['cav']]},
   {f:'ptolemaeer',p:'thebais',gen:'Apollodoros',u:[['spear','machimoi'],['missile','nubbow'],['cav','kamel']]},
   {f:'sparta',p:'pelusion',gen:'Achillas',u:[['spear','phalanx'],['spear','machimoi'],['spear'],['sword','galater'],['missile'],['cav']]},
   {f:'rom',p:'syrien',gen:'Caesar',u:[['sword','legion'],['sword','legion'],['sword','evocati'],['cav','auxreit']]},
   {f:'samniten',p:'latium',gen:'Octavian',u:[['sword','legion'],['sword','legion'],['sword','legion'],['cav'],['missile']]},
   {f:'seleukiden',p:'babylonien',u:[['cav','harch'],['cav','harch'],['cav','kata'],['missile']]}],
  allies:[['ptolemaeer','rom']],wars:[['ptolemaeer','sparta']],cap:'alexandria',
  reveal:['aegypten','levante','africa','kleinasien','hellas','nubien','arabien'],
  names:{alexandria:['Unterägypten','Alexandria'],pelusion:['Ostdelta','Pelusion'],thebais:['Oberägypten','Theben'],judaea:['Judäa','Jerusalem'],syrien:['Syrien','Antiochia'],latium:['Latium','Rom']},
  chapter:{t:'Kleopatra: Die letzte Pharaonin',txt:'Alexandria, 51 vor Christus. König Ptolemaios ist tot, und sein Testament bestimmt zwei Erben: die achtzehnjährige Kleopatra und ihren zehnjährigen Bruder. Kleopatra spricht viele Sprachen und als erste ihres makedonischen Hauses auch Ägyptisch. Den Bruder lenken der Eunuch Pothinos und der Feldherr Achillas. Er hat das Heer. Sie hat Alexandria, den Hafen voller Schiffe und ihren Verstand.',steps:[
   {t:'Akt I · Der Bruderkrieg',txt:'Pothinos hat Kleopatra aus Alexandria vertrieben. In Syrien sammelt sie Söldner und kehrt zurück. Bei Pelusion, der Festung am Ostrand des Deltas, steht Achillas mit dem Heer ihres Bruders. Dort landet bald auch der geschlagene Pompeius und wird noch am Strand ermordet. Wer Pelusion hält, hält das Tor nach Ägypten.',g:{hold:['pelusion']},rew:{gold:300}},
   {t:'Akt I · Ein Teppich für Caesar',txt:'Wenige Tage später landet Gaius Julius Cäsar in Alexandria, mit nur wenigen Legionären. Man zeigt ihm das Haupt des Pompeius, und er weint. Kleopatra braucht ihn, aber der Palast ist voller Spione ihres Bruders. Man erzählt, ein Sizilianer namens Apollodoros habe sie, in einen Bettsack verschnürt, an den Wachen vorbei zu Cäsar getragen.',g:{cond:'choice',flag:'caesar',txt:'Über Caesar entscheiden.'},rew:{gold:0},choice:[
     {l:'Sich Caesar anvertrauen',d:'Zwei römische Legionen stoßen zu dir, Ordnung +1 für 20 Runden.',act:'kleo_caesar'},{l:'Allein herrschen',d:'Ruhm +15, Steuern +10 % für 20 Runden, keine römische Hilfe.',act:'kleo_allein'}]},
   {t:'Akt II · Die Kornkammer Roms',txt:'Ägypten ist die Kornkammer der Welt. Jedes Jahr bringt der Nil Schlamm und Wasser, und aus den Speichern von Alexandria fahren Schiffe nach Rom. Wer dieses Korn verwaltet, kann Rom satt machen oder hungern lassen. Kleopatra weiß das, und Rom weiß es auch.',g:{build:['kornspeicher',2,'alexandria']},rew:{gold:300}},
   {t:'Akt II · Die Bibliothek',txt:'Im Krieg um Alexandria sind Flammen von den Schiffen im Hafen auf die Lagerhäuser übergesprungen. Mit ihnen verbrannten Schriftrollen. Die Bibliothek ist der Stolz ihres Hauses, ein Ort, an dem Gelehrte seit dreihundert Jahren das Wissen der Welt sammeln. Kleopatra will sie größer wieder aufbauen.',g:{build:['library',2,'alexandria']},rew:{rp:0.1}},
   {t:'Akt III · Die Schenkungen von Alexandria',txt:'Nach Cäsars Tod kommt Marcus Antonius nach Osten. In Tarsos fährt Kleopatra ihm auf einer Barke mit vergoldetem Heck und purpurnen Segeln entgegen. Aus dem Bündnis wird mehr. In Alexandria verspricht Antonius ihr und ihren Kindern die alten Länder der Ptolemäer.',g:{any:[['phoenikien','judaea','kreta','kilikien'],2]},rew:{gold:400}},
   {t:'Akt III · Actium',txt:'In Rom spricht Octavian vor dem Volk. Er erklärt den Krieg, doch nicht Antonius, sondern Kleopatra. So wird aus einem Bürgerkrieg ein Krieg Roms gegen Ägypten. Vor der Küste Griechenlands sammeln sich die Flotten, an Land die Legionen. Alles hängt jetzt an Siegen.',g:{wins:3},rew:{atk:0.05}},
   {t:'Akt IV · Ägypten bleibt frei',txt:'Octavians Heere rücken auf Ägypten vor. Wenn Alexandria fällt, wird Ägypten eine Provinz Roms, und Kleopatra im Triumphzug durch Rom geführt. Wenn die Städte am Nil standhalten, bleibt das Land der Pharaonen frei.',g:{cond:'holdfor',ids:['alexandria','memphis','thebais'],n:12,k:'egfrei',txt:'Alexandria, Memphis und Theben 12 Runden halten.'},rew:{gold:0}}],
   end:{t:'Pharaonin',txt:'Anders als in den Büchern endet es nicht mit einer Schlange. Ägypten bleibt ein eigenes Reich, und in den Tempeln opfert man für die Pharaonin. Was soll von ihr bleiben?',opts:[
     {l:'Die Bibliothek',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}},{l:'Die Kornflotte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Krone der beiden Länder',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{5:f=>{try{declareWar('samniten',f,true);}catch(e){}addLog('Octavian erklärt Ägypten den Krieg.',true,'bad');}},
  gold:f=>PI.kyrenaika!=null&&S.prov[PI.kyrenaika].owner===f&&S.turn-S.scen.t0<=58},
 kaleb:{n:'Kaleb von Aksum',sub:'König beider Ufer',ep:1,year:518,ypt:0.5,slot:'aksum',turns:70,img:'ev_adulis_af',
  desc:'518. Aksum prägt Goldmünzen und schickt Schiffe bis nach Indien. Jenseits des Roten Meeres verfolgt König Dhu Nuwas von Himjar die Christen von Nadschran. Der Negus wird über das Meer gerufen.',win:'Kalebs Herrschaft über Arabien hielt nicht lange. Abraha machte sich selbst zum König von Himjar, wenige Jahrzehnte später kamen die Perser. Die äthiopische Kirche verehrt Kaleb als Heiligen. Nach der Überlieferung legte er seine Krone nieder und ging als Mönch in ein Kloster.',lose:'Die Flotte kehrt geschlagen zurück, Himjar bleibt verloren. Aksum zieht sich in sein Hochland zurück, und der Handel des Roten Meeres geht an andere.',
  feats:['Handel über das Rote Meer: Adulis und Aden bringen Gold','Gelehrte fördern','Neue Einheiten: Aksumitische Speerträger, Habescha-Bogenschützen, Himjaritische Reiter'],
  own:{aksum:['aksum','adulis','amhara','hamasien','keren','dahlak','akordat','schoa'],araber:['jemen','hadramaut','nadschran','aden','asir','dhofar'],
   ptolemaeer:['alexandria','memphis','thebais','pelusion','sinai','judaea','phoenikien','syrien'],seleukiden:['babylonien','mesene','susiana','persis','assyrien','medien'],
   numider:['dongola','faras','meroe']},
  peopleOf:{aksum:'aksum',araber:'himyar',ptolemaeer:'byzanz',seleukiden:'sassaniden',numider:'makuria'},
  armies:[{f:'aksum',p:'adulis',hero:'Kaleb',u:[['spear','aksumsp'],['spear','aksumsp'],['spear','aksumsp'],['missile','habbog'],['missile','habbog'],['cav','kamel'],['sword']]},
   {f:'aksum',p:'aksum',gen:'Abraha',u:[['spear','aksumsp'],['spear','aksumsp'],['missile','habbog'],['missile','habbog'],['cav'],['cav']]},
   {f:'araber',p:'jemen',gen:'Dhu Nuwas',u:[['cav','himkav'],['cav','himkav'],['cav','kamel'],['spear'],['sword'],['missile']]},
   {f:'araber',p:'nadschran',u:[['cav','himkav'],['spear'],['missile']]},{f:'seleukiden',p:'babylonien',u:[['cav','kata'],['cav','kata'],['missile'],['spear']]}],
  allies:[['aksum','ptolemaeer'],['aksum','numider']],wars:[['aksum','araber']],cap:'aksum',startGold:600,
  reveal:['abessinien','jemen','arabien','nubien','aegypten'],
  names:{aksum:['Aksum','Aksum'],adulis:['Adulis','Adulis'],jemen:['Himjar','Zafar'],nadschran:['Nadschran','Nadschran'],aden:['Aden','Aden']},
  chapter:{t:'Kaleb von Aksum: König beider Ufer',txt:'Im Hochland von Äthiopien stehen steinerne Stelen, höher als jedes Haus. Hier herrscht König Kaleb, der Negus von Aksum. Seine Münzen sind aus Gold, seine Schiffe fahren von Adulis bis nach Ceylon. Der persische Prophet Mani zählte Aksum zu den vier großen Reichen der Welt, neben Rom, Persien und China. Jenseits des Roten Meeres aber braut sich ein Sturm zusammen.',steps:[
   {t:'Akt I · Der Hafen von Adulis',txt:'Adulis ist das Tor Aksums zum Meer. Elfenbein, Gold und Weihrauch gehen hier an Bord, Wein, Öl und Glas aus dem Mittelmeer kommen an. Ohne eine Flotte kann kein Heer das Rote Meer überqueren. Kaleb lässt Werften anlegen und Kapitäne aus aller Welt anwerben. Baue den Hafen von Adulis aus.',vo:'Adulis ist das Tor Aksums zum Meer. Elfenbein, Gold und Weihrauch gehen hier an Bord, Wein, Öl und Glas aus dem Mittelmeer kommen an. Ohne eine Flotte kann kein Heer das Rote Meer überqueren. Kaleb lässt Werften anlegen und Kapitäne aus aller Welt anwerben.',g:{build:['port',2,'adulis']},rew:{gold:200}},
   {t:'Akt I · Ein Hilferuf aus Nadschran',txt:'Im Jahr 523 erreichen schreckliche Nachrichten Aksum: König Dhu Nuwas von Himjar hat die Christen von Nadschran ermordet, Männer, Frauen und Kinder. Gesandte aus Konstantinopel kommen an den Hof. Kaiser Justin bietet Hilfe an, Schiffe oder Gold.',g:{cond:'choice',flag:'nadschran',txt:'Über das Angebot von Byzanz entscheiden.'},rew:{gold:0},choice:[
     {l:'Schiffe aus Byzanz',d:'Steuern +10 % für 20 Runden durch Handel mit Byzanz.',act:'kaleb_schiffe'},{l:'Gold aus Byzanz',d:'400 Gold sofort.',act:'kaleb_gold'}]},
   {t:'Akt II · Über das Meer',txt:'Die Flotte sticht in See, beladen mit Kriegern, Pferden und Proviant. Am anderen Ufer erwarten sie Wüste, Hitze und ein Feind, der jede Bucht kennt. Wenn die Landung gelingt, steht Aksum mit einem Fuß in Arabien.',g:{any:[['jemen','aden','asir','nadschran'],1]},rew:{gold:300}},
   {t:'Akt II · Zafar',txt:'Zafar, die Hauptstadt Himjars, liegt im Hochland, umgeben von Terrassenfeldern. Dhu Nuwas sammelt seine letzten Getreuen. Später erzählt man, er sei nach der Niederlage auf seinem Pferd ins Meer geritten und nie wieder gesehen worden.',g:{hold:['jemen','nadschran']},rew:{gold:400}},
   {t:'Akt III · Statthalter Abraha',txt:'Kaleb kann nicht auf beiden Ufern des Meeres zugleich sitzen. In Himjar regiert ein Statthalter, doch der Feldherr Abraha, ein ehrgeiziger Mann, will das Land für sich. Die Soldaten lieben ihn. Soll man ihm vertrauen?',g:{cond:'choice',flag:'abraha',txt:'Über Himjar entscheiden.'},rew:{gold:0},choice:[
     {l:'Abraha einsetzen',d:'Ordnung +1 für 30 Runden.',act:'kaleb_abraha'},{l:'Selbst regieren',d:'Steuern +10 % für 30 Runden, Unruhe +2 in Arabien.',act:'kaleb_selbst'}]},
   {t:'Akt III · Der Weihrauch',txt:'An den Küsten von Hadramaut und Dhofar wachsen knorrige Bäume, deren Harz die Tempel und Kirchen der halben Welt erfüllt: Weihrauch. Er ist so viel wert wie Gold. Wer diese Küsten beherrscht, beherrscht den Duft der Gebete.',g:{any:[['hadramaut','dhofar','aden'],2]},rew:{gold:400}},
   {t:'Akt IV · Goldmünzen von Aksum',txt:'Nur Rom, Persien und Aksum prägen eigenes Gold. Die Münzen tragen das Bild des Königs mit Krone und Kreuz und gehen von Hand zu Hand bis nach Indien. Eine volle Schatzkammer zeigt der Welt, wer zu den Großen gehört.',g:{gold:1500},rew:{gold:0}}],
   end:{t:'Negus Nagast',txt:'Der Negus Nagast, der König der Könige, herrscht über beide Ufer des Roten Meeres. Seine Schiffe tragen Gold und Weihrauch über die Meere. Was soll von seiner Zeit bleiben?',opts:[
     {l:'Die Kirchen',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Häfen',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das Heer',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{},
  gold:f=>['aden','hadramaut','dhofar'].every(id=>S.prov[PI[id]].owner===f)},
 augustus:{n:'Augustus',sub:'Der Erbe Cäsars',ep:0,year:-31,ypt:0.5,slot:'rom',turns:60,img:'sc_caesar',req:['caesar','kleopatra'],bonus:true,
  desc:'31 v. Chr. Cäsar ist seit dreizehn Jahren tot. Sein Adoptivsohn Octavian beherrscht den Westen, Marcus Antonius und Kleopatra den Osten. Bei Actium liegen ihre Flotten einander gegenüber.',
  win:'Octavian nannte sich fortan Augustus, der Erhabene. Er behielt die Formen der Republik und regierte doch allein, mehr als vierzig Jahre lang. Der Monat August trägt bis heute seinen Namen.',
  lose:'Antonius und Kleopatra behaupten den Osten. Das Reich zerfällt in zwei Hälften, lange bevor es soweit hätte kommen müssen.',
  feats:['Bonus-Geschichte','Seeschlacht bei Actium','Der Weg nach Alexandria'],
  own:{rom:['latium','sabina','etrurien','arretium','umbrien','picenum','kampanien','samnium','hirpinien','apulien','tarent','lukanien','bruttium','ligurien','taurini','insubrien','cenomanen','aemilia','venetien','syrakus','messana','lilybaeum','narbo'],
   ptolemaeer:['alexandria','memphis','thebais','pelusion','zypern','kyrenaika','sinai','judaea','phoenikien','syrien','aetolien','achaia','attika','boeotien']},
  peopleOf:{rom:'octavian',ptolemaeer:'kleo_p'},
  armies:[{f:'rom',p:'tarent',hero:'Octavian',u:[['sword','legion'],['sword','legion'],['sword','legion'],['sword','legion'],['missile','schleud'],['cav','auxreit'],['art','torsion']]},
   {f:'rom',p:'apulien',gen:'Marcus Agrippa',u:[['sword','legion'],['sword','legion'],['spear'],['missile'],['cav']]},
   {f:'ptolemaeer',p:'aetolien',gen:'Marcus Antonius',u:[['sword','legion'],['sword','legion'],['sword','legion'],['spear','machimoi'],['missile','nubbow'],['cav']]},
   {f:'ptolemaeer',p:'alexandria',gen:'Kleopatra',u:[['spear','machimoi'],['spear','machimoi'],['sword','galater'],['missile','nubbow'],['cav','kamel']]}],
  allies:[],wars:[['rom','ptolemaeer']],cap:'latium',startGold:700,
  reveal:['it_nord','it_mitte','it_sued','inseln','hellas','makedonien','aegypten','levante','africa'],
  names:{aetolien:['Akarnanien','Actium'],tarent:['Kalabrien','Brundisium']},
  chapter:{t:'Augustus: Der Erbe Cäsars',txt:'Rom gehört zwei Männern. Im Westen herrscht Octavian, kaum dreißig Jahre alt, kränklich, aber kühl im Kopf. Im Osten herrscht Marcus Antonius, Cäsars alter Kampfgefährte, an der Seite der Königin von Ägypten. Der Senat hat Kleopatra den Krieg erklärt. Bei Actium, an der Küste Griechenlands, liegt die Flotte des Antonius vor Anker.',steps:[
   {t:'Akt I · Agrippas Flotte',txt:'Octavian ist kein Feldherr, und er weiß es. Sein Freund Marcus Agrippa ist einer. In den Häfen Süditaliens baut Agrippa leichte, wendige Schiffe, die den schweren Galeeren Ägyptens davonfahren können. Baue den Hafen von Brundisium aus.',vo:'Octavian ist kein Feldherr, und er weiß es. Sein Freund Marcus Agrippa ist einer. In den Häfen Süditaliens baut Agrippa leichte, wendige Schiffe, die den schweren Galeeren Ägyptens davonfahren können.',g:{build:['port',2,'tarent']},rew:{gold:250}},
   {t:'Akt I · Actium',txt:'Am 2. September des Jahres 31 treffen sich die Flotten vor dem Golf von Ambrakia. Mitten in der Schlacht setzt Kleopatra Segel und flieht mit ihrem Geschwader nach Süden. Antonius folgt ihr. Seine Männer bleiben zurück und ergeben sich.',g:{hold:['aetolien']},rew:{gold:300}},
   {t:'Akt II · Griechenland',txt:'Die Städte Griechenlands haben Antonius gefeiert, als er als neuer Dionysos durch Athen zog. Nun öffnen sie Octavian die Tore. Wer klug ist, wechselt rechtzeitig die Seite.',g:{any:[['achaia','attika','boeotien'],2]},rew:{gold:300}},
   {t:'Akt III · Vor Alexandria',txt:'Ein Jahr später steht Octavians Heer vor Alexandria. Antonius wagt einen letzten Ausfall, dann laufen seine Reiter über. Er stürzt sich in sein Schwert. Kleopatra stirbt wenige Tage danach, angeblich durch den Biss einer Schlange.',g:{hold:['alexandria']},rew:{gold:400}},
   {t:'Akt III · Die Kornkammer',txt:'Ägypten wird keine gewöhnliche Provinz. Es gehört dem Princeps persönlich, kein Senator darf es ohne seine Erlaubnis betreten. Das Korn des Nils ernährt die Stadt Rom.',g:{hold:['alexandria','memphis','pelusion']},rew:{gold:400}},
   {t:'Akt IV · Pax Augusta',txt:'Nach hundert Jahren Bürgerkrieg schließt Octavian die Tore des Janustempels: Im ganzen Reich herrscht Frieden. Er baut, wie kaum einer vor ihm. Er habe eine Stadt aus Ziegeln vorgefunden, sagt er später, und eine aus Marmor hinterlassen.',g:{gold:2000},rew:{gold:0}}],
   end:{t:'Augustus',txt:'Der Senat verleiht Octavian den Namen Augustus. Er nennt sich nur den Ersten unter den Bürgern, doch alle Macht liegt in seiner Hand. Was soll von seiner Herrschaft bleiben?',opts:[
     {l:'Der Frieden',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Der Marmor',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Legionen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{}},
 cuauhtemoc:{n:'Cuauhtémoc',sub:'Der letzte Tlatoani',ep:3,year:1519,ypt:0.25,slot:'azteken',turns:60,img:'sc_kastilien',req:['kastilien','pachacutec'],bonus:true,
  desc:'1519. Fremde in Eisen landen an der Küste der Totonaken, mit Tieren, größer als Hirsche, und Rohren, die Donner spucken. Tenochtitlan, die Stadt im See, ist größer als jede Stadt Spaniens.',
  win:'Die Geschichte verlief anders: Tenochtitlan fiel im August 1521 nach monatelanger Belagerung, geschwächt von den Pocken. Cuauhtémoc wurde gefangen und 1525 hingerichtet. In Mexiko wird er bis heute als Held verehrt.',
  lose:'Tenochtitlan fällt. Die Tempel werden niedergerissen, aus ihren Steinen baut man Kirchen. Ein neues Reich, Neuspanien, entsteht auf den Trümmern.',
  feats:['Bonus-Geschichte','Die Stadt im See verteidigen','Ohne Pferde gegen Reiter'],
  own:{azteken:['tenochtitlan','oaxaca'],iberer:['veracruz','kuba','hispaniola'],tarasken:['michoacan','zacatecas'],maya:['yucatan','guatemala']},
  peopleOf:{azteken:'azteken',iberer:'kastilien',tarasken:'tarasken',maya:'maya'},
  armies:[{f:'azteken',p:'tenochtitlan',hero:'Cuauhtémoc',u:[['sword','jaguar'],['sword','jaguar'],['sword','adlerkr'],['spear'],['spear'],['missile'],['missile']]},
   {f:'azteken',p:'oaxaca',gen:'Cuitláhuac',u:[['sword','jaguar'],['spear'],['spear'],['missile']]},
   {f:'iberer',p:'veracruz',gen:'Hernán Cortés',u:[['sword','conquist'],['sword','conquist'],['missile','arkebus'],['cav'],['spear','tlaxcal'],['spear','tlaxcal'],['spear','tlaxcal']]},
   {f:'iberer',p:'kuba',gen:'Pánfilo de Narváez',u:[['sword','conquist'],['missile','arkebus'],['cav']]}],
  allies:[],wars:[['azteken','iberer']],cap:'tenochtitlan',startGold:600,
  reveal:['neuspanien','mittelamerika','karibik'],
  names:{},
  chapter:{t:'Cuauhtémoc: Der letzte Tlatoani',txt:'Tenochtitlan schwimmt auf dem See von Texcoco, verbunden mit dem Ufer durch drei Dämme. Zweihunderttausend Menschen leben hier, auf den Märkten wird mit Kakaobohnen bezahlt. An der Küste aber sind Fremde gelandet. Ihr Anführer heißt Hernán Cortés, und die Tlaxcalteken, die alten Feinde der Mexica, marschieren mit ihm. Der junge Cuauhtémoc, Neffe Moctezumas, sieht die Gefahr früher als die anderen.',steps:[
   {t:'Akt I · Die Fremden',txt:'Die Fremden sind wenige, kaum fünfhundert Mann. Doch ihre Klingen schneiden durch Baumwollpanzer, und ihre Pferde jagen den Kriegern Angst ein. Man muss sie im Feld stellen, bevor ihre Verbündeten zahlreicher werden. Gewinne eine Schlacht.',vo:'Die Fremden sind wenige, kaum fünfhundert Mann. Doch ihre Klingen schneiden durch Baumwollpanzer, und ihre Pferde jagen den Kriegern Angst ein. Man muss sie im Feld stellen, bevor ihre Verbündeten zahlreicher werden.',g:{wins:1},rew:{gold:250}},
   {t:'Akt II · Die Dämme',txt:'Tenochtitlan ist eine Festung aus Wasser. Wer die Dämme hält, hält die Stadt. Cuauhtémoc lässt Brücken abbauen, Pfähle in den See rammen und Kanus mit Schilden bauen. Baue die Mauern der Stadt aus.',vo:'Tenochtitlan ist eine Festung aus Wasser. Wer die Dämme hält, hält die Stadt. Cuauhtémoc lässt Brücken abbauen, Pfähle in den See rammen und Kanus mit Schilden bauen.',g:{build:['walls',2,'tenochtitlan']},rew:{gold:300}},
   {t:'Akt II · Die Nacht der Trauer',txt:'In einer regnerischen Nacht versuchen die Spanier, aus der Stadt zu fliehen, beladen mit Gold. Auf den Dämmen werden sie gestellt. Viele ertrinken, weil sie ihr Gold nicht loslassen wollen. Die Spanier nennen sie die traurige Nacht.',g:{wins:3},rew:{gold:350}},
   {t:'Akt III · Totonacapan',txt:'Solange die Fremden einen Hafen an der Küste haben, kommen neue Schiffe mit neuen Männern, Pulver und Pferden. Die Totonaken haben sich ihnen angeschlossen. Nimm Veracruz.',vo:'Solange die Fremden einen Hafen an der Küste haben, kommen neue Schiffe mit neuen Männern, Pulver und Pferden. Die Totonaken haben sich ihnen angeschlossen.',g:{hold:['veracruz']},rew:{gold:400}},
   {t:'Akt IV · Die Fünfte Sonne',txt:'Die Mexica glauben, dass die Welt schon viermal untergegangen ist. Sie leben unter der Fünften Sonne, und die Sonne braucht Kraft, um jeden Morgen aufzugehen. In diesem Jahr geht sie über einer freien Stadt auf.',g:{hold:['tenochtitlan','oaxaca','veracruz']},rew:{gold:0}}],
   end:{t:'Tlatoani',txt:'Cuauhtémoc, der herabstoßende Adler, ist Tlatoani, der Sprecher der Mexica. Die Fremden sind vertrieben, für den Augenblick. Was soll die Zukunft bestimmen?',opts:[
     {l:'Die Dämme',d:'Garnisonen +20 % für 40 Runden',fx:{gar:0.2}},{l:'Die Märkte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Krieger',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{}},
 hundert:{n:'Die Hundert Tage',sub:'Napoleons Rückkehr',ep:4,year:1815,ypt:0.08,slot:'arverner',turns:45,img:'sc_napoleon',req:['napoleon','ostindien'],bonus:true,
  desc:'1815. Napoleon ist aus Elba geflohen. Ohne einen Schuss marschiert er nach Paris, die Truppen laufen zu ihm über. In Belgien sammeln sich Wellington und Blücher.',
  win:'In Wirklichkeit endete das Abenteuer am 18. Juni 1815 bei Waterloo. Napoleon starb sechs Jahre später als Gefangener auf Sankt Helena, mitten im Südatlantik.',
  lose:'Bei Waterloo bricht die Garde. Der Kaiser dankt ein zweites Mal ab, diesmal für immer. Ein britisches Schiff bringt ihn ans Ende der Welt.',
  feats:['Bonus-Geschichte','Wellington und Blücher','Zeit ist alles'],
  own:{arverner:['parisier','carnuten','kaleter','lexovier','remer','atrebaten','ambianer','bellovaker','armorika','osismer','haeduer','sequaner','lingonen','mandubier','arverner','lemoviker','bituriger','aquitanien','santonen','piktonen','massalia','narbo','tolosa','allobroger','vasconen','vocontier','segusiner'],
   briten:['nervier'],germanen:['eburonen','treverer','ubier']},
  peopleOf:{arverner:'frankrep',briten:'grossbritannien',germanen:'preussen',boier:'oesterreich',slawen:'russland'},
  armies:[{f:'arverner',p:'ambianer',hero:'Napoleon Bonaparte',u:[['spear','garde'],['sword','grenad'],['missile','voltig'],['missile','voltig'],['spear'],['cav','kuerass'],['cav','husar'],['art','feldkan']]},
   {f:'arverner',p:'remer',gen:'Marschall Ney',u:[['sword','grenad'],['spear'],['spear'],['missile','voltig'],['cav','kuerass'],['art','feldkan']]},
   {f:'briten',p:'nervier',gen:'Wellington',u:[['spear'],['spear'],['missile','jaeger'],['missile'],['cav'],['cav'],['art','feldkan']]},
   {f:'germanen',p:'eburonen',gen:'Blücher',u:[['spear'],['spear'],['missile'],['cav','husar'],['cav'],['art','feldkan']]}],
  allies:[['briten','germanen']],wars:[['arverner','briten'],['arverner','germanen']],cap:'parisier',startGold:900,
  reveal:['gallien_nord','gallien_mitte','gallien_sued','germ_west'],
  names:{nervier:['Brabant','Brüssel'],eburonen:['Lüttich','Namur'],ambianer:['Picardie','Amiens'],remer:['Champagne','Reims']},
  chapter:{t:'Die Hundert Tage',txt:'Am 1. März 1815 landet Napoleon mit tausend Mann bei Antibes. Das Regiment, das ihn aufhalten soll, steht ihm auf einer Straße bei Grenoble gegenüber. Er tritt vor und öffnet seinen Mantel: Wer seinen Kaiser töten will, der schieße. Die Soldaten werfen die Gewehre weg und jubeln. Zwanzig Tage später ist er in Paris. Doch ganz Europa rüstet gegen ihn.',steps:[
   {t:'Akt I · Die Armee des Nordens',txt:'Napoleon kann nicht warten, bis Österreicher und Russen heran sind. Er muss die Briten und die Preußen in Belgien schlagen, jeden für sich, bevor sie sich vereinen. Gewinne eine Schlacht.',vo:'Napoleon kann nicht warten, bis Österreicher und Russen heran sind. Er muss die Briten und die Preußen in Belgien schlagen, jeden für sich, bevor sie sich vereinen.',g:{wins:1},rew:{gold:300}},
   {t:'Akt II · Ligny',txt:'Bei Ligny trifft der Kaiser auf Blücher, einen alten Husaren von dreiundsiebzig Jahren. Der Feldmarschall stürzt mit seinem Pferd und wird überritten, doch er überlebt. Die Preußen weichen, aber sie sind nicht geschlagen.',g:{hold:['eburonen']},rew:{gold:350}},
   {t:'Akt II · Mont Saint-Jean',txt:'Wellington hat sich auf einem Höhenzug südlich von Brüssel eingegraben, hinter einer Hecke und zwei befestigten Gutshöfen. Es regnet die ganze Nacht. Wer den Höhenzug nimmt, nimmt Brüssel.',g:{hold:['nervier']},rew:{gold:400}},
   {t:'Akt III · Der Rhein',txt:'Mit Belgien in der Hand kann der Kaiser den Krieg an den Rhein tragen und die Verbündeten auseinanderhalten. Die Festungen am Fluss sind der Riegel.',g:{any:[['ubier','treverer'],1]},rew:{gold:400}},
   {t:'Akt IV · Ein Frieden',txt:'Siege allein beenden keinen Krieg. Napoleon braucht Geld und Zeit, damit die Höfe Europas verhandeln, statt weiter zu marschieren.',g:{gold:2500},rew:{gold:0}}],
   end:{t:'Der Kaiser bleibt',txt:'Gegen alle Wahrscheinlichkeit hält sich Napoleon auf dem Thron. Europa muss mit ihm verhandeln. Worauf soll das zweite Kaiserreich bauen?',opts:[
     {l:'Die Verfassung',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Der Handel',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Garde',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{}},
 harun:{cul:'arabisch',n:'Harun ar-Raschid',sub:'Bagdad und die Nächte',ep:1,year:786,ypt:0.5,slot:'seleukiden',turns:75,img:'ar_ev_gold',
  desc:'786. Der junge Harun ar-Raschid wird Kalif eines Reiches vom Atlas bis an den Indus. In Bagdad, der Runden Stadt, treffen sich Gelehrte, Händler und Dichter aus aller Welt. Doch der Hof ist voller Intrigen.',win:'Harun starb 809 auf dem Feldzug in Tus im Osten des Reiches. Seine Söhne kämpften um das Erbe in einem blutigen Bruderkrieg. Unter seinem Sohn al-Ma’mun erlebte das Haus der Weisheit seine größte Zeit. In den Erzählungen aus Tausendundeiner Nacht wurde Harun unsterblich.',lose:'Das Reich zerbricht an seinen Rändern. Statthalter machen sich selbständig, und in Bagdad regieren Intrigen statt Gesetze. Die Runde Stadt verliert ihren Glanz schneller, als die Dichter singen können.',
  feats:['Gelehrte fördern (Haus der Weisheit)','Durst in der Wüste','Aufstand im fernen Osten','Neue Einheiten: Chorasanische Garde, Naphthawerfer'],
  own:{seleukiden:['babylonien','mesene','samarra','assyrien','adiabene','dura','osroene','nisibis','hira','susiana','medien','persis','isfahan','elymais','rhagai','yazd','gilan','hyrkanien','syrien','damaskus','phoenikien','judaea','palmyra','nabataea','hedschas','yathrib','alexandria','memphis','pelusion','thebais','sinai','chorasan','herat','parthien','kerman','sistan'],
   bithynien:['bithynien','mysien','ionien','lydien','phrygien','galatien','paphlagonien','pontus','kappadokien','lykaonien','byzantion','troas','karien','pamphylien','lykien'],
   slawen:['kalmuken','aorsen','astrachan','sarmaten']},
  peopleOf:{seleukiden:'abbasiden',bithynien:'byzanz',slawen:'chasaren'},
  armies:[{f:'seleukiden',p:'babylonien',hero:'Harun ar-Raschid',u:[['cav','khurasani'],['cav','khurasani'],['cav','kamel'],['missile','naffat'],['sword','ghazi'],['spear'],['missile']]},
   {f:'seleukiden',p:'syrien',gen:'Jafar al-Barmaki',u:[['cav','khurasani'],['spear'],['spear'],['missile']]},{f:'seleukiden',p:'chorasan',gen:'Ali ibn Isa',u:[['cav'],['spear'],['missile']]},
   {f:'bithynien',p:'kappadokien',gen:'Nikephoros',u:[['cav','kata'],['cav','kata'],['spear'],['spear'],['missile']]},{f:'bithynien',p:'byzantion',u:[['spear'],['sword','varanger'],['missile']]}],
  allies:[],wars:[['seleukiden','bithynien']],cap:'babylonien',
  reveal:['mesopotamien','persien','levante','aegypten','arabien','anatolien','chorasan','kaukasus'],
  names:{babylonien:['Irak','Bagdad'],samarra:['Samarra','Samarra'],chorasan:['Chorasan','Merw'],syrien:['Syrien','Rakka'],kappadokien:['Kappadokien','Herakleia']},
  chapter:{t:'Harun ar-Raschid: Bagdad und die Nächte',txt:'Bagdad, 786. Die Runde Stadt am Tigris ist kaum dreißig Jahre alt und schon die größte der Welt. Auf ihren Märkten handelt man Seide aus China, Papier aus Samarkand und Pfeffer aus Indien. Der neue Kalif Harun ar-Raschid ist etwa zwanzig. Er betet viel, feiert gern und führt seine Heere selbst über die Berge. Neben ihm steht die mächtige Familie der Barmakiden.',steps:[
   {t:'Akt I · Das Haus der Weisheit',txt:'In Bagdad gibt es Papier, billiger als Pergament und leichter als Papyrus. Plötzlich können Bücher abgeschrieben werden wie nie zuvor. Harun sammelt Schriften der Griechen, Perser und Inder. Gelehrte sollen sie übersetzen, Ärzte, Astronomen und Mathematiker. Baue in Bagdad ein Haus der Weisheit.',vo:'In Bagdad gibt es Papier, billiger als Pergament und leichter als Papyrus. Plötzlich können Bücher abgeschrieben werden wie nie zuvor. Harun sammelt Schriften der Griechen, Perser und Inder. Gelehrte sollen sie übersetzen, Ärzte, Astronomen und Mathematiker.',g:{build:['weisheit',1,'babylonien']},rew:{rp:0.1}},
   {t:'Akt I · Sommerfeldzug',txt:'Jeden Sommer ziehen die Heere des Kalifen über die Pässe des Taurus in das Land der Byzantiner. Es sind Feldzüge um Ruhm, Beute und Gefangene. Harun reitet selbst mit, im Panzer und mit einer Kappe, auf der man lesen kann: Kämpfer für den Glauben, Pilger nach Mekka.',g:{any:[['kilikien','kappadokien','lykaonien','melitene'],2]},rew:{gold:400}},
   {t:'Akt II · Tribut aus Konstantinopel',txt:'Kaiser Nikephoros in Konstantinopel weigert sich, den Tribut weiter zu zahlen. Er schreibt dem Kalifen einen hochmütigen Brief. Harun antwortet auf der Rückseite: Die Antwort wirst du sehen, nicht hören. Doch Krieg kostet, und in byzantinischen Kerkern sitzen viele Gefangene.',g:{cond:'choice',flag:'byz',txt:'Über Byzanz entscheiden.'},rew:{gold:0},choice:[
     {l:'Tribut erzwingen',d:'Steuern +10 % für 30 Runden, Krieg bleibt.',act:'harun_tribut'},{l:'Gefangene austauschen',d:'Frieden für 15 Runden, Ordnung +1 für 20 Runden, Ruhm +10.',act:'harun_frieden'}]},
   {t:'Akt II · Übersetzer',txt:'Christliche, jüdische und muslimische Gelehrte sitzen beieinander und übertragen Aristoteles, Galen und indische Zahlen ins Arabische. Ihre Bücher werden noch in Europa gelesen werden, wenn Bagdad längst gefallen ist.',g:{cond:'gel',n:2,txt:'Zweimal Gelehrte fördern (Übersicht, Zeichen der Zeit).'},rew:{gold:300}},
   {t:'Akt III · Der Sturz der Barmakiden',txt:'Die Barmakiden verwalten das Reich, und sie verwalten es gut. Ihre Paläste sind prächtiger als die des Kalifen, ihre Freigebigkeit ist sprichwörtlich. Am Hof flüstert man, sie seien zu mächtig geworden. Harun schweigt lange.',g:{cond:'choice',flag:'barmak',txt:'Über die Barmakiden entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Barmakiden stürzen',d:'800 Gold aus ihrem Besitz, Ordnung −1 für 15 Runden.',act:'harun_sturz'},{l:'Ihnen weiter vertrauen',d:'Steuern +10 % für 30 Runden.',act:'harun_vertrauen'}]},
   {t:'Akt III · Aufstand in Chorasan',txt:'Im fernen Samarkand erhebt sich Rafi ibn al-Layth gegen den Statthalter von Chorasan. Der Aufstand breitet sich aus, und das Reich droht im Osten zu zerfallen. Der Kalif, krank und müde, bricht selbst nach Osten auf.',g:{hold:['chorasan','herat','parthien']},rew:{gold:400}},
   {t:'Akt IV · Tausendundeine Nacht',txt:'Die Märkte Bagdads quellen über, die Dichter preisen den Kalifen, und Abu Nuwas spottet in seinen Versen über alles und jeden. Bagdad soll glänzen, wie man es Jahrhunderte später in den Geschichten von Tausendundeiner Nacht erzählen wird.',g:{gold:2000},rew:{gold:0}}],
   end:{t:'Das goldene Zeitalter',txt:'Harun ar-Raschid hinterlässt ein Reich der Bücher, Märkte und Moscheen. Einen Elefanten hat er Karl dem Großen geschickt, eine Wasseruhr hat die Franken staunen lassen. Was soll bleiben?',opts:[
     {l:'Die Gelehrten',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}},{l:'Die Märkte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Grenzfestungen',d:'Garnison +25 % für 40 Runden',fx:{gar:0.25}}]}},
  hooks:{5:f=>{const L=['chorasan','herat','parthien','kerman'].map(id=>PI[id]).filter(i=>i!=null&&S.prov[i].owner===f);if(!L.length)return;const R='polen',F=S.fac[R];F.alive=true;F.born=true;F.people='rafi';applyPeople(R);F.gold=Math.max(F.gold||0,300);
     for(const i of L){S.prov[i][OWN()]=R;S.prov[i].gar=Math.max(8,S.prov[i].gar);}S.armies.filter(a=>a.f===f&&L.includes(a.p)).forEach(a=>{a.f=R;});scenArmy(R,L[0],[['cav','khurasani'],['cav','harch'],['spear'],['spear'],['missile']],'Rafi ibn al-Layth');
     try{declareWar(R,f,true);}catch(e){}refreshOwnership();addLog('Chorasan erhebt sich gegen den Kalifen.',true,'bad');}},
  gold:f=>(S.scen.flags.gel||0)>=3&&provsOf(f).length>=S.startN},
 saladin:{n:'Saladin',sub:'Der Weg nach Jerusalem',ep:2,year:1169,ypt:0.33,slot:'ptolemaeer',turns:75,img:'hist_kreuzzug',
  desc:'1169. Saladin ist Wesir eines Kalifen, den er nicht achtet, und Diener eines Herrn, der ihm misstraut. An der Küste stehen die Burgen der Kreuzfahrer. Sein Weg führt nach Hattin und nach Jerusalem.',win:'Saladin starb 1193 in Damaskus, wenige Monate nach dem Frieden mit Richard Löwenherz. Jerusalem blieb in muslimischer Hand, christliche Pilger durften es besuchen. Sein Ruf als großmütiger Herrscher überdauerte sogar in den Ritterromanen seiner Gegner.',lose:'Das Bündnis der Emire zerfällt, und die Kreuzfahrer behalten ihre Burgen. Jerusalem bleibt unerreichbar, und Saladins Name verblasst zwischen den vielen Herren seiner Zeit.',
  feats:['Durst in der Wüste','Pilgerfahrt nach Mekka','Gesetzbuch','Neue Einheiten: Halqa-Reiter, Templer, Mamluken'],
  own:{ptolemaeer:['alexandria','memphis','thebais','pelusion','sinai'],seldsch:['damaskus','syrien','palmyra','osroene','dura','nisibis','assyrien'],
   rom:['judaea','phoenikien','nabataea'],bithynien:['bithynien','mysien','ionien','lydien','troas','karien','byzantion','zypern'],seleukiden:['babylonien','mesene','samarra','susiana'],
   pontus:['kappadokien','lykaonien','galatien','phrygien','kilikien']},
  peopleOf:{ptolemaeer:'ayyub',seldsch:'zengiden',rom:'kreuzfahrer',bithynien:'byzanz',seleukiden:'abbasiden',pontus:'seldschuken'},
  armies:[{f:'ptolemaeer',p:'memphis',hero:'Saladin',u:[['cav','halqa'],['cav','halqa'],['cav','mamluk'],['cav','kamel'],['sword','ghazi'],['spear'],['missile']]},
   {f:'ptolemaeer',p:'alexandria',gen:'al-Adil',u:[['cav','halqa'],['spear'],['spear'],['missile','armbr']]},
   {f:'seldsch',p:'damaskus',gen:'Nur ad-Din',u:[['cav','mamluk'],['cav','mamluk'],['spear'],['missile']]},
   {f:'rom',p:'judaea',gen:'Guido von Lusignan',u:[['cav','ritter'],['cav','templer'],['cav','feudal'],['spear','sergeant'],['spear','sergeant'],['missile','armbr']]},
   {f:'rom',p:'phoenikien',gen:'Raimund von Tripolis',u:[['cav','feudal'],['spear','sergeant'],['missile','armbr']]}],
  allies:[['ptolemaeer','seldsch']],wars:[],cap:'memphis',
  reveal:['aegypten','levante','mesopotamien','arabien','anatolien'],
  names:{memphis:['Ägypten','Kairo'],judaea:['Königreich Jerusalem','Jerusalem'],phoenikien:['Tripolis und Akkon','Akkon'],damaskus:['Damaskus','Damaskus'],syrien:['Nordsyrien','Aleppo'],assyrien:['Mossul','Mossul'],nabataea:['Oultrejordain','Kerak']},
  chapter:{t:'Saladin: Der Weg nach Jerusalem',txt:'Kairo, 1169. Yusuf ibn Ayyub, den man Salah ad-Din nennt, ist über dreißig, ein Kurde aus Tikrit. Er wurde Wesir des Fatimiden-Kalifen, nachdem sein Onkel plötzlich starb. Er dient einem jungen Kalifen, dessen Glauben er nicht teilt, und einem Herrn in Damaskus, Nur ad-Din, der ihm misstraut. Man sagt, er sei großzügig, auch gegen Feinde. Zuerst muss er überleben.',steps:[
   {t:'Akt I · Das Ende der Fatimiden',txt:'Der junge Kalif al-Adid liegt im Sterben. Seit zweihundert Jahren betet man in Ägypten für die Kalifen der Fatimiden. Bagdad und Damaskus verlangen, dass endlich wieder der Name des Kalifen von Bagdad im Freitagsgebet genannt wird. Saladin muss entscheiden, wie viel Altes er umstürzen will.',g:{cond:'choice',flag:'fatimid',txt:'Über das Kalifat entscheiden.'},rew:{gold:0},choice:[
     {l:'Das Kalifat beenden',d:'Ruhm +10, Freundschaft mit Bagdad.',act:'sal_ende'},{l:'Den Schein wahren',d:'Ordnung +1 für 20 Runden.',act:'sal_schein'}]},
   {t:'Akt I · Damaskus',txt:'Im Mai 1174 stirbt Nur ad-Din. Sein Sohn ist ein Kind, und um ihn streiten die Emire. Die Bürger von Damaskus fürchten die Kreuzfahrer und den Zerfall. Sie schicken Boten nach Kairo: Wenn Saladin kommt, öffnen sie die Tore.',g:{hold:['damaskus']},rew:{gold:400}},
   {t:'Akt II · Aleppo und Mossul',txt:'Aleppo und Mossul gehören noch anderen Herren. Jahre vergehen mit Belagerungen, Verträgen und Hochzeiten. Erst wenn Syrien und das Land zwischen Euphrat und Tigris unter einer Hand sind, kann man die Franken ernsthaft angreifen.',g:{any:[['syrien','osroene','assyrien','nisibis'],2]},rew:{atk:0.05}},
   {t:'Akt II · Hattin',txt:'Rainald von Châtillon, Herr der Burg Kerak, überfällt mitten im Waffenstillstand eine Karawane. Saladin schwört, ihn mit eigener Hand zu töten. Im Juli 1187 lockt er das Heer der Kreuzfahrer in die glühende Hitze bei Tiberias. An den Hörnern von Hattin brennt das Gras, und den Rittern geht das Wasser aus. Lock den Feind in die Hitze und schlage ihn.',vo:'Rainald von Châtillon, Herr der Burg Kerak, überfällt mitten im Waffenstillstand eine Karawane. Saladin schwört, ihn mit eigener Hand zu töten. Im Juli 1187 lockt er das Heer der Kreuzfahrer in die glühende Hitze bei Tiberias. An den Hörnern von Hattin brennt das Gras, und den Rittern geht das Wasser aus.',g:{wins:2},rew:{gold:400}},
   {t:'Akt III · Jerusalem',txt:'Nach Hattin ist das Königreich Jerusalem fast ohne Verteidiger. Eine Stadt nach der anderen ergibt sich. Vor Jerusalem verhandelt Balian von Ibelin, der mit wenigen Rittern die Mauern hält. Er droht, die heiligen Stätten zu zerstören, wenn man keinen Abzug gewährt.',g:{hold:['judaea']},rew:{gold:500}},
   {t:'Akt III · Gnade oder Rache',txt:'Im Jahr 1099 haben die Kreuzfahrer bei der Eroberung Jerusalems ein Blutbad angerichtet. Viele in Saladins Heer wollen Rache. Nun liegt die Stadt in seiner Hand, und Tausende Christen warten auf ihr Urteil.',g:{cond:'choice',flag:'gnade',txt:'Über die Bewohner entscheiden.'},rew:{gold:0},choice:[
     {l:'Freier Abzug gegen Lösegeld',d:'Ruhm +20, Ordnung +2 für 20 Runden.',act:'sal_gnade'},{l:'Rache',d:'600 Gold Beute, Unruhe in der Levante.',act:'sal_rache'}]},
   {t:'Akt IV · Der Dritte Kreuzzug',txt:'Ganz Europa ist in Aufruhr. Der Kaiser ertrinkt auf dem Weg ins Heilige Land, doch die Könige von England und Frankreich kommen. Richard, den man Löwenherz nennt, landet bei Akkon. Er ist ein glänzender Feldherr. Jerusalem muss gehalten werden, Monat um Monat.',g:{cond:'holdfor',ids:['judaea'],n:12,k:'jhold',txt:'Jerusalem 12 Runden halten.'},rew:{gold:0}}],
   end:{t:'Sultan von Ägypten und Syrien',txt:'Saladin ist Sultan von Ägypten und Syrien. Er stirbt arm, denn er hat alles verschenkt, und seine Freunde müssen Geld leihen, um ihn zu begraben. Was soll von ihm bleiben?',opts:[
     {l:'Der Ruf der Großmut',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Zitadelle von Kairo',d:'Garnison +25 % für 40 Runden',fx:{gar:0.25}},{l:'Das Heer der Mamluken',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{1:f=>{try{const d=dip(f,'seldsch');d.st='peace';d.rel=0;}catch(e){}addLog('Nur ad-Din ist tot. Seine Erben trauen Saladin nicht.',true,'info');},
   3:f=>{try{declareWar(f,'rom',true);}catch(e){}addLog('Krieg mit dem Königreich Jerusalem.',true,'bad');},
   6:f=>{const R='rom',F=S.fac[R];const ak=PI.phoenikien;if(S.prov[ak].owner!==R){S.prov[ak][OWN()]=R;F.alive=true;}const a=scenArmy(R,ak,[['cav','ritter'],['cav','ritter'],['cav','templer'],['spear','sergeant'],['spear','sergeant'],['missile','armbr'],['missile','lang'],['sword','hellebarde']],'Richard Löwenherz');a.gen.lvl=6;
     try{declareWar(R,f,true);}catch(e){}refreshOwnership();addLog('Richard Löwenherz landet bei Akkon.',true,'bad');}},
  gold:f=>S.scen.flags.gnade_ja&&S.prov[PI.judaea].owner===f},
 mongolen:{n:'Der Mongolensturm',sub:'Batu und Subutai im Westen',ep:2,year:1236,ypt:0.12,slot:'osmanen',turns:70,img:'hist_hunnen',
  desc:'1236. Der Großkhan schickt seine Neffen und den alten Feldherrn Subutai nach Westen, so weit die Hufe der mongolischen Pferde tragen. Vor ihnen liegen Wolga, Rus, Polen und Ungarn.',win:'Die Mongolen kehrten 1242 um, Westeuropa blieb verschont. Die Goldene Horde herrschte über zwei Jahrhunderte über die russischen Fürstentümer, die ihr Tribut zahlten. Ihre Poststationen verbanden Asien und Europa wie nie zuvor. Kaufleute wie die Brüder Polo reisten auf diesen Wegen.',lose:'Der Feldzug versandet in Wäldern und Sümpfen. Die Prinzen zerstreiten sich, und das Heer kehrt ohne Beute in die Steppe zurück. Der Westen hört nur ein fernes Gerücht.',
  feats:['Steppenreiter verlieren fern vom Nachschub nichts','Gefrorene Flüsse im Winter','Gebiete zum Abfall bewegen','Neue Einheiten: Mongolische Bogenreiter, Mongolische Lanzenreiter, Belagerungsingenieure'],
  own:{osmanen:['kalmuken','aorsen','jaik','kasachen','orenburg','nogaier','baschkiren'],seleukiden:['wolgabulgaren','samara','astrachan','perm','mordwinen','komi'],
   dakier:['skythen','roxolanen','sarmaten','olbia','bastarnen'],slawen:['budiner','neurer','sewerien','woronesch','dregowitschen','smolensk','ilmen','oka','rostow','beloosero','wjatka','waldai','kursk','polesien'],
   polen:['gutonen','veneter_w','kotiner','lugier','semnonen'],iberer:['pannonien','aquincum','jazygen','savia','transsilvanien','dakien']},
  peopleOf:{osmanen:'mongolen',seleukiden:'wolgabulgaren_v',dakier:'kumanen',slawen:'kiewer_rus',polen:'polen',iberer:'ungarn'},
  armies:[{f:'osmanen',p:'kalmuken',hero:'Subutai',u:[['cav','mongbog'],['cav','mongbog'],['cav','mongbog'],['cav','mongbog'],['cav','mongpanz'],['cav','mongpanz'],['art','chinkat']]},
   {f:'osmanen',p:'aorsen',gen:'Batu Khan',u:[['cav','mongbog'],['cav','mongbog'],['cav','mongbog'],['cav','mongpanz']]},{f:'osmanen',p:'baschkiren',gen:'Möngke',u:[['cav','mongbog'],['cav','mongbog'],['cav','mongpanz']]},
   {f:'seleukiden',p:'wolgabulgaren',u:[['cav'],['spear'],['spear'],['missile']]},{f:'dakier',p:'skythen',gen:'Köten Khan',u:[['cav','harch'],['cav','harch'],['cav']]},
   {f:'slawen',p:'rostow',gen:'Juri von Wladimir',u:[['cav','feudal'],['spear'],['spear'],['missile']]},{f:'slawen',p:'neurer',u:[['cav','feudal'],['spear','speermil'],['missile']]},
   {f:'polen',p:'lugier',gen:'Heinrich der Fromme',u:[['cav','ritter'],['cav','feudal'],['spear','sergeant'],['missile','armbr']]},{f:'iberer',p:'pannonien',gen:'König Béla',u:[['cav','feudal'],['cav','feudal'],['cav','harch'],['spear'],['missile','armbr']]}],
  allies:[],wars:[['osmanen','seleukiden']],cap:'kalmuken',
  reveal:['steppe','wolga','rus','weichsel','pannonien','dakien'],
  names:{kalmuken:['Kaspische Steppe','Sarai'],wolgabulgaren:['Wolgabulgarien','Bolgar'],rostow:['Wladimir-Susdal','Wladimir'],oka:['Rjasan','Rjasan'],neurer:['Kiew','Kiew'],lugier:['Schlesien','Liegnitz'],kotiner:['Kleinpolen','Krakau'],pannonien:['Ungarn','Gran'],aquincum:['Pest','Pest'],jazygen:['Theißebene','Mohi']},
  chapter:{t:'Der Mongolensturm: Batu und Subutai im Westen',txt:'Karakorum, 1235. Auf einer großen Versammlung beschließt der Großkhan Ögedei, seine Heere nach Westen zu schicken. Den Befehl führt Batu, ein Enkel Dschingis Khans, doch die Schlachten plant Subutai. Er ist über sechzig und hat mehr Schlachten gewonnen als jeder andere lebende Feldherr. Jeder Reiter führt mehrere Pferde mit und wechselt sie unterwegs. So legt das Heer Strecken zurück, die in Europa niemand für möglich hält.',steps:[
   {t:'Akt I · Wolgabulgarien',txt:'Bolgar an der Wolga ist eine reiche Handelsstadt, mit Moscheen, Märkten und Pelzhändlern aus dem Norden. Ihre Kaufleute wissen, was im Osten geschieht, und haben die Wälle verstärkt. Es wird die erste Stadt sein, die fällt.',g:{hold:['wolgabulgaren']},rew:{gold:300}},
   {t:'Akt I · Die Kumanen',txt:'In der Steppe zwischen Wolga und Donau ziehen die Kumanen mit ihren Herden. Sie sind Reiter wie die Mongolen und kennen jede Wasserstelle. Viele fliehen nach Westen, bis nach Ungarn. Wer die Steppe beherrschen will, muss sie vertreiben.',g:{any:[['skythen','roxolanen','sarmaten','olbia'],2]},rew:{gold:300}},
   {t:'Akt II · Winterfeldzug',txt:'Im Winter sind die Flüsse der Rus zu Straßen aus Eis geworden, und die Wälder bieten keinen Schutz mehr. Die Fürsten streiten untereinander und schicken einander keine Hilfe. Rjasan wird belagert, dann Wladimir.',g:{hold:['oka','rostow']},rew:{gold:400}},
   {t:'Akt II · Kiew',txt:'Kiew, die Mutter der russischen Städte, mit goldenen Kuppeln über dem Dnepr. Möngke, ein Vetter Batus, schickt Gesandte und verlangt Unterwerfung. Die Stadt tötet die Gesandten. Im Dezember 1240 rücken die Belagerungsmaschinen an.',g:{hold:['neurer']},rew:{gold:400}},
   {t:'Akt III · Liegnitz',txt:'Während das Hauptheer nach Ungarn zieht, reitet ein kleineres Heer durch Polen nach Norden. Es soll verhindern, dass Polen und Böhmen den Ungarn zu Hilfe kommen. Bei Liegnitz stellt sich Herzog Heinrich von Schlesien mit Rittern und Fußvolk in den Weg. Mit einem Heer Schlesien oder Kleinpolen erreichen.',vo:'Während das Hauptheer nach Ungarn zieht, reitet ein kleineres Heer durch Polen nach Norden. Es soll verhindern, dass Polen und Böhmen den Ungarn zu Hilfe kommen. Bei Liegnitz stellt sich Herzog Heinrich von Schlesien mit Rittern und Fußvolk in den Weg.',g:{cond:'dort',ids:['lugier','kotiner'],txt:'Mit einem Heer in Schlesien oder Kleinpolen stehen.'},rew:{gold:300}},
   {t:'Akt III · Mohi',txt:'König Béla von Ungarn hat die geflohenen Kumanen aufgenommen. Nun stehen die Mongolen an seinen Grenzen. Im April 1241 lagert sein Heer am Fluss Sajó bei Mohi, eng gedrängt hinter einer Wagenburg. In der Nacht überqueren die Mongolen den Fluss.',g:{hold:['pannonien']},rew:{atk:0.05}},
   {t:'Akt IV · Nachricht aus Karakorum',txt:'Im Frühjahr 1242 erreicht ein Bote das Lager. Er ist Monate durch die Steppe geritten: Der Großkhan Ögedei ist tot. Die Prinzen sollen nach Karakorum zurückkehren und einen neuen Khan wählen. Westeuropa liegt offen vor den Reitern.',g:{cond:'choice',flag:'kurultai',txt:'Über die Rückkehr entscheiden.'},rew:{gold:0},choice:[
     {l:'Zum Kurultai reiten',d:'Die Prinzen reiten heim. 800 Gold aus der Beute.',act:'mong_heim'},{l:'Bleiben: die Goldene Horde',d:'Ruhm +20, Ordnung +1 für 30 Runden.',act:'mong_horde'}]}],
   end:{t:'Die Goldene Horde',txt:'An der unteren Wolga entsteht eine Stadt aus Zelten, Lehmhäusern und Palästen: Sarai. Von hier aus herrscht die Goldene Horde über die Steppe und über die Fürsten der Rus. Was soll bleiben?',opts:[
     {l:'Der Tribut der Fürsten',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Pferdeherden',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Poststationen',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{2:f=>{try{declareWar(f,'slawen',true);}catch(e){}},4:f=>{try{declareWar(f,'polen',true);declareWar(f,'iberer',true);}catch(e){}}},
  gold:f=>['pannonien','neurer'].every(id=>S.prov[PI[id]].owner===f)},
 mansa:{n:'Mansa Musa',sub:'Der Goldene König',ep:2,year:1312,ypt:0.5,slot:'ghana',turns:70,img:'hist_mansamusa',
  desc:'1312. Musa Keita wird Mansa von Mali. Sein Reich hat mehr Gold als jedes andere der Welt, doch kaum jemand außerhalb Afrikas kennt seinen Namen. Das soll sich ändern.',win:'Mansa Musa starb um 1337. Sein Reich blühte noch einige Jahrzehnte, dann übernahm das Songhai-Reich von Gao aus die Macht am Niger. Die Moschee von Djinguereber steht bis heute in Timbuktu. In den Bibliotheken der Stadt wurden Hunderttausende Handschriften bewahrt.',lose:'Das Gold fließt an Mali vorbei, die Karawanen nehmen andere Wege. Timbuktu bleibt eine kleine Stadt am Rand der Wüste, und kein Kartenzeichner in Europa kennt den Namen des Mansa.',
  feats:['Pilgerfahrt nach Mekka','Gelehrte fördern (Sankore)','Goldkarawanen','Neue Einheiten: Mandinka-Lanzenreiter, Mandé-Bogenschützen'],
  own:{ghana:['mali_k','ghana','takrur','senegambia','futa','audaghost','sierra'],karthago:['gao','air'],numider:['mauretanien','volubilis','atlas','westnumidien','sidschilmasa'],
   ptolemaeer:['alexandria','memphis','pelusion','thebais','sinai','judaea','damaskus'],illyrer:['tuat','wargla'],samniten:['mossi','bono']},
  peopleOf:{ghana:'mali',karthago:'songhai',numider:'marokko',ptolemaeer:'mamluken',illyrer:'tuareg',samniten:'mossi_k'},
  armies:[{f:'ghana',p:'mali_k',hero:'Mansa Musa',u:[['cav','mandinka'],['cav','mandinka'],['missile','malibog'],['missile','malibog'],['spear'],['spear'],['sword']]},
   {f:'ghana',p:'ghana',gen:'Saran Mandian',u:[['cav','mandinka'],['missile','malibog'],['spear']]},{f:'karthago',p:'gao',u:[['cav'],['cav','kamel'],['spear'],['missile']]},
   {f:'samniten',p:'mossi',u:[['cav'],['cav'],['missile']]}],
  allies:[['ghana','ptolemaeer']],wars:[],cap:'mali_k',
  reveal:['sahel_w','sahel_o','sahara','maur','aegypten','arabien'],
  names:{mali_k:['Mali','Niani'],timbuktu:['Timbuktu','Timbuktu'],gao:['Gao','Gao'],memphis:['Ägypten','Kairo']},
  chapter:{t:'Mansa Musa: Der Goldene König',txt:'Niani am oberen Niger, 1312. Der neue Mansa von Mali heißt Musa. Sein Vorgänger ist mit einer großen Flotte in den westlichen Ozean gefahren und nicht zurückgekehrt. Nun herrscht Musa über eines der größten Reiche der Welt. Sein Gold kommt aus den Minen von Bambuk und Bure, das Salz in Platten aus der Wüste. Musa will, dass die Welt von Mali hört.',steps:[
   {t:'Akt I · Die Schatzkammer',txt:'Am Hof des Mansa liegen die Goldklumpen offen da, der größte so schwer wie ein Stein. Das Gold aus der Erde gehört dem König, den Staub dürfen die Leute behalten. Jede Karawane, die durch das Reich zieht, zahlt Zoll. Ein Mansa zeigt seine Macht durch das, was er besitzt und was er verschenkt.',g:{gold:800},rew:{order:1}},
   {t:'Akt I · Timbuktu',txt:'Timbuktu ist eine kleine Stadt am Rand der Wüste, wo der Niger seinen nördlichsten Bogen macht. Hier treffen Kamele aus der Sahara auf Boote vom Fluss. Die Händler suchen Schutz vor Räubern und Tuareg. Unter dem Schutz des Mansa könnte die Stadt groß werden.',g:{hold:['timbuktu']},rew:{gold:300}},
   {t:'Akt II · Die Pilgerfahrt',txt:'Im Jahr 1324 bricht Musa zur Pilgerfahrt nach Mekka auf. Mit ihm ziehen Tausende Begleiter und lange Kamelzüge, beladen mit Gold. In Kairo verschenkt er so viel, dass der Wert des Goldes noch Jahre später gesunken ist. Die Welt soll von Mali hören.',g:{cond:'hadsch',txt:'Die Pilgerfahrt nach Mekka antreten (Übersicht, Zeichen der Zeit).'},rew:{gold:0}},
   {t:'Akt II · Gao',txt:'Während der Mansa unterwegs ist, zieht sein Feldherr nach Osten den Niger hinab. Gao, die Stadt der Songhai, ist reich und stolz und zahlt nicht gern Tribut. Wer Gao beherrscht, beherrscht den mittleren Niger.',g:{hold:['gao']},rew:{gold:400}},
   {t:'Akt III · Die Große Moschee',txt:'Aus Mekka hat Musa einen Dichter und Baumeister aus Andalusien mitgebracht, Abu Ishaq as-Sahili. In Timbuktu soll er eine große Moschee errichten, aus Lehm, Stroh und Holzbalken, die aus den Mauern ragen wie Stacheln. Jedes Jahr nach der Regenzeit wird sie neu verputzt.',g:{build:['lehmmoschee',2,'timbuktu']},rew:{gold:300}},
   {t:'Akt III · Sankore',txt:'Gelehrte aus Kairo und Fès kommen nach Timbuktu, mit Kisten voller Bücher. Bald gilt eine Handschrift hier mehr als eine Ladung Salz. Um die Moschee von Sankore wachsen Schulen, in denen Recht, Astronomie und Medizin gelehrt werden.',g:{cond:'gel',n:2,txt:'Zweimal Gelehrte fördern.'},rew:{rp:0.1}},
   {t:'Akt IV · Das Goldland',txt:'Malis Gold zieht durch die Sahara nach Norden, an die Küste Afrikas und weiter über das Meer. Händler aus Genua und Katalonien fragen nach seiner Herkunft. Handelsverträge machen das Reich unermesslich reich.',g:{trade:3},rew:{gold:0}}],
   end:{t:'Der reichste Mensch',txt:'Auf einer Karte aus Mallorca sitzt der Mansa auf einem Thron, einen Goldklumpen in der Hand. Noch Jahrhunderte später erzählt man von ihm. Was soll bleiben?',opts:[
     {l:'Die Bücher von Timbuktu',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}},{l:'Die Karawanen',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Der Frieden im Reich',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{3:f=>{try{declareWar(f,'karthago',true);}catch(e){}}},
  gold:f=>S.scen.flags.hadsch&&S.fac[f].gold>=2000},
 venedig:{house:'Dandolo',cul:'latein',n:'Venedig',sub:'Herrin der Meere',ep:2,year:1198,ypt:0.5,slot:'etrusker',turns:75,img:'naval_win',
  desc:'1198. Die Kreuzfahrer brauchen Schiffe, Venedig baut sie. Doch sie können nicht bezahlen. Der greise, fast blinde Doge Enrico Dandolo hat einen Plan, und der führt nicht nach Jerusalem.',win:'Dandolo starb 1205 in Konstantinopel und wurde in der Hagia Sophia begraben. Venedig blieb fast sechshundert Jahre eine freie Republik, bis Napoleon sie 1797 auflöste. Die vier bronzenen Pferde aus Konstantinopel stehen noch heute in San Marco.',lose:'Die Galeeren bleiben im Hafen, die Häfen gehen an Genua. Venedig bleibt eine Stadt am Rand der Adria, reich, aber ohne Reich.',
  feats:['Galeerenkonvoi (Handelskontor und Häfen)','Bundesgenossen abwerben','Neue Einheiten: Galeerenarmbruster, Condottieri'],
  own:{etrusker:['venetien'],iberer:['dalmatien','liburnien','pannonien','savia','aquincum','japoden'],bithynien:['byzantion','makedonien','chalkidike','abdera','thessalien','attika','achaia','messenien','kreta','ionien','lydien','mysien','bithynien','troas','zypern'],
   massilia:['ligurien'],boier:['cenomanen','aemilia','insubrien']},startGold:900,
  peopleOf:{etrusker:'venedig',iberer:'ungarn',bithynien:'byzanz',massilia:'genua',boier:'italien_staaten'},
  armies:[{f:'etrusker',p:'venetien',hero:'Enrico Dandolo',u:[['missile','balestr'],['missile','balestr'],['missile','balestr'],['spear','sergeant'],['spear','sergeant'],['spear','sergeant'],['cav','feudal'],['cav','feudal'],['cav','condott'],['sword']]},
   {f:'iberer',p:'liburnien',u:[['spear'],['missile'],['cav','feudal']]},{f:'bithynien',p:'byzantion',gen:'Alexios III.',u:[['sword','varanger'],['sword','varanger'],['spear'],['missile'],['cav','kata']]},
   {f:'massilia',p:'ligurien',gen:'Lamba Doria',u:[['missile','armbr'],['spear'],['spear']]}],
  allies:[['etrusker','boier']],wars:[],cap:'venetien',
  reveal:['it_nord','illyrien','makedonien','hellas','kleinasien','pannonien'],
  names:{venetien:['Venedig','Venedig'],liburnien:['Zara','Zara'],byzantion:['Konstantinopel','Konstantinopel'],messenien:['Modon und Coron','Modon'],ligurien:['Genua','Genua'],kreta:['Kreta','Candia']},
  chapter:{t:'Venedig: Herrin der Meere',txt:'Venedig ist eine Stadt ohne Land, gebaut auf Pfählen in einer Lagune. Was sie braucht, holt sie über das Meer: Holz aus Istrien, Salz aus Chioggia, Seide und Pfeffer aus dem Osten. Ihr Doge Enrico Dandolo ist über achtzig und kann kaum noch sehen. Doch er ist der schärfste Kopf am Mittelmeer. Ein neuer Kreuzzug wird geplant, und Venedig soll die Flotte stellen.',steps:[
   {t:'Akt I · Der Vertrag der Kreuzfahrer',txt:'Im Jahr 1201 schließen die Kreuzfahrer einen Vertrag: Venedig baut Schiffe für über dreißigtausend Mann, gegen fünfundachtzigtausend Mark Silber. Doch es kommen viel weniger Ritter als erwartet, und es fehlen vierunddreißigtausend Mark. Dandolo hat einen Vorschlag, wie sie ihre Schuld abarbeiten können.',g:{cond:'choice',flag:'zara',txt:'Über die Schuld entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Schuld in Zara abarbeiten',d:'Drei Einheiten Kreuzfahrer schließen sich an, Krieg mit Ungarn.',act:'ven_zara'},{l:'Bargeld verlangen',d:'600 Gold, die Kreuzfahrer ziehen ohne dich.',act:'ven_geld'}]},
   {t:'Akt I · Zara',txt:'Zara an der dalmatinischen Küste hat sich von Venedig losgesagt und dem König von Ungarn unterstellt. Es ist eine christliche Stadt. Der Papst verbietet den Angriff und droht mit dem Bann. Die Flotte segelt trotzdem.',g:{hold:['liburnien']},rew:{gold:300}},
   {t:'Akt II · Konstantinopel',txt:'Ein vertriebener Prinz aus Konstantinopel, Alexios, kommt ins Lager. Er verspricht Gold, Soldaten und die Einheit der Kirchen, wenn man seinen Vater wieder auf den Thron setzt. So richtet sich die Flotte gegen die reichste Stadt der Welt. Dandolo steht im Bug der ersten Galeere, als sie die Mauer am Goldenen Horn erreicht.',g:{hold:['byzantion']},rew:{gold:800}},
   {t:'Akt II · Ein Viertel und ein halbes Viertel',txt:'Im April 1204 ist Konstantinopel gefallen und geplündert. Die Sieger teilen das Reich der Griechen untereinander auf. Der Doge nennt sich nun Herr über ein Viertel und ein halbes Viertel des Römischen Reiches. Doch Venedig will keine Länder, sondern Häfen.',g:{cond:'choice',flag:'teilung',txt:'Über die Beute entscheiden.'},rew:{gold:0},choice:[
     {l:'Kreta und die Häfen',d:'Kreta und Modon werden venezianisch.',act:'ven_haefen'},{l:'Gold und Reliquien',d:'1000 Gold.',act:'ven_gold'}]},
   {t:'Akt III · Stato da Mar',txt:'Von der Lagune bis nach Zypern zieht sich eine Kette von Häfen, Festungen und Inseln. Hier holen die Galeeren Wasser, hier lagern die Kaufleute ihre Waren, hier wartet man auf den Wind. Die Venezianer nennen es den Stato da Mar, den Staat auf dem Meer.',g:{any:[['kreta','messenien','achaia','dalmatien','zypern','ionien','attika'],3]},rew:{gold:400}},
   {t:'Akt III · Chioggia',txt:'Genua ist Venedigs bitterster Rivale. Im Jahr 1379 erobert seine Flotte Chioggia am Rand der Lagune. Zum ersten Mal steht ein Feind vor der Stadt selbst. Die Venezianer versenken Schiffe in den Kanälen und schmelzen ihr Silber ein, um neue Galeeren zu bauen.',g:{wins:3},rew:{atk:0.05}},
   {t:'Akt IV · Die Serenissima',txt:'Venezianische Kaufleute sitzen in Alexandria und Akkon, in Brügge und London. Ihre Galeeren fahren in festen Konvois, die Fracht ist versichert, die Bücher sind doppelt geführt. Handelsverträge mit Ost und West machen die Serenissima reich.',g:{trade:4},rew:{gold:0}}],
   end:{t:'Die Serenissima',txt:'Jedes Jahr an Christi Himmelfahrt fährt der Doge auf seiner goldenen Barke hinaus und wirft einen Ring ins Meer: Venedig vermählt sich mit dem Meer. Was soll bleiben?',opts:[
     {l:'Das Arsenal',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Kontore',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Der Rat der Zehn',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{2:f=>{try{declareWar(f,'bithynien',true);}catch(e){}addLog('Krieg mit Byzanz.',true,'bad');},5:f=>{try{declareWar('massilia',f,true);}catch(e){}addLog('Genua erklärt Venedig den Krieg.',true,'bad');}},
  gold:f=>['kreta','byzantion'].every(id=>S.prov[PI[id]].owner===f)},
 suleiman:{cul:'arabisch',n:'Süleyman',sub:'Der Prächtige und der Gesetzgeber',ep:3,year:1520,ypt:0.5,slot:'osmanen',turns:80,img:'siege',
  desc:'1520. Süleyman wird Sultan der Osmanen. Sein Vater hat Ägypten und Syrien erobert. Im Westen warten Ungarn und die Habsburger, im Osten der Schah von Persien. Europa wird ihn den Prächtigen nennen, sein Volk den Gesetzgeber.',win:'Süleyman regierte sechsundvierzig Jahre, länger als jeder andere Sultan. Er starb 1566 auf einem Feldzug vor der ungarischen Festung Szigetvár. Seine Gesetze galten noch Jahrhunderte, und die Süleymaniye-Moschee prägt bis heute das Bild Istanbuls.',lose:'Die Feldzüge enden im Schlamm und vor festen Mauern. Das Reich stagniert, die Janitscharen murren, und Europa vergisst den Namen des Sultans schneller als gedacht.',
  feats:['Gesetzbuch (Kanun)','Belagerungsring','Neue Einheiten: Sipahi, Azaben, Osmanische Großgeschütze, Janitscharen'],
  own:{osmanen:['byzantion','makedonien','chalkidike','odrysen','philippopolis','abdera','serdica','paionien','thessalien','boeotien','aetolien','attika','dobrudscha','triballer','dardanien','bithynien','mysien','troas','ionien','lydien','karien','phrygien','galatien','paphlagonien','pontus','kappadokien','lykaonien','kilikien','pamphylien','syrien','damaskus','phoenikien','judaea','alexandria','memphis','pelusion','thebais','sinai','kommagene','melitene'],
   tarent:['lykien'],iberer:['moesien','pannonien','aquincum','jazygen','savia','transsilvanien','dalmatien','japoden'],boier:['noricum','raetien','boier','quaden','vindeliker'],
   seleukiden:['babylonien','mesene','samarra','assyrien','adiabene','atropatene','armenien','medien','susiana','persis','isfahan','rhagai'],etrusker:['venetien','kreta','zypern']},
  peopleOf:{osmanen:'osmanen',tarent:'johanniter',iberer:'ungarn',boier:'habsburg',seleukiden:'safawiden',etrusker:'venedig'},
  armies:[{f:'osmanen',p:'serdica',hero:'Süleyman',u:[['missile','janits'],['missile','janits'],['missile','janits'],['cav','sipahi'],['cav','sipahi'],['cav','sipahi'],['spear','azab'],['art','topcu']]},
   {f:'osmanen',p:'ionien',gen:'Pargalı İbrahim',u:[['missile','janits'],['spear','azab'],['spear','azab'],['art','topcu']]},{f:'osmanen',p:'melitene',u:[['cav','sipahi'],['spear','azab'],['missile']]},
   {f:'tarent',p:'lykien',gen:'Philippe de Villiers',u:[['cav','ritter'],['spear','pikenier'],['missile','arkebus']]},{f:'iberer',p:'moesien',u:[['spear'],['missile','arkebus'],['cav','husar']]},
   {f:'iberer',p:'pannonien',gen:'König Ludwig II.',u:[['cav','kuerass'],['cav','husar'],['spear','pikenier'],['missile','arkebus'],['art','feldkan']]},
   {f:'boier',p:'noricum',gen:'Niklas Salm',u:[['spear','tercio'],['sword','landsk'],['sword','landsk'],['missile','arkebus'],['art']]},{f:'seleukiden',p:'atropatene',u:[['cav'],['cav'],['missile']]}],
  allies:[['iberer','boier']],wars:[['osmanen','iberer']],cap:'byzantion',
  reveal:['makedonien','kleinasien','anatolien','levante','aegypten','pannonien','dakien','illyrien','mesopotamien','hellas'],
  names:{byzantion:['Rumelien','Istanbul'],moesien:['Serbien','Belgrad'],lykien:['Rhodos','Rhodos'],pannonien:['Ungarn','Ofen'],jazygen:['Theißebene','Mohács'],noricum:['Österreich','Wien'],babylonien:['Irak','Bagdad'],memphis:['Ägypten','Kairo']},
  chapter:{t:'Süleyman: Der Prächtige und der Gesetzgeber',txt:'Istanbul, im Herbst 1520. Sultan Selim, den man den Gestrengen nannte, ist tot. Sein einziger Sohn Süleyman ist fünfundzwanzig, schlank, ernst, mit einer Vorliebe für Juwelen und Gedichte, die er unter dem Namen Muhibbi schreibt. Er erbt ein Reich von Algier bis Bagdad, ein Heer aus Janitscharen und Sipahis und eine Flotte, die das Mittelmeer beherrschen will. In Europa hofft man, der junge Sultan werde friedlicher sein als sein Vater.',steps:[
   {t:'Akt I · Belgrad',txt:'Belgrad liegt auf einem Felsen, wo die Save in die Donau mündet. Seit siebzig Jahren ist die Festung der Riegel, der den Osmanen den Weg nach Ungarn versperrt. Zweimal sind Sultane hier gescheitert. Süleyman will es ein drittes Mal versuchen.',g:{hold:['moesien']},rew:{gold:400}},
   {t:'Akt I · Rhodos',txt:'Auf der Insel Rhodos sitzen die Ritter des Johanniterordens hinter gewaltigen Mauern. Ihre Galeeren überfallen Handels- und Pilgerschiffe zwischen Istanbul und Alexandria. Sechs Monate dauert die Belagerung, unter Minen, Gegenminen und Kanonendonner. Belagere ihre Inselfestung.',vo:'Auf der Insel Rhodos sitzen die Ritter des Johanniterordens hinter gewaltigen Mauern. Ihre Galeeren überfallen Handels- und Pilgerschiffe zwischen Istanbul und Alexandria. Sechs Monate dauert die Belagerung, unter Minen, Gegenminen und Kanonendonner.',g:{hold:['lykien']},rew:{gold:400}},
   {t:'Akt II · Mohács',txt:'Im August 1526 stellt sich der junge König Ludwig von Ungarn bei Mohács zur Schlacht. Seine Ritter in schwerer Rüstung reiten gegen die osmanischen Kanonen an. Nach zwei Stunden ist alles vorbei, und der König ertrinkt auf der Flucht in einem Bach. Der Weg nach Ofen ist frei.',g:{hold:['pannonien','aquincum']},rew:{atk:0.05}},
   {t:'Akt II · Vor Wien',txt:'Die Janitscharen erzählen von einem Roten Apfel, einer fernen Stadt, die zu erobern das Ziel aller Feldzüge ist. Nun hat der Apfel einen Namen: Wien, die Stadt der Habsburger. Doch der Sommer ist verregnet, die schweren Kanonen bleiben im Schlamm stecken, und der Winter kommt früh.',g:{cond:'dort',ids:['noricum'],txt:'Mit einem Heer in Österreich stehen.'},rew:{gold:400}},
   {t:'Akt III · Bagdad',txt:'Der Schah von Persien hat Bagdad besetzt, die alte Stadt der Kalifen. Süleyman zieht mit seinem Heer über die Berge Anatoliens und durch das Land zwischen den Strömen. Wer Bagdad hält, spricht für die ganze islamische Welt.',g:{hold:['babylonien']},rew:{gold:500}},
   {t:'Akt III · Der Gesetzgeber',txt:'Das Reich umfasst Türken, Griechen, Araber, Serben, Armenier und Juden, Bauern und Nomaden. Süleyman lässt die Gesetze seiner Vorgänger sammeln, prüfen und neu ordnen, für Steuern, Lehen und Strafen. Ein Gesetz für alle soll das Reich zusammenhalten.',g:{cond:'kanun',txt:'Das Gesetzbuch erlassen (Übersicht, Zeichen der Zeit).'},rew:{order:1}},
   {t:'Akt IV · Preveza',txt:'Der Korsar Hayreddin, den die Christen Barbarossa nennen, ist Großadmiral der osmanischen Flotte. Bei Preveza trifft er im Jahr 1538 auf die Flotte der Heiligen Liga unter Andrea Doria. Wer hier siegt, beherrscht für Jahrzehnte das östliche Mittelmeer. Nimm Häfen der Venezianer.',vo:'Der Korsar Hayreddin, den die Christen Barbarossa nennen, ist Großadmiral der osmanischen Flotte. Bei Preveza trifft er im Jahr 1538 auf die Flotte der Heiligen Liga unter Andrea Doria. Wer hier siegt, beherrscht für Jahrzehnte das östliche Mittelmeer.',g:{any:[['kreta','zypern','epirus','chaonien','venetien'],2]},rew:{gold:0}}],
   end:{t:'Der Prächtige',txt:'Der Baumeister Sinan baut für Süleyman eine Moschee auf dem dritten Hügel Istanbuls, mit Schulen, Bädern und einem Krankenhaus. Ihre Kuppel ist weithin über dem Goldenen Horn zu sehen. Was soll bleiben?',opts:[
     {l:'Die Moscheen Sinans',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Janitscharen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Der Handel der Levante',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  hooks:{3:f=>{try{declareWar(f,'boier',true);}catch(e){}},4:f=>{try{declareWar(f,'seleukiden',true);}catch(e){}},6:f=>{try{declareWar(f,'etrusker',true);}catch(e){}}},
  gold:f=>S.prov[PI.noricum].owner===f},
 napoleon:{n:'Napoleon',sub:'Vom Leutnant zum Kaiser',ep:4,year:1796,ypt:0.33,slot:'arverner',turns:80,img:'hist_kaiser',
  desc:'1796. Ein sechsundzwanzigjähriger General aus Korsika übernimmt die zerlumpte Italienarmee der Republik. Ganz Europa steht gegen Frankreich. In zehn Jahren wird er Kaiser sein, in zwanzig ein Gefangener auf einer fernen Insel.',win:'Die Geschichte endete anders. Bei Waterloo wurde Napoleon im Juni 1815 endgültig geschlagen. Er starb 1821 als Gefangener auf Sankt Helena, mitten im Südatlantik. Der Code civil aber verbreitete sich in halb Europa und gilt in Teilen bis heute.',lose:'Die Koalitionen sind stärker. Die Große Armee bleibt im Schnee zurück, und die Sieger ziehen in Paris ein. Napoleon geht ins Exil, und Europa wird ohne ihn neu geordnet.',
  feats:['Korps-System: Feldherren ab Stufe 3 marschieren schneller','Miliz aufbieten','Massenaushebung','Neue Einheiten: Chasseurs à cheval, Garde, Voltigeure'],
  own:{arverner:['parisier','carnuten','kaleter','lexovier','remer','nervier','atrebaten','ambianer','bellovaker','armorika','osismer','haeduer','sequaner','lingonen','mandubier','arverner','lemoviker','bituriger','aquitanien','santonen','piktonen','massalia','narbo','tolosa','allobroger','vasconen','vocontier','segusiner','treverer','eburonen','ubier','korsika','seealpen'],
   etrusker:['taurini','salasser','sardinien_s','sardinien_n'],boier:['insubrien','cenomanen','venetien','noricum','raetien','boier','quaden','pannonien','aquincum','savia','vindeliker','liburnien','dalmatien'],
   germanen:['cherusker','semnonen','hermionen','rugier','gutonen','langobarden_g','hermunduren','chatten'],briten:['cantium','trinovanten','belgae_b','dumnonier','dobunner','icener','corieltauver','silurer','briganten','votadiner','kaledonier'],
   slawen:['smolensk','oka','rostow','ilmen','waldai','dregowitschen','neurer','sewerien','kursk','woronesch','polesien','aestier','kuren','liven','esten'],
   iberer:['carpetaner','vettonen','vaccaeer','asturer','kantabrer','gallaecia','keltiberien','belli','oretaner','turdetaner','gades','malaka','tarraco','ilergeten','edetaner','contestaner'],ptolemaeer:['alexandria','memphis','thebais','pelusion']},
  peopleOf:{arverner:'frankrep',etrusker:'sardinien_p',boier:'oesterreich',germanen:'preussen',briten:'grossbritannien',slawen:'russland',iberer:'spanien',ptolemaeer:'mamluken'},
  armies:[{f:'arverner',p:'seealpen',hero:'Napoleon Bonaparte',u:[['sword','grenad'],['missile','voltig'],['missile','voltig'],['spear'],['spear'],['cav','chasseur'],['cav','husar'],['art','feldkan']]},
   {f:'arverner',p:'treverer',gen:'Jourdan',u:[['spear'],['spear'],['missile'],['cav','dragoner'],['art']]},{f:'arverner',p:'parisier',gen:'Kellermann',u:[['spear'],['missile'],['cav']]},{f:'arverner',p:'allobroger',gen:'Masséna',u:[['spear'],['spear'],['missile','voltig'],['cav','chasseur'],['art','feldkan']]},
   {f:'etrusker',p:'taurini',u:[['spear'],['missile'],['cav']]},{f:'boier',p:'insubrien',gen:'Beaulieu',u:[['spear'],['spear'],['sword','grenad'],['missile','jaeger'],['cav','kuerass'],['art']]},
   {f:'boier',p:'noricum',gen:'Erzherzog Karl',u:[['spear'],['spear'],['missile','jaeger'],['cav','ulan'],['art','haubitze']]},{f:'germanen',p:'semnonen',u:[['spear'],['spear'],['missile'],['cav','husar']]},
   {f:'briten',p:'cantium',gen:'Wellington',u:[['spear','garde'],['missile','jaeger'],['missile'],['cav']]},{f:'slawen',p:'oka',gen:'Kutusow',u:[['spear'],['spear'],['cav','kosak'],['cav','kosak'],['art']]}],
  allies:[['boier','etrusker']],wars:[['arverner','boier'],['arverner','etrusker']],cap:'parisier',startGold:900,
  reveal:['gallien_nord','gallien_mitte','gallien_sued','it_nord','it_mitte','germ_west','germ_ost','pannonien','hisp_ost','britannien','aegypten'],
  names:{parisier:['Île-de-France','Paris'],taurini:['Piemont','Turin'],insubrien:['Lombardei','Mailand'],noricum:['Österreich','Wien'],quaden:['Mähren','Austerlitz'],hermunduren:['Thüringen','Jena'],semnonen:['Brandenburg','Berlin'],oka:['Moskau','Moskau'],smolensk:['Smolensk','Smolensk'],eburonen:['Brabant','Waterloo']},
  chapter:{t:'Napoleon: Vom Leutnant zum Kaiser',txt:'Nizza, März 1796. Die Soldaten der Italienarmee haben seit Monaten keinen Sold gesehen, viele gehen barfuß. Ihr neuer Befehlshaber ist sechsundzwanzig, klein, mager, mit korsischem Akzent. Er heißt Napoleon Bonaparte. Er schläft wenig, diktiert mehrere Briefe zugleich und kennt die Namen seiner Offiziere. Seinen Männern verspricht er die reichsten Ebenen der Welt.',steps:[
   {t:'Akt I · Italien',txt:'In der Poebene stehen die Österreicher und ihre Verbündeten. Napoleon trennt sie voneinander und schlägt sie einzeln: bei Lodi über eine Brücke im Kugelhagel, bei Arcole drei Tage lang in den Sümpfen, bei Rivoli im Schnee. In Paris liest man seine Berichte wie Romane.',g:{any:[['taurini','insubrien','cenomanen','aemilia'],3]},rew:{gold:500}},
   {t:'Akt I · Ägypten',txt:'England ist die Herrin der Meere und Frankreichs gefährlichster Feind. Napoleon schlägt vor, nach Ägypten zu segeln und den Weg nach Indien abzuschneiden. Mit dem Heer sollen Gelehrte reisen, Zeichner, Botaniker und Mathematiker. Doch die englische Flotte unter Nelson ist nicht weit.',g:{cond:'choice',flag:'aegypten',txt:'Über den Feldzug entscheiden.'},rew:{gold:0},choice:[
     {l:'Nach Ägypten segeln (500 Gold)',d:'Ruhm +25, Forschung +15 % für 30 Runden durch die Gelehrten.',act:'nap_aegypten'},{l:'In Europa bleiben',d:'400 Gold.',act:'nap_bleiben'}]},
   {t:'Akt II · Die Krone',txt:'Am 2. Dezember 1804 ist Notre-Dame mit Samt und Gold geschmückt. Papst Pius ist eigens aus Rom gekommen. Doch als der Augenblick kommt, nimmt Napoleon die Krone selbst vom Altar und setzt sie sich auf. Aus dem General der Republik ist ein Kaiser der Franzosen geworden.',g:{cond:'choice',flag:'kaiser',txt:'Über die Kaiserkrone entscheiden.'},rew:{gold:0},choice:[
     {l:'Sich selbst krönen',d:'Die Republik wird Kaiserreich: Ordnung +2 für 20 Runden, Ruhm +10.',act:'nap_kaiser'},{l:'Erster Konsul bleiben',d:'Steuern +10 % für 30 Runden.',act:'nap_konsul'}]},
   {t:'Akt II · Austerlitz',txt:'Am Morgen des 2. Dezember 1805 liegt Nebel über den Hügeln bei Austerlitz. Napoleon hat seine Mitte absichtlich schwach gelassen. Als die Russen und Österreicher von den Pratzener Höhen herabsteigen, bricht die Sonne durch, und seine Truppen stürmen die verlassenen Höhen.',g:{any:[['quaden','noricum'],1]},rew:{atk:0.05}},
   {t:'Akt III · Jena und Auerstedt',txt:'Preußen hat zu lange gezögert und zieht allein in den Krieg. Am 14. Oktober 1806 werden seine Heere an einem einzigen Tag bei Jena und Auerstedt geschlagen. Zwei Wochen später reitet Napoleon durch das Brandenburger Tor nach Berlin.',g:{any:[['hermunduren','semnonen','cherusker'],2]},rew:{gold:500}},
   {t:'Akt III · Die Kontinentalsperre',txt:'England ist zu Wasser nicht zu besiegen. Also soll es wirtschaftlich in die Knie gezwungen werden: Kein Hafen auf dem Festland soll mehr englische Waren annehmen. Doch auch die Kaufleute Frankreichs und seiner Verbündeten leiden unter der Sperre, und der Schmuggel blüht.',g:{cond:'choice',flag:'sperre',txt:'Über die Sperre entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Sperre verhängen',d:'Kein Handel mit England, Steuern −5 % für 20 Runden, Ruhm +10.',act:'nap_sperre'},{l:'Schmuggel dulden',d:'Steuern +10 % für 20 Runden.',act:'nap_schmuggel'}]},
   {t:'Akt IV · Moskau',txt:'Im Juni 1812 überschreitet die Große Armee den Njemen, über vierhunderttausend Mann aus halb Europa. Die Russen weichen zurück und verbrennen alles hinter sich. Im September erreicht Napoleon Moskau, und in der ersten Nacht brennt die Stadt. Bis zum Winter sind es nur noch wenige Wochen. Erreiche Moskau und komm vor dem Winter zurück.',vo:'Im Juni 1812 überschreitet die Große Armee den Njemen, über vierhunderttausend Mann aus halb Europa. Die Russen weichen zurück und verbrennen alles hinter sich. Im September erreicht Napoleon Moskau, und in der ersten Nacht brennt die Stadt. Bis zum Winter sind es nur noch wenige Wochen.',g:{cond:'dort',ids:['oka'],txt:'Mit einem Heer Moskau erreichen.'},rew:{gold:0}},
   {t:'Akt IV · Die hundert Tage',txt:'Der Kaiser ist aus der Verbannung auf Elba zurückgekehrt. Die Soldaten, die ihn verhaften sollten, laufen zu ihm über, und er zieht ohne einen Schuss in Paris ein. Doch ganz Europa verbündet sich gegen ihn. Diesmal geht es nur noch um das Überleben.',g:{cond:'holdfor',ids:['parisier'],n:10,k:'paris',txt:'Paris 10 Runden halten.'},rew:{gold:0}}],
   end:{t:'Der Kaiser',txt:'Sein Gesetzbuch wird man noch in zweihundert Jahren benutzen, seine Präfekturen und Gymnasien prägen Frankreich bis heute. Was soll bleiben?',opts:[
     {l:'Der Code civil',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Grande Armée',d:'Angriff +12 % für 40 Runden',fx:{atk:0.12}},{l:'Die Präfekturen',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  hooks:{2:f=>{try{declareWar('briten',f,true);}catch(e){}addLog('England tritt der Koalition bei.',true,'bad');},4:f=>{try{declareWar(f,'germanen',true);}catch(e){}},6:f=>{try{declareWar(f,'slawen',true);}catch(e){}},7:f=>{for(const x of ['boier','germanen','slawen','briten'])if(alive(x))try{declareWar(x,f,true);}catch(e){}addLog('Ganz Europa steht gegen dich.',true,'bad');}},
  gold:f=>S.scen.flags.in_oka&&provsOf(f).length>=S.startN},
 kastilien:{n:'Kastilien und die Neue Welt',sub:'Kolumbus, Cortés und Pizarro',ep:3,year:1482,ypt:0.33,slot:'iberer',turns:80,img:'hist_neuewelt',
  desc:'1482. Isabella und Ferdinand führen den letzten Krieg gegen Granada. Ein Genuese namens Colón will Indien über den Westen erreichen. Was folgt, verändert zwei Welten für immer.',win:'Das Silber Amerikas machte Spanien zur Weltmacht und trieb in ganz Europa die Preise in die Höhe. Für die Menschen der Neuen Welt war es eine Katastrophe: Krieg, Zwangsarbeit und eingeschleppte Seuchen kosteten Millionen das Leben. Die Spuren dieser Begegnung prägen den Kontinent bis heute.',lose:'Granada hält länger stand, die Schiffe bleiben im Hafen, und andere Kronen greifen nach der Neuen Welt. Kastilien bleibt ein Königreich unter vielen.',
  feats:['Bundesgenossen abwerben','Seuchen der Alten Welt','Silberflotte','Neue Einheiten: Konquistadoren, Arkebusiere, Tlaxcalteken'],
  own:{iberer:['carpetaner','vettonen','vaccaeer','asturer','kantabrer','gallaecia','keltiberien','belli','oretaner','turdetaner','gades'],keltiberer:['tarraco','ilergeten','edetaner','contestaner','ilerkavonen'],
   lusitaner:['lusitanien','konier','bracarer'],numider:['malaka'],azteken:['tenochtitlan','veracruz','oaxaca','michoacan','zacatecas'],inka:['cusco','lima','cajamarca','charcas','collao','quito'],samniten:['yucatan','guatemala']},
  peopleOf:{iberer:'kastilien',keltiberer:'aragon',lusitaner:'portugal',numider:'granada',azteken:'azteken',inka:'inka',samniten:'maya'},
  armies:[{f:'iberer',p:'oretaner',hero:'Isabella und Ferdinand',u:[['spear','pikenier'],['spear','pikenier'],['missile','arkebus'],['missile','arkebus'],['cav','feudal'],['cav','feudal'],['art','bombarde']]},
   {f:'keltiberer',p:'edetaner',u:[['spear'],['missile','armbr'],['cav']]},{f:'numider',p:'malaka',gen:'Boabdil',u:[['cav'],['cav'],['spear'],['missile','armbr']]},
   {f:'azteken',p:'tenochtitlan',gen:'Moctezuma',u:[['sword','jaguar'],['sword','jaguar'],['spear'],['spear'],['missile'],['missile']]},{f:'inka',p:'cusco',gen:'Atahualpa',u:[['sword','inkakeule'],['missile','inkaschl'],['spear'],['spear']]}],
  allies:[['iberer','keltiberer']],wars:[['iberer','numider']],cap:'carpetaner',
  reveal:['hisp_ost','hisp_west','hisp_sued','maur'],
  names:{carpetaner:['Kastilien','Toledo'],malaka:['Granada','Granada'],tenochtitlan:['Anáhuac','Tenochtitlan'],veracruz:['Totonacapan','Villa Rica'],cusco:['Tawantinsuyu','Cusco'],hispaniola:['La Española','Santo Domingo']},
  chapter:{t:'Kastilien und die Neue Welt',txt:'Kastilien, 1482. Königin Isabella und ihr Gemahl Ferdinand von Aragón haben die Kronen vereint, aber nicht das Land. Im Süden hält das Emirat von Granada noch immer stand, hinter den Mauern der Alhambra. Am Hof bittet ein Seefahrer aus Genua um Gehör. Er behauptet, Indien liege nur wenige Wochen westlich der Kanaren. Die Gelehrten lachen über seine Rechnung. Sie haben recht. Und doch wird er etwas finden.',steps:[
   {t:'Akt I · Granada',txt:'Zehn Jahre dauert der Krieg um Granada, Tal um Tal, Festung um Festung. Am 2. Januar 1492 übergibt Sultan Boabdil die Schlüssel der Alhambra. Man erzählt, er habe sich auf dem Weg ins Exil noch einmal umgedreht und geweint.',g:{hold:['malaka']},rew:{gold:500}},
   {t:'Akt I · Die Kapitulationen von Santa Fe',txt:'Im Lager von Santa Fe vor Granada verhandelt Kolumbus mit der Krone. Er verlangt viel: den Titel eines Admirals des Ozeans, die Würde eines Vizekönigs und ein Zehntel aller Schätze, die er findet. Die Königin zögert. Drei kleine Schiffe sind nicht viel, aber auch nicht wenig.',g:{cond:'choice',flag:'kolumbus',txt:'Über Kolumbus entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Schiffe geben (300 Gold)',d:'Kolumbus erreicht die Karibik: La Española wird kastilisch.',act:'kast_kolumbus'},{l:'Noch prüfen lassen',d:'Die Entscheidung kommt wieder.',act:'warten'}]},
   {t:'Akt II · Die Inseln',txt:'Am 12. Oktober 1492 sieht ein Matrose der Pinta im Mondlicht Land. Kolumbus glaubt, er sei in Indien angekommen, und nennt die Menschen Indios. Von der Insel La Española aus werden die anderen Inseln erkundet und besetzt. Für die Taíno beginnt eine Katastrophe.',g:{any:[['hispaniola','kuba','puertorico','jamaika'],2]},rew:{gold:400}},
   {t:'Akt II · Tenochtitlan',txt:'Im Jahr 1519 landet Hernán Cortés mit wenigen hundert Männern an der Küste Mexikos und lässt seine Schiffe zerstören, damit niemand umkehrt. Eine Frau aus der Gegend, Malinche, übersetzt für ihn. Die Tlaxcalteken, Todfeinde der Azteken, ziehen mit ihm nach Tenochtitlan, der Stadt im See.',g:{hold:['tenochtitlan']},rew:{gold:800}},
   {t:'Akt III · Neuspanien ordnen',txt:'In Valladolid streiten im Jahr 1550 zwei Gelehrte vor dem Rat des Königs. Der Mönch Bartolomé de las Casas klagt an, was er auf den Inseln gesehen hat. Sein Gegner verteidigt die Zwangsarbeit. Die Krone muss entscheiden, wie sie die neuen Länder regieren will.',g:{cond:'choice',flag:'encomienda',txt:'Über die Ordnung Neuspaniens entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Neuen Gesetze',d:'Zwangsarbeit wird beschränkt: Ordnung +2 für 30 Runden, Steuern −5 % für 30 Runden.',act:'kast_gesetze'},{l:'Encomienda',d:'Steuern +15 % für 30 Runden, Unruhe in Neuspanien +3.',act:'kast_encomienda'}]},
   {t:'Akt III · Peru',txt:'Francisco Pizarro landet mit kaum zweihundert Männern in einem Reich, das sich von Quito bis Chile erstreckt. Die Inka haben gerade einen Bruderkrieg zwischen Atahualpa und Huáscar hinter sich, und eine fremde Seuche ist schneller gewesen als die Spanier. In Cajamarca wartet Atahualpa.',g:{hold:['cusco']},rew:{gold:800}},
   {t:'Akt IV · Die Silberflotte',txt:'In Potosí, auf über viertausend Metern Höhe, steht ein Berg aus Silber. Indigene Arbeiter schuften in seinen Stollen unter furchtbaren Bedingungen. Jedes Jahr segeln Galeonen in festen Flotten nach Sevilla, verfolgt von Stürmen und Freibeutern.',g:{gold:3000},rew:{gold:0}}],
   end:{t:'Ein Reich, in dem die Sonne nicht untergeht',txt:'Kastilien ist die erste Weltmacht. Unter König Philipp sagt man, in seinem Reich gehe die Sonne nicht unter. Was soll bleiben?',opts:[
     {l:'Die Universitäten',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}},{l:'Die Silberflotte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Tercios',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{3:f=>{const v=PI.veracruz;S.prov[v][OWN()]=f;S.prov[v].act=true;S.known[v]=true;scenArmy(f,v,[['sword','conquist'],['sword','conquist'],['missile','arkebus'],['cav','kuerass'],['spear','tlaxcal'],['spear','tlaxcal'],['spear','tlaxcal']],'Hernán Cortés');
     REG.neuspanien.provs.forEach(i=>S.known[i]=true);try{declareWar(f,'azteken',true);discover();}catch(e){}refreshOwnership();addLog('Cortés landet in Villa Rica.',true,'good');},
   5:f=>{const v=PI.cajamarca;if(S.prov[v].owner!==f){S.prov[v][OWN()]=f;}S.known[v]=true;scenArmy(f,v,[['sword','conquist'],['sword','conquist'],['missile','arkebus'],['cav','kuerass']],'Francisco Pizarro');REG.peru.provs.forEach(i=>S.known[i]=true);
     try{declareWar(f,'inka',true);discover();}catch(e){}refreshOwnership();addLog('Pizarro steht in Cajamarca.',true,'good');}},
  gold:f=>['tenochtitlan','cusco'].every(id=>S.prov[PI[id]].owner===f)&&S.turn-S.scen.t0<=70},
 portugal:{n:'Portugal',sub:'Der Seeweg nach Indien',ep:3,year:1487,ypt:0.33,slot:'lusitaner',turns:75,img:'t_ostindien',
  desc:'1487. Portugal ist klein und arm an Land, aber reich an Seeleuten. Seit Heinrich dem Seefahrer tasten sich die Karavellen an Afrikas Küste nach Süden. Wer den Seeweg nach Indien findet, verdient alles.',win:'Das portugiesische Seereich hielt sich in Teilen über Jahrhunderte. Brasilien wurde 1822 unabhängig, Macau erst 1999 an China übergeben. Die Seefahrer brachten Karten und Wissen nach Europa, aber auch Gewalt und Sklavenhandel an die Küsten Afrikas, Asiens und Amerikas.',lose:'Die Karavellen kehren nicht zurück, und andere finden den Weg nach Indien. Portugal bleibt ein kleines Land am Rand Europas, und der Pfeffer fließt weiter durch Venedig.',
  feats:['Faktoreien in fremden Häfen','Neue Einheiten: Arkebusiere'],
  own:{lusitaner:['lusitanien','konier','bracarer'],iberer:['carpetaner','vettonen','vaccaeer','asturer','kantabrer','gallaecia','keltiberien','belli','oretaner','turdetaner','gades'],
   numider:['mauretanien','volubilis','atlas','westnumidien','caesariensis'],swahili:['kilwa','mombasa','malindi','sansibar','mosambik','sofala','lamu','mogadischu'],
   marathen:['malabar'],vijaya:['vijayanagara','mysore','madurai','koromandel','ceylon'],mogul:['gujarat','surat','malwa'],pontus:['goa','bijapur','konkan','dekkan']},
  peopleOf:{lusitaner:'portugal',iberer:'kastilien',numider:'marokko',swahili:'swahili',marathen:'zamorin',vijaya:'vijayanagara',mogul:'gujarat_s',pontus:'dekkan_s'},
  armies:[{f:'lusitaner',p:'lusitanien',hero:'Johann II.',u:[['missile','arkebus'],['missile','arkebus'],['spear','pikenier'],['spear'],['cav','feudal'],['art','bombarde']]},
   {f:'numider',p:'mauretanien',u:[['cav'],['cav'],['spear'],['missile']]},{f:'marathen',p:'malabar',u:[['spear'],['sword'],['missile'],['cav','elef2']]},{f:'mogul',p:'gujarat',u:[['cav','sowar'],['spear'],['missile']]}],
  allies:[],wars:[['lusitaner','numider']],cap:'lusitanien',
  reveal:['hisp_west','hisp_ost','hisp_sued','maur'],
  names:{lusitanien:['Portugal','Lissabon'],mauretanien:['Tanger','Tanger'],malabar:['Malabar','Calicut'],goa:['Goa','Goa'],koromandel:['Koromandel','São Tomé'],bahia:['Bahia','Salvador']},
  chapter:{t:'Portugal: Der Seeweg nach Indien',txt:'Lissabon, 1487. Am Ufer des Tejo stehen die Werften, und in den Schenken erzählen Seeleute von Küsten, die noch auf keiner Karte stehen. Venedig und Kairo verdienen am Pfeffer, der über Land und durch das Rote Meer kommt. König João der Zweite will das ändern. Wenn es einen Seeweg um Afrika herum gibt, gehört Portugal der Handel der Welt.',steps:[
   {t:'Akt I · Tanger',txt:'Jenseits der Meerenge liegen Ceuta und Tanger, die Portugal mit dem Schwert genommen hat. In Nordafrika sammeln junge Adlige Ruhm, und die Kaufleute erfahren, auf welchen Wegen das Gold aus dem Süden kommt.',g:{any:[['mauretanien','westnumidien','volubilis'],1]},rew:{gold:300}},
   {t:'Akt I · Das Kap der Stürme',txt:'Bartolomeu Dias soll weiter nach Süden segeln als je ein Portugiese zuvor. Wochenlang treibt ihn ein Sturm hinaus aufs offene Meer. Als er nach Norden dreht, liegt die Küste plötzlich im Westen: Er hat die Südspitze Afrikas umrundet. Er nennt sie das Kap der Stürme.',g:{cond:'choice',flag:'kap',txt:'Über die Fahrt entscheiden.'},rew:{gold:0},choice:[
     {l:'Dias ausschicken (200 Gold)',d:'Die Küste Ostafrikas wird bekannt.',act:'por_dias'},{l:'Noch warten',d:'Die Entscheidung kommt wieder.',act:'warten'}]},
   {t:'Akt II · Vasco da Gama',txt:'Im Juli 1497 verlassen vier Schiffe unter Vasco da Gama den Tejo. Sie segeln weiter als jeder vor ihnen, durch Skorbut, Stürme und Misstrauen, bis nach Calicut in Indien. Nach zwei Jahren kehrt nur ein Drittel der Männer zurück. Doch ihre Ladung Pfeffer ist ein Vermögen wert.',g:{cond:'choice',flag:'gama',txt:'Über die Indienfahrt entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Flotte nach Indien (400 Gold)',d:'Indien wird bekannt, eine erste Faktorei in Calicut.',act:'por_gama'},{l:'Noch warten',d:'Die Entscheidung kommt wieder.',act:'warten'}]},
   {t:'Akt II · Faktoreien',txt:'Die Portugiesen haben nicht genug Männer, um Länder zu erobern. Stattdessen bauen sie Faktoreien, befestigte Handelsposten an fremden Küsten. Dort lagern Pfeffer, Zimt, Gold und Seide, bis die Flotte kommt. Gründe drei.',vo:'Die Portugiesen haben nicht genug Männer, um Länder zu erobern. Stattdessen bauen sie Faktoreien, befestigte Handelsposten an fremden Küsten. Dort lagern Pfeffer, Zimt, Gold und Seide, bis die Flotte kommt.',g:{cond:'fakt',n:3,txt:'Drei Faktoreien besitzen (fremden Küstenort wählen).'},rew:{gold:400}},
   {t:'Akt III · Goa',txt:'Afonso de Albuquerque will mehr als Lagerhäuser. Er will eine feste Stadt an der Küste Indiens, als Hafen, Arsenal und Hauptstadt. Im Jahr 1510 greift er Goa an, verliert die Stadt wieder und erobert sie im Herbst zurück.',g:{hold:['goa']},rew:{gold:500}},
   {t:'Akt III · Terra de Vera Cruz',txt:'Pedro Álvares Cabral soll mit einer großen Flotte nach Indien segeln. Doch weit draußen im Atlantik sieht er im April 1500 Land im Westen: einen Berg, Wälder, Menschen am Strand. Er nennt es Terra de Vera Cruz, das Land des Wahren Kreuzes.',g:{cond:'choice',flag:'cabral',txt:'Über das neue Land entscheiden.'},rew:{gold:0},choice:[
     {l:'Es in Besitz nehmen',d:'Bahia wird portugiesisch.',act:'por_cabral'},{l:'Nur Holz holen',d:'300 Gold.',act:'por_holz'}]},
   {t:'Akt IV · Pfeffer und Zimt',txt:'Am Tejo entsteht die Casa da Índia, wo jedes Pfefferkorn gewogen und versteuert wird. Lissabon wird zum reichsten Hafen Europas, und Händler aus Antwerpen und Genua kommen hierher statt nach Venedig.',g:{gold:2500},rew:{gold:0}}],
   end:{t:'Das Reich der Häfen',txt:'Von Lissabon bis Macau reicht eine Kette von Festungen und Häfen. Ein kleines Land am Rand Europas hat die Welt umspannt. Was soll bleiben?',opts:[
     {l:'Die Karavellen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Casa da Índia',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Seekarten',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}}]}},
  hooks:{4:f=>{const m=PI.malabar;if(S.prov[m].owner!==f){S.prov[m][OWN()]=f;S.prov[m].act=true;}S.known[m]=true;scenArmy(f,m,[['missile','arkebus'],['missile','arkebus'],['spear','pikenier'],['sword','landsk'],['art','feldkan']],'Afonso de Albuquerque');
     try{declareWar(f,'pontus',true);discover();}catch(e){}refreshOwnership();addLog('Albuquerque landet in Calicut.',true,'good');}},
  gold:f=>faktOf(f).length>=5},
 ostindien:{house:'Clive',cul:'britisch',n:'Die Ostindien-Kompanie',sub:'Kaufleute mit Kanonen',ep:3,year:1757,ypt:0.33,slot:'usa',turns:75,img:'t_ostindien',
  desc:'1757. Die Ostindien-Kompanie hat Handelsposten in Kalkutta, Madras und Bombay. Der Nawab von Bengalen hat gerade Kalkutta erobert. Robert Clive kehrt mit wenigen Soldaten zurück, und eine Firma beginnt, ein Land zu erobern.',win:'Die Herrschaft der Kompanie endete nach dem großen Aufstand von 1857. Die britische Krone übernahm die Regierung Indiens. Erst 1947 wurde Indien unabhängig. Die Kompanie hinterließ Eisenbahnen und Verwaltungen, aber auch Hungersnöte und tiefe Wunden.',lose:'Die Fürsten Indiens vertreiben die Kompanie, die Aktionäre in London verlieren ihr Geld, und die Faktoreien werden wieder nur Lagerhäuser am Rand eines großen Landes.',
  feats:['Vertrauen der Aktionäre','Faktoreien','Neue Einheiten: Sepoys, Sowar-Reiter'],
  own:{usa:['kalkutta','koromandel','konkan'],mogul:['bengalen','bihar','orissa','assam'],tarent:['madurai'],vijaya:['mysore','malabar'],marathen:['dekkan','malwa','gondwana','gujarat','surat','bijapur'],
   seldsch:['delhi','awadh','punjab','radschputana'],pergamon:['golkonda','masulipatnam']},
  peopleOf:{usa:'eic',mogul:'bengalen_n',tarent:'frz_indien',vijaya:'mysore_k',marathen:'marathen',seldsch:'mogulreich',pergamon:'haiderabad'},
  armies:[{f:'usa',p:'kalkutta',hero:'Robert Clive',u:[['missile','sepoy'],['missile','sepoy'],['missile','sepoy'],['missile','sepoy'],['sword','grenad'],['spear'],['spear'],['art','feldkan'],['art','feldkan'],['cav','sowar']]},
   {f:'usa',p:'koromandel',gen:'Eyre Coote',u:[['missile','sepoy'],['spear'],['art']]},{f:'mogul',p:'bengalen',gen:'Siraj ud-Daula',u:[['cav','sowar'],['cav','sowar'],['cav','elef2'],['spear'],['spear'],['missile'],['art']]},
   {f:'tarent',p:'madurai',gen:'Lally',u:[['spear'],['missile'],['art']]},{f:'vijaya',p:'mysore',gen:'Haidar Ali',u:[['cav','sowar'],['cav','sowar'],['missile'],['art']]},{f:'marathen',p:'dekkan',u:[['cav'],['cav'],['cav'],['spear']]}],
  allies:[],wars:[['usa','mogul']],cap:'kalkutta',rules:{senat:true},sen:SEN_EIC,startGold:700,
  reveal:['bengalen_r','sued_r','dekkan_r','hindustan','gujarat_r'],
  names:{kalkutta:['Fort William','Kalkutta'],koromandel:['Fort St. George','Madras'],konkan:['Bombay','Bombay'],bengalen:['Bengalen','Murshidabad'],madurai:['Pondichéry','Pondichéry'],mysore:['Mysore','Seringapatam']},
  chapter:{t:'Die Ostindien-Kompanie: Kaufleute mit Kanonen',txt:'London, Leadenhall Street. Hier sitzen die Direktoren der Ostindien-Kompanie, einer Aktiengesellschaft mit eigenen Schiffen und eigenen Soldaten. Ihre Aktionäre wollen Tee, Baumwolle und Dividende, keine Kriege. Doch in Indien zerfällt das Reich der Großmoguln, und die Fürsten kämpfen um sein Erbe. Ein ehemaliger Schreiber namens Robert Clive hat entdeckt, dass er ein Talent für den Krieg hat.',steps:[
   {t:'Akt I · Plassey',txt:'Der junge Nawab Siraj ud-Daula hat Kalkutta genommen. Clive hat die Stadt zurückerobert, doch der Nawab hat ein großes Heer mit Kanonen und Elefanten. Clive hat nur wenige tausend Mann. Aber er hat Verbindungen zu Mir Jafar, dem Befehlshaber der Reiterei des Nawab. Bei Plassey regnet es.',g:{hold:['bengalen']},rew:{gold:500}},
   {t:'Akt I · Der Diwan von Bengalen',txt:'Der Großmogul Shah Alam ist ein Herrscher ohne Macht. Im Jahr 1765 bietet er der Kompanie die Diwani an, das Recht, in Bengalen Steuern einzutreiben. Aus Kaufleuten würden Herrscher über Millionen Menschen. Doch Herrschaft kostet auch.',g:{cond:'choice',flag:'diwani',txt:'Über das Steuerrecht entscheiden.'},rew:{gold:0},choice:[
     {l:'Das Steuerrecht übernehmen',d:'Steuern +20 % für 30 Runden, Vertrauen der Aktionäre +20.',act:'eic_diwani'},{l:'Einen Nawab als Partner',d:'Ordnung +1 für 30 Runden.',act:'eic_nawab'}]},
   {t:'Akt II · Pondichéry',txt:'Auch Frankreich hat eine Ostindien-Kompanie, mit Sitz in Pondichéry an der Koromandelküste. Ihre Offiziere bilden indische Soldaten aus und schmieden Bündnisse mit Fürsten. Solange sie bestehen, ist die britische Kompanie nicht sicher.',g:{hold:['madurai']},rew:{gold:400}},
   {t:'Akt II · Die Hungersnot',txt:'Im Jahr 1770 bleibt der Monsun aus. Die Reisfelder Bengalens vertrocknen, und Millionen Menschen verhungern. Doch die Steuern sind in London fest verplant, und die Aktionäre erwarten ihre Dividende. Die Beamten der Kompanie müssen entscheiden.',g:{cond:'choice',flag:'hunger',txt:'Über die Steuern entscheiden.'},rew:{gold:0},choice:[
     {l:'Steuern erlassen',d:'−400 Gold, Ordnung +2 für 20 Runden.',act:'eic_erlass'},{l:'Weiter eintreiben',d:'+400 Gold, Unruhe in Bengalen +3, Vertrauen +10.',act:'eic_treiben'}]},
   {t:'Akt III · Mysore',txt:'Tipu Sultan, den man den Tiger von Mysore nennt, ist der gefährlichste Gegner der Kompanie. Seine Soldaten feuern Raketen mit eisernen Hülsen, und französische Offiziere beraten ihn. In seinem Palast steht ein mechanisches Spielwerk: ein hölzerner Tiger, der einen britischen Soldaten zerfleischt.',g:{hold:['mysore']},rew:{gold:500}},
   {t:'Akt III · Die Marathen',txt:'Die Marathen beherrschen das halbe Indien, ein Bund von Fürsten mit schnellen Reitern und mächtigen Festungen. Doch sie sind untereinander zerstritten. Die Kompanie lernt, ihre Feinde gegeneinander auszuspielen.',g:{any:[['dekkan','malwa','gondwana','gujarat'],2]},rew:{gold:500}},
   {t:'Akt IV · Delhi',txt:'In Delhi lebt der Großmogul Shah Alam, ein alter, blinder Mann in einem zerfallenden Palast. Er hat kein Heer mehr, aber sein Name hat noch Gewicht. Wer Delhi hält, regiert in seinem Namen.',g:{hold:['delhi']},rew:{gold:0}}],
   end:{t:'Kompanie und Krone',txt:'Eine Handelsgesellschaft regiert ein Land, größer als ganz Europa. Ihre Beamten werden reich, ihre Aktionäre zufrieden. Was soll bleiben?',opts:[
     {l:'Die Dividende',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Sepoy-Regimenter',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Verwaltung',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{2:f=>{try{declareWar(f,'tarent',true);}catch(e){}},4:f=>{try{declareWar(f,'vijaya',true);}catch(e){}},5:f=>{try{declareWar(f,'marathen',true);}catch(e){}},6:f=>{try{declareWar(f,'seldsch',true);}catch(e){}}},
  gold:f=>S.scen.einfl>=50&&S.prov[PI.delhi].owner===f},
 akbar:{n:'Akbar',sub:'Der Großmogul',ep:3,year:1556,ypt:0.5,slot:'mogul',turns:75,img:'as_palast',
  desc:'1556. Akbar ist dreizehn, als sein Vater stirbt. Der Feldherr Hemu hat Delhi genommen und sich zum König ausgerufen. Akbar hat nur Kabul, den Pandschab und seinen Lehrer Bairam Khan. Er wird der größte der Großmoguln.',win:'Akbar starb 1605 in Agra. Sein Enkel Shah Jahan ließ später das Taj Mahal errichten. Akbars Toleranz wurde nicht immer fortgeführt, doch seine Verwaltung und sein Steuersystem prägten Indien noch lange nach dem Ende der Moguln.',lose:'Das Reich zerfällt in die Hände ehrgeiziger Feldherren und Fürsten. Akbar bleibt ein Name unter vielen, und Delhi wechselt erneut den Herrn.',
  feats:['Bündnis durch Heirat','Gesetzbuch','Neue Einheiten: Mansabdar-Reiter, Radschputen, Gepanzerte Kriegselefanten'],
  own:{mogul:['punjab','kabul','kandahar','multan','kaschmir'],marathen:['delhi','awadh','bihar'],seldsch:['radschputana','malwa'],pergamon:['gujarat','surat'],bithynien:['bengalen','kalkutta','orissa','assam'],
   pontus:['dekkan','bijapur','golkonda','konkan','goa','gondwana','masulipatnam'],vijaya:['vijayanagara','mysore','madurai','koromandel','malabar','ceylon'],seleukiden:['herat','chorasan','sistan']},
  peopleOf:{mogul:'mogulreich',marathen:'sur',seldsch:'radschputen',pergamon:'gujarat_s',bithynien:'bengalen_s',pontus:'dekkan_s',vijaya:'vijayanagara',seleukiden:'safawiden'},
  armies:[{f:'mogul',p:'punjab',hero:'Akbar',u:[['cav','mansab'],['cav','mansab'],['cav','sowar'],['cav','harch'],['missile'],['spear'],['art','feldkan']]},
   {f:'mogul',p:'kabul',gen:'Bairam Khan',u:[['cav','mansab'],['cav','harch'],['spear'],['missile']]},
   {f:'marathen',p:'delhi',gen:'Hemu',u:[['cav','elef2'],['cav','elef2'],['cav'],['spear'],['spear'],['missile'],['art']]},{f:'seldsch',p:'radschputana',gen:'Rana Udai Singh',u:[['sword','rajput'],['sword','rajput'],['cav','sowar'],['missile']]},
   {f:'pergamon',p:'gujarat',u:[['cav','sowar'],['spear'],['missile','arkebus'],['art']]},{f:'bithynien',p:'bengalen',u:[['cav','elef2'],['spear'],['missile']]}],
  allies:[],wars:[['mogul','marathen']],cap:'punjab',
  reveal:['hindustan','afghanistan','indus','gujarat_r'],
  names:{punjab:['Pandschab','Lahore'],delhi:['Delhi','Delhi'],awadh:['Agra','Agra'],radschputana:['Radschputana','Chittor'],bengalen:['Bengalen','Gaur']},
  chapter:{t:'Akbar: Der Großmogul',txt:'Pandschab, Januar 1556. Kaiser Humayun ist auf der steinernen Treppe seiner Bibliothek gestürzt und gestorben. Sein Sohn Akbar ist dreizehn Jahre alt. Er kann nicht lesen und wird es nie lernen, aber er lässt sich jeden Abend vorlesen und vergisst nichts. Sein Vormund Bairam Khan führt das Heer. Und in Delhi hat sich ein anderer zum Herrscher Indiens gekrönt.',steps:[
   {t:'Akt I · Panipat',txt:'Hemu, ein Feldherr von einfacher Herkunft, hat Delhi erobert und sich zum König Vikramaditya ausgerufen. Bei Panipat stehen sich die Heere gegenüber, Hemus Elefanten gegen Akbars Reiter. Hemu scheint zu siegen, bis ihn ein Pfeil ins Auge trifft.',g:{hold:['delhi']},rew:{gold:400}},
   {t:'Akt I · Die Radschputen',txt:'Die Radschputen in den Wüsten und Bergen von Rajasthan sind stolze Kriegerfürsten. Sie würden lieber sterben als fliehen. Man kann sie mit Gewalt unterwerfen, Festung um Festung, oder man kann sie zu Verbündeten machen. Der Raja von Amber bietet seine Tochter zur Ehe an.',g:{cond:'choice',flag:'rajput',txt:'Über die Radschputen entscheiden.'},rew:{gold:0},choice:[
     {l:'Bündnis durch Heirat',d:'Die Radschputen werden Verbündete, zwei Einheiten Radschputen ziehen mit dir.',act:'akb_heirat'},{l:'Mit Waffen unterwerfen',d:'Krieg mit den Radschputen, Ruhm +15.',act:'akb_krieg'}]},
   {t:'Akt II · Agra',txt:'In Agra entsteht eine neue Hauptstadt mit einem Fort aus rotem Sandstein am Ufer der Yamuna. Tausende Steinmetze arbeiten daran. Die Mauern sind so hoch, dass man von außen nur den Himmel darüber sieht.',g:{hold:['awadh']},rew:{gold:400}},
   {t:'Akt II · Gujarat',txt:'Die Häfen von Gujarat verbinden Indien mit der Welt: Von hier segeln die Pilgerschiffe nach Mekka, und hier legen die portugiesischen Karavellen an. Wer Gujarat hält, hält einen Schlüssel zum Reichtum Indiens.',g:{hold:['gujarat','surat']},rew:{gold:500}},
   {t:'Akt III · Sulh-i-kul',txt:'Akbar lädt Gelehrte aller Religionen in sein Haus der Andacht: Muslime, Hindus, Jains, Parsen und portugiesische Jesuiten. Er hört zu und stellt Fragen. Er erwägt, die Kopfsteuer für Nichtmuslime abzuschaffen und Frieden mit allen zu suchen, Sulh-i-kul.',g:{cond:'choice',flag:'sulh',txt:'Über die Religionspolitik entscheiden.'},rew:{gold:0},choice:[
     {l:'Frieden mit allen',d:'Ordnung +2 für 40 Runden, Steuern −5 % für 20 Runden.',act:'akb_sulh'},{l:'Die alte Ordnung',d:'Steuern +10 % für 40 Runden.',act:'akb_alt'}]},
   {t:'Akt III · Bengalen',txt:'Bengalen im Osten ist das reichste Land Indiens: Reis, Baumwolle, Seide und Salpeter. Seine afghanischen Herrscher erkennen den Großmogul nur dem Namen nach an. Ein Feldzug durch die Regenzeit wäre ein Wagnis.',g:{hold:['bengalen']},rew:{gold:500}},
   {t:'Akt IV · Der Dekkan',txt:'Im Süden liegen die Sultanate des Dekkan, reich an Diamanten und Festungen. Sie sind zerstritten, aber stolz. Der alternde Großmogul will sein Reich nach Süden ausdehnen, bevor die Zeit ihm davonläuft.',g:{any:[['dekkan','bijapur','golkonda','gondwana'],2]},rew:{gold:0}}],
   end:{t:'Akbar der Große',txt:'Akbars Reich hat mehr Menschen als ganz Europa. Seine Beamten vermessen jedes Feld, seine Maler illustrieren Bücher in Persisch und Sanskrit. Was soll bleiben?',opts:[
     {l:'Das Haus der Andacht',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Mansabdare',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Landvermessung',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  hooks:{3:f=>{try{declareWar(f,'pergamon',true);}catch(e){}},5:f=>{try{declareWar(f,'bithynien',true);}catch(e){}},6:f=>{try{declareWar(f,'pontus',true);}catch(e){}}},
  gold:f=>['bengalen','gujarat','dekkan'].every(id=>S.prov[PI[id]].owner===f)},
 pachacutec:{n:'Pachacútec',sub:'Der die Welt erneuert',ep:3,year:1438,ypt:0.33,slot:'inka',turns:70,img:'dlc_amerika',
  desc:'1438. Die Chanka stehen vor Cusco. Der alte Inka Viracocha ist geflohen. Sein Sohn Cusi Yupanqui bleibt mit wenigen Kriegern in der Stadt. Er wird sich Pachacútec nennen: der, der die Welt erneuert.',win:'Pachacútec starb um 1471. Unter seinem Sohn und Enkel wurde Tawantinsuyu zum größten Reich Amerikas, von Ecuador bis Chile. Kaum sechzig Jahre später kamen die Spanier. Doch die Mauern, die Straßen und die Terrassen der Inka stehen noch heute.',lose:'Die Chanka sind stärker. Cusco fällt, und das kleine Reich der Inka wird eines von vielen in den Anden. Kein Lied erzählt von Steinen, die zu Kriegern wurden.',
  feats:['Straßenstationen','Inka-Schleuderer und Sternkeulenkrieger'],
  own:{inka:['cusco'],samniten:['lima'],tarent:['collao','charcas'],epirus:['cajamarca'],dakier:['quito']},
  peopleOf:{inka:'inka',samniten:'chanka',tarent:'colla',epirus:'chimu',dakier:'quitu'},
  armies:[{f:'inka',p:'cusco',hero:'Cusi Yupanqui',u:[['sword','inkakeule'],['sword','inkakeule'],['missile','inkaschl'],['missile','inkaschl'],['spear'],['spear']]},
   {f:'samniten',p:'lima',gen:'Uscovilca',u:[['sword'],['sword'],['spear'],['spear'],['missile'],['missile']]},{f:'tarent',p:'collao',u:[['spear'],['missile','inkaschl'],['sword']]},
   {f:'epirus',p:'cajamarca',gen:'Minchancaman',u:[['spear'],['spear'],['missile'],['sword']]}],
  allies:[],wars:[['inka','samniten']],cap:'cusco',
  reveal:['peru','chile_r','neugranada'],
  names:{cusco:['Cusco','Cusco'],lima:['Andahuaylas','Andahuaylas'],collao:['Titicacasee','Hatuncolla'],cajamarca:['Chimor','Chan Chan'],quito:['Quitu','Quito']},
  chapter:{t:'Pachacútec: Der die Welt erneuert',txt:'Cusco, die Stadt im Hochtal, ist der Nabel der Welt. Doch im Jahr 1438 rücken die Chanka mit einem großen Heer heran. Der alte Inka Viracocha ist mit seinem Thronfolger in eine Bergfestung geflohen. Nur sein jüngerer Sohn Cusi Yupanqui bleibt in der Stadt, mit wenigen Getreuen. Später erzählt man, in der Stunde der Not hätten sich selbst die Steine in Krieger verwandelt.',steps:[
   {t:'Akt I · Cusco halten',txt:'Die Chanka stürmen gegen die Mauern Cuscos. Cusi Yupanqui ruft alle zu den Waffen, die einen Speer halten können. Im Getümmel scheinen neue Kämpfer aus dem Nichts zu erscheinen. Die Inka nennen sie Pururaucas, Steine, die zu Kriegern wurden. Die Stadt muss durchhalten.',g:{cond:'holdfor',ids:['cusco'],n:8,k:'cusco',txt:'Cusco 8 Runden halten.'},rew:{gold:200}},
   {t:'Akt I · Andahuaylas',txt:'Die Chanka weichen zurück, doch sie sind nicht vernichtet. In ihrem eigenen Land um Andahuaylas sammeln sie neue Kräfte. Cusi Yupanqui verfolgt sie. Er nennt sich nun Pachacútec, der, der die Welt umwendet. Und er hat vor, genau das zu tun.',g:{hold:['lima']},rew:{gold:300}},
   {t:'Akt II · Der Titicacasee',txt:'Am heiligen Titicacasee, wo nach den alten Erzählungen die Sonne geboren wurde, leben die Colla und die Lupaca. Ihr Hochland ist reich an Herden von Lamas und Alpakas, deren Wolle und Fleisch ein Heer versorgen können.',g:{hold:['collao']},rew:{gold:300}},
   {t:'Akt II · Der Königsweg',txt:'Pachacútec lässt Straßen bauen, über Pässe, Hängebrücken und Treppen im Fels. Alle paar Stunden steht ein Rasthaus mit Vorräten. Läufer, die Chasquis, tragen Botschaften und Knotenschnüre, die Quipus, in wenigen Tagen durch das ganze Reich.',g:{build:['strasse',2,'cusco']},rew:{order:1}},
   {t:'Akt III · Chimor',txt:'An der Küste, im Norden, liegt Chan Chan, die Hauptstadt des Reiches Chimor, die größte Stadt aus Lehm in ganz Amerika. Ihre Könige leben in ummauerten Palästen, ihre Felder hängen an Kanälen aus den Bergen. Wer ihre Kanäle beherrscht, beherrscht ihr Wasser. Pachacútecs Sohn Túpac Yupanqui soll die Stadt unterwerfen.',g:{hold:['cajamarca']},rew:{gold:500}},
   {t:'Akt III · Coricancha',txt:'Im Herzen Cuscos steht das Coricancha, der Tempel der Sonne. Pachacútec lässt ihn neu bauen, mit Mauern aus Steinen, die ohne Mörtel so genau zusammenpassen, dass keine Klinge dazwischen passt. Die Wände sollen mit Platten aus Gold verkleidet werden.',g:{build:['temple',3,'cusco']},rew:{gold:300}},
   {t:'Akt IV · Quitu',txt:'Weit im Norden, jenseits der Vulkane, liegt das Land von Quitu. Erst dort soll das Reich enden, Tawantinsuyu, das Land der vier Teile, das von Cusco aus in alle Himmelsrichtungen reicht.',g:{hold:['quito']},rew:{gold:0}}],
   end:{t:'Sapa Inka',txt:'Pachacútec baut Cusco neu, in der Gestalt eines Pumas, und lässt sich auf einem Berg über dem Urubamba-Tal einen Palast errichten, den man später Machu Picchu nennen wird. Was soll bleiben?',opts:[
     {l:'Die Straßen',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Speicher',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das Heer',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{2:f=>{try{declareWar(f,'tarent',true);}catch(e){}},4:f=>{try{declareWar(f,'epirus',true);}catch(e){}},6:f=>{try{declareWar(f,'dakier',true);}catch(e){}}},
  gold:f=>['quito','charcas'].every(id=>S.prov[PI[id]].owner===f)},
 usa:{house:'Washington',cul:'britisch',n:'Die Unabhängigkeit',sub:'Dreizehn Kolonien gegen ein Weltreich',ep:4,year:1775,ypt:0.25,slot:'usa',turns:70,img:'am_ev_unabh',
  desc:'1775. In Lexington fallen die ersten Schüsse. Die dreizehn Kolonien haben Milizen, aber kein Heer, keine Flotte und kein Geld. George Washington soll eine Armee aufbauen, gegen das stärkste Weltreich seiner Zeit.',win:'George Washington wurde 1789 der erste Präsident der Vereinigten Staaten. Die Verfassung von 1787 gilt bis heute. Doch das Versprechen, alle Menschen seien gleich geschaffen, galt lange nicht für versklavte Menschen und nicht für die Völker, deren Land die Republik nahm.',lose:'Die Rebellion bricht zusammen. Die Anführer fliehen oder werden gehängt, und die Kolonien bleiben unter der Krone. Die Erklärung von Philadelphia wird zu einem vergessenen Papier.',
  feats:['Miliz aufbieten','Bündnisse in Europa','Neue Einheiten: Minutemen, Kontinentalarmee'],
  own:{usa:['neuengland','pennsylvanien','virginia','carolina'],briten:['newyork','quebec','montreal','akadien','neufundland','cantium','trinovanten','belgae_b','dumnonier','dobunner','icener','corieltauver','briganten'],
   iberer:['louisiana','florida','kuba','texas'],tarent:['irokesen','huronen'],arverner:['parisier','carnuten','remer','haeduer','arverner','aquitanien','narbo']},
  peopleOf:{usa:'usa',briten:'grossbritannien',iberer:'spanien',tarent:'irokesen_v',arverner:'frankreich_nz'},
  armies:[{f:'usa',p:'neuengland',hero:'George Washington',u:[['spear','kontin'],['spear','kontin'],['missile','minute'],['missile','minute'],['missile','minute'],['art','feldkan']]},
   {f:'usa',p:'virginia',gen:'Nathanael Greene',u:[['missile','minute'],['missile','minute'],['spear','kontin']]},
   {f:'briten',p:'newyork',gen:'William Howe',u:[['spear','garde'],['spear'],['spear'],['sword','grenad'],['missile','jaeger'],['cav','dragoner'],['art','feldkan']]},
   {f:'briten',p:'quebec',gen:'John Burgoyne',u:[['spear'],['spear'],['missile','jaeger'],['art']]},{f:'tarent',p:'irokesen',u:[['missile'],['missile'],['sword']]}],
  allies:[['briten','tarent']],wars:[['usa','briten']],cap:'pennsylvanien',
  reveal:['nordost','kolonien_s'],
  names:{neuengland:['Massachusetts','Boston'],newyork:['New York','New York'],pennsylvanien:['Pennsylvania','Philadelphia'],virginia:['Virginia','Yorktown'],montreal:['Montréal','Saratoga']},
  chapter:{t:'Die Unabhängigkeit: Dreizehn Kolonien gegen ein Weltreich',txt:'Neuengland, April 1775. Seit Jahren streiten die Kolonisten mit London über Steuern, über Tee und darüber, ob man einem König gehorchen muss, der ein Meer entfernt sitzt und in dessen Parlament niemand für sie spricht. Nun marschieren britische Soldaten in roten Röcken aus Boston, um Waffenlager zu beschlagnahmen. In der Nacht reiten Boten von Dorf zu Dorf.',steps:[
   {t:'Akt I · Lexington und Concord',txt:'Im Morgengrauen des 19. April stehen sich auf dem Dorfanger von Lexington Milizionäre und britische Soldaten gegenüber. Niemand weiß später, wer den ersten Schuss abgefeuert hat. Auf dem Rückweg nach Boston werden die Rotröcke aus jedem Gebüsch beschossen.',g:{wins:1},rew:{gold:200}},
   {t:'Akt I · Die Erklärung',txt:'Im Sommer 1776 liegt in Philadelphia ein Text auf dem Tisch des Kongresses, geschrieben von einem jungen Virginier namens Thomas Jefferson. Er sagt, alle Menschen seien gleich geschaffen, mit dem Recht auf Leben, Freiheit und das Streben nach Glück. Wer ihn unterschreibt, ist in den Augen des Königs ein Verräter.',g:{cond:'choice',flag:'erklaerung',txt:'Über die Erklärung entscheiden.'},rew:{gold:0},choice:[
     {l:'Unterzeichnen',d:'Ordnung +2 für 20 Runden, Ruhm +10.',act:'usa_erkl'},{l:'Noch verhandeln',d:'Die Entscheidung kommt wieder.',act:'warten'}]},
   {t:'Akt II · Saratoga',txt:'Der britische General Burgoyne marschiert mit seinem Heer von Kanada nach Süden, um die Kolonien zu spalten. In den Wäldern am Hudson geraten seine Soldaten in einen Krieg aus Hinterhalten, Scharfschützen und gefällten Bäumen. Bei Saratoga wird zweimal gekämpft.',g:{wins:2},rew:{gold:400}},
   {t:'Akt II · Frankreich',txt:'Benjamin Franklin ist in Paris, mit seiner Pelzmütze und seinem Witz der Liebling der Salons. Der König von Frankreich würde England gern schaden. Doch ein Bündnis mit einer Monarchie hat seinen Preis. Nach Saratoga beginnt man in Versailles ernsthaft zuzuhören.',g:{cond:'choice',flag:'frankreich',txt:'Über das Bündnis entscheiden.'},rew:{gold:0},choice:[
     {l:'Bündnis mit Frankreich',d:'Frankreich wird Verbündeter, ein französisches Heer landet in Virginia.',act:'usa_frankreich'},{l:'Allein kämpfen',d:'Ruhm +20, Angriff +5 % für 30 Runden.',act:'usa_allein'}]},
   {t:'Akt III · New York',txt:'Seit 1776 halten die Briten New York, den größten Hafen der Kolonien. Von hier aus beherrscht ihre Flotte die Küste. Ohne New York ist der Krieg nicht vorbei.',g:{hold:['newyork']},rew:{gold:500}},
   {t:'Akt III · Die Verfassung',txt:'Der Krieg ist gewonnen, doch der Bund der dreizehn Staaten ist schwach. Er kann keine Steuern erheben und keine Schulden bezahlen. Im Sommer 1787 treffen sich in Philadelphia Abgesandte, um eine Verfassung zu schreiben. Soll es eine starke Regierung geben oder starke Einzelstaaten?',g:{cond:'choice',flag:'verfassung',txt:'Über die Verfassung entscheiden.'},rew:{gold:0},choice:[
     {l:'Starke Bundesregierung',d:'Steuern +15 % für 40 Runden.',act:'usa_bund'},{l:'Starke Einzelstaaten',d:'Ordnung +2 für 40 Runden.',act:'usa_staaten'}]},
   {t:'Akt IV · Nach Westen',txt:'Jenseits der Appalachen liegt das Land am Ohio, fruchtbar und weit. Doch dort leben Shawnee, Miami und andere Völker, die es nicht hergeben wollen. Siedlertrecks ziehen nach Westen, und die junge Republik muss entscheiden, wem das Land gehört.',g:{any:[['ohio','illinois','cherokee','louisiana'],2]},rew:{gold:0}}],
   end:{t:'E pluribus unum',txt:'E pluribus unum, aus vielen eines. Dreizehn Kolonien sind zu einer Republik geworden, mit einer geschriebenen Verfassung und einem gewählten Präsidenten. Was soll bleiben?',opts:[
     {l:'Die Verfassung',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Der Handel',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Miliz',d:'Garnison +25 % für 40 Runden',fx:{gar:0.25}}]}},
  hooks:{},
  gold:f=>S.scen.flags.usa_allein&&S.turn-S.scen.t0<=60}
});
// Bilder der Einzelgeschichten: Titelbild als Kapitelbild und auf der Karte im Startmenü, Momentbilder in einzelnen Schritten
