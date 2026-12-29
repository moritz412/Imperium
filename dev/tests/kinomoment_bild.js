// node -r ./cloud.js kinomoment_bild.js <karthago|kreuzzug|napoleon> – je Anlass sechs Bilder (1194×834) nach /tmp/bild_kino_*
const {chromium}=require('playwright');const {lade,angriffe}=require('./kinomoment_hilf');const G=process.argv[2]||'karthago';
(async()=>{const b=await chromium.launch();
const neu=async()=>{const p=await(await b.newContext({viewport:{width:1194,height:834}})).newPage();p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());return p;};
let p=await neu();
const film=async name=>{const k=await p.evaluate(()=>SCHLACHT.kino);const l=k.log[k.log.length-1];
  if(!await p.evaluate(()=>!!SCHLACHT.regie)){console.log(name+': KEIN MOMENT '+JSON.stringify(k.nein.slice(-3)));return false;}
  console.log(name+': '+l.typ+' '+l.shot+' wert '+l.wert);await p.evaluate(()=>SCHLACHT._kinoHalt());await p.addStyleTag({content:'#esch *,#esch{transition:none!important}'});let t=0,n=0;
  for(const z of[.35,.7,1.1,1.6,2.1,2.5]){await p.evaluate(ms=>{let r=ms;while(r>0){takt(Math.min(r,200));r-=200;}},Math.round((z-t)*1000));t=z;await p.screenshot({path:`/tmp/bild_kino_${G}_${name}_${n++}.png`,timeout:120000});}
  await p.evaluate(()=>{SCHLACHT.regieAus();takt(20);});return true;};
const bis=async(sek,max)=>{for(let k=0;k<max;k++){const r=await p.evaluate(([f,s])=>{const S=SCHLACHT;if(S.regie)return 1;eval('('+f+')')();S.rechne(s,1/20);return S.regie?1:S.phase==='schlacht'?0:2;},[angriffe.toString(),sek]);if(r)return r;}return 0;};
await lade(p,'g=mittel&gel=plain&klima=gemaessigt&saat=5',G,3);
await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S._kinoNur('stoss');S.start();});
await bis(.5,240);await film('stoss');
/* Feldherr fällt, mitten im Gefecht */
await p.evaluate(f=>{const S=SCHLACHT;S.regieAus();S._kinoNur('feld');for(let i=0;i<8;i++){eval('('+f+')')();S.rechne(1,1/20);}S._kinoFrei();S.tötefeldherr(1);S.rechne(.8,1/20);if(!S.regie){S._kinoFrei();S.tötefeldherr(0);S.rechne(.8,1/20);}},angriffe.toString());await film('feld');
/* Reiter in den Rücken: frische Schlacht, eigener Reiterverband hinter feindliches Fußvolk */
await p.close();p=await neu();await lade(p,'g=mittel&gel=plain&klima=gemaessigt&saat=5',G,3);
for(let v=0;v<6;v++){const da=await p.evaluate(v=>{const S=SCHLACHT;S.regieAus();if(S.phase==='aufstellung'){S.kiSeiten(false,false);S.start();}S._kinoNur('flanke');S._kinoFrei();const U=S.units,w=u=>u.state!=='geflohen'&&u.state!=='aufgerieben'&&u.state!=='wartet'&&u.state!=='flieht';
  const R=U.filter(u=>!u.side&&w(u)&&u.reit&&!u.fern&&!u.engaged),E=U.filter(u=>u.side&&w(u)&&!u.reit&&!u.art&&!u.fern&&u.strength>24);if(!R.length||!E.length)return false;
  const r=R[v%R.length],e=E[(v*2+1)%E.length],fx=Math.sin(e.f),fz=Math.cos(e.f);S.versetzen(r.i,e.cx-fx*45,e.cz-fz*45);S.angriff(r.i,e.i);for(let k=0;k<60&&!S.regie;k++){S._kinoFrei();S.rechne(.2,1/20);}return !!S.regie;},v);if(da)break;}
await film('flanke');
/* Ende: wieder eine eigene Schlacht */
await p.close();p=await neu();await lade(p,'g=mittel&gel=plain&klima=gemaessigt&saat=5',G,3);
await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S._kinoNur('ende');S.start();});

for(let k=0;k<200;k++){const r=await p.evaluate(f=>{const S=SCHLACHT;eval('('+f+')')();S.rechne(8,1/20);return S.phase;},angriffe.toString());if(r!=='schlacht')break;}
console.log('Phase '+await p.evaluate(()=>SCHLACHT.phase+' '+SCHLACHT.ergebnis));
await p.evaluate(()=>{for(let i=0;i<14&&!SCHLACHT.regie;i++)takt(200);});await film('ende');
/* Tor */
await p.close();p=await neu();await lade(p,'g=mittel&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&orte=1&saat=5',G,5);
await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S._kinoNur('tor');S.start();const tor=S.sturm.q.find(q=>!q.k),L=S.units.filter(u=>!u.side&&!u.art&&!u.fern);L.forEach((u,i)=>{S.versetzen(u.i,tor.x+(i%3-1)*14,tor.z+(tor.z>0?1:-1)*(16+12*(i/3|0)));S.sturmBefehl(u.i,S.sturm.q.indexOf(tor)-3);});S.rechne(3,1/20);S.regieAus();S._kinoFrei();S._wand([[S.sturm.q.indexOf(tor)-3,0]]);S.rechne(.8,1/20);});
await film('tor');
await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
