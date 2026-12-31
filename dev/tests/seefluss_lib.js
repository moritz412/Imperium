// Gemeinsamer Aufbau für seegebiet_t, fluss_t und blitz_forsch_t: Seite laden, Partie oder Startwelt beginnen, Bild, Zählung
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
module.exports=async function(q='mittel'){const FILE=process.env.HTML||path.join(__dirname,'../imperium.html'),PORT=process.env.PORT||'8772',b=await chromium.launch(),errs=[],R=[];
  const ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?'  '+(typeof i==='string'?i:JSON.stringify(i)).slice(0,700):''));};
  const p=await(await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:1,hasTouch:true})).newPage();p.setDefaultTimeout(900000);
  p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/Failed to load resource|WebGL|GPU|Audio|GL_|THREE|swiftshader/i.test(m.text()))errs.push(m.type()+' '+m.text().slice(0,220));});
  await p.addInitScript(q=>{let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;try{localStorage.setItem('imperium.gfx',JSON.stringify({q,v:2,film:false}));localStorage.setItem('imperium.hints','off');}catch(e){}},q);
  await p.route(/fonts\.g/,r=>process.env.SCHRIFT?r.continue():r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html?probe=0`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
  const js=(f,a)=>p.evaluate(f,a),warte=ms=>p.waitForTimeout(ms);
  await js(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};window.save=()=>true;window.cloudSave=()=>{};});
  const partie=async(f,e)=>{await js(async([f,e])=>{closeModal();if(!e){newGame(f);loadGame(S);}else{const W=await loadWorlds(),S0=S;startWorld(e,f||W[e].facs[0].f);for(let k=0;k<400&&(S===S0||ep()!==e);k++)await new Promise(z=>setTimeout(z,500));}closeModal();const t=document.getElementById('tut');if(t)t.hidden=true;S.known=PROV_DEF.map(()=>true);S.fac[S.player].met=S.fac[S.player].met||{};for(const x of PLAYABLE)if(x!==S.player&&S.fac[x])S.fac[S.player].met[x]=1;applyKnown();refreshOwnership();refresh();},[f,e]);
    await warte(5000);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:500});await js(()=>closeModal());};
  const blick=async(lo,la,d)=>{await js(([lo,la,d])=>{closeModal();SZ.weg();UI.mode='idle';UI.sel=null;UI.army=null;const[x,z]=toXZ(lo,la),t=thOfLL(lo,la);if(CAM.th!==t)setTheater(t,true);camTween=null;CAM.tx=x;CAM.tz=z+d*.12;CAM.d=d;clampCam();applyCam();refresh();needRender=8;},[lo,la,d]);await warte(3500);await js(()=>new Promise(r=>{needRender=Math.max(needRender,3);requestAnimationFrame(()=>requestAnimationFrame(r));}));};
  const foto=async(n,ms=600)=>{await warte(ms);await p.screenshot({path:`/tmp/bild_${n}.png`,timeout:240000}).catch(e=>console.log('  kein Bild '+n+': '+e.message.split('\n')[0]));};
  const kosten=()=>js(()=>new Promise(r=>{needRender=6;setTimeout(()=>r({aufrufe:renderer.info.render.calls,dreiecke:renderer.info.render.triangles}),2500);}));
  const ende=async(n,ohneFehler=true)=>{if(ohneFehler)ok('Keine Seitenfehler, keine Warnungen',!errs.length,[...new Set(errs)].slice(0,6).join(' | '));console.log(`${n} ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(R.every(Boolean)?0:1);};
  return{p,js,ok,partie,blick,foto,kosten,warte,ende,errs};};
