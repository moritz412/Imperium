// Ansichten und Kennzahlen je Bauweise: node -r ./cloud.js burg_bild.js <art,art,…> [stufe]. Bilder /tmp/bild_<art>_<ansicht>.png
const {chromium}=require('playwright');const PORT=process.env.PORT||'8772',ARTEN=(process.argv[2]||'hoehe').split(','),ST=+process.argv[3]||2;
(async()=>{const b=await chromium.launch(),errs=[];
 for(const art of ARTEN){const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(art+': '+e.message));p.on('console',m=>{if(m.type()==='error'||/THREE|WebGL/.test(m.text()))console.log('K',m.text().slice(0,400));});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&saat=1&burg=${ST}&art=${art}&bsaat=3`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(8000);
  const z=await p.evaluate(()=>{const o=SCHLACHT._bu,R=o.R;let by=0,netze=0;const G=new Set();o.gruppe.traverse(m=>{if(!m.isMesh)return;netze++;const g=m.geometry;if(G.has(g))return;G.add(g);for(const k in g.attributes)by+=g.attributes[k].array.byteLength;if(g.index)by+=g.index.array.byteLength;});return{dreiecke:Math.round(R.dreiecke),MB:+(by/1048576).toFixed(1),netze,ms:R.ms,knoten:[o.lauf(0),o.lauf(1),o.lauf(2)],L:SCHLACHT._wa.L.map(q=>[q.id,q.ring,+!!q.wehr,+!!q.stelle])};});
  console.log('ZAHL '+art+' '+JSON.stringify(z));
  await p.screenshot({path:`/tmp/bild_${art}_start.png`,timeout:120000});
  await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
  /* Ansichten: [Name, Drehung zur Angriffsrichtung, Neigung, Abstand, Burg-x, Burg-z] */
  for(const[n,da,el,d,bx,bz]of[['oben',0,1.35,230,-12,0],['front',0,.42,135,6,0],['schraeg',.75,.55,170,-14,0],['tor',.35,.2,48,30,6],['hof',-.5,.62,70,-20,0],['hinten',2.5,.4,150,-30,0]]){
   await p.evaluate(([da,el,d,bx,bz])=>{const o=SCHLACHT._bu,a=o.toW(bx,bz),f=o.toW(bx+10,bz),az=Math.atan2(f[0]-a[0],f[1]-a[1])+da;SCHLACHT.kamera(az,el,d,a[0],a[1]);},[da,el,d,bx,bz]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_${art}_${n}.png`,timeout:120000});}
  await p.close();}
 console.log(errs.length?'FEHLER '+JSON.stringify(errs.slice(0,4)):'keine Seitenfehler');await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
