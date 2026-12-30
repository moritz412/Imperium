/* ===================== Die Lage: alle offenen Dinge (30.12., UI-Konzept Etappe 1) =====================
   Die Marke „n offen“ links führt hierher. Nichts davon hält die Runde auf, nichts wird von selbst erledigt. */
function lageListe(){const L=ratAlles();try{hinweisFrisch(L);}catch(e){}return L;}   // hinweisFrisch merkt nur, seit wann etwas offen ist
const LAGE_FOLGE={army:'Ohne Befehl bleiben sie, wo sie sind.',need:'Das bremst Wachstum und Steuern.',slots:'',built:'',lvlup:''};
const LAGE_BILD={res:'forschung',ag:'agent',need:'export'};
function lageFolge(x){if(x.rat)return(x.rat.why||[]).join(' · ');
  if(x.k==='contract'){const e=(S.contracts||[]).filter(c=>c.to===S.player&&c.st==='offer').map(c=>c.exp-S.turn);if(e.length){const n=Math.max(0,Math.min(...e));return n?`Das erste Angebot verfällt in ${n+1} Runden.`:'Das erste Angebot verfällt mit dieser Runde.';}}
  if(x.k==='army')return x.n===1?'Ohne Befehl bleibt es, wo es ist.':LAGE_FOLGE.army;
  return LAGE_FOLGE[x.k]!=null?LAGE_FOLGE[x.k]:RAT_SUB[x.k]||'';}
let LAGE_L=[];
function lageHtml(){LAGE_L=lageListe();const n=LAGE_L.length;
  return`<div class="szv" style="background:linear-gradient(90deg,#0d0a07f2 0,#0d0a07e4 52%,#0d0a0770 78%,#0d0a0730)"></div><div class="lgk"><h1>${n?`${n} ${n===1?'Sache ist':'Sachen sind'} offen`:'Alles ist geregelt'}</h1><p class="szm">Die Runde kannst du jederzeit beenden.</p></div>
   <div class="lgl">${LAGE_L.map((x,i)=>{const f=lageFolge(x),sp=x.rat?offName(ratSpeaker(S.player,x.rat.o).o,S.player):'';return`<button data-lg="${i}" class="${x.warn?'warn':''}"><img src="img/ui_${x.img||LAGE_BILD[x.k]||(x.rat?'hof':'reich')}.webp" alt=""><span><b>${x.n!=null&&x.n!==''&&x.n!==1?esc(String(x.n))+' ':''}${esc(x.t)}</b>${f?`<small>${esc(f)}</small>`:''}${sp?`<small>Rat: ${esc(sp)}</small>`:''}</span></button>`;}).join('')}</div>`;}
function szLage(){closeModal();SZ.zeigen('lgsz',lageHtml(),()=>refresh());}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('lgsz'))return;const b=e.target.closest('[data-lg]');if(!b)return;AUDIO.sfx('click');const x=LAGE_L[+b.dataset.lg];SZ.weg();if(!x)return;if(x.rat)openRat();else x.go(0);});
{const st=document.createElement('style');st.textContent=`
.lgk{position:absolute;left:var(--l);top:22px}.lgk p{margin-top:7px!important;font-size:18px}
.lgl{position:absolute;left:var(--l);top:112px;bottom:max(20px,env(safe-area-inset-bottom));width:min(600px,calc(100% - var(--l) - var(--r)));overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;gap:8px;padding-right:8px}
#szene .lgl button{flex:none;display:grid;grid-template-columns:52px 1fr;gap:14px;align-items:center;min-height:68px;padding:10px 16px 10px 12px;border-radius:10px;background:linear-gradient(180deg,#1d1812f0,#14100cf5);border:1px solid #e8c98a2e}#szene .lgl button.warn{border-color:#c0683f}#szene .lgl button:active{background:#33281a}
.lgl img{width:52px;height:52px;object-fit:contain}.lgl b{display:block;font:700 18px/1.22 Alegreya,serif;color:#f3ead6}.lgl small{display:block;font-size:15px;line-height:1.3;color:#cbbd9f;margin-top:3px}
body.kp .lgk{top:8px}body.kp .lgl{top:66px}
#lst .lg small.lbau{display:block;height:auto;margin-top:2px;font:600 14px/17px 'Alegreya Sans',sans-serif;color:#b5d694;white-space:nowrap}`;document.head.appendChild(st);}
