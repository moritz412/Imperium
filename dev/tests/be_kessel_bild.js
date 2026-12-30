// node -r ./cloud.js be_kessel_bild.js <marke> – Reiter dicht im Kessel: Bilder /tmp/bild_<marke>_<fall>_<ansicht>.jpg
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,M=process.argv[2]||'vor';
const u=(s,rolle,x,z,o)=>Object.assign({s,volk:s?'arverner':'rom',kultur:s?'keltisch':'latein',rolle,epoche:0,x,z},o||{});
const F={kessel:[u(0,'cav',-9,0),u(0,'cav',9,0),u(1,'sword',0,20),u(1,'sword',0,-20),u(1,'sword',30,0),u(1,'sword',-30,0)],
  umstellt:[u(0,'cav',-40,0),u(0,'cav',40,0),u(0,'cav',0,-40),u(0,'cav',0,40),u(1,'sword',0,0)]};
(async()=>{const b=await chromium.launch();for(const[n,E]of Object.entries(F)){const p=await b.newPage({viewport:{width:1000,height:700}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&acker=0&wald=0`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await p.evaluate(g=>{let z=7;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};SCHLACHT.neu();return SCHLACHT.gefecht({id:'k',n:'k',seiten:['A','B'],text:'',umgebung:'keine',einheiten:g});},E);
await p.waitForFunction(k=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length===k,E.length);await p.waitForTimeout(800);
await p.addStyleTag({content:'#esch>*:not(canvas),#banner,#oben,#karten,#ordn,#spalte{visibility:hidden!important}canvas{visibility:visible!important}'});
const q=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S.pause(true);
  for(const v of S.units){const g=S.units.find(w=>w.side!==v.side&&Math.hypot(w.cx-v.cx,w.cz-v.cz)<60);if(g)S.angriff(v.i,g.i);}
  for(let k=0;k<500&&S.phase==='schlacht';k++){S.rechne(.05,1/20);S._gf();}
  const R=S.units.filter(v=>v.def.reit&&v.strength>0),v=R[0]||S.units[0];return{x:v.mx,z:v.mz,s:S.units.map(v=>v.strength)};});
console.log(n,JSON.stringify(q));
for(const[a,el,d]of[['schraeg',.55,26],['oben',1.3,32]]){await p.evaluate(a=>SCHLACHT.kamera(...a),[.6,el,d,q.x,q.z]);await p.waitForTimeout(7000);await p.screenshot({path:`/tmp/bild_${M}_${n}_${a}.jpg`,type:'jpeg',quality:85});}
await p.close();}await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,400));process.exit(1);});
