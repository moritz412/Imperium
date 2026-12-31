/* ====================================================================================================
   Burg in der Schlacht, Teil 1: Lage, Sperrflächen, Wege (27.12.2026). Entwurf: dev/docs/burg_schlacht.md, Regeln: dev/docs/regeln_belagerung.md B und C.
   Schalter GEL.burg = 1 (kleine Burg) | 2 (volle Burg) | {stufe, saat, vorrat, pluendert}. Ohne Schalter ist BU null und nichts ändert sich.
   Alles rechnet in Burgmetern (bx zur Angriffsseite, bz quer); toB/toW drehen in die Schlacht. Einhängepunkte: überall „BU“.
   ==================================================================================================== */
const BU=GEL&&GEL.burg&&!GEL.hinterhalt?(()=>{
  const B=typeof GEL.burg==='object'?GEL.burg:{stufe:+GEL.burg},stufe=B.stufe===1?1:2,art=['ring','castello','donjon'].includes(B.art)?B.art:'hoehe';
  GEL.mauer=Object.assign({stufe:2,schaden:0,seite:1},GEL.mauer||{},{sturm:true,ring:true,grad:1,ep:2,art:'stein',stil:undefined,orte:false,fest:{},seite:B.seite!=null?(B.seite?1:0):GEL.mauer&&GEL.mauer.seite===0?0:1,schaden:B.schaden!=null?B.schaden:GEL.mauer&&+GEL.mauer.schaden||0});
  const s=GEL.mauer.seite===0?-1:1,YA=art!=='hoehe'||stufe===2?38:45.5,Y0=.6-YA;let cur=.6;
  const P=BURG.plan({volk:/^(fr|en)$/.test(volkBau())?volkBau():null,saat:B.saat!=null?B.saat:1+GSAAT%97,stufe,art,schlacht:true,feld:()=>cur-Y0}),GX=P.graben.x,Zo=10+GX,KA=P.kasten=P.kasten0||[-76,GX+13,-52,56];
  const toB=(x,z)=>[Zo-s*z,s*x],toW=(bx,bz)=>[s*bz,s*(Zo-bx)];
  const boden=(x,z,h)=>{cur=h;const bx=Zo-s*z,bz=s*x;return P.hoehe(bx,bz)+Y0;};
  /* ---- feines Höhenraster (1 m) im Burgkasten, mit Brücke ---- */
  const HW=KA[1]-KA[0]+1|0,HH=KA[3]-KA[2]+1,HF=new Float32Array(HW*HH),br=P.bruecke,bl=Math.hypot(br.nach[0]-br.von[0],br.nach[2]-br.von[2]),bux=(br.nach[0]-br.von[0])/bl,buz=(br.nach[2]-br.von[2])/bl;
  const aufBr=(x,z,w)=>{const a=(x-br.von[0])*bux+(z-br.von[2])*buz,l=(x-br.von[0])*-buz+(z-br.von[2])*bux;return a>-1.2&&a<bl+.6&&Math.abs(l)<w?a/bl:null;};
  for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const x=KA[0]+i,z=KA[2]+j,t=aufBr(x,z,Math.max(3,br.breite/2+1.2));let h=P.hoehe(x,z);if(t!=null)h=Math.max(h,br.von[1]+(br.nach[1]-br.von[1])*Math.max(0,Math.min(1,t)));HF[j*HW+i]=h+Y0;}
  const o={P,stufe,art,s,GX,Zo,KA,Y0,toB,toW,boden,h:0,B};
  o.imKasten=(x,z)=>{const fx=Zo-s*z-KA[0],fz=s*x-KA[2];if(!(fx>=0&&fz>=0&&fx<HW-1&&fz<HH-1))return false;const i=fx|0,j=fz|0,tx=fx-i,tz=fz-j,q=j*HW+i,a=HF[q],b=HF[q+1],c=HF[q+HW],d=HF[q+HW+1];o.h=a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;return true;};
  const loch=5;o.imLoch=(x,z)=>{const bx=Zo-s*z,bz=s*x;return bx>KA[0]+loch&&bx<KA[1]-1&&bz>KA[2]+loch&&bz<KA[3]-loch;};
  /* ---- Sperrflächen: Raster 0,5 m. 0 zu, 1 frei, 10+i Durchfahrt i, 20+i Sturmstelle i ---- */
  const D=.5,W=Math.round((KA[1]-KA[0])/D),HG_=Math.round((KA[3]-KA[2])/D),M=new Uint8Array(W*HG_),ZO=new Uint8Array(W*HG_);
  const st2=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,t=((x-a[0])*dx+(z-a[1])*dz)/l;return[t,((z-a[1])*dx-(x-a[0])*dz)/l,l];};
  const drin=(x,z,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  const RF=P.reihe||(stufe===2?['zwinger','vorburg','kern']:['kern']),hofPoly=RF.map(r=>P.ringe.find(q=>q.id===r).umriss),TO=RF.map(r=>P.tore.find(t=>t.ring===r)),ST=RF.map(r=>P.sturm.find(q=>q.ring===r)||null);
  o.n=RF.length;
  const zoneB=(x,z)=>{for(let k=RF.length-1;k>=0;k--)if(drin(x,z,hofPoly[k]))return k+1;return 0;};
  const kante=P.rampen.filter(r=>r.mauer);
  for(let j=0;j<HG_;j++)for(let i=0;i<W;i++){const x=KA[0]+(i+.5)*D,z=KA[2]+(j+.5)*D,q=j*W+i,zo=zoneB(x,z);ZO[q]=zo;let v=zo>0?1:0;
    if(x>GX+6.8&&Math.abs(z)<P.sporn(x)-1.5)v=1;
    if(!v)for(const r of P.rampen){if(r.damm)continue;const[t,l,L]=st2(x,z,r.von,r.nach);if(t>-.6&&t<L+.6&&Math.abs(l)<r.breite/2-.3)v=1;}
    if(!v){const t=aufBr(x,z,br.breite>5?br.breite/2-.3:1.95);if(t!=null)v=1;}
    if(v)for(const rg of P.ringe){for(const m of rg.mauern){const[t,l,L]=st2(x,z,m.von,m.nach);if(t>-m.dicke/2&&t<L+m.dicke/2&&Math.abs(l)<m.dicke/2+.3){v=0;break;}}if(!v)break;}
    if(v)for(const t of P.tuerme)if(t.form==='rund'?Math.hypot(x-t.x,z-t.z)<t.r+.35:Math.abs(x-t.x)<t.b/2+.35&&Math.abs(z-t.z)<t.t/2+.35||t.id==='bergfried'&&x<t.x&&x>t.x-t.b/2-2.6&&Math.abs(z-t.z)<t.t/2){v=0;break;}
    if(v)for(const g of P.bauten){const c=Math.cos(g.ry),e=Math.sin(g.ry),dx=x-g.x,dz=z-g.z;if(Math.abs(dx*c-dz*e)<g.b/2+.35&&Math.abs(dx*e+dz*c)<g.t/2+.35){v=0;break;}}
    if(v)for(const r of P.treppen){const[t,l,L]=st2(x,z,[r.von[0],r.von[2]],[r.nach[0],r.nach[2]]);if(t>.8&&t<L+.4&&Math.abs(l)<r.breite/2+.2){v=0;break;}}
    if(v)for(const r of kante){const[t,l,L]=st2(x,z,r.von,r.nach),w=r.breite/2,a=Math.abs(l);if(a>w-.1&&a<w+.7&&t>-.2&&t<L+.2){const k=Math.max(0,Math.min(1,t/L)),y=r.von[2]+(r.nach[2]-r.von[2])*k,sg=l<0?-1:1,ux=(r.nach[0]-r.von[0])/L,uz=(r.nach[1]-r.von[1])/L;if(Math.abs(P.rohhoehe(r.von[0]+ux*t-uz*(w+1.2)*sg,r.von[1]+uz*t+ux*(w+1.2)*sg)-y)>.55){v=0;break;}}}
    TO.forEach((g,k)=>{const dx=x-g.x,dz=z-g.z,a=dx*g.n[0]+dz*g.n[1],l=dz*g.n[0]-dx*g.n[1];if(Math.abs(a)<=g.t/2+.15&&Math.abs(l)<g.b/2+.2)v=Math.abs(l)<g.breite/2-.05?10+k:0;});
    ST.forEach((g,k)=>{if(!g)return;const dx=x-g.x,dz=z-g.z,a=dx*g.n[0]+dz*g.n[1],l=dz*g.n[0]-dx*g.n[1];if(Math.abs(l)<3.3&&a>-(g.hb+.5+g.lauf)&&a<g.hb+.35)v=20+k;});
    M[q]=v;}
  /* ---- Abstandsfelder: 0 Angreifer ohne Leitern (Reiter, Geschütz), 1 Angreifer zu Fuß, 2 Verteidiger ---- */
  const VF=[0,1,2].map(()=>({D:null,X:null,Z:null,nr:null,nb:null,F:new Map()}));
  o.front=0;o.offen=RF.map(()=>false);o.leiter=RF.map(()=>false);o.voll_=RF.map(()=>false);o.br=[];o.zugang=RF.map(()=>[]);   // voll_: Halsgraben gefüllt, br: Bresche offen, zugang: Wege durch Breschen je Hof (021b)
  const frei=(v,c)=>c===1||c>=50&&v>0&&o.br[c-50]||c>=40&&c<50&&v>0&&o.voll_[c-40]||c>=20&&c<30&&v>0&&o.leiter[c-20]||c>=10&&c<20&&(o.offen[c-10]||v===2&&c-10>o.front);   // Verteidiger gehen durch die Tore hinter sich, nicht durch das umkämpfte
  const edt=(f,n,m)=>{const g=new Float32Array(Math.max(n,m)),v=new Int32Array(Math.max(n,m)),z=new Float32Array(Math.max(n,m)+1),e=(N,get,set)=>{let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=0;q<N;q++)g[q]=get(q);for(let q=1;q<N;q++){let t;do{t=((g[q]+q*q)-(g[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}while(t<=z[k]&&--k>-1);k++;v[k]=q;z[k]=t;z[k+1]=1e20;}k=0;for(let q=0;q<N;q++){while(z[k+1]<q)k++;set(q,(q-v[k])*(q-v[k])+g[v[k]]);}};
    for(let i=0;i<n;i++)e(m,q=>f[q*n+i],(q,w)=>{f[q*n+i]=w;});for(let j=0;j<m;j++)e(n,q=>f[j*n+q],(q,w)=>{f[j*n+q]=w;});return f;};
  function feld(v){const V=VF[v];if(V.D)return V;const n=W*HG_,a=new Float32Array(n),b=new Float32Array(n);for(let q=0;q<n;q++){const f=frei(v,M[q]);a[q]=f?1e9:0;b[q]=f?0:1e9;}edt(a,W,HG_);edt(b,W,HG_);for(let q=0;q<n;q++)a[q]=a[q]>0?(Math.sqrt(a[q])-.5)*D:-(Math.sqrt(b[q])-.5)*D;V.D=a;return V;}
  const ab=(v,bx,bz)=>{const A=VF[v].D||feld(v).D;let fx=(bx-KA[0])/D-.5,fz=(bz-KA[2])/D-.5;fx=fx<0?0:fx>W-1.01?W-1.01:fx;fz=fz<0?0:fz>HG_-1.01?HG_-1.01:fz;const i=fx|0,j=fz|0,tx=fx-i,tz=fz-j,q=j*W+i,a=A[q],b=A[q+1],c=A[q+W],d=A[q+W+1];return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;};
  const drinK=(bx,bz)=>bx>KA[0]&&bx<KA[1]&&bz>KA[2]&&bz<KA[3];
  o.frei=(v,x,z)=>{const bx=Zo-s*z,bz=s*x;return drinK(bx,bz)?ab(v,bx,bz):bx>GX+7?P.sporn(bx)-1.5-Math.abs(bz):-9;};
  o.d=(x,z)=>{const bx=Zo-s*z,bz=s*x;if(!drinK(bx,bz))return-Math.max(12,Math.hypot(Math.max(0,KA[0]-bx,bx-KA[1]),Math.max(0,KA[2]-bz,bz-KA[3])));let m=1e9;for(const Q of hofPoly)for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[j],b=Q[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((bx-a[0])*dx+(bz-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(bx-a[0]-dx*t,bz-a[1]-dz*t));}return zoneB(bx,bz)?m:-m;};
  const DS=new Float32Array(HW*HH);for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const w=toW(KA[0]+i,KA[2]+j);DS[j*HW+i]=o.d(w[0],w[1]);}
  {const d0=o.d;o.d=(x,z)=>{const fx=Zo-s*z-KA[0],fz=s*x-KA[2];return fx>=0&&fz>=0&&fx<HW-1&&fz<HH-1?DS[(fz+.5|0)*HW+(fx+.5|0)]:-Math.max(12,-d0(x,z));};}
  o.zone=(x,z)=>{const i=(Zo-s*z-KA[0])/D|0,j=(s*x-KA[2])/D|0;return i<0||j<0||i>=W||j>=HG_?0:ZO[j*W+i];};
  /* aus Mauern, Bauten und vom Fels wegschieben -> _hx,_hz */
  o.push=(x,z,pad,v)=>{_hx=x;_hz=z;let bx=Zo-s*z,bz=s*x;const x0=bx,z0=bz;
    if(!drinK(bx,bz)){if(bx<GX+9)bx=GX+9;const w=P.sporn(bx)-1.5-pad;if(Math.abs(bz)>w)bz=bz<0?-w:w;}
    else for(let k=0;k<4;k++){const d=ab(v,bx,bz);if(d>=pad-.01)break;let gx=ab(v,bx+.4,bz)-ab(v,bx-.4,bz),gz=ab(v,bx,bz+.4)-ab(v,bx,bz-.4),l=Math.hypot(gx,gz);if(l<.05){const n=nah(v,bx,bz);if(n<0)break;bx=VF[v].X[n];bz=VF[v].Z[n];break;}bx+=gx/l*(pad-d+.02);bz+=gz/l*(pad-d+.02);}
    if(bx===x0&&bz===z0)return false;_hx=s*bz;_hz=s*(Zo-bx);return true;};
  /* ---- Wegenetz: Knoten alle 1,25 m ---- */
  const K=1.25,KB=Math.ceil((KA[1]-KA[0])/K),KH=Math.ceil((KA[3]-KA[2])/K);
  const sichtB=(v,ax,az,bx,bz,c)=>{const l=Math.hypot(bx-ax,bz-az),m=Math.ceil(l/.6)||1;for(let k=1;k<m;k++){const q=k/m;if(ab(v,ax+(bx-ax)*q,az+(bz-az)*q)<c)return false;}return true;};
  function netz(v){const V=feld(v);if(V.nr)return V;const nr=new Int32Array(KB*KH).fill(-1),X=[],Z=[];
    for(let j=0;j<KH;j++)for(let i=0;i<KB;i++){let x=KA[0]+(i+.5)*K,z=KA[2]+(j+.5)*K;const m=M[Math.min(HG_-1,(z-KA[2])/D|0)*W+Math.min(W-1,(x-KA[0])/D|0)];if(v===2&&m>=20&&m<30||ab(v,x,z)<.5)continue;nr[j*KB+i]=X.length;X.push(x);Z.push(z);}
    const nb=[];for(let q=0;q<X.length;q++){const i=(X[q]-KA[0])/K|0,j=(Z[q]-KA[2])/K|0,L=[],eng=ab(v,X[q],Z[q])<1.1?2:0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const e=i+a>=0&&i+a<KB&&j+b>=0&&j+b<KH?nr[(j+b)*KB+i+a]:-1;if(e>=0&&ab(v,(X[q]+X[e])/2,(Z[q]+Z[e])/2)>.42)L.push(e,(a&&b?7:5)+eng);}nb.push(L);}
    /* nächster Knoten je Zelle, bevorzugt im selben Hof */
    const nz=nr.slice();let Q=[];for(let k=0;k<nz.length;k++)if(nz[k]>=0)Q.push(k);const z_=k=>ZO[Math.min(HG_-1,((k/KB|0)+.5)*K/D|0)*W+Math.min(W-1,((k%KB)+.5)*K/D|0)];
    for(const gleich of[true,false]){let R=Q;while(R.length){const N=[];for(const k of R){const i=k%KB,j=k/KB|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,w=j+b;if(u<0||w<0||u>=KB||w>=KH)continue;const e=w*KB+u;if(nz[e]>=0||gleich&&z_(e)!==z_(k))continue;nz[e]=nz[k];N.push(e);}}R=N;}Q=[];for(let k=0;k<nz.length;k++)if(nz[k]>=0)Q.push(k);}
    V.nr=nz;V.X=X;V.Z=Z;V.nb=nb;return V;}
  const nah=(v,bx,bz)=>{const V=netz(v),i=Math.max(0,Math.min(KB-1,(bx-KA[0])/K|0)),j=Math.max(0,Math.min(KH-1,(bz-KA[2])/K|0));return V.nr[j*KB+i];};
  const kosten=(v,c)=>{const V=VF[v];let f=V.F.get(c);if(f)return f;const m=V.X.length,N=V.nb,Di=new Int32Array(m).fill(1e9),A=new Int16Array(m).fill(-1);Di[c]=0;const S=[[c]];for(let d=0;d<S.length;d++){const L=S[d];if(!L)continue;for(let q=0;q<L.length;q++){const a=L[q];if(Di[a]!==d)continue;const n=N[a];for(let k=0;k<n.length;k+=2){const e=n[k],w=d+n[k+1];if(w<Di[e]){Di[e]=w;A[e]=a;(S[w]||(S[w]=[])).push(e);}}}S[d]=null;}if(V.F.size>120)V.F.clear();f={Di,A};V.F.set(c,f);return f;};
  /* Schritt zum Ziel -> _fx,_fz; false = geradeaus */
  const gehe=(v,ax,az,tx,tz)=>{const l=Math.hypot(tx-ax,tz-az);if(l<.8)return false;const c0=Math.min(.42,ab(v,ax,az)-.05,ab(v,tx,tz)-.05);if(sichtB(v,ax,az,tx,tz,c0))return false;const c=nah(v,tx,tz),a=nah(v,ax,az);if(a<0||c<0)return false;const V=VF[v],f=kosten(v,c).A;let e=a,z=-1;const ce=Math.min(.42,ab(v,ax,az)-.05);for(let k=0;k<9;k++){if(sichtB(v,ax,az,V.X[e],V.Z[e],ce))z=e;else if(k>1)break;const q=f[e];if(q<0)break;e=q;}if(z<0)z=a;if(z===a&&f[a]>=0&&Math.hypot(V.X[a]-ax,V.Z[a]-az)<.8)z=f[a];const w=toW(V.X[z],V.Z[z]);_fx=w[0];_fz=w[1];return true;};
  const TG=TO.map(g=>({a:[g.x+g.n[0]*(g.t/2+3.2),g.z+g.n[1]*(g.t/2+3.2)],i:[g.x-g.n[0]*(g.t/2+2.2),g.z-g.n[1]*(g.t/2+2.2)]})),SG=ST.map(g=>g&&{a:[g.x+g.n[0]*(g.hb+3.4),g.z+g.n[1]*(g.hb+3.4)],i:[g.x-g.n[0]*(g.hb+g.lauf+1.9),g.z-g.n[1]*(g.hb+g.lauf+1.9)]});
  o.zu=false;o.ziel=(sx,sz,tx,tz,v)=>{o.zu=false;let ax=Zo-s*sz,az=s*sx,bx=Zo-s*tz,bz=s*tx;const ia=drinK(ax,az),ib=drinK(bx,bz);if(!ia&&!ib)return false;netz(v);
    const za=o.zone(sx,sz),zb=o.zone(tx,tz);
    if(!ia){ax=Math.min(KA[1]-1.2,Math.max(GX+7.5,ax));az=Math.max(KA[2]+1,Math.min(KA[3]-1,az));}if(!ib){bx=KA[1]-1.2;bz=Math.max(KA[2]+4,Math.min(KA[3]-4,bz));}
    if(za===zb)return gehe(v,ax,az,bx,bz)||!ia&&false;
    const rein=zb>za,k=(rein?za+1:za)-1,off=o.offen[k]||v===2&&k>o.front,lei=v===1&&o.leiter[k],bre=v>0?o.zugang[k]:[];let Q=null;
    const u_=o.cu,sch=o.ver*16+k*2+(rein?1:0);
    if(u_&&u_.zugS===sch&&u_.zugG){Q=rein?u_.zugG.i:u_.zugG.a;}   // die ganze Einheit nimmt denselben Zugang und bleibt dabei
    else if(off||lei||bre.length){let best=1e9;for(const[da,G,z]of[[off,TG[k],0],[lei,SG[k],150],...bre.map(G=>[1,G,20])]){if(!da||!G)continue;const c=nah(v,...(rein?G.i:G.a)),a=nah(v,ax,az);if(a<0||c<0)continue;const d=kosten(v,c).Di[a]+z;if(d<best){best=d;Q=rein?G.i:G.a;if(u_){u_.zugS=sch;u_.zugG=G;}}}}
    if(!Q){const w=rein?TG[k].a:TG[k].i;if(gehe(v,ax,az,w[0],w[1]))return true;o.zu=true;const u=toW(w[0],w[1]);_fx=u[0];_fz=u[1];return true;}
    if(gehe(v,ax,az,Q[0],Q[1]))return true;const u=toW(Q[0],Q[1]);_fx=u[0];_fz=u[1];return true;};
  /* Platz eines Mannes: liegt er in einer Mauer oder dahinter, rückt er zur Mitte der Einheit -> _tx,_tz */
  o.platz=(u,v)=>{const ax=Zo-s*u.cz,az=s*u.cx,bx=Zo-s*_tz,bz=s*_tx;if(!drinK(bx,bz)&&!drinK(ax,az)){return;}const l=Math.hypot(bx-ax,bz-az),m=Math.ceil(l/.6);let q=0;for(let k=1;k<=m;k++){const w=k/m;if(o.frei(v,s*(az+(bz-az)*w),s*(Zo-(ax+(bx-ax)*w)))<.3)break;q=w;}if(q<1){const w=toW(ax+(bx-ax)*q,az+(bz-az)*q);_tx=w[0];_tz=w[1];}};
  /* ---- Abschnitte für WA.L ---- */
  const welt=(x,z)=>toW(x,z),ab_=(g,extra)=>{const w=welt(g.x,g.z),nx=-s*g.n[1],nz=s*g.n[0];return Object.assign({x:w[0],z:w[1],s:w[0],nx,nz,tx:-nz,tz:nx,f:Math.atan2(-nx,-nz),offen:false,leiter:false,stein:0},extra);};
  o.L=[];
  TO.forEach((g,k)=>o.L.push(ab_(g,{id:k,k:0,ring:k,tor:g,hb:g.t/2,lat:g.b/2,oben:g.boden+g.hoch+Y0,yI:g.boden+Y0})));
  ST.forEach((g,k)=>{if(g)o.L.push(ab_(g,{id:10+k,k:1+k,ring:k,stelle:g,hb:g.hb,lat:3.4,oben:g.oben+Y0,yI:g.boden+Y0,lauf:g.lauf}));});
  {let id=20;for(let k=0;k<RF.length;k++){const nurBr=k===0&&stufe===2&&art==='hoehe';   /* Zwinger der Höhenburg: unbesetzt, nur als Breschenziel */const rg=P.ringe.find(q=>q.id===RF[k]),A=[];for(const m of rg.mauern){const L=Math.hypot(m.nach[0]-m.von[0],m.nach[1]-m.von[1]),ux=(m.nach[0]-m.von[0])/L,uz=(m.nach[1]-m.von[1])/L;let nx=uz,nz=-ux;if(drin(m.von[0]+ux*L/2+nx*2,m.von[1]+uz*L/2+nz*2,rg.umriss)){nx=-nx;nz=-nz;}if(nx<-.25)continue;
      const X=[];for(const t of P.tore)if(t.mauer===m.id){const c=(t.x-m.von[0])*ux+(t.z-m.von[1])*uz;X.push([c-t.b/2,c+t.b/2]);}for(const t of P.sturm)if(t.mauer===m.id){const c=(t.x-m.von[0])*ux+(t.z-m.von[1])*uz;X.push([c-3.6,c+3.6]);}if(P.art||P.volk)for(const t of P.tuerme){const c=(t.x-m.von[0])*ux+(t.z-m.von[1])*uz,d=Math.abs((t.x-m.von[0])*-uz+(t.z-m.von[1])*ux),r=t.r||Math.max(t.b,t.t)/2;if(d<r&&c>-r&&c<L+r)X.push([c-r-.4,c+r+.4]);}X.sort((a,b)=>a[0]-b[0]);let a=.8;for(const[c,d]of[...X,[L-.8,L]]){if(c-a>6.5){const f=(a+c)/2;A.push(ab_({x:m.von[0]+ux*f,z:m.von[1]+uz*f,n:[nx,nz]},{ring:k,wehr:true,hb:m.dicke/2,lg:Math.min(14.5,c-a-.8),oben:m.oben+Y0,yI:rg.boden+Y0,wert:nx*2+Math.min(14.5,c-a)/10,nurBr}));}a=Math.max(a,d);}}
    A.sort((p,q)=>q.wert-p.wert);for(const q of A){q.id=id;q.k=id++;o.L.push(q);}}}
  /* örtliche Lage an einer Öffnung mit Leitern: _bd > 0 innen, _bl quer */
  o.bd=0;o.bl=0;o.lok=(q,x,z)=>{const dx=x-q.x,dz=z-q.z;o.bd=dx*q.nx+dz*q.nz;o.bl=dx*q.tx+dz*q.tz;};
  o.bei=(x,z,rand)=>{for(let i=0;i<WA.o.length;i++){const e=WA.o[i],q=e.q;if(e.art!=='leiter')continue;o.lok(q,x,z);if(o.bl>-3.2-rand&&o.bl<3.2+rand&&o.bd>-q.hb-4&&o.bd<q.hb+q.lauf+.6)return e;}return null;};
  o.hoch=(x,z)=>{const e=o.bei(x,z,.3);if(!e)return 0;const q=e.q,d=o.bd,h=q.oben-H(x,z);if(d<-q.hb-.1)return h*sst(-q.hb-.9,-q.hb-.1,d);if(d<q.hb+.4)return h;return Math.max(0,q.oben+(q.yI-q.oben)*Math.min(1,(d-q.hb-.4)/q.lauf)-H(x,z));};
  o.klettert=(x,z)=>{const e=o.bei(x,z,.3);return!!e&&o.bd>-e.q.hb-.9&&o.bd<-e.q.hb-.1;};
  o.trennt=(ax,az,bx,bz)=>{if(WA.o.length&&(o.klettert(ax,az)||o.klettert(bx,bz)))return true;const l=Math.hypot(bx-ax,bz-az),m=Math.max(2,Math.ceil(l/.7));for(let k=0;k<=m;k++){const q=k/m;if(o.frei(1,ax+(bx-ax)*q,az+(bz-az)*q)<-.12)return true;}return false;};
  o.tempo=(x,z)=>{const e=o.bei(x,z,.3);if(e){const q=e.q,d=o.bd;return d<-q.hb-.9||d>q.hb+q.lauf?1:d<-q.hb-.05?.065*8.8/Math.max(5,q.oben-H(x,z)):.7;}return 1;};
  o.ver=1;o.cu=null;o.neuNetz=()=>{o.ver++;for(const V of VF){V.D=V.nr=null;V.F.clear();}};
  o.lauf=v=>netz(v).X.length;
  /* für Breschen und Grabenfüllung (021b): Sperrraster, Höhenraster (mit Urzustand), Abschnitte aus der Welt in Burgmeter */
  o.raster={M,ZO,W,HG:HG_,D,HF,HF0:HF.slice(),HW,HH,TG,SG};
  o.WERTE={RF,TO,ST,hofPoly};
  return o;})():null;
/* Sturm auf die Stadt (22.12.): OPT.gelaende.mauer.sturm=true stellt die Mauer ins Feld. Ein gerader Mauerzug quer über das Feld mit sieben angreifbaren Abschnitten (Mitte: Tor),
   dahinter Platz und Häuser. Durch die Mauer geht es nur über Öffnungen: Tor (gerammt), Bresche (beschossen), Leitern (nur zu Fuß). d = Abstand zur Mauerachse, >0 in der Stadt. */
var VORST=[];   // Gärten und Hütten vor den Toren (Bild), gefüllt von STADTWAND
const WA=GEL&&GEL.mauer&&GEL.mauer.sturm?(function(){const M=GEL.mauer,holz=M.art==='holz',nz=M.ep>=3&&!M.stil,fe=Object.assign({},M.fest||{});if(nz&&!fe.graben)fe.graben='graben';const w={fest:fe,BA:nz?[{x:-73,z:9,d:-18},{x:73,z:15,d:-18}]:[],BT:nz&&(!M.geraet||M.geraet.bat)?[{x:-88,d:-86},{x:88,d:-86}]:[],TU:fe.turm||!holz?(fe.turm?[-59.5,-42.5,-25.5,25.5,42.5,59.5]:[-42.5,-25.5,25.5,42.5]).map((x,i)=>({x,z:2+i*.7})):[],s:M.seite===0?-1:1,z0:38-GRV,b:2.1,xs:46,t:94,seg:17,seite:M.seite?1:0,holz,nz,h:(nz?5.4:holz?4.8:7)+M.stufe*.9+(fe.wall==='hoch'?1.8:0),ram:M.geraet?!!M.geraet.ram:true,lad:M.geraet?!!M.geraet.lad:true,tow:!BU&&!nz&&fe.graben!=='wasser'&&(M.geraet?!!M.geraet.tow:M.stufe>=2),towU:null,towQ:null,L:[],o:[],neu:null};
  const SPM=M.ep===1&&!holz&&!M.stil,   // Spätantike (31.12.): dickere Mauern, enge Tore zwischen U-Türmen halten länger als in der Antike
    TORK=SPM?1.02:.8,max=((holz?70:100)+M.stufe*(holz?20:40))*(fe.wall==='dick'?1.5:1)*(SPM?1.12:1),sch=Math.max(0,Math.min(1,+M.schaden||0));for(let k=-3;k<=3;k++)w.L.push({k,x:k*17,max:k?max:max*(fe.tor?1.3:TORK)*(fe.tor==='doppel'?1.3:1),hp:(k?max:max*(fe.tor?1.3:TORK)*(fe.tor==='doppel'?1.3:1))*(1-sch*.6),offen:false,leiter:false,stein:0});return w;})():null;
/* Schlachttempo (28.12., Moritz: nicht zu schnell, Zeit zum Handeln). OPT.tempo 'ruhig' (Standard) oder 'zuegig' (Werte wie bisher). T_WEG = Marsch und Lauf, ZK = Kampf zeitlich gedehnt (Schlagfolge, Nachladen,
   Mutverlust und Erholung je Sekunde, Ermüdung, Atempausen, Wartezeiten der Computer-Führung), T_LIMIT = Zeitgrenze, MKT = Mutverlust je Gefallenem im Feld, je Epoche (die Linien brechen etwas früher, es sterben weniger). Die Werte je Hieb bleiben, darum bleiben auch die Verhältnisse der Truppen. */
const RUHIG=OPT.tempo!=='zuegig',T_WEG=RUHIG?(WA?.9:.8):1,ZK=RUHIG?(WA?1.1:1.85):1,T_LIMIT=RUHIG?(WA?1.2:1.4):1,MKT=RUHIG&&!WA?[1.75,1.15,1.4,1.25,1]:null;
/* Festung ringsum (v423, 26.12.): GEL.mauer.ring. Die Mauer ist eine geschlossene, gewachsene Form um die Stadt. Alles rechnet mit zwei Größen: s = Stelle entlang der Mauer (0 = Haupttor, dem Feld zugewandt,
   wächst nach +x) und d = Abstand zur Mauerlinie (> 0 in der Stadt). Bei gerader Mauer ist s = x. Innen gibt es Mauergasse, Straßen von den Toren zum Markt und Häuserblöcke dazwischen. */
/* Großstadt: zusätzliche Gassen (o.gas: {P:[[x,z]…],b:halbe Breite}) und Plätze (o.plz: {x,z,ry,c,s,hb,ht}). Weil Straßen, Gassen und Plätze dann beliebig liegen, kommt der Abstand zur
   nächsten freien Fläche aus einem Feld im Halbmeterraster; haus() und raus() behalten ihre Bedeutung. Gewachsen: ungleiche Ringgassen und kurze Quergassen; geplant (Rom, China): Straßenraster. */
function stadtNetz(o,{N,R,C,rz,plan,dreh,s0,GR}){
  const TAU2=PI*2,{cx,cz,stra,GA,SB}=o,gas=o.gas=[],plz=o.plz=[],Rm=Math.max(...R)+1,Rw=a=>{const w=Math.atan2(Math.sin(a),Math.cos(a));return R[Math.min(N-1,Math.max(0,(w+PI)/TAU2*N|0))];},pk=(a,q)=>[cx+Math.sin(a)*q,cz-s0*Math.cos(a)*q];
  const platz=(x,z,ry,hb,ht)=>{plz.push({x,z,ry,c:Math.cos(ry),s:Math.sin(ry),hb,ht});},innen=(p,m)=>{o.at(p[0],p[1]);return _wgd>GA+m;};
  if(plan){const du=GR>1?37:34,dv=GR>1?33:31,e1=[Math.sin(dreh),-s0*Math.cos(dreh)],e2=[Math.cos(dreh),s0*Math.sin(dreh)],P=(u,v)=>[cx+e1[0]*v+e2[0]*u,cz+e1[1]*v+e2[1]*u];
    const zug=f=>{let L=[];const fertig=()=>{if(L.length>4)gas.push({P:L,b:2.6});L=[];};for(let t=-Rm;t<=Rm;t+=3){const p=f(t);o.at(p[0],p[1]);if(_wgd>GA-1.5&&_wgr>o.mr(_wgt)-1.5)L.push(p);else fertig();}fertig();};
    for(let k=1;k*du<Rm;k++)for(const e of[-1,1]){const u=e*k*du+(rz(200+k*2+(e>0?1:0))-.5)*3;zug(t=>P(u,t));}for(let k=1;k*dv<Rm;k++)for(const e of[-1,1]){const v=e*k*dv+(rz(240+k*2+(e>0?1:0))-.5)*3;zug(t=>P(t,v));}
    const ry=Math.atan2(e1[0],e1[1]),K=[[1,1],[-1,1],[-1,-1],[1,-1],[2,0],[-2,0]].sort((a,b)=>rz(300+a[0]*7+a[1])-rz(300+b[0]*7+b[1]));for(const[i,j]of K){if(plz.length>=GR+(GR>1?1:0))break;const p=P(i*du+(i>0?-1:1)*8,j?j*dv+(j>0?-1:1)*7:9);if(innen(p,14))platz(p[0],p[1],ry,11.5,9.5);}
  }else{const F=GR>1?[.40,.71]:[.54],qv=(a,f,k)=>{const m=o.mr(a),w=Rw(a)-GA;return m+(w-m)*(f+.035*Math.sin(2*a+rz(210+k)*6)+.03*Math.sin(3*a+rz(220+k)*6)+.012*Math.sin(7*a+rz(230+k)*6));},T=[...stra].sort((a,b)=>a-b),ST=T.map((a,i)=>[a,i+1<T.length?T[i+1]:T[0]+TAU2]);
    F.forEach((f,k)=>{ST.forEach(([a0,a1],i)=>{const L=[],w0=o.sa(a0,qv(a0,f,k)),z1=T[(i+1)%T.length],n=Math.round((a1-a0)*qv((a0+a1)/2,f,k)/4);let w1=o.sa(z1,qv(z1,f,k));while(w1<w0)w1+=TAU2;for(let q=0;q<=n;q++){const a=w0+(w1-w0)*q/n;L.push(pk(a,qv(a,f,k)));}gas.push({P:L,b:2.7});});});
    const Z=[0,...F,1.03];for(let k=0;k<Z.length-1;k++)ST.forEach(([a0,a1],i)=>{const qm=qv((a0+a1)/2,(Z[k]+Z[k+1])/2,k),n=Math.max(1,Math.round((a1-a0)*qm/43));for(let j=1;j<n;j++){const h=rz(400+k*37+i*11+j),a=a0+(a1-a0)*(j+(h-.5)*.35)/n,sch=(rz(500+k*37+i*11+j)-.5)*13,L=[],q0=k?qv(a,Z[k],k-1):o.mr(a)-1,q1=k<Z.length-2?qv(a,Z[k+1],k):Rw(a)-GA+1.5,m=Math.max(3,Math.round((q1-q0)/3));for(let e=0;e<=m;e++){const q=q0+(q1-q0)*e/m;L.push(pk(a+(sch*(e/m-.5)+1.6*Math.sin(e*.9+h*6))/q,q));}gas.push({P:L,b:2.35});}});
    for(let i=0;i<GR+(GR>1?1:0);i++){const a=T[(i*2+(rz(17)*T.length|0)+(i>1?1:0))%T.length],k=GR>1&&i>0?1:0,q=qv(a,F[k],k)-(k?7:2),p=o.st(a,q),e=rz(310+i)<.5?1:-1,hb=[11.5,9,8.5][i],ht=[10,8.5,7.5][i],x=p[0]+p[3]*e*(hb*.72),z=p[1]-p[2]*e*(hb*.72);if(innen([x,z],14))platz(x,z,Math.atan2(p[2],p[3])+(rz(320+i)-.5)*.22,hb,ht);}}
  /* Abstandsfeld */
  const F_=.5,x0=cx-Rm-2,z0=cz-Rm-2,n=Math.ceil((Rm+2)*2/F_)+1,D=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){o.at(x0+i*F_,z0+j*F_);D[j*n+i]=_wgr<1||_wgd<-2?-9:Math.min(_wgd-GA,_wgr-o.mr(_wgt));}
  const zug=(P,b)=>{const E=17+b;for(let k=0;k<P.length-1;k++){const[ax,az]=P[k],dx=P[k+1][0]-ax,dz=P[k+1][1]-az,l2=dx*dx+dz*dz||1e-9,i0=Math.max(0,(Math.min(ax,ax+dx)-E-x0)/F_|0),i1=Math.min(n-1,(Math.max(ax,ax+dx)+E-x0)/F_|0),j0=Math.max(0,(Math.min(az,az+dz)-E-z0)/F_|0),j1=Math.min(n-1,(Math.max(az,az+dz)+E-z0)/F_|0);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=j*n+i;if(D[q]<=-b)continue;const X=x0+i*F_-ax,Y=z0+j*F_-az;let t=(X*dx+Y*dz)/l2;t=t<0?0:t>1?1:t;const u=X-dx*t,v=Y-dz*t,d=Math.sqrt(u*u+v*v)-b;if(d<D[q])D[q]=d;}}};
  for(const a of stra){const L=[],e=Rw(a);for(let q=0;q<e+3;q+=3){const p=o.st(a,Math.max(1.1,q));L.push([p[0],p[1]]);}zug(L,SB);}for(const g of gas)zug(g.P,g.b);
  for(const p of plz)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=x0+i*F_-p.x,Y=z0+j*F_-p.z;if(X*X+Y*Y>1600)continue;const u=Math.abs(X*p.c-Y*p.s)-p.hb,v=Math.abs(X*p.s+Y*p.c)-p.ht,d=Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0),q=j*n+i;if(d<D[q])D[q]=d;}
  const tief=o.tief=(x,z)=>{let u=(x-x0)/F_,v=(z-z0)/F_;if(u<0||v<0||u>=n-1||v>=n-1)return-9;const i=u|0,j=v|0,q=j*n+i;u-=i;v-=j;return(D[q]*(1-u)+D[q+1]*u)*(1-v)+(D[q+n]*(1-u)+D[q+n+1]*u)*v;};
  o.dv=(x,z)=>{o.at(x,z);return _wgd;};
  o.haus=(x,z,pad)=>{o.at(x,z);const m=tief(x,z)+pad;return m>0?m:0;};
  o.raus=(x,z,pad)=>{let m=tief(x,z)+pad;if(m<=0)return false;let X=x,Z=z;for(let k=0;k<6&&m>0;k++){let gx=tief(X+.6,Z)-tief(X-.6,Z),gz=tief(X,Z+.6)-tief(X,Z-.6),l=Math.hypot(gx,gz);if(l<.15){gx=Math.sin(k*2.4+1);gz=Math.cos(k*2.4+1);l=1;}X-=gx/l*(m+.03);Z-=gz/l*(m+.03);m=tief(X,Z)+pad;}_hx=X;_hz=Z;return true;};}
let _wgs=0,_wgd=0,_wgt=0,_wgr=0,_wgx=0,_wgz=0;
