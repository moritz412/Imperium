// node -r ./cloud.js sturm_mess.js – Sturm auf eine Stadt: Startabstand zur Mauer, Verluste und Abschüsse je Einheit, Schaden durch das geschlossene Tor (Meldung Moritz 28.12.)
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:600,height:420}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
for(const saat of (process.argv[2]||'5').split(',')){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&orte=1&saat=${saat}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
const r=await p.evaluate(()=>{const S=SCHLACHT,L=S.sturm.q,tor=L.filter(q=>!q.k),ab=u=>Math.round(Math.min(...L.map(q=>Math.hypot(q.x-u.cx,(q.z==null?0:q.z)-u.cz)))),o={start:S.units.map(u=>[u.side,u.name,ab(u),u.fern?Math.round(u.fern.reich):0,u.wehr?1:0])};
 S.start();S.pause(true);S.kiSeiten(true,true);const V=[];let offen=null;const vor=S.units.map(u=>0);for(let t=1;t<=420;t++){S.rechne(1,1/20);if(offen==null&&L.some(q=>q.offen||q.leiter)){offen=t;S.units.forEach((u,i)=>vor[i]=[u.gef,u.kills||0]);}if(t%60===0)V.push([t,...[0,1].map(s=>S.units.filter(u=>u.side===s).reduce((a,u)=>a+u.strength,0))]);if(S.phase!=='schlacht')break;}
 o.offen=offen;o.V=V;o.vorOeffnung=S.units.map((u,i)=>[u.side,u.name,vor[i]]).filter(x=>x[2]&&(x[2][0]||x[2][1]));o.ende=S.units.map(u=>[u.side,u.name,'tot '+u.gef,'geflohen '+u.fled,'Abschüsse '+(u.kills||0)]);return o;});
console.log('SAAT',saat,'Öffnung nach',r.offen,'s');for(const k of['start','V','vorOeffnung','ende'])console.log(k,JSON.stringify(r[k]));}
await b.close();})();
