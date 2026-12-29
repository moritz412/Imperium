// Licht und Farbe (29.12.): feste Vergleichskameras. node -r ./cloud.js licht_paare.js <kameras> <name> [zusatz] [alt-html]
// Bilder: /tmp/bild_licht_<kamera>_<name>.jpg · alt-html (z. B. alt486.html) wird statt der gebauten Schlachtseite geladen
const path=require('path'),{chromium}=require('playwright');const PORT=process.env.PORT||8772,IDS=(process.argv[2]||'feld,abend').split(','),NAME=process.argv[3]||'neu',ZU=process.argv[4]&&process.argv[4]!=='-'?process.argv[4]:'',ALT=process.argv[5];
const u=(s,volk,kultur,rolle,epoche,x,z,extra)=>Object.assign({s,volk,kultur,rolle,epoche,x,z},extra);
const NZ={id:'nz',n:'nz',seiten:['A','B'],text:'',einheiten:[u(0,'england','latein','missile',4,-30,-32),u(0,'england','latein','missile',4,4,-32),u(0,'england','latein','missile',4,38,-32),u(0,'england','latein','cav',4,-64,-40),u(0,'england','latein','art',4,70,-50),
  u(1,'genua','latein','missile',4,-30,32),u(1,'genua','latein','missile',4,4,32),u(1,'genua','latein','missile',4,38,32),u(1,'genua','latein','cav',4,70,40),u(1,'genua','latein','art',4,-60,55)]};
const K={
 ref:{q:'gel=plain&klima=gemaessigt&saat=8&tz=1&wald=.5&acker=.8',cam:[3.45,.58,108,16,-26],kampf:1},
 ref2:{q:'gel=plain&klima=gemaessigt&saat=12&tz=1&wald=.5&acker=.8',cam:[3.45,.58,108,16,-26],kampf:1},
 feld:{q:'gel=plain&klima=gemaessigt&saat=3&tz=1',cam:[2.75,.62,100,0,-34],kampf:1},
 abend:{q:'gel=plain&klima=mittelmeer&saat=4&tz=2',cam:[2.6,.55,100,0,-34],kampf:1},
 wueste:{q:'gel=plain&klima=wueste&saat=3&tz=1',cam:[2.9,.62,105,0,-10]},
 winter:{q:'gel=plain&klima=schnee&saat=6&tz=0&jahr=3',cam:[2.75,.6,105,0,-10]},
 sturm:{q:'gel=plain&klima=mittelmeer&mauer=2,0,stein,0,sturm&ring=3&saat=5&tz=1',cam:[3.14,.62,150,0,10]},
 burg:{q:'gel=plain&klima=gemaessigt&saat=3&burg=2&art=hoehe&bsaat=3&tz=0',burg:1},
 frosch:{q:'gel=plain&klima=mittelmeer&mauer=2,0,stein,0,sturm&ring=3&saat=5&tz=1',cam:[3.14,.06,120,0,10]},
 pulver:{q:'gel=plain&klima=gemaessigt&saat=9&tz=2',cam:[2.2,.45,95,4,0],gefecht:NZ,kampf:2},
 forum:{q:'besuch=rom&stand=gross',besuch:1}};
(async()=>{const b=await chromium.launch();
for(const id of IDS){const k=K[id],p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(240000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('SEITENFEHLER',id,e.message.slice(0,300));});p.on('console',m=>{const t=m.text();if(/WebGL|GL_|shader|THREE\./i.test(t))err.push(t.slice(0,600));});
  await p.route(/fonts\.g/,r=>r.abort());if(ALT)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:path.resolve(__dirname,ALT),contentType:'text/html'}));
  const T=Date.now();
  try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&${k.q}${ZU?'&'+ZU:''}`);
    if(k.besuch)await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none');
    else{await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
      if(k.gefecht){await p.evaluate(g=>SCHLACHT.gefecht(g),k.gefecht);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>0);}
      if(k.kampf)await p.evaluate(n=>{let z=5;Math.random=()=>(z=(z*16807)%2147483647)/2147483647;const S=SCHLACHT;S.kiSeiten(true,true);S.start();const t=n===2?26:16;for(let i=0;i<t*2;i++)S.rechne(.5,1/20);},k.kampf);
      if(k.burg)await p.evaluate(()=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0);S.kamera(Math.atan2(-q.nx,-q.nz)+.6,.42,135,q.x+q.nx*14,q.z+q.nz*14);});
      else await p.evaluate(c=>SCHLACHT.kamera(...c),k.cam);}
    await p.evaluate(()=>{if(window.SCHLACHT&&SCHLACHT.bildFest)SCHLACHT.bildFest();});
    await p.waitForTimeout(k.kampf===2?2500:6000);
    await p.evaluate(()=>{const S=window.SCHLACHT;if(S&&S.regie)S.regieAus();});await p.waitForTimeout(500);
    await p.screenshot({path:`/tmp/bild_licht_${id}_${NAME}.jpg`,type:'jpeg',quality:88,timeout:300000});
    const s=await p.evaluate(()=>{const S=window.SCHLACHT;return S&&S.licht?S.licht:null;}).catch(()=>null);
    console.log('BILD',id,NAME,Math.round((Date.now()-T)/1000)+' s',JSON.stringify(s));
  }catch(e){console.log('FEHLER',id,String(e.message).slice(0,200));}
  if(err.length)console.log('KONSOLE',id,err.slice(0,4).join('\n'));await p.close();}
await b.close();})();
