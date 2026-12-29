/* ====================================================================================================
   STRASSE der Besuchsstadt: belegte Flächen aus der echten Geometrie (Kamera und Leute), Schmuck an kahlen Wänden
   (Türen, Läden, Sockelanstrich, Putzschäden, Schriftfelder, Kram) und Forum (Pflasterbänder, Rednerbühne, Standbilder).
   Nur im Besuch (?besuch); der Schlachtkern bleibt unberührt.
   ==================================================================================================== */
const STADTSTRASSE=(()=>{
let rs=1;const rz=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;},rw=(a,b)=>a+(b-a)*rz(),rwahl=a=>a[Math.floor(rz()*a.length)%a.length];
const lin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];},mal=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
let netz=null;
/* Dreiecke abtasten: f(x,y,z) für Punkte mit y im Band [u,o] */
function tasten(geo,m,u,o,f){const P=geo.attributes.position.array,I=geo.index&&geo.index.array,e=m.elements,n=I?I.length:P.length/3;const V=[0,0,0,0,0,0,0,0,0];
  for(let t=0;t<n;t+=3){for(let k=0;k<3;k++){const i=(I?I[t+k]:t+k)*3,x=P[i],y=P[i+1],z=P[i+2];V[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];V[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];V[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
    if(Math.max(V[1],V[4],V[7])<u||Math.min(V[1],V[4],V[7])>o)continue;const ax=V[3]-V[0],ay=V[4]-V[1],az=V[5]-V[2],bx=V[6]-V[0],by=V[7]-V[1],bz=V[8]-V[2];
    const s=Math.min(60,Math.max(1,Math.ceil(Math.max(Math.hypot(ax,ay,az),Math.hypot(bx,by,bz),Math.hypot(bx-ax,by-ay,bz-az))/.22)));
    for(let i=0;i<=s;i++)for(let j=0;j<=s-i;j++){const a=i/s,b=j/s,y=V[1]+ay*a+by*b;if(y>=u&&y<=o)f(V[0]+ax*a+bx*b,y,V[2]+az*a+bz*b);}}}
/* alles Feste zwischen Knie und Kopf: Häuser (Nahstufe), dazu alle einzelnen Netze der Szene (Kram, Stände, Mauern, Schmuck) */
function belegt(ST,f){const y=ST.y,R=ST.RI,rm=R.rmax+4;
  if(HSTADT&&HSTADT.haus)for(let i=0;i<HSTADT.n;i++){const H=HSTADT.haus(i);if(Math.hypot(H.h.x-R.cx,H.h.z-R.cz)<rm+20)tasten(H.g,H.m,y+.35,y+2.3,f);}
  scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||!o.geometry||!o.geometry.attributes.position||o===himmel)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius>220||g.attributes.position.count>600000)return;tasten(g,o.matrixWorld,y+.35,y+2.3,f);});}
/* ---------- Wände eines Hauses vermessen: je Seite Fächer (25 cm) mit der äußersten Tiefe ---------- */
const FA=.25,NY=16;
function seiten(H){const P=H.g.attributes.position.array,I=H.g.index&&H.g.index.array,n=I?I.length:P.length/3,e=H.m.elements,sx=Math.hypot(e[0],e[1],e[2]),sy=Math.hypot(e[4],e[5],e[6]),sz=Math.hypot(e[8],e[9],e[10]);
  const b=H.g.boundingBox||(H.g.computeBoundingBox(),H.g.boundingBox),W=Math.max(-b.min.x,b.max.x)*sx+.3,D=Math.max(-b.min.z,b.max.z)*sz+.3;
  const S=[0,1,2,3].map(k=>{const L=(k&1?D:W)*2,nu=Math.ceil(L/FA);return{k,L,nu,t:new Float32Array(nu*NY).fill(-99)};});
  const m=new THREE.Matrix4().makeScale(sx,sy,sz);
  tasten(H.g,m,0,NY*FA,(x,y,z)=>{const j=Math.min(NY-1,y/FA|0);for(const s of S){const u=s.k===0?x:s.k===1?-z:s.k===2?-x:z,t=s.k===0?z:s.k===1?x:s.k===2?-z:-x,i=(u+s.L/2)/FA|0;if(t>0&&i>=0&&i<s.nu&&t>s.t[j*s.nu+i])s.t[j*s.nu+i]=t;}});
  return S;}
/* längste glatte, leere Stücke einer Seite bis zur Höhe hoch: [u0,u1,tiefe] */
function glatt_(s,hoch){const R=[],nj=Math.ceil(hoch/FA);let a=-1,d=0,vorn=0;for(let i=0;i<=s.nu;i++){let ok=i<s.nu,min=99,max=-99;if(ok)for(let j=1;j<nj;j++){const v=s.t[j*s.nu+i];if(v<-50){ok=false;break;}if(v<min)min=v;if(v>max)max=v;}
    if(ok&&max-min>.09)ok=false;if(ok&&a>=0&&Math.abs(max-d)>.09)ok=false;
    if(ok){if(a<0){a=i;d=vorn=max;}else if(max>vorn)vorn=max;}else{if(a>=0&&(i-a)*FA>=1.5)R.push([a*FA-s.L/2+.05,i*FA-s.L/2-.05,vorn+.012]);a=-1;if(i<s.nu&&min<99&&max-min<=.09){a=i;d=vorn=max;}}}
  return R;}
/* ---------- Bauteile in Wandkoordinaten (x längs, y hoch, z = Abstand vor die Wand) ---------- */
let K=null;
const kk=(s,x0,y0,z0,x1,y1,z1,c,o)=>K.kasten(s,x0,y0,z0,x1,y1,z1,c,o);
const platte=(s,x0,y0,x1,y1,z,c)=>{const m=K.MASS[s]||1;K.q4(s,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[[x0/m,y0/m],[x1/m,y0/m],[x1/m,y1/m],[x0/m,y1/m]],c);};
const HOLZ=['#6b4a2e','#4f3824','#7a5a3a','#5a4a34','#6e3a28'],TUCH=['#8d3b28','#b59256','#6c7350','#c8b48a','#586876'];
function tuer(x){const h=lin(rwahl(HOLZ)),st=lin('#c2b298');kk('stein',x-.74,0,0,x+.74,.12,.34,mal(st,.8),'u');
  for(const s of[-1,1])kk('stein',x+s*.56-.09,.12,0,x+s*.56+.09,2.34,.1,st,'u');kk('stein',x-.74,2.34,0,x+.74,2.54,.14,st);
  platte('glas',x-.47,.12,x+.47,2.34,.012,[.12,.1,.09]);for(let i=0;i<5;i++)kk('holz',x-.46+i*.185,.13,.012,x-.46+i*.185+.175,2.3,.045,mal(h,rw(.85,1.15)),'u');
  for(const y of[.5,1.25,2.0]){kk('holz',x-.46,y,.045,x+.46,y+.09,.065,mal(h,.7));for(let i=0;i<5;i++)kk('glas',x-.39+i*.185,y+.025,.065,x-.355+i*.185,y+.065,.085,[1.5,1.2,.7]);}}
function laden(x){const st=lin('#b9a88c'),h=lin(rwahl(HOLZ)),c=lin(rwahl(TUCH));platte('glas',x-1.05,0,x+1.05,2.45,.012,[.1,.08,.065]);
  for(const s of[-1,1])kk('stein',x+s*1.14-.1,0,0,x+s*1.14+.1,2.45,.12,st,'u');kk('holz',x-1.3,2.45,0,x+1.3,2.66,.16,mal(h,.8));
  /* Regal mit Krügen im Dunkeln, gemauerte Theke, angelehnte Ladenbretter */
  for(const y of[1.35,1.8]){kk('holz',x-.95,y,.012,x+.25,y+.05,.14,h);for(let i=0;i<4;i++)K.wo(x-.78+i*.3,y+.05,.08,0,()=>{const t=lin(rwahl(['#a5673f','#96573a','#b07a4c']));K.rohr('putz',.05,.09,.13,7,t,0);K.wo(0,.13,0,0,()=>K.rohr('putz',.09,.04,.11,7,t,1));});}
  kk('putz',x-1.04,0,.02,x+.35,.86,.46,lin('#b39a78'),'u');kk('stein',x-1.06,.86,0,x+.4,.95,.52,st);platte('putz',x-1.02,.1,x+.33,.62,.462,lin('#8a3a28'));
  for(let i=0;i<4;i++)kk('holz',x+.5+i*.14,0,.02,x+.63+i*.14,2.42,.08+(i&1)*.025,mal(h,rw(.9,1.2)),'u');
  const s=K.MASS.fachwand;for(let i=0;i<6;i++){const a=x-1.3+i*.433,b=a+.433,f=i&1?mal(c,.82):c;K.q4('stoff',[a,2.12,.75],[b,2.12,.75],[b,2.5,.14],[a,2.5,.14],[[0,0],[1,0],[1,1],[0,1]],f);K.q4('stoff',[a,1.96+(i&1)*.03,.77],[b,1.96+(i&1)*.03,.77],[b,2.12,.75],[a,2.12,.75],[[0,0],[1,0],[1,1],[0,1]],mal(f,.9));}}
function sockel(a,b){const c=lin(rwahl(['#8f3a27','#8f3a27','#a0682f','#5d4a3a','#7d3226']));platte('putz',a,0,b,1.12,.006,c);platte('putz',a,1.12,b,1.18,.007,mal(c,.45));platte('putz',a,0,b,.22,.008,mal(c,.55));}
/* abgeplatzter Putz: unregelmäßiger Fleck mit Ziegeln darunter */
function schaden(x,y,r){const n=11,P=[];for(let i=0;i<n;i++){const a=i/n*6.283,q=r*rw(.45,1.15);P.push([x+Math.cos(a)*q*1.25,Math.max(.02,y+Math.sin(a)*q*.75)]);}
  const m=K.MASS.ziegel,uv=p=>[p[0]/m*1.6,p[1]/m*1.6],c=[y+0,0];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],M=[x,y];K.q4('ziegel',[M[0],M[1],.01],[a[0],a[1],.01],[b[0],b[1],.01],[b[0],b[1],.01],[uv(M),uv(a),uv(b),uv(b)],[.72,.52,.42]);
    const A=[x+(a[0]-x)*1.13,y+(a[1]-y)*1.13],B=[x+(b[0]-x)*1.13,y+(b[1]-y)*1.13];K.q4('putz',[a[0],a[1],.012],[A[0],A[1],.012],[B[0],B[1],.012],[b[0],b[1],.012],[[0,0],[.2,0],[.2,.2],[0,.2]],[.40,.33,.25]);}}
/* gemaltes Schriftfeld: rote Pinselstriche in Zeilen, keine lesbaren Wörter */
function schrift(x,y){const c=lin('#8a2318'),w=rw(1.2,1.6);platte('putz',x-w/2-.1,y-.1,x+w/2+.1,y+.72,.008,[.9,.85,.72]);
  for(let z=0;z<3;z++){const h=z?.13:.2,yy=y+(2-z)*.2;let u=x-w/2+rw(0,.1);while(u<x+w/2-.1){const b=rw(.06,.11),art=rz()*4|0,d=.022;
      const strich=(x0,y0,x1,y1)=>K.q4('putz',[x0,y0,.012],[x0+d,y0,.012],[x1+d,y1,.012],[x1,y1,.012],[[0,0],[.1,0],[.1,.1],[0,.1]],c);
      strich(u,yy,art===2?u+b/2:u,yy+h);if(art!==3)strich(u+b,yy,art===2?u+b/2:u+b,yy+h);if(art===0||art===1)platte('putz',u,yy+(art?h-d:h/2),u+b,yy+(art?h:h/2+d),.012,c);u+=b+rw(.045,.07);}}}
function fenster(x,y){const h=lin(rwahl(HOLZ)),st=lin('#c2b298');platte('glas',x-.32,y,x+.32,y+.82,.012,[.1,.1,.11]);kk('stein',x-.45,y-.1,0,x+.45,y,.14,st);kk('holz',x-.45,y+.82,0,x+.45,y+.94,.1,mal(h,.8));
  for(const s of[-1,1]){kk('holz',x+s*.47-.14,y,.01,x+s*.47+.14,y+.8,.05,h);kk('holz',x+s*.47-.14,y+.2,.05,x+s*.47+.14,y+.27,.065,mal(h,.7));kk('holz',x+s*.47-.14,y+.55,.05,x+s*.47+.14,y+.62,.065,mal(h,.7));}}
function kram(x){const T=STADTVIERTEL.kram,q=rz()*6|0;
  if(q===0){T.amphore(x-.22,.24,rw(1,1.3));T.amphore(x+.18,.2,rw(.8,1.1));}
  else if(q===1){T.kiste(x,0,.28,1.1,rw(-.3,.3));T.kiste(x+.05,.37,.27,.8,rw(-.5,.5));T.korb(x+.55,0,.26,.22,'#8a7a34');}
  else if(q===2)T.bank(x,.3,0);else if(q===3){T.korb(x-.25,0,.3,.26,'#b0502f');T.korb(x+.3,0,.24,.2,'#6f7a34');}
  else if(q===4)T.fass(x,.35,1);else{for(let j=0;j<3;j++)for(let i=0;i<5-j;i++)kk('holz',x-.55+i*.22+j*.1,j*.17,.05,x-.36+i*.22+j*.1,.17+j*.17,.5,mal(lin('#8a6a44'),rw(.6,1.2)),'u');}}
/* ---------- Standbild aus hellem Stein: gefaltete Toga, Kopf, ausgestreckter Arm ---------- */
function ringkoerper(s,prof,n,falt,c){for(let k=0;k<prof.length-1;k++){const[y0,a0,b0]=prof[k],[y1,a1,b1]=prof[k+1];for(let i=0;i<n;i++){const P=(j,y,a,b)=>{const w=j/n*6.283,f=1+falt*(Math.sin(w*9+y*2.3)*.6+Math.sin(w*5-y*4)*.4)*Math.max(0,1.5-y);return[Math.sin(w)*a*f,y,Math.cos(w)*b*f];};
      K.q4(s,P(i,y0,a0,b0),P(i+1,y0,a0,b0),P(i+1,y1,a1,b1),P(i,y1,a1,b1),[[i/n,y0],[(i+1)/n,y0],[(i+1)/n,y1],[i/n,y1]],mal(c,.94+.1*Math.sin(i/n*6.283*9+y0*2)*(y0<1.3?1:0)));}}}
function figur(x,z,ry,sockelH,gr){const st=lin('#cfc4ad'),m=lin('#e9e2d2'),rot=lin('#8c3526');K.wo(x,0,z,ry,()=>{kk('stein',-.85,0,-.85,.85,.28,.85,mal(st,.8),'u');kk('stein',-.6,.28,-.6,.6,sockelH,.6,st,'u');kk('stein',-.74,sockelH,-.74,.74,sockelH+.2,.74,m);platte('putz',-.45,sockelH*.45,.45,sockelH*.8,.61,lin('#9a8a70'));
  K.wo(0,sockelH+.2,0,0,()=>{const g=gr||1,p=q=>q.map(v=>[v[0]*g,v[1]*g,v[2]*g]);ringkoerper('putz',p([[0,.34,.28],[.25,.29,.23],[.75,.25,.19],[1.0,.23,.17],[1.3,.29,.18],[1.46,.31,.16],[1.55,.14,.11],[1.6,.07,.07]]),24,.11,m);
    ringkoerper('putz',p([[1.58,.065,.065],[1.66,.11,.12],[1.78,.125,.13],[1.88,.08,.09],[1.92,.01,.01]]),12,0,m);
    const arm=(A,B,r)=>{const L=8;for(let i=0;i<L;i++){const a=i/L*6.283,b=(i+1)/L*6.283,P=(Q,w,rr)=>[(Q[0]+Math.cos(w)*rr)*g,(Q[1]+Math.sin(w)*rr)*g,Q[2]*g];K.q4('putz',P(A,a,r),P(A,b,r),P(B,b,r*.75),P(B,a,r*.75),[[0,0],[.1,0],[.1,.3],[0,.3]],m);}};
    arm([.26,1.42,0],[.40,1.12,.14],.085);arm([.40,1.12,.14],[.55,1.30,.52],.065);arm([-.27,1.42,0],[-.34,1.02,.05],.085);arm([-.34,1.02,.05],[-.24,.86,.2],.06);
    for(let i=0;i<10;i++){const t=i/10,u=(i+1)/10,P=(t,o)=>[(-.29+.52*t)*g,(1.46-.7*t+o)*g,(.175+.06*Math.sin(t*3.14))*g];K.q4('stoff',P(t,0),P(u,0),P(u,.11),P(t,.11),[[0,0],[1,0],[1,1],[0,1]],rot);}});});}
/* ---------- Schrift aus Strichen: kurze lateinische Formen ---------- */
const BUCH={A:'0,0 .5,1 1,0;.2,.4 .8,.4',C:'1,.85 .7,1 .3,1 0,.7 0,.3 .3,0 .7,0 1,.15',E:'1,1 0,1 0,0 1,0;0,.5 .8,.5',I:'.5,0 .5,1',L:'0,1 0,0 .9,0',M:'0,0 .1,1 .5,.3 .9,1 1,0',N:'0,0 0,1 1,0 1,1',O:'.3,0 0,.3 0,.7 .3,1 .7,1 1,.7 1,.3 .7,0 .3,0',
  P:'0,0 0,1 .7,1 1,.8 .7,.5 0,.5',Q:'.3,0 0,.3 0,.7 .3,1 .7,1 1,.7 1,.3 .7,0 .3,0;.6,.3 1.1,-.12',R:'0,0 0,1 .7,1 1,.8 .7,.5 0,.5;.45,.5 1,0',S:'1,.85 .7,1 .2,1 0,.78 .2,.56 .8,.44 1,.22 .8,0 .3,0 0,.15',T:'0,1 1,1;.5,1 .5,0',V:'0,1 .5,0 1,1'};
function wort(text,x,y,h,z,c){const b=h*.62,sp=h*.28,d=h*.13;let u=x-(text.length*b+(text.length-1)*sp)/2;
  for(const k of text){for(const zug of(BUCH[k]||'').split(';')){const P=zug.split(' ').map(q=>q.split(',').map(Number)).filter(q=>q.length===2);
      for(let i=1;i<P.length;i++){const ax=u+P[i-1][0]*b,ay=y+P[i-1][1]*h,bx=u+P[i][0]*b,by=y+P[i][1]*h,l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l*d/2,ny=(bx-ax)/l*d/2,ex=(bx-ax)/l*d*.35,ey=(by-ay)/l*d*.35;
        K.q4('putz',[ax-ex-nx,ay-ey-ny,z],[bx+ex-nx,by+ey-ny,z],[bx+ex+nx,by+ey+ny,z],[ax-ex+nx,ay-ey+ny,z],[[0,0],[.1,0],[.1,.1],[0,.1]],c);}}u+=b+sp;}}
function schild(x,y,text){const w=text.length*.2+.25;kk('holz',x-w/2,y,.05,x+w/2,y+.36,.11,lin('#c9a77a'));kk('holz',x-w/2-.04,y+.36,.03,x+w/2+.04,y+.42,.13,lin('#4a3020'));wort(text,x,y+.07,.22,.114,lin('#6a1a10'));}
/* Rad und Handkarren mit Ladung, Pferdetränke, Tauben */
function rad(x,y,z,r){const h=lin('#5c4028'),n=12;for(const s of[0,.09])for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,P=(w,q)=>[x+s,y+Math.sin(w)*q,z+Math.cos(w)*q],V=[P(a,r*.8),P(a,r),P(b,r),P(b,r*.8)];K.q4('holz',...(s?V:V.slice().reverse()),[[0,0],[.2,0],[.2,.2],[0,.2]],h);}
  for(let i=0;i<4;i++){const a=i*.785,c=Math.cos(a),sn=Math.sin(a),P=(t,o)=>[x+.05,y+sn*t+c*o,z+c*t-sn*o];for(const f of[[-r,-.03],[-r,.03]])K.q4('holz',P(-r,-.03),P(r,-.03),P(r,.03),P(-r,.03),[[0,0],[1,0],[1,.1],[0,.1]],mal(h,.9));}}
function karren(){const h=lin('#7a5a38'),T=STADTVIERTEL.kram;kk('holz',-.55,.62,-.9,.55,.72,.9,h);for(const s of[-1,1]){kk('holz',s*.55-.04,.72,-.9,s*.55+.04,1.05,.9,mal(h,.85));kk('holz',s*.4-.04,.6,.9,s*.4+.04,.68,2.0,mal(h,.7));}
  rad(-.74,.55,-.1,.55);rad(.65,.55,-.1,.55);kk('holz',-.04,0,.75,.04,.62,.83,mal(h,.6));T.amphore(-.25,-.5,.9);
  K.wo(0,.72,0,0,()=>{T.korb(.2,0,.35,.3,'#c49a3a');T.korb(-.22,0,.15,.26,'#b0502f');kk('stoff',-.45,0,-.8,.45,.34,-.2,lin('#b59a6a'),'u');});}
function traenke(){const st=lin('#b9ac92');for(const[a,b,c,d]of[[-1.1,.3,1.1,.46],[-1.1,-.46,1.1,-.3],[-1.1,-.3,-.94,.3],[.94,-.3,1.1,.3]])kk('stein',a,0,b,c,.7,d,st,'u');kk('glas',-.94,.4,-.3,.94,.55,.3,[.75,1.0,1.05],'ulr');}
function tauben(n){for(let i=0;i<n;i++){const x=rw(-1.6,1.6),z=rw(-1.6,1.6),c=lin(rwahl(['#8a8e96','#6f737c','#b8b4ac','#5a5c66']));K.wo(x,0,z,rw(0,6.28),()=>{K.wo(0,.07,0,0,()=>{K.rohr('putz',.035,.075,.05,7,c,0);K.wo(0,.05,0,0,()=>K.rohr('putz',.075,.03,.06,7,c,1));});K.wo(0,.14,.07,0,()=>K.rohr('putz',.028,.032,.06,6,mal(c,.7),1));kk('holz',-.02,.07,-.16,.02,.1,-.06,mal(c,.6));for(const s of[-.025,.025])kk('holz',s-.006,0,-.006,s+.006,.08,.006,lin('#8a4a3a'),'u');});}}
/* ---------- Forum ---------- */
function forum(ST,dazu){const R=ST.RI,s=ST.WA.s,d=R.plan?-s*R.dreh:0,P=R.PR,g=ST.g,st=lin('#cfc2a6'),dunkel=lin('#8d8272');
  K.wo(R.cx,ST.y,R.cz,d,()=>{
    /* helle Plattenbänder: Rand und ein Weg quer über den Platz */
    const band=(x0,z0,x1,z1,c)=>{const lang=Math.abs(x1-x0)>Math.abs(z1-z0),L=lang?x1-x0:z1-z0,n=Math.round(L/1.1);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n-.012,X0=lang?x0+(x1-x0)*a:x0,X1=lang?x0+(x1-x0)*b:x1,Z0=lang?z0:z0+(z1-z0)*a,Z1=lang?z1:z0+(z1-z0)*b,m=2;
        K.q4('stein',[X0,.035,Z1],[X1,.035,Z1],[X1,.035,Z0],[X0,.035,Z0],[[X0/m,Z1/m],[X1/m,Z1/m],[X1/m,Z0/m],[X0/m,Z0/m]],mal(c,rw(.82,1.02)));}};
    const q=P*.62;band(-q,-q,q,-q+1,st);band(-q,q-1,q,q,st);band(-q,-q+1,-q+1,q-1,st);band(q-1,-q+1,q,q-1,st);band(-1.1,-q+1,1.1,q-1,mal(st,.9));band(-q+1,-.35,-1.1,.35,dunkel);band(1.1,-.35,q-1,.35,dunkel);});
  const w=(u,v)=>{const c=Math.cos(d),sn=Math.sin(d);return[R.cx+u*c+v*sn,R.cz-u*sn+v*c];};
  /* wo steht der Tempel aus Sicht des Platzes? +1/-1 entlang v */
  const T0=ST.tempel,vt=T0?Math.sign((T0.x-R.cx)*Math.sin(d)+(T0.z-R.cz)*Math.cos(d))||1:-s;
  /* Rednerbühne: seitlich, zum Platz gewandt */
  if(g>0){const[x,z]=w(-P*.64,P*.22*vt);K.wo(x,ST.y,z,d+Math.PI/2,()=>{kk('stein',-4,0,-1.6,4,1.15,1.4,mal(st,.88),'u');kk('stein',-4.15,1.15,-1.75,4.15,1.32,1.55,st);for(let i=0;i<5;i++){const a=-3.8+i*1.55;platte('putz',a,.2,a+1.3,.95,1.41,i&1?lin('#8a3a28'):lin('#d8cdb4'));}
      for(let i=0;i<4;i++)kk('stein',4,0,-1.0+i*.0,5.6-i*.4,.29*(i+1),.9,mal(st,.8+.05*i),'u');for(let i=0;i<9;i++){kk('stein',-4+i*1-.07,1.32,1.36,-4+i*1+.07,2.1,1.5,st,'u');}kk('stein',-4.1,2.1,1.32,4.1,2.2,1.54,st);wort('SPQR',0,.42,.5,1.43,lin('#e8d9b0'));});dazu(x,z,5.8,2,d+Math.PI/2);}
  /* Ehrensäulen mit Standbildern und Marktbuden mit Ware am Boden */
  const n=[1,2,4][g];for(let i=0;i<n;i++){const u=(i&1?1:-1)*P*.3,v=(i<2?.12:.44)*P*s;const[x,z]=w(u,v);figur(x,z,d+(s>0?0:Math.PI),i<2?2.3:1.6,1.15);dazu(x,z,.9,.9,0);}
  const T=STADTVIERTEL.kram;for(let i=0;i<[3,5,7][g];i++){const a=i*2.4+.7,r=P*(.34+.28*((i*5)%3)/3),x=R.cx+Math.sin(a)*r,z=R.cz+Math.cos(a)*r;if(Math.abs((x-R.cx)*Math.cos(d)-(z-R.cz)*Math.sin(d))<2.2)continue;
    K.wo(x,ST.y,z,rw(0,6.28),()=>{const c=lin(rwahl(TUCH));K.q4('stoff',[-.9,.03,.7],[.9,.03,.7],[.9,.03,-.7],[-.9,.03,-.7],[[0,0],[1,0],[1,1],[0,1]],c);T.korb(-.5,.03,-.25,.27,'#b0502f');T.korb(.1,.03,.2,.3,'#c49a3a');T.amphore(.6,-.35,1.1);T.amphore(.75,.05,.9);T.kiste(-.45,.03,.35,1,.4);});dazu(x,z,1.0,.9,0);}  /* Inschrift am Tempelfries und auf einer Tafel an der Front */
  if(T0){K.wo(T0.x,ST.y,T0.z,T0.ry,()=>{const zf=T0.td/2-3.5;const yf=T0.ph+T0.sh,w0=K.W;K.W=0;/* gerade und vor dem (schief gestellten) Gebälk, sonst schneidet es die Schrift an *//* Inschrift im Stein: durchlaufendes Band in der Farbe des Gebälks mit schmalen Profilen; vertiefte Buchstaben (dunkel, darunter eine helle Kante) */const br=Math.max(1.7,T0.tw/2-.35),fs=lin('#c4b69a');kk('stein',-br,yf+.05,zf+.02,br,yf+.86,zf+.14,fs);kk('stein',-br-.05,yf+.01,zf+.02,br+.05,yf+.08,zf+.18,mal(fs,1.08));kk('stein',-br-.05,yf+.83,zf+.02,br+.05,yf+.9,zf+.18,mal(fs,1.08));wort('SPQR',.014,yf+.203,.5,zf+.146,lin('#e4d8bc'));wort('SPQR',0,yf+.215,.5,zf+.152,lin('#4a3322'));K.W=w0;});}
  /* Leben am Platz: Karren mit Ladung, Tränke, Krüge, Bänke, Tauben. Lage in Platzmaßen (u quer, v zum Tempel hin) */
  const lege=(u,v,ry,hb,ht,fn)=>{const[x,z]=w(u*P,v*P*vt);if(T0&&Math.abs((x-T0.x)*Math.cos(T0.ry)-(z-T0.z)*Math.sin(T0.ry))<T0.tw/2+hb&&Math.abs((x-T0.x)*Math.sin(T0.ry)+(z-T0.z)*Math.cos(T0.ry))<T0.td/2+ht)return null;K.wo(x,ST.y,z,d+ry,fn);if(hb)dazu(x,z,hb,ht,d+ry);return[x,z];};
  {const q=lege(.36,-.5,.5,.9,1.3,karren);if(q)ST.arbeit.push([q[0]+1.5,q[1]+.3,q[0],q[1]]);}
  if(g>0)lege(-.5,-.55,2.3,.9,1.3,karren);
  lege(-.34,-.34,.2,1.15,.5,traenke);
  for(const[u,v,r]of[[.56,.34,1.57],[-.56,.6,-1.57],[.22,-.72,0],[-.22,-.72,0]])lege(u,v,r,.95,.3,()=>STADTVIERTEL.kram.bank(0,0,0));
  for(const[u,v]of[[.5,.55],[-.44,.02],[.2,.5]])lege(u,v,rw(0,6),.7,.5,()=>{const t=STADTVIERTEL.kram;for(let i=0;i<5;i++)t.amphore((i%3)*.42-.4,(i/3|0)*.4-.2,rw(.95,1.35));});
  for(const[u,v]of[[.14,-.2],[-.2,.34],[.3,.62]])lege(u,v,0,0,0,()=>tauben(7));
}
/* ---------- alles aufbauen ---------- */
/* raw(x,z): Feld frei nach Häusern und Kram; dazu(x,z,hb,ht,ry): neue Sperrfläche */
function bauen(ST,raw,dazu){rs=4111+ST.plan.saat*7;K=HAUS.kit;K.material();K.leer();K.sd=977;K.W=1;K.DET=0;const R=ST.RI,zahl={tuer:0,laden:0,schrift:0,schaden:0};
  forum(ST,dazu);
  for(let i=0;HSTADT&&i<HSTADT.n;i++){const H=HSTADT.haus(i),h=H.h;if(h.viertelbau||h.kirche||Math.hypot(h.x-R.cx,h.z-R.cz)>Math.min(R.rmax*.8,95))continue;
    for(const s of seiten(H)){const ry=h.ry+s.k*Math.PI/2,c=Math.cos(ry),sn=Math.sin(ry),welt=(u,t)=>[h.x+u*c+t*sn,h.z-u*sn+t*c];
      for(const[a,b,d]of glatt_(s,2.6)){const m=(a+b)/2,L=b-a;if(![a+.3,m,b-.3].every(u=>raw(...welt(u,d+.8))))continue;
        const[x,z]=welt(0,d);K.wo(x,h.y,z,ry,()=>{let frei=[[a,b]];const q=rz();
          if(L>=2.8&&(q<(K.fein?.37:.34)||K.fein&&zahl.laden<7)){const u=rw(a+1.35,b-1.35);laden(u);zahl.laden++;schild(u,2.72,rwahl(['PANIS','VINVM','OLEVM','SALVE','PANIS','VINVM']));frei=[[a,u-1.35],[u+1.35,b]];dazu(...welt(u,d+.3),1.2,.3,ry);}
          else if(q<.74){const u=rw(a+.75,b-.75);tuer(u);zahl.tuer++;frei=[[a,u-.75],[u+.75,b]];}
          const so=rz()<.85;for(const[p,q2]of frei){const l=q2-p;if(l<.6)continue;if(so)sockel(p,q2);const u=(p+q2)/2;
            if(l>=(K.fein?1.75:1.9)&&(rz()<.3||K.fein&&zahl.schrift<4)){if(rz()<.5)schrift(u,1.35);else{const t=rwahl(['SPQR','AVE','SALVE','VOTA','LEPOS']);platte('putz',u-t.length*.14-.15,1.42,u+t.length*.14+.15,1.9,.008,[.9,.85,.72]);wort(t,u,1.51,.3,.012,lin('#8a2318'));}zahl.schrift++;}else if(rz()<(K.fein?.74:.6)){schaden(rw(p+.3,q2-.3),rz()<.6?rw(.15,.5):rw(1.4,2.2),rw(.22,Math.min(.55,l*.3)));zahl.schaden++;}
            if(l>=1.4&&rz()<.75){const v=rw(p+.6,q2-.6);kram(v);dazu(...welt(v,d+.28),.6,.3,ry);}}});}
      /* leere Obergeschosse: ein Fenster mit Läden */
      for(const[a,b,d]of glatt_(s,4.4)){if(b-a>=1.6&&rz()<.85&&raw(...welt((a+b)/2,d+.8))){const[x,z]=welt(0,d);K.wo(x,h.y,z,ry,()=>fenster(rw(a+.75,b-.75),2.95));}}}}
  if(!FOTO.ab('leben'))LEBEN.alles(ST);
  const M=K.netz();K.W=0;M.castShadow=true;M.receiveShadow=true;M.frustumCulled=false;M.layers.enable(2);if(netz){scene.remove(netz);netz.geometry.dispose();}netz=M;scene.add(M);
  return zahl;}
return{bauen,belegt,figur:(x,z,ry,h,g)=>{K=HAUS.kit;figur(x,z,ry,h,g);}};})();
