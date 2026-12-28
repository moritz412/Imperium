// node -r ./cloud.js stadtzustand_bild.js <zustand|bau|start> – Bilder der Zustände beim Besuch (ruhe|hunger|fest|unruhe|bau), dazu die Ankunft. /tmp/bild_z_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,z=process.argv[2]||'hunger';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.stack);});await p.route(/fonts\.g/,r=>r.abort());p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('KONSOLE',m.text().slice(0,300));});
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`+(z==='bau'?'&geruest=markt,handwerk,heer,geist':z==='klein'?'&stand=klein':'&stimmung='+z).replace('&stand=klein','&x=1'));
await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none'||/Fehler/.test((document.getElementById('ladez')||{}).textContent),null,{polling:1000,timeout:300000}).catch(()=>{});
console.log('LADEN',await p.evaluate(()=>(document.getElementById('ladez')||{}).textContent));
const bild=async n=>{await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n<10?requestAnimationFrame(f):r();requestAnimationFrame(f);}));await p.screenshot({path:`/tmp/bild_z_${z}_${n}.png`,timeout:180000});console.log('Bild',n);};
await p.evaluate(()=>STADTBESUCH.lauf(100,.05));await bild('a_ankunft');
if(z==='bau')for(const q of['markt','handwerk','heer','geist']){await p.evaluate(q=>{STADTBESUCH.schau(q);STADTBESUCH.lauf(20,.05);},q);await bild('b_'+q);}
else{await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.stelle(s.cx+3,s.cz+s.PR*.7,Math.PI);STADTBESUCH.lauf(60,.05);});await bild('b_forum');
  if(z==='unruhe'){await p.evaluate(()=>{const B=STADTBESUCH.stand.brand,g=STADTBESUCH.hoeheGrund;STADTBESUCH.schau({p:[B.x+9,g+5,B.z+11],l:[B.x,g+1.5,B.z],fov:52});STADTBESUCH.lauf(20,.05);});await bild('c_feuer');}
  if(z==='hunger'){await p.evaluate(()=>{const S=STADTBESUCH.stand.schlange;const m=[S.x+S.dx*5,S.z+S.dz*5],g=STADTBESUCH.hoeheGrund;STADTBESUCH.schau({p:[m[0]+S.dz*9+S.dx*5,g+6,m[1]-S.dx*9+S.dz*5],l:[m[0],g+1,m[1]],fov:50});STADTBESUCH.lauf(20,.05);});await bild('c_schlange');}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.schau(null);STADTBESUCH.setze({x:s.cx,z:s.cz,yaw:Math.PI*.82,h:.36});STADTBESUCH.lauf(20,.05);});await bild('d_oben');}
console.log('Fehler',err.length);await b.close();})();
