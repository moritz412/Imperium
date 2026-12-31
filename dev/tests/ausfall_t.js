// Ausfall der Besatzung (31.12.). node -r ./cloud.js ausfall_t.js [port]   Bilder /tmp/bild_aus_*.png
// Misst Häufigkeit und Verluste über viele Belagerungen, prüft Regeln und alte Spielstände, schlägt beide Nachtschlachten.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^Ausfall/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
 const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto');
 await p.addInitScript(()=>{let a=20261231;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};});   // feste Saat: sonst hing der Anteil an der Startwelt (0,18 bis 0,43)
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
 /* ---- Messung: 60 Belagerungen, je 7 Runden ---- */
 const mess=await p.evaluate(()=>{const out={},snap=JSON.stringify(S);for(const ich of[true,false]){const M={n:0,aus:0,bemerkt:0,gut:0,geraet:0,feind:[],eigen:[],runde:[],unbemerkt:{feind:[]}};
    for(let k=0;k<180;k++){S=JSON.parse(snap);S.sieges={};S.ausQ=[];S.capQ=[];const{g,pi}=__paar(ich,k);if(!atWar(g.f,S.prov[pi].owner))throw new Error('kein Krieg');__heer(g,8,k%3);const P=S.prov[pi];P.b.walls=1+k%3;P.gar=Math.max(8,Math.round(garMax(pi)*(.5+.5*(k%5)/4)));
      g.mp=1;S.sieges[pi]={f:g.f,aid:g.id,t:0};g.st='belagern';g.sieg=pi;if(ich){S.sieges[pi].plan=sgListe(pi).slice();S.sieges[pi].bau={};}
      const zr=window.__alt||(window.__alt=ausRechne);ausRechne=(ti,a,merk)=>{const m0=armyMen(a),r=zr(ti,a,merk);M.aus++;M.bemerkt+=merk?1:0;M.gut+=r.gut?1:0;M.geraet+=r.weg.length;M.feind.push(r.v.feind/m0);M.eigen.push(r.v.eigen);M.runde.push(S.sieges[ti]?S.sieges[ti].t:0);return r;};
      M.n++;for(let r=0;r<7;r++){siegeRound();if(!S.sieges[pi])break;for(const q of S.ausQ.splice(0))if(!q.bericht&&!q.ueb&&!q.dring&&!q.mine)ausRechne(pi,g,true);}
      ausRechne=zr;}
    const med=L=>L.length?+(L.reduce((s,x)=>s+x,0)/L.length).toFixed(3):0;
    out[ich?'spielerBelagert':'computerBelagert']={belagerungen:M.n,ausfaelle:M.aus,anteil:+(M.aus/M.n).toFixed(2),bemerkt:M.bemerkt,ausfallErfolg:M.gut,geraetVerbrannt:M.geraet,belagererVerlustSchnitt:med(M.feind),garnisonVerlustMannSchnitt:med(M.eigen),rundeSchnitt:med(M.runde)};}
   S=JSON.parse(snap);return out;});
 console.log('MESSUNG '+JSON.stringify(mess));
 for(const k in mess)ok(`${k}: Ausfall in etwa jeder dritten Belagerung (180, viele Städte)`,mess[k].anteil>=.22&&mess[k].anteil<=.48,mess[k].anteil);
 /* ---- Regeln ---- */
 let r=await p.evaluate(()=>{S.sieges={};S.ausQ=[];const{g,pi}=__paar(true);__heer(g,8,1);const P=S.prov[pi];P.b.walls=2;P.gar=20;
   S.sieges[pi]={f:g.f,aid:g.id,t:3};g.st='belagern';g.sieg=pi;const alt={lust:ausLust(pi),geraet:ausGeraet(pi)};   // alter Spielstand: kein plan, kein aus
   const r1=ausRechne(pi,g,false);const nach=ausLust(pi),verz=S.sieges[pi].verz,e=siegeEq(g.f,pi);
   S.sieges[pi]={f:g.f,aid:g.id,t:3,aus:1,ausT:S.turn};P.fe={tor:'ausfall'};P.feK=9;const m0=armyMen(g),fa=festVon(pi).tor;festRunde();const gleich=armyMen(g)===m0;S.sieges[pi].ausT=S.turn-1;festRunde();const sonst=armyMen(g)<m0;
   return{alt,weg:r1.weg,v:r1.v,nach,verz,lad:e.lad,fa,gleich,sonst,gar:P.gar,json:JSON.stringify(S.sieges).length};});
 ok('alter Spielstand: Belagerung ohne neue Felder geht weiter, danach kein zweiter Ausfall',r.alt.lust>0&&r.nach===0,r);
 ok('Ausfallpforte: in der Runde des Ausfalls zählt ihr Abzug nicht zusätzlich',r.fa==='ausfall'&&r.gleich&&r.sonst,{fa:r.fa,gleich:r.gleich,sonst:r.sonst});
 /* ---- Oberfläche und die beiden Nachtschlachten ---- */
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 const schlacht=async(name)=>{await p.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});await p.waitForTimeout(6000);
   const v=await p.evaluate(()=>{const A=ESCH.api,W=A.feldwerk;return{seite:W.lager&&W.seite,geraet:W.items.filter(o=>o.geraet).map(o=>o.geraet),netze:W.items.filter(o=>o.netz).length,ein:A.units.map(u=>[u.side,u.state==='wartet'?'w':'',Math.round(u.cz),u.strength])};});
   ok(`${name}: Lager mit Gerät vor dem Wall`,v.geraet.length>=2&&v.netze===v.geraet.length,v);
   await bild(name+'_auf');
   await p.evaluate(()=>{const A=ESCH.api;A.kiSeiten(true,true);A.start();A._sim(35);});await p.waitForTimeout(2500);await bild(name+'_kampf');
   const e=await p.evaluate(()=>{const A=ESCH.api,W=A.feldwerk;let t=35;while(A.phase==='schlacht'&&t<400){A._sim(10);t+=10;}return{sek:Math.round(A.schlachtZeit),phase:A.phase,brennt:W.items.filter(o=>o.geraet&&o.st>0).map(o=>o.geraet),erg:A.ergebnis,verl:A.ergebnisDaten(false).einheiten.map(u=>[u.seite,u.name,u.np,u.rest,u.geflohen,u.kills])};});
   console.log('SCHLACHT '+name+' '+JSON.stringify(e));await p.waitForTimeout(2500);await bild(name+'_nach');
   await p.waitForFunction(()=>!ESCH||document.querySelector('#esch #bNoch'),null,{polling:1000,timeout:120000});await p.evaluate(()=>{const x=document.querySelector('#esch #bNoch');x&&x.click();});
   await p.waitForFunction(()=>!ESCH&&!document.getElementById('modal').hidden,null,{polling:500,timeout:120000});await p.waitForTimeout(5000);await bild(name+'_bericht');
   const t=await p.evaluate(()=>document.getElementById('dialog').innerText);ok(`${name}: Schlacht endet mit Bericht`,/Verluste/i.test(t)&&e.phase!=='schlacht',t.replace(/\s+/g,' ').slice(0,200));
   await p.evaluate(()=>closeModal());return e;};
 /* Computer fällt aus, ich halte das Lager */
 await p.evaluate(()=>{closeModal();S.sieges={};S.ausQ=[];const{g,pi}=__paar(true);__heer(g,9,2);const P=S.prov[pi];P.b.walls=2;P.gar=30;S.sieges[pi]={f:g.f,aid:g.id,t:4,plan:['lad','ram','tow'],bau:{lad:1,ram:1,tow:3}};g.st='belagern';g.sieg=pi;
   window.__g=g.id;window.__pi=pi;S.ausQ=[{ti:pi,aid:g.id}];refresh();});
 await p.waitForFunction(()=>!document.getElementById('modal').hidden&&/Ausfall aus/.test(document.getElementById('dialog').innerText),null,{polling:500,timeout:60000});await p.waitForTimeout(2500);await bild('aus_frage_lager');
 ok('Frage an den Belagerer: Berechnen oder Selbst führen',await p.evaluate(()=>/Berechnen/.test(document.getElementById('dialog').innerText)&&/Selbst führen/.test(document.getElementById('dialog').innerText)));
 await p.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(x=>/Selbst/.test(x.textContent)).click());await schlacht('aus_halten');
 /* ich bin belagert und befehle den Ausfall */
 await p.evaluate(()=>{closeModal();S.sieges={};S.ausQ=[];const a=S.armies.find(x=>x.f==='rom'),pi=a.p,g=S.armies.find(x=>x.f!=='rom'&&x.units.length);S.prov[pi].owner='rom';{const d=dip(g.f,'rom');d.st='war';d.truce=0;}
   S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);__heer(g,8,1);g.p=pi;g.inl=pi;g.st='belagern';g.sieg=pi;S.sieges[pi]={f:g.f,aid:g.id,t:4};const P=S.prov[pi];P.b.walls=2;P.gar=40;UI.mode='prov';UI.sel=pi;UI.army=null;refresh();window.__pi=pi;});
 await p.waitForTimeout(2500);const kn=await p.$('[data-lt="ausfall"]');await bild('aus_knopf');ok('Knopf „Ausfall“ in der belagerten Stadt',!!kn);
 await p.evaluate(()=>ausBefehl(__pi));await p.waitForTimeout(2000);await bild('aus_befehl');
 await p.evaluate(()=>[...document.querySelectorAll('#dialog button')].find(x=>/Selbst/.test(x.textContent)).click());const e2=await schlacht('aus_fallen');
 ok('danach kein zweiter Ausfall',await p.evaluate(()=>!ausKann(__pi)));
 /* Berechnen über den Dialog */
 await p.evaluate(()=>{S.sieges[__pi]&&delete S.sieges[__pi].aus;if(S.sieges[__pi]){S.prov[__pi].gar=40;ausBefehl(__pi);}});await p.waitForTimeout(1000);
 r=await p.evaluate(()=>{const x=[...document.querySelectorAll('#dialog button')].find(x=>/Berechnen/.test(x.textContent));if(!x)return null;x.click();return document.getElementById('dialog').innerText.replace(/\s+/g,' ');});
 await p.waitForTimeout(1500);await bild('aus_rechne');ok('Berechnen zeigt den Bericht',r&&/Verluste/i.test(r),r&&r.slice(0,160));
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
