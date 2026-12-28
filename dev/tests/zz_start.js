const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:600}});p.setDefaultTimeout(600000);await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:1000});
const dump=()=>{const f=S.player,c={};for(const a of S.armies.filter(a=>a.f===f))for(const u of a.units){const V=u.v&&VARIANTS[u.v];const k=(V?V.name||V.n||u.v:unitName(f,u.r))+(V?' [v:'+u.v+' ep'+V.ep+']':'')+(u.e!=null?' e'+u.e:'');c[k]=(c[k]||0)+1}return{jahr:S.year,ep:ep(),gun:!!S.fac[f].gun,tech:Object.keys(S.fac[f].tech||{}).length,t:c,unit:JSON.stringify((S.armies.find(a=>a.f===f)||{units:[]}).units[0])}};
for(const e of[0,1,2,3,4]){const L=await p.evaluate(async([e,d])=>{window.showEvent=()=>{};window.requestAnimationFrame=()=>0;window.toast=()=>{};const dump=eval('('+d+')'),R=[];
  if(!e){for(const f of['rom','karthago','arverner','aksum','qin']){if(!FACTIONS[f])continue;newGame(f);loadGame(S);R.push([f,dump()])}}else{await loadWorlds();if(!WORLDS_IDX[e])return[];const t=await wjGet(e);for(const x of WORLDS_IDX[e].facs.slice(0,8)){if(!prepWorld(e,x.f,t))return['passt nicht'];finishWorld(e,x.f);R.push([x.f,dump()])}}return R},[e,dump.toString()]);
 for(const r of L)console.log('EP',e,JSON.stringify(r));}
const Z=JSON.parse(fs.readFileSync(__dirname+'/../pc/sprecher/zeilen.json'));const vo=await p.evaluate(()=>{const R=[];for(const sid of['caesar','hannibal']){const C=SCEN[sid].chapter;R.push([sid+'_intro',C.vo||C.txt]);C.steps.forEach((st,i)=>R.push([stVk(sid,st,{i,gen:0})[0]||'-',st.vo||st.txt,st.t]));R.push([sid+'_ende',C.end.vo||C.end.txt])}return R});
for(const[k,t,n]of vo){const z=Z.find(z=>z.id===k);console.log('VO',k,n||'',z?(z.text.trim()===String(t).trim()?'gleich':'ANDERS'):'ohne Aufnahme')}
await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
