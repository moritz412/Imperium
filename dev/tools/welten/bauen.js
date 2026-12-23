// Baut die Startwelten saves/w1–w4.json nach e1–e4.txt neu (historische Grenzen, Herrscher, Bündnisse, Kriege).
// Aufruf (Testserver auf 8772, aus dev/tests): node -r ./cloud.js ../tools/welten/bauen.js [1 2 3 4]
// Die ausgebauten Provinzen kommen aus den bisherigen Dateien, Reiche, Heere und Verträge entstehen neu.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..','..');const {chromium}=require(path.join(R,'dev/tests/node_modules/playwright'));
const lies=e=>{const o={jahr:0,L:[],krieg:[],bund:[],vasall:[]};for(let l of fs.readFileSync(path.join(__dirname,`e${e}.txt`),'utf8').split('\n')){l=l.trim();if(!l||l[0]==='#')continue;if(l.startsWith('jahr')){o.jahr=+l.split(' ')[1];continue;}
  const T=l.split('|').map(x=>x.trim());if(o[T[0]]){o[T[0]]=T[1].split(';').map(x=>x.trim().split(' '));continue;}const[n,x,a]=T[2].split(',');o.L.push({p:T[0],cap:T[1],n,x,a:+a,h:T[3],own:T[4].split(/\s+/)});}return o;};
(async()=>{const b=await chromium.launch({});const p=await b.newPage({viewport:{width:900,height:620}});p.on('pageerror',e=>console.log('SEITE',e.message));
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());
await p.route(/8772\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(path.join(R,'dev/imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8772/imperium.html',{waitUntil:'domcontentloaded',timeout:200000});await p.waitForFunction(()=>{try{return typeof openDipHub==='function'&&PCENTER.length>100}catch(e){return false}},null,{timeout:200000,polling:500});await p.waitForTimeout(3000);
const es=process.argv.slice(2).map(Number);const idx=JSON.parse(fs.readFileSync(path.join(R,'saves/worlds.json')));
for(const e of es.length?es:[1,2,3,4]){const H=lies(e),alt=fs.readFileSync(path.join(R,`saves/w${e}.json`),'utf8');
 const r=await p.evaluate(([e,H,alt])=>{const A=parseSave(alt),M=[];
  newGame('rom');S.addons={ar:true,wi:true,af:true,am:true,as:true};for(let k=1;k<=e;k++){S.turn=S.epochTurn+EPOCH_MIN;doEpoch();}S.year=H.jahr;
  // Slots: später erscheinende Völker frei halten, sonst das eigene Volk, sonst der nächstgelegene Platz derselben Kultur
  const spaet=new Set();for(let k=e+1;k<EPOCHS.length;k++)for(const s of EPOCHS[k].spawns||[])spaet.add(s.slot);
  const heim={};PROV_DEF.forEach((d,i)=>{if(d.owner&&d.owner!=='frei'&&(heim[d.owner]==null||d.cap))heim[d.owner]=i;});EPOCHS.forEach(E=>(E.spawns||[]).forEach(s=>{if(heim[s.slot]==null)heim[s.slot]=PI[s.provs[0]];}));
  const frei=new Set(PLAYABLE.filter(f=>!/^pk2_|^horde$/.test(f)&&!spaet.has(f))),slot={},nimm=(P,s)=>{slot[P]=s;frei.delete(s);};
  for(const x of H.L){const s=[...frei].find(f=>f===x.p||SLOT_PEOPLE[f]===x.p);if(s)nimm(x.p,s);}
  if(!slot.westrom&&!H.L.some(x=>slot[x.p]==='rom')){const x=H.L.find(x=>x.cap==='latium');if(x)nimm(x.p,'rom');}
  for(const x of H.L.filter(x=>!slot[x.p])){const c=PROV_DEF[PI[x.cap]];let bs=null,bd=1e9;for(const f of frei){const h=heim[f]!=null?PROV_DEF[heim[f]]:null;let d=h?Math.hypot(h.lon-c.lon,h.lat-c.lat):90;if(h&&cultOfProv(heim[f])!==cultOfProv(PI[x.cap]))d+=12;if(d<bd){bd=d;bs=f;}}if(!bs){M.push('kein Platz '+x.p);continue;}nimm(x.p,bs);}
  // Provinzen: Ausbau aus der alten Welt, Besitz neu
  const reg={};PROV_DEF.forEach((d,i)=>(reg[d.reg]=reg[d.reg]||[]).push(d.id));const own={};for(const x of H.L){let m=[];for(const t of x.own){const n=t.replace(/^[*-]/,'');if(t[0]==='*')m.push(...reg[n]);else if(t[0]==='-')m=m.filter(q=>q!==n);else m.push(n);}for(const q of m)own[q]=x.p;}
  S.prov.forEach((P,i)=>{const Q=A.prov[i],id=PROV_DEF[i].id;if(Q&&Q.act)for(const k of['pop','b','bep','lvl','tier','spec','kind','gar'])if(Q[k]!=null)P[k]=JSON.parse(JSON.stringify(Q[k]));P[OWN()]=P.act&&own[id]&&slot[own[id]]?slot[own[id]]:'frei';
   Object.assign(P,{unrest:0,uw:null,build:null,build2:null,q:null,rb:null,ro:null,up:null,integ:null,prot:null,flip:null,flipFrom:null,own0:P.owner,rebel:0,bad:0,gr:0,sw:null,fief:null});});
  initFaith(S,true);
  S.armies=[];S.fleets=[];S.sieges={};S.dip={};S.log=[];S.mods=[];delete S.titles;S.wonders=A.wonders||{};S.wbuild={};S.culture={};S.props=[];
  const G=EPOCH_COST[e];for(const f of PLAYABLE){const F=S.fac[f],x=H.L.find(x=>slot[x.p]===f);const n=x?provsOf(f).length:0;if(!x||!n){if(x)M.push('ohne Land '+x.p);S.fac[f]={gold:0,alive:false,born:!!(F&&F.born),count:0,people:SLOT_PEOPLE[f],gains:[]};continue;}
   S.fac[f]={gold:Math.round((150+18*n)*G),alive:true,born:true,count:0,people:x.p,gains:[],tech:{},res:null,saved:{},taxRate:'normal'};}
  migrate(S);faithReset();
  for(const x of H.L){const f=slot[x.p];if(!f||!S.fac[f].alive)continue;const F=S.fac[f];applyPeople(f);grantOldTechs(F,e);F.capP=PI[x.cap];if(S.prov[F.capP].owner!==f)M.push('Hauptstadt fehlt '+x.p);
   const C=S.prov[F.capP];C.pop=Math.max(C.pop||1,1.8);C.lvl=Math.max(C.lvl||1,3);for(const[k,v]of[['farm',1],['market',1],['temple',1],['walls',1],['barracks',1]])if((C.b[k]||0)<v){C.b[k]=v;(C.bep=C.bep||{})[k]=e;}
   const rl=S.prov[F.capP].rel;if(rl)F.rel=rl;}
  const SR={persich:0};const GL={polanen:'natur',wenden:'natur'};
  for(const x of H.L){const f=slot[x.p];if(!f||!S.fac[f].alive)continue;const F=S.fac[f];F.dyn=null;const D=dynOf(f);D.house=x.h;const z=D.ruler;z.n=x.n;z.sex=x.x;z.age=x.a;D.kids=(D.kids||[]).filter(k=>k.age<=x.a-16);if(D.ruler.sp){D.ruler.sp.sex=x.x==='m'?'f':'m';D.ruler.sp.age=Math.max(16,Math.min(60,x.a-3));orName(D.ruler.sp,f);}}
  // Heere: Hauptstadt zuerst, dann Grenzprovinzen
  const T=e>=4?['spear','spear','missile','missile','cav','art']:e===3?['spear','spear','missile','sword','cav','art']:['spear','spear','sword','missile','cav'];
  for(const x of H.L){const f=slot[x.p];if(!f||!S.fac[f].alive)continue;const L=provsOf(f),n=Math.min(6,1+Math.floor(L.length/6)),c=S.fac[f].capP,gr=L.filter(i=>i!==c&&[...ADJ[i]].some(j=>isAct(j)&&S.prov[j].owner!=='frei'&&S.prov[j].owner!==f));
   const ort=[c];while(ort.length<n){const k=gr.length?gr.splice(Math.floor(gr.length*((ort.length*.37)%1)),1)[0]:L[(ort.length*5)%L.length];ort.push(k);}
   ort.forEach((pi,k)=>{const U=T.filter(r=>!((r==='cav'||r==='art')&&noHorse(f,r)));createArmy(f,pi,k?U.slice(0,Math.max(3,U.length-1)):U,1);});}
  for(let i=0;i<PLAYABLE.length;i++)for(let j=i+1;j<PLAYABLE.length;j++){const d=dip(PLAYABLE[i],PLAYABLE[j]);d.rel=0;d.mem=[];d.st='peace';d.warT=0;}
  const st=(k,fn)=>H[k].forEach(([a,b])=>{const x=slot[a],y=slot[b];if(!x||!y||!alive(x)||!alive(y)){M.push(k+' '+a+' '+b);return;}fn(dip(x,y),x,y);});
  st('krieg',d=>{d.st='war';d.warT=2;memAdd(d,'Alte Feindschaft',-25);d.rel=-25;});st('bund',d=>{d.st='ally';memAdd(d,'Alte Freundschaft',35);d.rel=35;});st('vasall',(d,x,y)=>{d.st='ally';d.vas=y;d.vasT=S.turn;memAdd(d,'Alter Treueid',25);d.rel=25;});
  for(const k of['epochNews','bookShow','chronStart','nem','coal','story','leg'])S[k]=null;for(const k of['books','chron','hist','capQ','dipQ','marks'])S[k]=[];S.story={};S.coalCd=0;S.epReady=false;S.epGo=false;S.crisis=null;S.player='rom';if(!alive('rom'))S.player=PLAYABLE.find(alive);
  try{refreshOwnership();}catch(er){}
  const facs=PLAYABLE.filter(alive).map(f=>({f,n:FACTIONS[f].name,c:FACTIONS[f].color,p:provsOf(f).length,cu:facCul(f),pid:facPid(f)})).sort((a,b)=>b.p-a.p);
  return{s:JSON.stringify(S),facs,turn:S.turn,M,slot,frei:S.prov.filter(P=>P.act&&P.owner==='frei').length};},[e,H,alt]);
 fs.writeFileSync(path.join(R,`saves/w${e}.json`),r.s);idx[e]={file:`w${e}.json`,year:H.jahr,turn:r.turn,facs:r.facs};fs.writeFileSync(path.join(R,'saves/worlds.json'),JSON.stringify(idx));
 console.log(e,'Reiche',r.facs.length,'Runde',r.turn,'frei',r.frei,'Größe',r.s.length,r.M.join('; '));console.log(r.facs.map(x=>`${x.n} ${x.p} ${x.cu}`).join(', '));}
await b.close();})();
