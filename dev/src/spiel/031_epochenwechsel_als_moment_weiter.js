function aridAt(lon,lat){
  if(thOfLL(lon,lat)===4){// Ostasien: Gobi, Taklamakan-Rand, Turfan, Alxa, Qaidam, Tibet kalt-trocken, Steppe halbtrocken
    return clamp(_g(lon,lat,105,43,9,3.2)*1.0+_g(lon,lat,85.5,39.5,4,1.8)*1.0+_g(lon,lat,89.6,42.7,1.6,0.8)*0.9+_g(lon,lat,87.5,45.3,2,1.2)*0.6
      +_g(lon,lat,103,39.8,3,1.6)*0.85+_g(lon,lat,108.6,39.2,1.6,1)*0.5+_g(lon,lat,94.5,37.2,3,1)*0.8+_g(lon,lat,88,34,4.5,2.5)*0.45
      +_g(lon,lat,108,47.5,8,2.5)*0.3+_g(lon,lat,116,43.5,3.5,1.6)*0.4,0,1);}
  if(lon<-30){// Amerika
    return clamp(_g(lon,lat,-112,33,6,4)*0.95+_g(lon,lat,-104,28,5,4)*0.7+_g(lon,lat,-70,-23,1.5,6)*1.0+_g(lon,lat,-66,-38,4,3)*0.55+_g(lon,lat,-101,40,5,5)*0.45+_g(lon,lat,-39,-8,3,3)*0.4,0,1);}
  if(lon>61){// Indien
    return clamp(_g(lon,lat,71,27,3,2.5)*0.95+_g(lon,lat,66,29,3,3)*0.9+_g(lon,lat,85,33,9,3)*0.5+_g(lon,lat,77,17,3,3)*0.25,0,1);}
  if(lat<6&&lon>25){// Ostafrika
    return clamp(_g(lon,lat,46,4,4,3)*0.9+_g(lon,lat,40,1,2.5,2)*0.55+_g(lon,lat,44,-23,1.5,2)*0.5+_g(lon,lat,27,-24,3,3)*0.45,0,1);}
  let d=clamp((38.6-lat)/4,0,1);
  if(lat<34.5){const sah=clamp((lat-9.5)/8.5,0,1);d=sah;}
  if(lon<-9.5&&lat>28)d=Math.min(d,0.6);
  d=Math.max(d,clamp(_g(lon,lat,45,23,8,6)*1.1,0,1),clamp(_g(lon,lat,56,32,6,3.5)*0.85,0,1),clamp(_g(lon,lat,60,45,6,4)*0.55,0,1),clamp(_g(lon,lat,47,8,4,4)*0.8,0,1));
  d-=_g(lon,lat,38.5,11,2.5,3)*0.75+_g(lon,lat,44,15,1.2,1.5)*0.5+_g(lon,lat,51.5,37,3,0.8)*0.9;
  if(lat>36&&lon>44&&lon<60&&lat<41.6)d=Math.max(d,0.45);
  return clamp(d,0,1);
}
function tropAt(lon,lat){
  if(thOfLL(lon,lat)===4)return clamp(_g(lon,lat,102.5,13,6,6)*0.9+_g(lon,lat,96,18,3,4)*0.7+_g(lon,lat,112,-1,14,5.5)+_g(lon,lat,122,12,3,5)*0.85
      +_g(lon,lat,112,22,5,2.2)*0.45+_g(lon,lat,110,19.2,1.2,1)*0.7+_g(lon,lat,121,23,0.8,1.2)*0.4+_g(lon,lat,140,-5,6,4)*0.9,0,1);
  if(lon<-30)return clamp(_g(lon,lat,-62,-5,12,8)+_g(lon,lat,-86,14,6,5)*0.8+_g(lon,lat,-75,19,8,3)*0.6+_g(lon,lat,-45,-15,6,8)*0.45+_g(lon,lat,-76,4,4,5)*0.6,0,1);
  if(lon>61)return clamp(_g(lon,lat,76,12,3,6)*0.9+_g(lon,lat,89,23,3,3)*0.9+_g(lon,lat,80.7,7.5,1.5,1.5)+_g(lon,lat,83,20,4,3)*0.5,0,1);
  if(lat<6&&lon>25)return clamp(_g(lon,lat,28,-2,3,5)*0.85+_g(lon,lat,39.3,-6,1.2,4)*0.55+_g(lon,lat,49,-16,1.2,4)*0.8,0,1);
  return clamp(_g(lon,lat,-5,7,14,2.5)*0.9,0,1);
}
function mount(lon,lat){let m=0;for(let i=0;i<BUMPS.length;i++){const B=BUMPS[i],dl=(lon-B[0])/B[2];if(dl>3.2||dl<-3.2)continue;const db=(lat-B[1])/B[3];if(db>3.2||db<-3.2)continue;m+=B[4]*Math.exp(-(dl*dl+db*db));}return Math.min(1.1,m);}

const isAfr=(lon,lat)=>lat<37.4&&lon>-18&&lon<43&&!(lon>32.4&&lat>29.5)&&!(lon>34.6&&lat>12.5)&&!(lon>39.5);
const polyAt=(lon,lat,th)=>POLYS.findIndex(P=>P.th===th&&inPoly(lon,lat,P.pts));
// Provinzmitten, die durch genauere Küsten im Meer liegen, aufs Land schieben
PROV_DEF.forEach(p=>{const th=thOfLL(p.lon,p.lat);if(polyAt(p.lon,p.lat,th)>=0)return;let best=null,bd=1e9;for(const P of POLYS){if(P.th!==th)continue;for(const q of P.pts){const d=(q[0]-p.lon)**2+(q[1]-p.lat)**2;if(d<bd){bd=d;best=q;}}}if(!best)return;
  for(let r=0.06;r<0.8;r+=0.06){let ok=null;for(let k=0;k<16&&!ok;k++){const a=k/16*2*Math.PI,x=best[0]+Math.cos(a)*r,y=best[1]+Math.sin(a)*r*0.8;if(polyAt(x,y,th)>=0&&polyAt(x+0.05,y,th)>=0&&polyAt(x-0.05,y,th)>=0&&polyAt(x,y+0.05,th)>=0&&polyAt(x,y-0.05,th)>=0)ok=[x,y];}if(ok){p.lon=+ok[0].toFixed(2);p.lat=+ok[1].toFixed(2);break;}}});
const PCENTER=PROV_DEF.map(p=>{const[x,z]=toXZ(p.lon,p.lat),th=thOfLL(p.lon,p.lat);return{x,z,th,poly:polyAt(p.lon,p.lat,th)};});
const MAXD=3.0*MS;
const PROV_TILES=PROV_DEF.map(()=>[]);
const CAP=PCENTER.map((pc,i)=>({x:pc.x,z:pc.z,poly:pc.poly,hd:0.1,m:mount(PROV_DEF[i].lon,PROV_DEF[i].lat)}));
const ADJ_ALL=PROV_DEF.map(()=>new Set());
const ADJ=PROV_DEF.map(()=>new Set());refreshAdj();
function groundAt(x,z){return Math.max(0.02,heightAt(x,z));}

/* ===================== STATE ===================== */
function newGame(player){COFF=null;
  S={v:2,turn:1,year:-300,epoch:0,epochTurn:1,wonE:{},player,won:false,over:false,fac:{},prov:PROV_DEF.map(p=>({owner:p.ep>0?'frei':p.owner,gar:p.owner==='frei'?Math.round(p.gar*1.35):p.gar,rec:2,act:!(p.ep>0)})),armies:[],nextId:1,log:[],ero:eroNeu()};
  const owners=new Set(PROV_DEF.map(p=>p.owner));
  for(const f of Object.keys(FACTIONS)){const st=owners.has(f);S.fac[f]={gold:f==='frei'?0:startSlots().includes(f)?320:180,alive:st,born:st,count:0,people:SLOT_PEOPLE[f],gains:[]};}
  S.addons=Object.assign({},ADDON_SEL);migrate(S);seedBuildings();initDiplomacy();S.diff=startDiff;S.bdiff=startBDiff;initFaith(S,true);
  startArmies().forEach(a=>createArmy(a.f,a.p,a.u,1));
  // Ausgeschaltete Kapitel: deren Völker beginnen nicht auf der Karte (außer man spielt sie selbst)
  for(const f in SPAWN_PK){if(f===player||!S.fac[f]||!S.fac[f].alive||S.addons[SPAWN_PK[f]]!==false)continue;S.prov.forEach(P=>{if(P.owner===f)P[OWN()]='frei';});S.armies=S.armies.filter(a=>a.f!==f);S.fac[f].alive=false;S.fac[f].born=false;}
  S.known=PROV_DEF.map(()=>false);if(S.fac[S.player]){/* Bekannte Reiche zu Beginn: nur der eigene Kontinent (vorher fälschlich alle Reiche der Welt) */const M={},c0=capitalOf(S.player),th=c0!=null&&PCENTER[c0]?PCENTER[c0].th:null;S.prov.forEach((P,i)=>{if(P.owner&&P.owner!=='frei'&&P.owner!==S.player&&PCENTER[i]&&PCENTER[i].th===th)M[P.owner]=true;});S.fac[S.player].met=M;}discover();try{S.startN=provsOf(S.player).length;}catch(e){}
  addLog(`${FACTIONS[player].name} betritt die Bühne der Geschichte.`,true,'info');
}
function createArmy(f,pi,roles,mp){
  const F=S.fac[f];F.count++;
  const a={id:S.nextId++,f,p:pi,mp,name:`${FACTIONS[f].prefix} ${roman(F.count)}`,units:roles.map(r=>newUnit(f,r))};a.gen=newGeneral(f);
  if(mp)a.mp=maxMP(a);
  S.armies.push(a);return a;
}
const getArmy=id=>S.armies.find(a=>a.id===id);
const armiesAt=pi=>S.armies.filter(a=>a.p===pi&&!a.boat);
// Provinzen eines Reichs (22.12.): Verzeichnis je Besitzstand statt Suche über alle Provinzen; jede Zuweisung läuft über X[OWN()]=…, zur Sicherheit verfällt es nach 40 ms
var PRV,PRI;function OWN(){PRV=(PRV||0)+1;return'owner';}
function provIdx(){if(!PRI)PRI={v:-1,p:null,t:0,m:null};PRV=PRV||0;const t=performance.now();if(PRI.v!==PRV||PRI.p!==S.prov||t-PRI.t>40){const m=new Map(),L=S.prov;for(let i=0;i<L.length;i++){const o=L[i].owner,q=m.get(o);if(q)q.push(i);else m.set(o,[i]);}PRI={v:PRV,p:L,t,m};}return PRI.m;}
function provsOf(f){const q=provIdx().get(f);return q?q.slice():[];}
/* ===================== HEER & FELDZÜGE (Phase 1): Heeresgröße, Moral, Kriegsmüdigkeit, Kriegsstand, Ruhm, Musterung ===================== */
// Heeresgröße wächst mit der Epoche: Antike und Völkerwanderung 10, Mittelalter und Frühe Neuzeit 12, Napoleonisches Zeitalter 14 Einheiten
function armyMax(f){const e=S?ep():0;return e>=4?14:e>=2?12:10;}
// Moral auf der Karte: Ein geschlagenes Heer ist bis zum Ende der nächsten Runde erschüttert (Kampfkraft −15 %)
function shaken(a){return!!(a&&a.shk!=null&&S&&a.shk>S.turn);}
function shake(a,n){if(!a||!a.units||!a.units.length)return;a.shk=Math.max(a.shk||0,S.turn+(n||2));}
// Kriegsmüdigkeit 0–100 je Reich: steigt in jeder Kriegsrunde, nach Niederlagen und Belagerungen im eigenen Land; sinkt im Frieden
const WW_T=[40,70];
function wwOf(f){const F=S&&S.fac[f];return F?(F.ww||0):0;}
function wwAdd(f,v){const F=S.fac[f];if(!F||f==='horde'||f==='frei')return;if(v>0)v*=1+milWw(f);F.ww=clamp((F.ww||0)+v,0,100);}
function wwLv(f){const w=wwOf(f);return w>=WW_T[1]?2:w>=WW_T[0]?1:0;}
function wwTaxMul(f){const l=wwLv(f);return l===2?0.9:l===1?0.95:1;}
function wwName(f){return['kriegsbereit','kriegsmüde','erschöpft'][wwLv(f)];}
function wwRound(){for(const f of PLAYABLE){const F=S.fac[f];if(!F||!alive(f)||f==='horde')continue;
    const wars=rivals(f).filter(x=>x!=='horde'&&x!=='frei'&&alive(x)&&atWar(f,x));
    if(!wars.length){if(F.ww)F.ww=Math.max(0,F.ww-3);}
    else{let v=0.3*Math.min(2,wars.length);for(const e of wars){const s=warScore(f,e);if(s<-20)v+=0.25;else if(s>30)v-=0.15;}
      let occ=0;try{occ=provsOf(f).filter(pi=>siegeAt(pi)).length;}catch(e){}v+=0.25*Math.min(3,occ);
      F.ww=clamp((F.ww||0)+Math.max(0.05,v),0,100);}
    if(f===S.player){const l=wwLv(f);if(l>(F.wwL||0))addLog(l===2?`Das Reich ist vom Krieg erschöpft (Kriegsmüdigkeit ${Math.round(F.ww)}). Ordnung −2 und Steuern −10 % in allen Orten. Der Rat drängt zum Frieden.`:`Die Kriege zehren am Reich (Kriegsmüdigkeit ${Math.round(F.ww)}). Ordnung −1 und Steuern −5 % in allen Orten.`,true,'bad');
      else if(l<(F.wwL||0))addLog(`Die Kriegsmüdigkeit lässt nach (${Math.round(F.ww)}).`,true,'good');F.wwL=l;}}}
// Kriegsstand je Krieg: Punkte für Siege und Eroberungen, aus Sicht von f (−100 … +100)
function warNote(w,l,pts){if(!w||!l||w===l||w==='frei'||l==='frei'||w==='horde'||l==='horde'||!S.fac[w]||!S.fac[l])return;const d=S.dip[dkey(w,l)];if(!d||d.st!=='war')return;d.ws=d.ws||{};d.ws[w]=(d.ws[w]||0)+pts;}
function warScore(f,e){const d=S.dip[dkey(f,e)];if(!d||!d.ws)return 0;return clamp(Math.round((d.ws[f]||0)-(d.ws[e]||0)),-100,100);}
function warScoreTxt(v){return v>=50?'klar überlegen':v>=20?'im Vorteil':v>-20?'ausgeglichen':v>-50?'im Nachteil':'klar unterlegen';}
function armyWarHook(a,po,defs,win,res){res=res||{};
  const df=((defs||[]).find(d=>d&&d.f!==a.f)||{}).f||po;if(!df||df===a.f)return;
  const men=(res.attLost||0)+(res.defLost||0),pts=clamp(4+men/250,4,14);
  if(win){warNote(a.f,df,pts);wwAdd(df,1+Math.min(2,(res.defLost||0)/500));for(const d of defs||[])shake(d,2);
    if(res.captured&&po&&po!=='frei'){warNote(a.f,po,10);wwAdd(po,2);}}
  else{warNote(df,a.f,pts);wwAdd(a.f,1+Math.min(2,(res.attLost||0)/500));shake(a,2);}
  try{fameRefresh(a);for(const d of defs||[])fameRefresh(d);}catch(e){}
  try{if(win){for(const d of defs||[])if(d&&d.tr)trossLost(d,a.f);}else if(a.tr)trossLost(a,((defs||[]).find(d=>d&&d.f!==a.f)||{}).f);}catch(e){console.warn('Tross',e);}}
function warStandHtml(f){const p=S.player,s=warScore(p,f),w1=wwOf(p),w2=wwOf(f),pc=Math.round((s+100)/2);
  return`<div class="wstand"><p class="note" style="margin:0 0 4px"><b>Kriegsstand:</b> ${s>=0?'+':''}${s} – du bist ${warScoreTxt(s)}. Siege und Eroberungen verschieben ihn. Wer vorn liegt, kann härtere Bedingungen stellen.</p>
    <div class="relbar wsbar"><i style="left:${pc}%"></i></div>
    <p class="note" style="margin:4px 0 0"><b>Kriegsmüdigkeit:</b> dein Reich ${Math.round(w1)} (${wwName(p)}) · ${esc(FACTIONS[f].name)} ${Math.round(w2)} (${wwName(f)}). Ab 40 sinken Ordnung und Steuern, ab 70 stärker. Müde Reiche nehmen Frieden eher an.</p></div>`;}
// Ruhm und Ehrentitel der Feldherren aus ihren Taten (kein Altern)
const FAME_T=[15,32,55];
const HON_T={eu0:['Bewährter Feldherr','Imperator','Triumphator'],eu:['Bewährter Heerführer','Held des Reiches','Retter des Reiches'],or:['Bewährter Emir','Ghazi','Sayf ad-Daula, Schwert des Staates'],
  stp:['Nöker des Khans','Bagatur','Bagatur der Tümen'],in:['Sardar','Bahadur','Rustam-i Zaman'],cn:['Bewährter General','Großer General','Großer General, der die Grenzen befriedet'],ko:['Bewährter General','Großer General','Großer General, der die Grenzen befriedet'],
  jp:['Ichiban-yari, erster Speer','Kriegsherr','Schwert des Reiches'],sea:['Senapati','Mahasenapati','Mahasenapati des Reiches'],af:['Bewährter Heerführer','Ras','Ras Bitwoded'],
  meso:['Tequihua','Tlacateccatl','Tlacochcalcatl'],and:['Bewährter Kriegsführer','Apusquipay','Apusquipay der vier Teile'],na:['Kriegsführer','Großer Kriegshäuptling','Großer Kriegshäuptling der Völker']};
function fameOf(G){const D=(G&&G.dd)||{};return Math.max(0,3*(D.w||0)+3*(D.d||0)+5*(D.c||0)+4*(D.fz||0)+(D.p||0)+Math.min(10,Math.floor((D.b||0)/100))-2*(D.l||0)-(D.r||0));}
function honList(f){let r='eu';try{r=techRegion(f);}catch(e){}if(r==='eu'&&ep()===0)r='eu0';return HON_T[r]||HON_T.eu;}
function genTitle(G,f){const l=(G&&G.hon)||0;return l?honList(f)[l-1]:'';}
function fameRefresh(a){if(!a||!a.gen)return;const G=a.gen,lv=FAME_T.filter(t=>fameOf(G)>=t).length;if(lv<=(G.hon||0))return;G.hon=lv;
  if(isHumanP(a.f)){const t=genTitle(G,a.f);addLog(`${G.n} (${a.name}) erwirbt sich Ruhm und trägt nun den Ehrentitel „${t}“. Kampfkraft des Heeres +${2*lv} %.`,true,'good',a.f);try{if(a.f===S.player)chronAdd('hist',`${G.n} erhält den Ehrentitel „${t}“`);}catch(e){}}}
function fameHtml(G,f){const fm=fameOf(G),nx=FAME_T.find(t=>t>fm),t=genTitle(G,f);if(!fm&&!t)return'';
  return`<small class="deeds">Ruhm ${fm}${t?` · Ehrentitel „${esc(t)}“ (Kampfkraft +${2*G.hon} %)`:''}${nx?` · nächster Titel ab ${nx}`:''}</small>`;}
// Nachschub: ohne eigenes oder verbündetes Land in zwei Provinzen Umkreis verliert ein Heer 2 % je Runde (supplyRound)
function supplyInfo(a){if(!a||a.boat||a.levy!=null)return null;let tm=false;try{tm=tumen(a);}catch(e){}if(tm)return{ok:true,t:'Tümen: Reiterheere versorgen sich selbst.'};
  const f=a.f,ok=pi=>{const o=S.prov[pi].owner;return o===f||isAlly(f,o);};if(ok(a.p))return{ok:true,t:'Im eigenen oder verbündeten Land: voller Nachschub.'};
  const R=a.tr?3:2,TR=a.tr?' · Reichweite 3 dank Tross':'';let d=0,fr=[a.p];const seen=new Set(fr);
  while(d<R&&fr.length){d++;const nx=[];for(const q of fr)for(const n of ADJ[q]){if(seen.has(n))continue;seen.add(n);if(ok(n)){return{ok:true,t:d===1?'Nachschub erreicht das Heer (eigenes Land im Nachbarort)'+TR+'.':d<R?'Nachschub erreicht das Heer (eigenes Land '+d+' Orte entfernt)'+TR+'.':'Am Rand der Nachschubreichweite (eigenes Land '+d+' Orte entfernt)'+TR+'.'};}nx.push(n);}fr=nx;}
  return{ok:a.st==='pluendern'||rzFed(a),t:a.st==='pluendern'||rzFed(a)?'Außerhalb der Nachschubreichweite'+TR+', das Heer lebt vom Plündern.':'Außerhalb der Nachschubreichweite'+TR+': −2 % Mann je Runde. Plündern oder näher an eigenes Land rücken.'};}
function winterWarn(a){try{const d=PROV_DEF[a.p],P=S.prov[a.p];return season()===2&&d.lat>44&&P.owner!==a.f&&!isAlly(a.f,P.owner)&&!a.boat;}catch(e){return false;}}
function armyStateHtml(a){const L=[];
  if(shaken(a))L.push(`<span class="badc">↯ Erschüttert</span> nach der Niederlage: Kampfkraft −15 % bis Ende der nächsten Runde.`);
  const su=supplyInfo(a);if(su)L.push(`${su.ok?'<span class="okc">Nachschub</span>':'<span class="badc">Kein Nachschub</span>'}: ${su.t}`);
  if(winterWarn(a))L.push(`<span class="badc">❄ Nächste Runde beginnt der Winter.</span> In feindlichem Land nördlich des 44. Breitengrads verliert das Heer dann 3 % je Runde. Im eigenen Land gilt Winterquartier: Sold −20 %.`);
  else if(season()===3&&!a.boat&&S.prov[a.p].owner===a.f)L.push('❄ Winterquartier: Sold −20 %, schnelleres Auffüllen.');
  if(a.levy!=null&&a.f===S.player)L.push(`Aufgebot ohne Sold: zieht in ${Math.max(0,a.levy-S.turn)} ${a.levy-S.turn===1?'Runde':'Runden'} heim.`);
  try{const D=a.f===S.player?milDoc(a.f):null;if(D)L.push(`Heerwesen ${esc(D.n)}: ${esc(D.pas.t)}.`);}catch(e){}
  return L.length?`<p class="note armst" style="margin:4px 0 8px">${L.join('<br>')}</p>`:'';}
// Musterung: Heere aus den Nachbarprovinzen sammeln, Einheiten mehrfach ausheben, Sammelpunkt für neue Heere
function gatherCands(pi){const f=S.player;if(S.prov[pi].owner!==f)return[];return S.armies.filter(a=>a.f===f&&!a.boat&&a.p!==pi&&ADJ[a.p].has(pi)&&a.mp>0&&a.st!=='belagern'&&a.levy==null);}
function gatherAt(pi){const f=S.player,L=gatherCands(pi);let moved=0,merged=0;
  for(const a of L){if(!S.armies.includes(a))continue;try{clearStance(a);}catch(e){}a.st=null;a.p=pi;a.pos=null;a.goal=null;a.mp=0;moved++;}
  const here=S.armies.filter(a=>a.f===f&&a.p===pi&&!a.boat).sort((x,y)=>y.units.length-x.units.length);
  for(let i=0;i<here.length;i++)for(let j=here.length-1;j>i;j--){const A=here[i],B=here[j];if(!S.armies.includes(A)||!S.armies.includes(B))continue;const room=armyMax(f)-A.units.length;if(room<=0)break;
    const mv=B.units.splice(0,room);A.units.push(...mv);A.mp=Math.min(A.mp,B.mp);if(!B.units.length){if(genOf(B).lvl>genOf(A).lvl)A.gen=B.gen;S.armies.splice(S.armies.indexOf(B),1);merged++;}}
  removeEmpty();return{moved,merged};}
function rallyOf(f){const F=S.fac[f];return F&&F.rally!=null&&S.prov[F.rally]&&S.prov[F.rally].owner===f?F.rally:null;}
function musterHtml(pi){const f=S.player,P=S.prov[pi];if(P.owner!==f)return'';const n=gatherCands(pi).length,r=rallyOf(f);
  return`<div class="row" style="margin:8px 0 2px;flex-wrap:wrap"><button class="btn" data-act="gather"${n?'':' disabled'}>⚑ Truppen sammeln${n?` (${n} ${n===1?'Heer':'Heere'})`:''}</button>${r===pi?'<button class="btn" data-act="unrally">Sammelpunkt aufheben</button>':`<button class="btn" data-act="rally">Hier Sammelpunkt setzen</button>`}</div>
    <p class="note" style="margin:0 0 8px">Sammeln holt alle Heere mit Bewegung aus den Nachbarorten hierher und legt sie zusammen (bis ${armyMax(f)} Einheiten je Heer). ${r!=null?`Sammelpunkt: <b>${esc(PROV_DEF[r].name)}</b>. Neu ausgehobene Heere marschieren selbst dorthin.`:'Ein Sammelpunkt schickt neu ausgehobene Heere automatisch dorthin.'}</p>`;}

function armyPower(a){const m=1+(hasTech(a.f,'drill')?0.05:0)+(hasTech(a.f,'iron')?0.05:0)+(techBonus(a.f,'atk')+techBonus(a.f,'def'))/2+(genFx(a,'atk')+genFx(a,'def'))/2+genFx(a,'mor')*0.004,cb=genFx(a,'cav');return(shaken(a)?0.85:1)*(1+0.02*((a.gen&&a.gen.hon)||0))*m*a.units.reduce((s,u)=>{const st=uStat(a.f,u);return s+st.pow*u.men/st.men*(u.r==='cav'?1+cb/2:1)*(1+milAtk(a,u.r));},0);}
// Zusammensetzung als schmaler Farbbalken über der Plakette
const COMP_COL={inf:'#d8c39a',mis:'#86c26e',cav:'#76aee0',art:'#d0744f'};
function compBar(a){const n={inf:0,mis:0,cav:0,art:0};let t=0;for(const u of a.units){const k=u.r==='missile'?'mis':u.r==='cav'?'cav':u.r==='art'?'art':'inf';n[k]+=u.men;t+=u.men;}if(!t)return'';
  return'<b class="cmp">'+Object.keys(n).filter(k=>n[k]>0).map(k=>`<u style="flex:${n[k]};background:${COMP_COL[k]}"></u>`).join('')+'</b>';}
function armyMen(a){return a.units.reduce((s,u)=>s+u.men,0);}
function fortMul(pi,attF){const P=S.prov[pi],w=Math.max(0,(P.b.walls||0)-(pKind(pi)==='stadt'&&!isCapProv(pi)?1:0));return 1.25*(1+0.3*w)*(PROV_DEF[pi].cap?1.2:1)*(attF&&w>0&&!siegeAt(pi)?1.3:1);}
function provDefense(pi,attF,vis){const g=attF&&attF!==S.prov[pi].owner?gwLv(pi):0;return provDefense0(pi,attF,vis)*kiHalt(pi,attF)*(g>=3?1.3:g>=2?1.15:1)*(attF&&attF!==S.prov[pi].owner&&lagerOn(pi)?2:1);}
function provDefense0(pi,attF,vis){return S.prov[pi].gar*EPOCH_STR[ep()]*fortMul(pi,attF)*(attF&&hasTech(attF,'siege')?0.75:1)*siegeMul(pi)+armiesAt(pi).filter(a=>!a.hnPass&&(a.f===S.prov[pi].owner||isAlly(a.f,S.prov[pi].owner)&&(!attF||atWar(a.f,attF)))).reduce((s,a)=>s+(vis&&a.st==='hinter'?0:armyPower(a)*stanceDef(a)),0);}
// Verwaltungslast: ab 16 Provinzen kostet jede weitere 0,8 % der Steuern, höchstens 20 % (gilt für alle Reiche)
const ADM_FREE=15,ADM_PER=0.008,ADM_MAX=0.2;
function admMax(f){return ADM_MAX+(S&&!S.scen?0.1*clamp((provsOf(f).length-60)/40,0,1):0);}// ab 60 Provinzen sanft bis 30 %
function admRate(f){return Math.min(admMax(f),ADM_PER*Math.max(0,provsOf(f).length-ADM_FREE));}
// v213 Wikinger: Raubvolk lebt im Feindesland (und auf See) aus dem Land, halber Sold (Szenario-Regel raidUpkeep)
// Hannibal lebt in Italien vom Land: der Unterhalt seiner Heere dort ist halb (Messziel Bilanz: ohne Abfall leicht negativ, mit drei abgefallenen Städten ausgeglichen)
function hnUpkMul(a){try{if(rmOn()&&a.f===S.player&&a.units.length)return 1-.6*a.units.filter(u=>u.v==='socii').length/a.units.length;return hnOn()&&a.f===S.player&&!a.boat&&HN_ITALY.has(hnReg(a.p))?0.5:1;}catch(e){return 1;}}
function raidUpkMul(a){try{const hm=hnUpkMul(a);if(hm!==1)return hm;const Z=S.scen;if(!Z||Z.over||a.f!==S.player)return 1;const R=SCEN[Z.id].rules,m=R&&R.raidUpkeep;if(!m||raidKind(a.f)!=='see')return 1;if(a.boat)return m;const o=S.prov[a.p].owner;return o===a.f?(R.homeUpkeep||1):atWar(a.f,o)?m:1;}catch(e){return 1;}}
function raidLootMul(rf){try{const Z=S.scen;if(!Z||Z.over||rf!==S.player||raidKind(rf)!=='see')return 1;const R=SCEN[Z.id].rules;return(R&&R.raidLoot)||1;}catch(e){return 1;}}
function income(f){
  const tax=provsOf(f).reduce((s,pi)=>s+provIncome(pi),0),adm=Math.round(tax*admRate(f));
  const upk=Math.round(ruest(f,true)*(ep()>=3?1.1:1)*S.armies.filter(a=>a.f===f&&a.levy==null).reduce((s,a)=>s+a.units.reduce((t,u)=>t+uStat(f,u).upk*(1+milUpk(f,u.r)),0)*(1+genFx(a,'upk'))*(winterQ(a)?0.8:1)*raidUpkMul(a),0)*(1+techBonus(f,'upk'))*(1+0.15*armyOver(f))),hof=hofCost(f)+fleetUpk(f)+trossUpk(f);
  const trade=tradeIncome(f),trib=tributeNet(f),sale=(S.fac[f].eco&&S.fac[f].eco.sale)||0,buy=(S.fac[f].eco&&S.fac[f].eco.buy)||0,loan=S.fac[f].loan?S.fac[f].loan.pay:0;
  const ez=isHumanP(f)&&!(S&&S.mp)?Math.round(tax*((dif().pl||1)-1)):0;// Leicht: +15 % Steuern für den Spieler
  const mono=monoIncome(f),priv=privIncome(f),post=postIncome(f),cred=lendIncome(f),aus=S.fac[f].expAlt||0,ein=S.fac[f].impPaid||0,kir=kirCost(f,tax),comp=compIncome(f),gk=goldCaravan(f),fx=featIncome(f),hort=hortCost(f,tax);
  const stz=scenSold(f,upk),see=meerZoll(f,tax);
  return{see,tax,adm,upk,stz,hof,trade,trib,sale,buy,aus,ein,loan,ez,mono,priv,post,cred,kir,comp,gk,fx,hort,net:see+aus-ein+stz+fx+gk+comp-hort-kir+cred+post+mono+priv+tax-adm+ez-upk-hof+trade+trib+sale-buy-loan};
}
// Haushalt gebündelt: 6 Gruppen mit Summe, Einzelposten aufklappbar (Rechnung unverändert)
// Haushaltsgruppen (für Schatzkammer und Einzelposten)
function budgetGroups(f,I){const fm=v=>Math.round(v).toLocaleString('de-DE');
  let al=0;try{al=Math.min(I.tax,Math.round(provsOf(f).filter(pi=>S.prov[pi].alt).reduce((s,pi)=>s+provIncome(pi),0)));}catch(e){}
  const T=(()=>{try{return tributeParts(f);}catch(e){return{};}})();
  let armyRows=[];try{const A=S.armies.filter(a=>a.f===f&&a.levy==null&&a.units.length);const raw=A.map(a=>({a,v:a.units.reduce((t,u)=>t+uStat(f,u).upk*(1+milUpk(f,u.r)),0)}));const sum=raw.reduce((s,x)=>s+x.v,0)||1;
    armyRows=raw.sort((x,y)=>y.v-x.v).map(x=>[('Heer'+(x.a.gen&&x.a.gen.n?' '+x.a.gen.n:''))+' · '+x.a.units.length+' Einh.'+(x.a.units.some(u=>u.merc)?' · Söldner':'')+' ('+(PROV_DEF[x.a.p]?PROV_DEF[x.a.p].name:'')+')',-I.upk*x.v/sum]);}catch(e){}
  let hc=0,fu=0,tu=0;try{hc=hofCost(f);fu=fleetUpk(f);tu=trossUpk(f);}catch(e){}
  const G=[
   ['💰','Steuern und Verwaltung',[['Steuern',I.tax-al],['Altepetl-Tribut (Kakao, Mäntel, Federn)',al],['Bonus Schwierigkeit „Leicht“ (+15 % Steuern)',I.ez],['Verwaltungslast ('+provsOf(f).length+' Orte: ab '+(ADM_FREE+1)+' kostet jede weitere 0,8 % der Steuern, höchstens '+Math.round(admMax(f)*100)+' %; jetzt '+Math.round(admRate(f)*1000)/10+' %)',-I.adm],['Sold aus Heimat und Hausschatz (Geschichte)',I.stz],['Verwahrung des Schatzes (5 % über '+fm(hortCap())+', 12 % über '+fm(2*hortCap())+', 20 % über '+fm(4*hortCap())+' Gold, höchstens '+Math.round(HORT_MAX*100)+' % der Steuern)',-I.hort]]],
   ['⚖','Handel und Waren',[['Handelsverträge',I.trade],['Ausfuhr an Handelspartner',I.aus],['Einfuhr von Handelspartnern',-I.ein],['Verkauf vom Markt (volle Lager)',I.sale],['Monopolrente',I.mono],['Handelsposten',I.post],['Kompanie und Dividenden',I.comp],['Goldkarawanen',I.gk],['Faktoreien und Seehandel',I.fx],['Zoll beherrschter Meere',I.see],['Zunftabgaben',I.priv],['Getreidekauf',-I.buy]]],
   ['🏺','Tribut und Vasallen',[['Tribut aus Verträgen',T.dip||0],['Vasallenabgaben',T.vas||0],['Tributgesandtschaften (Gegengeschenke)',T.tri||0]]],
   ['⚔','Heer (Sold)',armyRows.length?armyRows:[['Sold der Heere',-I.upk]]],
   ['👑','Hof, Flotte und Kirche',[['Ämter und Statthalter',-hc],['Flotte',-fu],['Tross',-tu],['Kirche und Orden',-I.kir]]],
   ['📜','Kredite und Anleihen',[['Kreditraten',I.cred],['Rate der Anleihe',-I.loan]]]];
  const gsum={'Heer (Sold)':-I.upk,'Hof, Flotte und Kirche':-I.hof-I.kir,'Tribut und Vasallen':I.trib};
  return{G,gsum};}
function budgetGroupsHtml(f,I){const fm=v=>Math.round(v).toLocaleString('de-DE'),sg=v=>(v>=0?'+':'−')+fm(Math.abs(v)),col=v=>v>=0?'var(--good)':'#e7907a';const{G,gsum}=budgetGroups(f,I);
  let h='<div class="bgrps">';
  for(const[ic,n,rows]of G){const R=rows.filter(r=>Math.round(r[1]));const v=gsum[n]!=null?gsum[n]:R.reduce((s,r)=>s+r[1],0);if(!R.length&&!Math.round(v))continue;
    h+=`<details class="bgrp"><summary><span>${ic} ${n}</span><b style="color:${col(v)}">${sg(v)}</b></summary>${R.map(r=>`<div class="brow"><span>${esc(r[0])}</span><span style="color:${col(r[1])}">${sg(r[1])}</span></div>`).join('')}</details>`;}
  return h+`<div class="bgrp btot"><span><b>Bilanz</b></span><b style="color:${col(I.net)}">${sg(I.net)}</b></div></div><p class="note">Tippe auf eine Gruppe für die einzelnen Posten.</p>`;}
function addLog(text,p,k,w){S.logN=(S.logN||0)+1;const e={y:S.year,t:mzText(text),p:!!p,k:k||'info',n:S.logN};if(p)e.w=w||S.player;S.log.push(e);if(p&&e.w===S.player)try{ratVoiceLog(text,k);}catch(er){}const cap=S.mp?260:120;if(S.log.length>cap)S.log.splice(0,S.log.length-cap);}
let REKR=null;   // v415: das Heer, dessen Feldherr gerade aushebt
function recruit(f,pi,role,v){
  if(!S.armies.some(x=>x.f===f&&x.p===pi&&x.units.length<armyMax(f))&&!canNewArmy(f))return null;
  S.fac[f].gold-=recruitCost(f,pi,role,v);takeGoods(f,recGoods(f,role,v));S.prov[pi].rec--;
  const a=REKR&&S.armies.includes(REKR)&&REKR.f===f&&REKR.p===pi&&!REKR.boat&&REKR.units.length<armyMax(f)?REKR:S.armies.find(x=>x.f===f&&x.p===pi&&x.units.length<armyMax(f));
  if(a){a.units.push(newUnit(f,role,v));return a;}
  const b=createArmy(f,pi,[role],0);if(v){b.units[0]=newUnit(f,role,v);}
  {const r=f===S.player?rallyOf(f):null;if(r!=null&&r!==pi){b.goal=r;b.rly=1;}}return b;
}
function mergeArmies(f){
  const by={};S.armies.filter(a=>a.f===f&&!a.boat).forEach(a=>(by[a.p]=by[a.p]||[]).push(a));
  for(const k in by){const l=by[k].sort((a,b)=>a.id-b.id);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=l[i],B=l[j];if(!S.armies.includes(A)||!S.armies.includes(B))continue;if(A.units.length+B.units.length<=armyMax(A.f)){A.units.push(...B.units);if(B.camp!=null&&A.camp==null){A.camp=B.camp;if(S.nem&&S.nem.camp&&S.nem.camp.aid===B.id){S.nem.camp.aid=A.id;A.gen=B.gen;}}A.mp=Math.min(A.mp,B.mp);if(B.goal!=null&&A.goal==null)A.goal=B.goal;if(B.tr&&!A.tr)A.tr=B.tr;S.armies.splice(S.armies.indexOf(B),1);}}}
}


