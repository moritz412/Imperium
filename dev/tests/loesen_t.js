// node -r ./cloud.js loesen_t.js – Moritz 29.12.: Einheiten lösen sich auf Angriffsbefehl vom alten Gegner, Reiter werden nicht im Vorbeireiten gefangen, Schützen halten Nahkämpfern nicht lange stand.
// Rechnet ohne Bild; druckt Messwerte (zum Vergleich alter und neuer Stand) und prüft Grenzen.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const E=(s,volk,kultur,rolle,epoche,x,z)=>({s,volk,kultur,rolle,epoche,x,z});
const SZ={
 fuss:[E(0,'rom','latein','sword',0,0,-30),E(1,'arverner','keltisch','sword',0,0,30),E(1,'arverner','keltisch','sword',0,75,20)],
 reiter:[E(0,'rom','latein','cav',0,0,-30),E(1,'arverner','keltisch','sword',0,0,30),E(1,'arverner','keltisch','sword',0,75,20)],
 vorbei:[E(0,'rom','latein','cav',0,0,-70),E(1,'arverner','keltisch','sword',0,17,0),E(1,'arverner','keltisch','missile',0,0,70)],
 sch0:[E(0,'rom','latein','spear',0,0,-20),E(1,'arverner','keltisch','missile',0,0,20)],
 sch3:[E(0,'spanien','spanisch','spear',3,0,-20),E(1,'frankreich','franzoesisch','missile',3,0,20)],
 druck0:[E(0,'rom','latein','sword',0,0,-20),E(1,'arverner','keltisch','sword',0,0,20)],
 druck3:[E(0,'spanien','spanisch','spear',3,0,-20),E(1,'frankreich','franzoesisch','spear',3,0,20)]};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:400}});p.setDefaultTimeout(600000);let f=0;const ok=(g,t,x)=>{if(!g)f++;console.log(g?'PASS':'FAIL',t,x??'');};p.on('pageerror',e=>{f++;console.log('FEHLER',e.message.slice(0,300));});await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
const lauf=async(n,saat,modus)=>{await p.evaluate(([g,n])=>{try{SCHLACHT.neu();}catch(e){}SCHLACHT.gefecht({id:'l_'+n,n:n,seiten:['A','B'],text:'',einheiten:g});},[SZ[n],n+saat]);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>1);await p.waitForTimeout(400);
 return p.evaluate(([saat,modus])=>{let q=saat*7919;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const S=SCHLACHT,U=S.units,A=U[0],B=U[1],C=U[2];S.kiSeiten(false,false);S.start();S.pause(true);const dt=.05;let t=0;const r=k=>{for(let i=0;i<k/dt;i++){S.rechne(dt,1/20);t+=dt;}},weg=u=>u.state==='flieht'||u.state==='weg'||u.strength<=0;
  if(modus==='loesen'){S.haltung(B.i,'halten');S.haltung(C.i,'halten');S.angriff(A.i,B.i);while(!A.engaged&&t<60)r(.25);r(8);const t0=t;S.angriff(A.i,C.i);let an=null;while(t-t0<70&&!weg(A)){r(.25);if(an==null&&A.engaged&&A.foeU===C.i){an=t-t0;break;}}return{an,rest:A.strength,weg:weg(A)};}
  if(modus==='vorbei'){S.haltung(B.i,'halten');S.haltung(C.i,'halten');S.angriff(A.i,C.i);let gef=false,an=null;while(t<90&&!weg(A)){r(.25);if(A.engaged){if(A.foeU===C.i||Math.hypot(A.mx-C.mx,A.mz-C.mz)<16){an=t;break;}gef=true;}}return{an,gef};}
  S.angriff(A.i,B.i);S.angriff(B.i,A.i);if(B.fern||B.def.fern)S.haltung(B.i,'halten');let t1=null;while(t<400){r(.5);if(t1==null&&(A.engaged||B.engaged))t1=t;if(weg(A)||weg(B))break;}return{dauer:t1==null?null:+(t-t1).toFixed(1),sieger:weg(B)?'A':weg(A)?'B':'offen',a:A.strength,b:B.strength};},[saat,modus]);};
const M={};for(const[n,m]of[['fuss','loesen'],['reiter','loesen'],['vorbei','vorbei'],['sch0','duell'],['sch3','duell'],['druck0','duell'],['druck3','duell']]){M[n]=[];for(let s=1;s<=5;s++)M[n].push(await lauf(n,s,m));console.log('MESS',n,JSON.stringify(M[n]));}
const mitt=(L,k)=>{const v=L.map(x=>x[k]).filter(x=>x!=null).sort((a,b)=>a-b);return v[v.length>>1];};
ok(M.fuss.filter(x=>x.an!=null).length>=4,'Fußvolk wechselt auf Befehl den Gegner',mitt(M.fuss,'an'));ok(M.reiter.filter(x=>x.an!=null).length>=4,'Reiter wechseln auf Befehl den Gegner',mitt(M.reiter,'an'));
ok(M.vorbei.filter(x=>x.gef).length<=1,'Reiter werden im Vorbeireiten nicht gefangen');ok(mitt(M.sch0,'dauer')<=35,'Schützen (Antike) halten Speeren nicht lange stand',mitt(M.sch0,'dauer'));ok(mitt(M.sch3,'dauer')<=35,'Schützen (Frühe Neuzeit) halten Speeren nicht lange stand',mitt(M.sch3,'dauer'));
console.log('MITTEL Druck Antike',mitt(M.druck0,'dauer'),'s, Frühe Neuzeit',mitt(M.druck3,'dauer'),'s');await b.close();console.log(f?'FAIL '+f:'ALLES PASS');process.exit(f?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
