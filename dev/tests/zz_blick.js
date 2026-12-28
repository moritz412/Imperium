// node -r ./cloud.js zz_blick.js <tag> – Startblick beim Stadtsturm (3 Größen) und Gedränge an der Burgbrücke
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,TAG=process.argv[2]||'vorher',WAS=process.argv[3]||'alle';
(async()=>{const b=await chromium.launch(),errs=[];
const seite=async q=>{const p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(12000);return p;};
if(WAS!=='bruecke')for(const r of[1,2,3]){const p=await seite(`&mauer=2,2,stein,0,sturm&ring=${r}&orte=1&art=1&saat=5`);await p.screenshot({path:`/tmp/bild_st${r}_${TAG}.png`,timeout:600000});
 console.log('ring',r,JSON.stringify(await p.evaluate(()=>{const S=SCHLACHT;return{u:S.units.map(u=>[u.side,Math.round(u.cx),Math.round(u.cz)]),q:S.sturm&&S.sturm.q.map(q=>[Math.round(q.x),Math.round(q.z),q.k])}})));await p.close();}
if(WAS!=='start'){const p=await seite('&burg=2&art=castello&saat=1&bsaat=3');
 await p.evaluate(()=>{window.requestAnimationFrame0=requestAnimationFrame;const S=SCHLACHT;S.kiSeiten(true,true);S.start();S.pause(true);});
 let t=0;for(const bis of[60,110,170]){const z=await p.evaluate(d=>{const S=SCHLACHT;S.rechne(d,1/20);const o=S._bu;return{n:S.units.filter(u=>u.engaged).length,u:S.units.map(u=>[u.side,...o.toB(u.cx,u.cz).map(v=>Math.round(v)),+!!u.engaged])};},bis-t);t=bis;console.log('t',bis,JSON.stringify(z));
  await p.evaluate(()=>{const S=SCHLACHT,o=S._bu,v=o.toW(30,0),f=o.toW(40,0),az=Math.atan2(f[0]-v[0],f[1]-v[1]);S.kamera(az+.5,.75,110,v[0],v[1]);});await p.waitForTimeout(8000);await p.screenshot({path:`/tmp/bild_br${bis}_${TAG}.png`,timeout:600000});
  console.log('wappen',JSON.stringify(await p.evaluate(()=>{const S=SCHLACHT,L=[...document.querySelectorAll('#esch .bnr.eng, .bnr.eng')].filter(e=>e.style.display!=='none'),eig=L.filter(e=>!e.classList.contains('s1'));const aus={eng:L.length,eigene:eig.length};
    if(eig.length){const r=eig[0].getBoundingClientRect();S.waehle(-1);S._tippen(r.left+r.width/2+14,r.top+r.height/2);aus.breite=Math.round(r.width);aus.nachTipp=S.auswahl;}return aus;})));}
 await p.close();}
console.log('fehler',errs.slice(0,4));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
