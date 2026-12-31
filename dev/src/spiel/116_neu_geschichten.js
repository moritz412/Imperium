/* ===================== Neue Oberfläche auch in den Geschichten (31.12., UI-Konzept Etappe 4) =====================
   neuAn() entscheidet nur über die Anzeige. Spielregeln (landAn: Umland, Viertel, Statthalter bauen nicht selbst) bleiben davon unberührt.
   Was eine Geschichte nur im alten Blatt hatte, wird hier aus denselben Bausteinen gelesen und über denselben Verteiler ausgelöst:
   Stand und Ziel stehen links als Karte, dahinter eine eigene Seite mit allen Sonderbefehlen in einer Spalte. Mehrspieler bleibt alt. */
function neuAn(){return!!(S&&!S.mp&&S.player&&S.fac[S.player]&&alive(S.player)&&SZ.ok());}
// Zeichen, die das alte Blatt als Schmuck in Beschriftungen trug
const blattText=s=>String(s||'').replace(/[\p{Extended_Pictographic}\u{FE0F}⇧↩›⚑★✓]/gu,'').replace(/\s+/g,' ').trim();
// Ein Knopf des alten Blatts als Befehl: Name, Beisatz, gesperrt, und wie er ausgelöst wird
function blattLies(b){const d=Object.assign({},b.dataset);let n=b.querySelector('b'),sub='';const sm=b.querySelector('small');
  if(n)n=n.textContent;else{const k=b.cloneNode(true);k.querySelectorAll('small,em,i,img,.crest,.pw,.tag').forEach(x=>x.remove());n=k.textContent;}
  if(sm)sub=sm.textContent;else if(b.title)sub=b.title;else{const z=b.nextElementSibling,r=b.parentElement,q=z&&z.matches('p.note')?z:r&&r.matches('.row')&&r.children.length===1&&r.nextElementSibling&&r.nextElementSibling.matches('p.note')?r.nextElementSibling:null;if(q)sub=q.textContent;}
  return{act:d.act||(d.hauopen!=null?'hauopen':d.r3!=null?'r3':d.r3los!=null?'r3los':''),d,n:blattText(n),sub:blattText(sub),zu:!!b.disabled,fn:b.onclick};}
function blattKnoepfe(wurzel,weg){const seen=new Set();return[...wurzel.querySelectorAll('[data-act],[data-r3],[data-r3los],[data-hauopen]')].map(blattLies).filter(x=>{const k=JSON.stringify(x.d)+x.n;if(!x.n||weg&&weg.test(x.act)||seen.has(k))return false;seen.add(k);return true;});}
// Ausgelöst wird immer ein frischer Knopf im Blatt: So läuft derselbe Verteiler wie früher, auch wenn sich das Blatt inzwischen neu gezeichnet hat
function blattTun(x){if(busy)return;if(x.act==='hauopen'){openHau();return;}if(x.fn){x.fn.call(null,new Event('click'));return;}
  const los=extra=>{const b=document.createElement('button');Object.assign(b.dataset,x.d,extra||{});b.hidden=true;$('#shBody').appendChild(b);b.click();b.remove();};
  if(x.act==='inq'||x.act==='wonder'){const W=x.act==='wonder'?WONDER_BY[x.d.w]:null;confirmAct(W?`${W.name} errichten?`:'Inquisition anordnen?',W?`Kostet ${wonderCost(W)} Gold sofort. Der Bau dauert ${W.turns} Runden.`:`Kostet ${inqCost()} Gold. Bekehrung +50 %, aber Unruhe +2 und Bevölkerung −5 % in diesem Ort.`,W?'Bauen':'Anordnen',()=>los({cfd:'1'}),null);return;}
  los();}

// ---------- Die Geschichte: Karte links, eigene Seite ----------
const gsScen=()=>!!(S&&S.scen&&!S.scen.over&&SCEN[S.scen.id]);
const gsHau=()=>{try{return!S.scen&&hauOn();}catch(e){return false;}};
function gsStand(){const f=S.player,s=stState(f),C=s&&stCh(f),st=C&&!s.done&&!s.end?C.steps[s.i]:null;let c=0,n=0;if(st)try{[c,n]=stProg(f,s.g,s);}catch(e){}
  return{s,C,st,c,n,wahl:!!(s&&!s.done&&(s.end||st&&st.choice&&c<n))};}
const gsBild=G=>{try{const k=G.st?stImg(G.st,G.s.g):G.C&&G.C.img;return k&&(heroImg(k,G.s?G.s.i:0,true)||evImg(k,'g'))||hofSaalBild();}catch(e){return hofSaalBild();}};
function gsKarte(){try{if(!gsScen()&&!gsHau())return'';if(gsHau())return`<button class="gsk" data-lt="gesch"><i style="background-image:url('${hofSaalBild()}')"></i><span><b>Ratsfeuer</b><small>Eintracht ${Math.round(hauSt().e)}</small></span></button>`;
  const D=SCEN[S.scen.id],G=gsStand(),frist=D.turns+(S.scen.ext||0)-(S.turn-S.scen.t0),ziel=G.wahl?'Eine Entscheidung wartet':G.st?`${G.st.t}${G.n>1?`, ${G.c} von ${G.n}`:''}`:'Alle Schritte erfüllt';
  return`<button class="gsk${G.wahl?' wahl':''}" data-lt="gesch" aria-label="Die Geschichte: ${esc(D.n)}"><i style="background-image:url('${gsBild(G)}')"></i><span><b>${esc(ziel)}</b><small>${esc(D.n)}, noch ${frist} Runden</small></span></button>`;}catch(e){console.warn('Geschichte',e);return'';}}
let GS_L=[];
const GS_SIEG={scenbribe:'gold',rmlegion:'leute',hnsold:'leute',hnrat:'brief',hauopen:'gb',storyskip:'sperre',story:'karte',storychoice:'weiter',storyend:'weiter'};
const GS_NAME={story:'Auf der Karte',storychoice:'Entscheiden',storyend:'Schlussentscheidung',storyskip:'Schritt aufgeben'};
function gsHtml(){const f=S.player,D=gsScen()?SCEN[S.scen.id]:null,G=D?gsStand():null,q=document.createElement('div');let kopf='',sh='';
  try{sh=scenHtml()+storyHtml();}catch(e){console.warn('Geschichte',e);}q.innerHTML=sh;
  GS_L=blattKnoepfe(q,/^$/).map(x=>{if(GS_NAME[x.act])x.n=GS_NAME[x.act];if(x.act==='story'||x.act==='storyend'||x.act==='storychoice')x.sub='';return x;});
  // Stand: die Zeile der Geschichte ohne ihre Knöpfe (Einfluss, Gunst, Treue, Konsul, Eintracht)
  const bar=[...q.querySelectorAll('.scenbar')].map(b=>{b.querySelectorAll('button').forEach(x=>x.remove());const t=b.querySelector(':scope>b');if(D&&t&&t.textContent===D.n)t.remove();const m=b.querySelector(':scope>.muted');if(D&&m)m.remove();return b.innerHTML.replace(/^\s*·\s*/,'');}).join('');
  const rows=bar.split(/ · |(?=<div)/).map(x=>x.trim()).filter(x=>x&&(x.includes('style="width')||x.replace(/<[^>]*>/g,'').trim()));
  const ziel=!D?'':G.st?`<section class="szg gsz"><h2>${esc(G.st.t)}</h2><p>${esc(G.st.choice&&G.c<G.n?G.st.txt:stGoalText(G.s.g))}</p>${G.n>1&&!G.st.choice?`<span class="zlb"><u style="width:${Math.round(clamp(G.c/G.n*100,0,100))}%"></u></span><p class="szm">${G.c} von ${G.n}, Schritt ${G.s.i+1} von ${G.C.steps.length}</p>`:`<p class="szm">Schritt ${G.s.i+1} von ${G.C.steps.length}</p>`}<p class="gsl">${stRew(G.st.rew||{})}</p></section>`
    :`<section class="szg gsz"><h2>${esc(G.C?G.C.t:D.n)}</h2><p>${G.s&&G.s.done?'Das Kapitel ist abgeschlossen.':'Alle Schritte sind erfüllt. Triff die Schlussentscheidung.'}</p></section>`;
  const M=(S.miss||[]).map((m,i)=>`<button class="szg gsm" data-gm="${i}"><b>${esc(blattText(m.title))}</b><small>${esc(m.desc)}</small><em>${rewText(m.rew)}, noch ${m.dl-(S.turn-m.t0)} Runden</em></button>`).join('');
  if(D){const frist=D.turns+(S.scen.ext||0)-(S.turn-S.scen.t0);kopf=hofKopfzeile(esc(D.n),`${esc(D.sub||'')}${D.sub?'. ':''}Noch ${frist} Runden, Ruhm ${Math.round(S.scen.ruhm||0)}.`);}else kopf=hofKopfzeile('Ratsfeuer der Fünf Nationen','');
  return`${hofGrund(D?gsBild(G):hofSaalBild())}${kopf}<div class="gsr">${ziel}${rows.length?`<section class="szg gss">${rows.map(x=>`<p>${x}</p>`).join('')}</section>`:''}${M?`<div class="gsms">${M}</div>`:''}</div>
   <nav class="gsn">${GS_L.map((x,i)=>`<button data-gs="${i}"${x.zu?' class="zu"':''}><i class="vic">${SIEG(GS_SIEG[x.act]||'brief')}</i><b>${esc(x.n)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</button>`).join('')}</nav>`;}
function szGesch(){const alt=SZ.auf&&SZ.el.classList.contains('gssz')&&SZ.el.querySelector('.gsr'),top=alt?alt.scrollTop:0;closeModal();SZ.zeigen('gssz',gsHtml(),()=>refresh());SZ.el.querySelector('.gsr').scrollTop=top;}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('gssz'))return;const b=e.target.closest('button');if(!b||b.matches('.szx'))return;
  if(b.dataset.gm!=null){AUDIO.sfx('click');const m=(S.miss||[])[+b.dataset.gm],auf=m&&typeof m.tgt==='number';if(auf)SZ.weg();blattTun({act:'mission',d:{act:'mission',i:b.dataset.gm}});return;}
  const x=GS_L[+b.dataset.gs];if(!x)return;if(x.zu){toast(x.sub||'Das geht gerade nicht.');return;}AUDIO.sfx('click');
  if(x.act==='story'||x.act==='storychoice'||x.act==='storyend'||x.act==='hauopen'){SZ.weg();blattTun(x);return;}
  blattTun(x);if(SZ.auf&&SZ.el.classList.contains('gssz'))szGesch();});
{const st=document.createElement('style');st.textContent=`
#lst .gsk{position:absolute;left:var(--l);top:82px;width:min(322px,30vw);display:grid;grid-template-columns:54px minmax(0,1fr);gap:11px;align-items:center;min-height:66px;padding:6px 12px 6px 7px;border-radius:var(--ui-radius);background:linear-gradient(90deg,#2a1f10f2,#15110bd0);border:1px solid var(--ui-gold);box-shadow:0 6px 16px #0008;text-align:left}
#lst .gsk.wahl{border-width:2px;box-shadow:0 0 18px #ffcf6a66}.gsk i{display:block;width:54px;height:54px;border-radius:50%;border:2px solid var(--ui-bronze);background:#241c12 center/cover}.gsk b{display:block;font:700 17px/1.16 var(--ui-titel);color:var(--ui-gold-hell)}.gsk small{display:block;font:500 14.5px/1.2 var(--ui-text);color:var(--ui-beiwort);margin-top:2px}
#lst.mitg .llage,#lst.mitg .lwart{top:158px}#lst.mitg .llage .lwart{top:auto}#lst.nurorte .gsk{display:none}body:has(#bote) #lst .gsk{display:none}
.gsr{position:absolute;left:var(--l);right:calc(var(--r) + 300px);top:112px;bottom:max(24px,env(safe-area-inset-bottom));overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;display:flex;flex-direction:column;gap:12px}.gsr>*{flex:none}
.gsz{padding:18px 22px}.gsz p{font-size:19px;margin-top:8px!important}.gsz .zlb{margin-top:12px}.gsz .gsl{font-size:16.5px;color:var(--ui-gold)}
.gss{padding:12px 22px}.gss p{font-size:17px;line-height:1.4;padding:5px 0}.gss p+p{border-top:1px solid #e8c98a26}.gss small{font-size:15px}.gss .muted{color:var(--ui-beiwort)}
.gsms{display:grid;grid-template-columns:1fr 1fr;gap:12px}#szene .gsm{padding:12px 16px;text-align:left}.gsm b{display:block;font:700 18px/1.15 var(--ui-titel);color:var(--ui-elfenbein)}.gsm small{display:block;font-size:15px;color:var(--ui-hell);margin-top:4px}.gsm em{display:block;font-style:normal;font-size:14.5px;color:var(--ui-gold);margin-top:5px}
.gsn{position:absolute;right:var(--r);top:86px;bottom:max(18px,env(safe-area-inset-bottom));width:276px;display:flex;flex-direction:column;justify-content:safe center;gap:6px;overflow-y:auto;scrollbar-width:none}
#szene .gsn button{flex:none;display:grid;grid-template-columns:56px minmax(0,1fr);grid-template-areas:'i b' 'i s';column-gap:12px;align-content:center;align-items:center;min-height:64px;padding:4px 6px;border-radius:10px;text-align:left}#szene .gsn button:active{background:#e9c27722}#szene .gsn button.zu{opacity:.5}
.gsn .vic{grid-area:i;display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 50% 32%,#3a3022,#15110b 72%);border:2px solid #8a6a38}.gsn .vic svg{width:34px;height:34px}.gsn b{grid-area:b;font:700 17.5px/1.15 var(--ui-titel);text-shadow:0 1px 4px #000}.gsn small{grid-area:s;font-size:14px;line-height:1.18;color:var(--ui-beiwort);text-shadow:0 1px 4px #000}
.gsn button:not(:has(small)) b{grid-row:1/3}body.kp .gsr{top:66px;right:calc(var(--r) + 230px)}body.kp .gsn{width:220px;top:66px}body.kp .gsms{grid-template-columns:1fr}`;document.head.appendChild(st);}
