// node -r ./cloud.js burgtor_bild.js [bauweise] – Bilder des Burgtors: Rammbock am geschlossenen Tor, Kampf im offenen Tor. /tmp/bild_bt_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,A=process.argv[2]||'castello';(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=mittelmeer&saat=3&burg=1&art=${A}&bsaat=3`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
const K=(d,el,w)=>p.evaluate(([d,el,w])=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0);S.kamera(Math.atan2(-q.nx,-q.nz)+w,el,d,q.x-q.nx*4,q.z-q.nz*4);},[d,el,w]);
const info=await p.evaluate(()=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0),f=S.units.filter(u=>!u.side&&!u.fern&&!u.reit&&!u.art);S.kiSeiten(false,true);S.start();S.pause(true);S.waehle(f[0].i);S._stB(f[0].i,q);for(let t=0;t<60&&f[0].hasDest;t++)S.rechne(1,1/20);S.rechne(4,1/20);return[q.offen,q.hp,f[0].strength];});console.log(JSON.stringify(info));
for(const[n,d,el,w]of[['zu_nah',34,.35,.25],['zu_oben',46,.8,.5]]){await K(d,el,w);await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/bild_bt_${A}_${n}.png`});}
if(process.env.NUR_ZU){await b.close();return;}
console.log(JSON.stringify(await p.evaluate(()=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0);let t=0;for(;t<240&&!q.offen;t++)S.rechne(1,1/20);S.kiSeiten(true,true);S.rechne(35,1/20);return[t,q.offen,S.units.map(u=>[u.side,u.name,u.strength,u.state])];})));
for(const[n,d,el,w]of[['offen_nah',34,.35,.25],['offen_oben',46,.8,.5]]){await K(d,el,w);await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/bild_bt_${A}_${n}.png`});}
await b.close();})();
