function hofRound2(f){const F=S.fac[f];if(!F.hof||f!==S.player)return;for(const o of OKEYS){const m=F.hof[o];if(!m)continue;minMigrate(m);m.xp=(m.xp||0)+1;const up=[40,100].filter(x=>x<=m.xp).length;if(up>(m.lvx||0)){m.lvx=up;if(m.s<3){m.s++;addLog(`${m.n} (${offName(o,f)}) ist mit dem Amt gewachsen: Stufe ${m.s}.`,true,'good');}}m.loy=clamp((m.loy||60)+(F.gold<0?-1:0.2),0,100);}}

/* ===================== MEHRSPIELER ===================== */
// Zwei bis vier Herrscher im selben Spiel. Hotseat am selben Gerät oder online über den gemeinsamen Speicher des Artefakts.
// S.mp={gid|null,humans:[f…],seats:[{fac,uid}],seen:{f:logN},knownBy:{f:[…]},nemBy:{f:{…}},ver}
function isHuman(f){return!!(S&&S.mp&&S.mp.humans.includes(f));}
function isHumanP(f){return!!S&&(f===S.player||isHuman(f));}
function mpLiving(){return S&&S.mp?S.mp.humans.filter(f=>alive(f)):[];}
function mpMyUid(){return CLOUD.uid||'local';}
function mpSeat(f){return S&&S.mp?S.mp.seats.find(s=>s.fac===f):null;}
function mpIsMine(f){const s=mpSeat(f);return!!s&&(!S.mp.gid||s.uid===mpMyUid());}
// Blickwinkel wechseln: Spieler, Kartenwissen und Erzfeind gehören jeweils einem Herrscher
function mpSwitch(f){const M=S&&S.mp;if(!M||S.player===f)return;
  M.knownBy=M.knownBy||{};M.nemBy=M.nemBy||{};
  M.knownBy[S.player]=S.known;M.nemBy[S.player]=S.nem||null;
  S.player=f;S.known=M.knownBy[f]||PROV_DEF.map(()=>false);S.nem=M.nemBy[f]||null;S.rk={};
  discover();}
// Kurz aus Sicht eines anderen Herrschers rechnen (nur Spielerkennung, ohne Kartenwissen)
function asP(f,fn){if(!S||!S.mp||!isHuman(f)||f===S.player)return fn();const o=S.player;S.player=f;try{return fn();}finally{S.player=o;}}
function mpRelevant(f,seen){const nm=FACTIONS[f].name;return S.log.filter(e=>(e.n||0)>seen&&((e.p&&e.w===f)||(typeof e.t==='string'&&e.t.includes(nm))));}

function mpEndTurn(){
  if(!S||busy)return;const M=S.mp,me=S.player;
  if(M.gid&&!mpIsMine(me)){toast('Du bist gerade nicht am Zug.');return;}
  busy=true;AUDIO.sfx('turn');UI.mode='idle';UI.sel=null;UI.army=null;UI.preview=null;
  M.seen[me]=S.logN||0;
  const L=mpLiving(),next=L[L.indexOf(me)+1];
  if(next){mpSwitch(next);busy=false;mpHandOff();return;}
  // Letzter Herrscher der Runde: jetzt handelt die Welt
  PENDING.length=0;
  for(const f of PLAYABLE)if(!isHuman(f)){aiDiplomacy(f);aiFaction(f);}
  for(const h of L){mpSwitch(h);try{nemesisRound();}catch(e){console.warn('Erzfeind',e);}}
  processPending(()=>{
    newRound();for(const h of mpLiving()){mpSwitch(h);try{advanceGoals();}catch(e){console.warn(e);}}
    refreshOwnership();
    const A=mpLiving();busy=false;
    if(!A.length){S.over=true;mpSave();refresh();showModal(`<h2>Alle Herrscher sind gefallen</h2><p class="sub">${fmtYear(S.year)}</p><p>Kein Reich der Mitspieler hat überlebt. Die Geschichte geht ohne euch weiter.</p>`,[{label:'Hauptmenü',cls:'primary',fn:showStart}]);return;}
    mpSwitch(A[0]);mpHandOff();
  });
}
function mpSave(){if(S&&S.mp&&!S.mp.gid)save(KEY_AUTO);}
async function mpHandOff(){const M=S.mp,f=S.player;
  refreshOwnership();refresh();
  if(M.gid){mpCover(`<p class="mpc-sub">Zug wird übertragen …</p>`,[]);const ok=await mpPush();
    if(!ok){mpCover(`<h2>Übertragung fehlgeschlagen</h2><p>Der Spielstand konnte nicht gespeichert werden. Prüfe die Verbindung.</p>`,[{label:'Erneut versuchen',cls:'primary',fn:mpHandOff},{label:'Hauptmenü',fn:mpLeave}]);return;}}
  else save(KEY_AUTO);
  if(mpIsMine(f))mpPass();else mpWait();
}
// Deckblatt beim Hotseat: verdeckt die Karte, bis der nächste Herrscher bereit ist
function mpCover(html,btns){let el=$('#mpCover');if(!el){el=document.createElement('div');el.id='mpCover';document.body.appendChild(el);}
  el.hidden=false;el.innerHTML=`<div class="mpc">${html}<div class="mpc-act">${btns.map((b,i)=>`<button class="btn ${b.cls||''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=btns[+b.dataset.i];AUDIO.sfx('click');x.fn&&x.fn();});}
function mpUncover(){const el=$('#mpCover');if(el){el.hidden=true;el.innerHTML='';}}
function mpPass(){const f=S.player,M=S.mp;closeModal();
  mpCover(`<span class="crest big" style="${cst(f)}"></span><h2>${esc(FACTIONS[f].name)} ist am Zug</h2><p class="mpc-sub">Runde ${S.turn} · ${fmtYear(S.year)}${M.gid?'':' · Gerät weitergeben'}</p>${mpOrderHtml()}`,[{label:'Zug beginnen',cls:'primary',fn:mpBeginTurn}]);}
function mpOrderHtml(){const M=S.mp;return`<div class="mporder">${M.humans.map(h=>`<span class="${h===S.player?'on':''}${alive(h)?'':' dead'}"><i class="crest" style="${cst(h)}"></i>${esc(FACTIONS[h].name)}<small>${provsOf(h).length} Prov.</small></span>`).join('')}</div>`;}
function mpBeginTurn(){mpUncover();const M=S.mp,f=S.player,seen=M.seen[f]||0;
  UI.sel=null;UI.army=null;UI.mode='idle';try{applyKnown();}catch(e){}refreshOwnership();refresh();syncTokens();
  {const cp=capitalOf(f),pi=cp!=null?cp:(provsOf(f)[0]??0);setTheater(PCENTER[pi].th);focusProv(pi,13);}
  const mine=mpRelevant(f,seen);M.seen[f]=S.logN||0;document.title=TITLE0;
  if(M.epNews&&M.epNews[f]){S.epochNews=M.epNews[f];delete M.epNews[f];}
  showEpochNews(()=>showCrisisNews(()=>showNemNews(()=>{
    if(mine.length)showReport(mine,()=>runEvents(()=>showProposals(afterAction)));
    else{toast(`${FACTIONS[f].name} · Runde ${S.turn} · ${fmtYear(S.year)}`);runEvents(()=>showProposals(afterAction));}})));
}
function mpResume(){if(!S||!S.mp)return;if(S.mp.gid){mpOpen(S.mp.gid);return;}mpPass();}
function mpLeave(){mpUncover();MPWAIT=null;document.title=TITLE0;showStart();}

// ---------- Online: gemeinsamer Speicher ----------
const TITLE0=typeof document!=='undefined'?document.title:'';
let MPGAMES=new Map(),MPSUB=null,MPWAIT=null,MPNAMES={};
async function mpDb(){return await CLOUD.ready;}
async function mpPush(){const db=await mpDb();if(!db)return false;const M=S.mp;
  try{M.ver=(M.ver||0)+1;const{z,d}=await packSave(S),N=180000,n=Math.max(1,Math.ceil(d.length/N)),b=M.ver%2;
    for(let i=0;i<n;i++)await db.doc(`mpdata/${M.gid}_${b}_${i}`).set({d:d.slice(i*N,(i+1)*N)});
    await db.doc('mp/'+M.gid).update({cur:S.player,turn:S.turn,year:S.year,ep:ep(),n,z,ver:M.ver,t:Date.now(),over:!!S.over,alive:M.humans.filter(h=>alive(h)),provs:Object.fromEntries(M.humans.map(h=>[h,provsOf(h).length]))});
    return true;}catch(e){console.warn('Mehrspieler',e);M.ver--;return false;}}
async function mpPull(gid){const db=await mpDb();if(!db)return null;try{const m=await db.doc('mp/'+gid).get();if(!m.exists)return null;const G=m.data();if(!G.ver)return null;let d='';const b=G.ver%2;
  for(let i=0;i<G.n;i++){const c=await db.doc(`mpdata/${gid}_${b}_${i}`).get();if(!c.exists)return null;d+=c.data().d;}
  const s=parseSave(await unpackSave(G.z,d));if(s&&s.mp)s.mp.ver=G.ver;return s;}catch(e){console.warn('Mehrspieler laden',e);return null;}}
function mpSeats(G){const out=[];for(let k=0;k<(G.max||4);k++){const s=G['seat'+k];out.push(s&&s.fac?s:null);}return out;}
function mpMyTurn(G){if(!G||!G.started||G.over||!G.cur)return false;return mpSeats(G).some(s=>s&&s.fac===G.cur&&s.uid===CLOUD.uid);}
async function mpNames(uids){const u=CLOUD.user;if(!u||!u.profiles)return;const need=uids.filter(x=>x&&MPNAMES[x]==null);if(!need.length)return;try{const ps=await u.profiles(need);for(const id of need)MPNAMES[id]=(ps&&ps[id]&&ps[id].name)||'';}catch(e){}}
const mpName=uid=>uid===CLOUD.uid?'Du':(MPNAMES[uid]||'Mitspieler');
// Ein einziges Abo auf die Spieleliste: Lobby, Warteschirm und Hinweis „Du bist am Zug“
function mpWatch(){if(MPSUB||window.IMP_ENV==='pwa')return;mpDb().then(db=>{if(!db||MPSUB)return;
  MPSUB=db.collection('mp').onSnapshot(q=>{const prev=MPGAMES;MPGAMES=new Map(q.docs.filter(d=>d.exists).map(d=>[d.id,d.data()]));
    let mine=0;for(const[gid,G]of MPGAMES){if(!mpMyTurn(G))continue;mine++;const P=prev.get(gid);
      if(MPWAIT===gid&&S&&S.mp&&S.mp.gid===gid&&(G.ver||0)>(S.mp.ver||0)){AUDIO.sfx('horn');mpOpen(gid);}
      else if(P&&!mpMyTurn(P)&&!(S&&S.mp&&S.mp.gid===gid&&!MPWAIT)){AUDIO.sfx('horn');toast(`Du bist am Zug: ${G.name||'Mehrspieler'}`);}}
    if(MPWAIT&&S&&S.mp){const G=MPGAMES.get(MPWAIT);if(G&&!mpMyTurn(G))mpWaitInfo(G);}
    document.title=mine?`⚔ Du bist am Zug · ${TITLE0}`:TITLE0;mpBadge(mine);
    if($('#mpList'))mpRenderList();},err=>{console.warn('Mehrspieler-Abo',err);MPSUB=null;});});}
function mpBadge(n){const b=$('#mpBtn');if(b)b.innerHTML=`Mehrspieler${n?` <span class="mpdot">${n} am Zug</span>`:''}`;const m=$('#stMoreBtn');if(m)m.classList.toggle('stdot',!!n);}
async function mpOpen(gid){MPWAIT=null;mpCover(`<p class="mpc-sub">Spielstand wird geladen …</p>`,[]);const s=await mpPull(gid);
  if(!s){mpCover(`<h2>Spiel nicht lesbar</h2><p>Der Spielstand konnte nicht geladen werden.</p>`,[{label:'Erneut versuchen',cls:'primary',fn:()=>mpOpen(gid)},{label:'Hauptmenü',fn:mpLeave}]);return;}
  const G=MPGAMES.get(gid)||{};S=null;loadGame(s,true);if(G.cur&&G.cur!==S.player&&S.mp.humans.includes(G.cur))mpSwitch(G.cur);
  if(mpIsMine(S.player))mpPass();else mpWait();}
function mpWait(){const M=S.mp;MPWAIT=M.gid;closeModal();mpWaitInfo(MPGAMES.get(M.gid));mpWatch();}
function mpWaitInfo(G){const f=G&&G.cur&&S.mp.humans.includes(G.cur)?G.cur:S.player,seat=mpSeat(f);mpNames([seat&&seat.uid]).then(()=>{if(!S||!S.mp||MPWAIT!==S.mp.gid)return;
  mpCover(`<span class="crest big" style="${cst(f)}"></span><h2>${esc(FACTIONS[f].name)} ist am Zug</h2><p class="mpc-sub">${esc(seat?mpName(seat.uid):'')} · Runde ${S.turn} · ${fmtYear(S.year)}</p>${mpOrderHtml()}<p class="note">Sobald du dran bist, lädt das Spiel von selbst, solange diese Seite offen ist. Im Hauptmenü zeigt „Mehrspieler“, wo du am Zug bist.</p>`,
    [{label:'Hauptmenü',fn:mpLeave}]);});}

// ---------- Spiel anlegen und starten ----------
function mpInitState(humans,seats,gid){newGame(humans[0]);
  S.mp={gid,humans:humans.slice(),seats,seen:{},knownBy:{},nemBy:{},ver:0};
  for(const h of humans.slice(1)){mpSwitch(h);}mpSwitch(humans[0]);
  for(const h of humans)S.mp.seen[h]=0;
  addLog(`Mehrspieler: ${humans.map(h=>FACTIONS[h].name).join(', ')} teilen sich die Bühne.`,false,'info');}
function mpStartHotseat(humans){if(humans.length<2){toast('Wähle mindestens zwei Völker.');return;}
  mpInitState(humans,humans.map(fac=>({fac,uid:'local'})),null);save(KEY_AUTO);loadGame(S,true);mpPass();}
async function mpCreate(fac,max,name){const db=await mpDb();if(!db){toast('Online-Spiele brauchen die Anmeldung bei claude.ai.');return;}
  const gid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{await db.doc('mp/'+gid).set({name:name||`Spiel von ${FACTIONS[fac].name}`,host:CLOUD.uid,max,seat0:{fac,uid:CLOUD.uid},started:false,ver:0,t:Date.now(),diff:startDiff});toast('Spiel angelegt. Mitspieler können jetzt beitreten.');}
  catch(e){toast('Anlegen nicht möglich. Du brauchst Schreibrechte auf dieses Artefakt.');}}
async function mpJoin(gid,fac){const db=await mpDb();if(!db)return;try{const m=await db.doc('mp/'+gid).get();if(!m.exists)return;const G=m.data(),S2=mpSeats(G);
  if(G.started){toast('Das Spiel läuft schon.');return;}if(S2.some(s=>s&&s.fac===fac)){toast('Dieses Volk ist schon vergeben.');return;}const k=S2.findIndex(s=>!s);if(k<0){toast('Alle Plätze sind belegt.');return;}
  await db.doc('mp/'+gid).update({['seat'+k]:{fac,uid:CLOUD.uid},t:Date.now()});toast(`Beigetreten als ${FACTIONS[fac].name}`);}catch(e){toast('Beitreten nicht möglich. Du brauchst Schreibrechte auf dieses Artefakt.');}}
async function mpLeaveSeat(gid){const db=await mpDb();if(!db)return;try{const m=await db.doc('mp/'+gid).get();if(!m.exists)return;const G=m.data();if(G.started)return;const S2=mpSeats(G),rest=S2.filter(s=>s&&s.uid!==CLOUD.uid),upd={};
  for(let k=0;k<(G.max||4);k++)upd['seat'+k]=rest[k]||null;await db.doc('mp/'+gid).update(upd);}catch(e){toast('Nicht möglich.');}}
async function mpStartOnline(gid){const db=await mpDb();if(!db)return;const m=await db.doc('mp/'+gid).get();if(!m.exists)return;const G=m.data(),seats=mpSeats(G).filter(Boolean);
  if(seats.length<2){toast('Es fehlt noch mindestens ein Mitspieler.');return;}
  const d0=startDiff;if(G.diff!=null)startDiff=G.diff;mpInitState(seats.map(s=>s.fac),seats.map(s=>({fac:s.fac,uid:s.uid})),gid);startDiff=d0;
  closeModal();mpCover(`<p class="mpc-sub">Spiel wird gestartet …</p>`,[]);
  try{await db.doc('mp/'+gid).update({started:true});}catch(e){}
  const ok=await mpPush();if(!ok){toast('Start fehlgeschlagen.');mpLeave();return;}loadGame(S,true);if(mpIsMine(S.player))mpPass();else mpWait();}
async function mpDelete(gid){const db=await mpDb();if(!db)return;const G=MPGAMES.get(gid)||{};
  try{for(const b of[0,1])for(let i=0;i<(G.n||1)+1;i++){try{await db.doc(`mpdata/${gid}_${b}_${i}`).delete();}catch(e){}}await db.doc('mp/'+gid).delete();toast('Spiel gelöscht.');}catch(e){toast('Löschen nicht möglich.');}}

// ---------- Lobby ----------
let MPF={mode:'on',sel:[],max:2};
function openMP(){const LOC=window.IMP_ENV==='pwa';if(LOC)MPF.mode='hot';else mpWatch();MPF.sel=MPF.sel.filter(f=>START_SLOTS.includes(f));
  showModal(`<h2>Mehrspieler</h2><p class="sub">Zwei bis vier Herrscher in einer Welt, abwechselnd am Zug. Die übrigen Reiche führt die KI.</p>
  ${LOC?'<p class="note">In dieser App: abwechselnd auf einem Gerät. Online-Spiele gibt es nur in der Fassung auf claude.ai.</p>':`<h3>Online-Spiele</h3><div class="list" id="mpList"><p class="note" style="margin:0">Wird geladen …</p></div>`}
  <h3>Neues Spiel</h3>${LOC?'':`<div class="seg" id="mpMode"><button data-m="on" class="${MPF.mode==='on'?'on':''}">Online</button><button data-m="hot" class="${MPF.mode==='hot'?'on':''}">Am selben Gerät</button></div>`}
  <p class="note" id="mpHint"></p><div class="mpfacs" id="mpFacs"></div><div id="mpMax"></div>
  <button class="btn primary block" id="mpGo" style="margin-top:10px"></button>`,[{label:'Schließen'}]);
  $('#dialog').classList.add('wide');
  document.querySelectorAll('#mpMode [data-m]').forEach(b=>b.onclick=()=>{MPF.mode=b.dataset.m;MPF.sel=[];AUDIO.sfx('click');openMP();});
  mpRenderNew();mpRenderList();}
function mpRenderNew(){const on=MPF.mode==='on',lim=on?1:4;
  $('#mpHint').textContent=on?'Wähle dein Volk und die Zahl der Plätze. Mitspieler treten über diese Seite bei und brauchen Bearbeitungsrechte auf das Artefakt. Die Schwierigkeit vom Startbildschirm gilt für die KI.':'Wähle zwei bis vier Völker in der Zugreihenfolge. Nach jedem Zug verdeckt ein Deckblatt die Karte, bis der nächste Herrscher bereit ist.';
  $('#mpFacs').innerHTML=START_SLOTS.map(f=>{const k=MPF.sel.indexOf(f);return`<button class="mpf${k>=0?' on':''}" data-f="${f}"><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}${k>=0&&!on?`<b>${k+1}</b>`:''}</button>`;}).join('');
  $('#mpMax').innerHTML=on?`<div class="diffrow" style="margin-top:8px"><span>Plätze</span><div class="seg">${[2,3,4].map(n=>`<button data-max="${n}" class="${MPF.max===n?'on':''}">${n}</button>`).join('')}</div></div>`:'';
  const go=$('#mpGo');go.textContent=on?'Online-Spiel anlegen':`Hotseat starten (${MPF.sel.length} Völker)`;go.disabled=on?MPF.sel.length!==1:MPF.sel.length<2;
  document.querySelectorAll('#mpFacs [data-f]').forEach(b=>b.onclick=()=>{const f=b.dataset.f,k=MPF.sel.indexOf(f);if(k>=0)MPF.sel.splice(k,1);else{if(on)MPF.sel=[f];else if(MPF.sel.length<lim)MPF.sel.push(f);}AUDIO.sfx('click');mpRenderNew();});
  document.querySelectorAll('#mpMax [data-max]').forEach(b=>b.onclick=()=>{MPF.max=+b.dataset.max;mpRenderNew();});
  go.onclick=()=>{if(on){go.disabled=true;mpCreate(MPF.sel[0],MPF.max).then(()=>{MPF.sel=[];mpRenderNew();});}else{closeModal();mpStartHotseat(MPF.sel.slice());}};}
async function mpRenderList(){const el=$('#mpList');if(!el)return;const db=await CLOUD.ready;if(!$('#mpList'))return;
  if(!db){el.innerHTML='<p class="note" style="margin:0">Online-Spiele sind hier nicht verfügbar, zum Beispiel ohne Anmeldung bei claude.ai. Hotseat geht immer.</p>';return;}
  const L=[...MPGAMES.entries()].filter(([,G])=>!G.over).sort((a,b)=>(mpMyTurn(b[1])-mpMyTurn(a[1]))||(b[1].t||0)-(a[1].t||0));
  if(!L.length){el.innerHTML='<p class="note" style="margin:0">Noch keine Spiele. Lege unten eines an.</p>';return;}
  await mpNames(L.flatMap(([,G])=>mpSeats(G).filter(Boolean).map(s=>s.uid)));if(!$('#mpList'))return;
  el.innerHTML=L.map(([gid,G])=>{const seats=mpSeats(G),inG=seats.some(s=>s&&s.uid===CLOUD.uid),host=G.host===CLOUD.uid,free=seats.filter(s=>!s).length,my=mpMyTurn(G);
    const who=seats.map(s=>s?`<span class="mpseat${G.cur===s.fac?' cur':''}"><i class="crest" style="${cst(s.fac)}"></i>${esc(FACTIONS[s.fac].name)}<small>${esc(mpName(s.uid))}${G.provs&&G.provs[s.fac]!=null?` · ${G.provs[s.fac]} Prov.`:''}</small></span>`:`<span class="mpseat free">frei</span>`).join('');
    const st=!G.started?`Wartet auf Mitspieler · ${seats.length-free} von ${seats.length}`:my?'<b class="mpdot">Du bist am Zug</b>':`Am Zug: ${esc(FACTIONS[G.cur]?FACTIONS[G.cur].name:'')}`;
    const btns=[];if(G.started&&inG)btns.push(`<button class="btn${my?' primary':''}" data-mpopen="${gid}">${my?'Zug spielen':'Ansehen'}</button>`);
    if(!G.started&&!inG&&free)btns.push(`<button class="btn primary" data-mpjoin="${gid}">Beitreten</button>`);
    if(!G.started&&inG&&free&&!host)btns.push(`<button class="btn" data-mpjoin="${gid}">Weiteres Volk</button>`);
    if(!G.started&&host&&seats.length-free>=2)btns.push(`<button class="btn primary" data-mpstart="${gid}">Spiel starten</button>`);
    if(!G.started&&inG&&!host)btns.push(`<button class="btn" data-mpout="${gid}">Austreten</button>`);
    if(host)btns.push(`<button class="btn danger" data-mpdel="${gid}">Löschen</button>`);
    return`<div class="mpgame${my?' my':''}"><div class="mpg-h"><b>${esc(G.name||'Mehrspieler')}</b><small>${st}${G.started?` · Runde ${G.turn} · ${fmtYear(G.year)}`:''}</small></div><div class="mpseats">${who}</div><div class="row" style="flex-wrap:wrap;margin-top:6px">${btns.join('')}</div></div>`;}).join('');
  el.querySelectorAll('[data-mpopen]').forEach(b=>b.onclick=()=>{closeModal();mpOpen(b.dataset.mpopen);});
  el.querySelectorAll('[data-mpjoin]').forEach(b=>b.onclick=()=>mpPickFac(b.dataset.mpjoin));
  el.querySelectorAll('[data-mpstart]').forEach(b=>b.onclick=()=>{b.disabled=true;mpStartOnline(b.dataset.mpstart);});
  el.querySelectorAll('[data-mpout]').forEach(b=>b.onclick=()=>{b.disabled=true;mpLeaveSeat(b.dataset.mpout);});
  el.querySelectorAll('[data-mpdel]').forEach(b=>b.onclick=()=>showModal(`<h2>Spiel löschen?</h2><p>Das Spiel verschwindet für alle Mitspieler.</p>`,[{label:'Abbrechen',fn:openMP},{label:'Löschen',cls:'danger',fn:()=>{mpDelete(b.dataset.mpdel);openMP();}}]));}
function mpPickFac(gid){const G=MPGAMES.get(gid);if(!G)return;const taken=mpSeats(G).filter(Boolean).map(s=>s.fac),free=START_SLOTS.filter(f=>!taken.includes(f));
  showModal(`<h2>Volk wählen</h2><p class="sub">${esc(G.name||'Mehrspieler')}</p><div class="mpfacs">${free.map(f=>`<button class="mpf" data-f="${f}"><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</button>`).join('')}</div>`,[{label:'Zurück',fn:openMP}]);
  document.querySelectorAll('.mpfacs [data-f]').forEach(b=>b.onclick=async()=>{closeModal();await mpJoin(gid,b.dataset.f);openMP();});}
function mpMenuHtml(){if(!S||!S.mp)return'';return`<div class="mpmenu"><b>Mehrspieler${S.mp.gid?' · online':' · am selben Gerät'}</b>${mpOrderHtml()}</div>`;}

/* ===================== START ===================== */
// Test-Spielstände (liegen als Dateien neben der Seite)
let TESTSAVES=null;
function loadTestIndex(){return TESTSAVES?Promise.resolve(TESTSAVES):fetch('saves/index.json').then(r=>r.ok?r.json():[]).then(j=>(TESTSAVES=Array.isArray(j)?j:[])).catch(()=>(TESTSAVES=[]));}
function testSavesHtml(list){return`<div class="tsgrid">${list.map((m,i)=>`<button class="tscard" data-ts="${i}"><b>${esc(m.epoch)}</b><span>${esc(m.faction)}</span><small>Runde ${m.turn} · ${esc(m.year)} · ${m.provs} Orte</small></button>`).join('')}</div>`;}
function bindTestSaves(root,list){root.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');loadTestSave(list[+b.dataset.ts]);});}
function renderTestSaves(){loadTestIndex().then(list=>{const el=$('#testSaves');if(!el)return;if(!list.length||!devOn()){el.hidden=true;return;}el.hidden=false;el.innerHTML=`<details class="tsfold"><summary style="cursor:pointer;opacity:.6;font-size:13px;padding:10px 0">Test-Spielstände (für Tests)</summary>${testSavesHtml(list)}</details>`;bindTestSaves(el,list);});}
function openTestSaves(){loadTestIndex().then(list=>{if(!list.length){toast('Keine Test-Spielstände gefunden.');return;}showModal(`<h2>Test-Spielstände</h2><p class="sub">Ein fester Stand je Epoche. Dein aktuelles Spiel wird dabei ersetzt.</p>${testSavesHtml(list)}`,[{label:'Abbrechen'}]);bindTestSaves($('#dialog'),list);});}
function loadTestSave(m){fetch('saves/'+m.file).then(r=>r.json()).then(j=>{const s=parseSave(j);if(!s){toast('Dieser Spielstand passt nicht zur Spielversion.');return;}closeModal();loadGame(s);save(KEY_AUTO);toast(`Test-Spielstand: ${m.epoch} · ${m.faction}`);}).catch(()=>toast('Test-Spielstand konnte nicht geladen werden.'));}

// Fortschritt in der Geschichtenübersicht: dezente Medaille je gewonnener Geschichte (beste Stufe) und Zusammenfassung oben
function scMedal(r){const c={Bronze:'mb',Silber:'ms',Gold:'mg'}[r]||'mb';return`<span class="smedal ${c}" title="Gewonnen in ${esc(r)}" aria-label="Gewonnen in ${esc(r)}"><i>✓</i><em>${esc(r)}</em></span>`;}
function scProgHtml(W){const ids=Object.keys(SCEN),won=ids.filter(k=>W[k]),n=r=>won.filter(k=>W[k]===r).length;
  return`<div class="scprog"><span><b>${won.length}</b> von ${ids.length} Geschichten gewonnen</span><span class="scbar"><i style="width:${Math.round(won.length/Math.max(1,ids.length)*100)}%"></i></span><span class="scpm">${n('Gold')?`<span class="smedal mg sm"><i>✓</i></span>${n('Gold')}`:''}${n('Silber')?`<span class="smedal ms sm"><i>✓</i></span>${n('Silber')}`:''}${n('Bronze')?`<span class="smedal mb sm"><i>✓</i></span>${n('Bronze')}`:''}</span></div>`;}
function renderScenarios(){const el=$('#scenGrid');if(!el)return;let W={};try{W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}');}catch(e){}
  {let pr=$('#scenProg');if(!pr){pr=document.createElement('div');pr.id='scenProg';el.parentNode.insertBefore(pr,el);}pr.innerHTML=scProgHtml(W);}
  el.innerHTML=Object.keys(SCEN).sort((a,b)=>SCEN[a].year-SCEN[b].year).map(k=>{const D=SCEN[k],miss=(D.req||[]).filter(x=>!W[x]);if(miss.length)return`<button class="scencard locked" disabled><span class="eyebrow">Bonus-Geschichte · ${esc(EPOCHS[D.ep].name)}</span><b>🔒 ${esc(D.n)}</b><small class="ssub">${esc(D.sub)}</small><small>Freischalten: Gewinne ${miss.map(x=>'„'+esc(SCEN[x]?SCEN[x].n:x)+'“').join(' und ')}.</small></button>`;return`<button class="scencard${W[k]?' won':''}" data-scen="${k}"${IMGLIB['sc_'+k]?` style="background-image:linear-gradient(180deg,rgba(24,18,12,.55),rgba(24,18,12,.93) 46%),url('img/sc_${k}_x1.webp');background-size:cover;background-position:center top;background-repeat:no-repeat;padding-top:110px"`:''}><span class="eyebrow">${D.bonus?'Bonus · ':''}${esc(EPOCHS[D.ep].name)} · ${D.year<0?-D.year+' v. Chr.':D.year+' n. Chr.'}</span>${W[k]?scMedal(W[k]):''}<b>${esc(D.n)}</b><small class="ssub">${esc(D.sub)}</small><small>${esc(D.desc)}</small><small class="sfeat">Neu: ${esc(D.feats.join(' · '))}</small></button>`;}).join('');
  el.querySelectorAll('[data-scen]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');startScenario(b.dataset.scen);try{storyRound();}catch(e){}save(KEY_AUTO);loadGame(S);setTimeout(()=>{try{runEvents(()=>refresh());}catch(e){}},900);});}
// ---------- Chronik-Galerie: gesammelte Geschichten (füllt sich mit jedem Sieg) ----------
const CHRON_TXT={
  republik:'298 v. Chr. begann der dritte Krieg zwischen Rom und den Samniten. 295 besiegten die Konsuln Fabius Rullianus und Decius Mus bei Sentinum ein Bündnis aus Samniten, Galliern, Etruskern und Umbrern. Von 280 bis 275 kämpfte Rom gegen Pyrrhus von Epirus. Der Erste Punische Krieg begann 264, 260 siegte Duilius bei Mylae, 241 gab Karthago Sizilien auf.',
  hannibal:'Im Jahr 218 v. Chr. führte Hannibal ein Heer mit Kriegselefanten von Hispanien über Pyrenäen und Alpen nach Italien. Bei Cannae vernichtete er 216 ein römisches Heer, doch Rom gab nicht auf. 202 wurde er bei Zama von Scipio geschlagen.',
  kleopatra:'Kleopatra VII. war die letzte Herrscherin der Ptolemäer, einer makedonischen Dynastie, die seit Alexander dem Großen über Ägypten regierte. Sie sprach als Erste ihres Hauses Ägyptisch und verbündete sich nacheinander mit Cäsar und Marcus Antonius.',
  caesar:'Zwischen 58 und 50 v. Chr. unterwarf Gaius Iulius Cäsar ganz Gallien. Bei Alesia schloss er Vercingetorix mit einem doppelten Belagerungsring ein. 49 v. Chr. überschritt er mit seiner Legion den Rubikon und begann den Bürgerkrieg.',
  augustus:'Nach dem Sieg bei Actium 31 v. Chr. wurde Octavian der erste römische Kaiser. Er nannte sich Augustus und behielt die Formen der Republik bei, regierte aber allein. Unter ihm begann eine lange Zeit des inneren Friedens.',
  tzitzi:'Das Reich der Purépecha in Michoacán war der mächtige westliche Nachbar der Mexica. Um 1479 schlug es das Heer Axayácatls zurück. Die Geschichte folgt dem Herrscher Tzitzipandácuare, gestützt auf die im 16. Jahrhundert aufgezeichnete Relación de Michoacán. Jahreszahlen aus dieser Zeit sind Näherungen.',
  amanirenas:'Amanirenas, Kandake von Kusch, führte von etwa 25 v. Chr. an Krieg gegen das römische Ägypten und erreichte einen Frieden ohne Tribut. Die wichtigsten Nachrichten stammen von Strabo, also aus römischer Sicht; die meroitischen Inschriften sind noch kaum zu verstehen.',
  askia:'Askia Muhammad kam 1493 durch einen Sieg über Sonni Alis Sohn an die Macht und regierte Songhai bis 1528. Er ordnete die Verwaltung, pilgerte nach Mekka und förderte die Gelehrten von Timbuktu.',
  kaleb:'Um 525 setzte König Kaleb von Aksum über das Rote Meer und eroberte Himjar im heutigen Jemen. Aksum prägte eigene Goldmünzen und handelte bis nach Indien. Die äthiopische Kirche verehrt Kaleb als Heiligen.',
  karl:'Karl der Große vereinte im 8. Jahrhundert große Teile Westeuropas im Frankenreich. Am Weihnachtstag des Jahres 800 krönte ihn Papst Leo III. in Rom zum Kaiser. Seine Pfalz in Aachen wurde ein Zentrum von Bildung und Kunst.',
  wikinger:'793 überfielen Nordmänner das Kloster Lindisfarne, für viele der Beginn der Wikingerzeit. Wikinger handelten, plünderten und siedelten von Konstantinopel bis Grönland. Um das Jahr 1000 erreichte Leif Eriksson die Küste Nordamerikas.',
  harun:'Harun ar-Raschid regierte von 786 bis 809 als Kalif der Abbasiden in Bagdad, einer der größten Städte der Welt. An seinem Hof blühten Wissenschaft, Dichtung und Handel. Später wurde er zur Figur der Erzählungen aus Tausendundeiner Nacht.',
  saladin:'Saladin vereinte Ägypten und Syrien unter seiner Herrschaft. 1187 schlug er die Kreuzfahrer bei Hattin und nahm Jerusalem ein. Auch seine Gegner rühmten seine Großmut.',
  mongolen:'Dschingis Khan einte 1206 die Stämme der Steppe. Seine Nachfolger schufen das größte zusammenhängende Landreich der Geschichte, von Korea bis an die Donau. Auf seinen Straßen reisten Händler wie Marco Polo.',
  mansa:'Mansa Musa herrschte im 14. Jahrhundert über Mali, eines der reichsten Reiche der Welt. Auf seiner Pilgerreise nach Mekka 1324 verschenkte er in Kairo so viel Gold, dass dessen Wert jahrelang sank. Timbuktu wurde unter ihm eine Stadt der Gelehrten.',
  venedig:'Venedig wurde durch den Seehandel zwischen Orient und Okzident reich. Beim Vierten Kreuzzug 1204 lenkte der greise Doge Enrico Dandolo das Kreuzfahrerheer nach Konstantinopel. Die Stadt sicherte sich Häfen und Inseln im ganzen östlichen Mittelmeer.',
  pachacutec:'Pachacútec verwandelte um 1438 das kleine Fürstentum Cusco in das Inkareich Tawantinsuyu. Er ließ Cusco neu bauen und den Sonnentempel mit Gold verkleiden. Straßen, Vorratshäuser und Knotenschnüre hielten das Reich zusammen.',
  kastilien:'1492 fiel Granada, das letzte muslimische Königreich auf der Iberischen Halbinsel. Im selben Jahr segelte Kolumbus im Auftrag von Isabella und Ferdinand nach Westen. Für die Menschen Amerikas begann damit eine Zeit von Eroberung und Seuchen.',
  portugal:'Portugiesische Seefahrer tasteten sich im 15. Jahrhundert an der Küste Afrikas entlang nach Süden. 1488 umrundete Bartolomeu Dias das Kap der Guten Hoffnung, 1498 erreichte Vasco da Gama Indien. Lissabon wurde zum Umschlagplatz für Pfeffer und Gewürze.',
  cuauhtemoc:'Cuauhtémoc war der letzte Herrscher der Mexica. Er verteidigte Tenochtitlan 1521 monatelang gegen Cortés und seine indigenen Verbündeten. In Mexiko wird er bis heute als Held verehrt.',
  akbar:'Akbar bestieg 1556 als Dreizehnjähriger den Thron des Mogulreichs. Er dehnte es über fast ganz Nordindien aus und hob die Sondersteuer für Nichtmuslime auf. An seinem Hof diskutierten Gelehrte vieler Religionen.',
  suleiman:'Süleyman I. regierte das Osmanische Reich von 1520 bis 1566, auf dem Höhepunkt seiner Macht. Seine Heere standen 1529 vor Wien, seine Flotten beherrschten das Mittelmeer. Die Osmanen nannten ihn den Gesetzgeber.',
  ostindien:'Die Britische Ostindien-Kompanie war eine Handelsgesellschaft mit eigener Armee. Nach dem Sieg Robert Clives bei Plassey 1757 übernahm sie Schritt für Schritt die Herrschaft über Bengalen und später über große Teile Indiens.',
  usa:'1775 fielen bei Lexington die ersten Schüsse zwischen britischen Soldaten und amerikanischen Milizen. Ein Jahr später erklärten die dreizehn Kolonien ihre Unabhängigkeit. Mit Hilfe Frankreichs zwang George Washington die Briten 1781 bei Yorktown zur Aufgabe.',
  napoleon:'Napoleon Bonaparte stieg vom Artillerieoffizier zum Kaiser der Franzosen auf. Seine Feldzüge veränderten die Landkarte Europas, sein Gesetzbuch gilt in Teilen bis heute. 1812 scheiterte er in Russland.',
  hundert:'1815 kehrte Napoleon von der Insel Elba zurück und regierte noch einmal hundert Tage. Bei Waterloo wurde er am 18. Juni von Wellington und Blücher geschlagen. Er starb 1821 in der Verbannung auf Sankt Helena.',
  nuernberg:'Nürnberg war vom Mittelalter bis 1806 eine freie Reichsstadt, die nur dem Kaiser unterstand. Nach der Goldenen Bulle von 1356 hielt jeder neue König hier seinen ersten Reichstag, ab 1424 verwahrte die Stadt die Reichskleinodien. Kaufleute, Metallhandwerker, Drucker und Künstler wie Albrecht Dürer machten sie reich und berühmt. 1525 führte der Rat die Reformation ein.',
  berlin:'Friedrich Wilhelm, der Große Kurfürst, baute ab 1640 aus dem verwüsteten Brandenburg einen Staat mit stehendem Heer. 1685 nahm er mit dem Edikt von Potsdam Tausende Hugenotten auf. Sein Sohn krönte sich 1701 zum König in Preußen, sein Urenkel Friedrich II. eroberte Schlesien. 1806 zog Napoleon in Berlin ein, danach begannen die preußischen Reformen.'};
// Kurztexte für die Sammlung der Geschichten
Object.assign(CHRON_TXT,{
  nobunaga:'Oda Nobunaga (1534–1582) begann die Einigung Japans nach über hundert Jahren Bürgerkrieg. Er besiegte 1560 Imagawa Yoshimoto bei Okehazama, zog 1568 in Kyōto ein und setzte bei Nagashino 1575 Musketenschützen in Salven ein. 1582 starb er im Tempel Honnō-ji durch den Verrat eines eigenen Feldherrn.',
  temujin:'Temüjin (um 1162–1227) einte die Völker der mongolischen Steppe und wurde 1206 am Onon zum Dschingis Khan ausgerufen. Er teilte das Heer nach dem Zehnersystem, gab ein Gesetz, die Yassa, und eroberte 1215 Zhongdu, die Hauptstadt der Jin. Sein Reich wurde das größte zusammenhängende Landreich der Geschichte.',
  dreibund:'Der Dreibund aus Tenochtitlan, Texcoco und Tlacopan entstand 1428. Tlacaelel (1397–1487) diente als Cihuacoatl mehreren Herrschern und prägte Staat, Religion und Tributsystem der Mexica. Das Reich reichte bald von der Golfküste bis zum Pazifik, nur die Purépecha in Michoacán blieben unbesiegt.',
  atahualpa:'Atahualpa (um 1502–1533) siegte im Bürgerkrieg gegen seinen Bruder Huáscar um die Nachfolge des Sapa Inka Huayna Cápac. Im November 1532 nahm Francisco Pizarro ihn in Cajamarca gefangen. Trotz eines riesigen Lösegelds aus Gold und Silber wurde er 1533 hingerichtet.'});

function chronImg(k){const D=SCEN[k];try{if(IMGLIB['sc_'+k])return`img/sc_${k}_x1.webp`;for(const key of[D.chapter&&D.chapter.img,D.img]){if(!key)continue;const v=IMGLIB[key];if(v&&v.length)return`img/${key}_${v[0]}.webp`;}}catch(e){}return`img/ep_${D?D.ep:0}.webp`;}
function chronTxt(k){const D=SCEN[k];return CHRON_TXT[k]||(D&&(D.win||D.desc))||'';}
function chronYear(y){return y<0?`${-y} v. Chr.`:`${y} n. Chr.`;}
function openChronik(){let W={};try{W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};}catch(e){}
  const ids=Object.keys(SCEN).sort((a,b)=>SCEN[a].year-SCEN[b].year),n=ids.filter(k=>W[k]).length;
  showModal(`<h2>Sammlung der Geschichten</h2><p class="sub">${n} von ${ids.length} gesammelt. Jede gewonnene Geschichte fügt ihr Bild und ihre Geschichte hinzu.</p>
    <div class="chrongrid">${ids.map(k=>{const D=SCEN[k],r=W[k];return r?`<button class="chroncard" data-chron="${k}"><span class="chimg" style="background-image:url('${chronImg(k)}')"></span><span class="chb"><b>${esc(D.n)}</b><small>${chronYear(D.year)}${D.bonus?' · Bonus':''}</small></span><span class="lgr r${['Bronze','Silber','Gold'].indexOf(r)}">${esc(r)}</span></button>`
      :`<button class="chroncard locked" disabled><span class="chimg"></span><span class="chb"><b>${D.bonus?'Bonus-Geschichte':'?'}</b><small>Gewinne „${esc(D.n)}“</small></span></button>`;}).join('')}</div>`,[{label:'Schließen'}]);
  $('#dialog').classList.add('wide');
  document.querySelectorAll('[data-chron]').forEach(b=>b.onclick=()=>chronShow(b.dataset.chron,W));}
function chronShow(k,W){const D=SCEN[k],t=chronTxt(k),can=typeof NARR!=='undefined'&&NARR.can();
  showModal(`<div class="ephero evhero" style="background-image:url('${chronImg(k)}')"></div><p class="eyebrow" style="margin:0 0 6px;display:flex;align-items:center;gap:10px">${chronYear(D.year)} · Rang ${esc(W[k]||'')}${can?`<button class="iconbtn narrbtn" id="chronNarr" type="button">🔊 Vorlesen</button>`:''}</p><h2>${esc(D.n)}</h2><p class="sub">${esc(D.sub||'')}</p><p>${esc(t)}</p>`,[{label:'Zurück',keep:true,fn:()=>{try{NARR.stop();}catch(e){}openChronik();}},{label:'Schließen'}]);
  const nb=$('#chronNarr');if(nb)nb.onclick=()=>NARR.speak(['chronik_'+k],D.n+'. '+t,{manual:true});}
function renderChapters(){const el=$('#chapGrid');if(!el)return;el.innerHTML=Object.keys(ADDONS).map(k=>{const A=ADDONS[k],on=!!ADDON_SEL[k];return`<button class="chap${A.on?'':' soon'}${on&&A.on?' on':''}" data-chap="${k}" style="background-image:url('${A.img}')" title="${esc(A.d)}"><span class="ck">${A.on?(on?'✓':'○'):''}</span><span class="cb"><b>${esc(A.n)}</b><small>${A.on?(on?'aktiv':'aus'):'in Arbeit'}</small></span></button>`;}).join('');
  el.querySelectorAll('[data-chap]').forEach(b=>b.onclick=()=>{const k=b.dataset.chap;if(!ADDONS[k].on){toast(ADDONS[k].n+': kommt später');return;}ADDON_SEL[k]=!ADDON_SEL[k];try{localStorage.setItem('imperium.addons',JSON.stringify(ADDON_SEL));}catch(e){}renderChapters();try{renderFacGrid0();}catch(e){}});}
// Endlosspiel in einer späteren Epoche: vorbereitete Welten (mit der KI bis kurz nach dem Epochenwechsel gespielt), Spieler übernimmt ein dort lebendes Volk
let START_EP=0;try{START_EP=+(localStorage.getItem('imperium.startEp')||0)||0;}catch(e){}
let WORLDS_IDX=null;function loadWorlds(){return WORLDS_IDX?Promise.resolve(WORLDS_IDX):fetch('saves/worlds.json').then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json();}).then(j=>WORLDS_IDX=j||{}).catch(()=>({}));}
function renderContSeg(){const el=$('#contSeg');if(!el)return;el.innerHTML=`<button class="on" disabled>Alte Welt</button>`+Object.keys(CONT_TH).map(k=>`<button data-cont="${k}" class="${CONT_SEL[k]?'on':''}" aria-pressed="${CONT_SEL[k]}">${CONT_SEL[k]?'✓ ':''}${CONT_N[k]}</button>`).join('');
  el.querySelectorAll('[data-cont]').forEach(b=>b.onclick=()=>{const k=b.dataset.cont;CONT_SEL[k]=!CONT_SEL[k];try{localStorage.setItem('imperium.conts',JSON.stringify(CONT_SEL));}catch(e){}AUDIO.sfx&&AUDIO.sfx('click');renderContSeg();});}
function renderEpochSeg(){try{renderContSeg();}catch(e){}const el=$('#epSeg');if(!el)return;loadWorlds().then(W=>{const av=[0,...[1,2,3,4].filter(e=>W[e])];if(!av.includes(START_EP))START_EP=0;{const row=el.closest('.epochrow');if(row)row.hidden=av.length<2;}
    el.innerHTML=av.map(e=>`<button data-sep="${e}" class="${e===START_EP?'on':''}">${esc(EPOCHS[e].name)}</button>`).join('');
    el.querySelectorAll('[data-sep]').forEach(b=>b.onclick=()=>{START_EP=+b.dataset.sep;try{localStorage.setItem('imperium.startEp',START_EP);}catch(e){}AUDIO.sfx&&AUDIO.sfx('click');renderEpochSeg();});
    const note=$('#epNote'),G=$('#facGrid');if(!START_EP){note.hidden=true;if(G.dataset.world){delete G.dataset.world;renderFacGrid0();}return;}
    const w=W[START_EP];note.hidden=false;note.textContent=`${fmtYear(w.year)}: ${['','Rom ist geteilt, und die Völker sind schon im Land.','Das Karlsreich ist zerfallen. Magyaren, Nordmänner und Sarazenen suchen sich ihren Teil.','Kaiser, Könige und Sultane rüsten mit Pulver. Hinter dem Ozean liegt eine neue Welt.','In Paris gibt es keinen König mehr. Die anderen Könige marschieren.'][START_EP]} ${w.facs.length} Reiche stehen zur Wahl.`;
    G.dataset.world=START_EP;G.innerHTML=w.facs.map((x,i)=>{const dl=x.p>=20?1:x.p>=7?2:3;return`<button class="faccard" data-wf="${x.f}" style="--fc:${esc(x.c||'#c99146')};--i:${Math.min(i,24)}"><span class="crest" style="--c:${esc(x.c||'#888')};--hb:${x.pid?HER.url(x.pid,x.c||'#888'):'none'}"></span><span class="fc"><span class="fch"><b>${esc(x.n)}</b><span class="pips d${dl}" title="Schwierigkeit">${['','Leicht','Mittel','Schwer'][dl]}<i></i><i></i><i></i></span></span><small>${x.p} ${x.p===1?'Ort':'Orte'}</small></span></button>`;}).join('');
    G.querySelectorAll('[data-wf]').forEach(b=>b.onclick=()=>{const x=w.facs.find(y=>y.f===b.dataset.wf);openFacDetail(START_EP,b.dataset.wf,x&&x.n);});});}

// Sauberer Start (Geschichten und spätere Startepochen): keine Altlasten des simulierten Vorgängers, keine Epochenwechsel-Meldungen
const HIST_PORT=new Set(['ligurien','venetien','syrakus','messana','lilybaeum','karthago','alexandria','zypern','phoenikien','attika','kreta','byzantion','gades','adulis','dahlak','hormus','zeila','aden','malabar','gujarat','koromandel','malindi','mombasa','sansibar','kilwa','sofala','fujian','zhejiang','hakata','malakka']);
function portEarly(pi){const d=PROV_DEF[pi];return!!(d&&(HIST_PORT.has(d.id)||d.cap));}
function cleanStart(f,o){o=o||{};if(!S||f==null)return;
  S.epochNews=null;S.bookShow=null;S.books=[];S.chron=[];S.chronStart=null;S.thronMsg=null;
  try{const D=dynOf(f);if(D&&D.ruler&&D.ruler.age>45)D.ruler.age=38+Math.floor(Math.random()*5);}catch(e){}S.crisisNews=null;S.rankNews=null;S.marks=[];S.wsT=S.turn;
  for(const k of['kirQ','sepQ','dipQ','chainQ','capQ','props'])if(Array.isArray(S[k]))S[k]=[];S.dynQ=null;S.polQ=null;
  if(S.coal&&(S.coal.t===f||(S.coal.m||[]).includes(f)))S.coal=null;
  if(S.crusade&&S.crusade.mem)S.crusade.mem={};
  const F=S.fac[f];if(F){F.epPend=null;}
  if(Array.isArray(S.mods))S.mods=S.mods.filter(m=>!(m.f===f&&m.v<0&&m.t<9000));
  try{const W=S.welt;if(W)for(const pi of provsOf(f))for(const k of['inf','q','med','dis','fam','aut','sup'])if(W[k]&&W[k][pi]!=null)delete W[k][pi];}catch(e){}
  for(const pi of provsOf(f)){const P=S.prov[pi];P.unrest=0;P.uw=null;P.q=[];
    if(P.bep)for(const k in P.bep)if(P.b[k]>0)P.bep[k]=ep();
    // Hafenstädte starten mit Hafen (Adulis, Karthago, Venedig, Malakka …), wenn ein Bauplatz frei ist
    try{if(o.port!==false&&portEarly(pi)&&BUILDINGS.port.need(feat(pi))&&!(P.b.port>0)&&slotsUsed(pi)<slotsOf(pi)){P.b.port=1;(P.bep||(P.bep={})).port=ep();}}catch(e){}}
}
function prepWorld(e,f,txt){const s=parseSave(txt);if(!s)return false;
    S=s;S.player=f;S.capQ=[];S.props=[];S.bookShow=null;S.epochNews=null;for(const x in S.fac)if(S.fac[x])S.fac[x].epPend=null;S.won=false;S.over=false;S.scen=null;S.story={};S.miss=[];S.nem=null;S.finH=[];S.log=[];S.leg=null;S.rv=null;S.mp=null;S.diff=startDiff;S.epGo=false;S.epReady=false;S.wonE={};S.worldStart=e;S.ero=eroNeu();contsStart();try{houseFix();weltNamen();applyEpochNames();}catch(er){console.warn('Namen Startwelt',er);}
    const F=S.fac[f];F.gold=Math.max(Math.round(F.gold||0),Math.round(400*EPOCH_COST[e]));
    F.met={};S.known=PROV_DEF.map(()=>false);{const t0=S.turn;S.turn=1;discover();S.turn=t0;}S.startN=provsOf(f).length;cleanStart(f);weltGlaube(e);return true;}
function finishWorld(e,f){try{legacyInit();}catch(er){console.warn('Vermächtnis',er);}try{grantCulTechs();}catch(er){console.warn('Kulturwissen',er);}
    addLog(`${FACTIONS[f].name}: ${fmtYear(S.year)}. Deine Geschichte beginnt mitten im Zeitalter ${zaGen(e)}.`,true,'info');
    save(KEY_AUTO);loadGame(S);try{const c=capitalOf(f)??provsOf(f)[0];const P=c!=null&&CAP[c];if(P){CAM.tx=P.x;CAM.tz=P.z+0.4;CAM.d=Math.min(CAM.d||9,9);camTween=null;clampCam();applyCam();}}catch(er){}toast(`Ziel: ${winTarget()} Orte halten`);
    // Wie bei den Geschichten: Das erste Kapitel kommt sofort, nicht erst nach der ersten Runde
    setTimeout(()=>{try{if(S&&S.player===f){storyRound();runEvents(()=>refresh());}}catch(er){console.warn(er);}},900);}
function startWorld(e,f){const w=WORLDS_IDX&&WORLDS_IDX[e];if(!w)return;try{if(KIT_ON)loadKit(e);}catch(er){}toast('Die Welt wird vorbereitet …');
  wjGet(e).then(t=>{if(!prepWorld(e,f,t)){toast('Diese Welt passt nicht zur Spielversion.');return;}finishWorld(e,f);}).catch(er=>{console.warn(er);toast('Die Welt konnte nicht geladen werden.');});}
// Volk-Details vor dem Start: Der Vorschau-Spielstand wird gebaut, die Details daraus gelesen; „Starten“ übernimmt genau diesen Stand (gleicher Herrscher, gleiche Lage)
const WJ={},FD_ROLE={spear:'Speer',sword:'Nahkampf',missile:'Fernkampf',cav:'Reiterei',art:'Geschütz'};
function wjGet(e){const w=WORLDS_IDX&&WORLDS_IDX[e];if(!w)return Promise.reject(new Error('Welt fehlt'));return WJ[e]||(WJ[e]=fetch('saves/'+w.file).then(r=>{if(!r.ok)throw new Error('http');return r.text();}).catch(er=>{delete WJ[e];throw er;}));}
// Startgebiet als echte kleine Karte (Besitzraster wie in der Diplomatie, als Bild eingebettet – unabhängig von Fenstergröße/Zeitpunkt)
function fdMap(f){try{const own=provsOf(f);if(!own.length)return'';const cv=document.createElement('canvas');cv.width=720;cv.height=440;
    const foc=own.slice();for(const i of own)for(const n of ADJ[i])if(PCENTER[n].th===PCENTER[i].th&&!foc.includes(n))foc.push(n);
    const F=terrFrame(foc,cv.width,cv.height),col=o=>o==='frei'||!FACTIONS[o]?'#6f604b':(S.fac[o]&&PEOPLE[S.fac[o].people]||FACTIONS[o]).color;
    const ctx=terrRaster(cv,F,()=>true,col,f,o=>o!==f),cap=capitalOf(f);
    if(cap!=null){const px=(CAP[cap].x-F.x0)/F.w*cv.width,py=(CAP[cap].z-F.z0)/F.h*cv.height,t=PROV_DEF[cap].city||PROV_DEF[cap].name;
      ctx.beginPath();ctx.arc(px,py,8,0,Math.PI*2);ctx.fillStyle='#f2cb82';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#141210';ctx.stroke();
      ctx.font='600 24px system-ui,sans-serif';ctx.textAlign=px>cv.width*0.7?'right':'left';ctx.textBaseline='middle';const tx=px+(px>cv.width*0.7?-14:14);
      ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(t,tx,py);ctx.fillStyle='#f6e8c8';ctx.fillText(t,tx,py);}
    return`<img class="fdmap" src="${cv.toDataURL('image/jpeg',0.86)}" width="360" height="220" alt="Startgebiet">`;}catch(er){console.warn('Startkarte',er);return fdMapSvg(f);}}
function fdMapSvg(f){const own=new Set(provsOf(f));if(!own.size)return'';let lo0=180,lo1=-180,la0=90,la1=-90;for(const i of own){const d=PROV_DEF[i];lo0=Math.min(lo0,d.lon);lo1=Math.max(lo1,d.lon);la0=Math.min(la0,d.lat);la1=Math.max(la1,d.lat);}
  const th=PCENTER[[...own][0]].th,mid=(la0+la1)/2,ks=Math.cos(mid*Math.PI/180),span=Math.max((lo1-lo0)*ks,la1-la0,3),pad=Math.max(3,span*0.6);
  const cx=(lo0+lo1)/2,cy=mid,hw=(span/2+pad)/ks*1.25,hh=(span/2+pad)*0.78,W=360,H=220;
  const X=lon=>(lon-(cx-hw))/(2*hw)*W,Y=lat=>((cy+hh)-lat)/(2*hh)*H,cap=capitalOf(f);let s='';
  PROV_DEF.forEach((d,i)=>{if(PCENTER[i].th!==th||!isAct(i))return;const x=X(d.lon),y=Y(d.lat);if(x<-6||x>W+6||y<-6||y>H+6)return;const o=S.prov[i].owner,me=own.has(i),c=o==='frei'||!FACTIONS[o]?'#6f604b':FACTIONS[o].color;
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${me?6:3.6}" fill="${c}" ${me?'stroke="#f2cb82" stroke-width="2"':'stroke="rgba(0,0,0,.45)" stroke-width="1"'}${me?'':' opacity=".85"'}/>`;
    if(i===cap)s+=`<text x="${(x+9).toFixed(1)}" y="${(y+4).toFixed(1)}" class="fdcap">${esc(d.city||d.name)}</text>`;});
  return`<svg class="fdmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Startgebiet">${s}</svg>`;}
function fdSpecials(f,e){let cul=null;try{cul=facCul(f);}catch(x){}const pid=facPid(f),out=[];
  for(const k of Object.keys(VARIANTS)){const V=VARIANTS[k];if(e<V.ep||e>V.e1)continue;if(!(V.pp||V.g||V.fac))continue;
    if((V.role==='cav'||V.role==='art')&&noHorse(f,V.role))continue;if(V.pp&&!V.pp.includes(pid)||V.ohne&&V.ohne.includes(pid))continue;if(V.nog&&V.nog.includes(cul))continue;if(V.g&&!V.g.includes(cul)&&!(V.fac&&V.fac.includes(f)))continue;out.push(k);}
  out.sort((a,b)=>(VARIANTS[b].pp?2:0)-(VARIANTS[a].pp?2:0));return out.slice(0,6);}
function fdMech(f,e,cul,pid){const M=[],add=(t,d)=>M.push([t,d]);
  const FA=FACTIONS[f],P=PEOPLE[pid]||{};const perk=(e===0&&FA.perk)||P.perk;if(perk)add('Volksbonus',perk);
  try{if(mandOn(f))add('Mandat des Himmels','Gute Herrschaft stärkt das Mandat: mehr Ordnung und Steuern. Schwindet es, drohen Aufstände und ein Dynastiewechsel. Kleinere Nachbarn können Tributstaaten werden.');}catch(x){}
  if(cul==='japanisch')add(e>=2?'Shogunat':'Japanische Inseln',e>=2?'Daimyō verwalten die Orte, ihre Treue sinkt mit der Entfernung zur Hauptstadt. Mit dem Ruf des Tennō kannst du Shōgun werden.':'Ab dem Mittelalter herrscht das Shogunat mit Daimyō-Treue und Sankin-kōtai.');
  if(pid==='azteken')add('Altepetl-Tribut','Unterworfene Stadtstaaten zahlen Tribut, statt voll zum Reich zu gehören. Zu harter Tribut lässt sie abfallen.');
  if(pid==='inka')add('Mitʼa und Qhapaq Ñan','Der Arbeitsdienst senkt Baukosten und baut die Reichsstraße durch die Anden aus.');
  if(pid==='haudeno')add('Rat der Haudenosaunee','Einigkeit im Bund bringt Verteidigung und Ordnung; der Rat beschließt Frieden, Aufnahme und Krieg.');
  if(cul==='indigen'&&e<=3)add('Neue Welt','Keine Pferde und Feuerwaffen, bis Europäer kommen. Mit ihnen kommt auch die Seuchenwelle.');
  try{if(kirOn(f))add('Kirche','Die Gunst der Kirche zählt: Kreuzzüge, Bann und Zehnt hängen an ihr.');}catch(x){}
  try{const C=STORY[pid]&&STORY[pid][e];if(C)add('Eigene Geschichte',`„${C.t}“: ein Kapitel mit eigenen Zielen und Erzählerstimme.`);}catch(x){}
  return M;}
function fdHtml(f,e,wn){const pid=facPid(f),FA=FACTIONS[f],P=PEOPLE[pid]||{},own=provsOf(f),cap=capitalOf(f);
  let cul=null,rel=null;try{cul=facCul(f);}catch(x){}try{rel=facRel(f);}catch(x){}
  const culN=cul&&CULT[cul]?CULT[cul].n[Math.min(4,e)]:(cul||'–'),relN=rel&&RELIG[rel]?RELIG[rel].n:(rel||'–');
  const name=wn||FA.name,desc=(e===0?FA.desc:P.desc)||FA.desc||'',cont=cap!=null?THEATERS[PCENTER[cap].th].name:'';
  let rul='';try{const D=dynOf(f),R=D.ruler;rul=`<div class="fdrul">${rulerPort(f,R,'fdport')}<div><small class="eyebrow">Herrscher</small><b>${esc(rankName(f))} ${esc(R.n)}</b><span>${esc(hausN(D.house))} · ${R.age} Jahre</span>${R.tr&&R.tr.length?`<span class="fdtr">${R.tr.map(t=>RUL_TRAITS[t]?`<i title="${esc(RUL_TRAITS[t].d)}">${esc(RUL_TRAITS[t].n)}</i>`:'').join('')}</span>`:''}</div></div>`;}catch(x){}
  const nb=rivals(f).filter(x=>x!=='horde'&&sharesBorder(f,x)).sort((a,b)=>provsOf(b).length-provsOf(a).length);
  const dl=e===0?(FAC_DIFF[f]||2):own.length>=20?1:own.length>=7?2:3,strong=nb.find(x=>provsOf(x).length>own.length);
  const why=`${own.length} ${own.length===1?'Ort':'Orte'}, ${nb.length} ${nb.length===1?'Nachbarreich':'Nachbarreiche'}${strong?`, stärker als du: ${NF(strong)}`:''}.`;
  const roles=['spear','sword','missile','cav'].concat(e>=3?['art']:[]).filter(r=>!((r==='cav'||r==='art')&&noHorse(f,r)));
  const units=roles.map(r=>{const n=unitName(f,r,e);return`<div class="fdu">${uImg(f,r,e,n,false,'fduimg')}<span>${esc(n)}</span><small>${FD_ROLE[r]}</small></div>`;}).join('');
  const sp=fdSpecials(f,e).map(k=>{const V=VARIANTS[k];return`<div class="fdu sp">${uImg(f,V.role,e,V.n,false,'fduimg')}<span>${esc(V.n)}</span><small>${esc(V.d||FD_ROLE[V.role])}${V.tech?' · nach Forschung':''}</small></div>`;}).join('');
  const mech=fdMech(f,e,cul,pid);
  const reg=[...new Set(own.map(i=>{const R=REGION_LIST.find(R=>R.id===PROV_DEF[i].reg);return R?R.name:null;}).filter(Boolean))];
  return`<div class="fdet"><div class="fdhead"><span class="crest" style="${cst(f)}"></span><div><p class="eyebrow">${esc(EPOCHS[e].name)} · ${fmtYear(S.year)}${cont?' · '+esc(cont):''}</p><h2>${esc(name)}</h2><p class="fdsub">${esc(culN)} · ${esc(relN)} <span class="pips d${dl}">${['','Leicht','Mittel','Schwer'][dl]}<i></i><i></i><i></i></span></p></div></div>
  ${desc?`<p class="fddesc">${esc(desc)}</p>`:''}
  <div class="fdcols"><div>${rul}<h3>Startgebiet</h3>${fdMap(f)}<p class="fdprov">${own.map(i=>`<span${i===cap?' class="cap"':''}>${esc(PROV_DEF[i].name)}</span>`).join('')}</p>${reg.length?`<p class="note">${esc(reg.join(' · '))}</p>`:''}<p class="note"><b>Schwierigkeit ${['','leicht','mittel','schwer'][dl]}:</b> ${esc(why)}</p></div>
  <div>${mech.length?`<h3>Besonderheiten</h3><ul class="fdmech">${mech.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ul>`:''}
  <h3>Heer</h3><div class="fdunits">${units}</div>${sp?`<h3>Eigene Truppen</h3><div class="fdunits">${sp}</div>`:''}
  ${nb.length?`<h3>Nachbarn</h3><div class="fdnb">${nb.slice(0,8).map(x=>`<span><span class="crest" style="${cst(x)}"></span>${esc(NF(x))}<small>${provsOf(x).length}</small></span>`).join('')}</div>`:''}</div></div></div>`;}
function fdPrep(e,f){return e===0?Promise.resolve(()=>{newGame(f);applyEpochNames();contsStart();aufgStart();return true;}):wjGet(e).then(t=>()=>prepWorld(e,f,t));}
function openFacDetail(e,f,wn){AUDIO.sfx&&AUDIO.sfx('click');
  showModal(`<p class="eyebrow">Wähle dein Volk</p><h2>${esc(wn||(FACTIONS[f]&&FACTIONS[f].name)||'')}</h2><p class="note">Die Lage wird erkundet …</p>`,[{label:'Zurück'}]);
  fdPrep(e,f).then(run=>{if($('#modal').hidden)return;const S0=S,C0=COFF;let html=null,PV=null,CV=null;
    let TK='';try{if(run()){PV=S;CV=COFF;html=fdHtml(f,e,wn);try{TK=uiThemeOn()?uiThemeKey():'';}catch(x){}}}catch(er){console.warn('Volk-Details',er);}finally{S=S0;COFF=C0;try{refreshAdj();applyEpochNames();scenNames();}catch(x){}}
    if(!PV){toast('Diese Welt passt nicht zur Spielversion.');closeModal();return;}
    showModal(html||`<h2>${esc(wn||FACTIONS[f].name)}</h2><p class="note">Details sind gerade nicht verfügbar.</p>`,[{label:'Zurück'},{label:'Starten',cls:'primary',fn:()=>fdStart(e,f,PV,CV)}]);
    $('#dialog').classList.add('wide');if(TK)$('#dialog').dataset.theme=TK;}).catch(er=>{console.warn(er);toast('Die Welt konnte nicht geladen werden.');closeModal();});}
// Die Geschichte des Volkes beginnt mit dem Spiel, nicht erst nach der ersten Runde (Spieltest 23.12.): warten, bis Ladeschirm, Einführung und Fenster zu sind
function geschichteVorab(f){const t0=S.turn,G=S;let n=0;const w=()=>{if(S!==G||S.player!==f||S.turn!==t0||S.scen||S.mp||n++>600)return;const l=$('#loading');if(l&&!l.hidden||!$('#modal').hidden||SZ.auf||busy){setTimeout(w,500);return;}try{storyRound();runEvents(()=>refresh());}catch(er){console.warn('Geschichte',er);}};setTimeout(w,900);}
function fdStart(e,f,PV,CV){AUDIO.sfx&&AUDIO.sfx('click');S=PV;COFF=CV;try{refreshAdj();}catch(x){}
  if(e===0){try{legacyInit();}catch(er){console.warn('Vermächtnis',er);}save(KEY_AUTO);loadGame(S);toast(`Ziel: ${winTarget()} Orte halten`);geschichteVorab(f);}
  else finishWorld(e,f);}

// Kulturstil der Oberfläche: richtet sich nach der Kultur der Hauptstadt des Spielers (Startmenü bleibt neutral)
const UITH_MAP={orient:'or',afrika:'af',habescha:'af',indien:'in',ostasien_cn:'cn',ostasien_jp:'jp',suedost:'sea',steppe:'stp',meso:'meso',anden:'and',nordam:'na'};
function uiThemeOn(){try{return localStorage.getItem('imperium.uitheme')!=='0';}catch(e){return true;}}
const UITH_CUL={habescha:'af',afrikanisch:'af',punisch:'or',berber:'or',aegyptisch:'or',semitisch:'or',persisch:'or',arabisch:'or',indisch:'in',chinesisch:'cn',koreanisch:'cn',japanisch:'jp',suedostasiatisch:'sea',steppe:'stp'};
const UITH_EU=['latein','griechisch','kaukasisch','keltisch','iberisch','germanisch','nordisch','britisch','slawisch','thrakisch'];
// Kultur des Volkes zuerst, Lage der Hauptstadt entscheidet bei Amerika und bei Steppenvölkern im Orient (z. B. Osmanen)
function uiThemeKey(){try{if(!S||!S.player||!S.fac[S.player])return'';const me=S.player,e=ep(),pi=capitalOf(me);if(pi==null)return'';const d=PROV_DEF[pi];let cul=null;try{cul=facCul(me);}catch(x){}
  if(cul==='indigen'||cityStyle(pi,e)==='ame')return d.lat>24?'na':d.lat<8?'and':'meso';
  if(cul==='steppe'&&d.lon>=26&&d.lon<=63&&d.lat<=42)return'or';
  if(cul&&UITH_CUL[cul])return UITH_CUL[cul];if(cul&&UITH_EU.includes(cul))return'';return uiThemeAt(pi,e);}catch(er){return'';}}
const UITH_ST={hab:'af',afr:'af',cn:'cn',jp:'jp',sea:'sea',ind:'in',stp:'stp',ost:'or'};
function uiThemeAt(pi,e){const st=cityStyle(pi,e);let q=null;try{q=pcPre(pi,st,e);}catch(x){}if(q&&UITH_MAP[q])return UITH_MAP[q];if(q)return'';return UITH_ST[st]||'';}
function applyUiTheme(neutral){try{const k=(!neutral&&uiThemeOn())?uiThemeKey():'';if(k)document.body.dataset.theme=k;else delete document.body.dataset.theme;}catch(e){}}
function renderFacGrid0(){
  $('#facGrid').innerHTML=startSlots().map((f,i)=>{const F=FACTIONS[f],ps=PROV_DEF.filter(p=>p.owner===f),dl=FAC_DIFF[f]||2;return`<button class="faccard" data-f="${f}" style="--fc:${F.color};--i:${i}"><span class="crest" style="${cst(f)}"></span><span class="fc"><span class="fch"><b>${esc(F.name)}</b><span class="pips d${dl}" title="Schwierigkeit">${['','Leicht','Mittel','Schwer'][dl]}<i></i><i></i><i></i></span></span><small>${ps.map(p=>esc(p.name)).join(' · ')}</small><p>${esc(F.desc)}</p><span class="perk">${esc(F.perk||'')}</span></span></button>`;}).join('');
  document.querySelectorAll('.faccard:not([data-wf])').forEach(b=>b.onclick=()=>openFacDetail(0,b.dataset.f));
}
/* Grafik angehalten (v436): Nimmt das Gerät dem Spiel den Grafikspeicher weg (vor allem iPad mit vielen offenen Programmen), blieb bisher ein eingefrorenes Bild stehen.
   Jetzt wird gesichert, die Grafikstufe eine Stufe gesenkt und nach einem Tipp genau dort weitergespielt; aus einer Schlacht heraus beim Stand davor. */
const GWEG='imperium.weiter';
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(document.getElementById('grafikWeg'))return;try{LOGB.verlust('Gerät hat den Grafikspeicher genommen');}catch(x){}renderer.render=()=>{};   // nichts mehr zeichnen: Three.js lüde sonst nach der Rückkehr alles neu hoch, obwohl gleich neu geladen wird (daher die Zeile „texImage2D“ in alten Protokollen)
  let k=null,inS=false,frei=false;
  try{inS=!!ESCH;if(FREI)frei=freiMerken();if(FREI||!S||S.mp)k=null;else if(inS)k=readSave(KEY_BATTLE)?KEY_BATTLE:KEY_AUTO;else{if(!busy)save(KEY_AUTO);k=KEY_AUTO;}if(k)sessionStorage.setItem(GWEG,k);}catch(x){}
  let stufe='';try{stufe=GSTUFE.sturz();}catch(x){}
  const d=document.createElement('div');d.id='grafikWeg';d.style.cssText='position:fixed;inset:0;z-index:100000;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#14100cf2;color:#f2e6cc;font:500 19px/1.4 "Alegreya Sans",sans-serif';
  d.innerHTML=`<h2 style="margin:0;font:700 34px/1.1 Alegreya,serif;color:#ffe6ae">Die Grafik wurde angehalten</h2><p style="margin:0;max-width:460px">Das Gerät brauchte den Speicher.${k?inS?' Du kannst direkt vor der Schlacht weiterspielen.':' Dein Spiel ist gesichert.':frei?' Der Aufbau deiner Freien Schlacht ist gemerkt.':''}</p><p style="margin:0;max-width:460px">${stufe}</p><button style="margin-top:8px;padding:15px 38px;border:0;border-radius:10px;font:700 22px/1 Alegreya,serif;color:#241708;background:linear-gradient(#f3d694,#b98a3f)">Weiterspielen</button>`;
  d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d);});
function grafikWeiter(){try{const k=sessionStorage.getItem(GWEG);if(!k)return null;sessionStorage.removeItem(GWEG);const s=readSave(k);return s&&!s.over?s:null;}catch(e){return null;}}
function showStart(){try{applyUiTheme(true);}catch(e){}
  closeModal();S=null;UI.sel=null;UI.army=null;UI.mode='idle';
  resetPeople();refreshAdj();applyEpochLook();renderDiff();renderBDiff();renderSTempo();window.tippZu&&tippZu();
  syncTokens();$('#top').hidden=true;$('#sheet').hidden=true;$('#hint').hidden=true;
  renderChapters();try{renderScenarios();}catch(e){console.warn('Geschichten',e);}

  try{renderLegacy();}catch(e){console.warn(e);}try{renderEpochSeg();}catch(e){console.warn('Startepoche',e);}
  renderFacGrid0();
  const auto=readSave(KEY_AUTO),man=readSave(KEY_MAN);let cont=[auto,man].filter(Boolean).sort((a,b)=>b.turn-a.turn)[0],contOrt='';
  try{const m=schlachtMeta()[0],b=m&&m.t>(+localStorage.getItem('imperium.auto.t')||0)?readSave(KEY_BATTLE):null;if(b&&!b.over&&(!cont||b.player===cont.player&&b.turn>=cont.turn)){cont=b;contOrt=m.ort;}}catch(e){}   // Abbruch in oder nach einer Schlacht: der Stand davor ist weiter als der Rundenstand
  const cb=$('#contBtn');if(cont&&!cont.over){cb.hidden=false;cb.innerHTML=`<b>Fortsetzen</b><small>${esc(saveInfo(cont))}${contOrt?' · vor '+esc(contOrt):''}</small>`;cb.onclick=()=>loadGame(cont);}else cb.hidden=true;
  cloudMeta('auto').then(m=>{if(!m||m.over||(cont&&!cont.over&&cont.turn>=m.turn&&cont.player===m.player)||$('#start').hidden)return;try{cloudLoad('auto').then(s=>{try{if(s&&!s.over&&(!cont||(s.player===cont.player&&s.turn>(cont.turn||0))))sichere(KEY_AUTO,JSON.stringify(s));}catch(e){}});}catch(e){}cb.hidden=false;cb.innerHTML=`<b>Fortsetzen (Cloud)</b><small>${esc(cloudInfo(m))}</small>`;cb.onclick=async()=>{cb.disabled=true;const s=await cloudLoad('auto');cb.disabled=false;if(s)loadGame(s);else toast('Cloud-Spielstand nicht lesbar.');};});
  $('#impBtn').onclick=openImport;$('#mpBtn').onclick=openMP;$('#loadBtn').onclick=()=>openLoad(true);$('#chronBtn').onclick=()=>openChronik();{const ab=$('#achBtn');if(ab){ab.onclick=()=>openAch();try{renderAchBtn();}catch(e){}}}if(!window.__achSync){window.__achSync=1;achSync();winsSync();}mpUncover();MPWAIT=null;mpWatch();
  {const go=v=>{const main=v==='stMain';try{if(v==='stFree')renderLegacy();if(v==='stStory')renderScenarios();}catch(e){console.warn(e);}$('#stMain').hidden=!main;$('#stMore').hidden=v!=='stMore';$('#stSub').hidden=main||v==='stMore';$('#stStory').hidden=v!=='stStory';$('#stFree').hidden=v!=='stFree';$('#stTitle').textContent=v==='stStory'?'Geschichte spielen':'Endlos spielen';
      document.querySelectorAll('.start-inner .eyebrow,.start-inner h1,.start-inner .orn,.start-inner .lede').forEach(e=>e.hidden=!main);try{$('#start').scrollTop=0;}catch(e){}};
    document.querySelectorAll('[data-stgo]').forEach(b=>b.onclick=()=>{AUDIO.sfx&&AUDIO.sfx('click');go(b.dataset.stgo);});$('#stBack').onclick=()=>go('stMain');$('#stMoreBack').onclick=()=>{AUDIO.sfx&&AUDIO.sfx('click');go('stMain');};go('stMain');}
  $('#start').hidden=false;renderTestSaves();
  camTween={tx:-1,tz:0.5,d:21};
  syncTiles();syncBorders();
}

// Kartenvorschau ohne Spielstand
applyEpochLook();syncTiles();syncBorders();applyCam();
$('#loading').hidden=true;
requestAnimationFrame(frame);
function boot(data){
  const s=data&&data.save?parseSave(data.save):null;
  if(s)loadGame(s);else{showStart();const gw=grafikWeiter(),fr=!gw&&sessionStorage.getItem(GWEG+'.frei');if(!gw&&!fr)setTimeout(()=>{try{GSTUFE.frage();}catch(e){}},2500);if(gw||fr){const los=()=>setTimeout(()=>{try{if(gw)loadGame(gw);else freiWeiter();}catch(e){console.warn('Weiter',e);}},60);if(document.readyState==='complete')los();else addEventListener('load',los,{once:true});}}
}
try{window.claude?.hot?.snapshot?.(()=>({save:S?JSON.parse(JSON.stringify(S)):null}));}catch(e){}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});

// Bilder in Fenstern einhängen (nach allen Definitionen)
try{const _hd=headHtml;headHtml=function(f){const h=_hd(f);return h?sysImg('head_'+facRel(f))+h:h;};}catch(e){}
try{const _ml=milHtml;milHtml=function(f){const h=_ml(f);let D=null;try{D=milDoc(f);}catch(e){}return h&&D?sysImg('mil_'+D.id)+h:h;};}catch(e){}
try{const _hu=hauHtml;hauHtml=function(){const h=_hu();return h.replace(/(<p class="su[^>]*>.*?<\/p>)/,'$1'+sysImg('hau_ratsfeuer'));};}catch(e){}
try{const _fm=fameHtml;fameHtml=function(G,f){const h=_fm(G,f);let t=null;try{t=genTitle(G,f);}catch(e){}return h&&t?sysImg('war_triumph','small')+h:h;};}catch(e){}
try{const _mu=musterHtml;musterHtml=function(pi){const h=_mu(pi);return h?sysImg('war_musterung','small')+h:h;};}catch(e){}
try{const _ws=warStandHtml;warStandHtml=function(f){const h=_ws(f);let w=0;try{w=wwOf(S.player);}catch(e){}return h?sysImg(w>=40?'war_muede':'war_frieden','small')+h:h;};}catch(e){}
try{const _dh=dipHouseHtml;dipHouseHtml=function(g){const h=_dh(g);if(!h)return h;let k=null;try{const G=S.fac[g].dyn;if(G&&G.pu&&G.pu.lord===S.player)k='fam_personalunion';else if((S.fac[S.player].exl||[]).length)k='fam_exil';}catch(e){}return k?sysImg(k,'small')+h:h;};}catch(e){}

// ---------- Reisemodus: Oberfläche (Vorladen, Status, Löschen) ----------
