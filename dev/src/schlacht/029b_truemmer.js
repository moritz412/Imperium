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
  const neu=()=>({P:[],N:[],C:[]});
  function form(B,g,mtx,farbe,hell){const p=g.attributes.position,i0=B.P.length/3;_c.set(farbe).convertSRGBToLinear();if(hell)_c.multiplyScalar(hell);
    for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,i+k).applyMatrix4(mtx));_a.subVectors(v[1],v[0]);_b.subVectors(v[2],v[0]);_a.cross(_b).normalize();for(const q of v){B.P.push(q.x,q.y,q.z);B.N.push(_a.x,_a.y,_a.z);B.C.push(_c.r,_c.g,_c.b);}}return i0;}
  const lage=(x,y,z,rx,ry,rz,sx,sy,sz)=>_m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(_e.set(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
  const kasten=(B,x,y,z,sx,sy,sz,farbe,rx,ry,rz,h)=>form(B,BOX,lage(x,y,z,rx||0,ry||0,rz||0,sx,sy,sz),farbe,h||zw(.82,1.12));
  const brocken=(B,x,y,z,r,farbe)=>form(B,STEINE,lage(x,y,z,zw(0,3),zw(0,3),zw(0,3),r*zw(.8,1.35),r*zw(.55,.95),r*zw(.8,1.25)),farbe,zw(.75,1.15));
  const stab=(B,a,b,r,farbe,h)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length()||1e-3;_m.compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(r,l,r));return form(B,ROHR,_m,farbe,h||zw(.85,1.12));};
  const geo=B=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.computeBoundingSphere();return g;};
  const netz=(B,schatten)=>{const m=new THREE.Mesh(geo(B),M());m.castShadow=schatten!==false;m.receiveShadow=true;m.userData.sonne=0;return m;};
  const HOLZ=0x6b4f34,ALT=0x57422d,HELL=0xb89a6c,EISEN=0x34302c,MAUER=[0xbdb3a0,0xa89f8d,0x968d7c,0xcbc1ac];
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
  /* Trümmerkegel einer Bresche: Brocken und Schotter über dem Schutt. punkte(k)->[x,y,z,Größe] in Weltkoordinaten */
  function schutt(P,seed,holz){saat(seed);const B=neu();for(const[x,y,z,r]of P)brocken(B,x,y,z,r,holz?(zf()<.5?HOLZ:ALT):MAUER[(zf()*4)|0]);return netz(B);}
  /* Schotterdecke: Gitter über dem aufgeschütteten Boden, nur wo pt(u,v)!=null. grund(Randpunkt) -> Fußpunkt der Böschung */
  function decke(nu,nv,pt,seed,farbe,grund){saat(seed);const B=neu(),Q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)Q.push(pt(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=Q[j*(nu+1)+i],b=Q[j*(nu+1)+i+1],c=Q[(j+1)*(nu+1)+i],d=Q[(j+1)*(nu+1)+i+1];for(const t of[[a,c,b],[b,c,d]]){if(t.some(q=>!q))continue;_a.set(t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]);_b.set(t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2]);_a.cross(_b).normalize();if(_a.y<0)_a.negate();_c.set(farbe).convertSRGBToLinear().multiplyScalar(zw(.8,1.25));for(const q of t){B.P.push(q[0],q[1],q[2]);
      B.N.push(_a.x,_a.y,_a.z);B.C.push(_c.r,_c.g,_c.b);}}}
    if(grund){const wand=(a,b)=>{if(!a||!b)return;const c=grund(a),d=grund(b);for(const t of[[a,c,b],[b,c,d]]){_a.set(t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]);_b.set(t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2]);_a.cross(_b).normalize();_c.set(farbe).convertSRGBToLinear().multiplyScalar(zw(.5,.8));for(const q of t){B.P.push(q[0],q[1],q[2]);B.N.push(_a.x,_a.y,_a.z);B.C.push(_c.r,_c.g,_c.b);}}};
      for(let j=0;j<nv;j++)for(const i of[0,nu])wand(Q[j*(nu+1)+i],Q[(j+1)*(nu+1)+i]);}   // Flanken bis zum Grund: eine Aufschüttung, kein schwebendes Tuch
    return netz(B,false);}
  /* Risse: dunkle, gezackte Spalten auf der Außenseite; pt(l,y)->Weltpunkt auf der Mauerfläche */
  function risse(pt,hw,yu,yo,stufe,seed){saat(seed);const B=neu();for(let k=0;k<(stufe>1?6:3);k++){let l=zw(-hw*.8,hw*.8),y=yo-zw(.1,1);for(let s=0;s<7&&y>yu+.4;s++){const l2=l+zw(-.45,.45),y2=y-zw(.35,.9);stab(B,pt(l,y),pt(l2,y2),stufe>1?.06:.035,0x4a4136,1);l=l2;y=y2;}}
    if(stufe>1)for(let k=0;k<16;k++){const q=pt(zw(-hw*.45,hw*.45),yo-zw(1.2,3.4));brocken(B,q[0],q[1],q[2],zw(.14,.34),0x4a4136);}
    return netz(B,false);}
  /* Faschinen, Erdkörbe und Balken; nach Höhe sortiert, damit die Füllung sichtbar von unten wächst. P: [x,y,z,dreh,art] */
  function fuellung(P,seed){saat(seed);const B=neu(),ende=[];
    for(const[x,y,z,ry,art]of P){const c=Math.cos(ry),s=Math.sin(ry);
      if(art===0){const l=zw(1.6,2.4),r=zw(.24,.34),kip=zw(-.12,.12);for(const[o,p,f]of[[0,0,0x7a5c34],[.17,.1,0x8d6c3e],[-.15,.13,0x66502f]])stab(B,[x-c*l/2+s*o,y-kip+p,z+s*l/2+c*o],[x+c*l/2+s*o,y+kip+p,z-s*l/2+c*o],r*.62,f);for(const t of[-.3,.3])kasten(B,x+c*l*t,y+.07,z-s*l*t,.09,r*2.1,r*2.1,0x3f2f1d,0,ry,0);}
      else if(art===1){const r=zw(.34,.45);stab(B,[x,y-.25,z],[x+zw(-.2,.2),y+.35,z+zw(-.2,.2)],r,0x8a6b42);brocken(B,x,y+.36,z,r*1.05,0x6d573d);}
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
  return{tor,schutt,decke,risse,fuellung,schirmGeo,paveseGeo,leiterGeo,instanz,M,neu,geo,netz,kasten,stab,brocken};
})();
