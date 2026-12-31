/* ---- Burg: nahtloser Anschluss des Schlachtfelds (30.12.2026) ----
   Vorher überlappten 4-m-Netz des Felds und Gelände der Burg um bis zu 4 m in verschiedener Auflösung (Sägezahnkante, Stufen).
   Jetzt: Das Feldnetz hat ein Loch genau auf seinem Raster, dazwischen liegt ein Flicken in 1,3 m, dessen Innenrand die Randpunkte der Burg trifft
   und dessen Außenrand auf den Kanten des Feldnetzes liegt. Alle drei teilen Höhe, Normale und Material. */
if(BU)BU.naht=G0=>{const K=BU.P.kasten,s=BU.s,Zo=BU.Zo,k=GRUEN?3.2:1.6,F=(x,z)=>hoeheFormel(x,z);
  const normale=(x,z,hf,aus)=>{let gx=(hf(x+1,z)-hf(x-1,z))*.5,gz=(hf(x,z+1)-hf(x,z-1))*.5;const g=Math.hypot(gx,gz),e=g>1e-4?(g<=.35?k:(k*.35+(g-.35)*.6)/g):k;gx*=e;gz*=e;const l=Math.hypot(gx,1,gz);return aus.set(-gx/l,1/l,-gz/l);};
  const feu=(x,z,h)=>Math.max(-1,Math.min(1,((H(x+13,z)+H(x-13,z)+H(x,z+13)+H(x,z-13))/4-h)*1.3-h*.045));
  /* (Normale: flache Neigung überzeichnet wie das Feld, steile kaum – sonst lag jeder Abbruch ohne Licht) */
  /* Weltkasten der Burg und das Loch im Feldnetz (auf 4 m, zur Feldseite hin größer: dort läuft die Böschung an) */
  const welt=(bx,bz)=>BU.toW(bx,bz),a=welt(K[0],K[2]),b=welt(K[1],K[3]),wx0=Math.min(a[0],b[0]),wx1=Math.max(a[0],b[0]),wz0=Math.min(a[1],b[1]),wz1=Math.max(a[1],b[1]);
  const q=Math.min(HZ,BU.GX+48),c=welt(q>K[1]?q:K[1],-84),d=welt(K[0]-4,84),ab=(v,H0)=>-H0+Math.floor((v+H0)/4)*4,auf=(v,H0)=>-H0+Math.ceil((v+H0)/4)*4;
  const X0=Math.max(-HX,ab(Math.min(c[0],d[0],wx0-4),HX)),X1=Math.min(HX,auf(Math.max(c[0],d[0],wx1+4),HX)),Z0=Math.max(-HZ,ab(Math.min(c[1],d[1],wz0-4),HZ)),Z1=Math.min(HZ,auf(Math.max(c[1],d[1],wz1+4),HZ));
  {const g=gelNetz.geometry,p=g.attributes.position,I=g.index.array,N=[],n=g.attributes.normal,v=new THREE.Vector3();
    for(let i=0;i<I.length;i+=3){const x=(p.getX(I[i])+p.getX(I[i+1])+p.getX(I[i+2]))/3,z=(p.getZ(I[i])+p.getZ(I[i+1])+p.getZ(I[i+2]))/3;if(!(x>X0&&x<X1&&z>Z0&&z<Z1))N.push(I[i],I[i+1],I[i+2]);}g.setIndex(N);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>=X0-.1&&x<=X1+.1&&z>=Z0-.1&&z<=Z1+.1){normale(x,z,F,v);n.setXYZ(i,v.x,v.y,v.z);}}n.needsUpdate=true;}
  /* Rasterlinien des Flickens: im Burgkasten genau die der Burg (1,1 m ab dem Kastenrand), außen Drittel des Feldrasters */
  const burg=(u,o)=>{const L=[u];while(L[L.length-1]<o-.01)L.push(Math.min(o,L[L.length-1]+1.1));return L;};
  const linien=(A0,A1,B,H0)=>{const L=B.slice().sort((p,q)=>p-q),lo=L[0],hi=L[L.length-1];for(let v=A0;v<=A1+.01;v+=4/3){const w=Math.round((v-A0)*.75)*4/3+A0;if(w<lo-.05||w>hi+.05)L.push(w);}return L.sort((p,q)=>p-q);};
  const LX=linien(X0,X1,burg(K[2],K[3]).map(v=>s*v),HX),LZ=linien(Z0,Z1,burg(K[0],K[1]).map(v=>s*(Zo-v)),HZ),nx=LX.length,nz=LZ.length;
  const P=new Float32Array(nx*nz*3),N=new Float32Array(nx*nz*3),A=new Float32Array(nx*nz),I=[],v=new THREE.Vector3();
  const kante=(t,T0,hf)=>{const t0=ab(t,T0),f=(t-t0)/4;return hf(t0)*(1-f)+hf(t0+4)*f;};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=LX[i],z=LZ[j],o=j*nx+i;let h=F(x,z);
    if((i===0||i===nx-1)&&Math.abs(x)<HX)h=kante(z,HZ,t=>H(x,t));else if((j===0||j===nz-1)&&Math.abs(z)<HZ)h=kante(x,HX,t=>H(t,z));
    P[o*3]=x;P[o*3+1]=h;P[o*3+2]=z;normale(x,z,F,v);N[o*3]=v.x;N[o*3+1]=v.y;N[o*3+2]=v.z;A[o]=feu(x,z,h);
    if(i<nx-1&&j<nz-1){const mx=(x+LX[i+1])/2,mz=(z+LZ[j+1])/2;if(!(mx>wx0&&mx<wx1&&mz>wz0&&mz<wz1))I.push(o,o+nx,o+1,o+1,o+nx,o+nx+1);}}
  const netz=new THREE.BufferGeometry();netz.setAttribute('position',new THREE.BufferAttribute(P,3));netz.setAttribute('normal',new THREE.BufferAttribute(N,3));netz.setAttribute('aFeu',new THREE.BufferAttribute(A,1));netz.setIndex(I);
  const m=new THREE.Mesh(netz,matGel);m.name='burgNaht';m.receiveShadow=true;m.userData.ohneBacken=true;m.userData.sonne='boden';scene.add(m);
  /* Gelände der Burg mit Feldmaterial: gleiche Normalen und Feuchte wie das Feld, weicher Saum zum Burgboden */
  G0.updateMatrixWorld(true);G0.traverse(o=>{if(!o.isMesh||o.material!==matGel)return;const g=o.geometry,p=g.attributes.position,I=g.index.array,n=new Float32Array(p.count*3),f=new Float32Array(p.count),w=new Float32Array(p.count),inv=o.getWorldQuaternion(new THREE.Quaternion()).invert(),v=new THREE.Vector3(),nutzt=new Uint8Array(p.count);
    for(const i of I)nutzt[i]=1;
    let burg=null;o.parent.children.forEach(q=>{if(q!==o&&q.isMesh&&q.geometry.attributes.position===p)burg=q.geometry.index.array;});
    const R=new Map(),zelle=(x,z)=>(Math.floor(x/6)+500)*1000+Math.floor(z/6)+500;
    if(burg)for(const i of new Set(burg))if(nutzt[i]){const c=zelle(p.getX(i),p.getZ(i));(R.get(c)||R.set(c,[]).get(c)).push(i);}
    for(let i=0;i<p.count;i++){if(!nutzt[i])continue;v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const x=v.x,z=v.z,h=v.y;f[i]=feu(x,z,h);normale(x,z,F,v).applyQuaternion(inv);n[i*3]=v.x;n[i*3+1]=v.y;n[i*3+2]=v.z;
      const lx=p.getX(i),lz=p.getZ(i);let best=36;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const L=R.get(zelle(lx+a*6,lz+c*6));if(L)for(const j of L){const e=(p.getX(j)-lx)**2+(p.getZ(j)-lz)**2;if(e<best)best=e;}}
      w[i]=Math.max(0,1-Math.sqrt(best)/6)*Math.min(1,Math.max(0,Math.min(lx-K[0],K[1]-lx,lz-K[2],K[3]-lz)/4));}
    g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('aFeu',new THREE.BufferAttribute(f,1));g.setAttribute('aB',new THREE.BufferAttribute(w,1));});};
