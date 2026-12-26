import re
p='/home/claude/wt/schlacht/dev/proto/schlacht_spiel.html';t=open(p).read()
def r(a,b,c=1):
    global t
    assert t.count(a)==c,(t.count(a),a[:130]);t=t.replace(a,b)
# ---------- Grundfunktionen
r("const wandD=z=>WA.s*z-WA.z0,wandZ=d=>WA.s*(d+WA.z0);","""/* Festung ringsum (v423, 26.12.): GEL.mauer.ring. Die Mauer ist eine geschlossene, gewachsene Form um die Stadt. Alles rechnet mit zwei Größen: s = Stelle entlang der Mauer (0 = Haupttor, dem Feld zugewandt,
   wächst nach +x) und d = Abstand zur Mauerlinie (> 0 in der Stadt). Bei gerader Mauer ist s = x. Innen gibt es Mauergasse, Straßen von den Toren zum Markt und Häuserblöcke dazwischen. */
let _wgs=0,_wgd=0,_wgt=0,_wgr=0,_wgx=0,_wgz=0;
const RI=WA&&GEL.mauer.ring?(function(){const G=Math.max(1,Math.min(4,GEL.mauer.grad||WA_GRAD())),s0=WA.s,ax=[48,56,62,66][G-1],az=[40,47,52,54][G-1],cx=0,cz=s0*(20+az),N=720,sd=(GSAAT%97)*.37,nn=2.35,TAU2=Math.PI*2,R=new Float32Array(N+1),S=new Float32Array(N+1),C=new Float32Array(N+1);
  const rad=a=>Math.pow(Math.pow(Math.abs(Math.sin(a))/ax,nn)+Math.pow(Math.abs(Math.cos(a))/az,nn),-1/nn)*(1+(1-Math.cos(a))*.5*(.045*Math.sin(3*a+sd)+.030*Math.sin(5*a+sd*2)));
  for(let i=0;i<=N;i++)R[i]=rad(-PI+i/N*TAU2);let L=0;for(let i=1;i<=N;i++){const a0=-PI+(i-1)/N*TAU2,a1=-PI+i/N*TAU2;L+=Math.hypot(R[i]*Math.sin(a1)-R[i-1]*Math.sin(a0),R[i]*Math.cos(a1)-R[i-1]*Math.cos(a0));S[i]=L;}const M=S[N/2];for(let i=0;i<=N;i++)S[i]-=M;
  for(let i=0;i<=N;i++){const d=(R[Math.min(N,i+1)]-R[Math.max(0,i-1)])/(TAU2/N*(i&&i<N?2:1));C[i]=R[i]/Math.hypot(R[i],d);}
  const wrapS=s=>{while(s>L/2)s-=L;while(s<=-L/2)s+=L;return s;},PR=[12,14,16,17][G-1];
  const at=(x,z)=>{const dx=x-cx,dz=-s0*(z-cz),a=Math.atan2(dx,dz),f=(a+PI)/TAU2*N,i=Math.min(N-1,f|0),k=f-i;_wgt=a;_wgr=Math.sqrt(dx*dx+dz*dz);_wgs=S[i]+(S[i+1]-S[i])*k;_wgd=(R[i]+(R[i+1]-R[i])*k-_wgr)*C[i];};
  const win=s=>{s=wrapS(s);let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}return lo+(s-S[lo])/(S[lo+1]-S[lo]||1);};
  const pos=(s,d)=>{const f=win(s),i=Math.min(N-1,f|0),k=f-i,a=-PI+f/N*TAU2,q=R[i]+(R[i+1]-R[i])*k-d/C[i];_wgx=cx+Math.sin(a)*q;_wgz=cz-s0*Math.cos(a)*q;return[_wgx,_wgz];};
  const n=Math.round(L/17),seg=L/n,tor=new Set(G<2?[0]:G<3?[0,Math.round(n*.5)]:[0,Math.round(n*.31),n-Math.round(n*.31)]),stra=[];
  const o={G,cx,cz,L,n,seg,PR,at,pos,wrapS,tor,R:null,win:s=>-PI+win(s)/N*TAU2,stra};
  for(const i of tor)stra.push(o.win(i*seg));{const T=[...stra].sort((a,b)=>a-b);if(G>1)for(let k=0;k<T.length;k++){const a=T[k],b=k+1<T.length?T[k+1]:T[0]+TAU2,m=(b-a)/(b-a>2.4?3:2);for(let q=a+m;q<b-.3;q+=m)stra.push(Math.atan2(Math.sin(q),Math.cos(q)));}else for(const q of[1.75,-1.75])stra.push(q);}
  o.SB=[3.6,4.2,4.6,4.8][G-1];o.GA=[9.5,10.5,11.5,12][G-1];   // halbe Straßenbreite, Tiefe der Mauergasse
  // Abstand (>0) in ein Haus hinein; 0 = Straße, Gasse oder Markt. _hx/_hz-Verschiebung über o.raus
  o.haus=(x,z,pad)=>{at(x,z);if(_wgd<o.GA-pad||_wgr<PR+4-pad)return 0;let m=Math.min(_wgd-o.GA+pad,_wgr-PR-4+pad);const a=_wgt,q=_wgr;for(const b of stra){const c=Math.cos(a-b);if(c<=0)continue;m=Math.min(m,Math.abs(q*Math.sin(a-b))-o.SB+pad);if(m<=0)return 0;}return m;};
  o.raus=(x,z,pad)=>{const m=o.haus(x,z,pad);if(m<=0)return false;const a=_wgt,q=_wgr,s=_wgs,d=_wgd;let bm=d-o.GA+pad,bx,bz;pos(s,o.GA-pad-.02);bx=_wgx;bz=_wgz;
    if(q-PR-4+pad<bm){bm=q-PR-4+pad;const k=(PR+4-pad-.02)/q;bx=cx+(x-cx)*k;bz=cz+(z-cz)*k;}
    for(const b of stra){const c=Math.cos(a-b);if(c<=0)continue;const e=q*Math.sin(a-b),w=Math.abs(e)-o.SB+pad;if(w<bm){bm=w;const f=(e>0?1:-1)*(o.SB-pad-.02),l=q*c;bx=cx+Math.sin(b)*l+Math.cos(b)*f;bz=cz-s0*(Math.cos(b)*l-Math.sin(b)*f);}}
    _hx=bx;_hz=bz;return true;};
  const nah=(a)=>{let b=0,bd=9;stra.forEach((q,i)=>{const d=Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)));if(d<bd){bd=d;b=i;}});return b;},pol=(a,q)=>{_fx=cx+Math.sin(a)*q;_fz=cz-s0*Math.cos(a)*q;return true;};
  const reg=()=>_wgr<PR+4?0:_wgd<o.GA?1:2;
  /* Weg durch die Stadt: Zwischenziel auf Mauergasse, Straße oder Markt -> _fx,_fz; false = geradeaus */
  o.gasse=(sx,sz,tx,tz)=>{at(tx,tz);const rT=reg(),aT=_wgt,sT=_wgs,qT=_wgr;at(sx,sz);const rS=reg(),aS=_wgt,sS=_wgs,qS=_wgr;
    if(rS===0){if(rT===0)return false;const k=stra[nah(aT)],e=qS*Math.sin(aS-k),c=Math.cos(aS-k);if(Math.abs(e)<o.SB-.4&&c>0&&qS>PR-4){if(rT===2)return false;pos(o.sVon(k),o.GA-5);_fx=_wgx;_fz=_wgz;return true;}return pol(k,PR+3);}
    if(rS===2){const k=nah(aS),kT=nah(aT);if(rT===0)return false;if(k===kT){if(rT===2)return false;pos(o.sVon(stra[k]),o.GA-5);_fx=_wgx;_fz=_wgz;return true;}return pol(stra[k],PR-2);}
    const ds=wrapS(sT-sS);if(rT===1&&Math.abs(ds)<40){if(Math.abs(ds)<13)return false;pos(sS+(ds>0?12:-12),o.GA-5);_fx=_wgx;_fz=_wgz;return true;}
    let k=nah(rT===2?aT:aS),dk=wrapS(o.sVon(stra[k])-sS);if(Math.abs(dk)>60){k=nah(aS);dk=wrapS(o.sVon(stra[k])-sS);}
    if(Math.abs(dk)>3){pos(sS+(dk>0?1:-1)*Math.min(12,Math.abs(dk)),o.GA-5);_fx=_wgx;_fz=_wgz;return true;}return pol(stra[k],rT===2&&nah(aT)===k?qT:PR+2);};
  const sT_=stra.map(a=>{const f=(a+PI)/TAU2*N,i=Math.min(N-1,f|0);return S[i]+(S[i+1]-S[i])*(f-i);});o.sVon=a=>sT_[stra.indexOf(a)];
  /* Weg außen um die Stadt */
  o.um=(sx,sz,tx,tz)=>{let quer=false;for(let k=1;k<8;k++){at(sx+(tx-sx)*k/8,sz+(tz-sz)*k/8);if(_wgd>-5){quer=true;break;}}if(!quer)return false;at(tx,tz);const sT=_wgs;at(sx,sz);const ds=wrapS(sT-_wgs),dd=Math.max(13,Math.min(24,-_wgd));if(Math.abs(ds)<9)return false;pos(_wgs+(ds>0?1:-1)*Math.min(26,Math.abs(ds)),-dd);_fx=_wgx;_fz=_wgz;return true;};
  // Abschnitte: Tore haben k = 0, jeder hat einen eigenen Schlüssel id
  const m0=WA.L.find(q=>q.k).max,mt=WA.L[3].max,sch=Math.max(0,Math.min(1,+GEL.mauer.schaden||0));WA.L.length=0;for(let i=0;i<n;i++){const j=i>n/2?i-n:i,s=wrapS(i*seg),T=tor.has(i),q={id:j,k:T?0:j,s,max:T?mt:m0,hp:(T?mt:m0)*(1-sch*.6),offen:false,leiter:false,stein:0};pos(s,0);q.x=_wgx;q.z=_wgz;const a=pos(s-3,0),b=pos(s+3,0),l=Math.hypot(b[0]-a[0],b[1]-a[1]);q.tx=(b[0]-a[0])/l;q.tz=(b[1]-a[1])/l;const c=pos(s,4);let nx=-q.tz,nz=q.tx;if(nx*(c[0]-q.x)+nz*(c[1]-q.z)<0){nx=-nx;nz=-nz;}q.nx=nx;q.nz=nz;q.f=Math.atan2(-nx,-nz);WA.L.push(q);}
  WA.L.sort((a,b)=>a.id-b.id);WA.xs=1e9;WA.BA=[];WA.BT=[];WA.TU=[];WA.L.forEach(q=>{if(q.k&&(WA.fest.turm?Math.abs(q.id)%2===1:!WA.holz&&Math.abs(q.id)%3===1))WA.TU.push({q,x:q.x,z:2+WA.TU.length*.6});});return o;})():null;
function WA_GRAD(){const f=GEL.mauer.fest||{},n=(f.graben?1:0)+(f.turm?1:0)+(f.innen?1:0);return Math.min(4,1+Math.min(1,GEL.mauer.stufe>1?1:0)+Math.min(2,n));}
const torL=()=>WA.L.find(q=>q.id===0||q.k===0);   // das Haupttor
const wandD=(z,x)=>{if(!RI)return WA.s*z-WA.z0;RI.at(x,z);return _wgd;},wandZ=d=>WA.s*(d+WA.z0),wandS=(x,z)=>{if(!RI)return x;RI.at(x,z);return _wgs;},dS=(a,b)=>RI?RI.wrapS(a-b):a-b;
const qx=(q,d,l)=>RI?q.x+q.nx*d+q.tx*(l||0):q.x+(l||0),qz=(q,d,l)=>RI?q.z+q.nz*d+q.tz*(l||0):wandZ(d),qs=q=>RI?q.s:q.x,qf=q=>RI?q.f:WA.s>0?PI:0;""")
r("if(WA.neu)WA.neu(null);if(sch>=.75)wandOffen(WA.L[sch>.9?1:5]);","if(WA.neu)WA.neu(null);if(sch>=.75)wandOffen(RI?WA.L.find(q=>q.id===2):WA.L[sch>.9?1:5]);")
r("WA.o.push({q,x:q.x,hw:q.k?5.2:2.9,","WA.o.push({q,x:q.x,s:qs(q),hw:q.k?5.2:2.9,")
r("WA.o.push({q,x:q.x,hw:turm?2.6:3.4,","WA.o.push({q,x:q.x,s:qs(q),hw:turm?2.6:3.4,")
r("ereignis('leiter',q.x,wandZ(-2));q.leiter=true;","ereignis('leiter',qx(q,-2),qz(q,-2));q.leiter=true;")
r("STADTWAND.userData.zuend(q.x,3);STADTWAND.userData.zuend(-q.x*.6+20,16);}}","STADTWAND.userData.zuend(q.x,3,q.z);STADTWAND.userData.zuend(-q.x*.6+20,16,q.z);}}")
r("function wandBei(x,rand,fest){for(let i=0;i<WA.o.length;i++){const o=WA.o[i];if(fest&&o.art==='leiter')continue;if(Math.abs(x-o.x)<o.hw+rand)return o;}return null;}","function wandBei(x,rand,fest,z){if(!WA.o.length)return null;const s=wandS(x,z);for(let i=0;i<WA.o.length;i++){const o=WA.o[i];if(fest&&o.art==='leiter')continue;if(Math.abs(dS(s,o.s))<o.hw+rand)return o;}return null;}")
r("  const a=wandD(sz),b=wandD(tz),sa=a>=0?1:-1,","""  if(RI){const a=wandD(sz,sx),sA=_wgs,b=wandD(tz,tx),sB=_wgs,sa=a>=0?1:-1,sb=b>=0?1:-1,aa=Math.abs(a);let best=null;
    if(sa===sb&&aa>WA.b+.6){if(sa>0)return RI.gasse(sx,sz,tx,tz);return RI.um(sx,sz,tx,tz);}
    if(sa!==sb){let bd=1e9;for(const o of WA.o){if(fest&&o.art==='leiter')continue;const d=Math.abs(dS(sA,o.s))+Math.abs(dS(o.s,sB))*.7+(o.art==='leiter'?26:0);if(d<bd){bd=d;best=o;}}if(!best){RI.pos(sA,sa*(WA.b+5));_fx=_wgx;_fz=_wgz;return true;}}else{best=wandBei(sx,1.2,fest,sz);if(!best)return false;}
    const dx=dS(sA,best.s),m=best.hw-.9,lat=(dx<-m?-m:dx>m?m:dx)*.75,col=Math.abs(dx)<best.hw-.3&&aa<WA.b+6;
    if(sa!==sb&&!col){RI.pos(best.s+lat,sa*(WA.b+4));const X=_wgx,Z=_wgz;if(aa>WA.b+1&&(sa>0?RI.gasse(sx,sz,X,Z):RI.um(sx,sz,X,Z)))return true;_fx=X;_fz=Z;return true;}RI.pos(best.s+lat,sb*(WA.b+6));_fx=_wgx;_fz=_wgz;return true;}
  const a=wandD(sz),b=wandD(tz),sa=a>=0?1:-1,""")
r("  _hx=x;_hz=z;const d=wandD(z),wb=WA.b+pad;let r=false;","  _hx=x;_hz=z;const d=wandD(z,x),wb=WA.b+pad;let r=false;if(RI){const s=_wgs;if(d>-wb&&d<wb&&!wandBei(x,-.35,fest,z)){RI.pos(s,d<0?-wb:wb);_hx=_wgx;_hz=_wgz;r=true;}else if(d>=wb&&RI.raus(x,z,Math.min(1.2,pad)))r=true;return r;}")
r("function wandTrennt(ax,az,bx,bz){","function wandTrennt(ax,az,bx,bz){if(RI){const a=wandD(az,ax),sA=_wgs,b=wandD(bz,bx),sB=_wgs;if(a*b>=0){if(a<0)return false;const l=Math.abs(ax-bx)+Math.abs(az-bz);return l>3&&RI.haus((ax+bx)/2,(az+bz)/2,0)>.2;}const s=sA+dS(sB,sA)*(a/(a-b));for(const o of WA.o)if(Math.abs(dS(s,o.s))<o.hw+.6)return o.art==='leiter'&&Math.min(a,b)<-WA.b+.15;return true;}")
r("function wandHoehe(x,z){const d=wandD(z),a=d<0?-d:d;if(a>8)return 0;const o=wandBei(x,.6,false);if(!o)return 0;","function wandHoehe(x,z){const d=wandD(z,x),sx_=RI?_wgs:x,a=d<0?-d:d;if(a>8)return 0;const o=wandBei(x,.6,false,z);if(!o)return 0;")
r("sst(o.hw-1.5,o.hw+.6,Math.abs(x-o.x))","sst(o.hw-1.5,o.hw+.6,Math.abs(dS(sx_,o.s)))")
r("function leiterT(x,z){const d=wandD(z);if(d<=-WA.b-.5||d>=-WA.b+.3)return-1;const o=wandBei(x,.6,false);","function leiterT(x,z){const d=wandD(z,x);if(d<=-WA.b-.5||d>=-WA.b+.3)return-1;const o=wandBei(x,.6,false,z);")
r("k=x-o.x;_lx=o.x+(k<-1.25?-2.5:k>1.25?2.5:0);_ly=WA.h*t;_lz=wandZ(-3.6+1.5*WA.h/(WA.h+1.4)*t);return t;}","k=dS(wandS(x,z),o.s),l_=k<-1.25?-2.5:k>1.25?2.5:0,d_=-3.6+1.5*WA.h/(WA.h+1.4)*t;_ly=WA.h*t;_lx=qx(o.q,d_,l_);_lz=qz(o.q,d_,l_);return t;}")
r("function wandTempo(x,z){const d=wandD(z);if(WA.fest.graben&&d<-7.4&&d>-14.4&&Math.abs(x)>4.6&&Math.abs(x)<(WA.nz?61:150))","function wandTempo(x,z){const d=wandD(z,x);if(WA.fest.graben&&d<-7.4&&d>-14.4&&(RI?!RI.damm():Math.abs(x)>4.6&&Math.abs(x)<(WA.nz?61:150)))")
r("if(d<-WA.b-1.6||d>WA.b+5)return 1;const o=wandBei(x,.6,false);","if(d<-WA.b-1.6||d>WA.b+5)return 1;const o=wandBei(x,.6,false,z);")
r("function wandInnen(z){return wandD(z)>WA.b;}","function wandInnen(z,x){return wandD(z,x)>WA.b;}")
r("function wandAbschnitt(x){let b=WA.L[0];","function wandAbschnitt(x,z){let b=WA.L[0];if(RI){const s=wandS(x,z);for(const q of WA.L)if(Math.abs(dS(q.s,s))<Math.abs(dS(b.s,s)))b=q;return b;}")
# ---------- Gelände, Pflanzen
r("  if(WA){const d=wandD(z),w=sst(-40,-12,d)*(1-sst(260,430,d))","  if(WA){const d=wandD(z,x),w=sst(-40,-12,d)*(1-sst(260,430,d))")
r("(WA?1-sst(-46,-24,wandD(-HZ+j*4)):1)","(WA?1-sst(-46,-24,wandD(-HZ+j*4,-HX+i*4)):1)")
r(".85*sst(-85,-30,wandD(z))*(1-sst(-3,3,wandD(z)))",".85*sst(-85,-30,wandD(z,x))*(1-sst(-3,3,wandD(z,x)))")
r("sst(-100,-38,wandD(z)+24*","sst(-100,-38,wandD(z,x)+24*")
r("WA&&wandD(z)>-12)return -1;","WA&&wandD(z,x)>-12)return -1;")
r("if(WA&&wandD(z)>-14)return;","if(WA&&wandD(z,x)>-14)return;")
r("!(WA&&wandD(z)>-7);","!(WA&&wandD(z,x)>-7);")
r("if(WA){umHide(0,0,0,(px,pz)=>wandD(pz)>-9);for(let i=-6;i<=6;i++)for(let j=0;j<11;j++)umPaint(i*9,wandZ(4+j*9),9);}","if(WA){umHide(0,0,0,(px,pz)=>wandD(pz,px)>-9);if(RI){for(let x=-70;x<=70;x+=8)for(let z=-62;z<=62;z+=8)if(wandD(RI.cz+z,RI.cx+x)>1)umPaint(RI.cx+x,RI.cz+z,8);}else for(let i=-6;i<=6;i++)for(let j=0;j<11;j++)umPaint(i*9,wandZ(4+j*9),9);}")
r("if(WA&&Math.abs(wandD(b)-3)<7)return;","if(WA&&Math.abs(wandD(b,a)-3)<7)return;")
# ---------- Aufstellung
r("if(WA){wandReset();for(const r of ROSTER)","if(WA&&RI){wandReset();let k=0,kr=0;const T=RI.stra,Q=[[0,-6],[8,4],[-8,4],[0,8]];for(const r of ROSTER)if(r.s===WA.seite&&!r.wandOk){r.wandOk=1;if(r.werte.fern&&!r.werte.reit&&!r.werte.art){RI.pos(k*26*(k&1?1:-1),6);r.x=_wgx;r.z=_wgz;}else if(r.werte.reit||r.werte.art){const q=Q[kr++%4];r.x=RI.cx+q[0];r.z=RI.cz+q[1];}else{const a=T[k%RI.tor.size];RI.pos(RI.sVon(a)+(k>=RI.tor.size?14*(k&1?1:-1):0),k>=RI.tor.size?6.5:14);r.x=_wgx;r.z=_wgz;}k++;}}\n  else if(WA){wandReset();for(const r of ROSTER)")
r("F.forEach((u,k)=>{const q=WA.L[3+[1,-1,2,-2,3,-3][k]||0];if(k<6&&q&&!q.offen)wehrAuf(u,q,true);});","F.forEach((u,k)=>{const q=RI?WA.L.filter(o=>wehrFrei(o,u)&&Math.min(...[...RI.tor].map(i=>Math.abs(dS(o.s,i*RI.seg))))<RI.seg*1.5).sort((a,b)=>Math.abs(a.s)-Math.abs(b.s))[k<2?0:0]:WA.L[3+[1,-1,2,-2,3,-3][k]||0];if(k<6&&q&&!q.offen)wehrAuf(u,q,true);});")
r("_tx=u.wehr.x+(c-(n-1)/2)*ab+(rw?.2:0)+sJX[id]*.3;_tz=wandZ(.05+rw*.85);return;}","{const l=(c-(n-1)/2)*ab+(rw?.2:0)+sJX[id]*.3,d=.05+rw*.85;_tx=qx(u.wehr,d,l);_tz=qz(u.wehr,d,l);}return;}")
r("Math.abs(wandD(sZ[j])-3)<9&&WA.o.length","Math.abs(wandD(sZ[j],sX[j])-3)<9&&WA.o.length")
r("const tx=u.wZ.x+(Math.random()-.5)*5,tz=wandZ(-1.2);","const l_=(Math.random()-.5)*5,tx=qx(u.wZ,-1.2,l_),tz=qz(u.wZ,-1.2,l_);")
r("(u0.wZ||Math.abs(wandD(tz))<3.5)&&wandD(tz)>-7&&wandD(tz)<9&&Math.abs(tx)<60){const a=wandAbschnitt(tx);if(!a.offen){mauerTreffer(tx);","(u0.wZ||Math.abs(wandD(tz,tx))<3.5)&&wandD(tz,tx)>-7&&wandD(tz,tx)<9&&(RI||Math.abs(tx)<60)){const a=wandAbschnitt(tx,tz);if(!a.offen){mauerTreffer(tx,tz);")
r("Math.abs(wandD(tz)-b.d)<9","Math.abs(wandD(tz,tx)-b.d)<9")
r("if(typ==='tor'&&WA){","if(typ==='tor'&&RI)return;if(typ==='tor'&&WA){")
r("if(WA&&sd===WA.seite){x=(Math.random()-.5)*50;z=wandZ(WA.t-9);f=sd===0?0:PI;ex=x;ez=wandZ(40);}","if(WA&&sd===WA.seite){if(RI){x=RI.cx+(Math.random()-.5)*8;z=RI.cz;ex=x;ez=z;f=sd===0?0:PI;}else{x=(Math.random()-.5)*50;z=wandZ(WA.t-9);f=sd===0?0:PI;ex=x;ez=wandZ(40);}}")
r("Math.hypot(u.cx-u.wehrZ.x,u.cz-wandZ(WA.b+5))<2.5","Math.hypot(u.cx-qx(u.wehrZ,WA.b+5),u.cz-qz(u.wehrZ,WA.b+5))<2.5")
r("else{u.cx=u.wehr.x;u.cz=wandZ(.55);u.f=WA.s>0?PI:0;","else{u.cx=qx(u.wehr,.55);u.cz=qz(u.wehr,.55);u.f=qf(u.wehr);")
r("const zy=u.wehr&&Math.abs(wandD(sZ[i]))<3.2?WA.h:0;","const zy=u.wehr&&Math.abs(wandD(sZ[i],sX[i]))<3.2?WA.h:0;")
r("if(u.wehr){const d=wandD(sZ[i]);if(d<-.55)sZ[i]=wandZ(-.55);else if(d>1.35&&sWY[i]>WA.h*.6)sZ[i]=wandZ(1.35);}}","if(u.wehr){const d=wandD(sZ[i],sX[i]),z_=d<-.55?-.55:d>1.35&&sWY[i]>WA.h*.6?1.35:null;if(z_!=null){if(RI){RI.pos(_wgs,z_);sX[i]=_wgx;sZ[i]=_wgz;}else sZ[i]=wandZ(z_);}}}")
i=t.index("if(WA&&WA.o.length&&!u.wehr&&!reit){const d=wandD(sZ[i]);if(d>-WA.b-2.4&&d<-WA.b+.3)");j=t.index("\n",i)
t=t[:i]+"if(WA&&WA.o.length&&!u.wehr&&!reit){const d=wandD(sZ[i],sX[i]),s_=RI?_wgs:sX[i];if(d>-WA.b-2.4&&d<-WA.b+.3){const o=wandBei(sX[i],.3,false,sZ[i]);if(o&&o.art==='leiter'&&!o.turm){const k=dS(s_,o.s),z=(k<-1.25?-2.5:k>1.25?2.5:0)-k,q=z*Math.min(1,dt*2.5);if(RI){sX[i]+=o.q.tx*q;sZ[i]+=o.q.tz*q;}else sX[i]+=q;}}}   // unten an einer Leiter anstellen"+t[j:]
r("if(st===S_FLIEH&&wandInnen(sZ[i])&&(Math.abs(sX[i])>WA.xs-2||wandD(sZ[i])>WA.t-2))","if(st===S_FLIEH&&wandInnen(sZ[i],sX[i])&&(RI?Math.random()<.03:Math.abs(sX[i])>WA.xs-2||wandD(sZ[i])>WA.t-2))")
r("pz=_lz;py=H(px,pz)+_ly;ro=WA.s>0?0:PI;p=0;}","pz=_lz;py=H(px,pz)+_ly;ro=RI?qf(wandAbschnitt(px,pz))+PI:WA.s>0?0:PI;p=0;}")
r("{const d=wandD(pz);if(d>-3.7&&d<-WA.b-.45){const o=wandBei(px,.6,false);if(o&&o.art==='leiter'&&!o.turm)pz=wandZ(-3.7);}}","{const d=wandD(pz,px),s_=RI?_wgs:0;if(d>-3.7&&d<-WA.b-.45){const o=wandBei(px,.6,false,pz);if(o&&o.art==='leiter'&&!o.turm){if(RI){RI.pos(s_,-3.7);px=_wgx;pz=_wgz;}else pz=wandZ(-3.7);}}}")
r("const PKO=WA?{seite:WA.seite,x:0,z:wandZ(66),r:17,","const PKO=WA?{seite:WA.seite,x:RI?RI.cx:0,z:RI?RI.cz:wandZ(66),r:RI?RI.PR+1:17,")
r("u.flag.position.set(fx,H(fx,fz)+(WA&&u.wehr?WA.h:0),WA&&u.wehr?wandZ(1.2):fz);","u.flag.position.set(WA&&u.wehr?qx(u.wehr,1.2):fx,H(fx,fz)+(WA&&u.wehr?WA.h:0),WA&&u.wehr?qz(u.wehr,1.2):fz);")
r("u.cx=Math.max(-39,Math.min(39,x));u.cz=wandZ(Math.max(7,Math.min(WA.t-6,wandD(z))));}","if(RI){if(wandD(z,x)<6.5){RI.pos(_wgs,6.5);x=_wgx;z=_wgz;}if(RI.raus(x,z,.5)){x=_hx;z=_hz;}u.cx=x;u.cz=z;}else{u.cx=Math.max(-39,Math.min(39,x));u.cz=wandZ(Math.max(7,Math.min(WA.t-6,wandD(z))));}}")
r("!einheitBei(q.x,wandZ(WA.b+4),6,0)","!einheitBei(qx(q,WA.b+4),qz(q,WA.b+4),6,0)")
r("sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x))[0];if(!z)continue;","sort((a,b)=>Math.abs(dS(qs(a),qs(q)))-Math.abs(dS(qs(b),qs(q))))[0];if(!z)continue;")
r("const w=einheitBei(q.x,wandZ(-5),9,0);","const w=einheitBei(qx(q,-5),qz(q,-5),9,0);")
r("z=WA.L[Math.max(0,Math.min(6,q.k+3+(k%2?1:-1)*((k+1)>>1)))];","z=RI?WA.L[((WA.L.indexOf(q)+(k%2?1:-1)*((k+1)>>1))%WA.L.length+WA.L.length)%WA.L.length]:WA.L[Math.max(0,Math.min(6,q.k+3+(k%2?1:-1)*((k+1)>>1)))];")
r("u.wehr=q;u.wehrZ=null;u.hasDest=false;u.atkT=-1;u.cx=q.x;u.cz=wandZ(.55);u.f=WA.s>0?PI:0;","u.wehr=q;u.wehrZ=null;u.hasDest=false;u.atkT=-1;u.cx=qx(q,.55);u.cz=qz(q,.55);u.f=qf(q);")
r("function wehrAb(u){if(!u.wehr)return;u.wehr=null;u.cz=wandZ(WA.b+3);}","function wehrAb(u){if(!u.wehr)return;const q=u.wehr;u.wehr=null;u.cx=qx(q,WA.b+3);u.cz=qz(q,WA.b+3);}")
r("befehl(i,q.x,wandZ(WA.b+5),true);u.wehrZ=q;","befehl(i,qx(q,WA.b+5),qz(q,WA.b+5),true);u.wehrZ=q;")
r("d=Math.hypot(q.x-u.cx,wandZ(-2)-u.cz);if(F&&d>F.reich*.92){const k=F.reich*.8/d;u.destX=q.x+(u.cx-q.x)*k;u.destZ=wandZ(-2)+(u.cz-wandZ(-2))*k;","d=Math.hypot(q.x-u.cx,qz(q,-2)-u.cz);if(F&&d>F.reich*.92){const k=F.reich*.8/d;u.destX=q.x+(u.cx-q.x)*k;u.destZ=qz(q,-2)+(u.cz-qz(q,-2))*k;")
r("if(q.k&&q.leiter){befehl(i,q.x,wandZ(WA.b+9),true);return true;}","if(q.k&&q.leiter){befehl(i,qx(q,WA.b+(RI?5:9)),qz(q,WA.b+(RI?5:9)),true);return true;}")
r("u.destX=q.x;u.destZ=wandZ(-WA.b-(u.ele?4:3.6));","u.destX=qx(q,-WA.b-(u.ele?4:3.6));u.destZ=qz(q,-WA.b-(u.ele?4:3.6));")
r("if(WA.towU===u)u.destZ=wandZ(-WA.b-8.5);return true;}","if(WA.towU===u){u.destX=qx(q,-WA.b-8.5);u.destZ=qz(q,-WA.b-8.5);}return true;}")
i=t.index("function wandSchaden(q,n){");j=t.index("\n",i);s=t[i:j]
s=s.replace("erde(q.x,H(q.x,wandZ(0))+2,wandZ(-2),26,1.5);staub(q.x,wandZ(-3),16,3.4,.75);staub(q.x,wandZ(2),12,3,.6);ereignis(q.k?'mauer_sturz':'tor_bruch',q.x,wandZ(0));","erde(qx(q,-2),H(q.x,qz(q,0))+2,qz(q,-2),26,1.5);staub(qx(q,-3),qz(q,-3),16,3.4,.75);staub(qx(q,2),qz(q,2),12,3,.6);ereignis(q.k?'mauer_sturz':'tor_bruch',q.x,qz(q,0));")
t=t[:i]+s+t[j:]
r("Math.abs(sX[i]-q.x)<8.5&&sWY[i]>0)sWY[i]=0;","(RI?Math.hypot(sX[i]-q.x,sZ[i]-q.z):Math.abs(sX[i]-q.x))<8.5&&sWY[i]>0)sWY[i]=0;")
r("(v.wehr||wandInnen(v.cz))&&wandD(v.cz)<18);","(v.wehr||wandInnen(v.cz,v.cx))&&wandD(v.cz,v.cx)<18);")
r("v.state!=='flieht'&&wandInnen(v.cz)));","v.state!=='flieht'&&wandInnen(v.cz,v.cx)));")
r("    const d=wandD(u.cz);\n    if(d<0&&d>-11&&!u.engaged&&(u.wA||wandBei(u.cx,2,false))){const v=ab.find(v=>Math.abs(v.cx-u.cx)<20);","    const d=wandD(u.cz,u.cx);\n    if(d<0&&d>-11&&!u.engaged&&(u.wA||wandBei(u.cx,2,false,u.cz))){const v=ab.find(v=>RI?Math.hypot(v.cx-u.cx,v.cz-u.cz)<22:Math.abs(v.cx-u.cx)<20);")
r("befehl(u.i,q.x,wandZ(WA.b+10),!q.leiter);continue;}","befehl(u.i,qx(q,WA.b+(RI?6:10)),qz(q,WA.b+(RI?6:10)),!q.leiter);continue;}")
r("if(u.engaged||Math.abs(u.cx-q.x)>5||d<(tw?-13:-9))continue;","if(u.engaged||Math.abs(dS(wandS(u.cx,u.cz),qs(q)))>5||d<(tw?-13:-9))continue;")
r("ereignis(WA.ram||u.ele?'ramme':'schild',q.x,wandZ(-2));staub(q.x,wandZ(-2.4),2,.8,.35);","ereignis(WA.ram||u.ele?'ramme':'schild',qx(q,-2),qz(q,-2));staub(qx(q,-2.4),qz(q,-2.4),2,.8,.35);")
r("const ob=ab.some(v=>Math.abs(v.cx-q.x)<11&&wandD(v.cz)<9);","const ob=ab.some(v=>Math.hypot(v.cx-q.x,v.cz-qz(q,0))<(RI?14:14)&&wandD(v.cz,v.cx)<9);")
r("staub(q.x,wandZ(-4),8,1.8,.5);ereignis('leiter',q.x,wandZ(-3));","staub(qx(q,-4),qz(q,-4),8,1.8,.5);ereignis('leiter',qx(q,-3),qz(q,-3));")
r("  const innen=wandInnen(u.cz);","  const innen=wandInnen(u.cz,u.cx);")
r("(wandInnen(v.cz)===innen?0:25)","(wandInnen(v.cz,v.cx)===innen?0:25)")
r("WA.L.reduce((b,q)=>q.hp/q.max+Math.abs(q.x-u.cx)*.004<b.hp/b.max+Math.abs(b.x-u.cx)*.004?q:b,WA.L[3])","WA.L.reduce((b,q)=>q.hp/q.max+Math.hypot(q.x-u.cx,qz(q,0)-u.cz)*.004<b.hp/b.max+Math.hypot(b.x-u.cx,qz(b,0)-u.cz)*.004?q:b,torL())")
r("if(wandD(u.cz)<-(u.fern.reich*.5+4)&&!u.hasDest){u.destX=Math.max(-44,Math.min(44,u.cx));u.destZ=wandZ(-Math.max(9,Math.min(34,u.fern.reich*.45)));","if(wandD(u.cz,u.cx)<-(u.fern.reich*.5+4)&&!u.hasDest){const d_=-Math.max(9,Math.min(34,u.fern.reich*.45));if(RI){RI.pos(_wgs,d_);u.destX=_wgx;u.destZ=_wgz;}else{u.destX=Math.max(-44,Math.min(44,u.cx));u.destZ=wandZ(d_);}")
r("!U.some(v=>v.wA===WA.L[3]&&!gone(v)))return sturmBefehl(u.i,WA.L[3]);if(u.wA)return true;if(!u.hasDest&&wandD(u.cz)>-40)","!U.some(v=>v.wA===torL()&&!gone(v)))return sturmBefehl(u.i,torL());if(u.wA)return true;if(!u.hasDest&&wandD(u.cz,u.cx)>-40)")
r("(Math.abs(u.cx-u.wA.x)>4||wandD(u.cz)<-8.5)","(Math.abs(dS(wandS(u.cx,u.cz),qs(u.wA)))>4||wandD(u.cz,u.cx)<-8.5)")
r("(q.k?WA.lad&&Math.abs(q.k)<3:true)&&!bel(q));","(q.k?WA.lad&&(RI?Math.min(...[...RI.tor].map(i=>Math.abs(dS(q.s,i*RI.seg))))<RI.seg*2.2:Math.abs(q.k)<3):true)&&!bel(q));")
r("if(!WA.L[3].offen&&!bel(WA.L[3])&&auf&&sturmBefehl(u.i,WA.L[3]))return true;","if(!torL().offen&&!bel(torL())&&auf&&sturmBefehl(u.i,torL()))return true;")
r("if(WA.o.length<3&&ziele.length&&(!frei||WA.lad&&WA.o.length<2)){ziele.sort((p,q)=>(Math.abs(p.x-u.cx)-(p.k?0:14))-(Math.abs(q.x-u.cx)-(q.k?0:14)));","if(WA.o.length<(RI?5:3)&&ziele.length&&(!frei||WA.lad&&WA.o.length<(RI?4:2))){const we=q=>(RI?Math.abs(dS(wandS(u.cx,u.cz),q.s)-(((u.i*7)%5)-2)*34):Math.abs(q.x-u.cx))-(q.k?0:14);ziele.sort((p,q)=>we(p)-we(q));")
r("if(!u.hasDest&&wandD(u.cz)<-34){u.destX=Math.max(-40,Math.min(40,u.cx));u.destZ=wandZ(-26);","if(!u.hasDest&&wandD(u.cz,u.cx)<-34){if(RI){RI.pos(_wgs,-26);u.destX=_wgx;u.destZ=_wgz;}else{u.destX=Math.max(-40,Math.min(40,u.cx));u.destZ=wandZ(-26);}")
r("const dd=wandD(v.mz);if(dd<-1.5)continue;const q=Math.hypot(v.mx-u.cx,v.mz-u.cz);","const dd=wandD(v.mz,v.mx);if(dd<-1.5)continue;const q=Math.hypot(v.mx-u.cx,v.mz-u.cz);")
r("befehl(u.i,PK.x,PK.z-WA.s*6,false)","befehl(u.i,PK.x,PK.z-WA.s*(RI?0:6),false)")
r("+(q.k?0:3)+(1-q.hp/q.max)*3,Z=WA.L.slice().sort((p,q)=>wert(q)-wert(p)||Math.abs(p.k)-Math.abs(q.k)),","+(q.k?0:3)+(1-q.hp/q.max)*3,Z=(RI?WA.L.filter(q=>wert(q)>=3):WA.L.slice()).sort((p,q)=>wert(q)-wert(p)||(RI?Math.abs(p.id)-Math.abs(q.id):Math.abs(p.k)-Math.abs(q.k))),")
r("  const zx=q.x,zz=wandZ(WA.b+(q.offen||q.leiter?10:8));","  const zx=qx(q,RI?7:0),zz=RI?qz(q,7):wandZ(WA.b+(q.offen||q.leiter?10:8));")
r("else if(!u.hasDest)u.f+=wrap((WA.s>0?PI:0)-u.f);\n  return true;\n}","else if(!u.hasDest)u.f+=wrap(qf(q)-u.f);\n  return true;\n}")
r("  const zf=wandZ(-WA.b-.3),t=(zf-camera.position.z)/_v.z;","""  if(RI){let b=null;const o=camera.position;for(let t=8;t<420;t+=1.2){const x=o.x+_v.x*t,y=o.y+_v.y*t,z=o.z+_v.z*t,d=wandD(z,x),s=_wgs,h=y-H(x,z);if(h<-.4)break;if(Math.abs(d)<WA.b+.5&&h<WA.h+2.4){if(angr()===0&&_v.x*(x-RI.cx)+_v.z*(z-RI.cz)>0)break;b=wandAbschnitt(x,z);break;}}return b;}
  const zf=wandZ(-WA.b-.3),t=(zf-camera.position.z)/_v.z;""")
# Türme
r("const dd=wandD(v.cz);if(dd>-1.5)continue;const d=Math.hypot(v.cx-t.x,dd)-","const dd=wandD(v.cz,v.cx);if(dd>-1.5)continue;const d=(RI?Math.hypot(v.cx-t.x,v.cz-t.q.z):Math.hypot(v.cx-t.x,dd))-")
r("const dd=wandD(v.cz);if(dd>-6)continue;","const dd=wandD(v.cz,v.cx);if(dd>-6)continue;")
r("  for(const v of feind){const d=wandD(v.cz);\n","  for(const v of feind){const d=wandD(v.cz,v.cx),s_=RI?RI.torN():v.cx;\n")
r("d>-15&&d<-7&&Math.abs(v.cx)>6&&","d>-15&&d<-7&&Math.abs(s_)>6&&")
r("staub(v.cx+(Math.random()-.5)*7,wandZ(-3-Math.random()*2.5),1,.9,.55);","staub(v.cx+(Math.random()-.5)*7,RI?v.cz+(Math.random()-.5)*4:wandZ(-3-Math.random()*2.5),1,.9,.55);")
r("if(fe.tor==='torburg'&&Math.abs(v.cx)<8&&","if(fe.tor==='torburg'&&Math.abs(s_)<8&&")
r("const ox=t.x+(Math.random()-.5)*2.4,oz=wandZ(t.d||-2.6),oy=H(t.x,wandZ(0))+","const ox=RI?qx(t.q,-2.6):t.x+(Math.random()-.5)*2.4,oz=RI?qz(t.q,-2.6):wandZ(t.d||-2.6),oy=H(t.x,RI?t.q.z:wandZ(0))+")
r("function mauerTreffer(x){const M=STADTWAND&&STADTWAND.userData.mauer;if(!M)return false;const o=M(x);","function mauerTreffer(x,z){const M=STADTWAND&&STADTWAND.userData.mauer;if(!M)return false;const o=M(x,z);")
r("0,wandZ(70));}}   // Sturmglocke","0,RI?RI.cz:wandZ(70));}}   // Sturmglocke")
# Dammfunktionen
r("function wandReset(){","if(RI){RI.torN=()=>{let b=1e9;for(const i of RI.tor){const d=dS(_wgs,i*RI.seg);if(Math.abs(d)<Math.abs(b))b=d;}return b;};RI.damm=()=>Math.abs(RI.torN())<4.6;}   // nach RI.at: Abstand zum nächsten Tor entlang der Mauer\nfunction wandReset(){")
r("mauer:q.get('mauer')?{seite:1,","mauer:q.get('mauer')?{ring:q.get('ring')?1:0,grad:+q.get('ring')||0,seite:q.get('vert')==='1'?0:1,")
open(p,'w').write(t)
