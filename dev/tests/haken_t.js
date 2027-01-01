// node -r ./cloud.js haken_t.js <seite.html> – feste Zufallszahlen, Reihenfolge der Nachläufe und Endzustand einer Kampagne; Ausgabe alt/neu muss gleich sein (Beweis für Umbauten an newRound & Co.)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');const PORT=process.env.PORT||8772,HTML=path.resolve(__dirname,process.argv[2]||'../imperium.html');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,200)));await p.route(/fonts\.g/,r=>r.abort());
 await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(HTML,'utf8'),contentType:'text/html; charset=utf-8'}));
 await p.addInitScript(()=>{let s=12345;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;window.__saat=v=>{s=v;};Date.now=()=>1800000000000;});
 await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:500});
 const r=await p.evaluate(async()=>{window.requestAnimationFrame=()=>0;window.setTimeout=()=>0;await new Promise(z=>Promise.resolve().then(z));
  const T=[];for(const n of['wesRunde','zsRunde','gvRunde','gvSync','nbRunde','krRunde','keRunde','peRunde','zitRunde','minRunde','uebRunde','dringRunde','leiste','goldPlatz','ausMelden','meerMelden','vtSum','vqkSum','landWirk','peCache','bgOn','siegeAt']){const f=window[n];if(typeof f==='function')window[n]=function(...a){if(!/^(vtSum|vqkSum|landWirk|peCache|bgOn|siegeAt)$/.test(n))T.push(n);return f.apply(this,a);};}
  __saat(777);newGame('rom');loadGame(S);closeModal();window.showEvent=(E,c,n)=>n&&n();const O=[];
  for(let k=0;k<12;k++){const me=S.player,a=S.armies.find(x=>x.f===me&&x.units.length);if(k===2&&a)for(const n of ADJ[a.p]){const o=S.prov[n].owner;if(o!==me&&isAct(n)&&!isSeaLink(a.p,n)){if(o!=='frei'&&!atWar(me,o))declareWar(me,o);S.sieges=S.sieges||{};S.sieges[n]={f:me,aid:a.id,t:1};a.st='belagern';a.sieg=n;break;}}
   S.turn++;newRound();siegeRound();refresh();afterAction();O.push(S.prov.map((P,i)=>JSON.stringify(orderParts(i))).join(';'));closeModal();}
  const J=JSON.stringify(S,(k,v)=>k==='saved'||k==='ts'?0:v);return{T,O:O.join('\n'),J,runde:S.turn};});
 const h=x=>crypto.createHash('sha1').update(x).digest('hex').slice(0,12),Z={};for(const n of r.T)Z[n]=(Z[n]||0)+1;
 console.log('Runde',r.runde,'| Aufrufe',r.T.length,h(r.T.join()),JSON.stringify(Z));console.log('Ordnung',h(r.O),r.O.length,'| Spielstand',h(r.J),r.J.length,'| Fehler',JSON.stringify(err.slice(0,3)));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1);});
