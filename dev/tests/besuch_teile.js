// node -r ./cloud.js besuch_teile.js – wie besuch_kosten.js, aber je ein Teil weggelassen (?k=…); Zahlen nur untereinander vergleichbar (Software-Grafik).
// Vergleichsseiten: VGL="name=datei,name=datei"
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const L=(process.env.FAELLE||'voll:,ohne_env:env,ohne_fuell:fuell,ohne_kuppel:kuppel,ohne_strasse:strasse,ohne_shader:shader,ohne_fein:fein,ohne_leben:leben').split(',').map(s=>s.split(':'));
const V=(process.env.VGL||'').split(',').filter(Boolean).map(s=>s.split('='));
(async()=>{const b=await chromium.launch();
const mess=async(n,q,html)=>{const p=await b.newPage({viewport:{width:800,height:560}});p.setDefaultTimeout(600000);await p.route(/fonts\.g/,r=>r.abort());
  if(html)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:html,contentType:'text/html'}));
  try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross${q}`);await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none');await p.waitForTimeout(4000);
    const r=await p.evaluate(()=>new Promise(f=>{const T=[];let a=performance.now(),k=0;const s=()=>{const t=performance.now();T.push(t-a);a=t;if(++k<14)requestAnimationFrame(s);else{T.sort((x,y)=>x-y);
      const I=SCHLACHT._gl.info;requestAnimationFrame(()=>{I.autoReset=false;I.reset();requestAnimationFrame(()=>{const o=[Math.round(T[7]),I.render.calls,I.render.triangles];I.autoReset=true;f(o);});});}};requestAnimationFrame(s);}));
    console.log(n.padEnd(14),r[0],'ms |',r[1],'Aufrufe |',r[2],'Dreiecke');}catch(e){console.log(n,'FEHLER',String(e.message).slice(0,100));}await p.close();};
for(const[n,h]of V)await mess(n,'',h);
for(const[n,k]of L)await mess(n,k&&k[0]==='&'?k:(k?'&k='+k:''));
await b.close();})();
