// node -r ./cloud.js kesselschlag_t.js – Moritz 31.12. vom iPad: 20 Reiter mitten in rund 380 Römern, nach über einer Minute noch 16, dann flohen sie in großer Zahl.
// Eingeschlossen (drei Seiten) und stehend: in 30 s weitgehend vernichtet oder ergeben, kaum einer entkommt; Fußvolk im Kessel maßvoll; Pikenhaufen und offenes Feld unberührt.
// 31.12. vorher -> nachher (N=3): siehe dev/docs/rollen.md. Ohne Bild. Umgebung: N Zufallsstarts (3), NUR=Fälle, HTML=Seite, MISS=1 nur messen.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,N=+(process.env.N||3),HTML=process.env.HTML||'dev/proto/schlacht_spiel.html';
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:s?'karthago':'rom',kultur:s?'punisch':'latein',rolle,epoche:0,x,z},o||{});
const ring=(n,r,rollen)=>Array.from({length:n},(_,k)=>{const a=k/n*Math.PI*2;return E(0,rollen[k%rollen.length],Math.round(Math.sin(a)*r),Math.round(Math.cos(a)*r));});
const MU={mult:{atk:1.1,def:1.1,mor:40}};   // Kampagne: gute Feldherren heben den Mut
const SZ={
 reiter:[...ring(8,22,['sword','spear']),E(1,'cav',0,0)],
 reiter_mut:[...ring(8,22,['sword','spear']),E(1,'cav',0,0,MU)],
 reiter_drei:[E(0,'sword',0,-20),E(0,'spear',20,4),E(0,'sword',-20,4),E(1,'cav',0,0,MU)],
 reiter_gen:[...ring(8,22,['sword','spear']),E(1,'cav',0,0,{tag:'gen',name:'Leibwache',feldherr:'Hanno',mult:{atk:1.8,def:1.8,mor:40}})],
 reiter_haufen:[E(0,'sword',0,-20),E(0,'sword',-10,-34),E(0,'spear',20,-6),E(0,'sword',34,8),E(0,'spear',-20,-6),E(0,'sword',-34,8),E(1,'cav',0,0,MU)],
 fuss:[...ring(8,24,['sword','spear']),E(1,'sword',0,0,MU)],
 pike:[...ring(8,24,['sword','spear']),E(1,'spear',0,0,{epoche:3,kultur:'latein',volk:'rom'})],
 frei_reiter:[E(0,'sword',-10,-24),E(0,'spear',10,-24),E(1,'cav',0,4,MU)],
 frei_fuss:[E(0,'sword',-10,-24),E(0,'sword',10,-24),E(1,'sword',0,4,MU)]};
(async()=>{const b=await chromium.launch(),M={};let f=0;
 for(const n of Object.keys(SZ).filter(k=>!process.env.NUR||process.env.NUR.split(',').includes(k))){
  const p=await b.newPage({viewport:{width:640,height:400}});p.setDefaultTimeout(900000);p.on('pageerror',e=>{f++;console.log('FEHLER',e.message.slice(0,300));});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/${HTML}?g=niedrig&gel=plain&acker=0&wald=0`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');M[n]=[];
  for(let saat=1;saat<=N;saat++){
   const r=await p.evaluate(async([e,saat,id])=>{let q=saat*7919;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id,n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,false);
    const U=S.units,Z=U.find(u=>u.side===1),A=U.filter(u=>u.side===0),m0=Z.strength,a0=A.reduce((s,u)=>s+u.strength,0);S.haltung(Z.i,'halten');S.start();S.pause(true);for(const u of A)S.angriff(u.i,Z.i);
    const weg=()=>Z.state==='flieht'||Z.state==='weg'||Z.state==='geflohen'||Z.strength<=0,tot=()=>m0-Z.strength-(Z.fled||0)-(Z.gefangen||0);
    let t=0,t1=null,ende=null,art='steht';const at={},nah=[];
    while(t<150){for(let i=0;i<20;i++)S.rechne(.05,1/20);t+=1;if(t1==null&&Z.engaged)t1=t;if(t1==null)continue;const d=t-t1;
     if(d>0&&d<=20&&!weg())nah.push(A.reduce((s,u)=>s+u.kaempfend,0)/Math.max(1,Z.strength));
     if(d===10||d===20||d===30)at[d]=tot()+(Z.gefangen||0);
     if(ende==null&&(weg()||Z.strength<=m0*.2)){ende=d;art=(Z.gefangen||0)>0?'ergeben':Z.state==='flieht'||(Z.fled||0)>0?'flieht':'vernichtet';}
     if(Z.strength<=0||Z.state==='geflohen'||weg()&&d>ende+40||d>=120&&Z.state!=='flieht')break;}
    for(const k of[10,20,30])if(at[k]==null)at[k]=tot()+(Z.gefangen||0);
    return{m0,aus10:at[10],aus20:at[20],aus30:at[30],ende,art,tot:tot(),gefangen:Z.gefangen||0,entkommen:(Z.fled||0)+(Z.state==='flieht'?Z.strength:0),gedrA:+(A.reduce((s,u)=>s+u.gedr,0)/A.length).toFixed(2),rest:Z.strength,angreiferJeMann:nah.length?+(nah.reduce((a,b)=>a+b,0)/nah.length).toFixed(1):0,verlA:a0-A.reduce((s,u)=>s+u.strength,0),gedr:+Z.gedr.toFixed(1)};},[SZ[n],saat,'ks_'+n+saat]);
   M[n].push(r);console.log('MESS',n,saat,JSON.stringify(r));}
  await p.close();}
 const mw=(n,k)=>+((M[n]||[]).reduce((s,x)=>s+(x[k]==null?120:x[k]),0)/Math.max(1,(M[n]||[]).length)).toFixed(1),m0=n=>M[n][0].m0;
 for(const n in M)console.log('MITTEL',n,'Mann',m0(n),'aus10',mw(n,'aus10'),'aus20',mw(n,'aus20'),'aus30',mw(n,'aus30'),'Ende',mw(n,'ende'),'tot',mw(n,'tot'),'gefangen',mw(n,'gefangen'),'entkommen',mw(n,'entkommen'),'je Mann',mw(n,'angreiferJeMann'),'VerlusteA',mw(n,'verlA'),'gedrA',mw(n,'gedrA'));
 if(!process.env.MISS){const ok=(g,t,x)=>{if(!g)f++;console.log(g?'PASS':'FAIL',t,x??'');};
  for(const n of['reiter','reiter_mut','reiter_drei','reiter_haufen','reiter_gen'])if(M[n]){ok(mw(n,'aus30')>=m0(n)*.7,n+': nach 30 s weitgehend vernichtet oder ergeben',mw(n,'aus30')+'/'+m0(n));ok(mw(n,'entkommen')<=m0(n)*.15,n+': kaum einer entkommt',mw(n,'entkommen'));}
  if(M.frei_reiter)ok(mw('frei_reiter','tot')<=m0('frei_reiter')*.15,'offenes Feld: Reiter vor zwei Trupps bleiben wie bisher',mw('frei_reiter','tot'));
  if(M.fuss){ok(mw('fuss','ende')<=60,'Fußvolk im Kessel: in 60 s erledigt',mw('fuss','ende'));ok(mw('fuss','entkommen')<=m0('fuss')*.15,'Fußvolk im Kessel: kaum einer entkommt',mw('fuss','entkommen'));}}
 await b.close();console.log(f?'FAIL '+f:'ALLES PASS');process.exit(f?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
