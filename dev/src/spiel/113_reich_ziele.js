/* ===================== Ziele als Schauplatz (31.12., UI-Konzept Etappe 3) =====================
   Erst, worauf die Partie hinausläuft (Herrschaft, Kultur, Ambition), darunter Kapitel, Krisen und der eigene Weg. Die zweite Seite
   „Diese Zeit“ trägt, was vorher nur im Reich-Fenster stand: Epochensystem, Reformen, Titel, Erzfeind und Aufsteiger. */
const ZL={s:'ziele',von:false};
const zlTr=fn=>{try{return fn()||'';}catch(e){console.warn('Ziele',e);return'';}};
// Altes HTML in Kästen teilen: jede Zwischenüberschrift beginnt einen
function zlKaesten(html){const d=document.createElement('div');d.innerHTML=html;const out=[];let s=null;for(const k of[...d.childNodes]){if(k.nodeType===3&&!k.textContent.trim())continue;if(k.nodeName==='H3'||!s){s=document.createElement('section');s.className='hfbox';out.push(s);}s.appendChild(k);}return out.map(x=>x.outerHTML).join('');}
function zlKapitel(){const d=document.createElement('div');d.innerHTML=zlTr(victoryHtml);for(const h of[...d.querySelectorAll('h3')]){const t=h.textContent;if(t==='Siegbedingungen'){let n=h.nextElementSibling;while(n&&n.matches('.vrow,p.note')){const w=n.nextElementSibling;n.remove();n=w;}h.remove();}else if(t==='Ambition dieser Zeit'||t==='Errungene Titel'){h.nextElementSibling?.remove();h.remove();}}return d.innerHTML;}
function zlZiel(i,t,v,max,unter){return`<section class="zlz"><i class="vic">${SIEG(i)}</i><div><h2>${t}</h2><b>${zahl(v)} <small>von ${zahl(max)}</small></b><span class="zlb"><u style="width:${Math.round(clamp(v/max*100,0,100))}%"></u></span><p>${unter}</p></div></section>`;}
function zlSeite(){const f=S.player,n=provsOf(f).length,last=ep()===EPOCHS.length-1,c=Math.floor(S.culture[f]||0),amb=zlTr(()=>AMBI.an()?amZiele():'');
  const rest=zlKaesten(zlKapitel()+zlTr(modsHtml)+((S.hist||[]).length>=6?zlTr(chronicleHtml).replace('Chronik · Provinzen je Reich','Dein Weg'):'')+zlTr(partieInfoHtml));
  return`<div class="zlzz">${zlZiel('prov','Herrschaft',n,winTarget(),`Orte unter deiner Hand.${last?'':' Zählt im Napoleonischen Zeitalter.'}`)}${zlZiel('gb','Kultur',c,VIC_CULT,`+${zahl(culturePerTurn(f))} je Runde`)}</div>
   ${S.victory?`<section class="hfbox"><h2>Sieg errungen: ${esc(S.victory)}</h2></section>`:''}${amb?zlKaesten(amb):''}${rest}`;}
function zlZeit(){const L=[nemCardHtml,riserCardHtml,epSysHtml,reformsHtml,titlesHtml,oasHtml,amkHtml].map(fn=>zlTr(fn)).filter(Boolean);
  return L.map(h=>`<section class="hfbox">${h}</section>`).join('')||'<section class="hfbox"><p>Diese Zeit kennt keine eigenen Regeln für dein Reich.</p></section>';}
function zlHtml(){const zeit=ZL.s==='zeit';
  return`${hofGrund(zeit?evImg('gelehrte','zeit'):evImg('triumph','ziele'))}${hofKopfzeile(zeit?esc(EPOCHS[ep()].name):'Worauf dein Reich hinausläuft',zeit?'Was diese Zeit ausmacht und was du jetzt tun kannst':'Ein Sieg reicht: Herrschaft oder Kultur. Du kannst danach weiterspielen.')}
   <nav class="zln">${[['ziele','Ziele'],['zeit','Diese Zeit']].map(([k,t])=>`<button data-zl="${k}"${ZL.s===k?' class="an"':''}>${t}</button>`).join('')}</nav>
   <div class="hfroll zlr${zeit?' zeit':''}">${zeit?zlZeit():zlSeite()}</div>`;}
function zlVerdrahten(){if(ZL.s!=='zeit')return;try{epSysWire();}catch(e){console.warn('Zeit',e);}try{amkWire();}catch(e){console.warn('Amerika',e);}}
function szZiele(s){ZL.s=s||'ziele';ZL.von=false;const gleich=SZ.auf&&SZ.el.classList.contains('zlsz'),alt=gleich&&SZ.el.querySelector('.zlr'),top=alt&&alt.classList.contains('zeit')===(ZL.s==='zeit')?alt.scrollTop:0;
  if(SZ.auf&&SZ.el.classList.contains('karte'))SZ.weg();closeModal();const k=ZL.s;hofUnter('ziele:'+k,'zlsz',zlHtml(),()=>szZiele(k));SZ.el.querySelector('.zlr').scrollTop=top;zlVerdrahten();}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('zlsz'))return;const b=e.target.closest('button');if(!b||b.disabled||b.matches('.szx'))return;const D=b.dataset;
  if(D.zl){AUDIO.sfx('click');szZiele(D.zl);return;}ZL.von=ZL.s==='zeit';
  if(D.amauf!=null){AUDIO.sfx('click');SZ.weg();zeigWahl(()=>szZiele());}
  else if(D.nemopen!=null){AUDIO.sfx('click');openNemesis();}else if(D.riseopen){AUDIO.sfx('click');openRiser(D.riseopen);}
  else if(D.sankin)confirmAct('Sankin-kōtai erlassen?',`Kostet ${sankinCost()} Gold. 20 Runden lang steigt die Treue der Daimyō stark.`,'Erlassen',()=>{if(sankinIssue(S.player))AUDIO.sfx('click');renderTop();refresh();szZiele('zeit');},()=>szZiele('zeit'),'oa_jp_ev_sankin');
  else if(D.refnach){const[ee,id]=D.refnach.split(':'),c=refCost();if(S.fac[S.player].gold<c)return;confirmAct('Reform nachholen?',`Kostet ${c} Gold.`,'Einführen',()=>{if(S.fac[S.player].gold<c)return;S.fac[S.player].gold-=c;takeReform(S.player,+ee,id);AUDIO.sfx('tech');renderTop();szZiele('zeit');},()=>szZiele('zeit'));}});
// Fenster, die nach einer Handlung „zurück zum Reich“ wollen, landen wieder auf der Seite; „ziel“ öffnet Ziele, alles andere die Karte
{const _o=openOverview;openOverview=function(tab){if(!hofNeu()||NAV_TAB||NAV_BACKING)return _o.apply(this,arguments);
  if(tab==='ziel'||tab==='ziele'){szZiele();return;}if(!tab&&(ZL.von||SZ.auf&&SZ.el.classList.contains('zlsz'))){szZiele(ZL.s);return;}
  if(tab&&tab!=='ueb'&&tab!=='reg')return _o.apply(this,arguments);szReich();};}
LST.el.addEventListener('click',()=>{ZL.von=false;},true);
{const st=document.createElement('style');st.textContent=`
.zln{position:absolute;right:calc(var(--r) + 72px);top:20px;display:flex;gap:6px}#szene .zln button{min-height:48px;padding:0 14px;font:700 20px/48px var(--ui-titel);color:#b3a586;text-shadow:0 1px 6px #000}#szene .zln button.an{color:var(--ui-gold-hell);box-shadow:inset 0 -3px var(--ui-gold-hell)}
.hfroll.zlr{display:block;columns:2;column-gap:14px}.zlr>*{break-inside:avoid;margin-bottom:12px}.zlr>.zlzz{column-span:all;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.zlz{box-sizing:border-box;display:grid;grid-template-columns:104px 1fr;gap:18px;align-items:center;padding:22px 24px;border-radius:var(--ui-radius);background:linear-gradient(#1d1812ee,#14100cf6);border:1px solid #e8c98a40;box-shadow:0 10px 26px #0009}
.zlz>.vic{display:grid;place-items:center;width:104px;height:104px;border-radius:50%;background:radial-gradient(circle at 50% 32%,#3a3022,#15110b 72%);border:3px solid var(--ui-bronze)}.zlz .vic svg{width:66px;height:66px}
.zlz h2{font:700 24px/1.1 var(--ui-titel)!important}.zlz b{display:block;font:700 46px/1.05 var(--ui-titel);color:var(--ui-gold-hell)}.zlz b small{font:500 20px var(--ui-text);color:var(--ui-beiwort)}.zlb{display:block;height:11px;border-radius:6px;background:#ffffff1c;overflow:hidden;margin:6px 0}.zlb u{display:block;height:100%;background:var(--ui-bronze)}.zlz p{font:500 15.5px/1.25 var(--ui-text);color:var(--ui-hell)}
.zlr .hfbox h3{font:700 21px/1.15 var(--ui-titel)!important;color:var(--ui-gold)!important;margin:0 0 8px!important}.zlr .hfbox{font-size:16.5px;overflow:hidden}.zlr .hfbox p{color:var(--ui-hell)}.zlr small,.zlr .note,.zlr .muted{color:var(--ui-beiwort);font-size:15px}.zlr svg:not(.kapl svg):not(.vic svg){max-width:100%;height:auto}.zlr img{max-width:100%}
#szene .zlr .btn,#szene .zlr [data-nemopen],#szene .zlr [data-riseopen]{all:unset;box-sizing:border-box;cursor:pointer;display:block;min-height:46px;width:100%;margin:6px 0 2px;padding:10px 16px;border-radius:8px;border:1px solid var(--ui-bronze);font:700 17px/1.3 var(--ui-titel);color:var(--ui-gold);text-align:left}#szene .zlr .btn.primary{background:#c79a4c2e;color:var(--ui-gold-hell)}#szene .zlr .btn[disabled]{opacity:.45;cursor:default}
.zlr .nemcard{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;align-items:center}#szene .zlr .nemcard>.btn{grid-column:1/-1;text-align:center}.zlr .amz{display:flex;gap:14px}.zlr .amz>i{flex:none;width:110px;height:120px;border-radius:8px;background:center/cover}.zlr .amz>div{min-width:0}
body.kp .zln{right:60px;top:8px}body.kp .hfroll.zlr{columns:1}body.kp .zlr>.zlzz{grid-template-columns:1fr}`;document.head.appendChild(st);}
