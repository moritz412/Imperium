// node -r ./cloud.js form_t.js [port] – Formationen mit Wirkung: übliche Ordnung, Werte, Wechselzeit, nicht im Nahkampf, spätere Epochen unverändert, Zeilen im i-Fenster. Bild: /tmp/bild_form_fenster.png
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||8772;
let ok=0,schlecht=0;const check=(n,c,i)=>{c?ok++:schlecht++;console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const fehler=[];p.on('pageerror',e=>fehler.push(String(e)));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
const laden=E=>p.evaluate(async E=>{const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'f'+Math.random(),n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:E});S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));},E);
const E=(s,o,x,z)=>Object.assign({s,epoche:0,x,z},o),PH={volk:'makedonien',kultur:'griechisch',variante:'phalanx',rolle:'spear',mann:170},HO={volk:'sparta',kultur:'griechisch',variante:'hoplit',rolle:'spear'},
  KE={volk:'arverner',kultur:'keltisch',rolle:'sword'},GE={volk:'sueben',kultur:'germanisch',rolle:'sword'},RO={volk:'rom',kultur:'latein',rolle:'sword'},SP={volk:'makedonien',kultur:'griechisch',variante:'phalanx',rolle:'spear',epoche:3};
await laden([E(0,PH,-60,0),E(0,HO,-30,0),E(0,KE,0,0),E(0,GE,30,0),E(0,RO,60,0),E(0,{volk:'rom',kultur:'latein',rolle:'sword',epoche:3},90,0),E(1,RO,0,120)]);
const o=await p.evaluate(()=>SCHLACHT.units.map(u=>({fo:u.fo,L:SCHLACHT.faehig(u.i).liste.join('+'),v:u.faV,ep:u.ein.epoche})));
check('übliche Ordnung: Phalanx, Hopliten, freier Kampf, Römer ohne',o[0].fo==='sar'&&o[1].fo==='hoplit'&&o[2].fo==='frei'&&o[3].fo==='frei'&&o[4].fo===''&&o[5].fo==='',o.map(q=>q.fo));
check('Kelten: Schildwall, Germanen mit Schwert: Keil',o[2].L==='schildwall'&&o[3].L==='keil',[o[2].L,o[3].L]);
// Wechselzeit
const w=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.start();const r=S.faehigkeit(2,'schildwall'),a=U[2].fa;S.rechne(2,1/20);const m=U[2].fa,t=U[2].faT;S.rechne(3,1/20);const e=U[2].fa,lauf=U[2].faNoRun;
  S.faehigkeit(2,'schildwall');S.rechne(1,1/20);S.faehigkeit(2,'schildwall');S.rechne(6,1/20);return{r,a,m,t,e,lauf,abbruch:U[2].fa};});
check('Wechsel dauert einige Sekunden',w.r===true&&!w.a&&!w.m&&w.t>1&&w.e==='schildwall'&&w.lauf,w);
check('zweites Tippen während des Wechsels bricht ihn ab',w.abbruch==='schildwall',w.abbruch);
// Flanke: der Hinweis kommt beim ersten Flankentreffer (eigenes Gefecht, in kleinen Schritten, damit die Hinweiszeile nicht veraltet)
await laden([E(0,PH,0,0),E(1,RO,14,0)]);
await p.evaluate(()=>{const h=document.querySelector('#hinweis');window.__h=[];new MutationObserver(()=>window.__h.push(h.textContent)).observe(h,{childList:true,characterData:true,subtree:true});SCHLACHT.start();SCHLACHT.angriff(1,0);});
let h='';for(let k=0;k<60&&!h;k++){await p.evaluate(()=>SCHLACHT.rechne(1,1/20));await p.waitForTimeout(150);h=await p.evaluate(()=>window.__h.find(t=>/Flanke/.test(t))||'');}
check('Hinweis beim ersten Flankentreffer auf die Phalanx',/Flanke/.test(h),h);
// nicht im Nahkampf
await laden([E(0,KE,0,0),E(1,RO,0,14)]);
const n=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;S.start();S.faehigkeit(0,'schildwall');S.angriff(1,0);S.rechne(1.5,1/20);let t=0;while(!U[0].engaged&&t++<60)S.rechne(.5,1/20);S.rechne(1,1/20);const fa=U[0].fa,r=S.faehigkeit(0,'schildwall');return{eng:U[0].engaged,fa,r,faT:U[0].faT};});
check('im Nahkampf kein Wechsel, ein laufender Wechsel endet mit dem Kontakt',n.r===false&&!n.fa&&n.faT===0,n);
// spätere Epoche unverändert: sofort, keine Ordnung
await laden([E(0,{volk:'rom',kultur:'latein',rolle:'cav',epoche:3},0,0),E(1,RO,0,120)]);
const s=await p.evaluate(()=>{SCHLACHT.start();const L=SCHLACHT.faehig(0).liste;const r=L.length?SCHLACHT.faehigkeit(0,L[0]):null;return{L,r,fa:SCHLACHT.units[0].fa,fo:SCHLACHT.units[0].fo};});
check('spätere Epoche: Wechsel sofort wie bisher',s.fo==='attacke'&&(!s.L.length||s.fa===s.L[0]),s);
// Geschosse: Schildwall und Schildkröte schützen, Phalanx kaum
const bogen1=async(z,fae,saat)=>{await p.evaluate(()=>{if(!window.__raf){window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;}});await laden([E(0,z,0,0),E(1,{volk:'persien',kultur:'persisch',rolle:'missile',mann:130},0,200)]);return p.evaluate(([fae,saat])=>{let q=saat;Math.random=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const S=SCHLACHT,U=S.units;U[0].f=0;S.start();if(fae)S.faehigkeit(0,fae);S.rechne(7,1/20);S.versetzen(1,0,55);U[1].f=Math.PI;const L=()=>{let l=0;for(let k=0;k<120;k++){const m=S.soldat(k);if(m&&m.unit===0&&m.st<=3)l+=Math.max(0,m.hp);}return l;};const a=L();S.angriff(1,0);S.rechne(60,1/20);return a-L();},[fae,saat]);};
const bogen=async(z,fae)=>{let s=0;for(const q of[99,1234,777,31,4242,5,61,808,2024,13,555,9001])s+=await bogen1(Object.assign({},z,{mann:150}),fae,q);return s/12;};   // Mittel aus 12 Saaten, gleiche Mannzahl
const bp=await bogen(PH),bw=await bogen(KE,'schildwall'),bk=await bogen(RO,'schildkroete');
check('Pfeile treffen die Phalanx deutlich härter als Schildwall und Schildkröte',bp>bw*1.25&&bp>bk*2,[bp,bw,bk].map(v=>+v.toFixed(1)));
// i-Fenster (neu geladen: die Bildschleife steht seit dem Pfeil-Vergleich)
await p.reload();await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await laden([E(0,PH,0,0),E(0,RO,30,0),E(1,RO,0,120)]);
await p.evaluate(()=>{SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(500);
await p.locator('.karte .info').first().click();await p.waitForFunction(()=>document.querySelector('#fenster.an p.fw'),null,{timeout:90000}).catch(()=>0);await p.waitForTimeout(1500);
const f=await p.evaluate(()=>{const e=document.querySelector('#fenster p.fw'),b=document.querySelector('#fenster').getBoundingClientRect();return{t:e&&e.innerText,h:Math.round(b.height),u:Math.round(b.bottom),hoehe:innerHeight};});
check('i-Fenster: Stark gegen / Schwach gegen',/Stark gegen/.test(f.t)&&/Schwach gegen/.test(f.t),f);
check('i-Fenster passt auf den Schirm',f.u<=f.hoehe,f);
await p.screenshot({path:'/tmp/bild_form_fenster.png'});
// Epochen 2–4: übliche Ordnung, Knopf, Zeilen im i-Fenster
const U=(rolle,o)=>Object.assign({volk:'x',kultur:'latein',rolle},o);
const SOLL={2:[[U('spear'),'speer'],[U('spear',{variante:'pikenier'}),'gewalt'],[U('cav'),'haie'],[U('cav',{kultur:'steppe',variante:'mongbog'}),'schwarm'],[U('sword'),''],[U('missile'),'']],
  3:[[U('spear'),'gewalt'],[U('missile'),'linie'],[U('cav'),'attacke'],[U('sword',{volk:'azteken',kultur:'indigen'}),''],[U('missile',{variante:'jaeger'}),'plaenkler'],[U('sword'),'']],
  4:[[U('spear'),'linie'],[U('sword'),'kolonne'],[U('missile',{variante:'jaeger'}),'plaenkler'],[U('cav'),'attacke'],[U('missile'),'linie'],[U('spear',{kultur:'japanisch'}),'']]};
for(const[ep,L]of Object.entries(SOLL)){await laden(L.map(([o],k)=>E(0,Object.assign({},o,{epoche:+ep}),-90+k*30,0)).concat(E(1,Object.assign({},RO,{epoche:+ep}),0,120)));
  const q=await p.evaluate(()=>SCHLACHT.units.slice(0,-1).map(u=>u.fo));check('Epoche '+ep+': übliche Ordnung',q.every((f,k)=>f===L[k][1]),q);}
const fenster=async()=>{await p.evaluate(()=>{SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(400);await p.locator('.karte .info').first().click();
  await p.waitForFunction(()=>document.querySelector('#fenster.an p.fw'),null,{timeout:90000}).catch(()=>0);await p.waitForTimeout(1200);
  return p.evaluate(()=>{const e=document.querySelector('#fenster p.fw'),b=document.querySelector('#fenster').getBoundingClientRect();return{t:e&&e.innerText,u:Math.round(b.bottom),hoehe:innerHeight};});};
for(const[ep,o,name]of[[2,U('spear'),'Speerlinie'],[3,U('spear'),'Pikenhaufen'],[4,U('spear'),'Feuerlinie']]){await laden([E(0,Object.assign({},o,{epoche:ep}),0,0),E(1,Object.assign({},RO,{epoche:ep}),0,120)]);const f=await fenster();
  check('Epoche '+ep+': i-Fenster '+name,(f.t||'').includes(name)&&/Stark gegen/.test(f.t)&&/Schwach gegen/.test(f.t)&&f.u<=f.hoehe,f);await p.screenshot({path:'/tmp/bild_form_e'+ep+'.png'});}
// Schildwall-Knopf der Speere: sofort an (Speerwall), Pfeile treffen ihn härter als die offene Feuerlinie
await laden([E(0,Object.assign({},U('spear'),{epoche:2}),0,0),E(1,Object.assign({},RO,{epoche:2}),0,120)]);
const sw=await p.evaluate(()=>{SCHLACHT.start();const r=SCHLACHT.faehigkeit(0,'schildwall'),u=SCHLACHT.units[0];return{r,fa:u.fa,lauf:u.faNoRun,v:u.faV};});
check('Epoche 2: Speerwall sofort, ohne Laufen, langsamer',sw.r===true&&sw.fa==='schildwall'&&sw.lauf&&sw.v<1,sw);
// Ritter: Keil wird zum Reiterkeil, Zeile im i-Fenster
await laden([E(0,Object.assign({},U('cav'),{epoche:2}),0,0),E(1,Object.assign({},RO,{epoche:2}),0,120)]);
await p.evaluate(()=>{SCHLACHT.start();SCHLACHT.faehigkeit(0,'keil');});const rk=await fenster();check('Epoche 2: Ritter mit Knopf im Reiterkeil',/Reiterkeil/.test(rk.t||''),rk.t);
// Pikeniere: im i-Fenster kein „Schild an Schild“; Grundordnung: Tempo von Anfang an
await laden([E(0,PH,0,0),E(0,HO,30,0),E(1,RO,0,120)]);
const tp=await p.evaluate(()=>SCHLACHT.units.slice(0,2).map(u=>u.faV));check('Tempo der Grundordnung gilt von Anfang an (Sarissen 0,95, Hopliten 0,88)',tp[0]===.95&&tp[1]===.88,tp);
const pk=await fenster();const fh=await p.evaluate(()=>document.querySelector('#fenster p.fh').textContent);check('Pikeniere: „Speerwall“ statt „Schild an Schild“',/Speerwall/.test(fh)&&!/Schild an Schild/.test(fh),fh);
// Flanke: wer in der Seite gefasst wird, kann sich nicht herumdrehen und bleibt überrumpelt
for(const ep of[0,3]){await laden([E(0,Object.assign({},RO,{epoche:ep}),0,0),E(1,Object.assign({},RO,{epoche:ep}),0,30),E(1,Object.assign({},RO,{epoche:ep}),55,0)]);
  const q=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;U[0].f=Math.PI/2;S.start();S.angriff(1,0);let k=0;while(!U[0].engaged&&k++<60)S.rechne(.5,1/20);S.rechne(8,1/20);return{eng:U[0].engaged,flank:U[0].flank,umf:U[0].umf,dreh:+Math.abs(U[0].f-Math.PI/2).toFixed(2),m:[Math.round(U[0].morale),Math.round(U[1].morale)]};});
  check('Epoche '+ep+': Flankenangriff bleibt Flankenangriff',q.umf>1&&q.flank>1&&q.dreh<.3&&q.m[0]<q.m[1],q);}
{await laden([E(0,RO,0,0),E(1,RO,0,42)]);const q=await p.evaluate(()=>{const S=SCHLACHT,U=S.units;U[0].f=Math.PI/2;S.start();S.angriff(1,0);let k=0;while(!U[0].engaged&&k++<80)S.rechne(.5,1/20);S.rechne(3,1/20);return{eng:U[0].engaged,umf:U[0].umf||0,f:+U[0].f.toFixed(2)};});
  check('Ein einzelner Angreifer aus 42 m: die Truppe wendet sich ihm von selbst zu',q.eng&&q.umf<=1&&Math.abs(q.f)<.8,q);}
check('keine Fehler',!fehler.length,fehler.slice(0,3));
console.log(`ERGEBNIS ${ok} ok, ${schlecht} fehlgeschlagen`);await b.close();process.exit(schlecht?1:0);})();
