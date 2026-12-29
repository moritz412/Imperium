// node -r ./cloud.js kinomoment_t.js – Kinomomente: Auslöser, höchstens drei, Abstand, Sperren, Abbruch ohne Befehl, Kamera genau zurück, Schalter, gleicher Ausgang
const {chromium}=require('playwright');const {lade,angriffe}=require('./kinomoment_hilf');const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const Q='g=niedrig&gel=plain&klima=gemaessigt&saat=5';
(async()=>{const b=await chromium.launch();const errs=[];
const neu=async()=>{const p=await(await b.newContext({viewport:{width:1194,height:834},hasTouch:true})).newPage();p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());return p;};
/* 1 ganze Schlacht mit und ohne Momente: gleiche Saat, gleicher Ausgang */
const lauf=async an=>{const p=await neu();await lade(p,Q,'karthago',3);
  await p.evaluate(an=>{const S=SCHLACHT;_saat();S._kinoSchalter(an);S.kiSeiten(false,true);S.start();},an);
  const zeiten=[];for(let k=0;k<90;k++){const r=await p.evaluate(f=>{const S=SCHLACHT;eval('('+f+')')();S.rechne(8,1/20);return S.phase;},angriffe.toString());if(r!=='schlacht')break;}
  const e=await p.evaluate(()=>{const S=SCHLACHT;return{phase:S.phase,z:+S.schlachtZeit.toFixed(2),u:S.units.map(u=>[u.strength,+u.cx.toFixed(3),+u.cz.toFixed(3),+u.morale.toFixed(3),u.state]),k:S.kino};});await p.close();return e;};
const A=await lauf(true),B=await lauf(false);
console.log('Momente: '+JSON.stringify(A.k.log)+'  abgelehnt: '+JSON.stringify(A.k.nein).slice(0,900));
ok('Schlacht entschieden',A.phase==='ende',[A.phase,A.z]);
ok('Mindestens ein Moment',A.k.log.length>0,A.k.log.map(m=>m.typ));
ok('Stoß, falls gezeigt, nur mit Fußvolk und quer zur Linie',A.k.log.filter(m=>m.typ==='stoss').every(m=>/^(linie|weit|schraeg)/.test(m.shot)),A.k.log);
ok('Höchstens drei',A.k.log.length<=3,A.k.log.length);
ok('Mindestens 60 s Abstand',A.k.log.every((m,i)=>!i||m.uhr-A.k.log[i-1].uhr>=60),A.k.log.map(m=>Math.round(m.uhr)));
ok('Schalter aus: kein Moment',B.k.log.length===0,B.k.log);
ok('Gleiche Saat, gleicher Ausgang mit und ohne',A.z===B.z&&JSON.stringify(A.u)===JSON.stringify(B.u),{a:A.z,b:B.z,anders:A.u.filter((u,i)=>JSON.stringify(u)!==JSON.stringify(B.u[i])).length});
/* 2 Sperren, Kamera, Antippen */
const p=await neu();await lade(p,Q,'karthago',3);
await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S.start();});
for(let k=0;k<60;k++){const n=await p.evaluate(f=>{const S=SCHLACHT;eval('('+f+')')();S.rechne(1,1/20);return S.kino.log.length;},angriffe.toString());if(n)break;}
const laufen=async()=>{let n=0;for(;n<60&&await p.evaluate(()=>!!SCHLACHT.regie);n++)await p.evaluate(()=>takt(200));return n;};
ok('Erster Moment läuft, Zeitlupe',await p.evaluate(()=>{takt(200);takt(200);takt(200);const r=SCHLACHT.regie;return!!r&&r.kino&&r.z<.5;}));
await laufen();
const vor=await p.evaluate(()=>{const S=SCHLACHT;S.regieAus();S.kamera(.7,.6,90,10,5);takt(20);return{k:S._kam(),c:S._kinoLauf()};});
/* Feldherr fällt: seit 29.12. kein Moment mehr */
let r=await p.evaluate(()=>{const S=SCHLACHT;S._kinoFrei();const n=S.kino.log.length;S.tötefeldherr(1);S.rechne(.8,1/20);return{r:!!S.regie,m:S.kino.log.slice(n),q:S.kino.q};});
ok('Feldherr fällt: kein Moment',!r.m.some(x=>x.typ==='feld')&&!r.q.includes('feld'),r);await p.evaluate(()=>SCHLACHT.regieAus());
r=await p.evaluate(()=>{const S=SCHLACHT;S._kinoFrei();for(const u of S.units)if(!u.side)u.morale=Math.max(u.morale,60);S._heer(S.units.find(u=>!u.side&&!u.art&&u.strength>0).i);S.rechne(.8,1/20);return{r:!!S.regie,n:S.kino.nein.slice(-2)};});
ok('Moment für die Kameraprüfung da',r.r,r);
if(r.r){await p.evaluate(()=>{for(let i=0;i<4;i++)takt(200);});
  const mitte=await p.evaluate(()=>SCHLACHT._kinoLauf());ok('Kamera ist im Moment woanders',Math.hypot(mitte[0]-vor.c[0],mitte[1]-vor.c[1],mitte[2]-vor.c[2])>5);
  await laufen();await p.evaluate(()=>takt(20));const nach=await p.evaluate(()=>({k:SCHLACHT._kam(),c:SCHLACHT._kinoLauf()}));
  ok('Nach dem Ende genau zurück',nach.k.every((v,i)=>Math.abs(v-vor.k[i])<1e-6)&&nach.c.slice(0,5).every((v,i)=>Math.abs(v-vor.c[i])<.05),{vor:vor.c,nach:nach.c});}
/* Antippen: sofort zurück, kein Befehl */
const p2=await neu();await lade(p2,Q,'karthago',4);
await p2.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.start();const u=S.units.find(u=>!u.side&&!u.reit&&!u.fern&&!u.art),v=S.units.find(v=>v.side&&!v.reit&&!v.fern);S.versetzen(v.i,u.cx,u.cz+14);S.angriff(u.i,v.i);for(let k=0;k<20&&!S.kino.log.length;k++)S.rechne(1,1/20);S.regieAus();S.waehle(u.i);S.kamera(.3,.7,80,0,0);takt(20);});
const z0=await p2.evaluate(()=>({k:SCHLACHT._kam(),s:SCHLACHT.auswahl,o:SCHLACHT.units.filter(u=>!u.side).map(u=>[u.hasDest,u.atkT])}));
const da=await p2.evaluate(()=>{const S=SCHLACHT;S._kinoFrei();S._heer(S.units.find(u=>!u.side&&!u.art&&u.strength>0).i);S.rechne(.8,1/20);for(let i=0;i<4;i++)takt(200);return!!S.regie;});ok('Moment für den Tipp da',da,await p2.evaluate(()=>SCHLACHT.kino.nein.slice(-2)));
await p2.touchscreen.tap(300,560);await p2.waitForTimeout(200);await p2.evaluate(()=>takt(20));
const z1=await p2.evaluate(()=>({r:!!SCHLACHT.regie,k:SCHLACHT._kam(),s:SCHLACHT.auswahl,o:SCHLACHT.units.filter(u=>!u.side).map(u=>[u.hasDest,u.atkT])}));
ok('Tipp bricht sofort ab',!z1.r);ok('Kamera genau zurück',z1.k.every((v,i)=>Math.abs(v-z0.k[i])<1e-6),[z0.k,z1.k]);
ok('Der Tipp ist kein Befehl und ändert die Auswahl nicht',JSON.stringify([z0.s,z0.o])===JSON.stringify([z1.s,z1.o]),[z0.s,z1.s]);
await p2.waitForTimeout(400);ok('Danach ist die Oberfläche wieder bedienbar',await p2.evaluate(()=>{const e=document.elementFromPoint(300,560);return!!e&&!e.closest('#regie');}));
/* Sperren */
const sperre=async(vorher)=>p2.evaluate(v=>{const S=SCHLACHT;S.regieAus();S._kinoFrei();eval(v);const n=S.kino.nein.length;S._heer(S.units.find(u=>!u.side&&!u.art&&u.strength>0).i);S.rechne(3,1/20);const k=S.kino;S.tempo(1);return{r:!!S.regie,g:k.nein.slice(n).map(x=>x.grund)};},vorher);
r=await sperre('S.tempo(4)');ok('Bei hohem Tempo kein Moment',!r.r&&r.g[0]==='schnell',r);
await p2.mouse.move(600,400);await p2.mouse.down();r=await p2.evaluate(()=>{const S=SCHLACHT,n=S.kino.nein.length;S._heer(S.units.find(u=>!u.side&&!u.art&&u.strength>0).i);S.rechne(.8,1/20);return{r:!!S.regie,g:S.kino.nein.slice(n).map(x=>x.grund)};});await p2.mouse.up();
ok('Während der Finger liegt kein Moment',!r.r&&r.g[0]==='eingabe',r);
ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
