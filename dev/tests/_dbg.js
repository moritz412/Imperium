const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);
p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300),String(e.stack).slice(0,600)));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CON',m.text().slice(0,300))});
await p.goto('http://localhost:8871/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=5'+(process.argv[2]||'&lager=1,,castrum'),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.waitForTimeout(3000);
console.log(await p.evaluate(process.argv[3]||'({f:typeof SCHLACHT.feldwerk,v:SCHLACHT.feldwerk&&Object.keys(SCHLACHT.feldwerk),k:"feldwerk" in SCHLACHT,g:SCHLACHT.gelaende})'));
if(process.argv[4])await p.screenshot({path:process.argv[4]});await b.close();})();
