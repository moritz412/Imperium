// Feldlager und Feldbefestigung (31.12.). node -r ./cloud.js feldlager_t.js [port]   Bilder /tmp/bild_lager_<typ>*.png
// Prüft je Lagertyp: lädt, Verteidiger im Lager, Bild; dazu Wall hält auf (niemand geht durch ein heiles Werk), Tor lässt die eigene Seite durch,
// niemand bleibt hängen, Zelte brennen, Setzen in der Aufstellung, Lagerschlacht aus der Kampagne. NUR=typ,typ beschränkt die Bilder.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const TYPEN=(process.env.TYPEN||'castrum,wagenburg,palisade,jurten,schanze,redoute,asien').split(',').filter(Boolean);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))errs.push(m.text().slice(0,300));});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.G||'mittel'}&gel=plain&klima=gemaessigt&saat=5${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.waitForTimeout(2500);};
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 /* Bewacher: Kein Soldat (außer Fliehenden) kreuzt ein heiles Werk. In Schritten von 0,5 s simulieren. */
 await p.addInitScript(()=>{window.__lauf=(sek,mitKI)=>{const S=SCHLACHT,W=S.feldwerk,n=S.units.length*S._figuren.NA/S.units.length,F=S._figuren;let alt=null,durch=0,bsp=null;
   const kl=i=>{const u=F.U[F.sUnit[i]];return u.def.reit||u.ele||u.art?1:0;};
   for(let t=0;t<sek&&S.phase==='schlacht';t+=.5){const x=Float32Array.from(F.sX),z=Float32Array.from(F.sZ);S._sim(.5);
     for(let i=0;i<F.NA;i++){if(F.sSt[i]>1)continue;const u=F.U[F.sUnit[i]];if(u.state==='flieht'||u.state==='wartet')continue;
       const s=W.quer(x[i],z[i],F.sX[i],F.sZ[i],kl(i),u.side);if(s&&Math.hypot(F.sX[i]-x[i],F.sZ[i]-z[i])<6){durch++;if(!bsp)bsp=[s.t,kl(i),+x[i].toFixed(1),+z[i].toFixed(1),+F.sX[i].toFixed(1),+F.sZ[i].toFixed(1)];}}}
   return{durch,bsp,stand:W.stand(),phase:S.phase,z:S.schlachtZeit};};});
 /* ---- jeder Typ ---- */
 for(const typ of TYPEN){
  await lade(`&lager=1,,${typ}`);
  let r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,L=W.lage,D=S.units.filter(u=>u.side===1&&u.state!=='wartet');S._sim(0);
    return{typ:W.lager.typ,segs:W.seg.length,items:W.items.length,bild:W.bild.stand(),drin:D.filter(u=>u.cx>L.x0-1&&u.cx<L.x1+1&&u.cz>L.z0-1&&u.cz<L.z1+1).length,n:D.length};});
  ok(`${typ} lädt, Verteidiger im Lager`,r.typ===typ&&r.segs>8&&r.drin===r.n,r);
  if(!process.env.NUR||process.env.NUR.split(',').includes(typ)){
   await p.evaluate(()=>SCHLACHT.kamera(0,.72,118,0,112));await p.waitForTimeout(3500);await bild('lager_'+typ);
   await p.evaluate(()=>SCHLACHT.kamera(.7,.5,52,22,100));await p.waitForTimeout(2000);await bild('lager_'+typ+'_nah');}
  /* Sturm Computer gegen Computer */
  r=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();const W=S.feldwerk,L=W.lage;const a=window.__lauf(70);const pos=S.units.map(u=>[u.cx,u.cz]);const b_=window.__lauf(20);
    const haengt=S.units.filter((u,i)=>b_.phase==='schlacht'&&!u.engaged&&u.hasDest&&u.state!=='flieht'&&u.strength>0&&Math.hypot(u.cx-pos[i][0],u.cz-pos[i][1])<1.5&&!(u.fwZ>S.schlachtZeit-4)&&!(u.stau)&&Math.hypot(u.destX-u.cx,u.destZ-u.cz)>6).map(u=>[u.name,u.side,Math.round(u.cx),Math.round(u.cz),Math.round(u.destX),Math.round(u.destZ)]);
    const c=window.__lauf(420);const angr=S.units.filter(u=>u.side===0);
    return{durch:a.durch+b_.durch+c.durch,bsp:a.bsp||b_.bsp||c.bsp,haengt,stand:c.stand,phase:c.phase,sek:Math.round(c.z),erg:S.ergebnis,verl:[0,1].map(s=>S.units.filter(u=>u.side===s).reduce((n,u)=>n+u.np-u.strength,0))};});
  ok(`${typ}: niemand geht durch ein heiles Werk`,r.durch===0,r.durch?[r.durch,r.bsp]:'');
  ok(`${typ}: keine Truppe hängt`,!r.haengt.length,r.haengt);
  ok(`${typ}: Sturm kommt zum Kampf`,r.verl[0]+r.verl[1]>60,{verl:r.verl,stand:r.stand,phase:r.phase,sek:r.sek,erg:r.erg});
 }
 /* ---- Wall hält auf / Tor ---- */
 await lade('&lager=1,,palisade');
 let r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,U=S.units,a=U.find(u=>u.side===0&&!u.reit&&!u.fern&&!u.art),d=U.find(u=>u.side===1&&!u.reit&&!u.fern&&!u.art);S.kiSeiten(false,false);
   for(const u of U){S.haltung(u.i,'halten');if(u!==a&&u!==d)S.versetzen(u.i,u.side?-180+u.i*3:180-u.i*3,u.side?20:-140);}
   const L=W.lage,vorn=L.z0;S.versetzen(a.i,26,vorn-25);S.versetzen(d.i,-30,vorn+20);S.start();S.befehl(a.i,26,vorn+14,true);
   const x=window.__lauf(9),vor=a.cz,heil=W.stand().breschen;const y=window.__lauf(160);
   return{durch:x.durch+y.durch,bsp:x.bsp||y.bsp,vor:+(vorn-vor).toFixed(1),heil,breschen:y.stand.breschen,ende:+(a.cz-vorn).toFixed(1),rest:+Math.hypot(a.mx-26,a.mz-(vorn+14)).toFixed(1),a:a.i,d:d.i};});
 ok('Wall hält auf, durch Tor oder Bresche ans Ziel',r.durch===0&&r.ende>5&&r.rest<12,r);
 await lade('&lager=1,,castrum');
 r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,U=S.units,d=U.find(u=>u.side===1&&!u.reit&&!u.fern&&!u.art);S.kiSeiten(false,false);
   for(const u of U){S.haltung(u.i,'halten');if(u!==d)S.versetzen(u.i,u.side?-180+u.i*3:180-u.i*3,u.side?20:-140);}
   const vorn=W.lage.z0;S.versetzen(d.i,0,vorn+14);S.start();S.befehl(d.i,0,vorn-28,false);const x=window.__lauf(60);
   return{durch:x.durch,rest:+Math.hypot(d.mx,d.mz-(vorn-28)).toFixed(1),breschen:x.stand.breschen};});
 ok('Tor lässt die eigene Seite durch und bleibt heil',r.durch===0&&r.rest<10&&r.breschen===0,r);
 /* Reiter kommen nicht über den Graben der Schanze */
 await lade('&lager=1,,schanze');
 r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,U=S.units,a=U.find(u=>u.side===0&&u.reit);if(!a)return null;S.kiSeiten(false,false);
   for(const u of U){S.haltung(u.i,'halten');if(u!==a)S.versetzen(u.i,u.side?-180+u.i*3:180-u.i*3,u.side?20:-140);}
   const vorn=W.lage.z0;S.versetzen(a.i,44,vorn-30);S.start();S.befehl(a.i,44,vorn+20,true);const x=window.__lauf(70);return{durch:x.durch,bsp:x.bsp,rest:+Math.hypot(a.mx-44,a.mz-(vorn+20)).toFixed(1),z:+(a.mz-vorn).toFixed(1)};});
 ok('Reiter nur durch Lücken, nicht über den Wall',!r||r.durch===0,r);
 /* ---- Brand ---- */
 await lade('&lager=1,,wagenburg');
 r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk;S.kiSeiten(false,false);for(const u of S.units){S.haltung(u.i,'halten');if(u.side===0)S.versetzen(u.i,180-u.i*3,-140);}
   S.start();const Z=W.items.filter(o=>o.zelt);for(let k=0;k<3;k++)W.hitze(Z[k*3].x,Z[k*3].z,1);const an=W.items.filter(o=>o.st===1).length;S._sim(12);return{an,zelte:Z.length};});
 ok('Zelte fangen Feuer',r.an>=1,r);
 await p.evaluate(()=>SCHLACHT.kamera(0,.62,70,-20,128));await p.waitForTimeout(2500);await bild('lager_brand');
 r=await p.evaluate(()=>{SCHLACHT._sim(60);return SCHLACHT.feldwerk.stand();});
 ok('Zelte brennen nieder',r.zelte>=1,r);
 await lade('&lager=1,,palisade');
 r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,U=S.units,a=U.find(u=>u.side===0&&!u.reit&&!u.fern&&!u.art);S.kiSeiten(false,false);
   for(const u of U){S.haltung(u.i,'halten');if(u!==a)S.versetzen(u.i,u.side?-180+u.i*3:180-u.i*3,u.side?20:-140);}
   const z=W.items.filter(o=>o.zelt).sort((q,w)=>q.z-w.z)[2];S.start();S.versetzen(a.i,z.x,z.z);S._sim(40);return{st:W.items.filter(o=>o.zelt&&o.st>0).length};});
 ok('Angreifer im Lager legen Feuer',r.st>0,r);
 /* ---- Setzen in der Aufstellung ---- */
 await lade('&fw=0');
 const knopf=await p.$('#bSchanz:not([hidden])');ok('Verteidiger sieht „Schanzen“',!!knopf);
 if(knopf){await p.click('#bSchanz');await p.waitForTimeout(500);await bild('fw_menue');
  const n=await p.$$eval('.fwgf',L=>L.length);ok('Auswahl in einer Spalte',n>=3,n);await p.click('.fwgf');
  await p.evaluate(()=>SCHLACHT.kamera(0,.85,130,0,-35));await p.waitForTimeout(1500);
  const tipp=async(x,z)=>{await p.evaluate(([x,z])=>{const q=SCHLACHT.bildPos(x,z);SCHLACHT._tippen(q[0],q[1]);},[x,z]);await p.waitForTimeout(250);};
  const zahl=()=>p.evaluate(()=>SCHLACHT.feldwerk.stuecke.length);
  await tipp(-35,-25);await tipp(0,-25);await tipp(35,-25);ok('Drei Stücke gesetzt',await zahl()===3,await zahl());
  await bild('fw_gesetzt');
  await p.click('#bSchanz');await p.waitForTimeout(400);await p.click('.fwgf');await tipp(60,-25);ok('Ein viertes geht nicht',await zahl()===3);
  await tipp(0,-25);ok('Antippen nimmt zurück',await zahl()===2,await zahl());
  r=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();const x=window.__lauf(300);return{durch:x.durch,stand:x.stand,verl:[0,1].map(s=>S.units.filter(u=>u.side===s).reduce((n,u)=>n+u.np-u.strength,0)),knopf:document.querySelector('#bSchanz').hidden};});
  ok('Feldschlacht mit Befestigung läuft, niemand geht hindurch',r.durch===0&&r.verl[0]+r.verl[1]>60,r);}
 await lade('&fw=1');
 r=await p.evaluate(()=>({n:SCHLACHT.feldwerk.stuecke.map(q=>[q.art,q.seite]),knopf:document.querySelector('#bSchanz').hidden}));
 ok('Computer als Verteidiger setzt ein bis zwei Stücke',r.n.length>=1&&r.n.length<=2&&r.n.every(q=>q[1]===1)&&r.knopf,r);
 /* alle Stücke in einem Bild */
 await lade('&fw=0');
 r=await p.evaluate(()=>{const S=SCHLACHT;for(const u of S.units)S.versetzen(u.i,180-u.i*4,u.side?60:-130);const A=['graben','pfaehle','verhau','wagen','korb','reiter','schanze','flesche','redoute'];A.forEach((a,i)=>S._fwPlatz(a,-48+(i%5)*24,i<5?-18:-40,0));return S.feldwerk.stuecke.length;});
 ok('Alle neun Stücke bauen',r===9,r);await p.evaluate(()=>SCHLACHT.kamera(0,.75,80,0,-30));await p.waitForTimeout(3000);await bild('fw_stuecke');
 /* ---- Kampagne ---- */
 await p.close();   // die Testseite zeichnet sonst weiter und nimmt dem Spiel auf dem Prüfrechner die Rechenzeit (Lade-Zeitüberschreitung am 31.12.)
 {const t0=Date.now();const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto'),q=await b.newPage({viewport:{width:1194,height:834}});q.setDefaultTimeout(400000);q.on('pageerror',e=>errs.push('SPIEL '+e.message.slice(0,300)));
  await q.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await q.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));
  await q.route(/fonts\.g/,x=>x.abort());await q.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
  await q.route(/\/proto\//,x=>{const f=path.join(PROTO,decodeURIComponent(new URL(x.request().url()).pathname.replace(/^.*\/proto\//,'')));x.fulfill(fs.existsSync(f)?{body:fs.readFileSync(f),contentType:{'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(f)]||'application/octet-stream'}:{status:404,body:''});});
  await q.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`);await q.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
  await q.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();const a=S.armies.find(x=>x.f==='rom'),pi=[...ADJ[a.p]].find(j=>isAct(j)&&S.prov[j].owner!=='rom'&&S.prov[j].owner!=='frei'&&!isSeaLink(a.p,j)),o=S.prov[pi].owner;if(!atWar('rom',o))declareWar('rom',o);
    const e=S.armies.find(x=>x.f===o);e.p=pi;e.inl=pi;while(e.units.length<8)e.units.push(newUnit(o,'spear'));while(a.units.length<8)a.units.push(newUnit('rom','sword'));a.p=pi;eschStart({a,ti:pi,playerAttacker:true,lager:{foes:[e],bel:false,sally:false},done:()=>{}});});
  await q.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});console.log('Kampagnenschlacht geladen nach',Math.round((Date.now()-t0)/1000),'s');await q.waitForTimeout(6000);
  r=await q.evaluate(()=>{const W=ESCH.api.feldwerk;return W&&{typ:W.lager&&W.lager.typ,segs:W.seg.length,bild:W.bild.stand()};});ok('Lagerschlacht aus der Kampagne hat ein echtes Lager',r&&r.typ&&r.segs>8,r);
  await q.screenshot({path:'/tmp/bild_lager_spiel.png',timeout:120000});await q.close();}
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
