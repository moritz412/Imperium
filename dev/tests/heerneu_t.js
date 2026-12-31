// UI-Etappe 4 (1194×834): Heerestafel (Teilen, Tauschen, Ausrüsten), Haus und Ruf im Tisch, alle 37 Geschichten in der neuen Oberfläche.
// node -r ./cloud.js heerneu_t.js [port]   Bilder: /tmp/bild_heer_*.png   Umgebung: IDS=a,b (nur diese Geschichten)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PORT=process.argv[2]||process.env.PORT||'8772',FILE=path.join(__dirname,'..','imperium.html');
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message.slice(0,300)));
p.on('console',m=>{if(m.type()==='warning'&&/^(Geschichte|Haus und Ruf|Leiste|Szene|Rückweg|Blatt|Verhandlungstisch)\b/.test(m.text()))errs.push(m.text().slice(0,300));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(2000);
await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c||i===undefined?'':'  '+JSON.stringify(i)));};
const js=(f,a)=>p.evaluate(f,a),warte=n=>p.waitForTimeout(n);
const foto=async n=>{await warte(2500);await p.screenshot({path:`/tmp/bild_heer_${n}.png`});};
// Tipp wie mit dem Finger: nur, wenn das Ziel wirklich oben liegt
const tipp=async(sel,w=900)=>{const r=await js(sel=>{let grund='fehlt';for(const e of document.querySelectorAll(sel)){if(e.disabled){grund='gesperrt';continue;}let r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;e.scrollIntoView({block:'nearest',inline:'nearest'});r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+Math.min(r.height/2,30),t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return{x,y,w:r.width,h:r.height};grund='verdeckt';}return{grund};},sel);
  if(r.grund){console.log('  TIPP',sel,r.grund);return false;}if(r.h<43.5||r.w<43.5)console.log('  KLEIN',sel,Math.round(r.w),Math.round(r.h));await p.touchscreen.tap(r.x,r.y);await warte(w);return true;};
const wo=()=>js(()=>{const sz=document.getElementById('szene'),m=document.getElementById('modal');return!sz.hidden?sz.className:!m.hidden?'fenster':'karte';});
const X=()=>tipp('#szene:not([hidden]) > .szx');
// Ist irgendwo die alte Oberfläche zu sehen?
const alt=()=>js(()=>['top','rail','sheet','todo','endMed'].filter(i=>{const e=document.getElementById(i);if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.08&&r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0;}));
const still=()=>js(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};window.save=()=>true;window.cloudSave=()=>{};window.playCine=(o,d)=>d&&d();});
const bereit=async()=>{await warte(1500);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});};

// ---------- freies Spiel: Heerestafel ----------
await still();await js(()=>{newGame('rom');loadGame(S);closeModal();S.fac.rom.gold=5000;S.turn=20;const a=S.armies.find(a=>a.f==='rom');a.p=capitalOf('rom');while(a.units.length<6)a.units.push(newUnit('rom','spear'));a.mp=maxMP(a);selectArmy(a.id);window.__a=a.id;});await bereit();
ok('Heer in der Leiste, kein altes Blatt',(await wo())==='karte'&&!(await alt()).length,[await wo(),await alt()]);await foto('leiste');
ok('Truppenkarten links nicht angeschnitten',await js(()=>{const r=document.querySelector('.lreihe').getBoundingClientRect(),m=document.querySelector('.lmitte').getBoundingClientRect();return[...document.querySelectorAll('.lreihe .lu')].every(e=>{const q=e.getBoundingClientRect();return q.left>=r.left-.5&&q.left>=m.right-.5&&q.right<=r.right+.5;});}));
await tipp('.lreihe .lu');ok('Tipp auf eine Truppe öffnet die Heerestafel',/^hrsz/.test(await wo())&&!(await alt()).length,await wo());await foto('tafel');
await tipp('.htu[data-htu="0"]');ok('Truppe gewählt: Ausrüsten und Aufwerten daneben',await js(()=>!!document.querySelector('.hte .htk')||/nicht zu verbessern/.test(document.querySelector('.hte').textContent)));
{const v=await js(()=>{const a=getArmy(__a),b=document.querySelector('.hte [data-hte="eqw"]:not([disabled])');return b?[a.units[0].wpn||0,S.fac.rom.gold]:null;});if(v){await tipp('.hte [data-hte="eqw"]');const n=await js(()=>[getArmy(__a).units[0].wpn||0,S.fac.rom.gold]);ok('Bessere Waffen: Stufe steigt, Gold sinkt',n[0]===v[0]+1&&n[1]<v[1],[v,n]);}else console.log('(Waffen hier nicht möglich, nicht geprüft)');}
await foto('tafel_truppe');
await tipp('.htn1 [data-htm="teilen"]');ok('Teilen öffnet auf derselben Seite',(await wo())==='hrsz teilen',await wo());
await X();ok('✕ aus dem Teilen führt zur Tafel',(await wo())==='hrsz',await wo());
await tipp('.htn1 [data-htm="teilen"]');await tipp('.htu[data-hts="0"]');await tipp('.htu[data-hts="1"]');await foto('teilen');
const vor=await js(()=>S.armies.filter(a=>a.f==='rom').length);await tipp('[data-htt]',1500);
let r=await js(()=>({n:S.armies.filter(a=>a.f==='rom').length,neu:getArmy(HT.id).units.length,alt:getArmy(__a).units.length,id:HT.id!==__a}));ok('Teilen: neues Heer mit 2, altes behält 4',r.n===vor+1&&r.neu===2&&r.alt===4&&r.id,r);
await tipp('.htn1 [data-htm="tauschen"]');ok('Tauschen zeigt beide Heere',(await wo())==='hrsz tauschen'&&await js(()=>document.querySelectorAll('.htr').length===2),await wo());await foto('tauschen');
await tipp('.htu[data-htx$=":0"]');r=await js(()=>[getArmy(HT.id).units.length,getArmy(HT.x*1).units.length]);ok('Tauschen: eine Truppe wechselt',r[0]===1&&r[1]===5,r);
await tipp('.htf [data-htm=""]');await tipp('.htn1 [data-htv]',1500);r=await js(()=>[S.armies.filter(a=>a.f==='rom').length,getArmy(HT.id).units.length]);ok('Vereinen: wieder ein Heer mit 6',r[0]===vor&&r[1]===6,r);
ok('Befehle in einer Spalte, alle im Bild',await js(()=>{const L=[...document.querySelectorAll('.htn1 .htb1')];return L.length>0&&new Set(L.map(e=>Math.round(e.getBoundingClientRect().left))).size===1;}));
await X();ok('✕ schließt die Tafel',(await wo())==='karte'&&!(await alt()).length,await wo());
await tipp('#lst .lbild');await tipp('.lpt [data-lt="tafel"]');ok('Auch vom Feldherrn aus erreichbar',/^hrsz/.test(await wo()));await X();
// Ort: seltene Befehle
await js(()=>{selProv(capitalOf('rom'));});await warte(1200);
if(await js(()=>!!document.querySelector('[data-lt="mehr:ort"]'))){await tipp('[data-lt="mehr:ort"]');ok('„Mehr“ am Ort öffnet eine Seite, kein altes Blatt',/^mrsz/.test(await wo())&&!(await alt()).length,await wo());await foto('ort_mehr');await X();}else console.log('(kein „Mehr“ in Rom)');
// ---------- Haus und Ruf ----------
await js(()=>{for(const f of PLAYABLE)if(alive(f))S.fac[f].met=Object.assign(S.fac[f].met||{},{rom:1});S.fac.rom.met=Object.assign(S.fac.rom.met||{},{etrusker:1,massilia:1});const d=dip('rom','etrusker');d.st='peace';openDiplomacy('etrusker');});await warte(1200);
await tipp('#szene [data-vk="mehr"]');r=await js(()=>({k:!!document.querySelector('#szene .hausk'),m:document.getElementById('modal').hidden,n:document.querySelectorAll('.hausk section').length}));ok('Haus und Ruf klappt im Tisch auf',r.k&&r.m&&r.n>=4,r);await foto('haus_ruf');
await X();ok('✕ führt aus Haus und Ruf zurück an den Tisch',(await wo())==='vsz'&&!(await js(()=>!!document.querySelector('.hausk'))));await X();

// ---------- alle Geschichten ----------
const all=await js(()=>Object.keys(SCEN)),ids=process.env.IDS?process.env.IDS.split(','):all;ok('37 Geschichten vorhanden',all.length===37,all.length);
const AKT={},FOTO={republik:1,hannibal:1,haudenosaunee:1};let nAlt=0,nFehl=0;
for(const id of ids){const e0=errs.length;
 try{await js(id=>{try{SZ.weg();}catch(e){}closeModal();LTAB=null;RW=[];startScenario(id);storyRound();PENDING&&(PENDING.length=0);closeModal();S.fac[S.player].gold=20000;if(S.scen)S.scen.ruhm=200;UI.mode='idle';UI.sel=null;UI.army=null;refresh();},id);await bereit();await js(()=>{closeModal();try{SZ.weg();}catch(e){}refresh();});await warte(700);
  const a0=await alt();
  const st=await js(()=>({lst:!LST.el.hidden,uhr:!!document.querySelector('#lst .luhr'),karte:!!document.querySelector('#lst .gsk'),land:landAn(),neu:neuAn()}));
  ok(id+': neue Leiste, Geschichtskarte, Regeln unverändert (kein Umland)',st.lst&&st.uhr&&st.karte&&!st.land&&st.neu&&!a0.length,[st,a0]);
  // jeder Befehl des alten Blatts hat einen Weg in der neuen Oberfläche
  const w=await js(()=>{const B=$('#shBody'),neu={},alle={},fehlt=[];const sammle=()=>blattKnoepfe(B,null);
    // was Leiste, Schauplätze und Tafel selbst zeigen
    const EIGEN={recruit:'Ausheben',buy:'Ausheben',buyn:'Ausheben',back:'✕',buildmenu:'Stadt',build:'Stadt',modern:'Stadt',cityview:'Betreten',lvlup:'Stufe',cancelbuild:'Stadt',cancelbuild2:'Stadt',stile:'Stadt',stnew:'Stadt',attackFrom:'Angreifen',army:'Karte',dip:'Diplomatie',regview:'Reich',region:'Umland',fam:'Hof',eco:'Gold',hof:'Hof',realm:'Reich',
      move:'Marschieren',cancelMove:'Marschieren',prov:'Standort',go:'Karte',unpreview:'Karte',stance:'Leiste',split:'Teilen',splitTog:'Teilen',splitDo:'Teilen',armyBack:'✕',mergeWith:'Vereinen',xfer:'Tauschen',xferU:'Tauschen',storm:'Stürmen',eqw:'Truppe',eqa:'Truppe',upg:'Truppe',retr:'Truppe',undoMove:'Karte'};
    const merk=(wo,L,menge)=>{for(const x of L){alle[x.act]=1;if(menge.has(x.act+'|'+x.n))neu[x.act]=wo;else if(EIGEN[x.act])neu[x.act]=EIGEN[x.act];else fehlt.push(wo+':'+x.act+':'+x.n);}};
    const S0=UI.mode;UI.mode='idle';UI.sel=null;UI.army=null;refresh();const idle=sammle();szGesch();const G=new Set(GS_L.map(x=>x.act+'|'+x.n)),gn=GS_L.length;const gs=new Set(GS_L.map(x=>x.act));for(const x of idle){alle[x.act]=1;if(x.act==='mission'){if(document.querySelector('[data-gm]'))neu.mission='Geschichte';else fehlt.push('idle:mission');}else if(gs.has(x.act))neu[x.act]='Geschichte';else if(EIGEN[x.act])neu[x.act]=EIGEN[x.act];else fehlt.push('idle:'+x.act+':'+x.n);}
    // jeder Knopf der Geschichtsseite ist da und treffbar
    const tot=[...document.querySelectorAll('.gsn button')].filter(e=>{e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!(t&&(t===e||e.contains(t)))||r.height<43.5;}).map(e=>e.textContent.slice(0,30));SZ.weg();
    const eigene=provsOf(S.player),fremd=S.prov.map((q,i)=>i).filter(i=>isAct(i)&&S.prov[i].owner!==S.player&&isKnown(i)).slice(0,12).concat(typeof rmOn==='function'&&rmOn()?rmBundCand():[]);
    for(const pi of eigene.concat(fremd)){selProv(pi);merk('ort',sammle(),new Set(ortMehr(pi).map(x=>x.act+'|'+x.n)));}
    for(const a of S.armies.filter(a=>a.f===S.player&&a.units.length).slice(0,4)){szHeer(a.id);const M=new Set(HT_L.map(x=>x.act+'|'+x.n));htBlatt(a);merk('heer',sammle(),M);SZ.weg();}
    for(const fl of(S.fleets||[]).filter(f=>f.f===S.player).slice(0,2)){UI.fleet=fl.id;UI.mode='fleet';UI.army=null;refresh();const M=new Set(FL_L.map(x=>x.act+'|'+x.n));merk('flotte',sammle(),M);}
    UI.mode='idle';UI.sel=null;UI.army=null;refresh();return{fehlt:[...new Set(fehlt)],akte:Object.keys(alle),gn,tot};});
  for(const a of w.akte)AKT[a]=(AKT[a]||0)+1;nFehl+=w.fehlt.length;
  ok(id+': jeder Befehl erreichbar ('+w.gn+' auf der Geschichtsseite)',!w.fehlt.length&&!w.tot.length,{fehlt:w.fehlt.slice(0,8),tot:w.tot});
  // Gang durch die Seiten: nirgends ein altes Fenster
  const g=[];const seh=async(n,f,sel)=>{await js(f);await warte(350);const z=await wo(),a=await alt();if(a.length||sel&&!sel.test(z))g.push([n,z,a]);};
  await seh('Geschichte',()=>{szGesch();},/^gssz/);if(FOTO[id])await foto('geschichte_'+id);
  await seh('Stadt',()=>{SZ.weg();const c=capitalOf(S.player)??provsOf(S.player)[0];if(c!=null)openCityView(c);else szGesch();},/^(stsz|gssz)/);
  await seh('Hof',()=>{SZ.weg();openHof();},/^(hsz|hfu|hz2)/);await seh('Reich',()=>{SZ.weg();openOverview();},/^karte/);
  await seh('Region',()=>{SZ.weg();const c=capitalOf(S.player)??provsOf(S.player)[0];if(c!=null)szRegion(PROV_DEF[c].reg);else openOverview();},/(rgsz|karte)/);
  await seh('Diplomatie',()=>{SZ.weg();openDipHub();},/dkarte/);await seh('Gold',()=>{SZ.weg();openEconomy();},/^wsz/);await seh('Menü',()=>{SZ.weg();openMenu();},/^mnsz/);
  await seh('Karte',()=>{SZ.weg();closeModal();const c=capitalOf(S.player)??provsOf(S.player)[0];if(c!=null)selProv(c);},/^karte$/);if(FOTO[id])await foto('karte_'+id);
  nAlt+=g.length;ok(id+': alle Seiten neu, nichts Altes',!g.length,g.slice(0,3));
  ok(id+': keine Seitenfehler',errs.length===e0,errs.slice(e0,e0+3));
 }catch(e){ok(id+': Lauf',false,String(e.message).slice(0,300));}}
console.log('Befehle aus dem alten Blatt, in wie vielen Geschichten:',JSON.stringify(AKT));
// ---------- Sonderbefehle wirklich auslösen ----------
const start=async id=>{await js(id=>{try{SZ.weg();}catch(e){}closeModal();LTAB=null;RW=[];startScenario(id);storyRound();PENDING&&(PENDING.length=0);closeModal();S.fac[S.player].gold=20000;S.scen.ruhm=200;UI.mode='idle';UI.sel=null;UI.army=null;refresh();},id);await bereit();await js(()=>{closeModal();refresh();});await warte(700);};
const gsTipp=async(n)=>{await js(()=>{try{SZ.weg();}catch(e){}refresh();});await warte(400);await tipp('#lst .gsk');const i=await js(n=>GS_L.findIndex(x=>x.act===n&&!x.zu),n);if(i<0)return false;return tipp(`.gsn [data-gs="${i}"]`,1500);};
await start('republik');
r=await js(()=>[S.scen.ruhm,S.armies.filter(a=>a.f===S.player).reduce((s,a)=>s+a.units.length,0)]);await gsTipp('rmlegion');let r2=await js(()=>[S.scen.ruhm,S.armies.filter(a=>a.f===S.player).reduce((s,a)=>s+a.units.length,0)]);ok('Republik: Legion ausheben über die Geschichtsseite',r2[0]<r[0]&&r2[1]===r[1]+2,[r,r2]);await foto('geschichte_befehle');
r=await js(()=>{try{SZ.weg();}catch(e){}const pi=rmBundCand()[0];if(pi==null)return null;selProv(pi);return pi;});if(r!=null){await warte(900);await tipp('[data-lt="mehr:ort"]');const i=await js(()=>MH_L.findIndex(x=>x.act==='rmbund'&&!x.zu));await foto('ort_gewinnen');if(i>=0){await tipp(`[data-mr="${i}"]`,1500);ok('Republik: Bundesgenossen gewinnen über „Gewinnen“',await js(pi=>S.prov[pi].owner===S.player,r));}else ok('Republik: Bundesgenossen-Befehl vorhanden',false,await js(()=>MH_L.map(x=>[x.act,x.zu,x.sub])));}
ok('✕ und Karte: kein altes Menü',!(await alt()).length);
await start('hannibal');r=await js(()=>S.scen.flags.hn_gunst);if(await gsTipp('hnrat')){r2=await js(()=>S.scen.flags.hn_gunst);ok('Hannibal: Boten oder Verstärkung aus Karthago',r2!==r,[r,r2]);}else console.log('(Hannibal: Rat noch nicht aktiv, nicht ausgelöst)');
await start('haudenosaunee');await gsTipp('hauopen');ok('Fünf Nationen: Ratsfeuer öffnet',(await wo())==='fenster',await wo());await js(()=>closeModal());
await start('republik');await js(()=>{camTween=null;window.__c=[CAM.tx,CAM.tz];});await gsTipp('story');ok('„Auf der Karte“ führt zum Ziel',(await wo())==='karte'&&await js(()=>UI.sel!=null),await wo());
ok('keine Seitenfehler',!errs.length,errs.slice(0,5));
console.log(R.filter(Boolean).length+'/'+R.length+'  alte Flächen: '+nAlt+'  Befehle ohne Weg: '+nFehl);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
