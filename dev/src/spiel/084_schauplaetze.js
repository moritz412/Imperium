/* ===================== Schauplätze (v290, Oberflächenkonzept 23.12., von Moritz freigegeben: Forschung und Reich) =====================
   Neue Oberfläche in eigener Wurzel #szene mit eigenem Stil, unabhängig von den alten Fenstern. Regel: Was hier neu entsteht, ersetzt das Alte auf iPad und PC ganz.
   Handy quer (Klasse kp am body, v463): dieselben Schauplätze und dieselbe Leiste, Anordnung im Stil „Handy quer“ ganz unten. Hochkant und kleine Fenster darüber bleiben beim alten Fenster. */
const KP=()=>KPMQ.matches;   // KPMQ: „Telefon quer“ von oben (ab 640 breit, unter 600 hoch)
{const k=()=>document.body.classList.toggle('kp',KPMQ.matches);k();addEventListener('resize',k);(KPMQ.addEventListener?f=>KPMQ.addEventListener('change',f):f=>KPMQ.addListener(f))(()=>{k();try{if(S){if(!SZ.ok())SZ.weg();refresh();}}catch(e){console.warn('Handy',e);}});}
const SZ=(()=>{const el=document.createElement('div');el.id='szene';el.hidden=true;document.body.appendChild(el);
  const st=document.createElement('style');st.textContent=`
#szene{position:fixed;inset:0;z-index:58;color:#f3ead6;font:500 17px/1.3 'Alegreya Sans',sans-serif;overflow:hidden;--r:max(26px,env(safe-area-inset-right));--l:max(34px,env(safe-area-inset-left));animation:szan .22s ease-out}
#szene[hidden]{display:none!important}@keyframes szan{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){#szene{animation:none}}
#szene *{box-sizing:border-box}#szene button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}#szene button:focus-visible{outline:2px solid #ffdf9a;outline-offset:3px}
#szene h1{font:700 clamp(30px,4.6vh,40px)/1 Alegreya,serif;margin:0;color:#f3ead6;text-shadow:0 2px 14px #000a;letter-spacing:0;text-transform:none}#szene h2{font:700 25px/1.1 Alegreya,serif;margin:0;color:#f3ead6;letter-spacing:0;text-transform:none}#szene h3{font:700 18px/1.15 Alegreya,serif;margin:0;color:#e9c277;letter-spacing:0;text-transform:none}#szene p{margin:0}
.szbg,.szv{position:absolute;inset:0;background-size:cover;background-position:60% 30%;pointer-events:none}
#szene h1:before,#szene h2:before,#szene h3:before,#szene h1:after,#szene h2:after,.fszd h3:after,.stz1 h3:after,.stu h2:after{display:none!important;content:none!important}.szm{color:#cbbd9f}#szene .szg{background:linear-gradient(180deg,#1d1812f0,#14100cf5);border:1px solid #e8c98a2e;border-radius:10px;box-shadow:0 14px 40px #0009,inset 0 1px 0 #ffffff12}
#szene .szx{position:absolute;right:var(--r);top:18px;width:48px;height:48px;border-radius:50%;background:#1a1510e6;border:1px solid #e8c98a55;display:grid;place-items:center;font:24px/1 sans-serif;color:#f3ead6;z-index:5}
#szene .szc{display:flex;align-items:center;justify-content:center;min-height:54px;padding:8px 16px;border-radius:8px;background:linear-gradient(#c79a4c,#9a6f2c);color:#1c1408;font:700 19px/1.1 Alegreya,serif;text-align:center;box-shadow:inset 0 1px 0 #ffe9b8aa,0 6px 18px #0007;width:100%}#szene .szc:active{filter:brightness(.88)}#szene .szc[disabled]{background:#ffffff12;color:#cbbd9f;box-shadow:none;cursor:default}
/* Forschung */
.fsz{--c:clamp(44px,6.7vh,62px)}.fszk{position:absolute;left:var(--l);top:22px;right:calc(var(--r) + 70px);display:flex;align-items:flex-end;gap:26px}
.fsz .fszk{gap:18px}#szene.fsz .fszk h1{white-space:nowrap;font-size:clamp(23px,2.7vw,37px)}#szene.fsz .fszk p{white-space:nowrap;font-size:clamp(14px,1.45vw,18px)!important}.fsz .fszk>.ft{flex:none}@media(max-width:1240px) and (min-width:900px){#szene.fsz .fsze button{padding:0 9px;font-size:15px}#szene.fsz .fszk>.ft i{width:44px!important;height:44px!important}}.fsze{display:flex;gap:4px;margin-left:auto}#szene .fsze button{height:44px;padding:0 13px;font:700 16px/44px Alegreya,serif;color:#cbbd9f;border-bottom:2px solid #0000}#szene .fsze button.an{color:#ffdf9a;border-color:#ffdf9a}
.fszr{position:absolute;left:var(--l);right:calc(var(--r) + 346px);top:98px;bottom:16px;display:grid;grid-template-rows:repeat(3,minmax(0,1fr));gap:4px}
.fszr>section{min-height:0;display:flex;flex-direction:column}.fszr h3{display:flex;align-items:center;gap:12px;height:24px}.fszr h3:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#e9c27766,#0000)}
.fszg{flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));position:relative}
#szene .ft{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-width:0;height:100%}
.ft i{position:relative;z-index:1;display:block;width:var(--c);height:var(--c);border-radius:50%;background:#2a2319 center/cover;border:3px solid #6f6350;box-shadow:0 5px 14px #000a;flex:none}
.ft b{font:700 15.5px/1.1 Alegreya,serif;margin-top:5px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ft small{font-size:13.5px;line-height:15px;height:15px;color:#cbbd9f;white-space:nowrap}
.ft.zwei b{white-space:normal;overflow:visible;height:17px;font-size:14.5px;line-height:1;width:max-content;max-width:min(100%,128px);text-wrap:balance}.ft.zwei small{transform:translateY(13px);font-size:12.5px}
.ft.da i{border-color:#c79a4c;filter:sepia(.4) brightness(.72)}.ft.da:after{content:'';position:absolute;z-index:2;left:calc(50% + var(--c)*.2);top:calc(50% + var(--c)*.12 - 10px);width:22px;height:22px;border-radius:50%;background:#c79a4c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231c1408' stroke-width='3.4'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/17px no-repeat}
.ft.zu i,.ft.aus i{filter:grayscale(.85) brightness(.55)}.ft.zu b,.ft.aus b,.ft.zu small,.ft.aus small{opacity:.62}.ft.aus b{text-decoration:line-through;text-decoration-thickness:1px}
.ft.frei i{border-color:#e9c277}.ft.lauf i{border-color:#a9d07f;box-shadow:0 0 0 4px #a9d07f2e,0 5px 14px #000a}.ft.wahl i{border-color:#ffdf9a;box-shadow:0 0 0 4px #ffdf9a40,0 0 24px #ffcf6a88}
.ft.k:not(:first-child):before{content:'';position:absolute;right:calc(50% + var(--c)/2);left:calc(-50% + var(--c)/2);top:calc(50% - 13px);height:2px;background:#e9c27755}
.ft.od:before{content:'oder';position:absolute;left:0;top:calc(50% - 13px);transform:translate(-50%,-50%);font:italic 500 15px Alegreya,serif;color:#e9c277}
.fszd{position:absolute;right:var(--r);top:98px;bottom:26px;width:320px;overflow:hidden;display:flex;flex-direction:column}.fszd .bi{flex:0 1 31%;min-height:110px;background:center 35%/cover;-webkit-mask:linear-gradient(#000 60%,#0000);mask:linear-gradient(#000 60%,#0000)}
.fszd .in{padding:0 20px;margin-top:-16px;flex:1;overflow:auto;display:flex;flex-direction:column;gap:12px;scrollbar-width:none;position:relative}.fszd .in h2{font-size:28px}.fszd .in p{font-size:17px}.fszd footer{padding:12px 20px 20px}
.fszo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fszo div{text-align:center;font:700 15px/1.15 Alegreya,serif}.fszo img{display:block;height:70px;max-width:100%;object-fit:contain;margin:0 auto 4px;border-radius:6px}
.fszp{height:6px;border-radius:3px;background:#ffffff22;overflow:hidden}.fszp i{display:block;height:100%;background:#a9d07f}
/* Reich: die Karte selbst ist die Übersicht */
#szene.karte{pointer-events:none;background:linear-gradient(#0d0a07b0 0,#0d0a0700 16%,#0d0a0700 52%,#0d0a07e8 82%)}#szene.karte button,#szene.karte .szg{pointer-events:auto}
body.szkarte #top,body.szkarte #top *,body.szkarte #modeBtn,body.szkarte #modePop,body.szkarte #rail,body.szkarte #sheet,body.szkarte #todo,body.szkarte #endBtn,body.szkarte #endMed,body.szkarte #cmdbub,body.szkarte #jwCard,body.szkarte .achip,body.szkarte .plabel,body.szkarte #thSel,body.szkarte #legend,body.szkarte #hint,body.szkarte #undoBub{visibility:hidden!important}
.rszk{position:absolute;left:var(--l);top:20px}.rszl{position:absolute;left:var(--l);top:104px;display:flex;flex-direction:column;gap:9px}
#szene .rszl button{width:156px;height:52px;display:flex;align-items:center;gap:10px;padding:0 16px;font:700 18px Alegreya,serif;border-radius:8px}#szene .rszl button.an{background:linear-gradient(#c79a4c,#9a6f2c);color:#1c1408}
#szene .rszo{position:absolute;left:0;top:0;padding:8px 14px 9px;text-align:center;white-space:nowrap;border-radius:8px;border:1px solid color-mix(in srgb,var(--f) 70%,#0000);will-change:transform}#szene .rszo b{display:block;font:700 18px/1.15 Alegreya,serif}#szene .rszo small{font-size:15px;color:var(--f)}#szene .rszo:after{content:'';position:absolute;left:50%;top:100%;width:2px;height:20px;background:var(--f)}#szene .rszo.an{box-shadow:0 0 0 2px var(--f),0 10px 30px #000a}
.rszu{position:absolute;left:var(--l);right:var(--r);bottom:max(24px,env(safe-area-inset-bottom))}.rszu header{display:flex;align-items:baseline;gap:18px;margin-bottom:11px}.rszu header h2{text-shadow:0 2px 10px #000}#szene .rszu header button{font:700 17px/44px Alegreya,serif;color:#e9c277;padding:0 4px}
.rszg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}#szene .rszg button{position:relative;height:clamp(130px,20vh,172px);overflow:hidden;background-size:cover;background-position:50% 30%;background-origin:border-box}#szene .rszg button:before{content:'';position:absolute;inset:0;background:linear-gradient(#0d0a0700 18%,#0d0a07f2 78%)}.rszg span{position:absolute;left:15px;right:15px;bottom:13px}.rszg b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font:700 19.5px/1.14 Alegreya,serif}.rszg small{display:block;font-size:15.5px;line-height:1.2;color:#cbbd9f;margin-top:3px}
.rszr{position:absolute;right:calc(var(--r) + 66px);top:18px;display:flex;gap:4px}#szene .rszr button{height:48px;padding:0 13px;font:700 17px/48px Alegreya,serif;color:#f3ead6;text-shadow:0 1px 6px #000,0 0 12px #000}`;document.head.appendChild(st);
  let zu=null;
  return{el,ok:()=>innerWidth>=960&&innerHeight>=620||KP(),get auf(){return!el.hidden;},
    zeigen(cls,html,beim){if(el.className!==(cls||''))el.scrollTop=0;el.className=cls||'';el.innerHTML=html+'<button class="szx" data-szx aria-label="Schließen">✕</button>';el.hidden=false;zu=beim||null;},
    weg(){if(el.hidden)return;el.hidden=true;el.innerHTML='';const f=zu;zu=null;if(f)try{f();}catch(e){console.warn('Szene',e);}}};})();
SZ.el.addEventListener('click',e=>{if(e.target.closest('[data-szx]')){AUDIO.sfx('click');SZ.weg();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SZ.auf){e.stopPropagation();SZ.weg();}},true);
{const _m=showModal;showModal=function(){if(SZ.auf)SZ.weg();return _m.apply(this,arguments);};}
{const _e=endTurn;endTurn=function(){SZ.weg();return _e.apply(this,arguments);};}

// ---------- Forschung: die ganze Epoche auf einem Blick, links die Wege, rechts das gewählte Thema ----------
let FSZ={e:null,id:null};
const fszZeit=(f,t)=>{const F=S.fac[f],c=t.rep&&typeof repCost==='function'?repCost(f,t.br):tCost(f,t),v=F.res&&F.res.id===t.id?F.res.prog:F.saved[t.id]||0;return Math.max(1,Math.ceil((c-v)/Math.max(.1,researchRate(f))));};
const fszR=n=>n===1?'1 Runde':n+' Runden',fszS=(f,t)=>t.rep?(S.fac[f].res&&S.fac[f].res.id===t.id?'lauf':'frei'):hasTech(f,t.id)?'da':S.fac[f].res&&S.fac[f].res.id===t.id?'lauf':techExcl(f,t)?'aus':techAvail(f,t)?'frei':'zu';
function fszBild(f,t){const V=t.unit&&VARIANTS[t.unit];if(V){const m=/src="([^"]+)"/.exec(uImg(f,V.role,clamp(t.ep||0,0,4),V.n,true)||'');if(m)return m[1];}if(t.rep)return`img/r_${['mil','eco','cul'][t.br]}_e${ep()}.webp`;return RIMG(t);}
function fszZelle(f,t,kl){const s=fszS(f,t);return`<button class="ft ${s}${FSZ.id===t.id?' wahl':''}${kl?' '+kl:''}${(t.rep?t.name:tName(f,t)).length>17?' zwei':''}" data-ft="${t.id}"><i style="background-image:url('${fszBild(f,t)}')${PKU['tk_'+t.id]||t.unit||t.reg?'':`;background-size:260%;background-position:${[...t.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%100}% ${35+[...t.id].reduce((a,c)=>a*17+c.charCodeAt(0)>>>0,3)%40}%`}${t.unit?';background-size:112%;background-color:#4a3c27':''}"></i><b>${esc(t.rep?t.name:tName(f,t))}</b><small>${s==='frei'||s==='lauf'?fszR(fszZeit(f,t)):''}</small>${blzMarke(f,t,s)}</button>`;}
function fszText(f,t){let d=String(t.desc||t.d||'');if(TDESC_WELT[t.id]&&techRegion(f)!=='eu'){const m=/(?:^|\. )((?:[^.]*?)[+−]\d.*)$/.exec(d);d=TDESC_WELT[t.id]+' '+(m?m[1]:'');}d=d.replace(/^(Neue Einheit: [^.]*\.|Doktrin:|Wahl:|Zeitalterwende:)\s*/,'').replace(/Schaltet [^.]*frei\.|Öffnet [^.]*\./g,'').replace(/Erst damit kann [^.]*\./,'').trim();return d;}
function fszDetail(f){const t=TECH_BY[FSZ.id]||REP.find(r=>r.id===FSZ.id);if(!t)return'';const F=S.fac[f],s=fszS(f,t),V=t.unit&&VARIANTS[t.unit],O=[];
  if(!t.rep)for(const[k,l]of truAn(f)?truFuer(t).filter(x=>x[2]===ep()||x[2]===(t.ep||0)&&ep()<x[2]):[])O.push([X3.bau(k),`${bName(k)} ${roman(l)}`]);
  if(V){const b=uImg(f,V.role,ep(),V.n,true),m=/src="([^"]+)"/.exec(b);O.push([m&&m[1],V.n]);}
  {const m=/Schaltet (.+?) (I{2,3}) frei/.exec(t.desc||'');if(m){const k=BKEYS.find(x=>BUILDINGS[x].name===m[1]||bName(x)===m[1]);if(k&&!O.some(o=>o[1].startsWith(bName(k))))O.push([X3.bau(k),`${bName(k)} ${m[2]}`]);}}
  const D=t.rep||s==='da'?null:techDiff(f,t),eu=!t.rep&&EUR[t.id],hat=eu&&F.eur&&F.eur[t.id],geg=t.ex&&TECH_BY[t.ex];
  const N=t.wende?wendeNeed(f,t):null,grund=s==='zu'?String(techWhy(f,t)||'').trim():s==='aus'&&geg?`${tName(f,geg)} ist gewählt, damit entfällt dieser Weg.`:'';
  const anz=t.rep&&typeof repLv==='function'?repLv(f,t.br):0;
  return`<div class="bi" style="background-image:url('${fszBild(f,t)}')"></div><div class="in"><h2>${esc(t.rep?`${t.name}${anz?' '+roman(anz+1):''}`:tName(f,t))}</h2><p class="szm">${esc(fszText(f,t))}</p>
   ${N?`<p>${N.have} von ${N.n} Fortschritten dieser Zeit sind geschafft.${N.per.some(x=>x<N.p)?` Je Bereich braucht es mindestens ${N.p}.`:''}</p>`:''}
   ${O.length?`<h3>Das öffnet</h3><div class="fszo">${O.slice(0,4).map(([b,n])=>`<div>${b?`<img src="${b}" alt="">`:''}${esc(n)}</div>`).join('')}</div>`:''}
   ${geg&&s!=='aus'&&s!=='da'?`<p class="szm">Entweder dies oder ${esc(tName(f,geg))}, ${t.doc?'für immer':'in dieser Epoche'}.</p>`:''}
   ${D&&D.n&&s!=='aus'?`<p class="szm">${esc(FACTIONS[D.who[0][0]].name)} kennt es schon, das macht es billiger.</p>`:''}
   ${blzDetail(f,t,s)}${grund?`<p style="color:#e9b08a">${esc(grund)}</p>`:''}
   ${s==='lauf'?`<div class="fszp"><i style="width:${Math.round(100*F.res.prog/Math.max(1,t.rep?repCost(f,t.br):tCost(f,t)))}%"></i></div>`:''}</div>
   <footer>${s==='da'?'<button class="szc" disabled>Ist bekannt</button>':s==='lauf'?`<button class="szc" disabled>Wird erforscht · noch ${fszR(fszZeit(f,t))}</button>`:`<button class="szc" data-fgo="${t.id}"${s==='frei'?'':' disabled'}>${s==='frei'?`Erforschen · ${fszR(fszZeit(f,t))}`:s==='aus'?'Nicht mehr möglich':'Noch nicht möglich'}</button>`}</footer>`;}
function fszWahl(f){const cur=S.fac[f].res;if(cur&&(TECH_BY[cur.id]||REP.some(r=>r.id===cur.id)))return cur.id;const r=Math.max(.1,researchRate(f)),L=TECHS.filter(t=>!t.rep&&techAvail(f,t)),w=t=>(t.wende?50:0)+(techOpens(t.id)>=2?6:0)+(S.fac[f].eur&&S.fac[f].eur[t.id]?8:0)+(t.ep===ep()?4:0)+(truAn(f)&&truFuer(t).length?3:0)-tCost(f,t)/r/20;L.sort((a,b)=>w(b)-w(a));return L.length?L[0].id:REP[0].id;}
function fszHtml(){const f=S.player,e=FSZ.e,E=ep(),I=TECH_BY['wende'+E],N=I&&wendeNeed(f,I),nx=EPOCHS[E+1];
  const eig=CUL_TECHS.filter(t=>(t.ep||0)<=E&&techCulOk(f,t)&&(techAvail(f,t)||hasTech(f,t.id)||fszS(f,t)==='zu')),alt=TECHS.filter(t=>!t.reg&&!t.rep&&!t.wende&&(t.ep||0)<E&&(techAvail(f,t)||S.fac[f].res&&S.fac[f].res.id===t.id)&&!(t.unit&&VARIANTS[t.unit]&&VARIANTS[t.unit].g&&!VARIANTS[t.unit].g.includes(facCul(f)))).slice(0,36),T=[[E,EPOCHS[E].name]];if(alt.length)T.push(['alt','Früheres']);if(eig.length)T.push(['eig','Eigenes Wissen']);T.push(['rep','Vertiefen']);
  let R='';
  if(typeof e==='number'){const G=['Heer','Land und Handel','Geist und Staat'];R=[0,1,2].map(br=>{const L=TECHS.filter(t=>!t.rep&&!t.reg&&!t.wende&&(t.ep||0)===e&&t.br===br),ch=L.filter(t=>!t.unit&&!t.doc&&!t.wahl&&!t.xc).slice(0,4),w=L.filter(t=>t.wahl).slice(0,2),d=L.filter(t=>t.doc).slice(0,2),s=L.filter(t=>!ch.includes(t)&&!w.includes(t)&&!d.includes(t)).slice(0,4);
      const leer=n=>'<span></span>'.repeat(Math.max(0,n)),P=X=>X.map((t,i)=>fszZelle(f,t,i?'od':'')).join('');return`<section><h3>${G[br]}</h3><div class="fszg">${ch.map(t=>fszZelle(f,t,'k')).join('')}${leer(4-ch.length)}${P(w)}${leer(2-w.length)}${s.map(t=>fszZelle(f,t)).join('')}${leer(4-s.length)}${P(d)}${leer(2-d.length)}</div></section>`;}).join('');}
  else{const L=e==='eig'?eig:e==='alt'?alt:REP.map(r=>TECH_BY[r.id]);R=`<section style="grid-row:1/4"><h3>${e==='eig'?'Was nur dein Volk weiß':e==='alt'?'Aus früheren Zeiten nachholen':'Bekanntes weiter vertiefen, beliebig oft'}</h3><div class="fszg" style="grid-template-rows:repeat(${Math.max(4,Math.ceil(L.length/6))},minmax(0,1fr))">${L.map(t=>fszZelle(f,t)).join('')}</div></section>`;}
  const W=I&&!hasTech(f,I.id),X=epochState();
  return`<div class="szbg" style="background-image:url('${weltBg(evImg('gelehrte','fz'),1)}')"></div><div class="szv" style="background:linear-gradient(90deg,#0d0a07ea,#0d0a07c4 62%,#0d0a0780),linear-gradient(0deg,#0d0a07d0,#0d0a0700 45%)"></div>
   <div class="fszk"><div><h1>Was sollen sie erforschen?</h1><p class="szm" style="margin-top:7px;font-size:18px">${S.epGo?'Die neue Epoche beginnt mit dem Ende dieser Runde.':nx&&N?(W&&N.ok||X&&X.cond?`${esc(nx.name)} steht bevor.`:hasTech(f,I.id)?`Der Weg zu „${esc(nx.name)}“ ist frei.`:`Noch ${Math.max(1,N.n-N.have)} ${N.n-N.have<=1?'Fortschritt':'Fortschritte'} bis „${esc(nx.name)}“`):esc(EPOCHS[E].name)}</p></div>${I?`<button class="ft ${fszS(f,I)}${FSZ.id===I.id?' wahl':''}" data-ft="${I.id}" style="height:auto;flex-direction:row;gap:10px;text-align:left"><i style="background-image:url('${fszBild(f,I)}');width:54px;height:54px"></i><span><b style="display:block;margin:0">${esc(tName(f,I))}</b><small>${hasTech(f,I.id)?'geschafft':'das Tor zur neuen Zeit'}</small></span></button>`:''}
   <nav class="fsze">${T.map(([k,n])=>`<button data-fe="${k}"${k===e?' class="an"':''}>${esc(n)}</button>`).join('')}</nav></div>
   <div class="fszr">${R}</div>${e===E?blzLeiste(f):''}<aside class="szg fszd">${fszDetail(f)}</aside>`;}
function szForschung(id){const f=S.player;closeModal();if(!PKST.pk_tk)pkLoad('pk_tk').then(()=>{if(SZ.auf&&SZ.el.classList.contains('fsz'))szForschung(FSZ.id);}).catch(()=>{});
  const t0=id&&(TECH_BY[id]||REP.find(r=>r.id===id));FSZ.id=t0?t0.id:fszWahl(f);const t=TECH_BY[FSZ.id];FSZ.e=!t?'rep':t.reg?'eig':t.wende||(t.ep||0)>=ep()?ep():'alt';SZ.zeigen('fsz',fszHtml());}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('fsz'))return;const f=S.player,b=e.target.closest('[data-ft],[data-fe],[data-fgo]');if(!b||b.disabled)return;
  if(b.dataset.ft){FSZ.id=b.dataset.ft;AUDIO.sfx('click');SZ.el.querySelectorAll('.ft').forEach(x=>x.classList.toggle('wahl',x.dataset.ft===FSZ.id));SZ.el.querySelector('.fszd').innerHTML=fszDetail(f);return;}
  if(b.dataset.fe!=null){FSZ.e=/^\d$/.test(b.dataset.fe)?+b.dataset.fe:b.dataset.fe;AUDIO.sfx('click');}
  if(b.dataset.fgo){setResearch(f,b.dataset.fgo);AUDIO.sfx('tech');renderTop();try{refresh();}catch(er){}SZ.weg();toast(`${(x=>x.rep?x.name:tName(f,x))(TECH_BY[b.dataset.fgo]||REP.find(r=>r.id===b.dataset.fgo))} wird erforscht`);return;}
  SZ.zeigen('fsz',fszHtml());});
{const _o=openResearch;openResearch=function(tab,sheet){if(!SZ.ok()||!S||S.mp)return _o.apply(this,arguments);szForschung(sheet||(TECH_BY[tab]?tab:null));};}

// ---------- Reich: Blick über die eigene Karte. Links die Frage, auf der Karte die Regionen, unten was den Herrscher braucht ----------
const RSZ={l:'ord',reg:null,alt:null};
const RSZ_L={ord:'Ordnung',sup:'Versorgung',mil:'Gefahr',rel:'Glaube'},RSZ_F={gut:'#a5cf80',mittel:'#e9c277',schlecht:'#e58a62'};
function rszLage(reg){const me=S.player,L=provsOf(me).filter(i=>PROV_DEF[i].reg===reg),l=RSZ.l;
  if(l==='ord'){let w=L[0],v=99;for(const i of L){const o=provOrder(i);if(o<v){v=o;w=i;}}return v<0?['schlecht',`${PROV_DEF[w].city} murrt`]:v<2?['mittel',`${PROV_DEF[w].city} ist unruhig`]:['gut','ruhig'];}
  if(l==='sup'){let w=null,v=9;for(const i of L){const s=S.prov[i].sup?S.prov[i].sup.s:1;if(s<v){v=s;w=i;}}return v<.5?['schlecht',`${PROV_DEF[w].city} fehlt es an Waren`]:v<.75?['mittel','knapp']:['gut','gut versorgt'];}
  if(l==='mil'){let w=null,v=0,g=false;for(const i of L){const t=threat(i,me),r=t/Math.max(1,provDefense(i));if(r>v){v=r;w=i;}if([...ADJ[i]].some(n=>{const o=S.prov[n].owner;return o!==me&&o!=='frei'&&atWar(me,o);}))g=true;}return v>1?['schlecht',`${PROV_DEF[w].city} ist in Gefahr`]:v>0||g?['mittel','Feinde an der Grenze']:['gut','sicher'];}
  const mr=facRel(me),fr=L.filter(i=>S.prov[i].rel&&S.prov[i].rel!==mr);return!fr.length?['gut',relName(mr)]:fr.length>L.length/2?['schlecht','fremder Glaube']:['mittel','gemischter Glaube'];}
const RSZ_B={unrest:'unrest',slots:'ernte',land:'ernte',kind:'ernte',res:'gelehrte',army:'feldherr',hof:'thron',pol:'aufruhr',gov:'talent',contract:'haendler',fuss:'haendler',posts:'haendler',zug:'wanderzug',inv:'wanderzug',coal:'aufruf',rise:'aufruf',ag:'verschwoerung',rep:'talent',need:'haendler',gold:'haendler',epfoc:'aufruhr',rebel:'revolt'},RSZ_O={marschall:'feldherr',schatzmeister:'haendler',kanzler:'haendler',statthalter:'ernte',priester:'predigt',gelehrter:'gelehrte'};
function rszKarten(){
  return(R=>{const F=ratListe();return F.concat(ratAlles().filter(x=>!F.some(y=>hzKey(y)===hzKey(x))));})().slice(0,4).map(x=>x.rat?{b:RSZ_O[ratSpeaker(S.player,x.rat.o).o]||'talent',t:x.rat.act&&x.rat.act.k==='res'?'Die Gelehrten sitzen untätig':String(x.rat.txt).split(/(?<=[a-zäöüß\d%])[.:] /)[0].replace(/\.$/,''),s:'Rat: '+offName(ratSpeaker(S.player,x.rat.o).o,S.player),go:()=>openRat()}:{b:RSZ_B[x.k]||'talent',t:(x.n!=null&&x.n!==''&&x.n!==1?x.n+' ':'')+x.t,s:x.fo||RAT_SUB[x.k]||'',go:()=>x.go(0)});}
function rszRegs(){const me=S.player,m={};for(const i of provsOf(me))(m[PROV_DEF[i].reg]=m[PROV_DEF[i].reg]||[]).push(i);return m;}
let RSZ_K=[];
function rszHtml(){const me=S.player,R=rszRegs(),D=dynOf(me),n=provsOf(me).length;RSZ_K=rszKarten();
  return`<div class="rszk"><h1>Dein Reich</h1><p class="szm" style="margin-top:6px;font-size:18px">${esc(FACTIONS[me].name)}, ${n} ${n===1?'Ort':'Orte'} in ${Object.keys(R).length} ${Object.keys(R).length===1?'Provinz':'Provinzen'}</p></div>
   <div class="rszl">${Object.keys(RSZ_L).map(k=>`<button class="szg${RSZ.l===k?' an':''}" data-rl="${k}">${RSZ_L[k]}</button>`).join('')}</div>
   <nav class="rszr"><button data-ro2="gouv">Statthalter</button><button data-ro2="ziel">Ziele</button></nav>
   ${Object.keys(R).map(r=>{const[f,t]=rszLage(r);return`<button class="szg rszo" data-rr="${r}" style="--f:${RSZ_F[f]};visibility:hidden"><b>${esc(REG[r].name)}</b><small>${esc(t)}</small></button>`;}).join('')}
   <div class="rszu"><header><h2>${RSZ_K.length?'Das braucht dich':'Alles ist geregelt'}</h2></header><div class="rszg">${RSZ_K.map((x,i)=>`<button class="szg" data-rk2="${i}" style="background-image:url('${evImg(x.b,x.t.length+'_'+x.b)}')"><span><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</span></button>`).join('')}</div></div>`;}
function rszLage3d(){if(!SZ.auf||!SZ.el.classList.contains('karte'))return;const R=rszRegs(),gelegt=[];camera.updateMatrixWorld();
  for(const el of SZ.el.querySelectorAll('.rszo')){const L=R[el.dataset.rr]||[];if(!L.length||PCENTER[L[0]].th!==CAM.th){el.style.visibility='hidden';continue;}let x=0,z=0;for(const i of L){x+=CAP[i].x;z+=CAP[i].z;}x/=L.length;z/=L.length;const v=new THREE.Vector3(x,groundAt(x,z)+.2,z).project(camera);
    if(v.z>1){el.style.visibility='hidden';continue;}const w=el.offsetWidth,h=el.offsetHeight;let px=(v.x+1)/2*innerWidth-w/2,py=(1-v.y)/2*innerHeight-h-20;if(px<(KP()?122:8)||px+w>innerWidth-8||py<(KP()?54:90)||py>innerHeight*(KP()?.62:.66)-(KP()?20:0)){el.style.visibility='hidden';continue;}
    for(let k=0;k<6;k++){const o=gelegt.find(g=>px<g[0]+g[2]+6&&px+w+6>g[0]&&py<g[1]+g[3]+6&&py+h+6>g[1]);if(!o)break;py=o[1]-h-8;}gelegt.push([px,py,w,h]);el.style.transform=`translate(${px.toFixed(0)}px,${py.toFixed(0)}px)`;el.style.visibility=!KP()&&px<210&&py<370?'hidden':'visible';}
  requestAnimationFrame(rszLage3d);}
function rszSicht(){const L=(RSZ.reg&&rszRegs()[RSZ.reg]||provsOf(S.player)).filter(i=>PCENTER[i].th===CAM.th);if(!L.length)return;const X=L.map(i=>CAP[i].x),Z=L.map(i=>CAP[i].z),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),g=Math.max((x1-x0)*.95,(z1-z0)*1.5);camTween={tx:(x0+x1)/2-(RSZ.reg?.2:.4),tz:(z0+z1)/2+Math.max(.8,g*.16),d:clamp(g+4.2,6,CAM.b.d1)};}
function szReich(reg){if(reg&&REG[reg]){szRegion(reg);return;}closeModal();const neu=!(SZ.auf&&SZ.el.classList.contains('karte'));if(neu){const c=capitalOf(S.player);if(c!=null&&PCENTER[c].th!==CAM.th)setTheater(PCENTER[c].th,true);RSZ.alt=MAPMODE;RSZ.l='ord';}RSZ.reg=null;
  UI.mode='idle';UI.sel=null;UI.army=null;refresh();if(MAPMODE!==RSZ.l)setMapMode(RSZ.l,true);document.body.classList.add('szkarte');
  SZ.zeigen('karte',rszHtml(),()=>{document.body.classList.remove('szkarte');setMapMode(RSZ.alt||'pol',true);refresh();});rszSicht();requestAnimationFrame(rszLage3d);}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('karte'))return;const b=e.target.closest('[data-rl],[data-rr],[data-ro2],[data-rk2]');if(!b)return;AUDIO.sfx('click');
  if(b.dataset.rl){RSZ.l=b.dataset.rl;setMapMode(RSZ.l,true);SZ.el.innerHTML=rszHtml()+'<button class="szx" data-szx aria-label="Schließen">✕</button>';return;}
  if(b.dataset.rr!=null){szRegion(b.dataset.rr);return;}
  if(b.dataset.ro2){const k=b.dataset.ro2;SZ.weg();if(k==='gouv')szGovListe();else szZiele();return;}
  const x=RSZ_K[+b.dataset.rk2];SZ.weg();if(x)x.go();});

