const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||'8772';
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(600000);await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
await p.evaluate(async()=>{FREI=1;S=null;await freiWelt(2);});await p.waitForTimeout(3000);
const o=await p.evaluate(()=>{const m={};PROV_DEF.forEach((d,i)=>{if(d.lon>-11&&d.lon<19&&d.lat>36&&(d.lat<46||d.lat>50)&&d.lon<19){const f=S.prov[i].owner,k=burgArt(i)+' '+(f==='frei'?'frei':facPid(f))+(d.lat>50?' N':' S');(m[k]=m[k]||[]).push(d.id);}});return m;});
for(const k in o)console.log('ART',k,o[k].length,o[k].slice(0,8).join(','));await b.close();})();
