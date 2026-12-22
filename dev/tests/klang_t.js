// node -r ./cloud.js klang_t.js [port] – Klanglandschaft der Karte: Laden, Mischung nach Ort/Wetter/Zoom, Bedienklänge ohne Fehler, Pegel des Ausgangs
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=process.argv[2]||'8772',F=path.join(__dirname,'../imperium.html');
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];const p=await(await b.newContext({viewport:{width:1180,height:820}})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Klang/.test(m.text()))errs.push(m.text().slice(0,200));});
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));await p.route(/\/proto\/ton\//,r=>r.fulfill({path:path.join(__dirname,'../proto/ton',path.basename(new URL(r.request().url()).pathname)),contentType:'audio/mpeg'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};newGame('rom');loadGame(S);closeModal();AUDIO.cfg.sfx=true;AUDIO.init();AUDIO.setTheme('map');});await p.mouse.click(600,400);await p.waitForTimeout(1500);
 const an=async f=>{await p.evaluate(f);await p.waitForTimeout(2500);return p.evaluate(()=>{const k=AUDIO.klStand();const o={};for(const a in k.ziel)if(typeof k.ziel[a]==='number')o[a]=+k.ziel[a].toFixed(2);return{z:o,da:k.da};});};
 const c=await an(()=>{const c=CAP[capitalOf('rom')];camTween=null;CAM.tx=c.x;CAM.tz=c.z;CAM.d=2.5;});ok('Über Rom: Stadt hörbar',c.z.stadt>.3,c);
 const m=await an(()=>{camTween=null;CAM.tx-=2.6;CAM.tz+=1.6;CAM.d=5;});ok('Über dem Meer: Brandung statt Stadt',m.z.kueste>.3&&m.z.kueste>m.z.wiese,m);
 const h=await an(()=>{CAM.d=26;});ok('Weit oben: leiser, mehr Wind',h.z.kueste<m.z.kueste&&h.z.wind>=.3,h);
 ok('Naturaufnahmen geladen',h.da.includes('kueste')&&h.da.includes('wind'),h.da);
 const e=await p.evaluate(()=>{try{for(const n of['click','select','page','coin','recruit','march','build','turn','tech','horn'])AUDIO.sfx(n);return'';}catch(e){return e.message;}});ok('Bedienklänge ohne Fehler',!e,e);
 const s=await an(()=>{BATTLE={fake:1};KLANGORT.t(1e12);const r=Object.keys(AUDIO.klStand().ziel).length;BATTLE=null;window.__r=r;});ok('In der Schlacht schweigt die Karte',await p.evaluate(()=>window.__r===0));
 ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,400));process.exit(1);});
