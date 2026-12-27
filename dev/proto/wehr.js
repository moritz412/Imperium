/* Stadtmauer aus Bauteilen in echten Maßen (Meter), Mittelalter. Nutzt HAUS (Bilder, Material, Bauwerkzeug).
   Nur Bild: Lage, Wehrgangshöhe h, Tordurchfahrt und Turmstellen kommen vom Spiel. Im Schnitt ist z = Abstand von der Mauerlinie nach außen, y = Höhe über dem Boden. */
const WEHR=(()=>{
function bauen(o){const K=HAUS.kit;K.material();const{h,Hb}=o,q4=K.q4,kasten=K.kasten,wo=K.wo,rein=K.rein;
  let sd=(o.saat|0)%2147483646+1;const z=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)%a.length];K.saat((o.saat|0)%99991+7);
  const mal=(c,f)=>[c[0]*f,c[1]*f,c[2]*f],lin=s=>{const c=new THREE.Color(s).convertSRGBToLinear();return[c.r,c.g,c.b];};
  const ST=o.sand?[.98,.82,.58]:[.80,.755,.66],QU=o.sand?[.86,.70,.48]:[.60,.56,.47],FU=o.sand?[.70,.55,.36]:[.56,.50,.40],QP=[QU[0]*.47,QU[1]*.46,QU[2]*.44],HZ=lin('#8a7258'),HZD=lin('#4e3f30'),EI=[.035,.033,.032],DU=[.025,.022,.02];
  const DACH=[[1.02,.86,.76],[.90,.78,.72],[1.08,.94,.82],[.78,.68,.64],[.56,.58,.64],[.96,.80,.68]];
  /* feine Streuung entlang der Mauer: unten dunkler und grünlich, unter Gesims Schatten, Wasserfahnen */
  const rau=(a,b)=>{const X=Math.floor(a),Y=Math.floor(b);let f=a-X,g=b-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const n=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v);};return(n(X,Y)*(1-f)+n(X+1,Y)*f)*(1-g)+(n(X,Y+1)*(1-f)+n(X+1,Y+1)*f)*g;};
  const ton=(s,y)=>{let k=.80+.30*rau(s*.23,y*.31)+.14*rau(s*1.1+9,y*.8);if(y<1.6)k*=.80+.125*Math.max(0,y);if(y>h-1.5&&y<h-.3)k*=1-.14*(y-h+1.5);if(y>2)k*=1-.30*Math.max(0,rau(s*1.7,.5)-.62)*2*Math.max(0,(y-2)/(h-2));return k;};
  /* ---------- Verlauf: Abschnitte als Strecken, an den Ecken weich gerundet ---------- */
  const SK=o.sek,n=SK.length,F=4.6;let s0=0;
  for(const q of SK){const dx=q.B[0]-q.A[0],dz=q.B[1]-q.A[1];q.L=Math.hypot(dx,dz);q.tx=dx/q.L;q.tz=dz/q.L;q.s0=s0;s0+=q.L;q.y=Hb((q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2);
    let nx=-q.tz,nz=q.tx;const mx=(q.A[0]+q.B[0])/2,mz=(q.A[1]+q.B[1])/2;if(nx*(o.innen?mx-o.innen[0]:0)+nz*(o.innen?mz-o.innen[1]:o.aus)<0){nx=-nx;nz=-nz;}q.sg=(-q.tz*nx+q.tx*nz)>0?1:-1;}
  SK.forEach((q,i)=>{q.vor=o.zu?SK[(i+n-1)%n]:SK[i-1];q.nach=o.zu?SK[(i+1)%n]:SK[i+1];});
  const C=(q,u)=>{let x=q.A[0]+q.tx*u,zz=q.A[1]+q.tz*u,tx=q.tx,tz=q.tz;const bez=(V,a,b,t)=>{const p0=[V[0]-a[0]*F,V[1]-a[1]*F],p2=[V[0]+b[0]*F,V[1]+b[1]*F],m=1-t;x=m*m*p0[0]+2*m*t*V[0]+t*t*p2[0];zz=m*m*p0[1]+2*m*t*V[1]+t*t*p2[1];tx=m*(V[0]-p0[0])+t*(p2[0]-V[0]);tz=m*(V[1]-p0[1])+t*(p2[1]-V[1]);const l=Math.hypot(tx,tz);tx/=l;tz/=l;};
    if(u<F&&q.vor)bez(q.A,[q.vor.tx,q.vor.tz],[q.tx,q.tz],.5+u/(2*F));else if(u>q.L-F&&q.nach)bez(q.B,[q.tx,q.tz],[q.nach.tx,q.nach.tz],(u-(q.L-F))/(2*F));return[x,zz,-tz*q.sg,tx*q.sg];};
  const P=(q,u,zz,y)=>{const c=C(q,u);return[c[0]+c[2]*zz,q.y+y,c[1]+c[3]*zz];};
  /* Viereck so wickeln, dass seine Vorderseite nach (nx,ny,nz) zeigt: falsch herum würde sich die Fläche selbst verschatten */
  const O4=(m,a,b,c,d,uv,col,ao,nx,ny,nz)=>{const x=b[0]-a[0],y=b[1]-a[1],w=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],W=d[2]-a[2];if((y*W-w*Y)*nx+(w*X-x*W)*ny+(x*Y-y*X)*nz<0)q4(m,b,a,d,c,[uv[1],uv[0],uv[3],uv[2]],col,ao&&[ao[1],ao[0],ao[3],ao[2]]);else q4(m,a,b,c,d,uv,col,ao);};
  /* Fläche im Schnitt (z0,y0)-(z1,y1) von u0 bis u1, Bild im festen Maßstab; sz: Blickrichtung senkrechter Flächen (+1 Feld, -1 Stadt) */
  const fl=(q,u0,u1,z0,y0,z1,y1,m,col,v0,dunkel,sz)=>{const c=C(q,(u0+u1)/2),steil=Math.abs(y1-y0)>Math.abs(z1-z0),s=sz||(z0+z1>=0?1:-1);const S=m==='pflaster'?3.2:m==='holz'?1.1:2.1,a=(q.s0+u0)/S,b=(q.s0+u1)/S,l=Math.hypot(z1-z0,y1-y0),va=(v0==null?y0:v0)/S,vb=va+l/S,st=m==='stein'&&!dunkel;
    O4(m,P(q,u0,z0,y0),P(q,u1,z0,y0),P(q,u1,z1,y1),P(q,u0,z1,y1),[[a,va],[b,va],[b,vb],[a,vb]],col,st?[ton(q.s0+u0,y0),ton(q.s0+u1,y0),ton(q.s0+u1,y1),ton(q.s0+u0,y1)]:null,steil?c[2]*s:0,steil?0:1,steil?c[3]*s:0);};
  const quer=(q,u,z0,y0,z1,y1,m,col,s)=>{const c=C(q,u);O4(m,P(q,u,z0,y0),P(q,u,z1,y0),P(q,u,z1,y1),P(q,u,z0,y1),[[z0/2.1,y0/2.1],[z1/2.1,y0/2.1],[z1/2.1,y1/2.1],[z0/2.1,y1/2.1]],col,null,c[3]*q.sg*s,0,-c[2]*q.sg*s);};
  /* Quader, der der Kurve folgt */
  const kbox=(q,u0,u1,z0,z1,y0,y1,m,col,ohne='')=>{fl(q,u0,u1,z1,y0,z1,y1,m,col,null,0,1);if(!ohne.includes('h'))fl(q,u0,u1,z0,y0,z0,y1,m,mal(col,.92),null,0,-1);fl(q,u0,u1,z0,y1,z1,y1,m,mal(col,1.04),z0);if(!ohne.includes('e')){quer(q,u0,z0,y0,z1,y1,m,mal(col,.9),-1);quer(q,u1,z0,y0,z1,y1,m,mal(col,.9),1);}};
  /* unregelmäßiger Stein */
  const brocken=(c,a,b,d,col,m='stein')=>{const ry=z()*6.28,rx=zw(-.5,.5),rz=zw(-.5,.5),M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)),v=new THREE.Vector3(),E=[];for(let i=0;i<8;i++){v.set((i&1?.5:-.5)*a*zw(.55,1.25),(i&2?.5:-.5)*b*zw(.55,1.25),(i&4?.5:-.5)*d*zw(.55,1.25)).applyMatrix4(M);E.push([c[0]+v.x,c[1]+v.y,c[2]+v.z]);}
    const u=z(),w=z(),uv=[[u,w],[u+a/2.1,w],[u+a/2.1,w+b/2.1],[u,w+b/2.1]];for(const[i,j,k,l]of[[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2]])q4(m,E[i],E[j],E[k],E[l],uv,col);};
  /* ---------- Ein Stück Mauer: Fuß, Schaft, Gesims, Wehrgang ---------- */
  const scheiben=(a,b,w=1.45)=>{const k=Math.max(1,Math.round((b-a)/w)),L=[];for(let i=0;i<k;i++)L.push([a+(b-a)*i/k,a+(b-a)*(i+1)/k]);return L;};
  const aussen=(q,a,b,top)=>{ // Außenhaut bis zur Höhe top
    const Y=[[1.98,-1.6],[1.90,.35],[1.78,.47],[1.42,2.3],[1.40,2.3+(h-2.65)*.34],[1.40,2.3+(h-2.65)*.68],[1.40,h-.35]];for(let i=0;i<Y.length-1;i++){const[z0,y0]=Y[i];let[z1,y1]=Y[i+1];if(y0>=top)break;if(y1>top){z1=z0+(z1-z0)*(top-y0)/(y1-y0);y1=top;}fl(q,a,b,z0,y0,z1,y1,'stein',i<2?mal(ST,.86):ST);}};
  const innenseite=(q,a,b)=>{fl(q,a,b,-1.58,-1.6,-1.48,.5,'stein',mal(ST,.8));fl(q,a,b,-1.48,.5,-1.38,h*.55,'stein',mal(ST,.92));fl(q,a,b,-1.38,h*.55,-1.38,h-.18,'stein',mal(ST,.92));fl(q,a,b,-1.56,h-.18,-1.56,h+.02,'stein',mal(QU,1.02));fl(q,a,b,-1.56,h-.18,-1.38,h-.18,'stein',mal(QU,.7),-1.4);};
  const kopf=(q,a,b)=>{ // Gesims, Gehweg, Brustwehr
    fl(q,a,b,1.40,h-.35,1.58,h-.25,'stein',mal(QU,.8),h-.45);fl(q,a,b,1.58,h-.25,1.58,h-.02,'stein',QU);fl(q,a,b,1.58,h-.02,1.45,h+.06,'stein',mal(QU,1.05),h-.02);fl(q,a,b,1.45,h+.06,1.45,h+.70,'stein',ST);
    fl(q,a,b,1.48,h+.70,.93,h+.80,'stein',mal(QU,1.04),0);fl(q,a,b,.95,h,.95,h+.80,'stein',mal(ST,.9),null,0,-1);fl(q,a,b,-1.56,h+.02,.95,h+.02,'pflaster',[.66,.62,.54],-1.5);};
  const mauer=(q,a,b)=>{for(const[u0,u1]of scheiben(a,b)){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);}
    // Sockelsteine: einzelne große Quader am Fuß, mal vorstehend, mal fehlend
    for(let u=a;u<b-.5;){const w=zw(.6,1.25);if(z()<.82)kbox(q,u,Math.min(b,u+w-.05),1.7,zw(1.99,2.08),-.4,zw(.3,.55),'stein',mal(QU,zw(.72,.98)),'h');u+=w;}};
  const zinne=(q,a,b,schlitz)=>{const t=h+.78,hh=h+zw(1.62,1.74),col=mal(ST,zw(.9,1.08)),m=(a+b)/2;
    kbox(q,a,b,.95,1.45,t,hh,'stein',col);
    // Abdeckstein als kleines Satteldach, leicht überstehend
    fl(q,a-.06,b+.06,1.53,hh,1.20,hh+.20,'stein',mal(QU,1.08),0);fl(q,a-.06,b+.06,.87,hh,1.20,hh+.20,'stein',mal(QU,.95),0);for(const[u,s]of[[a-.06,-1],[b+.06,1]]){const c=C(q,u);O4('stein',P(q,u,.87,hh),P(q,u,1.53,hh),P(q,u,1.2,hh+.2),P(q,u,1.2,hh+.2),[[0,0],[.3,0],[.15,.1],[.15,.1]],QU,null,c[3]*q.sg*s,0,-c[2]*q.sg*s);}
    if(schlitz){fl(q,m-.035,m+.035,1.462,t+.12,1.462,hh-.14,'stein',DU,null,1);for(const s of[-1,1])kbox(q,m+s*.09-.05,m+s*.09+.05,1.44,1.485,t+.08,hh-.1,'stein',mal(QU,1.05),'h');}};
  const zinnen=(q,a,b)=>{const L=b-a,k=Math.max(1,Math.round(L/2.35)),p=L/k,br=Math.min(1.6,p-.9);for(let i=0;i<k;i++){const m=a+(i+.5)*p;zinne(q,m-br/2,m+br/2,i%2===(k%2?0:1));}};
  /* ---------- Schmuck des Abschnitts ---------- */
  const pfeiler=(q,u)=>{const w=zw(.55,.75),top=h*zw(.52,.72),za=zw(2.25,2.45),c=mal(ST,zw(.88,1.02));
    fl(q,u-w,u+w,za+.15,-1.2,za,1.0,'stein',c);const ym=top*.55,zm=za-.1;fl(q,u-w,u+w,za,1.0,zm,ym,'stein',c);fl(q,u-w,u+w,zm,ym,zm-.24,ym+.28,'stein',mal(QU,1.02));fl(q,u-w,u+w,zm-.24,ym+.28,za-.36,top,'stein',c);fl(q,u-w,u+w,za-.36,top,1.4,top+.95,'stein',mal(QU,1.05));
    for(const s of[-1,1]){const c_=C(q,u),dx=c_[3]*q.sg*s,dz=-c_[2]*q.sg*s;O4('stein',P(q,u+s*w,1.4,-1.2),P(q,u+s*w,za+.15,-1.2),P(q,u+s*w,za,1.0),P(q,u+s*w,1.4,1.0),[[0,0],[.5,0],[.45,1],[0,1]],mal(c,.85),null,dx,0,dz);O4('stein',P(q,u+s*w,1.4,1.0),P(q,u+s*w,za,1.0),P(q,u+s*w,za-.36,top),P(q,u+s*w,1.4,top+.95),[[0,.5],[.45,.5],[.4,top/2.1],[0,top/2.1+.45]],mal(c,.85),null,dx,0,dz);
      }
    // Abschlussstein auf der Schräge
    kbox(q,u-w-.06,u+w+.06,za-.44,za-.30,top-.02,top+.14,'stein',mal(QU,1.02));};
  const flicken=(q)=>{const u=zw(1.5,q.L-4),y=zw(2.6,Math.max(2.8,h-3)),ziegel=z()<.15,c=ziegel?[1.05,.9,.76]:mal(ST,z()<.5?1.14:.88);for(let r=0,k=3+(z()*4|0);r<k;r++){const a=u+zw(-.7,.8),b=a+zw(.35,2.2),yy=y+r*.3;if(yy+.3<h-.5)fl(q,a,b,1.425,yy,1.425,yy+.3,ziegel?'ziegel':'stein',mal(c,zw(.9,1.1)),null,1);}};
  const schartenWand=(q,u,y)=>{const H1=y+zw(.85,1.15),c=C(q,u),tx=c[3]*q.sg,tz=-c[2]*q.sg,w=mal(ST,zw(.96,1.12));fl(q,u-.035,u+.035,1.412,y,1.412,H1,'stein',DU,null,1,1);
    for(const s of[-1,1]){O4('stein',P(q,u+s*.035,1.41,y),P(q,u+s*.14,1.53,y),P(q,u+s*.14,1.53,H1),P(q,u+s*.035,1.41,H1),[[0,0],[.1,0],[.1,.5],[0,.5]],mal(ST,.55),null,-s*tx*.8+c[2]*.6,0,-s*tz*.8+c[3]*.6);kbox(q,u+s*.2-.06,u+s*.2+.06,1.40,1.53,y,H1,'stein',w,'h');}
    kbox(q,u-.29,u+.29,1.40,1.55,H1,H1+.19,'stein',mal(w,1.04),'h');kbox(q,u-.28,u+.28,1.40,1.57,y-.14,y,'stein',mal(w,.95),'h');};
  const innenPfeiler=(q,u)=>{kbox(q,u-.35,u+.35,-1.75,-1.3,-1.2,h-.22,'stein',mal(ST,.9),'');};
  /* Hurde: hölzerner Wehrerker vor der Brustwehr, mit Schindeldach */
  const hurde=(q,a,b)=>{const c=mal(HZ,zw(.8,1.15));for(let u=a+.2;u<b;u+=1.15){kbox(q,u-.09,u+.09,1.3,2.5,h-.02,h+.18,'holz',mal(HZD,1.1));q4('holz',P(q,u,1.4,h-.95),P(q,u,1.5,h-1.05),P(q,u,2.35,h-.02),P(q,u,2.2,h-.02),[[0,0],[0,.1],[1,.1],[1,0]],HZD);q4('holz',P(q,u-.07,1.4,h-.95),P(q,u+.07,1.4,h-.95),P(q,u+.07,2.28,h-.02),P(q,u-.07,2.28,h-.02),[[0,0],[0,.14],[1,.14],[1,0]],HZD);
      kbox(q,u-.07,u+.07,2.36,2.5,h+.18,h+2.02,'holz',HZD);}
    for(const[u0,u1]of scheiben(a,b,1.15)){fl(q,u0,u1,1.45,h+.18,2.55,h+.18,'holz',mal(c,.9),0);
      for(let k=0;k<4;k++){const x0=u0+(u1-u0)*k/4+.012,x1=u0+(u1-u0)*(k+1)/4-.012,cc=mal(c,zw(.72,1.18)),offen=k===1;fl(q,x0,x1,2.5,h+.02,2.5,h+(offen?.85:1.88+zw(-.06,0)),'holz',cc);if(offen)fl(q,x0,x1,2.5,h+1.45,2.5,h+1.88,'holz',cc);}
      kbox(q,u0,u1,2.5,2.56,h+.55,h+.68,'holz',HZD,'he');kbox(q,u0,u1,2.34,2.52,h+1.88,h+2.02,'holz',HZD,'he');}
    for(const u of[a,b])fl(q,u,u+.02,2.5,h+.2,2.5,h+1.9,'holz',c);for(const u of[a,b]){q4('holz',P(q,u,1.45,h+.8),P(q,u,2.5,h+.8),P(q,u,2.5,h+1.9),P(q,u,1.45,h+1.9),[[0,0],[1,0],[1,1],[0,1]],mal(c,.8));}
    dachstreifen(q,a-.25,b+.25,2.85,h+1.92,.75,h+3.0,wahl([[.62,.46,.34],[.5,.42,.36],[.85,.66,.52]]));};
  /* Ziegelreihen entlang der Kurve von der Traufe (z0,y0) zum First (z1,y1) */
  const dachstreifen=(q,a,b,z0,y0,z1,y1,col)=>{const l=Math.hypot(z1-z0,y1-y0),R=Math.max(2,Math.round(l/.24)),SC=scheiben(a,b,1.6),P2=(u,t,he)=>P(q,u,z0+(z1-z0)*t,y0+(y1-y0)*t+he);
    for(let r=0;r<R;r++){const t0=r/R,t1=Math.min(1,(r+1)/R+.025),vv=Math.floor(z()*6)/6,c=mal(col,zw(.9,1.08));for(const[u0,u1]of SC){const U0=u0/2.1,U1=u1/2.1;O4('ziegel',P2(u0,t0,.05),P2(u1,t0,.05),P2(u1,t1,0),P2(u0,t1,0),[[U0,vv+.02],[U1,vv+.02],[U1,vv+.15],[U0,vv+.15]],c,null,0,1,0);q4('ziegel',P2(u0,t0,.0),P2(u1,t0,.0),P2(u1,t0,.05),P2(u0,t0,.05),[[U0,vv],[U1,vv],[U1,vv+.02],[U0,vv+.02]],mal(c,.4));}}
    for(const[u0,u1]of SC){O4('holz',P2(u0,0,-.05),P2(u1,0,-.05),P2(u1,1,-.05),P2(u0,1,-.05),[[u0,0],[u1,0],[u1,l],[u0,l]],mal(HZD,.9),null,0,-1,0);kbox(q,u0,u1,z1-.09,z1+.09,y1-.04,y1+.1,'ziegel',mal(col,.7),'e');}};
  /* überdachter Wehrgang: Pfosten hinter der Brustwehr und am Innenrand */
  const gang=(q,a,b)=>{for(let u=a+.15;u<b;u+=(b-a-.3)/Math.max(1,Math.round((b-a)/2.6))){kbox(q,u-.09,u+.09,.72,.9,h,h+2.45,'holz',HZD);kbox(q,u-.09,u+.09,-1.45,-1.27,h,h+2.45,'holz',HZD);kbox(q,u-.07,u+.07,-1.5,.95,h+2.32,h+2.48,'holz',mal(HZD,1.15));}
    const c=wahl(DACH);dachstreifen(q,a-.2,b+.2,1.75,h+2.2,-.25,h+3.6,c);dachstreifen(q,a-.2,b+.2,-1.95,h+2.3,-.25,h+3.6,mal(c,.92));};
  /* ---------- Schäden ---------- */
  const glocke=x=>Math.max(0,1-x*x);
  const angeschlagen=(q,stufe,a,b)=>{const L=q.L,ti=stufe===1?.34:.86,br=stufe===1?.30:.43,off=zw(0,9);
    for(const[u0,u1]of scheiben(a,b,.85)){const e=((u0+u1)/2-L/2)/(L*br),dip=glocke(e)>0?h*ti*Math.pow(glocke(e),.8)*(.75+.5*rau(u0*1.3+off,stufe)):0;
      if(dip<.3){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);if(z()<.55)zinne(q,u0+.05,u0+1.2,0);continue;}
      const yt=Math.max(.5,Math.round((h-dip)/.3)*.3),zk=stufe===1?.55:.15;aussen(q,u0,u1,yt);innenseite(q,u0,u1);
      fl(q,u0,u1,zk,yt-.05,yt<2.3?1.55:1.4,yt,'stein',mal(FU,.95),0,1);fl(q,u0,u1,zk,yt-.05,zk,h,'stein',mal(FU,zw(.72,.92)),null,1);fl(q,u0,u1,-1.56,h+.02,zk,h+.02,'pflaster',[.55,.5,.43],-1.5);
      quer(q,u0,zk,yt-.3,1.4,yt,'stein',mal(FU,.7),1);quer(q,u1,zk,yt-.3,1.4,yt,'stein',mal(FU,.7),-1);
      for(let i=0;i<2;i++)brocken(P(q,zw(u0,u1),zw(zk,1.3),yt+zw(0,.2)),zw(.2,.5),zw(.15,.32),zw(.2,.45),mal(z()<.5?ST:FU,zw(.8,1.15)));
      for(let i=0;i<3;i++)brocken(P(q,zw(u0,u1),zk+zw(-.05,.1),zw(yt,h-.1)),zw(.18,.4),zw(.18,.36),zw(.2,.35),mal(FU,zw(.75,1.2)));}
    halde(q,L*(stufe===1?.26:.40),stufe===1?1.0:2.2,1.7,stufe===1?2.4:4.6,stufe===1?18:40,false);};
  /* Schuttkegel: flacher Staubhügel, darauf viele Steine, unten die großen */
  const halde=(q,br,hoch,z0,weit,zahl,beide)=>{const L=q.L,prof=(u,zz)=>{const a=glocke((u-L/2)/br),t=beide?Math.max(0,1-Math.abs(zz)/weit):Math.max(0,1-(zz-z0)/weit);return hoch*a*t;},NX=10,NZ=7,z1=beide?-weit:z0-.2,z2=beide?weit:z0+weit,G=[];
    for(let i=0;i<=NX;i++){G[i]=[];for(let j=0;j<=NZ;j++){const u=L/2-br+2*br*i/NX,zz=z1+(z2-z1)*j/NZ;G[i][j]=P(q,u,zz,prof(u,zz)*(.75+.35*rau(u*1.4,zz*1.4))-.08);}}
    for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)O4('erde',G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],[[i*.4,j*.4],[i*.4+.4,j*.4],[i*.4+.4,j*.4+.4],[i*.4,j*.4+.4]],o.sand?[.85,.68,.46]:[.70,.62,.50],null,0,1,0);
    for(let i=0;i<zahl;i++){const u=L/2+(z()+z()-1)*br*1.05,zz=beide?(z()+z()-1)*weit*1.1:z0+Math.pow(z(),1.25)*weit*1.15,y=prof(u,zz),gr=zw(.18,.48)*(i<zahl*.1?1.9:1);brocken(P(q,u,zz,Math.max(0,y)+gr*.12),gr*zw(.9,1.5),gr*zw(.5,.85),gr*zw(.8,1.2),mal(z()<.7?ST:z()<.6?FU:QU,zw(.62,1.12)));}};
  const bresche=(q,a,b)=>{const L=q.L,SC=scheiben(a,b,.62),off=zw(0,9),T=SC.map(([u0,u1])=>{const e=Math.abs((u0+u1)/2-L/2)/(L/2),r=rau(u0*1.6+off,3.7);const y=h*Math.pow(Math.min(1,Math.max(0,(e-.22)/.68)),1.5)*(.72+.56*r)+.2;return Math.max(.2,Math.round(Math.min(h+.0,y)/.3)*.3);});
    T.forEach((t,i)=>{const[u0,u1]=SC[i],voll=t>h-.45,t2=Math.max(.2,Math.round((t+(rau(u0*2.3,8)-.5)*1.5)/.3)*.3);
      if(voll){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);return;}
      aussen(q,u0,u1,t);const ti=Math.min(t2,h-.35);fl(q,u0,u1,-1.58,-1.6,-1.48,Math.min(.5,ti),'stein',mal(ST,.8));if(ti>.5)fl(q,u0,u1,-1.48,.5,-1.38,ti,'stein',mal(ST,.9));
      // Füllmauerwerk: die Schalen stehen, dazwischen liegt grober Bruch im Mörtel
      const m=Math.max(.15,(t+ti)/2-.25);fl(q,u0,u1,.95,t,1.42,t,'stein',mal(ST,.95),0,1);fl(q,u0,u1,-1.38,ti,-.92,ti,'stein',mal(ST,.9),0,1);fl(q,u0,u1,.95,m,.95,t,'stein',mal(FU,.66),null,1,-1);fl(q,u0,u1,-.92,m,-.92,ti,'stein',mal(FU,.6),null,1,1);fl(q,u0,u1,-.92,m,.95,m+zw(-.1,.15),'erde',mal(FU,1.15),0);
      for(let k=0;k<4;k++)brocken(P(q,zw(u0,u1),zw(-.95,.95),m+zw(0,.28)),zw(.18,.46),zw(.14,.34),zw(.18,.42),mal(FU,zw(.7,1.35)));});
    for(let i=0;i<=T.length;i++){const l=i?T[i-1]:T[0],r=i<T.length?T[i]:l,u=i?SC[i-1][1]:SC[0][0];if(Math.abs(l-r)<.1)continue;const s=l>r?1:-1;const lo=Math.max(0,Math.min(l,r)),hi=Math.min(h,Math.max(l,r));   // abgebrochene Stirnseiten
      quer(q,u,-.92,lo-.2,.95,hi,'stein',mal(FU,.74),s);quer(q,u,.95,lo,1.42,hi,'stein',mal(ST,.95),s);quer(q,u,-1.38,lo,-.92,hi,'stein',mal(ST,.9),s);
      for(let y=lo+.1;y<hi;y+=.35)for(let k=0;k<2;k++)brocken(P(q,u,zw(-.9,.9),y+zw(0,.2)),zw(.18,.36),zw(.14,.28),zw(.18,.4),mal(FU,zw(.65,1.4)));}
    halde(q,L*.38,1.15,0,6.8,170,true);};
  /* ---------- Türme ---------- */
  const dachfl=(a,b,c,d,col)=>{const V=p=>new THREE.Vector3(p[0],p[1],p[2]),A=V(a),B=V(b),Cc=V(c),D=V(d),N=B.clone().sub(A).cross(D.clone().sub(A)).normalize();if(N.y<0)N.negate();const l=D.clone().add(Cc).multiplyScalar(.5).distanceTo(A.clone().add(B).multiplyScalar(.5)),R=Math.max(3,Math.round(l/.27)),w=A.distanceTo(B),
      P2=(s,t,he)=>{const p=A.clone().lerp(D,t),q=B.clone().lerp(Cc,t);p.lerp(q,s).addScaledVector(N,he);return[p.x,p.y,p.z];};
    for(let r=0;r<R;r++){const t0=r/R,t1=Math.min(1,(r+1)/R+.02),uu=z(),m=Math.max(1,Math.round(w*(1-t0)/.55)),U=s=>uu+(s-.5)*w*(1-t0)/2.1;for(let i=0;i<m;i++){const a=i/m,b=(i+1)/m,vv=Math.floor(z()*6)/6,q=z(),cc=mal(col,q<.07?zw(.55,.7):q>.95?zw(1.2,1.35):zw(.82,1.14)),lf=zw(.045,.085);
      q4('ziegel',P2(a,t0,lf),P2(b,t0,lf),P2(b,t1,0),P2(a,t1,0),[[U(a),vv+.02],[U(b),vv+.02],[U(b),vv+.15],[U(a),vv+.15]],cc);q4('ziegel',P2(a,t0,0),P2(b,t0,0),P2(b,t0,lf),P2(a,t0,lf),[[U(a),vv],[U(b),vv],[U(b),vv+.02],[U(a),vv+.02]],mal(cc,.38));}}};
  const grat=(a,b,col)=>{const k=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.42));for(let i=0;i<k;i++){const p=a.map((v,j)=>v+(b[j]-v)*(i+.5)/k),c=mal(col,zw(.55,.85));kasten('ziegel',p[0]-.085,p[1]-.02,p[2]-.085,p[0]+.085,p[1]+.13+zw(0,.04),p[2]+.085,c,'u');}};
  /* kleine Dachgaube auf einem Kegeldach */
  const gaube=(y,rr,col)=>{const w=.34,hh=.55,d=.75;kasten('holz',-w,y,rr-d,w,y+hh,rr,mal(HZ,.75),'u');kasten('stein',-.14,y+.1,rr-.02,.14,y+.45,rr+.015,DU,'hlrou');dachfl([-w-.14,y+hh-.08,rr+.16],[-w-.14,y+hh-.08,rr-d-.3],[0,y+hh+.4,rr-d-.3],[0,y+hh+.4,rr+.16],col);dachfl([w+.14,y+hh-.08,rr-d-.3],[w+.14,y+hh-.08,rr+.16],[0,y+hh+.4,rr+.16],[0,y+hh+.4,rr-d-.3],col);
    O4('holz',[-w,y+hh,rr],[w,y+hh,rr],[0,y+hh+.36,rr],[0,y+hh+.36,rr],[[0,0],[.6,0],[.3,.3],[.3,.3]],mal(HZ,.7),null,0,0,1);};

  const spitze=(x,y,zz,fahne)=>{kasten('holz',x-.035,y-.3,zz-.035,x+.035,y+.95,zz+.035,EI);kasten('putz',x-.09,y+.32,zz-.09,x+.09,y+.5,zz+.09,[.5,.36,.12]);if(fahne)q4('stoff',[x+.05,y+.65,zz],[x+1.15,y+.78,zz+.14],[x+1.15,y+1.06,zz+.14],[x+.05,y+1.1,zz],[[0,0],[1,0],[1,.4],[0,.4]],o.farbe);};
  /* Schießscharte oder Fenster auf einer Turmfläche (lokal: Fläche bei z=0) */
  const scharte=(y,x=0)=>{const H1=y+zw(.85,1.1),w=mal(ST,zw(.96,1.12));kasten('stein',x-.035,y,-.02,x+.035,H1,.016,DU,'hlrou');
    for(const s of[-1,1]){O4('stein',[x+s*.035,y,.012],[x+s*.14,y,.13],[x+s*.14,H1,.13],[x+s*.035,H1,.012],[[0,0],[.1,0],[.1,.5],[0,.5]],mal(ST,.55),null,-s*.8,0,.6);kasten('stein',x+s*.2-.06,y,-.05,x+s*.2+.06,H1,.13,w,'h');}
    kasten('stein',x-.29,H1,-.05,x+.29,H1+.19,.15,mal(w,1.04),'h');kasten('stein',x-.28,y-.14,-.05,x+.28,y,.17,mal(w,.95),'h');};
  const fensterT=(y,x,b=.6,hh=.85)=>{kasten('glas',x-b/2,y,-.02,x+b/2,y+hh,.025,[.9,.95,1],'hlrou');for(const s of[-1,1])kasten('putz',x+s*(b/2+.1)-.1,y-.02,-.05,x+s*(b/2+.1)+.1,y+hh,.09,QU,'h');kasten('putz',x-b/2-.24,y+hh,-.05,x+b/2+.24,y+hh+.22,.11,mal(QU,1.05),'h');kasten('putz',x-b/2-.24,y-.2,-.05,x+b/2+.24,y-.02,.14,mal(QU,.9),'h');kasten('holz',x-.035,y,.02,x+.035,y+hh,.055,HZD,'hou');kasten('holz',x-b/2,y+hh*.55,.02,x+b/2,y+hh*.55+.06,.055,HZD,'h');};
  const stein=(tint,warm)=>[ST[0]*tint*warm,ST[1]*tint,ST[2]*tint/warm];
  const rund=(cz,r,th,was,dachF,tint,fahne,warm=1)=>{const N=was.n||20,okt=N===8,ko=okt?Math.cos(Math.PI/8):1,J=[];for(let i=0;i<N;i++)J.push(1+(okt?0:zw(-.018,.018)));const R=(i,q)=>{const a=(i+(okt?.5:0))/N*6.2832;return[Math.sin(a)*q*J[i%N],Math.cos(a)*q*J[i%N],a];},col=stein(tint,warm);
    const ring=(y0,y1,r0,r1,c,m='stein')=>{for(let i=0;i<N;i++){const a=R(i,r0),b=R(i+1,r0),c2=R(i+1,r1),d=R(i,r1),u0=i*r*.314/2.1,u1=(i+1)*r*.314/2.1,k=y=>.82+.3*rau(i*.9+r*7,y*.33)*1-(y<1.2?.12:0)+.03;
        q4(m,[a[0],y0,cz+a[1]],[b[0],y0,cz+b[1]],[c2[0],y1,cz+c2[1]],[d[0],y1,cz+d[1]],[[u0,y0/2.1],[u1,y0/2.1],[u1,y1/2.1],[u0,y1/2.1]],c,[k(y0),k(y0),k(y1),k(y1)]);}};
    ring(-2,.4,r*1.17,r*1.15,mal(col,.84));ring(.4,.6,r*1.17,r*1.12,QU);ring(.6,2.8,r*1.11,r,col);const k=Math.max(3,Math.round((th-2.8)/1.7));for(let i=0;i<k;i++)ring(2.8+(th-2.8)*i/k,2.8+(th-2.8)*(i+1)/k,r*(1-.02*i/k),r*(1-.02*(i+1)/k),col);
    ring(th*.46,th*.46+.2,r+.12,r+.12,QU);ring(th*.46+.2,th*.46+.3,r+.12,r*.99,mal(QU,1.05));
    let y=th;const R2=r+(was.kragen?.55:.2);
    if(was.kragen){for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832;wo(0,0,cz,a,()=>{kasten('putz',-.16,y-.35,r*.93,.16,y,r+.52,mal(QU,.9));kasten('putz',-.16,y-.68,r*.93,.16,y-.35,r+.28,mal(QU,.8),'o');});}ring(y-.12,y,r*.98,r+.5,mal(QU,.35));ring(y,y+1.15,R2,R2,col);ring(y+1.15,y+1.3,R2+.1,R2+.02,mal(QU,1.05));
      for(let i=0;i<N;i+=okt?1:2){const a=okt?i/N*6.2832:(i+1)/N*6.2832;wo(0,0,cz,a,()=>{wo(0,0,R2*ko-.02,0,()=>fensterT(y+.25,0,.34,.55));});}y+=1.3;}
    else{ring(y,y+.3,r*.98,R2,mal(QU,.85));ring(y+.3,y+.5,R2,R2,QU);y+=.5;}
    // Scharten und Fenster nur auf der Feldseite und an den Flanken
    for(const[a,yy]of[[zw(-.2,.2),2.9],[zw(.8,1.2),th*.52+.5],[-zw(.8,1.2),th*.54+.2],[zw(-.25,.25),th*.68],[zw(1.7,2.1),th*.3],[-zw(1.7,2.1),th*.3]])if(yy<th-1.6){const q=r*ko*(yy<2.8?1+.11*(2.8-yy)/2.2:1-.02*yy/th),aa=okt?Math.round(a/(Math.PI/4))*Math.PI/4:a;wo(0,0,cz,aa,()=>wo(0,0,q*1.005,0,()=>scharte(yy)));}
    if(dachF){for(const a of[zw(-.3,.3),zw(1.3,1.7),-zw(1.3,1.7)])if(!was.kragen){const aa=okt?Math.round(a/(Math.PI/4))*Math.PI/4:a;wo(0,0,cz,aa,()=>wo(0,0,r*ko*.985,0,()=>fensterT(th-1.35,0,.5,.7)));}
      const eR=R2+.24,HS=eR*was.steil,M=okt?8:18,tc=was.tc||wahl(DACH),eY=y-.08,mid=eY+HS*.14,mR=eR*.78;
      for(let i=0;i<M;i++){const a=(i+(okt?.5:0))/M*6.2832,b=a+6.2832/M,p=(w,q,yy)=>[Math.sin(w)*q,yy,cz+Math.cos(w)*q];ringdach(p,a,b,eR,eY,mR,mid,tc);ringdach(p,a,b,mR,mid,.06,eY+HS,tc);q4('holz',p(a,R2-.2,y),p(b,R2-.2,y),p(b,eR,eY-.03),p(a,eR,eY-.03),[[0,0],[.5,0],[.5,.4],[0,.4]],mal(HZD,.8));if(okt){grat(p(a,eR,eY),p(a,mR,mid),tc);grat(p(a,mR,mid),p(a,.08,eY+HS),tc);}}
      if(!okt&&HS>3)for(const a of(z()<.5?[zw(-.5,.5)]:[zw(.4,.9),-zw(.4,.9)]))wo(0,0,cz,a,()=>gaube(eY+HS*.24,mR*(1-(.24-.14)/.86)+.12,tc));
      spitze(0,eY+HS,cz,fahne);return eY+HS;}
    // offene Wehrplatte mit Zinnenkranz
    for(let i=0;i<N;i++){const a=R(i,R2),b=R(i+1,R2);O4('pflaster',[a[0],y,cz+a[1]],[b[0],y,cz+b[1]],[0,y,cz],[0,y,cz],[[a[0]/3,a[1]/3],[b[0]/3,b[1]/3],[0,0],[0,0]],[.55,.5,.44],null,0,1,0);}
    const m=Math.max(6,Math.round(6.2832*R2/2.2));for(let i=0;i<m;i++){const a=(i+.5)/m*6.2832,br=6.2832*R2/m-.9;wo(0,0,cz,a,()=>{kasten('stein',-br/2,y,R2-.45,br/2,y+.95,R2,col);kasten('putz',-br/2-.07,y+.95,R2-.52,br/2+.07,y+1.13,R2+.08,mal(QU,1.05));if(i%2)kasten('stein',-.035,y+.15,R2-.01,.035,y+.8,R2+.012,DU,'hlrou');});}
    return y+1.1;};
  const ringdach=(p,a,b,r0,y0,r1,y1,col)=>dachfl(p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),col);
  /* eckiger Turm: w breit, t tief, Mitte bei z=cz */
  const eckig=(cz,w,t,th,dachArt,tint,fahne,warm=1,holzOben=0)=>{const col=stein(tint,warm),x=w/2,z0=cz-t/2,z1=cz+t/2;
    const seite=(ax,az,ry,br)=>wo(ax,0,az,ry,()=>{const fuss=.45;q4('stein',[-fuss,-2,fuss],[br+fuss,-2,fuss],[br+fuss*.6,.5,fuss*.6],[-fuss*.6,.5,fuss*.6],[[0,0],[br/2.1,0],[br/2.1,1.2],[0,1.2]],mal(col,.8));q4('stein',[-fuss*.6,.5,fuss*.6],[br+fuss*.6,.5,fuss*.6],[br,2.4,0],[0,2.4,0],[[0,.24],[br/2.1,.24],[br/2.1,1.15],[0,1.15]],mal(col,.9));
        const k=Math.max(3,Math.round((th-2.4)/1.6)),m=3;for(let j=0;j<k;j++)for(let i=0;i<m;i++){const a=br*i/m,b=br*(i+1)/m,y0=2.4+(th-2.4)*j/k,y1=2.4+(th-2.4)*(j+1)/k,f=(X,Y)=>.82+.30*rau(X*.7+ax*3+az,Y*.33)-(Y>th-.8?.1:0);q4('stein',[a,y0,0],[b,y0,0],[b,y1,0],[a,y1,0],[[a/2.1,y0/2.1],[b/2.1,y0/2.1],[b/2.1,y1/2.1],[a/2.1,y1/2.1]],col,[f(a,y0),f(b,y0),f(b,y1),f(a,y1)]);}
        // Eckquader, abwechselnd lang und kurz, beide Ecken
        for(const e of[0,1])for(let y=.3,i=(z()*2|0);y<th-.3;y+=.42,i++){const l=(i%2?.78:.46)*zw(.88,1.12),in_=y<2.4?fuss*.6*(2.4-y)/1.9:0,X=e?br+in_-l:-in_;kasten('putz',X,y,in_-.12,X+l,y+.38,in_+.05,mal(QU,zw(.84,1.08)),'h');}
        kasten('putz',-.14,th*.52,-.02,br+.14,th*.52+.2,.14,mal(QU,1.02),'h');kasten('putz',-.2,th-.12,-.02,br+.2,th+.2,.18,QU,'h');});
    seite(-x,z1,0,w);seite(x,z1,Math.PI/2,t);seite(-x,z0,-Math.PI/2,t);seite(x,z0,Math.PI,w);
    wo(0,0,z1,0,()=>{scharte(3.1,zw(-.6,.6));scharte(th*.56+.3,zw(-1,-.6));scharte(th*.56+.3,zw(.6,1));if(z()<.6)fensterT(th-1.8,0,.7,1.0);else{scharte(th-2,-1.1);scharte(th-2,1.1);}});
    for(const[X,ry]of[[x,Math.PI/2],[-x,-Math.PI/2]])wo(X,0,cz,ry,()=>{scharte(th*.34,zw(-.8,.8));fensterT(th-1.9,zw(-.6,.6),.5,.75);});
    wo(0,0,z0,Math.PI,()=>{fensterT(th-1.8,zw(-.8,.8),.6,.9);kasten('holz',-.55,h,-.02,.55,h+2.0,.07,mal(HZ,.6),'h');});
    let y=th+.2;const tc=wahl(DACH);let x2=x,a0=z0,a1=z1;
    if(holzOben){const o=.45,hh=2.2,hc=mal(HZ,zw(.8,1.1));x2=x+o;a0=z0-o;a1=z1+o;for(const[ax,az,ry,br]of[[-x2,a1,0,2*x2],[x2,a1,Math.PI/2,a1-a0],[-x2,a0,-Math.PI/2,a1-a0],[x2,a0,Math.PI,2*x2]])wo(ax,y,az,ry,()=>{const n=Math.round(br/.34);for(let i=0;i<n;i++){const u=br*i/n,v=br*(i+1)/n-.015,zu=i%6===3;kasten('holz',u,0,-.1,v,zu?.8:hh,0,mal(hc,zw(.7,1.2)),'hou');if(zu)kasten('holz',u,1.5,-.1,v,hh,0,mal(hc,zw(.7,1.2)),'ho');}
        for(const Y of[-.02,.75,1.5,hh-.14])kasten('holz',-.03,Y,-.05,br+.03,Y+.14,.05,HZD,'h');for(let u=.25;u<br;u+=1.3){kasten('holz',u-.09,-.22,-.6,u+.09,0,.06,HZD);kasten('holz',u-.08,-.6,-.6,u+.08,-.22,-.38,mal(HZD,.85));}});
      q4('holz',[-x2,y,a0],[x2,y,a0],[x2,y,a1],[-x2,y,a1],[[0,0],[5,0],[5,5],[0,5]],mal(HZD,.7));y+=hh;}
    if(dachArt==='walm'){const e=.3,ex=x2+e,ez0=a0-e,ez1=a1+e,HS=Math.min(w,t)*zw(.45,.68),f=Math.max(.04,(w-t)/2),g=Math.max(.04,(t-w)/2),A=[-ex,y-.08,ez1],B=[ex,y-.08,ez1],Cc=[ex,y-.08,ez0],D=[-ex,y-.08,ez0],F1=[-f,y+HS,cz+g],F2=[f,y+HS,cz+g],F3=[f,y+HS,cz-g],F4=[-f,y+HS,cz-g];
      dachfl(A,B,F2,F1,tc);dachfl(B,Cc,F3,F2,tc);dachfl(Cc,D,F4,F3,mal(tc,.92));dachfl(D,A,F1,F4,mal(tc,.95));q4('holz',D,Cc,B,A,[[0,0],[3,0],[3,3],[0,3]],mal(HZD,.8));for(const[a,b]of[[A,F1],[B,F2],[Cc,F3],[D,F4]])grat(a,b,tc);
      spitze(f>.1?-f:0,y+HS,cz,fahne);if(f>.1)spitze(f,y+HS,cz,false);}
    else if(dachArt==='sattel'){const st=zw(.9,1.2),o2={dach:tc,holz:HZD,putz:[.72,.66,.52],stufen:z()<.5,muster:2},Hh=w/2*st;wo(-x,y,z1,0,()=>K.dach(w,t,0,st,o2,.25));for(const[X,Z,ry]of[[-x,z1+.02,0],[x,z0-.02,Math.PI]])wo(X,y,Z,ry,()=>K.giebel(w,Hh,o2,0));spitze(0,y+Hh+.1,cz,fahne);}
    else{q4('pflaster',[-x,y,z1],[x,y,z1],[x,y,z0],[-x,y,z0],[[0,0],[w/3,0],[w/3,t/3],[0,t/3]],[.55,.5,.44]);for(const[ax,az,ry,br]of[[-x,z1,0,w],[x,z1,Math.PI/2,t],[-x,z0,-Math.PI/2,t],[x,z0,Math.PI,w]])wo(ax,y,az,ry,()=>{const k=Math.max(2,Math.round(br/2.3)),p=br/k;for(let i=0;i<k;i++){const a=i*p+.45,b=(i+1)*p-.45;kasten('stein',a,0,-.45,b,1.0,.05,col);kasten('putz',a-.07,1.0,-.52,b+.07,1.18,.13,mal(QU,1.05));}kasten('stein',0,0,-.4,br,.3,.0,col,'u');});}};
  /* Schalenturm: außen halbrund, zur Stadt offen, Holzböden */
  const schale=(cz,r,th,tint)=>{const col=mal(ST,tint),N=12,A0=-1.85,A1=1.85,p=(a,q,y)=>[Math.sin(a)*q,y,cz+Math.cos(a)*q];
    for(let i=0;i<N;i++){const a=A0+(A1-A0)*i/N,b=A0+(A1-A0)*(i+1)/N,u0=i*r*.31/2.1,u1=(i+1)*r*.31/2.1,top=th-(i<2||i>N-3?zw(0,.9):0);
      const am=(a+b)/2,ring=(y0,y1,q0,q1,c,f=1,sz=1)=>O4('stein',p(a,q0,y0),p(b,q0,y0),p(b,q1,y1),p(a,q1,y1),[[u0,y0/2.1],[u1,y0/2.1],[u1,y1/2.1],[u0,y1/2.1]],mal(c,f*(.86+.26*rau(i*.8+r*5,y0*.4))),null,Math.sin(am)*sz,0,Math.cos(am)*sz);
      ring(-2,.5,r*1.14,r*1.12,col,.8);ring(.5,2.6,r*1.12,r,col,.92);for(let j=0;j<4;j++){const y0=2.6+(top-2.6)*j/4,y1=2.6+(top-2.6)*(j+1)/4;ring(y0,y1,r,r,col);ring(y0,y1,r-.85,r-.85,col,.72,-1);}ring(-1,2.6,r-.85,r-.85,col,.6,-1);
      O4('stein',p(a,r-.85,top),p(b,r-.85,top),p(b,r,top),p(a,r,top),[[0,0],[.5,0],[.5,.4],[0,.4]],QU,null,0,1,0);
      for(const y of[h,th-3<h+1?h+2.9:th-3]){O4('holz',p(a,r-.85,y),p(b,r-.85,y),[Math.sin(b)*.3,y,cz-.9],[Math.sin(a)*.3,y,cz-.9],[[u0,0],[u1,0],[u1,2.4],[u0,2.4]],mal(HZ,zw(.6,.9)),null,0,1,0);}
      if(i%2===0){const m=(a+b)/2;wo(0,0,cz,m,()=>{kasten('stein',-.55,top,r-.6,.55,top+.95,r,col);kasten('putz',-.62,top+.95,r-.67,.62,top+1.12,r+.08,mal(QU,1.05));});}
      if(i%3===1)wo(0,0,cz,(a+b)/2,()=>wo(0,0,r*1.0,0,()=>{scharte(3.3);scharte(th-2.2);}));}
    for(const a of[A0,A1]){q4('stein',p(a,r-.85,-1),p(a,r,-1),p(a,r,th-.9),p(a,r-.85,th-.9),[[0,0],[.4,0],[.4,th/2.1],[0,th/2.1]],mal(col,.9));wo(0,0,cz,a,()=>{for(let y=.4,i=0;y<th-1.2;y+=.42,i++){const l=i%2?.6:.38;kasten('putz',-.06,y,r-l,.06,y+.38,r+.04,mal(QU,zw(.85,1.08)));}});}
    for(const x of[-r*.55,r*.55])kasten('holz',x-.1,-.5,cz-.95,x+.1,(th-3<h+1?h+2.9:th-3),cz-.75,HZD,'u');kasten('holz',-r*.75,h-.22,cz-1.0,r*.75,h,cz-.72,HZD);
    const y=th-3<h+1?h+2.9:th-3;kasten('holz',-r*.75,y-.22,cz-1.0,r*.75,y,cz-.72,HZD);for(let i=0;i<5;i++){const x=-r*.62+i*r*.31;kasten('holz',x-.05,y,cz-.9,x+.05,y+1.0,cz-.8,HZD,'u');}kasten('holz',-r*.68,y+1.0,cz-.92,r*.68,y+1.1,cz-.78,HZD);};
  const banner=(x,y,zz,br,hh)=>{const NX=12,NY=14,go=[.55,.40,.14],se=zw(0,6);
    kasten('holz',x-br/2-.18,y,zz+.1,x+br/2+.18,y+.08,zz+.18,HZD);for(const s of[-1,1])kasten('putz',x+s*(br/2+.2)-.05,y-.01,zz+.09,x+s*(br/2+.2)+.05,y+.1,zz+.19,go);
    const p=(i,j)=>{const s=i/NX,v=j/NY,len=hh*(1-.17*Math.max(0,1-Math.abs(s-.5)*2.6)),ph=s*10.5+v*2.2+se,a=Math.sqrt(v),wz=a*(.085*Math.sin(ph)+.035*Math.sin(s*19-v*6+se))+.06*v;
      return{p:[x+(s-.5)*br*(1-.07*v*(.6+.4*Math.sin(v*5+se))),y-v*len,zz+.17+wz],k:1+.42*a*Math.cos(ph)-.10*v};};
    const G=[];for(let i=0;i<=NX;i++){G[i]=[];for(let j=0;j<=NY;j++)G[i][j]=p(i,j);}
    for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const s=(i+.5)/NX,v=(j+.5)/NY,gold=v>.93||i===0||i===NX-1,A=G[i][j+1],B=G[i+1][j+1],Cc=G[i+1][j],D=G[i][j];
      O4('stoff',A.p,B.p,Cc.p,D.p,[[s,v*2],[s+.08,v*2],[s+.08,v*2-.14],[s,v*2-.14]],gold?go:o.farbe,[A.k,B.k,Cc.k,D.k],0,0,1);}
    // Raute, liegt dem Faltenwurf auf
    const r=(a,b)=>p((.5+.27*(a-b))*NX,(.42+.2*(a+b-1))*NY);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const A=r(i/5,j/5),B=r((i+1)/5,j/5),Cc=r((i+1)/5,(j+1)/5),D=r(i/5,(j+1)/5),up=q=>[q.p[0],q.p[1],q.p[2]+.016];O4('stoff',up(A),up(B),up(Cc),up(D),[[0,0],[.1,0],[.1,.1],[0,.1]],go,[A.k,B.k,Cc.k,D.k],0,0,1);}};
  /* ---------- Torhaus ---------- */
  const RB=2.6,KY=2.5,bogen=x=>KY+Math.sqrt(Math.max(0,RB*RB-x*x)),ZV=2.05,ZH=-2.0;
  const torbau=(haupt,nr)=>{const th=h+(haupt?3.4:2.2),col=mal(ST,1.04),X=3.45,N=18;
    for(const[zz,s]of[[ZV,1],[ZH,-1]]){const w=(a,c,d,e,c0,d0)=>O4('stein',[a,c,zz],[d,c0,zz],[d,e,zz],[a,d0,zz],[[a/2.1,c/2.1],[d/2.1,c0/2.1],[d/2.1,e/2.1],[a/2.1,d0/2.1]],col,[.8+.3*rau(a,c*.4),.8+.3*rau(d,c0*.4),.8+.3*rau(d,e*.4),.8+.3*rau(a,d0*.4)],0,0,s);
      for(const e of[-1,1]){const a=e<0?-X:RB,b=e<0?-RB:X;for(let j=0;j<3;j++){const y0=-1.5+(KY+1.5)*j/3,y1=-1.5+(KY+1.5)*(j+1)/3;w(a,y0,b,y1,y0,y1);}w(a,KY,b,th,KY,th);}
      for(let i=0;i<N;i++){const a=-RB+2*RB*i/N,b=-RB+2*RB*(i+1)/N,ya=bogen(a),yb=bogen(b),m=(ya+yb)/2,k=Math.max(2,Math.round((th-m)/1.8));for(let j=0;j<k;j++){const f=j/k,g=(j+1)/k;w(a,ya+(th-ya)*f,b,ya+(th-ya)*g,yb+(th-yb)*f,yb+(th-yb)*g);}}
      // Keilsteine des Bogens und Gewändequader
      for(let i=0;i<=16;i++){const a=i/16*Math.PI;rein(new THREE.Matrix4().makeRotationZ(a-Math.PI/2).setPosition(0,KY,zz),()=>{const l=i===8?.75:i%2?.52:.60;kasten('putz',-.24,RB-.01,-.12,.24,RB+l,s>0?.09+(i===8?.06:0):.09,mal(QU,zw(.82,1.08)),'');});}
      for(const e of[-1,1])for(let y=-.2,i=0;y<KY-.3;y+=.44,i++){const l=i%2?.8:.5;kasten('putz',e<0?-RB-l:RB,y,zz-.13,e<0?-RB:RB+l,y+.4,zz+.08,mal(QU,zw(.82,1.08)));}}
    // Laibung, Gewölbe, Pflaster der Durchfahrt
    for(const e of[-1,1])O4('stein',[e*RB,-1,ZH],[e*RB,-1,ZV],[e*RB,KY,ZV],[e*RB,KY,ZH],[[0,0],[2,0],[2,1.7],[0,1.7]],mal(col,.62),null,-e,0,0);
    for(let i=0;i<N;i++){const a=-RB+2*RB*i/N,b=-RB+2*RB*(i+1)/N;q4('stein',[a,bogen(a),ZH],[b,bogen(b),ZH],[b,bogen(b),ZV],[a,bogen(a),ZV],[[a/2.1,0],[b/2.1,0],[b/2.1,2],[a/2.1,2]],mal(col,.5));}
    O4('pflaster',[-RB,.04,ZH-.6],[RB,.04,ZH-.6],[RB,.04,ZV+.8],[-RB,.04,ZV+.8],[[0,0],[1.6,0],[1.6,2],[0,2]],[.55,.5,.43],null,0,1,0);
    for(const e of[-1,1]){O4('stein',[e*X,-1,ZH],[e*X,-1,ZV],[e*X,th,ZV],[e*X,th,ZH],[[0,0],[2,0],[2,th/2.1],[0,th/2.1]],mal(col,.9),null,e,0,0);}
    // Gesims, Fenster der Torstube
    for(const[zz,ry]of[[ZV,0],[ZH,Math.PI]])wo(0,0,zz,ry,()=>{kasten('putz',-X,h-.25,-.05,X,h+.05,.16,QU,'h');kasten('putz',-X-.1,th-.15,-.05,X+.1,th+.18,.2,mal(QU,1.05),'h');for(const x of[-2.2,2.2])scharte(h+.75,x);if(ry)for(const x of[-.8,.8])fensterT(h+.7,x,.6,.95);});
    // Pechnase: Kragsteine, Gehäuse mit Scharten, Pultdach
    const py=Math.max(6.9,h-.35);for(const x of[-1.05,0,1.05]){kasten('putz',x-.17,py-.3,ZV-.05,x+.17,py,ZV+.78,mal(QU,.9));kasten('putz',x-.17,py-.62,ZV-.05,x+.17,py-.3,ZV+.45,mal(QU,.85),'o');kasten('putz',x-.17,py-.9,ZV-.05,x+.17,py-.62,ZV+.2,mal(QU,.8),'o');}
    kasten('stein',-1.3,py,ZV+.5,1.3,py+2.0,ZV+.82,mal(col,1.05),'u');for(const e of[-1,1])kasten('stein',e<0?-1.3:1.02,py,ZV-.05,e<0?-1.02:1.3,py+2.0,ZV+.5,col,'u');for(const x of[-.65,0,.65])kasten('stein',x-.035,py+.55,ZV+.815,x+.035,py+1.45,ZV+.835,DU,'hlrou');kasten('putz',-1.38,py+.12,ZV+.5,1.38,py+.3,ZV+.9,QU);
    dachfl([-1.55,py+1.92,ZV+1.1],[1.55,py+1.92,ZV+1.1],[1.55,py+2.65,ZV-.05],[-1.55,py+2.65,ZV-.05],wahl(DACH));for(const e of[-1.3,1.3])q4('stein',[e,py+2,ZV-.05],[e,py+2,ZV+.82],[e,py+2.14,ZV+.82],[e,py+2.6,ZV-.05],[[0,0],[.4,0],[.4,.1],[0,.3]],col);
    // Wappenstein über dem Bogen
    {const y=(KY+RB+.68+py-.9)/2,hh=Math.min(.62,(py-.92-KY-RB-.62)/2),b=.55;if(hh>.2){const Z=ZV+.02;kasten('putz',-b-.16,y-hh-.14,ZV-.05,b+.16,y+hh+.14,ZV+.07,mal(QU,.92));kasten('putz',-b-.26,y+hh+.14,ZV-.05,b+.26,y+hh+.27,ZV+.16,QU);
        const sch=[[-b,y+hh],[-b,y],[-b*.72,y-hh*.55],[0,y-hh],[b*.72,y-hh*.55],[b,y],[b,y+hh]];for(let i=0;i<sch.length;i++){const p=sch[i],q=sch[(i+1)%sch.length];q4('putz',[0,y,Z+.12],[p[0],p[1],Z+.085],[q[0],q[1],Z+.085],[0,y,Z+.12],[[0,0],[.3,0],[.3,.3],[0,0]],mal(o.farbe,1.5));}
        const go=[.85,.62,.24];kasten('putz',-.075,y-hh*.7,Z+.1,.075,y+hh*.75,Z+.15,go);kasten('putz',-b*.7,y+hh*.12,Z+.1,b*.7,y+hh*.36,Z+.155,go);}}
    // Dach der Torstube
    const tc=wahl(DACH);if(haupt){const e=.5,y=th+.18,HS=2.8,A=[-X-e,y,ZV+e],B=[X+e,y,ZV+e],Cc=[X+e,y,ZH-e],D=[-X-e,y,ZH-e],F1=[-1.5,y+HS,0],F2=[1.5,y+HS,0];dachfl(A,B,F2,F1,tc);dachfl(Cc,D,F1,F2,mal(tc,.92));dachfl(B,Cc,F2,F2,tc);dachfl(D,A,F1,F1,tc);q4('holz',D,Cc,B,A,[[0,0],[3,0],[3,2],[0,2]],mal(HZD,.8));kasten('ziegel',-1.55,y+HS-.08,-.13,1.55,y+HS+.14,.13,mal(tc,.7),'u');spitze(-1.5,y+HS,0,true);spitze(1.5,y+HS,0,false);}
    else{const st=.95,y=th+.18,w=ZV-ZH,o2={dach:tc,holz:HZD,putz:[.72,.66,.52],muster:1};wo(-X-.05,y,ZH,Math.PI/2,()=>K.dach(w,2*X+.1,0,st,o2,.4));for(const[x,zz,ry]of[[X+.02,ZV,Math.PI/2],[-X-.02,ZH,-Math.PI/2]])wo(x,y,zz,ry,()=>K.giebel(w,w/2*st,o2,0));}
    // Fallgatter, hochgezogen: nur der untere Teil mit den Spitzen ragt in den Bogen
    for(let x=-2.25;x<=2.3;x+=.56){const top=bogen(x);kasten('holz',x-.065,3.75,ZV-.62,x+.065,top+.05,ZV-.5,mal(HZD,.7),'ou');kasten('holz',x-.035,3.55,ZV-.6,x+.035,3.75,ZV-.53,EI);}
    for(const y of[3.95,4.55]){const x=Math.sqrt(Math.max(0,RB*RB-Math.max(0,y+.1-KY)**2));kasten('holz',-x,y,ZV-.6,x,y+.11,ZV-.49,mal(HZD,.8));}
    // Banner auf den Flanken
    };
  /* Torflügel: Bohlen, Eisenbänder, Nägel. s = Seite, Drehpunkt an der Laibung */
  const fluegel=(s)=>{const nb=6,b=RB/nb;for(let i=0;i<nb;i++){const a=i*b,x0=s<0?a:-a-b,x1=x0+b-.012,xm=(a+b/2),t=bogen(RB-xm)-.04;kasten('holz',x0,.06,-.07,x1,t,.07,mal(HZ,zw(.62,.95)));}
    for(const y of[.45,1.6,2.75,3.8]){const e=y<3?RB:RB*(y>3.5?.7:.95),x0=s<0?.04:-e,x1=s<0?e:-.04;if(y>3.5){kasten('holz',s<0?.9:-RB+.08,y,.07,s<0?RB-.08:-.9,y+.13,.10,[.10,.095,.09]);continue;}kasten('holz',x0,y,.07,x1,y+.15,.10,[.10,.095,.09]);kasten('holz',x0,y,-.10,x1,y+.15,-.07,[.08,.075,.07]);for(let x=Math.min(x0,x1)+.12;x<Math.max(x0,x1);x+=.34)kasten('holz',x-.03,y+.045,.10,x+.03,y+.105,.135,[.24,.22,.2],'h');}
    const rx=s<0?RB-.28:-RB+.28;kasten('holz',rx-.11,1.95,.11,rx+.11,2.0,.15,[.24,.22,.2]);kasten('holz',rx-.11,2.2,.11,rx+.11,2.25,.15,[.24,.22,.2]);for(const e of[-.11,.08])kasten('holz',rx+e,1.95,.11,rx+e+.03,2.25,.15,[.24,.22,.2]);};
  const torZu=()=>{for(const s of[-1,1])wo(s*(RB-.01),0,.75,0,()=>fluegel(s));};
  const torAuf=()=>{wo(-RB+.08,0,.75,1.62,()=>fluegel(-1));rein(new THREE.Matrix4().makeRotationY(-1.3).setPosition(RB-.1,0,.75),()=>rein(new THREE.Matrix4().makeRotationZ(.05),()=>fluegel(1)));
    for(let i=0;i<22;i++)rein(new THREE.Matrix4().makeRotationY(z()*6).setPosition(zw(-2.2,2.2),.07+zw(0,.1),zw(-3.2,.9)),()=>kasten('holz',-zw(.15,.8),0,-.08,zw(.15,.6),.07,.08,mal(HZ,zw(.6,1.2))));};
  /* ---------- Zusammenbau in wenige Netze ---------- */
  let tn=0;
  const NC=Math.min(5,Math.max(1,Math.round(n/5))),BL=[...Array(NC)].map(()=>[]),TEILE={},meshes=[],mat=K.mat(o.Z),
    dirty=new Set(),CH=[];
  SK.forEach((q,i)=>{const c=Math.min(NC-1,i*NC/n|0);BL[c].push([q,i]);});
  const TY=['rund','walm','schale','okt','sattel','holz','rund2','eck','okt2','walm'];
  const turm=q=>{const c=C(q,0),a=Math.atan2(c[2],c[3]),ty=TY[tn%TY.length],k=++tn,v=(k*.618)%1,tint=.84+.30*((k*.377)%1),warm=.95+.11*((k*.73)%1),r=2.6+1.25*v,th=h+2.1+3.6*((k*.445)%1),fahne=k%3===0,schiefer=DACH[4];
    wo(c[0],q.y,c[1],a,()=>{if(ty==='rund')rund(.9,r,th,{kragen:k%2,steil:1.15+.35*v},true,tint,fahne,warm);else if(ty==='rund2')rund(.9,r+.2,th-1.2,{kragen:true,steil:0},false,tint,false,warm);
      else if(ty==='okt'||ty==='okt2')rund(.9,r+.25,th-(ty==='okt'?0:.8),{n:8,kragen:ty==='okt2',steil:ty==='okt'?1.45:.85,tc:ty==='okt'?schiefer:null},true,tint,fahne,warm);
      else if(ty==='schale')schale(.9,r+.2,th-.8,tint);else if(ty==='walm')eckig(.9,5.2+1.6*v,5.2+1.2*((k*.29)%1),th,'walm',tint,fahne,warm);else if(ty==='sattel')eckig(.9,5.0+1.1*v,5.4+1.4*((k*.71)%1),th-.6,'sattel',tint,fahne,warm);
      else if(ty==='holz')eckig(.9,5.0+.8*v,5.0+.6*v,th-1.8,'walm',tint,false,warm,1);else eckig(.9,5.8+v,5.6,th-.4,'zinnen',tint,false,warm);});};
  let tore=0;
  BL.forEach((L,ci)=>{K.beginn();const R={},marke=(key,name,fn)=>{const a=K.zahl();fn();const b=K.zahl();if(b>a)((R[key]||(R[key]={}))[name]||(R[key][name]=[])).push([a,b]);};
    for(const[q,i]of L){K.saat((o.saat%9973)*13+i*977+5);sd=((o.saat|0)*31+i*7919)%2147483646+1;
      if(q.tor!=null){const c=C(q,q.L/2),a=Math.atan2(c[2],c[3]),haupt=q.tor===0,key=q.schluessel;const m=q.L/2;
        marke('fest','a',()=>{for(const[a0,b0]of[[0,m-3.4],[m+3.4,q.L]]){mauer(q,a0,b0);zinnen(q,a0,b0);}
          wo(c[0],q.y,c[1],a,()=>{torbau(haupt,tore);
            const e=tore%2?-1:1;
            for(const s of[-1,1]){wo(s*6.6,0,0,0,()=>{if(haupt)rund(.95,s*e>0?3.5:3.25,h+(s*e>0?5.0:4.0),{kragen:s*e>0,steil:s*e>0?1.2:1.55,n:s*e>0?20:8},true,s>0?.98:1.05,s*e>0);else eckig(.8,5.6,5.6+(s>0?.6:0),h+(s>0?3.6:2.7),s*e>0?'walm':'sattel',s>0?.95:1.06,false);});
              const bz=haupt?(s*e>0?.95+3.5:.95+3.25)+.02:.8+(5.6+(s>0?.6:0))/2+.19;banner(s*6.6,h+.4,bz,1.5,3.2);}});tore++;});
        marke(key,'zu',()=>wo(c[0],q.y,c[1],a,torZu));marke(key,'auf',()=>wo(c[0],q.y,c[1],a,torAuf));
        continue;}
      const Lq=q.L,br=q.key!=null,ziel=br?q.key:'fest',hurdeHier=o.gang?i%2===0:i%4===1,gangHier=o.gang?i%2===1:i%5===3;
      marke(ziel,br?'heil':'a',()=>{mauer(q,0,Lq);zinnen(q,0,Lq);
        if(i%3===0)pfeiler(q,zw(1.5,2.2)+(i%2?0:.2));if(i%4===2)pfeiler(q,Lq-zw(1.6,2.4));if(i%5===0){pfeiler(q,Lq*.33);pfeiler(q,Lq*.68);}
        for(let u=2.6+zw(0,1.5);u<Lq-2;u+=zw(3.6,5.6))if(z()<.75&&!(i%5===0&&(Math.abs(u-Lq*.33)<1.2||Math.abs(u-Lq*.68)<1.2)))schartenWand(q,u,h*.5+(i%2)*.4);
        for(let k=0,m=z()<.45?1:z()<.3?2:0;k<m;k++)flicken(q);
        for(let u=zw(1.5,3);u<Lq-1;u+=zw(4.2,6))innenPfeiler(q,u);});
      // Holzaufbauten eigens: sie verschwinden mit dem ersten Schaden und wo Leitern anliegen
      if(hurdeHier||gangHier)marke(ziel,br?'holz':'a',()=>{if(hurdeHier){const l=zw(6,9.5),a0=zw(3.6,Lq-3.6-l);hurde(q,a0,a0+l);}else gang(q,zw(2.5,4),Lq-zw(2.5,4));});
      if(br){marke(ziel,'s1',()=>{angeschlagen(q,1,0,Lq);});marke(ziel,'s2',()=>{angeschlagen(q,2,0,Lq);});marke(ziel,'schutt',()=>bresche(q,0,Lq));}}
    for(const[q,i]of L)if(q.turm){K.saat((o.saat%9973)*7+i*613+11);sd=((o.saat|0)*17+i*3571)%2147483646+1;tn=((o.saat>>>0)%TY.length)+q.turmNr;marke('fest','a',()=>turm(q));}
    const m=K.netz();m.material=mat;m.receiveShadow=m.castShadow=true;CH[ci]={m,R,an:{}};meshes.push(m);});
  /* sichtbare Teile als Index: Verstecktes kostet nichts */
  const index=c=>{const V=[];let s=0;for(const k in c.R)for(const nm in c.R[k])if(c.an[k+'|'+nm]!==false){for(const r of c.R[k][nm]){V.push(r);s+=r[1]-r[0];}}const I=new Uint32Array(s);let j=0;for(const[a,b]of V)for(let i=a;i<b;i++)I[j++]=i;c.m.geometry.setIndex(new THREE.BufferAttribute(I,1));};
  for(const c of CH){for(const k in c.R){for(const nm of['s1','s2','schutt','auf'])if(c.R[k][nm])c.an[k+'|'+nm]=false;}c.m.geometry.computeBoundingSphere();index(c);}
  const teil=(key,nm)=>{const L=CH.filter(c=>c.R[key]&&c.R[key][nm]);return L.length?{zeig(v){for(const c of L){if((c.an[key+'|'+nm]!==false)===v)continue;c.an[key+'|'+nm]=v;index(c);}}}:{zeig(){}};};
  for(const q of SK){if(q.tor!=null){const zu=teil(q.schluessel,'zu'),auf=teil(q.schluessel,'auf');TEILE[q.schluessel]={zeig(v){zu.zeig(v);auf.zeig(!v);}};}else if(q.key!=null){const k=q.key;TEILE[k]={heil:teil(k,'heil'),s1:teil(k,'s1'),s2:teil(k,'s2'),schutt:teil(k,'schutt'),holz:teil(k,'holz')};}}
  return{meshes,mat,TEILE};}
return{bauen};})();
if(typeof module!=='undefined')module.exports=WEHR;
