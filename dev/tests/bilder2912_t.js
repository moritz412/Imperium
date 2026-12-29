// Bilder vom 29.12. (pk_n1, pk_n2, start_6..9): jeder neue Schlüssel ist auflösbar und wird an der genannten Stelle gefunden.
// Aufruf (Server aus der Repo-Wurzel): node -r ./cloud.js bilder2912_t.js [html] [port]   → Bildschirmfotos /tmp/bild_neu_<gruppe>.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||'8791',ROOT=path.join(__dirname,'..','..');
(async()=>{const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:process.env.PW_GPU?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:1,hasTouch:true,isMobile:true});
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}Math.random0=Math.random;});
await p.route(/cdnjs/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js'),contentType:'application/javascript'}));
await p.route(/fonts\.g/,r=>r.abort());
await p.route(/\.html$/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
let fail=0;const ok=(n,c,i='')=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n+(i?'  '+i:''));};
const shot=async g=>{await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/bild_neu_${g}.png`});};
// Startbilder
for(let i=6;i<=9;i++)ok(`start_${i}`,fs.existsSync(`${ROOT}/img/start_${i}.webp`),'Startmenü, Zufall aus start_1..9');
await p.evaluate(()=>{document.querySelector('#start .start-hero').style.backgroundImage="url('img/start_7.webp')";});await shot('start');
// Alle Paketbilder laden und dekodieren
const keys=await p.evaluate(async()=>{await Promise.all([pkLoad('pk_n1'),pkLoad('pk_n2'),pkLoad('pk_sys')]);const L=[...PKREG.pk_n1,...PKREG.pk_n2],bad=[];
  for(const k of L){const i=new Image();i.src=PKU[k]||'';try{await i.decode();}catch(e){bad.push(k);}}return{L,bad};});
ok(`${keys.L.length} Schlüssel in PKREG, alle dekodierbar`,keys.L.length===98&&!keys.bad.length,keys.bad.join(' '));
// Verwendung je Schlüssel, über dieselben Funktionen wie im Spiel
const res=await p.evaluate(async()=>{window.showEvent0=showEvent;newGame('rom');loadGame(S);closeModal();const out={},me=S.player,ep0=S.epoch;const F=S.fac[me],cul0=F.culO;
  const put=(k,w)=>{(out[k]=out[k]||new Set()).add(w);},isK=(u,k)=>!!u&&u===PKU[k];
  // Familie
  for(const k of PKREG.pk_n1.filter(k=>k.startsWith('fam_'))){const base=k.slice(0,-3),ids=Object.keys(EVIMG).filter(i=>EVIMG[i]===base&&i!==base);
    for(const id of ids)if(isK(heroImg(evKey({id}),1,false),k))put(k,`Familienereignis „${id}“`);
    if(/exil|personalunion/.test(base)&&sysImg(base).includes(PKU[k]))put(k,'Diplomatie/Hof-Rat (sysImg)');}
  // Kulturvarianten
  for(const [cul,g] of [['chinesisch','china'],['indisch','indien']]){F.culO=cul;for(const ev of['heirat','thron','erbstreit','gelehrte','haendler','krank'])if(isK(heroImg('ev_'+ev,1,false),`ev_${ev}_${g}_a1`))put(`ev_${ev}_${g}_a1`,`heroImg('ev_${ev}') in der Antike, Kultur ${cul}`);}
  // Hofseite
  for(const c of['persisch','griechisch','keltisch','indisch']){F.culO=c;const u=hofBg('alt');for(let i=1;i<=4;i++)if(isK(u,`hof_szene_a${i}`))put(`hof_szene_a${i}`,`Hof, Ämter (${c})`);}
  const fb={};F.culO='chinesisch';fb.hof=hofBg('alt')==='alt';S.epoch=2;fb.china=!/china/.test(kulKey('ev_heirat'));F.culO=cul0;
  // Ketten
  for(const h of HIST.filter(h=>h.ke&&/_1$/.test(h.id)))for(let E=0;E<5;E++)if(S.epoch=E,true){const u=heroImg(h.img,1,false);for(const v of['a1','m1','n1','x1']){const k=`${h.imgs[0]}_${v}`;if(isK(u,k))put(k,`Kette „${h.ke}“, erstes Glied`);}}
  // Krisen
  for(let E=0;E<5;E++)if(S.epoch=E,true)for(const a of['sturm','bruch','pest','konf','koal']){for(const [st,r] of [['vor'],['aus'],['aus',0],['aus',2]]){const K={a,e:E,st,r,t0:1};const u=heroImg(krBild(K),1,false);
      for(const k of PKREG.pk_n2)if(k.startsWith('kr_')&&isK(u,k))put(k,r!=null?'Krise, Nachspiel':st==='vor'?`Krise ${a}, Vorzeichen`:`Krise ${a}`);}}
  // Ambitionen und Wertung
  for(let E=0;E<5;E++)if(S.epoch=E,true){for(const d in AMBI.DEF){const u=amBild(AMBI.DEF[d].img,0);for(const k of PKREG.pk_n2)if(k.startsWith('amb_')&&isK(u,k))put(k,`Ambition „${AMBI.DEF[d].n}“`);}
    const w=amBild('amb_wahl|ev_thron',E);for(const k of PKREG.pk_n2)if(k.startsWith('amb_wahl')&&isK(w,k))put(k,'Ambition wählen, Hintergrund');
    for(const v of['a1','m1','n1'])if(isK(amWertBg(E),'amb_wertung_'+v))put('amb_wertung_'+v,'Wertungsblatt');}
  S.epoch=0;fb.wahlA=amBild('amb_wahl|ev_thron',0)===heroImg('ev_thron',0,true);fb.wertA=amWertBg(0)==='img/ep_0.webp';
  for(const z of RUHM)if(z.bild.startsWith('ruhm_')&&isK(ruhmBild(z.bild),z.bild))put(z.bild,`Berühmte Schlachten „${z.n}“`);
  S.epoch=ep0;for(const k in out)out[k]=[...out[k]];return{out,fb};});
const ohne=[];for(const k of keys.L){const w=res.out[k];if(w)console.log(`     ${k}: ${w.join('; ')}`);else ohne.push(k);}
// Diese zwei hatten schon vorher kein Fenster (nur Meldungen im Protokoll)
ok('jeder neue Schlüssel hat eine Stelle',ohne.every(k=>/^fam_(geisel|verlobung)_a1$/.test(k)),'ohne Stelle: '+(ohne.join(' ')||'keiner'));
ok('Rückfälle',Object.values(res.fb).every(Boolean),JSON.stringify(res.fb));
// Bildschirmfotos aus echten Fenstern
const fen=async(g,fn)=>{try{await p.evaluate(fn);await shot(g);}catch(e){ok('Foto '+g,false,e.message);}await p.evaluate(()=>{try{SZ.weg();}catch(e){}try{closeModal();}catch(e){}try{document.querySelector('#ruhm')&&(document.querySelector('#ruhm').hidden=true);}catch(e){}});await p.waitForTimeout(500);};
await p.evaluate(()=>{const s=document.getElementById('start');if(s)s.hidden=true;});
await fen('fam',()=>{const h=HIST.find(x=>x.id==='enkel')||{id:'enkel'};showModal(`${heroHtml(evKey(h),1,true)}<h2>Der erste Enkel</h2>`,[{label:'Weiter'}]);});
await fen('ev',()=>{S.fac[S.player].culO='chinesisch';showModal(`${heroHtml('ev_heirat',1,true)}<h2>Heirat (China)</h2>`,[{label:'Weiter'}]);});
await fen('hof',()=>{S.fac[S.player].culO='persisch';openHof();});
await fen('ke',()=>{delete S.fac[S.player].culO;const h=HIST.find(x=>x.id==='ke_stadt_1');window.showEvent0(h,{pi:capitalOf(S.player)},()=>{});});
await fen('kr',()=>{S.krise={a:'bruch',e:0,st:'vor',t0:S.turn,due:S.turn+5,v:[],n:'Gaius',ps:[capitalOf(S.player)]};krOpen();});
await fen('amb',()=>{const d=AMBI.DEF;showModal(`${heroHtml('amb_bauen',0,true)}<h2>${d.bau.n}</h2>`,[{label:'Weiter'}]);});
await fen('ruhm',()=>ruhmAuf());
ok('Keine Seitenfehler',!errs.length,errs.slice(0,4).join(' | '));
console.log(fail?`BILDER ${fail} FAIL`:'BILDER OK');await b.close();process.exit(fail?1:0);})();
