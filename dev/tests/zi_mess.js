// node -r ./cloud.js zi_mess.js <epoche 3|4|0..2> <grad> <saaten> [var] – Sturm auf die Festung, Computer gegen Computer, gleich teure (gespiegelte) Heere mit üblichem Gerät.
// Je Schlacht eine Zeile „ZI {json}“: Sieger, Dauer, Grund des Endes, erste Öffnung, Verluste nach Ort, Lage alle 60 s. TAUSCH=<Datei> ersetzt Textstellen (Versuche).
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
const EP=+(process.argv[2]||3),GRAD=+(process.argv[3]||3),SAATEN=(process.argv[4]||'1,2').split(',').map(Number),VAR=process.argv[5]||'';
const GEF=process.env.GEF||{3:'neuzeit',4:'napoleon',2:'kreuzzug',1:'karthago',0:'karthago'}[EP],BUDGET=+(process.env.BUDGET||2280)*1000,T0=Date.now();
const TAUSCH=process.env.TAUSCH?JSON.parse(fs.readFileSync(process.env.TAUSCH)):[];
TAUSCH.push(["function sterbeDir(j,dx,dz,ua,fm){","function sterbeDir(j,dx,dz,ua,fm){window._tk&&window._tk(U[sUnit[j]],ua,wandD(sZ[j],sX[j]));"]);
TAUSCH.push(["function geschossAufprall(q){","function geschossAufprall(q){window._gf=(gFT[q]||0).typ||'wurf';try{geschossAuf2(q);}finally{window._gf=null;}}function geschossAuf2(q){"]);
TAUSCH.push(["ende(angr()===1?'sieg':'niederlage');return;}   // 25.12.","window._abbruch=[Math.round(stillT),Math.round(WA.kT)];ende(angr()===1?'sieg':'niederlage');return;}   // 25.12."]);
(async()=>{const b=await chromium.launch();
 for(const saat of SAATEN){if(Date.now()-T0>BUDGET){console.log('ZEIT um vor Saat',saat);break;}
  const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(400000);await p.route(/fonts\.g/,r=>r.abort());
  await p.route(/schlacht_spiel\.html/,r=>{let q=fs.readFileSync(__dirname+(process.env.ALT?'/zi_alt.html':'/../proto/schlacht_spiel.html'),'utf8');for(const[a,z]of TAUSCH){if(q.split(a).length!==2)console.log('FEHLER Tausch '+a.slice(0,80));q=q.split(a).join(z);}r.fulfill({body:q,contentType:'text/html; charset=utf-8'});});
  p.on('pageerror',e=>console.log('PAGEERR',e.message));const tl=Date.now();
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&mauer=2,${EP},stein,0,sturm&ring=${GRAD}&saat=${saat}${VAR}`);
  await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
  if(!await p.evaluate(g=>SCHLACHT.gefecht(g),GEF))console.log('FEHLER Gefecht',GEF);
  await p.evaluate(zs=>{let z=zs>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const S=SCHLACHT;S.kiSeiten(true,true);S.start();window._abbruch=null;window._L=[];window._auf=0;window._ort={aussen:0,mauer:0,innen:0};window._g=S.units.map(u=>u.strength);window._nxt=0;window._K={};window._tk=(v,u,d)=>{if(v.side!==0)return;const g=window._gf,k=(g==='kanone'?(u&&u.art?'geschuetz':'bastion'):g?g+(u&&u.wehr?'_mauer':'_feld'):'nah/sonst')+(d<-6?'|aussen':d<6?'|mauer':'|innen');window._K[k]=(window._K[k]||0)+1;};window._np=[0,1].map(s=>S.units.filter(u=>u.side===s).reduce((a,u)=>a+u.np,0));},saat*1009+GRAD*101+EP*13);
  let fertig=false;const tb=Date.now();
  while(!fertig&&Date.now()-tb<600000){fertig=await p.evaluate(()=>{const S=SCHLACHT,t0=performance.now();
    while(S.phase==='schlacht'&&performance.now()-t0<8000){S.rechne(2,1/20);const t=S.schlachtZeit,W=S.sturm;
      if(!window._auf&&W&&W.o.length)window._auf=[Math.round(t),W.o.map(o=>o.art[0]).join('')];
      S.units.forEach((u,i)=>{const d=window._g[i]-u.strength-0;if(d>0&&u.side===0){const w=+S._wd(u.mx,u.mz);window._ort[w<-6?'aussen':w<6?'mauer':'innen']+=d;}window._g[i]=u.strength;});
      if(t>=window._nxt){window._nxt+=60;const A=s=>S.units.filter(u=>u.side===s&&u.strength>0&&u.state!=='flieht'&&u.state!=='geflohen');
        window._L.push([Math.round(t),...[0,1].map(s=>A(s).reduce((a,u)=>a+u.strength,0)),A(0).filter(u=>+S._wd(u.mx,u.mz)>3).length,W.o.map(o=>o.art[0]).join(''),
          A(0).map(u=>[u.art?'A':u.def.reit?'R':u.fern?'F':'N',u.strength,Math.round(+S._wd(u.mx,u.mz)),u.engaged?'k':u.wehr?'w':u.hasDest?'g':'s',u.wA?'>'+u.wA.id:u.wZ?'*'+u.wZ.id:'',u.fern?Math.round(u.mun):''].join(''))]);}}
    return S.phase!=='schlacht';});}
  const r=await p.evaluate(()=>{const S=SCHLACHT,g=S.gefallen,n=s=>S.units.filter(u=>u.side===s&&u.state!=='flieht'&&u.state!=='geflohen').reduce((a,u)=>a+u.strength,0),W=S.sturm;
    return{e:S.phase==='schlacht'?'offen':S.ergebnis,t:Math.round(S.schlachtZeit),gef:g,np:window._np,rest:[n(0),n(1)],uhr:Math.round(S.punkt?S.punkt.uhr:-1),abbruch:window._abbruch,auf:window._auf,offen:W.o.map(o=>o.art[0]).join(''),ort:window._ort,K:window._K,bast:S._ri&&S._ri.bast?S._ri.bast.length:2,
      tor:W.L.filter(q=>!q.k).map(q=>Math.round(100*q.hp/q.max)),wand:W.L.filter(q=>q.hp<q.max&&q.max<1e8).length,L:window._L};});
  const L=r.L;delete r.L;console.log('ZI '+JSON.stringify(Object.assign({ep:EP,grad:GRAD,saat,lade:Math.round((tb-tl)/1000),rech:Math.round((Date.now()-tb)/1000)},r)));
  if(saat===SAATEN[0])for(const q of L)console.log('LAGE '+saat+' '+JSON.stringify(q));
  await p.close();}
 await b.close();})();
