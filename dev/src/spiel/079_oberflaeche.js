/* ===================== Oberfläche v248: Leiste rechts, Blatt, Inhaltsspalte, Rat ===================== */
const KPMQ=matchMedia('(min-width:640px) and (max-height:599px) and (orientation:landscape)');   // Telefon quer
// iPhone quer (v375): iOS meldet links und rechts denselben Sicherheitsrand, obwohl die Kamera-Insel nur auf einer Seite sitzt. Die freie Seite rückt an den Rand.
function randSetzen(l,r,w){const st=document.documentElement.style;let L='',R='';if(KPMQ.matches&&l>30&&Math.abs(l-r)<2){if(w===90)R='14px';else if(w===-90||w===270)L='14px';}for(const[k,v]of[['--sal',L],['--sar',R]])v?st.setProperty(k,v):st.removeProperty(k);}
function randSync(){try{const p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';document.body.appendChild(p);const c=getComputedStyle(p),l=parseFloat(c.paddingLeft)||0,r=parseFloat(c.paddingRight)||0;p.remove();randSetzen(l,r,typeof window.orientation==='number'?window.orientation:screen.orientation?screen.orientation.angle:0);}catch(e){}}
for(const e of['resize','orientationchange'])window.addEventListener(e,()=>{setTimeout(randSync,80);setTimeout(randSync,500);});randSync();
// Weltteile immer links neben dem Gold, auch bei vierstelligen Einnahmen (25.12.)
function goldPlatz(){const g=document.querySelector('#lst .lgold')||document.getElementById('goldStat');if(!g)return;const r=g.getBoundingClientRect();if(r.width)document.body.style.setProperty('--gli',Math.round(innerWidth-r.left+10)+'px');}
window.addEventListener('resize',()=>setTimeout(goldPlatz,120));
{let alt=null;const _rs=renderSheet;renderSheet=function(){if(KPMQ.matches&&UI.mode!==alt){if(UI.mode==='idle')$('#sheet').classList.add('collapsed');alt=UI.mode;}return _rs.apply(this,arguments);};}   // Rat startet zugeklappt: erst die Karte
const L2MQ=matchMedia('(min-width:740px) and (min-height:600px),(min-width:640px) and (max-height:599px) and (orientation:landscape)');
function ratGross(){return L2MQ.matches;}
const RAIL=(()=>{const el=document.createElement('nav');el.id='rail';el.setAttribute('aria-label','Bereiche');el.hidden=true;$('#top').after(el);
  const ids=['navReich','navDip','navEco','navHof','resBtn','navLog','menuBtn'],home=ids.map(id=>{const b=$('#'+id);return{b,p:b.parentNode,n:b.nextSibling};}),nav=document.querySelector('.topnav');
  const lab=(b,t)=>{if(!b.querySelector('span')){const q=document.createElement('span');q.className='rl2';q.textContent=t;b.appendChild(q);}};
  function sync(){const g=L2MQ.matches;document.body.classList.toggle('l2',g);if(g){home.forEach(h=>el.appendChild(h.b));lab($('#menuBtn'),'Menü');nav.style.display='none';}
    else{for(let i=home.length-1;i>=0;i--){const h=home[i];h.p.insertBefore(h.b,h.n&&h.n.parentNode===h.p?h.n:null);}const q=$('#menuBtn .rl2');if(q)q.remove();nav.style.display='';}
    vis();}
  function vis(){el.hidden=$('#top').hidden||!L2MQ.matches;}
  new MutationObserver(vis).observe($('#top'),{attributes:true,attributeFilter:['hidden']});sync();
  L2MQ.addEventListener('change',()=>{sync();try{if(S){renderSheet();renderTodo();}}catch(e){}blattSync();});
  return{el,sync};})();
// Bereich je Fenster (Leistenknopf) und Seiten der Inhaltsspalte: alles in einer Ebene, höchstens zwei Tipper
const BLATT={openOverview:'navReich',openRegion:'navReich',openThreats:'navReich',openNemesis:'navReich',openDipHub:'navDip',openDiplomacy:'navDip',openEconomy:'navEco',openHof:'navHof',openRat:'navHof',openResearch:'resBtn',openChronicle:'navLog',openChronik:'navLog',openAch:'navLog',openReichBook:'navLog'};
const BL_IDX={
  navReich:()=>[['Überblick',()=>openOverview('ueb')],['Provinzen',()=>openOverview('reg')],['Ziele',()=>openOverview('ziel')],['Bedrohungen',()=>openThreats()]].concat(nemF()?[['Erzfeind',()=>openNemesis()]]:[]),
  navDip:()=>AREAS.dip.t.map(([k,n])=>[n,()=>openDipHub(k)]),
  navHof:()=>[['Ämter','hof'],['Statthalter','gov'],['Stände','pol'],['Familie','fam'],['Feldherren','gen'],['Geheimes','ag'],['Glaube','kir']].map(([n,k])=>[n,()=>openHof(k)]).concat([['Rat',()=>openRat()]]),
  navLog:()=>AREAS.chron.t.map(([k,n])=>[n,()=>openChronicle(k)])
};
function blattSeite(){const f=NAV_CUR&&NAV_CUR.fn,A=AREA_CUR&&AREA_CUR.key;if(f==='openHof'||f==='openRat')return{hof:0,gov:1,pol:2,fam:3,gen:4,ag:5,kir:6,rat:7}[f==='openRat'?'rat':HOF_TAB];
  if(f==='openThreats')return 3;if(f==='openNemesis')return 4;if(f==='openOverview')return{ueb:0,reg:1,ziel:2}[A]??0;if(f==='openRegion')return 1;
  if(f==='openDipHub')return{reiche:0,vertr:1,karte:2}[A]??0;if(f==='openReichBook')return 1;if(f==='openAch')return 3;if(BLATT[f]==='navLog')return Math.max(0,AREAS.chron.t.findIndex(x=>x[0]===A));return-1;}
function blattSync(){blattSync0();try{if(S&&L2MQ.matches)renderTodo();}catch(e){}}
function blattSync0(){const m=$('#modal'),d=$('#dialog'),f=NAV_CUR&&NAV_CUR.fn,b=f&&BLATT[f],an=!!(b&&!m.hidden&&L2MQ.matches&&S&&!$('#top').hidden);
  m.classList.toggle('blatt',an);m.classList.toggle('breit',an&&f==='openResearch');
  RAIL.el.querySelectorAll('button').forEach(x=>x.classList.toggle('an',an&&x.id===b));
  if(!an){m.classList.remove('idx');return;}
  let L=null;if(b==='navEco'){const J=[...d.querySelectorAll('.ejmp [data-etab]')];if(J.length)L=J.map(x=>[x.querySelector('b').textContent,()=>openEconomy(x.dataset.etab),x.classList.contains('on')]);}
  else if(f!=='openDiplomacy'&&BL_IDX[b]){const c=blattSeite();L=BL_IDX[b]().map((x,i)=>[x[0],x[1],i===c]);}
  m.classList.toggle('idx',!!L);const alt=d.querySelector('.inhalt');if(alt)alt.remove();
  if(L){const nv=document.createElement('nav');nv.className='inhalt';nv.setAttribute('aria-label','Seiten');L.forEach(([n,go,on])=>{const q=document.createElement('button');q.type='button';q.textContent=n;if(on){q.className='an';q.setAttribute('aria-current','page');}q.onclick=()=>{AUDIO.sfx('click');NAV_TAB=true;try{go();}finally{NAV_TAB=false;}blattSync();};nv.appendChild(q);});d.insertBefore(nv,d.firstChild);
    const bk=d.querySelector('.dlgback'),top=NAVSTK[NAVSTK.length-1];if(bk&&top&&BLATT[top.fn]!==b)bk.remove();}}   // kein „Zurück“ in einen anderen Bereich: dafür ist die Leiste da
{const D=$('#dialog');let q=false;new MutationObserver(L=>{if(q||L.every(x=>[...x.addedNodes,...x.removedNodes].every(n=>n.classList&&n.classList.contains('inhalt'))))return;q=true;queueMicrotask(()=>{q=false;try{blattSync();}catch(e){console.warn('Blatt',e);}});}).observe(D,{childList:true});
  new MutationObserver(()=>{try{blattSync();}catch(e){}}).observe($('#modal'),{attributes:true,attributeFilter:['hidden']});}
// Tipper auf der Karte bei offenem Blatt: Blatt schließen, Auswahl zeigen
$('#gl').addEventListener('pointerup',()=>{const m=$('#modal');if(!m.classList.contains('blatt')||m.hidden)return;const a=UI.sel+'|'+UI.army+'|'+UI.mode;setTimeout(()=>{if(m.classList.contains('blatt')&&!m.hidden&&a!==UI.sel+'|'+UI.army+'|'+UI.mode)closeModal();},0);});
RAIL.el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.classList.contains('an')&&b.id!=='menuBtn'){e.stopPropagation();e.preventDefault();AUDIO.sfx('click');closeModal();}},true);   // nochmal tippen schließt
// Rat: die drei wichtigsten Entscheidungen als Karten; Rückgabe true, wenn die Karten die alte Chipleiste ersetzen
let RAT_ALLE=false;
const RAT_SUB={slots:'Was soll dort entstehen?',res:'Eine neue Technik beginnen, sonst verfällt die Forschung dieser Runde.',army:'Antippen führt zum Heer.',unrest:'Ordnung unter null: Aufstand droht.',hof:'Ämter bringen dauerhafte Boni.',gov:'Sie halten Ordnung und Treue.',kind:'Legt fest, was die Siedlung am besten kann.',pol:'Unzufriedene Stände kosten Ordnung.',contract:'Angebot annehmen oder ablehnen.',rep:'Was in der letzten Runde geschah.',inv:'Ein Heerzug zieht auf dein Reich zu.',coal:'Mehrere Reiche haben sich verbündet.',rise:'Ein Nachbar wächst schnell.'};
// Der Rat schlägt keine Einzelbauten vor, wo Rollen das regeln (Ausnahme: dringend)
function ratListe(){return todoItems().filter(x=>!(x.rat&&x.rat.act&&x.rat.act.k==='build'&&!x.warn&&(x.rat.urg||0)<3));}
function ratFuellen(){const k=$('#ratK');if(!k||!ratGross()||!S||$('#sheet').hidden||$('#sheet').classList.contains('collapsed'))return false;
  if(TODO_I.turn!==S.turn+':'+S.player){TODO_I={turn:S.turn+':'+S.player};RAT_ALLE=false;}
  const L=ratListe(),V=RAT_ALLE?L:L.slice(0,3);
  k.innerHTML=V.map((x,i)=>{if(x.rat){const p=x.rat,sp=ratSpeaker(S.player,p.o),O2=OFFICES[sp.o]||{ico:'👤'},gold=S.fac[S.player].gold,poor=p.cost&&gold<p.cost&&p.act.k!=='build';
      return`<div class="rk${x.warn?' warn':''}" data-rato="${sp.o}"><span class="ratp">${hofPic('berater',O2.ico)}</span><b>${esc(p.txt)}</b><small>${esc(p.why&&p.why[0]||offName(sp.o,S.player))}</small><div class="rkb"><button class="btn primary" data-rkok="${i}"${poor?' disabled':''}>${p.cost?(p.act.k==='build'&&gold<p.cost?'Vormerken':'Annehmen · '+p.cost):'Annehmen'}</button><button class="btn" data-rksp="${i}">Später</button></div></div>`;}
    return`<button class="rk${x.warn?' warn':''}" data-rk="${i}">${x.img?`<img class="uico" src="img/ui_${x.img}.webp" alt="">`:`<span class="rki">${x.ico}</span>`}<b>${x.n!=null&&x.n!==''&&x.n!==1?x.n+' ':''}${esc(x.t)}</b><small>${x.fo?esc(x.fo):RAT_SUB[x.k]||'Antippen führt hin.'}</small></button>`;}).join('')
    +(L.length>3?`<button class="rkm" data-rkm="1">${RAT_ALLE?'Nur die drei wichtigsten':`${L.length-3} weitere anzeigen`}</button>`:'')+(L.length?'':'<p class="rkr">Der Rat hat nichts Dringendes. Beende die Runde oder tippe auf einen Ort.</p>');
  k.querySelectorAll('[data-rk]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(busy)return;const x=V[+b.dataset.rk],i=TODO_I[x.k]||0;TODO_I[x.k]=i+1;AUDIO.sfx('click');closeModal();x.go(i);});
  const rat=(b,f)=>{b.onclick=e=>{e.stopPropagation();if(busy)return;const j=S.rat.L.indexOf(V[+(b.dataset.rkok||b.dataset.rksp)].rat);AUDIO.sfx('click');if(j>=0)f(j);renderTodo();};};
  k.querySelectorAll('[data-rkok]').forEach(b=>rat(b,j=>ratAccept(j)));k.querySelectorAll('[data-rksp]').forEach(b=>rat(b,j=>ratLater(j,false)));
  const m=k.querySelector('[data-rkm]');if(m)m.onclick=e=>{e.stopPropagation();RAT_ALLE=!RAT_ALLE;ratFuellen();};
  $('#resBtn').classList.toggle('offen',!S.fac[S.player].res);return true;}
// Bild der Stadt: Blick schräg über die eigene Kartenlandschaft (kein Archivbild), je Provinz, Epoche, Größe, Jahreszeit und Wetter einmal gerendert
const SFOTO=new Map(),SF_K=GFX.q==='leicht'?1:Math.min(2,Math.max(1,window.devicePixelRatio||1)),SF_W=Math.round(744*SF_K),SF_H=Math.round(330*SF_K);let SF_RT=null,SF_CAM=null;
function stadtFoto(pi){const c=CITY[pi];if(!c||!c.dio||!isKnown(pi))return null;const key=pi+'|'+c.ksig+'|'+season()+'|'+wetterVon(pi);if(SFOTO.has(key))return SFOTO.get(key);
  if(!SF_RT){SF_RT=new THREE.WebGLRenderTarget(SF_W,SF_H,{stencilBuffer:true});/* ohne Stempelpuffer stapeln sich die flachen Schatten bis schwarz */SF_CAM=new THREE.PerspectiveCamera(30,SF_W/SF_H,.02,60);}
  const g=c.g.position,m=c.dio.position,x=g.x+m.x,z=g.z+m.z,W=c.dio.scale.x,y=Math.max(0,heightAt(x,z)),weg=[];
  const aus=o=>{if(o&&o.visible){o.visible=false;weg.push(o);}};for(const t of TOK.values())aus(t.g);for(const t of FLT.values())aus(t.g);aus(FAHNE.G);for(const o of scene.children)if(o.name==='heerfig')aus(o);aus(c.flag);aus(c.pole);if(c.gnd)c.gnd.visible=true;
  SF_CAM.position.set(x+W*.25,y+W*.78,z+W*1.75);SF_CAM.lookAt(x,y+W*.02,z);SF_CAM.updateMatrixWorld();
  const fog=[scene.fog.near,scene.fog.far,TU.fogNear.value,TU.fogFar.value],pr=needRender;let cv=null;
  try{scene.fog.near=TU.fogNear.value=4;scene.fog.far=TU.fogFar.value=14;renderer.setRenderTarget(SF_RT);renderer.clear();renderer.render(scene,SF_CAM);const b=new Uint8Array(SF_W*SF_H*4);renderer.readRenderTargetPixels(SF_RT,0,0,SF_W,SF_H,b);
    cv=document.createElement('canvas');cv.width=SF_W;cv.height=SF_H;const im=new ImageData(SF_W,SF_H);for(let q=0;q<SF_H;q++){im.data.set(b.subarray((SF_H-1-q)*SF_W*4,(SF_H-q)*SF_W*4),q*SF_W*4);}for(let i=3;i<im.data.length;i+=4)im.data[i]=255;cv.getContext('2d').putImageData(im,0,0);}
  catch(e){console.warn('Stadtbild',e);cv=null;}
  finally{renderer.setRenderTarget(null);[scene.fog.near,scene.fog.far,TU.fogNear.value,TU.fogFar.value]=fog;weg.forEach(o=>o.visible=true);needRender=Math.max(pr,2);}
  if(SFOTO.size>(SF_K>1?9:24))SFOTO.delete(SFOTO.keys().next().value);SFOTO.set(key,cv);return cv;}
let SF_N=0;
function fotoSetzen(h,pi){const n=++SF_N;let v=0;const los=()=>{if(n!==SF_N||!h.isConnected||UI.sel!==pi)return;if(camTween&&v++<40){setTimeout(los,60);return;}try{const c=stadtFoto(pi);if(c){h.querySelector('.sfb').replaceChildren(c);h.classList.add('da');}else if(v++<12)setTimeout(los,300);}catch(e){console.warn('Stadtbild',e);}};los();}
// Provinz- und Heerfenster ordnen: oben Bild, Zahlen, Entscheidungen; Hintergrundwissen auf Antippen
const SH_AUF=new Set();
function mehr(id,titel,L){L=L.filter(Boolean);if(!L.length)return null;const d=document.createElement('details');d.className='mehr shm';d.open=SH_AUF.has(id);d.innerHTML=`<summary>${titel}</summary>`;L.forEach(x=>d.appendChild(x));d.addEventListener('toggle',e=>{if(e.target===d)d.open?SH_AUF.add(id):SH_AUF.delete(id);});return d;}
function sheetOrdnen(){const B=$('#shBody'),m=UI.mode;if(!L2MQ.matches||!B||!S)return;const K=[...B.children];
  if(m==='prov'&&UI.sel!=null){const pi=UI.sel,P=S.prov[pi],own=P.owner===S.player,q=x=>K.filter(k=>k.matches(x)),has=(k,a)=>k.querySelector(`[data-act="${a}"]`)||k.dataset.act===a;
    const t=q('.ptitle')[0],note=q('p.note'),land=[],verw=[],oben=[];const h=document.createElement('div');h.className='sfoto';
    h.innerHTML=`<div class="sfb"></div><div class="sft"></div>`;h.querySelector('.sft').appendChild(t.querySelector('.crest'));{const p2=document.createElement('span');p2.textContent=[isCapProv(pi)?'Hauptstadt':(!own&&P.owner!=='frei'&&rolleGeschaetzt(pi)?rolleName(rolleGeschaetzt(pi)):LVLN[lvlOf(pi)]),PROV_DEF[pi].city].join(' · ');h.querySelector('.sft').appendChild(p2);}
    t.remove();q('.pbchips').forEach(x=>x.remove());q('.sysimg').forEach(x=>x.remove());
    const akt=q('.row').find(k=>has(k,'recruit')),cv=q('[data-act="cityview"]')[0];
    if(akt)akt.classList.add('akt');if(cv){cv.className='sfgo';cv.innerHTML='Ansehen ›';cv.setAttribute('aria-label','Stadt ansehen');h.appendChild(cv);}
    let vor=null;for(const k of K){if(!k.isConnected&&k!==akt)continue;if(k===akt||k===cv)continue;
      if(k.matches('.siegebox,.choose,.dipline,.crisisline,.bgbox,.lumk')||k.matches('.stats')){oben.push(k);vor=k;continue;}
      if(k.matches('.tierbox,.kindbox,.regline,.faith,.feat')){land.push(k);vor=null;continue;}
      if(k.matches('[data-act="regview"],details.brk')){verw.push(k);vor=null;continue;}
      if(k.matches('.row')){const wichtig=!own||k.querySelector('.btn.primary');(wichtig?oben:verw).push(k);vor=wichtig?k:null;if(!wichtig)k._v=1;continue;}
      if(k.matches('h3')){vor=k;const n=k.nextElementSibling;if(n&&n.matches('.list')&&n.querySelector('.arow')){oben.push(k);}else k.remove();continue;}
      if(k.matches('.list')){if(k.querySelector('.arow'))oben.push(k);else k.remove();continue;}
      if(k.matches('p.note')){const tx=k.textContent;if(/^Grenzt an/.test(tx)){land.push(k);continue;}const pr=k.previousElementSibling;if(vor&&vor.matches('.row')&&pr===vor){oben.push(k);vor=null;}else if(/danger/.test(k.getAttribute('style')||''))oben.push(k);else if(pr&&pr._v)verw.push(k);else land.push(k);continue;}
      if(k.matches('.sheet-slots')){continue;}
      land.push(k);}
    if(isKnown(pi)&&(!own||(S.fac[S.player].gp||{}).pi===pi)){const A=gaAn(S.player),hier=A&&A.pi===pi;const g=document.createElement('button');g.className='geh'+(hier?' an':'');g.dataset.gwahl='';g.innerHTML=hier?`<b>${esc(gaName(A.k))}</b><span class="rob"><i style="width:${Math.round(A.i/A.T*100)}%"></i></span>`:'<b>Geheimauftrag</b><span>›</span>';g.onclick=()=>{if(busy)return;AUDIO.sfx('click');gehWahl(pi);};oben.push(g);}
    const st=oben.findIndex(k=>k.matches('.stats')),stats=oben.splice(st,1)[0];
    let ro=null;if(own){const w=document.createElement('div');w.innerHTML=rolleKarte(pi);ro=w.firstElementChild;if(akt&&ro){const bm=has(akt,'buildmenu');if(bm&&vtAn(pi)&&!P.vb)bm.remove();else if(bm&&vtAn(pi))bm.remove();else if(bm){const z=document.createElement('div');z.className='row';bm.textContent='Einzelne Gebäude bauen';z.appendChild(bm);verw.unshift(z);}}}
    const kb=land.findIndex(k=>k.matches('.kindbox'));if(own&&kb>=0)land.splice(kb,1)[0].remove();for(let q=oben.length-1;q>=0;q--)if(own&&oben[q].matches('.choose')){oben[q].remove();oben.splice(q,1);}
    B.prepend(h,stats,...(ro?[ro]:[]),...(akt?[akt]:[]),...oben);try{const fh=feldHtml(pi);if(fh){const x=document.createElement('div');x.innerHTML=fh;land.push(x.firstChild);}}catch(e){}const a=mehr('land','Land und Leute',land),b=mehr('verw','Verwaltung',verw);if(a)B.appendChild(a);if(b)B.appendChild(b);fotoSetzen(h,pi);}
  else if((m==='army'||m==='move')&&UI.army!=null){const a=getArmy(UI.army);if(a&&a.f===S.player&&!S.mp)heerOrdnen(a,B,K);else{const N=K.filter(k=>k.matches('p.note')&&!/danger/.test(k.getAttribute('style')||''));const t=K.find(k=>k.matches('.ptitle'));if(t){const h=t.querySelector('h2');if(h)h.remove();}const d=mehr('heer','Regeln und Nachschub',N);if(d)B.appendChild(d);}}}
/* Heerfenster (22.12.): Feldherr als Bild, Truppen als Reihe von Bildern, Befehle als Kacheln mit Wirkung; Seltenes unter „Weitere Befehle“ */
const HEERU={id:null,i:-1},HICO={sammeln:'M6 21V3h11l-3 4 3 4H6M2 17h6M5 14l3 3-3 3M22 17h-6M19 14l-3 3 3 3',gewalt:'M5 5l7 7-7 7M12 5l7 7-7 7',fest:'M4 20V9l2.5-3L9 9v11M9 20V9l2.500-3L14 9v11M14 20V9l2.500-3L19 9v11M2 14h20',hinter:'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5',pluendern:'M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-5 1 2 2 2 2 2s1-3 1-7zM12 18v3',raub:'M4 20L18 6M14 4l6 0 0 6M4 14l6 6M7 11l6 6',split:'M12 21V12M12 12L5 5M12 12l7-7M5 10V5h5M19 10V5h-5'};
const HWIRK={sammeln:'Füllt rasch auf, Abwehr −25 %',gewalt:'+50 % Weg, einige bleiben zurück',fest:'Abwehr +25 %, füllt auf',hinter:'Abwehr +30 %, überfällt Feinde',pluendern:'Gold vom Nachbarn',raub:'Zieht plündernd durchs Feindesland',split:'Neues Heer aufstellen'};
function heerOrdnen(a,B,K){const q=x=>K.filter(k=>k.matches(x)),weg=x=>x&&x.remove(),G=genOf(a),mx=maxMP(a),men=armyMen(a),move=UI.mode==='move';
  const kopf=document.createElement('div');kopf.className='hkopf';const im=q('.gencard')[0];kopf.innerHTML=`${genPortrait(a,'hport')}<div class="hkt"><b>${esc(G.n)}</b><em>${G.tr.map(t=>GEN_TRAITS[t]?`${GEN_TRAITS[t].n}`:'').filter(Boolean).join(', ')||'Noch ohne Ruf'}</em><small>${G.tr.map(t=>GEN_TRAITS[t]?GEN_TRAITS[t].d||'':'').filter(Boolean).slice(0,2).join(' · ')}</small><span class="hst">${Array.from({length:6},(_,k)=>`<i class="${k<G.lvl?'an':''}"></i>`).join('')}</span></div>`;
  const z=document.createElement('div');z.className='hzahl';z.innerHTML=`<span><b>${zahl(men)}</b>Mann</span><span><b>${Math.round(armyPower(a))}</b>Stärke</span><button data-act="prov"><b>${esc(PROV_DEF[a.p].name)}</b>Standort</button>`;
  weg(q('.ptitle')[0]);weg(im);const cmd=q('.cmdtop')[0],unten=[],oben=[];
  if(cmd){const ml=cmd.querySelector('.mpline');if(ml){const pct=Math.round(a.mp/mx*100);ml.innerHTML=`<span>${a.mp<=0?'Hat heute genug marschiert':a.mp>=mx?'Ausgeruht':'Noch Kraft für den Marsch'}</span><span class="pbar"><i style="width:${pct}%"></i></span>`;}cmd.querySelectorAll('[data-act="prov"],[data-act="cancelMove"]').forEach(x=>x.remove());cmd.querySelectorAll('.row').forEach(x=>{if(!x.children.length)x.remove();});}
  // Truppen
  const U=K.find(k=>k.querySelector&&k.querySelector('details.ucard')),gr=document.createElement('div');gr.className='hun';if(HEERU.id!==a.id){HEERU.id=a.id;HEERU.i=-1;}
  if(U){const D=[...U.querySelectorAll('details.ucard')];D.forEach((d,i)=>{const u=a.units[i];if(!u)return;const st=uStat(a.f,u),pic=d.querySelector('img.uimg'),auf=!!d.querySelector('.uc-up,.upa,[class*="up"]:not(.uc-up)')&&d.querySelectorAll('.uc-b .btn:not(.off)').length>0,rk=rankOf(u),t=document.createElement('button');t.className='hu'+(HEERU.i===i?' an':'');t.dataset.hu=i;if(u.reg)t.classList.add('regi');t.setAttribute('aria-label',`${st.rn||st.name}, ${u.men} Mann`);t.innerHTML=`<span class="hub" ${pic?`style="background-image:url('${pic.src}')"`:''}></span>${auf?'<i class="hua">▲</i>':''}${rk?`<i class="hur">${'★'.repeat(Math.min(4,rk))}</i>`:''}<span class="hum"><i style="width:${Math.round(100*clamp(u.men/Math.max(1,st.men||u.men),0,1))}%"></i></span><small>${u.men}</small>`;gr.appendChild(t);d.hidden=HEERU.i!==i;d.open=HEERU.i===i;});}
  // Befehle
  const be=document.createElement('div');be.className='hbe';const kach=(act,k,on,c)=>{const ds=act==='stance'?`data-act="stance" data-s="${k}"`:`data-act="${act}"`;return`<button class="hb${on?' an':''}" ${ds}${c.ok||on?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HICO[k]}"/></svg><b>${k==='raub'?'Raubzug':k==='split'?'Teilen':STANCES[k].n}</b><small>${on?'aktiv':c.ok?HWIRK[k]:esc(c.why||'')}</small></button>`;};
  if(a.st!=='belagern'&&!a.boat){be.innerHTML=['gewalt','fest',...(SAMMEL_AN?['sammeln']:[]),'hinter','pluendern'].map(k=>kach('stance',k,a.st===k,canStance(a,k))).join('')+kach('raub','raub',!!a.rz,canRaub(a))+kach('split','split',false,a.units.length>1?{ok:true}:{ok:false,why:'Nur eine Einheit'});}
  weg(q('.stances')[0]);const seg=q('.seg').find(k=>k.querySelector('[data-act="plan"]'));q('.list').forEach(k=>{if(k.querySelector('[data-act="raub"]'))k.remove();});
  const nach=S.armies.filter(x=>x.f===a.f&&x.p===a.p&&x.id!==a.id&&!x.boat&&!a.boat);
  for(const k of K){if(!k.isConnected||k===cmd||k===U||k===seg)continue;const tx=k.textContent;
    if(k.matches('.siegebox')||k.querySelector('.btn.primary')||/danger/.test(k.getAttribute('style')||'')){oben.push(k);continue;}
    if(k.matches('p.note')&&(/^Schlachtplan:|^Bringt Gold|^Haltung wählen|^Tipp:/.test(tx)||a.st&&STANCES[a.st]&&tx===STANCES[a.st].d)){k.remove();continue;}
    if(k.matches('.row')&&k.querySelector('[data-act="split"],[data-act="mergeWith"],[data-act="xfer"]')){k.remove();continue;}
    if(k.matches('.row')&&!k.children.length){k.remove();continue;}
    unten.push(k);}
  const zus=document.createElement('div');zus.className='hzus';zus.innerHTML=nach.map(x=>a.units.length+x.units.length<=armyMax(a.f)?`<button class="btn" data-act="mergeWith" data-id="${x.id}">Mit ${esc(x.name)} vereinen</button>`:`<button class="btn" data-act="xfer" data-id="${x.id}">Tauschen mit ${esc(x.name)}</button>`).join('');
  let pl=null;if(seg){const cur=a.plan||'frontal';pl=mehr('plan',`Plan: ${PLANS[cur].n}`,[seg,Object.assign(document.createElement('p'),{className:'note',textContent:`${PLANS[cur].d} Gilt, wenn du die Schlacht berechnen lässt.`})]);}
  B.prepend(kopf,z,...(cmd?[cmd]:[]),...oben,gr,...(U?[U]:[]),be,...(zus.children.length?[zus]:[]),...(pl?[pl]:[]));const w=mehr('heer','Weitere Befehle',unten);if(w)B.appendChild(w);}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-hu]');if(!t)return;const i=+t.dataset.hu;HEERU.i=HEERU.i===i?-1:i;AUDIO.sfx('click');const U=[...document.querySelectorAll('#shBody details.ucard')];U.forEach((d,k)=>{d.hidden=HEERU.i!==k;d.open=HEERU.i===k;});document.querySelectorAll('#shBody .hu').forEach((b,k)=>b.classList.toggle('an',HEERU.i===k));});
{const _rs=renderSheet;renderSheet=function(){const r=_rs.apply(this,arguments);try{sheetOrdnen();}catch(e){console.warn('Blatt ordnen',e);}try{if($('#ratK'))renderTodo();}catch(e){console.warn('Rat',e);}return r;};}
