// node -r ./cloud.js korn_bild.js <marke> [klima] – Kornfelder aus Spielhöhe, nah, hoch und zertrampelt; Zeichenaufrufe und Dreiecke dazu
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,M=process.argv[2]||'jetzt',KL=process.argv[3]||'gemaessigt',ZU=process.argv[4]||'&saat=4';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('FEHLER',e.message));p.on('console',m=>{if(m.type()==='error')console.log('KONSOLE',m.text().slice(0,400));});await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=${KL}&acker=0.9&wald=0.1${ZU}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:600000});
const F=await p.evaluate(()=>SCHLACHT._kornNah(0,0));console.log('FELD',JSON.stringify(F));
const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>{SCHLACHT.kamera(a,e,d,x,z);},[a,e,d,x,z]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_kt_${M}_${n}.png`,timeout:200000});console.log('ZAHL',n,JSON.stringify(await p.evaluate(()=>SCHLACHT._info())));};
const[x,z]=F;
await bild('1spiel',0,.62,55,x,z);await bild('2nah',.5,.22,16,x,z);await bild('3mittel',.3,.75,120,x,z);await bild('4hoch',0,1.15,260,x,z);
// zertrampelt: eigene und feindliche Truppen kämpfen im Feld
await p.evaluate(([x,z])=>{let q=7;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const S=SCHLACHT;S.kiSeiten(false,false);const A=S.units.find(u=>u.side===0&&!u.fern&&!u.gen),B=S.units.find(u=>u.side===1&&!u.fern&&!u.gen),R=S.units.find(u=>u.side===0&&u.def.reit&&!u.gen);
  S.versetzen(A.i,x-6,z-14);S.versetzen(B.i,x-6,z+14);if(R)S.versetzen(R.i,x+22,z-16);S.start();S.angriff(A.i,B.i);S.angriff(B.i,A.i);if(R)S.angriff(R.i,B.i);for(let k=0;k<700;k++)S.rechne(.05,1/20);S.pause(true);},[x,z]);
await bild('5tritt',.35,.62,48,x,z);
const U=await p.evaluate(()=>{const u=SCHLACHT.units.find(u=>u.side===0&&!u.fern&&!u.gen);return[u.cx??u.x,u.cz??u.z];});console.log('U',U);
await bild('6nahtrupp',.35,.5,24,U[0]??x,U[1]??z);
await p.evaluate(([x,z])=>{const S=SCHLACHT;S.pause(false);const A=S.units.find(u=>u.side===0&&!u.fern&&!u.gen);S.marsch&&S.marsch(A.i,x+30,z+20);},[x,z]);await p.waitForTimeout(45000);await p.evaluate(()=>SCHLACHT.pause(true));
await bild('7spur',.35,.8,40,U[0]??x,U[1]??z);
await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
