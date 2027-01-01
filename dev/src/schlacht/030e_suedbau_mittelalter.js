/* ====================================================================================================
   Italien, christliches Iberien und Al-Andalus, Stadthäuser des Mittelalters (01.01.). Gleiche Technik und Bilder wie 030c.
   Codes: 'it' | 'es' | 'al' (GEL.volkbau oder ?bau=). Haus lokal: Mitte des Grundrisses, Front nach +z, Grundflächen wie beim Fachwerk.
   it: Ziegel, Naturstein und Putz in Ocker, flache Hohlziegeldächer, Geschlechtertürme, Dom mit Campanile und Kuppel, Kommunalpalast mit Schwalbenschwanzzinnen.
   es: Stein und Kalkputz, Höfe hinter einer Mauer, Holzgalerien, Kirche mit eckigem Glockenturm.
   al: weiße Häuser um einen Hof, Dachterrassen, kleine Fenster, Hufeisenbogentüren, Moschee mit Orangenhof und viereckigem Minarett.
   ==================================================================================================== */
const VOLKSUED=(()=>{
const PUTZ={it:['#d9a86c','#cf8a58','#e2c28a','#c4714e','#dcb87e','#b9825c','#e5cfa0','#cf9d6e'],es:['#efe6cf','#e2cfa6','#f3ecda','#d6bd92','#ebdfc2','#ccae80','#f0e4c6','#dcc498'],al:['#f4f0e4','#efe9db','#f7f4ea','#e9e0cc','#f1ecdf','#e6dcc2','#f5f1e6','#ece5d2']};
const putz=(v,i)=>{const c=new THREE.Color(PUTZ[v][((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
function werk(){const P=VOLKBAU.werkzeug(),{K,STEIN,HELL,f}=P,{q4,kasten,mal,lin,UV}=K;
  const ZI=[[1.18,.84,.62],[1.04,.74,.58],[1.24,.94,.70],[1.10,.78,.60]],BRAND=[1.02,.66,.50],BRAND2=[.90,.56,.44],GRAU=[.82,.77,.66],OCKER=[.98,.84,.60],ROT=[.66,.24,.16],CREME=[1.14,1.06,.90],
    HZ=lin('#5a4230'),LADEN=[lin('#3f5a46'),lin('#6e3a2a'),lin('#44586a'),lin('#5a4636')],DKL=[.20,.17,.14],LAUB=[lin('#3f5e2c'),lin('#4d6b30'),lin('#36522a')];
  /* Rund- oder Hufeisenbogenöffnung in der Wandebene: Füllung und Keilsteine. huf = wie weit der Bogen unter den Kämpfer greift (rad) */
  const bogen=(cx,y,b,h,o={})=>{const R=b/2,det=K.DET,huf=o.huf||0,cy=y+h,fc=o.fill||DKL,zz=o.z||.02,a0=-huf,a1=Math.PI+huf,n=det===2?4:huf?9:7,fm=o.fm||'glas';
    f(fm,cx-R*(huf?Math.cos(huf):1),y,cx+R*(huf?Math.cos(huf):1),cy,zz,fc);const p=(a,r,z_)=>[cx-Math.cos(a)*r,cy+Math.sin(a)*r,z_];
    for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,c=a0+(a1-a0)*(i+1)/n;q4(fm,[cx,cy,zz],[cx,cy,zz],p(c,R,zz),p(a,R,zz),[[0,0],[0,0],[.4,.4],[0,.4]],fc);
      if(det<2&&o.r){const col=o.r2&&i%2?o.r2:o.r,t=o.t||.14;q4(o.rm||'stein',p(a,R,zz+.05),p(c,R,zz+.05),p(c,R+t,zz+.05),p(a,R+t,zz+.05),UV(o.rm||'stein',.4,t),col);}}
    if(!det&&o.r&&!huf)for(const e of[-1,1])kasten(o.rm||'stein',cx+e*R+(e<0?-(o.t||.14):0),y,0,cx+e*R+(e<0?0:(o.t||.14)),cy,zz+.05,o.r,'hu');};
  /* Reihe von Bogenfenstern; zwei = Zwillingsfenster mit Säule */
  const bfen=(L,y,b,h,ab,o={})=>{const n=Math.max(1,Math.floor((L-.6)/ab)),g=L/n;for(let i=0;i<n;i++){const c=g*(i+.5);
      if(o.zwei&&K.DET<2){for(const e of[-1,1])bogen(c+e*b*.27,y,b*.46,h,o);kasten('stein',c-.035,y,0,c+.035,y+h,.09,HELL,'hu');kasten('stein',c-b*.56,y-.09,0,c+b*.56,y,.11,HELL,'h');}
      else bogen(c,y,b,h,o);
      if(o.laden&&!K.DET&&i%2===0)for(const e of[-1,1])kasten('holz',c+e*(b/2+.02)+(e<0?-b*.4:0),y,0,c+e*(b/2+.02)+(e<0?0:b*.4),y+h,.06,o.laden,'h');}};
  /* Schwalbenschwanz- oder Dreieckzinnen rund um ein Rechteck w×d in Höhe y */
  const zinnen=(w,d,y,col,art,m='ziegel')=>{const det=K.DET;P.seiten(w,d,(i,L)=>{kasten(m,0,0,-.3,L,.35,0,col,'u');const k=Math.max(2,Math.round(L/1.35)),p=L/k;for(let j=0;j<k;j++){const a=j*p+p*.18,b=(j+1)*p-p*.18,w_=(b-a)*.36;
        if(art==='schwalbe'){kasten(m,a,.35,-.28,b,.75,0,col,'u');for(const[x0,x1,xs]of[[a,a+w_,a],[b-w_,b,b]]){kasten(m,x0,.75,-.28,x1,1.1,0,col,'u');if(det<2)P.tri(m,[x0,1.1,0],[x1,1.1,0],[xs,1.55,0],col);}}
        else{kasten(m,a,.35,-.28,b,.95,0,col,'u');if(det<2)P.tri('putz',[a,.95,0],[b,.95,0],[(a+b)/2,1.4,-.1],mal(col,1.1));}}},0,y);};
  /* flaches Hohlziegeldach, First quer zur Gasse oder in die Tiefe; liefert die Höhe */
  const coppi=(w,d,y,col,quer,st=.42)=>P.dach(w,d,y,st,col,quer,false,.42);
  const giebelC=(w,d,y,Hh,m,c,quer)=>P.giebel(w,d,y,Hh,m,c,quer,0,null);
  /* Dachterrasse mit Brüstung und kleinem Aufbau */
  const terrasse=(w,d,y,col,auf)=>{kasten('quader',-w/2+.14,y-.2,-d/2+.14,w/2-.14,y+.02,d/2-.14,[.78,.68,.54],'u');P.seiten(w,d,(i,L)=>{kasten('putz',0,y,-.22,L,y+.6,0,col,'u');kasten('quader',-.03,y+.6,-.26,L+.03,y+.68,.04,[1.06,.96,.78]);});
    if(auf&&K.DET<2){K.wo(-w*.2,y,-d*.18,0,()=>{kasten('putz',-w*.24,0,-d*.24,w*.24,1.9,d*.24,col,'u');kasten('holz',-.35,0,d*.24,.35,1.5,d*.24+.03,HZ,'u');walmC(w*.48,d*.48,1.9,.55,ZI[0]);});}};
  const walmC=(w,d,y,H,col)=>P.walm(w,d,y,H,col,'ziegel',.22);
  /* Kuppel: n Seiten, vier Ringe, Laterne */
  const kuppel=(r,y,h,col,m,n=8)=>{const det=K.DET,nn=det===2?6:n,R=det===2?2:4;for(let j=0;j<R;j++){const a0=j/R*1.45,a1=(j+1)/R*1.45,r0=Math.cos(a0)*r,r1=Math.cos(a1)*r,y0=y+Math.sin(a0)*h,y1=y+Math.sin(a1)*h;
      for(let i=0;i<nn;i++){const p=(k,rr,yy)=>{const w=k/nn*Math.PI*2+Math.PI/nn;return[Math.sin(w)*rr,yy,Math.cos(w)*rr];};q4(m,p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1),[[0,j*.5],[.8,j*.5],[.8,j*.5+.5],[0,j*.5+.5]],mal(col,i%2?.93:1.05));}}
    const top=y+Math.sin(1.45)*h;kasten('quader',-r*.14,top-.1,-r*.14,r*.14,top+r*.34,r*.14,HELL,'u');if(det<2)for(let k=0;k<4;k++)K.wo(0,top+r*.34,0,k*Math.PI/2,()=>P.tri(m,[-r*.18,0,r*.18],[r*.18,0,r*.18],[0,r*.36,0],col));};
  /* runder oder achteckiger Sockel (Tambour) */
  const tambour=(r,y0,y1,col,m,n=8)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.PI/n,b=(i+1)/n*Math.PI*2+Math.PI/n,p=(w,y)=>[Math.sin(w)*r,y,Math.cos(w)*r],l=2*r*Math.sin(Math.PI/n);q4(m,p(a,y0),p(b,y0),p(b,y1),p(a,y1),K.UVP(m,0,0,l,y1-y0),mal(col,[1,.9,.96,.86][i%4]));}};
  const baum=(x,z,r)=>{kasten('holz',x-.09,0,z-.09,x+.09,1.4,z+.09,HZ,'u');for(let i=0;i<(K.DET===2?1:3);i++){const s=r*(1-i*.22),y=1.2+i*r*.55;K.rein(new THREE.Matrix4().makeRotationY(i*.8).setPosition(x,y,z),()=>kasten('stoff',-s,0,-s,s,s*1.1,s,LAUB[i],''));}};
  return{...P,ZI,BRAND,BRAND2,GRAU,OCKER,ROT,CREME,HZ,LADEN,DKL,LAUB,bogen,bfen,zinnen,coppi,giebelC,terrasse,walmC,kuppel,tambour,baum};}
/* ---------------- Italien ---------------- */
/* Stadthaus. o: ge, m 'ziegel'|'stein'|'putz', col, lauben (Bögen im Erdgeschoss), loggia (offenes oberstes Geschoss), zwei (Zwillingsfenster), dach, quer, laden */
function casa(w,d,o){const P=werk(),{K,W1,HELL,f,seiten,sockel,tuer,bogen,bfen,coppi,giebelC,HZ,DKL,CREME}=P,{wo,kasten,mal}=K,det=K.DET,m=o.m||'putz',c=o.col||(m==='putz'?W1:m==='stein'?P.GRAU:P.BRAND),ge=o.ge||0,eg=o.lauben?3.2:2.8,og=2.75,H=eg+og*ge+.25;
  sockel(w,d,.3);
  seiten(w,d,(i,L)=>{if(o.lauben&&i===0){f(m,0,0,L,H,0,c,[.75,.75,1,1]);const n=Math.max(2,Math.floor(L/2.2)),g=L/n;for(let k=0;k<n;k++)bogen(g*(k+.5),0,g*.74,eg-g*.37-.25,{r:m==='ziegel'?mal(c,1.18):HELL,t:.2,rm:m==='ziegel'?'ziegel':'stein',fill:[.16,.13,.11],z:.025});}
    else{f(m,0,0,L,H,0,c,[.75,.75,1,1]);if(i===0){bogen(L*.24,0,1.2,1.9,{r:HELL,fill:mal(HZ,1.1),fm:'holz',t:.18});bogen(L*.7,.9,.7,.9,{r:HELL});}else if(i!==2)bogen(L*.5,.9,.6,1.0,{r:HELL});}
    for(let g=0;g<ge;g++){const y=eg+og*g,oben=g===ge-1;if(det<2)kasten('stein',-.05,y-.08,0,L+.05,y+.06,.1,HELL,'h');
      if(o.loggia&&oben){if(i===0||i===1){f('glas',.25,y+.15,L-.25,y+2.15,.02,[.12,.10,.09]);const n=Math.max(2,Math.round(L/1.5)),q=(L-.5)/n;for(let k=0;k<=n;k++)kasten('stein',.25+k*q-.08,y+.15,0,.25+k*q+.08,y+2.15,.14,CREME,'u');kasten('stein',.1,y+2.15,0,L-.1,y+2.4,.18,CREME,'h');kasten(m,.2,y+.1,0,L-.2,y+.85,.1,mal(c,.9),'h');}}
      else if(i!==2||det<2)bfen(L,y+.75,.85,1.15,i===0?2.0:2.7,{r:m==='ziegel'?mal(c,1.2):HELL,rm:m==='ziegel'?'ziegel':'stein',zwei:o.zwei&&g===0&&i===0,laden:o.laden});}
    kasten('stein',-.08,H-.16,0,L+.08,H,.16,mal(HELL,.92),'h');});
  const Hh=coppi(w,d,H,o.dach,o.quer);giebelC(w,d,H,Hh,m,c,o.quer);
  if(det<2){const s=o.quer?1:-1;P.kamin(s*w*.28,-d*.2,H,H+Hh+.7,1,mal(P.BRAND,.95),'ziegel');}}
/* Geschlechterturm: schmal, hoch, Gerüstlöcher, wenige Öffnungen; oben Zinnen oder flaches Zeltdach */
function torre(w,d,h,o){const P=werk(),{K,HELL,f,seiten,bogen,zinnen,walmC,HZ,DKL,CREME}=P,{kasten,mal}=K,det=K.DET,m=o.m||'ziegel',c=o.col||P.BRAND2;
  seiten(w,d,(i,L)=>{f(m,0,-.4,L,h,0,c,[.72,.72,1.04,1.04]);f('stein',0,-.4,L,2.6,.03,mal(P.GRAU,.9),[.7,.7,1,1]);if(i===0)bogen(L/2,0,1.1,1.8,{r:HELL,fm:'holz',fill:mal(HZ,1),z:.05});
    for(let y=5,n=0;y<h-4;y+=3.3,n++){if(i===0||n%2===i%2)bogen(L*(i===0?.5:.42),y,.55,.9,{r:HELL,t:.12});if(det<2)for(const x of[L*.18,L*.82])f('glas',x-.08,y+1.9,x+.08,y+2.06,.015,[.1,.08,.07]);}
    bogen(L/2,h-3.0,1.0,1.2,{r:HELL});kasten('stein',-.08,h-.45,0,L+.08,h-.2,.14,CREME,'h');});
  if(o.dach){walmC(w,d,h,1.3,o.dach);}else{kasten('stein',-w/2+.1,h-.25,-d/2+.1,w/2-.1,h,d/2-.1,mal(P.GRAU,.8),'u');zinnen(w+.12,d+.12,h-.05,c,'schwalbe',m);}}
function campanile(b,h,col,m){const P=werk(),{K,HELL,f,seiten,bogen,walmC,ZI,CREME}=P,{kasten,mal}=K;
  seiten(b,b,(i,L)=>{f(m,0,-.5,L,h,0,col,[.75,.75,1.04,1.04]);let n=1;for(let y=5.5;y<h-4;y+=4.2,n++){const k=Math.min(3,n),g=L/(k+.4);for(let j=0;j<k;j++)bogen(L/2+(j-(k-1)/2)*g*.86,y,Math.min(.8,g*.7),1.4,{r:HELL});kasten('stein',-.06,y-1.0,0,L+.06,y-.82,.11,CREME,'h');}
    for(const x of[L*.29,L*.71])bogen(x,h-3.4,L*.28,1.8,{r:CREME,t:.18});kasten('stein',-.12,h-.3,0,L+.12,h,.22,CREME,'h');});walmC(b,b,h,b*.55,ZI[1]);}
/* Dom 13,4 × 31,2: Basilika mit gestreifter Front, achteckiger Vierungskuppel, Campanile an der Seite */
function duomo(){const P=werk(),{K,HELL,CREME,f,tri,seiten,bogen,coppi,kuppel,tambour,ZI,BRAND}=P,{wo,kasten,mal,q4,UV}=K,det=K.DET,S=mal(HELL,.98),GR=[.36,.44,.38],xm=3.4,za=-11,zb=13.6,hm=10.5,hs=6.2,xs=5.4;
  for(const s of[-1,1]){wo(s*xm,0,s>0?zb:za,s*Math.PI/2,()=>{const L=zb-za;f('ziegel',0,0,L,hm,0,BRAND);for(let u=2;u<L-1;u+=3.2)bogen(u,hs+1.6,.9,1.3,{r:CREME});kasten('stein',-.05,hm-.25,0,L+.05,hm+.05,.14,CREME,'h');});
    wo(s*xs,0,s>0?zb-.2:za+.6,s*Math.PI/2,()=>{const L=zb-za-.8;f('ziegel',0,-.5,L,hs,0,BRAND);for(let u=2;u<L-1;u+=3.2){bogen(u,1.6,.8,1.9,{r:CREME});if(det<2)kasten('stein',u+1.35,-.3,0,u+1.85,hs-.3,.3,CREME,'u');}kasten('stein',-.05,hs-.2,0,L+.05,hs+.05,.16,CREME,'h');});
    q4('ziegel',...(s>0?[[xs+.25,hs-.05,zb],[xs+.25,hs-.05,za+.6],[xm,hs+1.2,za+.6],[xm,hs+1.2,zb]]:[[-xs-.25,hs-.05,za+.6],[-xs-.25,hs-.05,zb],[-xm,hs+1.2,zb],[-xm,hs+1.2,za+.6]]),UV('ziegel',23,2.4),ZI[0]);}
  const Hh=(()=>{let r;wo(0,0,(zb+za)/2,0,()=>{r=coppi(2*xm,zb-za,hm,ZI[0],false,.5);});return r;})();
  /* Front: helle Streifen, Rundfenster, drei Portale */
  for(const[zz,ry,front]of[[zb,0,1],[za,Math.PI,0]])wo(0,0,zz,ry,()=>{f('stein',-xm,-.5,xm,hm,0,S);tri('stein',[-xm,hm,0],[xm,hm,0],[0,hm+Hh+.15,0],S);if(front){for(const s of[-1,1]){f('stein',s<0?-xs:xm,-.5,s<0?-xm:xs,hs,0,S);tri('stein',[s<0?-xs:xm,hs,0],[s<0?-xm:xs,hs,0],[s*xm,hs+1.3,0],S);}
        for(let y=1.1;y<hm-.3;y+=1.25){const b=y<hs-.4?xs:xm;f('stein',-b,y,b,y+.34,.015,GR);}
        bogen(0,0,2.2,3.0,{r:CREME,t:.45,fm:'holz',fill:mal(P.HZ,1.2),z:.07});for(const s of[-1,1])bogen(s*3.9,0,1.3,2.2,{r:CREME,t:.3,fm:'holz',fill:mal(P.HZ,1),z:.07});
        const R=1.25,cy=7.9,N=det===2?8:14;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(w,r,z_)=>[Math.cos(w)*r,cy+Math.sin(w)*r,z_];tri('glas',p(a,R,.07),p(b,R,.07),[0,cy,.07],[.6,.62,.75]);q4('stein',p(a,R,.1),p(b,R,.1),p(b,R+.34,.1),p(a,R+.34,.1),UV('stein',.6,.3),CREME);}}
      else bogen(0,3,1.4,3.6,{r:CREME});});
  /* Vierung: Tambour und Kuppel */
  wo(0,0,-4.2,0,()=>{tambour(4.3,hm-1,hm+4.4,BRAND,'ziegel');if(det<2)for(let k=0;k<4;k++)wo(0,hm+1.9,0,k*Math.PI/2,()=>wo(0,0,4.0,0,()=>bogen(0,0,.9,1.1,{r:CREME})));tambour(4.55,hm+4.2,hm+4.65,CREME,'stein');kuppel(4.3,hm+4.6,5.0,[1.0,.62,.46],'ziegel');});
  wo(5.0,0,11.2,0,()=>campanile(3.3,24,BRAND,'ziegel'));}
/* Kommunalpalast 10,6 × 14,2: Bögen unten, Zwillingsfenster, Schwalbenschwanzzinnen, Stadtturm */
function comune(){const P=werk(),{K,HELL,CREME,f,seiten,bogen,bfen,zinnen,BRAND,GRAU}=P,{wo,kasten,mal}=K,det=K.DET,w=9.8,d=13.2,h=10.2;
  seiten(w,d,(i,L)=>{f('ziegel',0,-.4,L,h,0,BRAND,[.75,.75,1.03,1.03]);const n=Math.max(2,Math.floor(L/2.8)),g=L/n;for(let k=0;k<n;k++)bogen(g*(k+.5),0,g*.72,2.5,{r:CREME,t:.3,fill:[.13,.11,.09]});
    kasten('stein',-.08,4.3,0,L+.08,4.55,.14,CREME,'h');bfen(L,5.4,1.35,2.0,i===2?4:3.0,{zwei:1,r:CREME});});
  kasten('stein',-w/2+.2,h-.3,-d/2+.2,w/2-.2,h,d/2-.2,mal(GRAU,.75),'u');zinnen(w+.3,d+.3,h,BRAND,'schwalbe');
  wo(-w/2+2.0,0,-d/2+2.0,0,()=>{const b=3.7,H=21;seiten(b,b,(i,L)=>{f('ziegel',0,h-.3,L,H,0,P.BRAND2);bogen(L/2,H-3.3,1.1,1.6,{r:CREME});if(i===0&&det<2){f('putz',L/2-.8,13.2,L/2+.8,14.8,.03,[1.2,1.14,.95]);f('glas',L/2-.05,13.9,L/2+.05,14.55,.05,[.1,.08,.07]);f('glas',L/2,13.9,L/2+.55,14.0,.052,[.1,.08,.07]);}});
    zinnen(b+.5,b+.5,H,P.BRAND2,'schwalbe');kasten('holz',-.05,H,-.05,.05,H+3,.05,P.EISEN,'u');});}
/* offene Loggia 8,8 × 13,4: Pfeiler, Bögen, Stände */
function loggia(){const P=werk(),{K,CREME,f,seiten,bogen,walmC,ZI,BRAND,HZ}=P,{kasten,mal}=K,det=K.DET,w=8.6,d=13,h=4.4;
  for(const x of[-w/2+.3,w/2-.3])for(let i=0;i<5;i++){const z=-d/2+.3+i*(d-.6)/4;kasten('stein',x-.3,-.3,z-.3,x+.3,h-1.1,z+.3,CREME,'u');kasten('stein',x-.42,h-1.1,z-.42,x+.42,h-.9,z+.42,mal(CREME,.9));}
  seiten(w,d,(i,L)=>{kasten('ziegel',0,h-.9,-.5,L,h,0,BRAND,'');kasten('stein',-.1,h-.05,-.55,L+.1,h+.2,.15,CREME);});walmC(w,d,h+.2,2.2,ZI[2]);
  for(const s of[-1,1])for(let i=0;i<4;i++){const z=-4.4+i*2.9;kasten('holz',s*2-.7,0,z-.9,s*2+.7,.85,z+.9,mal(HZ,1.4),'u');if(det<2)kasten('stoff',s*2-.55,.85,z-.75,s*2+.55,1.12,z+.75,[[.62,.2,.14],[.5,.5,.2],[.8,.58,.2],[.3,.34,.5]][(i+(s>0?1:0))%4],'u');}}
function pieve(){const P=werk(),{K,CREME,HELL,f,tri,seiten,bogen,coppi,ZI,BRAND,GRAU}=P,{wo,kasten,mal}=K,w=6.6,d=12.4,h=5.2;
  seiten(w,d,(i,L)=>{f('stein',0,-.5,L,h,0,GRAU,[.75,.75,1,1]);if(i===1||i===3)for(let u=2.2;u<L-1.4;u+=3)bogen(u,1.8,.55,1.6,{r:HELL});if(i===0){bogen(L/2,0,1.6,2.3,{r:CREME,t:.3,fm:'holz',fill:mal(P.HZ,1.1),z:.05});bogen(L/2,3.6,.8,.5,{r:CREME});}});
  const Hh=coppi(w,d,h,ZI[1],false,.55);for(const[zz,ry]of[[d/2,0],[-d/2,Math.PI]])wo(0,0,zz,ry,()=>tri('stein',[-w/2,h,0],[w/2,h,0],[0,h+Hh,0],GRAU));
  wo(2.2,0,-d/2+1.2,0,()=>campanile(2.2,13,GRAU,'stein'));}
/* ---------------- Christliches Iberien ---------------- */
/* Haus mit Kalkputz oder Stein; hof: vorn eine Mauer mit Bogentor und ein Baum, das Haus im L dahinter; galerie: Holzgalerie im Obergeschoss */
function casaES(w,d,o){const P=werk(),{K,W1,HELL,CREME,f,seiten,sockel,bogen,fen,coppi,giebelC,HZ,DKL,baum}=P,{wo,kasten,mal}=K,det=K.DET,m=o.stein?'stein':'putz',c=o.stein?P.OCKER:W1,ge=o.ge||0,eg=2.8,og=2.6,H=eg+og*ge+.25;
  const haus=(bw,bd,quer)=>{seiten(bw,bd,(i,L)=>{f(m,0,-.4,L,H,0,c,[.78,.78,1,1]);f('stein',0,-.4,L,.55,.02,[.72,.62,.46]);if(i===0){bogen(L*.3,0,1.15,1.7,{r:P.OCKER,t:.26,fm:'holz',fill:mal(HZ,1),z:.04});if(L>3.6)fen(L*.66,1.1,.6,.75,'blei');}else if(i!==2&&det<2)fen(L*.5-.3,1.2,.6,.7,'blei');
        for(let g=0;g<ge;g++){const y=eg+og*g;if(i!==2||det<2){const n=Math.max(1,Math.floor(L/2.2));for(let k=0;k<n;k++)fen(L*(k+.5)/n-.36,y+.8,.72,1.05,'blei',k%2===0?P.LADEN[(g+k+i)%4]:null);}}
        if(o.galerie&&i===0&&ge){const y=eg+og*(ge-1)+.05;kasten('holz',.1,y,0,L-.1,y+.16,.75,mal(HZ,1.1));for(let x=.2;x<L;x+=(L-.4)/Math.max(2,Math.round(L/1.5)))kasten('holz',x-.07,y+.16,.62,x+.07,y+2.35,.75,mal(HZ,1.2),'u');kasten('holz',.1,y+1.0,.66,L-.1,y+1.1,.74,HZ);kasten('holz',.05,y+2.35,0,L-.05,y+2.5,.8,mal(HZ,1.1));}});
    const Hh=coppi(bw,bd,H,o.dach,quer,.4);giebelC(bw,bd,H,Hh,m,c,quer);if(det<2)P.kamin(bw*.26,-bd*.18,H,H+Hh+.6,1,c,m);};
  if(!o.hof){sockel(w,d,.3);haus(w,d,o.quer);return;}
  const hd=d*.56,fw=w*.44;wo(0,0,-d/2+hd/2,0,()=>haus(w,hd,true));wo(w/2-fw/2,0,d/2-(d-hd)/2,0,()=>{const H2=H;seiten(fw,d-hd,(i,L)=>{f(m,0,-.4,L,H2-.4,0,c,[.78,.78,1,1]);if(i===0)fen(L*.5-.3,1.2,.6,.8,'blei');});const Hh=coppi(fw,d-hd,H2-.4,o.dach,false,.4);giebelC(fw,d-hd,H2-.4,Hh,m,c,false);});
  const x1=w/2-fw;kasten(m,-w/2,-.4,d/2-.32,x1,2.5,d/2,mal(c,.97),'u');kasten('ziegel',-w/2-.05,2.5,d/2-.4,x1+.05,2.68,d/2+.08,o.dach);kasten(m,-w/2,-.4,-d/2+hd,-w/2+.32,2.5,d/2-.32,mal(c,.94),'u');
  wo((-w/2+x1)/2,0,d/2+.01,0,()=>bogen(0,0,1.2,1.75,{r:P.OCKER,t:.3,fm:'holz',fill:mal(HZ,1.1),z:.02}));baum((-w/2+x1)/2,(-d/2+hd+d/2)/2-.2,.85);}
function turmhaus(w,d,h){const P=werk(),{K,HELL,CREME,f,seiten,bogen,zinnen,OCKER,HZ}=P,{kasten,mal}=K;
  seiten(w,d,(i,L)=>{f('stein',0,-.4,L,h,0,OCKER,[.72,.72,1.03,1.03]);if(i===0)bogen(L/2,0,1.2,1.7,{r:CREME,t:.45,fm:'holz',fill:mal(HZ,1),z:.04});for(let y=4;y<h-3;y+=3.4)bogen(L*(i%2?.35:.62),y,.5,.8,{r:CREME});bogen(L/2,h-2.8,.9,1.2,{r:CREME});kasten('stein',-.07,h-.3,0,L+.07,h-.1,.12,CREME,'h');});
  kasten('stein',-w/2+.1,h-.3,-d/2+.1,w/2-.1,h,d/2-.1,mal(P.GRAU,.8),'u');zinnen(w+.1,d+.1,h,OCKER,'pyramide','stein');}
/* Kirche 13,4 × 31,2: Saalkirche aus gelbem Stein, Strebepfeiler, Apsis, eckiger Glockenturm an der Westfront, Glockengiebel am Chor */
function iglesia(){const P=werk(),{K,HELL,CREME,f,tri,seiten,bogen,coppi,walmC,ZI,OCKER,HZ}=P,{wo,kasten,mal,q4,UV}=K,det=K.DET,w=9.4,za=-10,zb=9,h=9.4;
  wo(0,0,(za+zb)/2,0,()=>{seiten(w,zb-za,(i,L)=>{f('stein',0,-.5,L,h,0,OCKER,[.75,.75,1.02,1.02]);if(i===1||i===3)for(let u=2.4;u<L-1;u+=4.2){bogen(u,4.6,.8,2.0,{r:CREME});kasten('stein',u+1.6,-.4,0,u+2.6,h-1.4,.95,mal(OCKER,.93),'u');}kasten('stein',-.08,h-.3,0,L+.08,h,.2,CREME,'h');});
    const Hh=coppi(w,zb-za,h,ZI[0],false,.55);P.giebel(w,zb-za,h,Hh,'stein',OCKER,false,0,null);});
  const n=5,p=(i,r)=>{const a=-Math.PI/2+Math.PI*i/n;return[Math.sin(a)*r,za-Math.cos(a)*r];};
  for(let i=0;i<n;i++){const a=p(i,3.9),b=p(i+1,3.9),l=Math.hypot(b[0]-a[0],b[1]-a[1]);wo(a[0],0,a[1],Math.atan2(a[1]-b[1],b[0]-a[0]),()=>{f('stein',0,-.5,l,7.6,0,OCKER);bogen(l/2,3.6,.6,1.8,{r:CREME});});const A=p(i,4.3),B=p(i+1,4.3);tri('ziegel',[A[0],7.5,A[1]],[B[0],7.5,B[1]],[0,10,za],mal(ZI[1],i%2?.93:1.04));}
  wo(0,0,zb+.02,0,()=>{for(let k=0;k<3;k++)bogen(0,0,3.4-k*.7,2.9,{r:k%2?OCKER:CREME,t:.3,fm:'holz',fill:mal(HZ,1),z:.03+k*.05});});
  wo(-3.8,0,zb+3.4,0,()=>{const b=5,H=20;
    seiten(b,b,(i,L)=>{f('stein',0,-.5,L,H,0,OCKER,[.75,.75,1.03,1.03]);if(i===0)bogen(L/2,0,1.1,1.9,{r:CREME,fm:'holz',fill:mal(HZ,1),z:.04});for(const y of[7,11.5])bogen(L/2,y,.8,1.5,{r:CREME});for(const x of[L*.3,L*.7])bogen(x,H-4,L*.27,2.2,{r:CREME,t:.22});for(const y of[6,14.5,H-.3])kasten('stein',-.1,y,0,L+.1,y+.3,.16,CREME,'h');});walmC(b,b,H,3.0,ZI[3]);kasten('holz',-.05,H+2.6,-.05,.05,H+4.4,.05,P.EISEN,'u');kasten('holz',-.4,H+3.6,-.04,.4,H+3.75,.04,P.EISEN);});
  wo(2.4,0,zb+2.2,0,()=>{kasten('stein',-2.2,-.4,-1.8,2.2,3.2,1.8,mal(OCKER,.95),'u');for(const x of[-1.3,0,1.3])wo(x,0,1.81,0,()=>bogen(0,0,1.0,1.9,{r:CREME,t:.18}));wo(0,0,0,0,()=>coppi(4.4,3.6,3.2,ZI[2],true,.35));});}
function ermita(){const P=werk(),{K,W1,CREME,f,tri,seiten,bogen,coppi,ZI,OCKER,HZ}=P,{wo,kasten,mal}=K,w=6.4,d=12,h=4.6;
  seiten(w,d,(i,L)=>{f('putz',0,-.5,L,h,0,W1,[.8,.8,1,1]);if(i===1||i===3)for(let u=2.5;u<L-1.4;u+=3.4){bogen(u,2,.55,1.2,{r:OCKER});kasten('stein',u+1.3,-.4,0,u+1.9,h-.8,.55,OCKER,'u');}if(i===0){bogen(L/2,0,1.6,2.2,{r:OCKER,t:.35,fm:'holz',fill:mal(HZ,1.1),z:.05});}});
  const Hh=coppi(w,d,h,ZI[0],false,.5);wo(0,0,-d/2,Math.PI,()=>tri('putz',[-w/2,h,0],[w/2,h,0],[0,h+Hh,0],W1));
  wo(0,0,d/2,0,()=>{tri('putz',[-w/2,h,0],[w/2,h,0],[0,h+Hh,0],W1);kasten('putz',-1.7,h+Hh*.45,-.35,1.7,h+Hh+1.9,.05,W1,'u');tri('putz',[-1.9,h+Hh+1.9,.05],[1.9,h+Hh+1.9,.05],[0,h+Hh+3.0,.05],W1);kasten('stein',-1.9,h+Hh+1.85,-.4,1.9,h+Hh+2.05,.12,OCKER);for(const x of[-.75,.75])wo(x,0,.06,0,()=>bogen(0,h+Hh+.4,.8,.8,{r:OCKER}));});}
/* Lonja mit Arkaden 10,6 × 14,2 */
function lonja(){const P=werk(),{K,W1,CREME,f,seiten,bogen,bfen,walmC,ZI,OCKER,HZ}=P,{wo,kasten,mal}=K,w=9.8,d=13.2,h=8;
  seiten(w,d,(i,L)=>{f('stein',0,-.4,L,4,0,OCKER,[.72,.72,1,1]);const n=Math.max(2,Math.floor(L/2.7)),g=L/n;for(let k=0;k<n;k++)bogen(g*(k+.5),0,g*.74,2.2,{r:CREME,t:.28,fill:[.14,.11,.09]});f('putz',0,4,L,h,0,W1);bfen(L,4.9,1.0,1.4,2.6,{r:OCKER,laden:P.LADEN[1]});kasten('stein',-.08,3.95,0,L+.08,4.15,.13,CREME,'h');kasten('stein',-.1,h-.18,0,L+.1,h+.02,.2,OCKER,'h');});
  walmC(w,d,h,2.6,ZI[0]);wo(0,0,d/2-.3,0,()=>{kasten('stein',-1.4,h,-.3,1.4,h+2.2,.05,OCKER,'u');wo(0,0,.06,0,()=>bogen(0,h+.4,1.0,.9,{r:CREME}));P.tri('stein',[-1.6,h+2.2,.05],[1.6,h+2.2,.05],[0,h+3.2,.05],OCKER);});}
/* ---------------- Al-Andalus ---------------- */
/* weißes Haus: wenige kleine Fenster, Hufeisentür; dach: flache Terrasse oder flache Ziegel; hof: vier Flügel um einen Hof */
function casaAL(w,d,o){const P=werk(),{K,W1,f,seiten,sockel,bogen,terrasse,coppi,giebelC,ZI,OCKER,ROT,CREME,HZ,DKL,baum,walmC}=P,{wo,kasten,mal}=K,det=K.DET,ge=o.ge||0,eg=2.9,og=2.6,H=eg+og*ge;
  const wand=(L,i,vorn)=>{f('putz',0,-.4,L,H,0,W1,[.82,.82,1.03,1.03]);f('quader',0,-.4,L,.45,.015,[.86,.68,.48]);
    if(vorn&&i===0){const x=L*(o.hof?.5:.34);bogen(x,0,1.15,1.6,{huf:.5,r:ROT,r2:CREME,rm:'putz',t:.3,fm:'holz',fill:mal(HZ,1),z:.04});if(det<2)kasten('putz',x-1.0,2.7,0,x+1.0,2.82,.1,OCKER,'h');}
    for(let g=0;g<=ge;g++){const y=g===0?1.5:eg+og*(g-1)+1.0;if(g===0&&i===0)continue;if(i===2&&det)continue;const n=Math.max(1,Math.floor(L/2.8));for(let k=0;k<n;k++){const x=L*(k+.5)/n+((g+k+i)%2?.3:-.3);f('glas',x-.22,y,x+.22,y+(g?.7:.45),.02,[.12,.10,.08]);if(det<2){kasten('quader',x-.3,y-.1,0,x+.3,y,.1,CREME,'h');if(!det&&g)for(const u of[-.1,.1])f('holz',x+u-.02,y,x+u+.02,y+.7,.04,HZ);}}}};
  if(o.hof){const b=Math.min(w,d)*.3;const fl=(x,z,fw,fd,H2,auf)=>wo(x,0,z,0,()=>{seiten(fw,fd,(i,L)=>{f('putz',0,-.4,L,H2,0,W1,[.82,.82,1.03,1.03]);if(i===2&&det<2)for(let k=0;k<2;k++)f('glas',L*(k+.3)/2-.2,1.4,L*(k+.3)/2+.2,2.0,.02,[.12,.1,.08]);});if(auf)terrasse(fw,fd,H2,W1);else{const q=fw>fd,Hh=coppi(fw,fd,H2,o.dach,q,.45);giebelC(fw,fd,H2,Hh,'putz',W1,q);}});
    fl(0,-d/2+b/2,w,b,H,false);fl(-w/2+b/2,0,b,d-2*b,H-.6,o.terr);fl(w/2-b/2,0,b,d-2*b,H-.6,true);wo(0,0,d/2-b/2,0,()=>{seiten(w,b,(i,L)=>wand(L,i,i===0));terrasse(w,b,H,W1);});
    kasten('quader',-w/2+b,-.1,-d/2+b,w/2-b,.06,d/2-b,[.8,.62,.45],'u');baum(0,0,Math.min(.8,(w-2*b)*.3));return;}
  seiten(w,d,(i,L)=>wand(L,i,true));
  if(o.erker&&det<2){const y=eg+.3;kasten('putz',w*.02,y,d/2,w*.4,y+2.0,d/2+.55,mal(W1,.97),'o');kasten('holz',w*.06,y+.55,d/2+.55,w*.36,y+1.5,d/2+.6,HZ,'h');walmC2(P,w*.21,d/2+.28,w*.44,.8,y+2.0);}
  if(o.ziegel){const Hh=coppi(w,d,H,o.dach,o.quer,.4);giebelC(w,d,H,Hh,'putz',W1,o.quer);}else terrasse(w,d,H,W1,o.auf);}
function walmC2(P,x,z,b,t,y){const{K,ZI}=P;K.wo(x,0,z,0,()=>P.walmC(b-.3,t-.3,y,.35,ZI[0]));}
function minarett(b,h){const P=werk(),{K,W1,f,seiten,bogen,zinnen,kuppel,OCKER,ROT,CREME,HZ}=P,{wo,kasten,mal}=K,det=K.DET;
  seiten(b,b,(i,L)=>{f('stein',0,-.5,L,h,0,OCKER,[.75,.75,1.03,1.03]);if(i===0)bogen(L/2,0,1.0,1.6,{huf:.5,r:ROT,r2:CREME,fm:'holz',fill:mal(HZ,1),z:.04});
    for(let y=4.5;y<h-6;y+=4.2)bogen(L*(i%2?.38:.6),y,.55,.8,{huf:.5,r:ROT,r2:CREME,t:.18});
    /* Rautenfeld unter der Galerie */if(det<2){f('putz',.45,h-5.2,L-.45,h-2.4,.02,[1.05,.80,.56]);const n=4,q=(L-.9)/n;for(let k=0;k<n;k++)for(let j=0;j<3;j++){const x=.45+q*(k+.5),y=h-5.2+.93*(j+.5);K.rein(new THREE.Matrix4().makeRotationZ(Math.PI/4).setPosition(x,y,0),()=>f('stein',-.24,-.24,.24,.24,.04,(j+k)%2?OCKER:CREME));}}
    for(const x of[L*.33,L*.67])bogen(x,h-2.0,L*.22,.8,{huf:.5,r:ROT,r2:CREME,t:.15});kasten('stein',-.1,h-.3,0,L+.1,h-.05,.18,CREME,'h');});
  zinnen(b+.2,b+.2,h-.1,OCKER,'pyramide','stein');
  const b2=b*.55;seiten(b2,b2,(i,L)=>{f('putz',0,h-.3,L,h+3.2,0,W1);bogen(L/2,h+.8,L*.42,1.0,{huf:.5,r:ROT,r2:CREME,t:.14});kasten('stein',-.08,h+3.1,0,L+.08,h+3.3,.12,CREME,'h');});kuppel(b2*.56,h+3.3,b2*.7,[.45,.66,.56],'ziegel',8);
  if(det<2){kasten('holz',-.04,h+3.3+b2*.7,-.04,.04,h+6.4+b2*.5,.04,[.9,.7,.3],'u');for(const[y,r]of[[h+4.6+b2*.5,.3],[h+5.3+b2*.5,.2],[h+5.85+b2*.5,.13]])kasten('putz',-r,y,-r,r,y+r*1.6,r,[1.2,.9,.35]);}}
/* Freitagsmoschee 13,4 × 31,2: Orangenhof vorn, Betsaal mit vier Satteldächern hinten, Minarett am Hof */
function moschee(){const P=werk(),{K,W1,f,tri,seiten,bogen,zinnen,coppi,ZI,OCKER,ROT,CREME,HZ,baum}=P,{wo,kasten,mal}=K,det=K.DET,w=13,za=-15.4,zm=1.5,zb=15.4,h=6.2;
  wo(0,0,(za+zm)/2,0,()=>{const d=zm-za;seiten(w,d,(i,L)=>{f('putz',0,-.5,L,h,0,W1,[.82,.82,1.02,1.02]);if(i===0){const n=5,g=L/n;for(let k=0;k<n;k++)bogen(g*(k+.5),0,g*.6,2.3,{huf:.45,r:ROT,r2:CREME,rm:'putz',t:.3,fill:[.14,.11,.09]});}else for(let u=2;u<L-1;u+=2.8)bogen(u,3.4,.7,.7,{huf:.5,r:ROT,r2:CREME,t:.16});
      for(let u=1.6;u<L-.6;u+=3.2)kasten('stein',u-.3,-.4,0,u+.3,h-.5,.32,OCKER,'u');});
    const dw=w/4;for(let k=0;k<4;k++)wo(-w/2+dw*(k+.5),0,0,0,()=>{const Hh=coppi(dw-.3,d,h,ZI[k%2],false,.62);for(const[zz,ry]of[[d/2,0],[-d/2,Math.PI]])wo(0,0,zz,ry,()=>tri('putz',[-dw/2,h,0],[dw/2,h,0],[0,h+Hh+.1,0],W1));});});
  /* Hof: Mauer mit Dreieckzinnen, Tor, Orangenbäume, Brunnen */
  for(const[x0,z0,x1,z1]of[[-w/2,zm,-w/2+.5,zb],[w/2-.5,zm,w/2,zb],[-w/2+.5,zb-.5,-1.5,zb],[1.5,zb-.5,w/2-.5,zb]]){kasten('putz',x0,-.4,z0,x1,3.4,z1,W1,'u');if(det<2){const lx=x1-x0>1,L=lx?x1-x0:z1-z0;for(let u=.6;u<L-.3;u+=1.2){const x=lx?x0+u:(x0+x1)/2,z=lx?(z0+z1)/2:z0+u;kasten('putz',x-.25,3.4,z-.25,x+.25,3.8,z+.25,W1,'u');P.tri('putz',[x-.3,3.8,z+.26],[x+.3,3.8,z+.26],[x,4.2,z],OCKER);}}}
  wo(0,0,zb-.25,0,()=>{for(const x of[-1.75,1.75])kasten('stein',x-.45,-.4,-.55,x+.45,4.6,.45,OCKER,'u');kasten('stein',-2.2,3.6,-.55,2.2,5.2,.45,OCKER,'');wo(0,0,.46,0,()=>bogen(0,0,2.0,2.3,{huf:.55,r:ROT,r2:CREME,rm:'putz',t:.42,fill:[.12,.09,.07]}));zinnen(4.2,.9,5.2,OCKER,'pyramide','stein');});
  kasten('quader',-w/2+.5,-.1,zm,w/2-.5,.05,zb-.5,[.82,.62,.44],'u');for(const x of[-3.6,0,3.6])for(const z of[5,8.6,12.2])if(!(x<0&&z>9))baum(x,z,.85);
  wo(-4.2,0,12.6,0,()=>minarett(4.4,19));}
function mezquita(){const P=werk(),{K,W1,seiten,f,bogen,terrasse,kuppel,tambour,OCKER,ROT,CREME,HZ}=P,{wo,kasten,mal}=K;
  seiten(7,7,(i,L)=>{f('putz',0,-.5,L,5,0,W1,[.82,.82,1.02,1.02]);if(i===0)bogen(L/2,0,1.5,2.1,{huf:.5,r:ROT,r2:CREME,rm:'putz',t:.35,fm:'holz',fill:mal(HZ,1),z:.04});else bogen(L/2,2.6,.8,.9,{huf:.5,r:ROT,r2:CREME,t:.18});});terrasse(7,7,5,W1);tambour(2.7,5,6.3,W1,'putz');kuppel(2.6,6.3,2.4,[1.25,1.2,1.05],'putz',10);
  wo(2,0,-5,0,()=>minarett(2.4,10));}
/* Funduq 10,6 × 14,2: Herberge und Lager um einen Hof, Bogentor */
function funduq(){const P=werk(),{K,W1,f,seiten,bogen,terrasse,coppi,giebelC,ZI,OCKER,ROT,CREME,HZ,baum}=P,{wo,kasten,mal}=K,w=10,d=13.4,b=2.9,h=5.8;
  for(const[x,z,fw,fd,q]of[[0,-d/2+b/2,w,b,true],[-w/2+b/2,0,b,d-2*b,false],[w/2-b/2,0,b,d-2*b,false]])wo(x,0,z,0,()=>{seiten(fw,fd,(i,L)=>{f('putz',0,-.4,L,h,0,W1,[.82,.82,1,1]);for(let u=1.3;u<L-.8;u+=2.3){bogen(u,.2,1.2,1.7,{huf:.45,r:OCKER,t:.2,fill:[.15,.12,.1]});bogen(u,3.6,.6,.8,{huf:.5,r:ROT,r2:CREME,t:.12});}});const Hh=coppi(fw,fd,h,ZI[2],q,.4);giebelC(fw,fd,h,Hh,'putz',W1,q);});
  wo(0,0,d/2-b/2,0,()=>{seiten(w,b,(i,L)=>{f('putz',0,-.4,L,h,0,W1,[.82,.82,1,1]);if(i===0){bogen(L/2,0,2.2,2.6,{huf:.5,r:ROT,r2:CREME,rm:'putz',t:.45,fill:[.12,.09,.07]});kasten('putz',L/2-1.9,4.5,0,L/2+1.9,4.7,.14,OCKER,'h');for(const x of[1.3,L-1.3])bogen(x,3.3,.7,.8,{huf:.5,r:ROT,r2:CREME,t:.14});}});terrasse(w,b,h,W1);});
  kasten('quader',-w/2+b,-.1,-d/2+b,w/2-b,.05,d/2-b,[.82,.62,.44],'u');baum(0,0,.8);}
/* ---------------- Muster: [w, d, Klasse nach Höhe, bauen] ---------------- */
function muster(volk){const P=werk(),{ZI,GRAU,BRAND,BRAND2}=P,
    it=(w,d,o)=>()=>casa(w,d,o),es=(w,d,o)=>()=>casaES(w,d,o),al=(w,d,o)=>()=>casaAL(w,d,o);
  if(volk==='it')return[
    [4.8,5.0,0,it(4.8,5,{dach:ZI[0]})],[6.2,5.6,0,it(6.2,5.6,{m:'stein',dach:ZI[1],quer:true})],
    [5.0,6.2,1,it(5,6.2,{ge:1,dach:ZI[2],laden:P.LADEN[0]})],[6.6,6.6,1,it(6.6,6.6,{ge:1,m:'ziegel',dach:ZI[0],lauben:1,zwei:1,quer:true})],
    [4.6,5.6,2,()=>torre(4.4,4.8,19,{})],[5.6,6.6,2,it(5.6,6.6,{ge:2,dach:ZI[3],laden:P.LADEN[1],loggia:1})],[7.2,6.6,2,it(7.2,6.6,{ge:2,m:'ziegel',dach:ZI[1],lauben:1,zwei:1,quer:true})],[5.2,6.0,2,()=>torre(4.6,5.0,14.5,{m:'stein',col:GRAU,dach:ZI[1]})]];
  if(volk==='es')return[
    [4.8,5.0,0,es(4.8,5,{dach:ZI[0]})],[6.6,7.0,0,es(6.6,7,{dach:ZI[1],hof:1})],
    [5.2,6.2,1,es(5.2,6.2,{ge:1,dach:ZI[2]})],[6.8,7.2,1,es(6.8,7.2,{ge:1,dach:ZI[0],hof:1,stein:1})],[6.0,6.4,1,es(6,6.4,{ge:1,dach:ZI[3],stein:1,quer:true})],
    [6.4,6.6,2,es(6.4,6.6,{ge:2,dach:ZI[1],galerie:1,quer:true})],[5.2,6.4,2,es(5.2,6.4,{ge:2,dach:ZI[0],stein:1})],[5.0,5.6,2,()=>turmhaus(4.8,5.2,12.5)]];
  return[
    [4.8,5.0,0,al(4.8,5,{})],[6.6,6.8,0,al(6.6,6.8,{hof:1,dach:ZI[0]})],
    [5.2,6.0,1,al(5.2,6,{ge:1,auf:1})],[7.0,7.0,1,al(7,7,{ge:1,hof:1,dach:ZI[1],terr:1})],[5.6,6.4,1,al(5.6,6.4,{ge:1,ziegel:1,dach:ZI[2],quer:true,erker:1})],
    [5.0,6.2,2,al(5,6.2,{ge:2,erker:1})],[7.0,7.0,2,al(7,7,{ge:2,hof:1,dach:ZI[3]})],[6.0,6.4,2,al(6,6.4,{ge:2,ziegel:1,dach:ZI[0]})]];}
function grosse(volk){if(volk==='it')return{kirche:[13.4,31.2,duomo],kapelle:[8,14,pieve],rathaus:[10.6,14.2,comune],zunft:[9,10.6,()=>casa(8.4,9.8,{ge:2,m:'ziegel',dach:werk().ZI[1],lauben:1,zwei:1})],speicher:[8.8,13.4,loggia]};
  if(volk==='es')return{kirche:[13.4,31.2,iglesia],kapelle:[8,14,ermita],rathaus:[10.6,14.2,lonja],zunft:[9,10.6,()=>casaES(8.4,9.8,{ge:2,dach:werk().ZI[0],hof:1,stein:1})],speicher:[8.8,13.4,()=>casaES(8.2,12.8,{ge:1,dach:werk().ZI[2],stein:1,quer:false})]};
  return{kirche:[13.4,31.2,moschee],kapelle:[8,14,mezquita],rathaus:[10.6,14.2,funduq],zunft:[9,10.6,()=>casaAL(8.6,10,{ge:1,hof:1,dach:werk().ZI[1]})],speicher:[8.8,13.4,funduq]};}
return{muster,grosse,putz,werk};})();
