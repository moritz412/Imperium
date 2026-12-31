/* ====================================================================================================
   Bresche in der Stadtmauer (31.12., Moritz: „mit großen Steinblöcken, Staub, geborstenen Mauerkanten, gebrochenen Balken; Übergang ins Gelände ohne Kante“)
   Wie an der Burg (021b): Die heile Wand bleibt stehen und wird nur am Schaden aufgeschnitten. Drei Stufen: Zinnen weg und Risse, Ausbruch, Lücke mit Schuttkegel.
   Der Kegel folgt wandHoehe(): dort gehen die Männer hinüber. Nur Stein und Ziegel; Holzwände und die Zitadelle behalten das alte Bild. ?bresche=alt zeigt es überall.
   ==================================================================================================== */
const SBR=WA&&!BU&&!WA.holz&&new URLSearchParams(location.search).get('bresche')!=='alt'&&renderer.capabilities.isWebGL2?(()=>{
  const HW=5.2,HB=WA.nz?3.2:1.6,E=new Map();let stoff=null;
  const nx=q=>RI?-q.nx:0,nz=q=>RI?-q.nz:-WA.s;   // zeigt nach außen
  const wp=(q,d,l,y)=>{const x=qx(q,-d,l),z=qz(q,-d,l);return[x,y==null?boden(x,z):y,z];},boden=(x,z)=>H(x,z)+(GRT?grabenY(x,z):0);
  const lk=(e,v,px)=>{const q=e.q,dx=v[px]-q.x,dz=v[px+2]-qz(q,0);return[dx*nx(q)+dz*nz(q),RI?dx*q.tx+dz*q.tz:dx];};
  const rau=(e,l)=>{const h=i=>{const s=Math.sin((i+40)*12.9898+e.i*7.1)*43758.5453;return s-Math.floor(s);},x=l/.62,i=Math.floor(x),f=x-i;return h(i)+(h(i+1)-h(i))*f*f*(3-2*f);};
  function kappe(e,l){const o=e.oben,al=Math.abs(l);
    if(e.stufe===1){const r=Math.max(0,(al-3)/2.6);return o-.1+rau(e,l)*1.1-.55+r*r*2.4;}
    if(e.stufe===2){const t=Math.max(0,1-al/(HW+.8));return o+.5-(o-e.yi)*.56*Math.sqrt(t)+(rau(e,l)-.5)*1.5+(al>5?(al-5)*1.6:0);}
    const r=Math.max(0,(al-HW*.8)/(HW*.2+1.2)),z=r>0&&r<1?(rau(e,l*3.1+9)-.5)*2.6*Math.min(1,r*3)*Math.min(1,(1-r)*4):0;return e.yi+.2+rau(e,l)*.75+Math.pow(r,1.1)*(o+1-e.yi)+z;}   // gezackt wie herausgerissene Lagen
  /* heile Wand des Abschnitts als eigenes Netz: entweder ein Eckenbereich im großen Netz oder die Teile aus WEHR */
  function holen(T){const L=T.netze||[{m:T.m,R:[[T.von,T.bis]]}],g=new THREE.BufferGeometry(),A=L[0].m.geometry.attributes,n=L.reduce((s,o)=>s+o.R.reduce((a,r)=>a+r[1]-r[0],0),0);
    for(const k of Object.keys(A)){const I=A[k].itemSize,D=new A[k].array.constructor(n*I);let j=0;for(const o of L){const a=o.m.geometry.attributes[k].array;for(const[v,b]of o.R)for(let i=v*I;i<b*I;i++)D[j++]=k==='position'&&T.Y0&&i%3===1?T.Y0[i]:a[i];}g.setAttribute(k,new THREE.BufferAttribute(D,I,A[k].normalized));}
    return{g,m:L[0].m};}
  function stein(T){if(stoff)return stoff;if(T.netze)return stoff={mat:T.netze[0].m.material,L:2,tint:GEL.mauer.art==='orient'?[.98,.82,.58]:[.86,.81,.70]};
    const k=HAUS.kit;k.material();k.beginn();k.kasten('stein',0,-90,0,.01,-89.9,.01,[1,1,1]);const m=k.netz(),c=T.farbe||[.8,.75,.66],x=Math.max(...c);m.geometry.dispose();return stoff={mat:m.material,L:2,tint:WA.nz?[.84,.70,.58]:c.map(v=>.24+.6*v/x)};}
  /* gebrochene Krone: außen und innen die Schalen aus Quadern, dazwischen dunkler Bruchstein */
  function krone(B,e){const zw=TRM.zw,lg=HW+1.25,N=Math.ceil(lg*2/.24),R=5,Q=[],Z=[];for(let i=0;i<=N;i++){const l=-lg+i*lg*2/N,y=kappe(e,l);Z.push(y<e.oben+.9?{l,y}:null);}
    const a=-1.38,b=WA.nz?2.6:1.42;for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const z=Z[i];if(!z){Q.push(null);continue;}const rd=j===0||j===R;Q.push(wp(e.q,a+(b-a)*[0,.15,.38,.62,.85,1][j],z.l+(rd?0:zw(-.08,.08)),z.y+(rd?0:zw(-.24,.05))));}
    TRM.gitter(B,Q,N,R,(i,j)=>j===0||j===R?.95:zw(.42,.68));
    for(const z of Z){if(!z)continue;for(let k=0;k<3;k++){const w=wp(e.q,a+(b-a)*zw(.2,.8),z.l+zw(-.14,.14),z.y+zw(-.12,.05));TRM.klotz(B,w[0],w[1],w[2],zw(.14,.32),zw(.1,.2),zw(.13,.3),zw(.55,.95));}
      for(const d of[a+.14,b-.14]){if(TRM.zf()<.3)continue;const w=wp(e.q,d,z.l,z.y+zw(-.08,.05));TRM.klotz(B,w[0],w[1],w[2],zw(.34,.6),zw(.2,.32),zw(.26,.36),zw(.92,1.15),.1);}}}
  /* Schuttkegel: weiche Haut aus Mörtelstaub und Bruch, am Rand unter dem Gelände auslaufend; darauf Blöcke, an den Flanken große */
  const hoch=(d,l)=>{const s=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};return 1.5*(1-s(1,5.5,Math.abs(d)))*(1-s(HW-1.5,HW+.6,Math.abs(l))*.4);};   // wie wandHoehe
  function kegel(B,e){const{zf,zw}=TRM,q=e.q,nu=16,nv=30,Q=[],r0=zw(0,6);
    const rand=w=>1+.13*Math.sin(w*3+r0)+.11*Math.sin(w*7+r0*2)+.09*Math.sin(w*13+r0*5);   // unregelmäßiger Umriss
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv*2-1,w=Math.atan2(v,u),k=rand(w),l=u*(HW+1.7)*(Math.abs(v)>.3?(1+.22*Math.abs(v)*k)*(1-.9*Math.pow(Math.max(0,Math.abs(v)-.5),1.6)):1),d=Math.max(v<0?-8.4:0,Math.min(v>0&&GRT?6.4:9.4,v*8.2*k*(1-.16*u*u))),aus=Math.max(Math.abs(d)>1.6?Math.max(0,Math.min(1,(Math.abs(u)-.62+zw(-.08,.08))/.34)):0,Math.min(1,Math.max(0,(Math.abs(v)-.72)/.28))),p=wp(q,d,l);
      p[1]+=(aus>0&&aus<1?zw(-.24,.2):0)+hoch(d,l)+(1-aus)*zw(-.02,.14)+.04-aus*(GRT&&d>0?.3:.45)+(Math.abs(l)>4.7&&Math.abs(d)<3.4?zw(.1,.5):0);if(aus>0){p[0]+=zw(-.35,.35);p[2]+=zw(-.35,.35);}Q.push(p);}
    B.lag=5;const c0=B.C.length;TRM.gitter(B,Q,nu,nv,(i,j)=>{const r=Math.max(Math.abs(i/nu*2-1),Math.abs(j/nv*2-1));return zw(.7,.86)*(1+Math.max(0,r-.55)*.45);});for(let k=c0;k<B.C.length;k+=3){B.C[k+1]*=1.1;B.C[k+2]*=1.3;}   // grauer Mörtelschutt statt Sand   // zum Rand dunkler, dort geht der Staub in den Boden über
    B.lag=6;
    const lege=(d,l,r,hell,heb,kipp)=>{const p=wp(q,d,l);TRM.klotz(B,p[0],p[1]+hoch(d,l)+(heb||0)+r*.2,p[2],r*zw(1.25,1.65),r*zw(.95,1.25),r*zw(1,1.4),hell*.84,kipp);};
    for(let k=0;k<120;k++){const d=(zf()+zf()-1)*7.4,l=(zf()-.5)*2*(HW+1.2),weit=Math.abs(l)>HW*.68;lege(d,l,.1+Math.pow(zf(),2)*(weit?.42:.12),zw(.72,1.15),weit?-.05:-.09);}
    for(let k=0;k<70;k++){const p=k%3?[(zf()+zf()-1)*7,(zf()-.5)*2*(HW+1.6)]:[(k%2?1:-1)*zw(5,GRT?6.6:9),(zf()-.5)*2*(HW+2)],w=wp(q,p[0],p[1]),g=zw(.16,.3);TRM.klotz(B,w[0],w[1]+hoch(p[0],p[1])+g*.3,w[2],g*zw(1,1.4),g*zw(.8,1.1),g*zw(.9,1.3),zw(.6,.85),.6);}
    for(let k=0;k<80;k++){const w=zw(0,6.28),a=zw(.95,1.35),d=Math.max(-9.6,Math.min(GRT?6.8:10.4,Math.sin(w)*8.4*a*rand(w))),l=Math.cos(w)*(HW+1.8)*a,p=wp(q,d,l),g=zw(.1,.24)*(1.6-a*.6);if(Math.abs(d)<2.2&&Math.abs(l)>HW)continue;TRM.klotz(B,p[0],p[1]+g*.25,p[2],g*zw(1.1,1.5),g*zw(.8,1.1),g*zw(1,1.3),zw(.62,.88),.5);}   // Ausläufer über den Rand hinaus
    /* Bruchsteine in Mauerfarbe dicht über den ganzen Kegel, in der Mitte klein genug zum Hinübersteigen */
    for(let k=0;k<170;k++){const d=(zf()-.5)*(GRT?11.5:14),l=(zf()-.5)*2*(HW+1)*(1-Math.abs(d)/22),g=.22+Math.pow(zf(),2)*(Math.abs(l)>2.6?.34:.18);lege(d,l,g,zw(.62,1.2),.02,.55);}
    for(let k=0;k<34;k++){const sn=k%2?1:-1;lege((zf()-.5)*7,sn*(HW*.86+zf()*1.5),.34+zf()*.42,zw(.85,1.15),zf()*.55,.35);}   // große Quader an den Bruchkanten
    for(let k=0;k<13;k++)lege(3.2+zf()*5.6,(zf()-.5)*2*(HW+1.8),.36+zf()*.36,zw(.85,1.12),-.08,.3);   // weit hinausgerollte Blöcke
    /* Mauerbrocken: noch vermörtelte Lagen, schräg im Schutt */
    for(let k=0;k<9;k++){const sn=k%2?1:-1,d=k<6?zw(-3.6,4.4):(k%2?1:-1)*zw(3.6,6),l=sn*(k<6?zw(3.9,5.4):zw(.6,3.6)),p=wp(q,d,l),y=p[1]+hoch(d,l)+.25,f=zw(0,3),c=Math.cos(f),s=Math.sin(f);for(let a=0;a<3;a++)for(let b=0;b<2;b++)TRM.klotz(B,p[0]+c*(a-1)*.55,y+b*.34+(a-1)*.13,p[2]+s*(a-1)*.55,.52,.31,.5,zw(.9,1.12),.07);}}
  /* Saum: Mörtelstaub auf dem Boden rund um den Kegel, innen deckend, nach außen ausgefranst. So endet der Schutt nicht als Teller */
  let saumM=null;
  function saum(e){const q=e.q,zw=TRM.zw,NW=64,R=[.5,.66,.82,.93,1.02,1.12,1.22,1.34,1.46,1.55],A=[0,.35,.65,.7,.6,.46,.34,.2,.08,0],P=[],C=[],I=[],c=new THREE.Color(GKL==='wueste'?0xb09a74:GKL==='schnee'?0x9c9a96:0x7d6c50).convertSRGBToLinear();
    const aus=[];for(let i=0;i<NW;i++)aus.push(zw(.84,1.16));
    for(let j=0;j<R.length;j++)for(let i=0;i<NW;i++){const w=i/NW*6.2832,k=R[j]*(j>1?aus[i]:1),d=Math.max(-9.8,Math.min(GRT?7:10.6,Math.sin(w)*8.2*k)),l=Math.cos(w)*(HW+1.8)*k,p=wp(q,d,l),g=zw(.86,1.12);P.push(p[0],p[1]+.06,p[2]);C.push(c.r*g,c.g*g,c.b*g,A[j]);}
    for(let j=0;j<R.length-1;j++)for(let i=0;i<NW;i++){const a=j*NW+i,b=j*NW+(i+1)%NW;I.push(a,a+NW,b,b,a+NW,b+NW);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();
    if(!saumM)saumM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const m=new THREE.Mesh(g,saumM);m.receiveShadow=true;return m;}
  /* gebrochene Balken vom Wehrgang und vom Innengerüst, helle Bruchenden */
  function balken(W,e){const zw=TRM.zw,q=e.q;for(let k=0;k<22;k++){const d=zw(-5.6,5.4),l=zw(-1,1)*(HW+1),lg=zw(1.3,3.4),p=wp(q,d,l),ry=zw(0,3.14),rx=zw(-.42,.42),y=p[1]+hoch(d,l)+.16+Math.abs(Math.sin(rx))*lg*.32,st=zw(.15,.24);if(Math.abs(l)<3.3+lg*.3)continue;
      TRM.kasten(W,p[0],y,p[2],st,st*zw(.8,1.1),lg,k%3?0x57422d:0x6b4f34,rx,ry,zw(-.3,.3));
      for(const s of[-1,1])for(let j=0;j<2;j++)TRM.kasten(W,p[0]+Math.sin(ry)*Math.cos(rx)*s*lg*.53,y-Math.sin(rx)*s*lg*.53,p[2]+Math.cos(ry)*Math.cos(rx)*s*lg*.53,st*.4,st*.45,zw(.2,.5),0xb89a6c,rx+zw(-.16,.16),ry+zw(-.16,.16),0);}
    for(let k=0;k<16;k++){const d=zw(-6,6),l=zw(-1,1)*HW,p=wp(q,d,l);TRM.kasten(W,p[0],p[1]+hoch(d,l)+.07,p[2],zw(.12,.24),.045,zw(.5,1.3),k%2?0x6b4f34:0x57422d,zw(-.15,.15),zw(0,3.14),zw(-.15,.15));}}
  const weg=e=>{for(const m of e.M){scene.remove(m);m.geometry.dispose();}e.M=[];};
  function setz(q,s,T){let e=E.get(q);if(!s){if(e){weg(e);e.stufe=0;}return;}if(!e){const y=H(q.x,qz(q,0));E.set(q,e={q,i:WA.L.indexOf(q),hw:HW,hb:HB,yi:y,oben:y+WA.h,M:[],stufe:0});}
    weg(e);e.stufe=s;const st=stein(T),h=holen(T),auf=m=>{scene.add(m);e.M.push(m);return m;};
    const w=auf(new THREE.Mesh(TRM.kerbe(h.g,[e],lk,kappe),h.m.material));w.castShadow=w.receiveShadow=true;w.layers.mask=h.m.layers.mask;w.userData.sonne=0;
    TRM.saat(e.i*97+s*13+5);const B=TRM.neu(),{zf,zw}=TRM;krone(B,e);
    if(s<3){for(let k=0;k<(s===1?26:80);k++){const r=.08+Math.pow(zf(),3)*.42,p=wp(q,2+zf()*zf()*3.6,(zf()-.5)*HW*1.8);TRM.klotz(B,p[0],p[1]+r*.25,p[2],r*zw(1.2,1.9),r*zw(.6,1),r*zw(.8,1.3),zw(.75,1.1));}
      if(!WA.nz){const fl=(l,y)=>wp(q,1.45,l,y),yo=s===1?e.oben-.9:e.oben-WA.h*.55-.4;auf(TRM.fugen(fl,HW,e.yi+.3,yo,s,e.i*31+s));auf(TRM.abplatz(fl,HW,e.yi+.3,yo,s===1?3:6,e.i*17+s,st));}}
    else{kegel(B,e);const W=TRM.neu();balken(W,e);auf(TRM.netz(W));auf(saum(e));
      if(phase==='schlacht')for(const l of[-4,-1.5,1.5,4])for(const d of[-3.5,1,4])staub(qx(q,-d,l),qz(q,-d,l),2,3.4,.7);}   // Staubwolke über der Lücke
    auf(TRM.mauerNetz(B,st));}
  return{setz,hoch,zahl:()=>[...E.values()].filter(e=>e.stufe).map(e=>[e.q.id,e.stufe,e.M.length,e.M.reduce((a,m)=>a+m.geometry.attributes.position.count/3,0)])};})():null;
