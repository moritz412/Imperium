function stanceHtml(a,mine){const at=attritionOf(a);let h='';
  if(a.st==='belagern'&&siegeAt(a.sieg)){const s=siegeAt(a.sieg),P=S.prov[a.sieg];h+=`<div class="siegebox">⛺ Belagert <b>${esc(PROV_DEF[a.sieg].name)}</b> seit ${s.t} ${s.t===1?'Runde':'Runden'} · Garnison ${P.gar} · Mauern ${Math.round(siegeMul(a.sieg)*100)} %<small>Spätestens nach acht Runden ergibt sich die Stadt. ${stormOk(a.f,a.sieg)?'Die Mauern sind sturmreif.':`Sturm ab Runde ${siegeNeed(a.f,a.sieg,a)}${artCut(a,a.sieg)?` (Geschütze sparen ${artCut(a,a.sieg)})`:''}.`}</small></div>${a.f===S.player?`<div class="row" style="margin:-2px 0 10px"><button class="btn${stormOk(a.f,a.sieg)?' primary':''}" data-act="storm" data-id="${a.id}"${a.mp>0?'':' disabled'}>⚔ Stadt angreifen</button><button class="btn" data-act="unsiege" data-id="${a.id}">Abziehen</button></div>`:''}${a.f===S.player&&!(ausAn()&&s.ringT==null)?(s.ringT==null?`<div class="row" style="margin:-4px 0 10px"><button class="btn" data-act="ring" data-id="${a.id}">Belagerungsring bauen (2 Runden)</button></div><p class="note" style="margin:-8px 0 10px">Ist der Ring geschlossen, hungert die Stadt schneller aus und Entsatz kämpft gegen +30 %.</p>`:`<p class="note" style="margin:-4px 0 10px">${ringOn(s)?'Belagerungsring steht: Die Stadt hungert schneller aus, Entsatz kämpft gegen +30 %.':'Belagerungsring im Bau.'}</p>`):''}`;}
  if(lagert(a)&&a.st!=='belagern'&&S.prov[a.p].owner!==a.f)h+=`<div class="siegebox">Lagert im Land von <b>${esc(FACTIONS[S.prov[a.p].owner].name)}</b><small>Der Feind kann das Lager angreifen. Die Stadt bleibt unberührt, bis du es befiehlst.</small></div>${mine?`<div class="row" style="margin:-2px 0 10px"><button class="btn primary" data-inlatk="${a.id}"${a.mp>0?'':' disabled'}>${a.mp>0?`${esc(PROV_DEF[a.p].city)} angreifen`:'Angriff ab der nächsten Runde'}</button></div>`:''}`;
  if(a.f===S.player)try{h+=hnPassHtml(a);}catch(e){}
  if(a.f===S.player)try{h+=armyStateHtml(a);}catch(e){}
  if(a.f===S.player&&a.st!=='belagern')h+=planHtml(a);
  if(a.f===S.player&&a.st!=='belagern'){const BT=bridgeTargets(a);if(BT.length)h+=`<div class="row wrap" style="margin:0 0 8px">${BT.slice(0,3).map(j=>`<button class="btn small" data-act="bridge" data-id="${a.id}" data-p="${j}"${canBridge(a)?'':' disabled'}>Brücke nach ${esc(PROV_DEF[j].name)} (${bridgeCost()} Gold)</button>`).join('')}</div>`;}
  if(at.r>0)h+=`<p class="note" style="color:var(--danger);margin:0 0 8px">Abnutzung: −${Math.round(at.r*100)} % Männer pro Runde (${at.why.join(', ')}).</p>`;
  if(!mine)return h;
  h+=`<div class="stances">${['gewalt','fest',...(SAMMEL_AN?['sammeln']:[]),'hinter','pluendern'].map(s=>{const c=canStance(a,s),on=a.st===s;return`<button class="stb${on?' on':''}" data-act="stance" data-s="${s}" title="${STANCES[s].d}"${c.ok||on?'':' disabled'}><b>${STANCES[s].ico}</b><span>${STANCES[s].n}</span></button>`;}).join('')}</div>`;
  const cur=a.st&&STANCES[a.st];h+=`<p class="note" style="margin:4px 0 10px">${cur?cur.d:'Haltung wählen: Gewaltmarsch, Befestigen, Hinterhalt oder Plündern.'}</p>`;
  try{h+=raubHtml(a);}catch(e){console.warn('Raubzug-Anzeige',e);}
  try{h+=lagerHtml(a);}catch(e){console.warn('Lager-Anzeige',e);}
  if(winterQ(a))h+=`<p class="note" style="margin:-4px 0 10px">❄ Winterquartier: Sold −20 %, Auffüllen +3 %. Außerhalb des eigenen Landes drohen im Norden Winterverluste.</p>`;
  else if(season()===3&&!a.boat&&S.prov[a.p].owner!==a.f)h+=`<p class="note" style="margin:-4px 0 10px">❄ Winterfeldzug: kein Winterquartier im fremden Land.</p>`;return h;}
function bChips(pi){const P=S.prov[pi],ks=[...BKEYS,...EKEYS].filter(k=>P.b[k]>0);
  return`<div class="pbchips"><span class="bl">Gebäude</span>${ks.length?ks.map(k=>`<span class="pbchip">${esc((BUILDINGS[k]||{name:k}).name)} ${roman(P.b[k])}</span>`).join(''):'<span class="muted">noch keine</span>'}${[P.build,P.build2].filter(Boolean).map(B=>`<span class="pbchip run">⚒ ${esc((BUILDINGS[B.k]||{name:B.k}).name)} ${roman((P.b[B.k]||0)+1)} · ${B.t} R.</span>`).join('')}${P.lager!=null&&P.owner===S.player?`<span class="pbchip run" title="Garnison mindestens 80 %, Abwehr ×2, Unruhe sinkt doppelt so schnell, Heere rundum sind versorgt">⛺ Winterlager seit Runde ${P.lager}</span>`:''}</div>`;}
// Bauslot-Leiste: alle Plätze einer Provinz nebeneinander, Gebäude und Betriebe, mit Ausbau-Hinweis
function slotTile(pi,k){const P=S.prov[pi],own=P.owner===S.player,lv=P.b[k]||0,RB=bRun(P,k),run=!!RB,c=own&&!bBusy(pi)&&!run&&lv>0?canBuild(S.player,pi,k):null;
  let pr='';if(run){const B=BUILDINGS[k],tot=B.turns[lv]||1;pr=` style="--p:${Math.round((1-RB.t/tot)*100)}%"`;}
  return`<button class="st${run?' run':''}${c&&c.ok?' up':''}${lv?'':' new'}" data-act="stile" data-k="${k}" data-p="${pi}" title="${esc(bName(k))}${lv?' '+roman(lv):''}"${pr}>${bImgP(P,k,'stimg')||'<span class="stph">🏛</span>'}${lv?`<i class="lv">${roman(lv)}</i>`:''}${c&&c.ok?'<em class="upa">▲</em>':''}${run?`<em class="stt">${RB.t}R</em>`:''}<small>${esc(bName(k))}</small></button>`;}
function slotGroups(pi){const P=S.prov[pi],own=P.owner===S.player,l=lvlOf(pi),busy=bBusy(pi);
  const bk=BKEYS.filter(k=>P.b[k]>0||bRun(P,k)),ek=EKEYS.filter(k=>P.b[k]>0||bRun(P,k));
  const fb=Math.max(0,slotsOf(pi)-slotsUsed(pi)),fe=Math.max(0,betrSlots(pi)-betrUsed(pi));
  const empty=n=>Array.from({length:n},()=>own?`<button class="st empty" data-act="stnew" data-p="${pi}"${busy?' disabled title="Es wird bereits gebaut"':' title="Freier Platz: bauen"'}>＋<small>frei</small></button>`:`<span class="st empty ro"><small>frei</small></span>`).join('');
  const lock=l<5&&P.owner!=='frei'?`<span class="st lock" title="Mehr Plätze ab ${LVLN[l+1]}">🔒<small>${LVLN[l+1]}</small></span>`:'';
  return`<div class="sgrp"><span class="sgl">Gebäude ${slotsUsed(pi)}/${slotsOf(pi)}</span><div class="stiles">${bk.map(k=>slotTile(pi,k)).join('')}${empty(fb)}${lock}</div></div><div class="sgrp"><span class="sgl">Betriebe ${betrUsed(pi)}/${betrSlots(pi)}</span><div class="stiles">${ek.map(k=>slotTile(pi,k)).join('')}${empty(fe)}${lock}</div></div>`;}
function slotBarHtml(pi){return`<div class="slotbar">${slotGroups(pi)}</div>`;}
function renderSlotBar(){let el=$('#slotBar');if(!el){el=document.createElement('div');el.id='slotBar';el.hidden=true;document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||!S)return;AUDIO.sfx('click');if(b.dataset.act==='stile')slotInfo(+b.dataset.p,b.dataset.k);else if(b.dataset.act==='stnew'){UI.sel=+b.dataset.p;UI.mode='buildmenu';$('#sheet').classList.remove('collapsed');refresh();}});}
  const pi=UI.sel,show=!!S&&UI.mode==='prov'&&pi!=null&&isAct(pi)&&isKnown(pi)&&!CITYV&&REGHL==null&&!(typeof ratGross==='function'&&ratGross()&&S.prov[pi].owner!=='frei');
  if(!show){if(!el.hidden){el.hidden=true;el.innerHTML='';}return;}const html=slotBarHtml(pi);if(el.hidden||el._h!==html){el.innerHTML=html;el._h=html;}el.hidden=false;}
function slotInfo(pi,k){const P=S.prov[pi],B=BUILDINGS[k],lv=P.b[k]||0,own=P.owner===S.player,RB=bRun(P,k),run=!!RB,c=own&&lv>0&&!run?canBuild(S.player,pi,k):null,mx=(B.cost||[]).length||3;
  const fx=(B.fx||[]).map((t,i)=>`<li${i===lv-1?' class="cur"':''}>${roman(i+1)}: ${esc(t)}</li>`).join('');
  const btns=[{label:'Schließen'}];
  if(c&&c.ok)btns.push({label:`Ausbau auf ${roman(lv+1)} · ${c.cost} Gold`,cls:'primary',fn:()=>{UI.sel=pi;if(startBuild(S.player,pi,k)){AUDIO.sfx('build');toast(`${bName(k)} ${roman(lv+1)} wird gebaut`);}refresh();}});
  if(own&&lv>0&&!run)btns.push({label:'Abreißen',fn:()=>showModal(`<h2>${esc(bName(k))} abreißen?</h2><p>Der Platz wird frei. Das Gebäude ist danach weg.</p>`,[{label:'Behalten',cls:'primary'},{label:'Abreißen',fn:()=>{if(demolish(S.player,pi,k)){AUDIO.sfx('build');}refresh();}}])});
  showModal(`<div class="stinfo">${bImgP(P,k,'stbig')}<div><h2>${esc(bName(k))}${lv?' '+roman(lv):''}</h2><p class="sub">${esc(PROV_DEF[pi].name)} · ${B.kind==='b'?'Betrieb':'Gebäude'}${run?` · im Bau, noch ${RB.t} ${RB.t===1?'Runde':'Runden'}`:''}</p></div></div><ul class="stfx">${fx}</ul>${c&&!c.ok&&c.why&&lv<mx?`<p class="note">Ausbau: ${esc(c.why)}</p>`:''}`,btns);}
function buildingsHtml(pi){return buildingsHtmlOld(pi).replace(/^[\s\S]*?(<div class="prog">|<p class="note" style="color:var\(--bronze-hi\)">|$)/,'$1');}
function buildingsHtmlOld(pi){
  const P=S.prov[pi];let h=`<h3>Gebäude · ${slotsUsed(pi)}/${slotsOf(pi)} Bauplätze</h3><div class="bgrid">`;
  for(const k of BKEYS)if(P.b[k]>0)h+=`<div class="bslot pic">${bImg(k)}<b>${bName(k)}<span class="lvl">${roman(P.b[k])}</span></b><small>${BUILDINGS[k].fx[P.b[k]-1]}</small></div>`;
  const newB=P.build&&!P.b[P.build.k];
  if(newB)h+=`<div class="bslot pic empty">${bImg(P.build.k)}<span>Im Bau: ${bName(P.build.k)}</span></div>`;
  const free=slotsOf(pi)-slotsUsed(pi);
  for(let i=0;i<free;i++)h+='<div class="bslot empty">Freier Bauplatz</div>';
  h+='</div>';
  {const bs=EKEYS.filter(k=>P.b[k]>0);h+=`<h3>Betriebe · ${betrUsed(pi)}/${betrSlots(pi)} Plätze</h3><p class="note" style="margin:0">${bs.length?bs.map(k=>`${bName(k)} ${roman(P.b[k])}`).join(' · '):'Noch keine Betriebe. Tippe auf „Bauen“.'}</p>`;}
  for(const X of [P.build,P.build2])if(X){const B=BUILDINGS[X.k],lv=P.b[X.k]||0,tot=B.turns[lv]||1;h+=`<div class="prog"><span>${B.name} ${roman(lv+1)}</span><span class="pbar"><i style="width:${Math.round((1-X.t/tot)*100)}%"></i></span><span class="num">${X.t} ${X.t===1?'Runde':'Runden'}</span></div>`;}
  const wh=Object.keys(S.wonders||{}).filter(id=>S.wonders[id].pi===pi);if(wh.length)h+=`<p class="note" style="color:var(--bronze-hi)">Großbau: ${wh.map(id=>WONDER_BY[id].name).join(', ')}</p>`;
  return h;
}
const fmtNum=v=>(v>0?'+':v<0?'−':'')+Math.abs(Math.round(v*10)/10).toLocaleString('de-DE');
// v196: eigenes Bild je Technik (pk_tk_*), sonst Ausschnitt aus dem Bereichsbild
const RIMG=t=>(t.reg&&pkUrl('kt_'+t.id))||pkUrl('tk_'+t.id)||`img/r_${['mil','eco','cul'][t.br]||'cul'}_e${clamp(t.ep||0,0,4)}.webp`;
// Kategorie, Kulturneigung und Wissen der Nachbarn je Technologie (Forschungsfenster)
function techInfo(f,t){if(t.rep)return'';const L=techLean(f,t.cat),D=techDiff(f,t),C=techCheap(f,t);const p=[`<span class="tcat">${TCAT_N[t.cat]||t.cat}</span>`];
  if(L)p.push(`<span class="${L>0?'okc':'badc'}">Neigung ${pctS(L)} Tempo</span>`);
  if(D.n){const nm=D.who.slice(0,3).map(([x,k])=>esc(FACTIONS[x].name)+' ('+k+')').join(', ')+(D.n>3?` und ${D.n-3} weitere`:'');p.push(`<span class="okc">bekannt bei ${nm} → −${Math.round(D.d*100)} %</span>`);}
  if(C)p.push(`<span class="okc">Eigenes Wissen → −${Math.round(C*100)} %</span>`);
  return`<small class="tinfo">${p.join(' · ')}</small>`;}
function techLeanSummary(f){const r=techRegion(f),o=Object.keys(TCAT_N).map(c=>[c,techLean(f,c)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  return o.map(([c,v])=>`<span class="tlean ${v>0?'up':'dn'}">${TCAT_N[c]} ${pctS(v)}</span>`).join(' ');}
function techCulHtml(f,e,row){const r=techRegion(f),L=CUL_TECHS.filter(t=>t.reg===r&&(!t.cu&&!t.fac||techCulOk(f,Object.assign({},t,{contact:null,reg:r}))));
  let h=`<div class="tbranch tculb"><h3>Wissen der Kultur · ${TREG_N[r]||r}</h3><p class="note" style="margin:0 0 6px">Jede Kultur forscht in manchen Feldern schneller, in anderen langsamer: ${techLeanSummary(f)||'keine besonderen Neigungen'}. Was Nachbarn, Handelspartner und Verbündete schon kennen, wird bis zu ${Math.round(TDIFF_CAP*100)} % günstiger (entfernte Kontakte zusammen höchstens 6 %).</p>`;
  if(TREG_NW.has(r)&&!nwContact(f))h+=`<p class="note tfirst">Noch kein Kontakt mit der Alten Welt: Eisen, Pferde und Schießpulver bleiben unbekannt. Nach dem ersten Kontakt werden sie erforschbar, und was die Fremden wissen, wird günstiger.</p>`;
  const vis=L.filter(t=>(t.ep||0)<=e+1);
  if(vis.length)h+=vis.map(t=>(t.ep||0)>e?row(t).replace('<small>',`<small>Ab ${EPOCHS[t.ep].name}. `):row(t)).join('');
  return h+'</div>';}
let RES_TAB='ov';
let TOPEN=null;function techOpens(id){if(!TOPEN){TOPEN={};TECHS.forEach(t=>{const r=[...(Array.isArray(t.req)?t.req:t.req?[t.req]:[]),...(t.reqAny||[])];r.forEach(x=>TOPEN[x]=(TOPEN[x]||0)+1);});}return TOPEN[id]||0;}
// Welche Forschungen hängen an dieser Technik (für das Detailblatt)
function techOpensList(id){return TECHS.filter(t=>!t.reg&&((Array.isArray(t.req)?t.req.includes(id):t.req===id)||(t.reqAny&&t.reqAny.includes(id))));}
// Warum gesperrt: fehlende Voraussetzungen in Worten
function techWhy(f,t){const e=ep();if(t.req){const r=Array.isArray(t.req)?t.req:[t.req],m=r.filter(x=>!hasTech(f,x));if(m.length)return` Benötigt ${m.map(x=>tName(f,TECH_BY[x])).join(' und ')}.`;}
  if(t.reqAny&&!t.reqAny.some(x=>hasTech(f,x)))return` Benötigt ${t.reqAny.map(x=>tName(f,TECH_BY[x])).join(' oder ')}.`;
  if(t.need){const N=wendeNeed(f,t);if(!N.ok)return` Benötigt ${N.n} Techniken der Epoche ${EPOCHS[t.ep].name} (du: ${N.have}), davon je Bereich mindestens ${N.p} (Militär ${N.per[0]}, Wirtschaft ${N.per[1]}, Kultur ${N.per[2]}).`;}
  if(NW_BLOCK.has(t.id)&&nwContact(f)===false&&TREG_NW.has(techRegion(f)))return' Unbekannt bis zum Kontakt mit der Alten Welt.';
  if(t.contact&&(t.ep||0)<=e)return` Erst nach Kontakt mit einem Reich, das ${TECH_BY[t.contact].name} kennt.`;return'';}
function openResearch(tab,sheet){
  if(!PKST.pk_tk)pkLoad('pk_tk').then(()=>{try{const d=$('#dialog');if(d&&!$('#modal').hidden&&d.querySelector('.fo'))openResearch();}catch(e){}});// v196 Technikbilder
  const f=S.player,F=S.fac[f],rate=researchRate(f),e=ep(),I=epochInfo();
  let sc0=0;try{const d0=$('#dialog');if(d0&&!$('#modal').hidden&&d0.querySelector('.fo'))sc0=d0.scrollTop;}catch(er){}
  const row=t=>{
    const done=hasTech(f,t.id),cur=F.res&&F.res.id===t.id,av=techAvail(f,t),sv=F.saved[t.id];
    const tc=tCost(f,t),eu=EUR[t.id],eo=F.eur&&F.eur[t.id],st=done?'Erforscht':cur?`${Math.floor(F.res.prog)}/${tc}`:av?(sv?`${Math.floor(sv)}/${tc}`:`${tc} P`):'Gesperrt';
    const exd=techExcl(f,t),V=t.unit&&VARIANTS[t.unit];
    const pic=(V&&uImg(f,V.role,e,V.n,true,'timg'))||`<img src="${RIMG(t)}" alt="" loading="lazy"${PKU['tk_'+t.id]?'':` style="object-position:${[...t.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%100}% ${30+[...t.id].reduce((a,c)=>a*17+c.charCodeAt(0)>>>0,3)%40}%"`}${t.reg?` data-kt="${t.id}"`:''}>`;
    const why=exd?(t.wahl?` In dieser Epoche ausgeschlossen: ${tName(f,TECH_BY[t.ex])} gewählt.`:` Ausgeschlossen: ${tName(f,TECH_BY[t.ex])} gewählt.`):!av&&!done?techWhy(f,t):'';
    const tinfo=done?'':techInfo(f,t);
    const extra=(V?(()=>{const a=unitStat(f,V.role),b=unitStat(f,V.role,t.unit);return` Stärke ${b.str} statt ${a.str}, ${b.men} Mann, ${b.cost} Gold.${V.g&&!V.g.includes(facCul(f))?' (Nicht für dein Volk.)':''}`;})():'')+(()=>{const L=Object.keys(VARIANTS).filter(k=>VARIANTS[k].tech===t.id&&k!==t.unit&&(!VARIANTS[k].g||VARIANTS[k].g.includes(facCul(f))));return L.length?` Schaltet frei: ${L.map(k=>VARIANTS[k].n).join(', ')}.`:'';})();
    return`<button class="tech pic${done?' done':cur?' cur':exd?' excl':!av?' lock':''}${V?' unitt':''}${t.doc?' doct':''}${t.reg?' tcul':''}" data-tech="${t.id}"${done||!av?' disabled':''}>${pic}<b>${esc(tName(f,t))}${tName(f,t)!==t.name&&!t.reg?` <i class="tgen">(${t.name})</i>`:''}${t.reg?' <em class="newk">Eigenes Wissen</em>':''}${V?' <em class="newu">Neue Einheit</em>':t.doc?' <em class="newd">Doktrin</em>':t.wahl?' <em class="newd">Wahl</em>':t.wende?' <em class="newk">Zeitalterwende</em>':''}${!done&&techOpens(t.id)>=2&&!t.xc&&!t.reg&&!t.doc?` <em class="newk tkey" title="Öffnet ${techOpens(t.id)} weitere Forschungen">★ Schlüssel</em>`:''}</b><span class="ts">${exd?'—':st}${!done&&!exd&&(av||cur)?`<i class="trd">${cur?'noch ':'≈ '}${Math.max(1,Math.ceil((tc-(cur?F.res.prog:sv||0))/Math.max(.1,rate)))} Runden</i>`:''}</span><small>${t.desc}${extra}</small>${why?`<small class="twhy">${why.trim()}</small>`:''}${tinfo}${!done&&eu?`<small class="${eo?'okc':'muted'}">${eo?'✦ Geistesblitz: ':'Geistesblitz (−40 %): '}${eu[0]}</small>`:''}${BRK[t.id]?`<small class="${S.brk&&S.brk[t.id]?(S.brk[t.id]===f?'okc':'muted'):''}">${S.brk&&S.brk[t.id]?(S.brk[t.id]===f?'★ Dein Durchbruch: ':'Durchbruch vergeben an '+esc(FACTIONS[S.brk[t.id]].name)+': '):'Erstes Reich erhält: '}${BRK[t.id].n} (${BRK[t.id].y})</small>`:''}${cur?`<span class="pbar"><i style="width:${Math.round(F.res.prog/tc*100)}%"></i></span>`:''}</button>`;
  };
  // Eine Seite: Ziel-Banner (Wende), Bild-Sprungleiste, illustrierte Bereiche mit Pfad, Scheidewege, Eigenes Wissen, Fortschritte
  const stOf=t=>hasTech(f,t.id)?'done':F.res&&F.res.id===t.id?'cur':techExcl(f,t)?'excl':techAvail(f,t)?'av':'lock';
  const grpSt=L=>L.some(t=>hasTech(f,t.id))?'done':L.some(t=>F.res&&F.res.id===t.id)?'cur':L.some(t=>techAvail(f,t))?'av':'lock';
  const cross=(a,b,lab,note)=>`<div class="fstep fx ${grpSt([a,b])}"><i class="fmk" aria-hidden="true"></i><div class="fcross"><p class="fxl"><b>${lab}</b> ${note}</p><div class="fxp">${row(a)}<span class="fseal" aria-hidden="true">oder</span>${row(b)}</div></div></div>`;
  const KS=['mil','eco','cul'];
  const stat=bi=>{const L=TECHS.filter(t=>t.br===bi&&t.ep===e&&!t.reg&&!t.wende),open=L.filter(t=>!hasTech(f,t.id)&&!techExcl(f,t)&&techCulOk(f,t)),avl=L.filter(t=>techAvail(f,t)),eu=avl.filter(t=>F.eur&&F.eur[t.id]).length;return{L,open,avl,eu};};
  const cntTxt=(Z,short)=>Z.open.length?`<b>${Z.open.length}</b> offen · <b>${Z.avl.length}</b> ${short?'möglich':'jetzt möglich'}${Z.eu?` · ✦ ${Z.eu}`:''}`:'alles erforscht';
  const secHtml=(bi,k)=>{const Z=stat(bi),L=Z.L,chain=L.filter(t=>!t.unit&&!t.doc&&!t.wahl&&!t.xc),side=L.filter(t=>t.unit||(t.xc&&!t.doc&&!t.wahl));
    let o='';const seen=new Set();
    for(const t of chain){const wp=L.filter(w=>w.wahl&&w.gate===t.id&&!seen.has(w.id));if(wp.length>=2){seen.add(wp[0].id);seen.add(wp[1].id);o+=cross(wp[0],wp[1],'Scheideweg.','Nur eine der beiden in dieser Epoche.');}
      const us=side.filter(u=>u.req===t.id);us.forEach(u=>seen.add(u.id));
      o+=`<div class="fstep ${stOf(t)}"><i class="fmk" aria-hidden="true"></i><div class="fsc${us.length?' fsplit':''}">${row(t)}${us.length?`<div class="fside">${us.map(row).join('')}</div>`:''}</div></div>`;}
    const rest=side.filter(u=>!seen.has(u.id));if(rest.length)o+=`<div class="fstep ${grpSt(rest)}"><i class="fmk" aria-hidden="true"></i><div class="fsc fgrid">${rest.map(row).join('')}</div></div>`;
    {const ds=L.filter(t=>t.doc),dn=new Set();for(const d of ds){if(dn.has(d.id))continue;const p=TECH_BY[d.ex];dn.add(d.id);dn.add(p.id);o+=cross(d,p,'Doktrin.','Eine der beiden, für immer.');}}
    return`<section class="fsec" id="fsec-${k}" data-tcol="${bi}"><header class="fban" style="background-image:url('img/r_${k}_e${e}.webp')"><h3>${BRANCHES[bi]}</h3><p class="fcnt">${cntTxt(Z)}</p></header><div class="fpath${side.length?'':' fwide'}">${o}</div></section>`;};
  const cr=F.res&&TECH_BY[F.res.id];
  let h=`<div class="fo"><h2>Forschung · ${EPOCHS[e].name}</h2><p class="sub rsubl">${rate.toLocaleString('de-DE')} Punkte pro Runde${cr?` · ${tName(f,cr)} in ${Math.max(1,Math.ceil(((cr.rep?repCost(f,cr.br):tCost(f,cr))-F.res.prog)/foSchritt(f,cr,rate)))} Runden`:' · Wähle ein Ziel'}${cr&&!cr.rep?` <button class="btn rmap" id="tecMap" title="Wer kennt ${esc(tName(f,cr))}? Auf der Karte zeigen">📜 Wer kennt es?</button>`:''}</p>`;
  // Ziel-Banner: das Tor zur nächsten Epoche
  {const W=TECH_BY['wende'+e];
   if(W){const N=wendeNeed(f,W),X=epochState(),nx=EPOCHS[e+1],s=stOf(W);
    const med=i=>`<span class="fwm${N.per[i]>=N.p?' ok':''}"><i>${N.per[i]}<small>/${N.p}</small></i>${BRANCHES[i]}</span>`;
    h+=`<section class="fwende ${s}" id="fsec-wende"><div class="fwimg" style="background-image:url('img/ep_${Math.min(4,e+1)}.webp')"></div><div class="fwt"><p class="fwk">Das Tor zur nächsten Epoche</p><h3>${nx?esc(nx.name):esc(tName(f,W))}</h3>
      <div class="fwbar"><span><b>${N.have}</b> von ${N.n} Techniken dieser Epoche</span><i><u style="width:${Math.min(100,Math.round(N.have/Math.max(1,N.n)*100))}%"></u></i></div>
      <div class="fwms" title="Je Bereich mindestens ${N.p}">${[0,1,2].map(med).join('')}</div>
      ${X?`<p class="fwi">${S.epGo?'Die neue Epoche beginnt mit dem Ende dieser Runde.':X.cond?`${esc(X.next.name)} kann jetzt ausgerufen werden. Spätestens in Runde ${X.last} beginnt es von selbst.`:`${esc(X.next.name)}: ausrufen ab Runde ${I.min}, wenn du die Wende kennst oder die Hälfte der Reiche (${X.nh} von ${X.need}). Spätestens in Runde ${X.last}.`}</p>`:''}</div><div class="fwc">${row(W)}</div></section>`;}}
  // Sprungleiste mit Bildern
  const old=TECHS.filter(t=>t.ep<e&&!t.reg&&techAvail(f,t));
  const nk=CUL_TECHS.filter(t=>(t.ep||0)<=e&&techAvail(f,t)).length;
  const chip=(k,img,name,sub,cls)=>`<button type="button" class="fchip${cls?' '+cls:''}" data-rjump="${k}"><img src="${img}" alt=""><span><b>${name}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
  h+=`<nav class="fjump" aria-label="Bereiche">${KS.map((k,bi)=>chip(k,`img/r_${k}_e${e}.webp`,BRANCHES[bi],cntTxt(stat(bi),true))).join('')}${chip('kul',`img/r_cul_e${e}.webp`,'Eigenes Wissen',nk?`<b>${nk}</b> möglich`:'','fmin')}${chip('rep','img/ui_forschung.webp','Fortschritte','wiederholbar','fmin')}${old.length?chip('old',`img/ep_${Math.max(0,e-1)}.webp`,'Frühere Epochen',`<b>${old.length}</b> offen`,'fmin'):''}</nav>`;
  h+=KS.map((k,bi)=>secHtml(bi,k)).join('');
  if(old.length)h+=`<section class="fsec fsm" id="fsec-old"><header class="fhd"><h3>Aus früheren Epochen</h3><p>${old.length} noch offen, günstig nachzuholen</p></header><div class="fgrid">${old.map(row).join('')}</div></section>`;
  h+=`<section class="fsec fsm" id="fsec-kul">${techCulHtml(f,e,row)}</section>`;
  {const left=TECHS.filter(t=>t.ep===e&&techAvail(f,t)).length;
   h+=`<section class="fsec fsm" id="fsec-rep"><div class="tbranch"><h3>Fortschritte</h3><p class="note" style="margin:0 0 6px">${left?'Jederzeit wählbar. Ein gewählter Fortschritt läuft danach Stufe um Stufe weiter, bis du etwas anderes wählst.':'Alle Technologien dieser Epoche sind erforscht. Ein gewählter Fortschritt läuft Stufe um Stufe weiter, jede Stufe wirkt dauerhaft und wird etwas teurer.'}</p>${REP.map(R=>{const n=repLv(f,R.br),c=repCost(f,R.br),cur=F.res&&F.res.id===R.id;return`<button class="tech pic${cur?' cur':''}" data-tech="${R.id}"><img src="img/r_${KS[R.br]||'cul'}_e${e}.webp" alt="" loading="lazy" style="object-position:${20+((R.br|0)*30)}% 60%"><b>${R.name} ${roman(n+1)}</b><span class="ts">${cur?`${Math.floor(F.res.prog)}/${c}`:`${c} P`}</span><small>${R.d}. Bisher Stufe ${n}.</small>${cur?`<span class="pbar"><i style="width:${Math.round(F.res.prog/c*100)}%"></i></span>`:''}</button>`;}).join('')}</div></section>`;}
  h+='</div>';
  if(typeof tab==='string')RES_TAB=tab;
  showModal(h,[]);const dlg=$('#dialog');dlg.classList.add('wide','rwide');try{helpInject('res','ov');}catch(er){}
  const jump=(k,smooth)=>{const el=$('#fsec-'+k);if(!el)return;const j=dlg.querySelector('.fjump'),off=(j?j.offsetHeight:0)+6;
    const y=el.getBoundingClientRect().top-dlg.getBoundingClientRect().top+dlg.scrollTop-off;try{dlg.scrollTo({top:Math.max(0,y),behavior:smooth?'smooth':'auto'});}catch(er){dlg.scrollTop=Math.max(0,y);}};
  if(sc0){try{dlg.scrollTop=sc0;}catch(er){}}
  else if(typeof tab==='string'&&tab!=='ov'){jump(tab==='kul'||tab==='rep'||tab==='old'?tab:KS.includes(tab)?tab:'wende');}
  if(sheet){const c=dlg.querySelector(`.fo [data-tech="${sheet}"]`);if(c){c.classList.add('fsel');try{c.scrollIntoView({block:'center'});}catch(er){}}}
  document.querySelectorAll('[data-rjump]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');RES_TAB=b.dataset.rjump;jump(b.dataset.rjump,true);});
  document.querySelectorAll('.fo [data-tech]').forEach(b=>b.onclick=()=>{if(F.res&&F.res.id===b.dataset.tech)return;setResearch(f,b.dataset.tech);AUDIO.sfx('click');renderTop();openResearch();});
  {const b=$('#tecMap');if(b)b.onclick=()=>{AUDIO.sfx('click');TECVIEW=F.res.id;closeModal();if(MAPMODE==='tec')syncTiles();else setMapMode('tec');};}
}
// ---------- Grafikstufen und Leistungsanzeige ----------
const HANDYG=/iPhone|iPod/.test(navigator.userAgent)||/Android.*Mobile/.test(navigator.userAgent);
const KNAPPG=HANDYG||(navigator.maxTouchPoints>1&&/Macintosh|iPad/.test(navigator.userAgent));   // iPad (27.12.): verlor in der dritten Schlacht den Grafikspeicher
const GFX={q:'hoch',fps:false};try{Object.assign(GFX,JSON.parse(localStorage.getItem('imperium.gfx')||'{}'));if(GFX.q==='mittel'&&!GFX.v){GFX.q='hoch';}GFX.v=2;}catch(e){}
const GFX_CAP={leicht:1.25,mittel:1.75,hoch:2};
function gfxSave(){try{localStorage.setItem('imperium.gfx',JSON.stringify(GFX));}catch(e){}}
function gfxApply(){try{const cap=Math.min(window.devicePixelRatio||1,GFX_CAP[GFX.q]||2);if(typeof PRATIO!=='undefined'&&typeof renderer!=='undefined'){PRATIO=Math.min(cap,Math.max(1,PRATIO>cap?cap:(GFX.q==='hoch'?cap:PRATIO)));renderer.setPixelRatio(PRATIO);resize();}}catch(e){}
  try{for(const[,t]of TOK)t.mk=null;}catch(e){}try{if(S)refresh();}catch(e){}try{needRender=Math.max(needRender||0,2);}catch(e){}FPSMON.show(GFX.fps);}
/* Dreiecke je ganzem Bild: Three.js setzt seinen Zähler bei jedem Durchgang zurück, mit Nachbild stand dort nur noch der letzte Durchgang („0k Dreiecke“) */
const DREI=(()=>{let n=0,letzt=0,an=false;const haken=()=>{try{const I=renderer.info,u=I.update;I.update=function(c,m,k){if(m===4)n+=c*(k||1)/3;return u.call(I,c,m,k);};an=true;}catch(e){}};
  return{bild(){if(!an)haken();if(n>0)letzt=n;n=0;},get zahl(){return letzt;}};})();
const FPSMON=(()=>{let el=null,b=0,n=0,cost=0,t0=0;
  function show(on){if(on&&!el){el=document.createElement('div');el.id='fpsmon';el.style.cssText='position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:60;background:rgba(0,0,0,.65);color:#e8dcc0;font:12px/1.3 ui-monospace,monospace;padding:4px 8px;border-radius:6px;pointer-events:none';document.body.appendChild(el);}if(el)el.hidden=!on;}
  function tick(t,c){n++;cost+=c;}   // ein gezeichnetes Kartenbild
  /* zählt wie Protokoll und Schlacht jedes Bild des Geräts; die Karte zeichnet absichtlich nicht jedes davon neu (ruhige Karte: höchstens 30) */
  function bild(t){if(!el)return;let S_=null;try{S_=ESCH;}catch(e){}if(S_)el.hidden=true;if(el.hidden){b=n=cost=t0=0;return;}
    b++;if(!t0)t0=t;if(t-t0<1000)return;el.textContent=`${(b*1000/(t-t0)).toFixed(0)} Bilder/s · ${(n*1000/(t-t0)).toFixed(0)} gezeichnet · ${(n?cost/n:0).toFixed(1)} ms · ${(DREI.zahl/1000).toFixed(0)}k Dreiecke · ${GFX.q}`;b=n=cost=0;t0=t;}
  return{show,tick,bild,ruht(){if(el)el.hidden=true;}};})();
/* ---- Spielprotokoll (27.12.): kleiner Flugschreiber. Alle 15 s eine Zeile (Ort, Bilder je Sekunde, längster Ruckler, Speicherzahlen), dazu Fehler und Abstürze.
   Bleibt auf dem Gerät (höchstens rund 40 KB), wird nirgendwohin gesendet; der Spieler kopiert es selbst. ---- */
const LOGB=(()=>{const KJ='imperium.log.jetzt',KA='imperium.log',MAX=90,t0=Date.now();let n=0,lz=0,mx=0,tk=0,tS=performance.now(),wo='',sturz=null,N={},alt=[];
  const lies=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d;}catch(e){return d;}};
  const J={v:'Datei '+(()=>{const d=new Date(document.lastModified);return isNaN(d)?'?':d.toLocaleString('de-DE');})(),t:t0,g:[(/(iPhone|iPad|Android|Macintosh|Windows)/.exec(navigator.userAgent)||['?'])[0]+(navigator.maxTouchPoints>1?' Touch':''),(/(CriOS|FxiOS|EdgiOS|Version|Chrome|Firefox)\/[\d.]+/.exec(navigator.userAgent)||[''])[0],screen.width+'×'+screen.height+'@'+(window.devicePixelRatio||1)],zu:0,e:[]};
  const V=lies(KJ,null);alt=lies(KA,[]);if(!Array.isArray(alt))alt=[];
  if(V&&V.e){if(!V.zu&&V.e.length){V.ab=1;const l=V.e[V.e.length-1];sturz={ort:l[1],txt:l[2]||''};}alt.push(V);while(alt.length>8||JSON.stringify(alt).length>38000)alt.shift();try{localStorage.setItem(KA,JSON.stringify(alt));}catch(e){}}
  const sich=()=>{try{localStorage.setItem(KJ,JSON.stringify(J));}catch(e){}},zeile=(a,b)=>{J.e.push([Math.round((Date.now()-t0)/1000),a,String(b||'').slice(0,280)]);if(J.e.length>MAX)J.e.splice(6,1);sich();};
  const ortJ=()=>{try{if(typeof ESCH!=='undefined'&&ESCH)return'Schlacht '+((ESCH.api&&ESCH.api.phase)||'lädt');if(typeof BATTLE!=='undefined'&&BATTLE)return'Schlacht alt';if(typeof S==='undefined'||!S)return'Menü';return'Karte Runde '+S.turn+' Epoche '+(ep()+1);}catch(e){return'Start';}};
  const probe=(t,jetzt)=>{const s=Math.max(.001,(t-tS)/1000);if(s<15&&!jetzt)return;let z='';try{const m=renderer.info.memory;z=' · '+m.textures+' Bilder, '+m.geometries+' Netze, '+Math.round(DREI.zahl/1000)+'k Dreiecke, Schärfe '+renderer.getPixelRatio();}catch(e){}
    zeile(ortJ(),(n/s).toFixed(0)+' B/s, längster Ruckler '+Math.round(mx)+' ms, '+tk+' über 50 ms'+z+' · '+GFX.q+(()=>{try{return(ESCH&&ESCH.api?', Schlacht '+ESCH.api.grafik:'')+' · '+GBUCH.zeile();}catch(e){return'';}})());n=0;mx=0;tk=0;tS=t;};
  const takt=t=>{if(lz){const d=t-lz;n++;if(d>mx)mx=d;if(d>50)tk++;probe(t);}lz=t;DREI.bild();FPSMON.bild(t);requestAnimationFrame(takt);};requestAnimationFrame(takt);
  let weg=false;const fehler=(a,m)=>{if(weg)return;m=String(m||'').slice(0,170);if(N[m]||Object.keys(N).length>24)return;N[m]=1;zeile(a,m);};
  addEventListener('error',e=>{if(e.message)fehler('FEHLER',e.message+' @'+(e.lineno||0)+':'+(e.colno||0));});addEventListener('unhandledrejection',e=>fehler('FEHLER',(e.reason&&(e.reason.stack||e.reason.message))||e.reason));
  const w0=console.warn;console.warn=function(...a){try{fehler('Hinweis',a.map(x=>x&&x.message||x).join(' '));}catch(e){}return w0.apply(console,a);};const f0=console.error;console.error=function(...a){try{fehler('FEHLER',a.map(x=>x&&(x.stack||x.message)||x).join(' '));}catch(e){}return f0.apply(console,a);};
  addEventListener('pagehide',()=>{J.zu=1;sich();});document.addEventListener('visibilitychange',()=>{J.zu=document.hidden?1:0;lz=0;tS=performance.now();n=0;mx=0;tk=0;sich();});
  zeile('Start','');
  const text=()=>{const L=['Imperium Spielprotokoll','Speicher = geschätzte MB auf der Grafikkarte (Bilder/Ziele/Netze/Bildschirm), „bis“ = Höchststand, „+“ = Hochgeladenes seit der letzten Zeile'];for(const s of alt.concat([J])){L.push('','== '+new Date(s.t).toLocaleString('de-DE')+' · '+s.v+' · '+(s.g||[]).join(' · ')+(s.ab?' · ENDE UNERWARTET (Absturz?)':''));for(const e of s.e||[])L.push(e[0]+' s | '+e[1]+' | '+e[2]);}
    try{for(const b of JSON.parse(localStorage.getItem('imperium.log.schlacht')||'[]'))L.push('',b);}catch(e){}return L.join('\n');};
  /* Schlachtbericht (29.12.): wer wann in den Kampf kam, wie lange er standhielt und mit welchen Verlusten; die letzten fünf Schlachten */
  const schlacht=(args,r)=>{const K='imperium.log.schlacht',Z=x=>x==null?'–':Math.round(x)+' s',L=['-- Schlacht '+(PROV_DEF[args.ti].city||PROV_DEF[args.ti].name)+' · Runde '+S.turn+' · '+new Date().toLocaleString('de-DE')+' · '+(r.rueckzug?'Rückzug':r.sieg?'Sieg':'Niederlage')+' nach '+Z(r.zeit)];
    for(const e of r.einheiten)L.push((e.seite?'  Feind ':'  Eigen ')+e.name+' | Mann '+e.np+'→'+e.rest+(e.geflohen?' (+'+e.geflohen+' geflohen)':'')+' | Mut '+e.mut+'→'+e.mutE+' | Kontakt '+Z(e.kontakt)+', im Kampf '+Z(e.kampf)+', davon in Flanke/Rücken '+Z(e.flanke)+', im Gedränge '+Z(e.gedraenge)+' | '+(e.flucht==null?'hielt stand':'floh bei '+Z(e.flucht))+' | Gegner höchstens '+e.gegner+' | Treffer '+e.kills);
    let A=[];try{A=JSON.parse(localStorage.getItem(K)||'[]');}catch(e){}A.unshift(L.join('\n'));A.length=Math.min(A.length,5);localStorage.setItem(K,JSON.stringify(A));};
  return{ort:(a,b)=>zeile(a,b),verlust(b){probe(performance.now(),true);zeile('GRAFIK WEG',b+' · '+(()=>{try{return GBUCH.zeile()+' · größte: '+GBUCH.groesste();}catch(e){return'';}})());weg=true;},text,schlacht,get sturz(){return sturz;}};})();
/* Nach einem Absturz in der Schlacht eine Stufe sparsamer weiter, einmal und mit Ansage */
setTimeout(()=>{try{const s=LOGB.sturz;if(!s||!/^Schlacht/.test(s.ort))return;const t=GSTUFE.sturz();gfxApply();toast('Die letzte Schlacht brach ab. '+t);}catch(e){}},4000);
function openGfx(){const D={leicht:['Leicht','Einfache Kartenfiguren, kein Kartenleben, keine Figurenschatten, geringere Auflösung. Für ältere Geräte.'],mittel:['Mittel','Detaillierte Figuren mit Schatten, weniger Kartenleben (Herden, Karren, Boote, Lagerfeuer).'],hoch:['Hoch','Alles an, volle Auflösung. Das Gerät wird schneller warm.']};
  showModal(`<h2>Grafik</h2><p class="plintro">Ruckelt das Spiel oder wird das iPad warm, wähle eine Stufe niedriger. <b>${GSTUFE.text()}</b></p><div class="gqc">${['leicht','mittel','hoch'].map(q=>`<button type="button" class="gqk q-${q}${GFX.q===q?' on':''}" data-gq="${q}"><span class="gqi" style="background-image:url('${pkUrl('ui_gfx_'+q)||`img/ep_${ep()}.webp`}')"></span><b>${D[q][0]}</b><small>${D[q][1]}</small>${GSTUFE.marke(q)?'<small><b>Nach einem Absturz gesenkt</b></small>':''}${GFX.q===q?'<span class="gqs">✓</span>':''}</button>`).join('')}</div>
  <div class="plqs"><div class="plq"><img class="uico" src="img/ui_karte.webp" alt=""><div class="plt"><b>Kinomomente</b><small>Höchstens drei kurze Augenblicke je Schlacht, in Zeitlupe. Ein Tipp beendet sie.</small></div><div class="plc"><label class="sw"><span>An</span><input type="checkbox" id="gFilm"${GFX.film!==false?' checked':''}></label></div></div><div class="plq"><img class="uico" src="img/ui_runde.webp" alt=""><div class="plt"><b>Leistungsanzeige</b><small>Zeigt die Bilder pro Sekunde am Kartenrand.</small></div><div class="plc"><label class="sw"><span>An</span><input type="checkbox" id="gFps"${GFX.fps?' checked':''}></label></div></div>
  <div class="plq"><img class="uico" src="img/ui_hof.webp" alt=""><div class="plt"><b>Spielprotokoll</b><small>Notiert Bildrate, Fehler, Abstürze und deine letzten fünf Schlachten auf diesem Gerät. Kopieren und in den Chat einfügen.</small></div><div class="plc"><button type="button" class="btn" id="gLog" style="width:auto;margin-left:auto">Kopieren</button></div></div><div class="plq"><img class="uico" src="img/ui_hof.webp" alt=""><div class="plt"><b>Echtzeitschlacht mit Einzelsoldaten</b><small>Einzelne Soldaten, Reiterei, Fernkampf. Alle Epochen, auch der Sturm auf Mauern. Braucht mehr Leistung, auf dem iPad noch nicht getestet.</small></div><div class="plc"><label class="sw"><span>An</span><input type="checkbox" id="gEsch"${ESCFG.an?' checked':''}></label></div></div>
  <div class="plq"><img class="uico" src="img/ui_hilfe.webp" alt=""><div class="plt"><b>Schwierigkeit der Schlachten</b><small>Gilt nur für den Gegner in der neuen Echtzeitschlacht.</small></div><div class="plc"><div class="seg" id="gBd">${BDIFF_N.map((n,i)=>`<button data-gbd="${i}" class="${i===(S?bdiffNow():startBDiff)?'on':''}">${n}</button>`).join('')}</div></div></div><div class="plq"><img class="uico" src="img/ui_hilfe.webp" alt=""><div class="plt"><b>Schlachttempo</b><small>Ruhig: längere Schlachten mit Zeit zum Führen. Zügig: rascher entschieden. Gilt ab der nächsten Schlacht.</small></div><div class="plc"><div class="seg" id="gSt">${STEMPO_N.map((n,i)=>`<button data-gst="${i}" class="${i===stempo?'on':''}">${n}</button>`).join('')}</div></div></div></div>`,[]);
  document.querySelectorAll('[data-gq]').forEach(b=>b.onclick=()=>{GFX.q=b.dataset.gq;GSTUFE.gewaehlt();BRIDGEG=null;RIV_KN=-1;try{applyKnown();}catch(e){}gfxSave();gfxApply();openGfx();});
  $('#gLog').onclick=()=>{const x=LOGB.text(),b=$('#gLog'),ok=()=>{b.textContent='Kopiert ✓';};const alt=()=>{const a=document.createElement('textarea');a.value=x;a.readOnly=true;a.style.cssText='width:100%;height:30vh;font:12px monospace';b.closest('.plqs').appendChild(a);a.focus();a.select();};try{navigator.clipboard.writeText(x).then(ok,alt);}catch(e){alt();}};
  $('#gFilm').onchange=e=>{GFX.film=e.target.checked;gfxSave();};
  $('#gFps').onchange=e=>{GFX.fps=e.target.checked;gfxSave();FPSMON.show(GFX.fps);};
  $('#gEsch').onchange=e=>{ESCFG.an=e.target.checked;try{localStorage.setItem('imperium.esch',JSON.stringify(ESCFG));}catch(x){}};
  document.querySelectorAll('[data-gst]').forEach(b=>b.onclick=()=>{stempoSetzen(+b.dataset.gst);document.querySelectorAll('[data-gst]').forEach(c=>c.classList.toggle('on',c===b));});
  document.querySelectorAll('[data-gbd]').forEach(b=>b.onclick=()=>{const v=+b.dataset.gbd;if(S)S.bdiff=v;else startBDiff=v;try{localStorage.setItem('imperium.bdiff',v);}catch(x){}document.querySelectorAll('[data-gbd]').forEach(c=>c.classList.toggle('on',c===b));});}
function openAudio(){
  const c=AUDIO.cfg;
  const pl=(ico,t,sub,ctl,cls)=>`<div class="plq${cls?' '+cls:''}"><img class="uico" src="img/ui_${ico}.webp" alt=""><div class="plt"><b>${t}</b><small>${sub}</small></div><div class="plc">${ctl}</div></div>`;
  showModal(`<h2>Ton und Musik</h2><div class="plqs">
  ${pl('ton','Musik','Je Kultur und Epoche. Solange ein Stück lädt, spielt die live komponierte Musik.',`<label class="sw"><span>An</span><input type="checkbox" id="aMus"${c.music?' checked':''}></label><input type="range" class="plr" id="aMv" min="0" max="1" step="0.05" value="${c.mv}" aria-label="Lautstärke Musik">`)}
  ${pl('runde','Musikstil','Aufgenommene Stücke oder live gespielte Klassik.',`<div class="seg" id="aMt"><button data-mt="1">Komponiert</button><button data-mt="0">Klassisch (live)</button></div>`)}
  ${pl('chronik','Sprecher','Wer Geschichten und Ereignisse vorliest. Auf dem iPad klingt eine deutsche Premium-Stimme (Bedienungshilfen → Gesprochene Inhalte → Stimmen) am besten.',`<div class="seg" id="aNarr"><button data-nr="0">Gerätestimme</button><button data-nr="1">Erzähler</button></div>`)}
  ${pl('hof','Berater-Stimmen','Höchstens ein kurzer Satz pro Runde: beim Rat und bei dringenden Warnungen. „Alles“ ergänzt Siege, Verluste und Berichte. Nie während einer Erzählung oder Schlacht.',`<div class="seg" id="aRv"><button data-rv="aus">Aus</button><button data-rv="dring">Nur Dringendes</button><button data-rv="alle">Alles</button></div><input type="range" class="plr" id="aRvv" min="0" max="1" step="0.05" value="${RATV.cfg.vol}" aria-label="Lautstärke Berater">`)}
  ${pl('bedrohung','Effekte','Schwerter, Münzen, Marschtritt.',`<label class="sw"><span>An</span><input type="checkbox" id="aSfx"${c.sfx?' checked':''}></label><input type="range" class="plr" id="aSv" min="0" max="1" step="0.05" value="${c.sv}" aria-label="Lautstärke Effekte">`)}</div>`,[]);
  AUDIO.init();
  try{const ur=()=>document.querySelectorAll('#aRv [data-rv]').forEach(b=>b.classList.toggle('on',b.dataset.rv===RATV.cfg.on));ur();document.querySelectorAll('#aRv [data-rv]').forEach(b=>b.onclick=()=>{RATV.set('on',b.dataset.rv);ur();AUDIO.sfx('click');});$('#aRvv').oninput=e=>RATV.set('vol',+e.target.value);}catch(e){}
  $('#aMus').onchange=e=>AUDIO.set('music',e.target.checked);try{const upd=()=>document.querySelectorAll('#aNarr [data-nr]').forEach(b=>b.classList.toggle('on',(b.dataset.nr==='1')===(NARR.cfg.rec===true)));upd();document.querySelectorAll('#aNarr [data-nr]').forEach(b=>b.onclick=()=>{NARR.set('rec',b.dataset.nr==='1');upd();});}catch(e){}
  try{const um=()=>document.querySelectorAll('#aMt [data-mt]').forEach(b=>b.classList.toggle('on',(b.dataset.mt==='1')===(c.mtrack!==false)));um();document.querySelectorAll('#aMt [data-mt]').forEach(b=>b.onclick=()=>{AUDIO.set('mtrack',b.dataset.mt==='1');um();});}catch(e){}
  $('#aSfx').onchange=e=>{AUDIO.set('sfx',e.target.checked);AUDIO.sfx('click');};
  $('#aMv').oninput=e=>AUDIO.set('mv',+e.target.value);
  $('#aSv').oninput=e=>AUDIO.set('sv',+e.target.value);
  $('#aSv').onchange=()=>AUDIO.sfx('recruit');
  $('#dialog').insertAdjacentHTML('beforeend','<p class="note plfoot">Instrumentenklänge: FluidR3 GM Soundfont von Frank Wen, aufbereitet von midi-js-soundfonts, Lizenz CC BY 3.0. Musik erzeugt mit MusicGen (Meta), CC-BY-NC 4.0.</p>');
}

