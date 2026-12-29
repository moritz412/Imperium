// node -r ./cloud.js sprenkel_bild.js <marke> – Haut und Beine ganz nah in Stufe hoch (29.12.: helle Punkte an den Kanten der Texturstücke)
const {chromium}=require('playwright');const M=process.argv[2]||'n';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:1});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('FEHLER',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text().slice(0,400));});await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${process.env.PORT||8772}/dev/proto/schlacht_spiel.html?g=hoch&gel=plain`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await p.evaluate(()=>{SCHLACHT.neu();SCHLACHT.gefecht({id:'s',n:'s',seiten:['A','B'],text:'',einheiten:[{s:0,volk:'arverner',kultur:'keltisch',rolle:'spear',epoche:0,x:-20,z:-10},{s:0,volk:'karthago',kultur:'punisch',rolle:'missile',variante:'balear',epoche:0,x:20,z:-10},{s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:0,z:90}]});});
await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length===3);await p.waitForTimeout(1500);
for(const[k,x]of[['kelt',-20],['schleuder',20]]){await p.evaluate(x=>SCHLACHT.kamera(0,.12,7,x,-6),x);await p.waitForTimeout(12000);await p.screenshot({path:`/tmp/bild_${M}_${k}.png`,timeout:300000});console.log('Bild',k);}
await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,300));process.exit(1);});
