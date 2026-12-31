// UI-Etappe 3, per echtem Tippen (1194×834): Lage links, Region, Stadtseiten, Ziele, Schatzkammer, Handel, Ware.
// node -r ./cloud.js reichneu_t.js [html] [port]   Bilder: /tmp/bild_reich_*.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772';
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/^(Hof|Rat|Lage|Ziele|Zeit|Leiste|Szene|Rückweg)\b/.test(m.text()))errs.push(m.text().slice(0,300));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(2000);
await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c||i===undefined?'':'  '+JSON.stringify(i)));};
const foto=async n=>{await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_reich_${n}.png`});};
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
const partie=(f,e)=>js(([f,e])=>{try{SZ.weg();}catch(x){}closeModal();newGame(f);const me=S.player;S.fac[me].alive=true;S.fac[me].born=true;S.epoch=e;S.fac[me].epoch=e;loadGame(S);closeModal();window.save=()=>true;window.cloudSave=()=>{};window.showEvent=(E,c,n)=>n&&n();
  for(const x of PLAYABLE)if(x!==me&&S.fac[x]&&S.fac[x].alive&&provsOf(x).length)S.fac[me].met=Object.assign(S.fac[me].met||{},{[x]:1});
  const c=capitalOf(me),reg=PROV_DEF[c].reg;let n=provsOf(me).filter(i=>PROV_DEF[i].reg===reg).length;for(const i of REG[reg].provs)if(n<6&&isAct(i)&&S.prov[i].owner!==me){S.prov[i].owner=me;n++;}
  try{refreshOwnership();}catch(x){}window.__reg=reg;S.fac[me].gold=20000;S.turn=40;S.fac[me].res=null;refresh();},[f,e]).then(async()=>{await p.waitForTimeout(3000);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});});
// Knöpfe, die zu sehen, aber nicht zu treffen sind, und Kästen, die aus dem Bild ragen (Rollbereiche ausgenommen)
const heil=async n=>{const w=await js(()=>{const sz=document.getElementById('szene'),root=sz.hidden?document.getElementById('lst'):sz,roll=e=>{for(let x=e.parentElement;x&&x!==root;x=x.parentElement){const s=getComputedStyle(x);if(/auto|scroll/.test(s.overflowY+s.overflowX)&&(x.scrollHeight>x.clientHeight+2||x.scrollWidth>x.clientWidth+2))return true;}return false;},tot=[],raus=[],klein=[],eng=[];
  for(const e of root.querySelectorAll('button')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden'||roll(e))continue;const t=(e.innerText||e.getAttribute('aria-label')||e.className).replace(/\s+/g,' ').trim().slice(0,30);
    if(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1){raus.push(t);continue;}if(e.disabled)continue;const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!(h&&(h===e||e.contains(h))))tot.push(t);if(r.height<43.5||r.width<43.5)klein.push(t+' '+Math.round(r.width)+'x'+Math.round(r.height));if(e.scrollHeight>e.clientHeight+3&&getComputedStyle(e).overflowY!=='visible')eng.push(t);}
  return{tot,raus,klein,eng};});ok(n+': alle Knöpfe im Bild, treffbar, ab 44 px',!w.tot.length&&!w.raus.length&&!w.klein.length&&!w.eng.length,w);};
await partie('rom',0);await p.waitForTimeout(5000);

// ---------- 1. Die Lage links ----------
await zurKarte();await p.waitForTimeout(1500);
let L=await js(()=>({k:document.querySelectorAll('#lst .llage .llk').length,n:+(document.querySelector('#lst .lwart')||{dataset:{}}).dataset.n,soll:ratAlles().length,unten:document.querySelector('#lst .llage')?.getBoundingClientRect().bottom}));
ok('Lage links: bis zu drei Karten, Zahl der übrigen stimmt',L.k===Math.min(3,L.soll)&&L.n===L.soll&&L.unten<660,L);await foto('lage');await heil('Lage links');
await tipp('#lst .lwart',1500);await ist('„weitere“ öffnet die ganze Lage',/^lgsz/);await X();await ist('✕ → Karte',/^karte$/);
await js(()=>{LTAB=null;UI.mode='prov';UI.sel=capitalOf(S.player);refresh();});await p.waitForTimeout(600);ok('Bei Auswahl nur die kleine Marke',await js(()=>!document.querySelector('#lst .llage')&&!!document.querySelector('#lst .lwart')));

// ---------- 2. Reich und Region ----------
await zurKarte();await tipp('[data-lt="reich"]',3500);await ist('Reich öffnet die Karte',/^karte$|^karte /);
ok('Karte: Statthalter und Ziele, keine Regionsliste, keine Mächte; „Ordnung“ statt „Stimmung“',await js(()=>{const n=[...document.querySelectorAll('#szene .rszr button')].map(b=>b.textContent.trim()),l=document.querySelector('#szene .rszl').textContent;return n.includes('Statthalter')&&n.includes('Ziele')&&!n.includes('Alle Regionen')&&!n.includes('Mächte')&&/Ordnung/.test(l)&&!/Stimmung/.test(l);}));await foto('karte');
await tipp('#szene [data-rr]',2500);await ist('Region antippen → eine Seite',/rgsz/);
ok('Region: Statthalter, fünf Bestimmungen und die Orte auf einer Seite',await js(()=>!!document.querySelector('#szene .rgg')&&document.querySelectorAll('#szene .rgk').length===5&&document.querySelectorAll('#szene .rgp').length>=3));await foto('region_wahl');await heil('Region, Wahl');
await tipp('#szene [data-rg="gov"]',2000);await ist('Region → Statthalter ernennen',/gvsz/);await X();await ist('✕ → Region',/rgsz/);
let g=await js(()=>S.fac[S.player].gold);await tipp('#szene [data-rg^="nimm:"]',2000);ok('Bestimmung gewählt, Ausbau läuft, Gold bezahlt',await js(g=>!!(S.land&&S.land[__reg]&&S.land[__reg].bau)&&S.fac[S.player].gold<g,g));await ist('Seite bleibt',/rgsz/);await foto('region_ausbau');await heil('Region, Ausbau');
await tipp('#szene [data-land="ab"]',1800);ok('Ausbau abbrechen',await js(g=>!S.land[__reg]&&S.fac[S.player].gold===g,g));
let h=await js(()=>hauptorte(__reg).length);await tipp('#szene [data-land="haupt"]',1800);ok('Zum Hauptort machen auf der Seite',await js(h=>hauptorte(__reg).length===h+1,h));await ist('Seite bleibt',/rgsz/);
await js(()=>{const P=landPlan(__reg,'korn',1);if(landStart(__reg,P)){const X=S.land[__reg];X.st=1;X.bau=null;}szRegion(__reg);});await p.waitForTimeout(1800);await foto('region_land');await heil('Region, Bestimmung');
await tipp('#szene [data-rg="aendern"]');ok('Anders bestimmen zeigt die Wahl',await js(()=>document.querySelectorAll('#szene .rgk').length===5));await tipp('#szene [data-rg="zurueck"]');ok('Lieber nicht → Stand',await js(()=>!!document.querySelector('#szene .rgb')));
await X();await ist('✕ → Karte Reich',/^karte/);ok('Kartenansicht sauber',await js(()=>document.body.classList.contains('szkarte')));await X();await ist('✕ → Spielkarte',/^karte$/);ok('Kartenfarben zurück',await js(()=>!document.body.classList.contains('szkarte')));

// ---------- 3. Stadtseiten gleich aufgebaut ----------
const stadt=()=>js(()=>{const r=s=>{const e=document.querySelector('#szene '+s);if(!e)return null;const q=e.getBoundingClientRect();return[Math.round(q.top),Math.round(q.bottom)];};return{kopf:r('.fszk'),auf:!!document.querySelector('#szene .stw'),zustand:r('.sts'),bauten:r('.str'),zeile:r('.stq'),unten:r('.stu'),aufgabe:/Aufgabe/.test(document.querySelector('#szene .stq').textContent),marke:(document.querySelector('#szene .stm')||{}).textContent};});
await zurKarte();await js(()=>szStadt(hauptorte(__reg).find(i=>vtAn(i))));await p.waitForTimeout(4000);const H=await stadt();await foto('stadt_hauptort');await heil('Hauptort');
await zurKarte();await js(()=>szStadt(umland(__reg)[0]));await p.waitForTimeout(4000);const N=await stadt();await foto('stadt_nebenort');await heil('Nebenort');
const gl=k=>JSON.stringify(H[k])===JSON.stringify(N[k]);ok('Gleiche Plätze für Zustand, Bauten, Aufgabenzeile, Auswahlfeld',gl('zustand')&&gl('bauten')&&gl('zeile')&&gl('unten'),{H,N});
ok('Auf beiden Seiten Aufgabe und Marke',H.aufgabe&&N.aufgabe&&/Haupt/.test(H.marke)&&/Nebenort/.test(N.marke),[H.marke,N.marke]);
await tipp('#szene .stm',2500);ok('Marke am Nebenort führt zum Hauptort',await js(()=>hauptorte(__reg).includes(STZ.pi)));

// ---------- 4. Ziele ----------
await zurKarte();await tipp('[data-lt="reich"]',3000);await tipp('#szene [data-ro2="ziel"]',2500);await ist('Ziele als Schauplatz',/zlsz/);
ok('Zwei Siegziele mit Stand',await js(()=>document.querySelectorAll('#szene .zlz').length===2));await foto('ziele');await heil('Ziele');
await tipp('#szene [data-zl="zeit"]',2000);ok('Diese Zeit',await js(()=>document.querySelectorAll('#szene .hdroll, #szene .zlr .hfbox').length>0));await foto('ziele_zeit');await heil('Diese Zeit');
await X();await ist('✕ → Ziele',/zlsz/);await X();await ist('✕ → Karte Reich',/^karte/);

// ---------- 5. Schatzkammer, Handel, Ware ----------
await zurKarte();await tipp('#lst .lgold',2500);await ist('Gold → Schatzkammer',/^wsz/);ok('Zwei Seiten: Schatzkammer, Handel',await js(()=>[...document.querySelectorAll('#szene .fszk [data-wx]')].map(b=>b.textContent).join()==='Schatzkammer,Handel'));await foto('schatz');await heil('Schatzkammer');
g=await js(()=>S.fac[S.player].gold);await tipp('#szene [data-loan]',1500);await ist('Anleihe fragt nach',/^fenster:Anleihe/);await tipp('#dialog .actions .primary',2000);ok('Anleihe aufgenommen',await js(g=>!!S.fac[S.player].loan&&S.fac[S.player].gold>g,g));await ist('zurück in der Schatzkammer',/^wsz/);
await tipp('#szene [data-debase]',1500);await ist('Münze abwerten fragt nach',/^fenster:Münze/);await tipp('#dialog .actions button:not(.primary)',1500);await ist('Abbrechen → Schatzkammer',/^wsz/);await foto('schatz_anleihe');
await tipp('#szene [data-wx="posten"]',2000);await ist('Alle Posten',/posz/);await foto('posten');await heil('Posten');await X();await ist('✕ → Schatzkammer',/^wsz/);
await js(()=>{const f=S.player,x=rivals(f).find(x=>x!=='horde'&&alive(x)&&inContact(f,x));if(x){const d=dip(f,x);d.st='peace';d.trade=true;d.tEnd=S.turn+20;S.fac[f].met=Object.assign(S.fac[f].met||{},{[x]:1});const E=S.fac[x].eco||(S.fac[x].eco={prod:{},use:{}});E.prod.holz=(E.prod.holz||0)+6;(S.fac[x].store||(S.fac[x].store={})).holz=20;}window.__x=x;});
await tipp('#szene [data-wx="trade"]',2500);await ist('Handel',/hdsz/);await foto('handel');await heil('Handel');await X();await ist('✕ → Schatzkammer',/^wsz/);
await js(()=>openGoodSrc('holz'));await p.waitForTimeout(2500);await ist('Eine Seite je Ware',/wrsz/);ok('Drei Wege nebeneinander',await js(()=>document.querySelectorAll('#szene .wr3>section').length===3));await foto('ware');await heil('Ware');
if(await js(()=>!!document.querySelector('#szene [data-impgo]'))){await tipp('#szene [data-impgo]',2000);ok('Liefervertrag auf der Warenseite',await js(()=>impOf(S.player).some(c=>c.g==='holz')));await foto('ware_vertrag');await tipp('#szene [data-impstop]',1500);ok('Kündigen',await js(()=>!impOf(S.player).some(c=>c.g==='holz')));}else ok('Lieferant für Holz vorhanden',false,await js(()=>__x));
await js(()=>openProcure('wein'));await p.waitForTimeout(2000);await ist('„Besorgen“ führt auf dieselbe Seite',/wrsz/);await foto('ware_wein');
await zurKarte();await tipp('#lst .lgold',2000);await tipp('#szene [data-wg]',2500);await ist('Ware antippen',/wrsz/);await X();await ist('✕ → Schatzkammer',/^wsz/);
ok('Keine Skriptfehler',!errs.length,errs.slice(0,5));
console.log(`REICHNEU ${R.filter(Boolean).length}/${R.length}`);await b.close();})();
