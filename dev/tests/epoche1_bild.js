// node -r ./cloud.js epoche1_bild.js <marke> <schau|stadt|lager> [auswahl,…] – Belegbilder Epoche 1 (dev/docs/befund_epoche1_schlacht.md): /tmp/bild_e1_<marke>_…
// schau: Truppen eines Volks in einer Reihe (Spielhöhe 55 m, schräg 28 m, nah 9 m) · stadt: Mauer und Stadt · lager: Feldlager
const{chromium}=require('playwright');const[,,M='v',SZ='schau',WAHL='']=process.argv,PORT=process.env.PORT||8772,nur=WAHL.split(',').filter(Boolean);
const T=(kultur,rolle,variante,ue,volk)=>({kultur,rolle,variante,ue,volk});
const SCHAU={ // je Volk zwei Reihen: erste Reihe links nach rechts
  rom0:['mittelmeer',0,[T('latein','sword',null,0,'rom'),T('latein','spear',null,0,'rom'),T('latein','missile',null,0,'rom'),T('latein','cav',null,0,'rom'),T('latein','sword','legion',0,'rom')]],
  rom1:['mittelmeer',1,[T('latein','sword',null,1,'rom'),T('latein','spear',null,1,'rom'),T('latein','missile',null,1,'rom'),T('latein','cav',null,1,'rom'),T('latein','sword','legion',1,'rom')]],
  romsonder:['mittelmeer',1,[T('latein','sword','foeder',1,'rom'),T('latein','sword','evocati',1,'rom'),T('latein','spear','heerbann',1,'rom'),T('latein','cav','scara',1,'rom'),T('latein','sword',null,0,'rom')]],
  ostrom:['mittelmeer',1,[T('griechisch','sword',null,1,'ostrom'),T('griechisch','spear',null,1,'ostrom'),T('griechisch','missile',null,1,'ostrom'),T('griechisch','cav',null,1,'ostrom'),T('griechisch','cav','kata',1,'ostrom')]],
  goten:['gemaessigt',1,[T('germanisch','sword',null,1,'westgoten'),T('germanisch','spear',null,1,'westgoten'),T('germanisch','missile',null,1,'westgoten'),T('germanisch','cav',null,1,'westgoten'),T('germanisch','sword','foeder',1,'westgoten')]],
  franken:['gemaessigt',1,[T('germanisch','sword',null,1,'franken'),T('germanisch','sword','sachs',1,'franken'),T('germanisch','spear','speerwall',1,'franken'),T('germanisch','spear','heerbann',1,'franken'),T('germanisch','cav','scara',1,'franken')]],
  hunnen:['gemaessigt',1,[T('steppe','cav','hunne',1,'hunnen'),T('steppe','cav',null,1,'hunnen'),T('steppe','missile',null,1,'hunnen'),T('steppe','spear',null,1,'hunnen'),T('steppe','cav','harch',1,'hunnen')]],
  sassaniden:['wueste',1,[T('persisch','sword',null,1,'sassaniden'),T('persisch','spear',null,1,'sassaniden'),T('persisch','missile',null,1,'sassaniden'),T('persisch','cav',null,1,'sassaniden'),T('persisch','cav','kata',1,'sassaniden')]],
  china:['gemaessigt',1,[T('chinesisch','sword',null,1,'jin_s'),T('chinesisch','spear',null,1,'jin_s'),T('chinesisch','missile',null,1,'jin_s'),T('chinesisch','cav','tigerr',1,'jin_s'),T('chinesisch','cav',null,1,'jin_s')]],
  axt:['gemaessigt',1,[T('germanisch','sword',null,1,'franken'),T('germanisch','sword',null,1,'alemannen'),T('germanisch','cav',null,1,'westgoten'),T('latein','sword','evocati',1,'rom'),T('latein','sword',null,1,'rom')]],
  kelten:['gemaessigt',1,[T('keltisch','sword',null,1,'briten'),T('keltisch','spear',null,1,'briten'),T('keltisch','missile',null,1,'briten'),T('keltisch','cav',null,1,'briten'),T('keltisch','sword','soldurii',1,'briten')]]};
const STADT={rom0:'mauer=2,0,stein,0,sturm&ring=3&klima=mittelmeer&kultur=latein',rom1:'mauer=2,1,stein,0,sturm&ring=3&klima=mittelmeer&kultur=latein',ost1:'mauer=2,1,stein,0,sturm&ring=4&gross=1&klima=mittelmeer&kultur=griechisch&fest=graben,,,hoch',
  pers1:'mauer=2,1,orient,0,sturm&ring=3&klima=wueste&kultur=persisch',pers0:'mauer=2,0,orient,0,sturm&ring=3&klima=wueste&kultur=persisch',germ1:'mauer=1,1,holz,0,sturm&ring=2&klima=gemaessigt&kultur=germanisch',kelt0:'mauer=1,0,holz,0,sturm&ring=2&klima=gemaessigt&kultur=keltisch',mittel2:'mauer=2,2,stein,0,sturm&ring=3&klima=gemaessigt'};
const LAGER={castrum0:['castrum',0],castrum1:['castrum',1],wagenburg:['wagenburg',1],jurten:['jurten',1]};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(500000);let err=0;p.on('pageerror',e=>{err++;console.log('FEHLER',e.message.slice(0,300));});p.on('console',m=>{if(/WebGLProgram|shader error/i.test(m.text())){err++;console.log('SHADER',m.text().slice(0,600));}});await p.route(/fonts\.g/,r=>r.abort());
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.STUFE||'mittel'}&gel=plain&saat=5${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});};
 const bild=async(n,...k)=>{await p.evaluate(k=>SCHLACHT.kamera(...k),k);await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/bild_e1_${M}_${n}.png`,timeout:200000});console.log('Bild',n);};
 const L=Object.entries({schau:SCHAU,stadt:STADT,lager:LAGER}[SZ]).filter(e=>!nur.length||nur.includes(e[0]));
 for(const[n,v]of L)try{
  if(SZ==='schau'){await lade(`&klima=${v[0]}`);
   const e=[];v[2].forEach((t,i)=>e.push({s:0,volk:t.volk,stamm:t.volk,kultur:t.kultur,rolle:t.rolle,variante:t.variante||undefined,epoche:v[1],ausruestungEpoche:t.ue,mann:t.rolle==='cav'?60:120,x:(i-2)*17,z:30}));
   e.push({s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:v[1],x:0,z:-70});
   await p.evaluate(async e=>{await SCHLACHT.gefecht({id:'schau'+Math.random(),n:'Schau',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});},e);await p.waitForTimeout(4000);
   const U=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.start();S.rechne(3,1/20);return S.units.filter(u=>!u.side).map(u=>({n:u.name,p:u.def.pakId,x:u.cx,z:u.cz,f:u.f,atk:+u.def.atk.toFixed(1),def:+u.def.def.toFixed(1),mor:Math.round(u.def.mor),np:u.np,fern:u.fern&&Math.round(u.fern.reich)}));});
   console.log(n,JSON.stringify(U));await p.waitForTimeout(3000);const f=U[0].f;
   await bild(n+'_hoch',f+.35,.62,62,0,U[0].z);await bild(n+'_schraeg',f+.6,.42,30,U[1].x,U[1].z);await bild(n+'_nah',f+.45,.2,11,U[0].x+4,U[0].z+Math.cos(f)*4);await bild(n+'_nah2',f+.45,.2,13,U[3].x+2,U[3].z+Math.cos(f)*4);}
  else if(SZ==='stadt'){await lade('&'+v);await p.waitForTimeout(4000);
   const q=await p.evaluate(()=>{const S=SCHLACHT,t=S._wa.L.find(q=>!q.k)||S._wa.L[0];return{x:t.x,z:t.z,nx:t.nx,nz:t.nz};});const w=Math.atan2(-q.nx,-q.nz);console.log(n,JSON.stringify(q));
   await bild(n+'_fern',w+.35,.6,170,q.x+q.nx*30,q.z+q.nz*30);await bild(n+'_mauer',w+.55,.4,70,q.x,q.z);await bild(n+'_tor',w+.3,.3,36,q.x,q.z);await bild(n+'_innen',w+.5,.75,85,q.x+q.nx*60,q.z+q.nz*60);}
  else{await lade(`&lager=1,,${v[0]}`);await p.evaluate(async([ep,k])=>{await SCHLACHT.gefecht({id:'lager',n:'Lager',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[0,1,2,3,4].map(i=>({s:i?1:0,volk:'rom',kultur:k,rolle:i>3?'cav':i%2?'sword':'spear',epoche:ep,x:(i-2)*22,z:i?48:-70}))});},[v[1],v[0]==='castrum'?'latein':v[0]==='jurten'?'steppe':'germanisch']);await p.waitForTimeout(3000);const l=await p.evaluate(()=>SCHLACHT.feldwerk.lage);
   await bild(n+'_a',0,.72,118,0,(l.z0+l.z1)/2);await bild(n+'_b',.7,.5,46,18,l.z0+24);}
 }catch(e){err++;console.log('FEHLER',n,String(e.message).slice(0,300));}
 console.log('Fehler',err);await b.close();process.exit(err?1:0);})();
