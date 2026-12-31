// Übergabe aushandeln (31.12.). node -r ./cloud.js uebergabe_t.js [port]   Bilder /tmp/bild_ueb_*.png
// Misst, wie oft und wozu es über viele Belagerungen kommt, prüft Folgen, Wortbruch, alte Spielstände und die Fragen an den Spieler.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^(Ausfall|Übergabe)/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
 const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto');
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));
 await p.route(/fonts\.g/,x=>x.abort());await p.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.route(/\/proto\//,x=>{const f=path.join(PROTO,decodeURIComponent(new URL(x.request().url()).pathname.replace(/^.*\/proto\//,'')));x.fulfill(fs.existsSync(f)?{body:fs.readFileSync(f),contentType:{'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(f)]||'application/javascript'}:{status:404,body:''});});
 await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 /* Belagerer (ich oder ein Computer) vor eine Stadt eines anderen Reichs stellen */
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();
  window.__paar=ich=>{const a=S.armies.find(x=>x.f==='rom'),pi=S.prov.findIndex((P,j)=>isAct(j)&&P.owner!=='rom'&&P.owner!=='frei'&&P.owner!=='horde'),o=S.prov[pi].owner;
    let g=a;if(!ich){g=S.armies.find(x=>x.f!=='rom'&&x.f!==o&&x.units.length);{const d=dip(g.f,o);d.st='war';d.truce=0;}}else{const d=dip('rom',o);d.st='war';d.truce=0;}
    S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);g.p=pi;g.inl=pi;g.st=null;g.boat=false;return{g,pi,o};};
  window.__heer=(g,n,cav)=>{g.units=[];for(let i=0;i<n;i++)g.units.push(newUnit(g.f,i<cav?'cav':i%3===2?'missile':i%2?'sword':'spear'));};});
 /* ---- Messung: je 60 Belagerungen: ich belagere, ich werde belagert, Computer gegen Computer ---- */
 const mess=await p.evaluate(()=>{const out={};window.__ai=()=>{const g=S.armies.find(x=>x.f!=='rom'&&x.units.length),pi=S.prov.findIndex((P,j)=>isAct(j)&&P.owner!=='rom'&&P.owner!==g.f&&P.owner!=='frei'&&P.owner!=='horde'),d=dip(g.f,S.prov[pi].owner);d.st='war';d.truce=0;S.armies=S.armies.filter(x=>x===g||x.p!==pi);g.p=pi;g.inl=pi;g.boat=false;return{g,pi};};
   const ich0=()=>{const x=__paar(true);return x;};
   const bel=()=>{const a=S.armies.find(x=>x.f==='rom'),pi=a.p,g=S.armies.find(x=>x.f!=='rom'&&x.units.length);S.prov[pi].owner='rom';const d=dip(g.f,'rom');d.st='war';d.truce=0;S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);a.p=[...ADJ[pi]].find(j=>isAct(j));g.p=pi;g.inl=pi;return{g,pi};};
   const snap=JSON.stringify(S);
   for(const art of['ichBelagere','ichBelagert','computer']){const M={n:0,mitAngebot:0,angebote:0,arten:{},runde:[],notBeimAngebot:[],uebergaben:0,fallSonst:0};
     for(let k=0;k<60;k++){S=JSON.parse(snap);UI.army=null;const x=art==='ichBelagere'?ich0():art==='ichBelagert'?bel():__ai(),g=x.g,pi=x.pi,P=S.prov[pi];__heer(g,4+k%7,k%3);P.b.walls=k%4;P.gar=Math.max(6,Math.round(garMax(pi)*(.4+.6*(k%5)/4)));
       g.mp=1;S.sieges={[pi]:{f:g.f,aid:g.id,t:0}};g.st='belagern';g.sieg=pi;if(art==='ichBelagere'){S.sieges[pi].plan=sgListe(pi).slice();S.sieges[pi].bau={};}S.ausQ=[];M.n++;
       const u0=uebergeben;let ue=0;uebergeben=(ti,kk,b)=>{ue++;M.arten[kk]=(M.arten[kk]||0)+1;M.notBeimAngebot.push(uebNot(ti));M.runde.push(S.sieges[ti].t);return u0(ti,kk,b);};
       let an=0;for(let r=0;r<12;r++){siegeRound();if(!S.sieges[pi])break;for(const q of S.ausQ.splice(0))if(q.ueb){an++;M.arten[q.kind]=(M.arten[q.kind]||0)+1;M.notBeimAngebot.push(uebNot(pi));M.runde.push(S.sieges[pi].t);}}
       uebergeben=u0;M.angebote+=an;M.mitAngebot+=an?1:0;M.uebergaben+=ue;}
     const med=L=>L.length?+(L.reduce((s,x)=>s+x,0)/L.length).toFixed(2):0;M.notBeimAngebot=med(M.notBeimAngebot);M.runde=med(M.runde);out[art]=M;}
   S=JSON.parse(snap);return out;});
 console.log('MESSUNG '+JSON.stringify(mess));
 for(const k of['ichBelagere','ichBelagert']){const a=mess[k].mitAngebot/mess[k].n;ok(`${k}: Angebot in einem Teil der Belagerungen, höchstens zwei je Belagerung`,a>=.2&&a<=.75&&mess[k].angebote<=2*mess[k].mitAngebot,a);}
 {const a=mess.computer.uebergaben/mess.computer.n;ok('Computer gegen Computer: maßvoll',a>=.05&&a<=.45,a);}
 /* ---- Folgen je Bedingung und Wortbruch ---- */
 let r=await p.evaluate(()=>{const snap=JSON.stringify(S),out={};
   for(const[k,b]of[['abzug',0],['ohne',0],['tribut',0],['abzug',1]]){S=JSON.parse(snap);S.sieges={};S.ausQ=[];S.capQ=[];const{g,pi}=__paar(true);__heer(g,9,1);const P=S.prov[pi],def=P.owner;P.gar=20;P.pop=3;P.tier=1;const h0=S.prov.reduce((s,Q,i)=>s+(Q.owner===def&&i!==pi?Q.gar:0),0),g0=S.fac.rom.gold,t0=trustOf('rom');
     S.sieges[pi]={f:g.f,aid:g.id,t:5};g.st='belagern';g.sieg=pi;const e=uebergeben(pi,k,!!b);
     out[k+(b?'_bruch':'')]={owner:S.prov[pi].owner,pop:+S.prov[pi].pop.toFixed(2),unrest:S.prov[pi].unrest,gold:Math.round(S.fac.rom.gold-g0),heim:S.prov.reduce((s,Q,i)=>s+(Q.owner===def&&i!==pi?Q.gar:0),0)-h0,ruf:trustOf('rom')-t0,gar:S.prov[pi].gar,frage:(S.capQ||[]).length,miss:+uebMiss('rom').toFixed(2),sieg:!!S.sieges[pi]};}
   S=JSON.parse(snap);return out;});
 console.log('FOLGEN '+JSON.stringify(r));
 ok('Freier Abzug: Stadt gehört mir, Besatzung kommt heim, keine Beute, keine Eroberungswahl',r.abzug.owner==='rom'&&r.abzug.heim>0&&r.abzug.gold===0&&r.abzug.frage===0&&r.abzug.ruf>0&&r.abzug.pop===3&&!r.abzug.sieg,r.abzug);
 ok('Ohne Waffen: weniger kommt heim, etwas Gold',r.ohne.heim<r.abzug.heim&&r.ohne.gold>0,r.ohne);
 ok('Tribut: mehr Gold, niemand zieht ab, wenig Unruhe',r.tribut.gold>r.ohne.gold&&r.tribut.heim===0&&r.tribut.unrest<=1,r.tribut);
 ok('Wortbruch: Plünderung, Ruf sinkt, Besatzung kommt nicht an, wirkt nach',r.abzug_bruch.ruf<0&&r.abzug_bruch.heim===0&&r.abzug_bruch.pop<3&&r.abzug_bruch.miss>.3,r.abzug_bruch);
 r=await p.evaluate(()=>{const snap=JSON.stringify(S);S.sieges={};const{g,pi}=__paar(true);__heer(g,9,1);const P=S.prov[pi];P.gar=8;S.sieges[pi]={f:g.f,aid:g.id,t:4};g.st='belagern';g.sieg=pi;const n=uebNot(pi),a=uebNimmtVerteidiger(pi,'abzug');S.fac.rom.wortbruch=S.turn;const b=uebNimmtVerteidiger(pi,'abzug');S.fac.rom.wortbruch=S.turn-UEB_FOLGE;const c=uebNimmtVerteidiger(pi,'abzug');S=JSON.parse(snap);return{n,a,b,c};});
 ok('Nach Wortbruch bleiben die Tore zu, nach 40 Runden wieder wie vorher',r.a&&!r.b&&r.c,r);
 r=await p.evaluate(()=>{const snap=JSON.stringify(S);S.sieges={};S.scen={id:'x'};const{g,pi}=__paar(true);S.sieges[pi]={f:g.f,aid:g.id,t:5};g.st='belagern';g.sieg=pi;const k=uebKann(pi);S=JSON.parse(snap);return k;});
 ok('in Geschichten aus',r===false);
 /* ---- Oberfläche ---- */
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});const txt=()=>p.evaluate(()=>document.getElementById('dialog').innerText.replace(/\s+/g,' '));const klick=re=>p.evaluate(re=>[...document.querySelectorAll('#dialog button')].find(x=>new RegExp(re).test(x.textContent)).click(),re);
 await p.evaluate(()=>{window.__snap=JSON.stringify(S);closeModal();S.sieges={};S.ausQ=[];const{g,pi}=__paar(true);__heer(g,9,1);S.prov[pi].gar=10;S.sieges[pi]={f:g.f,aid:g.id,t:5};g.st='belagern';g.sieg=pi;window.__pi=pi;UI.mode='army';UI.army=g.id;UI.sel=g.p;refresh();});
 await p.waitForTimeout(2500);await bild('ueb_leiste');ok('Knopf „Übergabe“ beim belagernden Heer',!!await p.$('[data-lt="uebergabe"]'));
 await p.click('[data-lt="uebergabe"]');await p.waitForTimeout(1500);await bild('ueb_fordern');ok('drei Bedingungen zur Wahl',await p.evaluate(()=>document.querySelectorAll('#dialog [data-ueb]').length===3));
 await p.click('#dialog [data-ueb="abzug"]');await p.waitForTimeout(3500);await bild('ueb_wort');let t=await txt();ok('angenommen: Wort halten oder brechen',/Wort halten/.test(t)&&/Wort brechen/.test(t),t.slice(0,200));
 await klick('Wort halten');await p.waitForTimeout(1500);await bild('ueb_bericht');ok('Bericht, Stadt gehört mir',await p.evaluate(()=>S.prov[__pi].owner==='rom'),await txt());
 await p.evaluate(()=>{closeModal();S=JSON.parse(__snap);S.sieges={};S.ausQ=[];const{g,pi}=__paar(true);__heer(g,9,1);S.prov[pi].gar=10;S.sieges[pi]={f:g.f,aid:g.id,t:4};g.st='belagern';g.sieg=pi;window.__pi=pi;S.ausQ=[{ueb:1,von:'stadt',kind:'tribut',ti:pi,aid:g.id}];refresh();});
 await p.waitForFunction(()=>!document.getElementById('modal').hidden&&/Bote/.test(document.getElementById('dialog').innerText),null,{polling:500,timeout:60000});await p.waitForTimeout(1500);await bild('ueb_bote');await klick('Ablehnen');await p.waitForTimeout(500);ok('Ablehnen: die Belagerung geht weiter',await p.evaluate(()=>!!siegeAt(__pi)));
 await p.evaluate(()=>{closeModal();S=JSON.parse(__snap);S.sieges={};S.ausQ=[];const a=S.armies.find(x=>x.f==='rom'),pi=a.p,g=S.armies.find(x=>x.f!=='rom'&&x.units.length);S.prov[pi].owner='rom';const d=dip(g.f,'rom');d.st='war';d.truce=0;S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);__heer(g,9,1);a.p=[...ADJ[pi]].find(j=>isAct(j));g.p=pi;g.inl=pi;g.st='belagern';g.sieg=pi;S.sieges[pi]={f:g.f,aid:g.id,t:4};S.prov[pi].gar=14;window.__pi=pi;S.fac[g.f].wortbruch=S.turn-3;UI.mode='prov';UI.sel=pi;UI.army=null;S.ausQ=[{ueb:1,von:'heer',kind:'abzug',ti:pi,aid:g.id}];refresh();});
 await p.waitForFunction(()=>!document.getElementById('modal').hidden&&/Herold vor/.test(document.getElementById('dialog').innerText),null,{polling:500,timeout:60000});await p.waitForTimeout(1500);await bild('ueb_forderung');t=await txt();ok('Forderung mit Warnung vor dem Wortbrüchigen',/schon einmal/.test(t),t.slice(0,200));
 await klick('Ablehnen');await p.waitForTimeout(2000);await bild('ueb_ort');ok('Knopf „Übergabe“ in der belagerten Stadt',!!await p.$('[data-lt="uebergabe"]'));
 await p.click('[data-lt="uebergabe"]');await p.waitForTimeout(3500);await bild('ueb_anbieten');await p.click('#dialog [data-ueb="abzug"]');await p.waitForTimeout(1500);t=await txt();ok('Anbieten führt zu Antwort und Bericht',/übergeben|Wort gebrochen|Abgelehnt/.test(t),t.slice(0,160));
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
