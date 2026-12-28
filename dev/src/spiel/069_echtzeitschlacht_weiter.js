function buildHorse(opt){opt=opt||{};const T=THREE,TAU=Math.PI*2,F=opt.lo?0.45:1,rs=(n,m)=>Math.max(m,Math.round(n*F)),HI=!opt.lo;
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
  // Fell: u = rundum (Naht unten), v = längs -> Bauch/Kehle/Beinrückseite dunkler, Haarstrich längs
  const coat=(()=>{const[c,x]=cv(256,256);const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#8c8c8c');g.addColorStop(0.25,'#dcdcdc');g.addColorStop(0.5,'#ffffff');g.addColorStop(0.75,'#dcdcdc');g.addColorStop(1,'#8c8c8c');x.fillStyle=g;x.fillRect(0,0,256,256);
    if(!FIGKLEIN)for(let i=0;i<5200;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*0.06})`;x.fillRect(Math.random()*256,Math.random()*256,1,3+Math.random()*3);}for(let i=0;i<1400;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*0.06})`;x.fillRect(Math.random()*256,Math.random()*256,1,3);}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;})();
  const hairT=(()=>{const[c,x]=cv(128,128);x.fillStyle='#ffffff';x.fillRect(0,0,128,128);for(let i=0;i<300;i++){x.fillStyle=`rgba(0,0,0,${0.12+Math.random()*0.4})`;x.fillRect(Math.random()*128,0,1+Math.random()*1.5,128);}for(let i=0;i<80;i++){x.fillStyle=`rgba(255,255,255,${0.1+Math.random()*0.2})`;x.fillRect(Math.random()*128,0,1,128);}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;})();
  const clothT=(()=>{const[c,x]=cv(256,256);x.fillStyle='#d8d8d8';x.fillRect(0,0,256,256);x.fillStyle='#c9a24e';x.fillRect(0,0,256,14);x.fillRect(0,242,256,14);for(let i=0;i<256;i+=18){x.beginPath();x.moveTo(i,242);x.lineTo(i+9,256);x.lineTo(i+18,242);x.fill();}return new T.CanvasTexture(c);})();
  const P=o=>matteM(new T.MeshPhongMaterial(o));
  const M={coat:P({map:coat,shininess:28,specular:'#3a3028'}),dark:P({color:'#1c140e',shininess:10}),hair:P({color:'#231a12',map:hairT,shininess:14,specular:'#2a221a',side:T.DoubleSide}),eye:P({color:'#0b0705',shininess:90,specular:'#9a9a9a'}),hoof:P({color:'#2a241e',shininess:30}),cloth:P({map:clothT,shininess:8,side:T.DoubleSide}),leather:P({color:'#3e2716',shininess:15}),metal:P({color:'#b8903f',shininess:60,specular:'#806030'})};
  M.coat.userData.k='coat';M.cloth.userData.k='scutum';
  const root=new T.Group(),bones=[];const mesh=(g,m,par,pos,rot,sc)=>{const o=new T.Mesh(g,m);if(pos)o.position.set(...pos);if(rot)o.rotation.set(...rot);if(sc)o.scale.set(...sc);(par||root).add(o);return o;};
  const grp=(par,pos)=>{const g=new T.Group();if(pos)g.position.set(...pos);(par||root).add(g);return g;};
  const V3=(x,y,z)=>new T.Vector3(x,y,z),X=V3(1,0,0);
  // Catmull-Rom über Kontrollpunkt-Tabellen
  const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return 0.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);};
  const spl=(Pt,sub)=>{const out=[],K=Pt[0].length,L=Pt.length;for(let i=0;i<L-1;i++){const p0=Pt[Math.max(0,i-1)],p1=Pt[i],p2=Pt[i+1],p3=Pt[Math.min(L-1,i+2)];for(let s=0;s<sub;s++){const t=s/sub,r=[];for(let k=0;k<K;k++)r.push(cr(p0[k],p1[k],p2[k],p3[k],t));out.push(r);}}out.push(Pt[L-1].slice());return out;};
  // Loft: Ringe {c,s,u,rx,ry}; Normalen = s x u Richtung Spine
  const loft=(R,n,o)=>{o=o||{};const open=o.a0!=null,a0=open?o.a0:-Math.PI/2,a1=open?o.a1:a0+TAU,pos=[],uv=[],idx=[],L=R.length,W=n+1;let len=0;
    for(let i=0;i<L;i++){const r=R[i];if(i)len+=r.c.distanceTo(R[i-1].c);for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n,ca=Math.cos(a),sa=Math.sin(a),k=o.sh?o.sh(a):1;const p=r.c.clone().addScaledVector(r.s,r.rx*ca*k).addScaledVector(r.u,r.ry*sa);if(o.bump)o.bump(p,r.c);pos.push(p.x,p.y,p.z);uv.push(j/n,len*(o.vs||1.5));}}
    for(let i=0;i<L-1;i++)for(let j=0;j<n;j++){const a=i*W+j,b=a+W;idx.push(a,a+1,b,b,a+1,b+1);}
    const cap=(i,dir)=>{const r=R[i],t=R[Math.min(L-1,i+1)].c.clone().sub(R[Math.max(0,i-1)].c).normalize(),p=r.c.clone().addScaledVector(t,dir*Math.min(r.rx,r.ry)*0.5),pi=pos.length/3;pos.push(p.x,p.y,p.z);uv.push(0.5,i?len*(o.vs||1.5):0);for(let j=0;j<n;j++){const a=i*W+j;if(dir<0)idx.push(pi,a+1,a);else idx.push(pi,a,a+1);}};
    if(!open){if(o.c0)cap(0,-1);if(o.c1)cap(L-1,1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(!open){const N=g.attributes.normal;for(let i=0;i<L;i++){const a=i*W,b=a+n,v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z);}}
    return g;};
  // Ringe entlang einer Kurve in der yz-Ebene: [z,y,rx,ry,off]
  const curveRings=S=>S.map((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],t=V3(0,b[1]-a[1],b[0]-a[0]).normalize(),u=V3(0,t.z,-t.y);return{c:V3(0,p[1],p[0]).addScaledVector(u,p[4]||0),s:X,u,rx:p[2],ry:p[3],t};});
  // ---- Rumpf: [z, Oberlinie, Unterlinie, Halbbreite]
  const BODY=[[-0.84,1.36,1.22,0.05],[-0.8,1.43,1.03,0.15],[-0.72,1.47,0.93,0.215],[-0.58,1.48,0.87,0.245],[-0.4,1.465,0.845,0.25],[-0.2,1.435,0.805,0.255],[0.02,1.43,0.78,0.26],[0.22,1.45,0.785,0.255],[0.4,1.51,0.805,0.24],[0.54,1.53,0.845,0.22],[0.65,1.5,0.885,0.185],[0.72,1.4,0.95,0.13],[0.76,1.26,1.03,0.06]];
  const BS=spl(BODY,rs(4,2)),bAt=z=>{for(let i=0;i<BS.length-1;i++)if(z<=BS[i+1][0]){const f=Math.max(0,(z-BS[i][0])/(BS[i+1][0]-BS[i][0]));return BS[i].map((v,k)=>v+(BS[i+1][k]-v)*f);}return BS[BS.length-1];};
  const BUMP=[];for(const sx of[-1,1])BUMP.push([sx*0.2,1.2,0.43,0.17,0.032],[sx*0.2,1.25,-0.5,0.2,0.036],[sx*0.09,0.99,0.62,0.1,0.03],[sx*0.17,0.98,-0.66,0.12,0.02]);BUMP.push([0,1.475,-0.52,0.07,-0.012],[0,1.53,0.4,0.08,0.008]);
  const bump=(p,c)=>{let d=0;for(const b of BUMP){const dx=p.x-b[0],dy=p.y-b[1],dz=p.z-b[2];d+=b[4]*Math.exp(-(dx*dx+dy*dy+dz*dz)/(b[3]*b[3]));}if(d){const r=V3(p.x-c.x,p.y-c.y,p.z-c.z).normalize();p.addScaledVector(r,d);}};
  const shB=a=>1+0.1*Math.sin(a);
  mesh(loft(BS.map(p=>({c:V3(0,(p[1]+p[2])/2,p[0]),s:X,u:V3(0,1,0),rx:p[3],ry:(p[1]-p[2])/2})),rs(28,10),{sh:shB,bump,c0:1,c1:1}),M.coat);
  // ---- Hals
  const NECK=[[0.4,1.22,0.19,0.3,0],[0.56,1.36,0.165,0.26,0],[0.68,1.52,0.13,0.215,0.012],[0.78,1.66,0.105,0.175,0.016],[0.87,1.78,0.09,0.14,0.012],[0.94,1.87,0.076,0.105,0],[0.98,1.92,0.05,0.06,-0.01]];
  const NS=spl(NECK,rs(4,2)),NR=curveRings(NS);mesh(loft(NR,rs(20,8),{c1:1}),M.coat);
  // ---- Kopf: Achse vom Genick nach vorn-unten; [t, rx, ry, off(+ = Stirnseite)]
  const H0=V3(0,1.9,0.95),HD=V3(0,-0.8,0.6),HL=0.56;
  const HEAD=[[-0.06,0.06,0.065,-0.01],[0.06,0.08,0.105,-0.03],[0.2,0.088,0.12,-0.045],[0.34,0.078,0.095,-0.022],[0.55,0.06,0.074,-0.005],[0.78,0.054,0.066,-0.004],[0.92,0.058,0.07,-0.01],[1.0,0.046,0.055,-0.016]];
  const HS=spl(HEAD,rs(3,2)),HU=V3(0,HD.z,-HD.y);
  const hf=t=>{let a=HS[0],b=HS[1];for(let i=0;i<HS.length-1;i++){a=HS[i];b=HS[i+1];if(t<=b[0])break;}const f=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))),q=a.map((v,k)=>v+(b[k]-v)*f);return{c:H0.clone().addScaledVector(HD,q[0]*HL).addScaledVector(HU,q[3]),rx:q[1],ry:q[2]};};
  const hp=(t,ax,ay)=>{const h=hf(t);return h.c.clone().addScaledVector(X,ax*h.rx).addScaledVector(HU,ay*h.ry);};
  mesh(loft(HS.map(p=>({c:H0.clone().addScaledVector(HD,p[0]*HL).addScaledVector(HU,p[3]),s:X,u:HU,rx:p[1],ry:p[2]})),rs(18,8),{sh:a=>1+0.08*Math.sin(a),c0:1,c1:1}),M.coat);
  const orient=(o,dir)=>{o.quaternion.setFromUnitVectors(V3(0,1,0),dir.clone().normalize());};
  for(const s of[-1,1]){
    const eg=new T.SphereGeometry(0.019,rs(10,6),rs(8,4));mesh(eg,M.eye,root,hp(0.31,s*0.86,0.45).toArray());
    if(HI)mesh(new T.SphereGeometry(0.02,8,6),M.coat,root,hp(0.29,s*0.78,0.6).toArray(),null,[0.6,0.4,1.3]);
    const eGeo=new T.ConeGeometry(0.03,0.12,rs(8,5));eGeo.translate(0,0.06,0);eGeo.scale(1,1,0.55);const ear=mesh(eGeo,M.coat,root,hp(0.0,s*0.55,0.75).toArray());orient(ear,V3(s*0.28,0.92,0.18));
    if(HI){const iGeo=new T.ConeGeometry(0.018,0.09,6);iGeo.translate(0,0.05,0.008);iGeo.scale(1,1,0.4);const ie=mesh(iGeo,M.dark,root,hp(0.0,s*0.55,0.75).toArray());orient(ie,V3(s*0.28,0.92,0.18));}
    mesh(new T.SphereGeometry(0.016,rs(8,5),rs(6,4)),M.dark,root,hp(0.965,s*0.62,0.1).addScaledVector(HD,0.006).toArray(),null,[0.7,1,1.2]);}
  // Mähne (hängend, Haarstreifen) + Schopf
  const strip=(B,Tp,mat)=>{const pos=[],uv=[],idx=[],n=B.length;for(let i=0;i<n;i++){pos.push(...B[i].toArray(),...Tp[i].toArray());uv.push(i/(n-1)*3,0,i/(n-1)*3,1);if(i<n-1){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,mat);};
  {const MS=spl(NECK,rs(10,4)).filter(p=>p[0]>0.5),MR=curveRings(MS),Bs=[],Tp=[],Ub=[],Ut=[];let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
    MR.forEach((r,i)=>{const b=r.c.clone().addScaledVector(r.u,r.ry*0.97),f=i/(MR.length-1),L=(0.07+0.07*Math.sin(f*Math.PI))*(0.75+rnd()*0.5);Bs.push(b);Tp.push(b.clone().addScaledVector(X,0.045+r.rx*0.25).addScaledVector(r.u,0.01).add(V3(0,-L,0)));Ub.push(b.clone().addScaledVector(X,-0.005));Ut.push(b.clone().addScaledVector(r.u,0.03+rnd()*0.02).addScaledVector(X,0.02));});
    strip(Bs,Tp,M.hair);if(HI)strip(Ub,Ut,M.hair);
    const fb=[hp(-0.02,-0.3,0.95),hp(-0.02,0,1.02),hp(-0.02,0.3,0.95)],ft=[hp(0.2,-0.25,1.08),hp(0.24,0,1.1),hp(0.2,0.3,1.08)];strip(fb,ft,M.hair);}
  // Schweif
  {const TL=[[-0.8,1.38,0.04,0.04],[-0.87,1.36,0.05,0.05],[-0.93,1.25,0.065,0.058],[-0.97,1.08,0.07,0.062],[-0.985,0.9,0.085,0.064],[-0.98,0.72,0.08,0.055],[-0.96,0.6,0.04,0.028]];mesh(loft(curveRings(spl(TL,rs(3,2))),rs(12,6),{c1:1,vs:2}),M.hair);}
  // ---- Beine: [y, z, rx, rz] in Bein-Koordinaten
  const legRings=S=>S.map(p=>({c:V3(0,p[0],p[1]),s:X,u:V3(0,0,1),rx:p[2],ry:p[3]}));
  const LF=[[0.06,0,0.075,0.12],[-0.04,-0.005,0.08,0.125],[-0.12,0,0.075,0.105],[-0.26,0.005,0.058,0.075],[-0.38,0.008,0.046,0.055],[-0.48,0.01,0.05,0.058]];
  const LB=[[0.18,0,0.12,0.2],[0,-0.01,0.105,0.18],[-0.14,-0.03,0.085,0.135],[-0.27,-0.045,0.062,0.09],[-0.39,-0.055,0.048,0.062],[-0.48,-0.06,0.05,0.066]];
  const LL=[[0,0.002,0.05,0.056],[-0.05,-0.004,0.04,0.047],[-0.12,-0.01,0.033,0.043],[-0.28,-0.014,0.032,0.045],[-0.35,-0.022,0.04,0.054],[-0.39,-0.018,0.04,0.05],[-0.42,-0.004,0.033,0.038],[-0.45,0.01,0.037,0.042]];
  const HOOF=[[-0.445,0.012,0.038,0.043],[-0.475,0.018,0.044,0.05],[-0.505,0.024,0.05,0.058],[-0.51,0.024,0.05,0.058]];
  const lsub=rs(3,1),ln=rs(14,6);
  const geoU={f:loft(legRings(spl(LF,lsub)),ln,{c0:1}),b:loft(legRings(spl(LB,lsub)),ln,{c0:1})};
  const geoL={f:loft(legRings(spl(LL,lsub)),ln,{}),b:loft(legRings(spl([[0.03,-0.012,0.044,0.066],...LL.map((p,i)=>i===0?[0,-0.004,0.047,0.064]:i===1?[-0.06,-0.006,0.038,0.05]:p)],lsub)),ln,{})};
  const geoH=loft(legRings(HOOF),rs(14,6),{c1:1});
  const leg=(k,x,z,front)=>{const g=grp(root,[x,1.02,z]),w=front?'f':'b';mesh(geoU[w],M.coat,g);
    mesh(new T.SphereGeometry(0.052,rs(10,6),rs(8,4)),M.coat,g,[0,-0.48,front?0.012:-0.06],null,[0.95,1,1.1]);
    const kn=grp(g,[0,-0.48,front?0.01:-0.06]);mesh(geoL[w],M.coat,kn);mesh(geoH,M.hoof,kn);
    if(HI)for(let i=0;i<5;i++)mesh(new T.BoxGeometry(0.012,0.05,0.012),M.hair,kn,[(i-2)*0.012,-0.43,-0.035],[0.45,0,0]);
    bones.push([k,g]);bones.push([k+'2',kn,k]);};
  leg('hFL',0.125,0.5,true);leg('hFR',-0.125,0.5,true);leg('hBL',0.14,-0.55,false);leg('hBR',-0.14,-0.55,false);
  // ---- Zaumzeug
  const strap=(pts,r,mat,closed)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,!!closed),closed?16:Math.max(4,pts.length*3),r,rs(5,3),!!closed),mat);
  const ring=(t,e,n)=>{const h=hf(t),o=[];for(let k=0;k<(n||12);k++){const a=k/(n||12)*TAU;o.push(h.c.clone().addScaledVector(X,(h.rx+e)*Math.cos(a)*(1+0.08*Math.sin(a))).addScaledVector(HU,(h.ry+e)*Math.sin(a)));}return o;};
  if(HI){strap(ring(0.72,0.006),0.008,M.leather,true);strap(ring(0.02,0.008),0.008,M.leather,true);
    for(const s of[-1,1])strap([hp(0.03,s*1.08,0.05),hp(0.3,s*1.08,-0.15),hp(0.52,s*1.1,-0.25),hp(0.72,s*1.12,-0.1)],0.007,M.leather);
    strap([hp(0.1,-1.05,0.9),hp(0.1,0,1.12),hp(0.1,1.05,0.9)],0.007,M.leather);}
  for(const s of[-1,1]){const bt=hp(0.86,s*1.05,-0.45);mesh(new T.TorusGeometry(0.02,0.005,4,rs(10,6)),M.metal,root,bt.toArray(),[0,Math.PI/2,0]);
    const sp=V3(s*0.11,1.5,0.24),mid=bt.clone().lerp(sp,0.5).add(V3(s*0.02,-0.1,0));strap([bt,mid,sp],0.006,M.leather);}
  // ---- Satteldecke (folgt dem Rumpf) und Sattel
  {const nu=rs(14,5),nv=rs(8,3),pos=[],uv=[],idx=[];for(let i=0;i<=nv;i++){const z=-0.34+0.62*i/nv,s=bAt(z),cy=(s[1]+s[2])/2,ry=(s[1]-s[2])/2;for(let j=0;j<=nu;j++){const f=j/nu,a=Math.PI/2+(f-0.5)*2.3,e=0.02,sa=Math.sin(a),ca=Math.cos(a);pos.push((s[3]*(1+0.1*sa)+e)*ca,cy+(ry+e)*sa,z);uv.push(i/nv,f);}}
    for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*(nu+1)+j,b=a+nu+1;idx.push(a,a+1,b,a+1,b+1,b);}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(g,M.cloth);}
  mesh(new T.BoxGeometry(0.34,0.08,0.42),M.leather,root,[0,1.47,-0.02]);mesh(new T.BoxGeometry(0.3,0.1,0.06),M.leather,root,[0,1.51,0.2]);mesh(new T.BoxGeometry(0.3,0.08,0.05),M.leather,root,[0,1.5,-0.22]);
  if(HI)for(const s of[-1,1]){mesh(new T.BoxGeometry(0.012,0.3,0.03),M.leather,root,[s*0.2,1.3,0.06]);mesh(new T.TorusGeometry(0.035,0.007,4,8),M.metal,root,[s*0.21,1.13,0.06],[0,Math.PI/2,0],[1,0.8,1]);}
  if(opt.caparison){const cm=matteM(new T.MeshPhongMaterial({map:clothT,shininess:8,side:T.DoubleSide}));cm.userData.k='scutum';
    for(const sx of[-1,1]){const pg=new T.PlaneGeometry(1.5,0.62,rs(16,6),rs(6,2));const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),v=(0.31-y)/0.62;const top=Math.max(0,1-Math.abs(x)/0.75);p.setXYZ(i,sx*(0.23+0.06*(1-v)+v*0.1+Math.sin(x*14)*0.014*v),1.46+0.03*top-v*0.62,x);}pg.computeVertexNormals();mesh(pg,cm,root,[0,0,-0.02]);}
    const CR=NR.filter(r=>r.c.z>0.5).slice(0,-2).map(r=>({c:r.c,s:r.s,u:r.u,rx:r.rx*1.12+0.014,ry:r.ry*1.1+0.014}));mesh(loft(CR,rs(16,6),{a0:-Math.PI/2+0.55,a1:Math.PI*1.5-0.55}),cm);}
  root.userData.bones=bones;return root;}

function buildCav(opt){const g=new THREE.Group(),h=buildHorse(Object.assign({caparison:opt.type==='kn'},opt)),r=buildHero(Object.assign({},opt,{cav:true}));r.position.set(0,0.5,-0.04);g.add(h,r);g.userData.bones=h.userData.bones;return g;}

// ---------- Detaillierte Fußsoldaten in Kameranähe (Antike) ----------
const DETS={};
const DET_TYPE={latein:'leg',griechisch:'hop',punisch:'hop',aegyptisch:'hop',semitisch:'hop',persisch:'hop',berber:'hop',arabisch:'hop',afrikanisch:'hop',indisch:'hop'};
const DET_OR=new Set(['punisch','berber','aegyptisch','semitisch','persisch','steppe','arabisch','indisch']);
function detTypeOf(f){const e=ep(),o=DET_OR.has(facCul(f));{const cu=facCul(f);if(cu==='indigen'&&(e<=3||!(S.fac[f]&&S.fac[f].gun)))return'ind';if((cu==='afrikanisch'||cu==='habescha')&&e<=3)return'afr';if(cu==='indisch'&&e<=3)return'hin';if(cu==='arabisch'&&e<=1)return'ara';}if(e===2)return o?'ko':'kn';if(e===3)return o?'eo':'em';if(e===4)return'np';const c=facCul(f);return DET_TYPE[c]||'barb';}
function detTemplate(ty){if(DETS[ty])return DETS[ty];const[t1,md]=ty.split('_'),t0=t1==='ko'?'kn':t1==='eo'?'em':['ind','afr','ara','hin'].includes(t1)?'barb':t1,o={type:t0,lo:true,shield:'#d8d8d8',archer:md==='a',orient:t1==='ko'||t1==='eo'};const h=md==='c'?buildCav(o):buildHero(o);h.updateMatrixWorld(true);
  const bones=h.userData.bones||[],piv={},by=new Map();
  const par={};for(const[k,o,pk]of bones){const v=new THREE.Vector3();o.localToWorld(v);piv[k]=v;par[k]=pk||null;}
  const boneOf=o=>{for(let p=o;p;p=p.parent)for(const[k,b]of bones)if(p===b)return k;return'body';};DETS['_par_'+ty]=par;
  h.traverse(o=>{if(!o.isMesh)return;const bk=boneOf(o);let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));const key=bk+'|'+o.material.uuid;if(!by.has(key))by.set(key,{bk,m:o.material,L:[]});by.get(key).L.push(g);});
  const parts=[];for(const{bk,m,L}of by.values()){let n=0;for(const g of L)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),Uv=new Float32Array(n*2);let o=0;for(const g of L){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);Uv.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(Uv,2));G.computeBoundingSphere();parts.push({g:G,m,bk,par:par[bk]||null,piv:piv[bk]||null,tint:m.userData.k==='scutum'?1:m.userData.k==='coat'?2:0});}
  DETS[ty]=parts;return parts;}
const DET_MAX=140;
function detBuild(B){B.dets={};const dk=u=>detTypeOf(u.f)+(u.role==='missile'?'_a':u.role==='cav'?'_c':'');const tys=new Set(B.units.filter(u=>!u.gen).map(dk));for(const ty of tys){let T;try{T=detTemplate(ty);}catch(e){console.warn('Detail',e);continue;}B.dets[ty]=T.map(p=>{const im=new THREE.InstancedMesh(p.g,p.m,DET_MAX);im.frustumCulled=false;if(p.tint)for(let i=0;i<DET_MAX;i++)im.setColorAt(i,_C.set('#ffffff'));im.count=0;B.scene.add(im);return{im,tint:p.tint,bk:p.bk,piv:p.piv,par:p.par};});}B.det=Object.values(B.dets).flat();for(const u of B.units)u.dty=dk(u);}
const _MPOOL=[],_DR=new THREE.Matrix4(),_DT=new THREE.Matrix4(),_DM2=new THREE.Matrix4(),_DM=new THREE.Matrix4(),_DQ=new THREE.Quaternion(),_DE=new THREE.Euler(),_DS=new THREE.Vector3(0.9,0.9,0.9),_DP=new THREE.Vector3();
function detFrame(B){if(!B.dets)return;const on=BCAM.d<34;const cnt={};for(const k in B.dets)cnt[k]=0;
  if(on){const cx=BCAM.tx,cz=BCAM.tz,R=BCAM.d*0.9+6,c=[];for(const u of B.units){if(!active(u)||u.gen||u.ele||u.chr||u.cam||u.gear||!(u.role==='sword'||u.role==='spear'||u.role==='missile'||u.role==='cav'))continue;if(Math.hypot(u.x-cx,u.z-cz)>R+8)continue;for(const g of u.alive){const d=Math.hypot(g.x-cx,g.z-cz);if(d<R)c.push([d,g,u]);}}
    c.sort((a,b)=>a[0]-b[0]);const base=THREE.InstancedMesh.prototype.setMatrixAt;
    for(const[,g,u]of c.slice(0,DET_MAX*2)){const L=B.dets[u.dty];if(!L||cnt[u.dty]>=DET_MAX)continue;const n=cnt[u.dty];const mv=u.state==='move'||u.state==='routing',fi=u.engaged.length>0&&!mv,ph=B.t*(u.state==='routing'?11:8)+g.bi*1.37,sw=mv?Math.sin(ph)*0.55:0;
      const y=gh(g.x,g.z)+(mv?Math.abs(Math.cos(ph))*0.035:0);_DQ.setFromEuler(_DE.set(fi?0.06:0,u.th,0,'YXZ'));_DM.compose(_DP.set(g.x,y,g.z),_DQ,_DS);
      const stab=fi?Math.max(0,Math.sin(B.t*5+g.bi*2.1))**2:0;
      const hs=mv?Math.sin(ph*0.9)*0.6:fi?Math.sin(B.t*3+g.bi)*0.12:0;
      const arch=u.role==='missile',draw=arch&&!mv&&u.lastShot!=null&&B.t-u.lastShot<5?clamp(1-(u.fireT||0)/2.6,0,1):0;
      const ang=k=>{switch(k){case'legL':return sw;case'legR':return -sw;case'armR':return arch?-(draw*(u.dty==='kn_a'?0.45:1.45))+(mv?sw*0.4:0):(mv?sw*0.5:0)-stab*0.9;case'armL':return arch?-draw*1.05:0;case'kneeL':return mv?Math.max(0,-Math.cos(ph))*0.95:fi?0.12:0;case'kneeR':return mv?Math.max(0,Math.cos(ph))*0.95:fi?0.12:0;case'elR':return arch?0:mv?-0.2-sw*0.25:fi?-0.75*(1-stab)+0.1:0;
        case'hFL':case'hBR':return hs;case'hFR':case'hBL':return -hs;case'hFL2':case'hBR2':return mv?Math.max(0,Math.sin(ph*0.9+0.6))*0.9:0;case'hFR2':case'hBL2':return mv?Math.max(0,-Math.sin(ph*0.9+0.6))*0.9:0;}return 0;};
      const MM={};let mpi=0;const mOf=k=>{if(!k||k==='body')return _DM;if(MM[k])return MM[k];const D0=L.find(d=>d.bk===k),P0=D0?D0.piv:null,m=_MPOOL[mpi++]||(_MPOOL[mpi-1]=new THREE.Matrix4());if(!P0){MM[k]=_DM;return _DM;}
        _DT.makeTranslation(P0.x,P0.y,P0.z);_DR.makeRotationX(ang(k));_DM2.makeTranslation(-P0.x,-P0.y,-P0.z);m.copy(mOf(D0.par)).multiply(_DT).multiply(_DR).multiply(_DM2);MM[k]=m;return m;};
      for(const D of L){const M=mOf(D.bk);
        D.im.setMatrixAt(n,M);if(D.tint===1)D.im.setColorAt(n,_C.set(FACTIONS[u.f].color));else if(D.tint===2)D.im.setColorAt(n,_C.setHSL(0.07,0.4+(g.bi%5)*0.06,0.18+((g.bi*7)%9)*0.035));}
      base.call(B.mBody,g.bi,ZERO);base.call(B.mLimb,g.bi,ZERO);if(g.hi>=0)B.mHorse.setMatrixAt(g.hi,ZERO);if(g.ei>=0&&B.mEle)B.mEle.setMatrixAt(g.ei,ZERO);if(g.ci>=0&&B.mChr)B.mChr.setMatrixAt(g.ci,ZERO);if(g.ki>=0&&B.mCam)B.mCam.setMatrixAt(g.ki,ZERO);B.mHead.setMatrixAt(g.bi,ZERO);if(g.si>=0)B.mShield.setMatrixAt(g.si,ZERO);if(g.pi>=0)B.mSpear.setMatrixAt(g.pi,ZERO);if(g.wi>=0)(u.wpn==='sword'?B.mSword:B.mBow).setMatrixAt(g.wi,ZERO);cnt[u.dty]++;}}
  for(const k in B.dets)for(const D of B.dets[k]){D.im.count=cnt[k];D.im.instanceMatrix.needsUpdate=true;if(D.im.instanceColor)D.im.instanceColor.needsUpdate=true;}}
// ---------- Test: detailliertes Feldherrnmodell (GLB, Z-oben, Front −Y) ----------
const GENM={tpl:null,state:0};
function loadGenModel(){if(GENM.state)return;GENM.state=1;const go=()=>{try{fetch('models/general_rom.json').then(r=>r.json()).then(j=>{const bin=atob(j.glb),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);new THREE.GLTFLoader().parse(buf.buffer,'',g=>{g.scene.traverse(o=>{if(o.isMesh){const M=o.material,met=M.metalness||0;const c=M.color.clone();if(met>0.3)c.multiplyScalar(1.15);o.material=new THREE.MeshPhongMaterial({color:c,side:THREE.DoubleSide,shininess:met>0.3?60:8,specular:met>0.3?new THREE.Color('#6a5a40'):new THREE.Color('#151515')});}});GENM.tpl=g.scene;GENM.state=2;},()=>{GENM.state=3;});}).catch(()=>{GENM.state=3;});}catch(e){GENM.state=3;}};
  if(THREE.GLTFLoader)go();else{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';sc.onload=go;sc.onerror=()=>{GENM.state=3;};document.head.appendChild(sc);}}
// Testmodell abgeschaltet (zu detailarm); bleibt für spätere Modelle als Ladeweg
// setTimeout(loadGenModel,1500);
function makeGenModel(u){if(ep()>=2){try{const fc=new THREE.Color(FACTIONS[u.f].color),cl='#'+fc.clone().multiplyScalar(0.75).getHexString(),ty=['kn','kn','kn','em','np'][ep()];
    const g=buildCav({type:ty,cloak:cl,crest:'#'+fc.getHexString(),shield:'#'+fc.getHexString(),genCloak:true,orient:ep()<=3&&DET_OR.has(facCul(u.f))});g.traverse(o=>{if(o.isMesh&&o.material.userData.k==='coat'){o.material=o.material.clone();o.material.color.set(ep()>=3?'#2a1c14':'#e8e2d6');}if(o.isMesh&&o.material.userData.k==='scutum'){o.material=o.material.clone();o.material.color.set(fc);}});
    const B0={};for(const[k,o]of(g.userData.bones||[]))B0[k]=o;g.userData.walk=(t,k)=>{const s=Math.sin(t*6)*0.45*k,c=Math.cos(t*6);const set=(n,v)=>{if(B0[n])B0[n].rotation.x=v;};set('hFL',s);set('hBR',s);set('hFR',-s);set('hBL',-s);set('hFL2',k*Math.max(0,c)*0.8);set('hBR2',k*Math.max(0,c)*0.8);set('hFR2',k*Math.max(0,-c)*0.8);set('hBL2',k*Math.max(0,-c)*0.8);};
    const outer=new THREE.Group();outer.add(g);outer.scale.setScalar(0.92);return{outer,hero:g,piv:[],ph:0};}catch(e){console.warn('Feldherr',e);}}
  if(ep()<=1){try{const fc=new THREE.Color(FACTIONS[u.f].color),cl='#'+fc.clone().multiplyScalar(0.75).getHexString();const h=buildHero({cloak:cl,crest:'#'+fc.getHexString()});const outer=new THREE.Group();outer.add(h);outer.scale.setScalar(0.88);return{outer,hero:h,piv:[],ph:0};}catch(e){console.warn('Held',e);}}
  if(!GENM.tpl)return null;const m=GENM.tpl.clone(true);const fc=new THREE.Color(FACTIONS[u.f].color);
  m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();const n=o.name||'';if(/Cloak|Plume|Crest/i.test(n))o.material.color.lerp(fc,0.75);}});
  m.rotation.x=-Math.PI/2;m.updateMatrixWorld(true);const piv=[];
  const mk=(names,joint,amp,ph)=>{const p=new THREE.Group();p.position.set(...joint);m.add(p);m.updateMatrixWorld(true);for(const nm of names){const o=m.getObjectByName(nm);if(o)p.attach(o);}piv.push({p,amp,ph});};
  const leg=sd=>['Thigh_','Knee_','Greave_','Greave_Ridge_','Boot_','SandalStrap_'+sd+'_0','SandalStrap_'+sd+'_1','SandalStrap_'+sd+'_2'].map(x=>/Strap/.test(x)?x:x+sd);
  const arm=sd=>['UpperArm_','Elbow_','Forearm_','Bracer_','Hand_'].map(x=>x+sd).concat([0,1,2].map(i=>'Bracer_Rib_'+sd+'_'+i));
  mk(leg('L'),[-0.12,0,0.91],0.5,0);mk(leg('R'),[0.12,0,0.91],0.5,Math.PI);mk(arm('L'),[-0.25,0,1.3],0.3,Math.PI);mk(arm('R'),[0.25,0,1.3],0.3,0);
  const outer=new THREE.Group();outer.add(m);outer.scale.setScalar(0.85);return{outer,piv,ph:0};}
function figAnimAttr(geo,n){const a=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*2),2);a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aAnim',a);return a;}
const BGEO_SET=new Set(Object.values(BGEO).concat(Object.values(FIELDGEO),Object.values(WPNGEO),[SHGEO,FIGGEO.body,FIGGEO.limb,FIGGEO.horse,FIGGEO.gun,FIGGEO.engine,...FIGGEO.helm]));
const BMAT={fig:new THREE.MeshLambertMaterial(),tree:new THREE.MeshLambertMaterial({color:'#3f5a2e'}),arrow:new THREE.MeshBasicMaterial({color:'#2b2118'}),sel:new THREE.MeshBasicMaterial({color:'#e4b86c',transparent:true,opacity:0.95,depthWrite:false}),tgt:new THREE.MeshBasicMaterial({color:'#e0573c',transparent:true,opacity:0.95,depthWrite:false}),mark:new THREE.MeshBasicMaterial({color:'#f3e6c6',transparent:true,opacity:0.9,depthWrite:false})};
const ZERO=new THREE.Matrix4().makeScale(0,0,0),_SART=new THREE.Vector3(0.6,0.55,1.5);
const _M=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_E=new THREE.Euler(0,0,0,'YXZ'),_P=new THREE.Vector3(),_S1=new THREE.Vector3(1,1,1),_SC=new THREE.Vector3(0.85,0.85,0.85),_C=new THREE.Color();
const active=u=>u.state!=='fled';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fmtTime=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function minBy(arr,f){let b=null,bv=Infinity;for(const x of arr){const v=f(x);if(v<bv){bv=v;b=x;}}return b;}

function gh(x,z){const B=BATTLE;if(!B)return 0;let h=0;for(const k of B.hills){const dx=(x-k.x)/k.r,dz=(z-k.z)/k.r;h+=k.h*Math.exp(-(dx*dx+dz*dz));}
  if(B.river){const R=B.river,dz=(z-riverZ(x))/2.2,fd=R.fords.some(fx=>Math.abs(x-fx)<3.5);h-=(fd?0.25:0.8)*Math.exp(-dz*dz);}return h;}
function riverZ(x){const R=BATTLE.river;return R.z+R.a*Math.sin(x*R.f);}
function inRiver(x,z){const B=BATTLE;if(!B||!B.river)return false;if(Math.abs(z-riverZ(x))>1.9)return false;return!B.river.fords.some(fx=>Math.abs(x-fx)<3.5);}
const WEATHER={klar:{n:'Klar',ico:'☀',d:'Keine Einschränkungen.'},regen:{n:'Regen',ico:'🌧',d:'Bögen −25 %, Musketen −45 %, Reichweite −15 %, Reiterangriff −25 %, alle etwas langsamer.'},
  nebel:{n:'Nebel',ico:'🌫',d:'Sicht und Reichweite −40 %.'},schnee:{n:'Schnee',ico:'❄',d:'Alle Truppen 15 % langsamer.'},hitze:{n:'Hitze',ico:'🔥',d:'Truppen im Nahkampf ermüden und verlieren schneller Moral.'}};
const TERR_N={plain:'Offene Ebene: Raum für Reiterei.',rough:'Wald und Hügel: Wald bremst Reiter und schützt vor Pfeilen, Hügel geben Vorteil.',mountain:'Gebirgspass: steile Kämme an den Flanken, enger Durchgang in der Mitte.'};
function inFord(x,z){const B=BATTLE;if(!B||!B.river)return false;return Math.abs(z-riverZ(x))<=1.9&&B.river.fords.some(fx=>Math.abs(x-fx)<3.5);}
function inForest(x,z){return BATTLE.forests.some(f=>Math.hypot(x-f.x,z-f.z)<f.r);}

