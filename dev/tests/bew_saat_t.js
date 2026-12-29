// node -r ./cloud.js bew_saat_t.js [gefecht] – gleiche Saat, gleicher Ablauf? Vergleicht den Kampf mit zwei Bewegungsständen (tmp_alt/ = vorher) Schritt für Schritt
// und nennt die erste Abweichung. Ohne tmp_alt/ werden zwei Läufe desselben Stands verglichen.
// Zusatz `gleich`: zweimal der neue Stand (Probe, ob der Vergleich überhaupt fest ist).
// Zusatz `code`: vorher auch mit der alten Seite tmp_alt/schlacht_spiel.html (für Änderungen am Schlachtkern).
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,G=process.argv[2]||'napoleon',ALT=__dirname+'/'+(process.env.ALTDIR||'tmp_alt')+'/';
async function lauf(b,alt,bis,detail,spurS){const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));
 await p.addInitScript(()=>{window.__rsaat=z=>{Math.random=()=>{window.__n++;if(window.__tr)window.__tr.push(new Error().stack.split(String.fromCharCode(10)).slice(2,5).map(l=>l.trim().split('/').pop()).join(' < '));z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__n=0;window.__rsaat(777);window.requestAnimationFrame=()=>0;});await p.route(/fonts\.g/,r=>r.abort());
 if(alt)await p.route(/figuren\/b2_\w+\.json/,r=>{const f=ALT+r.request().url().split('/').pop().split('?')[0];return fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:'application/json'}):r.continue();});
 await p.route(/schlacht_spiel\.html/,r=>{let s=fs.readFileSync(alt&&process.argv[3]==='code'?ALT+'schlacht_spiel.html':__dirname+'/../proto/schlacht_spiel.html','utf8');const a='let spielzeit=0;';if(!s.includes(a))console.log('FEHLER Anker');
  s=s.replace(a,a+'window.__uhr=()=>{spielzeit=100;};window.__Z=()=>({NA,f:{x:sX,z:sZ,r:sR,hp:sHP,gest:sGest,dreh:sDreh,cur:sCur,st:sSt,act:sAct,wz:sWz,foe:sFoe,ret:sRet,cool:sCool,vx:sVX,gt:sGT,pl:sPl,mov:sMov,drehZ:sDreh,sAT:sAT,actT:sActT,an:sAn}});');r.fulfill({body:s,contentType:'text/html'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500,timeout:240000});
 // erst alles laden, dann aus gleichem Anfang (Uhr, Saat) neu aufstellen und starten
 await p.evaluate(async g=>{await SCHLACHT.gefecht(g);},G);await p.waitForTimeout(2500);
 await p.evaluate(async g=>{const S=SCHLACHT;window.__uhr();window.__rsaat(12345);await S.gefecht(g);window.__uhr();window.__rsaat(54321);S.kiSeiten(true,true);S.start();S.units.forEach(u=>S.haltung(u.i,'angreifen'));window.__n=0;},G);
 if(spurS!==undefined)await p.evaluate(v=>{window.__spur=v;},spurS);
 const spur=[];let k=0,fertig=false;
 while(!fertig){const r=await p.evaluate(([k,bis])=>{const S=SCHLACHT,o=[],t0=performance.now();while(k<bis&&S.phase==='schlacht'&&performance.now()-t0<8000){if(window.__spur===k)window.__tr=[];S.rechne(1/20,1/20);if(window.__tr){window.__trF=window.__tr;window.__tr=null;}k++;const Z=__Z(),h={n:__n};for(const [name,A] of Object.entries(Z.f)){if(name==='an')continue;let v=0;for(let i=0;i<A.length;i++)v=(Math.imul(v,31)+Math.round(A[i]*100000))|0;h[name]=v;}o.push(h);}return{o,k,ende:k>=bis||S.phase!=='schlacht'};},[k,bis]);spur.push(...r.o);k=r.k;fertig=r.ende;}
 const tr=spurS!==undefined?await p.evaluate(()=>window.__trF):null;const d=detail?await p.evaluate(()=>{const Z=__Z();return Object.fromEntries(Object.entries(Z.f).map(([n,A])=>[n,Array.from(A.length>Z.NA*2?A.slice(0,Z.NA*12):A.slice(0,Z.NA))]));}):null;await p.close();return{spur,d,tr};}
(async()=>{const b=await chromium.launch();const gleich=process.argv[3]==='gleich';const A=await lauf(b,!gleich,6000),B=await lauf(b,false,6000);
 console.log('vor dem ersten Schritt gleich viele Aufrufe?',A.spur[0]&&A.spur[0].n,B.spur[0]&&B.spur[0].n);
 const n=Math.min(A.spur.length,B.spur.length);if(!n){console.log("FAIL keine Schritte gerechnet");await b.close();process.exit(1);}let i=0;for(;i<n;i++)if(JSON.stringify(A.spur[i])!==JSON.stringify(B.spur[i]))break;
 if(i===n&&A.spur.length===B.spur.length)console.log(`GLEICH ${G}: ${n} Schritte identisch (Zufallsaufrufe ${A.spur[n-1].n})`);
 else{console.log(`ABWEICHUNG ${G} bei Schritt ${i} von ${A.spur.length}/${B.spur.length}`);console.log('vorher',JSON.stringify(A.spur[i]));console.log('nachher',JSON.stringify(B.spur[i]));
  const x=await lauf(b,!gleich,i+1,true,i),y=await lauf(b,false,i+1,true,i);
  {let q=0;while(q<x.tr.length&&x.tr[q]===y.tr[q])q++;console.log('erster anderer Zufallsaufruf',q,'von',x.tr.length,y.tr.length);for(let m=Math.max(0,q-2);m<q+3;m++)console.log(' ',m,'vorher:',x.tr[m],' || nachher:',y.tr[m]);}for(const k in x.d){if(k==='an')continue;const w=[];x.d[k].forEach((v,j)=>{if(Math.abs(v-y.d[k][j])>1e-3)w.push(j);});if(w.length){const j=w[0];console.log(k,w.length,'Mann',j,x.d[k][j],y.d[k][j],'cur',x.d.cur[j],y.d.cur[j],'act',x.d.act[j],'st',x.d.st[j],'an',JSON.stringify(x.d.an.slice(j*12,j*12+11)),JSON.stringify(y.d.an.slice(j*12,j*12+11)));}}}
 await b.close();})();
