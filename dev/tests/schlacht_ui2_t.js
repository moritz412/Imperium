// node -r ./cloud.js schlacht_ui2_t.js [port] – Schlacht-Oberfläche: Feindreihe klappt ein, Tippen trifft das Feld, Wappen frei von Karten und Knöpfen, eine Hinweiszeile, Gesten-Hilfe
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const errs=[];const p=await(await b.newContext({viewport:{width:1194,height:834}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&verst=1`,{timeout:200000});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:240000});await p.waitForTimeout(1500);
 const klick=async(s,x,y)=>{const r=await p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left,r.top,r.width,r.height];},s);await p.mouse.click(r[0]+(x||r[2]/2),r[1]+(y||r[3]/2));};
 // Tipp in einem Zug an das oberste Element unter dem Punkt: bei Software-Grafik liegt sonst ein ganzes Bild (> 600 ms) zwischen Drücken und Loslassen, das zählt im Spiel nicht mehr als Tipp
 const tipp=(x,y)=>p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);for(const t of['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,pointerType:'touch'}));return e.id;},[x,y]);
 const bilder=n=>p.evaluate(n=>new Promise(f=>{const g=()=>n--?requestAnimationFrame(g):f();g();}),n);
 const hilfe=()=>p.evaluate(()=>{const e=document.getElementById('hgesten');return e.classList.contains('an')?[...e.children].slice(0,3).filter(x=>!x.classList.contains('weg')).length:0;});
 if(await p.evaluate(()=>document.getElementById('ordn').classList.contains('an'))){ok('Solange die Ordnungen offen sind, keine Gesten',await hilfe()===0);await klick('#ordn .x');await p.waitForTimeout(500);}
 for(let k=0;k<20&&await hilfe()!==3;k++)await p.waitForTimeout(500);ok('Aufstellung: drei Gesten',await hilfe()===3);
 ok('Umschalter zeigen nur den geltenden Zustand',await p.evaluate(()=>[...document.querySelectorAll('.plak b.zwei')].every(b=>[...b.children].filter(e=>getComputedStyle(e).display!=='none').length===1)));
 const reihe=await p.evaluate(()=>new Set([...document.querySelectorAll('#feinde .fk')].map(e=>Math.round(e.getBoundingClientRect().top))).size);ok('Verstärkung in derselben Kartenreihe',reihe===1,reihe);
 await klick('.karte',50,125);await p.waitForTimeout(500);ok('Karte getippt: erste Geste erledigt',await hilfe()===2);
 await tipp(1010,570);await p.waitForTimeout(500);ok('Feld getippt: zweite Geste erledigt',await hilfe()===1&&await p.evaluate(()=>localStorage.getItem('schlachtGesten'))==='3');
 await klick('#hgesten button');await p.waitForTimeout(500);ok('× blendet die Hilfe aus',await hilfe()===0&&await p.evaluate(()=>localStorage.getItem('schlachtGesten'))==='7');
 const alt=await p.evaluate(()=>[...document.querySelectorAll('#feinde .fk')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.bottom-6];}));
 await klick('#bBegin');await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.pause(true);});await p.waitForTimeout(800);
 const zu=await p.evaluate(()=>{const e=document.getElementById('feinde'),r=e.getBoundingClientRect(),v=getComputedStyle(e,'::before');return{zu:e.classList.contains('zu'),h:r.height,ziel:parseFloat(v.height),namen:[...e.querySelectorAll('.n')].some(n=>n.offsetWidth>0)};});ok('Nach dem Beginn flache Zeile ohne Namen, Tippziel ≥ 44',zu.zu&&zu.h<=30&&zu.ziel>=44&&!zu.namen,zu);
 ok('Frühere Kartenfläche gehört dem Feld',await p.evaluate(A=>A.every(q=>document.elementFromPoint(...q).id==='eingabe'),alt));
 // Tipp dorthin, wo vorher die Feindkarten lagen, und durch die Hinweiszeile: Marschziel liegt genau unter dem Finger
 for(const [n,x,y] of [['frühere Karte',alt[1][0],alt[1][1]],['Hinweiszeile',597,118],['ausgeblendete Hilfe',50,420]]){
  const s=await p.evaluate(()=>{const u=SCHLACHT.units.find(u=>u.side===0&&!u.ank&&!u.reit);SCHLACHT.waehle(u.i);SCHLACHT.kamera(Math.PI,1.1,110,-150,-120);return u.i;});await p.waitForTimeout(700);await tipp(x,y);await p.waitForTimeout(300);
  /* Marsch seit v475 erst beim zweiten Tipp an derselben Stelle */await p.evaluate(([x,y])=>SCHLACHT._tippen(x,y),[x,y]);
  const d=await p.evaluate(i=>{const u=SCHLACHT.units[i];return{hat:u.hasDest,q:SCHLACHT.bildPos(u.destX,u.destZ),z:[u.destX,u.destZ]};},s);ok('Tipp trifft das Feld: '+n,d.hat&&Math.hypot(d.q[0]-x,d.q[1]-y)<14,{tipp:[x,y],...d});}
 const r=await p.evaluate(()=>{const r=document.getElementById('feinde').getBoundingClientRect();return[r.left+20,r.top+r.height/2];});await p.mouse.click(...r);await p.waitForTimeout(600);
 ok('Antippen klappt auf, Namen da',await p.evaluate(()=>document.getElementById('feinde').classList.contains('auf')&&[...document.querySelectorAll('#feinde .n')].every(n=>n.offsetWidth>0)));
 await klick('#feinde .fkz');await p.waitForTimeout(500);ok('Pfeil klappt ein',await p.evaluate(()=>document.getElementById('feinde').classList.contains('zu')));
 await p.mouse.click(...r);await p.waitForTimeout(400);await p.mouse.click(300,420);await p.waitForTimeout(500);ok('Tipp aufs Feld klappt ein',await p.evaluate(()=>document.getElementById('feinde').classList.contains('zu')));
 // Wappen: keins unter Flächen, keine zwei übereinander
 const pruef=()=>p.evaluate(()=>{const B=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom];},an=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;},x=(a,b)=>a[0]<b[2]-2&&a[2]>b[0]+2&&a[1]<b[3]-2&&a[3]>b[1]+2;
  const M=[...document.querySelectorAll('.bnr')].filter(an).map(e=>B(e.querySelector('.bs'))),F=[...document.querySelectorAll('.karte .bild,.plak,#feinde.zu,#kraft')].filter(an).map(B);let u=0,k=0;M.forEach((m,i)=>{if(F.some(f=>x(m,f)))u++;for(let j=0;j<i;j++)if(x(m,M[j]))k++;});return{wappen:M.length,unter:u,kreuz:k};});
 for(const [g,w,h] of [['iPad',1194,834],['iPhone',844,390]]){await p.setViewportSize({width:w,height:h});for(const [e,d,z] of [[.6,170,-20],[.3,120,-60]]){await p.evaluate(([e,d,z])=>SCHLACHT.kamera(Math.PI,e,d,0,z),[e,d,z]);await p.waitForTimeout(600);await bilder(4);const q=await pruef();ok(`Wappen frei ${g} ${e}/${d}`,q.unter===0&&q.kreuz===0,q);}}
 // Gedränge: vier eigene auf einem Fleck -> versetzt oder zusammengefasst
 await p.setViewportSize({width:1194,height:834});await p.evaluate(()=>{SCHLACHT.units.filter(u=>!u.ank).slice(0,6).forEach((u,i)=>SCHLACHT.versetzen(u.i,i*1.5,0));SCHLACHT.kamera(Math.PI,.9,220,0,0);});await p.waitForTimeout(600);await bilder(5);
 const q=await pruef(),n=await p.evaluate(()=>[...document.querySelectorAll('.bnr em')].filter(e=>e.offsetWidth>0).map(e=>e.textContent));ok('Gedränge entzerrt',q.unter===0&&q.kreuz===0,{...q,zusammengefasst:n});
 await klick('#bLauf');const h1=await p.evaluate(()=>[document.querySelectorAll('#hinweis.an').length,document.getElementById('hinweis').textContent]);ok('Antwort auf Tipp erscheint sofort in der einen Hinweiszeile',h1[0]===1&&/schritt/i.test(h1[1]),h1);
 ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
