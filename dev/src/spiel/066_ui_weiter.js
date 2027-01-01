function selectArmy(id){const a=getArmy(id);if(!a)return;try{AUDIO.sfx('select');}catch(e){}UI.army=id;UI.sel=a.p;UI.preview=null;UI.mode=a.f===S.player&&a.mp>0&&!S.over?'move':'army';if(innerHeight>innerWidth*1.2){const c=CAP[a.p],d=Math.min(CAM.d,12);camTween={tx:c.x,tz:c.z+0.6+d*0.24,d};}$('#sheet').classList.remove('collapsed');refresh();heerFrei(id);}
// Verdeckt das Fenster das gewählte Heer, rückt die Karte es ins freie Feld
function heerFrei(id){if(drag&&drag.mode==='march'||UI.preview!=null)return;const t=TOK.get(id),el=$('#sheet');if(!t||el.hidden||camTween)return;const r=el.getBoundingClientRect(),v=t.g.position.clone().project(camera),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;if(r.width>innerWidth*.7)return;if(x>r.left-40&&x<r.right+50&&y>r.top-40||y<80||y>innerHeight-60)camTween={tx:t.g.position.x+sheetShift(CAM.d),tz:t.g.position.z+CAM.d*.05,d:CAM.d};}
function onArmyChip(id){
  if(!S||busy)return;const a=getArmy(id);if(!a)return;
  if(UI.mode==='move'){const m=getArmy(UI.army);if(m&&a.f!==S.player&&reachMap(m).has(a.p)){onProvinceTap(a.p);return;}if(m&&a.id===m.id){UI.mode='army';UI.preview=null;refresh();return;}}
  selectArmy(id);
}
function onProvinceTap(pi){
  {const c=landCtx();if(c&&landTargets(c.fl).includes(pi)){const L=c.list.filter(x=>x.landT!==S.turn);if(!L.length){toast('Dieses Heer ist in dieser Runde schon gelandet.');return;}AUDIO.sfx('click');askLand(L,c.fl,pi);return;}}
  if(UI.mode==='move'){
    const a=getArmy(UI.army);
    if(a&&pi===a.p){const t=TOK.get(a.id),pt=UI.tapPt;
      if(pt&&t&&a.f===S.player&&Math.hypot(t.target.x-pt.x,t.target.z-pt.z)>0.32){const c=localCost(a,pt);
        if(UI.preview===pi&&UI.previewPt&&Math.hypot(UI.previewPt.x-pt.x,UI.previewPt.z-pt.z)<0.45){if(a.mp<c){toast(`Nicht genug Bewegung: Umstellen kostet ${c}, übrig sind ${a.mp}.`);return;}
          let us=null;try{us=undoPrep(a,reachMap(a),pi);if(us)us.ok=true;}catch(e){us=null;}
          BEST_T=performance.now();a.mp-=c;clearStance(a);setPos(a,pi,pt);try{undoSet(us,a);}catch(e){UNDO=null;}UI.preview=null;UI.previewPt=null;AUDIO.sfx('march');UI.mode=a.mp>0?'move':'army';refresh();return;}
        UI.preview=pi;UI.previewPt=pt;AUDIO.sfx('click');refresh();return;}
      AUDIO.sfx('click');UI.preview=null;UI.previewPt=null;UI.sel=pi;UI.army=null;UI.mode='prov';refresh();return;}
    if(a){const R=reachMap(a);if(R.has(pi)){const pt=UI.tapPt,pp=UI.previewPt;if(UI.preview===pi&&(!pt||!pp||walkOk(a.f,pi)!==true||Math.hypot(pp.x-pt.x,pp.z-pt.z)<0.45)){marchTo(a,pi,pt||pp);return;}UI.preview=pi;UI.previewPt=pt;AUDIO.sfx('click');if(!KPMQ.matches)$('#sheet').classList.remove('collapsed');refresh();return;}}
    UI.preview=null;UI.previewPt=null;UI.army=null;UI.sel=pi;UI.mode='prov';AUDIO.sfx('click');toast('Außer Reichweite: Heer abgewählt.');refresh();return;
  }
  AUDIO.sfx('click');UI.sel=pi;UI.army=null;UI.preview=null;UI.mode='prov';$('#sheet').classList.remove('collapsed');refresh();
}
// Geschichten: Warnung, wenn das Heldenheer bei schlechter Aussicht angreift (fällt der Held, ist die Geschichte verloren)
function heroWarn(a,pct){try{const Z=S.scen;if(!Z||Z.over||Z.heroFell||a.id!==Z.hero||pct>=60)return'';
  return`<p class="dmsg no" style="margin:6px 0">⚠ Der Held führt dieses Heer. Bei ${pct} % Aussicht könnte er fallen, und dann ist die Geschichte verloren. Erst verstärken oder ein anderes Heer schicken?</p>`;}catch(e){return'';}}
function orderMove(a,pi){
  if(a.hnPass){toast(hnPassTxt(a));return;}
  if(a.mp<=0){toast('Dieses Heer ist in dieser Runde schon marschiert.');return;}
  if(hnGate(a,pi,()=>orderMove(a,pi)))return;
  if(passOk(a.f,pi)){
    clearStance(a);a.p=pi;a.mp=Math.max(0,a.mp-1);AUDIO.sfx('march');
    const other=S.armies.find(x=>x!==a&&x.f===a.f&&x.p===pi&&x.units.length+a.units.length<=armyMax(a.f));
    if(other){other.units.push(...a.units);S.armies.splice(S.armies.indexOf(a),1);toast(`Mit ${other.name} vereinigt`);UI.army=other.id;}
    UI.mode='army';UI.sel=pi;refresh();return;
  }
  {const lk=wikRaidLock(a,pi);if(lk){wikLockModal(a,pi,()=>orderMove(a,pi));return;}}
  const own0=S.prov[pi].owner;
  if(!atWar(a.f,own0)){const d=dip(a.f,own0);showModal(`<h2>${d.st==='ally'?'Bündnis':'Frieden'} mit ${esc(FACTIONS[own0].name)}</h2><p>Ein Angriff bedeutet Krieg${d.st==='ally'?' und Bündnisbruch':''}. Andere Reiche werden dir danach weniger trauen.</p>${(()=>{const cb=cbOf(a.f,own0);return cb.length?`<p class="note"><b class="okc">Kriegsgrund:</b> ${cb.map(c=>esc(c.n)).join(', ')}</p>`:`<p class="note"><b class="badc">Kein Kriegsgrund:</b> zusätzlich Beziehung −12 zu allen, Ruf −8 und ${NOCB_TURNS} Runden Ordnung −1 im ganzen Reich.</p>`;})()}${d.truce>0?`<p class="note">Waffenstillstand noch ${d.truce} Runden. Solange kannst du keinen Krieg erklären.</p>`:''}`,[{label:'Nicht angreifen',fn:()=>{toast(`${a.name} hält Stellung an der Grenze`);refresh();}},{label:'Diplomatie',fn:()=>openDiplomacy(own0)},...(d.truce>0?[]:[{label:'Krieg erklären',cls:'danger',fn:()=>{KZW={a:a.f,b:own0,k:'ort',pi};declareWar(a.f,own0);KZW=null;AUDIO.sfx('horn');refreshOwnership();refresh();orderMove(a,pi);}}])]);return;}
  const P=S.prov[pi],cx=startAttackCtx(a,pi),att=cx.res.att,def=cx.res.def,[ot,oc]=oddsText(att/Math.max(1,def));
  const defA=armiesAt(pi);const pct=Math.round(clamp(att/(att+def),0.03,0.97)*100);
  const msN=siegeNeed(a.f,pi,a),sgN=S.sieges&&S.sieges[pi]&&S.sieges[pi].f===a.f?S.sieges[pi].t:0;
  showModal(`${vbAn()?heroHtml(hatMauer(pi)?'siege':'ev_feldherr',S.turn+'_a'+pi,true):''}<h2>Angriff auf ${esc(PROV_DEF[pi].name)}</h2><p class="sub">${esc(a.name)} gegen ${esc(FACTIONS[P.owner].name)}</p>${msN&&sgN<msN?`<p class="agh">Ein Sieg vertreibt die Verteidiger. Die Stadt selbst fällt frühestens nach ${msN} ${msN===1?'Runde':'Runden'} Belagerung${sgN?`, ${sgN} ${sgN===1?'ist':'sind'} geschafft`:''}.</p>`:''}${eroVorschau(a,pi)}${heroWarn(a,pct)}${P.b.walls?`<p class="note" style="margin:0 0 6px">${siegeEqTxt(a.f,pi)}</p>`:''}
  ${angriffHtml(a,pi,cx,pct,oc,ot)}${wikSiegeNote(a,pi)}`,
  [{label:lagert(a,pi)?'Im Lager bleiben':feindland(a.f,pi)?'Nur einrücken':'Nicht angreifen',cancel:true,fn:()=>{if(!lagert(a,pi)&&einruecken(a,pi)){AUDIO.sfx('march');toast(`${a.name} lagert in ${PROV_DEF[pi].name}`);UI.army=a.id;UI.sel=pi;UI.mode='army';}else toast(`${a.name} hält Stellung`);refresh();}},...(canSiege(a,pi).ok?[{label:'Belagern',fn:()=>{startSiege(a,pi);AUDIO.sfx('horn');UI.mode='army';refresh();showSiegeStart(a,pi);}}]:[]),{label:(P.b.walls||0)>0&&P.gar>0&&stormOk(a.f,pi,a)?'Stadt stürmen':'Schlacht schlagen',cls:'primary',fn:()=>zurSchlacht({a,ti:pi,playerAttacker:true,done:afterAction})},...(nachtOk(a,pi)?[{label:'Bei Nacht angreifen',fn:()=>{S.nachtT=S.turn;zurSchlacht({a,ti:pi,playerAttacker:true,nacht:true,done:afterAction});}}]:[]),{label:'Berechnen',fn:()=>{busy=true;tokAttack(a,pi,()=>{busy=false;const res=resolveAttack(a,pi);battleLog(res);UI.mode=res.captured?'prov':'idle';UI.sel=res.captured?pi:null;UI.army=null;refreshOwnership();refresh();showBattle(res);});}}]);
}
function showBattle(res,cb){
  const me=res.attF===S.player;const good=me===res.win;AUDIO.sfx(good?'win':'lose');
  const pn=PROV_DEF[res.prov].name;
  const verdict=res.relief?(res.win?(me?'Die Belagerer sind vertrieben, die Stadt ist frei.':'Dein Belagerungsheer wurde vertrieben.'):(me?'Die Belagerer halten stand.':'Der Entsatzversuch wurde abgewehrt, die Belagerung geht weiter.')):res.win?(res.captured?`${PROV_DEF[res.prov].name} gehört jetzt ${FACTIONS[res.attF].name}.`:res.raided?`Die Verteidiger sind geschlagen. Das Heer plündert ${PROV_DEF[res.prov].name}${res.loot?` (+${res.loot} Gold)`:''} und zieht weiter, ohne die Stadt zu besetzen.`:res.siegeNeed?`Die Verteidiger wurden geschlagen, aber die Stadt hält stand. ${res.siegeStarted?'Die Belagerung hat begonnen. ':''}Ein Sturm ist erst nach ${res.siegeNeed} ${res.siegeNeed===1?'Runde':'Runden'} Belagerung möglich.`:'Die Verteidiger wurden zerschlagen.'):'Der Angriff ist gescheitert.';
  showModal(`${res.captured?`<div class="ephero evhero" style="background-image:url('${evImg(me?'conq':'lost',S.turn+'_'+res.prov)}')"></div>`:heroHtml(battleKey(good,res.prov),S.turn+'_'+res.prov,false)}<h2>${good?'Sieg':'Niederlage'} bei ${esc(PROV_DEF[res.prov].city)}</h2><p class="sub">${esc(pn)} · ${fmtYear(S.year)}</p>
  <div class="ag">${[[res.attF,res.attMen0,res.attLost],[res.defF,res.defMen0,res.defLost]].map(([f,m,l])=>`<div class="ags" style="--fc:${esc(FACTIONS[f].color)}"><div class="who"><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</div><b class="agm">${zahl(Math.round(l||0))}</b><small>gefallen von ${zahl(Math.round(m||0))}</small><div class="agr"><i style="width:${Math.round(100*clamp(1-(l||0)/Math.max(1,m||1),0,1))}%"></i></div></div>`).join('<span class="agx"></span>')}</div>
  <p class="verdict">${esc(verdict)}</p>${res.regH||''}${res.eleTxt?`<p class="note">${esc(res.eleTxt)}</p>`:''}${res.lauer?`<p class="note">${esc(res.lauer)}: Der Plan wirkte in dieser Schlacht.</p>`:''}`,[{label:'Weiter',cls:'primary',fn:cb||afterAction}]);
}
function afterAction(){zugBasis();for(const h of NACH_ZUG)h();}
function zugBasis(){
  if(S.over){showDefeat();return;}
  if(checkVictory())return;
  if(!S.wonE[S.epoch]&&eroZaehlt(S.player)>=winTarget()){S.wonE[S.epoch]=true;save(KEY_AUTO);AUDIO.sfx('win');showModal(`<h2>Herrscher ${EPOCHS[S.epoch].gen}</h2><p class="sub">${fmtYear(S.year)}</p><p>${esc(FACTIONS[S.player].name)} hält ${eroZaehlt(S.player)} von ${activeCount()} Orten. Diese Epoche gehört dir.</p><p class="note">Spiel weiter: Die nächste Epoche bringt neues Land und neue Gegner.</p>`,[{label:'Weiterspielen',cls:'primary'}]);}
}
function showDefeat(){showModal(`${heroHtml('game_lose',S.turn,false)}<h2>Untergang</h2><p class="sub">${fmtYear(S.year)}</p><p>${esc(FACTIONS[S.player].name)} hat seinen letzten Ort verloren. Die Geschichte geht ohne dich weiter.</p>`,[{label:'Das Buch des Reiches',fn:()=>openReichBook('last',showDefeat)},{label:'Rückblick',fn:()=>openReview(showDefeat)},{label:'Neues Spiel',cls:'primary',fn:showStart}]);}

function showCrisisNews(done){const N=S.crisisNews;if(!N){done();return;}S.crisisNews=null;try{applyKnown();refreshOwnership();}catch(e){}AUDIO.sfx('horn');const c=N.ps[0];
  showModal(`<h2>${esc(N.title)}</h2><p class="sub">${fmtYear(S.year)}</p><p>${esc(N.text)}</p><p class="note">${esc(FACTIONS.horde.name)} halten ${N.ps.map(i=>esc(PROV_DEF[i].name)).join(', ')}. Sie greifen jede Runde an. Der Heerzug zerfällt nach einiger Zeit von selbst. Befestigte Heere und Mauern halten ihn am besten auf.</p>`,[{label:'Zeigen',fn:()=>{focusProv(c,14);done();}},{label:'Weiter',cls:'primary',fn:done}]);}
function endTurn(){try{if(KIT_ON&&S&&ep()<4&&S.epochTurn!=null&&S.turn>=S.epochTurn+EPOCH_MIN-8)loadKit(ep()+1);}catch(e){}
  if(S&&S.mp){mpEndTurn();return;}
  if(!S||busy||S.over)return;boteWeg();busy=true;AUDIO.sfx('turn');const techs0=Object.keys(S.fac[S.player].tech).length;
  UI.mode='idle';UI.sel=null;UI.army=null;UI.preview=null;
  const before=S.log.length;PENDING.length=0;
  for(const f of PLAYABLE)if(f!==S.player){aiDiplomacy(f);aiFaction(f);}
  try{nemesisRound();}catch(e){console.warn('Erzfeind',e);}
  processPending(()=>{
    newRound();try{kzRunde();}catch(e){console.warn('Kriegsziel',e);}advanceGoals();refreshOwnership();refresh();save(KEY_AUTO);cloudSave('auto');busy=false;
    if(Object.keys(S.fac[S.player].tech).length>techs0)setTimeout(()=>AUDIO.sfx('tech'),700);
    if(S.over){showDefeat();return;}
    const gl=ownDiff(S.player),epT=!!S.epochNews;if(epT)EP_MINE=S.log.slice(before).filter(e=>e.p);
    showEpochNews(()=>showCrisisNews(()=>showNemNews(()=>showProvNews(()=>{const mine=S.log.slice(before).filter(e=>e.p);
    const imp=!!gl||mine.some(e=>e.k==='bad'||e.k==='warn');REP_LAST=null;
    if(!epT&&(mine.length||gl||FT_K.length)&&botAn()){REP_LAST={turn:S.turn+':'+S.player,mine,gl,seen:true};runEvents(()=>showProposals(()=>{afterAction();boteZeigen(mine,gl);}));return;}
    if(!epT&&!imp&&mine.length){REP_LAST={turn:S.turn+':'+S.player,mine,gl};toast(`Runde ${S.turn} · ${fmtYear(S.year)} · Bericht in der Chronik`);runEvents(()=>showProposals(afterAction));}
    else if((mine.length||gl)&&!epT)showReport(mine,()=>runEvents(()=>showProposals(afterAction)),gl);
    else{toast(`Runde ${S.turn} · ${fmtYear(S.year)} · gespeichert`);runEvents(()=>showProposals(afterAction));}}))));
  });
}

// Dialoge
function showModal(html,buttons){try{html=mzText(html);}catch(e){}try{const rb=document.getElementById('ratSay');if(rb)rb.hidden=true;}catch(e){}
  const d=$('#dialog');d.classList.remove('wide','bookdlg');
  // Schließen nur noch über ✕ oben rechts: reine Schließen-Knöpfe fallen weg, ihre Aktion übernimmt das ✕
  let xFn=null,xCut=false;const vis=(buttons||[]).map((b,i)=>[b,i]).filter(([b])=>{if(b&&b.keep!==true&&!b.cancel&&/^(Schließen|Fertig)$/.test(b.label||'')){xCut=true;if(b.fn)xFn=b.fn;return false;}return true;});
  d.innerHTML='<button class="dlgx" aria-label="Schließen">✕</button>'+html+(vis.length?`<div class="actions">${vis.map(([b,i])=>`<button class="btn ${b.cls||''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>`:'');
  $('#modal').hidden=false;
  if(!$('#start').hidden)for(const b of d.querySelectorAll('.actions button'))if(b.textContent==='Zurück')b.style.display='none';   // im Startmenü kein zweites Zurück neben ✕
  d.querySelectorAll('.actions [data-i]').forEach(el=>el.addEventListener('click',()=>{const b=buttons[+el.dataset.i];if(b.keep!==true)closeModal();if(b.fn)b.fn();}));
  const first=d.querySelector('.actions .btn.primary')||d.querySelector('.actions .btn');if(first)first.focus({preventScroll:true});
  d.querySelector('.dlgx').addEventListener('click',()=>{const bk=d.querySelector('.dlgback');if(bk){if(rueckAn()){bk.click();return;}closeModal();if(xFn){try{xFn();}catch(e){}if(!$('#modal').hidden)closeModal();}try{navFresh();}catch(e){}return;}const bs=[...d.querySelectorAll('.actions [data-i]')],cn=bs.find(b=>buttons[+b.dataset.i]&&buttons[+b.dataset.i].cancel);if(cn){cn.click();return;}
    if(xCut){closeModal();if(xFn)xFn();return;}
    const pick=bs.find(b=>/Schließen|Weiter|Verstanden|Abbrechen|Zurück|Nicht angreifen|Berechnen|Ablehnen|Fernbleiben|Nichts unternehmen|Später/.test(b.textContent))||bs.find(b=>b.classList.contains('primary'));if(pick)pick.click();else closeModal();});
}
// Kurze Bestätigung: Titel, Folgen, Knopftext, Aktion, zurück (✕/Abbrechen)
function confirmAct(title,txt,okLabel,fn,back,img){showModal(`${img?heroHtml(img,S?S.turn:0,false):''}<h2>${esc(title)}</h2><p>${esc(txt)}</p>`,[{label:'Abbrechen',fn:()=>{if(back)back();}},{label:okLabel,cls:'primary',fn}]);}
function closeModal(){try{delete $('#dialog').dataset.theme;}catch(e){}try{NARR.stop();}catch(e){}$('#modal').hidden=true;$('#dialog').innerHTML='';$('#dialog').classList.remove('wide');}
function menuIt(id,ico,t,sub,cls){return`<button class="stbig mbig${cls?' '+cls:''}" id="${id}">${ico?`<img class="uico" src="img/ui_${ico}.webp" alt="" draggable="false">`:'<i class="uico"></i>'}<b>${t}</b>${sub?`<small>${sub}</small>`:''}</button>`;}
function openMenu(){
  showModal(`<h2>Menü</h2><p class="sub">Runde ${S.turn} · ${fmtYear(S.year)}</p>${mpMenuHtml()}
  <div class="mmenu">${menuIt('mCont','heer','Fortsetzen','Zurück zur Karte','primary')}${menuIt('mLoad','laden','Spielstand laden','Gespeicherte Spiele und Cloud')}${menuIt('mSave','speichern','Spiel speichern','In einen Speicherplatz schreiben')}${S.mp?menuIt('mMp','mehrspieler','Mehrspieler','Reihenfolge und Mitspieler'):''}
  ${menuIt('mSet','ton','Einstellungen','Ton und Grafik')}${menuIt('mMore','menu','Mehr …','Export, Hilfe, Lizenzen')}<div class="mdiv" aria-hidden="true"></div>
  ${menuIt('mNew','neu','Neues Spiel','Laufendes Spiel bleibt als Autosave','danger')}</div>`,[]);
  $('#mCont').onclick=()=>{AUDIO.sfx('click');closeModal();try{navFresh();}catch(e){}};
  $('#mSave').onclick=()=>{openSaveSlots();};
  $('#mLoad').onclick=()=>openLoad();
  {const m=$('#mMp');if(m)m.onclick=openMP;}
  $('#mSet').onclick=()=>openSettings();
  $('#mMore').onclick=()=>{AUDIO.sfx('click');openMenuMore();};
  $('#mNew').onclick=()=>showModal(`<h2>Neues Spiel?</h2><p>Das laufende Spiel bleibt als automatischer Spielstand erhalten, bis du die nächste Runde beendest.</p>`,[{label:'Abbrechen'},{label:'Neues Spiel',cls:'primary',fn:showStart}]);
}
// Zweite Ebene des Menüs: selten Gebrauchtes
function openMenuMore(){
  showModal(`<h2>Mehr</h2><p class="sub">Spielstände teilen, Hilfe und Hinweise</p>
  <div class="mmenu">${menuIt('mExp','export','Exportieren','Spielstand als Datei oder Text')}${menuIt('mImp','import','Importieren','Spielstand aus Datei oder Text')}${devOn()?menuIt('mTest','test','Test-Spielstand laden',''):''}
  ${menuIt('mHelp','chronik','Steuerung und Regeln','Alle Regeln im Überblick')}${menuIt('mLic','forschung','Lizenzen und Danksagung','Musik, Stimmen, Bilder, Schriften')}</div>`,[]);
  {const t=$('#mTest');if(t)t.onclick=openTestSaves;}
  $('#mExp').onclick=openExport;
  $('#mImp').onclick=openImport;
  $('#mHelp').onclick=()=>openHelp();
  $('#mLic').onclick=()=>openLicenses();
}
function openHelp(){}   // die Hilfeseite steht bei HILFE und ersetzt diese Funktion
function openLicenses(){showModal(`<h2>Lizenzen und Danksagung</h2><ul class="log">
  <li><span>Musik</span>Musik erzeugt mit MusicGen (Meta), CC-BY-NC 4.0. Nur nicht-kommerzielle Nutzung.</li>
    <li><span>Pferd</span>Pferdemodell nach „1801005 - Ping Pong“ von Arty Lobster (sketchfab.com), CC BY 4.0, verändert.</li>
    <li><span>Elefant</span>Elefantenmodell nach „Elephant CYCLE“ von exegetpro (sketchfab.com), CC BY 4.0, verändert.</li>
    <li><span>Kamel</span>Kamelmodell nach „Arabian Camel (Medium)“ von KhalifaHawill (sketchfab.com), CC BY 4.0, verändert.</li>
    <li><span>Geräusche</span>Schlachtgeräusche: Aufnahmen von freesound.org (über FSD50K), bearbeitet und gemischt. CC0 und CC-BY; Namensnennung: aaronsiler, Aiwha, AlbertTrepat, CGEffex, ERH, GabrielaUPF, iplanella, juskiddink, LG, LiamG_SFX, limbo63, MAJ061785, MaxDemianAGL, n_audioman, RICHERlandTV, Slave2theLight, SoundEffectsPodcast_com, soundmary, TheBuilder15, theuncertainman, tobyk, Tomlija, vitovsky1, Yap_Audio_Production, zimbot. Einzelnachweise: dev/docs/lizenzen_geraeusche.md im Repo.</li>
  <li><span>Klänge</span>Instrumentenklänge: FluidR3 GM Soundfont von Frank Wen, aufbereitet von midi-js-soundfonts, CC BY 3.0.</li>
  <li><span>Stimmen</span>Erzähler und Berater erzeugt mit XTTS (Coqui), nicht-kommerzielle Lizenz.</li>
  <li><span>Bilder und 3D</span>Bilder erzeugt mit FLUX, 3D-Modelle mit TRELLIS, für dieses Spiel aufbereitet.</li>
  <li><span>Schriften</span>Marcellus und Alegreya Sans, SIL Open Font License.</li>
  <li><span>Technik</span>three.js (MIT-Lizenz).</li></ul><p class="note">Private, nicht-kommerzielle Fassung.</p>`,[]);}
function regionsHtml(){
  const me=S.player,rs=REGION_LIST.map(R=>({R,n:R.provs.filter(i=>S.prov[i].owner===me).length})).filter(x=>x.n>0).sort((a,b)=>b.n/b.R.provs.length-a.n/a.R.provs.length);
  if(!rs.length)return'';
  return`<h3>Provinzen</h3><div class="reglist">${rs.map(({R,n})=>`<div class="${n===R.provs.length?'full':''}"><span>${esc(R.name)}</span><span class="pbar"><i style="width:${Math.round(n/R.provs.length*100)}%"></i></span><b class="num">${n}/${R.provs.length}</b></div>`).join('')}</div><p class="note">Hältst du eine Provinz ganz, steigen dort Steuern um ${Math.round(REG_TAX*100)} % und die Ordnung um 1.</p>`;
}
function treatiesHtml(){const p=S.player,rows=[];
  for(const f of PLAYABLE){if(f===p||!S.fac[f]||!S.fac[f].alive||!knows(f))continue;const d=dip(p,f),it=[];
    if(d.st==='war')it.push(['war',krSeit(d),'']);
    if(d.st==='ally')it.push(['ally',d.vas===f?'Vasall':d.vas===p?'Dein Lehnsherr':'Bündnis','']);
    if(d.nap>S.turn)it.push(['nap','Nichtangriffspakt',`${d.nap-S.turn} R.`]);
    if(isGB(p,f))it.push(['gb',`Glaubensbund (${esc(relName(facRel(p)))})`,'']);
    if(d.trade)it.push(['trade','Handelsabkommen','']);
    if(d.truce>0)it.push(['nap','Waffenstillstand',`${d.truce} R.`]);
    if(d.trib)it.push([d.trib.from===p?'war':'trade',`Tribut ${d.trib.amt} Gold/Runde ${d.trib.from===p?'an sie':'an dich'}`,`${d.trib.t} R.`]);
    if(d.emb>0)it.push(['ally','Gesandter am Hof',`${d.emb} R.`]);
    for(const c of(S.contracts||[]).filter(c=>c.to===p&&c.from===f&&c.st==='active'))it.push(['trade',`Lieferauftrag ${fmQ(c.done)}/${fmQ(c.amt)} ${GOODS[c.g].n}`,`${Math.max(0,c.due-S.turn)} R.`]);
    if(it.length)rows.push({f,it});}
  const ban=`<header class="fban uban" style="background-image:url('${pkUrl('ev_urkunden_x1')||'img/ev_reform_x1.webp'}')"><h3>Die Urkundenkammer</h3><p class="fcnt"><b>${rows.length}</b> ${rows.length===1?'Reich':'Reiche'} unter Vertrag</p></header>`;
  if(!rows.length)return`<h3>Verträge</h3>${ban}<p class="note">Noch keine Abkommen. Handel, Nichtangriffspakte und Bündnisse schließt du in der Diplomatie eines Reichs.</p>`;
  const KN={war:'Krieg',ally:'Bund',trade:'Handel',nap:'Frieden',gb:'Glaube'};
  return`<h3>Verträge</h3>${ban}<div class="ugrid">${rows.map(r=>{const war=r.it.some(x=>x[0]==='war'&&/^Krieg/.test(x[1]));return`<button type="button" class="urk${war?' uwar':''}" data-dipf="${r.f}"><span class="useal" style="${cst(r.f)}"><span class="crest" style="${cst(r.f)}"></span></span><b class="uname">${esc(FACTIONS[r.f].name)}</b><span class="ulist">${r.it.map(x=>{const n=parseInt(x[2])||0;return`<span class="uit"><i class="trk ${x[0]}" title="${KN[x[0]]||''}"></i><span>${x[1]}</span>${n?`<span class="udur" title="noch ${n} Runden"><span class="ucan"><i style="height:${Math.round(clamp(n/20,0.08,1)*100)}%"></i></span><em>noch ${n} R.</em></span>`:'<span></span>'}</span>`;}).join('')}</span></button>`;}).join('')}</div>`;}
/* Reichsübersicht (22.12.): Hauptstadt als Bild, Herrscher, Mächte im Vergleich, Kasse, Stimmung; Regeln nur noch auf Wunsch */
/* Forschung (22.12.): oben die Entscheidung – was jetzt möglich ist, als Bilder mit Wirkung und Dauer; Weg zur nächsten Epoche schmal; darunter der ganze Baum wie bisher */
function forschOrdnen(){const d=$('#dialog'),fo=d&&d.querySelector('.fo');if(!fo||!L2MQ.matches||fo.querySelector('.fnx'))return;const f=S.player,F=S.fac[f],rate=Math.max(.1,researchRate(f)),e=ep(),cur=F.res&&TECH_BY[F.res.id];
  const L=TECHS.concat().filter(t=>!t.rep&&techAvail(f,t)&&!(cur&&cur.id===t.id)&&fo.querySelector(`[data-tech="${t.id}"]`)),wert=t=>(t.wende?50:0)+(techOpens(t.id)>=2?6:0)+(F.eur&&F.eur[t.id]?8:0)+(t.ep===e?4:0)-tCost(f,t)/rate/20;L.sort((a,b)=>wert(b)-wert(a));
  const K=(t,c)=>{const n=Math.max(1,Math.ceil((tCost(f,t)-(c?F.res.prog:F.saved[t.id]||0))/rate)),p=c?Math.round(F.res.prog/Math.max(1,tCost(f,t))*100):0,V=t.unit&&VARIANTS[t.unit];return`<button class="fnk${c?' cur':''}" data-fnx="${t.id}"><span class="fnb" style="background-image:url('${RIMG(t)}')"></span><span class="fnt"><em>${t.wende?'Neue Epoche':['Militär','Wirtschaft','Kultur'][t.br]||'Eigenes Wissen'}</em><b>${esc(tName(f,t))}</b><small>${esc((q=>q.filter(x=>/[+−%]|×/.test(x)).slice(0,2).join(' ')||q[V?1:0]||q[0]||'')(String(t.desc||'').replace(/([.!]) (?=[A-ZÄÖÜ„])/g,'$1|').split('|')))}</small>${truBild(f,t)}<i>${c?`noch ${n}`:n} ${n===1?'Runde':'Runden'}${F.eur&&F.eur[t.id]?' · Geistesblitz':''}</i></span>${c?`<span class="fnp"><i style="width:${p}%"></i></span>`:''}</button>`;};
  const box=document.createElement('section');box.className='fnx';box.innerHTML=`<h3>${cur?'In Arbeit und danach möglich':'Was soll dein Reich als Nächstes lernen?'}</h3><div class="fng">${cur&&!cur.rep?K(cur,1):''}${L.slice(0,cur&&!cur.rep?7:8).map(t=>K(t)).join('')}</div>`;
  const w=fo.querySelector('.fwende'),sub=fo.querySelector('.rsubl');if(w){w.classList.add('schmal');const c=w.querySelector('.fwc');if(c&&!techAvail(f,TECH_BY['wende'+e]))c.hidden=true;fo.insertBefore(box,w);}else if(sub)sub.after(box);
  box.querySelectorAll('[data-fnx]').forEach(b=>b.onclick=()=>{const o=fo.querySelector(`.tech[data-tech="${b.dataset.fnx}"]`);if(o&&!o.disabled)o.click();});}
{const _or=openResearch;openResearch=function(){const r=_or.apply(this,arguments);try{forschOrdnen();}catch(e){console.warn('Forschung ordnen',e);}return r;};}
function herrscherBild(f){const D=dynOf(f),R=D&&D.ruler,e=ep();return R&&R.sex==='m'?`<img src="${habOf(f)?'img/af_ruler_a1.webp':amRuler(f)?amRuler(f):satrapOf(f)?`img/ar_ruler_${eraOf(e)}1.webp`:rulerPk(f)||kopfUrl(f,R.n||R.name,R.face,clamp(R.e==null?e:R.e,0,4)).u}" alt="" style="object-fit:cover;object-position:50% 12%">`:`<span class="crest" style="${cst(f)}"></span>`;}
/* Verhandlungstisch (23.12., Freigabe Moritz): Angebote werden zusammengestellt statt einzeln angeklickt. Links gibst du, rechts verlangst du, in der Mitte der Vertrag.
   Keine Vorschau der Antwort: Der Herrscher antwortet mit Zusage, Gegenangebot oder Absage und hört je Runde dreimal zu. Gerechnet wird mit aiEval (Spielraum m) wie bisher. */
let TI=null;const TI_V={frieden:'Frieden',nap:'Nichtangriffspakt',trade:'Handel',acc:'Durchmarsch',gb:'Glaubensbund',ally:'Bündnis'},TI_D={frieden:'10 Runden Waffenruhe',nap:'20 Runden',trade:'20 Runden',acc:'30 Runden, gegenseitig',gb:'Hilfe unter Glaubensbrüdern',ally:'Ihr zieht gemeinsam in den Krieg'};
const tiStuf=f=>[50,100,200,400,800,1600,3200].map(x=>Math.round(x*EPOCH_COST[ep()]/10)*10).filter(x=>x<=S.fac[f].gold),tiTrib=()=>Math.round(15*EPOCH_COST[ep()]);
const tiLeer=f=>({f,t:S.turn,v:atWar(S.player,f)?['frieden']:[],g:{},w:{},auf:null,geg:null});
function tiGeduld(f){const g=dip(S.player,f).ged;return g&&g.t===S.turn?Math.max(0,3-g.n):3;}
function tiFeinde(a,b){return rivals(a).filter(e=>e!==b&&e!=='horde'&&atWar(a,e)&&!atWar(b,e)&&!isAlly(b,e)&&lordOf(e)!==b&&!vassalsOf(b).includes(e)&&!(dip(b,e).nap>S.turn));}
// Was kann überhaupt auf den Tisch? seite g = ich gebe, w = ich verlange
function tiAuswahl(f,seite){const p=S.player,d=dip(p,f),krieg=d.st==='war',o=[],von=seite==='g'?p:f,an=seite==='g'?f:p,T=TI[seite];
  if(T.gold==null&&tiStuf(von).length)o.push(['gold','Gold','']);if(!T.trib&&!TI[seite==='g'?'w':'g'].trib&&!d.trib&&d.vas!==f)o.push(['trib','Tribut',`${tiTrib()} Gold je Runde, 10 Runden`]);
  if(krieg&&eroAn())for(const A of eroAbtretbar(an,von,(T.prv||[]).length?T.prv:null,seite==='g').slice(0,3))o.push(['prv:'+A.reg,REG[A.reg].name,`${eroZahl(A.orte.length)}${A.hat?seite==='w'?', die Hauptstadt hältst du':', die Hauptstadt halten sie':''}`]);
  else for(const pi of cedeCands(an,von))if(T.prov!==pi)o.push(['prov:'+pi,PROV_DEF[pi].name,LVLN[lvlOf(pi)]]);
  if(!S.scen&&!T.hos&&!TI[seite==='g'?'w':'g'].hos&&!d.hos){const h=hosCand(von);if(h)o.push(['hos','Geisel',`${h.n}, ${h.age} Jahre`]);}
  if(!krieg){for(const e of tiFeinde(an,von).filter(e=>knows(e)).slice(0,3))if(T.krieg!==e)o.push(['krieg:'+e,'Krieg gegen '+FACTIONS[e].name,seite==='g'?'Du ziehst mit ihnen':'Sie ziehen mit dir']);
    if(seite==='g'){const s=S.fac[p].store||{};for(const g of GKEYS.filter(g=>GOODS[g].p>=4&&(s[g]||0)>=5).sort((a,b)=>GOODS[b].p-GOODS[a].p).slice(0,3))if(T.ware!==g)o.push(['ware:'+g,'5 '+GOODS[g].n,'aus deinem Lager']);}}
  if(seite==='w'&&!T.vas&&!d.vas&&!lordOf(f)&&!lordOf(p)&&!scenNoSubmit(f)&&(krieg?provsOf(f).length<=8:provsOf(f).length<=3))o.push(['vas','Unterwerfung','Vasall: zahlt ein Viertel seiner Steuern']);return o;}
function tiVertraege(f){const p=S.player,d=dip(p,f);if(d.st==='war')return['frieden'];const o=[];if(d.st==='peace'){if(!(d.nap>S.turn))o.push('nap');if(!(d.acc>S.turn))o.push('acc');if(gbCan(p,f).ok)o.push('gb');o.push('ally');}if(!d.trade&&!embargoBetween(p,f))o.unshift('trade');return o;}
// Was will der andere? Bekannt nur, wenn jemand von uns an seinem Hof ist
function tiWunsch(f){const p=S.player,X=S.fac[f],k=EPOCH_COST[ep()];if(tiFeinde(f,p).some(e=>facPower(e)>facPower(f)*.8))return['krieg','Er sucht Hilfe in seinem Krieg.'];if(X.gold<90*k)return['gold','Seine Kassen sind leer.'];
  const c=facCul(f),l=cedeCands(f,p).find(pi=>S.prov[pi].cul===c||S.prov[pi].flipFrom===f);if(l!=null)return['prov',`Er träumt von ${PROV_DEF[l].name}.`,l];
  if(rivals(f).some(e=>e!==p&&sharesBorder(e,f)&&facPower(e)>facPower(f)*1.6&&!isAlly(e,f)))return['schutz','Er fürchtet einen starken Nachbarn und sucht Rückhalt.'];return tradeCount(f)<tradeSlots(f)?['trade','Seine Kaufleute drängen auf neue Märkte.']:['gold','Er baut und braucht Gold.'];}
function tiKennt(f){const d=dip(S.player,f);if(d.emb>0)return'Dein Gesandter';if(d.st==='ally')return'Dein Verbündeter';if(hosActive(d))return'Die Geisel';const R=dynOf(S.player).ruler;if(R.sp&&R.sp.from===f)return`${R.sp.n}`;return'';}
// Bewertung aus Sicht des Gegenübers: Summe v ≥ 0 heißt ja; hart = darüber wird nicht geredet
function tiWert(f,T){const p=S.player,d=dip(p,f),k=EPOCH_COST[ep()],krieg=d.st==='war',G=T.g,W=T.w,wu=tiWunsch(f),rel=relation(f,p),N=FACTIONS[f].name,ratio=warPower(p)/Math.max(1,warPower(f));let v=0,geb=0,nimm=0;
  if(S.fac[p].gold<(G.gold||0)||S.fac[f].gold<(W.gold||0))return{v:-9,hart:'So viel Gold ist nicht da.'};
  if(G.gold)geb+=Math.min(9,G.gold/(80*k))*(wu[0]==='gold'?1.3:1);if(G.trib)geb+=1.9;if(G.prov!=null)geb+=(krieg?2.2+.6*lvlOf(G.prov):clamp(provValue(G.prov)/(95*k),2,8))+(wu[0]==='prov'&&wu[2]===G.prov?1.5:0);if(G.prv)geb+=eroGabe(G.prv,p);if(W.prv)nimm+=eroPreis(W.prv,f,p);if(G.hos)geb+=1.4;if(G.krieg)geb+=3+(wu[0]==='krieg'?1.5:0);if(G.ware)geb+=GOODS[G.ware].p/6;
  if(W.gold)nimm+=W.gold/(65*k);if(W.trib)nimm+=2.5;if(W.prov!=null)nimm+=krieg?1.6+.5*lvlOf(W.prov):clamp(provValue(W.prov)/(80*k),2.5,14);if(W.hos)nimm+=1.6;if(W.krieg)nimm+=3+clamp(facPower(W.krieg)/Math.max(1,facPower(f)),.3,4)*1.5;
  if(W.prov!=null&&!krieg&&provsOf(f).length<3)return{v:-9,hart:`${N} hat zu wenig Land, um etwas abzugeben.`};
  if(W.krieg&&rel<0&&d.st!=='ally')return{v:-9,hart:'Für dich stirbt hier niemand.'};
  if(W.vas){if(krieg){const s=warScore(p,f);if(s<35||ratio<1.5)return{v:-9,hart:`${N} ist geschlagen worden, aber nicht besiegt.`};v+=(s-45)/20+(ratio-2)*.6;}else{const r=aiEval(f,p,'vassal',{});if(!r.ok&&r.m==null)return{v:-9,hart:r.why};v+=r.m||0;}}
  let schw=null;for(const t of T.v){const r=aiEval(f,p,t==='frieden'?'peace':t,{});if(!r.ok&&r.m==null)return{v:-9,hart:r.why,an:t};if(krieg&&W.vas)continue;const m=clamp(r.m==null?.5:r.m,-9,t==='frieden'?6:1.5);if(m<-3.5&&t!=='frieden')return{v:-9,hart:r.why,an:t};if(m<0&&(!schw||m<schw[1]))schw=[t,m,r.why];v+=m;}
  if(wu[0]==='schutz'&&(T.v.includes('ally')||T.v.includes('nap')))v+=1.2;if(wu[0]==='trade'&&T.v.includes('trade'))v+=.8;
  // Forderung ohne Gegenleistung: nur aus Furcht
  if(!krieg&&!T.v.length&&!W.vas&&nimm&&!geb){if(d.vas===f)v+=1.5;else{if(!sharesBorder(f,p)||ratio<1.6)return{v:-9,hart:`${N} fürchtet dich nicht genug.`,droh:1};v+=(ratio-1.6)*2.2;}}else if(nimm&&!krieg)v+=clamp(rel/30,-2.5,1.5);
  return{v:v+geb-nimm,geb,nimm,schw};}
const tiKopie=T=>({f:T.f,t:T.t,v:T.v.slice(),g:Object.assign({},T.g),w:Object.assign({},T.w),auf:null,geg:null});
// Gegenangebot: die kleinste Änderung, die für ihn reicht – zuerst das, was er sich wünscht
function tiGegen(f,T){const p=S.player,wu=tiWunsch(f),L=[],add=(fn,txt,r)=>{const N=tiKopie(T);if(fn(N)===false)return;const w=tiWert(f,N);if(w.v>=0&&(N.v.length||Object.keys(N.w).length))L.push({N,txt,r});};
  for(const g of tiStuf(p))if(g>(T.g.gold||0)&&g<=S.fac[p].gold*.85)add(N=>{N.g.gold=g;delete N.w.gold;},`Leg ${g-(T.g.gold||0)} Gold dazu.`.replace('dazu',T.g.gold?'drauf':'auf den Tisch'),(wu[0]==='gold'?1:3)+g/(300*EPOCH_COST[ep()]));
  if(dip(p,f).st==='war'&&eroAn()){for(const A of eroAbtretbar(f,p,null,1).slice(0,2))if(!T.g.prv)add(N=>{N.g.prv=[A.reg];},`Gib mir ${REG[A.reg].name}.`,7);if(T.w.prv&&T.w.prv.length>1)for(const r of T.w.prv)add(N=>{N.w.prv=[r];},`${REG[r].name} kannst du haben. Mehr nicht.`,2);}
  else for(const pi of cedeCands(f,p))if(T.g.prov==null)add(N=>{N.g.prov=pi;},`Gib mir ${PROV_DEF[pi].name}.`,wu[2]===pi&&tiWert(f,T).v<-3?1:7);
  if(!T.g.trib&&!T.w.trib&&!dip(p,f).trib)add(N=>{N.g.trib=1;},'Zahle mir zehn Runden Tribut.',5);
  if(!S.scen&&!T.g.hos&&!T.w.hos&&!dip(p,f).hos&&hosCand(p))add(N=>{N.g.hos=1;},`${hosCand(p).n} kommt an meinen Hof.`,3.5);
  if(dip(p,f).st!=='war')for(const e of tiFeinde(f,p).filter(e=>knows(e)).slice(0,2))if(!T.g.krieg)add(N=>{N.g.krieg=e;},`Zieh mit mir gegen ${FACTIONS[e].name}.`,wu[0]==='krieg'?1:5);
  for(const k in T.w){if(k==='gold')for(const g of tiStuf(f).reverse())if(g<T.w.gold)add(N=>{N.w.gold=g;},`${g} Gold, mehr nicht.`,1.5);add(N=>{delete N.w[k];},{gold:'Gold bekommst du keins.',trib:'Tribut zahle ich nicht.',prov:'Mein Land bleibt mein Land.',prv:'Mein Land bleibt mein Land.',hos:'Mein Kind bleibt hier.',krieg:'In deinen Krieg ziehe ich nicht.',vas:'Ich knie nicht. Über den Rest können wir reden.'}[k],2.5);}
  if(T.v.includes('ally'))add(N=>{N.v=N.v.filter(x=>x!=='ally');if(!N.v.includes('nap')&&!(dip(p,f).nap>S.turn))N.v.push('nap');},'Ein Bündnis ist mir zu viel. Ein Pakt genügt fürs Erste.',2);
  if(T.v.length>1)for(const t of T.v)if(t!=='ally'&&t!=='frieden')add(N=>{N.v=N.v.filter(x=>x!==t);},`Ohne ${TI_V[t]}.`,3);
  return L.sort((a,b)=>a.r-b.r)[0]||null;}
function tiGeisel(von,an){const d=dip(von,an),h=hosCand(von);if(!h||d.hos)return;dynRemove(S.fac[von].dyn,h);d.hos={from:von,to:an,id:h.id,n:h.n,t:S.turn,until:S.turn+20,p:h};addLog(`${h.n} lebt nun 20 Runden als Geisel am Hof von ${FACTIONS[an].name}.`,true,von===S.player?'info':'good');}
function tiSchluss(f,T){const p=S.player,d=dip(p,f),G=T.g,W=T.w,N=FACTIONS[f].name,w=tiWert(f,T),krieg=d.st==='war',nurG=!T.v.length&&!Object.keys(W).length,k=EPOCH_COST[ep()],zahl=(a,b,g)=>{g=Math.min(g,Math.floor(S.fac[a].gold));S.fac[a].gold-=g;S.fac[b].gold+=g;};
  if(krieg){makePeace(p,f);if(Object.keys(W).length)delete d.gn;}if(G.hos)tiGeisel(p,f);if(W.hos)tiGeisel(f,p);if(G.gold)zahl(p,f,G.gold);if(W.gold)zahl(f,p,W.gold);
  if(G.trib)d.trib={from:p,to:f,amt:tiTrib(),t:10};if(W.trib)d.trib={from:f,to:p,amt:tiTrib(),t:10};if(G.prov!=null)transferProv(p,f,G.prov);if(W.prov!=null)transferProv(f,p,W.prov);if(G.prv)eroAbtreten(p,f,G.prv);if(W.prv)eroAbtreten(f,p,W.prv);
  if(G.ware){const a=S.fac[p].store,b=S.fac[f].store||(S.fac[f].store={});a[G.ware]-=5;b[G.ware]=(b[G.ware]||0)+5;}
  if(T.v.includes('trade'))setTrade(p,f,true);if(T.v.includes('nap')){d.nap=S.turn+20;relAdd(p,f,5,'Nichtangriffspakt');addLog(`Nichtangriffspakt mit ${N} für 20 Runden.`,true,'good');}if(T.v.includes('acc')){d.acc=S.turn+30;relAdd(p,f,3,'Durchmarschrecht');addLog(`Durchmarschrecht mit ${N} für 30 Runden.`,true,'good');}
  if(T.v.includes('gb'))makeGB(p,f);if(T.v.includes('ally'))makeAlliance(p,f);if(W.vas)makeVassal(p,f);
  if(G.krieg&&!atWar(p,G.krieg)){declareWar(p,G.krieg);relAdd(p,f,25,'Hilfe im Krieg');wgAdd(f,p,'hilfe');trustAdd(p,2,'Bündnistreue');}if(W.krieg&&!atWar(f,W.krieg)){declareWar(f,W.krieg,true);relAdd(p,f,-4,'Hilfe eingefordert');}
  if(nurG)relAdd(p,f,Math.min(25,(G.gold||0)/(6*k)+(G.trib?10:0)+(G.prov!=null?20:0)+(G.ware?GOODS[G.ware].p*2.2:0)),'Geschenk');else if(!T.v.length&&!w.geb&&d.vas!==f)relAdd(p,f,-15,'Tribut erzwungen');else if(w.v>1.5&&w.geb>0)relAdd(p,f,Math.min(10,w.v*2),'Großzügiger Handel');
  AUDIO.sfx(T.v.includes('ally')||krieg?'win':'tech');refreshOwnership();refresh();
  return nurG?'Ein Geschenk. Das vergesse ich nicht.':W.vas?'Ich beuge das Knie. Vergiss nicht, wer es beugen musste.':krieg?'Dann ist es vorbei. Ruft die Männer zurück.':T.v.includes('ally')?'Meine Hand darauf. Dein Feind ist jetzt meiner.':!T.v.length&&!w.geb?'Nimm es. Und bete, dass wir nie die Plätze tauschen.':'Abgemacht. Setzt die Siegel darunter.';}
function tiVorschlag(f){const T=TI,p=S.player,d=dip(p,f);if(T.geg){const s=tiSchluss(f,T);TI=null;openDiplomacy(f,{ok:true,t:s});return;}
  if(tiGeduld(f)<1)return;if(!d.ged||d.ged.t!==S.turn)d.ged={t:S.turn,n:0};const w=tiWert(f,T);if(w.v>=0){const s=tiSchluss(f,T);TI=null;openDiplomacy(f,{ok:true,t:s});return;}
  d.ged.n++;const drohung=!T.v.length&&!Object.keys(T.g).length;relAdd(p,f,drohung?-8:-1,drohung?'Dreiste Forderung':'Abgewiesene Anfragen');AUDIO.sfx('error');
  const c=w.hart?null:tiGegen(f,T);if(c){TI=c.N;TI.geg=c.txt;TI.alt=tiKopie(T);openDiplomacy(f,{ok:null,t:c.txt});return;}
  openDiplomacy(f,{ok:false,t:w.hart||(w.schw&&w.v<-3?w.schw[2]:w.v<-4?'Hältst du mich für einen Bettler?':'Nein. Das ist mir zu wenig.')});}
// Gefühl statt Ergebnis: grobe Stufen, rund um die Grenze bleibt es bewusst offen; dazu, ob der letzte Handgriff geholfen hat
function tiGefuehl(f){if(!TI.v.length&&!Object.keys(TI.g).length&&!Object.keys(TI.w).length)return{s:0,t:'Er wartet auf dein Angebot.'};const w=tiWert(f,TI),v=w.v,st=w.hart?-3:v<-4?-3:v<-1.3?-2:v<-.6?-1:v<1.2?0:v<3?1:2,a=TI.gv;const d=a==null||w.hart?0:v-a;TI.gv=v;
  const t=w.hart?'Sein Blick wird hart. Darüber will er nicht reden.':st===-3?'Er lacht und sieht zu seinen Beratern.':st===-2?'Er schüttelt den Kopf. Da fehlt noch einiges.':st===-1?'Er zögert. Es fehlt nicht viel.':st===0?'Er wiegt den Kopf. Das könnte gehen.':st===1?'Er beugt sich vor. Das gefällt ihm.':'Seine Berater nicken schon.';
  return{s:st,t:(d>.25&&st<1?'Schon besser. ':d<-.25&&st>-3&&st<1?'Das schmeckt ihm weniger. ':'')+t};}
const tiWaage=s=>`<svg class="tiq" viewBox="0 0 64 46" aria-hidden="true"><path d="M32 6V41M22 42H42" /><g style="transform:rotate(${s*-6}deg)"><path d="M8 11H56M8 11L2 27H14ZM56 11L50 27H62Z"/><path class="sch" d="M1 27H15Q8 35 1 27ZM49 27H63Q56 35 49 27Z"/></g></svg>`;
function tiZeile(seite,k,T,f){const p=S.player,x=T[k],neu=TI.geg&&TI.alt&&TI.alt[seite][k]!==x?' neu':'',weg=`<button class="tix" data-tiw="${seite}:${k}" aria-label="Vom Tisch nehmen">✕</button>`;
  if(k==='gold'){const L=tiStuf(seite==='g'?p:f),i=L.indexOf(x);return`<div class="tiz${neu}"><span><b>${x.toLocaleString('de-DE')} Gold</b></span><button class="tix" data-tig="${seite}:-1"${i<=0?' disabled':''} aria-label="Weniger">−</button><button class="tix" data-tig="${seite}:1"${i>=L.length-1?' disabled':''} aria-label="Mehr">+</button>${weg}</div>`;}
  const t=k==='trib'?['Tribut',`${tiTrib()} Gold je Runde`]:k==='prov'?[PROV_DEF[x].name,LVLN[lvlOf(x)]]:k==='prv'?[x.map(r=>REG[r].name).join(' und '),eroZahl(x.reduce((n,r)=>n+eroOrte(r).filter(i=>S.prov[i].owner===(seite==='g'?p:f)).length,0))]:k==='hos'?['Geisel',(hosCand(seite==='g'?p:f)||{n:''}).n]:k==='krieg'?['Krieg gegen '+FACTIONS[x].name,'']:k==='ware'?['5 '+GOODS[x].n,'']:['Unterwerfung','wird dein Vasall'];
  return`<div class="tiz${neu}"><span><b>${esc(t[0])}</b>${t[1]?`<small>${esc(t[1])}</small>`:''}</span>${weg}</div>`;}
function tischHtml(f,msg){const p=S.player,V=tiVertraege(f),ge=tiGeduld(f),q=tiKennt(f),wu=q?tiWunsch(f):null,leer=!TI.v.length&&!Object.keys(TI.g).length&&!Object.keys(TI.w).length;
  const sp=(s,t)=>{const A=tiAuswahl(f,s),K=Object.keys(TI[s]);return`<div class="tis"><h3>${t}</h3>${K.map(k=>tiZeile(s,k,TI[s],f)).join('')}${A.length&&!TI.geg?`<button class="tip" data-tia="${s}" aria-expanded="${TI.auf===s}">${TI.auf===s?'Schließen':K.length?'Mehr dazulegen':'Etwas auf den Tisch legen'}</button>`:''}${TI.auf===s?`<div class="tia">${A.map(([k,n,d])=>`<button data-tin="${s}:${k}"><b>${esc(n)}</b>${d?`<small>${esc(d)}</small>`:''}</button>`).join('')}</div>`:''}</div>`;};
  return`<div class="tiw">${wu?`${esc(q)} berichtet: ${esc(wu[1])}`:'Was er sich wünscht, weiß an deinem Hof niemand. Ein Gesandter bekäme es heraus.'}</div>
   ${V.length?`<div class="tiv">${V.map(k=>`<button data-tiv="${k}" class="${TI.v.includes(k)?'an':''}${TI.geg&&!TI.alt.v.includes(k)&&TI.v.includes(k)?' neu':''}"${k==='frieden'||TI.geg?' disabled':''}><b>${TI_V[k]}</b><small>${TI_D[k]}</small></button>`).join('')}</div>`:''}
   <div class="tib">${sp('g','Ich gebe')}${sp('w','Ich verlange')}</div>
   <div class="tif">${(()=>{const G=tiGefuehl(f);return`${tiWaage(TI.geg?0:G.s)}<span>${msg?`<q class="${msg.ok===false?'badc':''}">${esc(msg.t)}</q>`:TI.geg?`<q>${esc(TI.geg)}</q>`:ge<1?'Für diese Runde ist alles gesagt.':esc(G.t)}${ge<3&&ge>0&&!TI.geg?`<small>${ge===2?'Er hört noch zweimal zu.':'Ein letztes Angebot.'}</small>`:''}</span>`;})()}${TI.geg?`<button class="btn" data-tiz>Weiter verhandeln</button><button class="btn primary" data-tio>Einverstanden</button>`:`<button class="btn primary" data-tio${leer||ge<1?' disabled':''}>Vorschlagen</button>`}</div>`;}
function tischBind(el,f){const neu=()=>{const y=$('#dialog').scrollTop;el.innerHTML=tischHtml(f);tischBind(el,f);$('#dialog').scrollTop=y;},kl=()=>AUDIO.sfx('click'),an=(q,fn)=>el.querySelectorAll(q).forEach(b=>b.onclick=()=>{kl();fn(b);});
  an('[data-tiv]',b=>{const k=b.dataset.tiv;TI.v=TI.v.includes(k)?TI.v.filter(x=>x!==k):TI.v.filter(x=>k!=='ally'||x!=='nap'&&x!=='gb'&&x!=='acc').filter(x=>x!=='ally'||k==='trade').concat(k);neu();});
  an('[data-tia]',b=>{TI.auf=TI.auf===b.dataset.tia?null:b.dataset.tia;neu();});
  an('[data-tin]',b=>{const[s,k,x]=b.dataset.tin.split(':');TI[s][k]=k==='gold'?tiStuf(s==='g'?S.player:f)[0]:k==='prov'?+x:k==='prv'?(TI[s].prv||[]).concat(x):x||1;if(k==='gold')delete TI[s==='g'?'w':'g'].gold;TI.auf=null;neu();});
  an('[data-tiw]',b=>{const[s,k]=b.dataset.tiw.split(':');delete TI[s][k];TI.geg=null;neu();});
  an('[data-tig]',b=>{const[s,r]=b.dataset.tig.split(':'),L=tiStuf(s==='g'?S.player:f);TI[s].gold=L[clamp(L.indexOf(TI[s].gold)+ +r,0,L.length-1)];TI.geg=null;neu();});
  an('[data-tiz]',()=>{TI.geg=null;neu();});an('[data-tio]',()=>tiVorschlag(f));}
function tischEl(f,msg){if(!TI||TI.f!==f||TI.t!==S.turn||atWar(S.player,f)!==TI.v.includes('frieden'))TI=tiLeer(f);const el=document.createElement('section');el.className='tisch';el.innerHTML=tischHtml(f,msg);tischBind(el,f);return el;}
// Ein Angebot der KI wird auf den Tisch gelegt; geöffnet wird er, sobald alle Meldungen gelesen sind
function tischVon(q){const f=q.from,T=tiLeer(f);T.v=[{peace:'frieden'}[q.type]||q.type];if(q.prv)T.w.prv=q.prv.slice();if(q.gold)T.w.gold=tiStuf(f).filter(x=>x<=q.gold).pop();if(!T.w.gold)delete T.w.gold;T.auf='w';let n=0;const los=()=>{if(++n>600)return;if(!$('#modal').hidden||!S||S.turn!==T.t){if(S&&S.turn===T.t)setTimeout(los,300);return;}TI=T;openDiplomacy(f);};setTimeout(los,400);}
const TI_ALT=/^(peace|give:|cede:|buy:|ally$|trade$|demand$|vassal$|nap$|acc$|gb$|gift50|gift150|join:|goods:)/;
/* Audienz (22.12.): Diplomatie mit Gegenüber. openDiplomacy rechnet und baut wie bisher, audienz() ordnet das Fenster: Herrscher mit Antwort, Beziehung mit den stärksten Gründen, Kräftevergleich, Angebote nach Aussicht */
const ANLASS=[[/erober|Provinz|\bOrt(e|es|en)?\b/i,'Du sitzt auf Land, das uns gehört.'],[/Grenze/i,'Deine Grenzsteine rücken mir zu nahe.'],[/Vertrag|bruch|gebroch/i,'Dein Wort hat schon einmal nichts gegolten.'],[/Embargo/i,'Meine Händler stehen vor verschlossenen Toren. Deinetwegen.'],[/Glaube|Ketzer/i,'Deine Priester lehren meine Leute das Falsche.'],[/Agent|Spion|ertappt/i,'Wir haben deinen Mann gefasst. Er hat geredet.'],[/Raub|Plünder/i,'Meine Dörfer rauchen noch.'],[/Übermacht|zu groß|Größe|Bedroh/i,'Du nimmst dir jedes Jahr ein Stück mehr. Wann bin ich an der Reihe?'],[/Krieg/i,'Das Blut zwischen uns ist noch nicht trocken.']];
function dipSpruch(f,rel,ratio,d,parts){const w=L=>L[(S.turn+f.length*3+f.charCodeAt(0))%L.length],pl=dynOf(S.player),n=pl&&pl.ruler?pl.ruler.n:'';
  if(d.st==='war')return ratio>1.3?w([`Deine Reihen werden dünn, ${n}. Was bietest du?`,'Ich gewinne diesen Krieg. Warum sollte ich aufhören?']):ratio<.77?w(['Genug. Sag mir, was der Frieden kostet.','Meine Söhne sind im Feld geblieben. Reden wir.']):w(['Du redest, während unsere Männer sterben. Fass dich kurz.','Schick mir ein Angebot oder schick mir dein Heer.']);
  if(f===nemF())return w(['Zwischen uns wird es keinen Vertrag geben.','Einer von uns beiden wird übrig bleiben.']);if(d.vas===f)return w(['Die Abgaben sind unterwegs, Herr.','Wir halten unser Wort. Halte du deines.']);if(d.st==='ally')return w(['Unsere Heere stehen zusammen. Was brauchst du?','Dein Gesandter muss hier nicht warten.']);
  const m=parts.slice().sort((a,b)=>a[1]-b[1])[0];if(rel<-15&&m&&m[1]<-3){const a=ANLASS.find(x=>x[0].test(m[0]));if(a)return a[1];}
  return rel<-40?w(['Ich höre. Mehr nicht.','Du bist nicht willkommen. Sprich trotzdem.']):rel<0?w(['Wir haben keinen Streit. Noch nicht.','Sag, was du willst, und geh.']):rel<25?w(['Was führt deinen Gesandten zu mir?','Ein Besuch aus der Ferne. Setz dich.']):w([`Schön, von dir zu hören, ${n}.`,'Unter Freunden redet man offen. Also?']);}
function audienz(f,msg){const d0=$('#dialog'),K=[...d0.children],q=x=>K.filter(k=>k.matches(x)),p=S.player,d=dip(p,f),rel=relation(f,p),parts=relParts(f,p),fp=facPower(f),mp=facPower(p),D=dynOf(f),R=D&&D.ruler;
  const el=(c,h)=>{const x=document.createElement('div');x.className=c;x.innerHTML=h;return x;},bg=heroImg('ev_thron',f,true);
  const kopf=el('aud',`<div class="aub" ${bg?`style="background-image:url('${bg}')"`:''}></div>${herrscherBild(f)}<div class="aut"><span class="aun"><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</span><b>${R?esc(R.n):esc(mainTitle(f))}</b><small>${R?`${Math.floor(R.age)} Jahre${R.tr.length?' · '+R.tr.map(t=>RUL_TRAITS[t]?RUL_TRAITS[t].n:'').filter(Boolean).join(', '):''}`:''}</small><q class="${msg?(msg.ok?'ja':msg.ok===null?'geg':'nein'):''}">${esc(msg?msg.t:inContact(p,f)?dipSpruch(f,rel,fp/Math.max(1,mp),d,parts):'Kein Bote hat dieses Land je erreicht.')}</q></div>`);
  const S3=parts.filter(x=>Math.abs(x[1])>=1).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,4),st=[];
  if(d.st==='war')st.push(krSeit(d));else if(d.vas===f)st.push('Vasall');else if(d.st==='ally')st.push('Bündnis');else st.push(d.truce>0?`Waffenstillstand, ${d.truce} Runden`:'Frieden');if(d.trade)st.push(`Handel${d.tEnd?`, noch ${Math.max(0,d.tEnd-S.turn)} Runden`:''}`);if(d.nap>S.turn)st.push(`Nichtangriffspakt, noch ${d.nap-S.turn} Runden`);if(d.acc>S.turn)st.push('Durchmarschrecht');if(isGB(p,f))st.push('Glaubensbund');if(d.trib)st.push(`${d.trib.from===p?'Du zahlst':'Du erhältst'} ${d.trib.amt} Gold Tribut`);if(f===nemF())st.unshift('Erzfeind');
  const lage=el('aul',`<div class="aus">${st.map((t,i)=>`<span class="${/Krieg|Erzfeind/.test(t)?'badc':''}">${t}</span>`).join('')}</div><div class="aur"><span class="aurz ${rel<-15?'badc':rel>=15?'okc':''}">${fmtNum(rel)}</span><div><div class="aurb"><i style="left:${Math.round((clamp(rel,-100,100)+100)/2)}%"></i></div><p>${S3.map(([l,v])=>`<span>${esc(l)} <b class="${v<0?'badc':'okc'}">${fmtNum(Math.round(v))}</b></span>`).join('')||'<span>Ihr kennt euch kaum.</span>'}</p></div></div>
   <div class="aum"><span>Du<b>${provsOf(p).length} Orte · ${S.armies.filter(a=>a.f===p).length} Heere</b></span><div><i style="flex:${Math.max(1,mp)};background:${FACTIONS[p].color}"></i><i style="flex:${Math.max(1,fp)};background:${FACTIONS[f].color}"></i></div><span>${esc(FACTIONS[f].name)}<b>${provsOf(f).length} Orte · ${S.armies.filter(a=>a.f===f).length} Heere</b></span></div>${d.st==='war'?(()=>{const ws=warScore(p,f),w1=Math.round(wwOf(p)),w2=Math.round(wwOf(f));return`<div class="aum auk"><span>Kriegsverlauf<b>du bist ${warScoreTxt(ws)}</b></span><div class="aurb"><i style="left:${Math.round((ws+100)/2)}%"></i></div><span>Kriegsmüde<b>${w1<5&&w2<5?'niemand':`du ${w1} · sie ${w2}`}</b></span></div>`;})():''}`);
  const L=q('.list').pop(),grp={ja:[],frei:[],hart:[],nein:[]},rest=[],hin=[];if(L){for(const k of[...L.children]){const B=k.matches('[data-dip]')?[k]:k.matches('.row')?[...k.querySelectorAll('[data-dip]')]:null;
      if(B&&B.length){for(const b of B){if(TI_ALT.test(b.dataset.dip)){b.remove();continue;}const v=b.querySelector('.dpv'),hart=/danger/.test(b.className)||/^(war|embargo|demand|vassal|unally|untrade|ungb|unacc)/.test(b.dataset.dip);const tx=[...b.childNodes].filter(n=>n!==v).map(n=>n.textContent).join('').trim(),t=tx.split(' · '),vt=v?v.textContent.replace(/^[✓✗]\s*/,''):'';
          b.className='dkn';b.innerHTML=`<b>${esc(t[0])}</b>${t.length>1?`<small>${esc(t.slice(1).join(' · '))}</small>`:''}${v&&!v.classList.contains('ok')&&!/^würde ablehnen$/.test(vt)?`<em>${esc(vt)}</em>`:''}`;(b.disabled||v&&!v.classList.contains('ok')?grp.nein:hart?grp.hart:v?grp.ja:grp.frei).push(b);}if(k!==B[0])k.remove();continue;}
      if(k.matches('h3,.wstand,.sysimg,.ephero')||k.tagName==='IMG'){k.remove();continue;}if(k.matches('.cbline')){hin.push(k);continue;}if(k.matches('p.note')){if(/^Warengeschenke|^Als Verbündete/.test(k.textContent))k.remove();else rest.push(k);continue;}hin.unshift(k);}}
  const block=(t,A)=>{if(!A.length)return null;const x=el('dgr',`<h3>${t}</h3>`),g=el('dgk','');A.forEach(b=>g.appendChild(b));x.appendChild(g);return x;};
  const nm=d.st==='war';const teile=[...hin.filter(k=>!k.matches('.cbline')),block('Außerdem möglich',grp.ja),block(nm?'Weiteres':'Geschenke, Gesandte, Gefallen',grp.frei),block('Drohen und brechen',grp.hart),...hin.filter(k=>k.matches('.cbline'))];
  const nein=mehr('dipnein',`Zurzeit nicht möglich (${grp.nein.length})`,grp.nein.length?[(()=>{const g=el('dgk','');grp.nein.forEach(b=>g.appendChild(b));return g;})()]:[]);
  const map=q('.dipmapbox,.dmap,canvas').concat(K.filter(k=>k.querySelector&&k.querySelector('canvas')&&!k.matches('.list')))[0],auf=q('.actions')[0],x0=q('.dlgx')[0],zb=q('.dlgback')[0];
  const alt=K.filter(k=>k!==L&&k!==map&&k!==auf&&k!==x0&&k!==zb&&!k.matches('.inhalt,.ptitle,.ladder,.relbar,.stats,.dmem,.dmsg')&&!(k.matches('p.note')&&/^(Beziehung |Tribut: )/.test(k.textContent.trim()))&&!(k.matches('p')&&!k.className));K.filter(k=>k.matches('.ptitle,.ladder,.relbar,.stats,.dmem,.dmsg')||k===L||k.matches('p.note')&&/^(Beziehung |Tribut: )/.test(k.textContent.trim())||k.matches('p')&&!k.className).forEach(k=>k.remove());
  const nk=!inContact(p,f)?el('note','Zu weit entfernt. Gesandte und Verträge brauchen eine gemeinsame Grenze, denselben Kontinent oder ab der Frühen Neuzeit zwei Häfen.'):null;
  [kopf,lage,nk,inContact(p,f)&&f!==nemF()||d.st==='war'?tischEl(f,msg):null,...teile,nein,mehr('diphaus','Haus, Glaube und Ruf',alt.concat(rest)),map?mehr('dipkarte','Verhältnisse auf der Karte',[map]):null].filter(Boolean).forEach(k=>auf?d0.insertBefore(k,auf):d0.appendChild(k));}
{const _od=openDiplomacy;openDiplomacy=function(f,msg){const r=_od.apply(this,arguments);try{if(!(typeof isHuman==='function'&&isHuman(f)&&S.mp)){audienz(f,msg);if(msg){const D=$('#dialog'),T=innerHeight<560&&D.querySelector('.tisch');D.scrollTop=T?T.offsetTop-8:0;}}}catch(e){console.warn('Audienz',e);}return r;};}
function reichHtml(I){const f=S.player,cap=capitalOf(f),own=provsOf(f),D=dynOf(f),R=D&&D.ruler,h=dynHeir(f),e=ep(),n=x=>Math.round(x||0).toLocaleString('de-DE');
  const bild=herrscherBild(f);
  const M=PLAYABLE.filter(x=>S.fac[x].alive&&S.fac[x].born&&(x===f||knows(x))).map(x=>({x,p:facPower(x),n:provsOf(x).length})).sort((a,b)=>b.p-a.p),rg=M.findIndex(m=>m.x===f),T=M.slice(0,5);if(rg>4)T[4]=M[rg];const mx=Math.max(1,T[0].p);
  const ein=(I.tax||0)+Math.max(0,I.trade)+Math.max(0,I.trib)+(I.sale||0)+(I.aus||0)+(I.mono||0)+(I.priv||0)+(I.post||0)+(I.cred||0)+(I.comp||0)+(I.gk||0)+(I.fx||0)+(I.stz||0)+Math.max(0,I.ez||0),aus=Math.max(0,ein-I.net),mb=Math.max(1,ein,aus);
  const O=own.map(pi=>({pi,o:provOrder(pi)})).sort((a,b)=>a.o-b.o),bad=O.filter(x=>x.o<0),mid=O.filter(x=>x.o>=0&&x.o<2),gut=O.length-bad.length-mid.length,ziel=winTarget(),ac=adminCap(f);
  let out=`<h2>${esc(FACTIONS[f].name)}</h2><div class="rkopf" id="rkopf"><div class="sfb"></div><div class="rkt"><span class="crest" style="${cst(f)}"></span><div><b>${esc(mainTitle(f))}</b><small>${esc(EPOCHS[e].name)} · ${fmtYear(S.year)} · ${staatsform(f)}</small></div></div></div>`;
  if(R)out+=`<button class="rher" data-rgo="fam">${bild}<span><b>${esc(R.n)}, ${Math.floor(R.age)}</b><small>${R.tr.map(t=>RUL_TRAITS[t]?RUL_TRAITS[t].n:'').filter(Boolean).join(', ')||'Noch ohne Ruf'}</small></span><span class="rhe"><small>Erbe</small><b class="${h?'':'badc'}">${h?`${esc(h.n)}, ${Math.floor(h.age)}`:'niemand'}</b></span></button>`;
  out+=`<div class="rgrid"><section><h3>Mächte der Welt</h3>${T.map(m=>`<div class="rmz${m.x===f?' ich':''}"><i>${M.indexOf(m)+1}</i><span class="crest" style="${cst(m.x)}"></span><span class="rmn">${esc(FACTIONS[m.x].name)}</span><span class="rmb"><i style="width:${Math.max(3,Math.round(m.p/mx*100))}%;background:${FACTIONS[m.x].color}"></i></span><b>${m.n}</b></div>`).join('')}<p class="rfu">Balken: Heere und Land. Zahl: Orte.</p></section>`;
  out+=`<section><h3>Schatzkammer</h3><button class="rka" data-rgo="eco"><span class="rkg ${I.net<0?'badc':'okc'}">${I.net<0?'−':'+'}${n(Math.abs(I.net))}</span><small>Gold je Runde</small><span class="rbk"><i style="width:${Math.round(ein/mb*100)}%;background:#8a9a5b"></i></span><span class="rkl"><span>Einnahmen</span><b>${n(ein)}</b></span><span class="rbk"><i style="width:${Math.round(aus/mb*100)}%;background:#a8562f"></i></span><span class="rkl"><span>Ausgaben</span><b>${n(aus)}</b></span></button></section>`;
  out+=`<section><h3>Stimmung im Land</h3><div class="rst">${[[gut,'#7d8f57'],[mid.length,'#c0954a'],[bad.length,'#a8462f']].map(([v,c])=>v?`<i style="flex:${v};background:${c}"></i>`:'').join('')}</div><p class="rfu">${[gut?`${gut} ruhig`:'',mid.length?`${mid.length} angespannt`:'',bad.length?`${bad.length} kurz vor dem Aufstand`:''].filter(Boolean).join(' · ')}</p>${O.filter(x=>x.o<2).slice(0,3).map(x=>`<button class="rpr" data-rprov="${x.pi}"><b>${esc(PROV_DEF[x.pi].name)}</b><span class="${x.o<0?'badc':''}">Ordnung ${fmtNum(x.o)}</span></button>`).join('')}</section>`;
  out+=`<section><h3>Zur Vorherrschaft</h3><div class="rzi"><b>${own.length}</b><span>von ${ziel} Orte in dieser Epoche</span></div><span class="rbk"><i style="width:${Math.min(100,Math.round(own.length/ziel*100))}%;background:var(--bronze-hi)"></i></span><p class="rfu ${verwN(f)>ac?'badc':''}">${verwN(f)>ac?`Verwaltung überdehnt: ${verwN(f)} von ${ac}, die Ordnung leidet`:`Verwaltbar sind ${ac}`}</p></section></div>`;
  const tr=fn=>{try{return fn()||'';}catch(er){return'';}};if((S.hist||[]).length>=6)out+=tr(chronicleHtml).replace('Chronik · Orte je Reich','Dein Weg');
  out+=tr(nemCardHtml)+tr(riserCardHtml)+tr(titlesHtml)+tr(oasHtml)+tr(amkHtml);const z=tr(epSysHtml),re=tr(reformsHtml);
  if(z)out+=`<details class="mehr"><summary>${esc(EPOCHS[e].name)}: Was diese Zeit ausmacht</summary>${z}</details>`;if(re)out+=/class="btn/.test(re)?re:`<details class="mehr"><summary>Reformen</summary>${re}</details>`;return out;}
const krSeit=d=>(d.warT||0)<1?'Krieg':d.warT===1?'Krieg seit einer Runde':`Krieg seit ${d.warT} Runden`;
function reichWire(){const d=$('#dialog'),k=d.querySelector('#rkopf');if(k){const c=capitalOf(S.player);if(c!=null){let v=0;const los=()=>{if(!k.isConnected)return;try{const b=stadtFoto(c);if(b)k.querySelector('.sfb').replaceChildren(b);else if(v++<12)setTimeout(los,300);}catch(e){console.warn('Stadtbild',e);}};setTimeout(los,60);}}
  d.querySelectorAll('[data-rgo]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');b.dataset.rgo==='fam'?openHof('fam'):openEconomy();});d.querySelectorAll('[data-rprov]').forEach(b=>b.onclick=()=>{closeModal();AUDIO.sfx('click');selProv(+b.dataset.rprov);focusProv(+b.dataset.rprov,8);});}
function openOverview(tab){if(tab)REICH_TAB=tab;if(!AREAS.reich.t.some(x=>x[0]===REICH_TAB))REICH_TAB='ueb';
  const F=S.fac[S.player],inc=income(S.player);
  const unk=PLAYABLE.filter(f=>S.fac[f].alive&&!knows(f)).length;
  const facTh=f=>{const c=capitalOf(f);if(c!=null)return PCENTER[c].th;const o=provsOf(f);return o.length?PCENTER[o[0]].th:-1;},myTh=facTh(S.player);
  const rows=PLAYABLE.filter(f=>S.fac[f].born&&knows(f)).map(f=>({f,ps:provsOf(f).length,alive:S.fac[f].alive,th:facTh(f),ct:f===S.player||!S.fac[f].alive||inContact(S.player,f)})).sort((a,b)=>((a.th===myTh?0:1)-(b.th===myTh?0:1))||(a.th-b.th)||(b.ct-a.ct)||(b.ps-a.ps));
  let h=`<h2>Reich</h2>`;
  if(REICH_TAB==='ueb')h=reichHtml(inc);
  else if(REICH_TAB==='reg')h+=(regionsHtml()||`<h3>Provinzen</h3><p class="note">Du hältst noch keinen Ort einer Provinz.</p>`).replace('<h3>Provinzen</h3>','');
  else h+=victoryHtml()+modsHtml()+partieInfoHtml();
  showModal(h,[]);
  document.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{F.taxRate=b.dataset.tax;AUDIO.sfx('click');renderTop();renderSheet();openOverview(REICH_TAB);});
  document.querySelectorAll('[data-sankin]').forEach(b=>b.onclick=()=>confirmAct('Sankin-kōtai erlassen?',`Kostet ${sankinCost()} Gold. 20 Runden lang steigt die Treue der Daimyō stark.`,'Erlassen',()=>{if(sankinIssue(S.player))AUDIO.sfx('click');renderTop();renderSheet();openOverview(REICH_TAB);},openOverview,'oa_jp_ev_sankin'));
  document.querySelectorAll('[data-dipf]').forEach(r=>r.onclick=()=>{AUDIO.sfx('click');openDiplomacy(r.dataset.dipf);});
  {const sb=$('#scoutBtn');if(sb)sb.onclick=()=>{const n=sendScouts(S.player);AUDIO.sfx(n?'march':'error');toast(n?`Kundschafter haben ${n} Orte erkundet`:'Nichts zu erkunden');renderTop();openOverview(REICH_TAB);};}
  document.querySelectorAll('[data-nemopen]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openNemesis();});document.querySelectorAll('[data-riseopen]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openRiser(b.dataset.riseopen);});
  try{reichWire();}catch(e){console.warn('Reichsbild',e);}
  epSysWire();
  try{amkWire();}catch(e){console.warn('Amerika',e);}
  document.querySelectorAll('[data-refnach]').forEach(b=>b.onclick=()=>{const[e,id]=b.dataset.refnach.split(':'),c=refCost();if(S.fac[S.player].gold<c)return;confirmAct('Reform nachholen?',`Kostet ${c} Gold.`,'Einführen',()=>{if(S.fac[S.player].gold<c)return;S.fac[S.player].gold-=c;takeReform(S.player,+e,id);AUDIO.sfx('tech');renderTop();picMsg('ev_reform','Reform eingeführt','Der Herrscher unterzeichnet das neue Gesetz. Die Ratgeber tragen es in alle Städte.',openOverview);},openOverview);});
  $('#dialog').classList.add('wide');try{drawDipMap(null);}catch(e){console.warn(e);}

  $('#dialog').classList.add('wide');areaInject('reich',REICH_TAB);
}
let REICH_TAB='ueb',DIP_TAB='reiche';
// Reiche als Karten, nach Bedeutung geordnet: Krieg, Nachbarn, Verträge, übrige; vernichtete und ferne nur als Zeile
function dipKarten(rows){const me=S.player,nb=new Set();for(const pi of provsOf(me))for(const j of ADJ[pi])if(isAct(j)&&S.prov[j].owner!==me)nb.add(S.prov[j].owner);
  const G=[['Im Krieg',[]],['Deine Nachbarn',[]],['Verträge',[]],['Weitere Reiche',[]]],fern=[],tot=[];
  for(const r of rows){if(r.f===me)continue;if(!r.alive){tot.push(r);continue;}if(!r.ct){fern.push(r);continue;}const d=dip(me,r.f);G[atWar(me,r.f)?0:nb.has(r.f)?1:(d.trade||d.st&&d.st!=='peace'&&d.st!=='war')?2:3][1].push(r);}
  const mp=provsOf(me).length,k=r=>{const d=dip(me,r.f),t=mainTitle(r.f);return`<button type="button" class="dk${atWar(me,r.f)?' krieg':''}" data-dipf="${r.f}" style="--c:${FACTIONS[r.f].color}"><span class="crest" style="${cst(r.f)}"></span><b>${esc(FACTIONS[r.f].name)}</b><small>${r.ps} ${r.ps===1?'Ort':'Orte'}${facRank(r.f)>0&&t?' · '+esc(t):''}</small><span class="dkt">${r.f===nemF()?'<em class="nemtag">Erzfeind</em>':''}${dipBadge(r.f)}${VSYM_AN?vsym(r.f):d.trade?'<span class="dtag">Handel</span>':''}${attTag(r.f)}</span></button>`;};
  return G.filter(g=>g[1].length).map(g=>`<h3>${g[0]}</h3><div class="dkg">${g[1].map(k).join('')}</div>`).join('')+(fern.length?`<details class="mehr"><summary>${fern.length} ferne Reiche ohne Kontakt</summary><p class="note">${fern.map(r=>`${esc(FACTIONS[r.f].name)} (${r.ps})`).join(' · ')}</p></details>`:'')+(tot.length?`<p class="note">Vernichtet: ${tot.map(r=>esc(FACTIONS[r.f].name)).join(', ')}.</p>`:'');}
function openDipHub(tab){if(tab)DIP_TAB=tab;if(!AREAS.dip.t.some(x=>x[0]===DIP_TAB))DIP_TAB='reiche';
  const unk=PLAYABLE.filter(f=>S.fac[f].alive&&!knows(f)).length;
  const facTh=f=>{const c=capitalOf(f);if(c!=null)return PCENTER[c].th;const o=provsOf(f);return o.length?PCENTER[o[0]].th:-1;},myTh=facTh(S.player);
  const rows=PLAYABLE.filter(f=>S.fac[f].born&&knows(f)).map(f=>({f,ps:provsOf(f).length,alive:S.fac[f].alive,th:facTh(f),ct:f===S.player||!S.fac[f].alive||inContact(S.player,f)})).sort((a,b)=>((a.th===myTh?0:1)-(b.th===myTh?0:1))||(a.th-b.th)||(b.ct-a.ct)||(b.ps-a.ps));
  let h=`<h2>Diplomatie</h2>`;
  if(DIP_TAB==='reiche')h+=`${dipKarten(rows)}
  ${rows.some(r=>!r.ct)?`<p class="note">Reiche ohne Kontakt sind zu weit entfernt für Gesandte und Verträge. Kontakt entsteht über eine gemeinsame Grenze, denselben Kontinent oder – ab der Frühen Neuzeit – über See, wenn beide Reiche einen Hafen haben.</p>`:''}${unk?`<p class="note">${unk} weitere Reiche sind dir noch unbekannt. Erkunde die Karte, um sie zu treffen.</p>`:''}
  <h3>Erkunden</h3><div class="row"><button class="btn" id="scoutBtn"${S.fac[S.player].gold>=scoutCost()&&(S.fac[S.player].scoutT||-99)+4<=S.turn&&scoutTargets(S.player).length?'':' disabled'}>Kundschafter aussenden · ${scoutCost()} Gold</button></div><p class="note" style="margin:2px 0 0">Deckt bis zu 6 unbekannte Orte nahe deinen Grenzen auf, alle 4 Runden. Karten fremder Reiche kaufst du in deren Diplomatie.</p><p class="note">Freie Völker kannst du jederzeit angreifen. Kleine Reiche mit bis zu drei Orten kannst du in der Diplomatie zur Unterwerfung auffordern.</p>`;
  else if(DIP_TAB==='vertr')h+=treatiesHtml().replace('<h3>Verträge</h3>','')+`<p class="note">Handelsplätze: ${tradeCount(S.player)} von ${tradeSlots(S.player)} belegt. Mehr Plätze bringen Märkte, Kontore, Forschung und spätere Epochen.</p>`;
  else h+=`${dipMapHtml()}<p class="note">Tippe auf ein Reich, um seine Beziehungen zu sehen. „Auf der Karte“ zeigt die Diplomatie-Ansicht der großen Karte.</p><div class="row"><button class="btn" id="dipMapBig">🗺 Auf der Karte</button></div>`;
  showModal(h,[]);
  document.querySelectorAll('[data-dipf]').forEach(r=>r.onclick=()=>{AUDIO.sfx('click');openDiplomacy(r.dataset.dipf);});
  {const sb=$('#scoutBtn');if(sb)sb.onclick=()=>{const n=sendScouts(S.player);AUDIO.sfx(n?'march':'error');toast(n?`Kundschafter haben ${n} Orte erkundet`:'Nichts zu erkunden');renderTop();openDipHub('reiche');};}
  {const mb=$('#dipMapBig');if(mb)mb.onclick=()=>{AUDIO.sfx('click');closeModal();try{setMapMode('dip');}catch(e){}};}
  $('#dialog').classList.add('wide');areaInject('dip',DIP_TAB);if(DIP_TAB==='karte')try{drawDipMap(null);}catch(e){console.warn(e);}
}
// Kapitel und Kontinente dieser Partie (früher im Menü)
function partieInfoHtml(){try{if(S.scen)return'';const ch=Object.keys(ADDONS).filter(k=>ADDONS[k].on).map(k=>`${esc(ADDONS[k].n)}: ${addonOn(k)?'an':'aus'}`),co=S.conts?Object.keys(CONT_TH).map(k=>`${CONT_N[k]}: ${S.conts[k]===false?'aus':'an'}`):[];
  return`<h3>Kapitel und Kontinente dieser Partie</h3><p class="note">${[...co,...ch].join(' · ')}. Festgelegt beim Start, änderbar nur für eine neue Partie.</p>`;}catch(e){return'';}}
