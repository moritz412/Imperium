// node -r ./cloud.js bruecke_mess.js [bild] – Burgbrücke des Alcázar (art=castello, stufe 2): wie dicht stehen mehrere Einheiten auf der Brücke ineinander? (Meldung Moritz 28.12.)
// Fälle: zu = vier Einheiten werden bei geschlossenem Tor in den Hof befohlen · auf = Tor offen, Verteidiger hinter dem Tor. HTML=<Datei> misst eine andere Fassung. Bilder /tmp/bild_br_<fall>_<n>.png
const{chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,BILD=process.argv[2]==='bild';
(async()=>{const b=await chromium.launch();let fehler=0;for(const fall of['zu','auf']){const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>{fehler++;console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
 if(process.env.HTML)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({body:fs.readFileSync(process.env.HTML,'utf8'),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${BILD?'mittel':'niedrig'}&gel=plain&klima=gemaessigt&saat=1&burg=2&art=castello&bsaat=3`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const info=await p.evaluate(fall=>{window.requestAnimationFrame=window._raf0=window.requestAnimationFrame;let z=4711;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const S=SCHLACHT,o=S._bu;S.neu();S.kiSeiten(false,false);S.start();S.pause(true);S.regieAus();S.units.forEach((u,i)=>S.haltung(i,'halten'));
   const at=S._wa.seite===1?0:1,A=S.units.map((u,i)=>i).filter(i=>{const u=S.units[i];return u.side===at&&!u.fern&&!u.gen&&!u.reit&&!u.art;}).slice(0,4),br=o.P.bruecke,bx=(br.von[0]+br.nach[0])/2,bz=br.von[2];
   if(fall==='auf'){const q=S._wa.L.find(q=>!q.k&&q.ring===0);q.offen=true;S._wa.o.push({q,x:q.x,s:q.s,hw:2.9,art:'tor'});S._wa.neu(q);}
   else S.units.forEach(u=>{if(u.side!==at&&!u.wehr)for(const id of[...u.occ])if(id>=0)S.stirb(id);});
   A.forEach((i,k)=>{const w=o.toW(br.nach[0]+9+k*3,bz+(k%2?5:-5));S.versetzen(i,w[0],w[1]);});
   S.rechne(.5,1/20);const h=o.toW(br.von[0]-12,bz);for(const i of A)S.befehl(i,h[0],h[1],true);
   window._br={A,bx,bz,l:br.nach[0]-br.von[0]};return{A:A.map(i=>S.units[i].name+' '+S.units[i].strength),br};},fall);
 console.log(fall,JSON.stringify(info));
 const m=await p.evaluate(()=>{const S=SCHLACHT,o=S._bu,Q=_br;let n=0,eng=0,fremd=0,nb=0,engb=0,fremdb=0,maxU=0,sumU=0,T=0,sumN=0,graben=0;const ab=[];
   for(let t=0;t<60;t+=.5){S.rechne(.5,1/20);const L=[];for(const u of S.units)for(const id of u.occ){if(id<0)continue;const q=S.soldat(id);if(q.st>2)continue;const[bx,bz]=o.toB(q.x,q.z);L.push({u:u.i,x:q.x,z:q.z,br:Math.abs(bx-Q.bx)<Q.l/2+.5&&Math.abs(bz-Q.bz)<4});}
     for(const a of L){const[bx,bz]=o.toB(a.x,a.z);if(Math.abs(bx-Q.bx)<Q.l/2-1&&Math.abs(bz-Q.bz)<7&&SCHLACHT.hoehe(a.x,a.z)<o.P.bruecke.nach[1]+o.Y0-1.5)graben++;}const jeU={};for(const a of L){let e=9,f=9;for(const c of L){if(c===a)continue;const d=Math.hypot(a.x-c.x,a.z-c.z);if(d<e)e=d;if(c.u!==a.u&&d<f)f=d;}n++;if(e<.45)eng++;if(f<.6)fremd++;if(a.br){nb++;if(e<.45)engb++;if(f<.6)fremdb++;ab.push(e);jeU[a.u]=(jeU[a.u]||0)+1;}}
     const k=Object.values(jeU).filter(v=>v>=8).length;maxU=Math.max(maxU,k);sumU+=k;sumN+=Object.values(jeU).reduce((a,v)=>a+v,0);T++;}
   ab.sort((a,b)=>a-b);const pz=(a,b)=>+(100*a/Math.max(1,b)).toFixed(1);
   return{im_graben:graben,auf_der_bruecke_mittel:+(sumN/T).toFixed(0),einheiten_mittel:+(sumU/T).toFixed(2),einheiten_max:maxU,bruecke_unter045_pz:pz(engb,nb),bruecke_fremde_unter06_pz:pz(fremdb,nb),abstand_median:+(ab[ab.length>>1]||0).toFixed(2),paare_unter3m:Q.A.reduce((s,i,k)=>s+Q.A.slice(k+1).filter(j=>Math.hypot(S.units[i].mx-S.units[j].mx,S.units[i].mz-S.units[j].mz)<3).length,0),ueberall_unter045_pz:pz(eng,n),stand:Q.A.map(i=>{const u=S.units[i];return o.toB(u.mx,u.mz).map(v=>Math.round(v)).join(',')+' '+u.strength;})};});
 console.log('MESS',fall,JSON.stringify(m));
 if(BILD){await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
   await p.evaluate(()=>{SCHLACHT.neu&&0;});
   for(const[n,el,d]of[['oben',1.35,34],['schraeg',.55,30]]){await p.evaluate(([el,d])=>{const o=SCHLACHT._bu,a=o.toW(_br.bx,_br.bz),f=o.toW(_br.bx+10,_br.bz);SCHLACHT.kamera(Math.atan2(f[0]-a[0],f[1]-a[1])+(el>1?0:.9),el,d,a[0],a[1]);},[el,d]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_br_${fall}_${n}.png`,timeout:120000});}
   for(let k=0;k<4;k++){await p.evaluate(()=>SCHLACHT.rechne(1.5,1/20));await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_br_${fall}_f${k}.png`,timeout:120000});}}
 await p.close();}
 console.log(fehler?'FAIL '+fehler+' Fehler':'PASS keine Seitenfehler');await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
