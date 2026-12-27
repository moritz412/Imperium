// node -r ./cloud.js orte_t.js [port] – Schlüsselorte in der umkämpften Stadt (Schalter ?orte=1, Standard aus). Regeln: dev/docs/regeln_belagerung.md. BILD=<ordner> für ein Bild.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772',B=process.env.BILD;const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const Q='g=niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=4&saat=1';
(async()=>{const b=await chromium.launch();const errs=[];
 const seite=async q=>{const p=await b.newPage({viewport:{width:1100,height:700}});p.setDefaultTimeout(240000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?${Q}${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');return p;};
 // 1) Standard aus
 let p=await seite('');const aus=await p.evaluate(()=>({o:SCHLACHT.orte,pk:!!SCHLACHT.punkt,z:document.querySelectorAll('.ortz').length}));ok('Ohne Schalter: keine Schlüsselorte, Markt wie bisher',aus.o===null&&aus.pk&&aus.z===0,aus);await p.close();
 // 2) alle vier Arten erzwungen
 p=await seite('&orte=1&ortw=kirche,zeughaus,torhaus,turm');
 const st=await p.evaluate(()=>({o:SCHLACHT.orte,pk:SCHLACHT.punkt}));const O=st.o?st.o.orte:[];
 ok('Vier Orte angelegt, Angreifer braucht Markt und zwei weitere',O.length===4&&st.o.n===5&&st.o.fehlt===2,st.o&&{n:st.o.n,fehlt:st.o.fehlt,orte:O.map(o=>o.typ+' '+o.x+'/'+o.z)});
 let eng=1e9;for(let i=0;i<O.length;i++){for(let j=i+1;j<O.length;j++)eng=Math.min(eng,Math.hypot(O[i].x-O[j].x,O[i].z-O[j].z));eng=Math.min(eng,Math.hypot(O[i].x-st.pk.x,O[i].z-st.pk.z)-st.pk.r);}
 ok('Orte liegen auseinander und außerhalb des Marktkreises',O.length>0&&eng>=9,+eng.toFixed(1));ok('Alle Orte gehören anfangs dem Verteidiger',O.every(o=>o.bes===1));
 if(B){await p.evaluate(()=>SCHLACHT.kamera(3.14159,1.0,150,SCHLACHT.punkt.x,SCHLACHT.punkt.z));await p.waitForTimeout(2500);await p.screenshot({path:B+'/orte_aufstellung.png'});}
 const zei=await p.evaluate(()=>[...document.querySelectorAll('.ortz')].map(e=>[e.style.display,e.className,e.textContent]));ok('Zeichen je Ort vorhanden',zei.length===4,zei);
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
 // 3) einnehmen: Verteidiger am Boden weit weg, ein Angreifer in den Kreis
 const r3=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.kiSeiten(false,false);S.start();U.forEach((u,i)=>{if(u.side===1&&!u.wehr)S.versetzen(i,-230+i*6,-190);});
  const A=U.map((u,i)=>i).filter(i=>U[i].side===0&&!U[i].fern&&!U[i].gen&&!U[i].def.reit&&!U[i].art),k=S.orte.orte.find(o=>o.typ==='kirche'),m0=U[A[0]].morale;S.versetzen(A[0],k.x,k.z);S.rechne(6,1/20);const halb=S.orte.orte.find(o=>o.typ==='kirche');S.rechne(5.5,1/20);
  return{A,halb:[halb.bes,halb.uhr],nach:S.orte.orte.find(o=>o.typ==='kirche'),fehlt:S.orte.fehlt,hin:document.getElementById('hinweis').textContent};});
 ok('Kirche: nach 6 s läuft die Uhr, nach 10 s allein gehört sie dem Angreifer',r3.halb[0]===1&&r3.halb[1]>4&&r3.nach.bes===0,r3);ok('Hinweis beim Wechsel',/genommen/.test(r3.hin),r3.hin);ok('Es fehlt danach noch ein Ort',r3.fehlt===1);
 // 4) Markt ohne Mehrheit: Uhr bleibt bei der Hälfte
 const r4=await p.evaluate(A=>{const S=SCHLACHT,pk=S.punkt;S.versetzen(A[1],pk.x,pk.z);S.rechne(pk.zeit*.5+12,1/20);return{uhr:S.punkt.uhr,zeit:pk.zeit,a:S.punkt.a,d:S.punkt.d,phase:S.phase,fehlt:S.orte.fehlt};},r3.A);
 ok('Markt allein genügt nicht: Uhr steht bei der Hälfte',r4.phase==='schlacht'&&Math.abs(r4.uhr-r4.zeit*.5)<.6,r4);
 // 5) Torhaus: Tor geht auf
 const r5=await p.evaluate(A=>{const S=SCHLACHT,t=S.orte.orte.find(o=>o.typ==='torhaus'),v=S.sturm.o.length;if(!t)return null;S.versetzen(A[2],t.x,t.z);S.rechne(11,1/20);return{v,n:S.sturm.o.length,art:S.sturm.o.map(o=>o.art),bes:S.orte.orte.find(o=>o.typ==='torhaus').bes,fehlt:S.orte.fehlt,tor:t.tor};},r3.A);
 ok('Torhaus genommen: das Nebentor steht offen',r5&&r5.bes===0&&r5.n===r5.v+1&&r5.art.includes('tor'),r5);
 // 6) mit Mehrheit läuft die Marktuhr durch -> Sieg
 const r6=await p.evaluate(()=>{const S=SCHLACHT;S.rechne(S.punkt.zeit*.5+3,1/20);return{phase:S.phase,e:S.ergebnis,uhr:S.punkt.uhr};});ok('Mit Mehrheit und Markt: Sieg',r6.phase==='ende'&&r6.e==='sieg',r6);
 // 7) neu: alles zurück; zurückerobern durch den Verteidiger
 const r7=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.neu();S.kiSeiten(false,false);S.start();S.rechne(.2,1/20);const a=S.orte.orte.map(o=>o.bes),tor=S.sturm.o.length;
  U.forEach((u,i)=>{if(u.side===1&&!u.wehr)S.versetzen(i,-230+i*6,-190);});const A=U.map((u,i)=>i).filter(i=>U[i].side===0&&!U[i].fern&&!U[i].gen&&!U[i].def.reit&&!U[i].art),D=U.map((u,i)=>i).filter(i=>U[i].side===1&&!U[i].fern&&!U[i].gen&&!U[i].wehr&&!U[i].def.reit&&!U[i].art),z=S.orte.orte.find(o=>o.typ==='zeughaus');
  S.versetzen(A[0],z.x,z.z);S.rechne(11,1/20);const m=S.orte.orte.find(o=>o.typ==='zeughaus').bes;S.versetzen(A[0],z.x+60,-200);S.versetzen(D[0],z.x,z.z);S.rechne(11,1/20);return{a,tor,m,z:S.orte.orte.find(o=>o.typ==='zeughaus').bes};});
 ok('Neustart: alle Orte wieder beim Verteidiger, Tor zu',r7.a.every(x=>x===1)&&r7.tor===0,r7);ok('Verteidiger holt das Zeughaus zurück',r7.m===0&&r7.z===1,r7);
 console.log('NICHT GEPRÜFT  Wirkung von Kirche (Moral), Zeughaus (Munition) und Torturm (Pfeile): nur in den Rechenläufen orte_mess.js mitgelaufen, kein eigener Nachweis');
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));
 await b.close();const f=R.filter(x=>!x).length;console.log(f?`ERGEBNIS: ${f} FAIL von ${R.length}`:`ERGEBNIS: alle ${R.length} PASS`);process.exit(f?1:0);})();
