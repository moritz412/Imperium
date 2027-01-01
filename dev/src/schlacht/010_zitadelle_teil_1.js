/* ====================================================================================================
   Zitadelle, Teil 1 (28.12.2026): Grundriss und eigener Mauerring. Regeln: dev/docs/regeln_belagerung.md D. Teil 2 (Ablauf) ist der Block „const ZIT“.
   Neuzeit: Kurtinen mit vier Eckbastionen; sonst Burg mit Ecktürmen und Torbau. Maße in Metern, Lage in eigenen Achsen (u quer, v zum Markt).
   ==================================================================================================== */
const ZIT_AN=!BU&&!!WA&&!!GEL.mauer.ring&&WA.fest.innen==='zitadelle';
function zitForm(X,Z,fx,fz,bast,k){   // Eckpunkte und Mauerstücke; art: 'tor' | 'wand' | 'flanke'
  const rx=-fz,rz=fx,W=(u,v)=>[X+(rx*u+fx*v)*k,Z+(rz*u+fz*v)*k],P=[],A=[],T=[];
  const zu=(u,v,art,turm)=>{P.push(W(u,v));A.push(art||'wand');T.push(!!turm);};
  if(bast){const c=15,g=8,f=4,sp=6;   // Kurtine 30 m, Kehle 7, Flanke 4, Spitze 8,5 m vor der Ecke
    zu(-g,c,'tor');zu(g,c,'flanke');zu(g,c+f);zu(c+sp,c+sp);zu(c+f,g,'flanke');zu(c,g);zu(c,-g,'flanke');zu(c+f,-g);zu(c+sp,-c-sp);zu(g,-c-f,'flanke');zu(g,-c);zu(-g,-c,'flanke');zu(-g,-c-f);zu(-c-sp,-c-sp);zu(-c-f,-g,'flanke');zu(-c,-g);zu(-c,g,'flanke');zu(-c-f,g);zu(-c-sp,c+sp);zu(-g,c+f,'flanke');zu(-g,c);}
  else{const c=15;zu(-c,c,'wand',1);zu(-8,c,'tor');zu(8,c);zu(c,c,'wand',1);zu(c,0);zu(c,-c,'wand',1);zu(0,-c);zu(-c,-c,'wand',1);zu(-c,0);}
  return{X,Z,fx,fz,rx,rz,k,bast,P,A,T,W,E:(bast?21:17)*k,lok:(x,z)=>[((x-X)*rx+(z-Z)*rz)/k,((x-X)*fx+(z-Z)*fz)/k]};}
/* Abstand zum Mauerzug (> 0 innen), dazu die nächste Kante: _zk Nummer, _zt Stelle auf der Kante */
let _zk=0,_zt=0;
function zitD(F,x,z){const P=F.P,n=P.length;let b=1e18,drin=false;for(let i=0,j=n-1;i<n;j=i++){const a=P[j],c=P[i];if((c[1]>z)!==(a[1]>z)&&x<(a[0]-c[0])*(z-c[1])/(a[1]-c[1])+c[0])drin=!drin;}
  for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],l2=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=t<0?0:t>1?1:t;const u=x-a[0]-dx*t,v=z-a[1]-dz*t,d=u*u+v*v;if(d<b){b=d;_zk=i;_zt=t;}}
  return drin?Math.sqrt(b):-Math.sqrt(b);}
/* Ringobjekt wie RI: die Sturmregeln (Tor, Bresche, Leitern, Wege, Wehrgang) laufen damit unverändert an der Zitadelle. stadt = Ring der Stadt (Häuser und Straßen draußen) */
function zitRing(F,stadt){
  const n=F.P.length,E=[];let s=0;for(let i=0;i<n;i++){const a=F.P[i],c=F.P[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;let nx=-tz,nz=tx;if(zitD(F,a[0]+dx/2+nx,a[1]+dz/2+nz)<0){nx=-nx;nz=-nz;}E.push({a,l,tx,tz,nx,nz,s0:s,art:F.A[i]});s+=l;}
  const L=s,tor=E.find(e=>e.art==='tor'),s0=tor.s0+tor.l/2,wrapS=q=>{while(q>L/2)q-=L;while(q<=-L/2)q+=L;return q;};
  for(const e of E)e.s=wrapS(e.s0+e.l/2-s0);
  const at=(x,z)=>{_wgd=zitD(F,x,z);const e=E[_zk];_wgs=wrapS(e.s0+_zt*e.l-s0);_wgt=Math.atan2(x-F.X,z-F.Z);_wgr=Math.hypot(x-F.X,z-F.Z);};
  const pos=(q,d)=>{let v=((q+s0)%L+L)%L,i=0;while(i<n-1&&E[i+1].s0<=v)i++;const e=E[i],t=v-e.s0;_wgx=e.a[0]+e.tx*t+e.nx*d;_wgz=e.a[1]+e.tz*t+e.nz*d;return[_wgx,_wgz];};
  /* Turmbau (Arsenal, Kaserne oder Palas) an der Rückseite des Hofs: Kasten in eigenen Achsen */
  const haus=(x,z,pad)=>{const q=F.lok(x,z),u=(8.5*F.k+pad-Math.abs(q[0])*F.k),v=(3.5*F.k+pad-Math.abs(q[1]+9)*F.k);return u>0&&v>0?Math.min(u,v):0;};
  const raus=(x,z,pad)=>{if(haus(x,z,pad)<=0)return false;const q=F.lok(x,z),p=pad/F.k;let u=q[0],v=q[1];const du=8.5+p-Math.abs(u),dv=3.5+p-Math.abs(v+9);if(du<dv)u=(u<0?-1:1)*(8.5+p+.05);else v=-9+(v<-9?-1:1)*(3.5+p+.05);const w=F.W(u,v);_hx=w[0];_hz=w[1];return true;};
  /* Wege: liegt die Mauer zwischen Start und Ziel, außen herum über die Ecken; sonst die Straßen der Stadt */
  const R=F.E+2.5,ECK=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>F.W(a*R/F.k,b*R/F.k));
  const quer=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),m=Math.ceil(l/1.5);for(let k=1;k<m;k++){const q=k/m;if(zitD(F,ax+(bx-ax)*q,az+(bz-az)*q)>-2.4)return true;}return false;};
  const um=(sx,sz,tx,tz)=>{if(quer(sx,sz,tx,tz)){let b=null,bd=1e9;for(const p of ECK){const a=Math.hypot(p[0]-sx,p[1]-sz);if(a<2||quer(sx,sz,p[0],p[1]))continue;const d=a+Math.hypot(tx-p[0],tz-p[1])+(quer(p[0],p[1],tx,tz)?40:0);if(d<bd){bd=d;b=p;}}
        if(b){if(stadt.gasse(sx,sz,b[0],b[1]))return true;_fx=b[0];_fz=b[1];return true;}}
    return stadt.gasse(sx,sz,tx,tz);};
  const gasse=(sx,sz,tx,tz)=>{const a=F.lok(sx,sz),b=F.lok(tx,tz);if((a[1]<-6)===(b[1]<-6)&&!(a[1]<-6&&(a[0]<0)!==(b[0]<0)))return false;const e=(a[0]+b[0]<0?-1:1)*11,p=F.W(e,a[1]<-6?-6:-11);if(Math.hypot(p[0]-sx,p[1]-sz)<2.5)return false;_fx=p[0];_fz=p[1];return true;};
  return{zit:F,stadt,E,cx:F.X,cz:F.Z,G:stadt.G,PR:9,L,n,seg:16,tor:new Set([0]),stra:[],bast:[],rmax:F.E+4,wrapS,at,pos,haus,raus,um,gasse,torN:()=>_wgs,damm:()=>true,keil:()=>0,inBast:()=>false,sVon:()=>0,turmAn:()=>false,
    abschnitte(holz,max,mt){return E.map((e,i)=>{const T=e.art==='tor',id=T?0:i+1,flanke=e.art==='flanke',h=flanke?1e9:T?mt:max,x=e.a[0]+e.tx*e.l/2,z=e.a[1]+e.tz*e.l/2;
      return{id,k:id,s:e.s,x,z,nx:e.nx,nz:e.nz,tx:e.tx,tz:e.tz,f:Math.atan2(-e.nx,-e.nz),len:e.l,max:h,hp:h,offen:false,leiter:false,stein:0,bas:flanke,a:e.a,b:[e.a[0]+e.tx*e.l,e.a[1]+e.tz*e.l],eck:F.T[i]};});}};}
let RI=BU?(WA.L=BU.L,WA.TU=[],WA.BA=[],WA.BT=[],BU.L.forEach(q=>{const m=BU.n===1?150:q.ring?50:80;q.max=q.hp=m;}),{bu:1,cx:BU.toW(-22,0)[0],cz:BU.toW(-22,0)[1],G:1,PR:9,L:1e6,n:0,seg:17,tor:new Set([0]),stra:[],bast:[],wrapS:q=>q,torN:()=>99,damm:()=>true,at:(x,z)=>{_wgd=BU.d(x,z);_wgs=x;},pos:(q,d)=>{const g=BU.L[0];_wgx=g.x+g.nx*d;_wgz=g.z+g.nz*d;return[_wgx,_wgz];},gasse:()=>false,um:()=>false,haus:()=>0,raus:()=>false,inBast:()=>false,sVon:()=>0,turmAn:()=>false}):WA&&GEL.mauer.ring?(function(){const G=GROSSE?GROSSE+2:Math.max(1,Math.min(4,GEL.mauer.grad||WA_GRAD())),s0=WA.s,TAU2=Math.PI*2,N=1440,FS=GEL.mauer.form==null?GSAAT:GEL.mauer.form|0,rz=k=>{const v=Math.sin(FS*12.9898+k*78.233+3.7)*43758.5453;return v-Math.floor(v);},
    plan=GEL.mauer.plan!=null?!!GEL.mauer.plan:GEL.mauer.stil==='ostasien_cn'||GEL.mauer.ep===0&&!WA.holz&&!GEL.mauer.stil&&FS%3!==1,   // geplante Stadt (Rom, China): eckig, gerade Hauptstraßen; sonst gewachsen
    ax=GROSSE?[108,150][GROSSE-1]*(.95+.10*rz(1)):[54,66,77,82][G-1]*(.88+.24*rz(1))*(ZIT_AN?1.05:1),az=GROSSE?[80,107][GROSSE-1]*(.96+.07*rz(2)):[43,52,58,59][G-1]*(.92+.13*rz(2))*(ZIT_AN?1.16:1),cx=0,cz=s0*(8+az-GRV),R=new Float32Array(N+1),S=new Float32Array(N+1),C=new Float32Array(N+1),dreh=(rz(3)-.5)*(plan?.34:.9)*(GROSSE?.45:1),nn=plan?5.5:2.1+rz(4)*.9;
  // Umriss (27.12.): keine Kreise. Gewachsen: ungleiche Wellen, eine abgeflachte Seite (Fluss, Hang), Ausbuchtung einer Vorstadt. Geplant: Rechteck mit gerundeten, leicht verzogenen Ecken.
  const H4=[1,2,3,4,5].map(k=>[(plan?[.03,.02,.03,.03,.01]:[.10,.075,.07,.05,.04])[k-1]*(.55+.9*rz(10+k))*(GROSSE?.5:1),rz(20+k)*TAU2]),fl=1.3+rz(6)*3.6,ft=plan?9:(GROSSE?.86:.74)+.12*rz(7),vb=fl+1.6+rz(8)*1.4,
    roh=a=>{const b=a-dreh;let q=Math.pow(Math.pow(Math.abs(Math.sin(b))/ax,nn)+Math.pow(Math.abs(Math.cos(b))/az,nn),-1/nn),k=1;H4.forEach(([m,p],i)=>k+=m*Math.sin((i+1)*a+p));q*=k;if(!plan){const w=Math.atan2(Math.sin(a-vb),Math.cos(a-vb));q*=1+.13*Math.exp(-w*w/.10);const c=Math.cos(a-fl);if(c>.2)q=Math.min(q,(ax*.5+az*.5)*ft/c);}return Math.max(az*.66,q);},
    gl=a=>{let q=0;for(let k=-3;k<=3;k++)q+=roh(a+k*(plan?.035:.08))*(4-Math.abs(k));return q/16;},vorn=az/gl(0),rad=a=>{const w=Math.atan2(Math.sin(a),Math.cos(a)),q=gl(a)*(1+(vorn-1)*Math.exp(-w*w/.5)),z=Math.cos(a);return Math.min(q,ax*(GROSSE?1.12:1.28),z<-.05?(az+(plan?10:14))/-z*1.02+2:1e9);};
  // glatte Vorlage in gleich lange Stücke teilen; die Mauer selbst ist der Kantenzug durch diese Ecken
  const T0=new Float32Array(N+1);let L=0;for(let i=1;i<=N;i++){const a0=-PI+(i-1)/N*TAU2,a1=-PI+i/N*TAU2,r0=rad(a0),r1=rad(a1);L+=Math.hypot(r1*Math.sin(a1)-r0*Math.sin(a0),r1*Math.cos(a1)-r0*Math.cos(a0));T0[i]=L;}
  const n=Math.round(L/17),EW=[];{const m=T0[N/2];let i=0;for(let k=0;k<n;k++){const z=((m+(k+.5)*L/n)%L+L)%L;let lo=0,hi=N;while(hi-lo>1){const q=(lo+hi)>>1;if(T0[q]<=z)lo=q;else hi=q;}EW.push(-PI+(lo+(z-T0[lo])/(T0[lo+1]-T0[lo]||1))/N*TAU2);}}   // Ecke k liegt zwischen Abschnitt k und k+1
  const seg=17;L=n*seg;const EP=EW.map(a=>{const q=rad(a);return[q*Math.sin(a),q*Math.cos(a),a];});
  for(let i=0;i<=N;i++){const a=-PI+i/N*TAU2,sx=Math.sin(a),cz_=Math.cos(a);let k=0,best=0;for(k=0;k<n;k++){const A=EP[(k+n-1)%n],B=EP[k],u=Math.atan2(Math.sin(a-A[2]),Math.cos(a-A[2])),v=Math.atan2(Math.sin(B[2]-A[2]),Math.cos(B[2]-A[2]));if(u>=-1e-6&&u<=v+1e-6){best=k;break;}}
    const A=EP[(best+n-1)%n],B=EP[best],dx=B[0]-A[0],dy=B[1]-A[1],nl=Math.hypot(dx,dy),D=Math.abs(A[0]*dy-A[1]*dx)/nl,den=Math.abs(sx*dy-cz_*dx)/nl;R[i]=D/den;C[i]=den;const px=R[i]*sx-A[0],py=R[i]*cz_-A[1];let s=(best+(px*dx+py*dy)/(nl*nl)-.5)*seg;while(s>L/2)s-=L;while(s<=-L/2)s+=L;S[i]=s;}
  for(let i=N/2+1;i<=N;i++)while(S[i]<S[i-1]-seg)S[i]+=L;for(let i=N/2-1;i>=0;i--)while(S[i]>S[i+1]+seg)S[i]-=L;
  const wrapS=s=>{while(s>L/2)s-=L;while(s<=-L/2)s+=L;return s;},PR=GROSSE?[18,21][GROSSE-1]:[11,13,15,16][G-1];
  const at=(x,z)=>{const dx=x-cx,dz=-s0*(z-cz),a=Math.atan2(dx,dz),f=(a+PI)/TAU2*N,i=Math.min(N-1,f|0),k=f-i;_wgt=a;_wgr=Math.sqrt(dx*dx+dz*dz);_wgs=S[i]+(S[i+1]-S[i])*k;_wgd=(R[i]+(R[i+1]-R[i])*k-_wgr)*(k<.5?C[i]:C[i+1]);};
  const win=s=>{s=wrapS(s);if(s<S[0])s+=L;else if(s>S[N])s-=L;let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}return lo+(s-S[lo])/(S[lo+1]-S[lo]||1);};
  const pos=(s,d)=>{const f=win(s),i=Math.min(N-1,f|0),k=f-i,a=-PI+f/N*TAU2,q=R[i]+(R[i+1]-R[i])*k-d/(k<.5?C[i]:C[i+1]);_wgx=cx+Math.sin(a)*q;_wgz=cz-s0*Math.cos(a)*q;return[_wgx,_wgz];};
  const beiW=a=>{let b=0,bd=9;for(let k=0;k<n;k++){const z=win(k*seg>L/2?k*seg-L:k*seg),w=-PI+z/N*TAU2,d=Math.abs(Math.atan2(Math.sin(w-a),Math.cos(w-a)));if(d<bd){bd=d;b=k;}}return b;},j=()=>0,tor=new Set(G<2?[0]:G<3?[0,plan?beiW(PI+dreh*.6):beiW(PI*(.72+.56*rz(9)))]:plan?[0,beiW(PI/2+dreh),beiW(-PI/2+dreh)]:[0,beiW(1.45+rz(9)*(GROSSE?.35:.9)),beiW(-1.45-rz(11)*(GROSSE?.35:.9))]),stra=[];if(GROSSE>1)tor.add(beiW(PI+(plan?dreh:(rz(16)-.5)*.5)));
  const o={G,cx,cz,L,n,seg,PR,at,pos,wrapS,tor,R:null,win:s=>-PI+win(s)/N*TAU2,stra};
  for(const i of tor)stra.push(o.win(i*seg));{const T=[...stra].sort((a,b)=>a-b);if(plan){for(const w of[0,PI/2,PI,-PI/2]){const z=w?w+dreh:0;if(!stra.some(q=>Math.abs(Math.atan2(Math.sin(q-z),Math.cos(q-z)))<.6))stra.push(Math.atan2(Math.sin(z),Math.cos(z)));}}else if(G>1)for(let k=0;k<T.length;k++){const a=T[k],b=k+1<T.length?T[k+1]:T[0]+TAU2,m=(b-a)/(b-a>2.9?3:b-a>1.75?2:1);for(let q=a+m;q<b-.3;q+=m){const w=q+(plan?0:(rz(40+stra.length)-.5)*.42);stra.push(Math.atan2(Math.sin(w),Math.cos(w)));}}else for(const q of[1.75+(rz(12)-.5)*.6,-1.75+(rz(13)-.5)*.6])stra.push(q);}
  // Straßen krümmen sich zum Markt hin (gewachsene Stadt); sa = Winkel der Straße im Abstand q von der Mitte
  const KB=new Map(stra.map((a,i)=>[a,plan?0:(rz(60+i)<.5?-1:1)*(.004+.0075*rz(70+i))*(GROSSE?.42:1)])),Rw=a=>{const f=(a+PI)/TAU2*N,i=Math.min(N-1,Math.max(0,f|0));return R[i];},SR=new Map(stra.map(a=>[a,Rw(a)])),sa=(a,q)=>a-KB.get(a)*(SR.get(a)-Math.min(q,SR.get(a)))*(1+0*q);o.sa=sa;o.plan=plan;o.dreh=dreh;
  o.st=(a,q)=>{const P=z=>{const w=sa(a,z);return[cx+Math.sin(w)*z,cz-s0*Math.cos(w)*z];},A=P(q-1),B=P(q+1),l=Math.hypot(B[0]-A[0],B[1]-A[1]),M=P(q);return[M[0],M[1],(B[0]-A[0])/l,(B[1]-A[1])/l];};   // Punkt und Richtung nach außen
  const mr=o.mr=a=>{if(plan){const b=a-dreh;return(PR+2.6)*Math.pow(Math.pow(Math.abs(Math.sin(b)),7)+Math.pow(Math.abs(Math.cos(b)),7),-1/7);}return PR+4+2.4*Math.sin(2*a+rz(14)*6)+1.5*Math.sin(3*a+rz(15)*6);};
  o.SB=[3.3,3.6,3.9,4][G-1]+(GROSSE?.4:0);o.GA=[7.6,8,8.4,8.8][G-1];   // halbe Straßenbreite, Tiefe der Mauergasse
  if(ZIT_AN){   // Platz der Zitadelle: hinter dem Markt an der Stadtmauer, abseits der Tore; wird die Stadt dort zu eng, etwas kleiner
    const bast=WA.nz,E0=bast?21:17,rw=a=>{const f=(Math.atan2(Math.sin(a),Math.cos(a))+PI)/TAU2*N;return R[Math.min(N-1,Math.max(0,f|0))];},tw=[...tor].map(i=>o.win(i*seg));let best=null,bw=-1e9;
    for(const a of[PI,PI-.45,PI+.45,PI-.9,PI+.9,PI*.5,-PI*.5]){const frei=Math.min(...tw.map(w=>Math.abs(Math.atan2(Math.sin(a-w),Math.cos(a-w)))));let r=1e9;for(let q=-.4;q<=.41;q+=.1)r=Math.min(r,rw(a+q)/Math.cos(q*.6));
      const platz=r-mr(a)-3,w=Math.min(platz,2*E0)+Math.min(frei,.9)*16-Math.abs(Math.atan2(Math.sin(a-PI),Math.cos(a-PI)))*2;if(w>bw){bw=w;best={a,r,platz};}}
    const k=Math.max(.74,Math.min(1,best.platz/(2*E0))),E=E0*k,q=Math.max(mr(best.a)+E*.8,best.r-E-2.6),X=cx+Math.sin(best.a)*q,Z=cz-s0*Math.cos(best.a)*q,fx=(cx-X)/q,fz=(cz-Z)/q;
    o.zp=zitForm(X,Z,fx,fz,bast,k);o.zp.block=(x,z,pad)=>Math.hypot(x-X,z-Z)<E+pad+2&&zitD(o.zp,x,z)>-pad;}
  // Abstand (>0) in ein Haus hinein; 0 = Straße, Gasse oder Markt. _hx/_hz-Verschiebung über o.raus
  o.haus=(x,z,pad)=>{at(x,z);const M=mr(_wgt);if(_wgd<o.GA-pad||_wgr<M-pad)return 0;let m=Math.min(_wgd-o.GA+pad,_wgr-M+pad);const a=_wgt,q=_wgr;for(const b of stra){const w=a-sa(b,q),c=Math.cos(w);if(c<=0)continue;m=Math.min(m,Math.abs(q*Math.sin(w))-o.SB+pad);if(m<=0)return 0;}return m;};
  o.raus=(x,z,pad)=>{const m=o.haus(x,z,pad);if(m<=0)return false;const a=_wgt,q=_wgr,s=_wgs,d=_wgd,M=mr(a);let bm=d-o.GA+pad,bx,bz;pos(s,o.GA-pad-.02);bx=_wgx;bz=_wgz;
    if(q-M+pad<bm){bm=q-M+pad;const k=(M-pad-.02)/q;bx=cx+(x-cx)*k;bz=cz+(z-cz)*k;}
    for(const b0 of stra){const b=sa(b0,q),c=Math.cos(a-b);if(c<=0)continue;const e=q*Math.sin(a-b),w=Math.abs(e)-o.SB+pad;if(w<bm){bm=w;const f=(e>0?1:-1)*(o.SB-pad-.02),l=q*c;bx=cx+Math.sin(b)*l+Math.cos(b)*f;bz=cz-s0*(Math.cos(b)*l-Math.sin(b)*f);}}
    _hx=bx;_hz=bz;return true;};
  if(GROSSE)stadtNetz(o,{N,R,C,rz,plan,dreh,s0,GR:GROSSE});
  const nah=(a,q)=>{let b=0,bd=9;stra.forEach((g,i)=>{const w=a-(q==null?g:sa(g,q)),d=Math.abs(Math.atan2(Math.sin(w),Math.cos(w)));if(d<bd){bd=d;b=i;}});return b;},pol=(a,q)=>{_fx=cx+Math.sin(a)*q;_fz=cz-s0*Math.cos(a)*q;return true;};
  const reg=()=>_wgr<mr(_wgt)?0:_wgd<o.GA?1:2;
  /* Weg durch die Stadt: Zwischenziel auf Mauergasse, Straße oder Markt -> _fx,_fz; false = geradeaus */
  /* Wege in der Stadt (27.12.): Raster aus freien Feldern (Straße, Gasse, Markt), je Ziel einmal ein Kostenfeld, danach nur noch Nachsehen. Ersetzt die Regeln „Straße, dann Gasse“,
     die sich bei krummen Straßen im Kreis drehen konnten. */
  const raster=(F,K,rm,offen,ls)=>{const x0=cx-rm,z0=cz-rm,fb=Math.ceil(rm*2/F),kb=Math.ceil(rm*2/K),fr=new Uint8Array(fb*fb),nr=new Int32Array(kb*kb).fill(-1),X=[],Z=[],W=[],NB=[],FELD=new Map();
    for(let j=0;j<fb;j++)for(let i=0;i<fb;i++){const x=x0+(i+.5)*F,z=z0+(j+.5)*F;if(offen(x,z,0))fr[j*fb+i]=1;}
    const frei=(x,z)=>{const i=(x-x0)/F|0,j=(z-z0)/F|0;return i>=0&&j>=0&&i<fb&&j<fb&&fr[j*fb+i]===1;};
    const sicht=(ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),m=Math.ceil(l/(F*.72));let drin=false;for(let k=0;k<=m;k++){const q=k/(m||1);if(frei(ax+dx*q,az+dz*q))drin=true;else if(drin||q*l>K*1.04)return false;}return true;};
    for(let j=0;j<kb;j++)for(let i=0;i<kb;i++){const x=x0+(i+.5)*K,z=z0+(j+.5)*K;if(offen(x,z,1)){nr[j*kb+i]=X.length;X.push(x);Z.push(z);}}
    const m=X.length;for(let q=0;q<m;q++){const i=(X[q]-x0)/K|0,j=(Z[q]-z0)/K|0,L=[];let eng=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const e=i+a>=0&&i+a<kb&&j+b>=0&&j+b<kb?nr[(j+b)*kb+i+a]:-1;if(e<0){eng++;continue;}if(sicht(X[q],Z[q],X[e],Z[e]))L.push(e,a&&b?7:5);}NB.push(L);W.push(Math.min(4,eng));}
    // nur das größte zusammenhängende Stück zählt (Winkel hinter Häusern führen nirgendwohin)
    {const M=new Int32Array(m).fill(-1);let bk=0,bn=0,k=0;for(let q=0;q<m;q++){if(M[q]>=0)continue;const Q=[q];M[q]=k;for(let h=0;h<Q.length;h++){const L=NB[Q[h]];for(let e=0;e<L.length;e+=2)if(M[L[e]]<0){M[L[e]]=k;Q.push(L[e]);}}if(Q.length>bn){bn=Q.length;bk=k;}k++;}for(let i=0;i<nr.length;i++)if(nr[i]>=0&&M[nr[i]]!==bk)nr[i]=-1;o.weN=[bn,m,k];}
    // jedes Rasterfeld kennt das nächste freie
    const nz_=nr.slice();{let Q=[];for(let k=0;k<kb*kb;k++)if(nr[k]>=0)Q.push(k);while(Q.length){const P=[];for(const k of Q){const i=k%kb,j=k/kb|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=kb||v>=kb||nz_[v*kb+u]>=0)continue;nz_[v*kb+u]=nz_[k];P.push(v*kb+u);}}Q=P;}
      for(let k=0;k<kb*kb;k++){if(nr[k]>=0)continue;const i=k%kb,j=k/kb|0,x=x0+(i+.5)*K,z=z0+(j+.5)*K;let bd=99;if(!frei(x,z)&&!frei(x+.8,z)&&!frei(x-.8,z)&&!frei(x,z+.8)&&!frei(x,z-.8))continue;for(let b=-4;b<5;b++)for(let a=-4;a<5;a++){const u=i+a,v=j+b,d=a*a+b*b;if(d>=bd||u<0||v<0||u>=kb||v>=kb)continue;const q=nr[v*kb+u];if(q>=0&&sicht(x,z,X[q],Z[q])){bd=d;nz_[k]=q;}}}}   // wer in einem Winkel steht, geht zum nächsten Feld, das er sieht
    const zelle=(x,z)=>nz_[Math.max(0,Math.min(kb-1,(z-z0)/K|0))*kb+Math.max(0,Math.min(kb-1,(x-x0)/K|0))];
    const feld=c=>{let f=FELD.get(c);if(f)return f;const D=new Int32Array(m).fill(1e9);f=new Int16Array(m).fill(-1);D[c]=0;const B=[[c]];for(let d=0;d<B.length;d++){const L=B[d];if(!L)continue;for(let q=0;q<L.length;q++){const a=L[q];if(D[a]!==d)continue;const N_=NB[a];for(let k=0;k<N_.length;k+=2){const e=N_[k],w=d+N_[k+1]+W[a];if(w<D[e]){D[e]=w;f[e]=a;(B[w]||(B[w]=[])).push(e);}}}}if(FELD.size>500)FELD.clear();FELD.set(c,f);return f;};
    return(sx,sz,tx,tz)=>{if(!m)return false;const l=Math.hypot(tx-sx,tz-sz);if(gasseKurz&&l>3){const c=zelle(tx,tz),a=zelle(sx,sz),n=a===c?-1:feld(c)[a],e=n>=0&&(Math.hypot(X[a]-sx,Z[a]-sz)<1||Math.hypot(X[n]-sx,Z[n]-sz)<=Math.hypot(X[n]-X[a],Z[n]-Z[a])+.4)?n:a;if(e>=0&&n>=0){_fx=X[e];_fz=Z[e];return true;}}if(l<3||l<ls&&sicht(sx,sz,tx,tz))return false;const c=zelle(tx,tz),f=feld(c);let a=zelle(sx,sz),e=a,z=-1;for(let k=0;k<6;k++){const q=f[e];if(q<0)break;e=q;if(!sicht(sx,sz,X[e],Z[e]))break;z=e;}if(z<0){if(a===c&&Math.hypot(X[a]-sx,Z[a]-sz)<1)return false;z=a;}_fx=X[z];_fz=Z[z];return true;};};
  o.rmax=Math.max(...R)+1;o.gasse=raster(1.25,2.5,Math.max(...R)+3,(x,z,g)=>!(o.zp&&o.zp.block(x,z,g?1.6:.9))&&o.haus(x,z,g?.5:.3)<=0&&_wgd>(g?2.2:1.6),34);
  const sT_=stra.map(a=>{const f=(a+PI)/TAU2*N,i=Math.min(N-1,f|0);return S[i]+(S[i+1]-S[i])*(f-i);});o.sVon=a=>sT_[stra.indexOf(a)];
  /* Weg außen um die Stadt */
  /* Bastion in ihren eigenen Achsen (so, wie sie gebaut ist): _bl nach außen, _be quer; liefert die halbe Breite dort oder 0 */
  let _be=0,_bl=0;const AX=new Map();const bAx=q=>{let A=AX.get(q);if(!A){const s=q.s-seg/2,P=pos(s,0).slice(),E=pos(s,-20).slice(),l=Math.hypot(E[0]-P[0],E[1]-P[1]);A=[P[0],P[1],(E[0]-P[0])/l,(E[1]-P[1])/l];AX.set(q,A);}return A;};
  o.inBast=(x,z,pad)=>{for(const A of o.albP||o.barbP||[]){const dx=x-A[0],dz=z-A[1],d=Math.hypot(dx,dz),r=(A[2]||3.6)+pad;if(d<r){_hx=A[0]+dx/(d||1)*(r+.02);_hz=A[1]+dz/(d||1)*(r+.02);return true;}}for(const q of o.bast){const A=bAx(q),dx=x-A[0],dz=z-A[1];_bl=dx*A[2]+dz*A[3];if(_bl<0||_bl>31)continue;_be=dz*A[2]-dx*A[3];const w=15.5*(1+Math.min(0,13-_bl)/17)+pad;if(w>0&&Math.abs(_be)<w){const e=_be<0?-w-.02:w+.02;_hx=A[0]+A[2]*_bl-A[3]*e;_hz=A[1]+A[3]*_bl+A[2]*e;return true;}}return false;};
  o.um=(sx,sz,tx,tz)=>{let quer=false;const nq=WA.nz?20:8;for(let k=1;k<nq;k++){at(sx+(tx-sx)*k/nq,sz+(tz-sz)*k/nq);if(_wgd>-5||WA.nz&&_wgd>-40&&o.inBast(sx+(tx-sx)*k/nq,sz+(tz-sz)*k/nq,.3)){quer=true;break;}}if(!quer)return false;if(WA.nz)return(o.aussen||(o.aussen=raster(1.4,4.5,Math.max(...R)+62,(x,z,g)=>{at(x,z);return _wgd<-(g?4.5:3.4)&&!o.inBast(x,z,g?2.3:1.7);},60)))(sx,sz,tx,tz);at(tx,tz);const sT=_wgs;at(sx,sz);const ds=wrapS(sT-_wgs),dd=Math.max(28,Math.min(44,-_wgd));if(Math.abs(ds)<9)return false;pos(_wgs+(ds>0?1:-1)*Math.min(26,Math.abs(ds)),-dd);_fx=_wgx;_fz=_wgz;return true;};
  // Abschnitte: Tore haben k = 0, jeder hat einen eigenen Schlüssel id
  const m0=WA.L.find(q=>q.k).max,mt=WA.L[3].max*(WA.nz?1.9:1),sch=Math.max(0,Math.min(1,+GEL.mauer.schaden||0));WA.L.length=0;for(let i=0;i<n;i++){const j=i>n/2?i-n:i,s=wrapS(i*seg),T=tor.has(i),q={id:j,k:T?0:j,s,max:T?mt:m0,hp:(T?mt:m0)*(1-sch*.6),offen:false,leiter:false,stein:0};pos(s,0);q.x=_wgx;q.z=_wgz;const a=pos(s-3,0),b=pos(s+3,0),l=Math.hypot(b[0]-a[0],b[1]-a[1]);q.tx=(b[0]-a[0])/l;q.tz=(b[1]-a[1])/l;const c=pos(s,4);let nx=-q.tz,nz=q.tx;if(nx*(c[0]-q.x)+nz*(c[1]-q.z)<0){nx=-nx;nz=-nz;}q.nx=nx;q.nz=nz;q.f=Math.atan2(-nx,-nz);WA.L.push(q);}
  o.turmAn=q=>{if(!q.k||WA.nz)return false;const v=WA.L.find(p=>Math.abs(o.wrapS(p.s+seg-q.s))<1);return!(v&&!v.k)&&(WA.fest.turm||Math.abs(q.id)%2===0||!!v&&v.nx*q.nx+v.nz*q.nz<.91);};   // Turm am Anfang des Abschnitts
  WA.L.sort((a,b)=>a.id-b.id);WA.xs=1e9;WA.BA=[];WA.BT=WA.BT.map(b=>({x:b.x*.86,d:b.d-24}));WA.TU=[];o.bast=[];
  if(WA.nz){const Q=WA.L.slice().sort((a,b)=>o.wrapS(a.s)-o.wrapS(b.s)),fr=i=>{const q=Q[(i+Q.length)%Q.length];return q.k&&!q.bas;};let l=-9;for(let i=0;i<Q.length;i++)if(fr(i)&&fr(i-1)&&i-l>=3&&(i<Q.length-2||l<0||o.bast[0]&&i-Q.length+Q.indexOf(o.bast[0])<=-3)){const q=Q[i],v=Q[(i+Q.length-1)%Q.length];q.bas=v.bas=true;q.max=q.hp=v.max=v.hp=1e9;o.bast.push(q);l=i;}   // Bastionen: greifen weit vor, dort gibt es keinen Sturm
    for(const q of o.bast){pos(q.s-seg/2,-20);WA.BA.push({q,x:_wgx,zz:_wgz,z:9+WA.BA.length*3,d:-18,r:1});}}
  if(!WA.nz&&!WA.holz&&volkBau()==='al'){const Q=WA.L.filter(q=>o.turmAn(q)&&[...o.tor].every(i=>Math.abs(o.wrapS(q.s-i*seg))>seg*2.5));   // Al-Andalus: zwei Türme stehen als Albarrana vor der Mauer (030e), dort gibt es keinen Sturm
    for(const f of[.2,.7]){const q=Q[Math.floor(Q.length*f)];if(!q||o.alb&&o.alb.includes(q))continue;(o.alb||(o.alb=[])).push(q);const v=WA.L.find(p=>Math.abs(o.wrapS(p.s+seg-q.s))<1);q.bas=true;if(v&&v.k)v.bas=true;}
    if(o.alb){const P=o.alb.map(q=>o.pos(q.s-seg/2,-9).slice());o.albP=P;}}
  if(!WA.nz&&!WA.holz&&volkBau()==='po'){const q=WA.L.find(p=>p.id===0);if(q){const A=o.pos(q.s-seg/2,0).slice(),B=o.pos(q.s+seg/2,0).slice(),mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2,l=Math.hypot(B[0]-A[0],B[1]-A[1]),tx=(B[0]-A[0])/l,tz=(B[1]-A[1])/l,V=o.pos(q.s,-10);let nx=-tz,nz=tx;if((V[0]-mx)*nx+(V[1]-mz)*nz<0){nx=-nx;nz=-nz;}
    o.barbP=[];for(const s of[-1,1])for(let k=0;k<=8;k++){const p=(40+k*12.5)*Math.PI/180,x=s*11*Math.sin(p),z=2.05+13+11*Math.cos(p);o.barbP.push([mx+tx*x+nx*z,mz+tz*x+nz*z,1.0]);}
    for(const s of[-1,1])for(const z of[4,5.4]){const x=s*7.07;o.barbP.push([mx+tx*x+nx*z,mz+tz*x+nz*z,.8]);}}}
  o.basB=q=>o.wrapS(q.s-seg/2);WA.L.forEach(q=>{if(q.k&&o.turmAn(q)&&!WA.holz)WA.TU.push({q,x:q.x,z:2+WA.TU.length*.6});});return o;})():null;
function WA_GRAD(){const f=GEL.mauer.fest||{},n=(f.graben?1:0)+(f.turm?1:0)+(f.innen?1:0);return Math.min(4,1+Math.min(1,GEL.mauer.stufe>1?1:0)+Math.min(2,n));}
const torL=()=>WA.L.find(q=>q.id===0||q.k===0);   // das Haupttor
const wandD=(z,x)=>{if(!RI)return WA.s*z-WA.z0;RI.at(x,z);return _wgd;},wandZ=d=>WA.s*(d+WA.z0),wandS=(x,z)=>{if(!RI)return x;RI.at(x,z);return _wgs;},dS=(a,b)=>RI?RI.wrapS(a-b):a-b;
const qx=(q,d,l)=>RI?q.x+q.nx*d+q.tx*(l||0):q.x+(l||0),qz=(q,d,l)=>RI?q.z+q.nz*d+q.tz*(l||0):wandZ(d),qs=q=>RI?q.s:q.x,qf=q=>RI?q.f:WA.s>0?PI:0;
const MFUELL=WA&&!BU?Math.max(0,Math.min(1,+GEL.mauer.fuell||0)):0,MDAMM=4.6+22*MFUELL;   // Graben gefüllt (011e): der Damm vor dem Haupttor ist breiter
if(RI&&!BU){RI.torN=()=>{let b=1e9;for(const i of RI.tor){const d=dS(_wgs,i*RI.seg);if(Math.abs(d)<Math.abs(b))b=d;}return b;};RI.damm=()=>Math.abs(RI.torN())<4.6||Math.abs(RI.wrapS(_wgs))<MDAMM;}   // nach RI.at: Abstand zum nächsten Tor entlang der Mauer
// Führung des Computers im Ring: der Hauptstoß geht aufs Haupttor, bei großem Heer ein zweiter Keil aufs nächste Nebentor (geballt statt überall ein bisschen)
if(RI)RI.keil=u=>{const T=[...RI.tor].map(i=>RI.wrapS(i*RI.seg)).sort((a,b)=>Math.abs(a)-Math.abs(b)),n=U.filter(v=>v.side===angr()&&!v.def.reit&&!v.art&&!v.fern).length;if(T.length<2||n<6)return 0;return u.i%3===2?T[1+GSAAT%(T.length-1)]:0;};
function wandReset(){const sch=Math.max(0,Math.min(1,+GEL.mauer.schaden||0));WA.o.length=0;WA.towU=WA.towQ=null;for(const q of WA.L){q.hp=q.max*(1-sch*.6);q.offen=q.leiter=q.innen=false;q.stein=0;}if(WA.neu)WA.neu(null);if(sch>=.75)wandOffen(BU?WA.L[0]:RI?WA.L.find(q=>q.id===2):WA.L[sch>.9?1:5]);if(GEL.mauer.toroffen&&!BU){const q=WA.L.find(q=>RI?q.id===0:!q.k);if(q){q.innen=true;wandOffen(q);}}}   // toroffen: eine bestochene Wache hat das Haupttor geöffnet (Geheimauftrag)
function wandOffen(q){if(q.offen)return;if(phase==='schlacht')augenblick('tor',q);q.offen=true;q.hp=0;q.leiter=false;for(let i=WA.o.length-1;i>=0;i--)if(WA.o[i].q===q)WA.o.splice(i,1);WA.o.push({q,x:q.x,s:qs(q),hw:q.k?5.2:2.9,art:q.k?'bresche':'tor'});if(WA.neu)WA.neu(q);if(phase==='schlacht'&&STADTWAND&&STADTWAND.userData.zuend){STADTWAND.userData.zuend(q.x,3,q.z);STADTWAND.userData.zuend(-q.x*.6+20,16,q.z);}}
function wandLeiter(q,turm){if(q.offen||q.leiter)return;ereignis('leiter',qx(q,-2),qz(q,-2));q.leiter=true;if(turm)WA.towQ=q;WA.o.push({q,x:q.x,s:qs(q),hw:turm?2.6:3.4,art:'leiter',turm:!!turm});if(WA.neu)WA.neu(q);}
function wandBei(x,rand,fest,z){if(!WA.o.length)return null;const s=wandS(x,z);for(let i=0;i<WA.o.length;i++){const o=WA.o[i];if(fest&&o.art==='leiter')continue;if(Math.abs(dS(s,o.s))<o.hw+rand)return o;}return null;}
function wandZiel(sx,sz,tx,tz,fest){   // Mauer zwischen Standort und Ziel -> Zwischenpunkt _fx,_fz (wie furtZiel); fest = Reiter, Geschütze, Elefanten (keine Leitern)
  if(BU)return BU.ziel(sx,sz,tx,tz,+fest);
  if(RI){const a=wandD(sz,sx),sA=_wgs,b=wandD(tz,tx),sB=_wgs,sa=a>=0?1:-1,sb=b>=0?1:-1,aa=Math.abs(a);let best=null;
    if(sa===sb&&(aa>WA.b+.6||!wandBei(sx,1.2,fest,sz))){if(sa>0)return RI.gasse(sx,sz,tx,tz);return RI.um(sx,sz,tx,tz);}
    if(sa!==sb){let bd=1e9;for(const o of WA.o){if(fest&&o.art==='leiter')continue;const d=Math.abs(dS(sA,o.s))+Math.abs(dS(o.s,sB))*.7+(o.art==='leiter'?26:0);if(d<bd){bd=d;best=o;}}if(!best){RI.pos(sA,sa*(WA.b+5));_fx=_wgx;_fz=_wgz;return true;}}else{best=wandBei(sx,1.2,fest,sz);if(!best)return false;}
    const dx=dS(sA,best.s),m=best.hw-.9,lat=(dx<-m?-m:dx>m?m:dx)*.75,col=Math.abs(dx)<best.hw-.3&&aa<WA.b+6;
    if(sa!==sb&&!col){RI.pos(best.s+lat,sa*(WA.b+4));const X=_wgx,Z=_wgz;if(aa>WA.b+1&&(sa>0?RI.gasse(sx,sz,X,Z):RI.um(sx,sz,X,Z)))return true;_fx=X;_fz=Z;return true;}RI.pos(best.s+lat,sb*(WA.b+6));_fx=_wgx;_fz=_wgz;return true;}
  const a=wandD(sz),b=wandD(tz),sa=a>=0?1:-1,sb=b>=0?1:-1,aa=a<0?-a:a;let best=null;
  if(sa!==sb){let bd=1e9;for(const o of WA.o){if(fest&&o.art==='leiter')continue;const d=Math.abs(sx-o.x)+Math.abs(o.x-tx)+(o.art==='leiter'?26:0);if(d<bd){bd=d;best=o;}}
    if(!best){_fx=Math.max(-WA.xs+2,Math.min(WA.xs-2,tx));_fz=wandZ(sa*(WA.b+5));return true;}}
  else{if(aa>WA.b+.6)return false;best=wandBei(sx,1.2,fest);if(!best)return false;}
  const dx=sx-best.x,m=best.hw-.9,lat=(dx<-m?-m:dx>m?m:dx)*.75,col=Math.abs(dx)<best.hw-.3&&aa<WA.b+6;_fx=best.x+lat;_fz=sa!==sb&&!col?wandZ(sa*(WA.b+4)):wandZ(sb*(WA.b+6));return true;}
function wandPush(x,z,pad,fest){   // aus Mauer und Häuserblöcken schieben -> _hx,_hz
  if(BU)return BU.push(x,z,pad>2?1.2:pad,+fest);
  _hx=x;_hz=z;if(RI&&RI.zp&&RI.zp.block(x,z,pad)){const F=RI.zp;zitD(F,x,z);const a=F.P[_zk],c=F.P[(_zk+1)%F.P.length],px=a[0]+(c[0]-a[0])*_zt,pz=a[1]+(c[1]-a[1])*_zt,l=Math.hypot(px-F.X,pz-F.Z)||1;_hx=px+(px-F.X)/l*(pad+.15);_hz=pz+(pz-F.Z)/l*(pad+.15);return true;}   // Zitadelle im ersten Abschnitt: verschlossen
  const d=wandD(z,x),wb=WA.b+pad;let r=false;if(RI){const s=_wgs;if(RI.zit&&d<0){   // zweiter Abschnitt: draußen liegen die Häuser der Stadt und die Stadtmauer
      let X=x,Z=z;const T=RI.stadt;T.at(X,Z);if(_wgd<3&&_wgd>-3){T.pos(_wgs,_wgd<0?-3.2:3.2);X=_wgx;Z=_wgz;r=true;}if(T.raus(X,Z,Math.min(1.2,pad))){X=_hx;Z=_hz;r=true;}RI.at(X,Z);const s2=_wgs;if(_wgd>-wb&&!wandBei(X,-.35,fest,Z)){RI.pos(s2,-wb);X=_wgx;Z=_wgz;r=true;}_hx=X;_hz=Z;return r;}if(d>-wb&&d<wb&&!wandBei(x,-.35,fest,z)){RI.pos(s,d<0?-wb:wb);_hx=_wgx;_hz=_wgz;r=true;}else if(d>=wb&&RI.raus(x,z,Math.min(1.2,pad)))r=true;else if(d<0&&d>-40&&(RI.bast.length||RI.albP||RI.barbP)&&RI.inBast(x,z,pad))r=true;return r;}
  if(d>-wb&&d<wb&&!wandBei(x,-.35,fest)){_hz=wandZ(d<0?-wb:wb);r=true;}
  if(WA.nz&&d<0&&d>-28-pad){const e=x<0?-1:1,q=Math.abs(x)-78,w=d>-15?15.6:15.6*Math.max(0,(28+pad+d)/(13+pad));if(Math.abs(q)<w+pad*.6){if(d<-15||q>6)_hz=wandZ(-28.5-pad+Math.max(0,Math.abs(q)-1)*.8);else _hx=e*(78-15.8-pad*.6);r=true;}}
  if(d>=wb-.01){if(Math.abs(x)>WA.xs-pad){_hx=(x<0?-1:1)*(WA.xs-pad);r=true;}if(d>WA.t-pad){_hz=wandZ(WA.t-pad);r=true;}}
  return r;}
function wandTrennt(ax,az,bx,bz){if(BU)return BU.trennt(ax,az,bx,bz);if(RI){let a=wandD(az,ax);const sA=_wgs;if(a<-18)return false;let b=wandD(bz,bx);const sB=_wgs;if(a<0&&a>-1.5)a=.01;if(b<0&&b>-1.5)b=.01;   // wer oben steht, zählt zur Stadt
    if(a*b>=0){if(a<0)return false;const l=Math.abs(ax-bx)+Math.abs(az-bz);return l>3&&RI.haus((ax+bx)/2,(az+bz)/2,0)>.2;}const s=sA+dS(sB,sA)*(a/(a-b));for(const o of WA.o)if(Math.abs(dS(s,o.s))<o.hw+.6)return o.art==='leiter'&&Math.min(a,b)<-WA.b+.15;return true;}const a=wandD(az),b=wandD(bz);if(a*b>=0)return false;const o=wandBei(ax+(bx-ax)*(a/(a-b)),.6,false);return!o||o.art==='leiter'&&Math.min(a,b)<-WA.b+.15;}   // wer noch auf der Leiter steht, kämpft nicht mit denen oben
function wandHoehe(x,z){if(BU)return WA.o.length?BU.hoch(x,z):0;const d=wandD(z,x),sx_=RI?_wgs:x,a=d<0?-d:d;if(a>8)return 0;const o=wandBei(x,.6,false,z);if(!o)return 0;
  if(o.art==='bresche')return 1.5*(1-sst(1,5.5,a))*(1-sst(o.hw-1.5,o.hw+.6,Math.abs(dS(sx_,o.s)))*.4);if(o.art==='tor')return 0;
  return d<0?WA.h*(o.turm?sst(-WA.b-5,-WA.b-.6,d):sst(-WA.b-.5,-WA.b+.3,d)):WA.h*(1-sst(WA.b-.8,WA.b+5.2,d));}   // Leiter hinauf, Wehrgang, Holzrampe hinab
/* Leiter (24.12.): Wer in der Steigzone steht, hängt sichtbar an einer der drei Leitern, die Sprossen vor der Brust; Bewegung und Regeln bleiben gleich */
let _lx=0,_lz=0,_ly=0;function leiterT(x,z){if(BU){if(!WA.o.length)return-1;const e=BU.bei(x,z,.3);if(!e)return-1;const q=e.q,t=(BU.bd+q.hb+.9)/.8;if(t<=0||t>=1)return-1;const l_=BU.bl<-1.25?-2.5:BU.bl>1.25?2.5:0;_lx=qx(q,-q.hb-1.75,l_);_lz=qz(q,-q.hb-1.75,l_);_ly=(q.oben-H(_lx,_lz))*t;const d_=-q.hb-2.0+1.55*t;_lx=qx(q,d_,l_);_lz=qz(q,d_,l_);_ly+=H(qx(q,-q.hb-1.75,l_),qz(q,-q.hb-1.75,l_))-H(_lx,_lz);return t;}const d=wandD(z,x);if(d<=-WA.b-.5||d>=-WA.b+.3)return-1;const o=wandBei(x,.6,false,z);if(!o||o.art!=='leiter'||o.turm)return-1;
  const t=(d+WA.b+.5)/.8,k=dS(wandS(x,z),o.s),l_=k<-1.25?-2.5:k>1.25?2.5:0,d_=-3.6+1.5*WA.h/(WA.h+1.4)*t;_ly=WA.h*t;_lx=qx(o.q,d_,l_);_lz=qz(o.q,d_,l_);return t;}
function wandTempo(x,z){if(BU)return WA.o.length?BU.tempo(x,z):1;const d=wandD(z,x);if(WA.fest.graben&&d<-7.4&&d>-14.4&&(RI?!RI.damm():Math.abs(x)>MDAMM&&Math.abs(x)<(WA.nz?61:150)))return WA.fest.graben==='wasser'?.3:WA.fest.graben==='pfahl'?.6:.48;if(d<-WA.b-1.6||d>WA.b+5)return 1;const o=wandBei(x,.6,false,z);return!o?1:o.art==='leiter'?(o.turm?.85:d<-WA.b-.55?1:d<-WA.b+.35?.065:.6):o.art==='bresche'?.62:.9;}
/* Graben mit Böschung (27.12.): das Geländenetz bekommt dort ein Loch (Attribut aGr), das Grabennetz liegt darin. Nur Bild: H(), Tempo und Wege bleiben gleich, grabenY senkt die Figuren. */
const GRT=RI&&WA.fest.graben&&WA.fest.graben!=='pfahl'?(WA.fest.graben==='wasser'?2:1.7):0;
function grabenRand(){let q=Math.min(Math.abs(RI.torN())-4.6,Math.abs(RI.wrapS(_wgs))-MDAMM);for(const b of RI.bast)q=Math.min(q,Math.abs(dS(_wgs,RI.basB(b)))-17);return q;}
function grabenY(x,z){if(!GRT||RI.zit)return 0;RI.at(x,z);const d=_wgd;if(d>-6.5||d<-14.9)return 0;const e=grabenRand();return e<=0?0:-GRT*Math.min(1,(-6.5-d)/2.6,(d+14.9)/2.2,e/3.5);}
function grabenBauen(){   // Graben, Wassergraben oder Pfahlreihen vor der Mauer; in der Mitte bleibt der Damm zum Tor
  const a=WA&&WA.fest.graben;if(!a||BU)return;const P=[],C=[],I=[],rn=mulberry(911),er=lin(112,92,64),du=lin(58,48,36),gr=lin(104,104,62);
  const GB=RI?[...[...RI.tor].map(i=>[RI.wrapS(i*RI.seg),Math.abs(RI.wrapS(i*RI.seg))<1?MDAMM:4.6]),...RI.bast.map(q=>[RI.basB(q),17])].sort((x,y)=>x[0]-y[0]):null;
  if(a!=='pfahl'){const nas=lin(66,57,43),Q=RI?[[-5.5,-.06,er],[-6.5,.03,er],[-7.3,-.42,er],[-8.6,-GRT*.90,du],[-9.4,-GRT,nas],[-11,-GRT-.08,nas],[-12.5,-GRT,nas],[-13.3,-GRT*.86,du],[-14.5,-.18,er],[-15.3,.34,er],[-16.2,.26,er],[-17.6,-.06,er]]:[[-6.3,-.06,gr],[-7.2,.62,er],[-7.7,.6,er],[-8.5,.07,du],[-13.2,.07,du],[-14,.66,er],[-14.6,.64,er],[-16,-.06,gr]],n=Q.length;
    if(RI)for(let g_=0;g_<GB.length;g_++){const n_=g_+1<GB.length?GB[g_+1]:[GB[0][0]+RI.L,GB[0][1]],s0=GB[g_][0]+GB[g_][1],s1=n_[0]-n_[1],K=s1-s0<2?-1:Math.round((s1-s0)/2.4),b0=P.length/3;for(let i=0;i<=K;i++){const en=Math.min(i,K-i)*(s1-s0)/K,e=en>0?1:0,tf=Math.min(1,en/3.4);Q.forEach(([d,y,c],k)=>{const p=RI.pos(s0+(s1-s0)*i/K,d+(rn()-.5)*(k&&k<n-1?.55:0)*e),v=.80+rn()*.36;P.push(p[0],H(p[0],p[1])+(y<0?y*(k&&k<n-1?tf:1):y*e)+(k&&k<n-1?(rn()-.4)*(y<-1?(c===nas&&a==='graben'?.07:.22):.12)*e:0),p[1]);C.push(c.r*v,c.g*v,c.b*v);});}for(let i=0;i<K;i++)for(let k=0;k<n-1;k++){const p=b0+i*n+k,q=p+1,r2=p+n,s2=r2+1;WA.s>0?I.push(p,q,r2,q,s2,r2):I.push(p,r2,q,q,r2,s2);}}
    else for(const sd of[-1,1]){const b0=P.length/3,K=WA.nz?9:25;for(let i=0;i<=K;i++){const x=sd*(MDAMM+i*(WA.nz?6.2:5.9)),e=i?1:0;Q.forEach(([d,y,c],k)=>{const j=(rn()-.5)*.5*e,z=wandZ(d+j),v=.85+rn()*.3;P.push(x,H(x,z)+(i?y:Math.min(y,0)-.05)+(k&&k<n-1?rn()*.08:0),z);C.push(c.r*v,c.g*v,c.b*v);});}
      for(let i=0;i<K;i++)for(let k=0;k<n-1;k++){const p=b0+i*n+k,q=p+1,r2=p+n,s2=r2+1;sd*WA.s>0?I.push(p,q,r2,q,s2,r2):I.push(p,r2,q,q,r2,s2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();{let y=0;const N=g.attributes.normal.array;for(let i=1;i<N.length;i+=3)y+=N[i];if(y<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;}g.setIndex(I);g.computeVertexNormals();}}
    if(RI&&a==='graben'&&GKL!=='schnee'&&WET!=='schnee'){const w=[],wc=[],wi=[],c=lin(104,100,78),N=18,al=WET==='regen'?.78:.66;   // Lachen auf der Sohle: einzelne unregelmäßige Pfützen mit weichem Rand (28.12.: das durchlaufende Band schnitt sich eckig mit der Sohle)
      for(let g_=0;g_<GB.length;g_++){const n_=g_+1<GB.length?GB[g_+1]:[GB[0][0]+RI.L,GB[0][1]],s0=GB[g_][0]+GB[g_][1]+6,s1=n_[0]-n_[1]-6;for(let s=s0+rn()*7;s<s1;s+=11+rn()*16){
        const lg=2+rn()*(WET==='regen'?5:3.6),br=.55+rn()*.6,d=-11+(rn()-.5)*.7,f1=rn()*6,f2=rn()*6,m=RI.pos(s,d),y=H(m[0],m[1])-GRT+.1,b=w.length/3;
        w.push(m[0],y,m[1]);wc.push(c.r,c.g,c.b,al);
        for(const[q,aq]of[[.7,al],[1,0]])for(let k=0;k<N;k++){const t=k/N*Math.PI*2,r=q*(1+.22*Math.sin(3*t+f1)+.14*Math.sin(5*t+f2)),p=RI.pos(s+Math.cos(t)*lg*r,d+Math.sin(t)*br*r);w.push(p[0],H(p[0],p[1])-GRT+.1,p[1]);wc.push(c.r,c.g,c.b,aq);}
        for(let k=0;k<N;k++){const u=b+1+k,v=b+1+(k+1)%N;wi.push(b,u,v,u,u+N,v,v,u+N,v+N);}}}
      {const a=wi[0]*3,b=wi[1]*3,d=wi[2]*3;if(wi.length&&(w[b+2]-w[a+2])*(w[d]-w[a])-(w[b]-w[a])*(w[d+2]-w[a+2])<0)for(let i=0;i<wi.length;i+=3){const t=wi[i+1];wi[i+1]=wi[i+2];wi[i+2]=t;}}
      const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(w,3));wg.setAttribute('color',new THREE.Float32BufferAttribute(wc,4));wg.setAttribute('normal',new THREE.Float32BufferAttribute(w.map((_,i)=>i%3===1?1:0),3));wg.setIndex(wi);const wa=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:0,transparent:true,side:THREE.DoubleSide,depthWrite:false}));wa.receiveShadow=true;wa.renderOrder=2;scene.add(wa);}
    const m=new THREE.Mesh(g,steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),'stein2',.5,1.2));m.receiveShadow=m.castShadow=true;m.frustumCulled=false;scene.add(m);
    if(a==='wasser'){USP.uSpH.value=RI?H(RI.cx,RI.cz)-.72:.9;const w=[],wi=[];if(RI)for(let g_=0;g_<GB.length;g_++){const n_=g_+1<GB.length?GB[g_+1]:[GB[0][0]+RI.L,GB[0][1]],s0=GB[g_][0]+GB[g_][1]+.8,s1=n_[0]-n_[1]-.8,K=Math.round((s1-s0)/4);for(let i=0;i<=K;i++){const b=w.length/3;for(const d of[-7.9,-13.7]){const p=RI.pos(s0+(s1-s0)*i/K,d);w.push(p[0],H(p[0],p[1])-.72,p[1]);}if(i)wi.push(b-2,b-1,b,b-1,b+1,b);}}else for(const sd of[-1,1])for(let i=0;i<=25;i++){const x=sd*(5.4+i*5.9),b=w.length/3;for(const d of[-7.9,-13.7]){const z=wandZ(d);w.push(x,H(x,z)+.36,z);}if(i)wi.push(b-2,b-1,b,b-1,b+1,b);}const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(w,3));wg.setAttribute('normal',new THREE.Float32BufferAttribute(w.map((_,i)=>i%3===1?1:0),3));wg.setIndex(wi);const wm=wasserMat();wm.opacity=.88;wm.color.copy(lin(66,82,70));const wa=new THREE.Mesh(wg,wm);wa.frustumCulled=false;wa.renderOrder=2;scene.add(wa);}
  }else{const g=new THREE.CylinderGeometry(.03,.13,2.5,6);g.translate(0,.75,0);const n=330,im=new THREE.InstancedMesh(g,steinDetail(new THREE.MeshStandardMaterial({color:0x7a5f40,roughness:1}),'stein2',.5,.8),n),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s1=new THREE.Vector3();
    if(RI)for(let i=0;i<n;i++){let s;do{s=(rn()-.5)*RI.L;RI.pos(s,0);_wgs=s;}while(Math.abs(RI.torN())<5.6);const p=RI.pos(s,-8.6-i%3*2.1-rn()*.7);e.set(.62+rn()*.3,qf(wandAbschnitt(p[0],p[1])),(rn()-.5)*.4,'YXZ');q.setFromEuler(e);s1.setScalar(.8+rn()*.35);M.compose(v.set(p[0],H(p[0],p[1]),p[1]),q,s1);im.setMatrixAt(i,M);}
    else for(let i=0;i<n;i++){const r3=i%3,sd=i%2?1:-1,x=sd*(5.6+rn()*110),z=wandZ(-8.6-r3*2.1-rn()*.7);e.set(-WA.s*(.62+rn()*.3),0,(rn()-.5)*.4);q.setFromEuler(e);s1.setScalar(.8+rn()*.35);M.compose(v.set(x,H(x,z),z),q,s1);im.setMatrixAt(i,M);}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);}
}
function wandInnen(z,x){return wandD(z,x)>WA.b;}
function wandAbschnitt(x,z){let b=WA.L[0];if(BU){for(const q of WA.L)if(Math.hypot(q.x-x,q.z-z)<Math.hypot(b.x-x,b.z-z))b=q;return b;}if(RI&&RI.zit){const s=wandS(x,z);for(const q of WA.L)if(Math.abs(dS(q.s,s))-q.len/2<Math.abs(dS(b.s,s))-b.len/2)b=q;return b;}if(RI){const s=wandS(x,z);for(const q of WA.L)if(Math.abs(dS(q.s,s))<Math.abs(dS(b.s,s)))b=q;return b;}for(const q of WA.L)if(Math.abs(q.x-x)<Math.abs(b.x-x))b=q;return b;}
const lin=(r,g,b)=>new THREE.Color(r/255,g/255,b/255).convertSRGBToLinear();   // sRGB-Wert -> Arbeitsfarbe
const disp=(r,g,b)=>new THREE.Color(r/255,g/255,b/255);                          // Anzeige-Wert (Nebel, Himmel)

/* ---- Höhenfunktion: Rolling Hills, flache Senke in der Mitte, Rücken auf der Ostflanke, Kuppen hinter beiden Heeren ---- */
function gauss(x,z,cx,cz,sx,sz,a){const u=(x-cx)/sx,v=(z-cz)/sz;return a*Math.exp(-(u*u+v*v));}
const GHILL=[];
/* Landschaft III (22.12.): Landschaftsform je Provinz, stetig bis zum Horizont (kein flacher Rand mehr).
   GEL.form: 'ebene' | 'huegel' | 'hoehenzug' | 'talkessel' | 'pass' (fehlt: aus typ und saat) · GEL.wald 0..1 Waldanteil · GEL.acker 0..1 Felder ·
   GEL.vorteil 0|1: Seite, die den Höhenzug hält (Verteidiger wählt das Gelände) · GEL.kueste: Meer an einer Flanke · GEL.jahr 0..3 Jahreszeit */
const HINT=!!(GEL&&GEL.hinterhalt);   // Hinterhalt (23.12.): Straße im flachen Tal, Wald auf beiden Hängen
const LFORM=!GEL?null:WA||HINT?'ebene':GEL.form||(GTYP==='mountain'?(GSAAT%3?'pass':'talkessel'):GTYP==='rough'?['huegel','hoehenzug','talkessel','huegel'][GSAAT%4]:['ebene','hoehenzug','ebene','huegel'][GSAAT%4]);
const LNAME={ebene:'Weite Ebene',huegel:'Hügelland',hoehenzug:'Höhenzug',talkessel:'Talkessel',pass:'Gebirgspass'};
const LWALD=!GEL?0:GEL.wald!=null?+GEL.wald:GKL==='wald'?.6:GKL==='wueste'?0:GKL==='steppe'?.08:GTYP==='mountain'?.5:GTYP==='rough'?.35:.18;
const LACKER=!GEL||GEL.hinterhalt?0:GEL.acker!=null?+GEL.acker:(GKL==='mittelmeer'||GKL==='gemaessigt')&&GTYP!=='mountain'?(GTYP==='plain'?.6:.3):0;
const LP=!GEL?null:(function(){const q=mulberry((GSAAT*2654435761+4711)>>>0),v=()=>q()*90;q();
  return{a:v(),b:v(),c:v(),d:v(),w:(q()-.5)*.55,vs:GEL.vorteil===0?-1:GEL.vorteil===1?1:q()<.5?-1:1,z0:30+q()*16,ks:!GEL.kueste||WA||GEL.hinterhalt?0:q()<.5?-1:1,feld:(q()-.5)*1.1,wz:GEL.hinterhalt?0*q():(q()-.5)*56,wp:q()*6.28,wx:GEL.hinterhalt?-330+0*(q()+q()):(q()<.5?-1:1)*(62+q()*60),wq:q()*6.28};})();
function lrau(x,z,s,o){return(vn(x/s+LP.a+o,z/s+LP.b-o)-.5)*1.35+(vn(x/s*2.07+LP.c-o,z/s*2.07+LP.d+o)-.5)*.62+(vn(x/s*4.3+LP.b,z/s*4.3+LP.a)-.5)*.22;}   // etwa -1..1
function kuestS(x,z){return LP.ks*x-(FELD_X+16+13*lrau(x*.1,z,85,7));}   // >0: im Meer
function hoeheFormel(x,z){
  if(GEL){
    const R=Math.hypot(x*.8,z),ruhe=.42+.58*sst(50,170,R),fern=sst(230,620,Math.hypot(x,z))*(1-sst(1700,2500,Math.hypot(x,z)));
    let h;
    if(LFORM==='pass'||LFORM==='talkessel'){   // Tal entlang der Marschrichtung, Hänge an den Flanken
      const pa=LFORM==='pass',m=26*Math.sin(z*.0075+LP.a),d=Math.abs(x-m)+16*lrau(x,z,75,3);
      h=(pa?44:26)*sst(pa?88:84,pa?238:260,d)+(pa?60:26)*sst(240,900,Math.abs(x-m))*(.6+.6*lrau(x,z,260,5))+(pa?3:2.2)*lrau(x,z,95,1)*ruhe+(pa?9:5)*sst(110,240,d)*lrau(x,z,48,9);
    }else if(LFORM==='hoehenzug'){   // langer Rücken auf der Seite des Verteidigers, vorn steiler als hinten, mit Sätteln
      const c=Math.cos(LP.w*.6),n=Math.sin(LP.w*.6),v=(z*c-x*n)*LP.vs-LP.z0-9*Math.sin(x*.014+LP.b),k=v<0?Math.exp(-v*v/(2*27*27)):Math.exp(-v*v/(2*85*85));
      h=(12.5+4.5*lrau(x,z*.3,90,2))*k+4.2*lrau(x,z,120,1)*ruhe+20*fern*(.55+lrau(x,z,240,5));
    }else if(LFORM==='huegel')h=20*lrau(x,z,135,1)*(.25+.75*ruhe)+2*lrau(x,z,50,4)+30*fern*(.55+lrau(x,z,260,5))+1.5;
    else h=5*lrau(x,z,150,1)*ruhe+1.1*lrau(x,z,52,4)+16*fern*(.45+lrau(x,z,280,5));
    if(HINT)h=h*.4*(.3+.7*sst(20,60,Math.abs(z)))+8.5*sst(17,66,-z)*(1-.25*sst(90,200,-z))+6.5*sst(26,84,z);
    if(LP.ks){const t=kuestS(x,z);h=h*(1-.9*sst(-95,-4,t))+1.5*(1-sst(-14,6,t))-3.2*sst(-4,26,t);if(t>26)h=-3.2;}
    if(FLU){const a=Math.abs(z-flussZ(x)),w=1-sst(FLHW+3,FLHW+62,a);h+=(.6-h)*w;h-=(1-sst(FLHW*.6,FLHW,a))*(1.6-1.2*fordS(x));}
    if(BU)return BU.boden(x,z,h);
    if(WA){const d=wandD(z,x),w=sst(-40,-12,d)*(1-sst(260,430,d))*(1-sst(280,480,Math.abs(x)));h+=(.6-h)*w;}   // Stadtgrund eben
    return h;
  }
  const r=Math.max(Math.abs(x)/HX,Math.abs(z)/HZ),mask=1-sst(.70,.97,r);
  let h=1.5*Math.sin(x*.017+1.3)*Math.cos(z*.021+.4)+1.0*Math.sin(x*.041-z*.033+2)+.35*Math.sin(x*.09+z*.07)+.25*Math.sin(z*.11-x*.05);
  h*=.35+.65*sst(40,150,Math.hypot(x*.8,z*1.1));       // Kampfebene in der Mitte ruhiger
  h+=gauss(x,z,150,-15,40,85,9.5)+gauss(x,z,190,70,30,50,5)+gauss(x,z,-115,-125,50,40,6.5)+gauss(x,z,-100,125,45,35,5.5)
    +gauss(x,z,-150,10,35,60,3)+gauss(x,z,55,95,40,25,2.2)-gauss(x,z,15,4,70,40,2.4);
  return h*mask;
}
const HG=new Float32Array(GNX*GNZ);
for(let j=0;j<GNZ;j++)for(let i=0;i<GNX;i++)HG[j*GNX+i]=hoeheFormel(-HX+i*2,-HZ+j*2);
if(GEL&&!FLU)for(let j=0;j<GNZ;j++)for(let i=0;i<GNX;i++)if((i|j)&1){   // Zwischenpunkte auf das 4-m-Netz legen: Füße stehen genau auf der gezeichneten Fläche
  const o=j*GNX+i;HG[o]=(i&1)&&(j&1)?(HG[o+GNX-1]+HG[o-GNX+1])*.5:(i&1)?(HG[o-1]+HG[o+1])*.5:(HG[o-GNX]+HG[o+GNX])*.5;}
function HA(x,z){return GEL&&(x<-HX||x>HX||z<-HZ||z>HZ)?hoeheFormel(x,z):H(x,z);}   // auch außerhalb des Rasters
function H(x,z){   // Gelände-Höhe (bilinear aus dem 2-m-Raster), keine Speicheranforderung
  if(BU&&BU.imKasten(x,z))return BU.h;
  if(BRAN){const b=brueckeH(x,z);if(b>-9)return b;}
  let fx=(x+HX)*.5,fz=(z+HZ)*.5;
  fx=fx<0?0:fx>GNX-1.001?GNX-1.001:fx;fz=fz<0?0:fz>GNZ-1.001?GNZ-1.001:fz;
  const ix=fx|0,iz=fz|0,tx=fx-ix,tz=fz-iz,o=iz*GNX+ix,a=HG[o],b=HG[o+1],c=HG[o+GNX],d=HG[o+GNX+1];
  return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;
}
let _gx=0,_gz=0;
function grad(x,z){_gx=(H(x+1,z)-H(x-1,z))*.5;_gz=(H(x,z+1)-H(x,z-1))*.5;}   // Steigung je Meter -> _gx,_gz

/* ---- Wälder (Ellipsen mit Rauschrand), Feldwege ---- */
const WALD0=[[-135,10,38,55],[95,100,40,28],[-70,-108,30,22],[150,-120,40,30],[-205,-185,55,42],[215,150,55,48],[-255,120,45,55],[262,-70,45,55],
  [0,-262,110,36],[40,268,120,36],[-345,0,30,190],[352,10,30,190]];
const WALD=(L=>GEL&&GEL.mauer&&!HINT?L.filter(q=>!(q[1]*(GEL.mauer.seite===0?-1:1)+q[3]>85&&Math.abs(q[0])-q[2]<190)):L)(HINT?waldHint():GEL?waldNeu():GKL==='wueste'?[]:GKL==='steppe'?WALD0.filter((q,k)=>k%3===1||k>9):GKL==='wald'?WALD0.map(q=>[q[0],q[1],q[2]*1.3,q[3]*1.3]).concat([[-70,100,40,34],[100,-60,36,40],[-20,-170,60,30],[30,190,60,30]]):WALD0);
function waldHint(){   // geschlossener Waldsaum beiderseits der Straße; die vorderen Reihen zuerst (Baumbudget)
  const L=[],q=mulberry((GSAAT*7919+99)>>>0),V=[];for(let x=-6;x<=250;x+=24)for(const g of x>-6?[-1,1]:[1])V.push(x*g);
  for(const x of V)L.push([x+q()*8,-60-q()*6,30,27]);for(const x of V)L.push([x+q()*8,79+q()*8,25,23]);for(const x of V)if(Math.abs(x)%48<24)L.push([x,-108-q()*10,34,28]);for(const x of V)if(Math.abs(x)%48<24)L.push([x,126+q()*10,34,28]);
  return L;
}
function waldNeu(){   // Waldstücke je Provinz: Dichte aus LWALD, Kampfmitte und Aufstellung bleiben frei
  const L=[],q=mulberry((GSAAT*7919+99)>>>0),n=Math.round(LWALD*26);
  for(let k=0,t=0;k<n&&t<400;t++){const a=20+q()*30*(1+LWALD),b=18+q()*26*(1+LWALD),x=(q()*2-1)*(HX-10),z=(q()*2-1)*(HZ-10);
    if(Math.abs(x)<74+a*.7&&Math.abs(z)<92+b*.7)continue;if(FLU&&Math.abs(z-flussZ(x))<FLHW+8+b*.5)continue;if(LP.ks&&kuestS(x,z)>-20-a*.5)continue;
    const h=hoeheFormel(x,z);if(LACKER>.3&&h<1&&q()<.5)continue;   // Wald eher auf den Höhen, Felder in den Senken
    L.push([x,z,a,b]);k++;}
  for(let k=0;k<Math.round(LWALD*18);k++){const an=q()*TAU,x=Math.cos(an)*(HX+30+q()*90),z=Math.sin(an)*(HZ+30+q()*90);if(LP.ks&&kuestS(x,z)>-60)continue;L.push([x,z,40+q()*50,34+q()*40]);}
  return L;
}
function wald(x,z){
  let m=0;const n=(vn(x*.06,z*.06)-.5)*.4;
  for(let k=0;k<WALD.length;k++){const p=WALD[k],d=Math.hypot((x-p[0])/p[2],(z-p[1])/p[3])+n,v=1-sst(.6,1,d);if(v>m)m=v;}
  return m;
}
const FWX=HX/2+1,FWZ=HZ/2+1,FW=new Uint8Array(FWX*FWZ);   // Waldmaske, 4-m-Raster
for(let j=0;j<FWZ;j++)for(let i=0;i<FWX;i++)FW[j*FWX+i]=Math.round(wald(-HX+i*4,-HZ+j*4)*(WA?1-sst(-46,-24,wandD(-HZ+j*4,-HX+i*4)):1)*255);
function WF(x,z){const i=((x+HX)*.25+.5)|0,j=((z+HZ)*.25+.5)|0;if(i<0||j<0||i>=FWX||j>=FWZ)return 0;return FW[j*FWX+i]*(1/255);}
const WG=GEL?[LP.wz,LP.wp,LP.wx,LP.wq]:[24,0,-92,1];   // Lage der Feldwege
if(FLU&&FLU.nb){const b=FLU.fords[FLU.br.indexOf(true)],z=flussZ(b);WG[2]=b-16*Math.sin(z*.016+WG[3])-5*Math.sin(z*.05+WG[3]-1);}   // der Feldweg führt über die Brücke
const WK=HINT?.28:1,wegZ=x=>WG[0]+18*WK*Math.sin(x*.011+WG[1])+6*WK*Math.sin(x*.037+WG[1]);
function wegD(x,z){   // ungefährer Abstand zum nächsten Feldweg (m)
  const z1=WG[0]+18*WK*Math.sin(x*.011+WG[1])+6*WK*Math.sin(x*.037+WG[1]),s1=Math.hypot(1,18*WK*.011*Math.cos(x*.011+WG[1])+6*WK*.037*Math.cos(x*.037+WG[1]));
  const x2=WG[2]+16*Math.sin(z*.016+WG[3])+5*Math.sin(z*.05+WG[3]-1),s2=Math.hypot(1,16*.016*Math.cos(z*.016+WG[3])+5*.05*Math.cos(z*.05+WG[3]-1));
  return Math.min(Math.abs(z-z1)/s1,Math.abs(x-x2)/s2);
}

/* ---- Bodenkarte (Splat): R Erde/Pfad, G trockenes Gras, B dunkler Waldboden, A Geröll – aus Höhe, Hang, Rauschen ---- */
const SPX=512,SPZ=432,SPL=new Uint8Array(SPX*SPZ*4);
for(let j=0;j<SPZ;j++){
  const z=-HZ+(j+.5)/SPZ*2*HZ;
  for(let i=0;i<SPX;i++){
    const x=-HX+(i+.5)/SPX*2*HX,h=H(x,z);grad(x,z);const s=Math.hypot(_gx,_gz);
    const n1=vn(x*.02+3.1,z*.02+1.7),n2=vn(x*.07,z*.07+9),n3=vn(x*.25,z*.25);
    let dry=sst(.5,.8,n1*.65+n2*.35)*.7+(GEL?sst(7,20,h)*.3:sst(4,9,h)*.35)-sst(0,-1.6,h)*.3;dry=dry<0?0:dry>1?1:dry;
    const w=wald(x,z);
    const pd=wegD(x,z)+(n2-.5)*1.5;let path=(1-sst(1.4,3.4,pd))*(.6+.4*n3);
    const dirt=Math.max(path,(GEL?sst(.26,.5,s)*.7:sst(.11,.22,s)*.8),sst(.8,.92,n2*.5+n3*.5)*.45,WA?.85*sst(-85,-30,wandD(z,x))*(1-sst(-3,3,wandD(z,x)))*sst(.40,.60,n1*.35+n2*.45+n3*.2):0);
    const o=(j*SPX+i)*4;
    SPL[o]=Math.round(Math.min(1,dirt)*255);SPL[o+1]=Math.round(dry*(1-path)*255);SPL[o+2]=Math.round(w*.9*(1-path)*255);SPL[o+3]=Math.round((GEL?sst(GKL==='gemaessigt'||GKL==='wald'?.42:.33,GKL==='gemaessigt'||GKL==='wald'?.68:.56,s+(n2-.5)*.22):sst(.2,.34,s))*255);
    if(LP&&LP.ks){const t=kuestS(x,z),k=sst(-15,-3,t);if(k>0){SPL[o]=Math.max(SPL[o],Math.round(k*225));SPL[o+1]=Math.max(SPL[o+1],Math.round(k*200));SPL[o+2]*=1-k;SPL[o+3]*=1-k;}}   // Strand
    if(FLU){   // Flussbett und Ufer: Erde, in der Furt heller Kies
      const fa=Math.abs(z-flussZ(x)),rw=1-sst(235,275,Math.abs(x)),bd=(1-sst(FLHW*.8,FLHW+2.5,fa))*rw;
      if(bd>0){const kk=1-bd,gr=fordS(x)*(1-sst(FLHW+.5,FLHW+3,fa))*rw;
        SPL[o]=Math.max(SPL[o],Math.round(bd*255));SPL[o+1]=Math.round(SPL[o+1]*kk);SPL[o+2]=Math.round(SPL[o+2]*kk);SPL[o+3]=Math.round(Math.max(SPL[o+3]*kk,gr*255));}
    }
  }
}
/* ---- Felder (22.12.): Flurstücke nach Jahreszeit (Korn, Stoppel, Acker, Grünland); A = Deckkraft, Farbe linear ---- */
const FELDC=(function(){const w=[146,125,84],st=[130,119,94],ak=[88,76,62],gr=[74,84,50],br=[104,102,68],sn=[176,182,190],j=GEL&&GEL.jahr!=null?GEL.jahr:1;
  return(GKL==='schnee'?[sn,sn,ak,sn,sn]:j===0?[gr,ak,gr,br,gr]:j===1?[w,gr,w,br,st]:j===2?[st,ak,ak,br,st]:[ak,st,ak,br,ak]).map(c=>c.map(v=>Math.round(255*Math.pow(v/255,2.2))));})();
const FHECK=[];   // Heckenpunkte an den Feldrändern
const feldTex=(function(){
  const n=LACKER>0?1:0,W=n?SPX:1,Z=n?SPZ:1,D=new Uint8Array(W*Z*4);
  if(n){const c=Math.cos(LP.feld),e=Math.sin(LP.feld);
    for(let j=0;j<Z;j++){const z=-HZ+(j+.5)/Z*2*HZ;for(let i=0;i<W;i++){
      const x=-HX+(i+.5)/W*2*HX,PZ=bildAn('boden')?.16:1,u=x*c-z*e+LP.a+PZ*(3*Math.sin(z*.03)+9*(vn(x*.045,z*.045)-.5)+3*(vn(x*.17,z*.17)-.5)),v=x*e+z*c+LP.b+PZ*(3*Math.sin(x*.027)+9*(vn(x*.045+31,z*.045+17)-.5)+3*(vn(x*.17+5,z*.17+9)-.5)),iu0=Math.floor(u/54),fu=u-iu0*54,iu=iu0+Math.floor(LP.c),vv=v+hash2(iu,5)*60,L=58+hash2(iu,9)*38,iv=Math.floor(vv/L),fv=vv-iv*L;
      if(hash2(iu*7+iv,iv*3-iu)>LACKER)continue;
      const rand=Math.min(fu,54-fu,fv,L-fv);grad(x,z);
      let a=sst(.3,PZ<1?2.4:5.5,rand+4*PZ*(vn(x*.11+13,z*.11+7)-.5))*(.8+.2*vn(x*.03,z*.03))*(1-sst(.13,.24,Math.hypot(_gx,_gz)))*(1-sst(.04,.2,wald(x,z)))*sst(3,5.5,wegD(x,z));
      if(WA)a*=1-.95*sst(RI?-74:-100,RI?-28:-38,wandD(z,x)+(RI?14:24)*(vn(x*.035+3,z*.035)-.5));   // vor belagerten Mauern ist der Acker zertrampelt
      if(FLU)a*=sst(FLHW+7,FLHW+14,Math.abs(z-flussZ(x)));if(LP.ks)a*=1-sst(-42,-28,kuestS(x,z));
      if(a<=0)continue;
      if(rand<1.9&&fu<54/2&&hash2(iu,iv+77)<.6&&hash2(i,j)<.3)FHECK.push(x,z);
      const k=FELDC[(hash2(iu+31,iv-17)*5)|0],m=.9+.2*hash2(iu-3,iv+8),o=(j*W+i)*4;D[o]=k[0]*m;D[o+1]=k[1]*m;D[o+2]=k[2]*m;D[o+3]=a*255;}}
  }
  const t=new THREE.DataTexture(D,W,Z,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
})();
const splTex=new THREE.DataTexture(SPL,SPX,SPZ,THREE.RGBAFormat,THREE.UnsignedByteType);
splTex.minFilter=splTex.magFilter=THREE.LinearFilter;splTex.generateMipmaps=false;splTex.wrapS=splTex.wrapT=THREE.ClampToEdgeWrapping;splTex.needsUpdate=true;
const hmData=new Float32Array(GNX*GNZ*4);for(let k=0;k<GNX*GNZ;k++)hmData[k*4]=HG[k];
const hmTex=new THREE.DataTexture(hmData,GNX,GNZ,THREE.RGBAFormat,THREE.FloatType);
hmTex.minFilter=hmTex.magFilter=THREE.NearestFilter;hmTex.generateMipmaps=false;hmTex.wrapS=hmTex.wrapT=THREE.ClampToEdgeWrapping;hmTex.needsUpdate=true;
/* ---- Prozedurale Texturen (01/2027: Landschaft II): Boden (4 Materialien), Wolken, Laub-/Gras-Atlas. Alles zur Laufzeit auf Canvas, keine Dateien. ----
   Bodentexturen: R Helligkeit (Mittel 128), G warme/trockene Stellen, B/A Normale (x/z). Farbe kommt aus der Klimapalette. */
const ANISO=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const kachel=(d,D)=>{const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;t.needsUpdate=true;return t;};
function bodenTex(D,saat,stark,malen,wolk=.55){
  const key=[D,saat,stark,wolk,GKL,String(malen)].join('|'),alt=BESUCH_SP.get(key);if(alt)return kachel(alt.slice(),D);
  const c=document.createElement('canvas');c.width=c.height=D;const g=c.getContext('2d'),r=mulberry(saat);
  g.fillStyle='rgb(128,40,0)';g.fillRect(0,0,D,D);g.lineCap='round';
  const rund=(x,y,m,f)=>{for(let ox=-D;ox<=D;ox+=D)for(let oy=-D;oy<=D;oy+=D){if(x+ox+m<0||x+ox-m>D||y+oy+m<0||y+oy-m>D)continue;f(x+ox,y+oy);}};   // nahtlos über die Ränder
  malen(g,r,D,rund);
  const p=g.getImageData(0,0,D,D).data,n=D*D,h=new Float32Array(n),w=new Float32Array(n);let mh=0;
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){const i=y*D+x;
    let v=0,a=1,f=6,t=0;for(let o=0;o<3;o++){v+=a*vnp(x/D*f+saat%7,y/D*f,f);t+=a;a*=.55;f*=2;}v/=t;
    h[i]=p[i*4]/255+(v-.5)*wolk+(hash2(x+saat,y)-.5)*.07;mh+=h[i];
    w[i]=Math.max(0,Math.min(1,p[i*4+1]/255+(vnp(x/D*5,y/D*5+3,5)-.5)*.9));}
  mh/=n;
  const d=new Uint8Array(n*4);
  for(let y=0;y<D;y++){const yu=((y+D-1)%D)*D,yd=((y+1)%D)*D,yc=y*D;for(let x=0;x<D;x++){const i=yc+x,l=(x+D-1)%D,rr=(x+1)%D;
    d[i*4]=Math.max(0,Math.min(255,128+(h[i]-mh)*255));d[i*4+1]=w[i]*255;
    d[i*4+2]=Math.max(0,Math.min(255,128+(h[yc+l]-h[yc+rr])*stark*127));d[i*4+3]=Math.max(0,Math.min(255,128+(h[yu+x]-h[yd+x])*stark*127));}}
  BESUCH_SP.set(key,d.slice());return kachel(d,D);
}
const strich=(g,x,y,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+(y2-y)*.18,(y+y2)/2-(x2-x)*.18,x2,y2);g.stroke();};
const fleck=(g,x,y,a,b,an,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,an,0,TAU);g.fill();};
const TG=bodenTex(512,11,.8,(g,r,D,rund)=>{   // Wiese: feines Korn aus Erde, Steinchen und kurzen geraden Halmen
  for(let k=0;k<5000;k++){const x=r()*D,y=r()*D,a=1+r()*2.6;rund(x,y,a,(X,Y)=>fleck(g,X,Y,a,a*(.55+r()*.4),r()*3,'rgba('+(70+r()*120|0)+','+(20+r()*60|0)+',0,.6)'));}
  for(let k=0;k<9000;k++){const x=r()*D,y=r()*D,an=r()*TAU,L=2+r()*5,lum=80+r()*r()*140|0,warm=r()<.12?150+r()*90|0:r()*60|0,X2=Math.cos(an)*L,Y2=Math.sin(an)*L;
    rund(x,y,L,(X,Y)=>{g.strokeStyle='rgb('+lum+','+warm+',0)';g.lineWidth=.9+r()*.9;g.beginPath();g.moveTo(X,Y);g.lineTo(X+X2,Y+Y2);g.stroke();});}
  for(let k=0;k<260;k++){const x=r()*D,y=r()*D,a=1.2+r()*r()*3,lum=140+r()*80|0;rund(x,y,a+2,(X,Y)=>{fleck(g,X+.8,Y+1.2,a,a*.75,0,'rgba(40,30,0,.55)');fleck(g,X,Y,a,a*.75,0,'rgb('+lum+',50,0)');});}
},.12);
const TE=bodenTex(512,23,2.2,(g,r,D,rund)=>{   // trockene Erde: Schollen, Steinchen, Risse
  for(let k=0;k<700;k++){const x=r()*D,y=r()*D,a=4+r()*r()*30;rund(x,y,a,(X,Y)=>fleck(g,X,Y,a,a*(.5+r()*.5),r()*3,'rgba('+(70+r()*120|0)+','+(r()*120|0)+',0,.3)'));}
  for(let k=0;k<900;k++){const x=r()*D,y=r()*D,a=1+r()*r()*r()*9,an=r()*3,lum=120+r()*100|0;
    rund(x,y,a+3,(X,Y)=>{fleck(g,X+1.4,Y+2,a,a*.7,an,'rgba(30,30,0,.55)');fleck(g,X,Y,a,a*.7,an,'rgb('+lum+',60,0)');});}
  for(let k=0;k<14;k++){let x=r()*D,y=r()*D,an=r()*TAU;for(let s=0;s<6;s++){an+=(r()-.5)*1.4;const x2=x+Math.cos(an)*9,y2=y+Math.sin(an)*9,X=x,Y=y;rund(X,Y,12,(a,b)=>strich(g,a,b,a+x2-X,b+y2-Y,1,'rgba(45,40,0,.5)'));x=x2;y=y2;}}
});
const TR=bodenTex(256,37,3,(g,r,D,rund)=>{   // Fels: kantige Schichten, Klüfte, Flechten
  for(let k=0;k<260;k++){const x=r()*D,y=r()*D,a=6+r()*r()*40,lum=70+r()*130|0,pts=[];for(let q=0;q<6;q++){const an=q/6*TAU+r()*.6,rr=a*(.55+r()*.7);pts.push([Math.cos(an)*rr,Math.sin(an)*rr*.55]);}
    const wm=r()<.1?150:r()*50|0;rund(x,y,a*1.3,(X,Y)=>{g.fillStyle='rgba('+lum+','+wm+',0,.55)';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X+p[0],Y+p[1]):g.moveTo(X+p[0],Y+p[1]));g.fill();});}
  for(let k=0;k<34;k++){let x=r()*D,y=r()*D,an=(r()-.5)*1.2;for(let q=0;q<4;q++){an+=(r()-.5)*.9;const dx=Math.cos(an)*7,dy=Math.sin(an)*7;rund(x,y,9,(X,Y)=>strich(g,X,Y,X+dx,Y+dy,1,'rgba(45,30,0,.45)'));x+=dx;y+=dy;}}
  for(let k=0;k<500;k++){const x=r()*D,y=r()*D,a=.8+r()*r()*4,lum=70+r()*140|0;rund(x,y,a+2,(X,Y)=>fleck(g,X,Y,a,a*.7,r()*3,'rgba('+lum+',30,0,.6)'));}
});
const TP=bodenTex(256,41,2.4,(g,r,D,rund)=>{   // Weg/Matsch: glattgetretene Erde, Kies, feuchte Flecken
  for(let k=0;k<200;k++){const x=r()*D,y=r()*D,a=6+r()*26;rund(x,y,a,(X,Y)=>fleck(g,X,Y,a,a*(.4+r()*.5),r()*3,'rgba('+(80+r()*100|0)+','+(r()*100|0)+',0,.3)'));}
  for(let k=0;k<700;k++){const x=r()*D,y=r()*D,a=.8+r()*r()*4,an=r()*3,lum=110+r()*110|0;rund(x,y,a+2,(X,Y)=>{fleck(g,X+1,Y+1.4,a,a*.75,an,'rgba(40,30,0,.5)');fleck(g,X,Y,a,a*.75,an,'rgb('+lum+',50,0)');});}
});
const cloudTex=(function(){
  const D=256,d=new Uint8Array(D*D*4);
  const fbm=(x,y,f,o)=>{let v=0,a=.5,t=0;for(let k=0;k<o;k++){v+=a*vnp(x*f,y*f,f);t+=a;a*=.55;f*=2;}return v/t;};
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){const u=x/D,v=y/D,wu=fbm(u+.31,v+.77,4,3)-.5,wv=fbm(u+.13,v+.41,4,3)-.5;
    const c=fbm(u+wu*.16,v+wv*.16,3,6),i=(y*D+x)*4;
    d[i]=d[i+2]=fbm(u,v,9,4)*255;d[i+1]=Math.max(0,Math.min(1,(c-.32)*2.4))*255;d[i+3]=255;}
  return kachel(d,D);
})();
/* Wolkenschatten und Dunst (von allen Landschaftsmaterialien geteilt) */
const UCS={value:.3},ULU={uCloud:{value:cloudTex},uCS:UCS,uWT:UWT,uKam:{value:camera.position}};   // uKam: Three.js r128 setzt cameraPosition bei Lambert-Materialien nicht (blieb 0,0,0)
const WSDECL='uniform sampler2D uCloud;uniform float uCS;uniform vec3 uKam;\nfloat wsch(vec2 p,float t){return 1.0-uCS*smoothstep(.35,.75,texture2D(uCloud,p*.0021+t*vec2(.0024,.0009)).g);}\n'
  // großflächige Farbflecken (zwei Maßstäbe, glattes Rauschen): Gelände und Gras bekommen dieselben
  +'vec3 makroAus(vec4 a,vec4 b){return (1.0+(a.r-.5)*.35+(b.r-.5)*.5)*mix(vec3(1.0),vec3('+(GKL==='schnee'?'.93,.95,1.0':bildAn('farbe')&&GKL!=='wueste'?'1.06,1.005,.87':'1.12,1.02,.8')+'),smoothstep(.2,.8,b.g));}\n'
  +'vec3 makro(vec2 p){return makroAus(texture2D(uCloud,p*.027+vec2(.37,.11)),texture2D(uCloud,p*.0061+vec2(.61,.27)));}\n';
const DUNST=(y)=>`#include <fog_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.3*smoothstep(70.,480.,fogDepth)*(1.0-smoothstep(-1.,8.,${y})));`;
/* gemeinsame Boden-Uniforms (Gelände und Gras färben gleich) */
const GCOL=({steppe:[[126,114,70],[154,134,86],[94,86,54],[134,108,78],[128,118,104]],wueste:[[166,134,92],[184,152,106],[146,118,84],[158,126,88],[140,120,98]],
  wald:[[66,76,46],[98,98,64],[52,56,38],[104,86,62],[112,110,102]],gemaessigt:[[78,86,52],[116,109,72],[58,61,41],[112,88,62],[128,124,114]],schnee:[[160,170,184],[138,144,150],[112,122,130],[100,96,92],[120,124,132]]})[GKL]||[[92,94,58],[142,126,88],[70,69,47],[140,113,80],[134,126,112]];
if(bildAn('farbe')){const N={gemaessigt:[[74,88,49],[112,110,72],[47,62,36],[110,92,70],[130,124,112]],mittelmeer:[[90,97,59],[132,124,92],[60,73,45],[124,107,86],[134,126,112]],
  wald:[[58,80,40],[102,108,58],[40,57,31],[104,82,56],[112,110,102]],steppe:[[122,115,74],[150,138,100],[90,92,57],[130,108,82],[128,118,104]],wueste:[[174,140,96],[196,166,118],[138,108,78],[160,124,88],[140,120,100]]};
  if(!GEL||GKL!=='schnee'){const n=N[GKL]||N.mittelmeer;for(let i=0;i<5;i++)GCOL[i]=n[i];}}
const GU={uFeld:{value:feldTex},uFR:{value:LP?new THREE.Vector2(Math.cos(LP.feld),-Math.sin(LP.feld)):new THREE.Vector2(1,0)},uWg:{value:new THREE.Vector4(WG[0],WG[1],WG[2],WG[3])},uSplat:{value:splTex},uSplO:{value:new THREE.Vector2(-HX,-HZ)},uSplK:{value:new THREE.Vector2(1/(2*HX),1/(2*HZ))},uDet:{value:TG},
  uC0:{value:lin(...GCOL[0])},uC1:{value:lin(...GCOL[1])},uC2:{value:lin(...GCOL[2])},uC3:{value:lin(...GCOL[3])},uC4:{value:lin(...GCOL[4])}};
const GDECL='uniform sampler2D uFeld;uniform vec2 uFR;uniform vec4 uWg;uniform sampler2D uSplat;uniform sampler2D uDet;uniform vec2 uSplO;uniform vec2 uSplK;uniform vec3 uC0;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;uniform vec3 uC4;\n'
  +'vec3 groundCol(vec4 sp){vec3 c=mix(uC0,uC1,sp.g);c=mix(c,uC2,sp.b);c=mix(c,uC3,sp.r);return mix(c,uC4,sp.a);}\n';
const HDECL='uniform sampler2D uHM;uniform vec2 uHS;uniform vec2 uHO;\n'
  +'float hgt(vec2 p){vec2 q=clamp((p-uHO)*0.5,vec2(0.0),uHS-vec2(1.001));vec2 i=floor(q);vec2 f=q-i;\n'
  +'float a=texture2D(uHM,(i+.5)/uHS).r;float b=texture2D(uHM,(i+vec2(1.,0.)+.5)/uHS).r;float c=texture2D(uHM,(i+vec2(0.,1.)+.5)/uHS).r;float d=texture2D(uHM,(i+vec2(1.,1.)+.5)/uHS).r;\n'
  +'return a+(b-a)*f.x+(c-a)*f.y+(a-b-c+d)*f.x*f.y;}\n';
/* Kornfelder (29.12.): gemeinsame Formeln für Boden, Halme und Büschel – Feldränder unregelmäßig (kwarp), schmale gewundene Trampelpfade (kpfad, Abstand in m), Flecken im Bestand (kton: grünlich bis goldreif) */
const KW=bildAn('boden')?.2:1,kwarp=(x,z)=>[x+KW*(1.6*Math.sin(z*.117+1.3)+.9*Math.sin(z*.41+x*.13)),z+KW*(1.6*Math.sin(x*.103)+.9*Math.sin(x*.37-z*.17))];
const kpfad=(x,z)=>{const q=x*.78-z*.62,p=(x*.62+z*.78+5*Math.sin(q*.047)+1.2*Math.sin(q*.19))/57;return Math.abs(p-Math.floor(p)-.5)*57;};
const KFORM='vec2 kwarp(vec2 w){return w+'+KW.toFixed(2)+'*vec2(1.6*sin(w.y*.117+1.3)+.9*sin(w.y*.41+w.x*.13),1.6*sin(w.x*.103)+.9*sin(w.x*.37-w.y*.17));}\n'
  +'float kpfad(vec2 w){float q=w.x*.78-w.y*.62;return abs(fract((w.x*.62+w.y*.78+5.*sin(q*.047)+1.2*sin(q*.19))/57.)-.5)*57.;}\n';
const KTON='vec3 kton(vec2 w){float a=texture2D(uCloud,w*.0113+vec2(.19,.43)).r,b=texture2D(uCloud,w*.043+vec2(.7,.1)).g;return mix(vec3(.84,.95,.98),vec3(1.04,1.03,1.06),smoothstep(.36,.64,a))*(1.+(b-.5)*.36);}\n';
const HU={uHM:{value:hmTex},uHS:{value:new THREE.Vector2(GNX,GNZ)},uHO:{value:new THREE.Vector2(-HX,-HZ)}};
const GMATS=[];   // alle Materialien, die beim Wechsel der Grafikstufe neu übersetzt werden müssen

/* ---- Gelände-Netz (6 m) + Außenfläche ---- */
const matGel=new THREE.MeshLambertMaterial({color:0xffffff});   // Licht je Eckpunkt, Schatten je Bildpunkt; das Relief steckt in der Farbe (billiger als Phong + Normalen, wichtig fürs iPad)
matGel.defines={SONK_BODEN:''};
const GRUEN=bildAn('boden')&&GKL!=='schnee'&&GKL!=='wueste';
/* Wiese aus der Luft (30.12.): Fotoaufnahmen (Poly Haven, CC0) statt gerechnetem Rauschen. Rot: Helligkeit, Grün: Anteil Grün gegen Stroh, Blau: Erde. Fehlt das Bild, bleibt der gerechnete Boden. */
const WLU={uWL:{value:TG},uWLk:{value:0}};
if(GRUEN){const i=new Image();i.onload=()=>{i.onload=null;const t=new THREE.Texture(i);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANISO;t.needsUpdate=true;TEXS.push(t);WLU.uWL.value=t;WLU.uWLk.value=BQ.get('wl')==='0'?0:1;};i.src=AS+'tex/wiese_luft.webp';}
matGel.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,GU,ULU,KORNU,GRUEN?WLU:{},{uSo:{value:SD},uTE:{value:TE},uTR:{value:TR},uTP:{value:TP}});
  if(BU){const T=BURG.texturen();sh.uniforms.uFels={value:T.fels};sh.uniforms.uBG={value:T.gras};sh.uniforms.uBE={value:T.erde};}
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+(GRT?'attribute float aGr;varying float vGr;':'')+'varying vec3 vWP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;'+(GRT?'vGr=aGr;':'')+(GRUEN?'vFeu=aFeu;':''));
  if(BU)sh.vertexShader='attribute vec3 aM;attribute float aB;varying vec3 vBm;varying float vB;varying vec3 vGn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBm=aM;vB=aB;vGn=mat3(modelMatrix)*objectNormal;');
  if(GRUEN){sh.vertexShader='attribute float aFeu;varying float vFeu;\n'+sh.vertexShader;sh.fragmentShader='varying float vFeu;\n'+sh.fragmentShader;}
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(GRT?'varying float vGr;':'')+KORNGL+(BU?'uniform sampler2D uFels;uniform sampler2D uBG;uniform sampler2D uBE;varying vec3 vBm;varying float vB;varying vec3 vGn;':'')+(GRUEN?'uniform sampler2D uWL;uniform float uWLk;':'')+'varying vec3 vWP;uniform sampler2D uTE;uniform sampler2D uTR;uniform sampler2D uTP;uniform float uWT;uniform vec3 uSo;uniform sampler2D uTrit;\n'+GDECL+WSDECL+KFORM+KTON)
    .replace('#include <map_fragment>',`${GRT?'if(vGr>.3)discard;':''}
vec2 w=vWP.xz;
float dd=length(vWP-uKam);
float fk=smoothstep(25.,130.,dd);
vec4 mA=texture2D(uCloud,w*.027+vec2(.37,.11));
vec4 mB=texture2D(uCloud,w*.0061+vec2(.61,.27));
vec4 sp=texture2D(uSplat,(w+(mA.rg-.5)*1.2-uSplO)*uSplK);
${GEL?`float au=smoothstep(-8.,34.,max(abs(w.x)-${HX.toFixed(1)},abs(w.y)-${HZ.toFixed(1)}));   // jenseits der Bodenkarte: Wälder und Felder aus Rauschen
vec4 mC=texture2D(uCloud,w*.0021+vec2(.13,.71));
sp=mix(sp,vec4(0.,clamp(mB.r*1.5-.35,0.,1.),smoothstep(${(.72-LWALD*.42).toFixed(3)},${(.80-LWALD*.42).toFixed(3)},mC.r*.7+mA.r*.3),0.),au);`:''}
${GRUEN?'sp.gb=texture2D(uSplat,(w+(mA.rg-.5)*13.+(texture2D(uDet,w*.052).rg-.5)*11.+(texture2D(uDet,w*.19+.3).gr-.5)*3.5-uSplO)*uSplK).gb;\n':''}vec4 fe=texture2D(uFeld,(kwarp(w)-uSplO)*uSplK);
vec4 tG=(texture2D(uDet,w*.37)+texture2D(uDet,mat2(.8,.6,-.6,.8)*w*.149+vec2(.19,.43)))*.5;
vec4 tE=vec4(.5),tR=vec4(.5);
tE=texture2D(uTE,w*.23);
if(sp.a>.02)tR=texture2D(uTR,w*.16);
float hG=(tG.r-.5)*2.3,hE=tE.r-.5;
float wd=clamp((sp.r-.5)*1.9+.5+(hE-hG)*1.1,0.,1.)*step(.02,sp.r);
float wr=clamp((sp.a-.5)*2.2+.5+(tR.r-.5)*1.2,0.,1.)*step(.02,sp.a);
float dry=clamp(sp.g*${GRUEN?'.5':'1.'}+(mA.r-.5)*.8*step(.02,sp.g)+(tG.g-.45)*.35,0.,1.);
float lk=1.0-fk*.75;
vec3 c=mix(uC0,uC1,dry);
// 23.12.: Struktur auf drei Maßstäben – Horste (dunkel), dürre Stellen (hell) und zertretene Erde, wo Heere lagern
vec4 tH=texture2D(uDet,mat2(.6,.8,-.8,.6)*w*.058+vec2(.31,.07));
vec4 mD=texture2D(uCloud,w*.0135+vec2(.23,.79));
c*=1.0+(tH.r-.5)*1.25*(1.0-fk*.45);
${GRUEN?`{float feu=clamp(vFeu+(mD.r-.5)*.45+(mA.g-.5)*.3,-1.,1.);   // 29.12.: Farbe folgt dem Gelände – satt in Senken, strohig auf Kuppen, weich dazwischen
c=mix(c,uC0*vec3(.94,1.0,.70),smoothstep(.0,.8,feu)*.45);
float h3=texture2D(uCloud,w*.011).r;c*=1.+clamp((h3-texture2D(uCloud,w*.011+normalize(uSo.xz)*.05).r)*2.2,-.17,.22)*(1.-smoothstep(220.,420.,dd));   // Bodenwellen: nur im Licht überzeichnet
c=mix(c,uC1*vec3(1.10,1.03,.86),smoothstep(.05,.8,-feu)*.6);
// Büschel, Strich und kleine Wellen: Helligkeit gegen den Nachbarn zur Sonne hin, so bekommt jeder Horst eine Licht- und eine Schattenseite (bleibt aus Spielhöhe sichtbar)
vec2 so=normalize(uSo.xz),b1=w*.085,b2=mat2(.8,.6,-.6,.8)*w*.031+.37;
float h1=texture2D(uDet,b1).r,h2=texture2D(uDet,b2).g,e1=h1-texture2D(uDet,b1+so*.055).r,e2=h2-texture2D(uDet,b2+mat2(.8,.6,-.6,.8)*so*.06).g;
float strich=texture2D(uDet,vec2(dot(w,vec2(.91,.41))*.21,dot(w,vec2(-.41,.91))*.047)).r-.5,nk=1.-smoothstep(170.,330.,dd);
c*=1.+(clamp(e1*3.0+e2*2.4,-.45,.48)+strich*.38-smoothstep(.54,.72,h1)*.30+(h2-.5)*.30)*nk;
float horst=smoothstep(.60,.72,texture2D(uDet,w*.047+.21).g*.62+mD.g*.38);c=mix(c,uC2*vec3(.95,.90,.98)*(.93+e1*1.4),horst*.38*nk);
float blu=smoothstep(.70,.80,texture2D(uDet,w*.19+.6).r)*smoothstep(.56,.70,mA.r*.5+mB.g*.5)*(1.-smoothstep(110.,190.,dd));c=mix(c,mix(vec3(.62,.56,.34),vec3(.50,.20,.12),step(.55,mD.b)),blu*.5);
float gu=clamp((c.g-c.b)*2.2,0.,1.)*step(c.r,c.g*1.04);c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.0,.78),gu*.30);
if(uWLk>0.){vec4 p1=texture2D(uWL,w*.083),p2=texture2D(uWL,mat2(.8,.6,-.6,.8)*w*.0247+.3),p3=texture2D(uWL,mat2(.6,-.8,.8,.6)*w*.0071+.6);
  float gi=clamp(.72+(p1.g-.5)*.7*(1.-fk*.4)+(p2.g-.5)*1.25+(p3.g-.5)*1.15-dry*.62+feu*.30,0.,1.);
  vec3 cf=mix(uC1*vec3(1.03,.98,.84),uC0*vec3(.98,1.,.88),gi);cf=mix(cf,uC2*vec3(1.02,.98,.86),horst*.30+smoothstep(.62,.85,p3.r)*.25);
  cf=mix(cf,uC3*(1.+(p1.b-.5)*1.2),smoothstep(.36,.16,p2.g*.6+p1.g*.4)*.55);
  cf*=1.+(p1.r-.5)*1.15*(1.-fk*.35)+(p2.r-.5)*.95+(p3.r-.5)*.55;
  cf*=1.+(clamp(e1*1.5+e2*1.6,-.24,.26)+strich*.12)*nk;cf*=1.+clamp((h3-texture2D(uCloud,w*.011+normalize(uSo.xz)*.05).r)*2.2,-.17,.22)*(1.-smoothstep(220.,420.,dd));
  c=mix(c,cf,uWLk*.88);}
{float ly=dot(c,vec3(.3,.59,.11)),lm=dot(mix(uC0,uC1,.45),vec3(.3,.59,.11));c*=mix(1.0,clamp(lm/max(ly,.004),.6,1.6),.26);c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.15);}   // 30.12.: harte gelbgrüne Flecken und Sättigung zurück – der Blick soll auf die Truppen fallen
}`:
`c=mix(c,uC1*vec3(1.22,1.14,.86),smoothstep(.54,.72,mD.r*.6+mA.r*.4+(tH.g-.4)*.25)*.6);
c=mix(c,uC0*vec3(.66,.72,.62),smoothstep(.55,.73,(1.0-mD.r)*.55+mA.g*.2+tG.g*.3)*${GKL==='wueste'&&bildAn('boden')?'.14':'.45'});`}
float kfur=0.;vec2 kfell=vec2(0.);
float tritt=(1.0-smoothstep(.5,1.25,length(w/vec2(130.,85.))))*smoothstep(.50,.68,mD.r*.45+mA.r*.45+(tH.r-.5)*.5+.04);
c=mix(c,uC3*(1.12+(tE.r-.5)*.5+(hG*.5+tH.r-.5)*lk),tritt*${GKL==='wueste'&&bildAn('boden')?'.30':'.72'}*(1.0-sp.b));
c*=mix(vec3(1.0),vec3(1.3,1.08,.68),smoothstep(.45,.95,tG.g)*${GRUEN&&bildAn('farbe')?'.34':'.55'}*lk);
c*=1.0+hG*${GRUEN?'mix(1.25,.70,uWLk)':'1.25'}*lk;
${LACKER>0?`if(au>.01){vec2 q=vec2(dot(w,uFR),dot(w,vec2(-uFR.y,uFR.x)))+(mB.rg-.5)*16.+(mA.gr-.5)*5.;q.y+=30.*floor(q.x/86.);vec2 fz=floor(q/vec2(86.,120.)),fr=abs(fract(q/vec2(86.,120.))-.5);
  float hh=fract(sin(dot(fz,vec2(12.9898,78.233)))*43758.5453);
  vec3 fc=hh<.4?vec3(${FELDC[0].map(v=>(v/255).toFixed(3))}):hh<.7?vec3(${FELDC[1].map(v=>(v/255).toFixed(3))}):vec3(${FELDC[2].map(v=>(v/255).toFixed(3))});
  float fa=step(fract(hh*7.31),${(LACKER*.9).toFixed(3)})*(1.-smoothstep(.44,.495,max(fr.x,fr.y)))*au*(1.-smoothstep(7.,16.,vWP.y))*(1.-smoothstep(500.,1500.,length(w)));
  fe=mix(fe,vec4(fc,1.),au);fe.a=mix(fe.a,fa,au);}
fe.a=smoothstep(.34,.66,fe.a+(tG.r-.45)*.55+(tH.g-.45)*.5);
float fq=dot(w,uFR)+(mA.g-.5)*.55+(tH.r-.5)*.22,fu=sin(fq*8.4),fb=sin(fq*.73+(mB.g-.5)*3.);   // enge Saatreihen, darüber nur schwach die breiten Bahnen der Schnitter
{float zl=1.-smoothstep(60.,190.,dd),br=smoothstep(.35,.62,tH.r*.55+tG.r*.45),lu=smoothstep(.50,.70,mD.r*.5+tH.g*.3+mA.b*.2);   // 25.12.: Reihen sichtbar, dazwischen Erde, ausgetretene und verkrautete Stellen statt glatter Fläche
vec3 fz=fe.rgb*(1.0+hG*1.15*lk)*(1.0+(mB.r-.5)*.5);fz=mix(fz,fz*vec3(.62,.60,.58),smoothstep(-.1,.75,fu)*(.26+.40*br)*mix(.38,1.,step(fe.g,fe.r))*(1.-smoothstep(22.,80.,dd)));fz*=1.+fb*.055*(.4+br)*zl+(tH.r-.5)*.34*lk+(mD.g-.5)*.22;fz=mix(fz,uC3*(1.05+hE*.8*lk),lu*.42);
${KORN_DA?`{float kr=kreif(fe),er=step(fe.g,fe.r)*(1.-kr),wt=1.-smoothstep(35.,120.,dd);   // 28.12.: reifes Korn als helles Fell mit Windwellen, Stoppel und Acker mit Furchen
vec4 tK=texture2D(uDet,vec2(dot(w,uFR)*.9,dot(w,vec2(-uFR.y,uFR.x))*.34));
// 29.12.: aus der Höhe eine ruhige Fläche mit Saatreihen, Flecken, Farbspiel und Windwellen; Pfade; niedergetretenes Korn liegt als Stroh mit Erde darin
fz*=1.+kr*((tK.r-.5)*.55*(1.-smoothstep(60.,200.,dd))+.09*sin(dot(w,vec2(.8,.6))*.33-uWT*1.5+mA.g*7.)*sin(dot(w,vec2(-.6,.8))*.11+mB.r*5.)+.02);
fz*=mix(vec3(1.0),vec3(.98,1.04,1.22)*kton(w)*(1.0+.11*sin(fq*5.45)*(1.-smoothstep(70.,230.,dd))),kr);
{float tr=texture2D(uTrit,(w-uSplO)*uSplK).r*kr;if(tr>.01){vec4 tS=texture2D(uDet,mat2(.8,.6,-.6,.8)*w*vec2(.53,.19));float q=smoothstep(.04,.62,tr+(tH.r-.5)*.5+(tS.r-.5)*.3);
  vec3 st=fe.rgb*vec3(.66,.58,.46)*(1.+(tS.g-.5)*.9+(tK.g-.5)*.5);st=mix(st,uC3*.95,smoothstep(.55,.9,tr+(tG.r-.5)*.8)*.55);fz=mix(fz,st,q*.85);}}
fz=mix(fz,uC3*(1.12+(tG.r-.5)*.6),kr*(1.-smoothstep(.35,.95,kpfad(w)+(tH.g-.5)*.5))*.8);
{vec2 ws=w+normalize(uSo.xz)*1.5;vec4 fs=texture2D(uFeld,(kwarp(ws)-uSplO)*uSplK);fz*=1.-.34*kreif(fs)*step(.6,fs.a)*(1.-kr*step(.6,fe.a));}   // Schatten des stehenden Korns neben dem Feld
float fw=sin(fq*5.2);fz*=1.+er*fe.a*wt*fw*.06;kfur=er*fe.a*wt*cos(fq*5.2)*.10;kfell=(tK.ba-.5)*kr*fe.a*1.6*(1.-smoothstep(60.,200.,dd));}`:''}
${GRUEN?`{float er=step(fe.g,fe.r)*${KORN_DA?'(1.-kreif(fe))':'1.'};   // Äcker lesbar als Äcker: dunklere Scholle, breite Furchenbänder auch aus der Höhe, Rain am Feldrand
fz*=mix(vec3(1.),vec3(.80,.76,.66)*(1.+.14*sin(fq*2.1+mB.g*2.)*(1.-smoothstep(110.,260.,dd))),er);
c*=1.-.26*smoothstep(.02,.42,fe.a)*(1.-smoothstep(.45,.95,fe.a));
if(uWLk>0.){vec4 q1=texture2D(uWL,w*.097+.2),q2=texture2D(uWL,mat2(.6,.8,-.8,.6)*w*.027+.7);fz*=1.+uWLk*((q1.b-.5)*.75+(q2.b-.5)*.85+(q2.r-.5)*.45)*(1.-smoothstep(200.,420.,dd));fz=mix(fz,fz*vec3(.86,1.,.80),smoothstep(.60,.80,q2.g)*.6*uWLk);}   // Stoppel und Acker: Bodenflecken und Unkraut aus der Luftaufnahme
}`:''}
c=mix(c,fz,fe.a*(.93-.45*smoothstep(.56,.74,mA.r*.5+mD.g*.5)));}`:''}
c=mix(c,uC2*(1.0+(hE*.9+hG*.5)*lk),sp.b);
${GKL==='wueste'?`{float rf=smoothstep(.40,.62,mD.r*.6+mB.r*.4)*(1.-smoothstep(70.,220.,dd)),wq=dot(w,vec2(.82,.57))*4.4+(mA.r-.5)*8.+(mB.g-.5)*16.+(tH.g-.5)*2.4,rs=sin(wq);   // 25.12.: Windrippen im Sand, dazwischen Kiesflächen, lange Dünenrücken
c*=1.+(rs*.115+pow(max(0.,rs),6.)*.10)*rf;float ki=smoothstep(.52,.66,(1.-mD.r)*.6+mB.b*.4+(tG.g-.45)*.3);c=mix(c,vec3(.36,.27,.185)*(.72+tE.r*.62+(tG.r-.5)*.5*lk),ki*.62);
float du=sin(dot(w,vec2(.78,-.62))*.062+(mB.r-.5)*7.+(mD.g-.5)*2.);c*=1.+.17*du*abs(du)+.10*smoothstep(.86,1.,du);}`:''}
c=mix(c,uC3*(1.0+(hE*1.9+hG*.35)*lk),wd);
c=mix(c,uC4*(1.0+(tR.r-.5)*1.6*lk),wr);
vec2 nx=mix(tG.ba-.5,tE.ba-.5,max(wd,sp.b*.6));nx=mix(nx,(tR.ba-.5)*1.4,wr);
// Feldwege: festgetretene Spur mit zwei Fahrrinnen und Grasnarbe in der Mitte
float z1=uWg.x+18.*sin(w.x*.011+uWg.y)+6.*sin(w.x*.037+uWg.y),x2=uWg.z+16.*sin(w.y*.016+uWg.w)+5.*sin(w.y*.05+uWg.w-1.);
float pd=min(abs(w.y-z1)*.95,abs(w.x-x2)*.95)+(mA.g-.5)*.9;
if(pd<3.4){
  vec4 tP=texture2D(uTP,w*.29);
  float k=(1.-smoothstep(1.3,3.0,pd+(.5-tP.r)*1.4))*smoothstep(.15,.6,sp.r);
  float rin=1.-smoothstep(.1,.5,abs(pd-.85));
  float mitte=(1.-smoothstep(.1,.55,pd))*smoothstep(.3,.6,tG.r+mA.r*.3);
  vec3 pc=uC3*(1.08+(tP.r-.5)*1.1*lk)*(1.0-rin*.3);
  pc=mix(pc,mix(uC0,uC1,.6)*(1.0+hG*lk),mitte*.75);
  c=mix(c,pc,k);${GRUEN?'\n  c*=1.-.30*smoothstep(.04,.5,k)*(1.-smoothstep(.5,.98,k))*(1.-smoothstep(120.,260.,dd));   // Wegrand mit Kante':''}
  nx=mix(nx,tP.ba-.5,k);
}
${WET==='regen'?`{float eb=1.-smoothstep(.03,.12,abs(dFdx(vWP.y))/max(length(dFdx(vWP.xz)),1e-4)+abs(dFdy(vWP.y))/max(length(dFdy(vWP.xz)),1e-4));
  float pf=smoothstep(.60,.66,texture2D(uTP,w*.031+.37).r*.5+texture2D(uTP,w*.11).r*.3+mB.g*.16+sp.r*.1)*eb;float lu=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(lu)*vec3(1.2,1.02,.76),.5)*1.12;c*=mix(vec3(.84,.85,.88),vec3(.66),sp.r*.5);   // nass, aber lesbar: Grün stumpfer, matschiger
  vec3 vv=normalize(uKam-vWP);float fr=pow(1.-clamp(vv.y,0.,1.),2.);float rp=texture2D(uTP,w*.9+uWT*vec2(.21,.13)).r;
  c=mix(c,mix(c*.55,fogColor*(.42+.16*rp),.22+.5*fr),pf*.75);nx*=1.-pf;
  ${LICHT_ALT?'':'c=mix(c,fogColor*(.50+.14*rp),pow(1.-clamp(vv.y,0.,1.),4.)*(.10+.30*max(sp.r,wd))*eb*(1.-pf)*(1.-smoothstep(60.,260.,dd)));   // 27.12.: nasse Erde und Wege glänzen im flachen Blick\n'}}`:''}
${WET==='schnee'&&GKL!=='schnee'?`{float sn=smoothstep(.30,.62,mA.g*.5+mB.r*.35+(tG.r-.4)*.6)*(1.-sp.b*.5);c=mix(c*.86,vec3(.67,.69,.73)*(1.+hG*.3*lk),sn*.8);}`:''}
{float fw=smoothstep(380.,820.,length(w));if(fw>0.){vec2 a=w*.0093,b=w*.031;vec2 i1=floor(a),f1=fract(a);f1=f1*f1*(3.-2.*f1);vec2 i2=floor(b),f2=fract(b);f2=f2*f2*(3.-2.*f2);
#define FH(p) fract(sin(dot(mod(p,97.),vec2(12.9898,78.233)))*4375.85)
  float n1=mix(mix(FH(i1),FH(i1+vec2(1,0)),f1.x),mix(FH(i1+vec2(0,1)),FH(i1+vec2(1,1)),f1.x),f1.y),n2=mix(mix(FH(i2),FH(i2+vec2(1,0)),f2.x),mix(FH(i2+vec2(0,1)),FH(i2+vec2(1,1)),f2.x),f2.y),nn=n1*.62+n2*.38;
  vec3 fa=mix(mix(uC1,uC0,n2)*.95,${GKL==='wueste'?'uC1*vec3(.80,.74,.66)':'uC0*vec3(.42,.50,.40)'},smoothstep(.44,.60,nn));fa=mix(fa,uC4*.9,smoothstep(.80,.92,n2)*.5);c=mix(c,fa*(.86+.3*n2),fw);nx*=1.-fw;}}
// 25.12.: flach gesehen werden Farbflecken und Wolkenschatten in der Ferne zu Streifen: dort in ruhige, großflächige Töne übergehen
// 27.12.: Die Sonne streicht über den Boden – Furchen, Büschel und Schollen bekommen eine helle und eine dunkle Seite
vec2 rn=nx*1.55*(1.0-fk)+(tH.ba-.5)*1.15*(1.0-smoothstep(120.,320.,dd))*(1.-sp.b*.5);
float sonne=1.0;
${KORN_DA?'rn+=uFR*kfur+kfell;':''}
${LACKER>0?'rn+=uFR*cos(fq*8.4)*fe.a*(.10+.16*smoothstep(.60,.42,mD.r*.5+tH.g*.3+mA.b*.2))*(1.-.85*smoothstep(24.,80.,dd))*(1.-smoothstep(80.,170.,dd));':''}
{vec3 bn=normalize(vec3(rn.x,1.,rn.y));float so=dot(bn,uSo)/max(uSo.y,.22);sonne=clamp(1.+(so-1.)*${WET==='regen'?'.35':GKL==='schnee'?'.55':'.85'},.46,1.62);sonne*=1.-.30*smoothstep(.10,-.22,hG+(tH.r-.5)*.8)*(1.-fk);}
float fern=smoothstep(170.,520.,dd)*(1.0-smoothstep(.10,.32,(uKam.y-vWP.y)/max(dd,1.)));
vec3 ruh=mix(mix(uC0,uC1,${GKL==='wald'?'.12':GKL==='gemaessigt'?'.22':'.42'}),uC2,${Math.min(.75,(HINT?.7:LWALD*.6)).toFixed(2)});
c=mix(c,ruh*(.94+.12*texture2D(uCloud,w*.0006+.4).r),fern*.86);
c*=mix(makroAus(mA,mB)${GRUEN||(GKL==='wueste'&&bildAn('wolken'))?'':'*wsch(w,uWT)'},vec3(.92),fern*.9)*mix(sonne,1.,fern);
${BU?`if(vB>.01){float n2=texture2D(uCloud,w*.11).r,n1=texture2D(uCloud,w*.031+.3).r;   // Saum zum Burgboden: gleiche Farben wie dort, unregelmäßig ausgeblendet
vec4 bg=texture2D(uBG,w/4.5);bg.rgb*=.6+1.6*texture2D(uBG,w/23.+.4).g;vec3 be=mix(texture2D(uBE,w/4.6).rgb,texture2D(uBE,w/1.3+.5).rgb,.35);
vec3 bc=mix(bg.rgb,be,smoothstep(.25,.75,max(vBm.x,vBm.y)+(n2-.5)*.7))*(.82+.36*n1);c=mix(c,pow(bc,vec3(2.2))*1.12,smoothstep(.05,.95,vB+(n2-.5)*.9*vB*(1.-vB)*4.));}
{vec3 gn=normalize(vGn);vec2 gg=gn.xz/max(gn.y,.08);float ge=length(gg),k0=${GRUEN?'3.2':'1.6'};gg*=(ge<=k0*.35?ge/k0:.35+(ge-k0*.35)/.6)/max(ge,1e-4);vec3 fnn=normalize(vec3(gg.x,1.,gg.y));
float st=smoothstep(.12,.34,1.-fnn.y+(texture2D(uCloud,w*.045).r-.5)*.14)*(1.-fern);
if(st>.001){vec3 aw=normalize(mix(fnn,abs(normalize(cross(dFdx(vWP),dFdy(vWP)))),.7));aw*=aw;aw*=aw;aw/=aw.x+aw.y+aw.z;vec4 ro=texture2D(uFels,vWP.zy/9.)*aw.x+texture2D(uFels,vWP.xz/9.)*aw.y+texture2D(uFels,vWP.xy/9.)*aw.z;
float gr=texture2D(uFels,vWP.zy/37.+.3).a*aw.x+texture2D(uFels,vWP.xz/37.+.3).a*aw.y+texture2D(uFels,vWP.xy/37.+.3).a*aw.z;
ro.rgb*=(.62+.95*(texture2D(uFels,vWP.zy/3.7+.21).a*aw.x+texture2D(uFels,vWP.xz/3.7+.21).a*aw.y+texture2D(uFels,vWP.xy/3.7+.21).a*aw.z));
c=mix(c,pow(ro.rgb*(.76+.6*gr),vec3(2.2))*vec3(.80,.70,.56),st);}}`:''}
diffuseColor.rgb=c;`)
    .replace('#include <fog_fragment>',DUNST('vWP.y'));
};
matGel.customProgramCacheKey=()=>'gelaende22|'+(GRUEN?'n':'')+(BU?'bu':'')+(GRT?'g':'')+(LICHT_ALT?'a':'')+HINT+WET+'|'+(GEL?1:0)+LWALD+'|'+LACKER+GKL+(GEL?GEL.jahr:'');GMATS.push(matGel);
const gelNetz=(function(){
  const g=new THREE.PlaneGeometry(2*HX,2*HZ,FLU?HX/1.5:GEL?HX/2:HX/3,FLU?HZ/1.5:GEL?HZ/2:HZ/3);g.rotateX(-PI/2);   // mit Fluss 3-m-Netz (Bett 12 m breit)
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,H(x,z));grad(x,z);if(GEL){const k=GRUEN?3.2:1.6;_gx*=k;_gz*=k;}const l=Math.hypot(_gx,1,_gz);n.setXYZ(i,-_gx/l,1/l,-_gz/l);}
    if(GRT){const q=new Float32Array(p.count).fill(-4);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);RI.at(x,z);if(_wgd>-1||_wgd<-24)continue;q[i]=Math.max(-4,Math.min(4,_wgd+15.9,-6.3-_wgd,grabenRand()));}g.setAttribute('aGr',new THREE.BufferAttribute(q,1));}
  if(GRUEN){const q=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i),a=(H(x+13,z)+H(x-13,z)+H(x,z+13)+H(x,z-13))/4-h;q[i]=Math.max(-1,Math.min(1,a*1.3-h*.045));}g.setAttribute('aFeu',new THREE.BufferAttribute(q,1));}   // Senke +, Kuppe −
  const m=new THREE.Mesh(g,matGel);m.receiveShadow=true;scene.add(m);return m;
})();
const gelAussen=(function(){
  if(GEL){   // Ringe um das Feld, jeder weiter außen: gleiche Höhenformel, nahtlos am Rand (22.12.)
    const st=FLU?3:4,RD=[];for(let x=-HX;x<HX;x+=st)RD.push([x,-HZ]);for(let z=-HZ;z<HZ;z+=st)RD.push([HX,z]);for(let x=HX;x>-HX;x-=st)RD.push([x,HZ]);for(let z=HZ;z>-HZ;z-=st)RD.push([-HX,z]);
    const K=[1,1.05,1.11,1.18,1.26,1.35,1.46,1.6,1.78,2,2.3,2.7,3.3,4.2,5.6,8,13],n=RD.length,pos=[],nor=[],idx=[];
    for(let k=0;k<K.length;k++)for(let i=0;i<n;i++){const x=RD[i][0]*K[k],z=RD[i][1]*K[k],e=1+k,h=k?hoeheFormel(x,z):H(x,z),gx=1.6*(hoeheFormel(x+e,z)-hoeheFormel(x-e,z))/(2*e),gz=1.6*(hoeheFormel(x,z+e)-hoeheFormel(x,z-e))/(2*e),l=Math.hypot(gx,1,gz);
      pos.push(x,h,z);nor.push(-gx/l,1/l,-gz/l);}
    for(let k=0;k<K.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=k*n+i,b=k*n+j,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
    const m=new THREE.Mesh(g,matGel);m.receiveShadow=true;scene.add(m);return m;
  }
  const sh=new THREE.Shape();sh.moveTo(-4000,-4000);sh.lineTo(4000,-4000);sh.lineTo(4000,4000);sh.lineTo(-4000,4000);sh.closePath();
  const hole=new THREE.Path();hole.moveTo(-HX,-HZ);hole.lineTo(-HX,HZ);hole.lineTo(HX,HZ);hole.lineTo(HX,-HZ);hole.closePath();sh.holes.push(hole);
  const g=new THREE.ShapeGeometry(sh);g.rotateX(-PI/2);
  const m=new THREE.Mesh(g,matGel);m.receiveShadow=true;scene.add(m);return m;
})();
/* Wasserfläche des Flusses: schmaler Streifen auf Wasserhöhe, leicht durchsichtig (Phong, vorhandene Lichter), Ufer verdeckt das Gelände */
/* Spiegelung im Wasser (26.12.): Himmel, Berge, Bäume und Stadt noch einmal von unter der Wasserfläche gesehen, klein und nur jedes zweite Bild; Soldaten und Gelände nicht. Nur auf der höchsten Stufe. */
const USP={uSp:{value:null},uSpM:{value:new THREE.Matrix4()},uSpK:{value:0},uSpH:{value:.32}};let WASSER=0;
function wasserMat(){WASSER++;
  const wc=({schnee:[132,160,176],wueste:[84,150,142],steppe:[100,128,122],wald:[58,104,100]})[GKL]||[84,136,152],truebe=WET==='regen'||WET==='nebel';   // bedeckt: kein Himmelblau, sondern dunkles Graugrün
  const m=new THREE.MeshPhongMaterial({color:lin(...(truebe?(WET==='regen'?[78,88,70]:[104,114,100]):wc)).multiplyScalar(.55),specular:truebe?0x0c0f0f:0x1a2229,shininess:160,transparent:true,opacity:truebe?.82:.58,depthWrite:false,side:THREE.DoubleSide});GMATS.push(m);m.defines={SONK_BODEN:''};
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uDet:{value:TG},uWT:UWT},USP);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform sampler2D uDet;uniform float uWT;uniform sampler2D uSp;uniform mat4 uSpM;uniform float uSpK;uniform float uSpH;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec2 wn=texture2D(uDet,vWP.xz*.11+uWT*vec2(.021,.006)).ba+texture2D(uDet,vWP.xz*.047-uWT*vec2(.011,-.004)).ba-1.0;
normal=normalize((viewMatrix*vec4(wn.x*.22,1.0,wn.y*.22,0.0)).xyz);geometryNormal=normal;`)
      .replace('#include <envmap_fragment>',`float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
outgoingLight=mix(outgoingLight,${truebe?(WET==='regen'?'vec3(.10,.12,.115)':'vec3(.25,.27,.265)'):'vec3(.17,.25,.34)'},fr*.55);diffuseColor.a=mix(diffuseColor.a,.86,fr);
if(uSpK>0.){vec4 rp=uSpM*vec4(vWP.x+wn.x*2.4,uSpH,vWP.z+wn.y*2.4,1.);vec3 rc=texture2D(uSp,clamp(rp.xy/rp.w,.002,.998)).rgb;rc=pow(rc,vec3(2.2))*vec3(.74,.80,.80);float k=uSpK*(.10+.62*fr);outgoingLight=mix(outgoingLight,rc,k);diffuseColor.a=max(diffuseColor.a,min(.92,.62+k));}
#include <envmap_fragment>`);
  };
  m.customProgramCacheKey=()=>'wasser3'+WET;
  return m;
}
const flussWasser=FLU?(function(){
  const NX=GEL?301:121,pos=[],idx=[],nor=[],uv=[];
  for(let i=0;i<NX;i++){const x=(GEL?-600:-240)+i*4,r=flussZ(x),wy=FLWL-.34*fordS(x);for(const o of[-1,0,1]){pos.push(x,wy,r+o*(FLHW+1));   // in der Furt unter dem Kies: dort liegt nur eine dünne Mulde, der helle Kies bleibt sichtbar
    nor.push(0,1,0);uv.push(i*.4,o*.5+.5);}}
  for(let i=0;i<NX-1;i++){const a=i*3;idx.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const m=wasserMat();
  const me=new THREE.Mesh(g,m);me.renderOrder=2;me.receiveShadow=false;scene.add(me);return me;
})():null;
const meer=LP&&LP.ks?(function(){   // Meer an einer Flanke
  const g=new THREE.PlaneGeometry(4000,7000);g.rotateX(-PI/2);const m=wasserMat();m.opacity=.8;m.color.multiplyScalar(.8);
  const me=new THREE.Mesh(g,m);me.position.set(LP.ks*(FELD_X-12+2000),.12,0);me.renderOrder=2;scene.add(me);return me;
})():null;
// Grenzsteine am Spielfeldrand
(function(){
  const st=new THREE.CylinderGeometry(.34,.5,1.5,9,5),mt=new THREE.MeshPhongMaterial({color:lin(104,97,84),specular:0x000000,shininess:1});   // verwitterte Steine statt weißer Klötze (27.12.)
  {const p=st.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.80+.42*vn(x*3.1+y*1.7+5,z*3.1-y*1.3),o=y>.7?.82:1;p.setXYZ(i,x*k*o,y+(y>.7?(vn(x*4,z*4)-.5)*.3:0),z*k*o);}st.computeVertexNormals();}
  const im=new THREE.InstancedMesh(st,mt,60);let k=0;const m=new THREE.Matrix4();
  for(let x=-FELD_X;x<=FELD_X;x+=40)for(const z of[-FELD_Z,FELD_Z]){m.makeRotationFromEuler(new THREE.Euler(Math.sin(x)*.12,x*1.7,Math.cos(z+x)*.13)).setPosition(x,H(x,z)+.45,z);im.setMatrixAt(k++,m);}
  for(let z=-FELD_Z+50;z<FELD_Z;z+=50)for(const x of[-FELD_X,FELD_X]){m.makeRotationFromEuler(new THREE.Euler(Math.sin(z)*.12,z*1.7,Math.cos(z+x)*.13)).setPosition(x,H(x,z)+.45,z);im.setMatrixAt(k++,m);}
  im.count=k;im.castShadow=true;im.receiveShadow=true;scene.add(im);GMATS.push(mt);
})();

