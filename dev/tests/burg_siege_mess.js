// node -r ./cloud.js burg_siege_mess.js port art von bis [q] – Computer gegen Computer an der Burg (hoehe, ring, castello) mit fester Saat: Sieger des Angreifers, Dauer, Höfe; Unentschiedene nach 1300 s mit Lage aller Einheiten. Eine Zeile JSON je Schlacht.
const {chromium}=require('playwright');const [PORT,ART,A,B,Q='']=process.argv.slice(2);
(async()=>{const b=await chromium.launch();
for(let s=+A;s<=+B;s++){const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&klima=gemaessigt&gel=plain&burg=2&art=${ART}&bsaat=2&saat=${s}${Q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const r=await p.evaluate(async(s)=>{window.requestAnimationFrame=()=>0;let z=4711+s*977;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const K=SCHLACHT;K.neu();K.kiSeiten(true,true);K.start();const at=K._wa.seite===1?0:1;const n0=[0,1].map(sd=>K.units.filter(u=>u.side===sd).reduce((a,u)=>a+u.strength,0));let t0=null,last=0,sum=0,offen=null,hof=0,hofT=[],ruhe=[0,0];
  while(K.phase==='schlacht'&&K.schlachtZeit<1300){K.rechne(10,1/20);const x=K.units.reduce((a,u)=>a+Math.max(0,u.strength),0);if(x!==sum){if(K.schlachtZeit-last>ruhe[0])ruhe=[Math.round(K.schlachtZeit-last),Math.round(last)];sum=x;last=K.schlachtZeit;}const st=K._bu.stand;if(st.hof!==hof){hof=st.hof;hofT.push([hof,Math.round(K.schlachtZeit)]);}if(offen==null&&(st.offen.some(Boolean)||st.leiter.some(Boolean)))offen=Math.round(K.schlachtZeit);}
  const o={s,ruhe,win:K.phase!=='schlacht'?(K.ergebnis==='sieg')===(at===0):null,t:Math.round(K.schlachtZeit),offen,hofT,n0,n1:[0,1].map(sd=>K.units.filter(u=>u.side===sd).reduce((a,u)=>a+Math.max(0,u.strength),0)),at};
  if(K.phase==='schlacht'){o.last=Math.round(last);o.st=K._bu.stand;o.U=K.units.filter(u=>u.strength>0&&u.state!=='geflohen').map(u=>{const bb=K._bu.toB(u.cx,u.cz);return[u.side===at?'A':'V',u.name,u.strength,u.state,Math.round(bb[0]),Math.round(bb[1]),K._bu.zone(u.cx,u.cz),u.wA?K._wa.L.indexOf(u.wA):-1,u.wehr?'wehr':'',u.engaged?'eng':'',u.hasDest?'geht':'',u.mun,Math.round(u.morale)];});}
  return o;},s);
 console.log(JSON.stringify(r));await p.close();}
await b.close();})();
