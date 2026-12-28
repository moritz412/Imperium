// node -r ./cloud.js animpruef_seite_t.js – Entwicklerseite dev/proto/animpruef.html: lädt, drei Ansichten, Übergang, Tabelle; Bilder nach /tmp/bild_ru_ap_*.png
const {chromium}=require('playwright'),PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/animpruef.html?${q}`);await p.waitForFunction(()=>window.BEREIT);await p.waitForTimeout(2500);};
 const bild=async n=>{await p.screenshot({path:`/tmp/bild_ru_ap_${n}.png`,timeout:200000});console.log('Bild',n,await p.evaluate(()=>PRUEF.zahl.replace(/\n/g,' | ')));};
 await lade('fig=A1_legion&clip=gehen&nach=laufen&dist=4');await bild('einzeln');await p.click('#los');await p.waitForTimeout(1500);await bild('uebergang');
 await lade('modus=reiter&fig=A1_eques&clip=galopp&dist=6');await bild('reiter');
 await lade('modus=reiter&fig=A1_eques&clip=trab&dist=6');await p.selectOption('#tier','K_kamel');await p.waitForTimeout(5000);await bild('kamel');
 await lade('modus=hundert&fig=A7_hoplit&dist=7');await bild('hundert');
 await lade('fig=G0_mann&clip=schieben&zeit=0&az=1.57&dist=4');await bild('schieben');
 await lade('fig=A1_legion&clip=jubeln&nach=stehen');await p.click('#alle');await p.waitForFunction(()=>window.TABELLE);await bild('tabelle');console.log(JSON.stringify(await p.evaluate(()=>TABELLE.map(r=>[r.mass,r.art,r.fall,Math.round(r.wert)]))));
 console.log('Fehler',JSON.stringify(err.slice(0,6)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
