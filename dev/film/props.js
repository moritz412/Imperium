/* Film-Requisiten (nur im Film): Holzsplitter des berstenden Tors, wehende Fahne, Rauchsäulen. */
const PROPS=(()=>{
  const L=[];let zf=mulberry(77);
  /* Splitter: Instancing, Flugbahn rechnet aus der Zeit */
  function splitter(x,y,z,dirZ,n,breite,hoehe,wucht){
    const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshLambertMaterial({color:0xffffff}),M=new THREE.InstancedMesh(g,m,n),S=[],c=new THREE.Color();
    for(let i=0;i<n;i++){const art=zf(),gross=art<.06,mittel=art<.3,l=gross?.8+zf()*1.1:mittel?.25+zf()*.5:.05+zf()*zf()*.22,b=gross?.22+zf()*.2:mittel?.07+zf()*.09:.025+zf()*.06,d=gross?.07+zf()*.05:mittel?.04+zf()*.05:.02+zf()*.04;
      S.push({p:[x+(zf()-.5)*breite,y+zf()*hoehe,z+(zf()-.5)*.4],v:[(zf()-.5)*4.5,1+zf()*5-(gross?1:0),dirZ*(2+zf()*wucht)*(gross?.55:1)],a:[zf()*6,zf()*6,zf()*6],w:[(zf()-.5)*11,(zf()-.5)*11,(zf()-.5)*11],s:[b,l,d]});
      c.setHSL(.075+zf()*.02,.38+zf()*.15,.09+zf()*.14);M.setColorAt(i,c);}
    M.frustumCulled=false;M.castShadow=true;M.receiveShadow=true;scene.add(M);
    const o=new THREE.Object3D();
    L.push({t0:null,bild(t){for(let i=0;i<n;i++){const q=S[i],boden=H(q.p[0]+q.v[0]*t,q.p[2]+q.v[2]*t)+.06;let y=q.p[1]+q.v[1]*t-4.9*t*t,u=t;if(y<boden){y=boden;u=Math.min(t,(q.v[1]+Math.sqrt(q.v[1]*q.v[1]+19.6*Math.max(0,q.p[1]-boden)))/9.8);}
      o.position.set(q.p[0]+q.v[0]*u,y,q.p[2]+q.v[2]*u);o.rotation.set(q.a[0]+q.w[0]*u,q.a[1]+q.w[1]*u,y===boden?PI/2:q.a[2]+q.w[2]*u);o.scale.set(...q.s);o.updateMatrix();M.setMatrixAt(i,o.matrix);}M.instanceMatrix.needsUpdate=true;}});
  }
  /* Fahne an einer Stange, Tuch weht; hoch = 0..1 aufgerichtet */
  /* erfundene Wappen, gealtertes Tuch */
  const TUCH={};
  function tuchbild(farbe,art){const k=farbe+art;if(TUCH[k])return TUCH[k];const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d'),h='#'+farbe.toString(16).padStart(6,'0'),z=art==='baender'?'#d8cfb4':'#cdb474';g.fillStyle=h;g.fillRect(0,0,256,160);g.fillStyle=g.strokeStyle=z;
    if(art==='kreuz'){g.fillRect(16,14,100,58);g.fillRect(140,88,100,58);}else if(art==='sparren'){g.lineWidth=22;for(const y of[60,112]){g.beginPath();g.moveTo(-6,y+34);g.lineTo(128,y-34);g.lineTo(262,y+34);g.stroke();}}
    else if(art==='andreas'){g.lineWidth=34;g.beginPath();g.moveTo(-10,166);g.lineTo(266,-6);g.stroke();for(const[x,y]of[[62,46],[194,114]]){g.beginPath();g.arc(x,y,22,0,7);g.fill();}}else if(art==='baender'){g.fillRect(0,54,256,52);}
    else if(art==='sonne'){g.lineWidth=13;g.beginPath();g.arc(128,80,48,0,7);g.stroke();for(let i=0;i<3;i++){const a=i*2.0944-1.5708;g.beginPath();g.arc(128+Math.cos(a)*22,80+Math.sin(a)*22,11,0,7);g.fill();}}
    else{g.lineWidth=9;g.strokeRect(14,14,228,132);g.beginPath();g.moveTo(128,36);g.lineTo(168,80);g.lineTo(128,124);g.lineTo(88,80);g.closePath();g.stroke();}
    let q=farbe%9973+7;const R=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<900;i++){g.fillStyle=R()<.6?`rgba(40,28,16,${R()*.10})`:`rgba(230,215,180,${R()*.06})`;const w=2+R()*26;g.fillRect(R()*256,R()*160,w,1+R()*5);}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return TUCH[k]=t;}
  function fahne(x,y,z,farbe,gr,neig,art){
    const grp=new THREE.Group(),stange=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,4.6*gr,7),new THREE.MeshLambertMaterial({color:0x3a2a1a}));stange.position.y=2.3*gr;
    const g=new THREE.PlaneGeometry(2.3*gr,1.5*gr,28,14),tuch=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tuchbild(farbe,art||'raute'),side:THREE.DoubleSide}));
    const P0=g.attributes.position.array.slice();grp.add(stange,tuch);grp.position.set(x,y,z);stange.castShadow=tuch.castShadow=true;scene.add(grp);
    L.push({bild(t){const P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P0[i*3]/(2.3*gr)+.5,v=P0[i*3+1];P.setXYZ(i,u*2.3*gr*.96,4.6*gr-.78*gr+v-u*u*.22*gr+Math.sin(u*7-t*7+v)*.06*u*gr,Math.sin(u*9-t*8.5+v*2.2)*.2*u*gr);}P.needsUpdate=true;g.computeVertexNormals();grp.rotation.set(0,0,typeof neig==='function'?neig(t):(neig||0));}});
    return grp;
  }
  /* Tageslicht im Torbogen: gegen die grelle Öffnung stehen Splitter und Männer als Schatten */
  function torlicht(x,y,z,b,h){const f=new THREE.Shape(),r=b/2;f.moveTo(-r,0);f.lineTo(r,0);f.lineTo(r,h-r);f.absarc(0,h-r,r,0,PI,false);f.lineTo(-r,0);
    const m=new THREE.Mesh(new THREE.ShapeGeometry(f,24),new THREE.MeshBasicMaterial({color:0xffe4b4,fog:false,side:THREE.DoubleSide,toneMapped:false}));m.position.set(x,y,z);scene.add(m);return m;}
  /* weicher runder Schein (Flamme, Licht auf der Mauer, Mündungsfeuer) */
  let glut=null;
  function schein(farbe,gr,op,x,y,z){
    if(!glut){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
      v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.18,'rgba(255,255,255,.7)');v.addColorStop(.5,'rgba(255,255,255,.2)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,128,128);glut=new THREE.CanvasTexture(c);}
    const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glut,color:farbe,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));q.position.set(x||0,y||0,z||0);q.scale.set(gr,gr,1);q.renderOrder=7;scene.add(q);return q;}
  /* Feuerpfeil-Salve: ein gemeinsamer Abschuss in eine Richtung; Schaft, Flamme an der Spitze, kurzer Glutschweif. mauer(x) = z der Mauerfront, krone(x) = Höhe */
  function pfeile(von,nach,n,hoch,mauer,krone){
    const A=[],schaft=new THREE.CylinderGeometry(.035,.035,1,5);schaft.rotateX(PI/2);
    const holz=new THREE.MeshBasicMaterial({color:0x2a160a,fog:false}),glow=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false});
    const schweif=new THREE.CylinderGeometry(.07,0,1,5,1,true);schweif.rotateX(PI/2);
    const links=von.filter(v=>v[0]<0),V=links.length?links:von;
    for(let i=0;i<n;i++){const a=V[(i*7919+13)%V.length],b=nach[(zf()*nach.length)|0];
      const q={a:[a[0]+zf()-.5,a[1],a[2]+zf()-.5],b:[b[0]+(zf()-.5)*4,b[1]+(zf()-.5)*2,b[2]],t0:-.95+zf()*.42,d:2.05+zf()*.2,h:hoch*(.9+zf()*.2),
        m:new THREE.Mesh(schaft,holz),s:new THREE.Mesh(schweif,glow),f:schein(0xff7a18,1.5,.95),k:schein(0xffe9a8,.55,1)};scene.add(q.m,q.s);A.push(q);}
    const p=(q,u)=>new THREE.Vector3(q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u+4*q.h*u*(1-u),q.a[2]+(q.b[2]-q.a[2])*u);
    if(mauer)for(let x=-30;x<=30;x+=10){const z=mauer(x)-.7;schein(0xff6a14,15+zf()*6,.6,x+(zf()-.5)*4,krone(x)-3.2,z);schein(0xffa040,4,.85,x+(zf()-.5)*5,krone(x)-.3,z+.2);}
    L.push({bild(t){for(const q of A){const u=(t-q.t0)/q.d,an=u>0&&u<1;q.m.visible=q.s.visible=q.f.visible=q.k.visible=an;if(!an)continue;
        const a=p(q,u),v=p(q,Math.min(1,u+.01)).sub(p(q,Math.max(0,u-.01))).normalize(),dd=camera.position.distanceTo(a),gr=Math.max(1.1,dd/40);
        q.m.position.copy(a).addScaledVector(v,-.75*gr);q.m.lookAt(a);q.m.scale.set(gr,gr,1.9*gr);
        q.s.position.copy(a).addScaledVector(v,-1.3*gr);q.s.lookAt(a);q.s.scale.set(gr,gr,2.6*gr);
        q.f.position.copy(a);q.f.scale.setScalar(.72*gr*(.85+.3*Math.abs(Math.sin(t*31+q.t0*50))));q.k.position.copy(a);q.k.scale.setScalar(.26*gr);}}});
  }
  /* Mündungsfeuer: weiche, leuchtende Ballen nach vorn */
  function blitz(x,y,z,gr){for(const[d,w,o]of[[.15,.7,1],[.45,.95,.9],[.85,.75,.65],[1.3,.5,.45]]){const q=schein(0xffb050,w*gr*1.2,o,x,y,z+d*gr);q.scale.y*=.75;}schein(0xfff2cc,.6*gr,1,x,y,z+.2*gr);}
  /* Salve: Muendungsfeuer an den Punkten P, kurz und leicht versetzt ab Zeit t0 */
  function salve(P,t0){for(const p of P){const s0=t0+zf()*.22,g=[schein(0xff8a20,.8,.9,...p),schein(0xffe8b0,.3,1,...p)];for(const q of g)q.visible=false;
    L.push({bild(t){const an=t>=s0&&t<s0+.1;for(const q of g)q.visible=an;}});}}
  /* Geschuetzfeuer: Feuerzunge aus dem Rohr (dz = Schussrichtung in z), sehr kurz, danach ein Nachglimmen im Rauch */
  function geschuetz(x,y,z,dz,t0){const g=[];for(const[d,w,h,o,f]of[[.1,.8,.75,1,0xfff0c8],[.5,1.4,1.2,1,0xffc060],[1.1,1.8,1.5,.8,0xff9a38],[1.7,1.5,1.3,.5,0xff7a22]]){const q=schein(f,1,o,x,y+d*.05,z+dz*d);q.scale.set(w,h,1);q.visible=false;g.push([q,o,w,h]);}
    const n=schein(0xff9040,4.5,.3,x,y,z+dz*1.6);n.visible=false;
    L.push({bild(t){const u=t-t0,an=u>=0&&u<.13;for(const[q,o,w,h]of g){q.visible=an;if(an){const k=1-u/.13;q.material.opacity=o*k;q.scale.set(w*(1.1+.5*(1-k)),h*(1.1+.5*(1-k)),1);}}n.visible=u>=0&&u<.32;if(n.visible)n.material.opacity=.28*(1-u/.32);}});}
  /* Erdbrocken und Grasbueschel, die an Hufen und Fuessen hochfliegen (ein Vorrat fuer alle, Flugbahn aus der Zeit) */
  let BR=null;
  function brocken(x,z,vx,vz,n,t0){
    if(!BR){const M=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1),new THREE.MeshLambertMaterial({color:0xffffff}),900),o=new THREE.Object3D(),S=[],c=new THREE.Color();
      o.scale.set(0,0,0);o.updateMatrix();for(let i=0;i<900;i++){M.setMatrixAt(i,o.matrix);M.setColorAt(i,c);}M.frustumCulled=false;M.castShadow=true;scene.add(M);BR={M,o,S,h:0,c};
      L.push({bild(t){for(let i=0;i<900;i++){const q=S[i];if(!q)continue;const u=Math.max(0,t-q.t0),boden=H(q.x+q.vx*u,q.z+q.vz*u)+q.gr*.5;let y=q.y+q.vy*u-4.9*u*u,w=u;const lande=(q.vy+Math.sqrt(q.vy*q.vy+19.6*Math.max(0,q.y-boden)))/9.8;if(u>lande){w=lande;y=boden;}
        o.position.set(q.x+q.vx*w,y,q.z+q.vz*w);o.rotation.set(q.a+q.w*w,q.a*2+q.w*w*.7,q.a*3);o.scale.set(q.gr*q.sx,t<q.t0?0:q.gr*q.sy,t<q.t0?0:q.gr);o.updateMatrix();M.setMatrixAt(i,o.matrix);}M.instanceMatrix.needsUpdate=true;}});}
    for(let i=0;i<n;i++){const gras=zf()<.45,k=BR.h++%900;BR.S[k]={x:x+(zf()-.5)*.6,z:z+(zf()-.5)*.6,y:H(x,z)+.08,vx:vx*(.3+zf()*.5)+(zf()-.5)*2.4,vz:vz*(.3+zf()*.5)+(zf()-.5)*2.4,vy:1.4+zf()*3.2,t0,a:zf()*6,w:(zf()-.5)*16,gr:.018+zf()*zf()*.055,sx:gras?.25:1,sy:gras?2.2:.8};
      BR.c.setHSL(gras?.2+zf()*.05:.07+zf()*.02,gras?.3:.3,gras?.035+zf()*.04:.018+zf()*.04);BR.M.setColorAt(k,BR.c);}
    BR.M.instanceColor.needsUpdate=true;
  }
  return{brocken,salve,geschuetz,blitz,pfeile,torlicht,splitter,fahne,bild(t){for(const q of L)q.bild(t);},get n(){return L.length;}};
})();
