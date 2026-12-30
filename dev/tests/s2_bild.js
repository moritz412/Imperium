// node -r ./cloud.js s2_bild.js <gefecht> [klima] [vor,nach] : Vorher/Nachher bei gleichem Startwert, iPad-Kennung. Bilder /tmp/bild_s2_<gefecht><klima>_<stand>_<blick>.jpg
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,G='napoleon',KL='gemaessigt',ST='vor,nach']=process.argv,PORT=process.env.PORT||8772,BL=(process.env.BLICKE||'a45,a95,m30,m70,m110,k30,k55').split(',');
(async()=>{for(const stand of ST.split(',')){const b=await chromium.launch(),c=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(/WebGLProgram|shader error/i.test(m.text()))err.push('SHADER '+m.text().slice(0,900));});await p.route(/fonts\.g/,r=>r.abort());
 await p.addInitScript(()=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'});
  let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const q=[],echt=window.requestAnimationFrame.bind(window);let t=0;window.__man=false;
  window.requestAnimationFrame=f=>window.__man?(q.push(f),q.length):echt(f);window.__schritt=(n,ms)=>{if(!t)t=performance.now();for(let i=0;i<n;i++){t+=ms;q.splice(0).forEach(f=>f(t));}};});
 await p.route(/schlacht_spiel\.html/,r=>{const a='let spielzeit=0;';const h=fs.readFileSync(path.join(__dirname,stand==='vor'?'s2_vor.html':'../proto/schlacht_spiel.html'),'utf8');r.fulfill({body:h.replace(a,a+'window.__f=s=>eval(s);'),contentType:'text/html; charset=utf-8'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.STUFE||'hoch'}&klima=${KL}&gel=plain&saat=${process.env.SAAT||5}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
 await p.evaluate(g=>SCHLACHT.gefecht(g),G);await p.waitForFunction(g=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht===g,G,{polling:500});await p.waitForTimeout(6000);await p.evaluate(()=>{window.__man=true;});await p.waitForTimeout(3000);
 await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'});
 const f=s=>p.evaluate(s=>window.__f(s),s),schritt=(n,ms=1)=>p.evaluate(v=>window.__schritt(v[0],v[1]),[n,ms]),kam=(a,e,d,x,z)=>p.evaluate(v=>SCHLACHT.kamera(...v),[a,e,d,x,z]);
 const bild=async(n,a,e,d,o)=>{if(!BL.includes(n))return;await kam(a,e,d,o.x,o.z);await schritt(2);await p.screenshot({path:`/tmp/bild_s2_${G}_${KL.slice(0,4)}_${stand}_${n}.jpg`,type:'jpeg',quality:92,timeout:400000});
  const z=await f('(()=>{renderer.info.autoReset=false;renderer.info.reset();window.__schritt(1,1);const r={d:renderer.info.render.triangles,c:renderer.info.render.calls,t:renderer.info.memory.textures,g:renderer.info.memory.geometries};renderer.info.autoReset=true;return r;})()');console.log(stand,n,JSON.stringify(z));};
 const U=await p.evaluate(()=>SCHLACHT.units.map(u=>({i:u.i,s:u.side,x:u.cx,z:u.cz,f:u.f,n:u.name,reit:!!u.reit,fern:!!u.fern})));
 const u=U.find(e=>e.s===0&&!e.fern&&!e.reit)||U[0],g=U.filter(e=>e.s===1&&!e.fern&&!e.reit).sort((a,b)=>Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(b.x-u.x,b.z-u.z))[0];
 const ort=()=>f(`(()=>{const u=U[${u.i}];return{x:u.engaged&&u.sn>0?u.mx:u.cx,z:u.engaged&&u.sn>0?u.mz:u.cz,f:u.f,k:u.engaged};})()`);
 await p.evaluate(()=>{SCHLACHT.kiSeiten(false,true);SCHLACHT.start();SCHLACHT.rechne(3,1/20);});let o=await ort();
 await bild('a45',o.f+.9,.55,45,o);await bild('a95',o.f+.9,.55,95,o);
 await p.evaluate(v=>{const S=SCHLACHT;for(const e of S.units)if(e.side===0&&!e.fern){let b=null,m=1e9;for(const q of S.units)if(q.side===1&&q.strength>0){const d=Math.hypot(q.cx-e.cx,q.cz-e.cz);if(d<m){m=d;b=q;}}if(b)S.angriff(e.i,b.i);}S.angriff(v[0],v[1]);S.rechne(4,1/20);},[u.i,g.i]);o=await ort();
 await bild('m30',o.f+.9,.55,30,o);await bild('m70',o.f+.9,.55,70,o);await bild('m110',o.f+.9,.55,110,o);
 if(BL.some(n=>n[0]==='k')){for(let t=0;t<240&&!(await ort()).k;t++)await p.evaluate(()=>SCHLACHT.rechne(.5,1/20));await p.evaluate(()=>SCHLACHT.rechne(6,1/20));o=await ort();await schritt(20,80);
  await bild('k30',o.f+.9,.55,30,o);await bild('k55',o.f+.9,.55,55,o);await bild('k90',o.f+.9,.55,90,o);}
 console.log(stand,'Fehler',JSON.stringify(err.slice(0,4)));await b.close();}})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
