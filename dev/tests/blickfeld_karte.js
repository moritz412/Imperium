// Nur Messung (keine Änderung): Kampagnenkarte – wie viel des Abgeschickten liegt außerhalb des Bildes?  node -r ./cloud.js blickfeld_karte.js
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),PORT=process.env.PORT||8772;
const MESS=()=>{camera.updateMatrixWorld();const F=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),S=new THREE.Sphere(),m4=new THREE.Matrix4(),L=[];let T=0,A=0,N=0;
  scene.updateMatrixWorld();scene.traverseVisible(o=>{if(!o.isMesh)return;const g=o.geometry,m=[].concat(o.material)[0];if(!m||!m.visible||m.colorWrite===false||!g.attributes.position||!o.layers.test(camera.layers))return;
    if(o.frustumCulled&&!o.isInstancedMesh&&!F.intersectsObject(o))return;
    const n=Math.min(g.drawRange.count===Infinity?1e12:g.drawRange.count,g.index?g.index.count:g.attributes.position.count)/3|0;let inst=1,aus=0,art=o.isInstancedMesh?'Instanzen':'Netz';
    if(g.isInstancedBufferGeometry){inst=Math.min(g.instanceCount,1e6);art='GPU-Instanzen (nicht prüfbar)';}
    else if(o.isInstancedMesh){inst=o.count;if(!inst)return;if(!g.boundingSphere)g.computeBoundingSphere();for(let i=0;i<inst;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);S.copy(g.boundingSphere).applyMatrix4(m4);if(!F.intersectsSphere(S))aus+=n;}}
    else{const P=g.attributes.position,I=g.index&&g.index.array,a=[0,1,2].map(()=>new THREE.Vector3());for(let t=0;t<n;t++){for(let j=0;j<3;j++)a[j].fromBufferAttribute(P,I?I[t*3+j]:t*3+j).applyMatrix4(o.matrixWorld);for(const p of F.planes)if(p.distanceToPoint(a[0])<0&&p.distanceToPoint(a[1])<0&&p.distanceToPoint(a[2])<0){aus++;break;}}}
    N++;T+=n*inst;A+=aus;L.push([Math.round(n*inst/1000),Math.round(aus/1000),art,n,o.isInstancedMesh?inst:0,(o.frustumCulled?'c':'-'),Object.keys(g.attributes).join(',').slice(0,40)]);});
  renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);const r={netze:N,ktri:Math.round(T/1000),ktriAus:Math.round(A/1000),aufrufe:renderer.info.render.calls,gezeichnet_ktri:Math.round(renderer.info.render.triangles/1000),top:L.sort((a,b)=>b[1]-a[1]).slice(0,8)};renderer.info.autoReset=true;return r;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.route(/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(path.join(__dirname,'..','imperium.html')),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:900000});
  console.log(await p.evaluate(()=>{window.showEvent=(E,c,next)=>{next&&next();};newGame('rom');loadGame(S);closeModal();return'ok';}));await p.waitForTimeout(8000);await p.evaluate(()=>closeModal());
  for(const[n,d]of[['weit',34],['normal',16],['nah',7]]){await p.evaluate(d=>{CAM.d=d;},d);await p.waitForTimeout(6000);console.log('KARTE '+n+' '+JSON.stringify(await p.evaluate(MESS)));await p.screenshot({path:`/tmp/bild_karte_${n}.png`,timeout:300000});}
  console.log('Fehler',err.slice(0,3));await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack||e);process.exit(1);});
