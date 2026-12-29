const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:8772/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&acker=0.9&wald=0.1&saat=4`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:600000});
const [x,z]=await p.evaluate(()=>SCHLACHT._kornNah(0,0));
for(const[n,a,e,d]of[['oben',.5,1.2,16],['quer',2.1,.22,16]]){await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,x,z]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_kd_${n}.png`,timeout:200000});}
await b.close();})();
