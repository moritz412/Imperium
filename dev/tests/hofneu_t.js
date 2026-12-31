// UI-Etappe 2, per echtem Tippen (1194×834): jede Handlung des alten Hof- und Rat-Fensters ist am neuen Ort erreichbar; ✕ eine Ebene zurück; Kontrast; Bilder je Kultur.
// node -r ./cloud.js hofneu_t.js [html] [port]   Bilder: /tmp/bild_hof_*.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772';
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/^(Hof|Rat|Kirche|Völker|Lage)\b/.test(m.text()))errs.push(m.text().slice(0,300));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(2000);
await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c||i===undefined?'':'  '+JSON.stringify(i)));};
const foto=async n=>{await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_hof_${n}.png`});};
// Tipp wie mit dem Finger: nur, wenn das Ziel wirklich oben liegt. sel = CSS oder Anfang der Beschriftung
const tipp=async(sel,warte=900)=>{const r=await p.evaluate(sel=>{const css=/^[.#\[]/.test(sel),L=[...document.querySelectorAll(css?sel:'button,[role=button]')].filter(e=>css||e.innerText.replace(/\s+/g,' ').trim().startsWith(sel));let grund=L.length?'verdeckt':'fehlt';
   for(const e of L){if(e.disabled){grund='gesperrt';continue;}let r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;e.scrollIntoView({block:'nearest'});r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+Math.min(r.height/2,30),t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return{x,y,h:r.height,w:r.width};}return{grund};},sel);
  if(r.grund){console.log('  TIPP',sel,r.grund);return false;}if(r.h<43.5||r.w<43.5)console.log('  KLEIN',sel,Math.round(r.w),Math.round(r.h));await p.touchscreen.tap(r.x,r.y);await p.waitForTimeout(warte);return true;};
const js=(f,a)=>p.evaluate(f,a);
const wo=()=>js(()=>{const sz=document.getElementById('szene'),m=document.getElementById('modal');if(!sz.hidden)return sz.className+(sz.querySelector('.hzv')?' wahl':'');if(!m.hidden)return'fenster:'+((document.querySelector('#dialog h2')||{}).textContent||'');return'karte';});
const ist=async(n,re)=>{const w=await wo();ok(n,re.test(w),w);};
const X=()=>tipp('#szene:not([hidden]) > .szx, #modal:not([hidden]) .dlgx');
const wahl=(i=0)=>tipp(`#szene .hzv [data-i="${i}"]:not([disabled])`,1500);
const zurKarte=async()=>{await js(()=>{try{SZ.weg();}catch(e){}closeModal();UI.mode='idle';UI.sel=null;UI.army=null;LTAB=null;RW=[];try{navFresh();}catch(e){}refresh();});await p.waitForTimeout(600);};
const hof=async t=>{await zurKarte();await tipp('[data-lt="hof"]',1800);if(t)await tipp(`#szene [data-hzt="${t}"]`,1500);else if(await js(()=>SZ.el.classList.contains('lesz')))await tipp('#szene [data-lea]',1500);};   // vorn die Leute, dahinter die Ämter

// ---------- Partie ----------
const partie=(f,e)=>js(([f,e])=>{try{SZ.weg();}catch(x){}closeModal();newGame(f);const me=S.player;S.fac[me].alive=true;S.fac[me].born=true;S.epoch=e;S.fac[me].epoch=e;
  const rx={heian:/Japan|Hons|Kans|Kant|Kyu/i,osmanen:/Anatol|Kleinasi|Bithyn|Phryg/i,briten:/Brit|England/i}[f];if(rx&&!provsOf(me).length){let n=0;PROV_DEF.forEach((q,i)=>{if(n<5&&isAct(i)&&(rx.test(q.name)||rx.test((REG[q.reg]||{}).name||''))){S.prov[i].owner=me;n++;}});}
  loadGame(S);closeModal();window.save=()=>true;window.cloudSave=()=>{};window.showEvent=(E,c,n)=>n&&n();for(const x of PLAYABLE)if(x!==me&&S.fac[x]&&S.fac[x].alive&&provsOf(x).length)S.fac[me].met=Object.assign(S.fac[me].met||{},{[x]:1});
  let n=0;const c=capitalOf(me);if(c!=null&&ADJ[c])for(const i of ADJ[c])if(n<3&&S.prov[i].owner==='frei'&&!isSeaLink(c,i)){S.prov[i].owner=me;n++;}try{refreshOwnership();}catch(x){}S.fac[me].gold=20000;S.turn=40;refresh();},[f,e]).then(async()=>{await p.waitForTimeout(3000);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});});
await partie('rom',0);await p.waitForTimeout(5000);

// ---------- 1. Vier Seiten ----------
await zurKarte();await tipp('[data-lt="hof"]',1800);await ist('Hof zeigt zuerst die Leute',/lesz/);await foto('rom_leute');ok('Höchstens sechs Leute, jeder mit Gesicht und Namen',await js(()=>{const L=[...document.querySelectorAll('#szene .lep:not(.fort)')];return L.length>0&&L.length<=6&&L.every(b=>b.querySelector('img')&&b.querySelector('b').textContent);}));await zurKarte();console.log('  oben am Hof-Knopf:',await js(()=>{const r=document.querySelector('[data-lt="hof"]').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+Math.min(r.height/2,30));return e?e.id+' '+e.className+' '+(e.closest('[id]')||{}).id:'';}));await hof();await ist('Hof öffnet den Saal (Ämter)',/\bhsz\b/);
ok('Vier Seiten: Leute, Familie, Stände, Glaube',await js(()=>[...document.querySelectorAll('#szene [data-hzt]')].map(b=>b.textContent).join()==='Leute,Familie,Stände,Glaube'));
ok('Drei Bewerber, die Frage nennt die Aufgabe',await js(()=>document.querySelectorAll('#szene .hk').length===3&&/\?$/.test(document.querySelector('#szene .hfq h2').textContent)));
ok('Drei verschiedene Gesichter',await js(()=>new Set([...document.querySelectorAll('#szene .hk img')].map(i=>i.src)).size===3));await foto('rom_amt');
const amt=()=>js(()=>({n:Object.keys(hofOf(S.player)).length,g:S.fac[S.player].gold}));
let A=await amt();await tipp('#szene [data-hap]',1500);let B=await amt();ok('Amt: ernennen',B.n===A.n+1&&B.g<A.g,[A,B]);await foto('rom_amt_besetzt');
await js(()=>{const t=document.getElementById('toast');t.textContent='';t.classList.add('out');});await tipp('#szene [data-hfire]',1500);if(await js(()=>!!document.querySelector('#szene .hzv')))await wahl(0);if(await js(()=>!document.getElementById('modal').hidden))await tipp('#dialog .actions .primary, #dialog .actions button',1500);ok('Amt: entlassen',(await amt()).n===A.n);
await hof();await tipp('#szene [data-hof="haltung"]');await ist('Hofhaltung: Auswahl',/wahl/);await foto('rom_wahl_haltung');await wahl(1);
ok('Hofhaltung ändern',await js(()=>hofhStufe(S.player)!==undefined));await hof();await tipp('#szene [data-hof="haltung"]');ok('Reichsfest steht zur Wahl',await js(()=>/Reichsfest/.test(document.querySelector('#szene .hzv').textContent)));await tipp('#szene .hzv [data-nein]');await ist('Lieber nicht → Saal',/\bhsz$/);
await X();await ist('✕ aus den Ämtern → Leute',/lesz/);await X();await ist('✕ aus dem Hof → Karte',/^karte$/);

// ---------- 2. Familie, Stammbaum, Person, Gesetz ----------
await js(()=>{const me=S.player,D=dynOf(me);const k=orName(newPerson('m',20),me);adultTraits(k);k.pa=D.ruler.id;const j=orName(newPerson('m',9),me);j.pa=D.ruler.id;D.kids=[k,j];D.heir=j.id;window.__k=k.id;window.__j=j.id;});
await hof('fam');await ist('Familie',/hz-fam/);await foto('rom_fam');
await tipp('#szene [data-hz="edu:krieg"], #szene [data-hz^="edu:"]:not(.an)');ok('Erziehung wählen',await js(()=>dynOf(S.player).edu!=='verw'));
await tipp('#szene [data-hz="stamm"]',1500);await ist('Familie → Stammbaum',/stsm/);await foto('rom_stamm');
await tipp(`#szene [data-u="person:${await js(()=>__k)}"]`,1500);await ist('Stammbaum → Person',/pssz/);await foto('rom_person');
const k=await js(()=>__k),j=await js(()=>__j);
await tipp(`#szene [data-u="erbe:${k}"]`,1500);ok('Person: zum Erben bestimmen',await js(()=>dynOf(S.player).heir===__k));
await js(()=>{const me=S.player,c=capitalOf(me);if(!dynGenArmies(me).length)S.armies.push({id:9999,f:me,p:c,units:[{t:'inf',hp:100}],mp:2,name:'Testheer'});});
await tipp(`#szene [data-u="gen:${k}"]`);await ist('Person: Heer führen, Auswahl',/wahl/);await wahl(0);ok('Kind führt ein Heer',await js(()=>S.armies.some(a=>a.gen&&a.gen.fam===__k)));
await tipp(`#szene [data-u="gov:${k}"]`);await wahl(0);ok('Kind wird Statthalter',await js(()=>Object.values(govsOf(S.player)).some(G=>G&&G.fam===__k)));
await tipp(`#szene [data-u="wed:${k}"]`);await ist('Person: verheiraten, Auswahl',/wahl/);await wahl(0);ok('Kind heiratet',await js(()=>!!dynPool(dynOf(S.player)).find(x=>x.id===__k).sp));
// Gunst und Botschaft (altes Personenblatt)
const l1=await js(()=>loyOf(dynPool(dynOf(S.player)).find(x=>x.id===__k)));await tipp(`#szene [data-u="gunst:${k}"]`);ok('Person: Ehrengeschenk',await js(()=>loyOf(dynPool(dynOf(S.player)).find(x=>x.id===__k)))>l1);
await js(()=>{const q=dynPool(dynOf(S.player)).find(x=>x.id===__k);delete q.job;szPerson(__k);});await p.waitForTimeout(900);
await tipp(`#szene [data-u="amb:${k}"]`);await ist('Person: Botschafter, Auswahl',/wahl/);if(await wahl(0)){ok('Person: Botschafter entsenden',await js(()=>(dynPool(dynOf(S.player)).find(x=>x.id===__k).job||{}).k==='amb'));await tipp(`#szene [data-u="ambx:${k}"]`);ok('Person: Botschafter zurückrufen',await js(()=>!dynPool(dynOf(S.player)).find(x=>x.id===__k).job));}else{console.log('  Botschafter: kein Reich in Reichweite, nicht durchgespielt');await tipp('#szene .hzv [data-nein]');}
await X();await ist('✕ → Stammbaum',/stsm/);await tipp(`#szene [data-u="person:${j}"]`,1500);
await tipp(`#szene [data-u="bet:${j}"]`);const bet=await js(()=>!!document.querySelector('#szene .hzv [data-i]:not([disabled])'));if(bet){await wahl(0);ok('Kind verloben',await js(()=>!!dynPool(dynOf(S.player)).find(x=>x.id===__j).bet));await tipp(`#szene [data-u="unbet:${j}"]`);await wahl(0);ok('Verlobung lösen',await js(()=>!dynPool(dynOf(S.player)).find(x=>x.id===__j).bet));}else{ok('Verloben: Auswahl offen (kein Haus willig, nicht durchgespielt)',/wahl/.test(await wo()),await wo());await tipp('#szene .hzv [data-nein]');}
await X();await X();await ist('✕ ✕ → Familie',/hz-fam/);
await tipp('#szene [data-hz="gesetz"]',1500);await ist('Familie → Hausgesetz',/lwsz/);await foto('rom_gesetz');
const l0=await js(()=>lawOf(S.player));await tipp('#szene [data-u^="law:"]',1500);ok('Hausgesetz ändern',await js(()=>lawOf(S.player))!==l0);await X();await ist('✕ → Familie (Gesetz)',/hz-fam/);
await js(()=>{dynOf(S.player).ruler.sp=null;dynOf(S.player).ruler.age=30;});await hof('fam');await tipp('#szene [data-hz="ehe"]');await ist('Ehe stiften: Auswahl',/wahl/);await foto('rom_wahl_ehe');await wahl(0);ok('Herrscher heiratet',await js(()=>!!dynOf(S.player).ruler.sp));
await js(()=>{const D=dynOf(S.player);D.kids=[];D.ruler.sp=Object.assign(D.ruler.sp,{age:50});D.ruler.age=55;});await hof('fam');if(await tipp('#szene [data-hz="adopt"]')){await wahl(0);ok('Erben adoptieren',await js(()=>dynOf(S.player).kids.length>0));}else ok('Erben adoptieren',false,await wo());

await js(()=>{const D=dynOf(S.player);D.kids=[];D.ruler.sp=null;D.ruler.age=55;});await hof('fam');ok('Unverheiratet ohne Erben: Ehe und Adoption',await js(()=>!!document.querySelector('#szene [data-hz="ehe"]')&&(!adoptCands(S.player).length||!!document.querySelector('#szene [data-hz="adopt"]'))));

// ---------- 3. Stände und Völker ----------
await hof('pol');await ist('Stände',/hz-pol/);await foto('rom_staende');
let P0=await js(()=>JSON.stringify(polOf(S.player)));await tipp('#szene [data-hz^="gift:"]');ok('Stand beschenken',await js(()=>JSON.stringify(polOf(S.player)))!==P0);
P0=await js(()=>JSON.stringify(polOf(S.player)));await tipp('#szene [data-hz^="conc:"]');ok('Zugeständnis',await js(()=>JSON.stringify(polOf(S.player)))!==P0);
await tipp('#szene [data-hz="voelker"]',1500);await ist('Stände → Völker im Reich',/vksz/);await foto('rom_voelker');await X();await ist('✕ → Stände',/hz-pol/);

// ---------- 4. Glaube ----------
await hof('kir');await ist('Glaube',/hz-kir/);await foto('rom_glaube');
await tipp('#szene [data-hz="tol:2"]');ok('Umgang mit Andersgläubigen ändern',await js(()=>tolOf(S.player)===2));
await tipp('#szene [data-hz="relmap"]',1500);ok('Glaubenskarte',await js(()=>MAPMODE==='rel'&&document.getElementById('szene').hidden));await js(()=>setMapMode('pol'));

// ---------- 5. Statthalter über Reich → Region ----------
await js(()=>{const me=S.player;for(const r in govsOf(me))delete S.fac[me].gov[r];S.fac[me].gold=20000;});await zurKarte();await tipp('[data-lt="reich"]',2500);
ok('Reich: „Statthalter“ in der Leiste',await tipp('#szene [data-ro2="gouv"]',1500));await ist('→ Liste der Regionen',/gvlist/);await foto('rom_statthalter_liste');
await tipp('#szene [data-gv="regeln"]');await ist('Regeln für Statthalter',/wahl/);const ab=await js(()=>hofOpt().abfall);await wahl(0);ok('Abfall ein/aus',await js(()=>hofOpt().abfall)!==ab);await wahl(1);ok('Berichtsabstand wählen',await js(()=>hofOpt().rep===3||hofOpt().rep===5));await tipp('#szene .hzv [data-nein]');
await tipp('#szene [data-gv^="reg:"]',1500);await ist('Liste → Region',/gvsz(?!.*gvlist)/);await foto('rom_statthalter_neu');
await tipp('#szene [data-gv^="neu:"]',1500);const G=()=>js(()=>{const G=govOf(S.player,GVZ.reg);return G&&{d:G.dir,b:G.bud,l:G.loy,s:G.s,g:G.giftT,h:G.honT};});ok('Statthalter ernennen',!!await G());await foto('rom_statthalter_amt');
await tipp('#szene [data-gv^="dir:"]:not(.an)');ok('Auftrag ändern',(await G()).d!=='grow');await tipp('#szene [data-gv^="pot:"]:not(.an)');ok('Anteil der Kasse ändern',!!(await G()).b);
await tipp('#szene [data-gv="act:gift"]');ok('Statthalter beschenken',(await G()).g===40);await tipp('#szene [data-gv="act:honor"]');ok('Statthalter ehren',(await G()).h===40);
const s0=(await G()).s;if(s0<3){await tipp('#szene [data-gv="act:promo"]');ok('Statthalter befördern',(await G()).s===s0+1);}
await tipp('#szene [data-gv="ab"]');await wahl(0);ok('Statthalter abberufen',!await G());
await X();await ist('✕ → Liste',/gvlist/);
// direkt aus der Region
await zurKarte();await js(()=>{const me=S.player,r=PROV_DEF[provsOf(me)[0]].reg;szReich(r);});await p.waitForTimeout(2500);
ok('Region: Karte „Statthalter ernennen“',await tipp('Statthalter ernennen',1800));await ist('Region → Statthalter',/gvsz/);await X();ok('✕ zurück zur Region',await js(()=>!SZ.el.hidden&&SZ.el.className==='hfu rgsz'&&!!RGN.reg),await wo());

// ---------- 6. Feldherren über das Heer ----------
await zurKarte();await js(()=>{const me=S.player,c=capitalOf(me);if(hofHeere(me).length<2)S.armies.push({id:9998,f:me,p:c,units:[{t:'inf',hp:100}],mp:2,name:'Zweites Heer'});zeigeFeldherr(hofHeere(me)[0].id);});await p.waitForTimeout(1500);
ok('Heer-Tafel zeigt Feldherrn mit Erfahrung',await js(()=>LTAB==='profil'&&!!document.querySelector('.lerf')));await foto('rom_feldherr');
const u0=await js(()=>UI.army);await tipp('[data-lt^="gsel:"]',1500);ok('Tafel: zum anderen Feldherrn wechseln',await js(()=>UI.army)!==u0);
// Feldherr mit Ehrentitel: Treue, Geschenk, Landgut (früher Feldherren-Seite)
await js(()=>{const a=getArmy(UI.army);genOf(a).hon=1;fhMig(a.gen);LTAB='profil';refresh();});await p.waitForTimeout(900);
if(await js(()=>pk2F()&&fhOk(getArmy(UI.army)))){const t0=await js(()=>fhMig(getArmy(UI.army).gen).loy=50);await tipp('[data-pk2^="fhg:"]');ok('Feldherr beschenken',await js(()=>getArmy(UI.army).gen.loy)>t0);ok('Feldherr: Landgut, Einheirat, Ehrgeiz erreichbar',await js(()=>!!document.querySelector('#lst [data-pk2^="fhl:"]')&&!!document.querySelector('#lst [data-pk2^="fh:"]')));await foto('rom_feldherr_treue');}else console.log('  Feldherrnpflege in dieser Epoche aus, nicht durchgespielt');
// ---------- 7. Geheimes über Diplomatie ----------
await zurKarte();await tipp('[data-lt="dipl"]',3000);ok('Diplomatie: „Geheimes“',await tipp('#szene [data-dw="geh"]',1800));await ist('→ Geheime Aufträge',/^(?!karte)/);await foto('rom_geheim');await X();await ist('✕ → Diplomatiekarte',/dkarte/);

// ---------- 8. Rat in der Lage ----------
await zurKarte();await js(()=>{S.rat=S.rat||{L:[]};S.rat.cd=S.rat.cd||{};S.rat.L=[1,2,3].map(i=>({id:900+i,o:'kanzler',txt:'Vorschlag Nummer '+i,why:['Grund'],urg:3,vo:'x',act:{k:'res'},cost:0}));S.fac[S.player].res=null;szLage();});await p.waitForTimeout(3000);await foto('rom_lage_rat');
ok('Vorschläge des Rats als Karten',await js(()=>document.querySelectorAll('#szene .lgc.rat').length===3));
await tipp('#szene [data-lr^="later:"]',1200);ok('Rat: Später',await js(()=>S.rat.L.length===2));await tipp('#szene [data-lr^="never:"]',1200);ok('Rat: Nie mehr',await js(()=>S.rat.L.length===1));
await tipp('#szene [data-lr^="ok:"]',1800);ok('Rat: Annehmen',await js(()=>S.rat.L.length===0));
await zurKarte();await js(()=>szLage());await p.waitForTimeout(800);await tipp('#szene [data-lr="set"]',1500);await ist('Lage → Rat-Einstellungen',/^fenster:/);ok('Einstellungen: Rat-Umfang und Stimmen',await js(()=>!!document.querySelector('#dialog [data-ratm]')&&!!document.querySelector('#dialog [data-ratv]')));await tipp('#dialog [data-ratv="aus"]');ok('Stimmen abschalten',await js(()=>RATV.cfg.on==='aus'));

// ---------- 9. Alte Sprünge landen auf neuen Seiten ----------
for(const[t,re]of[['hof',/\bhsz\b/],['fam',/hz-fam/],['pol',/hz-pol/],['kir',/hz-kir/],['gov',/gvlist/],['rat',/lgsz/]]){await zurKarte();await js(t=>openHof(t),t);await p.waitForTimeout(900);await ist(`openHof('${t}') → neue Seite`,re);}
await zurKarte();await js(()=>openRat());await p.waitForTimeout(900);await ist('openRat() → Lage',/lgsz/);
ok('Auch in Geschichten die neue Seite (UI-Etappe 4)',await js(()=>{SZ.weg();closeModal();S.scen={id:'test'};openHof('hof');const a=document.getElementById('modal').hidden&&/\bhsz\b/.test(document.getElementById('szene').className);SZ.weg();delete S.scen;return a;}));

// ---------- 10. Kulturen und Epochen: Bilder, Kontrast, Schrift ----------
const messen=()=>js(()=>{const L=[...document.querySelectorAll('#szene h1,#szene h2,#szene h3,#szene p,#szene b,#szene small,#szene button,#szene span')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
  const lum=c=>{const m=c.match(/[\d.]+/g).map(Number),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]);};
  const klein=[],matt=[];for(const e of L){const c=getComputedStyle(e),t=e.textContent.trim().slice(0,30);if(parseFloat(c.fontSize)<14)klein.push(t+' '+c.fontSize);
    // Schrift liegt über Gemälden: hell genug (gegen dunklen Grund) mit eigenem Schatten oder eigener Fläche
    let flaeche=false,schatten=c.textShadow!=='none';for(let x=e;x&&x!==SZ.el;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none'||!/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor))flaeche=true;}
    const dunkel=lum(c.color)<.05;if(!dunkel&&!e.disabled&&(lum(c.color)+.05)/(lum('rgb(29,24,18)')+.05)<4.5)matt.push(t+' '+c.color);if(!flaeche&&!schatten)matt.push('ohne Schatten: '+t);}return{klein,matt};});
for(const[n,f,e]of[['rom','rom',0],['china','qin',0],['japan','heian',2],['osmanen','osmanen',3],['neuzeit','briten',4]]){await partie(f,e);await p.waitForTimeout(2500);
  for(const[s,auf]of[['leute',"openHof('hof')"],['amt',"openHof('amt')"],['fam',"openHof('fam')"],['staende',"openHof('pol')"],['glaube',"openHof('kir')"],['statthalter',"szGov(PROV_DEF[provsOf(S.player)[0]].reg)"],['lage',"szLage()"]]){
    await zurKarte();await js(auf);await p.waitForTimeout(1200);await foto(`${n}_${s}`);const M=await messen();ok(`${n} ${s}: Schrift ≥ 14 px`,!M.klein.length,M.klein.slice(0,4));ok(`${n} ${s}: lesbar (hell, Schatten oder Fläche)`,!M.matt.length,M.matt.slice(0,4));}}

await partie('rom',0);await p.waitForTimeout(2000);
for(const[s,auf]of[['stamm','szStamm()'],['person','szPerson(dynOf(S.player).ruler.id)'],['gesetz','szGesetz()'],['voelker','szVoelker()'],['kirche','szKirche()'],['govl','szGovListe()']]){await zurKarte();await js(auf);await p.waitForTimeout(1500);await foto(`u_${s}`);const M=await messen();ok(`Unterseite ${s}: Schrift ≥ 14 px`,!M.klein.length,M.klein.slice(0,4));}
ok('Keine Skriptfehler',!errs.length,errs.slice(0,5));
console.log(`${R.filter(x=>x).length}/${R.length}`);await b.close();process.exit(R.every(x=>x)?0:1);})();
