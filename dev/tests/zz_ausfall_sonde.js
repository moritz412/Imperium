// Ausfall der Besatzung (31.12.). node -r ./cloud.js ausfall_t.js [port]   Bilder /tmp/bild_aus_*.png
// Misst Häufigkeit und Verluste über viele Belagerungen, prüft Regeln und alte Spielstände, schlägt beide Nachtschlachten.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const PORT=process.argv[2]||process.env.PORT||'8772';
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{const t=m.text();if(/^Ausfall/.test(t))errs.push(t);if(m.type()==='error'&&!/Failed to load|404/.test(t))errs.push(t.slice(0,300));});
 const F=path.join(__dirname,'../imperium.html'),PROTO=path.join(__dirname,'../proto');
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/cdnjs/,x=>x.fulfill({body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js')),contentType:'application/javascript'}));
 await p.route(/fonts\.g/,x=>x.abort());await p.route(/imperium\.html/,x=>x.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.route(/\/proto\//,x=>{const f=path.join(PROTO,decodeURIComponent(new URL(x.request().url()).pathname.replace(/^.*\/proto\//,'')));x.fulfill(fs.existsSync(f)?{body:fs.readFileSync(f),contentType:{'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(f)]||'application/javascript'}:{status:404,body:''});});
 await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 /* Belagerer (ich oder ein Computer) vor eine Stadt eines anderen Reichs stellen */
 await p.evaluate(()=>{window.showEvent=()=>{};window.picMsg=()=>{};document.querySelector('#start').hidden=true;newGame('rom');loadGame(S);closeModal();
  window.__paar=ich=>{const a=S.armies.find(x=>x.f==='rom'),pi=S.prov.findIndex((P,j)=>isAct(j)&&P.owner!=='rom'&&P.owner!=='frei'&&P.owner!=='horde'),o=S.prov[pi].owner;
    let g=a;if(!ich){g=S.armies.find(x=>x.f!=='rom'&&x.f!==o&&x.units.length);{const d=dip(g.f,o);d.st='war';d.truce=0;}}else{const d=dip('rom',o);d.st='war';d.truce=0;}
    S.armies=S.armies.filter(x=>x===g||x===a||x.p!==pi);g.p=pi;g.inl=pi;g.st=null;g.boat=false;return{g,pi,o};};
  window.__heer=(g,n,cav)=>{g.units=[];for(let i=0;i<n;i++)g.units.push(newUnit(g.f,i<cav?'cav':i%3===2?'missile':i%2?'sword':'spear'));};});
 const out=await p.evaluate(()=>{const snap=JSON.stringify(S),R0=Math.random,seed=n=>{let a=n>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};const res={};
  const P0=S.prov.map((P,j)=>j).filter(j=>isAct(j)&&S.prov[j].owner!=='rom'&&S.prov[j].owner!=='frei'&&S.prov[j].owner!=='horde');
  const lauf=(pick,ohneUeb,n)=>{const G={};let aus=0,N=0;const u0=uebRunde;if(ohneUeb)uebRunde=()=>{};
    for(let k=0;k<n;k++){S=JSON.parse(snap);S.sieges={};S.ausQ=[];const pi=pick(k),o=S.prov[pi].owner,g=S.armies.find(x=>x.f!=='rom'&&x.f!==o&&x.units.length),d=dip(g.f,o);d.st='war';d.truce=0;S.armies=S.armies.filter(x=>x===g||x.p!==pi);g.p=pi;g.inl=pi;g.boat=false;
      __heer(g,8,k%3);const P=S.prov[pi];P.b.walls=1+k%3;P.gar=Math.max(8,Math.round(garMax(pi)*(.5+.5*(k%5)/4)));const gm=garMax(pi),b=gm<12?'klein':gm<20?'mittel':'gross';
      S.sieges[pi]={f:g.f,aid:g.id,t:0};g.st='belagern';g.sieg=pi;let hat=0,runden=0;for(let r=0;r<7;r++){siegeRound();S.ausQ=[];if(!S.sieges[pi])break;runden++;if(S.sieges[pi].aus)hat=1;}
      N++;aus+=hat;const q=G[b]=G[b]||{n:0,aus:0,runden:0};q.n++;q.aus+=hat;q.runden+=runden;}
    uebRunde=u0;return{anteil:+(aus/N).toFixed(3),G};};
  for(const sd of[1,2,3]){seed(sd);res['eineStadt'+sd]=lauf(()=>P0[0],false,60).anteil;seed(sd);const a=lauf(k=>P0[(k*7)%P0.length],false,240);seed(sd);const b=lauf(k=>P0[(k*7)%P0.length],true,240);res['viele'+sd]={mitUeb:a,ohneUeb:b.anteil};}
  res.ersteStadt={gm:garMax(P0[0]),fest:festVon(P0[0])};res.staedte=P0.length;Math.random=R0;S=JSON.parse(snap);return res;});
 console.log('SONDE '+JSON.stringify(out));await b.close();})();
