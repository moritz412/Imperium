/* ===================== UI ===================== */
const UI={sel:null,army:null,mode:'idle',preview:null};
let busy=false;

// ---------- Stadtansicht: Kamera umkreist die Stadt, rechts Gebäude, Betriebe und Lage ----------
let CITYV=null;
function citySmall(){try{return matchMedia('(orientation:landscape) and (max-height:560px), (max-width:760px)').matches;}catch(e){return false;}}
function openCityView(pi){if(CITYV)closeCityView(true);CITYV={pi,cam:{tx:CAM.tx,tz:CAM.tz,d:CAM.d,yaw:CAM.yaw||0}};CAM.yaw=CAM.yaw||0;const c=CAP[pi];camTween={tx:c.x,tz:c.z+0.15,d:2.7};
  let el=$('#cityPanel');if(!el){el=document.createElement('div');el.id='cityPanel';document.body.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-cv]');if(!b||b.disabled)return;const a=b.dataset.cv,P=S.prov[CITYV.pi];
      if(a==='close'){closeCityView();return;}
      if(a==='cancel'){askCancelBuild(CITYV.pi,null);return;}
      if(a==='up'){if(startBuild(S.player,CITYV.pi,b.dataset.k)){AUDIO.sfx('build');toast(`${bName(b.dataset.k)} wird ausgebaut`);}refresh();return;}
      if(a==='new'){const cp=CITYV.pi;if(citySmall())closeCityView(true);UI.sel=cp;UI.mode='buildmenu';$('#sheet').classList.remove('collapsed');refresh();return;}
      if(a==='rec'){const cp=CITYV.pi;if(citySmall())closeCityView(true);UI.sel=cp;UI.mode='recruit';$('#sheet').classList.remove('collapsed');refresh();return;}});}
  el.hidden=false;document.body.classList.add('cityopen');renderCityPanel();AUDIO.sfx('click');}
function closeCityView(quiet){if(!CITYV)return;const o=CITYV.cam;CITYV=null;const el=$('#cityPanel');if(el)el.hidden=true;document.body.classList.remove('cityopen');CAM.yaw=o.yaw;camTween={tx:o.tx,tz:o.tz,d:o.d};if(typeof updateNorth==='function')updateNorth();needRender=3;}
function renderCityPanel(){if(!CITYV)return;const pi=CITYV.pi,P=S.prov[pi],d=PROV_DEF[pi],own=P.owner===S.player,el=$('#cityPanel');if(!el)return;
  const t=P.tier||0,ord=provOrder(pi),tierN=['Siedlung','Stadt','Provinzzentrum','Hauptstadt'][(CITY[pi].tier||1)-1];
  const card=(k,isB)=>{const D=isB?BUILDINGS[k]:BUILDINGS[k],lv=P.b[k];const c=own&&lv<3?canBuild(S.player,pi,k):null;
    return`<div class="cvcard">${bImg(k)}<b>${esc(D.name)} <span class="lvl">${roman(lv)}</span></b><small>${esc((D.fx&&D.fx[lv-1])||'')}</small>${c?`<button class="btn sm${c.ok?' primary':''}" data-cv="up" data-k="${k}"${c.ok?'':' disabled'} title="${esc(c.why||'')}">${c.ok?`Ausbau ${roman(lv+1)} · ${c.cost}`:'Ausbau '+roman(lv+1)}</button>`:''}</div>`;};
  const bl=BKEYS.filter(k=>P.b[k]>0),el2=EKEYS.filter(k=>P.b[k]>0),free=slotsOf(pi)-slotsUsed(pi);
  let h=`<div class="cvhead"><div><span class="eyebrow">${tierN} · ${esc(d.name)}</span><h2>${esc(d.city)}</h2><p>${esc(FACTIONS[P.owner].name)} · ${Math.round(d.tax*420*P.pop).toLocaleString('de-DE')} Einwohner · ${tierName(t)}</p></div><button class="iconbtn" data-cv="close" aria-label="Zurück zur Karte">✕</button></div>
  <div class="stats"><div><span>Steuern</span><b>+${fq1(provIncome(pi))}</b></div><div><span>Ordnung</span><b class="${ord<0?'ord-neg':'ord-pos'}">${fmtNum(ord)}</b></div><div><span>Garnison</span><b>${P.gar}/${garMax(pi)}</b></div></div>`;
  if(P.build)h+=`<div class="cvbuild">🔨 Im Bau: <b>${esc(bName(P.build.k))}</b> · noch ${P.build.t} ${P.build.t===1?'Runde':'Runden'}${own?` <button class="btn" data-cv="cancel" style="margin-left:8px;min-height:32px;padding:0 10px">Abbrechen</button>`:''}</div>`;
  if(own&&ratGross())h+=`<div id="cvRolle">${rolleKarte(pi)}</div>`;
  h+=`<h3>Gebäude · ${slotsUsed(pi)}/${slotsOf(pi)}</h3><div class="cvgrid">${bl.map(k=>card(k,true)).join('')}${own&&free>0?Array.from({length:free},()=>`<button class="cvcard empty" data-cv="new"${P.build?' disabled':''}>＋<small>Freier Bauplatz</small></button>`).join(''):''}</div>`;
  h+=`<h3>Betriebe · ${betrUsed(pi)}/${betrSlots(pi)}</h3><div class="cvgrid">${el2.map(k=>card(k,false)).join('')||'<p class="note">Noch keine Betriebe.</p>'}</div>`;
  if(own)h+=`<div class="row" style="margin-top:10px"><button class="btn" data-cv="new"${P.build?' disabled':''}>Bauen</button><button class="btn" data-cv="rec"${P.rec>0?'':' disabled'}>Ausheben (${P.rec})</button>${ratGross()?'':'<button class="btn primary" data-cv="close">Zur Karte</button>'}</div>`;
  else h+=`<div class="row" style="margin-top:10px">${ratGross()?'':'<button class="btn primary" data-cv="close">Zur Karte</button>'}</div>`;
  el.innerHTML=h;}
function refresh(){if(!S)return;if(S.capQ&&S.capQ.length&&!S.mp)setTimeout(showConquest,250);try{if(!S.titles)updateTitles(true);ensureNem();}catch(e){console.warn(e);}try{syncFleets();}catch(e){console.warn(e);}try{syncCities();}catch(e){console.warn(e);}try{checkMissions();}catch(e){console.warn(e);}if(discover())applyKnown();try{syncLabels();}catch(e){}syncTiles();syncRoads();syncFlow();syncTokens();syncPath();renderTop();renderSheet();renderHint();try{renderSlotBar();}catch(e){console.warn('Bauleiste',e);}if(CITYV)renderCityPanel();}
function refreshOwnership(){faithReset();try{syncTrade();}catch(e){console.warn('Routen',e);}try{syncMarks();}catch(e){console.warn('Spuren',e);}try{updateTitles();nemCheckFall();}catch(e){console.warn(e);}syncWonders();syncTiles();syncRoads();syncBorders();syncCities();syncLabels();syncTokens();try{syncRealmLabels();}catch(e){}}
function renderTop(){
  const f=FACTIONS[S.player],inc=income(S.player).net;
  $('#facCrest').setAttribute('style',cst(S.player));$('#facName').textContent=f.name;{const r=facRank(S.player);$('#facRank').textContent=`${RANK_ICO[r]} ${mainTitle(S.player)} · ${staatsform(S.player)}`;}try{renderNemTop();}catch(e){}
  $('#gold').textContent=Math.round(S.fac[S.player].gold);
  const ie=$('#inc');ie.textContent=(inc>=0?'+':'')+Math.round(inc);ie.className='inc '+(inc>=0?'pos':'neg');
  {const Se=SEASONS[season()];$('#year').innerHTML=esc(fmtYear(S.year))+'<span class="ssn"> · '+Se.ico+' '+esc(Se.n)+'</span>';$('#year').title=Se.n+': '+Se.d;}$('#epochName').textContent=EPOCHS[ep()].name;
  const F=S.fac[S.player],rb=$('#resBtn');$('#resPct').textContent=F.res?Math.floor(F.res.prog/TECH_BY[F.res.id].cost*100)+' %':'Forschung';rb.classList.toggle('idle',!F.res);
  $('#endBtn').disabled=S.over;{const m=$('#endMed');m.hidden=false;m.classList.toggle('dis',!!S.over);$('#endMedR').textContent=`Runde ${S.turn}`;}try{renderTodo();}catch(e){}
}
let toastT=0;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.remove('out');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.add('out'),2600);}
function renderHint(){const h=$('#hint');if(UI.mode==='move')$('#legend').hidden=true;else renderLegend();if(UI.mode==='move'){h.hidden=false;$('#hintText').innerHTML=UI.preview!=null?'Am Ziel bestätigen oder ✕':'Ziel antippen <small style="display:block;font-size:11.5px;opacity:.85"><b style="color:#9fdc7c">grün</b> diese Runde · <b style="color:#f0cf6a">gelb</b> später</small>';}else h.hidden=true;}

function armyRow(a,clickable=true){
  const mine=a.f===S.player;
  const tag=mine?(a.hnPass?(a.hnPass.heim?'<span class="tag">⚓ Heimfahrt</span>':'<span class="tag">⛰ im Pass</span>'):a.fz?'<span class="tag">⚑ Feldzug</span>':a.goal!=null?'<span class="tag">unterwegs</span>':a.mp>0?'<span class="tag">bereit</span>':'<span class="tag off">marschiert</span>'):'';
  return `<button class="arow" data-act="army" data-id="${a.id}"${clickable?'':' disabled'}><span class="crest" style="${cst(a.f)}"></span><span class="nm"><b>${esc(a.name)}</b><small>${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · ${armyMen(a)} Mann${a.gen?` · ${esc(a.gen.n)}, Stufe ${a.gen.lvl}`:''}</small></span>${tag}<span class="pw num" title="Stärke">${Math.round(armyPower(a))}</span></button>`;
}
(()=>{const sh=document.getElementById('sheet');if(!sh||!window.MutationObserver)return;const up=()=>document.body.classList.toggle('shopen',!sh.hidden&&!sh.classList.contains('collapsed')&&getComputedStyle(sh).display!=='none');new MutationObserver(up).observe(sh,{attributes:true,attributeFilter:['class','hidden','style']});up();})();
function renderSheet(){
  const body=$('#shBody'),m=UI.mode;let title='Befehle',html='';
  if(m==='idle'||UI.sel==null&&m!=='army'&&m!=='move'){
    const mine=S.armies.filter(a=>a.f===S.player),ready=mine.filter(a=>a.mp>0);
    const RG=typeof ratGross==='function'&&ratGross();if(RG){title='Rat';html='<div id="ratK"></div>';}
    else html=`<p class="note" style="margin-top:0">Tippe auf eine Provinz oder ein Heer. Ziehen verschiebt die Karte, zwei Finger zoomen.</p>`;
    if(!RG&&!S.fac[S.player].res)html+=`<p class="note" style="color:var(--bronze-hi)">Keine Forschung gewählt. Tippe oben auf „Forschung“.</p>`;
    const unrest=provsOf(S.player).filter(pi=>provOrder(pi)<0);
    if(!RG&&unrest.length)html+=`<p class="note" style="color:var(--danger)">Unruhe in ${unrest.map(pi=>esc(PROV_DEF[pi].name)).join(', ')}.</p>`;
    if(hordeActive()){const F=S.fac.horde,left=F.hz?F.hz.dur-(S.turn-F.hz.t0):0;html+=`<p class="note crisisline">🔥 ${esc(FACTIONS.horde.name)} ziehen über das Land: ${provsOf('horde').length} Provinzen, ${S.armies.filter(a=>a.f==='horde').length} Heere. Der Heerzug zerfällt in etwa ${Math.max(1,left)} Runden.</p>`;}
    if(rmOn()&&rmFl().rm_kon){html+=`<div class="dynline"><span>Konsul ${esc(RM_KON[rmFl().rm_kon.i].n)}</span><small>Neuwahl in ${Math.max(0,rmFl().rm_next-S.turn)} Runden</small></div>`;}
    else{const D=dynOf(S.player),R=D.ruler,hh=dynHeir(S.player);html+=`<button class="dynline" data-act="fam"><span>👑 ${esc(R.n)} (${R.age})${D.regent?' · Regentschaft':''}</span><small class="${hh?'':'badc'}">${hh?'Erbe: '+esc(hh.n)+' ('+hh.age+')':'Kein Erbe'}</small></button>`;}
    html+=scenHtml()+storyHtml();html+=missionsHtml();
    html+=`<h3>Deine Heere · ${ready.length} bereit</h3><div class="list">${mine.map(a=>armyRow(a)).join('')||'<p class="note">Keine Heere. Hebe in einer eigenen Provinz Truppen aus.</p>'}</div>`;
    {const E=S.fac[S.player].eco;if(E&&(E.foodR<1||(E.civN>0&&E.civR<0.9)))html+=`<p class="note" style="color:var(--bronze-hi)">${E.foodR<1?`Nahrung nur ${Math.round(E.foodR*100)} %. `:''}${E.civN>0&&E.civR<0.75?'Siedlungen unterversorgt. ':''}Details unter Wirtschaft.</p>`;}
    html+=`<p class="note">Ziel: ${winTarget()} von ${activeCount()} Provinzen halten. Du besitzt ${provsOf(S.player).length}.</p>`;
  }else if(m==='embark'||m==='fsail'){UI.mode=m==='fsail'?'fsail':'fleet';const fh=fleetSheetHtml();if(fh==null){UI.mode='idle';UI.fleet=null;return renderSheet();}const fl=S.fleets.find(x=>x.id===UI.fleet);title=fl.name+(m==='fsail'?' · Segeln':'');html=fh;
  }else if(m==='fleet'){const fh=fleetSheetHtml();if(fh==null){UI.mode='idle';UI.fleet=null;return renderSheet();}const fl=S.fleets.find(x=>x.id===UI.fleet);title=fl.name;html=fh;
  }else if(m==='prov'){
    const pi=UI.sel,d=PROV_DEF[pi],P=S.prov[pi],f=FACTIONS[P.owner],own=P.owner===S.player,free=P.owner==='frei',ord=provOrder(pi);
    title=d.name;
    const FI=free?freeInfo(pi):null;
    const LG=free?leagueOf(pi):null;
    html=`<div class="ptitle"><span class="crest" style="${free?cstFree(pi):cst(P.owner)}"></span><div><h2>${esc(d.name)}</h2><p>${FI?`<b>${esc(FI.name)}</b> · `:''}${esc(d.city)}${d.cap?' (Hauptstadt)':''}${pKind(pi)?` · ${KIND[pKind(pi)].ico} ${esc(kindName(pi))}`:''} · ${esc(f.name)}</p></div></div>
    <div class="stats"><div><span>Steuern</span><b>${free?'–':'+'+fq1(provIncome(pi))}</b></div><div><span>Ordnung</span><b class="${free?'':ord<0?'ord-neg':'ord-pos'}">${free?'–':fmtNum(ord)}</b></div><div><span>Garnison</span><b>${P.gar}/${garMax(pi)}</b></div></div>
    <p class="note" style="margin:-6px 0 8px">${!free?`<span class="${HARV[harvOf(pi)].c}">${HARV[harvOf(pi)].n}${harvOf(pi)!==2?` (Getreide ${harvMul(pi)>=1?'+':'−'}${Math.round(Math.abs(harvMul(pi)-1)*100)} %)`:''}</span>${messeOn(P)?' · Messe läuft':''}${P.jm===S.turn?' · Jahrmarkt':''} · `:''}${Math.round(d.tax*420*P.pop).toLocaleString('de-DE')} Einwohner · Verteidigung ${Math.round(provDefense(pi))}${P.b.walls>0?` · Mauern ${roman(P.b.walls)}: Sturm ohne Belagerung schwer`:''} · ${TER[pter(pi)].n}</p>${bChips(pi)}<div class="sheet-slots">${slotBarHtml(pi)}</div>`;
    if(nbMauer(pi)&&hatMauer(pi))html+=`<div class="siegebox">${nbMauer(pi)>=.75?'Bresche in der Mauer':'Mauern beschädigt'} · ${siegeAt(pi)?'keine Ausbesserung während der Belagerung':`noch ${nbFrist(pi)} ${nbFrist(pi)===1?'Runde':'Runden'}`}</div>`;
    {const sv=dvSev(pi);if(sv>0){const D=P.dv,rec=!(D.a>0);html+=`<div class="siegebox">🔥 ${rec?'Erholt sich von der Verwüstung':'Verwüstet'} · noch ${rec?D.r:D.a} ${(rec?D.r:D.a)===1?'Runde':'Runden'}<small>${rec?'Die Wirkung klingt Runde um Runde ab.':'Danach folgen '+(D.r0||RZ_REC)+' Runden Erholung.'} Steuern −${Math.round((1-dvTaxMul(pi))*100)} %, Wachstum −${Math.round((1-dvGrow(pi))*100)} %, neue Plünderung bringt nur ${Math.round((1-0.85*sv)*100)} % der Beute.</small></div>`;}}
    {const R=REG[d.reg],mine=R.provs.filter(i=>S.prov[i].owner===S.player).length,full=regionHeld(S.player,d.reg);
     html+=rmBundHtml(pi)+integHtml(pi)+defectHtml(pi)+kbHtml(pi)+feat3ProvHtml(pi)+tierHtml(pi)+kindHtml(pi)+capMoveHtml(pi)+fiefHtml(pi)+inqHtml(pi)+lnHtml(pi);
     html+=`<button class="regline${full?' full':''}${REGHL===d.reg?' on':''}" data-act="region"><span>Region</span><b>${esc(R.name)}</b><em>${mine}/${R.provs.length}</em><i class="regshow">${REGHL===d.reg?'Ausblenden':'Zeigen'}</i></button>`+(full?'<p class="note" style="margin:4px 0 0;color:var(--good)">Vereint: Steuern +'+Math.round(REG_TAX*100)+' %, Ordnung +1 in allen Provinzen der Region.</p>':'');}
    if(own)html+=`<button class="dynline" data-act="regview"><span>🗺 Regionsansicht: ${esc(REG[d.reg].name)}</span><small>Alle Siedlungen, Bauen, Bauschlange</small></button>`;
    html+=`<button class="dynline" data-act="cityview"><span>🏛 Stadtansicht: ${esc(d.city)}</span><small>Gebäude, Betriebe, Ausbau</small></button>`;
    if(own)html+=`<div class="row"><button class="btn primary" data-act="recruit"${P.rec>0?'':' disabled'}><img class="uico bico" src="img/ui_ausheben.webp" alt="" draggable="false">Ausheben (${P.rec})</button>${bBusy(pi)?'':`<button class="btn" data-act="buildmenu"><img class="uico bico" src="img/ui_bauen.webp" alt="" draggable="false">Bauen${P.build?' (2. Bauplatz)':''}</button>`}${P.build?`<button class="btn" data-act="cancelbuild"><img class="uico bico" src="img/ui_bauen.webp" alt="" draggable="false">Bau abbrechen · ${esc(bName(P.build.k))}</button>`:''}${P.build2?`<button class="btn" data-act="cancelbuild2">Bau abbrechen · ${esc(bName(P.build2.k))}</button>`:''}${P.b.port>0?`<button class="btn" data-act="ship" data-p="${pi}"${canBuildShip(S.player,pi).ok?'':' disabled'}>Schiff · ${shipCost(S.player)}</button>`:''}</div>${P.b.port>0&&blockaded(pi)?'<p class="note" style="color:var(--danger);margin:4px 0 0">Der Hafen ist von einer feindlichen Flotte blockiert.</p>':''}`;
    else{
      if(free&&FI){html+=`<p class="note" style="margin:6px 0">${FI.d}</p>`;if(LG)html+=`<p class="note" style="margin:0 0 6px"><b>${esc(LG.name)}</b> · ${LG.mem.length} Mitglieder: ${LG.mem.map(i=>esc(PROV_DEF[i].name)).join(', ')}. Wer ein Mitglied erobert, macht sich den ganzen Bund zum Feind: Garnisonen der anderen +30 %, 12 Runden keine Verträge.${leagueAngry(S.player,pi)?' <span class="badc">Der Bund ist dir gerade feindlich gesinnt.</span>':''}</p>`;const pc=canProtect(S.player,pi);
        if(P.prot&&P.prot.f===S.player)html+=`<p class="note" style="color:var(--good)">Unter deinem Schutz seit ${S.turn-P.prot.since} Runden · Anschluss in ${Math.max(0,10-(S.turn-P.prot.since))} Runden · ${protCost(pi)} Gold je Runde.</p><div class="row"><button class="btn" data-act="protoff">Schutzvertrag kündigen</button></div>`;
        else if(FI.type!=='holy'&&pc.ok)html+=`<button class="angb" data-act="prot"><b>Schutzvertrag</b><i>${protCost(pi)} Gold je Runde</i><small>Nach 10 Runden gehört die Provinz friedlich dir</small></button>`;
        if(FI.type==='tribe'){const ha=canHireAux(S.player,pi);if(ha.ok||ha.why)html+=`<button class="angb" data-act="aux"${ha.ok?'':' disabled'}><b>Hilfstruppen</b><i>${auxCost(pi)} Gold</i><small>${ha.ok?'Ein neues Heer steht sofort nebenan bereit':ha.why}</small></button>`;}}
      if(free&&ep()>=3){const c=canColonize(S.player,pi);if(c.ok||/Gold|Hafen/.test(c.why))html+=`<div class="row"><button class="btn${c.ok?' primary':''}" data-act="colonize"${c.ok?'':' disabled'}>Kolonie gründen · ${colonyCost()} Gold</button></div>${c.ok?'<p class="note" style="margin:2px 0 0">Die Provinz gehört dir sofort, mit kleiner Garnison, wenig Bevölkerung und Unruhe 2.</p>':`<p class="note" style="margin:4px 0 0">${c.why}</p>`}`;}
      if(!free){const pc=canPost(S.player,pi);if(pc.ok||/Gold|Posten/.test(pc.why||''))html+=`<div class="row"><button class="btn${pc.ok?' primary':''}" data-act="post"${pc.ok?'':' disabled'}>⚖ Handelsposten gründen · ${postCost()} Gold</button></div><p class="note" style="margin:2px 0 0">${pc.ok?`+${postInc()} Gold je Runde, die Handelsroute trägt 30 % mehr. Geht bei Krieg verloren.`:esc(pc.why)}</p>`;else if(postsOf(S.player).some(x=>x.pi===pi))html+=`<p class="note okc">⚖ Dein Handelsposten: +${postInc()} Gold je Runde.</p>`;}
      if(!free)html+=`<div class="dipline"><span>${dipBadge(P.owner)} Beziehung ${fmtNum(relation(P.owner,S.player))}</span><button class="btn" data-act="dip">Diplomatie</button></div>`;
      const atk=S.armies.filter(a=>a.f===S.player&&a.mp>0&&reachMap(a,0).get(pi)?.t===0);
      if(atk.length)html+=`<h3>Angreifen mit${atWar(S.player,P.owner)?'':' (bedeutet Krieg)'}</h3><div class="list">${atk.map(a=>`<button class="arow" data-act="attackFrom" data-id="${a.id}"><span class="crest" style="${cst(a.f)}"></span><span class="nm"><b>${esc(a.name)}</b><small>aus ${esc(PROV_DEF[a.p].name)}</small></span><span class="pw num">${Math.round(armyPower(a))}</span></button>`).join('')}</div>`;
    }
    {const sg=siegeAt(pi);if(sg){const a=getArmy(sg.aid);html+=`<div class="siegebox">⛺ Belagert von ${esc(FACTIONS[a.f].name)} (${esc(a.name)}) seit ${sg.t} ${sg.t===1?'Runde':'Runden'} · Mauern ${Math.round(siegeMul(pi)*100)} %<small>Die Garnison hungert aus und ergibt sich spätestens nach acht Runden.${P.owner===S.player?' Schlage das belagernde Heer, um die Stadt zu befreien.':''}</small></div>`;}}
    html+=faithHtml(pi);
    html+=featHtml(pi)+netHtml(pi);
    html+=buildingsHtml(pi)+specHtml(pi)+profHtml(pi);try{html+=amkProvHtml(pi);}catch(e){console.warn('Amerika',e);}
    if(own&&(P.b.market||0)>=2){const c=canMesse(S.player,pi),on=messeOn(P);html+=`<div class="row"><button class="btn${c.ok?' primary':''}" data-act="messe"${c.ok?'':' disabled'}>🎪 Messe ausrichten · ${messeCost(pi)} Gold</button></div><p class="note" style="margin:2px 0 0">${on?`Messe läuft noch ${P.messe-S.turn+1} ${P.messe-S.turn===0?'Runde':'Runden'}.`:c.ok?'3 Runden: Steuern +30 % hier, +10 % in eigenen Nachbarprovinzen, Ordnung +1.':esc(c.why)}</p>`;}
    if(own&&(ord<3||festOn(P)||P.festCd>S.turn)){const fc=festCost(pi),on=festOn(P),cd=P.festCd>S.turn&&!on;html+=`<div class="row"><button class="btn${ord<0&&!on&&!cd?' primary':''}" data-act="fest"${on||cd||S.fac[S.player].gold<fc?' disabled':''}>${FEST_N[ep()]} · ${fc} Gold</button></div><p class="note" style="margin:2px 0 0">${on?`Läuft noch ${P.fest-S.turn+1} ${P.fest-S.turn===0?'Runde':'Runden'}: Ordnung +3.`:cd?`Wieder möglich in ${P.festCd-S.turn} Runden.`:'Ordnung +3 für 4 Runden, danach 4 Runden Pause.'}</p>`;}
    if(own){const parts=orderParts(pi),pos=parts.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),neg=parts.filter(x=>x[1]<0).sort((a,b)=>a[1]-b[1]);let tp=[];try{tp=taxParts(pi);}catch(e){}
      html+=`<details class="brk" data-fold="ordbrk"${FOLD.has('ordbrk')?' open':''}><summary>Ordnung im Detail · ${fmtNum(ord)}</summary>${ordGroupsHtml(pi,parts)}<p class="note">${ord<0?' Unter 0 sinken Steuern und Bevölkerung. Ab −4 droht ohne Truppen ein Aufstand.':ord>5?` Hohe Ordnung: Steuern +${Math.round(ordTaxBonus(ord)*100)} % (höchstens +10 % ab Ordnung 10).`:' Ab Ordnung 5 steigen die Steuern leicht.'} Steuerboni aus Forschung und Reformen: ${Math.round((techBonus(S.player,'tax')+(hasTech(S.player,'coinage')?0.1:0))*100)} %, davon wirksam ${Math.round(taxBonusEff(S.player)*100)} % (Grenze in dieser Epoche ${Math.round(TAX_CAP[ep()]*100)} %, abnehmender Ertrag).</p></details><details class="brk" data-fold="taxbrk"${FOLD.has('taxbrk')?' open':''}><summary>Steuern im Detail · ${provIncome(pi).toLocaleString('de-DE')} Gold</summary><ul class="brkl">${tp.map(([l,v])=>`<li><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul></details>`;}
    {const fs=fleetsAt(pi);if(fs.length)html+=`<h3>Flotten vor der Küste</h3><div class="list">${fs.map(x=>`<button class="arow" data-act="fleet" data-id="${x.id}"><span class="crest" style="${cst(x.f)}"></span><span class="nm"><b>${esc(x.name)}</b><small>${x.n} ${SHIP_T[clamp(x.e,0,4)].n} · Zustand ${x.hp} %</small></span><span class="pw num">${Math.round(fleetPower(x))}</span></button>`).join('')}</div>`;}
    if(own)try{html+=musterHtml(pi);}catch(e){console.warn('Musterung',e);}
    html+=`<h3>Heere in der Provinz</h3><div class="list">${armiesAt(pi).map(a=>armyRow(a)).join('')||'<p class="note" style="margin:0">Keine Heere stationiert.</p>'}</div>`;
    html+=`<p class="note">Grenzt an: ${[...ADJ[pi]].map(n=>esc(PROV_DEF[n].name)).join(', ')}</p>`;
  }else if(m==='recruit'){
    const pi=UI.sel,P=S.prov[pi],gold0=S.fac[S.player].gold,capBlock=!S.armies.some(x=>x.f===S.player&&x.p===pi&&x.units.length<armyMax(S.player))&&!canNewArmy(S.player),gold=capBlock?-1:gold0;title='Ausheben · '+PROV_DEF[pi].name;
    html=`<p class="note" style="margin-top:0">Gold: <b class="num">${gold0}</b> · noch ${P.rec} Aushebungen in dieser Runde. Heere im Feld ${armyCount(S.player)} von ${armyCap(S.player)}. Neue Heere marschieren ab der nächsten Runde.</p>${!S.armies.some(x=>x.f===S.player&&x.p===pi&&x.units.length<armyMax(S.player))&&armyCount(S.player)>=armyCap(S.player)?`<p class="dmsg">Über der Heeresgrenze: Ein weiteres Heer ist erlaubt, aber jedes Heer über der Grenze erhöht den Sold aller Heere um 15 % und senkt die Ordnung in allen Provinzen um 0,5 (höchstens 3). Höherer Rang und mehr Provinzen heben die Grenze.</p>`:''}<div class="list" style="margin-top:10px">`;
    for(const r of rolesNow()){
      const st=unitStat(S.player,r),cost=recruitCost(S.player,pi,r),can=canRecruit(S.player,pi,r),ok=can&&gold>=cost&&P.rec>0;
      html+=`<div class="rcard pic">${uImg(S.player,r,ep(),st.name,false)}<b>${esc(st.name)}</b><small>${st.label} · Stärke ${st.str} · ${st.men} Mann · Sold ${st.upk}/Runde<span class="gts">${goodsTag(S.player,recGoods(S.player,r))}</span>${can?'':truAn(S.player)?' · '+esc(truFehlt(S.player,pi,r)):noHorse(S.player,r)?(r==='cav'?' · In diesem Land gibt es keine Pferde':' · Geschütze sind hier unbekannt'):r==='art'?' · Benötigt Kaserne II':' · Benötigt Kaserne'}</small>${!can&&truKnopf(pi,r)||`<button class="btn${ok?' primary':''}" data-act="buy" data-role="${r}"${ok?'':' disabled'}>${cost} Gold</button>`}${(()=>{const n=Math.min(P.rec,Math.floor(Math.max(0,gold)/Math.max(1,cost)));return ok&&n>=2?`<button class="btn" data-act="buyn" data-role="${r}" data-n="${n}" title="So viele Einheiten dieser Art auf einmal ausheben, wie Rekruten und Gold reichen">Alle ${n} · ${n*cost} Gold</button>`:'';})()}</div>`;
    }
    {const vs=variantsNow(S.player).filter(v=>{try{return vmVarHere(v,pi);}catch(e){return true;}});if(vs.length){html+=`</div><h3>Besondere Einheiten</h3><div class="list">`;
      for(const v of vs){const V=VARIANTS[v],r=V.role,st=unitStat(S.player,r,v),cost=recruitCost(S.player,pi,r,v),can=canRecruit(S.player,pi,r,v),ok=can&&gold>=cost&&P.rec>0;
        html+=`<div class="rcard pic special">${uImg(S.player,r,ep(),st.name,true)}<b>${esc(st.name)} <em class="newu">${(()=>{try{const c=!VM_TA0(S.player,v)&&vmVarCul(v);if(c)return'Volk der '+esc(vmName(c));if(landsleute(pi).includes(v))return'Landsleute';}catch(e){}return V.tech?'Forschung':V.g?'Regional':'Epoche';})()}</em></b><small>${esc(V.d)} · ${ROLES[r].label} · Stärke ${st.str} · ${st.men} Mann · Sold ${st.upk}/Runde${can?'':truAn(S.player)?' · '+esc(truFehlt(S.player,pi,r,v)):` · ${seltenVoll(S.player,v)||'Benötigt Kaserne '+roman(Math.max(2,V.bar||1))}`}<span class="gts">${goodsTag(S.player,recGoods(S.player,r,v))}</span></small>${!can&&truKnopf(pi,r,v)||`<button class="btn${ok?' primary':''}" data-act="buy" data-role="${r}" data-v="${v}"${ok?'':' disabled'}>${cost} Gold</button>`}</div>`;}}
     else html+=`</div><p class="note">Weitere Einheiten schaltest du in der Forschung frei.</p><div>`;}
    html+=`</div><div class="row" style="margin-top:12px"><button class="btn" data-act="back">Zurück</button></div>`;
  }else if(m==='buildmenu'){
    const pi=UI.sel,gold=S.fac[S.player].gold;title='Bauen · '+PROV_DEF[pi].name;
    html=`<p class="note" style="margin-top:0">Gold: <b class="num">${gold}</b> · Bauplätze ${slotsUsed(pi)}/${slotsOf(pi)} · ${buildSlotsTxt(pi)}.</p>${(()=>{const P=S.prov[pi],L=[P.build,P.build2].filter(Boolean);if(!L.length&&!parOk(pi))return'';return`<div class="bqueue"><span>Bauleute</span>${[0,1].slice(0,parOk(pi)?2:1).map(i=>{const X=L[i];return X?`<b class="bq run">⚒ ${esc(bName(X.k))} ${roman((P.b[X.k]||0)+1)} · ${X.t} R.</b>`:'<b class="bq">frei</b>';}).join('')}</div>`;})()}<div class="list" style="margin-top:10px">`;
    const bcard=k=>{const B=BUILDINGS[k],lvl=S.prov[pi].b[k]||0,P=S.prov[pi],BN=bName(k);
      const im=bImgP(P,k);if(bOld(P,k)){const c=canModernize(S.player,pi,k),mc=modernCost(S.player,pi,k);return`<div class="rcard${im?' pic':''} oldb">${im}<b>${esc(bNameP(P,k))} ${roman(lvl)} <em class="newu">veraltet</em></b><small>Stammt aus ${EPOCHS[P.bep[k]].name}: Wirkung −30 %. Umbau zu „${esc(BN)}“ in 1 Runde.${c.ok?'':' · '+c.why}</small><small>${modTxt(P,pi,k)}</small>${bLine(k)}<button class="btn${c.ok?' primary':''}" data-act="modern" data-k="${k}"${c.ok?'':' disabled'}>Umbauen · ${mc}</button></div>`;}
      if(lvl>=3)return`<div class="rcard${im?' pic':''}">${im}<b>${BN} III</b><small>${B.fx[2]} · Höchste Stufe</small><button class="btn" disabled>Fertig</button></div>`;
      const c=canBuild(S.player,pi,k),cost=buildCost(S.player,k,lvl);
      return`<div class="rcard${im?' pic':''}">${im}<b>${lvl?`${BN} ${roman(lvl)} → ${roman(lvl+1)}`:BN}${B.ep!=null&&lvl===0?' <em class="newu">neu</em>':''}</b><small>${B.fx[lvl]} · ${B.turns[lvl]} ${B.turns[lvl]===1?'Runde':'Runden'}${c.ok?'':' · '+c.why}<span class="gts">${goodsTag(S.player,buildGoods(k,lvl))}</span></small>${bLine(k)}<button class="btn${c.ok?' primary':''}" data-act="build" data-k="${k}"${c.ok?'':' disabled'}>${cost} Gold</button></div>`;};
    const lvLock=k=>!(S.prov[pi].b[k]>0)&&BLVL[k]&&lvlOf(pi)<BLVL[k]&&!(k==='port'&&portEarly(pi));
    // Übersicht: zuerst was jetzt geht (oder nur am Gold scheitert), der Rest zugeklappt
    {const cand=BKEYS.filter(k=>!(BUILDINGS[k].ep>ep())&&!lvLock(k)&&(bVis(S.player,k)||S.prov[pi].b[k]>0)&&bVisP(pi,k));
     const goes=k=>{if((S.prov[pi].b[k]||0)>=3||bOld(S.prov[pi],k))return true;const c=canBuild(S.player,pi,k);return c.ok||/Gold/.test(c.why||'');};
     const A=cand.filter(goes),Bn=cand.filter(k=>!goes(k));html+=A.map(bcard).join('');
     if(Bn.length)html+=`<details class="bmore"><summary>Weitere Gebäude (${Bn.length}) · derzeit nicht möglich</summary>${Bn.map(bcard).join('')}</details>`;}
    for(let nx=lvlOf(pi)+1;nx<=5;nx++){const L=BKEYS.concat(EKEYS).filter(k=>BLVL[k]===nx&&!(BUILDINGS[k].ep>ep()));if(L.length)html+=`<p class="note">Ab ${LVLN[nx]}: ${L.map(k=>bName(k)).join(', ')}.</p>`;}
    {const F=feat(pi),ok=EKEYS.filter(k=>BUILDINGS[k].need(F)&&!(BUILDINGS[k].ep>ep())&&!lvLock(k)),no=EKEYS.filter(k=>!BUILDINGS[k].need(F)&&!(BUILDINGS[k].ep>ep()));
     // Empfohlen: Betriebe für Waren, die in der Region fehlen (wie die Statthalter-Vorlage „Gewerbe“)
     let miss=()=>0;try{const Bl=regionBalance(PROV_DEF[pi].reg);miss=g=>(Bl.dem[g]||0)-(Bl.prod[g]||0);}catch(e){}
     const goesE=k=>{const c=canBuild(S.player,pi,k);return (S.prov[pi].b[k]||0)>0||c.ok||/Gold/.test(c.why||'');};
     const okA=ok.filter(goesE).sort((a,b)=>miss(BUILDINGS[b].g)-miss(BUILDINGS[a].g)),rec=okA.filter(k=>miss(BUILDINGS[k].g)>0&&!(S.prov[pi].b[k]>0)).slice(0,3),rest=okA.filter(k=>!rec.includes(k)),okB=ok.filter(k=>!goesE(k));
     html+=`</div><h3>Betriebe · ${betrUsed(pi)}/${betrSlots(pi)} Plätze</h3><div class="list">`+(rec.length?`<p class="note" style="margin:0">★ Empfohlen – diese Waren fehlen in der Region:</p>`+rec.map(k=>bcard(k).replace('<div class="rcard','<div class="rcard brec')).join(''):'')+rest.map(bcard).join('')
       +(okB.length?`<details class="bmore"><summary>Weitere Betriebe (${okB.length}) · derzeit nicht möglich</summary>${okB.map(bcard).join('')}</details>`:'')+(no.length?`<p class="note">Hier nicht möglich: ${no.map(k=>bName(k)).join(', ')}.</p>`:'');}
    html+=`</div>${wondersHtml()}<div class="row" style="margin-top:12px"><button class="btn" data-act="back">Zurück</button></div>`;
  }else if(m==='split'||m==='xfer'){
    const a=getArmy(UI.army);if(!a||a.f!==S.player){UI.mode='idle';return renderSheet();}
    const row=(x,u,i,act,on)=>{const st=uStat(x.f,u);return`<button class="rcard pic urow${on?' on':''}" data-act="${act}" data-a="${x.id}" data-i="${i}">${uImg(x.f,u.r,u.ep==null?ep():Math.min(u.ep,ep()),st.name,st.elite)}<b>${esc(st.name)}</b><small>${st.label} · ${u.men} Mann${u.tier?' · Elite':''}</small><span class="tick">${on?'✓':''}</span></button>`;};
    if(m==='split'){title='Heer teilen';const sel=UI.splitSel||(UI.splitSel=new Set());
      html=`<p class="note" style="margin-top:0">Wähle die Einheiten für das neue Heer. Beide Heere behalten die Bewegung von ${esc(a.name)}.</p><div class="list">${a.units.map((u,i)=>row(a,u,i,'splitTog',sel.has(i))).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" data-act="splitDo"${sel.size&&sel.size<a.units.length?'':' disabled'}>Neues Heer (${sel.size})</button><button class="btn" data-act="armyBack">Abbrechen</button></div>`;}
    else{const b=getArmy(UI.xfer);if(!b||b.p!==a.p){UI.mode='army';return renderSheet();}title='Einheiten tauschen';
      html=`<p class="note" style="margin-top:0">Tippe eine Einheit an, um sie ins andere Heer zu schicken. Höchstens 10 Einheiten je Heer.</p>
      <h3>${esc(a.name)} · ${a.units.length}/10</h3><div class="list">${a.units.map((u,i)=>row(a,u,i,'xferU',false)).join('')}</div>
      <h3>${esc(b.name)} · ${b.units.length}/10</h3><div class="list">${b.units.map((u,i)=>row(b,u,i,'xferU',false)).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" data-act="armyBack">Fertig</button></div>`;}
  }else if(m==='army'||m==='move'){
    const a=getArmy(UI.army);if(!a){UI.mode='idle';return renderSheet();}
    const mine=a.f===S.player;title=a.name;
    html=`<div class="ptitle"><span class="crest" style="${cst(a.f)}"></span><div><h2>${esc(a.name)}</h2><p>${esc(FACTIONS[a.f].name)} · in ${esc(PROV_DEF[a.p].name)} · Stärke ${Math.round(armyPower(a))}${a.st?` · ${STANCES[a.st].ico} ${STANCES[a.st].n}`:''}</p></div></div>@@CMD@@${genHtml(a,true)}${stanceHtml(a,mine)}${ruhmHtml(a)}${mine?armoryHtml(a)+retinueHtml(a):''}<div>`;
    a.units.forEach((u,i)=>{html+=unitCardHtml(a,u,i,mine);});
    html+='</div>';
    let cmd='';
    if(mine){
      const mx=maxMP(a);
      cmd+=undoHtml(a);
      cmd+=`<div class="mpline"><span>Bewegung</span><span class="pbar"><i style="width:${Math.round(a.mp/mx*100)}%"></i></span><b class="num">${a.mp}/${mx}</b></div>`;
      if(a.goal!=null)cmd+=`<p class="note" style="margin:6px 0 0">Marschziel: <b>${esc(PROV_DEF[a.goal].name)}</b>${(()=>{const L=reachMap(a).get(a.goal);return L?', Ankunft '+turnsTxt(L.t):', kein Weg'})()}.</p>`;
      if(m!=='move')html+=fzHtml(a);
      if(m!=='move')try{html+=sldHtml(a);}catch(e){console.warn('Söldner',e);}
      if(m==='move'&&UI.preview!=null){
        const R=reachMap(a),L=R.get(UI.preview),pv=UI.preview,foreign=!walkOk(a.f,pv),path=pathTo(R,pv),neu=[...new Set(path.filter(n=>isNeutralFor(a.f,n)).map(n=>S.prov[n].owner))],unk=path.some(n=>!isKnown(n));
        if(L){
          const via=path.slice(0,-1).map(n=>esc(PROV_DEF[n].name)).join(', ');
          cmd+=`<div class="mvcard"><b>${foreign?'Angriff auf':'Marsch nach'} ${isKnown(pv)?esc(PROV_DEF[pv].name):'unerforschtes Land'}</b><small>${TER[pter(pv)].n} · Ankunft ${turnsTxt(L.t)}${via?' · über '+via:''}${foreign&&L.t>0?' · das Heer zieht bis an die Grenze':''}</small>${neu.length?`<small class="badc">Durch neutrales Gebiet von ${neu.map(o=>esc(FACTIONS[o].name)).join(', ')}: Beziehung −4, jede Runde dort −2.</small>`:''}${unk?'<small>Unerforschtes Land wird beim Einmarsch aufgedeckt.</small>':''}</div>`;
          cmd+=`<div class="row" style="margin-top:10px"><button class="btn primary" data-act="go">${foreign&&L.t===0?'Angreifen':L.t===0?'Marschieren':'Marschziel setzen'}</button><button class="btn" data-act="unpreview">Anderes Ziel</button></div>`;
        }
      }else if(m==='move')cmd+=`${ratGross()?'':'<p class="note" style="margin:8px 0 0">Ziel auf der Karte antippen. Am Ziel erscheint ein Knopf zum Bestätigen.</p>'}<div class="row" style="margin-top:8px"><button class="btn" data-act="cancelMove">Fertig</button>${a.goal!=null?'<button class="btn" data-act="clearGoal">Ziel löschen</button>':''}<button class="btn" data-act="prov">Provinz</button></div>`;
      else cmd+=`<div class="row" style="margin-top:12px"><button class="btn primary" data-act="move"${a.mp>0&&!S.over?'':' disabled'}>${a.mp>0?'Marschieren':'Bewegung verbraucht'}</button>${a.goal!=null?'<button class="btn" data-act="clearGoal">Ziel löschen</button>':''}<button class="btn" data-act="prov">Provinz</button></div>`;
      if(m!=='move'){const others=S.armies.filter(x=>x.f===a.f&&x.p===a.p&&x.id!==a.id);
        {const rr=canRetreatManual(a);if(rr.ok||/Rückzugsweg/.test(rr.why))html+=`<div class="row" style="margin-top:8px"><button class="btn" data-act="retreat"${rr.ok?'':' disabled'} title="${esc(rr.why||'')}">↩ Rückzug${rr.ok?'':' · '+esc(rr.why)}</button></div>`;}
        {if(a.boat){const fl=(S.fleets||[]).find(x=>x.id===a.boat);html+=`<p class="note" style="margin:8px 0 0">⚓ An Bord von <b>${fl?esc(fl.name):'einer Flotte'}</b>. Ausladen über die Flotte.</p>${fl?`<div class="row" style="margin-top:6px"><button class="btn primary" data-act="fleet" data-id="${fl.id}">Zur Flotte</button></div>`:''}`;}
         else{const FL=embarkFleets(a);if(FL.length)html+=`<div class="row" style="margin-top:8px">${FL.slice(0,3).map(fl=>`<button class="btn primary" data-act="embark2" data-a="${a.id}" data-id="${fl.id}"${a.mp>0?'':' disabled'}>⚓ Einschiffen: ${esc(fl.name)}</button>`).join('')}</div><p class="note" style="margin:4px 0 0">Das Heer geht an Bord und fährt mit der Flotte. Landung an feindlicher Küste: Angriff −20 %.</p>`;else if(feat(a.p).coast&&(S.fleets||[]).some(x=>x.f===a.f))html+=`<p class="note" style="margin:6px 0 0">Zum Einschiffen eine eigene Flotte an die Küste dieser Provinz segeln.</p>`;}}
        html+=`<div class="row" style="margin-top:8px">${a.units.length>1?'<button class="btn" data-act="split">Teilen</button>':''}${others.map(x=>a.units.length+x.units.length<=armyMax(a.f)?`<button class="btn" data-act="mergeWith" data-id="${x.id}">Mit ${esc(x.name)} vereinen</button>`:`<button class="btn" data-act="xfer" data-id="${x.id}">Tauschen mit ${esc(x.name)}</button>`).join('')}</div>`;
        if(a.mp>0)html+=`<p class="note" style="margin:8px 0 0">Tipp: Das Heer auf der Karte mit dem Finger zum Ziel ziehen, an der Figur oder am Schild.</p>`;}
    }else cmd+=`<div class="row" style="margin-top:8px"><button class="btn" data-act="prov">Provinz</button></div>`;
    html=html.replace('@@CMD@@',cmd?`<div class="cmdtop">${cmd}</div>`:'');
  }
  $('#shTitle').textContent=title;body.innerHTML=html;
}
$('#shBody').addEventListener('toggle',e=>{const d=e.target,k=d&&d.dataset&&d.dataset.fold;if(!k)return;if(d.open)FOLD.add(k);else FOLD.delete(k);foldSave();},true);
$('#shBody').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||busy)return;
  const act=b.dataset.act;
  if((act==='inq'||act==='wonder')&&!b.dataset.cfd){const W=act==='wonder'?WONDER_BY[b.dataset.w]:null;
    confirmAct(W?`${W.name} errichten?`:'Inquisition anordnen?',W?`Kostet ${wonderCost(W)} Gold sofort. Der Bau dauert ${W.turns} Runden.`:`Kostet ${inqCost()} Gold. Bekehrung +50 %, aber Unruhe +2 und Bevölkerung −5 % in dieser Provinz.`,W?'Bauen':'Anordnen',()=>{b.dataset.cfd=1;b.click();},null);return;}
  if(act==='buy'){const v=b.dataset.v||undefined;const a=recruit(S.player,UI.sel,b.dataset.role,v);AUDIO.sfx('recruit');toast(`${unitStat(S.player,b.dataset.role,v).name} ausgehoben (${a.name})`);refresh();return;}
  if(act==='buyn'){const r=b.dataset.role,pi=UI.sel,P=S.prov[pi];let k=0,a=null;for(let i=0;i<(+b.dataset.n||0);i++){if(P.rec<=0||S.fac[S.player].gold<recruitCost(S.player,pi,r)||!canRecruit(S.player,pi,r))break;const x=recruit(S.player,pi,r);if(!x)break;a=x;k++;}if(k){AUDIO.sfx('recruit');toast(`${k} × ${unitStat(S.player,r).name} ausgehoben`);}refresh();return;}
  if(act==='gather'){const r=gatherAt(UI.sel);AUDIO.sfx('march');toast(r.moved?`${r.moved} ${r.moved===1?'Heer':'Heere'} gesammelt${r.merged?`, ${r.merged} zusammengelegt`:''}`:'Kein Heer in Reichweite');try{syncTokens();}catch(e){}refresh();return;}
  if(act==='rally'){S.fac[S.player].rally=UI.sel;toast(`Sammelpunkt: ${PROV_DEF[UI.sel].name}`);refresh();return;}
  if(act==='unrally'){S.fac[S.player].rally=null;toast('Sammelpunkt aufgehoben');refresh();return;}
  if(act==='amkcol'||act==='amkint'){const pi0=UI.sel,k0=b.dataset.k,run=()=>{let ok=false;try{ok=amkProvAct(act,pi0,k0);}catch(e){console.warn('Amerika',e);}AUDIO.sfx(ok?'build':'error');refresh();};const P0=S.prov[pi0];if(act==='amkint')confirmAct('Altepetl eingliedern',`${PROV_DEF[pi0].name} verliert ihren eigenen Tlatoani. Kosten ${amkIntCost()} Gold. Danach volle Steuern, aber Unruhe +2. Das lässt sich nicht rückgängig machen.`,'Eingliedern',run);else if(P0.colT&&P0.colT!==k0)confirmAct('Kolonie umwidmen',`Die Kolonie wird zu: ${AMK_COL[k0]?AMK_COL[k0].n:k0}. Kosten ${amkColCost()} Gold.`,'Umwidmen',run);else run();return;}
  if(act==='colonize'){if(colonize(S.player,UI.sel)){AUDIO.sfx('build');toast(`Kolonie ${PROV_DEF[UI.sel].name} gegründet`);applyKnown&&applyKnown();refreshOwnership();}refresh();return;}
  if(act==='modern'){if(startModernize(S.player,UI.sel,b.dataset.k)){AUDIO.sfx('build');toast(`${bName(b.dataset.k)} wird umgebaut`);UI.mode='prov';}refresh();return;}
  if(act==='build'){if(startBuild(S.player,UI.sel,b.dataset.k)){AUDIO.sfx('build');toast(`${bName(b.dataset.k)} wird gebaut`);UI.mode='prov';}refresh();return;}
  AUDIO.sfx('click');
  if(act==='army')selectArmy(+b.dataset.id);
  else if(act==='prov'){const a=getArmy(UI.army);if(a)UI.sel=a.p;UI.army=null;UI.mode='prov';refresh();}
  else if(act==='recruit'){UI.mode='recruit';refresh();}
  else if(act==='eco')openEconomy();
  else if(act==='hof')openHof();
  else if(act==='fam')openHof('fam');
  else if(act==='cityview')openCityView(UI.sel);
  else if(act==='cancelbuild'){askCancelBuild(UI.sel,null);}
  else if(act==='cancelbuild2'){askCancelBuild(UI.sel,null,true);}
  else if(act==='fief'){if(giveFief(S.player,UI.sel))AUDIO.sfx('click');refresh();}
  else if(act==='unfief'){if(revokeFief(S.player,UI.sel))AUDIO.sfx('click');refresh();}
  else if(act==='inq'){if(inquisition(S.player,UI.sel))AUDIO.sfx('horn');refresh();}
  else if(act==='movecap'){const pi=UI.sel,c=capitalOf(S.player);showModal(`<h2>Hauptstadt verlegen?</h2><p>Der Hof zieht von ${c!=null?esc(PROV_DEF[c].city):'?'} nach ${esc(PROV_DEF[pi].city)}. Kosten ${capMoveCost()} Gold.</p><p class="note">Versorgung, Transportverluste und Ordnung nach Entfernung richten sich ab jetzt nach der neuen Hauptstadt. Die alte Hauptstadt bekommt Unruhe +1, im ganzen Reich sinkt die Ordnung 3 Runden lang um 1. Erst nach 20 Runden ist ein weiterer Umzug möglich.</p>`,
    [{label:'Abbrechen',fn:()=>refresh()},{label:'Verlegen',cls:'primary',fn:()=>{if(moveCap(S.player,pi)){AUDIO.sfx('build');try{refreshOwnership();}catch(e){}}refresh();}}]);}
  else if(act==='post'){if(addPost(S.player,UI.sel)){AUDIO.sfx('coin');}refresh();}
  else if(act==='messe'){if(holdMesse(S.player,UI.sel)){AUDIO.sfx('coin');refresh();}}
  else if(act==='fest'){if(holdFest(UI.sel)){AUDIO.sfx('click');refresh();festPic(UI.sel);}}
  else if(act==='lvlup'){if(startLvlUp(S.player,UI.sel)){AUDIO.sfx('recruit');refresh();}}
  else if(act==='prot'){if(canProtect(S.player,UI.sel).ok){S.prov[UI.sel].prot={f:S.player,since:S.turn};AUDIO.sfx('recruit');addLog(`Schutzvertrag mit ${freeInfo(UI.sel).name} geschlossen.`,true,'good');}refresh();}
  else if(act==='protoff'){S.prov[UI.sel].prot=null;AUDIO.sfx('click');refresh();}
  else if(act==='aux'){if(hireAux(S.player,UI.sel)){AUDIO.sfx('recruit');refreshOwnership();}refresh();}
  else if(act==='regview'){openRegion(PROV_DEF[UI.sel].reg);}
  else if(act==='region'){const r=PROV_DEF[UI.sel].reg;if(REGHL===r)regionOff();else showRegion(r);}
  else if(act==='ship'){const fl=buildShip(S.player,+b.dataset.p);if(fl){AUDIO.sfx('build');toast(`Neues Schiff für ${fl.name}`);renderTop();}refresh();}
  else if(act==='fleet'){onFleetChip(+b.dataset.id);}
  else if(act==='focean'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl){const p=+b.dataset.p,q=+b.dataset.q,r=oceanCross(fl,p,q);AUDIO.sfx('sail');
      if(r&&r.crossed){toast(`Überfahrt nach ${THEATERS[PCENTER[q].th].name}`);UI.sel=q;try{focusProv(q,12);}catch(e){}}
      else if(r&&r.wait)toast('Die Flotte segelt zum Ablegepunkt und setzt dann über.');else if(r&&r.p!=null)showNaval(r);else toast('Kein Seeweg zum Ablegepunkt.');refresh();}}
  else if(act==='fexplore'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl){const n=fleetExplore(fl);AUDIO.sfx('march');toast(n?`${fl.name} hat ${n} Provinzen erkundet`:'Nichts Neues in Reichweite');refresh();}}
  else if(act==='fsail'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl){UI.mode='fsail';UI.fpv=null;$('#sheet').classList.add('collapsed');toast('Ziel auf dem Meer antippen, zum Bestätigen nochmal tippen.');refresh();}}
  else if(act==='fport'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl){const r=moveFleet(fl,+b.dataset.p);AUDIO.sfx('march');if(!r)toast('Dorthin gibt es keinen Seeweg.');UI.sel=fl.p;refresh();if(r&&r.p!=null)showNaval(r);landHint(fl);}}
  else if(act==='fattack'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet),o=(S.fleets||[]).find(x=>x.id===+b.dataset.id);if(fl&&o){const r=moveFleetTo(fl,o.x,o.z,{wahl:true});AUDIO.sfx('horn');if(!r)toast('Dorthin gibt es keinen Seeweg.');UI.sel=fl.p;refresh();if(r&&r.see)seeWahl(fl,r.see);else if(r&&r.p!=null)showNaval(r);}}
  else if(act==='embark2'){const a=getArmy(+b.dataset.a),fl=(S.fleets||[]).find(x=>x.id===+b.dataset.id);doEmbark(a,fl);}
  else if(act==='land'){const a=getArmy(+b.dataset.a),fl=(S.fleets||[]).find(x=>x.cargo&&x.cargo.includes(+b.dataset.a));const pi=+b.dataset.p;if(a&&fl)doLand(a,fl,pi);}
  else if(act==='stance'&&(()=>{const a=getArmy(UI.army);return a&&a.f===S.player&&a.st==='belagern'&&b.dataset.s!=='belagern'&&siegeAt(a.sieg);})()){const a=getArmy(UI.army),s=b.dataset.s;showModal(`<h2>Belagerung abbrechen?</h2><p>Eine neue Haltung beendet die Belagerung von ${esc(PROV_DEF[a.sieg].name)}. Der Fortschritt geht verloren.</p>`,[{label:'Weiter belagern',cls:'primary'},{label:'Abbrechen und wechseln',fn:()=>{setStance(a,s);refresh();}}]);}
  else if(act==='lager'){const a=getArmy(+b.dataset.id)||getArmy(UI.army);if(a&&a.f===S.player){const w=lagerWhy(a);if(w)toast(w);else askLager(a);}}
  else if(act==='raub'){const a=getArmy(UI.army);if(a&&a.f===S.player){setRaub(a,!a.rz);AUDIO.sfx(a.rz?'horn':'click');toast(a.rz?'Raubzug begonnen':'Raubzug beendet');}refresh();}
  else if(act==='stance'){const a=getArmy(UI.army);if(a&&a.f===S.player){setStance(a,b.dataset.s);AUDIO.sfx('click');if(a.st)toast(STANCES[a.st].n);}refresh();}
  else if(act==='story'){const s=stState(S.player),t=s&&stTarget(S.player,s.g);if(t!=null){UI.sel=t;UI.army=null;UI.mode='prov';focusProv(t,10);refresh();}}
  else if(act==='storyskip'){stSkip(S.player);refresh();}
  else if(act==='uebopen'){ubWindow(S.player,()=>refresh());}
  else if(act==='landnahme'){const pi=UI.sel,c=lnCan(S.player,pi);if(c.ok){lnStart(S.player,pi);AUDIO.sfx('horn');toast('Landnahme: Lager gegründet');}else toast(c.why);refreshOwnership();refresh();}
  else if(act==='storychoice'){const s=stState(S.player),C=stCh(S.player),st=s&&C.steps[s.i];if(st&&st.choice){const x=stChoiceEv(st,s,C);showEvent(x.E,x.ctx,()=>refresh());}}
  else if(act==='scenbribe'){const c=Math.round(150*G());if(S.fac[S.player].gold>=c&&S.scen){S.fac[S.player].gold-=c;S.scen.einfl+=12;AUDIO.sfx('click');toast('Einfluss +12');renderTop();refresh();}}
  else if(act==='hnrat'){hnRatAct(b.dataset.k);renderTop();refresh();}
  else if(act==='hnsold'){const w=hnSoeld();if(w){toast(w);AUDIO.sfx('error');}else{AUDIO.sfx('click');toast('Söldner angeworben');}renderTop();refresh();}
  else if(act==='rmlegion'){if(rmLegion())AUDIO.sfx('win');else AUDIO.sfx('error');renderTop();refresh();}
  else if(act==='rmbund'){if(rmBund(+b.dataset.p))AUDIO.sfx('win');else AUDIO.sfx('error');renderTop();refreshOwnership();refresh();}
  else if(act==='defect'){if(tryDefect(S.player,+b.dataset.p))AUDIO.sfx('win');else AUDIO.sfx('error');renderTop();refreshOwnership();refresh();}
  else if(act==='kb'){if(sendKb(S.player,UI.sel)){AUDIO.sfx('click');renderTop();refresh();}}
  else if(act==='f3'){feat3Act(b.dataset.k,+b.dataset.p);}
  else if(act==='plan'){const a=getArmy(+b.dataset.id);if(a){a.plan=b.dataset.p;AUDIO.sfx('click');refresh();}}
  else if(act==='ring'){const a=getArmy(+b.dataset.id);if(a&&ringBuild(a)){AUDIO.sfx('march');refresh();picMsg('ev_ring','Belagerungsring','Die Truppen heben Gräben aus und ziehen Palisaden um die Stadt. In zwei Runden ist der Ring geschlossen.');}}
  else if(act==='bridge'){const a=getArmy(+b.dataset.id);if(a&&buildBridge(a,+b.dataset.p)){AUDIO.sfx('march');try{RIVX=null;}catch(e){}refresh();}}
  else if(act==='storyend'){const s=stState(S.player);if(s&&s.end&&!s.done){s.q=[{k:'end'}];const L=stEvents(S.player);const nx=()=>{const x=L.shift();if(x)showEvent(x.E,x.ctx,nx);else refresh();};nx();}}
  else if(act==='mission'){const m=(S.miss||[])[+b.dataset.i];if(m&&typeof m.tgt==='number'){UI.sel=m.tgt;UI.army=null;UI.mode='prov';focusProv(m.tgt,10);refresh();}else if(m&&m.k==='tech')openResearch();else if(m&&(m.k==='trade'))openOverview();else if(m&&m.k==='tier')openEconomy('cit');}
  else if(act==='retr'){const a=getArmy(UI.army),u=a&&a.units[+b.dataset.i];if(!u)return;const old=uStat(a.f,u).name;if(doRetrain(S.player,a,u,b.dataset.to)){AUDIO.sfx('build');toast(`${old} → ${VARIANTS[b.dataset.to].n}`);}refresh();}
  else if(act==='eqw'||act==='eqa'||act==='upg'){const a=getArmy(UI.army),u=a&&a.units[+b.dataset.i];if(!u)return;
    const ok=act==='upg'?doUpgrade(S.player,a,u):doEquip(S.player,a,u,act==='eqw'?'wpn':'arm');if(ok){AUDIO.sfx('build');toast(act==='upg'?`${uStat(a.f,u).name}: aufgewertet`:`${uStat(a.f,u).name}: neue ${act==='eqw'?'Waffen':'Rüstung'}`);}refresh();}
  else if(act==='spec'){S.prov[UI.sel].spec=+b.dataset.s;refresh();}
  else if(act==='prof'){const P=S.prov[UI.sel];P.prof=b.dataset.p==='auto'?null:b.dataset.p;AUDIO.sfx('click');refresh();}
  else if(act==='realm')openOverview();
  else if(act==='buildmenu'){UI.mode='buildmenu';refresh();}
  else if(act==='stnew'){UI.sel=+b.dataset.p;UI.mode='buildmenu';$('#sheet').classList.remove('collapsed');refresh();}
  else if(act==='stile'){slotInfo(+b.dataset.p,b.dataset.k);}
  else if(act==='wonder'){if(startWonder(S.player,UI.sel,b.dataset.w)){AUDIO.sfx('build');toast(`${WONDER_BY[b.dataset.w].name} wird errichtet`);}refresh();}
  else if(act==='dip')openDiplomacy(S.prov[UI.sel].owner);
  else if(act==='back'){UI.mode='prov';refresh();}
  else if(act==='move'){UI.mode='move';UI.preview=null;refresh();}
  else if(act==='cancelMove'){UI.mode='army';UI.preview=null;refresh();}
  else if(act==='undoMove'){undoMove();}
  else if(act==='unpreview'){UI.preview=null;refresh();}
  else if(act==='go'){const a=getArmy(UI.army);if(a&&UI.preview!=null)marchTo(a,UI.preview);}
  else if(act==='split'){UI.mode='split';UI.splitSel=new Set();refresh();}
  else if(act==='retreat'){const a=getArmy(UI.army);if(a&&canRetreatManual(a).ok){const t=doRetreat(a,0);AUDIO.sfx('march');toast(`${a.name} zieht sich nach ${PROV_DEF[t].name} zurück`);UI.mode='army';UI.sel=t;refresh();}}
  else if(act==='splitTog'){const i=+b.dataset.i,sel=UI.splitSel||(UI.splitSel=new Set());sel.has(i)?sel.delete(i):sel.add(i);AUDIO.sfx('click');renderSheet();}
  else if(act==='splitDo'){const a=getArmy(UI.army),sel=UI.splitSel;if(a&&armyCount(S.player)>=armyCap(S.player))toast('Über der Heeresgrenze: mehr Sold, weniger Ordnung');if(a&&sel&&sel.size&&sel.size<a.units.length){const mv=a.units.filter((u,i)=>sel.has(i));a.units=a.units.filter((u,i)=>!sel.has(i));const n=createArmy(a.f,a.p,[],0);n.units=mv;n.mp=Math.min(a.mp,maxMP(n));n.goal=null;AUDIO.sfx('click');toast(`${n.name} gebildet`);UI.splitSel=null;UI.army=n.id;UI.mode='army';refresh();}}
  else if(act==='mergeWith'){const a=getArmy(UI.army),x=getArmy(+b.dataset.id);if(a&&x&&a.units.length+x.units.length<=armyMax(a.f)){if(genOf(x).lvl>genOf(a).lvl)a.gen=x.gen;if(x.tr&&!a.tr)a.tr=x.tr;a.units.push(...x.units);a.mp=Math.min(a.mp,x.mp);S.armies.splice(S.armies.indexOf(x),1);AUDIO.sfx('click');toast(`${x.name} geht in ${a.name} auf`);refresh();}}
  else if(act==='xfer'){UI.xfer=+b.dataset.id;UI.mode='xfer';refresh();}
  else if(act==='xferU'){const a=getArmy(UI.army),x=getArmy(UI.xfer);if(a&&x){const from=+b.dataset.a===a.id?a:x,to=from===a?x:a,i=+b.dataset.i;if(to.units.length>=armyMax(to.f)){toast('Das andere Heer ist voll.');return;}if(from.units.length<=1){toast('Ein Heer braucht mindestens eine Einheit.');return;}to.units.push(from.units.splice(i,1)[0]);to.mp=Math.min(to.mp,from.mp);AUDIO.sfx('click');refresh();}}
  else if(act==='armyBack'){UI.mode='army';UI.splitSel=null;refresh();}
  else if(act==='fzPick'){const a=getArmy(UI.army);if(a)openFzPick(a);}
  else if(act==='sldPick'){const a=getArmy(UI.army);if(a)openSldPick(a);}
  else if(act==='trBuy'){const a=getArmy(UI.army);if(a&&trossBuy(a)){toast('Tross aufgestellt');AUDIO.sfx('click');}refresh();}
  else if(act==='trDrop'){const a=getArmy(UI.army);if(a&&a.tr){a.tr=null;toast('Tross aufgelöst');}refresh();}
  else if(act==='fzEnd'){const a=getArmy(UI.army);if(a&&a.fz){const nm=PROV_DEF[a.fz.t].name;a.fz=null;a.goal=null;a.goalPt=null;toast(`Feldzug gegen ${nm} abgebrochen`);}refresh();}
  else if(act==='clearGoal'){const a=getArmy(UI.army);if(a){a.goal=null;toast('Marschziel gelöscht');}refresh();}
  else if(act==='armGo'){const a=getArmy(UI.army);if(a)marchTo(a,+b.dataset.p);}
  else if(act==='kind'){const pi=UI.sel,k=b.dataset.k;if(setKind(S.player,pi,k)){AUDIO.sfx('build');toast(S.prov[pi].kchg?`Umbau zur ${KIND[k].n} beginnt`:`${PROV_DEF[pi].city} wird ${KIND[k].n}`);try{syncCities();}catch(e){}}refresh();}
  else if(act==='sway'){const pi=UI.sel;if(setSway(S.player,pi,b.dataset.s)){AUDIO.sfx('build');toast(`${PROV_DEF[pi].city}: ${SWAY[b.dataset.s].n}`);}refresh();}
  else if(act==='ret'){const a=getArmy(UI.army);if(a&&addRetinue(a,b.dataset.k,true)){AUDIO.sfx('recruit');}refresh();}
  else if(act==='storm'){const a=getArmy(+b.dataset.id);if(a&&a.sieg!=null){UI.army=a.id;orderMove(a,a.sieg);}}
  else if(act==='unsiege'){const a=getArmy(+b.dataset.id);if(a)showModal(`<h2>Belagerung abbrechen?</h2><p>Der Fortschritt der Belagerung geht verloren. Das Heer zieht sich in eine Nachbarprovinz zurück.</p>`,[{label:'Weiter belagern',cls:'primary'},{label:'Abziehen',fn:()=>{liftSiege(a);a.mp=0;UI.sel=a.p;refresh();}}]);}
  else if(act==='attackFrom'){const a=getArmy(+b.dataset.id);UI.army=a.id;marchTo(a,UI.sel);}
});
$('#hintCancel').addEventListener('click',()=>{UI.mode='idle';UI.army=null;UI.sel=null;UI.preview=null;UI.previewPt=null;refresh();});
// PC: Pfeiltasten/WASD verschieben die Karte, +/− zoomt
document.addEventListener('keydown',e=>{if(!S||ESCH||e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(!$('#modal').hidden)return;
  if(!BATTLE&&/^[0-9]$/.test(e.key)&&!e.altKey){e.preventDefault();mapViewKey(+e.key);return;}
  const C=BATTLE?BCAM:CAM,k=e.key.toLowerCase(),st=C.d*0.08;let dx=0,dz=0,dd=0;
  if(k==='arrowleft'||k==='a')dx=-st;else if(k==='arrowright'||k==='d')dx=st;else if(k==='arrowup'||k==='w')dz=-st;else if(k==='arrowdown'||k==='s')dz=st;else if(k==='+'||k==='=')dd=-C.d*0.12;else if(k==='-')dd=C.d*0.12;else return;
  e.preventDefault();if(!BATTLE)camTween=null;C.tx=clamp(C.tx+dx,C.b.x0,C.b.x1);C.tz=clamp(C.tz+dz,C.b.z0,C.b.z1);C.d=clamp(C.d+dd,C.b.d0,C.b.d1);needRender=Math.max(needRender,3);});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!S)return;if(!$('#modal').hidden){const x=$('#dialog .dlgx');if(x)x.click();return;}UI.mode='idle';UI.army=null;UI.sel=null;UI.preview=null;UI.previewPt=null;refresh();});
$('#shToggle').addEventListener('click',()=>$('#sheet').classList.toggle('collapsed'));
// ---------- Kopfleiste: langes Drücken zeigt, wofür ein Knopf steht ----------
(()=>{const SEL='#top button,#top [role=button],#modeBtn,#endMed,#northBtn';let tm=null,shown=false,bub=null;
  const hide=()=>{clearTimeout(tm);tm=null;if(bub){bub.remove();bub=null;}};
  const lab=b=>b.getAttribute('aria-label')||b.getAttribute('title')||'';
  const tip=b=>{const t=lab(b);if(!t)return;bub=document.createElement('div');bub.id='tipBub';bub.textContent=t;document.body.appendChild(bub);const r=b.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight;let x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.bottom+8;if(y+h>innerHeight-8)y=r.top-h-8;bub.style.left=x+'px';bub.style.top=y+'px';shown=true;try{navigator.vibrate&&navigator.vibrate(8);}catch(e){}};
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=e.target.closest&&e.target.closest(SEL);if(!b)return;hide();shown=false;tm=setTimeout(()=>tip(b),450);},true);
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{clearTimeout(tm);tm=null;if(bub)setTimeout(hide,1200);},true));
  document.addEventListener('click',e=>{if(shown&&e.target.closest&&e.target.closest(SEL)){e.preventDefault();e.stopPropagation();shown=false;}},true);
  document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest(SEL))e.preventDefault();},true);
  const ti=()=>document.querySelectorAll(SEL).forEach(b=>{const t=b.getAttribute('aria-label');if(t&&!b.title)b.title=t;});ti();setTimeout(ti,3000);})();
// ---------- v200: Lange drücken = Erklärkarte (ein Mechanismus für das ganze Spiel) ----------
// Textquelle: (a) data-help am Element/Elternteil, (b) HELP_ACT nach Aktionskennung, (c) title, (d) Kleintext im Knopf.
const HELP_ACT={
  // Heere
  'act:trBuy':()=>`Der Tross ist der Versorgungszug des Heeres. Mit ihm reicht der Nachschub 3 statt 2 Provinzen über eigenes oder verbündetes Land hinaus. Ohne Versorgung verliert ein Heer 2 % seiner Männer je Runde. Kostet ${trossCost()} Gold, dazu ${trossUpkOne()} Gold Unterhalt je Runde; bei einer verlorenen Schlacht fällt er dem Sieger zu. Lohnt nur für Feldzüge tief im Feindesland.`,
  'act:trDrop':()=>`Spart ${trossUpkOne()} Gold Unterhalt je Runde. Danach reicht der Nachschub wieder nur 2 Provinzen weit. Das Gold für den Tross kommt nicht zurück.`,
  'act:sldPick':()=>`Wirbt sofort Söldner an, ohne Kaserne und ohne Wartezeit. Sie kosten doppelten Sold, höchstens ${SLD_TURN} je Runde, nur in eigenem oder verbündetem Land. Ist die Kasse leer, ziehen sie ab, plündern oder laufen über. Lohnt, wenn du schnell Stärke brauchst.`,
  'act:uebopen':()=>`Die Heimat verlegen: Dein Hof sitzt in dieser Heimat-Provinz. Du machst ihre Region zum Kernland und entscheidest, was aus den Provinzen der alten Heimat wird. Geht nur mit der Hauptstadt in einer Provinz der Landnahme-Stufe Heimat und eigenen Provinzen in der alten Heimat. Danach ${UB.again} Runden Ruhe.`,
  'act:ueb:behalten':()=>`Die alte Heimat behalten: Alle Provinzen dort bleiben dein, nur das Kernland wechselt. Die Jarle fühlen sich verlassen: einmalig Unruhe +${UB.unrest} in diesen Provinzen.`,
  'act:ueb:lehen':()=>`Einem Jarl als Lehen geben: Die Provinzen der alten Heimat gehen an ein neues Jarltum. Es wird dein Vasall (verbündet, Frieden) und zahlt dir ein Viertel seiner Steuern pro Runde. Deine Heere dort ziehen in die neue Heimat. Der Jarl bekommt ein eigenes kleines Heer.`,
  'act:ueb:aufgeben':()=>`Die alte Heimat aufgeben: Ihre Provinzen werden frei. Dafür bekommst du sofort Gold (das ${UB.give}-fache ihrer Steuern) und bis zu ${UB.units} Einheiten Gefolge für die Heere in der neuen Heimat. Deine Heere dort ziehen mit.`,
  'act:ueb:spaeter':()=>`Später entscheiden: Es ändert sich nichts. Das Angebot erscheint nach ${UB.again} Runden wieder, und im Provinzfenster der Heimat steht der Knopf „Die Heimat verlegen“ jederzeit bereit.`,
  'act:landnahme':()=>`Landnahme: Dein Raubvolk lässt sich in dieser Provinz nieder. Voraussetzung: mindestens ${LN.raids} Plünderungen in dieser Region, ein eigenes Heer hier und frühestens Runde ${LN.minTurn}. Kostet ${Math.round(LN.cost*EPOCH_COST[ep()])} Gold. Aus dem Lager wird nach ${LN.t2} Runden eine Siedlung und nach weiteren ${LN.t3-LN.t2} Runden die Heimat: Steuern und Wachstum +10, +20, +30 %, die Unruhe sinkt, und die Kultur gleicht sich schneller an. Der Preis: Ab ${LN.setN} gesiedelten Provinzen schrumpft die Raub-Beute auf 80 %, dafür baust du dort 10 % günstiger.`,
  'act:raub':'Raubzug: Das Heer zieht ins Feindesland, plündert jede Provinz, in die es kommt, und zieht weiter. Es bringt Gold, etwas Gefolge und Ruhm, aber kein Land: Die Provinz bleibt 5 bis 10 Runden verwüstet. Besonders stark für Seeräuber und Reiternomaden. Antippen beendet den Raubzug.',
  'act:stance:gewalt':()=>STANCES.gewalt.d+' Lohnt, wenn das Heer rasch ans Ziel muss.',
  'act:stance:fest':()=>STANCES.fest.d+' Lohnt, wenn ein Angriff droht.',
  'act:stance:sammeln':()=>STANCES.sammeln.d+' Lohnt nach verlustreichen Kämpfen, fern vom Feind.',
  'act:stance:hinter':()=>STANCES.hinter.d,
  'act:stance:pluendern':()=>STANCES.pluendern.d,
  'act:plan':el=>{const p=PLANS[el.dataset.p];return p?p.d+' Gilt nur, wenn die Schlacht berechnet wird, nicht in der selbst geschlagenen.':'';},
  'act:retreat':'Das Heer weicht in eine eigene Nachbarprovinz zurück und rettet seine Männer.',
  'act:ring':'Baut einen Belagerungsring: Nach 2 Runden hungert die Stadt schneller aus, und ein Entsatzheer kämpft gegen +30 %.',
  'act:storm':'Greift die Stadt sofort an, ohne die Belagerung abzuwarten. Lohnt, wenn die Mauern sturmreif sind.',
  'act:split':'Teilt das Heer: Du wählst die Einheiten, die ein neues Heer bilden. Lohnt, um zwei Ziele zugleich anzugehen.',
  'act:mergeWith':'Fasst die beiden Heere in dieser Provinz zu einem zusammen (bis zur Heeresgrenze).',
  'act:xfer':'Tauscht einzelne Einheiten mit dem anderen Heer in derselben Provinz.',
  'act:gather':'Schickt alle Heere ohne Befehl zum Sammelpunkt dieser Provinz.',
  'act:rally':'Neu ausgehobene Truppen sammeln sich künftig hier.',
  'act:fzPick':'Ein Feldzug: Du wählst ein fernes Ziel, das Heer zieht allein Runde für Runde dorthin. Mit „Feldzug abbrechen“ hältst du es an.',
  'act:undoMove':'Nimmt den letzten Marsch zurück, solange nichts geschehen ist.',
  'act:go':'Bestätigt den Befehl: Das Heer marschiert zum gewählten Ziel oder greift an.',
  'act:embark2':'Das Heer geht an Bord dieser Flotte und fährt mit ihr.',
  'act:land':'Das Heer geht hier an Land. Bei einem Feind ist es ein Landungsangriff (−20 %, im Raubzug ohne Abzug).',
  'act:fleet':'Flotte öffnen. Heer wählen und Flotte antippen: einschiffen. Flotte mit Ladung wählen und eine Küstenprovinz antippen: anlanden.',
  'act:fsail':'Wähle ein Ziel auf dem Meer. Die Flotte fährt so weit, wie sie in dieser Runde kommt.',
  'act:bridge':'Das Heer schlägt eine Brücke in die Nachbarprovinz. Braucht mindestens 2 Schwert- oder Speerkämpfer und kostet Gold.',
  // Provinz, Bau, Heer ausheben
  'act:build':el=>{const c=el.closest('.rcard'),s=c&&c.querySelector('small');return s?(s.firstChild&&s.firstChild.textContent||s.textContent):'';},
  'act:modern':'Das Gebäude stammt aus einer früheren Epoche und wirkt nur zu 70 %. Der Umbau ersetzt es in 1 Runde durch die neue Form.',
  'act:lvlup':'Hebt die Siedlung auf die nächste Größe. Braucht Baustoffe und Gold, dauert 2 Runden.',
  'act:kind':'Wandelt die Art der Provinz um (Stadt oder Burg). Dauert 4 Runden, danach ist die Ordnung 4 Runden lang um 2 niedriger.',
  'act:buy':'Hebt eine Einheit dieser Art aus. Sie kostet Gold und einen Rekruten der Provinz und braucht danach Sold.',
  'act:buyn':'Hebt so viele Einheiten dieser Art auf einmal aus, wie Rekruten und Gold reichen.',
  'act:aux':'Stammesgebiete stellen Hilfstruppen: ein neues Heer aus Speerträgern und Fernkämpfern, sofort in der Nachbarprovinz. Wieder möglich nach 8 Runden.',
  'act:colonize':'Gründet eine Kolonie in dieser Provinz. Kostet Gold.',
  'act:unfief':'Zieht die Verwaltung wieder an dich.',
  'act:messe':'Richtet eine Messe aus. Kostet Gold, bringt Händler in die Provinz.',
  'act:inq':'Geht mit der Inquisition gegen Abweichler im Glauben vor. Kostet Gold.',
  'act:kb':'Königsboten prüfen die Region: Unruhe −2 und Steuern +10 % für 10 Runden.',
  'act:movecap':'Verlegt die Hauptstadt hierher. Teuer; lohnt, wenn sich die Grenzen deutlich verschoben haben.',
  'act:post':'Gründet einen Handelsposten in dieser Provinz. Kostet Gold.',
  'act:prot':'Du stellst die Siedlung gegen laufende Zahlung unter deinen Schutz.',
  'act:defect':'Gold bewegt die Bevölkerung, sich von ihrem Besitzer loszusagen.',
  'act:dip':'Öffnet die Diplomatie mit dem Besitzer dieser Provinz.',
  'act:fest':'Ein Fest beruhigt die Menschen der Provinz. Kostet Gold, danach braucht es eine Pause.',
  'act:prof':'Das Profil bestimmt, welche Bauten in dieser Stadt Vorrang haben.',
  // Statthalter
  'govdir':el=>{const g=GOV_DIR[el.dataset.govdir];return g?g.d+'. Der Auftrag gilt für alle Städte der Region.':'';},
  'govpot':el=>{const g=GOV_POT[el.dataset.govpot];return g?landAn()?`Bis zu ${Math.round(g.p*100)} % der Regionssteuern fließen in die Regionskasse. Sie bezahlt beim Landausbau mit.`:`Der Statthalter darf bis zu ${Math.round(g.p*100)} % der Regionssteuern verbauen. Sparsam hält mehr Gold im Schatz, Großzügig baut schneller aus.`:'';},
  'govact:gift':'Ein Geschenk macht den Statthalter loyaler: Treue +20. Kostet Gold, höchstens alle 6 Runden. Lohnt, wenn seine Treue sinkt.',
  'govact:honor':'Eine Ehrung vor dem Hof kostet nichts: Treue +12, höchstens alle 12 Runden.',
  'govact:promo':'Befördert den Statthalter um eine Stufe (höchstens 3). Er wirkt stärker, bekommt aber mehr Gehalt.',
  'govact:off':'Entlässt den Statthalter. Die Region verliert seinen Ordnungsbonus und die 2 zusätzlichen Provinzen Verwaltungsgrenze.',
  'govapp':'Setzt diesen Kandidaten als Statthalter der Region ein. Er hebt die Ordnung und baut nach deinem Auftrag.',
  // Feldherren
  'pk2:fhg':'Ein Geschenk bindet den Feldherrn an dich: Treue +10. Kostet Gold, geht nur alle paar Runden.',
  'pk2:fhl':'Ein Landgut gibt ihm Heimat im Reich: Sein Treue-Ziel steigt um 15, solange er es behält.',
  'pk2:fhh':'Ruft den Feldherrn zur Hauptstadt. Daheim erholt sich seine Treue doppelt so schnell.',
  'pk2:fhe':'Er heiratet in dein Haus ein: Treue +25 und dauerhaft hoch, Ehrgeiz −25, er putscht nicht mehr. Aber er wird Thronanwärter, ein Thronstreit wird wahrscheinlicher.',
  'pk2:fh':'Zeigt, wie ehrgeizig der Feldherr ist, und öffnet seine Ehrungen, etwa den Triumphzug (Treue +30, Ehrgeiz −10, Ordnung +1 im Reich für 6 Runden).',
  'pk2:thr':'Antwort auf den Anspruch eines Thronanwärters. Jede Wahl hat ihren Preis; die Karte nennt ihn.',
  'pk2:mkpay':'Jahrgeld kostet jede Runde Gold und hält die Siedler bei dir.',
  'pk2:mkint':'Gliedert die Grenzprovinz voll ins Reich ein. Einmalig Gold.',
  'vm:g':'Du erfüllst den Wunsch des Volkes: Die Zufriedenheit steigt.',
  'vm:n':'Du lehnst ab: Die Zufriedenheit dieses Volkes sinkt um 8.',
  'vm:p':el=>{const v=VM_POL[(el.dataset.vm||'').split(':')[2]];return v?v.d:'';},
  'vm:o':'Öffnet den Hof dieses Volkes mit Wünschen und Haltung.',
  // Diplomatie
  'dip:peace':'Bietet Frieden an, ohne Bedingungen. Der Gegner nimmt an, wenn er den Krieg leid ist.',
  'dip:peaceGold':'Frieden gegen eine einmalige Zahlung von 100 Gold. Erhöht die Aussicht auf Zustimmung.',
  'dip:peacePay':'Frieden gegen 15 Gold Tribut an den Gegner in jeder Runde. Auf Dauer teuer.',
  'dip:peaceGet':'Du forderst Frieden und 15 Gold Tribut in jeder Runde. Nur bei klarer Überlegenheit aussichtsreich.',
  'dip:give':'Frieden gegen Abtreten einer Provinz. Teuer, beendet aber einen verlorenen Krieg.',
  'dip:cede':'Frieden, doch der Gegner tritt dir eine Provinz ab. Geht nur, wenn du klar im Vorteil bist.',
  'dip:dane':()=>`Danegeld: Du zahlst ${daneAmt(S.player)} Gold an das Raubvolk. ${DANE_T} Runden lang gibt es keine Raubzüge und keine Angriffe gegen dich. Der Krieg bleibt bestehen. Lohnt, wenn Plünderer deine Küste bedrohen.`,
  'dip:ally':'Ein Bündnis verpflichtet beide zur Hilfe im Krieg. Verbündete Heere versorgen sich im Land des anderen.',
  'dip:unally':'Löst das Bündnis. Das kostet Beziehung und Vertrauen.',
  'dip:trade':'Ein Handelsabkommen bringt beiden 20 Runden lang Handelseinnahmen. Es endet bei Krieg oder Embargo.',
  'dip:untrade':'Beendet den Handel vorzeitig. Die Einnahmen fallen weg.',
  'dip:embargo':'Ein Embargo beendet den Handel und trifft den Gegner wirtschaftlich. Beziehung −15.',
  'dip:demand':'Du forderst 15 Gold Tribut je Runde. Nur schwache Nachbarn willigen ein.',
  'dip:vassal':'Du forderst Unterwerfung. Ein Vasall zahlt Tribut und gehorcht im Krieg. Nur bei großer Überlegenheit.',
  'dip:nap':'Ein Nichtangriffspakt schützt beide Seiten 20 Runden vor Überfall. Beziehung +10.',
  'dip:acc':'Durchmarschrecht erlaubt beiden, 30 Runden lang durch das Land des anderen zu ziehen, ohne dass die Beziehung leidet.',
  'dip:unacc':'Kündigt das Durchmarschrecht. Beziehung −5.',
  'dip:gb':'Ein Glaubensbund verbindet Reiche gleichen Glaubens: Beziehung +6, Goldhilfe bei Angriff.',
  'dip:ungb':'Löst den Glaubensbund. Beziehung −6.',
  'dip:war':'Erklärt den Krieg. Danach sind Angriffe möglich, Ruf und Beziehung leiden.',
  'dip:envoy':'Ein Gesandter am fremden Hof bessert die Beziehung.',
  'dip:buy':'Kauft diese Provinz. Der Besitzer muss zustimmen.',
  'dip:maps':'Kauft Karten und deckt unbekannte Provinzen auf.',
  'dip:integrate':'Gliedert den Vasallen friedlich ins Reich ein.',
  'dip:lend':'Du leihst Gold gegen Zinsen. Es fließt in 10 Raten zurück.',
  'dip:marry':'Eine Ehe verbindet die Herrscherhäuser und hebt die Beziehung.',
  'dip:goods':'Warengeschenke heben die Beziehung. Einmal je Runde.',
  'dip:join':'Du trittst dem Krieg deines Freundes bei. Beziehung +25, aber du hast einen neuen Feind.',
  'dip:gbask':'Du bittest den Glaubensbund um Goldhilfe gegen einen Feind.',
  // Glaube
  'kir:hdon':'Du gibst 5 % der Steuern an die Priester: Gunst +1,5 je Runde. Gunst schützt vor dem Bann.',
  'kir:tithe':'Du gibst 5 % der Steuern an Rom: Gunst +1,5 je Runde. Gunst schützt vor dem Bann.',
  'kir:hwar':'Ein heiliger Krieg gibt einen Kriegsgrund.',
  'kir:orden':'Gründet einen Ritterorden in dieser Burg.',
  'hau:wampum':'Wampum-Gürtel stärken die Eintracht des Bundes um 10. Kostet Gold.',
  'hau:kond':'Das Kondolenzritual stärkt Eintracht und Ordnung für einige Runden.',
  // v207: Handel (Wirtschaft › Märkte, Routen, Verträge)
  'ejump':el=>{const N={over:'Übersicht',fin:'Haushalt',cit:'Siedlungen',chain:'Warenketten',prov:'Alle Provinzen',trans:'Transport',trade:'Märkte & Verträge',komp:'Kompanien'};return 'Springt in diesem Fenster zum Abschnitt „'+(N[el.dataset.ejump]||'weiter unten')+'“. Du musst nicht blättern.';},
  'gsrc':'Zeigt, woher diese Ware kommt: welche deiner Provinzen sie erzeugen und wo du sie selbst herstellen kannst. Lohnt, wenn die Ware knapp oder teuer ist.',
  'proc':'Öffnet die Warenbeschaffung: Lieferanten, Preise und Liefermengen. Ein Liefervertrag läuft, bis du ihn kündigst. Lohnt, wenn dir eine Ware fehlt.',
  'loan':()=>{const bank=provsOf(S.player).some(pi=>S.prov[pi].b.bank>0),amt=Math.round(400*G()*(bank?1.5:1)),pay=Math.round(amt*(bank?1.15:1.35)/12);return `Eine Anleihe bringt sofort ${amt} Gold. Du zahlst 12 Runden lang ${pay} Gold je Runde zurück. Fällt eine Rate aus, droht der Staatsbankrott. Mit einer Bank ist sie größer und billiger. Lohnt nur in Geldnot.`;},
  'debase':()=>{const I=debaseInfo(S.player);return `Münze abwerten bringt sofort ${I.gold} Gold. Danach sinken die Steuern 15 Runden lang um ${I.cut} %, und die Ordnung sinkt 12 Runden lang um 1. Danach 15 Runden Pause. Ein teurer Ausweg, wenn die Kasse leer ist.`;},
  'priv':el=>{const on=(el.dataset.priv||'').split('|')[2]==='1';return on?`Verleiht der Zunft in dieser Region ein Privileg: Erzeugung +25 %, Abgabe +3 Gold, aber Ordnung −0,5 in der Region. Du kannst höchstens ${privMax(S.player)} Privilegien vergeben (eines je 10 Provinzen).`:'Entzieht das Privileg wieder. Die Zunft murrt: Ordnung −1 in der Region für 5 Runden.';},
  'leak':'Zeigt auf der Karte die Provinz, in der du Gold verlierst. Dort lässt sich der Verlust beheben.',
  'ghq':()=>`Macht dieses Zunftzentrum zum Gilden-Hauptsitz. Kostet ${ghqCost()} Gold. Dort steigt die Erzeugung um weitere 20 %, im übrigen Reich um 10 %. Ein Umzug geht erst nach 15 Runden wieder.`,
  'cfound':()=>`Gründet eine Handelskompanie für ${compCost()} Gold. Du brauchst einen Hafen und Handelskontor, Bank oder Markt II. Sie bringt Gold aus Seewegen, Übersee-Provinzen und Handelsposten. Auch Handelspartner können Anteile kaufen.`,
  'cbuy':'Kauft einen von 20 Anteilen. 60 % des Gewinns werden an die Anteilseigner verteilt, jede Runde nach Zahl der Anteile. Bei einer fremden Kompanie brauchst du ein Handelsabkommen; die Hälfte des Preises geht an den Gründer. Ein Sturm kann die Dividende einer Runde kosten.',
  'csell':'Verkauft einen Anteil zu 95 % des Kurses. Der Gründer behält immer mindestens einen. Lohnt, wenn die Gewinne der Kompanie fallen.',
  'cacc':el=>{const c=(S.contracts||[]).find(c=>c.id===+el.dataset.cacc);return c?`Nimmt den Lieferauftrag an: ${c.amt} ${GOODS[c.g].n} in ${c.dur} Runden. Jede Runde liefert dein Lager so viel, wie die Route trägt. Bei Erfolg ${c.pay} Gold und Beziehung +8. Bei Misserfolg Beziehung −6 und nur eine halbe Teilzahlung.`:'Nimmt den Lieferauftrag an.';},
  'cdec':'Lehnt das Angebot ab. Die Beziehung zu diesem Reich sinkt um 2. Das Angebot verfällt ohnehin nach wenigen Runden.',
  'resc':el=>{const x=el.dataset.resc,on=dip(S.player,x).esc;return on?'Beendet den Geleitschutz. Die Route ist dann wieder ungeschützt und der Unterhalt entfällt.':`Geleitschutz kostet ${escCost(S.player,x)} Gold je Runde und halbiert die Gefahr von Überfällen auf dieser Route. Lohnt, wenn die Gefahr hoch ist.`;},
  'rup':el=>{const x=el.dataset.rup,lv=dip(S.player,x).rlv||1;return `Baut den Handelsweg aus: mehr Waren je Runde und +3 Gold je Runde. Kostet ${routeCost(lv)} Gold. Höchste Stufe ist III. Lohnt, wenn die Route fast voll ist.`;},
  'rshow':'Zeigt den Handelsweg auf der Karte, mit seinen Etappen.',
  'gopost':()=>`Zeigt diese Stadt auf der Karte. Ein Handelsposten kostet ${postCost()} Gold und bringt danach ${postInc()} Gold je Runde. Er lohnt sich in fremden Großstädten und Häfen.`,
  'goprov':'Zeigt diese Provinz auf der Karte.',
  'ebuild':'Öffnet das Baumenü dieser Provinz. Dort kannst du die Mine bauen, die diese Ware liefert.',
  'impgo':'Schließt einen Liefervertrag über diese Menge je Runde. Der Betrag auf dem Knopf wird jede Runde bezahlt. Er läuft, bis du ihn kündigst. Wer drei Runden nichts liefern kann, beendet ihn.',
  'impstop':'Kündigt diesen Liefervertrag. Die Lieferungen enden sofort.',
  'procdip':'Öffnet die Diplomatie dieses Reichs. Mit Handelsabkommen ist die Ware 10 % billiger und der Weg trägt doppelt so viel.',
  'gsrc2':'Zeigt, wo du die Ware selbst herstellen kannst. Das dauert länger, kostet danach aber nichts mehr.',
  'gdip':'Öffnet die Diplomatie dieses Reichs, um einen Handel zu vereinbaren.',
  // v207: Forschung
  'tech':el=>{const f=S.player,F=S.fac[f],t=TECH_BY[el.dataset.tech];if(!t)return'';if(hasTech(f,t.id))return'Diese Forschung ist abgeschlossen.';
    if(techExcl(f,t))return'Diese Forschung ist ausgeschlossen, weil du die andere Wahl getroffen hast.';if(!techAvail(f,t))return techWhy(f,t)||'Noch gesperrt.';
    const tc=tCost(f,t),r=Math.max(0.1,researchRate(f)),prog=F.res&&F.res.id===t.id?F.res.prog:(F.saved[t.id]||0),n=Math.max(1,Math.ceil((tc-prog)/r)),eu=EUR[t.id];
    if(F.res&&F.res.id===t.id)return `Wird gerade erforscht: noch etwa ${n} Runden. Es läuft immer nur eine Forschung.`;
    return `Startet diese Forschung. Sie kostet ${tc} Punkte, bei ${(Math.round(r*10)/10).toLocaleString('de-DE')} Punkten je Runde etwa ${n} Runden. Wechselst du später, bleibt der Fortschritt erhalten.${eu?' Ein Geistesblitz (siehe Karte) macht sie 40 % billiger.':''}`;},
  'htab':el=>({hof:'Die Tafel des Hofes: Ämter besetzen. Ernennen kostet einmal Gold, danach zahlt jedes Amt ein Gehalt.',gov:'Statthalter der Regionen einsetzen und ihnen einen Auftrag geben.',gen:'Jedes Heer führt ein Feldherr. Er steigt in Schlachten bis Stufe 6 auf.',fam:'Das Herrscherhaus bestimmt die Thronfolge. Die Eigenschaften des Herrschers wirken im ganzen Reich.',kir:'Glaube und Kirche deines Reichs. Gunst schützt vor dem Bann.',rat:'Der Rat sammelt Vorschläge deiner Berater, was als Nächstes dran ist.',ag:'Geheimaufträge: Deine Leute stiften Unruhe, werben Feldherren ab oder öffnen Tore. Es läuft immer nur einer.'})[el.dataset.htab]||'',
  // v207: Szenario und Geschichte (Kapitel, Ziele, Aufträge)
  'act:hnsold':()=>`Söldner für Hannibals Heer in Italien: eine Einheit sofort, ${hnSoeldCost()} Gold, jede weitere 60 Gold teurer, einmal je Runde. Stehen die Kelten treu zu dir (Treue ab 40), kommen keltische Krieger oder Reiter, sonst numidische Reiter oder Schleuderer von den Balearen.`,
  'act:hnrat':el=>el.dataset.k==='verst'?`Verstärkung aus Karthago anfordern: Ab Gunst 60 (zweites Mal ab 80) schickt der Rat ein Heer mit Elefanten und numidischen Reitern. Es landet nach 2 Runden bei Locri in Bruttium. Kostet 20 bis 25 Gunst.`:`Boten mit Gold nach Karthago: Gunst +10, danach 6 Runden Pause. Hilft, wenn Hanno im Rat die Oberhand gewinnt. Unter Gunst 25 ruft der Rat Hannibal heim.`,
  'act:scenbribe':()=>`Du schickst ${Math.round(150*G())} Gold an Freunde im Senat: Einfluss +12. Der Einfluss sinkt von selbst um 1 je Runde. Fällt er auf 0, endet deine Laufbahn. Lohnt, wenn die Zahl unter 20 fällt.`,
  'act:lager':el=>`Winterlager (Wikinger): Das Heer baut in einer eigenen Provinz in der Fremde ein befestigtes Lager. Kostet ${lagerCost()} Gold. Solange die Provinz dir gehört: Garnison mindestens 80 % und jede Runde aufgefüllt, Abwehr gegen Angriffe ×2, Unruhe sinkt doppelt so schnell, Heere bis zu drei Provinzen entfernt gelten als versorgt. Höchstens 2 Lager gleichzeitig. Fällt die Provinz, ist das Lager weg. Ist der Knopf grau, steht der Grund darunter.`,
  'act:story':'Das aktuelle Ziel der Geschichte. Tippen zeigt den Ort auf der Karte. Ist das Ziel erfüllt, gibt es die Belohnung am Knopf und der nächste Schritt beginnt.',
  'act:storychoice':'Eine Entscheidung der Geschichte wartet. Tippen öffnet sie. Jede Antwort nennt ihre Folgen.',
  'act:storyend':'Alle Schritte des Kapitels sind erfüllt. Tippen öffnet die Schlussentscheidung.',
  'act:storyskip':'Gibt diesen Schritt auf und springt zum nächsten. Es gibt keine Belohnung. Der Knopf erscheint erst, wenn der Schritt 30 Runden offen ist.',
  'act:mission':'Ein Auftrag deines Hofes. Tippen zeigt das Ziel auf der Karte oder öffnet die passende Seite. Die Belohnung steht auf dem Knopf, die Frist in der letzten Zeile.'
};
const HELP_ATTRS=['act','govact','govdir','govpot','govapp','pk2','dip','vm','kir','hau','ejump','gsrc','proc','loan','debase','priv','leak','ghq','cfound','cbuy','csell','cacc','cdec','resc','rup','rshow','gopost','goprov','ebuild','impgo','impstop','procdip','gsrc2','gdip','tech','htab'];
function helpKeys(el){const ks=[],d=el.dataset||{};for(const a of HELP_ATTRS){const v=d[a];if(v==null)continue;if(a==='act'&&v==='stance'&&d.s)ks.push('act:stance:'+d.s);
    ks.push(a+':'+v);const i=v.indexOf(':');if(i>0)ks.push(a+':'+v.slice(0,i));if(a!=='act'&&!/^(govact|pk2|dip|vm|kir|hau)$/.test(a))ks.push(a);}return ks;}
function helpText(el){const h=el.closest('[data-help]');if(h&&h.dataset.help)return h.dataset.help;
  if(el.classList){if(el.classList.contains('dlgx'))return'Schließt das Fenster.';if(el.classList.contains('dlgback'))return'Zurück zum vorigen Fenster.';if(el.classList.contains('qhelp'))return'Zeigt oder versteckt eine kurze Hilfe zu diesem Bereich.';}
  for(const k of helpKeys(el)){let v=HELP_ACT[k];if(v==null)continue;try{if(typeof v==='function')v=v(el,k);}catch(e){v=null;}if(v)return String(v);}
  const ti=el.getAttribute('title')||(el.closest('[title]')||{}).title;if(ti&&ti.length>3)return ti;
  const sm=el.querySelector&&el.querySelector('small');if(sm&&sm.textContent.trim().length>3)return sm.textContent.trim();
  return el.closest('#modal')?HELP_NAV[(el.textContent||'').trim()]||null:null;}
const HELP_NAV={Schatzkammer:'Was Gold bringt und was es kostet: Steuern, Handel, Sold und Gebäude.',Waren:'Was dein Reich herstellt, verbraucht und lagert, und woran es fehlt.',Siedlungen:'Alle Städte auf einen Blick: Aufgabe, Ordnung, Wachstum und Bauten.',Handel:'Handelsrouten, Partner und Lieferaufträge.',
  'Ämter':'Wer dein Reich mitregiert. Gute Leute in den richtigen Ämtern bringen Boni.',Statthalter:'Wer die Regionen verwaltet, wie treu er ist und was er dort bewirkt.','Stände':'Welche Gruppen im Reich Einfluss haben und was sie zufrieden macht.',Parteien:'Welche Gruppen im Reich Einfluss haben und was sie zufrieden macht.','Stände und Völker':'Welche Gruppen und Völker im Reich Einfluss haben und was sie zufrieden macht.',Familie:'Dein Herrscherhaus: Erben, Ehen und das Gesetz der Nachfolge.',Feldherren:'Deine Heerführer mit Fähigkeiten, Gefolge und Verletzungen.',Geheimes:'Verdeckte Aufträge gegen andere Reiche und Schutz vor ihren Anschlägen.',Glaube:'Religion, Tempel und Bekehrung.',Rat:'Was als Nächstes ansteht.'};
function helpLabel(el){const c=el.cloneNode(true);c.querySelectorAll('small,img,svg,.crest').forEach(x=>x.remove());let t=(c.textContent||'').replace(/\s+/g,' ').trim();if(!t)t=(el.getAttribute('aria-label')||el.title||'').trim();const i=t.indexOf(' · ');if(i>3)t=t.slice(0,i);return t.replace(/^[^\p{L}\p{N}]+/u,'').slice(0,60);}
(()=>{const SEL='button,[data-act],[data-help],.arow,.rcard,.stb,.kindopt',OLD='#top button,#top [role=button],#modeBtn,#endMed,#northBtn';
  let tm=null,card=null,sw=false,swT=null,sx=0,sy=0;
  const find=e=>{const t=e.target;if(!t||!t.closest||t.closest('#helpCard')||t.closest(OLD))return null;let el=t.closest(SEL);
    if(!el&&t.closest('#modal,#sheet')){for(const b of document.querySelectorAll('#dialog button:disabled,#sheet button:disabled')){const q=b.getBoundingClientRect();if(e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom){el=b;break;}}}
    return el;};
  const hide=()=>{if(card){card.remove();card=null;}};
  const insets=()=>{const p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';document.body.appendChild(p);const s=getComputedStyle(p),r={t:parseFloat(s.paddingTop)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0,l:parseFloat(s.paddingLeft)||0};p.remove();return r;};
  const show=(el,x,y)=>{const txt=helpText(el);if(!txt)return false;hide();
    card=document.createElement('div');card.id='helpCard';card.setAttribute('role','dialog');
    const h=document.createElement('b');h.textContent=helpLabel(el)||'Erklärung';const p=document.createElement('p');p.textContent=txt;card.append(h,p);document.body.appendChild(card);
    const I=insets(),w=card.offsetWidth,ht=card.offsetHeight,M=14;let cx=Math.max(I.l+M,Math.min(innerWidth-I.r-w-M,x-w/2)),cy=y-ht-28;if(cy<I.t+M)cy=y+28;cy=Math.max(I.t+M,Math.min(innerHeight-I.b-ht-M,cy));
    card.style.left=cx+'px';card.style.top=cy+'px';try{navigator.vibrate&&navigator.vibrate(12);}catch(er){}return true;};
  const swallow=()=>{sw=true;clearTimeout(swT);};
  const cancel=()=>{clearTimeout(tm);tm=null;};
  document.addEventListener('pointerdown',e=>{cancel();if(card){hide();swallow();return;}
    if(e.pointerType==='mouse'&&e.button!==0)return;const el=find(e);if(!el||!helpText(el))return;sx=e.clientX;sy=e.clientY;
    tm=setTimeout(()=>{tm=null;if(show(el,sx,sy))swallow();},window.HELP_MS||500);},true);
  document.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)cancel();},true);
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{cancel();if(sw){clearTimeout(swT);swT=setTimeout(()=>{sw=false;},450);}},true));
  document.addEventListener('scroll',cancel,true);document.addEventListener('wheel',cancel,{capture:true,passive:true});
  document.addEventListener('click',e=>{if(sw){sw=false;clearTimeout(swT);e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}},true);
  document.addEventListener('contextmenu',e=>{const t=e.target;if(!t||!t.closest||t.closest(OLD))return;const el=t.closest('#helpCard')?null:find(e);if(el&&helpText(el)){e.preventDefault();cancel();show(el,e.clientX,e.clientY);}else if(t.closest('button,.arow,.rcard'))e.preventDefault();},true);
  window.helpHide=hide;})();

$('#endBtn').addEventListener('click',endTurn);$('#endMed').addEventListener('click',()=>{if(S&&!busy&&!S.over)endTurn();});
$('#menuBtn').addEventListener('click',()=>openMenu());
{const nav=(id,fn)=>$(id).addEventListener('click',()=>{if(!S||busy)return;AUDIO.sfx('click');closeModal();fn();});
  nav('#navReich',()=>openOverview());nav('#navDip',()=>openDipHub());nav('#navEco',()=>openEconomy());nav('#navHof',()=>openHof());nav('#navLog',()=>openChronicle());}
$('#goldStat').addEventListener('click',()=>{if(S&&!busy){AUDIO.sfx('click');openEconomy();}});
$('#modeBtn').addEventListener('click',e=>{e.stopPropagation();$('#modePop').hidden=!$('#modePop').hidden;});
$('#northBtn').addEventListener('click',e=>{e.stopPropagation();CV.yaw=0;updateNorth();needRender=3;});
$('#thSel').addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(!b)return;e.stopPropagation();setTheater(+b.dataset.th,true);});
$('#modePop').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;e.stopPropagation();AUDIO.sfx('click');setMapMode(b.dataset.m);});
$('#legend').addEventListener('click',e=>{const v=e.target.closest('[data-mv]'),h=e.target.closest('[data-lh]');if(e.target.closest('[data-dipme]')){e.stopPropagation();AUDIO.sfx('click');setDipView(null);return;}if(v){e.stopPropagation();AUDIO.sfx('click');setMapMode(v.dataset.mv);return;}if(h){e.stopPropagation();const k=+h.dataset.lh;LEGHL=LEGHL===k?null:k;syncTiles();}});
try{renderModePop();if(MAPMODE!=='pol')setTimeout(()=>{try{setMapMode(MAPMODE,true);}catch(e){}},0);}catch(e){}
canvas.addEventListener('pointerdown',()=>{$('#modePop').hidden=true;if(VIT){clearTimeout(VIT);VIT=null;holdInfo(0,0,null);}});
$('#facBtn').addEventListener('click',()=>openOverview());
$('#nemBtn').addEventListener('click',()=>{if(!S)return;AUDIO.sfx('click');openNemesis();});
$('#thrBtn').addEventListener('click',()=>{if(!S)return;AUDIO.sfx('click');openThreats();});
$('#resBtn').addEventListener('click',()=>openResearch());

