// node -r ./cloud.js figur4_bild.js <marke> <szene> – Bilder zur Figurenarbeit: ruhe | tote | sturm | arten
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const M=process.argv[2]||'n',SZ=process.argv[3]||'ruhe',PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 /* Probeheer: Phalanx, Elefanten, Reiter gegen Rom */
 await p.route(/schlacht_spiel\.html/,r=>{let h=fs.readFileSync(path.join(__dirname,'../proto/schlacht_spiel.html'),'utf8');if(SZ==='arten')h=h.replace('const GEFECHTE=[',`const GEFECHTE=[{id:'probe',n:'Probe',seiten:['Heer','Rom'],text:'',einheiten:[{s:0,volk:'makedonen',kultur:'hellenistisch',rolle:'spear',epoche:0,x:-24,z:-30},{s:0,volk:'karthago',kultur:'punisch',rolle:'cav',variante:'elefant',epoche:0,x:14,z:-32},{s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:40,z:-30},{s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-10,z:60},{s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:20,z:60}]},`);r.fulfill({body:h,contentType:'text/html; charset=utf-8'});});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&klima=gemaessigt&saat=5${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2500);};
 const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,x,z]);await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_f4_${M}_${n}.png`,timeout:300000});console.log('Bild',n);};
 const einheit=f=>p.evaluate(f=>{const L=SCHLACHT.units.map(u=>({i:u.i,s:u.side,x:u.cx,z:u.cz,f:u.f,n:u.name,p:u.def&&u.def.paket,fern:!!u.fern,reit:!!u.reit,ele:!!u.ele,ids:u.occ.slice()}));return L;},f);
 const rechne=s=>p.evaluate(s=>SCHLACHT.rechne(s,1/20),s);
 if(SZ==='ruhe'){await lade('');await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();});
  for(let t=0;t<8;t++){await rechne(2);await p.waitForTimeout(300);}
  const U=await einheit(),u=U.find(e=>e.s===0&&!e.fern&&!e.reit)||U[0],fx=Math.sin(u.f),fz=Math.cos(u.f),sp=U.find(e=>e.s===0&&e.i!==u.i&&!e.fern&&!e.reit&&!e.ele);
  await bild('ruhe_nah',u.f+.35,.14,9,u.x+fx*1.5,u.z+fz*1.5);await bild('ruhe_reihe',u.f+.7,.3,17,u.x,u.z);if(sp)await bild('ruhe_b',sp.f-.4,.16,10,sp.x,sp.z);await bild('ruhe_spiel',u.f+.4,.7,55,u.x,u.z);
  await bild('gesicht',u.f+.15,.04,4.2,u.x+fx*3,u.z+fz*3);if(sp)await bild('gesicht2',sp.f-.25,.05,4.4,sp.x+Math.sin(sp.f)*3,sp.z+Math.cos(sp.f)*3);}
 if(SZ==='tote'){for(const gel of['plain','mountain']){await lade('&gel='+gel);
   const u=await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(3,1/20);const u=SCHLACHT.units.find(v=>v.side===0&&!v.fern&&!v.reit);return{x:u.cx,z:u.cz,f:u.f,ids:u.occ.slice()};});
   await p.evaluate(ids=>{ids.forEach((id,k)=>{if(id>=0&&k%2===0)SCHLACHT.stirb(id);});SCHLACHT.rechne(4,1/20);},u.ids);await p.waitForTimeout(4000);
   await bild('tote_'+gel,u.f+.5,.6,10,u.x,u.z);await bild('tote_flach_'+gel,u.f+1.6,.1,8,u.x,u.z);}}
 if(SZ==='sturm'){await lade('&gel=plain&mauer=2,2,stein,0,sturm&orte=1');
  const n=await p.evaluate(()=>{const S=SCHLACHT,F=S.units.filter(u=>u.side===0&&!u.fern&&!u.reit&&!u.art),L=S.sturm.q.filter(q=>q.k&&!q.bas);F.slice(0,3).forEach((u,k)=>S.vorStellen(u.i,L[2+k]));S.kiSeiten(false,true);S.start();let n=0;for(let t=0;t<400&&n<14;t++){S.rechne(.5,1/20);const z=S.leiterZahl();n=z.n!=null?z.n:z;}return{n,z:S.leiterZahl()};});console.log('auf Leitern',JSON.stringify(n));
  const ort=await p.evaluate(()=>{const S=SCHLACHT,w=S.units.find(u=>u.side===1&&u.wehr);const o={w:w?{x:w.cx,z:w.cz,f:w.f,ids:w.occ.slice()}:null,a:null};const q=S.sturm.q.find(q=>q.leiter);if(q)o.a={x:q.x,z:q.z,f:q.f};return o;});console.log(JSON.stringify(ort.a),ort.w&&ort.w.ids.length);
  if(ort.a){const a=ort.a;await bild('leiter_vor',(a.f||0)+.5,.25,16,a.x,a.z);
   await p.evaluate(a=>{const S=SCHLACHT;for(const u of S.units)if(u.side===0&&!u.art)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st<3&&Math.hypot(s.x-a.x,s.z-a.z)<7)S.stirb(id);}S.rechne(3,1/20);},a);await p.waitForTimeout(4000);await bild('leiter_tote',(a.f||0)+.5,.25,16,a.x,a.z);await bild('leiter_tote_seite',(a.f||0)+1.45,.1,14,a.x,a.z);}
  if(ort.w){const w=ort.w;await p.evaluate(ids=>{ids.forEach((id,k)=>{if(id>=0&&k%2===0&&SCHLACHT.soldat(id).st<3)SCHLACHT.stirb(id);});SCHLACHT.rechne(3,1/20);},w.ids);await p.waitForTimeout(4000);await bild('mauer_tote',w.f+.4,.75,18,w.x,w.z);await bild('mauer_tote_seite',w.f+1.4,.12,18,w.x,w.z);}}
 if(SZ==='arten'){await lade('');await p.evaluate(()=>SCHLACHT.gefecht&&SCHLACHT.gefecht('probe'));await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht==='probe');await p.waitForTimeout(5000);
  await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(6,1/20);});let U=await einheit();console.log(JSON.stringify(U.map(u=>[u.n,u.p,u.ele,u.reit])));
  const ph=U[0],el=U.find(u=>u.ele),re=U.find(u=>u.s===0&&u.reit&&!u.ele);
  await bild('phalanx_ruhe',ph.f+1.2,.2,14,ph.x,ph.z);if(el)await bild('elefant',el.f+.7,.18,11,el.x,el.z);if(re)await bild('reiter_ruhe',re.f+.8,.18,12,re.x,re.z);
  await p.evaluate(([a,c])=>{const S=SCHLACHT,z=S.units.find(u=>u.side===1);S.angriff?0:0;},[0,0]);
  await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);});
  const nah=i=>p.evaluate(i=>{const u=SCHLACHT.units[i];let d=1e9;for(const v of SCHLACHT.units)if(v.side!==u.side&&v.strength>0)d=Math.min(d,Math.hypot(u.cx-v.cx,u.cz-v.cz));return{x:u.cx,z:u.cz,f:u.f,d,k:u.engaged};},i);
  let a=false,c=false;for(let t=0;t<90&&!(a&&c);t++){await rechne(1);const h=await nah(ph.i);if(!a&&h.d<34){a=true;await bild('phalanx_vor',h.f+1.45,.14,13,h.x,h.z);}if(re&&!c){const r=await nah(re.i);if(r.d<45){c=true;await bild('reiter_sturm',r.f+1.5,.08,11,r.x,r.z);}}}
  for(let t=0;t<60;t++){await rechne(1);if((await nah(ph.i)).k)break;}await rechne(4);const h=await nah(ph.i);await bild('phalanx_kampf',h.f+1.5,.2,13,h.x,h.z);await bild('kampf_nah',h.f+2.3,.12,8,h.x+Math.sin(h.f)*4,h.z+Math.cos(h.f)*4);await bild('kampf_spiel',h.f+1.4,.75,55,h.x,h.z);}
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
