// node -r ./cloud.js dip_bild.js – Herrscherbilder in der Diplomatie (Seleukiden, 29.12.): Ausschnitt ansehen
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000});
await p.evaluate(()=>{newGame('rom');loadGame(S);});await p.waitForTimeout(2500);
const L=await p.evaluate(()=>{closeModal();const me=S.player;for(const f of PLAYABLE)if(S.fac[f]&&S.fac[f].alive)S.fac[me].met=Object.assign(S.fac[me].met||{},{[f]:1});return{alle:PLAYABLE.filter(f=>f!==me&&S.fac[f]&&S.fac[f].alive&&knows(f)),sel:!!S.fac.seleukiden};});console.log('REICHE',JSON.stringify(L));
const zeig=async n=>{await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/bild_dip_${n}.png`,timeout:200000});console.log('BILD',n,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.hsp>i img,.dkp img,.aud>img,.vbi>img')].slice(0,40).map(i=>{const r=i.getBoundingClientRect(),h=i.closest('[data-df]');return[h?h.dataset.df:i.parentElement.className,i.src.startsWith('data:')?'data '+i.naturalWidth+'x'+i.naturalHeight:i.src.split('/').pop(),Math.round(r.width)+'x'+Math.round(r.height),getComputedStyle(i).objectPosition];}).filter(x=>/seleu|aud|vbi|dkp/.test(x[0])))));};
await p.evaluate(()=>{DSZ.f='seleukiden';DSZ.s=0;szDipWand();});await p.waitForTimeout(3000);
for(let k=0;k<3;k++){if(await p.$('[data-df="seleukiden"]'))break;const n=await p.$('[data-ds="1"]:not([disabled])');if(!n)break;await n.click();await p.waitForTimeout(1500);}
const s=await p.$('[data-df="seleukiden"]');if(s)await s.click();await zeig('wand');
await p.evaluate(()=>{SZ.weg();audienz('seleukiden');});await zeig('audienz');
await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
