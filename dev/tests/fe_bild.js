// node -r ./cloud.js fe_bild.js <jahr> [vor] – Kornfelder: Mannshöhe, Halbtotale, Totale und Kampf im Korn; dazu Zeichenwerte. Bilder /tmp/bild_fe_*.png
// "vor" vergleicht mit dev/proto/_vor.html (vorher anlegen: git show main:dev/proto/schlacht_spiel.html > dev/proto/_vor.html); FELD=x,z setzt dieselbe Stelle
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,JAHR=+(process.argv[2]||1),VOR=process.argv[3]==='vor';
const Q=`gel=plain&klima=mittelmeer&jahr=${JAHR}&acker=.9&wald=.12&saat=5&g=hoch`;
(async()=>{const b=await chromium.launch(),errs=[];
 const p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||/shader|WebGL/i.test(m.text()))errs.push(m.text().slice(0,600));});await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/${VOR?'_vor':'schlacht_spiel'}.html?${Q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 const E=(s,rolle,x,z)=>({s,volk:'rom',kultur:'latein',rolle,epoche:0,x,z});
 // Kornfeld nahe der Mitte: Stelle aus der Feldkarte (Stand neu), für beide Stände fest
 const [fx,fz]=await(async()=>{if(!VOR){const f=await p.evaluate(()=>{let best=null;for(let x=-130;x<=130;x+=4)for(let z=-90;z<=90;z+=4){let n=0;for(let a=-16;a<=16;a+=4)for(let c=-16;c<=16;c+=4){const k=SCHLACHT._korn(x+a,z+c);if(k===1||k===2)n++;}const w=n-Math.hypot(x,z)*.03;if(!best||w>best[0])best=[w,x,z];}return best;});console.log('Feld',JSON.stringify(f));return[f[1],f[2]];}return(process.env.FELD||'0,0').split(',').map(Number);})();
 await p.evaluate(async e=>{const S=SCHLACHT;await S.gefecht({id:'fe',n:'Korn',seiten:['A','B'],text:'',einheiten:e});S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,'halten'));},[E(0,'sword',fx-4,fz-9),E(0,'spear',fx+30,fz-12),E(1,'sword',fx-4,fz+9),E(1,'spear',fx+30,fz+14)]);
 const bild=async(n,a,el,d,x,z,w=3500)=>{await p.evaluate(([a,el,d,x,z])=>SCHLACHT.kamera(a,el,d,x,z),[a,el,d,x,z]);await p.waitForTimeout(w);const s=await p.evaluate(()=>new Promise(res=>{const r=SCHLACHT._gl,i=r.info;requestAnimationFrame(()=>{i.autoReset=false;i.reset();requestAnimationFrame(()=>{const o={aufrufe:i.render.calls,dreiecke:i.render.triangles,texturen:i.memory.textures,geometrien:i.memory.geometries};i.autoReset=true;res(o);});});}));console.log('WERTE',n,JSON.stringify(s));await p.screenshot({path:`/tmp/bild_fe_${VOR?'vor':'neu'}_${JAHR}_${n}.png`});};
 await bild('mann',2.5,.07,13,fx-4,fz-9);
 await bild('halb',2.6,.28,55,fx,fz);
 await bild('total',3.14,.55,230,fx,fz);
 if(!VOR)console.log('KORN',JSON.stringify(await p.evaluate(()=>SCHLACHT.korn)));
 await p.evaluate(()=>{const S=SCHLACHT;S.start();S.units.forEach(u=>S.haltung(u.i,'angreifen'));S.kiSeiten(true,true);});await p.waitForTimeout(100);
 for(let k=0;k<30;k++)await p.evaluate(()=>{SCHLACHT.rechne(1,1/20);for(let i=0;i<6;i++)SCHLACHT._tritt.schritt();});
 await bild('kampf',2.6,.42,42,fx-4,fz,5000);
 console.log('FEHLER',JSON.stringify(errs.slice(0,5)));await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
