// node -r ./cloud.js ueberzahl_t.js – Moritz 29.12. abends: einzelne Trupps hielten minutenlang gegen fünf und mehr Gegner aus.
// Rechnet ohne Bild. MESS: Sekunden vom ersten Kontakt bis zur Flucht oder Vernichtung, Verluste beider Seiten, wie viele Angreifer wirklich im Kampf stehen.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,N=+(process.env.N||5);
const MUT=+(process.env.MUT||0),MU={mult:{atk:1.1,def:1.1,mor:MUT}};   // Kampagne: gute Feldherren heben den Mut bis 98 (Probe ohne Zuschlag: 62)
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:s?'karthago':'rom',kultur:s?'punisch':'latein',rolle,epoche:0,x,z},MUT?MU:{},o||{});
const R=(L)=>L.map(([r,x,z])=>E(0,r,x,z));
const GEN={tag:'gen',name:'Leibwache',feldherr:'Hanno',mann:60,minFig:8,mult:{atk:1.8,def:1.8,mor:MUT}};
const SZ={
 eins:[...R([['sword',0,-35]]),E(1,'spear',0,20)],
 zwei:[...R([['sword',-14,-35],['spear',14,-35]]),E(1,'spear',0,20)],
 fuenf:[...R([['sword',-32,-40],['spear',0,-40],['sword',32,-40],['spear',-16,-62],['sword',16,-62]]),E(1,'spear',0,20)],
 ruecken:[...R([['sword',0,-25],['sword',45,20]]),E(1,'spear',0,20)],
 acht:[...R([['sword',-48,-40],['spear',-16,-40],['sword',16,-40],['spear',48,-40],['sword',-48,-64],['spear',-16,-64],['sword',16,-64],['spear',48,-64]]),E(1,'spear',0,20)],
 hinten:[...R([['sword',0,-25],['spear',0,-60]]),E(1,'spear',0,20)],
 wacheeins:[...R([['spear',0,-35]]),E(1,'cav',0,20,GEN)],
 wache:[...R([['sword',-48,-40],['spear',-16,-40],['sword',16,-40],['spear',48,-40],['cav',-80,-50],['cav',80,-50]]),E(1,'cav',0,20,GEN)]};
(async()=>{const b=await chromium.launch();const M={};let f=0;
await Promise.all(Object.keys(SZ).filter(k=>!process.env.NUR||process.env.NUR.split(',').includes(k)).map(async n=>{const p=await b.newPage({viewport:{width:640,height:400}});p.setDefaultTimeout(900000);p.on('pageerror',e=>{f++;console.log('FEHLER',e.message.slice(0,300));});await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');M[n]=[];
 for(let saat=1;saat<=N;saat++){await p.evaluate(([g,n])=>{try{SCHLACHT.neu();}catch(e){}SCHLACHT.gefecht({id:'u_'+n,n:n,seiten:['A','B'],text:'',einheiten:g});},[SZ[n],n+saat]);await p.waitForFunction(k=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length===k,SZ[n].length);await p.waitForTimeout(400);
  const r=await p.evaluate(([saat])=>{let q=saat*7919;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const S=SCHLACHT,U=S.units,Z=U.find(u=>u.side===1),A=U.filter(u=>u.side===0),m0=Z.strength,a0=A.reduce((s,u)=>s+u.strength,0);S.kiSeiten(false,true);S.start();S.pause(true);for(const u of A){if(S.lauf)S.lauf(u.i,true);S.angriff(u.i,Z.i);}
   const dt=.05,weg=u=>u.state==='flieht'||u.state==='weg'||u.state==='geflohen'||u.strength<=0;let w2=null,ge=0;const n2=()=>w2;let t=0,t1=null,im=0,nI=0,mor=[],flank=0;while(t<500){for(let i=0;i<10;i++){S.rechne(dt,1/20);t+=dt;}if(t1==null&&Z.engaged)t1=t;if(t1!=null){if(w2==null&&A[1]&&A[1].engaged)w2=Math.round(Math.abs(Math.atan2(Math.sin(Math.atan2(A[1].mx-Z.mx,A[1].mz-Z.mz)-Z.f),Math.cos(Math.atan2(A[1].mx-Z.mx,A[1].mz-Z.mz)-Z.f)))*57.3);nI++;im+=A.filter(u=>u.engaged).length;if(Z.flank>1)flank++;ge+=A.filter(u=>u.engaged&&u.gedr>.3).length;if((t-t1)%20<.5)mor.push(Math.round(Z.morale));}if(weg(Z)||A.every(weg))break;}
   return{seite2:n2(),dauer:t1==null?null:+(t-t1).toFixed(1),weg:weg(Z),ziel:m0+'→'+Z.strength,verl:a0-A.reduce((s,u)=>s+u.strength,0),gedraenge:nI?+(ge/nI).toFixed(1):0,imKampf:nI?+(im/nI).toFixed(1):0,flanke:nI?Math.round(flank/nI*100):0,mor:mor.join(' ')};},[saat]);M[n].push(r);console.log('MESS',n,saat,JSON.stringify(r));}
 await p.close();}));
const mi=(n,k)=>{const v=(M[n]||[]).map(x=>x[k]).filter(x=>x!=null).sort((a,b)=>a-b);return v.length?v[v.length>>1]:null;};
for(const n in M)console.log('MITTEL',n,mi(n,'dauer'),'s');
const ok=(g,t,x)=>{if(!g)f++;console.log(g?'PASS':'FAIL',t,x??'');};
if(M.zwei)ok(mi('zwei','dauer')<=60,'zwei gegen einen: höchstens 60 s',mi('zwei','dauer'));if(M.fuenf)ok(mi('fuenf','dauer')<=55,'fünf gegen einen: höchstens 55 s',mi('fuenf','dauer'));if(M.ruecken)ok(mi('ruecken','dauer')<=50,'Angriff vorn und in den Rücken: höchstens 50 s',mi('ruecken','dauer'));if(M.hinten)ok((M.hinten||[]).filter(x=>x.seite2>50).length>=M.hinten.length*.7,'der Zweite geht um den Ersten herum (Grad zur Front)',M.hinten.map(x=>x.seite2).join(' '));if(M.acht)ok(mi('acht','dauer')<=55,'acht gegen einen: höchstens 55 s',mi('acht','dauer'));if(M.wache)ok(mi('wache','dauer')<=70,'Leibwache gegen sechs: höchstens 70 s',mi('wache','dauer'));
await b.close();console.log(f?'FAIL '+f:'ALLES PASS');process.exit(f?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
