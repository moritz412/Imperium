// Doppelter Belagerungsring (31.12.). node -r ./cloud.js ring_t.js [port]   Bilder /tmp/bild_ring_*.png
// Karte, Kosten, Wirkung (Aushungern, Ausfälle, Entsatz), Häufigkeit beim Computer, alte Spielstände, Entsatzschlacht am doppelten Wall.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^(Ausfall|Übergabe|Doppelring)/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
 const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto');
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));
 await p.route(/fonts\.g/,x=>x.abort());await p.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.route(/\/proto\//,x=>{const f=path.join(PROTO,decodeURIComponent(new URL(x.request().url()).pathname.replace(/^.*\/proto\//,'')));x.fulfill(fs.existsSync(f)?{body:fs.readFileSync(f),contentType:{'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(f)]||'application/javascript'}:{status:404,body:''});});
 await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 /* Belagerer (ich oder ein Computer) vor eine Stadt eines anderen Reichs stellen */
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();
  window.__paar=(ich,k)=>{const a=S.armies.find(x=>x.f==='rom'),L=S.prov.map((P,j)=>j).filter(j=>isAct(j)&&!['rom','frei','horde'].includes(S.prov[j].owner)),pi=L[((k||0)*7)%L.length],o=S.prov[pi].owner;
    let g=a;if(!ich){g=S.armies.find(x=>x.f!=='rom'&&x.f!==o&&x.units.length);{const d=dip(g.f,o);d.st='war';d.truce=0;}}else{const d=dip('rom',o);d.st='war';d.truce=0;}
    S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);g.p=pi;g.inl=pi;g.st=null;g.boat=false;return{g,pi,o};};
  window.__heer=(g,n,cav)=>{g.units=[];for(let i=0;i<n;i++)g.units.push(newUnit(g.f,i<cav?'cav':i%3===2?'missile':i%2?'sword':'spear'));};});
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 /* ---- Regeln und Messung ---- */
 let r=await p.evaluate(()=>{const snap=window.__snap=JSON.stringify(S),neu=()=>{S=JSON.parse(snap);S.sieges={};S.ausQ=[];};neu();const{g,pi}=__paar(true);__heer(g,8,1);S.fac.rom.gold=1000;g.st='belagern';g.sieg=pi;g.mp=1;S.sieges[pi]={f:g.f,aid:g.id,t:1,plan:[],bau:{}};
   const karte=/data-dring/.test(sgKarten(pi)),k=dringKosten(),a=dringStart(pi,'rom'),zahlt=1000-S.fac.rom.gold,ab=dringAb(pi),zur=S.fac.rom.gold;dringStart(pi,'rom');const L=[];S.prov[pi].gar=60;for(let i=0;i<3;i++){S.turn++;dringRunde();L.push(S.sieges[pi].dring.t+(S.sieges[pi].doppel?'!':''));}
   const d=S.sieges[pi],mul=ringMul(d),alt=ringMul({ringT:0}),ohne=ringMul({});neu();S.scen={id:'x'};S.sieges[pi]={f:g.f,aid:g.id,t:1,plan:[],bau:{}};const sz=/data-dring/.test(sgKarten(pi));
   neu();S.sieges[pi]={f:'rom',aid:g.id,t:3,ringT:0,plan:[],bau:{}};const altK=/data-dring/.test(sgKarten(pi)),altOn=ringOn(S.sieges[pi])&&!dringOn(pi);neu();return{karte,k,a,zahlt,ab,zur,L,mul,alt,ohne,sz,altK,altOn};});
 ok('Karte im Gerätebau, Gold bezahlt, in derselben Runde zurücknehmbar, nach 3 Runden geschlossen',r.karte&&r.a&&r.zahlt===r.k&&r.ab&&r.zur===1000&&r.L.join()==='2,1,0!'&&r.mul>r.alt&&r.alt>r.ohne,r);
 ok('in Geschichten keine Karte; alter Spielstand mit Ring läuft weiter',!r.sz&&!r.altK&&r.altOn,r);
 r=await p.evaluate(()=>{const snap=__snap,R0=Math.random;const out={};
   for(const art of['ohne','mit']){let a=7;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const u0=uebRunde;uebRunde=()=>{};let n=0,aus=0,runden=0,fall=0;
     for(let k=0;k<120;k++){S=JSON.parse(snap);S.sieges={};S.ausQ=[];S.capQ=[];const{g,pi}=__paar(true,k);__heer(g,8,k%3);const P=S.prov[pi];P.b.walls=1+k%3;P.gar=Math.max(12,Math.round(garMax(pi)*(.6+.4*(k%5)/4)));g.st='belagern';g.sieg=pi;g.mp=1;S.fac.rom.gold=1000;S.sieges[pi]={f:g.f,aid:g.id,t:0,plan:[],bau:{}};
       if(art==='mit')dringStart(pi,'rom');let hat=0,rd=0;for(let i=0;i<12&&S.sieges[pi];i++){S.turn++;siegeRound();ringRound();S.ausQ=[];rd++;if(S.sieges[pi]&&S.sieges[pi].aus)hat=1;}n++;aus+=hat;runden+=rd;fall+=S.prov[pi].owner==='rom'?1:0;}
     uebRunde=u0;out[art]={n,ausfaelle:+(aus/n).toFixed(2),rundenBisFall:+(runden/n).toFixed(2),gefallen:fall};}
   /* Computer als Belagerer: wie oft baut er */
   {let n=0,gebaut=0,fertig=0;for(let k=0;k<120;k++){S=JSON.parse(snap);S.sieges={};S.ausQ=[];const{g,pi}=__paar(false,k);__heer(g,8,k%3);const P=S.prov[pi];P.b.walls=1+k%3;P.gar=Math.max(12,Math.round(garMax(pi)*.9));g.st='belagern';g.sieg=pi;S.fac[g.f].gold=k%2?900:100;S.sieges[pi]={f:g.f,aid:g.id,t:0};
       let h=0,f=0;for(let i=0;i<8&&S.sieges[pi];i++){S.turn++;siegeRound();S.ausQ=[];const s=S.sieges[pi];if(s&&s.dring)h=1;if(s&&s.doppel)f=1;}n++;gebaut+=h;fertig+=f;}out.computer={n,gebaut:+(gebaut/n).toFixed(2),fertig:+(fertig/n).toFixed(2)};}
   Math.random=R0;S=JSON.parse(snap);return out;});
 console.log('MESSUNG '+JSON.stringify(r));
 ok('doppelter Ring: kürzere Vorräte, weniger Ausfälle',r.mit.rundenBisFall<r.ohne.rundenBisFall&&r.mit.ausfaelle<r.ohne.ausfaelle*.75,r);
 ok('Computer nutzt ihn maßvoll',r.computer.gebaut>.02&&r.computer.gebaut<.3,r.computer);
 /* ---- Oberfläche ---- */
 await p.evaluate(()=>{closeModal();S=JSON.parse(__snap);S.sieges={};S.ausQ=[];const{g,pi}=__paar(true);__heer(g,9,1);S.prov[pi].b.walls=2;S.prov[pi].gar=30;S.fac.rom.gold=500;g.st='belagern';g.sieg=pi;g.mp=1;S.sieges[pi]={f:g.f,aid:g.id,t:1,plan:['lad'],bau:{}};window.__pi=pi;window.__g=g.id;showSiegeStart(g,pi);});
 await p.waitForTimeout(3500);await bild('ring_karte');await p.click('#dialog [data-dring]');await p.waitForTimeout(800);await bild('ring_gewaehlt');ok('Karte antippen baut',await p.evaluate(()=>!!S.sieges[__pi].dring));
 await p.evaluate(()=>{closeModal();const d=S.sieges[__pi].dring;d.turn--;d.t=1;dringRunde();refresh();});
 await p.waitForFunction(()=>!document.getElementById('modal').hidden&&/Entsatzheer/.test(document.getElementById('dialog').innerText),null,{polling:500,timeout:60000});await p.waitForTimeout(2500);await bild('ring_fertig');await p.evaluate(()=>closeModal());
 /* ---- Entsatzschlacht am doppelten Wall: Antike und Neuzeit, mit und ohne ---- */
 for(const[name,epo,doppel]of[['antike',0,1],['antike_einfach',0,0],['neuzeit',3,1]]){
   await p.evaluate(([epo,doppel])=>{closeModal();S=JSON.parse(__snap);S.epoch=epo;S.sieges={};S.ausQ=[];const a=S.armies.find(x=>x.f==='rom'),{g,pi}=__paar(true);const o=S.prov[pi].owner,e=S.armies.find(x=>x.f===o&&x.units.length)||g;
     __heer(a,9,2);let E=S.armies.find(x=>x.f===o);if(!E){E=createArmy(o,capitalOf(o),['sword'],1)||S.armies.find(x=>x.f===o);}__heer(E,9,2);{const d=dip('rom',o);d.st='war';d.truce=0;}S.armies=S.armies.filter(x=>x===a||x===E||x.p!==pi);a.p=pi;a.inl=pi;a.st='belagern';a.sieg=pi;S.sieges[pi]={f:'rom',aid:a.id,t:3,plan:[],bau:{},doppel,ringT:doppel?0:null};
     E.p=pi;E.mp=2;window.__pi=pi;lagerWahl(E,pi,()=>{});},[epo,doppel]);
   await p.waitForTimeout(1200);if(doppel&&!epo){await bild('ring_entsatz_frage');}
   await p.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(x=>/Schlacht schlagen/.test(x.textContent)).click());
   await p.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});await p.waitForTimeout(6000);
   const v=await p.evaluate(()=>{const W=ESCH.api.feldwerk,L=W.lager,z=t=>W.seg.filter(s=>s.t===t).length;return{typ:L&&L.typ,segs:W.seg.length,schanz:z('schanz'),pfaehle:z('pfaehle'),reiter:z('reiter'),vorn:W.seg.filter(s=>((s.az+s.bz)/2-L.z0)*L.s<-5).length,ein:ESCH.api.units.filter(u=>u.name==='Garnison').length,stand:W.bild.stand()};});
   console.log('LAGER '+name+' '+JSON.stringify(v));
   ok(`${name}: ${doppel?'zweites Werk vor der Front':'nur ein Lager'}, keine Garnison im Entsatzheer`,!!v.typ&&(doppel?v.vorn>6&&v.ein===0:v.vorn===0),v);
   await p.evaluate(()=>{const A=ESCH.api,W=A.feldwerk;A.kamera(.0,.8,150,0,W.lager.z0-W.lager.s*4);});await p.waitForTimeout(3500);await bild('ring_'+name);
   await p.evaluate(()=>{const A=ESCH.api,W=A.feldwerk;A.kamera(.8,.5,60,30,W.lager.z0);});await p.waitForTimeout(2500);await bild('ring_'+name+'_nah');
   const e=await p.evaluate(()=>{const A=ESCH.api;A.kiSeiten(true,true);A.start();let t=0;while(A.phase==='schlacht'&&t<2400){A._sim(10);t+=10;}return{sek:Math.round(A.schlachtZeit),phase:A.phase,erg:A.ergebnis,breschen:A.feldwerk.stand().breschen};});
   console.log('SCHLACHT '+name+' '+JSON.stringify(e));ok(`${name}: Schlacht läuft zu Ende`,e.phase!=='schlacht',e);
   await p.waitForFunction(()=>!ESCH||document.querySelector('#esch #bNoch'),null,{polling:1000,timeout:120000});await p.evaluate(()=>{const x=document.querySelector('#esch #bNoch');x&&x.click();});await p.waitForFunction(()=>!ESCH,null,{polling:500,timeout:120000});await p.waitForTimeout(1500);}
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
