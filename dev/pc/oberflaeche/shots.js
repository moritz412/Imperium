const {chromium}=require('/home/claude/imperium/dev/tests/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const e of (process.argv[2]||'0,4').split(',').map(Number)){const p=await(await b.newContext({viewport:{width:1180,height:820}})).newPage();p.on('pageerror',x=>console.log('ERR',x.message));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'mittel'}));}catch(e){}});await p.route(/cdnjs/,r=>r.fulfill({path:'/home/claude/imperium/dev/tests/node_modules/three/build/three.min.js',contentType:'text/javascript'}));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/imperium\.html/,r=>r.fulfill({body:fs.readFileSync('/home/claude/imperium/dev/imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8772/imperium.html');await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
await p.evaluate(async e=>{if(!e){newGame('rom');loadGame(S);}else{const W=await loadWorlds();window._w=Object.keys(W).join();startWorld(e,(W[e].facs.find(x=>/gallier|rom|germanen/.test(x.f))||W[e].facs[0]).f);}},e);
await p.waitForFunction(()=>window.S!==undefined||typeof S!=='undefined'&&S&&S.prov,null,{timeout:200000}).catch(()=>{});await p.waitForTimeout(25000);
const clear=()=>p.evaluate(()=>{document.querySelectorAll('.cine').forEach(x=>x.remove());try{document.querySelector('#tut').hidden=true;}catch(e){}try{document.querySelector('#start').hidden=true;}catch(e){}window.showEvent=(E,c,n)=>n&&n();try{closeModal();}catch(e){}});
for(let i=0;i<4;i++){await clear();await p.waitForTimeout(600);}
console.log(e,await p.evaluate(()=>S.player+' '+S.epoch+' '+S.turn));
const L=[['prov',()=>{const i=S.prov.findIndex((P,i)=>P.owner===S.player&&i===capitalOf(S.player));UI.sel=i;UI.mode='prov';const c=CAP[i];CAM.tx=c.x;CAM.tz=c.z+1;CAM.d=9;refresh();}],['wirt',()=>openEconomy()],['hof',()=>openHof()],['dip',()=>openDipHub('reiche')],['dipf',()=>openDiplomacy(rivals(S.player).find(x=>knows(x)&&x!=='frei'))],['forsch',()=>openResearch()],['reich',()=>openOverview()],['menu',()=>openMenu()]];
await p.evaluate(()=>{const i=capitalOf(S.player),c=CAP[i];UI.sel=null;UI.mode=null;CAM.tx=c.x+1;CAM.tz=c.z+1;CAM.d=11;refresh();});await p.waitForTimeout(6000);
await p.addStyleTag({content:'body.nackt>*:not(canvas):not(#map):not(#view){visibility:hidden!important}body.nackt canvas{visibility:visible!important}'});
await p.evaluate(()=>document.body.classList.add('nackt'));await p.waitForTimeout(800);await p.screenshot({path:`bare${e}.png`,timeout:120000});await p.evaluate(()=>document.body.classList.remove('nackt'));
if(process.argv[3]==='bare'){await p.close();continue;}
for(const [n,f] of L){try{if(n!=='prov')await clear();await p.evaluate(f);await p.waitForTimeout(6000);}catch(x){console.log(n,x.message.slice(0,100));}await p.waitForTimeout(3000);await p.screenshot({path:`s${e}_${n}.png`,timeout:120000});}
await p.close();}
await b.close();})();
