/* ---- Gebackene Verschattung (29.12.): einmal je Schlacht, zur Laufzeit ohne Kosten. Die Bauteile entstehen erst im Browser, deshalb wird hier gerechnet statt in Blender vorab
   (ein Rundweg über Blender müsste bei jeder Formänderung neu laufen). Je Eckpunkt: wie viel Himmel sieht er? Grobes Belegungsraster aus den Dreiecken, 10 kurze Strahlen über die Halbkugel.
   Fest verbaute Netze (Häuser, Mauern, Türme, Tempel) gegeneinander und gegen den Boden; mehrfach gesetzte Bauteile (Bäume, Geräte, Zierat) je Bauteil gegen sich selbst. Ergebnis dunkelt die Eckpunktfarbe. ---- */
let ECK=null;
function eckSchatten(){
  const t0=performance.now(),fertig=new Set(),SEHR=[],fest=[],teile=[];scene.updateMatrixWorld();
  scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o===himmel||o===gelNetz||o===gelAussen)return;const g=o.geometry,m=o.material;
    if(!g||Array.isArray(m)||!m.vertexColors||m.transparent||m.alphaTest>0||m.isShaderMaterial||m.isMeshBasicMaterial||!g.attributes.color||!g.attributes.position||!g.attributes.normal||g.attributes.aBone)return;
    if(fertig.has(g))return;fertig.add(g);(o.isInstancedMesh?teile:o.castShadow||o.receiveShadow?fest:SEHR).push(o);});
  const R=[[0,1,0],[.82,.57,0],[-.82,.57,0],[0,.57,.82],[0,.57,-.82],[.6,.35,.6],[-.6,.35,-.6],[.6,.35,-.6],[-.6,.35,.6],[0,.95,.3]];let ecken=0;
  /* Raster als Menge belegter Zellen; boden(x,z) = Höhe, unter der alles zu ist */
  function backen(liste,z,stark,boden){
    if(!liste.length)return;const Z=new Set(),key=(x,y,w)=>(Math.floor(x/z)+2048)*16777216+(Math.floor(y/z)+2048)*4096+(Math.floor(w/z)+2048);
    const V=new THREE.Vector3(),N=new THREE.Vector3(),M=new THREE.Matrix3();
    const daten=liste.map(([g,mat])=>{const p=g.attributes.position,n=g.attributes.normal,P=new Float32Array(p.count*3),Q=new Float32Array(p.count*3);if(mat)M.getNormalMatrix(mat);
      for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);N.fromBufferAttribute(n,i);if(mat){V.applyMatrix4(mat);N.applyMatrix3(M);}N.normalize();V.toArray(P,i*3);N.toArray(Q,i*3);}
      const I=g.index?g.index.array:null,m=I?I.length:p.count;
      for(let t=0;t+2<m;t+=3){const a=(I?I[t]:t)*3,b=(I?I[t+1]:t+1)*3,c=(I?I[t+2]:t+2)*3,l=Math.max(Math.hypot(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]),Math.hypot(P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2])),s=Math.min(24,Math.max(1,Math.ceil(l/(z*.8))));
        for(let i=0;i<=s;i++)for(let j=0;j<=s-i;j++){const u=i/s,v=j/s,w=1-u-v;Z.add(key(P[a]*w+P[b]*u+P[c]*v,P[a+1]*w+P[b+1]*u+P[c+1]*v,P[a+2]*w+P[b+2]*u+P[c+2]*v));}}
      return{g,P,Q};});
    for(const{g,P,Q}of daten){const c=g.attributes.color,n=g.attributes.position.count,K=c.itemSize;ecken+=n;
      for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],w=P[i*3+2],nx=Q[i*3],ny=Q[i*3+1],nz=Q[i*3+2],ax=x+nx*z*1.1,ay=y+ny*z*1.1,az=w+nz*z*1.1,h0=boden(x,w);let zu=0,g_=0;
        for(const d of R){const s=d[0]*nx+d[1]*ny+d[2]*nz;if(s<-.25)continue;const gw=Math.max(.15,s);g_+=gw;
          for(let k=1;k<=5;k++){const l=z*(k*.9+(k>3?k-3:0)),X=ax+d[0]*l,Y=ay+d[1]*l,W_=az+d[2]*l;if(Y<h0||Z.has(key(X,Y,W_))){zu+=gw*(1-(k-1)*.14);break;}}}
        let f=1-stark*(g_?zu/g_:0);const hb=y-h0;if(hb<1.6&&Math.abs(ny)<.6)f*=1-stark*.15*(1-Math.max(0,hb)/1.6);   // Sockel: Spritzwasser und Schatten am Fuß
        f=Math.max(.5,f);for(let k=0;k<3;k++)c.array[i*K+k]*=f;}
      c.needsUpdate=true;}
  }
  let n=0;const F=[];for(const o of fest){n+=o.geometry.attributes.position.count;if(n>9e5)break;F.push([o.geometry,o.matrixWorld]);}
  try{backen(F,.7,.38,(x,z)=>H(x,z)-.05);}catch(e){console.warn('Eckschatten Bauten',e);}
  for(const o of teile){const g=o.geometry;if(g.attributes.position.count>40000)continue;g.computeBoundingBox();const b=g.boundingBox,d=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);if(!(d>.3))continue;
    backen([[g,null]],Math.min(.6,Math.max(.06,d/22)),.42,()=>b.min.y-.01);}
  ECK={ms:Math.round(performance.now()-t0),netze:F.length,teile:teile.length,ecken};
}
