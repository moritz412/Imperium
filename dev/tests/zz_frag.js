// node zz_frag.js <stand> <js-datei>  -> Ausgabe
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1194,height:834}})).newPage();p.setDefaultTimeout(300000);p.on('pageerror',e=>console.log('PAGE',e.message));
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(process.env.HTML||'/home/claude/wt/wirt/dev/imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8772/imperium.html',{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000,polling:500});
const o=await p.evaluate(([j,c])=>{S=JSON.parse(j);window.refresh=()=>{};for(const f of PLAYABLE)if(S.fac[f])applyPeople(f);applyEpochNames();return (0,eval)('(()=>{'+c+'})()');},[fs.readFileSync(process.argv[2],'utf8'),fs.readFileSync(process.argv[3],'utf8')]);
console.log(typeof o==='string'?o:JSON.stringify(o,null,1));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,800));process.exit(1)});
