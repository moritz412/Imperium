// Republik ohne Thronfolge (Frankreich 1792) und Gemahlin in China mit eigenem Familiennamen. node -r ./cloud.js republik_t.js [html] [port]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||'8772';
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i===undefined?'':'  '+JSON.stringify(i).slice(0,900)));};
(async()=>{const b=await chromium.launch(),errs=[];const p=await(await b.newContext({viewport:{width:1180,height:820},hasTouch:true})).newPage();p.setDefaultTimeout(110000);p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:500});
 await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};window.playCine=(c,cb)=>cb&&cb();});
 const welt=(e,f)=>p.evaluate(async([e,f])=>{const W=await loadWorlds(),x=W[e].facs.find(q=>q.pid===f||q.f===f),S0=S;if(!x)throw new Error('Volk fehlt '+f);startWorld(e,x.f);for(let k=0;k<400&&(S===S0||ep()!==e);k++)await new Promise(r=>setTimeout(r,100));return x.f;},[e,f]);
 await welt(4,'frankrep');
 let r=await p.evaluate(()=>{const f=S.player,D=dynOf(f),o={rep:istRep(f),erbe:dynHeir(f),gesetz:LAWS[lawOf(f)].n,titel:mainTitle(f),opts:lawOpts(f).length,warum:lawWhy(f)};
   D.kids=[orName(newPerson('m',20),f)];const kind=D.kids[0].n,alt=D.ruler.n,haus=D.house;S.thronMsg=null;succeed(f,'tod');const D2=dynOf(f);
   Object.assign(o,{alt,neu:D2.ruler.n,kind,haus,haus2:D2.house,krise:JSON.stringify(S.fac[f].mods||[]).includes('krise'),msg:S.thronMsg&&S.thronMsg.rep,pret:!!D2.pret,alter:D2.ruler.age});
   S.fac[f].emp=1;o.kaiser=[istRep(f),LAWS[lawOf(f)].n,mainTitle(f)];delete S.fac[f].emp;o.zurueck=lawOf(f);return o;});
 ok('Republik: kein Erbe, eigene Staatsform, nicht änderbar',r.rep&&!r.erbe&&r.gesetz==='Republik'&&r.opts===0&&/Republik/.test(r.warum),r);
 ok('Nach dem Tod wird gewählt, kein Kind folgt, keine Krise',r.neu!==r.alt&&r.neu!==r.kind&&!r.krise&&!r.pret&&r.msg&&r.alter>=34,[r.alt,r.neu,r.kind]);
 ok('Titel ohne König; nach der Kaiserkrönung gilt wieder die Erbfolge',!/König/.test(r.titel)&&!r.kaiser[0]&&r.kaiser[1]!=='Republik'&&r.zurueck==='rep',[r.titel,r.kaiser]);
 r=await p.evaluate(()=>{const o=[];for(const f in S.fac)if(f!=='horde'&&S.fac[f].alive)if(istRep(f))o.push(facPid(f)+': '+mainTitle(f));return o;});ok('Andere Republiken',r.length>0,r);
 await p.waitForTimeout(2000);await p.evaluate(()=>{closeModal();try{szHof2('fam');}catch(e){openHof('fam');}});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/bild_republik.png'});
 const t=await p.evaluate(()=>document.body.innerText);ok('Familienseite spricht von der Republik, nicht vom Thron',/Republik: Niemand erbt/.test(t)&&!/droht eine Thronfolgekrise/.test(t));
 for(const[e,f]of[[2,'song'],[3,'ming']]){await welt(e,f);
  r=await p.evaluate(()=>{const f=S.player,bad=[];let n=0;for(let k=0;k<60;k++){const D=dynOf(f);D.house=k%2?rnd1x(CUL_HOUSES.chinesisch):neuesHaus(f,D.house);if(!D.ruler.sp)marry(f);dynOf(f);const s=asiaSur(f,'chinesisch'),q=dynOf(f).ruler.sp;if(!q||!s)continue;n++;if(q.n.startsWith(s+' '))bad.push([D.house,q.n]);}return{n,bad};}).catch(e=>({f:e.message.slice(0,300)}));
  ok(f+': Gemahlin trägt nach Hauswechsel nie den Namen des Herrscherhauses',r.n>20&&!r.bad.length,r);}
 ok('Keine Fehler',!errs.length,errs.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
