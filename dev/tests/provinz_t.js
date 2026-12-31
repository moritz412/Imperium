// node -r ./cloud.js provinz_t.js [html] [port] – Provinzhauptstädte, Begriffe „Provinz“/„Ort“ und Karte (Erobern nach Epochen, Etappen 1 und 2).
// BILDER=1: je Epoche Karte fern und nah nach /tmp/bild_prov_*.jpg. VGL=<altes imperium.html>: nur Bildkosten (renderer.info) beider Fassungen vergleichen.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'../imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772',VGL=process.env.VGL;
const R=[],ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?'  '+i:''));};
(async()=>{const b=await chromium.launch(),errs=[];
const seite=async file=>{const ctx=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:1,hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(900000);
  p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|WebGL|GPU stall/.test(m.text()))errs.push('CON '+m.text().slice(0,200));});
  await p.addInitScript(()=>{let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'mittel',v:2,film:false}));}catch(e){}});
  await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:process.env.DIAG?fs.readFileSync(file,'utf8').replace('vec3(0.085,0.065,0.045),(0.88+0.08*kd)*ln','vec3(1.0,0.0,1.0),ln').replace('vec3(0.16,0.14,0.10),0.20*ln','vec3(0.0,1.0,0.0),ln'):fs.readFileSync(file),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html?probe=0`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
  await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};});return p;};
const stetig=async p=>{for(let k=0,g=0,a='';k<40&&g<3;k++){await p.waitForTimeout(3000);const j=await p.evaluate(()=>renderer.info.memory.textures+'/'+renderer.info.memory.geometries);g=j===a?g+1:0;a=j;}};
const welt=async(p,e)=>{await p.evaluate(async e=>{if(!e){newGame('rom');loadGame(S);}else{const W=await loadWorlds(),S0=S;startWorld(e,W[e].facs[0].f);for(let k=0;k<300&&(S===S0||ep()!==e);k++)await new Promise(z=>setTimeout(z,500));}closeModal();S.known=PROV_DEF.map(()=>true);refresh();},e);await stetig(p);await p.evaluate(()=>{closeModal();S.known=PROV_DEF.map(()=>true);refresh();});};
const blick=async(p,d)=>{await p.evaluate(d=>{closeModal();camTween=null;const c=CAP[PI.latium];setTheater(0);camTween=null;CAM.tx=c.x-1;CAM.tz=c.z-1.5;CAM.d=d;clampCam();applyCam();needRender=8;},d);await p.waitForTimeout(3000);
  for(let k=0;k<3;k++)await p.evaluate(()=>new Promise(r=>{needRender=Math.max(needRender,2);requestAnimationFrame(()=>requestAnimationFrame(r));}));};   // Software-Grafik: erst messen, wenn wirklich neu gezeichnet ist
const kosten=p=>p.evaluate(()=>new Promise(res=>{needRender=6;setTimeout(()=>{const I=renderer.info;res({netze:I.memory.geometries,texturen:I.memory.textures,programme:I.programs.length,aufrufe:I.render.calls,dreiecke:I.render.triangles});},4000);}));

if(VGL){for(const e of[0,2,4])for(const[n,f]of[['alt',VGL],['neu',FILE]]){const p=await seite(f);await welt(p,e);for(const d of[20,8]){await blick(p,d);console.log('KOSTEN Epoche',e,d>12?'fern':'nah ',n,JSON.stringify(await kosten(p)));}await p.context().close();}
  console.log('Fehler:',errs.slice(0,4).join(' | ')||'keine');await b.close();return;}

const p=await seite(FILE);
// DIAG=1: Provinzgrenzen magenta, Ortsgrenzen grün (nur im Testbrowser), um die Linien zu sehen.
if(process.env.DIAG){await welt(p,1);for(const[name,d]of[['fern',20],['nah',8]]){await blick(p,d);await p.screenshot({path:`/tmp/bild_diag_${name}.jpg`,type:'jpeg',quality:85,timeout:300000});}await b.close();return;}
// ---------- Etappe 1: Daten ----------
const t=await p.evaluate(()=>{const F=[];for(const Rg of REGION_LIST){const L=(PROV_SITZ[Rg.id]||'').split(' ');if(!PROV_SITZ[Rg.id]){F.push('fehlt '+Rg.id);continue;}
    for(let e=0;e<5;e++){const da=Rg.provs.some(i=>PROV_DEF[i].ep<=e),id=L.length>1?L[e]:L[0];if(!da){if(L.length>1&&id!=='-')F.push(Rg.id+' e'+e+' zu früh '+id);continue;}const i=PI[id];if(i==null||PROV_DEF[i].reg!==Rg.id||PROV_DEF[i].ep>e)F.push(Rg.id+' e'+e+' '+id);}}
  return{F,n:REGION_LIST.length};});
ok('Jede Provinz hat je Epoche einen gültigen Sitz ('+t.n+' Provinzen)',!t.F.length,t.F.slice(0,6).join(', '));
await welt(p,0);
const u=await p.evaluate(()=>{const n=i=>i==null?null:PROV_DEF[i].id,vor=JSON.stringify(S),H=provHaupte(),o={rein:JSON.stringify(S)===vor,zahl:H.size,aktiv:REGION_LIST.filter(x=>x.provs.some(isAct)).length,rom:n(provHaupt('it_mitte')),karth:n(provHaupt('africa'))};
  // Spielerwahl: zweiter Ort Roms in Süditalien, Sitz = Capua
  const sitz=provSitz('it_sued'),anderer=REG.it_sued.provs.find(i=>i!==sitz&&isAct(i));for(const i of[sitz,anderer])S.prov[i].owner='rom';o.an=vqAn();o.std=n(provHaupt('it_sued'));
  const F=S.fac.rom;F.vqH=F.vqH||{};F.vqH.it_sued={p:anderer};o.wahl=provHaupt('it_sued')===anderer;F.vqH.it_sued={p:null,w:S.turn+3,ziel:anderer};o.umzug=provHaupt('it_sued');
  S.prov[sitz].owner='frei';F.vqH.it_sued={p:anderer};o.fremd=provHaupt('it_sued')===sitz;delete F.vqH.it_sued;return o;});
ok('Lesen verändert den Spielstand nicht',u.rein);ok('Eine Hauptstadt je offener Provinz',u.zahl===u.aktiv,u.zahl+'/'+u.aktiv);
ok('Rom und Karthago',u.rom==='latium'&&u.karth==='karthago',u.rom+' '+u.karth);
ok('Eigener Sitz: historisch, dann deine Wahl, beim Umzug keiner, fremder Sitz bleibt',u.an&&u.std==='kampanien'&&u.wahl&&u.umzug===null&&u.fremd,JSON.stringify(u));
// ---------- Begriffe ----------
await welt(p,0);
const w=await p.evaluate(async()=>{const txt=[],nimm=()=>txt.push(document.body.innerText);const pi=capitalOf('rom');selProv(pi);await new Promise(z=>setTimeout(z,600));nimm();
  for(const tab of['reg','cit','prov']){try{openOverview(tab);await new Promise(z=>setTimeout(z,600));nimm();closeModal();}catch(e){}}
  return{falsch:[...new Set((txt.join('\n').match(/.{0,30}\b(Region(en)?\b|Nicht deine Provinz|Provinz abtreten).{0,20}/g)||[]))].slice(0,6),ort:/\bOrte?\b/.test(txt.join(' ')),prov:/Provinz/.test(txt.join(' '))};});
ok('Sichtbare Texte: „Ort“ und „Provinz“, keine „Region“ mehr',!w.falsch.length&&w.ort&&w.prov,JSON.stringify(w));
// ---------- Etappe 2: Karte ----------
let zeichenNah=0;
for(const e of[0,1,2,3,4]){await welt(p,e);
  for(const[name,d]of[['fern',20],['nah',8]]){await blick(p,d);
    const k=await p.evaluate(()=>{const vis=el=>el.style.visibility!=='hidden',P=[...document.querySelectorAll('.plabel:not(.town)')].filter(vis),N=[...document.querySelectorAll('.rlabel.p')].filter(vis),px=s=>{const el=P.find(x=>x.matches(s));return el?el.querySelector('i').getBoundingClientRect().height:0;};
      return{uEp:TU.uEp.value,ort:P.filter(x=>!x.classList.contains('nur')).length,zeichen:P.filter(x=>x.classList.contains('phs')).length,reich:P.filter(x=>x.classList.contains('prc')).length,prov:N.length,hp:px('.phs'),hr:px('.prc'),marken:PMARK.filter(x=>x===1).length,reiche:PMARK.filter(x=>x===2).length};});
    console.log('  Epoche',e,name,JSON.stringify(k));if(name==='nah')zeichenNah+=k.zeichen;
    if(name==='fern')ok(`Epoche ${e} fern: Provinznamen, von den Orten nur Hauptstädte`,k.uEp===e&&k.prov>3&&k.ort===k.reich&&k.marken>20,JSON.stringify(k));
    else ok(`Epoche ${e} nah: Ortsnamen, keine Provinznamen, Reichshauptstadt deutlich größer`,k.prov===0&&k.ort>k.reich&&k.reich>0&&k.hr>=18&&(!k.zeichen||k.hr>k.hp*1.5),JSON.stringify(k));
    if(process.env.BILDER)await p.screenshot({path:`/tmp/bild_prov_${e}_${name}.jpg`,type:'jpeg',quality:82,timeout:300000});}}
ok('Nah sind in den Epochen auch einfache Provinzhauptstadt-Zeichen zu sehen',zeichenNah>0,String(zeichenNah));
ok('Keine Seiten-/Konsolenfehler',!errs.length,errs.slice(0,4).join(' | '));
console.log(`PROVINZ ${R.filter(Boolean).length}/${R.length}`);await b.close();})();
