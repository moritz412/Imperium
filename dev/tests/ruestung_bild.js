// node -r ./cloud.js ruestung_bild.js <marke> <nah|tote> – Nahsicht der Rüstungen (Epochen 0, 2, 3) und Gefallene, dazu Zeichenaufrufe/Dreiecke/Texturen und Rechenzeit
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const M=process.argv[2]||'n',SZ=process.argv[3]||'nah',PORT=process.env.PORT||8772;
const E=(s,volk,kultur,ep,pak,x,z,rolle)=>`{s:${s},volk:'${volk}',kultur:'${kultur}',rolle:'${rolle||'sword'}',epoche:${ep},pak:'${pak}',x:${x},z:${z}}`;
const HEER={0:['A1_legion','A7_hoplit','A1_hastatus','rom','latein'],2:['M2_ritter','M3_kataphrakt','O1_jp_tachi','byzanz','griechisch'],3:['M2_pike','N1_rodela','N1_landsknecht','spanien','latein']};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:1.5});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text());});await p.route(/fonts\.g/,r=>r.abort());
 let ep=0;
 await p.route(/schlacht_spiel\.html/,r=>{const H=HEER[ep];let h=fs.readFileSync(path.join(__dirname,'../proto/',process.env.SEITE||'schlacht_spiel.html'),'utf8');   // SEITE: Vergleichsstand
  h=h.replace('const GEFECHTE=[',`const GEFECHTE=[{id:'probe',n:'Probe',seiten:['Heer','Gegner'],text:'',einheiten:[${[E(0,H[3],H[4],ep,H[0],-30,0),E(0,H[3],H[4],ep,H[1],0,0),E(0,H[3],H[4],ep,H[2],30,0),E(1,H[3],H[4],ep,H[0],0,70)].join(',')}]},`).replace('const PK=ele?','if(e.pak)pak=e.pak;\n  const PK=ele?');
  r.fulfill({body:h,contentType:'text/html; charset=utf-8'});});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&klima=gemaessigt&saat=5&gel=plain${q||''}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(1500);
  await p.evaluate(()=>SCHLACHT.gefecht('probe'));await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht==='probe');await p.waitForTimeout(3000);await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(4,1/20);});};
 const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,x,z]);await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/bild_ru_${M}_${n}.jpg`,quality:90,timeout:300000});console.log('Bild',n,JSON.stringify(await p.evaluate(()=>SCHLACHT.zeichnen)));};
 const units=()=>p.evaluate(()=>SCHLACHT.units.map(u=>({i:u.i,s:u.side,x:u.cx,z:u.cz,f:u.f,p:u.def&&(u.def.paket||u.def.pakId),ids:u.occ.slice()})));
 const mann=(u,w)=>p.evaluate(([u,w])=>{const fx=Math.sin(u.f+w),fz=Math.cos(u.f+w);let b=null,m=-1e9;for(const id of u.ids){if(id<0)continue;const s=SCHLACHT.soldat(id),v=(s.x-u.x)*fx+(s.z-u.z)*fz;if(v>m){m=v;b=[s.x,s.z];}}return b;},[u,w]);
 if(SZ==='nah')for(ep of(process.argv[4]||"0,2,3").split(",").map(Number)){await lade();const U=await units();console.log('Pakete',U.map(u=>u.p).join(' '));
   for(let k=0;k<3;k++){const u=U[k];for(const[n,w,a]of[['vorn',.6,.35],['seite',1.5,1.6],['hinten',3.14,2.85]]){const c=await mann(u,w);await bild(`e${ep}_${k}_${n}`,u.f+a,.3,5,c[0],c[1]);}}
   await bild(`e${ep}_fern`,U[1].f+.5,.5,32,U[1].x,U[1].z);}
 if(SZ==='tote')for(const gel of['plain','mountain']){ep=0;await lade('&gel='+gel);const U=await units(),u=U[0];
   await p.evaluate(ids=>{ids.forEach((id,k)=>{if(id>=0&&k%2===0)SCHLACHT.stirb(id);});SCHLACHT.rechne(5,1/20);},u.ids);await p.waitForTimeout(5000);
   await bild(`tote_${gel}`,u.f+.5,.65,11,u.x,u.z);await bild(`tote_nah_${gel}`,u.f+.2,.8,5.5,u.x,u.z);await bild(`tote_flach_${gel}`,u.f+1.6,.16,7,u.x,u.z);await bild(`tote_oben_${gel}`,u.f,1.35,14,u.x,u.z);
   console.log('Soldaten',u.ids.length);}
 console.log('Rechenzeit ms/Schritt',await p.evaluate(()=>{SCHLACHT.kiSeiten(true,true);SCHLACHT.rechne(20,1/20);const t=performance.now();SCHLACHT.rechne(10,1/20);return((performance.now()-t)/200).toFixed(3);}));
 console.log('Fehler',JSON.stringify(err.slice(0,4)));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,700));process.exit(1);});
