// node -r ./cloud.js streifen_bild.js – Fehlersuche: gestreifter Schatten unter Büschen (29.12.); gleiche Stelle mit verschiedenen Schaltern
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:640},deviceScaleFactor:1});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&saat=5&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2500);await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
const bild=async n=>{await p.evaluate(()=>new Promise(r=>{let k=0;const f=()=>++k>6?r():requestAnimationFrame(f);f();}));await p.screenshot({path:`/tmp/bild_streif_${n}.png`,timeout:300000});};
for(const[n,q]of[['kraut',1],['strauch',0]]){
 console.log(n,JSON.stringify(await p.evaluate(q=>{const Z=SCHLACHT._szene;let A;if(q){const K=Z.KRAM[1];A=[K.m.instanceMatrix.array,K.n];}else{const L=Z.LODV.find(l=>l.t==='busch');A=[L.M,L.n];}
  let bx=0,bz=0,bd=1e9;for(let i=0;i<A[1];i++){const x=A[0][i*16+12],z=A[0][i*16+14],d=Math.hypot(x,z);if(d>8&&d<bd){bd=d;bx=x;bz=z;}}SCHLACHT.kamera(.7,.5,6,bx,bz);return[bx,bz,A[1]];},q)));
 await bild(n+'0_an');await p.evaluate(()=>{for(const l of SCHLACHT._szene.LODV)if(l.t==='busch')for(const o of[l.sch,l.st2].filter(Boolean)){o.__v=o.castShadow;o.castShadow=false;}});await bild(n+'1_ohneSchattenkarte');
 await p.evaluate(()=>{for(const l of SCHLACHT._szene.LODV)if(l.t==='busch')for(const o of l.near.concat(l.far)){o.castShadow=false;}});await bild(n+'2_ohneBuschschatten');
 await p.evaluate(()=>{SCHLACHT._szene.renderer.shadowMap.enabled;SCHLACHT._szene.scene.traverse(o=>{if(o.castShadow)o.castShadow=false;});});await bild(n+'3_ohneSchatten');
 if(n==='kraut')await p.evaluate(()=>{for(const l of SCHLACHT._szene.LODV)for(const o of l.near.concat(l.far,l.sch||[]))o.castShadow=true;});}
await b.close();console.log('fertig');})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
