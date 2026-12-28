// node -r ./cloud.js besuch_bild.js <stand> [qualitaet] – Bilder der Besuchsstadt: Straßenhöhe an verschiedenen Orten, Übergang, Luft. Bilder nach /tmp/bild_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,stand=process.argv[2]||'gross',G=process.argv[3]||'hoch';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.stack);if(err.length===1)setTimeout(async()=>{if(!ok){await b.close();process.exit(1);}},30000);});let ok=false;p.on('console',m=>{if(m.type()==='error')console.log('konsole',m.text());if(/TypeError|ReferenceError/.test(m.text())){err.push(m.text());setTimeout(async()=>{if(!ok){await b.close();process.exit(1);}},30000);}});await p.route(/fonts\.g/,r=>r.abort());
const t0=Date.now();await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=${stand}&g=${G}`);
await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000}).catch(async e=>{console.log('Laden gescheitert',err[0]);await b.close();process.exit(1);});p.setDefaultTimeout(240000);ok=true;console.log('geladen s',(Date.now()-t0)/1000);
const st=await p.evaluate(()=>STADTBESUCH.stand);console.log(JSON.stringify({info:st.info,cx:st.cx,cz:st.cz,PR:st.PR,stra:st.stra,rmax:st.rmax,haeuser:st.haeuser.length,plots:st.plots}));
const bild=async n=>{await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n<9?requestAnimationFrame(f):r();requestAnimationFrame(f);}));await p.screenshot({path:`/tmp/bild_${stand}_${n}.png`,timeout:180000});console.log('Bild',n,JSON.stringify(await p.evaluate(()=>({z:STADTBESUCH.zustand,d:SCHLACHT.zeichnen}))));};
await bild('a_start');
for(const q of['markt','geist','heer','handwerk','curia','amphi','aquae']){const n=await p.evaluate(q=>STADTBESUCH.zuBau(q,q==='amphi'?20:10,3),q);if(n&&st.info.some(i=>i.q===q))await bild('b_'+q);}
await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz+s.PR*.6,yaw:Math.PI,h:0,pitch:.02});});await bild('c_forum');
await p.evaluate(()=>{const s=STADTBESUCH.stand,a=s.stra[1],q=s.PR+30;STADTBESUCH.setze({x:s.cx+Math.sin(a)*q,z:s.cz-Math.cos(a)*q,yaw:-a,h:0,pitch:.02});});await bild('c_strasse');
for(const h of[.35,.62,.95]){await p.evaluate(h=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz,yaw:Math.PI*.82,h});},h);await bild('d_luft'+Math.round(h*100));}
console.log('Fehler',err.length);await b.close();})();
