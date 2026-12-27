// Belagerung nach Moritz' iPad-Test vom 27.12.: node -r ./cloud.js sturm_t.js
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(200000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
const lade=async()=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&orte=1&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(1500);};
await lade();
const bild=async n=>{await p.screenshot({path:'/tmp/bild_sturm_'+n+'.png',timeout:120000});};
const E=await p.evaluate(()=>SCHLACHT.units.filter(u=>u.side===0).map(u=>({i:u.i,n:u.name,fern:!!u.fern,reit:!!u.reit,art:!!u.art,f:SCHLACHT.faehig(u.i).liste})));console.log(JSON.stringify(E));
ok('Nahkampfreiter haben den Keil',E.filter(e=>e.reit&&!e.fern).every(e=>e.f.includes('keil')),E.filter(e=>e.reit).map(e=>[e.n,e.f]));
const fuss=E.filter(e=>!e.fern&&!e.reit&&!e.art),fern=E.find(e=>e.fern&&!e.reit),art=E.find(e=>e.art);
let r=await p.evaluate(i=>{const S=SCHLACHT,u=S.units[i],a=[u.mx,u.mz];S.stellen(i,60,-60);const s=[u.cx,u.cz];return{a,s,m:[u.mx,u.mz],d:Math.hypot(u.mx-u.cx,u.mz-u.cz)};},fuss[0].i);ok('Aufstellung: Truppe steht sofort am neuen Platz',r.d<3,r);
r=await p.evaluate(i=>{const S=SCHLACHT,u=S.units[i];S.stellen(i,0,170);return[u.cx,u.cz,u.mx,u.mz];},fuss[1].i);ok('Aufstellung hinter der Stadt möglich',r[1]>90,r);
r=await p.evaluate(([a,b,c,d])=>{const S=SCHLACHT,L=S.sturm.q,tor=L.find(q=>!q.k),q=L.filter(q=>q.k&&!q.bas)[3],o={};o.tor=S.vorStellen(a,tor);o.leiter=S.vorStellen(b,q);o.fern=c==null?null:S.vorStellen(c,q);o.art=d==null?null:S.vorStellen(d,tor);o.p=[a,b,c,d].filter(x=>x!=null).map(i=>{const u=S.units[i];return[u.name,Math.round(u.cx),Math.round(u.cz),!!u.vorQ];});return o;},[fuss[0].i,fuss[1].i,fern&&fern.i,art&&art.i]);ok('Rammbock, Leitern und Schützen vorher zugeteilt',r.tor&&r.leiter&&r.fern!==false,r);
await p.waitForTimeout(1500);await bild('aufstellung');
r=await p.evaluate(([a,b,c])=>{const S=SCHLACHT;S.kiSeiten(false,true);S.start();const u=S.units[a],v=S.units[b],w=c==null?null:S.units[c],tor=S.sturm.q.find(q=>!q.k),o={v:[],tor:null,leiter:null};let q0=v.wA;
 for(let t=0;t<150;t++){S.rechne(1,1/20);if(t<8)o.v.push([+u.curSpeed.toFixed(2),+v.curSpeed.toFixed(2)]);if(o.tor==null&&tor.offen)o.tor=t+1;if(o.leiter==null&&q0&&q0.leiter)o.leiter=t+1;if(w&&t===20)o.schuetze={wA:!!w.wA,mun:w.mun,schiess:w.schiessT>0,atk:w.fBef};}o.torhp=[Math.round(tor.hp),tor.max];o.st=[u.state,u.strength,v.state,v.strength];return o;},[fuss[0].i,fuss[1].i,fern&&fern.i]);
ok('Rammbock höchstens 0,8 m/s, Leiterträger höchstens 1,15 m/s',Math.max(...r.v.map(x=>x[0]))<=.81&&Math.max(...r.v.map(x=>x[1]))<=1.16,r.v);ok('Schützen holen keine Leitern',!r.schuetze||!r.schuetze.wA,r.schuetze);console.log('ZEITEN Tor/Leiter ab Beginn (s)',JSON.stringify(r));
await p.waitForTimeout(1500);await bild('kampf');
ok('keine Fehler',!err.length,err.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
