// node -r ./cloud.js italib_t.js [port] – Italien/Iberien/Al-Andalus Mittelalter bis Napoleon: Hauswahl, gleiche Grundrisse, niemand in Häusern, Weg vom Tor zum Markt, Vorwerktürme, Aufwand, Wahl in der Kampagne.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const src=require('fs').readFileSync(require('path').join(__dirname,'freng_t.js'),'utf8');const INIT=eval('('+src.slice(src.indexOf('const INIT=')+11,src.indexOf('(async()=>{const b=')).trim().replace(/;$/,'')+')');
(async()=>{const b=await chromium.launch(),errs=[];
 const seite=async q=>{const p=await b.newPage({viewport:{width:1000,height:640}});p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(q+' '+e.message.slice(0,200)));await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(INIT);
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&orte=1&saat=1${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:300});await p.waitForTimeout(2500);return p;};
 const messen=p=>p.evaluate(async()=>{const S=SCHLACHT,g=S._wa.L.find(q=>!q.k&&(q.ring||0)===0),C=window._z,aus={auf:0};for(const[w,el,d]of[[.9,.55,120],[3.14159,.95,190]]){S.kamera(w,el,d,g.x,g.z);const H=S._szene.HSTADT;if(H)H.sofort=true;for(let i=0;i<4;i++)await new Promise(z=>requestAnimationFrame(z));aus.auf=Math.max(aus.auf,S._info().calls);}
   aus.mb=+((C.buf+C.tex+C.rb)/1048576).toFixed(1);aus.tri=S._info().tri;return aus;});
 const M={};
 for(const v of['antik','ohne','it','es','al']){const p=await seite(`&mauer=2,${v==='antik'?0:2},stein,0,sturm&ring=3${v.length===2?'&bau='+v:''}`);
  const o=await p.evaluate(()=>{const S=SCHLACHT,RI=S._ri,H=S._szene.HSTADT,o={bau:H&&H.bau||null,box:JSON.stringify(RI.box.map(h=>[h.x,h.z,h.hb,h.ht].map(q=>+q.toFixed(1)))),haeuser:RI.box.length};
    let drin=0,n=0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st>2)continue;n++;if(RI.haus(s.x,s.z,0)>.6)drin++;}o.drin=drin;o.leute=n;
    const T=[...RI.tor].map(i=>RI.pos(i*RI.seg,5).slice());const lauf=a=>{let x=a[0],z=a[1],k=0;while(k++<2500){if(Math.hypot(RI.cx-x,RI.cz-z)<4)return true;const w=S._wz(x,z,RI.cx,RI.cz,1);x=w[0];z=w[1];if(RI.haus(x,z,.1)>.6)return false;}return false;};o.tore=T.length;o.wege=T.filter(lauf).length;
    o.alb=(RI.albP||[]).length;o.albInnen=(RI.albP||[]).filter(a=>{const c=a.slice(),r=RI.inBast(c[0],c[1],.3);return r;}).length;return o;});
  o.mess=await messen(p);M[v]=o;await p.close();}
 ok('Hauswahl: it, es, al bekommen eigene Häuser',['it','es','al'].every(v=>M[v].bau===v)&&!/^(it|es|al)$/.test(M.ohne.bau),[M.ohne.bau,M.it.bau,M.es.bau,M.al.bau]);
 ok('Grundrisse (Trefferflächen) gleich wie ohne Volk',['it','es','al'].every(v=>M[v].box===M.ohne.box),['ohne','it','es','al'].map(v=>M[v].haeuser));
 ok('Vorwerktürme nur in Al-Andalus, zwei Stück, mit Trefferfläche',M.al.alb===2&&M.al.albInnen===2&&!M.it.alb&&!M.es.alb&&!M.ohne.alb,[M.al.alb,M.al.albInnen,M.es.alb]);
 for(const v of['it','es','al']){const o=M[v],z={[v]:o.mess,antik:M.antik.mess,ohne:M.ohne.mess};ok(v+': niemand steckt in Häusern',o.drin===0&&o.leute>400,[o.drin,o.leute]);ok(v+': Weg von jedem Tor zum Markt frei',o.tore>0&&o.wege===o.tore,[o.wege,o.tore]);
  ok(v+': Zeichenaufrufe höchstens wie die größere der bisherigen Städte',o.mess.auf<=Math.max(M.antik.mess.auf,M.ohne.mess.auf),z);ok(v+': Grafikspeicher höchstens wie antike Stadt oder 5 MB über der Mittelalterstadt',o.mess.mb<=M.antik.mess.mb||o.mess.mb<=M.ohne.mess.mb+5,z);}
 // Neuzeit und Napoleon: eigene Häuser, Grundrisse gleich, Wege frei, höchstens 5 MB mehr als ohne Volk
 for(const ep of[3,4]){const N={};for(const v of['ohne','it','es','al']){const p=await seite(`&mauer=2,${ep},stein,0,sturm&ring=3${v==='ohne'?'':'&bau='+v}`);
   const o=await p.evaluate(()=>{const S=SCHLACHT,RI=S._ri,H=S._szene.HSTADT,o={bau:H&&H.bau||null,box:JSON.stringify(RI.box.map(h=>[h.x,h.z,h.hb,h.ht].map(q=>+q.toFixed(1))))};let drin=0,n=0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st>2)continue;n++;if(RI.haus(s.x,s.z,0)>.6)drin++;}o.drin=drin;o.leute=n;
     const T=[...RI.tor].map(i=>RI.pos(i*RI.seg,5).slice());const lauf=a=>{let x=a[0],z=a[1],k=0;while(k++<2500){if(Math.hypot(RI.cx-x,RI.cz-z)<4)return true;const w=S._wz(x,z,RI.cx,RI.cz,1);x=w[0];z=w[1];if(RI.haus(x,z,.1)>.6)return false;}return false;};o.tore=T.length;o.wege=T.filter(lauf).length;return o;});
   o.mess=await messen(p);N[v]=o;await p.close();}
  for(const v of['it','es','al']){const o=N[v],z={ohne:N.ohne.mess,[v]:o.mess};ok(`Epoche ${ep} ${v}: eigene Häuser, Grundrisse gleich`,o.bau===v&&N.ohne.bau!==v&&o.box===N.ohne.box,[o.bau,N.ohne.bau]);
   ok(`Epoche ${ep} ${v}: niemand in Häusern, Wege vom Tor zum Markt frei`,o.drin===0&&o.leute>300&&o.tore>0&&o.wege===o.tore,[o.drin,o.leute,o.wege,o.tore]);ok(`Epoche ${ep} ${v}: höchstens 5 MB mehr als ohne Volk`,o.mess.mb<=N.ohne.mess.mb+5,z);}}
 {const p=await b.newPage();p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({path:require('path').join(__dirname,'..','imperium.html'),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:400000});await p.waitForFunction(()=>typeof volkBauVon==='function',null,{polling:500});
  const w=await p.evaluate(()=>{const s0=S,f=e=>{S={epoch:e,fac:{}};const o={};for(const n of['venedig','toskana','kirchenstaat','kastilien','aragon','portugal','granada','almohaden','frankreich','rom'])o[n]=volkBauVon(n,0)||null;return o;};const m=f(2),a=f(0),n=f(3);S=s0;return{m,a,n};});
  const m=w.m;ok('Kampagne: Italien, Iberien, Al-Andalus im Mittelalter; Frankreich bleibt',m.venedig==='it'&&m.toskana==='it'&&m.kirchenstaat==='it'&&m.kastilien==='es'&&m.aragon==='es'&&m.portugal==='es'&&m.granada==='al'&&m.almohaden==='al'&&m.frankreich==='fr'&&!m.rom,m);
  ok('Kampagne: nicht in der Antike, auch in der Neuzeit',!w.a.venedig&&!w.a.granada&&w.n.venedig==='it'&&w.n.kastilien==='es'&&w.n.granada==='al'&&w.n.frankreich==='fr',w);await p.close();}
 console.log('NICHT GEPRÜFT  Bilder je Sekunde, echtes iPad');
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));await b.close();console.log(`ITALIB ${R.filter(Boolean).length}/${R.length}`);process.exit(R.every(Boolean)?0:1);})();
