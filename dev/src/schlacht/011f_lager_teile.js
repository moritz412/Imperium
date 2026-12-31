/* ====================================================================================================
   Bauteile der Feldlager als Instanzen (31.12., nach dev/docs/feldlager_vorlagen.md). Lokale Maße in Metern,
   x längs der Strecke (ein Modul = 4 m), +z nach außen. F = Holz, Eisen, Erde · T = Stoff, Filz, Leder.
   Die Erdwerke selbst (Wall, Graben, Sockel) sind ein durchgehendes Netz in 011g_erdwerk.js.
   ==================================================================================================== */
function fwTeile(){
  const C={},lin3=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];},rn=mulberry(911);
  const holz=lin3(0x6e5439),holzH=lin3(0x9a7a52),holzD=lin3(0x42301f),erde=lin3(0x6e5a3c),erdeH=lin3(0x86724c),dr=lin3(0x372b1d),eisen=lin3(0x4a4642),bambus=lin3(0xa89a58),dunkel=lin3(0x1e160f),stein=lin3(0x77716a),seil=lin3(0x8a764e),leinen=lin3(0xb3a68a);
  let F,T;
  const M=()=>({P:[],N:[],C:[],G:[],t:0});
  const teil=(m,f)=>{if(!m.t++)m.G.push(m.P.length);f();m.t--;};   // ein Stück Holz: kippt beim Einreißen als Ganzes
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_n=new THREE.Vector3();
  const tri=(m,a,b,c,k)=>{_a.set(c[0]-b[0],c[1]-b[1],c[2]-b[2]);_b.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);_n.crossVectors(_a,_b).normalize();for(const q of[a,b,c]){m.P.push(q[0],q[1],q[2]);m.N.push(_n.x,_n.y,_n.z);m.C.push(k[0],k[1],k[2]);}};
  const quad=(m,a,b,c,d,k)=>{tri(m,a,b,c,k);tri(m,a,c,d,k);};
  const ton=(k,v)=>{const f=1-v+rn()*2*v;return[k[0]*f,k[1]*f,k[2]*f];};
  const kasten=(x0,x1,y0,y1,z0,z1,k,m=F)=>teil(m,()=>{quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k);quad(m,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],k);quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k);quad(m,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],k);quad(m,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],k);});
  const stab=(A,B,r0,r1,k,n=4,m=F)=>teil(m,()=>{const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),q=b.clone().sub(a).normalize(),u=new THREE.Vector3(q.y,q.z,q.x).cross(q).normalize(),w=q.clone().cross(u),p=(c,r,i)=>{const g=i/n*TAU,x=Math.cos(g)*r,y=Math.sin(g)*r;return[c.x+u.x*x+w.x*y,c.y+u.y*x+w.y*y,c.z+u.z*x+w.z*y];};
    for(let i=0;i<n;i++){const s=ton(k,.14);if(r1>.02)quad(m,p(a,r0,i),p(a,r0,i+1),p(b,r1,i+1),p(b,r1,i),s);else tri(m,p(a,r0,i),p(a,r0,i+1),B,s);}});
  const pfahl=(x,z,h,r,k,y0=-.2,nx=0,nz=0)=>{const t=[x+nx*.82,y0+(h-y0)*.82,z+nz*.82];stab([x,y0,z],t,r,r*.88,k,4);stab(t,[x+nx,h+.06,z+nz],r*.88,.01,holzH,4);};
  const neu=name=>{F=M();T=M();C[name]={F,T};};
  /* dicker Pfahl mit zugehauener Spitze, schief gesetzt */
  const stamm=(x,z,h,r,k,y0=-.3,nx=0,nz=0,n=5)=>teil(F,()=>{const s=(h-.32-y0)/(h-y0),t=[x+nx*s,h-.32,z+nz*s];stab([x,y0,z],t,r,r*.86,k,n);stab(t,[x+nx,h,z+nz],r*.86,.01,ton(holzH,.18),n);});
  /* Wall: Schanzpfähle (pila muralia) dicht auf der Krone, kreuzweise verschränkt; der Fuß steckt im Erdwerk */
  for(const v of['wall','wall2']){neu(v);for(let x=-1.86;x<2;x+=.3)stamm(x+(rn()-.5)*.08,.25+(rn()-.5)*.16,2.55+rn()*.55,.1+rn()*.035,ton(holz,.28),.6,(rn()-.5)*.22,.12+rn()*.2,4);
    stab([-2,2.02,.25],[2,2.08,.25],.07,.07,holzD);
    for(let x=-1.6;x<2;x+=1.1){stab([x-.5,1.45,.85],[x+.15,2.45,.1],.06,.03,ton(holzD,.2),4);}}
  /* Palisade: Stämme, ungleich dick und hoch, leicht schief; innen Gurthölzer und Streben */
  for(const v of['palisade','palisade2','palisade3']){neu(v);for(let x=-1.88;x<1.95;){const r=.135+rn()*.07;stamm(x+r*.4,(rn()-.5)*.14,2.25+rn()*.8+(rn()<.08?.3:0),r,ton(rn()<.2?holzH:rn()<.3?holzD:holz,.22),-.35,(rn()-.5)*.2,(rn()-.3)*.2);x+=r*1.75;}
    for(const h of[.95,1.85])stab([-2,h+(rn()-.5)*.1,-.23],[2,h+(rn()-.5)*.1,-.23],.085,.085,holzD,5);
    for(const x of[-1.3+rn()*.3,1.1+rn()*.3])stab([x,.1,-1.35],[x,1.75,-.28],.1,.08,ton(holzD,.15),5);}
  neu('eckpfosten');for(const[x,z,h,r]of[[0,0,3.35,.27],[.3,.16,2.85,.18],[-.3,.14,2.7,.17],[.14,-.3,2.6,.17],[-.2,-.24,2.95,.16]])stamm(x,z,h,r,ton(holzD,.2),-.5,x*.12,z*.12,6);
  /* Stoffwand des ostasiatischen Lagers (Jinmaku/Weimu): Leinenbahnen an Stangen und Seil, gebauscht, mit Saum und Wappenscheibe */
  [['zaun',lin3(0xa4957a),lin3(0x333c52)],['zaun2',lin3(0x95866a),lin3(0x653428)]].forEach(([name,k,b])=>{neu(name);const n=12,w=x=>Math.sin((x+2)*PI/2)*.17*(x<0?1:-1),Y=[.28,.55,1.55,1.95,2.12];
    for(let i=0;i<n;i++){const x0=-2+i*4/n,x1=x0+4/n,d=y=>y<1?1:y<1.8?.7:.15,P=(x,y)=>[x,y-(y>1.9?Math.abs(Math.sin((x+2)*PI/2))*.12:0),w(x)*d(y)],s=ton(k,.05);
      for(let j=0;j<4;j++)quad(T,P(x0,Y[j]),P(x1,Y[j]),P(x1,Y[j+1]),P(x0,Y[j+1]),j===0||j===2?b:s);}
    for(let i=0;i<10;i++){const a=i/10*TAU,c=(i+1)/10*TAU,p=q=>[-1+Math.cos(q)*.3,1.08+Math.sin(q)*.3,w(-1)+.03];tri(T,p(a),p(c),[-1,1.08,w(-1)+.04],b);}
    for(const x of[-2,0]){stab([x,-.3,0],[x,2.42,0],.09,.07,holzD,5);stab([x,2.42,0],[x,2.6,0],.11,.02,lin3(0xa8883c),5);stab([x,2.1,0],[x,.02,-1.0],.018,.018,seil,3);}
    stab([-2,2.14,0],[2,2.14,0],.025,.025,seil,3);
    for(let x=-1.75;x<2;x+=.5)stamm(x,-.45,1.35+rn()*.35,.06,ton(bambus,.3),-.2,0,0,4);});
  const rad=(x,y,z,r)=>{for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU,p=(w,q,d=0)=>[x+Math.cos(w)*q,y+Math.sin(w)*q,z+d];
    for(const d of[-.07,.07])quad(F,p(a,r,d),p(b,r,d),p(b,r*.76,d),p(a,r*.76,d),holzD);quad(F,p(a,r,-.07),p(b,r,-.07),p(b,r,.07),p(a,r,.07),eisen);if(!(i&1))stab([x,y,z],p(a,r*.8),.05,.04,holzH,4);}stab([x,y,z-.14],[x,y,z+.14],.13,.13,holzD,6);};
  const kette=(x0,x1,y,z)=>{const n=7;for(let i=0;i<n;i++){const p=j=>[x0+(x1-x0)*j/n,y-Math.sin(j/n*PI)*.32,z];stab(p(i),p(i+1),.035,.035,i&1?eisen:dunkel,3);}};
  const bretter=(x0,x1,y0,y1,z0,z1,k,br=.3,zacke=0)=>{for(let x=x0;x<x1-.05;x+=br){const e=Math.min(br-.025,x1-x),h=y1+(zacke?(rn()-.5)*zacke:0),c=ton(k,.2);kasten(x,x+e,y0,h,z0,z1,c);}};
  /* Kampfwagen (hussitisch): hohe Bohlenwand mit Schießscharten nach außen, Schutzbrett unter dem Wagen, Ketten, Setzschild in der Lücke */
  [['kampfwagen',lin3(0x6b2f24),false],['kampfwagen2',lin3(0x3d4a3c),true],['kampfwagen3',lin3(0x8c7a52),false]].forEach(([name,farbe,rohr])=>{neu(name);
    kasten(-1.7,1.7,.82,1.04,-.62,.62,holzD);
    bretter(-1.72,1.72,1.02,2.55,.58,.72,holz,.29,.1);bretter(-1.72,1.72,1.02,1.7,-.66,-.56,holz,.34,.12);
    for(const s of[-1,1]){kasten(s*1.72-.07,s*1.72+.07,1.02,2.2,-.62,.62,ton(holz,.15));kasten(s*1.68-.09,s*1.68+.09,.9,2.7,.62,.8,holzD);}
    for(const h of[1.2,2.3])kasten(-1.76,1.76,h,h+.1,.72,.76,eisen);
    for(const x of[-1.05,0,1.05]){kasten(x-.07,x+.07,1.6,2.06,.72,.745,dunkel);kasten(x-.2,x+.2,2.06,2.14,.72,.8,holzD);}
    for(let x=-1.6;x<1.7;x+=.8)kasten(x,x+.36,2.55,2.85,.6,.7,ton(holz,.18));   // Zinnen: Deckung für die Schützen
    bretter(-.72,.72,.14,.8,.6,.7,holzD,.36,.06);for(const x of[-.5,.5])stab([x,.8,.64],[x,1.05,.62],.025,.025,eisen,3);
    for(const x of[-1.22,1.22]){rad(x,.74,.86,.74);rad(x,.62,-.82,.62);stab([x,.7,-.86],[x,.72,.9],.07,.07,holzD,5);}
    kette(1.72,2.28,1.3,.7);kette(1.6,2.4,.75,.5);
    stab([1.7,.82,0],[2.45,.2,-.3],.08,.06,holzD);
    /* Setzschild (Pavese) schließt die Lücke zum Nachbarn */
    {const P=(x,y)=>[-2+x,y,.95-y*.12];const Q=[[-.36,.04],[.36,.04],[.4,1.5],[0,1.78],[-.4,1.5]];for(let i=1;i<4;i++)tri(T,P(...Q[0]),P(...Q[i]),P(...Q[i+1]),farbe);
      quad(F,P(-.06,.04),P(.06,.04),P(.06,1.72),P(-.06,1.72),holzH);stab(P(0,1.2),[-2,.05,.35],.04,.04,holzD,4);}
    if(rohr){stab([.52,1.5,.5],[.52,1.56,1.35],.13,.11,eisen,7);stab([.52,1.56,1.3],[.52,1.562,1.4],.14,.14,dunkel,7);kasten(.3,.74,1.28,1.45,.55,1.0,holzD);}
    else{stab([-.55,2.2,.2],[-.45,3.5,.45],.03,.025,holzH,4);stab([-.45,3.5,.45],[-.42,3.85,.52],.07,.005,eisen,4);}});
  /* Wagen der Völkerwanderung und Steppe: feste Bordwand mit Brustwehr, Rundschilde außen; ein Teil unter Planen aus dunklen Häuten */
  [['planwagen',lin3(0x6a5138),0],['planwagen2',null,1],['planwagen3',null,2]].forEach(([name,k,v])=>{neu(name);
    kasten(-1.72,1.72,.82,1.04,-.66,.66,holzD);bretter(-1.74,1.74,1.0,2.05,.56,.72,holz,.31,.22);bretter(-1.74,1.74,1.0,1.55,-.68,-.58,holz,.34,.12);
    for(const x of[-1.72,1.72]){kasten(x-.07,x+.07,1.0,1.75,-.64,.64,ton(holz,.15));for(const z of[-.66,.68])stab([x,.9,z],[x*1.02,2.4,z*1.08],.09,.06,holzD,4);}
    kasten(-1.76,1.76,1.62,1.74,.72,.77,holzD);
    for(const x of[-1.15,1.15]){rad(x,.74,.84,.74);rad(x,.62,-.8,.62);stab([x,.68,-.84],[x,.7,.86],.07,.07,holzD,5);}
    if(k){const n=6;for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI,p=(x,w,q=1)=>[x,1.6+Math.sin(w)*.74*q,Math.cos(w)*.64*q-.04];
        for(let j=0;j<3;j++){const x0=-1.45+j*.97,x1=x0+.97;quad(T,p(x0,a,.96),p(x1,a,.96),p(x1,b,.96),p(x0,b,.96),ton(k,.13));}
        for(const x of[-1.45,0,1.45])stab(p(x,a,1.01),p(x,b,1.01),.035,.035,holzD,3);for(const x of[-1.4,1.4])tri(T,[x,1.6,-.04],p(x,a,.95),p(x,b,.95),[k[0]*.5,k[1]*.5,k[2]*.5]);}}
    else if(v===1){for(let x=-1.55;x<1.7;x+=.52)stamm(x,.64,2.55+rn()*.3,.07,ton(holzD,.2),1.8,0,.3,4);kasten(-1,.0,1.02,1.6,-.45,.35,ton(lin3(0x7a6448),.2));stamm(.8,-.1,2.1,.3,ton(holz,.2),1.0,0,0,7);}
    else{for(let x=-1.6;x<1.7;x+=.8)kasten(x,x+.42,2.0,2.45,.58,.7,ton(holz,.18));stab([-.4,1.9,.3],[-.2,3.5,.5],.03,.025,holzH,4);stab([-.2,3.5,.5],[-.16,3.85,.54],.07,.005,eisen,4);}
    for(const x of[-.6,.6]){const y=1.45,z=.96,f=x<0?lin3(v===1?0x5e342a:0x3c4634):lin3(v===2?0x5e342a:0x75663e);for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU,p=w=>[x+Math.cos(w)*.44,y+Math.sin(w)*.44,z];tri(T,p(a),p(b),[x,y,z+.1],i&1?f:ton(f,.25));}stab([x,y,z+.08],[x,y,z+.17],.1,.02,eisen,6);}
    bretter(-.6,.6,.14,.8,.62,.72,holzD,.3,.14);kette(1.72,2.3,1.2,.66);stab([1.7,.82,0],[2.6,.15,-.4],.08,.06,holzD);
    for(const[x,z,h]of[[-2.12,.7,2.2],[-1.9,.82,1.9],[-2.0,.45,1.75]])stamm(x,z,h,.12,ton(holzD,.2),-.3,-.08,.14);});
  neu('tor');for(let x=0;x<3.9;x+=.36)kasten(x,x+.33,.12,2.15+(rn()-.5)*.1,-.07,.07,ton(holz,.2));for(const h of[.45,1.7])kasten(.02,3.9,h,h+.2,-.14,-.07,holzD);stab([.1,.55,-.12],[3.8,1.75,-.12],.07,.07,holzD);stab([0,-.2,0],[0,2.7,0],.17,.15,holzD,6);
  /* Brustwehr der Schanze: Faschinen innen auf der Krone, mit Pflöcken; das Erdwerk selbst kommt aus 011g */
  for(const v of['schanz','schanz2']){neu(v);for(const[y,z]of[[1.02,-.66],[1.3,-.6],[1.56,-.45]])for(let x=-2;x<1.9;x+=1.36){const s=ton(rn()<.5?holz:holzD,.22),dy=(rn()-.5)*.06;stab([x,y+dy,z],[x+1.32,y-dy,z],.15,.15,s,6);for(const q of[.25,1.05])stab([x+q,y,z],[x+q+.08,y,z],.165,.165,dr,6);}
    for(let x=-1.7;x<2;x+=.85)stamm(x,-.8,1.8+rn()*.15,.055,ton(holzH,.2),.4,0,0,4);
  }
  neu('korb');for(let i=0;i<4;i++){const x=-1.5+i,h=1.15+rn()*.15,n=8;for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU;for(let j=0;j<4;j++){const p=(w,y)=>[x+Math.cos(w)*.46,y,Math.sin(w)*.46];quad(F,p(a,j*h/4),p(b,j*h/4),p(b,(j+1)*h/4),p(a,(j+1)*h/4),ton((j+k)%2?lin3(0xb0945f):lin3(0x8c7048),.12));}
      tri(F,[x+Math.cos(a)*.46,h-.02,Math.sin(a)*.46],[x+Math.cos(b)*.46,h-.02,Math.sin(b)*.46],[x,h+.3,0],ton(erdeH,.15));stab([x+Math.cos(a)*.47,0,Math.sin(a)*.47],[x+Math.cos(a)*.47,h+.08,Math.sin(a)*.47],.018,.015,holzH,3);}}
  neu('reiter');stab([-1.95,.72,0],[1.95,.72,0],.11,.11,ton(holz,.1),6);for(let x=-1.7;x<1.9;x+=.48){const s=Math.round(x/.48)&1?1:-1;for(const q of[-1,1]){const a=[x,.02,q*.72*1],b=[x+s*.05,1.42,-q*.72];stab(a,[x,.72,0],.012,.05,holzH,3);stab([x,.72,0],b,.05,.012,holzH,3);}}
  neu('pfaehle');for(let r=0;r<2;r++)for(let x=-1.8+r*.3;x<2;x+=.62){stamm(x+(rn()-.5)*.1,-.45+r*.7,1.45+rn()*.35,.17,ton(r?holzD:holz,.2),-.15,(rn()-.5)*.1,1.05,5);}
  neu('verhau');for(let i=0;i<9;i++){const x=-1.7+i*.43,z=(rn()-.5)*.7,e=[x+(rn()-.5)*1.2,.55+rn()*.7,z+.9+rn()*.5];stab([x,.12,z-.9],e,.14,.04,ton(holzD,.3),5);
    for(let k=0;k<4;k++){const t=.3+rn()*.7,p=[x+(e[0]-x)*t,.12+(e[1]-.12)*t,z-.9+(e[2]-z+.9)*t],q=[p[0]+(rn()-.5)*.9,p[1]+rn()*.55,p[2]+(rn()-.3)*.7];stab(p,q,.04,.008,holz,3);
      if(k<3){const g=ton(lin3(0x4d5a2a),.3);tri(F,[q[0]-.22,q[1],q[2]],[q[0]+.22,q[1]+.05,q[2]+.1],[q[0],q[1]+.3,q[2]-.1],g);}}}
  /* Zelte (Ursprung in der Mitte, Eingang nach -z) */
  const naht=(a,b,c,d,k,n)=>{for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,l=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];quad(T,l(a,b,u),l(a,b,v),l(d,c,v),l(d,c,u),ton(k,.09));}};
  const first=(name,b,l,h,wh,k)=>{neu(name);for(const s of[-1,1]){naht([s*b/2,wh,-l/2],[s*b/2,wh,l/2],[0,h,l/2],[0,h,-l/2],k,5);if(wh)naht([s*(b/2+.04),0,-l/2],[s*(b/2+.04),0,l/2],[s*b/2,wh,l/2],[s*b/2,wh,-l/2],[k[0]*.8,k[1]*.8,k[2]*.8],5);}
    for(const s of[-1,1]){const z=s*l/2,g=[k[0]*.82,k[1]*.82,k[2]*.82];tri(T,[-b/2,wh,z],[b/2,wh,z],[0,h,z],g);if(wh)quad(T,[-b/2,0,z],[b/2,0,z],[b/2,wh,z],[-b/2,wh,z],g);}
    for(const s of[-1,1])for(let f=0;f<2;f++){const t=.15+rn()*.55,z=(rn()-.5)*l*.7,q=(t,z)=>[s*((b/2)*(1-t)+.025),wh+(h-wh)*t+.015,z];quad(T,q(t,z),q(t,z+.55),q(t+.22,z+.55),q(t+.22,z),ton([k[0]*.7,k[1]*.66,k[2]*.6],.1));}
    for(const s of[-1,1])quad(T,[s*(b/2+.07),0,-l/2],[s*(b/2+.07),0,l/2],[s*(b/2+.02),Math.max(.16,wh*.4),l/2],[s*(b/2+.02),Math.max(.16,wh*.4),-l/2],[k[0]*.55,k[1]*.5,k[2]*.42]);
    tri(T,[-b*.2,0,-l/2-.03],[b*.2,0,-l/2-.03],[0,h*.78,-l/2-.03],dunkel);stab([0,h,-l/2-.25],[0,h,l/2+.25],.045,.045,holz);stab([0,0,-l/2-.05],[0,h+.25,-l/2-.05],.05,.04,holz);
    for(const s of[-1,1])for(const u of[-.4,.4])stab([s*b*.5,wh+.05,u*l],[s*(b/2+.8),.02,u*l*1.15],.015,.015,holzH,3);};
  first('zleder',3.2,3.4,2.1,.55,lin3(0xa37c50));first('zkeil',2.6,3.4,1.9,0,lin3(0xa2987f));first('zfirst',3.4,4.2,2.3,.7,lin3(0x9d8f70));
  /* runde Zelte und Jurten: gedeckt, ohne Bahnenmuster; Saum, Gurte, Eingangsklappe, Spannseile */
  const rund=(name,R,wh,h,k,saum,dach,o={})=>{neu(name);const n=14;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(w,r,y)=>[Math.cos(w)*r,y,Math.sin(w)*r],c=ton(k,.07),R2=o.jurte?R:R*.96;
      quad(T,p(a,R,0),p(b,R,0),p(b,R2,wh),p(a,R2,wh),c);quad(T,p(a,R*1.015,0),p(b,R*1.015,0),p(b,R*1.012,wh*.2),p(a,R*1.012,wh*.2),ton([c[0]*.6,c[1]*.55,c[2]*.48],.08));
      if(dach){const m=wh+(h-wh)*.68,d=ton(dach,.07);quad(T,p(a,R*1.05,wh),p(b,R*1.05,wh),p(b,R*.6,m),p(a,R*.6,m),d);tri(T,p(a,R*.6,m),p(b,R*.6,m),[0,h,0],ton(dach,.06));
        quad(F,p(a,R*1.02,wh-.16),p(b,R*1.02,wh-.16),p(b,R*1.06,wh+.04),p(a,R*1.06,wh+.04),saum);quad(F,p(a,R*1.015,wh*.55),p(b,R*1.015,wh*.55),p(b,R*1.015,wh*.55+.07),p(a,R*1.015,wh*.55+.07),seil);
        if(!(i&1))stab(p(a,R*1.06,wh+.06),[0,h+.02,0],.022,.022,holzD,3);}
      else{const e=R*1.13,mm=wh+(h-wh)*.55,s=[c[0]*(i&1?.93:.87),c[1]*(i&1?.93:.87),c[2]*(i&1?.93:.87)];quad(T,p(a,e,wh-.04),p(b,e,wh-.04),p(b,R*.5,mm),p(a,R*.5,mm),s);tri(T,p(a,R*.5,mm),p(b,R*.5,mm),[0,h,0],s);
        quad(T,p(a,e,wh-.3),p(b,e,wh-.3),p(b,e,wh-.03),p(a,e,wh-.03),saum);if(!(i%3))stab(p(a,e,wh-.05),p(a,R*1.7,.03),.014,.014,seil,3);}}
    const t=-R*1.04;quad(T,[-.5,0,t],[.5,0,t],[.5,wh*.92,t],[-.5,wh*.92,t],dunkel);for(const s of[-1,1])quad(T,[s*.5,0,t-.02],[s*.92,0,t-.3],[s*.62,wh*.95,t-.06],[s*.45,wh*.95,t-.02],ton(k,.1));
    if(o.jurte){for(const x of[-.56,.56])stab([x,0,t],[x,wh*.98,t],.06,.06,holzD,4);stab([-.6,wh*.98,t],[.6,wh*.98,t],.06,.06,holzD,4);stab([0,h-.12,0],[0,h+.14,0],.42,.36,holzD,8);}
    else stab([0,h-.1,0],[0,h+.75,0],.04,.03,holz);};
  rund('zrund',2.1,1.45,3.5,lin3(0xb5a17a),lin3(0x6c4a30),null);rund('rundgross',3.9,2.4,5.6,lin3(0xc4b08a),lin3(0x76362a),null);
  rund('jurte',2.6,1.55,3.0,lin3(0xd6ccb2),lin3(0x76503a),lin3(0xc4b698),{jurte:1});rund('jurtegross',4.4,2.0,4.4,lin3(0xe8e0c8),lin3(0x86382a),lin3(0xd8ceb2),{jurte:1});
  first('feldrot',6,7,3.9,1.4,lin3(0x8e4634));first('feldweiss',5.4,6.4,3.5,1.2,lin3(0xb0a48a));
  for(const gross of[false,true]){neu(gross?'pavgross':'pavillon');const b=gross?3:1.7,h=gross?2.4:1.8,k=lin3(gross?0x8c4434:0xc0b08c),d=lin3(gross?0x6e4232:0xa08a62);
    for(const[x0,z0,x1,z1]of[[-1,1,1,1],[1,1,1,-1],[-1,-1,-1,1]])naht([x0*b,0,z0*b],[x1*b,0,z1*b],[x1*b,h,z1*b],[x0*b,h,z0*b],k,4);
    for(const x of[-1,1])quad(T,[x*b,0,-b],[x*b*.4,0,-b],[x*b*.4,h,-b],[x*b,h,-b],k);
    for(let i=0;i<4;i++){const Q=[[-1,-1],[1,-1],[1,1],[-1,1]],p=Q[i],q=Q[(i+1)%4],e=b*1.35,ob=h+(gross?1.7:1.2),r=b*.25;quad(T,[p[0]*e,h+.12,p[1]*e],[q[0]*e,h+.12,q[1]*e],[q[0]*r,ob,q[1]*r],[p[0]*r,ob,p[1]*r],ton(d,.08));stab([p[0]*e,h+.14,p[1]*e],[p[0]*r,ob+.04,p[1]*r],.06,.05,holzD);stab([p[0]*b,0,p[1]*b],[p[0]*b,h+.1,p[1]*b],.08,.08,holzD,5);}
    stab([0,h+1,0],[0,h+(gross?2.6:2),0],.06,.02,lin3(0xb89440),5);}
  neu('banner');stab([0,0,0],[0,4.6,0],.06,.045,holzD,5);stab([0,4.45,0],[1.0,4.45,0],.035,.035,holzD,3);quad(T,[.06,2.9,0],[.98,3.0,0],[.98,4.42,0],[.06,4.42,0],[1,1,1]);stab([0,4.6,0],[0,4.95,0],.07,.01,lin3(0xb89440),5);
  neu('turm');{const b=1.35,h=4.6;for(const u of[-1,1])for(const v of[-1,1])stab([u*b,-.3,v*b],[u*b*.86,h+2,v*b*.86],.14,.11,holz,5);
    for(const u of[-1,1]){stab([u*b,.3,-b],[u*b*.9,h-.4,b*.9],.055,.055,holzD);stab([-b,.3,u*b],[b*.9,h-.4,u*b*.9],.055,.055,holzD);}
    kasten(-1.55,1.55,h-.14,h,-1.55,1.55,holz);for(const u of[-1,1]){kasten(u*1.45-.06,u*1.45+.06,h,h+.95,-1.5,1.5,ton(holzH,.15));kasten(-1.45,1.45,h,h+.95,u*1.45-.06,u*1.45+.06,ton(holz,.15));}
    for(let i=0;i<4;i++){const Q=[[-1,-1],[1,-1],[1,1],[-1,1]],p=Q[i],q=Q[(i+1)%4];tri(F,[p[0]*1.75,h+2,p[1]*1.75],[q[0]*1.75,h+2,q[1]*1.75],[0,h+3,0],ton(lin3(0x6a4a30),.15));}
    for(const u of[-.25,.25])stab([u,0,-2.1],[u,h,-1.55],.04,.04,holzD,3);for(let k=1;k<11;k++)stab([-.25,k*.42,-2.1+.55*k*.42/h],[.25,k*.42,-2.1+.55*k*.42/h],.028,.028,holz,3);}
  neu('karren');kasten(-.9,.9,.72,.92,-1.5,1.5,holz);for(const s of[-1,1]){kasten(s*.9-.06,s*.9+.06,.92,1.4,-1.5,1.5,holzD);for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,p=w=>[s*1.08,.62+Math.sin(w)*.62,-.3+Math.cos(w)*.62];tri(F,p(a),p(b),[s*1.08,.62,-.3],i%2?holzD:holz);}}stab([0,.75,1.5],[0,.3,3.2],.07,.06,holzD);
  for(let i=0;i<4;i++)kasten(-.7+i%2*.75,-.05+i%2*.75,.92,1.5,-1.2+(i>>1)*1.2,-.35+(i>>1)*1.2,ton(lin3(0x9a855c),.15));
  neu('waffen');for(let k=0;k<6;k++){const a=k/6*TAU;stab([Math.cos(a)*.55,0,Math.sin(a)*.55],[-Math.cos(a)*.1,2.25,-Math.sin(a)*.1],.025,.022,holzH,3);stab([-Math.cos(a)*.1,2.25,-Math.sin(a)*.1],[-Math.cos(a)*.15,2.55,-Math.sin(a)*.15],.04,.005,eisen,3);}
  neu('holz');for(let r=0;r<3;r++)for(let k=0;k<5-r;k++)stab([-.8,.14+r*.23,(k-(4-r)/2)*.29],[.8,.14+r*.23,(k-(4-r)/2)*.29],.13,.13,ton(k%2?holz:holzH,.15),5);
  for(const x of[1.4,2.1]){stab([x,0,.2],[x,.45,.2],.3,.37,holz,8);stab([x,.45,.2],[x,.9,.2],.37,.3,holzH,8);}
  neu('leine');{for(const x of[-4,0,4])stab([x,-.2,0],[x,1.25,0],.09,.07,holzD,5);stab([-4,1.1,0],[4,1.1,0],.025,.025,holzH,3);
    for(const[x,c]of[[-3.1,0x5a3d26],[-1.3,0x33251a],[1.2,0x7a5636],[3.0,0x4a3624]]){const k=lin3(c),m=lin3(0x1c1410),dx=(rn()-.5)*.3;
      stab([x,1.0,.55],[x+dx,1.02,2.05],.34,.31,k,6);stab([x,1.1,.7],[x,1.55,.1],.19,.12,k,5);stab([x,1.55,.1],[x,1.3,-.35],.13,.07,k,5);stab([x,1.62,.2],[x,1.2,.85],.05,.03,m,3);stab([x+dx,1.15,2.1],[x+dx*1.6,.5,2.35],.08,.02,m,3);
      for(const u of[-.2,.2])for(const z of[.75,1.9])stab([x+u+dx*(z-.55)/1.5,.9,z],[x+u*1.05+dx*(z-.55)/1.5,0,z+(rn()-.5)*.25],.085,.05,k,4);}
    for(const x of[-2.4,2.2])stab([x,.1,-.6],[x+1,.12,-.55],.3,.22,ton(lin3(0xa8904e),.1),6);}
  neu('saecke');for(const[x,z,r]of[[0,0,.34],[.62,.12,.3],[.3,.55,.32],[.3,.18,.27]]){const y=x===.3&&z===.18?.45:0,k=ton(lin3(0x8d7a56),.18);stab([x,y,z],[x,y+.38,z],r*.8,r,k,6);stab([x,y+.38,z],[x+.05,y+.68,z],r,.06,k,6);}
  kasten(-1.2,-.5,0,.55,-.2,.45,ton(holz,.2));
  neu('feuerstelle');for(let i=0;i<7;i++){const a=i/7*TAU,x=Math.cos(a)*.7,z=Math.sin(a)*.7;kasten(x-.16,x+.16,0,.2,z-.16,z+.16,ton(stein,.2));}kasten(-.5,.5,.04,.18,-.09,.09,dunkel);kasten(-.09,.09,.06,.2,-.5,.5,dunkel);
  /* Lagerleben */
  neu('faesser');for(const[x,z,l]of[[0,0,0],[.85,.1,0],[.42,.75,0],[-.9,.3,1]]){const k=ton(holz,.2);if(l){stab([x-.55,.36,z],[x,.36,z],.3,.37,k,8);stab([x,.36,z],[x+.55,.36,z],.37,.3,k,8);for(const q of[-.42,.42])stab([x+q,.36,z],[x+q+.06,.36,z],.355,.355,eisen,8);}
    else{stab([x,0,z],[x,.48,z],.3,.38,k,8);stab([x,.48,z],[x,.96,z],.38,.3,k,8);for(const h of[.18,.74])stab([x,h,z],[x,h+.06,z],.36,.36,eisen,8);stab([x,.96,z],[x,.98,z],.3,.01,holzD,8);}}
  neu('kisten');for(const[x,y,z,a,c]of[[0,0,0,.8,.55],[.95,0,.15,.7,.5],[.35,.55,.05,.65,.45]]){kasten(x-a/2,x+a/2,y,y+c,z-.3,z+.3,ton(holzH,.2));for(const q of[-a*.32,a*.32])kasten(x+q-.04,x+q+.04,y,y+c+.02,z-.32,z+.32,holzD);}
  for(const[x,z]of[[-1,.1],[-1.3,-.35]]){stab([x,0,z],[x,.45,z],.3,.34,ton(leinen,.15),7);stab([x,.45,z],[x+.06,.72,z],.34,.07,ton(leinen,.15),7);}
  neu('kessel');for(let i=0;i<3;i++){const a=i/3*TAU;stab([Math.cos(a)*.7,0,Math.sin(a)*.7],[0,1.6,0],.035,.03,holzD,4);}stab([0,1.55,0],[0,.85,0],.012,.012,eisen,3);stab([0,.45,0],[0,.68,0],.22,.34,dunkel,8);stab([0,.68,0],[0,.88,0],.34,.28,eisen,8);
  for(const[x,z]of[[1.2,.3],[-.5,-1.15]])stab([x-.55,.18,z],[x+.55,.18,z+.1],.19,.19,ton(holz,.2),6);
  neu('schilde');for(const x of[-1.3,1.3])stab([x,0,0],[x,1.15,0],.06,.05,holzD,4);stab([-1.4,1.05,0],[1.4,1.05,0],.045,.045,holzH,4);
  for(let i=0;i<4;i++){const x=-1.02+i*.68,f=ton(lin3(0x8a3428),.12),P=(u,y)=>[x+u,y,.42-y*.34-u*u*.5];
    for(let j=0;j<4;j++){const u=-.29+j*.145;quad(T,P(u,.03),P(u+.145,.03),P(u+.145,1.12),P(u,1.12),f);}stab(P(0,.55),[x,.55,P(0,.55)[2]+.12],.1,.03,eisen,6);stab(P(0,.05),P(0,1.1),.022,.022,lin3(0xb89440),3);}
  for(const x of[-.7,-.35,0,.35,.7])stab([x,0,-.55],[x+.08,2.3,0],.022,.018,holzH,3),stab([x+.08,2.3,0],[x+.095,2.6,.06],.03,.003,eisen,3);
  neu('pflock');for(let x=-2.4;x<2.5;x+=1.2){stamm(x+(rn()-.5)*.2,(rn()-.5)*.2,.75+rn()*.15,.08,ton(holz,.2),-.1,(rn()-.5)*.1,0,4);}stab([-2.4,.55,0],[2.4,.55,0],.022,.022,seil,3);
  for(const x of[-1.5,.9]){stab([x,0,.8],[x,.28,.8],.42,.3,ton(lin3(0xa8904e),.15),7);stab([x+.9,0,.9],[x+.9,.35,.9],.24,.3,holz,8);}
  neu('scholle');for(let i=0;i<9;i++){const x=(rn()-.5)*1.8,z=(rn()-.5)*.9,r=.1+rn()*.2,c=ton(rn()<.4?erdeH:erde,.2),n=5,p=j=>[x+Math.cos(j/n*TAU)*r*(1+.4*Math.sin(j*9+i)),-.03,z+Math.sin(j/n*TAU)*r];for(let j=0;j<n;j++)tri(F,p(j),p(j+1),[x+.03,r*.8,z],ton(c,.1));}
  /* Schadensstufen: Stücke schief (1), fehlend oder umgelegt (2), Trümmer am Boden (3) */
  const zufall=mulberry(5207);
  function schaden(m,n,liegen){const P=[],N=[],C_=[],G=m.G.concat(m.P.length),v=new THREE.Vector3(),nn=new THREE.Vector3(),R=new THREE.Matrix4(),E=new THREE.Euler();
    for(let g=0;g<G.length-1;g++){const a=G[g],b=G[g+1];if(b<=a)continue;let x=0,z=0,y=1e9,hoch=-1e9,k=0;for(let i=a;i<b;i+=3){x+=m.P[i];z+=m.P[i+2];k++;y=Math.min(y,m.P[i+1]);hoch=Math.max(hoch,m.P[i+1]);}x/=k;z/=k;
      const q=zufall();let kipp=0,quer=0,ty=0,tz=0,tx=0,dreh=0;
      if(n===1){if(q<.22){kipp=(zufall()-.5)*.7;quer=(zufall()-.5)*.3;}}
      else if(n===2){if(q<.22)continue;if(q<.7){kipp=(zufall()-.5)*1.3;quer=(zufall()-.5)*.6;ty=-zufall()*.3;}}
      else{if(q<(liegen?.45:.6))continue;kipp=(zufall()<.65?-1:1)*(1.35+zufall()*.2);dreh=(zufall()-.5)*1.6;tz=(zufall()-.5)*1.6;tx=(zufall()-.5)*.8;ty=.12+zufall()*.25-Math.max(0,y);}
      R.makeRotationFromEuler(E.set(kipp,dreh,quer,'YXZ'));
      for(let i=a;i<b;i+=3){v.set(m.P[i]-x,m.P[i+1]-y,m.P[i+2]-z).applyMatrix4(R);P.push(v.x+x+tx,v.y+y+ty,v.z+z+tz);nn.set(m.N[i],m.N[i+1],m.N[i+2]).applyMatrix4(R);N.push(nn.x,nn.y,nn.z);C_.push(m.C[i],m.C[i+1],m.C[i+2]);}}
    return{P,N,C:C_,G:[]};}
  neu('truemmer');for(let i=0;i<14;i++){const x=(rn()-.5)*3.6,z=(rn()-.4)*2.6,a=rn()*PI,l=.5+rn()*1.1;stab([x,.08+rn()*.2,z],[x+Math.cos(a)*l,.06+rn()*.25,z+Math.sin(a)*l],.07,.06,ton(rn()<.5?holz:holzD,.3),4);}
  for(const k of Object.keys(C)){if(!/^(wall|palisade|zaun|schanz|tor|turm|kampfwagen|planwagen|korb|reiter|pfaehle|verhau)/.test(k))continue;
    for(let n=1;n<=3;n++){if(n===3&&/wagen/.test(k))continue;const w=/wagen/.test(k);C[k+'_s'+n]={F:schaden(C[k].F,w?Math.min(n,2):n),T:schaden(C[k].T,w?Math.min(n,2):n,true)};}}
  const geo=m=>{if(!m.P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.C,3));return g;};
  for(const k in C)C[k]={F:geo(C[k].F),T:geo(C[k].T)};
  return C;
}
