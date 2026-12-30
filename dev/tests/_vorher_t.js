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
const hof=async t=>{await zurKarte();await tipp('[data-lt="hof"]',1800);if(t)await tipp(`#szene [data-hzt="${t}"]`,1500);};

// ---------- Partie ----------
const partie=(f,e)=>js(([f,e])=>{try{SZ.weg();}catch(x){}closeModal();newGame(f);const me=S.player;S.fac[me].alive=true;S.fac[me].born=true;S.epoch=e;S.fac[me].epoch=e;
  const rx={heian:/Japan|Hons|Kans|Kant|Kyu/i,osmanen:/Anatol|Kleinasi|Bithyn|Phryg/i,briten:/Brit|England/i}[f];if(rx&&!provsOf(me).length){let n=0;PROV_DEF.forEach((q,i)=>{if(n<5&&isAct(i)&&(rx.test(q.name)||rx.test((REG[q.reg]||{}).name||''))){S.prov[i].owner=me;n++;}});}
  loadGame(S);closeModal();window.save=()=>true;window.cloudSave=()=>{};window.showEvent=(E,c,n)=>n&&n();for(const x of PLAYABLE)if(x!==me&&S.fac[x]&&S.fac[x].alive&&provsOf(x).length)S.fac[me].met=Object.assign(S.fac[me].met||{},{[x]:1});
  let n=0;const c=capitalOf(me);if(c!=null&&ADJ[c])for(const i of ADJ[c])if(n<3&&S.prov[i].owner==='frei'&&!isSeaLink(c,i)){S.prov[i].owner=me;n++;}try{refreshOwnership();}catch(x){}S.fac[me].gold=20000;S.turn=40;refresh();},[f,e]).then(async()=>{await p.waitForTimeout(3000);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});});
await partie('rom',0);await p.waitForTimeout(5000);

for(const[n,js_]of[['amt',"openHof('hof')"],['fam',"openHof('fam')"],['staende',"openHof('pol')"],['glaube',"openHof('kir')"],['lage',"szLage()"],['statthalter',"openHof('gov')"],['feldherren',"openHof('gen')"]]){await zurKarte();await js(js_);await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/bild_vorher_${n}.png`});}
await b.close();})();
