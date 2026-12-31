// node -r ./cloud.js waffen_t.js [port] – Napoleonzeit: Zeichen nach Waffe, ehrlicher Schussvorrat der Geschütze. Bild: /tmp/bild_zeichen.png
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';let schlecht=0;const ok=(n,c,i='')=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche:4,x,z},o||{});
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(200000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const L=[['spear',null,'muskete'],['missile',null,'muskete'],['sword','grenad','bajonett'],['spear','garde','lorbeer'],['missile','jaeger','buechse'],['missile','voltig','buechse'],['cav','dragoner','karabiner'],['cav','kuerass','kuerass'],['cav','husar','saebel'],['cav','ulan','lanze'],['cav',null,'saebel'],['art','feldkan','kanone'],['art','haubitze','haubitze']];
 const einh=L.map((q,i)=>E(0,q[0],-72+i*12,-28,q[1]?{variante:q[1]}:{})).concat([E(1,'spear',0,60),E(1,'spear',0,20,{epoche:0}),E(1,'missile',20,20,{epoche:2,kultur:'britisch'})]);
 await p.evaluate(async e=>{await SCHLACHT.gefecht({id:'waffen',n:'Waffen',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});},einh);await p.waitForTimeout(2500);
 const s=await p.evaluate(()=>SCHLACHT.units.map(u=>[u.def.sym,u.def.pakId,u.mun,u.def.art?u.def.art.guns*u.def.fern.vorrat:null]));
 L.forEach((q,i)=>ok('Zeichen '+q[0]+'/'+(q[1]||'Grundtruppe')+' = '+q[2],s[i][0]===q[2],s[i]));
 ok('Antike und Mittelalter unverändert',s[14][0]==='speer'&&s[15][0]==='bogen',[s[14][0],s[15][0]]);
 ok('Geschütze: Anzeige = Geschütze x Vorrat',s[11][2]===s[11][3]&&s[12][2]===s[12][3],[s[11],s[12]]);
 ok('alle Zeichen sind vorhanden',await p.evaluate(()=>SCHLACHT.units.every(u=>document.getElementById('sy-'+u.def.sym))));
 await p.screenshot({path:'/tmp/bild_zeichen.png'});
 await p.evaluate(()=>{const d=document.createElement('div');d.id='bogen';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#3a2a1a;padding:8px;display:flex;flex-wrap:wrap;gap:8px;width:760px';d.innerHTML=['muskete','bajonett','buechse','lorbeer','karabiner','kuerass','saebel','lanze','kanone','haubitze'].map(k=>'<div style="text-align:center;color:#f6e4b4;font:12px sans-serif"><svg width="96" height="96" viewBox="0 0 64 64" style="fill:none;stroke:#f1d79a;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round"><use href="#sy-'+k+'"/></svg><br>'+k+'</div>').join('');document.getElementById('esch')?document.getElementById('esch').appendChild(d):document.body.appendChild(d);});
 await p.locator('#bogen').screenshot({path:'/tmp/bild_zeichenbogen.png'});
 await p.evaluate(()=>{document.getElementById('bogen').remove();SCHLACHT.start();SCHLACHT.pause(true);});
 ok('keine Seitenfehler',!errs.length,errs.slice(0,3));console.log(schlecht?'FEHLER '+schlecht:'ALLES OK');await b.close();process.exit(schlecht?1:0);})();
