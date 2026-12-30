/* ===================== Menüführung: Bereiche, Reiter, Kurzhilfe, Zurück ===================== */
const AREAS={
  reich:{n:'Reich',t:[['ueb','Überblick'],['reg','Regionen'],['ziel','Ziele']],go:k=>openOverview(k)},
  dip:{n:'Diplomatie',t:[['reiche','Reiche'],['vertr','Verträge'],['karte','Karte']],go:k=>openDipHub(k)},
  chron:{n:'Chronik',t:[['log','Protokoll'],['buch','Buch des Reiches'],['gesch','Geschichten'],['erf','Erfolge']],go:k=>openChronicle(k)},
  set:{n:'Einstellungen',t:[['ton','Ton'],['gfx','Grafik'],['ui','Oberfläche'],['off','Offline']],img:{ton:'ton',gfx:'unruhe',ui:'karte',off:'speichern'},go:k=>openSettings(k)}
};
const AREA_HELP={
  reich:{ueb:'Dein Reich auf einen Blick: Einnahmen, Rang und Titel, Erzfeind, Zeichen der Zeit und Reformen. Den Steuersatz stellst du unter Wirtschaft → Haushalt ein.',
    reg:'Hältst du alle Provinzen einer Region, steigen dort Steuern und Ordnung. Der Balken zeigt, wie viel dir schon gehört. Statthalter für Regionen ernennst du unter Hof → Ämter → Statthalter.',
    ziel:'Hier stehen die Siegbedingungen dieser Partie und die gewählten Erweiterungen. In Geschichten zählen zusätzlich die Ziele der Geschichte.'},
  dip:{reiche:'Alle bekannten Reiche nach Kontinent. Antippen öffnet die Diplomatie: Krieg, Frieden, Bündnis, Handel, Glaubensbund, Heirat und Geschenke. Kundschafter decken unbekanntes Land in der Nähe auf.',
    vertr:'Alle laufenden Abkommen mit Restlaufzeit: Bündnisse, Nichtangriffspakte, Handel, Tribut, Gesandte und Lieferaufträge. Antippen öffnet das Reich.',
    karte:'Die Lage der Reiche als Karte. Farben zeigen Krieg, Frieden und Bündnis aus deiner Sicht. „Auf der Karte“ öffnet dieselbe Ansicht auf der großen Karte, dort kannst du auch die Sicht eines anderen Reichs wählen.'},
  eco:{fin:'Einnahmen und Ausgaben je Runde, Verlauf, Anleihen und der Steuersatz. Niedrige Steuern heben Ordnung und Wachstum, hohe bringen mehr Gold.',
    over:'Nahrung, Versorgung der Siedlungen und alle Waren mit Lager, Erzeugung und Verbrauch. „Woher?“ zeigt die Quellen, „Beschaffen“ sucht Lieferanten.',
    chain:'Welche Ware aus welchen Rohstoffen entsteht und wo es in der Kette hakt.',
    cit:'Städte und ihre Versorgung. Gut versorgte Siedlungen wachsen und zahlen mehr.',
    prov:'Alle Provinzen mit Erträgen im Vergleich. Antippen springt zur Provinz.',
    trade:'Verkaufserlöse, Handelsrouten, Lieferaufträge und Marktpreise. Neue Handelsabkommen schließt du in der Diplomatie.',
    trans:'Wie gut Waren durchs Reich kommen. Straßen und Häfen senken den Transportverlust.',
    komp:'Handelskompanien für Übersee: Gewinne, Risiken und Ausbau.'},
  hof:{hof:'Ämter bringen dauerhafte Boni. Ernennen kostet einmalig Gold, danach ein Gehalt. Neue Kandidaten bewerben sich alle acht Runden.',
    gov:'Statthalter verwalten ganze Regionen und berichten alle paar Runden. Achte auf ihre Treue.',
    pol:'Die Stände deines Reichs mit ihrer Stimmung. Geschenke und Zugeständnisse halten sie zufrieden.',
    fam:'Dein Herrscherhaus: Erbe, Erziehung, Heirat, Adoption und das Hausgesetz. Der Stammbaum zeigt Verwandte, auch in anderen Häusern.',
    gen:'Alle Feldherren mit Stufe und Eigenschaften. Antippen springt zum Heer.',
    ag:'Ein Geheimauftrag zur Zeit: Ziel wählen, unterwegs einmal entscheiden, am Ende den Weg bestimmen. Die Aussicht steht dabei.',
    kir:'Staatsglaube, Anteile im Reich, Toleranz, heilige Stätten und die Kirche bzw. das geistliche Haupt deines Glaubens.',
    rat:'Deine Berater machen Vorschläge. Offenes zählt die kleine Zahl am Stundenglas. „Annehmen“ führt sie aus, „Später“ legt sie zur Seite. Hier stellst du auch ein, wie oft der Rat spricht.'},
  res:{ov:'Leuchtende Karten kannst du jetzt erforschen: antippen startet die Forschung. Die Wegmarken links zeigen, wie weit du in jedem Bereich bist. Am Scheideweg wählst du eine von zwei Techniken. ✦ heißt Geistesblitz: Bedingung erfüllt, 40 % günstiger. Oben steht das große Ziel, die Wende zur nächsten Epoche.',
    mil:'Militärische Techniken: neue Einheiten, Taktiken und am Ende eine Doktrin. Was Nachbarn schon kennen, wird billiger.',
    eco:'Wirtschaftliche Techniken: Gebäude, Waren und Handel. Am Ende des Zweigs wählst du eine Doktrin.',
    cul:'Kultur und Staat: Ordnung, Verwaltung, Glaube und Ansehen. Am Ende des Zweigs wählst du eine Doktrin.',
    kul:'Wissen, das nur deine Kultur kennt. Es kommt aus der Geschichte deines Volkes und hat eigene Bilder.',
    rep:'Wiederholbare Fortschritte für jeden Zweig. Jede Stufe wirkt dauerhaft und wird etwas teurer.'},
  chron:{log:'Alle Meldungen dieser Partie, neueste oben. Antippen springt zum Ort. Darüber der Verlauf der Macht der großen Reiche.',
    buch:'Das Buch des Reiches: Am Ende jeder Epoche schreibt der Chronist ein Kapitel über dein Reich, mit Karte und Herrschern.',
    gesch:'Die Sammlung aller Geschichten mit Bildern aus gewonnenen Kapiteln.',
    erf:'Erfolge gelten für alle Partien.'},
  set:{ton:'Musik, Sprecher, Berater-Stimmen und Effekte.',gfx:'Wenn das Spiel ruckelt oder das Gerät warm wird, eine Stufe niedriger wählen.',
    ui:'Kulturstil der Oberfläche, Hinweise und wie oft der Rat Vorschläge macht.',off:'Spiel und Bilder für unterwegs auf dem Gerät speichern.'}
};
// Kurzhilfe: Die meisten Fenster erklären sich jetzt über Bilder und Karten. Wo eine Regel nicht sichtbar ist, steht eine kurze Legende offen da; nur die Forschung behält ihr „?“.
const AREA_LEG={reich:{reg:[['Hauptorte','gestaltest du selbst'],['Land','baust du je Region als Ganzes aus, Straßen inbegriffen'],['Vereint','ganze Region: mehr Steuern und Ordnung']],},
  hof:{rat:[['Annehmen','führt den Vorschlag aus'],['Später','legt ihn zur Seite'],['Offenes','zählt die kleine Zahl am Stundenglas']]}};
function helpInject(area,key){try{const d=$('#dialog');if(area!=='res'){const L=(AREA_LEG[area]||{})[key];if(!L||d.querySelector('.qleg'))return;const after=d.querySelector('.subtabs')||d.querySelector('.areatabs')||d.querySelector('h2');if(!after)return;
    const p=document.createElement('p');p.className='qleg';p.innerHTML=L.map(([a,b])=>`<span><b>${esc(a)}</b> ${esc(b)}</span>`).join('');after.after(p);return;}
  const txt=(AREA_HELP[area]||{})[key];if(!txt||d.querySelector('.qhelp'))return;const h2=d.querySelector('h2');if(!h2)return;
  const b=document.createElement('button');b.className='qhelp';b.type='button';b.textContent='?';b.setAttribute('aria-label','Kurzhilfe');h2.appendChild(b);
  const box=document.createElement('p');box.className='note qhelpbox';box.hidden=true;box.textContent=txt;const after=d.querySelector('.subtabs')||d.querySelector('.areatabs')||h2;after.after(box);
  b.onclick=e=>{e.stopPropagation();box.hidden=!box.hidden;};}catch(e){}}
function areaInject(area,key){try{const A=AREAS[area],d=$('#dialog');if(!A||d.querySelector('.areatabs[data-area]'))return;
  const bar=document.createElement('div');bar.className='seg ecotabs areatabs';bar.dataset.area=area;if(A.img){bar.className='fjump setjmp areatabs';bar.innerHTML=A.t.map(([k,n])=>`<button type="button" data-atab="${k}" class="fchip fmin${k===key?' on':''}"><img src="img/ui_${A.img[k]}.webp" alt=""><span><b>${n}</b></span></button>`).join('');}else bar.innerHTML=A.t.map(([k,n])=>`<button data-atab="${k}" class="${k===key?'on':''}">${n}</button>`).join('');
  let h2=d.querySelector('h2');
  if(!h2||area==='chron'&&key!=='log'||area==='set'){const t=document.createElement('h2');t.className='areah';t.textContent=A.n;const x=d.querySelector('.dlgx');(x||d.firstChild).after(t);
    if(h2&&h2!==t){const sub=document.createElement('h3');sub.textContent=h2.textContent;h2.replaceWith(sub);}h2=t;}
  h2.after(bar);
  bar.querySelectorAll('[data-atab]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');NAV_TAB=true;try{A.go(b.dataset.atab);}finally{NAV_TAB=false;}});
  AREA_CUR={area,key};helpInject(area,key);}catch(e){console.warn('Bereich',e);}}
// Einstellungen als ein Fenster mit Reitern
let SET_TAB='ton';
function openSettings(tab){if(typeof tab==='string')SET_TAB=tab;if(!AREAS.set.t.some(x=>x[0]===SET_TAB))SET_TAB='ton';
  if(SET_TAB==='ton')openAudio();else if(SET_TAB==='gfx')openGfx();else if(SET_TAB==='off')openOffline();
  else{const pl=(ico,t,sub,ctl)=>`<div class="plq"><img class="uico" src="img/ui_${ico}.webp" alt=""><div class="plt"><b>${t}</b><small>${sub}</small></div><div class="plc">${ctl}</div></div>`;
    showModal(`<h2>Oberfläche</h2><div class="plqs">
    ${pl('reich','Kulturstil','Farben und Rahmen passend zur Kultur deines Volkes.',`<label class="sw"><span>An</span><input type="checkbox" id="uiTheme"${uiThemeOn()?' checked':''}></label>`)}
    ${pl('hilfe','Hinweise','Kurz erklärt, wenn etwas zum ersten Mal wichtig wird.',`<label class="sw"><span>An</span><input type="checkbox" id="uiHints"${hintsOff()?'':' checked'}></label>`)}
    ${S&&!S.mp?pl('hof','Rat: Vorschläge','Wie oft deine Berater sich melden.',`<div class="seg" id="uiRat">${RAT_MODES.map(([k,n])=>`<button data-ratm="${k}" class="${hofOpt().rat===k?'on':''}">${n}</button>`).join('')}</div>`)+pl('hof','Rat: Stimmen','Ob deine Berater sprechen.',`<div class="seg" id="uiRatV">${[['aus','Aus'],['dring','Nur Dringendes'],['alle','Alles']].map(([k,n])=>`<button data-ratv="${k}" class="${RATV.cfg.on===k?'on':''}">${n}</button>`).join('')}</div>`):''}</div>`,[]);
    document.querySelectorAll('#uiRatV [data-ratv]').forEach(b=>b.onclick=()=>{RATV.set('on',b.dataset.ratv);AUDIO.sfx('click');openSettings('ui');});
    $('#uiTheme').onchange=e=>{try{localStorage.setItem('imperium.uitheme',e.target.checked?'1':'0');}catch(x){}applyUiTheme();};
    $('#uiHints').onchange=e=>{try{localStorage.setItem('imperium.hints',e.target.checked?'on':'off');}catch(x){}};
    document.querySelectorAll('#uiRat [data-ratm]').forEach(b=>b.onclick=()=>{hofOpt().rat=b.dataset.ratm;if(b.dataset.ratm==='aus'&&S.rat)S.rat.L=[];else{try{ratRound(S.player);}catch(e){}}AUDIO.sfx('click');try{renderTodo();}catch(e){}openSettings('ui');});}
  if(!$('#modal').hidden)areaInject('set',SET_TAB);}
// ---------- Zurück: kleine Fenster-Historie ----------
let NAVSTK=[],NAV_CUR=null,NAV_LAST=null,NAV_LT=0,NAV_BACKING=false,NAV_TAB=false,NAV_DEPTH=0,AREA_CUR=null;
const AREA_OF={openAudio:['set','ton'],openGfx:['set','gfx'],openOffline:['set','off'],openPwaOffline:['set','off'],openChronik:['chron','gesch'],openAch:['chron','erf'],openReichBook:['chron','buch']};
const NAV_LAB={openOverview:'Reich',openDipHub:'Diplomatie',openDiplomacy:'Diplomatie',openEconomy:'Wirtschaft',openHof:'Hof',openRat:'Hof',openResearch:'Forschung',openChronicle:'Chronik',openChronik:'Geschichten',openAch:'Erfolge',openReview:'Rückblick',openThreats:'Bedrohungen',openNemesis:'Erzfeind',openRegion:'Region',openMenu:'Menü',openMenuMore:'Mehr',openSettings:'Einstellungen',openAudio:'Einstellungen',openGfx:'Einstellungen',openOffline:'Einstellungen',openHelp:'Hilfe',openLicenses:'Lizenzen',openSaveSlots:'Speichern',openLoad:'Laden',openExport:'Export',openImport:'Import',openReichBook:'Chronik',openMP:'Mehrspieler'};
function navFresh(){NAVSTK=[];NAV_CUR=null;NAV_LAST=null;AREA_CUR=null;}
{const _cm=closeModal;closeModal=function(){if(NAV_CUR){NAV_LAST=NAV_CUR;NAV_LT=performance.now();}NAV_CUR=null;return _cm.apply(this,arguments);};}
function navBackBtn(){const d=$('#dialog');if(!d||d.querySelector('.dlgback')||!NAVSTK.length)return;const top=NAVSTK[NAVSTK.length-1];
  const b=document.createElement('button');b.className='dlgback';b.type='button';b.setAttribute('aria-label','Zurück');b.innerHTML=`‹<span>${esc(NAV_LAB[top.fn]||'Zurück')}</span>`;d.insertBefore(b,d.firstChild);
  d.querySelectorAll('.actions [data-i]').forEach(x=>{if(/^‹?\s*Zurück$/.test(x.textContent.trim()))x.remove();});const ac=d.querySelector('.actions');if(ac&&!ac.children.length)ac.remove();
  b.onclick=()=>{const p=NAVSTK.pop();if(!p)return;AUDIO.sfx('click');NAV_BACKING=true;try{window[p.fn].apply(null,p.a);}finally{NAV_BACKING=false;}};}
Object.keys(NAV_LAB).forEach(name=>{const o=window[name];if(typeof o!=='function')return;
  window[name]=function(...a){if(NAV_DEPTH>0)return o.apply(this,a);
    const open=!$('#modal').hidden,prev=open&&NAV_CUR?NAV_CUR:(NAV_LAST&&performance.now()-NAV_LT<80?NAV_LAST:null);NAV_LAST=null;
    if(!prev&&!NAV_BACKING&&!NAV_TAB)AREA_CUR=null;
    const back=NAV_BACKING,tabSw=NAV_TAB;NAV_DEPTH++;let r;try{r=o.apply(this,a);}finally{NAV_DEPTH--;}
    if($('#modal').hidden)return r;
    if(back||tabSw){}else if(!prev)NAVSTK=[];
    else if(prev.fn!==name&&!(AREA_OF[name]&&AREA_CUR&&AREA_OF[name][0]===AREA_CUR.area)){if(NAVSTK.length&&NAVSTK[NAVSTK.length-1].fn===name)NAVSTK.pop();else{NAVSTK.push(prev);if(NAVSTK.length>8)NAVSTK.shift();}}
    NAV_CUR={fn:name,a};
    if(AREA_OF[name]&&AREA_CUR&&AREA_OF[name][0]===AREA_CUR.area)areaInject(AREA_OF[name][0],AREA_OF[name][1]);
    navBackBtn();return r;};});
// Bereiche aus der Kopfleiste, dem Lagebrett oder dem Rundenknopf beginnen ohne Rückweg
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('#top,#rail,#todo,#ratK,#endMed,#endBtn,#start'))navFresh();}catch(x){}},true);
// Startmenü: Einstellungen, Hilfe, Zahl der Geschichten
try{const b=$('#stSetBtn');if(b)b.onclick=()=>openSettings();const h=$('#stHelpBtn');if(h)h.onclick=()=>openHelp();
  const n=Object.keys(SCEN).length,bo=Object.keys(SCEN).filter(k=>(SCEN[k].req||[]).length).length,el=$('#stStoryN');if(el)el.textContent=`${n-bo} Geschichten und ${bo} Bonus-Geschichten, mit Kapiteln, Zielen und Rang`;}catch(e){}
