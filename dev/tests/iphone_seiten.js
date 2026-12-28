// Gemeinsame Seitenliste für iphone_t.js (Handy quer) und ipad_vgl.js (iPad unverändert)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8772;
async function oeffne(b,vp,datei){const ctx=await b.newContext({viewport:vp,hasTouch:true}),p=await ctx.newPage(),err=[];p.setDefaultTimeout(300000);
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Leiste|Szene|Tisch|Hof|Bote|Ambition|Wertung|Handy|Blatt|Krise|Freie|Berühmte/.test(m.text()))err.push(m.text().slice(0,200));});
  await p.addInitScript(()=>{let a=12345;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.__seed=v=>{a=v;};
    try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));localStorage.setItem('imperium.tut','1');}catch(e){}});
  await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(datei||path.join(__dirname,'../imperium.html')),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>{try{return document.getElementById('loading').hidden&&PCENTER.length>100}catch(e){return false}},null,{polling:1000,timeout:300000});await p.waitForTimeout(2500);
  return{ctx,p,err};}
// Spielstand für die Kampagnenseiten
const SPIEL=()=>{window.__seed(7);window.showEvent=()=>{};window.picMsg=()=>{};window.__toast=window.toast;window.toast=()=>{};document.querySelector('#start').hidden=true;newGame('rom');tutI=-1;loadGame(S);closeModal();S.fac.rom.gold=3000;S.turn=20;for(const f of PLAYABLE)if(alive(f))(S.fac.rom.met=S.fac.rom.met||{})[f]=1;S.prov[capitalOf('rom')].lvl=3;$('#top').hidden=false;$('#sheet').hidden=false;UI.sel=null;UI.army=null;UI.mode='idle';refresh();};
const RUHE=()=>{try{SZ.weg();}catch(e){}closeModal();for(const q of['#bote'])document.querySelector(q)&&document.querySelector(q).remove();LTAB=null;UI.sel=null;UI.army=null;UI.mode='idle';refresh();};
const NACHBAR=()=>PLAYABLE.find(f=>f!=='rom'&&f!=='horde'&&alive(f)&&provsOf(f).length&&inContact('rom',f)&&f!==nemF());
// [Name, Vorbereitung, Art]; Art: 's' Startmenü-Teil, 'g' Kampagne
const SEITEN_START=[
 ['start',()=>{}],
 ['start_mehr',()=>{document.querySelector('#stMoreBtn').click();}],
 ['start_volk',()=>{document.querySelector('#stMoreBack').click();document.querySelector('#stMain [data-stgo=stFree]').click();}],
 ['start_gesch',()=>{const z=document.querySelector('#stFree [data-stgo], #start .stbar .btn');if(z)z.click();document.querySelector('#stMain [data-stgo=stStory]').click();}],
 ['frei',()=>{const z=document.querySelector('#stStory .stbar .btn');if(z)z.click();document.querySelector('#freiBtn').click();},9000],
 ['ruhm',()=>{freiZu();showStart&&document.querySelector('#start').hidden&&showStart();document.querySelector('#ruhmBtn').click();},6000],
 ['ruhm_blatt',()=>{const k=document.querySelector('#ruhm .ru-rkarte');k&&k.click();},3000],
 ['schlacht',()=>{const r=document.querySelector('#ruhm');if(r)r.hidden=true;if(document.querySelector('#start').hidden)showStart();document.querySelector('#freiBtn').click();document.querySelector('#frei .fun button').click();},45000],
 ['schlacht_info',()=>{const k=document.querySelector('#esch #karten .karte');k&&(k.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,isPrimary:true,clientX:k.getBoundingClientRect().x+9,clientY:k.getBoundingClientRect().y+9})),k.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1,isPrimary:true,clientX:k.getBoundingClientRect().x+9,clientY:k.getBoundingClientRect().y+9})),k.click());},6000],
];
const SEITEN=[
 ['karte',()=>{}],
 ['heer',()=>{selectArmy(S.armies.find(x=>x.f==='rom').id);}],
 ['profil',()=>{selectArmy(S.armies.find(x=>x.f==='rom').id);document.querySelector('#lst .lbild').click();}],
 ['ort',()=>{selProv(capitalOf('rom'));},2500],
 ['ort_fremd',()=>{selProv([...ADJ[capitalOf('rom')]].find(i=>S.prov[i].owner!=='rom'));}],
 ['ausheben',()=>{S.prov[capitalOf('rom')].rec=2;selProv(capitalOf('rom'));[...document.querySelectorAll('#lst .ls')].find(x=>x.textContent==='Ausheben').click();},2500],
 ['bote',()=>{const c=PROV_DEF[capitalOf('rom')];boteZeigen([{k:'bad',t:`${c.name}: Ein Aufstand droht, die Ordnung ist sehr niedrig. Schick Truppen.`},{k:'warn',t:'Den Heeren fehlt Getreide.'},{k:'good',t:'Die Gelehrten haben die Straßenbaukunst erforscht.'},{k:'good',t:`${c.city}: Der Markt ist fertig.`},{k:'info',t:'Ein Händler zieht durch das Land.'}],null);}],
 ['stadt',()=>{szStadt(capitalOf('rom'),null);},3000],
 ['stadt_fest',()=>{szStadt(capitalOf('rom'),'fest');}],
 ['stadt_einzel',()=>{const v=VQ_SCHALTER;VQ_SCHALTER=false;const q=vtAn;szStadt(capitalOf('rom'),null);VQ_SCHALTER=v;}],
 ['forschung',()=>{openResearch();},4000],
 ['reich',()=>{openOverview();},4000],
 ['reich_ziele',()=>{openOverview('ziel');}],
 ['dip_karte',()=>{openDipHub();},4000],
 ['dip_gewaehlt',()=>{openDipHub();const f=PLAYABLE.find(f=>f!=='rom'&&f!=='horde'&&alive(f)&&provsOf(f).length&&inContact('rom',f));szDip(f);},4000],
 ['dip_wand',()=>{szDipWand();}],
 ['tisch',()=>{openDiplomacy(PLAYABLE.find(f=>f!=='rom'&&f!=='horde'&&alive(f)&&provsOf(f).length&&inContact('rom',f)&&f!==nemF()));},3000],
 ['tisch_wahl',()=>{openDiplomacy(PLAYABLE.find(f=>f!=='rom'&&f!=='horde'&&alive(f)&&provsOf(f).length&&inContact('rom',f)&&f!==nemF()));const b=document.querySelector('#szene [data-tia]');b&&b.click();},3000],
 ['kriegsziel',()=>{openDiplomacy(PLAYABLE.find(f=>f!=='rom'&&f!=='horde'&&alive(f)&&provsOf(f).length&&inContact('rom',f)&&f!==nemF()&&!atWar('rom',f)));const b=[...document.querySelectorAll('#szene [data-vx]')].find(x=>x.textContent==='Krieg erklären');b&&b.click();},3000],
 ['amb_wahl',()=>{delete S.ambi;S.turn=6;S.epochTurn=0;AMBI.anbieten();zeigWahl();},4000],
 ['amb_wertung',()=>{zeigWertung(Object.assign(amSammeln(),{siege:3,bel:1,abw:1,p0:1,kap:{k:'bau'},amb:{k:'land',n:'Neues Land',titel:'Mehrer der Grenzen',done:true,v:4,z:4,u:'Orte dazu'}}),()=>{});},9000],
 ['krise',()=>{S.krEp=null;S.krise=null;S.epochTurn=S.turn-10;krRunde();krOpen();},3000],
 ['hof',()=>{S.krise=null;openHof();},2500],
 ['hof_fam',()=>{openHof('fam');}],['hof_gen',()=>{openHof('gen');}],['hof_pol',()=>{openHof('pol');}],['hof_gov',()=>{openHof('gov');}],['hof_kir',()=>{openHof('kir');}],['hof_ag',()=>{openHof('ag');}],
 ['schatz',()=>{openEconomy();}],
 ['menue',()=>{openMenu();}],
 ['hilfe',()=>{openHelp();}],
];
module.exports={chromium,oeffne,SPIEL,RUHE,SEITEN,SEITEN_START};
