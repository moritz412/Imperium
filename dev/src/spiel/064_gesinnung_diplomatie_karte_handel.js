/* ===================== GESINNUNG, DIPLOMATIE-KARTE, HANDEL, SPRUNGMARKEN ===================== */
function attOf(f){const r=relation(f,S.player);return r>=50?{k:'vpos',n:'Sehr freundlich',c:'#3f9a4f'}:r>=15?{k:'pos',n:'Freundlich',c:'#8dbb5c'}:r>-15?{k:'neu',n:'Neutral',c:'#c9b48a'}:r>-50?{k:'neg',n:'Ablehnend',c:'#d98a3f'}:{k:'vneg',n:'Feindselig',c:'#c2412f'};}
function attTag(f){const a=attOf(f);return`<span class="att" style="--ac:${a.c}">${a.n} ${fmtNum(relation(f,S.player))}</span>`;}
function dipCol(o){const me=S.player;if(o===me)return'#e4b86c';if(!o||o==='frei')return'#8f8676';if(atWar(me,o))return'#a52a1c';const d=dip(me,o);if(d.vas===o)return'#6fa3d6';if(d.st==='ally')return'#3f6fd6';return attOf(o).c;}
const DIPLEG=[['#e4b86c','Du'],['#3f6fd6','Bündnis'],['#3f9a4f','Sehr freundlich'],['#8dbb5c','Freundlich'],['#c9b48a','Neutral'],['#d98a3f','Ablehnend'],['#c2412f','Feindselig'],['#a52a1c','Krieg'],['#8f8676','Frei']];
function dipMapHtml(){return`<div class="dipmapw"><canvas class="dipmap" width="640" height="360"></canvas><div class="dmleg">${DIPLEG.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}<span class="muted">⚖ = Handel · antippen öffnet die Diplomatie</span></div></div>`;}
// Kartenausschnitt: rahmt die Fokusprovinzen (Weltkoordinaten) im Seitenverhältnis W/H, Mindestgröße nach typischem Nachbarabstand
function terrFrame(foc,W,H){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,ds=0,dn=0;for(const i of foc){x0=Math.min(x0,CAP[i].x);x1=Math.max(x1,CAP[i].x);z0=Math.min(z0,CAP[i].z);z1=Math.max(z1,CAP[i].z);for(const n of ADJ[i]||[]){if(PCENTER[n].th!==PCENTER[i].th)continue;const d=Math.hypot(CAP[n].x-CAP[i].x,CAP[n].z-CAP[i].z);if(d<30){ds+=d;dn++;}}}
  const nd=dn?ds/dn:2,asp=W/H;let w=x1-x0,h=z1-z0;const pad=Math.max(nd*0.9,Math.max(w,h)*0.12);x0-=pad;x1+=pad;z0-=pad;z1+=pad;w=x1-x0;h=z1-z0;
  const mw=nd*5.5;if(w<mw){x0-=(mw-w)/2;w=mw;}if(h<mw/asp){z0-=(mw/asp-h)/2;h=mw/asp;}
  if(w/h>asp){const nh=w/asp;z0-=(nh-h)/2;h=nh;}else{const nw=h*asp;x0-=(nw-w)/2;w=nw;}return{x0,z0,w,h};}
// Besitzraster in ein Canvas zeichnen: vis(id) entscheidet Sichtbarkeit, col(owner) die Farbe, hi = hervorgehobenes Reich
function terrRaster(cv,F,vis,col,hi,dimOther,ownF){const W=cv.width,H=cv.height,{x0,z0,w,h}=F;
  const sw=Math.round(W/2),sh=Math.round(H/2),own=new Int32Array(sw*sh),idx=new Map(),cols=[];
  const oid=o=>{if(!idx.has(o)){idx.set(o,cols.length);cols.push(o);}return idx.get(o);};
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const wx=x0+(x+0.5)/sw*w,wz=z0+(y+0.5)/sh*h,id=pidAt(wx,wz);let v=-1;
    if(id<NOPB){v=(ownF||isAct(id))&&vis(id)?oid(ownF?ownF(id):S.prov[id].owner):-2;}else if(id<SEA)v=-2;own[y*sw+x]=v;}
  const off=document.createElement('canvas');off.width=sw;off.height=sh;const g=off.getContext('2d'),img=g.createImageData(sw,sh),D=img.data;
  const rgb=cols.map(o=>{const c=new THREE.Color(col(o));return[c.r*255,c.g*255,c.b*255];});
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const k=y*sw+x,v=own[k];let r,gg,b;
    if(v===-1){r=26;gg=50;b=62;}else if(v===-2){r=88;gg=80;b=68;}else{[r,gg,b]=rgb[v];if(dimOther&&dimOther(cols[v])){r=r*0.72+20;gg=gg*0.72+20;b=b*0.72+20;}}
    const vr=x+1<sw?own[k+1]:v,vd=y+1<sh?own[k+sw]:v;if((vr!==v||vd!==v)&&v>=0){const strong=(vr>=0&&vr!==v)||(vd>=0&&vd!==v);const sel2=hi!=null&&(cols[v]===hi||cols[vr]===hi||cols[vd]===hi);
      if(sel2){r=255;gg=244;b=214;}else if(strong){r*=0.35;gg*=0.35;b*=0.35;}else{r*=0.6;gg*=0.6;b*=0.6;}}
    const q=k*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255;}
  g.putImageData(img,0,0);const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,W,H);return ctx;}
function drawDipMap(sel){const cv=document.querySelector('#dialog canvas.dipmap');if(!cv||!S)return;const me=S.player;
  // Fokus: Gebiet des Gegenübers (plus die eigenen Grenzprovinzen bei gemeinsamer Grenze); ohne Auswahl der aktuelle Schauplatz
  let foc=[];const selP=sel!=null?provsOf(sel):[];
  if(selP.length){const sp=new Set(selP),bd=new Set();for(const pi of provsOf(me))for(const n of ADJ[pi])if(sp.has(n)){bd.add(pi);bd.add(n);}foc=selP.concat([...bd].filter(i=>!sp.has(i)));}
  else{const th=CAM.th;foc=PROV_DEF.map((d,i)=>i).filter(i=>PCENTER[i].th===th&&isAct(i)&&isKnown(i));}
  if(!foc.length)return;const F=terrFrame(foc,cv.width,cv.height),{x0,z0,w,h}=F,W=cv.width,H=cv.height;
  const vis=id=>isKnown(id)||(sel!=null&&S.prov[id].owner===sel);
  const ctx=terrRaster(cv,F,vis,dipCol,sel,o=>sel!=null&&o!==sel&&o!==me);
  const ps=PROV_DEF.map((d,i)=>i).filter(i=>isAct(i)&&vis(i)&&CAP[i].x>x0&&CAP[i].x<x0+w&&CAP[i].z>z0&&CAP[i].z<z0+h);

  // Namen
  const by={};for(const i of ps){const o=S.prov[i].owner;if(o==='frei')continue;(by[o]=by[o]||[]).push(i);}
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const o in by){const L=by[o];let x=0,z=0;for(const i of L){x+=CAP[i].x;z+=CAP[i].z;}x/=L.length;z/=L.length;const px=(x-x0)/w*W,py=(z-z0)/h*H;
    const big=o===sel||o===S.player,fs=big?15:L.length>=4?12:10.5;ctx.font=`${big?700:600} ${fs}px system-ui,sans-serif`;
    const t=(FACTIONS[o]?FACTIONS[o].name:o)+(o!==S.player&&dip(S.player,o).trade?' ⚖':'')+(o===nemF()?' ⚔':'');
    ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(t,px,py);ctx.fillStyle=o===sel?'#fff4d6':'#f1e6cc';ctx.fillText(t,px,py);}
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),wx=x0+(e.clientX-r.left)/r.width*w,wz=z0+(e.clientY-r.top)/r.height*h,id=pidAt(wx,wz);if(id>=NOPB||!vis(id))return;const o=S.prov[id].owner;if(o&&o!=='frei'&&o!==S.player){AUDIO.sfx('click');openDiplomacy(o);}};}
// Handel: begrenzte Plätze und nachvollziehbares Interesse
function marketSum(f){let m=0;for(const pi of provsOf(f))m+=S.prov[pi].b.market||0;return m;}
function tradeSlots(f){return 1+Math.floor(ep()/2)+(hasTech(f,'trade')?1:0)+Math.min(3,Math.floor(marketSum(f)/4))+Math.min(2,kontorLv(f));}
function tradeCount(f){return rivals(f).filter(x=>dip(f,x).trade).length;}
function tradeEval(ai,p){const parts=[],rel=relation(ai,p),nf=nemF();
  if(dip(ai,p).st==='war')return{ok:false,why:'Ihr seid im Krieg.',parts,sc:-9};
  if(nf&&((ai===nf&&p===S.player)||(p===nf&&ai===S.player)))return{ok:false,why:'Mit dem Erzfeind gibt es keinen Handel.',parts,sc:-9};
  if(tradeCount(ai)>=tradeSlots(ai))return{ok:false,why:`${FACTIONS[ai].name} hat keine freien Handelsplätze (${tradeCount(ai)} von ${tradeSlots(ai)}).`,parts,sc:-9};
  if(tradeCount(p)>=tradeSlots(p))return{ok:false,why:`${p===S.player?'Du hast':FACTIONS[p].name+' hat'} keine freien Handelsplätze (${tradeCount(p)} von ${tradeSlots(p)}). Märkte, Kontore und Forschung bringen mehr.`,parts,sc:-9};
  parts.push(['Beziehung',Math.round(clamp(rel/10,-4,4)*10)/10]);
  parts.push(sharesBorder(ai,p)?['Gemeinsame Grenze',1]:nearRealm(ai,p)?['Nachbarschaft',0.5]:['Weite Wege',-1]);
  {const m=marketSum(p);if(m>=3)parts.push([p===S.player?'Deine Märkte':'Märkte',Math.round(Math.min(1.5,m/6)*10)/10]);}
  if(dominant()===p)parts.push(['Fürchtet die Übermacht',-1.5]);else if(mistrust(p))parts.push(['Misstrauen gegen die Übermacht',-1]);
  if(!tradeCount(ai))parts.push(['Sucht Handelspartner',0.5]);{const w=wesSum(ai,'ha');if(w)parts.push([w>0?'Händlerisches Volk':'Misstrauischer Hof',w]);}
  const sc=Math.round(parts.reduce((s,x)=>s+x[1],0)*10)/10;
  return sc>=2?{ok:true,parts,sc,m:sc-2}:{ok:false,parts,sc,m:sc-2,why:`${FACTIONS[ai].name} hat zu wenig Interesse.`};}
function tradeInfoHtml(f){const p=S.player,te=tradeEval(f,p),d=dip(p,f);
  const partners=x=>rivals(x).filter(y=>dip(x,y).trade).map(y=>esc(FACTIONS[y].name));
  let h=`<div class="tradebox"><b>Handel</b><small>Deine Handelsplätze: ${tradeCount(p)} von ${tradeSlots(p)} · bei ${esc(FACTIONS[f].name)}: ${tradeCount(f)} von ${tradeSlots(f)}</small>`;
  if(!d.trade){h+=te.parts.length?`<div class="tparts">${te.parts.map(([l,v])=>`<span class="${v>=0?'pos':'neg'}">${l} ${v>0?'+':''}${String(v).replace('.',',')}</span>`).join('')}<span class="sum ${te.ok?'pos':'neg'}">= ${String(te.sc).replace('.',',')} (nötig 2)</span></div>`:'';
    h+=`<small class="${te.ok?'okc':'badc'}">${te.ok?`${esc(FACTIONS[f].name)} würde einem Handelsabkommen zustimmen.`:esc(te.why)}</small>`;}
  else{const R=routeInfo(p,f),c=routeCost(R.lv);h+=`<small class="okc">Ihr handelt miteinander.</small><small>${R.sea?'⚓ Seeweg':'🛤 Landweg'} · ${R.L} Etappen · ${esc(R.veh)} · Stufe ${roman(R.lv)} · trägt ${fmtNum(R.cap)} Waren je Runde, zuletzt ${fmtNum(R.used)} genutzt</small>${R.lv<3?`<button class="btn block" data-dip="route"${S.fac[p].gold<c?' disabled':''}>Route ausbauen · ${c} Gold · mehr Kapazität, +3 Gold je Runde</button>`:''}`;}
  const pf=partners(f);h+=`<small class="muted">Handelspartner von ${esc(FACTIONS[f].name)}: ${pf.length?pf.join(', '):'keine'}</small></div>`;
  return h;}
// Sprungmarken in Nachrichten
let LOCIDX=null;
function locIndex(){if(LOCIDX)return LOCIDX;const L=[];PROV_DEF.forEach((d,i)=>{L.push([d.name,i]);if(d.city&&d.city!==d.name)L.push([d.city,i]);});L.sort((a,b)=>b[0].length-a[0].length);return LOCIDX=L;}
function logLoc(t){if(!t)return null;for(const[n,i]of locIndex())if(n.length>=4&&t.includes(n)&&isAct(i)&&isKnown(i))return i;
  for(const R of REGION_LIST)if(t.includes(R.name)){const i=R.provs.find(j=>isAct(j)&&isKnown(j));if(i!=null)return i;}
  for(const[n,i]of ortAlt())if(n.length>=4&&t.includes(n)&&isAct(i)&&isKnown(i))return i;
  if(typeof KLIST!=='undefined')for(const K of KLIST){const n=kName(K);if(n&&n.length>=4&&t.includes(n)){const i=K.r.flatMap(r=>REG[r].provs).find(j=>isAct(j)&&isKnown(j));if(i!=null)return i;}}
  for(const f of PLAYABLE){if(!S.fac[f]||!alive(f))continue;const nm=FACTIONS[f].name;if(nm&&nm.length>=4&&t.includes(nm)){const c=capitalOf(f);if(c!=null&&isKnown(c))return c;}}return null;}
function logLi(e,strong){const loc=logLoc(e.t);return`<li class="${strong?e.k:''}"><span>${fmtYear(e.y)}</span>${strong?`<b>${esc(e.t)}</b>`:esc(e.t)}${loc!=null?`<button class="jump" data-jump="${loc}" aria-label="Auf der Karte zeigen" title="${esc(PROV_DEF[loc].name)} zeigen">📍</button>`:''}</li>`;}
function wireJumps(reopen){document.querySelectorAll('#dialog [data-jump]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const pi=+b.dataset.jump;closeModal();focusProv(pi,7);UI.sel=pi;UI.army=null;UI.mode='prov';refresh();AUDIO.sfx('click');if(reopen)showResume(reopen);});}
function showResume(fn){const b=$('#resumeBtn');if(!b)return;b.hidden=false;b.onclick=()=>{b.hidden=true;AUDIO.sfx('click');fn();};}
function ownDiff(f){const now=S.prov.map(P=>P.owner),o=S.own0;S.own0=now;if(!o||o.length!==now.length)return null;const g=[],l=[];now.forEach((w,i)=>{if(w===o[i])return;if(w===f)g.push(i);else if(o[i]===f)l.push([i,w]);});return g.length||l.length?{g,l}:null;}
function glHtml(gl){if(!gl)return'';const by={};for(const[i,w]of gl.l)(by[w]=by[w]||[]).push(i);
  return`<div class="glbox">${gl.g.length?`<div class="gl good"><b>Gewonnen · ${gl.g.length}</b><span>${gl.g.map(i=>`<a data-jump="${i}">${esc(PROV_DEF[i].name)}</a>`).join(', ')}</span></div>`:''}${gl.l.length?`<div class="gl bad"><b>Verloren · ${gl.l.length}</b><span>${Object.keys(by).map(w=>by[w].map(i=>`<a data-jump="${i}">${esc(PROV_DEF[i].name)}</a>`).join(', ')+` <small>an ${esc(w==='frei'?'freie Völker':FACTIONS[w].name)}</small>`).join(' · ')}</span></div>`:''}</div>`;}
/* Goldene Wörter (28.12.): Fachbegriffe in Texten sind golden unterstrichen, antippen erklärt sie in zwei Sätzen. Je Seite nur das erste Vorkommen, nie in Knöpfen */
const GWORT={'Ordnung':'Wie ruhig ein Ort ist. Unter null murrt er, und bei langer Unruhe droht ein Aufstand. Tempel, Truppen und niedrige Steuern heben sie.','Überdehnung':'Wer in kurzer Zeit viele Orte erobert, bringt alle Provinzen in Unruhe. Sie legt sich nach einigen Runden.','Kriegsmüdigkeit':'Wächst mit jeder Kriegsrunde und jeder Niederlage. Ist sie hoch, sinken Ordnung und Steuern. Frieden lässt sie abklingen.','Provinzhauptstadt':'Ein Ort je Provinz. Nur hier wirken Viertel der Stufe III, und ihr Markt verteilt den Anteil der Nebenorte.','Nebenort':'Kleinerer Ort einer Provinz. Seine Viertel wirken höchstens mit Stufe II, einen Teil seines Handels zieht die Provinzhauptstadt an sich.','Nebenorten':'Kleinere Orte einer Provinz. Einen Teil ihres Handels zieht der Markt der Provinzhauptstadt an sich.','Umwidmen':'Das Viertel bekommt eine andere Aufgabe, die Stufe bleibt. Während des Umbaus wirkt es nicht.','Umland':'Das Land rund um deine Städte. Du bestimmst, ob es Korn, Handel, Handwerk oder Schutz bringt.','Garnison':'Männer, die immer in der Stadt bleiben. Sie verteidigen die Mauer, ziehen aber nicht mit dem Heer.','Kriegsgrund':'Ein anerkannter Anlass für einen Krieg. Ohne ihn leidet dein Ruf, und andere Reiche misstrauen dir.','Ruf':'Wie sehr andere Herrscher deinem Wort trauen. Wortbruch und Kriege ohne Grund senken ihn, erfüllte Verträge heben ihn langsam.','Beziehung':'Was ein Reich von dir hält. Verträge, Geschenke und gemeinsame Feinde heben sie, Drohungen und Wortbruch senken sie.','Schonfrist':'In den ersten Runden einer neuen Epoche ist das Modernisieren billiger.','Moral':'Der Wille einer Truppe zu kämpfen. Fällt sie zu tief, flieht die Einheit.','Statthalter':'Verwaltet eine Provinz in deinem Namen. Er hebt die Ordnung und kostet Gehalt.','Seitenlinie':'Geschwister und Verwandte des Herrschers. Sie erben, wenn kein Kind da ist.','Thronfolgekrise':'Stirbt der Herrscher ohne Erben, streiten mehrere um den Thron, und das Reich gerät in Unruhe.','Entsatz':'Ein Heer, das einer belagerten Stadt zu Hilfe kommt.','Bresche':'Ein Loch in der Mauer. Auch Reiter kommen hindurch.'};
const GW_RE=new RegExp('(?<![A-Za-zÄÖÜäöüß-])('+Object.keys(GWORT).sort((a,b)=>b.length-a.length).join('|')+')(?![A-Za-zÄÖÜäöüß-])');
function goldWorte(el){if(!el)return;const da=new Set(),W=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.data.length<4||n.parentElement.closest('button,a,h1,h2,h3,input,select,textarea,.gwo,.crest,svg,canvas,footer')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),L=[];let n,z=0;while((n=W.nextNode())&&z++<600)L.push(n);
  let k=0;for(const t of L){if(k>=5)break;let ab=0,m=null;for(;;){m=GW_RE.exec(t.data.slice(ab));if(!m||!da.has(m[1]))break;ab+=m.index+m[1].length;}if(!m)continue;da.add(m[1]);const q=t.splitText(ab+m.index);L.splice(L.indexOf(t)+1,0,q.splitText(m[1].length));const u=document.createElement('span');u.className='gwo';u.dataset.gw=m[1];u.setAttribute('role','button');u.tabIndex=0;q.replaceWith(u);u.textContent=m[1];k++;}}
function goldZeig(u){goldWeg();const t=GWORT[u.dataset.gw];if(!t)return;const e=document.createElement('div');e.id='gwb';e.innerHTML=`<b>${esc(u.dataset.gw)}</b><p>${esc(t)}</p>`;document.body.appendChild(e);const q=u.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,x=clamp(q.left+q.width/2-w/2,14,innerWidth-w-14),o=q.top-h-10>14;e.style.left=x+'px';e.style.top=(o?q.top-h-10:Math.min(innerHeight-h-14,q.bottom+10))+'px';}
function goldWeg(){const e=$('#gwb');if(e)e.remove();}
document.addEventListener('click',e=>{const u=e.target.closest&&e.target.closest('.gwo');if(u){e.stopPropagation();e.preventDefault();AUDIO.sfx('click');if($('#gwb')&&$('#gwb').dataset.w===u.dataset.gw){goldWeg();return;}goldZeig(u);const b=$('#gwb');if(b)b.dataset.w=u.dataset.gw;return;}goldWeg();},true);
{const st=document.createElement('style');st.textContent=`.gwo{color:#f0cd86!important;text-decoration:underline #c79a4c99 1px;text-underline-offset:3px;cursor:pointer;-webkit-tap-highlight-color:transparent}.gwo:focus-visible{outline:2px solid #ffdf9a;outline-offset:3px}#gwb{position:fixed;z-index:1300;width:min(330px,calc(100vw - 28px));padding:13px 17px 14px;border-radius:10px;background:linear-gradient(180deg,#241d14,#17120c);border:1px solid #c79a4c88;box-shadow:0 14px 40px #000b;color:#f3ead6;pointer-events:none}#gwb b{font:700 20px/1.1 Alegreya,serif;color:#f0cd86}#gwb p{margin:6px 0 0;font:500 17px/1.32 'Alegreya Sans',sans-serif}`;document.head.appendChild(st);
 addEventListener('DOMContentLoaded',()=>{const _z=SZ.zeigen;SZ.zeigen=function(){goldWeg();const r=_z.apply(this,arguments);try{goldWorte(SZ.el);}catch(e){console.warn('Goldene Wörter',e);}return r;};
 const _m=showModal;showModal=function(){goldWeg();const r=_m.apply(this,arguments);try{goldWorte($('#dialog'));}catch(e){console.warn('Goldene Wörter',e);}return r;};});}
/* Lagebericht (28.12.): statt eines Berichtsfensters legt der Bote links bis zu vier Bildmarken auf die Karte. Antippen fliegt zum Ort, „Alles“ öffnet die ganze Liste.
   Reihenfolge: verloren, gewonnen, Gefahren, gute Nachrichten; der Rest steht in einer Zeile. Die Marken gehen mit der nächsten Runde oder über ✕. */
const botAn=()=>!S.mp&&typeof lstAn==='function'&&lstAn();
const BOT_B=[[/verloren|erobert von|gefallen an|fällt an/i,'aufruhr'],[/belager|Entsatz/i,'siege'],[/Hunger|Nahrung|Getreide|Ernte/i,'ernte'],[/Seuche|Pest/i,'seuche'],[/Aufstand|erhoben|Unruhe|murrt|Rebell|verfällt/i,'aufruhr'],[/Krieg|Angriff|rüstet/i,'aufruf'],[/Frieden|Bündnis|Vertrag|Handel/i,'haendler'],[/Forschung|erforscht|Gelehrte/i,'gelehrte'],[/gebaut|fertig|Ausbau|gewachsen|ist jetzt|Viertel/i,'talent'],[/erobert|Sieg|gewonnen|geschlagen/i,'battle_win'],[/Heer|Truppen|Feldherr/i,'feldherr']];
function botBild(t,k){const z=BOT_B.find(q=>q[0].test(t)),L=[z&&z[1],k==='bad'||k==='warn'?'unrest':'talent'];for(const x of L){if(!x)continue;try{const u=heroImg('ev_'+x,0,true)||heroImg(x,0,true);if(u)return u;}catch(e){}}return heroImg('ev_thron',0,true)||'';}
function botListe(mine,gl){const L=[],nm=I=>I.length===1?PROV_DEF[I[0]].name:I.length===2?`${PROV_DEF[I[0]].name} und ${PROV_DEF[I[1]].name}`:`${PROV_DEF[I[0]].name} und ${I.length-1} weitere Orte`;
  if(gl&&gl.l.length)L.push({k:'bad',t:`${nm(gl.l.map(x=>x[0]))} verloren`,pi:gl.l[0][0],r:0});if(gl&&gl.g.length)L.push({k:'good',t:`${nm(gl.g)} ${gl.g.length>1?'sind':'ist'} dein`,pi:gl.g[0],r:1});
  const da=new Set(L.map(x=>x.pi)),R={bad:2,warn:3,good:4};mine.forEach((e,i)=>{if(R[e.k]==null)return;const pi=logLoc(e.t);if(pi!=null&&da.has(pi)&&/verlor|erober|fällt an|gewonn/i.test(e.t))return;L.push({k:e.k,t:e.t,pi,r:R[e.k]+i*.001});});return L.sort((a,b)=>a.r-b.r);}
const botKurz=t=>{let s=String(t).split(/(?<=[a-zäöüß\d%)])[.!] /)[0].replace(/[.!]$/,'');return s.length>78?s.slice(0,s.lastIndexOf(' ',74))+' …':s;};
function boteWeg(){const e=$('#bote');if(e)e.remove();}
function boteZeigen(mine,gl){boteWeg();if(!S||S.over||!botAn()||!$('#modal').hidden&&!$('#modal').classList.contains('blatt'))return;const L=botListe(mine,gl),Z=L.slice(0,4),rest=Math.max(0,mine.length+(gl?1:0)-Z.length);if(!Z.length&&!mine.length)return;
  const e=document.createElement('div');e.id='bote';e.innerHTML=Z.map((x,i)=>`<button data-bo="${i}" class="${x.k}"><i style="background-image:url('${botBild(x.t,x.k)}')"></i><span>${esc(botKurz(x.t))}</span></button>`).join('')+`<footer><button data-bo="alles">${Z.length?rest>0?`Sonst geschah: ${rest} ${rest===1?'Meldung':'Meldungen'}`:'Ganzer Bericht':`${mine.length} ${mine.length===1?'Meldung':'Meldungen'} aus dem Reich`}</button><button data-bo="weg" aria-label="Schließen">✕</button></footer>`;document.body.appendChild(e);
  for(const q of[700,2000,4500,8000,15000])setTimeout(()=>{if(!e.isConnected)return;Z.forEach((x,i)=>{const u=botBild(x.t,x.k),b=e.children[i]&&e.children[i].firstChild;if(b&&u&&!u.startsWith('data:image/gif'))b.style.backgroundImage=`url('${u}')`;});},q);   // Bildpakete laden nach
  e.addEventListener('pointerdown',v=>v.stopPropagation());e.onclick=v=>{const b=v.target.closest('[data-bo]');if(!b)return;AUDIO.sfx('click');const k=b.dataset.bo;if(k==='weg'){boteWeg();return;}if(k==='alles'){boteWeg();showReport(mine,()=>{},gl);return;}const x=Z[+k];b.classList.add('gelesen');if(x.pi!=null){focusProv(x.pi,7);UI.sel=x.pi;UI.army=null;UI.mode='prov';refresh();}else showReport(mine,()=>{},gl);};}
{const st=document.createElement('style');st.textContent=`body:has(#esch:not([hidden])) #bote,body:has(#esch:not([hidden])) #gwb{display:none!important}#bote{position:fixed;z-index:59;left:max(26px,env(safe-area-inset-left));top:calc(max(20px,env(safe-area-inset-top)) + 84px);width:min(318px,40vw);display:flex;flex-direction:column;gap:9px;color:#f3ead6}#bote button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}#bote>button{display:grid;grid-template-columns:62px 1fr;gap:12px;align-items:center;min-height:62px;padding-right:12px;border-radius:33px 12px 12px 33px;background:linear-gradient(90deg,#14100ce8,#14100cc0 70%,#14100c70);box-shadow:0 6px 18px #0008;animation:boin .35s both}#bote>button:nth-child(2){animation-delay:.07s}#bote>button:nth-child(3){animation-delay:.14s}#bote>button:nth-child(4){animation-delay:.21s}@keyframes boin{from{opacity:0;transform:translateX(-24px)}}#bote i{width:62px;height:62px;border-radius:50%;border:3px solid #a07a3e;background:#241c12 center/cover;box-shadow:0 0 0 2px #1a130a}#bote .bad i{border-color:#b4553a}#bote .warn i{border-color:#d69a3c}#bote .good i{border-color:#7f9d55}#bote span{font:600 17px/1.16 'Alegreya Sans',sans-serif;text-shadow:0 1px 4px #000}#bote .gelesen{opacity:.55}#bote footer{display:flex;align-items:center;gap:6px}#bote footer button{font:700 16px/44px Alegreya,serif;color:#e9c277;text-shadow:0 1px 5px #000;padding:0 10px 0 4px}#bote footer button+button{width:44px;text-align:center;padding:0;font-size:19px;color:#cbbd9f}#modal:not([hidden])~#bote,body.szkarte #bote,body:has(#szene:not([hidden])) #bote,body.cityopen #bote,body:has(#loading:not([hidden])) #bote{display:none}@media (prefers-reduced-motion:reduce){#bote>button{animation:none}}@media (max-width:739px),(max-height:599px){#bote{display:none}}`;document.head.appendChild(st);}
function showReport(mine,cont,gl){showModal(`<h2>Bericht</h2><p class="sub">Runde ${S.turn} · ${fmtYear(S.year)}</p>${glHtml(gl)}${epShield()?`<p class="dmsg ok" style="margin-top:0">Schonfrist: noch ${S.epochTurn+EPOCH_SHIELD-S.turn} Runden, Modernisieren zum halben Preis.</p>`:''}${govRepSec()}<ul class="log">${mine.map(e=>logLi(e,true)).join('')}</ul>`,[{label:'Weiter',cls:'primary',fn:()=>{$('#resumeBtn').hidden=true;cont();}}]);wireJumps(()=>showReport(mine,cont,gl));govRepBind(()=>showReport(mine,cont,gl));}
let CHRON_TAB='log';
function openChronicle(tab){if(typeof tab==='string')CHRON_TAB=tab;if(!AREAS.chron.t.some(x=>x[0]===CHRON_TAB))CHRON_TAB='log';
  if(CHRON_TAB==='buch'){openReichBook('last');areaInject('chron','buch');return;}
  if(CHRON_TAB==='gesch'){openChronik();areaInject('chron','gesch');return;}
  if(CHRON_TAB==='erf'){openAch();areaInject('chron','erf');return;}
  showModal(`<h2>Chronik</h2>${chronicleHtml()}<h3>Protokoll</h3><ul class="log">${S.log.slice().reverse().map(e=>logLi(e,e.p)).join('')}</ul><div class="row" style="margin-top:8px"><button class="btn" id="revBtn">Rückblick auf diese Partie</button></div>`,[{label:'Schließen',fn:()=>{$('#resumeBtn').hidden=true;}}]);wireJumps(openChronicle);
  {const b=$('#revBtn');if(b)b.onclick=()=>openReview(()=>openChronicle('log'));}$('#dialog').classList.add('wide');areaInject('chron','log');}
// Umstellen innerhalb der Provinz kostet Bewegung
function localCost(a,pt){const t=TOK.get(a.id),p0=t?t.target:CAP[a.p],d=Math.hypot(pt.x-p0.x,pt.z-p0.z);return Math.max(8,Math.round(d*30*TER[pter(a.p)].c/60));}
function tradeTrim(){for(const f of PLAYABLE){if(f==='horde'||!alive(f))continue;if(tradeCount(f)<=tradeSlots(f))continue;
  const x=rivals(f).filter(y=>dip(f,y).trade).sort((a,b)=>relation(f,a)-relation(f,b))[0];if(!x)continue;dip(f,x).trade=false;
  if(f===S.player||x===S.player)addLog(`Das Handelsabkommen zwischen ${FACTIONS[f].name} und ${FACTIONS[x].name} läuft aus: zu wenige Handelsplätze.`,true,'info');}}

