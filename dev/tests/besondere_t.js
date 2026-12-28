// Seltene europäische Einheiten (28.12.): node -r ./cloud.js besondere_t.js <spiel|bild> [schlüssel,…]
// spiel: aushebbar beim richtigen Volk (Forschung, Grenze zwei), Kartenbild, Freie Schlacht mit eigener Figur · bild: Nahaufnahmen neben der gewöhnlichen Einheit
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.env.PORT||8772,TEIL=process.argv[2]||'spiel',R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const E=[// Schlüssel, Paket, Welt, Volk (pid), Rolle, Kultur
 ['praetor','A1_praetorianer',0,'rom','sword','latein'],['silbersch','A7_silberschild',0,'makedonien','spear','griechisch'],['heilschar','A2_heiligeschar',0,'karthago','spear','punisch'],['gaesat','A6_gaesat',0,'arverner','spear','keltisch'],
 ['plattenr','M2_plattenreiter',2,null,'cav','latein'],['gewalth','M2_gewalthaufe',3,'schweiz','spear','germanisch'],['almogavar','M2_almogavar',3,'aragon','sword','iberisch'],
 ['doppels','N1_doppelsoeldner',3,null,'sword','germanisch'],['langkerl','N1_langerkerl',4,'preussen','spear','germanisch'],['graureiter','N2_graureiter',4,'grossbritannien','cav','britisch'],
 ['naffat','M3_naphtha',1,null,'missile','arabisch']];
const nur=(process.argv[3]||'').split(',').filter(Boolean),L=E.filter(e=>!nur.length||nur.includes(e[0]));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
if(TEIL==='wurf'){
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&gel=plain&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2000);
 const u=await p.evaluate(async()=>{const S=SCHLACHT,o={volk:'probe',kultur:'arabisch',epoche:1,mann:48};await S.gefecht({id:'wurf',n:'Wurf',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[Object.assign({s:0,variante:'naffat',rolle:'missile',x:0,z:0},o),Object.assign({s:1,x:0,z:36},o,{rolle:'sword'})]});return S.units.map(u=>({p:u.def.pakId,fern:u.def.fern}));});
 ok('naffat: Figur, Wurfclip, Tontopf als Geschoss',u[0].p==='M3_naphtha'&&u[0].fern.clip==='speerwurf'&&u[0].fern.naft===1,u[0]);await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();});
 /* Kamera zuerst stellen, dann bis mitten in den Flug rechnen und sofort aufnehmen (das Spiel läuft in Echtzeit weiter) */
 const lauf=async(n,cam,vor,nach)=>{await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),cam);await p.waitForTimeout(1500);const q=await p.evaluate(([vor,nach])=>{const S=SCHLACHT,G=S.geschosse;for(let i=0;i<1200&&G.fliegend<vor;i++)S.rechne(.1,1/20);if(nach)S.rechne(nach,1/20);   // rechne(Sekunden, Schritt)
return{fliegt:G.fliegend,t:S.schlachtZeit};},[vor,nach]);await p.screenshot({path:`/tmp/bild_topf_${n}.png`,timeout:300000});return q;};
 const q1=await lauf('flug',[1.45,.16,22,0,7],3,.4),q2=await lauf('flug2',[1.3,.3,30,0,18],2,.3),q3=await lauf('aufschlag',[1.2,.34,17,0,36],2,1.3),q4=await lauf('fern',[1.2,.75,55,0,18],2,.3);
 ok('Töpfe im Flug aufgenommen',q1.fliegt>0&&q2.fliegt>0,[q1,q2,q3,q4]);
}else if(TEIL==='spiel'){await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
 await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
 /* Schlachtdaten und Figuren aus dev/proto (die Fassung in der Wurzel ist der letzte Stand der Web-App) */
 await p.route(/localhost:\d+\/proto\//,r=>{const f=path.join(__dirname,'..',decodeURIComponent(new URL(r.request().url()).pathname));return fs.existsSync(f)?r.fulfill({path:f}):r.continue();});
 await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
 const JE={};
 for(const ep of[0,2,3,4]){const G=L.filter(e=>e[2]===ep);if(!G.length)continue;await p.evaluate(async e=>{FREI=1;S=null;await freiWelt(e);},ep);await p.waitForTimeout(2500);
  for(const[pid,ks]of await p.evaluate(K=>freiVoelker().map(f=>[facPid(f),freiTruppen(f).map(x=>x.v).filter(v=>K.includes(v))]),E.filter(e=>e[0]!=='naffat').map(e=>e[0])))for(const k of ks)(JE[pid]=JE[pid]||new Set()).add(k);
  for(const[k,,,pid,rolle]of G){const r=await p.evaluate(([k,pid,rolle])=>{const V=VARIANTS[k],alle=freiVoelker(),hat=alle.filter(f=>freiTruppen(f).some(x=>x.v===k)),f=pid?hat.find(f=>facPid(f)===pid):hat[0];
     if(!f)return{hat:hat.map(facPid),voelker:alle.map(facPid)};const F=S.fac[f],alt=S.player;S.player=f;F.gold=99999;const pi=capitalOf(f),P=S.prov[pi];P.b.barracks=3;for(const t of TRU_K)P.b[t]=3;
     let ohneTech=null;if(V.tech){delete F.tech[V.tech];TRC.t=-1;ohneTech=typeAvail(f,k);F.tech[V.tech]=1;TRC.t=-1;}
     for(const a of S.armies)if(a.f===f)a.units=a.units.filter(u=>u.v!==k);
     const frei=typeAvail(f,k),kann=canRecruit(f,pi,rolle,k),a=S.armies.find(x=>x.f===f)||createArmy(f,pi,[],0),u=newUnit(f,rolle,k);a.units.push(u);const eins=canRecruit(f,pi,rolle,k);a.units.push(newUnit(f,rolle,k));
     const zwei=canRecruit(f,pi,rolle,k),grund=seltenVoll(f,k),st=unitStat(f,rolle,k),gw=unitStat(f,rolle),bild=PIC.unit(f,rolle,ep(),st.name,true)||'';a.units=a.units.filter(u=>u.v!==k);S.player=alt;
     const fremd=alle.filter(g=>!hat.includes(g)&&typeAvail(g,k)).map(facPid);
     return{f:facPid(f),hat:hat.map(facPid),ohneTech,frei,kann,eins,zwei,grund,name:st.name,kosten:st.cost,gewoehnlich:gw.cost,staerke:[st.str,gw.str],sold:[st.upk,gw.upk],bild:bild.length,u:u.v,fremd};},[k,pid,rolle]);
   ok(`${k}: aushebbar, höchstens zwei, Kartenbild`,r.frei&&r.kann&&r.eins&&r.zwei===false&&/Höchstens 2/.test(r.grund)&&r.u===k&&r.bild>2000&&r.kosten>r.gewoehnlich*1.3&&!r.ohneTech&&!r.fremd.length,r);}
  await p.evaluate(G=>{const f=freiVoelker().find(f=>freiTruppen(f).some(x=>G.includes(x.v)));if(f){FRW.v[0]=f;S.player=f;FRW.h[0]=[];FRW.wahl=['plus',0];freiBau();}},G.map(e=>e[0]));await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_bes_wahl${ep}.png`});
  await p.evaluate(G=>{FRW.wahl=null;FRW.art='feld';FRW.land='ebene';FRW.h=[G.map(([k,r])=>({r,v:k})),G.map(([,r])=>({r}))];freiBau();},G.map(e=>[e[0],e[4]]));
  await p.evaluate(()=>document.querySelector('[data-fr="los"]').click());await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{timeout:300000}).catch(()=>{});await p.waitForTimeout(5000);
  const s=await p.evaluate(()=>{const K=ESCH&&ESCH.api;return K?K.units.filter(u=>u.side===0).map(u=>[u.def.pakId,u.def.pferd,u.def.fell,u.def.gross,u.def.brecher,u.np,u.def.mor]):[];});
  ok(`Freie Schlacht Epoche ${ep}: eigene Figuren`,G.every(([,pak])=>s.some(x=>x[0]===pak)),s);await p.screenshot({path:`/tmp/bild_bes_frei${ep}.png`,timeout:200000});
  const z=await p.evaluate(()=>{const K=ESCH.api;K.kiSeiten(true,true);K.start();for(let i=0;i<60&&K.phase==='schlacht';i++)K.rechne(20,1/20);return{ph:K.phase,t:Math.round(K.schlachtZeit),g:K.gefallen};});ok(`Schlacht Epoche ${ep} läuft durch`,z.ph==='ende',z);
  await p.evaluate(()=>{try{eschAbbau();}catch(e){}document.querySelector('#start').hidden=false;freiEl().hidden=false;freiBau();});await p.waitForTimeout(1500);}
ok('höchstens zwei seltene Einheiten je Volk',Object.keys(JE).length>10&&Object.values(JE).every(s=>s.size<=2),Object.entries(JE).filter(([,s])=>s.size>1).map(([f,s])=>[f,...s]));
}else{
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&gel=plain&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2000);
 for(const[k,pak,ep,,rolle,kultur]of L){const ue=ep;
  const u=await p.evaluate(async([k,rolle,ue,kultur])=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();const o={volk:'probe',kultur,rolle,epoche:ue,mann:48},reit=rolle==='cav',a=reit?7:6;
    await S.gefecht({id:'b'+k,n:'Bild',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[Object.assign({s:0,variante:k,x:-a,z:0},o),Object.assign({s:0,x:a,z:0},o),Object.assign({s:1,x:0,z:90},o,{rolle:'sword'})]});
    return S.units.map(u=>({x:u.cx,z:u.cz,f:u.f,s:u.side,p:u.def.pakId,n:u.name,mor:u.def.mor,atk:+u.def.atk.toFixed(1),def:+u.def.def.toFixed(1)}));},[k,rolle,ue,kultur]);
  ok(`${k}: Figur in der Schlacht`,u[0].p===pak&&u[1].p!==pak,u.slice(0,2));await p.waitForTimeout(3500);
  const bild=async(n,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[a,e,d,x,z]);await p.waitForTimeout(2200);await p.screenshot({path:`/tmp/bild_bes_${k}_${n}.png`,timeout:300000});};
  const [s,g]=u,mx=(s.x+g.x)/2,mz=(s.z+g.z)/2;
  await bild('nah',s.f+.55,.12,rolle==='cav'?11:8,s.x+Math.sin(s.f)*2,s.z+Math.cos(s.f)*2);await bild('paar',s.f+.15,.3,rolle==='cav'?30:24,mx,mz);await bild('fern',s.f+.3,.75,55,mx,mz);
  if(rolle!=='missile'){await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();for(let t=0;t<120&&S.phase==='schlacht'&&!S.units[0].engaged;t++)S.rechne(1,1/20);S.rechne(4,1/20);});
   const q=await p.evaluate(()=>{const u=SCHLACHT.units[0];return{x:u.cx,z:u.cz,f:u.f};});await bild('kampf',q.f+1.3,.3,16,q.x,q.z);}}
}
ok('keine Seitenfehler',!err.length,err.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
