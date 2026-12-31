/* ===================== Eine Seite je Ware (31.12., UI-Konzept Etappe 3) =====================
   Vorher zwei Fenster („woher?“ und „besorgen“). Jetzt drei Wege nebeneinander: selbst herstellen, einkaufen, holen. */
let WR_G=null;
function wrSelbst(g){const f=S.player,G=GOODS[g],own=provsOf(f),PP={};for(const pi of own)PP[pi]=provProd(pi);
  const prod=own.filter(pi=>(PP[pi][g]||0)>.05).sort((a,b)=>PP[b][g]-PP[a][g]),deps=Object.keys(DEPOSITS).filter(k=>DEPOSITS[k].g===g),C=ECO_CHAINS.find(c=>c.out===g);
  let h=prod.slice(0,4).map(pi=>`<button class="wrz" data-wr="ort:${pi}"><span>${esc(PROV_DEF[pi].city)}</span><b>+${zahl(PP[pi][g])}</b></button>`).join('')||'<p>Noch erzeugt keiner deiner Orte diese Ware.</p>';
  if(prod.length>4)h+=`<p class="wrk">und ${prod.length-4} weitere</p>`;
  if(deps.length&&!G.fern)h+=own.filter(pi=>feat(pi).dep.some(d=>deps.includes(d))&&!(S.prov[pi].b.mine>0)).slice(0,3).map(pi=>`<button class="wrb" data-wr="bau:${pi}">Mine in ${esc(PROV_DEF[pi].city)} bauen</button>`).join('');
  if(C){const bl=own.filter(pi=>(S.prov[pi].b[C.b]||0)>0).length;h+=`<p>${esc(bName(C.b))}${C.ins.length?` macht sie aus ${C.ins.map(x=>esc(GOODS[x].n)).join(' und ')}`:' liefert sie'}: ${bl?`${bl} ${bl===1?'Betrieb steht':'Betriebe stehen'}`:'noch keiner gebaut'}.</p>`;}
  const land={holz:'Holzfäller arbeiten in Waldorten.',stein:'Steinbrüche brauchen Hügel oder Gebirge.',wolle:'Schäfereien brauchen Weideland.'}[g];if(land)h+=`<p>${land}</p>`;
  if(G.fern){const src=PROV_DEF.map((d,i)=>i).filter(i=>feat(i).dep.some(d=>deps.includes(d)));h+=`<p>Fernware, sie wächst nur in ${src.map(i=>esc(PROV_DEF[i].name)).join(', ')||'fernen Ländern'}. Ein Markt dort steigert die Ernte.</p>`;}
  return h;}
function wrKauf(g){const f=S.player,F=S.fac[f],cur=impOf(f).filter(c=>c.g===g),auto=F.imp&&F.imp[g],L=procSuppliers(f,g);
  let h=cur.map(c=>`<div class="wrl"><span class="crest" style="${cst(c.from)}"></span><div><b>${esc(FACTIONS[c.from].name)}: ${zahl(c.amt)} je Runde</b><small>${zahl(c.pr)} Gold je Stück${c.last===0?', <span class="warnt">diese Runde nichts</span>':''}</small></div><button class="wrx" data-impstop="${c.id}">Kündigen</button></div>`).join('');
  if(auto)h+=`<p class="wrg">Diese Runde ${zahl(auto.amt)} von ${auto.from.map(x=>esc(FACTIONS[x].name)).join(', ')}, ohne Vertrag.</p>`;
  const R=L.filter(o=>!cur.some(c=>c.from===o.x)).slice(0,4);let erst=!cur.length;
  h+=R.map(o=>{const x=o.x,pr=impPrice(f,x,g),mx=Math.max(.5,Math.min(2,Math.floor(Math.max(o.sur,o.stock/6)*2)/2)),amts=[...new Set([Math.min(1,mx),mx])].filter(a=>a>=.5),haupt=o.ev.ok&&erst;if(haupt)erst=false;
    return`<div class="wrl lief"><span class="crest" style="${cst(x)}"></span><div><b>${esc(FACTIONS[x].name)}</b><small>${o.ev.ok?`${zahl(pr)} Gold je Stück, ${dip(f,x).trade?'Handelspartner':'ohne Abkommen'}`:esc(o.ev.why)}</small></div>${o.ev.ok?`<nav>${amts.map((a,i)=>`<button class="${haupt&&i===amts.length-1?'hkt':'wrb'}" data-impgo="${x}|${a}">${zahl(a)} je Runde · ${zahl(Math.round(a*pr))} Gold</button>`).join('')}</nav>`:''}</div>`;}).join('');
  if(!L.length)h+='<p>Kein bekanntes Reich in Reichweite hat davon übrig.</p>';
  let noTr=null;try{noTr=L.find(o=>o.ev.ok&&!dip(f,o.x).trade&&tradeCount(f)<tradeSlots(f)&&tradeEval(o.x,f).ok);}catch(e){}
  if(noTr)h+=`<p>Mit einem Handelsabkommen liefert ${esc(FACTIONS[noTr.x].name)} billiger und mehr.</p><button class="wrb" data-procdip="${noTr.x}">Zur Diplomatie</button>`;
  return h;}
function wrHolen(g){const f=S.player,F=S.fac[f],deps=Object.keys(DEPOSITS).filter(k=>DEPOSITS[k].g===g),fremd=PROV_DEF.map((d,i)=>i).filter(i=>isAct(i)&&isKnown(i)&&S.prov[i].owner!==f&&feat(i).dep.some(d=>deps.includes(d))).slice(0,4),kn=kontNamen(f,g),nutz=ECO_CHAINS.filter(c=>c.ins.includes(g));
  let h=fremd.map(i=>{const o=S.prov[i].owner;return`<button class="wrz" data-wr="ort:${i}"><span><i class="crest" style="${cst(o)}"></i>${esc(PROV_DEF[i].city)}</span><small>${o==='frei'?'Frei':esc(FACTIONS[o].name)}</small></button>`;}).join('')||'<p>Kein bekannter Ort in fremder Hand hat diese Ware im Boden.</p>';
  if(nutz.length)h+=`<p class="wrk">Gebraucht für ${nutz.map(c=>esc(GOODS[c.out].n)).join(', ')}.</p>`;if(kn)h+=`<p class="wrk">In Übersee lagern: ${kn}.</p>`;
  if(g!=='edel'){const an=!!(F.hold&&F.hold[g]);h+=`<div class="wrh"><button class="wrb" data-wr="hort">${an?'Wieder verkaufen':'Horten statt verkaufen'}</button><small>${an?'Wird gehortet: doppeltes Lager, kein Verkauf.':'Überschuss über der Lagergrenze geht auf den Markt.'}</small></div>`;}
  return h;}
function wrHtml(g){const f=S.player,F=S.fac[f],E=F.eco||{prod:{},use:{}},G=GOODS[g],n=(E.prod[g]||0)-(E.use[g]||0),nd=empireNeeds(f).find(x=>x.g===g);
  return`${hofGrund(evImg('haendler','ware'+g))}<div class="fszk hfk wrk1">${gIcon(g,'gbig')}<div><h1>${esc(G.n)}</h1><p>Lager ${zahl((F.store||{})[g]||0)}, ${n>.05?`+${zahl(n)} je Runde`:n<-.05?`−${zahl(-n)} je Runde`:'gleichbleibend'}, Preis ${zahl(priceOf(g))} Gold.${nd?` <span class="warnt">Es fehlen ${zahl(nd.miss)} je Runde (${esc(nd.why.join(', '))}).</span>`:''}</p></div></div>
   <div class="wr3">${[['Selbst herstellen',wrSelbst],['Einkaufen',wrKauf],['Holen und halten',wrHolen]].map(([t,fn])=>`<section class="hfbox"><h2>${t}</h2><div>${fn(g)}</div></section>`).join('')}</div>`;}
function szWare(g){if(!GOODS[g])return;const gleich=SZ.auf&&SZ.el.classList.contains('wrsz')&&WR_G===g,top=gleich?[...SZ.el.querySelectorAll('.wr3 section>div')].map(e=>e.scrollTop):[];WR_G=g;closeModal();
  hofUnter('ware:'+g,'wrsz',wrHtml(g),()=>szWare(g));if(gleich)SZ.el.querySelectorAll('.wr3 section>div').forEach((e,i)=>e.scrollTop=top[i]||0);}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('wrsz'))return;const b=e.target.closest('button');if(!b||b.disabled||b.matches('.szx'))return;const D=b.dataset,g=WR_G;AUDIO.sfx('click');
  if(D.impgo){const[x,a]=D.impgo.split('|');if(startImp(S.player,x,g,+a)){AUDIO.sfx('coin');toast(`Liefervertrag mit ${FACTIONS[x].name}`);try{ratDone('procure',g);}catch(er){}renderTop();refresh();}szWare(g);}
  else if(D.impstop){stopImp(+D.impstop);refresh();szWare(g);}else if(D.procdip)openDiplomacy(D.procdip);
  else if(D.wr){const[k,x]=D.wr.split(':');if(k==='hort'){const F=S.fac[S.player];F.hold=F.hold||{};F.hold[g]=!F.hold[g];szWare(g);}else if(k==='bau')szStadt(+x);else{const pi=+x;if(S.prov[pi].owner===S.player)szStadt(pi);else{SZ.weg();RW=[];selProv(pi);focusProv(pi,8);}}}});
{const st=document.createElement('style');st.textContent=`
#szene .fszk.wrk1{justify-content:flex-start;gap:16px}.wrk1>.gbig,.wrk1>img,.wrk1>span{width:72px;height:72px;object-fit:contain;flex:none;filter:drop-shadow(0 8px 14px #000c)}
.wr3{position:absolute;left:var(--l);right:var(--r);top:116px;bottom:max(16px,env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:14px}.wr3>section{display:flex;flex-direction:column;min-height:0;padding:14px 16px}.wr3>section>div{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;display:flex;flex-direction:column;gap:8px}.wr3>section>div>*{flex:none}
.wr3 p{margin:0;font:500 16px/1.3 var(--ui-text);color:var(--ui-hell)}.wr3 .wrk{font-size:15px;color:var(--ui-beiwort)}.wr3 .wrg{color:var(--ui-gut)}
#szene .wr3 .wrz{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:46px;padding:0 12px;border-radius:8px;background:#ffffff0b;font:700 17px/1.2 var(--ui-titel)}.wrz b{color:var(--ui-gut)}.wrz small{font:500 14.5px var(--ui-text);color:var(--ui-beiwort)}.wrz .crest{display:inline-block;width:20px;height:25px;vertical-align:middle;margin-right:8px}
#szene .wr3 .wrb{min-height:46px;padding:6px 12px;text-align:center;border-radius:8px;border:1px solid var(--ui-bronze);font:700 16.5px/1.2 var(--ui-titel);color:var(--ui-gold)}#szene .wr3 .hkt{min-height:48px;font-size:17px}
.wrl{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px 10px;align-items:center;padding:8px 0;border-bottom:1px solid #e8c98a26}.wrl .crest{width:28px;height:34px}.wrl b{display:block;font:700 17.5px/1.15 var(--ui-titel)}.wrl small{display:block;font:500 14.5px/1.2 var(--ui-text);color:var(--ui-beiwort)}.wrl>nav{grid-column:1/-1;display:flex;flex-direction:column;gap:6px}#szene .wrl .wrx{min-height:44px;padding:0 8px;font:700 16px/44px var(--ui-titel);color:var(--ui-gefahr)}
.wrh{margin-top:auto;display:flex;flex-direction:column;gap:5px}.wrh small{font:500 14.5px/1.2 var(--ui-text);color:var(--ui-beiwort);text-align:center}
body.kp #szene.wrsz{overflow-y:auto}body.kp .wr3{position:static;grid-template-columns:1fr;margin:80px var(--l) 12px}body.kp .wr3>section>div{overflow:visible}`;document.head.appendChild(st);}
