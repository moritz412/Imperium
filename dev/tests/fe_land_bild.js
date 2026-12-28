// node -r ./cloud.js fe_land_bild.js <fall…> – Umland und Städte je Kultur: Sturm (Umland, Stadt) und Gehöft im Feld. Bilder /tmp/bild_fl_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const S='gel=plain&klima=gemaessigt&ring=4&saat=1&g=hoch&mauer=2,2,stein,0,sturm',H='gel=plain&klima=gemaessigt&ring=4&saat=1&g=hoch&mauer=2,0,holz,0,sturm',F='gel=plain&klima=gemaessigt&saat=3&g=hoch&acker=.4';
const FALL={korea:S+'&stil=ostasien_cn&flora=bambus&kultur=koreanisch&breite=37.5&laenge=127',cnn:S+'&stil=ostasien_cn&flora=bambus&kultur=chinesisch&breite=39&laenge=116',cns:S+'&stil=ostasien_cn&flora=bambus&kultur=chinesisch&breite=28&laenge=115',
  kelt:H+'&kultur=keltisch',germ:H+'&kultur=germanisch',slaw:H+'&kultur=slawisch',
  f_korea:F+'&kultur=koreanisch',f_cns:F+'&kultur=chinesisch&breite=28',f_cnn:F+'&kultur=chinesisch&breite=39',f_germ:F+'&kultur=germanisch&dorf=kelt',f_slaw:F+'&kultur=slawisch&dorf=kelt',f_kelt:F+'&kultur=keltisch&dorf=kelt'};
(async()=>{const b=await chromium.launch(),errs=[],VOR=process.env.VOR,WERT=()=>new Promise(res=>{const i=SCHLACHT._gl.info;requestAnimationFrame(()=>{i.autoReset=false;i.reset();requestAnimationFrame(()=>{const o={aufrufe:i.render.calls,dreiecke:i.render.triangles,texturen:i.memory.textures,geometrien:i.memory.geometries};i.autoReset=true;res(o);});});});
 for(const n of process.argv.slice(2)){const p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(n+' '+e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/${VOR?'_vor':'schlacht_spiel'}.html?${FALL[n]}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
  // Zeichenwerte aus fester Sicht (für den Vergleich mit dem Stand davor)
  await p.evaluate(f=>{const r=SCHLACHT._ri;if(f)SCHLACHT.kamera(3.14159,.55,110,-130,52);else SCHLACHT.kamera(3.14159,.6,230,r.cx,r.cz);},n[1]==='_');await p.waitForTimeout(3000);console.log('WERTE',VOR?'vor':'neu',n,JSON.stringify(await p.evaluate(WERT)));if(VOR){await p.close();continue;}
  await p.addStyleTag({content:'body>*:not(canvas){opacity:0!important}'});
  const bild=async(k,a,el,d,x,z)=>{await p.evaluate(([a,el,d,x,z])=>SCHLACHT.kamera(a,el,d,x,z),[a,el,d,x,z]);await p.waitForTimeout(4000);await p.screenshot({path:`/tmp/bild_fl_${n}_${k}.png`});};
  if(n[1]!=='_'){const v=await p.evaluate(()=>SCHLACHT._vorst.map(o=>[o.art,Math.round(o.x),Math.round(o.z)]));const z={};for(const o of v)z[o[0]]=(z[o[0]]||0)+1;console.log(n,'Umland',JSON.stringify(z));
    const H_=v.filter(o=>/hof|langhaus|kelthaus|blockhaus/.test(o[0]));const h=H_.sort((a,c)=>H_.filter(q=>Math.hypot(q[1]-c[1],q[2]-c[2])<35).length-H_.filter(q=>Math.hypot(q[1]-a[1],q[2]-a[2])<35).length)[0];
    if(h){await bild('nah',Math.atan2(h[1],h[2]),.3,38,h[1],h[2]);await bild('weit',Math.atan2(h[1],h[2]),.62,120,h[1],h[2]);}
    if(/korea|cn/.test(n)){const m=await p.evaluate(()=>{const r=SCHLACHT._ri;return[r.cx,r.cz];});await bild('stadt',3.14159,.55,110,m[0],m[1]);}}
  else{const L=await p.evaluate(()=>SCHLACHT.umwelt.liste.filter(q=>Math.abs(q[1])>110&&Math.abs(q[1])<190&&q[2]>-5&&q[2]<80&&q[3]>3.5).map(q=>[q[1],q[2]]));console.log(n,'Gehöft',JSON.stringify(L.slice(0,4)));const h=L[0];if(h)await bild('hof',Math.atan2(-h[0],-h[1]),.22,34,h[0],h[1]);}
  await p.close();}
 console.log('FEHLER',JSON.stringify(errs));await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
