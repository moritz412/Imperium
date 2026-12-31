// Sonde: Gemälde-Seiten ansehen
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.env.PORT||'8772';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,300)));
 const F=path.join(__dirname,'../imperium.html');await p.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));await p.route(/fonts\.g/,x=>x.abort());await p.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 await p.evaluate(()=>{window.showEvent=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();pkLoad('pk_belag3');});await p.waitForFunction(()=>!!PKU.ev_mine_a1,null,{timeout:60000,polling:500});
 console.log(JSON.stringify(await p.evaluate(()=>{const o={};const f=S.player;for(const[c,e]of[['latein',0],['latein',2],['latein',3],['latein',4],['arabisch',2],['chinesisch',0],['indisch',2]]){S.fac[f].culO=c;S.epoch=e;o[c+e]=['ausfall','mine','scheinflucht'].map(belBild);}delete S.fac[f].culO;S.epoch=0;return o;})));
 await p.evaluate(()=>{const e=S.armies.find(x=>x.f!=='rom'&&x.units.length),pi=capitalOf('rom');window.__pi=pi;{const d=dip('rom',e.f);d.st='war';}S.armies=S.armies.filter(x=>x===e||x.p!==pi);e.p=pi;e.st='belagern';e.sieg=pi;S.prov[pi].gar=40;S.sieges={[pi]:{f:e.f,aid:e.id,t:3}};ausBefehl(pi);});
 const bild=async n=>{await p.waitForTimeout(4500);await p.screenshot({path:`/tmp/bild_bel_${n}.png`,timeout:120000});};await bild('befehl');
 await p.evaluate(()=>{closeModal();uebWort&&0;const pi=__pi,e=S.armies.find(x=>x.id===S.sieges[pi].aid);S.sieges[pi].mine={t:2,n:3,turn:0,k:100,ok:0,gesehen:1};mineFrage(pi);});await bild('mine');
 await p.evaluate(()=>{closeModal();const pi=__pi;S.epoch=2;uebVerhandeln(pi);});await bild('rat');
 await p.evaluate(()=>{closeModal();const a=S.armies.find(x=>x.f==='rom'),pi=S.prov.findIndex((P,j)=>isAct(j)&&P.owner!=='rom'&&P.owner!=='frei'&&P.owner!=='horde');S.epoch=0;{const d=dip('rom',S.prov[pi].owner);d.st='war';d.truce=0;}S.armies=S.armies.filter(x=>x===a||x.p!==pi);a.p=pi;a.inl=null;a.st='belagern';a.sieg=pi;S.sieges[pi]={f:'rom',aid:a.id,t:3,doppel:1,ringT:0,plan:[],bau:{},mine:{ok:1}};mineFrage(pi);});await bild('einsturz');
 await p.evaluate(()=>{closeModal();const x=S.armies.find(q=>q.f==='rom');dringMeldung(x.sieg);});await bild('ring');
 console.log('Fehler',JSON.stringify(errs));await b.close();})();
