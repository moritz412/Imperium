const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,TAG=process.argv[2]||'vorher';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\/imperium\.html$/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../imperium.html','utf8')
 .replace('function grabenBauen(){',()=>'function grabenBauen(){window.__G=WA&&WA.fest.graben&&RI?{a:WA.fest.graben,tor:[...RI.tor].map(i=>RI.pos(i*RI.seg,-11)),q:[.12,.37,.62].map(f=>RI.pos(RI.L*f,-11)),c:[RI.cx,RI.cz]}:{a:WA&&WA.fest.graben};')
 .replace('o=lm(-sg*50,58,11,11);setz(o);',()=>'o=lm(-sg*50,58,11,11);setz(o);window.__PG=[o[0],o[1],o[4]];')}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>typeof ruhmLos==='function'&&document.getElementById('loading').hidden,null,{polling:1000});
await p.evaluate(()=>{ruhmAuf();ruhmLos('handan');});await p.waitForFunction(()=>typeof ESCH!=='undefined'&&ESCH&&ESCH.api&&ESCH.api.phase==='aufstellung',null,{polling:1000});await p.waitForTimeout(15000);
const shot=async(n,o)=>{await p.screenshot(Object.assign({path:`/tmp/bild_h_${TAG}_${n}.png`,timeout:600000},o||{}));console.log('Bild',n);};
await shot('start');await shot('karten',{clip:{x:0,y:640,width:1194,height:194}});
console.log('KARTE',await p.evaluate(()=>{const k=document.querySelector('#esch .karte'),r=k.querySelector('.bild').getBoundingClientRect(),L=document.elementsFromPoint(r.right-14,r.bottom-22).slice(0,6);const st=e=>{const q=e.getBoundingClientRect(),c=getComputedStyle(e);return e.tagName+'.'+(e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' bg='+c.backgroundImage.slice(0,60)+' '+c.backgroundColor};return[...k.querySelectorAll('*')].map(st).join('\n')+'\nPUNKT\n'+L.map(st).join('\n')+'\n'+k.outerHTML.slice(0,1500)}));
const i=await p.evaluate(()=>({G:window.__G,PG:window.__PG}));console.log(JSON.stringify(i));
const cam=async(n,a,el,d,x,z)=>{await p.evaluate(([a,el,d,x,z])=>ESCH.api.kamera(a,el,d,x,z),[a,el,d,x,z]);await p.waitForTimeout(8000);await shot(n);};
if(i.G&&i.G.q){const[cx,cz]=i.G.c;let k=0;for(const q of i.G.q.slice(0,2)){const a=Math.atan2(q[0]-cx,q[1]-cz);await cam('graben'+k++,a,.55,55,q[0],q[1]);}await cam('graben_nah',Math.atan2(i.G.q[2][0]-cx,i.G.q[2][1]-cz)+.6,.35,28,i.G.q[2][0],i.G.q[2][1]);await cam('graben_hoch',0,1.2,230,cx,cz);}
if(i.PG){await cam('pagode',.5,.35,55,i.PG[0],i.PG[1]);await cam('pagode2',i.PG[2]+.3,.45,75,i.PG[0],i.PG[1]);}
console.log('fehler',errs.slice(0,4));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
