// node -r ./cloud.js figur4_bild.js <marke> <szene> – Bilder zur Figurenarbeit: ruhe | tote | sturm | arten
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const M=process.argv[2]||'n',SZ=process.argv[3]||'ruhe',PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
 /* Probeheer: Phalanx, Elefanten, Reiter gegen Rom */
 await p.route(/schlacht_spiel\.html/,r=>{let h=fs.readFileSync(path.join(__dirname,'../proto/schlacht_spiel.html'),'utf8');if(SZ==='arten')h=h.replace('const GEFECHTE=[',`const GEFECHTE=[{id:'probe',n:'Probe',seiten:['Heer','Rom'],text:'',einheiten:[{s:0,volk:'makedonen',kultur:'griechisch',rolle:'spear',variante:'phalanx',epoche:0,x:-12,z:0},{s:0,volk:'karthago',kultur:'punisch',rolle:'cav',variante:'elef',epoche:0,x:26,z:-34},{s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:56,z:-34},{s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-12,z:44},{s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:36,z:52}]},`);r.fulfill({body:h,contentType:'text/html; charset=utf-8'});});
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
 if(SZ==='sturm'){const L2='&gel=plain&mauer=2,2,stein,0,sturm&orte=1';
  await lade(L2);const w=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.start();S.rechne(4,1/20);const u=S.units.find(v=>v.wehr&&v.strength>0);return u?{x:u.cx,z:u.cz,f:u.f,n:u.name,ids:u.occ.slice()}:null;});
  console.log('Wehrgang',w&&w.n,w&&w.ids.length);
  if(w){await bild('mauer_vor',w.f+Math.PI+.5,.95,30,w.x,w.z);await p.evaluate(ids=>{ids.forEach((id,k)=>{if(id>=0&&k%2===0&&SCHLACHT.soldat(id).st<3)SCHLACHT.stirb(id);});SCHLACHT.rechne(4,1/20);},w.ids);await p.waitForTimeout(4000);await bild('mauer_tote',w.f+Math.PI+.5,.95,30,w.x,w.z);await bild('mauer_tote_oben',w.f+Math.PI+.05,1.35,24,w.x,w.z);await bild('mauer_tote_aussen',w.f+.35,.8,30,w.x,w.z);}
  await lade(L2);
  const n=await p.evaluate(()=>{const S=SCHLACHT,F=S.units.filter(u=>u.side===0&&!u.fern&&!u.reit&&!u.art),L=S.sturm.q.filter(q=>q.k&&!q.bas);F.slice(0,3).forEach((u,k)=>S.vorStellen(u.i,L[2+k]));S.kiSeiten(false,true);S.start();let max=0,z=null,t=0;for(;t<600;t++){S.rechne(.5,1/20);z=S.leiterZahl();max=Math.max(max,z[0]);if(z[0]>=4&&z[1])break;}return{n:z[0],b:z[1],max,sek:t/2};});console.log('auf Leitern',JSON.stringify(n));
  if(n.b){const[x,z]=n.b;await bild('leiter_vor',Math.PI+.6,.22,15,x,z);
   const k=await p.evaluate(([x,z])=>{const S=SCHLACHT;let k=0;for(const u of S.units)if(u.side===0&&!u.art)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st<3&&Math.hypot(s.x-x,s.z-z)<6){S.stirb(id);k++;}}S.rechne(3,1/20);return k;},n.b);console.log('gefallen an der Leiter',k);await p.waitForTimeout(4000);await bild('leiter_tote',Math.PI+.6,.3,15,x,z);await bild('leiter_tote_seite',Math.PI+1.35,.14,12,x,z);await bild('leiter_tote_oben',Math.PI+.1,1.0,14,x,z);}}
 if(SZ==='arten'){await lade('');await p.evaluate(()=>SCHLACHT.gefecht&&SCHLACHT.gefecht('probe'));await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht==='probe');await p.waitForTimeout(5000);
  await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(6,1/20);});let U=await einheit();console.log(JSON.stringify(U.map(u=>[u.n,u.p,u.ele,u.reit])));
  const ph=U[0],el=U.find(u=>u.ele),re=U.find(u=>u.s===0&&u.reit&&!u.ele);
  await bild('phalanx_ruhe',ph.f+1.2,.2,14,ph.x,ph.z);
  const eck=await p.evaluate(i=>{const u=SCHLACHT.units[i],fx=Math.sin(u.f),fz=Math.cos(u.f);let b=null,m=-1e9;for(const id of u.occ){if(id<0)continue;const s=SCHLACHT.soldat(id),w=(s.x-u.cx)*(fx-fz*.8)+(s.z-u.cz)*(fz+fx*.8);if(w>m){m=w;b=[s.x,s.z];}}return b;},ph.i);
  await bild('panzer_vorn',ph.f+.45,.14,3.6,eck[0],eck[1]);await bild('panzer_seite',ph.f+1.35,.14,3.6,eck[0],eck[1]);await bild('panzer_hinten',ph.f+2.7,.25,4.5,eck[0],eck[1]);if(el)await bild('elefant',el.f+.7,.18,11,el.x,el.z);if(re)await bild('reiter_ruhe',re.f+.8,.18,12,re.x,re.z);
  await p.evaluate(([a,c])=>{const S=SCHLACHT,z=S.units.find(u=>u.side===1);S.angriff?0:0;},[0,0]);
  await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);});
  const nah=i=>p.evaluate(i=>{const u=SCHLACHT.units[i];let d=1e9;for(const v of SCHLACHT.units)if(v.side!==u.side&&v.strength>0)d=Math.min(d,Math.hypot(u.cx-v.cx,u.cz-v.cz));return{x:u.cx,z:u.cz,f:u.f,d,k:u.engaged};},i);
  let c=false,k=false;for(let t=0;t<70&&!(c&&k);t++){await rechne(1);const h=await nah(ph.i);if(re&&!c){const r=await nah(re.i);if(r.d<45){c=true;await bild('reiter_sturm',r.f+1.5,.08,11,r.x,r.z);}}
   if(!k&&(h.k||h.d<11)){k=true;await rechne(2);const g=await nah(ph.i);await bild('phalanx_kampf',g.f+1.5,.2,13,g.x,g.z);await bild('kampf_nah',g.f+2.3,.12,8,g.x+Math.sin(g.f)*4,g.z+Math.cos(g.f)*4);await bild('kampf_spiel',g.f+1.4,.75,55,g.x,g.z);}}
  console.log('Reiterbild',c,'Kampfbild',k);}
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
