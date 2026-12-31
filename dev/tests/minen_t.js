// Unterminieren und Graben füllen (31.12.). node -r ./cloud.js minen_t.js [port]   Bilder /tmp/bild_mine_*.png
// Prüft Regeln (Kosten, Fortschritt, Fels, Wassergraben, Gegenmine, KI), misst über 60 Belagerungen und stürmt mit Mine und gefülltem Graben.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^(Ausfall|Mine)/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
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
 const bild=n=>p.screenshot({path:`/tmp/bild_${n}.png`,timeout:120000});
 await p.evaluate(()=>{window.__bel=(ich,w,graben,t)=>{S.sieges={};S.ausQ=[];const{g,pi}=__paar(ich);__heer(g,9,2);const P=S.prov[pi];P.b.walls=w;P.gar=30;P.fe=graben?{graben}:{};P.feK=Math.max(0,w-1)+(capitalOf(P.owner)===pi?1:0);
     S.sieges[pi]={f:g.f,aid:g.id,t:t||0};g.st='belagern';g.sieg=pi;g.mp=1;if(ich){S.sieges[pi].plan=[];S.sieges[pi].bau={};}S.fac[g.f].gold=5000;return{g,pi,P};};});
 let r=await p.evaluate(()=>{const o={};let{pi,P}=__bel(true,2,'graben',0);const s=S.sieges[pi];o.grund=minGrund(pi);o.liste=sgListe(pi);const g0=S.fac.rom.gold;o.start=minStart(pi,'rom');o.kost=g0-S.fac.rom.gold;o.zweite=minStart(pi,'rom');o.ab=minAb(pi)&&S.fac.rom.gold===g0;
   minStart(pi,'rom');s.plan=['lad','fuell'];const Z=[];for(let i=0;i<4;i++){S.turn++;s.gegen=0;if(s.mine)s.mine.gesehen=1;siegeRound();Z.push([s.mine&&s.mine.t,s.mine&&s.mine.ok,+fuellStand(pi).toFixed(2),+siegeMul(pi).toFixed(2)]);}o.verlauf=Z;o.text=siegeEqTxt('rom',pi);
   const m={};minGel(m,pi);o.gel=m;o.danach=[!!s.mine,s.gegen];
   __bel(true,2,'wasser',0);const q=Object.values(S.sieges)[0];const pw=+Object.keys(S.sieges)[0];o.wasser=[minGrund(pw),minStart(pw,'rom'),sgListe(pw).includes('fuell')];
   ({pi,P}=__bel(true,0,null,0));o.ohne=minGrund(pi);
   const F=S.prov.findIndex((Q,i)=>isAct(i)&&pter(i)==='mountain'&&Q.owner!=='rom');if(F>=0){S.prov[F].b.walls=2;o.fels=minGrund(F);}
   ({pi}=__bel(true,2,null,0));delete S.sieges[pi].plan;delete S.sieges[pi].bau;S.turn++;siegeRound();o.alt=!!S.sieges[pi]&&!S.sieges[pi].mine;return o;});
 console.log(JSON.stringify(r));
 ok('Mine kostet Gold, nur eine, am selben Zug zurückzunehmen',r.grund===''&&r.start&&r.kost>0&&!r.zweite&&r.ab,{kost:r.kost});
 ok('Drei Runden bis unter die Mauer, Graben füllt sich nebenher',r.verlauf[0][0]===2&&r.verlauf[2][1]===1&&r.verlauf[3][2]>0,r.verlauf);
 ok('Zum Sturm: Mine zündet einmal, Graben gefüllt',r.gel.mine===1&&r.gel.fuell>0&&!r.danach[0]&&r.danach[1]===1,r.gel);
 ok('Wassergraben und Fels verhindern die Mine, ohne Mauer keine',/Wassergraben/.test(r.wasser[0])&&r.wasser[1]===false&&r.wasser[2]&&r.ohne===null&&(r.fels===undefined||/Fels/.test(r.fels)),r);
 ok('alte Belagerung ohne neue Felder läuft weiter',r.alt===true);
 const mess=await p.evaluate(()=>{const M={spielerGraebt:{n:60,entdeckt:0,gegengraben:0,fertig:0},computerGraebt:{n:60,begonnen:0,gehoert:0}};
   for(let k=0;k<60;k++){const{pi}=__bel(true,2,'graben',1);const s=S.sieges[pi];minStart(pi,'rom');for(let i=0;i<5&&S.sieges[pi];i++){S.turn++;S.ausQ=[];minRunde();}if(s.gegen)M.spielerGraebt.gegengraben++;if(s.mine&&s.mine.ok)M.spielerGraebt.fertig++;}
   for(let k=0;k<60;k++){S.sieges={};const{g,pi,P}=__bel(false,2,null,0);const alt=P.owner;P.owner='rom';{const d=dip(g.f,'rom');d.st='war';d.truce=0;}const s=S.sieges[pi];let an=0;for(let t=1;t<=6&&S.sieges[pi];t++){S.turn++;s.t=t;S.ausQ=[];minRunde();if(s.mine)an=1;if(S.ausQ.some(q=>q.mine))M.computerGraebt.gehoert++;}M.computerGraebt.begonnen+=an;P.owner=alt;}
   return M;});
 console.log('MESSUNG '+JSON.stringify(mess));
 ok('Gegenmine des Computers: ein Teil der Minen scheitert, die meisten kommen durch',mess.spielerGraebt.fertig>25&&mess.spielerGraebt.gegengraben>8,mess.spielerGraebt);
 ok('Computer gräbt nur gelegentlich',mess.computerGraebt.begonnen>5&&mess.computerGraebt.begonnen<30,mess.computerGraebt);
 /* ---- Oberfläche ---- */
 await p.evaluate(()=>{closeModal();const{g,pi}=__bel(true,2,'graben',1);window.__pi=pi;S.sieges[pi].plan=['lad','fuell'];showSiegeStart(g,pi);});await p.waitForTimeout(5000);await bild('mine_bauen');
 ok('Karten für Reisigdamm und Stollen',await p.evaluate(()=>/Reisigdamm/.test(document.getElementById('dialog').innerText)&&/Stollen/.test(document.getElementById('dialog').innerText)));
 await p.click('#dialog [data-mine]');await p.waitForTimeout(1500);await bild('mine_begonnen');ok('Antippen beginnt den Stollen',await p.evaluate(()=>!!S.sieges[__pi].mine&&/noch \d Runden/.test(document.getElementById('dialog').innerText)));
 await p.evaluate(()=>{closeModal();const{g,pi,P}=__bel(false,2,null,2);P.owner='rom';{const d=dip(g.f,'rom');d.st='war';d.truce=0;}S.fac.rom.gold=900;S.sieges[pi].mine={t:2,n:3,turn:0,k:100,ok:0,gesehen:1};S.ausQ=[{ti:pi,mine:1}];refresh();});
 await p.waitForFunction(()=>/graben unter/.test(document.getElementById('dialog').innerText),null,{polling:500,timeout:60000});await p.waitForTimeout(5000);await bild('mine_frage');
 ok('Verteidiger: eine Entscheidung',await p.evaluate(()=>[...document.querySelectorAll('#dialog button')].some(x=>/Gegenmine/.test(x.textContent))));
 /* ---- Sturm mit Mine und gefülltem Graben ---- */
 for(const[name,graben,fuell]of[['mine_sturm','graben',3],['mine_ohne','graben',0]]){
  await p.evaluate(([graben,fuell])=>{closeModal();const{g,pi}=__bel(true,2,graben,3);const s=S.sieges[pi];s.plan=['lad','ram','fuell'];s.bau={lad:1,ram:2,fuell};if(fuell)s.mine={t:0,n:3,turn:0,k:100,ok:1,gesehen:1};eschStart({a:g,ti:pi,playerAttacker:true,done:()=>{}});},[graben,fuell]);
  await p.waitForFunction(()=>ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});await p.waitForTimeout(6000);await bild(name+'_auf');
  r=await p.evaluate(()=>{const A=ESCH.api;const vor=A.sturm.q.filter(q=>q.offen).length;A.kiSeiten(false,true);A.start();A._sim(3);const a=A.units.reduce((n,u)=>n+u.strength,0);return{vor,a};});
  await p.waitForTimeout(2000);await bild(name+'_rauch');
  const n=await p.evaluate(()=>{const A=ESCH.api;A._sim(9);return{offen:A.sturm.q.filter(q=>q.offen).map(q=>q.id),a:A.units.reduce((n,u)=>n+u.strength,0),z:Math.round(A.schlachtZeit)};});
  await p.waitForTimeout(2500);await bild(name+'_bresche');
  await p.evaluate(()=>{const A=ESCH.api,T=A.sturm.q.find(q=>q.id===0);A.kamera(Math.PI,.8,85,T.x,T.z);});await p.waitForTimeout(3500);await bild(name+'_nah');
  if(await p.evaluate(()=>{const A=ESCH.api,q=A.sturm.q.find(q=>q.offen&&q.id!==0);if(!q)return false;A.kamera(Math.PI+.35,.62,34,q.x,q.z);return true;})){await p.waitForTimeout(3000);await bild(name+'_bresche_nah');}
  if(fuell)ok('Mine: nach wenigen Sekunden klafft eine Bresche neben dem Tor',r.vor===0&&n.offen.length===1&&n.offen[0]!==0,{vor:r.vor,nach:n,tote:r.a-n.a});else ok('Ohne Mine bleibt die Mauer heil',n.offen.length===0,n);
  await p.evaluate(()=>{eschAbbau();closeModal();});await p.waitForTimeout(1500);}
 ok('keine Fehler',!errs.length,errs.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
