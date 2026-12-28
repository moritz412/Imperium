function fenster(x,y,b,h,o){if(SPAR){fl('stein',x-.09,y-.08,x+b+.09,y,.03,STEIN);fl('putz',x-.07,y,x+b+.07,y+h+.09,.012,o.fasche||mal(o.putz,.62));fl('glas',x,y,x+b,y+h,.02,GLAS,[1,1,.7,.7]);fl('putz',x+b/2-.03,y,x+b/2+.03,y+h,.028,o.rahmen);
    if(o.laden){const c=mal(o.laden,zw(.85,1.15));for(const s of[-1,1])fl('holz',s<0?x-b/2-.04:x+b+.04,y,s<0?x-.04:x+b*1.5+.04,y+h,.04,c);}return;}
  const t=-.17,L=mal(o.putz,.62);
  q('putz',[x,y,0],[x,y,t],[x,y+h,t],[x,y+h,0],L);q('putz',[x+b,y,t],[x+b,y,0],[x+b,y+h,0],[x+b,y+h,t],L);q('putz',[x,y+h,0],[x,y+h,t],[x+b,y+h,t],[x+b,y+h,0],mal(o.putz,.4));q('stein',[x,y,0],[x+b,y,0],[x+b,y,t],[x,y,t],STEIN);
  q('glas',[x,y,t],[x+b,y,t],[x+b,y+h,t],[x,y+h,t],GLAS,[1,1,.7,.7]);
  const R=o.rahmen,z1=t+.025;fl('putz',x+b/2-.028,y,x+b/2+.028,y+h,z1,R);fl('putz',x,y+h*.64,x+b,y+h*.64+.05,z1,R);fl('putz',x,y,x+.05,y+h,z1,R);fl('putz',x+b-.05,y,x+b,y+h,z1,R);fl('putz',x,y+h-.05,x+b,y+h,z1,R);
  const F=o.fasche;if(F){fl('putz',x-.11,y,x,y+h+.11,.012,F);fl('putz',x+b,y,x+b+.11,y+h+.11,.012,F);fl('putz',x,y+h,x+b,y+h+.11,.012,F);}
  sims(x-.13,y-.09,x+b+.13,y,.09,STEIN);
  if(o.verdach){sims(x-.14,y+h+.17,x+b+.14,y+h+.27,.13,STEIN);}
  /* Regenspur unter der Sohlbank */q('putz',[x-.02,y-.75,.006],[x+b+.02,y-.75,.006],[x+b+.05,y-.09,.006],[x-.05,y-.09,.006],o.putz,[1.01,1.01,.76,.76]);
  if(o.laden){const c=mal(o.laden,zw(.85,1.15)),w=b/2+.02,zu=z()<.1;for(const s of[-1,1]){const x0=s<0?x:x+b,x1=zu?x0-s*w:x0+s*w*.96,z0=.02,zz=zu?.03:.02+zw(.03,.2);const P=[x0,y,z0],Q=[x1,y,zz],Rr=[x1,y+h,zz],S=[x0,y+h,z0];q('holz',P,Q,Rr,S,c);
      for(const k of[.16,.78]){const a=y+h*k;q('holz',[x0,a,z0+.012],[x1,a,zz+.012],[x1,a+.09,zz+.012],[x0,a+.09,z0+.012],mal(c,.62));}}}}
/* Wand von x0 bis x1, y0 bis y1 mit Fensterzeilen: Z=[{y,h,b,xs:[linke Kanten]}] von unten nach oben */
function wand(x0,x1,y0,y1,Z,m,col,o,unten=.72){if(SPAR){fl(m,x0,y0,x1,y1,0,col,[unten,unten,.8,.8]);for(const r of Z)for(const a of r.xs)fenster(a,r.y,r.b,r.h,o);return;}let y=y0;const f=(a,b,c,d)=>fl(m,a,b,c,d,0,col,b<y0+.3?[unten,unten,1,1]:d>y1-.2?[1,1,.74,.74]:null);
  for(const r of Z){f(x0,y,x1,r.y);let x=x0;for(const a of r.xs){f(x,r.y,a,r.y+r.h);x=a+r.b;fenster(a,r.y,r.b,r.h,o);}f(x,r.y,x1,r.y+r.h);y=r.y+r.h;}f(x0,y,x1,y1);}
const spalten=(w,b,abst,rand=.55)=>{const n=Math.max(1,Math.floor((w-2*rand+abst-b)/abst)),g=(w-2*rand)/n;return Array.from({length:n},(_,i)=>rand+g*(i+.5)-b/2);};
/* aufgesetztes Fenster ohne Loch (Rückseiten, Giebel) */
function blind(x,y,b,h,o){if(SPAR){fl('putz',x-.07,y-.07,x+b+.07,y+h+.07,.012,o.fasche||mal(o.putz,.65));fl('glas',x,y,x+b,y+h,.02,GLAS);return;}fl('putz',x-.08,y-.08,x+b+.08,y+h+.08,.012,o.fasche||mal(o.putz,.7));fl('glas',x,y,x+b,y+h,.02,GLAS);fl('putz',x+b/2-.025,y,x+b/2+.025,y+h,.028,o.rahmen);fl('putz',x,y+h*.6,x+b,y+h*.6+.045,.028,o.rahmen);sims(x-.12,y-.16,x+b+.12,y-.08,.09,STEIN);}
/* Tür: Gewände, Bohlenflügel, Oberlicht, Stufe */
function tuer(x,b,h,o,bogen){const t=-.22,r=b/2,c=o.tuerf;
  q('stein',[x,0,0],[x,0,t],[x,h,t],[x,h,0],mal(STEIN,.7));q('stein',[x+b,0,t],[x+b,0,0],[x+b,h,0],[x+b,h,t],mal(STEIN,.7));q('stein',[x,h,0],[x,h,t],[x+b,h,t],[x+b,h,0],mal(STEIN,.5));
  for(let i=0;i<4;i++)q('holz',[x+i*b/4+.008,0,t],[x+(i+1)*b/4-.008,0,t],[x+(i+1)*b/4-.008,h,t],[x+i*b/4+.008,h,t],mal(c,zw(.8,1.15)),[.75,.75,1,1]);
  for(const k of[.28,.72])fl('holz',x+.06,h*k,x+b-.06,h*k+.08,t+.015,mal(c,.6));
  if(bogen){bogenfeld(x+r,h,r,.015,'glas',GLAS);bogenband(x+r,h,r,.16,.025,STEIN);fl('stein',x-.16,0,x,h,.025,STEIN);fl('stein',x+b,0,x+b+.16,h,.025,STEIN);}
  else{sims(x-.2,h,x+b+.2,h+.2,.14,STEIN);fl('stein',x-.14,0,x,h,.02,STEIN);fl('stein',x+b,0,x+b+.14,h,.02,STEIN);}
  kasten('stein',x-.22,-.25,0,x+b+.22,.14,.34,mal(SOCKEL,1.05),'hu');}
/* Sockel und abgeplatzter Putz */
const sockel=(w,o)=>{if(SPAR){fl('stein',0,-.4,w,.55,.02,SOCKEL);return;}fl('stein',0,-.4,w,.55,.02,SOCKEL,[.6,.6,.95,.95]);if(z()<.45){const x=z()<.5?.0:w-1.1,y=.55;q('ziegel',[x+.05,y,.008],[x+1.05,y,.008],[x+zw(.6,.9),y+zw(.5,.9),.008],[x+zw(.1,.4),y+zw(.6,1.2),.008],[.9,.72,.62]);}};
/* Seiten und Rückwand (w×d um die Mitte, Front bei +d/2): schlichte Wände mit wenigen Fenstern */
function huelle(w,d,h,m,col,o,stock,hoch){for(const[x,ry,L,n]of[[w/2,PI/2,d,1],[-w/2,-PI/2,d,3],[0,PI,w,2]])wo(x,0,x?0:-d/2,ry,()=>wo(-L/2,0,0,0,()=>{
    fl(m,0,-.4,L,h,0,col,[.66,.66,.9,.9]);const xs=spalten(L,.8,2.5,.7);for(let e=0;e<stock;e++)xs.forEach((a,i)=>{const r=ht((i*7+e*3+n)|0,(w*10)|0,9);if(r>(SPAR?.3:.62))return;const y=1.0+e*hoch,lad=!SPAR&&o.laden&&r<.25;blind(a,y,.8,1.15,o);
      if(lad)for(const s of[-1,1])fl('holz',s<0?a-.48:a+.88,y,s<0?a-.08:a+1.28,y+1.15,.05,mal(o.laden,zw(.8,1.1)));});
    if(!SPAR){sims(-.02,h-.2,L+.02,h-.02,.1,mal(STEIN,.9));fl('stein',0,-.4,L,.45,.015,SOCKEL,[.6,.6,.95,.95]);}}));}
/* ---------- Dächer ---------- */
/* Traufe zur Straße (First längs x) */
function sattel(w,d,h,H,col,wm,wc){const x=w/2,hz=d/2+.35,y0=h-.22;q('ziegel',[-x-.05,y0,hz],[x+.05,y0,hz],[x+.05,h+H,0],[-x-.05,h+H,0],col);q('ziegel',[x+.05,y0,-hz],[-x-.05,y0,-hz],[-x-.05,h+H,0],[x+.05,h+H,0],mal(col,.93));
  for(const s of[-1,1])q(wm,[s*x,h,d/2],[s*x,h,-d/2],[s*x,h+H,0],[s*x,h+H,0],wc);
  for(const s of[-1,1])q('holz',[-x-.05,y0-.1,s*hz],[x+.05,y0-.1,s*hz],[x+.05,y0,s*hz],[-x-.05,y0,s*hz],DUNKEL);kasten('ziegel',-x,h+H-.05,-.12,x,h+H+.1,.12,mal(col,.68),'u');}
/* Mansarddach, First längs x */
function mansard(w,d,h,col,wm,wc){const x=w/2,P=[[d/2+.28,h-.05],[d/2-.55,h+1.85],[0,h+2.75]];
  for(const s of[-1,1]){for(let i=0;i<2;i++)q('ziegel',[-s*x,P[i][1],s*P[i][0]],[s*x,P[i][1],s*P[i][0]],[s*x,P[i+1][1],s*P[i+1][0]],[-s*x,P[i+1][1],s*P[i+1][0]],mal(col,i?1.08:.86));
    q(wm,[s*x,h,d/2],[s*x,h,-d/2],[s*x,h+1.85,-d/2+.55],[s*x,h+1.85,d/2-.55],wc);q(wm,[s*x,h+1.85,d/2-.55],[s*x,h+1.85,-d/2+.55],[s*x,h+2.75,0],[s*x,h+2.75,0],wc);
    kasten('stein',-x,P[1][1]-.06,s*P[1][0]-.07,x,P[1][1]+.07,s*P[1][0]+.07,mal(col,.7),'u');}
  kasten('ziegel',-x,h+2.7,-.12,x,h+2.84,.12,mal(col,.68),'u');sims(-x-.04,h-.14,x+.04,h+.02,0,STEIN);wo(0,0,d/2,0,()=>sims(-x-.04,h-.24,x+.04,h,.24,STEIN));}
/* Gaube auf der vorderen Dachfläche: y Unterkante, zz Vorderkante */
function gaube(x,y,zz,o,col){const b=.95,hh=1.05;wo(x-b/2,y,zz,0,()=>{fl('putz',0,0,b,hh,0,o.putz);fl('glas',.17,.16,b-.17,hh-.1,.012,GLAS);fl('putz',b/2-.02,.16,b/2+.02,hh-.1,.018,o.rahmen);
    q('putz',[0,0,0],[0,hh,0],[0,hh,-.8],[0,hh,-.8],mal(o.putz,.75));q('putz',[b,0,0],[b,hh,0],[b,hh,-.8],[b,hh,-.8],mal(o.putz,.75));
    for(const s of[-1,1])q('ziegel',[b/2+s*(b/2+.14),hh-.02,.14],[b/2,hh+.36,.14],[b/2,hh+.36,-1.3],[b/2+s*(b/2+.14),hh-.02,-1.3],mal(col,.9));q('putz',[0,hh,.004],[b,hh,.004],[b/2,hh+.36,.004],[b/2,hh+.36,.004],o.putz);});}
function walm(w,d,h,H,col,ue=.4){const x=w/2+ue,zz=d/2+ue,a=Math.max(.1,x-zz),y=h-.1,A=[-x,y,zz],B=[x,y,zz],C=[x,y,-zz],D=[-x,y,-zz],F=[-a,h+H,0],G=[a,h+H,0];
  q('ziegel',A,B,G,F,col);q('ziegel',C,D,F,G,mal(col,.93));q('ziegel',B,C,G,G,mal(col,.97));q('ziegel',D,A,F,F,mal(col,.97));
  for(const[p,r]of[[A,B],[B,C],[C,D],[D,A]])q('holz',[p[0],y-.14,p[2]],[r[0],y-.14,r[2]],r,p,mal(HELL,.6));kasten('ziegel',-a,h+H-.05,-.1,a,h+H+.1,.1,mal(col,.68),'u');}
function kamin(x,y,zz,col){kasten('ziegel',x-.3,y-1.2,zz-.24,x+.3,y+.75,zz+.24,col,'u');kasten('stein',x-.37,y+.75,zz-.31,x+.37,y+.88,zz+.31,STEIN);if(!SPAR)for(const s of[-.15,.15])wo(x+s,y+.88,zz,0,()=>rohr('ziegel',.09,.075,.3,5,[.9,.6,.45],1));}
/* Ziergiebel zur Straße: Schweifgiebel (geschwungen) oder Treppengiebel. Liefert die Umrisshöhe */
function giebelform(w,H,art){const P=art==='treppe'?null:art==='glocke'?[[0,0],[.04,.16],[.13,.22],[.19,.36],[.21,.55],[.27,.7],[.34,.74],[.36,.9],[.43,.99],[.5,1.04]]:[[0,0],[.02,.19],[.1,.25],[.17,.23],[.19,.44],[.25,.62],[.3,.6],[.33,.78],[.38,.93],[.5,1.06]];
  if(!P){const n=5,L=[];for(let i=0;i<n;i++){const a=w/2*i/n*.88,b=w/2*(i+1)/n*.88,y=H*(i+1)/n+.2;L.push([a,y],[i===n-1?w/2:b,y]);}return L;}return P.map(p=>[p[0]*w,p[1]*H]);}
function ziergiebel(w,H,art,o){const L=giebelform(w,H,art),M=L.concat(L.slice(0,-1).reverse().map(p=>[w-p[0],p[1]]));
  for(let i=0;i<M.length-1;i++){const a=M[i],b=M[i+1];if(b[0]-a[0]>.01){q('putz',[a[0],0,0],[b[0],0,0],[b[0],b[1],0],[a[0],a[1],0],o.putz);q('putz',[b[0],0,-.3],[a[0],0,-.3],[a[0],a[1],-.3],[b[0],b[1],-.3],mal(o.putz,.7));}
    /* Abdeckung aus hellem Stein */const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*.13,ny=(b[0]-a[0])/l*.13;q('stein',[a[0],a[1],.07],[b[0],b[1],.07],[b[0]+nx,b[1]+ny,.07],[a[0]+nx,a[1]+ny,.07],STEIN);q('stein',[a[0]+nx,a[1]+ny,.07],[b[0]+nx,b[1]+ny,.07],[b[0]+nx,b[1]+ny,-.32],[a[0]+nx,a[1]+ny,-.32],mal(STEIN,.92));q('stein',[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],.07],[a[0],a[1],.07],mal(STEIN,.6));}
  sims(-.05,-.1,w+.05,.12,.16,STEIN);
  if(H>2.4){const cx=w/2,y=H*.66,r=Math.min(.42,w*.07);bogenfeld(cx,y,r,.02,'glas',GLAS,4);for(let i=0;i<4;i++){const a=PI+PI*i/4,b=PI+PI*(i+1)/4;q('glas',[cx,y,.02],[cx+Math.cos(a)*r,y+Math.sin(a)*r,.02],[cx+Math.cos(b)*r,y+Math.sin(b)*r,.02],[cx,y,.02],GLAS);}bogenband(cx,y,r,.12,.03,STEIN,5);sims(cx-r-.1,y-r-.14,cx+r+.1,y-r-.04,.08,STEIN);}
  if(o.glatt)return;const xs=spalten(w*.66,.75,1.7,.1).map(a=>a+w*.17);for(const a of xs)blind(a,.6,.75,Math.min(1.25,H*.32),o);
  if(H>3.6)for(const a of spalten(w*.3,.6,1.3,0).map(a=>a+w*.35))blind(a,.6+Math.min(1.25,H*.32)+.55,.6,.7,o);}
/* ---------- Häuser ---------- */
function farben(i){const putz=lin(PUTZ[(i*5+(z()*3|0))%PUTZ.length]).map((v,k,A)=>v*.68+(A[0]*.3+A[1]*.59+A[2]*.11)*.32).map(v=>v*zw(1.0,1.14)),hell=z()<.6;return{putz,rahmen:hell?HELL:mal(DUNKEL,1.2),fasche:z()<.62?(z()<.7?mal(HELL,zw(.85,1)):mal(putz,.68)):null,laden:z()<.5?lin(wahl(LADEN)):null,tuerf:lin(wahl(['#5a4330','#3f4a3c','#553026','#4a4a48'])),verdach:z()<.3};}
const geschosse=h=>Math.max(1,Math.min(3,Math.round((h-.4)/2.75)));
/* Front mit Erdgeschoss (Tür oder Tor) und Obergeschossen; x von 0 bis w */
function front(w,h,n,o,m,col,extra){const eg=n>1?h-(n-1)*((h-.3)/n):h,hs=n>1?(h-eg)/(n-1):0;const b=zw(.82,1.0),Z=[];
  const tb=1.15,tx=extra&&extra.mitte?w/2-.7:z()<.5?.55:w-tb-.55,egx=spalten(w,b,zw(1.75,2.2)).filter(x=>x+b<tx-.3||x>tx+(extra&&extra.mitte?1.4:tb)+.3);
  const hE=Math.min(1.45,eg-1.35),Z0=hE>.6&&egx.length?[{y:1.0,h:hE,b,xs:egx}]:[];
  wand(0,w,0,n>1?eg:h,Z0,m,col,Object.assign({},o,{laden:o.laden&&z()<.5?o.laden:null,verdach:false}));
  const xs=spalten(w,b,zw(1.7,2.15));for(let e=1;e<n;e++)Z.push({y:eg+(e-1)*hs+.75,h:Math.min(1.65-e*.1,hs-1.0),b,xs});
  if(n>1){wand(0,w,eg,h,Z,m,col,o,1);sims(0,eg-.07,w,eg+.09,.09,mal(STEIN,.92));}
  return{tx,tb,eg,xs,b};}
function buerger(w,d,h,i,o){ // Giebelhaus: Schweif-, Glocken- oder Treppengiebel zur Straße
  const n=geschosse(h),art=wahl(['schweif','glocke','treppe','schweif']),H=Math.min(w*.56,zw(3.4,4.6)),col=o.putz,D=ZIEGEL[i%4],ziegelh=art==='treppe'&&z()<.6,m=ziegelh?'ziegel':'putz',c=ziegelh?[1,.82,.72]:col,oo=ziegelh?Object.assign({},o,{putz:[.72,.46,.36],fasche:mal(HELL,.95),laden:o.laden}):o;
  huelle(w,d,h,'putz',o.putz,o,n,h/n);
  wo(-w/2,0,d/2,0,()=>{const F=front(w,h,n,oo,m,c);tuer(F.tx,F.tb,Math.min(2.3,F.eg-.5),oo,z()<.7);sockel(w,oo);
    wo(0,h,0,0,()=>ziergiebel(w,H,art,oo));});
  const Hd=H*.86;q('ziegel',[-w/2-.02,h,d/2-.3],[-w/2-.02,h,-d/2-.2],[0,h+Hd,-d/2-.2],[0,h+Hd,d/2-.3],D);q('ziegel',[w/2+.02,h,-d/2-.2],[w/2+.02,h,d/2-.3],[0,h+Hd,d/2-.3],[0,h+Hd,-d/2-.2],mal(D,.93));
  wo(0,0,-d/2,PI,()=>q('putz',[-w/2,h,0],[w/2,h,0],[0,h+Hd,0],[0,h+Hd,0],mal(o.putz,.9)));
  kasten('ziegel',-.11,h+Hd-.05,-d/2-.2,.11,h+Hd+.1,d/2-.3,mal(D,.68),'u');kamin(w*.22,h+Hd*.75,-d*.18,[.86,.66,.55]);}
function reihe(w,d,h,i,o){ // verputztes Reihenhaus mit Läden, Mansard- oder Satteldach, Gauben
  const n=geschosse(h),mans=i%3!==2&&h>4,D=(i%4===1?SCHIEFER[i%3]:ZIEGEL[i%4]);if(z()<.7)o.laden=o.laden||lin(wahl(LADEN));
  huelle(w,d,h,'putz',o.putz,o,n,h/n);
  wo(-w/2,0,d/2,0,()=>{const F=front(w,h,n,o,'putz',o.putz);tuer(F.tx,F.tb,Math.min(2.3,F.eg-.5),o,z()<.4);sockel(w,o);if(!mans)sims(-.02,h-.22,w+.02,h,.2,mal(HELL,.8));
    if(z()<.35)for(const x of[0,w-.3])for(let k=0,y=.55;y<h-.5;y+=.42,k++)fl('stein',x-(x?k%2*.18:0),y,x+.3+(x?0:k%2*.18),y+.34,.016,STEIN);});
  const gn=Math.max(1,Math.round(w/3.2));
  if(mans){mansard(w,d,h,D,'putz',mal(o.putz,.92));for(let k=0;k<gn;k++)gaube(-w/2+w*(k+.5)/gn,h+.42,d/2-.06,o,D);kamin(-w/2+.45,h+2.7,-.4,[.86,.66,.55]);kamin(w/2-.45,h+2.7,-.4,o.putz);}
  else{const H=d*.34;sattel(w,d,h,H,D,'putz',o.putz);if(w>6)gaube(zw(-w*.2,w*.2),h+H*.22,d/2-.35,o,D);kamin(w*(z()<.5?.28:-.28),h+H*.9,-d*.14,[.86,.66,.55]);}}
function speicher(w,d,h,i,o){ // Backstein, Giebel zur Straße, Ladeluken übereinander, Kranbalken
  const c=[[.96,.76,.64],[.86,.70,.62],[.80,.74,.62]][i%3],H=Math.min(w*.52,4.4),D=ZIEGEL[(i+1)%4],m=i%3===2?'stein':'ziegel',oo=Object.assign({},o,{putz:mal(c,.8),fasche:mal(STEIN,.95),laden:null,rahmen:DUNKEL,verdach:false});
  huelle(w,d,h,m,c,oo,Math.max(1,Math.round(h/2.6)),2.5);
  wo(-w/2,0,d/2,0,()=>{const n=Math.max(1,Math.floor((h-2.6)/2.1)),xs=spalten(w,.7,2.3,.6).filter(x=>x+.7<w/2-1||x>w/2+1),lx=w/2-.65;
    const Z=[];for(let e=0;e<n;e++)Z.push({y:2.9+e*2.1,h:1.0,b:.7,xs});wand(0,w,0,h,Z,m,c,oo);
    const luke=(y,lh)=>{fl('stein',lx-.14,y-.1,lx+1.44,y+lh+.18,.012,STEIN);for(const s of[0,1]){fl('holz',lx+s*.66,y,lx+s*.66+.64,y+lh,.03,mal(HOLZ,zw(.7,1.1)));for(const k of[.14,.78])fl('holz',lx+s*.66+.03,y+lh*k,lx+s*.66+.61,y+lh*k+.08,.045,DUNKEL);}sims(lx-.2,y-.2,lx+1.5,y-.08,.16,STEIN);};
    tuer(lx-.1,1.5,2.2,oo,true);for(let e=0;e<n;e++)luke(2.85+e*2.1,1.45);sockel(w,oo);
    wo(0,h,0,0,()=>{for(const s of[0,1])q(m,[s?w:0,0,0],[w/2,0,0],[w/2,H,0],[w/2,H,0],c);const sd=Math.hypot(w/2,H);for(const s of[-1,1]){const a=[w/2+s*(w/2+.12),-.08,0],t=[w/2,H+.06,0];q('stein',[a[0],a[1],.06],[t[0],t[1],.06],[t[0],t[1]+.24,.06],[a[0],a[1]+.24,.06],STEIN);q('stein',[a[0],a[1]+.24,.06],[t[0],t[1]+.24,.06],[t[0],t[1]+.24,-.25],[a[0],a[1]+.24,-.25],STEIN);}
      luke(.2,1.25);kasten('holz',w/2-.1,H*.62,0,w/2+.1,H*.62+.2,.9,DUNKEL,'h');kasten('stoff',w/2-.015,-1.4,.78,w/2+.015,H*.62,.81,[.55,.45,.3],'ou');});});
  q('ziegel',[-w/2-.02,h,d/2-.25],[-w/2-.02,h,-d/2-.2],[0,h+H,-d/2-.2],[0,h+H,d/2-.25],D);q('ziegel',[w/2+.02,h,-d/2-.2],[w/2+.02,h,d/2-.25],[0,h+H,d/2-.25],[0,h+H,-d/2-.2],mal(D,.93));
  wo(0,0,-d/2,PI,()=>q(m,[-w/2,h,0],[w/2,h,0],[0,h+H,0],[0,h+H,0],mal(c,.9)));}
function wirtshaus(w,d,h,i,o){ // Gasthof: Werkstein unten, Putz oben, Rundbogentor, Ausleger mit Schild, Bank
  const n=Math.max(2,geschosse(h)),D=ZIEGEL[(i+2)%4];o.laden=o.laden||lin(wahl(LADEN));if(!o.fasche)o.fasche=mal(HELL,.92);
  huelle(w,d,h,'putz',o.putz,o,n,h/n);
  wo(-w/2,0,d/2,0,()=>{const eg=h/n+.15,b=.9,xs=spalten(w,b,1.9).filter(x=>x+b<w/2-1.2||x>w/2+1.2);
    wand(0,w,0,eg,[{y:1.0,h:Math.min(1.4,eg-1.45),b,xs}],'quader',[.84,.77,.64],Object.assign({},o,{laden:null,fasche:null}));sims(0,eg-.08,w,eg+.12,.14,STEIN);
    const hs=(h-eg)/(n-1),Z=[];for(let e=1;e<n;e++)Z.push({y:eg+(e-1)*hs+.7,h:Math.min(1.45,hs-.95),b,xs:spalten(w,b,1.85)});wand(0,w,eg,h,Z,'putz',o.putz,o,1);
    tuer(w/2-.85,1.7,Math.min(1.9,eg-1.05),o,true);sockel(w,o);sims(-.02,h-.2,w+.02,h,.18,mal(HELL,.8));
    const x=w/2+1.35,y=eg+.55;kasten('glas',x-.025,y+.75,0,x+.025,y+.8,1.15,[1.5,1.3,1]);kasten('glas',x-.012,y+.1,.02,x+.012,y+.75,.06,[1.5,1.3,1]);
    for(const s of[-1,1]){wo(x+s*.035,y,.82,s*PI/2,()=>{fl('holz',-.34,-.02,.34,.64,0,lin('#3d4a38'));fl('putz',-.2,.14,.2,.48,.008,lin('#b99a4e'));});}
    kasten('holz',.5,.42,.06,Math.min(2.6,w/2-1.2),.5,.42,HOLZ);for(const a of[.6,Math.min(2.4,w/2-1.4)])kasten('holz',a,-.1,.1,a+.08,.42,.38,DUNKEL,'ou');});
  const H=Math.min(d*.46,3.4);sattel(w,d,h,H,D,'putz',o.putz);gaube(-w*.24,h+H*.2,d/2-.3,o,D);gaube(w*.24,h+H*.2,d/2-.3,o,D);kamin(w*.3,h+H*.9,-d*.15,[.86,.66,.55]);}
/* Stadtpalais: Sockelgeschoss aus Quadern, hohe Beletage, Mittelrisalit mit Pilastern und Dreiecksgiebel, Walmdach aus Schiefer */
function flügel(w,d,h,o,D,mitte){const eg=3.4,b=1.0;huelle(w,d,h,'putz',o.putz,o,3,h/3);
  wo(-w/2,0,d/2,0,()=>{const xs=spalten(w,b,2.35,.6),egx=mitte?xs.filter(x=>Math.abs(x+b/2-w/2)>1.7):xs;
    wand(0,w,0,eg,[{y:1.05,h:1.55,b,xs:egx}],'quader',[.82,.76,.64],Object.assign({},o,{fasche:null,laden:null,verdach:false}));sims(-.05,eg-.1,w+.05,eg+.14,.18,STEIN);
    const hs=(h-eg)/2;wand(0,w,eg,h,[{y:eg+.7,h:hs-1.15,b,xs},{y:eg+hs+.45,h:hs-1.2,b,xs}],'putz',o.putz,Object.assign({},o,{verdach:true}),1);
    sims(-.08,h-.3,w+.08,h-.12,.16,STEIN);sims(-.18,h-.12,w+.18,h+.08,.34,mal(STEIN,1.05));
    for(const x of[.05,w-.5])for(let k=0,y=eg+.14;y<h-.75;y+=.45,k++)fl('stein',x-(x>1?k%2*.16:0),y,x+.45+(x<1?k%2*.16:0),y+.37,.02,STEIN);
    if(mitte){const rw=Math.min(w*.42,7),rx=w/2-rw/2,H=rw*.2;for(let k=0;k<=3;k++){const x=rx+(rw-.34)*k/3;kasten('stein',x,eg+.14,0,x+.34,h-.3,.14,STEIN,'hou');sims(x-.06,h-.55,x+.4,h-.3,.2,STEIN);}
      wo(0,h+.08,0,0,()=>{q('putz',[rx,0,.1],[rx+rw,0,.1],[w/2,H,.1],[w/2,H,.1],o.putz);for(const s of[-1,1]){const a=[w/2+s*(rw/2+.25),0],t=[w/2,H+.1];q('stein',[a[0],a[1],.3],[t[0],t[1],.3],[t[0],t[1]+.22,.3],[a[0],a[1]+.22,.3],STEIN);q('stein',[a[0],a[1]+.22,.3],[t[0],t[1]+.22,.3],[t[0],t[1]+.22,-1.6],[a[0],a[1]+.22,-1.6],D);}
        bogenfeld(w/2,H*.3,H*.2,.12,'glas',GLAS,6);bogenband(w/2,H*.3,H*.2,.12,.13,STEIN);});
      tuer(w/2-1.05,2.1,2.35,o,true);kasten('stein',w/2-1.7,eg+.02,0,w/2+1.7,eg+.16,.75,STEIN);for(let x=w/2-1.6;x<w/2+1.61;x+=.4)kasten('glas',x-.02,eg+.16,.68,x+.02,eg+1.05,.72,[1.3,1.2,1]);kasten('glas',w/2-1.66,eg+1.04,.66,w/2+1.66,eg+1.1,.74,[1.3,1.2,1]);}
    sockel(w,o);});
  walm(w,d,h+.05,Math.min(d,w)*.3,D,.35);const gn=Math.floor(w/4.5);for(let k=0;k<gn;k++){const x=-w/2+w*(k+.5)/gn;if(!mitte||Math.abs(x)>Math.min(w*.21,3.5))gaube(x,h+.3,d/2-.25,o,D);}
  for(const s of[-.32,.32])kamin(w*s,h+Math.min(d,w)*.27,-d*.12,o.putz);}
function palais(W,D_){const o={putz:lin('#c9b384').map(v=>v*1.12),rahmen:HELL,fasche:mal(HELL,.95),laden:null,tuerf:lin('#3f4a3c')},D=SCHIEFER[0],tf=W*.2;
  wo(0,0,-D_*.18,0,()=>flügel(W,D_*.62,9.4,o,D,true));for(const s of[-1,1])wo(s*(W/2-tf/2),0,D_*.31,0,()=>flügel(tf,D_*.36+.4,9.4,o,D,false));
  /* Ehrenhof: Mauer mit Pfeilern und Gittertor */for(const s of[-1,1]){const a=s<0?-W/2+tf:1.7,b=s<0?-1.7:W/2-tf;kasten('stein',a,-.3,D_/2-.4,b,.9,D_/2,SOCKEL,'u');for(let x=a+.15;x<b;x+=.42)fl('glas',x,.9,x+.05,2.4,D_/2-.2,[1.3,1.2,1]);fl('glas',a,2.2,b,2.27,D_/2-.19,[1.3,1.2,1]);
    const px=s*1.7;kasten('stein',px-.35,-.3,D_/2-.55,px+.35,2.9,D_/2+.1,STEIN,'u');kasten('stein',px-.45,2.9,D_/2-.65,px+.45,3.1,D_/2+.2,STEIN);wo(px,3.1,D_/2-.22,0,()=>rohr('stein',.2,.04,.55,6,STEIN,0,.14));}}
/* ---------- Kirchen (barock) ---------- */
/* Zwiebelhaube mit Laterne und Knauf */
function haube(x,y,zz,r,col,n=8){wo(x,y,zz,0,()=>{const P=[[1.12,0],[.98,.14],[1.14,.55],[1.1,.95],[.78,1.35],[.42,1.6],[.26,1.85],[.26,2.0]];for(let i=0;i<P.length-1;i++)wo(0,P[i][1]*r,0,0,()=>rohr('putz',P[i][0]*r,P[i+1][0]*r,(P[i+1][1]-P[i][1])*r,n,col,1));
  wo(0,2*r,0,0,()=>{rohr('stein',.34*r,.34*r,.7*r,n,STEIN,1);for(let k=0;k<4;k++)wo(0,0,0,k*PI/2,()=>fl('glas',-.1*r,.1*r,.1*r,.55*r,.335*r,[.3,.3,.3]));
    for(const[a,b,h,o]of[[.45,.3,.22,0],[.3,.42,.3,.22],[.42,.1,.4,.52],[.1,.03,.6,.92]])wo(0,.7*r+o*r,0,0,()=>rohr('putz',a*r,b*r,h*r,n,col,1));kasten('glas',-.04,2.2*r,-.04,.04,3.2*r,.04,[5,4,2]);kasten('glas',-.3*r,2.85*r,-.04,.3*r,2.93*r,.04,[5,4,2]);});});}
/* hohes Rundbogenfenster mit Gewände */
function rundfenster(x,y,b,h,o){const r=b/2,cx=x+r;fl('stein',x-.18,y-.15,x,y+h,.02,STEIN);fl('stein',x+b,y-.15,x+b+.18,y+h,.02,STEIN);bogenband(cx,y+h,r,.2,.025,STEIN);fl('glas',x,y,x+b,y+h,.012,GLAS);bogenfeld(cx,y+h,r,.012,'glas',GLAS);
  fl('putz',cx-.04,y,cx+.04,y+h+r,.018,mal(STEIN,.9));for(let q_=y+.7;q_<y+h+.1;q_+=.75)fl('putz',x,q_,x+b,q_+.05,.018,mal(STEIN,.9));sims(x-.24,y-.3,x+b+.24,y-.15,.14,STEIN);}
function turm(x,zz,s,h,wc,kc){wo(x,0,zz,0,()=>{for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*PI/2),()=>wo(-s/2,0,s/2,0,()=>{fl('putz',0,-.4,s,h,0,wc,[.66,.66,1,1]);
    for(const a of[0,s-.42])kasten('stein',a,-.3,0,a+.42,h,.12,STEIN,'hu');for(const y of[h*.36,h*.66,h-.35])sims(-.12,y,s+.12,y+.3,.22,STEIN);
    rundfenster(s/2-.6,h*.72,1.2,h*.17,{});bogenfeld(s/2,h*.52,.5,.015,'glas',GLAS,6);bogenfeld(s/2,h*.52,.5,.014,'glas',GLAS,6);bogenband(s/2,h*.52,.55,.16,.03,HELL,8);fl('putz',s/2-.03,h*.52,s/2+.03,h*.52+.42,.03,[4,3.2,1.6]);fl('putz',s/2,h*.52-.03,s/2+.3,h*.52+.03,.03,[4,3.2,1.6]);}));
  kasten('stein',-s/2-.25,h,-s/2-.25,s/2+.25,h+.22,s/2+.25,STEIN);wo(0,h+.22,0,0,()=>rohr('putz',s*.46,s*.4,1.3,8,wc,1));haube(0,h+1.5,0,s*.44,kc,8);});}
function kirche(){const W=13.6,L=27,h=11.5,H=6.2,wc=lin('#d8ccae').map(v=>v*1.1),acc=lin('#b59254'),kc=[.26,.46,.40],D=ZIEGEL[1],o={putz:wc,rahmen:HELL};
  /* Langhaus von z=-13 bis 11 */
  wo(0,0,-1,0,()=>{for(const s of[-1,1])wo(s*W/2,0,0,s*PI/2,()=>wo(-12,0,0,0,()=>{fl('putz',0,-.4,24,h,0,wc,[.66,.66,.95,.95]);for(let i=0;i<=4;i++){const x=Math.min(23.4,Math.max(0,i*6-.3));kasten('putz',x,-.3,0,x+.6,h-.5,.28,mal(wc,.9),'hu');sims(x-.1,h-.85,x+.7,h-.5,.36,STEIN);}
      for(let i=0;i<4;i++)rundfenster(i*6+2.2,3.2,1.6,4.6,o);fl('stein',0,-.4,24,1.1,.3,SOCKEL);sims(-.1,h-.45,24.1,h,.45,STEIN);}));
    for(const s of[-1,1]){q('ziegel',[s*(W/2+.55),h-.1,12],[s*(W/2+.55),h-.1,-12],[0,h+H,-12],[0,h+H,12],mal(D,s>0?1:.93));}
    kasten('ziegel',-.16,h+H-.1,-12,.16,h+H+.14,12,mal(D,.65),'u');});
  /* Chor: dreiseitig, niedriger */const E=[[5.6,-13],[3,-16.6],[-3,-16.6],[-5.6,-13]];for(let i=0;i<3;i++){const A=E[i],B=E[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]);wo(A[0],0,A[1],Math.atan2(A[1]-B[1],B[0]-A[0]),()=>{fl('putz',0,-.4,l,h-.8,0,wc,[.66,.66,.95,.95]);rundfenster(l/2-.6,3.2,1.2,3.8,o);sims(-.15,h-1.2,l+.15,h-.8,.36,STEIN);});
    q('ziegel',[A[0]*1.08,h-.9,A[1]-(i===1?.4:0)],[B[0]*1.08,h-.9,B[1]-(i===1?.4:0)],[0,h+H-.6,-13],[0,h+H-.6,-13],mal(D,.9));}
  q('putz',[W/2,h,-13],[-W/2,h,-13],[0,h+H,-13],[0,h+H,-13],wc);
  /* Schaufassade */wo(-W/2-.2,0,11,0,()=>{const w=W+.4;fl('putz',0,-.4,w,h+.4,.02,wc,[.66,.66,1,1]);fl('stein',0,-.4,w,1.2,.06,SOCKEL);
    for(const x of[.1,3.1,w-3.8,w-.8]){kasten('putz',x,1.2,0,x+.7,6.2,.34,mal(HELL,.92),'hu');sims(x-.1,5.9,x+.8,6.3,.46,STEIN);kasten('putz',x+.06,7,0,x+.64,h-.6,.26,mal(HELL,.92),'hu');sims(x-.06,h-.9,x+.76,h-.55,.38,STEIN);}
    sims(-.2,6.3,w+.2,6.65,.45,STEIN);sims(-.2,6.65,w+.2,6.85,.6,mal(STEIN,1.05));sims(-.2,h-.55,w+.2,h-.15,.45,STEIN);sims(-.3,h-.15,w+.3,h+.15,.65,mal(STEIN,1.05));
    wo(0,0,.04,0,()=>{tuer(w/2-1.3,2.6,3.2,{tuerf:lin('#4c3826')},true);bogenband(w/2,3.2,1.65,.25,.1,STEIN,10);rundfenster(w/2-1,7.4,2,2.4,o);for(const x of[1.6,w-2.6])rundfenster(x,2.3,1,2.2,o);
      for(const x of[1.55,w-2.55]){fl('stein',x-.2,7.3,x+1.2,9.9,.01,STEIN);fl('putz',x,7.5,x+1,9.7,.02,mal(acc,.8));bogenfeld(x+.5,9.2,.5,.03,'putz',mal(wc,.6));kasten('stein',x+.28,7.5,0,x+.72,9.0,.2,STEIN,'hu');}});
    wo(0,h+.15,.05,0,()=>ziergiebel(w,H+1.1,'schweif',Object.assign({},o,{fasche:STEIN,putz:wc,glatt:1})));
    for(const x of[.35,w-.35])wo(x,h+.15,.1,0,()=>{kasten('stein',-.28,0,-.28,.28,.7,.28,STEIN);rohr('stein',.16,.02,1.1,6,STEIN,0,.16);});});
  turm(-W/2-2.9,7,5.2,21,wc,kc);}
function kapelle(){const W=9,L=15,h=7.6,H=4.6,wc=lin('#cbbfa4').map(v=>v*1.1),D=ZIEGEL[0],kc=[.26,.46,.40],o={putz:wc,rahmen:HELL};
  for(const s of[-1,1])wo(s*W/2,0,0,s*PI/2,()=>wo(-L/2,0,0,0,()=>{fl('putz',0,-.4,L,h,0,wc,[.66,.66,.95,.95]);for(let i=0;i<3;i++){rundfenster(i*5+1.9,2.2,1.2,2.8,o);}for(const x of[0,4.8,9.8,L-.5])kasten('putz',x,-.3,0,x+.5,h-.3,.2,mal(wc,.88),'hu');sims(-.1,h-.35,L+.1,h,.34,STEIN);fl('stein',0,-.4,L,.8,.22,SOCKEL);}));
  for(const s of[-1,1])q('ziegel',[s*(W/2+.45),h-.1,L/2-.2],[s*(W/2+.45),h-.1,-L/2-.3],[0,h+H,-L/2-.3],[0,h+H,L/2-.2],mal(D,s>0?1:.93));kasten('ziegel',-.13,h+H-.08,-L/2-.3,.13,h+H+.12,L/2-.2,mal(D,.65),'u');
  wo(0,0,-L/2,PI,()=>{fl('putz',-W/2,-.4,W/2,h,0,wc,[.66,.66,1,1]);q('putz',[-W/2,h,0],[W/2,h,0],[0,h+H,0],[0,h+H,0],wc);rundfenster(-.5,3,1,2.2,o);});
  wo(-W/2,0,L/2,0,()=>{fl('putz',0,-.4,W,h,.01,wc,[.66,.66,1,1]);fl('stein',0,-.4,W,.9,.05,SOCKEL);for(const x of[.1,W-.7]){kasten('putz',x,.9,0,x+.6,h-.3,.24,mal(HELL,.92),'hu');sims(x-.08,h-.7,x+.68,h-.35,.34,STEIN);}
    wo(0,0,.03,0,()=>{tuer(W/2-.9,1.8,2.5,{tuerf:lin('#4c3826')},true);rundfenster(W/2-.6,4.3,1.2,1.6,o);for(const x of[1.3,W-2.1])rundfenster(x,2.0,.8,1.6,o);});
    sims(-.2,h-.35,W+.2,h,.45,STEIN);wo(0,h,.03,0,()=>ziergiebel(W,H+.9,'glocke',Object.assign({},o,{fasche:STEIN,glatt:1})));});
  wo(0,h+H-.9,L/2-3.2,0,()=>{rohr('putz',1.25,1.2,2.6,8,wc,1);for(let k=0;k<4;k++)wo(0,0,0,k*PI/2,()=>{fl('glas',-.34,.9,.34,1.9,1.19,[.3,.3,.3]);bogenfeld(0,1.9,.34,1.19,'glas',[.3,.3,.3],4);});wo(0,2.6,0,0,()=>rohr('stein',1.42,1.42,.2,8,STEIN,0));haube(0,2.75,0,1.15,kc,8);});}
/* ---------- Leben vor den Häusern und am Marktrand (Bausteine aus HAUS.werk) ---------- */
function kram(o){const{RI,s,yb,box,hs}=o,W=HAUS.werk,haus=(x,zz)=>box.some(b=>{const X=x-b.x,Z=zz-b.z;return Math.abs(X*b.c-Z*b.s)<b.hb+.1&&Math.abs(X*b.s+Z*b.c)<b.ht+.1;});
  const karren=(x,zz,ry,k)=>{if(ZAHL.karren++<(SPAR?6:12))W.karren(x,zz,ry,k);else{kiste(x-.4,zz);kiste(x+.3,zz+.1);}},am=(x,zz,ry,f)=>wo(x,yb,zz,ry,f),fass=(x,zz,g=1)=>{if(ZAHL.fass++<(SPAR?24:30))W.fass(x,zz,g);else kiste(x,zz);},sack=(x,zz)=>W.sack(x,zz,zw(.55,.75),z()<.25),kiste=(x,zz)=>{const b=zw(.45,.65);kasten('holz',x-b/2,0,zz-b/2,x+b/2,b*.8,zz+b/2,mal(HOLZ,zw(.9,1.4)),'u');for(const y of[.02,b*.8-.09])kasten('holz',x-b/2-.015,y,zz-b/2-.015,x+b/2+.015,y+.08,zz+b/2+.015,HOLZ,'ou');};
  const stand=(c,ware)=>{const h=2.1;for(const x of[-1.2,1.2])for(const q_ of[-.65,.65])kasten('holz',x-.04,0,q_-.04,x+.04,h+(q_<0?.4:0),q_+.04,DUNKEL,'ou');kasten('holz',-1.3,.8,-.1,1.3,.88,.7,mal(HOLZ,1.2));fl('holz',-1.25,.15,1.25,.8,.66,HOLZ);
    for(let i=0;i<6;i++){const x0=-1.4+i*.466,x1=x0+.466,C=i%2?c:[.80,.74,.62];q('stoff',[x0,h-.08,.95],[x1,h-.08,.95],[x1,h+.45,-.75],[x0,h+.45,-.75],C);q('stoff',[x0,h-.3,.97],[x1,h-.3,.97],[x1,h-.08,.95],[x0,h-.08,.95],mal(C,.8));}
    for(let i=0;i<4;i++){const x=-.95+i*.62;if(ware===0){wo(x,.88,.3,0,()=>{rohr('holz',.19,.24,.16,7,lin('#a58453'),1);wo(0,.14,0,0,()=>rohr('stroh',.21,.03,.11,7,wahl([lin('#8f3b28'),lin('#77843a'),lin('#c08a35')]),1));});}
      else if(ware===1){for(let k=0;k<3;k++)wo(x-.14+k*.14,.88,zw(.1,.5),0,()=>rohr('putz',.08,.05,.22,6,lin(wahl(['#a5673f','#8f5a3c','#6f7a68'])),0,.04));}
      else kasten('stoff',x-.22,.88,.05,x+.22,.88+zw(.1,.3),.55,lin(wahl(['#8b3a30','#3d5568','#b8a57c','#5d6b45'])),'u');}};
  /* an den Hauswänden */
  for(const h of hs){const b={x:h.x,z:h.z,ry:h.ry,c:Math.cos(h.ry),s:Math.sin(h.ry),hb:h.b/2,ht:h.t/2};if(b.hb<2.4||h.brand)continue;const q_=z();if(q_>.55||SPAR&&z()<.6)continue;const u=(z()<.5?-1:1)*(b.hb-.7),P=(a,v)=>[b.x+a*b.c+(b.ht+v)*b.s,b.z-a*b.s+(b.ht+v)*b.c],p=P(u,.48);if(haus(p[0],p[1])||RI.haus(p[0],p[1],0)<-6)continue;
    am(p[0],p[1],b.ry,()=>{if(q_<.12){fass(0,0);if(z()<.6)fass(.6,.02,.85);}else if(q_<.2){kiste(0,0);kiste(.62,.04);}else if(q_<.28){sack(0,0);sack(.45,.06);sack(.2,.25);}else if(q_<.34){W.korb(0,0,lin('#8f3b28'),0,.9);kiste(.55,0);}else if(q_<.42){karren(0,.55,zw(-.15,.15),z()<.4?.22:0);}else{fass(0,0,.9);sack(.55,.05);}});}
  /* Markt: Stände, Karren und Ware am Rand, Straßenmündungen bleiben frei */
  const T=RI.stra,frei=a=>!T.some(t=>Math.abs(Math.atan2(Math.sin(a-RI.sa(t,RI.PR+3)),Math.cos(a-RI.sa(t,RI.PR+3))))*(RI.PR+3)<RI.SB+1.8),n=Math.round(TAU*(RI.PR+3)/5),FB=[lin('#8e3b2c'),lin('#3f5a6d'),lin('#5b6b41'),lin('#94733a')];
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+zw(-.04,.04);if(!frei(a))continue;const r=RI.mr(a)-1.6,x=RI.cx+Math.sin(a)*r,zz=RI.cz-s*Math.cos(a)*r,ry=Math.atan2(RI.cx-x,RI.cz-zz),w=z();if(haus(x,zz)||w>.82)continue;
    am(x,zz,ry+zw(-.15,.15),()=>{if(w<.5)stand(FB[i%4],i%3);else if(w<.66)karren(0,0,zw(-.2,.2),z()<.4?.22:0);else{fass(-.55,0);fass(.1,.15,.9);kiste(.85,0);sack(-1.1,.25);sack(1.4,.3);}});}}
/* ---------- alles zusammen in ein Netz ---------- */
function wandeln(g,cx,cz){const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.aU.array,C=g.attributes.color.array,n=P.length/18|0,p=new Int16Array(n*12),nn=new Int8Array(n*16),u=new Uint16Array(n*12),c=new Uint8Array(n*16),I=new Uint32Array(n*6),H=THREE.DataUtils.toHalfFloat;
  for(let f=0;f<n;f++){[0,1,2,5].forEach((k,j)=>{const s=f*6+k,t=f*4+j;p[t*3]=Math.round((P[s*3]-cx)*64);p[t*3+1]=Math.round(P[s*3+1]*64);p[t*3+2]=Math.round((P[s*3+2]-cz)*64);for(let a=0;a<3;a++)u[t*3+a]=H(U[s*3+a]);for(let a=0;a<4;a++){nn[t*4+a]=N[s*4+a];c[t*4+a]=C[s*4+a];}});I.set([0,1,2,0,2,3].map(v=>v+f*4),f*6);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));G.setAttribute('aU',new THREE.Float16BufferAttribute(u,3));G.setAttribute('color',new THREE.BufferAttribute(c,4,true));G.setIndex(new THREE.BufferAttribute(I,1));g.dispose();return G;}
/* L: Häuser [{x,y,z,ry,b,t,h,brand}], G: große Bauten [{art,x,y,z,ry,w,d}] (w,d = Platz im Plan), o={RI,s,yb,box,Z,saat} */
/* Schatten: schlichter Körper je Bau statt des feinen Netzes */
function schatten(L,G){const P=[],haus=(x,y,z_,ry,w,d,h,hd)=>{const c=Math.cos(ry),s=Math.sin(ry),p=(u,v,t)=>[x+u*c+t*s,y+v,z_-u*s+t*c],tri=(a,b,e)=>P.push(...a,...b,...e),qd=(a,b,e,f)=>{tri(a,b,e);tri(a,e,f);},X=w/2-.3,Z=d/2-.3;
    const A=p(-X,0,Z),B=p(X,0,Z),C=p(X,0,-Z),D=p(-X,0,-Z),E=p(-X,h-.2,Z),F=p(X,h-.2,Z),Gg=p(X,h-.2,-Z),H=p(-X,h-.2,-Z),R=p(-X,h+hd,0),Q=p(X,h+hd,0);qd(A,B,F,E);qd(B,C,Gg,F);qd(C,D,H,Gg);qd(D,A,E,H);qd(E,F,Q,R);qd(Gg,H,R,Q);tri(F,Gg,Q);tri(H,E,R);};
  for(const h of L)haus(h.x,h.y,h.z,h.ry,h.b,h.t,h.hh,h.t*.26);for(const g of G){const k=g.k;if(g.art==='kirche'){haus(g.x,g.y,g.z,g.ry+PI/2,27*k,14*k,11.5*k,4.5*k);}else if(g.art==='palais')haus(g.x,g.y,g.z,g.ry,36*k,14*k,9.4*k,3*k);else haus(g.x,g.y,g.z,g.ry,9*k,11*k,7*k,3*k);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const M=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}));
  M.onBeforeRender=()=>g.setDrawRange(0,0);M.onAfterRender=()=>g.setDrawRange(0,Infinity);M.castShadow=true;M.receiveShadow=false;return M;}
function bauen(L,G,o){const t0=performance.now();SPAR=L.length>120?1:0;ZAHL={karren:0,fass:0};K.schichten=8;K.NS=256;K.material();K.saat((o.saat|0)%99991+7);K.DET=1;K.beginn();const DUNKLER=[.12,.11,.10];
  /* Höhen und Arten: Breite entscheidet mit, Nachbarn verschieden */
  let wirte=0;L.forEach((h,i)=>{const hh=Math.max(3.0,h.h<5.5?h.h*1.15:h.h+zw(-.45,.55));h.hh=hh;wo(h.x,h.y,h.z,h.ry,()=>{const F=farben(i);if(h.brand){F.putz=DUNKLER;F.rahmen=DUNKEL;F.fasche=null;F.laden=null;}
      const w=h.b,d=h.t,r=ht(i,11,4);if(w<4.6)reihe(w,d,hh,i,F);else if(w>6&&hh>4.5&&r<.1&&wirte<3){wirte++;wirtshaus(w,d,hh,i,F);}else if(r<.22&&hh>4.5)speicher(w,d,hh,i,F);else if(r<.56&&w<10)buerger(w,d,hh,i,F);else reihe(w,d,hh,i,F);});});
  for(const g of G){const M={kirche:[20,36],kapelle:[10.5,17],palais:[38,21],speicher:[9,11],wirtshaus:[10,9]}[g.art],k=Math.min(1.15,g.w/M[0],g.d/M[1]);g.k=k;
    rein(new THREE.Matrix4().compose(new THREE.Vector3(g.x,g.y,g.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),g.ry),new THREE.Vector3(k,k,k)),()=>{
      if(g.art==='kirche')wo(2.6,0,1.2,0,kirche);else if(g.art==='kapelle')kapelle();else if(g.art==='palais')palais(36,19);
      else if(g.art==='speicher')speicher(9,11,7.8,2,farben(3));else wirtshaus(10,8.6,6.4,1,farben(5));});}
  const nh=K.zahl()/3;kram(Object.assign({hs:L},o));K.DET=0;
  const m=K.netz(),g=wandeln(m.geometry,o.RI.cx,o.RI.cz),mat=K.mat(o.Z),M=new THREE.Mesh(g,mat);M.position.set(o.RI.cx,0,o.RI.cz);M.scale.setScalar(1/64);M.castShadow=false;M.receiveShadow=true;
  window._nz={dreiecke:g.index.count/3,ohneKram:Math.round(nh),mb:+((g.attributes.position.count*20+g.index.count*4)/1048576).toFixed(2),ms:Math.round(performance.now()-t0)};return{netz:M,mat,schatten:schatten(L,G)};}
/* ---------- Stadtboden (Europa): Rinne, Wagenspuren, Schmutz ---------- */
function boden(o){const{RI,s,H,box,ant}=o;let sd=(o.saat|0)%2147483000+11;const z=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},zw=(a,b)=>a+(b-a)*z();
  const P=[],C=[],c=h=>{const k=new THREE.Color(h).convertSRGBToLinear();return[k.r,k.g,k.b];},DR=c('#5c4a34'),NASS=c('#40382a'),ST=c('#8d836c'),ERDE=c('#6e5637'),STROH=c('#9a8350');
  const pt=(x,zz,col,a,d=0)=>{P.push(x,H(x,zz)+.035+d,zz);C.push(col[0],col[1],col[2],a);},tri=(a,b,d)=>{for(const q of[a,b,d])pt(...q);},vier=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e);};
  /* Band entlang eines Linienzugs: Querprofil [Abstand, Farbe, Deckung] */
  const band=(L,prof,fade=4)=>{let l=0;const Q=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(i)l+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]);const w=.24*Math.sin(l*.23+L[0][0])+.1*Math.sin(l*.71);return{x:p[0],z:p[1],nx:-(b[1]-a[1])/n,nz:(b[0]-a[0])/n,w,f:Math.min(1,.25+Math.min(i,L.length-1-i)/fade*.75),k:.45+.7*z()+.35*Math.sin(l*.31+L[0][1])};});
    for(let i=1;i<Q.length;i++)for(let j=1;j<prof.length;j++){const v=(q,[u,col,a])=>[q.x+q.nx*(u+q.w),q.z+q.nz*(u+q.w),col,a*q.f*q.k];vier(v(Q[i-1],prof[j-1]),v(Q[i],prof[j-1]),v(Q[i],prof[j]),v(Q[i-1],prof[j]));}};
  const rinne=[[-.55,ST,0],[-.42,ST,.8],[-.27,ST,.5],[-.16,NASS,.36],[0,NASS,.6],[.16,NASS,.36],[.27,ST,.5],[.42,ST,.8],[.55,ST,0]],spur=u=>[[u-.3,DR,0],[u-.12,DR,.31],[u,ERDE,.14],[u+.12,DR,.31],[u+.3,DR,0]],
    rand=(SB,e)=>[[e*(SB+.35),ERDE,.6],[e*(SB-.3),DR,.45],[e*(SB-1.05),DR,0]];
  const zug=(L,b)=>{if(L.length<3)return;if(b>2.2){band(L,ant?[[-.3,NASS,0],[0,DR,.4],[.3,NASS,0]]:rinne);band(L,spur(-1.18));band(L,spur(1.18));}else if(b>1.4)band(L,ant?spur(0):rinne);for(const e of[-1,1])band(L,rand(b,e).sort((p,q)=>p[0]-q[0]));};
  for(const a of RI.stra){const L=[];for(let q=RI.PR+1.5;q<(o.gross?RI.rmax:100);q+=o.gross?3.2:2.5){const p=RI.st(a,q);if(Math.abs(p[0])>o.HX||Math.abs(p[1])>o.HZ)break;if(q>RI.PR+12&&RI.haus(p[0],p[1],0)>.4)break;L.push([p[0],p[1]]);}zug(L,RI.SB);}
  for(const g of RI.gas||[]){const L=[];for(let i=1;i<g.P.length;i++){const a=g.P[i-1],b=g.P[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/(o.gross?3.4:2.6)));for(let k=0;k<n;k++)L.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}zug(L,g.b);}
  /* Flecken: unregelmäßige Lachen aus Schmutz, Erde und Stroh */
  const fleck=(x,zz,rx,rz,col,a,dr=zw(0,6.3),d=0)=>{const n=6,c0=Math.cos(dr),s0=Math.sin(dr),R=[];for(let i=0;i<n;i++){const w=i/n*TAU,k=zw(.65,1.25),u=Math.cos(w)*rx*k,v=Math.sin(w)*rz*k;R.push([x+u*c0-v*s0,zz+u*s0+v*c0]);}for(let i=0;i<n;i++)tri([x,zz,col,a,d],[R[i][0],R[i][1],col,0,d],[R[(i+1)%n][0],R[(i+1)%n][1],col,0,d]);};
  /* Markt: Fuhrwege von Gasse zu Gasse quer über den Platz, Schmutz bei den Ständen */
  {const T=[...RI.stra],m=a=>{const p=RI.st(a,RI.PR+2);return[p[0],p[1]];};
    for(let k=0;k<T.length+1&&T.length>1;k++){const i=k%T.length,j=(i+1+(k===T.length?1:0))%T.length;if(i===j)continue;const A=m(T[i]),B=m(T[j]),mx=RI.cx+zw(-4,4),mz=RI.cz+zw(-4,4),L=[];for(let n=0;n<=18;n++){const t=n/18,u=1-t;L.push([u*u*A[0]+2*u*t*mx+t*t*B[0],u*u*A[1]+2*u*t*mz+t*t*B[1]]);}
      const spur2=u=>[[u-.28,DR,0],[u,DR,.22],[u+.28,DR,0]];band(L,spur2(-.75),3);band(L,spur2(.75),3);}
    for(let i=0;i<70;i++){const a=zw(0,TAU),r=Math.sqrt(z())*(RI.PR+1),x=RI.cx+Math.sin(a)*r,zz=RI.cz-s*Math.cos(a)*r;fleck(x,zz,zw(.6,2.4),zw(.4,1.6),z()<.6?DR:ERDE,zw(.18,.45),undefined,.004);}
    for(let i=0;i<46;i++){const a=zw(0,TAU),r=RI.mr(a)-zw(.6,2.8),x=RI.cx+Math.sin(a)*r,zz=RI.cz-s*Math.cos(a)*r;fleck(x,zz,zw(.25,.9),zw(.12,.3),STROH,zw(.35,.7),undefined,.008);}}
  /* vor den Häusern: Erde, Abwasser, Stroh */
  for(const b of box){if(z()>.75)continue;const u=zw(-.8,.8)*b.hb,v=b.ht+zw(.2,.8),x=b.x+u*b.c+v*b.s,zz=b.z-u*b.s+v*b.c,dr=-b.ry;if(Math.abs(x)>o.HX||Math.abs(zz)>o.HZ)continue;fleck(x,zz,zw(.8,2),zw(.35,.8),z()<.7?DR:ERDE,zw(.3,.6),dr,.006);if(z()<.2)fleck(x+b.s*.6,zz+b.c*.6,zw(.12,.25),zw(.6,1.4),NASS,.55,dr,.01);if(z()<.3)fleck(x,zz,zw(.3,.7),zw(.15,.35),STROH,.6,dr,.012);}
  /* gleiche Ecken nur einmal speichern */
  const VP=[],VC=[],IX=[],merk=new Map();for(let i=0;i<P.length/3;i++){const f=[0,1,2,3].map(k=>Math.round(Math.max(0,Math.min(1,k<3?Math.sqrt(C[i*4+k]):C[i*4+k]))*255)),key=P[i*3].toFixed(3)+','+P[i*3+1].toFixed(3)+','+P[i*3+2].toFixed(3)+','+f.join();let n=merk.get(key);if(n===undefined){n=VP.length/3;merk.set(key,n);VP.push(P[i*3],P[i*3+1],P[i*3+2]);VC.push(...f);}IX.push(n);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(VP,3));const nn=new Int8Array(VP.length/3*4);for(let i=0;i<VP.length/3;i++)nn[i*4+1]=127;g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(VC),4,true));
  g.setIndex(new THREE.BufferAttribute(VP.length/3>65535?new Uint32Array(IX):new Uint16Array(IX),1));
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  mat.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBw=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBw;float bh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>','{float g1=bn(vBw.xz*1.3),g2=bn(vBw.xz*5.7+9.),g3=bn(vBw.xz*17.);diffuseColor.rgb*=vColor.rgb*vColor.rgb*(.7+.45*g2+.2*g3);diffuseColor.a*=clamp(vColor.a*(.25+1.1*g1+.55*g2+.3*g3-.35),0.,.9);}');};mat.customProgramCacheKey=()=>'nzboden';
  const M=new THREE.Mesh(g,mat);M.receiveShadow=true;M.castShadow=false;M.userData.sonne=0;M.userData.boden=P.length/9;return M;}
return{bauen,boden};})();
/*<HAUSNZ*/
/* Stadt hinter dem Verteidiger (22.12., Fassung 2): OPT.gelaende.mauer={seite,stufe,ep,art}. Nur Kulisse außerhalb des Feldes: Mauer mit Wehrgang, Türmen und Tor,
   dahinter Straßenzeilen am Hang mit Fassaden, Dächern und Wahrzeichen je Epoche. Alles in einer Zeichnung, Bilder gerechnet (Atlas 4 × 4, keine Datei) */
/* Baukasten für Geräte aus Holz, Eisen, Bronze, Seil, Stein: Farbe je Bauteil, Oberfläche aus dem Shader */
const GERAET=(function(){
    const tz_=mulberry(4712);
    const hm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92});
    // Holz mit Maserung, Bohlenfugen und Rissen; Häute fleckig, Eisen glatt (24.12.) – Koordinaten je Bauteil in aG: längs, quer, Art
    hm.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aG;varying vec4 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;');
      q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vG;float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vG.xy+vG.w*vec2(7.3,3.1);if(vG.z<.5){float b=floor(q.y/.34),f=fract(q.y/.34);float a=gn(vec2(q.x*1.1+b*5.,q.y*30.)),c=gn(vec2(q.x*.5+b*9.,q.y*8.));diffuseColor.rgb*=(.52+.36*a+.42*c)*(.84+.3*gh(vec2(b,3.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(.98,.93,.86),.28);diffuseColor.rgb*=1.-.55*smoothstep(.09,.02,min(f,1.-f));diffuseColor.rgb*=1.-.5*smoothstep(.80,.9,gn(vec2(q.x*.8,q.y*17.+b)));}
 else if(vG.z<1.5){float a=gn(q*1.6),c=gn(q*9.);diffuseColor.rgb*=.55+.45*a+.32*c;}
 else if(vG.z<2.5){float a=gn(q*7.),c=gn(q*34.);diffuseColor.rgb*=.62+.5*a+.25*c;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.085,.035),.55*smoothstep(.62,.82,gn(q*4.3+9.)*.7+c*.3));}   // Eisen mit Rost
 else if(vG.z<3.5){float a=gn(q*5.),c=gn(q*26.);diffuseColor.rgb*=.66+.4*a+.2*c;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.17,.12),.42*smoothstep(.60,.80,gn(q*3.1+4.)*.75+c*.25));}   // Bronze mit Grünspan
 else if(vG.z<4.5){float w=sin(q.x*95.+q.y*60.);diffuseColor.rgb*=.62+.32*smoothstep(-.6,.7,w)+.2*gn(q*40.);}   // gedrehtes Seil
 else{float a=gn(q*4.),c=gn(q*22.);diffuseColor.rgb*=.58+.45*a+.3*c;diffuseColor.rgb*=1.-.4*smoothstep(.78,.86,gn(q*13.+2.));}}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=vG.z>1.5&&vG.z<3.5?.42+.25*gn(vG.xy*9.):.93;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vG.z>1.5&&vG.z<3.5?.45:0.0;');};
    const HOLZ=0x8f6c40,DUNKEL=0x5c4028,EISEN=0x3a3734,HAUT=0x8a4a33,HAUT2=0x9a7448,TUCH=0x9c2a1e,SEIL=0xb09a6c,BRONZE=0xa87a34,STEIN=0x9a9382;
    const bau=()=>{const P=[],N=[],C=[],G4=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),EINS=new THREE.Vector3(1,1,1);
      const add=(g,x,y,z,rx,ry,rz,farbe)=>{g=g.index?g.toNonIndexed():g;{g.computeBoundingBox();const z2=new THREE.Vector3();g.boundingBox.getSize(z2);const l=z2.x>=z2.y&&z2.x>=z2.z?0:z2.y>=z2.z?1:2,p=g.attributes.position.array,ar=farbe===EISEN?2:farbe===HOLZ||farbe===DUNKEL?0:farbe===BRONZE?3:farbe===SEIL?4:farbe===STEIN?5:1,zu=(G4.length*.13)%9;for(let k=0;k<p.length;k+=3)G4.push(p[k+l],p[k+(l+1)%3]+p[k+(l+2)%3],ar,zu);}g.applyMatrix4(M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),EINS));const a=g.attributes.position.array,n=g.attributes.normal.array,c=new THREE.Color(farbe).convertSRGBToLinear(),v=.82+.36*tz_();for(let k=0;k<a.length;k+=3){P.push(a[k],a[k+1],a[k+2]);N.push(n[k],n[k+1],n[k+2]);C.push(c.r*v,c.g*v,c.b*v);}g.dispose();};
      const balk=(b,h_,t,x,y,z,f,rx,ry,rz)=>{   // Balken mit gebrochenen Kanten statt scharfer Kiste
        const d=[b,h_,t],l=b>=h_&&b>=t?0:h_>=t?1:2,u=d[(l+1)%3]/2,w=d[(l+2)%3]/2,c=Math.min(.035,Math.min(u,w)*.42),sh=new THREE.Shape();[[u-c,-w],[u,-w+c],[u,w-c],[u-c,w],[-u+c,w],[-u,w-c],[-u,-w+c],[-u+c,-w]].forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
        const g=new THREE.ExtrudeGeometry(sh,{depth:d[l],bevelEnabled:false});g.translate(0,0,-d[l]/2);const M2=new THREE.Matrix4(),e=[0,1,2].map(i=>new THREE.Vector3().setComponent(i,1));M2.makeBasis(e[(l+1)%3],e[(l+2)%3],e[l]);g.applyMatrix4(M2);add(g,x,y,z,rx||0,ry||0,rz||0,f);};
      return{roh:add,balk,zyl:(r0,r1,l,x,y,z,f,rx,ry,rz,n)=>add(new THREE.CylinderGeometry(r1,r0,l,n||12),x,y,z,rx||0,ry||0,rz||0,f),geo:()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(G4,4));return g;},
        kasten:(b,h_,t,x,y,z,f,rx,ry,rz)=>add(new THREE.BoxGeometry(b,h_,t),x,y,z,rx||0,ry||0,rz||0,f),
        rad:(r,d,x,y,z)=>{add(new THREE.CylinderGeometry(r,r,d,12),x,y,z,0,0,PI/2,DUNKEL);add(new THREE.CylinderGeometry(r*.28,r*.28,d+.14,8),x,y,z,0,0,PI/2,EISEN);},
        kegel:(r,h_,x,y,z,f)=>add(new THREE.ConeGeometry(r,h_,8),x,y,z,PI/2,0,0,f),
        netz:()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(G4,4));const m=new THREE.Mesh(g,hm);m.castShadow=true;m.receiveShadow=true;return m;}};};
    return{hm,bau,F:{HOLZ,DUNKEL,EISEN,HAUT,HAUT2,TUCH,SEIL,BRONZE,STEIN}};
})();
let HSTADT=null,HANTIK=null;   // Häuser aus Bauteilen (Mittelalter und Antike, 27.12.)
/* ---- Brücke im Feld (28.12.): Steinbogen oder Holzjoche, aus den Bausteinen der Häuser; Bahn folgt brWoelb, trägt ab hier (BRAN) ---- */
if(FLU&&FLU.nb){
  const W=HAUS.werk,ST=W.lin(GKL==='wueste'?'#b39a74':'#8d8778'),PF=W.mal(W.lin(GKL==='wueste'?'#c9b48c':'#b5ad9c'),1.7),HO=W.lin('#6f5a43'),q=(m,a,b,c,d,u,v,k)=>W.q4(m,a,b,c,d,W.UV(m,u,v),k),N=18,L=BRL,B=BRB,au=B+.42;
  for(let k=0;k<FLU.fords.length;k++){if(!FLU.br[k])continue;W.start(300+k*17,0);
    const zk=i=>-L+2*L*i/N,hy=z=>brWoelb(Math.abs(z));
    if(!FLU.holz){   // drei Bögen auf zwei Pfeilern mit Eisbrechern
      const boe=[[-6.1,-2.35],[-1.75,1.75],[2.35,6.1]],un=z=>{for(const[a,b]of boe)if(z>a&&z<b){const m=(a+b)/2,w=(b-a)/2;return -.55+(hy(m)-.38+.55)*Math.sqrt(Math.max(0,1-((z-m)/w)**2));}return-1.6;};
      const zs=[];for(let i=0;i<=N;i++)zs.push(zk(i));for(const[a,b]of boe)for(let i=0;i<=8;i++){const c=Math.cos(Math.PI*i/8);zs.push((a+b)/2-c*(b-a)/2+(i?i===8?-.001:0:.001));}for(const[a,b]of boe)zs.push(a-.001,b+.001);zs.sort((a,b)=>a-b);
      for(let i=0;i+1<zs.length;i++){const a=zs[i],b=zs[i+1];if(b-a<.0005)continue;const ya=hy(a),yb=hy(b),ua=un(a),ub=un(b),k1=W.mal(ST,W.zw(.88,1.1)),br=b-a;
        q('pflaster',[-B,yb,b],[B,yb,b],[B,ya,a],[-B,ya,a],2*B,br,W.mal(PF,W.zw(.92,1.06)));
        for(const s of[-1,1]){const x=s*au,f=(p,r,t,v,h,kk)=>s>0?q('stein',p,r,t,v,br,h,kk):q('stein',r,p,v,t,br,h,kk);
          if(b-a>.002)f([x,ub,b],[x,ua,a],[x,ya+.78,a],[x,yb+.78,b],Math.max(.4,(ya+yb)/2+.78-(ua+ub)/2),k1);   // Stirn mit Brüstung
          f([s*B,ya,a],[s*B,yb,b],[s*B,yb+.78,b],[s*B,ya+.78,a],.78,W.mal(k1,.92));   // Brüstung innen
          if(s>0)q('stein',[s*B-.06,yb+.8,b],[x+.06,yb+.8,b],[x+.06,ya+.8,a],[s*B-.06,ya+.8,a],.5,br,W.mal(ST,1.12));else q('stein',[x-.06,yb+.8,b],[s*B+.06,yb+.8,b],[s*B+.06,ya+.8,a],[x-.06,ya+.8,a],.5,br,W.mal(ST,1.12));}
        if((ua>-1.5||ub>-1.5)&&b-a>.002)q('stein',[-au,ua,a],[au,ua,a],[au,ub,b],[-au,ub,b],2*au,br+.3,W.mal(ST,.5));}   // Untersicht
      for(const z of[-2.05,2.05])for(const s of[-1,1]){const y=.75,x=s*au,sp=s*(au+1.05),kk=W.mal(ST,.94),P=[x,z-.34],Q=[x,z+.34],S=[sp,z],w=(p,r)=>q('stein',[p[0],-1.6,p[1]],[r[0],-1.6,r[1]],[r[0],y,r[1]],[p[0],y,p[1]],1.1,y+1.6,kk);
        if(s>0){w(Q,S);w(S,P);}else{w(S,Q);w(P,S);}const t=[x,y+.55,z];for(const[p,r]of s>0?[[Q,S],[S,P]]:[[S,Q],[P,S]])q('stein',[p[0],y,p[1]],[r[0],y,r[1]],t,t,1,.6,kk);}
      for(const e of[-1,1])for(const s of[-1,1])W.kasten('stein',s*(B+.21)-.34,-.5,e*(L-.1)-.34,s*(B+.21)+.34,hy(L)+1.12,e*(L-.1)+.34,W.mal(ST,W.zw(.95,1.08)));   // Endpfosten
    }else{   // Holz: Joche im Bett, Längsbalken, Bohlen quer, Geländer
      for(const z of[-6.4,-2.2,2.2,6.4]){const y=hy(z);for(const x of[-B,-B*.33,B*.33,B])W.wo(x,-1.7,z,0,()=>W.rohr('holz',.17,.15,y+1.4,7,W.mal(HO,W.zw(.7,.95))));W.kasten('holz',-B-.35,y-.52,z-.15,B+.35,y-.26,z+.15,W.mal(HO,.85));}
      for(let i=0;i<N;i++){const a=zk(i),b=zk(i+1);for(const x of[-B+.1,0,B-.1])q('holz',[x+.11,hy(b)-.28,b],[x+.11,hy(a)-.28,a],[x+.11,hy(a)-.06,a],[x+.11,hy(b)-.06,b],b-a,.22,W.mal(HO,.8)),q('holz',[x-.11,hy(a)-.28,a],[x-.11,hy(b)-.28,b],[x-.11,hy(b)-.06,b],[x-.11,hy(a)-.06,a],b-a,.22,W.mal(HO,.8));}
      for(let z=-L;z<L-.05;z+=.31){const y=hy(z+.14),o=W.zw(-.07,.07);W.kasten('holz',-B-.2+o,y-.08,z,B+.2+o,y+W.zw(-.006,.012),z+.285,W.mal(HO,W.zw(.82,1.2)));}
      for(const s of[-1,1]){for(let i=0;i<=6;i++){const z=-L+.3+(2*L-.6)*i/6,y=hy(z);W.kasten('holz',s*(B+.14)-.07,y-.3,z-.07,s*(B+.14)+.07,y+1.05,z+.07,W.mal(HO,W.zw(.8,1)));}
        for(const h of[.5,.95])for(let i=0;i<N;i++){const a=zk(i),b=zk(i+1),x=s*(B+.14),y0=hy(a)+h,y1=hy(b)+h,kk=W.mal(HO,.95);q('holz',[x+.05,y1-.05,b],[x+.05,y0-.05,a],[x+.05,y0+.05,a],[x+.05,y1+.05,b],b-a,.1,kk);q('holz',[x-.05,y0-.05,a],[x-.05,y1-.05,b],[x-.05,y1+.05,b],[x-.05,y0+.05,a],b-a,.1,kk);q('holz',[x-.05,y1+.05,b],[x+.05,y1+.05,b],[x+.05,y0+.05,a],[x-.05,y0+.05,a],.1,b-a,kk);}}
    }
    const m=W.netz();m.userData.sonne=0;m.castShadow=m.receiveShadow=true;m.position.set(FLU.fords[k],0,flussZ(FLU.fords[k]));scene.add(m);}
  BRAN=true;
}
