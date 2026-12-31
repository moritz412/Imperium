// Niemand geht durch ein heiles Werk, Werke brechen in Stufen, Wachtürme (31.12.). node -r ./cloud.js lager_wand_t.js [port]
// TYPEN=castrum,… · TEIL=wand|turm|bild (ohne = alle). Gemessen je 0,1 s: jeder lebende Mann, auch Fliehende, gegen jedes heile Werk.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const TYPEN=(process.env.TYPEN||'castrum,wagenburg,palisade,jurten,schanze,redoute,asien').split(',').filter(Boolean),TEIL=process.env.TEIL||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))errs.push(m.text().slice(0,300));});
 await p.addInitScript(()=>{window.__z={durch:0,mann:0,fl:0,bsp:null,tor:0};window.__wand=sek=>{const S=SCHLACHT,W=S.feldwerk,F=S._figuren,Z=window.__z,x=new Float32Array(F.NA),z=new Float32Array(F.NA);
   for(let t=0;t<sek&&S.phase==='schlacht';t+=.1){x.set(F.sX.subarray(0,F.NA));z.set(F.sZ.subarray(0,F.NA));S._sim(.1);
     for(let i=0;i<F.NA;i++){if(F.sSt[i]>2)continue;const u=F.U[F.sUnit[i]];if(u.state==='wartet'||Math.hypot(F.sX[i]-x[i],F.sZ[i]-z[i])>4)continue;Z.mann++;if(F.sSt[i]===2||u.state==='flieht')Z.fl++;
       const s=W.quer(x[i],z[i],F.sX[i],F.sZ[i],W.klasse(u),u.side);if(s){Z.durch++;if(!Z.bsp)Z.bsp=[s.t,u.side,F.sSt[i],+x[i].toFixed(2),+z[i].toFixed(2),+F.sX[i].toFixed(2),+F.sZ[i].toFixed(2)];}}}};
   /* Angreifer von allen Seiten dicht ans Lager stellen und auf die Mitte befehlen */
   window.__ran=()=>{const S=SCHLACHT,L=S.feldwerk.lage,A=S.units.filter(u=>u.side===0),xm=(L.x0+L.x1)/2,zm=(L.z0+L.z1)/2;
     const O=[[-30,L.z0-14],[30,L.z0-14],[L.x0-14,zm],[L.x1+14,zm],[-25,L.z1+14],[25,L.z1+14],[0,L.z0-24],[0,L.z1+24]];
     A.forEach((u,i)=>{const[x,z]=O[i%O.length];S.versetzen(u.i,x,z);});S.start();A.forEach(u=>S.befehl(u.i,xm,zm,true));};
   /* einzelne Truppen beider Seiten in die Flucht schlagen */
   window.__flieh=n=>{const F=SCHLACHT._figuren;for(const s of[0,1])F.U.filter(u=>u.side===s&&u.strength>0&&u.state!=='flieht').slice(0,n).forEach(u=>u.morale=-60);};});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&saat=5${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;});await p.waitForTimeout(2000);};
 const bild=async(n,k)=>{if(k)await p.evaluate(k=>SCHLACHT.kamera(...k),k);await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_${n}.png`,timeout:150000});};
 if(!TEIL||TEIL==='wand')for(const typ of TYPEN){
  await lade(`&lager=1,,${typ}`);
  const r=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);window.__ran();window.__wand(45);window.__flieh(2);window.__wand(45);window.__flieh(2);window.__wand(90);
    return{...window.__z,stand:S.feldwerk.stand(),phase:S.phase,sek:Math.round(S.schlachtZeit)};});
  ok(`${typ}: niemand geht durch ein heiles Werk`,r.durch===0&&r.mann>50000&&r.fl>500,r);}
 if(!TEIL||TEIL==='turm'){
  /* Spieler besetzt in der Aufstellung per Tipp */
  await lade('&lager=0,,palisade');
  let r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk,U=S._figuren.U;S.kiSeiten(false,true);const u=U.find(q=>q.side===0&&q.fern&&!q.art&&!q.def.reit);if(!u)return{kein:1};
    return{i:u.i,n:W.tuerme.length,x:W.tuerme[0].x,z:W.tuerme[0].z};});
  ok('Palisadenlager hat Türme',r.n>=2,r);
  await p.evaluate(([x,z])=>SCHLACHT.kamera(0,.75,60,x,z),[r.x,r.z]);await p.waitForTimeout(2500);
  r=await p.evaluate(i=>{const S=SCHLACHT,W=S.feldwerk,T=W.tuerme[0],U=S._figuren.U;S.waehle([i]);const q=S.bildPos(T.x,T.z,5.2);S._tippen(q[0],q[1]);
    return{u:T.u,i,mann:T.m.length,oben:T.m.filter(id=>W.tY[id]>3).length,q};},r.i);
  ok('Tipp auf den Turm: Schützen oben',r.u===r.i&&r.oben>=4,r);await bild('turm_besetzt',null);
  /* Schlacht: Computer besetzt von selbst, Männer klettern sichtbar, Turm fällt */
  await lade('&lager=1,,palisade');
  r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk;S.kiSeiten(true,true);const U=S._figuren.U;{const u=U.find(q=>q.side===1&&q.fern&&!q.art&&!q.def.reit);if(u&&!W.tuerme.some(T=>T.u!=null))S.versetzen(u.i,W.tuerme[0].sx,W.tuerme[0].sz);}S.start();S._sim(1);const vor=W.tuerme.filter(T=>T.u!=null).length;S._sim(20);
    const T=W.tuerme.find(q=>q.u!=null);if(!T)return{vor};const oben=T.m.filter(id=>W.tY[id]>3).length,u=S._figuren.U[T.u];return{vor,oben,name:u.name,x:T.x,z:T.z,k:W.tuerme.indexOf(T)};});
  ok('Computer besetzt Türme von selbst',r.vor>=1&&r.oben>=3,r);
  if(r.x!=null){await bild('turm_ki',[.6,.5,30,r.x,r.z]);
   r=await p.evaluate(k=>{const S=SCHLACHT,W=S.feldwerk,T=W.tuerme[k],ids=T.m.slice();W.schaden(T.x,T.z,60);const s1=T.e.k;W.schaden(T.x,T.z,60);const s2=T.e.k;W.schaden(T.x,T.z,60);S._sim(.1);return{s1,s2,tot:T.tot,u:T.u,ids:ids.length};},r.k);
   ok('Turm bricht in Stufen, Männer herunter',r.s1==='turm_s1'&&r.s2==='turm_s2'&&r.tot&&r.u===null,r);
   await bild('turm_gefallen',null);}
  await lade('&lager=1,,asien');
  r=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk;S.kiSeiten(false,false);for(const u of S.units){S.haltung(u.i,'halten');if(u.side===0)S.versetzen(u.i,180-u.i*3,-140);}S.start();const T=W.tuerme[0];W.hitze(T.x,T.z,2);const an=T.item.st;S._sim(30);return{an,tot:T.tot,hp:T.hp};});
  ok('Turm brennt',r.an===1&&r.tot,r);}
 if(!TEIL||TEIL==='bild')for(const[typ,n]of[['palisade','holz'],['castrum','wall'],['wagenburg','wagen']]){
  await lade(`&lager=1,,${typ}`);
  const L=await p.evaluate(()=>{const S=SCHLACHT,W=S.feldwerk;S.kiSeiten(false,false);for(const u of S.units){S.haltung(u.i,'halten');if(u.side===0)S.versetzen(u.i,180-u.i*3,-140);}
    const a=S.units.find(u=>u.side===0&&!u.reit&&!u.fern);const s=W.seg.filter(q=>q.t!=='tor').sort((q,w)=>Math.hypot((q.ax+q.bx)/2-22,(q.az+q.bz)/2-W.lage.z0)-Math.hypot((w.ax+w.bx)/2-22,(w.az+w.bz)/2-W.lage.z0));
    const x=(s[0].ax+s[0].bx)/2,z=(s[0].az+s[0].bz)/2;S.versetzen(a.i,x,z-6);S.start();S.befehl(a.i,x,z+16,false);return{x,z,k:W.seg.indexOf(s[0]),a:a.i};});
  /* Männer am Werk, dann die Stufen erzwingen */
  await p.evaluate(()=>SCHLACHT._sim(5));await bild(n+'_werk',[.35,.55,24,L.x,L.z]);
  await p.evaluate(L=>{const S=SCHLACHT,W=S.feldwerk;S._sim(4);},L);
  for(let st=1;st<=4;st++){const i=await p.evaluate(([L,st])=>{const S=SCHLACHT,W=S.feldwerk,s=W.seg[L.k],q=[0,.75,.48,.22,0][st];
      if(!s.tot)W.schaden((s.ax+s.bx)/2,(s.az+s.bz)/2,Math.max(1,s.hp-s.A.hp*q+(st===4?5:0)));S._sim(.3);return{stufe:s.stufe,tot:s.tot,hp:Math.round(s.hp)};},[L,st]);
    console.log('Stufe',n,st,JSON.stringify(i));await bild(n+'_stufe'+st,[.35,.55,24,L.x,L.z]);}
 }
 ok('keine Fehler',!errs.length,errs.slice(0,5));await b.close();console.log(R.filter(x=>x).length+'/'+R.length);process.exit(R.every(x=>x)?0:1);})();
