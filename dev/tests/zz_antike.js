// erzeugt /tmp/e1/vor.json: Rom, rund 34 Runden Antike
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const PORT=8772,F='/home/claude/wt/wirt/dev/imperium.html';const N=+process.argv[2]||34;
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1194,height:834}})).newPage();p.setDefaultTimeout(900000);const W=new Set();p.on('pageerror',e=>W.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='warning'&&!/GL|GPU|Audio/.test(m.text()))W.add(m.text().slice(0,160));});
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}let z=77;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
await p.evaluate(()=>{for(const k of['showEvent','picMsg','toast','showModal','cloudSave','loadKit','mapGate','refresh'])window[k]=()=>{};window.save=()=>true;window.requestAnimationFrame=()=>0;newGame('rom');S.diff=1;
 window.zug=()=>{const f=S.player,F=S.fac[f];F.gold=Math.max(F.gold,400);
  const A=TECHS.filter(t=>techAvail(f,t)&&!t.wende&&!t.rep);if(!F.res&&A.length)setResearch(f,A[Math.floor(Math.random()*A.length)].id);
  if(S.turn%2===0&&provsOf(f).length<40){const own=provsOf(f),c=[...new Set(own.flatMap(i=>[...ADJ[i]]))].filter(n=>isAct(n)&&S.prov[n].owner!==f).sort((a,b)=>capDist(f,a)-capDist(f,b));const x=c[0];if(x!=null){const w=S.prov[x].owner;S.armies=S.armies.filter(a=>a.p!==x||a.f===f);const a=S.armies.filter(a=>a.f===f)[0]||createArmy(f,capitalOf(f),['sword','sword','spear','missile','cav'],1);S.sieges[x]={aid:a.id,f,t:S.turn};try{captureBySiege(a,x);}catch(e){console.warn('capt '+e.message);S.prov[x][OWN()]=f;S.prov[x].unrest=1;}}}
  for(const pi of provsOf(f)){if(F.gold<200)break;if(vtAn(pi)&&!S.prov[pi].vb&&!siegeAt(pi)){const V=vqVon(pi);for(const k of['handel','volk','handwerk','krieg','geist','hafen','macht']){try{const ws=VQ[k]&&VQ[k].w?Object.keys(VQ[k].w):[];const w=V[k]?V[k].w:ws[0];if(vtStart(pi,k,w))break;}catch(e){}}}}
  if(S.turn%4===0)F.gold+=600;
  if(!F.gov||Object.keys(F.gov).length<3)for(const r of new Set(provsOf(f).map(i=>PROV_DEF[i].reg)))if(!govOf(f,r))appointGov(f,r,0);
  hofOf(f);for(const o of OKEYS)if(!F.hof[o]&&F.gold>200)appoint(f,o,0);
  for(const a of S.armies.filter(a=>a.f===f))while(a.units.length<6)a.units.push(newUnit(f,['sword','spear','missile','cav'][a.units.length%4]));
  if(S.armies.filter(a=>a.f===f).length<3)createArmy(f,capitalOf(f),['sword','sword','spear','missile','cav'],1);
  };
 window.runde=()=>{zug();PENDING.length=0;const f=S.player;for(const x of PLAYABLE){if(x===f||!alive(x))continue;aiDiplomacy(x);aiFaction(x);}
  for(const x of rivals(f)){const d=dip(f,x);if(d.st==='war'&&x!=='karthago'){d.st='peace';}}PENDING.length=0;newRound();advanceGoals();S.over=false;S.capQ=[];};});
for(let r=1;r<=N;r++){const x=await p.evaluate(()=>{const t=performance.now();try{runde();}catch(e){return e.message+' '+(e.stack||'').split('\n')[1];}return[S.turn,Math.round(S.year),ep(),provsOf('rom').length,Object.keys(S.fac.rom.tech).length,Math.round(S.fac.rom.gold),Math.round(performance.now()-t)];});if(r%5===0||typeof x==='string'||r===N)console.log(r,JSON.stringify(x));if(x[2]>0)break;}
const J=await p.evaluate(()=>{const f='rom';const pi=capitalOf(f);const D=dynOf(f);return{s:JSON.stringify(S),i:{r:D.ruler.n,age:D.ruler.age,h:D.house,law:D.law,V:JSON.stringify(vqVon(pi)),b:S.prov[pi].b,wende:TECH_BY.wende0,ES:(X=>X&&({cond:X.cond,cap:X.cap,nh:X.nh,need:X.need}))(epochState())}};});
fs.writeFileSync('/tmp/e1/vor.json',J.s);console.log(J.s.length,JSON.stringify(J.i));for(const w of W)console.log('!',w);await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
