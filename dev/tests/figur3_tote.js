// node -r ./cloud.js figur3_tote.js <marke> – Gefallene nah (eben und am Hang) und Stehende in Ruhe
const {chromium}=require('playwright');const M=process.argv[2]||'n',PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 for(const gel of ['plain','mountain']){
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&klima=gemaessigt&saat=5&gel=${gel}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
  const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>{SCHLACHT.kamera(a,e,d,x,z);},[a,e,d,x,z]);await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/bild_t_${M}_${gel}_${n}.png`,timeout:200000});};
  const u=await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(4,1/20);const u=SCHLACHT.units.find(v=>v.side===0&&!v.fern&&!v.reit);return{x:u.cx,z:u.cz,f:u.f,ids:u.occ.slice()};});
  const fx=Math.sin(u.f),fz=Math.cos(u.f);
  await bild('ruhe',u.f,.3,11,u.x,u.z);
  await p.evaluate(ids=>{SCHLACHT.units.forEach(v=>{if(v.side!==0){v.reit=false;v.charge=0;}});ids.forEach((id,k)=>{if(id>=0&&k%2===0)SCHLACHT.stirb(id);});SCHLACHT.rechne(4,1/20);},u.ids);await p.waitForTimeout(4000);
  await bild('tote',u.f+.5,.55,10,u.x,u.z);await bild('tote_flach',u.f+1.6,.14,8,u.x+fx,u.z+fz);
 }
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
