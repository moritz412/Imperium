// node -r ./cloud.js tex_bild.js <besuch|sturm|trailer|wetter> [hoch|niedrig] – Vergleichsbilder (feste Kameras) samt Zeichenaufrufen, Dreiecken, Texturspeicher. Bilder nach /tmp/bild_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,WAS=process.argv[2]||'besuch',G=process.argv[3]||'hoch',F=process.argv[4]==='alt'?'&foto=0':'';
/* zählt, was an Texturen wirklich zur Grafikkarte geht (Ebene 0; mit Mipmaps mal 4/3); Zeichenpuffer und Puffer für Netze zählen nicht mit */
const HAKEN=`(()=>{const P=WebGL2RenderingContext.prototype,T=new Map(),B=new Map();let n=0;const akt=t=>B.get(t>=34069&&t<=34074?34067:t);
const bind=P.bindTexture;P.bindTexture=function(t,x){B.set(t,x);return bind.call(this,t,x);};const weg=P.deleteTexture;P.deleteTexture=function(x){T.delete(x);return weg.call(this,x);};
const setz=(t,teil,by,mip)=>{const x=akt(t);if(!x)return;let e=T.get(x);if(!e)T.set(x,e={s:{},mip:0});e.s[teil]=by;if(mip)e.mip=1;};
const i2=P.texImage2D;P.texImage2D=function(...a){if(a[1]===0){const q=a.length>=9?[a[3],a[4]]:[a[5].width,a[5].height];setz(a[0],a[0],q[0]*q[1]*4);}return i2.apply(this,a);};
const i3=P.texImage3D;P.texImage3D=function(...a){if(a[1]===0)setz(a[0],a[0],a[3]*a[4]*a[5]*4);return i3.apply(this,a);};
const s2=P.texStorage2D;P.texStorage2D=function(t,l,f,w,h){setz(t,t,w*h*4*(t===34067?6:1),l>1);return s2.apply(this,arguments);};
const s3=P.texStorage3D;P.texStorage3D=function(t,l,f,w,h,d){setz(t,t,w*h*d*4,l>1);return s3.apply(this,arguments);};
const gm=P.generateMipmap;P.generateMipmap=function(t){const e=T.get(akt(t));if(e)e.mip=1;return gm.call(this,t);};
window.__texMB=()=>{let s=0,m=[];for(const e of T.values()){const b=Object.values(e.s).reduce((a,b)=>a+b,0)*(e.mip?4/3:1);s+=b;m.push(b);}return{MB:+(s/1048576).toFixed(1),n:T.size};};})();`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('FEHLER',e.stack);});
p.on('console',m=>{const t=m.text();if(/shader error/i.test(t))err.push('Shader');if(/error|warn/.test(m.type()))console.log('KONSOLE',t.slice(0,400));});await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(HAKEN);
const bild=async n=>{await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n<9?requestAnimationFrame(f):r();requestAnimationFrame(f);}));await p.screenshot({path:`/tmp/bild_${n}${F?'_alt':''}.png`,timeout:180000});
  console.log('Bild',n,JSON.stringify(await p.evaluate(()=>new Promise(res=>{const I=SCHLACHT._gl.info;requestAnimationFrame(()=>{I.autoReset=false;I.reset();requestAnimationFrame(()=>{const o=Object.assign({aufrufe:I.render.calls,dreiecke:I.render.triangles,geometrien:I.memory.geometries,texturen:I.memory.textures},window.__texMB());I.autoReset=true;res(o);});});}))));};
const t0=Date.now();
if(WAS==='trailer'){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&tz=0&g=${G}${F}`);
  await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});
  const st=await p.evaluate(()=>STADTBESUCH.stand),sonne=Math.atan2(.72,.42),ab=w=>Math.abs(Math.atan2(Math.sin(w-sonne),Math.cos(w-sonne)));
  /* Straßen in beide Richtungen: die, die am ehesten zur Sonne schauen */
  const K=st.stra.flatMap(a=>[{a,yaw:Math.PI-a,q:14},{a,yaw:-a,q:52}]).sort((u,v)=>ab(u.yaw)-ab(v.yaw)).slice(0,3);
  for(const[i,k]of K.entries())for(const[j,dq]of[[0,0],[1,14]]){const q=st.PR+k.q+(k.q<30?dq:-dq);
    await p.evaluate(([x,z,yaw])=>{STADTBESUCH.stelle(x,z,yaw);STADTBESUCH.setze({yaw,pitch:.13});},[st.cx+Math.sin(k.a)*q,st.cz-Math.cos(k.a)*q,k.yaw]);await bild(G+'_trailer'+i+j);}}
else if(WAS==='wetter'){for(const we of['regen','schnee','klar']){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&wetter=${we}&g=${G}${F}`);
  await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});
  const st=await p.evaluate(()=>STADTBESUCH.stand);await bild(we+'_start');
  await p.evaluate(()=>STADTBESUCH.zuBau('geist',11,2));await bild(we+'_tempel');
  await p.evaluate(([x,z])=>STADTBESUCH.stelle(x,z,Math.PI),[st.cx+3,st.cz+st.PR*.7]);await bild(we+'_forum');}}
else if(WAS==='besuch'){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=${G}${F}`);
  await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});console.log('geladen s',(Date.now()-t0)/1000);
  const st=await p.evaluate(()=>STADTBESUCH.stand);
  const stelle=(x,z,yaw,h)=>p.evaluate(([x,z,yaw,h])=>{STADTBESUCH.stelle(x,z,yaw);if(h)STADTBESUCH.setze({h});},[x,z,yaw,h]);
  const zu=(q,a,s)=>p.evaluate(([q,a,s])=>STADTBESUCH.zuBau(q,a,s),[q,a,s]);
  await bild(G+'_start');
  for(const[n,q,a,s]of[['curia','curia',14,3],['tempel','geist',11,2],['markt','markt',9,3],['amphi','amphi',20,3]])if(st.info.some(i=>i.q===q)){await zu(q,a,s);await bild(G+'_'+n);}
  await stelle(st.cx+3,st.cz+st.PR*.7,Math.PI);await bild(G+'_forum');
  for(const[n,k,q2,d]of[['gasse',2,22,.45],['gasse2',3,34,.45],['nah',2,22,1.6],['strasse',1,30,0]]){const a=st.stra[k],q=st.PR+q2;await stelle(st.cx+Math.sin(a)*q,st.cz-Math.cos(a)*q,-a+d);await bild(G+'_'+n);}
  for(const h of[.35,.62]){await p.evaluate(h=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz,yaw:Math.PI*.82,h});},h);await bild(G+'_luft'+Math.round(h*100));}}
else{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${G==='hoch'?'hoch':'niedrig'}&gel=plain&klima=gemaessigt&mauer=2,0,stein,0,sturm&ring=4&orte=1&saat=5${F}`);
  await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:1000});console.log('geladen s',(Date.now()-t0)/1000);
  const r=await p.evaluate(()=>SCHLACHT._ri&&{cx:SCHLACHT._ri.cx,cz:SCHLACHT._ri.cz});
  for(const[n,a,el,d,dx,dz]of[['uebersicht',3.14159,.6,170,0,0],['stadt',2.6,.5,70,0,0],['platz',3.6,.75,55,4,6],['nah',2.2,.55,42,-14,10]]){await p.evaluate(([a,el,d,x,z])=>SCHLACHT.kamera(a,el,d,x,z),[a,el,d,r.cx+dx,r.cz+dz]);await p.waitForTimeout(2500);await bild(G+'_sturm_'+n);}}
console.log('Fehler',err.length);await b.close();})();
