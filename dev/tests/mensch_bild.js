// node -r ./cloud.js mensch_bild.js besuch|soldat <marke> – Vergleichsbilder der Figuren (Köpfe, Gruppe, Straße; Soldaten nah). /tmp/bild_<marke>_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,SZ=process.argv[2]||'besuch',M=process.argv[3]||'n';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:2});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
const warte=n=>p.evaluate(n=>new Promise(r=>{let i=0;const f=()=>++i<n?requestAnimationFrame(f):r();requestAnimationFrame(f);}),n);
const bild=async(n,clip)=>{await warte(5);await p.screenshot(Object.assign({path:`/tmp/bild_${M}_${n}.png`,timeout:300000},clip?{clip}:{}));console.log('Bild',n);};
if(SZ==='besuch'){
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});await warte(6);
  const L=await p.evaluate(()=>STADTBESUCH.leute),S=L.filter(a=>a.art==='steht'&&a.clip!=='arbeiten');
  const blick=(a,d,dreh)=>{let n=null,m=1e9;for(const o of L){const r=Math.hypot(o.x-a.x,o.z-a.z);if(o!==a&&r<m&&o.art==='steht'){m=r;n=o;}}const w=Math.atan2(n.x-a.x,n.z-a.z)+dreh;return{x:a.x+Math.sin(w)*d,z:a.z+Math.cos(w)*d,yaw:w+Math.PI,h:0};};
  const stell=v=>p.evaluate(v=>STADTBESUCH.setze(v),v);
  let k=0;const je={};for(const a of S){je[a.kit]=(je[a.kit]||0)+1;if(je[a.kit]>2||k>=10)continue;await stell(blick(a,1.25,.55));await warte(4);
    const q=await p.evaluate(([x,z])=>STADTBESUCH.bildschirm(x,1.60,z),[a.x,a.z]);const c=Array.isArray(q)?q:[q.x,q.y];if(!(c[0]>150&&c[0]<1044&&c[1]>100&&c[1]<600))continue;
    await bild('kopf'+(k++)+'_'+a.kit,{x:c[0]-130,y:c[1]-100,width:260,height:320});}
  const g=S.filter(a=>a.kit!=='Z_arbeiter');let i=0;for(const a of [g[0],g[7],g[14]]){await stell(blick(a,3.1,.9));await bild('drei'+(i++));}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.stelle(s.cx+3,s.cz+s.PR*.7,Math.PI);});await bild('forum');
  await p.evaluate(()=>{const s=STADTBESUCH.stand,a=s.stra[1],q=s.PR+30;STADTBESUCH.stelle(s.cx+Math.sin(a)*q,s.cz-Math.cos(a)*q,-a);});await bild('strasse');
  console.log('Kits',JSON.stringify(L.reduce((o,a)=>(o[a.kit]=(o[a.kit]||0)+1,o),{})));
  console.log('ZAHL',JSON.stringify(await p.evaluate(async()=>Object.assign({},await window.__zaehlen(),window.__speicher()))));
}else{
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
  const U=await p.evaluate(()=>SCHLACHT.units.map(u=>({s:u.side,x:u.cx,z:u.cz,f:u.f,fern:!!u.fern,reit:!!u.reit,ele:!!u.ele})));
  const F=U.filter(e=>!e.fern&&!e.reit&&!e.ele),u=F.find(e=>e.s===0)||U[0],v=F.find(e=>e.s!==u.s);
  for(const[n,e,a,h,d]of[['sold_nah',u,.15,.04,4.2],['sold_drei',u,.5,.12,8],['feind_nah',v,-.2,.05,4.2]]){if(!e)continue;await p.evaluate(([a,h,d,x,z])=>SCHLACHT.kamera(a,h,d,x,z),[e.f+a,h,d,e.x+Math.sin(e.f)*3,e.z+Math.cos(e.f)*3]);await p.waitForTimeout(2500);await bild(n);}
}
console.log('Fehler',err.length);await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
