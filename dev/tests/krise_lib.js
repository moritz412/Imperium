// Gemeinsames für krise_t.js und krise_mess.js: Spiel laden, Rundenlauf ohne Zeichnen, Fenster automatisch beantworten
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
exports.start=async(o={})=>{const F=process.env.DATEI||path.join(__dirname,'../imperium.html'),PORT=process.env.PORT||'8772',err=[];const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1180,height:820},hasTouch:true})).newPage();p.setDefaultTimeout(300000);
 p.on('pageerror',e=>err.push(e.message.slice(0,250)));p.on('console',m=>{if(m.type()==='warning'&&/Krise|Kette|Ereignisketten|Koalition|Heerzug|Sturm|Glaubenskrieg|Paket 2|Seuche/.test(m.text()))err.push(m.text().slice(0,250));});
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));localStorage.setItem('imperium.tut','1');}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000,polling:500});
 await p.evaluate(()=>{
  window.ECHT={showEvent,showModal,raf:window.requestAnimationFrame,refresh,refreshOwnership,save};
  window.stumm=()=>{window.requestAnimationFrame=()=>0;refresh=()=>{};refreshOwnership=()=>{try{updateTitles();}catch(e){}};save=()=>true;cloudSave=()=>Promise.resolve(false);toast=()=>{};picMsg=(k,t,x,th)=>{th&&th();};gaMelden=d=>d();focusProv=()=>{};
   showModal=(h,B)=>{T.html.push(h);if(!(B||[]).some(Boolean)){ECHT.showModal(h,B);return;}const L=(B||[]).filter(Boolean),b=L.find(x=>x.cls==='primary')||L[L.length-1];if(b&&b.fn)b.fn();};
   showEvent=(E,c,next)=>{const f=S.player,O=E.opts,L=O.map((o,i)=>[o,i]).filter(([o])=>!o.cost||S.fac[f].gold>=o.cost());T.ev.push({id:E.id,t:E.title(c),s:E.text(c),d:O.map(o=>o.label+': '+o.desc(c)),run:S.turn});const w=L.length?(window.WAHL?WAHL(E,L):L[Math.floor(Math.random()*L.length)]):null;if(w){const o=w[0];if(o.cost)S.fac[f].gold-=o.cost();o.fx(f,c);chainPush(f,o.nx,E.ke?c:null);}next();};};
  window.T={html:[],ev:[],err:[]};
  // Saat: gleiche Folge für alle Läufe
  window.saat=n=>{let s=n*2654435761>>>0;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  window.welt=async(e,f)=>{if(!e){newGame(f||'rom');loadGame(S);}else{await loadWorlds();if(!prepWorld(e,f,await wjGet(e)))throw new Error('Welt '+e);finishWorld(e,f);}ECHT_ZU();S.diff=1;S.wsT=null;};
  window.ECHT_ZU=()=>{try{closeModal();}catch(e){}};
  // eine Runde wie endTurn, ohne Bilder; das Spielerreich führt wahlweise die KI
  window.runde=ki=>{const me=S.player;PENDING.length=0;try{for(const f of PLAYABLE)if(S.fac[f]&&alive(f)){if(f!==me)aiDiplomacy(f);if(f!==me||ki)aiFaction(f);}nemesisRound();}catch(e){T.err.push('KI '+e.message+(e.stack||'').split('\n')[1]);}
   for(const n of PENDING.splice(0)){const a=getArmy(n.aid);if(a&&!n.lager&&S.prov[n.ti].owner===me&&ADJ[a.p].has(n.ti))try{battleLog(resolveAttack(a,n.ti));}catch(e){T.err.push('Angriff '+e.message);}}
   for(const q of S.props.splice(0))if(q.type==='peace'&&alive(q.from)&&atWar(q.from,me))makePeace(q.from,me);if(S.nem)S.nem.news=[];S.capQ=[];
   try{newRound();if(typeof kzRunde==="function")kzRunde();advanceGoals();}catch(e){T.err.push('Runde '+e.message+(e.stack||'').split('\n')[1]);}S.over=false;busy=false;S.epochNews=null;let fertig=false;try{runEvents(()=>{fertig=true;});}catch(e){T.err.push('Ereignis '+e.message+(e.stack||'').split('\n')[1]);}// Eigene Fenster anderer Systeme: wie ein Spieler den ersten möglichen Knopf drücken
   for(let k=0;k<25&&!fertig;k++){const B=[...document.querySelectorAll('#dialog button,#szene button')].filter(b=>!b.disabled&&!b.classList.contains('dlgx'));if(!B.length)break;try{B[0].click();}catch(e){T.err.push('Knopf '+e.message);break;}}
   if(!fertig){T.offen=(T.offen||0)+1;(T.wer=T.wer||[]).push(String(T.html[T.html.length-1]).replace(/<[^>]*>/g,' ').trim().slice(0,60));krRunQ(()=>{});}try{closeModal();SZ.auf&&SZ.weg();}catch(e){}return alive(me)&&provsOf(me).length>0;};
 });return{b,p,err};};
