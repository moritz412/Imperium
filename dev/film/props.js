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
  /* Feuerpfeil-Salven als Film-Effekt: glühende Bahnen im Bogen (Zusatz zu den Spielgeschossen, die auf die Entfernung kaum zu sehen sind) */
  function pfeile(von,nach,n,hoch){const S=14,P=new Float32Array(n*S*12),C=new Float32Array(n*S*12),I=[],g=new THREE.BufferGeometry(),A=[];
    for(let i=0;i<n;i++){const a=von[(zf()*von.length)|0],b=nach[(zf()*nach.length)|0];A.push({a:[a[0]+zf()-.5,a[1],a[2]+zf()-.5],b:[b[0]+(zf()-.5)*9,b[1]+(zf()-.5)*4,b[2]+(zf()-.5)*9],t0:-2.3+zf()*3.2,d:2.1+zf()*.7,h:hoch*(.75+zf()*.45)});
      for(let k=0;k<S;k++){const o=(i*S+k)*4;I.push(o,o+1,o+2,o+1,o+3,o+2);}}
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(I);
    const M=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));M.frustumCulled=false;M.renderOrder=6;scene.add(M);
    const p=(q,u)=>[q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u+4*q.h*u*(1-u),q.a[2]+(q.b[2]-q.a[2])*u],v=new THREE.Vector3(),w=new THREE.Vector3(),s=new THREE.Vector3();
    L.push({bild(t){for(let i=0;i<n;i++){const q=A[i],kopf=(t-q.t0)/q.d,an=kopf>0&&kopf<1;
        for(let k=0;k<S;k++){const o=(i*S+k)*12,u0=Math.max(0,kopf-k*.016),u1=Math.max(0,kopf-(k+1)*.016);
          if(!an){P.fill(0,o,o+12);continue;}
          const a=p(q,u0),b=p(q,u1);v.set(a[0],a[1],a[2]);w.set(b[0],b[1],b[2]).sub(v);s.copy(camera.position).sub(v);const dd=s.length();s.crossVectors(w,s).normalize();
          const br0=Math.max(.035,dd*.0011)*(1-k/S*.8),br1=Math.max(.035,dd*.0011)*(1-(k+1)/S*.8);
          P.set([a[0]+s.x*br0,a[1]+s.y*br0,a[2]+s.z*br0,a[0]-s.x*br0,a[1]-s.y*br0,a[2]-s.z*br0,b[0]+s.x*br1,b[1]+s.y*br1,b[2]+s.z*br1,b[0]-s.x*br1,b[1]-s.y*br1,b[2]-s.z*br1],o);
          const h0=Math.pow(1-k/S,1.8),h1=Math.pow(1-(k+1)/S,1.8),c=(h,j)=>[h*.95,h*(k||j?.34:.72),h*(k||j?.05:.32)];C.set([...c(h0,0),...c(h0,0),...c(h1,1),...c(h1,1)],o);}}
      g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}});
  }
  /* Mündungsfeuer: weiche, leuchtende Ballen nach vorn (keine harten Kegel) */
  let glut=null;
  function blitz(x,y,z,gr){
    if(!glut){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
      v.addColorStop(0,'rgba(255,248,225,1)');v.addColorStop(.18,'rgba(255,205,120,.85)');v.addColorStop(.5,'rgba(255,120,30,.28)');v.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=v;g.fillRect(0,0,128,128);glut=new THREE.CanvasTexture(c);}
    for(const[d,w,o]of[[.15,.55,1],[.45,.75,.8],[.85,.6,.55],[1.25,.4,.35]]){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glut,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));q.position.set(x,y,z+d*gr);q.scale.set(w*gr,w*gr*.75,1);scene.add(q);}
  }
  return{blitz,pfeile,torlicht,splitter,fahne,bild(t){for(const q of L)q.bild(t);},get n(){return L.length;}};
})();
