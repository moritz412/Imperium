// Wer sind die großen Posten? Nur Netze, die three.js wirklich abschickt (ganze Netze außerhalb fallen ohnehin weg).  node -r ./cloud.js blickfeld_wer.js <szene>
const L=require('./blickfeld_lib.js');
const WER=()=>{const Z=SCHLACHT._szene,{scene,camera,KIT,LODV,VEG,UMW,KRAM,GARB,GRAS,KORNR,H}=Z;camera.updateMatrixWorld();
  const F=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),S=new THREE.Sphere(),m4=new THREE.Matrix4(),kit=new Set(KIT.flatMap(k=>[...k.im,k.sch])),out=[];
  const wer=o=>{for(const k in VEG)if(VEG[k].m===o)return'VEG.'+k;for(const k in UMW)if(UMW[k].m===o)return'UMW.'+k;if(KRAM.some(k=>k.m===o))return'KRAM';if(o===GARB)return'GARB';if(o===Z.gelNetz)return'gelNetz';if(o===Z.gelAussen)return'gelAussen';if(KORNR.m===o)return'korn';if(Z.HSTADT&&Z.HSTADT.meshes.includes(o))return'haus';return'';};
  scene.traverseVisible(o=>{if(!o.isMesh||kit.has(o)||o.geometry.isInstancedBufferGeometry)return;const g=o.geometry,m=[].concat(o.material)[0];if(!m||!m.visible||m.colorWrite===false||!o.layers.test(camera.layers))return;
    if(o.frustumCulled&&!o.isInstancedMesh&&!F.intersectsObject(o))return;
    const n=Math.min(g.drawRange.count===Infinity?1e12:g.drawRange.count,g.index?g.index.count:g.attributes.position.count)/3|0;let inst=1,aus=0;
    if(o.isInstancedMesh){inst=o.count;if(!inst)return;if(!g.boundingSphere)g.computeBoundingSphere();for(let i=0;i<inst;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);S.copy(g.boundingSphere).applyMatrix4(m4);if(!F.intersectsSphere(S))aus+=n;}}
    else{const P=g.attributes.position,I=g.index&&g.index.array,a=[0,1,2].map(()=>new THREE.Vector3());for(let t=0;t<n;t++){for(let j=0;j<3;j++)a[j].fromBufferAttribute(P,I?I[t*3+j]:t*3+j).applyMatrix4(o.matrixWorld);for(const p of F.planes)if(p.distanceToPoint(a[0])<0&&p.distanceToPoint(a[1])<0&&p.distanceToPoint(a[2])<0){aus++;break;}}}
    if(n*inst<4000)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;
    out.push([Math.round(n*inst/1000),Math.round(aus/1000),wer(o)||m.type.replace('Mesh','').replace('Material',''),n,o.isInstancedMesh?inst:0,o.isInstancedMesh?(o.instanceMatrix.usage===35048?'dyn':'fest'):'',(o.frustumCulled?'c':'-')+(o.castShadow?'s':'-')+(o.userData.sonne===0?'0':''),Object.keys(g.attributes).join(',').replace('position,normal,','').slice(0,30),[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z].map(Math.round).join(' ')]);});
  return out.sort((a,b)=>b[0]-a[0]);};
(async()=>{const{chromium}=require('playwright'),b=await chromium.launch(),name=process.argv[2]||'sturm';const p=await L.lade(b,name,'mittel'),K=await L.kameras(p);
  for(const k of['uebersicht','spiel','nah']){await L.stelle(p,K[k]);console.log('WER '+name+' '+k+' [ktri, ktri außerhalb, wer, tri, Instanzen, Nutzung, culled/shadow, Attribute, Kasten]');for(const z of await p.evaluate(WER))console.log(JSON.stringify(z));}
  await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack||e);process.exit(1);});
