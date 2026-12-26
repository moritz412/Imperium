// node -r ./cloud.js kreis_t.js [port] – Schlacht: Kreis um Truppen markiert sie, Schieben bleibt Schieben, rechts nur passende Knöpfe; BILD=<ordner>
const {chromium}=require('playwright');const PORT=process.argv[2]||'8772',B=process.env.BILD;const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/node_modules/three/build/three.min.js',contentType:'text/javascript'}));
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${B?'mittel':'niedrig'}`,{timeout:300000});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:300000});
 const kn=()=>p.evaluate(()=>[...document.querySelectorAll('#spalte .plak')].filter(x=>getComputedStyle(x).display!=='none'&&!x.hidden).map(x=>x.id));
 await p.evaluate(()=>{SCHLACHT.start();document.getElementById('bPause').click();});await p.waitForTimeout(1500);
 let k=await kn();ok('Ohne Auswahl nur wenige Knöpfe, kein Grafik/Ton',!k.includes('bGrafik')&&!k.includes('bTon')&&!k.includes('bHalt')&&k.length<=6,k);
 const pos=await p.evaluate(()=>SCHLACHT.units.map((u,i)=>({i,s:u.side,q:SCHLACHT.bildPos(u.cx,u.cz)})).filter(x=>x.s===0));
 const vis=pos.filter(x=>x.q[0]>60&&x.q[0]<960&&x.q[1]>170&&x.q[1]<650);const cx=vis.reduce((s,x)=>s+x.q[0],0)/vis.length,cy=vis.reduce((s,x)=>s+x.q[1],0)/vis.length;
 const rx=Math.max(...vis.map(x=>Math.abs(x.q[0]-cx)))*1.45+45,ry=Math.max(...vis.map(x=>Math.abs(x.q[1]-cy)))*1.45+60;
 const kreis=async(bild,schnell)=>{const pt=t=>[Math.max(5,Math.min(1010,cx+Math.cos(t)*rx)),Math.max(165,Math.min(655,cy+Math.sin(t)*ry))];let q=pt(-2.6);await p.mouse.move(...q);await p.mouse.down();if(!schnell)await p.waitForTimeout(650);for(let t=0;t<=40;t++){q=pt(-2.6+t/40*Math.PI*2);await p.mouse.move(...q);}if(bild&&B){await p.waitForTimeout(3000);await p.screenshot({path:B+'/kreis.png',timeout:120000});}await p.mouse.up();};
 await kreis(true);await p.waitForTimeout(800);
 let r=await p.evaluate(()=>({n:document.querySelectorAll('#karten .karte.sel').length,h:document.getElementById('hinweis').textContent}));ok('Kreis markiert alle umringten Einheiten',r.n===vis.length&&r.n>1,{...r,vis:vis.length});
 k=await kn();ok('Mit Auswahl erscheinen die Befehle',k.includes('bHalt')&&k.includes('bForm')&&k.includes('bLauf'),k);if(B)await p.screenshot({path:B+'/kreis2.png',timeout:120000});
 const a=await p.evaluate(()=>SCHLACHT.bildPos(0,0));await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});await p.waitForTimeout(2500);/* ohne Bild: sonst zählt die Zeit bis zum ersten Zug als Halten */ await p.mouse.move(500,300);await p.mouse.down();for(let t=0;t<12;t++)await p.mouse.move(500+t*14,300+t*3);await p.mouse.up();await p.waitForTimeout(800);
 const a2=await p.evaluate(()=>({q:SCHLACHT.bildPos(0,0),n:document.querySelectorAll('#karten .karte.sel').length}));ok('Gerades Ziehen schiebt das Feld, Auswahl bleibt',Math.hypot(a2.q[0]-a[0],a2.q[1]-a[1])>40&&a2.n===r.n,[a,a2]);
 await p.evaluate(()=>SCHLACHT.waehle(-1));await p.waitForTimeout(500);await kreis(false,true);await p.waitForTimeout(800);const n3=await p.evaluate(()=>document.querySelectorAll('#karten .karte.sel').length);ok('Kreisen ohne Halten wählt nichts',n3===0,n3);
 ok('keine Fehler',!errs.length,errs.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,400));process.exit(1);});
