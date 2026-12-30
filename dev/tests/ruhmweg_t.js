// Berühmte Schlacht beenden und ins Hauptmenü (30.12.): Kartenanzeige darf nicht über dem Menü stehen.  node -r ./cloud.js ruhmweg_t.js
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];
p.on('pageerror',e=>{err.push(e.message);console.log('E',(e.stack||e.message).slice(0,900));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:"domcontentloaded",timeout:400000});
await p.waitForFunction(()=>document.getElementById('loading')&&document.getElementById('loading').hidden,null,{polling:1000});
const klick=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('fehlt '+s);e.click();},s);
const lage=()=>p.evaluate(()=>{const v=s=>{const e=document.querySelector(s);if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&r.width>0;};
  return{S:S===null?'null':'da',FREI:!!FREI,start:v('#start'),ruhm:v('#ruhm'),frei:v('#frei'),top:v('#top'),sheet:v('#sheet'),hint:v('#hint'),LST:!!(LST.el&&!LST.el.hidden),
    drueber:[...document.querySelectorAll('body>*')].filter(e=>e.id!=='start'&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0).map(e=>e.id||e.className).slice(0,30)};});
const sauber=async n=>{const l=await lage();ok(n,l.S==='null'&&!l.FREI&&l.start&&!l.ruhm&&!l.frei&&!l.top&&!l.sheet&&!l.hint&&!l.LST,l);};
const schlacht=async()=>{await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung'&&!document.querySelector('#flug'),null,{timeout:300000,polling:1000});await p.waitForTimeout(3000);};
await sauber('Start: Menü ohne Kartenanzeige');
for(const w of['rueck','ende']){
  await klick('#ruhmBtn');await p.waitForTimeout(1500);await klick('#ruhm [data-r="karte:waterloo"]');await klick('#ruhm .ru-rlos');await schlacht();
  if(w==='rueck'){await klick('#bRueck');await klick('#bRueck');}
  else{await p.evaluate(()=>{const K=ESCH.api;K.kiSeiten(true,true);K.start();});for(let i=0;i<80;i++){if(await p.evaluate(()=>{ESCH.api.rechne(20,1/20);return ESCH.api.phase==='ende';}))break;}
    await p.waitForFunction(()=>!!document.querySelector('#bNoch'),null,{timeout:200000,polling:1000});await klick('#bNoch');}
  await p.waitForTimeout(2500);console.log('BLATT',w,JSON.stringify(await lage()));
  await klick('#ruhm [data-r="zu"]');await p.waitForTimeout(500);await klick('#ruhm [data-r="raus"]');
  await p.waitForTimeout(300);await sauber(w+': gleich nach dem Rückweg');await p.waitForTimeout(6000);await sauber(w+': sechs Sekunden später');
  await p.screenshot({path:`/tmp/bild_ruhmweg_${w}.png`});
  const e0=err.length;await p.mouse.click(600,500);await p.waitForTimeout(800);ok(w+': Tippen ohne Fehler',err.length===e0,err.slice(e0));}
ok('keine Seitenfehler',!err.length,err.slice(0,4));console.log(`RUHMWEG ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
