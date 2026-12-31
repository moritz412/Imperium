/* ====================================================================================================
   Feldlager und Feldbefestigung: Bild und Grundrisse (31.12.). Regeln in 011b_feldwerk.js.
   Alles per Skript, je Bauteil ein Instanznetz (Holz/Erde und Stoff getrennt), Stoff mit der vorhandenen Webstruktur.
   Lager je Volk und Zeit: Marschlager (Rom), Wagenburg, Zeltlager mit Palisade, Jurtenlager, Schanze, Redoute mit Fleschen, ostasiatisches Lager.
   ==================================================================================================== */
const LAGER={pos:[],t:0};
function lagerTyp(g,seite){
  const E=(g&&g.einheiten||[]).filter(e=>(e.s?1:0)===seite),ep=Math.max(0,...E.map(e=>e.epoche|0));
  const z={};for(const e of E){const k=e.kultur||'';z[k]=(z[k]||0)+1;}const k=Object.keys(z).sort((a,b)=>z[b]-z[a])[0]||'',st=String(E[0]&&E[0].stamm||'').split(' ')[0];
  if(/chines|japan|korea|suedost/.test(k))return'asien';
  if(k==='steppe'||/^(hunnen|mongolen|skythen|tataren|rouran)$/.test(st))return ep>=4?'schanze':'jurten';
  if(ep>=4)return'redoute';if(ep===3)return'schanze';
  if(ep<=1&&/latein|roemisch|griechisch/.test(k)&&(ep===0?k!=='griechisch':true))return'castrum';
  if(/hussiten|boehmen/.test(st)||ep<=1&&/german|nordisch|slaw|kelt|britisch/.test(k)||ep===2&&k==='slawisch')return'wagenburg';
  return'palisade';
}
const LAGER_NAME={castrum:'Marschlager',wagenburg:'Wagenburg',palisade:'Feldlager',jurten:'Jurtenlager',schanze:'Schanzlager',redoute:'Redoute und Fleschen',asien:'Heerlager'};
/* ---- Bauteile: lokale Maße in Metern, x längs der Strecke, +z nach außen ---- */
function fwTeile(){
  const C={},lin3=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];},rn=mulberry(911);
  const holz=lin3(0x6e5439),holzH=lin3(0x9a7a52),holzD=lin3(0x42301f),erde=lin3(0x6e5a3c),erdeH=lin3(0x86724c),gras=lin3(0x596038),dr=lin3(0x372b1d),eisen=lin3(0x4a4642),bambus=lin3(0xa89a58),dunkel=lin3(0x1e160f),stein=lin3(0x77716a);
  let F,T;
  const M=()=>({P:[],N:[],C:[]});
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_n=new THREE.Vector3();
  const tri=(m,a,b,c,k)=>{_a.set(c[0]-b[0],c[1]-b[1],c[2]-b[2]);_b.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);_n.crossVectors(_a,_b).normalize();for(const q of[a,b,c]){m.P.push(q[0],q[1],q[2]);m.N.push(_n.x,_n.y,_n.z);m.C.push(k[0],k[1],k[2]);}};
  const quad=(m,a,b,c,d,k)=>{tri(m,a,b,c,k);tri(m,a,c,d,k);};
  const ton=(k,v)=>{const f=1-v+rn()*2*v;return[k[0]*f,k[1]*f,k[2]*f];};
  const kasten=(x0,x1,y0,y1,z0,z1,k,m=F)=>{quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k);quad(m,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],k);quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k);quad(m,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],k);quad(m,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],k);};
  const stab=(A,B,r0,r1,k,n=4,m=F)=>{const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),q=b.clone().sub(a).normalize(),u=new THREE.Vector3(q.y,q.z,q.x).cross(q).normalize(),w=q.clone().cross(u),p=(c,r,i)=>{const g=i/n*TAU,x=Math.cos(g)*r,y=Math.sin(g)*r;return[c.x+u.x*x+w.x*y,c.y+u.y*x+w.y*y,c.z+u.z*x+w.z*y];};
    for(let i=0;i<n;i++){const s=ton(k,.14);if(r1>.02)quad(m,p(a,r0,i),p(a,r0,i+1),p(b,r1,i+1),p(b,r1,i),s);else tri(m,p(a,r0,i),p(a,r0,i+1),B,s);}};
  const pfahl=(x,z,h,r,k,y0=-.2,nx=0,nz=0)=>{const t=[x+nx*.82,y0+(h-y0)*.82,z+nz*.82];stab([x,y0,z],t,r,r*.88,k,4);stab(t,[x+nx,h+.06,z+nz],r*.88,.01,holzH,4);};
  const neu=name=>{F=M();T=M();C[name]={F,T};};
  const gras2=lin3(0x666f3c),graben=lin3(0x3d2e1d),sohle=lin3(0x2f2315),schatten=lin3(0x57432b);
  /* Erdwerk quer zur Strecke, P = [z, Höhe, Farbe] von außen nach innen. 31.12.: erdige Farben mit weichem Übergang je Punkt statt harter Streifen,
     der Graben nicht mehr fast schwarz, keine grelle Kante, außen läuft die Erde fransig in den Boden aus. */
  const boden=lin3(GKL==='wueste'?0x8a7250:GKL==='steppe'?0x716640:GKL==='schnee'?0x9a9ea0:0x53542f);
  const misch=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const weich=new Map([[graben,lin3(0x5d4a30)],[sohle,lin3(0x55442c)],[erdeH,lin3(0x776544)]]);
  const profil=(P,w)=>{const N=6,Q=[[P[0][0]+1.1,-.06,boden],[P[0][0],P[0][1]+.02,misch(boden,P[0][2],.55)],...P.slice(1,-1),[P[P.length-1][0],P[P.length-1][1],misch(boden,P[P.length-1][2],.5)],[P[P.length-1][0]-.8,-.06,boden]],n=Q.length;
    const ende=x=>Math.abs(x)<1.9,j=(x,z)=>ende(x)?Math.sin(x*2.3+w+z)*.09:0,frans=(x,k)=>k===0&&ende(x)?Math.sin(x*1.9+w)*.2:0;
    const vz=(x,k)=>[x,Q[k][1],Q[k][0]+j(x,Q[k][0])+frans(x,k)];
    const fb=(x,k)=>{let c=weich.get(Q[k][2])||Q[k][2];if(c===gras&&ende(x))c=misch(gras,gras2,.5+.5*Math.sin(x*4.7+k*2.9+w));c=misch(c,boden,.35);const h=1+(ende(x)?.05*Math.sin(x*7.3+k*4.1+w):0);return[c[0]*h,c[1]*h,c[2]*h];};
    const ecke=(a,b,c)=>{_a.set(c[0][0]-b[0][0],c[0][1]-b[0][1],c[0][2]-b[0][2]);_b.set(a[0][0]-b[0][0],a[0][1]-b[0][1],a[0][2]-b[0][2]);_n.crossVectors(_a,_b).normalize();for(const[q,k]of[a,b,c]){F.P.push(q[0],q[1],q[2]);F.N.push(_n.x,_n.y,_n.z);F.C.push(k[0],k[1],k[2]);}};
    for(let i=0;i<N;i++){const a=-2+i*4/N,b=a+4/N;for(let k=0;k<n-1;k++){const A=[vz(a,k),fb(a,k)],B=[vz(b,k),fb(b,k)],C_=[vz(b,k+1),fb(b,k+1)],D=[vz(a,k+1),fb(a,k+1)];ecke(A,B,C_);ecke(A,C_,D);}}
    for(const x of[-2,2])for(let k=0;k<P.length-1;k++){const c=ton(schatten,.08),[z0,y0]=P[k],[z1,y1]=P[k+1];quad(F,[x,-.2,z0],[x,y0,z0],[x,y1,z1],[x,-.2,z1],c);}};
  neu('wall');profil([[5.0,-.05,erde],[4.5,.42,gras],[3.9,.07,graben],[3.2,.05,sohle],[2.5,.08,graben],[1.35,1.3,gras],[.55,1.55,erdeH],[-.55,1.5,erde],[-1.1,.9,gras],[-1.9,-.05,erde]],1);
  for(let x=-1.85;x<2;x+=.31)pfahl(x+(rn()-.5)*.05,.05,2.75+rn()*.2,.095,ton(holz,.25),1.3);stab([-2,2.25,-.1],[2,2.25,-.1],.06,.06,holzD);
  neu('palisade');for(let x=-1.85;x<2;x+=.3)pfahl(x+(rn()-.5)*.05,(rn()-.5)*.08,2.2+rn()*.3,.145,ton(holz,.25));for(const h of[.6,1.6])stab([-2,h,-.2],[2,h,-.2],.06,.06,holzD);
  stab([-1.2,.1,-.85],[-1.2,1.5,-.2],.07,.06,holzD);stab([1.3,.1,-.85],[1.3,1.5,-.2],.07,.06,holzD);
  neu('zaun');for(let x=-1.9;x<2;x+=.23)pfahl(x+(rn()-.5)*.04,(rn()-.5)*.05,2.05+rn()*.3,.055,ton(bambus,.3));for(const h of[.5,1.25,1.85])stab([-2,h,.08],[2,h,.08],.045,.045,ton(bambus,.2));
  for(const x of[-1.95,0,1.95])stab([x,-.2,0],[x,2.45,0],.09,.08,holzD,5);
  const rad=(x,y,z,r)=>{for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,p=(w,q)=>[x+Math.cos(w)*q,y+Math.sin(w)*q,z];quad(F,p(a,r),p(b,r),p(b,r*.72),p(a,r*.72),holzD);if(!(i&1))stab([x,y,z],p(a,r*.75),.035,.035,holz,3);}};
  for(const plane of[false,true]){neu(plane?'wagenp':'wagen');kasten(-1.7,1.7,.7,.92,-.6,.6,ton(holz,.1));
    for(let x=-1.7;x<1.65;x+=.34){kasten(x,x+.31,.92,1.95+(plane?-.25:0),.5,.62,ton(holz,.22));kasten(x,x+.31,.92,1.35,-.62,-.52,ton(holz,.22));}
    for(const x of[-1.25,1.25])for(const z of[-.74,.74])rad(x,.62,z,.62);stab([-1.7,1.55,.66],[1.7,1.55,.66],.05,.05,eisen,4);stab([1.7,.75,0],[2.5,.5,0],.06,.05,holzD);
    kasten(-2,-1.7,.1,1.7,.3,.45,ton(holz,.2));   // Bohle schließt die Lücke zum Nachbarn
    if(plane)for(let i=0;i<5;i++){const a=i/5*PI,b=(i+1)/5*PI,p=(x,w)=>[x,1.7+Math.sin(w)*.75,Math.cos(w)*.66];quad(T,p(-1.6,a),p(1.6,a),p(1.6,b),p(-1.6,b),ton(lin3(0xc6b694),.06));for(const x of[-1.6,1.6])tri(T,[x,1.7,0],p(x,a),p(x,b),lin3(0xa89878));}}
  neu('tor');for(let x=0;x<3.9;x+=.36)kasten(x,x+.33,.12,2.15+(rn()-.5)*.1,-.07,.07,ton(holz,.2));for(const h of[.45,1.7])kasten(.02,3.9,h,h+.2,-.14,-.07,holzD);stab([.1,.55,-.12],[3.8,1.75,-.12],.07,.07,holzD);stab([0,-.2,0],[0,2.7,0],.17,.15,holzD,6);
  neu('schanz');profil([[5.0,-.05,erde],[4.5,.48,gras],[3.9,.08,graben],[3.0,.05,sohle],[2.2,.1,graben],[1.0,1.25,gras],[.35,1.4,erdeH],[-.45,1.35,erdeH],[-1.0,.8,gras],[-1.9,-.05,erde]],4);
  for(let x=-1.6;x<2;x+=.8)stab([x-.38,1.45,.15+(rn()-.5)*.1],[x+.38,1.45,.15+(rn()-.5)*.1],.13,.13,ton(holzD,.2),5);
  neu('korb');for(let i=0;i<4;i++){const x=-1.5+i,h=1.15+rn()*.15,n=8;for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU;for(let j=0;j<4;j++){const p=(w,y)=>[x+Math.cos(w)*.46,y,Math.sin(w)*.46];quad(F,p(a,j*h/4),p(b,j*h/4),p(b,(j+1)*h/4),p(a,(j+1)*h/4),ton((j+k)%2?lin3(0xb0945f):lin3(0x8c7048),.12));}
      tri(F,[x+Math.cos(a)*.46,h-.02,Math.sin(a)*.46],[x+Math.cos(b)*.46,h-.02,Math.sin(b)*.46],[x,h+.3,0],ton(erdeH,.15));stab([x+Math.cos(a)*.47,0,Math.sin(a)*.47],[x+Math.cos(a)*.47,h+.08,Math.sin(a)*.47],.018,.015,holzH,3);}}
  neu('reiter');stab([-1.95,.72,0],[1.95,.72,0],.11,.11,ton(holz,.1),6);for(let x=-1.7;x<1.9;x+=.48){const s=Math.round(x/.48)&1?1:-1;for(const q of[-1,1]){const a=[x,.02,q*.72*1],b=[x+s*.05,1.42,-q*.72];stab(a,[x,.72,0],.012,.05,holzH,3);stab([x,.72,0],b,.05,.012,holzH,3);}}
  neu('pfaehle');for(let r=0;r<2;r++)for(let x=-1.8+r*.3;x<2;x+=.62){stab([x+(rn()-.5)*.1,-.15,-.45+r*.7],[x+(rn()-.5)*.15,1.4+rn()*.3,.65+r*.7],.14,.02,ton(r?holzD:holz,.2),4);}
  neu('verhau');for(let i=0;i<9;i++){const x=-1.7+i*.43,z=(rn()-.5)*.7,e=[x+(rn()-.5)*1.2,.55+rn()*.7,z+.9+rn()*.5];stab([x,.12,z-.9],e,.14,.04,ton(holzD,.3),5);
    for(let k=0;k<4;k++){const t=.3+rn()*.7,p=[x+(e[0]-x)*t,.12+(e[1]-.12)*t,z-.9+(e[2]-z+.9)*t],q=[p[0]+(rn()-.5)*.9,p[1]+rn()*.55,p[2]+(rn()-.3)*.7];stab(p,q,.04,.008,holz,3);
      if(k<3){const g=ton(lin3(0x4d5a2a),.3);tri(F,[q[0]-.22,q[1],q[2]],[q[0]+.22,q[1]+.05,q[2]+.1],[q[0],q[1]+.3,q[2]-.1],g);}}}
  /* Zelte und Lagerleben (Ursprung in der Mitte, Eingang nach -z) */
  const naht=(a,b,c,d,k,n)=>{for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,l=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];quad(T,l(a,b,u),l(a,b,v),l(d,c,v),l(d,c,u),ton(k,.09));}};
  const first=(name,b,l,h,wh,k)=>{neu(name);for(const s of[-1,1]){naht([s*b/2,wh,-l/2],[s*b/2,wh,l/2],[0,h,l/2],[0,h,-l/2],k,5);if(wh)naht([s*(b/2+.04),0,-l/2],[s*(b/2+.04),0,l/2],[s*b/2,wh,l/2],[s*b/2,wh,-l/2],[k[0]*.8,k[1]*.8,k[2]*.8],5);}
    for(const s of[-1,1]){const z=s*l/2,g=[k[0]*.82,k[1]*.82,k[2]*.82];tri(T,[-b/2,wh,z],[b/2,wh,z],[0,h,z],g);if(wh)quad(T,[-b/2,0,z],[b/2,0,z],[b/2,wh,z],[-b/2,wh,z],g);}
    for(const s of[-1,1])for(let f=0;f<2;f++){const t=.15+rn()*.55,z=(rn()-.5)*l*.7,q=(t,z)=>[s*((b/2)*(1-t)+.025),wh+(h-wh)*t+.015,z];quad(T,q(t,z),q(t,z+.55),q(t+.22,z+.55),q(t+.22,z),ton([k[0]*.7,k[1]*.66,k[2]*.6],.1));}
    for(const s of[-1,1])quad(T,[s*(b/2+.07),0,-l/2],[s*(b/2+.07),0,l/2],[s*(b/2+.02),Math.max(.16,wh*.4),l/2],[s*(b/2+.02),Math.max(.16,wh*.4),-l/2],[k[0]*.55,k[1]*.5,k[2]*.42]);
    tri(T,[-b*.2,0,-l/2-.03],[b*.2,0,-l/2-.03],[0,h*.78,-l/2-.03],dunkel);stab([0,h,-l/2-.25],[0,h,l/2+.25],.045,.045,holz);stab([0,0,-l/2-.05],[0,h+.25,-l/2-.05],.05,.04,holz);
    for(const s of[-1,1])for(const u of[-.4,.4])stab([s*b*.5,wh+.05,u*l],[s*(b/2+.8),.02,u*l*1.15],.015,.015,holzH,3);};
  first('zleder',3.2,3.4,2.1,.55,lin3(0x8d6c46));first('zkeil',2.6,3.4,1.9,0,lin3(0xa2987f));first('zfirst',3.4,4.2,2.3,.7,lin3(0x9d8f70));
  const rund=(name,R,wh,h,k,band,dach)=>{neu(name);const n=10;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(w,r,y)=>[Math.cos(w)*r,y,Math.sin(w)*r],c=ton(band&&i%2?band:k,.07);
      quad(T,p(a,R,0),p(b,R,0),p(b,R,wh),p(a,R,wh),c);if(dach){const m=wh+(h-wh)*.7;quad(T,p(a,R*1.03,wh),p(b,R*1.03,wh),p(b,R*.6,m),p(a,R*.6,m),ton(dach,.07));tri(T,p(a,R*.6,m),p(b,R*.6,m),[0,h,0],ton(dach,.07));quad(F,p(a,R*1.04,wh-.1),p(b,R*1.04,wh-.1),p(b,R*1.04,wh+.08),p(a,R*1.04,wh+.08),holzD);}
      else tri(T,p(a,R*1.14,wh),p(b,R*1.14,wh),[0,h,0],[c[0]*.9,c[1]*.9,c[2]*.9]);}
    quad(T,[-.45,0,-R*1.01],[.45,0,-R*1.01],[.45,wh*.95,-R*1.01],[-.45,wh*.95,-R*1.01],dunkel);stab([0,h-.1,0],[0,h+.75,0],.04,.03,holz);};
  rund('zrund',2.1,1.5,3.5,lin3(0xa3957a),lin3(0x8a5a40));rund('jurte',2.6,1.55,3.0,lin3(0x9f9580),null,lin3(0x897e68));rund('jurtegross',4.4,2.0,4.4,lin3(0xada28a),null,lin3(0x978b72));
  rund('rundgross',3.9,2.4,5.6,lin3(0xab9f84),lin3(0x8e3b2a));first('feldrot',6,7,3.9,1.4,lin3(0x93402c));first('feldweiss',5.4,6.4,3.5,1.2,lin3(0xaca38d));
  for(const gross of[false,true]){neu(gross?'pavgross':'pavillon');const b=gross?3:1.7,h=gross?2.4:1.8,k=lin3(gross?0x9a3226:0xbfae86),d=lin3(gross?0x3f4a44:0x59604e);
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
  const geo=m=>{if(!m.P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.C,3));return g;};
  for(const k in C)C[k]={F:geo(C[k].F),T:geo(C[k].T)};
  return C;
}
/* ---- Instanzen, Flammen, Tore ---- */
function fwBild(W){
  let TE=null,meshes=[],INST=[],DEKO=[],mF=null,mT=null,flamme=null,dreckig=true,uhr=0,tor=[],zustand=new Map(),wolke=0,feuerNeu=true;
  const M4=()=>new THREE.Matrix4(),_q=new THREE.Quaternion(),_y=new THREE.Vector3(0,1,0),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_m=M4(),_m2=M4();
  const FEST=[];   // Lagerfeuer: x, y, z
  function material(){
    mF=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}),'fwholz',.55,1.2);
    mT=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),'fwtuch',.45,.5);
    const alt=mT.onBeforeCompile;mT.onBeforeCompile=sh=>{alt(sh);sh.uniforms.uGW=F2.GEW;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uGW;').replace('diffuseColor.rgb*=(1.0+dt','float gw=texture2D(uGW,vec2(vTP.x+vTP.z,vTP.y+vTP.z*.5)*1.6).r;if(gw<.02)gw=.5;diffuseColor.rgb*=1.0+(gw-.5)*.5;diffuseColor.rgb*=(1.0+dt');};
  }
  /* Instanz an (x,z), gedreht um ry; Rückgabe: Eintrag */
  function setze(k,x,z,ry,sc=1,farbe,y){const m=M4().compose(_v.set(x,y!=null?y:H(x,z)-.04,z),_q.setFromAxisAngle(_y,ry),_s.set(sc,sc,sc)),e={k,m,m0:m.clone(),c:new THREE.Color(1,1,1),m3:[],x,z};if(farbe!=null)e.c.set(farbe).convertSRGBToLinear();INST.push(e);return e;}
  function strecke(s){   // Module längs einer Strecke, dem Gelände nach geneigt
    const L=[],nx=-s.uz,nz=s.ux;
    if(s.t==='tor'){for(const[x,z,ux,uz]of[[s.ax,s.az,s.ux,s.uz],[s.bx,s.bz,-s.ux,-s.uz]]){const e=setze('tor',x,z,Math.atan2(-uz,ux),1);const q=s.lg/2/3.9;e.tor={x,z,ry:Math.atan2(-uz,ux),q,dreh:(-uz*-nz+ux*0)>=0?1:-1,auf:0,s,aus:[nx,nz],u:[ux,uz]};e.tor.dreh=(uz*nx-ux*nz)>0?-1:1;torBild(e);L.push(e);tor.push(e);}s.inst=L;return;}
    const n=Math.max(1,Math.round(s.lg/4)),l=s.lg/n;
    for(let i=0;i<n;i++){const x0=s.ax+s.ux*l*i,z0=s.az+s.uz*l*i,x1=x0+s.ux*l,z1=z0+s.uz*l,y0=H(x0,z0),y1=H(x1,z1);if(W.nass((x0+x1)/2,(z0+z1)/2))continue;
      const k=s.t==='wagen'&&(i+s.i)%3===1?'wagenp':s.t,e=setze(k,(x0+x1)/2,(z0+z1)/2,0);
      e.m.set((x1-x0)/4,0,nx,(x0+x1)/2, (y1-y0)/4,1,0,(y0+y1)/2-.05, (z1-z0)/4,0,nz,(z0+z1)/2, 0,0,0,1);e.m0.copy(e.m);L.push(e);}
    s.inst=L;}
  function torBild(e){const t=e.tor,y=H(t.x,t.z)-.04;e.m.compose(_v.set(t.x,y,t.z),_q.setFromAxisAngle(_y,t.ry+t.dreh*t.auf*1.5),_s.set(t.q,1,1));if(t.s.tot)e.m.multiply(_m.makeRotationX(t.dreh*1.45));e.m0.copy(e.m);}
  function netze(){
    for(const m of meshes){scene.remove(m);m.dispose&&m.dispose();}meshes=[];
    const n={};for(const e of INST)n[e.k]=(n[e.k]||0)+1;const R={};
    for(const k in n){const t=TE[k];if(!t)continue;R[k]={i:0,L:[]};for(const[g,mat]of[[t.F,mF],[t.T,mT]]){if(!g)continue;const m=new THREE.InstancedMesh(g,mat,n[k]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);meshes.push(m);R[k].L.push(m);}}
    for(const e of INST){const r=R[e.k];if(!r)continue;const i=r.i++;e.m3=r.L.map(m=>[m,i]);schreibe(e);}
    dreckig=false;}
  function schreibe(e){for(const[m,i]of e.m3){m.setMatrixAt(i,e.m);m.setColorAt(i,e.c);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}}
  function flammen(){
    const MAX=110,q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));q.setIndex([0,1,2,0,2,3]);
    q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3).setUsage(THREE.DynamicDrawUsage));q.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2).setUsage(THREE.DynamicDrawUsage));q.instanceCount=0;
    flamme=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:UWT},
      vertexShader:'attribute vec3 iP;attribute vec2 iA;uniform float uT;varying vec2 vU;varying float vS;void main(){vU=vec2(position.x,position.y);vS=iA.x;vec4 m=viewMatrix*vec4(iP,1.);float h=1.55*iA.y*(.85+.15*sin(uT*8.+iA.x*50.));m.x+=position.x*1.25*iA.y;m.xyz+=(viewMatrix*vec4(0.,position.y*h,0.,0.)).xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform float uT;varying vec2 vU;varying float vS;float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float v=vU.y,n=n2(vec2(vU.x*4.+vS*23.,v*3.-uT*2.8-vS*9.))*.65+n2(vec2(vU.x*9.+vS*11.,v*6.-uT*5.))*.35,x=vU.x+(n-.5)*.5*v,f=(1.-abs(x)*2.6/(1.02-v*.78))*.95+(n-.5)*1.5*(.2+v)-v*.55;f*=smoothstep(0.,.1,v+.03);float a=smoothstep(.02,.4,f);vec3 c=mix(vec3(.62,.10,.015),vec3(1.,.40,.06),smoothstep(.05,.42,f));c=mix(c,vec3(1.,.80,.40),smoothstep(.45,1.,f));gl_FragColor=vec4(c*a,a*.7);}`}));
    flamme.frustumCulled=false;flamme.renderOrder=3;scene.add(flamme);}
  function flammenSetzen(){
    if(!flamme)flammen();const P=flamme.geometry.attributes.iP,A=flamme.geometry.attributes.iA;let o=0;const eins=(x,y,z,h,se)=>{if(o>=P.count)return;P.setXYZ(o,x,y,z);A.setXY(o,se%1,h);o++;};
    for(const it of W.items)if(it.st===1)for(let k=0;k<4;k++){const a=k*1.7+it.x,r=k?it.r*.55:0,x=it.x+Math.cos(a)*r,z=it.z+Math.sin(a)*r;eins(x,H(x,z)+(k?.3:1.1),z,(k?1.5:2.3),it.x*.13+k*.31);}
    for(let k=0;k<FEST.length;k+=3)for(let j=0;j<3;j++){const a=j*2.09+k;eins(FEST[k]+Math.cos(a)*.16,FEST[k+1],FEST[k+2]+Math.sin(a)*.16,.8+((j*.37+k*.11)%.5),j*.33+k*.07);}
    flamme.geometry.instanceCount=o;P.needsUpdate=A.needsUpdate=true;feuerNeu=false;}
  const B={
    setze,deko:DEKO,
    feuer(x,z){const y=H(x,z);FEST.push(x,y+.12,z);LAGER.pos.push(x,y+1.4,z);const e=setze('feuerstelle',x,z,x);e.fest=true;DEKO.push(e);feuerNeu=true;},
    neu(){dreckig=true;},
    weg(){for(const m of meshes){scene.remove(m);m.dispose&&m.dispose();}meshes=[];if(flamme){scene.remove(flamme);flamme.geometry.dispose();flamme.material.dispose();flamme=null;}if(mF){mF.dispose();mT.dispose();mF=mT=null;}if(TE){for(const k in TE)for(const g of[TE[k].F,TE[k].T])g&&g.dispose();TE=null;}},
    bruch(s,feuer){for(const e of s.inst||[]){e.c.setScalar(feuer?.22:.62);
        if(e.tor){e.tor.auf=0;torBild(e);}else if(s.t==='wagen'){e.m.copy(e.m0).multiply(_m.makeTranslation(0,.1,.3)).multiply(_m2.makeRotationX(1.25));}
        else{e.m.copy(e.m0).multiply(_m.makeScale(1,s.t==='wall'?.45:.2,1));}schreibe(e);}feuerNeu=true;},
    brand(o){feuerNeu=true;for(const e of o.inst||(o.seg&&o.seg.inst)||[]){e.c.multiplyScalar(.55);schreibe(e);}},
    asche(o){feuerNeu=true;if(o.zelt)for(const e of o.inst||[]){e.c.setScalar(.13);e.m.copy(e.m0).multiply(_m.makeScale(1.1,.22,1.1));schreibe(e);}},
    stand:()=>({inst:INST.length,netze:meshes.length,dreiecke:meshes.reduce((a,m)=>a+m.count*m.geometry.attributes.position.count/3,0),flammen:flamme?flamme.geometry.instanceCount:0}),
    frame(dt){
      if(dreckig){if(!TE){TE=fwTeile();material();}INST.length=0;tor.length=0;for(const e of DEKO){e.m.copy(e.m0);if(e.c0)e.c.copy(e.c0);INST.push(e);}
        for(const s of W.seg)strecke(s);
        for(const s of W.seg)if(s.tot)for(const e of s.inst){e.c.setScalar(.6);if(!e.tor)e.m.multiply(_m.makeScale(1,.25,1));}
        netze();feuerNeu=true;
        if(KORNR.frei){const C=W.lager,S=W.seg;KORNR.frei((x,z)=>{if(C&&Math.abs(x)<C.HW+7&&(z-C.z0)*C.s>-9&&(z-C.z0)*C.s<C.D+7)return true;for(const s of S)if(W.dist(s,x,z)<5.5)return true;return false;});}}
      if(feuerNeu)flammenSetzen();
      if((uhr+=dt)>.12){const d=uhr;uhr=0;
        for(const e of tor){const t=e.tor;if(t.s.tot)continue;let nah=false;const mx=(t.s.ax+t.s.bx)/2,mz=(t.s.az+t.s.bz)/2;
          for(const u of U)if(u.side===t.s.seite&&!gone(u)&&u.state!=='wartet'&&Math.abs(u.mx-mx)<u.rx+6&&Math.abs(u.mz-mz)<u.rz+7&&(u.curSpeed>.3||phase!=='schlacht'&&false)){nah=true;break;}
          const z=nah?1:0;if(Math.abs(t.auf-z)>.01){t.auf+=Math.max(-d*1.6,Math.min(d*1.6,z-t.auf));torBild(e);schreibe(e);}}
        if((wolke+=d)>.45){wolke=0;for(const it of W.items)if(it.st===1&&Math.random()<.6){const x=it.x+Math.random()-.5,z=it.z+Math.random()-.5;tlWolke(x,H(x,z)+2.6,z,WIND.x*.6,1.6+Math.random(),WIND.y*.6,4+Math.random()*3,1.6+Math.random(),.55,1);}}}
      if(LAGER.pos.length)lagerRauch(dt);}
  };
  return B;
}
function lagerRauch(dt){
  if((LAGER.t-=dt)>0)return;LAGER.t=.55;
  for(let k=0;k<LAGER.pos.length;k+=3){const x=LAGER.pos[k],y=LAGER.pos[k+1],z=LAGER.pos[k+2];
    tlWolke(x+(Math.random()-.5)*.4,y,z+(Math.random()-.5)*.4,WIND.x*.3,1.6+Math.random()*.5,WIND.y*.3,3.5+Math.random()*1.5,1.1,.3,1);
    if(NACHT)for(let j=0;j<2;j++)tl(KLEIN,x+(Math.random()-.5)*.6,y-.7,z+(Math.random()-.5)*.6,(Math.random()-.5)*.5,1.6+Math.random()*2,(Math.random()-.5)*.5,.9+Math.random()*1.4,.055,.95,5,y-3);}
}
/* ---- Grundriss: x quer, d = Tiefe von der Front nach hinten ---- */
function lagerBauen(g){
  if(FWK)FWK.bild.weg();FWK=null;LAGER.pos.length=0;
  if(!GEL||WA||HINT||BESUCH)return;
  const L=GEL.lager,F=GEL.feldwerk,seite=L?(L.seite?1:0):F&&F.seite!=null?(F.seite?1:0):OPT.extern&&F!==false&&GEL.vorteil!=null?(GEL.vorteil?1:0):null;
  if(seite==null)return;
  FWK=feldwerkNeu();FWK.seite=seite;FWK.bild=fwBild(FWK);
  if(!L)return;
  const W=FWK,B=W.bild,spaet=Math.max(0,...(g&&g.einheiten||[]).map(e=>e.epoche|0))>=3,t0=L.typ&&LAGER_NAME[L.typ]?L.typ:lagerTyp(g,seite),typ=L.doppel&&/jurten|wagenburg|redoute/.test(t0)?(spaet?'schanze':'palisade'):t0,s=seite?1:-1,rn=mulberry(4177+(GSAAT|0));
  const n=(g&&g.einheiten||[]).filter(e=>(e.s?1:0)===seite&&!e.verst).length,HW=Math.max(50,Math.min(74,34+n*2.4)),D=54,z0=s*(FELD_Z-60);
  const P=(x,d)=>[x,z0+s*d],farbe=(OPT.farben||[0xb02a22,0x7a3fa0])[seite];
  W.lager={typ,n:LAGER_NAME[typ],HW,D,z0,s,P};W.lage={x0:-HW,x1:HW,z0:Math.min(z0,z0+s*D),z1:Math.max(z0,z0+s*D)};W.zu=typ!=='jurten'&&typ!=='redoute';
  const mitte=P(0,D/2);
  /* Zug von Punkten [x,d]; Außenseite zeigt vom Lagerinneren weg */
  function linie(t,a,b,aussen){let[ax,az]=P(...a),[bx,bz]=P(...b);const m=aussen?P(...aussen):mitte,ux=bx-ax,uz=bz-az;
    if(-uz*((ax+bx)/2-m[0])+ux*((az+bz)/2-m[1])<0){[ax,bx]=[bx,ax];[az,bz]=[bz,az];}
    const lg=Math.hypot(bx-ax,bz-az),k=t==='tor'?1:Math.max(1,Math.round(lg/(t==='schanz'||t==='korb'?8:4)));
    for(let i=0;i<k;i++){const x0=ax+(bx-ax)*i/k,y0=az+(bz-az)*i/k,x1=ax+(bx-ax)*(i+1)/k,y1=az+(bz-az)*(i+1)/k;if(W.nass((x0+x1)/2,(y0+y1)/2))continue;
      const q=W.bauSeg(t,x0,y0,x1,y1,seite);const br=FWART[t].brand;if(br>=.3&&t!=='reiter')W.item((x0+x1)/2,(y0+y1)/2,2,br,seite,{seg:q});}}
  /* Seite a–b mit Torlücke (Breite br) bei Anteil u */
  function mitTor(t,a,b,u=.5,br=8,tor='tor'){const lg=Math.hypot(b[0]-a[0],b[1]-a[1]),q=(v)=>[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],h=br/2/lg;linie(t,a,q(u-h));linie(t,q(u+h),b);if(tor)linie(tor,q(u-h),q(u+h));return[q(u-h),q(u+h),q(u)];}
  const deko=(k,x,d,ry=0,sc=1,col)=>{const[wx,wz]=P(x,d);if(W.nass(wx,wz))return null;const e=B.setze(k,wx,wz,ry+(s>0?0:PI),sc,col);e.c0=e.c.clone();B.deko.push(e);return e;};
  const zelt=(k,x,d,r,ry=0,col)=>{const e=deko(k,x,d,ry+(rn()-.5)*.55,.84+rn()*.3,col!=null?col:[0xffffff,0xece4d4,0xd2c6b2,0xfaf3e4,0xbdb3a2][rn()*5|0]);if(!e)return;const[wx,wz]=P(x,d);W.item(wx,wz,r,1,seite,{zelt:true,inst:[e]});hindAdd(wx,wz,r*.66);const h=HIND[HIND.length-1];if(h&&h.x===wx)h.allein=true;};
  const banner=(x,d)=>{const[wx,wz]=P(x,d);if(W.nass(wx,wz))return;const e=B.setze('banner',wx,wz,s>0?0:PI,1,farbe);e.c0=e.c.clone();B.deko.push(e);};
  const turm=(x,d)=>deko('turm',x,d);
  /* je drei Zelte eine Rotte, dazwischen eine Lagergasse; hie und da fehlt eines */
  const reihen=(k,d0,nr,dx,dd,r,aus=6)=>{for(let j=0;j<nr;j++)for(const q of[-1,1]){let i=0;for(let x=aus+rn()*.8;x<HW-8;x+=dx+(++i%3?0:2.4))if(rn()>.11)zelt(k,q*(x+(rn()-.5)*.9),d0+j*dd+(rn()-.5)*1.5+(x>HW*.55?q*.7:0),r);}};
  const leine=(x,d)=>{const e=deko('leine',x,d,PI/2*(x<0?1:-1));if(!e)return;const[wx,wz]=P(x,d);for(let z=-3;z<=3;z+=2)hindAdd(wx+(x<0?.9:-.9),wz+z,1.1);};
  const w=HW,feld=(k,r)=>{zelt(k,0,D-11,r);banner(-r-2,D-14);banner(r+2,D-14);};
  if(typ==='castrum'){
    const Q=[[-w,5],[-w+5,0],[w-5,0],[w,5],[w,D-5],[w-5,D],[-w+5,D],[-w,D-5]];
    linie('wall',Q[0],Q[1]);mitTor('wall',Q[1],Q[2]);linie('wall',Q[2],Q[3]);mitTor('wall',Q[3],Q[4]);linie('wall',Q[4],Q[5]);mitTor('wall',Q[5],Q[6]);linie('wall',Q[6],Q[7]);mitTor('wall',Q[7],Q[0]);
    reihen('zleder',D-20,3,6,6.2,1.9,9);feld('feldrot',3.6);for(const x of[-7,7]){banner(x,3);banner(x,D-4);}
  }else if(typ==='wagenburg'){
    const N=16,Q=[];for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,c=Math.cos(a),sn=Math.sin(a);Q.push([Math.sign(c)*Math.pow(Math.abs(c),.55)*w,D/2+Math.sign(sn)*Math.pow(Math.abs(sn),.55)*D/2]);}
    for(let i=0;i<N;i++){const a=Q[i],b=Q[(i+1)%N];if(Math.abs((a[0]+b[0])/2)<6)mitTor('wagen',a,b,.5,8);else linie('wagen',a,b);}
    reihen('zrund',D-18,2,9,8,2.2,9);feld('rundgross',3.4);for(let i=0;i<8;i++)deko('karren',(rn()-.5)*w*1.5,D-24+rn()*4,rn()*TAU);
  }else if(typ==='jurten'){
    const Q=[[-w,D-12],[-w,16],[-w+14,3],[-22,0],[22,0],[w-14,3],[w,16],[w,D-12]];
    linie('wagen',Q[0],Q[1]);linie('wagen',Q[2],[-27,1]);linie('wagen',[-22,0],[-7,0]);linie('wagen',[7,0],[22,0]);linie('wagen',[27,1],Q[5]);linie('wagen',Q[6],Q[7]);
    reihen('jurte',D-19,3,10,8.5,2.7,9);feld('jurtegross',4.4);for(const x of[-w+8,w-8])for(let k=0;k<3;k++)deko('karren',x+(rn()-.5)*5,D-4-k*5,rn()*TAU);
  }else if(typ==='asien'){
    const Q=[[-w,0],[w,0],[w,D],[-w,D]];
    mitTor('zaun',Q[0],Q[1]);mitTor('zaun',Q[1],Q[2],.45);linie('zaun',Q[2],Q[3]);mitTor('zaun',Q[3],Q[0],.55);
    reihen('pavillon',D-19,3,7.5,7,2.1,9);feld('pavgross',3.8);
    for(const x of[-6.5,6.5])turm(x,2.4);for(const x of[-w+2.5,w-2.5])for(const d of[2.5,D-2.5])turm(x,d);
    for(let x=-w+8;x<w-6;x+=9)if(Math.abs(x)>9)banner(x,1.6);for(let x=-24;x<=24;x+=8)if(x)banner(x,D-22);
  }else if(typ==='schanze'){
    const b=Math.min(34,w*.62),Q=[[-w,7],[-b,-5],[-b+13,6],[b-13,6],[b,-5],[w,7],[w,D-8],[w-8,D],[-w+8,D],[-w,D-8]];
    linie('schanz',Q[0],Q[1]);linie('schanz',Q[1],Q[2]);mitTor('schanz',Q[2],Q[3],.5,8,'reiter');linie('schanz',Q[3],Q[4]);linie('schanz',Q[4],Q[5]);mitTor('schanz',Q[5],Q[6],.45,8,'reiter');linie('schanz',Q[6],Q[7]);mitTor('schanz',Q[7],Q[8],.5,8,null);linie('schanz',Q[8],Q[9]);mitTor('schanz',Q[9],Q[0],.55,8,'reiter');
    for(const[x0,x1]of[[-b+14,-6],[6,b-14]])if(x1-x0>4)linie('korb',[x0,3.6],[x1,3.6]);
    reihen('zkeil',D-19,4,5.6,5.2,1.7,8);feld('feldweiss',3.4);for(const q of[-1,1]){banner(q*6,D-22);deko('karren',q*(w-6),D-7,q);}
  }else if(typ==='redoute'){
    const r=19,innen=[0,9];
    linie('schanz',[-r,4],[-r+9,-2],innen);linie('schanz',[-r+9,-2],[r-9,-2],innen);linie('schanz',[r-9,-2],[r,4],innen);linie('schanz',[r,4],[r,18],innen);linie('schanz',[r,18],[7,21],innen);linie('schanz',[-7,21],[-r,18],innen);linie('schanz',[-r,18],[-r,4],innen);
    linie('korb',[-8,.6],[8,.6],innen);
    for(const q of[-1,1]){const x=q*(w-12);linie('schanz',[x-12,9],[x,0],[x,9]);linie('schanz',[x,0],[x+12,9],[x,9]);linie('korb',[x-3.5,5.5],[x+3.5,5.5],[x,12]);
      linie('reiter',[q*(r+3),3],[q*(w-26),3],[q*r,20]);linie('verhau',[q*(w+1),12],[q*(w+1),24],[0,18]);}
    reihen('zkeil',D-17,4,5.6,5,1.7,8);feld('feldweiss',3.4);banner(0,10);
  }else{
    const Q=[[-w,7],[-w+8,0],[w-8,0],[w,7],[w,D-6],[w-6,D],[-w+6,D],[-w,D-6]];
    linie('palisade',Q[0],Q[1]);const[t0,t1]=mitTor('palisade',Q[1],Q[2]);linie('palisade',Q[2],Q[3]);linie('palisade',Q[3],Q[4]);linie('palisade',Q[4],Q[5]);const[h0,h1]=mitTor('palisade',Q[5],Q[6]);linie('palisade',Q[6],Q[7]);linie('palisade',Q[7],Q[0]);
    for(const q of[t0,t1])turm(q[0]+(q[0]<0?-1.6:1.6),q[1]+2.4);for(const q of[h0,h1])turm(q[0]+(q[0]<0?-1.6:1.6),q[1]-2.4);
    reihen('zfirst',D-14,2,7,7,2.2,9);reihen('zrund',D-22,1,8,0,2.2,12);feld('rundgross',3.4);
  }
  if(L.doppel){   // doppelter Ring (122): vor der Front ein zweites Werk mit drei Gassen; Fußvolk kommt langsam hinüber, Reiter nur durch die Gassen
    const A=[[-w-2,-9],[-31,-13],[-25,-13],[-6,-13],[6,-13],[25,-13],[31,-13],[w+2,-9]];
    for(let i=0;i<8;i+=2)linie('schanz',A[i],A[i+1]);linie('pfaehle',[-w-2,-9],[-w-5,9]);linie('pfaehle',[w+2,-9],[w+5,9]);
    for(const[x0,x1]of[[-22,-9],[9,22]])linie(spaet?'reiter':'pfaehle',[x0,-7],[x1,-7]);for(const q of[-1,1])linie('verhau',[q*(w-14),-16],[q*w,-13]);
    if(!spaet)for(const x of[-28,28])turm(x,-7);}
  /* Lagerleben: Pferdeleinen an den Flanken, Vorräte und Feuer sparsam */
  if(typ!=='wagenburg')for(const q of[-1,1])leine(q*(w-3.6),D-13);
  for(const q of[-1,1]){deko('saecke',q*(w*.34+rn()*3),D-2.6-rn(),rn()*TAU);deko('saecke',q*(w*.66),D-24.5,rn()*TAU);}
  for(const q of[-1,1]){for(const[x,d]of[[w*.3,D-24],[w*.72,D-24],[w*.5,D-3]]){const[wx,wz]=P(q*x,d);if(!W.nass(wx,wz))B.feuer(wx,wz);}
    deko('waffen',q*5,D-22);deko('holz',q*(w*.5),D-25,q);deko('waffen',q*(w-9),D-23);}
  ausfallLager(W,L,P,seite);
  W.ordnen();
  /* im Lager liegt kein Acker: Feldfarbe und Furchen weg, darunter kommt der ausgetretene Boden */
  {const Q=feldTex.image.data;for(let j=0;j<SPZ;j++){const pz=-HZ+(j+.5)/SPZ*2*HZ;if((pz-z0)*s<(L.doppel?-19:-9)||(pz-z0)*s>D+7)continue;for(let i=0;i<SPX;i++){const px=-HX+(i+.5)/SPX*2*HX;if(Math.abs(px)<HW+7)Q[(j*SPX+i)*4+3]=0;}}feldTex.needsUpdate=true;}
  umHide(0,0,0,(px,pz)=>Math.abs(px)<HW+6&&(pz-z0)*s>(L.doppel?-19:-9)&&(pz-z0)*s<D+8);for(let x=-HW+4;x<HW;x+=9)for(let d=4;d<D;d+=10)umPaint(x,z0+s*d,7);
}
/* Verteidiger im Lager antreten lassen: Geschütze und Schützen vorn, Fußvolk dahinter, Reiter in der Mitte hinten */
function lagerAufstellen(){
  if(!FWK||!FWK.lager)return;
  const{HW,P,s}=FWK.lager,f=s>0?PI:0,M=U.filter(u=>u.side===FWK.seite&&u.state!=='wartet');
  const redoute=FWK.lager.typ==='redoute';
  const G=[M.filter(u=>u.art),M.filter(u=>!u.art&&u.fern&&!u.def.reit&&!u.ele),M.filter(u=>!u.art&&!u.fern&&!u.def.reit&&!u.ele),M.filter(u=>!u.art&&(u.def.reit||u.ele))];
  let d=5,breit=0,reihe=[],tief=0;
  const setz=(u,x,d)=>{const[wx,wz]=P(Math.max(-HW+u.rx+1,Math.min(HW-u.rx-1,x)),d);u.cx=Math.max(-FELD_X+8,Math.min(FELD_X-8,wx));u.cz=wz;u.f=f;u.zielF=null;u.hasDest=false;u.post=[u.cx,u.cz];setzSofort(u);};
  /* Redoute: erst die Werke besetzen (zwei Plätze in der Mitte, je einer in den Fleschen), der Rest dahinter als Reserve – niemand steht auf einer Brustwehr */
  if(redoute){const platz=[[-8,9],[8,9],[-(HW-12),12],[HW-12,12]];
    for(const L of G.slice(0,3))for(let i=0;i<L.length&&platz.length;){const u=L[i];if(u.rx>9){i++;continue;}const[x,dd]=platz.shift();setz(u,x,dd);L.splice(i,1);}
    d=24;}
  const raus=()=>{if(!reihe.length)return;reihe.sort((a,b)=>b.rang-a.rang);let l=0,r=0;reihe.forEach((q,i)=>{const b=q.b;let x;if(!i){x=0;l=-b/2;r=b/2;}else if(i&1){x=r+b/2;r+=b;}else{x=l-b/2;l-=b;}
        setz(q.u,x,d+q.u.rz);});
    d+=tief+2;reihe=[];breit=0;tief=0;};
  for(const L of G){for(const u of L){const b=2*u.rx+2.5;if(breit+b>2*HW-10)raus();reihe.push({u,b,rang:u.gen?-1:u.strength});breit+=b;tief=Math.max(tief,2*u.rz);}
    if(L!==G[0])raus();}
  raus();
}
