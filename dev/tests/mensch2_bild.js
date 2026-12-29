// node -r ./cloud.js mensch2_bild.js besuch|soldat <marke> [port] – Figurenvergleich vorher/nachher aus gleicher Kamera:
// je Trageart ein Bild, drei Personen, Forum, Straße, Umriss aus Spielentfernung, Bewegungsstreifen (6 Bilder je Gang), Soldaten im Stand und Marsch.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,SZ=process.argv[2]||'besuch',M=process.argv[3]||'n';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:1});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
const warte=n=>p.evaluate(n=>new Promise(r=>{let i=0;const f=()=>++i<n?requestAnimationFrame(f):r();requestAnimationFrame(f);}),n);
const bild=async(n,clip)=>{await warte(2);await p.screenshot(Object.assign({path:`/tmp/bild_${M}_${n}.png`,timeout:300000},clip?{clip}:{}));console.log('Bild',n);};
if(SZ==='tafel'){
  /* Umriss aus Spielentfernung: Blickrichtungen mit freier Sicht (keine Wand, kein Stand zwischen Kamera und Gruppe) */
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});await warte(2);
  const V=await p.evaluate(()=>{const A=STADTBESUCH,L=A.leute,aus=[];for(const a of L){const n=L.filter(o=>Math.hypot(o.x-a.x,o.z-a.z)<4).length;for(let i=0;i<16;i++){const w=i*Math.PI/8;let ok=true;for(let d=.6;ok&&d<11;d+=.4)for(const q of[-1.2,0,1.2])if(!A.frei(a.x+Math.sin(w)*d+Math.cos(w)*q*Math.min(1,d/3),a.z+Math.cos(w)*d-Math.sin(w)*q*Math.min(1,d/3)))ok=false;if(ok){aus.push({x:a.x,z:a.z,w,n});break;}}}
    aus.sort((u,v)=>v.n-u.n);const r=[];for(const q of aus)if(!r.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<8))r.push(q);return r.slice(0,3);});
  console.log('Blicke',JSON.stringify(V));let k=0;for(const q of V){await p.evaluate(v=>STADTBESUCH.setze(v),{x:q.x+Math.sin(q.w)*9,z:q.z+Math.cos(q.w)*9,yaw:q.w+Math.PI,h:0});await warte(3);await bild('tafel'+k++,{x:197,y:180,width:800,height:500});}
}else if(SZ==='besuch'){
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});await warte(2);
  const leute=()=>p.evaluate(()=>STADTBESUCH.leute);
  /* Richtung eines Gehenden aus zwei Zeitpunkten; Index bleibt je Person gleich */
  const gang=async i=>{const a=(await leute())[i];await p.evaluate(()=>STADTBESUCH.lauf(3,.05));const c=(await leute())[i];return{o:c,w:Math.atan2(c.x-a.x,c.z-a.z),weit:Math.hypot(c.x-a.x,c.z-a.z)};};
  const stell=(o,w,d,dreh)=>p.evaluate(v=>STADTBESUCH.setze(v),{x:o.x+Math.sin(w+dreh)*d,z:o.z+Math.cos(w+dreh)*d,yaw:w+dreh+Math.PI,h:0});
  const finde=async(kit,re)=>{const L=await leute(),alle=L.map((o,i)=>[o,i]).filter(([o])=>o.kit===kit&&o.art==='geht');return(alle.find(([o])=>re.test(o.clip)&&o.v>0)||alle.find(([o])=>o.v>0)||alle[0]||[])[1];};
  const TRAGEN=[['amphore','Z_traeger',/tragen/],['korb','Z_haendler',/korb/],['sack','Z_arbeiter',/tragen_schulter/],['joch','Z_mann',/joch/],['krug','Z_frau',/kopf/]];
  for(const[n,kit,re]of TRAGEN){const i=await finde(kit,re);if(i===undefined){console.log('niemand',n);continue;}const g=await gang(i);
    for(const[s,dreh]of[['vorn',.35],['seite',1.45]]){const o=(await leute())[i];await stell(o,g.w,3.3,dreh);await bild(`trag_${n}_${s}`,{x:347,y:60,width:500,height:720});}console.log('Trag',n,g.o.clip);}
  /* Bewegungsstreifen: sechs Bilder im Abstand von 0,2 s, Kamera seitlich mitgeführt */
  for(const[n,kit,re]of[['mann','Z_mann',/^gehen/],['alt','Z_alt',/gehen/],['frau','Z_frau',/^gehen/],['amphore','Z_traeger',/tragen/]]){const i=await finde(kit,re);if(i===undefined)continue;const g=await gang(i);
    for(let k=0;k<6;k++){const o=(await leute())[i];await stell(o,g.w,3.6,1.57);await bild(`streif_${n}_${k}`,{x:457,y:100,width:280,height:660});await p.evaluate(()=>STADTBESUCH.lauf(2,.05));}}
  /* Gruppen im Gespräch: drei Personen, und Umriss aus Spielentfernung */
  const L=await leute(),S=L.filter(a=>a.art==='steht'&&a.clip!=='arbeiten'&&!a.reihe);
  const gruppen=[];for(const a of S){const G=S.filter(o=>Math.hypot(o.x-a.x,o.z-a.z)<1.75);if(G.length<3)continue;const cx=G.reduce((s,o)=>s+o.x,0)/G.length,cz=G.reduce((s,o)=>s+o.z,0)/G.length;if(!gruppen.some(q=>Math.hypot(q.x-cx,q.z-cz)<2.5))gruppen.push({x:cx,z:cz});}
  let k=0;for(const G of gruppen.slice(0,2)){await stell(G,.9,3.4,0);await warte(3);await bild('drei'+k,{x:247,y:80,width:700,height:700});if(!k){for(let j=0;j<3;j++){await p.evaluate(()=>STADTBESUCH.lauf(40,.05));await bild('gespraech'+j,{x:247,y:80,width:700,height:700});}}
    await stell(G,.9,13,0);await bild('umriss'+k,{x:297,y:220,width:600,height:400});k++;}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.stelle(s.cx+3,s.cz+s.PR*.7,Math.PI);});await bild('forum');
  await p.evaluate(()=>{const s=STADTBESUCH.stand,a=s.stra[1],q=s.PR+30;STADTBESUCH.stelle(s.cx+Math.sin(a)*q,s.cz-Math.cos(a)*q,-a);});await bild('strasse');
  console.log('ZAHL',JSON.stringify(await p.evaluate(async()=>Object.assign({},await window.__zaehlen(),window.__speicher()))));
}else{
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&saat=5&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
  const U=()=>p.evaluate(()=>SCHLACHT.units.map(u=>({s:u.side,x:u.cx,z:u.cz,f:u.f,fern:!!u.fern,reit:!!u.reit,ele:!!u.ele})));
  const zeig=async(n,e,a,h,d)=>{await p.evaluate(([a,h,d,x,z])=>SCHLACHT.kamera(a,h,d,x,z),[e.f+a,h,d,e.x+Math.sin(e.f)*3,e.z+Math.cos(e.f)*3]);await p.waitForTimeout(2000);await bild(n);};
  const F=(await U()).map((e,i)=>Object.assign(e,{i})).filter(e=>!e.fern&&!e.reit&&!e.ele),u=F.find(e=>e.s===0),v=F.find(e=>e.s===1);
  await zeig('sold_nah',u,.5,.14,5);await zeig('sold_mittel',u,.35,.25,14);await zeig('feind_nah',v,-.3,.12,5);await zeig('feind_mittel',v,-.3,.25,14);
  await p.evaluate(()=>{SCHLACHT.start();SCHLACHT.kiSeiten(true,true);SCHLACHT.rechne(5,1/20);SCHLACHT.pause&&SCHLACHT.pause(true);});await p.waitForTimeout(800);
  const W=(await U()),m=W[v.i];await zeig('marsch_nah',m,1.2,.14,7);await zeig('marsch_mittel',m,1.0,.28,18);
}
console.log('Fehler',err.length);await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
