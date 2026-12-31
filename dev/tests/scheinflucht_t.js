// Scheinflucht (31.12.). node -r ./cloud.js scheinflucht_t.js [port]   Bilder /tmp/bild_finte_*.png
// Wer darf, Wirkung über gespiegelte Gefechte (ohne List / mit List, je auch mit getauschten Seiten), nicht als Dauertrick, Knopf und Bild.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(500000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))errs.push(m.text().slice(0,300));});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=5`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
 await p.evaluate(()=>{
  window.__auf=async(einh)=>{const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'k'+Math.random(),n:'K',seiten:['A','B'],text:'',umgebung:'keine',einheiten:einh});};
  /* zwei gleiche Heere, nur die Reiter unterschiedlich geführt: eine Seite darf die List, die andere nicht (Kultur latein) */
  window.__heer=(s,volk,kultur,stamm,ep,x)=>{const z=s?45:-45,f=(rolle,dx,dz,v)=>({s,volk,kultur,stamm,rolle,variante:v,epoche:ep,x:(s?-dx:dx),z:z+(s?dz:-dz)});
    return[f('sword',-20,0),f('spear',0,0),f('sword',20,0),f('cav',-55,0),f('cav',55,0),f('missile',0,-14)];};
  window.__gefecht=async(listSeite,saat)=>{const R0=Math.random;let a=saat>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    try{const S=SCHLACHT,E=[].concat(__heer(0,'x','steppe',listSeite===0?'hunnen':'',1),__heer(1,'y','steppe',listSeite===1?'hunnen':'',1));
      /* ohne List: dieselben Figuren, aber kein Volk, das sie kennt */
      for(const e of E)if(e.s!==listSeite)e.kultur='latein';for(const e of E)if(e.s===listSeite)e.kultur='steppe';
      await __auf(E);S.kiSeiten(true,true);S.start();let t=0;while(S.phase==='schlacht'&&t<700){S._sim(10);t+=10;}
      const n=[0,1].map(s=>S.units.filter(u=>u.side===s).reduce((q,u)=>q+u.np,0)),rest=[0,1].map(s=>S.units.filter(u=>u.side===s&&u.state!=='flieht').reduce((q,u)=>q+u.strength,0)),tot=[0,1].map(s=>n[s]-S.units.filter(u=>u.side===s).reduce((q,u)=>q+u.strength+(u.fled||0),0));
      return{erg:S.ergebnis,rest,tot,n,finte:S.finte?S.finte():null,sek:Math.round(S.schlachtZeit)};}finally{Math.random=R0;}};});
 /* nur messen, auf mehrere Prozesse verteilt: MESS=<erste Saat>,<Anzahl Saaten> (je Saat beide Seiten, ohne und mit) */
 if(process.env.MESS){await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});const[a,n]=process.env.MESS.split(',').map(Number);for(let k=0;k<n;k++)for(const seite of[0,1])for(const art of['ohne','mit']){const g=await p.evaluate(([seite,saat,art])=>{SCHLACHT.finteAus(art==='ohne');return __gefecht(seite,saat);},[seite,a+k,art]);
   console.log('ROH '+JSON.stringify([[art,(g.erg==='sieg'?0:1)===seite?1:0,+(g.tot[seite]/g.n[seite]).toFixed(2),+(g.tot[1-seite]/g.n[1-seite]).toFixed(2),g.finte.versuche,g.finte.hereingefallen,g.sek]]));}
  await b.close();return;}
 /* ---- Wer darf ---- */
 let r=await p.evaluate(async()=>{const c=(kultur,stamm,ep,variante)=>({s:0,volk:'x',kultur,stamm,rolle:'cav',variante,epoche:ep,x:0,z:-40});
   const L={hunnen:c('steppe','hunnen',0),parther:c('persisch','parther',0,'parther'),numider:c('berber','numider',0),normannen:c('nordisch','normannen',1),mauren:c('berber','mauren',2),mamluken:c('arabisch','mamluken',2,'mamluk'),rom:c('latein','rom',0),franken:c('germanisch','frankenreich',1),china:c('chinesisch','han_r',0)};
   const out={};for(const k in L){await __auf([L[k],{s:1,volk:'y',kultur:'latein',rolle:'sword',epoche:L[k].epoche,x:0,z:-10}]);out[k]=SCHLACHT.finteKann(0);}return out;});
 ok('nur die passenden Völker',r.hunnen&&r.parther&&r.numider&&r.normannen&&r.mauren&&r.mamluken&&!r.rom&&!r.franken&&!r.china,r);
 /* ---- Wirkung: gespiegelt, 2 Seiten × 14 Saaten, mit und ohne ---- */
 const M={ohne:[],mit:[]};
 for(const art of['ohne','mit'])for(let k=0;k<28;k++){const seite=k&1,g=await p.evaluate(([seite,saat,art])=>{window.__ohne=art==='ohne';SCHLACHT.finteAus(window.__ohne);return __gefecht(seite,saat);},[seite,1000+(k>>1),art]);
   M[art].push({sieg:(g.erg==='sieg'?0:1)===seite?1:0,eigen:g.tot[seite]/g.n[seite],feind:g.tot[1-seite]/g.n[1-seite],finte:g.finte,sek:g.sek});}
 const zus=L=>({gefechte:L.length,siege:L.reduce((s,x)=>s+x.sieg,0),eigeneTote:+(L.reduce((s,x)=>s+x.eigen,0)/L.length).toFixed(3),feindTote:+(L.reduce((s,x)=>s+x.feind,0)/L.length).toFixed(3),versuche:+(L.reduce((s,x)=>s+(x.finte?x.finte.versuche:0),0)/L.length).toFixed(2),hereingefallen:+(L.reduce((s,x)=>s+(x.finte?x.finte.hereingefallen:0),0)/L.length).toFixed(2),sek:Math.round(L.reduce((s,x)=>s+x.sek,0)/L.length)});
 r={ohne:zus(M.ohne),mit:zus(M.mit)};console.log('MESSUNG '+JSON.stringify(r));
 ok('Computer setzt die List gelegentlich ein, und es fallen welche darauf herein',r.mit.versuche>.3&&r.mit.versuche<=3&&r.mit.hereingefallen>.2&&r.ohne.versuche===0,r);
 ok('Wirkung spürbar, aber nicht entscheidend (Siege höchstens +7 von 28)',r.mit.siege-r.ohne.siege>=-3&&r.mit.siege-r.ohne.siege<=7,[r.ohne.siege,r.mit.siege]);
 /* ---- Disziplin und Dauertrick: Wahrscheinlichkeit und harte Grenzen ---- */
 await p.evaluate(()=>SCHLACHT.finteAus(false));
 r=await p.evaluate(async()=>{const S=SCHLACHT,c={s:0,volk:'x',kultur:'steppe',stamm:'hunnen',rolle:'cav',epoche:0,x:0,z:-30},g=(rolle,kultur,x,rang,v)=>({s:1,volk:'y',kultur,rolle,variante:v,epoche:0,rang,x,z:0});
   await __auf([c,g('sword','keltisch',-20,0),g('sword','latein',0,4),g('spear','griechisch',20,0)]);const P=[1,2,3].map(i=>+S.finteP(i,0,0).toFixed(2)),spaeter=+S.finteP(1,0,2).toFixed(2);
   S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();S._sim(1);const L=[];let z=0;for(let k=0;k<30;k++){const u=S.units[0];if(S.finte_(0))z++;S._sim(30);if(u.strength<1)break;S.versetzen(0,0,-30);}
   return{wild:P[0],veteran:P[1],phalanx:P[2],spaeter,gelungeneBefehle:z};});
 ok('Disziplinierte fallen seltener herein, Wiederholung wirkt schwächer, höchstens zweimal je Reiterschar',r.wild>r.veteran&&r.wild>r.phalanx&&r.spaeter<r.wild*.5&&r.gelungeneBefehle<=2&&r.gelungeneBefehle>0,r);
 /* ---- Knopf, Ablauf, Bild ---- */
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&saat=5`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
 r=await p.evaluate(async()=>{const S=SCHLACHT,c=(x,rolle)=>({s:0,volk:'x',kultur:'steppe',stamm:'hunnen',rolle,epoche:0,x,z:-22});
   await S.gefecht({id:'b'+Math.random(),n:'Scheinflucht',seiten:['Hunnen','Rom'],text:'',umgebung:'keine',einheiten:[c(-12,'cav'),c(12,'cav'),{s:1,volk:'y',kultur:'keltisch',rolle:'sword',epoche:0,x:-10,z:6},{s:1,volk:'y',kultur:'keltisch',rolle:'sword',epoche:0,x:14,z:6}]});
   S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();S._sim(1);S.waehle([0,1]);return true;});
 await p.waitForTimeout(2500);await bild('finte_knopf');const kn=await p.$('#bFinte:not([hidden])');ok('Knopf „Scheinflucht“ bei den Reitern',!!kn);
 if(kn){await p.click('#bFinte');
   r=await p.evaluate(()=>{const S=SCHLACHT,a=S.units[0],z0=a.cz;S._sim(3);S.kamera(0,.75,75,0,-20);return{weg:+(z0-a.cz).toFixed(1),folgt:S.units.filter(u=>u.side===1&&u.finteZ>0).length,banner:!!document.querySelector('.finteb')};});
   await p.waitForTimeout(1200);await bild('finte_flucht');ok('Reiter weichen, Fußvolk läuft nach',r.weg>6&&r.folgt>0,r);
   r=await p.evaluate(()=>{const S=SCHLACHT;S._sim(7);S.kamera(.5,.6,60,0,-30);return{list:S.units.filter(u=>u.side===0).map(u=>[!!u.finte,u.atkT,u.finteK||1]),gegner:S.units.filter(u=>u.side===1).map(u=>u.finteK||1)};});
   await p.waitForTimeout(3000);await bild('finte_wende');ok('dann machen sie kehrt',r.list.every(x=>!x[0]),r);}
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
