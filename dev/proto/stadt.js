/* Umkämpfte Stadt (27.12.2026): Bebauungsplan und Kleinkram. plan() rechnet nur Grundrisse (ohne Three.js, in Node prüfbar): große Bauten, geschlossene Straßenfronten,
   Hinterhäuser und Höfe in den Blöcken, die RI.haus() als bebaubar kennt. Straßen, Gasse und Markt bleiben, wie das Spiel sie kennt. kram() baut daraus Höfe, Schuppen, Gärten,
   Marktstände, Rinnen und die Vorstadt als wenige feste Netze. */
const STADTBAU=(()=>{
const PI=Math.PI,TAU=PI*2;
/* o={RI,s:Richtung,ep,rnd,sperr:[schon gesetzte Rechtecke],gross:[{art,w,d,ort:'markt'|'kirche'|'block'|'rand',pflicht}]}; Rechteck: {x,z,ry,c,s,hb,ht}, Vorderseite nach (s,c) */
function plan(o){const{RI,rnd:z}=o,wahl=a=>a[Math.floor(z()*a.length)],zw=(a,b)=>a+(b-a)*z();
  const BX=o.sperr||[],GR=[],HA=[],HOF=[],LUE=[],A={gross:GR,haeuser:HA,hof:HOF,luecken:LUE,box:BX};
  /* Baufläche einmal im Halbmeterraster, danach nur noch nachsehen */
  const HW=RI.rmax||112,HN=Math.ceil(HW*4)+1,HR=new Float32Array(HN*HN);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HR[j*HN+i]=RI.haus(RI.cx-HW+i*.5,RI.cz-HW+j*.5,0);
  const haus=(x,zz)=>{const i=Math.round((x-RI.cx+HW)*2),j=Math.round((zz-RI.cz+HW)*2);return i<0||j<0||i>=HN||j>=HN?0:HR[j*HN+i];};
  const kasten=(x,zz,ry,b,t)=>({x,z:zz,ry,c:Math.cos(ry),s:Math.sin(ry),hb:b/2,ht:t/2});
  const punkt=(b,u,v)=>[b.x+u*b.hb*b.c+v*b.ht*b.s,b.z-u*b.hb*b.s+v*b.ht*b.c];
  const innen=(b,pad)=>{const nu=Math.max(1,Math.ceil(b.hb/.9)),nv=Math.max(1,Math.ceil(b.ht/.9));for(let i=-nu;i<=nu;i++)for(let j=-nv;j<=nv;j++){if(Math.abs(i)<nu&&Math.abs(j)<nv&&(i+j&1))continue;const p=punkt(b,i/nu,j/nv);if(haus(p[0],p[1])<=(pad||0))return false;}return true;};
  const trifft=(a,b,tol)=>{const dx=b.x-a.x,dy=b.z-a.z,r=Math.hypot(a.hb,a.ht)+Math.hypot(b.hb,b.ht);if(dx*dx+dy*dy>r*r)return false;
    for(const[p,q]of[[a,b],[b,a]])for(const[ex,ez,l]of[[p.c,-p.s,p.hb],[p.s,p.c,p.ht]]){const w=Math.abs(q.c*ex-q.s*ez)*q.hb+Math.abs(q.s*ex+q.c*ez)*q.ht;if(Math.abs(dx*ex+dy*ez)>l+w-tol)return false;}return true;};
  const passt=(b,pad,tol)=>innen(b,pad)&&!BX.some(q=>trifft(b,q,q.art?.02:tol==null?.12:tol));
  const nimm=(b,m)=>{Object.assign(b,m||{});BX.push(b);return b;};
  /* freie Fläche im Raster, für die Suche nach Bauplätzen */
  const R0=Math.ceil(RI.rmax||110),FR=[];for(let i=-R0;i<=R0;i+=2)for(let j=-R0;j<=R0;j+=2){const x=RI.cx+i,zz=RI.cz+j,h=haus(x,zz);if(h>2)FR.push([x,zz,h]);}
  /* nächste Kante eines Blocks: Richtung zur Straße, Gasse oder zum Markt */
  const kante=(x,zz)=>{const e=.7,h=RI.haus(x,zz,0),gx=RI.haus(x+e,zz,0)-h,gz=RI.haus(x,zz+e,0)-h;return Math.atan2(-gx,-gz);};
  const markt=(a)=>{const q=RI.mr(a);return[RI.cx+Math.sin(a)*q,RI.cz-o.s*Math.cos(a)*q];};
  const marktP=a=>{const p=markt(a),q=markt(a+.02),l=Math.hypot(q[0]-p[0],q[1]-p[1]);let nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;if(nx*(p[0]-RI.cx)+nz*(p[1]-RI.cz)<0){nx=-nx;nz=-nz;}return[p[0],p[1],nx,nz];};
  /* ---- große Bauten ---- */
  for(const g of o.gross){let best=null,bw=1e9;
    if(g.ort==='markt'){for(let k=0;k<90;k++){const a=(k+z()*.6)/90*TAU,[x,zz,nx,nz]=marktP(a),b=kasten(x+nx*(g.d/2+.25),zz+nz*(g.d/2+.25),Math.atan2(-nx,-nz),g.w,g.d);const w=z()+(g.fern&&GR.length?-Math.min(1.4,Math.hypot(b.x-GR[GR.length-1].x,b.z-GR[GR.length-1].z)/30):0);if(w<bw&&passt(b,.08)){bw=w;best=b;}}}
    else for(const[x,zz,h]of FR){if(h<Math.min(g.w,g.d)*.42)continue;const r0=kante(x,zz);for(let k=0;k<4;k++){const b=kasten(x,zz,r0+k*PI/2,g.w,g.d);let nah=1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1],[1,0],[-1,0]]){const p=punkt(b,u,v),dx=p[0]-RI.cx,dy=p[1]-RI.cz;nah=Math.min(nah,Math.hypot(dx,dy)-RI.mr(Math.atan2(dx,-o.s*dy)));}
          if(g.ort==='kirche'&&nah<9)continue;let w=(g.ort==='rand'?-nah*.05:nah*.03)+z()*.5+k%2*.1;if(g.ort==='kirche'){for(const q of GR)if(/kirche|kapelle/.test(q.art))w-=Math.min(3,Math.hypot(q.x-x,q.z-zz)/18);}
          if(w<bw&&passt(b,.25)){bw=w;best=b;}}}
    GR.push(best?nimm(best,{art:g.art,m:g}):null);}
  /* ---- geschlossene Fronten ---- */
  const versuch=(P,M,klasse,tol)=>{const[x,zz,ex,ez]=P,rz=Math.atan2(-ex,-ez);for(const kb of[1,.84,.7])for(const kt of[1,.8,.62]){const b=Math.max(M.min,M.b*kb),t=Math.max(M.tmin,M.t*kt),vs=M.vor*(kb===1?1:.4),k=kasten(x+ex*(t/2+.12+vs),zz+ez*(t/2+.12+vs),rz+M.dr,b,t);if(passt(k,.04,tol))return nimm(k,{h:M.h,r:M.r,zeile:klasse});}return null;};
  const maß=(kl)=>{const e=o.ep,ant=e<=1,reich=kl==='markt'?zw(.7,1):kl==='strasse'?zw(.3,.85):kl==='gasse'?zw(0,.45):zw(0,.35);
    const b=kl==='markt'?zw(6,8):kl==='strasse'?zw(5.1,7.4):zw(4.4,6.2),t=kl==='markt'?zw(7.2,8.2):kl==='strasse'?zw(6.2,7.8):zw(4.6,6);
    const h=ant?(kl==='markt'?(z()<.4?8.7:7.3):kl==='strasse'?(z()<.45?7.3:4.6):z()<.2?7.3:4.6):(kl==='markt'?8.4:kl==='strasse'?(z()<.45?8.4:6):z()<.42?6:3.4);
    return{b:b*(ant?1.08:1),t,h,r:reich,min:4.2,tmin:4,vor:zw(0,kl==='gasse'?.5:.22),dr:o.plan?0:zw(-.035,.035)};};
  const front=(n,at,kl,tol)=>{let l=0,vor=null;while(l<n){const M=maß(kl),P=at(l+M.b/2);if(!P){l+=.6;vor=null;continue;}const k=versuch(P,M,kl,tol);if(k){l+=(M.b+k.hb*2)/2;if(z()<.10){LUE.push([k,1.5]);l+=1.5;}else l+=.02;vor=k;}else l+=.3;}};
  {let n=0;const S=[0];for(let i=1;i<=360;i++){const p=markt((i-1)/360*TAU),q=markt(i/360*TAU);S.push(n+=Math.hypot(q[0]-p[0],q[1]-p[1]));}   // Marktfront
    front(n,l=>{let i=1;while(i<360&&S[i]<l)i++;return marktP((i-1+(l-S[i-1])/(S[i]-S[i-1]))/360*TAU);},'markt',1);}
  for(const a of RI.stra)for(const s of[-1,1])front(104,l=>{const q=RI.PR+2+l,m=RI.st(a,q),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'strasse',1);
  front(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'gasse',1.1);
  /* ---- Hinterhäuser: Flügel quer an der Rückseite, dann freie Bauten im Blockinneren ---- */
  for(const h of HA.concat(BX.filter(b=>b.zeile))){if(z()>(o.dicht||.62)||h.ht<2)continue;const s=z()<.5?-1:1,b=zw(3.9,4.8),t=zw(4,7);for(const kt of[1,.7]){const T=Math.max(3.6,t*kt),q=s*(h.hb-b/2-.05),v=-(h.ht+T/2-.35),x=h.x+q*h.c+v*h.s,zz=h.z-q*h.s+v*h.c,k=kasten(x,zz,h.ry+(z()<.5?0:PI),b,T);
      if(innen(k,.3)&&!BX.some(p=>p!==h&&trifft(k,p,.15))){nimm(k,{h:h.h>5&&z()<.4?6:3.4,r:h.r*.5,zeile:'hinten'});break;}}}
  const richt=(x,zz)=>{let bd=1e9,ry=0;for(const b of HV){const d=(b.x-x)**2+(b.z-zz)**2;if(d<bd){bd=d;ry=b.ry;}}return ry;},HV=BX.filter(b=>b.zeile&&b.zeile!=='hinten');A.richt=richt;
  for(let k=0;k<1500;k++){const f=wahl(FR);if(!f)break;if(f[2]<4)continue;const b=zw(4.2,5.6),t=zw(4,5.4),q=kasten(f[0]+zw(-1,1),f[1]+zw(-1,1),richt(f[0],f[1])+wahl([0,PI/2,PI,-PI/2]),b,t);if(z()<(o.leer||.1))continue;const weit=kasten(q.x,q.z,q.ry,b+.5,t+.5);if(passt(weit,.2,.0))nimm(q,{h:z()<.25?6:3.4,r:zw(0,.3),zeile:'hinten'});}
  for(const b of BX)if(b.zeile)HA.push(b);
  /* ---- Höfe: was frei bleibt. Abstand zum nächsten Haus und zur Straße bestimmt den Inhalt ---- */
  const abst=(x,zz)=>{let m=haus(x,zz);if(m<=0)return 0;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(X*X+Z*Z>500)continue;const u=Math.max(0,Math.abs(X*b.c-Z*b.s)-b.hb),w=Math.max(0,Math.abs(X*b.s+Z*b.c)-b.ht),d=Math.hypot(u,w);if(d<m)m=d;}for(const h of HOF){const d=Math.hypot(h.x-x,h.z-zz)-h.r;if(d<m)m=d;}return m;};A.abst=abst;
  for(const[art,r,n]of[['garten',2.3,40],['garten',1.7,40],['baum',1.5,26],['schuppen',1.35,46],['holz',1,40],['mist',1,14],['busch',.75,60]]){for(let k=0,c=0;k<n*22&&c<n;k++){const f=wahl(FR);if(!f)break;const x=f[0]+zw(-1.4,1.4),zz=f[1]+zw(-1.4,1.4),d=abst(x,zz);if(d<r+.1)continue;HOF.push({art,x,z:zz,r:Math.min(d-.1,r*1.5),ry:richt(x,zz)+(z()<.5?PI/2:0)});c++;}}
  /* Mauern und Zäune: Lücken in der Straßenfront schließen, soweit dahinter ein Hof liegt */
  const ZA=A.zaun=[];const frei=(x,zz)=>{if(haus(x,zz)<=.05)return false;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(Math.abs(X*b.c-Z*b.s)<b.hb+.05&&Math.abs(X*b.s+Z*b.c)<b.ht+.05)return false;}return true;};
  const linie=(n,at,art)=>{let an=null,le=null;for(let l=0;l<=n;l+=.6){const P=at(l),f=P&&frei(P[0]+P[2]*.35,P[1]+P[3]*.35);if(f){const p=[P[0]+P[2]*.35,P[1]+P[3]*.35];if(!an)an=p;le=p;if(Math.hypot(p[0]-an[0],p[1]-an[1])>3){ZA.push([an[0],an[1],p[0],p[1],art]);an=p;}}else{if(an&&Math.hypot(le[0]-an[0],le[1]-an[1])>.5)ZA.push([an[0],an[1],le[0],le[1],art]);an=null;}}};
  for(const a of RI.stra)for(const s of[-1,1])linie(100,l=>{const m=RI.st(a,RI.PR+2+l),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'mauer');
  linie(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'zaun');
  linie(TAU*(RI.PR+6),l=>marktP(l/(RI.PR+6)),'mauer');
  return A;}

/* Vorstadt vor den Toren: Gärten, Zäune, ausgebrannte und stehende Hütten neben der Straße. Nur aus RI gerechnet, damit Bodenkarte und Bild dieselbe Lage haben. */
function vorstadt(RI,s,saat,gross){let q=(saat*131+977)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},L=[];
  const tore=[...RI.tor].map(i=>RI.wrapS(i*RI.seg));for(const t of tore)for(const e of[-1,1]){let l=9+z()*3;for(let k=0;k<(RI.G>2?4:3);k++){const haupt=Math.abs(t)<1,d=-(22+z()*17),S=t+e*(l+3);l+=7.5+z()*7;
      let nah=1e9;for(const o of tore)if(o!==t)nah=Math.min(nah,Math.abs(RI.wrapS(o-S)));if(nah<16)continue;const p=RI.pos(S,d).slice(),p1=RI.pos(S,d+1).slice();if(Math.abs(p[1])>gross[1]-14||Math.abs(p[0])>gross[0]-14)continue;
      const art=haupt?(k===1?'ruine':'garten'):(z()<.55?'huette':z()<.3?'ruine':'garten');L.push({art,x:p[0],z:p[1],ry:Math.atan2(p1[0]-p[0],p1[1]-p[1])+PI+(z()-.5)*.5,r:art==='garten'?4.2:3.4,k:z()});}}
  return L;}

/* ---- Kleinkram: ein Netz für die Stadt, eines für die Vorstadt ---- */
function kram(o){const{A,RI,yb,H,Z,antik}=o,K=HAUS.kit;K.material();K.saat((o.saat|0)%99991+5);const{q4,wo,rein,mal,lin,z,zw,wahl,UV}=K,mat=K.mat(Z),aus=[];K.DET=1;
  const HO=lin('#7d6044'),HG=lin('#a39884'),ST=antik?[.92,.84,.70]:[.78,.74,.66],GR=[[.30,.50,.18],[.42,.50,.24],[.24,.40,.17],[.50,.46,.22]],kahl=Z.schnee;
  const box=(m,x0,y0,z0,x1,y1,z1,c,ohne)=>K.kasten(m,x0,y0,z0,x1,y1,z1,c,ohne||'u');
  const pflanze=(x,zz,h,r,c)=>{for(let k=0;k<3;k++){const a=z()*3+k*1.05,X=Math.cos(a)*r,Q=Math.sin(a)*r;q4('stroh',[x-X,.1,zz-Q],[x+X,.1,zz+Q],[x+X*.5+zw(-.05,.05),h,zz+Q*.5],[x-X*.5,h*zw(.8,1.1),zz-Q*.5],[[0,0],[r,0],[r*.8,h/2],[r*.2,h/2]],c,[.55,.55,1.1,1.1]);}};
  const busch=(x,zz,r)=>{const c=mal(wahl(GR),zw(.6,.85));wo(x,0,zz,z()*6,()=>{K.rohr('stroh',r*.45,r*.04,r*1.35,7,c,1,r*.62);wo(r*.7,0,r*.3,1,()=>K.rohr('stroh',r*.35,r*.04,r*.85,6,mal(c,1.15),1,r*.42));});};
  const beet=(b,t)=>{const n=Math.max(1,Math.floor(t/.95));for(let i=0;i<n;i++){const Q=-t/2+(i+.5)*t/n;box('erde',-b/2,-.05,Q-.3,b/2,.14,Q+.3,[.60,.50,.40]);if(kahl)continue;const c=wahl(GR),hh=zw(.25,.55);for(let u=-b/2+.3;u<b/2-.1;u+=zw(.45,.7))if(z()<.88)pflanze(u,Q,hh*zw(.7,1.2),.2,mal(c,zw(.8,1.25)));}};
  const zaun=(l,art)=>{if(art==='mauer'){const h=zw(1.7,2.2),n=Math.max(1,Math.round(l/2.6));for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n+.02,e=zw(-.12,.12);box(antik?'putz':'stein',a,-.2,-.16,b,h+e,.16,mal(ST,zw(.86,1.04)));q4(antik||z()<.6?'ziegel':'stein',[a,h+e-.03,.3],[b,h+e-.03,.3],[b,h+e+.18,0],[a,h+e+.18,0],UV('ziegel',b-a,.35),[.86,.78,.72]);q4('ziegel',[b,h+e-.03,-.3],[a,h+e-.03,-.3],[a,h+e+.18,0],[b,h+e+.18,0],UV('ziegel',b-a,.35),[.8,.72,.66]);}}
    else{const n=Math.max(2,Math.round(l/1.5));for(let i=0;i<=n;i++){const x=-l/2+i*l/n;box('holz',x-.05,-.2,-.05,x+.05,zw(1.05,1.35),.05,mal(HG,zw(.7,1.1)));}for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n,c=mal(HG,zw(.75,1.1)),e=zw(-.07,.07);if(z()<.07)continue;q4('stroh',[a,.02,.03],[b,.02,.03],[b,.92+e,.03],[a,.95,.03],[[0,0],[.95,0],[.95,.8],[0,.8]],mal(c,2.0));box('holz',a,.93+e*.5,-.03,b,1.0+e*.5,.05,c);}}};
  const strecke=(x0,z0,x1,z1,art)=>{const l=Math.hypot(x1-x0,z1-z0);if(l<.4)return;wo((x0+x1)/2,0,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0),()=>zaun(l,art));};
  const schuppen=(b,t,arm)=>{const h=zw(1.9,2.3),hh=h+zw(.6,.9),c=mal(HG,zw(.7,1));for(const s of[-1,1])q4('holz',[s*b/2,-.1,-t/2],[s*b/2,-.1,t/2],[s*b/2,h,t/2],[s*b/2,hh,-t/2],[[0,0],[0,t],[h,t],[hh,0]],mal(c,.85));q4('holz',[b/2,-.1,-t/2],[-b/2,-.1,-t/2],[-b/2,hh,-t/2],[b/2,hh,-t/2],[[0,0],[0,b],[hh,b],[hh,0]],mal(c,.8));q4('holz',[-b/2,-.1,t/2-.08],[b*.1,-.1,t/2-.08],[b*.1,h,t/2-.08],[-b/2,h,t/2-.08],[[0,0],[0,b*.6],[h,b*.6],[h,0]],c);
    for(const x of[b*.12,b/2-.1])box('holz',x,-.1,t/2-.14,x+.12,h,t/2-.02,HO);const m=arm?'stroh':z()<.5&&!antik?'holz':'ziegel';q4(m,[-b/2-.25,h-.1,t/2+.35],[b/2+.25,h-.1,t/2+.35],[b/2+.25,hh+.05,-t/2-.12],[-b/2-.25,hh+.05,-t/2-.12],m==='holz'?[[0,0],[0,b],[t,b],[t,0]]:UV(m,b+.5,t+.6),m==='holz'?mal(HG,1.1):m==='stroh'?[1,.94,.78]:[.88,.80,.74]);q4('holz',[-b/2-.25,h-.2,t/2+.35],[b/2+.25,h-.2,t/2+.35],[b/2+.25,h-.08,t/2+.35],[-b/2-.25,h-.08,t/2+.35],UV('holz',b,.12),mal(HO,.8));};
  const holz=(l)=>{for(let r=0;r<3;r++)box('holz',-l/2+r*.05,r*.3,-.35+zw(-.03,.03),l/2-r*.05,r*.3+.31,.3+zw(-.04,.04),mal(HO,zw(.7,1.05)),r?'u':'u');for(const s of[-1,1])box('holz',s*(l/2+.05)-.05,0,-.05,s*(l/2+.05)+.05,1.2,.05,HO);};
  const mist=r=>{K.rohr('erde',r,r*.25,.7*r,7,[.48,.36,.22],0,.12);for(let k=0;k<4;k++){const a=z()*6;q4('stroh',[Math.cos(a)*r,.05,Math.sin(a)*r],[Math.cos(a+.5)*r,.05,Math.sin(a+.5)*r],[Math.cos(a+.3)*r*.5,.52*r,Math.sin(a+.3)*r*.5],[Math.cos(a)*r*.5,.52*r,Math.sin(a)*r*.5],UV('stroh',.8,.8),[.9,.78,.45]);}};
  const fass=(x,zz,s=1)=>wo(x,0,zz,0,()=>{K.rohr('holz',.27*s,.33*s,.45*s,8,HO,1);wo(0,.45*s,0,0,()=>K.rohr('holz',.33*s,.26*s,.45*s,8,mal(HO,.95)));});
  const krug=(x,zz,s=1)=>wo(x,0,zz,0,()=>{const c=lin(wahl(['#a5673f','#8f5a3c','#b07a4c']));K.rohr('putz',.12*s,.26*s,.38*s,7,c,1);wo(0,.38*s,0,0,()=>K.rohr('putz',.26*s,.12*s,.3*s,7,c));});
  const kiste=(x,zz)=>wo(x,0,zz,z()*3,()=>box('holz',-.3,0,-.26,.3,zw(.4,.55),.26,mal(HO,zw(.8,1.2))));
  const sack=(x,zz)=>wo(x,0,zz,z()*6,()=>K.rohr('stoff',.24,.08,zw(.5,.7),6,lin(wahl(['#a8946c','#9c8a68','#b5a27c'])),0,.06));
  const heu=(x,zz,r)=>wo(x,0,zz,z()*6,()=>K.rohr('stroh',r,r*.12,r*1.5,8,[1.05,.92,.55],0,r*.28));
  const rad=(x,y,zz,r)=>wo(x,y,zz,0,()=>{const n=10;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(w,q,t)=>[Math.sin(w)*q,Math.cos(w)*q,t];q4('holz',p(a,r*.80,.05),p(b,r*.80,.05),p(b,r,.05),p(a,r,.05),[[0,0],[.3,0],[.3,.1],[0,.1]],HO);q4('holz',p(a,r,-.05),p(b,r,-.05),p(b,r,.05),p(a,r,.05),[[0,0],[.3,0],[.3,.1],[0,.1]],mal(HO,.6));}for(let i=0;i<3;i++)rein(new THREE.Matrix4().makeRotationZ(i*1.047),()=>box('holz',-r*.85,-.035,-.03,r*.85,.035,.03,HO,'hlr'));});
  const karren=(voll)=>{rein(new THREE.Matrix4().makeRotationZ(voll?0:.22).setPosition(0,.62,0),()=>{box('holz',-1.1,0,-.6,1.1,.07,.6,HO,'');for(const s of[-.6,.55])box('holz',-1.1,.07,s,1.1,.42,s+.05,mal(HO,.85));for(const s of[-.42,.4])box('holz',1,-.02,s,2.6,.05,s+.07,mal(HO,.9));if(voll)wo(-.1,.05,0,1.57,()=>K.rohr('stroh',.62,.28,.75,7,[1,.88,.55],0,.12));});for(const s of[-.74,.74])rad(0,.58,s,.58);};
  const stand=(c)=>{const h=zw(1.95,2.15);for(const x of[-1.25,1.25])for(const q of[-.75,.75])box('holz',x-.05,0,q-.05,x+.05,h+(q<0?.45:0),q+.05,HO);box('holz',-1.3,.8,-.05,1.3,.88,.72,mal(HO,1.1),'');box('holz',-1.25,.1,.62,1.25,.8,.66,mal(HO,.75));const n=6;for(let i=0;i<n;i++){const x0=-1.45+2.9*i/n,x1=-1.45+2.9*(i+1)/n,e=q=>-.10*Math.sin((q+1.45)/2.9*PI),k=i%2?c:[.62,.56,.45];q4('stoff',[x0,h+e(x0),1.1],[x1,h+e(x1),1.1],[x1,h+.52+e(x1),-.88],[x0,h+.52+e(x0),-.88],[[x0,0],[x1,0],[x1,1.6],[x0,1.6]],k);q4('stoff',[x0,h-.22+e(x0),1.12],[x1,h-.22+e(x1),1.12],[x1,h+e(x1),1.1],[x0,h+e(x0),1.1],[[x0,0],[x1,0],[x1,.2],[x0,.2]],mal(k,.8));}
    for(let i=0;i<6;i++)wo(-1.05+i*.42,.88,zw(.15,.5),0,()=>z()<.6?K.rohr('holz',.13,.18,.16,6,lin('#a58453')):K.rohr('putz',.07,.12,.24,6,lin('#a5673f')));for(let i=0;i<5;i++)wo(-1.05+i*.5,1.03,.32,0,()=>K.rohr('stroh',.13,.03,.1,5,wahl([[.55,.16,.10],[.40,.48,.16],[.75,.48,.16],[.62,.55,.36]])));};
  const brunnen=()=>K.brunnen();
  const stroh=(x,zz,y,n,rr)=>{for(let i=0;i<n;i++){const X=x+zw(-rr,rr),Q=zz+zw(-rr,rr),l=zw(.35,.9),a=z()*3.14,dx=Math.cos(a)*l/2,dy=Math.sin(a)*l/2,w=zw(.25,.6);q4('stroh',[X-dx+dy*w,y,Q-dy-dx*w],[X+dx+dy*w,y,Q+dy-dx*w],[X+dx-dy*w,y+.01,Q+dy+dx*w],[X-dx-dy*w,y+.01,Q-dy+dx*w],[[0,0],[l,0],[l,w],[0,w]],mal([.80,.68,.42],zw(.6,1)));}};
  const fertig=()=>{if(!K.zahl())return null;const m=K.netz();m.material=mat;m.castShadow=m.receiveShadow=true;aus.push(m);return m;};
  const hier=(x,zz,ry,f,y)=>wo(x,y==null?yb:y,zz,ry,f);
  /* ---- in der Stadt ---- */
  K.beginn();
  for(const h of A.hof){const r=h.r;hier(h.x,h.z,h.ry,()=>{if(h.art==='garten'){beet(r*1.45,r*1.35);if(r>2.2)strecke(-r*.8,-r*.78,r*.8,-r*.78,'zaun');}else if(h.art==='schuppen')schuppen(r*1.45,r*1.15,z()<.4);else if(h.art==='holz')holz(Math.min(2.4,r*1.6));else if(h.art==='mist')mist(Math.min(1.1,r*.8));else if(h.art==='busch')busch(0,0,Math.min(.9,r));});}
  for(const q of A.zaun)hier(0,0,0,()=>strecke(q[0],q[1],q[2],q[3],q[4]));
  /* Straßen: Karren, Ware und Stroh vor den Häusern, dicht an der Wand */
  for(const b of A.haeuser){if(b.zeile==='hinten')continue;const P=(u,v)=>[b.x+u*b.c+(b.ht+v)*b.s,b.z-u*b.s+(b.ht+v)*b.c],q=z(),u=zw(-.6,.6)*b.hb;if(q<.10&&b.zeile!=='gasse'){const p=P(u*.3,.95);hier(p[0],p[1],b.ry+zw(-.12,.12),()=>karren(z()<.5));}
    else if(q<.42){for(let k=0;k<1+z()*3;k++){const p=P(u+k*.62,.42);hier(p[0],p[1],b.ry,()=>{const w=z();w<.35?fass(0,0,zw(.8,1)):w<.6?kiste(0,0):antik||w<.75?krug(0,0,zw(.8,1.2)):sack(0,0);});}}else if(q<.55){const p=P(u,.4);hier(p[0],p[1],b.ry,()=>holz(1.5));}
    if(z()<.5){const p=P(u,1.1);stroh(p[0],p[1],yb+.035,3,1.2);}}
  /* Markt: Stände am Rand, Brunnen, Heu, Stroh */
  const T=RI.stra,frei=a=>!T.some(b=>Math.abs(Math.atan2(Math.sin(a-RI.sa(b,RI.PR+3)),Math.cos(a-RI.sa(b,RI.PR+3))))*(RI.PR+3)<RI.SB+1.6),n=Math.round(TAU*(RI.PR+3)/4.6),FB=[lin('#8e3b2c'),lin('#3f5a6d'),lin('#5b6b41'),lin('#94733a')];let br=null;
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+zw(-.04,.04);if(!frei(a))continue;const q=RI.mr(a)-1.6,x=RI.cx+Math.sin(a)*q,zz=RI.cz-o.s*Math.cos(a)*q,ry=Math.atan2(RI.cx-x,RI.cz-zz);if(!br&&!o.denkmal){br=1;hier(x+(RI.cx-x)*.09,zz+(RI.cz-zz)*.09,ry,brunnen);continue;}
    const w=z();hier(x,zz,ry+zw(-.15,.15),()=>{if(w<.52)stand(FB[i%4]);else if(w<.66)karren(1);else if(w<.80){fass(-.5,0);fass(.2,.1,.9);kiste(.9,0);sack(-1,.3);}else if(w<.88)heu(0,0,1);});if(z()<.6)stroh(x,zz,yb+.035,5,1.8);}
  for(let k=0;k<46;k++){const a=z()*TAU,q=zw(3,RI.PR+2);stroh(RI.cx+Math.sin(a)*q,RI.cz+Math.cos(a)*q,yb+.03,1,.5);}
  fertig();
  /* ---- vor den Toren ---- */
  K.beginn();
  for(const v of o.vor||[]){const y=H(v.x,v.z)-.02;hier(v.x,v.z,v.ry,()=>{
      const gart=(b,t)=>{const e=()=>zw(-.9,.9),E=[[-b/2+e(),-t/2+e()],[b/2+e(),-t/2+e()],[b/2+e(),t/2+e()],[-b/2+e(),t/2+e()]],aus_=z()*4|0;for(let i=0;i<4;i++){const p=E[i],q=E[(i+1)%4],m=zw(.35,.65);if(i===aus_)strecke(p[0],p[1],p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m,'zaun');else strecke(p[0],p[1],q[0],q[1],'zaun');}wo(0,0,0,zw(-.12,.12)+(z()<.4?PI/2:0),()=>beet(b*.62,t*.62));for(let i=0;i<4;i++)busch(zw(-.42,.42)*b,(z()<.5?-1:1)*t*.40,zw(.4,.8));};
      if(v.art==='garten')gart(zw(6,9.5),zw(5,7.5));
      else if(v.art==='ruine'){const kz=[.16,.14,.125];for(let i=0;i<9;i++){const s=i<4?-1:1,u=-2.6+(i%4)*1.45;box(antik?'putz':'stein',u,-.2,s*2-.18,u+1.5,zw(.25,1.25),s*2+.18,mal(ST,zw(.38,.7)));}for(const s of[-1,1])box('stein',s*2.8-.17,-.2,-2,s*2.8+.17,zw(.3,1.4),1.2,mal(ST,.5));
        for(let i=0;i<5;i++)rein(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(zw(-.2,.2),z()*3,zw(-.5,.5))).setPosition(zw(-2,2),.4,zw(-1.4,1.4)),()=>box('holz',-1.7,-.09,-.09,1.7,.09,.09,kz,''));for(const x of[-2.5,2.4])box('holz',x-.1,-.2,-1.9,x+.1,zw(1.8,3),-1.7,kz);K.rohr('erde',2.1,.4,.35,8,[.22,.19,.16]);}
      else{wo(3.9,0,-.4,1.57,()=>holz(1.8));for(const[a,b,c,d]of[[-4.4,-3.4,-4.4,2.6],[-4.4,-3.4,2.6,-3.4]])strecke(a,b,c,d,'zaun');fass(-2.8,2.9);wo(-7.2,0,-.6,zw(-.2,.2),()=>gart(zw(4.5,6),zw(5,7.5)));}},y);
    if(v.art!=='ruine')wo(0,0,0,0,()=>stroh(v.x+2,v.z+2,y+.06,3,2));}
  fertig();K.DET=0;
  /* Karrenspuren auf den Wegen zum Tor: durchscheinendes dunkles Band, wirft keinen Schatten */
  {const P=[],C=[],N=[];for(const L of o.wege||[])for(let i=1;i<L.length;i++){const e=k=>{const a=L[Math.max(0,k-1)],b=L[Math.min(L.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l,Math.min(1,k/3,(L.length-1-k)/6)];},E=[e(i-1),e(i)];
        for(const u of[-.82,.82,-.5,1.2])for(const s of[-1,1]){const br=.24,p=(k,w)=>{const Q=L[i-1+k],x=Q[0]+E[k][0]*(u+.12*Math.sin((i+k)*1.3+u)+w),zz=Q[1]+E[k][1]*(u+.12*Math.sin((i+k)*1.3+u)+w);return[x,H(x,zz)+.05,zz];},A_=p(0,0),B_=p(1,0),A2=p(0,s*br),B2=p(1,s*br),al=k=>E[k][2]*(Math.abs(u)>.6&&Math.abs(u)<1?.62:.28)*(.7+.3*Math.sin((i+k)*.9+u*5));
          for(const[q,k,c]of s>0?[[A_,0,1],[B2,1,0],[B_,1,1],[A_,0,1],[A2,0,0],[B2,1,0]]:[[A_,0,1],[B_,1,1],[B2,1,0],[A_,0,1],[B2,1,0],[A2,0,0]]){P.push(...q);N.push(0,1,0);C.push(.075,.055,.036,c*Math.max(0,al(k)));}}}
    if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.renderOrder=1;aus.push(m);}}
  return{netze:aus,mat,dreiecke:aus.reduce((a,m)=>a+m.geometry.attributes.position.count/3,0)};}
return{plan,vorstadt,kram};})();
if(typeof module!=='undefined')module.exports=STADTBAU;
