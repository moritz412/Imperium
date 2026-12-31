// node -r ./cloud.js karree_t.js [port] – Karree per Knopf, Reiter scheitern daran, Computer bildet es selbst, Antike ohne Karree. Bild: /tmp/bild_karree.png
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';let schlecht=0;const ok=(n,c,i='')=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche:4,x,z},o||{});
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(200000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const auf=(einh,ki)=>p.evaluate(async([e,ki])=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();await S.gefecht({id:'k'+Math.random(),n:'K',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,!!ki);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();S.pause(true);},[einh,ki]);
 const lauf=(s,cmd)=>p.evaluate(([s,cmd])=>{const S=SCHLACHT,t=S.schlachtZeit+s;let n=0;while(S.phase==='schlacht'&&S.schlachtZeit<t){if(cmd&&!(n++%16)){const a=S.units[cmd[0]];if(!a.engaged&&a.state!=='flieht')S.angriff(cmd[0],cmd[1]);}S.rechne(.25,1/20);}},[s,cmd||null]);
 const form=i=>p.evaluate(i=>{const S=SCHLACHT,u=S.units[i],P=[];for(let k=0;k<S.units.length*60;k++){const q=S.soldat(k);if(q&&q.unit===i&&q.st<=3)P.push(q);}const xs=P.map(q=>q.x),zs=P.map(q=>q.z);return{fa:u.fa,b:+(Math.max(...xs)-Math.min(...xs)).toFixed(1),t:+(Math.max(...zs)-Math.min(...zs)).toFixed(1),n:u.strength,np:u.np,mor:Math.round(u.morale),state:u.state};},i);
 // 1 Knopf
 await auf([E(0,'spear',0,-20),E(1,'cav',0,110,{variante:'kuerass'})]);const l=await form(0);
 await p.evaluate(()=>{SCHLACHT.waehle([0]);});await p.waitForTimeout(700);
 ok('Knopf Karree sichtbar',await p.isVisible('#bKarree'),await p.evaluate(()=>document.querySelector('#bKarree').innerText));
 await p.click('#bKarree');await lauf(12);const q=await form(0);
 ok('nach dem Aufbau ein Viereck',q.fa==='karree'&&Math.abs(q.b-q.t)<2&&q.t>l.t+2,{linie:[l.b,l.t],karree:[q.b,q.t]});
 await p.evaluate(()=>{const u=SCHLACHT.units[0];SCHLACHT.kamera(2.6,.75,24,u.cx,u.cz);});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/bild_karree.png',timeout:90000});
 await p.evaluate(()=>SCHLACHT.faehigkeit&&0);
 // 2 Reiter gegen Karree, Front, Flanke
 let siegK=0,siegR=0;for(let k=0;k<4;k++){await auf([E(0,'cav',0,-60,{variante:'kuerass'}),E(1,'spear',0,10)]);await p.waitForTimeout(100);
   await p.evaluate(()=>{const u=SCHLACHT.units[1];u.faZ='karree';u.faT=.1;});await lauf(3);await lauf(240,[0,1]);const a=await form(0),c=await form(1);if(c.state==='flieht'||c.state==='geflohen'||c.n<=0)siegR++;else siegK++;}
 ok('schwere Reiter brechen das Karree höchstens einmal in vier (Ziel: unter 10 %)',siegR<=1,[siegK,siegR]);
 // 3 Computer
 await auf([E(0,'cav',0,-70),E(1,'spear',0,20)],1);await p.evaluate(()=>SCHLACHT.angriff(0,1));await lauf(6);
 ok('Computer bildet das Karree gegen nahe Reiter',(await p.evaluate(()=>{const u=SCHLACHT.units[1];return u.fa==='karree'||u.faZ==='karree';})));
 await p.evaluate(()=>SCHLACHT.befehl(0,0,-150,true));await lauf(40);
 ok('Computer löst es wieder auf',(await p.evaluate(()=>SCHLACHT.units[1].fa!=='karree')),await form(1));
 // 4 kein Karree für Antike, Reiter, Geschütze
 await auf([E(0,'spear',0,-20,{epoche:0}),E(0,'cav',30,-20,{variante:'dragoner'}),E(0,'art',-30,-20),E(1,'spear',0,60,{epoche:0})]);
 let vis=[];for(const i of[0,1,2]){await p.evaluate(i=>SCHLACHT.waehle([i]),i);await p.waitForTimeout(500);vis.push(await p.isVisible('#bKarree'));}ok('kein Karree für Antike, Reiter, Geschütze',!vis.some(v=>v),vis);
 ok('keine Seitenfehler',!errs.length,errs.slice(0,3));console.log(schlecht?'FEHLER '+schlecht:'ALLES OK');await b.close();process.exit(schlecht?1:0);})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1);});
