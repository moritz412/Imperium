// node -r ./cloud.js figur3_bild.js <marke> – Figuren in der Schlacht: Ruhe nah, Anmarsch nah, Nahkampf nah und aus Spielhöhe, Gefallene
const {chromium}=require('playwright');const M=process.argv[2]||'n',PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&klima=gemaessigt&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
 const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,x,z]);await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_f3_${M}_${n}.png`,timeout:200000});};
 const E=await p.evaluate(()=>SCHLACHT.units.map((u,i)=>({i,s:u.side,x:u.cx,z:u.cz,f:u.f,fern:!!u.fern,reit:!!u.reit,n:u.name})));console.log(JSON.stringify(E.slice(0,8)));
 const u=E.find(e=>e.s===0&&!e.fern&&!e.reit)||E[0],fx=Math.sin(u.f),fz=Math.cos(u.f);
 await bild('ruhe',u.f,.16,9,u.x+fx*2,u.z+fz*2);
 await p.evaluate(()=>{SCHLACHT.kiSeiten(true,true);SCHLACHT.start();});
 const nah=()=>p.evaluate(()=>{const U=SCHLACHT.units.filter(u=>u.side===0&&!u.fern&&!u.reit&&u.strength>0);let best=null,bd=1e9,g=null;for(const u of U)for(const v of SCHLACHT.units){if(v.side===0||!(v.strength>0))continue;const d=Math.hypot(u.cx-v.cx,u.cz-v.cz);if(d<bd){bd=d;best=u;g=v;}}return{x:best.cx,z:best.cz,gx:g.cx,gz:g.cz,d:bd,f:Math.atan2(g.cx-best.cx,g.cz-best.cz),k:best.engaged};});
 let r;for(let t=0;t<80;t++){await p.evaluate(()=>SCHLACHT.rechne(1,1/20));r=await nah();if(r.d<34)break;}
 await bild('anmarsch',r.f+2.5,.13,10,r.x+Math.sin(r.f)*3,r.z+Math.cos(r.f)*3);
 for(let t=0;t<60;t++){await p.evaluate(()=>SCHLACHT.rechne(1,1/20));r=await nah();if(r.k)break;}
 await p.evaluate(()=>SCHLACHT.rechne(14,1/20));r=await nah();const mx=(r.x+r.gx)/2,mz=(r.z+r.gz)/2;
 await bild('nahkampf',r.f+1.57,.22,11,mx,mz);await bild('spielhoehe',r.f+1.57,.75,55,mx,mz);
 await p.evaluate(()=>SCHLACHT.rechne(20,1/20));r=await nah();await bild('gefallene',r.f+1.2,.6,20,(r.x+r.gx)/2,(r.z+r.gz)/2);
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
