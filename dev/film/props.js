/* Film-Requisiten (nur im Film): Holzsplitter des berstenden Tors, wehende Fahne, Rauchsäulen. */
const PROPS=(()=>{
  const L=[];let zf=mulberry(77);
  /* Splitter: Instancing, Flugbahn rechnet aus der Zeit */
  function splitter(x,y,z,dirZ,n,breite,hoehe,wucht){
    const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshLambertMaterial({color:0xffffff}),M=new THREE.InstancedMesh(g,m,n),S=[],c=new THREE.Color();
    for(let i=0;i<n;i++){const gross=zf()<.12,l=gross?1.1+zf()*1.5:.18+zf()*.55;
      S.push({p:[x+(zf()-.5)*breite,y+zf()*hoehe,z+(zf()-.5)*.4],v:[(zf()-.5)*4.5,1+zf()*5-(gross?1:0),dirZ*(2+zf()*wucht)*(gross?.55:1)],a:[zf()*6,zf()*6,zf()*6],w:[(zf()-.5)*11,(zf()-.5)*11,(zf()-.5)*11],s:[(gross?.16:.035)+zf()*.06,l,(gross?.09:.025)+zf()*.04]});
      c.setHSL(.075+zf()*.02,.38+zf()*.15,.09+zf()*.14);M.setColorAt(i,c);}
    M.frustumCulled=false;M.castShadow=true;M.receiveShadow=true;scene.add(M);
    const o=new THREE.Object3D();
    L.push({t0:null,bild(t){for(let i=0;i<n;i++){const q=S[i],boden=H(q.p[0]+q.v[0]*t,q.p[2]+q.v[2]*t)+.06;let y=q.p[1]+q.v[1]*t-4.9*t*t,u=t;if(y<boden){y=boden;u=Math.min(t,(q.v[1]+Math.sqrt(q.v[1]*q.v[1]+19.6*Math.max(0,q.p[1]-boden)))/9.8);}
      o.position.set(q.p[0]+q.v[0]*u,y,q.p[2]+q.v[2]*u);o.rotation.set(q.a[0]+q.w[0]*u,q.a[1]+q.w[1]*u,y===boden?PI/2:q.a[2]+q.w[2]*u);o.scale.set(...q.s);o.updateMatrix();M.setMatrixAt(i,o.matrix);}M.instanceMatrix.needsUpdate=true;}});
  }
  /* Fahne an einer Stange, Tuch weht; hoch = 0..1 aufgerichtet */
  function fahne(x,y,z,farbe,gr,neig){
    const grp=new THREE.Group(),stange=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,4.6*gr,7),new THREE.MeshLambertMaterial({color:0x3a2a1a}));stange.position.y=2.3*gr;
    const g=new THREE.PlaneGeometry(2.3*gr,1.5*gr,28,14),tuch=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:farbe,side:THREE.DoubleSide,emissive:farbe,emissiveIntensity:.12}));
    const P0=g.attributes.position.array.slice();grp.add(stange,tuch);grp.position.set(x,y,z);stange.castShadow=tuch.castShadow=true;scene.add(grp);
    L.push({bild(t){const P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P0[i*3]/(2.3*gr)+.5,v=P0[i*3+1];P.setXYZ(i,u*2.3*gr*.96,4.6*gr-.78*gr+v-u*u*.22*gr+Math.sin(u*7-t*7+v)*.06*u*gr,Math.sin(u*9-t*8.5+v*2.2)*.2*u*gr);}P.needsUpdate=true;g.computeVertexNormals();grp.rotation.set(0,0,typeof neig==='function'?neig(t):(neig||0));}});
    return grp;
  }
  /* Tageslicht im Torbogen: gegen die grelle Öffnung stehen Splitter und Männer als Schatten */
  function torlicht(x,y,z,b,h){const f=new THREE.Shape(),r=b/2;f.moveTo(-r,0);f.lineTo(r,0);f.lineTo(r,h-r);f.absarc(0,h-r,r,0,PI,false);f.lineTo(-r,0);
    const m=new THREE.Mesh(new THREE.ShapeGeometry(f,24),new THREE.MeshBasicMaterial({color:0xffe4b4,fog:false,side:THREE.DoubleSide,toneMapped:false}));m.position.set(x,y,z);scene.add(m);return m;}
  return{torlicht,splitter,fahne,bild(t){for(const q of L)q.bild(t);},get n(){return L.length;}};
})();
