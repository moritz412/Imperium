const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
for(const[n,x,z]of[['seite',18,0],['ruecken',0,-20],['vorn',0,32]]){const r=await p.evaluate(async([n,x,z])=>{window.requestAnimationFrame=()=>0;let q=5;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();const E=(s,o,x,z)=>Object.assign({s,epoche:0,x,z},o);
 await S.gefecht({id:n,n:'D',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[E(0,{volk:'makedonien',kultur:'griechisch',variante:'phalanx',rolle:'spear',mann:170},0,0),E(1,{volk:'rom',kultur:'latein',rolle:'sword',mann:120},x,z),E(0,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},-190,-150),E(1,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},190,150)]});
 S.kiSeiten(false,false);const U=S.units,A=U[0],B=U[1];U.forEach(u=>S.haltung(u.i,'halten'));A.f=0;B.f=Math.atan2(-x,-z);S.start();S.angriff(1,0);const L=[];
 for(let t=0;t<20;t++){S.rechne(2.5,1/20);L.push([(t+1)*2.5,...[A,B].map(u=>`${u.state[0]} m${u.morale.toFixed(0)} fl${u.flank} s${u.strength} f${u.f.toFixed(1)} n${u.lnN} @${u.mx.toFixed(0)},${u.mz.toFixed(0)}`)].join(' | '));if(A.state==='flieht'||B.state==='flieht')break;}return L;},[n,x,z]);console.log('== '+n);r.forEach(l=>console.log(l));}
await b.close();})();
