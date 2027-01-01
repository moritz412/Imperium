/* ===== v236 (H3): Hannibal Paket 3 – Akt III Italien: Cannae, Fabius-Skript, Winterlager in Capua, Rat von Karthago =====
   Gilt nur in der Hannibal-Geschichte (hnOn). Zustand nur in S.scen.flags (hn_can*, hn_fab*, hn_gunst*, hn_v*) und an Heeren
   (a.hnCan, a.hnBeaten, a.hnFab, a.hnMarc, a.hnCool): alte Spielstände laden ohne Umrechnung, fehlender Zustand wird beim Rundenwechsel
   nachgebaut. Die allgemeine KI bleibt unverändert: Die Heere dieses Drehbuchs bekommen a.hold und werden vom Skript bewegt.
   Schritt 7 (Index 6) Cannae: Paullus und Varro (14 Einheiten) erscheinen in Apulien und marschieren auf Hannibal; Plan Umfassung +25 %.
   Schritt 8 (Index 7) Capua: Fabius-Verhalten (hnFabRound), Winterlager in Kampanien, Verweichlichung, Ochsen mit Fackeln, Rat von Karthago (Gunst). */
Object.assign(HN_IMG,{
  // Job 40 fehlt noch (hn_k3_*, hn_u_*, hn_rat_*): Rückfall nur mit karthagischen oder neutralen Motiven, keine römischen
  cannae:['hn_k3_cannae','hn_kap_cannae','sc_hannibal','battle_win'],fabius:['hn_u_fabius','ev_feldherr','sc_hannibal'],
  ochsen:['hn_u_ochsen','ev_feuer','sc_hannibal'],weich:['hn_u_capua','ev_ernte','ev_haendler'],
  rat_hanno:['hn_rat_hanno','sc_hannibal'],rat_barkiden:['hn_rat_barkiden','sc_hannibal'],
  rat_verstaerkung:['hn_rat_verstaerkung','naval_win','sc_hannibal']});
const HN_STEP_CAN=6,HN_STEP_CAP=7;
const HN_RAT={start:50,sieg:10,abfall:5,still:3,grace:3,nied:15,v1:60,v2:80,warn:35,ab:25,botenCd:6,botenPlus:10};
const HN_FAB_RATIO=1.5;
const hnFmt=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
const hnQ=m=>{const s=stState(S.player);if(s){s.q=s.q||[];s.q.push(m);}};
function hnDist(src){const d=S.prov.map(()=>null);d[src]=0;const q=[src];while(q.length){const c=q.shift();for(const n of ADJ[c]){if(d[n]!==null||!isAct(n)||isSeaLink(c,n))continue;d[n]=d[c]+1;q.push(n);}}return d;}
const hnRomIt=r=>HN_ITALY.has(hnReg(r.p));

/* ---- Schritt 7 Cannae: Rom-Drehbuch und Sonderschlacht ---- */
function hnCannaeOn(){try{return hnOn()&&hnFl().hn_can==='lauf'&&scenStepI()===HN_STEP_CAN;}catch(e){return false;}}
// Umfassung bei Cannae: +25 % (Sonderwert statt +15 %), für den Angreifer (planMul) und für den Verteidiger (hnLauerMul); foe = der angreifende Gegner
function hnCannaeMul(a,ti,foe){try{if(!hnCannaeOn()||a.f!==S.player||a.plan!=='umfassung')return 1;
  const hit=foe?!!foe.hnCan:S.armies.some(x=>x.p===ti&&x.hnCan&&x.units.length&&x.f!==a.f);return hit?1.25:1;}catch(e){return 1;}}
function hnCannaeNote(a){return hnCannaeOn()&&a.f===S.player?`<p class="note" style="margin:-4px 0 8px">Cannae: Gegen das Heer von Varro und Paullus gibt „Umfassung“ +25 % (statt +15 %), auch ohne starke Reiterei.</p>`:'';}
function hnCannaeStart(){const F=hnFl(),f=S.player;if(F.hn_can)return;F.hn_can='lauf';F.hn_canT=S.turn;F.hn_canB=[];
  if(!atWar(f,'rom'))try{declareWar('rom',f,true);}catch(e){}
  let T=PI.apulien;if(T==null||S.prov[T].owner!=='rom'){const alt=['daunien','hirpinien','tarent','samnium','lukanien'].map(id=>PI[id]).find(i=>i!=null&&S.prov[i].owner==='rom');if(alt!=null)T=alt;}
  if(T==null)return;
  const mk=(gen,name,units)=>{const a=scenArmy('rom',T,units,gen);a.name=name;a.hnCan=1;a.hold=S.turn+1;return a;};
  const P=mk('Lucius Aemilius Paullus','Heer des Paullus',[['sword','manipel'],['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['spear','socii'],['cav']]);
  const V=mk('Gaius Terentius Varro','Heer des Varro',[['sword','manipel'],['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav'],['missile']]);
  F.hn_canIds=[P.id,V.id];
  addLog(`Rom stellt das größte Heer seiner Geschichte auf: Paullus und Varro ziehen mit ${P.units.length+V.units.length} Einheiten aus ${PROV_DEF[T].name} gegen Hannibal. Der Plan „Umfassung“ gibt in dieser Schlacht +25 %.`,true,'bad');
  hnQ({k:'hn',id:'cannae',ev:'start',n:P.units.length+V.units.length,pn:PROV_DEF[T].name});}
function hnCanBeat(x){const F=hnFl();if(x.hnBeaten)return;x.hnBeaten=1;x.hnCan=0;F.hn_canB=F.hn_canB||[];if(!F.hn_canB.includes(x.id))F.hn_canB.push(x.id);F.hn_canN=F.hn_canB.length;
  if(x.f==='rom')addLog(`Cannae: ${x.name} ist geschlagen.`,true,'good');}
function hnCanLost(){const F=hnFl();if(F.hn_can!=='lauf')return;F.hn_can='lost';F.hn_canT2=S.turn;
  for(const x of S.armies)if(x.hnCan){x.hnCan=0;}
  for(const x of S.armies)if(x.f==='rom'&&x.units.length&&!x.boat)x.hnCool=Math.max(x.hnCool||0,S.turn+2);// Atempause: Hannibal kann das Heer sammeln
  addLog('Cannae ist nicht gefallen: Hannibals Heer unterliegt dem Riesenheer. Der Krieg geht weiter, doch Rom hat gelernt und weicht der offenen Schlacht künftig aus.',true,'bad');
  hnQ({k:'hn',id:'cannae',ev:'lost'});}
function hnCanWon(){const F=hnFl();if(F.hn_can!=='lauf')return;F.hn_can='won';F.hn_canT2=S.turn;scenFame(S.player,15);
  addLog('Cannae! Das Heer von Varro und Paullus ist vernichtet. Italien liegt offen vor Hannibal.',true,'good');hnQ({k:'hn',id:'cannae',ev:'won'});}
function hnCannaeRound(){const F=hnFl();
  if(F.hn_can==null&&scenStepI()===HN_STEP_CAN){hnCannaeStart();return;}
  if(F.hn_can==='lauf'&&scenStepI()!==HN_STEP_CAN){F.hn_can='skip';for(const x of S.armies)if(x.hnCan)x.hnCan=0;}
  if(F.hn_can!=='lauf'){for(const r of S.armies)if(r.f==='rom'&&r.hnBeaten&&r.units.length&&F.hn_fab==null)r.hold=S.turn+1;return;}
  const B=F.hn_canB=F.hn_canB||[];for(const id of(F.hn_canIds||[]))if(!B.includes(id)&&!S.armies.some(x=>x.id===id&&x.units.length))B.push(id);F.hn_canN=B.length;
  for(const r of S.armies)if(r.f==='rom'&&r.units.length&&(r.hnCan||r.hnBeaten))r.hold=S.turn+1;
  if(B.length>=2){hnCanWon();return;}
  const h=hnHero();if(!h||h.hnPass||!atWar(h.f,'rom'))return;
  for(const r of S.armies.filter(x=>x.hnCan&&x.f==='rom'&&x.units.length&&!x.boat)){
    if((r.hnCool||0)>S.turn)continue;
    if(r.p===h.p||ADJ[h.p].has(r.p)&&!isSeaLink(h.p,r.p)){hnStrike(r,h);continue;}
    const n=hnStepTo(r,h.p);if(n!=null){r.p=n;r.pos=null;r.goal=null;addLog(`${r.name} marschiert nach ${PROV_DEF[n].name}.`,true,'info');}}}
// Rom greift das Heer t an: in Hannibals eigener Provinz als Provinzschlacht (mit Plan und Mauern), sonst als Feldschlacht. Gibt true zurück, wenn der Angreifer siegt.
function hnStrike(r,t){const ti=t.p,own=S.prov[ti].owner===t.f;let win=false;
  try{if(own){r.mp=Math.max(r.mp||0,maxMP(r));const res=resolveAttack(r,ti);win=!!(res&&res.win);if(res)addLog(win?`${r.name} greift ${PROV_DEF[ti].name} an und siegt.`:`${PROV_DEF[ti].name} wehrt ${r.name} ab${res.lauer?` (${res.lauer})`:''}.`,true,win?'bad':'good');}
    else win=!hnFeld(r,t);}catch(e){console.warn('Römischer Angriff',e);}
  r.hnCool=S.turn+2;return win;}
// Ergebnis jeder Schlacht (concludeAttack, hnFeld): Cannae-Heere geschlagen, Niederlage des Hauptheeres bei Cannae, Niederlagen für den Rat
function hnTally(A,D,aWon,po){rmTally(A,D,aWon);try{if(!hnOn())return;const F=hnFl(),f=S.player;
  for(const[L,lost]of[[A,!aWon],[D,aWon]])for(const x of L){if(x.hnCan&&!x.hnBeaten&&lost)hnCanBeat(x);if(x.hnNero&&!x.hnBeaten&&lost){x.hnBeaten=1;F.hn_neroB=1;addLog('Claudius Nero ist geschlagen.',true,'good');}}
  try{hnZamaTally(A,D,aWon,po);}catch(e){console.warn('Zama-Ergebnis',e);}
  if(F.hn_gunst!=null&&((A.some(x=>x.f===f)&&!aWon)||(D.some(x=>x.f===f)&&aWon)))F.hn_nied=(F.hn_nied||0)+1;
  if(F.hn_can==='lauf'){const hid=S.scen.hero,lost=(A.some(x=>x.id===hid)&&!aWon)||(D.some(x=>x.id===hid)&&aWon);if(lost&&[...A,...D].some(x=>x.f==='rom'&&(x.hnCan||x.hnBeaten)))hnCanLost();}}catch(e){console.warn('Schlachtbilanz',e);}}

/* ---- Fabius-Verhalten (nur die römischen Heere in Italien, nur diese Geschichte) ---- */
const hnFabOn=()=>{try{return hnOn()&&hnFl().hn_fab!=null&&!hnFl().hn_fabOff;}catch(e){return false;}};
function hnFabStart(){const F=hnFl();if(F.hn_fab!=null)return;F.hn_fab=S.turn;
  const fa=S.armies.find(x=>x.f==='rom'&&x.units.length&&x.gen&&/Fabius/.test(x.gen.n));if(fa)fa.name='Heer des Fabius';
  if(!F.hn_marc){const T=['samnium','hirpinien','sabina','latium'].map(id=>PI[id]).find(i=>i!=null&&S.prov[i].owner==='rom');
    if(T!=null){const m=scenArmy('rom',T,[['sword','manipel'],['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']],'Marcus Claudius Marcellus');m.name='Heer des Marcellus';m.hnMarc=1;F.hn_marc=m.id;}}
  addLog('Rom ändert seine Taktik: Fabius meidet die offene Schlacht, folgt Hannibal in zwei Orten Abstand und verbrennt das Land. Nur Marcellus, das Schwert Roms, greift an.',true,'bad');
  hnQ({k:'hn',id:'fabius'});}
// Kräfteverhältnis: römische Heere in einer Provinz gegen Hannibals Heere in seiner Provinz
function hnRatio(r,h){const grp=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat&&x.p===r.p&&!x.hnCan);const pr=grp.reduce((s,x)=>s+armyPower(x),0);
  const ph=S.armies.filter(x=>x.f===h.f&&x.units.length&&!x.boat&&x.p===h.p).reduce((s,x)=>s+armyPower(x),0);return pr/Math.max(1,ph);}
function hnBurn(ti){const P=S.prov[ti];P.dv={a:4,r:RZ_REC,r0:RZ_REC,by:'rom'};P.raid=S.turn;}
function hnFabMsg(t,k){const F=hnFl();if(F.hn_fabMsgT!=null&&S.turn-F.hn_fabMsgT<2&&k!=='force')return;F.hn_fabMsgT=S.turn;addLog(t,true,'info');}
// Hannibal ist eingekesselt: kein Nachbarland ist frei (jedes ist von einem römischen Heer besetzt oder von römischem Land aus überwacht), mindestens zwei römische Heere beteiligt
function hnTrap(h){const N=[...ADJ[h.p]].filter(n=>isAct(n)&&!isSeaLink(h.p,n));if(N.length<1)return null;
  const rom=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat),at=n=>rom.filter(x=>x.p===n);
  const watched=n=>at(n).length>0||(S.prov[n].owner==='rom'&&rom.some(x=>ADJ[n].has(x.p)&&!isSeaLink(n,x.p)));
  if(N.some(n=>!watched(n)))return null;const ids=new Set();for(const n of N)for(const x of rom)if(x.p===n||ADJ[n].has(x.p))ids.add(x.id);
  return ids.size>=2?N:null;}
function hnFabRound(){const F=hnFl(),f=S.player;
  if(F.hn_fab==null){if(scenStepI()>=HN_STEP_CAP||F.hn_can==='lost')hnFabStart();else return;}
  if(F.hn_fabOff)return;
  const rom=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat&&hnRomIt(x));
  for(const r of rom){r.hnFab=1;r.hold=S.turn+1;}
  const h=hnHero();if(!h||h.hnPass||!atWar(f,'rom'))return;
  const D=hnDist(h.p);
  for(const r of rom.slice()){if(!S.armies.includes(r)||!r.units.length||r.hnCan||r.hnNero||r.hnBuerg||(r.hnCool||0)>S.turn)continue;
    const d=D[r.p];if(d==null)continue;const ratio=hnRatio(r,h),mar=!!r.hnMarc;
    // 1. Marcellus und starke Heere greifen Hannibals Heer an
    if(d<=1&&(mar?ratio>=0.7:ratio>=HN_FAB_RATIO)){addLog(mar?`${r.name} greift an: Marcellus, das Schwert Roms, wartet nicht.`:`${r.name} greift an: Rom ist stark genug (Kräfte ${hnFmt(ratio)} zu 1).`,true,'bad');hnStrike(r,h);continue;}
    // 2. kleine karthagische Heere (ohne das Hauptheer) werden angegriffen
    const small=S.armies.filter(s=>s.f===f&&s!==h&&s.units.length&&!s.boat&&!s.hnPass&&s.p!==h.p&&(s.p===r.p||(ADJ[r.p].has(s.p)&&!isSeaLink(r.p,s.p)))&&armyPower(s)<=0.6*armyPower(r)).sort((x,y)=>armyPower(x)-armyPower(y))[0];
    if(small){addLog(`${r.name} fällt über das kleine Heer „${small.name}“ bei ${PROV_DEF[small.p].name} her.`,true,'bad');hnStrike(r,small);continue;}
    // 3. abgefallene Städte zurückholen (höchstens zweimal je Stadt, mit Pause)
    let tgt=null;F.hn_abfCd=F.hn_abfCd||{};F.hn_abfN=F.hn_abfN||{};
    for(const ti of(F.hn_abf||[])){if(S.prov[ti].owner!==f||ti===h.p||!ADJ[r.p].has(ti)||isSeaLink(r.p,ti)||(F.hn_abfCd[ti]||0)>S.turn||(F.hn_abfN[ti]||0)>=2)continue;
      let q=0;try{const cx=startAttackCtx(r,ti);q=cx.res.att/Math.max(1,cx.res.def);}catch(e){}if(q>=1.15&&(!tgt||q>tgt.q))tgt={ti,q};}
    if(tgt){F.hn_abfCd[tgt.ti]=S.turn+5;F.hn_abfN[tgt.ti]=(F.hn_abfN[tgt.ti]||0)+1;r.mp=Math.max(r.mp||0,maxMP(r));
      try{const res=resolveAttack(r,tgt.ti);battleLog(res);if(res.win)addLog(`${r.name} holt die abgefallene Stadt ${PROV_DEF[tgt.ti].city||PROV_DEF[tgt.ti].name} zurück.`,true,'bad');}catch(e){console.warn('Rückeroberung',e);}
      r.hnCool=S.turn+2;continue;}
    // 4. Verbrannte Erde: Provinz neben Hannibal, die der Fabius-Trupp erreicht
    if(!mar&&d>=2&&(r.hnBurn||-9)<S.turn-2){const cand=[h.p,...[...ADJ[h.p]].filter(n=>!isSeaLink(h.p,n))].find(n=>S.prov[n].owner==='rom'&&!S.prov[n].dv&&(r.p===n||(ADJ[r.p].has(n)&&!isSeaLink(r.p,n))));
      if(cand!=null){hnBurn(cand);r.hnBurn=S.turn;addLog(`${r.name} verbrennt die Felder von ${PROV_DEF[cand].name}: Hannibals Heer findet dort kein Korn.`,true,'bad');continue;}}
    // 5. Abstand halten: folgen bis zwei Provinzen, bei Nähe ausweichen
    if(mar){if(d>1){const n=hnStepTo(r,h.p);if(n!=null){r.p=n;r.pos=null;r.goal=null;}}continue;}
    if(d>2){const n=hnStepTo(r,h.p);if(n!=null&&D[n]>=2){r.p=n;r.pos=null;r.goal=null;}}
    else if(d<=1){let best=null;for(const n of ADJ[r.p]){if(isSeaLink(r.p,n)||!isAct(n)||D[n]==null||D[n]<=d)continue;if(S.armies.some(x=>x.f===f&&x.units.length&&!x.boat&&x.p===n))continue;if(!best||D[n]>D[best.n]||(D[n]===D[best.n]&&S.prov[n].owner==='rom'&&S.prov[best.n].owner!=='rom'))best={n};}
      hnFabMsg(`Fabius weicht aus: ${r.name} ist nur ${hnFmt(ratio)}-mal so stark wie Hannibals Heer (nötig ${hnFmt(HN_FAB_RATIO)}) und stellt sich ihm nicht.`);
      if(best){r.p=best.n;r.pos=null;r.goal=null;}}}
  // verbrannte Erde trifft Hannibals Heer: kein Korn, außer ein Winterlager versorgt es
  if(!h.hnPass&&S.prov[h.p].owner!==f&&dvSev(h.p)>0&&!lagerReach(h)){for(const u of h.units)u.men=Math.max(1,Math.round(u.men*0.98));if(F.hn_hungT==null||S.turn-F.hn_hungT>=3){F.hn_hungT=S.turn;addLog(`Verbrannte Erde bei ${PROV_DEF[h.p].name}: Das Heer hungert (Männer −2 % je Runde). Ein Winterlager in Capua versorgt es.`,true,'bad');}}
  // Kessel und Ochsen mit Fackeln
  const trap=hnTrap(h);
  if(trap){F.hn_kessel=(F.hn_kessel||0)+1;for(const u of h.units)u.men=Math.max(1,Math.round(u.men*0.97));
    if(F.hn_kessel>=2&&(F.hn_ochT==null||S.turn-F.hn_ochT>=8)){F.hn_ochT=S.turn;hnQ({k:'hn',id:'ochsen',pn:PROV_DEF[h.p].name,names:trap.map(n=>PROV_DEF[n].name).join(', ')});}}
  else F.hn_kessel=0;}
// Ochsen mit Fackeln (Ager Falernus): das Heer bricht aus dem Kessel aus; die römischen Wachen in der Umgebung bleiben drei Runden verwirrt
function hnOchsen(){const h=hnHero(),F=hnFl();if(!h)return'Kein Heer';const N=[...ADJ[h.p]].filter(n=>isAct(n)&&!isSeaLink(h.p,n)),rom=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat);
  const pw=n=>rom.filter(x=>x.p===n).reduce((s,x)=>s+armyPower(x),0);N.sort((a,b)=>pw(a)-pw(b)||(S.prov[b].owner===h.f)-(S.prov[a].owner===h.f));
  const n=N[0];if(n==null)return'Kein Ausweg';
  for(const x of rom)if(x.p===n||x.p===h.p||ADJ[n].has(x.p)||ADJ[h.p].has(x.p)){x.hnCool=S.turn+3;x.hold=S.turn+3;if(x.p===n){const back=[...ADJ[n]].find(q=>q!==h.p&&!isSeaLink(n,q)&&isAct(q)&&S.prov[q].owner==='rom'&&q!==x.p);if(back!=null){x.p=back;x.pos=null;}}}
  for(const u of h.units)u.men=Math.max(1,Math.round(u.men*0.97));h.p=n;h.pos=null;h.goal=null;h.mp=Math.round(maxMP(h)/2);F.hn_kessel=0;
  addLog(`Ochsen mit Fackeln: Hannibal bricht in der Nacht nach ${PROV_DEF[n].name} aus. Die römischen Wachen laufen dem Feuerschein nach und bleiben drei Runden verwirrt.`,true,'good');scenFame(S.player,5);try{refreshOwnership();}catch(e){}return`Ausbruch nach ${PROV_DEF[n].name}`;}
function hnDurchbruch(){const h=hnHero(),F=hnFl();if(!h)return'Kein Heer';const N=[...ADJ[h.p]].filter(n=>isAct(n)&&!isSeaLink(h.p,n)&&S.prov[n].owner==='rom');
  const rom=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat),pw=n=>rom.filter(x=>x.p===n).reduce((s,x)=>s+armyPower(x),0);N.sort((a,b)=>pw(a)-pw(b));
  const n=N[0];if(n==null)return'Kein Ziel';h.mp=Math.max(h.mp||0,maxMP(h));let win=false;
  try{const res=resolveAttack(h,n);battleLog(res);win=!!(res&&res.win);}catch(e){console.warn('Durchbruch',e);}
  F.hn_kessel=0;if(win){for(const x of rom)if(ADJ[h.p].has(x.p)||x.p===h.p)x.hnCool=S.turn+1;}return win?`Durchbruch bei ${PROV_DEF[n].name}`:'Der Durchbruch scheitert';}

/* ---- Winterlager in Capua (Baustein aus dem Wikinger-Umbau) und Verweichlichung ---- */
function hnLagerShow(a){try{return hnOn()&&scenStepI()>=HN_STEP_CAP&&a.f===S.player&&!a.boat&&PROV_DEF[a.p].id==='kampanien';}catch(e){return false;}}
function hnWeichRound(){const F=hnFl(),h=hnHero();
  if(h&&!h.hnPass&&lagerOn(h.p)&&PROV_DEF[h.p].id==='kampanien'){F.hn_lagN=(F.hn_lagN||0)+1;
    if(F.hn_lagN>=2&&(F.hn_weichT==null||S.turn-F.hn_weichT>=15)){F.hn_weichT=S.turn;hnQ({k:'hn',id:'weich'});}}
  else F.hn_lagN=0;}
function hnWeichFx(zucht){const h=hnHero(),f=S.player;if(!h)return null;let add=0;
  for(const u of h.units){const mx=unitStat(f,u.r,u.v).men,gap=mx-u.men;if(gap<=0)continue;const g=zucht?Math.ceil(gap*0.5):gap;u.men+=g;add+=g;}
  if(!zucht){addMod(f,'atk',-0.08,8,'Verweichlichung in Capua');for(const u of h.units)u.xp=Math.round((u.xp||0)*0.9);}
  addLog(zucht?`Zucht im Lager: ${add} Mann kehren in die Reihen zurück, Capua verweichlicht das Heer nicht.`:`Capua verweichlicht das Heer: ${add} Mann zurück in den Reihen, doch Angriff −8 % für 8 Runden.`,true,zucht?'good':'info');
  return zucht?`Männer +${add}`:`Männer +${add}, Moral −`;}

/* ---- Rat von Karthago: Gunst 0–100 ---- */
function hnRatOn(){try{const F=hnFl();return hnOn()&&F.hn_gunst!=null&&!F.hn_ratEnd&&scenStepI()<99;}catch(e){return false;}}
function hnRatStart(){const F=hnFl(),f=S.player;if(F.hn_gunst!=null)return;F.hn_gunst=HN_RAT.start;F.hn_gw=stW(f);F.hn_ga=F.abw||0;F.hn_nied=F.hn_nied||0;F.hn_gn=F.hn_nied;F.hn_pn=provsOf(f).length;F.hn_gLast=S.turn;}
function hnGunst(d){const F=hnFl();F.hn_gunst=clamp(Math.round((F.hn_gunst+d)*10)/10,0,100);}
function hnBotenCost(){return Math.round(150*G());}
function hnBotenWhy(){const F=hnFl();if(!hnRatOn())return'Der Rat tagt nicht.';if(F.hn_botenT!=null&&S.turn-F.hn_botenT<HN_RAT.botenCd)return`Die Boten sind noch unterwegs (noch ${HN_RAT.botenCd-(S.turn-F.hn_botenT)} Runden).`;if(F.hn_gunst>=100)return'Die Gunst ist schon am Höchststand.';if(S.fac[S.player].gold<hnBotenCost())return`Zu wenig Gold (${hnBotenCost()} nötig).`;return null;}
function hnBoten(){const w=hnBotenWhy();if(w)return w;S.fac[S.player].gold-=hnBotenCost();hnGunst(HN_RAT.botenPlus);hnFl().hn_botenT=S.turn;addLog(`Boten mit Gold und Beutestücken erreichen Karthago. Gunst +${HN_RAT.botenPlus}.`,true,'good');return null;}
// v240: Söldner in Italien gegen Gold (Prüfbericht: Gold häuft sich ungenutzt). Bei Kelten-Treue ab 40 keltische Krieger, sonst Numider oder Balearer.
function hnSoeldCost(){return Math.round((200+60*(hnFl().hn_sn||0))*G());}
function hnSoeldWhy(){const F=hnFl(),h=hnHero();if(!hnOn()||F.hn_ankunft==null)return'Erst in Italien.';if(!h||h.hnPass)return'Hannibals Heer ist nicht bereit.';
  if(!HN_ITALY.has(hnReg(h.p)))return'Nur in Italien.';if(F.hn_snT===S.turn)return'Die Werber sind schon unterwegs. Nächste Runde wieder.';
  if(h.units.length>=armyMax(S.player))return'Hannibals Heer ist voll.';if(S.fac[S.player].gold<hnSoeldCost())return`${hnSoeldCost()} Gold nötig.`;return null;}
function hnSoeld(){const w=hnSoeldWhy();if(w)return w;const F=hnFl(),f=S.player,h=hnHero(),kel=hnKeltOn()&&F.hn_kelt>=40;
  const role=kel?(Math.random()<0.7?['sword','langschw']:['cav']):(Math.random()<0.5?['cav']:['missile']);
  const u=newUnit(f,role[0],role[1]);if(kel)u.kelt=1;S.fac[f].gold-=hnSoeldCost();h.units.push(u);F.hn_sn=(F.hn_sn||0)+1;F.hn_snT=S.turn;
  addLog(kel?`Keltische ${u.r==='cav'?'Reiter':'Krieger'} nehmen Hannibals Gold und schließen sich dem Heer an.`:`${u.r==='cav'?'Numidische Reiter':'Schleuderer von den Balearen'} landen an der Küste und stoßen zum Heer.`,true,'good');return null;}
function hnSoeldBtn(){try{if(!hnOn()||hnFl().hn_ankunft==null)return'';const w=hnSoeldWhy();if(w==='Nur in Italien.'||w==='Erst in Italien.')return'';
  return` <button class="btn small" data-act="hnsold"${w?' disabled':''} title="${esc(w||'Eine Einheit für Hannibals Heer')}">Söldner (${hnSoeldCost()} Gold)</button>`;}catch(e){return'';}}
function hnVerstNext(){return hnFl().hn_v1?2:1;}
function hnVerstWhy(n){const F=hnFl();if(!hnRatOn())return'Der Rat tagt nicht.';if(F['hn_v'+n])return'Diese Verstärkung ist schon bewilligt.';if(n===2&&!F.hn_v1)return'Erst nach der ersten Verstärkung.';if(F.hn_vq)return'Die Schiffe sind schon unterwegs.';if(F.hn_wahl==='heim')return'Italien ist aufgegeben: Die Schiffe hätten dort kein Ziel mehr.';
  const need=n===1?HN_RAT.v1:HN_RAT.v2;if(F.hn_gunst<need)return`Gunst ${need} nötig (jetzt ${Math.round(F.hn_gunst)}).`;return null;}
function hnVerst(n){const w=hnVerstWhy(n);if(w)return w;const F=hnFl();hnGunst(n===1?-20:-25);F['hn_v'+n]=S.turn;F.hn_vq={t:S.turn+2,n};F.hn_seeOk=1;
  addLog(`Der Rat bewilligt Verstärkung: Karthagische Schiffe laufen aus und landen in zwei Runden bei Locri in Bruttium. Der Seeweg nach Süditalien ist für Karthago offen. Gunst −${n===1?20:25}.`,true,'good');return null;}
function hnMagoLand(n){const F=hnFl(),f=S.player;F.hn_vq=null;
  const cand=['bruttium','lukanien','tarent'].map(id=>PI[id]).filter(i=>i!=null),T=cand.find(i=>!S.armies.some(x=>x.f==='rom'&&x.units.length&&x.p===i))??cand[0];if(T==null)return;
  const U=n===1?[['cav','elef'],['cav','elef'],['cav','numid'],['cav','numid'],['spear','libyer'],['missile','balear']]:[['cav','elef'],['cav','numid'],['cav','numid'],['sword','scutar'],['spear','libyer']];
  const a=scenArmy(f,T,U,n===1?'Mago Barkas':'Hasdrubal Gisgo');a.name=n===1?'Heer des Mago':'Zweites Heer aus Karthago';a.hnMago=n;
  addLog(`${a.name} landet bei Locri in ${PROV_DEF[T].name}: ${U.length} Einheiten, darunter ${U.filter(u=>u[1]==='elef').length} Elefanten-Einheiten und numidische Reiter.`,true,'good');hnQ({k:'hn',id:'rat',ev:'verst',n,units:U.length,pn:PROV_DEF[T].name});}
function hnDefected(pi){const F=hnFl();if(!hnOn())return;F.hn_abf=F.hn_abf||[];if(!F.hn_abf.includes(pi))F.hn_abf.push(pi);}
function hnRatRound(){const F=hnFl(),f=S.player,i=scenStepI();
  if(F.hn_gunst==null&&i>=HN_STEP_CAN&&i<99)hnRatStart();
  if(!hnRatOn())return;
  const w=stW(f),dw=Math.max(0,w-(F.hn_gw||0)),da=Math.max(0,(F.abw||0)-(F.hn_ga||0)),dn=Math.max(0,(F.hn_nied||0)-(F.hn_gn||0)),np=provsOf(f).length;
  F.hn_gw=w;F.hn_ga=F.abw||0;F.hn_gn=F.hn_nied||0;
  let ok=dw>0||da>0||np>(F.hn_pn||0);F.hn_pn=np;
  if(dw){hnGunst(HN_RAT.sieg*Math.min(dw,2));addLog(`Siegesbotschaften erreichen Karthago: Der Rat jubelt. Gunst +${HN_RAT.sieg*Math.min(dw,2)}.`,true,'good');}
  if(da){hnGunst(HN_RAT.abfall*da);addLog(`Der Abfall ${da>1?'von '+da+' Städten':'einer Stadt'} stärkt die Barkiden im Rat. Gunst +${HN_RAT.abfall*da}.`,true,'good');}
  if(dn){hnGunst(-HN_RAT.nied*Math.min(dn,2));addLog(`Die Niederlage erreicht Karthago: Hanno nutzt sie gegen die Barkiden. Gunst −${HN_RAT.nied*Math.min(dn,2)}.`,true,'bad');}
  if(ok||i===HN_STEP_CAN)F.hn_gLast=S.turn;
  else if(S.turn-F.hn_gLast>=HN_RAT.grace){hnGunst(-HN_RAT.still);if((S.turn-F.hn_gLast-HN_RAT.grace)%2===0)addLog(`Seit ${S.turn-F.hn_gLast} Runden kein Erfolg: Karthago verliert die Geduld. Gunst −${HN_RAT.still} je Runde.`,true,'bad');}
  // Landung der Verstärkung
  if(F.hn_vq&&S.turn>=F.hn_vq.t)hnMagoLand(F.hn_vq.n);
  const g=F.hn_gunst;
  // Angebot der Verstärkung (einmal je Stufe)
  for(const n of[1,2]){if(!F['hn_vo'+n]&&!hnVerstWhy(n)){F['hn_vo'+n]=S.turn;hnQ({k:'hn',id:'rat',ev:'barkiden',n});break;}}
  // Warnung bei 35, Abberufung unter 25 (eine Runde Frist)
  if(g>HN_RAT.warn+10)F.hn_warn=0;
  if(g<=HN_RAT.warn&&g>=HN_RAT.ab&&!F.hn_warn){F.hn_warn=1;hnQ({k:'hn',id:'rat',ev:'hanno'});}
  if(g<HN_RAT.ab){F.hn_low=(F.hn_low||0)+1;
    if(F.hn_low===1){F.hn_warn=1;addLog(`Gunst ${Math.round(g)}: Hanno hat die Mehrheit. Steigt sie bis zur nächsten Runde nicht auf 25, ruft der Rat Hannibal heim.`,true,'bad');hnQ({k:'hn',id:'rat',ev:'frist'});}
    else{F.hn_ratEnd=1;hnQ({k:'hn',id:'rat',ev:'ab'});addLog('Der Rat von Karthago ruft Hannibal heim.',true,'bad');scenLose('Der Rat von Karthago hat Hannibal abberufen.');}}
  else F.hn_low=0;}
function hnRatBar(Z){const F=Z.flags,g=F.hn_gunst,col=g<HN_RAT.warn?'#c2412f':g>=HN_RAT.v1?'#6aa84f':'#d6a43a',n=hnVerstNext();
  const vw=hnVerstWhy(n),bw=hnBotenWhy();
  return` · <span title="Siege +10, Abfall einer Stadt +5, Niederlage −15, Stillstand −3 je Runde (nach ${HN_RAT.grace} Runden ohne Erfolg). Ab 60 schickt der Rat Verstärkung, ab 80 ein zweites Mal. Unter 25 ruft er Hannibal heim.">Gunst in Karthago</span> <span class="pbar" style="display:inline-block;width:70px;vertical-align:middle;margin:0 4px"><i style="width:${Math.round(g)}%;background:${col}"></i></span><b style="color:${g<HN_RAT.ab?'var(--danger)':'inherit'}">${Math.round(g)}</b>`
   +(S.turn-F.hn_gLast>=HN_RAT.grace&&g>=HN_RAT.ab?` <small style="color:var(--danger)">−${HN_RAT.still} je Runde, Abberufung in ${Math.max(1,Math.ceil((g-HN_RAT.ab)/HN_RAT.still))} Runden – siege oder bringe eine Stadt zum Abfall</small>`:'')
   +(n<=2&&!F['hn_v'+n]&&!F.hn_vq?` <button class="btn small" data-act="hnrat" data-k="verst"${vw?' disabled':''} title="${esc(vw||`Gunst −${n===1?20:25}: Mago landet in 2 Runden bei Locri.`)}">Verstärkung${vw?'':' anfordern'}</button>`:'')
   +` <button class="btn small" data-act="hnrat" data-k="boten"${bw?' disabled':''} title="${esc(bw||`Gunst +${HN_RAT.botenPlus}, ${HN_RAT.botenCd} Runden Pause`)}">Boten (${hnBotenCost()} Gold)</button>`+hnSoeldBtn();}
function hnRatAct(k){const w=k==='verst'?hnVerst(hnVerstNext()):hnBoten();if(w){toast(w);AUDIO.sfx('error');}else{AUDIO.sfx('click');toast(k==='verst'?'Verstärkung bewilligt':`Gunst +${HN_RAT.botenPlus}`);}}

/* ---- Ereignisfenster H3 ---- */
function hnEv3(id,m){
  const Ok=(label,desc)=>({label,desc:()=>desc,fx:()=>null});
  if(id==='cannae'){const e=m.ev;
    if(e==='start')return{E:{id:'hn_cannae',img:hnImg('cannae'),eb:'Akt III · Cannae',title:()=>'Rom stellt das Riesenheer auf',
     text:()=>`Paullus und Varro ziehen mit ${m.n} Einheiten aus ${m.pn} gegen Hannibal, das größte Heer in Roms Geschichte. Wer es schlägt, hat Italien in der Hand; wer unterliegt, muss sich neu aufstellen. Hannibal braucht beide Heere: Ziel ist, Varro und Paullus zu schlagen. Wähle für die Schlacht den Plan „Umfassung“: Er gibt hier +25 %. Ein Sieg hebt die Gunst in Karthago um 10, eine Niederlage senkt sie um 15.`,
     opts:[Ok('Weiter','Die Römer marschieren auf Hannibal zu.')]},ctx:{}};
    if(e==='won')return{E:{id:'hn_cannae_won',img:hnImg('cannae'),eb:'Akt III · Cannae',title:()=>'Cannae: Roms Heer ist vernichtet',text:()=>'Die Mitte weicht, die Flügel schwenken ein, die Reiterei fällt den Legionen in den Rücken. Ein Heer von Zehntausenden bleibt auf dem Feld. Süditalien schwankt: Die ersten Städte denken über Karthago nach. Versuche sie zum Abfall zu bewegen, mit Gold und Siegen.',opts:[Ok('Weiter','Der nächste Schritt: Städte des Südens gewinnen.')]},ctx:{}};
    if(e==='lost')return{E:{id:'hn_cannae_lost',img:hnImg('cannae'),eb:'Akt III · Cannae',title:()=>'Hannibal unterliegt dem Riesenheer',text:()=>'Die Übermacht erdrückt das Heer. Der Krieg geht weiter, aber Rom hat gelernt: Es meidet nun die offene Schlacht, folgt Hannibal und lässt das Land verbrennen. Die Fabius-Phase beginnt früher. Die Gunst in Karthago sinkt um 15.',opts:[Ok('Weiter','Gewinne die Städte des Südens, sonst verhungert das Heer.')]},ctx:{}};}
  if(id==='fabius')return{E:{id:'hn_fabius',img:hnImg('fabius'),eb:'Akt III · Der Zauderer',title:()=>'Fabius weicht der Schlacht aus',
   text:()=>`Rom hat Cannae gelernt. Fabius, der „Zauderer“, stellt sich Hannibal nicht mehr, solange seine Heere nicht anderthalbmal so stark sind. Er folgt in zwei Orten Abstand, verbrennt die Felder neben Hannibal, fällt über kleine Heere und abgefallene Städte her und besetzt die Ausgänge. Nur Marcellus greift an. Was hilft: ein kleines Heer als Köder, dann steht Hannibal daneben; die Hinterhalt-Haltung; Abfall der Städte (ihre Steuern tragen den Sold); ein Winterlager in Capua (Versorgung, Abwehr ×2). Im Kessel hilft der Ausbruch mit Ochsen und Fackeln. In Italien lebt das Heer vom Land: Der Unterhalt ist dort halb.`,
   opts:[Ok('Weiter','Die Meldungen „Fabius weicht aus …“ zeigen dir den Grund.')]},ctx:{}};
  if(id==='ochsen'){const trapTx=m.names?`Fabius hat die Ausgänge von ${m.pn} besetzt (${m.names}). `:'';
    return{E:{id:'hn_ochsen',img:hnImg('ochsen'),eb:'Akt III · Ager Falernus',title:()=>'Hannibal ist eingekesselt',text:()=>`${trapTx}Das Heer sitzt im Kessel und hungert. Livius erzählt, wie Hannibal zweitausend Ochsen Reisig an die Hörner binden und nachts in die Hügel treiben ließ: Die römischen Wachen liefen dem Feuerschein nach, und das Heer glitt durch den Pass.`,opts:[
      {label:'Ochsen mit Fackeln',cost:()=>Math.round(80*G()),desc:()=>'Das Heer bricht in den Ort mit den schwächsten Wachen aus, Männer −3 %, die Römer rundum bleiben 3 Runden verwirrt.',fx:()=>hnOchsen()},
      {label:'Sich durchschlagen',desc:()=>'Angriff auf den schwächsten Riegel: Ausgang offen, Verluste wie in jeder Schlacht.',fx:()=>hnDurchbruch()},
      {label:'Im Kessel bleiben',desc:()=>'Männer −3 % je Runde, solange der Kessel hält.',fx:()=>null}]},ctx:{}};}
  if(id==='weich')return{E:{id:'hn_weich',img:hnImg('weich'),eb:'Akt III · Winterlager in Capua',title:()=>'Capua verweichlicht das Heer',text:()=>'Livius schreibt, der Winter in Capua habe Hannibals Männer verdorben: Weiche Betten, Wein und Frauen machten aus Hartgesottenen Genießer. Zugleich füllen sich die Reihen. Wie hält Hannibal sein Heer?',opts:[
      {label:'Feiern lassen',desc:()=>'Männer auf volle Stärke, doch Angriff −8 % für 8 Runden und Erfahrung −10 %.',fx:()=>hnWeichFx(false)},
      {label:'Zucht erzwingen',cost:()=>Math.round(80*G()),desc:()=>'Die Hälfte der Lücken füllt sich, Moral unverändert.',fx:()=>hnWeichFx(true)}]},ctx:{}};
  if(id==='rat'){const e=m.ev,F=hnFl();
    if(e==='barkiden'){const n=m.n,U=n===1?'Mago mit Elefanten und numidischen Reitern (6 Einheiten)':'ein zweites Heer mit Elefanten, Reitern und Schleuderern (5 Einheiten)';
      return{E:{id:'hn_rat_barkiden',img:hnImg('rat_barkiden'),eb:'Rat von Karthago',title:()=>n===1?'Die Barkiden setzen sich im Rat durch':'Karthago schickt ein zweites Heer',text:()=>`Hannibals Erfolge wirken in Karthago. Die Freunde der Barkiden gewinnen im Rat die Oberhand über Hanno und seine Partei und bieten Verstärkung an: ${U}. Sie landen bei Locri in Bruttium, und der Seeweg nach Süditalien öffnet sich für Karthago. Gunst jetzt ${Math.round(F.hn_gunst)}.`,opts:[
        {label:'Verstärkung anfordern',desc:()=>`Gunst −${n===1?20:25}. Landung in 2 Runden bei Locri.`,fx:()=>hnVerst(n)||`Verstärkung bewilligt`},
        {label:'Später',desc:()=>'Der Knopf in der Kopfleiste bleibt, solange die Gunst reicht.',fx:()=>null}]},ctx:{}};}
    if(e==='verst')return{E:{id:'hn_rat_verstaerkung',img:hnImg('rat_verstaerkung'),eb:'Rat von Karthago',title:()=>m.n===1?'Mago landet bei Locri':'Das zweite Heer landet',text:()=>`Karthagische Schiffe laufen in Locri ein: ${m.units} Einheiten, darunter Elefanten und numidische Reiter, stehen in ${m.pn}. Führe sie zu Hannibal oder setze sie gegen Rom ein.`,opts:[Ok('Weiter','Das Heer steht in Bruttium.')]},ctx:{}};
    if(e==='hanno'||e==='frist'){const fr=e==='frist';
      return{E:{id:'hn_rat_hanno',img:hnImg('rat_hanno'),eb:'Rat von Karthago',title:()=>fr?'Der Rat verlangt Hannibals Rückkehr':'Hanno spricht gegen den Krieg',
       text:()=>fr?`Hanno der Große hat die Mehrheit: Der Krieg in Italien kostet Gold und bringt nichts. Fällt die Gunst nicht bis zur nächsten Runde über 25, ruft der Rat Hannibal heim, und die Geschichte endet früh. Gunst jetzt ${Math.round(F.hn_gunst)}.`:`Hanno und seine Partei sagen im Rat, der Krieg in Italien verschlinge Gold, und die Siege blieben ohne Frucht. Die Gunst ist auf ${Math.round(F.hn_gunst)} gesunken. Unter 25 wird Hannibal heimgerufen. Siege, abgefallene Städte und Eroberungen heben sie wieder.`,
       opts:[
        {label:'Boten mit Gold schicken',cost:()=>hnBotenCost(),desc:()=>`Gunst +${HN_RAT.botenPlus}, danach ${HN_RAT.botenCd} Runden Pause.`,fx:()=>{hnGunst(HN_RAT.botenPlus);hnFl().hn_botenT=S.turn;addLog(`Boten mit Gold erreichen Karthago. Gunst +${HN_RAT.botenPlus}.`,true,'good');return`Gunst +${HN_RAT.botenPlus}`;}},
        {label:fr?'Hinnehmen':'Siege abwarten',desc:()=>'Nichts weiter. Die Gunst ändert sich nur durch Taten.',fx:()=>null}]},ctx:{}};}
    if(e==='ab')return{E:{id:'hn_rat_ab',img:hnImg('rat_hanno'),eb:'Rat von Karthago',title:()=>'Hannibal wird abberufen',text:()=>'Der Rat von Karthago hat entschieden: Hannibal soll mit seinem Heer heimkehren. Seine Feinde im Rat haben sich durchgesetzt, und Italien bleibt unvollendet.',opts:[Ok('Weiter','Das Ende dieser Geschichte.')]},ctx:{}};}
  return null;}

/* ===== v237 (H4): Hannibal Paket 4 – Akt IV Die Entscheidung =====
   Schritt 9: Hasdrubal (Pass in Kurzform, 2 Ereignisse), Gegner-Drehbuch Claudius Nero (Eilmarsch nach Norden), Vereinigung oder Neros Niederlage, sonst „Hasdrubals Kopf“ (nur Text).
   Schritt 10: Wahlfenster Rom angreifen / heimkehren, Sonderschlacht Zama (berechnet: Gassen, Panik 40 % je Elefanten-Einheit, Plan „Elefanten zurückhalten“, Masinissa),
   Ende A „Karthago triumphiert“ und Ende B „Zama“ (Abberufung durch den Rat, Zeitablauf und Niederlage führen hierher).
   Zustand nur in S.scen.flags (hn_hasd, hn_hasdId, hn_neroId, hn_neroGo, hn_neroB, hn_hasdArr, hn_wahl, hn_zama) und S.scen.hnEnd; an Heeren a.hnNero, a.hnBuerg, a.hnPass.heim:
   alte Spielstände laden ohne Umrechnung (SC_COND.hasdrubal fällt ohne hn_hasd auf die alte Regel zurück). */
const HN_STEP_NACH=8,HN_STEP_ZAMA=9;
const HN_ZAMA={pan:0.4,mas:1.12,zur:0.95,pm:0.9,mu:0.6,mo:0.96};// Panik je Elefanten-Einheit, Masinissa-Bonus, Plan „zurückhalten“, Stärke je ausgebrochener Einheit, Verluste
Object.assign(HN_IMG,{nero:['hn_k4_nero','sc_hannibal','ev_feldherr'],hasdrubal:['hn_k4_hasdrubal','sc_hannibal','ev_feldherr'],wahl:['hn_k5b_landung','sc_hannibal','ev_feldherr'],
  zama:['hn_sf_zama','hn_k5b_zama','sc_hannibal','battle_win'],heim:['hn_k5b_heimfahrt','sc_hannibal','naval_win'],endA:['hn_k5a_triumph','sc_hannibal','battle_win'],endB:['hn_k5b_zama','sc_hannibal','battle_lose']});
// TODO Job 40/43: Kino „Neros Eilmarsch“, Ende A (5A) und Ende B (5B). Sobald Bilder (ikeys) und Sprecher (keys) im Paket sind, hier eintragen; leere Bildliste = Kino wird übersprungen.
const HN_KINO={nero:{eb:'Akt IV · Neros Eilmarsch',title:'Der Marsch nach Norden',ikeys:[],keys:[]},ende_a:{eb:'Ende A',title:'Karthago triumphiert',ikeys:[],keys:[]},ende_b:{eb:'Ende B',title:'Zama',ikeys:[],keys:[]}};
function hnCine(k,text){try{const K=HN_KINO[k];if(!K||!K.ikeys.length)return null;const imgs=cineImgs(K.ikeys);if(!imgs.length)return null;return{pack:null,title:K.title,eb:K.eb,text,keys:K.keys||[],ikeys:K.ikeys,imgs};}catch(e){return null;}}
const hnGunstAdd=d=>{try{if(hnFl().hn_gunst!=null)hnGunst(d);}catch(e){}};
const hnHasdA=()=>{try{const id=hnFl().hn_hasdId;return id!=null?(S.armies.find(x=>x.id===id&&x.units.length&&!x.boat)||null):null;}catch(e){return null;}};
const hnNeroA=()=>{try{const id=hnFl().hn_neroId;return id!=null?(S.armies.find(x=>x.id===id&&x.units.length&&!x.boat)||null):null;}catch(e){return null;}};

/* ---- Schritt 9: Hasdrubal und Nero ---- */
function hnHasdStart(a){const F=hnFl();if(!hnOn()||F.hn_hasd)return;F.hn_hasd='lauf';F.hn_hasdId=a.id;F.hn_hasdT=S.turn;a.name='Heer des Hasdrubal';
  const T=['apulien','daunien','lukanien','samnium','hirpinien','kampanien'].map(id=>PI[id]).find(i=>i!=null&&S.prov[i].owner==='rom');
  if(T!=null){const n=scenArmy('rom',T,[['sword','manipel'],['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']],'Gaius Claudius Nero');n.name='Heer des Claudius Nero';n.hnNero=1;n.hold=S.turn+1;F.hn_neroId=n.id;F.hn_neroHome=T;}
  hnQ({k:'hn',id:'hasd',ev:'start',pn:PROV_DEF[a.p].city||PROV_DEF[a.p].name,nn:T!=null?PROV_DEF[T].name:'Italien'});}
// Pass in Kurzform: 2 Tage, 2 Ereignisse (Bergstämme beim Eintritt, Schnee am ersten Tag), Männer −5 % je Tag
function hnHasdPass(H){const F=hnFl();
  if(H.hnPass){const P=H.hnPass;if(!P.hasd)return;P.day++;const w=0.05+(season()===3?0.03:0);hnCut(H,w);hnBar(P,-30,-12,-5);
    addLog(`Hasdrubal im Pass, Tag ${P.day}: Männer −${Math.round(w*100)} %.`,true,'bad');
    if(P.day>=P.dur)hnHasdArrive(H);else if(!P.seen.schnee){P.seen.schnee=1;hnQ({k:'hn',id:'hasd',ev:'schnee'});}return;}
  if(F.hn_hasdPass||!HN_PASSID.has(PROV_DEF[H.p].id))return;
  F.hn_hasdPass=S.turn;H.goal=null;H.goalPt=null;try{clearStance(H);}catch(e){}
  H.hnPass={hasd:1,t0:S.turn,day:0,dur:2,v:100,t:100,m:80,men0:hnMen(H),ele0:hnEleN(H),wait:0,pl:1,seen:{},r:'kurz'};
  addLog(`Hasdrubal betritt den Pass in ${PROV_DEF[H.p].name}: 2 Tage, 2 Ereignisse. Das Heer steht dort still.`,true,'info');hnQ({k:'hn',id:'hasd',ev:'berg'});}
function hnHasdArrive(H){const P=H.hnPass,f=H.f,from=H.p,F=hnFl();H.units=H.units.filter(u=>u.men>=Math.max(1,Math.ceil(unitStat(f,u.r,u.v).men*0.18)));
  const m1=hnMen(H),pct=Math.round(m1/Math.max(1,P.men0)*100),e1=hnEleN(H);
  let dest=[PI.taurini,PI.insubrien,PI.ligurien].find(i=>i!=null&&ADJ[from].has(i));if(dest==null)dest=PI.taurini;
  delete H.hnPass;H.p=dest;H.pos=null;H.goal=null;H.mp=0;let kamp='';
  if(H.units.length&&S.prov[dest].owner!==f&&!isAlly(f,S.prov[dest].owner)){let res=null;try{res=resolveAttack(H,dest);}catch(e){console.warn('Ankunft Hasdrubal',e);}
    kamp=res&&res.win?`In ${PROV_DEF[dest].name} schlägt das Heer die Verteidiger und setzt sich fest.`:`Die Verteidiger von ${PROV_DEF[dest].name} halten stand.`;}
  F.hn_hasdArr={men:m1,men0:P.men0,pct,ele:e1,ele0:P.ele0,kamp};
  addLog(`Hasdrubal erreicht die Poebene: ${m1} von ${P.men0} Mann (${pct} %).`,true,pct>=40?'good':'bad');}
function hnHasdRound(){const F=hnFl();if(F.hn_hasd!=='lauf')return;
  const H=hnHasdA(),N=hnNeroA();if(N)N.hold=S.turn+1;
  if(!H){hnHasdLost();return;}
  try{hnHasdPass(H);}catch(e){console.warn('Hasdrubal Pass',e);}
  if(!H.units.length){hnHasdLost();return;}
  if(F.hn_neroB){hnHasdWon('nero');return;}
  const h=hnHero();
  if(h&&!h.hnPass&&!H.hnPass&&h.p===H.p&&HN_ITALY.has(hnReg(H.p))){hnHasdWon('vereint');return;}
  if(!H.hnPass&&!F.hn_neroGo&&HN_ITALY.has(hnReg(H.p))){F.hn_neroGo=S.turn;hnQ({k:'hn',id:'hasd',ev:'nero'});addLog('Claudius Nero hat Hasdrubals Briefe abgefangen und marschiert im Eilmarsch nach Norden.',true,'bad');}
  if(!N||!F.hn_neroGo||H.hnPass)return;
  if((N.hnCool||0)>S.turn)return;
  const near=()=>N.p===H.p||(ADJ[N.p].has(H.p)&&!isSeaLink(N.p,H.p));
  for(let k=0;k<2&&!near();k++){const n=hnStepTo(N,H.p);if(n==null)break;N.p=n;N.pos=null;N.goal=null;}
  if(near()){addLog(`Claudius Nero stellt Hasdrubal bei ${PROV_DEF[H.p].name}.`,true,'bad');hnStrike(N,H);}
  else addLog(`Claudius Nero eilt nach Norden und steht in ${PROV_DEF[N.p].name}.`,true,'info');
  if(!H.units.length){hnHasdLost();return;}
  if(F.hn_neroB)hnHasdWon('nero');}
function hnHasdWon(how){const F=hnFl();if(F.hn_hasd!=='lauf')return;F.hn_hasd='won';F.hn_hasdHow=how;F.hn_hasdT2=S.turn;
  const N=hnNeroA();if(N){N.hnNero=0;N.hold=S.turn+3;}
  scenFame(S.player,how==='vereint'?15:12);hnGunstAdd(how==='vereint'?10:5);
  addLog(how==='vereint'?'Hannibal und Hasdrubal sind vereint. Nero weicht aus. Gunst +10.':'Claudius Nero ist geschlagen. Hasdrubals Heer ist gerettet. Gunst +5.',true,'good');
  const H=hnHasdA();hnQ({k:'hn',id:'hasd',ev:how==='vereint'?'vereint':'geschlagen',pn:H?PROV_DEF[H.p].name:''});}
function hnHasdLost(){const F=hnFl(),f=S.player;if(F.hn_hasd!=='lauf')return;F.hn_hasd='lost';F.hn_hasdT2=S.turn;
  const N=hnNeroA();if(N){N.hnNero=0;N.hold=S.turn+3;}
  addMod(f,'atk',-0.10,8,'Hasdrubals Kopf');hnGunstAdd(-20);scenFame(f,-10);
  addLog('Hasdrubals Heer ist vernichtet. Nero lässt den Kopf des Feldherrn in Hannibals Lager werfen. Moral: Angriff −10 % für 8 Runden, Gunst −20.',true,'bad');
  hnQ({k:'hn',id:'hasd',ev:'kopf'});}

/* ---- Schritt 10: Rom oder Zama ---- */
function hnWahlStart(){const F=hnFl();if(!hnOn()||F.hn_wahl!=null||F.hn_wahlQ)return;
  if(PI.latium!=null&&S.prov[PI.latium].owner===S.player)return;// Rom ist schon gefallen: kein Wahlfenster
  F.hn_wahlQ=S.turn;hnQ({k:'hn',id:'wahl'});}
function hnWahlDo(k){const F=hnFl(),f=S.player;if(F.hn_wahl)return null;F.hn_wahl=k;F.hn_wahlT=S.turn;
  if(k==='rom'){const P=S.prov[PI.latium];P.b.walls=Math.max(P.b.walls||0,4);P.gar=Math.max(P.gar||0,46);
    const b=scenArmy('rom',PI.latium,[['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']],null);b.name='Bürgerheer von Rom';b.hnBuerg=1;b.hold=S.turn+1;
    hnGunstAdd(-10);addLog('Hannibal bleibt in Italien und greift Rom an. Latium: Mauern Stufe 4, Garnison 46 und ein Bürgerheer. Die Heimkehr ist abgeschnitten, Gunst −10.',true,'info');return'Rom angreifen: keine Heimkehr mehr';}
  const L=S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat&&HN_ITALY.has(hnReg(a.p)));
  for(const a of L){if(a.st==='belagern')try{liftSiege(a);}catch(e){}a.goal=null;a.goalPt=null;try{clearStance(a);}catch(e){}
    a.hnPass={heim:1,t0:S.turn,arr:S.turn+2,day:0,dur:2,wait:0,pl:1,r:'heim',v:100,t:100,m:100,seen:{}};}
  let n=0;for(const pi of provsOf(f).slice())if(HN_ITALY.has(hnReg(pi))){const P=S.prov[pi];if(S.sieges)delete S.sieges[pi];P[OWN()]='rom';P.unrest=0;P.gar=Math.max(P.gar||0,8);n++;}
  try{refreshOwnership();}catch(e){}
  hnGunstAdd(15);addLog(`Karthago ruft, und Hannibal folgt: ${L.length} Heer${L.length===1?'':'e'} fahren nach Zeugitana (Ankunft in 2 Runden). ${n} Ort${n===1?'':'en'} in Italien fallen an Rom. Gunst +15.`,true,'info');return'Heimkehr: Ankunft in 2 Runden';}
function hnWahlRound(){const F=hnFl(),f=S.player;
  if(F.hn_wahl==='heim'&&!F.hn_zama)for(const r of S.armies)if(r.scip&&r.f==='rom'&&r.units.length&&r.p===PI.byzacena)r.hold=S.turn+1;// Scipio lagert in Byzacena, bis bei Zama entschieden ist (sonst nimmt er das leere Karthago während der Heimfahrt oder zieht davon)
  if(F.hn_wahl==='rom')for(const r of S.armies)if(r.hnBuerg&&r.units.length)r.hold=S.turn+1;
  if(F.hn_wahl==='heim')for(const a of S.armies.filter(x=>x.f===f&&x.units.length&&x.hnPass&&x.hnPass.heim)){if(S.turn<a.hnPass.arr)continue;
    delete a.hnPass;a.p=PI.karthago;a.pos=null;a.goal=null;a.mp=0;
    if(a.id===S.scen.hero&&!F.hn_heimDa){F.hn_heimDa=S.turn;addLog('Das Heer ist in Karthago. Scipio lagert in Byzacena: Dort fällt bei Zama die Entscheidung.',true,'info');hnQ({k:'hn',id:'zama'});}}}

/* ---- Sonderschlacht Zama (berechnet) ---- */
// Zama gilt, wenn Scipios Heer und Hannibals Heer aufeinandertreffen (Hannibal als Angreifer oder Verteidiger) und die Heimkehr gewählt wurde
function hnZamaSide(a,ti){if(!hnOn()||hnFl().hn_wahl!=='heim')return null;const hid=S.scen.hero,defs=armiesAt(ti).filter(x=>x.units.length&&x!==a);
  if(a.scip&&a.f==='rom')return S.prov[ti].owner===S.player&&defs.some(x=>x.id===hid&&x.f===S.player)?{rom:'att'}:null;
  if(a.f===S.player&&a.id===hid&&defs.some(x=>x.scip&&x.f==='rom'))return{rom:'def'};
  return null;}
// Panik: jede Elefanten-Einheit bricht mit 40 % in die eigenen Reihen aus (Einheit −40 % Männer, die übrigen Einheiten −4 %). Gibt die Zahl der ausgebrochenen Einheiten zurück.
function hnZamaPanic(mine){let n=0;for(const x of mine)for(const u of x.units.filter(hnIsEle)){if(Math.random()<HN_ZAMA.pan){n++;u.men=Math.max(1,Math.round(u.men*HN_ZAMA.mu));for(const v of x.units)if(!hnIsEle(v))v.men=Math.max(1,Math.round(v.men*HN_ZAMA.mo));}}return n;}
function hnZama(a,ti,ctx){const zs=hnZamaSide(a,ti);if(!zs)return null;
  const R={att:1,def:1,txt:''},T=[],rom=zs.rom==='att'?'att':'def',my=rom==='att'?'def':'att';
  const mine=(zs.rom==='att'?[...ctx.defArmies,...(ctx.defRe||[])]:[a,...(ctx.attRe||[])]).filter(x=>x.f===S.player);
  R[rom]*=HN_ZAMA.mas;T.push(`Zama: Masinissa wechselt mit numidischen Reitern auf Roms Seite, römische Reiterei +${Math.round((HN_ZAMA.mas-1)*100)} %.`);
  const ele=mine.reduce((n,x)=>n+x.units.filter(hnIsEle).length,0);
  if(ele){
    if(mine.some(x=>x.plan==='zurueck')){if(my==='def')R.def*=HN_ZAMA.zur;T.push('Die Elefanten bleiben hinter der Linie: keine Panik, aber auch kein Stoß (Stärke −5 %).');}
    else{const n=hnZamaPanic(mine);if(n){R[my]*=Math.pow(HN_ZAMA.pm,n);T.push(`Die Römer öffnen Gassen: ${n} von ${ele} Elefanten-Einheiten brechen aus und reißen Lücken ins eigene Heer (Stärke −${Math.round((1-Math.pow(HN_ZAMA.pm,n))*100)} %).`);}
      else T.push(`Die Römer öffnen Gassen, aber die Elefanten halten diesmal die Linie (${ele} Einheit${ele===1?'':'en'}, Ausbruch je 40 %).`);}}
  R.txt=T.join(' ');return R;}
function hnZamaNote(a){if(!hnOn()||a.f!==S.player)return'';const F=hnFl();if(F.hn_wahl!=='heim'||F.hn_zama)return'';
  return`<p class="note" style="margin:-4px 0 8px">Zama: Rom öffnet Gassen. Jede Elefanten-Einheit bricht mit 40 % in die eigenen Reihen aus${hnEleN(a)?'; der Plan „Elefanten zurückhalten“ verhindert das (Stärke −5 %)':''}. Masinissas Reiter geben Rom +12 %. Wer Zama verliert, verliert den Krieg.</p>`;}
const planZurOk=a=>{try{return hnOn()&&hnEleN(a)>0;}catch(e){return false;}};
// Ergebnis: Rom verliert → Scipios Heer ist vernichtet (Ende A über Ziel „zama“); Rom gewinnt → Zama ist verloren (Ende B)
function hnZamaTally(A,D,aWon,po){const F=hnFl();if(F.hn_wahl!=='heim'||F.hn_zama)return;const hid=S.scen.hero,all=[...A,...D];
  const sc=all.find(x=>x.scip&&x.f==='rom'),hero=all.find(x=>x.id===hid&&x.f===S.player);if(!sc||!hero)return;
  const romWon=A.includes(sc)?aWon:!aWon;
  if(romWon){F.hn_zama='lost';scenLose('Zama ist verloren: Scipio schlägt Hannibal.');}
  else{F.hn_zama='won';sc.units=[];scenFame(S.player,25);hnGunstAdd(20);addLog('Zama! Scipios Heer ist vernichtet. Karthago ist gerettet, Gunst +20.',true,'good');}}

/* ---- Enden ---- */
function hnEndMark(win,why){const Z=S.scen;if(!Z||Z.id!=='hannibal'||S.mp)return;const F=Z.flags||{};
  if(win){Z.hnEnd={e:'A',c:(F.hn_wahl==='heim'||F.hn_zama==='won')?'zama':'rom'};return;}
  const w=String(why||'');let c=null;
  if(/abberufen/.test(w))c='rat';else if(/Zeit/.test(w))c='zeit';else if(/Zama/.test(w))c='zama';else if(F.hn_wahl!=='rom'&&F.hn_zama!=='lost'&&scenStepI()>=HN_STEP_NACH&&/ist verloren/.test(w)&&PI.karthago!=null&&S.prov[PI.karthago].owner!==S.player)c='kapital';
  else if(scenStepI()>=HN_STEP_NACH)c=F.hn_wahl==='rom'?'rom':F.hn_wahl==='heim'?'zama':'akt4';
  if(c)Z.hnEnd={e:'B',c};}
function hnEndInfo(win){const Z=S.scen;if(!Z||Z.id!=='hannibal'||!Z.hnEnd)return null;const E=Z.hnEnd,D=SCEN.hannibal,why=Z.why||'';
  if(E.e==='A'){const lead=E.c==='zama'?'Zama ist gewonnen. Die Elefanten halten die Linie, Masinissas Reiter kommen zu spät, und Scipios Heer liegt geschlagen auf dem Feld. Karthago behauptet Africa, und Rom muss einen Frieden annehmen, der Karthago das Westmeer lässt.'
      :'Rom fällt. Sechzehn Jahre nach dem Eid am Altar steht Hannibal in der Stadt, die er nie erreichen sollte. Der Senat bittet um Frieden, und Karthago diktiert ihn. Scipios Landung in Africa verpufft: Ohne Rom im Rücken hat sein Heer kein Ziel mehr.';
    return{img:hnImg('endA'),title:'Ende A · Karthago triumphiert',text:`${lead} ${D.win}`};}
  const lead={zama:'Zama ist verloren. Die Römer öffnen ihre Reihen, die Elefanten rasen durch die Gassen zurück ins eigene Heer, und Masinissas Reiter fallen den Karthagern in den Rücken. Hannibal verliert die Schlacht und mit ihr den Krieg.',
    rat:'Der Rat von Karthago hat Hannibal abberufen. Hannos Partei hat sich durchgesetzt, das Heer wird heimgerufen, und Italien bleibt unvollendet. Der Krieg wird ohne seinen Sieg entschieden, bei Zama.',
    zeit:'Die Zeit ist abgelaufen. Hannibal hat Rom nicht gebrochen und Karthago nicht gerettet; Scipio entscheidet den Krieg bei Zama.',
    rom:`${why} Rom hält, und hinter Hannibal fällt Karthago an Scipio. Er hat den Weg zurück selbst abgeschnitten, und nun ist es zu spät.`,
    kapital:`${why} Rom hat Karthago genommen, ehe Hannibals Heer es schützen konnte. Der Krieg ist entschieden, ohne dass es bei Zama zur Schlacht kam.`,
    akt4:`${why} Hannibals Heer ist am Ende. Scipio entscheidet den Krieg, wie Rom ihn immer entscheiden wollte: mit Geduld und Übermacht.`}[E.c];
  if(!lead)return null;return{img:hnImg('endB'),title:'Ende B · Zama',text:`${lead.replace(/^\s+/,'')} ${D.lose}`};}
function hnEndCine(){const hi=hnEndInfo(S.scen&&S.scen.res==='win');if(!hi)return null;return hnCine(S.scen.hnEnd.e==='A'?'ende_a':'ende_b',hi.text);}

/* ---- Ereignisfenster H4 ---- */
function hnEv4(id,m){const F=hnFl(),Ok=(label,desc)=>({label,desc:()=>desc,fx:()=>null}),EB='Akt IV · ';
  if(id==='wahl'){if(F.hn_wahl)return null;
    return{E:{id:'hn_wahl',img:hnImg('wahl'),eb:EB+'Rom oder Zama',title:()=>'Scipio landet in Africa: Rom oder Zama?',
      text:()=>'Der junge Publius Cornelius Scipio hat Hispanien erobert, ist in Africa gelandet und hat Byzacena genommen. Karthago ruft Hannibal heim. Zwei Wege bleiben, und es gibt keinen dritten: Rom selbst angreifen, solange der Krieg in Italien steht, oder heimkehren und Scipio vor den Toren Karthagos schlagen. Die Entscheidung wiegt sechzehn Jahre Krieg.',
      opts:[{label:'Rom angreifen',desc:()=>'Hannibal bleibt in Italien. Rom rüstet auf: Mauern Stufe 4, Garnison 46 und ein Bürgerheer (5 Einheiten) in Latium. Die Heimkehr ist danach gesperrt, Karthago hält sich allein gegen Scipio. Gunst −10. Fällt Latium, endet die Geschichte mit Ende A.',fx:()=>hnWahlDo('rom')},
        {label:'Heimkehren',desc:()=>'Das Heer fährt in 2 Runden nach Zeugitana. Italien geht verloren: Alle Orte dort fallen an Rom. Bei Zama öffnen die Römer Gassen (Elefanten brechen mit 40 % je Einheit aus; Plan „Elefanten zurückhalten“ verhindert das), Masinissa gibt Roms Reiterei +12 %. Gunst +15. Wer Zama verliert, verliert den Krieg (Ende B).',fx:()=>hnWahlDo('heim')}]},ctx:{}};}
  if(id==='zama')return{E:{id:'hn_zama',img:hnImg('zama'),eb:EB+'Zama',title:()=>'Das Heer ist zurück in Karthago',
    text:()=>'Zwei Runden auf See, dann steht das Heer in Zeugitana. Scipio lagert in Byzacena. Bei Zama fällt die Entscheidung, und die Römer haben ihre Lehre aus Hannibals Elefanten gezogen: Sie öffnen Gassen, der Schrecken der Tiere wirkt nicht, und jede Elefanten-Einheit bricht mit 40 % in die eigenen Reihen aus. Der Plan „Elefanten zurückhalten“ verhindert das (Stärke −5 %). Masinissa wechselt mit seinen Numidern zu Rom: römische Reiterei +12 %. Wer verliert, verliert den Krieg.',
    opts:[Ok('Weiter','Wähle im Heer-Blatt den Plan und greife Scipio an, oder erwarte ihn in Zeugitana.')]},ctx:{}};
  if(id!=='hasd')return null;const e=m.ev;
  const Hf=()=>{const H=hnHasdA();return H&&H.hnPass&&H.hnPass.hasd?H:null;};
  const act=fn=>()=>{const H=Hf();return H?fn(H,H.hnPass):null;};
  const PE=(img,ttl,txt,opts)=>({E:{id:'hn_hasd_'+e,img:hnImg(img),eb:EB+'Hasdrubal im Pass',title:()=>ttl,text:()=>txt,opts},ctx:{}});
  if(e==='start')return{E:{id:'hn_hasd_start',img:hnImg('hasdrubal'),eb:EB+'Nachschub',title:()=>'Hasdrubal bricht auf',
    text:()=>`Elf Jahre steht Hannibal in Italien, und sein Heer wird kleiner. Da zieht sein Bruder Hasdrubal mit einem zweiten Heer aus ${m.pn} los, sechs Einheiten, darunter Elefanten. Er geht den Weg über die Alpen in Kurzform: 2 Tage im Pass, 2 Ereignisse, Männer −5 % je Tag. Rom ahnt es. Sobald Hasdrubal Italien erreicht, eilt Gaius Claudius Nero aus ${m.nn} nach Norden, 2 Orte je Runde, um ihn abzufangen. Vereine beide Heere in einem Ort oder schlage Neros Heer. Wird Hasdrubal vernichtet, bleibt nur sein Kopf: Gunst −20, Angriff −10 % für 8 Runden.`,
    opts:[Ok('Weiter','Führe Hasdrubal über die Alpen und stell dich Nero.')]},ctx:{}};
  if(e==='berg')return PE('berg','Bergstämme sperren den Weg','Hasdrubal geht den Weg seines Bruders, und die Stämme kennen ihn schon. Auf den Felsen stehen Krieger und verlangen Zoll.',[
    {label:'Sich durchschlagen',desc:()=>'Männer −6 %. Der Weg wird frei.',fx:act((H,P)=>{hnCut(H,0.06);hnBar(P,0,0,4);return'Die Stämme weichen. Das Heer hat Männer verloren.';})},
    {label:'Zoll zahlen',cost:()=>Math.round(80*G()),desc:()=>'Männer −1 %. Der Weg bleibt ruhig.',fx:act((H,P)=>{hnCut(H,0.01);hnBar(P,0,0,2);return'Die Häuptlinge nehmen das Gold.';})}]);
  if(e==='schnee')return PE('lawine','Schnee und Lawinen','Der Pass ist eng, Neuschnee liegt auf den Hängen, und weiter oben knackt es im Eis.',[
    {label:'Weitermarschieren',desc:()=>'Männer −8 %. Die Ankunft bleibt wie geplant.',fx:act((H,P)=>{hnCut(H,0.08);hnBar(P,0,0,-5);return'Eine Lawine reißt Männer in die Schlucht.';})},
    {label:'Rasten',desc:()=>'Männer −2 %, 1 Tag länger im Pass.',fx:act((H,P)=>{P.dur++;hnCut(H,0.02);return'Das Heer wartet den Schnee ab. Ein Tag geht verloren.';})}]);
  if(e==='nero'){const I=F.hn_hasdArr,N=hnNeroA(),H=hnHasdA(),d=N&&H?(hnDist(N.p)[H.p]):null;
    const arr=I?`Hasdrubal erreicht die Poebene: ${I.men} von ${I.men0} Mann sind angekommen (${I.pct} %), dazu ${I.ele} von ${I.ele0} Elefanten-Einheiten. ${I.kamp} `:'Hasdrubal steht in Italien. ';
    const tx=`${arr}Doch Gaius Claudius Nero hat die Briefe der Brüder abgefangen und löst sich im Eilmarsch aus Hannibals Nähe. Er marschiert 2 Orte je Runde nach Norden${d!=null?` und ist noch ${d} Ort${d===1?'':'en'} von Hasdrubal entfernt`:''}. Trifft er Hasdrubal allein, ist dessen Heer verloren. Vereine Hannibal und Hasdrubal in einem Ort oder schlage Neros Heer, bevor er Hasdrubal erreicht.`;
    return{E:{id:'hn_nero',img:hnImg('nero'),cine:hnCine('nero',tx),eb:EB+'Neros Eilmarsch',title:()=>'Nero eilt nach Norden',text:()=>tx,opts:[Ok('Weiter','Beide Heere in einem Ort vereinen oder Nero schlagen. Sonst fällt Hasdrubal.')]},ctx:{}};}
  if(e==='vereint')return{E:{id:'hn_hasd_vereint',img:hnImg('hasdrubal'),eb:EB+'Die Brüder',title:()=>'Hannibal und Hasdrubal sind vereint',text:()=>`Die Brüder stehen in ${m.pn} beieinander, zum ersten Mal seit Hispanien. Nero wagt keinen Angriff auf die vereinten Heere und weicht aus. Der Rat von Karthago jubelt: Gunst +10. Wenn Rom fallen soll, dann jetzt.`,opts:[Ok('Weiter','Nachschub gesichert. Nun kommt Scipio.')]},ctx:{}};
  if(e==='geschlagen')return{E:{id:'hn_hasd_nero',img:hnImg('hasdrubal'),eb:EB+'Neros Heer',title:()=>'Claudius Nero ist geschlagen',text:()=>'Neros Eilmarsch endet in einer Niederlage. Hasdrubals Heer ist gerettet, und der Weg zu seinem Bruder liegt offen. Der Rat von Karthago nimmt die Nachricht mit Erleichterung auf: Gunst +5.',opts:[Ok('Weiter','Nachschub gesichert. Nun kommt Scipio.')]},ctx:{}};
  if(e==='kopf')return{E:{id:'hn_hasd_kopf',eb:EB+'Metaurus',title:()=>'Hasdrubals Kopf',text:()=>'Hasdrubals Heer ist vernichtet. Claudius Nero eilt zurück nach Süden, und vor Hannibals Vorposten rollt ein Beutel zu Boden: der Kopf seines Bruders. Hannibal soll gesagt haben, er erkenne darin das Schicksal Karthagos. Die Männer verlieren den Mut (Angriff −10 % für 8 Runden), und im Rat von Karthago sinkt die Gunst um 20.',
   opts:[Ok('Weiter','Der Nachschub ist verloren. Nun kommt Scipio.')]},ctx:{}};
  return null;}

/* ---------- Weitere Funktionen aus den Einzelgeschichten (gelten überall) ---------- */
// Gebirgspässe: Durchzug kostet Männer, im Winter mehr, Elefanten doppelt
const PASSES=new Set(['salasser','segusiner','seealpen','vasconen','raetien','helvetier','noricum']);
function passRound(){for(const a of S.armies){if(!a.units.length||a.boat)continue;const id=PROV_DEF[a.p].id;if(!PASSES.has(id))continue;if(a.hnPass)continue;// in der Hannibal-Geschichte ersetzt der Pass-Abschnitt die leise Regel
  if(a.lastPass===a.p&&a.passT>=S.turn-1){a.passT=S.turn;continue;}
  a.lastPass=a.p;a.passT=S.turn;const w=season()===3?0.14:season()===2?0.08:0.05;for(const u of a.units){const k=u.v&&/^elef/.test(u.v)?2:1;u.men=Math.max(1,Math.round(u.men*(1-w*k)));}
  if(a.f===S.player)addLog(`${a.name} zieht über den Pass in ${PROV_DEF[a.p].name}: ${Math.round(w*100)} % Verluste${season()===3?' im Winterschnee':''}.`,true,'bad');}}
// Bundesgenossen abwerben: Gold und Siege bringen fremde Provinzen zum Seitenwechsel
const defectCost=()=>Math.round(140*EPOCH_COST[ep()]);
function defectChance(f,pi){const P=S.prov[pi],o=P.owner;let c=0.2;try{if(provOrder(pi)<0)c+=0.25;}catch(e){}if(PROV_DEF[pi].cap)c-=0.25;if(S.scen&&f===S.player)c+=Math.min(0.25,(S.scen.ruhm||0)/400);
  c+=Math.min(0.2,0.05*((S.fac[f].st&&S.fac[f].st.win)||0)/5);if(armiesAt(pi).some(a=>a.f===o))c-=0.2;return clamp(c,0.05,0.75);}
function canDefect(f,pi){const P=S.prov[pi],o=P.owner;if(o===f||o==='frei'||o==='horde'||!atWar(f,o))return false;if((P.defT||-99)+6>S.turn)return false;return S.armies.some(a=>a.f===f&&a.units.length&&(a.p===pi||ADJ[a.p].has(pi)));}
function tryDefect(f,pi){if(!canDefect(f,pi)||S.fac[f].gold<defectCost())return false;S.fac[f].gold-=defectCost();const P=S.prov[pi];P.defT=S.turn;const ok=Math.random()<defectChance(f,pi);
  if(ok){const o=P.owner;P[OWN()]=f;P.unrest=1;if(ep()===0)P.integ=0;for(const a of S.armies)if(a.p===pi&&a.f===o){const back=[...ADJ[pi]].find(n=>S.prov[n].owner===o);if(back!=null)a.p=back;}if(S.scen&&f===S.player){S.scen.flags.abw=(S.scen.flags.abw||0)+1;try{hnDefected(pi);}catch(e){}}
    if(f===S.player)addLog(`${PROV_DEF[pi].name} fällt von ${FACTIONS[o].name} ab und schließt sich dir an.`,true,'good');try{refreshOwnership();}catch(e){}}
  else if(f===S.player)addLog(`Die Gesandten in ${PROV_DEF[pi].name} kehren mit leeren Händen zurück.`,true,'info');return ok;}
function defectHtml(pi){const f=S.player;if(!S||!canDefect(f,pi))return'';return`<div class="row" style="margin:6px 0"><button class="btn" data-act="defect" data-p="${pi}"${S.fac[f].gold>=defectCost()?'':' disabled'}>Zum Abfall bewegen · ${defectCost()} Gold · ${Math.round(defectChance(f,
 pi)*100)} %</button></div><p class="note" style="margin:2px 0 6px">Gelingt es, wechselt der Ort zu dir (Unruhe 1), feindliche Heere dort weichen zurück. Misslingt es, ist das Gold verloren. Neuer Versuch nach 6 Runden.</p>`;}
// Fern vom Nachschub: Heere weit weg vom eigenen oder verbündeten Land schrumpfen langsam
function supplyRound(){for(const a of S.armies){if(!a.units.length||a.boat||a.f==='horde'||a.f==='frei'||a.levy!=null||tumen(a))continue;const f=a.f;const ok=pi=>{const o=S.prov[pi].owner;return o===f||isAlly(f,o);};
  if(ok(a.p))continue;let near=false;for(const n of ADJ[a.p]){if(ok(n)){near=true;break;}for(const m of ADJ[n]){if(ok(m)){near=true;break;}if(a.tr)for(const q of ADJ[m])if(ok(q)){near=true;break;}if(near)break;}if(near)break;}
  if(near||a.st==='pluendern'||rzFed(a)||lagerReach(a))continue;for(const u of a.units)u.men=Math.max(1,Math.round(u.men*0.98));a.unsup=S.turn;}}
// Schlachtplan: vor dem Angriff gewählt, wirkt in der automatischen Schlacht
const PLANS={frontal:{n:'Frontal',d:'Kein Bonus, kein Risiko.'},umfassung:{n:'Umfassung',d:'+15 % mit mindestens 30 % Reiterei, sonst −10 %. Bei Cannae (Hannibals Geschichte) +25 %.'},hinterhalt:{n:'Geländeangriff',d:'Angriff aus Wald oder Bergland: +20 %, im offenen Land −10 %. (Nicht zu verwechseln mit der Haltung „Hinterhalt“, die eigenes Land verteidigt.)'},
  lauer:{n:'Hinterhalt',d:'Nur in Hannibals Geschichte, in Italien: Im Winter an einem Fluss +20 % (Trebia), gegen einen Feind, der in deinen Ort einmarschiert, +25 % (Trasimene). Sonst als Angreifer −8 %.'},
  gassen:{n:'Gassen öffnen',d:'Gegen Elefanten: Die Reihen öffnen sich, ihr Schrecken wirkt nicht, und die Tiere laufen mit 30 % in die eigenen Reihen. Ohne gegnerische Elefanten −8 %.'},
  zurueck:{n:'Elefanten zurückhalten',d:'Nur mit eigenen Elefanten: Die Tiere bleiben hinter der Linie. Keine Panik (bei Zama sonst 40 % je Einheit), aber auch kein Beitrag zum Kampf: Stärke −5 %.'}};
function planMul(a,ti){const p=a.plan||'frontal';if(p==='umfassung'){{const cm=hnCannaeMul(a,ti);if(cm>1)return cm;}const c=a.units.filter(u=>u.r==='cav').length/Math.max(1,a.units.length);return(c>=0.3?1.15:0.9)*(a.hnRhone&&a.hnRhone.to===ti&&hnOn()?1.1:1);}
  if(p==='gassen'){try{return S.armies.some(x=>x.p===ti&&x.f!==a.f&&hnEleN(x)>0)?1:0.92;}catch(e){return 0.92;}}
  if(p==='zurueck')return hnEleN(a)>0?0.95:1;
  if(p==='lauer')return hnLauerMul(a,ti,true);
  if(p==='hinterhalt'){let t='';try{t=(typeof PTER!=='undefined'&&PTER)?PTER[ti]:'';}catch(e){}return feat(ti).forest||/mountain|hill/i.test(t||'')?1.2:0.9;}return 1;}
function planHtml(a){if(a.f!==S.player)return'';const cur=a.plan||'frontal';
 return`<div class="seg" style="margin:4px 0 8px">${Object.keys(PLANS).filter(k=>(k!=='gassen'||cur==='gassen'||planGassenOk(a))&&(k!=='lauer'||cur==='lauer'||planLauerOk(a))&&(k!=='zurueck'||cur==='zurueck'||planZurOk(a))).map(k=>`<button data-act="plan" data-id="${a.id}" data-p="${k}" class="${cur===k?'on':''}">${PLANS[k].n}</button>`).join('')}</div><p class="note" style="margin:-4px 0 8px">Schlachtplan: ${esc(PLANS[cur].d)} Der Plan wirkt nur beim Berechnen, nicht in der selbst geschlagenen Schlacht.</p>${a.hnRhone&&hnOn()?`<p class="note" style="margin:-4px 0 8px">Rhone: Greift das Heer ${esc(PROV_DEF[a.hnRhone.to].name)} an, gibt „Umfassung“ +10 % zusätzlich (Hanno quert flussaufwärts).</p>`:''}${eleNote(a)}${hnCannaeNote(a)}${hnZamaNote(a)}`;
 }
// Königsboten: prüfen eine Region (Unruhe −2, Steuern +10 % für 10 Runden), ab der Völkerwanderung
const kbCost=()=>Math.round(60*EPOCH_COST[ep()]);
function kbReady(f,pi){const P=S.prov[pi];return ep()>=1&&ep()<=2&&P.owner===f&&(P.kbT==null||S.turn>=P.kbT+8);}
function sendKb(f,pi){if(!kbReady(f,pi)||S.fac[f].gold<kbCost())return false;S.fac[f].gold-=kbCost();const reg=PROV_DEF[pi].reg;for(const i of REG[reg].provs){const P=S.prov[i];if(P.owner!==f)continue;P.unrest=Math.max(0,(P.unrest||0)-2);P.kb=S.turn+10;P.kbT=S.turn;}
  if(f===S.player)addLog(`Königsboten reisen durch ${REG[reg].name}: Unruhe −2, Steuern +10 % für 10 Runden.`,true,'good');return true;}
function kbHtml(pi){const f=S.player;if(!S||S.prov[pi].owner!==f||ep()<1||ep()>2)return'';const ok=kbReady(f,pi);
 return`<div class="row" style="margin:6px 0"><button class="btn" data-act="kb" data-p="${pi}"${ok&&S.fac[f].gold>=kbCost()?'':' disabled'}>Königsboten in die Provinz · ${kbCost()} Gold${ok?'':' (später wieder)'}</button></div><p class="note" style="margin:2px 0 6px">Alle eigenen Orte dieser Provinz: Unruhe −2, Steuern +10 % für 10 Runden. ${ok?'Danach 8 Runden Wartezeit.':`Wieder möglich in ${Math.max(1,
 (S.prov[pi].kbT||0)+8-S.turn)} Runden.`}</p>`;}
// Heerbann: im Frühjahr aufbieten, im Herbst gehen die Bauern heim (Völkerwanderung)
function hbReady(f){return season()===0&&(S.fac[f].hbT==null||S.turn>=S.fac[f].hbT+3);}
function heerbann(f){if(!hbReady(f))return 0;const c=capitalOf(f);if(c==null)return 0;const n=clamp(Math.floor(provsOf(f).length/3),2,8);S.fac[f].hbT=S.turn;
  const a=scenArmy(f,c,Array(n).fill(['spear','heerbann']));a.levy=S.turn+3;a.name='Heerbann';if(f===S.player)addLog(`Der Heerbann ist aufgeboten: ${n} Einheiten freier Bauern sammeln sich in ${PROV_DEF[c].name}. Im Herbst gehen sie heim.`,true,'good');return n;}
// Mission oder Zwang: bei Eroberung einer Provinz mit fremdem Glauben
function relConq(f,pi){if(!isHumanP(f))return;const P=S.prov[pi],r=facRel(f);if(!r||!P.rel||P.rel===r)return;(S.fac[f].relQ=S.fac[f].relQ||[]).push(pi);}
function relEvents(f){const F=S.fac[f],out=[];if(!F||!F.relQ||!F.relQ.length)return out;const G=[];for(const pi of F.relQ.splice(0))if(S.prov[pi].owner===f&&!G.includes(pi))G.push(pi);
  const V=FT_AN?(G.length?[G]:[]):G.map(x=>[x]);   // v464: alle neuen Orte einer Runde in einer Frage
  for(const L of V){const nm=L.length===1?PROV_DEF[L[0]].name:L.length===2?`${PROV_DEF[L[0]].name} und ${PROV_DEF[L[1]].name}`:`${L.length} neuen Orten`,je=fn=>ff=>{for(const pi of L)if(S.prov[pi].owner===ff)fn(S.prov[pi],ff);return null;};
  out.push({E:{id:'relconq',img:'ev_gelehrte',eb:'Mission oder Zwang',title:()=>`Der Glaube in ${nm}`,text:()=>`Die Menschen in ${L.length>2?L.map(x=>PROV_DEF[x].name).join(', '):nm} hängen einem anderen Glauben an. Wie soll mit ihnen verfahren werden?`,
    opts:[{label:convWords(facRel(f)).force,desc:()=>'Sofort dein Glaube, Unruhe +4',fx:je((P,ff)=>{P.rel=facRel(ff);P.rp=0;P.mon=null;P.unrest=Math.min(8,(P.unrest||0)+4);})},
      {label:convWords(facRel(f)).miss,desc:()=>`Bekehrung +12,5 % je Runde für 8 Runden, zusätzlich zur normalen Rate: in höchstens 8 Runden friedlich dein Glaube`,fx:je((P,ff)=>{P.mon={u:S.turn+8,v:12.5,f:ff,w:convWords(facRel(ff)).who};})},
      {label:'Ihren Glauben dulden',desc:()=>'Nichts ändert sich, Unruhe −1',fx:je(P=>{P.unrest=Math.max(0,(P.unrest||0)-1);})}]},ctx:{pi:L[0]}});}return out;}
// Alte Spielstände: unsichtbarer Mönchs-Zeitgeber P.miss wird zum sichtbaren Bekehrungsschub P.mon
function missRound(){for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.miss!=null){const n=Math.max(1,P.miss-S.turn);P.mon={u:S.turn+n,v:Math.max(5,(100-(P.rp||0))/n),f:P.owner,w:'Mönche'};P.miss=null;}}}
function feat2Round(){try{passRound();}catch(e){console.warn('Pässe',e);}try{supplyRound();}catch(e){console.warn('Nachschub',e);}try{missRound();}catch(e){console.warn('Mission',e);}}


Object.assign(PEOPLE,{
  rom_rep:{name:'Römische Republik',color:'#b8372d',prefix:'Legio',desc:'Rom zur Zeit der Punischen Kriege.',next:[]},
  karlmann:{name:'Reich Karlmanns',color:'#5d7f3a',prefix:'Scara',desc:'Der Reichsteil von Karls Bruder.',next:[]},
  altsachsen:{name:'Sachsen',color:'#9a8a3a',prefix:'Heer',desc:'Heidnische Stämme zwischen Rhein und Elbe.',next:[]},
  baiern:{name:'Herzogtum Baiern',color:'#3a6a9a',prefix:'Heer',desc:'Herzog Tassilo herrscht fast wie ein König.',next:[]},
  awaren_k:{name:'Awaren',color:'#8a6a3a',prefix:'Horde',desc:'Reiternomaden an der Donau mit ihrem Ring voller Schätze.',next:[]},
  cordoba:{name:'Emirat von Córdoba',color:'#2f7a3a',prefix:'Heer',desc:'Die Umayyaden in al-Andalus.',next:[]},
  papst:{name:'Patrimonium Petri',color:'#d8c060',prefix:'Miliz',desc:'Das Land des Bischofs von Rom.',next:[]},
  langob_k:{name:'Langobardenreich',color:'#a04a35',prefix:'Heer',desc:'König Desiderius in Pavia.',next:[]},
  jarl_lade:{name:'Jarle von Lade',color:'#6a7a8a',prefix:'Lið',desc:'Mächtige Jarle im Norden Norwegens.',next:[]},
  daenen:{name:'Dänen',color:'#a03030',prefix:'Lið',desc:'Seekönige zwischen Jütland und Schonen.',next:[]},
  sveakoenige:{name:'Svear',color:'#2f6f9a',prefix:'Lið',desc:'Die Könige von Uppsala.',next:[]},
  northumbria:{name:'Northumbria',color:'#8a5a2a',prefix:'Fyrd',desc:'Ein angelsächsisches Königreich im Norden.',next:[]},
  wessex:{name:'Wessex',color:'#b03a2a',prefix:'Fyrd',desc:'Das Königreich der Westsachsen.',next:[]},
  mercia:{name:'Mercia',color:'#6a4a9a',prefix:'Fyrd',desc:'Das Königreich der Mittelangeln um Tamworth.',next:[]},
  eastangles:{name:'East Anglia',color:'#3f8a7a',prefix:'Fyrd',desc:'Das Königreich der Ostangeln.',next:[]},
  frankenreich:{name:'Frankenreich',color:'#3f7d3a',prefix:'Scara',desc:'Das Reich der Karolinger.',next:[]},
  nordleute:{name:'Nordmänner',color:'#2f5f8f',prefix:'Lið',desc:'Ein Jarl mit Langschiffen und großem Ehrgeiz.',next:[]}});
Object.assign(SC_COND,{
  pass:(f,g)=>[(['salasser','segusiner','seealpen'].some(id=>S.scen.flags['in_'+id])?1:0)+((['taurini','insubrien','cenomanen','aemilia','ligurien'].some(id=>S.scen.flags['in_'+id])||S.scen.flags.hn_ankunft)?1:0),2],
  hasdrubal:(f,g)=>{const F=S.scen.flags,inIt=S.armies.some(a=>a.hasd&&a.f===f&&a.units.length&&['it_nord','it_mitte','it_sued'].includes(PROV_DEF[a.p].reg))||F.hasd?1:0;
    if(F.hn_hasd==='won'||F.hn_hasd==='lost')return[2,2];if(F.hn_hasd==null)return[inIt?2:0,2];return[inIt,2];},// alte Spielstände ohne H4: wie bisher, Hasdrubal in Italien genügt
  cannae:(f,g)=>{const F=S.scen.flags;return F.hn_can==='lost'||F.hn_can==='skip'?[1,1]:[Math.min(2,F.hn_canN||0),F.hn_can==='won'?Math.min(2,F.hn_canN||2):2];},
  zama:(f,g)=>[(S.prov[PI.latium].owner===f||(S.scen.flags.scip&&!S.armies.some(a=>a.scip)&&S.prov[PI.karthago].owner===f))?1:0,1],
  karlmann:(f,g)=>[S.scen.flags.karlmann?1:0,1],
  kroenung:(f,g)=>[(S.scen.flags.in_latium?1:0)+(S.prov[PI.insubrien].owner===f?1:0),2],
  erbe:(f,g)=>[S.scen.flags.erbe?1:0,1],
  beute:(f,g)=>[Math.min(g.n,Math.round(S.scen.flags.beute||0)),g.n],
  choice:(f,g)=>[S.scen.flags[g.flag]?1:0,1]});
Object.assign(SCEN,{
 republik:{cul:'latein',n:'Die Republik',sub:'Italien, Pyrrhus, Sizilien',ep:0,year:-298,ypt:0.25,slot:'rom',people:'rom',turns:110,img:'rm_wahl',startGold:380,
  desc:'298 v. Chr. Rom ist eine Stadt von Bauern, die jedes Jahr zwei Konsuln wählt. In den Bergen rüsten die Samniten zum dritten Krieg. Danach landet ein König mit Elefanten, und jenseits der Meerenge wartet Karthago. Drei Akte vom Stadtstaat zur Seemacht.',
  win:'Im Jahr 241 vor Christus räumt Karthago Sizilien. Rom, das vor einer Generation noch kein Kriegsschiff besaß, gewinnt seine erste Provinz jenseits des Meeres. Hamilkar Barkas, der letzte karthagische Feldherr auf der Insel, zieht ungeschlagen ab. Zu Hause erzieht er einen Sohn namens Hannibal.',
  lose:'Rom bleibt eine Stadt unter vielen. Die Samniten halten die Pässe, die Etrusker den Norden, und in den Städten Kampaniens spricht bald niemand mehr vom Bund mit Rom.',
  feats:['Jährliche Konsulwahl mit Wahlversprechen','Städte als Bundesgenossen gewinnen statt erobern','Triumphzug nach großen Siegen','Sentinum mit eigenem Schlachtplan','Pyrrhus zermürben, Elefanten vertreiben','Die erste Flotte und die Enterbrücke'],
  own:{rom:['latium','sabina','kampanien'],samniten:['samnium','hirpinien'],etrusker:['etrurien','arretium']},
  free:['umbrien','picenum','apulien','lukanien','bruttium','aemilia'],
  armies:[{f:'rom',p:'latium',gen:'Quintus Fabius Maximus Rullianus',u:[['sword'],['sword'],['sword','manipel'],['spear'],['cav'],['missile']]},
   {f:'rom',p:'kampanien',gen:'Publius Decius Mus',u:[['sword'],['sword'],['spear'],['spear','socii'],['missile']]},
   {f:'samniten',p:'samnium',gen:'Gellius Egnatius',u:[['spear'],['spear'],['sword'],['missile'],['cav']]},{f:'samniten',p:'hirpinien',gen:'Statius Gellius',u:[['spear'],['sword'],['missile']]},
   {f:'etrusker',p:'arretium',u:[['spear'],['spear'],['cav']]}],
  allies:[],wars:[['rom','samniten']],cap:'latium',reveal:['it_mitte','it_sued','aemilia'],
  names:{kampanien:['Kampanien','Capua'],umbrien:['Umbrien','Sentinum']},
  chapter:{img:'rm_wahl',t:'Die Republik: Der Krieg um Italien',txt:'Rom im Jahr 298 vor Christus. Auf dem Marsfeld stehen die Bürger in ihren Hundertschaften und wählen. Zwei Konsuln führen die Stadt, aber nur ein Jahr lang, und keiner darf zu groß werden. Gesandte aus Lukanien bitten um Hilfe: Die Samniten sind aus ihren Bergen herabgestiegen. Der Senat zögert nicht.',steps:[
   {t:'Akt I · Freunde statt Untertanen',txt:'Rom hat zu wenige Männer, um ganz Italien zu besetzen. Darum macht es ein Angebot: Wer sich mit Rom verbündet, behält seine Gesetze, seine Götter und seine Felder. Dafür schickt er Soldaten, wenn die Republik ruft. Gewinne eine freie Nachbarstadt als Bundesgenossen. Tippe dazu auf einen freien Ort neben deinem Land.',
    vo:'Rom hat zu wenige Männer, um ganz Italien zu besetzen. Darum macht es ein Angebot: Wer sich mit Rom verbündet, behält seine Gesetze, seine Götter und seine Felder. Dafür schickt er Soldaten, wenn die Republik ruft.',g:{cond:'rmbund',n:1,txt:'Einen freien Nachbarort als Bundesgenossen gewinnen (Knopf beim Ort).'},rew:{gold:120},img:'rm_bund'},
   {t:'Akt I · In die Berge',txt:'Vor gut zwanzig Jahren krochen römische Legionen bei Caudium entwaffnet unter einem Joch aus Speeren hindurch. Die Samniten kämpfen in kleinen Gruppen, kennen jeden Pfad und weichen aus, wenn es ihnen passt. Rom hat von ihnen gelernt und stellt seine Männer nun in Manipeln auf. Nimm Samnium oder Hirpinien.',
    vo:'Vor gut zwanzig Jahren krochen römische Legionen bei Caudium entwaffnet unter einem Joch aus Speeren hindurch. Die Samniten kämpfen in kleinen Gruppen, kennen jeden Pfad und weichen aus, wenn es ihnen passt. Rom hat von ihnen gelernt und stellt seine Männer nun in Manipeln auf.',g:{any:[['samnium','hirpinien'],1]},rew:{gold:200}},
   {t:'Akt I · Die Königin der Straßen',txt:'Appius Claudius hat eine Straße begonnen, wie sie noch keiner gebaut hat: gerade durch die Sümpfe, mit Kies und behauenem Stein. Auf ihr marschiert ein Heer in fünf Tagen von Rom nach Capua. Baue eine Straßenstation in Kampanien.',
    vo:'Appius Claudius hat eine Straße begonnen, wie sie noch keiner gebaut hat: gerade durch die Sümpfe, mit Kies und behauenem Stein. Auf ihr marschiert ein Heer in fünf Tagen von Rom nach Capua.',g:{build:['strasse',1,'kampanien']},rew:{gold:150,order:1},img:'ev_haendler'},
   {t:'Akt I · Sentinum',txt:'Gellius Egnatius hat geschafft, was Rom immer gefürchtet hat. Samniten, Etrusker und gallische Senonen lagern gemeinsam in Umbrien. Beide Konsuln ziehen nach Norden. Livius schreibt, vor der Schlacht sei eine Hirschkuh, von einem Wolf gejagt, zwischen die Heere gelaufen: Sie floh zu den Galliern, der Wolf zu den Römern. Schlage das Heer der Verbündeten.',
    vo:'Gellius Egnatius hat geschafft, was Rom immer gefürchtet hat. Samniten, Etrusker und gallische Senonen lagern gemeinsam in Umbrien. Beide Konsuln ziehen nach Norden. Livius schreibt, vor der Schlacht sei eine Hirschkuh, von einem Wolf gejagt, zwischen die Heere gelaufen: Sie floh zu den Galliern, der Wolf zu den Römern.',g:{cond:'sentinum',
    txt:'Alle Heere des großen Bundes schlagen. Sie lagern zusammen in Mittelitalien.'},rew:{gold:300,atk:0.05},img:'rm_sentinum'},
   {t:'Akt I · Der Friede von Samnium',txt:'Der große Bund ist zerbrochen, doch in den Bergen brennen noch die Wachfeuer. Manius Curius führt die letzten Feldzüge. Er lebt von gekochten Rüben, und als samnitische Gesandte ihm Gold bieten, schickt er sie fort: Er herrsche lieber über Leute, die Gold haben. Beende den Krieg. Halte ganz Samnium und führe sieben Landschaften Italiens unter Rom zusammen, ob erobert oder verbündet.',
    vo:'Der große Bund ist zerbrochen, doch in den Bergen brennen noch die Wachfeuer. Manius Curius führt die letzten Feldzüge. Er lebt von gekochten Rüben, und als samnitische Gesandte ihm Gold bieten, schickt er sie fort: Er herrsche lieber über Leute, die Gold haben.',g:{cond:'rmfriede',txt:'Samnium, Hirpinien und insgesamt sieben Orte in Italien halten.'},rew:{gold:400,order:1}},
   {t:'Akt II · Der Hafen von Tarent',txt:'Zehn Jahre sind vergangen. Zehn römische Schiffe laufen in den Golf von Tarent ein, obwohl ein alter Vertrag es verbietet. Die Tarentiner sitzen gerade im Theater am Meer, sehen die Segel und stürmen hinunter zum Hafen. Vier Schiffe sinken. Rom muss antworten.',g:{cond:'choice',flag:'rm_tar',txt:'Über Tarent entscheiden.'},rew:{gold:150},img:'naval_lose',choice:[
     {l:'Gesandte schicken',d:'Rom verlangt Genugtuung. Die Bundesgenossen sehen einen gerechten Krieg: Ordnung +1 für 12 Runden, Ruhm +5.',act:'rm_gesandte'},
     {l:'Sofort marschieren',d:'Kein Wort mehr. Angriff +10 % für 8 Runden.',act:'rm_marsch'}]},
   {t:'Akt II · Ein Sieg wie dieser',txt:'König Pyrrhus von Epirus ist gelandet, ein Verwandter Alexanders und der beste Feldherr seiner Zeit. Seine Phalanx steht wie eine Mauer, und vor ihr gehen Tiere, die kein Römer je gesehen hat. Doch Pyrrhus kämpft fern der Heimat. Jeder Mann, den er verliert, fehlt ihm für immer. Noch so ein Sieg, soll er sagen, und wir sind verloren. Zermürbe sein Heer.',
    vo:'König Pyrrhus von Epirus ist gelandet, ein Verwandter Alexanders und der beste Feldherr seiner Zeit. Seine Phalanx steht wie eine Mauer, und vor ihr gehen Tiere, die kein Römer je gesehen hat. Doch Pyrrhus kämpft fern der Heimat. Jeder Mann, den er verliert, fehlt ihm für immer. Noch so ein Sieg, soll er sagen, und wir sind verloren.',g:{cond:'pyrrhus',
    txt:'Das Heer des Pyrrhus auf die Hälfte bringen. Auch verlorene Schlachten kosten ihn Männer.'},rew:{gold:300},img:'rm_pyrrhus'},
   {t:'Akt II · Beneventum',txt:'Pyrrhus ist nach Sizilien gezogen und hat dort nichts gewonnen. Nun kommt er zurück, mit müden Männern und seinen letzten Elefanten. Bei einer Stadt, die bisher Maleventum hieß, schlechter Ausgang, will er die Entscheidung. Manius Curius wartet auf einem Hügel. Schlage Pyrrhus.',
    vo:'Pyrrhus ist nach Sizilien gezogen und hat dort nichts gewonnen. Nun kommt er zurück, mit müden Männern und seinen letzten Elefanten. Bei einer Stadt, die bisher Maleventum hieß, schlechter Ausgang, will er die Entscheidung. Manius Curius wartet auf einem Hügel.',g:{cond:'benevent',txt:'Das zweite Heer des Pyrrhus schlagen.'},rew:{gold:300,atk:0.05},img:'sc_hannibal'},
   {t:'Akt II · Tarent öffnet die Tore',txt:'Der König ist fort, und in Tarent streiten die Ratsherren, wer schuld war. Auf den Mauern steht noch eine kleine Besatzung aus Epirus. Livius Andronicus, ein Junge aus der Stadt, wird als Sklave nach Rom kommen und dort die Odyssee ins Lateinische übertragen. Nimm Tarent.',
    vo:'Der König ist fort, und in Tarent streiten die Ratsherren, wer schuld war. Auf den Mauern steht noch eine kleine Besatzung aus Epirus. Livius Andronicus, ein Junge aus der Stadt, wird als Sklave nach Rom kommen und dort die Odyssee ins Lateinische übertragen.',g:{hold:['tarent']},rew:{gold:300,order:1}},
   {t:'Akt III · Die Männer des Mars',txt:'264 vor Christus. In Messana sitzen entlassene Söldner, die sich Mamertiner nennen, Söhne des Mars. Sie haben die Stadt geraubt, werden von Syrakus belagert und rufen zwei Mächte zugleich um Hilfe: Karthago und Rom. Die Meerenge ist so schmal, dass man drüben die Feuer sieht. Bringe Messana auf deine Seite, als Bundesgenossen oder mit einem Heer über die Meerenge. Dafür brauchst du Bruttium.',
    vo:'264 vor Christus. In Messana sitzen entlassene Söldner, die sich Mamertiner nennen, Söhne des Mars. Sie haben die Stadt geraubt, werden von Syrakus belagert und rufen zwei Mächte zugleich um Hilfe: Karthago und Rom. Die Meerenge ist so schmal, dass man drüben die Feuer sieht.',g:{hold:['messana']},rew:{gold:200},img:'ev_soeldner'},
   {t:'Akt III · Eine Flotte aus dem Nichts',txt:'Karthago hat Hunderte Kriegsschiffe, Rom keines. Da strandet an der Küste ein karthagischer Fünfruderer. Zimmerleute zerlegen ihn und bauen ihn nach, Planke für Planke. An Land sitzen Bauern auf Holzbänken und lernen im Takt zu rudern. Bringe drei Kriegsschiffe aufs Meer.',
    vo:'Karthago hat Hunderte Kriegsschiffe, Rom keines. Da strandet an der Küste ein karthagischer Fünfruderer. Zimmerleute zerlegen ihn und bauen ihn nach, Planke für Planke. An Land sitzen Bauern auf Holzbänken und lernen im Takt zu rudern.',g:{cond:'rmflotte',n:3,txt:'Drei Kriegsschiffe besitzen (Hafen bauen, dort Schiffe auslaufen lassen).'},rew:{gold:200},img:'naval_win'},
   {t:'Akt III · Mylae',txt:'Die Karthager lachen, als sie die plumpen römischen Schiffe sehen. Dann fallen vom Bug schwere Brücken mit einem eisernen Dorn und nageln Schiff an Schiff. Aus der Seeschlacht wird ein Kampf zu Fuß, und darin ist Rom zu Hause. Konsul Duilius darf sich fortan abends mit Fackeln und Flötenspieler heimbegleiten lassen. Gewinne eine Seeschlacht.',
    vo:'Die Karthager lachen, als sie die plumpen römischen Schiffe sehen. Dann fallen vom Bug schwere Brücken mit einem eisernen Dorn und nageln Schiff an Schiff. Aus der Seeschlacht wird ein Kampf zu Fuß, und darin ist Rom zu Hause. Konsul Duilius darf sich fortan abends mit Fackeln und Flötenspieler heimbegleiten lassen.',g:{cond:'seesieg',n:1,foe:'karthago',at:'messana',
    txt:'Eine karthagische Flotte vor Messana in einer Seeschlacht schlagen.'},rew:{gold:300},img:'naval_win'},
   {t:'Akt III · Die Insel',txt:'Im Westen Siziliens halten die Karthager Lilybaeum, eine Festung zwischen Klippen und Untiefen. Seit Jahren verschlingt sie Männer, Schiffe und Geld auf beiden Seiten. Wer hier zuletzt noch zahlen kann, gewinnt den Krieg. Nimm Westsizilien und halte Messana.',
    vo:'Im Westen Siziliens halten die Karthager Lilybaeum, eine Festung zwischen Klippen und Untiefen. Seit Jahren verschlingt sie Männer, Schiffe und Geld auf beiden Seiten. Wer hier zuletzt noch zahlen kann, gewinnt den Krieg.',g:{hold:['messana','lilybaeum']},rew:{gold:500,order:1}}],
   end:{t:'Die erste Provinz',img:'ev_triumph',txt:'Karthago zahlt und räumt die Insel. Zum ersten Mal gehört Rom Land jenseits des Meeres, und niemand weiß recht, wie man es regiert. Bundesgenossen sind die Sizilier nicht, Bürger auch nicht. Der Senat erfindet ein neues Wort dafür: Provinz.',opts:[
     {l:'Kolonien gründen',d:'Steuern +10 % für 40 Runden',fx:{tax:0.1}},{l:'Die Bünde erneuern',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Legion weiter schulen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{0:f=>{rmStart(f);},3:f=>{rmSentinum(f);},5:f=>rmSprung(f,-282),6:f=>rmPyrLand(f,1),7:f=>{rmFl().rm_benT=S.turn+5;addLog('Pyrrhus kämpft auf Sizilien. In fünf Runden kehrt er zurück: Zeit, die Legionen aufzufüllen.',true,'info');},8:f=>rmTarent(f),9:f=>{rmSueden(f);rmSprung(f,-264);rmHieron(f);},10:f=>rmPunisch(f),11:f=>rmMylae(f)},
  gold:f=>(rmFl().rm_ok||0)>=9},
 hannibal:{n:'Hannibal',sub:'Über die Alpen',ep:0,year:-219,ypt:0.25,slot:'karthago',people:'karthago',turns:72,img:'battle_win',
  desc:'219 v. Chr. Hannibal Barkas, achtundzwanzig Jahre alt, führt das Heer Karthagos in Hispanien. Als Kind schwor er seinem Vater ewige Feindschaft gegen Rom. Zwischen ihm und Rom liegen Pyrenäen, Rhone und Alpen.',
   win:'In dieser Chronik siegt Karthago. Die wirkliche Geschichte nahm einen anderen Weg: Hannibal verlor 202 vor Christus bei Zama gegen Scipio. Er wurde Suffet in Karthago, musste später fliehen und starb im Exil, weil er Rom nicht in die Hände fallen wollte. Seine Schlacht von Cannae lernen Offiziere bis heute.',
   lose:'Hannibals Heer schmilzt in Italien dahin, Hilfe aus Karthago kommt zu spät. Rom hat gewartet und gewonnen. Am Ende steht ein Frieden, der Karthago die Flotte, die Elefanten und Hispanien kostet.',
  feats:['Gebirgspässe','Kriegselefanten im Kampf','Bundesgenossen abwerben','Fern vom Nachschub','Schlachtplan','Neue Einheiten: Balearische Schleuderer, Numidische Reiter, Scutarii, Libysche Speerträger, Manipellegion, Socii'],
  own:{karthago:['karthago','byzacena','emporia','contestaner','oretaner','turdetaner','gades','malaka','carpetaner'],
   rom:['latium','sabina','etrurien','arretium','umbrien','picenum','ariminum','samnium','hirpinien','kampanien','apulien','daunien','tarent','lukanien','bruttium','messana','lilybaeum','sardinien_s','sardinien_n','korsika'],
   syrakus:['syrakus'],massilia:['massalia'],numider:['numidien'],keltiberer:['keltiberien','belli']},
  peopleOf:{rom:'rom_rep'},
  armies:[{f:'karthago',p:'contestaner',hero:'Hannibal Barkas',u:[['cav','elef'],['cav','elef'],['cav','elef'],['cav','numid'],['cav','numid'],['missile','balear'],['sword','scutar'],['sword','scutar'],['spear','libyer'],['spear','libyer']]},
   {f:'karthago',p:'carpetaner',gen:'Hasdrubal Barkas',u:[['spear','libyer'],['sword','scutar'],['cav','numid'],['missile','balear']]},
   {f:'rom',p:'latium',gen:'Publius Cornelius Scipio (Konsul)',u:[['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']]},
   {f:'rom',p:'ariminum',gen:'Tiberius Sempronius Longus',u:[['sword','manipel'],['sword','manipel'],['spear','socii'],['cav']]},
   {f:'rom',p:'kampanien',gen:'Quintus Fabius Maximus',u:[['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav'],['missile']]}],
  allies:[['rom','syrakus'],['rom','massilia']],wars:[],cap:'karthago',
  reveal:['hisp_ost','hisp_sued','hisp_west','gallien_sued','it_nord','it_mitte','it_sued','inseln','africa','salasser','segusiner','vocontier','helvetier'],
  names:{contestaner:['Mastia','Carthago Nova'],aemilia:['Bojer','Felsina']},
  chapter:{t:'Hannibal: Über die Alpen',txt:'Neu-Karthago in Hispanien. Als Hannibal neun Jahre alt war, führte ihn sein Vater Hamilkar an den Altar und ließ ihn schwören, niemals ein Freund Roms zu sein. Nun befehligt er selbst das Heer: libysche Fußsoldaten, numidische Reiter, Schleuderer von den Balearen und siebenunddreißig Kriegselefanten. Rom glaubt, der Krieg werde in Hispanien geführt. Hannibal plant etwas anderes.',steps:[
   {t:'Akt I · Sagunt',txt:'Sagunt liegt auf einem Felsen über dem Meer, mitten im karthagischen Hispanien, und hat sich mit Rom verbündet. Acht Monate lang trotzt die Stadt dem Belagerungsring. Römische Gesandte warnen Karthago. Hannibal weiß, dass der Fall von Sagunt den großen Krieg auslöst. Genau das will er.',g:{hold:['edetaner']},rew:{gold:300}},
   {t:'Akt I · Über Ebro und Pyrenäen',txt:'Nördlich des Ebro leben Stämme, die zu Rom halten, und hinter ihnen liegen die Pyrenäen. Jeder Pass muss gesichert werden, sonst ist der Rückweg abgeschnitten. Hannibal lässt Truppen als Besatzung zurück und schickt Männer heim, die nicht weiterwollen. Wer bleibt, folgt ihm bis ans Ende.',g:{any:[['tarraco','ilergeten','ilerkavonen','vasconen'],3]},rew:{gold:250}},
   {t:'Akt I · Die Rhone',txt:'An der Rhone warten gallische Krieger auf dem anderen Ufer. Hannibal schickt Reiter flussaufwärts, die ihnen in den Rücken fallen. Die Elefanten scheuen vor dem Wasser. Man bedeckt große Flöße mit Erde, damit die Tiere glauben, sie stünden auf festem Boden. Ein Teil springt trotzdem in den Strom.',g:{any:[['narbo','vocontier','allobroger'],1]},rew:{gold:200}},
   {t:'Akt II · Der Pass',txt:'Der Herbst ist weit fortgeschritten, als das Heer in die Berge zieht. Bergstämme rollen Felsen von den Hängen, auf den Pässen liegt schon Schnee. Tragtiere stürzen in die Schluchten, Männer erfrieren nachts am Feuer. Nach fünfzehn Tagen sieht Hannibal unter sich die Ebene des Po. Fast die Hälfte seines Heeres ist auf dem Weg geblieben.',g:{cond:'pass',txt:'Mit einem Heer über einen Alpenpass ziehen und die Poebene erreichen.'},rew:{gold:200}},
   {t:'Akt II · Freunde in der Poebene',txt:'Die Kelten der Poebene, Insubrer und Boier, haben Rom nie vergeben. Sie beobachten den Fremden mit den Elefanten: Ist er stark genug, um Rom zu schlagen? Hannibal braucht ihre Krieger, ihr Korn und ihre Pferde, denn aus Karthago kommt kaum Nachschub. Gewinne sie, mit Gold oder mit dem Schwert.',
    vo:'Die Kelten der Poebene, Insubrer und Boier, haben Rom nie vergeben. Sie beobachten den Fremden mit den Elefanten: Ist er stark genug, um Rom zu schlagen? Hannibal braucht ihre Krieger, ihr Korn und ihre Pferde, denn aus Karthago kommt kaum Nachschub.',g:{any:[['insubrien','aemilia','cenomanen','taurini'],2]},rew:{gold:250,order:1}},
   {t:'Akt II · Trebia und Trasimenischer See',txt:'Zwei Heere der Konsuln marschieren heran. An der Trebia versteckt Hannibal seinen Bruder Mago in einem Bachbett und lockt die Römer durch eiskaltes Wasser. Am Trasimenischen See wartet er im Morgennebel an den Hängen. Rom lernt, dass dieser Feind nicht dort kämpft, wo man ihn erwartet. Wähle den Schlachtplan Hinterhalt oder Umfassung.',
    vo:'Zwei Heere der Konsuln marschieren heran. An der Trebia versteckt Hannibal seinen Bruder Mago in einem Bachbett und lockt die Römer durch eiskaltes Wasser. Am Trasimenischen See wartet er im Morgennebel an den Hängen. Rom lernt, dass dieser Feind nicht dort kämpft, wo man ihn erwartet.',g:{wins:2},rew:{gold:300,atk:0.1}},
   {t:'Akt III · Cannae',txt:'Ein heißer Sommer in Apulien. Bei Cannae stellt Rom das größte Heer seiner Geschichte auf, acht Legionen und mehr. Hannibal lässt seine Mitte langsam zurückweichen. Die Römer drängen nach, bis die afrikanischen Veteranen von beiden Seiten einschwenken und die Reiterei ihnen in den Rücken fällt. Es wird der blutigste Tag, den Rom je gesehen hat. Umfasse den Feind von beiden Seiten.',
    vo:'Ein heißer Sommer in Apulien. Bei Cannae stellt Rom das größte Heer seiner Geschichte auf, acht Legionen und mehr. Hannibal lässt seine Mitte langsam zurückweichen. Die Römer drängen nach, bis die afrikanischen Veteranen von beiden Seiten einschwenken und die Reiterei ihnen in den Rücken fällt. Es wird der blutigste Tag, den Rom je gesehen hat.',g:{cond:'cannae',
    txt:'Das Heer von Cannae schlagen: Varro und Paullus ziehen mit 14 Einheiten aus Apulien heran, beide Heere müssen fallen. Der Plan „Umfassung“ gibt in dieser Schlacht +25 %. Bei einer Niederlage geht der Krieg weiter, aber Rom weicht der Schlacht künftig aus.'},rew:{gold:400}},
   {t:'Akt III · Capua',txt:'Rom stellt sich keiner offenen Schlacht mehr. Der Diktator Fabius folgt Hannibal in den Hügeln, wartet und zermürbt. Die Römer nennen ihn den Zauderer, doch seine Taktik wirkt. Hannibal muss die Städte des Südens auf seine Seite ziehen. Das reiche Capua könnte den Anfang machen. Bewege die Städte Süditaliens zum Abfall, mit Siegen und Gold.',
    vo:'Rom stellt sich keiner offenen Schlacht mehr. Der Diktator Fabius folgt Hannibal in den Hügeln, wartet und zermürbt. Die Römer nennen ihn den Zauderer, doch seine Taktik wirkt. Hannibal muss die Städte des Südens auf seine Seite ziehen. Das reiche Capua könnte den Anfang machen.',g:{any:[['kampanien','lukanien','bruttium','apulien','samnium','hirpinien','tarent'],4]},rew:{gold:400,order:1}},
   {t:'Akt IV · Nachschub',txt:'Elf Jahre steht Hannibal in Italien, und sein Heer wird kleiner. Da bricht sein Bruder Hasdrubal mit einem zweiten Heer aus Hispanien auf und zieht über die Alpen wie er selbst. Wenn die Brüder sich vereinen, kann Rom fallen. Wenn nicht, ist Italien verloren.',g:{cond:'hasdrubal',
    txt:'Hasdrubals Heer über die Alpen nach Italien bringen und dort mit Hannibal vereinen (beide Heere im selben Ort) oder das Heer des Claudius Nero schlagen. Wird Hasdrubal vernichtet, sinkt die Gunst in Karthago um 20.'},rew:{gold:300}},
   {t:'Akt IV · Rom oder Zama',txt:'Der junge Publius Cornelius Scipio hat Hispanien erobert und landet nun in Africa. Karthago ruft Hannibal nach Hause. Zwei Wege bleiben: Rom selbst angreifen, solange er noch in Italien steht, oder heimkehren und Scipio vor den Toren Karthagos schlagen. Die Entscheidung wiegt sechzehn Jahre Krieg.',g:{cond:'zama',txt:'Rom einnehmen oder Scipios Heer in Africa vernichten und Karthago halten.'},rew:{gold:500}}],
   end:{t:'Der Sieg Karthagos',txt:'Rom bittet um Frieden. Karthago beherrscht das westliche Mittelmeer, von Hispanien bis Sizilien. Hannibal ist fünfundvierzig, ein Sieger, dem viele in Karthago misstrauen. Was wird aus ihm?',opts:[
     {l:'Suffet in Karthago werden',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das Heer behalten',d:'Angriff +12 % für 40 Runden',fx:{atk:0.12}},{l:'Die Flotte neu bauen',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  rules:{noSubmit:{rom:'Rom oder Zama'}},
  hooks:{0:f=>{hnStart(f);},1:f=>{if(!atWar(f,'rom')){try{declareWar('rom',f,true);}catch(e){}}},
   8:f=>{const c=PI.tarraco!=null&&S.prov[PI.tarraco].owner===f?PI.tarraco:capitalOf(f);const a=scenArmy(f,c,[['cav','elef'],['spear','libyer'],['spear','libyer'],['sword','scutar'],['cav','numid'],['missile','balear']],'Hasdrubal Barkas');a.hasd=true;addLog('Hasdrubal bricht mit einem zweiten Heer nach Italien auf.',true,'info');try{hnHasdStart(a);}catch(e){console.warn('Hasdrubal',e);}},
   9:f=>{const p=PI.byzacena;const a=scenArmy('rom',p,[['sword','manipel'],['sword','manipel'],['sword','manipel'],['spear','socii'],['cav','numid'],['cav'],['missile']],'Scipio der Jüngere');a.scip=true;S.scen.flags.scip=1;S.prov[p][OWN()]='rom';addLog('Scipio landet in Africa und nimmt Byzacena.',true,'bad');try{hnWahlStart();}catch(e){console.warn('Wahl',e);}}},
  gold:(f)=>(S.scen.flags.abw||0)>=5&&S.armies.some(a=>a.f===f&&a.units.some(u=>u.v==='elef'))},
 karl:{n:'Karl der Große',sub:'Das Reich der Franken',ep:1,year:768,ypt:0.5,slot:'arverner',people:'frankenreich',turns:80,img:'hist_kaiser',
  desc:'768. König Pippin ist tot, seine Söhne Karl und Karlmann teilen das Frankenreich. Ringsum Sachsen, Langobarden, Basken, Mauren und Awaren. Am Ende dieses Weges steht eine Kaiserkrone in Rom.',
   win:'Karl stirbt im Januar 814 in Aachen und wird in seiner Kapelle begraben. Sein Sohn Ludwig erbt das Reich, doch unter den Enkeln zerfällt es. Aus den Teilen werden einmal Frankreich und Deutschland. Die Abschriften antiker Bücher aus seinen Schulen bewahren vieles, was sonst verloren wäre.',
   lose:'Das Frankenreich zerfällt, ehe es ein Kaiserreich werden kann. Sachsen, Langobarden und die Großen des eigenen Landes gehen ihre eigenen Wege. In den Klosterchroniken bleibt Karl einer von vielen Königen.',
  feats:['Wanderhof und Pfalzen','Königsboten','Heerbann','Mission oder Zwang','Reichsteilung beim Erbe','Neue Einheiten: Scara, Heerbann, Paladine, Sächsische Krieger, Langobardische Lanzenreiter, Baskische Bergkrieger'],
  own:{arverner:['parisier','carnuten','kaleter','lexovier','remer','nervier','treverer','atrebaten','ambianer','bellovaker','eburonen','ubier','chatten','piktonen','santonen','bituriger','lemoviker','arverner','tolosa'],
   belger:['haeduer','sequaner','lingonen','mandubier','allobroger','massalia','narbo','suebi','seealpen'],
   germanen:['sugambrer','cherusker','langobarden_g','chauken','nordalbingien'],boier:['vindeliker','noricum','raetien'],
   iberer:['pannonien','aquincum','jazygen','savia'],etrusker:['insubrien','cenomanen','taurini','ligurien','venetien','aemilia','arretium','etrurien','umbrien','hirpinien','samnium'],
   syrakus:['latium'],araber:['carpetaner','turdetaner','oretaner','edetaner','contestaner','belli','keltiberien','malaka','gades','ilergeten']},
  peopleOf:{arverner:'frankenreich',belger:'karlmann',germanen:'altsachsen',boier:'baiern',iberer:'awaren_k',etrusker:'langob_k',syrakus:'papst',araber:'cordoba'},
  armies:[{f:'arverner',p:'parisier',hero:'Karl',u:[['cav','scara'],['cav','scara'],['cav','paladin'],['spear','heerbann'],['spear','heerbann'],['sword','foeder'],['missile']]},
   {f:'arverner',p:'ubier',gen:'Graf Roland',u:[['cav','scara'],['spear','heerbann'],['spear','heerbann'],['missile']]},
   {f:'belger',p:'haeduer',gen:'Karlmann',u:[['cav','scara'],['spear','heerbann'],['spear'],['missile']]},
   {f:'germanen',p:'cherusker',gen:'Widukind',u:[['sword','sachs'],['sword','sachs'],['sword','sachs'],['spear'],['missile']]},
   {f:'etrusker',p:'insubrien',gen:'Desiderius',u:[['cav','langobr'],['cav','langobr'],['spear'],['sword'],['missile']]},
   {f:'iberer',p:'pannonien',u:[['cav','harch'],['cav','harch'],['cav'],['spear']]},{f:'araber',p:'belli',u:[['cav'],['sword'],['spear'],['missile','baske']]},
   {f:'boier',p:'vindeliker',gen:'Tassilo',u:[['cav'],['spear'],['sword']]}],
  allies:[['arverner','belger'],['arverner','syrakus']],wars:[['arverner','germanen']],cap:'parisier',
  reveal:['gallien_sued','gallien_mitte','gallien_nord','germ_west','germ_ost','it_nord','it_mitte','it_sued','pannonien','hisp_ost'],
  names:{ubier:['Ripuarien','Köln'],parisier:['Neustrien','Paris'],sugambrer:['Westfalen','Paderborn'],cherusker:['Engern','Eresburg'],langobarden_g:['Ostfalen','Bardowick'],vindeliker:['Baiern','Regensburg'],noricum:['Karantanien','Karnburg'],pannonien:['Awarenring','Der Ring'],aquitanien:['Aquitanien','Bordeaux'],insubrien:['Lombardei','Pavia'],latium:['Patrimonium Petri','Rom']},
  rules:{wanderhof:true},
  chapter:{t:'Karl der Große: Das Reich der Franken',txt:'Im Herbst 768 stirbt König Pippin, und das Frankenreich wird zwischen seinen Söhnen geteilt. Karl ist Mitte zwanzig, groß gewachsen, mit lauter Stimme und rastlos. Das Schreiben lernt er nie richtig, doch er umgibt sich mit den klügsten Köpfen seiner Zeit. Eine feste Hauptstadt hat er nicht: Wo der König reitet, da ist der Hof. Und er reitet viel.',steps:[
   {t:'Akt I · Aquitanien',txt:'Kaum ist Pippin begraben, erhebt sich Aquitanien. Herzog Hunald will das Joch der Franken abschütteln. Karl bittet seinen Bruder Karlmann um Hilfe. Doch der verweigert sie und kehrt mit seinem Heer um. Karl zieht allein über die Loire. Zwischen den Brüdern wächst ein Schweigen, das nicht mehr verschwinden wird.',g:{hold:['aquitanien','vasconen']},rew:{gold:250}},
   {t:'Akt I · Karlmanns Erbe',txt:'Im Dezember 771 stirbt Karlmann, kaum zwanzig Jahre alt. Seine Witwe Gerberga flieht mit den kleinen Söhnen über die Alpen zu König Desiderius, dem Langobarden. Die Großen aus Karlmanns Reichsteil kommen zu Karl und beugen das Knie. Er muss nur Ja sagen.',g:{cond:'karlmann',txt:'Über Karlmanns Reichsteil entscheiden.'},rew:{gold:0},choice:[
     {l:'Das ganze Reich übernehmen',d:'Alle Orte Karlmanns gehören dir, die Langobarden werden Feinde.',act:'karl_all'},{l:'Den Neffen ihr Erbe lassen',d:'Karlmanns Reich bleibt ein Verbündeter, Ordnung +1 für 20 Runden.',act:'karl_share'}]},
   {t:'Akt II · Pavia',txt:'Papst Hadrian ruft um Hilfe: König Desiderius bedroht Rom und hat Karlmanns Söhne aufgenommen. Karl zieht über den Mont Cenis. Neun Monate liegt sein Heer vor Pavia, bis Hunger die Stadt öffnet. Dann nennt sich Karl König der Franken und der Langobarden.',g:{hold:['insubrien']},rew:{gold:400,order:1}},
   {t:'Akt II · Die Sachsenkriege',txt:'Die Sachsen verehren ihre Götter unter freiem Himmel, an der Irminsul, einer heiligen Säule. Sie überfallen fränkische Dörfer und brennen Kirchen nieder. Karl lässt die Irminsul fällen. Doch ein westfälischer Adliger namens Widukind sammelt den Widerstand. Dreißig Jahre wird dieser Krieg dauern, der härteste von allen.',g:{any:[['sugambrer','cherusker','langobarden_g','chauken','nordalbingien'],4]},rew:{gold:400,atk:0.1}},
   {t:'Akt III · Roncesvalles',txt:'Arabische Statthalter aus dem Norden Hispaniens bitten Karl um Hilfe gegen den Emir von Córdoba. Er überschreitet die Pyrenäen und zieht nach Saragossa. Doch die Tore bleiben verschlossen. Auf dem Rückweg, im Tal von Roncesvalles, überfallen Basken die Nachhut. Dort fällt der Markgraf Roland, und mit ihm entsteht eine Legende. Erobere eine Stadt jenseits der Pyrenäen und komm heil zurück.',
    vo:'Arabische Statthalter aus dem Norden Hispaniens bitten Karl um Hilfe gegen den Emir von Córdoba. Er überschreitet die Pyrenäen und zieht nach Saragossa. Doch die Tore bleiben verschlossen. Auf dem Rückweg, im Tal von Roncesvalles, überfallen Basken die Nachhut. Dort fällt der Markgraf Roland, und mit ihm entsteht eine Legende.',g:{any:[['ilergeten','belli','tarraco','keltiberien'],1]},rew:{gold:300}},
   {t:'Akt III · Baiern',txt:'Herzog Tassilo von Baiern ist Karls Vetter und hat ihm Treue geschworen. Doch er verhandelt heimlich mit den Langobarden und den Awaren. Auf einer Reichsversammlung wird er angeklagt. Karl kann ihn mit Worten stürzen oder mit dem Schwert. Setze ihn ab, mit Einfluss oder mit Waffen.',
    vo:'Herzog Tassilo von Baiern ist Karls Vetter und hat ihm Treue geschworen. Doch er verhandelt heimlich mit den Langobarden und den Awaren. Auf einer Reichsversammlung wird er angeklagt. Karl kann ihn mit Worten stürzen oder mit dem Schwert.',g:{hold:['vindeliker']},rew:{gold:300}},
   {t:'Akt III · Der Awarenring',txt:'Hinter Erdwällen und Palisaden an der Donau, im Ring der Awaren, liegt ein Schatz aus zwei Jahrhunderten Raubzügen. Gold aus Konstantinopel, Silber aus Italien. Wer den Ring bricht, kann ein Reich damit bezahlen, Kirchen bauen und Getreue belohnen.',g:{hold:['pannonien']},rew:{gold:800}},
   {t:'Akt IV · Aachen',txt:'Karl wird älter, und das Reiten ermüdet ihn. In Aachen sprudeln warme Quellen, in denen er gern mit seinen Gefolgsleuten badet. Dort soll eine Pfalz entstehen, mit einer achteckigen Kapelle nach dem Vorbild von Ravenna und einer Schule, in der Alkuin aus York lehrt. Baue dort eine Pfalz mit Kapelle und Schule.',
    vo:'Karl wird älter, und das Reiten ermüdet ihn. In Aachen sprudeln warme Quellen, in denen er gern mit seinen Gefolgsleuten badet. Dort soll eine Pfalz entstehen, mit einer achteckigen Kapelle nach dem Vorbild von Ravenna und einer Schule, in der Alkuin aus York lehrt.',g:{build:['pfalz',2,'ubier']},rew:{rp:0.15,gold:200}},
   {t:'Akt IV · Weihnachten 800',txt:'Im Jahr 799 überfallen Gegner Papst Leo auf offener Straße in Rom. Er flieht zu Karl nach Paderborn. Karl zieht mit einem Heer nach Rom, um Ordnung zu schaffen. Am Weihnachtstag des Jahres 800 kniet er in Sankt Peter zum Gebet. Was dann geschieht, wird Europa für tausend Jahre prägen.',g:{cond:'kroenung',txt:'Mit einem Heer in Rom sein und die Lombardei halten.'},rew:{gold:500,order:2}},
   {t:'Akt IV · Das Erbe ordnen',txt:'Karl ist ein alter Mann geworden, sein Bart ist weiß. Nach fränkischem Brauch wird das Reich unter die Söhne geteilt. Doch Teilung hat schon einmal Bruder gegen Bruder gestellt. Soll das Reich zusammenbleiben, gegen den Brauch und gegen den Willen der Großen?',g:{cond:'erbe',txt:'Über das Erbe entscheiden.'},rew:{gold:0},choice:[
     {l:'Einen Erben bestimmen',d:'Das Reich bleibt ungeteilt. Der Adel murrt: Ordnung −1 für 10 Runden.',act:'erbe_eins'},{l:'Nach Brauch teilen',d:'Ein Drittel der Orte geht an einen Sohn, der dein Verbündeter wird.',act:'erbe_teilen'}]}],
   end:{t:'Imperator Augustus',txt:'Karl ist Kaiser der Römer. Sein Reich reicht von der Nordsee bis nach Rom, von der Elbe bis über die Pyrenäen. Boten, Grafen und Mönche halten es zusammen. Was soll bleiben, wenn er nicht mehr da ist?',opts:[
     {l:'Die Schulen fördern',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}},{l:'Die Marken sichern',d:'Garnison +25 % für 40 Runden',fx:{gar:0.25}},{l:'Das Reich verwalten',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{},
  gold:(f)=>!S.scen.flags.erbe_teilen&&S.turn-S.scen.t0<=65},
 wikinger:{n:'Wikinger',sub:'Von Lindisfarne nach Vinland',ep:1,year:793,ypt:0.5,slot:'nord',startGold:400,rules:{raidUpkeep:0.5,homeUpkeep:0.7,raidLoot:1.1,shield:25,noSubmit:{usa:'Wedmore'},holdConquest:1,raubzeit:{vol:['briten','usa','mogul','vijaya'],bis:3},marionette:{vol:['briten','mogul','vijaya'],ab:3},winterlager:1},people:'nordleute',turns:80,img:'naval_win',
  desc:'793. Ein Jarl aus Vestfold rüstet seine Langschiffe. Im Westen locken Klöster voller Silber, im Süden das Frankenreich, im Osten die Flüsse bis nach Miklagard. Eine Saga über zwei Jahrhunderte, von Lindisfarne bis Vinland.',
   win:'Die Wikingerzeit endet um das Jahr 1066. Die Nordmänner sind getauft, ihre Könige herrschen über Norwegen, Dänemark und Schweden. Ihre Nachfahren regieren als Normannen in England und Sizilien. In Neufundland fand man die Reste ihrer Häuser: Vinland war keine Erfindung.',lose:'Die Langschiffe kehren leer zurück, das Geschlecht verliert seine Gefolgsleute. Andere Jarle schreiben die Geschichte des Nordens. In keiner Saga wird dieser Name genannt.',
  feats:['Raubzüge mit Beute','Ruhm und Thing','Siedeln über See','Tribut im Frieden','Neue Einheiten: Bondi, Fyrd und vorhandene Huskarle, Berserker, Warägergarde'],
  own:{nord:['viken','vestland','gautar'],polen:['trondelag','haelsingland'],slawen:['kimbern','angeln','skane','seeland'],osmanen:['svear','ostgauten','smaland'],
   briten:['briganten','votadiner'],usa:['belgae_b','dumnonier','cantium','trinovanten'],mogul:['corieltauver','dobunner'],vijaya:['icener'],
   arverner:['parisier','carnuten','kaleter','lexovier','remer','nervier','treverer','atrebaten','ambianer','bellovaker','ubier','friesen','haeduer','sequaner','armorika']},
  peopleOf:{nord:'nordleute',polen:'jarl_lade',slawen:'daenen',osmanen:'sveakoenige',briten:'northumbria',usa:'wessex',mogul:'mercia',vijaya:'eastangles',arverner:'frankenreich'},
  armies:[{f:'nord',p:'viken',hero:'Ragnar Lodbrok',u:[['sword','husk'],['sword','husk'],['sword','berserker'],['spear','bondi'],['spear','bondi'],['missile']]},
   {f:'nord',p:'vestland',gen:'Björn Eisenseite',u:[['sword','husk'],['spear','bondi'],['spear','bondi'],['missile']]},
   {f:'polen',p:'trondelag',gen:'Håkon Jarl',u:[['sword','husk'],['spear','bondi'],['spear']]},{f:'slawen',p:'kimbern',gen:'Gudfred',u:[['sword','husk'],['sword','husk'],['spear','bondi'],['missile']]},
   {f:'briten',p:'briganten',u:[['spear','fyrd'],['spear','fyrd'],['sword'],['missile']]},{f:'usa',p:'belgae_b',gen:'Egbert',u:[['spear','fyrd'],['spear','fyrd'],['sword'],['cav'],['missile']]},
   {f:'mogul',p:'corieltauver',gen:'Offa',u:[['spear','fyrd'],['spear','fyrd'],['sword'],['missile']]},{f:'vijaya',p:'icener',gen:'Æthelberht',u:[['spear','fyrd'],['spear','fyrd'],['sword'],['missile']]},
   {f:'arverner',p:'parisier',gen:'Graf Odo',u:[['cav','scara'],['cav','scara'],['spear','heerbann'],['spear','heerbann'],['missile']]}],
  allies:[],wars:[['nord','briten']],cap:'viken',ports:['viken'],fleets:[{f:'nord',p:'viken',n:3,name:'Langschiffe'}],caps:{usa:'belgae_b',mogul:'corieltauver',vijaya:'icener',briten:'briganten'},
  reveal:['skandinavien','britannien','hibernia','gallien_nord','germ_west','germ_ost','baltikum','rus','orkney','hebriden','seeland','gotland'],
  names:{viken:['Vestfold','Kaupang'],vestland:['Hordaland','Avaldsnes'],briganten:['Northumbria','Jórvík'],belgae_b:['Wessex','Winchester'],dumnonier:['Dumnonia','Exeter'],cantium:['Kent','Canterbury'],trinovanten:['Essex','Lundenwic'],dobunner:['Hwicce','Worcester'],corieltauver:['Mercia','Tamworth'],icener:['East Anglia','Norwich'],votadiner:['Bernicia','Bamburgh'],silurer:['Powys','Mathrafal'],parisier:['Francia','Paris'],
   kaleter:['Seinemündung','Rouen'],laigin:['Laigin','Dyflin'],ilmen:['Holmgard','Nowgorod'],neurer:['Kænugard','Kiew']},
  chapter:{t:'Wikinger: Von Lindisfarne nach Vinland',kino:'intro',txt:'Die Höfe am Fjord sind klein, und die Söhne sind viele. Wer mehr will als ein Stück steinigen Acker, fährt im Sommer über das Meer. Die Langschiffe sind schnell, flach genug für Flüsse, und kein Küstenvolk sieht sie kommen. Doch Beute ist erst etwas wert, wenn sie zu Hause ist. Und Ruhm ist erst etwas wert, wenn die Skalden davon singen. Dies ist die Saga eines Geschlechts aus Vestfold.',steps:[
   {t:'Akt I · Lindisfarne',
    txt:'Im Juni 793 tauchen Segel vor der Insel Lindisfarne an der Küste Northumbrias auf. Dort steht ein Kloster ohne Mauern, voller Kelche, Schreine und Silber. Die Mönche halten die Fremden für Händler, bis die ersten Äxte fallen. In England wird man später schreiben, Drachen seien am Himmel erschienen. Deine Langschiffe liegen in Vestfold bereit: Tippe dein Heer an und wähle „Einschiffen“, schalte schon an Bord den Raubzug ein (Knopf „Raubzug“), segle mit der Flotte an die Küste von Bernicia, wo Lindisfarne liegt, und lande dort an. Ein Heer im Raubzug plündert, statt zu erobern, und zieht dann von Ort zu Ort. Lande nicht bei Jórvík: Die Stadt ist stark. In England wird nur geraubt: Erobern kannst du dort noch nicht.',
    vo:'Im Juni 793 tauchen Segel vor der Insel Lindisfarne an der Küste Northumbrias auf. Dort steht ein Kloster ohne Mauern, voller Kelche, Schreine und Silber. Die Mönche halten die Fremden für Händler, bis die ersten Äxte fallen. In England wird man später schreiben, Drachen seien am Himmel erschienen.',g:{cond:'beute',n:100,txt:'Beute im Wert von 100 Gold durch Plündern.'},rew:{order:1}},
   {t:'Akt I · Ruhm',img:'vk_kap_raubzeit',txt:'Ein Jarl ist so viel wert wie sein Ruf. Jeder Sommer bringt neue Fahrten: nach Irland, auf die Inseln, an die Mündungen der Flüsse. Wer reich zurückkehrt, findet Männer für das nächste Jahr. Wer leer zurückkehrt, rudert bald für einen anderen. Solange du in England nur raubst, kannst du dort keinen Ort erobern; Franken, Schotten und Iren sind frei.',g:{cond:'beute',n:400,txt:'Insgesamt 400 Gold Beute.'},rew:{atk:0.05}},
   {t:'Akt I · Das Thing',img:'vk_kap_thronstreit',txt:'Einmal im Jahr treffen sich die freien Männer auf dem Thing. Dort wird Recht gesprochen, Streit geschlichtet und manchmal ein König ausgerufen. Mit genug Ruhm und genug Silber für Geschenke folgen die Jarle eines Tages nicht mehr nur sich selbst.',g:{cond:'ruhm',n:60,txt:'Ruhm 60 erreichen (Siege, Eroberungen, Beute).'},rew:{gold:300}},
   {t:'Akt II · Das große Heer',year:865,img:'vk_kap_jorvik',kino:'k2',
    txt:'Die Zeit der schnellen Überfälle ist vorbei. Ein großes Heer setzt nach England über, um zu bleiben. Es nimmt die Stadt York, die man nun Jórvík nennt, und überwintert in fremdem Land. Die Könige der Angelsachsen zahlen Danegeld, damit die Nordmänner weiterziehen. Doch sie kommen wieder. Ivar und Halfdan landen mit einem zweiten Heer vor East Anglia: Du führst jetzt zwei Heere, und ab jetzt darfst du in England erobern, außer in Wessex. Fällt eine Hauptstadt, kannst du einen Marionettenkönig einsetzen.',
    g:{hold:['briganten']},rew:{gold:400}},
   {t:'Akt II · Landnahme',year:876,ki:0,vkey:'wikinger_landnahme',img:'vk_kap_landnahme',
    txt:'876. Das große Heer hat England nicht erobert, aber aufgebrochen. Halfdan teilt Northumbria unter seinen Männern auf, und sie pflügen das Land und bauen Höfe. Aus Kriegern werden Bauern. Wer bleiben will, braucht mehr als Schwerter: ein Lager, Höfe, Frauen und Kinder. Plündere in England mindestens dreimal, halte dort ein Heer in einem eigenen Ort und siedle dort. Nach sechs Runden wird aus dem Lager eine Siedlung. Später, wenn dein Hof in einem Heimat-Ort sitzt, kannst du dort „Die Heimat verlegen“ wählen und entscheiden, was aus dem alten Land im Norden wird.',
    vo:'876. Das große Heer hat England nicht erobert, aber aufgebrochen. Halfdan teilt Northumbria unter seinen Männern auf, und sie pflügen das Land und bauen Höfe. Aus Kriegern werden Bauern. Wer bleiben will, braucht mehr als Schwerter: ein Lager, Höfe, Frauen und Kinder.',g:{cond:'landnahme',
    txt:'In England mindestens dreimal plündern, mit einem Heer in einem eigenen Ort „Hier siedeln – Landnahme“ wählen und sechs Runden bis zur Siedlung warten.'},rew:{gold:300,order:1}},
   {t:'Akt II · Wedmore',year:878,ki:0,img:'vk_kap_burhbau',edGate:1,
    txt:'878. Mitten im Winter überfällt das Heer der Dänen den Königshof von Chippenham, wo Alfred das Fest feiert. Wessex ist unvorbereitet, und seine Hauptstadt ist in diesem Winter leicht zu nehmen. Doch Alfred flieht mit wenigen Getreuen in die Sümpfe von Athelney und ruft von dort den Fyrd von Somerset, Wiltshire und Hampshire. Im Frühjahr steht sein Heer bei Edington. Nutze den Winter und stell dich dann der Schlacht. Danach entscheidest du, wie es mit Wessex weitergeht.',
    vo:'878. Mitten im Winter überfällt das Heer der Dänen den Königshof von Chippenham, wo Alfred das Fest feiert. Wessex ist unvorbereitet. Doch Alfred flieht mit wenigen Getreuen in die Sümpfe von Athelney und ruft von dort den Fyrd von Somerset, Wiltshire und Hampshire. Im Frühjahr steht sein Heer bei Edington.',g:{cond:'choice',flag:'wedmore',txt:'Alfreds Heer bei Edington stellen, dann über Wedmore entscheiden.'},
    rew:{gold:0},
    w:{txt:'878. König Alfred von Wessex schlägt das Heer des Dänenkönigs Guthrum bei Edington. Guthrum bittet um Frieden und lässt sich taufen, Alfred selbst wird sein Pate. Im Vertrag von Wedmore teilt man das Land: Im Osten und Norden gilt dänisches Recht, das Danelag. Doch die alten Jarle murren. Wie hältst du es mit dem Glauben?',
     vo:'878. König Alfred von Wessex schlägt das Heer des Dänenkönigs Guthrum bei Edington. Guthrum bittet um Frieden und lässt sich taufen, Alfred selbst wird sein Pate. Im Vertrag von Wedmore teilt man das Land: Im Osten und Norden gilt dänisches Recht, das Danelag. Doch die alten Jarle murren.',vkey:'wikinger_wedmore',
     txtWon:'878. Bei Edington ist das Heer von Wessex geschlagen. Alfred hat den Fyrd verloren, sein Königreich liegt offen vor dir. In den Sagen ging dieser Tag anders aus: Guthrum musste sich taufen lassen. Hier kannst du Wessex den Frieden diktieren. Wie nutzt du den Sieg?',choice:[
     {l:'Die Taufe annehmen',d:'Frieden und bessere Beziehungen zu den Christen, Beute ×0,8. Ordnung −1 im Kernland (10 Runden), Thronstreit wahrscheinlicher. Danelag-Vertrag: 12 Runden Frieden mit Wessex, Grenze an der Watling Street.',act:'wedmore_tauf'},{l:'Den alten Göttern treu bleiben',d:'Ruhm +15, Ordnung +1 im Kernland (10 Runden). Die Christen werden kühler. Danelag-Vertrag: 12 Runden Frieden mit Wessex, Grenze an der Watling Street.',act:'wedmore_treue'}],
     extra:{l:'Wessex unterwerfen',d:'Alternativgeschichte: Wessex wird dein Vasall und zahlt Tribut. Ruhm +25. Es gibt keinen Danelag-Vertrag, das Land bleibt, wie es ist.',act:'wedmore_unterwerfen'}}},
   {t:'Akt II · Normandie',year:911,ki:6,img:'vk_kap_normandie',txt:'Im Jahr 911 lässt der Frankenkönig Karl dem Nordmann Rollo ein Angebot machen. Er soll Land an der Mündung der Seine erhalten, als Lehen, wenn er sich taufen lässt und den Fluss gegen andere Nordmänner schützt. Aus Räubern könnten Herzöge werden.',g:{cond:'choice',flag:'normandie',txt:'Über das Angebot entscheiden.'},rew:{gold:0},choice:[
     {l:'Das Lehen annehmen',d:'Seinemündung und Lexovier werden dein, Frieden mit den Franken.',act:'normandie_ja'},{l:'Weiter plündern',d:'400 Gold Beute, Krieg mit den Franken bleibt.',act:'normandie_nein'}]},
   {t:'Akt III · Miklagard',year:950,ki:8,img:'vk_kap_miklagard',kino:'k5',txt:'Am Ende des Ostwegs liegt Miklagard, die große Stadt, die die Griechen Konstantinopel nennen. Ihre Mauern sind höher als alles im Norden, ihr Kaiser trägt Purpur. Er zahlt Nordmännern viel Gold, wenn sie seine Leibwache werden. Andere kommen nur, um Pelze, Wachs und Sklaven gegen Seide und Silber zu tauschen.',g:{cond:'choice',flag:'miklagard',txt:'Über den Dienst in Miklagard entscheiden.'},rew:{gold:0},choice:[
     {l:'In die Warägergarde eintreten',d:'Zwei Einheiten Warägergarde und 400 Gold',act:'mikla_garde'},{l:'Nur handeln',d:'Steuern +10 % für 30 Runden',act:'mikla_handel'}]},
   {t:'Akt IV · Vinland',year:1000,ki:10,img:'vk_kap_vinland',kino:'k6',txt:'Leif, der Sohn Eriks, erzählt von einem Land jenseits von Grönland, mit Wäldern, Lachs und wildem Wein. Er nennt es Vinland. Niemand weiß, wie weit es reicht und wer dort lebt. Eine Fahrt dorthin ist die kühnste, die ein Nordmann wagen kann.',g:{cond:'choice',flag:'vinland',txt:'Die Fahrt nach Vinland wagen (400 Gold, mit Island und Grönland 700 Gold).'},rew:{gold:0},choice:[
     {l:'Nach Vinland fahren (400 Gold)',d:'Die kühnste Fahrt der Saga. Ruhm +30.',act:'vinland'},
     {l:'Erst Island und Grönland besiedeln, dann nach Vinland (700 Gold)',d:'Siedler gründen Höfe auf Island und in Grönland, danach segelt ein Langschiff nach Westen. Ruhm +50.',act:'vinland_island'},{l:'Noch warten',d:'Du kannst später über den Geschichte-Knopf entscheiden.',act:'warten'}]}],
   end:{t:'Saga',img:'vk_kap_heimkehr',txt:'Die Skalden versammeln sich in der Halle und stimmen ihre Lieder an. Zwei Jahrhunderte Fahrten, Kämpfe und Handel sollen zu einer Saga werden. Was soll sie erzählen?',opts:[
     {l:'Vom König des Nordens',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Vom Schrecken der Küsten',d:'Angriff +12 % für 40 Runden',fx:{atk:0.12}},{l:'Vom Händler zwischen den Welten',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  christ:['briten','usa','mogul','vijaya','arverner'],
  hooks:{0:f=>{addLog('Die Nachbarn kennen dich noch nicht: In den ersten 25 Runden erklärt dir kein Reich neu den Krieg. Dein Heer kostet im Feindesland und auf See nur halben Sold.',true,'info');},3:f=>{for(const id of ['trondelag','haelsingland']){const i=PI[id];if(i!=null){S.prov[i][OWN()]=f;}}S.armies.filter(a=>a.f==='polen').forEach(a=>{a.f=f;});try{S.fac.polen.alive=false;}catch(e){
   }addLog('Das Thing hat entschieden: Die Jarle von Lade folgen dir als König.',true,'good');try{wikGrossesHeer(f);}catch(e){console.warn('Großes Heer',e);}},4:f=>{try{wikAlfred();}catch(e){console.warn('Alfred',e);}},5:f=>{try{wikStep5();}catch(e){console.warn('Wedmore-Phase',e);}}},
  gold:(f)=>(S.scen.flags.beute||0)>=1500&&S.scen.flags.vinland}
});
Object.assign(SC_COND,{});
