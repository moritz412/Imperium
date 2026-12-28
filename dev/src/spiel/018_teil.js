/* ===== v234 (H1): Hannibal Paket 1 – Akt I Hispanien, gesperrte falsche Wege, Elefanten-Regeln =====
   Alles Szenariospezifische gilt nur, solange die Hannibal-Geschichte läuft (hnOn). Die Elefanten-Regeln Schrecken und Panik (eleFx, elePanic)
   gelten in der berechneten Schlacht allgemein, maßvoll; die Kälte (hnKaelte) nur in der Geschichte. Zustand nur in S.scen.flags (hn_*) und
   an den Heeren (a.hnRhone, a.hnHanno): alte Spielstände laden ohne Umrechnung. */
// Bildwahl: der erste Schlüssel, zu dem ein Bild vorhanden ist, gewinnt (wie WIK_IMG).
// TODO Job 40: Die Hannibal-Bilder (hn_*) liegen noch auf dem PC. Sobald sie im Bildpaket sind, nur die Schlüssel hn_u_* in IMGLIB eintragen;
// hier ist nichts mehr zu tauschen, die Rückfallbilder dahinter bleiben als Sicherheit.
const HN_IMG={sagunt:['hn_u_sagunt','siege'],besatzung:['hn_u_besatzung','sc_hannibal','ev_soeldner'],landung:['hn_u_landung','naval_win','ev_ueberfall'],
  rhone:['hn_kap_rhone','hn_u_rhone','sc_hannibal','naval_win'],floss:['hn_u_floss','hn_kap_rhone','naval_win'],seeweg:['hn_u_seeweg','naval_lose','ev_lost'],
  rom:['hn_u_rom','siege','ev_conq'],elefant:['hn_u_elefant','battle_win'],
  // H2 (Job 40 fehlt noch): Rückfall bevorzugt karthagische Motive (sc_hannibal zeigt Elefanten im Schnee), keine römischen Bilder
  route:['hn_ps_route','sc_hannibal','ev_feldherr'],berg:['hn_k2_bergstaemme','ev_ueberfall','sc_hannibal'],fuehrer:['hn_ps_haeuptling','ev_feldherr','sc_hannibal'],
  fels:['hn_k2_fels','ev_feuer','sc_hannibal'],lawine:['hn_ps_lawine','sc_hannibal','ev_lost'],frost:['hn_ps_frost','sc_hannibal','ev_krank'],
  absturz:['hn_ps_absturz','sc_hannibal','ev_lost'],vorraete:['hn_ps_vorraete','ev_seuche','sc_hannibal'],poebene:['hn_k2_poebene','hn_k2_elefanten','sc_hannibal','battle_win'],
  trebia:['hn_kap_trebia','hn_sf_trebia','battle_win'],trasimene:['hn_kap_trasimene','hn_sf_trasimene','battle_win']};
function hnImg(k){const L=HN_IMG[k]||[];for(const x of L){try{if(heroImg(x,0,false))return x;}catch(e){}}return L[L.length-1]||'ev_thron';}
const hnOn=()=>{try{return!!(S&&S.scen&&!S.scen.over&&S.scen.id==='hannibal'&&!S.mp);}catch(e){return false;}};
const hnFl=()=>(S.scen.flags=S.scen.flags||{});
const hnIsEle=u=>!!(u&&u.v&&/^elef/.test(u.v));
const hnEleN=a=>a?a.units.filter(hnIsEle).length:0;
const hnReg=pi=>PROV_DEF[pi].reg;
const hnHisp=pi=>/^hisp_/.test(hnReg(pi));
const HN_ITALY=new Set(['it_nord','it_mitte','it_sued']);
const HN_FAR=new Set(['gallien_sued','gallien_mitte','gallien_nord','it_nord','it_mitte','it_sued']);
const HN_STEP_ROM=6,HN_STEP_SEE=8;// Akt III (Cannae) und Akt IV (Nachschub): ab hier ist Rom angreifbar bzw. der Seeweg offen
const HN_TXT_SEE='Rom beherrscht das Meer. Der Weg nach Italien führt über die Alpen.';
const HN_TXT_HEIM='Du hast Rom gewählt. Die Heimkehr ist abgeschnitten: Wer jetzt nach Africa zurückfährt, gibt den Krieg gegen Rom auf.';
const HN_TXT_RHONE_VOLK=pi=>pi===PI.vocontier?'die Vocontier':'die Volcae';

/* ---- Start: Sagunt und Rom befestigen, Scipio-Vater benennen ---- */
function hnStart(f){try{const ed=PI.edetaner,lat=PI.latium;
  if(ed!=null){const P=S.prov[ed];P.b.walls=Math.max(P.b.walls||0,3);P.gar=Math.max(P.gar||0,26);}
  if(lat!=null){const P=S.prov[lat];P.b.walls=Math.max(P.b.walls||0,3);P.gar=Math.max(P.gar||0,34);}
  addLog('Sagunt liegt hinter hohen Mauern, mit großer Garnison. Wer die Stadt einschließt, bringt den Krieg mit Rom: Die Schuld trägt dann Hannibal.',true,'info');}catch(e){console.warn('Hannibal Start',e);}}

/* ---- Schritt 1: Kriegserklärung Roms beim Beginn der Belagerung von Sagunt ---- */
function hnSiegeBegin(a,ti){try{if(!hnOn()||!a||a.f!==S.player||ti!==PI.edetaner)return;const F=hnFl();if(F.hn_krieg)return;F.hn_krieg=S.turn;
  if(!atWar(a.f,'rom'))declareWar('rom',a.f,true);
  addLog('Hannibal schließt Sagunt ein. Rom, Sagunts Bundesgenosse, erklärt Karthago den Krieg. Die Kriegsschuld liegt bei Hannibal.',true,'bad');
  const s=stState(a.f);if(s){s.q=s.q||[];s.q.push({k:'hn',id:'sagunt'});}}catch(e){console.warn('Sagunt',e);}}

/* ---- Gesperrte Wege mit Grund ---- */
function hnSeaLock(a,pi){try{if(hnOn()&&a&&a.f===S.player&&hnFl().hn_wahl==='rom'&&hnReg(pi)===hnReg(PI.karthago))return HN_TXT_HEIM;if(!hnOn()||!a||a.f!==S.player||!HN_ITALY.has(hnReg(pi)))return null;if(scenStepI()>=HN_STEP_SEE||(hnFl().hn_seeOk&&hnReg(pi)==='it_sued'))return null;return HN_TXT_SEE;}catch(e){}return null;}
/* v238: Roms KI landet nicht in Karthagos Heimat (Africa), solange Hannibal unterwegs ist (bis Akt IV; dort landet Scipio per Skript) – sonst fiel die Hauptstadt in Runde 12–15 */
// v241: In der Hannibal-Geschichte greifen fremde KI-Reiche (Epirus, Makedonien …) Roms Italien vor Akt IV nicht an – Italien ist Hannibals Bühne (Prüfbericht: Epirus nahm Tarent schon in Runde 8)
function hnNoIt(f,o,j){if(scenSchon(f,j))return true;if(rmOn()&&/^it_/.test(PROV_DEF[j].reg)&&!RM_ITAL.includes(f))return true;if(rmOn()&&f!=='karthago'&&(j===PI.messana||j===PI.lilybaeum))return true;try{return o==='rom'&&f!=='rom'&&f!==S.player&&hnOn()&&scenStepI()<HN_STEP_SEE&&HN_ITALY.has(hnReg(j));}catch(e){return false;}}
function hnNoLand(j){try{return hnOn()&&scenStepI()<HN_STEP_SEE&&hnReg(j)===hnReg(PI.karthago);}catch(e){return false;}}
function hnLockModal(a,pi,why){const hm=why===HN_TXT_HEIM;showModal(`${heroOr(hnImg('seeweg'),'ev_lost',S.turn)}<h2>${hm?'Es gibt keinen Weg zurück':'Der Seeweg ist versperrt'}</h2><p class="sub">${esc(a.name)} vor ${esc(isKnown(pi)?PROV_DEF[pi].name:'der Küste')}</p><p>${esc(why)}</p><p class="note">${hm?'Du hast dich für den Angriff auf Rom entschieden. Karthago muss sich ohne Hannibal halten.':'Rom hält die Häfen und die See. Erst wenn Karthago selbst Schiffe schicken kann, ändert sich das.'}</p>`,[{label:'Verstanden',cls:'primary'}]);}
function hnRomLage(a,pi){const P=S.prov[pi],rom=S.armies.filter(x=>x.f==='rom'&&x.units.length&&!x.boat),un=rom.reduce((s,x)=>s+x.units.length,0);let r=1;try{const cx=startAttackCtx(a,pi);r=cx.res.att/Math.max(1,cx.res.def);}catch(e){}
  const lage=r>1.5?'der Sieg liegt in Reichweite':r>1.15?'die Aussichten sind gut':r>0.9?'der Ausgang ist offen':r>0.65?'ein riskantes Wagnis':r>0.33?'kaum zu gewinnen':r>0.18?'fast aussichtslos':'aussichtslos';
  const w=P.b.walls||0;return`Rom hat noch ${rom.length} ${rom.length===1?'Heer':'Heere'} im Feld (${un} Einheiten), ${P.gar} Mann Bürgerheer in der Stadt und ${w>=3?'starke':w>=1?'feste':'schwache'} Mauern – ${lage}.`;}
function hnRomGate(a,pi,go){if(pi!==PI.latium||scenStepI()>=HN_STEP_ROM||a._hnRom===S.turn)return false;
  showModal(`${heroOr(hnImg('rom'),'siege',S.turn)}<h2>Angriff auf Rom?</h2><p class="sub">${esc(a.name)} vor Latium</p><p>${esc(hnRomLage(a,pi))}</p><p class="note">Rom ist noch nicht verwundbar. Erst wenn seine Heere in Italien gebrochen sind (Cannae), öffnen sich die Tore. Bis dahin kostet ein Sturm auf die Stadt das Heer.</p>`,
    [{label:'Abbrechen',fn:()=>{toast(`${a.name} hält Stellung`);refresh();}},{label:'Trotzdem angreifen',fn:()=>{a._hnRom=S.turn;go();}}]);return true;}

/* ---- Besatzung zurücklassen (erstes Betreten jenseits der Pyrenäen) ---- */
function hnBase(){const f=S.player;for(const id of['tarraco','ilergeten','ilerkavonen','edetaner']){const i=PI[id];if(i!=null&&S.prov[i].owner===f)return i;}const c=PI.contestaner;return c!=null&&S.prov[c].owner===f?c:capitalOf(f);}
function hnLandProv(){const f=S.player,b=hnBase();if(b!=null&&S.prov[b].owner===f&&b!==capitalOf(f))return b;return PI.tarraco!=null?PI.tarraco:b;}
function hnHannoPick(a){const pick=[];for(const r of['missile','sword','spear']){const u=a.units.find(x=>x.r===r&&!hnIsEle(x)&&!pick.includes(x));if(u)pick.push(u);}
  for(const u of a.units){if(pick.length>=3)break;if(u.r!=='cav'&&!hnIsEle(u)&&!pick.includes(u))pick.push(u);}return pick.slice(0,3);}
function hnHeimPick(a){return a.units.filter(u=>u.r!=='cav'&&!hnIsEle(u)).sort((x,y)=>(x.men*(1+(x.xp||0)/400))-(y.men*(1+(y.xp||0)/400))).slice(0,2);}
function hnBesatzOpts(a){const bp=hnBase(),bn=bp!=null?(PROV_DEF[bp].city||PROV_DEF[bp].name):'Hispanien';
  const okA=a.units.length>=6&&hnHannoPick(a).length===3&&bp!=null&&bp!==capitalOf(S.player)&&hnHisp(bp),okC=a.units.length>=5&&hnHeimPick(a).length===2;
  return[{k:'a',label:'Hanno bleibt mit 3 Einheiten',ok:okA,desc:okA?`Hanno hält ${bn} nördlich des Ebro, hebt Küstenwachen aus (Garnison mindestens 15) und sichert den Rückweg. Landet Rom, wird es dort meist abgewehrt. Das Heer wird um 3 Einheiten kleiner.`:'Dafür fehlen Fußtruppen: Es müssen 3 Einheiten bleiben können und mindestens 3 weiterziehen.'},
    {k:'b',label:'Alle ziehen mit',ok:true,desc:`Das stärkste Heer für den Marsch. Hispanien bleibt offen: Rom landet ungehindert und nimmt sich ${bn}.`},
    {k:'c',label:'Unwillige Iberer heimschicken',ok:okC,desc:okC?'−2 Einheiten. Der Rest folgt williger (Erfahrung +40), der Sold sinkt. Hispanien bleibt offen wie bei „Alle ziehen mit“.':'Dafür sind zu wenige Einheiten im Heer.'}];}
function hnBesatzDo(a,k,auto){const F=hnFl(),f=S.player;if(F.hn_besatz||!a)return null;let m='';
  if(k==='a'&&hnBesatzOpts(a)[0].ok){const pick=hnHannoPick(a),T=hnBase();a.units=a.units.filter(u=>!pick.includes(u));
    const h=scenArmy(f,T,[],'Hanno');h.units=pick;h.name='Hannos Heer';h.hnHanno=1;h.mp=maxMP(h);S.prov[T].gar=Math.max(S.prov[T].gar||0,15);F.hn_besatz='a';
    m=`Hanno bleibt mit 3 Einheiten in ${PROV_DEF[T].city||PROV_DEF[T].name} zurück.`;addLog(m+' Er hebt Küstenwachen aus (Garnison mindestens 15), sichert den Rückweg und hält Hispanien.',true,'good');}
  else if(k==='c'&&hnBesatzOpts(a)[2].ok){const pick=hnHeimPick(a);a.units=a.units.filter(u=>!pick.includes(u));for(const u of a.units)u.xp=(u.xp||0)+40;F.hn_besatz='c';
    m='Zwei Einheiten gehen heim, der Rest folgt williger.';addLog('Unwillige Iberer ziehen heim: −2 Einheiten, die übrigen sind entschlossener (Erfahrung +40), der Sold sinkt. Hispanien bleibt offen.',true,'info');}
  else{F.hn_besatz='b';m='Alle ziehen mit.';addLog(auto?'Das ganze Heer ist über die Pyrenäen gezogen. Hispanien bleibt ungeschützt.':'Alle ziehen mit über die Pyrenäen. Hispanien bleibt ungeschützt.',true,'info');}
  F.hn_besatzT=S.turn;return m;}
function hnBesatzShow(a,go){const O=hnBesatzOpts(a);
  showModal(`${heroOr(hnImg('besatzung'),'ev_feldherr',S.turn)}<p class="eyebrow" style="margin:0 0 6px">Akt I · Über die Pyrenäen</p><h2>Wer bleibt in Hispanien?</h2><p class="sub">${esc(a.name)} · ${fmtYear(S.year)}</p><p>Vor dem Heer liegen die Pyrenäen, hinter ihm Hispanien. Rom rüstet Schiffe und wird bald im Rücken landen. Entscheide, wer mitkommt.</p>
    <div class="list" style="margin-top:12px">${O.map(o=>`<button class="rcard evopt" data-hn="${o.k}"${o.ok?'':' disabled'}><b>${esc(o.label)}</b><small>${esc(o.desc)}</small></button>`).join('')}</div>`,[]);noX();
  document.querySelectorAll('#dialog [data-hn]').forEach(b=>b.onclick=()=>{if(b.disabled)return;closeModal();const m=hnBesatzDo(a,b.dataset.hn);AUDIO.sfx('horn');if(m)toast(m);refreshOwnership();refresh();go();});}

/* ---- Rhone-Übergang ---- */
function hnRhoneDo(a,pi,k,auto){const F=hnFl();if(F.hn_rhone||!a)return null;F.hn_rhone=S.turn;a.hnRhone={to:pi,t:S.turn};let m='';
  if(k==='floss'){a.mp=0;m='Flöße werden gebaut. Das Heer setzt in der nächsten Runde über, die Elefanten sind sicher.';addLog('Hannibal lässt Flöße bauen und mit Erde bedecken. Die Elefanten gehen ruhig an Bord; übergesetzt wird in der nächsten Runde.',true,'good');}
  else{let n=0,lost=0;for(const u of a.units){if(!hnIsEle(u)||Math.random()>=0.5)continue;const d=Math.round(u.men*0.3);u.men=Math.max(1,u.men-d);n++;lost+=d;}
    m=n?`Im Strom gehen Elefanten verloren (${n} ${n===1?'Einheit':'Einheiten'}, ${lost} Tiere und Treiber).`:'Alle Elefanten kommen unversehrt hinüber.';addLog(auto?`Das Heer hat die Rhone ohne Flöße gequert. ${m}`:`Das Heer setzt sofort über. ${m}`,true,n?'bad':'good');}
  return m;}
function hnRhoneShow(a,pi,go){const volk=HN_TXT_RHONE_VOLK(pi),O=[{k:'floss',label:'Flöße bauen',desc:'1 Runde Wartezeit: Das Heer bleibt stehen. Die Elefanten kommen sicher hinüber.'},{k:'sofort',label:'Sofort übersetzen',desc:'Keine Wartezeit, aber jede Elefanten-Einheit hat 50 % Risiko, 30 % ihrer Männer im Strom zu verlieren.'}];
  showModal(`${heroOr(hnImg('rhone'),'battle_win',S.turn)}<p class="eyebrow" style="margin:0 0 6px">Akt I · Die Rhone</p><h2>Der Strom ist breit</h2><p class="sub">${esc(a.name)} vor ${esc(PROV_DEF[pi].name)} · ${fmtYear(S.year)}</p><p>Am anderen Ufer warten ${volk}. Die Elefanten scheuen das Wasser.</p>
    <div class="list" style="margin-top:12px">${O.map(o=>`<button class="rcard evopt" data-hn="${o.k}"><b>${esc(o.label)}</b><small>${esc(o.desc)}</small></button>`).join('')}</div>
    <p class="note">Danach steht ${volk} im Kampf: Der Plan „Umfassung“ gibt dann +10 % zusätzlich, weil Hanno flussaufwärts quert und in den Rücken fällt.</p>`,[]);noX();
  document.querySelectorAll('#dialog [data-hn]').forEach(b=>b.onclick=()=>{closeModal();const k=b.dataset.hn,m=hnRhoneDo(a,pi,k);AUDIO.sfx(k==='floss'?'click':'horn');if(m)toast(m);refresh();if(k!=='floss')go();});}

/* ---- Torwächter in orderMove: liefert true, wenn ein Fenster geöffnet wurde (das Fenster ruft danach go() auf) ---- */
function hnGate(a,pi,go){try{if(!hnOn()||!a||a.f!==S.player||a.boat)return false;const F=hnFl();
  if(!F.hn_besatz&&S.scen.hero===a.id&&hnHisp(a.p)&&hnReg(pi)==='gallien_sued'){hnBesatzShow(a,go);return true;}
  if(!F.hn_rhone&&hnEleN(a)&&(pi===PI.narbo||pi===PI.vocontier||pi===PI.allobroger)){hnRhoneShow(a,pi,go);return true;}
  if(!F.hn_pass&&!a.hnPick&&S.scen.hero===a.id&&HN_PASSID.has(PROV_DEF[pi].id)){hnRouteShow(a,pi,go);return true;}
  if(hnRomGate(a,pi,go))return true;}catch(e){console.warn('Hannibal-Tor',e);}return false;}

/* ---- Landung der Scipionen (Gegner-Drehbuch Akt I) ---- */
const HN_SCIPIO=[['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']];
function hnLanding(){const F=hnFl(),f=S.player;if(F.hn_landung)return;F.hn_landung=S.turn;const T=hnLandProv();if(T==null)return;
  const P=S.prov[T],nm=PROV_DEF[T].city||PROV_DEF[T].name,hanno=armiesAt(T).some(x=>x.f===f&&x.hnHanno&&x.units.length);
  if(!atWar(f,'rom'))try{declareWar('rom',f,true);}catch(e){}
  const a=scenArmy('rom',T,HN_SCIPIO,'Gnaeus Cornelius Scipio');a.name='Heer der Scipionen';a.hnScip=1;a._land=true;let res=null,out='abgewehrt';
  try{res=resolveAttack(a,T);}catch(e){console.warn('Landung',e);}delete a._land;
  if(res&&res.captured)out='gefallen';else if(res&&res.siegeStarted)out='belagert';
  else{S.armies=S.armies.filter(x=>x!==a);}// Die Landung ist gescheitert: die Überlebenden segeln ab
  F.hn_scipio=out;
  addLog(out==='gefallen'?`Gnaeus und Publius Scipio landen bei Emporion mit 5 Einheiten und nehmen ${nm}.`:out==='belagert'?`Gnaeus und Publius Scipio landen bei Emporion, schlagen die Verteidiger und belagern ${nm}.`:`Gnaeus und Publius Scipio landen bei Emporion. ${hanno?'Hanno':'Die Garnison von '+nm} wirft sie ins Meer zurück.`,true,out==='abgewehrt'?'good':'bad');
  const s=stState(f);if(s){s.q=s.q||[];s.q.push({k:'hn',id:'landung',out,pn:nm,hanno});}try{refreshOwnership();}catch(e){}}

/* ---- Kälte (nur Hannibal-Geschichte): Winter in Gebirge und Norditalien kosten Elefanten ---- */
function hnKaelte(){if(season()!==3)return;const f=S.player;
  for(const a of S.armies){if(a.f!==f||a.boat||!a.units.length||!hnEleN(a))continue;const id=PROV_DEF[a.p].id;let cold=PASSES.has(id)||hnReg(a.p)==='it_nord';if(!cold)try{cold=pter(a.p)==='mountain';}catch(e){}if(!cold)continue;
    let n=0;for(const u of a.units){if(!hnIsEle(u)||Math.random()>=0.2)continue;u.men=Math.max(0,u.men-Math.max(1,Math.round(unitStat(a.f,u.r,u.v).men/12)));n++;}
    if(n){a.units=a.units.filter(u=>u.men>0);addLog(`Kälte in ${PROV_DEF[a.p].name}: ${n===1?'Ein Elefant erfriert':n+' Elefanten erfrieren'} (${a.name}).`,true,'bad');}}}

/* ---- Runde der Geschichte ---- */
function hnRound(){try{rmRound();}catch(e){console.warn('Republik',e);}if(!hnOn())return;const Z=S.scen,F=hnFl(),f=S.player;
  const h=S.armies.find(x=>x.id===Z.hero&&x.f===f&&x.units.length&&!x.boat);
  if(h){const r=hnReg(h.p);// Rückfall: Heer ist ohne Angriffsdialog (verbündetes oder eigenes Land) über die Pyrenäen bzw. an die Rhone gelangt
    if(!F.hn_besatz&&HN_FAR.has(r))hnBesatzDo(h,'b',true);
    if(!F.hn_rhone&&hnEleN(h)&&(h.p===PI.narbo||h.p===PI.vocontier||h.p===PI.allobroger))hnRhoneDo(h,h.p,'sofort',true);}
  for(const a of S.armies)if(a.hnRhone&&(S.turn>a.hnRhone.t+8||(a.p===a.hnRhone.to&&S.prov[a.p].owner===a.f)))delete a.hnRhone;
  if(!F.hn_landung){const due=F.hn_besatzT!=null?Math.max(Z.t0+5,F.hn_besatzT+2):Z.t0+15;
    if(S.turn>=due)hnLanding();else if(S.turn===due-1&&!F.hn_warn){F.hn_warn=1;addLog('Späher melden römische Schiffe vor der Küste Hispaniens.',true,'bad');}}
  hnKaelte();
  try{hnPassRound(h);}catch(e){console.warn('Pass',e);}try{hnKeltRound();}catch(e){console.warn('Kelten',e);}try{hnJagdRound();}catch(e){console.warn('Konsuln',e);}
  try{hnCannaeRound();}catch(e){console.warn('Cannae',e);}try{hnFabRound();}catch(e){console.warn('Fabius',e);}try{hnWeichRound();}catch(e){console.warn('Verweichlichung',e);}try{hnRatRound();}catch(e){console.warn('Rat',e);}
  try{hnHasdRound();}catch(e){console.warn('Hasdrubal',e);}try{hnWahlRound();}catch(e){console.warn('Wahl',e);}}

/* ---- Ereignisfenster (über stEvents, Meldungen {k:'hn',id}) ---- */
function hnEv(id,m){
  if(id==='pass'||id==='route'||id==='ankunft')return hnEv2(id,m);
  if(id==='cannae'||id==='fabius'||id==='ochsen'||id==='weich'||id==='rat')return hnEv3(id,m);
  if(id==='hasd'||id==='wahl'||id==='zama')return hnEv4(id,m);
  if(id==='sagunt')return{E:{id:'hn_sagunt',img:hnImg('sagunt'),eb:'Akt I · Sagunt',title:()=>'Sagunt ist eingeschlossen',text:()=>`Mit dem Ring um Sagunt beginnt der Krieg. Rom, Sagunts Bundesgenosse, erklärt Karthago den Krieg, und die Schuld trägt Hannibal. Die Stadt hat hohe Mauern und eine große Garnison: Erst nach ${minSiege(PI.edetaner)} Runden Belagerung lässt sie sich stürmen.`,opts:[{label:'Weiter',desc:()=>'Rom steht jetzt im Krieg mit dir. Halte den Ring, bis die Mauern fallen.',fx:()=>null}]},ctx:{}};
  if(id==='landung'){const o=m.out,nm=m.pn,T={abgewehrt:m.hanno?'Hanno wirft die Scipionen zurück':'Die Landung scheitert',gefallen:`${nm} fällt an Rom`,belagert:`Rom belagert ${nm}`}[o];
    const tx={abgewehrt:m.hanno?`Gnaeus und Publius Scipio landen bei Emporion mit fünf Einheiten. Doch Hanno steht bereit und wirft sie ins Meer zurück. Hispanien bleibt karthagisch, und Hannibals Rücken ist gesichert.`:`Gnaeus und Publius Scipio landen bei Emporion mit fünf Einheiten, aber die Garnison von ${nm} hält stand und wirft sie zurück.`,
      gefallen:`Gnaeus und Publius Scipio landen bei Emporion mit fünf Einheiten. Niemand hält sie auf, und ${nm} fällt an Rom. Hannibals Rücken ist offen, seine Nachschubwege führen nun durch umkämpftes Land.`,
      belagert:`Gnaeus und Publius Scipio landen bei Emporion mit fünf Einheiten, schlagen die Verteidiger und schließen ${nm} ein. Entsatz oder Fall: Die Stadt hält nur eine Weile.`}[o];
    return{E:{id:'hn_landung',img:hnImg('landung'),eb:'Akt I · Rom im Rücken',title:()=>T,text:()=>tx,opts:[{label:'Weiter',desc:()=>o==='abgewehrt'?'Hispanien bleibt in karthagischer Hand.':'Hole die Provinz zurück oder sichere, was dir bleibt.',fx:()=>null}]},ctx:{}};}
  return null;}

/* ---- Elefanten in der berechneten Schlacht (allgemein, maßvoll) ---- */
// Völker mit eigenen Elefanten: ein Heer mit Elefanten oder eine Kultur, die sie stellt (VARIANTS.elef.g)
function eleFolk(f){try{if(S.armies.some(x=>x.f===f&&x.units.some(hnIsEle)))return true;const g=(VARIANTS.elef&&VARIANTS.elef.g)||[],c=facCul(f);return!!c&&g.includes(c);}catch(e){return false;}}
// Schrecken: Elefanten (ab 20 % der Einheiten volle Wirkung) drücken die gegnerische Stärke um 10 % (Moral) und 15 % ihres Reiteranteils (Pferde scheuen), außer der Gegner hat selbst Elefanten.
function eleFx(a,ti,aU,dU){const R={att:1,def:1,n:0};const sa=aU.length?aU.filter(hnIsEle).length/aU.length:0,sd=dU.length?dU.filter(hnIsEle).length/dU.length:0;
  const cavS=us=>{const t=unitsMen(us);return t?unitsMen(us,'cav')/t:0;};
  if(sa>0&&!sd&&!eleFolk(S.prov[ti].owner)){R.def=1-(0.10+0.15*cavS(dU))*Math.min(1,sa/0.2);R.n=1;}
  if(sd>0&&!sa&&!eleFolk(a.f)&&a.plan!=='gassen'){R.att=1-(0.10+0.15*cavS(aU))*Math.min(1,sd/0.2);R.n=2;}
  try{const zs=hnZamaSide(a,ti);if(zs){if(zs.rom==='def')R.def=1;else R.att=1;}}catch(e){}// Zama: Rom öffnet die Gassen, der Schrecken wirkt nicht
  return R;}
// Panik: Wird eine Elefanten-Einheit unter 50 % gedrückt (oder öffnet der Gegner mit dem Plan „Gassen öffnen“ die Reihen), brechen die Tiere mit 30 % in die eigenen Reihen aus.
function elePanic(a,defArmies){const out=[];
  for(const s of[{x:a,att:true},...defArmies.map(x=>({x,att:false}))]){const x=s.x,ele=x.units.filter(hnIsEle);if(!ele.length||x.plan==='zurueck')continue;
    let trig=!s.att&&a.plan==='gassen';for(const u of ele)if(u.men<unitStat(x.f,u.r,u.v).men*0.5)trig=true;
    if(!trig||Math.random()>=0.3)continue;
    for(const u of x.units)u.men=Math.max(1,Math.round(u.men*(hnIsEle(u)?0.8:0.94)));out.push(x);}
  return out;}
function eleNote(a){if(!hnEleN(a))return'';return`<p class="note" style="margin:-4px 0 8px">Elefanten: Ihr Schrecken drückt den Gegner um 10 % und seine Reiterei um weitere 15 %, außer er hat selbst Elefanten. Fällt eine Elefanten-Einheit unter die Hälfte, brechen die Tiere mit 30 % in die eigenen Reihen aus.${hnOn()?' Im Winter in Gebirge und Norditalien erfrieren sie.':''}</p>`;}
function planGassenOk(a){try{return S.armies.some(x=>x.f!==a.f&&x.units.length&&atWar(a.f,x.f)&&hnEleN(x)>0);}catch(e){return false;}}

/* ===== v235 (H2): Hannibal Paket 2 – Akt II Über die Alpen: Pass-Abschnitt, Kelten-Treue, Konsulheere, Hinterhalt =====
   Gilt nur in der Hannibal-Geschichte (hnOn); Endlosspiel und andere Geschichten behalten die leise Geländeregel passRound.
   Zustand nur in S.scen.flags (hn_pass, hn_ankunft, hn_kelt, hn_w, hn_lastW, hn_jagd, hn_flam) und an Heeren (a.hnPass, a.hnPick, a.hnJagd):
   alte Spielstände laden ohne Umrechnung. Das Heer steht im Pass still (Route 2/3/4 Tage), kommt erst danach in der Poebene an. */
const HN_PASSID=new Set(['salasser','segusiner','seealpen']);
const HN_ROUTE={
  kurz:{n:'Der kurze, steile Weg',dur:2,b:0.165,vd:16,desc:'2 Tage. Hohe Verluste je Tag (Schnee, Absturz), dafür reichen die Vorräte bis zum Ziel. Felsstürze und Lawinen sind häufig.'},
  lang:{n:'Der lange Weg durch die Wälder',dur:4,b:0.09,vd:22,desc:'4 Tage. Wenig Verluste je Tag, aber die Vorräte gehen zur Neige. Führer, Frost und Hunger sind häufig.'},
  wacht:{n:'Der bewachte Pass',dur:3,b:0.12,vd:18,desc:'3 Tage. Bergstämme halten den Pass: Du kämpfst dich durch oder kaufst sie frei. Danach mittlere Verluste.'}};
const HN_SCH=[15,5,35,70];// Schneelage nach Jahreszeit: Frühling, Sommer, Herbst, Winter
const hnPA=()=>{try{return hnOn()?(S.armies.find(x=>x.id===S.scen.hero&&x.hnPass&&x.units.length)||null):null;}catch(e){return null;}};
const hnHero=()=>{try{return S.armies.find(x=>x.id===S.scen.hero&&x.f===S.player&&x.units.length&&!x.boat)||null;}catch(e){return null;}};
const hnMen=a=>a.units.reduce((s,u)=>hnIsEle(u)?s:s+u.men,0);
const hnSchnee=a=>{const P=a&&a.hnPass;return clamp(HN_SCH[season()]+(P?P.day*6:0),0,100);};
function hnPassTxt(a){const P=a.hnPass;if(P&&P.heim)return`${a.name} ist auf der Heimfahrt nach Karthago und kommt in ${Math.max(1,P.arr-S.turn)} ${P.arr-S.turn===1?'Runde':'Runden'} an.`;return P&&P.r?`${a.name} ist im Pass (Tag ${Math.min(P.day+1,P.dur)} von ${P.dur}) und kann erst in der Poebene wieder marschieren.`:`${a.name} wartet im Pass auf die Wahl des Weges.`;}
// Männer-Verlust im Pass: Elefanten leiden weniger (historisch kamen fast alle durch, starben erst im Winter)
function hnCut(a,fr){for(const u of a.units){const k=hnIsEle(u)?0.4:1;u.men=Math.max(1,Math.round(u.men*(1-clamp(fr*k*rnd(0.9,1.1),0,0.9))));}}
function hnBar(P,dv,dt,dm){P.v=clamp(P.v+dv,0,100);P.t=clamp(P.t+dt,0,100);P.m=clamp(P.m+dm,0,100);}
function hnPassSet(a,r){const P=a.hnPass,R=HN_ROUTE[r];if(!P||!R)return;P.r=r;P.dur=R.dur;P.wait=0;P.pl=0;
  addLog(`Hannibal wählt den Weg: ${R.n}. ${R.dur} Tage durch den Pass; das Heer kann unterwegs nicht marschieren.`,true,'info');}
function hnPassStart(a,pick){const F=hnFl();F.hn_pass=S.turn;a.goal=null;a.goalPt=null;try{clearStance(a);}catch(e){}
  a.hnPass={t0:S.turn,day:0,dur:0,v:100,t:100,m:80,men0:hnMen(a),ele0:hnEleN(a),wait:1,pl:0,seen:{},r:null};
  addLog(`${a.name} betritt den Pass in ${PROV_DEF[a.p].name}. Vorräte, Tragtiere und Moral stehen im Heer-Blatt.`,true,'info');
  if(pick&&HN_ROUTE[pick]){hnPassSet(a,pick);hnPassPlan(a);}
  else{const s=stState(S.player);if(s){s.q=s.q||[];s.q.push({k:'hn',id:'route'});}}}
// Tagesereignisse: 1–2 je Runde nach Route, Schneelage und Lage des Heeres; „bewacht“ beginnt immer mit den Bergstämmen
function hnPassPlan(a){const P=a.hnPass,s=stState(S.player);if(!P||P.wait||!s)return;P.pl=1;
  const rt=P.r,sn=clamp(HN_SCH[season()]+P.day*6,0,100),ele=hnEleN(a)>0;
  const w={berg:P.seen.berg?0.3:1,fuehrer:rt==='lang'?1.2:rt==='wacht'?0.8:0.6,fels:P.seen.fels>=2?0:(rt==='kurz'?1.4:rt==='wacht'?1:0.5)*(P.seen.fels?0.3:1),lawine:(rt==='kurz'?1.5:rt==='lang'?0.5:1)*clamp(sn/50,0.3,1.6),frost:sn>=40?1:0.2,absturz:ele?(rt==='kurz'?1.2:0.8):0,vorraete:P.v<=50?3:0};
  let n=(P.day===0||Math.random()<0.5)?1:2;const list=[];
  if(rt==='wacht'&&!P.seen.berg){list.push('berg');n--;w.berg=0;}
  for(let i=0;i<n;i++){const ks=Object.keys(w).filter(k=>w[k]>0);if(!ks.length)break;let r=Math.random()*ks.reduce((t,k)=>t+w[k],0),c=ks[0];for(const k of ks){r-=w[k];if(r<=0){c=k;break;}}list.push(c);w[c]*=0.3;}
  for(const k of list){P.seen[k]=(P.seen[k]||0)+1;s.q=s.q||[];s.q.push({k:'hn',id:'pass',ev:k});}}
// Ein Tag im Pass (am Ende der Runde): Verlust nach Weg, Schnee und Moral, Vorräte schwinden, danach Ankunft oder nächste Ereignisse
function hnPassDay(a){const P=a.hnPass,R=HN_ROUTE[P.r];if(!R)return;
  const sn=clamp(HN_SCH[season()]+(P.day+1)*6,0,100);let w=R.b*(1+0.6*sn/100);if(P.m>=75)w*=0.9;else if(P.m<35)w*=1.3;
  P.v-=R.vd*(1+(100-P.t)/200);P.m-=4;let hunger=false;if(P.v<=0){P.v=0;w+=0.05;P.m-=10;hunger=true;}
  P.m=clamp(P.m,0,100);hnCut(a,w);P.day++;P.pl=0;
  addLog(`Tag ${P.day} im Pass: Männer −${Math.round(w*100)} %${hunger?'. Das Heer hungert, Moral sinkt':''}.`,true,'bad');
  if(P.day>=P.dur)hnPassArrive(a);else hnPassPlan(a);}
function hnPassArrive(a){const P=a.hnPass,F=hnFl(),f=a.f;
  a.units=a.units.filter(u=>u.men>=Math.max(1,Math.ceil(unitStat(f,u.r,u.v).men*0.18)));
  const m1=hnMen(a),pct=Math.round(m1/Math.max(1,P.men0)*100),e1=hnEleN(a),from=a.p;
  // v239: Ziel mit der besten Aussicht wählen; Insubrer schwächen die Besatzung; bei schlechter Aussicht kein Kampf, das Heer lagert am Fuß des Passes
  const cand=[PI.taurini,PI.insubrien,PI.ligurien].filter(i=>i!=null&&ADJ[from].has(i)),pw=(()=>{try{return armyPower(a);}catch(e){return 1;}})();
  const own=i=>S.prov[i].owner===f||isAlly(f,S.prov[i].owner),odds=i=>{if(own(i))return 99;try{return pw/Math.max(1,provDefense(i,f)*0.6);}catch(e){return 1;}};
  let dest=cand.sort((x,y)=>odds(y)-odds(x))[0];if(dest==null)dest=PI.taurini;
  const info={t:S.turn,men:m1,men0:P.men0,pct,ele:e1,ele0:P.ele0,r:P.r,dur:P.dur,to:dest,kamp:''};
  delete a.hnPass;a.hnPick=null;a.pos=null;a.goal=null;a.mp=0;
  if(own(dest))a.p=dest;
  else if(odds(dest)<0.9&&ADJ[from]&&ADJ[from].has(dest)){a.p=from;info.to=from;
    info.kamp=`Späher melden: ${PROV_DEF[dest].name} ist zu stark besetzt. Das Heer lagert am Fuß des Passes und kommt zu Kräften. Greife an, wenn du bereit bist.`;}
  else{a.p=dest;S.prov[dest].gar=Math.max(1,Math.round(S.prov[dest].gar*0.6));let res=null;try{res=resolveAttack(a,dest);}catch(e){console.warn('Ankunft',e);}
    info.kamp=(res&&res.win?`In ${PROV_DEF[dest].name} schlägt das Heer die Verteidiger und setzt sich fest.`:`Die Verteidiger von ${PROV_DEF[dest].name} halten stand.`)+' Insubrische Krieger kämpften an deiner Seite.';}
  F.hn_ankunft=info;F.hn_kelt=35;F.hn_w=stW(f);F.hn_lastW=S.turn;F.hn_keltLeft=0;
  addLog(`Das Heer erreicht die Poebene: ${m1} von ${P.men0} Mann (${pct} %), ${e1} von ${P.ele0} Elefanten-Einheiten.`,true,pct>=40?'good':'bad');
  hnJagdStart();const s=stState(f);if(s){s.q=s.q||[];s.q.push({k:'hn',id:'ankunft'});}}
function hnPassRound(h){const F=hnFl();if(!h)return;
  if(h.hnPass){const P=h.hnPass;if(P.wait||P.heim)return;if(!P.pl){hnPassPlan(h);return;}hnPassDay(h);return;}
  if(F.hn_pass||!HN_PASSID.has(PROV_DEF[h.p].id))return;
  hnPassStart(h,h.hnPick);}
// Leiste im Heer-Blatt: Vorräte · Tragtiere · Moral (0–100) und Jahreszeit-Uhr
function hnPassHtml(a){if(!a||!a.hnPass||a.f!==S.player)return'';const P=a.hnPass,R=HN_ROUTE[P.r];
  if(P.heim)return`<div class="siegebox">⚓ Heimfahrt nach Karthago<small>Das Heer ist in ${Math.max(1,P.arr-S.turn)} ${P.arr-S.turn===1?'Runde':'Runden'} in Zeugitana und kann bis dahin nicht marschieren.</small></div>`;
  if(P.wait||!R)return`<div class="siegebox">⛰ Im Pass<small>Der Weg ist noch nicht gewählt. Das Heer wartet auf deine Entscheidung.</small></div>`;
  const Se=SEASONS[season()],sn=hnSchnee(a),bar=(n,v,c)=>`<div class="mpline"><span>${n}</span><span class="pbar"><i style="width:${Math.round(v)}%;background:${c}"></i></span><b class="num">${Math.round(v)}</b></div>`;
  return`<div class="siegebox">⛰ ${esc(R.n)} · Tag ${Math.min(P.day+1,P.dur)} von ${P.dur}<small>${Se.ico} ${esc(Se.n)} · Schneelage ${sn} %. Je später im Jahr, desto mehr Schnee. Das Heer erreicht die Poebene erst nach dem letzten Tag; bis dahin steht es still.</small></div>
    ${bar('Vorräte',P.v,'#c9a13b')}${bar('Tragtiere',P.t,'#9a7b4f')}${bar('Moral',P.m,P.m<35?'#c2412f':P.m<60?'#d6a43a':'#6aa84f')}<p class="note" style="margin:6px 0 10px">Sinken die Vorräte auf 0, hungert das Heer (zusätzlich −5 % Männer je Tag). Unter 35 Moral laufen mehr Männer davon.</p>`;}
function hnRouteShow(a,pi,go){
  showModal(`${heroOr(hnImg('route'),'sc_hannibal',S.turn)}<p class="eyebrow" style="margin:0 0 6px">Akt II · Der Pass</p><h2>Welchen Weg über die Alpen?</h2><p class="sub">${esc(a.name)} vor ${esc(PROV_DEF[pi].name)} · ${fmtYear(S.year)}</p><p>Vor dem Heer steigen die Berge auf. Drei Wege führen in die Poebene. Im Pass kann das Heer nicht marschieren; unterwegs warten Ereignisse, die du entscheidest.</p>
    <div class="list" style="margin-top:12px">${['kurz','lang','wacht'].map(k=>`<button class="rcard evopt" data-hn="${k}"><b>${esc(HN_ROUTE[k].n)}</b><small>${esc(HN_ROUTE[k].desc)}</small></button>`).join('')}</div>
    <p class="note">Im Heer-Blatt zeigen Leisten Vorräte, Tragtiere und Moral. Ein normaler Marsch kostet etwa die Hälfte der Männer.</p>`,[]);noX();
  document.querySelectorAll('#dialog [data-hn]').forEach(b=>b.onclick=()=>{closeModal();a.hnPick=b.dataset.hn;AUDIO.sfx('horn');toast(`${HN_ROUTE[a.hnPick].n}: ${HN_ROUTE[a.hnPick].dur} Tage`);refresh();go();});}

/* ---- Ereignisse im Pass, Ankunft ---- */
const hnPct=x=>Math.round(x*100);
function hnStand(a){const P=a.hnPass;return P?` Stand: Vorräte ${Math.round(P.v)}, Tragtiere ${Math.round(P.t)}, Moral ${Math.round(P.m)}.`:'';}
function hnPassEv(key){const a0=hnPA();if(!a0)return null;
  const E=(img,title,text,opts)=>({E:{id:'hn_p_'+key,img:hnImg(img),eb:'Akt II · Der Pass',title:()=>title,text:()=>{const a=hnPA();return text+(a?hnStand(a):'');},opts},ctx:{}});
  const wacht=a0.hnPass.r==='wacht';
  const act=(fn)=>()=>{const a=hnPA();if(!a)return null;const m=fn(a,a.hnPass);return m;};
  if(key==='berg')return E('berg','Bergstämme sperren den Weg',wacht?'Auf den Felsen über dem Pass stehen Krieger der Bergstämme. Sie halten den Weg und fordern Zoll von jedem, der durchziehen will.':'Krieger der Bergstämme tauchen auf den Hängen auf. Sie rollen Steine in die Schlucht und verlangen Zoll von jedem, der durch ihr Tal zieht.',[
    {label:'Kämpfen',desc:()=>`Männer −${wacht?9:6} %, Moral +6. Der Weg wird frei.`,fx:act((a,P)=>{hnCut(a,wacht?0.09:0.06);hnBar(P,0,0,6);return'Die Bergstämme weichen. Der Weg ist frei, aber das Heer hat Männer verloren.';})},
    {label:'Bestechen',cost:()=>Math.round(100*G()),desc:()=>'Männer −1 %, Moral +2. Der Weg bleibt ruhig.',fx:act((a,P)=>{hnCut(a,0.01);hnBar(P,0,0,2);return'Die Häuptlinge nehmen das Gold und lassen das Heer ziehen.';})},
    {label:'Geiseln nehmen',desc:()=>'Männer −3 %, Vorräte +10, Moral −8. Die Stämme geben Geiseln und Korn, grollen aber.',fx:act((a,P)=>{hnCut(a,0.03);hnBar(P,10,0,-8);return'Geiseln sichern den Weg. Die Stämme geben Korn, die Männer murren.';})}]);
  if(key==='fuehrer')return E('fuehrer','Ein Häuptling bietet sich als Führer an','Ein Häuptling der Bergstämme tritt vor das Heer. Er kennt einen Pfad und verspricht, ihn zu zeigen. Ob er die Wahrheit sagt, weiß niemand.',[
    {label:'Ihm vertrauen',desc:()=>'50 %: Abkürzung (1 Tag kürzer, Vorräte +8, Moral +6). 50 %: Hinterhalt (Männer −12 %, Tragtiere −10, Moral −10).',fx:act((a,P)=>{
      if(Math.random()<0.5){if(P.dur-P.day>1)P.dur--;hnBar(P,8,0,6);addLog('Der Häuptling hält Wort: Ein Pfad spart dem Heer einen Tag.',true,'good');return'Der Führer hält Wort: Das Heer spart einen Tag.';}
      hnCut(a,0.12);hnBar(P,0,-10,-10);addLog('Der Führer lockt das Heer in einen Hinterhalt der Bergstämme.',true,'bad');return'Ein Hinterhalt! Der Führer hat das Heer verraten.';})},
    {label:'Ablehnen',desc:()=>'Der Marsch geht weiter wie geplant. Moral −2.',fx:act((a,P)=>{hnBar(P,0,0,-2);return'Das Heer folgt seinem eigenen Weg.';})}]);
  if(key==='fels')return E('fels','Felssturz versperrt den Pfad','Ein Felsrutsch hat den Pfad verschüttet. Die Tragtiere stauen sich, die Männer frieren in der Enge. Livius erzählt, Hannibal habe Feuer an den Felsen legen und sie mit Essig sprengen lassen.',[
    {label:'Feuer und Essig',desc:()=>'+1 Tag, Vorräte −8, Moral +10, Männer −1 %. Die Lösung, die Hannibal gewählt haben soll.',fx:act((a,P)=>{P.dur++;hnCut(a,0.01);hnBar(P,-8,0,10);return'Der Fels birst. Das Heer jubelt, ein Tag geht darüber hin.';})},
    {label:'Umgehen',desc:()=>'+1 Tag, Männer −4 %, Tragtiere −10, Moral −4.',fx:act((a,P)=>{P.dur++;hnCut(a,0.04);hnBar(P,0,-10,-4);return'Der Umweg ist steil und gefährlich. Ein Tag geht verloren.';})}]);
  if(key==='lawine')return E('lawine','Eine Lawine geht nieder','Ein Donnern in der Höhe, dann rutscht der Hang. Die Lawine reißt Männer und Tragtiere in die Schlucht.',[
    {label:'Weiter',desc:()=>'Männer −5 bis −10 %, Moral −5.',fx:act((a,P)=>{const d=rnd(0.05,0.10);hnCut(a,d);hnBar(P,0,0,-5);addLog(`Lawine: Männer −${Math.round(d*100)} %.`,true,'bad');return`Die Lawine kostet ${Math.round(d*100)} % der Männer.`;})}]);
  if(key==='frost')return E('frost','Frostnacht','In der Nacht fällt die Kälte über das Lager. Die Männer drängen sich um die Feuer, das Holz ist knapp.',[
    {label:'Tragtiere schlachten',desc:()=>'Tragtiere −20, Vorräte +25, Moral −5, Männer −1 %. Fleisch und Felle schützen das Heer.',fx:act((a,P)=>{hnCut(a,0.01);hnBar(P,25,-20,-5);return'Fleisch und Felle retten die Nacht.';})},
    {label:'Ausharren',desc:()=>'Männer −6 %, Moral −8. Die Tragtiere bleiben.',fx:act((a,P)=>{hnCut(a,0.06);hnBar(P,0,0,-8);return'Erfrierungen: Das Heer verliert Männer.';})}]);
  if(key==='absturz')return E('absturz','Ein Elefant stürzt','Ein Elefant rutscht auf dem Eis und hängt über dem Abgrund. Die Treiber schreien, die Tiere hinter ihm werden unruhig.',[
    {label:'Mit Seilen bergen',desc:()=>'Der Elefant wird gerettet. Vorräte −6, Männer −2 %, Moral +4.',fx:act((a,P)=>{hnCut(a,0.02);hnBar(P,-6,0,4);return'Der Elefant ist gerettet.';})},
    {label:'Zurücklassen',desc:()=>'Eine Elefanten-Einheit verliert die Hälfte ihrer Tiere. Moral −8.',fx:act((a,P)=>{const e=a.units.filter(hnIsEle).sort((x,y)=>y.men-x.men)[0];if(e)e.men=Math.max(1,Math.round(e.men*0.5));hnBar(P,0,0,-8);addLog('Ein Elefant stürzt in die Schlucht.',true,'bad');return'Der Elefant bleibt zurück.';})}]);
  if(key==='vorraete')return E('vorraete','Die Vorräte werden knapp','Die Kornsäcke sind fast leer, und der Weg ist noch weit. Die Männer murren.',[
    {label:'Rationen kürzen',desc:()=>'Vorräte +15, Moral −12.',fx:act((a,P)=>{hnBar(P,15,0,-12);return'Die Rationen sind halbiert. Die Männer sind verbittert.';})},
    {label:'Tragtiere essen',desc:()=>'Tragtiere −20, Vorräte +25, Moral −3.',fx:act((a,P)=>{hnBar(P,25,-20,-3);return'Die Tragtiere werden geschlachtet.';})}]);
  return null;}
function hnEv2(id,m){
  if(id==='pass')return hnPassEv(m.ev);
  if(id==='route'){const a0=hnPA();if(!a0||!a0.hnPass.wait)return null;
    return{E:{id:'hn_route',img:hnImg('route'),eb:'Akt II · Der Pass',title:()=>'Welchen Weg über die Alpen?',text:()=>'Vor dem Heer steigen die Berge auf. Drei Wege führen in die Poebene. Im Pass kann das Heer nicht marschieren; unterwegs warten Ereignisse, die du entscheidest.',
      opts:['kurz','lang','wacht'].map(k=>({label:HN_ROUTE[k].n,desc:()=>HN_ROUTE[k].desc,fx:()=>{const a=hnPA();if(a&&a.hnPass.wait)hnPassSet(a,k);return`${HN_ROUTE[k].n}: ${HN_ROUTE[k].dur} Tage`;}}))},ctx:{}};}
  if(id==='ankunft'){const I=hnFl().hn_ankunft;if(!I)return null;
    const lbl=I.pct>=60?'Ein glücklicher Marsch.':I.pct<40?'Ein verlustreicher Marsch.':'Ein harter, aber gelungener Marsch.';
    return{E:{id:'hn_ankunft',img:hnImg('poebene'),eb:'Akt II · Die Poebene',title:()=>'Die Poebene liegt vor dem Heer',
      text:()=>`Nach ${I.dur} Tagen im Gebirge steigt das Heer in die Ebene hinab: ${I.men} von ${I.men0} Mann sind angekommen (${I.pct} %), dazu ${I.ele} von ${I.ele0} Elefanten-Einheiten. ${lbl} ${I.kamp} Die Kelten der Poebene beobachten dich. Ihre Treue (Leiste oben) wächst mit jedem Sieg um 15 und sinkt um 20, wenn du keltisches Land plünderst, und um 5 je Runde ohne Sieg. Ab 50 stellen sie Krieger, unter 20 laufen sie davon. Zwei Konsulheere ziehen heran, Sempronius von Ariminum und Scipio von Norden; in zwei Runden sind sie da.`,
      opts:[{label:'Weiter',desc:()=>'Gewinne die Kelten mit Siegen und stell dich den Konsuln.',fx:()=>null}]},ctx:{}};}
  return null;}

/* ---- Kelten-Treue (Schwung): Leiste im Szenario-Kopf, wirkt in Akt II ---- */
const hnKeltLand=pi=>pi!=null&&S.prov[pi].cul==='keltisch'&&hnReg(pi)==='it_nord';
function hnKeltOn(){try{return hnOn()&&hnFl().hn_kelt!=null&&scenStepI()<=5;}catch(e){return false;}}
function hnKeltAdd(d){const F=hnFl();if(F.hn_kelt==null)return;F.hn_kelt=clamp(Math.round((F.hn_kelt+d)*10)/10,0,100);}
function hnKeltPlunder(pi){if(!hnKeltOn()||pi==null)return;const P=S.prov[pi];if(P.cul!=='keltisch')return;const F=hnFl();if(F.hn_plT===S.turn+'|'+pi)return;F.hn_plT=S.turn+'|'+pi;
  hnKeltAdd(-20);addLog(`Die Plünderung von ${PROV_DEF[pi].name} empört die Kelten. Kelten-Treue −20.`,true,'bad');}
function hnKeltCount(){return S.armies.filter(x=>x.f===S.player).reduce((s,x)=>s+x.units.filter(u=>u.kelt).length,0);}
function hnKeltRound(){if(!hnOn())return;const F=hnFl(),f=S.player;if(F.hn_kelt==null||scenStepI()>5)return;
  const w=stW(f),h=hnHero();
  if(w>(F.hn_w||0)){const d=w-(F.hn_w||0);F.hn_w=w;F.hn_lastW=S.turn;hnKeltAdd(15*d);addLog(`Ein Sieg überzeugt die Kelten von Hannibals Stärke. Kelten-Treue +${15*d}.`,true,'good');}
  else if(S.turn-(F.hn_lastW==null?S.turn:F.hn_lastW)>=3){hnKeltAdd(-5);if((S.turn-F.hn_lastW)%2===1)addLog('Seit Runden kein Sieg: Die Kelten zweifeln. Kelten-Treue −5 je Runde.',true,'bad');}
  const K=F.hn_kelt;
  if(K>=50&&h&&!h.hnPass&&Math.random()<0.2+(K-50)/250&&hnKeltCount()<4&&(hnKeltLand(h.p)||[...ADJ[h.p]].some(hnKeltLand))){
    const role=Math.random()<0.7?['sword','langschw']:['cav'],u=newUnit(f,role[0],role[1]);u.kelt=1;
    let t=h;if(t.units.length>=armyMax(f)){t=S.armies.find(x=>x.f===f&&x.p===h.p&&x!==h&&x.units.length<armyMax(f));if(!t){t=createArmy(f,h.p,[],1);t.name='Keltische Krieger';}}
    t.units.push(u);addLog(`Insubrer und Boier schicken ${u.r==='cav'?'Reiter':'Krieger'} zu Hannibal: eine keltische Einheit (kostenlos, Unterhalt halb).`,true,'good');}
  if(K<20&&!F.hn_keltLeft){let n=0;for(const x of S.armies)if(x.f===f){const l=x.units.length;x.units=x.units.filter(u=>!u.kelt);n+=l-x.units.length;}
    F.hn_keltLeft=1;if(n)addLog(`Die Kelten verlieren das Vertrauen: ${n} keltische ${n===1?'Einheit verlässt':'Einheiten verlassen'} das Heer.`,true,'bad');removeEmpty();}
  else if(K>=30)F.hn_keltLeft=0;
  if(K<=30&&!F.hn_keltWarn){F.hn_keltWarn=1;addLog('Die Kelten murren: Kelten-Treue unter 30. Unter 20 verlassen die keltischen Einheiten das Heer.',true,'bad');}else if(K>40)F.hn_keltWarn=0;}

/* ---- Gegner-Drehbuch Akt II: Konsulheere ziehen auf Hannibal zu (maßvoll: eine Provinz je Runde, Angriff nur auf Hannibals Provinz) ---- */
function hnJagdStart(){const F=hnFl();if(F.hn_jagd)return;F.hn_jagd=S.turn;if(!atWar(S.player,'rom'))try{declareWar('rom',S.player,true);}catch(e){}
  const sem=S.armies.find(x=>x.f==='rom'&&x.units.length&&x.gen&&/Sempronius/.test(x.gen.n)),sc=S.armies.find(x=>x.f==='rom'&&x.units.length&&x.gen&&/Scipio \(Konsul\)/.test(x.gen.n));
  if(sem){sem.hnJagd=1;sem.hnHome=sem.p;sem.name='Heer des Sempronius';}
  if(sc){sc.hnJagd=1;sc.hnHome=sc.p;sc.name='Heer des Publius Scipio';if(PI.ligurien!=null){sc.p=PI.ligurien;sc.pos=null;sc.goal=null;}}
  addLog('Zwei Konsulheere ziehen auf Hannibal zu: Tiberius Sempronius von Ariminum und Publius Scipio von Norden.',true,'bad');}
function hnStepTo(r,target){const prev={},q=[r.p];prev[r.p]=-1;
  while(q.length){const c=q.shift();if(c===target)break;for(const n of ADJ[c]){if(prev[n]!==undefined||!isAct(n)||isSeaLink(c,n))continue;prev[n]=c;q.push(n);}}
  if(prev[target]===undefined)return null;let k=target;while(prev[k]!==r.p&&prev[k]!==-1&&prev[k]!==undefined)k=prev[k];return k===r.p?null:k;}
// Feldschlacht, wenn Hannibal nicht in eigener Provinz steht (sonst greift die Provinzschlacht mit Plan und Mauern)
function hnFeld(r,h){const ti=h.p,eF=(()=>{try{return eleFx(r,ti,r.units,h.units);}catch(e){return{att:1,def:1};}})(),dm=hnLauerMul(h,ti,false,r);
  const pa=armyPower(r)*eF.att*rnd(0.85,1.15),pd=armyPower(h)*eF.def*dm*rnd(0.85,1.15)*1.08,win=pd>=pa,q=win?pa/pd:pd/pa,wl=0.08+0.32*q,ll=0.5+0.35*(1-q);
  if(win){applyLoss(r,ll);applyLoss(h,wl);stat(h.f,'defwin');scenFame(h.f,6);gainXP(h,50);}else{applyLoss(h,ll);applyLoss(r,wl);}
  try{hnTally([r],[h],!win);}catch(e){}
  removeEmpty();addLog(win?`${h.name} schlägt ${r.name} im Feld bei ${PROV_DEF[ti].name}${dm>1?` (Hinterhalt +${Math.round((dm-1)*100)} %)`:''}.`:`${r.name} schlägt ${h.name} im Feld bei ${PROV_DEF[ti].name}.`,true,win?'good':'bad');return win;}
function hnJagdRound(){const F=hnFl();if(!F.hn_jagd||scenStepI()>5||S.turn<F.hn_jagd+2)return;const h=hnHero();if(!h||h.hnPass)return;// 2 Runden Schonfrist nach der Ankunft: das Heer erholt sich
  // Flaminius (Trasimene) erscheint, sobald die ersten Konsuln geschlagen sind und das Kapitel Trebia/Trasimene läuft
  if(!F.hn_flam&&scenStepI()>=5&&S.turn>=F.hn_jagd+2&&PI.arretium!=null&&S.prov[PI.arretium].owner==='rom'&&!S.armies.some(x=>x.hnJagd&&x.units.length)){
    F.hn_flam=S.turn;const a=scenArmy('rom',PI.arretium,[['sword','manipel'],['sword','manipel'],['spear','socii'],['spear','socii'],['cav']],'Gaius Flaminius');a.name='Heer des Flaminius';a.hnJagd=1;a.hnHome=a.p;
    addLog('Der Konsul Gaius Flaminius zieht aus Arretium gegen Hannibal, ohne auf die Opfer-Zeichen zu achten.',true,'bad');}
  for(const r of S.armies.filter(x=>x.hnJagd&&x.f==='rom'&&x.units.length&&!x.boat)){
    if((r.hnCool||0)>S.turn)continue;
    if(!atWar(h.f,r.f))continue;
    if(r.p===h.p||ADJ[h.p].has(r.p)){
      r.hnCool=S.turn+2;const own=S.prov[h.p].owner===h.f;
      if(own){if(r.p!==h.p)r.mp=maxMP(r);try{const res=resolveAttack(r,h.p);if(res)addLog(res.win?`${r.name} greift ${PROV_DEF[h.p].name} an und siegt.`:`${PROV_DEF[h.p].name} wehrt ${r.name} ab${res.lauer?` (${res.lauer})`:''}.`,true,res.win?'bad':'good');}catch(e){console.warn('Konsulangriff',e);}}
      else hnFeld(r,h);
      continue;}
    const n=hnStepTo(r,h.p);if(n!=null){r.p=n;r.pos=null;r.goal=null;if(h.f===S.player)addLog(`${r.name} marschiert nach ${PROV_DEF[n].name}.`,true,'info');}}}

/* ---- Plan „Hinterhalt“ (nur Hannibal-Geschichte): Trebia +20 % (Fluss im Winter), Trasimene +25 % (Feind marschiert in Hannibals Provinz) ---- */
function planLauerOk(a){try{return hnOn()&&HN_ITALY.has(hnReg(a.p));}catch(e){return false;}}
// Faktor für den Plan-Besitzer: att = er greift an; sonst verteidigt er seine Provinz ti
function hnLauerMul(a,ti,att,foe){try{if(!hnOn())return 1;if(a.plan==='umfassung')return att?1:hnCannaeMul(a,ti,foe);if(a.plan!=='lauer')return 1;const wf=!!(feat(ti).river&&season()===3);
  if(att)return wf?1.2:0.92;return HN_ITALY.has(hnReg(ti))?1.25:(wf?1.2:1);}catch(e){return 1;}}

