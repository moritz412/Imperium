/* ===================== Unterseiten des Hofs (30.12., UI-Konzept Etappe 2) =====================
   Stammbaum, Person, Hausgesetz, Völker und Kirche als Schauplätze. Dieselben Handlungen wie früher im
   alten Hof-Fenster; ✕ führt eine Ebene zurück (105_rueckweg.js liest HOFU). */
const HOFU={key:'',auf:null};
function hofUnter(key,cls,html,auf){HOFU.key=key;HOFU.auf=auf;SZ.zeigen('hfu '+cls,html,()=>refresh());}

// ---------- Stammbaum ----------
const stLeute=D=>[D.ruler,...dynPool(D)];
function stKarte(f,D,M,p,h){const R=D.ruler,tags=[];if(h&&h.id===p.id)tags.push('Erbe');if(p.job)tags.push(p.job.k==='gen'?'Feldherr':p.job.k==='amb'?'Botschafter':'Statthalter');if(p.sp&&p.spOf==null&&p!==R)tags.push('verheiratet');if(p.bet)tags.push('verlobt');if(p.bl&&FACTIONS[p.bl])tags.push('fremdes Blut');
  return`<button class="stp1${p===R?' ruler':''}${h&&h.id===p.id?' erbe':''}" data-u="person:${p.id}"><i>${hzPort(f,p)}</i><span><b>${esc(p.n)}</b><small>${esc(p===R?(p.sex==='f'?'Herrscherin':'Herrscher'):relOf(D,p,M))}, ${Math.floor(p.age)}</small>${tags.length?`<em>${tags.join(', ')}</em>`:''}</span></button>`;}
// Häuser, Geiseln, Anwärter, Heiratsbande: Wortlaut wie im alten Familienblatt
function stHaeuser(f){let out='';try{const d=document.createElement('div');d.innerHTML=famHtml(f);for(const h of d.querySelectorAll('h3')){if(!/Häuser und Höfe|Heiratsallianzen/.test(h.textContent))continue;let t=`<h2>${h.textContent}</h2>`,n=h.nextElementSibling;while(n&&n.tagName==='P'){t+=`<p>${n.innerHTML.replace(' (Hof → Familie)','')}</p>`;n=n.nextElementSibling;}out+=`<section class="hfbox">${t}</section>`;}}catch(e){console.warn('Häuser',e);}return out;}
function stammHtml(){const f=S.player,D=dynOf(f),R=D.ruler,h=dynHeir(f),M=dynAll(D),L=LAWS[lawOf(f)],ppl=stLeute(D),rows={};
  for(const p of ppl){const g=Math.max(-2,Math.min(3,dynGenOf(D,p,M)??0));(rows[g]=rows[g]||[]).push(p);}
  const ahnen=(D.dead||[]).filter(x=>{const g=dynGenOf(D,x,M);return g!=null&&g<=1&&(x.id===R.pa||ppl.some(p=>p.pa===x.id));});
  let s=Object.keys(rows).map(Number).sort((a,b)=>a-b).map(g=>`<div class="stzeile"><span>${GEN_LAB[g]||''}</span><div>${rows[g].sort((a,b)=>(b===R)-(a===R)||b.age-a.age).map(p=>stKarte(f,D,M,p,h)).join('')}</div></div>`).join('');
  if(D.pret)s+=`<section class="hfbox"><p class="warnt">Gegenkönig ${esc(D.pret.n)} hält ${D.pret.ps.filter(pi=>S.prov[pi].owner!==f).map(pi=>esc(PROV_DEF[pi].name)).join(', ')||'keinen Ort mehr'}. Erobere sie zurück, um den Thronstreit zu beenden.</p></section>`;
  const fr=[];if(ahnen.length)fr.push(`<p><b>Ahnen:</b> ${ahnen.map(a=>esc(a.n)).join(', ')}</p>`);if(D.past&&D.past.length)fr.push(`<p><b>Frühere Herrscher:</b> ${D.past.slice(-6).map(a=>`${esc(a.n)} (${a.r} Runden)`).join(', ')}</p>`);if((D.out||[]).length)fr.push(`<p><b>In fremden Häusern:</b> ${D.out.slice(-5).map(o=>`${esc(o.n)} bei ${esc(o.to)}${FACTIONS[o.g]?' ('+esc(FACTIONS[o.g].name)+')':''}`).join(', ')}</p>`);
  if(fr.length)s+=`<section class="hfbox">${fr.join('')}</section>`;
  return`${hofGrund(familienBild())}${hofKopfzeile(`Stammbaum: ${esc(hausN(D.house))}`,`Hausgesetz: ${esc(L.n)}. ${esc(L.d.replace(/\.?$/,'.'))}${D.regent&&D.rg?` Regentschaft: ${esc(D.rg.k==='kanzler'?'der Kanzler':D.rg.n)}.`:''}`)}<div class="hfroll">${s}${stHaeuser(f)}</div>`;}
function szStamm(){closeModal();hofUnter('stamm','stsm',stammHtml(),szStamm);}

// ---------- Eine Person ----------
const PSZ={id:null};
function personHtml(){const f=S.player,D=dynOf(f),M=dynAll(D),R=D.ruler,p=PSZ.id===R.id?R:dynPool(D).find(x=>x.id===PSZ.id),h=dynHeir(f),law=lawOf(f);
  const par=p.pa!=null?M.get(p.pa):null,kids=dynPool(D).filter(x=>x.pa===p.id),job=dynJobTxt(f,p),erbe=h&&h.id===p.id;
  const row=(a,b)=>b?`<div class="psr"><span>${a}</span><p>${b}</p></div>`:'';
  const fakten=row('Eigenschaften',(p.tr||[]).length?p.tr.map(t=>RUL_TRAITS[t]?`<b class="${RUL_TRAITS[t].neg?'neg':''}">${esc(RUL_TRAITS[t].n)}</b> ${esc(RUL_TRAITS[t].d)}`:'').join('<br>'):p.age<16?'Noch ein Kind':'Keine besonderen')
    +row('Eltern',par?`${esc(bnN(par))}${par.dead?' †':''}`:p.spOf!=null?`Witwe von ${esc(bnN(M.get(p.spOf)||{n:'?'}))}`:'')
    +row('Ehe',p.sp?`${esc(p.sp.n)}${p.sp.age!=null?', '+Math.floor(p.sp.age):''}, ${p.sp.from&&FACTIONS[p.sp.from]?'aus '+esc(FACTIONS[p.sp.from].name)+(p.sp.rk?' ('+esc(p.sp.rk)+')':''):'eigener Adel'}`:(p.age>=16?'Unverheiratet':''))
    +row('Verlobt',p.bet?`${esc(p.bet.n)} aus ${esc(FACTIONS[p.bet.g]?FACTIONS[p.bet.g].name:'?')}, Hochzeit mit 16`:'')
    +row('Kinder',kids.length?kids.map(k=>`${esc(k.n)} (${Math.floor(k.age)})`).join(', '):'')
    +row('Blut',p.bl&&FACTIONS[p.bl]?`Möglicher Anspruch auf ${esc(FACTIONS[p.bl].name)}`:'')+row('Amt',job?esc(job):'')+row('Haltung',p.loyal?'Treu ergeben':p.groll?'<b class="neg">Verbittert, fühlt sich übergangen</b>':'')
    +(p===R?row('Regiert',`Seit ${Math.max(0,S.turn-D.since)} Runden. Sterberisiko je Runde ${Math.round(deathRisk(R)*100)<1?'unter 1':Math.round(deathRisk(R)*100)} %`):'');
  const L=[];
  if(p.pa===R.id&&!erbe&&!istRep(f)){const ok=law==='prim'||(law!=='sen'&&law!=='wahl'&&p.sex==='m');L.push(ok?['erbe','Zum Erben bestimmen','']:['','',law==='sen'||law==='wahl'?'Unter diesem Hausgesetz bestimmt nicht der Herrscher den Erben.':'Unter diesem Hausgesetz erben Töchter nicht.']);}
  if(p!==R&&p.age>=16&&p.spOf==null){if(p.sex==='m')L.push(['gen','Ein Heer führen lassen','']);L.push(['gov','Als Statthalter einsetzen','']);if(!p.sp&&!p.bet)L.push(['wed','Verheiraten','']);}
  if(p.age>=6&&p.age<16&&!p.sp&&!p.bet&&p.spOf==null)L.push(['bet',`Verloben · ${zahl(betCost())} Gold`,'']);
  if(p.bet)L.push(['unbet','Verlobung lösen','Beziehung −20']);
  if(p===R)L.push(['fam','Ehe, Erziehung und Erbe','Auf der Seite Familie']);else if(p.age<6)L.push(['','','Ab 6 Jahren kann das Kind verlobt werden, ab 16 ein Amt übernehmen.']);
  // Gunst und Botschaft (früher unten im alten Personenblatt)
  const gunst=p!==R&&p.age>=16&&p.spOf==null;
  if(gunst){const gc=giftCost(),cd=(p.giftT||-99)+10-S.turn;L.push(cd>0?['','',`Ehrengeschenk wieder in ${cd} Runden.`]:S.fac[f].gold<gc?['','',`Ein Ehrengeschenk kostet ${zahl(gc)} Gold.`]:['gunst',`Ehrengeschenk · ${zahl(gc)} Gold`,peAn()?'':'Treue +15']);
    if(!p.job)L.push(['amb','Als Botschafter entsenden','']);else if(p.job.k==='amb')L.push(['ambx','Botschafter zurückrufen','']);}
  let haupt=true;const akt=L.map(([k,n,s])=>{if(!k)return`<small>${s}</small>`;const c=haupt&&k!=='unbet'&&k!=='fam'?'hkt':'hfl';if(c==='hkt')haupt=false;return`<button class="${c}${k==='unbet'?' hart':''}" data-u="${k}:${p.id}">${n}</button>${s?`<small>${s}</small>`:''}`;}).join('');
  const treue=gunst?`${peAn()?'':`${Math.round(loyOf(p))}, `}${esc(loyTxt(Math.round(loyOf(p))))}${p.kenner&&FACTIONS[p.kenner]?`. Kennt den Hof von ${esc(FACTIONS[p.kenner].name)}`:''}`:'';
  return`${hofGrund(familienBild())}${hofKopfzeile(esc(p.n),`${esc(p===R?(p.sex==='f'?'Herrscherin':'Herrscher'):relOf(D,p,M))}, ${Math.floor(p.age)} Jahre, ${esc(hausN(D.house))}${erbe?ratWahl(f)?'. <b>Hat gute Aussichten auf die Nachfolge.</b>':'. <b>Erbt den Thron.</b>':''}`)}
   <i class="psb">${hzPort(f,p)}</i><section class="hfbox psf">${fakten}${row('Treue',treue)}</section><div class="gva">${akt}</div>`;}
function szPerson(id){const D=dynOf(S.player);if(id!==D.ruler.id&&!dynPool(D).some(x=>x.id===id)){szHof2('fam');return;}PSZ.id=id;closeModal();hofUnter('person:'+id,'pssz',personHtml(),()=>szPerson(id));}
// Aufträge an eine Person: dieselben Auswahlen wie früher, als Tafel über der Seite
function psWahl(f,p,k){const neu=()=>{renderTop();szPerson(p.id);},wahl=(t,rows,tu)=>rows.length?hzWahl(t,rows.map(r=>({n:r.n,s:r.s,b:r.b,zu:r.zu,fn:()=>{tu(r);AUDIO.sfx('build');neu();}}))):toast('Keine Auswahl möglich.'),ic=x=>`<i class="vic">${SIEG(x)}</i>`,wap=g=>g?`<span class="crest" style="${cst(g)}"></span>`:ic('ring');
  if(k==='gen')wahl(`${p.n} als Feldherr`,dynGenArmies(f).sort((a,b)=>b.units.length-a.units.length).map(a=>({a,n:a.name,s:`${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} in ${PROV_DEF[a.p].name}, bisher ${genOf(a).n} (Stufe ${genOf(a).lvl||1})`,b:ic('krieg')})),r=>dynMakeGen(f,p,r.a.id));
  else if(k==='gov')wahl(`${p.n} als Statthalter`,dynRegs(f).map(r=>{const G=govOf(f,r),n=regOwn(f,r).length;return{r,n:REG[r].name,s:`${govOrte(n)}, ${G?'bisher '+G.n:'noch ohne Statthalter'}`,b:ic('brief')};}),x=>dynMakeGov(f,p,x.r));
  else if(k==='wed'){const own=kidWedOk(f,p,null);wahl(`${p.n} verheiraten`,[{g:null,n:'Eigener Adel',s:'Kostenlos, 4 Runden mehr Ordnung',b:wap(null),zu:!own.ok}].concat(marryTargets(f).map(g=>{const c=kidWedOk(f,p,g);return{g,n:FACTIONS[g].name,s:c.ok?`${marryCost()} Gold, Beziehung +${WED_REL}, die Häuser sind verschwägert`:c.why,b:wap(g),zu:!c.ok};})),r=>kidWed(f,p,r.g));}
  else if(k==='amb')wahl(`${p.n} als Botschafter`,rivals(f).filter(g=>g!=='horde'&&knows(g)&&inContact(f,g)&&!atWar(f,g)).map(g=>{const c=ambOk(f,p,g);return{g,n:FACTIONS[g].name,s:c.ok?`Beziehung +1 je Runde bis +${p.kenner===g?30:20}${p.kenner===g?' (kennt diesen Hof: doppelt)':''}, genaue Kenntnis des fremden Hauses`:c.why,b:wap(g),zu:!c.ok};}),r=>{p.job={k:'amb',g:r.g};loyAdd(p,5);addLog(`${p.n} geht als Botschafter an den Hof von ${FACTIONS[r.g].name}.`,true,'good');});
  else if(k==='bet')wahl(`${p.n} verloben`,marryTargets(f).map(g=>{const c=dynBetOk(f,p,g);return{g,n:FACTIONS[g].name,s:c.ok?`${hausN(dynOf(g).house)}, ${betCost()} Gold, Beziehung +10, bei der Hochzeit +15`:c.why,b:wap(g),zu:!c.ok};}),r=>dynBetroth(f,p,r.g));}
function psKlick(k,id){const f=S.player,D=dynOf(f),p=id===D.ruler.id?D.ruler:dynPool(D).find(x=>x.id===id);if(!p)return;
  if(k==='person'){szPerson(id);return;}if(k==='fam'){HZ.fam=D.ruler.id;szHof2('fam');return;}
  if(k==='erbe'){D.heir=id;const h=dynHeir(f);toast(h?`${h.n} ist nun Erbe`:'Erbe bestimmt');szPerson(id);}
  else if(k==='unbet'){hzWahl(`Verlobung von ${p.n} lösen?`,[{n:'Verlobung lösen',s:'Beziehung −20',b:`<i class="vic">${SIEG('ring')}</i>`,fn:()=>{dynUnbet(f,p);renderTop();szPerson(id);}}]);}
  else if(k==='gunst'){const c=giftCost();if(S.fac[f].gold>=c){S.fac[f].gold-=c;p.giftT=S.turn;loyAdd(p,15);AUDIO.sfx('recruit');renderTop();}szPerson(id);}
  else if(k==='ambx'){delete p.job;szPerson(id);}
  else psWahl(f,p,k);}

// ---------- Hausgesetz ----------
function gesetzHtml(){const f=S.player,F=S.fac[f],cu=lawCust(f),jetzt=lawOf(f),why=lawWhy(f);
  const karte=(k,an)=>{const L=LAWS[k],c=an?null:lawCost(f,k);return`<div class="hfbox lwkt${an?' an':''}"><h2>${esc(L.n)}</h2><em>${an?'Gilt jetzt':k===cu?'Brauch des Reiches':'Gegen den Brauch'}</em><p>${esc(L.d)}</p>${an?'':`<p class="hkm">Adel ${fmtNum(c.adel)}${c.order?`, Ordnung ${fmtNum(c.order)} für ${c.ot} Runden`:''}</p><button class="hkt" data-u="law:${k}"${why||F.gold<c.gold?' disabled':''}>Einführen · ${zahl(c.gold)} Gold</button>${!why&&F.gold<c.gold?`<p class="hkm warnt">Dir fehlen ${zahl(Math.ceil(c.gold-F.gold))} Gold.</p>`:''}`}</div>`;};
  return`${hofGrund(heroImg('ev_hausgesetz',S.turn,true))}${hofKopfzeile(istRep(f)?'Wer führt nach dir die Republik?':'Wer soll nach dir herrschen?',why?esc(why):`Ein neues Gesetz gilt ab der nächsten Thronfolge. Danach ist ${LAW_CD} Runden keine Änderung möglich.`)}<div class="lwr">${karte(jetzt,true)}${lawOpts(f).map(k=>karte(k,false)).join('')}</div>`;}
function szGesetz(){closeModal();hofUnter('gesetz','lwsz',gesetzHtml(),szGesetz);}

// ---------- Völker im Reich ----------
function voelkerHtml(){const f=S.player;let h='';try{h=rkHtml(f)+(vmOn()?vmHtml(f).replace(rkHtml(f),''):'');h=h.replace(/(\d+) · (\d+) %/g,(x,n,p)=>`${govOrte(+n)}, ${p} %`);}catch(e){console.warn('Völker',e);}
  return`${hofGrund(heroImg('ev_ring',0,true)||hofSaalBild())}${hofKopfzeile('Wer lebt in deinem Reich?',vmOn()?`Ab ${VM_MIN} Orten schickt ein fremdes Volk Gesandte. Zufriedene stellen Krieger, verärgerte sagen sich los.`:'Die Völker deines Reichs nach Orten.')}<div class="hfroll vmroll">${h}</div>`;}
function szVoelker(c){closeModal();const top=SZ.auf&&SZ.el.classList.contains('vksz')?SZ.el.querySelector('.hfroll').scrollTop:0;if(vmOn()&&!PKST.pk_p2)pkLoad('pk_p2').then(()=>{if(SZ.auf&&SZ.el.classList.contains('vksz'))szVoelker();}).catch(()=>{});
  hofUnter('voelker','vksz',voelkerHtml(),()=>szVoelker());const r=SZ.el.querySelector('.hfroll');r.scrollTop=top;if(c){const x=SZ.el.querySelector('#vm_'+c);if(x)r.scrollTop+=x.getBoundingClientRect().top-r.getBoundingClientRect().top;}}
{const _o=vmOpen;vmOpen=function(c){if(!hofNeu())return _o.apply(this,arguments);szVoelker(c);};}

// ---------- Kirche, Orden, heilige Stätten: je Sache eine gemalte Karte ----------
const KI_BILD=[[/Kreuz|Kirche|Papst|Bann/,'ev_predigt'],[/Orden/,'ev_heerfolge'],[/Stätte/,'ev_glaubenswelle'],[/Krieg|Dschihad/,'ev_aufruf'],[/Lehen|Satrapien/,'ev_ernte'],[/Bekehrung/,'ev_predigt']];
function kircheHtml(){const f=S.player,d=document.createElement('div');
  try{const conv=provsOf(f).filter(pi=>convInfo(pi)).sort((a,b)=>(S.prov[b].rp||0)-(S.prov[a].rp||0));
    d.innerHTML=kirHtml(f)+headHtml(f)+hwHtml(f)+holyListHtml(f)+(conv.length?`<h3>Bekehrung</h3><ul class="log">${conv.slice(0,8).map(pi=>{const c=convInfo(pi),P=S.prov[pi];return`<li>${esc(PROV_DEF[pi].name)}: ${esc(relName(P.rel))}, ${Math.round(P.rp||0)} %, noch etwa ${c.left} Runden${P.b.temple?'':', kein Tempel'}</li>`;}).join('')}${conv.length>8?`<li>und ${conv.length-8} weitere</li>`:''}</ul>`:'');}catch(e){console.warn('Kirche',e);}
  const K=[];let k=null;for(const n of[...d.childNodes]){if(n.nodeType===1&&n.tagName==='H3'){k={t:n.textContent.replace(/^\W+/u,''),el:[]};K.push(k);}else if(k)k.el.push(n);else if(n.nodeType===1&&n.textContent.trim()){k={t:'Glaube im Reich',el:[n]};K.push(k);}}
  const karte=(x,i)=>{const box=document.createElement('div');x.el.forEach(n=>box.appendChild(n));for(const m of box.querySelectorAll('.vimg,.sysimg,img.sys'))m.remove();
    const lang=[...box.querySelectorAll(':scope>p.note')].filter(p=>p.textContent.length>110);if(lang.length){const det=document.createElement('details');det.innerHTML='<summary>Wie das geht</summary>';lang.forEach(p=>det.appendChild(p));box.appendChild(det);}
    const b=KI_BILD.find(q=>q[0].test(x.t)),u=heroImg(b?b[1]:'ev_glaubenswelle',x.t,true);return`<section class="hfbox kik"><header style="background-image:url('${u}')"><h2>${esc(x.t)}</h2></header><div>${box.innerHTML}</div></section>`;};
  return`${hofGrund(heroImg('ev_glaubensbund',0,true)||hofSaalBild())}${hofKopfzeile('Glaube und heilige Orte',facRel(f)?esc(relName(facRel(f))):'')}<div class="hfroll kiroll">${K.map(karte).join('')||'<section class="hfbox"><p>Für deinen Glauben gibt es hier gerade nichts zu tun.</p></section>'}</div>`;}
function szKirche(){const top=SZ.auf&&SZ.el.classList.contains('kisz')?SZ.el.querySelector('.hfroll').scrollTop:0;closeModal();hofUnter('kirche','kisz',kircheHtml(),szKirche);SZ.el.querySelector('.hfroll').scrollTop=top;}

// ---------- Tipps auf den Unterseiten ----------
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('hfu'))return;const f=S.player,b=e.target.closest('[data-u],[data-gv],[data-kir],[data-vm],[data-goprov2],[data-hrreg]');if(!b||b.disabled)return;e.stopPropagation();const D=b.dataset;AUDIO.sfx('click');
  if(D.gv){gvKlick(D);return;}if(D.hrreg){szGov(D.hrreg);return;}
  if(D.kir){kirAct(D.kir,D.x);renderTop();szKirche();return;}
  if(D.vm){const[k,c,p]=D.vm.split(':');if(k==='g'){if(vmGrant(c))AUDIO.sfx('coin');}else if(k==='n')vmDeny(c);else if(k==='p')vmSetPol(c,p);renderTop();refresh();szVoelker(k==='o'?c:undefined);return;}
  if(D.goprov2!=null){const pi=+D.goprov2;SZ.weg();UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);refresh();return;}
  const[k,x]=D.u.split(':');
  if(k==='law'){lawSet(f,x);renderTop();szGesetz();return;}
  psKlick(k,+x);});
// alte Sprünge (Ereignisse, Verweise) landen auf den neuen Seiten
{const _s=dynSheet;dynSheet=function(f,id){if(f!==S.player||!hofNeu())return _s.apply(this,arguments);szPerson(id);};}
{const _l=lawOpen;lawOpen=function(){if(!hofNeu())return _l.apply(this,arguments);szGesetz();};}
