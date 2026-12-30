// node -r ./cloud.js figur5_bild.js <marke> <szene> [gefecht] [ipad|frei] – Belegbilder für das Figurenaudit (dev/docs/audit_figuren.md). Bilder: /tmp/bild_g5_<marke>_…
// Szenen: hoehe (Spielhöhe 95/55/30/18 m) | nah (je Truppenart zwei Blicke aus 5 m) | film (Bildstreifen: jede Figur der Reihe ein Zeitpunkt desselben Ablaufs, Shader und Licht des Spiels) | wechsel (Übergang zwischen zwei Abläufen)
// ipad: gibt sich als iPad aus (Pixeldichte 2, KNAPP wahr: gleiche Speicherregeln und Kantenglättung wie dort). Ersetzt kein echtes Gerät.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,M='n',SZ='hoehe',G='karthago',ART='ipad']=process.argv,PORT=process.env.PORT||8772,CLIPS=process.env.CLIPS,KIT_=process.env.KIT||'A1_hastatus',QU=process.env.QU||'';
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.addInitScript(ipad=>{if(ipad)Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});if(ipad)Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'});
  let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const q=[],echt=window.requestAnimationFrame.bind(window);let t=0;window.__man=false;
  window.requestAnimationFrame=f=>window.__man?(q.push(f),q.length):echt(f);window.__schritt=(n,ms)=>{if(!t)t=performance.now();for(let i=0;i<n;i++){t+=ms;q.splice(0).forEach(f=>f(t));}};},ART==='ipad');
 await p.route(/schlacht_spiel\.html/,r=>{const a='let spielzeit=0;';let h=fs.readFileSync(path.join(__dirname,'../proto/schlacht_spiel.html'),'utf8');if(!h.includes(a))throw new Error('Anker');r.fulfill({body:h.replace(a,a+'window.__f=s=>eval(s);'),contentType:'text/html; charset=utf-8'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.STUFE||'hoch'}&klima=${process.env.KLIMA||'gemaessigt'}&gel=plain&saat=${process.env.SAAT||5}${QU}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
 await p.evaluate(g=>SCHLACHT.gefecht(g),G);await p.waitForFunction(g=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht===g,G,{polling:500});await p.waitForTimeout(6000);await p.evaluate(()=>{window.__man=true;});await p.waitForTimeout(4000);
 await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'});
 const f=s=>p.evaluate(s=>window.__f(s),s),schritt=(n,ms=1)=>p.evaluate(v=>window.__schritt(v[0],v[1]),[n,ms]);
 const bild=async(n,clip)=>{await schritt(2);await p.screenshot({path:`/tmp/bild_g5_${M}_${n}.png`,timeout:400000,clip});console.log('Bild',n);};
 await schritt(2);console.log(JSON.stringify(await f('({knapp:KNAPP,pr:renderer.getPixelRatio(),bild:NACHB.info,stufe:STUFE})')));
 const kam=(a,e,d,x,z)=>p.evaluate(v=>SCHLACHT.kamera(...v),[a,e,d,x,z]);
 const U=await p.evaluate(()=>SCHLACHT.units.map(u=>({i:u.i,s:u.side,x:u.cx,z:u.cz,f:u.f,n:u.name,reit:!!u.reit,fern:!!u.fern})));const pk=await f('U.map(u=>{const i=u.occ.find(q=>q>=0);return Object.keys(KITIX).find(k=>KITIX[k]===sKit[i]);})');U.forEach((u,i)=>u.p=pk[i]);console.log(JSON.stringify(U.map(u=>[u.n,u.p,u.s])));
 if(SZ==='hoehe'){const u=U.find(e=>e.s===0&&!e.fern&&!e.reit&&/A1_(leg|has)|M2|N2/.test(e.p))||U[0];
  await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(3,1/20);});
  for(const [d,e] of [[95,.62],[55,.6],[30,.5],[18,.35]])await bild('h'+d,(await kam(u.f+.5,e,d,u.x,u.z),undefined));
  console.log(JSON.stringify(await f('KIT.map(K=>[K.im.map(m=>m.count).join(","),K.looks,K.tris])')),'Dreiecke/Aufrufe letztes Bild',JSON.stringify(await f('({d:renderer.info.render.triangles,c:renderer.info.render.calls,g:renderer.info.memory})')));}
 /* Strategieblick: stehend, marschierend, kämpfend aus 25/45/70/110 m; Bildfolgen; Stufenvergleich; Flimmerwert (Bild steht, Kamera wandert je Bild um einen Bruchteil eines Bildpunkts) */
 if(SZ==='strategie'){const E=.55,D=(process.env.DIST||'25,45,70,110').split(',').map(Number),ort=i=>f(`(()=>{const u=U[${i}];return{x:u.engaged&&u.sn>0?u.mx:u.cx,z:u.engaged&&u.sn>0?u.mz:u.cz,f:u.f,v:u.curSpeed,k:u.engaged,n:u.strength};})()`);
  const flimmer=async(n,o)=>{await p.evaluate(()=>SCHLACHT.pause(true));for(const d of [45,95]){const B=[];for(let k=0;k<5;k++){await kam(o.f+.9,E,d,o.x+k*.011*d/45,o.z);await schritt(2);B.push((await p.screenshot({timeout:400000,clip:{x:397,y:277,width:400,height:280}})).toString('base64'));}
    const w=await p.evaluate(async B=>{const L=[];for(const b of B){const i=new Image();i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);L.push(g.getImageData(0,0,i.width,i.height).data);}let s=0,h=0,N=L[0].length/4;for(let q=0;q<N;q++){let a=1e9,z=-1;for(const l of L){const y=.299*l[q*4]+.587*l[q*4+1]+.114*l[q*4+2];if(y<a)a=y;if(y>z)z=y;}s+=z-a;if(z-a>40)h++;}return[+(s/N).toFixed(2),+(h/N*100).toFixed(2)];},B);
    console.log('Flimmern',n,d+' m: mittlere Spanne der Helligkeit (0-255)',w[0],'· Bildpunkte mit Spanne über 40:',w[1]+' %');}await p.evaluate(()=>SCHLACHT.pause(false));};
  const u=U.find(e=>e.s===0&&!e.fern&&!e.reit),g=U.filter(e=>e.s===1&&!e.fern&&!e.reit).sort((a,b)=>Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(b.x-u.x,b.z-u.z))[0];
  await p.evaluate(()=>{SCHLACHT.kiSeiten(false,true);SCHLACHT.start();SCHLACHT.rechne(3,1/20);});let o=await ort(u.i);
  for(const d of D){await kam(o.f+.9,E,d,o.x,o.z);await bild('s_stand_'+d);}
  for(const d of [25,45]){await kam(o.f+.9+Math.PI,E,d,o.x,o.z);await bild('s_gegen_'+d);}   // von der anderen Seite: Gegenlicht
  if(process.env.STUFENBILD){for(const [n,a] of [['nah','{f0:300,f1:400,fmax:400}'],['mittel','{f0:1,f1:400,fmax:0}'],['fern','{f0:1,f1:2,fmax:0}']])for(const d of [25,45,70]){await f(`STUFE=Object.assign({},STUFEN.hoch,${a})`);await kam(o.f+.9,E,d,o.x,o.z);await bild(`s_stufe_${n}_${d}`,{x:297,y:217,width:600,height:400});}await f('STUFE=STUFEN.hoch');}
  if(process.env.KURZ){console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();return;}
  await p.evaluate(v=>{const S=SCHLACHT;for(const e of S.units)if(e.side===0&&!e.fern){let b=null,m=1e9;for(const q of S.units)if(q.side===1&&q.strength>0){const d=Math.hypot(q.cx-e.cx,q.cz-e.cz);if(d<m){m=d;b=q;}}if(b)S.angriff(e.i,b.i);}S.angriff(v[0],v[1]);S.rechne(4,1/20);},[u.i,g.i]);o=await ort(u.i);console.log('Marsch',JSON.stringify(o));
  for(const d of D){await kam(o.f+.9,E,d,o.x,o.z);await bild('s_marsch_'+d);}
  await flimmer('Marsch',o);
  if(process.env.FOLGE)for(let k=0;k<+process.env.FOLGE;k++){await schritt(1,60);o=await ort(u.i);await kam(o.f+1.3,.42,25,o.x,o.z);await bild('f_marsch_'+String(k).padStart(2,'0'),{x:197,y:167,width:800,height:500});}
  for(let t=0;t<240&&!(await ort(u.i)).k;t++)await p.evaluate(()=>SCHLACHT.rechne(.5,1/20));await p.evaluate(()=>SCHLACHT.rechne(5,1/20));o=await ort(u.i);console.log('Kampf',JSON.stringify(o));await schritt(20,80);
  for(const d of D){await kam(o.f+.9,E,d,o.x,o.z);await bild('s_kampf_'+d);}
  await flimmer('Kampf',o);
  if(process.env.FOLGE)for(let k=0;k<+process.env.FOLGE;k++){await schritt(1,60);await kam(o.f+1.3,.42,25,o.x,o.z);await bild('f_kampf_'+String(k).padStart(2,'0'),{x:197,y:167,width:800,height:500});}
  await kam(o.f+.9,E,45,o.x,o.z);await schritt(1);const z=await f('(()=>{renderer.info.autoReset=false;renderer.info.reset();return 1;})()');await schritt(1);console.log('ein Bild 45 m, alle Durchgänge',JSON.stringify(await f('({dreiecke:renderer.info.render.triangles,aufrufe:renderer.info.render.calls})')));}
 if(SZ==='nah'){await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(4,1/20);});const da={};
  for(const u of U){if(da[u.p])continue;da[u.p]=1;const e=await f(`(()=>{const u=U[${u.i}],fx=Math.sin(u.f),fz=Math.cos(u.f);let b=null,m=-1e9;for(const id of u.occ){if(id<0)continue;const w=(sX[id]-u.cx)*(fx-fz*.8)+(sZ[id]-u.cz)*(fz+fx*.8);if(w>m){m=w;b=[sX[id],sZ[id]];}}return b;})()`);
   if(!e)continue;const d=u.reit?6.5:5;await kam(u.f+.55,.1,d,e[0],e[1]);await bild(G+'_'+u.p+'_v');await kam(u.f-1.9,.16,d,e[0],e[1]);await bild(G+'_'+u.p+'_h');}}
 if(SZ==='film'||SZ==='wechsel'){const L=(CLIPS||'gehen,laufen,sturm,schlag_a2,schlag_b3,g_stich,parade,treffer2,sterben_knie,sterben_hinten').split(',');
  await f(`(()=>{const o={x:0,z:-20,n:9};window.__b=o;gefuegeBild=function(){};blobMesh.visible=true;baueInstanzen=function(){const K=KIT[KITIX['${KIT_}']];for(const k of KIT){k.n.fill(0);k.ns=0;k.nah=0;}BLI_M=BLI_W=true;let i=0;while(sKit[i]!==KITIX['${KIT_}'])i++;const alt=sAn.slice(i*12,i*12+12);sSt[i]=0;
   for(let q=0;q<o.n;q++){const a=o.an(q,K);sAn.set(a.an,i*12);sCur[i]=0;const x=o.x+(q-(o.n-1)/2)*(o.ab||1.55),z=o.z;instSchreiben(K,o.stufe||0,a.rot==null?Math.PI/2:a.rot,1,x,H(x,z),z,sAn,i*12,0,1);if(K.sch)instSchreiben(K,-1,a.rot==null?Math.PI/2:a.rot,1,x,H(x,z),z,sAn,i*12,0,1);}
   sAn.set(alt,i*12);blobMesh.count=0;for(const K of KIT)for(const [m,n] of [...K.im.map((m,l)=>[m,K.n[l]]),[K.sch,K.ns]]){if(!m)continue;m.count=n;m.visible=n>0;const g=m.geometry.attributes;for(const A of[m.instanceMatrix,g.aAnim,g.aAnimAlt,g.aLoop,g.aTon]){A.updateRange.offset=0;A.updateRange.count=-1;A.needsUpdate=true;}}};
   for(const u of U)for(const q of['ring','auraR','fahne'])if(u[q])u[q].visible=false;return 1;})()`);
  await kam(0,.12,12.5,0,-20);
  for(const cl of L){if(!await f(`!!KIT[KITIX['${KIT_}']]&&'${cl}'.split('>').every(n=>KIT[KITIX['${KIT_}']].clip[n])`)){console.log('gibt es nicht',cl);continue;}if(SZ==='film')await f(`(()=>{const o=window.__b;o.an=(q,K)=>{const c=K.clip['${cl}'],l=/^(gehen|laufen|sturm|vorgehen|fliehen|g_vor|g_seit|hinken)/.test('${cl}'),fr=(c.len-(l?0:1))*q/(o.n-(l?0:1));return{an:[c.row,c.len,spielzeit-fr/30,1,c.row,c.len,spielzeit-fr/30,1,l?1:0,l?1:0,-9,0]};};return 1;})()`);
   else{const [a,z]=cl.split('>');await f(`(()=>{const o=window.__b;o.an=(q,K)=>{const a=K.clip['${a}'],c=K.clip['${z}'],t=-.05+q*.05,l1=/gehen|laufen|sturm|bereit|stehen/.test('${a}')?1:0,l2=/gehen|laufen|sturm|bereit|stehen/.test('${z}')?1:0,A=[a.row,a.len,spielzeit-t-a.len*.4/30,1];return t<0?{an:[...A,...A,l1,l1,-9,0]}:{an:[c.row,c.len,spielzeit-t,1,...A,l2,l1,spielzeit-t,0]};};})()`);}
   await bild(KIT_+'_'+cl.replace('>','-'),{x:0,y:230,width:1194,height:330});}}
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
