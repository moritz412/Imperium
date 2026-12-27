// Berühmte Schlachten und Belagerungsreihe (28.12.): node -r ./cloud.js reihe_t.js [von] [bis] [mess <läufe>]
// Ohne "mess": Menü, Auswahl, Blatt, jedes Szenario bis zur Aufstellung (Heere, Entsatz), Rückweg; die Schlachten ENDE laufen mit KI gegen KI bis zum Schluss (Medaille).
// Mit "mess": jedes Szenario mehrmals KI gegen KI (grobe Einschätzung, ob aussichtslos oder geschenkt).
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const VON=+(process.argv[2]||0),BIS=+(process.argv[3]||16),MESS=process.argv[4]==='mess'?+(process.argv[5]||3):0,ENDE=(process.env.ENDE||'gaugamela,handan').split(',');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>/Berühmte|Schlacht nicht/.test(m.text())&&console.log('K',m.text().slice(0,300)));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
const klick=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('fehlt '+s);e.click();},s);
const L=await p.evaluate(()=>RUHM.map(z=>({id:z.id,n:z.n,bel:z.art!=='feld',art:z.art,jahr:z.jahr,du:z.du.heer,er:z.er.heer,v:z.verst?{s:z.verst.s,h:z.verst.heer}:null,bat:z.batterie?1:0})));
const anz=s=>s.split(' ').reduce((n,t)=>n+(+t.split('*')[1]||1),0);
if(!MESS&&!VON){
  ok('16 Szenarien, 8 und 8',L.length===16&&L.filter(z=>z.bel).length===8);
  const J=L.filter(z=>z.bel).map(z=>z.jahr);ok('Belagerungsreihe zeitlich',J.every((j,i)=>!i||J[i-1]<=j),J);
  await p.waitForTimeout(2500);
  const m=await p.evaluate(()=>{const B=[...document.querySelectorAll('#stMain .stmenu .stbig')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return{id:e.id||e.dataset.stgo,x:Math.round(r.x),u:Math.round(r.bottom)};});return{B,h:innerHeight};});
  ok('Menü: Knopf in einer Spalte und sichtbar',m.B.some(x=>x.id==='ruhmBtn')&&m.B.some(x=>x.id==='freiBtn')&&new Set(m.B.map(x=>x.x)).size===1&&m.B.every(x=>x.u<=m.h),m);await p.screenshot({path:'/tmp/bild_reihe_menue.png'});
  await klick('#ruhmBtn');await p.waitForTimeout(9000);await p.screenshot({path:'/tmp/bild_reihe_feld.png'});
  for(const tab of['feld','bel']){await klick(`#ruhm [data-r="tab:${tab}"]`);await p.waitForTimeout(tab==='bel'?9000:300);
    const k=await p.evaluate(()=>{const K=[...document.querySelectorAll('#ruhm .ru-rkarte')].map(e=>e.getBoundingClientRect());return{n:K.length,g:new Set(K.map(r=>Math.round(r.width)+'x'+Math.round(r.height))).size,quer:document.querySelector('#ruhm').scrollWidth<=innerWidth,bilder:[...document.querySelectorAll('#ruhm .ru-rpic')].filter(e=>e.style.backgroundImage).length,naechst:(document.querySelector('#ruhm .naechst')||{dataset:{}}).dataset.r||null};});
    ok('Auswahl '+tab,k.n===8&&k.g===1&&k.quer&&k.bilder===8&&(tab==='bel'?k.naechst==='karte:handan':!k.naechst),k);}
  await p.screenshot({path:'/tmp/bild_reihe_belag.png'});
  await klick('#ruhm [data-r="karte:wien"]');await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/bild_reihe_blatt.png'});
  ok('Blatt mit Knopf',await p.evaluate(()=>{const e=document.querySelector('#ruhm .ru-rlos');if(!e)return false;const r=e.getBoundingClientRect();return r.bottom<=innerHeight;}));
  await klick('#ruhm [data-r="zu"]');
}else await klick('#ruhmBtn');
const starten=async z=>{await p.evaluate(()=>{if(document.querySelector('#ruhm').hidden){ruhmAuf();}});
  await klick(`#ruhm [data-r="tab:${z.bel?'bel':'feld'}"]`);await klick(`#ruhm [data-r="karte:${z.id}"]`);await klick('#ruhm .ru-rlos');
  await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung'&&!document.querySelector('#flug'),null,{timeout:300000,polling:1000});};
const rechnen=async()=>{await p.evaluate(()=>{const K=ESCH.api;K.kiSeiten(true,true);K.start();});let s;for(let i=0;i<70;i++){s=await p.evaluate(()=>{const K=ESCH.api;K.rechne(20,1/20);return{ph:K.phase,t:Math.round(K.schlachtZeit)};});if(s.ph==='ende')break;}return s;};
for(const z of L.slice(VON,BIS)){const t0=Date.now();try{
  if(MESS){const E=[];for(let k=0;k<MESS;k++){await starten(z);const s=await rechnen();
      const e=await p.evaluate(id=>{const d=ESCH.api.ergebnisDaten(false),m=ruhmStufe(RUHM.find(x=>x.id===id),d);let n=0,g=0;for(const u of d.einheiten)if(u.seite===1){n+=u.np;g+=Math.max(0,u.np-u.rest-u.geflohen);}return{sieg:d.sieg,eig:Math.round(m.anteil*100),feind:Math.round(g/n*100),med:m.stufe};},z.id);
      E.push({...e,t:s.t,ph:s.ph});console.log('LAUF',z.id,JSON.stringify(E[k]));await p.evaluate(()=>{eschAbbau();ESCH=null;document.querySelector('#start').hidden=false;ruhmAuf();});await p.waitForTimeout(500);}
    console.log('MESS',z.id,z.art,`Siege ${E.filter(e=>e.sieg).length}/${E.length}`,'eigene',E.map(e=>e.eig).join('/'),'feind',E.map(e=>e.feind).join('/'),'s',E.map(e=>e.t).join('/'));continue;}
  await starten(z);await p.waitForTimeout(5000);
  const s=await p.evaluate(()=>{const K=ESCH.api,U=K.units;return{n:[0,1].map(s=>U.filter(u=>u.side===s).length),wartet:U.filter(u=>u.state==='wartet').length,namen:[...new Set(U.filter(u=>u.side===0).map(u=>u.name))].slice(0,8),titel:ESCH.args.frei.szen.id,mauer:!!K.sturm,burg:!!K._bu};});
  // Seite 0 ist der Spieler: Heer + Leibwache + Entsatz + Batterie
  const soll=[anz(z.du)+1+(z.v&&!z.v.s?anz(z.v.h):0)+(z.bat&&z.art==='halten'?0:0),anz(z.er)+1+(z.v&&z.v.s?anz(z.v.h):0)+(z.bat&&z.art==='halten'?1:0)];
  ok(z.id+': geladen, Heere vollständig',s.titel===z.id&&s.n[0]===soll[0]&&s.n[1]===soll[1]&&s.wartet>=(z.v?anz(z.v.h):0)&&(z.art==='sturm'||z.art==='halten'?s.mauer:true)&&(z.art==='burg'?s.burg:true),{...s,soll,sek:Math.round((Date.now()-t0)/1000)});
  await p.screenshot({path:`/tmp/bild_reihe_${z.id}.png`,timeout:150000});
  if(ENDE.includes(z.id)){const e=await rechnen();ok(z.id+': Schlacht läuft bis zum Ende',e.ph==='ende',e);
    await p.waitForFunction(()=>!!document.querySelector('#bNoch'),null,{timeout:200000,polling:1000});
    const soll2=await p.evaluate(()=>ruhmStufe(ESCH.args.frei.szen,ESCH.api.ergebnisDaten(false)));await klick('#bNoch');await p.waitForTimeout(3000);
    const m=await p.evaluate(id=>({gespeichert:ruhmLesen()[id]|0,blatt:!!document.querySelector('#ruhm .ru-rerg'),siegel:!!document.querySelector('#ruhm .ru-rerg .ru-rsieg'),karte:!!document.querySelector(`#ruhm [data-r="karte:${id}"] .ru-rsieg`)}),z.id);
    ok(z.id+': Ergebnis und Medaille gespeichert und angezeigt',m.blatt&&m.gespeichert===soll2.stufe&&m.siegel===soll2.stufe>0&&m.karte===soll2.stufe>0,{...m,...soll2});await p.screenshot({path:`/tmp/bild_reihe_${z.id}_ende.png`});
    // Sieg nachgestellt (unabhängig vom Ausgang oben): Medaille erscheint auf der Karte und bleibt nach Neuladen
    if(!soll2.stufe){await p.evaluate(id=>{ruhmMerken(id,ruhmStufe(RUHM.find(x=>x.id===id),{sieg:true,einheiten:[{seite:0,np:100,rest:90,geflohen:0}]}).stufe);ruhmBau();},z.id);
      ok(z.id+': nachgestellter Sieg zeigt Medaille',await p.evaluate(id=>ruhmLesen()[id]===3&&!!document.querySelector(`#ruhm [data-r="karte:${id}"] .ru-rsieg.s3`),z.id));}
    await klick('#ruhm [data-r="zu"]');await p.screenshot({path:`/tmp/bild_reihe_${z.id}_karten.png`});}
  else{await klick('#bRueck');await klick('#bRueck');await p.waitForTimeout(2500);ok(z.id+': Rückzug führt zum Blatt zurück',await p.evaluate(()=>!ESCH&&!document.querySelector('#ruhm').hidden&&!!document.querySelector('#ruhm .ru-rerg')));await klick('#ruhm [data-r="zu"]');}
}catch(e){ok(z.id+': ABBRUCH',false,(e.message||'').slice(0,300));await p.evaluate(()=>{try{if(ESCH){eschAbbau();ESCH=null;}document.querySelector('#start').hidden=false;ruhmAuf();}catch(e){}});}}
if(!MESS&&VON===0){
  await klick('#ruhm [data-r="raus"]');await p.waitForTimeout(2000);
  ok('Zurück im Hauptmenü, Völkernamen zurückgesetzt',await p.evaluate(()=>!document.querySelector('#start').hidden&&document.querySelector('#ruhm').hidden&&!FREI&&FACTIONS.rom.name==='Rom'&&FACTIONS.syrakus.name==='Syrakus'));
  await klick('#freiBtn');await p.waitForFunction(()=>!!document.querySelector('#frei [data-fr="los"]'),null,{polling:1000});
  ok('Freie Schlacht weiter erreichbar',await p.evaluate(()=>!document.querySelector('#frei').hidden&&FRW.h[0].length===10&&FRW.h[1].length===10));}
ok('keine Seitenfehler',!err.length,err.slice(0,4));console.log(`REIHE ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
