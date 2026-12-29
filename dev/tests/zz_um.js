// node -r ./cloud.js umstellt_t.js – 180 Mann gegen eine umstellte Schützeneinheit: sie muss zügig fallen (Meldung Moritz 28.12.: 7 Schützen überlebten minutenlang mitten unter 200 Mann)
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
let schlecht=0;(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}});p.setDefaultTimeout(500000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
if(process.env.HTML)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:process.env.HTML,contentType:'text/html'}));
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
for(const faeh of [0,1]){const T=[];for(let q=0;q<+(process.env.N||5);q++){const r=await p.evaluate(async([faeh,q])=>{let z=4711+q*977;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const S=SCHLACHT,E=(s,rolle,x,z,o)=>Object.assign({s,volk:s?'persien':'makedonien',kultur:s?'orientalisch':'hellenistisch',rolle,epoche:0,x,z},o||{});if(S.phase!=='aufstellung')S.neu();
 await S.gefecht({id:'p'+faeh,n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[E(0,'spear',-22,-30,{variante:'pike'}),E(0,'spear',0,-34,{variante:'pike'}),E(0,'spear',22,-30),E(0,'cav',-45,0),E(0,'cav',45,0),E(0,'cav',0,-55),E(1,'missile',0,0),E(1,'missile',160,150)]});
 S.kiSeiten(false,false);S.start();S.pause(true);const L=[];for(let i=0;i<6;i++){S.angriff?S.angriff(i,6):0;if(faeh&&S.faehigkeit)S.faehigkeit(i,true);}
 let zer=0;for(let t=0;t<150;t+=5){S.rechne(5,1/20);const a=S.units[6];L.push(`${t+5}:${a.strength}${a.state[0]}${a.kessel?'K':''}@${Math.round(a.mx)},${Math.round(a.mz)} e${S.units.slice(0,6).map(u=>u.state[0]+(u.atkT>=0?'':'-')).join('')}`);if(a.strength<=0)break;}
 return L.join('  ');},[faeh,q]);const L=r.split('  '),t=+L[L.length-1].split(':')[0];T.push(/:0/.test(L[L.length-1])?t:150);}
 const t=T.reduce((a,b)=>a+b,0)/T.length,ok=t<=45&&Math.max(...T)<=60;if(!ok)schlecht++;console.log((ok?'PASS':'FAIL')+' umstellte Schützen fallen im Mittel in höchstens 45 s, nie über 60 s (Fähigkeit '+faeh+')',t+' s · einzeln '+T.join(' '));}
await b.close();process.exit(schlecht?1:0);})();
