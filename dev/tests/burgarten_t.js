// Bauweisen der Burg (Höhenburg, Ringburg, Alcázar): node -r ./cloud.js burgarten_t.js
// Vorher: node tools/sync_schlacht.js (die Fragen an imperium.html brauchen den aktuellen Schlacht-Kern). Balance misst burg_mess.js.
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||'8772',R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),err=[];
 const neu=async v=>{const p=await b.newPage({viewport:v||{width:1100,height:700}});p.setDefaultTimeout(600000);p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());return p;};
 for(const art of['hoehe','ring','castello','donjon'])for(const st of[1,2]){const p=await neu();
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=3&burg=${st}&art=${art}&bsaat=3`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
  const a=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const S=SCHLACHT,o=S._bu,P=o.P;
   const zurKante=(x,z)=>{let m=1e9;for(const g of P.hoefe){const Q=g.umriss;for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[(i+1)%Q.length],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t));}}return+m.toFixed(2);};
   return{art:P.art||'hoehe',von:S.burg.von,tore:P.tore.map(t=>zurKante(t.x,t.z)),sturm:P.sturm.map(q=>zurKante(q.x,q.z)),tief:Math.max(...P.tore.map(t=>t.t)),mauer:S.units.filter(u=>u.side===1&&u.wehr).length};});
  ok(`${art} ${st}: geladen, Tore und Sturmstellen sitzen auf der Mauer`,a.art===art&&a.von===(st===2?(art==='hoehe'?3:2):1)&&a.tore.every(d=>d<1.6)&&a.sturm.every(d=>d<1.6)&&(art!=='donjon'||a.tief<=7)&&a.mauer>0,a);
  const e=await p.evaluate(()=>{const S=SCHLACHT,o=S._bu;let z=7;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   S.neu();S.kiSeiten(true,true);S.start();const at=S._wa.seite===1?0:1;let bad=0,n=0;while(S.phase==='schlacht'&&S.schlachtZeit<1300){S.rechne(5,1/20);for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const q=S.soldat(id);if(q.st>2)continue;n++;if(o.frei(u.side===at?1:2,q.x,q.z)<-.3)bad++;}}
   return{ph:S.phase,t:Math.round(S.schlachtZeit),sieg:!!S.ergebnisDaten().sieg,hof:S.burg.hof,offen:S.burg.offen,leiter:S.burg.leiter,inMauer:+(bad/Math.max(1,n)*100).toFixed(3)};});
  ok(`${art} ${st}: Computer gegen Computer endet, niemand steckt in Mauer oder Fels`,e.ph==='ende'&&e.inMauer<.5&&(e.offen.some(Boolean)||e.leiter.some(Boolean)),e);await p.close();}
 // Hauptspiel: Auswahl in der Freien Schlacht und Wahl nach Verteidiger
 {const p=await neu({width:1194,height:834});await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
  await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
  await p.evaluate(async()=>{FREI=1;S=null;await freiWelt(2);});await p.waitForTimeout(3000);
  const w=await p.evaluate(()=>{const o={};PROV_DEF.forEach((d,i)=>{o[burgArt(i)]=(o[burgArt(i)]||0)+1;});return o;});ok('Nach Verteidiger und Lage kommen alle vier Bauweisen vor',w.hoehe>0&&w.ring>0&&w.castello>0&&w.donjon>0,w);
  await p.evaluate(()=>document.querySelector('[data-fr="art:burg"]').click());await p.waitForTimeout(600);
  const m=await p.evaluate(()=>({k:[...document.querySelectorAll('#frei [data-fr^="bauw:"]')].map(e=>e.dataset.fr),w:document.querySelector('#frei').scrollWidth<=innerWidth}));
  ok('Menü: Bauweise wählbar',m.k.join()==='bauw:hoehe,bauw:ring,bauw:castello,bauw:donjon'&&m.w,m);
  await p.evaluate(()=>{document.querySelector('[data-fr="burg:2"]').click();document.querySelector('[data-fr="bauw:ring"]').click();});await p.waitForTimeout(600);await p.screenshot({path:'/tmp/bild_burgarten_menue.png'});
  await p.evaluate(()=>document.querySelector('[data-fr="los"]').click());await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{timeout:300000}).catch(()=>{});await p.waitForTimeout(5000);
  const s=await p.evaluate(()=>{const K=ESCH&&Object.values(ESCH).find(x=>x&&x.units&&x.rechne);return{ph:K&&K.phase,art:K&&K._bu&&K._bu.P.art};});ok('Freie Schlacht startet mit der gewählten Ringburg',s.ph==='aufstellung'&&s.art==='ring',s);await p.close();}
 ok('keine Fehler',!err.length,err.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
