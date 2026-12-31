/* ================= BAUWERKE (mit den HAUS-Bauteilen) ================= */
const VOLKFARBE={fr:{stein:[1.16,1.09,.92],hell:[1.22,1.15,1.0],quader:[1.28,1.2,1.02],schiefer:[.24,.50,.82],dach:1.12},en:{stein:[.82,.82,.80],hell:[1.0,.98,.94],quader:[1.04,1.01,.95],schiefer:[.34,.50,.66]}};
function burgbau(P,G,opt){
  const W=HAUS.werk,{q4,kasten,balken,rohr,wo,rein,kugel,lin,mal}=W,R=zufall(P.saat+7),hz=P.hoehe;
  const FR=P.volk==='fr',F_=(P.volk&&VOLKFARBE[P.volk])||(P.art&&FARBEN[P.art])||{},STEIN=F_.stein||[1.02,.97,.85],HELL=F_.hell||[1.12,1.06,.92],QUADER=F_.quader||[1.2,1.13,.98],PUTZ=lin(F_.putz||'#d9cfb8'),DN=F_.dach||1,HOLZ=lin('#7d6247'),ALT=lin('#6a5a48'),SCHIEFER=F_.schiefer||[.48,.72,1.02],ZIEGEL=[.90,.80,.74],ALTZIEGEL=[.66,.66,.64],BRAUN=[.76,.64,.56],STROH=[.95,.90,.78];
  const meshes=[];
  /* Flickwerk auf Ziegel (Schicht 3) und Stroh (9): Felder aus alten, bemoosten und neu gedeckten Stücken */
  const wetter=g=>{const p=g.attributes.position,u=g.attributes.aU,c=g.attributes.color,A=c.array;for(let i=0;i<p.count;i+=6){const L=u.getZ(i);if(L!==3&&L!==9)continue;const x=(p.getX(i)+p.getX(i+2))/2,y=(p.getY(i)+p.getY(i+2))/2,z=(p.getZ(i)+p.getZ(i+2))/2,
        gross=W.fb(x*.09+z*.05+70,z*.09+y*.11,61,61,121,3),mittel=W.fb(x*.55+y*.2+90,z*.55-y*.3,97,97,131,2),fx=Math.floor((x+z*.93+.6*W.vn(y*.7,x*.3,31,31,9))/1.5),fy=Math.floor(y/.55),zz=ht(fx,fy,133),
        hell=.62+gross*.75+(ht(Math.floor((x+z)/.45),Math.floor(y/.17),137)-.5)*.26;let f=[hell,hell,hell];
      if(mittel>.56){const k=Math.min(L===9?.45:1,(mittel-.56)*7);f=[f[0]*(1-.38*k),f[1]*(1-.08*k),f[2]*(1-.18*k)];}/* Moos und Flechte */
      else if(gross<.44){f=[f[0]*.86,f[1]*.98,f[2]*1.08];}/* vergraut */
      if(zz>.93)f=[f[0]*1.35,f[1]*1.22,f[2]*1.05];else if(zz<.07)f=[f[0]*.66,f[1]*.66,f[2]*.7];/* ausgebessert */
      for(let v=0;v<6;v++)for(let k=0;k<3;k++){const o=(i+v)*4+k;A[o]=Math.min(255,A[o]*Math.sqrt(f[k]));}}};
  const gruppe=(saat,fn)=>{W.start(saat,0);fn();const m=W.netz();wetter(m.geometry);if(F_.schicht){const u=m.geometry.attributes.aU,A=u.array;for(let i=2;i<A.length;i+=3)if(A[i]===2)A[i]=F_.schicht;}m.castShadow=m.receiveShadow=true;G.add(m);meshes.push(m);return m;};
  const kreuz=(a,b,d)=>[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])];
  /* Viereck, dessen Vorderseite in Richtung n zeigt; uv je Ecke */
  const viereck=(m,p,uv,n,col,ao)=>{const k=kreuz(p[0],p[1],p[3]);let k2=k;if(!(k[0]||k[1]||k[2]))k2=kreuz(p[1],p[2],p[0]);if(k2[0]*n[0]+k2[1]*n[1]+k2[2]*n[2]<0){p=[p[1],p[0],p[3],p[2]];uv=[uv[1],uv[0],uv[3],uv[2]];ao=ao&&[ao[1],ao[0],ao[3],ao[2]];}q4(m,p[0],p[1],p[2],p[3],uv,col,ao);};
  const flaeche=(m,p,n,col,ao,dreh)=>{const s=W.MASS[m],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);const uv=p.map(q=>ay>.75?[q[0]/s,q[2]/s]:dreh?[dreh(q),q[1]/s]:ax>az?[q[2]/s,q[1]/s]:[q[0]/s,q[1]/s]);viereck(m,p,uv,n,col,ao);};
  const flick=(x,y,z)=>(.93+.14*ht(Math.floor(y/2.4),Math.floor((x-z)*.045),91))*(.82+.38*W.fb((x+z*.7)*.011+.3,y*.013,31,31,77,4)+(W.fb((x-z)*.07,y*.05,41,41,5,3)-.5)*.22);
  /* Mauerwerk zwischen zwei Grundrisspunkten: unten dem Gelände folgend, mit Anlauf, fleckig */
  function steinflaeche(a,b,ya0,yb0,ya1,yb1,n,u0,anlauf=0,col=STEIN){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),H=Math.max(ya1-ya0,yb1-yb0);if(H<.02)return;const K=Math.max(1,Math.ceil(H/(F_.band?1.1:2.4))),s=1/2.1,va=typeof anlauf==='number'?[n[0]*anlauf,n[1]*anlauf,n[0]*anlauf,n[1]*anlauf]:anlauf;
    for(let k=0;k<K;k++){const t0=k/K,t1=(k+1)/K,P1=(p,y0,y1,t,o)=>{const f=(1-t)*(1-t);return[p[0]+va[o]*f,lerp(y0,y1,t),p[1]+va[o+1]*f];},A=P1(a,ya0,ya1,t0,0),B=P1(b,yb0,yb1,t0,2),C=P1(b,yb0,yb1,t1,2),D=P1(a,ya0,ya1,t1,0),p=[A,B,C,D];
      const ao=p.map((q,i)=>{const boden=i<2?t0:t1;return flick(q[0],q[1],q[2])*(boden<.01?.72:1);});
      const moos=k===0&&H>3&&anlauf!==0;/* Moos nur am Mauerfuß *//* Bild leicht verzogen, damit sich das Muster nicht sichtbar wiederholt */
      const wz=(q,u)=>[(u+(W.fb(q[0]*.21+q[2]*.17+40,q[1]*.19,31,31,61,2)-.5)*1.0)*s,(q[1]+(W.fb(q[0]*.16-q[2]*.2+40,q[1]*.23,31,31,67,2)-.5)*.7)*s];
      const bd=F_.band&&Math.floor((A[1]+D[1])/2/1.1)%4===0?F_.band:col;viereck('stein',p,[wz(A,u0),wz(B,u0+L),wz(C,u0+L),wz(D,u0)],[n[0],0,n[1]],moos?[bd[0]*.88,bd[1]*.95,bd[2]*.82]:bd,ao);}}
  const decke=(p,col=STEIN,m='stein')=>flaeche(m,p,[0,1,0],col);
  /* Zinne 0,9 breit; mit Scharte: Spalt von 9 cm, außen abgefast */
  function zinne(mit,c){if(!mit){kasten('stein',-.45,0,-.5,.45,.86,0,c,'u');return;}for(const s of[-1,1]){const A=s*.45,I=s*.045,F=s*.13,x0=Math.min(A,F),x1=Math.max(A,F);kasten('stein',x0,0,-.5,x1,.86,0,c,'u');kasten('stein',Math.min(F,I),0,-.5,Math.max(F,I),.86,-.14,mal(c,.62),'u');kasten('stein',Math.min(F,I),0,-.14,Math.max(F,I),.16,0,c,'u');kasten('stein',Math.min(F,I),.72,-.14,Math.max(F,I),.86,0,c,'u');}}
  /* ---- Mauern ---- */
  const mauerNormal=(rg,m)=>{const dx=m.nach[0]-m.von[0],dz=m.nach[1]-m.von[1],L=Math.hypot(dx,dz);let nx=dz/L,nz=-dx/L;if(drin(m.von[0]+dx/2+nx*1.5,m.von[1]+dz/2+nz*1.5,rg.umriss)){nx=-nx;nz=-nz;}return[nx,nz,dx/L,dz/L,L];};
  function mauer(rg,m,vorher,nachher){
    const[nx,nz,ux,uz,L]=mauerNormal(rg,m),d=m.dicke/2,y=m.oben;
    /* Gehrung an den Ecken */
    const ecke=(p,nb,seite)=>{if(!nb)return[p[0]+nx*seite,p[1]+nz*seite];const[ax,az]=mauerNormal(rg,nb),k=1+ax*nx+az*nz;if(k<.35)return[p[0]+nx*seite,p[1]+nz*seite];return[p[0]+(nx+ax)/k*seite,p[1]+(nz+az)/k*seite];};
    const o0=ecke(m.von,vorher,d),o1=ecke(m.nach,nachher,d),i0=ecke(m.von,vorher,-d),i1=ecke(m.nach,nachher,-d),PT=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
    /* Lücken für Tore */
    const lue=P.tore.filter(t=>t.mauer===m.id).map(t=>{const s=(t.x-m.von[0])*ux+(t.z-m.von[1])*uz;return[(s-t.b/2+.5)/L,(s+t.b/2-.5)/L];});
    const N=Math.ceil(L/1.7),T=[];for(let i=0;i<=N;i++)T.push(i/N);for(const l of lue)T.push(...l);const S=[...new Set(T.filter(t=>t>=0&&t<=1))].sort((a,b)=>a-b);
    const unten=t=>{const a=PT(o0,o1,t),b=PT(i0,i1,t);return Math.min(hz(a[0],a[1]),hz(a[0]+nx*.7,a[1]+nz*.7),hz(b[0],b[1]),hz((a[0]+b[0])/2,(a[1]+b[1])/2))-.8;};
    for(let k=0;k<S.length-1;k++){const t0=S[k],t1=S[k+1];if(t1-t0<.002||lue.some(l=>(t0+t1)/2>l[0]&&(t0+t1)/2<l[1]))continue;
      const A=PT(o0,o1,t0),B=PT(o0,o1,t1),C=PT(i1===null?i0:i0,i1,t1),D=PT(i0,i1,t0),u0=unten(t0),u1=unten(t1);
      {const g0=[(o0[0]-i0[0])/m.dicke,(o0[1]-i0[1])/m.dicke],g1=[(o1[0]-i1[0])/m.dicke,(o1[1]-i1[1])/m.dicke],ga=PT(g0,g1,t0),gb=PT(g0,g1,t1),ka=Math.min(.9,(y-u0)*.06),kb=Math.min(.9,(y-u1)*.06);steinflaeche(A,B,u0,u1,y+1,y+1,[nx,nz],t0*L,[ga[0]*ka,ga[1]*ka,gb[0]*kb,gb[1]*kb]);}
      steinflaeche(D,C,u0,u1,y,y,[-nx,-nz],t0*L,0,mal(STEIN,.95));
      const E=PT([o0[0]-nx*.5,o0[1]-nz*.5],[o1[0]-nx*.5,o1[1]-nz*.5],t0),F=PT([o0[0]-nx*.5,o0[1]-nz*.5],[o1[0]-nx*.5,o1[1]-nz*.5],t1);
      decke([[E[0],y,E[1]],[F[0],y,F[1]],[C[0],y,C[1]],[D[0],y,D[1]]],mal(STEIN,.9));
      steinflaeche(E,F,y,y,y+1,y+1,[-nx,-nz],t0*L);decke([[A[0],y+1,A[1]],[B[0],y+1,B[1]],[F[0],y+1,F[1]],[E[0],y+1,E[1]]],QUADER);
      /* Stirnseiten an Lücken und Enden */
      for(const[t,s,uu]of[[t0,-1,u0],[t1,1,u1]])if(t<.001||t>.999||lue.some(l=>Math.abs(l[0]-t)<.001||Math.abs(l[1]-t)<.001)){const a=PT(o0,o1,t),b=PT(i0,i1,t);steinflaeche(a,b,uu,uu,y+1,y+1,[ux*s,uz*s],0);}
    }
    const frei=s=>!lue.some(l=>s/L>l[0]-.4/L&&s/L<l[1]+.4/L),ry=Math.atan2(nx,nz),ex=nz,ez=-nx,vz=Math.sign(ex*ux+ez*uz)||1;
    const O=s=>PT(o0,o1,s/L),I=s=>PT(i0,i1,s/L);
    /* Zinnen: 0,9 breit und hoch, Lücke 0,6 */
    const n=Math.max(1,Math.floor((L-.4)/1.5)),rest=L-n*1.5+.6;
    for(let i=0;i<n;i++){const s=rest/2+i*1.5+.45;if(!frei(s))continue;const p=O(s);wo(p[0],y+1,p[1],ry,()=>{const c=mal(STEIN,flick(p[0],y,p[1])*1.03);zinne(i%3===1,c);kasten('stein',-.5,.86,-.55,.5,.96,.05,mal(QUADER,.95),'u');});}
    /* Wehrgang aus Holz: Bohlen kragen nach innen aus */
    const br=m.art==='zwinger'?.55:.75;
    for(let s=.2;s<L-.3;s+=1.9){const e=Math.min(L-.2,s+1.88);if(!frei(s)||!frei(e))continue;const a=I(s),b=I(e),a2=[a[0]-nx*br,a[1]-nz*br],b2=[b[0]-nx*br,b[1]-nz*br],c=mal(ALT,W.zw(.85,1.15));
      decke([[a[0],y+.02,a[1]],[b[0],y+.02,b[1]],[b2[0],y+.02,b2[1]],[a2[0],y+.02,a2[1]]],c,'holz');
      viereck('holz',[[a2[0],y-.14,a2[1]],[b2[0],y-.14,b2[1]],[b2[0],y+.02,b2[1]],[a2[0],y+.02,a2[1]]],[[0,0],[1.7,0],[1.7,.15],[0,.15]],[-nx,0,-nz],mal(c,.8));
      viereck('holz',[[a[0],y-.14,a[1]],[b[0],y-.14,b[1]],[b2[0],y-.14,b2[1]],[a2[0],y-.14,a2[1]]],[[0,0],[1.7,0],[1.7,.7],[0,.7]],[0,-1,0],mal(c,.5));
      wo(a[0],y,a[1],ry,()=>{kasten('holz',-.08,-.3,-br,.08,-.12,.1,mal(HOLZ,.9));rein(new THREE.Matrix4().makeRotationX(Math.atan2(br*.85,.95)).setPosition(0,-1.15,0),()=>kasten('holz',-.06,0,-.06,.06,Math.hypot(br*.85,.95),.06,mal(HOLZ,.8)));
        kasten('holz',-.05,0,-br,.05,1.0,-br+.1,HOLZ,'u');});
      balken3([a2[0]-nx*-.05,y+1.0,a2[1]-nz*-.05],[b2[0]-nx*-.05,y+1.0,b2[1]-nz*-.05],.09,HOLZ);}
    /* Gedeckter Wehrgang: Pfosten und Pultdach */
    if(m.gang==='gedeckt'){for(let s=.3;s<L-.3;s+=Math.max(1.8,(L-.6)/Math.round((L-.6)/2.2))){if(!frei(s))continue;const a=I(s),o=O(s);wo(a[0]-nx*br,y,a[1]-nz*br,ry,()=>kasten('holz',-.08,0,0,.08,2.35,.16,HOLZ,'u'));wo(o[0]-nx*.3,y+1,o[1]-nz*.3,ry,()=>kasten('holz',-.07,0,-.07,.07,1.75,.07,HOLZ,'u'));}
      const K=Math.ceil(L/2.4);for(let k=0;k<K;k++){const s0=L*k/K,s1=L*(k+1)/K;if(!frei(s0)||!frei(s1))continue;const o=O(s0),p=O(s1),q=I(s1),r=I(s0),a=[o[0]+nx*.35,y+2.95,o[1]+nz*.35],b=[p[0]+nx*.35,y+2.95,p[1]+nz*.35],c=[q[0]-nx*(br+.35),y+2.25,q[1]-nz*(br+.35)],e=[r[0]-nx*(br+.35),y+2.25,r[1]-nz*(br+.35)];dachfeld(a,b,c,e,m.art==='schild'?SCHIEFER:rg.id==='kern'?ALTZIEGEL:BRAUN,s0);
        balken3([o[0],y+2.72,o[1]],[r[0]-nx*br,y+2.25,r[1]-nz*br],.12,HOLZ);}}
  }
  /* Balken frei im Raum */
  function balken3(a,b,d,col,m='holz'){const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();if(l<.01)return;const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),v.normalize());rein(new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(a[0],a[1],a[2]),()=>kasten(m,0,-d/2,-d/2,l,d/2,d/2,col));}
  /* Dachfläche zwischen Traufe c,e (unten) und First a,b (oben) in Ziegelreihen */
  function dachfeld(a,b,c,e,col,u0=0,mt='ziegel'){const l=Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2]),Rn=Math.max(1,Math.round(l/.34)),n=kreuz(e,c,a);if(n[1]<0){n[0]*=-1;n[1]*=-1;n[2]*=-1;}const ln=Math.hypot(...n),nn=n.map(v=>v/ln),breit=(x,y)=>Math.hypot(x[0]-y[0],x[2]-y[2]),sv=mt==='stroh'?1/2.2:1/1.14,su=mt==='stroh'?1/2.2:1/2.1;
    for(let r=0;r<Rn;r++){const t0=r/Rn,t1=(r+1)/Rn,h=mt==='stroh'?.05:.035,M=(p,q,t,k)=>[lerp(p[0],q[0],t)+nn[0]*k,lerp(p[1],q[1],t)+nn[1]*k,lerp(p[2],q[2],t)+nn[2]*k],p0=M(e,a,t0,h),p1=M(c,b,t0,h),p2=M(c,b,Math.min(1,t1+.015),0),p3=M(e,a,Math.min(1,t1+.015),0),w0=breit(p0,p1),w1=breit(p3,p2),v0=(t0*l)*sv,v1=(t1*l)*sv,uo=u0*su+ht(r,Math.round(u0*3),9),m0=(w0-w1)/2;
      const k=.9+.2*ht(r,7,Math.round(u0)),K=Math.max(1,Math.ceil(Math.max(w0,w1)/1.1)),I=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];for(let j=0;j<K;j++){const s0=j/K,s1=(j+1)/K;viereck(mt,[I(p0,p1,s0),I(p0,p1,s1),I(p3,p2,s1),I(p3,p2,s0)],[[uo+w0*su*s0,v0],[uo+w0*su*s1,v0],[uo+(m0+w1*s1)*su,v1],[uo+(m0+w1*s0)*su,v1]],nn,mal(col,k));}
      const q0=M(e,a,t0,0),q1=M(c,b,t0,0);viereck(mt,[q0,q1,p1,p0],[[uo,v0],[uo+w0*su,v0],[uo+w0*su,v0+.02],[uo,v0+.02]],[e[0]-a[0],e[1]-a[1],e[2]-a[2]],mal(col,.45));}
    viereck('holz',[e,c,b,a].map(p=>[p[0],p[1]-.09,p[2]]),[[0,0],[3,0],[3,3],[0,3]],[-nn[0],-nn[1],-nn[2]],mal(ALT,.6));}
  /* Walm- oder Pyramidendach über w×d, Mitte im Ursprung */
  function walm(x,y,z,w,d,h,col,ry=0,ueb=.45){wo(x,y,z,ry,()=>{const a=w/2+ueb,b=d/2+ueb,f=Math.max(0,(w-d)/2),g=Math.max(0,(d-w)/2),F=[[-f,h,-g],[f,h,-g],[f,h,g],[-f,h,g]],E=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b]];
    dachfeld(F[3],F[2],E[2],E[3],col,1);dachfeld(F[1],F[0],E[0],E[1],col,2);dachfeld(F[2],F[1],E[1],E[2],col,3);dachfeld(F[0],F[3],E[3],E[0],col,4);
    for(let i=0;i<4;i++)balken3([E[i][0],.05,E[i][2]],[F[i][0],F[i][1]+.05,F[i][2]],.2,mal(col,.62),'ziegel');if(f||g)balken3([F[0][0],h+.06,F[0][2]],[F[2][0],h+.06,F[2][2]],.24,mal(col,.6),'ziegel');
    if(!f&&!g){kasten('glas',-.04,h,-.04,.04,h+1.1,.04,[2,1.9,1.6]);kugel('putz',0,h+.35,0,.16,lin('#8a7440'));}});}
  /* ---- Wand mit echten Öffnungen: lokal x=0..w, y=0..h, Front z=0 nach +z ---- */
  function wand(w,h,oe,m,col,y0=0){const X=[0,w],Y=[y0,h];for(const o of oe){X.push(o.x,o.x+o.b);Y.push(o.y,o.y+o.h);}for(let x=2.6;x<w-.4;x+=2.6)X.push(x);for(let y=2.4;y<h-.4;y+=2.4)Y.push(y);
    const U=a=>[...new Set(a.map(v=>+v.toFixed(3)))].sort((p,q)=>p-q),xs=U(X),ys=U(Y),s=W.MASS[m],uo=R(0,1);
    for(let i=0;i<xs.length-1;i++)for(let k=0;k<ys.length-1;k++){const a=xs[i],b=xs[i+1],c=ys[k],d=ys[k+1],mx=(a+b)/2,my=(c+d)/2;if(a<0||b>w||c<y0||d>h||oe.some(o=>mx>o.x&&mx<o.x+o.b&&my>o.y&&my<o.y+o.h))continue;
      const ao=[[a,c],[b,c],[b,d],[a,d]].map(([x,y])=>(m==='stein'?.84+.3*W.fb((x+uo*30)*.03,y*.05,31,31,9,3):.92+.14*W.fb((x+uo*30)*.04,y*.06,31,31,11,3))*(y<.5?.8:1)*(y>h-.35?.82:1));
      q4(m,[a,c,0],[b,c,0],[b,d,0],[a,d,0],[[a/s+uo,c/s],[b/s+uo,c/s],[b/s+uo,d/s],[a/s+uo,d/s]],col,ao);}
    for(const o of oe)oeffnung(o,m,col);}
  /* Schießscharte im Loch x..x+b: außen abgefaste Gewände, dann ein 10 cm schmaler Schacht ins Dunkle */
  function scharte(o,m,col){const{x,y,b,h}=o,mx=x+b/2,i=.05,f=.12,t=.7,a=[[x,y],[x+b,y],[x+b,y+h],[x,y+h]],c=[[mx-i,y+f],[mx+i,y+f],[mx+i,y+h-f],[mx-i,y+h-f]],N=[[0,1,.7],[-1,0,.7],[0,-1,.7],[1,0,.7]];
    for(let k=0;k<4;k++){const p=a[k],q=a[(k+1)%4],u=c[(k+1)%4],v=c[k];viereck('stein',[[p[0],p[1],0],[q[0],q[1],0],[u[0],u[1],-.17],[v[0],v[1],-.17]],[[k*.3,0],[k*.3+.3,0],[k*.3+.3,.09],[k*.3,.09]],N[k],mal(HELL,k===2?.7:.92));
      viereck(m,[[v[0],v[1],-.17],[u[0],u[1],-.17],[u[0],u[1],-t],[v[0],v[1],-t]],[[0,0],[.1,0],[.1,.25],[0,.25]],[N[k][0],N[k][1],0],mal(col,.3));}
    kasten('glas',mx-i,y+f,-t-.02,mx+i,y+h-f,-t,[.35,.33,.3],'hlrou');}
  const SCHARTE=(cx,y,h=1.0)=>({x:cx-.17,y,b:.34,h,art:'schlitz',rund:0});
  function oeffnung(o,m,col){if(o.art==='gang')return;/* Durchfahrt: nur das Loch, Bogen und Gewölbe baut torgang (bis v475 wurde sie weggefiltert, jedes Burgtor sah zugemauert aus) */if(o.art==='schlitz')return scharte(o,m,col);const{x,y,b,h}=o,t=o.tief||.45,r=b/2,bogen=o.rund!==0,ym=y+h-r,N=8;
    /* Laibung */
    const lq=(p,n)=>viereck(m,p,[[0,0],[.2,0],[.2,.5],[0,.5]],n,mal(col,.62));
    lq([[x,y,0],[x,y,-t],[x,y+h,-t],[x,y+h,0]],[1,0,0]);lq([[x+b,y,0],[x+b,y,-t],[x+b,y+h,-t],[x+b,y+h,0]],[-1,0,0]);lq([[x,y+h,0],[x+b,y+h,0],[x+b,y+h,-t],[x,y+h,-t]],[0,-1,0]);lq([[x,y,0],[x+b,y,0],[x+b,y,-t],[x,y,-t]],[0,1,0]);
    if(o.art==='tuer'||o.art==='tor'){const c=mal(HOLZ,.9);if(o.offen){for(const[px,s]of[[x,1],[x+b,-1]])wo(px,y,-t,s*1.25,()=>{for(let i=0;i<4;i++)kasten('holz',s>0?i*r/4:-(i+1)*r/4,.03,-.08,s>0?(i+1)*r/4-.01:-i*r/4-.01,h-r*.5,0,mal(c,W.zw(.8,1.15)));});}
      else{for(let i=0;i<b/.19;i++)kasten('holz',x+i*.19,y,-t,Math.min(x+b,x+i*.19+.182),y+h,-t+.05,mal(c,W.zw(.8,1.15)),'hu');for(const q of[.18,.7])kasten('glas',x+.05,y+h*q,-t+.05,x+b*.85,y+h*q+.07,-t+.065,[1.3,1.2,1.1],'h');}}
    else kasten('glas',x,y,-t-.02,x+b,y+h,-t,[1,1.05,1.15],'hlrou');
    if(bogen){/* Zwickel füllen und Keilsteine setzen */
      const pt=(i,rr=r)=>{const a=Math.PI*(1-i/N);return[x+r+Math.cos(a)*rr,ym+Math.sin(a)*rr];};
      for(let i=0;i<N;i++){const a=pt(i),c=pt(i+1);q4(m,[a[0],a[1],.0015],[c[0],c[1],.0015],[c[0],y+h,.0015],[a[0],y+h,.0015],[[a[0]/2.1,a[1]/2.1],[c[0]/2.1,c[1]/2.1],[c[0]/2.1,(y+h)/2.1],[a[0]/2.1,(y+h)/2.1]],col);
        const p=pt(i,r-.02),q=pt(i+1,r-.02),e=pt(i+1,r+.22),f=pt(i,r+.22);q4('stein',[p[0],p[1],.05],[q[0],q[1],.05],[e[0],e[1],.05],[f[0],f[1],.05],[[i*.13,0],[i*.13+.12,0],[i*.13+.12,.1],[i*.13,.1]],mal(HELL,.9+.18*ht(i,3,Math.round(x*7))));}
      for(const px of[x-.2,x+b])kasten('stein',px,y,-.02,px+.2,ym,.05,mal(HELL,.95),'h');}
    else{kasten('stein',x-.14,y+h,-.04,x+b+.14,y+h+.2,.05,HELL,'h');for(const px of[x-.12,x+b])kasten('stein',px,y,-.02,px+.12,y+h,.04,HELL,'h');}
    if(o.art==='fen'||o.art==='bi'){kasten('stein',x-.2,y-.15,-.05,x+b+.2,y,.11,HELL,'h');if(o.art==='bi'){rein(new THREE.Matrix4().makeTranslation(x+r,y,-.1),()=>{rohr('stein',.075,.065,h-r*.9,8,HELL,1);kasten('stein',-.13,h-r-.08,-.08,.13,h-r+.08,.08,HELL);});kasten('holz',x,y+h-r*.9,-t+.03,x+b,y+h-r*.9+.05,-t+.08,HOLZ,'h');}
      else{kasten('holz',x+r-.025,y,-t,x+r+.025,y+h,-t+.05,HOLZ,'hou');kasten('holz',x,y+h*.55,-t,x+b,y+h*.55+.05,-t+.05,HOLZ,'hlr');}}
    if(o.art==='tuer')kasten('stein',x-.2,y-.14,-.1,x+b+.2,y,.3,mal(QUADER,.85));}
  /* Vier Seiten eines Baus um den Ursprung: 0 Front(+z), 1 rechts(+x), 2 hinten, 3 links */
  function seiten(b,t,fn){[[-b/2,t/2,0,b],[b/2,t/2,Math.PI/2,t],[b/2,-t/2,Math.PI,b],[-b/2,-t/2,-Math.PI/2,t]].forEach(([x,z,ry,w],i)=>wo(x,0,z,ry,()=>fn(i,w)));}
  const welt=(g,a,c)=>[g.x+Math.cos(g.ry)*a+Math.sin(g.ry)*c,g.z-Math.sin(g.ry)*a+Math.cos(g.ry)*c];
  function sockel(g,col=STEIN){let lo=g.boden;for(const a of[-1,0,1])for(const c of[-1,0,1]){const p=welt(g,a*g.b/2,c*g.t/2);lo=Math.min(lo,hz(p[0],p[1]));}lo=lo-g.boden-.7;seiten(g.b+.24,g.t+.24,(i,w)=>q4('stein',[0,lo,0],[w,lo,0],[w,.35,0],[0,.35,0],W.UV('stein',w,.35-lo),mal(col,.78)));seiten(g.b+.24,g.t+.24,(i,w)=>q4('stein',[0,.35,0],[w,.35,0],[w-.12,.35,-.12],[.12,.35,-.12],W.UV('stein',w,.12),col));}
  /* Ecken aus großen Quadern */
  function quader(b,t,y0,y1){for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let y=y0,i=0;while(y<y1-.1){const h=Math.min(y1-y,.38+.16*ht(i,sx+3*sz+9,4)),l=i%2?.95:.55,q=i%2?.55:.95;kasten('stein',sx<0?-b/2-.06:b/2-l,y+.015,sz<0?-t/2-.06:t/2-q,sx<0?-b/2+l:b/2+.06,y+h-.015,sz<0?-t/2+q:t/2+.06,mal(QUADER,.86+.26*ht(i,sx*5+sz,8)),'u');y+=h;i++;}}}
  function zinnenkranz(b,t,y){seiten(b,t,(i,w)=>{kasten('stein',0,y-.3,-.02,w,y,.14,mal(QUADER,.9),'h');q4('stein',[0,y,0],[w,y,0],[w,y+1,0],[0,y+1,0],W.UV('stein',w,1),STEIN);q4('stein',[w-.45,y,-.45],[.45,y,-.45],[.45,y+1,-.45],[w-.45,y+1,-.45],W.UV('stein',w,1),mal(STEIN,.9));q4('stein',[0,y+1,0],[w,y+1,0],[w-.45,y+1,-.45],[.45,y+1,-.45],W.UV('stein',w,.45),QUADER);
    const n=Math.max(2,Math.floor((w-.9)/1.5)+1),g=(w-n*.9)/(n-1);for(let k=0;k<n;k++){const x=k*(.9+g);kasten('stein',x,y+1,-.45,x+.9,y+1.86,0,mal(STEIN,.92+.2*ht(k,i,6)),'u');kasten('stein',x-.04,y+1.86,-.5,x+.94,y+1.96,.05,QUADER,'u');}});}
  /* ---- Türme ---- */
  function eckturm(t){const b=t.b,y1=t.hoehe,berg=t.id==='bergfried';let lo=t.boden;for(const a of[-1,0,1])for(const c of[-1,0,1])lo=Math.min(lo,hz(t.x+a*b/2,t.z+c*t.t/2));
    wo(t.x,t.boden,t.z,0,()=>{const u=lo-t.boden-.8;
      seiten(b,t.t,(i,w)=>{const oe=[];if(berg){/* lokal: Seite 3 = Westen */
            if(i===3){oe.push({x:t.t/2+4.2-.5,y:t.eingang,b:1,h:2.05,art:'tuer',tief:.9});oe.push(SCHARTE((w/2-.1)+.11,19,1.05));}
            else{oe.push(SCHARTE((w/2-.1+(i-1)*1.3)+.11,13.5,1.1),SCHARTE((w/2-.1-(i-1)*1.1)+.11,18.5,1.1),{x:w/2-.55,y:y1-4,b:1.1,h:1.5,art:'bi'});}}
          else oe.push(SCHARTE((w/2-.1)+.11,y1*.4,1.1),SCHARTE((w/2-.1)+.11,y1-2.8,1.1));
          wand(w,y1,oe,'stein',STEIN,0);
          /* Anlauf am Fuß, folgt dem Fels */
          q4('stein',[-.5,u,.5],[w+.5,u,.5],[w,0,0],[0,0,0],W.UV('stein',w,-u),mal(STEIN,.82));});
      quader(b,t.t,0,y1-.3);
      if(t.dach==='walm'){kasten('stein',-b/2-.12,y1-.2,-t.t/2-.12,b/2+.12,y1+.05,t.t/2+.12,QUADER);walm(0,y1+.05,0,b,t.t,b*.72,ALTZIEGEL);}
      else{kasten('holz',-b/2+.4,y1-.08,-t.t/2+.4,b/2-.4,y1,t.t/2-.4,ALT,'u');zinnenkranz(b+.1,t.t+.1,y1);
        /* Aufsatz mit Turmhelm, rundum Platz auf der Wehrplatte */
        const a=b-3.6;if(berg)seiten(a,a,(i,w)=>{wo(0,y1,0,0,()=>wand(w,2.5,i===3?[{x:w/2-.5,y:0,b:1,h:2,art:'tuer',rund:1,tief:.3}]:[{x:w/2-.35,y:1,b:.7,h:.9,art:'fen'}],'stein',HELL));});if(berg)walm(0,y1+2.5,0,a,a,6.8,SCHIEFER);}});
    if(berg)holztreppe(t);}
  /* Holztreppe zum Hocheingang an der Westseite: zwei Läufe, Stufe 18/25 cm */
  function holztreppe(t){const x0=t.x-t.b/2,z=t.z,y=t.boden,H=t.eingang,c=mal(HOLZ,1.0);
    const lauf=(xa,za,zb,ya,yb)=>{const n=Math.round((yb-ya)/.178);for(let i=0;i<n;i++){const zz=lerp(za,zb,i/n),z2=lerp(za,zb,(i+1)/n),h=y+ya+(yb-ya)*(i+1)/n;kasten('holz',xa,h-.06,Math.min(zz,z2)-.01,xa+1.1,h,Math.max(zz,z2)+.01,mal(c,W.zw(.8,1.15)));}
        for(const x of[xa-.06,xa+1.16]){balken3([x,y+ya-.05,za],[x,y+yb-.05,zb],.16,HOLZ);balken3([x,y+ya+1.0,za],[x,y+yb+1.0,zb],.09,c);for(let k=0;k<=5;k++){const zz=lerp(za,zb,k/5),h=y+lerp(ya,yb,k/5);balken3([x,h,zz],[x,h+1.0,zz],.08,HOLZ);}}};
    const podest=(xa,xb,za,zb,h)=>{for(let x=xa;x<xb-.05;x+=.22)kasten('holz',x,y+h-.07,za,Math.min(xb,x+.21),y+h,zb,mal(c,W.zw(.8,1.15)));
      for(const px of[xa+.08,(xa+xb)/2,xb-.08])for(const pz of[za+.08,zb-.08]){if(px>x0-.4)continue;kasten('holz',px-.09,hz(px,pz)-.3,pz-.09,px+.09,y+h,pz+.09,HOLZ);}
      balken3([xa,y+h-.2,za],[xb,y+h-.2,za],.16,HOLZ);balken3([xa,y+h-.2,zb],[xb,y+h-.2,zb],.16,HOLZ);balken3([xa,y+h+1,za],[xa,y+h+1,zb],.09,c);for(const pz of[za,(za+zb)/2,zb])balken3([xa,y+h,pz],[xa,y+h+1,pz],.08,HOLZ);
      for(const pz of[za+.08,zb-.08])balken3([xa+.1,y+h-2,pz],[xa+1.4,y+h-.25,pz],.12,HOLZ);};
    lauf(x0-2.5,z+3.4,z-3.6,0,H/2);podest(x0-2.55,x0,z-5.1,z-3.6,H/2);lauf(x0-1.3,z-3.6,z+3.4,H/2,H);podest(x0-1.6,x0,z+3.4,z+5.2,H);
    for(const zz of[z-.1])for(const px of[x0-2.5,x0-1.4])kasten('holz',px-.08,y-.3,zz-.08,px+.08,y+H*.25+(px>x0-2?H*.5:0),zz+.08,HOLZ);
    balken3([x0-1.6,y+H+2.5,z+3.3],[x0,y+H+3.1,z+3.3],.12,HOLZ);balken3([x0-1.6,y+H+2.5,z+5.2],[x0,y+H+3.1,z+5.2],.12,HOLZ);for(const pz of[z+3.4,z+5.15])balken3([x0-1.55,y+H,pz],[x0-1.55,y+H+2.5,pz],.11,HOLZ);dachfeld([x0,y+H+3.2,z+3.15],[x0,y+H+3.2,z+5.4],[x0-1.85,y+H+2.5,z+5.4],[x0-1.85,y+H+2.5,z+3.15],ZIEGEL,3);}
  function rundturm(t){const N=t.ecken||13,y1=t.boden+t.hoehe,rad=i=>t.r*(.95+.1*ht(i%N,Math.round(t.x),12)),pt=(i,k=1)=>{const a=i/N*6.2832;return[t.x+Math.sin(a)*rad(i)*k,t.z+Math.cos(a)*rad(i)*k];};
    const fuss=i=>{const p=pt(i,1.1);return Math.min(hz(p[0],p[1]),t.boden)-.8;};
    for(let i=0;i<N;i++){const a=pt(i),b=pt(i+1),am=(i+.5)/N*6.2832,n=[Math.sin(am),Math.cos(am)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const ry=Math.atan2(n[0],n[1]),mit=i%3===1&&!drin(m[0]+n[0],m[1]+n[1],P.hoefe[0].umriss),ys=t.boden+t.hoehe*.3;
      const strahl=k=>{const q=pt(k),l=Math.hypot(q[0]-t.x,q[1]-t.z),w=Math.min(.8,(y1-fuss(k%N))*.055);return[(q[0]-t.x)/l*w,(q[1]-t.z)/l*w];},an=[...strahl(i),...strahl(i+1)];
      steinflaeche(a,b,fuss(i),fuss(i+1),ys,ys,n,i*L,an);
      if(mit)wo(m[0],t.boden,m[1],ry,()=>wo(-L/2,0,0,0,()=>wand(L,t.hoehe,[.45,.74].map(f=>SCHARTE(L/2,t.hoehe*f,1.1)),'stein',STEIN,t.hoehe*.3)));
      else steinflaeche(a,b,ys,ys,y1,y1,n,i*L);
      decke([[a[0],y1-.02,a[1]],[b[0],y1-.02,b[1]],[t.x,y1-.02,t.z],[t.x,y1-.02,t.z]],mal(STEIN,.8));
      const vor=FR&&t.dach==='kegel'?.42:0;if(vor)wo(m[0],y1,m[1],ry,()=>{for(const q of[-L/4,L/4]){kasten('stein',q-.13,-.66,-.08,q+.13,-.25,vor,mal(QUADER,.82),'h');kasten('stein',q-.13,-1.05,-.08,q+.13,-.66,vor*.5,mal(QUADER,.75),'h');}kasten('glas',-L/2,-.2,.12,L/2,-.17,vor,[.25,.22,.2],'o');kasten('stein',-L/2-.08,-.25,0,L/2+.08,0,vor+.06,QUADER,'h');});
      wo(m[0]+n[0]*vor,y1,m[1]+n[1]*vor,ry,()=>{kasten('stein',-L/2,-.25,-.1,L/2,0,.14,mal(QUADER,.9),'h');
        if(t.dach==='kegel'){if(i%2){for(const q of[-1,1]){kasten('stein',Math.min(q*L/2,q*.14),0,-.5,Math.max(q*L/2,q*.14),1.1,0,STEIN,'u');kasten('stein',Math.min(q*.14,q*.05),0,-.5,Math.max(q*.14,q*.05),1.1,-.15,mal(STEIN,.6),'u');}kasten('stein',-.14,0,-.15,.14,.25,0,STEIN,'u');kasten('stein',-.14,.95,-.5,.14,1.1,0,STEIN,'u');}else kasten('stein',-L/2,0,-.5,L/2,1.1,0,STEIN,'u');}
        else{kasten('stein',-L/2,0,-.45,L/2,1,0,STEIN,'u');kasten('stein',-.42,1,-.45,.42,1.86,0,mal(STEIN,1.05),'u');kasten('stein',-.47,1.86,-.5,.47,1.96,.05,QUADER,'u');}});
      if(t.dach==='kegel'){const K_=FR?1.13+.45/t.r:1.13,S=[t.x,y1+1.1+t.r*(FR?2.35:1.75),t.z],p=pt(i,K_),q=pt(i+1,K_),ym=y1+1.05,v=pt(i,.82),w=pt(i+1,.82),h=ym+t.r*.45;
        dachfeld([v[0],h,v[1]],[w[0],h,w[1]],[q[0],ym,q[1]],[p[0],ym,p[1]],SCHIEFER,i*1.3);dachfeld(S,S,[w[0],h,w[1]],[v[0],h,v[1]],SCHIEFER,i*1.3);}}
    if(t.dach==='kegel'){const hs=t.r*(FR?2.35:1.75);kasten('glas',t.x-.04,y1+1+hs,t.z-.04,t.x+.04,y1+2.4+hs,t.z+.04,[2,1.9,1.6]);kugel('putz',t.x,y1+1.5+hs,t.z,.18,lin('#8a7440'));}}
  /* Großes Torhaus als letzte Zuflucht (Ringburg): breiter Saalbau, zwei halbrunde Türme zum Hof */
  function torhalle(t){const b=t.b,d=t.t,h=t.hoehe;let lo=t.boden;for(const a of[-1,0,1])for(const c of[-1,0,1])lo=Math.min(lo,hz(t.x+a*b/2,t.z+c*d/2));
    wo(t.x,t.boden,t.z,0,()=>{const u=lo-t.boden-.8;seiten(b,d,(i,w)=>{const oe=[];if(i===1){oe.push({x:w/2-1.1,y:.1,b:2.2,h:3.4,art:'tuer',tief:.9});for(const x of[2.2,5.2,w-5.9,w-2.9])oe.push({x,y:5.2,b:.7,h:2.2,art:'fen'},{x,y:h-3.6,b:.7,h:1.7,art:'fen'});}
          else{for(let x=2;x<w-2;x+=3.4)oe.push(SCHARTE(x,4.5,1.2),{x,y:h-3.6,b:.65,h:1.4,art:'fen'});}
          wand(w,h,oe,'stein',STEIN,0);q4('stein',[-.4,u,.4],[w+.4,u,.4],[w,0,0],[0,0,0],W.UV('stein',w,-u),mal(STEIN,.82));kasten('stein',-.05,4.3,-.02,w+.05,4.55,.1,QUADER,'h');});
      quader(b,d,0,h-.3);kasten('holz',-b/2+.4,h-.08,-d/2+.4,b/2-.4,h,d/2-.4,ALT,'u');zinnenkranz(b+.1,d+.1,h);});
    if(t.ecken)for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])rundturm({x:t.x+a*(b/2-(P.volk?.8:0)),z:t.z+c*(d/2-(P.volk?.8:0)),r:1.7,ecken:9,boden:t.boden,hoehe:h+2.2,dach:'zinnen'});else for(const s of[-1,1])rundturm({x:t.x+b/2-.6,z:t.z+s*d*.36,r:2.9,boden:t.boden,hoehe:h+2.6,dach:'zinnen'});}
  /* Donjon: glatter Wohnturm mit halbrund wirkenden Strebepfeilern (Kern und Vorlage), Stockwerke nur an den kleinen Rundbogenfenstern ablesbar */
  function donjon(t){const b=t.b,d=t.t,h=t.hoehe;let lo=t.boden;for(const a of[-1,0,1])for(const c of[-1,0,1])lo=Math.min(lo,hz(t.x+a*b/2,t.z+c*d/2));
    wo(t.x,t.boden,t.z,0,()=>{const u=lo-t.boden-.8;seiten(b,d,(i,w)=>{const n=w>20?5:3,g=w/(n-1),oe=[],hp=h*.86;
        for(let k=0;k<n-1;k++){const m=(k+.5)*g;if(i===1&&k===2)oe.push({x:m-.8,y:t.eingang,b:1.6,h:2.9,art:'tuer',tief:.7});else oe.push(SCHARTE(m,5,1.2));
          for(const[y,q]of[[12,.8],[19,1],[26,1]])oe.push({x:m-q/2,y:y+.5*ht(k,i,14),b:q,h:q*2.1,art:'fen'});}
        wand(w,h,oe,'stein',STEIN,0);q4('stein',[-.7,u,.7],[w+.7,u,.7],[w,0,0],[0,0,0],W.UV('stein',w,-u),mal(STEIN,.82));
        for(let k=0;k<n;k++){const x=k*g,e=k===0||k===n-1?1.5:.95,x0=Math.max(-.02,x-e),x1=Math.min(w+.02,x+e);
          kasten('stein',x0,u,-.02,x1,hp,.55,mal(STEIN,1.03),'u');if(k&&k<n-1)kasten('stein',x-.5,u,.5,x+.5,hp-1.4,1.0,mal(STEIN,1.06),'u');
          q4('stein',[x0,hp,.55],[x1,hp,.55],[x1,hp+1.3,0],[x0,hp+1.3,0],W.UV('stein',x1-x0,1.4),QUADER);}
        for(const y of[10.6,17.6,24.6])kasten('stein',0,y,-.02,w,y+.22,.12,QUADER,'h');});
      quader(b,d,hp_(h),h-.3);kasten('holz',-b/2+.4,h-.08,-d/2+.4,b/2-.4,h,d/2-.4,ALT,'u');zinnenkranz(b+.1,d+.1,h);
      /* Holztreppe zum Hocheingang */
      const z=-(2.5/4-.5)*d;for(let i=0,n=20;i<n;i++)kasten('holz',b/2+.6,t.eingang*(i+1)/n-.1,z+1+(n-i)*.27,b/2+1.9,t.eingang*(i+1)/n,z+1.3+(n-i)*.27,mal(HOLZ,.9+.2*ht(i,2,5)));
      kasten('holz',b/2,t.eingang-.12,z-1.1,b/2+1.9,t.eingang,z+1.3,HOLZ);for(const[x,q]of[[1.75,-1],[1.75,1.1],[.7,-1],[.7,1.1]])kasten('holz',b/2+x-.1,-.4,z+q-.1,b/2+x+.1,t.eingang,z+q+.1,HOLZ);});}
  const hp_=h=>h*.86+1.2;
  /* Wassergräben und Uferbefestigung der weiteren Bauweisen */
  function rand_(){const g=P.bogen;if(!g)return;const L=g.nach[0]-g.von[0],b=g.breite/2,y=g.y,z=g.von[1];
    decke([[g.von[0],y,z-b],[g.nach[0],y,z-b],[g.nach[0],y,z+b],[g.von[0],y,z+b]],QUADER);
    for(const s of[-1,1]){const zz=z+s*b,n=10,bo=i=>y-1.2-5.2*(1-Math.sin(Math.PI*i/n));
      for(let i=0;i<n;i++){const x0=g.von[0]+L*i/n,x1=g.von[0]+L*(i+1)/n;steinflaeche([x0,zz],[x1,zz],bo(i),bo(i+1),y+1,y+1,[0,s],i*L/n);
        if(s<0)viereck('stein',[[x0,bo(i),z-b],[x1,bo(i+1),z-b],[x1,bo(i+1),z+b],[x0,bo(i),z+b]],[[0,0],[.4,0],[.4,1.4],[0,1.4]],[0,-1,0],mal(STEIN,.6));}
      for(let x=g.von[0]+.3;x<g.nach[0]-.8;x+=1.5)kasten('stein',x,y+1,zz-.25,x+.9,y+1.8,zz+.25,STEIN,'u');}}
  /* ---- Torhäuser ---- */
  function torhaus(g){const b=g.b,t=g.t,w=g.breite,h=g.durch,H=g.hoch,r=w/2,ym=h-r;let lo=g.boden;for(const a of[-1,0,1])for(const c of[-1,0,1]){const p=welt({x:g.x,z:g.z,ry:g.ry},a*b/2,c*t/2);lo=Math.min(lo,hz(p[0],p[1]));}
    wo(g.x,g.boden,g.z,g.ry,()=>{const u=lo-g.boden-.8,x0=b/2-r,aussen=i=>i===0||i===2;
      seiten(b,t,(i,sw)=>{q4('stein',[-.3,u,.3],[aussen(i)?x0:sw+.3,u,.3],[aussen(i)?x0:sw,0,0],[0,0,0],W.UV('stein',sw,-u),mal(STEIN,.8));
        if(aussen(i)){q4('stein',[sw-x0,u,.3],[sw+.3,u,.3],[sw,0,0],[sw-x0,0,0],W.UV('stein',x0,-u),mal(STEIN,.8));
          wand(sw,H,[{x:x0,y:0,b:w,h,art:'gang',tief:.001},SCHARTE((x0*.45)+.11,H*.62,1.1),SCHARTE((sw-x0*.45-.2)+.11,H*.62,1.1),{x:sw/2-.4,y:H-2.5,b:.8,h:1.1,art:'fen'}],'stein',STEIN);}
        else wand(sw,H,[SCHARTE((sw/2-.1)+.11,H*.55,1.1),{x:sw/2-.35,y:H-2.4,b:.7,h:1,art:'fen'}],'stein',STEIN);});
      quader(b,t,0,H-.3);kasten('stein',-b/2-.16,H-.22,-t/2-.16,b/2+.16,H+.05,t/2+.16,QUADER);if(g.dach==='zinnen')zinnenkranz(b+.1,t+.1,H+.05);else walm(0,H+.05,0,b,t,Math.min(b,t)*.62,g.id==='tor3'?SCHIEFER:g.id==='tor2'?ALTZIEGEL:ZIEGEL);
      if(FR){/* Pechnasen über dem Tor und Kettenarme der Zugbrücke */for(let x=-b/2+.4;x<b/2-.3;x+=.95){kasten('stein',x-.16,H-1.15,t/2,x+.16,H-.25,t/2+.5,mal(QUADER,.82),'h');}kasten('stein',-b/2,H-.25,t/2,b/2,H+1.0,t/2+.55,STEIN);
        if(g.zugbruecke)for(const s of[-1,1]){balken3([s*(r-.25),h+1.5,t/2-.3],[s*(r-.25),h+2.1,t/2+3.1],.24,HOLZ);balken3([s*(r-.25),h+2.05,t/2+3.0],[s*(r-.25),.3,t/2+3.3],.07,[1.3,1.2,1.1],'glas');}}
      /* Fundament unter der Durchfahrt und Boden */
      for(const s of[-1,1])q4('stein',[-s*r,u,s*t/2],[s*r,u,s*t/2],[s*r,.02,s*t/2],[-s*r,.02,s*t/2],W.UV('stein',w,-u),mal(STEIN,.85));
      decke([[-r,.03,-t/2],[r,.03,-t/2],[r,.03,t/2],[-r,.03,t/2]],[.75,.70,.62],'pflaster');
    });
    wo(g.x,g.boden,g.z,g.ry,()=>torgang(g));}
  /* Die Frontwände haben die Durchfahrt ausgespart: Gang mit Rundbogen */
  /* Torflügel; auf = Öffnungswinkel (0 = zu) */
  function fluegel(g,auf){const t=g.t,r=g.breite/2,ym=g.durch-r;
    
    for(const s of[-1,1])wo(s*(r-.06),0,t/2-1.1,s*auf,()=>{const br=r-.08;for(let i=0;i<6;i++){const a=i*br/6;kasten('holz',s>0?-(a+br/6-.01):a,.05,-.09,s>0?-a:a+br/6-.01,ym+Math.sin(Math.acos(klemm(1-(a+.1)/r,-1,1)))*r*.9,0,mal(HOLZ,W.zw(.75,1.1)));}for(const y of[.4,ym*.8])kasten('glas',s>0?-br:0,y,0,s>0?0:br,y+.09,.02,[1.5,1.4,1.3]);});}
  /* Fallgatter; in der Schlacht gehört es zum Tor und verschwindet, wenn das Tor zerschlagen wird */
  function gatter(g){const t=g.t,w=g.breite,h=g.durch,r=w/2,ym=h-r;
    for(let x=-r+.2;x<r;x+=.32){kasten('holz',x,ym+.15,t/2-.55,x+.09,h+.2,t/2-.45,mal(ALT,.8),'u');kasten('glas',x+.02,ym+.02,t/2-.54,x+.07,ym+.16,t/2-.46,[2,1.9,1.7]);}
    for(const y of[ym+.45,h-.45])kasten('holz',-r,y,t/2-.54,r,y+.09,t/2-.46,mal(ALT,.8));}
  function torgang(g){const t=g.t,w=g.breite,h=g.durch,r=w/2,ym=h-r,N=10,arc=i=>{const a=Math.PI*(1-i/N);return[Math.cos(a)*r,ym+Math.sin(a)*r];};
    for(const s of[-1,1])viereck('stein',[[s*r,0,-t/2],[s*r,0,t/2],[s*r,ym,t/2],[s*r,ym,-t/2]],W.UV('stein',t,ym),[-s,0,0],mal(STEIN,.6));
    for(let i=0;i<N;i++){const a=arc(i),c=arc(i+1);viereck('stein',[[a[0],a[1],t/2],[c[0],c[1],t/2],[c[0],c[1],-t/2],[a[0],a[1],-t/2]],[[0,i*.22],[0,i*.22+.22],[t/2.1,i*.22+.22],[t/2.1,i*.22]],[-(a[0]+c[0])/2,ym-(a[1]+c[1])/2,0],mal(STEIN,.5));}
    for(const s of[1,-1]){const z=s*t/2;for(let i=0;i<N;i++){const a=arc(i),c=arc(i+1);viereck('stein',[[a[0],a[1],z],[c[0],c[1],z],[c[0],h,z],[a[0],h,z]],[[a[0]/2.1,a[1]/2.1],[c[0]/2.1,c[1]/2.1],[c[0]/2.1,h/2.1],[a[0]/2.1,h/2.1]],[0,0,s],STEIN);
        const o=(p,k)=>[p[0]*k,ym+(p[1]-ym)*k,z+s*.06];viereck('stein',[o(a,.99),o(c,.99),o(c,1.3),o(a,1.3)],[[i*.17,0],[i*.17+.16,0],[i*.17+.16,.2],[i*.17,.2]],[0,0,s],mal(HELL,.86+.25*ht(i,s+2,3)));}
      for(const x of[-r-.42,r])kasten('stein',x,0,Math.min(z,z+s*.07),x+.42,ym,Math.max(z,z+s*.07),mal(HELL,.92));}
    if(!opt.schlacht)fluegel(g,1.45);
    if(!opt.schlacht)gatter(g);
    /* Wappen */
    kasten('stein',-.5,h+.5,t/2,.5,h+1.55,t/2+.08,HELL);kasten('putz',-.34,h+.82,t/2+.08,.34,h+1.42,t/2+.11,lin('#7c2a22'));kasten('putz',-.18,h+.64,t/2+.08,.18,h+.82,t/2+.11,lin('#7c2a22'));kasten('putz',-.07,h+.72,t/2+.11,.07,h+1.38,t/2+.13,lin('#c6a24e'));}
  /* ---- Brücke und Zugbrücke über den Halsgraben ---- */
  function bruecke(){const br=P.bruecke,a=br.von,b=br.nach,L=Math.hypot(b[0]-a[0],b[2]-a[2]),g=P.art||P.stufe===2?P.tore[0]:P.tore[P.tore.length-1];
    wo(a[0],a[1],a[2],Math.atan2(b[0]-a[0],b[2]-a[2]),()=>{});
    const ux=(b[0]-a[0])/L,uz=(b[2]-a[2])/L,at=(s,q,y)=>[a[0]+ux*s-uz*q,(lerp(a[1],b[1],s/L))+y,a[2]+uz*s+ux*q],B=br.breite/2;
    for(let s=.15;s<L+.4;s+=.27){const c=mal(ALT,W.zw(.8,1.3));balken3(at(s,-B,-.05),at(s,B,-.05+R(-.012,.012)),.1,c);if(s<br.zugbruecke){balken3(at(s+.12,-B,-.04),at(s+.12,B,-.04),.09,c);}else balken3(at(s+.13,-B,-.05),at(s+.13,B,-.05),.1,c);}
    for(const q of[-B+.2,0,B-.2])balken3(at(.1,q,-.3),at(L+.3,q,-.3),.28,mal(HOLZ,.8));
    for(const q of[-B+.05,B-.05]){balken3(at(br.zugbruecke+.3,q,1.0),at(L,q,1.0),.12,HOLZ);for(let s=br.zugbruecke+.3;s<=L+.1;s+=(L-br.zugbruecke-.3)/4)balken3(at(s,q,-.2),at(s,q,1.05),.15,HOLZ);}
    /* Joche auf Steinsockeln */
    for(const s of[br.zugbruecke+.4,L-2.8]){for(const q of[-B+.25,B-.25]){const p=at(s,q,0),f=hz(p[0],p[2]);kasten('stein',p[0]-.45,f-.6,p[2]-.45,p[0]+.45,f+1.1,p[2]+.45,mal(STEIN,.85));balken3([p[0],f+1,p[2]],[p[0],p[1]-.35,p[2]],.34,HOLZ);}
      const f=hz(at(s,0,0)[0],at(s,0,0)[2]),y=lerp(f+1,a[1],.55)-a[1];balken3(at(s,-B+.25,y),at(s,B-.25,-.5),.16,HOLZ);balken3(at(s,B-.25,y),at(s,-B+.25,-.5),.16,HOLZ);}
    /* Schwungruten und Ketten */
    if(br.zugbruecke)for(const q of[-1.15,1.15]){const k=at(br.zugbruecke,q,.05),dr=at(-.1,q,g.durch+1.3),sp=at(br.zugbruecke*.95,q,g.durch+1.3);balken3(at(-1.6,q,g.durch+.95),sp,.24,HOLZ);
      for(let i=0;i<14;i++){const p=(n)=>[lerp(sp[0],k[0],n),lerp(sp[1],k[1],n),lerp(sp[2],k[2],n)];balken3(p(i/14),p((i+.82)/14),i%2?.05:.085,[1.6,1.5,1.4],'glas');}}
    /* Holzstützmauer am Ende */
    const e=at(L+.2,0,0),f=hz(e[0],e[2]);kasten('stein',e[0]-.6,Math.min(f,e[1])-2.5,e[2]-B-.3,e[0]+.5,e[1]-.12,e[2]+B+.3,mal(STEIN,.9));}
  /* ---- Gebäude ---- */
  function giebelfeld(t,h,hf,m,col){/* Dreieck in der Ebene z=0, Breite t */const s=W.MASS[m];q4(m,[0,h,0],[t,h,0],[t/2,h+hf,0],[t/2,h+hf,0],[[0,h/s],[t/s,h/s],[t/2/s,(h+hf)/s],[t/2/s,(h+hf)/s]],col);}
  /* Satteldach, First entlang der langen Seite b */
  function satteldach(b,t,h,st,col,stroh){const hf=t/2*st;rein(new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(b/2-.2,0,t/2),()=>W.dach(t,b-.4,h,st,{dach:col,holz:ALT,stroh},.5));return hf;}
  function kamin(x,y,z,h){kasten('stein',x-.4,y,z-.4,x+.4,y+h,z+.4,mal(STEIN,.95),'u');kasten('stein',x-.48,y+h,z-.48,x+.48,y+h+.16,z+.48,QUADER);kasten('glas',x-.24,y+h+.16,z-.24,x+.24,y+h+.17,z+.24,[.6,.6,.6]);}
  function palas(g){const b=g.b,t=g.t,h=g.traufe,st=1.38*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const oe=[];
      if(i===0){/* Hofseite: Keller, Saalgeschoss mit Biforien, Kammern */
        const e=2.6;oe.push({x:e,y:3.6,b:1.25,h:2.4,art:'tuer',tief:.6});for(let x=5.6;x<w-2.4;x+=3.1)oe.push({x,y:4.3,b:1.5,h:2.0,art:'bi',tief:.5});for(let x=2.2;x<w-2;x+=3.3)oe.push({x:x+(R()<.3?.3:0),y:h-2.6,b:.75,h:1.2,art:'fen'});for(let x=6.5;x<w-2;x+=4.5)oe.push(SCHARTE(x+.17,1.1,.85));}
      else if(i===2){for(let x=3;x<w-2;x+=4.2)oe.push({x,y:4.6,b:.7,h:1.25,art:'fen'},{x:x+1.6,y:h-2.4,b:.6,h:.9,art:'fen'});for(let x=4;x<w-2;x+=6)oe.push(SCHARTE(x+.1,1.6,.9));}
      else{oe.push({x:w/2-.75,y:4.4,b:1.5,h:2,art:'bi'},{x:w*.2,y:h-2.4,b:.7,h:1.1,art:'fen'},{x:w*.8-.7,y:h-2.4,b:.7,h:1.1,art:'fen'});}
      wand(w,h,oe,i===2?'stein':'putz',i===2?STEIN:PUTZ,0);if(i!==2){kasten('stein',0,3.3,-.02,w,3.5,.09,HELL,'h');}kasten('stein',-.05,h-.18,-.02,w+.05,h+.02,.14,HELL,'h');});
    quader(b,t,.35,h-.2);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);for(const dx of[-.55,.15])oeffnung({x:t/2+dx,y:h+1.2,b:.4,h:1.0,art:'fen',tief:.02},'putz',PUTZ);balken3([0,h,.06],[t/2,h+hf,.06],.22,HELL,'stein');balken3([t,h,.06],[t/2,h+hf,.06],.22,HELL,'stein');kasten('stein',t/2-.14,h+hf-.1,-.3,t/2+.14,h+hf+.75,.14,HELL);});
    satteldach(b,t,h,st,SCHIEFER);
    if(DN===1)kamin(-b*.22,h+hf*.35,-t*.22,hf*.85);if(DN===1)kamin(b*.3,h+hf*.55,0,hf*.62);
    /* steinerne Freitreppe zum Saal */
    const x0=-b/2+2.4,n=20,br=1.5;for(let i=0;i<n;i++){const xa=x0+1.45+(n-1-i)*.3,y=3.6*(i+1)/n;kasten('stein',xa,-.4,t/2,xa+.31,y,t/2+br,mal(STEIN,W.zw(.9,1.12)),'uh');kasten('stein',xa-.02,y-.06,t/2,xa+.32,y,t/2+br+.04,QUADER,'h');}
    kasten('stein',x0-.45,-.4,t/2,x0+1.46,3.6,t/2+br+.1,STEIN,'uh');kasten('stein',x0-.5,3.6,t/2,x0+1.5,3.62,t/2+br+.15,QUADER,'u');kasten('stein',x0-.45,3.6,t/2+br-.1,x0+1.46,4.6,t/2+br+.1,STEIN,'u');kasten('stein',x0-.45,3.6,t/2,x0-.25,4.6,t/2+br,STEIN,'u');
    for(let i=0;i<=4;i++){const x=x0+1.46+i*1.46,y=3.6-i*.9;balken3([x,y,t/2+br],[x,y+1,t/2+br],.1,HOLZ);}balken3([x0+1.46,4.6,t/2+br],[x0+7.3,1.0,t/2+br],.12,HOLZ);}
  function kapelle(g){const b=g.b,t=g.t,h=g.traufe,st=1.35*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const oe=[];if(i===0){oe.push({x:1.2,y:.14,b:1.3,h:2.5,art:'tuer',tief:.5});for(let x=3.8;x<w-1.2;x+=2.4)oe.push({x,y:2.4,b:.65,h:2.2,art:'fen'});}else if(i===2){for(let x=1.8;x<w-1;x+=2.8)oe.push({x,y:2.4,b:.65,h:2.2,art:'fen'});}else if(i===3)oe.push({x:w/2-.45,y:3.6,b:.9,h:1.5,art:'fen'});
      if(i===1){kasten('stein',0,h-.18,-.02,w,h,.1,HELL,'h');return wand(w,h,[],'putz',PUTZ);}wand(w,h,oe,'putz',PUTZ);kasten('stein',-.05,h-.18,-.02,w+.05,h+.02,.14,HELL,'h');
      if(i===0||i===2)for(const x of[.35,w*.55,w-.35]){kasten('stein',x-.28,0,0,x+.28,h*.62,.55,mal(STEIN,.95),'uh');q4('stein',[x-.3,h*.62,.58],[x+.3,h*.62,.58],[x+.3,h*.8,0],[x-.3,h*.8,0],W.UV('stein',.6,1),QUADER);}});
    quader(b,t,.35,h-.2);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);balken3([0,h,.05],[t/2,h+hf,.05],.2,HELL,'stein');balken3([t,h,.05],[t/2,h+hf,.05],.2,HELL,'stein');});
    satteldach(b,t,h,st,ZIEGEL);
    /* Apsis im Osten */
    const r=2.4,N=5,H=h-1.2;for(let i=0;i<N;i++){const p=k=>[b/2+Math.sin(k/N*Math.PI)*r,Math.cos(k/N*Math.PI)*r],a=p(i),c=p(i+1),am=(i+.5)/N*Math.PI,n=[Math.sin(am),0,Math.cos(am)];
      flaeche('putz',[[a[0],-1,a[1]],[c[0],-1,c[1]],[c[0],H,c[1]],[a[0],H,a[1]]],n,PUTZ);dachfeld([b/2,H+2,0],[b/2,H+2,0],[c[0]*1.02+Math.sin((i+1)/N*Math.PI)*.2,H-.05,c[1]*1.14],[a[0]*1.02+Math.sin(i/N*Math.PI)*.2,H-.05,a[1]*1.14],ZIEGEL,i);
      if(i>0&&i<4)wo((a[0]+c[0])/2,2.2,(a[1]+c[1])/2,Math.atan2(n[0],n[2]),()=>{kasten('glas',-.22,0,-.05,.22,1.7,.02,[1,1.05,1.3],'h');kasten('stein',-.34,-.15,-.05,.34,0,.1,HELL);for(const x of[-.3,.22])kasten('stein',x,0,-.05,x+.08,1.7,.06,HELL,'h');kasten('stein',-.34,1.7,-.05,.34,1.9,.07,HELL);});}
    /* Dachreiter mit Glocke */
    const rx=-b/2+1.6,y=h+hf-.3;for(const a of[-.55,.55])for(const c of[-.55,.55])kasten('holz',rx+a-.09,y-.5,c-.09,rx+a+.09,y+1.6,c+.09,HOLZ);for(const yy of[.5,1.45]){seitenrahmen(rx,y+yy,.62);}rohr_an(rx,y+.75,0);walm(rx,y+1.6,0,1.3,1.3,2.2,SCHIEFER,0,.25);}
  function seitenrahmen(x,y,a){for(const s of[-a,a]){kasten('holz',x-a,y,s-.07,x+a,y+.14,s+.07,HOLZ);kasten('holz',x+s-.07,y,-a,x+s+.07,y+.14,a,HOLZ);}}
  function rohr_an(x,y,z){wo(x,y,z,0,()=>rohr('glas',.3,.14,.45,10,[3,2.3,1.2],0,.04));}
  function kemenate(g){const b=g.b,t=g.t,h=g.traufe,st=1.3*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const eg=[];if(i===0){eg.push({x:1,y:.14,b:1,h:2.05,art:'tuer',rund:1},{x:3,y:1.1,b:.7,h:.9,art:'fen',rund:0},{x:5.4,y:1.1,b:.7,h:.9,art:'fen',rund:0},{x:w-2.4,y:.14,b:1.1,h:2,art:'tuer',rund:0,offen:1});}else if(i!==2)eg.push({x:w/2-.3,y:1.2,b:.6,h:.8,art:'fen',rund:0});
      wand(w,3,eg,'stein',STEIN);
      /* Obergeschoss: Fachwerk */
      const og=h-3,n=Math.max(2,Math.round(w/1.15)),gw=w/n;kasten('holz',-.06,2.94,-.05,w+.06,3.18,.09,HOLZ,'h');kasten('holz',-.06,h-.18,-.05,w+.06,h+.02,.09,HOLZ,'h');
      for(let k=0;k<n;k++){const x0=k*gw,fen=k%2===1&&i!==2;if(fen)wo(x0,3.18,.0,0,()=>{const o=[{x:(gw-.6)/2,y:.75,b:.6,h:.85,art:'fen',rund:0,tief:.2}];wand(gw,og-.36,o,'putz',PUTZ);});else q4('putz',[x0,3.18,0],[x0+gw,3.18,0],[x0+gw,h-.18,0],[x0,h-.18,0],W.UV('putz',gw,og),mal(PUTZ,W.zw(.9,1.08)));}
      for(let k=0;k<=n;k++){const x=klemm(k*gw,.09,w-.09);kasten('holz',x-.09,3.1,-.03,x+.09,h-.1,.04,mal(HOLZ,W.zw(.85,1.15)),'hou');}
      for(let k=0;k<n;k++)if(k%2===0)balken(k*gw+.1,3.2,(k+1)*gw-.1,h-.2,.15,HOLZ);else balken(k*gw,3.82,(k+1)*gw,3.82,.13,HOLZ);});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);for(const f of[.3,.5,.7])balken(t*f,h,t*f,h+hf*(1-Math.abs(f-.5)*2)-.15,.15,HOLZ);balken(0,h,t/2,h+hf,.18,HOLZ);balken(t,h,t/2,h+hf,.18,HOLZ);balken(t*.22,h+hf*.42,t*.78,h+hf*.42,.14,HOLZ);});
    satteldach(b,t,h,st,BRAUN);kamin(-b*.3,h+hf*.2,-t*.18,hf*1.05);
    wo(-b/2+4,0,t/2+.8,0,()=>{W.scheite(0,0,2.4,.9,0);});W.fass(b/2-.6,t/2+.6,.9);W.fass(b/2-1.3,t/2+.55,.8);}
  function stall(g){const b=g.b,t=g.t,h=g.traufe,st=1.05,hf=t/2*st;sockel(g);
    /* Ständerbau mit Bohlenwänden, Fronttüren als Halbtüren */
    const bohle=(x0,x1,y0,y1,z)=>{for(let x=x0;x<x1-.02;x+=.26)kasten('holz',x,y0,z-.09,Math.min(x1,x+.245),y1,z-.04,mal(lin('#76654f'),W.zw(.75,1.2)),'u');};
    seiten(b,t,(i,w)=>{const n=Math.round(w/2.1),gw=w/n;for(let k=0;k<=n;k++)kasten('holz',klemm(k*gw-.11,0,w-.22),0,-.2,klemm(k*gw+.11,.22,w),h,.02,HOLZ,'u');kasten('holz',0,h-.22,-.2,w,h,.04,HOLZ);
      for(let k=0;k<n;k++){const x0=k*gw+.11,x1=(k+1)*gw-.11;if(i===0&&k%2===1){const m=(x0+x1)/2;kasten('glas',m-.6,.14,-.7,m+.6,2.3,-.68,[.55,.45,.35],'hlrou');bohle(x0,m-.6,.1,h-.2,0);bohle(m+.6,x1,.1,h-.2,0);bohle(m-.6,m+.6,2.3,h-.2,0);bohle(m-.6,m+.6,.14,1.25,0);kasten('holz',m-.6,1.25,-.12,m+.6,1.36,0,HOLZ);}
          else{bohle(x0,x1,.1,h-.2,0);balken(x0,.3,x1,h-.4,.13,HOLZ,-.05,.0);}}
      kasten('holz',0,.02,-.2,w,.2,.03,mal(HOLZ,.8));});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.26){const hh=(1-Math.abs(xx+.13-t/2)/(t/2))*hf;kasten('holz',xx,h,-.08,Math.min(t,xx+.245),h+hh,-.03,mal(lin('#76654f'),W.zw(.75,1.2)),'u');}});
    satteldach(b,t,h,st,STROH,g.id==='stall'&&P.stufe===2?0:1);
    wo(0,0,t/2+.9,0,()=>{kasten('holz',-6,.3,0,-3.6,.75,.55,mal(HOLZ,.8));kasten('glas',-5.9,.72,.06,-3.7,.73,.49,[.9,1.3,1.6]);for(const x of[-5.8,-3.9])kasten('holz',x,0,.05,x+.12,.3,.5,HOLZ);heu(4.6,.2,1.1);W.karren(b/2-1.6,.8,1.9,-.22);});}
  function heu(x,z,r){for(let i=0;i<22;i++){const a=i*2.4,q=r*Math.sqrt(i/22);kugel('stroh',x+Math.cos(a)*q,(1-q/r)*r*.55+.1,z+Math.sin(a)*q,.3+.2*ht(i,2,2),[1.0,.86,.52],.7);}}
  function scheune(g){const b=g.b,t=g.t,h=g.traufe,st=1.15,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{if(i===0){wand(w,h,[{x:w/2-1.6,y:.05,b:3.2,h:3.1,art:'tor',rund:0,tief:.35,offen:1},SCHARTE((1.3)+.11,1.5,0.95),SCHARTE((w-1.6)+.11,1.5,0.95)],'stein',mal(STEIN,.98));kasten('glas',w/2-1.55,.05,-1.6,w/2+1.55,3.1,-1.58,[.45,.35,.25],'hlrou');}else wand(w,h,[SCHARTE((w/2-.12)+.11,1.6,0.95)],'stein',mal(STEIN,.98));});
    quader(b,t,.35,h);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.28){const hh=(1-Math.abs(xx+.14-t/2)/(t/2))*hf;kasten('holz',xx,h,-.08,Math.min(t,xx+.265),h+hh,-.02,mal(lin('#6f604d'),W.zw(.75,1.2)),'u');}});
    satteldach(b,t,h,st,STROH,1);
    wo(0,0,t/2+.8,0,()=>{heu(-4,.4,1.3);for(const[x,z]of[[3,.1],[3.6,.5],[4.2,0],[3.4,1]])W.sack(x,z,.65);W.rad(5.4,.55,-.45,.55,.1);});}
  function schmiede(g){const b=g.b,t=g.t,h=g.traufe;sockel(g);
    seiten(b,t,(i,w)=>{if(i===0){for(const x of[.12,w/2,w-.12])kasten('holz',x-.12,0,-.24,x+.12,h,0,HOLZ,'u');kasten('holz',0,h-.24,-.26,w,h,.02,HOLZ);balken(.2,h-1,1.1,h-.2,.13,HOLZ,-.2,-.06);balken(w-.2,h-1,w-1.1,h-.2,.13,HOLZ,-.2,-.06);}else wand(w,h,i===2?[]:[{x:w/2-.35,y:1.2,b:.7,h:.8,art:'fen',rund:0}],'stein',STEIN);});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.28){const hh=(1-Math.abs(xx+.14-t/2)/(t/2))*t*.45;kasten('holz',xx,h,-.08,Math.min(t,xx+.265),h+hh,-.02,mal(ALT,W.zw(.8,1.2)),'u');}});
    satteldach(b,t,h,.9,ALTZIEGEL);
    /* Esse mit Glut, Amboss, Wassertrog, Kohle */
    kasten('stein',-b/2+.4,0,-t/2+.3,-b/2+2,.9,-t/2+1.5,mal(STEIN,.9),'u');kasten('glas',-b/2+.7,.9,-t/2+.55,-b/2+1.6,.93,-t/2+1.2,[.3,.2,.2]);for(let i=0;i<14;i++)kugel('putz',-b/2+.8+ht(i,1,1)*.7,.95,-t/2+.6+ht(i,2,1)*.5,.06,i%3?[.08,.07,.07]:[2,.55,.08]);
    q4('stein',[-b/2+.4,1.9,-t/2+1.5],[-b/2+2,1.9,-t/2+1.5],[-b/2+1.6,2.9,-t/2+.9],[-b/2+.8,2.9,-t/2+.9],W.UV('stein',1.6,1),mal(STEIN,.8));kamin(-b/2+1.2,2.8,-t/2+.65,3);
    kasten('holz',.2,0,-.3,.65,.55,.15,HOLZ,'u');kasten('glas',.25,.55,-.2,.6,.68,.05,[2,2,2.1]);kasten('glas',.05,.68,-.24,.8,.82,.09,[2.2,2.2,2.3]);kasten('glas',.8,.72,-.15,1.05,.8,0,[2.2,2.2,2.3]);
    kasten('holz',1.3,0,.4,2.5,.55,1,mal(HOLZ,.7),'u');kasten('glas',1.38,.52,.47,2.42,.53,.93,[.8,1.2,1.6]);W.fass(b/2-.4,t/2+.6,.85);for(let i=0;i<5;i++)balken3([-b/2+2.4+i*.18,0,-t/2+.35],[-b/2+2.4+i*.18,1.5,-t/2+.12],.035,[2,1.9,1.8],'glas');}
  function zisterne(g){/* gemauerter Schacht mit Holzdeckel unter Schutzdach */
    rohr('stein',1.45,1.4,.85,14,HELL,1);rohr('stein',1.12,1.12,.85,14,mal(STEIN,.6),1);for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,p=(w,r,y)=>[Math.sin(w)*r,y,Math.cos(w)*r];viereck('stein',[p(a,1.52,.87),p(b,1.52,.87),p(b,1.05,.87),p(a,1.05,.87)],[[0,0],[.3,0],[.3,.2],[0,.2]],[0,1,0],QUADER);}
    for(let x=-1;x<.3;x+=.22)kasten('holz',x,.86,-Math.sqrt(1.1-x*x),x+.21,.92,Math.sqrt(1.1-x*x),mal(HOLZ,W.zw(.8,1.2)));
    for(const x of[-1.8,1.8])for(const z of[-1.8,1.8])kasten('holz',x-.1,-.3,z-.1,x+.1,2.6,z+.1,HOLZ);seitenrahmen(0,2.5,1.85);walm(0,2.65,0,3.8,3.8,1.9,ZIEGEL,0,.4);
    W.korb(1.9,.6,lin('#6b5a3a'),0,.8);}
  function brunnen(g){rohr('stein',1.2,1.15,.9,14,HELL,1);rohr('stein',.9,.9,.9,14,mal(STEIN,.5),1);for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,p=(w,r,y)=>[Math.sin(w)*r,y,Math.cos(w)*r];viereck('stein',[p(a,1.28,.92),p(b,1.28,.92),p(b,.86,.92),p(a,.86,.92)],[[0,0],[.3,0],[.3,.2],[0,.2]],[0,1,0],QUADER);}
    for(const s of[-1,1])kasten('holz',s*1.05-.1,-.2,-.1,s*1.05+.1,2.5,.1,HOLZ);balken3([-1.2,2.05,0],[1.45,2.05,0],.2,HOLZ);balken3([1.45,2.05,0],[1.45,1.65,0],.05,[2,2,2],'glas');balken3([1.45,1.65,0],[1.45,1.65,.3],.05,[2,2,2],'glas');balken3([0,2.0,0],[0,1.2,0],.035,[1.2,1,.7],'stoff');wo(0,.95,0,0,()=>rohr('holz',.16,.19,.3,10,HOLZ,1));walm(0,2.5,0,2.4,1.4,1,ZIEGEL,0,.35);}
  const BAU={palas,kapelle,kemenate,stall,scheune,schmiede,zisterne,brunnen};
  /* Treppe an der Mauerinnenseite, massiv */
  function treppe(tr){const a=tr.von,b=tr.nach,L=Math.hypot(b[0]-a[0],b[2]-a[2]),H=b[1]-a[1],n=Math.max(2,Math.round(H/.2)),ry=Math.atan2(b[0]-a[0],b[2]-a[2]),g=L/n;
    wo(a[0],0,a[2],ry,()=>{for(let i=0;i<n;i++){const zz=i*g,x=Math.sin(ry)*zz+a[0],z=Math.cos(ry)*zz+a[2],y=a[1]+H*(i+1)/n,f=Math.min(hz(x,z),a[1])-.4;kasten('stein',-.55,f,zz,.55,y-.07,zz+g+.01,mal(STEIN,.92+.16*ht(i,4,4)),'u');kasten('stein',-.6,y-.08,zz-.02,.6,y,zz+g+.02,QUADER,'u');}});}
  /* Stützmauern und Brüstung an den Rampen */
  function rampenmauern(){for(const q of P.rampen){if(q.damm)continue;const a=q.von,b=q.nach,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,w=q.breite/2+.25,n=Math.ceil(L/1.2);for(const s of[-1,1])for(let i=0;i<n;i++){const m=(i+.5)/n,x=a[0]+dx*m-uz*w*s,z=a[1]+dz*m+ux*w*s,y=lerp(a[2],b[2],m),aus=P.rohhoehe(a[0]+dx*m-uz*(w+1.3)*s,a[1]+dz*m+ux*(w+1.3)*s),f=Math.min(aus,hz(x,z),y)-.5;if(y-aus<.45||P.tore.some(t=>Math.hypot(t.x-x,t.z-z)<t.b/2+.3))continue;
      wo(x,0,z,Math.atan2(-uz,ux),()=>{const l=L/n/2+.02;kasten('stein',-l,f,-.3,l,y+.3,.3,mal(STEIN,.88+.2*ht(i,s+2,31)),'u');kasten('stein',-l,y+.3,-.34,l,y+.44,.34,QUADER,'u');});}}}
  /* Mensch zum Vergleich: 1,75 m */
  function mensch(x,z,ry,y){wo(x,y==null?hz(x,z):y,z,ry,()=>{const rock=lin(['#6e3a2a','#4f5a44','#6b5a3c','#44505c'][Math.abs(Math.round(x*3+z))%4]),hose=lin('#3d3a34'),haut=lin('#c99573');for(const s of[-.16,.04]){kasten('stoff',s,0,-.07,s+.12,.86,.07,hose);kasten('holz',s-.005,0,-.08,s+.125,.09,.15,mal(HOLZ,.6));}
    wo(0,.76,0,0,()=>rein(new THREE.Matrix4().makeScale(1,1,.66),()=>rohr('stoff',.25,.21,.74,10,rock)));kasten('holz',-.23,1.02,-.16,.23,1.08,.16,mal(HOLZ,.5));
    for(const s of[-1,1]){balken3([s*.23,1.44,0],[s*.33,.86,.02],.1,rock,'stoff');kugel('putz',s*.335,.82,.02,.05,haut);}
    wo(0,1.49,0,0,()=>rohr('putz',.055,.055,.06,8,haut,1));kugel('putz',0,1.625,0,.115,haut,1.08);kugel('stoff',0,1.665,-.012,.12,lin('#4a3524'),.72);});}

  /* ================= Zusammenbau in wenigen Netzen ================= */
  P.ringe.forEach((rg,ri)=>gruppe(100+ri,()=>{const M=rg.mauern;M.forEach((m,i)=>{const vor=M.find(q=>q!==m&&q.nach[0]===m.von[0]&&q.nach[1]===m.von[1]),nach=M.find(q=>q!==m&&q.von[0]===m.nach[0]&&q.von[1]===m.nach[1]);mauer(rg,m,vor,nach);});for(const t of P.treppen)if(t.mauer.startsWith(rg.id+'_'))treppe(t);}));
  gruppe(200,()=>{for(const t of P.tuerme)if(t.id!=='bergfried')(t.form==='rund'?rundturm:eckturm)(t);if(P.art)rand_();});
  gruppe(210,()=>({torhalle,donjon}[P.tuerme[0].form]||eckturm)(P.tuerme[0]));
  gruppe(220,()=>{for(const g of P.tore)torhaus(g);bruecke();rampenmauern();});
  P.bauten.forEach((g,i)=>gruppe(300+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>BAU[g.art](g))));
  /* Die Bauten zu zwei Netzen verschmelzen spart Zeichenaufrufe */
  const bn=meshes.splice(meshes.length-P.bauten.length),zus=new THREE.BufferGeometry();for(const a of['position','normal','aU','color']){const L=bn.map(m=>m.geometry.attributes[a]),n=L.reduce((s,q)=>s+q.array.length,0),A=new L[0].array.constructor(n);let o=0;for(const q of L){A.set(q.array,o);o+=q.array.length;}zus.setAttribute(a,new THREE.BufferAttribute(A,L[0].itemSize,L[0].normalized));}
  for(const m of bn){G.remove(m);m.geometry.dispose();}const bm=new THREE.Mesh(zus,W.mat);bm.castShadow=bm.receiveShadow=true;G.add(bm);
  /* Kleinteile in den Höfen */
  if(!opt.schlacht&&!P.art)gruppe(400,()=>{const Y=(x,z,f)=>wo(x,hz(x,z),z,0,f);
    if(P.stufe===2){Y(20.5,-2.5,()=>{W.korb(0,0,lin('#7f8a3c'),0,.9);});Y(8,4,()=>W.karren(0,0,.5,.2));Y(23,6,()=>{W.kiste(0,0,.7,.55,.3);W.kiste(.1,.05,.55,.45,.8,.55);W.fass(1,.2);W.fass(1.6,-.3,.9);W.sack(-.8,.3);W.sack(-1,-.2,.6,1);});Y(30,-7,()=>W.scheite(0,0,2.6,1.1,-.35));Y(1,-10,()=>{W.fass(0,0);W.fass(.7,.15,.9);});
      for(const[x,z,a]of[[12,-6,1],[13,-5,3],[10,-8,5],[14,3,2],[2,4,4],[19,8,0]])Y(x,z,()=>W.huhn(0,0,a,lin(a%2?'#6b452c':'#c4b79c')));}
    Y(-37,-9,()=>{W.fass(0,0);W.fass(.75,.1);W.kiste(1.6,0,.6,.5,.2);});Y(-23,-9,()=>{W.kiste(0,0,.8,.5,0);W.sack(1,0);W.sack(.8,.5,.6,1);});Y(-38,14,()=>W.scheite(0,0,2.2,1,1.4));Y(-27,3,()=>W.huhn(0,0,2,lin('#8a4a26')));Y(-10,13,()=>{W.fass(0,0);W.fass(0,.8,.9);W.kiste(.1,-1,.6,.5,.4);});
    for(const t of P.tore){const n=t.n,q=[t.x+n[0]*(t.t/2+.6)-n[1]*(t.breite/2+.9),t.z+n[1]*(t.t/2+.6)+n[0]*(t.breite/2+.9)];if(t.id!=='tor1'&&!t.zugbruecke)Y(q[0],q[1],()=>W.fass(0,0,.8));}
    });gruppe(401,()=>{/* Fahne auf dem Bergfried */
    const bf=P.tuerme[0],fahne=(x,y,z,l)=>{kasten('holz',x-.06,y,z-.06,x+.06,y+l,z+.06,ALT);const N=8;for(let i=0;i<N;i++){const p=k=>[x+k/N*2.3,y+l-.05-k/N*.25,z+Math.sin(k*1.1)*.16*k/N],a=p(i),b=p(i+1);q4('stoff',[a[0],a[1]-1.1,a[2]],[b[0],b[1]-1.1,b[2]],[b[0],b[1],b[2]],[a[0],a[1],a[2]],[[i*.2,0],[i*.2+.2,0],[i*.2+.2,.9],[i*.2,.9]],lin(i<3?'#c6a24e':'#7c2a22'));}};
    fahne(bf.x,bf.boden+bf.hoehe+(P.art?0:2.5+6.8),bf.z,P.art?5:3.2);});
  if(opt.schlacht){const Sg=opt.schlacht;Sg.zu=P.tore.map((g,i)=>gruppe(410+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>{fluegel(g,0);for(const y of[1.1,2.1])kasten('holz',-g.breite/2+.1,y,g.t/2-1.35,g.breite/2-.1,y+.2,g.t/2-1.2,mal(HOLZ,.7));gatter(g);})));
    Sg.auf=P.tore.map((g,i)=>{const m=gruppe(420+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>{fluegel(g,1.35);for(let k=0;k<5;k++)rein(new THREE.Matrix4().makeRotationY(R(0,3)).setPosition(R(-1.2,1.2),.06,R(-g.t/2,g.t/2-1)),()=>kasten('holz',-.7,0,-.12,.7,.07,.12,mal(ALT,.8)));gatter(g);}));m.visible=false;return m;});
    /* Leitern an den Sturmstellen: je drei, oben an der Brustwehr angelehnt */
    Sg.leitern=P.sturm.map((q,i)=>{const m=gruppe(430+i,()=>{const n=q.n,tx=-n[1],tz=n[0],fuss=q.hb+1.75,kopf=q.hb+.12;for(const l of[-2.5,0,2.5]){const a=[q.x+n[0]*fuss+tx*l,0,q.z+n[1]*fuss+tz*l];P.mitDamm=true;a[1]=hz(a[0],a[2])-.1;P.mitDamm=false;const b=[q.x+n[0]*kopf+tx*l,q.oben+1.35,q.z+n[1]*kopf+tz*l],H=b[1]-a[1];for(const s of[-.27,.27])balken3([a[0]+tx*s,a[1],a[2]+tz*s],[b[0]+tx*s,b[1],b[2]+tz*s],.09,HOLZ);for(let y=.35;y<H-.2;y+=.32){const t=y/H,c=[lerp(a[0],b[0],t),a[1]+y,lerp(a[2],b[2],t)];balken3([c[0]-tx*.3,c[1],c[2]-tz*.3],[c[0]+tx*.3,c[1],c[2]+tz*.3],.055,mal(HOLZ,1.1));}}});m.visible=false;return m;});
    /* Breite Holztreppe vom Wehrgang in den Hof */
    gruppe(440,()=>{for(const q of P.sturm){const n=q.n,tx=-n[1],tz=n[0],H=q.oben-q.boden,N=Math.round(H/.24),w=3.0,at=(d,l,y)=>[q.x-n[0]*d+tx*l,y,q.z-n[1]*d+tz*l],d0=q.hb+.5;
      for(let i=0;i<N;i++){const y=q.oben-(i+1)*H/N,d=d0+(i+.5)*q.lauf/N,a=at(d,-w,y-.05),b=at(d,w,y-.05);wo((a[0]+b[0])/2,a[1],(a[2]+b[2])/2,Math.atan2(n[0],n[1]),()=>kasten('holz',-w,-.03,-q.lauf/N*.62,w,.05,q.lauf/N*.62,mal(ALT,W.zw(1.0,1.35))));}
      for(const l of[-w,0,w]){balken3(at(d0-.2,l,q.oben-.35),at(d0+q.lauf,l,q.boden-.1),.24,HOLZ);for(const t of[.05,.4,.72])balken3(at(d0+q.lauf*t,l,q.boden-.3),at(d0+q.lauf*t,l,q.oben-H*t-.3),.2,HOLZ);}
      for(const l of[-w,w]){balken3(at(d0,l,q.oben+.85),at(d0+q.lauf,l,q.boden+.9),.1,HOLZ);for(const t of[0,.33,.66,1])balken3(at(d0+q.lauf*t,l,q.oben-H*t-.2),at(d0+q.lauf*t,l,q.oben-H*t+.95),.1,HOLZ);}}});}
  const figuren=opt.schlacht||P.art?new THREE.Group():gruppe(500,()=>{const bf=P.tuerme[0],g3=P.tore.find(t=>t.id==='tor3');mensch(bf.x-8.2,bf.z+4.8,1.9);mensch(-37.3,4.2,1.2);mensch(g3.x-g3.n[0]*5,g3.z-g3.n[1]*5+.8,1.4);mensch(bf.x-5.7,bf.z+4.1,-1.57,bf.boden+bf.eingang);
    if(P.stufe===2){mensch(19,1.5,-.6);mensch(10,-10.8,.4);mensch(25,-8.4,2.8);mensch(3,7.6,.2);const t2=P.tore[1];mensch(t2.x+t2.n[0]*5.5,t2.z+t2.n[1]*5.5+1,.9);mensch(P.tore[0].x-5,-1,1.6);}
    const br=P.bruecke;mensch((br.von[0]+br.nach[0])/2+2,br.von[2]+.6,-1.4,br.von[1]+.02);});
  figuren.visible=opt.figuren!==false;
  return{meshes,figuren};}

/* Alles in eine Gruppe; weg() gibt den Speicher frei */
function bauen(szene,P,opt={}){const G=new THREE.Group();szene.add(G);const t0=performance.now(),Z={};const z=(k,f)=>{const a=performance.now(),r=f();Z[k]=Math.round(performance.now()-a);return r;};
  z('material',()=>HAUS.werk.mat);z('gelaende',()=>gelaende(P,G));z('felsen',()=>felsen(P,G));z('wasser',()=>wasser(P,G));z('wald',()=>wald(P,G));const b=z('burg',()=>burgbau(P,G,opt));
  let D=0;G.traverse(m=>{if(m.isMesh){const g=m.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;D+=n*(m.isInstancedMesh?m.count:1);}});
  return{gruppe:G,figuren:b.figuren,meshes:b.meshes,dreiecke:D,zeiten:Z,ms:Math.round(performance.now()-t0),weg(){szene.remove(G);G.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}};}

return{plan,pruefen,bauen,texturen,hoehe:(x,z)=>(LETZT||plan()).hoehe(x,z)};})();
/*<BURG*/
