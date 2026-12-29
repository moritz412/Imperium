// Bildkosten des neuen Lichts (Software-Grafik, nur untereinander vergleichbar): node -r ./cloud.js licht_kosten.js <szene> <stufe> [alt.html]
// Millisekunden je Bild (Median), je Variante abwechselnd gemessen. szene: feld | sturm | forum
const path=require('path'),{chromium}=require('playwright');const PORT=process.env.PORT||8772,SZ=process.argv[2]||'feld',G=process.argv[3]||'hoch',ALT=process.argv[4];
const Q={feld:'gel=plain&klima=gemaessigt&saat=8&tz=1&wald=.5&acker=.8',sturm:'gel=plain&klima=mittelmeer&mauer=2,0,stein,0,sturm&ring=3&saat=5&tz=1',forum:'besuch=rom&stand=gross'}[SZ];
const V=[['v486',ALT?'':'&licht=v486',ALT],['neu','']];if(G==='hoch')V.push(['neu ohne AO','&ao=0'],['neu ohne HDR','&hdr=0'],['neu ohne Wolken/Dunst','&wolken=0&dunst=0']);
if(process.env.OHNE){V.splice(2);for(const t of process.env.OHNE.split(','))V.push(['neu ohne '+t,'&'+t+'=0']);}   // Zerlegung: OHNE=ao,fest,boden
const[BR,HO]=(process.env.GROESSE||'800x560').split('x').map(Number);
(async()=>{const b=await chromium.launch(),E={};
for(let lauf=0;lauf<2;lauf++)for(const[n,z,alt]of V){const p=await b.newPage({viewport:{width:BR,height:HO}});p.setDefaultTimeout(900000);await p.route(/fonts\.g/,r=>r.abort());if(alt)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:path.resolve(__dirname,alt),contentType:'text/html'}));
  try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${G}&${Q}${z}`);
    if(SZ==='forum')await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none');
    else{await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');if(SZ==='feld')await p.evaluate(()=>SCHLACHT.kamera(3.75,.58,108,20,-24));}
    await p.waitForTimeout(3000);
    const r=await p.evaluate(()=>new Promise(f=>{if(window.SCHLACHT&&SCHLACHT.bildFest)SCHLACHT.bildFest();const T=[];let a=performance.now(),k=0;const s=()=>{const t=performance.now();T.push(t-a);a=t;if(++k<16)requestAnimationFrame(s);else{T.splice(0,2);T.sort((x,y)=>x-y);f({ms:Math.round(T[7]),i:window.SCHLACHT&&SCHLACHT.licht});}};requestAnimationFrame(s);}));
    (E[n]=E[n]||[]).push(r.ms);console.log('LAUF',SZ,G,n,r.ms,'ms',JSON.stringify(r.i));
  }catch(e){console.log('FEHLER',n,String(e.message).slice(0,200));}await p.close();}
const m=a=>a.reduce((x,y)=>x+y,0)/a.length;for(const n in E)console.log('MESS',SZ,G,n.padEnd(24),Math.round(m(E[n])),'ms',E.v486?((m(E[n])/m(E.v486)-1)*100).toFixed(1)+' %':'');await b.close();})();
