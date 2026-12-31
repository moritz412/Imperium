// node -r ./cloud.js feuer_t.js [port] – Napoleonzeit: alle Musketen feuern, Feuer halten und Salve beliebig oft, Dragoner schießen, Antike unverändert. Bild: /tmp/bild_salve.png
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';let schlecht=0;const ok=(n,c,i='')=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche:4,x,z},o||{});
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(200000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const auf=async(einh)=>{await p.evaluate(async e=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();await S.gefecht({id:'f'+Math.random(),n:'F',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();S.pause(true);},einh);};
 const lauf=s=>p.evaluate(s=>{const S=SCHLACHT,t=S.schlachtZeit+s;while(S.phase==='schlacht'&&S.schlachtZeit<t){if(window._fest)S.units[1].morale=S.units[1].def.mor;S.rechne(.25,1/20);}},s);
 const lage=()=>p.evaluate(()=>({schuss:SCHLACHT.geschosse.speere,treffer:SCHLACHT.geschosse.treffer,u:SCHLACHT.units.map(u=>({mu:!!u.muske,fern:!!u.fern,halten:u.halten,mun:u.mun,mor:Math.round(u.morale),n:u.strength,np:u.np,liste:SCHLACHT.faehig(u.i).liste}))}));
 // 1 Dauerfeuer von Füsilieren, Garde, Grenadieren, Dragonern
 for(const[n,a]of[['Füsiliere',E(0,'spear',0,-25)],['Garde',E(0,'spear',0,-25,{variante:'garde'})],['Grenadiere',E(0,'sword',0,-22,{variante:'grenad'})],['Dragoner',E(0,'cav',0,-22,{variante:'dragoner'})],['Linieninfanterie',E(0,'missile',0,-25)]]){
  await auf([a,E(1,'spear',0,25)]);const v=await lage();await lauf(45);const r=await lage();ok(n+' feuern von selbst',r.schuss-v.schuss>8&&r.treffer>v.treffer+3,[r.schuss-v.schuss,r.u[1].np-r.u[1].n,r.u[0].liste]);}
 // 2 Feuer halten, Salve, noch einmal
 await auf([E(0,'spear',0,-20),E(1,'spear',0,20,{epoche:0})]);   // Gegner ohne Gewehre: nichts stört das Laden
 ok('Knopf: Feuer halten',await p.evaluate(()=>SCHLACHT.faehigkeit(0,'salve'))&&(await lage()).u[0].halten===true);
 let a=await lage();await lauf(32);let c=await lage();ok('gehalten fällt kein eigener Schuss',c.u[0].mun===c.u[0].n*16,[c.u[0].n,c.u[0].mun]);
 await p.evaluate(()=>{SCHLACHT.waehle([0]);});await p.waitForTimeout(600);await p.screenshot({path:'/tmp/bild_salve.png'});
 const knopf=await p.evaluate(()=>document.querySelector('#bFaeh').innerText.replace(/\s+/g,' '));ok('Knopf zeigt Salve!',/Salve!/.test(knopf),knopf);
 a=await lage();await p.evaluate(()=>SCHLACHT.faehigkeit(0,'salve'));const sofort=await lage();await p.evaluate(()=>{window._fest=1;SCHLACHT.units[1].morale=SCHLACHT.units[1].def.mor;});await lauf(2);c=await lage();   // Mut des Ziels halten, sonst flieht es und die zweite Salve hat kein Ziel
 ok('Salve: fast alle schießen zugleich',a.u[0].mun-c.u[0].mun>=a.u[0].n*.8,[a.u[0].mun-c.u[0].mun,a.u[0].n]);ok('Salve erschüttert',a.u[1].mor-sofort.u[1].mor>=4,[a.u[1].mor,sofort.u[1].mor]);ok('danach Feuer frei',c.u[0].halten===false);
 await p.evaluate(()=>{window._fest=1;SCHLACHT.units[1].morale=SCHLACHT.units[1].def.mor;return SCHLACHT.faehigkeit(0,'salve');});await lauf(32);a=await lage();await p.evaluate(()=>SCHLACHT.faehigkeit(0,'salve'));await lauf(2);c=await lage();
 ok('zweite Salve nach dem Nachladen',a.u[0].mun-c.u[0].mun>=a.u[0].n*.7,[a.u[0].mun-c.u[0].mun,a.u[0].n]);
 // 3 Antike: Pilum-Salve bleibt einmal je Schlacht, keine Musketenregeln
 await auf([E(0,'sword',0,-12,{epoche:0}),E(1,'sword',0,12,{epoche:0,kultur:'keltisch',volk:'arverner'})]);
 const r1=await p.evaluate(()=>SCHLACHT.faehigkeit(0,'salve'));await lauf(20);const r2=await p.evaluate(()=>SCHLACHT.faehigkeit(0,'salve'));const q=await lage();
 ok('Antike: Salve einmal, kein Dauerfeuer',r1===true&&r2===false&&!q.u[0].mu,[r1,r2]);
 // 4 Computer hält Feuer und gibt Salven gegen Anrückende
 await auf([E(0,'sword',0,-50,{variante:'grenad'}),E(1,'missile',0,30)]);await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S.angriff(0,1);});await lauf(60);
 ok('Computer gibt eine Salve',await p.evaluate(()=>(SCHLACHT.zaehler.salven||0)>0),await p.evaluate(()=>[SCHLACHT.zaehler.salven,SCHLACHT.zaehler.sturmBruch,SCHLACHT.zaehler.sturmStockt]));
 ok('keine Seitenfehler',!errs.length,errs.slice(0,3));console.log(schlecht?'FEHLER '+schlecht:'ALLES OK');await b.close();process.exit(schlecht?1:0);})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1);});
