// Messung: was wird gezeichnet und wie viel davon liegt außerhalb des Bildes?  node -r ./cloud.js blickfeld_mess.js <feld|sturm|burg> [mittel|hoch]
const L=require('./blickfeld_lib.js');
const MESS=an=>{const Z=SCHLACHT._szene,{scene,camera,renderer,KIT,LODV,VEG,GRAS,KORNR,H}=Z,gl=renderer.getContext(),px=new Uint8Array(4),T=window.__T;
  Z.BFELD.an=an;Z.BFELD.fein=an;for(let i=0;i<24;i++)Z.baueInstanzen();
  renderer.info.autoReset=false;let calls=0,tri=0;for(let i=0;i<2;i++){renderer.info.reset();SCHLACHT.schleife(T);calls+=renderer.info.render.calls/2;tri+=renderer.info.render.triangles/2;}renderer.info.autoReset=true;
  const zeit=[];for(let i=0;i<3;i++){const t0=performance.now();SCHLACHT.schleife(T);renderer.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);zeit.push(performance.now()-t0);}zeit.sort((a,b)=>a-b);
  let tb=performance.now();for(let i=0;i<60;i++)Z.baueInstanzen();const js=(performance.now()-tb)/60;
  camera.updateMatrixWorld();const F=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),S=new THREE.Sphere(),m4=new THREE.Matrix4(),v=new THREE.Vector3();
  const art=new Map();for(const K of KIT){for(const m of K.im)art.set(m,'figuren');if(K.sch)art.set(K.sch,null);}
  for(const q of LODV){art.set(q.far,'baum_fern');for(const m of q.near)art.set(m,'baum_nah');if(q.sch)art.set(q.sch,null);if(q.st2)art.set(q.st2,null);}
  if(VEG.stein)art.set(VEG.stein.m,'steine');GRAS.forEach(g=>art.set(g.m,'gras'));if(KORNR.m)art.set(KORNR.m,'korn');if(Z.HSTADT)for(const m of Z.HSTADT.meshes)if(!(m.material.colorWrite===false))art.set(m,'haeuser');
  const sum={};const plus=(k,n,t,na,ta)=>{const s=sum[k]||(sum[k]={stueck:0,aus:0,dreiecke:0,dreieckeAus:0,aufrufe:0});s.stueck+=n;s.aus+=na;s.dreiecke+=t;s.dreieckeAus+=ta;s.aufrufe++;};
  scene.traverseVisible(o=>{if(!(o.isMesh||o.isLineSegments||o.isPoints)||art.get(o)===null)return;const g=o.geometry,m=[].concat(o.material)[0];if(!m||m.visible===false||m.colorWrite===false||!g.attributes.position||o.isPoints||o.isLineSegments)return;
    if(!o.layers.test(camera.layers))return;
    if(an&&Z.BFELD.fest&&Z.BFELD.fest.get(o))return;   // Original eines Streuteils: zeichnet nur noch in die Schatten
    const nTri=Math.min(g.drawRange.count===Infinity?1e12:g.drawRange.count,g.index?g.index.count:g.attributes.position.count)/3;let k=art.get(o)||(o.isInstancedMesh?'sonst_instanzen':'feste_netze');
    if(k==='gras'){const u=GRAS.find(q=>q.m===o).uni,P=u.uP.value,c=u.uCen.value,A=g.attributes.aSeed.array,n=g.instanceCount;let aus=0;const md=(a,b)=>((a%b)+b)%b;
      for(let i=0;i<n;i++){const x=c.x+md(A[i*4]*P-c.x+P*.5,P)-P*.5,z=c.y+md(A[i*4+1]*P-c.y+P*.5,P)-P*.5;S.center.set(x,H(x,z)+.4,z);S.radius=1;if(!F.intersectsSphere(S))aus++;}plus(k,n,n*nTri,aus,aus*nTri);return;}
    if(o.isInstancedMesh){const n=o.count;if(!n)return;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere,A=o.instanceMatrix.array;let aus=0;
      for(let i=0;i<n;i++){m4.fromArray(A,i*16).premultiply(o.matrixWorld);const e=m4.elements,s=m4.getMaxScaleOnAxis();if(k==='figuren'){S.center.set(e[12],e[13]+2,e[14]);S.radius=4;}else{S.center.copy(bs.center).applyMatrix4(m4);S.radius=bs.radius*s;}if(!F.intersectsSphere(S))aus++;}plus(k,n,n*nTri,aus,aus*nTri);return;}
    const P=g.attributes.position,I=g.index&&g.index.array,a=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];let aus=0;const N=nTri|0;
    for(let t=0;t<N;t++){for(let j=0;j<3;j++)a[j].fromBufferAttribute(P,I?I[t*3+j]:t*3+j).applyMatrix4(o.matrixWorld);for(const p of F.planes)if(p.distanceToPoint(a[0])<0&&p.distanceToPoint(a[1])<0&&p.distanceToPoint(a[2])<0){aus++;break;}}
    plus(k,1,N,0,aus);if(N>15000&&!o.userData.__gemeldet){o.userData.__gemeldet=1;console.log('GROSS '+k+' '+N+' aus='+aus+' culled='+o.frustumCulled+' '+(o.material.type||''));}});
  let soldaten=0,schatten=0,fein=0;for(const K of KIT){for(let l=0;l<K.n.length;l++)soldaten+=K.n[l];schatten+=K.ns;fein+=K.nah;}
  let draussen=0;{camera.updateMatrixWorld();for(const K of KIT)if(K.sch)for(let i=0;i<K.ns;i++){const A=K.sch.instanceMatrix.array;S.center.set(A[i*16+12],A[i*16+13]+1,A[i*16+14]);S.radius=1.5;if(!F.intersectsSphere(S))draussen++;}}
  let baeume=0;for(const q of LODV){baeume+=q.far.count;for(const m of q.near)baeume+=m.count;}
  return{aufrufe:Math.round(calls),dreiecke:Math.round(tri),bild_ms:Math.round(zeit[1]),baueInstanzen_ms:+js.toFixed(2),soldaten,schatten,draussen,fein,baeume,gras:GRAS.map(g=>g.m.geometry.instanceCount),teile:sum};};
(async()=>{const{chromium}=require('playwright'),b=await chromium.launch(),name=process.argv[2]||'feld',stufe=process.argv[3]||'mittel';
  const p=await L.lade(b,name,stufe);p.on('console',m=>{if(m.text().startsWith('GROSS'))console.log(m.text());});
  console.log('SZENE '+name+' '+stufe+' '+JSON.stringify(await p.evaluate(()=>{const F=SCHLACHT._figuren;let n=0;for(let i=0;i<F.NA;i++)if(F.sSt[i]!==undefined&&F.sSt[i]<3)n++;return{einheiten:F.U.length,figuren:n};})));
  const K=await L.kameras(p);for(const k in K){await L.stelle(p,K[k]);for(const an of[false,true]){const r=await p.evaluate(MESS,an);console.log('MESS '+name+' '+stufe+' '+k+(an?'_neu':'_alt')+' '+JSON.stringify(r));}await p.screenshot({path:`/tmp/bild_mess_${name}_${stufe}_${k}.png`,timeout:300000});}
  console.log('Fehler',p.fehler.slice(0,3));await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack||e);process.exit(1);});
