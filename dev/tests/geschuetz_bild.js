// node -r ./cloud.js geschuetz_bild.js <präfix> <epoche,variante,kultur> "<sek,az,el,dist>;…" [gefecht] – Nahbilder der Geschütze im Gefecht
const {chromium}=require('playwright');const [,,PX,ART,SH,GE]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:600}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('ERR',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('http://localhost:8792/dev/proto/schlacht_spiel.html?g=hoch&gel=plain&art='+ART);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:1000});
if(GE){await p.evaluate(g=>SCHLACHT.gefecht(g),GE);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung',null,{polling:1000});}
await p.addStyleTag({content:'#ui,.ui,#hud,.hud,#oben,#unten,#links,#rechts{display:none!important}'});
await p.evaluate(()=>{SCHLACHT.kiSeiten(false,true);SCHLACHT.start();SCHLACHT.schleife&&0;});
let t=0,i=0;for(const s of SH.split(';')){const[k,a,e,d]=s.split(',').map(Number);await p.evaluate(d=>{for(let q=d;q>0;q-=1)SCHLACHT.rechne(Math.min(1,q),1/20);},k-t);t=k;await p.evaluate(([a,e,d])=>{const u=SCHLACHT.units.find(u=>u.art&&u.side===0),c=Math.cos(u.f),s=Math.sin(u.f),g=u.gun&&u.gun[1]||{x:u.cx,z:u.cz};SCHLACHT.kamera(a+u.f,e,d,g.x,g.z);},[a,e,d]);await p.waitForTimeout(1500);
console.log(i,JSON.stringify(await p.evaluate(()=>{const u=SCHLACHT.units.find(u=>u.art&&u.side===0);return[u.def.art,u.mun,u.gun&&u.gun.map(q=>[q.tS,q.dauer])]})));await p.screenshot({path:`/tmp/schl/${PX}_${i++}.png`,timeout:200000});}
await b.close();})();
