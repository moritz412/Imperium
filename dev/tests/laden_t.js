// Lädt die Schlacht in vielen Verbindungen aus Klima, Epoche, Mauerart und Baustil und meldet jeden Skriptfehler (25.12.). Aufruf: node laden_t.js [port] [nur]
const {chromium}=require('playwright');
(async()=>{const port=process.argv[2]||8792,nur=process.argv[3];const L=[];
 for(const k of['mittelmeer','wueste','steppe','wald','schnee'])for(const e of[0,1,2,3,4])for(const art of['stein','orient','holz']){if(art==='holz'&&e>1)continue;L.push(`gel=plain&saat=${L.length*7+3}&klima=${k}&mauer=${1+L.length%3},${e},${art},${L.length%2?.5:0},sturm`);}
 for(const st of['ostasien_cn','ostasien_jp','suedost','indien','afrika','meso','anden'])for(const e of[0,2,4])L.push(`gel=plain&saat=9&stil=${st}&mauer=2,${e},stein,0,sturm`);
 for(const k of['mittelmeer','wueste','steppe','wald','schnee','gemaessigt'])for(const g of['plain','rough','mountain'])L.push(`gel=${g}&klima=${k}&saat=${L.length*5}&fluss=${L.length%4===0?1:0}`);
 const b=await chromium.launch();let ok=0;const A=nur?L.filter(q=>q.includes(nur)):L;
 for(const q of A){const p=await b.newPage({viewport:{width:500,height:300}});const E=[];p.on('pageerror',e=>E.push(e.message+' @ '+((e.stack||'').match(/:(\d+):\d+\)/)||[])[1]));await p.route(/fonts\.g/,r=>r.abort());
  await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'niedrig'}))}catch(e){}});
  await p.goto(`http://localhost:${port}/dev/proto/schlacht_spiel.html?g=niedrig&${q}`);const T=Date.now();let da=false;
  while(Date.now()-T<90000&&!E.length&&!da){await p.waitForTimeout(400);da=await p.evaluate(()=>!!(window.SCHLACHT&&SCHLACHT.phase==='aufstellung')).catch(()=>false);}
  if(da&&!E.length)ok++;else console.log('FEHLER',q,E[0]||'lädt nicht');await p.close();}
 await b.close();console.log(ok+'/'+A.length);process.exit(ok===A.length?0:1);})();
