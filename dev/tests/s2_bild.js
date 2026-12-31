// node -r ./cloud.js s2_bild.js <gefecht|waterloo|hastings|cannae…> <nach|vor> : Bilder aus Spielhöhe, gleicher Startwert, iPad-Kennung. /tmp/bild_s2_<g>_<stand>_<blick>.jpg
// vor: Fassung aus VOR_DIR (Ordner dev/ eines gebauten Vergleichsstands, z. B. git worktree von origin/main). RUHM=1: berühmte Schlacht über das Hauptmenü
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,G='napoleon',ST='nach']=process.argv,PORT=process.env.PORT||8772,RUHM=!!process.env.RUHM,Q=process.env.Q||'mittel';
const DEV=ST==='vor'?process.env.VOR_DIR:path.join(__dirname,'..'),BL=(process.env.BLICKE||'s35,s60,s100,k35,k60').split(',');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:2,hasTouch:true}),p=await c.newPage();p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(/WebGLProgram|shader error/i.test(m.text()))err.push('SHADER '+m.text().slice(0,900));});await p.route(/fonts\.g/,r=>r.abort());
 await p.addInitScript(q=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'});
  try{localStorage.setItem('imperium.gfx',JSON.stringify({q,v:2,film:false}));localStorage.setItem('schlachtGrafik',q);}catch(e){}
  let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const w=[],echt=window.requestAnimationFrame.bind(window);let t=0;window.__man=false;
  window.requestAnimationFrame=f=>window.__man?(w.push(f),w.length):echt(f);window.__schritt=(n,ms)=>{for(let i=0;i<n;i++){t=Math.max(t,performance.now())+ms;w.splice(0).forEach(f=>f(t));}};},Q);
 const html=f=>r=>{const a='let spielzeit=0;';const h=fs.readFileSync(path.join(DEV,f),'utf8');r.fulfill({body:h.replace(a,a+'window.__f=s=>eval(s);'),contentType:'text/html; charset=utf-8'});};
 await p.route(/schlacht_spiel\.html/,html('proto/schlacht_spiel.html'));await p.route(/\/imperium\.html/,html('imperium.html'));
 let API='SCHLACHT';
 if(RUHM){API='ESCH.api';await p.goto(`http://localhost:${PORT}/imperium.html?probe=0`,{waitUntil:'domcontentloaded',timeout:600000});await p.waitForFunction(()=>document.getElementById('loading')&&document.getElementById('loading').hidden,null,{polling:1000});
  const klick=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('fehlt '+s);e.click();},s);await klick('#ruhmBtn');await p.waitForTimeout(1500);await klick(`#ruhm [data-r="karte:${G}"]`);await klick('#ruhm .ru-rlos');
  await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung'&&!document.querySelector('#flug'),null,{timeout:600000,polling:1000});}
 else{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${Q}&klima=gemaessigt&gel=plain&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
  await p.evaluate(g=>SCHLACHT.gefecht(g),G);await p.waitForFunction(g=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht===g,G,{polling:500});}
 await p.waitForTimeout(8000);await p.evaluate(()=>{window.__man=true;});await p.waitForTimeout(3000);
 await p.evaluate(()=>window.__f&&window.__f('tonAn=false'));
 await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'+(RUHM?' #start{display:none!important}':'')});
 const ev=(s,...a)=>p.evaluate(([A,s,a])=>new Function('S','a',s)(eval(A),a),[API,s,a]),schritt=(n,ms=1)=>p.evaluate(v=>window.__schritt(v[0],v[1]),[n,ms]);
 const bild=async(n,d,o)=>{if(!BL.includes(n))return;const nan=await p.evaluate(()=>window.__f&&window.__f("(()=>{const z=a=>{let n=0;for(let i=0;i<NA;i++)if(!Number.isFinite(a[i]))n++;return n;};const e=U.find(u=>!Number.isFinite(u.cx+u.cz+u.f));return{NA,sX:z(sX),gOX:z(gOX),gRo:z(gRo),sR:z(sR),dt:spielzeit,cam:camera.position.toArray().map(Math.round),u:e&&{n:e.name,fo:e.fo,fk:e.fk,cx:e.cx,f:e.f}}})()"));console.log(n,'Lage',JSON.stringify(nan));await ev('S.kamera(...a)',o.f+.7,.78,d,o.x,o.z);await schritt(3);await p.screenshot({path:`/tmp/bild_s2_${G}_${ST}_${n}.jpg`,type:'jpeg',quality:92,timeout:400000});console.log(ST,n,'ok');};
 const U=await ev('return S.units.map(u=>({i:u.i,s:u.side,x:u.cx,z:u.cz,f:u.f,reit:!!u.reit,fern:!!u.fern}))');
 const u=U.find(e=>e.s===0&&!e.fern&&!e.reit)||U[0],g=U.filter(e=>e.s===1&&!e.fern&&!e.reit).sort((a,b)=>Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(b.x-u.x,b.z-u.z))[0];
 const ort=()=>ev('const u=S.units[a[0]];return{x:u.engaged&&u.sn>0?u.mx:u.cx,z:u.engaged&&u.sn>0?u.mz:u.cz,f:u.f,k:u.engaged}',u.i);
 await ev('S.kiSeiten(false,true);S.start();S.rechne(3,1/20)');await schritt(5,80);let o=await ort();
 await bild('s35',35,o);await bild('s60',60,o);await bild('s100',100,o);
 await ev('for(const e of S.units)if(e.side===0&&!e.fern){let b=null,m=1e9;for(const q of S.units)if(q.side===1&&q.strength>0){const d=Math.hypot(q.cx-e.cx,q.cz-e.cz);if(d<m){m=d;b=q;}}if(b)S.angriff(e.i,b.i);}S.angriff(a[0],a[1]);S.rechne(4,1/20)',u.i,g.i);
 for(let t=0;t<200&&!(await ort()).k;t++)await ev('S.rechne(.5,1/20)');await ev('S.rechne(5,1/20)');o=await ort();await schritt(20,80);await bild('k35',35,o);await bild('k60',60,o);
 console.log(ST,'Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
