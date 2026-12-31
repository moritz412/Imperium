// UI-Etappe 1, per echtem Tippen (1194×834): ✕ eine Ebene zurück, Runde beenden, Lage, Startmenü-Kleid, Friedenssperre.
// node -r ./cloud.js rueckweg_t.js [html] [port]   Bilder: /tmp/bild_rw_*.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772';
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(3000);
await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c||i===undefined?'':'  '+JSON.stringify(i)));};
const foto=async n=>{await p.waitForTimeout(900);await p.screenshot({path:`/tmp/bild_rw_${n}.png`});};
// Tipp wie mit dem Finger: nur, wenn das Ziel wirklich oben liegt. sel = CSS oder Anfang der Beschriftung
const tipp=async(sel,warte=900)=>{const r=await p.evaluate(sel=>{const css=/^[.#\[]/.test(sel),L=[...document.querySelectorAll(css?sel:'button,[role=button]')].filter(e=>css||e.innerText.replace(/\s+/g,' ').trim().startsWith(sel)||e.getAttribute('aria-label')===sel);let grund='fehlt';
   for(const e of L){let r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;if(r.bottom>innerHeight||r.top<0){e.scrollIntoView({block:'center'});r=e.getBoundingClientRect();}const x=r.left+r.width/2,y=r.top+r.height/2,o=document.elementFromPoint(x,y);if(!o||!(e.contains(o)||o.contains(e))){grund='verdeckt von '+((o&&(o.id||o.className))||'?');continue;}if(e.disabled){grund='gesperrt';continue;}return{x,y};}return{grund};},sel);
  if(r.grund){console.log('  TIPP',sel,r.grund);return false;}await p.touchscreen.tap(r.x,r.y);await p.waitForTimeout(warte);return true;};
const wo=()=>p.evaluate(()=>{const sz=document.getElementById('szene'),m=document.getElementById('modal');if(!sz.hidden)return sz.className;if(!m.hidden)return'fenster:'+((document.querySelector('#dialog h2')||{}).textContent||'').trim();return document.getElementById('start').hidden?'karte':'start';});
const ist=async(n,re)=>{const w=await wo();ok(n,re.test(w),w);};
const X=()=>tipp('#szene:not([hidden]) > .szx, #modal:not([hidden]) .dlgx');
const kleid=()=>p.evaluate(()=>{const d=document.getElementById('dialog'),c=getComputedStyle(d),h=d.querySelector('h2');return{neu:document.body.classList.contains('neu'),look3:document.getElementById('look3').media,schrift:h?getComputedStyle(h).fontFamily.split(',')[0].replace(/["']/g,''):'',farbe:h?getComputedStyle(h).color:''};});
const dunkel=k=>k.neu&&k.look3==='not all'&&k.schrift==='Alegreya';

// ---------- 3. Startmenü-Fenster ----------
await foto('start');
await tipp('#stSetBtn',1500);let k=await kleid();ok('Startmenü: Einstellungen im dunklen Kleid',dunkel(k),k);await foto('start_einstellungen');await X();await ist('✕ führt ins Startmenü',/^start$/);
await tipp('#loadBtn',1500);k=await kleid();ok('Startmenü: Laden im dunklen Kleid',dunkel(k),k);await foto('start_laden');await X();await ist('✕ führt ins Startmenü (Laden)',/^start$/);
await tipp('[data-stgo=stFree]',2000);await p.waitForFunction(()=>WW.stand.n>0);await p.evaluate(()=>WW.waehle('rom'));await tipp('.wwp .mehr',9000);k=await kleid();ok('Startmenü: Volk wählen im dunklen Kleid',dunkel(k),k);await foto('start_volk');
const fd=()=>p.evaluate(()=>{const d=document.getElementById('dialog'),f=d.querySelector('.fdet'),a=d.querySelector('.actions');f.scrollTop=1e5;const u=[...f.querySelectorAll('.fdu,.fdnb>span')].pop().getBoundingClientRect(),r={frei:f.getBoundingClientRect().bottom<=a.getBoundingClientRect().top,ganz:u.bottom<=a.getBoundingClientRect().top};return r;});
k=await fd();ok('Volk wählen: „Starten“ verdeckt nichts, letzte Zeile ganz erreichbar',k.frei&&k.ganz,k);await foto('start_volk_unten');await X();await tipp('#stBack');
await tipp('#stMoreBtn');await foto('start_mehr');await tipp('#stHelpBtn');k=await kleid();ok('Startmenü, Mehr: Hilfe im dunklen Kleid',dunkel(k),k);await X();await tipp('#stMoreBack');

// ---------- Partie ----------
await p.evaluate(()=>{newGame('rom');loadGame(S);closeModal();window.save=()=>true;window.cloudSave=()=>{};const me=S.player;S.fac[me].gold=6000;for(const x of PLAYABLE)if(x!==me&&S.fac[x]&&S.fac[x].alive&&provsOf(x).length)S.fac[me].met=Object.assign(S.fac[me].met||{},{[x]:1});
  let n=0;const c=capitalOf(me);for(const i of ADJ[c])if(n<3&&S.prov[i].owner==='frei'&&!isSeaLink(c,i)){S.prov[i].owner=me;n++;}try{refreshOwnership();}catch(e){}S.turn=8;S.fd=S.fd||{};refresh();});
await p.waitForTimeout(9000);
const zurKarte=async()=>{await p.evaluate(()=>{try{SZ.weg();}catch(e){}closeModal();UI.mode='idle';UI.sel=null;UI.army=null;LTAB=null;RW=[];try{navFresh();}catch(e){}refresh();});await p.waitForTimeout(700);};
await zurKarte();await foto('karte');

// ---------- 1. ✕ eine Ebene zurück ----------
for(const[t,re]of[['Handel',/hdsz/],['Alle Posten',/posz/]]){await zurKarte();await tipp('[data-lt="gold"]',1500);await tipp(t,1500);await ist(`Schatzkammer → ${t}: Unterseite offen`,re);await X();await ist(`✕ aus ${t} → Schatzkammer`,/^wsz/);}
await zurKarte();await tipp('[data-lt="gold"]',1500);await tipp('#szene [data-wg]',1500);await ist('Schatzkammer → Ware: Seite offen',/wrsz/);await X();await ist('✕ aus der Ware → Schatzkammer',/^wsz/);
await zurKarte();await tipp('[data-lt="hof"]',1500);await tipp('Familie',1500);await ist('Hof → Familie',/hz-fam/);await tipp('Stammbaum und Häuser',2000);await ist('Familie → Stammbaum',/stsm/);await foto('stammbaum');await X();await ist('✕ → Familie',/hz-fam/);await X();await ist('✕ → Karte',/^karte$/);
await zurKarte();await tipp('[data-lt="menue"]',1500);await ist('Spielmenü offen',/^mnsz/);
for(const[t,re]of[['Speichern',/^fenster:/],['Laden',/^fenster:/],['Chronik',/^fenster:/],['Einstellungen',/^fenster:/],['Hilfe',/^hfsz/]]){await tipp(t,1800);await ist(`Menü → ${t}`,re);await X();await ist(`✕ aus ${t} → Menü`,/^mnsz/);}
await tipp('Einstellungen',1800);await tipp('#dialog .areatabs button:nth-child(2)',1500);await X();await ist('Einstellungen, anderer Reiter: ✕ → Menü',/^mnsz/);
await tipp('Spielstand teilen',1500);await tipp('#mExp',1800);await ist('Menü → Mehr → Exportieren',/^fenster:Export/);await X();await ist('✕ → Mehr',/^fenster:Mehr/);await X();await ist('✕ → Menü',/^mnsz/);
await tipp('Speichern',1800);await p.keyboard.press('Escape');await p.waitForTimeout(900);await ist('Escape aus Speichern → Menü',/^mnsz/);await X();await ist('✕ aus dem Menü → Karte',/^karte$/);
await zurKarte();await tipp('[data-lt="dipl"]',2500);await tipp('[data-dw="vertr"]',1800);await ist('Diplomatie → Verträge',/^fenster:/);await X();await ist('✕ → Diplomatiekarte',/dkarte/);await tipp('[data-dw="wand"]',1800);await ist('Diplomatie → Alle Herrscher',/^dsz/);await X();await ist('✕ → Diplomatiekarte (Herrscher)',/dkarte/);
await zurKarte();await tipp('[data-lt="dipl"]',3000);await tipp('[data-dk=etrusker]',1200);await tipp('[data-dgo]',1800);await ist('Karte → Verhandlungstisch',/^vsz/);await tipp('[data-vk="mehr"]',1800);await ist('Tisch → Haus und Ruf',/^vsz/);ok('Haus und Ruf klappt im Tisch auf',await p.evaluate(()=>!!document.querySelector('#szene .hausk')));
ok('Haus und Ruf: kein „Zurück“ neben ✕',await p.evaluate(()=>![...document.querySelectorAll('#dialog button')].some(b=>b.offsetParent&&/^‹?\s*Zurück$/.test(b.textContent.trim()))));
await X();await ist('✕ → Tisch',/^vsz/);await X();await ist('✕ → Diplomatiekarte (Tisch)',/dkarte/);await X();await ist('✕ → Karte',/^karte$/);

// ---------- 4. Friedenssperre ----------
await p.evaluate(()=>{declareWar(S.player,'etrusker');refresh();});await zurKarte();await tipp('[data-lt="dipl"]',3000);await tipp('[data-dk=etrusker]',1200);
if(!await p.evaluate(()=>!!document.querySelector('[data-dgo]')))await tipp('[data-dk=etrusker]',2500);   // bei langsamer Grafik wandert das Schild noch, während getippt wird
await tipp('[data-dgo]',2000);
const tisch=()=>p.evaluate(()=>{const b=document.querySelector('#szene [data-tio]'),t=document.querySelector('#szene .vgf p');return{zu:!!b&&b.disabled,text:t?t.textContent:'',warT:dip(S.player,'etrusker').warT,versuch:(dip(S.player,'etrusker').tried||{}).peace};});
let T=await tisch();ok('Kriegsbeginn: „Vorschlagen“ ist zu, Grund mit Rundenzahl',T.zu&&/gerade erst begonnen.*2 Runden/.test(T.text),T);await foto('tisch_sperre');
await tipp('#szene [data-tio]');T=await tisch();ok('Tippen kostet keinen Versuch',T.versuch===undefined,T);
await p.evaluate(()=>{dip(S.player,'etrusker').warT=1;openDiplomacy('etrusker');});await p.waitForTimeout(1500);T=await tisch();ok('Nach einer Runde: „ab der nächsten Runde“',T.zu&&/nächsten Runde/.test(T.text),T);
await p.evaluate(()=>{dip(S.player,'etrusker').warT=2;openDiplomacy('etrusker');});await p.waitForTimeout(1500);T=await tisch();ok('Nach zwei Runden ist „Vorschlagen“ offen',!T.zu&&!/gerade erst/.test(T.text),T);
ok('Die Regel selbst gilt unverändert',await p.evaluate(()=>{dip(S.player,'etrusker').warT=1;const a=aiEval('etrusker',S.player,'peace').why;return/gerade erst begonnen/.test(a);}));

// ---------- 5. Viele Handlungen am Tisch: nichts ragt heraus ----------
await p.evaluate(()=>{const d=dip(S.player,'etrusker');d.st='peace';d.warT=0;d.truce=0;d.trade=true;d.tEnd=S.turn+20;d.nap=S.turn+9;d.acc=S.turn+9;openDiplomacy('etrusker');});await p.waitForTimeout(1500);
let V=await p.evaluate(()=>{const n=document.querySelector('#szene .vre'),B=[...n.querySelectorAll('button')],r=n.getBoundingClientRect();return{n:B.length,raus:B.filter(b=>{const q=b.getBoundingClientRect();return q.top<r.top-1||q.bottom>r.bottom+1;}).map(b=>b.innerText),ruf:B.some(b=>b.innerText.trim()==='Haus und Ruf')};});
ok('Alle Handlungen samt „Haus und Ruf“ sind sichtbar',V.n>=8&&V.ruf&&!V.raus.length,V);await foto('tisch_voll');

// ---------- 2. Lage und Runde beenden ----------
await zurKarte();await p.evaluate(()=>{S.fac[S.player].res=null;refresh();});await p.waitForTimeout(700);
let L=await p.evaluate(()=>{const m=document.querySelector('#lst .lwart'),u=document.querySelector('#lst .luhr'),r=m.getBoundingClientRect(),q=u.getBoundingClientRect();return{n:+m.dataset.n,soll:ratAlles().length,h:r.height,w:r.width,knopf:u.innerText.trim(),frei:r.right<q.left||r.bottom<q.top};});
ok('Rundenknopf heißt „Runde beenden“, obwohl Dinge offen sind',L.knopf==='Runde beenden'&&L.n>0,L);ok('Lage-Marke ist ein eigenes Ziel ab 44 px',L.h>=44&&L.w>=44&&L.frei,L);ok('Marke zählt alle offenen Dinge',L.n===L.soll,L);
const punkt=()=>p.evaluate(()=>!!document.querySelector('#lst [data-lt="forsch"] .lpkt'));ok('Punkt an der Forschung, solange nichts gewählt ist',await punkt());
await p.evaluate(()=>{const f=S.player;window.__res=S.fac[f].res;setResearch(f,TECHS.find(t=>techAvail(f,t)).id);refresh();});await p.waitForTimeout(700);ok('Punkt verschwindet nach der Wahl',!await punkt());
await p.evaluate(()=>{S.fac[S.player].res=null;refresh();});await p.waitForTimeout(700);
await tipp('#lst .lwart',1500);await ist('Marke öffnet die Lage',/^lgsz/);
let Z=await p.evaluate(()=>{const l=document.querySelector('#szene .lgl'),B=[...l.querySelectorAll('button')];return{n:l.querySelectorAll('[data-lg]').length,klein:B.filter(b=>b.getBoundingClientRect().height<44).length,scroll:getComputedStyle(l).overflowY,text:l.innerText,font:Math.min(...[...l.querySelectorAll('b,small')].map(e=>parseFloat(getComputedStyle(e).fontSize)))};});
ok('Lage zeigt jedes offene Ding',Z.n===L.n&&!Z.klein&&Z.scroll==='auto'&&Z.font>=14,Z);ok('Folge steht dabei (Forschung)',/verfällt die Forschung dieser Runde/.test(Z.text),Z.text);await foto('lage');
const iRes=await p.evaluate(()=>LAGE_L.findIndex(x=>x.k==='res'&&!x.rat));if(iRes>=0){await tipp(`#szene [data-lg="${iRes}"]`,2000);await ist('Lage → Forschung',/^fsz|^fenster:/);await X();await ist('✕ → Lage',/^lgsz/);}else console.log('  (kein Eintrag „Forschung wählen“, nur Rat-Vorschlag: nicht geprüft)');
await X();await ist('✕ → Karte (Lage)',/^karte$/);
await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();});const t0=await p.evaluate(()=>S.turn);await tipp('#lst .luhr',12000);ok('Ein Tipp beendet die Runde',await p.evaluate(()=>S.turn)===t0+1,{t0,t:await p.evaluate(()=>S.turn)});

// ---------- 6. Geschichten: kleine Fenster lesbar (Kontrast Schrift gegen Grund am Bild), Karte dahinter unverändert ----------
// Grund = Bild des Fensters ohne Schrift; Schriftfarbe = berechnete Farbe. Titel, Menüpunkte, Knöpfe, Reiter: mindestens 3 : 1
const kontrast=async()=>{const L=await p.evaluate(()=>{const d=document.getElementById('dialog');return[...d.querySelectorAll('h2,h3,.mbig b,.mbig small,.actions .btn,.areatabs button,.plt b,.svn,p')].map(e=>{const r=e.getBoundingClientRect(),o=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return r.width>4&&r.height>4&&r.bottom<=innerHeight&&r.top>=0&&!e.disabled&&e.textContent.trim()&&o&&(e.contains(o)||o.contains(e))?{t:e.textContent.trim().slice(0,30),f:getComputedStyle(e).color,x:r.left,y:r.top,w:r.width,h:r.height}:null;}).filter(Boolean);});
  const st=await p.addStyleTag({content:'#dialog,#dialog *{color:transparent!important;text-shadow:none!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}'});await p.waitForTimeout(600);
  const bild=(await p.screenshot()).toString('base64');await st.evaluate(e=>e.remove());
  return p.evaluate(async([L,b])=>{const i=new Image();i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const k=i.width/innerWidth;
    const lum=v=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;};return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2]);};
    return L.map(e=>{const D=g.getImageData(e.x*k,e.y*k,Math.max(1,e.w*k),Math.max(1,e.h*k)).data;let s=0;for(let j=0;j<D.length;j+=4)s+=lum([D[j],D[j+1],D[j+2]]);const bg=s/(D.length/4);let n=(e.f.match(/[\d.]+/g)||[]).map(Number);if(/^color\(srgb/.test(e.f))n=[n[0]*255,n[1]*255,n[2]*255,n[3]];const fg=lum(n);return{t:e.t,k:Math.round((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)*10)/10};});},[L,bild]);};
const hinten=()=>p.evaluate(()=>[document.body.classList.contains('neu'),document.getElementById('look3').media].join());
for(const nr of[0,1]){await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(3000);await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
  await tipp('[data-stgo=stStory]',3000);await p.evaluate(n=>document.querySelectorAll('#scenGrid .scencard')[n].click(),nr);await p.waitForTimeout(1500);await tipp('[data-los]',14000);
  const weg=()=>p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();document.querySelectorAll('.cine').forEach(x=>x.remove());try{SZ.weg();}catch(e){}closeModal();});for(let i=0;i<6;i++)await weg();await p.waitForTimeout(3000);
  const name=await p.evaluate(()=>S.scen&&S.scen.id),vorher=await hinten();console.log('  Geschichte',name);
  for(const[w,fn,klein]of[['Menü',()=>openMenu(),1],['Speichern',()=>openSaveSlots()],['Laden',()=>openLoad()],['Einstellungen',()=>openSettings('ton')],['Oberfläche',()=>openSettings('ui')],['Rückfrage',()=>confirmAct('Belagerung abbrechen?','Der Fortschritt geht verloren.','Belagerung abbrechen',()=>{}),1]]){
    await weg();await p.evaluate(fn);await p.waitForTimeout(1800);
    // seit UI-Etappe 4 ist das Menü auch in Geschichten die neue Seite
    if(w==='Menü'){ok(`${name}, Menü: neue Menüseite`,await p.evaluate(()=>!document.getElementById('szene').hidden&&/mnsz/.test(document.getElementById('szene').className)));await foto(`g${nr}_${w}`);ok(`${name}, Menü: Karte dahinter unverändert`,await hinten()===vorher,[vorher,await hinten()]);continue;}
    const K=await kontrast(),schlecht=K.filter(x=>x.k<3);
    ok(`${name}, ${w}: Titel und Punkte lesbar`,K.length>1&&!schlecht.length,schlecht.length?schlecht:K);await foto(`g${nr}_${w}`);
    const deckt=await p.evaluate(()=>document.getElementById('modal').classList.contains('blv'));if(klein||!deckt)ok(`${name}, ${w}: Karte dahinter unverändert`,await hinten()===vorher,[vorher,await hinten()]);}
  await weg();await p.waitForTimeout(800);ok(`${name}: nach dem Schließen wie zuvor`,await hinten()===vorher,await hinten());}

ok('Keine Seitenfehler',!errs.length,errs.slice(0,4));console.log(`RUECKWEG ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
