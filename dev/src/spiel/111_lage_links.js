/* ===================== Die Lage links (31.12., UI-Konzept Etappe 3) =====================
   Ohne Auswahl stehen links oben bis zu drei offene Dinge mit Bild und Folge, Dringendes zuerst. Der Rest hinter „und n weitere“.
   Bei Auswahl, Tablett und am Telefon bleibt es bei der kleinen Marke. Nichts hält die Runde auf, nichts wird von selbst erledigt. */
let LL_L=[];
function lageMarke(OF,offen){const n=OF.length;LL_L=[];if(!n)return'';const warn=OF.some(x=>x.warn),alle=`data-lt="lage" data-n="${n}" aria-label="${n} offene Dinge ansehen"`;
  if(!offen)return`<button class="lwart${warn?' warn':''}" ${alle}><b>${n}</b> offen</button>`;
  LL_L=OF.map((x,i)=>[x,i]).sort((a,b)=>lageDringend(b[0])-lageDringend(a[0])||a[1]-b[1]).slice(0,3).map(a=>a[0]);const mehr=n-LL_L.length;
  return`<div class="llage">${LL_L.map((x,i)=>{const f=lageFolge(x),t=x.rat?x.rat.txt:`${x.n!=null&&x.n!==''&&x.n!==1?x.n+' ':''}${x.t}`;
    return`<button class="llk${x.warn?' warn':''}" data-lt="lagek:${i}"><i data-bild="${lageEv(x)}" data-saat="${esc((x.k||'rat')+i)}"></i><span><b>${esc(t)}</b>${f?`<small>${esc(f)}</small>`:''}</span></button>`;}).join('')}<button class="lwart${warn?' warn':''}" ${alle}>${mehr?`und <b>${mehr}</b> weitere`:'Die ganze Lage'}</button></div>`;}
function lageTipp(i){const x=LL_L[i];if(!x)return;AUDIO.sfx('click');if(x.rat)szLage();else x.go(0);}
let LL_T=0;
function lageLinksBilder(n){const el=LST.el;for(const e of el.querySelectorAll('.llage [data-bild]'))e.style.backgroundImage=`url('${evImg(e.dataset.bild,e.dataset.saat)}')`;clearTimeout(LL_T);if(n<3)LL_T=setTimeout(()=>lageLinksBilder(n+1),900*(n+1));}
{const st=document.createElement('style');st.textContent=`
#lst .llage{position:absolute;left:var(--l);top:82px;width:min(322px,30vw);display:flex;flex-direction:column;align-items:flex-start;gap:7px}
#lst .llage .llk{box-sizing:border-box;width:100%;display:grid;grid-template-columns:62px minmax(0,1fr);gap:11px;align-items:center;min-height:76px;padding:7px 12px 7px 7px;border-radius:var(--ui-radius);background:linear-gradient(90deg,#15110bee,#15110bc8);border:1px solid #a07a3e88;box-shadow:0 6px 16px #0008;text-align:left}
#lst .llage .llk.warn{border:2px solid var(--ui-krieg)}#lst .llage .llk:active{filter:brightness(1.3)}
.llk i{display:block;width:62px;height:62px;border-radius:7px;background:#241c12 center/cover}.llk span{display:block;min-width:0}.llk b{display:block;font:700 17px/1.16 var(--ui-titel);color:var(--ui-elfenbein)}.llk small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:500 14.5px/1.2 var(--ui-text);color:var(--ui-beiwort);margin-top:2px}
#lst .llage .lwart{position:static;height:44px;gap:7px;padding:0 18px}#lst .llage .lwart b{min-width:28px;height:28px;line-height:28px;font-size:16px}
body:has(#bote) #lst .llage{display:none}`;document.head.appendChild(st);}
