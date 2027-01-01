/* ===================== DIPLOMATIE ===================== */
const START_REL={"karthago|rom": -15, "rom|tarent": -25, "etrusker|rom": -10, "epirus|makedonien": -20, "athen|makedonien": -30, "karthago|syrakus": -40, "makedonien|odrysen": -15, "arverner|massilia": -5, "ptolemaeer|seleukiden": -40, "athen|sparta": -10, "karthago|numider": -10, "epirus|tarent": 20, "pergamon|seleukiden": -20};
function metBy(h,x){if(!S||S.mp||!S.known)return true;const M=S.fac[h]&&S.fac[h].met;return!!(M&&M[x]);}
const dkey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
function dip(a,b){const k=dkey(a,b);if(!S.dip[k])S.dip[k]={st:'peace',trade:false,rel:0,truce:0,trib:null,warT:0,prop:-99,tried:{},mem:[]};return S.dip[k];}
// Diplomatisches Gedächtnis: d.mem schlüsselt d.rel nach Gründen auf ({k:Grund,v:Wert,t:Runde}); verblasst wie d.rel (×0,96 je Runde).
// Alte Spielstände: das bisherige anonyme „Vergangenes“ wird ein einzelner Eintrag.
const MEM_MAX=8;
function memOf(d){if(!d.mem)d.mem=Math.abs(d.rel||0)>=1?[{k:'Vergangenes',v:d.rel,t:S?S.turn:0}]:[];return d.mem;}
function memAdd(d,k,v){if(!v||!k)return;const M=memOf(d),m=M.find(x=>x.k===k);if(m){m.v+=v;m.t=S.turn;}else M.push({k,v,t:S.turn});
  if(M.length>MEM_MAX){M.sort((x,y)=>Math.abs(y.v)-Math.abs(x.v));M.length=MEM_MAX;}}
function relAdd(a,b,v,k){if(!v||a===b||a==='frei'||b==='frei'||!S.fac[a]||!S.fac[b])return;const d=dip(a,b);memOf(d);d.rel+=v;memAdd(d,k,v);}
// Ruf/Vertrauen eines Reichs (0–100, Start 50): sinkt bei Vertragsbruch, gebrochener Garantie, Krieg ohne Grund, Separatfrieden; steigt langsam durch erfüllte Pflichten
function trustOf(f){const F=S&&S.fac[f];return F&&F.trust!=null?F.trust:50;}
function trustName(t){return t>=80?'ehrenhaft':t>=60?'verlässlich':t>=40?'unauffällig':t>=20?'zweifelhaft':'wortbrüchig';}
function trustAdd(f,v,why){const F=S.fac[f];if(!F||!v||f==='horde'||f==='frei')return;const o=trustOf(f);F.trust=clamp(o+v,0,100);
  if(why&&f===S.player&&Math.round(F.trust)!==Math.round(o))addLog(`Dein Ruf ${v>0?'steigt':'sinkt'} (${why}): jetzt ${Math.round(F.trust)} von 100.`,true,v>0?'good':'bad');}
function atWar(a,b){if(a===b)return false;if(a==='frei'||b==='frei')return true;return dip(a,b).st==='war';}
const isAlly=(a,b)=>a!==b&&a!=='frei'&&b!=='frei'&&dip(a,b).st==='ally';
const alive=f=>S.fac[f]&&S.fac[f].alive;
const rivals=f=>PLAYABLE.filter(x=>x!==f&&alive(x));
function initDiplomacy(){S.dip={};for(let i=0;i<PLAYABLE.length;i++)for(let j=i+1;j<PLAYABLE.length;j++){const d=dip(PLAYABLE[i],PLAYABLE[j]);d.rel=START_REL[dkey(PLAYABLE[i],PLAYABLE[j])]||0;d.mem=[];memAdd(d,'Alte Geschichte',d.rel);}dip('rom','samniten').st='war';dip('karthago','syrakus').st='war';}
function sharesBorder(a,b){for(const pi of provsOf(a))for(const n of ADJ[pi])if(S.prov[n].owner===b)return true;return false;}
// Kontakt: Diplomatie nur zwischen Reichen, die voneinander wissen können – gleicher Kontinent (Schauplatz), gemeinsame Grenze,
// ab der Frühen Neuzeit über See (beide mit Hafen), oder schon bestehende Beziehungen (Vertrag, Krieg, Handel, Gesandte)
const CT_C={s:null,t:-1,th:{},pt:{}};
function ctReset(){if(CT_C.s!==S||CT_C.t!==S.turn){CT_C.s=S;CT_C.t=S.turn;CT_C.th={};CT_C.pt={};}}
function facThs(f){ctReset();let s=CT_C.th[f];if(s)return s;s=new Set();for(const pi of provsOf(f))s.add(PCENTER[pi].th);return CT_C.th[f]=s;}
function facHasPort(f){ctReset();let v=CT_C.pt[f];if(v!=null)return v;v=provsOf(f).some(pi=>{const B=S.prov[pi].b;return!!(B&&B.port>0);});return CT_C.pt[f]=v;}
function inContact(a,b){if(!S||!a||!b||a===b)return true;if(a==='frei'||b==='frei'||a==='horde'||b==='horde'||!S.fac[a]||!S.fac[b])return true;
  const d=dip(a,b);if(d.st!=='peace'||d.trade||d.nap>S.turn||d.vas||d.trib||d.emb>0||d.acc>S.turn||d.truce>0)return true;
  if((S.contracts||[]).some(c=>c.st==='active'&&((c.from===a&&c.to===b)||(c.from===b&&c.to===a)||(c.kind==='imp'&&((c.by===a&&c.from===b)||(c.by===b&&c.from===a))))))return true;
  const A=facThs(a),B=facThs(b);for(const t of A)if(B.has(t))return true;
  if(sharesBorder(a,b))return true;
  if(ep()>=3&&facHasPort(a)&&facHasPort(b))return true;
  return false;}
function facPower(f){return S.armies.filter(a=>a.f===f).reduce((s,a)=>s+armyPower(a),0)+provsOf(f).length*6;}
function warPower(f){return facPower(f)+rivals(f).filter(x=>isAlly(f,x)).reduce((s,x)=>s+facPower(x)*0.5,0);}
function dominant(){let best=null,bn=0;for(const f of PLAYABLE){if(!alive(f))continue;const n=provsOf(f).length;if(n>bn){bn=n;best=f;}}return bn>=Math.max(8,Math.round(activeCount()*0.3))?best:null;}
function relParts(a,b){
  const d=dip(a,b),p=[];
  {const M=memOf(d).filter(m=>Math.abs(m.v)>=1).sort((x,y)=>Math.abs(y.v)-Math.abs(x.v)).slice(0,5);let rest=d.rel;for(const m of M){p.push([m.k,m.v]);rest-=m.v;}if(Math.abs(rest)>=1)p.push([M.length?'Sonstiges':'Vergangenes',rest]);}
  if(d.st==='war')p.push(['Krieg',-25]);if(d.st==='ally')p.push(['Bündnis',20]);if(d.trade)p.push(['Handel',10]);
  if(d.st!=='ally'&&sharesBorder(a,b))p.push(['Gemeinsame Grenze',-5]);
  const ce=rivals(a).filter(x=>x!==b&&atWar(a,x)&&atWar(b,x)).length;if(ce)p.push(['Gemeinsamer Feind',12*ce]);
  const ct=inContact(a,b);
  if(ct&&dominant()===b)p.push([b===S.player?'Fürchtet deine Macht':'Fürchtet ihre Macht',-15]);
  if(ct){const pk=PERKS[S.fac[b]&&S.fac[b].people];if(pk&&pk.dipl)p.push(['Bundesgenossen',pk.dipl]);}
  if(d.vas)p.push(['Lehnstreue',10]);
  {const C=S.coal;if(C&&C.m){const ia=C.m.includes(a),ib=C.m.includes(b);if(ia&&ib)p.push(['Koalitionspartner',15]);else if((ia&&b===C.t)||(ib&&a===C.t))p.push(['Koalition',-20]);}if(S.gar&&garOf(a,b))p.push(['Schutzmacht',10]);}
  if(d.nap>S.turn)p.push(['Nichtangriffspakt',10]);
  if(isGB(a,b))p.push(['Glaubensbund',6]);
  if(d.emb>0)p.push(['Gesandtschaft am Hof',4]);
  if(ct){const ra=facRel(a),rb=facRel(b);const g=relGap(ra,rb);if(g)p.push(g);if(persecutes(b,a))p.push(['Verfolgt Glaubensbrüder',-6]);if(ra===rb&&ra&&HEADS[ra]&&HEADS[ra].eps.includes(ep())&&headSeat(ra)===b)p.push(['Schutzherr des Glaubens',6]);}
  {const nf=typeof nemF==='function'?nemF():null;if(nf&&((a===S.player&&b===nf)||(b===S.player&&a===nf)))p.push(['Erzfeind',-45]);}
  {const dp=minSum(b,'dipl');if(dp)p.push(['Diplomat',dp]);}
  return p;
}
function relation(a,b){return clamp(Math.round(relParts(a,b).reduce((s,x)=>s+x[1],0)),-100,100);}
function stName(st){return st==='war'?'Krieg':st==='ally'?'Bündnis':'Frieden';}
function lordOf(f){for(const x of rivals(f)){const d=dip(f,x);if(d.vas===f)return x;}return null;}
function vassalsOf(f){return rivals(f).filter(x=>dip(f,x).vas===x);}
// Kriegsgründe: wer ohne Grund angreift, verliert Ansehen und Ordnung
function cbOf(f,x){if(!S||f===x||x==='frei'||x==='horde'||f==='horde')return[];const out=[],F=S.fac[f],t=S.turn;
  const ag=S.cbAgg&&S.cbAgg[f+'<'+x];if(ag&&t-ag.t<25)out.push({k:'angriff',n:ag.v?'Vertragsbruch':'Vergeltung',d:ag.v?`${FACTIONS[x].name} hat einen Vertrag mit dir gebrochen.`:`${FACTIONS[x].name} hat dich oder einen Verbündeten angegriffen.`});
  const lost=provsOf(x).filter(pi=>{const P=S.prov[pi];return P.flipFrom===f&&P.flip!=null&&t-P.flip<30;});if(lost.length)out.push({k:'anspruch',n:'Rückeroberung',d:`${lost.map(pi=>PROV_DEF[pi].name).slice(0,3).join(', ')} gehörte bis vor kurzem dir.`});
  const fc=facCul(f),kin=fc?provsOf(x).filter(pi=>S.prov[pi].cul===fc&&[...ADJ[pi]].some(q=>S.prov[q].owner===f)):[];if(kin.length)out.push({k:'volk',n:'Landsleute',d:`In ${kin.map(pi=>PROV_DEF[pi].name).slice(0,2).join(', ')} leben Menschen deiner Kultur unter fremder Herrschaft.`});
  const fr=facRel(f),holy=fr?provsOf(x).filter(pi=>isAct(pi)&&holyFor(PROV_DEF[pi].id,fr)&&!holyFor(PROV_DEF[pi].id,facRel(x))):[];if(holy.length)out.push({k:'glaube',n:'Heilige Stätte',d:`${HOLY_SITES[PROV_DEF[holy[0]].id].n} ist heilig für deinen Glauben und in fremder Hand.`});
  if(F.cbFab&&F.cbFab[x]>t)out.push({k:'fab',n:'Begründete Ansprüche',d:`Alte Verträge geben dir recht (noch ${F.cbFab[x]-t} Runden).`});
  if(F.cbSpi&&F.cbSpi[x]>t)out.push({k:'spion',n:'Ertappter Spion',d:`Ein gefasster Spion nannte seinen Auftraggeber: ${FACTIONS[x].name} (noch ${F.cbSpi[x]-t} Runden).`});
  try{if(nemF()===x&&f===S.player)out.push({k:'erz',n:'Erzfeind',d:'Gegen den Erzfeind braucht es keinen weiteren Grund.'});}catch(e){}
  if(rivals(f).some(y=>y!==x&&isAlly(f,y)&&atWar(y,x)&&dip(y,x).warT<20))out.push({k:'bund',n:'Bündnispflicht',d:'Ein Verbündeter steht mit diesem Reich im Krieg.'});
  if(F.claims&&F.claims[x]>t)out.push({k:'erbe',n:'Erbanspruch',d:`Dein Haus war mit dem erloschenen Herrscherhaus von ${FACTIONS[x].name} verschwägert (noch ${F.claims[x]-t} Runden).`});
  if(F.ult&&F.ult[x]>t)out.push({k:'ult',n:'Abgelehnte Forderung',d:`${FACTIONS[x].name} hat eine Forderung von dir zurückgewiesen (noch ${F.ult[x]-t} Runden).`});
  if(banned(x)&&kirOn(f))out.push({k:'bann',n:'Kirchenbann',d:`${FACTIONS[x].name} steht unter dem Bann des Papstes.`});
  if(S.crusade&&S.crusade.mem&&S.crusade.mem[f]&&S.crusade.foe===x)out.push({k:'kreuz',n:'Kreuzzug',d:'Der Papst hat zum Kreuzzug gegen dieses Reich gerufen.'});
  if(F.hw&&F.hw.x===x&&F.hw.until>t)out.push({k:'heilig',n:hwName(facRel(f)),d:`Du hast ${hwDat(facRel(f))} gegen dieses Reich aufgerufen (noch ${F.hw.until-t} Runden).`});
  if(hbanned(x)&&headOn(f)&&facRel(f)===facRel(x))out.push({k:'hbann',n:HEADS[facRel(x)].ban,d:`${FACTIONS[x].name} steht unter ${HEADS[facRel(x)].banD}.`});
  return out;}
const NOCB_TURNS=10;
function noCbPenalty(a,b){const F=S.fac[a];F.badWar=S.turn+NOCB_TURNS;for(const x of rivals(a))if(x!==b)relAdd(a,x,-12,'Krieg ohne Grund');trustAdd(a,-8,'Krieg ohne Grund');
  if(a===S.player)addLog(`Krieg ohne Grund gegen ${FACTIONS[b].name}: Alle Reiche trauen dir weniger (−12), und dein Volk murrt (Ordnung −1 für ${NOCB_TURNS} Runden).`,true,'bad');}
// v213 Wikinger: In den ersten Runden erklärt keine KI dem Spieler neu den Krieg (Szenario-Regel shield)
function scenShield(){try{const Z=S&&S.scen;if(!Z||Z.over)return false;const r=SCEN[Z.id].rules;return!!(r&&r.shield&&S.turn<Z.t0+r.shield);}catch(e){return false;}}
/* Kriegsziele (28.12.): Jede Seite führt den Krieg um etwas. d.zg = {Reich: {k,pi,t,ok}}; k: ort (ein bestimmter Ort), tribut (überlegen sein und zahlen lassen), macht (das Reich brechen), abwehr (sich behaupten).
   Ist das Ziel erreicht, ist dieses Reich zum Frieden bereit, und ein besiegter Computergegner bietet dem Spieler Frieden an. Sonst rechnet aiEval wie bisher. */
let KZ_AN=true,KZW=null;
function kzOrte(a,b){if(eroAn()){const L=eroZielOrte(a,b);if(L.length)return L;}return provsOf(b).filter(i=>[...ADJ[i]].some(n=>S.prov[n].owner===a)).sort((x,y)=>(PROV_DEF[y].tax||0)*(1+lvlOf(y)*.1)-(PROV_DEF[x].tax||0)*(1+lvlOf(x)*.1));}
function kzSetzen(a,b,chain){const d=dip(a,b);if(!KZ_AN||S.scen||a==='horde'||b==='horde'){d.zg=null;return;}const w=KZW&&KZW.a===a&&KZW.b===b?KZW:null;KZW=null;const O=kzOrte(a,b),cb=cbOf(a,b).length>0;
  const z=w?{k:w.k,pi:w.pi}:chain?{k:'abwehr'}:O.length?{k:'ort',pi:O[0]}:{k:'tribut'};z.t=S.turn;d.zg={[a]:z,[b]:{k:'abwehr',t:S.turn}};}
function kzOk(f,e){const d=S.dip[dkey(f,e)],z=d&&d.zg&&d.zg[f];if(!z||d.st!=='war')return false;if(z.ok)return true;const st=warScore(f,e),won=(d.won&&d.won[f])||0;
  const ok=z.k==='ort'?S.prov[z.pi]&&S.prov[z.pi].owner===f:z.k==='tribut'?d.warT>=3&&st>=30:z.k==='macht'?won>=2&&st>=25||st>=60:d.warT>=8&&st>=15;if(ok)z.ok=S.turn;return!!ok;}
function kzName(z){return!z?'':z.k==='ort'?`${eroAn()&&eroHaupt(PROV_DEF[z.pi].reg)===z.pi?REG[PROV_DEF[z.pi].reg].name:PROV_DEF[z.pi].name} nehmen`:z.k==='tribut'?'Tribut erzwingen':z.k==='macht'?'Ihre Macht brechen':'Den Angriff abwehren';}
function kzHtml(p,f){const d=dip(p,f),A=d.zg&&d.zg[p],B=d.zg&&d.zg[f];if(d.st!=='war'||!A)return'';return`<p class="vkz"><b>Dein Ziel:</b> ${esc(kzName(A))}${kzOk(p,f)?', <i>erreicht</i>':''}<br><b>Ihr Ziel:</b> ${esc(kzName(B))}${kzOk(f,p)?', <i>erreicht</i>':''}</p>`;}
function kzWahl(p,f){const O=kzOrte(p,f).slice(0,2),L=O.map(i=>eroAn()&&eroHaupt(PROV_DEF[i].reg)===i?{k:'ort',pi:i,n:`${REG[PROV_DEF[i].reg].name} nehmen`,d:`Fällt ${eroStadt(i)} an dich, bieten sie Frieden an und treten die Provinz ab.`}:{k:'ort',pi:i,n:`${PROV_DEF[i].name} nehmen`,d:'Fällt der Ort an dich, bieten sie Frieden an.'});L.push({k:'tribut',n:'Tribut erzwingen',d:'Siege im Feld genügen. Danach bieten sie Gold und Frieden.'},{k:'macht',n:'Ihre Macht brechen',d:'Zwei Orte und klare Überlegenheit. Danach zahlen sie viel.'});return L.slice(0,3);}
function kzRunde(){if(!KZ_AN||S.mp||S.scen)return;const p=S.player;for(const f of rivals(p)){if(!atWar(p,f)||f==='horde')continue;const d=dip(p,f),z=d.zg&&d.zg[p];if(!z)continue;const war=z.ok;if(!kzOk(p,f)||war)continue;
    addLog(`Kriegsziel erreicht: ${kzName(z)}. ${NF(f)} ist bereit, über Frieden zu reden.`,true,'good');if(isHumanP(f)||typeof rmKeinFriede==='function'&&rmKeinFriede(f)||S.props.some(q=>q.from===f&&q.to===p&&q.type==='peace'))continue;
    d.prop=S.turn;const g=S.fac[f].gold||0,k=EPOCH_COST[ep()];S.props.push({from:f,to:p,type:'peace',gold:Math.round(Math.min(g*(z.k==='macht'?.5:z.k==='tribut'?.4:.12),(z.k==='macht'?420:z.k==='tribut'?300:90)*k)),kz:1,prv:eroAngebot(p,f)});}}
function declareWar(a,b,chain){
  if(b===S.player&&a!==S.player&&scenShield())return;
  const d=dip(a,b);if(d.st==='war')return;if(b===S.player&&!S.mp&&a!=='horde')try{if(grollOf(a)>=GROLL_ON)(S.grollW=S.grollW||{})[a]=S.turn;}catch(e){}
  const wasAlly=d.st==='ally';
  const brokeNap=d.nap>S.turn,hadCb=chain||cbOf(a,b).length>0;
  d.st='war';d.trade=false;d.trib=null;d.warT=0;d.truce=0;d.acc=0;d.ws={};try{kzSetzen(a,b,chain);}catch(e){console.warn('Kriegsziel',e);}relAdd(a,b,wasAlly?-60:-30,wasAlly||brokeNap?'Vertragsbruch':hadCb?'Kriegserklärung':'Kriegserklärung ohne Grund');if(wasAlly||brokeNap){trustAdd(a,-20,wasAlly?'Bündnisbruch':'Paktbruch');wgAdd(b,a,'bruch');}
  S.cbAgg=S.cbAgg||{};S.cbAgg[b+'<'+a]={t:S.turn,v:wasAlly||brokeNap};for(const c of rivals(b))if(c!==a&&isAlly(c,b))S.cbAgg[c+'<'+a]={t:S.turn,v:false};
  if(!hadCb&&a!=='horde')noCbPenalty(a,b);
  // v284: Nur wer davon betroffen ist, nimmt es übel. Früher sank mit jedem Krieg die Beziehung zu allen Reichen der Welt, auch bei Bündnispflicht
  for(const x of rivals(a))if(x!==b){if(wasAlly)relAdd(a,x,inContact(a,x)?-20:-6,'Bündnisbruch');else if(!chain&&!atWar(x,b)&&(sharesBorder(a,x)||sharesBorder(b,x)||isAlly(x,b)))relAdd(a,x,hadCb?-4:-8,'Kriegslust');}
  const pl=a===S.player||b===S.player;
  addLog(`${FACTIONS[a].name} erklärt ${FACTIONS[b].name} den Krieg${wasAlly?' und bricht das Bündnis':''}.`,pl,b===S.player?'bad':'info');if(a===S.player||b===S.player)try{chronAdd('war',a===S.player?`Kriegserklärung an ${FACTIONS[b].name}`:`${FACTIONS[a].name} erklärt dem Reich den Krieg`);}catch(e){}
  if(!chain)for(const v of vassalsOf(a))if(v!==b&&!atWar(v,b))declareWar(v,b,true);
  if(!chain&&isHumanP(a))for(const c of rivals(a))if(c!==b&&!isHumanP(c)&&isAlly(c,a)&&!atWar(c,b)&&!isAlly(c,b)){if(relation(c,a)>=wesRuf(c)&&metBy(a,c)){declareWar(c,b,true);wgAdd(a,c,'hilfe');if(a===S.player)addLog(`${FACTIONS[c].name} folgt deinem Ruf zu den Waffen gegen ${FACTIONS[b].name}.`,true,'good');}else if(a===S.player)addLog(`${FACTIONS[c].name} hält sich aus deinem Krieg gegen ${FACTIONS[b].name} heraus (Beziehung unter ${fmtNum(Math.round(wesRuf(c)))}).`,true,'info');}
  const metX=(h,x)=>!isHumanP(h)||metBy(h,x);
  if(!chain)for(const c of rivals(b))if(c!==a&&isAlly(c,b)&&!isAlly(c,a)&&!atWar(c,a)&&metX(a,c)&&metX(c,a)){
    declareWar(c,a,true);relAdd(b,c,4,'Hilfe im Krieg');wgAdd(b,c,'hilfe');trustAdd(c,2,'Bündnispflicht erfüllt');
    if(c===S.player)addLog(`Bündnispflicht: Du stehst ${FACTIONS[b].name} gegen ${FACTIONS[a].name} bei.`,true,'info');
  }
  if(d.gb)endGB(a,b,'Krieg zwischen den Partnern');
  if(!chain){try{coalDef(a,b);garDef(a,b);}catch(e){console.warn('Koalition',e);}gbOnWar(a,b);}
}
function makePeace(a,b,t){if(a==='horde'||b==='horde')return;try{eroFriede(a,b);}catch(e){console.warn('Besetztes Land',e);}
  const d=dip(a,b);d.st='peace';d.warT=0;d.truce=10;relAdd(a,b,10,'Friedensschluss');d.won=null;d.ws=null;d.zg=null;sepMark(a,b);
  if(t&&t.gold){S.fac[t.gold.from].gold-=t.gold.amt;S.fac[t.gold.to].gold+=t.gold.amt;}
  if(t&&t.trib)d.trib={from:t.trib.from,to:t.trib.to,amt:t.trib.amt,t:10};
  addLog(`Frieden zwischen ${FACTIONS[a].name} und ${FACTIONS[b].name}.`,a===S.player||b===S.player,'good');if(a===S.player||b===S.player)try{chronAdd('peace',`Frieden mit ${FACTIONS[a===S.player?b:a].name}`);}catch(e){}
}
// Bündnistreue: Wer Frieden schließt, während Verbündete gegen denselben Gegner weiterkämpfen, schließt einen Separatfrieden.
// Geprüft wird erst in der nächsten Diplomatierunde, damit gemeinsame Friedensschlüsse (Kongress) nicht bestraft werden.
function sepMark(a,b){S.sepQ=S.sepQ||[];for(const[x,y]of[[a,b],[b,a]]){if(x==='horde'||!S.fac[x])continue;for(const c of rivals(x))if(c!==y&&isAlly(x,c)&&atWar(c,y))S.sepQ.push({x,y,c,t:S.turn});}}
function sepRound(){const Q=S.sepQ;if(!Q||!Q.length)return;S.sepQ=[];const hit=new Set();
  for(const q of Q){if(!alive(q.x)||!alive(q.c)||!alive(q.y)||!isAlly(q.x,q.c)||!atWar(q.c,q.y)||atWar(q.x,q.y))continue;relAdd(q.x,q.c,-15,'Separatfrieden');
    if(q.x===S.player||q.c===S.player)addLog(`${NF(q.x)} schließt Frieden mit ${NF(q.y)}, obwohl ${NF(q.c)} weiterkämpft. Separatfrieden: Beziehung −15.`,true,q.x===S.player?'bad':'info');
    if(!hit.has(q.x)){hit.add(q.x);trustAdd(q.x,-6,'Separatfrieden');}}}
/* ===================== KOALITIONEN, GARANTIEN, FRIEDENSKONGRESSE ===================== */
// Bedrohung eines Reichs: Größe, Eroberungen der letzten 30 Runden, Grausamkeit. Ab COAL_ON bildet sich eine Koalition der Nachbarn,
// sie löst sich auf, wenn die Bedrohung drei Prüfungen lang unter COAL_OFF liegt oder spätestens nach COAL_MAX Runden.
const COAL_ON=28,COAL_OFF=22,COAL_MAX=40,NF=f=>FACTIONS[f]?FACTIONS[f].name:f;
function dstat(){return S.dstat||(S.dstat={coalF:0,coalE:0,coalW:0,cong:0,congP:0,gar:0,garW:0});}
function recentConq(f){let n=0;for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.owner===f&&P.flip!=null&&P.flipFrom&&P.flipFrom!==f&&S.turn-P.flip<30)n+=P.flipFrom==='frei'?0.5:1;}return n;}
function threatOf(f){if(!S||!alive(f)||f==='horde')return{v:0,p:[]};const n=provsOf(f).length,A=Math.max(1,activeCount()),cq=recentConq(f),cr=S.fac[f].cruel||0;
  const p=[['Größe des Reichs',Math.round(n/A*110)],['Eroberungen der letzten 30 Runden',Math.round(cq*2.5)],['Grausamkeit',Math.round(Math.min(10,cr*2))]];if(!S.scen){const rv=Math.round(clamp((regShare(f)-0.3)*40,0,14));if(rv)p.push(['Übermacht in der Gegend',rv]);}return{v:p.reduce((s,x)=>s+x[1],0),p};}
function coalOn(t){return S.scen?40:t!=null&&t!==S.player&&kiE('koal')||COAL_ON;}   // t: Computerreich als Ziel (050b)
function coalCand(t){return rivals(t).filter(c=>c!=='horde'&&alive(c)&&provsOf(c).length>=1&&inContact(c,t)&&!isAlly(c,t)&&lordOf(c)!==t&&dip(c,t).vas!==c&&!(dip(c,t).nap>S.turn)&&relation(c,t)<10&&(sharesBorder(c,t)||facDist(c,t)<=2));}
function coalEnd(why){const C=S.coal;if(!C)return;const pl=C.t===S.player||C.m.includes(S.player);addLog(`Die Koalition gegen ${NF(C.t)} löst sich auf. ${why}`,pl,C.t===S.player?'good':'info');S.coal=null;S.coalCd=S.turn+12;dstat().coalE++;}
function coalWar(){const C=S.coal;if(!C||C.war)return;C.war=true;C.warT=S.turn;const L=[];for(const c of C.m){if(isHumanP(c)||atWar(c,C.t)||dip(c,C.t).nap>S.turn||dip(c,C.t).truce>0)continue;declareWar(c,C.t,true);L.push(NF(c));}
  dstat().coalW++;if(L.length)addLog(`Die Koalition zieht in den Krieg: ${L.join(', ')} gegen ${NF(C.t)}.`,C.t===S.player||C.m.includes(S.player),C.t===S.player?'bad':'info');}
function coalDef(a,b){const C=S.coal;if(!C)return;
  if(a===C.t&&C.m.includes(b)){const L=[];for(const c of C.m){if(c===b||isHumanP(c)||atWar(c,a)||dip(c,a).nap>S.turn)continue;declareWar(c,a,true);L.push(NF(c));}if(L.length)addLog(`Die Koalition hält zusammen: ${L.join(', ')} ${L.length>1?'stehen':'steht'} ${NF(b)} gegen ${NF(a)} bei.`,a===S.player||C.m.includes(S.player),a===S.player?'bad':'info');C.war=true;C.warT=S.turn;}
  else if(b===C.t&&C.m.includes(a)&&!C.war&&!(b===S.player&&(((C.rest||0)>S.turn)||pk1Cap()||pk1Busy('coal'))))coalWar();}
function coalitionRound(){dstat();S.gar=S.gar||[];try{garRound();}catch(e){console.warn('Garantie',e);}try{congressAI();}catch(e){console.warn('Kongress',e);}
  const C=S.coal;
  if(C){if(!alive(C.t)){coalEnd(`${NF(C.t)} ist untergegangen.`);return;}
    C.m=C.m.filter(c=>alive(c)&&!isAlly(c,C.t)&&lordOf(c)!==C.t);
    const T=threatOf(C.t).v;C.th=T;C.low=T<(C.t!==S.player&&kiE('koal')?kiE('koal')-6:COAL_OFF)&&!(C.kr>S.turn)?(C.low||0)+1:0;/* kr: Kapitel der Krise, hält den Bund bis dahin */
    if(C.low>=3)return coalEnd(`Die Macht von ${NF(C.t)} wirkt nicht mehr bedrohlich.`);
    if(S.turn-C.t0>=COAL_MAX)return coalEnd('Nach langen Jahren gehen die Partner wieder eigene Wege.');
    if(!C.m.length)return coalEnd('Kein Mitglied ist mehr übrig.');
    if(S.turn%3===0)for(const c of coalCand(C.t).sort((a,b)=>grollOf(b)-grollOf(a)))if(!C.m.includes(c)&&C.m.length<(S.scen?5:6)&&!isHumanP(c)&&(relation(c,C.t)<0||(C.t===S.player&&grollOf(c)>=GROLL_ON))){C.m.push(c);if(C.t===S.player||C.m.includes(S.player))addLog(`${NF(c)} tritt der Koalition gegen ${NF(C.t)} bei.`,true,C.t===S.player?'bad':'info');}
    if(C.war&&C.m.every(c=>!atWar(c,C.t))&&S.turn-(C.warT||0)>=15)C.war=false;
    const coalWait=C.t===S.player&&((C.rest||0)>S.turn||pk1Cap()||pk1Busy('coal'));
    if(!C.war&&C.warAt!=null&&S.turn>=C.warAt){if(coalWait)C.warAt=S.turn+1;else{C.warAt=null;coalWar();}}
    else if(!C.war&&C.warAt==null&&!((C.rest||0)>S.turn)&&S.turn-C.t0>=4&&S.turn%2===0){const pw=C.m.reduce((s,c)=>s+facPower(c),0),busy=rivals(C.t).some(x=>x!=='horde'&&!C.m.includes(x)&&atWar(C.t,x)),need=S.scen?0.8:busy?0.45:0.6;
      if(pw>=facPower(C.t)*need||Math.random()<(S.scen?0.1:0.15)){if(C.t===S.player&&!S.mp&&!S.scen){const n=Math.max(2,warWarnDelay());C.warAt=S.turn+n;addLog(`⚠ Die Koalition gegen dich rüstet zum Krieg: ${C.m.map(NF).join(', ')} ${C.m.length>1?'marschieren':'marschiert'} in ${n} Runden los. Gold für einzelne Mitglieder, ein Kongress oder ein starkes Heer an der Grenze helfen.`,true,'bad');}else coalWar();}}
    return;}
  if(S.turn%3!==0||(S.coalCd||0)>S.turn)return;
  let best=null,bv=0;for(const f of PLAYABLE){if(!alive(f)||f==='horde'||provsOf(f).length<8)continue;if(f===S.player&&S.turn<dif().grace+6)continue;const v=threatOf(f).v;if(v>bv){bv=v;best=f;}}
  if(!best||bv<coalOn(best))return;
  const cs=coalCand(best).filter(c=>!isHumanP(c)&&(relation(c,best)<0||(best===S.player&&grollOf(c)>=GROLL_ON))).sort((a,b)=>(grollOf(b)-grollOf(a))*(best===S.player?1:0)||relation(a,best)-relation(b,best)).slice(0,S.scen?4:5);if(cs.length<2)return;
  S.coal={t:best,m:cs,t0:S.turn,th:bv,war:false,low:0};dstat().coalF++;
  for(const c of cs)for(const c2 of cs)if(c<c2&&!atWar(c,c2))relAdd(c,c2,(10),'Gemeinsamer Bund');
  const me=S.player;addLog(`Koalition gegen ${NF(best)}: ${cs.map(NF).join(', ')} schließen sich gegen das übermächtige Reich zusammen.`,best===me||knows(best),best===me?'bad':'info');
  if(!S.mp&&alive(me)){S.dipQ=S.dipQ||[];if(best===me)S.dipQ.push({k:'form'});else if(coalCand(best).includes(me)&&knows(best))S.dipQ.push({k:'invite'});}}
function coalBuyCost(f){return Math.round(80*G()*(1+provsOf(f).length/6));}
function openCoalition(){const C=S.coal;if(!C){toast('Zurzeit gibt es keine Koalition.');return;}const me=S.player,T=threatOf(C.t),left=Math.max(0,COAL_MAX-(S.turn-C.t0));
  const mine=C.t===me;
  showModal(`<div class="ptitle"><span class="crest" style="${cst(C.t)}"></span><div><h2>Koalition gegen ${esc(NF(C.t))}</h2><p>seit ${S.turn-C.t0} Runden · ${C.war?'im Krieg':'noch kein gemeinsamer Krieg'} · spätestens in ${left} Runden vorbei</p></div></div>
  <h3 class="dsub">Mitglieder</h3><div class="list">${C.m.map(c=>`<button class="btn block" data-coalf="${c}"><span class="crest" style="${cst(c)};width:18px;height:22px;display:inline-block;vertical-align:middle;margin-right:6px"></span>${esc(NF(c))}${c===me?' (du)':''}<small class="dpv">${provsOf(c).length} Orte · Beziehung zu ${esc(NF(C.t))} ${fmtNum(relation(c,C.t))}${atWar(c,C.t)?' · im Krieg':''}</small></button>`).join('')}</div>
  <h3 class="dsub">Warum</h3><p class="note">Bedrohung <b>${T.v}</b> (Bildung ab ${coalOn(C.t)}, Auflösung unter ${COAL_OFF}): ${T.p.filter(x=>x[1]).map(x=>`${esc(x[0])} ${x[1]}`).join(', ')||'–'}.</p>
  ${mine?`<h3 class="dsub">Was hilft</h3><p class="note">Die Koalition löst sich auf, wenn deine Bedrohung bei drei Prüfungen (alle drei Runden) unter ${COAL_OFF} liegt, oder spätestens in ${left} Runden.<br>· Eroberungen zählen 30 Runden lang. Eine Pause im Wachstum senkt die Bedrohung von selbst.<br>· Einzelne Mitglieder kannst du in der Diplomatie mit Gold herauslösen (danach 10 Runden Nichtangriffspakt).<br>· Greifst du ein Mitglied an, stehen ihm alle anderen bei. Ein Friedenskongress kann den Krieg mit mehreren auf einmal beenden.</p>`:C.m.includes(me)?`<p class="note">Du gehörst zur Koalition. Greift ${esc(NF(C.t))} dich an, stehen dir die anderen Mitglieder bei.</p><button class="btn block danger" id="coalLeave">Die Koalition verlassen · Beziehung zu den Mitgliedern −10</button>`:''}`,[{label:'Schließen',cls:'primary'}]);
  document.querySelectorAll('[data-coalf]').forEach(b=>b.onclick=()=>{if(b.dataset.coalf!==me)openDiplomacy(b.dataset.coalf);});
  const lv=$('#coalLeave');if(lv)lv.onclick=()=>{C.m=C.m.filter(c=>c!==me);for(const c of C.m)relAdd(me,c,-(10),'Koalition verlassen');addLog(`Du verlässt die Koalition gegen ${NF(C.t)}.`,true,'info');closeModal();refresh();};}
// Garantien: ein größeres Reich schützt ein kleines (höchstens drei Provinzen). Wer das kleine angreift, hat den Schutzherrn zum Feind.
function garOf(a,b){return(S.gar||[]).find(g=>g.until>S.turn&&((g.by===a&&g.of===b)||(g.by===b&&g.of===a)))||null;}
function garBy(by,of){return(S.gar||[]).find(g=>g.until>S.turn&&g.by===by&&g.of===of)||null;}
function garDeter(f,e){let v=0;for(const g of S.gar||[]){if(g.of!==e||g.by===f||g.until<=S.turn||!alive(g.by)||atWar(g.by,f)||isAlly(g.by,f))continue;v+=facPower(g.by)/Math.max(1,warPower(f))*0.8;}return Math.min(2,v);}
function garRound(){const me=S.player;S.gar=(S.gar||[]).filter(g=>{const ok=g.until>S.turn&&alive(g.by)&&alive(g.of)&&!atWar(g.by,g.of)&&provsOf(g.of).length<=5;
    if(!ok&&(g.by===me||g.of===me)&&alive(g.by)&&alive(g.of))addLog(`Die Garantie von ${NF(g.by)} für ${NF(g.of)} ist erloschen.`,true,'info');return ok;});
  if(S.turn%5!==0)return;
  for(const s of PLAYABLE){if(!alive(s)||s==='horde'||isHuman(s))continue;const n=provsOf(s).length;if(n<1||n>3||lordOf(s)||S.gar.some(g=>g.of===s))continue;if(Math.random()>0.3)continue;
    const gs=PLAYABLE.filter(g=>g!==s&&alive(g)&&g!=='horde'&&!isHumanP(g)&&provsOf(g).length>=5&&!atWar(g,s)&&relation(g,s)>=10&&!(S.coal&&S.coal.t===g)&&S.gar.filter(x=>x.by===g).length<2&&facDist(g,s)<=3).sort((a,b)=>facPower(b)-facPower(a));
    if(!gs.length)continue;const g=gs[0];S.gar.push({by:g,of:s,until:S.turn+30});relAdd(g,s,(5),'Garantie');dstat().gar++;
    addLog(`${NF(g)} garantiert die Unabhängigkeit von ${NF(s)}.`,s===me||(knows(s)&&knows(g)&&sharesBorder(me,s)),'info');}}
function garDef(a,b){if(!S.gar||a==='horde')return;for(const g of S.gar.slice()){if(g.of!==b||g.by===a||g.until<=S.turn||!alive(g.by)||atWar(g.by,a)||isAlly(g.by,a))continue;
    if(g.by===S.player&&!S.mp){(S.dipQ=S.dipQ||[]).push({k:'gar',a,b});continue;}if(isHumanP(g.by))continue;
    declareWar(g.by,a,true);dstat().garW++;relAdd(g.by,b,6,'Garantie erfüllt');wgAdd(b,g.by,'hilfe');trustAdd(g.by,4,'');addLog(`${NF(g.by)} steht zu seiner Garantie und erklärt ${NF(a)} den Krieg.`,a===S.player||b===S.player||g.by===S.player,a===S.player?'bad':'info');}}
// Friedenskongresse: nach langen Kriegen mit mehreren Beteiligten. Auf dem Kongress sind alle eher zum Frieden bereit (+1,5 in der Bewertung).
function congressAI(){if(S.turn%5!==0)return;const seen=new Set();for(const k in S.dip){const d=S.dip[k];if(d.st!=='war'||d.warT<18)continue;const[a,b]=k.split('|');if(seen.has(a)||seen.has(b)||isHumanP(a)||isHumanP(b)||a==='horde'||b==='horde'||!alive(a)||!alive(b))continue;
    if(Math.random()>0.3)continue;if(aiEval(a,b,'peace',{cong:1}).ok&&aiEval(b,a,'peace',{cong:1}).ok){makePeace(a,b);d.nap=S.turn+15;seen.add(a);seen.add(b);dstat().cong++;
      if(knows(a)&&knows(b))addLog(`Friedenskongress: ${NF(a)} und ${NF(b)} beenden ihren langen Krieg.`,false,'info');}}}
function congressCheck(p){if(S.mp||!alive(p))return null;if((S.congT??-99)+20>S.turn||S.turn%3!==0)return null;
  const foes=rivals(p).filter(x=>x!=='horde'&&alive(x)&&atWar(p,x)&&knows(x)&&dip(p,x).warT>=4);if(!foes.length)return null;
  const mx=Math.max(...foes.map(x=>dip(p,x).warT)),allies=rivals(p).filter(x=>isAlly(p,x)&&foes.some(e=>atWar(x,e)));
  if(!((1+foes.length+allies.length>=3&&mx>=10)||mx>=20))return null;if(Math.random()>0.4)return null;
  const inv=new Set([p,...foes,...allies]);const host=PLAYABLE.filter(h=>alive(h)&&h!=='horde'&&!inv.has(h)&&knows(h)&&![...inv].some(x=>atWar(h,x))&&relation(h,p)>=-20).sort((a,b)=>facPower(b)-facPower(a))[0]||null;
  S.congT=S.turn;dstat().congP++;const g={};for(const x of foes)g[x]=Math.round(60*G()*(1+provsOf(x).length/8));return{host,foes,allies,mx,g};}
function congOpt(c,k,x){if(k==='cede'&&eroAn()){const A=eroAbtretbar(S.player,x)[0];return A?{prv:[A.reg]}:{};}if(k==='cede'){const pi=cedeCands(S.player,x)[0];return pi!=null?{cede:pi}:{};}if(k==='gold')return{gold:c.g[x]};return{};}
function congPrev(c,k){const p=S.player;return c.foes.filter(x=>alive(x)&&atWar(p,x)).map(x=>{const o=congOpt(c,k,x);let ok=false;try{ok=aiEval(x,p,'peace',Object.assign({cong:1},o)).ok;}catch(e){}
  return`${ok?'✓':'✗'} ${NF(x)}${o.prv?` (${REG[o.prv[0]].name})`:o.cede!=null?` (${PROV_DEF[o.cede].name})`:o.gold?` (${o.gold} Gold)`:''}`;}).join(' · ');}
function congDo(c,k){const p=S.player,ok=[],no=[];
  for(const x of c.foes){if(!alive(x)||!atWar(p,x))continue;const o=congOpt(c,k,x);const r=aiEval(x,p,'peace',Object.assign({cong:1},o));
    if(r.ok){makePeace(p,x,o.gold?{gold:{from:p,to:x,amt:Math.min(o.gold,Math.max(0,S.fac[p].gold))}}:null);if(o.prv)eroAbtreten(x,p,o.prv);else if(o.cede!=null&&S.prov[o.cede].owner===x)transferProv(x,p,o.cede);dip(p,x).nap=S.turn+15;ok.push(NF(x));}else no.push(NF(x));}
  for(const a of c.allies)for(const x of c.foes)if(alive(a)&&alive(x)&&atWar(a,x)&&!isHumanP(a)&&aiEval(a,x,'peace',{cong:1}).ok&&aiEval(x,a,'peace',{cong:1}).ok){makePeace(a,x);dip(a,x).nap=S.turn+15;}
  if(ok.length&&c.host)relAdd(p,c.host,(8),'Kongress');try{refreshOwnership();}catch(e){}
  return ok.length?`Frieden mit ${ok.join(', ')} (15 Runden Nichtangriffspakt).${no.length?` Weiter Krieg mit ${no.join(', ')}.`:''}`:`Niemand nimmt an. Der Krieg geht weiter.`;}
// Ereignisse für den Spieler: Koalition gebildet, Einladung, Garantiefall, Friedenskongress
function dipEvents(p){const q=[];if(S.mp||!alive(p))return q;const Q=(S.dipQ||[]).splice(0),C=S.coal;
  for(const x of Q){
    if(x.k==='form'&&C&&C.t===p){const T=threatOf(p);q.push({E:{id:'koal_form',img:'ev_thronwarnung',eb:'Koalition',title:()=>`Koalition gegen ${NF(p)}`,
      text:()=>`${C.m.map(NF).join(', ')} fürchten deine Macht und schließen sich zusammen. Bedrohung ${T.v}: ${T.p.filter(y=>y[1]).map(y=>y[0]+' '+y[1]).join(', ')}. Greifst du ein Mitglied an, stehen ihm alle anderen bei. Die Koalition löst sich auf, wenn deine Bedrohung länger unter ${COAL_OFF} liegt, spätestens nach ${COAL_MAX} Runden. Die Übersicht findest du oben in der Hinweisleiste.`,
      opts:[{label:'Verstanden',desc:()=>'Einzelne Mitglieder lassen sich in der Diplomatie mit Gold herauslösen.',fx:()=>{}}]},ctx:{}});}
    else if(x.k==='invite'&&C&&C.t!==p&&!C.m.includes(p)&&alive(C.t)&&!q.some(y=>y.E.id==='koal_inv')){q.push({E:{id:'koal_inv',img:'ev_heerfolge',eb:'Koalition',title:()=>`Einladung in die Koalition gegen ${NF(C.t)}`,
      text:()=>`${C.m.map(NF).join(', ')} bitten dich, ihrem Bund gegen ${NF(C.t)} beizutreten. Mitglieder stehen einander bei, wenn ${(a=>a?a.nom:NF(C.t))(artN(NF(C.t)))} eines von ihnen ${MZ_N.has(NF(C.t))?'angreifen':'angreift'}.`,
      opts:[{label:'Beitreten',desc:()=>`Beziehung zu den Mitgliedern +5 sofort und +15 solange der Bund hält, zu ${NF(C.t)} −10 sofort und −20 solange der Bund hält.`,fx:()=>{if(S.coal!==C)return;C.m.push(p);for(const c of C.m)if(c!==p)relAdd(p,c,(5),'Koalition beigetreten');relAdd(p,C.t,-(10),'Koalition beigetreten');addLog(`Du trittst der Koalition gegen ${NF(C.t)} bei.`,true,'info');}},
            {label:'Ablehnen',desc:()=>'Beziehung zu den Mitgliedern −5.',fx:()=>{for(const c of C.m)relAdd(p,c,-(5),'Koalition abgelehnt');}}]},ctx:{}});}
    else if(x.k==='erofrei')eroEreignis(x,p,q);
    else if(x.k==='gar'&&alive(x.a)&&alive(x.b)&&garBy(p,x.b)&&atWar(x.a,x.b)&&!atWar(p,x.a)){q.push({E:{id:'gar_call',img:'ev_heerfolge',eb:'Garantie',title:()=>`${NF(x.a)} greift ${NF(x.b)} an`,
      text:()=>`Du hast die Unabhängigkeit von ${NF(x.b)} garantiert. Jetzt erwartet alle Welt, dass du zu deinem Wort stehst.`,
      opts:[{label:'Zu den Waffen',desc:()=>`Krieg gegen ${NF(x.a)} (Bündnispflicht, kein Rufverlust).`,fx:()=>{declareWar(p,x.a,true);relAdd(p,x.b,10,'Garantie erfüllt');trustAdd(p,5,'Garantie erfüllt');}},
            {label:'Die Garantie brechen',desc:()=>`Beziehung zu ${NF(x.b)} −30, zu allen anderen −6.`,fx:()=>{S.gar=S.gar.filter(g=>!(g.by===p&&g.of===x.b));relAdd(p,x.b,-30,'Garantie gebrochen');for(const y of rivals(p))if(y!==x.b)relAdd(p,y,-6,'Garantie gebrochen');addLog(`Du brichst deine Garantie für ${NF(x.b)}.`,true,'bad');trustAdd(p,-15,'Garantie gebrochen');}}]},ctx:{}});}}
  const c=congressCheck(p);if(c){const tot=c.foes.reduce((s,x)=>s+c.g[x],0);
    q.push({E:{id:'kongress',img:'hist_religionsfrieden',eb:'Friedenskongress',title:()=>`Friedenskongress${c.host?` auf Einladung von ${NF(c.host)}`:''}`,
      text:()=>`Nach ${c.mx} Runden Krieg ${c.host?`lädt ${NF(c.host)}`:'laden die Gesandten der Völker'} alle Kriegsparteien an einen Tisch: ${c.foes.map(NF).join(', ')}${c.allies.length?` und deine Verbündeten ${c.allies.map(NF).join(', ')}`:''}. Auf dem Kongress sind alle eher zu Zugeständnissen bereit. Jede Partei entscheidet für sich; wer annimmt, schließt Frieden und 15 Runden Nichtangriffspakt.`,
      opts:[{label:'Frieden auf dem bisherigen Stand',desc:()=>congPrev(c,'quo'),fx:()=>congDo(c,'quo')},
            ...(c.foes.some(x=>eroAn()?eroAbtretbar(p,x).length:cedeCands(p,x).length)?[{label:'Gebiete fordern',desc:()=>congPrev(c,'cede'),fx:()=>congDo(c,'cede')}]:[]),
            {label:'Frieden mit Gold erkaufen',cost:()=>tot,desc:()=>congPrev(c,'gold'),fx:()=>{S.fac[p].gold+=tot;return congDo(c,'gold');}},
            {label:'Den Kongress verlassen',desc:()=>`Der Krieg geht weiter.${c.host?` Beziehung zu ${NF(c.host)} −10.`:''}`,fx:()=>{if(c.host)relAdd(p,c.host,-(10),'Kongress verlassen');}}]},ctx:{}});}
  return q;}
// Diplomatie-Fenster: Koalition und Garantie im Verhältnis zu einem Reich
function dipCoalHtml(f,btn){const p=S.player,C=S.coal,d=dip(p,f),N=esc(NF(f));let h='';
  if(C){if(C.t===p&&C.m.includes(f)){const c=coalBuyCost(f);h+=`<p class="note badc" style="margin:8px 0 4px"><b>Mitglied der Koalition gegen dich.</b> <a href="#" data-coalopen>Übersicht</a></p>`+(d.st==='war'?`<p class="note">Zum Herauslösen musst du zuerst Frieden schließen.</p>`:btn('coalbuy',`Aus der Koalition herauslösen · ${c} Gold · danach 10 Runden Nichtangriffspakt`,'',d.tried.coalbuy===S.turn||S.fac[p].gold<c));}
    else if(C.m.includes(p)&&f===C.t)h+=`<p class="note" style="margin:8px 0 4px">Du gehörst zur Koalition gegen ${N}. <a href="#" data-coalopen>Übersicht</a></p>`;
    else if(C.m.includes(p)&&C.m.includes(f))h+=`<p class="note" style="margin:8px 0 4px">Koalitionspartner gegen ${esc(NF(C.t))}. <a href="#" data-coalopen>Übersicht</a></p>`;
    else if(C.t===f)h+=`<p class="note" style="margin:8px 0 4px">Gegen ${N} besteht eine Koalition: ${C.m.map(x=>esc(NF(x))).join(', ')}. <a href="#" data-coalopen>Übersicht</a></p>`;}
  const mine=garBy(p,f),theirs=garBy(f,p),others=(S.gar||[]).filter(g=>g.of===f&&g.by!==p&&g.until>S.turn&&alive(g.by));
  if(theirs)h+=`<p class="note okc" style="margin:8px 0 4px">${N} garantiert deine Unabhängigkeit noch ${theirs.until-S.turn} Runden.</p>`;
  if(others.length)h+=`<p class="note" style="margin:8px 0 4px">🛡 Unter dem Schutz von ${others.map(g=>esc(NF(g.by))).join(', ')}: Wer ${N} angreift, hat ${others.length>1?'diese Reiche':esc(NF(others[0].by))} zum Feind.</p>`;
  if(mine)h+=`<p class="note" style="margin:8px 0 4px">Du garantierst die Unabhängigkeit von ${N} noch ${mine.until-S.turn} Runden. Wird ${N} angegriffen, erwartet man, dass du beistehst.</p>`+btn('ungar','Garantie aufheben · Beziehung −25, zu allen anderen −5','danger');
  else if(!isHuman(f)&&d.st!=='war'&&!d.vas&&provsOf(f).length<=3&&provsOf(p).length>=3)h+=btn('gar',`Unabhängigkeit garantieren · 30 Runden · Beziehung +15${(S.gar||[]).filter(g=>g.by===p).length>=3?' (höchstens 3)':''}`,'',d.tried.gar===S.turn||(S.gar||[]).filter(g=>g.by===p).length>=3);
  return h;}
function dipCoalAct(f,act){const p=S.player,d=dip(p,f),N=NF(f),C=S.coal;d.tried[act]=S.turn;S.gar=S.gar||[];
  if(act==='coalbuy'){if(!C||C.t!==p||!C.m.includes(f))return{ok:false,t:'Das ist nicht mehr nötig.'};const c=coalBuyCost(f);if(S.fac[p].gold<c)return{ok:false,t:'Zu wenig Gold.'};
    if(relation(f,p)<-50){d.rel-=2;return{ok:false,t:`${N} lehnt ab. Die Feindschaft ist zu groß (Beziehung unter −50).`};}
    S.fac[p].gold-=c;C.m=C.m.filter(x=>x!==f);d.rel+=10;d.nap=S.turn+10;addLog(`${N} verlässt gegen ${c} Gold die Koalition gegen dich.`,true,'good');AUDIO.sfx('tech');return{ok:true,t:`${N} verlässt die Koalition.`};}
  if(act==='gar'){if(relation(f,p)<-10){d.rel-=2;return{ok:false,t:`${N} misstraut dir (Beziehung unter −10).`};}if(trustOf(p)<25)return{ok:false,t:`${N} glaubt deinem Wort nicht (Ruf ${Math.round(trustOf(p))}, nötig 25).`};S.gar.push({by:p,of:f,until:S.turn+30});relAdd(p,f,15,'Garantie');addLog(`Du garantierst die Unabhängigkeit von ${N} für 30 Runden.`,true,'good');AUDIO.sfx('tech');return{ok:true,t:`${N} steht nun unter deinem Schutz.`};}
  if(act==='ungar'){S.gar=S.gar.filter(g=>!(g.by===p&&g.of===f));relAdd(p,f,-25,'Garantie aufgehoben');for(const y of rivals(p))if(y!==f)relAdd(p,y,-(5),'Garantie aufgehoben');addLog(`Du hebst deine Garantie für ${N} auf.`,true,'bad');return{ok:true,t:'Garantie aufgehoben.'};}
  return null;}
function makeAlliance(a,b){if(a==='horde'||b==='horde')return;const d=dip(a,b);d.st='ally';if(d.gb)d.gb=0;relAdd(a,b,15,'Bündnisschluss');addLog(`${FACTIONS[a].name} und ${FACTIONS[b].name} schließen ein Bündnis.`,a===S.player||b===S.player,'good');if(a===S.player||b===S.player)try{chronAdd('ally',`Bündnis mit ${FACTIONS[a===S.player?b:a].name}`);}catch(e){}}
