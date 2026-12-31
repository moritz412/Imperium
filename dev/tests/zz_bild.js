// node zz_bild.js <stand> <praefix> [liste]
const {chromium}=require('playwright');const fs=require('fs');const[ST,PR,LI]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1194,height:834},hasTouch:true})).newPage();p.setDefaultTimeout(300000);p.on('pageerror',e=>console.log('PAGE',e.message));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'mittel'}));}catch(e){}});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync('/home/claude/wt/wirt/dev/imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8772/imperium.html',{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000,polling:500});
await p.evaluate(j=>{const s=JSON.parse(j);s.epochNews=null;s.crisisNews=null;s.bookShow=null;try{RATV.set('on','aus');}catch(e){}loadGame(s);},fs.readFileSync(ST,'utf8'));await p.waitForTimeout(14000);
const V={weit:`focusProv(capitalOf(S.player),30)`,nah:`focusProv(capitalOf(S.player),8)`,mittel:`focusProv(capitalOf(S.player),16)`,hof:`openHof('hof')`,fam:`openHof('fam')`,amt:`openHof('amt')`,stadt:`UI.sel=capitalOf(S.player);UI.mode='idle';refresh()`,heer:`{const a=S.armies.find(a=>a.f===S.player);UI.sel=a.p;UI.army=a.id;refresh()}`,reich:`document.querySelector('[data-tab="reich"],#btnReich,[data-m="reich"]').click()`};
for(const k of(LI||'weit,nah,hof,fam,amt,stadt,heer').split(',')){try{await p.evaluate(c=>{try{closeModal();SZ.weg();}catch(e){}UI.sel=null;UI.army=null;(0,eval)(c);needRender=3;},V[k]||k);await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/e1/${PR}_${/^\w+$/.test(k)?k:'x'}.jpg`,quality:80,type:'jpeg'});}catch(e){console.log(k,e.message.slice(0,200));}}
await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1)});
