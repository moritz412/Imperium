// Neue Sprecher (v506): jeder Schritt der Wikinger-Geschichte und jede Stimme im Paket abspielbar. node -r ./cloud.js sprecher_t.js [port]
const {chromium}=require('playwright');const PORT=process.argv[2]||'8772',fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}}),errs=[];p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden);let fail=0;const ok=(n,c,i='')=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n,i);};
const P=fs.readdirSync(__dirname+'/../../audio').filter(f=>/^x_/.test(f)).map(f=>f.slice(2,-5));
const r=await p.evaluate(async P=>{const C=new OfflineAudioContext(1,24000,24000),bad=[];let n=0,s=0,kurz=[];for(const q of P){const d=await(await fetch('/audio/x_'+q+'.json')).json();for(const k in d){n++;try{const a=await C.decodeAudioData(Uint8Array.from(atob(d[k].split(',').pop()),c=>c.charCodeAt(0)).buffer);s+=a.duration;if(a.duration<.7)kurz.push(k);}catch(e){bad.push(k);}}}
 const w=[];const W=SCEN&&SCEN.wikinger;if(W&&W.steps)W.steps.forEach((st,i)=>w.push(...stVk('wikinger',st,{i})));const K=await NARR.keysOf('rat');return{n,s,bad,kurz,w,rat:K.length};},P);
ok(r.n+' Aufnahmen lesbar',r.n>=712&&!r.bad.length,r.bad.slice(0,5).join(' '));ok('keine zu kurz',!r.kurz.length,r.kurz.join(' '));ok('Berater über das Spiel erreichbar',r.rat===167,r.rat);console.log('Minuten',(r.s/60).toFixed(0),'Wikinger-Schritte',r.w.join(' '));
ok('Wikinger-Schritte ohne alte Stimme',!r.w.some(k=>/wikinger_k(5|7|9)$/.test(k)));
const c=await p.evaluate(()=>NARR.clip('rat','rat_marschall_nein_01',{vol:.5}).then(x=>!!x).catch(e=>String(e)));ok('Berater-Satz läuft an',c===true,c);
ok('keine Seitenfehler',!errs.length,errs.join('|'));await b.close();process.exit(fail?1:0);})();
