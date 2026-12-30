// node -r ./cloud.js be_hof_bild.js <marke> – Lehmhäuser bei Gaugamela (Testseite): jedes Haus von vorn und von hinten: /tmp/bild_<marke>_<teil>_<seite>.jpg
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,M=process.argv[2]||'vor';
const E=(s,volk,kultur,rolle,x,z)=>({s,volk,kultur,rolle,epoche:0,x,z});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=wueste`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
await p.evaluate(g=>{SCHLACHT.neu();return SCHLACHT.gefecht({id:'gaugamela',n:'Gaugamela',seiten:['A','B'],text:'',einheiten:g});},[E(0,'makedonien','griechisch','spear',0,-40),E(1,'persien','persisch','spear',0,60)]);
await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length===2);await p.waitForTimeout(1500);
await p.addStyleTag({content:'#esch>*:not(canvas),#banner,#oben,#karten,#ordn,#spalte{visibility:hidden!important}canvas{visibility:visible!important}'});
const T=await p.evaluate(()=>{const UMW=SCHLACHT._szene.UMW,out=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3();for(const n of['haus_mittelmeer','schuppen']){const w=UMW[n];if(!w)continue;for(let i=0;i<Math.min(2,w.m.count);i++){w.m.getMatrixAt(i,m);m.decompose(v,q,s);const e=new THREE.Euler().setFromQuaternion(q,'YXZ');out.push([n+i,v.x,v.z,e.y]);}}return out;});
console.log(JSON.stringify(T));
for(const[n,x,z,r]of T)for(const[s,y]of[['vorn',r+Math.PI+.35],['hinten',r+.35]]){await p.evaluate(a=>SCHLACHT.kamera(...a),[y,.22,n.startsWith('haus')?19:14,x,z]);await p.waitForTimeout(4000);await p.screenshot({path:`/tmp/bild_${M}_${n}_${s}.jpg`,type:'jpeg',quality:85});}
await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,400));process.exit(1);});
