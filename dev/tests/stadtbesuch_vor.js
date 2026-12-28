// Vorher-Bild der Stadtseite (nur zum Ansehen): node -r ./cloud.js stadtbesuch_vor.js
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/imperium.html`).catch(()=>{});
await p.route(/\/dev\/(img|audio|models|snd|saves)\//,r=>r.continue({url:r.request().url().replace('/dev/','/')}));
await p.goto(`http://localhost:${PORT}/dev/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});await p.waitForTimeout(4000);
const r=await p.evaluate(()=>{window.showEvent=()=>{};newGame('rom');loadGame(S);closeModal();const pi=capitalOf('rom');window.__pi=pi;szStadt(pi,null);return{pi,id:PROV_DEF[pi].id,lvl:lvlOf(pi),vq:vqAn()&&vtAn(pi),b:S.prov[pi].b,A:vqVon(pi),lst:lstAn(),ep:ep(),sea:season(),w:wetterVon(pi),ord:provOrder(pi)};});
console.log(JSON.stringify(r));await p.waitForTimeout(5000);await p.screenshot({path:'/tmp/bild_stadtseite.png'});await b.close();})();
