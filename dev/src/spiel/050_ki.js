/* ===================== KI ===================== */
const PENDING=[];
function threat(pi,f){let t=0;for(const n of ADJ[pi]){const o=S.prov[n].owner;if(o!==f&&o!=='frei'&&atWar(f,o))for(const a of armiesAt(n))t+=armyPower(a);}return t;}
function weightedPick(opts,w){const tot=opts.reduce((s,o)=>s+w[o],0);let x=Math.random()*tot;for(const o of opts){x-=w[o];if(x<=0)return o;}return opts[opts.length-1];}
function bfsDist(f,targets){const d=S.prov.map(()=>Infinity);const q=[];for(const t of targets){d[t]=0;q.push(t);}while(q.length){const c=q.shift();for(const n of ADJ[c])if(S.prov[n].owner===f&&d[n]===Infinity){d[n]=d[c]+1;q.push(n);}}return d;}
// KI-Landung: nur ohne Landweg zum Feind, eigene Flotte im Hafen, klare Übermacht, keine Stadt mit Belagerungspflicht, Abklingzeit je Reich
function aiLandingPass(f){if(!rivals(f).some(x=>atWar(f,x)&&(!isHumanP(x)||landVsHumanOk(f,x))))return;for(const a of S.armies){if(a.f!==f||a.mp<=0||a.units.length<4||S.prov[a.p].owner!==f||a.st==='belagern'||a.hold>=S.turn)continue;const att=armyPower(a),hT=threat(a.p,f);if(hT>0&&hT>(provDefense(a.p)-att)*1.1)continue;if(aiLanding(f,a,att))return;if((S.fac[f].landT||-99)+6>S.turn)return;}}
function aiLanding(f,a,att){const F=S.fac[f];if((F.landT||-99)+6>S.turn||Math.random()<0.4)return false;
  const fl=(S.fleets||[]).find(x=>x.f===f&&x.mp>0&&x.hp>=60&&x.x!=null&&coastNear(x.x,x.z,LAND_R).has(a.p));if(!fl)return false;
  let best=null,bv=0;for(let j=0;j<S.prov.length;j++){if(!coastal(j)||!isAct(j))continue;const o=S.prov[j].owner;if(o==='frei'||o===f||!atWar(f,o)||raidPact(f,o)||minSiege(j))continue;if(f==='rom'&&o===S.player&&hnNoLand(j))continue;if(hnNoIt(f,o,j)||meerFahrt(f,a.p,j)==='zu')continue;const hum=isHumanP(o);if(hum&&(!landVsHumanOk(f,o)||armiesAt(j).some(z=>z.f===o)))continue;const hp=fleetSeaPos(j);if(Math.hypot(hp.x-fl.x,hp.z-fl.z)>fl.mp)continue;if(enemyFleetNear(fl,hp.x,hp.z,1.5))continue;
    const r=att/Math.max(1,provDefense(j,f,true));if(r<(hum?1.8:1.5))continue;const v=r+PROV_DEF[j].tax/15;if(v>bv){bv=v;best=j;}}
  if(best==null)return false;F.landT=S.turn;if(isHumanP(S.prov[best].owner)){S.landP=S.turn;addLog(`Landung! Ein Heer von ${FACTIONS[f].name} geht bei ${PROV_DEF[best].name} an Land.`,true,'bad');}const r=moveFleet(fl,best);if(!r||r.p!=null||!landTargets(fl).includes(best))return true;
  a.mp=0;fl.mp=0;a._land=true;const res=resolveAttack(a,best);delete a._land;battleLog(res);if(res.captured&&S.armies.includes(a))a.p=best;
  return true;}
// KI-Durchmarsch nur gegen andere KI-Reiche; KI-Landungen gegen den Spieler selten (landVsHumanOk)
// KI-Durchmarsch: nur ohne eigene Front, nicht durch Spielerland, nicht bei sehr schlechter Beziehung
function trekOk(f,n){const o=S.prov[n].owner;if(!isAct(n))return false;if(o===f||passOk(f,n))return true;return isNeutralFor(f,n)&&!isHumanP(o)&&dip(f,o).rel>-25;}
function bfsTrek(f){const d=S.prov.map(()=>Infinity),q=[];S.prov.forEach((P,i)=>{if(isAct(i)&&P.owner!==f&&P.owner!=='frei'&&!isHumanP(P.owner)&&atWar(f,P.owner)){d[i]=0;q.push(i);}});while(q.length){const c=q.shift();for(const n of ADJ[c])if(d[n]===Infinity&&!isSeaLink(c,n)&&trekOk(f,n)){d[n]=d[c]+1;q.push(n);}}return d;}
// KI nutzt die Aufgebote der Epoche, nur im Krieg und mit Zufall (vorsichtig)
function aiLevies(f,atw){if(isHumanP(f)||S.scen||f==='horde')return;const c=capitalOf(f);if(c==null)return;
  if(ep()>=1&&ep()<=3&&Math.random()<0.06){const own=provsOf(f);if(fiefsOf(f).length<Math.floor(own.length/8)){const pi=own.find(i=>!S.prov[i].fief&&canFief(f,i).ok);if(pi!=null)giveFief(f,pi);}}
  if(!atw)return;
}  // Aufgebote der KI: aiMil (Heeresverfassung) in levyRound
function aiFaction(f){
  const F=S.fac[f];if(!F.alive)return;if(f==='horde'){aiHorde(f);return;}try{aiLandingPass(f);}catch(e){console.warn('Landung',e);}try{aiFleets(f);}catch(e){console.warn('Flotte',e);}
  mergeArmies(f);
  aiEconomy(f);try{aiSpend(f);}catch(e){console.warn('KI-Ausgaben',e);}
  const own=provsOf(f),frL=S.scen?{st:3,sg:2}:riseStr(f)?{st:riseStr(f)>=1?5:4,sg:3}:kiE('frei')&&kiGross(f)?{st:4+kiE('frei'),sg:3}:{st:own.length>=6?4:3,sg:2},stopP=pk1Stop(f);
  const hostile=n=>{const o=S.prov[n].owner;return o!==f&&atWar(f,o);};
  const warFront=own.filter(pi=>[...ADJ[pi]].some(n=>hostile(n)&&S.prov[n].owner!=='frei'));
  const border=own.filter(pi=>[...ADJ[pi]].some(hostile));
  const atw=rivals(f).some(x=>atWar(f,x));
  let units=S.armies.filter(a=>a.f===f).reduce((s,a)=>s+a.units.length,0);
  const cap=Math.round((atw?6+own.length*2.5:4+own.length*1.5)*(dif().army||1)*(1+0.2*riseStr(f)))+Math.min(16,Math.floor(F.gold/(1500*EPOCH_COST[ep()]))*4);
  for(let k=0;k<6&&units<cap;k++){
    const pool=warFront.length?warFront:border.length?border:own;
    const cands=pool.filter(pi=>S.prov[pi].rec>0);
    if(!cands.length)break;
    let best=null,bs=-1;
    for(const pi of cands){const s=threat(pi,f)*0.06+(armiesAt(pi).some(a=>a.f===f)?2:0)+(PROV_DEF[pi].cap?1:0)+Math.random()*1.5;if(s>bs){bs=s;best=pi;}}
    // Artillerie: gezielt in einer Provinz mit Kaserne II ausheben, höchstens 1 je Heer (min. 1, max. 2 je Reich im Frieden)
    if(rolesNow().includes('art')&&Math.random()<0.5){const nA=S.armies.filter(a=>a.f===f).length,art=S.armies.filter(a=>a.f===f).reduce((s,a)=>s+a.units.filter(u=>u.r==='art').length,0),lim=atw?Math.max(1,nA):Math.min(2,Math.max(1,nA));
      if(art<lim){const ap=(pool.filter(pi=>S.prov[pi].rec>0&&canRecruit(f,pi,'art')).concat(own.filter(pi=>S.prov[pi].rec>0&&canRecruit(f,pi,'art'))))[0];
        if(ap!=null&&F.gold-recruitCost(f,ap,'art')>=60){recruit(f,ap,'art');units++;continue;}}}
    const opts=rolesNow().filter(r=>canRecruit(f,best,r)&&F.gold-recruitCost(f,best,r)>=25);
    if(!opts.length)break;
    {const vs=variantsNow(f).filter(v=>canRecruit(f,best,VARIANTS[v].role,v)&&F.gold-recruitCost(f,best,VARIANTS[v].role,v)>=40);
     if(vs.length&&Math.random()<0.5){const v=vs[Math.floor(Math.random()*vs.length)];recruit(f,best,VARIANTS[v].role,v);units++;continue;}}
    recruit(f,best,weightedPick(opts,{spear:3,sword:ep()>=3?1:3,missile:ep()>=3?4:2,cav:1.4,art:0.8}));units++;
  }
  try{aiLevies(f,atw);}catch(e){console.warn('KI-Aufgebot',e);}
  try{aiRelief(f);}catch(e){console.warn('Entsatz',e);}
  let trek=0,trD=null;const not=kiNot(f),notD=not.length?bfsDist(f,not):null;let hilfe=0;   // eigene Provinzhauptstadt belagert: höchstens zwei Heere rücken hin
  for(const a of S.armies.filter(a=>a.f===f)){
    if(a.st==='sammeln')a.st=null;
    if(!S.armies.includes(a)||a.mp<=0)continue;
    if(a.camp!=null&&campStep(a))continue;
    if(a.hold>=S.turn){if(!a.st&&a.mp>=maxMP(a))setStance(a,'fest');continue;}
    if(a.st==='belagern'&&siegeAt(a.sieg)){const ti=a.sieg;if(stopP&&isHumanP(S.prov[ti].owner)){liftSiege(a);continue;}if(stormOk(f,ti)&&armyPower(a)>=provDefense(ti,f,true)*1.1){if(S.prov[ti].owner===S.player&&armiesAt(ti).some(x=>x.f===S.player)){PENDING.push({aid:a.id,ti});a.mp=0;}else battleLog(resolveAttack(a,ti));}continue;}
    try{aiRaubFlag(f,a);}catch(e){console.warn('Raubzug-KI',e);}
    const att=armyPower(a),home=a.p,hT=threat(home,f),homeNeed=hT>0&&hT>(provDefense(home)-att)*1.1;
    let best=null,bv=0;
    for(const n of ADJ[a.p]){
      const o=S.prov[n].owner;if(o===f||!atWar(f,o)||raidPact(f,o))continue;if(isSeaLink(a.p,n)&&seaBlocked(f,a.p,n))continue;
      if(isHumanP(o)&&shielded())continue;if(f==='rom'&&o===S.player&&hnNoLand(n))continue;if(hnNoIt(f,o,n))continue;
      if(o==='frei'&&(S.fac[f].gains||[]).filter(t=>S.turn-t<10).length>=frL.st)continue;if(stopP&&isHumanP(o))continue;
      const ratio=att/Math.max(1,provDefense(n,f,true))/(riverX(a.p,n)?1.2:1);
      if(ratio<(o==='frei'?1.6:Math.max(1.1,(isHumanP(o)?dif().need:1.3)+wesSum(f,'need')))*(siegeAt(n)&&siegeAt(n).aid===a.id?0.8:1)*(shaken(a)?1.3:1))continue;
      const v=ratio+PROV_DEF[n].tax/25+(o!=='frei'?0.3:0)+Math.random()*0.3+(S.crusade&&S.crusade.mem[f]&&S.crusade.ti===n?1:0)+([...ADJ[n]].some(q=>{const w=S.prov[q].owner;return w!==f&&w!=='frei'&&isAlly(f,w)&&atWar(w,o);})?0.3:0)+kiZiel(f,n);
      if(v>bv){bv=v;best=n;}
    }
    if(best!=null&&(!homeNeed||bv>2.4)){
      if(S.prov[best].owner===S.player&&armiesAt(best).some(x=>x.f===S.player)){PENDING.push({aid:a.id,ti:best});a.mp=0;continue;}
      battleLog(resolveAttack(a,best));continue;
    }
    if(a.st==='belagern'&&siegeAt(a.sieg))continue;
    if(!homeNeed&&Math.random()<0.3){let sg=null,sv=0;for(const n of ADJ[a.p]){const o=S.prov[n].owner;if(o===f||!atWar(f,o)||raidPact(f,o)||(isHumanP(o)&&shielded()))continue;if(stopP&&isHumanP(o))continue;if(f==='rom'&&o===S.player&&hnNoLand(n))continue;if(hnNoIt(f,o,n))continue;if(o==='frei'&&((S.fac[f].gains||[]).filter(t=>S.turn-t<10).length>=frL.sg||S.armies.some(x=>x.f===f&&x.st==='belagern'&&S.prov[x.sieg]&&S.prov[x.sieg].owner==='frei')))continue;if(!canSiege(a,n).ok)continue;const r=att/Math.max(1,provDefense(n,f,true));if(r<0.75)continue;const v=r+PROV_DEF[n].tax/20+kiZiel(f,n);if(v>sv){sv=v;sg=n;}}if(sg!=null){startSiege(a,sg);continue;}}
    if(!homeNeed&&a.mp>=maxMP(a)&&Math.random()<0.25&&raidTarget(a)!=null&&!S.armies.some(x=>x.f===f&&x.st==='pluendern')){setStance(a,'pluendern');continue;}
    if(!homeNeed&&aiSammeln(f,a))continue;
    if(homeNeed){if(a.mp>=maxMP(a)&&!a.st)setStance(a,pter(a.p)!=='plain'&&Math.random()<0.5?'hinter':'fest');continue;}
    let rf=null,rv=0;
    for(const n of ADJ[a.p])if(S.prov[n].owner===f&&!armiesAt(n).some(x=>x.f===f)){const t=threat(n,f)-provDefense(n);if(t>rv){rv=t;rf=n;}}
    if(rf!=null){a.p=rf;a.mp=0;continue;}
    if(notD&&hilfe<2&&notD[a.p]<6&&notD[a.p]>0){let nb=null,nd=notD[a.p];for(const n of ADJ[a.p])if(S.prov[n].owner===f&&notD[n]<nd&&notD[n]>0){nd=notD[n];nb=n;}if(nb!=null){a.p=nb;a.pos=null;a.mp=0;hilfe++;continue;}if(notD[a.p]===1){hilfe++;continue;}}
    const zugN=kiE('zug'),wf=zugN&&ep()>0&&warFront.length&&!homeNeed?provsOf(f).filter(pi=>[...ADJ[pi]].some(n=>hostile(n)&&S.prov[n].owner!=='frei')):null,wd=wf&&wf.length?bfsDist(f,wf):null;
    const tg=wd&&wd[a.p]<Infinity?wf:provsOf(f).filter(pi=>[...ADJ[pi]].some(hostile));
    if(tg.length&&!tg.includes(a.p)){
      const d=bfsDist(f,tg);let nb=null,nd=d[a.p];
      for(const n of ADJ[a.p])if(S.prov[n].owner===f&&d[n]<nd){nd=d[n];nb=n;}
      if(nb!=null){a.p=nb;a.mp=0;for(let k=1;k<zugN&&nd>0;k++){let n2=null;for(const n of ADJ[a.p])if(S.prov[n].owner===f&&!isSeaLink(a.p,n)&&d[n]<nd){nd=d[n];n2=n;}if(n2==null)break;a.p=n2;}}
    }
    else if(!tg.length&&atw&&trek<1&&a.units.length>=4&&!homeNeed&&!(isHumanP(S.prov[a.p].owner))){
      trD=trD||bfsTrek(f);let nb=null,nd=trD[a.p];
      for(const n of ADJ[a.p]){if(isSeaLink(a.p,n)||!trekOk(f,n))continue;if(trD[n]<nd&&!(trD[n]===0)){nd=trD[n];nb=n;}}
      if(nb!=null&&nd<12){trespass(a,nb);a.p=nb;a.mp=0;trek++;}
    }
  }
  mergeArmies(f);
}
// Winterquartier: Heere, die im Winter im eigenen Land stehen und nicht belagern, kosten weniger Sold und füllen schneller auf
function winterQ(a){return!!(S&&season()===3&&a&&!a.boat&&S.prov[a.p]&&S.prov[a.p].owner===a.f&&a.st!=='belagern');}
function replenish(f){for(const a of S.armies){if(a.f!==f||a.hnPass)continue;const P=S.prov[a.p];if(!P||P.owner!==f)continue;const rate=0.07+0.04*(truAn(f)?truMax(a.p):P.b.barracks||0)+(a.mp>=maxMP(a)?0.04:0)+genFx(a,'rep')+(a.st==='fest'?0.03:0)+sammelPlus(a)+(winterQ(a)?0.03:0);for(const u of a.units){const mx=uStat(f,u).men;if(u.men<mx)u.men=Math.min(mx,Math.round(u.men+mx*rate));}sammelEnde(a);}}
function hintsOff(){try{return localStorage.getItem('imperium.hints')==='off';}catch(e){return false;}}
function devOn(){try{return localStorage.getItem('imperium.dev')==='1';}catch(e){return false;}}
function newRound(){rundeBasis();for(const h of NACH_RUNDE)h();}
function rundeBasis(){try{if(season()===0||!S.harv)harvRoll();fairRound();}catch(e){console.warn('Ernte/Markt',e);}try{const o=S.ownR;S.ownR=S.prov.map(P=>P.owner);if(o&&o.length===S.prov.length)S.prov.forEach((P,i)=>{if(o[i]!==P.owner){const zur=P.flipFrom===P.owner&&P.flip!=null&&S.turn-P.flip<30;P.flip=S.turn;P.flipFrom=o[i];if(o[i]!=='frei'&&o[i]!=='horde'&&P.owner!=='frei'&&P.owner!=='horde'&&S.fac[o[i]]&&S.fac[P.owner]&&atWar(o[i],P.owner)){relAdd(o[i],P.owner,-3,'Ort erobert');if(!zur)wgAdd(o[i],P.owner,'raub',i);}}});}catch(e){}faithReset();S.doneB={};RCACHE.clear();for(const k in S.dip){const d=S.dip[k];if(d.trade)d.used=0;}try{contractRound();}catch(e){console.warn('Aufträge',e);}
  try{tradeTerms();robRound();for(const f of PLAYABLE)if(alive(f))postRound(f);}catch(e){console.warn('Verträge',e);}try{crusadeRound();claimRound();}catch(e){console.warn('Kreuzzug',e);}glRunde();try{hwRound();}catch(e){console.warn('Heiliger Krieg',e);}try{compRound();}catch(e){console.warn('Kompanien',e);}diplomacyRound();try{wwRound();}catch(e){console.warn('Kriegsmüdigkeit',e);}try{tradeTrim();}catch(e){console.warn(e);}
  marketPrices();try{monoRound();}catch(e){console.warn('Monopole',e);}
  S.mods=S.mods.filter(m=>--m.t>0);
  wonderRound();
  for(const f of PLAYABLE){const _pp=S.player;if(S.mp&&isHuman(f))S.player=f;try{
    const F=S.fac[f];if(!F.alive)continue;
    if(f!=='horde'){try{lendRound(f);}catch(e){console.warn('Kredite',e);}try{dynRound(f);}catch(e){console.warn('Dynastie',e);}try{kindRound(f);}catch(e){console.warn('Burg/Stadt',e);}try{kirRound(f);fiefRound(f);}catch(e){console.warn('Kirche',e);}try{headRound(f);}catch(e){console.warn('Glaubenshaupt',e);}}ecoRound(f);try{importGoods(f);}catch(e){console.warn(e);}replenish(f);try{hofRound(f);}catch(e){console.warn('Hof',e);}
    {const n=income(f).net;F.gold+=Math.round(!isHumanP(f)&&n>0?n*dif().ai*(f===nemF()&&atWar(f,S.player)?1.2:1)*(1+0.15*riseStr(f)):n);if(F.loan){F.loan.left--;if(F.loan.left<=0){F.loan=null;if(f===S.player)addLog('Die Anleihe ist vollständig zurückgezahlt.',true,'good');}}
      if(f===S.player){S.finH=S.finH||[];const I=income(f);S.finH.push([S.turn,Math.round(F.gold),Math.round(I.net),Math.round(I.tax),Math.round(I.trade+I.sale+(I.aus||0)),Math.round(I.upk)]);if(S.finH.length>40)S.finH.shift();}}
    S.culture[f]=(S.culture[f]||0)+culturePerTurn(f);
    let _sg=0;if(F.gold<0&&isHumanP(f))try{_sg=sldUnpaid(f);}catch(e){console.warn('Söldner',e);}
    if(F.gold<0&&bankruptOk(f)){F.bkT=S.turn;(S.kirQ=S.kirQ||[]).push({k:'bankrott'});}
    else{if(F.gold<0&&F.loan){F.loan=null;addMod(f,'order',-2,6,'Staatsbankrott');if(f===S.player)addLog('Staatsbankrott: Die Raten der Anleihe können nicht gezahlt werden. Die Gläubiger verzichten, das Vertrauen ist dahin. Ordnung −2 für 6 Runden.',true,'bad');}
    if(F.gold<0){
      let worst=null,wa=null;
      for(const a of S.armies.filter(x=>x.f===f))for(const u of a.units)if(!worst||unitStat(f,u.r,u.v).upk>unitStat(f,worst.r,worst.v).upk){worst=u;wa=a;}
      if(worst&&!_sg){wa.units.splice(wa.units.indexOf(worst),1);removeEmpty();if(f===S.player)addLog(`Kein Sold mehr: ${unitStat(f,worst.r,worst.v).name} aus ${wa.name} desertieren.`,true,'bad');}
      F.gold=0;
    }}
    try{eurekaRound(f);}catch(e){console.warn('Geistesblitz',e);}
    if(F.res&&TECH_BY[F.res.id]&&TECH_BY[F.res.id].rep){const t=TECH_BY[F.res.id];F.res.prog+=researchRate(f);if(F.res.prog>=repCost(f,t.br)){const over=F.res.prog-repCost(f,t.br);F.rep=F.rep||[0,0,0];F.rep[t.br]=(F.rep[t.br]||0)+1;F.res={id:t.id,prog:over};if(f===S.player)addLog(`Fortschritt: ${t.name} ${roman(F.rep[t.br])}.`,true,'good');}}
    else if(F.res){const t=TECH_BY[F.res.id];F.res.prog+=foSchritt(f,t,researchRate(f)*(provsOf(f).some(pi=>S.prov[pi].b.library>=2&&S.prov[pi].spec===t.br)?1.25:1));if(F.res.prog>=tCost(f,t)){F.tech[t.id]=true;F.res=null;try{brkCheck(f,t.id);}catch(e){}if(f===S.player)addLog(`Forschung abgeschlossen: ${tName(f,t)}.`,true,'good');}}
  }finally{S.player=_pp;}}
  S.prov.forEach((P,i)=>{const _pp=S.player;if(S.mp&&isHuman(P.owner))S.player=P.owner;try{
    if(P.act===false)return;
    const f=P.owner,thr=f!=='frei'&&S.armies.some(a=>a.f!==f&&ADJ[i].has(a.p)&&atWar(a.f,f)),mx=Math.round(garMax(i)*(thr?1.25:1));P.levy=thr?1:0;
    if(P.gar<mx&&!siegeAt(i))P.gar=Math.min(mx,P.gar+(f==='frei'?1:2)+(P.b.walls?1:0)+(thr?3+(techBonus(f,'levy')>0?2:0):0));
    P.rec=recMax(i);
    if(P.up){P.up.t--;if(P.up.t<=0){P.lvl=P.up.l;P.upT=S.turn;P.up=null;P.gr=0;P.grMsg=false;if(f===S.player){addLog(`${PROV_DEF[i].city||PROV_DEF[i].name} ist jetzt ${LVL_ART[P.lvl]||'ein'} ${LVLN[P.lvl]}.`,true,'good');provNews(f,'lvl',i);}}}
    else if(f!=='frei'&&!isHumanP(f)&&(P.gr||0)>=100&&S.fac[f].gold>((lvlUpCost(f,i)||{}).total||1e9)*1.4)startLvlUp(f,i);
    if(P.build&&P.build.mod){P.build.t--;if(P.build.t<=0){const k=P.build.k;P.bep=P.bep||{};P.bep[k]=ep();if(f===S.player)addLog(`${PROV_DEF[i].name}: ${bName(k)} ist umgebaut und wieder auf dem Stand der Zeit.`,true,'good');P.build=null;}}
    else if(f!=='frei'&&!isHumanP(f)&&!P.build&&P.bep){const k=Object.keys(BNAMES).find(k=>bOld(P,k));if(k&&S.fac[f].gold>modernCost(f,i,k)*3)startModernize(f,i,k);}
    if(f!=='frei'&&isHumanP(f)&&lvlOf(i)===1&&(P.gr||0)>=100&&!P.up&&canLvlUp(f,i).ok&&S.fac[f].gold>lvlUpCost(f,i).total*3)startLvlUp(f,i);
    if(P.tpl&&!P.build&&!(P.q&&P.q.length)&&f!=='frei'&&!govOf(f,PROV_DEF[i].reg)){// v197: mit Statthalter baut nur er (Auftrag)
      const k=tplNext(f,i);if(k)P.q=[k];}
    if(!bBusy(i)&&P.q&&P.q.length&&f!=='frei'){const k=P.q[0],c=canBuild(f,i,k);if(c.ok){startBuild(f,i,k);P.q.shift();if(f===S.player)addLog(`${PROV_DEF[i].name}: Geplanter Bau beginnt, ${bName(k)}.`,true,'info');}else if(!/Gold|gebaut/.test(c.why)){P.q.shift();if(f===S.player)addLog(`${PROV_DEF[i].name}: Geplanter Bau ${bName(k)} entfällt (${c.why}).`,true,'bad');}}
    if(P.build&&!P.build.mod){P.build.t--;if(P.build.t<=0){P.b[P.build.k]=(P.b[P.build.k]||0)+1;P.bep=P.bep||{};P.bep[P.build.k]=ep();if(f===S.player){S.doneB=S.doneB||{};(S.doneB[f]=S.doneB[f]||[]).push(i);}if(f===S.player)addLog(`${bName(P.build.k)} ${roman(P.b[P.build.k])} in ${PROV_DEF[i].name} ist fertig.`,true,'good');P.build=null;}}
    if(P.build2){const B2=P.build2;if(B2.f!==f||f==='frei'||f==='horde')P.build2=null;else{B2.t--;if(B2.t<=0){P.b[B2.k]=(P.b[B2.k]||0)+1;P.bep=P.bep||{};P.bep[B2.k]=ep();if(f===S.player){S.doneB=S.doneB||{};(S.doneB[f]=S.doneB[f]||[]).push(i);addLog(`${bName(B2.k)} ${roman(P.b[B2.k])} in ${PROV_DEF[i].name} ist fertig.`,true,'good');}P.build2=null;}}}
    if(!P.build&&P.build2){P.build=P.build2;delete P.build.f;P.build2=null;}
    if(P.rb)try{rolleRunde(i,f);}catch(e){console.warn('Rolle',e);P.rb=null;}
    if(f==='frei')return;
    const tr=TAX[S.fac[f].taxRate||'normal'],irr=hasTech(f,'irrigation');
    const E0=S.fac[f].eco,fr0=E0?(E0.isoFr&&E0.isoFr[i]!=null?E0.isoFr[i]:E0.foodR):1,fr=noHunger(i)?Math.max(fr0,0.85):fr0,g=(0.008+0.006*P.b.farm+0.003*(P.b.hospital||0)-((govOf(f,PROV_DEF[i].reg)||{}).t==='streng'?0.002:0)+tr.grow+(irr?0.004:0)+techBonus(f,'grow')+(season()===0?0.003:0))*Math.min(1,fr)*dvGrow(i)*lnEco(i),cap=0.75+0.12*feat(i).fert+0.15*P.b.farm+0.12*(P.b.aquaedukt||0)+(irr?0.1:0)+(P.b.market?0.1:0)+0.12*(lvlOf(i)-1);
    if(fr<0.8)P.pop=Math.max(0.5,P.pop*0.985);else P.pop=P.pop>cap?Math.max(cap,P.pop*0.99):Math.min(cap,P.pop*(1+g));
    const o=provOrder(i);
    if(o<0)P.pop=Math.max(0.5,P.pop*0.99);
    if(o<=-3&&!isHuman(f)&&f!==S.player&&!festOn(P)&&!(P.festCd>S.turn)&&S.fac[f].gold>festCost(i)*2)holdFest(i);
    const _hA=S.armies.some(a=>a.f===f&&a.p===i);if(o<=-4&&(!_hA||(o<=-6&&!S.scen&&!holdConq(f)))){
      P.rebel++;
      if(P.rebel===1)provNews(f,'unrest',i);
      if(P.rebel===1&&f===S.player)addLog(_hA?`Unruhen in ${PROV_DEF[i].name}! Selbst die Truppen halten die Lage nicht mehr (Ordnung ${fmtNum(Math.round(o*10)/10)}). Nächste Runde droht ein Aufstand: ${FEST_N[ep()]} oder Steuern senken.`:`Unruhen in ${PROV_DEF[i].name}! Nächste Runde droht ein Aufstand: Truppen hineinschicken, ${FEST_N[ep()]} oder Steuern senken.`,true,'bad');
      if(P.rebel>=2){provNews(f,'revolt',i);P[OWN()]='frei';P.gar=Math.ceil(garMax(i)*0.6);P.unrest=0;P.rebel=0;P.build=null;addLog(`Aufstand in ${PROV_DEF[i].name}: Der Ort sagt sich von ${FACTIONS[f].name} los.`,f===S.player,f===S.player?'bad':'info');}
    }else P.rebel=0;
    if(P.unrest>0)P.unrest=Math.max(0,P.unrest-((hasTech(f,'citizenship')?1.2:0.75)+techBonus(f,'unrest'))*(lagerOn(i)?2:1));
  }finally{S.player=_pp;}});
  siegeRound();try{eroRunde();}catch(e){console.warn('Eroberung',e);}try{diffRound();}catch(e){console.warn('Wandel',e);}try{ambushRound();}catch(e){console.warn('Hinterhalt',e);}raidRound();attritionRound();faithRound();try{meerRunde();}catch(e){console.warn('Seegebiete',e);}try{fluRunde();}catch(e){console.warn('Ströme',e);}fleetRound();for(const f of PLAYABLE)if(alive(f))if(isHumanP(f))asP(f,()=>{try{gaRunde(f);}catch(e){console.warn('Geheimauftrag',e);}});crisisRound();coalitionRound();try{pk1Round();}catch(e){console.warn('Gegner',e);}missionRound();try{epSysRound();}catch(e){console.warn('Epochensystem',e);}try{ringRound();bundRound();scenRound();}catch(e){console.warn('Geschichte',e);}try{lagerRound();}catch(e){console.warn('Winterlager',e);}try{wikRound();}catch(e){console.warn('Alfred-Drehbuch',e);}try{hnRound();}catch(e){console.warn('Hannibal-Drehbuch',e);}try{feat2Round();feat3Round();}catch(e){console.warn('Funktionen',e);}histRound();for(const f of PLAYABLE)if(alive(f))try{polRound(f);}catch(e){console.warn('Politik',e);}
  try{weltRound();}catch(e){console.warn('Weltgeschehen',e);}
  checkElimination();
  S.armies.forEach(a=>{a.mp=a.hnPass?0:maxMP(a);const P=S.prov[a.p],drill=P.owner===a.f&&P.b.barracks>=3;if(a.hnPass)return;/* im Pass keine Erholung */for(const u of a.units){const mx=unitStat(a.f,u.r,u.v).men,b0=u.men;if(u.men<mx)u.men=Math.min(mx,Math.round(u.men+mx*0.08));if(u.men>b0&&u.men>0)u.xp=Math.round((u.xp||0)*b0/u.men);if((truAn(a.f)&&P.owner===a.f?truLv(a.f,a.p,u.r)>=3:drill)&&(u.xp||0)<300)u.xp=(u.xp||0)+15;}});
  for(const k in S.dip){const d=S.dip[k];if(d.trade)d.usedL=Math.round((d.used||0)*10)/10;}
  for(const f of PLAYABLE)if(alive(f)){try{govRound(f);}catch(e){console.warn('Statthalter',e);}}
  try{if(!S.mp&&alive(S.player)){hofRound2(S.player);ratRound(S.player);}}catch(e){console.warn('Rat',e);}
  try{freeRound();}catch(e){console.warn('Freie',e);}
  for(const k in S.sieges||{}){const g=S.sieges[k];if(g&&!getArmy(g.aid))delete S.sieges[k];}   // Belagerungen ohne Heer (vernichtet oder zusammengelegt) sofort beenden
  S.turn++;if(S.scen&&SCEN[S.scen.id]){const D=SCEN[S.scen.id];S.year=D.year+Math.floor((S.turn-S.scen.t0)*(D.ypt||1))+(S.scen.yoff||0);if(D.year<0&&S.year>=0)S.year+=1;}else{const E=EPOCHS[ep()],N=EPOCHS[ep()+1];let st=E.ypt;if(N){const cap=N.year-E.ypt,rem=cap-S.year;if(rem<=E.ypt*4)st=Math.max(0,Math.min(E.ypt,Math.ceil(rem/4)));S.year=Math.min(S.year+st,cap);}else S.year+=st;if(S.year===0)S.year=1;}
  try{oasEvents();}catch(e){console.warn('Ostasien',e);}
  checkEpoch();
}

