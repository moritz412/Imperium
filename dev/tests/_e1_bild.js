const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PRE=process.argv[2]||'n',FILE=PRE==='v'?path.join(__dirname,'_alt.html'):path.join(__dirname,'..','imperium.html');
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1194,height:834},hasTouch:true})).newPage();p.setDefaultTimeout(600000);
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
await p.goto('http://localhost:8772/imperium.html',{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(3000);
await p.addStyleTag({content:'#szene,#modal,#dialog,#szene *,#modal *{animation:none!important;transition:none!important}'});
const foto=async(n,ms=1500)=>{await p.waitForTimeout(ms);await p.screenshot({path:`/tmp/bild_${PRE}_${n}.png`});};
const k=async(s,ms=1500)=>{try{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();else console.log('fehlt',s);},s);}catch(e){console.log(e.message);}await p.waitForTimeout(ms);};
const zu=async()=>{await p.evaluate(()=>{try{SZ.weg();}catch(e){}closeModal();UI.mode='idle';UI.sel=null;UI.army=null;LTAB=null;try{navFresh();}catch(e){}refresh();});await p.waitForTimeout(900);};
await k('#stSetBtn');await foto('1_start_einst');await k('#dialog .dlgx');await k('#loadBtn');await foto('2_start_laden');await k('#dialog .dlgx');
if(PRE==='n'){await k('[data-stgo=stFree]');await k('#facGrid .faccard',9000);await foto('2b_volk');await k('#dialog .dlgx');await k('#stBack');}
await p.evaluate(()=>{newGame('rom');loadGame(S);closeModal();window.save=()=>true;window.cloudSave=()=>{};const me=S.player;S.fac[me].gold=6000;for(const x of PLAYABLE)if(x!==me&&S.fac[x]&&S.fac[x].alive&&provsOf(x).length)S.fac[me].met=Object.assign(S.fac[me].met||{},{[x]:1});
  let n=0;const c=capitalOf(me);for(const i of ADJ[c])if(n<3&&S.prov[i].owner==='frei'&&!isSeaLink(c,i)){S.prov[i].owner=me;n++;}try{refreshOwnership();}catch(e){}S.turn=8;refresh();});
await p.waitForTimeout(9000);await zu();await foto('3_karte');
if(PRE==='n'){await p.evaluate(()=>{S.fd={i:0,f:S.player,e:ep(),p:3};refresh();});await foto('3b_faden');}
await k('#lst .lwart',3000);await foto('4_offen');await zu();
await p.evaluate(()=>{selProv(capitalOf(S.player));});await foto('6_stadt',3500);await zu();
await p.evaluate(()=>{S.prov[capitalOf(S.player)].build={k:'walls',t:3};selProv(capitalOf(S.player));});await foto('6b_bau',3000);await p.evaluate(()=>{S.prov[capitalOf(S.player)].build=null;});await zu();
await p.evaluate(()=>{declareWar(S.player,'etrusker');openDiplomacy('etrusker');});await foto('5_tisch',3000);
await p.evaluate(()=>{const d=dip(S.player,'etrusker');d.st='peace';d.warT=0;d.truce=0;d.trade=true;d.tEnd=S.turn+20;d.nap=S.turn+9;d.acc=S.turn+9;SZ.weg();openDiplomacy('etrusker');});await foto('7_tisch_handel',3000);await zu();
if(PRE==='n'){await k('#lst [data-lt="menue"]',2000);await foto('8_menue');await k('[data-mn="set"]',2000);await foto('9_einst_spiel');await zu();}
{
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:400000,polling:1000});await p.waitForTimeout(3000);
  await k('[data-stgo=stStory]',3000);await k('#scenGrid .scencard');await k('[data-los]',12000);
  for(let i=0;i<8;i++)await p.evaluate(()=>{const c=document.querySelector('.cine');if(c)c.remove();try{SZ.weg();}catch(e){}closeModal();});await p.waitForTimeout(3000);
  await p.evaluate(()=>{const c=document.querySelector('.cine');if(c)c.remove();closeModal();openMenu();});await foto('10_gesch_menue',2500);
  await p.evaluate(()=>{closeModal();confirmAct('Belagerung abbrechen?','Der Fortschritt geht verloren.','Abbrechen der Belagerung',()=>{});});await foto('11_gesch_kasten');}
await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
