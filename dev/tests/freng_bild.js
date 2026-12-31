// Bilder Frankreich/England: node -r ./cloud.js freng_bild.js stadt|burg [ep] [volk]  -> /tmp/bild_<art>_<volk><ep>_<ansicht>.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const [art='stadt',ep='2',volks='fr,en']=process.argv.slice(2);
(async()=>{const b=await chromium.launch();for(const v of volks.split(',')){const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',v,e.message));await p.route(/fonts\.g/,r=>r.abort());
  const q=art==='burg'?`gel=plain&klima=gemaessigt&saat=3&burg=2&bsaat=3&art=${v==='en'?'ring':'hoehe'}`:`gel=plain&klima=gemaessigt&mauer=${ep},2,stein,0,sturm&ring=3&orte=1&saat=5`;
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&${q}&bau=${v}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
  await p.addStyleTag({content:'#esch>*:not(canvas),#banner,#oben,#karten,#ordn,#spalte,button{visibility:hidden!important}canvas{visibility:visible!important}'});
  const views=art==='burg'?[['hoch',.5,.62,170,30],['schraeg',.9,.36,105,25],['nah',.35,.3,48,8]]:[['hoch',.5,.85,230,62],['schraeg',.9,.5,105,45],['nah',.25,.42,48,40],['tor',.45,.26,48,0]];
  for(const[n,w,el,d,ein]of views){await p.evaluate(([w,el,d,ein])=>{const S=SCHLACHT,g=S._wa.L.find(q=>!q.k&&(q.ring||0)===0)||S._wa.L.find(q=>q.id===0);S.kamera(Math.atan2(-g.nx,-g.nz)+w,el,d,g.x-g.nx*ein,g.z-g.nz*ein);},[w,el,d,ein]);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_${art}_${v}${ep}_${n}.png`});}
  await p.close();}await b.close();})();
