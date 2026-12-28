// node -r ./cloud.js stadtviertel_bilder.js <viertel> – Standbilder für das Baumenü aus dem eigenen Stadtkern (Rom, Antike):
// Stufe 0, I und II/III in beiden Richtungen, je mit Mauer und als offene Stadt (…o), fester Blick je Viertel, ohne Oberfläche.
// Schreibt bild_vr_rom_<viertel>_<stand>.jpg nach $AUS (sonst /tmp). Alles in einem Befehl samt webp und OFF_MAN: python3 dev/tools/stadtbilder.py
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,q=process.argv[2]||'markt',AUS=process.env.AUS||'/tmp';
const STAENDE=[['0',0,'0'],['1',1,'0'],['2a',2,'a'],['2b',2,'b'],['3a',3,'a'],['3b',3,'b']];
(async()=>{const b=await chromium.launch();let fehler=0;for(const[m,o]of[['',''],['o','&mauer=0']])for(const[n0,s,ri]of STAENDE){const n=n0+m,p=await b.newPage({viewport:{width:1024,height:715}});p.setDefaultTimeout(600000);p.on('pageerror',e=>{fehler++;console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&blick=${q}&stufe=${s}&richtung=${ri}&ohne=1&leute=1&g=hoch${o}`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});
  await p.evaluate(()=>{STADTBESUCH.lauf(100,.05);return new Promise(r=>{let n=0;const f=()=>++n<14?requestAnimationFrame(f):r();requestAnimationFrame(f);});});
  await p.screenshot({path:`${AUS}/bild_vr_rom_${q}_${n}.jpg`,type:'jpeg',quality:95,timeout:180000});console.log('Bild',q,n);await p.close();}
console.log('Fehler',fehler);await b.close();})();
