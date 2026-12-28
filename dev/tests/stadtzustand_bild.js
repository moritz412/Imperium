// node -r ./cloud.js stadtzustand_bild.js <zustand|bau|start> – Bilder der Zustände beim Besuch (ruhe|hunger|fest|unruhe|bau), dazu die Ankunft. /tmp/bild_z_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,z=process.argv[2]||'hunger';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.stack);});await p.route(/fonts\.g/,r=>r.abort());p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('KONSOLE',m.text().slice(0,300));});
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`+(z==='bau'?'&geruest=markt,handwerk,heer,geist':z==='klein'?'&stand=klein':z==='offen'?'&mauer=0':z==='regen'?'&wetter=regen':'&stimmung='+z).replace('&stand=klein','&x=1'));
await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none'||/Fehler/.test((document.getElementById('ladez')||{}).textContent),null,{polling:1000,timeout:300000}).catch(()=>{});
console.log('LADEN',await p.evaluate(()=>(document.getElementById('ladez')||{}).textContent));
const bild=async n=>{await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n<10?requestAnimationFrame(f):r();requestAnimationFrame(f);}));await p.screenshot({path:`/tmp/bild_z_${z}_${n}.png`,timeout:180000});console.log('Bild',n);};
await p.evaluate(()=>STADTBESUCH.lauf(100,.05));await bild('a_ankunft');
if(z==='bau')for(const q of['markt','handwerk','heer','geist']){await p.evaluate(q=>{STADTBESUCH.schau(q);STADTBESUCH.lauf(20,.05);},q);await bild('b_'+q);}
else if(z==='offen'){for(const[n,h]of[['b_rand',.5],['c_hoch',.85]]){await p.evaluate(h=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz+s.PR,yaw:0,h});},h);await bild(n);}
  await p.evaluate(()=>{const s=STADTBESUCH.stand,a=s.stra[0];const c=s.cx,d=s.cz,w=s.rmax;const V=[Math.sin(a),Math.cos(a)];STADTBESUCH.schau({p:[c+V[0]*w*1.05+14,STADTBESUCH.hoeheGrund+22,d+V[1]*w*1.05+14],l:[c+V[0]*w*.7,STADTBESUCH.hoeheGrund,d+V[1]*w*.7],fov:55});});await bild('d_tor');}
  else if(z==='regen'){await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz,yaw:Math.PI*.82,h:.36});});await bild('b_oben');await p.evaluate(()=>STADTBESUCH.schau('curia'));await bild('c_dach');}
  else{await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.stelle(s.cx+3,s.cz+s.PR*.7,Math.PI);STADTBESUCH.lauf(60,.05);});await bild('b_forum');
  if(z==='unruhe'){await p.evaluate(()=>{const B=STADTBESUCH.stand.brand,g=STADTBESUCH.hoeheGrund;STADTBESUCH.schau({p:[B.x+9,g+5,B.z+11],l:[B.x,g+1.5,B.z],fov:52});STADTBESUCH.lauf(20,.05);});await bild('c_feuer');}
  if(z==='hunger'){await p.evaluate(()=>{const R=STADTBESUCH.leute.filter(o=>o.reihe),S=STADTBESUCH.stand.schlange,g=STADTBESUCH.hoeheGrund;if(!S||!R.length){console.log('KONSOLE keine Schlange',!!S,R.length);return;}
    const mx=R.reduce((s,o)=>s+o.x,0)/R.length,mz=R.reduce((s,o)=>s+o.z,0)/R.length,A=R[0],B=R[R.length-1],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1;let nx=-dz/l,nz=dx/l;const c=STADTBESUCH.stand;if(nx*(c.cx-mx)+nz*(c.cz-mz)<0){nx=-nx;nz=-nz;}
    console.log('KONSOLE Schlange',R.length,JSON.stringify([S,[+A.x.toFixed(1),+A.z.toFixed(1)],[+B.x.toFixed(1),+B.z.toFixed(1)]]));STADTBESUCH.schau({p:[mx+nx*7,g+22,mz+nz*7],l:[mx,g+.8,mz],fov:50});STADTBESUCH.lauf(20,.05);});await bild('c_schlange');}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.schau(null);STADTBESUCH.setze({x:s.cx,z:s.cz,yaw:Math.PI*.82,h:.36});STADTBESUCH.lauf(20,.05);});await bild('d_oben');}
console.log('Fehler',err.length);await b.close();})();
