// node -r ./cloud.js ruestung_perf.js <vergleichsseite> – Bilder je Sekunde (Software-Grafik, nur Verhältnis!) neu gegen Vergleichsstand, nah und fern,
// abwechselnd auf demselben Rechner; dazu Zeichenaufrufe, Dreiecke, Texturen. Die Vergleichsseite liegt neben schlacht_spiel.html in dev/proto.
const {chromium}=require('playwright'),PORT=process.env.PORT||8772,ALT=process.argv[2]||'ru_basis.html';
(async()=>{const b=await chromium.launch();const R={};
 for(const runde of[0,1])for(const [n,seite] of[['alt',ALT],['neu','schlacht_spiel.html']]){
  const c=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:1.5}),p=await c.newPage();p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))err.push(m.text().slice(0,300));});await p.route(/fonts\.g/,r=>r.abort());
  const t0=Date.now();await p.goto(`http://localhost:${PORT}/dev/proto/${seite}?g=mittel&saat=5&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');const lad=(Date.now()-t0)/1000;
  await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(3,1/20);SCHLACHT.pause(true);});
  for(const [sicht,d,el] of[['nah',5,.35],['mittel',11,.5],['fern',60,.6]]){
   await p.evaluate(([d,el])=>{const u=SCHLACHT.units.find(v=>v.side===0&&!v.fern&&!v.reit);SCHLACHT.kamera(u.f+2.6,el,d,u.cx,u.cz);},[d,el]);await p.waitForTimeout(5000);
   const ms=await p.evaluate(()=>new Promise(ok=>{let n=-1,t0=0;const f=t=>{if(n<0)t0=t;n++;if(t-t0>30000&&n>=4)return ok((t-t0)/n);requestAnimationFrame(f);};requestAnimationFrame(f);}));
   const z=await p.evaluate(()=>SCHLACHT.zeichnen);(R[n+' '+sicht]=R[n+' '+sicht]||[]).push(Math.round(ms));console.log(runde,n,sicht,'ms/Bild',Math.round(ms),JSON.stringify(z),'Laden s',lad,err.slice(0,2).join(';'));}
  await c.close();}
 console.log(JSON.stringify(R));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
