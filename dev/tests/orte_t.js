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
 ok('Orte liegen auseinander und außerhalb des Marktkreises',O.length>0&&eng>=9,+eng.toFixed(1));ok('Alle Orte gehören anfangs dem Verteidiger',O.every(o=>o.bes===1));ok('Am Anfang wirkt kein Vorteil (kein Ort ist erobert)',O.length>0&&O.every(o=>o.akt===false),O.map(o=>o.akt));
 if(B){await p.evaluate(()=>SCHLACHT.kamera(3.14159,1.0,150,SCHLACHT.punkt.x,SCHLACHT.punkt.z));await p.waitForTimeout(2500);await p.screenshot({path:B+'/orte_aufstellung.png'});}
 const zei=await p.evaluate(()=>[...document.querySelectorAll('.ortz')].map(e=>[e.style.display,e.className,e.textContent]));ok('Zeichen je Ort vorhanden',zei.length===4,zei);
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
 // 3) einnehmen: Verteidiger am Boden weit weg, ein Angreifer in den Kreis
 const r3=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.kiSeiten(false,false);S.start();U.forEach((u,i)=>{if(u.side===1&&!u.wehr)S.versetzen(i,-230+i*6,-190);});
  const A=U.map((u,i)=>i).filter(i=>U[i].side===0&&!U[i].fern&&!U[i].gen&&!U[i].def.reit&&!U[i].art),k=S.orte.orte.find(o=>o.typ==='kirche'),m0=U[A[0]].morale;S.versetzen(A[0],k.x,k.z);S.rechne(6,1/20);const halb=S.orte.orte.find(o=>o.typ==='kirche');S.rechne(5.5,1/20);
  return{A,halb:[halb.bes,halb.uhr],nach:S.orte.orte.find(o=>o.typ==='kirche'),fehlt:S.orte.fehlt,hin:SCHLACHT.hinweise().join(' | ')};});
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
 const r7=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.neu();S.kiSeiten(false,false);S.start();S.rechne(.2,1/20);const a=S.orte.orte.map(o=>o.bes),tor=S.sturm.o.length,akt0=S.orte.orte.map(o=>o.akt);
  U.forEach((u,i)=>{if(u.side===1&&!u.wehr)S.versetzen(i,-230+i*6,-190);});const A=U.map((u,i)=>i).filter(i=>U[i].side===0&&!U[i].fern&&!U[i].gen&&!U[i].def.reit&&!U[i].art),D=U.map((u,i)=>i).filter(i=>U[i].side===1&&!U[i].fern&&!U[i].gen&&!U[i].wehr&&!U[i].def.reit&&!U[i].art),z=S.orte.orte.find(o=>o.typ==='zeughaus');
  S.versetzen(A[0],z.x,z.z);S.rechne(11,1/20);const m=S.orte.orte.find(o=>o.typ==='zeughaus').bes;S.versetzen(A[0],z.x+60,-200);S.versetzen(D[0],z.x,z.z);S.rechne(11,1/20);const zz=S.orte.orte.find(o=>o.typ==='zeughaus');return{a,akt0,akt:zz.akt,tor,m,z:zz.bes};});
 ok('Neustart: alle Orte wieder beim Verteidiger, Tor zu',r7.a.every(x=>x===1)&&r7.tor===0,r7);ok('Verteidiger holt das Zeughaus zurück',r7.m===0&&r7.z===1,r7);
 ok('Neustart: kein Vorteil aktiv; nach dem Zurückerobern wirkt der Ort für den Verteidiger',r7.akt0.every(x=>x===false)&&r7.akt===true,[r7.akt0,r7.akt]);
 // 8) Vorteile: von Beginn an keiner für den Verteidiger, nach dem Erobern nur für den Eroberer
 const r8=await p.evaluate(()=>{const S=SCHLACHT,U=S.units,O=t=>S.orte.orte.find(o=>o.typ===t),aus={};
  const neu=()=>{S.neu();S.kiSeiten(false,false);S.start();S.rechne(.2,1/20);U.forEach((u,i)=>{if(!u.wehr)S.versetzen(i,u.side?230-i*6:-230+i*6,-210);});};
  const nah=(s,f)=>U.map((u,i)=>i).filter(i=>U[i].side===s&&!!U[i].fern===f&&!U[i].gen&&!U[i].wehr&&!U[i].def.reit&&!U[i].art);
  const moral=i=>{const u=U[i];u.morale=u.def.mor-20;const a=u.morale;S.rechne(5,1/20);return +(u.morale-a).toFixed(2);};
  // Alle Schützen aus dem Spiel: am Torturm darf nur der Turm schießen, und die Kirche liegt je nach Stadt in Schussweite der Mauer (27.12.)
  const still=()=>{U.forEach(u=>{if(u.fern||u.wehr)for(let r=0;r<12&&u.strength>0;r++)for(let s=0;s<u.occ.length;s++){const id=u.occ[s];if(id>=0)S.stirb(id);}});S.rechne(.3,1/20);U.forEach(u=>{u.morale=u.def.mor;});};
  // Kirche: dieselbe Einheit am selben Platz, einmal ohne und einmal nach Eroberung (Moralgewinn in 5 s; der Vorteil allein sind +2)
  const A=nah(0,false),D=nah(1,false),k=O('kirche'),t=O('turm'),nimm=(i,o)=>{S.versetzen(i,o.x,o.z);S.rechne(11,1/20);},fort=i=>S.versetzen(i,U[i].side?230:-230,-210);
  neu();still();S.versetzen(D[0],k.x,k.z);aus.kirV0=moral(D[0]);
  neu();still();S.versetzen(A[0],k.x,k.z);aus.kirA0=moral(A[0]);S.rechne(7,1/20);aus.b1=O('kirche').bes;aus.kirA1=moral(A[0]);fort(A[0]);nimm(D[0],k);aus.b2=O('kirche').bes;aus.kirV1=moral(D[0]);
  // Torturm: Ziel steht zwischen Turm und Markt
  const schuesse=i=>{S.versetzen(i,t.x+(S.punkt.x-t.x)*.5,t.z+(S.punkt.z-t.z)*.5);let n=0,v=U[i].beschuss||0;for(let k=0;k<1200;k++){S.rechne(.05,1/20);const w=U[i].beschuss||0;if(w>v+.01)n++;v=w;}return n;};   // Schüsse auf diese Einheit (Verluste sind bei einem Pfeil alle 4 s zu selten)
  neu();still();aus.turmV0=schuesse(A[0]);aus.p0=S.phase;aus.tb0=O('turm').bes;
  neu();still();nimm(A[0],t);aus.tb1=O('turm').bes;fort(A[0]);aus.turmA1=schuesse(D[0]);aus.p1=S.phase;
  return aus;});
 ok('Kirche: am Anfang kein Vorteil für den Verteidiger, nach dem Zurückerobern rund +2 Moral in 5 s',r8.b2===1&&Math.abs(r8.kirV1-r8.kirV0-2)<.4,r8);ok('Kirche: der Angreifer hat den Vorteil erst nach dem Erobern',r8.b1===0&&Math.abs(r8.kirA1-r8.kirA0-2)<.4,[r8.kirA0,r8.kirA1]);
 ok('Torturm: schießt am Anfang nicht für den Verteidiger (60 s, kein Schuss)',r8.tb0===1&&r8.p0==='schlacht'&&r8.turmV0===0,r8.turmV0);ok('Torturm: vom Angreifer erobert schießt er auf den Verteidiger (rund 15 Schüsse in 60 s)',r8.tb1===0&&r8.turmA1>=10&&r8.turmA1<=17,r8.turmA1);
 console.log('NICHT GEPRÜFT  Zeughaus (Munition), Verstärkung am Torhaus, Zeitende: kein eigener Nachweis');
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));
 await b.close();const f=R.filter(x=>!x).length;console.log(f?`ERGEBNIS: ${f} FAIL von ${R.length}`:`ERGEBNIS: alle ${R.length} PASS`);console.log((R.length-f)+'/'+R.length);process.exit(f?1:0);})();
