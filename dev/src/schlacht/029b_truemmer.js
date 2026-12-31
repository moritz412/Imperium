/* ====================================================================================================
   Schlichte Modelle für den Sturm (30.12., Moritz): Trümmertor, Bresche, Faschinen, Schirme, Setzschilde, Leitern.
   Alles aus wenigen Kästen, Stäben und Brocken mit Farbe je Ecke, ohne eigene Bilder (kein Grafikspeicher außer den Ecken).
   ==================================================================================================== */
const TRM=(()=>{
  let mat=null;const M=()=>mat||(mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  const _m=new THREE.Matrix4(),_e=new THREE.Euler(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Color();
  let sd=7;const zf=()=>(sd=(sd*16807)%2147483647)/2147483647,saat=s=>{sd=(s|0)%2147483646+1;},zw=(a,b)=>a+zf()*(b-a);
  const BOX=new THREE.BoxGeometry(1,1,1).toNonIndexed(),STEIN=new THREE.IcosahedronGeometry(1,0),ROHR=new THREE.CylinderGeometry(1,1,1,6,1).toNonIndexed();
  const STEINE=STEIN.index?STEIN.toNonIndexed():STEIN;
  const neu=()=>({P:[],N:[],C:[],L:[],lag:0});
  const _n3=new THREE.Matrix3(),_nv=new THREE.Vector3();
  function form(B,g,mtx,farbe,hell,glatt){const p=g.attributes.position,i0=B.P.length/3;_c.set(farbe).convertSRGBToLinear();if(hell)_c.multiplyScalar(hell);if(glatt)_n3.getNormalMatrix(mtx);
    for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,i+k).applyMatrix4(mtx));_a.subVectors(v[1],v[0]);_b.subVectors(v[2],v[0]);_a.cross(_b).normalize();v.forEach((q,k)=>{B.P.push(q.x,q.y,q.z);const n=glatt?_nv.fromBufferAttribute(g.attributes.normal,i+k).applyMatrix3(_n3).normalize():_a;B.N.push(n.x,n.y,n.z);B.C.push(_c.r,_c.g,_c.b);B.L.push(B.lag);});}
    return i0;}
  const lage=(x,y,z,rx,ry,rz,sx,sy,sz)=>_m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(_e.set(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
  const kasten=(B,x,y,z,sx,sy,sz,farbe,rx,ry,rz,h)=>form(B,BOX,lage(x,y,z,rx||0,ry||0,rz||0,sx,sy,sz),farbe,h||zw(.82,1.12));
  const brocken=(B,x,y,z,r,farbe)=>form(B,STEINE,lage(x,y,z,zw(0,3),zw(0,3),zw(0,3),r*zw(.8,1.35),r*zw(.55,.95),r*zw(.8,1.25)),farbe,zw(.75,1.15));
  const stab=(B,a,b,r,farbe,h)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length()||1e-3;_m.compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(r,l,r));return form(B,ROHR,_m,farbe,h||zw(.85,1.12));};
  const geo=B=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.computeBoundingSphere();return g;};
  const netz=(B,schatten)=>{const m=new THREE.Mesh(geo(B),M());m.castShadow=schatten!==false;m.receiveShadow=true;m.userData.sonne=0;return m;};
  const HOLZ=0x6b4f34,ALT=0x57422d,HELL=0xb89a6c,EISEN=0x34302c,MAUER=[0xbdb3a0,0xa89f8d,0x968d7c,0xcbc1ac];
  /* ---- Stoff der Mauer: dasselbe Material (Bilder der Stadt, keine neuen), Schicht und mittlere Farbe des Netzes ---- */
  const STOFF=new WeakMap();
  function wandstoff(m){let st=STOFF.get(m);if(st)return st;const g=m.geometry,u=g.attributes.aU,c=g.attributes.color,fk=c.normalized&&c.array instanceof Uint8Array?1/255:1,je={};
    for(let i=0;i<u.count;i+=7){const L=u.getZ(i);if(L!==2&&L!==2.25)continue;const e=je[L]||(je[L]=[0,0,0,0]);e[0]+=c.array[i*c.itemSize]*fk;e[1]+=c.array[i*c.itemSize+1]*fk;e[2]+=c.array[i*c.itemSize+2]*fk;e[3]++;}
    const L=(je[2.25]&&(!je[2]||je[2.25][3]>je[2][3]))?2.25:2,e=je[L]||[1,.95,.85,1];st={mat:m.material,L,tint:[e[0]/e[3],e[1]/e[3],e[2]/e[3]]};STOFF.set(m,st);return st;}
  /* Netz im Mauerstoff: B.C ist die Helligkeit je Ecke, die Bilder liegen im Maßstab der Mauer. Schicht 5 = Erde (Mörtelstaub, Füllboden) */
  function mauerNetz(B,st,schatten){const n=B.P.length/3,U=new Float32Array(n*3),C=new Float32Array(n*3);
    for(let i=0;i<n;i++){const x=B.P[i*3],y=B.P[i*3+1],z=B.P[i*3+2],f=i-i%3,ax=Math.abs(B.N[f*3]),ay=Math.abs(B.N[f*3+1]),az=Math.abs(B.N[f*3+2]),erd=B.L[i]===5,s=erd?3:B.L[i]===6?8.5:2.1;   // 6: Bruchstein, ein Block zeigt kaum Fugen
      U[i*3]=(ay>.7?x:ax>az?z:x)/s;U[i*3+1]=(ay>.7?z:y)/s;U[i*3+2]=erd?5:st.L;for(let k=0;k<3;k++)C[i*3+k]=B.C[i*3+k]*st.tint[k];}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));g.setAttribute('aU',new THREE.BufferAttribute(U,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,st.mat);m.castShadow=schatten!==false;m.receiveShadow=true;m.userData.sonne=0;return m;}
  /* behauener oder gebrochener Stein: Quader mit verzogenen Ecken */
  const KF=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[2,3,7,6],[4,5,1,0]];
  function klotz(B,x,y,z,sx,sy,sz,hell,kipp){const k=kipp==null?.5:kipp,[a0,a1]=B.lag===6?[.92,1.08]:[.72,1.18],q=new THREE.Quaternion().setFromEuler(_e.set(zw(-k,k),zw(0,6.28),zw(-k,k),'YXZ')),o=new THREE.Vector3(x,y,z),V=[];
    for(let i=0;i<8;i++)V.push(new THREE.Vector3(((i&1)-.5)*sx*zw(a0,a1),(((i>>1)&1)-.5)*sy*zw(a0,a1),(((i>>2)&1)-.5)*sz*zw(a0,a1)).applyQuaternion(q).add(o));
    for(const f of KF)for(const t of[[f[0],f[2],f[1]],[f[0],f[3],f[2]]]){const v=t.map(i=>V[i]);if(B.lag===6){_a.subVectors(V[f[2]],V[f[0]]);_b.subVectors(V[f[1]],V[f[3]]);}else{_a.subVectors(v[1],v[0]);_b.subVectors(v[2],v[0]);}_a.cross(_b).normalize();/* Bruchstein: eine Fläche je Seite, kein Knick wie gefaltetes Papier */for(const p of v){B.P.push(p.x,p.y,p.z);B.N.push(_a.x,_a.y,_a.z);B.C.push(hell,hell,hell);B.L.push(B.lag);}}}
  /* weiche Fläche aus einem Punktgitter (Zeile j, Spalte i); null = Loch. hell(i,j) je Ecke */
  function gitter(B,Q,nu,nv,hell){const N=Q.map(()=>new THREE.Vector3()),T=[];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;for(const t of[[a,c,b],[b,c,d]]){if(t.some(k=>!Q[k]))continue;const[p,q,r]=t.map(k=>Q[k]);_a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);_b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);_a.cross(_b);if(_a.y<0){_a.negate();t.reverse();}for(const k of t)N[k].add(_a);T.push(t);}}
    for(const n of N)n.normalize();
    for(const t of T)for(const k of t){const p=Q[k],h=hell(k%(nu+1),k/(nu+1)|0);B.P.push(p[0],p[1],p[2]);B.N.push(N[k].x,N[k].y,N[k].z);B.C.push(h,h,h);B.L.push(B.lag);}}
  /* Reisigbündel (Faschine): rund, Ruten stehen an den Enden heraus, zwei dunkle Weidenbänder. Achse in Richtung (ex,ey,ez), Länge l, Dicke r */
  const BUND=new THREE.CylinderGeometry(1,1,1,6,1).toNonIndexed(),BAND=new THREE.CylinderGeometry(1,1,1,6,1,true).toNonIndexed(),RUTE=new THREE.CylinderGeometry(.6,1,1,3,1,true).toNonIndexed(),_y=new THREE.Vector3(0,1,0),_d=new THREE.Vector3();
  const walze=(B,g,cx,cy,cz,d,l,r,farbe,h,glatt)=>form(B,g,_m.compose(new THREE.Vector3(cx,cy,cz),new THREE.Quaternion().setFromUnitVectors(_y,d),new THREE.Vector3(r,l,r)),farbe,h,glatt);
  function faschine(B,x,y,z,ex,ey,ez,l,r){const d=_d.set(ex,ey,ez).normalize().clone(),h=zw(.8,1.15),a=d.z,c=-d.x,w=Math.hypot(a,c)||1,qx_=a/w,qz_=c/w;
    walze(B,BUND,x,y,z,d,l,r*.76,[0x46331d,0x523c24,0x3b2c19][(zf()*3)|0],h,true);
    for(const t of[-.29,.29])walze(B,BAND,x+d.x*l*t,y+d.y*l*t,z+d.z*l*t,d,.07,r*.93,0x2f2316,1,true);
    for(let k=0;k<9;k++){const w_=k/9*6.28+zf()*.6,rr=r*zw(.7,1),ox=qx_*Math.cos(w_)*rr,oy=Math.sin(w_)*rr,oz=qz_*Math.cos(w_)*rr,v=zw(-.14,.14),ll=l*zw(.8,1.28);
      walze(B,RUTE,x+ox+d.x*v,y+oy+d.y*v,z+oz+d.z*v,_d.set(d.x+zw(-.07,.07),d.y+zw(-.07,.07),d.z+zw(-.07,.07)).normalize(),ll,zw(.03,.05),zf()<.3?0x9a7a4c:zf()<.6?0x7a5c36:0x57422a,zw(.85,1.15));}}
  /* loses Reisig: dünne krumme Zweige */
  function reisig(B,x,y,z,l){const w=zw(0,6.28),kx=Math.cos(w)*l/2,kz=Math.sin(w)*l/2,m=[x+zw(-.12,.12),y+zw(.04,.13),z+zw(-.12,.12)],f=zf()<.4?0x8a6d43:0x54402a;zweig(B,[x-kx,y,z-kz],m,.028,f);zweig(B,m,[x+kx,y+zw(-.02,.08),z+kz],.02,f);}
  function zweig(B,a,b,r,f){const d=_d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length()||1e-3;walze(B,RUTE,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d.divideScalar(l),l,r,f,zw(.85,1.12));}
  /* Tor zerschlagen: Stümpfe in den Angeln, gesplitterte Bohlen in der Durchfahrt, Fallgatter verbogen und heruntergebrochen. Örtlich: x quer, z nach außen */
  function tor(w,hoch,seed){saat(seed||3);const B=neu(),r=w/2,h=Math.max(2.4,hoch||3.4);
    for(const s of[-1,1]){const n=6,br=(r-.08)/n;for(let i=0;i<n;i++){const x=s*(r-.06-(i+.5)*br),rest=Math.max(.15,h*(.62-i*.11)*zw(.55,1.15));if(i>3&&zf()<.55)continue;
          kasten(B,x,rest/2,zw(-.05,.05),br-.03,rest,.11,HOLZ,0,0,zw(-.04,.04));kasten(B,x+s*zw(-.04,.04),rest+.16,0,br*.45,zw(.25,.55),.07,HELL,zw(-.25,.25),0,zw(-.35,.35));}   // helle Bruchspitzen
        for(const y of[.45,h*.55])if(y<h*.5||zf()<.6)kasten(B,s*(r-.45),y*zw(.9,1),.09,.8,.1,.05,EISEN,0,0,s*zw(.1,.5));
        kasten(B,s*(r-.55),h*zw(.55,.7),zw(-.5,-.3),.95,1.3,.09,ALT,zw(.4,.7),s*zw(.5,.9),s*zw(.2,.45));}   // ein Flügelrest hängt schief nach innen
    for(let k=0;k<22;k++){const l=zw(.5,2.1),x=zw(-r+.3,r-.3),z=zw(-2.8,.7);kasten(B,x,.05+zf()*.09,z,zw(.14,.34),zw(.06,.11),l,zf()<.3?HELL:zf()<.5?HOLZ:ALT,zw(-.12,.12),zw(0,3.14),zw(-.14,.14));}
    for(let k=0;k<26;k++)kasten(B,zw(-r,r),.03,zw(-3.2,1.6),zw(.04,.09),.03,zw(.15,.5),HELL,0,zw(0,3.14),0);   // Splitter
    for(let k=0;k<10;k++)brocken(B,(zf()<.5?-1:1)*zw(r*.55,r-.1),.1,zw(-1.2,1),zw(.1,.26),MAUER[k%4]);
    /* Fallgatter: unten aus der Führung gerissen, liegt schräg und geknickt in der Durchfahrt */
    {const G=(u,v)=>{const x=-r+.25+u*(w-.5),kn=Math.sin(u*3.14159)*.55;return v<.55?[x,.12+v*2.1+kn*v*.5,.75-v*.5-kn*(1-v)]:[x+(u-.5)*.35*(v-.55),1.28+(v-.55)*.55+kn*.28,.48-(v-.55)*3.4-kn*.45];},N=7,Mv=6;
      for(let i=0;i<=N;i++){for(let j=0;j<Mv;j++){if((i===2||i===5)&&j===Mv-1)continue;stab(B,G(i/N,j/Mv),G(i/N,(j+1)/Mv),.045,EISEN);}stab(B,G(i/N,0),[G(i/N,0)[0]+zw(-.1,.1),.02,G(i/N,0)[2]+zw(.1,.4)],.03,EISEN);}
      for(let j=1;j<=Mv;j+=1)for(let i=0;i<N;i++){if(j===4&&i>4)continue;stab(B,G(i/N,j/Mv),G((i+1)/N,j/Mv),.04,EISEN);}}
    return netz(B);}
  /* Risse: feine dunkle Fugen, die den Steinlagen folgen (treppenförmig); pt(l,y)->Weltpunkt auf der Mauerfläche */
  function fugen(pt,hw,yu,yo,stufe,seed){saat(seed);const B=neu(),LAGE=.3;for(let k=0;k<(stufe>1?5:2);k++){let l=zw(-hw*.7,hw*.7),y=yo-zw(.1,.6);const r=zf()<.5?-1:1;
      for(let s=0;s<(stufe>1?7:5)&&y>yu+.5;s++){const y2=y-LAGE*zw(.85,1.15),l2=l+r*zw(.12,.42);stab(B,pt(l,y),pt(l+zw(-.03,.03),y2),.017,0x55493b,1);if(zf()<.85)stab(B,pt(l,y2),pt(l2,y2+zw(-.02,.02)),.014,0x55493b,1);l=l2;y=y2;}}
    return netz(B,false);}
  /* abgeplatzte Stellen: die Schale ist weg, darunter liegt dunkles Füllmauerwerk */
  function abplatz(pt,hw,yu,yo,n,seed,st){saat(seed);const B=neu();for(let k=0;k<n;k++){const l=zw(-hw*.75,hw*.75),y=yo-zw(.3,1.9),rx=zw(.18,.5),ry=rx*zw(.5,.8),M_=pt(l,y),R=[];
      for(let i=0;i<9;i++){const w=i/9*6.283,f=zw(.6,1.25);R.push(pt(l+Math.cos(w)*rx*f,y+Math.sin(w)*ry*f));}
      for(let i=0;i<9;i++){const t=[M_,R[i],R[(i+1)%9]];_a.set(t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]);_b.set(t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2]);_a.cross(_b).normalize();t.forEach((p,j)=>{const h=j?.62:.46;B.P.push(p[0],p[1],p[2]);B.N.push(_a.x,_a.y,_a.z);B.C.push(h,h,h);B.L.push(0);});}
      for(let i=0;i<5;i++){const q=pt(l+zw(-rx,rx)*.7,y+zw(-ry,ry)*.6);klotz(B,q[0],q[1],q[2],zw(.1,.22),zw(.07,.14),zw(.08,.16),zw(.6,.9),.3);}
      for(let i=0;i<4;i++){const q=pt(l+(i-1.5)*rx*.5,y-ry*zw(.95,1.15));klotz(B,q[0],q[1],q[2],zw(.18,.3),.09,.12,zw(1,1.12),.1);}}
    return mauerNetz(B,st,false);}
  /* Faschinen, Erdkörbe und Balken; nach Höhe sortiert, damit die Füllung sichtbar von unten wächst. P: [x,y,z,dreh,art] */
  function fuellung(P,seed){saat(seed);const B=neu(),ende=[];
    for(const[x,y,z,ry,art]of P){const c=Math.cos(ry),s=Math.sin(ry);
      if(art===0)faschine(B,x,y,z,c,zw(-.06,.06),-s,zw(1.5,2.2),zw(.22,.31));
      else if(art===1){const r=zw(.32,.42),o_=new THREE.Vector3(zw(-.2,.2),1,zw(-.2,.2)).normalize();walze(B,BUND,x,y+.05,z,o_,.62,r,0x6d5130,zw(.85,1.1),true);for(const t of[-.22,0,.22])walze(B,BAND,x+o_.x*t,y+.05+o_.y*t,z+o_.z*t,o_,.07,r*1.05,0x3a2a18,1,true);brocken(B,x+o_.x*.3,y+.3,z+o_.z*.3,r*.8,0x54432f);}
      else kasten(B,x,y+zw(-.05,.1),z,zw(2.2,3.2),.2,.24,zf()<.5?HOLZ:ALT,0,ry+zw(-.3,.3),zw(-.1,.1));
      ende.push(B.P.length/3);}
    const m=netz(B);m.userData.ende=ende;return m;}
  /* Schirm: Weidengeflecht auf Holzrahmen, mannshoch */
  function schirmGeo(){saat(11);const B=neu();for(const x of[-.85,0,.85]){kasten(B,x,.95,0,.09,1.9,.09,ALT);stab(B,[x,1.35,-.05],[x,.02,-.75],.04,ALT);}
    for(let j=0;j<13;j++){const y=.16+j*.135;for(let i=0;i<4;i++)kasten(B,-.66+i*.44,y,((i+j)%2?.05:-.01),.46,.115,.05,j%3?0x8d7144:0x76603b,0,((i+j)%2?.13:-.13),0);}
    return geo(B);}
  /* Setzschild (Pavese): hochrechteckig, Mittelrinne, Stütze, gebraucht. Die Volksfarbe kommt je Instanz, die Bahnen sind fast weiß und nehmen sie an */
  function paveseGeo(){saat(23);const B=neu();for(const s of[-1,1]){kasten(B,s*.22,.78,0,.31,1.4,.07,0xffffff,0,s*.13,0,zw(.9,1));kasten(B,s*.4,.78,-.025,.06,1.44,.08,0x6a5a48,0,0,0);}
    kasten(B,0,.78,.065,.17,1.46,.09,0xe6dcc4);kasten(B,0,1.52,.02,.78,.08,.1,0x5a4a3a);kasten(B,0,.06,.02,.78,.08,.1,0x5a4a3a);kasten(B,0,1.12,.12,.11,.11,.05,0x9a9288);
    for(let k=0;k<7;k++)kasten(B,zw(-.32,.32),zw(.2,1.35),.075,zw(.02,.05),zw(.08,.22),.02,0x4a3f34,0,0,zw(-1,1));
    stab(B,[0,1.05,-.06],[0,.02,-.62],.035,HOLZ);return geo(B);}
  /* zwei Sturmleitern nebeneinander, liegend entlang z (Länge l) */
  function leiterGeo(l){saat(31);const B=neu();for(const x0 of[-.75,.75]){for(const s of[-.27,.27])stab(B,[x0+s,.12,-l/2],[x0+s,.12,l/2],.065,HOLZ);for(let z=-l/2+.3;z<l/2;z+=.42)stab(B,[x0-.27,.12,z],[x0+.27,.12,z],.04,HELL);}return geo(B);}
  const instanz=(g,n,farbig)=>{const m=new THREE.InstancedMesh(g,M().clone(),n);if(farbig)for(let i=0;i<n;i++)m.setColorAt(i,_c.set(0xffffff));   // Farbe je Stück muss vor dem ersten Zeichnen da sein
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.castShadow=true;m.receiveShadow=true;m.userData.sonne=0;return m;};
  /* Wandflächen am Schaden fein zerlegen und auf eine zackige Oberkante heruntersetzen. E: {hb,hw,…}, lk(e,Ecke,Versatz) -> [Abstand nach außen, längs], kappe(e,l) -> Höhe im Netz (Burg 021b, Stadt 029c) */
  function kerbe(g0,E,lk_,kappe){const g=g0.index?g0.toNonIndexed():g0,N=Object.keys(g.attributes),A=N.map(k=>g.attributes[k]),W_=A.reduce((s,a)=>s+a.itemSize,0),ip=N.indexOf('position'),iv=N.indexOf('aU'),ab_=A.map((a,i)=>A.slice(0,i).reduce((s,x)=>s+x.itemSize,0));
    const ecke=i=>{const v=new Array(W_);A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)v[ab_[k]+c]=a.array[i*a.itemSize+c];});return v;},px=ab_[ip],pv=iv<0?-1:ab_[iv]+1,Z=N.map(()=>[]);
    let vk=0;for(let i=0;pv>=0&&!vk&&i+2<g.attributes.position.count;i+=3){const t=[ecke(i),ecke(i+1),ecke(i+2)];for(const[a,b]of[[0,1],[1,2],[2,0]]){const u=t[a],v=t[b],dy=u[px+1]-v[px+1];if(Math.abs(dy)>1&&Math.abs(u[px]-v[px])<.05&&Math.abs(u[px+2]-v[px+2])<.05){vk=(u[pv]-v[pv])/dy;break;}}}   // Texturhöhe je Meter Mauer
    const lk=(e,v)=>lk_(e,v,px);
    const deck=(t,e)=>{const[a,b,c]=t,ux=b[px]-a[px],uy=b[px+1]-a[px+1],uz=b[px+2]-a[px+2],vx=c[px]-a[px],vy=c[px+1]-a[px+1],vz=c[px+2]-a[px+2],ny=uz*vx-ux*vz,l=Math.hypot(uy*vz-uz*vy,ny,ux*vy-uy*vx);
      return Math.abs(ny)>.8*l&&t.some(v=>{const[d,q]=lk(e,v);return Math.abs(d)<=e.hb+1.5&&Math.abs(q)<=e.hw+1.3&&v[px+1]>kappe(e,q)+.02;});};
    const gib=(t,e)=>{if(e&&deck(t,e))return;for(const v of t){const w=v.slice();if(e){const[d,l]=lk(e,w);if(Math.abs(d)<=e.hb+1.5&&Math.abs(l)<=e.hw+1.3){const cap=kappe(e,l),y=w[px+1];if(y>cap){w[px+1]=cap;if(pv>=0)w[pv]+=(cap-y)*vk;}}}A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)Z[k].push(w[ab_[k]+c]);});}};
    const teile=(t,e,tief)=>{const L=t.map(v=>lk(e,v)[1]);let b=0,bd=0;for(let k=0;k<3;k++){const d=Math.abs(L[k]-L[(k+1)%3]);if(d>bd){bd=d;b=k;}}if(bd<=.5||tief>9){gib(t,e);return;}const a=t[b],c=t[(b+1)%3],r=t[(b+2)%3],h=a.map((x,i)=>(x+c[i])/2);teile([a,h,r],e,tief+1);teile([h,c,r],e,tief+1);};
    for(let i=0;i+2<g.attributes.position.count;i+=3){const t=[ecke(i),ecke(i+1),ecke(i+2)];const e=E.find(e=>{const q=t.map(v=>lk(e,v)),d=q.map(p=>p[0]),l=q.map(p=>p[1]);return Math.max(...d)>=-e.hb-1.5&&Math.min(...d)<=e.hb+1.5&&Math.max(...l)>=-e.hw-1.3&&Math.min(...l)<=e.hw+1.3;});if(e)teile(t,e,0);else gib(t,null);}
    const n=new THREE.BufferGeometry();N.forEach((k,i)=>n.setAttribute(k,new THREE.BufferAttribute(new A[i].array.constructor(Z[i]),A[i].itemSize,A[i].normalized)));n.computeBoundingSphere();if(g!==g0)g.dispose();return n;}
  return{kerbe,tor,fugen,abplatz,wandstoff,mauerNetz,klotz,gitter,faschine,reisig,brocken,saat,zw,zf,fuellung,schirmGeo,paveseGeo,leiterGeo,instanz,M,neu,geo,netz,kasten,stab};
})();
