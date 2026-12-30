// node -r ./cloud.js burgbild_t.js [marke] [port] – Grafik der Burgschlacht (30.12.): feste Blicke (wie auf den iPad-Bildern), feste Saat, iPad-Kennung (Dichte 2, KNAPP).
// G=niedrig|mittel|hoch (Grafikstufe; Moritz' iPad lief mit niedrig)  MANN=1 Nahblicke von vorn  ART=hoehe,ring,castello  STUFE=2,1  BLICKE=name,…  DPR=2  UI=1 (Oberfläche mit)  EXTRA=&… (Adresszusatz). Bilder: /tmp/bild_bb_<marke>_<art><stufe>_<blick>.png
// Rechnerisch: Schlachtboden und Gelände der Burg liegen an der Naht gleich hoch (< 0,05 m), keine Lücke, kein doppelter Boden.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const M=process.argv[2]||'n',PORT=process.argv[3]||process.env.PORT||'8772';
const ARTEN=(process.env.ART||'hoehe').split(','),STUFEN=(process.env.STUFE||'2').split(',').map(Number),NUR=process.env.BLICKE?process.env.BLICKE.split(','):null,DPR=+(process.env.DPR||2);
/* [Name, Punkt bx (ab Graben GX) und bz, Blickwinkel gegen das äußere Tor, Höhenwinkel, Abstand] */
const BLICKE=[['uebergang',-4,0,.55,.62,95],['feld',10,0,0,.5,230],['blide',-14,0,.05,.85,100],['klumpen',-2,2,-.85,.72,62],['drinnen',-30,0,.95,.5,150],['naht',16,-10,.9,.6,60],['fels',-20,-30,1.7,.32,80],['kante',60,-55,.5,.55,120],['hof',-8,0,.25,.34,11],['brueckel',2,7,.35,.75,34],['brueckeo',0,0,1.35,.6,34],['brueckew',0,0,-1.35,.6,34],['fussl',-14,-22,.55,.75,48],['fussr',-14,22,-.55,.75,48]];
let fehler=0;const ok=(n,c,i='')=>{if(!c)fehler++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),errs=[];
for(const art of ARTEN)for(const stufe of STUFEN){const c=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:DPR}),p=await c.newPage();p.setDefaultTimeout(900000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/WebGLProgram|shader error/i.test(m.text()))errs.push('SHADER '+m.text().slice(0,900));});await p.route(/fonts\.g/,r=>r.abort());
 await p.addInitScript(()=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'});
  let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const q=[],echt=window.requestAnimationFrame.bind(window);let t=0;window.__man=false;
  window.requestAnimationFrame=f=>window.__man?(q.push(f),q.length):echt(f);window.__schritt=(n,ms)=>{if(!t)t=performance.now();for(let i=0;i<n;i++){t+=ms;q.splice(0).forEach(f=>f(t));}};});
 await p.route(/schlacht_spiel\.html/,r=>{const a='let spielzeit=0;';const h=fs.readFileSync(path.join(__dirname,'../proto/schlacht_spiel.html'),'utf8');if(!h.includes(a))throw new Error('Anker');r.fulfill({body:h.replace(a,a+'window.__f=s=>eval(s);'),contentType:'text/html; charset=utf-8'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${process.env.G||'hoch'}&klima=gemaessigt&gel=plain&saat=5&burg=${stufe}&art=${art}${process.env.EXTRA||''}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
 await p.waitForTimeout(5000);await p.evaluate(()=>{window.__man=true;});await p.waitForTimeout(2000);
 if(!process.env.UI)await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'});
 const f=s=>p.evaluate(s=>window.__f(s),s),schritt=(n,ms=1)=>p.evaluate(v=>window.__schritt(v[0],v[1]),[n,ms]),K=art+stufe;await schritt(2);
 /* ---- Naht: senkrechte Strahlen auf alle Flächen mit dem Boden-Material rund um den Burgkasten ---- */
 const naht=await f(`(()=>{const L=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh&&o.material===matGel)L.push(o);});const K=BU.KA,Z=new Map(),T=[],v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
  for(const o of L){const p=o.geometry.attributes.position,I=o.geometry.index.array;for(let i=0;i<I.length;i+=3){for(let e=0;e<3;e++)v[e].fromBufferAttribute(p,I[i+e]).applyMatrix4(o.matrixWorld);const t=v.map(q=>[q.x,q.y,q.z]);if(t.every(q=>Math.hypot(q[0]-BU.toW(0,0)[0],q[2]-BU.toW(0,0)[1])>260))continue;const n=T.push(t)-1,x=t.map(q=>q[0]),z=t.map(q=>q[2]);
    for(let a=Math.floor(Math.min(...x)/4);a<=Math.floor(Math.max(...x)/4);a++)for(let c=Math.floor(Math.min(...z)/4);c<=Math.floor(Math.max(...z)/4);c++){const k=a+','+c;(Z.get(k)||Z.set(k,[]).get(k)).push(n);}}}
  const hoehen=(x,z)=>{const h=[];for(const n of Z.get(Math.floor(x/4)+','+Math.floor(z/4))||[]){const[a,b,c]=T[n],d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u>=-1e-6&&w>=-1e-6&&u+w<=1+1e-6)h.push(u*a[1]+w*b[1]+(1-u-w)*c[1]);}return h;};
  /* die Burg selbst hat auch Flächen aus anderem Material (Fels, Höfe): liegt dort kein Feldboden, zählt das Burggelände */
  const andere=[];scene.traverse(q=>{if(q.isMesh&&q.userData.sonne==='boden'&&q.material!==matGel)andere.push(q);});const ray=new THREE.Raycaster(),ab=new THREE.Vector3(0,-1,0),o=new THREE.Vector3();
  let gross=0,luecke=0,n=0,wo=null;const pr=(bx,bz)=>{const w=BU.toW(bx,bz),h=hoehen(w[0],w[1]);n++;
   if(!h.length){if(luecke<1e3&&!(bx>K[0]&&bx<K[1]&&bz>K[2]&&bz<K[3])){luecke++;wo=wo||['luecke',+bx.toFixed(1),+bz.toFixed(1)];}return;}const d=Math.max(...h)-Math.min(...h);if(d>gross){gross=d;wo=[+bx.toFixed(1),+bz.toFixed(1)];}};
  for(let r=0;r<2;r++){for(let s=-4;s<=4;s+=.7){for(let v2=K[2]-6+r*.31;v2<K[3]+6;v2+=.93){pr(K[1]+s+r*.17,v2);pr(K[0]+s+r*.17,v2);}for(let u=K[0]-6+r*.31;u<K[1]+6;u+=.93){pr(u,K[2]+s+r*.17);pr(u,K[3]+s+r*.17);}}}
  for(let bx=K[1]+.5;bx<K[1]+60;bx+=1.7)for(let bz=-100;bz<100;bz+=1.9)pr(bx,bz);
  return{n,gross:+gross.toFixed(3),luecke,wo,netze:L.length};})()`);
 ok(K+' Naht: Höhenunterschied < 0,05 m, keine Lücke',naht.gross<.05&&!naht.luecke,naht);
 await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();SCHLACHT.rechne(2,1/20);});
 const G=await f(`(()=>{const q=WA.L.find(q=>!q.k&&q.ring===0);return{a:Math.atan2(-q.nx,-q.nz),GX:BU.GX};})()`);
 /* MANN=1: je Truppenart ein Blick aus der Nähe auf den Mann vorn */
 if(process.env.MANN){const U=await f('U.map(u=>{const i=u.occ.find(q=>q>=0);return{i:u.i,s:u.side,f:u.f,n:u.name,p:Object.keys(KITIX).find(k=>KITIX[k]===sKit[i])};})');console.log(JSON.stringify(U.map(u=>[u.n,u.p,u.s])));const da={};
  for(const u of U.slice().sort((a,b)=>b.s-a.s)){if(da[u.p]||!u.p||(process.env.KIT&&!process.env.KIT.split(',').includes(u.p)))continue;da[u.p]=1;const e=await f(`(()=>{const u=U[${u.i}],fx=Math.sin(u.f),fz=Math.cos(u.f);let b=null,m=-1e9;for(const id of u.occ){if(id<0)continue;const w=(sX[id]-u.cx)*fx+(sZ[id]-u.cz)*fz+Math.random()*.3;if(w>m){m=w;b=[sX[id],sZ[id]];}}return b;})()`);
   await p.evaluate(v=>SCHLACHT.kamera(...v),[u.f+.45,.3,+(process.env.ABSTAND||5),e[0],e[1]]);await schritt(4,30);await p.screenshot({path:`/tmp/bild_bb_${M}_mann_${u.p}.png`,timeout:600000,clip:{x:347,y:167,width:500,height:500}});}}
 /* STUFEN=1: dieselben Männer von vorn aus 5 m, nacheinander in naher, mittlerer und ferner Figurenstufe */
 if(process.env.STUFEN){const K0=(process.env.KIT||'M2_hellebarde,M2_sergeant,M2_armbrust,M1_huskarl').split(',');for(const kit of K0){const e=await f(`(()=>{const u=U.find(u=>!u.side&&u.occ.some(i=>i>=0&&KITIX['${kit}']===sKit[i]));if(!u)return null;const fx=Math.sin(u.f),fz=Math.cos(u.f);let b=null,m=-1e9;for(const id of u.occ){if(id<0)continue;const w=(sX[id]-u.cx)*fx+(sZ[id]-u.cz)*fz;if(w>m){m=w;b=[sX[id],sZ[id],u.f];}}return b;})()`);if(!e)continue;
   await p.evaluate(v=>SCHLACHT.kamera(...v),[e[2]+.35,.3,5,e[0],e[1]]);
   for(const[lv,f0,f1]of[['nah',99,199],['mittel',0,199],['fern',0,0]]){await f(`(STUFE=Object.assign({},STUFE,{f0:${f0},f1:${f1},fmax:999}),1)`);await schritt(4,30);await p.screenshot({path:`/tmp/bild_bb_${M}_lv_${kit}_${lv}.png`,timeout:600000,clip:{x:397,y:217,width:400,height:400}});}}}
 for(const[n,bx,bz,w,el,d]of BLICKE){if(NUR&&!NUR.includes(n))continue;
  await p.evaluate(v=>{const S=SCHLACHT,o=S._bu.toW(v[0],v[1]);S.kamera(v[2],v[3],v[4],o[0],o[1]);},[G.GX+bx,bz,G.a+w,el,d]);await schritt(4,30);
  await f('(renderer.info.autoReset=false,renderer.info.reset(),1)');await schritt(1,30);const z=await f('(()=>{const r={d:renderer.info.render.triangles,c:renderer.info.render.calls,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures};renderer.info.autoReset=true;return r;})()');
  console.log('Zahlen',K,n,JSON.stringify(z));
  console.log('Stufen',K,n,await f('(()=>{const s=[0,0,0];for(const k of KIT)if(k.v2)for(let l=0;l<3;l++)for(let q=0;q<k.looks;q++)s[l]+=k.n[k.ix[l]+q]||0;return s.join("/");})()'));
  if(process.env.PICK)for(const pk of process.env.PICK.split(';')){const[px,py]=pk.split(',').map(Number);console.log('Pick',pk,await f(`(()=>{const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(${px}/1194*2-1,1-${py}/834*2),camera);const L=[];scene.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh)L.push(o);});const h=r.intersectObjects(L,false)[0];if(!h)return'nichts';const q=h.point,b=BU.toB(q.x,q.z),N=h.face.normal.clone().transformDirection(h.object.matrixWorld);return JSON.stringify({bx:+(b[0]-BU.GX).toFixed(1),bz:+b[1].toFixed(1),y:+q.y.toFixed(1),mat:h.object.material===matGel?'feld':h.object.material.type,netz:h.object.name,n:[+N.x.toFixed(2),+N.y.toFixed(2),+N.z.toFixed(2)]});})()`));}await p.screenshot({path:`/tmp/bild_bb_${M}_${K}_${n}.png`,timeout:600000});}
 await c.close();}
ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));await b.close();process.exit(fehler?1:0);})();
