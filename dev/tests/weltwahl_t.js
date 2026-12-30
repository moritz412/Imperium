// Weltwahl (Reich auf der Karte wählen). Server aus der Repo-Wurzel, dann: node -r ./cloud.js weltwahl_t.js. Bilder /tmp/bild_ww_<n>.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.env.PORT||8772;let fail=0;const ok=(n,c,i)=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?'  '+JSON.stringify(i).slice(0,400):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,200)));await p.route(/fonts\.g/,r=>process.env.SCHRIFT?r.continue():r.abort());
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));localStorage.setItem('imperium.conts','{"oas":false,"am":false}');}catch(e){}});
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(3000);
const foto=async(n,ms=1500)=>{await p.waitForTimeout(ms);await p.screenshot({path:`/tmp/bild_ww_${n}.png`,timeout:120000});},st=()=>p.evaluate(()=>{const s=WW.stand;return{an:s.an,wahl:s.wahl,geg:s.geg,n:s.n,marken:s.marken};});
await p.click('[data-stgo=stFree]');await p.waitForFunction(()=>WW.stand.n>0);await foto('antike',4000);let k=await st();ok('Antike: Karte mit Reichen',k.an&&k.n>=11,k);
for(const e of[1,2,3,4]){await p.click(`.wwe [data-we="${e}"]`);await p.waitForFunction(e=>WW.stand.n>30&&document.querySelector('.wwe .an').dataset.we===''+e,e);await p.waitForTimeout(1500);k=await st();ok('Epoche '+e+' geladen',k.n>40&&k.marken>5,k);await foto('ep'+e);}
await p.click('.wwe [data-we="2"]');await p.waitForFunction(()=>WW.stand.n===62);await p.waitForTimeout(1000);
// Jedes Reich ist auf der Karte antippbar (Wappen oder Fläche)
const alle=await p.evaluate(()=>{const L=WW.stand.facs.map(x=>[x.f,x.n]),R=[];for(const[f,n]of L){let g=null;for(const q of['eur','ori','afr','ind','oas','am']){WW.gegend(q);const[x,y]=WW.xy(f);if(x>8&&x<innerWidth-8&&y>160&&y<innerHeight-70){WW.tipp(x,y);if(WW.stand.wahl===f){g=q;break;}}}if(!g)R.push(n);}return R;});ok('Alle 62 Reiche des Mittelalters mit einem Tipp erreichbar',!alle.length,alle);
const eu=await p.evaluate(()=>{WW.waehle(null);WW.gegend('eur');return WW.stand.gebiet.map(m=>WW.stand.facs.find(x=>x.f===m.f).n);});ok('Europa zeigt keine ostasiatischen Reiche',!eu.some(n=>/Heian|Goryeo|Liao|Khmer|Silla|Srivijaya/.test(n)),eu);
for(const g of['welt','ori','afr','ind','oas']){await p.evaluate(g=>WW.gegend(g),g);await foto('g_'+g,600);}
await p.evaluate(()=>WW.gegend('oas'));const xy=await p.evaluate(()=>WW.xy('heian'));await p.mouse.click(xy[0],xy[1]);k=await st();ok('Tipp mit der Maus wählt den Heian-Hof',k.wahl==='heian',k);await foto('heian');
await p.click('[data-gg=eur]');const f=await p.evaluate(()=>WW.xy('belger'));await p.mouse.click(f[0],f[1]);await foto('frankreich');k=await st();ok('Tipp wählt Frankreich',k.wahl==='belger',k);
await p.mouse.move(400,450);const v0=await p.evaluate(()=>WW.stand.V.lon);await p.mouse.down();await p.mouse.move(520,480,{steps:4});await p.mouse.up();k=await st();const v1=await p.evaluate(()=>WW.stand.V.lon);ok('Ziehen verschiebt die Karte, Wahl bleibt',v1<v0-3&&k.wahl==='belger',[v0,v1]);
await p.mouse.wheel(0,-400);await p.waitForTimeout(500);await foto('nah');
await p.click('.wwp .mehr');await p.waitForFunction(()=>document.querySelector('#dialog .fdet'));await foto('mehr',1500);await p.evaluate(()=>closeModal());
await p.click('.wwr');await foto('regeln');await p.click('.wwp [data-kl="[data-diff=\'2\']"]');ok('Regeln: Schwierigkeit gesetzt',await p.evaluate(()=>startDiff===2&&/Schwer/.test(document.querySelector('.wwr').textContent)));
ok('Tippflächen mindestens 44 px',await p.evaluate(()=>[...document.querySelectorAll('#ww button')].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<43.5)).map(b=>b.textContent.slice(0,20)).length===0));
await p.click('#stBack');k=await st();ok('Zurück schließt die Karte',!k.an&&await p.evaluate(()=>!document.getElementById('stMain').hidden),k);
// Abgewählter Kontinent: das eigene Land darf nicht leer sein
await p.click('[data-stgo=stFree]');await p.waitForFunction(()=>WW.stand.n===62);await p.evaluate(()=>{WW.gegend('oas');WW.waehle('heian');});await p.click('.wwp .los');await p.waitForFunction(()=>S&&S.player==='heian'&&document.getElementById('start').hidden);
k=await p.evaluate(()=>({n:provsOf('heian').length,c:S.conts,wahl:CONT_SEL}));ok('Heian-Hof startet mit seinem Land, obwohl Ostasien abgewählt war',k.n>=8&&k.c.oas===true&&k.c.am===false&&k.wahl.oas===false,k);
ok('keine Fehler auf der Seite',!err.length,err);await b.close();console.log(fail?'FEHLER '+fail:'ALLE PASS');process.exit(fail?1:0);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1);});
