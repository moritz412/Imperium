// node -r ./cloud.js kessel_mess.js [saaten] – Kessel (1 gegen 4 Seiten) mit verschiedenen Zufallsstarts: Enge, Dauer, Verluste. Misst nur, prüft nichts.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,N=+(process.argv[2]||12);
const E=(s,rolle,epoche,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche,x,z},o||{});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(300000);await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&klima=gemaessigt&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 for(let k=0;k<N;k++){const r=await p.evaluate(async([e,k])=>{let z=1000+k*7919;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'k'+k,n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(true,true);S.units.forEach(u=>S.haltung(u.i,'halten'));S.start();S.pause(true);S.rechne(8,1/20);
   const u=S.units[0];u.morale=10;const s0=u.strength;let m=0,n=0,g=0,t=0;for(;t<30&&u.strength>4;t++){S.rechne(1,1/20);g=Math.max(g,u.gedr);for(const id of u.occ)if(id>=0){n++;m+=S._enge(id);}}
   return{k,mittel:+(m/n).toFixed(3),g:+g.toFixed(2),t,s0,rest:u.strength,zust:S.zustand(0),wo:S.units.map(x=>[Math.round(x.cx),Math.round(x.cz)].join('/')).join(' ')};},[[E(0,'sword',0,0,0),E(0,'sword',0,170,-140),E(1,'sword',0,0,16),E(1,'sword',0,0,-16),E(1,'sword',0,17,0),E(1,'sword',0,-17,0)],k]);console.log('KESSEL',JSON.stringify(r));}
 await b.close();})();
