/* ===================== Erobern nach Epochen, Etappe 3: Mitfallen, besetzt, eingliedern, befreien =====================
   Konzept: dev/docs/konzept_eroberung_epochen.md (Abschnitte 3 bis 5). Gilt nur, wenn die Partie S.ero trägt: neue freie Partien ab v522.
   Alte Spielstände, Geschichten und Mehrspieler laufen nach der alten Regel (Ort für Ort).
   S.ero = {v, f:[Fristen {pi,reg,v,a,h,due}], g:{'Reich|Provinz':{n:0–100,t,pl}}, o:{Reich:[Provinz, …]}, w:{Provinz:{k,t}}, neu:{h:{…}}, m:{'Provinz|Reich':{a,t}}, fr:{Provinz:Runde}}
   P.bes = {a Besatzer, v alter Herr, h Provinzhauptstadt, t Runde, fr Friede geschlossen}: gilt nur, solange P.owner === bes.a. */
const eroAn=()=>!!S&&!!S.ero&&!S.scen&&!S.mp;
const eroNeu=()=>({v:1,f:[],g:{},o:{},w:{},neu:{},m:{},fr:{}});
const eroReich=o=>!!o&&o!=='frei'&&o!=='horde'&&!!S.fac[o];
// Runden bis zur Übergabe je Epoche: [offener Ort, ummauerte Stadt, Burg oder Festung]. 0 = sofort, null = bleibt
const ERO_FRIST=[[null,null,null],[2,null,null],[0,6,null],[0,0,4],[0,0,2]];
const ERO_STEUER=.4,ERO_DAUER=6,ERO_MARKT=.7,ERO_MARKT_T=12,ERO_WAHL_T=12;
const eroArt=pi=>pKind(pi)==='burg'?2:(S.prov[pi].b.walls||0)>0||lvlOf(pi)>2?1:0;
const eroHeer=(pi,f)=>S.armies.some(a=>a.p===pi&&a.f===f&&!a.boat&&a.units.length);
function eroBes(pi){const P=S&&S.prov[pi];return P&&P.bes&&P.bes.a===P.owner?P.bes:null;}
const eroOrte=reg=>REG[reg].provs.filter(isAct);
const eroKern=f=>{const c=capitalOf(f);return c==null?null:PROV_DEF[c].reg;};
const eroHaupt=reg=>{const h=provHaupt(reg);return h==null?provSitz(reg):h;};   // während eines Umzugs zählt der historische Sitz
/* Was geschieht, wenn ti an f fällt? Rechnet nur. mit = fallen sofort, halt = [Ort, Runden|null, Heer?], markt = verlieren den Markt (Antike), frei = kehren zum alten Herrn f zurück */
function eroPlan(ti,f){if(!eroAn())return null;const reg=PROV_DEF[ti].reg,v=S.prov[ti].owner;if(!eroReich(v)||v===f||f==='horde'||f==='frei')return null;
  const h=eroHaupt(reg),X={ti,reg,f,v,reich:capitalOf(v)===ti,haupt:h===ti,kern:eroKern(v)===reg,mit:[],halt:[],markt:[],frei:[]},F=ERO_FRIST[ep()];
  for(const i of eroOrte(reg)){if(i===ti||S.prov[i].owner!==v)continue;const B=eroBes(i);
    const steht=eroHeer(i,v);
    if(B&&B.v===f&&!B.fr&&(X.haupt||B.h===ti)){if(!steht)X.frei.push(i);continue;}
    if(!X.haupt)continue;if(B&&!steht){X.mit.push(i);continue;}   // nur besetztes Land hält zu niemandem
    if(X.kern)continue;const d=F[eroArt(i)];
    if(ep()===0){X.markt.push(i);continue;}
    if(steht)X.halt.push([i,null,1]);else if(d===0)X.mit.push(i);else X.halt.push([i,d,0]);}
  return X;}
// Ein Ort wechselt ohne Kampf den Herrn
function eroGeben(pi,an,unruhe,bes){const P=S.prov[pi],von=P.owner;if(von===an)return false;provNews(von,'lost',pi,an);
  if(S.sieges&&S.sieges[pi]){const a=getArmy(S.sieges[pi].aid);if(a&&a.f!==an)liftSiege(a);else if(a){a.st=null;a.sieg=null;}delete S.sieges[pi];}
  P[OWN()]=an;try{epochKit(pi);}catch(e){}P.gar=Math.max(2,Math.round(garMax(pi)*.3));P.build=null;P.build2=null;P.q=null;P.prot=null;P.rebel=0;
  P.unrest=unruhe;P.uw=bes?'Besatzung':'Machtwechsel';if(bes)P.bes=bes;else delete P.bes;return true;}
const eroStadt=pi=>PROV_DEF[pi].city||PROV_DEF[pi].name;
const eroZahl=(n,e='Ort',m='Orte')=>`${n} ${n===1?e:m}`;
const eroNamen=L=>{const N=L.map(eroStadt);return N.length>3?`${N.slice(0,2).join(', ')} und ${N.length-2} weitere`:N.length>1?`${N.slice(0,-1).join(', ')} und ${N[N.length-1]}`:N[0]||'';};
const eroMitText=n=>n===1?'fällt 1 Ort':`fallen ${n} Orte`,eroHaltText=n=>n===1?'1 hält aus':`${n} halten aus`;
/* Nach dem Fall von ti: X stammt aus eroPlan vor dem Besitzwechsel */
function eroFall(X){if(!X||S.prov[X.ti].owner!==X.f)return;const{ti,reg,f,v}=X,E=S.ero,ich=f===S.player||v===S.player,R=REG[reg].name;
  delete S.prov[ti].bes;E.f=E.f.filter(x=>x.pi!==ti);
  if(X.frei.length){for(const i of X.frei)eroGeben(i,f,0);const P=S.prov[ti];P.unrest=Math.min(P.unrest||0,.5);
    delete E.g[v+'|'+reg];E.f=E.f.filter(x=>!(x.a===v&&x.v===f&&x.reg===reg));X.befreit=1;eroStat('befreit',X.frei.length);
    addLog(`${R} ist befreit: Mit ${eroStadt(ti)} ${X.frei.length===1?'kehrt':'kehren'} ${eroNamen(X.frei)} zu ${FACTIONS[f].name} zurück.`,ich,f===S.player?'good':v===S.player?'bad':'info');}
  if(X.reich)(S.ero.nap=S.ero.nap||[]).push([f,v]);
  if(!X.haupt)return;eroStat('faelle',1);
  E.f=E.f.filter(x=>x.reg!==reg||x.v!==v||x.a===f);
  for(const i of X.markt){E.m[reg+'|'+v]={a:f,t:S.turn};S.prov[i].gar=Math.min(S.prov[i].gar,garMax(i));}
  if(X.markt.length&&ich)addLog(`${eroStadt(ti)} war der Markt von ${R}. ${eroNamen(X.markt)} ${X.markt.length===1?'nimmt':'nehmen'} nun weniger ein, die Garnisonen schrumpfen.`,true,f===S.player?'good':'bad');
  for(const i of X.mit){const B=eroBes(i);eroGeben(i,f,3,{a:f,v:B?B.v:v,h:ti,t:S.turn});}
  for(const[i,d,heer]of X.halt)if(d!=null||heer){const n=d!=null?d:ERO_FRIST[ep()][eroArt(i)];if(n!=null)E.f.push({pi:i,reg,v,a:f,h:ti,due:S.turn+Math.max(1,n)-1});}
  eroStat('mit',X.mit.length);
  if(f===S.player){E.neu[ti]={mit:X.mit.slice(),halt:X.halt.map(x=>x.slice(0,2)),markt:X.markt.slice(),frei:X.frei.slice(),kern:X.kern?1:0,v};}
  if((X.mit.length||X.halt.length)&&ich)addLog(`${eroStadt(ti)} ist gefallen${X.mit.length?`, mit der Stadt ${eroMitText(X.mit.length)}: ${eroNamen(X.mit)}`:''}.${X.halt.length?` ${eroNamen(X.halt.map(x=>x[0]))} ${X.halt.length===1?'hält':'halten'} aus.`:''}`,true,f===S.player?'good':'bad');}
function eroStat(k,n){const s=S.ero.st||(S.ero.st={});s[k]=(s[k]||0)+n;}
// Dieselbe Härte für alles, was mit der Hauptstadt fiel. Der Unmut der anderen Reiche zählt nur einmal (in applyConquest für die Hauptstadt)
function eroHaerte(f,ti,k){if(!eroAn()||k!=='pluendern'&&k!=='ausloeschen')return 0;let sum=0;const reg=PROV_DEF[ti].reg;
  for(const i of eroOrte(reg)){const B=eroBes(i),P=S.prov[i];if(!B||B.a!==f||B.h!==ti||B.t!==S.turn||B.hart)continue;B.hart=1;sum+=conqGold(i,k);
    if(k==='pluendern'){P.pop=Math.max(.5,P.pop*.75);const L=BKEYS.filter(x=>P.b[x]>0&&x!=='farm');if(L.length)P.b[L[Math.floor(Math.random()*L.length)]]--;P.unrest+=3;}
    else{P.pop=Math.max(.4,P.pop*.4);for(const x of BKEYS)if(P.b[x]>1)P.b[x]--;P.unrest=0;const c=facCul(f),r=facRel(f);if(c!=null)P.cul=c;if(r!=null)P.rel=r;}}
  if(sum){S.fac[f].gold+=sum;const g=f+'|'+reg;if(k==='pluendern')(S.ero.g[g]=S.ero.g[g]||{n:0,t:S.turn}).pl=1;}return sum;}
// ---------- Halten: besetzt, dann eingegliedert ----------
const eroPlaetze=f=>1+Math.floor(Object.keys(govsOf(f)).length/2);
function eroBesetzt(f){const M={};S.prov.forEach((P,i)=>{if(P.bes&&P.owner===f&&P.bes.a===f)(M[PROV_DEF[i].reg]=M[PROV_DEF[i].reg]||[]).push(i);});return M;}
// Reihenfolge: deine Wahl zuerst, sonst wie erobert
function eroReihe(f,M){M=M||eroBesetzt(f);const O=S.ero.o[f]||[],t=r=>Math.min(...M[r].map(i=>S.prov[i].bes.t));return Object.keys(M).sort((a,b)=>{const x=O.indexOf(a),y=O.indexOf(b);return(x<0?99:x)-(y<0?99:y)||t(a)-t(b)||(a<b?-1:1);});}
function eroTempo(f,reg,L){const G=S.ero.g[f+'|'+reg]||{},c=facCul(f),r=facRel(f);let m=1;if(govOf(f,reg))m+=.5;
  if(L.every(i=>c!=null&&S.prov[i].cul===c||r!=null&&S.prov[i].rel===r))m+=.25;if(eroOrte(reg).some(i=>eroHeer(i,f)))m+=.25;if(G.pl)m*=.6;return 100/ERO_DAUER*m;}
/* Stand einer besetzten Provinz: {n Anteil, r Runden bis zum Ende (null = wartet), platz} */
function eroStand(f,reg){const M=eroBesetzt(f),L=M[reg];if(!L)return null;const k=eroReihe(f,M).indexOf(reg),G=S.ero.g[f+'|'+reg]||{n:0},dran=k<eroPlaetze(f);return{n:G.n||0,orte:L,dran,r:dran?Math.max(1,Math.ceil((100-(G.n||0))/eroTempo(f,reg,L)-1e-9)):null};}
function eroZuerst(f,reg){const O=(S.ero.o[f]||[]).filter(r=>r!==reg);O.unshift(reg);S.ero.o[f]=O;}
const eroZaehlt=f=>{const n=provsOf(f).length;return eroAn()?n-provsOf(f).filter(i=>eroBes(i)).length:n;};   // für den Sieg zählt nur eingegliedertes Land
const eroMarktlos=pi=>{if(!eroAn()||ep()!==0)return false;const P=S.prov[pi],reg=PROV_DEF[pi].reg,m=S.ero.m[reg+'|'+P.owner];return!!m&&S.turn-m.t<ERO_MARKT_T;};
const eroFristen=v=>eroAn()?S.ero.f.filter(x=>x.v===v&&S.prov[x.pi].owner===v&&!eroHeer(x.pi,v)):[];
const eroRunden=x=>Math.max(1,x.due-S.turn+1);
// Runde: Fristen, Eingliedern, Aufstände, Freie Orte
function eroRunde(){if(!S.ero)return;if(S.scen||S.mp){delete S.ero;return;}const E=S.ero,rest=[];
  for(const k in E.m){const[reg,v]=k.split('|'),h=eroHaupt(reg);if(ep()>0||S.turn-E.m[k].t>=ERO_MARKT_T||S.prov[h].owner===v)delete E.m[k];}
  if(E.nap){const L=E.nap;delete E.nap;for(const[f,v]of L)eroNapoleon(f,v);}   // Friedensangebot nach dem Fall der Reichshauptstadt, erst am Rundenende
  // 1. Festungen und offene Orte, deren Frist abläuft
  for(const x of E.f){const P=S.prov[x.pi];if(P.owner!==x.v||S.prov[x.h].owner!==x.a||!atWar(x.a,x.v)||!alive(x.a))continue;
    if(eroKern(x.v)===x.reg)continue;   // die Provinz ist inzwischen sein Kernland
    if(eroHeer(x.pi,x.v)){x.due=Math.max(x.due,S.turn+1);rest.push(x);continue;}   // Entsatz: das Heer hält den Ort
    if(S.turn<x.due){rest.push(x);continue;}
    if(eroGeben(x.pi,x.a,3,{a:x.a,v:x.v,h:x.h,t:S.turn})){eroStat('frist',1);const G=S.fac[x.a];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);
      addLog(`${eroStadt(x.pi)} gibt auf und öffnet ${FACTIONS[x.a].name} die Tore. Entsatz kam nicht.`,x.a===S.player||x.v===S.player,x.a===S.player?'good':'bad');}}
  E.f=rest;
  // 2. Besetztes Land: Aufstand, Unruhe im Krieg
  S.prov.forEach((P,i)=>{const B=P.bes;if(!B)return;if(P.owner!==B.a){delete P.bes;if(P.owner==='frei'&&!B.fr&&alive(B.v)&&atWar(B.a,B.v)){eroGeben(i,B.v,1);eroStat('aufstand',1);addLog(`${eroStadt(i)} hat die Besatzer vertrieben und kehrt zu ${FACTIONS[B.v].name} zurück.`,B.a===S.player||B.v===S.player,B.v===S.player?'good':'bad');}return;}
    if(!alive(B.v))B.fr=1;if(!B.fr&&atWar(B.a,B.v)){P.unrest=Math.max(P.unrest||0,2);P.uw='Besatzung';}});
  // 3. Eingliedern läuft von selbst, höchstens so viele Provinzen zugleich, wie die Verwaltung trägt
  const besetzer=new Set();S.prov.forEach(P=>{if(P.bes)besetzer.add(P.owner);});
  for(const k in E.g)if(!besetzer.has(k.split('|')[0]))delete E.g[k];
  for(const f of besetzer){const M=eroBesetzt(f);eroReihe(f,M).slice(0,eroPlaetze(f)).forEach(reg=>{const k=f+'|'+reg,G=E.g[k]||(E.g[k]={n:0,t:S.turn});G.n+=eroTempo(f,reg,M[reg]);
      if(G.n<100-1e-6)return;for(const i of M[reg]){const P=S.prov[i];delete P.bes;P.unrest=Math.min(P.unrest||0,1);}delete E.g[k];if(E.o[f])E.o[f]=E.o[f].filter(r=>r!==reg);eroStat('eingegliedert',1);
      if(f===S.player)addLog(`${REG[reg].name} ist eingegliedert. Volle Steuern, du kannst dort ausheben.`,true,'good');});}
  try{eroFreie();}catch(e){console.warn('Freie Orte',e);}}
// Ab dem Mittelalter: Wer Hauptstadt und Mehrheit einer Provinz hält, dem bieten die offenen freien Orte dort die Unterwerfung an
function eroFreieIn(f,reg){return eroOrte(reg).filter(i=>{const P=S.prov[i];return P.owner==='frei'&&!(P.b.walls>0)&&lvlOf(i)<=2&&!(P.prot&&P.prot.f!==f)&&freeInfo(i).type!=='holy';});}
function eroFreieNehmen(f,reg){let n=0;for(const i of eroFreieIn(f,reg)){if(eroGeben(i,f,1)){n++;S.prov[i].uw='Anschluss';}}if(n){const G=S.fac[f];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);eroStat('freie',n);
    if(f===S.player)addLog(`Die freien Orte in ${REG[reg].name} unterwerfen sich (${n}).`,true,'good');}return n;}
function eroFreie(){if(ep()<2)return;for(const R of REGION_LIST){const reg=R.id;if(S.turn-(S.ero.fr[reg]==null?-99:S.ero.fr[reg])<10)continue;const h=eroHaupt(reg);if(h==null)continue;const f=S.prov[h].owner;if(!eroReich(f)||!alive(f))continue;
    const L=eroOrte(reg);if(L.filter(i=>S.prov[i].owner===f).length*2<=L.length||!eroFreieIn(f,reg).length)continue;S.ero.fr[reg]=S.turn;
    if(f===S.player)(S.dipQ=S.dipQ||[]).push({k:'erofrei',reg});else eroFreieNehmen(f,reg);}}
// Friede zwischen a und b: Besetztes ist sicher, wer noch aushält, behält seinen Ort
function eroFriede(a,b){if(!eroAn())return;S.ero.f=S.ero.f.filter(x=>!(x.a===a&&x.v===b||x.a===b&&x.v===a));S.prov.forEach(P=>{const B=P.bes;if(B&&(B.a===a&&B.v===b||B.a===b&&B.v===a)){B.fr=1;P.unrest=Math.min(P.unrest||0,1.5);}});}
/* Bedrohte Provinzhauptstädte von f: [{ti, s Belagerung, n Runden bis zum Sturm, X eroPlan}] */
function eroDrohung(f){if(!eroAn()||!S.sieges)return[];const o=[];for(const k in S.sieges){const ti=+k;if(S.prov[ti].owner!==f)continue;const s=siegeAt(ti);if(!s)continue;const X=eroPlan(ti,s.f);if(!X||!X.haupt)continue;o.push({ti,s,n:Math.max(0,siegeNeed(s.f,ti)-s.t),X});}return o;}
