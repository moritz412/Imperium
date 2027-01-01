/* ====================================================================================================
   Norden und Osten, Stadthäuser des Mittelalters (01.01.). Codes: 'nb' (Norddeutschland, Backstein) | 'po' (Polen, Ungarn, Böhmen) | 'ru' (Rus) | 'sk' (Skandinavien).
   Mittel- und Süddeutschland bleiben beim vorhandenen Fachwerk. Technik und Bilder wie 030c, Werkzeug aus 030e.
   ==================================================================================================== */
const VOLKNORD=(()=>{
const PUTZ={nb:['#ffffff','#f4e6dc','#fff2ea','#ead8cc'],po:['#e8c88a','#d9a06e','#c9d2b0','#e9dcc0','#cf8870','#b9c4cc','#e4b870','#f0e6d0'],ru:['#ffffff','#ece0cc','#f6eee0','#ddccb4'],sk:['#ffffff','#f0e4d8','#e8dccc','#fff4ea']};
const putz=(v,i)=>{const L=PUTZ[v]||PUTZ.nb,c=new THREE.Color(L[((i%L.length)+L.length)%L.length]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
function werk(){const P=VOLKSUED.werk(),{K,HELL,CREME,f,tri,seiten,sockel,bogen,HZ}=P,{kasten,mal,q4,wo,UV}=K;
  const BZ=[1.02,.60,.46],BZ2=[.86,.46,.38],KUPFER=[.42,.72,.60],GOLD=[1.25,.92,.30],GRUEN=[.34,.56,.42],HOLZ=[.40,.25,.14],HOLZ2=[.27,.17,.10],ROT=[.50,.09,.06],SCHINDEL=[.62,.46,.36],WEISS=[1.2,1.18,1.12],DKL=[.12,.10,.09],
    DZ=[[1.08,.70,.56],[.96,.62,.50],[1.14,.76,.60],[.88,.58,.50]],DH=[[.70,.52,.40],[.58,.44,.36],[.80,.60,.42],[.50,.42,.36]];
  const fenster=(cx,y,b,h,o={})=>{f('glas',cx-b/2,y,cx+b/2,y+h,.03,o.glas||[.18,.17,.18]);if(K.DET===2)return;const r=o.r||CREME,m=o.m||'stein',t=o.t||.1;kasten(m,cx-b/2-t,y-t,0,cx+b/2+t,y,.11,r,'h');kasten(m,cx-b/2-t,y+h,0,cx+b/2+t,y+h+t,.11,r,'h');
    if(!K.DET){for(const e of[-1,1])kasten(m,cx+e*b/2+(e<0?-t:0),y,0,cx+e*b/2+(e<0?0:t),y+h,.08,r,'hu');kasten('holz',cx-.025,y,0,cx+.025,y+h,.05,mal(HZ,1.5),'h');}};
  const achsen=(L,ab,fn)=>{const n=Math.max(1,Math.floor((L-.5)/ab)),g=L/n;for(let k=0;k<n;k++)fn(g*(k+.5),k,n);};
  /* Blockwand: liegende Stämme, an den Ecken überstehend */
  const blockwand=(L,H,col,y0=0)=>{f('holz',0,y0-.3,L,H,0,col,[.8,.8,1,1]);if(K.DET===2)return;const s=K.DET?.9:.45;for(let y=y0+.05,i=0;y<H-.2;y+=s,i++){kasten('holz',-.16,y,-.02,L+.16,y+s*.62,.09,mal(col,i%2?1.08:.9),'h');}};
  /* Treppengiebel vor dem Dach: Breite w, Fuß y, Höhe Hh, vorn bei z */
  const stufengiebel=(w,y,Hh,z,col,m='ziegel',n=5)=>{if(K.DET===2){tri(m,[-w/2,y,z],[w/2,y,z],[0,y+Hh+.5,z],col);return;}for(let k=0;k<n;k++){const x=w/2*(1-k/n)+.12,y0=y+Hh*k/n,y1=y+Hh*(k+1)/n+.35;kasten(m,-x,y0,z-.32,x,y1,z,col,'u');
      for(const e of[-1,1]){kasten('stein',e*x-.16,y1,z-.36,e*x+.16,y1+.12,z+.04,CREME,'u');if(!K.DET&&k<n-1)f('glas',e*x*.55-.16,y0+.15,e*x*.55+.16,y1-.35,z+.012,DKL);}}
    kasten(m,-.22,y+Hh,z-.3,.22,y+Hh+1.0,z-.02,col,'u');};
  /* Renaissance-Attika: Blendbögen und Zinnenkamm rundum, verdeckt das Dach */
  const attika=(w,d,y,col,zier)=>{seiten(w,d,(i,L)=>{kasten('putz',0,y,-.3,L,y+1.5,0,col,'u');kasten('stein',-.1,y-.12,-.34,L+.1,y+.08,.18,CREME,'h');kasten('stein',-.06,y+1.5,-.36,L+.06,y+1.66,.1,CREME,'u');
      if(K.DET<2)achsen(L,1.15,(x)=>bogen(x,y+.25,.62,.62,{r:zier,rm:'putz',t:.14,fill:mal(col,.55),z:.02}));
      const n=Math.max(2,Math.round(L/2.6)),g=L/n;for(let k=0;k<n;k++){const x=g*(k+.5);kasten('putz',x-.24,y+1.66,-.22,x+.24,y+1.86,-.06,zier,'u');if(K.DET<2)tri('putz',[x-.34,y+1.86,-.05],[x+.34,y+1.86,-.05],[x,y+2.35,-.05],zier);}});};
  /* Zwiebelkuppel auf kurzem Hals */
  const zwiebel=(r,y,col)=>{const det=K.DET,n=det===2?6:10,R=det===2?[.8,1.08,.62,0]:[.72,1,1.1,.98,.7,.36,.12,0],Y=det===2?[0,.7,1.6,2.6]:[0,.3,.7,1.15,1.6,2.0,2.35,2.75];
    for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const p=(k,jj)=>{const a=k/n*6.2832;return[Math.sin(a)*R[jj]*r,y+Y[jj]*r,Math.cos(a)*R[jj]*r];};q4('putz',p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[[0,0],[.4,0],[.4,.4],[0,.4]],mal(col,(i%2?.86:1.1)));}
    const t=y+Y[Y.length-1]*r;kasten('putz',-.06,t-.1,-.06,.06,t+1.1,.06,GOLD,'u');kasten('putz',-.34,t+.6,-.05,.34,t+.72,.05,GOLD);};
  /* Zeltdach bzw. Turmhelm: n Seiten, Grundradius r, Höhe H */
  const zelt=(r,y,H,col,n=8,m='ziegel')=>{for(let i=0;i<n;i++){const p=k=>{const a=k/n*6.2832+3.1416/n;return[Math.sin(a)*r,y,Math.cos(a)*r];},A=p(i),B=p(i+1),T=[0,y+H,0];q4(m,A,B,T,T,[[0,0],[r*.6,0],[r*.3,H/1.4],[r*.3,H/1.4]],mal(col,[1.06,.94,.86,.98][i%4]));}};
  const turmschaft=(b,h,col,m,o={})=>{seiten(b,b,(i,L)=>{f(m,0,-.5,L,h,0,col,[.75,.75,1.03,1.03]);if(m==='holz'&&K.DET<2)for(let y=.4;y<h-.4;y+=.7)kasten('holz',-.06,y,0,L+.06,y+.3,.07,mal(col,.9),'h');
      if(i===0)bogen(L/2,0,Math.min(1.4,L*.35),1.9,{r:CREME,fm:'holz',fill:mal(HZ,1),z:.06});for(let y=5;y<h-4;y+=4.4)bogen(L/2,y,Math.min(1,L*.22),1.6,{r:o.r||CREME});if(o.glocke)for(const x of[L*.3,L*.7])bogen(x,h-4.2,L*.24,2.2,{r:o.r||CREME,t:.2});kasten('stein',-.12,h-.3,0,L+.12,h,.2,o.r||CREME,'h');});};
  return{...P,BZ,BZ2,KUPFER,GOLD,GRUEN,HOLZ,HOLZ2,ROT,SCHINDEL,WEISS,DKL,DZ,DH,fenster,achsen,blockwand,stufengiebel,attika,zwiebel,zelt,turmschaft};}
/* ---------------- Stadthaus ----------------
   o: ge, m, col, dach, steil, quer, stufen (Treppengiebel), attika, block (Blockbau), rahmen, bogen (Laube), lukarne */
function haus(w,d,o){const P=werk(),{K,W1,HELL,CREME,f,seiten,sockel,bogen,fenster,achsen,blockwand,stufengiebel,attika,HZ,DKL}=P,{kasten,mal}=K,det=K.DET,ge=o.ge||0,eg=o.eg||2.8,og=2.6,H=eg+og*ge,m=o.m||'putz',c=o.col||W1,r=o.rahmen||CREME;sockel(w,d,.4);
  seiten(w,d,(i,L)=>{if(o.block)blockwand(L,H,c);else{f(m,0,-.2,L,H,0,c,[.8,.8,1,1]);if(det<2)for(let g=0;g<ge;g++)kasten('stein',-.05,eg+og*g-.08,0,L+.05,eg+og*g+.08,.09,r,'h');}
    if(i===0){if(o.bogen)achsen(L,2.0,x=>bogen(x,0,1.5,1.9,{r,t:.25,fill:[.14,.11,.09]}));else{bogen(L*.28,0,1.15,1.8,{r,t:.22,fm:'holz',fill:mal(HZ,1),z:.1});fenster(L*.7,.95,.8,.95,{r,m:o.block?'holz':'stein',t:o.block?.16:.1});}}
    else if(i!==2&&det<2)fenster(L*.5,1.0,.65,.8,{r});
    for(let g=0;g<ge;g++)if(i!==2||det<2)achsen(L,o.block?2.6:1.9,x=>fenster(x,eg+og*g+.65,o.block?.6:.72,o.block?.75:1.3,{r,m:o.block?'holz':'stein',t:o.block?.17:.1}));});
  if(o.attika){P.walm(w-.7,d-.7,H+.9,2.3,o.dach,'ziegel',0);attika(w,d,H,c,o.zier||HELL);return;}   // Dach schaut über die Attika, aus Spielhöhe rot
  const st=o.steil||1.2,Hh=P.dach(w,d,H,st,o.dach,!!o.quer,false,o.stufen?0:.3);
  if(o.stufen){stufengiebel(w,H,Hh,d/2+.06,c,m);stufengiebel(w,H,Hh,-d/2+.26,c,m,det?3:5);}
  else P.giebel(w,d,H,Hh,o.block?'holz':m,c,!!o.quer,0,(L,h)=>{if(det<2)f('glas',L/2-.3,h*.2,L/2+.3,h*.2+.65,.04,DKL);});
  if(det<2&&!o.block)P.kamin(w*.26,-d*.18,H,H+Hh+.6,1,mal(P.BZ2,.9),'ziegel');}
/* ---------------- große Bauten, Mittelalter ---------------- */
/* Langhaus mit steilem Dach und Apsis; Front nach +z */
function schiff(w,za,zb,h,m,c,dc,st=1.25){const P=werk(),{K,CREME,f,tri,seiten,bogen}=P,{wo,kasten,mal}=K;let Hh=0;
  wo(0,0,(za+zb)/2,0,()=>{seiten(w,zb-za,(i,L)=>{f(m,0,-.5,L,h,0,c,[.75,.75,1.02,1.02]);if(i===1||i===3)for(let u=2.2;u<L-1.2;u+=3.8){bogen(u,2.6,1.0,h-5.2,{r:CREME,t:.2});kasten(m,u+1.5,-.4,0,u+2.3,h-.8,.85,mal(c,.9),'u');}kasten('stein',-.08,h-.25,0,L+.08,h,.18,CREME,'h');});
    Hh=P.dach(w,zb-za,h,st,dc,false,false,.2);P.giebel(w,zb-za,h,Hh,m,c,false,0,null);});return Hh;}
function backsteinDom(){const P=werk(),{K,CREME,f,bogen,turmschaft,zelt,zwiebel,BZ,BZ2,KUPFER,DZ,HZ,stufengiebel}=P,{wo,kasten,mal}=K;
  schiff(9.6,-12,8,11,'ziegel',BZ,DZ[0]);
  for(const s of[-1,1])wo(s*3.5,0,11.2,0,()=>{const b=5.4,H=22;turmschaft(b,H,BZ,'ziegel',{glocke:1});for(let i=0;i<4;i++)wo(0,0,0,i*Math.PI/2,()=>P.tri('ziegel',[-b/2,H,b/2],[b/2,H,b/2],[0,H+3.4,b/2],BZ2));zelt(3.4,H+.4,13,KUPFER,8,'putz');kasten('putz',-.06,H+13,-.06,.06,H+14.8,.06,P.GOLD,'u');});
  wo(0,0,14.0,0,()=>{bogen(0,0,2.2,3.0,{r:CREME,t:.5,fm:'holz',fill:mal(HZ,1),z:.05});});kasten('ziegel',-1,-.4,8,1,12,13.9,BZ,'u');wo(0,0,0,0,()=>stufengiebel(4,12,3,13.9,BZ));
  wo(0,0,-1,0,()=>{kasten('holz',-.5,15,-.5,.5,18,.5,mal(HZ,1),'u');zelt(1.0,17.8,5,KUPFER,8,'putz');});}
/* Rathaus mit hoher Schildwand: Backstein, runde Windlöcher, drei Spitzen */
function schildRathaus(){const P=werk(),{K,CREME,f,seiten,bogen,zelt,achsen,BZ,BZ2,KUPFER,DKL,DZ}=P,{wo,kasten,mal,q4}=K,det=K.DET,w=9.8,d=13.2,h=7.6;
  seiten(w,d,(i,L)=>{f('ziegel',0,-.4,L,h,0,BZ,[.75,.75,1,1]);achsen(L,2.4,x=>{bogen(x,0,1.8,2.2,{r:CREME,t:.22,fill:[.13,.1,.09]});bogen(x,3.9,1.1,2.2,{r:CREME,t:.18});});kasten('stein',-.08,h-.2,0,L+.08,h+.05,.16,CREME,'h');});
  P.dach(w,d,h,1.1,DZ[1],true,false,.25);P.giebel(w,d,h,P.dach(w-.1,d-.1,h,1.1,DZ[1],true,false,0),'ziegel',BZ,true,0,null);
  wo(0,0,d/2+.1,0,()=>{kasten('ziegel',-w/2,h,-.45,w/2,h+6.4,0,BZ,'u');if(det<2)for(const x of[-2.8,0,2.8]){const N=12,R=.95,y=h+3.8;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(t,r)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,.02];P.tri('glas',p(a,R),p(b,R),[x,y,.02],DKL);q4('stein',p(a,R),p(b,R),p(b,R+.22),p(a,R+.22),K.UV('stein',.5,.2),CREME);}}
    for(const x of[-w/2+.4,-1.5,1.5,w/2-.4])wo(x,h+6.4,-.22,0,()=>{kasten('ziegel',-.42,0,-.25,.42,1.6,.25,BZ2,'u');zelt(.62,1.6,2.8,KUPFER,8,'putz');});});}
function ziegelKapelle(){const P=werk(),{K,CREME,bogen,zelt,BZ,DZ,KUPFER,HZ}=P,{wo,mal}=K;schiff(6.2,-6,5.4,5.4,'ziegel',BZ,DZ[2],1.35);wo(0,0,5.45,0,()=>bogen(0,0,1.5,2.4,{r:CREME,t:.35,fm:'holz',fill:mal(HZ,1),z:.04}));wo(0,0,2,0,()=>{K.kasten('ziegel',-.7,8,-.7,.7,11,.7,BZ,'u');zelt(1.1,11,4,KUPFER,8,'putz');});}
/* Polen, Ungarn, Böhmen: Backsteinkirche mit zwei ungleichen Türmen (hoher Turm mit Spitzenkrone) */
function marienkirche(){const P=werk(),{K,CREME,bogen,turmschaft,zelt,BZ,BZ2,KUPFER,DZ,HZ,GOLD}=P,{wo,kasten,mal}=K;
  schiff(9.4,-12.5,9,12,'ziegel',BZ,DZ[3],1.3);
  wo(-3.6,0,11.8,0,()=>{const b=5.4,H=27;turmschaft(b,H,BZ,'ziegel',{glocke:1});zelt(2.6,H,11,KUPFER,8,'putz');if(K.DET<2)for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;wo(Math.sin(a)*2.7,H,Math.cos(a)*2.7,0,()=>zelt(.45,0,3.4,KUPFER,4,'putz'));}kasten('putz',-.3,H+8.2,-.3,.3,H+8.8,.3,GOLD);kasten('putz',-.05,H+10.8,-.05,.05,H+12.6,.05,GOLD,'u');});
  wo(3.6,0,11.8,0,()=>{turmschaft(5.4,20,BZ2,'ziegel');zelt(3.1,20,2.4,KUPFER,8,'putz');wo(0,22,0,0,()=>{kasten('putz',-.9,0,-.9,.9,1.6,.9,CREME,'u');zelt(1.4,1.5,2.6,KUPFER,8,'putz');});});
  wo(0,0,11.85,0,()=>bogen(0,0,2.0,3.2,{r:CREME,t:.5,fm:'holz',fill:mal(HZ,1),z:.05}));kasten('ziegel',-1,-.4,9,1,11,11.8,BZ,'u');}
/* Tuchhalle: lange Halle mit Lauben auf beiden Seiten und Attika */
function tuchhalle(w=9.8,d=13.2){const P=werk(),{K,CREME,f,seiten,bogen,attika,achsen,DZ}=P,{kasten,mal}=K,h=6.4,c=[1.15,.92,.62];
  seiten(w,d,(i,L)=>{f('putz',0,-.4,L,h,0,c,[.8,.8,1,1]);achsen(L,2.2,x=>{bogen(x,0,1.7,2.3,{r:CREME,t:.28,fill:[.13,.1,.08]});bogen(x,4.2,.9,1.0,{r:CREME,t:.16});});kasten('ziegel',0,3.5,0,L,3.85,.45,DZ[0],'h');});
  P.walm(w-.5,d-.5,h+.1,2.4,DZ[0],'ziegel',0);attika(w,d,h,c,[1.2,1.08,.86]);}
/* Rus: weiße Kathedrale mit fünf Zwiebelkuppeln */
function weisseKathedrale(gross){const P=werk(),{K,W1,CREME,f,seiten,bogen,zwiebel,tambour,WEISS,GOLD,GRUEN,HZ}=P,{wo,kasten,mal}=K,det=K.DET,w=11.4,d=14,h=11;
  seiten(w,d,(i,L)=>{f('putz',0,-.5,L,h,0,WEISS,[.85,.85,1.02,1.02]);const n=3,g=L/n;for(let k=0;k<n;k++){const x=g*(k+.5);bogen(x,h-.2,g-.35,.1,{r:CREME,rm:'putz',t:.35,fill:WEISS,z:.06,fm:'putz'});wo(x,0,.04,Math.PI,()=>bogen(0,h-.2,g-.35,.1,{r:CREME,rm:'putz',t:.35,fill:WEISS,z:.01,fm:'putz'}));bogen(x,5.6,.7,2.6,{r:CREME,t:.22});if(det<2)kasten('putz',g*k-.16,-.4,0,g*k+.16,h,.22,WEISS,'u');}kasten('putz',L-.16,-.4,0,L+.16,h,.22,WEISS,'u');
    if(i===0)bogen(L/2,0,2.2,3.0,{r:[1.1,.6,.4],t:.5,fm:'holz',fill:mal(HZ,1),z:.05});kasten('ziegel',-.05,3.9,0,L+.05,4.15,.2,[1,.6,.48],'h');});
  P.walm(w,d,h+.2,1.8,GRUEN,'ziegel',.15);
  const kup=(x,z,r,y0,col,hh)=>wo(x,0,z,0,()=>{tambour(r*.78,y0,y0+hh,WEISS,'putz',10);if(det<2)for(let k=0;k<4;k++)wo(0,y0+.5,0,k*Math.PI/2,()=>wo(0,0,r*.76,0,()=>bogen(0,0,r*.3,hh*.45,{r:CREME,rm:'putz',t:.12})));tambour(r*.86,y0+hh-.1,y0+hh+.2,CREME,'stein',10);zwiebel(r,y0+hh+.15,col);});
  kup(0,0,2.5,h+1,GOLD,4.6);for(const x of[-3.6,3.6])for(const z of[-4.4,4.4])kup(x,z,1.35,h+.6,GRUEN,2.8);}
function apsiden(){const P=werk(),{K,WEISS,zwiebel,tambour}=P,{wo}=K;wo(0,0,-1.5,0,()=>weisseKathedrale());for(const x of[-3.4,0,3.4])wo(x,0,-9.4,0,()=>{tambour(1.7,-.5,8.4,WEISS,'putz',10);P.zelt(1.8,8.4,1.6,P.GRUEN,10,'putz');});
  wo(3.6,0,10.6,0,()=>{P.turmschaft(4,13,WEISS,'putz',{glocke:1});P.zelt(2.5,13,8,[1.05,.5,.36],8);wo(0,20.4,0,0,()=>zwiebel(.8,0,P.GOLD));});}
/* hölzerne Zeltdachkirche */
function holzKirche(){const P=werk(),{K,CREME,bogen,blockwand,seiten,zelt,zwiebel,tambour,HOLZ,HOLZ2,SCHINDEL,HZ}=P,{wo,kasten,mal}=K;
  wo(0,0,2.6,0,()=>{seiten(6.4,6,(i,L)=>blockwand(L,3.6,HOLZ2));P.dach(6.4,6,3.6,1.1,SCHINDEL,false,false,.35);});
  wo(0,0,-1.6,0,()=>{seiten(6,6,(i,L)=>{blockwand(L,7,HOLZ);if(i===1||i===3)bogen(L/2,3.6,.7,1.1,{r:CREME});});zelt(4.4,6.9,1.4,SCHINDEL,8);tambour(2.7,7.6,10,HOLZ,'holz',8);zelt(3.3,10,8.5,SCHINDEL,8);wo(0,18,0,0,()=>{tambour(.5,0,1,HOLZ2,'holz',8);zwiebel(.85,.9,SCHINDEL);});});
  wo(0,0,5.65,0,()=>bogen(0,0,1.3,1.9,{r:CREME,t:.25,fm:'holz',fill:mal(HZ,.9),z:.14}));}
/* Terem: Blockhaus mit zwei Geschossen, Zeltdachturm und Freitreppe */
function terem(){const P=werk(),{K,zelt,blockwand,seiten,HOLZ,HOLZ2,SCHINDEL,GRUEN}=P,{wo,kasten,mal}=K;
  wo(-1.2,0,-1,0,()=>haus(7,10.6,{ge:1,eg:3,block:1,col:HOLZ,dach:SCHINDEL,steil:1.5,rahmen:P.WEISS}));wo(2.9,0,3.6,0,()=>{seiten(3.6,4.6,(i,L)=>{blockwand(L,9,HOLZ2);if(i<2)P.fenster(L/2,6.6,.7,.9,{r:P.WEISS,m:'holz',t:.18});});zelt(3.2,9,6.5,GRUEN,4);});
  for(let k=0;k<6;k++)kasten('holz',3.0,-.2,-4+k*.6,4.6,.45*(k+1),-3.4+k*.6,mal(HOLZ2,.9),'u');}
/* Stabkirche: gestaffelte Schindeldächer, Drachenköpfe */
function stabkirche(){const P=werk(),{K,CREME,f,tri,seiten,bogen,zelt,HOLZ2,SCHINDEL,HZ,DKL}=P,{wo,kasten,mal,q4,UV}=K,det=K.DET,dk=[.30,.21,.18];
  const geschoss=(w,d,y0,y1,rand,top)=>{seiten(w,d,(i,L)=>{f('holz',0,y0,L,y1,0,HOLZ2,[.8,.8,1,1]);if(det<2)for(let u=0;u<=L+.01;u+=L/Math.max(2,Math.round(L/1.1)))kasten('holz',u-.08,y0,0,u+.08,y1,.07,mal(HOLZ2,.75),'u');});
    if(rand){const a=w/2+rand,b=d/2+rand,e=[[-a,y1,b],[a,y1,b],[a,y1,-b],[-a,y1,-b]],t=[[-w*.32,top,d*.36],[w*.32,top,d*.36],[w*.32,top,-d*.36],[-w*.32,top,-d*.36]];for(let i=0;i<4;i++){const j=(i+1)%4;q4('ziegel',e[i],e[j],t[j],t[i],UV('ziegel',i%2?2*b:2*a,3),mal(dk,[1.1,.95,.85,1][i]));}}};
  const drachen=(x,y,z,s)=>{if(det<2){kasten('holz',x-.09,y,z-.09,x+.09,y+.7,z+.09,mal(HOLZ2,.7),'u');kasten('holz',x-.09,y+.55,z+(s>0?0:-.65),x+.09,y+.75,z+(s>0?.65:0),mal(HOLZ2,.7));}};
  geschoss(9,15,-.4,2.6,1.5,4.6);geschoss(6,11,4.2,7.2,1.0,8.6);
  wo(0,0,0,0,()=>{const Hh=P.dach(5,9,8.4,1.5,dk,false,false,.35);P.giebel(5,9,8.4,Hh,'holz',HOLZ2,false,0,null);for(const s of[-1,1])drachen(0,8.4+Hh,s*4.8,s);
    seiten(2.4,2.4,(i,L)=>{f('holz',0,8.4+Hh-1,L,8.4+Hh+1.6,0,HOLZ2);bogen(L/2,8.4+Hh+.2,.8,.5,{r:mal(HOLZ2,1.2),rm:'holz'});});zelt(2.0,8.4+Hh+1.5,2.2,dk,4);wo(0,8.4+Hh+3.4,0,0,()=>{seiten(1,1,(i,L)=>f('holz',0,0,L,1,0,HOLZ2));zelt(.9,1,3,dk,4);});});
  for(const s of[-1,1])wo(0,0,s*7.5,s>0?0:Math.PI,()=>{kasten('holz',-1.5,-.4,0,1.5,3.2,1.4,HOLZ2,'u');wo(0,0,.7,0,()=>{const Hh=P.dach(3,1.6,3.2,1.4,dk,false,false,.25);P.giebel(3,1.6,3.2,Hh,'holz',HOLZ2,false,0,null);drachen(0,3.2+Hh,.8,1);});wo(0,0,1.42,0,()=>bogen(0,0,1.3,2.0,{r:mal(HOLZ2,1.3),rm:'holz',t:.3,fm:'holz',fill:mal(HZ,.7),z:.02}));});}
/* Halle mit geschnitztem Giebel */
function halle(){const P=werk(),{K,HOLZ,SCHINDEL}=P,{kasten,mal}=K;haus(8.6,12.6,{eg:3.4,ge:0,block:1,col:HOLZ,dach:SCHINDEL,steil:1.45});if(K.DET<2)for(const s of[-1,1])for(const e of[-1,1]){kasten('holz',e*.5-.08,9,s*6.35-.08,e*.5+.08,10.6,s*6.35+.08,mal(HOLZ,.6),'u');kasten('holz',e*.5-.08,10.4,s*6.35,e*.5+.08,10.65,s*6.9,mal(HOLZ,.6));}}
/* ---------------- Muster: [w, d, Klasse nach Höhe, bauen] ---------------- */
function muster(volk){const P=werk(),{BZ,BZ2,DZ,DH,HOLZ,HOLZ2,ROT,SCHINDEL,W1,WEISS}=P,h=(w,d,o)=>()=>haus(w,d,o),gras=[.40,.52,.28];
  if(volk==='nb')return[
    [4.8,5.0,0,h(4.8,5,{m:'ziegel',col:BZ,dach:DZ[0]})],[6.2,5.6,0,h(6.2,5.6,{col:W1,dach:DZ[1],quer:true})],
    [5.0,6.2,1,h(5,6.2,{ge:1,m:'ziegel',col:BZ,dach:DZ[1],stufen:1})],[6.6,6.6,1,h(6.6,6.6,{ge:1,m:'ziegel',col:BZ2,dach:DZ[0],quer:true,bogen:1})],
    [4.6,5.6,2,h(4.6,5.6,{ge:2,m:'ziegel',col:BZ2,dach:DZ[2],stufen:1,steil:1.5})],[5.6,6.6,2,h(5.6,6.6,{ge:2,m:'ziegel',col:BZ,dach:DZ[3],stufen:1})],[7.2,6.6,2,h(7.2,6.6,{ge:2,m:'ziegel',col:[1.08,.68,.50],dach:DZ[1],stufen:1,bogen:1})],[5.2,6.0,2,h(5.2,6,{ge:2,col:W1,dach:DZ[2],quer:true})]];
  if(volk==='po'){const C=i=>putz('po',i);return[
    [4.8,5.0,0,h(4.8,5,{col:C(3),dach:DZ[0]})],[6.2,5.6,0,h(6.2,5.6,{col:C(2),dach:DZ[2],quer:true})],
    [5.0,6.2,1,h(5,6.2,{ge:1,col:C(0),dach:DZ[2],attika:1})],[6.6,6.6,1,h(6.6,6.6,{ge:1,col:C(1),dach:DZ[0],stufen:1,m:'putz',bogen:1})],
    [4.6,5.6,2,h(4.6,5.6,{ge:2,m:'ziegel',col:BZ,dach:DZ[1],steil:1.5,stufen:1})],[5.6,6.6,2,h(5.6,6.6,{ge:2,col:C(4),dach:DZ[3],attika:1,zier:[1.2,1.1,.9]})],[7.2,6.6,2,h(7.2,6.6,{ge:1,eg:3.2,col:C(6),dach:DZ[0],attika:1,bogen:1})],[5.2,6.0,2,h(5.2,6,{ge:2,col:C(7),dach:DZ[2],steil:1.4})]];}
  if(volk==='ru')return[
    [4.8,5.0,0,h(4.8,5,{block:1,col:HOLZ,dach:SCHINDEL,steil:1.35,rahmen:WEISS})],[6.2,5.6,0,h(6.2,5.6,{block:1,col:HOLZ2,dach:DH[2],quer:true,rahmen:WEISS})],
    [5.0,6.2,1,h(5,6.2,{ge:1,block:1,col:HOLZ,dach:DH[1],steil:1.45,rahmen:[.6,.9,1.0]})],[6.6,6.6,1,h(6.6,6.6,{ge:1,block:1,col:HOLZ2,dach:SCHINDEL,quer:true,rahmen:WEISS})],
    [4.6,5.6,2,h(4.6,5.6,{ge:2,block:1,col:HOLZ,dach:DH[3],steil:1.6,rahmen:WEISS})],[5.6,6.6,2,h(5.6,6.6,{ge:2,block:1,col:HOLZ2,dach:DH[0],steil:1.4,rahmen:[1.2,.8,.4]})],[7.2,6.6,2,h(7.2,6.6,{ge:1,eg:3.4,col:WEISS,dach:P.GRUEN,steil:1.25,rahmen:[1.1,.55,.38]})],[5.2,6.0,2,h(5.2,6,{ge:2,block:1,col:HOLZ,dach:SCHINDEL,quer:true,rahmen:WEISS})]];
  return[
    [4.8,5.0,0,h(4.8,5,{block:1,col:HOLZ2,dach:gras,steil:1.0})],[6.2,5.6,0,h(6.2,5.6,{block:1,col:HOLZ,dach:gras,quer:true,steil:1.05})],
    [5.0,6.2,1,h(5,6.2,{ge:1,block:1,col:HOLZ2,dach:DH[1],steil:1.5})],[6.6,6.6,1,h(6.6,6.6,{ge:1,block:1,col:ROT,dach:DH[3],quer:true,rahmen:WEISS})],
    [4.6,5.6,2,h(4.6,5.6,{ge:2,block:1,col:ROT,dach:SCHINDEL,steil:1.6,rahmen:WEISS})],[5.6,6.6,2,h(5.6,6.6,{ge:2,block:1,col:HOLZ,dach:DH[2],steil:1.5})],[7.2,6.6,2,h(7.2,6.6,{ge:2,block:1,col:HOLZ2,dach:DH[0],quer:true,steil:1.3})],[5.2,6.0,2,h(5.2,6,{ge:2,block:1,col:[.52,.34,.13],dach:DH[3],steil:1.55,rahmen:WEISS})]];}
function grosse(volk){const H=(w,d,o)=>()=>haus(w,d,o),P=werk(),{BZ,BZ2,DZ,DH,HOLZ,HOLZ2,ROT,SCHINDEL,WEISS}=P;
  if(volk==='nb')return{kirche:[13.4,31.2,backsteinDom],kapelle:[8,14,ziegelKapelle],rathaus:[10.6,14.2,schildRathaus],zunft:[9,10.6,H(8.4,9.8,{ge:2,m:'ziegel',col:BZ,dach:DZ[0],stufen:1,bogen:1})],speicher:[8.8,13.4,H(8,12.6,{ge:2,m:'ziegel',col:BZ2,dach:DZ[3],stufen:1,steil:1.35})]};
  if(volk==='po')return{kirche:[13.4,31.2,marienkirche],kapelle:[8,14,ziegelKapelle],rathaus:[10.6,14.2,()=>tuchhalle()],zunft:[9,10.6,H(8.4,9.8,{ge:2,col:putz('po',1),dach:DZ[0],attika:1,bogen:1})],speicher:[8.8,13.4,()=>tuchhalle(8.2,12.8)]};
  if(volk==='ru')return{kirche:[13.4,31.2,apsiden],kapelle:[8,14,holzKirche],rathaus:[10.6,14.2,terem],zunft:[9,10.6,H(8.4,9.8,{ge:1,eg:3.2,block:1,col:HOLZ2,dach:SCHINDEL,steil:1.45,rahmen:WEISS})],speicher:[8.8,13.4,H(8,12.6,{ge:1,block:1,col:HOLZ,dach:DH[1],steil:1.2})]};

    return{kirche:[13.4,31.2,()=>werk().K.rein(new THREE.Matrix4().makeScale(1.08,1.45,1.15),stabkirche)],kapelle:[8,14,()=>{haus(5.6,9,{block:1,eg:3.4,col:HOLZ2,dach:SCHINDEL,steil:1.6});const Q=werk();Q.K.wo(0,0,2,0,()=>{Q.K.kasten('holz',-.7,6,-.7,.7,9,.7,HOLZ2,'u');Q.zelt(1.1,9,3.6,DH[1],4);});
    }],rathaus:[10.6,14.2,halle],zunft:[9,10.6,H(8.4,9.8,{ge:1,eg:3.2,block:1,col:ROT,dach:DH[3],steil:1.4,rahmen:WEISS})],speicher:[8.8,13.4,H(8,12.6,{ge:2,block:1,col:[.52,.34,.13],dach:SCHINDEL,steil:1.3})]};
    }
return{muster,grosse,putz,werk,haus,weisseKathedrale,holzKirche,tuchhalle,schiff};})();
