// node -r ./cloud.js streifen_bild.js – Fehlersuche: gestreifter Schatten unter Büschen (29.12.); gleiche Stelle mit verschiedenen Schaltern
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:800},deviceScaleFactor:1});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&saat=5&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2500);await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
await p.evaluate(()=>{SCHLACHT.start();SCHLACHT.kiSeiten(true,true);SCHLACHT.rechne(31,1/20);SCHLACHT.pause&&SCHLACHT.pause(true);});
await p.evaluate(()=>{const U=SCHLACHT.units.map(u=>({s:u.side,x:u.cx,z:u.cz,f:u.f,fern:!!u.fern,reit:!!u.reit})).filter(u=>!u.fern&&!u.reit);let best=null,bd=1e9;for(const u of U)for(const v of U)if(u.s!==v.s){const d=Math.hypot(u.x-v.x,u.z-v.z);if(d<bd){bd=d;best=u;}}const o=best;(window.__k=()=>SCHLACHT.kamera(o.f+Math.PI-.45,.07,3.4,o.x+Math.sin(o.f)*3.2,o.z+Math.cos(o.f)*3.2))();});for(let i=0;i<4;i++){await p.waitForTimeout(1500);await p.evaluate(()=>__k());}
await p.evaluate(()=>new Promise(r=>{let k=0;const f=()=>++k>12?r():requestAnimationFrame(f);f();}));await p.screenshot({path:'/tmp/bild_streif_0.png',timeout:300000});
const L=await p.evaluate(()=>{const{scene,renderer}=SCHLACHT._szene,A=[];let n=0;scene.traverseVisible(o=>{if(o.isMesh||o.isPoints||o.isSprite){o.userData.nr=n++;const g=o.geometry,m=o.material;A.push([o.userData.nr,o.type,o.isInstancedMesh?o.count:'',g.attributes.position.count,m.type,m.transparent?'transp':'',m.alphaTest||'',o.castShadow?'wirft':'',o.name].join(' '));}});return A;});
const teste=async(ids,schatten)=>p.evaluate(async([ids,sch])=>{const{scene}=SCHLACHT._szene,M=[];scene.traverse(o=>{if(ids.includes(o.userData.nr))M.push(o);});for(const o of M){if(sch){o.__c=o.castShadow;o.castShadow=false;}else{o.__p=o.parent;o.parent.remove(o);}}
  await new Promise(r=>{__k();let k=0;const f=()=>++k>4?r():requestAnimationFrame(f);f();});return M.length;},[ids,schatten]),
 zurueck=async(ids,schatten)=>p.evaluate(([ids,sch])=>{window.__m=window.__m||[];const{scene}=SCHLACHT._szene;},[ids,schatten]);
console.log(L.join('\n'));
const kein=L.filter(l=>/ wirft/.test(l)).map(l=>+l.split(' ')[0]),durch=L.filter(l=>/transp/.test(l)).map(l=>+l.split(' ')[0]),aus=L.filter(l=>/ 0?\.\d+ /.test(l)&&!/transp/.test(l)).map(l=>+l.split(' ')[0]);
await teste(kein,true);await p.screenshot({path:'/tmp/bild_streif_1_ohneSchatten.png',timeout:300000});
await teste(durch,false);await p.screenshot({path:'/tmp/bild_streif_2_ohneDurchsichtig.png',timeout:300000});
for(let i=0;i<aus.length;i+=3){const t=aus.slice(i,i+3);await teste(t,false);await p.screenshot({path:`/tmp/bild_streif_3_${String(i).padStart(2,'0')}_${t.join('_')}.png`,timeout:300000});}
await b.close();console.log('fertig');})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
