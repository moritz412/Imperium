// node -r ./cloud.js epoche1_t.js [port] – Weg des Spielers: Rom, rund 32 Runden Antike, echter Epochenwechsel, 20 Runden Völkerwanderung
// Antike und die 20 Runden laufen ohne Fenster (Spieler nachgestellt), der Wechsel selbst über endTurn mit allen Fenstern. Bilder: /tmp/bild_e1_*.png. Umgebung: HTML=andere Seite, NUR=bilder (keine 20 Runden) oder regeln (keine Ansichten), PRE=Vorsilbe
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=process.argv[2]||'8772',F=process.env.HTML||path.join(__dirname,'../imperium.html'),PRE=process.env.PRE||'e1',ALT=!!process.env.HTML;
const R=[];const T0=Date.now();{const _l=console.log;console.log=(...a)=>_l('['+Math.round((Date.now()-T0)/1000)+']',...a);}const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+(typeof i==='string'?i:JSON.stringify(i)):''));};
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1194,height:834},hasTouch:true})).newPage();p.setDefaultTimeout(600000);const err=new Set();
p.on('pageerror',e=>err.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='warning'&&!/GL|GPU|Audio|preload/.test(m.text()))err.add(m.text().slice(0,200));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'mittel'}));}catch(e){}let z=77;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
const bild=async k=>{await p.screenshot({path:`/tmp/bild_${PRE}_${k}.png`});};
await p.evaluate(()=>{
 const N=['showEvent','picMsg','toast','showModal','cloudSave','loadKit','mapGate','refresh','save','requestAnimationFrame'],O={};
 let wart=[];window.stumm=an=>{for(const k of N)if(an){O[k]=window[k];window[k]=k==='requestAnimationFrame'?cb=>{wart.push(cb);return 0;}:()=>0;}else window[k]=O[k];if(!an){const L=[...new Set(wart)];wart=[];for(const cb of L)requestAnimationFrame(cb);}};
 window.zug=()=>{const f=S.player,F=S.fac[f];F.gold=Math.max(F.gold,400);
  const A=TECHS.filter(t=>techAvail(f,t)&&!t.wende&&!t.rep);if(!F.res&&A.length)setResearch(f,A[Math.floor(Math.random()*A.length)].id);
  if(S.turn%2===0&&provsOf(f).length<40){const x=[...new Set(provsOf(f).flatMap(i=>[...ADJ[i]]))].filter(n=>isAct(n)&&S.prov[n].owner!==f).sort((a,b)=>capDist(f,a)-capDist(f,b))[0];if(x!=null){S.armies=S.armies.filter(a=>a.p!==x||a.f===f);const a=S.armies.find(a=>a.f===f)||createArmy(f,capitalOf(f),['sword','sword','spear','missile','cav'],1);S.sieges[x]={aid:a.id,f,t:S.turn};try{captureBySiege(a,x);}catch(e){console.warn('Einnahme '+e.message);}}}
  for(const pi of provsOf(f)){if(F.gold<200)break;if(!vtAn(pi)||S.prov[pi].vb||siegeAt(pi))continue;const V=vqVon(pi);for(const k of['handel','volk','handwerk','heer','geist'])try{const w=V[k]?V[k].w:'';if(vtStart(pi,k,w))break;}catch(e){}}
  if(S.turn%4===0)F.gold+=600;if(Object.keys(govsOf(f)).length<3)for(const r of new Set(provsOf(f).map(i=>PROV_DEF[i].reg)))if(!govOf(f,r))appointGov(f,r,0);
  hofOf(f);for(const o of OKEYS)if(!F.hof[o]&&F.gold>200)appoint(f,o,0);
  const H=S.armies.filter(a=>a.f===f);if(H.length<3)createArmy(f,capitalOf(f),['sword','sword','spear','missile','cav'],1);for(const a of H)while(a.units.length<6)a.units.push(newUnit(f,['sword','spear','missile','cav'][a.units.length%4]));};
 window.runde=()=>{zug();PENDING.length=0;const f=S.player;for(const x of PLAYABLE)if(x!==f&&alive(x)){aiDiplomacy(x);aiFaction(x);}for(const x of rivals(f)){const d=dip(f,x);if(d.st==='war')d.st='peace';}PENDING.length=0;newRound();advanceGoals();S.over=false;S.capQ=[];S.crisisNews=null;};
 window.LOGS=[];{const _a=addLog;addLog=function(t,q){const r=_a.apply(this,arguments);if(q)LOGS.push(S.turn+' '+S.log[S.log.length-1].t);return r;};}});
await p.evaluate(()=>{stumm(true);newGame('rom');S.diff=1;});
for(let r=0;r<32;r++)await p.evaluate(()=>runde());
const vor=await p.evaluate(()=>{const f='rom',D=dynOf(f);window.VOR={hof:Object.keys(S.fac[f].hof).length,gov:Object.values(govsOf(f)).map(g=>g.n),jahr:S.year};S.fac[f].tech.wende0=S.turn;S.thronMsg=null;S.dynQ=null;S.capQ=[];FALL=null;NEWS.length=0;const j=JSON.stringify(S);stumm(false);loadGame(JSON.parse(j));try{RATV.set('on','aus');}catch(e){}return{runde:S.turn,jahr:S.year,herr:D.ruler.n+' '+D.ruler.age,haus:D.house,orte:provsOf(f).length,titel:mainTitle(f),aemter:OKEYS.map(o=>offName(o,f)).join(', ')};});
console.log('Antike',JSON.stringify(vor));await p.waitForTimeout(15000);
const auf=`(()=>{const v=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>50;const m=document.getElementById('modal');return v(m)?document.getElementById('dialog'):SZ.auf?SZ.el:null;})()`;
const sicht=()=>p.evaluate(a=>{const e=(0,eval)(a);return e?{t:e.innerText.replace(/\s+/g,' ').trim().slice(0,700),b:[...e.querySelectorAll('button')].map(x=>x.innerText.replace(/\s+/g,' ').trim().slice(0,50)).filter(Boolean)}:null;},auf);
const klick=()=>p.evaluate(a=>{const e=(0,eval)(a);if(!e)return;const B=[...e.querySelectorAll('button')].filter(x=>!x.disabled&&x.getBoundingClientRect().width>5),x=B.find(b=>b.matches('.evopt,[data-ewv],[data-opt]'))||B.find(b=>/^(Weiter|Die neue|Verstanden|Schließen|OK|Später)/.test(b.innerText.trim()))||B.find(b=>b.classList.contains('primary'))||B[B.length-1];if(x)x.click();else{closeModal();SZ.weg();}},auf);
const fenster=async k=>{let n=0,leer=0,n0=0;const T=[];while(n<16&&leer<(k==='wechsel'?12:4)){const x=await sicht();if(!x||!x.t){leer++;await p.waitForTimeout(1500);if(await p.evaluate(()=>!!document.getElementById('szui'))){leer=0;{if(!T.sz){T.sz=1;await p.waitForTimeout(6000);await bild(k+'_szene');}await p.evaluate(()=>{const e=document.querySelector('#szui .szl button')||document.querySelector('#szui .szw');if(e)e.click();});}}if(++n0>40)break;continue;}leer=0;await p.waitForTimeout(3500);T.push(x);console.log(`  [${k} ${++n}] ${x.t}\n      » ${x.b.join(' | ')}`);await bild(`${k}_${String(n).padStart(2,'0')}`);await klick();await p.waitForTimeout(900);if(k==='wechsel')leer=4;}return T;};
const kino=()=>p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Überspringen ›/.test(b.innerText.trim())&&b.getBoundingClientRect().width>5);if(b)b.click();return!!b;});
const ansichten=async z=>{if(process.env.NUR==='regeln')return;for(let i=0;i<4&&await kino();i++)await p.waitForTimeout(1200);await fenster('kapitel_'+z);
 const V={weit:`focusProv(capitalOf(S.player),30)`,nah:`focusProv(capitalOf(S.player),9)`,hof:`openHof('hof')`,fam:`openHof('fam')`,amt:`openHof('amt')`,stadt:`szStadt(capitalOf(S.player))`,ort:`focusProv(capitalOf(S.player),3.2)`,heer:`szHeer(S.armies.find(a=>a.f===S.player).id)`,reg:`szRegion(PROV_DEF[capitalOf(S.player)].reg)`};
 for(const k in V)if(z!=='c'||/weit|ort|stadt|reg/.test(k))try{await p.evaluate(c=>{try{closeModal();SZ.weg();}catch(e){}UI.sel=null;UI.army=null;refresh();(0,eval)(c);needRender=3;},V[k]);await p.waitForTimeout(3500);await bild(z+'_'+k);console.log('Bild',z,k);}catch(e){console.log('Bild',z,k,e.message.slice(0,100));}
 await p.evaluate(()=>{try{closeModal();SZ.weg();}catch(e){}UI.sel=null;UI.army=null;refresh();});};
await fenster('laden');await ansichten('a');
// ---------- der echte Wechsel ----------
await p.evaluate(()=>{S.epGo=true;LOGS.length=0;});const runde=async()=>{await kino();const t=await p.evaluate(()=>S.turn);await p.evaluate(()=>endTurn());await p.waitForFunction(t=>S.turn>t,t,{timeout:300000,polling:500});};
await runde();const W=await fenster('wechsel');
const nach=await p.evaluate(()=>{const f='rom',D=dynOf(f),V=namenVorrat(f),alleKI=PLAYABLE.filter(x=>x!==f&&alive(x)&&S.fac[x].dyn);return{ep:ep(),jahr:S.year,volk:FACTIONS[f].name,titel:mainTitle(f),staat:staatsform(f),herr:D.ruler.n+' '+D.ruler.age,haus:hausN(D.house),fam:dynPool(D).map(x=>x.n+' '+Math.round(x.age)),
  hof:Object.entries(S.fac[f].hof).map(([o,m])=>offName(o,f)+' '+m.n),hofN:Object.keys(S.fac[f].hof).length,hofV:VOR.hof,gov:Object.values(govsOf(f)).map(g=>g.n),govAlt:Object.values(govsOf(f)).filter(g=>VOR.gov.includes(g.n)).length,passt:namePasst(D.ruler.n,(V.k||[]).concat(V.m,V.f)),
  altHaus:alleKI.filter(x=>{const L=hausListe(x);return L&&!D2(x).pu&&!((HAUS[facPid(x)]||[])[0]||[]).includes(D2(x).house)&&!L.includes(D2(x).house)&&HAUS_ALT(D2(x).house)&&!Object.values(HAUS).some(H=>H.slice(1).some(l=>(l||[]).includes(D2(x).house)));}).map(x=>FACTIONS[x].name+': '+D2(x).house),kapitel:stChapter(f).t+' – '+stChapter(f).txt,ki:alleKI.slice(0,14).map(x=>mainTitle(x)+' '+D2(x).ruler.n+', '+hausN(D2(x).house))};
  function D2(x){return S.fac[x].dyn;}function HAUS_ALT(h){return Object.values(HAUS).some(H=>(H[0]||[]).includes(h));}});
console.log('Nach dem Wechsel',JSON.stringify(nach,null,1));
ok('Epoche 1 erreicht',nach.ep===1);{const w=W.filter(x=>!/^Ereignis /.test(x.t)).length;ok('Fenster beim Wechsel ohne Zufallsereignisse: 3 bis 5',w>=3&&w<=5,w+' von '+W.length);};ok('Herrscher ist Augustus',/^August/.test(nach.titel),nach.titel);ok('Herrschername spätrömisch',nach.passt,nach.herr+', '+nach.haus);
ok('Hofämter bleiben besetzt',nach.hofN>=nach.hofV&&nach.hofV>0,nach.hof);ok('Statthalter sind Nachfolger',nach.govAlt===0&&nach.gov.length>0,nach.gov);ok('Kein Computerreich mit Haus der Antike',!nach.altHaus.length,nach.altHaus);
const kopf=await p.evaluate(()=>{const ERL=new Set(['vm_griechisch_m1','vm_latein_x1','vm_griechisch_x1','gp_e1_1','gp_e0_0','gp_e0_1','hof_statthalter_rom','hof_berater_rom']),f=S.player,n=u=>/#/.test(u)?u.split('#')[1]:/^img\//.test(u)?u.slice(4,-5):(Object.keys(PKU).find(k=>PKU[k]===u)||u.slice(0,40)),B=new Set(),V=[S.fac[f].people];
  for(const v of['rom','westrom','ostrom']){S.fac[f].people=v;applyPeople(f);for(let i=0;i<150;i++){B.add(n(kopfUrl(f,cFull(f,1),i%4,1).u));B.add(n(kopfUrl(f,cGiven(f,'m',1),i%4,1).u));}hofKopfPool().concat(leErsatz()).forEach(x=>B.add(x));
   for(const alt of['hof_statthalter_eu_ma','hof_berater_eu_ma','vm_latein_m1','vm_latein_n1'])B.add(n(hofKopf({n:'Flavius Felix',face:0,e:1,kp:alt+'|1'}).u));}S.fac[f].people=V[0];applyPeople(f);return{alle:[...B],falsch:[...B].filter(x=>!ERL.has(x))};});
ok('Kein Gesicht mit Kleidung nach 700 (Rom, Westrom, Ostrom)',!kopf.falsch.length,kopf);
await ansichten('b');
for(let i=2;i<=3;i++){await runde();await fenster('runde'+i);}
if(process.env.NUR!=='bilder'){await p.evaluate(()=>stumm(true));for(let r=0;r<18;r++)await p.evaluate(()=>runde());
 const E=await p.evaluate(()=>({L:LOGS,n:provsOf('rom').length,lebt:alive('rom')}));for(const t of E.L.filter(t=>!/Erntejahr|Forschung abg|Marktbericht| fertig\.| im Bau\.|wird erneuert/.test(t)))console.log('   '+t.slice(0,260));
 ok('Rom lebt nach 20 Runden',E.lebt,E.n);ok('Meldungen ohne undefined',!E.L.some(t=>/undefined|NaN|\[object/.test(t)));
 ok('Kein Durchbruch aus späterer Zeit',!E.L.some(t=>/Domesday/.test(t)));
 const L=await p.evaluate(()=>{const j=JSON.stringify(S);stumm(false);loadGame(JSON.parse(j));return{t:S.turn,titel:mainTitle('rom')};});ok('Spielstand lädt in Epoche 1',L.t>40,L);await p.waitForTimeout(8000);await ansichten('c');}
ok('Keine Warnungen',![...err].length,[...err].slice(0,8));
console.log(`${R.filter(x=>x).length} von ${R.length} bestanden`);await b.close();process.exit(R.every(x=>x)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,800));process.exit(1);});
