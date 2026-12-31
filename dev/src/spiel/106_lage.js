/* ===================== Die Lage: alle offenen Dinge (30.12., UI-Konzept Etappe 1) =====================
   Die Marke „n offen“ links führt hierher. Nichts davon hält die Runde auf, nichts wird von selbst erledigt. */
function lageListe(){const L=ratAlles();try{hinweisFrisch(L);}catch(e){}return L;}   // hinweisFrisch merkt nur, seit wann etwas offen ist
const LAGE_FOLGE={army:'Ohne Befehl bleiben sie, wo sie sind.',need:'Das bremst Wachstum und Steuern.',slots:'',built:'',lvlup:''};
const LAGE_BILD={res:'forschung',ag:'agent',need:'export'};
function lageFolge(x){if(x.fo)return x.fo;if(x.rat)return(x.rat.why||[]).join(' · ');
  if(x.k==='contract'){const e=(S.contracts||[]).filter(c=>c.to===S.player&&c.st==='offer').map(c=>c.exp-S.turn);if(e.length){const n=Math.max(0,Math.min(...e));return n?`Das erste Angebot verfällt in ${n+1} Runden.`:'Das erste Angebot verfällt mit dieser Runde.';}}
  if(x.k==='army')return x.n===1?'Ohne Befehl bleibt es, wo es ist.':LAGE_FOLGE.army;
  return LAGE_FOLGE[x.k]!=null?LAGE_FOLGE[x.k]:RAT_SUB[x.k]||'';}
// Gemalte Karten: Dringendes zuerst und groß, alles Weitere darunter. Berater-Vorschläge werden hier entschieden (früher im Rat-Fenster)
const LAGE_EV={army:'feldherr',res:'gelehrte',slots:'ernte',built:'talent',lvlup:'talent',gov:'statthalterkrone',pk2gov:'statthalterkrone',vmw:'revolt',vmwish:'haendler',rel:'predigt',need:'haendler'};
const lageDringend=x=>!!x.warn||(x.pr||0)>=44||!!(x.rat&&x.rat.urg>=3);
const lageEv=x=>x.k==='gate'?'siege':x.rat?x.rat.act&&x.rat.act.k==='res'?'gelehrte':RSZ_O[ratSpeaker(S.player,x.rat.o).o]||'talent':LAGE_EV[x.k]||RSZ_B[x.k]||'talent';
let LAGE_L=[],LAGE_W=[];
function lageKarte(x,i){const gr=lageDringend(x)&&i<LAGE_L.length,f=lageFolge(x),P=x.rat,sp=P?ratSpeaker(S.player,P.o):null,wer=P?`Rat: ${esc(offName(sp.o,S.player))}${sp.m?' '+esc(sp.m.n):''}`:'';
  const titel=P?esc(P.txt):`${x.n!=null&&x.n!==''&&x.n!==1?esc(String(x.n))+' ':''}${esc(x.t)}`,text=`<b>${titel}</b>${f?`<small>${esc(f)}</small>`:''}${wer?`<small class="lgw">${wer}</small>`:''}`;
  const cls=`lgc${gr?' gr':''}${x.warn?' warn':''}${P?' rat':''}`,bild=`data-bild="${lageEv(x)}" data-saat="${esc((x.k||'rat')+i)}"`;
  if(!P)return`<button class="${cls}" data-lg="${i}" ${bild}><span>${text}</span></button>`;
  const arm=P.cost&&S.fac[S.player].gold<P.cost,vor=arm&&P.act.k==='build';
  return`<article class="${cls}" data-lg="${i}" ${bild}><span>${text}</span><nav><button class="lgj" data-lr="ok:${i}"${arm&&!vor?' disabled':''}>${P.cost?vor?'Vormerken':`Annehmen · ${zahl(P.cost)} Gold`:'Annehmen'}</button><button data-lr="later:${i}">Später</button><button data-lr="never:${i}">Nie mehr</button>${ratMapOf(P)?`<button data-lr="map:${i}">Auf der Karte</button>`:''}</nav></article>`;}
function lageHtml(){LAGE_L=lageListe();const n=LAGE_L.length,da=new Set(LAGE_L.map(x=>x.rat).filter(Boolean));LAGE_W=((S.rat&&S.rat.L)||[]).filter(p=>!da.has(p)).map(p=>({rat:p,k:'rat'+p.id}));
  const alle=LAGE_L.map((x,i)=>[x,i]).sort((a,b)=>lageDringend(b[0])-lageDringend(a[0])),gr=alle.filter(a=>lageDringend(a[0])),kl=alle.filter(a=>!lageDringend(a[0]));
  return`<div class="szbg hfbg" style="background-image:url('${hofSaalBild()}')"></div><div class="szv lgv"></div><div class="lgk"><h1>${n?`${n} ${n===1?'Sache ist':'Sachen sind'} offen`:'Alles ist geregelt'}</h1><p class="szm">Die Runde kannst du jederzeit beenden.</p></div>
   <div class="lgl">${gr.length?`<div class="lgg">${gr.map(a=>lageKarte(a[0],a[1])).join('')}</div>`:''}${kl.length?`<div class="lg3">${kl.map(a=>lageKarte(a[0],a[1])).join('')}</div>`:''}${LAGE_W.length?`<h2>Deine Berater schlagen außerdem vor</h2><div class="lg3">${LAGE_W.map((x,i)=>lageKarte(x,n+i)).join('')}</div>`:''}<button class="lgs" data-lr="set">Wie oft der Rat sich meldet</button></div>`;}
// Bildpakete laden nach: Hintergründe setzen und kurz danach noch einmal
function lageBilder(n){if(!SZ.auf||!SZ.el.classList.contains('lgsz'))return;for(const e of SZ.el.querySelectorAll('[data-bild]'))e.style.backgroundImage=`url('${evImg(e.dataset.bild,e.dataset.saat)}')`;if(n<3)setTimeout(()=>lageBilder(n+1),900*(n+1));}
function szLage(){const da=SZ.auf&&SZ.el.classList.contains('lgsz'),top=da?SZ.el.querySelector('.lgl').scrollTop:0;closeModal();SZ.zeigen('lgsz',lageHtml(),()=>refresh());SZ.el.querySelector('.lgl').scrollTop=top;lageBilder(0);
  if(!da)try{if(S.rat&&S.rat.L.length){RATV.pre();ratVoiceOpen();}}catch(e){}}
function lageRat(k,i){const x=i<LAGE_L.length?LAGE_L[i]:LAGE_W[i-LAGE_L.length],p=x&&x.rat,j=p&&S.rat?S.rat.L.indexOf(p):-1;if(j<0)return;
  if(k==='ok'){SZ.weg();ratAccept(j);if(['tax','research','route'].includes(p.act.k))szLage();return;}
  if(k==='map'){const m=ratMapOf(p);SZ.weg();if(m)showOnMap(m[0],m[1]);return;}
  try{if(k==='later')ratVoiceReact(p.o,false);}catch(e){}ratLater(j,k==='never');renderTodo();refresh();szLage();}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('lgsz'))return;const r=e.target.closest('[data-lr]');if(r){if(r.disabled)return;AUDIO.sfx('click');const[k,i]=r.dataset.lr.split(':');if(k==='set'){SZ.weg();openSettings('ui');}else lageRat(k,+i);return;}
  const b=e.target.closest('button[data-lg]');if(!b)return;AUDIO.sfx('click');const x=LAGE_L[+b.dataset.lg];SZ.weg();if(x)x.go(0);});
{const st=document.createElement('style');st.textContent=`
.lgk{position:absolute;left:var(--l);top:22px}.lgk p{margin-top:7px!important;font-size:18px}.szv.lgv{background:linear-gradient(#0d0a07d0,#0d0a07a0 30%,#0d0a07e8)}
.lgl{position:absolute;left:var(--l);right:var(--r);top:106px;bottom:max(14px,env(safe-area-inset-bottom));overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;gap:12px;padding-right:4px}
.lgl>*{flex:none}.lgg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.lg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.lgl h2{font:700 22px/1.2 var(--ui-titel);margin:8px 0 0;color:var(--ui-elfenbein);text-shadow:0 1px 6px #000}
#szene .lgl .lgc{position:relative;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;min-height:158px;padding:0;border-radius:var(--ui-radius);overflow:hidden;border:1px solid #e8c98a40;background:var(--ui-flaeche) center 30%/cover;box-shadow:0 10px 26px #000a;text-align:left}
#szene .lgl .lgc:before{content:'';position:absolute;inset:0;background:linear-gradient(#0d0a0700 12%,#0d0a07b0 52%,#0d0a07f4)}#szene .lgl .lgc>*{position:relative}
#szene .lgl .gr{min-height:214px}#szene .lgl .lgg>.lgc:last-child:nth-child(odd){grid-column:1/-1}#szene .lgl .warn{border:2px solid var(--ui-krieg)}#szene .lgl button.lgc:active{filter:brightness(1.25)}
#szene .lgl .lgc{background-position:center 45%}#szene .lgl .lgc[data-bild="gelehrte"]{background-position:center 72%}
.lgc>span{display:block;padding:26px 16px 12px;text-shadow:0 1px 4px #000,0 0 10px #000}.lgc b{display:block;font:700 19px/1.18 var(--ui-titel);color:var(--ui-elfenbein)}.lgc.gr b{font-size:25px}.lgc small{display:block;font:500 15.5px/1.25 var(--ui-text);color:#e3d6ba;margin-top:4px}.lgc.gr small{font-size:17px}.lgc small.lgw{color:var(--ui-gold)}.lgc.rat b{font-size:18px}
.lgc nav{display:flex;flex-wrap:wrap;gap:2px 4px;padding:0 12px 10px;align-items:center}#szene .lgl .lgc nav button{min-height:44px;padding:0 10px;font:700 17px/44px var(--ui-titel);color:var(--ui-gold);text-shadow:0 1px 5px #000}#szene .lgl .lgc nav .lgj{padding:0 18px;border-radius:8px;background:linear-gradient(var(--ui-knopf-oben),var(--ui-knopf-unten));color:var(--ui-knopf-schrift);text-shadow:none}#szene .lgl .lgc nav button[disabled]{opacity:.45}
#szene .lgl .lgs{align-self:center;min-height:44px;font:700 17px/44px var(--ui-titel);color:var(--ui-gold)}
body.kp .lgk{top:8px}body.kp .lgl{top:66px}body.kp .lgg,body.kp .lg3{grid-template-columns:repeat(2,minmax(0,1fr))}
#lst .lg small.lbau{display:block;height:auto;margin-top:2px;font:600 14px/17px 'Alegreya Sans',sans-serif;color:#b5d694;white-space:nowrap}`;document.head.appendChild(st);}
