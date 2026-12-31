/* ===================== Region: Statthalter und Land auf einer Seite (31.12., UI-Konzept Etappe 3) =====================
   Ein Tipp auf die Region (Karte „Reich“, Leiste, Meldungen) führt hierher. Links der Statthalter, daneben die Bestimmung für das Land
   ringsum, unten die Orte. Ersetzt Regionsfenster, Fenster „Land ringsum“ und die Liste aller Regionen. Regeln unverändert. */
const RGN={reg:null,wahl:false};
const rgBild=(a,pi)=>bild3(LAND[a].k?LAND[a].bi:(pi!=null&&landKeys(pi,a)[0])||LAND[a].bi);
function rgStatthalter(reg){const f=S.player,G=govOf(f,reg),eigen=regOwn(f,reg).length;if(G)govMigrate(G);
  if(!eigen)return'';const K=G?govKopfM(G):null;if(K)hofKoepfe([],[K]);
  return`<aside class="rgg"><i>${G?hofImg(K):hofStuhl()}</i><h2>${G?esc(G.n):'Kein Statthalter'}</h2>
   <p>${G?`${esc(GOV_TR[G.t].n)}. ${peTw(`Treue ${Math.round(G.loy)}`,`Er ${peWorte(G.loy)}`)}, ${Math.round(G.pot||0)} Gold in der Kasse.`:'Er hält Ordnung, führt die Kasse der Provinz und berichtet dir.'}</p>
   ${G&&G.warn!=null?`<p class="warnt">Abfall droht in ${Math.max(0,G.warn-S.turn)} ${G.warn-S.turn===1?'Runde':'Runden'}.</p>`:''}
   <button class="${G?'hfl rgq':'hkt'}" data-rg="gov">${G?'Auftrag und Kasse':'Statthalter ernennen'}</button>${eroProvKnopf(reg)}</aside>`;}
function rgWahl(reg){const X=landVon(reg),U=umland(reg),kasse=landKasse(reg),gold=S.fac[S.player].gold;
  const K=Object.keys(LAND).map(a=>({a,g:landGrund(reg,a),P:landPlan(reg,a,1)})).sort((x,y)=>y.g[0]-x.g[0]);
  return`<div class="rgt"><h2>Was soll aus dem Land um ${hauptorte(reg).map(i=>esc(PROV_DEF[i].city)).join(' und ')} werden?</h2><p>Gilt für ${U.length} ${U.length===1?'Ort':'Orte'} auf einmal, Straßen inbegriffen.${kasse?` Die Provinzkasse gibt ${zahl(kasse)} Gold dazu.`:''}${X?' Vorhandene Gebäude bleiben stehen, neue Bestimmung beginnt wieder bei Stufe I.':''}</p></div>
   <div class="rgw">${K.map(({a,g,P})=>{const c=Math.max(0,P.gold-kasse),akt=X&&X.a===a,leer=!P.L.length&&!P.mod.length;
    return`<article class="rgk${akt?' an':''}"><i>${rgBild(a,U[0])}</i><h3>${landName(a)}</h3><p>${LAND[a].z}</p><em>${esc(g[1]||'')}</em><button class="hkt" data-rg="nimm:${a}"${akt||gold<c?' disabled':''}>${akt?'Gewählt':leer?'Wählen':`${zahl(c)} Gold`}</button><small>${akt?'':leer?'Steht schon':gold<c?`Es fehlen ${zahl(Math.ceil(c-gold))} Gold`:`${P.t} Runden`}</small></article>`;}).join('')}</div>
   ${X?'<button class="hfl rgz" data-rg="zurueck">Lieber nicht</button>':''}`;}
function rgLand(reg){const X=landVon(reg),U=umland(reg),A=landAngebot(reg);
  const stand=X.bau?`Ausbau läuft, noch ${X.bau.t} ${X.bau.t===1?'Runde':'Runden'}.`:A?A.art==='stufe'?`Die nächste Stufe dauert ${A.t} Runden.`:A.art==='zeit'?'Das Land hängt hinter der Zeit zurück.':'Neue Orte sind dazugekommen.':X.st>=3?'Voll ausgebaut.':'Hier gibt es gerade nichts auszubauen.';
  return`<div class="rgb"><i>${rgBild(X.a,U[0])}</i><div><h2>${landTitel(reg)}</h2><p>${X.st?LAND[X.a].w(X.st)+'.':LAND[X.a].z}</p><p class="rgs">${stand}</p><p class="rgs">Umland: ${U.map(i=>esc(PROV_DEF[i].city)).join(', ')}</p>
   <div class="rgx">${landKnopf(reg,'primary')}${X.bau?'':'<button class="hfl" data-rg="aendern">Anders bestimmen</button>'}</div></div></div>`;}
function rgMitte(reg){if(!landEig(reg).length)return'';if(!landAn())return'<div class="rgleer"><h2>Jeder Ort für sich</h2><p>In dieser Geschichte baust du jeden Ort einzeln. Tippe unten einen an.</p></div>';if(fussGeht(reg))return`<div class="rgf">${fussHtml(reg)}</div>`;
  const U=umland(reg);if(!U.length)return`<div class="rgleer"><h2>Kein Umland</h2><p>${landEig(reg).length<3?'Ab drei Orten in der Provinz wird das Land ringsum als Ganzes bestimmt.':'Alle deine Orte hier sind Hauptorte.'}</p></div>`;
  return!landVon(reg)||RGN.wahl?rgWahl(reg):rgLand(reg);}
function rgOrte(reg){const f=S.player,L=REG[reg].provs.filter(isAct),H=new Set(landAn()?hauptorte(reg):[]),n=landEig(reg).length;
  return`<div class="rgo">${L.slice().sort((a,b)=>(S.prov[b].owner===f)-(S.prov[a].owner===f)||H.has(b)-H.has(a)||lvlOf(b)-lvlOf(a)).map(i=>{const P=S.prov[i],o=P.owner,D=PROV_DEF[i];
    if(o!==f)return`<div class="rgp fremd"><button data-rg="auf:${i}"><i class="rgc"><span class="crest" style="${cst(o)}"></span></i><b>${esc(D.city)}</b><small>${o==='frei'?'Frei':esc(FACTIONS[o].name)}</small></button></div>`;
    const h=H.has(i),k=Object.keys(P.b).filter(x=>BUILDINGS[x]&&P.b[x]>0).sort((a,b)=>(a==='farm')-(b==='farm')||P.b[b]-P.b[a])[0]||'farm',weg=h&&!isCapProv(i)&&!P.rb&&n>2&&H.size>1;
    const was=vtAn(i)?vtKurz(i):P.rb?`${rolleName(P.rb.r)}, im Ausbau`:rolleVon(i)?`${rolleName(rolleVon(i))} ${RST_N[Math.max(1,rolleStufe(i,rolleVon(i)))]}`:'';
    return`<div class="rgp${h?' haupt':''}"><button data-rg="stadt:${i}"><i>${bild3(k)}</i><b>${esc(D.city)}</b><small>${isCapProv(i)?'Hauptstadt':!landAn()?esc(LVLN[lvlOf(i)]):h?'Hauptort':'Nebenort'}${was?`, ${esc(was)}`:''}</small></button>${!landAn()?'':h?weg?`<button class="rgu" data-land="um" data-pi="${i}">Dem Umland überlassen</button>`:'':`<button class="rgu" data-land="haupt" data-pi="${i}">Zum Hauptort machen</button>`}</div>`;}).join('')}</div>`;}
function rgHtml(reg){const n=landEig(reg).length,g=REG[reg].provs.filter(isAct).length,st=eroProvSatz(reg)||(n?rszLage2(reg):'');
  return`${hofGrund(govBild(reg))}${hofKopfzeile(esc(REG[reg].name),`${n} von ${g} ${g===1?'Ort':'Orten'} ${n===1?'ist':'sind'} dein${n===g?', die Provinz ist vereint':''}${st?'. '+esc(st):''}`)}
   ${rgStatthalter(reg)}<section class="rgm${regOwn(S.player,reg).length?'':' breit'}">${rgMitte(reg)}</section>${rgOrte(reg)}`;}
// Das Drängendste der Region in einem Satz, wie auf der Karte „Reich“
function rszLage2(reg){const alt=RSZ.l;try{for(const l of['ord','mil','sup']){RSZ.l=l;const[k,t]=rszLage(reg);if(k==='schlecht')return t;}return'';}finally{RSZ.l=alt;}}
function szRegion(reg,wahl){if(!reg||!REG[reg])return;if(SZ.auf&&SZ.el.classList.contains('karte'))SZ.weg();closeModal();const gleich=SZ.auf&&SZ.el.classList.contains('rgsz')&&RGN.reg===reg,x=gleich&&SZ.el.querySelector('.rgo')?.scrollLeft;RGN.reg=reg;RGN.wahl=!!wahl;
  hofUnter('region:'+reg,'rgsz',rgHtml(reg),()=>szRegion(reg));if(x)SZ.el.querySelector('.rgo').scrollLeft=x;}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('rgsz'))return;const b=e.target.closest('[data-rg]');if(!b||b.disabled)return;const[k,x]=b.dataset.rg.split(':'),reg=RGN.reg;AUDIO.sfx('click');
  if(k==='gov')szGov(reg);else if(k==='erst'){eroZuerst(S.player,reg);szRegion(reg);}else if(k==='aendern')szRegion(reg,true);else if(k==='zurueck')szRegion(reg);
  else if(k==='nimm'){const P=landPlan(reg,x,1);AUDIO.sfx(landStart(reg,P)?'build':'error');renderTop();refresh();szRegion(reg);}
  else if(k==='stadt')szStadt(+x);else if(k==='auf'){SZ.weg();RW=[];selProv(+x);focusProv(+x,8);}});
{const st=document.createElement('style');st.textContent=`
.rgg{position:absolute;left:var(--l);top:108px;bottom:226px;width:224px;display:flex;flex-direction:column;align-items:flex-start;gap:5px;text-shadow:0 1px 5px #000,0 0 12px #000}
.rgg>i{flex:1;min-height:0;width:190px;border-radius:95px 95px 10px 10px;border:3px solid var(--ui-bronze);overflow:hidden;box-shadow:0 14px 30px #000c;background:#241c12;display:block}.rgg img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}.rgg img.stuhl{object-fit:contain;padding:30px;box-sizing:border-box}.rgg img.flip{transform:scaleX(-1)}
.rgg h2{font:700 23px/1.1 var(--ui-titel);margin-top:4px!important}.rgg p{font:500 15.5px/1.25 var(--ui-text);color:var(--ui-hell)}#szene .rgg .hkt{width:100%;text-shadow:none;margin-top:4px}#szene .rgg .rgq{padding:0;text-align:left}
.rgm{position:absolute;left:calc(var(--l) + 244px);right:var(--r);top:108px;bottom:226px;display:flex;flex-direction:column;gap:8px}.rgm.breit{left:var(--l)}
.rgt{text-shadow:0 1px 5px #000,0 0 12px #000}.rgt h2{font:700 23px/1.15 var(--ui-titel)}.rgt p{font:500 15.5px/1.25 var(--ui-text);color:var(--ui-hell);margin-top:2px!important}
.rgw{flex:1;min-height:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.rgk{display:flex;flex-direction:column;text-align:center;border-radius:var(--ui-radius);overflow:hidden;background:linear-gradient(#1d1812ee,#14100cf6);border:1px solid #e8c98a30;box-shadow:0 10px 26px #0009;padding-bottom:8px}.rgk.an{border-color:var(--ui-gold-hell)}
.rgk>i{flex:1;min-height:0;display:block;background:#241c12;overflow:hidden}.rgk>i>*{width:100%;height:100%;object-fit:cover;display:block}
.rgk h3{font:700 20px/1.1 var(--ui-titel)!important;color:var(--ui-elfenbein)!important;margin-top:7px!important;justify-content:center;text-align:center!important}.rgk p{padding:3px 8px;font:500 14.5px/1.2 var(--ui-text);color:var(--ui-hell)}.rgk em{font-style:normal;font:500 14px/1.2 var(--ui-text);color:var(--ui-gold);min-height:34px;padding:0 6px}
#szene .rgk .hkt{margin:4px 8px 0;min-height:46px;padding:0 6px;text-shadow:none}.rgk small{font:500 14px/1.2 var(--ui-text);color:var(--ui-beiwort);min-height:17px;margin-top:3px}
#szene .rgz{align-self:center}
.rgb{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);border-radius:var(--ui-radius);overflow:hidden;background:linear-gradient(#1d1812ee,#14100cf6);border:1px solid #e8c98a30;box-shadow:0 10px 26px #0009}.rgb>i{display:block;min-height:0;overflow:hidden;background:#241c12}.rgb>i>*{width:100%;height:100%;object-fit:cover;display:block}
.rgb>div{padding:18px 22px;display:flex;flex-direction:column;gap:7px;overflow-y:auto}.rgb h2{font:700 30px/1.1 var(--ui-titel)}.rgb p{font:500 18px/1.3 var(--ui-text)}.rgb .rgs{font-size:15.5px;color:var(--ui-beiwort)}.rgx{margin-top:auto;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
#szene.rgsz .rgx .btn,#szene.rgsz .fuss .btn{all:unset;box-sizing:border-box;cursor:pointer;min-height:50px;padding:6px 20px;border-radius:8px;background:linear-gradient(var(--ui-knopf-oben),var(--ui-knopf-unten));color:var(--ui-knopf-schrift);font:700 18px/1.2 var(--ui-titel)}
#szene.rgsz .rgx .btn[disabled],#szene.rgsz .fuss .btn[disabled]{background:#2a2219;color:var(--ui-beiwort)}
.rgf .fuss{box-sizing:border-box;max-width:560px;padding:18px 22px;border-radius:var(--ui-radius);background:linear-gradient(#1d1812ee,#14100cf6);border:1px solid #e8c98a30;display:flex;flex-direction:column;gap:10px}.rgf .fuss>b{font:700 26px var(--ui-titel)}.rgf .fuss p{font:500 17px/1.3 var(--ui-text)}#szene.rgsz .fuss .btn small{display:block;font:500 14.5px/1.25 var(--ui-text)}
.rgleer{max-width:480px;text-shadow:0 1px 5px #000,0 0 12px #000}.rgleer p{margin-top:6px!important;font:500 18px/1.3 var(--ui-text);color:var(--ui-hell)}
.rgo{position:absolute;left:var(--l);right:var(--r);bottom:max(12px,env(safe-area-inset-bottom));height:200px;display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.rgp{flex:none;width:184px;display:flex;flex-direction:column;border-radius:var(--ui-radius);overflow:hidden;background:linear-gradient(#1d1812ee,#14100cf6);border:1px solid #e8c98a30}.rgp.haupt{border:2px solid var(--ui-gold)}.rgp.fremd{width:140px;opacity:.85}
#szene .rgp button:first-child{flex:1;min-height:0;display:flex;flex-direction:column;text-align:center}.rgp i{flex:1;min-height:0;display:block;overflow:hidden;background:#241c12}.rgp i>img,.rgp i>canvas{width:100%;height:100%;object-fit:cover;display:block}.rgp .rgc{display:flex;align-items:center;justify-content:center}.rgc .crest{width:46px;height:56px}
.rgp b{font:700 18px/1.15 var(--ui-titel);color:var(--ui-elfenbein);margin-top:4px}.rgp small{font:500 14px/1.2 var(--ui-text);color:var(--ui-beiwort);padding:0 6px 6px}.rgp.haupt small{color:var(--ui-gold)}
#szene .rgp .rgu{min-height:44px;font:700 15px/44px var(--ui-titel);color:var(--ui-gold);text-align:center;border-top:1px solid #e8c98a26}
body.kp #szene.rgsz{overflow-y:auto}body.kp .rgg,body.kp .rgm,body.kp .rgo{position:static;margin:8px var(--l)}body.kp .rgg>i{display:none}body.kp .rgsz .hfk{padding-top:4px}body.kp .rgg{margin-top:84px}body.kp .rgw{grid-template-columns:repeat(2,minmax(0,1fr))}body.kp .rgk>i{height:90px;flex:none}body.kp .rgb{grid-template-columns:minmax(0,1fr)}body.kp .rgb>i{height:110px}body.kp .rgo{height:190px}`;document.head.appendChild(st);}
