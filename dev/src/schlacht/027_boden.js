/* ---- Boden ---- */
const rinne=zz=>.42*Math.sin(zz*.21+1)+.16*Math.sin(zz*.63),lage=(x,zz)=>{const a=Math.abs(x),q=x-rinne(zz);return -(.075+.03*Math.sin(zz*.5))*Math.exp(-q*q*5)+.045*Math.min(1,a/2.6)+.028*Math.sin(zz*.7+x)*Math.sin(x*1.9+zz*.31)+(a>2.3?.05*Math.min(1,(a-2.3)*3):0);};
function boden(){const nx=44,nz=150,X0=-7,X1=7,Z0=24,Z1=-62;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x0=X0+(X1-X0)*i/nx,x1=X0+(X1-X0)*(i+1)/nx,a=Z0+(Z1-Z0)*j/nz,b=Z0+(Z1-Z0)*(j+1)/nz,P=(x,q)=>[x,lage(x,q),q],k=(x,q)=>{const s=Math.abs(x),d=x-rinne(q);let v=1-(.20+.08*Math.sin(q*.8))*Math.exp(-d*d*4);v*=s>2.5?.78:1;v*=.80+.34*vn(q*.55+40,x*.9+20,97,97,4);return v;};
  q4('pflaster',P(x0,a),P(x1,a),P(x1,b),P(x0,b),[[x0/3.2,-a/3.2],[x1/3.2,-a/3.2],[x1/3.2,-b/3.2],[x0/3.2,-b/3.2]],[.95,.92,.86],[k(x0,a),k(x1,a),k(x1,b),k(x0,b)]);}
  /* Schmutz, Stroh */for(let i=0;i<900;i++){const zz=zw(-40,16),x=(z()<.7?(z()<.5?-1:1)*zw(1.5,2.9):zw(-2,2)),l=zw(.08,.28),a=z()*3.14,c=mal(lin('#a48b52'),zw(.5,1.1)),y=lage(x,zz)+.012+z()*.01,dx=Math.cos(a)*l/2,dz=Math.sin(a)*l/2;q4('holz',[x-dx,y,zz-dz],[x+dx,y,zz+dz],[x+dx-dz*.06,y+.004,zz+dz+dx*.06],[x-dx-dz*.06,y+.004,zz-dz+dx*.06],[[0,0],[.2,0],[.2,.01],[0,.01]],c);}}
function netz(){const o=B.a,g=new THREE.BufferGeometry();if(!o)return new THREE.Mesh(g,SM);const nn=new Int8Array(o.n.length/3*4),cc=new Uint8Array(o.c.length/3*4);for(let i=0;i<o.n.length/3;i++){for(let k=0;k<3;k++){nn[i*4+k]=Math.round(o.n[i*3+k]*127);cc[i*4+k]=Math.max(0,Math.min(255,Math.sqrt(Math.max(0,o.c[i*3+k]/2))*255));}cc[i*4+3]=255;}
  g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('aU',new THREE.Float32BufferAttribute(o.u,3));g.setAttribute('color',new THREE.BufferAttribute(cc,4,true));const m=new THREE.Mesh(g,SM);m.castShadow=m.receiveShadow=true;B={};return m;}
function strasse(S){material();B={};
  const P={weiss:lin('#d8ccb2'),ocker:lin('#c9a56a'),rosa:lin('#c08f74'),grau:lin('#b8b09c'),gelb:lin('#d3bb86'),gruen:lin('#a3a583')},D=[[1.0,.86,.78],[.86,.78,.72],[1.06,.94,.84],[.80,.70,.66]];
  const ware=[i=>korb(0,0,lin(i%2?'#9c3b2a':'#7f8a3c'),0,.62),i=>wo(0,.05,0,0,()=>kugel('putz',0,.03,0,.11,lin('#b57e45'),.6)),i=>wo(0,0,0,0,()=>rohr('putz',.06,.05,.2,9,lin('#a5673f'),0,.035))];
  const L=[{w:6.4,ge:2,p:P.weiss,m:1,luke:1,steil:1.45,tuer:'l',laden_eg:1,ware:ware[0],eg:1,kn:1},{w:5.2,ge:1,p:P.ocker,m:0,steil:1.35,tuer:'r',tr:1,ga:[.3,.7]},{w:7.2,ge:2,p:P.rosa,m:2,luke:1,steil:1.5,tuer:'r',laden_eg:1,ware:ware[1],eg:1,kn:1},{w:5.6,ge:2,p:P.grau,m:1,steil:1.4,tuer:'l'},{w:6,ge:1,p:P.gelb,m:0,steil:1.45,tuer:'r',luke:1,eg:1},{w:6.6,ge:2,p:P.weiss,m:2,steil:1.4,tuer:'l',luke:1}],
    Rr=[{w:5.4,ge:2,p:P.gelb,m:2,steil:1.45,tuer:'r',laden_eg:1,ware:ware[2],kn:1,luke:1},{w:7,ge:2,p:P.weiss,m:0,steil:1.3,tuer:'l',tr:1,ga:[.25,.5,.75],eg:1},{w:5.8,ge:2,p:P.gruen,m:1,steil:1.5,tuer:'r',luke:1,eg:1,kn:1,laden_eg:1,ware:ware[0]},{w:6.2,ge:1,p:P.ocker,m:0,steil:1.4,tuer:'l'},{w:6.8,ge:2,p:P.rosa,m:1,steil:1.45,tuer:'r',luke:1},{w:5.6,ge:2,p:P.grau,m:2,steil:1.45,tuer:'l',eg:1}];
  let i=0;for(const[H,s]of[[L,-1],[Rr,1]]){let zz=s<0?9:7.4;for(const h of H){const o={putz:h.p,holz:HD[i%4],laden:LADEN[(i*3+1)%4],dach:D[i%4],muster:h.m,luke:h.luke,steil:h.steil,tuer:h.tuer,laden_eg:h.laden_eg,ware:h.ware,steinEG:h.eg,knagge:h.kn,traufe:h.tr,gaube:h.ga,offen:i%3===0,vor:h.ge>1?.36:.3},x=s*(3.05+zw(-.12,.22)+(i%5===2?.25:0));if(s<0)wo(x,.03,zz,Math.PI/2+zw(-.02,.02),()=>haus(h.w,8.5,h.ge,o));else wo(x,.03,zz-h.w,-Math.PI/2+zw(-.02,.02),()=>haus(h.w,8.5,h.ge,o));zz-=h.w+.06;i++;}}
  boden();for(let i=-12;i<12;i++)for(let j=-14;j<8;j++){const q=(a,b)=>[a*6,-.45+(Math.abs(a)>1?.4+.18*Math.sin(a*1.3+b):0),b*6];q4('erde',q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j),[[i*2,-j*2-2],[i*2+2,-j*2-2],[i*2+2,-j*2],[i*2,-j*2]],mal([.80,.80,.56],zw(.96,1.04)));}turm(0,-46);
  /* Spuren von Leben */
  fass(-2.35,3.3);fass(-2.55,2.6,.9);fass(-1.8,2.75,.8,1);kiste(2.3,1.1,.62,.5,.3);kiste(2.35,1.05,.5,.42,.1,.5);korb(1.75,.6,lin('#7f8a3c'));korb(1.6,-.2,lin('#9c3b2a'));sack(2.5,-1.4);sack(2.2,-1.8,.62);sack(1.6,-1.6,.65,1);karren(.95,-6.6,.5,.26);kiste(-.2,-5.6,.45,.35,.9);korb(-.35,-6.5,lin('#b5762e'));sack(-.2,-7.4,.6,1);
  for(let k=0;k<16;k++)kugel('putz',zw(-1.2,.4),.09,zw(-7.8,-5.4),.06,lin(wahl(['#b5762e','#7f8a3c','#9c3b2a'])));scheite(-2.75,-9.4,2.2,1.05,1.57);fass(2.5,-10.5);fass(2.35,-11.3,.9);kiste(-2.4,-14,.6,.5,.5);karren(-1.5,-19,1.7,-.24);sack(2.4,-15.4);sack(2.6,-16);korb(-2.1,1.2,lin('#b5762e'));korb(-2.3,.7,lin('#7f8a3c'),0,.8);
  leine([-2.6,6.3,-3],[2.6,6.1,-3.6]);leine([-2.65,6.6,-13],[2.6,6.2,-12.6]);schild(-3.0,3.9,4.3,1.57,lin('#5d2a22'),'brezel');schild(3.0,3.8,-9.0,-1.57,lin('#2f4240'),'hammer');schild(-3.0,3.8,-10.5,1.57,lin('#5a4a2a'),'hammer');
  huhn(.6,2.3,2.2,lin('#6b452c'));huhn(.1,1.5,.6,lin('#cfc3a8'));huhn(-.7,2.6,4,lin('#6d3a22'));huhn(1.1,.3,1,lin('#4a3a2c'));
  /* Bank */wo(-2.55,0,-4.2,1.57,()=>{kasten('holz',-.8,.42,-.17,.8,.48,.17,HO);for(const x of[-.65,.6])kasten('holz',x,0,-.14,x+.07,.42,.14,mal(HO,.8));});
  let n=0;for(const k in B){const m=netz();S.add(m);n+=m.geometry.attributes.position.count/3;}
  if(0)for(const k in B){const o=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));const m=new THREE.Mesh(g,M[k]);m.castShadow=k!=='pflaster';m.receiveShadow=true;S.add(m);n+=o.p.length/9;}
  /* Pfützen */for(const[x,zz,a,b]of[[.25,5.2,.5,.95],[-.2,-1.5,.34,.8],[.2,-10,.4,1.1],[1.5,8,.35,.5]]){const s=new THREE.Shape(),N=22;for(let i=0;i<=N;i++){const w=i/N*6.2832,r=.75+.3*Math.sin(w*3+x*9)*Math.sin(w*2+zz);s[i?'lineTo':'moveTo'](Math.cos(w)*a*r,Math.sin(w)*b*r);}const m=new THREE.Mesh(new THREE.ShapeGeometry(s),M.pf);m.rotation.x=-1.5708;m.position.set(x,lage(x,zz)+.055,zz);S.add(m);}
  /* Rauch */{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);RAUCH.forEach((p,i)=>{if(i%3)return;for(let k=0;k<9;k++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0xb9b3aa,opacity:.34*(1-k/10),transparent:true,depthWrite:false}));m.position.set(p[0]+k*k*.05,p[1]+k*.5,p[2]-k*.12);m.scale.setScalar(.7+k*.36);S.add(m);}});}
  return n;}
/* Torturm am Ende der Straße */
function turm(x,zz){const S=[.70,.66,.58],b=6.4,h=15;wo(x,0,zz,0,()=>{const t=1.9,th=4.2;const w=(a,c,d,e)=>q4('stein',[a,c,0],[d,c,0],[d,e,0],[a,e,0],UV('stein',d-a,e-c),S);w(-b/2,0,-t,h);w(t,0,b/2,h);const N=10;for(let i=0;i<N;i++){const a=-t+2*t*i/N,c=-t+2*t*(i+1)/N,f=q=>th-1.2+Math.sqrt(Math.max(0,1-(q/t)**2))*1.9;q4('stein',[a,f(a),0],[c,f(c),0],[c,h,0],[a,h,0],[[a/2.1,f(a)/2.1],[c/2.1,f(c)/2.1],[c/2.1,h/2.1],[a/2.1,h/2.1]],S);q4('stein',[a,f(a),-3],[c,f(c),-3],[c,f(c),0],[a,f(a),0],UV('stein',.4,3),mal(S,.4));}
  for(const s of[-1,1]){q4('stein',[s*t,0,0],[s*t,0,-3],[s*t,3,-3],[s*t,3,0],UV('stein',3,3),mal(S,.5));wo(s*b/2,0,s>0?0:-6,s*1.5708,()=>q4('stein',[0,0,0],[6,0,0],[6,h,0],[0,h,0],UV('stein',6,h),mal(S,.9)));}
  for(let i=0;i<7;i++)if(i%2===0)kasten('stein',-b/2-.25+i*.98,h,-.4,-b/2-.25+i*.98+.95,h+1.1,.3,S);kasten('stein',-b/2-.3,h-.5,-6.2,b/2+.3,h,.35,mal(S,.95));for(const y of[7.5,11])kasten('glas',-.22,y,0,.22,y+1.3,.02,[1,1,1],'hlrou');
  const y=h+.6,q=b/2-.2;for(let r=0;r<18;r++){const a=q*(1-r/18),c=q*(1-(r+1)/18)-.0,y0=y+r*.34,y1=y0+.36;for(let k=0;k<4;k++)wo(0,0,-3,k*1.5708,()=>q4('ziegel',[-a-.03,y0,a+.03],[a+.03,y0,a+.03],[c,y1,c],[-c,y1,c],[[0,.02],[a*2/2.1,.02],[a*2/2.1,.15],[0,.15]],mal([1.1,.95,.85],zw(.85,1.1))));}
  /* Mauer beiderseits */for(const s of[-1,1])kasten('stein',s>0?b/2:-26,0,-4,s>0?26:-b/2,7,-2.4,mal(S,.92));});}

/* ===== Viertel: Marktplatz, Häuserblöcke mit Höfen, Kirche; jedes Haus in drei Stufen ===== */
const wand=(m,a,b,y0,y1,col,s=1/2.1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);q4(m,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[[0,y0*s],[L*s,y0*s],[L*s,y1*s],[0,y1*s]],col);};
/* Gotische Öffnungen (27.12. neu): die Wand hat wirklich ein Loch, schräge Leibung, Glas dahinter, Stäbe und Kreis davor. b Breite, h Gesamthöhe, Spitzbogen aus zwei Kreisbögen */
const bogen=(b,n)=>{const L=[];for(let i=0;i<=n;i++){const t=Math.PI-Math.PI/3*i/n;L.push([b/2+b*Math.cos(t),b*Math.sin(t)]);}for(let i=n-1;i>=0;i--)L.push([-L[i][0],L[i][1]]);return L;},BN=()=>DET===2?1:DET?2:5;
function wandOeff(L,y0,y1,F,col,m='quader'){const f=(a,b,c,d)=>{if(c-a>.01&&d-b>.01)q4(m,[a,b,0],[c,b,0],[c,d,0],[a,d,0],UVP(m,a,b,c,d),col,b<=y0+.01?[.74,.74,1,1]:null);};
  if(DET===2){f(0,y0,L,y1);for(const q of F)gotik(q);return;}
  const R=[];for(const q of F){let r=R.find(e=>Math.abs(e.y-q[1])<.01);if(!r)R.push(r={y:q[1],h:0,q:[]});r.h=Math.max(r.h,q[3]);r.q.push(q);}R.sort((a,b)=>a.y-b.y);let y=y0;
  for(const r of R){f(0,y,L,r.y);const yo=r.y+r.h+.05;let x=0;for(const q of r.q.sort((a,b)=>a[0]-b[0])){const[c,yb,b,h]=q,ks=yb+h-b*.866;f(x,yb,c-b/2,yo);x=c+b/2;const P=bogen(b,BN());for(let i=0;i<P.length-1;i++){const[ax,ay]=P[i],[bx,by]=P[i+1];q4(m,[c+ax,ks+ay,0],[c+bx,ks+by,0],[c+bx,yo,0],[c+ax,yo,0],UVP(m,0,0,1,1).map((_,k)=>[[c+ax,ks+ay],[c+bx,ks+by],[c+bx,yo],[c+ax,yo]][k].map(v=>v/MASS[m])),col);}gotik(q,col,m);}f(x,r.y,L,yo);y=yo;}
  f(0,y,L,y1);}
function gotik([x,y,b,h,art],S=[.80,.74,.64],m='quader'){const ks=y+h-b*.866,P=bogen(b,BN()),O=[[-b/2,y-ks],...P,[b/2,y-ks]],tuer=art==='t',t=tuer?.75:art==='a'?1.5:.46,k=tuer||art==='a'?.80:.84;
  if(DET===2){const g=tuer||art==='a'?[.55,.42,.30]:[.62,.66,.70],mm=tuer||art==='a'?'holz':'glas';q4(mm,[x-b/2,y,.03],[x+b/2,y,.03],[x+b/2,ks,.03],[x-b/2,ks,.03],[[0,0],[b,0],[b,1],[0,1]],g);q4(mm,[x-b/2,ks,.03],[x+b/2,ks,.03],[x,y+h,.03],[x,y+h,.03],[[0,0],[b,0],[b/2,1],[b/2,1]],g);if(mm==='glas')kasten('quader',x-.07,y,.03,x+.07,y+h-b*.3,.06,mal(S,.9),'hlrou');return;}
  const I=O.map((p,i)=>i===0||i===O.length-1?[p[0]*k,p[1]+(tuer||art==='a'?0:.28)]:[p[0]*k,p[1]*k]),Q=(A,B,zA,zB,ao)=>{for(let i=0;i<O.length-1;i++){const a=A[i],c=A[i+1],d=B[i+1],e=B[i];q4(m,[x+a[0],ks+a[1],zA],[x+c[0],ks+c[1],zA],[x+d[0],ks+d[1],zB],[x+e[0],ks+e[1],zB],[[a[1]/2.1,0],[c[1]/2.1,.02],[c[1]/2.1,t/2.1],[a[1]/2.1,t/2.1]],mal(S,1.02),ao);}};
  if(tuer&&!DET){const Z=O.map((p,i)=>[p[0]*.92,i&&i<O.length-1?p[1]*.92:p[1]]);Q(O,Z,0,-.22,[1,1,.7,.7]);Q(Z,I,-.22,-.24,[1.05,1.05,1,1]);Q(I,I,-.24,-t,[.8,.8,.34,.34]);}else Q(O,I,0,-t,[1,1,.36,.36]);
  if(!tuer&&art!=='a')q4(m,[x-b/2,y,0],[x+b/2,y,0],[x+b/2*k,y+.28,-t],[x-b/2*k,y+.28,-t],UV(m,b,.6),mal(S,1.08),[1,1,.55,.55]);
  /* Füllung */const g0=-t+.0,F=(mt,c,uo)=>{const s=MASS[mt]||1,yb=I[0][1],w=b/2*k;q4(mt,[x-w,ks+yb,g0],[x+w,ks+yb,g0],[x+w,ks,g0],[x-w,ks,g0],[[-w/s,yb/s],[w/s,yb/s],[w/s,0],[-w/s,0]],c,[.75,.75,1,1]);const n=P.length;for(let i=1;i<n;i++){const a=I[1+i-1],e=I[1+i];q4(mt,[x,ks,g0],[x+e[0],ks+e[1],g0],[x+a[0],ks+a[1],g0],[x+a[0],ks+a[1],g0],[[0,0],[e[0]/s,e[1]/s],[a[0]/s,a[1]/s],[a[0]/s,a[1]/s]],c);}};
  if(art==='a'){F('stein',[.16,.14,.12]);return;}if(tuer){F('holz',[.62,.42,.28]);if(!DET){for(let i=-3;i<=3;i++)kasten('holz',x+i*b*.11-.012,y,g0,x+i*b*.11+.012,ks+b*.3,g0+.03,[.2,.15,.1],'hlrou');for(const q of[.18,.5,.82])kasten('glas',x-b*.38,y+(ks-y)*q,g0,x+b*.38,y+(ks-y)*q+.07,g0+.04,[1.6,1.4,1.2],'h');}return;}
  F('glas',[1.2,1.2,1.25]);
  /* Maßwerk: Mittelstäbe, zwei kleine Spitzbögen, Kreis mit Vierpass */const z0=g0+.05,z1=g0+.17,w=b*k,yb=y+.28,T=mal(S,1.0),st=(ax,ay,bx,by,d)=>{const l=Math.hypot(bx-ax,by-ay);rein(new THREE.Matrix4().makeRotationZ(Math.atan2(by-ay,bx-ax)).setPosition(x+ax,ay,0),()=>kasten('quader',0,-d/2,z0,l,d/2,z1,T,DET?'hlrou':'hlr'));};
  const n=w>1.6?3:w>.72?2:1;for(let i=1;i<n;i++)st(-w/2+w*i/n,yb,-w/2+w*i/n,ks+(n===2?w*.02:0),.085);
  if(n>1){const g=w/n,B=bogen(g,DET?1:3);for(let i=0;i<n;i++)for(let j=0;j<B.length-1;j++)st(-w/2+g*(i+.5)+B[j][0],ks+B[j][1],-w/2+g*(i+.5)+B[j+1][0],ks+B[j+1][1],.075);
    const r=w*(n===3?.17:.20),cy=ks+w*(n===3?.50:.505),N=DET?6:12;for(let j=0;j<N;j++){const a=j/N*6.2832,c=(j+1)/N*6.2832;st(Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(c)*r,cy+Math.sin(c)*r,.075);}if(!DET)for(let j=0;j<4;j++){const a=j*Math.PI/2+Math.PI/4;st(Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(a)*r*.42,cy+Math.sin(a)*r*.42,.07);}}
  if(!DET)for(let q=yb+1;q<ks-.2;q+=1)kasten('glas',x-w/2,q,g0,x+w/2,q+.035,g0+.03,[1.4,1.3,1.2],'hlrou');}
/* Kirche: Langhaus mit Strebepfeilern, dreiseitiger Chor, Westturm. Kapelle: klein, ohne Turm, Dachreiter. Ursprung = Mitte des Grundrisses, Front (Turm bzw. Giebel) nach +z */
function kirche(p={}){W=0;const S=p.farbe||[.80,.735,.63],D={dach:[.74,.68,.68],holz:HD[0]},w=p.w||11,d=p.d||20.5,h=p.h||9.2,st=1.5,Hh=w/2*st,joche=p.joche||4,g=d/joche,ch=w*.36,tu=p.turm!==0,b=6.2,zv=tu?(d+ch-b)/2+.2:(d+ch)/2;
  wo(0,0,zv,0,()=>{
  const pf=(X,y1,y2)=>{const u=DET===2?'hu':'u';kasten('quader',X-.36,-.3,0,X+.36,y1,1.15,mal(S,.96),'hu');kasten('quader',X-.36,y1,0,X+.36,y2,.62,mal(S,.96),'hu');if(DET<2){q4('quader',[X-.40,y1-.05,1.2],[X+.40,y1-.05,1.2],[X+.40,y1+.75,.6],[X-.40,y1+.75,.6],UV('quader',.8,.9),mal(S,1.12));q4('quader',[X-.40,y2-.05,.66],[X+.40,y2-.05,.66],[X+.40,y2+.8,0],[X-.40,y2+.8,0],UV('quader',.8,1),mal(S,1.12));}};
  const fb_=Math.min(1.5,g*.36),fh=h*.60,fy=h*.27;
  const seite=(x,ry,z0)=>wo(x,0,z0,ry,()=>{wandOeff(d,-.5,h,Array.from({length:joche},(_,i)=>[(i+.5)*g,fy,fb_,fh]),S);if(DET<2){kasten('quader',0,-.2,0,d,.75,.16,mal(S,.86),'hu');q4('quader',[0,.75,.16],[d,.75,.16],[d,.9,0],[0,.9,0],UV('quader',d,.2),mal(S,1.1));kasten('quader',0,h-.28,0,d,h,.2,mal(S,1.05),'h');kasten('quader',0,fy-.22,0,d,fy-.08,.07,mal(S,1.05),'hu');}
    for(let i=0;i<=joche;i++)pf(Math.min(d-.4,Math.max(.4,i*g)),h*.55,h*.80);});
  seite(w/2,Math.PI/2,0);seite(-w/2,-Math.PI/2,-d);
  /* Westgiebel */wo(-w/2,0,0,0,()=>{wandOeff(w,-.5,h,tu?[]:[[w/2,.05,1.5,3.1,'t']],S);q4('quader',[0,h,0],[w,h,0],[w/2,h+Hh+.3,0],[w/2,h+Hh+.3,0],[[0,h/2.1],[w/2.1,h/2.1],[w/4.2,(h+Hh)/2.1],[w/4.2,(h+Hh)/2.1]],S);if(!tu)wo(0,0,.02,0,()=>gotik([w/2,h*.78,1.0,2.3],S));});
  wo(w/2,0,-d,Math.PI,()=>q4('quader',[0,h-.2,0],[w,h-.2,0],[w/2,h+Hh+.3,0],[w/2,h+Hh+.3,0],[[0,h/2.1],[w/2.1,h/2.1],[w/4.2,(h+Hh)/2.1],[w/4.2,(h+Hh)/2.1]],S));
  wo(-w/2,0,0,0,()=>dach(w,d,h,st,{...D},.5));
  /* Chor: drei Seiten, etwas niedriger */const cb=w*.86,cw=cb*.44,E=[[cb/2,-d+.05],[cw/2,-d-ch],[-cw/2,-d-ch],[-cb/2,-d+.05]],hc=h*.92,sp=[0,hc+Hh*.80,-d+.6];for(let i=0;i<3;i++){const A=E[i],B=E[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]);wo(A[0],0,A[1],Math.atan2(-(B[1]-A[1]),B[0]-A[0]),()=>{wandOeff(l,-.5,hc,[[l/2,fy,Math.min(1.3,l*.4),fh*.94]],S);if(DET<2)kasten('quader',0,hc-.25,0,l,hc,.18,mal(S,1.05),'h');if(i)pf(0,hc*.55,hc*.8);if(i<2)pf(l,hc*.55,hc*.8);});
    const s=1.07,a=[A[0]*s,hc-.25,-d+(A[1]+d)*1.08],c=[B[0]*s,hc-.25,-d+(B[1]+d)*1.08],n=DET===2?1:4,mx=(u,v,t)=>u.map((q,j)=>q+(v[j]-q)*t),lh=Math.hypot(ch,Hh*.8);for(let r=0;r<n;r++){const a0=mx(a,sp,r/n),c0=mx(c,sp,r/n),a1=mx(a,sp,(r+1)/n),c1=mx(c,sp,(r+1)/n),W0=l*(1-r/n)/2.1,W1=l*(1-(r+1)/n)/2.1;q4('ziegel',a0,c0,c1,a1,[[-W0/2,r/n*lh/1.14],[W0/2,r/n*lh/1.14],[W1/2,(r+1)/n*lh/1.14],[-W1/2,(r+1)/n*lh/1.14]],D.dach);}}
  if(!tu){/* Dachreiter */const y=h+Hh-.5,q=.62,zz=-d*.24;kasten('holz',-q,y,zz-q,q,y+2.5,zz+q,mal(HD[2],.8),'u');if(DET<2)for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*Math.PI/2).setPosition(0,0,zz),()=>kasten('glas',-.3,y+1.1,q,.3,y+2.1,q+.02,[.5,.45,.4],'hlrou'));for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*Math.PI/2).setPosition(0,0,zz),()=>q4('ziegel',[-q-.18,y+2.4,q+.18],[q+.18,y+2.4,q+.18],[0,y+5.6,0],[0,y+5.6,0],[[0,0],[.7,0],[.35,2.8],[.35,2.8]],[.62,.60,.64]));kasten('glas',-.035,y+5.5,zz-.035,.035,y+6.7,zz+.035,[5,4,2]);kasten('glas',-.3,y+6.2,zz-.03,.3,y+6.28,zz+.03,[5,4,2]);return;}
  /* Turm */const H1=23;wo(0,0,b-.4,0,()=>{for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*Math.PI/2).setPosition(0,0,-b/2),()=>wo(-b/2,0,b/2,0,()=>{
      wandOeff(b,-.5,H1,[...(k===0?[[b/2,.05,2.3,4.3,'t'],[b/2,6.6,1.9,4.2]]:k===2?[]:[[b/2,7.4,.7,2.0]]),[b/2,12.4,.6,1.9],[b/2-1.15,16.6,1.15,4.8],[b/2+1.15,16.6,1.15,4.8]],S);
      if(DET<2)for(const y of[5.7,11.6,15.7,H1-.32])kasten('quader',-.08,y,0,b+.08,y+.28,.17,mal(S,1.08),'h');for(const x of[0,b])kasten('quader',x-.38,-.3,-.38,x+.38,x?11.6:11.6,.62,mal(S,.97),'u');if(DET<2)for(const x of[0,b])kasten('quader',x-.28,11.6,-.28,x+.28,15.8,.36,mal(S,.97),'u');}));
    const q=b/2+.22,n=DET===2?1:DET?3:10,HS=12.5;for(let r=0;r<n;r++){const f=r/n,g2=(r+1)/n,a=q*(1-f),c=q*(1-g2),y0=H1+HS*f,y1=H1+HS*g2+(DET?0:.04);for(let k=0;k<8;k++){const e=w2=>{const A=k*Math.PI/4+w2*Math.PI/4,m=Math.min(1/Math.max(Math.abs(Math.sin(A)),Math.abs(Math.cos(A))),1.0+.42*Math.max(0,1-f*2.2));return[Math.sin(A),Math.cos(A),m];},u=e(0),v=e(1);q4('ziegel',[u[0]*a*u[2],y0,u[1]*a*u[2]-b/2],[v[0]*a*v[2],y0,v[1]*a*v[2]-b/2],[v[0]*c*v[2],y1,v[1]*c*v[2]-b/2],[u[0]*c*u[2],y1,u[1]*c*u[2]-b/2],[[0,f*HS/1.14],[a*.8/2.1,f*HS/1.14],[c*.8/2.1,g2*HS/1.14],[0,g2*HS/1.14]],mal([.62,.62,.68],.9+.15*ht(r,k,3)));}}
    kasten('glas',-.05,H1+HS-.3,-b/2-.05,.05,H1+HS+1.9,-b/2+.05,[6,5,2.4]);kasten('glas',-.45,H1+HS+1.1,-b/2-.04,.45,H1+HS+1.22,-b/2+.04,[6,5,2.4]);});});}
/* Rathaus: Laube aus Spitzbögen, hoher Ratssaal mit Maßwerkfenstern, Treppengiebel, Dachreiter mit Glocke */
function rathaus(){W=0;const S=[.86,.77,.63],w=10,d=13.4,hE=4.1,hO=4.7,H=hE+hO,st=1.5,Hh=w/2*st,D={dach:[.92,.84,.80],holz:HD[1],stufen:1,mauer:'quader'};wo(-w/2,0,d/2,0,()=>{
  wandOeff(w,-.4,hE,[1.75,5,8.25].map(x=>[x,.05,2.35,3.45,'a']),S);wo(0,hE,0,0,()=>wandOeff(w,0,hO,[1.5,3.8,6.2,8.5].map(x=>[x,.9,1.3,3.1]),S));if(DET<2)for(const y of[hE-.1,H-.2])kasten('quader',-.06,y,0,w+.06,y+.22,.16,mal(S,1.1),'h');
  for(const[X,ry,Z]of[[w,Math.PI/2,0],[0,-Math.PI/2,-d]])wo(X,0,Z,ry,()=>wandOeff(d,-.4,H,[...[2.2,5.2,8.2,11.2].map(x=>[x,1.3,.8,1.5]),...[2.2,5.2,8.2,11.2].map(x=>[x,hE+.9,1.2,2.9])],S));wo(w,0,-d,Math.PI,()=>wandOeff(w,-.4,H,[[w/2,.05,1.4,2.6,'t']],S));
  for(const[X,Z,ry]of[[0,.02,0],[w,-d,Math.PI]])wo(X,H,Z,ry,()=>giebel(w,Hh,{stufen:1,mauer:'quader'},0));dach(w,d,H,st,D);
  const y=H+Hh-.4,q=.85,zz=-d*.42;wo(w/2,0,zz,0,()=>{kasten('holz',-q,y,-q,q,y+2.7,q,mal(HD[1],1.0),'u');for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*Math.PI/2),()=>{if(DET<2)kasten('glas',-.45,y+1.2,q,.45,y+2.3,q+.02,[.4,.36,.3],'hlrou');q4('ziegel',[-q-.2,y+2.6,q+.2],[q+.2,y+2.6,q+.2],[0,y+6.4,0],[0,y+6.4,0],[[0,0],[.9,0],[.45,3.2],[.45,3.2]],[.60,.62,.62]);});kasten('glas',-.035,y+6.2,-.035,.035,y+7.6,.035,[5,4,2]);if(DET<2)kasten('stoff',.03,y+6.9,-.01,.8,y+7.4,.01,[.45,.13,.09],'lrou');});
  if(!DET){kasten('holz',.4,.0,.35,2.2,.45,.7,HD[0],'u');kasten('stein',-.2,-.2,.02,w+.2,.05,1.1,mal(S,.85),'hu');}});}
function stand(c,ry,ware){for(const x of[-1.2,1.2])for(const zz of[-.75,.75])kasten('holz',x-.05,0,zz-.05,x+.05,2.0+(zz<0?.45:0),zz+.05,HO,'u');for(let i=0;i<4;i++)kasten('holz',-1.25,.86,.0+i*.18,1.25,.9,.17+i*.18,mal(HO,zw(.8,1.15)));kasten('holz',-1.2,.2,.66,1.2,.86,.7,mal(HO,.8));const n=8;for(let i=0;i<n;i++){const x0=-1.4+2.8*i/n,x1=-1.4+2.8*(i+1)/n,h=q=>-.10*Math.sin((q+1.4)/2.8*Math.PI);q4('stoff',[x0,1.98+h(x0),1.05],[x1,1.98+h(x1),1.05],[x1,2.5+h(x1),-.85],[x0,2.5+h(x0),-.85],[[x0,0],[x1,0],[x1,1.6],[x0,1.6]],i%2?c:[.80,.74,.62]);q4('stoff',[x0,1.76+h(x0),1.07],[x1,1.76+h(x1),1.07],[x1,1.98+h(x1),1.05],[x0,1.98+h(x0),1.05],[[x0,0],[x1,0],[x1,.2],[x0,.2]],mal(i%2?c:[.80,.74,.62],.8));}
  for(let i=0;i<5;i++)wo(-1+i*.5,.9,.35,0,()=>ware(i));}
function brunnen(){rohr('stein',1.15,1.1,.85,16,[.78,.74,.66],1);rohr('stein',.88,.88,.85,16,[.4,.38,.34],1);wo(0,.82,0,0,()=>{for(let i=0;i<16;i++){const a=i/16*6.2832,b=(i+1)/16*6.2832,p=(w,r,y)=>[Math.sin(w)*r,y,Math.cos(w)*r];q4('stein',p(a,1.22,.1),p(b,1.22,.1),p(b,.82,.1),p(a,.82,.1),[[0,0],[.2,0],[.2,.2],[0,.2]],[.9,.86,.77]);q4('stein',p(a,1.22,-.05),p(b,1.22,-.05),p(b,1.22,.1),p(a,1.22,.1),[[0,0],[.2,0],[.2,.1],[0,.1]],[.8,.76,.68]);}});for(const s of[-1,1])kasten('holz',s*1.02-.08,.8,-.08,s*1.02+.08,2.75,.08,HO,'u');rein(new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(1.1,2.1,0),()=>rohr('holz',.1,.1,2.2,8,HO));wo(-1.4,2.6,-.9,0,()=>rein(new THREE.Matrix4(),()=>dach(2.8,1.3,0,.75,{dach:[.8,.74,.70],holz:HO},.12)));wo(0,0,0,0,()=>kasten('stoff',-.012,1.2,-.012,.012,2.1,.012,[.6,.5,.35]));wo(0,.95,0,0,()=>rohr('holz',.12,.15,.28,10,HO,1));}
function busch(x,zz,r){for(let i=0;i<4;i++)kugel('stroh',x+zw(-.5,.5)*r,r*zw(.35,.9),zz+zw(-.5,.5)*r,r*zw(.45,.7),mal([.26,.42,.16],zw(.7,1.25)),.85);}
function beet(x,zz,b,t){for(let i=0;i<Math.floor(t/.7);i++){const Z=zz+i*.7;kasten('erde',x,0,Z,x+b,.13,Z+.42,[.62,.52,.42],'u');for(let q=.2;q<b-.1;q+=.34)kugel('stroh',x+q,.17,Z+.2,zw(.09,.15),mal(i%3?[.30,.50,.18]:[.42,.50,.24],zw(.8,1.2)),.8);}}
function viertel(S){material();B={};sd=77;RAUCH.length=0;const HL=[],P=['#d8ccb2','#c9a56a','#c08f74','#b8b09c','#d3bb86','#a3a583','#cdbf9f'].map(lin),D=[[1.0,.86,.78],[.86,.78,.72],[1.06,.94,.84],[.80,.70,.66]];let hn=0;
  const ware=[i=>korb(0,0,lin(i%2?'#9c3b2a':'#7f8a3c'),0,.62),i=>kugel('putz',0,.08,0,.11,lin('#b57e45'),.6),i=>rohr('putz',.06,.05,.2,9,lin('#a5673f'),0,.035)];
  /* Ein Bauwerk in drei Stufen; gleicher Startwert, damit Form und Farben gleich bleiben */
  const bau=(x,zz,ry,r,fn,h=9)=>{const s0=1000+hn*7919,L=[];for(let q=0;q<3;q++){DET=q;sd=s0;B={};W=0;wo(x,0,zz,ry,fn);const m=netz();m.visible=false;S.add(m);L.push(m);}DET=0;const cx=x+Math.cos(ry)*r[0]/2-Math.sin(ry)*r[1]/2,cz=zz-Math.sin(ry)*r[0]/2-Math.cos(ry)*r[1]/2;HL.push({L,c:new THREE.Vector3(cx,h*.5,cz),f:r[2]||1,a:-1});hn++;};
  const typ=(i,arm,markt)=>{const q=ht(i,3,8),o={putz:P[(i*5+2)%7],holz:HD[i%4],laden:LADEN[(i*3+1)%4],dach:D[(i*3)%4],muster:i%3,steil:1.3+q*.22,tuer:i%2?'r':'l',vor:.32,steinEG:i%3===0,offen:i%4===0};
    if(arm&&i%2===0)return{w:5.4+q,ge:0,d:7,o:{...o,stroh:1,dach:[1.0,.94,.80],steil:1.25,eg:2.35,steinEG:0}};
    if(markt&&i%4===1)return{w:7.4,ge:2,d:11,o:{...o,stein:1,stufen:1,steinEG:1,vor:0,steil:1.45,laden_eg:1,ware:ware[i%3],dach:[.70,.66,.66]}};
    return{w:5.2+q*2.2,ge:markt?2:1+(i%3===0?1:0),d:8.5+q,o:{...o,luke:i%2,laden_eg:markt||i%3===1,ware:ware[i%3],knagge:i%3===1,traufe:i%5===3,gaube:i%5===3?[.3,.7]:null}};};
  let hi=1;
  /* Häuserzeile entlang einer Kante; Außenseite rechts der Laufrichtung */
  const zeile=(ax,az,bx,bz,o={})=>{const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,ry=Math.atan2(-dz,dx);let s=o.von||0;const E=L-(o.bis||0);while(E-s>4.6){const T=typ(hi++,o.arm,o.markt);let w=T.w;const rest=E-s;if(rest<w+4.6)w=rest>9.4?rest/2:rest;w=Math.min(8.2,Math.max(4.6,w));const v=zw(-.18,.18);bau(ax+dx*s-dz*v,az+dz*s+dx*v,ry,[w,T.d],()=>haus(w-.05,T.d,T.ge,T.o),T.ge*2.6+8);s+=w;}};
  const hof=(X0,Z0,X1,Z1)=>{/* Höfe: Mauern, Beete, Schuppen, Holz */for(const x of[(X0+X1)/2])kasten('stein',x-.18,-.2,Z0,x+.18,1.7,Z1,[.74,.70,.62],'u');const m=(X0+X1)/2;beet(X0+.8,Z0+1.2,m-X0-1.8,4.2);beet(m+1,Z1-6,X1-m-2,4.4);for(let i=0;i<5;i++)busch(zw(X0+1,X1-1),z()<.5?Z0+.6:Z1-.6,zw(.6,1.1));scheite(m+1.2,Z0+.9,2.4,1.1,0);fass(m-.9,Z1-1,.9);wo(X0+.6,0,Z1-.8,0,()=>{});huhn(m-1.6,Z1-3,2,lin('#6b452c'));huhn(m+2,(Z0+Z1)/2,4,lin('#cfc3a8'));};
  /* Vier Blöcke um den Markt, leicht verzogen */
  const blk=(p,o)=>{for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],kurz=i%2===1;zeile(a[0],a[1],b[0],b[1],{arm:o.arm.includes(i),markt:o.markt.includes(i),von:kurz?9.6:0,bis:kurz?9.6:0});}};
  blk([[-36,17],[-36,52],[-3.4,54],[-3.0,16]].map(q=>q),{arm:[0,1],markt:[3]});blk([[3.4,16.4],[3.0,54],[35,50],[34,18]],{arm:[1,2],markt:[3]});
  blk([[-52,-16],[-51,11],[-20,12],[-20.6,-15]],{arm:[0],markt:[2]});blk([[21,-16],[20.4,12],[49,13],[50,-14]],{arm:[2],markt:[0]});
  zeile(-6.5,-52,-34,-50,{arm:1});zeile(36,-50,9,-52,{});zeile(-20.8,-20.6,-46,-22,{});zeile(46,-21,21,-20.4,{});
  bau(1.4,-23.5,.03,[12,24,2.2],()=>wo(0,0,-9,0,()=>kirche()),30);
  /* Boden: Plätze gepflastert, Höfe Erde und Gras */
  const im=(x,zz)=>{const B4=[[-36,17,-3.2,53],[3.2,17,34.5,52],[-51,-15.5,-20.3,11.5],[20.7,-15,49.5,12.5]];let q=-9;for(const b of B4)q=Math.max(q,Math.min(x-b[0],b[2]-x,zz-b[1],b[3]-zz));return q;},G=2;
  const bod=[];for(let gx=-2;gx<2;gx++)for(let gz=-2;gz<2;gz++){B={};for(let i=0;i<20;i++)for(let j=0;j<20;j++){const x=gx*40+i*G,zz=gz*40+j*G,q=im(x+1,zz+1),aus=Math.max(Math.abs(x+1)-50,Math.abs(zz+1)-55),m=q>2||aus>4?'erde':'pflaster',s=1/(m==='erde'?3:3.2),y=(a,b)=>(m==='erde'?-.02:0)+.05*Math.sin(a*.7+b*.3)*Math.sin(b*.5),f=(a,b)=>{const r1=vn(a*.17+50,b*.17+50,97,97,6),r2=vn(a*.6+9,b*.6+30,97,97,8);return .74+.26*r1+.18*r2;},gr=vn(x*.11+20,zz*.11+40,97,97,12)>.45,c=m==='erde'?(gr||aus>4?[.66,.78,.40]:[.86,.78,.66]):[.95,.92,.86],p=(a,b)=>[a,y(a,b),b];q4(m,p(x,zz+G),p(x+G,zz+G),p(x+G,zz),p(x,zz),[[x*s,-(zz+G)*s],[(x+G)*s,-(zz+G)*s],[(x+G)*s,-zz*s],[x*s,-zz*s]],c,[f(x,zz+G),f(x+G,zz+G),f(x+G,zz),f(x,zz)]);}const m=netz();m.castShadow=false;S.add(m);bod.push(m);}
  /* Kleinteile in Gruppen, nur in der Nähe sichtbar */
  const KL=[],grp=(x,zz,r,fn)=>{B={};fn();const m=netz();S.add(m);KL.push({m,c:new THREE.Vector3(x,1,zz),r});};
  sd=5;const rot=lin('#8e3b2c'),blau=lin('#3f5a6d'),gruen=lin('#5b6b41');
  grp(0,0,75,()=>{wo(-1,0,1.5,.4,brunnen);[[-10,-6,.4,rot,0],[-6.4,-7.4,.1,gruen,1],[-13,-2,.9,blau,2],[8.6,-6.4,-.3,rot,1],[12.2,-3,-.9,blau,0],[10.6,7.4,2.7,gruen,2],[-9.4,7.6,-2.8,rot,0]].forEach(([x,zz,ry,c,w])=>wo(x,0,zz,ry,()=>stand(c,0,ware[w])));karren(5.4,6.4,.7,.22);karren(-4.6,8.6,2.6,-.2);for(const[x,q]of[[4,5],[6.5,4.4],[-7,3],[13,2],[-13,4.4],[2.4,-7]]){sack(x,q);if(z()<.6)sack(x+.5,q+.3,.6,1);}for(const[x,q]of[[7.4,-8.4],[-11.6,-8],[-14.5,-5],[13.8,-5],[14,5.4]]){fass(x,q);kiste(x+.8,q+.2,.55,.45,z());}for(let i=0;i<30;i++)kugel('putz',zw(3,7),.09,zw(4,9),.06,lin(wahl(['#b5762e','#7f8a3c','#9c3b2a'])));for(const[x,q]of[[1.8,4],[2.6,3.4],[-2.8,4.6]])huhn(x,q,z()*6,lin('#8a4a26'));for(let i=0;i<500;i++){const x=zw(-18,18),q=zw(-13,14),l=zw(.1,.3),a=z()*3.1,dx=Math.cos(a)*l/2,dz=Math.sin(a)*l/2;q4('holz',[x-dx,.07,q-dz],[x+dx,.07,q+dz],[x+dx-dz*.06,.075,q+dz+dx*.06],[x-dx-dz*.06,.075,q-dz+dx*.06],[[0,0],[.2,0],[.2,.01],[0,.01]],mal(lin('#a48b52'),zw(.6,1.1)));}});
  grp(0,34,55,()=>{leine([-3.2,6,26],[3.1,6.2,25.4]);leine([-3.2,6.3,38],[3.1,5.9,38.8]);fass(-2.3,22);fass(-2.2,22.9,.9);kiste(2.3,29,.6,.5,.4);karren(-1.4,33,1.4,.2);sack(2.3,35);sack(2.1,35.7,.6);scheite(-2.5,42,2,1,1.57);korb(2.2,21,lin('#7f8a3c'));huhn(.4,28,1,lin('#cfc3a8'));huhn(-.6,30,3,lin('#6b452c'));});
  grp(-20,35,50,()=>hof(-26,27,-13,43));grp(19,35,50,()=>hof(12.5,27,25,41));grp(-36,-2,50,()=>hof(-41.5,-6,-30,2));grp(35,-1,50,()=>hof(30.5,-5,40,3));
  grp(0,-40,60,()=>{for(let i=0;i<14;i++)busch(zw(-13,16),zw(-52,-48),zw(.7,1.3));for(let i=0;i<9;i++){const x=(i%2?1:-1)*zw(9.5,14),q=zw(-46,-28);kasten('stein',x-.3,0,q-.06,x+.3,zw(.6,.95),q+.06,[.62,.60,.54],'u');}});
  const RA=[];{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);RAUCH.forEach((p,i)=>{if(i%7)return;for(let k=0;k<7;k++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0xb9b3aa,opacity:.3*(1-k/8),transparent:true,depthWrite:false}));m.position.set(p[0]+k*k*.06,p[1]+k*.6,p[2]-k*.14);m.scale.setScalar(.8+k*.42);S.add(m);}});}
  const A={HL,KL,det:1,schatten(an){for(const q of HL)q.L.forEach((m,i)=>m.visible=an?i===1:false);for(const q of KL)q.m.visible=true;},
    tick(C){const p=C.position,k=45/C.fov*A.det,n=[0,0,0],jt=performance.now(),dt=Math.min(.1,(jt-(A.t0||jt))/1000);A.t0=jt;A.akt=false;
      for(const q of HL){stufe(q,Math.hypot(q.c.x-p.x,(q.c.y-p.y)*.8,q.c.z-p.z)/q.f/k,dt);q.L.forEach((m,i)=>{if(q.u>=1){m.visible=i===q.a;m.material=SM;}else if(i===q.a)blendeAus(m,q.u);else if(i===q.n)blende(m,q.u);else m.visible=false;});if(q.u<1)A.akt=true;n[q.a]++;}
      for(const q of KL){const d=q.c.distanceTo(p)/k,z=q.z==null?(q.z=d<q.r?1:0):q.z,s=d<q.r?1:d>q.r*1.1?0:q.s==null?z:q.s;q.s=s;if(z!==s){q.z=s?Math.min(1,z+dt/.45):Math.max(0,z-dt/.45);A.akt=true;}blende(q.m,q.z);}return n;}};
  return A;}
/* Stufe je Haus: Wechsel mit Spielraum, dann 0,45 s überblenden; steht die Kamera, ist das Bild immer ganz */
const stufe=(q,d,dt)=>{if(q.a<0||q.a==null){q.a=q.n=d<32?0:d<84?1:2;q.u=1;return;}if(q.u>=1){const n=q.a===0?(d>88?2:d>34?1:0):q.a===1?(d<30?0:d>88?2:1):(d<30?0:d<80?1:2);if(n!==q.a){q.n=n;q.u=0;}}if(q.u<1){q.u+=dt/.45;if(q.u>=1){q.a=q.n;q.u=1;}}};
/* ===== Stadt der Schlacht: Musterhäuser als Instanzen. L = [{x,y,z,ry,b,t,h,c:[r,g,b],brand}], Mitte des Grundrisses, Front nach +z ===== */
function stadt(L,Z,eigen){material();const W1=[1,1,1],D=[1,.92,.86],mu=[],o0=i=>({putz:W1,holz:HD[i%4],laden:LADEN[(i*3+1)%4],dach:D,muster:i%3,tuer:i%2?'r':'l',vor:.30,offen:i%4===0,steil:1.32+.05*(i%4)}),ware=[i=>korb(0,0,lin(i%2?'#9c3b2a':'#7f8a3c'),0,.62),i=>kugel('putz',0,.08,0,.11,lin('#b57e45'),.6),i=>rohr('holz',.06,.05,.2,9,lin('#a5673f'),0,.035)];
  /* w, Obergeschosse, Tiefe, Sonderformen */
  if(eigen)eigen.bau(mu);else{
  [[4.3,0,4.3,{stroh:1,dach:[1,.94,.8],steil:1.2,eg:2.3}],[5.2,0,4.8,{eg:2.35,steil:1.25}],[6.0,0,5.6,{stroh:1,dach:[1,.94,.8],steil:1.2,eg:2.4}],
   [5.0,1,6.4,{luke:1}],[5.4,1,6.6,{traufe:1,gaube:[.5]}],[6.0,1,6.6,{steinEG:1,knagge:1}],[6.6,1,6.6,{luke:1,laden_eg:1}],[5.6,1,6.2,{stroh:1,dach:[1,.94,.8],steil:1.25}],[7.2,1,6.8,{traufe:1,gaube:[.3,.7],steinEG:1}],[7.8,1,6.8,{laden_eg:1}],
   [5.0,2,6.4,{steinEG:1}],[5.5,2,6.6,{luke:1,knagge:1}],[6.0,2,6.6,{laden_eg:1,steinEG:1}],[6.6,2,6.6,{luke:1}],[7.0,2,6.8,{stein:1,stufen:1,steinEG:1,vor:0,laden_eg:1}],[7.4,2,6.8,{traufe:1,gaube:[.25,.5,.75]}],[8.0,2,6.8,{laden_eg:1,steinEG:1,knagge:1}]].forEach(([w,g,d,x],i)=>{const o={...o0(i),...x,ware:ware[i%3]};if(x.stein)o.putz=[.80,.76,.68];const G=[];for(let q=0;q<3;q++){DET=q;sd=500+i*7919;B={};W=0;RAUCH.length=0;wo(-w/2,0,d/2,0,()=>haus(w,d,g,o));if(q===0&&g){sd=90+i;if(i%2)fass(-w/2+.5,d/2+.6,.9);if(i%3===0)kiste(w/2-.6,d/2+.55,.55,.45,.2);if(i%3===1)sack(w/2-.5,d/2+.55,.65);if(i%4===2)scheite(-w/2+.3,d/2+.35,1.4,.9,0);}const m=netz();G.push(m.geometry);}DET=0;mu.push({w,g,d,G,H:(o.eg||2.75)+g*2.6,stroh:!!o.stroh,stein:!!o.stein});});
  /* große Bauten nur, wenn der Bebauungsplan sie braucht */
  const BAU={kirche:()=>kirche(),kapelle:()=>kirche({w:6.6,d:10.4,h:5.8,joche:3,turm:0}),rathaus,zunft:()=>wo(-4.3,0,5,0,()=>haus(8.6,10,2,{...o0(3),putz:[.80,.76,.68],dach:D,stein:1,stufen:1,steinEG:1,vor:0,laden_eg:1,eg:3.3,steil:1.45,tuer:'l',ware:ware[1]})),
    speicher:()=>wo(-4.1,0,6.4,0,()=>{haus(8.2,12.6,3,{...o0(2),putz:lin('#b9a27c'),dach:D,steinEG:1,vor:.12,luke:1,steil:1.5,tuer:'l'});if(DET<2)for(let e=0;e<3;e++)for(const x of[1.5,6.7]){const y=3.1+e*2.6+.75,v=.12*(e+1)+.05;kasten('holz',x-.5,y,v,x+.5,y+1.15,v+.05,mal(HD[2],.75),'hou');}})};
  for(const a in BAU){if(!L.some(h=>h.art===a||h.kirche&&!h.art&&a==='kirche'))continue;const G=[];for(let q=0;q<3;q++){DET=q;sd=31;B={};W=0;BAU[a]();G.push(netz().geometry);}DET=0;W=0;mu.push({art:a,w:1,g:9,d:1,G,k:1});}RAUCH.length=0;}
  const N=L.length,wahlM=L.map(eigen?(h,i)=>eigen.wahl(h,i,mu):(h,i)=>{if(h.kirche){const k=mu.findIndex(m=>m.art===(h.art||'kirche'));return k<0?mu.length-1:k;}const re=h.r==null?.5:h.r,g=h.h>7.2?2:h.h>4.9?1:0;let best=0,bw=9e9;mu.forEach((m,k)=>{if(m.g!==g)return;const e=Math.abs(m.w-h.b)+ht(i,k,5)*.9+(m.stroh?(re>.42?4:re<.25?-.7:0):0)+(m.stein&&re<.7?2:0);if(e<bw){bw=e;best=k;}});return best;}),
    MA=[stadtMat(0,1,Z),stadtMat(0,2,Z)],grp=mu.map((m,k)=>{const n=wahlM.filter(q=>q===k).length;if(!n)return null;return[0,1].map(b=>m.G.map(g0=>{const g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);const iT=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);iT.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iT',iT);const iR=new THREE.InstancedBufferAttribute(new Float32Array(n),1);iR.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',iR);const im=new THREE.InstancedMesh(g,MA[b],n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.count=0;im.visible=false;im.castShadow=im.receiveShadow=true;return im;}));}),
    M4=L.map((h,i)=>{const m=mu[wahlM[i]],s=m.k?[h.s||1,h.s||1,h.s||1]:[h.b/m.w,(.96+ht(i,2,7)*.09)*(h.yk||1),h.t/m.d];return new THREE.Matrix4().compose(new THREE.Vector3(h.x,h.y,h.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),h.ry),new THREE.Vector3(...s));}),meshes=[];
  for(const G of grp)if(G)for(const b of G)meshes.push(...b);
  let lx=1e9,ly=0,lz=0,lk=0,akt=false,t0=0;const Q=L.map(()=>({a:-1,n:0,u:1})),S={meshes,mat:MA,det:1,n:N,dreiecke:0,
    tick(C){const p=C.position,k=45/C.fov*this.det,jt=performance.now(),dt=Math.min(.1,(jt-t0)/1000);t0=jt;if(!akt&&Math.hypot(p.x-lx,p.y-ly,p.z-lz)<.35&&Math.abs(k-lk)<.01)return;lx=p.x;ly=p.y;lz=p.z;lk=k;akt=false;for(const m of meshes)m.count=0;
      const setz=(im,i,b)=>{const n=im.count++;im.instanceMatrix.array.set(M4[i].elements,n*16);const c=L[i].c||W1,a=im.geometry.attributes.iT.array;a[n*4]=c[0];a[n*4+1]=c[1];a[n*4+2]=c[2];a[n*4+3]=b;im.geometry.attributes.iR.array[n]=L[i].r==null?.5:L[i].r;};
      for(let i=0;i<N;i++){const h=L[i],G=grp[wahlM[i]],f=h.kirche?(h.art&&h.art!=='kirche'?1.5:2.2)*(h.s||1):1,q=Q[i];stufe(q,Math.hypot(h.x-p.x,(h.y+5-p.y)*.8,h.z-p.z)/f/k,this.sofort?1:dt);if(q.u>=1)setz(G[0][q.a],i,1);else{akt=true;setz(G[1][q.a],i,-(1-q.u)-1e-4);setz(G[1][q.n],i,q.u+1e-4);}}
      let D2=0;for(const m of meshes){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iT.needsUpdate=true;m.geometry.attributes.iR.needsUpdate=true;D2+=m.count*m.geometry.attributes.position.count/3;}}this.dreiecke=D2;},
    weg(){for(const m of meshes)m.geometry.dispose();for(const m of MA)m.dispose();}};
  S.haus=i=>({g:mu[wahlM[i]].G[0],m:M4[i],h:L[i]});   // Besuchsstadt: Wände vermessen
  return S;}
/* Werkzeug für Zusatzmodule: dieselben Sammler, Bilder und dasselbe Material */
const kit={wandRahmen,q4,kasten,rohr,balken,wo,rein,mal,lin,UV,UVP,MASS,EIGEN,LAG,z,zw,wahl,ht,vn,fb,voro,material,netz,
  get DET(){return DET;},set DET(v){DET=v;},set sd(v){sd=v;},set ERS(v){ERS=v;},get fertig(){return !!SM;},get fein(){return !!FEINAN;},set fein(v){FEINAN=!!v;},get W(){return W;},set W(v){W=v;},set NS(v){NS=v;},set NR(v){NR=v;},set foto(v){FOTOAN=!!v;},get foto(){return FOTOAN;},set schichten(v){NL=v;},set antik(v){ANTD=!!v;DV=v?[.25,.5]:[3/14,1/3];},leer(){B={};},
  /* für WEHR (Mauern) */ dach,giebel,brunnen,stand,mat:Z=>stadtMat(0,0,Z),beginn(){B={};},zahl:()=>B.a?B.a.p.length/3:0,saat(s){sd=s;W=0;DET=0;}};
/* Werkzeugkasten für andere Module (burg.js): die Bauteile samt Sammler */
const werk={start(s,det){material();B={};sd=s||1;DET=det||0;W=0;T.length=1;T[0].identity();RAUCH.length=0;},netz,wo,rein,q4,kasten,balken,rohr,kugel,dach,fass,kiste,sack,scheite,karren,rad,huhn,korb,UV,UVP,MASS,lin,mal,z,zw,vn,fb,ht,get mat(){material();return SM;}};
return{strasse,haus,viertel,stadt,kit,werk,rauschen,get stapel(){return ARR;},get antikeBilder(){return ANTB;}};})();
/*<HAUS*/
/*HAUSAN>*/
/* Häuser der Antike aus Bauteilen in echten Maßen (Meter). Baut auf HAUS (haus.js) auf: dieselben Sammler, derselbe Schichtenstapel,
   dasselbe Material (Brand, Nacht, Regen, Schnee). Drei Bauweisen: 'rom' (Atrium, Insula, Werkstatt), 'ost' (griechisch/punisch/östlich:
   Hofhaus, Flachdach, Peristyl), 'kelt' (Pfostenhaus mit Flechtwand und Stroh). Front nach +z, Ursprung = Mitte des Grundrisses.
   Drei Schichten, die die Antike nicht braucht (flacher Dachziegel, Fachwerk-Fernbild, Fachwand), bekommen andere Bilder: kein Mehrverbrauch. */
const HAUSAN=(()=>{
const K=HAUS.kit,{q4,kasten,rohr,wo,rein,mal,lin,z,zw,wahl,ht,vn,fb}=K;
let DET=0;
const M4=()=>new THREE.Matrix4(),kl=v=>Math.max(0,Math.min(1,v));
/* ---------- Bilder ---------- */
function bilder(bau){
  K.antik=1;K.NS=256;   // halbe Auflösung: ein Viertel Grafikspeicher (das iPad hat am 27.12. den Speicher verloren)
  /* Tegula und Imbrex: 2 m im Geviert, 4 Bahnen zu 0,5 m, 4 Lagen; v läuft von der Traufe zum First */
  K.EIGEN.ziegel={st:3.4,rau:.86,fn:(u,v)=>{const x=u*4,X=Math.floor(x+.5),dx=Math.abs(x-X),im=dx<.16?Math.sqrt(1-(dx/.16)**2):0,y=v*4+(im?.12:0),Y=Math.floor(y),ry=y-Y,xx=Math.floor(x),
    t=im?ht(((X%4)+4)%4,((Y%4)+4)%4,71):ht(xx%4,((Y%4)+4)%4,3),t2=ht(xx%4,((Y%4)+4)%4,9),n=fb(u,v,40,40,4,3),fl=fb(u,v,3,3,11,4),mo=kl((fl-.60)*3.2)*(.35+n);
    let q=.52+(t-.5)*.16+(n-.5)*.20+(fb(u,v,6,6,21,3)-.5)*.16+(t2>.93?.07:t2<.08?-.11:0);
    if(!im&&dx<.23)q*=.55;if(ry>.90)q*=.62;else if(ry<.06)q*=1.10;if(im)q*=.92+.22*im;
    const c=[q*1.10,q*(.76+t2*.07),q*(.57+t2*.08)];return[c[0]*(1-mo*.55)+.20*mo*.55,c[1]*(1-mo*.55)+.21*mo*.55,c[2]*(1-mo*.55)+.15*mo*.55,(1-ry)*.45+im*.9+n*.15];}};
  /* Fernbild einer verputzten Wand: ein Geschoss, 4,32 m, zwei kleine Fenster (Alpha < .55 = Fensterlicht bei Nacht) */
  K.EIGEN.fassade={st:2.6,rau:.95,fn:(u,v)=>{const x=(u*2)%1,zu=(u*2|0)===1,n=fb(u,v,24,24,5,3),f=fb(u,v,4,4,8,4),fw=bau==='ost'?.10:.12,ax=Math.abs(x-.5),q=.76+(n-.5)*.14+(f-.5)*.22-(v<.04?.18:0);
    if(ax<fw&&v>.47&&v<.75){if(zu){const b=(x*26)%1<.14?.7:1,c=(.34+n*.14)*b;return[c*.92,c*.88,c*.68,.55*b,.9];}const sp=ax<.012||Math.abs(v-.63)<.012;return sp?[.30,.23,.16,.45,.8]:[.13,.11,.09,.1,.42];}
    if(ax<fw+.06&&v>=.75&&v<.81)return[.36+n*.12,.27+n*.09,.18+n*.07,1,.9];if(ax<fw+.07&&v>.43&&v<=.47)return[.86,.82,.72,1,.9];
    if(ax<fw+.04&&v>.47&&v<.75)return[q*.78,q*.74,q*.68,.75,.95];
    const sch=ax<fw+.07&&v>.36&&v<=.43?.80:1;return[q*sch,q*.98*sch,q*.94*sch,.4+n*.3,.95];}};
  /* Mauerwerk bzw. Wandfüllung, 1,6 m im Geviert */
  K.EIGEN.fachwand=bau==='kelt'?{st:2.6,rau:.97,fn:(u,v)=>{const y=v*20,Y=Math.floor(y),ry=y-Y,s=Math.sin((u*8+(Y%2)*.5)*Math.PI*2),n=fb(u,v,30,30,4,3),le=kl((fb(u,v,3,3,13,4)-.47)*6),
      r=Math.sin(ry*Math.PI),q=.24+r*.26+s*.07+(ht(Y,1,5)-.5)*.14+(n-.5)*.2,a=[q*1.06,q*.9,q*.66],b=[.55+n*.2,.45+n*.17,.31+n*.12];return[...a.map((c,i)=>c+(b[i]-c)*le),le*.7+(1-le)*(r*.5+s*.3)];}}
    :bau==='ost'?{st:2.2,rau:.97,fn:(u,v)=>{const y=v*12,Y=Math.floor(y),ry=y-Y,x=u*4+(Y%2)*.5,X=Math.floor(x),rx=x-X,t=ht(X%4,Y,3),n=fb(u,v,30,30,4,4),fu=Math.min(rx*.4,(1-rx)*.4,ry*.13,(1-ry)*.13)+(n-.5)*.03,k=kl(fu/.015),
      q=.66+(t-.5)*.16+(n-.5)*.22;return[(q*1.02)*k+.56*(1-k),(q*.88)*k+.47*(1-k),(q*.68)*k+.35*(1-k),k*.6+n*.4];}}
    :{st:2.4,rau:.93,fn:(u,v)=>{const y=v*22,Y=Math.floor(y),ry=y-Y,x=u*5.5+(Y%2)*.5,X=Math.floor(x),rx=x-X,t=ht(((X%11)+11)%11,Y,3),n=fb(u,v,36,36,4,3),fl=fb(u,v,4,4,19,4),mo=ry<.24||rx<.05,pu=kl((fl-.56)*7);
      let c=mo?[.62+n*.14,.57+n*.13,.47+n*.1]:[.58+(t-.5)*.2+(n-.5)*.2,.40+(t-.5)*.12+(n-.5)*.14,.29+(n-.5)*.12];const p=[.70+n*.14,.66+n*.13,.57+n*.11];return[...c.map((q,i)=>q+(p[i]-q)*pu),(mo?.1:.6)+n*.3+pu*.2];}};
  Object.assign(K.MASS,{ziegel:2,fassade:4.32,fachwand:1.6});
  K.EIGEN.marmorton=MARMOR;FOTO.anwenden(bau);}
/* ---------- Bauteile ---------- */
const HOLZ=['#6e5640','#7d6045','#5f4c3b','#86684a'].map(lin),FARBE=['#53604a','#6a3f2e','#46545c','#6d5a38'].map(lin);
const SOCKEL=[[.55,.30,.21],[.80,.55,.28],[.50,.40,.30],[.72,.47,.26],[.62,.56,.46],[.48,.23,.18]];
const MARMOR=[.72,.66,.53],STEIN=[.92,.86,.74],DACH=[[.86,.80,.74],[.74,.72,.70],[.94,.86,.76],[.70,.66,.64]],HELL=[1,1,1];
const quad=(m,x0,y0,x1,y1,col,zz=0,ao)=>{if(x1-x0<.01||y1-y0<.01)return;const s=K.MASS[m];q4(m,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],[[x0/s,y0/s],[x1/s,y0/s],[x1/s,y1/s],[x0/s,y1/s]],col,ao);};
const boden=(m,x0,z0,x1,z1,y,col)=>{const s=K.MASS[m];q4(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[[x0/s,-z1/s],[x1/s,-z1/s],[x1/s,-z0/s],[x0/s,-z0/s]],col);};
/* vier Wände um einen Grundriss: f(Länge, Seite); lokal x von 0 bis Länge, Außenseite +z. 0 vorn, 1 rechts, 2 hinten, 3 links */
function ringsum(w,d,f,x=0,zz=0){for(let i=0;i<4;i++){const L=i%2?d:w,ab=(i%2?w:d)/2;wo(x,0,zz,i*Math.PI/2,()=>wo(-L/2,0,ab,0,()=>f(L,i)));}}
/* Öffnung: Fenster, Tür, Laden (breite Öffnung zur Straße) */
function oeffnung([x,y,b,h,t],o){const h0=o.holz;
  if(t==='f'&&DET){const r=ht(Math.round(y*3),Math.round(x*1.3),7),la=mal(o.farbe,1.1);quad('putz',x-.09,y-.02,x+b+.09,y+h,mal(o.putz,.68),.006);
    if(r<.26&&!o.gitter){quad('holz',x,y,x+b,y+h,la,.014);quad('holz',x+b/2-.015,y,x+b/2+.015,y+h,mal(la,.5),.02);}
    else{quad('glas',x,y,x+b,y+h,HELL,.014);quad('holz',x+b/2-.02,y,x+b/2+.02,y+h,o.holz,.02);if(r>.58&&!o.gitter)for(const X of[x-b/2-.03,x+b+.03])quad('holz',X,y,X+b/2,y+h,la,.03);}
    quad('holz',x-.12,y+h,x+b+.12,y+h+.14,o.holz,.06);quad('stein',x-.11,y-.1,x+b+.11,y,STEIN,.07);return;}
  if(DET){kasten(t==='l'?'holz':'glas',x,y,-.04,x+b,y+h,.012,t==='t'?[2.2,1.8,1.4]:t==='l'?[.14,.10,.07]:HELL,'hlrou');if(t==='t')kasten('holz',x,y,.0,x+b,y+h,.03,mal(h0,.8),'hlrou');kasten('holz',x-.1,y+h,-.02,x+b+.1,y+h+.13,.07,h0,'h');return;}
  const tief=t==='l'?-.55:t==='t'?(K.fein?-.34:-.22):(K.fein?-.3:-.18),wm=o.wand;if(K.fein)FEIN.rahmen(x,y,b,h,t,o);
  if(t==='l')kasten('holz',x,y,tief-.03,x+b,y+h,tief,[.13,.095,.065],'hlrou');else kasten('glas',x,y,tief-.03,x+b,y+h,tief,HELL,'hlrou');
  q4(wm,[x,y,0],[x,y,tief],[x,y+h,tief],[x,y+h,0],K.UV(wm,.3,h),mal(o.putz,.55));q4(wm,[x+b,y,tief],[x+b,y,0],[x+b,y+h,0],[x+b,y+h,tief],K.UV(wm,.3,h),mal(o.putz,.55));
  q4('holz',[x,y+h,0],[x,y+h,tief],[x+b,y+h,tief],[x+b,y+h,0],K.UV('holz',b,.2),mal(h0,.5));q4('stein',[x,y,0],[x+b,y,0],[x+b,y,tief],[x,y,tief],K.UV('stein',b,.2),STEIN);
  kasten('holz',x-.12,y+h,-.05,x+b+.12,y+h+.14,.06,h0,'h');
  if(t==='f'){kasten('holz',x-.08,y-.06,-.02,x+b+.08,y,.07,STEIN,'h');
    if(o.gitter){for(let i=1;i<3;i++)kasten('glas',x+b*i/3-.012,y,-.07,x+b*i/3+.012,y+h,-.05,[2,1.8,1.5],'hou');kasten('glas',x,y+h*.5-.012,-.07,x+b,y+h*.5+.012,-.05,[2,1.8,1.5],'h');}
    else if(ht(Math.round(y*3),Math.round(x*1.3),7)<.26){const c=mal(o.farbe,1.1);for(const s of[0,1])kasten('holz',x+s*b/2+.008,y,-.06,x+(s+1)*b/2-.008,y+h,-.03,mal(c,zw(.85,1.15)),'hlro');}
    else{const c=mal(o.farbe,zw(.8,1.2)),a=zw(-.1,.1);for(const s of[0,1])wo(s?x+b:x,y,.02,(s?-1:1)*(2.5+a),()=>kasten('holz',0,0,0,(s?-1:1)*0+b/2,h,.035,c));}}
  else if(t==='t'){const c=mal(o.farbe,.85);for(let i=0;i<4;i++)kasten('holz',x+i*b/4+.008,y,tief,x+(i+1)*b/4-.008,y+h,tief+.04,mal(c,zw(.8,1.2)),'hlro');for(const q of[.2,.5,.8])kasten('glas',x+.05,y+h*q,tief+.04,x+b-.05,y+h*q+.035,tief+.055,[2.4,2,1.5],'h');
    kasten('stein',x-.2,y-.14,-.2,x+b+.2,y+.02,.22,STEIN,'h');}
  else{/* Laden: gemauerte Theke, Steckbretter zur Seite, Ware */const tw=b*.55;kasten(o.wand,x,y,-.34,x+tw,y+.95,-.02,mal(o.putz,.85),'h');kasten('stein',x-.02,y+.95,-.40,x+tw+.04,y+1.02,.05,K.fein?mal(STEIN,.68):MARMOR,'h');
    for(let i=0;i<3;i++){const X=x+.2+i*(tw-.3)/3;wo(X,y+1.02,-.18,0,()=>rohr('putz',.08,.05,.22,7,lin(wahl(['#a5673f','#96573a','#b07a4c'])),0,.05));}
    for(let i=0;i<3;i++)kasten('holz',x+b-.16*(i+1),y,.0,x+b-.16*i-.01,y+h,.05+i*.012,mal(o.farbe,zw(.75,1.15)),'h');}}
/* Wandstreifen mit Sockel und Öffnungen; oeff = [x,y,b,h,art], nach x geordnet, ohne Überschneidung in x */
function wandF(L,y0,y1,oeff,o,so){const wm=o.wand;if(DET===2){return;}
  K.wandRahmen(L,y0,y1,()=>{
  const teil=(a,b,c,d)=>{if(c-a<.01||d-b<.01)return;if(so&&b<so.h){const s=Math.min(so.h,d);quad(wm,a,b,c,s,mal(so.c,1),0,[.72,.72,1,1]);if(d>s)quad(wm,a,s,c,d,o.putz,0,[1,1,d>y1-.3?.66:1,d>y1-.3?.66:1]);}else quad(wm,a,b,c,d,o.putz,0,[b<y0+.3?.8:1,b<y0+.3?.8:1,d>y1-.3?.66:1,d>y1-.3?.66:1]);};
  let X=0;for(const q of oeff){const[x,y,b,h]=q;teil(X,y0,x,y1);teil(x,y0,x+b,y);teil(x,y+h,x+b,y1);X=x+b;}teil(X,y0,L,y1);
  for(const q of oeff)oeffnung(q,o);
  if(!DET&&K.fein&&so&&y0<.1)FEIN.sockel(L,oeff,so,o);
  /* Schmutzfahnen unter den Fensterbänken (dieselbe Putzfläche, oben dunkler, nach unten auslaufend) */
  if(!DET&&K.foto)for(const[x,y,b,h,t]of oeff)if(t==='f'&&y-y0>.9){const s=K.MASS[wm],a=y-.08,u=y-.95,P=[[x+.14,u],[x+b-.14,u],[x+b+.05,a],[x-.05,a]];q4(wm,...P.map(p=>[p[0],p[1],.004]),P.map(p=>[p[0]/s,p[1]/s]),o.putz,[.99,.99,.86,.86]);}
  });}
/* Fernwand: je Geschoss ein Feld */
function fernRing(w,d,y0,y1,o,so,x=0,zz=0){const n=Math.max(1,Math.round((y1-y0)/2.9)),h=(y1-y0)/n;ringsum(w,d,(L,i)=>{const u=ht(i,n,5);for(let g=0;g<n;g++){const a=y0+g*h;q4('fassade',[0,a,0],[L,a,0],[L,a+h,0],[0,a+h,0],[[u,0],[u+L/4.32,0],[u+L/4.32,1],[u,1]],o.putz,g===n-1?[1,1,.75,.75]:null);}
    if(so&&y0<.1)quad('putz',0,0,L,so.h*.8,so.c,.02);},x,zz);}
/* Fensterreihe: n kleine Fenster gleichmäßig */
const reihe=(L,y,n,b,h)=>Array.from({length:n},(_,i)=>[L*(i+.5)/n-b/2+zw(-.12,.12),y+zw(-.04,.04),b,h,'f']);
/* ---------- Dächer ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>Math.hypot(...a),mix=(a,b,t)=>add(a,sub(b,a),t);
/* Ziegelfläche: a–b Traufe (von außen links nach rechts), c über b, d über a */
function flaeche(a,b,c,d,o,col){const m=o.dm||'ziegel',s=m==='stroh'?2.2:2,e=sub(b,a),L=len(e),ex=e.map(v=>v/L),uv=p=>{const r=sub(p,a),u=r[0]*ex[0]+r[1]*ex[1]+r[2]*ex[2];return[u/s,len(add(r,ex,-u))/s];},c0=col||o.dach;
  q4(m,a,b,c,d,[a,b,c,d].map(uv),c0);
  if(!DET&&K.fein&&m==='ziegel')FEIN.traufe(a,b,d,o);
  if(DET<2){/* Stirn der Traufe */const t=m==='stroh'?.22:.07,A=[a[0],a[1]-t,a[2]],Bq=[b[0],b[1]-t,b[2]];q4(m,A,Bq,b,a,[[0,0],[L/s,0],[L/s,t/s],[0,t/s]],mal(c0,.5));}
  if(!DET&&m==='ziegel'){/* Deckziegel als echte Grate */const u0=uv(d)[0]*s,u1=uv(c)[0]*s,H=uv(d)[1]*s;for(let q=.5;q<L-.2;q+=.5){const t1=q<u0?q/u0:q>u1?(L-q)/(L-u1):1;if(t1<.12)continue;const p=add(a,ex,q),top=add(mix(a,d,1),ex,0),dirV=sub(mix(d,c,L?Math.max(0,Math.min(1,(q-u0)/(u1-u0||1))):0),add(a,ex,Math.max(u0,Math.min(u1,q))));
      const P=add(p,dirV,t1),h=.065,w=.085,p0=add(p,ex,-w),p1=add(p,ex,w),m0=[p[0],p[1]+h,p[2]],P0=add(P,ex,-w),P1=add(P,ex,w),M=[P[0],P[1]+h,P[2]],c1=mal(c0,.93+.14*ht(q*2|0,7,3));
      q4(m,p0,m0,M,P0,[[0,0],[.04,0],[.04,H*t1/s],[0,H*t1/s]],mal(c1,.84));q4(m,m0,p1,P1,M,[[0,0],[.04,0],[.04,H*t1/s],[0,H*t1/s]],c1);q4(m,p0,p1,m0,m0,[[0,0],[.1,0],[.05,.05],[.05,.05]],mal(c1,.5));}}}
function grat(p,q,o,br=.12){if(DET===2)return;const m=o.dm||'ziegel',d=sub(q,p),n=[-d[2],0,d[0]],l=len(n)||1,e=n.map(v=>v/l*br),L=len(d)/2,h=m==='stroh'?.14:.09,c=mal(o.dach,m==='stroh'?.75:.72),P=[p[0],p[1]+h,p[2]],Q=[q[0],q[1]+h,q[2]];
  q4(m,add(p,e),add(q,e),Q,P,[[0,0],[L,0],[L,.08],[0,.08]],c);q4(m,add(q,e,-1),add(p,e,-1),P,Q,[[0,0],[L,0],[L,.08],[0,.08]],mal(c,.9));}
/* Satteldach, First längs x (Traufe zur Straße). Giebel links und rechts in Wandbild */
function sattel(w,d,y,hh,o,ue=.35,ug=.15){const x0=-w/2-ug,x1=w/2+ug,zv=d/2+ue,yt=y-ue*hh/(d/2),yf=y+hh;
  flaeche([x0,yt,zv],[x1,yt,zv],[x1,yf,0],[x0,yf,0],o);flaeche([x1,yt,-zv],[x0,yt,-zv],[x0,yf,0],[x1,yf,0],o);grat([x0,yf,0],[x1,yf,0],o);
  for(const s of[-1,1]){const X=s*w/2,c=o.putz,sm=K.MASS[o.wand];q4(o.wand,[X,y,s*d/2],[X,y,-s*d/2],[X,yf-.03,0],[X,yf-.03,0],[[0,y/sm],[d/sm,y/sm],[d/2/sm,yf/sm],[d/2/sm,yf/sm]],c);}
  if(!DET)for(let q=-w/2+.25;q<w/2;q+=.7)for(const s of[-1,1])kasten('holz',q-.05,yt-.11,s*(d/2-.05),q+.05,yt+.0,s*(zv-.04),o.holz,'o');}
/* Satteldach, Giebel zur Straße: gedreht */
const sattelG=(w,d,y,hh,o,ue,ug)=>wo(0,0,0,Math.PI/2,()=>sattel(d,w,y,hh,o,ue,ug));
function walm(w,d,y,hh,o,ue=.4){const lang=w>=d,W_=lang?w:d,D=lang?d:w;wo(0,0,0,lang?0:Math.PI/2,()=>{const x=W_/2+ue,zz=D/2+ue,yt=y-ue*hh/(D/2),f=Math.max(.05,(W_-D)/2),yf=y+hh;
  flaeche([-x,yt,zz],[x,yt,zz],[f,yf,0],[-f,yf,0],o);flaeche([x,yt,-zz],[-x,yt,-zz],[-f,yf,0],[f,yf,0],o);flaeche([x,yt,zz],[x,yt,-zz],[f,yf,0],[f,yf,0],o);flaeche([-x,yt,-zz],[-x,yt,zz],[-f,yf,0],[-f,yf,0],o);
  grat([-f,yf,0],[f,yf,0],o);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])grat([a*x,yt,b*zz],[a*f,yf,0],o,.09);});}
/* Pultdach: hinten hoch */
function pult(w,d,y,hh,o,ue=.3){const x=w/2+.12;flaeche([-x,y,d/2+ue],[x,y,d/2+ue],[x,y+hh,-d/2],[-x,y+hh,-d/2],o);
  const sm=K.MASS[o.wand];for(const s of[-1,1])q4(o.wand,[s*w/2,y,d/2],[s*w/2,y,-d/2],[s*w/2,y+hh,-d/2],[s*w/2,y+.02,d/2],[[0,y/sm],[d/sm,y/sm],[d/sm,(y+hh)/sm],[0,y/sm]],o.putz);wo(w/2,0,-d/2,Math.PI,()=>quad(o.wand,0,y,w,y+hh,o.putz));grat([-x,y+hh,-d/2],[x,y+hh,-d/2],o);}
/* Flachdach: Lehmestrich mit Brüstung, Wasserspeier, Balkenköpfe */
function flach(x0,z0,x1,z1,y,o,br=.45){boden('erde',x0,z0,x1,z1,y,[1.15,1.02,.86]);
  if(br){const t=.22,c=o.putz;if(DET===2){for(const[a,b,L]of[[[x0,z1],[x1,z1]],[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]])q4('putz',[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+br,b[1]],[a[0],y+br,a[1]],[[0,0],[1,0],[1,.2],[0,.2]],c);return;}
    kasten('putz',x0,y,z1-t,x1,y+br,z1,c,'u');kasten('putz',x0,y,z0,x1,y+br,z0+t,c,'u');kasten('putz',x0,y,z0+t,x0+t,y+br,z1-t,c,'uvh');kasten('putz',x1-t,y,z0+t,x1,y+br,z1-t,c,'uvh');
    if(!DET){for(let q=x0+.5;q<x1-.3;q+=.85)kasten('holz',q-.07,y-.32,z1-.02,q+.07,y-.18,z1+.16,o.holz,'h');kasten('putz',x0-.03,y+br,z0-.03,x1+.03,y+br+.06,z0+t+.02,mal(c,.8),'u');kasten('putz',x0-.03,y+br,z1-t-.02,x1+.03,y+br+.06,z1+.03,mal(c,.8),'u');}}}
/* Säule: Basis, Schaft mit Verjüngung, Kapitell */
function saeule(x,y,zz,h,r,o,col=MARMOR){if(!DET&&K.fein&&r>=.24&&col===MARMOR){FEIN.saeule(x,y,zz,h,r,o);return;}if(DET===2){for(const ry of[0,1.57])wo(x,y,zz,ry,()=>quad('putz',-r,0,r,h,col));return;}
  wo(x,y,zz,0,()=>{rohr('putz',r,r*.82,h-r*.9,DET?6:11,col,1);if(!DET){rohr('putz',r*1.3,r*1.15,r*.4,11,mal(col,.92),0);wo(0,h-r*1.4,0,0,()=>rohr('putz',r*.82,r*1.25,r*.55,11,col,1));}
    kasten('putz',-r*1.35,h-r*.85,-r*1.35,r*1.35,h-r*.3,r*1.35,col,DET?'u':'');if(o.farbig&&!DET)kasten('putz',-r*1.36,h-r*.3,-r*1.36,r*1.36,h-r*.16,r*1.36,[.55,.2,.13],'u');else kasten('putz',-r*1.36,h-r*.3,-r*1.36,r*1.36,h,r*1.36,col,'u');});}
/* Krug, Amphore */
const dolium=(x,zz,s=1)=>wo(x,0,zz,0,()=>{rohr('putz',.16*s,.2*s,.62*s,9,lin(wahl(['#a5673f','#8f5a3c','#b07a4c'])),1,.17*s);wo(0,.62*s,0,0,()=>rohr('putz',.2*s,.13*s,.1*s,9,lin('#8a5436')));});
function vordach(x0,x1,y,tief,o,posten){/* Holzvordach vor der Front */flaeche([x0,y-.35,tief],[x1,y-.35,tief],[x1,y,0],[x0,y,0],o);kasten('holz',x0,y-.47,tief-.14,x1,y-.37,tief-.03,o.holz);
  if(posten)for(let q=x0+.1;q<=x1;q+=(x1-x0-.2)/Math.max(1,Math.round((x1-x0)/2.2)))kasten('holz',q-.06,0,tief-.14,q+.06,y-.45,tief-.03,o.holz,'ou');}
/* Holzbalkon: Kragbalken, Dielen, Brüstung aus Stäben, Dach */
function balkon(x0,x1,y,o,dachm){const t=.62;kasten('holz',x0,y-.09,0,x1,y,t,mal(o.holz,.9),'h');
  if(!DET)for(let q=x0+.15;q<x1;q+=.75){kasten('holz',q-.06,y-.22,-.02,q+.06,y-.09,t+.05,o.holz,'h');}
  kasten('holz',x0,y+.85,t-.07,x1,y+.93,t,o.holz);
  if(DET)quad('holz',x0,y,x1,y+.85,mal(o.farbe,.8),t-.04);else{for(let q=x0+.05;q<x1;q+=.19)kasten('holz',q-.025,y,t-.06,q+.025,y+.85,t-.02,mal(o.holz,zw(.8,1.2)),'hou');}
  for(const s of[x0,x1-.06])kasten('holz',s,y,0,s+.06,y+.93,t,o.holz,'h');
  if(dachm){for(let q=x0+.05;q<=x1;q+=(x1-x0-.1)/Math.max(1,Math.round((x1-x0)/1.7)))kasten('holz',q-.04,y+.93,t-.07,q+.04,y+2.25,t,o.holz,'ou');flaeche([x0-.08,y+2.22,t+.22],[x1+.08,y+2.22,t+.22],[x1+.08,y+2.62,0],[x0-.08,y+2.62,0],o);}}
