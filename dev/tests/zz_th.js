const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,TAG=process.argv[2];
(async()=>{const b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/schlacht_spiel\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../proto/schlacht_spiel.html','utf8').replace('function theater(){','function theater(){window.__th=[ORT.x,ORT.y,ORT.z,ORT.k];')}));
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?gel=plain&klima=gemaessigt&mauer=2,0,stein,0,sturm&ring=3&saat=4&fest=graben,,,,zitadelle`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
const t=await p.evaluate(()=>window.__th);console.log('theater',JSON.stringify(t));await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
if(t)for(const[n,a,e,d]of[['a',0,.22,48],['b',2.2,.45,55]]){await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,t[0],t[2]]);await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/bild_th_${TAG}_${n}.png`,timeout:600000});}
const q=await b.newPage({viewport:{width:900,height:620}});q.setDefaultTimeout(600000);await q.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'hoch'}))}catch(e){}});await q.route(/fonts\.g/,r=>r.abort());
await q.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await q.goto(`http://localhost:${PORT}/imperium.html`);await q.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
await q.evaluate(()=>{window.showEvent=(E,c,n)=>{n&&n()};window.picMsg=()=>{};newGame('rom');loadGame(S);closeModal();for(let i=0;i<S.prov.length;i++)S.known[i]=true;refresh();try{RIVG.clear();buildRivers();}catch(e){console.log(e)}});await q.waitForTimeout(20000);
for(const[n,x,z]of[['br0',30.14,26.21],['br1',53.11,-15.28]]){await q.evaluate(([x,z])=>{closeModal();CAM.tx=x;CAM.tz=z;CAM.d=1.6;camTween=null;clampCam();applyCam();needRender=3},[x,z]);await q.waitForTimeout(9000);await q.screenshot({path:`/tmp/bild_${n}_${TAG}.png`,timeout:600000});}
console.log('fehler',errs.slice(0,3));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
