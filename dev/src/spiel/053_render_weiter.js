function bergAt(W,x,z){const u=(x-W.X0)/BERG_P*128-.5,v=(1-(W.MH-(z-W.Z0))/BERG_P)*128-.5,c=Math.floor(u),r=Math.floor(v),a=u-c,b=v-r,i=((c%128)+128)%128,j=((r%128)+128)%128,i1=(i+1)&127,j1=(j+1)&127;return(BERG_H[j*128+i]*(1-a)+BERG_H[j*128+i1]*a)*(1-b)+(BERG_H[j1*128+i]*(1-a)+BERG_H[j1*128+i1]*a)*b;}
function buildWorld(ti){
  const T=THEATERS[ti],X0=T.X0,Z0=T.Z0,MW=T.MW,MH=T.MH,TXW=T.TXW,TXH=T.TXH,HGW=T.HGW,HGH=T.HGH;
  const W={ti,T,X0,Z0,MW,MH,TXW,TXH,HGW,HGH,trees:[]};
  const colOf=lon=>(T.x(lon)-X0)/MW*TXW-0.5;
  // Landmaske (Polygone minus Seen)
  const LANDR=new Int16Array(TXW*TXH).fill(-1);
  const scanFill=(pts,val)=>{let la0=1e9,la1=-1e9;for(const q of pts){if(q[1]<la0)la0=q[1];if(q[1]>la1)la1=q[1];}const rA=Math.max(0,Math.floor((T.z(la1)-Z0)/MH*TXH)-1),rB=Math.min(TXH-1,Math.ceil((T.z(la0)-Z0)/MH*TXH)+1);for(let r=rA;r<=rB;r++){const lat=T.lat(Z0+(r+0.5)/TXH*MH),xs=[];
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>lat)!==(yj>lat))xs.push((xj-xi)*(lat-yi)/(yj-yi)+xi);}xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){const c0=Math.max(0,Math.ceil(colOf(xs[k]))),c1=Math.min(TXW-1,Math.floor(colOf(xs[k+1])));for(let c=c0;c<=c1;c++)LANDR[r*TXW+c]=val;}}};
  POLYS.forEach((P,pi)=>{if(P.th===ti)scanFill(P.pts,pi);});
  WATER.forEach(P=>{if(P.th===ti)scanFill(P.pts,-1);});
  W.LANDR=LANDR;
  W.land=(x,z)=>{const c=Math.floor((x-X0)/MW*TXW),r=Math.floor((z-Z0)/MH*TXH);return c>=0&&c<TXW&&r>=0&&r<TXH&&LANDR[r*TXW+c]>=0;};
  W.sg=(g,x,z)=>{const fc=clamp((x-X0)/MW*(HGW-1),0,HGW-1.001),fr=clamp((z-Z0)/MH*(HGH-1),0,HGH-1.001),c=Math.floor(fc),r=Math.floor(fr),u=fc-c,v=fr-r,i=r*HGW+c;return g[i]*(1-u)*(1-v)+g[i+1]*u*(1-v)+g[i+HGW]*(1-u)*v+g[i+HGW+1]*u*v;};
  const landL=W.land,sg=W.sg;
  // Höhen
  const LF0=new Float32Array(HGW*HGH),dx=MW/(HGW-1)*0.35,dz=MH/(HGH-1)*0.35;
  for(let r=0;r<HGH;r++)for(let c=0;c<HGW;c++){const x=X0+c/(HGW-1)*MW,z=Z0+r/(HGH-1)*MH;let s=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)s+=landL(x+a*dx,z+b*dz)?1:0;LF0[r*HGW+c]=s/9;}
  const lf=blurGrid(LF0,HGW,HGH,4),lfw=blurGrid(LF0,HGW,HGH,12);
  const hg=new Float32Array(HGW*HGH),mg=new Float32Array(HGW*HGH),fg=new Float32Array(HGW*HGH);
  for(let r=0;r<HGH;r++)for(let c=0;c<HGW;c++){
    const i=r*HGW+c;if(lf[i]<0.25||ti>0&&Math.min(r,c,HGH-1-r,HGW-1-c)<2){hg[i]=-0.03;continue;}
    const x=X0+c/(HGW-1)*MW,z=Z0+r/(HGH-1)*MH,lon=T.lon(x),lat=T.lat(z),m=mount(lon,lat),coast=sstep(0.5,0.86,lf[i]),shore=sstep(0.25,0.52,lf[i]);
    const ar=aridAt(lon,lat);
    mg[i]=m;fg[i]=sstep(0.52,0.66,fbm(lon*0.8+11.3,lat*0.8-4.2,4))*(1-sstep(0.5,0.8,m))*(1-sstep(0.55,0.9,ar))+tropAt(lon,lat)*0.55*(1-sstep(0.4,0.8,m));
    const rg=1-Math.abs(2*fbm(lon*1.7+3.1,lat*1.7-7.7,4)-1);
    const eg=ti>0?sstep(2,9,Math.min(r,c,HGH-1-r,HGW-1-c)):1;const inl=sstep(0.58,0.95,lf[i])*eg;hg[i]=-0.03*(1-shore)+0.006*shore+coast*(0.094+0.11*fbm(lon*0.6,lat*0.6,3)+0.05*fbm(lon*4,lat*4,2))+inl*0.13*Math.max(0,fbm(lon*1.7+31,lat*1.7+11,3))*(1-m)+T.hk*inl*(Math.pow(m,1.25)*(.16+1.55*bergAt(W,x,z))+.22*m*rg*rg);
  }
  // Flusstäler (v324): Flüsse laufen im Tal statt über den Grat; zur Quelle hin darf das Tal höher liegen
  {const cx=(HGW-1)/MW,cz=(HGH-1)/MH;for(const rv of RIVERS_DEF){const n=rv.length;for(let k=0;k+1<n;k++){for(let q=0;q<1;q+=.05){const lon=rv[k][0]+(rv[k+1][0]-rv[k][0])*q,lat=rv[k][1]+(rv[k+1][1]-rv[k][1])*q,x=T.x(lon),z=T.z(lat);if(x<X0||x>=X0+MW||z<Z0||z>=Z0+MH)continue;
     const t=(k+q)/(n-1),b=.14+.34*Math.pow(1-t,3),R=1.25,c0=(x-X0)*cx,r0=(z-Z0)*cz;for(let r=Math.max(1,Math.floor(r0-R*cz));r<=Math.min(HGH-2,Math.ceil(r0+R*cz));r++)for(let c=Math.max(1,Math.floor(c0-R*cx));c<=Math.min(HGW-2,Math.ceil(c0+R*cx));c++){const i=r*HGW+c;if(hg[i]<=b)continue;const d=Math.hypot((c-c0)/cx,(r-r0)/cz);if(d>R)continue;const g=b+.95*Math.max(0,d-.26);if(hg[i]>g){const w=sstep(R,R*.6,d);hg[i]=hg[i]*(1-w)+g*w;}}}}}}
  // Küsten und Hänge zähmen (Spieltest 23.12.: Klippe an der Adria): Höhe wächst mit dem Abstand vom Meer, kein Hang steiler als etwa 38 Grad
  {const N=HGW*HGH,sx=MW/(HGW-1),sz=MH/(HGH-1),dg=Math.hypot(sx,sz),D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=lf[i]<0.36?0:1e6;
    const pass=(f)=>{for(let r=1;r<HGH-1;r++)for(let c=1;c<HGW-1;c++)f(r*HGW+c,-1);for(let r=HGH-2;r>0;r--)for(let c=HGW-2;c>0;c--)f(r*HGW+c,1);};
    pass((i,s)=>{D[i]=Math.min(D[i],D[i+s]+sx,D[i+s*HGW]+sz,D[i+s*(HGW+1)]+dg,D[i+s*(HGW-1)]+dg);});
    for(let i=0;i<N;i++)if(hg[i]>0){const g=0.075+0.34*D[i]+0.06*D[i]*D[i];if(hg[i]>g*.6)hg[i]=hg[i]>g*1.6?g:g*.6+(hg[i]-g*.6)*.4;}   // weicher Anschlag
    pass((i,s)=>{if(hg[i]>0)hg[i]=Math.min(hg[i],Math.max(0,hg[i+s])+1.05*sx,Math.max(0,hg[i+s*HGW])+1.05*sz,Math.max(0,hg[i+s*(HGW+1)])+1.05*dg,Math.max(0,hg[i+s*(HGW-1)])+1.05*dg);});}
  // Stadtplätze einebnen, damit Gebäude nicht im Hang versinken
  // Nachbarplätze werden angeglichen und gemeinsam gemischt, damit keine Stadt halb auf dem höheren Platz der Nachbarprovinz steht (23.12.)
  {const cx=(HGW-1)/MW,cz=(HGH-1)/MH,PL=[],N=HGW*HGH,sw=new Float32Array(N),sh=new Float32Array(N),mw=new Float32Array(N),nd=new Float32Array(N).fill(9);
    const zellen=(p,r1,f)=>{for(let r=Math.max(0,Math.floor(p.r0-r1*cz)-1);r<=Math.min(HGH-1,Math.ceil(p.r0+r1*cz)+1);r++)for(let c=Math.max(0,Math.floor(p.c0-r1*cx)-1);c<=Math.min(HGW-1,Math.ceil(p.c0+r1*cx)+1);c++){const i=r*HGW+c;if(hg[i]>0)f(i,Math.hypot((c-p.c0)/cx,(r-p.r0)/cz));}};
    for(let pi=0;pi<PROV_DEF.length;pi++){const pc=PCENTER[pi];if(pc.th!==ti)continue;const p={x:pc.x,z:pc.z,c0:(pc.x-X0)*cx,r0:(pc.z-Z0)*cz,R:PROV_DEF[pi].cap?0.85:0.7};let s=0,n=0;zellen(p,p.R,(i,d)=>{if(d<p.R){s+=hg[i];n++;}});if(!n)continue;p.h=Math.max(0.03,s/n);if(p.h>.34)p.h=.34+(p.h-.34)*.3;PL.push(p);}
    for(let it=0;it<14;it++)for(let a=0;a<PL.length;a++)for(let b=a+1;b<PL.length;b++){const A=PL[a],B=PL[b],dx=A.x-B.x,dz=A.z-B.z;if(dx>1.7||dx<-1.7||dz>1.7||dz<-1.7)continue;const k=.5*(1-sstep(1.05,1.7,Math.hypot(dx,dz)))*(A.h-B.h);A.h-=k;B.h+=k;}
    for(const p of PL)zellen(p,p.R*1.6,(i,d)=>{const w=1-sstep(p.R,p.R*1.6,d),g=w*w*w/(.15+d*d);if(w<=0)return;sw[i]+=g;sh[i]+=g*p.h;if(w>mw[i])mw[i]=w;if(d<nd[i])nd[i]=d;});
    for(let i=0;i<N;i++)if(sw[i]>0){const nk=1-sstep(.45,.8,nd[i]),w=mw[i]*sstep(0.5-.04*nk,0.9-.22*nk,lf[i]);hg[i]=hg[i]*(1-w)+sh[i]/sw[i]*w;}}
  // danach Übergänge zur Küste noch einmal glätten: keine Zacken am Rand der Stadtplätze
  for(let it=0;it<3;it++){const q=Float32Array.from(hg);for(let r=1;r<HGH-1;r++)for(let c=1;c<HGW-1;c++){const i=r*HGW+c;if(hg[i]<=0||lf[i]>.8)continue;const w=.8*(1-sstep(.6,.8,lf[i])),P=j=>Math.max(0,q[j]);hg[i]=q[i]*(1-w)+w*(2*q[i]+P(i-1)+P(i+1)+P(i-HGW)+P(i+HGW))/6;}}
  // Einzelberge (v327): Vesuv und Ätna mit Krater, Olymp
  for(const[lo,la,R,H,kr]of[[14.43,40.82,.58,.70,.19],[15.0,37.75,.92,.80,.21],[22.35,40.08,.60,.62,0],[35.7,35.6,0,0,0]]){if(!R||ti!==0)continue;const x=T.x(lo),z=T.z(la),cx=(HGW-1)/MW,cz=(HGH-1)/MH,c0=(x-X0)*cx,r0=(z-Z0)*cz;for(let r=Math.floor(r0-R*cz);r<=Math.ceil(r0+R*cz);r++)for(let c=Math.floor(c0-R*cx);c<=Math.ceil(c0+R*cx);c++){const i=r*HGW+c;if(!(hg[i]>0))continue;const d=Math.hypot((c-c0)/cx,(r-r0)/cz);if(d>R)continue;const u=1-d/R,wi=Math.atan2(r-r0,c-c0),k=1+.22*(vnoise(c*.9,r*.9)-.5)+.62*(vnoise(Math.cos(wi)*3.1+9,Math.sin(wi)*3.1+u*1.3+9)-.5)*Math.sin(Math.PI*Math.min(1,u*1.15));hg[i]+=(kr&&d<kr?H*(Math.pow(1-kr/R,1.55)*k-.16*(1-d*d/(kr*kr))):H*Math.pow(u,1.55)*k)*(.12+.88*sstep(.5,.95,lf[i]));if(kr&&fg[i])fg[i]*=.3;}}
  // Inselgebirge (v359): auf schmalem Land schluckt der Küstenabstand jeden Berg – Kreta, Zypern, Korsika, Peloponnes und andere bekommen ihre Höhenzüge hier, mit Abstand zu Städten und Strand
  if(ti===0){const cx=(HGW-1)/MW,cz=(HGH-1)/MH,ST=PCENTER.filter(q=>q.th===0);for(const[lo,la,rl,rb,H]of[[24.05,35.30,.42,.17,.50],[24.80,35.21,.30,.15,.52],[25.48,35.10,.30,.14,.44],[32.85,34.93,.55,.20,.46],[33.5,35.33,.7,.06,.26],[9.08,42.18,.24,.42,.58],[9.15,41.75,.22,.25,.40],[9.35,40.05,.32,.35,.36],[8.6,39.45,.25,.2,.24],[14.05,37.86,.75,.16,.40],[13.4,37.75,.5,.22,.26],[22.35,36.95,.13,.42,.50],[22.25,37.85,.55,.22,.44],[22.85,37.1,.12,.45,.30],[23.85,38.6,.18,.18,.34],[24.0,40.25,.10,.10,.40],[-3.75,52.75,.45,.7,.34],[-2.35,54.5,.45,1.0,.28],[-3.15,54.5,.3,.25,.36],[-9.6,52.0,.5,.25,.36],[-6.35,53.05,.25,.35,.28],[-9.6,53.8,.4,.45,.30],[2.75,39.8,.32,.12,.36]]){
    const x=T.x(lo),z=T.z(la),RX=Math.abs(T.x(lo+rl)-x),RZ=Math.abs(T.z(la+rb)-z),c0=(x-X0)*cx,r0=(z-Z0)*cz,na=ST.filter(q=>Math.abs(q.x-x)<RX*2.4+1&&Math.abs(q.z-z)<RZ*2.4+1);
    for(let r=Math.max(2,Math.floor(r0-RZ*2.2*cz));r<=Math.min(HGH-3,Math.ceil(r0+RZ*2.2*cz));r++)for(let c=Math.max(2,Math.floor(c0-RX*2.2*cx));c<=Math.min(HGW-3,Math.ceil(c0+RX*2.2*cx));c++){const i=r*HGW+c;if(!(hg[i]>0))continue;const X=X0+c/cx,Z=Z0+r/cz,dl=(X-x)/RX,db=(Z-z)/RZ;let w=Math.exp(-(dl*dl+db*db)*1.15)*sstep(.55,.98,lf[i]);if(w<.03)continue;for(const q of na)w*=sstep(.42,.95,Math.hypot(q.x-X,q.z-Z));
      const b=bergAt(W,X*1.35+3,Z*1.35),k1=1-Math.abs(2*vnoise(X*2.1+7,Z*2.1+3)-1),k2=1-Math.abs(2*vnoise(X*4.3+1,Z*4.3+9)-1);hg[i]+=T.hk*H*w*(.16+.55*b+.30*k1*k1+.34*k2*k2);mg[i]=Math.max(mg[i],w*.9);fg[i]*=1-.6*w;}}}
  Object.assign(W,{LF:lf,LFW:lfw,HG:hg,MG:mg,FG:fg});
  W.SH=bakeShade(hg,HGW,HGH,MW/(HGW-1),MH/(HGH-1));
  WORLDS.push(W);
  // Gemalte Textur
  const CW=TXW,CH=TXH,TEXC=document.createElement('canvas');TEXC.width=CW;TEXC.height=CH;
  {
    const ctx=TEXC.getContext('2d'),img=ctx.createImageData(CW,CH),D=img.data,L=[-0.55,0.8,-0.35],ll=Math.hypot(...L);L[0]/=ll;L[1]/=ll;L[2]/=ll;
    const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    const ex=0.06*Math.min(1,T.k+0.2);
    for(let r=0;r<CH;r++)for(let c=0;c<CW;c++){
      const x=X0+(c+0.5)/CW*MW,z=Z0+(r+0.5)/CH*MH,lon=T.lon(x),lat=T.lat(z),p=LANDR[r*TXW+c],o=(r*CW+c)*4;let col;
      const n2=vnoise(lon*9,lat*9);
      if(p<0){
        const dep=1-sg(lfw,x,z),hs=sg(lf,x,z),tr=tropAt(lon,lat);
        col=mix([74,134,136],[24,60,80],sstep(0.4,0.97,dep));
        if(tr>0.2||Math.abs(lat)<24)col=mix(col,[40,132,140],clamp((1-dep)*0.5*(0.5+tr),0,0.5));
        const w=fbm(lon*3,lat*3,2);col=col.map(v=>v*(0.92+0.16*w));
        if(hs>0.3)col=mix(col,[150,176,168],clamp((hs-0.3)*2.2,0,0.55));
      }else{
        const h=sg(hg,x,z),hx=(sg(hg,x+ex,z)-h)/ex,hz=(sg(hg,x,z+ex)-h)/ex;
        let nx=-hx*2.2,ny=1,nz=-hz*2.2;const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
        const n1=fbm(lon*1.3,lat*1.3,3),m=sg(mg,x,z),dry=aridAt(lon,lat),trop=tropAt(lon,lat);
        const steppe=(ti===0?clamp((lon-29)/6,0,1)*clamp(1-Math.abs(lat-48)/5,0,1)*0.75:ti===4?clamp(1-Math.abs(lat-46.5)/5,0,1)*clamp((lon-90)/4,0,1)*clamp((124-lon)/3,0,1)*0.7:0),north=clamp((Math.abs(lat)-52)/8,0,1);
        const med=clamp((45.5-lat)/5,0,1)*0.75*(ti===0&&lat>28?1:0);col=mix([92,118,58],[128,136,70],n1);
        // Mittelmeer als Mosaik (Moritz 27.10.: Italien wirkte trostlos beige): Macchia, Olivenhaine, Getreide, ockerne Hügel; Gewicht wie bisher, nur die Farbe gestreut
        {const dB=dry*0.85,mB=med*(0.7+0.3*n1),wM=Math.max(dB,mB);let tc=[190,162,98];
          if(mB>0.02){const n3=fbm(lon*2.2+5.1,lat*2.2-2.7,2),n4=vnoise(lon*5.2+1.3,lat*5.2+8.1),hl=sstep(0.42,0.75,h);
            let mc=mix([118,128,62],[156,146,80],n4);mc=mix(mc,[72,90,46],sstep(0.46,0.66,n3)*0.85);
            mc=mix(mc,[208,174,98],sstep(0.58,0.78,n4)*(1-hl)*0.8);mc=mix(mc,[178,132,78],hl*(0.35+0.45*(1-n3)));
            tc=mix(mc,tc,clamp(dB/(dB+mB+1e-6),0,1));}
          col=mix(col,tc,wM);}
        {const ds=sstep(0.72,0.98,dry);if(ds>0){const n5=vnoise(lon*4.3+3.1,lat*4.3-1.7),rg3=sstep(0.58,0.8,fbm(lon*2.1+7,lat*2.1,2));
          col=mix(col,mix(mix([218,188,124],[198,166,110],n5),[152,130,102],rg3*0.5).map(v=>v*(0.9+0.2*n1)),ds);}}
        col=mix(col,[160,152,98],steppe);col=mix(col,[78,98,64],north*0.7);
        col=mix(col,[48,96,40].map(v=>v*(0.88+0.24*n1)),trop*0.75);
        const fo=sg(fg,x,z)*(1-dry*0.9);col=mix(col,mix([76,98,54],[62,82,54],north).map(v=>v*(0.85+0.3*n2)),fo*0.75);
        // Gebirge: grau-braune Felsfarbe gestreut, dazu eingemaltes Relief (Sonnenseite hell, Schattenseite dunkel) für Kammbetonung
        {const mk=sstep(0.4,0.8,m);col=mix(col,mix([124,122,118],[138,124,104],n1).map(v=>v*(0.85+0.3*n2)),mk);
          const mr=sstep(0.12,0.5,m);if(mr>0){const sl=nx*-0.735+ny*0.633+nz*0.184-0.633;col=col.map(v=>v*clamp(1+sl*1.5*mr,0.74,1.3));}}
        const hs=sg(lf,x,z);if(hs<0.66&&h<0.14)col=mix(col,[214,190,140],clamp((0.66-hs)*3,0,0.7));
        col=col.map(v=>v*(0.94+0.12*n2));
      }
      D[o]=clamp(col[0],0,255);D[o+1]=clamp(col[1],0,255);D[o+2]=clamp(col[2],0,255);D[o+3]=255;
    }
    ctx.putImageData(img,0,0);
    const px=([lon,lat])=>[(T.x(lon)-X0)/MW*CW,(T.z(lat)-Z0)/MH*CH];
    ctx.lineJoin=ctx.lineCap='round';
    const mine=RIVERS_DEF.filter(rv=>thOfLL(rv[0][0],rv[0][1])===ti);
    for(const[w,s]of[[1.6,'rgba(52,82,86,0.18)'],[1.0,'rgba(80,130,150,0.35)']]){ctx.lineWidth=w;ctx.strokeStyle=s;for(const rv of mine){ctx.beginPath();rv.forEach((pt,i)=>{const[a,b]=px(pt);i?ctx.lineTo(a,b):ctx.moveTo(a,b);});ctx.stroke();}}
  }
  // Provinz-Raster mit natürlichen Grenzen
  const PIDR=new Uint16Array(TXW*TXH);W.PIDR=PIDR;
  const MYP=[];PCENTER.forEach((pc,i)=>{if(pc.th===ti)MYP.push(i);});
  {
    const BK=1.2,bw=Math.ceil(MW/BK),bh=Math.ceil(MH/BK),cand=new Map(),wild=new Map();
    const candFor=(bx,bz,poly)=>{const key=(bz*bw+bx)*64+poly;let l=cand.get(key);if(l)return l;
      const x0=X0+bx*BK,z0=Z0+bz*BK,x1=x0+BK,z1=z0+BK,ds=[];let M=1e9;
      for(const i of MYP){const pc=PCENTER[i];if(pc.poly!==poly)continue;const dx=Math.max(x0-pc.x,0,pc.x-x1),dz=Math.max(z0-pc.z,0,pc.z-z1),dmin=Math.hypot(dx,dz),fx=Math.max(Math.abs(pc.x-x0),Math.abs(pc.x-x1)),fz=Math.max(Math.abs(pc.z-z0),Math.abs(pc.z-z1)),dmax=Math.hypot(fx,fz);ds.push([i,dmin]);if(dmax<M)M=dmax;}
      l=ds.filter(([i,d])=>d<=M+1.2).map(x=>x[0]);cand.set(key,l);return l;};
    const wildEp=(x,z)=>{const key=Math.floor(x*2)*10000+Math.floor(z*2);let e=wild.get(key);if(e!=null)return e;let bd=1e9;e=0;for(const i of MYP){const d=Math.hypot(PCENTER[i].x-x,PCENTER[i].z-z);if(d<bd){bd=d;e=PROV_DEF[i].ep||0;}}wild.set(key,e);return e;};
    for(let r=0;r<TXH;r++)for(let c=0;c<TXW;c++){
      const k=r*TXW+c,p=LANDR[k];if(p<0){PIDR[k]=SEA;continue;}
      const x=X0+(c+0.5)/TXW*MW,z=Z0+(r+0.5)/TXH*MH,wx=x+(vnoise(x*1.6,z*1.6)-0.5)*0.75,wz=z+(vnoise(x*1.6+19,z*1.6+7)-0.5)*0.75;
      const bx=clamp(Math.floor((x-X0)/BK),0,bw-1),bz=clamp(Math.floor((z-Z0)/BK),0,bh-1);
      let best=-1,bd=MAXD*MAXD;for(const i of candFor(bx,bz,p)){const dx=wx-PCENTER[i].x,dz=wz-PCENTER[i].z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i;}}
      PIDR[k]=best>=0?best:NOPB+wildEp(x,z);
    }
    // v366: winzige abgetrennte Flecken einer Provinz (lose Grenzschlaufen) gehen an den Nachbarn; Inseln und Hauptorte bleiben
    {const N=TXW*TXH,sah=new Uint8Array(N),st=new Int32Array(N),MAXF=Math.round(Math.pow(TXW/MW*.45,2)),hat=new Set(MYP.map(i=>Math.floor((PCENTER[i].z-Z0)/MH*TXH)*TXW+Math.floor((PCENTER[i].x-X0)/MW*TXW)));
      for(let k0=0;k0<N;k0++){if(sah[k0]||PIDR[k0]===SEA)continue;const id=PIDR[k0],nb=new Map();let a=0,e=1,ort=false;st[0]=k0;sah[k0]=1;
        while(a<e){const k=st[a++],c=k%TXW;if(hat.has(k))ort=true;for(const o of[c?k-1:-1,c<TXW-1?k+1:-1,k-TXW,k+TXW]){if(o<0||o>=N)continue;const q=PIDR[o];if(q===id){if(!sah[o]){sah[o]=1;st[e++]=o;}}else if(q!==SEA&&e<=MAXF)nb.set(q,(nb.get(q)||0)+1);}}
        if(e>MAXF||ort||!nb.size)continue;let b=-1,m=0;for(const[q,n]of nb)if(n>m){m=n;b=q;}for(let j=0;j<e;j++)PIDR[st[j]]=b;}}
    const pairs=new Map();
    for(let r=0;r<TXH-1;r++)for(let c=0;c<TXW-1;c++){const k=r*TXW+c,a=PIDR[k];if(a>=NOPB)continue;for(const o of[k+1,k+TXW]){const b=PIDR[o];if(b===SEA)COASTP.set(a,(COASTP.get(a)||0)+1);if(b>=NOPB||b===a)continue;const key=a<b?a*65536+b:b*65536+a;pairs.set(key,(pairs.get(key)||0)+1);}}
    for(const[key,n]of pairs)if(n>=4){const a=Math.floor(key/65536),b=key%65536;ADJ_ALL[a].add(b);ADJ_ALL[b].add(a);}
    for(let r=1;r<TXH;r+=3)for(let c=1;c<TXW;c+=3){const id=PIDR[r*TXW+c];if(id<NOPB)PROV_TILES[id].push({x:X0+(c+0.5)/TXW*MW,z:Z0+(r+0.5)/TXH*MH});}
  }
  W.pid=(x,z)=>{const c=Math.floor((x-X0)/MW*TXW),r=Math.floor((z-Z0)/MH*TXH);return c<0||c>=TXW||r<0||r>=TXH?SEA:PIDR[r*TXW+c];};
  const PIDDATA=new Uint8Array(TXW*TXH*4);
  for(let r=0;r<TXH;r++)for(let c=0;c<TXW;c++){const v=PIDR[r*TXW+c],o=((TXH-1-r)*TXW+c)*4;PIDDATA[o]=v&255;PIDDATA[o+1]=v>>8;PIDDATA[o+2]=NONE&255;PIDDATA[o+3]=NONE>>8;}
  // Distanzfelder: weiche Grenzen und Küsten, Felder, Wege und Stadtböden
  const AUXD=new Uint8Array(TXW*TXH*4);
  {
    const N=TXW*TXH,isB=new Uint8Array(N),nbI=new Uint16Array(N).fill(NONE),seaS=new Uint8Array(N),landS=new Uint8Array(N);
    for(let r=0;r<TXH;r++)for(let c=0;c<TXW;c++){
      const k=r*TXW+c,id=PIDR[k],sea=id===SEA;
      for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const cc=c+dc,rr=r+dr;if(cc<0||cc>=TXW||rr<0||rr>=TXH)continue;const o=PIDR[rr*TXW+cc];if(o===id)continue;
        if(sea){if(o!==SEA)seaS[k]=1;}
        else if(o===SEA)landS[k]=1;
        else{isB[k]=1;if(nbI[k]===NONE||nbI[k]>=NOPB)nbI[k]=o;}}
    }
    const EB=edt(isB,TXW,TXH),ES=edt(seaS,TXW,TXH),EL=edt(landS,TXW,TXH);
    const SUB=new Float32Array(N).fill(-1);{const RW=3,GW=[];for(let dr=-RW;dr<=RW;dr++)for(let dc=-RW;dc<=RW;dc++){const w=Math.exp(-(dr*dr+dc*dc)/4.5);GW.push([dr,dc,w]);}
      for(let r=0;r<TXH;r++)for(let c=0;c<TXW;c++){const k=r*TXW+c,id=PIDR[k];if(id===SEA||EB.dd[k]>12)continue;let sw=0,ss=0;
        for(const[dr,dc,w]of GW){const rr=r+dr,cc=c+dc;if(rr<0||rr>=TXH||cc<0||cc>=TXW)continue;const o=PIDR[rr*TXW+cc];if(o===SEA)continue;sw+=w;if(o===id)ss+=w;}
        if(sw>0)SUB[k]=ss/sw;}}
    const LSUB=new Float32Array(N).fill(-1),CSIG=3.46;{let A=new Float32Array(N),B=new Float32Array(N);for(let k=0;k<N;k++)A[k]=PIDR[k]!==SEA?1:0;
      const R=3,L=2*R+1;
      const boxH=(src,dst)=>{for(let r=0;r<TXH;r++){const o=r*TXW;let acc=0;for(let c=-R;c<=R;c++)acc+=src[o+Math.min(TXW-1,Math.max(0,c))];
        for(let c=0;c<TXW;c++){dst[o+c]=acc/L;acc+=src[o+Math.min(TXW-1,c+R+1)]-src[o+Math.max(0,c-R)];}}};
      const boxV=(src,dst)=>{for(let c=0;c<TXW;c++){let acc=0;for(let r=-R;r<=R;r++)acc+=src[Math.min(TXH-1,Math.max(0,r))*TXW+c];
        for(let r=0;r<TXH;r++){dst[r*TXW+c]=acc/L;acc+=src[Math.min(TXH-1,r+R+1)*TXW+c]-src[Math.max(0,r-R)*TXW+c];}}};
      for(let p=0;p<3;p++){boxH(A,B);boxV(B,A);}
      for(let k=0;k<N;k++){const sea0=PIDR[k]===SEA;if((sea0?EL.dd[k]:ES.dd[k])>196)continue;LSUB[k]=A[k];}}
    // Glatter vorzeichenbehafteter Küstenabstand aus der Maske (Probit über Logit-Näherung), Inselkerne und schmale Buchten bleiben
    const lcd=(p,sea0,ed)=>{const q=Math.min(0.999,Math.max(0.001,p)),v=CSIG*Math.log(q/(1-q))/1.702;return sea0?Math.min(v,-(ed-2.5)):Math.max(v,ed-2.5);};
    const tpu=TXW/MW;
    for(let r=0;r<TXH;r++)for(let c=0;c<TXW;c++){
      const k=r*TXW+c,id=PIDR[k],o=((TXH-1-r)*TXW+c)*4;
      let cd,nb=NONE,D=8,fm=0,dirt=0;
      if(id===SEA){cd=-(Math.sqrt(EL.dd[k])-0.5);if(EL.near[k]>=0)nb=PIDR[EL.near[k]];if(LSUB[k]>=0)cd=lcd(LSUB[k],true,-cd);}
      else{
        cd=Math.sqrt(ES.dd[k])-0.5;if(LSUB[k]>=0)cd=lcd(LSUB[k],false,cd);
        if(EB.near[k]>=0){D=Math.sqrt(EB.dd[k])+0.5;nb=nbI[EB.near[k]];if(SUB[k]>=0&&D<4){const sd=clamp((SUB[k]-0.5)*6.4,-0.95,3.2);D=D<3.2?sd:Math.min(D,sd+(D-3.2));}}
        if(id<NOPB){
          const x=X0+(c+0.5)/TXW*MW,z=Z0+(r+0.5)/TXH*MH,cp=CAP[id],dist=Math.hypot(x-cp.x,z-cp.z);
          const m=sg(mg,x,z),fo=sg(fg,x,z),dry=aridAt(T.lon(x),T.lat(z));
          const rd=PROV_DEF[id].cap?0.64:0.4;
          fm=(0.95*(1-sstep(0.7,1.7,dist))+0.07)*(1-sstep(0.14,0.36,m))*(1-sstep(0.28,0.55,fo))*(1-dry*0.75)*(0.55+0.9*vnoise(x*1.4,z*1.4))*sstep(rd,rd+0.18,dist);
          fm=clamp(fm,0,1);dirt=1-sstep(rd-0.12,rd+0.02,dist);
        }
      }
      AUXD[o]=clamp((D+1)/9,0,1)*255;AUXD[o+1]=fm*255;AUXD[o+2]=clamp(0.5+cd/32,0,1)*255;AUXD[o+3]=dirt*255;
      PIDDATA[o+2]=nb&255;PIDDATA[o+3]=nb>>8;
    }
    // Wege zwischen benachbarten Hauptorten
    const st=(x,z,v)=>{const fc=(x-X0)/MW*TXW-0.5,fr=(z-Z0)/MH*TXH-0.5;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const c=Math.round(fc)+dc,r=Math.round(fr)+dr;if(c<0||c>=TXW||r<0||r>=TXH||PIDR[r*TXW+c]>=NOPB)continue;const d=Math.hypot(c-fc,r-fr),w=v*clamp(1.45-d,0,1);const o=((TXH-1-r)*TXW+c)*4+3;if(w*255>AUXD[o])AUXD[o]=w*255;}};
    for(const i of MYP)for(const j of ADJ_ALL[i]){
      if(j<=i||PCENTER[i].poly!==PCENTER[j].poly||PCENTER[j].th!==ti)continue;
      const A=CAP[i],B=CAP[j],L=Math.hypot(B.x-A.x,B.z-A.z),o2=(hash(i,j)-0.5)*0.35,mx=(A.x+B.x)/2-(B.z-A.z)*o2,mz=(A.z+B.z)/2+(B.x-A.x)*o2,n=Math.ceil(L/0.012);
      for(let k=0;k<=n;k++){const t=k/n,u=1-t,x=u*u*A.x+2*u*t*mx+t*t*B.x,z=u*u*A.z+2*u*t*mz+t*t*B.z;if(sg(mg,x,z)>0.75)continue;st(x+(vnoise(x*3,z*3)-0.5)*0.08,z+(vnoise(z*3,x*3)-0.5)*0.08,0.62);}
    }
  }
  const pidTex=new THREE.DataTexture(PIDDATA,TXW,TXH,THREE.RGBAFormat);pidTex.magFilter=pidTex.minFilter=THREE.NearestFilter;pidTex.generateMipmaps=false;pidTex.needsUpdate=true;
  // Küstenabstand wie gezeichnet (Texel; >0 Land, <0 Meer) für Schiffe und Häfen
  W.cd=(x,z)=>{const c=Math.floor((x-X0)/MW*TXW),r=Math.floor((z-Z0)/MH*TXH);if(c<0||c>=TXW||r<0||r>=TXH)return -99;return(AUXD[((TXH-1-r)*TXW+c)*4+2]/255-0.5)*32;};
  const auxTex=new THREE.DataTexture(AUXD,TXW,TXH,THREE.RGBAFormat);auxTex.magFilter=auxTex.minFilter=THREE.LinearFilter;auxTex.generateMipmaps=false;auxTex.needsUpdate=true;
  const mapTex=new THREE.CanvasTexture(TEXC);mapTex.generateMipmaps=true;mapTex.minFilter=THREE.LinearMipmapLinearFilter;mapTex.anisotropy=8;
  const mat=new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:Object.assign({},TU,{uLat:{value:new THREE.Vector3(T.la,T.oz,T.k)},map:{value:mapTex},pid:{value:pidTex},aux:{value:auxTex},wsz:{value:new THREE.Vector2(MW,MH)},tsz:{value:new THREE.Vector2(TXW,TXH)}}),vertexShader:TV,fragmentShader:TF});
  W.mat=mat;W.texc=TEXC;W.tex=mapTex;W.aux={d:AUXD,w:TXW,h:TXH,x0:X0,z0:Z0,mw:MW,mh:MH,t:auxTex,land:o=>PIDR[o]<NOPB};
  // Gelände in Kacheln (für Sichtbarkeitsprüfung), Normalen aus dem ganzen Raster
  const group=new THREE.Group();W.group=group;scene.add(group);
  const nrm=new Float32Array(HGW*HGH*3),sx=MW/(HGW-1),sz=MH/(HGH-1);
  for(let r=0;r<HGH;r++)for(let c=0;c<HGW;c++){const i=r*HGW+c,hl=hg[r*HGW+Math.max(0,c-1)],hr=hg[r*HGW+Math.min(HGW-1,c+1)],hu=hg[Math.max(0,r-1)*HGW+c],hd=hg[Math.min(HGH-1,r+1)*HGW+c];
    let nx=-(hr-hl)/(2*sx),ny=1,nz=-(hd-hu)/(2*sz);const l=Math.hypot(nx,ny,nz);nrm[i*3]=nx/l;nrm[i*3+1]=ny/l;nrm[i*3+2]=nz/l;}
  const TS=72;
  for(let r0=0;r0<HGH-1;r0+=TS)for(let c0=0;c0<HGW-1;c0+=TS){
    const r1=Math.min(HGH-1,r0+TS),c1=Math.min(HGW-1,c0+TS),nw=c1-c0+1,nh=r1-r0+1;
    const pos=new Float32Array(nw*nh*3),nor=new Float32Array(nw*nh*3),uv=new Float32Array(nw*nh*2),shv=new Uint8Array(nw*nh*2),idx=[];
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=(r-r0)*nw+(c-c0),i=r*HGW+c;shv[k*2]=W.SH[i*2];shv[k*2+1]=W.SH[i*2+1];pos[k*3]=X0+c*sx;pos[k*3+1]=hg[i];pos[k*3+2]=Z0+r*sz;nor[k*3]=nrm[i*3];nor[k*3+1]=nrm[i*3+1];nor[k*3+2]=nrm[i*3+2];uv[k*2]=c/(HGW-1);uv[k*2+1]=1-r/(HGH-1);}
    for(let r=0;r<nh-1;r++)for(let c=0;c<nw-1;c++){const a=r*nw+c,b=a+1,d=a+nw,e=d+1;idx.push(a,d,b,b,d,e);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('sh',new THREE.BufferAttribute(shv,2,true));g.setIndex(idx);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);group.add(m);TERRAIN_MESHES.push(m);
  }
  return W;
}
const sea=new THREE.Mesh(new THREE.PlaneGeometry(260*MS,160*MS),new THREE.MeshBasicMaterial({color:'#13303f'}));
sea.rotation.x=-Math.PI/2;sea.position.set(0,-0.05,4);scene.add(sea);
for(let i=0;i<THEATERS.length;i++)buildWorld(i);
for(const[a,b]of SEA_ROUTES){ADJ_ALL[PI[a]].add(PI[b]);ADJ_ALL[PI[b]].add(PI[a]);}
for(const[a,b]of LAND_LINKS){ADJ_ALL[PI[a]].add(PI[b]);ADJ_ALL[PI[b]].add(PI[a]);}
refreshAdj();
// v315: Hauptorte kleiner Inseln und schmaler Küsten standen im gezeichneten Meer; sie rücken auf den nächsten festen Boden der eigenen Provinz
CAP.forEach((c,i)=>{try{const W0=worldAt(c.x,c.z);if(!W0||!W0.cd)return;const gut=(x,z)=>{let m=99;for(let k=0;k<8;k++){const a=k*.7854,q=W0.cd(x+Math.cos(a)*.15,z+Math.sin(a)*.15);if(q<m)m=q;}return Math.min(m,W0.cd(x,z)-1);};let b=gut(c.x,c.z);if(b>0)return;let X=c.x,Z=c.z;
  for(let r=.08;r<1.4;r+=.07)for(let k=0;k<20;k++){const a=k/20*6.2832,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(pidAt(x,z)!==i||!isLandTex(x,z))continue;const g=Math.min(gut(x,z),1.2)-r*.6;if(g>b+.15){b=g;X=x;Z=z;}}c.x=X;c.z=Z;}catch(e){}});
CAP.forEach(c=>{c.hd=Math.max(0.02,heightAt(c.x,c.z));});
const TMAT=WORLDS[0].mat;

const FCOL={};for(const f in FACTIONS)FCOL[f]=new THREE.Color(FACTIONS[f].color);
const MAPMODES={pol:'Politik',reg:'Provinzen',res:'Fruchtbarkeit',cit:'Siedlungen',sup:'Versorgung',kul:'Kultur',rel:'Glaube',net:'Transport',ter:'Gelände',eco:'Wohlstand',ord:'Ordnung',dip:'Diplomatie',mil:'Militär',han:'Handel',tec:'Wissen'};
let MAPMODE='pol';try{const m=localStorage.getItem('imperium.mapmode');if(m&&MAPMODES[m]&&m!=='tec')MAPMODE=m;}catch(e){}
const TERCOL={plain:new THREE.Color('#b7d07a'),rough:new THREE.Color('#5f7a3a'),mountain:new THREE.Color('#8d8478')};
const heatCol=v=>new THREE.Color().setHSL(0.33*clamp(v,0,1),0.62,0.48);
// ---------- Straßen auf der Karte ----------
const ROADG=new THREE.Group();ROADG.renderOrder=3;scene.add(ROADG);const ROADMAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:0.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5});
const FLOWG=new THREE.Group();FLOWG.renderOrder=5;scene.add(FLOWG);const FLOWMAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:0.85,depthTest:false,depthWrite:false});
function strip(pts,cols,w){const n=pts.length,pos=new Float32Array(n*6),col=new Float32Array(n*6),idx=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,P=pts[i],c=cols[i];
    pos.set([P.x+nx,P.y,P.z+nz,P.x-nx,P.y,P.z-nz],i*6);col.set([c.r,c.g,c.b,c.r,c.g,c.b],i*6);if(i<n-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  return{pos,col,idx};}
function mergeStrips(list,mat,grp){if(!list.length)return;let nv=0,ni=0;for(const s of list){nv+=s.pos.length/3;ni+=s.idx.length;}
  const pos=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=new Uint32Array(ni);let ov=0,oi=0;
  for(const s of list){pos.set(s.pos,ov*3);col.set(s.col,ov*3);for(let k=0;k<s.idx.length;k++)idx[oi+k]=s.idx[k]+ov;ov+=s.pos.length/3;oi+=s.idx.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));if(!mat.isMeshBasicMaterial){const nr=new Float32Array(nv*3);for(let k=1;k<nr.length;k+=3)nr[k]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));}g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();grp.add(new THREE.Mesh(g,mat));}
// Straßenführung nur über Land: zuerst gebogene Kurven testen, sonst Landweg per A*, zu große Umwege = keine Straße
const RPC=new Map();
function landOK(x,z){const W=worldAt(x,z);return!!W&&W.land(x,z)&&heightAt(x,z)>0.005;}
function bezPts(A,B,o2,n){const mx=(A.x+B.x)/2-(B.z-A.z)*o2,mz=(A.z+B.z)/2+(B.x-A.x)*o2,o=[];for(let k=0;k<=n;k++){const t=k/n,u=1-t;o.push({x:u*u*A.x+2*u*t*mx+t*t*B.x,z:u*u*A.z+2*u*t*mz+t*t*B.z});}return o;}
function landPathXZ(A,B,maxF){const C=0.06,L=Math.hypot(B.x-A.x,B.z-A.z),pad=L*0.7+0.6,x0=Math.min(A.x,B.x)-pad,z0=Math.min(A.z,B.z)-pad,gw=Math.ceil((Math.max(A.x,B.x)+pad-x0)/C),gh=Math.ceil((Math.max(A.z,B.z)+pad-z0)/C);
  const land=new Int8Array(gw*gh).fill(-1),isL=k=>{if(land[k]<0){const c=k%gw,r=(k-c)/gw;land[k]=landOK(x0+(c+0.5)*C,z0+(r+0.5)*C)?1:0;}return land[k]===1;};
  const cell=(x,z)=>{const c=Math.floor((x-x0)/C),r=Math.floor((z-z0)/C);return c<0||c>=gw||r<0||r>=gh?-1:r*gw+c;},xz=k=>({x:x0+(k%gw+0.5)*C,z:z0+(Math.floor(k/gw)+0.5)*C});
  const snap=(p)=>{const k0=cell(p.x,p.z);if(k0>=0&&isL(k0))return k0;const c0=k0%gw,r0=(k0-c0)/gw;for(let R=1;R<6;R++)for(let dr=-R;dr<=R;dr++)for(let dc=-R;dc<=R;dc++){const c=c0+dc,r=r0+dr;if(c<0||c>=gw||r<0||r>=gh)continue;if(isL(r*gw+c))return r*gw+c;}return-1;};
  const s=snap(A),g=snap(B);if(s<0||g<0)return null;const gp=xz(g),H=k=>{const p=xz(k);return Math.hypot(p.x-gp.x,p.z-gp.z);};
  const G=new Map([[s,0]]),P=new Map(),heap=[[H(s),s]],lim=L*maxF+0.3;
  const push=e=>{heap.push(e);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];let found=false,steps=0;
  while(heap.length&&steps++<80000){const[,k]=pop();if(k===g){found=true;break;}const gk=G.get(k),c=k%gw,r=(k-c)/gw;
    for(const[dc,dr,w]of D){const cc=c+dc,rr=r+dr;if(cc<0||cc>=gw||rr<0||rr>=gh)continue;const nk=rr*gw+cc;if(!isL(nk))continue;if(dc&&dr&&(!isL(r*gw+cc)||!isL(rr*gw+c)))continue;
      const ng=gk+w*C;if(ng+H(nk)>lim)continue;const og=G.get(nk);if(og!=null&&og<=ng)continue;G.set(nk,ng);P.set(nk,k);push([ng+H(nk),nk]);}}
  if(!found)return null;const raw=[];for(let k=g;k!=null;k=P.get(k))raw.push(xz(k));raw.reverse();raw[0]={x:A.x,z:A.z};raw[raw.length-1]={x:B.x,z:B.z};
  const los=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.03));for(let t=1;t<n;t++){const u=t/n;if(!landOK(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u))return false;}return true;};
  let pts=[raw[0]];let i=0;while(i<raw.length-1){let j=Math.min(raw.length-1,i+40);while(j>i+1&&!los(raw[i],raw[j]))j--;pts.push(raw[j]);i=j;}
  // Chaikin-Glättung, nur wenn die geglättete Linie an Land bleibt
  for(let it=0;it<2;it++){const q=[pts[0]];for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];q.push({x:a.x*0.75+b.x*0.25,z:a.z*0.75+b.z*0.25},{x:a.x*0.25+b.x*0.75,z:a.z*0.25+b.z*0.75});}q.push(pts[pts.length-1]);let good=true;for(let k=1;k<q.length-1&&good;k++)if(!los(q[k],q[k+1])||!los(q[k-1],q[k]))good=false;if(good)pts=q;else break;}
  // gleichmäßig verdichten
  const out=[pts[0]];for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.07));for(let t=1;t<=n;t++)out.push({x:a.x+(b.x-a.x)*t/n,z:a.z+(b.z-a.z)*t/n});}return out;}
function roadPlan(i,j){const A=CAP[i],B=CAP[j],L=Math.hypot(B.x-A.x,B.z-A.z),n=Math.max(6,Math.ceil(L/0.07)),o0=(hash(i,j)-0.5)*0.35;
  const ok=pts=>{let w=0;for(let k=1;k<pts.length-1;k++)if(!landOK(pts[k].x,pts[k].z))w++;return w===0;};
  for(const o2 of[o0,0,0.2,-0.2,0.4,-0.4]){const pts=bezPts(A,B,o2,n);if(ok(pts))return pts;}
  return landPathXZ(A,B,2.0);}
function roadPts(i,j,lift,strict){const a=Math.min(i,j),b=Math.max(i,j),key=a+'-'+b;let P=RPC.get(key);if(P===undefined){try{P=roadPlan(a,b);}catch(e){P=null;}RPC.set(key,P);}
  if(P){const src=a===i?P:P.slice().reverse();return src.map(p=>new THREE.Vector3(p.x,Math.max(0.02,heightAt(p.x,p.z))+lift,p.z));}
  if(strict)return null;return roadPtsOld(i,j,lift);}
function roadPtsOld(i,j,lift){const A=CAP[i],B=CAP[j],L=Math.hypot(B.x-A.x,B.z-A.z),o2=(hash(i,j)-0.5)*0.35,mx=(A.x+B.x)/2-(B.z-A.z)*o2,mz=(A.z+B.z)/2+(B.x-A.x)*o2,n=Math.max(6,Math.ceil(L/0.07)),pts=[];
  for(let k=0;k<=n;k++){const t=k/n,u=1-t,x=u*u*A.x+2*u*t*mx+t*t*B.x,z=u*u*A.z+2*u*t*mz+t*t*B.z;pts.push(new THREE.Vector3(x,Math.max(0.02,heightAt(x,z))+lift,z));}return pts;}

// ---------- Flüsse: geglättete Bänder mit Uferkante, breiter zur Mündung ----------
const RIVG=new THREE.Group();RIVG.renderOrder=2;scene.add(RIVG);
// Ein Band je Fluss: Aue, Uferkante, flaches und tiefes Wasser mit Strömung (22.12.); aS quer −1…1, aL Länge, RIV_B Bandbreite in Wasserbreiten
const RIV_B=2.4,RIVMAT=new THREE.ShaderMaterial({uniforms:{bod:TU.bod,time:TU.time,fogCol:TU.fogCol,fogNear:TU.fogNear,fogFar:TU.fogFar,sunDir:TU.sunDir,uSea:TU.uSea,uSunC:TU.uSunC},side:THREE.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,
  vertexShader:'attribute float aS,aL,aB,aF;varying float vF,vS,vL,vB,vD;varying vec3 vW;void main(){vF=aF;vS=aS;vL=aL;vB=aB;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:STIMMUNG+`uniform sampler2D bod;uniform float time,fogNear,fogFar,uSea;uniform vec3 fogCol,sunDir,uSunC;varying float vF,vS,vL,vB,vD;varying vec3 vW;
  void main(){vec4 a=texture2D(bod,vW.xz*2.3),b=texture2D(bod,vW.xz*0.62+0.3);float s=abs(vS)*${2.4}+(a.r-0.5)*0.34+(b.r-0.5)*0.7;
    float px=fwidth(vS)*2.4,was=1.0-smoothstep(1.0-px-vF*0.8,1.0+px+vF*0.8,s),bank=1.0-smoothstep(1.22,1.42+px,s),aue=(1.0-smoothstep(1.2,2.3,s))*0.5;
    vec2 u=vec2(vL,vS*vB*2.4);vec2 n=(texture2D(bod,u*vec2(2.2,4.4)-vec2(time*0.030,0.0)).ba-0.5)+(texture2D(bod,u*vec2(4.7,8.0)+vec2(-time*0.052,0.35)).ba-0.5)*0.7;
    vec3 tief=vec3(0.135,0.215,0.225),flach=vec3(0.29,0.335,0.275),w=mix(tief,flach,smoothstep(0.35,1.0,s));
    vec3 N=normalize(vec3(n.x*1.3,1.0,n.y*1.3)),V=normalize(cameraPosition-vW);float fr=pow(1.0-max(dot(V,N),0.0),2.0);
    w=mix(w,mix(fogCol,vec3(0.70,0.78,0.82),0.5),0.16+fr*0.45);w*=0.92+0.5*(n.x+n.y*0.4);w+=uSunC*pow(max(dot(reflect(-sunDir,N),V),0.0),24.0)*0.30;
    w=mix(w,vec3(0.72,0.75,0.72),smoothstep(0.86,1.0,s)*0.22*(0.5+a.r));
    vec3 uf=mix(vec3(0.30,0.255,0.18),vec3(0.46,0.40,0.29),a.r),gr=uSea>2.5?vec3(0.42,0.42,0.38):uSea>1.5?vec3(0.36,0.32,0.17):vec3(0.24,0.31,0.14);
    uf=mix(uf,vec3(0.62,0.57,0.45),smoothstep(0.58,0.68,b.g)*0.7);
    uf=mix(uf,mix(vec3(0.20,0.25,0.11),vec3(0.42,0.40,0.18),a.r),smoothstep(0.55,0.66,a.g)*smoothstep(0.35,0.55,b.r)*(1.0-smoothstep(1.35,1.7,s))*smoothstep(0.92,1.08,s)*step(uSea,2.5));
    w=mix(w,vec3(0.27,0.36,0.31),smoothstep(0.0,0.35,vF));w=mix(w,vec3(0.15,0.29,0.32),smoothstep(0.4,1.0,vF));
    float land=1.0-smoothstep(0.0,0.3,vF);
    vec3 c=mix(mix(gr*(0.7+0.6*a.r),uf,bank),w,was);float al=max(max(was*0.97,bank*0.9*land),aue*land);
    al*=1.0-smoothstep(0.2,1.0,vF+(b.g-0.5)*0.35);
    c=mix(c,stimmung(c),0.62);c=mix(c,fogCol,clamp((vD-fogNear)/(fogFar-fogNear),0.0,1.0));gl_FragColor=vec4(c,al);}`,extensions:{derivatives:true}});
// Steinbrücke (Länge entlang x): gewölbte Fahrbahn auf drei Bögen, Brüstungen, Strompfeiler mit Eisbrechern; die Bögen sind offen, der Fluss scheint durch
let BRIDGEG=null;const bridgeG=()=>BRIDGEG||(BRIDGEG=(()=>{if(GFX.q==='leicht'){const L=[],pm=(x,y,z,sx,sy,sz,col)=>L.push(part(PG.box,x,y,z,sx,sy,sz,col));// Stufe leicht: schlichter Steg wie bisher
    pm(0,0.012,0,0.14,0.01,0.036,'#a89c88');for(const s of[-1,1])pm(0,0.022,s*0.018,0.14,0.008,0.004,'#8e826e');for(const x of[-0.038,0.038])pm(x,0.0,0,0.015,0.024,0.033,'#7e735f');return mergeParts(L);}
  const P=[],N=[],C=[],col=new THREE.Color();
  const tri=(a,b,c,n,hex,k)=>{col.set(hex);for(const v of[a,b,c]){P.push(v[0],v[1],v[2]);N.push(n[0],n[1],n[2]);const t=k*(v[1]<0.004?0.7:1);C.push(col.r*t,col.g*t,col.b*t);}};
  const quad=(a,b,c,d,n,hex,k=1)=>{tri(a,b,c,n,hex,k);tri(a,c,d,n,hex,k);};
  const HL=0.074,W=0.022,top=x=>0.02+0.019*(1-(x/HL)**2),
    bot=x=>{for(const[cx,r,h]of[[-0.04,0.015,0.019],[0,0.019,0.027],[0.04,0.015,0.019]]){const d=(x-cx)/r;if(Math.abs(d)<1)return-0.008+Math.sqrt(1-d*d)*(h+0.008);}return-0.008;};
  const xs=[];const NS=12;for(let i=0;i<=NS;i++)xs.push(-HL+i/NS*HL*2);// wenige Abschnitte: viele Brücken auf der Karte
  for(let i=0;i<NS;i++){const a=xs[i],b=xs[i+1],k=0.9+hash(i,3)*0.2,ta=top(a),tb=top(b),ba=bot(a),bb=bot(b);
    for(const z of[W,-W]){quad([a,ba,z],[b,bb,z],[b,tb,z],[a,ta,z],[0,0,Math.sign(z)],'#a2937a',k);
      // Bogensteine (hellerer Ring) und Gesims
      if(ba>-0.0079||bb>-0.0079)quad([a,ba,z*1.04],[b,bb,z*1.04],[b,bb+0.0065,z*1.04],[a,ba+0.0065,z*1.04],[0,0,Math.sign(z)],i%3?'#d8ccb0':'#a8997e');
      // Brüstung: außen, oben
      const zi=z*0.76,h=0.0085;quad([a,ta,z*1.08],[b,tb,z*1.08],[b,tb+h,z*1.08],[a,ta+h,z*1.08],[0,0,Math.sign(z)],'#c2b396',k);
      quad([a,ta+h,z*1.08],[b,tb+h,z*1.08],[b,tb+h,zi],[a,ta+h,zi],[0,1,0],'#ddd2ba',k);
      if(z<0)quad([a,ta+h,zi],[b,tb+h,zi],[b,tb,zi],[a,ta,zi],[0,0,1],'#8c7f69');}// Innenseite nur der fernen Brüstung
    quad([a,ta,W*0.76],[b,tb,W*0.76],[b,tb,-W*0.76],[a,ta,-W*0.76],[0,1,0],'#8f826c',0.85+hash(i,7)*0.3);
    quad([a,ba,-W],[b,bb,-W],[b,bb,W],[a,ba,W],[0,-1,0],'#4e4536');}
  for(const x of[-HL,HL])quad([x,-0.008,W],[x,top(x),W],[x,top(x),-W],[x,-0.008,-W],[Math.sign(x),0,0],'#a2937a');
  for(const x of[-0.022,0.022])for(const s of[-1,1]){const z=s*W,sp=[x,-0.008,z+s*0.014],spo=[x,0.014,z+s*0.01],l=[x-0.006,-0.008,z],r=[x+0.006,-0.008,z],lo=[x-0.006,0.014,z],ro=[x+0.006,0.014,z];
    quad(l,sp,spo,lo,[-0.8,0,s*0.6],'#b4a58a');quad(sp,r,ro,spo,[0.8,0,s*0.6],'#968970');tri(lo,spo,ro,[0,1,0],'#d8ccb0',1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;})());
const BRIDGEMAT=new THREE.MeshLambertMaterial({color:'#9d978c',vertexColors:true,side:THREE.DoubleSide});
let RIVLINES=[];
function riverBridges(){const R=RIVLINES;if(!R.length)return;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),out=[],seen=new Set();
  for(const i of PROV_DEF.keys()){if(!CAP[i]||!isAct(i))continue;for(const j of(ADJ_ALL&&ADJ_ALL[i]||ADJ[i])){if(j<=i||!CAP[j]||isSeaLink(i,j)||PCENTER[i].poly!==PCENTER[j].poly||PCENTER[i].th!==PCENTER[j].th)continue;if(typeof isKnown==='function'&&(!isKnown(i)||!isKnown(j)))continue;
    const pts=roadPts(i,j,0.012,true);if(!pts)continue;for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k];for(const ln of R){if(Math.max(a.x,b.x)<ln.x0-0.05||Math.min(a.x,b.x)>ln.x1+0.05||Math.max(a.z,b.z)<ln.z0-0.05||Math.min(a.z,b.z)>ln.z1+0.05)continue;
      for(let q=1;q<ln.p.length;q++){const c=ln.p[q-1],d=ln.p[q],den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-9)continue;const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;
        if(t<0||t>1||u<0||u>1)continue;const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,key=Math.round(x*40)+'|'+Math.round(z*40);if(seen.has(key)||out.some(m=>Math.hypot(m.elements[12]-x,m.elements[14]-z)<0.36))continue;seen.add(key);
        Q.setFromAxisAngle(Y,Math.atan2(-(b.z-a.z),b.x-a.x));const s=(3.4*ln.w[q]+.03)/.148,vx=(b.x-a.x)/(Math.hypot(b.x-a.x,b.z-a.z)||1)*.074*s,vz=(b.z-a.z)/(Math.hypot(b.x-a.x,b.z-a.z)||1)*.074*s;
        const by=Math.max(c.y,d.y,heightAt(x+vx,z+vz)+.012,heightAt(x-vx,z-vz)+.012)+.004;M.compose(new THREE.Vector3(x,by,z),Q,new THREE.Vector3(s,Math.max(.62,s*.85),.5));out.push(M.clone());}}}}}
  const im=new THREE.InstancedMesh(bridgeG(),BRIDGEMAT,out.length);out.forEach((m,k)=>im.setMatrixAt(k,m));im.renderOrder=4;RIVG.add(im);}
function buildRivers(){const water=[],aS=[],aL=[],aB=[],aF=[];RIVLINES=[];const cW=new THREE.Color('#33535c');
  for(const rv of RIVERS_DEF){const P=rv.map(([lon,lat])=>toXZ(lon,lat));if(P.length<2)continue;const th=thOfLL(rv[0][0],rv[0][1]);if(rv.some(([lo,la])=>thOfLL(lo,la)!==th))continue;
    const pts=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(2,Math.ceil(L/0.035));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;const f=(a,b,c,d)=>0.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);pts.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}
    pts.push(P.at(-1));
    for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,m=(vnoise(pts[i][0]*2.2,pts[i][1]*2.2)-0.5)*0.2;pts[i]=[pts[i][0]-dz/l*m,pts[i][1]+dx/l*m];}
    for(let it=0;it<3;it++)for(let i=1;i<pts.length-1;i++)pts[i]=[(pts[i-1][0]+2*pts[i][0]+pts[i+1][0])/4,(pts[i-1][1]+2*pts[i][1]+pts[i+1][1])/4];
    let run=[];const flush=()=>{if(run.length>2){const nL=run.length;
        // Mündung: liegt das Meer in Flussrichtung nah, läuft das Band als Trichter hinein und verliert sich
        const F=run.map(()=>0),M=[];{const[ax,az]=run[Math.max(0,nL-8)],[bx,bz]=run[nL-1],l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l*.035,uz=(bz-az)/l*.035;let x=bx,z=bz,meer=0;
          for(let k=0;k<22&&meer<9;k++){x+=ux;z+=uz;if(meer||pidAt(x,z)===SEA||!isLandTex(x,z))meer++;M.push([x,z,meer/9]);}if(meer<9)M.length=0;}
        const alle=run.concat(M.map(p=>[p[0],p[1]]));M.forEach(p=>F.push(p[2]));const n=alle.length;
        const V=alle.map(([x,z],i)=>new THREE.Vector3(x,F[i]>0?Math.max(0,heightAt(x,z))+0.012:Math.max(0.02,heightAt(x,z))+0.014,z));
        const wv=alle.map((_,i)=>(0.007+0.022*Math.pow(Math.min(1,i/(nL-1)),0.8))*(1+(M.length?1.5*sstep(nL-9,nL+2,i)+2.2*F[i]:0)));
        const mk=(scale,col,lift)=>{const s=strip(V.map(v=>v.clone().setY(v.y+lift)),V.map(()=>col),1);for(let i=0;i<n;i++){const w=wv[i]*scale,P0=V[i],ax=s.pos[i*6]-P0.x,az=s.pos[i*6+2]-P0.z;s.pos[i*6]=P0.x+ax*w;s.pos[i*6+2]=P0.z+az*w;s.pos[i*6+3]=P0.x-ax*w;s.pos[i*6+5]=P0.z-az*w;for(const q of[0,3]){const h=heightAt(s.pos[i*6+q],s.pos[i*6+q+2]);s.pos[i*6+q+1]=Math.max(s.pos[i*6+q+1],h+.012+lift);}}return s;};
        water.push(mk(RIV_B,cW,0.002));{let l=0;for(let i=0;i<n;i++){if(i)l+=Math.hypot(V[i].x-V[i-1].x,V[i].z-V[i-1].z);aS.push(1,-1);aL.push(l,l);aB.push(wv[i],wv[i]);aF.push(F[i],F[i]);}}
        const R=V.slice(0,nL);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of R){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}RIVLINES.push({r:RIVERS_DEF.indexOf(rv),p:R,w:wv.slice(0,nL),x0,x1,z0,z1});}run=[];};
    for(const p of pts){const id=pidAt(p[0],p[1]);if(id===SEA||(id<NOPB&&!isKnown(id))){flush();continue;}run.push(p);}flush();}
  if(water.length){mergeStrips(water,RIVMAT,RIVG);const G=RIVG.children[RIVG.children.length-1].geometry;for(const[a,L]of[['aS',aS],['aL',aL],['aB',aB],['aF',aF]])G.setAttribute(a,new THREE.Float32BufferAttribute(L,1));}try{riverBridges();}catch(e){console.warn('Brücken',e);}needRender=3;}
let ROADSIG='',RIV_KN=-2;
function syncRoads(){if(!RIVG.children.length)try{buildRivers();}catch(e){console.warn('Flüsse',e);}if(!S)return;const ROADC=[new THREE.Color('#756241'),new THREE.Color('#7d674b'),new THREE.Color('#968f82'),new THREE.Color('#b3a487')];
  const segs=[];for(let i=0;i<S.prov.length;i++){const ri=S.prov[i].b?roadLv(i):0;if(!ri||!isKnown(i))continue;for(const j of ADJ[i]){if(j<=i||isSeaLink(i,j))continue;const rj=S.prov[j].b?roadLv(j):0;if(!rj||!isKnown(j)||PCENTER[i].poly!==PCENTER[j].poly)continue;segs.push([i,j,Math.min(ri,rj)]);}}
  const sig=segs.map(s=>s.join(':')).join(',');if(sig===ROADSIG)return;ROADSIG=sig;
  while(ROADG.children.length){const m=ROADG.children.pop();m.geometry.dispose();}
  const list=[];for(const[i,j,l]of segs){let pts=roadPts(i,j,0.012,true);if(!pts)continue;pts=zumTor(zumTor(pts,i),j);list.push(strip(pts,pts.map(()=>ROADC[l]),0.0055+0.0032*l));}
  mergeStrips(list,ROADMAT,ROADG);needRender=3;}
let FLOWSIG='';
function syncFlow(){const fsig=S&&MAPMODE==='net'?(supplyNet(S.player),SN_CACHE.get(S.player).sig):'';if(fsig===FLOWSIG)return;FLOWSIG=fsig;while(FLOWG.children.length){const m=FLOWG.children.pop();m.geometry.dispose();}
  if(!S||MAPMODE!=='net')return;const f=S.player,N=supplyNet(f),list=[];
  for(const pi of provsOf(f)){const p=N.par[pi];if(p==null)continue;const k=transLoss(f,N.dist[pi]);let c=vCol((k-0.4)/0.6);
    const sea=isSeaLink(pi,p)||!ADJ[pi].has(p);let pts;
    if(sea){const A=CAP[pi],B=CAP[p];if(PCENTER[pi].th!==PCENTER[p].th)continue;pts=[];c=new THREE.Color('#8cc4e8');for(let s=0;s<=20;s++){const t=s/20;pts.push(new THREE.Vector3(A.x+(B.x-A.x)*t,0.1+Math.sin(t*Math.PI)*0.12,A.z+(B.z-A.z)*t));}}
    else pts=roadPts(pi,p,0.06);
    list.push(strip(pts,pts.map(()=>c),sea?0.014:0.026));}
  mergeStrips(list,FLOWMAT,FLOWG);needRender=3;}
// ---------- Kartenansichten (Phase 1): 10 Ansichten in 3 Gruppen, Varianten, farbenblindfreundliche Skala Blau→Gold→Rot ----------
const MAPVIEWS=[{g:'Reich',L:[['pol','🏳','Politik'],['reg','🗺','Provinzen'],['dip','🤝','Diplomatie'],['mil','⚔','Militär',['mil','ter']]]},
  {g:'Wirtschaft',L:[['eco','💰','Wohlstand',['eco','cit']],['han','⚖','Handel'],['sup','🌾','Versorgung',['sup','net','res']]]},
  {g:'Land und Leute',L:[['ord','🛡','Ordnung'],['rel','✦','Glaube'],['kul','🏛','Kultur']]}];
const MAPVAR_N={mil:'Bedrohung',ter:'Gelände',eco:'Steuern',cit:'Siedlungen',sup:'Versorgung',net:'Transport',res:'Fruchtbarkeit'};
const MAPVIEW_OF={};const MAPVIEW_LIST=[];for(const G of MAPVIEWS)for(const v of G.L){MAPVIEW_LIST.push(v);for(const m of(v[3]||[v[0]]))MAPVIEW_OF[m]=v;}
MAPVIEW_OF.tec=['tec','📜','Wissen'];// nur über das Forschungsfenster erreichbar
const VCOL=[new THREE.Color('#b8352a'),new THREE.Color('#d8a83c'),new THREE.Color('#2f6fb8')];
function vCol(v){v=clamp(v,0,1);const c=new THREE.Color();return v<0.5?c.copy(VCOL[0]).lerp(VCOL[1],v*2):c.copy(VCOL[1]).lerp(VCOL[2],(v-0.5)*2);}
const vHex=v=>'#'+vCol(v).getHexString();
const CITCOL=['#8f8676','#eadfb8','#c9c08e','#86aad0','#3f72b5','#22407a'];// Siedlungsgröße: hell nach dunkelblau, farbenblindfreundlich
const vBk=v=>v>=0.67?0:v>=0.34?1:2;
let LEGB=null,LEGHL=null,MAPX={};
// Diplomatie: eigene Farbenreihe für die Karte (Blau = Freund, Gold = neutral, Rot = Feind)
const DIPLEG2=[['#7d5bb0','Du'],['#1f4f99','Bündnis, Vasall'],['#3b78c4','Sehr freundlich'],['#86aede','Freundlich'],['#cdb47e','Neutral'],['#d98a3f','Ablehnend'],['#c0392b','Feindselig'],['#7d1f16','Krieg'],['#8f8676','Frei']];
// Diplomatie „Sicht von Reich X“: Tippen auf ein fremdes Reich färbt dessen Beziehungen (nur Anzeige, nicht gespeichert)
let DIPVIEW=null,TECVIEW=null;
function dipViewer(){return DIPVIEW&&S&&S.fac[DIPVIEW]&&alive(DIPVIEW)&&knows(DIPVIEW)?DIPVIEW:(S?S.player:null);}
function dipK(o){const me=dipViewer();if(o===me)return 0;if(!o||o==='frei')return 8;if(atWar(me,o))return 7;const d=dip(me,o);if(d.vas===o||d.st==='ally')return 1;const r=relation(o,me);return r>=50?2:r>=15?3:r>-15?4:r>-50?5:6;}
// Militär: Bedrohung durch Kriegsgegner im Umkreis von 2 Schritten gegen die Verteidigung der Provinz
function milCalc(){const me=S.player,thr=new Map(),src=new Map();
  for(const a of S.armies){if(a.f===me||a.boat||!atWar(me,a.f)||!isKnown(a.p))continue;const pw=armyPower(a);const seen=new Map([[a.p,0]]),q=[a.p];
    while(q.length){const p=q.shift(),d=seen.get(p);if(d>=2)continue;for(const n of ADJ[p])if(!seen.has(n)){seen.set(n,d+1);q.push(n);}}
    for(const[p,d]of seen){const w=d<=1?1:0.5;thr.set(p,(thr.get(p)||0)+pw*w);(src.get(p)||src.set(p,[]).get(p)).push(a);}}
  return{thr,src};}
function milV(pi){const t=(MAPX.mil&&MAPX.mil.thr.get(pi))||0;if(!t)return{v:1,t:0,d:provDefense(pi),r:0};const d=Math.max(1,provDefense(pi)),r=t/d;return{v:clamp(1-(r-0.5),0,1),t,d,r};}
const TECLEG=[['#1f4f99','Kennt es · Kontakt, senkt deine Kosten'],['#86aede','Kennt es · ohne Kontakt zu dir'],['#cdb47e','Kennt es nicht'],['#7d5bb0','Du'],['#8f8676','Frei oder unbekannt']];
function tecView(){const me=S.player,F=S.fac[me];let id=TECVIEW;if(!id||!TECH_BY[id])id=F&&F.res&&TECH_BY[F.res.id]&&!TECH_BY[F.res.id].rep?F.res.id:null;return id?TECH_BY[id]:null;}
function tecK(o,t,C){if(!o||o==='frei'||!S.fac[o]||!knows(o))return 4;if(o===S.player)return 3;if(!t||!hasTech(o,t.id))return 2;return C.has(o)?0:1;}
function tecCon(){const C=new Set();try{for(const[x,w]of techContacts(S.player))if(w>=0.05)C.add(x);}catch(e){}return C;}
function hanVal(i){return feat(i).dep.reduce((s,d)=>s+priceOf(DEPOSITS[d].g),0);}
function dispColors(){
  const out=[],n=PROV_DEF.length,me=S?S.player:null,gray=a=>[new THREE.Color('#8f8676'),a];LEGB=new Int16Array(n).fill(-1);MAPX={};
  if(!S){for(let i=0;i<n;i++){const o=PROV_DEF[i].owner;out.push([FCOL[o]||FCOL.frei,o==='frei'?0.14:0.2]);}return out;}
  if(MAPMODE==='eco'){const own=provsOf(me),vals=own.map(provIncome),hi=vals.length?Math.max(...vals):1,lo=Math.min(vals.length?Math.min(...vals):0,hi*0.5);MAPX.eco={lo,hi};// Spanne mindestens halbe Höchststeuer, damit kleine Unterschiede nicht rot wirken
const V=new Map(own.map((p,k)=>[p,vals[k]]));
    for(let i=0;i<n;i++){if(!V.has(i)){out.push(gray(0.4));continue;}const v=hi>lo?(V.get(i)-lo)/(hi-lo):1;LEGB[i]=vBk(v);out.push([vCol(v),0.66]);}return out;}
  if(MAPMODE==='ord'){for(let i=0;i<n;i++){if(S.prov[i].owner==='frei'||!isAct(i)||!isKnown(i)){out.push(gray(0.45));continue;}const v=(provOrder(i)+3)/8;LEGB[i]=vBk(v);out.push([vCol(v),S.prov[i].owner===me?0.68:0.5]);}return out;}
  if(MAPMODE==='mil'){MAPX.mil=milCalc();for(let i=0;i<n;i++){const o=S.prov[i].owner;if(!isAct(i)||!isKnown(i)){out.push(gray(0.4));continue;}
      if(o===me){const m=milV(i);LEGB[i]=vBk(m.v);out.push([vCol(m.v),m.t?0.72:0.5]);}
      else if(o!=='frei'&&atWar(me,o)){LEGB[i]=3;out.push([new THREE.Color('#7d1f16'),0.55]);}
      else if(o!=='frei'&&isAlly(me,o)){LEGB[i]=4;out.push([new THREE.Color('#5b84bf'),0.45]);}
      else out.push(gray(0.35));}return out;}
  if(MAPMODE==='tec')MAPX.tec={t:tecView(),C:tecCon()};
  if(MAPMODE==='han'){let mx=1;const val=[];for(let i=0;i<n;i++){const v=isAct(i)&&isKnown(i)?hanVal(i):0;val.push(v);if(v>mx)mx=v;}MAPX.han={mx};
    for(let i=0;i<n;i++){const v=val[i];if(!v){out.push(gray(isAct(i)&&isKnown(i)?0.4:0.3));LEGB[i]=isAct(i)&&isKnown(i)?3:-1;continue;}const q=clamp(v/mx,0,1);LEGB[i]=vBk(q);out.push([vCol(q),S.prov[i].owner===me?0.74:0.5]);}return out;}
  let LK=null;if(MAPMODE==='kul'||MAPMODE==='rel'){const cnt={};S.prov.forEach((P,i)=>{if(!isAct(i)||!isKnown(i))return;const k=MAPMODE==='kul'?P.cul:P.rel;if(k)cnt[k]=(cnt[k]||0)+1;});LK=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,9);MAPX.keys=LK;}
  for(let i=0;i<n;i++){
    const o=S.prov[i].owner;
    if(MAPMODE==='ter'){const t=pter(i);LEGB[i]=['plain','rough','mountain'].indexOf(t);out.push([TERCOL[t],0.42]);}
    else if(MAPMODE==='net'){if(o!==me)out.push(gray(0.45));else{const N=supplyNet(o);if(N.iso.has(i)){LEGB[i]=2;out.push([VCOL[0].clone(),0.66]);}else{const v=(transLoss(o,N.dist[i])-0.4)/0.6;LEGB[i]=vBk(v);out.push([vCol(v),0.62]);}}}
    else if(MAPMODE==='res'){const v=(feat(i).fert-1)/4;LEGB[i]=vBk(v);out.push([vCol(v),0.6]);}
    else if(MAPMODE==='kul'||MAPMODE==='rel'){const P=S.prov[i],k=MAPMODE==='kul'?P.cul:P.rel,c=k?(MAPMODE==='kul'?CULT[k].c:RELIG[k].c):'#888';LEGB[i]=k?LK.indexOf(k):-1;out.push([new THREE.Color(c),0.7]);}
    else if(MAPMODE==='cit'){const P=S.prov[i],MC=CITCOL;if(!isAct(i))out.push(gray(0.4));else{LEGB[i]=lvlOf(i)-1;out.push([new THREE.Color(MC[lvlOf(i)]),P.owner===me?0.85:P.owner==='frei'?0.5:0.66]);}}
    else if(MAPMODE==='sup'){const P=S.prov[i];if(P.owner!==me||!P.sup)out.push(gray(0.4));else{const v=(P.sup.s-0.35)/0.6;LEGB[i]=vBk(v);out.push([vCol(v),0.66]);}}
    else if(MAPMODE==='reg'){const k=REGION_LIST.indexOf(REG[PROV_DEF[i].reg]);out.push([new THREE.Color().setHSL((k*0.618034)%1,0.5,0.52),0.55]);}
    else if(MAPMODE==='dip'){const k=dipK(o);LEGB[i]=k;out.push([new THREE.Color(DIPLEG2[k][0]),0.62]);}
    else if(MAPMODE==='tec'){const k=tecK(o,MAPX.tec.t,MAPX.tec.C);LEGB[i]=k;out.push([new THREE.Color(TECLEG[k][0]),k===4?0.4:0.62]);}
    else out.push([FCOL[o]||FCOL.frei,o==='frei'?0.14:0.2]);
  }
  return out;
}
function legendItems(){const me=S.player,f1=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
  switch(MAPMODE){
  case'eco':{const X=MAPX.eco||{lo:0,hi:0},t=p=>Math.round(X.lo+(X.hi-X.lo)*p);return{note:'Steuern je Runde, verglichen mit deinen eigenen Orten',L:[[vHex(1),`hoch · ab ${t(0.67)} Gold`],[vHex(0.5),'mittel'],[vHex(0),`niedrig · unter ${t(0.34)} Gold`]]};}
  case'ord':return{L:[[vHex(1),`ruhig · ab ${fmtNum(0.67*8-3)}`],[vHex(0.5),'angespannt'],[vHex(0),`Unruhe · unter ${fmtNum(0.34*8-3)}`]]};
  case'mil':return{note:'Feindliche Heere bis 2 Schritte entfernt gegen Garnison und eigene Heere',L:[[vHex(1),'sicher · Feind höchstens halb so stark'],[vHex(0.5),'bedroht · etwa gleich stark'],[vHex(0),'gefährdet · Feind stärker'],['#7d1f16','Kriegsgegner'],['#5b84bf','Verbündete']]};
  case'han':{const mx=(MAPX.han||{}).mx||1;return{note:'Wert der Rohstoffe zu heutigen Preisen · ⚖ = dein Händler',L:[[vHex(1),`reich · ab ${Math.round(mx*0.67)} Gold`],[vHex(0.5),'mittel'],[vHex(0),`wenig · unter ${Math.round(mx*0.34)} Gold`],['#8f8676','keine Rohstoffe']]};}
  case'net':return{L:[[vHex(1),'angebunden · Verlust bis 20 %'],[vHex(0.5),'Transportverlust'],[vHex(0),'über 40 % Verlust oder abgeschnitten']]};
  case'sup':return{L:[[vHex(1),'versorgt, wächst · ab 75 %'],[vHex(0.5),'knapp'],[vHex(0),'Mangel, schrumpft · unter 55 %']]};
  case'res':return{L:[[vHex(1),`fruchtbar · ab ${f1(1+0.67*4)}`],[vHex(0.5),'mittel'],[vHex(0),`karg · unter ${f1(1+0.34*4)}, Nahrung muss herein`]]};
  case'ter':return{note:'Bewegungskosten pro Ort, ein Heer hat 100',L:[['#b7d07a',`Ebene · ${TER.plain.c}`],['#5f7a3a',`Wald und Hügel · ${TER.rough.c}`],['#8d8478',`Gebirge · ${TER.mountain.c}`],['#e8dcc0',`Seeweg · ${SEA_COST}`,-1]]};
  case'cit':return{L:[1,2,3,4,5].map(l=>[CITCOL[l],LVLN[l]])};
  case'kul':case'rel':{const L=(MAPX.keys||[]).map(k=>MAPMODE==='kul'?[CULT[k].c,CULT[k].n[ep()]]:[RELIG[k].c,relName(k)]);if(MAPMODE==='rel')L.push(['#f2e2b0','✦ Heilige Stätte (Name, darunter ihr Glaube)',-1],['#8f8676','Prozent: Bekehrung in deinen Orten',-1]);return{L};}
  case'reg':return{L:[['#c9a86a','Provinz = Herzogtum: ab 60 % der Orte gehört dir der Titel',-1],['#e4b86c','Große Schrift = Königreich: Mehrheit seiner Herzogtümer bringt die Krone',-1],['#8f8676','Ganz gehaltene Provinz: +'+Math.round(REG_TAX*100)+' % Steuern, +1 Ordnung',-1]]};
  case'dip':{const v=dipViewer();if(v===me)return{note:'Haltung der Reiche zu dir · Tippe ein fremdes Reich an: dann siehst du die Welt aus seiner Sicht',L:DIPLEG2};
    const L=DIPLEG2.map(x=>x.slice());L[0][1]=FACTIONS[v].name;return{view:v,note:'Haltung der Reiche zu '+FACTIONS[v].name+' · Linien: Bündnisse (blau), Glaubensbünde (gold) und Kriege (rot)',L};}
  case'tec':{const t=MAPX.tec&&MAPX.tec.t;if(!t)return{note:'Wähle im Forschungsfenster ein Ziel, dann zeigt die Karte, wer es schon kennt.',L:[TECLEG[4]]};
    const L=TECLEG.map(x=>x.slice());L[3][1]=hasTech(me,t.id)?'Du · erforscht':'Du · noch nicht';const D=techDiff(me,t);return{note:`${tName(me,t)} · Kontakte, die es kennen, senken deine Kosten (jetzt −${Math.round(D.d*100)} %)`,L};}}
  return null;}
function renderLegend(){
  const el=$('#legend');if(!el)return;if(!S||MAPMODE==='pol'){el.hidden=true;return;}const I=legendItems();if(!I){el.hidden=true;return;}
  const V=MAPVIEW_OF[MAPMODE]||[MAPMODE,'',MAPMODES[MAPMODE]],vars=V[3];
  el.hidden=false;el.innerHTML=`<button class="lclose" data-mv="pol" title="Zurück zur Politik-Karte" aria-label="Ansicht schließen">✕</button><b>${V[1]} ${esc(V[2])}</b>`+(I.view?`<div class="lview">Sicht: <b>${esc(FACTIONS[I.view].name)}</b><button data-dipme="1">Deine Sicht</button></div>`:'')+(vars?`<div class="lvar">${vars.map(m=>`<button data-mv="${m}" class="${m===MAPMODE?'on':''}">${esc(MAPVAR_N[m]||MAPMODES[m])}</button>`).join('')}</div>`:'')+(I.note?`<small>${esc(I.note)}</small>`:'')
    +I.L.map(([c,t,k],j)=>{const idx=k===-1?-1:j,on=LEGHL===idx&&idx>=0;return idx>=0?`<button class="lent${on?' on':''}" data-lh="${idx}"><i style="background:${c}"></i>${t}</button>`:`<span><i style="background:${c}"></i>${t}</span>`;}).join('')
    +`<small class="lhint">Antippen hebt hervor · Ort antippen oder halten zeigt Werte</small>`;}
var MAPDIMK=1;const VEGDIM={value:1};
function applyMapDim(){const k=S&&MAPMODE!=='pol'?0.5:1;if(k===MAPDIMK&&applyMapDim.done)return;applyMapDim.done=1;MAPDIMK=k;try{sun.intensity=MAPDIMK;if(MAPHEMI)MAPHEMI.intensity=(season()===3?0.84:0.78)*MAPDIMK;VEGDIM.value=MAPDIMK===1?1:0.55;for(const id in DIO.mat)DIO.mat[id].emissiveIntensity=MAPDIMK;}catch(e){}needRender=3;}
function setMapMode(m,quiet){if(!MAPMODES[m])m='pol';const was=MAPMODE;MAPMODE=m;if(was!==m)LEGHL=null;if(m!=='dip')DIPVIEW=null;if(REGHL!=null){REGHL=null;const rb=$('#regBar');if(rb)rb.hidden=true;}try{if(m!=='tec')localStorage.setItem('imperium.mapmode',m);}catch(e){}
  try{syncRealmLabels();}catch(e){}$('#modePop').hidden=true;renderModePop();const V=MAPVIEW_OF[m];
  const mb=$('#modeBtn');mb.classList.toggle('on',m!=='pol');let bd=mb.querySelector('.mbadge');if(m!=='pol'&&V){if(!bd){bd=document.createElement('span');bd.className='mbadge';mb.appendChild(bd);}bd.textContent=V[1];}else if(bd)bd.remove();
  applyMapDim();syncTiles();syncFlow();try{syncDipLines();}catch(e){}if(!quiet&&was!==m)toast(`Kartenansicht: ${V?V[2]+(V[3]?' · '+(MAPVAR_N[m]||MAPMODES[m]):''):MAPMODES[m]}`);}
function setDipView(f,quiet){const nv=f&&f!==S.player?f:null;if(MAPMODE!=='dip')setMapMode('dip',true);if(nv===DIPVIEW)return;DIPVIEW=nv;LEGHL=null;syncTiles();try{syncDipLines();}catch(e){}if(!quiet)toast(nv?`Sicht: ${FACTIONS[nv].name}`:'Sicht: dein Reich');}
// Bündnis- und Kriegslinien zwischen Hauptstädten (nur Diplomatie-Ansicht, nur neu gebaut, wenn sich etwas ändert)
let DIPLG=null,DIPLSIG='';
function syncDipLines(){if(typeof scene==='undefined')return;const on=S&&MAPMODE==='dip';let sig='';const L=[];
  if(on){const V=dipViewer(),th=CAM.th,fs=PLAYABLE.filter(f=>f!=='horde'&&S.fac[f]&&alive(f)&&knows(f));const cap={};for(const f of fs){const c=capitalOf(f);if(c!=null&&PCENTER[c]&&PCENTER[c].th===th&&isKnown(c))cap[f]=c;}
    const ks=Object.keys(cap);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=ks[i],b=ks[j];let k=null;if(atWar(a,b))k='w';else{const d=dip(a,b);if(d.st==='ally'||d.vas===a||d.vas===b)k='a';else if(isGB(a,b))k='g';}if(!k)continue;const mine=a===V||b===V;if(!mine&&k==='w'&&L.length>40)continue;L.push([cap[a],cap[b],k,mine]);}
    L.sort((x,y)=>(y[3]-x[3]));L.length=Math.min(L.length,60);sig=V+'|'+th+'|'+L.map(x=>x.join(',')).join(';');}
  if(sig===DIPLSIG)return;DIPLSIG=sig;
  if(!DIPLG){DIPLG=new THREE.Group();DIPLG.renderOrder=6;scene.add(DIPLG);}
  while(DIPLG.children.length){const m=DIPLG.children.pop();m.geometry.dispose();m.material.dispose();}
  for(const[pa,pb,k,mine]of L){const A=CAP[pa],B=CAP[pb],dx=B.x-A.x,dz=B.z-A.z,h=0.35+Math.min(2.2,Math.hypot(dx,dz)*0.12),pts=[];
    for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector3(A.x+dx*t,0.15+Math.sin(t*Math.PI)*h,A.z+dz*t));}
    const g=new THREE.BufferGeometry().setFromPoints(pts),c=k==='a'?'#4f8be0':k==='g'?'#d8b24a':'#d2402f',op=mine?0.95:0.35;
    const mt=k==='w'?new THREE.LineDashedMaterial({color:c,dashSize:0.22,gapSize:0.14,transparent:true,opacity:op,depthTest:false}):new THREE.LineBasicMaterial({color:c,transparent:true,opacity:op,depthTest:false});
    const ln=new THREE.Line(g,mt);if(k==='w')ln.computeLineDistances();ln.renderOrder=6;DIPLG.add(ln);}
  needRender=3;}
// „Auf Karte zeigen“ aus Fenstern: Ansicht wählen und hinspringen
function showOnMap(m,pi,d){try{closeModal();}catch(e){}if(MAPMODE!==m)setMapMode(m);if(pi!=null&&isAct(pi)){UI.sel=pi;UI.army=null;if(UI.mode==='idle'||UI.mode==='prov')UI.mode='prov';focusProv(pi,d||Math.min(CAM.d,16));}refresh();}
function renderModePop(){const el=$('#modePop');if(!el)return;const cur=MAPVIEW_OF[MAPMODE];let k=0;
  el.innerHTML=MAPVIEWS.map(G=>`<div class="mpg"><small>${esc(G.g)}</small>${G.L.map(v=>{k++;return`<button data-m="${v[0]}" class="${cur===v?'on':''}"><span class="mpi">${v[1]}</span>${esc(v[2])}<kbd>${k%10}</kbd></button>`;}).join('')}</div>`).join('');}
function mapViewKey(n){const v=MAPVIEW_LIST[(n+9)%10];if(!v)return;const vars=v[3];if(MAPVIEW_OF[MAPMODE]===v&&vars){const i=vars.indexOf(MAPMODE);setMapMode(vars[(i+1)%vars.length]);}else setMapMode(MAPVIEW_OF[MAPMODE]===v?'pol':v[0]);}
// Werte der Ansicht für eine Provinz (Antippen/Halten)
function viewInfo(i){if(!S||MAPMODE==='pol'||i==null||i>=NOPB||!isAct(i)||!isKnown(i))return'';const P=S.prov[i],me=S.player,mine=P.owner===me,sp=t=>`<span>${t}</span>`,f1=x=>fmtNum(x),f0=x=>(Math.round(x*10)/10).toLocaleString('de-DE');let h='';
  try{switch(MAPMODE){
  case'eco':if(!mine)return sp('Nur eigene Orte werden verglichen');{const own=provsOf(me).map(p=>[p,provIncome(p)]).sort((a,b)=>b[1]-a[1]),r=own.findIndex(x=>x[0]===i)+1;h=sp(`<b>${Math.round(provIncome(i))} Gold</b> Steuern je Runde · Rang ${r} von ${own.length}`)+sp(`${LVLN[lvlOf(i)]} · Ordnung ${f1(provOrder(i))}`);}break;
  case'cit':h=sp(`<b>${LVLN[lvlOf(i)]}</b>`)+(P.sup?sp(`Versorgung ${Math.round(P.sup.s*100)} %`):'');break;
  case'ord':{const L=orderParts(i).filter(p=>p[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);h=sp(`<b>Ordnung ${f1(provOrder(i))}</b>`)+L.map(p=>sp(`${esc(p[0])} ${p[1]>0?'+':''}${f1(p[1])}`)).join('');}break;
  case'mil':{if(mine){MAPX.mil=MAPX.mil||milCalc();const m=milV(i),E=(MAPX.mil.src.get(i)||[]);h=sp(`<b>${m.t?(m.r<=0.5?'sicher':m.r<=1.5?'bedroht':'gefährdet'):'keine Feinde in Reichweite'}</b>`)+sp(`Verteidigung ${Math.round(m.d)} (Garnison ${P.gar})`)+(m.t?sp(`Feindliche Stärke ${Math.round(m.t)} · ${E.length} ${E.length===1?'Heer':'Heere'} bis 2 Schritte`):'');}
    else{const ar=armiesAt(i);h=sp(`<b>${esc(FACTIONS[P.owner].name)}</b>${atWar(me,P.owner)?' · Krieg':''}`)+sp(`Garnison ${P.gar}`)+(ar.length?sp(`${ar.length} ${ar.length===1?'Heer':'Heere'}, Stärke ${Math.round(ar.reduce((s,a)=>s+armyPower(a),0))}`):'');}}break;
  case'han':{const D=feat(i).dep;h=D.length?sp(`<b>${D.map(d=>{const G=GOODS[DEPOSITS[d].g];return G?G.i+' '+G.n:DEPOSITS[d].n;}).join(', ')}</b>`)+sp(`Wert ${Math.round(hanVal(i))} Gold zu heutigen Preisen`):sp('<b>Keine Rohstoffe</b>');
}break;
  case'sup':h=P.sup&&mine?sp(`<b>Versorgung ${Math.round(P.sup.s*100)} %</b>`)+Object.entries(P.sup.by||{}).filter(([k,v])=>v<0.75).sort((a,b)=>a[1]-b[1]).slice(0,3).map(([k,v])=>{const N=k==='food'?{n:'Nahrung'}:LVL_ALL.find(x=>x.id===k);return sp(`${esc(N?N.n:k)} ${Math.round(v*100)} %`);}).join(''):sp('Nur eigene Orte');break;
  case'net':if(mine){const N=supplyNet(me);h=N.iso.has(i)?sp('<b>Abgeschnitten</b> vom Reich'):sp(`<b>Transportverlust ${Math.round((1-transLoss(me,N.dist[i]))*100)} %</b>`)+sp(`${N.dist[i]} Schritte zur Hauptstadt`);}else h=sp('Nur eigene Orte');break;
  case'res':h=sp(`<b>Fruchtbarkeit ${f0(feat(i).fert)}</b>`);break;
  case'ter':h=sp(`<b>${TER[pter(i)].n}</b> · Bewegung ${TER[pter(i)].c}`);break;
  case'kul':h=sp(`<b>${esc(CULT[P.cul]?CULT[P.cul].n[ep()]:'–')}</b>`)+(mine&&P.cp!=null&&P.cul!==facCul(me)?sp(`Angleichung ${Math.round(P.cp||0)} %`):'');break;
  case'rel':{h=sp(`<b>${esc(relName(P.rel))}</b>`);const C=convInfo(i);if(C)h+=sp(`Bekehrung ${Math.round(P.rp||0)} % · noch etwa ${C.left} Runden`);}break;
  case'dip':{const v=dipViewer();if(P.owner!=='frei'&&P.owner!==v){const k=dipK(P.owner);h=sp(`<b>${esc(FACTIONS[P.owner].name)}</b> · ${DIPLEG2[k][1]}${v!==me?' zu '+esc(FACTIONS[v].name):''}`)+sp(`Beziehung ${relation(P.owner,v)}`);}else if(P.owner===v&&v!==me)h=sp(`Sicht von ${esc(FACTIONS[v].name)} · deine Sicht: Reich tippen oder „Deine Sicht“`);}break;
  case'tec':{const X=MAPX.tec||{},t=X.t;if(t&&P.owner!=='frei'&&knows(P.owner)){const k=tecK(P.owner,t,X.C||new Set());h=sp(`<b>${esc(FACTIONS[P.owner].name)}</b> · ${k===3?(hasTech(me,t.id)?'erforscht':'noch nicht erforscht'):TECLEG[k][1]}`);}}break;
  case'reg':{const R=REG[PROV_DEF[i].reg],own=R.provs.filter(p=>S.prov[p].owner===me).length;h=sp(`<b>${esc(R.name||PROV_DEF[i].reg)}</b>`)+sp(`Davon deine: ${own} von ${R.provs.length}`);}break;}}catch(e){console.warn('Kartenwert',e);}
  return h;}
let VIT=null;function viewTapInfo(x,y,i){const h=viewInfo(i);if(!h)return;holdInfo(x,y,`<b>${esc(PROV_DEF[i].name)}</b>${h}`);clearTimeout(VIT);VIT=setTimeout(()=>holdInfo(0,0,null),5000);}
// Handel: Waren als Marken auf der Karte
const HNK=[];let hnkSig='';
function syncHanMarks(){if(typeof labelsEl==='undefined')return;const parts=[];if(S&&MAPMODE==='han'){const me=S.player,set=new Set(provsOf(me));for(const pi of provsOf(me))for(const n of ADJ[pi])set.add(n);
    for(const pi of set){if(!isAct(pi)||!isKnown(pi))continue;const D=feat(pi).dep;if(!D.length)continue;const ic=[...new Set(D.map(d=>{const G=GOODS[DEPOSITS[d].g];return G?G.i:'•';}))].join('');parts.push({pi,t:ic,k:'g'});if(parts.length>=90)break;}}
  const sig=parts.map(p=>p.pi+p.t).join('|');if(sig===hnkSig)return;hnkSig=sig;HNK.forEach(m=>m.el.remove());HNK.length=0;
  for(const p of parts){const el=document.createElement('div');el.className='hmark hn '+p.k;el.style.setProperty('--c',p.k==='m'?'#e4b86c':'#8a7a5a');el.textContent=p.t;labelsEl.appendChild(el);HNK.push({el,pi:p.pi});}try{needRender=Math.max(needRender,2);}catch(e){}}
function placeHanMarks(){for(const m of HNK){if(PCENTER[m.pi].th!==CAM.th){m.el.style.visibility='hidden';continue;}const c=CAP[m.pi];placeEl(m.el,c.x,0.25,c.z,38);}}

function syncTiles(){
  const hi=new Map();
  if(S&&UI.mode==='move'){const a=getArmy(UI.army);if(a){
    const R=reachMap(a);
    PROV_DEF.forEach((d,i)=>{if(isAct(i))hi.set(i,8);});
    for(const[pi,l]of R){if(pi===a.p)continue;let st=l.t===0?6:l.t===1?7:8;if(!l.own&&l.t===0)st=atWar(a.f,S.prov[pi].owner)||S.prov[pi].owner==='frei'?4:5;hi.set(pi,st);}
    hi.set(a.p,2);if(UI.preview!=null){hi.set(UI.preview,S.prov[UI.preview].owner===a.f?3:4);eroLeuchten(hi);}
  }}
  else if(S&&UI.sel!=null)hi.set(UI.sel,2);
  const dc=dispColors();try{applyMapDim();}catch(e){}const n4=PROV_DEF.length*4,o1=PAL_W*4,fade=S&&PALFM!=null&&PALFM!==MAPMODE&&!PALRM;const old=fade?PAL.slice(o1,o1+n4):null;if(fade)PALFT++;
  if(REGHL!=null&&S)PROV_DEF.forEach((d,i)=>{if(!hi.has(i))hi.set(i,d.reg===REGHL?7:8);});
  else if(LEGHL!=null&&LEGB&&S&&MAPMODE!=='pol')PROV_DEF.forEach((d,i)=>{if(!hi.has(i)&&isAct(i))hi.set(i,LEGB[i]===LEGHL?7:8);});
  PROV_DEF.forEach((d,i)=>{const o=S?S.prov[i].owner:d.owner,c=FCOL[o]||FCOL.frei,k=i*4,k2=(PAL_W+i)*4;PAL[k]=c.r*255;PAL[k+1]=c.g*255;PAL[k+2]=c.b*255;PAL[k+3]=!isAct(i)?9:!isKnown(i)?0:(hi.get(i)||1);
    const[dcol,da]=dc[i];PAL[k2]=dcol.r*255;PAL[k2+1]=dcol.g*255;PAL[k2+2]=dcol.b*255;PAL[k2+3]=da*255;
    const k3=(2*PAL_W+i)*4,ri=REGION_LIST.indexOf(REG[d.reg]);PAL[k3]=(ri+1)%256;PAL[k3+1]=typeof KREG!=='undefined'?(KLIST.indexOf(KINGDOM[KREG[d.reg]])+1)%256:0;PAL[k3+2]=S&&PAL[k+3]>0?Math.round(dvSev(i)*255):0;// v199: Verwüstung dunkelt die Felder
    PAL[k3+3]=255;});if(S&&S.ero&&typeof eroPalette==='function')eroPalette();   // k3+3: Platz der Farbe des alten Herrn, 255 = nicht besetzt
  if(S)PALFM=MAPMODE;if(old)palFade(old,PAL.slice(o1,o1+n4),o1);else if(PALFX&&PALFX.tok===PALFT&&!PALFX.done){PALFX.b=PAL.slice(o1,o1+n4);PALFX.step(true);}
  palTex.needsUpdate=true;needRender=3;renderLegend();if(MAPMODE==='dip'||DIPLSIG)try{syncDipLines();}catch(e){}
}
// sanfte Überblendung beim Ansichtswechsel (~0,25 s, nur Farbzeile der Ansicht, danach keine weitere Neuzeichnung)
let PALFM=null,PALFT=0;const PALRM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
// Zwischendurch neu berechnete Farben (z. B. durch refresh) werden zum neuen Ziel, die Überblendung läuft weiter
let PALFX=null;
function palFade(a,b,o1){const X={tok:PALFT,t0:performance.now(),D:240,a,b,done:false};PALFX=X;const n=a.length;
  const put=k=>{const B=X.b;for(let j=0;j<n;j++)PAL[o1+j]=X.a[j]+(B[j]-X.a[j])*k;palTex.needsUpdate=true;needRender=Math.max(needRender||0,2);};
  X.step=once=>{if(X.tok!==PALFT||X.done)return;const k=Math.min(1,(performance.now()-X.t0)/X.D);put(k<1?k*k*(3-2*k):1);if(k>=1)X.done=true;else if(!once)setTimeout(()=>X.step(),16);};
  put(0);setTimeout(()=>X.step(),16);setTimeout(()=>{if(X.tok===PALFT&&!X.done){put(1);X.done=true;}},X.D+300);}
function syncBorders(){needRender=3;}
// Seewege
const SEA_LINES=[];
const OCEAN_SET=new Set(OCEAN_ROUTES.map(([a,b])=>Math.min(PI[a],PI[b])+'-'+Math.max(PI[a],PI[b])));
const OCEAN_STUBS=[];
for(const[a,b]of SEA_ROUTES){
  if(PCENTER[PI[a]].th!==PCENTER[PI[b]].th){for(const[p,q]of[[PI[a],PI[b]],[PI[b],PI[a]]]){const A=CAP[p],dir=Math.sign(THEATERS[PCENTER[q].th].ox-THEATERS[PCENTER[p].th].ox)||1,pts=[];
      for(let i=0;i<=12;i++){const t=i/12;pts.push(new THREE.Vector3(A.x+dir*2.4*t,0.1+Math.sin(t*Math.PI*0.5)*0.25,A.z+0.4*t));}
      const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:'#e8dcc0',dashSize:0.16,gapSize:0.12,transparent:true,opacity:0.6}));ln.computeLineDistances();scene.add(ln);
      const el=document.createElement('button');el.className='ocean';el.textContent='⛵ '+THEATERS[PCENTER[q].th].name;el.onclick=e=>{e.stopPropagation();setTheater(PCENTER[q].th);focusProv(q,14);};$('#labels').appendChild(el);
      OCEAN_STUBS.push({a:p,b:q,ln,el,x:A.x+dir*2.4,z:A.z+0.4});}continue;}
  const A=CAP[PI[a]],B=CAP[PI[b]];const pts=[];
  // v322: Seewege beginnen und enden an der gezeichneten Küste, nicht im Stadtzentrum
  let u0=0,u1=1,meer=0;{const nass=t=>{const x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t,W=worldAt(x,z);return W&&W.cd?W.cd(x,z)<-1.2:!isLandTex(x,z);};let p=0;while(p<.49&&!nass(p))p+=.01;let q=1;while(q>.51&&!nass(q))q-=.01;if(p<.48&&q>.52){u0=p;u1=q;}for(let k=0;k<20;k++)if(nass(u0+(u1-u0)*(k+.5)/20))meer++;}
  for(let i=0;i<=24;i++){const t=u0+(u1-u0)*i/24;pts.push(new THREE.Vector3(A.x+(B.x-A.x)*t,0.1+Math.sin(t*Math.PI)*0.35,A.z+(B.z-A.z)*t));}
  const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:'#e8dcc0',dashSize:0.16,gapSize:0.12,transparent:true,opacity:0.6}));
  ln.computeLineDistances();if(meer<8)ln.material.opacity=0;scene.add(ln);SEA_LINES.push({a:PI[a],b:PI[b],ln,u0,u1});
}
// Materialien
const MAT={stone:new THREE.MeshLambertMaterial({color:'#bfb197'}),bronze:new THREE.MeshLambertMaterial({color:'#b48a52'}),wood:new THREE.MeshLambertMaterial({color:'#5a4330'}),ring:new THREE.MeshBasicMaterial({color:'#e4b86c'})};
const FMAT={};for(const f in FACTIONS)FMAT[f]=new THREE.MeshLambertMaterial({color:FACTIONS[f].color,side:THREE.DoubleSide});
const VCMAT=new THREE.MeshLambertMaterial({vertexColors:true});
const FLAGTEX={},FLAGMAT={};
function updateFlag(f){let t=FLAGTEX[f];if(!t){const cv=document.createElement('canvas');cv.width=128;cv.height=86;t=FLAGTEX[f]=new THREE.CanvasTexture(cv);t.anisotropy=4;FLAGMAT[f]=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});}
  const cv=t.image,ctx=cv.getContext('2d');try{HER.paint(ctx,facPid(f),FACTIONS[f].color,cv.width,cv.height);}catch(e){ctx.fillStyle=FACTIONS[f].color;ctx.fillRect(0,0,cv.width,cv.height);}t.needsUpdate=true;try{needRender=3;}catch(e){}}
const BANTEX={},BANMAT={};
function updateBanner(f){let t=BANTEX[f];if(!t){const cv=document.createElement('canvas');cv.width=96;cv.height=148;t=BANTEX[f]=new THREE.CanvasTexture(cv);t.anisotropy=4;BANMAT[f]=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});}
  const cv=t.image,ctx=cv.getContext('2d');try{HER.paint(ctx,facPid(f),FACTIONS[f].color,96,128);ctx.fillStyle='#c99a48';ctx.fillRect(0,128,96,4);for(let k=0;k<8;k++){ctx.fillStyle=k%2?FACTIONS[f].color:'#e8d9b0';ctx.beginPath();ctx.moveTo(k*12,132);ctx.lineTo(k*12+12,132);ctx.lineTo(k*12+6,148);ctx.fill();}}catch(e){ctx.fillStyle=FACTIONS[f].color;ctx.fillRect(0,0,96,148);}t.needsUpdate=true;try{needRender=3;}catch(e){}}
for(const f in FACTIONS){updateFlag(f);updateBanner(f);}
/* Flache Schlagschatten (23.12.): Werfer werden entlang der Sonne auf den Boden gedrückt. Stempelpuffer: jede Stelle wird nur einmal abgedunkelt
   (keine Doppelabdunklung), ein zweiter, etwas breiterer Durchgang gibt den weichen Rand. Keine Schattenkarte; 'leicht' ohne Schatten. */
const SCHATTEN=(()=>{const uS={value:new THREE.Vector2(SUN.x,SUN.z).multiplyScalar(.95/SUN.y)},M=[];
  const FRAG='uniform float uA;varying float vK;void main(){float a=uA*vK;if(a<0.01)discard;gl_FragColor=vec4(0.06,0.045,0.028,a);}';
  const mat=(alpha,vs,uni,frag)=>{const m=new THREE.ShaderMaterial({uniforms:Object.assign({uA:{value:alpha},uS},uni||{}),vertexShader:vs,fragmentShader:frag||FRAG,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-60});m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=THREE.NotEqualStencilFunc;m.stencilZPass=THREE.ReplaceStencilOp;M.push(m);return m;};
  // Instanzen ohne Skelett (Mauern, Häuser, Fahnen): Boden = Höhe des Instanz-Nullpunkts
  const inst=(alpha,weit,tief)=>mat(alpha,`uniform vec2 uS;uniform float uW;varying float vK;void main(){vec4 wp=modelMatrix*instanceMatrix*vec4(position+vec3(normal.x,0.,normal.z)*uW,1.);
    float g=modelMatrix[3].y+instanceMatrix[3].y;float h=max(wp.y-g,0.);vK=1.;wp.xz-=uS*h;wp.y=g+${tief};gl_Position=projectionMatrix*viewMatrix*wp;}`,{uW:{value:weit}});
  const flach=mat(.3,'varying float vK;void main(){vK=1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}');
  return{uS,mat,inst,an(x){for(const m of M)m.visible=x;},
    // Begleit-Netz: gleiche Geometrie und gleiche Instanz-Matrizen wie der Werfer
    begleit(im,m,ord){const s=new THREE.InstancedMesh(im.geometry,m,1);s.instanceMatrix=im.instanceMatrix;s.count=im.count;s.frustumCulled=false;s.renderOrder=ord||3;return s;},
    // Stadt: Schatten der Diorama-Geometrie einmal auf das Gelände gerechnet (Bodenflächen der Stadt selbst werfen nichts)
    stadt(c){const m=c.dio;if(!m)return;m.updateMatrix();const W=new THREE.Matrix4().makeTranslation(c.g.position.x,c.g.position.y,c.g.position.z).multiply(m.matrix),Wi=W.clone().invert();
      const g=m.geometry,P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:g.userData.basis||P.count,v=new THREE.Vector3(),out=[],T=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],H=[0,0,0];
      for(let t=0;t<n;t+=3){let hm=0;for(let k=0;k<3;k++){const i=I?I[t+k]:t+k;T[k].fromBufferAttribute(P,i).applyMatrix4(W);H[k]=T[k].y-Math.max(heightAt(T[k].x,T[k].z),0);if(H[k]>hm)hm=H[k];}
        if(hm<.007)continue;
        for(let k=0;k<3;k++){const h=clamp(H[k],0,.12),x=T[k].x-uS.value.x*h,z=T[k].z-uS.value.y*h;v.set(x,Math.max(heightAt(x,z),0)+.009,z).applyMatrix4(Wi);out.push(v.x,v.y,v.z);}}
      if(!out.length)return;const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(out,3));sg.computeBoundingSphere();const s=new THREE.Mesh(sg,flach);s.renderOrder=3;m.add(s);m.userData.sh=s;}};})();
/* Fahnen und Standarten (23.12.): echtes Tuch mit Wappen (HER), Gewebe, Saum und Fransen; Falten im Wind mit Licht und Schatten.
   Bis Epoche 3 hängt das Tuch an einer Querstange (Vexillum/Banner), danach weht es seitlich am Schaft. */
const FAHNE=(()=>{const G=new THREE.Group();scene.add(G);const POOL={},CAP_=40,stadt=[],heer=[];
  const tex={};function bild(f,hang){const col=FACTIONS[f]?FACTIONS[f].color:'#888',key=f+col+hang;if(tex[f+hang]&&tex[f+hang].key===key)return tex[f+hang].t;
    const w=hang?256:384,h=hang?320:256,th=hang?282:256,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
    try{HER.paint(x,facPid(f),col,w,th);}catch(e){x.fillStyle=col;x.fillRect(0,0,w,th);}
    // Gewebe: feine Kett- und Schussfäden, unregelmäßig
    for(let y=0;y<th;y+=4){x.fillStyle=(y&4)?'rgba(0,0,0,.13)':'rgba(255,240,210,.07)';x.fillRect(0,y,w,2);}for(let i=0;i<w;i+=4){x.fillStyle=(i&4)?'rgba(0,0,0,.09)':'rgba(255,240,210,.05)';x.fillRect(i,0,2,th);}
    for(let i=0;i<46;i++){const px=hash(i,3.1)*w,py=hash(i,7.7)*th,r=12+hash(i,1.9)*30,gr=x.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,i%3?'rgba(30,18,8,.14)':'rgba(255,230,190,.10)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(px-r,py-r,r*2,r*2);}
    // Saum mit Goldborte und Stichen
    x.strokeStyle='rgba(20,10,4,.55)';x.lineWidth=14;x.strokeRect(5,5,w-10,th-10);x.strokeStyle='#c59a4a';x.lineWidth=8;x.strokeRect(8,8,w-16,th-16);x.strokeStyle='rgba(255,236,180,.9)';x.lineWidth=2;x.setLineDash([7,6]);x.strokeRect(8,8,w-16,th-16);x.setLineDash([]);
    if(hang){for(let i=0;i<w;i+=11){x.fillStyle=(i/11)&1?'#e3c474':'#a67c30';x.fillRect(i+1,th,8,h-th-4-hash(i,5)*10);x.fillStyle='#8a6424';x.fillRect(i+1,th,8,6);}}
    const t=tex[f+hang]?tex[f+hang].t:new THREE.CanvasTexture(cv);t.image=cv;t.anisotropy=4;t.needsUpdate=true;tex[f+hang]={key,t};return t;}
  // Tuch in „Metern“: hängend 1,05 × 1,3 ab Querholz (y 3,05) – wehend 1,5 × 1,0 ab Schaft
  function tuchGeo(hang){const g=new THREE.PlaneGeometry(1,1,hang?8:14,hang?10:8);g.translate(.5,-.5,0);return g;}
  const WELLE=hang=>hang?`vec3 transformed=vec3((uv.x-.5)*1.08,3.05+position.y*1.32,.05);
      float v=1.0-uv.y,ph=vPh+uT*2.6;float a=sin(uv.x*7.0+ph-v*2.0),b=sin(v*5.0-ph*1.3+uv.x*2.0);transformed.z+=v*(a*.085+b*.07)+v*v*.16*sin(ph*.7);transformed.x+=v*v*.07*sin(ph*.9);`
    :`vec3 transformed=vec3(position.x*1.55+.04,3.3+position.y*1.0,0.0);
      float u=uv.x,ph=vPh+uT*5.0;transformed.z+=u*(.2*sin(u*8.0-ph+uv.y*1.5)+.07*sin(u*15.0-ph*1.6));transformed.y-=u*u*(.2+.06*sin(ph*.5));`;
  const NORM=hang=>hang?`float vv=1.0-uv.y,pp=vPh+uT*2.6;float dzx=vv*(.085*7.0*cos(uv.x*7.0+pp-vv*2.0)+.07*2.0*cos(vv*5.0-pp*1.3+uv.x*2.0))/1.08;float dzy=-(.085*sin(uv.x*7.0+pp-vv*2.0)+.07*sin(vv*5.0-pp*1.3+uv.x*2.0)+vv*.35*cos(vv*5.0-pp*1.3+uv.x*2.0))/1.32;`
    :`float uu=uv.x,pp=vPh+uT*5.0;float dzx=(uu*.2*8.0*cos(uu*8.0-pp+uv.y*1.5)+.2*sin(uu*8.0-pp+uv.y*1.5)+uu*.07*15.0*cos(uu*15.0-pp*1.6))/1.55;float dzy=uu*.3*cos(uu*8.0-pp+uv.y*1.5);`;
  function tuchMat(map,hang){const m=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.5,emissive:0x1c1c1c,emissiveMap:map});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=AU_T;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vF;')
      .replace('#include <beginnormal_vertex>','float vPh=instanceMatrix[3].x*37.0+instanceMatrix[3].z*53.0;'+NORM(hang)+'vec3 objectNormal=normalize(vec3(-dzx,-dzy,1.0));vF=clamp(dzx,-1.0,1.0);')
      .replace('#include <begin_vertex>',WELLE(hang));
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vF;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=1.0+vF*0.5;');};
    m.customProgramCacheKey=()=>'tuch'+hang;return m;}
  // Schaft mit Zwingen, vergoldeter Spitze; hängend mit Querholz und zwei Quasten
  function schaftGeo(hang){const h='#4a3420',go='#d3aa52',L=[part(PG.cyl,0,1.65,0,.038,3.3,.038,h),part(PG.cyl,0,.18,0,.052,.36,.052,'#3b3b3e'),part(PG.cyl,0,3.3,0,.06,.09,.06,go),part(PG.sph,0,3.4,0,.085,.085,.085,go),part(PG.cone,0,3.66,0,.085,.44,.04,'#e6c878')];
    if(hang){const q=part(PG.cyl,0,3.07,.02,.03,1.24,.03,h);q.m.multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2));L.push(q);
      for(const s of[-1,1]){L.push(part(PG.sph,s*.64,3.07,.02,.055,.055,.055,go),part(PG.cyl,s*.62,2.82,.02,.012,.46,.012,'#a8823a'),part(PG.cone,s*.62,2.52,.02,.055,.18,.055,go));}}
    else L.push(part(PG.cyl,0,2.3,0,.05,.07,.05,go));return mergeParts(L);}
  const SG={},SM=new THREE.MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x5a4a20,emissive:0x0c0a06}),shS=SCHATTEN.mat(.34,'uniform float uW;varying float vK;void main(){vK=1.0;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position+vec3(normal.x,0.,normal.z)*uW,1.);}',{uW:{value:0}}),shP=SCHATTEN.mat(.3,shS.vertexShader,{uW:{value:.05}});
  // Schatten des Tuchs: feste Fläche in Tuchgröße (ohne Wellen)
  const shT={};const tuchSch=hang=>{const g=new THREE.PlaneGeometry(hang?1.08:1.55,hang?1.32:1,1,1);g.rotateY(hang?1.05:.45);g.translate(hang?0:.8,hang?2.39:2.8,.05);return g;};
  function pool(f,hang){const k=f+'|'+hang;let p=POOL[k];const t=bild(f,hang);if(p)return p;
    const mk=(g,m)=>{const im=new THREE.InstancedMesh(g,m,CAP_);im.frustumCulled=false;im.count=0;G.add(im);return im;};
    SG[hang]=SG[hang]||schaftGeo(hang);shT[hang]=shT[hang]||tuchSch(hang);
    const a=mk(SG[hang],SM),b=mk(tuchGeo(hang),tuchMat(t,hang)),sa=mk(SG[hang],shP),sb=mk(shT[hang],shS);sa.renderOrder=sb.renderOrder=3;
    return POOL[k]={a,b,sa,sb,n:0};}
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3(),SM2=new THREE.Matrix4();
  // Schattenmatrix: entlang der Sonne auf die Hangebene am Fuß der Stange gedrückt
  function aufBoden(e){const d=.06,y0=Math.max(heightAt(e.x,e.z),0),sx=(Math.max(heightAt(e.x+d,e.z),0)-y0)/d,sz=(Math.max(heightAt(e.x,e.z+d),0)-y0)/d,Dx=SCHATTEN.uS.value.x,Dz=SCHATTEN.uS.value.y,nd=Math.max(.3,1-sx*Dx-sz*Dz),
      k=(e.y-sx*e.x-sz*e.z)/nd;return SM2.set(1+Dx*sx/nd,-Dx/nd,Dx*sz/nd,Dx*k, sx/nd,1-1/nd,sz/nd,k+.006, Dz*sx/nd,-Dz/nd,1+Dz*sz/nd,Dz*k, 0,0,0,1).multiply(M);}
  function zeichnen(){for(const k in POOL)POOL[k].n=0;const hang=(S?ep():0)<3;
    for(const L of[heer,stadt])for(const e of L){const p=pool(e.f,hang);if(p.n>=CAP_)continue;M.compose(P.set(e.x,e.y,e.z),Q.setFromAxisAngle(Y,e.ry),Sc.setScalar(e.q));p.a.setMatrixAt(p.n,M);p.b.setMatrixAt(p.n,M);aufBoden(e);p.sa.setMatrixAt(p.n,SM2);p.sb.setMatrixAt(p.n,SM2);p.n++;}
    for(const k in POOL){const p=POOL[k],n=p.n;for(const m of[p.a,p.b,p.sa,p.sb]){m.count=n;m.visible=n>0;}if(n)for(const m of[p.a,p.b,p.sa,p.sb])m.instanceMatrix.needsUpdate=true;}}
  return{G,heer,stadt,zeichnen};})();
const DISCMAT={};for(const f in FACTIONS)DISCMAT[f]=new THREE.MeshBasicMaterial({color:FACTIONS[f].color,transparent:true,opacity:0.5,depthWrite:false});

