/* ===================== EPOCHENWECHSEL ALS MOMENT ===================== */
// Vorbote, Ausrufen, Vermächtnisse, Übergangsentscheidung, Reform, Kapiteltext
const EP_PERM=9999;
const noX=()=>{const x=document.querySelector('#dialog .dlgx');if(x)x.style.display='none';};
function epFx(f,fx,dur,label){if(!fx)return;for(const k of['order','tax','atk','rp','grow','gar'])if(fx[k])addMod(f,k,fx[k],dur,label);
  if(fx.cul)S.culture[f]=(S.culture[f]||0)+fx.cul;if(fx.gold)S.fac[f].gold+=Math.round(fx.gold*EPOCH_COST[ep()]);
  if(fx.army){const c=capitalOf(f);if(c!=null){const fr=provsOf(f).find(pi=>[...ADJ[pi]].some(n=>S.prov[n].owner!==f&&S.prov[n].owner!=='frei'))??c;try{createArmy(f,fr,fx.army,1);}catch(e){console.warn('Föderaten',e);}}}}
// Vermächtnisse aus der Bilanz einer Epoche (höchstens drei, dauerhaft)
const LEGACY=[
  {id:'gross',n:'Großreich',d:'Steuern +5 % dauerhaft',sc:B=>(B.prov[1]-B.prov[0])/6,fx:{tax:0.05}},
  {id:'erob',n:'Eroberer',d:'Angriff +5 % dauerhaft',sc:B=>B.conq/6,fx:{atk:0.05}},
  {id:'sieg',n:'Siegreiche Feldherren',d:'Garnison +10 % dauerhaft',sc:B=>(B.wins+B.defw)/10,fx:{gar:0.1}},
  {id:'kultur',n:'Blüte der Kultur',d:'Ordnung +0,5 dauerhaft',sc:B=>B.cul/250,fx:{order:0.5}},
  {id:'volk',n:'Wachsendes Volk',d:'Wachstum +0,2 % dauerhaft',sc:B=>B.pop[0]>0?B.pop[1]/(B.pop[0]*1.3):0,fx:{grow:0.002}},
  {id:'belag',n:'Meister der Belagerung',d:'Angriff +3 % dauerhaft',sc:B=>B.sieges/4,fx:{atk:0.03}},
  {id:'gesch',n:'Erfüllte Geschichte',d:'Forschung +5 % dauerhaft',sc:B=>B.story?1.2:0,fx:{rp:0.05}}];
const LEG_FALLBACK={id:'bestand',n:'Überdauert',d:'Ordnung +0,5 dauerhaft',fx:{order:0.5}};
function legaciesFor(B){const L=LEGACY.map(x=>({x,s:x.sc(B)||0})).filter(o=>o.s>=1).sort((a,b)=>b.s-a.s).slice(0,3).map(o=>o.x);return L.length?L:[LEG_FALLBACK];}
// Übergangsentscheidung je neuer Epoche
const EP_TRANS={
 1:{t:'Die Grenzen brennen',txt:'Ganze Völker sind unterwegs. Sie suchen Land und Beute, und manche bitten um Aufnahme. Der Herrscher muss entscheiden, wie das Reich dieser Zeit begegnet.',opts:[
   {l:'Die Grenzen schließen',d:'Garnison +30 %, Steuern −5 % für 40 Runden',fx:{gar:0.3,tax:-0.05}},
   {l:'Föderaten aufnehmen',d:'Sofort ein Heer aus vier Einheiten an der Grenze, Ordnung −1 für 20 Runden',fx:{army:['sword','sword','spear','cav']},fx2:{order:-1}},
   {l:'Das Reich gliedern',d:'Ordnung +1, Steuern −5 % für 40 Runden',fx:{order:1,tax:-0.05}}]},
 2:{t:'Wem gehört das Land?',txt:'Große Herren, Bischöfe und Städte fordern ihren Anteil an der Macht. Auf wen stützt sich die Krone?',opts:[
   {l:'Den Adel stärken',d:'Angriff +10 %, Ordnung −0,5 für 40 Runden',fx:{atk:0.1,order:-0.5}},
   {l:'Mit der Kirche gehen',d:'Ordnung +1, Forschung −5 % für 40 Runden',fx:{order:1,rp:-0.05}},
   {l:'Die Städte fördern',d:'Steuern +10 %, Garnison −10 % für 40 Runden',fx:{tax:0.1,gar:-0.1}}]},
 3:{t:'Das neue Geld',txt:'Bankhäuser leihen Fürsten Geld, Schiffe bringen Silber und Gewürze. Wer Kriege führen will, braucht Kredit.',opts:[
   {l:'Kredit aufnehmen',d:'Sofort 600 Gold (nach Epochenpreis), Steuern −5 % für 40 Runden',fx:{gold:600,tax:-0.05}},
   {l:'Den Handel öffnen',d:'Steuern +10 % für 40 Runden, Ordnung −0,5 für 20 Runden',fx:{tax:0.1},fx2:{order:-0.5}},
   {l:'Sparsam bleiben',d:'Ordnung +1 für 40 Runden',fx:{order:1}}]},
 4:{t:'Die Nation erwacht',txt:'Aus Untertanen werden Bürger. Sie wollen mitreden, und sie sind bereit, für ihr Land zu marschieren.',opts:[
   {l:'Das Volk zu den Waffen rufen',d:'Angriff +10 % für 40 Runden, Ordnung −1 für 20 Runden',fx:{atk:0.1},fx2:{order:-1}},
   {l:'Reformen von oben',d:'Ordnung +1, Forschung +10 % für 40 Runden',fx:{order:1,rp:0.1}},
   {l:'Am Alten festhalten',d:'Garnison +25 %, Forschung −10 % für 40 Runden',fx:{gar:0.25,rp:-0.1}}]}};
// Reformen: eine je Epoche wählen, die anderen später teuer nachholen
const REFORMS={
 1:[{id:'gefolge',n:'Gefolgschaftsrecht',d:'Angriff +6 %',fx:{atk:0.06}},{id:'foedus',n:'Föderatenverträge',d:'Garnison +15 %',fx:{gar:0.15}},{id:'klosters',n:'Klosterschulen',d:'Forschung +8 %',fx:{rp:0.08}}],
 2:[{id:'lehnsrecht',n:'Lehnsordnung',d:'Ordnung +0,5',fx:{order:0.5}},{id:'stadtrecht',n:'Stadtrechte',d:'Steuern +6 %',fx:{tax:0.06}},{id:'ritter',n:'Ritterschaft',d:'Angriff +6 %',fx:{atk:0.06}}],
 3:[{id:'stehheer',n:'Stehendes Heer',d:'Angriff +6 %',fx:{atk:0.06}},{id:'kameral',n:'Kameralverwaltung',d:'Steuern +7 %',fx:{tax:0.07}},{id:'akademie',n:'Akademien',d:'Forschung +10 %',fx:{rp:0.1}}],
 4:[{id:'konskr',n:'Konskription',d:'Angriff +8 %',fx:{atk:0.08}},{id:'gesetz',n:'Bürgerliches Gesetzbuch',d:'Ordnung +1',fx:{order:1}},{id:'praefekt',n:'Präfekturen',d:'Steuern +6 %',fx:{tax:0.06}}]};
const refCost=()=>Math.round(700*EPOCH_COST[ep()]/50)*50;
function refOf(f){const F=S.fac[f];return F.ref||(F.ref={});}
function takeReform(f,e,id){const R=(REFORMS[e]||[]).find(r=>r.id===id);if(!R)return false;const T=refOf(f);T[e]=T[e]||[];if(T[e].includes(id))return false;T[e].push(id);epFx(f,R.fx,EP_PERM,'Reform: '+refName(R,f));return true;}
// Was der Kapiteltext je Epoche sagt
const EP_INTRO={
 1:['Völker sind in Bewegung: Grenzen zu halten ist jetzt wichtiger als Prunk.','Kornspeicher puffern schlechte Ernten, Grenzbefestigungen bremsen Plünderer.','Antike Bauten wirken schwächer, bis du sie umbaust.'],
 2:['Burgen, Lehen und die Kirche prägen die Zeit.','Jede größere Siedlung wählt: Burg oder Stadt.','Alte Bauten wirken schwächer, bis du sie umbaust.'],
 3:['Geld entscheidet Kriege: Kredite, Handelskompanien und Börse kommen dazu.','Häfen und Handelspartner bringen Kolonialwaren und Gold.','Feuerwaffen machen alte Truppen schwach. Modernisiere sie in der Schonfrist.'],
 4:['Massenheere und Nationen bestimmen die Zeit.','Fabriken und Chausseen tragen die Wirtschaft.','Truppen ohne neue Ausrüstung verlieren gegen Linieninfanterie und Geschütze.']};
// Vorbote und Ausrufen
function epochState(){if(!S||ep()>=EPOCHS.length-1||scenNoEpoch())return null;const I=epochInfo(),al=PLAYABLE.filter(alive),nh=al.filter(f=>hasWende(f,I.e)).length,need=Math.ceil(al.length/2);
  const cap=yearCapHit(),last=Math.min(I.max,cap&&S.epCapT!=null?S.epCapT+3:I.max);return{I,nh,need,cap,last,cond:(S.turn>=I.min&&(I.wende||nh>=need))||cap,near:S.turn>=I.min-5||S.year>=EPOCHS[I.e+1].year-EPOCHS[I.e].ypt*6,next:EPOCHS[I.e+1]};}
function epochInfoModal(){const X=epochState();if(!X)return;const{I,nh,need,next}=X;I.max=X.last;
  const row=(ok,t)=>`<li><span>${ok?'✓':'·'}</span>${t}</li>`;
  showModal(`<div class="ephero" style="background-image:url('img/ep_${I.e+1}.webp')"></div><p class="eyebrow" style="margin:0 0 6px">Eine neue Zeit naht</p><h2>${esc(next.name)}</h2>
  <p>${S.epGo?'Du hast die neue Epoche ausgerufen. Sie beginnt mit dem Ende dieser Runde.':X.cond?'Die Bedingungen sind erfüllt. Du entscheidest, wann die neue Epoche beginnt. Spätestens in Runde '+I.max+' beginnt sie von selbst.':'Noch ist es nicht so weit. Sobald die Bedingungen erfüllt sind, kannst du die neue Epoche selbst ausrufen.'}</p>
  <ul class="log">${row(S.turn>=I.min,`Runde ${I.min} erreicht (jetzt ${S.turn})`)}${(()=>{const W=TECH_BY['wende'+I.e],N=W?wendeNeed(S.player,W):null;return row(I.wende||nh>=need,`Zeitalterwende „${W?esc(tName(S.player,W)):''}“ erforscht (du: ${I.wende?'ja':N?`noch nicht, Voraussetzung ${N.have}/${N.n} Techniken, je Bereich ${N.p}`:'nein'}) oder die Hälfte der Reiche hat sie (${nh} von ${need})`);})()}${row(X.cap,`oder das Zeitalter ist zu Ende: Jahr ${fmtYear(next.year-EPOCHS[I.e].ypt*2)} erreicht (jetzt ${fmtYear(S.year)})`)}${row(false,`Spätestens in Runde ${X.last} beginnt sie von selbst`)}</ul>
  <p class="note">Beim Wechsel ziehst du Bilanz, erhältst Vermächtnisse, triffst eine Übergangsentscheidung und wählst eine Reform. Nutze die Zeit davor: Bauten fertigstellen, Story-Schritt abschließen, Gold zurücklegen.</p>
  ${X.cond&&!S.epGo?`<div class="row" style="margin-top:12px"><button class="btn primary" id="epGoBtn">${esc(next.name)} ausrufen</button></div>`:''}`,[]);
  const b=$('#epGoBtn');if(b)b.onclick=()=>{S.epGo=true;AUDIO.sfx('horn');closeModal();toast('Die neue Epoche beginnt mit dem Ende dieser Runde');addLog(`${FACTIONS[S.player].name} ruft das Zeitalter ${EPOCHS[ep()+1].gen} aus.`,true,'good');refresh();};}
function epochTodo(){const X=epochState();if(!X||S.mp)return null;
  if(S.epGo)return{k:'epoch',ico:'⏳',t:'Neue Epoche beginnt nach dieser Runde',go:()=>epochInfoModal()};
  if(X.cond)return{k:'epoch',ico:'⏳',t:`${X.next.name} ausrufen`,go:()=>epochInfoModal()};
  if(X.near)return{k:'epoch',ico:'⏳',t:'Eine neue Zeit naht',go:()=>epochInfoModal()};return null;}
// Beim Wechsel: KI wählt sofort, der Mensch später im Fenster
function epochPend(e,B){for(const f of PLAYABLE){if(!alive(f)||f==='horde')continue;const T=EP_TRANS[e],R=REFORMS[e];
  if(isHumanP(f)){const leg=f===S.player&&B?legaciesFor(B):[];for(const x of leg)epFx(f,x.fx,EP_PERM,'Vermächtnis: '+x.n);S.fac[f].epPend={e,leg:leg.map(x=>x.id)};continue;}
  if(T){const o=T.opts[Math.floor(Math.random()*T.opts.length)];epFx(f,o.fx,40,T.t);epFx(f,o.fx2,20,T.t);}
  if(R)takeReform(f,e,R[Math.floor(Math.random()*R.length)].id);}}
function epochChoices(done){const f=S.player,F=S.fac[f],P=F&&F.epPend;if(!P||!alive(f)){done();return;}F.epPend=null;const e=P.e,T=EP_TRANS[e],R=REFORMS[e];
  const legH=(P.leg||[]).map(id=>LEGACY.find(x=>x.id===id)||LEG_FALLBACK).map(x=>`<li><span>Vermächtnis</span><span><b>${esc(x.n)}</b> · ${esc(x.d)}</span></li>`).join('');
  const reform=()=>{if(!R){done();return;}showModal(`<div class="ephero" style="background-image:url('img/ep_${e}.webp')"></div><p class="eyebrow" style="margin:0 0 6px">Epochenwechsel · Reform</p><h2>Eine Reform für ${esc(FACTIONS[f].name)}</h2>
    <p>Jede Zeit verlangt eine neue Ordnung. Wähle eine Reform; sie wirkt bis zum Ende des Spiels. Die anderen kannst du später im Reich für ${refCost()} Gold nachholen.</p>
    <div class="list" style="margin-top:12px">${R.map(r=>`<button class="rcard evopt" data-ref="${r.id}"><b>${esc(refName(r,f))}</b><small>${esc(r.d)}, dauerhaft</small></button>`).join('')}</div>`,[]);noX();
    document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{takeReform(f,e,b.dataset.ref);const r=R.find(x=>x.id===b.dataset.ref);addLog(`Reform: ${refName(r,f)}.`,true,'good');try{chronAdd('hist',`Reform: ${refName(r,f)}`);}catch(er){}AUDIO.sfx('tech');closeModal();refresh();done();});};
  if(!T){reform();return;}
  showModal(`<div class="ephero" style="background-image:url('img/ep_${e}.webp')"></div><p class="eyebrow" style="margin:0 0 6px">Epochenwechsel · Entscheidung</p><h2>${esc(T.t)}</h2><p>${esc(T.txt)}</p>
    ${legH?`<h3>Was bleibt</h3><ul class="log">${legH}</ul>`:''}
    <div class="list" style="margin-top:12px">${T.opts.map((o,i)=>`<button class="rcard evopt" data-tr="${i}"><b>${esc(o.l)}</b><small>${esc(o.d)}</small></button>`).join('')}</div>`,[]);noX();
  AUDIO.sfx('horn');
  document.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const o=T.opts[+b.dataset.tr];epFx(f,o.fx,40,T.t);epFx(f,o.fx2,20,T.t);addLog(`${T.t}: ${o.l}.`,true,'info');try{chronAdd('hist',`${T.t}: ${o.l}`);}catch(er){}closeModal();refreshOwnership();refresh();reform();});}
function reformsHtml(){const f=S.player,T=refOf(f),es=Object.keys(REFORMS).map(Number).filter(e=>e<=ep());if(!es.length)return'';const c=refCost(),g=S.fac[f].gold;
  return`<h3>Reformen</h3><div class="list">${es.map(e=>REFORMS[e].map(r=>{const has=(T[e]||[]).includes(r.id);return`<button class="rcard" data-refnach="${e}:${r.id}"${has||g<c?' disabled':''}><b>${esc(refName(r,f))} <span class="muted">${esc(EPOCHS[e].name)}</span></b><small>${esc(r.d)}, dauerhaft · ${has?'eingeführt':`Nachholen für ${c} Gold`}</small></button>`;}).join('')).join('')}</div>`;}

function showEpochNews(done){const los=()=>showEpochNews0(()=>faithWaveChoice(()=>epochChoices(done)));if(S.epochNews&&wertungZuerst(los))return;los();}
// Glaube im neuen Zeitalter: welche eigenen Provinzen die Welle erfasst hat
function faithNewsHtml(n){try{const F=n&&n.faith;if(!F)return'';const L=F.L||[],me=S.player;
  if(!L.length&&!F.wave)return`<h3>Glaube im neuen Zeitalter</h3><p class="note">Die Glaubenswellen dieser Zeit lassen dein Reich unberührt. Staatsglaube: ${esc(relName(facRel(me)))}.</p>`;
  const by={};for(const[pi,o,r]of L)(by[r]=by[r]||[]).push(pi);
  const rows=Object.keys(by).map(r=>{const ps=by[r];return`<li><span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${RELIG[r]?RELIG[r].c:'#888'};margin-right:5px"></i>${esc(relName(r))}</span>${ps.length} ${ps.length===1?'Ort':'Orte'}: ${ps.slice(0,6).map(pi=>esc(PROV_DEF[pi].name)).join(', ')}${ps.length>6?' und weitere':''}</li>`;}).join('');
  return`<h3>Glaube im neuen Zeitalter</h3><ul class="log">${rows}</ul>${F.wave?`<p class="note">Auch deine Hauptstadt ist erfasst. Gleich entscheidest du, ob dein Reich dem neuen Glauben folgt.</p>`:''}`;}catch(e){return'';}}
// Wahl: der Welle folgen oder beim bisherigen Staatsglauben bleiben (nur der Spieler, die KI folgt wie bisher der Mehrheit)
function faithWaveChoice(done){const f=S.player,F=S.fac[f],W=F&&F.relWave;if(!W||!alive(f)){if(F)F.relWave=null;done();return;}F.relWave=null;
  if(!W.old||facRel(f)===W.nr){done();return;}
  const nn=relName(W.nr),on=relName(W.old),pc=Math.round((W.sh||0.5)*100),cap=W.c!=null&&PROV_DEF[W.c]?PROV_DEF[W.c].name:'deiner Hauptstadt';
  showModal(`${heroOr(ep()<=2&&spaetKoepfe(f,ep())?'ev_glaubensbund':'ev_glaubenswelle',null,S.turn)}<p class="eyebrow" style="margin:0 0 6px">Epochenwechsel · Glaube</p><h2>${esc(nn)} erfasst dein Reich</h2>
    <p>Die Glaubenswelle des neuen Zeitalters hat ${esc(cap)} und ${pc} % deiner Orte erfasst. Dort gilt jetzt: ${esc(nn)}. Dein Staatsglaube ist bisher: ${esc(on)}.</p>
    <div class="list" style="margin-top:12px">
      <button class="rcard evopt" data-wave="go"><b>Dem neuen Glauben folgen</b><small>Staatsglaube wird ${esc(nn)}. Ordnung −1 für 4 Runden, während sich Kirche und Hof umstellen.</small></button>
      <button class="rcard evopt" data-wave="keep"><b>Beim bisherigen Glauben bleiben</b><small>Staatsglaube bleibt ${esc(on)}, die Hauptstadt kehrt zu ihm zurück. Ordnung −1 für 8 Runden durch den Glaubensstreit. Die übrigen Orte bleiben beim neuen Glauben.</small></button>
    </div>`,[]);noX();
  document.querySelectorAll('[data-wave]').forEach(b=>b.onclick=()=>{
    if(b.dataset.wave==='go'){setStateRel(f,W.nr,'Glaubenswelle');addMod(f,'order',-1,4,'Glaubenswechsel');}
    else{if(W.c!=null&&S.prov[W.c]&&S.prov[W.c].owner===f){S.prov[W.c].rel=W.old;S.prov[W.c].rp=0;}addMod(f,'order',-1,8,'Glaubensstreit');addLog(`${FACTIONS[f].name} hält am Glauben fest: ${on}.`,true,'info');try{chronAdd('faith',`Treue zum alten Glauben: ${on}`);}catch(er){}}
    closeModal();try{faithReset();}catch(er){}refresh();done();});}
let EP_MINE=null;
function showEpochNews0(done){
  if(S.bookShow&&!S.epochNews){showBookNews(()=>showEpochNews(done));return;}
  const n=S.epochNews;if(!n){done();return;}S.epochNews=null;
  // Gebündelt: Buchkapitel, Thronwechsel und Meldungen dieser Runde stehen im Epochen-Bericht statt in eigenen Fenstern
  const BK=S.bookShow;S.bookShow=null;if(BK)n.bk=BK;
  {const m=S.thronMsg;if(m&&m.t>=S.turn-2&&!S.dynQ){n.thr=m;S.thronMsg=null;}}
  if(EP_MINE){n.mine=EP_MINE;EP_MINE=null;}
  const E=EPOCHS[n.e],me=S.player;
  const names=n.provs.map(i=>PROV_DEF[i].name);
  const units=rolesNow().map(r=>unitStat(me,r).name).join(', ');
  const body=`<div class="ephero" style="background-image:url('img/ep_${n.e}.webp')"></div><h2>${esc(E.name)}</h2><p class="sub">${fmtYear(S.year)}${n.jahre>=20?` · ${n.jahre} Jahre sind vergangen`:''}</p>
  ${EP_INTRO[n.e]?`<div class="epintro"><p><b>Neu:</b> ${esc(EP_INTRO[n.e][0])}</p><p><b>Hilft dir:</b> ${esc(EP_INTRO[n.e][1])}</p><p><b>Achtung:</b> ${esc(EP_INTRO[n.e][2])}</p><p><b>Staatsform:</b> ${esc(staatsform(me))}, Verwaltung bis ${adminCap(me)} Orte ohne Abzug.</p></div>`:''}${(()=>{try{return epFocusHtml();}catch(e){return'';}})()}
  ${(()=>{let ob=0;for(const pi of provsOf(me))for(const k in S.prov[pi].b)if(bOld(S.prov[pi],k))ob++;let ou=0;try{ou=S.armies.filter(a=>a.f===me).reduce((s,a)=>s+a.units.filter(u=>uStat(me,u).old).length,0);}catch(e){}const L=[];if(ou)L.push(`${ou} veraltete Einheiten modernisieren (halber Preis)`);if(ob)L.push(`${ob} alte Bauten umbauen`);L.push('Die neue Geschichte deines Volkes beginnt');return`<h3>Für die Schonfrist</h3><ul class="eptodo">${L.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;})()}
  ${n.thr?`<h3>Herrscherhaus</h3><p>${esc(n.thr.o)} ist im Alter von ${n.thr.oa} Jahren gestorben. ${n.thr.rg?`${esc(n.thr.n)} ist erst ${n.thr.a} Jahre alt, ein Regent führt die Geschäfte.`:`${esc(n.thr.n)} (${n.thr.a} Jahre) aus dem ${esc(hausN(n.thr.h))} besteigt den Thron.`}</p>`:''}
  ${faithNewsHtml(n)}
  ${n.bk?`<div class="epbook"><span>📖 Das vergangene Zeitalter ist als Kapitel im Buch des Reiches verzeichnet.</span><button class="btn" type="button" id="epBookBtn">Kapitel lesen</button></div>${n.bk.own?bkMapHtml(n.bk.own,0,false):''}`:''}
  ${n.mine&&n.mine.length?`<details class="epfold"><summary>Meldungen dieser Runde (${n.mine.length})</summary><ul class="log">${n.mine.map(e=>logLi(e,true)).join('')}</ul></details>`:''}
  <details class="epfold"><summary>Alles, was sich geändert hat</summary>
  <ul class="log">
  ${names.length?`<li><span>Neues Land</span>${names.length} Orte: ${[...new Set(n.provs.map(i=>REG[PROV_DEF[i].reg].name))].map(esc).join(', ')}</li>`:''}
  ${n.fallen&&n.fallen.length?`<li><span>Untergegangen</span>${n.fallen.map(esc).join(', ')}</li>`:''}
  ${n.spawned.length?`<li><span>Neue Mächte</span>${n.spawned.map(f=>esc(FACTIONS[f].name)).join(', ')}</li>`:''}
  ${n.colonies?`<li><span>Übersee</span>${n.colonies.map(([f,i])=>esc(FACTIONS[f].name)+' in '+esc(PROV_DEF[i].name)).join(', ')}</li>`:''}
  ${THEATERS.filter(T=>T.ep===n.e).length?`<li><span>Neue Welt</span>${THEATERS.filter(T=>T.ep===n.e).map(T=>esc(T.name)).join(' und ')} sind über Seewege erreichbar. Oben in der Mitte wechselst du den Schauplatz.</li>`:''}
  ${n.changes.filter(c=>c[1]!==me).length?`<li><span>Wandel</span>${n.changes.filter(c=>c[1]!==me).map(([o,f])=>`${esc(o)} → ${esc(FACTIONS[f].name)}`).join(', ')}</li>`:''}
  <li><span>Dein Reich</span>Alle ${provsOf(me).length} Orte, Heere und Gebäude bleiben erhalten. Schonfrist: ${EPOCH_SHIELD} Runden lang greift dich niemand an, und Modernisieren kostet die Hälfte. Rüste in dieser Zeit deine veralteten Einheiten auf, die neuen Mächte kämpfen mit Truppen der neuen Epoche.</li>
  ${(()=>{const ch=Object.keys(BNAMES).filter(k=>BNAMES[k][n.e]!==BNAMES[k][n.e-1]);return ch.length?`<li><span>Gebäude</span>Gleiche Gebäude, neue Form: ${ch.map(k=>esc(BNAMES[k][n.e-1])+' → '+esc(BNAMES[k][n.e])).join(', ')}. Alte Bauten wirken schwächer, bis du sie umbaust.</li>`:'';})()}
  <li><span>Truppen</span>${esc(units)}</li>
  <li><span>Forschung</span>${TECHS.filter(t=>t.ep===n.e).length} neue Technologien</li></ul></details>`;
  if(typeof ewOk==='function'&&ewOk()){ewZeigen(n,body,done);AUDIO.sfx('horn');return;}
  if(n.choice){
    showModal(body+`<h3>Wohin entwickelt sich dein Volk?</h3><p class="note">Dein Gebiet, deine Heere, Gebäude und Schätze bleiben in jedem Fall erhalten. Ein neues Volk bringt eigenen Namen, Farbe und Einheitennamen. Wechselt dabei der Kulturkreis, ändern sich auch Stadtbild und Gebäudeformen, ein neues Herrscherhaus übernimmt, und der Glaube folgt, wenn deine Untertanen ihn schon mehrheitlich teilen.</p><div class="list">${n.keep&&PEOPLE[n.keep]?`<button class="faccard" data-people="${n.keep}"><span class="crest" style="${cstP(n.keep)}"></span><b>${esc(PEOPLE[n.keep].name)} bleiben</b><p>Name und Farbe behalten.</p></button>`:''}${n.choice.map(id=>`<button class="faccard" data-people="${id}"><span class="crest" style="${cstP(id)}"></span><b>${esc(PEOPLE[id].name)}</b><p>${esc(PEOPLE[id].desc||'')}</p></button>`).join('')}</div>`,[]);
    document.querySelectorAll('[data-people]').forEach(b=>b.onclick=()=>{const ch=S.fac[me].people!==b.dataset.people,c0=(()=>{try{return facCul(me);}catch(e){return null;}})();S.fac[me].people=b.dataset.people;applyPeople(me);if(ch){addLog(`Dein Volk wird zu ${FACTIONS[me].name}.`,true,'good');try{peopleSwitch(me,c0);}catch(er){console.warn('Volkswechsel',er);}}closeModal();AUDIO.sfx('win');refreshOwnership();refresh();done();});
  }else{
    const ch=n.changes.find(c=>c[1]===me);
    showModal(body+(ch?`<p class="verdict">${esc(ch[0])} wird zu ${esc(FACTIONS[me].name)}.</p>`:''),[{label:'Weiter',cls:'primary',fn:done}]);
  }
  try{if(n.bk&&n.bk.own)bkDrawMap(document.querySelector('#dialog canvas[data-bkmap]'),n.bk.own);}catch(e){}
  try{const bb=document.getElementById('epBookBtn');if(bb)bb.onclick=()=>{closeModal();openReichBook('last',()=>{S.epochNews=n;S.bookShow=null;n.bk=null;showEpochNews0(done);});};}catch(e){}
  AUDIO.sfx('horn');
}



/* ===================== KARTE (Hex-Gitter) ===================== */
// Küsten: Natural Earth 1:10 Mio. (gemeinfrei), vereinfacht
const POLYS=[
