// node -r ./cloud.js see_kurs_t.js [port] – Seeschlacht: Schiffe kommen am angetippten Punkt an (statt ihn zu umkreisen), und die gezeichnete Kurslinie stimmt mit der Fahrt überein.
const {chromium}=require('playwright');const PORT=process.argv[2]||8772;let g=0,n=0;const ok=(t,k,z)=>{n++;if(k)g++;console.log((k?'PASS ':'FAIL ')+t+'  '+JSON.stringify(z));};
(async()=>{const b=await chromium.launch();await Promise.all([['','Ruderschiffe',90,8],['4','Linienschiffe',170,30]].map(async([ep,art,sek,ab])=>{const p=await b.newPage({viewport:{width:600,height:400}});p.setDefaultTimeout(200000);await p.route(/fonts\.g/,r=>r.abort());
 await p.route(/seeschlacht\.js/,async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text())+';window._bahn=bahn;window._ANK=ANK;window._WIND=WIND;'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/seeschlacht.html?g=niedrig&test&ep=${ep}`);await p.waitForFunction(()=>window.SEE&&SEE.bereit,null,{polling:300});await p.click('#los');
 const o=await p.evaluate(()=>{const S=SEE,o=[];S.KIS[0]=false;const andere=u=>S.U.forEach((v,k)=>{if(v!==u){v.x=v.s?-230:230;v.z=(k%8)*30-105;v.sp=0;v.ord=null;v.kT=999;v.lad=v.lad&&[99,99];}});
  for(const[dx,dz]of[[0,90],[70,40],[60,0],[30,-60],[-70,-20]]){const u=S.U[3];u.x=0;u.z=-70;u.a=_WIND.a;u.sp=1;u.w=0;u.en=null;u.keil=u.zur=0;const c=Math.cos(u.a),s=Math.sin(u.a),X=dx*c+dz*s,Z=-70-dx*s+dz*c;u.ord={art:'fahrt',x:X,z:Z};andere(u);
   const{Q}=_bahn(u,X,Z,_ANK);let m=0,t=0;while(u.ord&&t<240){andere(u);S.rechne(1);t++;m=Math.max(m,Math.min(...Q.map(q=>Math.hypot(q[0]-u.x,q[1]-u.z))));}o.push({ziel:[dx,dz],sek:t,abw:+m.toFixed(1),an:!u.ord});}return o;});
 ok(art+' kommen überall an',o.every(q=>q.an&&q.sek<=sek),o);ok(art+': Kurslinie stimmt mit der Fahrt überein',o.every(q=>q.abw<=ab),o.map(q=>q.abw));await p.close();}));
 console.log(g+'/'+n);await b.close();process.exit(g===n?0:1);})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1);});
