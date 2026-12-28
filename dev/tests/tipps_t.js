// Hinweise für den Einstieg (28.12.): node -r ./cloud.js tipps_t.js [ipad|iphone] [port]
// Jeder Auslöser, nie doppelt, einer je Runde bzw. alle 45 s, Schalter, „Keine Hinweise mehr“, erfahrene Spieler, Layout, kein Knopf verdeckt.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const G=process.argv[2]==='iphone'?'iphone':'ipad',PORT=process.argv[3]||process.env.PORT||8772,R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+G+' '+n+'  '+(i!==''?JSON.stringify(i).slice(0,900):''));};
const MIME={'.json':'application/json','.mp3':'audio/mpeg','.webp':'image/webp'};
(async()=>{const b=await chromium.launch(),vp=G==='iphone'?{width:844,height:390}:{width:1194,height:834};
const p=await(await b.newContext({viewport:vp,hasTouch:true})).newPage();p.setDefaultTimeout(300000);const err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='warning'&&/Hinweis/.test(m.text())&&err.push(m.text()));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.route(/\/proto\//,r=>{const f=path.join(__dirname,'../proto',decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*\/proto\//,'')));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:MIME[path.extname(f)]||'application/octet-stream'});});
await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
const halt=()=>p.evaluate(()=>{if(TIPP.el)TIPP.bis=1e12;});   // Software-Grafik ist langsam: Hinweis für Bild und Tipp festhalten
const bild=async n=>{await halt();const vor=await p.evaluate(()=>{const d=document.querySelector('#tipp');if(!d)return null;d.style.animation='none';const q=d.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{o:getComputedStyle(d).opacity,oben:d.contains(t),t:t&&(t.id||t.tagName)};});
  await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/bild_tipp_${G}_${n}.png`});const nach=await p.evaluate(()=>!!document.querySelector('#tipp'));if(!/schalter/.test(n))ok('Bild '+n+': Hinweis sichtbar und obenauf',vor&&vor.oben&&vor.o==='1'&&nach,{vor,nach});};
// Ein Hinweis soll verdeckt keinen Knopf; liegt ganz im Bild
const lage=()=>p.evaluate(()=>{const d=document.querySelector('#tipp');if(!d)return{da:false};const q=d.getBoundingClientRect(),weg=[];
  for(const e of document.querySelectorAll('button')){if(d.contains(e)||!e.offsetWidth||getComputedStyle(e).visibility==='hidden')continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&d.contains(t))weg.push(e.id||e.textContent.slice(0,20));
    else if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)weg.push('ueber:'+(e.id||e.textContent.slice(0,20)));}
  const t=d.querySelector('p').textContent;return{da:true,t,w:t.trim().split(/\s+/).length,r:[q.left,q.top,q.width,q.height].map(Math.round),in:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,weg,k:TIPP.k,gl:document.querySelectorAll('.tippgl').length,ring:!!document.querySelector('#tippRing')};});
const gut=(n,l)=>ok(n,l.da&&l.in&&l.w<=14&&!l.weg.length,l);
await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};newGame('rom');loadGame(S);closeModal();document.querySelector('#start').hidden=true;refresh();});
// 1. kommt von selbst
await p.waitForFunction(()=>{if(!$('#modal').hidden)closeModal();if(SZ.auf)SZ.weg();return!!document.querySelector('#tipp');},null,{polling:1000,timeout:120000});
await halt();await p.waitForTimeout(600);let l=await lage();gut('Erster Hinweis erscheint von selbst, ≤14 Wörter, verdeckt nichts',l);await bild('1');
ok('zeigt auf eine Stelle',l.gl>0||l.ring,l);
{const i=await p.evaluate(()=>[...document.querySelectorAll('#tipp img')].map(i=>i.complete&&i.naturalWidth>1));ok('Bild im Hinweis lädt',i.length===1&&i[0],i);}
// 2. je Runde einer
let r=await p.evaluate(async()=>{const w=ms=>new Promise(z=>setTimeout(z,ms));const k=TIPP.k;tippZu();TIPP.ruh=0;for(let i=0;i<8;i++){tippTakt();await w(100);}return{k,neu:TIPP.k,n:Object.keys(tippMerk().g).length};});
ok('Gleiche Runde: kein zweiter Hinweis',r.neu===null&&r.n===1,r);
r=await p.evaluate(()=>{const nimm=()=>{S.turn++;TIPP.ruh=0;TIPP.frei=9;tippTakt();const k=TIPP.k;tippZu();return k;};return[Object.keys(tippMerk().g)[0],nimm(),nimm()];});
ok('Nächste Runden: andere Hinweise, nie doppelt',r.filter(Boolean).length===new Set(r).size&&r[1],r);
// 3. Auslöser auf frischem Spiel ohne Fehler, alle Texte ≤14 Wörter
r=await p.evaluate(()=>{const f=[];for(const T of TIPPS){try{T.ok();}catch(e){f.push(T.k+': '+e.message);}}return f;});ok('Alle Auslöser laufen ohne Fehler',!r.length,r);
r=await p.evaluate(()=>{const me=S.player,aus=k=>{try{const h=TIPPS.find(x=>x.k===k).ok();return h?h.t:null;}catch(e){return'FEHLER '+e.message;}},o={},cap=capitalOf(me),a=S.armies.find(x=>x.f===me&&!x.boat),f=rivals(me).find(x=>x!=='horde');
  S.fac[me].res=null;o.res=aus('res');o.viertel=aus('viertel');a.mp=maxMP(a);o.angriff=aus('angriff');
  a.st='belagern';o.belagern=aus('belagern');a.st=null;
  const d=dip(me,f);d.st='war';o.dip=aus('dip');(d.zg=d.zg||{})[me]={k:'ort',pi:cap,ok:true};o.ziel=aus('ziel');d.st='peace';d.zg=null;
  S.invW={tgt:me,due:S.turn+3,n:1,f:'horde'};o.krise=aus('krise');S.invW=null;
  const E=S.fac[me].eco=S.fac[me].eco||{},N=LVL_ALL[0],alt=E.needR,gr=S.prov[cap].lvl;E.needR={[N.id]:.1};o.ware=aus('ware');E.needR=alt;
  S.fac[me].gold=1e6;const P=S.prov[cap],vo=P.vo;P.vo={[VQ_O[0]]:{w:'',s:1,e:-1}};o.veralt=aus('veralt');
  P.vo={};for(const q of VQ_O)P.vo[q]={w:Object.keys(VQ[q].w)[0],s:2,e:ep()};o.wahrz=aus('wahrz');P.vo=vo;
  o.hort=aus('hort');S.fac[me].gold=300;return o;});
const PFL=['res','viertel','angriff','belagern','ziel','krise','ware','veralt','wahrz','dip','hort'];
ok('Auslöser schlagen an: '+PFL.join(', '),PFL.every(k=>r[k]&&!/^FEHLER/.test(r[k])&&r[k].split(/\s+/).length<=14),r);
// jeder Hinweis genau einmal
r=await p.evaluate(()=>{const o=TIPPS.map(T=>T.ok);TIPPS.forEach(T=>T.ok=()=>({t:'Probe '+T.k,ico:'bau'}));localStorage.removeItem('imperium.tipps');TIPP.M=null;const seen=[];
  for(let i=0;i<TIPPS.length+6;i++){S.turn=2+(i%20);S.tippT=null;TIPP.ruh=0;TIPP.frei=9;tippTakt();if(TIPP.k)seen.push(TIPP.k);tippZu();}TIPPS.forEach((T,i)=>T.ok=o[i]);return{n:seen.length,u:new Set(seen).size,soll:TIPPS.length,gemerkt:Object.keys(JSON.parse(localStorage.getItem('imperium.tipps')).g).length};});
ok('Jeder Kampagnen-Hinweis genau einmal, gemerkt',r.n===r.soll&&r.u===r.soll&&r.gemerkt===r.soll,r);
// erfahren: nur neue Systeme
r=await p.evaluate(()=>{localStorage.removeItem('imperium.tipps');TIPP.M=null;S.turn=31;S.tippT=31;tippTakt();return{erf:tippMerk().erf,res:tippDarf('res'),ambi:tippDarf('ambi',1),sicht:tippDarf('s_sicht',1),auf:tippDarf('s_auf')};});
ok('Über Runde 30: nur noch neue Systeme',r.erf===1&&!r.res&&!r.auf&&r.ambi&&r.sicht,r);
await p.evaluate(()=>{localStorage.removeItem('imperium.tipps');TIPP.M=null;S.turn=3;S.tippT=null;});
// Layout mit offener Provinz, Antippen, „Keine Hinweise mehr“, Schalter
await p.evaluate(()=>{selProv(capitalOf(S.player));S.fac[S.player].res=null;S.tippT=null;TIPP.ruh=0;TIPP.frei=9;tippTakt();});await halt();await p.waitForTimeout(900);l=await lage();gut('Mit offener Provinz kein Knopf verdeckt',l);await bild('2_provinz');
await halt();await p.click('#tipp p');r=await p.evaluate(()=>!!document.querySelector('#tipp'));ok('Antippen räumt ihn weg',!r);
await p.evaluate(()=>{UI.sel=null;UI.mode='idle';refresh();S.turn++;TIPP.ruh=0;TIPP.frei=9;tippTakt();});
r=await p.evaluate(async()=>{const d=!!document.querySelector('#tipp');TIPP.bis=performance.now()-1;tippTakt();return[d,!!document.querySelector('#tipp')];});ok('Verschwindet nach Ablauf der Zeit',r[0]&&!r[1],r);
await p.evaluate(()=>{S.turn++;TIPP.ruh=0;TIPP.frei=9;tippTakt();});await halt();await p.click('#tipp button');
r=await p.evaluate(()=>{S.turn++;TIPP.ruh=0;TIPP.frei=9;tippTakt();return{off:hintsOff(),da:!!document.querySelector('#tipp')};});ok('„Keine Hinweise mehr“ schaltet ab',r.off&&!r.da,r);
r=await p.evaluate(()=>{openSettings('ui');const c=document.querySelector('#uiHints');const o={da:!!c,an:c&&c.checked,t:c&&c.closest('.plq').innerText};return o;});await p.waitForTimeout(400);await bild('3_schalter');
ok('Schalter „Hinweise“ steht auf aus',r.da&&!r.an&&/Hinweise/.test(r.t),r);
r=await p.evaluate(()=>{document.querySelector('#uiHints').click();closeModal();return hintsOff();});ok('Schalter wieder an',r===false,r);
// Schlacht
await p.evaluate(()=>{localStorage.removeItem('imperium.tipps');TIPP.M=null;window.wetterVon=()=>'klar';newGame('rom');loadGame(S);closeModal();
  const a=S.armies.find(x=>x.f===S.player&&x.units.length);for(const k of['sword','spear','missile','cav'])if(!a.units.some(u=>u.r===k))a.units.push(newUnit(S.player,k));
  let ti=null;for(const n of ADJ[a.p]){if(isSeaLink(a.p,n)||S.prov[n].owner===S.player)continue;ti=n;break;}const P=S.prov[ti];P.b.walls=0;if(P.gar<4)P.gar=8;startBattle({a,ti,playerAttacker:true,done:()=>{}});});
await p.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung'&&!!document.querySelector('#tipp.s'),null,{polling:1000});
await halt();await p.waitForTimeout(1500);l=await lage();gut('Schlacht: Aufstell-Hinweis, verdeckt nichts',l);ok('Schlacht: Aufstellen',l.k==='s_auf',l);ok('Schlacht: erst wenn der Ladeschirm weg ist',await p.evaluate(()=>!document.getElementById('flug')));await bild('4_schlacht');
r=await p.evaluate(()=>{tippZu();TIPP.frei=9;tippTakt();return TIPP.k;});ok('Schlacht: keine zwei in 45 s',r===null,r);
r=await p.evaluate(()=>{const A=ESCH.api;A.start();const U=A.units.filter(u=>u.side===0&&u.np),u=U[0];u.flank=2;TIPP.sZeit=-1e9;TIPP.frei=9;tippTakt();const k=TIPP.k,t=document.querySelector('#tipp p');return{k,t:t&&t.textContent,phase:A.phase};});
ok('Schlacht: Flanke',r.k==='s_flanke',r);await halt();await p.waitForTimeout(900);l=await lage();gut('Schlacht läuft: verdeckt nichts',l);await bild('5_flanke');
r=await p.evaluate(()=>{const u=(x)=>Object.assign({side:0,np:100,strength:100,state:'steht',cx:0,cz:0,flank:1,engaged:false,kessel:false,def:{}},x),A=(U,x)=>Object.assign({phase:'schlacht',units:U,wald:()=>0,feuer:null,sturm:null},x),
  aus=(k,a)=>{try{const h=TIPPS_S.find(t=>t.k===k).ok(a);return h?h.t:null;}catch(e){return'FEHLER '+e.message;}},o={};
  o.s_auf=aus('s_auf',A([], {phase:'aufstellung'}));o.s_leiter=aus('s_leiter',A([],{sturm:{}}));o.s_feuer=aus('s_feuer',A([],{feuer:{L:[{x:0,z:0}]}}));o.s_kessel=aus('s_kessel',A([u({kessel:true})]));
  o.s_flanke=aus('s_flanke',A([u({def:{reit:true}}),u({side:1,engaged:true})]));
  {const a=u({}),B=A([a],{wald:(x)=>x>50?1:0});TIPP.men=null;aus('s_deck',B);a.strength=90;o.s_deck=aus('s_deck',B);TIPP.men=null;}
  o.s_rueck=aus('s_rueck',A([u({strength:30}),u({side:1})]));
  localStorage.removeItem('imperium.tipps');TIPP.M=null;tippZu();TIPP.sZeit=-1e9;const s=ESCH.api.units[0];const erst=tippSicht(s),t=document.querySelector('#tipp p').textContent;TIPP.sZeit=-1e9;tippZu();o.s_sicht=erst&&!tippSicht(s)?t:null;return o;});
ok('Schlacht: alle Auslöser (Aufstellen, Leitern, Feuer, Kessel, Flanke, Deckung, Rückzug, Sicht)',Object.values(r).length===8&&Object.values(r).every(t=>t&&!/^FEHLER/.test(t)&&t.split(/\s+/).length<=14),r);
r=await p.evaluate(()=>{localStorage.setItem('imperium.hints','off');TIPP.sZeit=-1e9;tippZu();TIPP.frei=9;tippTakt();const k=TIPP.k;localStorage.setItem('imperium.hints','on');return k;});ok('Schlacht: Schalter aus, kein Hinweis',r===null,r);
ok('keine Fehler',!err.length,err.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
