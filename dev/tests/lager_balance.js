// node -r ./cloud.js lager_balance.js [port] – gleich starke, gespiegelte Heere, Computer gegen Computer, ohne Zeichnen.
// SATZ=lager:castrum,frei:0,werk:0 (lager = Seite 1 im Lager des Typs · frei = offenes Feld der Epoche · werk = dasselbe mit drei Stücken Feldbefestigung für Seite 1)
// N=Schlachten je Eintrag. Angreifer ist Seite 0. Zeigt je Eintrag, wie oft er gewinnt. Reine Messung, keine PASS/FAIL-Schwellen.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772',N=+(process.env.N||12);   // N je Eintrag, je zur Hälfte mit jeder Seite als Verteidiger;
const SATZ=(process.env.SATZ||'lager:castrum').split(',').filter(Boolean);
const EP={castrum:0,wagenburg:1,palisade:2,jurten:2,asien:2,schanze:3,redoute:4};
const VOLK=[['rom','latein'],['frankreich','latein'],['frankreich','latein'],['spanien','iberisch'],['frankreich_nz','latein']];
/* drei Stücke je Epoche, vor der Linie des Verteidigers (z = +60, der Angreifer kommt von -z) */
const WERK=[['graben','pfaehle','graben'],['wagen','graben','wagen'],['pfaehle','graben','pfaehle'],['schanze','korb','schanze'],['flesche','redoute','flesche']];
function heer(e){const[volk,kultur]=VOLK[e],L=[['sword',-36,60],['sword',-12,60],['spear',12,60],['spear',36,60],['missile',-18,44],['missile',18,44],['cav',-78,64],['cav',78,64]];if(e>=3)L.push(['art',0,88]);
  return{id:'spiegel',n:'Spiegel',seiten:['Angreifer','Verteidiger'],einheiten:[0,1].flatMap(s=>L.map(([rolle,x,z])=>({s,volk,kultur,rolle,epoche:e,x:s?x:-x,z:s?z:-z})))};}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:400}});p.setDefaultTimeout(400000);
 p.on('pageerror',e=>console.log('SEITENFEHLER',e.message.slice(0,200)));
 for(const eintrag of SATZ){const[art,w]=eintrag.split(':'),ep=art==='lager'?EP[w]:+w,R=[],t0=Date.now();
  for(const d of[1,0]){   // beide Seiten verteidigen abwechselnd: so hebt sich ein Vorteil der Spielerseite oder der Computerseite auf
   const q=art==='lager'?`&lager=${d},,${w}`:art==='werk'?`&fw=${d}`:'';
   const lade=async()=>{
   await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=${process.env.KARTE||5}${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
   await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});await p.waitForTimeout(1500);   // ohne Zeichnen rechnet die Schlacht viel schneller
   };await lade();
   for(let k=0;k<Math.ceil(N/2);k++){
    if(await p.evaluate(()=>SCHLACHT.phase==='schlacht'))await lade();   // Zeit abgelaufen ohne Entscheidung: neu laden
    const r=await p.evaluate(async([g,stk,d,ohne])=>{const S=SCHLACHT;if(!await S.gefecht(g))return{fehler:1};S.kiSeiten(true,true);S.units.forEach(u=>S.haltung(u.i,'angreifen'));const W=S.feldwerk;   // sonst steht Seite 0 auf „halten“, setzt nicht nach und die Messung ist einseitig (31.12.)
      if(stk){for(const x of W.stuecke.slice())W.stueckWeg(x);[-34,0,34].forEach((x,i)=>S._fwPlatz(stk[i],x,d?30:-30,d));}
      if(ohne&&W){for(const T of W.tuerme){T.tot=true;if(T.u!=null){const u=S._figuren.U[T.u];u.turm=null;for(const i of T.m)W.tY[i]=0;T.u=null;T.m=[];}}}
      S.start();S._sim(1200);const v=[0,1].map(s=>{const L=S.units.filter(u=>u.side===s);return 100*L.reduce((n,u)=>n+u.strength,0)/L.reduce((n,u)=>n+u.np,0);});
      return{e:S.ergebnis,z:S._sim(0),rest:v,st:W?W.stuecke.length:0,br:W?W.stand().breschen:0};},[heer(ep),art==='werk'?WERK[ep]:null,d,!!process.env.OHNE_TURM]);
    if(process.env.EINZELN)console.log(`  ${eintrag} d=${d} ${k} ${r.e} sek=${Math.round(r.z)} rest=${Math.round(r.rest[1-d])}/${Math.round(r.rest[d])} br=${r.br} t=${Math.round((Date.now()-t0)/1000)}`);
    R.push({d,sieg:r.e===(d?'sieg':'niederlage'),ab:r.e===(d?'niederlage':'sieg'),a:r.rest[1-d],v:r.rest[d],z:r.z,st:r.st,br:r.br,e0:r.e==='sieg'});}}
  const n=R.length,zahl=f=>R.filter(f).length,m=k=>Math.round(R.reduce((a,r)=>a+k(r),0)/n);
  console.log(`ERG ${eintrag} n=${n} angreifer_siegt=${zahl(r=>r.sieg)} abgewiesen=${zahl(r=>r.ab)} offen=${n-zahl(r=>r.sieg)-zahl(r=>r.ab)} quote=${Math.round(100*zahl(r=>r.sieg)/n)}% (Verteidiger Seite1: ${zahl(r=>r.d===1&&r.sieg)}/${n/2}, Seite0: ${zahl(r=>r.d===0&&r.sieg)}/${n/2}) seite0_siegt=${zahl(r=>r.e0)} rest_angr=${m(r=>r.a)} rest_vert=${m(r=>r.v)} sek=${m(r=>r.z)} stuecke=${m(r=>r.st)} breschen=${m(r=>r.br)} rechenzeit=${Math.round((Date.now()-t0)/1000)}s`);}
 await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,400));process.exit(1);});
