/* ===== v218 (W6): Wikinger Phase C „Alfred“ und Phase D (Kürzung) – Konzept dev/docs/wikinger_nachbesserung.md, Abschnitt 4 =====
   Ablauf: Hook Schritt 4 (Landnahme) → wikAlfred · Hook Schritt 5 (Wedmore) → wikStep5 · Szenario-Runde wikRound (Burh-Takt, Danegeld, Chippenham-Winter, Fyrd, Marsch, Zeitgrenze).
   Schritt 5 ist jetzt die Alfred-Phase: Die Wedmore-Wahl (SCEN.wikinger.chapter.steps[5].w) erscheint erst, wenn Edington entschieden ist (flags.edington 'won'|'lost').
   Alles gilt nur im Wikinger-Szenario (wikOn); Endlosspiel und andere Geschichten bleiben unverändert. Die KI-Angriffslogik ist unverändert: Das Fyrd-Heer wird vom Szenario-Skript bewegt (a.hold hält die allgemeine KI davon fern). */
Object.assign(WIK_IMG,{alfred:['vk_u_alfred','vk_kap_burhbau'],fyrd:['vk_u_fyrd','vk_k3_schildwall'],danelag:['vk_u_danelag','vk_e1_danelag']});// TODO Job 42: vk_u_alfred, vk_u_fyrd, vk_u_danelag (Alfred-Porträt, Fyrd im Sumpf von Athelney, Grenzlinie Watling Street)
// Danelag-Linie (Vertrag Alfred–Guthrum, Watling Street): Alle Provinzen Britanniens sind einer Seite zugeordnet, die Zuordnung ist fest.
// Danelag (nördlich/östlich der Linie): East Anglia (icener), Essex (trinovanten, östlich der Lea), Ost-Mercia mit den Fünf Burgen (corieltauver), Northumbria (briganten, votadiner).
// Wessex (südlich/westlich): Kernland (belgae_b), Dumnonia (dumnonier), Kent (cantium) und West-Mercia, das schon Alfreds Schwiegersohn hielt (dobunner = Hwicce).
// Nicht Teil des Vertrags: Powys (silurer) und das schottische Hochland (kaledonier, nordkaledonien).
const WIK_DANE=['icener','trinovanten','corieltauver','briganten','votadiner'],WIK_WESS=['belgae_b','dumnonier','cantium','dobunner'];
const WIK={burhT:6,daneAfter:3,fyrdLate:8,fyrdMax:24,fyrdRatio:1.5,fyrdMin:6,peace:12};
const wikOn=()=>{try{return!!(S&&S.scen&&!S.scen.over&&S.scen.id==='wikinger'&&!S.mp);}catch(e){return false;}};
const wikFl=()=>S.scen.flags;
// Wessex ist für Eroberung offen: im Chippenham-Winter, ab dem Aufruf des Fyrd und nach Edington
function wikOpen(o){try{if(o!=='usa'||!wikOn())return false;const F=wikFl();return!!(F.fyrd||F.edington||F.chipp===S.turn);}catch(e){return false;}}
// Später (wenn kein Fenster, keine Schlacht und kein Kino läuft) etwas anzeigen
function wikLater(fn,n){n=n==null?80:n;setTimeout(()=>{try{if(!S||S.over)return;const m=$('#modal');if((m&&!m.hidden)||BATTLE||CINE){if(n>0)wikLater(fn,n-1);return;}fn();}catch(e){console.warn(e);}},300);}
function wikPath(from,isGoal,pass){const prev=new Map([[from,null]]),q=[from];
  while(q.length){const c=q.shift();if(c!==from&&isGoal(c)){const path=[];let x=c;while(x!==from){path.unshift(x);x=prev.get(x);}return path;}
    for(const n of ADJ[c]){if(prev.has(n)||isSeaLink(c,n)||(pass&&!pass(n)))continue;prev.set(n,c);q.push(n);}}
  return null;}
const wikQ=(id,x)=>{const s=stState(S.player);if(s){s.q=s.q||[];if(id==='wedmore'&&s.q.some(m=>m.k==='wik'&&m.id==='wedmore'))return;s.q.push(Object.assign({k:'wik',id},x||{}));}};

/* ---- 1) Beginn von Schritt 4: Alfred wird König ---- */
function wikAlfred(silent){const F=wikFl();if(F.alfred)return null;F.alfred=1;F.wikT0=S.turn;
  const wl=provsOf('usa');if(!alive('usa')||!wl.length)return null;
  let a=S.armies.filter(x=>x.f==='usa'&&x.units.length&&!x.boat).sort((p,q)=>q.units.length-p.units.length)[0];
  if(!a){const cp=capitalOf('usa');a=scenArmy('usa',cp!=null?cp:wl[0],[['spear','fyrd'],['spear','fyrd'],['sword'],['missile']],null);}
  a.gen={n:'Alfred',lvl:4,xp:GEN_LV[3],tr:['standhaft','beliebt'],e:ep(),face:0};a.alf=1;
  addLog('Alfred wird König von Wessex. Er schlägt die Dänen nicht im offenen Feld, sondern baut Burhs, zahlt Danegeld und gewinnt Zeit.',true,'info');
  if(!silent)wikQ('alfred');return a;}
// Burh in einer Grenzprovinz von Wessex, die noch keinen hat (am liebsten dort, wo der Spieler steht oder angrenzt)
function wikBurh(){const f=S.player;let best=null,bs=-1;
  for(const pi of provsOf('usa')){const P=S.prov[pi];if(P.b.burh>0||(P.build&&P.build.k==='burh'))continue;
    const fr=[...ADJ[pi]].filter(n=>!isSeaLink(pi,n)&&S.prov[n].owner!=='usa');if(!fr.length)continue;
    const sc=fr.reduce((s,n)=>s+(S.prov[n].owner===f?2:armiesAt(n).some(x=>x.f===f)?1.5:S.prov[n].owner!=='frei'?0.5:0.1),0)+Math.random()*0.01;
    if(sc>bs){bs=sc;best=pi;}}
  if(best==null)return null;S.prov[best].b.burh=1;(wikFl().burhN=(wikFl().burhN||0)+1);
  addLog(`Wessex baut einen Burh in ${PROV_DEF[best].name}: Erdwall und Palisade sichern die Grenze.`,true,'info');return best;}
// Einmaliges Danegeld-Angebot (vorhandenes System: Vorschlag type 'dane', nur im Krieg mit Wessex)
function wikDanegeld(){const F=wikFl(),f=S.player;if(F.wxDane||!alive('usa')||!atWar(f,'usa')||raidPact(f,'usa'))return false;
  if((S.props||[]).some(x=>x.type==='dane'&&x.from==='usa'))return false;
  const amt=daneAmt('usa');if(S.fac.usa.gold<amt)S.fac.usa.gold=amt+20;
  (S.props=S.props||[]).push({from:'usa',to:f,type:'dane',amt});F.wxDane=S.turn;return true;}

/* ---- 2) Beginn von Schritt 5: die Alfred-Phase ---- */
function wikStep5(){const F=wikFl();if(F.s5T==null){F.s5T=S.turn;F.wxP=provsOf('usa');}}
function wikRound(){if(!wikOn())return;const F=wikFl(),f=S.player,i=scenStepI();
  // Nach dem Chippenham-Winter: Garnison der Hauptstadt wieder auffüllen
  if(F.chippGar!=null&&F.chipp!=null&&S.turn>=F.chipp){const P=S.prov[PI.belgae_b];if(P&&P.owner==='usa')P.gar=Math.max(P.gar,F.chippGar);F.chippGar=null;}
  if(i>5){for(const a of S.armies)if(a.fyrd)delete a.fyrd;return;}
  if(i<4)return;
  if(!F.alfred)wikAlfred(true);
  if(!(alive('usa')&&provsOf('usa').length)){// Wessex ist untergegangen: Edington entfällt, Alfred ist besiegt
    if(i===5){if(!F.edington){F.fyrd=F.fyrd||-1;wikEdSet('won');}else if(!F.wedmore&&S.turn-(F.wedQ||0)>=3){F.wedQ=S.turn;wikQ('wedmore');}}return;}
  const dt=S.turn-(F.wikT0==null?(F.wikT0=S.turn):F.wikT0);
  if(dt>0&&dt%WIK.burhT===0)wikBurh();
  if(dt>=WIK.daneAfter)wikDanegeld();
  if(i<5)return;
  if(F.s5T==null)wikStep5();
  const nx=((S.turn+1)%4+4)%4;
  // Chippenham: im ersten Winter dieses Schritts ist die Hauptstadt unvorbereitet (Garnison halbiert, Sperre aufgehoben)
  if(F.chipp==null&&!F.fyrd){
    if(nx===2&&!F.chippW){F.chippW=1;addLog('Späher melden: Alfred will das Fest im Winter in Chippenham feiern. Bring ein Heer in die Nähe von Wessex.',true,'info');}
    if(nx===3){F.chipp=S.turn+1;const P=S.prov[PI.belgae_b];
      if(P&&P.owner==='usa'){F.chippGar=P.gar;P.gar=Math.max(1,Math.ceil(P.gar/2));}
      addLog('Alfred feiert Weihnachten in Chippenham – Wessex ist unvorbereitet.',true,'good');}}
  if(!F.fyrd){const conq=(F.wxP||[]).some(pi=>S.prov[pi].owner===f);
    if(conq||S.turn-F.s5T>WIK.fyrdLate)wikFyrd(conq?'Eroberung':'Zeit');}
  else if(!F.edington){
    if(F.fyrd>0&&!S.armies.some(a=>a.fyrd&&a.units.length)&&S.turn>F.fyrdT){wikEdSet('won');addLog('Alfreds Fyrd hat sich aufgelöst.',true,'good');return;}
    wikFyrdMarch();
    if(S.turn-(F.fyrdT||S.turn)>WIK.fyrdMax){wikEdSet('lost');addLog('Alfreds Fyrd hat das Land zurückgewonnen, ohne dass sich dein Heer gestellt hat.',true,'bad');}}
  else if(!F.wedmore&&S.turn-(F.wedQ||0)>=3){F.wedQ=S.turn;wikQ('wedmore');}}
/* ---- 3) Athelney/Edington ---- */
function wikFyrd(why){const F=wikFl(),f=S.player;if(F.fyrd)return null;
  const wl=provsOf('usa');if(!alive('usa')||!wl.length){F.fyrd=-1;wikEdSet('won');return null;}
  let pi=PI.dumnonier;if(S.prov[pi].owner!=='usa'){const p=wikPath(pi,x=>S.prov[x].owner==='usa',null);pi=p?p[p.length-1]:wl[0];}
  const eng=S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat&&PROV_DEF[a.p].reg==='britannien'),pool=eng.length?eng:S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat);
  const best=pool.reduce((m,a)=>Math.max(m,armyPower(a)),0),pat=[['spear','fyrd'],['spear','fyrd'],['sword'],['missile'],['spear','fyrd'],['cav'],['sword'],['missile'],['spear','fyrd'],['spear','fyrd']];
  const a=scenArmy('usa',pi,pat.slice(0,Math.min(armyMax('usa'),pat.length)),null);a.name='Alfreds Fyrd';a.fyrd=1;
  const al=S.armies.find(x=>x.alf&&x.f==='usa'&&x!==a);if(al){a.gen=al.gen;al.gen=newGeneral('usa');delete al.alf;}else a.gen={n:'Alfred',lvl:4,xp:GEN_LV[3],tr:['standhaft','beliebt'],e:ep(),face:0};
  const tgt=Math.max(best*WIK.fyrdRatio,1);
  // zu schwach: Veteranen, dann bessere Waffen und Rüstung (höchstens Stufe 3); zu stark (kleines Spielerheer oder grobe Stufe): Einheiten abziehen, aber nie unter fyrdMin
  for(const L of[[1,0],[1,1],[1,2],[1,3]]){if(armyPower(a)>=tgt)break;for(const u of a.units){u.tier=L[0];u.wpn=L[1];u.arm=L[1];}}
  while(a.units.length>WIK.fyrdMin&&armyPower(a)*(a.units.length-1)/a.units.length>=tgt)a.units.pop();
  try{if(!atWar('usa',f)){const R=SCEN.wikinger.rules,sh=R.shield;R.shield=0;try{declareWar('usa',f,true);}finally{R.shield=sh;}}}catch(e){console.warn('Alfred Krieg',e);}// Alfred ruft den Fyrd: Wessex erklärt den Dänen den Krieg (auch in der Schonfrist)
  a.mp=maxMP(a);a.hold=S.turn+2;F.fyrd=S.turn;F.fyrdT=S.turn;F.fyrdPi=pi;F.fyrdR=best?Math.round(armyPower(a)/best*100)/100:null;
  addLog(`Alfred sammelt den Fyrd: Ein großes Heer (${a.units.length} Einheiten) erscheint in ${PROV_DEF[pi].name} und marschiert auf dein Heer.`,true,'bad');
  wikQ('fyrd',{pi});return a;}
function wikFyrdTarget(a){const f=S.player,hasP=pi=>armiesAt(pi).some(x=>x.f===f&&x.units.length),ok=pi=>{if(!isAct(pi))return false;const o=S.prov[pi].owner;return o===f||o==='usa'||o==='frei'||!atWar('usa',o);};
  if(hasP(a.p))return null;
  return wikPath(a.p,hasP,ok)||wikPath(a.p,pi=>S.prov[pi].owner===f&&PROV_DEF[pi].reg==='britannien',ok);}
// Szenario-Skript: das Fyrd-Heer geht eine Provinz pro Runde auf das nächste Spielerheer zu und greift an, sobald es an eine Spielerprovinz grenzt
function wikFyrdMarch(){const f=S.player;for(const a of S.armies.filter(x=>x.fyrd&&x.units.length)){
  a.hold=S.turn+2;if(a.st==='belagern'){try{liftSiege(a);}catch(e){}}
  const p=wikFyrdTarget(a);if(!p||!p.length)continue;const n=p[0],o=S.prov[n].owner;
  if(o===f){a.mp=0;if(armiesAt(n).some(x=>x.f===f&&x.units.length))PENDING.push({aid:a.id,ti:n});else battleLog(resolveAttack(a,n));}
  else{a.p=n;a.pos=null;a.goal=null;a.mp=0;}}}
// Gilt dieser Angriff als Edington? Erste Schlacht zwischen dem Fyrd-Heer und einem Spielerheer
function wikEdCtx(a,ti){try{if(!wikOn()||!a||scenStepI()!==5)return false;const F=wikFl();if(!F.fyrd||F.fyrd<0||F.edington)return false;const f=S.player;
  if(a.fyrd)return S.prov[ti].owner===f&&armiesAt(ti).some(x=>x.f===f&&x.units.length);
  if(a.f===f)return armiesAt(ti).some(x=>x.fyrd&&x.units.length);return false;}catch(e){return false;}}
/* Bei Schlachtende sind die Einheiten schon abgezogen (Heer kann ausgelöscht sein): dann zählt der Schlachtkontext statt der Heere auf der Karte. */
function wikEdCtx2(ctx){try{if(!wikOn()||scenStepI()!==5)return false;const F=wikFl();if(!F.fyrd||F.fyrd<0||F.edington)return false;const f=S.player,a=ctx.a,D=ctx.defArmies||[];
  if(a.fyrd)return S.prov[ctx.ti].owner===f&&D.some(x=>x.f===f);if(a.f===f)return D.some(x=>x.fyrd);return false;}catch(e){return false;}}
function wikEdSet(res){const F=wikFl();if(F.edington)return;F.edington=res;for(const a of S.armies)if(a.fyrd)delete a.fyrd;F.wedQ=S.turn;
  addLog(res==='won'?'Edington: Du hast Alfreds Fyrd geschlagen. In den Sagen ging dieser Tag anders aus – Wessex liegt offen vor dir.':'Edington: Alfreds Fyrd hat dein Heer geschlagen. Die Dänen müssen verhandeln.',true,res==='won'?'good':'bad');
  try{chronAdd('hist',`Edington: ${res==='won'?'Sieg über Alfreds Fyrd':'Niederlage gegen Alfreds Fyrd'}`);}catch(e){}
  wikQ('wedmore');}
function wikK3(a,ti){try{return wikEdCtx(a,ti)?vkCine('k3'):null;}catch(e){return null;}}
{const _ca=concludeAttack;concludeAttack=function(ctx,win){let ed=false;try{ed=wikEdCtx(ctx.a,ctx.ti)||wikEdCtx2(ctx);}catch(e){}const r=_ca.apply(this,arguments);try{if(ed)wikEdSet((ctx.a.f===S.player?win:!win)?'won':'lost');}catch(e){console.warn('Edington',e);}return r;};}
// Kino „Edington“ (k3) läuft vor der ersten Schlacht, nicht mehr beim Schrittbeginn
{const _sb=startBattle;startBattle=function(o){const c=o&&wikK3(o.a,o.ti);if(c){playCine(c,()=>_sb.call(this,o));return;}return _sb.apply(this,arguments);};}
{const _tk=tokAttack;tokAttack=function(a,ti,cb){const c=wikK3(a,ti);if(c){playCine(c,()=>_tk.call(this,a,ti,cb));return;}return _tk.apply(this,arguments);};}
{const _pp=processPending;processPending=function(done){try{const n=PENDING[0],a=n&&getArmy(n.aid),c=a&&wikK3(a,n.ti);if(c){playCine(c,()=>processPending(done));return;}}catch(e){console.warn('Edington-Kino',e);}return _pp.apply(this,arguments);};}

/* ---- 4) Wedmore: dritte Wahl und Danelag-Vertrag ---- */
function wikUnterwerfen(){const Z=S.scen,F=Z.flags,f=S.player;F.wedmore=1;
  if(!alive('usa')){addLog('Wessex ist untergegangen. Niemand bleibt, den man unterwerfen könnte.',true,'info');return false;}
  try{if(atWar(f,'usa'))makePeace(f,'usa');}catch(e){}makeVassal(f,'usa');const d=dip(f,'usa');d.truce=Math.max(d.truce||0,WIK.peace);scenFame(f,25);
  addLog('Alfred beugt das Knie: Wessex wird dein Vasall und zahlt Tribut. Die Geschichte nimmt hier einen anderen Lauf.',true,'good');
  try{chronAdd('hist','Wessex unterworfen (Alternativgeschichte)');}catch(e){}return true;}
function wikRelocate(a){if(a.boat||!a.units.length)return;try{if(a.st==='belagern'||a.sieg!=null)liftSiege(a);}catch(e){}
  const p=wikPath(a.p,pi=>S.prov[pi].owner===a.f&&isAct(pi),isAct);if(p&&p.length){a.p=p[p.length-1];a.pos=null;a.goal=null;a.mp=0;clearStance(a);a.st=null;}}
function wikDanelag(){const Z=S.scen,F=Z.flags,f=S.player;if(F.danelag!=null)return null;F.danelag=S.turn;
  if(!alive('usa')){addLog('Wessex ist untergegangen: Es gibt keinen Vertrag, und das ganze Land ist Danelag.',true,'info');return null;}
  const toMe=WIK_DANE.map(id=>PI[id]).filter(pi=>pi!=null&&S.prov[pi].owner==='usa'),toWes=WIK_WESS.map(id=>PI[id]).filter(pi=>pi!=null&&S.prov[pi].owner===f);
  // Belagerungen zwischen den Vertragsparteien enden
  try{for(const a of S.armies.slice())if((a.f===f||a.f==='usa')&&a.st==='belagern'&&a.sieg!=null){const o=S.prov[a.sieg]&&S.prov[a.sieg].owner;if((a.f===f&&o==='usa')||(a.f==='usa'&&o===f))liftSiege(a);}}catch(e){}
  try{makePeace(f,'usa');}catch(e){}const d=dip(f,'usa');d.truce=WIK.peace;d.nap=S.turn+WIK.peace;
  const mv=(pi,to)=>{const P=S.prov[pi];if(S.sieges&&S.sieges[pi])delete S.sieges[pi];P[OWN()]=to;P.build=null;P.build2=null;P.q=null;P.prot=null;P.rebel=0;P.unrest=Math.max(P.unrest||0,1);P.uw='Grenzvertrag';P.gar=Math.max(P.gar,2);};
  toMe.forEach(pi=>mv(pi,f));toWes.forEach(pi=>mv(pi,'usa'));
  // Heere stehen nicht im Land der anderen Seite
  for(const a of S.armies.slice()){const o=S.prov[a.p].owner;if(a.boat)continue;if((a.f===f&&o==='usa')||(a.f==='usa'&&o===f))wikRelocate(a);}
  try{refreshOwnership();}catch(e){}
  const nm=L=>L.map(pi=>PROV_DEF[pi].name);Z.dane={me:nm(toMe),wes:nm(toWes),t:S.turn};
  addLog(`Danelag-Vertrag: ${WIK.peace} Runden Frieden mit Wessex, Grenze an der Watling Street.${toMe.length?' An dich fallen: '+nm(toMe).join(', ')+'.':''}${toWes.length?' An Wessex gehen: '+nm(toWes).join(', ')+'.':''}`,true,'good');
  try{chronAdd('peace','Danelag-Vertrag mit Wessex');}catch(e){}
  wikLater(wikDaneShow);return{toMe,toWes};}
function wikDaneShow(){const Z=S.scen,I=Z&&Z.dane;if(!I||I.shown)return;I.shown=1;const L=a=>a.length?a.join(', '):'keine';
  showModal(`${heroOr(wikImg('danelag'),'ev_thron',S.turn)}<p class="eyebrow" style="margin:0 0 6px">Vertrag von Wedmore</p><h2>Das Danelag</h2><p class="sub">${fmtYear(S.year)}</p>
    <p>Alfred und der Dänenkönig ziehen eine Grenze entlang der Themse, der Lea und der alten Römerstraße Watling Street. Im Norden und Osten gilt dänisches Recht, im Süden und Westen herrscht Wessex. ${WIK.peace} Runden lang ruht der Krieg.</p>
    <p class="note">Danelag, an dich: <b>${esc(L(I.me))}</b><br>Wessex, an Wessex: <b>${esc(L(I.wes))}</b><br>Heere ziehen sich aus dem Land der anderen Seite zurück. Die Mischkultur im Danelag bleibt, wie sie ist.</p>`,[{label:'Weiter',cls:'primary'}]);}
{const _sc=scenChoice;scenChoice=function(act){const r=_sc(act);try{if(wikOn()){if(act==='wedmore_tauf'||act==='wedmore_treue')wikDanelag();else if(act==='wedmore_unterwerfen')wikUnterwerfen();}}catch(e){console.warn('Wedmore W6',e);}return r;};}
// Ereignisfenster der Alfred-Phase (über stEvents, Meldungen {k:'wik',id})
function wikEv6(id,m){
  if(id==='alfred')return{E:{id:'wik_alfred',img:wikImg('alfred'),eb:'Akt II · Landnahme',title:()=>'Alfred wird König',text:()=>'Alfred, der jüngste Sohn des Æthelwulf, ist König von Wessex geworden. Er ist kein Mann für den Schildwall um jeden Preis. Er kauft Zeit mit Danegeld, baut Burhs mit Erdwall und Palisade und sammelt ein Heer, das nicht davonläuft. Wessex ist ab jetzt kein leichtes Ziel mehr.',opts:[{label:'Weiter',desc:()=>`Alle ${WIK.burhT} Runden baut Wessex einen Burh an der Grenze. Wessex stellt sich erst zur Schlacht, wenn Alfred es will.`,fx:()=>null}]},ctx:{}};
  if(id==='fyrd'){const F=wikFl();return{E:{id:'wik_fyrd',img:wikImg('fyrd'),eb:'Akt II · Wedmore',title:()=>'Alfred sammelt den Fyrd',text:()=>`Im Sumpf von Athelney hat Alfred die Männer von Somerset, Wiltshire und Hampshire gerufen. Sie kommen mit Speer und Schild, die Bauern neben den Thegns. Ein großes Heer marschiert aus ${F.fyrdPi!=null?PROV_DEF[F.fyrdPi].name:'dem Sumpf'} auf dein Heer zu. Die erste Schlacht wird über den Frieden entscheiden: Edington.`,opts:[{label:'Weiter',desc:()=>'Das Heer von Wessex ist etwa anderthalbmal so stark wie dein größtes Heer in England. Stell dich ihm mit allem, was du hast, oder weiche aus.',fx:()=>null}]},ctx:{}};}
  if(id==='wedmore'){const Z=S.scen,F=Z.flags;if(F.wedmore||!F.edington)return null;const s=stState(S.player),C=stCh(S.player),st=C.steps.find(x=>x.t.indexOf('Wedmore')>=0);if(!st||!st.w)return null;
    const won=F.edington==='won'&&alive('usa'),W=st.w;
    const st1=Object.assign({},st,{txt:won?W.txtWon:W.txt,vo:won?W.txtWon:W.vo,vkey:won?undefined:W.vkey,ki:0,kino:undefined,choice:won?W.choice.concat([W.extra]):W.choice});
    return stChoiceEv(st1,s,C);}
  return null;}

/* ---- Phase D: gekürzte Schrittfolge und alte Spielstände ----
   Neue Folge (9 Schritte): 0 Lindisfarne · 1 Ruhm · 2 Thing · 3 Großes Heer · 4 Landnahme · 5 Wedmore (Alfred-Phase) · 6 Normandie · 7 Miklagard · 8 Vinland.
   Entfallen: Paris (885) und Der Weg der Waräger (900); Island und Grönland ist in den Schritt Vinland eingegangen (zweite Wahl „Erst Island und Grönland besiedeln“, 700 Gold, Ruhm +50).
   Das Kino k5 „Der Weg der Waräger“ läuft jetzt bei Miklagard, k6 „Über das Nordmeer“ bei Vinland. Sprecher (ki) und Kapitelbilder hängen an den Schritten, nicht am Index, und bleiben gültig.
   Alte Spielstände: S.story[f].i zeigt auf die alte Folge (12 Schritte). Weil der Index bis Schritt 5 unverändert bleibt und danach nur Schritte entfallen, rechnet wikMigrate beim Laden einmalig um (Marke scen.w6) – robuster und billiger als Schritte mit Kennung, weil die gesamte Geschichten-Maschinerie (stProg, stEvents, Hooks, Tests) am Index hängt. */
const WIK_OLD=[0,1,2,3,4,5,6,6,7,7,8,8];
function wikMigrate(){const Z=S&&S.scen;if(!Z||Z.id!=='wikinger'||Z.w6)return;Z.w6=1;Z.flags=Z.flags||{};const F=Z.flags,f=S.player,s=S.story&&S.story[f];if(!s||s.done||s.end)return;
  const C=SCEN.wikinger.chapter,o=s.i|0,n=o>=WIK_OLD.length?C.steps.length-1:WIK_OLD[o];
  if(o>=6){s.i=n;s.t0=S.turn;try{s.g=stResolve(f,C.steps[n].g);}catch(e){console.warn(e);}addLog(`Die Geschichte wurde gekürzt (Paris, Waräger und Island entfallen). Du bist jetzt bei „${C.steps[n].t}“.`,true,'info');}
  if(s.i>=4&&!F.alfred){try{wikAlfred(true);}catch(e){console.warn(e);}}
  if(s.i===5&&!F.edington&&!F.wedmore){F.s5T=S.turn;F.wxP=[];F.fyrd=-1;F.edington='lost';F.wedQ=S.turn;wikQ('wedmore');}}// Stand mitten in Wedmore: die Wahl kommt sofort, Edington gilt als historisch verloren
{const _s=startScenario;startScenario=function(id){const r=_s.apply(this,arguments);try{if(id==='wikinger'&&S&&S.scen)S.scen.w6=1;}catch(e){}return r;};}
// Ziel „vertreiben“: kein Heer des Volks g.fac mehr in den Regionen g.regs (zählt erst, wenn der Auslöser g.flag gesetzt hat)
Object.assign(SC_COND,{vertreiben:(f,g)=>{if(!S.scen.flags[g.flag])return[1,1];const R=new Set(g.regs);const n=S.armies.filter(a=>a.f===g.fac&&a.units.length&&R.has(PROV_DEF[a.p].reg)).length;return[n?0:1,1];}});
// Helfer für Auslöser: Volk wiederbeleben bzw. einem Slot ein neues Volk geben, Heer aufstellen
const SCX={
  own:(id,f)=>PI[id]!=null&&S.prov[PI[id]].owner===f,
  revive(slot,people,ids,units,gen){const f=S.player,F=S.fac[slot];if(!F)return null;let pi=null;
    if(F.alive&&provsOf(slot).length)pi=capitalOf(slot)??provsOf(slot)[0];
    else{for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner!==f){pi=i;break;}}if(pi==null)return null;
      const P=S.prov[pi];P[OWN()]=slot;P.act=true;P.unrest=0;P.build=null;Object.assign(F,{alive:true,born:true,gold:Math.max(F.gold||0,300)});if(!F.tech)F.tech={};try{grantOldTechs(F,ep());}catch(e){}F.capP=pi;}
    if(people&&F.people!==people){F.people=people;try{applyPeople(slot);}catch(e){}}
    const a=units?scenArmy(slot,pi,units,gen):null;try{refreshOwnership();}catch(e){}return a;},
  war(a,b){try{const d=dip(a,b);if(d.st==='ally')d.st='peace';declareWar(a,b,true);}catch(e){}}};
Object.assign(SCEN,{
 nobunaga:{n:'Oda Nobunaga',sub:'Das Reich unter Waffen',ep:3,year:1560,ypt:0.28,slot:'yamato',people:'oda',cul:'japanisch',house:'Oda',turns:80,img:'oa_jp_ruler',startGold:400,
  desc:'1560. Japan ist in Fürstentümer zerfallen, der Shōgun in Kyōto ist machtlos. Imagawa Yoshimoto zieht mit einem großen Heer nach Westen. Sein Weg führt durch Owari, das kleine Land des jungen Oda Nobunaga.',
  win:'Oda Nobunaga starb 1582 im Tempel Honnō-ji in Kyōto, verraten von seinem eigenen Feldherrn Akechi Mitsuhide. Toyotomi Hideyoshi und Tokugawa Ieyasu vollendeten, was er begonnen hatte. 1603 wurde Ieyasu Shōgun, und Japan blieb über zweihundertfünfzig Jahre geeint.',
  lose:'Owari fällt an die Imagawa. Der Name Oda verschwindet in den Listen besiegter Häuser, und die Zeit der streitenden Reiche dauert an.',
  feats:['Japan ohne automatische Reichseinigung','Teppō-Schützen gegen Reiterei','Burgen, Märkte und die Fremden aus dem Süden'],
  own:{yamato:['owari'],samniten:['kanto'],tarent:['hokuriku'],epirus:['kinai'],dakier:['chugoku','hakata'],ptolemaeer:['shikoku']},free:['satsuma','mutsu','ezo'],
  peopleOf:{yamato:'oda',samniten:'imagawa',tarent:'asakura',epirus:'miyoshi',dakier:'mori',ptolemaeer:'chosokabe'},
  armies:[{f:'yamato',p:'owari',hero:'Oda Nobunaga',u:[['sword'],['sword'],['spear'],['spear'],['missile'],['cav']]},
   {f:'yamato',p:'owari',gen:'Shibata Katsuie',u:[['spear'],['sword'],['missile']]},
   {f:'samniten',p:'kanto',gen:'Imagawa Yoshimoto',u:[['sword'],['spear'],['spear'],['cav'],['missile']]},
   {f:'samniten',p:'kanto',gen:'Matsudaira Motoyasu',u:[['spear'],['missile']]},
   {f:'tarent',p:'hokuriku',gen:'Asakura Yoshikage',u:[['sword'],['spear'],['spear'],['missile'],['cav']]},
   {f:'epirus',p:'kinai',gen:'Miyoshi Nagayoshi',u:[['sword'],['sword'],['spear'],['missile'],['missile']]},
   {f:'dakier',p:'chugoku',gen:'Mōri Motonari',u:[['sword'],['spear'],['spear'],['missile'],['missile'],['cav']]},
   {f:'ptolemaeer',p:'shikoku',gen:'Chōsokabe Kunichika',u:[['spear'],['missile'],['sword']]}],
  allies:[],wars:[['samniten','yamato']],cap:'owari',rules:{noJpUnify:true},
  reveal:['jp_west','jp_mitte','jp_ost'],
  names:{owari:['Owari','Kiyosu'],kanto:['Suruga und Kai','Sunpu'],hokuriku:['Echizen','Ichijōdani'],kinai:['Kinai','Kyōto'],chugoku:['Chūgoku','Yoshida-Kōriyama'],hakata:['Kyūshū','Hakata'],shikoku:['Shikoku','Okō']},
  chapter:{t:'Oda Nobunaga: Das Reich unter Waffen',img:'oa_jp_ruler',txt:'Owari, im fünften Monat des Jahres 1560. Seit fast hundert Jahren zerfällt Japan in Fürstentümer, die einander belauern. Der Shōgun in Kyōto ist ein Schatten, der Kaiser ein Name auf Urkunden. Oda Nobunaga ist sechsundzwanzig Jahre alt. Man nennt ihn den Narren von Owari, weil er sich kleidet wie ein Stallknecht und mit Bauernsöhnen ringt. Nun zieht Imagawa Yoshimoto, Herr dreier Provinzen, mit einem Heer von über zwanzigtausend Mann nach Westen. Sein Weg nach Kyōto führt mitten durch Owari. Nobunaga hat kaum dreitausend Krieger, und seine Berater raten zur Unterwerfung. In der Nacht lässt er sich die Rüstung bringen und reitet hinaus. Am Himmel ziehen Gewitterwolken auf.',steps:[
   {t:'Akt I · Okehazama',img:'oa_jp_ev_sekigahara',vo:'Imagawas Heer rastet in einer engen Schlucht bei Okehazama und feiert die ersten Siege. Ein schwerer Regen fällt, die Wachen suchen Schutz unter den Bäumen. Nobunaga führt seine Männer über einen Waldweg in den Rücken des Lagers. Ein einziger Angriff kann alles entscheiden.',
    txt:'Imagawas Heer rastet in einer engen Schlucht bei Okehazama und feiert die ersten Siege. Ein schwerer Regen fällt, die Wachen suchen Schutz unter den Bäumen. Nobunaga führt seine Männer über einen Waldweg in den Rücken des Lagers. Die Imagawa stehen in Suruga und Kai, östlich von Owari. Gewinne eine Schlacht. Das Gewitter gibt deinen Heeren 4 Runden lang +25 % Angriff.',g:{wins:1},rew:{gold:250}},
   {t:'Akt I · Das Siegel',vo:'Nach dem Sieg baut Nobunaga seine Burgen aus und nimmt nach Jahren die Burg Inabayama in Mino. Er nennt sie Gifu und lässt sich ein neues Siegel schneiden: Tenka fubu, das Reich unter Waffen. Freie Märkte ohne Zunftzwang locken Händler an. Sein Blick geht nach Westen, nach Kyōto, wo ein vertriebener Erbe der Shōgune um Hilfe bittet.',
    txt:'Nach dem Sieg baut Nobunaga seine Burgen aus und nimmt nach Jahren die Burg Inabayama in Mino. Er nennt sie Gifu und lässt sich ein neues Siegel schneiden: Tenka fubu, das Reich unter Waffen. Freie Märkte ohne Zunftzwang locken Händler an. Als Nächstes ruft Kyōto. Baue die Mauern in Owari auf Stufe II aus.',g:{build:['walls',2,'owari']},rew:{gold:200,tax:0.1}},
   {t:'Akt II · Der Weg nach Kyōto',vo:'Ashikaga Yoshiaki, Bruder des ermordeten Shōgun, sucht einen Beschützer. Mit ihm zieht Nobunaga in die Hauptstadt. Die Miyoshi, die Kyōto beherrschen, werden nicht kampflos weichen. Wer die Hauptstadt hält, spricht im Namen des Reiches.',
    txt:'Ashikaga Yoshiaki, Bruder des ermordeten Shōgun, sucht einen Beschützer. Mit ihm zieht Nobunaga in die Hauptstadt. Die Miyoshi, die Kyōto beherrschen, werden nicht kampflos weichen. Nimm Kinai mit Kyōto, gleich westlich von Owari.',g:{hold:['kinai']},rew:{gold:400}},
   {t:'Akt II · Der Shōgun',vo:'Yoshiaki ist nun Shōgun, doch er besitzt kein Heer. Er erwartet, dass Nobunaga ihm dient, und Nobunaga erwartet das Gegenteil. Im Norden, in Echizen, sammelt Asakura Yoshikage seine Krieger und weigert sich, nach Kyōto zu kommen.',
    txt:'Yoshiaki ist nun Shōgun, doch er besitzt kein Heer. Er erwartet, dass Nobunaga ihm dient, und Nobunaga erwartet das Gegenteil. Im Norden, in Echizen, sammelt Asakura Yoshikage seine Krieger und weigert sich, nach Kyōto zu kommen.',g:{cond:'choice',flag:'nb_shogun',txt:'Über das Verhältnis zum Shōgun entscheiden.'},rew:{gold:0},choice:[
     {l:'Den Shōgun ehren',d:'Ordnung +2 für 30 Runden, Ruhm +10.',act:'nb_ehren'},{l:'Selbst regieren',d:'Steuern +10 % für 30 Runden, Beziehung −10 zu den anderen Fürsten Japans.',act:'nb_selbst'}]},
   {t:'Akt III · Asakura und Azai',vo:'Asakura Yoshikage verweigert den Gehorsam. Nobunagas Schwager Azai Nagamasa stellt sich auf seine Seite. Am Fluss Ane stehen die Heere einander gegenüber. Der Norden muss fallen, bevor sich weitere Feinde verbünden.',
    txt:'Asakura Yoshikage verweigert den Gehorsam. Nobunagas Schwager Azai Nagamasa stellt sich auf seine Seite, die Asakura erklären dir den Krieg. Nimm Echizen, nördlich von Owari.',g:{hold:['hokuriku']},rew:{gold:400}},
   {t:'Akt III · Ishiyama Hongan-ji',vo:'In der Tempelfestung Ishiyama bei Ōsaka sammeln sich die Anhänger der Reinen-Land-Schule, Bauern, Mönche und Samurai. Sie nennen sich Ikkō-ikki, die Bünde des einen Herzens. Über das Meer schicken die Mōri Reis und Waffen in die belagerte Festung. Im Osten aber regt sich ein gefährlicherer Gegner: Takeda Shingen, der Tiger von Kai.',
    txt:'In der Tempelfestung Ishiyama bei Ōsaka sammeln sich die Anhänger der Reinen-Land-Schule, Bauern, Mönche und Samurai. Sie nennen sich Ikkō-ikki, die Bünde des einen Herzens. Über das Meer schicken die Mōri Reis und Waffen, sie stehen nun im Krieg mit dir. Im Osten regen sich die Takeda. Halte Kinai 6 Runden lang, dort wächst die Unruhe.',g:{cond:'holdfor',ids:['kinai'],n:6,k:'nb_ishiyama',txt:'Kinai 6 Runden halten.'},rew:{order:1}},
   {t:'Akt IV · Nagashino',img:'oa_jp_ev_sekigahara',vo:'Takeda Katsuyori, Shingens Sohn, führt die berühmteste Reiterei Japans gegen die Burg Nagashino. Nobunaga lässt Holzzäune errichten und stellt Tausende Teppō-Schützen in Reihen dahinter. Eine Reihe schießt, während die nächste lädt.',
    txt:'Takeda Katsuyori, Shingens Sohn, führt die berühmteste Reiterei Japans gegen die Burg Nagashino. Nobunaga lässt Holzzäune errichten und stellt Tausende Teppō-Schützen in Reihen dahinter. Die Takeda ziehen aus dem Osten heran. Gewinne zwei Schlachten.',g:{wins:2},rew:{gold:500,atk:0.1}},
   {t:'Akt V · Azuchi',img:'oa_jp_yashiki',vo:'Am Biwa-See lässt Nobunaga eine Burg errichten, wie Japan sie noch nicht gesehen hat. Sieben Stockwerke, golden und rot bemalt, mit Sälen voller Malereien. Darunter wächst eine Stadt mit freien Märkten. Im Westen aber warten die Mōri, Herren der Inlandsee.',
    txt:'Am Biwa-See lässt Nobunaga eine Burg errichten, wie Japan sie noch nicht gesehen hat. Sieben Stockwerke, golden und rot bemalt, mit Sälen voller Malereien. Im Westen warten die Mōri. Baue die Mauern in Kinai auf Stufe III aus.',g:{build:['walls',3,'kinai']},rew:{gold:300}},
   {t:'Akt V · Die Nanban',vo:'Portugiesische Händler und Jesuiten kommen an Nobunagas Hof. Sie bringen Musketen, Uhren und Landkarten, und sie wollen predigen. Die buddhistischen Tempel sehen es mit Sorge.',
    txt:'Portugiesische Händler und Jesuiten kommen an Nobunagas Hof. Sie bringen Musketen, Uhren und Landkarten, und sie wollen predigen. Die buddhistischen Tempel sehen es mit Sorge.',g:{cond:'choice',flag:'nb_nanban',txt:'Über die Fremden aus dem Süden entscheiden.'},rew:{gold:0},choice:[
     {l:'Händler und Missionare zulassen',d:'Tanegashima-Musketen sofort, Forschung +10 % für 30 Runden.',act:'nb_mission'},{l:'Nur Handel, keine Mission',d:'Steuern +8 % für 30 Runden.',act:'nb_handel'}]},
   {t:'Akt VI · Der Westen',vo:'Hashiba Hideyoshi, einst Sandalenträger, nun Feldherr, belagert die Burgen der Mōri. Er bittet um Verstärkung. Nobunaga will selbst nach Westen ziehen und lagert mit kleiner Begleitung im Tempel Honnō-ji in Kyōto.',
    txt:'Hashiba Hideyoshi, einst Sandalenträger, nun Feldherr, belagert die Burgen der Mōri. Er bittet um Verstärkung. Nimm Chūgoku, westlich von Kinai.',g:{hold:['chugoku']},rew:{gold:0}}],
   end:{t:'Honnō-ji',txt:'In der Nacht zum zweiten Tag des sechsten Monats 1582 umstellt Akechi Mitsuhide, einer seiner eigenen Feldherren, den Tempel Honnō-ji. Nobunaga stirbt in den Flammen. Doch sein Werk überdauert ihn: Hideyoshi und später Tokugawa Ieyasu vollenden die Einigung Japans. Ein Sprichwort sagt: Nobunaga mischte den Reiskuchen, Hideyoshi buk ihn, und Ieyasu aß ihn. Was soll von Nobunaga bleiben?',opts:[
     {l:'Die Burg Azuchi',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Teppō-Schützen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die freien Märkte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  hooks:{0:f=>{addMod(f,'atk',0.25,4,'Gewitter bei Okehazama');},
   2:f=>{SCX.war(f,'epirus');},
   4:f=>{SCX.war('tarent',f);},
   5:f=>{SCX.war('dakier',f);const i=PI.kinai;if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=Math.min(8,(S.prov[i].unrest||0)+2);},
   6:f=>{const a=SCX.revive('samniten','takeda',['kanto','mutsu','hokuriku'],[['cav'],['cav'],['cav'],['cav'],['sword'],['sword'],['spear'],['spear'],['missile']],'Takeda Katsuyori');
     SCX.war('samniten',f);addLog(a?'Die Takeda ziehen mit ihrer Reiterei nach Westen.':'Die Takeda rüsten im Osten.',true,'bad');}},
  gold:f=>['kanto','chugoku','shikoku'].every(id=>SCX.own(id,f))},
 temujin:{n:'Dschingis Khan',sub:'Der Bund der Filzzelte',ep:2,year:1202,ypt:0.2,slot:'mongol_o',people:'mongolen',cul:'steppe',house:'Borjigin',turns:66,img:'oa_mn_ruler',startGold:300,
  desc:'1202. Zwischen Onon und Kerulen ziehen die Völker der Steppe mit ihren Herden. Temüjin, der Sohn eines vergifteten Häuptlings, hat treue Gefährten und einen mächtigen Verbündeten. Er will alle, die in Filzzelten leben, unter einem Gesetz vereinen.',
  win:'Dschingis Khan starb 1227 während des Feldzugs gegen die Tanguten. Seine Söhne und Enkel eroberten Nordchina, Persien und die Rus. Das Reich der Mongolen wurde das größte zusammenhängende Landreich der Geschichte. Auf seinen Straßen reisten Kaufleute und Gesandte von Venedig bis Peking, um den Preis vieler zerstörter Städte.',
  lose:'Temüjin unterliegt seinen Rivalen. Die Steppe bleibt in Stämme zerteilt, die einander Pferde und Weiden rauben, und außerhalb der Steppe kennt niemand seinen Namen.',
  feats:['Kurultai mit Wahl des Gesetzes','Steppenvölker statt fester Reiche','Belagerungsingenieure gegen die Mauern der Jin'],
  own:{mongol_o:['onon'],rouran:['orchon'],samniten:['selenge'],tarent:['hulunbuir'],epirus:['khovd','dsungarei'],dakier:['shangdu'],xixia:['hexi','amdo'],pergamon:['turfan'],liao:['zhili','shanxi','liaodong','mandschurei','shandong','henan','guanzhong']},
  peopleOf:{mongol_o:'mongolen',rouran:'kereit',samniten:'merkit',tarent:'tataren',epirus:'naiman',dakier:'ongud',xixia:'xixia',pergamon:'uiguren',liao:'jin_j'},
  armies:[{f:'mongol_o',p:'onon',hero:'Temüjin',u:[['cav','mongbog'],['cav','mongbog'],['cav','mongbog'],['cav','mongpanz'],['cav'],['spear']]},
   {f:'mongol_o',p:'onon',gen:'Boʼorchu',u:[['cav','mongbog'],['cav','mongbog'],['cav']]},
   {f:'mongol_o',p:'onon',gen:'Jelme',u:[['cav','mongbog'],['spear'],['spear']]},
   {f:'tarent',p:'hulunbuir',gen:'Megüjin Seʼültü',u:[['cav'],['cav'],['missile'],['spear']]},
   {f:'rouran',p:'orchon',gen:'Toghrul',u:[['cav'],['cav'],['cav'],['spear'],['missile'],['sword']]},
   {f:'samniten',p:'selenge',gen:'Toqtoʼa Beki',u:[['cav'],['cav'],['missile']]},
   {f:'epirus',p:'khovd',gen:'Tayang Khan',u:[['cav'],['cav'],['cav'],['spear'],['missile']]},
   {f:'xixia',p:'hexi',gen:'Li Anquan',u:[['spear'],['spear'],['missile'],['cav'],['sword']]},
   {f:'liao',p:'zhili',gen:'Wanyan Jiujin',u:[['spear'],['spear'],['spear'],['sword'],['sword'],['missile'],['missile'],['cav'],['cav']]},
   {f:'liao',p:'shanxi',gen:'Heshilie Zhizhong',u:[['spear'],['spear'],['missile'],['sword']]}],
  allies:[['mongol_o','rouran']],wars:[['tarent','mongol_o']],cap:'onon',capGrace:6,
  reveal:['mongolei','tarim','cn_nord','cn_west','mandschurei'],
  names:{onon:['Onon und Kerulen','Lager am Onon'],orchon:['Orchon','Lager der Kereit'],selenge:['Selenge','Lager der Merkiten'],hulunbuir:['Hulun Buir','Lager der Tataren'],khovd:['Altai','Lager der Naiman'],shangdu:['Önggüt','Olon Süme'],zhili:['Zhongdu','Zhongdu'],hexi:['Hexi','Xingqing'],shanxi:['Shanxi','Taiyuan'],dsungarei:['Dsungarei','Beschbalik'],turfan:['Turfan','Qocho']},
  chapter:{t:'Dschingis Khan: Der Bund der Filzzelte',img:'oa_mn_jurten',txt:'Die Steppe zwischen Onon und Kerulen, im Jahr 1202. Hier gibt es keine Städte, nur Weiden, Filzzelte und Herden, die mit den Jahreszeiten ziehen. Die Völker der Steppe, Mongolen, Tataren, Kereit, Merkiten und Naiman, rauben einander Pferde und Weidegründe. Temüjin ist der Sohn eines vergifteten Häuptlings. Als Kind wurde er mit seiner Mutter verstoßen, als junger Mann gefangen und mit einem hölzernen Kragen um den Hals durch die Lager geführt. Er ist entkommen. Nun hat er Gefährten, die ihm bis in den Tod folgen würden, und einen mächtigen Verbündeten: Toghrul, den Khan der Kereit. Temüjin verteilt die Beute nach Verdienst, nicht nach Herkunft. Das gefällt den einfachen Kriegern und erschreckt die alten Familien.',steps:[
   {t:'Akt I · Die Tataren',vo:'Die Tataren haben einst Temüjins Vater vergiftet. Sie weiden ihre Herden im Osten, am Hulun-See, und dienen den Kaisern der Jin. Vor der Schlacht verbietet Temüjin seinen Kriegern zu plündern, bevor der Feind geschlagen ist. Die Beute soll danach gerecht verteilt werden.',
    txt:'Die Tataren haben einst Temüjins Vater vergiftet. Sie weiden ihre Herden im Osten, am Hulun-See. Vor der Schlacht verbietet Temüjin seinen Kriegern zu plündern, bevor der Feind geschlagen ist. Nimm Hulun Buir, östlich des Onon.',g:{hold:['hulunbuir']},rew:{gold:200}},
   {t:'Akt I · Ong Khan',vo:'Toghrul, der Ong Khan der Kereit, fürchtet den Aufstieg seines Ziehsohns. Eine geplante Hochzeit wird zur Falle, Temüjin entkommt nur knapp. Die Kereit herrschen im Tal des Orchon, wo später Karakorum entstehen wird.',
    txt:'Toghrul, der Ong Khan der Kereit, fürchtet den Aufstieg seines Ziehsohns. Eine geplante Hochzeit wird zur Falle, Temüjin entkommt nur knapp. Die Kereit brechen das Bündnis. Nimm das Orchon-Tal, westlich des Onon, und lass das Lager am Onon nicht ungeschützt. Fällt es, bleiben 6 Runden, um es zurückzugewinnen.',g:{hold:['orchon']},rew:{gold:300}},
   {t:'Akt II · Merkiten und Naiman',vo:'Im Norden an der Selenge leben die Merkiten, die einst Temüjins Frau Börte raubten. Im Westen am Altai herrschen die Naiman. Bei ihnen sucht Jamukha Zuflucht, Temüjins Blutsbruder und nun sein Rivale.',
    txt:'Im Norden an der Selenge leben die Merkiten, die einst Temüjins Frau Börte raubten. Im Westen am Altai herrschen die Naiman, bei denen Jamukha Zuflucht sucht, Temüjins Blutsbruder und Rivale. Beide erklären dir den Krieg. Nimm die Selenge und den Altai.',g:{any:[['selenge','khovd'],2]},rew:{gold:400}},
   {t:'Akt II · Der Kurultai',img:'oa_mn_ev_kurultai',vo:'Im Jahr 1206 versammeln sich am Quellgebiet des Onon alle Völker der Steppe. Die weiße Standarte mit neun Schweifen wird aufgerichtet. Die Versammlung ruft Temüjin zum Činggis Qan aus, zum Herrscher aller, die in Filzzelten leben. Das Heer wird in Zehner, Hunderter und Tausender geteilt, ohne Rücksicht auf die alten Stämme.',
    txt:'Im Jahr 1206 versammeln sich am Quellgebiet des Onon alle Völker der Steppe. Die weiße Standarte mit neun Schweifen wird aufgerichtet. Die Versammlung ruft Temüjin zum Činggis Qan aus, zum Herrscher aller, die in Filzzelten leben. Das Heer wird in Zehner, Hunderter und Tausender geteilt, ohne Rücksicht auf die alten Stämme. Was soll das Reich zusammenhalten?',g:{cond:'choice',flag:'tm_kurultai',txt:'Im Kurultai entscheiden.'},rew:{gold:0},choice:[
     {l:'Das Gesetz der Yassa',d:'Ordnung +2 für 40 Runden.',act:'tm_yassa'},{l:'Die Garde der Keshig',d:'Angriff +8 % für 40 Runden.',act:'tm_keshig'},{l:'Gerechte Teilung der Beute',d:'Steuern +10 % für 40 Runden.',act:'tm_beute'}]},
   {t:'Akt III · Die Tanguten',vo:'Südlich der Gobi, im Hexi-Korridor, liegt das Reich der Westlichen Xia mit seinen Städten, Kanälen und buddhistischen Klöstern. Es ist der Schlüssel zu den Straßen nach China. Noch nie haben die Mongolen eine ummauerte Stadt erobert.',
    txt:'Südlich der Gobi, im Hexi-Korridor, liegt das Reich der Westlichen Xia mit seinen Städten, Kanälen und Klöstern. Es ist der Schlüssel zu den Straßen nach China. Nimm Hexi, südlich des Orchon.',g:{hold:['hexi']},rew:{gold:400}},
   {t:'Akt III · Die Uiguren',vo:'Der Idiqut der Uiguren von Qocho schickt Gesandte an den Onon. Die Uiguren sind Kaufleute und Schreiber, ihre Schrift wird bald die Schrift der Mongolen sein. Sie bieten an, sich dem Bund anzuschließen.',
    txt:'Der Idiqut der Uiguren von Qocho schickt Gesandte an den Onon. Die Uiguren sind Kaufleute und Schreiber, ihre Schrift wird bald die Schrift der Mongolen sein. Sie bieten an, sich dem Bund anzuschließen.',g:{cond:'choice',flag:'tm_uiguren',txt:'Über das Angebot der Uiguren entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Uiguren aufnehmen',d:'Turfan schließt sich an, Forschung +15 % für 30 Runden.',act:'tm_uig_bund'},{l:'Tribut verlangen',d:'Einmalig 400 Gold, Turfan bleibt eigenständig.',act:'tm_uig_tribut'}]},
   {t:'Akt IV · Zhongdu',vo:'Hinter der Großen Mauer herrscht die Jin-Dynastie über Nordchina, mit Millionen Untertanen und Städten, deren Mauern kein Reiter überspringen kann. Die Önggüt, die an der Mauer wachen, öffnen den Mongolen die Pässe. Chinesische Ingenieure, die zu den Mongolen übergelaufen sind, bauen Wurfmaschinen.',
    txt:'Hinter der Großen Mauer herrscht die Jin-Dynastie über Nordchina, mit Städten, deren Mauern kein Reiter überspringen kann. Die Önggüt, die an der Mauer wachen, schließen sich dir an und öffnen die Pässe. Nimm zwei von Zhongdu, Shanxi und Liaodong. Belagerungsingenieure helfen gegen die Mauern.',g:{any:[['zhili','shanxi','liaodong'],2]},rew:{gold:0}}],
   end:{t:'Der Weg nach Westen',txt:'1215 fällt Zhongdu, das spätere Peking. Vier Jahre danach zieht Dschingis Khan nach Westen gegen das Reich Choresmien, dessen Statthalter in Otrar eine mongolische Karawane töten ließ. Er stirbt 1227, während seine Heere die Tanguten belagern. Sein Reich wird das größte zusammenhängende Landreich der Geschichte, und seine Straßen werden sicher genug für Kaufleute, Mönche und Gesandte, um den Preis vieler zerstörter Städte. Was soll bleiben?',opts:[
     {l:'Die Yassa',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Poststraßen',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Tümen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{1:f=>{SCX.war('rouran',f);},
   2:f=>{SCX.war('samniten',f);SCX.war('epirus',f);},
   4:f=>{SCX.war(f,'xixia');},
   6:f=>{const i=PI.shangdu;if(i!=null&&S.prov[i].owner==='dakier'){S.armies=S.armies.filter(a=>!(a.f==='dakier'&&a.p===i));transferProv('dakier',f,i);S.prov[i].unrest=0;addLog('Die Önggüt öffnen die Pässe an der Großen Mauer und schließen sich dem Bund an.',true,'good');}
     SCX.war(f,'liao');try{refreshOwnership();}catch(e){}}},
  gold:f=>['zhili','liaodong','hexi'].every(id=>SCX.own(id,f))},
 dreibund:{n:'Der Dreibund',sub:'Tlacaelel und das Reich der Mexica',ruler:'Moctezuma Ilhuicamina',ep:3,year:1440,ypt:0.7,slot:'azteken',people:'azteken',cul:'indigen',house:'Acamapichtli',turns:68,img:'av_ev_hochfelder',startGold:400,
  desc:'1440. Tenochtitlan, die Stadt im See, hat mit Texcoco und Tlacopan einen Bund geschlossen. Moctezuma Ilhuicamina wird Tlatoani, an seiner Seite steht sein Halbbruder Tlacaelel. Rings um den See leben Völker, die Kakao, Baumwolle und Federn besitzen.',
  win:'Tlacaelel starb um 1487, im Jahr der Weihe des erneuerten Großen Tempels. Er hatte vier Herrschern gedient und nie selbst die Krone getragen. Das Reich des Dreibunds reichte von der Golfküste bis zum Pazifik. Gut dreißig Jahre später landeten die Spanier an der Küste der Totonaken.',
  lose:'Der Dreibund zerbricht. Die Mexica bleiben ein Volk unter vielen im Hochtal, und die Tributlisten werden für andere geschrieben.',
  feats:['Chinampas gegen den Hunger','Tribut statt Besatzung','Die Purépecha als ungeschlagener Nachbar'],
  own:{azteken:['tenochtitlan'],samniten:['oaxaca'],tarent:['veracruz'],tarasken:['michoacan','zacatecas'],maya:['yucatan'],epirus:['guatemala','nikaragua']},free:['kuba','hispaniola','jamaika','puertorico','panama'],
  peopleOf:{azteken:'azteken',samniten:'mixteken',tarent:'totonaken',tarasken:'tarasken',maya:'maya',epirus:'kiche'}, // REL-AM
  armies:[{f:'azteken',p:'tenochtitlan',hero:'Tlacaelel',u:[['sword','jaguar'],['sword','jaguar'],['spear'],['spear'],['missile'],['missile']]},
   {f:'azteken',p:'tenochtitlan',gen:'Moctezuma Ilhuicamina',u:[['sword','jaguar'],['spear'],['missile']]},
   {f:'samniten',p:'oaxaca',gen:'Atonal',u:[['spear'],['spear'],['missile'],['sword']]},
   {f:'tarent',p:'veracruz',gen:'Herr von Cempoala',u:[['spear'],['missile'],['sword']]},
   {f:'tarasken',p:'michoacan',gen:'Tzitzipandácuare',u:[['missile','tarbog'],['missile','tarbog'],['spear'],['spear'],['sword'],['sword'],['sword']]},
   {f:'epirus',p:'guatemala',gen:'Kʼiqʼab',u:[['spear'],['spear'],['missile'],['sword']]},
   {f:'maya',p:'yucatan',gen:'Tutul Xiu',u:[['sword','holkan'],['spear'],['missile']]}],
  allies:[],wars:[],cap:'tenochtitlan',
  reveal:['neuspanien','mittelamerika'],
  names:{tenochtitlan:['Anáhuac','Tenochtitlan'],oaxaca:['Mixteca','Coixtlahuaca'],veracruz:['Totonacapan','Cempoala'],guatemala:['Soconusco','Xoconochco'],michoacan:['Michoacán','Tzintzuntzan']},
  chapter:{t:'Der Dreibund: Tlacaelel und das Reich der Mexica',img:'av_ev_hochfelder',txt:'Tenochtitlan, im Jahr 1440. Vor zwölf Jahren zahlten die Mexica noch Tribut an die Tepaneken. Dann schlossen sie mit Texcoco und Tlacopan einen Bund, und die alten Herren fielen. Nun wird Moctezuma Ilhuicamina, der Bogenschütze des Himmels, zum Tlatoani gewählt. An seiner Seite steht sein Halbbruder Tlacaelel, der Cihuacoatl. Er will kein König sein, aber er bestimmt, wie das Reich denkt. Er lässt alte Bilderhandschriften verbrennen und neue schreiben, in denen die Mexica das auserwählte Volk der Sonne sind. Rings um die Stadt im See leben Völker, die Kakao, Baumwolle, Federn und Gold besitzen.',steps:[
   {t:'Akt I · Eins Kaninchen',vo:'Frost und Dürre vernichten die Ernten. Im Jahr Eins Kaninchen hungert das ganze Hochtal, Familien verkaufen sich an die Völker der Küste, um Mais zu bekommen. Tlacaelel lässt Speicher anlegen und neue Chinampas aufschütten, schwimmende Gärten aus Schlamm und Schilf im See.',
    txt:'Frost und Dürre vernichten die Ernten. Im Jahr Eins Kaninchen hungert das ganze Hochtal. Tlacaelel lässt Speicher anlegen und neue Chinampas aufschütten, schwimmende Gärten aus Schlamm und Schilf im See. Baue in Tenochtitlan einen Gutshof oder ein Lagerhaus auf Stufe II.',g:{cond:'bau',k:['farm','lagerhaus'],lv:2,p:'tenochtitlan',txt:'Gutshof oder Lagerhaus II in Tenochtitlan.'},rew:{gold:200,order:1}},
   {t:'Akt I · Der Dichterkönig',vo:'Nezahualcóyotl, der Herrscher von Texcoco, ist Baumeister, Gesetzgeber und Dichter. Er rät, einen Damm quer durch den See zu bauen, der das süße Wasser vom salzigen trennt und die Stadt vor Fluten schützt. Andere raten, seine Gesetze und Gärten zum Vorbild zu nehmen.',
    txt:'Nezahualcóyotl, der Herrscher von Texcoco, ist Baumeister, Gesetzgeber und Dichter. Er rät, einen Damm quer durch den See zu bauen, der das süße Wasser vom salzigen trennt und die Stadt vor Fluten schützt. Andere raten, seine Gesetze und Gärten zum Vorbild zu nehmen.',g:{cond:'choice',flag:'db_dichter',txt:'Über den Rat Nezahualcóyotls entscheiden.'},rew:{gold:0},choice:[
     {l:'Den Damm bauen',d:'Ordnung +2 für 30 Runden.',act:'db_damm'},{l:'Gesetze und Gärten von Texcoco',d:'Forschung +15 % für 30 Runden.',act:'db_gesetze'}]},
   {t:'Akt II · Coixtlahuaca',vo:'Im Süden, in den Bergen der Mixteca, liegt Coixtlahuaca, ein reicher Marktort. Dort sind Händler aus Tenochtitlan getötet worden. Moctezuma schickt das Heer. Wer die Mixteca beherrscht, beherrscht die Wege nach Süden und an die Küsten.',
    txt:'Im Süden, in den Bergen der Mixteca, liegt Coixtlahuaca, ein reicher Marktort. Dort sind Händler aus Tenochtitlan getötet worden. Moctezuma schickt das Heer. Nimm die Mixteca, südlich des Hochtals.',g:{hold:['oaxaca']},rew:{gold:300}},
   {t:'Akt II · Totonacapan',vo:'An der Golfküste leben die Totonaken in Städten mit Gärten und Tempeln. Ihr Land ist warm und fruchtbar, hier wachsen Baumwolle und Vanille. Weit im Süden, an der Küste des Pazifiks, liegt Soconusco, das Land des Kakaos und der grünen Quetzalfedern.',
    txt:'An der Golfküste leben die Totonaken in Städten mit Gärten und Tempeln, hier wachsen Baumwolle und Vanille. Später lockt Soconusco im fernen Süden, das Land des Kakaos. Nimm Totonacapan, östlich des Hochtals.',g:{hold:['veracruz']},rew:{gold:300,tax:0.1}},
   {t:'Akt III · Die Blumenkriege',img:'av_ev_tlaxcala',vo:'Tlaxcala, ein Bund von Städten östlich des Hochtals, ist nicht unterworfen. Tlacaelel schlägt Kriege nach Verabredung vor: Zu festen Zeiten sollen die Krieger beider Seiten kämpfen, um Ruhm zu erwerben und Gefangene zu machen, die nach dem Glauben der Mexica den Göttern geopfert werden. Andere wollen Tlaxcala endgültig unterwerfen.',
    txt:'Tlaxcala, ein Bund von Städten östlich des Hochtals, ist nicht unterworfen. Tlacaelel schlägt Kriege nach Verabredung vor: Zu festen Zeiten sollen die Krieger beider Seiten kämpfen, um Ruhm zu erwerben und Gefangene zu machen, die nach dem Glauben der Mexica den Göttern geopfert werden. Andere wollen Tlaxcala endgültig unterwerfen.',g:{cond:'choice',flag:'db_blumen',txt:'Über Tlaxcala entscheiden.'},rew:{gold:0},choice:[
     {l:'Verabredete Kriege',d:'Angriff +8 % für 30 Runden.',act:'db_blumen'},{l:'Tlaxcala unterwerfen wollen',d:'Ruhm +15, aber Ordnung −1 für 15 Runden.',act:'db_tlaxcala'}]},
   {t:'Akt III · Soconusco',vo:'Soconusco an der Pazifikküste liefert Kakaobohnen, mit denen auf den Märkten bezahlt wird, und die Federn des Quetzalvogels. Die Kʼicheʼ und die Städte des Südens wollen es nicht hergeben. Im Westen aber wartet ein Reich, das niemand bezwungen hat: die Purépecha in Michoacán.',
    txt:'Soconusco an der Pazifikküste liefert Kakaobohnen und die Federn des Quetzalvogels. Die Kʼicheʼ wollen es nicht hergeben. Nimm Soconusco, südlich der Mixteca. Im Westen wartet ein Reich, das niemand bezwungen hat: die Purépecha in Michoacán.',g:{hold:['guatemala']},rew:{gold:400}},
   {t:'Akt IV · Der Große Tempel',vo:'In der Mitte Tenochtitlans steht der Große Tempel mit zwei Heiligtümern auf seiner Spitze, eines für den Regengott Tlaloc, eines für Huitzilopochtli, den Gott der Sonne und des Krieges. Jeder Herrscher lässt ihn größer überbauen. Unter Ahuitzotl soll er neu geweiht werden.',
    txt:'In der Mitte Tenochtitlans steht der Große Tempel mit zwei Heiligtümern auf seiner Spitze, für den Regengott Tlaloc und für Huitzilopochtli, den Gott der Sonne und des Krieges. Jeder Herrscher lässt ihn größer überbauen. Baue den Tempel in Tenochtitlan auf Stufe III aus.',g:{build:['temple',3,'tenochtitlan']},rew:{gold:0}}],
   end:{t:'Der Cihuacoatl',txt:'1487 wird der erneuerte Große Tempel geweiht. Tlacaelel hat vier Herrschern gedient und nie selbst die Krone getragen. Das Reich des Dreibunds reicht nun von der Golfküste bis zum Pazifik, Tributlisten verzeichnen Mais, Baumwolle, Kakao und Federn aus Hunderten Orten. Nur die Purépecha haben jeden Angriff abgewehrt. Was soll bleiben?',opts:[
     {l:'Die Tributlisten',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die schwimmenden Gärten',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Kriegerorden',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{2:f=>{SCX.war(f,'samniten');},3:f=>{SCX.war(f,'tarent');},5:f=>{SCX.war(f,'epirus');}},
  gold:f=>SCX.own('michoacan',f)},
 atahualpa:{n:'Atahualpa',sub:'Der Bruderkrieg',ep:3,year:1529,ypt:0.07,slot:'inka',people:'inka_n',cul:'indigen',turns:64,img:'av_tiwanaku',req:['pachacutec'],bonus:true,startGold:500,
  desc:'1529. Der Sapa Inka Huayna Cápac ist an einem unbekannten Fieber gestorben. In Cusco trägt sein Sohn Huáscar die rote Quaste, im Norden folgt das erfahrene Heer seinem Bruder Atahualpa. Zwei Brüder, ein Reich.',
  win:'Die Geschichte verlief anders: Atahualpas Feldherren siegten 1532, doch im selben Jahr nahm Francisco Pizarro ihn in Cajamarca gefangen. Atahualpa ließ einen Raum mit Gold füllen, um sich freizukaufen, und wurde 1533 trotzdem hingerichtet. Das Reich der Inka zerfiel unter Bürgerkrieg, Seuchen und den Spaniern.',
  lose:'Huáscars Heere siegen. Atahualpa wird gefangen, und das Nordheer zerstreut sich. Doch das Reich bleibt geschwächt, und die Fremden an der Küste kommen trotzdem.',
  feats:['Bonus-Geschichte','Bürgerkrieg zweier Brüder','Fremde an der Küste'],
  own:{inka:['quito'],samniten:['cajamarca','cusco','lima','collao','charcas'],iberer:['panama']},
  peopleOf:{inka:'inka_n',samniten:'huascar',iberer:'kastilien'}, // REL-AM
  armies:[{f:'inka',p:'quito',hero:'Atahualpa',u:[['sword','inkakeule'],['sword','inkakeule'],['missile','inkaschl'],['missile','inkaschl'],['spear'],['spear'],['sword','orejon']]},
   {f:'inka',p:'quito',gen:'Chalcuchímac und Quisquis',u:[['sword','inkakeule'],['sword','inkakeule'],['missile','inkaschl'],['missile','inkaschl'],['spear'],['spear'],['spear']]},
   {f:'samniten',p:'cajamarca',gen:'Atoc',u:[['sword','inkakeule'],['spear'],['spear'],['missile','inkaschl'],['missile','inkaschl']]},
   {f:'samniten',p:'cusco',gen:'Huanca Auqui',u:[['sword','inkakeule'],['sword','orejon'],['spear'],['spear'],['missile','inkaschl'],['missile']]},
   {f:'samniten',p:'lima',gen:'Tito Atauchi',u:[['spear'],['spear'],['missile']]}],
  allies:[],wars:[['samniten','inka']],cap:'quito',
  reveal:['peru','neugranada','mittelamerika'],
  names:{quito:['Quitu','Quito'],cajamarca:['Cajamarca','Cajamarca'],lima:['Küste','Pachacámac'],collao:['Collasuyu','Hatuncolla']},
  chapter:{t:'Atahualpa: Der Bruderkrieg',img:'av_tiwanaku',txt:'Quito, im Jahr 1529. Der Sapa Inka Huayna Cápac ist tot, gestorben an einem Fieber, das niemand kannte und das ganze Dörfer leerte. Auch sein ältester Erbe ist tot. In Cusco, dem Nabel der Welt, hat sich sein Sohn Huáscar die rote Quaste aufgesetzt. Hier im Norden aber steht das Heer, das jahrelang mit Huayna Cápac gekämpft hat, und es folgt einem anderen Sohn: Atahualpa. Zwei Brüder, ein Reich, das von Quito bis Chile reicht, und eine Straße, auf der Läufer jede Nachricht in Tagen weitertragen. Noch weiß niemand, dass weit im Norden fremde Schiffe die Küste entlangsegeln.',steps:[
   {t:'Akt I · Tomebamba',vo:'Huáscar verlangt, dass sein Bruder nach Cusco kommt und sich unterwirft. Atahualpa schickt Geschenke, aber er kommt nicht. Da zieht Huáscars Heer nach Norden. In Tomebamba, der Stadt ihres Vaters, wird Atahualpa beinahe gefangen genommen. Er entkommt und sammelt die Krieger des Nordens.',
    txt:'Huáscar verlangt, dass sein Bruder nach Cusco kommt und sich unterwirft. Atahualpa schickt Geschenke, aber er kommt nicht. Da zieht Huáscars Heer von Cajamarca nach Norden. Halte Quito 6 Runden lang.',g:{cond:'holdfor',ids:['quito'],n:6,k:'at_quito',txt:'Quito 6 Runden halten.'},rew:{gold:250}},
   {t:'Akt I · Ambato',vo:'Bei Ambato, unter den schneebedeckten Vulkanen, treffen die Heere aufeinander. Chalcuchímac und Quisquis führen Männer, die zehn Jahre lang an den Grenzen gekämpft haben. Huáscars Krieger kommen aus allen Teilen des Reiches, viele von ihnen zum ersten Mal im Krieg.',
    txt:'Bei Ambato, unter den schneebedeckten Vulkanen, treffen die Heere aufeinander. Chalcuchímac und Quisquis führen Männer, die zehn Jahre lang an den Grenzen gekämpft haben. Gewinne eine Schlacht.',g:{wins:1},rew:{gold:300}},
   {t:'Akt II · Cajamarca',vo:'Der Weg nach Süden führt über die Königsstraße durch das Hochland. In Cajamarca gibt es warme Quellen, Speicher und einen Sonnentempel. Wer Cajamarca hält, beherrscht die Straße zwischen Quito und Cusco.',
    txt:'Der Weg nach Süden führt über die Königsstraße durch das Hochland. Wer Cajamarca hält, beherrscht die Straße zwischen Quito und Cusco. Nimm Cajamarca, südlich von Quito.',g:{hold:['cajamarca']},rew:{gold:300}},
   {t:'Akt II · Die Küste',vo:'An der Küste liegt Pachacámac mit seinem uralten Orakel, zu dem Pilger aus dem ganzen Reich kommen. Die Küstentäler versorgen Huáscars Heere mit Mais und Baumwolle.',
    txt:'An der Küste liegt Pachacámac mit seinem uralten Orakel. Die Küstentäler versorgen Huáscars Heere mit Mais und Baumwolle. Nimm die Küste, südlich von Cajamarca.',g:{hold:['lima']},rew:{gold:400}},
   {t:'Akt III · Quipaipan',vo:'Vor Cusco, bei Quipaipan, stellt sich Huáscar selbst zur Schlacht. Seine Garde trägt die Farben der alten Familien von Cusco. Wer heute siegt, wird Sapa Inka.',
    txt:'Vor Cusco, bei Quipaipan, stellt sich Huáscar selbst zur Schlacht. Wer heute siegt, wird Sapa Inka. Nimm Cusco.',g:{hold:['cusco']},rew:{gold:500}},
   {t:'Akt III · Der gefangene Bruder',vo:'Huáscar ist gefangen. Seine Anhänger in Cusco hoffen noch auf ihn, andere haben sich längst Atahualpa angeschlossen. Was soll mit dem Bruder geschehen?',
    txt:'Huáscar ist gefangen. Seine Anhänger in Cusco hoffen noch auf ihn, andere haben sich längst Atahualpa angeschlossen. Was soll mit dem Bruder geschehen?',g:{cond:'choice',flag:'at_bruder',txt:'Über Huáscar entscheiden.'},rew:{gold:0},choice:[
     {l:'In die Verbannung schicken',d:'Ordnung +1 für 20 Runden, aber Unruhe im Süden.',act:'at_verbannen'},{l:'Gefangen halten',d:'Ordnung +2 für 20 Runden.',act:'at_halten'}]},
   {t:'Akt IV · Fremde an der Küste',img:'av_ev_ankunft',vo:'Bei Tumbes sind Fremde gelandet, kaum zweihundert Mann, mit großen Tieren, Rüstungen aus Eisen und Rohren, die donnern. Ihr Anführer heißt Francisco Pizarro. Er bittet um eine Begegnung mit dem Sapa Inka.',
    txt:'Bei Tumbes sind Fremde gelandet, kaum zweihundert Mann, mit großen Tieren, Rüstungen aus Eisen und Rohren, die donnern. Ihr Anführer heißt Francisco Pizarro. Er bittet um eine Begegnung mit dem Sapa Inka.',g:{cond:'choice',flag:'at_fremde',txt:'Über die Fremden entscheiden.'},rew:{gold:0},choice:[
     {l:'Mit bewaffneter Garde empfangen',d:'Garnisonen +25 % für 15 Runden.',act:'at_garde'},{l:'Angreifen, bevor sie Verbündete finden',d:'Angriff +10 % für 15 Runden.',act:'at_angriff'},{l:'Gesandte schicken',d:'Ordnung +1 für 15 Runden, Beziehung zu Kastilien +15.',act:'at_gesandte'}]},
   {t:'Akt IV · Die Spanier',img:'av_ev_ankunft',vo:'Die Fremden haben Verbündete gefunden: Völker, die von den Inka unterworfen wurden und auf Rache hoffen. Ihre Pferde sind schneller als jeder Läufer, ihre Klingen durchschlagen Baumwollpanzer. Doch sie sind wenige, und sie sind weit von zu Hause.',
    txt:'Die Fremden haben Verbündete unter den unterworfenen Völkern gefunden. Ihre Pferde sind schneller als jeder Läufer, ihre Klingen durchschlagen Baumwollpanzer. Doch sie sind wenige. Vertreibe das Heer der Kastilier aus Peru und Neugranada.',g:{cond:'vertreiben',fac:'iberer',regs:['peru','neugranada'],flag:'at_spanier',txt:'Kein kastilisches Heer mehr in Peru und Neugranada.'},rew:{gold:0}}],
   end:{t:'Cajamarca, 1532',txt:'Am sechzehnten November 1532 empfing Atahualpa die Spanier auf dem Platz von Cajamarca. Ein Mönch reichte ihm ein Buch, das er nicht kannte. Dann fielen Schüsse. In dieser Geschichte aber hat das Reich der vier Teile den Fremden widerstanden. Was soll bleiben?',opts:[
     {l:'Die Königsstraße',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Speicher',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das Nordheer',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{7:f=>{SCX.war('iberer',f);if(S.scen.flags.at_spanier)return;const at=['lima','cajamarca','quito'].map(id=>PI[id]).find(i=>i!=null);
     if(at!=null){scenArmy('iberer',at,[['sword','conquist'],['sword','conquist'],['missile','arkebus'],['cav'],['cav'],['spear']],'Francisco Pizarro');S.scen.flags.at_spanier=1;}
     const pa=PI.panama;if(pa!=null&&S.prov[pa].owner==='iberer')scenArmy('iberer',pa,[['sword','conquist'],['missile','arkebus'],['cav']],'Diego de Almagro');
     try{refreshOwnership();}catch(e){}addLog(`Die Spanier unter Francisco Pizarro ziehen von Tumbes nach ${at!=null?PROV_DEF[at].name:'Süden'}.`,true,'bad');}},
  gold:f=>SCX.own('panama',f)}});
// Entscheidungen der neuen Geschichten
function scenChoiceAS(act){const Z=S.scen,f=S.player;if(!Z)return;const F=S.fac[f],mod=(k,v,t,l)=>addMod(f,k,v,t,l);
  switch(act){
  case 'nb_ehren':Z.flags.nb_shogun=1;mod('order',2,30,'Der Shōgun in Kyōto');scenFame(f,10);break;
  case 'nb_selbst':Z.flags.nb_shogun=1;mod('tax',0.1,30,'Eigene Herrschaft');for(const x of PLAYABLE)if(x!==f&&alive(x)&&facCul(x)==='japanisch')try{relAdd(f,x,-10,'Der Shōgun entmachtet');}catch(e){}break;
  case 'nb_mission':Z.flags.nb_nanban=1;F.tech=F.tech||{};F.tech.tanegashima=true;try{TRC.t=-1;}catch(e){}mod('rp',0.1,30,'Die Nanban');break;
  case 'nb_handel':Z.flags.nb_nanban=1;mod('tax',0.08,30,'Handel mit den Nanban');break;
  case 'tm_yassa':case 'tm_keshig':case 'tm_beute':{Z.flags.tm_kurultai=1;if(act==='tm_yassa')mod('order',2,40,'Die Yassa');else if(act==='tm_keshig')mod('atk',0.08,40,'Die Keshig');else mod('tax',0.1,40,'Gerechte Teilung');
    const h=S.armies.find(a=>a.id===Z.hero);if(h&&h.gen)h.gen.n='Dschingis Khan';try{dynOf(f).ruler.n='Dschingis Khan';}catch(e){}
    F.tech=F.tech||{};if(!F.tech.dezimalheer){F.tech.dezimalheer=true;try{TRC.t=-1;}catch(e){}}scenFame(f,20);addLog('Temüjin heißt nun Činggis Qan, Dschingis Khan.',true,'good');break;}
  case 'tm_uig_bund':{Z.flags.tm_uiguren=1;const i=PI.turfan;if(i!=null&&S.prov[i].owner==='pergamon'){S.armies=S.armies.filter(a=>!(a.f==='pergamon'&&a.p===i));transferProv('pergamon',f,i);S.prov[i].unrest=0;}mod('rp',0.15,30,'Uigurische Schreiber');try{refreshOwnership();}catch(e){}break;}
  case 'tm_uig_tribut':Z.flags.tm_uiguren=1;F.gold+=Math.round(400*EPOCH_COST[ep()]);try{const d=dip(f,'pergamon');d.rel=Math.max(-100,(d.rel||0)-10);}catch(e){}break;
  case 'db_damm':Z.flags.db_dichter=1;mod('order',2,30,'Der Damm von Nezahualcóyotl');break;
  case 'db_gesetze':Z.flags.db_dichter=1;mod('rp',0.15,30,'Gesetze von Texcoco');break;
  case 'db_blumen':Z.flags.db_blumen=1;mod('atk',0.08,30,'Blumenkriege');F.tech=F.tech||{};if(!F.tech.blumenkrieg){F.tech.blumenkrieg=true;try{TRC.t=-1;}catch(e){}}break;
  case 'db_tlaxcala':Z.flags.db_blumen=1;scenFame(f,15);mod('order',-1,15,'Krieg gegen Tlaxcala');break;
  case 'at_verbannen':{Z.flags.at_bruder=1;mod('order',1,20,'Huáscar verbannt');for(const id of['cusco','collao','charcas']){const i=PI[id];if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=Math.min(8,(S.prov[i].unrest||0)+2);}break;}
  case 'at_halten':Z.flags.at_bruder=1;mod('order',2,20,'Huáscar in Gefangenschaft');break;
  case 'at_garde':Z.flags.at_fremde=1;mod('gar',0.25,15,'Garde des Sapa Inka');break;
  case 'at_angriff':Z.flags.at_fremde=1;mod('atk',0.1,15,'Angriff auf die Fremden');break;
  case 'at_gesandte':Z.flags.at_fremde=1;mod('order',1,15,'Gesandte zu den Fremden');try{relAdd(f,'iberer',15,'Gesandte');}catch(e){}break;}}
// ---------- Neue Geschichten Asien, Welle 2: Yi Sun-sin, Kublai Khan ----------
// Stimmen: audio/x_asien2.json (X_BUNDLE), Standbilder: img/in_as2.json (IN_MAP). Neue Ziele: „seesieg“ (Seeschlachten gewinnen, optional zusätzlich Provinzen halten) und „anker“ (eigene Flotte liegt vor einer Küste).
Object.assign(PEOPLE,{
  toyotomi:{name:'Toyotomi',color:'#8a2a3a',prefix:'Sonae',desc:'Toyotomi Hideyoshi hat Japan geeint und schickt seine Heere über das Meer.',next:[]},
  yuan:{name:'Yuan-Dynastie',color:'#2a5a8a',prefix:'Tumen',desc:'Kublai Khan, Großkhan der Mongolen und Kaiser von China.',next:[]},
  ariqboeke:{name:'Ariq Böke',color:'#7a6a3a',prefix:'Tumen',desc:'Kublais jüngerer Bruder, Großkhan der alten Steppe in Karakorum.',next:[]},
  kamakura:{name:'Kamakura-Shogunat',color:'#6a3a5a',prefix:'Sonae',desc:'Die Regenten der Hōjō herrschen für den Shōgun über Japan.',next:[]}});
Object.assign(SC_LEG,{
  yisunsin:{h:'Yi Sun-sin',cul:['koreanisch'],tr:['taktiker','tapfer'],r:{n:'Das Kriegstagebuch',d:'Ordnung +0,5',k:'order',v:0.5}},
  kublai:{h:'Kublai Khan',cul:['steppe','chinesisch'],tr:['baumeister','richter'],r:{n:'Paiza des Großkhans',d:'Steuern +5 %',k:'tax',v:0.05}}});
// Seesiege zählen (für das Ziel „seesieg“)
{const _nb=navalBattle;navalBattle=function(A,D){const r=_nb(A,D);try{const w=r&&r.win?A.f:D.f;stat(w,'seewin',1);}catch(e){}return r;};}
Object.assign(SC_COND,{
  seesieg:(f,g)=>{if(g.foe&&g.at&&S.fac[g.foe]&&PI[g.at]!=null&&S.turn%3===0){const h=fleetSeaPos(PI[g.at]);if(!(S.fleets||[]).some(x=>x.f===g.foe&&x.x!=null&&Math.hypot(x.x-h.x,x.z-h.z)<5))try{SCX.fleet(g.foe,g.at,2,'Neue Flotte');}catch(e){}}const s=stState(f),n=g.n||1,w=Math.max(0,Math.min(n,stv(f,'seewin')-((s&&s.sw0)||0)));if(g.ids){const L=stIds(g.ids),h=L.filter(i=>S.prov[i].owner===f).length;return[w+h,n+L.length];}return[w,n];},
  anker:(f,g)=>{const L=stIds(g.ids),k=g.k||L.length,n=L.filter(i=>{const h=fleetSeaPos(i);return(S.fleets||[]).some(x=>x.f===f&&x.x!=null&&Math.hypot(x.x-h.x,x.z-h.z)<(g.r||1.3));}).length;return[Math.min(n,k),k];}});
Object.assign(SCX,{
  fleet(f,id,n,name,e){const i=PI[id];if(i==null||!S.fac[f])return null;S.fleets=S.fleets||[];const h=fleetSeaPos(i);const fl={id:S.nextId++,f,p:i,x:h.x,z:h.z,n,hp:100,mp:0,mpv2:1,e:e!=null?clamp(e,0,4):ep(),cargo:[],name:name||fleetName(f)};fleetInit(fl);fl.mp=fleetRange(fl);S.fleets.push(fl);return fl;},
  port(id,lv){const i=PI[id];if(i!=null)S.prov[i].b.port=Math.max(S.prov[i].b.port||0,lv||1);}});
Object.assign(SCEN,{
 yisunsin:{n:'Yi Sun-sin',sub:'Die Schildkrötenschiffe',ep:3,year:1592,ypt:0.1,slot:'joseon',people:'joseon',cul:'koreanisch',house:'Jeonju Yi',ruler:'Seonjo',turns:70,img:'oa_cn_ev_schatzflotte',startGold:400,
  desc:'1592. Seit zweihundert Jahren herrscht Frieden im Königreich Joseon. Dann landen bei Busan die Heere des japanischen Reichseinigers Toyotomi Hideyoshi. Im Südwesten hat der Befehlshaber der Flotte von Jeolla, Yi Sun-sin, vorgesorgt.',
  win:'Yi Sun-sin fiel am letzten Tag des Krieges, in der Seeschlacht von Noryang im Dezember 1598. Er hatte keine Seeschlacht verloren. Die japanischen Heere zogen nach Hideyoshis Tod ab. Korea war verwüstet, Hunderttausende waren tot oder verschleppt, doch das Königreich Joseon bestand noch dreihundert Jahre.',
  lose:'Die Flotte von Jeolla geht unter. Ohne Nachschubsperre auf See überrennen die japanischen Heere das Land, und der Hof flieht an die Grenze nach Norden.',
  feats:['Neue Ziele: Seesiege und Flottenfahrten','Schildkrötenschiffe','Die Gerechten Heere','Bündnis mit den Ming'],
  own:{joseon:['jeolla','gongju','pjongan','hamgyong'],yamato:['gyeongju','hanseong','hakata','satsuma','shikoku','chugoku','kinai','owari','hokuriku','kanto','mutsu'],ming:['liaodong','zhili','shandong','henan','shanxi']},
  peopleOf:{joseon:'joseon',yamato:'toyotomi',ming:'ming'},
  armies:[{f:'joseon',p:'jeolla',hero:'Yi Sun-sin',u:[['spear'],['spear'],['spear'],['missile'],['missile'],['missile'],['sword'],['sword'],['art']]},
   {f:'joseon',p:'gongju',gen:'Gwon Yul',u:[['spear'],['missile'],['sword']]},
   {f:'joseon',p:'pjongan',gen:'Kim Myeong-won',u:[['spear'],['missile']]},
   {f:'yamato',p:'gyeongju',gen:'Konishi Yukinaga',u:[['sword'],['spear'],['missile'],['missile']]},
   {f:'yamato',p:'hanseong',gen:'Katō Kiyomasa',u:[['sword'],['sword'],['spear'],['missile'],['missile'],['cav']]},
   {f:'yamato',p:'hakata',gen:'Kobayakawa Takakage',u:[['spear'],['missile'],['sword']]},
   {f:'ming',p:'zhili',u:[['spear'],['spear'],['missile'],['missile'],['art'],['cav']]}],
  allies:[],wars:[['yamato','joseon']],cap:'jeolla',capGrace:6,
  reveal:['korea','jp_west','mandschurei'],
  names:{jeolla:['Jeolla','Yeosu'],gyeongju:['Gyeongsang','Busan'],hanseong:['Gyeonggi','Hanseong'],gongju:['Chungcheong','Gongju'],pjongan:['Pyeongan','Pjöngjang'],hamgyong:['Hamgyeong','Hamhung']},
  chapter:{t:'Yi Sun-sin: Die Schildkrötenschiffe',img:'oa_cn_ev_schatzflotte',txt:'Jeolla, an der Südwestküste Koreas, im Frühjahr 1592. Seit zweihundert Jahren herrscht Frieden im Königreich Joseon. Gelehrte streiten am Hof über Rangfolgen und Zeremonien, die Festungen verfallen. Nur der Befehlshaber der Flotte von Jeolla, Yi Sun-sin, lässt Kanonen gießen, Seeleute drillen und ein seltsames Schiff bauen: gedeckt wie der Rücken einer Schildkröte, mit Eisenspitzen auf dem Dach und einem Drachenkopf, aus dem Rauch quillt. Am dreizehnten Tag des vierten Monats erscheinen vor Busan über siebenhundert japanische Schiffe.',steps:[
   {t:'Akt I · Busan fällt',vo:'Busan fällt am ersten Tag. Zwanzig Tage später zieht Konishi Yukinaga in Hanseong ein, der König flieht nach Norden. Das Land steht offen. Nur der Südwesten, die Kornkammer Jeolla, ist noch unberührt. Von dort soll der Widerstand ausgehen.',
    txt:'Busan fällt am ersten Tag, zwanzig Tage später zieht Konishi Yukinaga in Hanseong ein, und der König flieht nach Norden. Nur Jeolla, die Kornkammer im Südwesten, ist noch unberührt. Halte Jeolla 6 Runden. Deine Flotte liegt im Hafen von Yeosu.',g:{cond:'holdfor',ids:['jeolla'],n:6,k:'ys_jeolla',txt:'Jeolla 6 Runden halten.'},rew:{gold:200}},
   {t:'Akt II · Okpo',vo:'Die japanischen Heere ziehen nach Norden, ihr Nachschub kommt über das Meer. Vor der Küste von Gyeongsang, bei Okpo, liegen ihre Transportschiffe. Yi Sun-sin läuft mit seiner Flotte aus.',
    txt:'Die japanischen Heere ziehen nach Norden, ihr Nachschub kommt über das Meer. Vor der Küste von Gyeongsang, östlich von Jeolla, liegen ihre Transportschiffe. Führe deine Flotte vor die Küste von Gyeongsang.',g:{cond:'anker',ids:['gyeongju'],txt:'Eine Flotte vor die Küste von Gyeongsang (Busan) bringen.'},rew:{gold:200}},
   {t:'Akt II · Hansando',img:'oa_cn_ev_schatzflotte',vo:'Bei der Insel Hansan lockt Yi die japanische Flotte aus einer engen Bucht ins offene Wasser. Dort schließen seine Schiffe einen Halbkreis wie die Flügel eines Kranichs. Wer die See beherrscht, schneidet den Heeren an Land den Nachschub ab.',
    txt:'Bei der Insel Hansan lockt Yi die japanische Flotte ins offene Wasser und schließt seine Schiffe zu einem Halbkreis wie die Flügel eines Kranichs. Wer die See beherrscht, schneidet den Heeren an Land den Nachschub ab. Gewinne 2 Seeschlachten.',g:{cond:'seesieg',n:2,foe:'yamato',at:'gyeongju',txt:'2 Seeschlachten gewinnen.'},rew:{gold:300,atk:0.05}},
   {t:'Akt III · Die Gerechten Heere',vo:'Überall im Land greifen Bauern, Mönche und Gelehrte zu den Waffen. Man nennt sie die Gerechten Heere. Sie kennen jeden Pass und jede Furt, überfallen Nachschubzüge und verschwinden wieder in den Bergen.',
    txt:'Überall greifen Bauern, Mönche und Gelehrte zu den Waffen, die Gerechten Heere. In Chungcheong sammeln sie sich unter Gwak Jae-u. Gewinne 2 Schlachten an Land.',g:{wins:2},rew:{order:1,gold:200}},
   {t:'Akt IV · Pjöngjang und Haengju',vo:'Der Kaiser der Ming schickt ein Heer über den Yalu. Sein Feldherr Li Rusong bringt Kanonen mit. Gemeinsam mit den Koreanern soll er die Hauptstadt befreien. Bei der Festung Haengju tragen sogar die Frauen Steine in ihren Schürzen auf die Mauern.',
    txt:'Der Kaiser der Ming schickt ein Heer unter Li Rusong über den Yalu nach Liaodong, nördlich von Pyeongan. Ming und Joseon sind nun verbündet. Nimm die Hauptstadt Hanseong zurück.',g:{hold:['hanseong']},rew:{gold:400}},
   {t:'Akt V · Myeongnyang',vo:'Neid und Intrigen am Hof bringen Yi ins Gefängnis. Sein Nachfolger Won Gyun verliert bei Chilcheollyang fast die ganze Flotte. Yi wird freigelassen und findet noch dreizehn Schiffe. In der engen Meerenge von Myeongnyang, wo die Strömung wie ein Fluss rauscht, erwartet er eine Flotte, die zehnmal größer ist.',
    txt:'Intrigen am Hof bringen Yi ins Gefängnis, und sein Nachfolger verliert bei Chilcheollyang fast die ganze Flotte. Yi kommt frei und findet noch dreizehn Schiffe. Eine japanische Flotte nähert sich Jeolla. Gewinne eine Seeschlacht.',g:{cond:'seesieg',n:1,foe:'yamato',at:'gyeongju',txt:'1 Seeschlacht gewinnen.'},rew:{gold:300}},
   {t:'Akt VI · Noryang',vo:'Hideyoshi ist tot, die japanischen Heere sollen heimkehren. In der Meerenge von Noryang stellt Yi die letzte Flotte, die sie abholen soll. Es ist die letzte Schlacht dieses Krieges.',
    txt:'Hideyoshi ist tot, die japanischen Heere sollen heimkehren. In der Meerenge von Noryang vor Gyeongsang stellt Yi die Flotte, die sie abholen soll. Gewinne eine Seeschlacht und nimm Gyeongsang mit Busan zurück.',g:{cond:'seesieg',n:1,ids:['gyeongju'],foe:'yamato',at:'gyeongju',txt:'1 Seeschlacht gewinnen und Gyeongsang (Busan) halten.'},rew:{gold:0}}],
   end:{t:'Noryang, 1598',txt:'In der Morgendämmerung des sechzehnten Dezember 1598 trifft eine Kugel Yi Sun-sin auf dem Deck seines Flaggschiffs. Er bittet, seinen Tod zu verschweigen, bis die Schlacht vorbei ist. Die Trommeln schlagen weiter, und erst als die letzten Schiffe der Japaner fliehen, erfahren seine Männer, dass ihr Admiral gefallen ist. Das Land ist verwüstet, doch Joseon besteht. Was soll bleiben?',opts:[
     {l:'Die Schildkrötenschiffe',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Gerechten Heere',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Das Bündnis mit den Ming',d:'Steuern +10 % für 40 Runden',fx:{tax:0.1}}]}},
  hooks:{0:f=>{SCX.port('jeolla',2);{const i=PI.jeolla;if(i!=null){const P=S.prov[i];P.b.walls=Math.max(P.b.walls||0,2);P.gar=Math.max(P.gar||0,12);}}SCX.port('gyeongju',1);SCX.port('hakata',1);SCX.fleet(f,'jeolla',9,'Flotte von Jeolla');SCX.fleet('yamato','gyeongju',2,'Transportflotte');SCX.fleet('yamato','hakata',3,'Flotte von Hizen');
     const F=S.fac[f];F.tech=F.tech||{};if(!F.tech.geobukseon){F.tech.geobukseon=true;try{TRC.t=-1;}catch(e){}}addLog('Yi Sun-sin hat Schildkrötenschiffe bauen lassen.',true,'good');},
   2:f=>{if(!(S.fleets||[]).some(x=>x.f==='yamato'))SCX.fleet('yamato','gyeongju',3,'Flotte von Wakisaka');SCX.fleet('yamato','hakata',3,'Flotte von Kuki');},
   3:f=>{const i=PI.gongju;if(i!=null&&S.prov[i].owner===f)scenArmy(f,i,[['spear'],['spear'],['missile'],['sword']],'Gwak Jae-u');addLog('Die Gerechten Heere erheben sich in Chungcheong.',true,'good');},
   4:f=>{try{const d=dip(f,'ming');d.st='ally';d.rel=Math.max(d.rel||0,60);}catch(e){}SCX.war('ming','yamato');
     const i=PI.liaodong;if(i!=null&&S.prov[i].owner==='ming')scenArmy('ming',i,[['spear'],['spear'],['sword'],['missile'],['missile'],['art'],['art'],['cav']],'Li Rusong');addLog('Ein Heer der Ming unter Li Rusong überschreitet den Yalu.',true,'good');},
   5:f=>{const mine=(S.fleets||[]).filter(x=>x.f===f).sort((a,b)=>b.n-a.n);mine.slice(1).forEach(x=>killFleet(x));if(mine[0]){mine[0].n=Math.min(mine[0].n,5);mine[0].hp=100;}else SCX.fleet(f,'jeolla',4,'Die dreizehn Schiffe');
     SCX.fleet('yamato','gyeongju',3,'Flotte von Tōdō');addLog('Bei Chilcheollyang geht fast die ganze Flotte verloren. Yi Sun-sin sammelt die letzten Schiffe.',true,'bad');},
   6:f=>{SCX.fleet('yamato','gyeongju',4,'Flotte von Shimazu');}},
  gold:f=>['jeolla','gongju','pjongan','hamgyong','hanseong','gyeongju'].every(id=>SCX.own(id,f))},
 kublai:{n:'Kublai Khan',sub:'Der Große Khan in Dadu',ep:2,year:1260,ypt:0.3,slot:'mongol_o',people:'yuan',cul:'steppe',house:'Borjigin',ruler:'Kublai',turns:74,img:'oa_mn_ruler',req:['temujin'],bonus:true,startGold:500,
  desc:'1260. Der Großkhan Möngke ist tot. In Karakorum lässt sich sein Bruder Ariq Böke zum Großkhan ausrufen, am Rand der chinesischen Ebene tut es Kublai. Im Süden wartet das Reich der Song, das reichste Land der Welt.',
  win:'Kublai Khan starb 1294 in Dadu, dem heutigen Peking. Er hatte China nach Jahrhunderten der Teilung wieder vereint und den Kaisertitel der Yuan angenommen. Seine Flotten scheiterten vor Japan und Java, doch auf dem Großen Kanal kam Reis aus dem Süden in seine neue Hauptstadt, und Kaufleute aus Venedig erzählten in Europa von ihr.',
  lose:'Kublai unterliegt. Die Mongolen bleiben ein Reich der Steppe, das China nur plündert, und die Song herrschen weiter im Süden.',
  feats:['Bonus nach Dschingis Khan','Neue Ziele: Seesieg und Flottenfahrt','Belagerung mit Gegengewichtsschleudern','Die Stürme vor Japan'],
  own:{mongol_o:['shangdu','zhili','shanxi','shandong','henan','guanzhong','liaodong','mandschurei','hulunbuir','hexi','amdo','yunnan'],rouran:['orchon','selenge','khovd','onon','dsungarei'],song:['hubei','jiangnan','zhejiang','jiangxi','hunan','fujian','lingnan','guangxi','sichuan'],heian:['hakata','satsuma','shikoku','chugoku','kinai','owari','hokuriku','kanto','mutsu'],goryeo:['pjongan','hanseong','gyeongju','hamgyong','gongju','jeolla']},
  peopleOf:{mongol_o:'yuan',rouran:'ariqboeke',song:'song',heian:'kamakura'},
  armies:[{f:'mongol_o',p:'shangdu',hero:'Kublai',u:[['cav','mongbog'],['cav','mongbog'],['cav','mongbog'],['cav','mongpanz'],['cav','mongpanz'],['spear'],['spear'],['missile'],['art','chinkat']]},
   {f:'mongol_o',p:'henan',gen:'Bayan',u:[['cav','mongbog'],['spear'],['spear'],['missile']]},
   {f:'mongol_o',p:'zhili',gen:'Liu Bingzhong',u:[['spear'],['missile']]},
   {f:'rouran',p:'orchon',gen:'Ariq Böke',u:[['cav','mongbog'],['cav'],['cav'],['missile']]},
   {f:'rouran',p:'selenge',u:[['cav'],['spear']]},
   {f:'song',p:'hubei',gen:'Lü Wenhuan',u:[['spear'],['spear'],['missile'],['missile'],['sword']]},
   {f:'song',p:'jiangnan',gen:'Jia Sidao',u:[['spear'],['spear'],['missile'],['sword'],['cav']]},
   {f:'song',p:'zhejiang',u:[['spear'],['missile'],['sword']]},
   {f:'song',p:'sichuan',u:[['spear'],['missile'],['sword']]}],
  allies:[['mongol_o','goryeo']],wars:[['rouran','mongol_o']],cap:'shangdu',capGrace:6,
  reveal:['mongolei','cn_nord','cn_west','cn_mitte','cn_sued','mandschurei','korea'],
  names:{shangdu:['Kaiping','Shangdu'],zhili:['Dadu','Dadu'],orchon:['Orchon','Karakorum'],hubei:['Xiangyang','Xiangyang'],zhejiang:['Zhejiang',"Lin'an"],lingnan:['Lingnan','Guangzhou']},
  chapter:{t:'Kublai Khan: Der Große Khan in Dadu',img:'oa_mn_ruler',txt:'Kaiping, Frühjahr 1260. Möngke, der Großkhan der Mongolen, ist vor den Mauern einer chinesischen Festung gestorben. Seine Brüder streiten um das Erbe. In Karakorum, der alten Hauptstadt in der Steppe, lässt sich Ariq Böke zum Großkhan ausrufen. Hier, am Rand der chinesischen Ebene, tut es Kublai. Er hat chinesische Berater, liest die Klassiker in Übersetzung und weiß: Man kann ein Reich vom Pferd aus erobern, aber nicht vom Pferd aus regieren. Im Süden wartet das Reich der Song, das reichste Land der Welt, mit Städten von einer Million Menschen.',steps:[
   {t:'Akt I · Zwei Großkhane',vo:'Zwei Großkhane kann es nicht geben. Ariq Böke hat die alten Familien der Steppe hinter sich, Kublai das Getreide und die Werkstätten Nordchinas. Wer Karakorum hält, hält das Herz des Reiches.',
    txt:'Zwei Großkhane kann es nicht geben. Ariq Böke hat die alten Familien der Steppe hinter sich, Kublai das Getreide und die Werkstätten Nordchinas. Nimm Karakorum im Orchon-Tal, nordwestlich von Kaiping.',g:{hold:['orchon']},rew:{gold:300}},
   {t:'Akt II · Dadu',vo:'Kublai lässt eine neue Hauptstadt bauen, nahe den Ruinen der alten Jin-Stadt Zhongdu. Die Straßen verlaufen gerade wie auf einem Schachbrett, ein Trommelturm gibt die Stunden an. Man nennt sie Dadu, die Große Hauptstadt.',
    txt:'Kublai lässt eine neue Hauptstadt bauen, mit geraden Straßen wie auf einem Schachbrett und einem Trommelturm. Man nennt sie Dadu, die Große Hauptstadt. Baue die Befestigung der Stufe II in Dadu.',g:{build:['walls',2,'zhili']},rew:{gold:300}},
   {t:'Akt II · Der Name Yuan',vo:'Im Jahr 1271 gibt Kublai seinem Reich einen chinesischen Namen: Yuan, der Ursprung. Seine mongolischen Gefährten murren. Sollen sie Kaiser werden wie die Söhne des Himmels, oder Herren der Steppe bleiben?',
    txt:'Im Jahr 1271 gibt Kublai seinem Reich einen chinesischen Namen: Yuan, der Ursprung. Seine mongolischen Gefährten murren. Wie soll das Reich regiert werden?',g:{cond:'choice',flag:'kb_name',txt:'Über die Ordnung des Reiches entscheiden.'},rew:{gold:0},choice:[
     {l:'Yuan: chinesische Ordnung',d:'Ordnung +2 und Steuern +10 % für 40 Runden.',act:'kb_yuan'},{l:'Die Sitten der Steppe',d:'Angriff +10 % für 40 Runden.',act:'kb_steppe'}]},
   {t:'Akt III · Xiangyang',vo:'Am Han-Fluss sperren die Doppelstädte Xiangyang und Fancheng den Weg nach Süden. Fünf Jahre halten sie stand. Dann bringen zwei Ingenieure aus Persien, Ismail und Ala ad-Din, eine neue Wurfmaschine mit Gegengewicht. Ihre Steine durchschlagen die Mauern.',
    txt:'Am Han-Fluss sperren die Doppelstädte Xiangyang und Fancheng den Weg nach Süden, südlich von Henan. Die Song stehen jetzt im Krieg mit dir. Zwei Ingenieure aus Persien bringen Gegengewichtsschleudern. Nimm Xiangyang.',g:{hold:['hubei']},rew:{gold:400}},
   {t:"Akt IV · Lin'an",vo:"Bayan führt das Heer den Jangtse hinab. Die Städte am Fluss öffnen eine nach der anderen die Tore. Im Jahr 1276 übergibt die Kaiserinwitwe der Song die Hauptstadt Lin'an, ohne dass es zum Sturm kommt.",
    txt:"Bayan führt das Heer den Jangtse hinab, die Städte öffnen eine nach der anderen die Tore. Nimm Jiangnan und Lin'an in Zhejiang, östlich von Xiangyang.",g:{hold:['jiangnan','zhejiang']},rew:{gold:400}},
   {t:'Akt V · Der Süden',vo:'Treue Minister fliehen mit zwei Kinderkaisern nach Süden, an die Küste von Fujian und Guangdong. Noch immer kämpfen Städte im Namen der Song.',
    txt:'Treue Minister fliehen mit zwei Kinderkaisern an die Küste im Süden. Nimm zwei von Fujian, Lingnan und Jiangxi, südlich von Zhejiang.',g:{any:[['fujian','lingnan','jiangxi'],2]},rew:{gold:300}},
   {t:'Akt VI · Die Flotte',vo:'Die letzten Getreuen der Song sammeln sich auf Schiffen vor der Küste von Guangzhou. Die Mongolen, ein Volk der Steppe, brauchen nun eine Flotte. Chinesische und koreanische Werften bauen sie.',
    txt:'Die letzten Getreuen der Song sammeln sich auf Schiffen vor der Küste von Guangzhou. Chinesische Werften haben dir in Zhejiang eine Flotte gebaut. Bring sie vor die Küste von Lingnan.',g:{cond:'anker',ids:['lingnan'],txt:'Eine Flotte vor die Küste von Lingnan (Guangzhou) bringen.'},rew:{gold:200}},
   {t:'Akt VII · Yamen',vo:'Im Frühjahr 1279 liegen über tausend Schiffe der Song bei Yamen, mit Seilen aneinandergebunden zu einer schwimmenden Festung. Der Kanzler Lu Xiufu trägt den achtjährigen Kaiser auf dem Rücken. Mit dieser Schlacht endet die Song-Dynastie.',
    txt:'Im Frühjahr 1279 liegt die letzte Flotte der Song bei Yamen, die Schiffe mit Seilen aneinandergebunden. Gewinne eine Seeschlacht.',g:{cond:'seesieg',n:1,foe:'song',at:'lingnan',txt:'1 Seeschlacht gewinnen.'},rew:{gold:300}},
   {t:'Akt VIII · Der Götterwind',vo:'Ganz China gehorcht nun einem Herrscher. Doch die Regenten von Japan haben Kublais Gesandte abgewiesen. Eine Flotte könnte sie strafen, doch die See vor Japan ist im Herbst voller Stürme.',
    txt:'Ganz China gehorcht nun einem Herrscher. Doch die Regenten von Japan haben Kublais Gesandte abgewiesen. Eine Flotte könnte sie strafen, doch die See vor Japan ist im Herbst voller Stürme.',g:{cond:'choice',flag:'kb_japan',txt:'Über Japan entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Flotte nach Japan',d:'Ruhm +15, doch ein Sturm kann die Flotte vernichten.',act:'kb_flotte'},{l:'Gesandtschaft und Handel',d:'Steuern +8 % für 30 Runden, bessere Beziehung zu Japan.',act:'kb_handel'}]}],
   end:{t:'Der Kaiser der Yuan',txt:'Kublai regiert als Großkhan der Mongolen und als Kaiser von China. In Dadu empfängt er Gesandte aus Persien, Korea und Annam, und ein junger Kaufmann aus Venedig, Marco Polo, dient ihm viele Jahre. Der Große Kanal wird bis vor die Tore der Hauptstadt verlängert. Was soll bleiben?',opts:[
     {l:'Der Große Kanal',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Poststationen',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Belagerungskunst',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{3:f=>{SCX.war(f,'song');const i=PI.henan;if(i!=null&&S.prov[i].owner===f)scenArmy(f,i,[['art','chinkat'],['art','chinkat'],['spear'],['spear']],'Ismail und Ala ad-Din');addLog('Persische Ingenieure bringen Gegengewichtsschleudern nach Henan.',true,'good');},
   6:f=>{SCX.port('zhejiang',1);const a=['zhejiang','jiangnan','fujian'].find(id=>SCX.own(id,f));SCX.fleet(f,a||'zhejiang',6,'Flotte des Zhang Hongfan');},
   7:f=>{SCX.fleet('song','lingnan',4,'Die letzte Flotte der Song');}},
  gold:f=>['lingnan','sichuan','yunnan'].every(id=>SCX.own(id,f))}});
