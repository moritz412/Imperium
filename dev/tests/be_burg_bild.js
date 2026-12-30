// node -r ./cloud.js be_burg_bild.js <marke> [arten] – Ecktürme, Halsgraben und Schattenseite der Burgen: /tmp/bild_<marke>_<art>_<ansicht>.jpg
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,M=process.argv[2]||'vor';
(async()=>{const b=await chromium.launch();for(const art of(process.argv[3]||'castello,hoehe').split(',')){const p=await b.newPage({viewport:{width:1000,height:700}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.G||'mittel'}&gel=plain&klima=${art==='hoehe'?'gemaessigt':'mittelmeer'}&saat=3&burg=2&art=${art}&bsaat=3`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await p.addStyleTag({content:'#esch>*:not(canvas),#banner,#oben,#karten,#ordn,#spalte{visibility:hidden!important}canvas{visibility:visible!important}'});
const V=await p.evaluate(()=>{const BU=SCHLACHT._bu,P=BU.P,w=(x,z)=>BU.toW(x,z),yaw=(a,c)=>Math.atan2(-(c[0]-a[0]),-(c[1]-a[1])),V=[];const mi=w(-30,0),G=P.graben.x;
  const q=SCHLACHT._wa.L.find(q=>!q.k&&q.ring===0),vy=Math.atan2(-q.nx,-q.nz);V.push(['vorn',vy+.5,.3,120,q.x+q.nx*22,q.z+q.nz*22],['seite',vy+1.7,.28,120,q.x+q.nx*22,q.z+q.nz*22],['hinten',vy+3.4,.3,130,mi[0],mi[1]]);
  const a=w(G,12);V.push(['graben',yaw(a,w(G,40))+.25,.5,46,a[0],a[1]],['graben2',yaw(a,w(G+20,30)),.75,60,a[0],a[1]]);
  const T=P.tuerme.filter(t=>t.form==='eck'||t.form==='rund').map(t=>({t,p:w(t.x,t.z)}));for(const{t,p}of T)V.push(['turm_'+t.id,yaw(mi,p)+Math.PI+.35,.1,30,p[0],p[1]]);
  for(const z of[-16,-6,8,24]){const c=w(G-4,z),d=w(G+4,z);V.push(['rand_'+z,yaw(a,w(G,40))+1.2,.6,24,c[0],c[1]],['rand2_'+z,yaw(a,w(G,40))-1.2,.45,26,d[0],d[1]]);}
  return{V,T:P.tuerme.map(t=>[t.id||'',t.form,Math.round(t.x),Math.round(t.z),t.boden])};});
console.log(art,JSON.stringify(V.T));
for(const[n,w,el,d,x,z]of V.V.filter(v=>new RegExp(process.env.NUR||'.').test(v[0]))){await p.evaluate(a=>SCHLACHT.kamera(...a),[w,el,d,x,z]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_${M}_${art}_${n}.jpg`,type:'jpeg',quality:85});}
await p.close();}await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,400));process.exit(1);});
