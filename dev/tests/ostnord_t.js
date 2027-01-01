// node -r ./cloud.js ostnord_t.js [port] – Norddeutschland (nb), Polen/Ungarn/Böhmen (po), Rus (ru), Skandinavien (sk), Mittelalter bis Napoleon:
// Hauswahl, gleiche Grundrisse, niemand in Häusern, Weg vom Tor zum Markt, Barbakane, Aufwand, Wahl in der Kampagne. nb hat ab der Neuzeit nur Backstein an den Bastionen.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const src=require('fs').readFileSync(require('path').join(__dirname,'freng_t.js'),'utf8');const INIT=eval('('+src.slice(src.indexOf('const INIT=')+11,src.indexOf('(async()=>{const b=')).trim().replace(/;$/,'')+')');
(async()=>{const b=await chromium.launch(),errs=[];
 const seite=async q=>{const p=await b.newPage({viewport:{width:1000,height:640}});p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(q+' '+e.message.slice(0,200)));await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(INIT);
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&orte=1&saat=1${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:300});await p.waitForTimeout(2500);return p;};
 const messen=p=>p.evaluate(async()=>{const S=SCHLACHT,g=S._wa.L.find(q=>!q.k&&(q.ring||0)===0),C=window._z,aus={auf:0};for(const[w,el,d]of[[.9,.55,120],[3.14159,.95,190]]){S.kamera(w,el,d,g.x,g.z);const H=S._szene.HSTADT;if(H)H.sofort=true;for(let i=0;i<4;i++)await new Promise(z=>requestAnimationFrame(z));aus.auf=Math.max(aus.auf,S._info().calls);}
   aus.mb=+((C.buf+C.tex+C.rb)/1048576).toFixed(1);aus.tri=S._info().tri;return aus;});
 const stadt=p=>p.evaluate(()=>{const S=SCHLACHT,RI=S._ri,H=S._szene.HSTADT,o={bau:H&&H.bau||null,box:JSON.stringify(RI.box.map(h=>[h.x,h.z,h.hb,h.ht].map(q=>+q.toFixed(1)))),haeuser:RI.box.length,barb:(RI.barbP||[]).length};
    let drin=0,n=0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st>2)continue;n++;if(RI.haus(s.x,s.z,0)>.6)drin++;}o.drin=drin;o.leute=n;
    const frei=(a,ziel)=>{let x=a[0],z=a[1],k=0;while(k++<2500){if(Math.hypot(ziel[0]-x,ziel[1]-z)<4)return true;const w=S._wz(x,z,ziel[0],ziel[1],1);x=w[0];z=w[1];if(RI.haus(x,z,.1)>.6)return false;}return false;};
    const T=[...RI.tor].map(i=>RI.pos(i*RI.seg,5).slice());o.tore=T.length;o.wege=T.filter(a=>frei(a,[RI.cx,RI.cz])).length;
    o.aussen=[...RI.tor].map(i=>{const innen=RI.pos(i*RI.seg,-4).slice();return[-30,0,30].map(ds=>frei(RI.pos(i*RI.seg+ds,-45).slice(),innen));});return o;});
 for(const ep of[2,3,4]){const M={};
  for(const v of['antik','ohne','nb','po','ru','sk']){if(ep>2&&v==='antik')continue;const p=await seite(`&mauer=2,${v==='antik'?0:ep},stein,0,sturm&ring=3${v.length===2?'&bau='+v:''}`);const o=await stadt(p);o.mess=await messen(p);M[v]=o;await p.close();}
  const V=ep===2?['nb','po','ru','sk']:['po','ru','sk'],E=`Epoche ${ep}`;
  ok(E+': eigene Häuser',V.every(v=>M[v].bau===v),V.map(v=>M[v].bau));
  ok(E+': Grundrisse (Trefferflächen) gleich wie ohne Volk',V.every(v=>M[v].box===M.ohne.box),[M.ohne.haeuser,...V.map(v=>M[v].haeuser)]);
  if(ep===2)ok('Barbakane nur bei po, mit Trefferfläche',M.po.barb>=18&&!M.ohne.barb&&!M.nb.barb&&!M.ru.barb&&!M.sk.barb,[M.po.barb,M.ohne.barb]);
  for(const v of V){const o=M[v],max=ep===2?Math.max(M.antik.mess.mb,M.ohne.mess.mb+5):M.ohne.mess.mb+5,z={ohne:M.ohne.mess,[v]:o.mess};
   ok(`${E} ${v}: niemand in Häusern, Wege vom Tor zum Markt frei`,o.drin===0&&o.leute>300&&o.tore>0&&o.wege===o.tore,[o.drin,o.leute,o.wege,o.tore]);
   if(ep===2)ok(`${E} ${v}: von außen zum Tor wie ohne Volk (geradeaus und schräg)`,o.aussen.every((a,i)=>a.every((w,j)=>w||!M.ohne.aussen[i][j])),[o.aussen,M.ohne.aussen]);
   ok(`${E} ${v}: höchstens 5 MB mehr (Aufrufe, MB, Dreiecke)`,o.mess.mb<=max,z);}}
 {const p=await b.newPage();p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({path:require('path').join(__dirname,'..','imperium.html'),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:400000});await p.waitForFunction(()=>typeof volkBauVon==='function',null,{polling:500});
  const w=await p.evaluate(()=>{const s0=S,f=e=>{S={epoch:e,fac:{}};const o={};for(const n of['polen','ungarn','kiewer_rus','moskau_gf','russland','daenemark','schweden','wikinger','preussen','brandenburg','frankreich','kastilien','rom'])o[n]=volkBauVon(n,0)||null;return o;};const m=f(2),a=f(0),n=f(4);S=s0;return{m,a,n,lat:PROV_DEF[0].lat};});
  const m=w.m;ok('Kampagne: po, ru, sk nach dem Volk; Frankreich und Spanien wie bisher',m.polen==='po'&&m.ungarn==='po'&&m.kiewer_rus==='ru'&&m.moskau_gf==='ru'&&m.russland==='ru'&&m.daenemark==='sk'&&m.schweden==='sk'&&m.wikinger==='sk'&&m.frankreich==='fr'&&m.kastilien==='es'&&!m.rom,m);
  ok('Kampagne: nicht in der Antike, auch zur Zeit Napoleons',Object.values(w.a).every(x=>!x)&&w.n.polen==='po'&&w.n.russland==='ru',w.n);
  const d=await p.evaluate(()=>{const s0=S;S={epoch:2,fac:{}};const o={};PROV_DEF.forEach((q,i)=>{const v=volkBauVon('preussen',i)||'fachwerk';if(q.lon>6&&q.lon<18&&q.lat>46&&q.lat<56)o[q.id]=[v,+q.lat.toFixed(1)];});S=s0;return o;});
  ok('Deutsche Länder: im Norden Backstein, sonst beim Fachwerk',Object.values(d).length>0&&Object.values(d).every(([v,la])=>la>=52?v==='nb':v==='fachwerk'),d);await p.close();}
 console.log('NICHT GEPRÜFT  Bilder je Sekunde, echtes iPad');
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));await b.close();console.log(`OSTNORD ${R.filter(Boolean).length}/${R.length}`);process.exit(R.every(Boolean)?0:1);})();
