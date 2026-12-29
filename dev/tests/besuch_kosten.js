// node -r ./cloud.js besuch_kosten.js – Bildkosten im Besuch (Software-Grafik, nur zum Vergleich untereinander): Millisekunden je Bild, Zeichenaufrufe, Dreiecke. HTML=<Datei> misst eine andere Seite.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch();for(const[n,q]of[['foto','&foto=1'],['ohne Foto','&foto=0'],['mittel','&g=mittel'],['niedrig','&g=niedrig']]){const p=await b.newPage({viewport:{width:800,height:560}});p.setDefaultTimeout(600000);await p.route(/fonts\.g/,r=>r.abort());
if(process.env.HTML)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:process.env.HTML,contentType:'text/html'}));
try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross${q}`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none');await p.waitForTimeout(4000);
const r=await p.evaluate(()=>new Promise(f=>{const T=[];let a=performance.now(),k=0;const s=()=>{const t=performance.now();T.push(t-a);a=t;if(++k<14)requestAnimationFrame(s);else{T.sort((x,y)=>x-y);f(Math.round(T[7]));}};requestAnimationFrame(s);}));
console.log(n.padEnd(12),r,'ms je Bild');}catch(e){console.log(n,'FEHLER',String(e.message).slice(0,100));}await p.close();}await b.close();})();
