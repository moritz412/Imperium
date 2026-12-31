// node -r ./cloud.js aufstieg_t.js : Aufstieg eines Orts sichtbar, nichts überdeckt; große Städte der Antike beginnen als Stadt
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');let bad=0;const ok=(n,c,i)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(i!=null?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(600000);
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));localStorage.setItem('imperium.hints','off');}catch(e){}});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${process.env.PORT||8772}/imperium.html`,{timeout:600000}).catch(()=>{});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});await p.waitForTimeout(3000);
const s=await p.evaluate(()=>{window.showEvent=()=>{};window.toast=()=>{};newGame('rom');const r={};for(const k of['latium','karthago','syrakus','attika','alexandria','samnium'])r[k]=lvlOf(PROV_DEF.findIndex(d=>d.id===k));loadGame(S);closeModal();return r;});
ok('Rom, Karthago, Syrakus, Athen, Alexandria beginnen als Stadt',['latium','karthago','syrakus','attika','alexandria'].every(k=>s[k]>=3)&&s.samnium<3,s);
for(const[n,gr,gold]of[['95',95,5000],['100',100,5000],['arm',100,0]]){await p.evaluate(([gr,gold])=>{const pi=capitalOf('rom'),P=S.prov[pi];P.lvl=2;P.gr=gr;S.fac.rom.gold=gold;szStadt(pi);},[gr,gold]);await p.waitForTimeout(2500);
 const m=await p.evaluate(()=>{const R=e=>{const r=e&&e.getBoundingClientRect();return r&&[r.left,r.top,r.right,r.bottom].map(Math.round);},a=R(document.querySelector('#szene .stw')),b=R(document.querySelector('#szene .besk')),k=document.querySelector('#szene .stauf');return{t:document.querySelector('#szene .stw').innerText,a,b,k:k&&!k.disabled,ueber:!!(a&&b&&a[2]>b[0]&&a[0]<b[2]&&a[3]>b[1]+1&&a[1]<b[3])};});
 ok('Kopf bei '+n+': lesbar, nicht vom Knopf „Besuchen“ überdeckt',!m.ueber&&(n==='100'?m.k===true:!m.k),m);await p.screenshot({path:`/tmp/bild_auf_${n}.png`});}
await b.close();process.exit(bad?1:0);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1);});
