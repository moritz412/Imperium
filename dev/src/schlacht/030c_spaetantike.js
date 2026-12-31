/* ========== Spätantike (Epoche 1, ohne eigenen Baustil): Stadtmauer, Kirche, Verfall ==========
   Vorher trugen die Städte der Völkerwanderung runde Türme mit spitzen Schieferkegeln wie im Hochmittelalter (Befund: dev/docs/befund_epoche1_schlacht.md).
   Vorbilder nur in Bauweise: Aurelians- und Theodosiusmauer, gallische Stadtmauern (vorspringende U-Türme, Bruchstein mit Ziegelbändern, Spolien im Sockel);
   persische Mauern aus Lehmziegeln mit halbrunden Türmen, Blendnischen und Stufenzinnen. Nur das Bild: Höhen, Tore und Turmstellen kommen vom Spiel. */
function spaetMauer(A){const{vier,quader,stein,holzf,lin,zf,pers,ost}=A,ZI=lin(164,104,80),MA=lin(226,218,200),DU=[.030,.024,.019],BO=stein.map(v=>v*.72);
  /* U-Turm: gerade Flanken, vorn halbrund. b halbe Breite, v Länge der Flanken vor der Mauerlinie, hin nach hinten */
  const N=8,umriss=(x,b,v,hin,g=0)=>{const P=[[x-b-g,-hin]];for(let i=0;i<=N;i++){const a=Math.PI*(1-i/N);P.push([x+Math.cos(a)*(b+g),v+Math.sin(a)*(b+g)]);}P.push([x+b+g,-hin]);return P;};
  const mantel=(P,y0,y1,zelle,col,k=8.6,unten)=>{const U=unten||P,m=Math.max(1,Math.round((y1-y0)/k));for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u0=(i*.37)%.6,u1=Math.min(1,u0+l/k);
      for(let j=0;j<m;j++){const f=j/m,g=(j+1)/m,L=(a,b,t)=>a+(b-a)*t;vier([L(U[i][0],p[0],f),L(y0,y1,f),L(U[i][1],p[1],f)],[L(U[i+1][0],q[0],f),L(y0,y1,f),L(U[i+1][1],q[1],f)],[L(U[i+1][0],q[0],g),L(y0,y1,g),L(U[i+1][1],q[1],g)],[L(U[i][0],p[0],g),L(y0,y1,g),L(U[i][1],p[1],g)],zelle,col,[u0,0,u1,1]);}}
    const a=P[P.length-1],b=P[0];vier([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],zelle,col);};
  const deckel=(P,y,col)=>{const c=[(P[0][0]+P[P.length-1][0])/2,P[0][1]];for(let i=0;i<P.length-1;i++)vier([c[0],y,c[1]],[P[i][0],y,P[i][1]],[P[i+1][0],y,P[i+1][1]],[P[i+1][0],y,P[i+1][1]],12,col,[.1,.1,.4,.3]);};
  const band=(P,y,h)=>mantel(P,y,y+h,12,ZI.map(v=>v*(.92+zf()*.14)),3.2);
  /* Fenster für Bogenschützen und Geschütze: dunkle Öffnung mit Ziegelbogen, Blickrichtung a (0 = zum Feld) */
  const fenster=(x,z,a,y,b,h)=>{const s=Math.sin(a),c=Math.cos(a),W=(u,yy,o)=>[x+c*u+s*o,yy,z-s*u+c*o],n=5;vier(W(-b/2,y,.05),W(b/2,y,.05),W(b/2,y+h,.05),W(-b/2,y+h,.05),14,DU);
    for(let i=0;i<n;i++){const p=Math.PI*(1-i/n),q=Math.PI*(1-(i+1)/n),R=(w,r,o)=>W(Math.cos(w)*r,y+h+Math.sin(w)*r,o);vier(W(0,y+h,.05),R(q,b/2,.05),R(p,b/2,.05),R(p,b/2,.05),14,DU);vier(R(q,b/2,.09),R(q,b/2+.26,.09),R(p,b/2+.26,.09),R(p,b/2,.09),12,pers?BO:ZI,[.1,.1,.2,.2]);}};
  /* Zinnen entlang eines Umrisses */
  const kranz=(P,y)=>{for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/1.7));for(let k=0;k<n;k++){if(l<1.8&&i%2)continue;const t=(k+.5)/n,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(pers){quader(x,y,z,1.0,y+.7,.8,12,12,12,stein);quader(x,y+.7,z,.5,y+1.25,.6,12,12,12,stein);}else{quader(x,y,z,.95,y+1.35,.8,12,12,12,stein);quader(x,y+1.3,z,1.1,y+1.45,.95,12,12,12,ZI);}}}
    for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(Math.abs(q[0]-p[0])<.2)quader(m[0],y,m[1],.6,y+.5,l,12,12,12,stein);}};
  const turmBau=(x,b,v,hin,h,top)=>{const F=umriss(x,b,v,hin,.45),P=umriss(x,b,v,hin),T=umriss(x,b*(pers?.93:.985),v,hin);
    mantel(F,-2,.7,12,BO,5);if(pers){mantel(T,.7,top,12,stein,6,P);
      for(const a of[-.95,-.32,.32,.95]){const X=x+Math.sin(a)*b*.975,Z=v+Math.cos(a)*b*.975,s=Math.sin(a),c=Math.cos(a),w=.34;vier([X-c*w+s*.06,h*.34,Z+s*w+c*.06],[X+c*w+s*.06,h*.34,Z-s*w+c*.06],[X+c*w+s*.02,top-1.7,Z-s*w+c*.02],[X-c*w+s*.02,top-1.7,Z+s*w+c*.02],12,stein.map(q=>q*.42),[.2,.2,.25,.6]);}}   // hohe schmale Blendnischen
    else{mantel(P,.7,top,12,stein,6);for(const y of[h*.27,h*.55,h*.86])band(umriss(x,b,v,hin,.05),y,.42);band(umriss(x,b,v,hin,.10),top-.35,.35);}
    for(const a of[-.9,0,.9])fenster(x+Math.sin(a)*b,v+Math.cos(a)*b,a,h*.62,.62,1.0);
    if(top-h>2.4)for(const a of[-.9,0,.9])fenster(x+Math.sin(a)*b,v+Math.cos(a)*b,a,h+.9,.85,1.1);
    for(const s of[-1,1])if(v>1)fenster(x+s*b,v*.4,s*Math.PI/2,h*.62,.6,1);
    deckel(T,top-.02,holzf.map(q=>q*.8));kranz(T.map(p=>[x+(p[0]-x)*.9,p[1]>v?v+(p[1]-v)*.9:p[1]]),top-.05);};
  const wehr=(x0,x1,y,mz)=>{const n=Math.max(1,Math.round((x1-x0)/2.5)),s=(x1-x0)/n;quader((x0+x1)/2,y-.05,mz,x1-x0,y+.45,.7,12,12,12,stein,6);for(let k=0;k<n;k++){const x=x0+(k+.5)*s;if(pers){quader(x,y+.45,mz,s*.62,y+.95,.66,12,12,12,stein);quader(x,y+.95,mz,s*.32,y+1.4,.5,12,12,12,stein);}else{quader(x,y+.45,mz,s*.6,y+1.4,.7,12,12,12,stein);quader(x,y+1.36,mz,s*.6+.14,y+1.5,.86,12,12,12,ZI);}}};
  return{wehr,
    wand(L,h){quader(0,-2,0,L,h,2.8,12,12,12,stein,8.6);quader(0,-2,.35,L+.1,1.1,3.2,12,12,12,BO,5);
      if(pers){const n=Math.max(3,Math.round(L/2.6));for(let k=0;k<n;k++){const x=-L/2+(k+.5)*L/n;vier([x-.3,h*.3,1.43],[x+.3,h*.3,1.43],[x+.3,h-1.1,1.43],[x-.3,h-1.1,1.43],12,stein.map(v=>v*.45),[.2,.2,.24,.6]);}quader(0,h-.6,.2,L,h-.35,3.1,12,12,12,stein.map(v=>v*1.06));}
      else{for(const y of[h*.27,h*.55,h*.86]){const c=ZI.map(v=>v*(.9+zf()*.16)),n=Math.max(1,Math.round(L/3.2));for(let k=0;k<n;k++){const a=-L/2+k*L/n,b=a+L/n;for(const s of[1,-1])s>0?vier([a,y,1.44],[b,y,1.44],[b,y+.42,1.44],[a,y+.42,1.44],12,c):vier([b,y,-1.44],[a,y,-1.44],[a,y+.42,-1.44],[b,y+.42,-1.44],12,c);}}
        for(let k=0;k<4;k++){const x=(zf()-.5)*(L-2),y=.1+zf()*.8,b=.7+zf()*1.1,g=zf()<.5;quader(x,y,1.95,b,y+.45+zf()*.35,.12,g?0:12,12,12,g?MA:stein.map(v=>v*1.22));}   // Spolien: helle Werksteine alter Bauten im Sockel
        quader(0,h-.12,.25,L,h,3.4,12,12,12,ZI);}
      wehr(-L/2,L/2,h,1.35);},
    turm(h){turmBau(0,3.3,2.2,1.6,h,h+(ost?5.6:4.4));},
    flanke(x,h){turmBau(x,3.0,2.8,1.6,h,h+(ost?6.6:5.4));},
    /* Tor: Pfeiler und Ziegelbogen vor den Flügeln, die Öffnung bleibt so breit wie die Regel */
    durchfahrt(){const y0=2.45,r=2.62,z=2.05,n=10,c=pers?stein:ZI;for(const u of[-1,1])quader(u*3.05,-2,1.5,.9,y0,1.1,12,12,12,stein,3);
      for(let i=0;i<n;i++){const p=Math.PI*(1-i/n),q=Math.PI*(1-(i+1)/n),R=(w,k)=>[Math.cos(w)*k,y0+Math.sin(w)*k,z];
        const a=R(p,r+.42),b=R(q,r+.42);vier([a[0],a[1],z-.02],[b[0],b[1],z-.02],[b[0],5.5,z-.02],[a[0],5.5,z-.02],12,stein,[.1,.1,.2,.4]);vier(R(p,r),R(q,r),R(q,r+.42),R(p,r+.42),12,c.map(v=>v*(i%2?1:.88)),[.1,.1,.2,.2]);
        vier([Math.cos(q)*r,y0+Math.sin(q)*r,z],[Math.cos(p)*r,y0+Math.sin(p)*r,z],[Math.cos(p)*r,y0+Math.sin(p)*r,z-1.1],[Math.cos(q)*r,y0+Math.sin(q)*r,z-1.1],12,c.map(v=>v*.6),[.1,.1,.2,.2]);}
      quader(0,5.4,1.55,7,5.75,1.2,12,12,12,c);},
    torhaus(h){for(const x of[-2,0,2])fenster(x,1.72,0,5.95,.8,.75);wehr(-3.3,3.3,h+1.4,1.3);}};}
/* ---------- Kirche und Ruinen für HAUSAN.stadt (tempel -> Basilika, tempel2 -> Tempelruine, dazu dachlose Häuser) ---------- */
function spaetBauten(bau){const X=HAUSAN.helfer,K=HAUS.kit,{kasten,wo,zw,rohr,mal,q4}=K,{ringsum,wandF,fernRing,flaeche,grat,saeule,sattelDach,giebelfeld,reihe,quad,STEIN,MARMOR}=X,ZIE=[.90,.80,.72];
  /* frühchristliche Basilika: hohes Mittelschiff mit Fensterreihe, niedrige Seitenschiffe, Vorhalle, Apsis. Ohne Turm, ohne Zeichen */
  const basilika=o=>{const D=X.det(),oz=Object.assign({},o,{wand:'fachwand',putz:ZIE}),so={h:.9,c:o.sockel},l=15,zm=-.6,b=5.6,sb=3,h1=8.4,h2=4;
    wo(0,0,zm,0,()=>{if(D===2){fernRing(b,l,0,h1,oz,null);for(const s of[-1,1])wo(s*(b+sb)/2,0,0,0,()=>fernRing(sb,l,0,h2,oz,so));}
      else{ringsum(b,l,(L,i)=>wandF(L,0,h1,i%2?reihe(L,6.2,6,.8,1.3):[[L/2-.55,5.6,1.1,1.7,'f']],oz,null));
        for(const s of[-1,1])wo(s*(b+sb)/2,0,0,0,()=>ringsum(sb,l,(L,i)=>wandF(L,0,h2,(s>0?i===1:i===3)?reihe(L,1.9,5,.6,1.0):[],oz,so)));}
      for(const s of[-1,1]){const x0=s*(b/2-.05),x1=s*(b/2+sb+.35),z=l/2+.3;s>0?flaeche([x1,h2-.1,z],[x1,h2-.1,-z],[x0,h2+1.5,-z],[x0,h2+1.5,z],o):flaeche([x1,h2-.1,-z],[x1,h2-.1,z],[x0,h2+1.5,z],[x0,h2+1.5,-z],o);}
      sattelDach(b+.5,l+.7,h1,1.7,o);for(const s of[-1,1])giebelfeld(b,h1,1.6,s*l/2,STEIN,o);
      wo(0,0,-l/2,0,()=>{rohr('fachwand',2.3,2.3,5.2,D===2?8:14,ZIE);wo(0,5.2,0,0,()=>rohr('ziegel',2.6,.1,1.3,D===2?8:14,o.dach));});});
    /* Vorhalle auf Säulen aus alten Tempeln */
    const zf=zm+l/2,w=b+2*sb;kasten('stein',-w/2-.2,0,zf,w/2+.2,.3,zf+3.2,mal(STEIN,.85),'u');const n=D===2?3:6;for(let i=0;i<n;i++)saeule(-w/2+.5+i*(w-1)/(n-1),.3,zf+2.6,2.7,.24,o);
    kasten('stein',-w/2,3,zf+2.3,w/2,3.4,zf+2.9,MARMOR);flaeche([-w/2-.2,3.35,zf+3.2],[w/2+.2,3.35,zf+3.2],[w/2+.2,4.5,zf-.1],[-w/2-.2,4.5,zf-.1],o);};
  /* Tempelruine: Podium, Säulenstümpfe, zwei Säulen mit Gebälkrest, umgestürzte Trommeln */
  const ruine=o=>{const D=X.det(),w=7.6,d=12.4,ph=1.4;kasten('stein',-w/2,0,-d/2,w/2,ph,d/2-2.4,mal(STEIN,.82),'u');for(let i=0;i<4;i++)kasten('stein',-w*.32,0,d/2-2.4+i*.6,w*.32,ph*(4-i)/5,d/2-1.8+i*.6,mal(STEIN,.75),'uh');
    const H=[4.4,4.4,1.3,3,.8,2.1,3.7,.6,1.7,2.6];let k=0;for(const z of[d/2-3,d/2-5.6,-d/2+3.6,-d/2+1.1])for(const x of[-w/2+.7,z>d/2-4?-1.1:null,z>d/2-4?1.1:null,w/2-.7]){if(x==null)continue;const h=H[k++%10];if(h>4)saeule(x,ph,z,h,.34,o);else wo(x,ph,z,0,()=>rohr('stein',.36,.33,h,D===2?6:10,mal(STEIN,.9)));}
    kasten('stein',-w/2+.3,ph+4.4,d/2-3.4,-.7,ph+5,d/2-2.6,mal(MARMOR,.88));
    for(const[x,z,h]of[[-w/2+.9,-d/2+2.3,2.4],[w/2-1.2,-1.2,1.5],[0,-d/2+1,3.1]])kasten('fachwand',x-(z<-d/2+2?1.7:.3),ph,z-.3,x+(z<-d/2+2?1.7:.3),ph+h,z+(z<-d/2+2?.3:1.9),mal(ZIE,.85),'u');
    if(D<2)for(let i=0;i<14;i++){const x=zw(-w/2-1,w/2+1),z=zw(-d/2,d/2),q=zw(.25,.7);kasten('stein',x-q/2,Math.abs(x)<w/2&&z<d/2-2.4?ph:0,z-q/2,x+q/2,(Math.abs(x)<w/2&&z<d/2-2.4?ph:0)+q*.6,z+q*.4,mal(STEIN,zw(.6,.95)),'u');}};
  /* verlassenes Haus: Mauern in wechselnder Höhe, Schutt, kein Dach */
  const verfallen=(o,p)=>{const D=X.det(),w=6.2,d=6;ringsum(w,d,(L,i)=>{const n=D===2?3:6;for(let k=0;k<n;k++){const h=[3.6,2.9,1.6,.9,2.2,3.3,2.7,1.2][(k*3+i*2+p.v)%8];kasten('fachwand',k*L/n,0,-.4,(k+1)*L/n+.01,h,0,mal(ZIE,.72+.05*((k+i)%4)),'u');}});
    kasten('erde',-w/2+.3,0,-d/2+.3,w/2-.3,.18,d/2-.3,[.8,.72,.6],'u');if(D<2)for(let i=0;i<12;i++){const x=zw(-w/2+.6,w/2-.6),z=zw(-d/2+.6,d/2-.6),q=zw(.3,.9);kasten(i%3?'stein':'holz',x-q/2,.1,z-q/2,x+(i%3?q/2:q*1.6),.18+q*(i%3?.5:.15),z+(i%3?q/2:-.2*q),mal(STEIN,zw(.55,.85)),'u');}};
  const E=HAUSAN.BAUTEN[bau];return{tempel:['basilika',12,20,basilika,{}],tempel2:['tempelruine',8,13,ruine,{}],halle:E.halle,verfallen:[[0,verfallen],[3,verfallen]]};}
