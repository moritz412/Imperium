/* Häuser der Antike aus Bauteilen in echten Maßen (Meter). Baut auf HAUS (haus.js) auf: dieselben Sammler, derselbe Schichtenstapel,
   dasselbe Material (Brand, Nacht, Regen, Schnee). Drei Bauweisen: 'rom' (Atrium, Insula, Werkstatt), 'ost' (griechisch/punisch/östlich:
   Hofhaus, Flachdach, Peristyl), 'kelt' (Pfostenhaus mit Flechtwand und Stroh). Front nach +z, Ursprung = Mitte des Grundrisses.
   Drei Schichten, die die Antike nicht braucht (flacher Dachziegel, Fachwerk-Fernbild, Fachwand), bekommen andere Bilder: kein Mehrverbrauch. */
const HAUSAN=(()=>{
const K=HAUS.kit,{q4,kasten,rohr,wo,rein,mal,lin,z,zw,wahl,ht,vn,fb}=K;
let DET=0;
const M4=()=>new THREE.Matrix4(),kl=v=>Math.max(0,Math.min(1,v));
/* ---------- Bilder ---------- */
function bilder(bau){
  K.antik=1;K.NS=256;   // halbe Auflösung: ein Viertel Grafikspeicher (das iPad hat am 27.12. den Speicher verloren)
  /* Tegula und Imbrex: 2 m im Geviert, 4 Bahnen zu 0,5 m, 4 Lagen; v läuft von der Traufe zum First */
  K.EIGEN.ziegel={st:3.4,rau:.86,fn:(u,v)=>{const x=u*4,X=Math.floor(x+.5),dx=Math.abs(x-X),im=dx<.16?Math.sqrt(1-(dx/.16)**2):0,y=v*4+(im?.12:0),Y=Math.floor(y),ry=y-Y,xx=Math.floor(x),
    t=im?ht(((X%4)+4)%4,((Y%4)+4)%4,71):ht(xx%4,((Y%4)+4)%4,3),t2=ht(xx%4,((Y%4)+4)%4,9),n=fb(u,v,40,40,4,3),fl=fb(u,v,3,3,11,4),mo=kl((fl-.60)*3.2)*(.35+n);
    let q=.52+(t-.5)*.16+(n-.5)*.20+(fb(u,v,6,6,21,3)-.5)*.16+(t2>.93?.07:t2<.08?-.11:0);
    if(!im&&dx<.23)q*=.55;if(ry>.90)q*=.62;else if(ry<.06)q*=1.10;if(im)q*=.92+.22*im;
    const c=[q*1.10,q*(.76+t2*.07),q*(.57+t2*.08)];return[c[0]*(1-mo*.55)+.20*mo*.55,c[1]*(1-mo*.55)+.21*mo*.55,c[2]*(1-mo*.55)+.15*mo*.55,(1-ry)*.45+im*.9+n*.15];}};
  /* Fernbild einer verputzten Wand: ein Geschoss, 4,32 m, zwei kleine Fenster (Alpha < .55 = Fensterlicht bei Nacht) */
  K.EIGEN.fassade={st:2.6,rau:.95,fn:(u,v)=>{const x=(u*2)%1,zu=(u*2|0)===1,n=fb(u,v,24,24,5,3),f=fb(u,v,4,4,8,4),fw=bau==='ost'?.10:.12,ax=Math.abs(x-.5),q=.76+(n-.5)*.14+(f-.5)*.22-(v<.04?.18:0);
    if(ax<fw&&v>.47&&v<.75){if(zu){const b=(x*26)%1<.14?.7:1,c=(.34+n*.14)*b;return[c*.92,c*.88,c*.68,.55*b,.9];}const sp=ax<.012||Math.abs(v-.63)<.012;return sp?[.30,.23,.16,.45,.8]:[.13,.11,.09,.1,.42];}
    if(ax<fw+.06&&v>=.75&&v<.81)return[.36+n*.12,.27+n*.09,.18+n*.07,1,.9];if(ax<fw+.07&&v>.43&&v<=.47)return[.86,.82,.72,1,.9];
    if(ax<fw+.04&&v>.47&&v<.75)return[q*.78,q*.74,q*.68,.75,.95];
    const sch=ax<fw+.07&&v>.36&&v<=.43?.80:1;return[q*sch,q*.98*sch,q*.94*sch,.4+n*.3,.95];}};
  /* Mauerwerk bzw. Wandfüllung, 1,6 m im Geviert */
  K.EIGEN.fachwand=bau==='kelt'?{st:2.6,rau:.97,fn:(u,v)=>{const y=v*20,Y=Math.floor(y),ry=y-Y,s=Math.sin((u*8+(Y%2)*.5)*Math.PI*2),n=fb(u,v,30,30,4,3),le=kl((fb(u,v,3,3,13,4)-.47)*6),
      r=Math.sin(ry*Math.PI),q=.24+r*.26+s*.07+(ht(Y,1,5)-.5)*.14+(n-.5)*.2,a=[q*1.06,q*.9,q*.66],b=[.55+n*.2,.45+n*.17,.31+n*.12];return[...a.map((c,i)=>c+(b[i]-c)*le),le*.7+(1-le)*(r*.5+s*.3)];}}
    :bau==='ost'?{st:2.2,rau:.97,fn:(u,v)=>{const y=v*12,Y=Math.floor(y),ry=y-Y,x=u*4+(Y%2)*.5,X=Math.floor(x),rx=x-X,t=ht(X%4,Y,3),n=fb(u,v,30,30,4,4),fu=Math.min(rx*.4,(1-rx)*.4,ry*.13,(1-ry)*.13)+(n-.5)*.03,k=kl(fu/.015),
      q=.66+(t-.5)*.16+(n-.5)*.22;return[(q*1.02)*k+.56*(1-k),(q*.88)*k+.47*(1-k),(q*.68)*k+.35*(1-k),k*.6+n*.4];}}
    :{st:2.4,rau:.93,fn:(u,v)=>{const y=v*22,Y=Math.floor(y),ry=y-Y,x=u*5.5+(Y%2)*.5,X=Math.floor(x),rx=x-X,t=ht(((X%11)+11)%11,Y,3),n=fb(u,v,36,36,4,3),fl=fb(u,v,4,4,19,4),mo=ry<.24||rx<.05,pu=kl((fl-.56)*7);
      let c=mo?[.62+n*.14,.57+n*.13,.47+n*.1]:[.58+(t-.5)*.2+(n-.5)*.2,.40+(t-.5)*.12+(n-.5)*.14,.29+(n-.5)*.12];const p=[.70+n*.14,.66+n*.13,.57+n*.11];return[...c.map((q,i)=>q+(p[i]-q)*pu),(mo?.1:.6)+n*.3+pu*.2];}};
  Object.assign(K.MASS,{ziegel:2,fassade:4.32,fachwand:1.6});}
/* ---------- Bauteile ---------- */
const HOLZ=['#6e5640','#7d6045','#5f4c3b','#86684a'].map(lin),FARBE=['#53604a','#6a3f2e','#46545c','#6d5a38'].map(lin);
const SOCKEL=[[.55,.30,.21],[.80,.55,.28],[.50,.40,.30],[.72,.47,.26],[.62,.56,.46],[.48,.23,.18]];
const MARMOR=[.72,.66,.53],STEIN=[.92,.86,.74],DACH=[[.86,.80,.74],[.74,.72,.70],[.94,.86,.76],[.70,.66,.64]],HELL=[1,1,1];
const quad=(m,x0,y0,x1,y1,col,zz=0,ao)=>{if(x1-x0<.01||y1-y0<.01)return;const s=K.MASS[m];q4(m,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],[[x0/s,y0/s],[x1/s,y0/s],[x1/s,y1/s],[x0/s,y1/s]],col,ao);};
const boden=(m,x0,z0,x1,z1,y,col)=>{const s=K.MASS[m];q4(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[[x0/s,-z1/s],[x1/s,-z1/s],[x1/s,-z0/s],[x0/s,-z0/s]],col);};
/* vier Wände um einen Grundriss: f(Länge, Seite); lokal x von 0 bis Länge, Außenseite +z. 0 vorn, 1 rechts, 2 hinten, 3 links */
function ringsum(w,d,f,x=0,zz=0){for(let i=0;i<4;i++){const L=i%2?d:w,ab=(i%2?w:d)/2;wo(x,0,zz,i*Math.PI/2,()=>wo(-L/2,0,ab,0,()=>f(L,i)));}}
/* Öffnung: Fenster, Tür, Laden (breite Öffnung zur Straße) */
function oeffnung([x,y,b,h,t],o){const h0=o.holz;
  if(t==='f'&&DET){const r=ht(Math.round(y*3),Math.round(x*1.3),7),la=mal(o.farbe,1.1);quad('putz',x-.09,y-.02,x+b+.09,y+h,mal(o.putz,.68),.006);
    if(r<.26&&!o.gitter){quad('holz',x,y,x+b,y+h,la,.014);quad('holz',x+b/2-.015,y,x+b/2+.015,y+h,mal(la,.5),.02);}
    else{quad('glas',x,y,x+b,y+h,HELL,.014);quad('holz',x+b/2-.02,y,x+b/2+.02,y+h,o.holz,.02);if(r>.58&&!o.gitter)for(const X of[x-b/2-.03,x+b+.03])quad('holz',X,y,X+b/2,y+h,la,.03);}
    quad('holz',x-.12,y+h,x+b+.12,y+h+.14,o.holz,.06);quad('stein',x-.11,y-.1,x+b+.11,y,STEIN,.07);return;}
  if(DET){kasten(t==='l'?'holz':'glas',x,y,-.04,x+b,y+h,.012,t==='t'?[2.2,1.8,1.4]:t==='l'?[.14,.10,.07]:HELL,'hlrou');if(t==='t')kasten('holz',x,y,.0,x+b,y+h,.03,mal(h0,.8),'hlrou');kasten('holz',x-.1,y+h,-.02,x+b+.1,y+h+.13,.07,h0,'h');return;}
  const tief=t==='l'?-.55:t==='t'?-.22:-.18,wm=o.wand;
  if(t==='l')kasten('holz',x,y,tief-.03,x+b,y+h,tief,[.13,.095,.065],'hlrou');else kasten('glas',x,y,tief-.03,x+b,y+h,tief,HELL,'hlrou');
  q4(wm,[x,y,0],[x,y,tief],[x,y+h,tief],[x,y+h,0],K.UV(wm,.3,h),mal(o.putz,.55));q4(wm,[x+b,y,tief],[x+b,y,0],[x+b,y+h,0],[x+b,y+h,tief],K.UV(wm,.3,h),mal(o.putz,.55));
  q4('holz',[x,y+h,0],[x,y+h,tief],[x+b,y+h,tief],[x+b,y+h,0],K.UV('holz',b,.2),mal(h0,.5));q4('stein',[x,y,0],[x+b,y,0],[x+b,y,tief],[x,y,tief],K.UV('stein',b,.2),STEIN);
  kasten('holz',x-.12,y+h,-.05,x+b+.12,y+h+.14,.06,h0,'h');
  if(t==='f'){kasten('holz',x-.08,y-.06,-.02,x+b+.08,y,.07,STEIN,'h');
    if(o.gitter){for(let i=1;i<3;i++)kasten('glas',x+b*i/3-.012,y,-.07,x+b*i/3+.012,y+h,-.05,[2,1.8,1.5],'hou');kasten('glas',x,y+h*.5-.012,-.07,x+b,y+h*.5+.012,-.05,[2,1.8,1.5],'h');}
    else if(ht(Math.round(y*3),Math.round(x*1.3),7)<.26){const c=mal(o.farbe,1.1);for(const s of[0,1])kasten('holz',x+s*b/2+.008,y,-.06,x+(s+1)*b/2-.008,y+h,-.03,mal(c,zw(.85,1.15)),'hlro');}
    else{const c=mal(o.farbe,zw(.8,1.2)),a=zw(-.1,.1);for(const s of[0,1])wo(s?x+b:x,y,.02,(s?-1:1)*(2.5+a),()=>kasten('holz',0,0,0,(s?-1:1)*0+b/2,h,.035,c));}}
  else if(t==='t'){const c=mal(o.farbe,.85);for(let i=0;i<4;i++)kasten('holz',x+i*b/4+.008,y,tief,x+(i+1)*b/4-.008,y+h,tief+.04,mal(c,zw(.8,1.2)),'hlro');for(const q of[.2,.5,.8])kasten('glas',x+.05,y+h*q,tief+.04,x+b-.05,y+h*q+.035,tief+.055,[2.4,2,1.5],'h');
    kasten('stein',x-.2,y-.14,-.2,x+b+.2,y+.02,.22,STEIN,'h');}
  else{/* Laden: gemauerte Theke, Steckbretter zur Seite, Ware */const tw=b*.55;kasten(o.wand,x,y,-.34,x+tw,y+.95,-.02,mal(o.putz,.85),'h');kasten('stein',x-.02,y+.95,-.40,x+tw+.04,y+1.02,.05,MARMOR,'h');
    for(let i=0;i<3;i++){const X=x+.2+i*(tw-.3)/3;wo(X,y+1.02,-.18,0,()=>rohr('putz',.08,.05,.22,7,lin(wahl(['#a5673f','#96573a','#b07a4c'])),0,.05));}
    for(let i=0;i<3;i++)kasten('holz',x+b-.16*(i+1),y,.0,x+b-.16*i-.01,y+h,.05+i*.012,mal(o.farbe,zw(.75,1.15)),'h');}}
/* Wandstreifen mit Sockel und Öffnungen; oeff = [x,y,b,h,art], nach x geordnet, ohne Überschneidung in x */
function wandF(L,y0,y1,oeff,o,so){const wm=o.wand;if(DET===2){return;}
  const teil=(a,b,c,d)=>{if(c-a<.01||d-b<.01)return;if(so&&b<so.h){const s=Math.min(so.h,d);quad(wm,a,b,c,s,mal(so.c,1),0,[.72,.72,1,1]);if(d>s)quad(wm,a,s,c,d,o.putz,0,[1,1,d>y1-.3?.66:1,d>y1-.3?.66:1]);}else quad(wm,a,b,c,d,o.putz,0,[b<y0+.3?.8:1,b<y0+.3?.8:1,d>y1-.3?.66:1,d>y1-.3?.66:1]);};
  let X=0;for(const q of oeff){const[x,y,b,h]=q;teil(X,y0,x,y1);teil(x,y0,x+b,y);teil(x,y+h,x+b,y1);X=x+b;}teil(X,y0,L,y1);
  for(const q of oeff)oeffnung(q,o);}
/* Fernwand: je Geschoss ein Feld */
function fernRing(w,d,y0,y1,o,so,x=0,zz=0){const n=Math.max(1,Math.round((y1-y0)/2.9)),h=(y1-y0)/n;ringsum(w,d,(L,i)=>{const u=ht(i,n,5);for(let g=0;g<n;g++){const a=y0+g*h;q4('fassade',[0,a,0],[L,a,0],[L,a+h,0],[0,a+h,0],[[u,0],[u+L/4.32,0],[u+L/4.32,1],[u,1]],o.putz,g===n-1?[1,1,.75,.75]:null);}
    if(so&&y0<.1)quad('putz',0,0,L,so.h*.8,so.c,.02);},x,zz);}
/* Fensterreihe: n kleine Fenster gleichmäßig */
const reihe=(L,y,n,b,h)=>Array.from({length:n},(_,i)=>[L*(i+.5)/n-b/2+zw(-.12,.12),y+zw(-.04,.04),b,h,'f']);
/* ---------- Dächer ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>Math.hypot(...a),mix=(a,b,t)=>add(a,sub(b,a),t);
/* Ziegelfläche: a–b Traufe (von außen links nach rechts), c über b, d über a */
function flaeche(a,b,c,d,o,col){const m=o.dm||'ziegel',s=m==='stroh'?2.2:2,e=sub(b,a),L=len(e),ex=e.map(v=>v/L),uv=p=>{const r=sub(p,a),u=r[0]*ex[0]+r[1]*ex[1]+r[2]*ex[2];return[u/s,len(add(r,ex,-u))/s];},c0=col||o.dach;
  q4(m,a,b,c,d,[a,b,c,d].map(uv),c0);
  if(DET<2){/* Stirn der Traufe */const t=m==='stroh'?.22:.07,A=[a[0],a[1]-t,a[2]],Bq=[b[0],b[1]-t,b[2]];q4(m,A,Bq,b,a,[[0,0],[L/s,0],[L/s,t/s],[0,t/s]],mal(c0,.5));}
  if(!DET&&m==='ziegel'){/* Deckziegel als echte Grate */const u0=uv(d)[0]*s,u1=uv(c)[0]*s,H=uv(d)[1]*s;for(let q=.5;q<L-.2;q+=.5){const t1=q<u0?q/u0:q>u1?(L-q)/(L-u1):1;if(t1<.12)continue;const p=add(a,ex,q),top=add(mix(a,d,1),ex,0),dirV=sub(mix(d,c,L?Math.max(0,Math.min(1,(q-u0)/(u1-u0||1))):0),add(a,ex,Math.max(u0,Math.min(u1,q))));
      const P=add(p,dirV,t1),h=.065,w=.085,p0=add(p,ex,-w),p1=add(p,ex,w),m0=[p[0],p[1]+h,p[2]],P0=add(P,ex,-w),P1=add(P,ex,w),M=[P[0],P[1]+h,P[2]],c1=mal(c0,.93+.14*ht(q*2|0,7,3));
      q4(m,p0,m0,M,P0,[[0,0],[.04,0],[.04,H*t1/s],[0,H*t1/s]],mal(c1,.84));q4(m,m0,p1,P1,M,[[0,0],[.04,0],[.04,H*t1/s],[0,H*t1/s]],c1);q4(m,p0,p1,m0,m0,[[0,0],[.1,0],[.05,.05],[.05,.05]],mal(c1,.5));}}}
function grat(p,q,o,br=.12){if(DET===2)return;const m=o.dm||'ziegel',d=sub(q,p),n=[-d[2],0,d[0]],l=len(n)||1,e=n.map(v=>v/l*br),L=len(d)/2,h=m==='stroh'?.14:.09,c=mal(o.dach,m==='stroh'?.75:.72),P=[p[0],p[1]+h,p[2]],Q=[q[0],q[1]+h,q[2]];
  q4(m,add(p,e),add(q,e),Q,P,[[0,0],[L,0],[L,.08],[0,.08]],c);q4(m,add(q,e,-1),add(p,e,-1),P,Q,[[0,0],[L,0],[L,.08],[0,.08]],mal(c,.9));}
/* Satteldach, First längs x (Traufe zur Straße). Giebel links und rechts in Wandbild */
function sattel(w,d,y,hh,o,ue=.35,ug=.15){const x0=-w/2-ug,x1=w/2+ug,zv=d/2+ue,yt=y-ue*hh/(d/2),yf=y+hh;
  flaeche([x0,yt,zv],[x1,yt,zv],[x1,yf,0],[x0,yf,0],o);flaeche([x1,yt,-zv],[x0,yt,-zv],[x0,yf,0],[x1,yf,0],o);grat([x0,yf,0],[x1,yf,0],o);
  for(const s of[-1,1]){const X=s*w/2,c=o.putz,sm=K.MASS[o.wand];q4(o.wand,[X,y,s*d/2],[X,y,-s*d/2],[X,yf-.03,0],[X,yf-.03,0],[[0,y/sm],[d/sm,y/sm],[d/2/sm,yf/sm],[d/2/sm,yf/sm]],c);}
  if(!DET)for(let q=-w/2+.25;q<w/2;q+=.7)for(const s of[-1,1])kasten('holz',q-.05,yt-.11,s*(d/2-.05),q+.05,yt+.0,s*(zv-.04),o.holz,'o');}
/* Satteldach, Giebel zur Straße: gedreht */
const sattelG=(w,d,y,hh,o,ue,ug)=>wo(0,0,0,Math.PI/2,()=>sattel(d,w,y,hh,o,ue,ug));
function walm(w,d,y,hh,o,ue=.4){const lang=w>=d,W_=lang?w:d,D=lang?d:w;wo(0,0,0,lang?0:Math.PI/2,()=>{const x=W_/2+ue,zz=D/2+ue,yt=y-ue*hh/(D/2),f=Math.max(.05,(W_-D)/2),yf=y+hh;
  flaeche([-x,yt,zz],[x,yt,zz],[f,yf,0],[-f,yf,0],o);flaeche([x,yt,-zz],[-x,yt,-zz],[-f,yf,0],[f,yf,0],o);flaeche([x,yt,zz],[x,yt,-zz],[f,yf,0],[f,yf,0],o);flaeche([-x,yt,-zz],[-x,yt,zz],[-f,yf,0],[-f,yf,0],o);
  grat([-f,yf,0],[f,yf,0],o);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])grat([a*x,yt,b*zz],[a*f,yf,0],o,.09);});}
/* Pultdach: hinten hoch */
function pult(w,d,y,hh,o,ue=.3){const x=w/2+.12;flaeche([-x,y,d/2+ue],[x,y,d/2+ue],[x,y+hh,-d/2],[-x,y+hh,-d/2],o);
  const sm=K.MASS[o.wand];for(const s of[-1,1])q4(o.wand,[s*w/2,y,d/2],[s*w/2,y,-d/2],[s*w/2,y+hh,-d/2],[s*w/2,y+.02,d/2],[[0,y/sm],[d/sm,y/sm],[d/sm,(y+hh)/sm],[0,y/sm]],o.putz);wo(w/2,0,-d/2,Math.PI,()=>quad(o.wand,0,y,w,y+hh,o.putz));grat([-x,y+hh,-d/2],[x,y+hh,-d/2],o);}
/* Flachdach: Lehmestrich mit Brüstung, Wasserspeier, Balkenköpfe */
function flach(x0,z0,x1,z1,y,o,br=.45){boden('erde',x0,z0,x1,z1,y,[1.15,1.02,.86]);
  if(br){const t=.22,c=o.putz;if(DET===2){for(const[a,b,L]of[[[x0,z1],[x1,z1]],[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]])q4('putz',[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+br,b[1]],[a[0],y+br,a[1]],[[0,0],[1,0],[1,.2],[0,.2]],c);return;}
    kasten('putz',x0,y,z1-t,x1,y+br,z1,c,'u');kasten('putz',x0,y,z0,x1,y+br,z0+t,c,'u');kasten('putz',x0,y,z0+t,x0+t,y+br,z1-t,c,'uvh');kasten('putz',x1-t,y,z0+t,x1,y+br,z1-t,c,'uvh');
    if(!DET){for(let q=x0+.5;q<x1-.3;q+=.85)kasten('holz',q-.07,y-.32,z1-.02,q+.07,y-.18,z1+.16,o.holz,'h');kasten('putz',x0-.03,y+br,z0-.03,x1+.03,y+br+.06,z0+t+.02,mal(c,.8),'u');kasten('putz',x0-.03,y+br,z1-t-.02,x1+.03,y+br+.06,z1+.03,mal(c,.8),'u');}}}
/* Säule: Basis, Schaft mit Verjüngung, Kapitell */
function saeule(x,y,zz,h,r,o,col=MARMOR){if(DET===2){for(const ry of[0,1.57])wo(x,y,zz,ry,()=>quad('putz',-r,0,r,h,col));return;}
  wo(x,y,zz,0,()=>{rohr('putz',r,r*.82,h-r*.9,DET?6:11,col,1);if(!DET){rohr('putz',r*1.3,r*1.15,r*.4,11,mal(col,.92),0);wo(0,h-r*1.4,0,0,()=>rohr('putz',r*.82,r*1.25,r*.55,11,col,1));}
    kasten('putz',-r*1.35,h-r*.85,-r*1.35,r*1.35,h-r*.3,r*1.35,col,DET?'u':'');if(o.farbig&&!DET)kasten('putz',-r*1.36,h-r*.3,-r*1.36,r*1.36,h-r*.16,r*1.36,[.55,.2,.13],'u');else kasten('putz',-r*1.36,h-r*.3,-r*1.36,r*1.36,h,r*1.36,col,'u');});}
/* Krug, Amphore */
const dolium=(x,zz,s=1)=>wo(x,0,zz,0,()=>{rohr('putz',.16*s,.2*s,.62*s,9,lin(wahl(['#a5673f','#8f5a3c','#b07a4c'])),1,.17*s);wo(0,.62*s,0,0,()=>rohr('putz',.2*s,.13*s,.1*s,9,lin('#8a5436')));});
function vordach(x0,x1,y,tief,o,posten){/* Holzvordach vor der Front */flaeche([x0,y-.35,tief],[x1,y-.35,tief],[x1,y,0],[x0,y,0],o);kasten('holz',x0,y-.47,tief-.14,x1,y-.37,tief-.03,o.holz);
  if(posten)for(let q=x0+.1;q<=x1;q+=(x1-x0-.2)/Math.max(1,Math.round((x1-x0)/2.2)))kasten('holz',q-.06,0,tief-.14,q+.06,y-.45,tief-.03,o.holz,'ou');}
/* Holzbalkon: Kragbalken, Dielen, Brüstung aus Stäben, Dach */
function balkon(x0,x1,y,o,dachm){const t=.62;kasten('holz',x0,y-.09,0,x1,y,t,mal(o.holz,.9),'h');
  if(!DET)for(let q=x0+.15;q<x1;q+=.75){kasten('holz',q-.06,y-.22,-.02,q+.06,y-.09,t+.05,o.holz,'h');}
  kasten('holz',x0,y+.85,t-.07,x1,y+.93,t,o.holz);
  if(DET)quad('holz',x0,y,x1,y+.85,mal(o.farbe,.8),t-.04);else{for(let q=x0+.05;q<x1;q+=.19)kasten('holz',q-.025,y,t-.06,q+.025,y+.85,t-.02,mal(o.holz,zw(.8,1.2)),'hou');}
  for(const s of[x0,x1-.06])kasten('holz',s,y,0,s+.06,y+.93,t,o.holz,'h');
  if(dachm){for(let q=x0+.05;q<=x1;q+=(x1-x0-.1)/Math.max(1,Math.round((x1-x0)/1.7)))kasten('holz',q-.04,y+.93,t-.07,q+.04,y+2.25,t,o.holz,'ou');flaeche([x0-.08,y+2.22,t+.22],[x1+.08,y+2.22,t+.22],[x1+.08,y+2.62,0],[x0-.08,y+2.62,0],o);}}
/* ========== Rom / Italien ========== */
/* Dachaufbau: Turmzimmer an einer hinteren Ecke, mit eigenem Dach – bricht die Kastenform */
function aufbau(w,d,y,o,s){const a=w*.42,b=d*.42,h=2.7;wo(s*(w/2-a/2),y,-d/2+b/2,0,()=>{if(DET===2)fernRing(a,b,0,h,o,null);else ringsum(a,b,(L,i)=>wandF(L,0,h,i===2?[]:[[L/2-.35,1.25,.7,.85,'f']],o,null));
  if(s>0)walm(a,b,h,Math.min(a,b)*.22,o,.45);else pult(a,b,h,b*.2,o,.4);});}
/* Atriumhaus: Außenmauern, nach innen geneigte Dächer um die Dachöffnung, Läden beiderseits der Tür */
function atrium(w,d,o,p){const h=p.h||3.5,hh=h+.85,ow=w*.30,od=d*.28,so={h:p.so||1.1,c:o.sockel};
  if(DET===2){fernRing(w,d,0,hh,o,so);}else ringsum(w,d,(L,i)=>{let oe=[];if(i===0){const tx=L/2-.65;oe.push([tx,.14,1.3,2.45,'t']);const lb=Math.min(2.1,tx-.7);if(p.laeden&&lb>1){oe.unshift([tx-lb-.4,.12,lb,2.25,'l']);if(p.laeden>1)oe.push([tx+1.7,.12,lb,2.25,'l']);else oe.push([L-1.2,2.35,.55,.6,'f']);}else oe.unshift([.8,2.3,.5,.6,'f']),oe.push([L-1.3,2.3,.5,.6,'f']);}
      else oe=reihe(L,2.25,i===2?2:1+(L>6.2),.45,.55);wandF(L,0,hh,oe,o,so);
      if(i===0){kasten('putz',-.04,hh-.02,-.12,L+.04,hh+.14,.08,mal(o.putz,.82),'u');if(p.vordach)vordach(.1,L-.1,3.05,.75,o,0);}else if(!DET)kasten('putz',0,hh-.02,-.1,L,hh+.08,.04,mal(o.putz,.8),'u');});
  /* Dächer: von den Außenmauern hinab zur Öffnung */
  const X=w/2+.06,Z=d/2+.06,a=ow/2,b=od/2,yo=hh+.02,yi=h-.1,zz=-d*.04;
  flaeche([a,yi,zz+b],[-a,yi,zz+b],[-X,yo,Z],[X,yo,Z],o);flaeche([-a,yi,zz-b],[a,yi,zz-b],[X,yo,-Z],[-X,yo,-Z],o);
  flaeche([a,yi,zz-b],[a,yi,zz+b],[X,yo,Z],[X,yo,-Z],o);flaeche([-a,yi,zz+b],[-a,yi,zz-b],[-X,yo,-Z],[-X,yo,Z],o);
  if(DET<2){for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])grat([s*a,yi,zz+t*b],[s*X,yo,t*Z],o,.09);wo(0,0,zz,0,()=>ringsum(ow,od,(L)=>quad(o.wand,0,0,L,yi,mal(o.sockel,.8),0,[.3,.3,.6,.6])));
    boden('stein',-a,zz-b,a,zz+b,.1,[.5,.46,.4]);boden('glas',-a*.55,zz-b*.55,a*.55,zz+b*.55,.14,[1,1.2,1.3]);
    if(!DET)for(const s of[-1,1])for(const t of[-1,1])saeule(s*(a-.16),0,zz+t*(b-.16),yi,.11,o,STEIN);}
  else boden('glas',-a,zz-b,a,zz+b,yi-.3,[.7,.6,.5]);
  if(p.turm)aufbau(w,d,hh-.5,o,p.turm);
  if(!DET&&p.krug){dolium(-w/2+.5,d/2+.32,.9);dolium(-w/2+.95,d/2+.26,.7);}}
/* Mietshaus: 3–4 Geschosse, Läden unten, Holzbalkon, wahlweise Portikus (Erdgeschoss zurückgesetzt) */
function insula(w,d,o,p){const eg=3.3,og=2.75,n=p.og,H=eg+n*og,so={h:1.15,c:o.sockel},port=p.portikus?1.15:0,oz=Object.assign({},o,{wand:p.ziegel?'fachwand':o.wand,putz:p.ziegel?[.82,.84,.82]:o.putz});
  if(DET===2){fernRing(w,d,0,H,o,so);if(port)for(const x of[-w/2+.2,0,w/2-.2])saeule(x,0,d/2+.03,eg-.3,.2,o,STEIN);}
  else ringsum(w,d,(L,i)=>{let oe=[];const nl=Math.max(2,Math.round(L/2.2)),g=L/nl;
      if(i===0){const tu=p.tuer%nl;for(let k=0;k<nl;k++)oe.push(k===tu?[g*k+g/2-.5,.14,1.0,2.4,'t']:[g*k+.25,.12,g-.5,2.5,'l']);
        const unten=()=>wandF(L,0,eg,oe,oz,port?null:{h:1.0,c:o.sockel});
        if(port){wo(0,0,-port,0,unten);q4('holz',[0,eg,-port],[L,eg,-port],[L,eg,0],[0,eg,0],K.UV('holz',L,port),mal(o.holz,.6));for(const x of[0,L])q4(o.wand,[x,0,-port],[x,0,0],[x,eg,0],[x,eg,-port],K.UV(o.wand,port,eg),mal(o.putz,.8));
          for(let k=0;k<=nl;k++){const x=Math.min(L-.22,Math.max(.22,g*k));if(p.pfeiler)kasten(oz.wand,x-.24,0,-.42,x+.24,eg-.28,.0,mal(oz.putz,.95),'ou');else saeule(x,0,-.22,eg-.28,.19,o,STEIN);}kasten('holz',0,eg-.3,-.36,L,eg-.02,-.04,o.holz);}
        else{unten();if(p.vordach)vordach(.1,L-.1,eg-.05,.7,o,0);}}
      else wandF(L,0,eg,i===2?[[L*.3,.14,.95,2.2,'t'],[L*.68,1.6,.6,.8,'f']]:reihe(L,1.8,1,.5,.7),o,so);
      for(let e=0;e<n;e++){const y=eg+e*og,m=i===0?nl:Math.max(1,Math.round(L/2.6)),gross=e===0&&i===0;oe=reihe(L,y+(e===n-1?1.0:.95),m,gross?.8:e===n-1?.52:.68,gross?1.25:e===n-1?.7:1.05);
        if(i%2&&e%2)oe=oe.slice(0,1);o.gitter=e===n-1;wandF(L,y,y+og,oe,o,null);o.gitter=0;
        if(i!==1&&i!==3&&DET<2){if(DET)quad('putz',0,y-.06,L,y+.07,mal(o.putz,.7),.03);else kasten('putz',0,y-.05,-.02,L,y+.07,.05,mal(o.putz,.8),'h');}}
      if(i===0&&p.balkon)for(const e of p.balkon)balkon(e[1]*L,e[2]*L,eg+e[0]*og+.06,o,e[3]);
      if(i===0&&!DET&&n>2){const y=eg+og*.9;kasten('holz',L*.2,y+1.9,.02,L*.2+.03,y+1.95,.6,o.holz);kasten('stoff',L*.2-.25,y+1.2,.5,L*.2+.3,y+1.9,.52,lin(wahl(['#b7a88a','#8d6a52','#77807a'])));}});
  if(p.dach==='walm')walm(w,d,H,Math.min(w,d)*.17,o,.4);else if(p.dach==='pult')pult(w,d,H,d*.16,o,.45);else if(p.dach==='giebel')sattelG(w,d,H,w*.19,o,.4,.3);else sattel(w,d,H,d*.19,o,.6);
  if(p.turm)aufbau(w,d,H,o,p.turm);
  if(!DET&&p.krug){dolium(w/2-.5,d/2-.5*port+.1,.9);}}
/* Werkstatt / Bude: ein Geschoss, breite Öffnung, Pult- oder Satteldach, Ofen und Krüge */
function werkstatt(w,d,o,p){const h=p.h||3.1,so={h:.9,c:o.sockel};
  if(DET===2)fernRing(w,d,0,h,o,so);else ringsum(w,d,(L,i)=>{wandF(L,0,h,i===0?(L>4.6?[[.45,.12,L*.46,2.35,'l'],[L*.62,.14,1.0,2.2,'t']]:[[.4,.12,L-1.9,2.3,'l'],[L-1.25,.14,.85,2.1,'t']]):i===2?[[L*.6,1.7,.5,.55,'f']]:reihe(L,1.8,1,.45,.55),o,so);
    if(i===0&&p.markise){const x0=.3,x1=L*.66;q4('stoff',[x0,2.25,1.0],[x1,2.25,1.0],[x1,2.75,0],[x0,2.75,0],[[0,0],[(x1-x0)/1.2,0],[(x1-x0)/1.2,.9],[0,.9]],p.markise);for(const x of[x0+.05,x1-.05])kasten('holz',x-.035,0,.9,x+.035,2.27,.97,o.holz,'ou');}});
  if(p.dach==='sattel')sattel(w,d,h,d*.2,o);else if(p.dach==='giebel')sattelG(w,d,h,w*.21,o,.3,.3);else if(p.dach==='walm')walm(w,d,h,Math.min(w,d)*.2,o);else pult(w,d,h,d*.2,o);
  if(!DET){dolium(w/2-.35,d/2+.3);if(p.holz2)for(let i=0;i<5;i++)kasten('holz',-w/2+.15,.02+i*.09,d/2+.1+(i%2)*.04,-w/2+1.5,.1+i*.09,d/2+.3+(i%2)*.04,mal(o.holz,zw(.8,1.4)));}}
/* ========== Griechisch / punisch / östlich ========== */
/* Geschlossener Kubus mit wenigen kleinen Fenstern */
function kubus(w,d,y1,o,fe,tuer,x=0,zz=0){const so={h:p0.so,c:o.sockel};
  if(DET===2){fernRing(w,d,0,y1,o,so,x,zz);return;}
  ringsum(w,d,(L,i)=>{const et=Math.max(1,Math.round(y1/3.1)),eh=y1/et;for(let e=0;e<et;e++){let oe=[];const n=fe[i]||0;
      if(e===0&&tuer&&i===0){const tx=L*tuer-.55;oe=[[tx,.14,1.1,2.2,'t']];if(L>4.5)oe=tuer<.5?oe.concat([[L*.74,1.75,.45,.55,'f']]):[[L*.2,1.75,.45,.55,'f']].concat(oe);}
      else if(n&&(e>0||i!==0))oe=reihe(L,e*eh+(e?1.15:1.85),e?n:1,e===et-1&&et>1?.55:.42,e?.75:.5);o.gitter=e===0;wandF(L,e*eh,(e+1)*eh,oe,o,e===0?so:null);o.gitter=0;}},x,zz);}
const p0={so:.7};
function wuerfel(w,d,o,p){const h=p.h||3.2;kubus(w,d,h,o,p.fe||[0,1,1,1],p.tuer||.3);flach(-w/2,-d/2,w/2,d/2,h,o);
  if(p.haube){const a=w*.42,b=d*.4;wo(-w/2+a/2,h,-d/2+b/2,0,()=>{if(DET===2)fernRing(a,b,0,1.9,o,null);else ringsum(a,b,(L,i)=>wandF(L,0,1.9,i===0?[[L*.5-.4,0,.8,1.7,'t']]:[],o,null));flach(-a/2,-b/2,a/2,b/2,1.9,o,.18);});}
  if(p.laube&&DET<2){const x0=w*.02,x1=w/2-.3,z0=-d*.1,z1=d/2-.3;for(const x of[x0,x1])for(const q of[z0,z1])kasten('holz',x-.05,h,q-.05,x+.05,h+2,q+.05,o.holz,'ou');for(let q=z0;q<=z1+.01;q+=(z1-z0)/5)kasten('holz',x0-.15,h+2,q-.04,x1+.15,h+2.07,q+.04,o.holz);boden('stroh',x0,z0,x1,z1,h+2.09,[.8,.75,.55]);}
  if(p.treppe&&DET<2)wo(w/2,0,0,Math.PI/2,()=>{for(let i=0;i<9;i++)kasten('stein',-d/2+.3+i*.32,0,0,-d/2+.62+i*.32,(i+1)*h/9,.34,mal(STEIN,.9),'h');});
  if(!DET&&p.krug){dolium(-w/2+.4,d/2+.28,.9);dolium(w/2-.4,d/2+.25,.65);}}
/* Zweigeschossiger Bau mit zurückgesetztem Obergeschoss (Dachterrasse) */
function stufe2(w,d,o,p){const h=3.2,H=p.h||6.0,dd=d*.6;kubus(w,d,h,o,[0,1,1,1],.3);flach(-w/2,-d/2,w/2,d/2,h,o,.55);
  wo(p.seite?-w*.17:0,h,-d/2+dd/2,0,()=>{const ww=p.seite?w*.66:w;if(DET===2)fernRing(ww,dd,0,H-h,o,null);else ringsum(ww,dd,(L,i)=>wandF(L,0,H-h,i===0?[[L*.18,0,.9,2.0,'t'],[L*.66,.95,.55,.75,'f']]:reihe(L,1.1,1,.5,.65),o,null));
    if(p.dach==='ziegel')sattel(ww,dd,H-h,dd*.18,o,.3);else flach(-ww/2,-dd/2,ww/2,dd/2,H-h,o);});
  if(!DET&&p.krug){dolium(w/2-.4,d/2+.28,.85);}}
/* Hofhaus: Flügel um einen Hof, zur Straße nur Mauer und Tür; wahlweise mit Säulenumgang (Peristyl) */
function hofhaus(w,d,o,p){const h=p.h||3.2,hw=p.h2||h,tw=p.tief||Math.min(2.6,w*.36),mh=2.7,so={h:.7,c:o.sockel};
  const fl=(x,zz,a,b,hoe,dachart,fe,tu)=>wo(x,0,zz,0,()=>{kubus(a,b,hoe,o,fe,tu);if(dachart==='z'){const laengs=a>=b;wo(0,0,0,laengs?0:Math.PI/2,()=>sattel(laengs?a:b,laengs?b:a,hoe,Math.min(a,b)*.2,o,.28,.08));}else flach(-a/2,-b/2,a/2,b/2,hoe,o,.4);});
  const bt=Math.min(3,d*.4);fl(0,-d/2+bt/2,w,bt,hw,p.dach,[2,1,1,1],p.peri?0:.3);                              // hinterer Trakt
  fl(-w/2+tw/2,bt/2,tw,d-bt,h,p.dach,[0,0,0,1],0);                                                              // linker Flügel
  if(p.u)fl(w/2-tw/2,bt/2,tw,d-bt,h,p.dach,[0,1,0,0],0);
  const x0=-w/2+tw,x1=p.u?w/2-tw:w/2,z0=-d/2+bt,z1=d/2;boden('erde',x0,z0,x1,z1,.08,[1.05,.95,.8]);
  /* Hofmauer mit Tor */
  if(DET===2){quad('fachwand',x0,0,x1,mh,o.putz,z1-.02);if(!p.u)wo(w/2,0,z1,Math.PI/2,()=>quad('putz',0,0,d-bt,mh,o.putz));}
  else{const mauer=(L,oe)=>{wandF(L,0,mh,oe,o,so);wo(L,0,-.3,Math.PI,()=>wandF(L,0,mh,[],o,null));kasten('putz',-.02,mh,-.34,L+.02,mh+.1,.04,mal(o.putz,.8),'u');};
    wo(x0,0,z1,0,()=>mauer(x1-x0,x1-x0>1.8?[[(x1-x0)/2-.6,.05,1.2,2.2,'t']]:[]));if(!p.u)wo(w/2,0,z1,Math.PI/2,()=>mauer(d-bt,[]));}
  if(p.peri&&DET<2){const cx=x1-x0,n=Math.max(2,Math.round(cx/1.3));for(let i=0;i<=n;i++)saeule(x0+.25+i*(cx-.5)/n,0,z0+.9,2.45,.13,o);kasten('stein',x0,2.45,z0+.75,x1,2.68,z0+1.05,MARMOR);flaeche([x0,2.7,z0+1.2],[x1,2.7,z0+1.2],[x1,3.05,z0],[x0,3.05,z0],o);}
  if(!DET){dolium((x0+x1)/2+.6,z0+1.5,1);dolium(x0+.4,z1-.7,.8);if(p.brunnen)wo((x0+x1)/2,0,(z0+z1)/2+.3,0,()=>{rohr('stein',.5,.48,.6,10,STEIN,1,0);boden('glas',-.3,-.3,.3,.3,.5,[.8,1,1.1]);});}}
/* Flaches Ziegeldach (griechisch) */
function ziegelhaus(w,d,o,p){const h=p.h||3.3;kubus(w,d,h,o,p.fe||[1,1,1,1],p.tuer||.3);
  if(p.dach==='giebel')sattelG(w,d,h,w*.17,o,.35,.3);else if(p.dach==='walm')walm(w,d,h,Math.min(w,d)*.16,o);else if(p.dach==='pult')pult(w,d,h,d*.15,o,.4);else sattel(w,d,h,d*.17,o,.4,.2);
  if(p.galerie)wo(-w/2,0,d/2,0,()=>balkon(.15,w-.15,h*.52,o,0));
  if(p.vordach)wo(-w/2,0,d/2,0,()=>vordach(.2,w*.6,2.85,.8,o,1));
  if(!DET&&p.krug){dolium(w/2-.4,d/2+.28,.95);}}
/* Hohes punisches Haus: 3 Geschosse, Flachdach */
function hochhaus(w,d,o,p){const H=p.h||9.2;kubus(w,d,H,o,[2,1,1,1],p.tuer||.3);flach(-w/2,-d/2,w/2,d/2,H,o,.7);
  if(DET<2){ringsum(w,d,(L,i)=>{if(!DET)for(const e of[1,2])kasten('putz',0,e*H/3-.06,-.02,L,e*H/3+.06,.05,mal(o.putz,.78),'h');});}
  if(p.balkon)wo(-w/2,0,d/2,0,()=>balkon(w*.18,w*.82,H*2/3+.1,o,p.balkon>1));
  if(p.haube)wo(w*.18,H,-d*.2,0,()=>{if(DET===2)fernRing(w*.45,d*.45,0,2,o,null);else ringsum(w*.45,d*.45,(L,i)=>wandF(L,0,2,i===0?[[L/2-.4,0,.8,1.75,'t']]:[],o,null));flach(-w*.225,-d*.225,w*.225,d*.225,2,o,.2);});}
/* ========== Kelten und Germanen: Pfostenhaus ========== */
function pfosten(w,d,o,p){const h=p.h||1.9,hh=Math.min(w,d)*(p.steil||.58),ow=Object.assign({},o,{wand:'fachwand',putz:p.lehm?[1.15,1.05,.9]:[.95,.86,.7]});
  if(DET===2){ringsum(w,d,L=>quad('fachwand',0,0,L,h,ow.putz,0,[.8,.8,.5,.5]));}
  else ringsum(w,d,(L,i)=>{wandF(L,0,h,i===0?[[L*(p.tuer||.5)-.55,0,1.1,1.75,'t']]:[],ow,null);const n=Math.max(2,Math.round(L/1.6));for(let k=0;k<n;k++){const x=L*k/n;kasten('holz',x-.09,0,-.05,x+.09,h+.05,.1,mal(o.holz,zw(.8,1.15)),DET?'hou':'u');}kasten('holz',0,h-.07,-.02,L,h+.09,.08,o.holz,'h');});
  const od=Object.assign({},o,{dm:'stroh',dach:p.alt?[.80,.76,.62]:[1.05,.96,.74]});
  if(p.walm)walm(w,d,h+.05,hh,od,.45);else if(p.giebel)sattelG(w,d,h+.05,hh,Object.assign(od,{wand:'fachwand',putz:ow.putz}),.45,.3);else sattel(w,d,h+.05,hh,Object.assign(od,{wand:'fachwand',putz:ow.putz}),.5,.3);
  if(!DET){for(let i=0;i<5;i++)kasten('holz',w/2-1.5,.02+i*.1,d/2+.12+(i%2)*.05,w/2-.15,.11+i*.1,d/2+.34+(i%2)*.05,mal(o.holz,zw(.9,1.5)));dolium(-w/2+.45,d/2+.28,.7);}}
/* ========== Tempel und Hallen ========== */
function giebelfeld(w,y,hh,zz,col,o){const s=K.MASS.stein;q4('stein',[-w/2,y,zz],[w/2,y,zz],[0,y+hh,zz],[0,y+hh,zz],[[0,0],[w/s,0],[w/2/s,hh/s],[w/2/s,hh/s]],col);
  if(o.farbig&&DET<2)q4('putz',[-w*.36,y+.14,zz+.02],[w*.36,y+.14,zz+.02],[0,y+hh*.74,zz+.02],[0,y+hh*.74,zz+.02],[[0,0],[1,0],[.5,.5],[.5,.5]],[.24,.33,.42]);
  if(DET<2)for(const s of[-1,1])q4('stein',[s*w/2,y,zz+.12],[0,y+hh,zz+.12],[0,y+hh+.24,zz+.12],[s*(w/2+.3),y+.06,zz+.12],[[0,0],[1,0],[1,.2],[0,.2]],mal(col,1.1));}
function gebaelk(x0,z0,x1,z1,y,o){kasten('putz',x0,y,z0,x1,y+.45,z1,MARMOR,DET?'u':'');kasten('stein',x0+.04,y+.45,z0+.04,x1-.04,y+.95,z1-.04,STEIN,'uo');
  if(o.farbig&&DET<2){wo((x0+x1)/2,0,(z0+z1)/2,0,()=>ringsum(x1-x0-.08,z1-z0-.08,L=>{for(let q=.25;q<L-.35;q+=.95){quad('putz',q,y+.48,q+.32,y+.92,[.17,.26,.36],.012);quad('putz',q+.32,y+.48,q+.95>L?L:q+.95,y+.92,[.46,.19,.12],.008);}}));}
  kasten('stein',x0-.22,y+.95,z0-.22,x1+.22,y+1.12,z1+.22,MARMOR,DET===2?'u':'');return y+1.12;}
/* Podiumstempel (römisch): hohes Podium, Freitreppe nur vorn, tiefe Vorhalle */
function podium(o,p){const w=p.w,d=p.d,ph=p.ph||2.2,sh=p.sh||6.2,r=p.r||.45,zv=d/2-3.4;/* Vorderkante Podium */
  kasten('stein',-w/2,0,-d/2,w/2,ph,zv,STEIN,'u');kasten('stein',-w/2-.2,0,-d/2-.2,w/2+.2,.35,zv+.2,mal(STEIN,.85),'u');kasten('stein',-w/2-.18,ph-.22,-d/2-.18,w/2+.18,ph+.02,zv+.18,MARMOR,DET===2?'u':'');
  const ns=DET===2?3:10,tb=w*.62;for(let i=0;i<ns;i++){const y=ph*(ns-i)/ns,zz=zv+i*(3.1/ns);kasten('stein',-tb/2,0,zz,tb/2,y,zz+3.1/ns,mal(STEIN,.96+.08*(i%2)),'uh');}
  for(const s of[-1,1])kasten('stein',s*tb/2,0,zv,s*(tb/2+.8),ph,d/2-.3,STEIN,'uh');
  const cw=w-1.5,cz1=zv-d*.34,cz0=-d/2+.7,cl=cz1-cz0;
  wo(0,ph,(cz0+cz1)/2,0,()=>{if(DET===2)ringsum(cw,cl,L=>quad('putz',0,0,L,sh,[.95,.88,.72],0));else ringsum(cw,cl,(L,i)=>{const oz=Object.assign({},o,{wand:'putz',putz:[.98,.9,.73],farbe:lin('#5c4a2c')});wandF(L,0,sh,i===0?[[L/2-1.1,0,2.2,3.9,'t']]:[],oz,{h:1.5,c:[.55,.27,.19]});if(i)for(let q=1.3;q<L-.5;q+=2.1)kasten('stein',q-.22,0,-.03,q+.22,sh,.08,STEIN,'ou');});});
  const n=p.n||4,xa=w/2-.6,zf_=zv-.55;for(let i=0;i<n;i++){const x=-xa+2*xa*i/(n-1);saeule(x,ph,zf_,sh,r,o);}for(const s of[-1,1])for(let q=1;zf_-q*2.3>cz1-.3;q++)saeule(s*xa,ph,zf_-q*2.3,sh,r,o);
  const y=gebaelk(-w/2+.1,-d/2+.2,w/2-.1,zv-.1,ph+sh,o),hh=w*.17,L=d/2-.2+zv-.1;
  wo(0,0,(zv-.1-d/2+.2)/2,0,()=>{const tl=zv-.1+d/2-.2;sattelDach(w+.3,tl+.3,y,hh,o);giebelfeld(w,y,hh-.08,tl/2,STEIN,o);giebelfeld(w,y,hh-.08,-tl/2,STEIN,o);});
  if(!DET){kasten('stein',-.3,y+hh,zv-.5,.3,y+hh+.5,zv-.1,mal(STEIN,.8));for(const s of[-1,1])wo(s*(tb/2+.4),ph,d/2-.75,0,()=>{kasten('stein',-.28,0,-.28,.28,.6,.28,MARMOR,'u');wo(0,.6,0,0,()=>rohr('glas',.14,.22,.35,8,[2.2,2.4,1.7],1));});}}
/* Ziegeldach mit First längs z (ohne Wandgiebel) */
function sattelDach(w,l,y,hh,o){const x=w/2+.15,z0=-l/2,z1=l/2;flaeche([x,y,z1],[x,y,z0],[0,y+hh,z0],[0,y+hh,z1],o);flaeche([-x,y,z0],[-x,y,z1],[0,y+hh,z1],[0,y+hh,z0],o);grat([0,y+hh,z0],[0,y+hh,z1],o);}
/* Ringhallentempel (griechisch): drei Stufen, Säulen ringsum, Farbreste */
function ringhalle(o,p){const w=p.w,d=p.d,sh=p.sh||5.6,r=p.r||.44,nx=p.nx||6,nz=p.nz||9;
  for(let i=0;i<3;i++)kasten('stein',-w/2+i*.32,i*.32,-d/2+i*.32,w/2-i*.32,(i+1)*.32,d/2-i*.32,mal(STEIN,.9+.07*i),'u');
  const y0=.96,xa=w/2-1.4,za=d/2-1.4;for(let i=0;i<nx;i++){const x=-xa+2*xa*i/(nx-1);saeule(x,y0,za,sh,r,o);saeule(x,y0,-za,sh,r,o);}for(let k=1;k<nz-1;k++){const q=-za+2*za*k/(nz-1);saeule(-xa,y0,q,sh,r,o);saeule(xa,y0,q,sh,r,o);}
  const cw=w-5,cl=d-6.4;wo(0,y0,0,0,()=>ringsum(cw,cl,(L,i)=>{if(DET===2){quad('putz',0,0,L,sh,[.9,.82,.66]);return;}const oz=Object.assign({},o,{wand:'putz',putz:[.95,.86,.68],farbe:lin('#4a4030')});wandF(L,0,sh,i===0?[[L/2-.9,0,1.8,3.6,'t']]:[],oz,{h:1.1,c:[.55,.26,.18]});}));
  const y=gebaelk(-xa-r*1.3,-za-r*1.3,xa+r*1.3,za+r*1.3,y0+sh,o),hh=(xa+r)*.34,l=2*(za+r*1.3);
  sattelDach(2*(xa+r*1.3)+.3,l+.4,y,hh,o);giebelfeld(2*(xa+r*1.3),y,hh-.08,l/2,STEIN,o);giebelfeld(2*(xa+r*1.3),y,hh-.08,-l/2,STEIN,o);
  if(!DET)for(const[x,q,h]of[[0,l/2,hh],[0,-l/2,hh],[-xa-r,l/2,0],[xa+r,l/2,0],[-xa-r,-l/2,0],[xa+r,-l/2,0]])wo(x,y+h,q,0,()=>rohr('stein',.28,.04,.7,7,[.8,.7,.55],1,.08));}
/* Säulenhalle (Portikus, Stoa) */
function stoa(o,p){const w=p.w,d=p.d,sh=p.sh||4.2,n=Math.round(w/2.1);
  kasten('stein',-w/2,0,-d/2,w/2,.22,d/2,mal(STEIN,.85),'u');kasten('stein',-w/2+.3,.22,-d/2,w/2-.3,.44,d/2-.35,STEIN,'u');
  const oz=Object.assign({},o,{wand:'putz'});wo(-w/2+.3,0,-d/2+.5,0,()=>{const L=w-.6;if(DET===2)quad('putz',0,0,L,sh+1.2,oz.putz);else wandF(L,0,sh+1.25,reihe(L,1.6,Math.round(L/4),1.0,1.7).map(q=>(q[4]='t',q[1]=.44,q[3]=2.6,q)),oz,{h:1.7,c:o.sockel});});
  wo(w/2-.3,0,-d/2+.1,Math.PI,()=>{if(DET===2)quad('putz',0,0,w-.6,sh+1.2,oz.putz);else wandF(w-.6,0,sh+1.25,[],oz,{h:1,c:o.sockel});});
  for(let i=0;i<=n;i++)saeule(-w/2+.75+i*(w-1.5)/n,.44,d/2-.75,sh,.3,o);
  for(const s of[-1,1]){const x=s*(w/2-.3),sm=K.MASS.putz;q4('putz',[x,0,d/2-.9],[x,0,-d/2+.5],[x,sh+1.25,-d/2+.5],[x,sh+.44,d/2-.9],[[0,0],[d/sm,0],[d/sm,(sh+1.2)/sm],[0,sh/sm]],o.putz);}
  kasten('stein',-w/2+.3,sh+.44,d/2-1.05,w/2-.3,sh+.95,d/2-.45,MARMOR);if(o.farbig&&DET<2)quad('putz',-w/2+.3,sh+.66,w/2-.3,sh+.8,[.46,.19,.12],d/2-.44);
  flaeche([-w/2,sh+.95,d/2-.15],[w/2,sh+.95,d/2-.15],[w/2,sh+2.0,-d/2+.15],[-w/2,sh+2.0,-d/2+.15],o);grat([-w/2,sh+2,-d/2+.15],[w/2,sh+2,-d/2+.15],o);}
/* ========== Kataloge: [Kennung, Breite, Tiefe, Klasse 1|2|3, Funktion, Sonderform] ========== */
const KAT={
  rom:[['atrium klein',6.4,6.2,1,atrium,{laeden:1,krug:1}],['atrium läden',8.2,6.8,1,atrium,{laeden:2,vordach:1}],['atrium geschlossen',7.4,6.6,1,atrium,{h:3.9,so:1.4,krug:1,turm:1}],
    ['werkstatt pult',4.6,4.6,1,werkstatt,{holz2:1}],['bude markise',5.6,4.8,1,werkstatt,{dach:'sattel',markise:lin('#8a6a45')}],['haus giebel',4.4,5.2,1,werkstatt,{dach:'giebel',h:3.4}],['domus walm',7.6,6.2,1,werkstatt,{dach:'walm',h:3.8,markise:lin('#7a4a38')}],
    ['insula schmal',4.8,6.2,2,insula,{og:2,tuer:0,dach:'giebel',turm:-1,balkon:[[0,.08,.92,0]]}],['insula balkon',6.6,6.6,2,insula,{og:2,tuer:1,balkon:[[0,.04,.96,1]],krug:1}],['insula portikus',8.0,6.8,2,insula,{og:2,tuer:2,portikus:1,dach:'walm',turm:1}],
    ['haus zweigeschossig',5.6,6.0,2,insula,{og:1,tuer:1,vordach:1,dach:'walm',krug:1}],['insula ziegel',7.2,6.6,2,insula,{og:2,tuer:0,ziegel:1,portikus:1,pfeiler:1,balkon:[[1,.55,.95,0]]}],['haus pult',6.4,5.8,2,insula,{og:1,tuer:2,dach:'pult',turm:-1,balkon:[[0,.1,.55,1]]}],
    ['insula vier',7.0,7.0,3,insula,{og:3,tuer:1,balkon:[[0,.04,.96,0],[1,.3,.7,0]],dach:'walm'}],['insula vier portikus',8.4,7.0,3,insula,{og:3,tuer:0,turm:1,portikus:1,pfeiler:1,ziegel:1,balkon:[[1,.05,.6,0]]}]],
  ost:[['würfel klein',4.2,4.2,1,wuerfel,{h:2.9,krug:1}],['würfel treppe',5.4,5.0,1,wuerfel,{h:3.2,treppe:1,tuer:.65}],['dachkammer',6.4,5.8,1,wuerfel,{haube:1,krug:1}],['dachlaube',7.4,6.0,1,wuerfel,{laube:1,h:3.4,fe:[0,2,1,2]}],
    ['hofhaus',7.2,6.8,1,hofhaus,{}],['hofhaus ziegel',8.4,7.0,1,hofhaus,{dach:'z',u:1,brunnen:1}],['ziegelhaus giebel',4.8,5.6,1,ziegelhaus,{dach:'giebel',tuer:.65,krug:1}],['ziegelhaus lang',7.4,5.0,1,ziegelhaus,{vordach:1}],
    ['terrassenhaus',5.6,6.0,2,stufe2,{krug:1}],['terrasse ziegel',7.4,6.6,2,stufe2,{dach:'ziegel',seite:1}],['ziegelhaus galerie',6.4,6.2,2,ziegelhaus,{h:5.9,galerie:1,dach:'walm',krug:1}],['peristylhaus',8.4,7.2,2,hofhaus,{h:3.4,h2:5.8,peri:1,u:1,dach:'z',tief:2.2}],
    ['hofhaus hoch',6.8,6.8,2,hofhaus,{h:3.2,h2:6.0}],['würfel zwei',5.0,5.4,2,hochhaus,{h:6.0}],['punisch hoch',5.2,6.0,3,hochhaus,{h:8.8,balkon:1,haube:1}],['punisch breit',7.2,6.6,3,hochhaus,{h:9.2,balkon:2,tuer:.7}]],
  kelt:[['hütte',4.2,4.2,1,pfosten,{walm:1,h:1.7}],['haus giebel',4.8,5.8,1,pfosten,{giebel:1,lehm:1}],['wohnhaus',6.4,5.2,1,pfosten,{tuer:.3}],['wohnhaus walm',7.6,5.6,1,pfosten,{walm:1,alt:1,lehm:1}],['speicher',4.6,5.0,1,pfosten,{giebel:1,h:2.2,alt:1}],['langhaus',8.6,5.8,1,pfosten,{tuer:.4,h:2.1}],
    ['großes haus',7.0,6.4,2,pfosten,{h:2.8,steil:.66,lehm:1}],['halle',8.6,7.0,2,pfosten,{h:3.1,walm:1,steil:.62}]]};
/* Tempel und Hallen je Bauweise: [Kennung, Breite, Tiefe, Funktion, Sonderform] */
const BAUTEN={rom:{tempel:['podiumtempel',11,18,podium,{w:11,d:18,n:4}],tempel2:['kleiner tempel',8,13,podium,{w:8,d:13,n:4,sh:4.6,ph:1.6,r:.34}],halle:['portikus',19,6.4,stoa,{w:19,d:6.4}]},
  ost:{tempel:['ringhallentempel',13,20,ringhalle,{w:13,d:20}],tempel2:['antentempel',8,13,podium,{w:8,d:13,n:4,sh:4.4,ph:.9,r:.36}],halle:['stoa',21,6.4,stoa,{w:21,d:6.4}]},
  kelt:{tempel:['große halle',11,17,pfosten,{h:3.3,giebel:1,steil:.6}],tempel2:['versammlungshaus',9,9,pfosten,{h:2.8,walm:1,steil:.62}],halle:['langhaus',17,7,pfosten,{h:2.4,walm:1,lehm:1,steil:.55}]}};
/* Putzfarben je Bauweise (acht, wie HPUTZ im Spiel): warm, verblasst, kein reines Weiß */
const PUTZ={rom:['#cdbb95','#c2a06a','#b8927a','#b3a78e','#c9ac78','#bcae8c','#c4a883','#d0c3a3'],ost:['#cec2a6','#bfa67c','#b4936c','#c6bba0','#c9b085','#a98f70','#d2c8b0','#bba98a'],kelt:['#b7a27c','#a89270','#bca986','#9d8a6c','#b09a74','#a5906e','#bba47e','#ad9a78']}
  ,putz=(bau,i)=>{const c=new THREE.Color(PUTZ[bau][((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
/* Kultur der Verteidiger → Bauweise */
function bauweise(kultur,orient){const k=kultur||'';if(/kelt|german|brit|nord|slaw|thrak/.test(k))return'kelt';if(orient||/griech|punisch|aegypt|semit|pers|arab|berber|kaukas|iberisch|steppe|habesch/.test(k))return'ost';return'rom';}
function ein(bau,i,fn,p,w,d){const o={wand:'putz',putz:[1,1,1],holz:HOLZ[i%4],farbe:FARBE[(i*3+1)%4],dach:DACH[(i*3)%4],sockel:SOCKEL[(bau==='rom'?[1,0,3,2,4,1,3,5,2,1,4,3,0,2,4]:[4,2,4,1,4,2,4,3])[i%(bau==='rom'?15:8)]],farbig:bau==='ost'};
  const G=[];for(let q=0;q<3;q++){DET=q;K.DET=q;K.sd=900+i*7919;K.leer();K.W=q<2?1+i*.7:0;fn(o,p,w,d);const m=K.netz();G.push(m.geometry);}DET=0;K.DET=0;K.W=0;return G;}
/* Eigene Musterhäuser für HAUS.stadt. L-Einträge: Haus {x,y,z,ry,b,t,h,c}, Bauwerk {kirche:1,art:'tempel'|'tempel2'|'halle',bw,bd,…} */
function stadt(L,Z,bau,spaet){bilder(bau);const art={},BT=spaet?spaetBauten(bau):BAUTEN[bau];let vf=-1;
  return fernSchatten(HAUS.stadt(L,Z,{bau(mu){K.material();
      KAT[bau].forEach(([name,w,d,g,fn,p],i)=>mu.push({name,w,d,g,G:ein(bau,i,(o,p)=>fn(w,d,o,p),p,w,d)}));
      let j=40;if(BT.verfallen){vf=mu.length;BT.verfallen.forEach(([v,fn])=>mu.push({name:'verfallen',w:6.2,d:6,g:8,G:ein(bau,60+v,fn,{v},6.2,6)}));}
      for(const a in BT){if(a==='verfallen'||!L.some(h=>h.art===a))continue;const[name,w,d,fn,p]=BT[a];art[a]=mu.length;mu.push({name,w,d,g:9,k:1,G:ein(bau,j++,(o,p)=>{o.sockel=SOCKEL[1];fn===pfosten?fn(w,d,o,p):fn(o,p);},p,w,d)});}},
    wahl(h,i,mu){if(h.kirche){const k=art[h.art]!=null?art[h.art]:Object.values(art)[0],m=mu[k];h.s=Math.max(.45,Math.min(1.3,Math.min(h.bw/m.w,h.bd/m.d)));return k;}
      if(vf>=0&&ht(i,31,7)<.11){h.yk=1;return vf+(i&1);}   // Spätantike: jedes neunte Haus steht leer
      if(h.mod!=null)return h.mod;   // Ansichtsseite: bestimmtes Muster
      /* Zeilenhäuser höher als der Platzwert, damit die Stadt gegen die Mauer besteht; nur das Bild, Grundflächen bleiben */
      const r=ht(i,9,3),g=h.h>8.5?3:h.h>5.5?(r<(bau==='rom'?.55:.3)?3:2):h.h>4?(r<(bau==='rom'?.65:.45)?2:1):(r<.15?2:1),gm=bau==='kelt'?Math.min(2,g):g;h.yk=bau==='kelt'?1.05:1.12;let best=0,bw=1e9;mu.forEach((m,k)=>{if(m.g!==gm)return;const e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))*.6+ht(i,k,5)*.55;if(e<bw){bw=e;best=k;}});return best;}}),L.length);}
/* Die Fernstufe wirft selbst keinen Schatten; ein Netz aus Kästen mit Satteldach (im Haus verborgen) tut es für alle zusammen */
function fernSchatten(S,n){const P=[],v=(x,y,zz)=>[x,y,zz],tri=(a,b,c)=>P.push(...a,...b,...c),qd=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
  const A=v(-.5,0,.5),B=v(.5,0,.5),C=v(.5,0,-.5),D=v(-.5,0,-.5),E=v(-.5,.78,.5),F=v(.5,.78,.5),G=v(.5,.78,-.5),H=v(-.5,.78,-.5),R=v(-.5,1,0),Q=v(.5,1,0);
  qd(A,B,F,E);qd(B,C,G,F);qd(C,D,H,G);qd(D,A,E,H);qd(E,F,Q,R);qd(G,H,R,Q);tri(F,G,Q);tri(H,E,R);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const mat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}),im=new THREE.InstancedMesh(g,mat,n*2),fern=S.meshes.filter((_,i)=>i%3===2),box=new Map();
  im.castShadow=true;im.receiveShadow=false;im.frustumCulled=false;im.count=0;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(const m of fern){m.castShadow=false;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;box.set(m,new THREE.Matrix4().makeScale((b.max.x-b.min.x)*.82,b.max.y*.86,(b.max.z-b.min.z)*.82));}
  const tick=S.tick,weg=S.weg,M=new THREE.Matrix4();let sig='';
  S.tick=function(C){tick.call(this,C);let k=0,s='';for(const m of fern){const c=m.visible?m.count:0;s+=c+',';}const p=C.position;s+=(p.x|0)+','+(p.z|0);if(s===sig)return;sig=s;
    for(const m of fern)if(m.visible)for(let i=0;i<m.count;i++){M.fromArray(m.instanceMatrix.array,i*16).multiply(box.get(m));M.toArray(im.instanceMatrix.array,16*k++);}im.count=k;im.visible=k>0;im.instanceMatrix.needsUpdate=true;};
  S.weg=()=>{weg();g.dispose();mat.dispose();};S.meshes.push(im);return S;}
return{stadt,putz,bauweise,KAT,BAUTEN};})();
if(typeof module!=='undefined')module.exports=HAUSAN;
