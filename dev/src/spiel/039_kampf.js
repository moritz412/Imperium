/* ===================== KAMPF (automatisch berechnet) ===================== */
function applyLoss(a,frac){frac*=1+genFx(a,'loss');
  for(const u of a.units){const mx=unitStat(a.f,u.r,u.v).men;u.men=Math.max(0,Math.round(u.men*(1-clamp(frac*rnd(0.8,1.2),0,1))));if(u.men<mx*0.18)u.men=0;}
  a.units=a.units.filter(u=>u.men>0);
  try{if(!a.units.length&&S.scen&&a.id===S.scen.hero&&!S.scen.heroFell){S.scen.heroFell=true;try{chronAdd('hero',`${a.gen&&a.gen.n?a.gen.n:'Der Held'} fällt in der Schlacht`);}catch(e){}}}catch(e){}
}
function removeEmpty(){S.armies=S.armies.filter(a=>a.units.length>0);}
function reinforcements(f,ti,skip,foe){if(!f||f==='frei')return[];const out=[];for(const n of ADJ[ti])if(!isSeaLink(n,ti))for(const x of S.armies){if(x.p!==n||x===skip||!x.units.length||x.hnPass)continue;const own=x.f===f&&S.prov[n].owner===f,ally=x.f!==f&&foe&&x.f!==foe&&isAlly(x.f,f)&&atWar(x.f,foe)&&(S.prov[n].owner===x.f||S.prov[n].owner===f);if(own||ally)out.push(x);}return out.sort((p,q)=>armyPower(q)-armyPower(p)).slice(0,3);}
// Berechnete Schlacht: gemischte Heere +3 % je weiterer Waffengattung (höchstens +9 %); Reiterei +25 % ihres Anteils gegen Heere fast ohne Speere
const MIX_STEP=0.03,MIX_MAX=0.09,CAV_VS=0.25;
function unitsMen(us,r){return us.reduce((t,u)=>t+(r==null||u.r===r?u.men:0),0);}
function matchMul(own,foe){const tot=unitsMen(own);if(!tot)return 1;const kinds=['spear','sword','missile','cav','art'].filter(r=>unitsMen(own,r)>=tot*0.08).length;
  const mix=Math.min(MIX_MAX,MIX_STEP*Math.max(0,kinds-1));const ft=unitsMen(foe);const cav=ft&&unitsMen(foe,'spear')<ft*0.1?CAV_VS*unitsMen(own,'cav')/tot:0;return 1+mix+cav;}
function startAttackCtx(a,ti){
  const P=S.prov[ti],defArmies=armiesAt(ti).filter(x=>!x.hnPass&&(x.f===P.owner||isAlly(x.f,P.owner)&&atWar(x.f,a.f))),attRe=reinforcements(a.f,ti,a,P.owner),defRe=P.owner==='frei'?[]:reinforcements(P.owner,ti,null,a.f);
  const reA=attRe.reduce((s,x)=>s+armyPower(x),0)*0.6,reD=defRe.reduce((s,x)=>s+armyPower(x),0)*0.6;
  const gp=P.gar*EPOCH_STR[ep()]*(hasTech(a.f,'siege')?0.75:1)*siegeMul(ti)*genFx(a,'siege');
  const rvx=riverDef(a,ti);
  const aU=a.units.concat(...attRe.map(x=>x.units)),dU=[].concat(...defArmies.map(x=>x.units),...defRe.map(x=>x.units));
  const dArm=defArmies.reduce((s,x)=>s+armyPower(x),0)+reD,dTot=Math.max(1,provDefense(ti,a.f)-gp+reD),dSh=clamp(dArm/dTot,0,1);
  const mA=dU.length?matchMul(aU,dU):1+Math.min(MIX_MAX,MIX_STEP*Math.max(0,['spear','sword','missile','cav','art'].filter(r=>unitsMen(aU,r)>=unitsMen(aU)*0.08).length-1)),mD=dU.length?1+(matchMul(dU,aU)-1)*dSh:1;
  const EF=(()=>{try{return eleFx(a,ti,aU,dU);}catch(e){return{att:1,def:1,n:0};}})();
  return{a,ti,defArmies,attRe,defRe,res:{river:rvx,eleN:EF.n,att:(armyPower(a)+reA)*kirAtt(a,ti)*mA*EF.att,def:(provDefense(ti,a.f)-gp+reD)*(rvx?1.2:1)*mD*EF.def,mA,mD,reA:attRe.length,reD:defRe.length,attF:a.f,defF:P.owner,prov:ti,from:a.p===ti?(a.sFrom!=null?a.sFrom:null):a.p,captured:false,win:false,
    attMen0:armyMen(a),defMen0:defArmies.reduce((s,x)=>s+armyMen(x),0)+P.gar*12,attLost:0,defLost:0}};
}
function concludeAttack(ctx,win){faithReset();const _po=S.prov[ctx.ti].owner;
  const{a,ti,defArmies,res}=ctx,P=S.prov[ti];
  try{const _cn=PROV_DEF[ti].city||PROV_DEF[ti].name;if(win&&a.f===S.player&&defArmies.some(d=>d.units.length))chronAdd('win',`Sieg über ${FACTIONS[P.owner].name} bei ${_cn}`);else if(!win&&P.owner===S.player)chronAdd('win',`${_cn} hält dem Angriff von ${FACTIONS[a.f].name} stand`);}catch(e){}
  try{if(win){stat(a.f,'win');if(a.units.filter(u=>u.r==='cav').length>=3)stat(a.f,'cavwin');}else if(P.owner!=='frei')stat(P.owner,'defwin');}catch(e){}try{if(win)scenFame(a.f,6);}catch(e){}try{if(win){natChange(a.f,4);if(P.owner!=='frei')natChange(P.owner,-4);}else{natChange(a.f,-4);if(P.owner!=='frei')natChange(P.owner,3);}}catch(e){}
  a.units=a.units.filter(u=>u.men>0);defArmies.forEach(d=>d.units=d.units.filter(u=>u.men>0));[...(ctx.attRe||[]),...(ctx.defRe||[])].forEach(d=>{d.units=d.units.filter(u=>u.men>0);gainXP(d,20);});
  res.win=win;const rz=!!(win&&a.rz&&a.units.length&&P.owner!=='frei'&&P.owner!==a.f&&!raidPact(a.f,P.owner));// v199 Raubzug: kein Besetzen, kein Belagern
  if(win)for(const d of defArmies)if(d.units.length){let back=[...ADJ[ti]].find(n=>S.prov[n].owner===d.f);const hz=S.scen&&d.id===S.scen.hero;/* v238: das Heer des Helden flieht notfalls in eine Nachbarprovinz ohne Feindheer; sonst fällt der Held (vorher: Heer still gelöscht, der Held tauchte in Hispanien wieder auf) */if(back==null&&hz)back=[...ADJ[ti]].find(n=>!isSeaLink(ti,n)&&isAct(n)&&!armiesAt(n).some(x=>x.f!==d.f&&x.units.length&&atWar(d.f,x.f)));if(back!=null){d.p=back;d.mp=0;}else{if(hz)S.scen.heroFell=true;d.units=[];}}
  const remDef=defArmies.reduce((s,d)=>s+armyMen(d),0)+(win?0:P.gar*12);
  res.defLost=Math.max(0,Math.round(res.defMen0-remDef));
  if(win&&a.units.length&&HOLY.has(PROV_DEF[ti].id)&&P.owner==='frei'){for(const x of PLAYABLE)if(x!==a.f&&alive(x)&&facRel(x)===P.rel){relAdd(a.f,x,-(15),'Heilige Stätte erobert');}if(a.f===S.player)addLog(`Die Eroberung der heiligen Stätte ${PROV_DEF[ti].city} empört alle Reiche dieses Glaubens.`,true,'bad');}
  if(win&&a.units.length&&!rz&&!stormOk(a.f,ti,a)){res.siegeNeed=minSiege(ti);
    if(!(S.sieges&&S.sieges[ti])&&(a.p===ti||ADJ[a.p].has(ti)||a._land)){if(a.st==='belagern'&&a.sieg!==ti)liftSiege(a);S.sieges=S.sieges||{};S.sieges[ti]={f:a.f,aid:a.id,t:0};a.st='belagern';a.sieg=ti;siegeCamp(a,ti);res.siegeStarted=true;hnSiegeBegin(a,ti);}
    const sgM=S.sgMeld||(S.sgMeld={}),sgA=sgM[ti]&&sgM[ti][0]===a.f&&S.turn-sgM[ti][1]<8;if(!sgA)sgM[ti]=[a.f,S.turn];
    if(!sgA&&(a.f===S.player||P.owner===S.player))addLog(`${PROV_DEF[ti].city||PROV_DEF[ti].name}: Die Verteidiger sind geschlagen, doch die Stadt hält stand. ${res.siegeStarted?'Die Belagerung beginnt.':''} Sturm erst nach ${minSiege(ti)} Runden Belagerung.`,true,a.f===S.player?'info':'bad');}
  if(rz){try{rzLand(a,ti,res);}catch(e){console.warn('Raubzug',e);}}
  if(win&&a.units.length&&!rz&&stormOk(a.f,ti,a)){try{const _cn=PROV_DEF[ti].city||PROV_DEF[ti].name;if(a.f===S.player)chronAdd('conq',`${_cn} erobert${P.owner!=='frei'?' (von '+FACTIONS[P.owner].name+')':''}`);else if(P.owner===S.player)chronAdd('lost',`${_cn} an ${FACTIONS[a.f].name} verloren`);}catch(e){}if(P.owner!=='frei'){stat(a.f,'conq');a.hold=S.turn+1;const dw=dip(a.f,P.owner);dw.won=dw.won||{};dw.won[a.f]=(dw.won[a.f]||0)+1;}if(P.owner==='frei')try{leagueStrike(a.f,ti);}catch(e){}P.prot=null;const _pv=P.owner,_eX=eroPlan(ti,a.f),_wc=holdConq(a.f)&&isCapP(ti);provNews(P.owner,'lost',ti,a.f);P.tier=Math.max(0,(P.tier||0)-1);P.tierP=0;shCut(P,0.6,0.4);P[OWN()]=a.f;try{epochKit(ti);}catch(e){}P.gar=Math.max(2,Math.round(garMax(ti)*0.3));P.build=null;P.pop=Math.max(0.6,P.pop*0.85);P.unrest=hasTech(a.f,'citizenship')?2:4;P.uw='Eroberung';P.rebel=0;if(holdConq(a.f)){P.gar=Math.max(2,Math.round(garMax(ti)*0.6));P.unrest=Math.min(P.unrest,2);holdCapFall(a.f,_pv,_wc,ti);}a.p=ti;res.captured=true;try{eroFall(_eX);}catch(e){console.warn('Mitfallen',e);}try{conquestDecide(a,ti);}catch(e){console.warn('Eroberung',e);}const G=S.fac[a.f];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);}
  a.mp=0;if(!(a.st==='belagern'&&a.sieg===ti&&S.prov[ti].owner!==a.f)){clearStance(a);a.st=null;}res.attLost=Math.max(0,res.attMen0-armyMen(a));
  {const dif=clamp(res.def/Math.max(1,res.att),0.3,1.6),dif2=clamp(res.att/Math.max(1,res.def),0.3,1.6);gainXP(a,win?50+60*dif:25);defArmies.forEach(d=>gainXP(d,win?25:50+60*dif2));genXP(a,win?60+80*dif:30);defArmies.forEach(d=>genXP(d,win?30:60+80*dif2));genDeed(a,win?'w':'l');if(win)try{retinueOnWin(a);}catch(e){}if(win&&res.captured)genDeed(a,'c');defArmies.forEach(d=>genDeed(d,win?'l':'d'));try{res.ti=ti;armyWarHook(a,_po,defArmies,win,res);}catch(e){console.warn('Kriegsstand',e);}
   for(const x of[a,...defArmies]){const lost=(x===a)!==win;if(!ctx.eschGen&&lost&&x.units.length&&Math.random()<0.12){const old=genOf(x).n;x.gen=newGeneral(x.f);if(x.f===S.player)addLog(`${old} ist in der Schlacht gefallen. ${x.gen.n} übernimmt ${x.name}.`,true,'bad');}}}
  try{hnTally([a,...(ctx.attRe||[])],[...defArmies,...(ctx.defRe||[])],win,_po);}catch(e){}
  removeEmpty();checkElimination();try{nemStat(res);}catch(e){}try{pk1Battle(res);}catch(e){}
  return res;
}
function resolveAttack(a,ti){
  const ctx=startAttackCtx(a,ti),P=S.prov[ti];
  const lm=(()=>{try{const d=ctx.defArmies.find(x=>x.f===S.player&&(x.plan==='lauer'||x.plan==='umfassung'));return d?hnLauerMul(d,ti,false,a):1;}catch(e){return 1;}})();
  const zm=(()=>{try{return hnZama(a,ti,ctx);}catch(e){console.warn('Zama',e);return null;}})();// Sonderschlacht Zama (H4): Masinissa, Gassen, Panik
  const ar=ctx.res.att*(a._land&&!(a.rz&&raidKind(a.f)==='see')?0.8:1)*planMul(a,ti)*(zm?zm.att:1)*rnd(0.85,1.15),dr=ctx.res.def*rnd(0.85,1.15)*1.08*lm*(zm?zm.def:1);
  const win=ar>dr,r=win?dr/ar:ar/dr,winLoss=0.08+0.32*r,loseLoss=0.5+0.35*(1-r);
  if(win){applyLoss(a,winLoss);ctx.defArmies.forEach(d=>applyLoss(d,loseLoss));ctx.attRe.forEach(d=>applyLoss(d,winLoss*0.5));ctx.defRe.forEach(d=>applyLoss(d,loseLoss*0.5));}
  else{applyLoss(a,loseLoss);ctx.defArmies.forEach(d=>applyLoss(d,winLoss));P.gar=Math.max(1,Math.round(P.gar*(1-winLoss)));ctx.attRe.forEach(d=>applyLoss(d,loseLoss*0.5));ctx.defRe.forEach(d=>applyLoss(d,winLoss*0.5));}
  let pan=[];if(!zm)try{pan=elePanic(a,ctx.defArmies);}catch(e){console.warn('Elefanten-Panik',e);}
  const cMul=(()=>{try{return hnCannaeMul(a,ti);}catch(e){return 1;}})();// vor der Schlussrechnung: danach sind die Verlierer abgezogen
  const rs=concludeAttack(ctx,win);
  try{const pl=planMul(a,ti);if(a.plan==='lauer'&&pl!==1)rs.lauer=`Hinterhalt ${pl>1?'+':'−'}${Math.round(Math.abs(pl-1)*100)} %`;else if(a.plan==='umfassung'&&cMul>1)rs.lauer='Umfassung +25 %';else if(lm!==1)rs.lauer=`${ctx.defArmies.some(x=>x.f===S.player&&x.plan==='umfassung')?'Umfassung':'Hinterhalt'} +${Math.round((lm-1)*100)} %`;}catch(e){}
  if(zm&&zm.txt){rs.eleTxt=zm.txt;if(a.f===S.player||P.owner===S.player)addLog(zm.txt,true,'warn');}
  if(pan.length){rs.eleTxt=`Elefanten-Panik: Die Tiere von ${pan.map(x=>x.name).join(' und ')} brechen aus und reißen Lücken ins eigene Heer.`;if(a.f===S.player||P.owner===S.player)addLog(rs.eleTxt,true,'warn');}
  return rs;
}
function battleLog(res){
  try{revBattle(res);}catch(e){}
  try{regNachSchlacht(res);}catch(e){console.warn('Regiment',e);}
  try{const c=CAP[res.prov],o=res.from!=null?CAP[res.from]:null;if(c){let x=c.x,z=c.z;if(o){const dx=o.x-c.x,dz=o.z-c.z,L=Math.hypot(dx,dz)||1;x+=dx/L*0.32;z+=dz/L*0.32;}else{x+=0.25;z+=0.2;}S.marks=(S.marks||[]).filter(m=>S.turn-m.t<=4).slice(-30);S.marks.push({pi:res.prov,t:S.turn,x,z});feldMerken(res,x,z);}}catch(e){console.warn('Schlachtfeld',e);}
  const A=FACTIONS[res.attF].name,D=FACTIONS[res.defF].name,pn=PROV_DEF[res.prov].name;
  const p=res.attF===S.player||res.defF===S.player;
  let k='info';
  if(p)k=(res.attF===S.player)===(res.win)?'good':'bad';
  if(res.win&&res.siegeNeed)addLog(`${A} schlägt die Verteidiger von ${pn}. Die Stadt hält noch, ${res.siegeStarted?'die Belagerung beginnt':'die Belagerung läuft'}.`,p,k);
  else if(res.raided)addLog(`${A} schlägt die Verteidiger von ${pn} und zieht plündernd weiter.`,p,k);
  else if(res.win)addLog(`${A} erobert ${pn} von ${D}.`,p,k);
  else addLog(`${D} wehrt den Angriff von ${A} auf ${pn} ab.`,p,k);
}
function checkElimination(){
  for(const f of PLAYABLE){const F=S.fac[f];if(!F.alive)continue;if(provsOf(f).length===0){F.alive=false;S.armies=S.armies.filter(a=>a.f!==f);if(S.fleets)S.fleets=S.fleets.filter(x=>x.f!==f);addLog(`${FACTIONS[f].name} ist untergegangen.`,true,f===S.player?'bad':'good');if(f===S.player&&!S.mp)S.over=true;}}
}
function oddsText(ratio){
  if(ratio>1.5)return['Sehr günstig','var(--good)'];
  if(ratio>1.15)return['Günstig','var(--good)'];
  if(ratio>0.9)return['Ausgeglichen','var(--bronze-hi)'];
  if(ratio>0.65)return['Riskant','var(--danger)'];
  if(ratio>0.33)return['Ungünstig','var(--danger)'];
  if(ratio>0.18)return['Sehr ungünstig','var(--danger)'];
  return['Aussichtslos','var(--danger)'];
}



/* ===================== EREIGNISSE, GROSSBAUTEN, SIEG, TUTORIAL ===================== */
const DIFF=[{name:'Leicht',ai:0.75,grace:16,need:1.6,war:-0.4,army:0.7,pl:1.15},{name:'Normal',ai:1,grace:10,need:1.4,war:0,army:1,pl:1},{name:'Schwer',ai:1.3,grace:5,need:1.2,war:0.3,army:1.12,pl:1}];
const dif=()=>DIFF[S&&S.diff!=null?S.diff:1];
let startDiff=1;try{const d=localStorage.getItem('imperium.diff');if(d!=null)startDiff=+d;}catch(e){}
const VIC_CULT=2000;const vicGold=()=>[12000,25000,40000,60000,90000][ep()];
const G=()=>EPOCH_COST[ep()];
// ---------- Politik: Hofparteien (nur menschliche Spieler) ----------
const POL={adel:{n:'Adel',ico:'🛡',good:{gar:0.15,atk:0.05},bad:{gar:-0.1},gd:'Garnisonen +15 %, Angriff +5 %',bd:'Garnisonen −10 %, Verschwörungen drohen',likes:'Siege, Eroberungen, besetzte Ämter, niedrige Steuern',hates:'Gebietsverluste, lange Friedenszeiten'},
  klerus:{n:'Klerus',ico:'🕯',good:{rp:0.08},bad:{},go:1,bo:-1,gd:'Ordnung +1, Forschung +8 %',bd:'Ordnung −1, Hetzpredigten drohen',likes:'Tempel und Klöster, heilige Stätten, Frieden',hates:'Kriege ohne Grund, fremder Glaube im Reich'},
  buerger:{n:'Bürger',ico:'⚖',good:{tax:0.08},bad:{tax:-0.08},gd:'Steuern +8 %',bd:'Steuern −8 %, Steuerstreik droht',likes:'Handelsabkommen, Märkte, niedrige Steuern',hates:'hohe Steuern, viele Kriege'}};
const PKEYS=Object.keys(POL);
function polOf(f){const F=S.fac[f];if(!F.pol)F.pol={adel:55,klerus:55,buerger:55,cd:{},d:{}};return F.pol;}
function polOn(f){return!!(S&&S.fac[f]&&isHumanP(f)&&!S.mp);}
function polState(v){return v>=70?'good':v<=30?'bad':'mid';}
function polSum(f,k){if(!polOn(f))return 0;const P=polOf(f);let s=0;for(const p of PKEYS){const st=polState(P[p]);const T=st==='good'?POL[p].good:st==='bad'?POL[p].bad:null;if(T&&T[k])s+=T[k];}return s;}
function polOrder(f){if(!polOn(f))return 0;const P=polOf(f),st=polState(P.klerus);return st==='good'?POL.klerus.go:st==='bad'?POL.klerus.bo:0;}
function polRound(f){if(!polOn(f))return;const P=polOf(f),F=S.fac[f],own=provsOf(f),n=Math.max(1,own.length),wars=rivals(f).filter(x=>atWar(f,x)&&x!=='horde').length;
  const gains=(F.gains||[]).filter(t=>S.turn-t<=3).length,lost=own.length<(P.lastN||own.length)?(P.lastN-own.length):0;P.lastN=own.length;
  const hofN=Object.keys(hofOf(f)).filter(k=>hofOf(f)[k]).length,tr=F.taxRate||'normal';
  const rel=facRel(f),foreign=own.filter(pi=>S.prov[pi].rel&&S.prov[pi].rel!==rel).length;
  const temples=own.reduce((t,pi)=>t+(S.prov[pi].b.temple||0)+(S.prov[pi].b.kloster||0),0),markets=own.reduce((t,pi)=>t+(S.prov[pi].b.market||0),0);
  const D={adel:[],klerus:[],buerger:[]};const add=(p,v,why)=>{if(Math.abs(v)<0.05)return;D[p].push([why,Math.round(v*10)/10]);};
  add('adel',wars?0.4:-0.3,wars?'Krieg bringt Ruhm':'Langer Frieden langweilt');if(gains)add('adel',1.5*gains,'Eroberungen');if(lost)add('adel',-3*lost,'Gebietsverluste');add('adel',0.1*hofN,'Besetzte Ämter');if(tr==='low')add('adel',0.4,'Niedrige Steuern');if(tr==='high')add('adel',-0.4,'Hohe Steuern');
  add('klerus',Math.min(1.2,temples/n*0.8)-0.4,'Tempel und Klöster');{const nf=own.filter(pi=>fiefOn(pi)).length;if(nf)add('adel',Math.min(1.2,0.3*nf),'Lehen');if(kirOn(f)){if(banned(f))add('klerus',-2,'Kirchenbann');else if(F.tithe)add('klerus',0.5,'Zehnt an Rom');}}if(holyCount(f))add('klerus',0.4*holyCount(f),'Heilige Stätten');if(F.badWar>S.turn)add('klerus',-1.2,'Krieg ohne Grund');if(foreign)add('klerus',-Math.min(1,foreign/n*2),'Fremder Glaube im Reich');if(!wars)add('klerus',0.2,'Frieden');
  add('buerger',Math.min(1.4,tradeCount(f)*0.35)-0.3,'Handel');add('buerger',Math.min(0.8,markets/n*0.5),'Märkte');if(tr==='high')add('buerger',-1.2,'Hohe Steuern');if(tr==='low')add('buerger',0.6,'Niedrige Steuern');if(wars>1)add('buerger',-0.3*(wars-1),'Viele Kriege');
  for(const p of PKEYS){let v=D[p].reduce((t,x)=>t+x[1],0);v+=(50-P[p])*0.02;P[p]=clamp(Math.round((P[p]+v)*10)/10,0,100);P.d[p]=D[p];}
  // Intrigen: unzufriedene Parteien werden aktiv
  if(!P.ev||S.turn-P.ev>=6){const bad=PKEYS.filter(p=>P[p]<=25).sort((a,b)=>P[a]-P[b]);if(bad.length&&Math.random()<0.18*(f===S.player?epF('stand'):1)){P.ev=S.turn;S.polQ=bad[0];}}}
function polGift(f,p){const P=polOf(f),c=polGiftCost();if(S.fac[f].gold<c||(P.cd[p]||0)>S.turn)return false;S.fac[f].gold-=c;P[p]=Math.min(100,P[p]+12);P.cd[p]=S.turn+4;return true;}
function polGiftCost(){return Math.round(60*G());}
const POL_CONC={adel:{n:'Landgüter verleihen',d:'Steuern −5 % für 10 Runden, Adel +20',fx:f=>addMod(f,'tax',-0.05,10,'Landgüter für den Adel')},
  klerus:{n:'Kirchenzehnt erlassen',d:'Steuern −4 % für 10 Runden, Klerus +20',fx:f=>addMod(f,'tax',-0.04,10,'Kirchenzehnt erlassen')},
  buerger:{n:'Stadtrechte gewähren',d:'Ordnung −0,5 für 10 Runden, Bürger +20',fx:f=>addMod(f,'order',-0.5,10,'Stadtrechte')}};
function polConcede(f,p){const P=polOf(f);if((P.cd[p]||0)>S.turn)return false;POL_CONC[p].fx(f);P[p]=Math.min(100,P[p]+20);P.cd[p]=S.turn+8;return true;}
const POL_EV={
  adel:{id:'verschwoerung',title:()=>'Verschwörung des Adels',text:()=>'Unzufriedene Fürsten treffen sich heimlich. Man munkelt von einem anderen Herrscher und von Burgen, die ihre Tore nicht mehr öffnen.',opts:[
    {label:'Die Fürsten kaufen',cost:()=>Math.round(140*G()),desc:()=>'Adel +18',fx:f=>{polOf(f).adel+=18;}},
    {label:'Hart durchgreifen',desc:()=>'Die Verschwörung endet. Adel −8, Ordnung −1 für 5 Runden',fx:f=>{polOf(f).adel=Math.max(0,polOf(f).adel-8);addMod(f,'order',-1,5,'Säuberung');}},
    {label:'Abwarten',desc:()=>'Ein Grenzort kann sich erheben',fx:f=>{const L=provsOf(f).filter(pi=>!PROV_DEF[pi].cap&&[...ADJ[pi]].some(q=>S.prov[q].owner!==f));if(L.length&&Math.random()<0.6){const pi=rnd1(L);S.prov[pi].unrest=Math.min(8,(S.prov[pi].unrest||0)+4);S.prov[pi].uw='Aufruhr';S.prov[pi].rebel=Math.max(S.prov[pi].rebel||0,1);return`${PROV_DEF[pi].name} erhebt sich!`;}return'Diesmal bleibt es ruhig.';}}]},
  klerus:{id:'predigt',title:()=>'Hetzpredigten',text:()=>'Von den Kanzeln wird gegen den Herrscher gepredigt. Die Gläubigen hören zu.',opts:[
    {label:'Großzügig spenden',cost:()=>Math.round(110*G()),desc:()=>'Klerus +18',fx:f=>{polOf(f).klerus+=18;}},
    {label:'Prediger verbannen',desc:()=>'Klerus −6, Ordnung −1 für 4 Runden',fx:f=>{polOf(f).klerus=Math.max(0,polOf(f).klerus-6);addMod(f,'order',-1,4,'Verbannte Prediger');}},
    {label:'Schweigen',desc:()=>'Ordnung −1,5 für 6 Runden',fx:f=>addMod(f,'order',-1.5,6,'Hetzpredigten')}]},
  buerger:{id:'steuerstreik',title:()=>'Steuerstreik',text:()=>'Zünfte und Kaufleute verweigern die Abgaben, bis der Hof ihnen entgegenkommt.',opts:[
    {label:'Nachgeben',desc:()=>'Steuern −10 % für 6 Runden, Bürger +18',fx:f=>{addMod(f,'tax',-0.1,6,'Zugeständnis an die Bürger');polOf(f).buerger+=18;}},
    {label:'Rädelsführer verhaften',desc:()=>'Bürger −8, Ordnung −1 für 4 Runden',fx:f=>{polOf(f).buerger=Math.max(0,polOf(f).buerger-8);addMod(f,'order',-1,4,'Verhaftungen');}},
    {label:'Aussitzen',desc:()=>'Steuern −20 % für 5 Runden',fx:f=>addMod(f,'tax',-0.2,5,'Steuerstreik')}]}};
function polHtml(f){const P=polOf(f),c=polGiftCost();let h=`<p class="note">Drei Parteien ringen um Einfluss. Sind sie zufrieden (ab 70), stärken sie dein Reich. Sinkt ihre Zufriedenheit unter 30, schaden sie dir, und unter 25 werden sie aktiv. Die Werte ändern sich jede Runde durch dein Handeln.</p>`;
  for(const p of PKEYS){const Q=POL[p],v=P[p],st=polState(v),cd=(P.cd[p]||0)>S.turn,D=P.d[p]||[];
    h+=`<div class="polrow ${st}"><div class="polh"><span class="pico">${Q.ico}</span><b>${Q.n}</b><span class="pbar"><i style="width:${v}%"></i></span><b class="num">${Math.round(v)}</b></div>
    <small>${st==='good'?`<span class="okc">Zufrieden: ${Q.gd}</span>`:st==='bad'?`<span class="badc">Unzufrieden: ${Q.bd}</span>`:'Abwartend: keine Wirkung'} · Mag: ${Q.likes}. Hasst: ${Q.hates}.</small>
    ${D.length?`<small class="muted">Letzte Runde: ${D.map(([w,x])=>`${esc(w)} ${fmtNum(x)}`).join(' · ')}</small>`:''}
    <div class="row"><button class="btn" data-polgift="${p}"${cd||S.fac[f].gold<c?' disabled':''}>Geschenk · ${c} Gold (+12)</button><button class="btn" data-polconc="${p}"${cd?' disabled':''}>${POL_CONC[p].n}<small>${POL_CONC[p].d}</small></button></div>${cd?`<small class="muted">Wieder möglich in ${P.cd[p]-S.turn} Runden.</small>`:''}</div>`;}
  return h;}
const rnd1=a=>a[Math.floor(Math.random()*a.length)];
function addMod(f,k,v,t,label){S.mods.push({f,k,v,t,label});}
function capMoveCost(){return Math.round(400*EPOCH_COST[ep()]);}
function canMoveCap(f,pi){const P=S.prov[pi],F=S.fac[f];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(capitalOf(f)===pi)return{ok:false,why:'Ist schon Hauptstadt'};
  if(lvlOf(pi)<3)return{ok:false,why:'Braucht mindestens eine Stadt'};if(siegeAt(pi))return{ok:false,why:'Wird belagert'};if((P.unrest||0)>=3)return{ok:false,why:'Zu viel Unruhe'};
  if(F.capT!=null&&S.turn-F.capT<20)return{ok:false,why:`Erst in ${20-(S.turn-F.capT)} Runden wieder möglich`};if(F.gold<capMoveCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function moveCap(f,pi){if(!canMoveCap(f,pi).ok)return false;const F=S.fac[f],old=capitalOf(f);F.gold-=capMoveCost();F.capP=pi;F.capT=S.turn;if(old!=null)S.prov[old].unrest=Math.min(6,(S.prov[old].unrest||0)+1);if(old!=null)S.prov[old].uw='Hauptstadt verlegt';addMod(f,'order',-1,3,'Hauptstadtverlegung');
  try{SN_CACHE.delete(f);}catch(e){}if(f===S.player){addLog(`Der Hof zieht nach ${PROV_DEF[pi].city||PROV_DEF[pi].name}. ${old!=null?(PROV_DEF[old].city||PROV_DEF[old].name)+' ist nicht mehr Hauptstadt.':''}`,true,'info');try{chronAdd('hist',`Hauptstadt nach ${PROV_DEF[pi].city||PROV_DEF[pi].name} verlegt`);}catch(e){}}return true;}
function capMoveHtml(pi){if(!S||S.prov[pi].owner!==S.player||isCapProv(pi)||lvlOf(pi)<3)return'';const c=canMoveCap(S.player,pi);
  return`<div class="row"><button class="btn" data-act="movecap"${c.ok?'':' disabled'}>👑 Hauptstadt hierher verlegen · ${capMoveCost()} Gold</button></div><p class="note" style="margin:2px 0 0">${c.ok?'Versorgung, Transportwege und Ordnung richten sich nach der Hauptstadt. Danach: alte Hauptstadt Unruhe +1, im Reich Ordnung −1 für 3 Runden. Wieder möglich nach 20 Runden.':esc(c.why)}</p>`;}
function modSum(f,k){let s=0;for(const m of(S&&S.mods)||[])if(m.f===f&&m.k===k)s+=m.v;return s;}
function popProv(pi,m){S.prov[pi].pop=Math.max(0.5,S.prov[pi].pop*m);}
function popAll(f,m){provsOf(f).forEach(pi=>popProv(pi,m));}
