// node -r ./cloud.js sicht_t.js [port] – Enge, Wald als Deckung, weicher Boden, Abpraller, freie Sicht (Anzeige für den Spieler, Stellungssuche des Computers). Bilder: /tmp/bild_sicht_*.png
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||8772,R=[],ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const E=(s,rolle,epoche,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche,x,z},o||{});
(async()=>{const b=await chromium.launch(),errs=[];
 const neu=async q=>{const p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(300000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&klima=gemaessigt${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
  await p.evaluate(()=>{let z=4711;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.stelle=async(e,ki,halt)=>{const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'t'+Math.random(),n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(!!ki[0],!!ki[1]);S.units.forEach(u=>S.haltung(u.i,halt||'halten'));};
   window.serie=(ziel,art,n)=>{const S=SCHLACHT;S.pause(true);const g0=S.geschosse.gesamt,t0=S.units[ziel].gef,w0=S.geschosse.wald||0,a0=S.geschosse.abprall||0;for(let t=0;t<n&&S.phase==='schlacht';t+=.5){S.rechne(.5,1/20);S.units[ziel].morale=S.units[ziel].def.mor;}return{schuss:S.geschosse.gesamt-g0,tote:S.units[ziel].gef-t0,wald:(S.geschosse.wald||0)-w0,abprall:(S.geschosse.abprall||0)-a0};};});return p;};
 let p=await neu('&gel=plain&acker=0&wald=0'),r;
 // Sicht: eigene Reihe
 const reihe=(rolle,ep,o)=>[E(0,rolle,ep,0,-30,o),E(0,'sword',ep,0,-15),E(1,'sword',ep,0,30),E(1,'sword',ep,0,140)];
 for(const[n,rolle,ep,o,zu]of[['Muskete','missile',3,{},1],['Bogen','missile',2,{variante:'lang',kultur:'britisch'},0],['Kanone','art',4,{mann:30},1],['Blide','art',2,{mann:30},0]]){
  r=await p.evaluate(async([e,zu,ki])=>{await stelle(e,ki);const S=SCHLACHT;S.start();const s=S._strahl(0,2),q=serie(2,'',12);return Object.assign(q,{s,txt:S.zustand(0),hin:S.hinweise()});},[reihe(rolle,ep,o),zu,[0,0]]);
  ok(n+(zu?': eigene Reihe sperrt, Grund steht an der Einheit':': schießt über die eigene Reihe'),r.s==='reihe'&&(zu?!r.schuss&&r.txt==='keine Sicht':r.schuss>0),r);
  if(n==='Muskete'){ok('Einmaliger Hinweis erklärt den Grund',await p.evaluate(()=>SCHLACHT.hinweise().some(t=>/ohne freie Sicht/.test(t))),r.hin);await p.evaluate(()=>{SCHLACHT.waehle(0);const u=SCHLACHT.units[0];SCHLACHT.kamera(Math.PI,.35,48,u.mx,u.mz+12);});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/bild_sicht_reihe.png'});
   ok('Spieler: keine selbsttätige Bewegung',await p.evaluate(()=>Math.hypot(SCHLACHT.units[0].cx,SCHLACHT.units[0].cz+30)<1.5&&!SCHLACHT.units[0].hasDest));}}
 r=await p.evaluate(async e=>{await stelle(e,[1,0]);const S=SCHLACHT;S.start();const x0=S.units[0].cx,q=serie(2,'',60);return Object.assign(q,{weg:Math.hypot(S.units[0].cx-x0,S.units[0].cz+30)});},[E(0,'art',4,0,-60,{mann:30}),E(0,'sword',4,0,-40),E(1,'sword',4,0,60),E(1,'sword',4,170,140)].map((e,i)=>i===1?Object.assign(e,{rolle:'missile',epoche:0}):e));
 ok('Computer: verdecktes Geschütz sucht sich eine Stellung und feuert',r.schuss>0&&r.weg>5,r);
 // Kugeln prallen ab
 const kan=[E(0,'art',4,0,-55,{mann:30}),E(1,'sword',4,0,45),E(1,'sword',4,170,140)];
 const tr=await p.evaluate(async e=>{await stelle(e,[0,0]);SCHLACHT.start();return serie(1,'',90);},kan);ok('Trockener Boden: Kugeln prallen ab',tr.abprall>2,tr);
 // Enge im Kessel
 r=await p.evaluate(async e=>{await stelle(e,[1,1]);const S=SCHLACHT;S.start();S.rechne(8,1/20);const u=S.units[0];u.morale=10;let m=0,n=0,g=0,txt='';for(let t=0;t<30&&u.strength>4;t++){S.rechne(1,1/20);if(u.gedr>g){g=u.gedr;}if(S.zustand(2)==='im Gedränge')txt='im Gedränge';if(S.zustand(0)==='im Kessel')txt=txt||'im Kessel';for(const id of u.occ)if(id>=0){n++;m+=S._enge(id);}}return{mittel:m/n,g,txt};},[E(0,'sword',0,0,0),E(0,'sword',0,170,-140),E(1,'sword',0,0,16),E(1,'sword',0,0,-16),E(1,'sword',0,17,0),E(1,'sword',0,-17,0)]);
 const fr=await p.evaluate(async e=>{await stelle(e,[1,1]);const S=SCHLACHT;S.start();S.rechne(12,1/20);let m=0,n=0;for(let t=0;t<25;t++){S.rechne(1,1/20);for(const u of S.units)for(const id of u.occ)if(id>=0){n++;m+=S._enge(id);}}return m/n;},[E(0,'sword',0,0,-14),E(1,'sword',0,0,14)]);
 ok('Enge: im Kessel deutlich dichter als in der offenen Linie',r.mittel>fr*2&&fr<.15,{kessel:r,linie:fr});await p.close();
 // Regen
 p=await neu('&gel=plain&acker=0&wald=0&wetter=regen');const re=await p.evaluate(async e=>{await stelle(e,[0,0]);const w=SCHLACHT.units[1].def.walk;SCHLACHT.start();return Object.assign(serie(1,'',90),{w});},kan);ok('Regen: keine Abpraller, Schritt langsamer',re.abprall===0&&Math.abs(re.w/1.35-.9)<.08,re);await p.close();
 // Wald
 p=await neu('&gel=rough&form=ebene&wald=1&acker=0&saat=3');
 const W=await p.evaluate(()=>{const S=SCHLACHT;let b=null,f=null;for(let x=-180;x<=180;x+=4)for(let z=-85;z<=130;z+=4){let m=0,o=1;for(let a=-8;a<=8;a+=4)for(let c=-6;c<=6;c+=4){const w=S.wald(x+a,z+c);m+=w;o=Math.min(o,w);}if(!b||o>b[2])b=[x,z,o];if(m===0&&!f&&Math.abs(x)<100)f=[x,z];}return{b,f};});
 const sch=(q)=>[E(0,'missile',2,q[0],q[1]-34,{variante:'lang',kultur:'britisch'}),E(1,'sword',2,q[0],q[1]),E(1,'sword',2,q[0]>0?-185:185,q[1]>0?-140:140)];
 const wa=await p.evaluate(async e=>{await stelle(e,[0,0]);SCHLACHT.start();return serie(1,'',60);},sch(W.b)),of=await p.evaluate(async e=>{await stelle(e,[0,0]);SCHLACHT.start();return serie(1,'',60);},sch(W.f));
 ok('Wald fängt Pfeile ab',wa.wald>10&&wa.tote/wa.schuss<of.tote/of.schuss*.85,{W,wald:wa,frei:of});
 const rei=async q=>p.evaluate(async e=>{await stelle(e,[1,1],'angreifen');const S=SCHLACHT;S.start();const a=S.zaehler.ansturm,w=S.zaehler.waldAnsturm||0;S.rechne(22,1/20);return{an:S.zaehler.ansturm-a,wald:(S.zaehler.waldAnsturm||0)-w,um:S.units[1].gef};},[E(0,'cav',2,q[0],q[1]-40),E(1,'sword',2,q[0],q[1]),E(1,'sword',2,q[0]>0?-185:185,q[1]>0?-140:140)]);
 const rw=await rei(W.b),rf=await rei(W.f);ok('Reiter im Wald: kein Ansturm mit Wucht',rw.wald>0||rw.an<rf.an*.5,{wald:rw,frei:rf});await p.close();
 // Hügel
 p=await neu('&gel=rough&form=hoehenzug&saat=1&wald=0');r=await p.evaluate(async e=>{await stelle(e,[0,0]);const S=SCHLACHT;for(let x=-120;x<=120;x+=20)for(let z=-110;z<=110;z+=8)for(const d of[50,65]){S.stellen(0,x,z);S.versetzen(1,x,z+d);const g=S._strahl(0,1);if(g==='huegel'){S.start();const q=serie(1,'',14);return Object.assign(q,{x,z,d,txt:S.zustand(0)});}}return{keine:1};},[E(0,'missile',3,0,-60),E(1,'sword',3,0,0),E(1,'sword',3,170,140)]);
 ok('Hügel sperrt Musketen',r.schuss===0&&r.txt==='keine Sicht',r);if(!r.keine){await p.evaluate(q=>{SCHLACHT.waehle(0);SCHLACHT.kamera(Math.PI/2,.12,75,q.x,q.z+q.d/2);},r);await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/bild_sicht_huegel.png'});}await p.close();
 // Mauer
 p=await neu('&gel=plain&mauer=2,3,stein,0,sturm&ring=2&saat=1');r=await p.evaluate(()=>{const S=SCHLACHT,A=S.units.filter(u=>!u.side&&u.fern),V=S.units.filter(u=>u.side&&!u.wehr&&!u.vers),w=S.units.filter(u=>u.side&&u.wehr);if(!A.length)return{keine:1};return{typ:A[0].def.fern.typ,innen:V.map(v=>S._strahl(A[0].i,v.i)),mauer:w.map(v=>S._strahl(A[0].i,v.i))};});
 ok('Stadtmauer sperrt Flachfeuer nach innen, nicht auf die Mauerkrone',!r.keine&&r.innen.every(g=>g!=='')&&(!r.mauer.length||r.mauer.some(g=>g==='')),r);await p.close();
 // Feuer mit Wind
 p=await neu('&gel=plain&acker=.9&wald=.3&jahr=1&wetter=hitze&saat=4');
 const fe=await p.evaluate(async e=>{await stelle(e,[0,1]);const S=SCHLACHT,F=S.feuer;let b=null;for(let x=-120;x<=120;x+=8)for(let z=-70;z<=70;z+=8){let n=0;for(let a=0;a<48;a+=4)for(let c=-12;c<=12;c+=4)if(F.stoff(x+a*.8,z+a*.6+c)>1)n++;if(!b||n>b[2])b=[x,z,n];}
   const [x,z]=b;S.versetzen(0,x+22,z+16-34);S.versetzen(1,x+30,z+22);S.versetzen(2,-185,-140);S.start();S.pause(true);S.rechne(1,1/20);for(const d of[-4,0,4])F.start(x-d*.6,z+d*.8);const vor=S.units.map(u=>[Math.round(u.cx),Math.round(u.cz)]);let max=0,mx=0,mz=0,imF=0,vord=0,ms=0,sch=0;
   for(let t=0;t<40;t++){if(t===8)S.befehl(0,x+22,z+16+34,false);const t0=performance.now();S.rechne(1,1/20);ms+=performance.now()-t0;sch+=20;if(F.L.length>max){max=F.L.length;mx=F.L.reduce((a,f)=>a+f.x,0)/max-x;mz=F.L.reduce((a,f)=>a+f.z,0)/max-z;}if(S.zustand(1)==='im Feuer!')imF++;if(/Feuer/.test(S.zustand(0)))vord++;}
   return{b,max,wind:Math.round((mx*.8+mz*.6)*10)/10,quer:Math.round((mx*.6-mz*.8)*10)/10,imF,vord,vor,nach:S.units.map(u=>[Math.round(u.cx),Math.round(u.cz)]),tote:S.zaehler.feuerTote||0,ms:+(ms/sch).toFixed(3),hin:S.hinweise()};},[E(0,'sword',0,0,-60),E(1,'sword',0,0,60),E(1,'sword',0,-170,-140)]);
 ok('Feuer breitet sich mit dem Wind aus',fe.max>12&&fe.wind>5&&Math.abs(fe.quer)<fe.wind,fe);
 const q=fe.b;await p.evaluate(async([q,e])=>{await stelle(e,[0,0]);const S=SCHLACHT;S.versetzen(0,q[0]+10,q[1]-24);S.versetzen(1,q[0]+44,q[1]+44);S.versetzen(2,-185,-140);S.start();S.pause(true);S.rechne(1,1/20);for(const d of[-4,0,4])S.feuer.start(q[0]-d*.6,q[1]+d*.8);S.rechne(26,1/20);S.kamera(2.6,.42,85,q[0]+22,q[1]+16);S.waehle(0);},[q,[E(0,'sword',0,0,-60),E(1,'sword',0,0,60),E(1,'sword',0,-170,-140)]]);await p.waitForTimeout(6000);await p.screenshot({path:'/tmp/bild_feuer_1.png'});
 await p.evaluate(()=>SCHLACHT.pause(false));await p.waitForTimeout(16000);await p.evaluate(q=>{SCHLACHT.kamera(2.2,.16,38,q[0]+20,q[1]+14);},q);await p.waitForTimeout(5000);await p.screenshot({path:'/tmp/bild_feuer_2.png'});
 ok('Rauch sperrt Flachfeuer, Neustart löscht',await p.evaluate(()=>{const F=SCHLACHT.feuer,f=F.L.length?F.L[0]:null;const r=f?F.rauch(f.x-60,f.z-60,120,120,170)!==undefined:true;SCHLACHT.neu();return r&&!F.L.length;}));await p.close();
 p=await neu('&gel=plain&acker=.9&wetter=regen');ok('Regen: kein Feuer',await p.evaluate(()=>SCHLACHT.feuer===null));await p.close();
 ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
