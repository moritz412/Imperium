// node -r ./cloud.js mensch_bild.js besuch|soldat <marke> – Vergleichsbilder der Figuren (Köpfe, Gruppe, Straße; Soldaten nah). /tmp/bild_<marke>_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,SZ=process.argv[2]||'besuch',M=process.argv[3]||'n';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:1});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
const warte=n=>p.evaluate(n=>new Promise(r=>{let i=0;const f=()=>++i<n?requestAnimationFrame(f):r();requestAnimationFrame(f);}),n);
const bild=async(n,clip)=>{await warte(2);await p.screenshot(Object.assign({path:`/tmp/bild_${M}_${n}.png`,timeout:300000},clip?{clip}:{}));console.log('Bild',n);};
if(SZ==='niedrig'){
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=niedrig`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});await bild('niedrig');
  console.log('ZAHL',JSON.stringify(await p.evaluate(async()=>Object.assign({},await window.__zaehlen(),window.__speicher()))));
}else if(SZ==='besuch'){
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});await warte(2);
  const L=await p.evaluate(()=>STADTBESUCH.leute),S=L.filter(a=>a.art==='steht'&&a.clip!=='arbeiten');
  const blick=(a,d,dreh)=>{let n=null,m=1e9;for(const o of L){const r=Math.hypot(o.x-a.x,o.z-a.z);if(o!==a&&r<m&&o.art==='steht'){m=r;n=o;}}const w=Math.atan2(n.x-a.x,n.z-a.z)+dreh;return{x:a.x+Math.sin(w)*d,z:a.z+Math.cos(w)*d,yaw:w+Math.PI,h:0};};
  const stell=v=>p.evaluate(v=>STADTBESUCH.setze(v),v);
  /* Gesichter von vorn: Stehende im Gespraech (fest aufgestellt, vorher wie nachher gleich), Kamera in der Mitte ihrer Gruppe */
  const je={};let k=0;for(const a of S){if(k>=8||(je[a.kit]||0)>(a.kit==='Z_frau'?1:0))continue;const G=S.filter(o=>Math.hypot(o.x-a.x,o.z-a.z)<1.75);if(G.length<2)continue;
    const cx=G.reduce((s,o)=>s+o.x,0)/G.length,cz=G.reduce((s,o)=>s+o.z,0)/G.length,dx=cx-a.x,dz=cz-a.z,d=Math.hypot(dx,dz);if(d<.3)continue;
    const D=Math.max(.8,d);await stell({x:a.x+dx/d*D,z:a.z+dz/d*D,yaw:Math.atan2(-dx,-dz),h:0});await warte(2);
    const r=await p.evaluate(([x,z])=>STADTBESUCH.bildschirm(x,1.58,z),[a.x,a.z]);console.log('Kopf',a.kit,JSON.stringify(r.map(v=>Math.round(v))),JSON.stringify(await p.evaluate(()=>STADTBESUCH.zustand.hoehe)));
    je[a.kit]=(je[a.kit]||0)+1;await bild('kopf'+(k++)+'_'+a.kit,{x:447,y:Math.max(0,Math.min(490,Math.round(r[1])-130)),width:300,height:340});}
  const g=S.filter(a=>a.kit!=='Z_arbeiter');let i=0;for(const a of [g[0],g[9]]){await stell(blick(a,3.1,.9));await bild('drei'+(i++));}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.stelle(s.cx+3,s.cz+s.PR*.7,Math.PI);});await bild('forum');
  await p.evaluate(()=>{const s=STADTBESUCH.stand,a=s.stra[1],q=s.PR+30;STADTBESUCH.stelle(s.cx+Math.sin(a)*q,s.cz-Math.cos(a)*q,-a);});await bild('strasse');
  console.log('Kits',JSON.stringify(L.reduce((o,a)=>(o[a.kit]=(o[a.kit]||0)+1,o),{})));
  console.log('ZAHL',JSON.stringify(await p.evaluate(async()=>Object.assign({},await window.__zaehlen(),window.__speicher()))));
}else{
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&saat=5&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
  const U=await p.evaluate(()=>SCHLACHT.units.map(u=>({s:u.side,x:u.cx,z:u.cz,f:u.f,fern:!!u.fern,reit:!!u.reit,ele:!!u.ele})));
  const F=U.filter(e=>!e.fern&&!e.reit&&!e.ele),u=F.find(e=>e.s===0)||U[0],v=F.find(e=>e.s!==u.s);
  for(const[n,e,a,h,d]of[['sold_nah',u,.15,.12,4.5],['sold_drei',u,.5,.2,8],['feind_nah',v,-.2,.12,4.5]]){if(!e)continue;await p.evaluate(([a,h,d,x,z])=>SCHLACHT.kamera(a,h,d,x,z),[e.f+a,h,d,e.x+Math.sin(e.f)*3,e.z+Math.cos(e.f)*3]);await p.waitForTimeout(2500);await bild(n);}
}
console.log('Fehler',err.length);await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
