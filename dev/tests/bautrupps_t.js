// Bautrupps im Gerätebau und Ausfall-Seite (31.12.). node -r ./cloud.js bautrupps_t.js [port]   Bilder /tmp/bild_trupp_*.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^(Gerät|Mine|Doppelring|Ausfall)/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
 const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto');
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));
 await p.route(/fonts\.g/,x=>x.abort());await p.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.route(/\/proto\//,x=>{const f=path.join(PROTO,decodeURIComponent(new URL(x.request().url()).pathname.replace(/^.*\/proto\//,'')));x.fulfill(fs.existsSync(f)?{body:fs.readFileSync(f),contentType:{'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(f)]||'text/html; charset=utf-8'}:{status:404,body:''});});
 await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();window.__snap=JSON.stringify(S);
  window.__bel=(n,mauern)=>{S=JSON.parse(__snap);S.sieges={};S.ausQ=[];const a=S.armies.find(x=>x.f==='rom'),pi=S.prov.map((P,j)=>j).find(j=>isAct(j)&&!['rom','frei','horde'].includes(S.prov[j].owner)&&pter(j)!=='mountain'&&festVon(j).graben!=='wasser'&&pKind(j)!=='burg');
    {const d=dip('rom',S.prov[pi].owner);d.st='war';d.truce=0;}S.armies=S.armies.filter(x=>x===a||x.p!==pi);a.p=pi;a.inl=null;a.units=[];for(let i=0;i<n;i++)a.units.push(newUnit('rom',i%3===2?'missile':i%2?'sword':'spear'));
    S.prov[pi].b.walls=mauern;S.prov[pi].gar=60;S.fac.rom.gold=2000;a.st='belagern';a.sieg=pi;a.mp=1;S.sieges[pi]={f:'rom',aid:a.id,t:0,plan:[],bau:{},w2:1};window.__pi=pi;return{a,pi,s:S.sieges[pi]};};});
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 let r=await p.evaluate(()=>{const z=n=>{const{a,s}=__bel(n,2);return[armyMen(a),btZahl(s)];};return{heer:[z(2),z(5),z(9),z(14),z(20)]};});
 ok('Zahl der Trupps wächst mit dem Heer, 1 bis 4',r.heer.every(x=>x[1]>=1&&x[1]<=4)&&r.heer[0][1]<r.heer[4][1],r);
 r=await p.evaluate(()=>{const lauf=(n,runden,wie)=>{const{s,pi}=__bel(n,2);if(wie)wie(s,pi);const L=[];for(let i=0;i<runden;i++){S.turn++;const G=S.prov[pi].gar;siegeRound();S.prov[pi].gar=G;S.ausQ=[];const e=siegeEq('rom',pi);L.push({lad:s.bau.lad||0,nlad:e.nlad,ram:!!e.ram,tow:!!e.tow});}return{tr:btZahl(s),graben:festVon(pi).graben||'',L};};
   return{auto:lauf(9,6),klein:lauf(3,4),leitern:lauf(14,2,(s,pi)=>{s.ls=3;s.tr=['lad','lad','lad','lad'];}),ruht:lauf(9,2,s=>{btZahl(s);s.tr=[null,null,null,null];})};});
 console.log('MESSUNG '+JSON.stringify(r));
 /* der Turm kommt je nach Graben der zufälligen Stadt später, bei Wassergraben nie */
 ok('ohne Zutun entstehen Leitern und Rammbock',r.auto.L[1].nlad===4&&r.auto.L[1].ram&&(r.auto.graben==='wasser'||r.auto.L.some(x=>x.tow)),r.auto);
 ok('ein Trupp ist langsamer',r.klein.L[0].nlad===2&&!r.klein.L[1].ram,r.klein);
 ok('drei Leiterbündel ergeben sechs Leitern',r.leitern.L[0].nlad===6,r.leitern);
 ok('ruhende Trupps bauen nichts',r.ruht.L[1].lad===0,r.ruht);
 r=await p.evaluate(()=>{const{s,pi}=__bel(9,2);minStart(pi,'rom');dringStart(pi,'rom');const tr=btTrupps(s).slice(),m=s.mine&&s.mine.t,d=s.dring&&s.dring.t;const R0=Math.random;Math.random=()=>.99;S.turn++;siegeRound();Math.random=R0;S.ausQ=[];const a={tr,m,d,m2:s.mine?s.mine.t:null,d2:s.dring.t};
   s.tr=s.tr.map(()=>null);S.turn++;siegeRound();S.ausQ=[];a.m3=s.mine?s.mine.t:null;a.d3=s.dring.t;
   const alt=__bel(9,2);delete alt.s.w2;alt.s.bau={lad:1,ram:1};const e=siegeEq('rom',alt.pi);a.altLad=alt.s.bau.lad;a.altRam=!!e.ram===(SGER.ram.r(festVon(alt.pi))===1);
   const sz=__bel(9,2);S.scen={id:'x'};a.sz=btAn(sz.s);S.scen=null;return a;});
 ok('Stollen und Ring belegen Trupps und ruhen ohne sie',r.tr.includes('mine')&&r.tr.includes('dring')&&r.m2===r.m-1&&r.d2===r.d-1&&r.m3===r.m2&&r.d3===r.d2,r);
 ok('alter Spielstand wird umgerechnet, Geschichten bleiben wie bisher',r.altLad===2&&r.altRam&&!r.sz,r);
 await p.evaluate(()=>{const{a,pi}=__bel(11,2);UI.army=a.id;showSiegeStart(a,pi);});await p.waitForTimeout(3500);await bild('trupp_karte');
 await p.click('#dialog [data-sg="tow"]');await p.click('#dialog [data-ls="3"]');await p.click('#dialog [data-mine]');await p.waitForTimeout(800);await bild('trupp_verteilt');
 ok('Antippen verteilt die Trupps',await p.evaluate(()=>{const s=S.sieges[__pi];return s.tr.includes('tow')&&s.ls===3&&s.tr.includes('mine');}),await p.evaluate(()=>S.sieges[__pi].tr));
 await p.click('#dialog [data-bt="0"]');ok('Antippen eines Trupps gibt ihn frei oder lässt ihn ruhen',await p.evaluate(()=>[null,''].includes(S.sieges[__pi].tr[0])),await p.evaluate(()=>S.sieges[__pi].tr));
 /* Sturm: so viele Leitern wie gebaut stehen auf dem Feld */
 for(const ls of[1,3]){await p.evaluate(ls=>{closeModal();const{a,pi,s}=__bel(9,2);s.ls=ls;s.t=4;s.bau={lad:ls};eschStart({a,ti:pi,playerAttacker:true,done:()=>{}});},ls);
   await p.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});await p.waitForTimeout(5000);
   const n=await p.evaluate(()=>{const G=ESCH.api._ger;return G?G.L.filter(g=>g.art==='lad').length:null;});ok(`Sturm: ${2*ls} Leitern auf dem Feld`,n===2*ls,n);await bild('trupp_sturm_'+2*ls);
   await p.evaluate(()=>ESCH.api.kiSeiten(true,true));await p.evaluate(()=>{const A=ESCH.api;A.start();let t=0;while(A.phase==='schlacht'&&t<600){A._sim(10);t+=10;}});
   await p.waitForFunction(()=>!ESCH||document.querySelector('#esch #bNoch'),null,{polling:1000,timeout:120000});await p.evaluate(()=>{const x=document.querySelector('#esch #bNoch');x&&x.click();});await p.waitForFunction(()=>!ESCH,null,{polling:500,timeout:120000});}
 /* Ausfall befehlen */
 await p.evaluate(()=>{closeModal();S=JSON.parse(__snap);S.sieges={};S.ausQ=[];const e=S.armies.find(x=>x.f!=='rom'&&x.units.length),pi=capitalOf('rom');{const d=dip('rom',e.f);d.st='war';d.truce=0;}S.armies=S.armies.filter(x=>x===e||x.p!==pi);e.p=pi;e.st='belagern';e.sieg=pi;S.prov[pi].gar=40;
   S.sieges[pi]={f:e.f,aid:e.id,t:3};ausBefehl(pi);});await p.waitForTimeout(3000);await bild('trupp_ausfall');
 ok('Ausfall-Seite sagt, wo das Gerät steht',await p.evaluate(()=>/im Lager vor der Stadt/.test(document.getElementById('dialog').innerText)));
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
