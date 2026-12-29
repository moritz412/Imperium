// node -r ./cloud.js rest_t.js – Reste (29.12.): Eroberungsfenster, Amphitheater vor seiner Zeit, Truppen beim Start des Endlosspiels, Kamele
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=process.env.PORT||8772;let schlecht=0;
const ok=(n,c,i='')=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>ok('Seitenfehler',false,e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000});
await p.evaluate(()=>{newGame('rom');loadGame(S);});await p.waitForTimeout(2500);
const E=await p.evaluate(()=>{const t={};for(const a of S.armies)for(const k in a)if(Array.isArray(a[k]))for(const u of a[k]){const q=JSON.stringify(u).slice(0,60);t[q]=(t[q]||0)+1;}return{ep:ep(),jahr:S.year,u:t,form:JSON.stringify(S.armies[0]).slice(0,300),tech:PLAYABLE.filter(f=>S.fac[f]&&S.fac[f].alive).map(f=>Math.max(0,...Object.keys(S.fac[f].tech||{}).map(k=>(TECHS[k]||{}).e||0))).reduce((a,b)=>Math.max(a,b),0)};});
console.log('START',JSON.stringify(E));ok('Start: keine Forschung aus späterer Zeit',E.tech<=E.ep,E.tech);
const L=await p.evaluate(()=>{const i=PROV_DEF.findIndex(d=>d.id==='latium'),y=S.year,a=lmList(i,'med',0);S.year=50;const b=lmList(i,'med',0);S.year=y;return{vor:a,nach:b};});
ok('Vor 70 v. Chr. kein Amphitheater vor Rom',!L.vor.includes('amphi')&&L.nach.includes('amphi'),L);
await p.waitForTimeout(120000);await p.evaluate(()=>{closeModal();const pi=PROV_DEF.findIndex(d=>d.id==='samnium');S.prov[pi].owner=S.player;S.capQ=[pi];showConquest();});await p.waitForTimeout(6000);await p.screenshot({path:'/tmp/bild_rest_besetzen.png',timeout:200000});
const B=await p.evaluate(()=>[...document.querySelectorAll('#dialog [data-cq]')].map(x=>[x.dataset.cq,getComputedStyle(x,'::before').content,getComputedStyle(x,'::after').content,getComputedStyle(x).display]));
ok('Eroberungsfenster: keine Aufzählungspunkte an den Knöpfen',B.length&&B.every(x=>/^(none|normal)$/.test(x[1])),B);
const s=await b.newPage({viewport:{width:1194,height:834}});s.setDefaultTimeout(600000);s.on('pageerror',e=>ok('Seitenfehler',false,e.message));await s.route(/fonts\.g/,r=>r.abort());
await s.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=wueste&saat=4`);await s.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:600000});
const K=await s.evaluate(async()=>{const S=SCHLACHT,u=(s,x,z,o)=>Object.assign({s,volk:'araber',kultur:'arabisch',rolle:'cav',epoche:2,x,z},o||{});await S.gefecht({id:'kam',n:'T',seiten:['A','B'],text:'',einheiten:[u(0,0,0,{variante:'kamel'}),u(0,16,0),u(1,0,60)]});const a=S.units[0];S.kamera(.5,.3,18,a.cx,a.cz);return a.def.kamel?'kamel':a.def.pakId;});
console.log('KAMEL',K);await s.waitForTimeout(8000);await s.screenshot({path:'/tmp/bild_rest_kamel.png',timeout:200000});
await b.close();process.exit(schlecht?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
