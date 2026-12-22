// node -r ./cloud.js ziehen_t.js [port] – Heer per Finger ziehen: an Figur und an Schild, iPhone hoch/quer und iPad, Zoomstufen
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=process.argv[2]||'8772',F=path.join(__dirname,'../imperium.html');const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [gn,w,h] of [['iPhone quer',852,393],['iPad',1180,820]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const c=await ctx.newCDPSession(p);
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F,'utf8').replace(/^/,'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">'),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};window.confirmMove=0;newGame('rom');loadGame(S);closeModal();window.__log=[];const m=marchTo;marchTo=function(a,id){__log.push([a.id,id]);};});
 const T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});
 for(const d of [3,8]) for(const wie of ['figur','schild']){
  const q=await p.evaluate(async([d,wie])=>{const a=S.armies.filter(x=>x.f==='rom').sort((x,y)=>armyMen(y)-armyMen(x))[0];a.mp=maxMP(a);__log.length=0;UI.army=null;UI.mode='idle';refresh();focusProv(a.p,d);await new Promise(r=>setTimeout(r,1200));camTween=null;const t=TOK.get(a.id).g.position;CAM.tx=t.x;CAM.tz=t.z;CAM.d=d;clampCam();applyCam();selectArmy(a.id);await new Promise(r=>setTimeout(r,1500));
    const P=v=>{v.project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};const f=P(new THREE.Vector3(t.x,t.y+.05,t.z));const ch=[...document.querySelectorAll('.achip,[class*=chip]')].find(e=>e.dataset&&+e.dataset.id===a.id)||null;const r=TOK.get(a.id).chip&&TOK.get(a.id).chip.getBoundingClientRect&&TOK.get(a.id).chip.getBoundingClientRect();
    const z=[...reachMap(a).keys()].filter(i=>i!==a.p).map(i=>[i,P(new THREE.Vector3(CAP[i].x,.05,CAP[i].z))]).filter(([i,s])=>s[0]>15&&s[0]<innerWidth-15&&s[1]>90&&s[1]<innerHeight-15&&(document.elementFromPoint(...s)||{}).tagName==='CANVAS').sort((x,y)=>Math.hypot(x[1][0]-f[0],x[1][1]-f[1])-Math.hypot(y[1][0]-f[0],y[1][1]-f[1]))[0];
    const s=wie==='figur'?f:r?[r.x+r.width/2,r.y+r.height/2]:null;return{s,z,el:s&&(document.elementFromPoint(...s)||{}).tagName+'.'+((document.elementFromPoint(...s)||{}).className||''),keys:Object.keys(TOK.get(a.id)),hit:armyFigAt(...f)===a.id,busy,mode:UI.mode};},[d,wie]);
  if(!q.s||!q.z){console.log('---- '+gn,d,wie,'kein Ziel sichtbar',JSON.stringify(q));continue;}
  await T('touchStart',...q.s);for(let i=1;i<=10;i++){await T('touchMove',q.s[0]+(q.z[1][0]-q.s[0])*i/10,q.s[1]+(q.z[1][1]-q.s[1])*i/10);await p.waitForTimeout(40);}await T('touchEnd');await p.waitForTimeout(250);
  const l=await p.evaluate(()=>__log.slice());ok(`${gn}, Abstand ${d}, an ${wie}`,l.length===1,{l,ziel:q.z[0],el:q.el,hit:q.hit,s:q.s.map(Math.round)});}
 await ctx.close();}
 ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1);});
