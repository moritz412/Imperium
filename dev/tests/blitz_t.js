// Blitzen alte (helle) Menüs kurz auf? (Moritz 30.12.)  node -r ./cloud.js blitz_t.js
// Vor jedem Bild wird festgehalten, welche großen Flächen sichtbar und hell sind und ob das alte Kleid (look3, ohne body.neu) an ist.
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,300)));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}
 const B=window.__B={ort:'',L:[],f:0};const hell=e=>{const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.08)return null;const r=e.getBoundingClientRect();if(r.width*r.height<9000||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)return null;
  const m=(c.backgroundColor.match(/[\d.]+/g)||[]).map(Number),a=m.length>3?m[3]:1,l=(m[0]*.3+m[1]*.59+m[2]*.11);let h=a>.4&&l>140;const g=c.backgroundImage;if(!h&&/gradient/.test(g)){const q=[...g.matchAll(/rgba?\(([^)]+)\)/g)].map(x=>x[1].split(',').map(Number)).filter(x=>(x[3]===undefined?1:x[3])>.5);if(q.length&&q.every(x=>x[0]*.3+x[1]*.59+x[2]*.11>150))h=true;}return h?(e.id?'#'+e.id:'.'+(''+e.className).split(' ').join('.'))+' '+Math.round(r.width)+'x'+Math.round(r.height):null;};
 const t=()=>{B.f++;try{const K=document.body.classList,s=[];for(const w of['top','rail','sheet','todo','hint','endMed','modal','szene','lst','start','bui','esch','ruhm','frei','jwCard','ratSay','toast']){const e=document.getElementById(w);if(!e||e.hidden)continue;const h=hell(e);if(h)s.push(h);for(const x of e.querySelectorAll('div,section,button,aside,article')){const y=hell(x);if(y){s.push('#'+w+' '+y);if(s.length>5)break;}}}
  const alt=['top','rail','sheet','todo'].filter(i=>{const e=document.getElementById(i);if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.08&&r.width>0&&r.top<innerHeight&&r.bottom>0;});
  const mo=!document.getElementById('modal').hidden,z={neu:K.contains('neu'),look3:(document.getElementById('look3')||{}).media,alt,mo,hell:s};const k=JSON.stringify(z);if(k!==B.k){B.k=k;B.L.push({t:Math.round(performance.now()),ort:B.ort,...z});}}catch(x){}requestAnimationFrame(t);};
 addEventListener('DOMContentLoaded',()=>requestAnimationFrame(t));});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});await p.waitForTimeout(3000);
const s=async(n,f,ms=2500,arg)=>{await p.evaluate(n=>{__B.ort=n;},n);try{await p.evaluate(f,arg);}catch(e){console.log('SCHRITT',n,e.message.slice(0,160));}await p.waitForTimeout(ms);};
await s('neues Spiel',()=>{newGame('rom');loadGame(S);},6000);await s('Fenster zu',()=>closeModal());
await s('Stadt wählen',()=>selProv(capitalOf('rom')));await s('Stadtseite',()=>openCityView(capitalOf('rom')),4000);await s('Stadtseite zu',()=>SZ.weg());
await s('Heer wählen',()=>{const a=S.armies.find(a=>a.f==='rom');selectArmy(a.id);});await s('Abwahl',()=>{UI.army=null;UI.sel=null;UI.mode='idle';refresh();});
for(const f of['openMenu','openResearch','openHof','openOverview','openSettings','openLoad'])await s(f,f=>{const g=(0,eval)('typeof '+f+'==="function"?'+f+':null');if(!g)throw new Error('fehlt');g();},2500,f),await s(f+' zu',()=>{closeModal();SZ.weg();},1200);
for(let i=0;i<3;i++){await s('Runde '+i,()=>{document.querySelector('#endBtn,#lst [data-lt="ende"]').click();},9000);await s('Rundenfenster zu '+i,()=>{closeModal();},1500);}
await s('laden',()=>{const j=JSON.parse(JSON.stringify(S));loadGame(j);},6000);await s('Fenster zu 2',()=>closeModal());
await s('Startmenü',()=>showStart(),3000);
// Geschichten (Etappe 4): auch dort darf nichts Altes aufblitzen
for(const id of['republik','hannibal','haudenosaunee']){await s(id+' Start',id=>{startScenario(id);storyRound();},7000,id);await s(id+' Fenster zu',()=>closeModal());await s(id+' Stadt wählen',()=>{const c=capitalOf(S.player)??provsOf(S.player)[0];selProv(c);});await s(id+' Heer wählen',()=>{const a=S.armies.find(a=>a.f===S.player);selectArmy(a.id);});await s(id+' Tafel',()=>szHeer(UI.army));await s(id+' Tafel zu',()=>SZ.weg(),1200);
 for(const f of['szGesch','openHof','openOverview','openDipHub','openEconomy','openMenu','openResearch'])await s(id+' '+f,f=>{(0,eval)(f)();},1800,f),await s(id+' '+f+' zu',()=>{closeModal();SZ.weg();},900);
 await s(id+' Runde',()=>{document.querySelector('#lst .luhr').click();},9000);await s(id+' Rundenfenster zu',()=>{closeModal();},1500);}
const L=await p.evaluate(()=>({L:__B.L,f:__B.f}));console.log('BILDER',L.f);for(const x of L.L)console.log(JSON.stringify(x));
ok('neue Leiste war im Spiel an',L.L.some(x=>x.neu&&!x.mo));const da=L.L.filter(x=>x.ort&&(x.alt.length||x.hell.length));ok('kein altes oder helles Menü sichtbar',!da.length,da.slice(0,12));ok('keine Seitenfehler',!err.length,err.slice(0,4));
await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
