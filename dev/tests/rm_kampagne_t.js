// node -r ./cloud.js rm_kampagne_t.js [html] [port] – Bot spielt die Geschichte „Die Republik“ (Akt I). RUNDEN=56. Hilfsfunktionen aus hn_kampagne_t.js.
const {chromium}=require('playwright');
const FILE=process.argv[2]||require('path').join(__dirname,'..','imperium.html'),PORT=process.argv[3]||'8772';
const LAUFE=+(process.env.HN_LAUFE||1),RUNDEN=+(process.env.RUNDEN||110),SKIP=(process.env.HN_SKIP||'').split(',');
(async()=>{const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:process.env.PW_GPU?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const bef=(n,problem,i='')=>{console.log((problem?'BEFUND ':'ok-kein-Befund ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const info=(n,i)=>console.log('INFO '+n+'  '+JSON.stringify(i));
const fs=require('fs');
const ctx=await b.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|WebGL|GPU stall/.test(m.text()))errs.push('CON '+m.text().slice(0,200));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/cdnjs/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'application/javascript'}));
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\.html$/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
await p.waitForFunction(()=>!document.querySelector('#loading[data-gate]'),null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(1500);
// ---- Hilfsfunktionen in der Seite
await p.evaluate(()=>{
 window.playCine=(o,d)=>{d&&d();};/* Kino (Bilder fehlen ohnehin) überspringen */
 window.errsW=[];const _w=console.warn;console.warn=function(){errsW.push([...arguments].map(x=>x&&x.message||String(x)).join(' ').slice(0,200));_w.apply(console,arguments);};
 window.sl=ms=>new Promise(z=>setTimeout(z,ms));
 window.BOOST=false;window.BOT={ev:[],stuck:[],att:[],wopt:0,prevOwn:null,flips:[]};
 window.setup=()=>{startScenario('republik');try{closeModal();}catch(e){}storyRound();};
 window.gotoStep=i=>{const f=S.player,s=S.story[f];s.i=i;s.t0=S.turn;s.done=false;s.end=false;s.w0=stW(f);s.g=stResolve(f,stCh(f).steps[i].g);return s;};
 window.RU=n=>{const L=[];for(let i=0;i<n;i++)L.push(i%3===2?['spear','socii']:i%7===6?['cav']:['sword','manipel']);return L;};
 window.REGS=new Set(['hisp_ost','hisp_sued','hisp_west','gallien_sued','gallien_mitte','gallien_nord','it_nord','it_mitte','it_sued','inseln','africa','salasser','segusiner','vocontier','helvetier']);
 window.mOpen=()=>{const m=document.querySelector('#modal');return!!m&&!m.hidden;};
 window.mText=()=>mOpen()?document.querySelector('#dialog').innerText.replace(/\s+/g,' ').trim():'';
 window.mBtns=()=>[...document.querySelectorAll('#dialog .actions .btn, #dialog .evopt')].filter(x=>!x.disabled);
 // Ein offenes Fenster beantworten wie ein Spieler: Ereignis = erste Option; sonst Weiter/Verstanden/…; protokolliert Titel, Jahr, Wahl
 window.answer=(tag)=>{if(!mOpen())return null;const d=document.querySelector('#dialog'),t=mText(),h2=(d.querySelector('h2')||{}).innerText||'',sub=(d.querySelector('.sub')||{}).innerText||'',eb=(d.querySelector('.eyebrow')||{}).innerText||'';
  const bs=mBtns();let b=null,why='';
  if(!bs.length){const x=d.querySelector('.dlgx');if(!/Das Zeitalter|Buch des Reiches|Untergang/.test(h2+t))BOT.stuck.push({r:S.turn-S.scen.t0,h2,t:t.slice(0,160)});if(x)x.click();else closeModal();return{h2,none:true};}
  const ev=bs.filter(x=>x.classList.contains('evopt'));
  if(/Wer bleibt in Hispanien/.test(t)){b=bs.find(x=>/Alle ziehen mit/.test(x.textContent));why='alle';}
  else if(/Welchen Weg/.test(t)){b=bs.find(x=>/lange Weg/.test(x.textContent))||ev[0];why='route lang';}
  else if(/Rom angreifen|heimkehren/.test(t)&&/Rom/.test(h2)){b=ev[BOT.wopt]||bs[BOT.wopt];why='wahl'+BOT.wopt;}
  else if(ev.length){b=ev[0];why='erste Option';}
  else{const pref=[/Belagern/,/Weiter|Verstanden|Weiterspielen|Annehmen|Flöße/,/Ablehnen/,/Fortsetzen|Berechnen/];for(const re of pref){b=bs.find(x=>re.test(x.textContent));if(b)break;}if(!b)b=bs.find(x=>x.classList.contains('primary'))||bs[0];why='Standard';}
  BOT.ev.push({r:S.turn-S.scen.t0,y:(sub.match(/(\d{1,4}) (v|n)\. Chr\./)||['',''])[0],eb:eb.replace(/\s+/g,' ').slice(0,30),h2:h2.replace(/\s+/g,' ').slice(0,50),n:bs.length,pick:(b.querySelector('b')||b).textContent.trim().slice(0,30),why,tag:tag||''});
  b.click();return{h2,pick:b.textContent.trim()};};
 window.drain=async(tag,max=60)=>{let n=0;for(let i=0;i<max;i++){await sl(40);if(!mOpen()){if(!busy)break;continue;}answer(tag);n++;await sl(30);}return n;};
 // Runde beenden wie der Knopf: endTurn(), danach alle Fenster beantworten, bis die nächste Runde frei ist
 window.turn=async()=>{const t0=S.turn;for(let k=0;k<4&&S.turn===t0;k++){document.querySelectorAll('.cine').forEach(e=>e.remove());if(S.over)return false;if(!busy)endTurn();for(let j=0;j<400&&(busy||mOpen());j++){if(mOpen())answer('runde');await sl(40);}await sl(30);}
  for(let j=0;j<40&&mOpen();j++){answer('nach');await sl(30);}return S.turn!==t0;};
 window.hero=()=>S.armies.find(x=>x.id===S.scen.hero&&x.units.length&&!x.boat);
 window.men=a=>a?a.units.reduce((s,u)=>s+u.men,0):0;
 window.bfs=(from,okFn)=>{const prev={[from]:-1},q=[from];while(q.length){const c=q.shift();if(c!==from&&okFn(c)){const pa=[];let k=c;while(k!==from){pa.unshift(k);k=prev[k];}return pa;}for(const n of ADJ[c]){if(prev[n]!==undefined||!isAct(n)||isSeaLink(c,n))continue;const o=S.prov[n].owner;if(o==='massilia'||o==='syrakus')continue;prev[n]=c;q.push(n);}}return null;};
 // Angriff wie ein Spieler: orderMove öffnet das Angriffsfenster; Belagern bei Mauern (erste Runde), sonst Berechnen
 window.attack=async(a,pi)=>{const f=S.player;const r0=S.turn;orderMove(a,pi);let res='nichts';for(let g=0;g<30&&!mOpen();g++)await sl(60);
  for(let g=0;g<8;g++){await sl(60);if(!mOpen())break;const t=mText(),bs=mBtns();
   if(/Angriff auf/.test(t)){const bel=bs.find(x=>/Belagern/.test(x.textContent)),ber=bs.find(x=>/Berechnen/.test(x.textContent));
    const sg=S.sieges&&S.sieges[pi]&&S.sieges[pi].f===f;
    const m=/Erst nach (\d+)/.exec(t);BOT.att.push({r:r0-S.scen.t0,pi:PROV_DEF[pi].id,pct:(t.match(/Aussicht[^A-Za-z]*([A-Za-zä ]+)/)||[])[1]||'',sieg:!!m});
    const b=(bel&&!sg&&m)?bel:ber||bel;b.click();res=(b===bel?'belagern':'berechnen');
    for(let j=0;j<300&&(busy||!mOpen());j++){await sl(40);if(mOpen())break;}
    for(let j=0;j<5&&mOpen();j++){answer('kampf');await sl(40);}break;}
   else if(/Krieg|Frieden mit/.test(t)&&bs.find(x=>/Krieg erklären/.test(x.textContent))){bs.find(x=>/Krieg erklären/.test(x.textContent)).click();res='krieg';await sl(80);}
   else{res='nichts';BOT.weg=mText().slice(0,160);answer('weg');}}
  if(res==='nichts'){const o=S.prov[pi].owner;res='nichts ['+(BOT.weg||'')+'| Meldung: '+[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join('/').slice(0,160)+'| '+o+' '+(o?dip(f,o).st:'')+' mp'+a.mp+' '+PROV_DEF[a.p].id+']';BOT.weg='';}
  return res;};
 // Heer zum Ziel: Schritt für Schritt (jeder Hop ist ein Marsch- oder Angriffsbefehl), solange Bewegung übrig ist
 window.stepTo=async(h,path)=>{let hops=0;while(path&&path.length&&h.mp>0&&hops++<7&&!h.hnPass&&h.units.length){const nx=path[0];if(h.p===nx){path.shift();continue;}const o=S.prov[nx].owner,own=o===S.player;
   if(own||passOk(h.f,nx)){const p0=h.p;marchTo(h,nx);for(let j=0;j<6&&mOpen();j++){answer('marsch');await sl(50);}if(h.p===nx){path.shift();continue;}if(h.p===p0&&!h.goal)break;break;}
   if(scenStepI()>=4){let q=9;try{const cx=startAttackCtx(h,nx);q=cx.res.att/Math.max(1,cx.res.def);}catch(e){}if(q<0.9){BOT.wait=(BOT.wait||0)+1;break;}}
   const m0=h.p;await attack(h,nx);if(S.prov[nx].owner===S.player&&h.p!==nx&&h.mp>0){marchTo(h,nx);for(let j=0;j<4&&mOpen();j++){answer('marsch');await sl(50);}}if(h.p===nx){path.shift();continue;}break;}};
});

const D=await p.evaluate(()=>{setup();for(let i=0;i<8;i++)if(mOpen())answer('start');return{ev:BOT.ev.map(e=>e.h2+' > '+e.pick),kon:rmFl().rm_kon&&RM_KON[rmFl().rm_kon.i].n,ruhm:S.scen.ruhm,step:scenStepI(),cand:rmBundCand().map(i=>PROV_DEF[i].id),bar:scenHtml().replace(/<[^>]+>/g,' ')};});
info('Start',D);ok('Bundesgenossen möglich',D.cand.length>0,D.cand);
if(process.env.AB){await p.evaluate(ab=>{const f=S.player;for(const id of['samnium','hirpinien','umbrien','apulien','picenum'].concat(ab>8?['tarent','lukanien','bruttium']:[])){const P=S.prov[PI[id]];S.armies=S.armies.filter(a=>a.p!==PI[id]||a.f===f);P[OWN()]=f;P.gar=12;}const F=rmFl();F.rm_bund=3;F.rm_sen='won';S.scen.ruhm=60;S.fac[f].gold=500;
 S.armies.filter(a=>a.f===f).forEach(a=>{while(a.units.length<9)a.units.push(newUnit(f,a.units.length%2?'spear':'sword',a.units.length%2?'socii':'manipel'));});if(!F.rm_kon)rmGewaehlt(0);gotoStep(ab);stHook(f,ab);stMsg(f,{k:'step'});},+process.env.AB);}
let end=null;
for(let r=1;r<=RUNDEN;r++){
 const o=await p.evaluate(async()=>{const f=S.player,F=rmFl(),acts=[];for(let i=0;i<10&&mOpen();i++){answer('vor');await sl(40);}
  const st=scenStepI();
  for(const c of rmBundCand().sort((a,b)=>(b===PI.messana)-(a===PI.messana)))if(!rmBundWhy(c)&&(st!==9||[PI.messana,PI.bruttium,PI.lukanien].includes(c))){const n=PROV_DEF[c].id;if(rmBund(c)){acts.push('Bund '+n);break;}}
  if(st>=2&&!(S.prov[PI.kampanien].b.strasse>0)&&S.prov[PI.kampanien].owner===f){try{const q=S.prov[PI.kampanien];const rr=startBuild(f,PI.kampanien,'strasse');acts.push('Straße '+rr);}catch(e){acts.push('Bau '+e.message);}}
  if(S.scen.ruhm>120&&rmLegion())acts.push('Legion');
  const L=S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat).sort((a,b)=>b.units.length-a.units.length);
  for(const h of L){if(S.prov[h.p].owner===f)for(const [ro,v] of [['sword','manipel'],['spear','socii'],['sword'],['spear']]){if(S.fac[f].gold<(st===9?330:st===10?300:F.rm_bund<3&&rmBundCand().length?260:140)||h.units.length>=armyMax(f)||S.prov[h.p].rec<=0)break;if(recruit(f,h.p,ro,v))acts.push('rekr');}}
  const kern=['latium','kampanien','sabina'].filter(id=>S.prov[PI[id]].owner!==f);const need=kern.length?kern:st===1?['samnium','hirpinien']:st===4?(['samnium','hirpinien'].every(id=>S.prov[PI[id]].owner===f)?['etrurien','arretium','apulien','daunien','umbrien','picenum','lukanien','bruttium','ariminum']:['samnium','hirpinien']):st===8?['tarent']:st===9?['bruttium','lukanien','messana']:st===12?['messana','lilybaeum']:null;
  if(st===10||st===11){const i=rmHafen();if(i!=null){if(!(S.prov[i].b.port>0))acts.push('Hafen '+startBuild(f,i,'port'));else if((S.fleets||[]).filter(x=>x.f===f).reduce((n,x)=>n+x.n,0)<4&&buildShip(f,i))acts.push('Schiff');}}
  if(st===11){const m=S.fleets.filter(x=>x.f===f).sort((a,b)=>fleetPower(b)-fleetPower(a))[0],e=S.fleets.find(x=>x.f==='karthago'&&Math.hypot(x.x-fleetSeaPos(PI.messana).x,x.z-fleetSeaPos(PI.messana).z)<5);if(m&&e&&fleetPower(m)>fleetPower(e)*.9){const z=navalBattle(m,e);acts.push('Seeschlacht '+JSON.stringify(z&&z.win));}else acts.push('See '+(m?fleetPower(m).toFixed(1):0)+':'+(e?fleetPower(e).toFixed(1):0));}
  const bedr=['latium','kampanien'].map(id=>PI[id]).filter(i=>S.prov[i].owner===f&&[...ADJ[i]].some(n=>S.armies.some(x=>x.p===n&&x.units.length>3&&atWar(f,x.f)))&&!L.some(a=>a.p===i));
  for(const h of L.slice(0,3)){if(bedr.length&&h!==L[0]){const pa=bfs(h.p,i=>i===bedr[0]);if(pa){marchTo(h,bedr[0]);for(let j=0;j<4&&mOpen();j++){answer('m');await sl(40);}acts.push('schützt '+PROV_DEF[bedr[0]].id);bedr.shift();continue;}}if(h.st==='belagern'&&h.sieg!=null&&S.sieges&&S.sieges[h.sieg]){if(S.sieges[h.sieg].t>=siegeNeed(f,h.sieg,h)){const sg=h.sieg;const q=startAttackCtx(h,sg).res;if(q.att/Math.max(1,q.def)>1)acts.push('Sturm '+PROV_DEF[sg].id+' '+await attack(h,sg));else acts.push('belagert '+PROV_DEF[sg].id+' '+(q.att/q.def).toFixed(2));}continue;}
   const sen=S.armies.filter(x=>(x.rmSen||(F.rm_py&&!F.rm_py.ende&&x.id===F.rm_py.id))&&x.units.length).map(x=>x.p);
   let path=(st===3||st===6||st===7)&&!kern.length?bfs(h.p,i=>sen.includes(i)):need?bfs(h.p,i=>need.some(id=>PI[id]===i)&&S.prov[i].owner!==f):null;
   if(!path&&need&&need.includes('messana')&&S.prov[PI.messana].owner!==f){if(h.p===PI.bruttium)path=[PI.messana];else path=bfs(h.p,i=>i===PI.bruttium);}
   if(st===12&&S.prov[PI.messana].owner===f&&S.prov[PI.lilybaeum].owner!==f)path=h.p===PI.messana?[PI.lilybaeum]:h.p===PI.bruttium?[PI.messana,PI.lilybaeum]:(bfs(h.p,i=>i===PI.bruttium)||[]).concat([PI.messana,PI.lilybaeum]);
   if(!path||!path.length){if(need)acts.push('kein Weg ('+['samnium','hirpinien','apulien','tarent','lukanien','bruttium'].filter(k=>S.prov[PI[k]].owner!==f).map(k=>k+':'+S.prov[PI[k]].owner)+')');continue;}
   const nx=path[path.length-1];let q=9;const prev=path.length>1?path[path.length-2]:h.p;
   if(path.length>1){if(S.prov[prev].owner===f){marchTo(h,path.includes(PI.messana)&&h.p!==PI.bruttium&&h.p!==PI.messana?PI.bruttium:prev);for(let j=0;j<4&&mOpen();j++){answer('m');await sl(40);}}else{await stepTo(h,path.slice(0,1));}}
   if(ADJ[h.p].has(nx)&&h.mp>0){try{const c=startAttackCtx(h,nx).res;q=c.att/Math.max(1,c.def);}catch(e){}if(q>1.05){acts.push('Angriff '+PROV_DEF[nx].id+' '+q.toFixed(2)+' '+await attack(h,nx));}else acts.push('warte '+q.toFixed(2));}}
  return acts;});
 await p.evaluate(async()=>{for(let i=0;i<8&&mOpen();i++){answer('na');await sl(40);}});
 const t=await p.evaluate(async()=>await turn());
 const x=await p.evaluate(()=>{const f=S.player,F=rmFl();return{r:S.turn-S.scen.t0,y:S.year,st:scenStepI(),g:Math.round(S.fac[f].gold),ruhm:Math.round(S.scen.ruhm),pr:provsOf(f).length,b:F.rm_bund,ok:F.rm_ok,sen:F.rm_sen,sb:F.rm_py?(rmPyrLoss()*100|0)+'%'+(F.rm_ben||''):(F.rm_b||[]).length,u:S.armies.filter(a=>a.f===f).map(a=>a.units.length).join('+'),res:S.scen.res,why:S.scen.why,rank:S.scen.rank};});
 console.log(`R${x.r} ${-x.y} v | S${x.st} | ${x.g} G | Ruhm ${x.ruhm} | ${x.pr}P ${x.b}B | gehalten ${x.ok} | ${x.sen||''} ${x.sb} | ${x.u} | ${o.join('; ')}`);
 end=x;if(!t){console.log('blockiert');break;}if(x.res)break;}
const ev=await p.evaluate(()=>({n:BOT.ev.map(e=>e.h2),stuck:BOT.stuck,w:errsW.slice(0,6)}));
ok('Konsulwahlen fanden statt',ev.n.filter(x=>/Konsul/.test(x)).length>=3,ev.n.filter(x=>/Konsul/.test(x)).length);
ok('Sentinum erreicht',!!(end&&end.sen),end);ok('Geschichte gewonnen',!!(end&&end.res==='win'),end&&end.st);info('Ereignisse',[...new Set(ev.n)]);info('Warnungen',ev.w);info('Ende',end);
ok('keine Fehler',!errs.length,errs.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1);});
