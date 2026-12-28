// node -r ./cloud.js spur_bild.js <name> – Trittspuren: Reiter und Fußvolk ziehen quer übers Feld, ein Gefecht. HTML=<Datei> nimmt eine andere gebaute Seite (Vorher-Vergleich).
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,N=process.argv[2]||'neu';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
if(process.env.HTML)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:process.env.HTML,contentType:'text/html'}));
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?gel=plain&gsaat=7&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
const z=await p.evaluate(async()=>{let q=9;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const S=SCHLACHT,E=(s,rolle,x,z)=>({s,volk:s?'karthago':'rom',kultur:s?'punisch':'latein',rolle,epoche:0,x,z});S.neu&&S.phase!=='aufstellung'&&S.neu();
 await S.gefecht({id:'spur',n:'Spur',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[E(0,'cav',-60,-30),E(0,'cav',-60,-10),E(0,'sword',-20,-50),E(0,'sword',20,0),E(1,'sword',20,14),E(1,'missile',150,140)]});
 S.kiSeiten(false,false);S.start();S.pause(true);S.befehl(0,50,-34,true);S.befehl(1,50,-14,true);S.befehl(2,-20,40,false);S.angriff(3,4);return S.units.map(u=>u.name);});console.log(z.join(', '));
// Spuren entstehen in der Zeichenschleife: abwechselnd rechnen und Bilder zeichnen lassen
for(let i=0;i<44;i++){await p.evaluate(()=>{SCHLACHT.rechne(.6,1/20);SCHLACHT.pause(false);});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
await p.evaluate(()=>SCHLACHT.pause(true));
for(const[n,k]of[['weit',[.5,.62,95,0,-10]],['nah',[.5,.45,42,20,-24]]]){await p.evaluate(k=>SCHLACHT.kamera(...k),k);await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/bild_spur_${N}_${n}.png`,timeout:300000});}
await b.close();console.log('FERTIG');})();
