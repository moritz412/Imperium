// node -r ./cloud.js be_gleich_t.js – der Pferdeabstand ist nur Bild: mit und ohne (?pferde=alt) müssen Kampfregeln Mann für Mann gleich ausgehen (Bildschleife angehalten, feste Saat)
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const u=(s,rolle,x,z)=>({s,volk:s?'arverner':'rom',kultur:s?'keltisch':'latein',rolle,epoche:0,x,z});
const E=[u(0,'cav',-40,0),u(0,'cav',40,0),u(0,'cav',0,-40),u(0,'cav',0,40),u(1,'sword',0,0)];
(async()=>{const b=await chromium.launch(),R=[];
for(const q of['','&pferde=alt']){const p=await b.newPage({viewport:{width:640,height:400}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&acker=0&wald=0${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});await p.waitForTimeout(1500);
R.push(await p.evaluate(async g=>{let z=7;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const S=SCHLACHT;S.neu();await S.gefecht({id:'g',n:'g',seiten:['A','B'],text:'',umgebung:'keine',einheiten:g});S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S.pause(true);
  for(const v of S.units){const w=S.units.find(w=>w.side!==v.side);if(w)S.angriff(v.i,w.i);}
  const out=[];for(let k=1;k<=900&&S.phase==='schlacht';k++){S.rechne(.05,1/20);S._gf();if(k%100===0){let h=0;for(const v of S.units)for(const i of v.occ)if(i>=0){const m=S.soldat(i);h+=m.x*3.1+m.z*7.7+m.hp*13;}out.push(S.units.map(v=>v.strength).join('/')+' '+h.toFixed(2));}}return out;},E));await p.close();}
const gleich=JSON.stringify(R[0])===JSON.stringify(R[1]);console.log('neu',JSON.stringify(R[0]));console.log('alt',JSON.stringify(R[1]));console.log(gleich?'PASS':'FAIL','Pferdeabstand ändert die Schlacht nicht');await b.close();process.exit(gleich?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,400));process.exit(1);});
