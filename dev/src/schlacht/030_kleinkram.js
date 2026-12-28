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
/* Burg in der Schlacht, Teil 3: Aussehen, Tore, Leitern, Rammbock */
if(BU)BU.bild=()=>{const Sg={},t0=performance.now(),G0=new THREE.Group();scene.add(G0);BU.gruppe=G0;BU.P.matFeld=matGel;const R=BURG.bauen(G0,BU.P,{schlacht:Sg,figuren:false}),g=R.gruppe;g.rotation.y=BU.s*PI/2;g.position.set(0,BU.Y0,BU.s*BU.Zo);G0.updateMatrixWorld(true);
  G0.traverse(m=>{if(m.isMesh){m.matrixAutoUpdate=false;if(!m.userData.ohneBacken)m.layers.enable(2);for(const q of[].concat(m.material))if(!GMATS.includes(q))GMATS.push(q);}});TEXS.push(...HAUS.stapel);
  const W=HAUS.werk,HO=W.lin('#7d6247'),AL=W.lin('#6a5a48');W.start(77,0);{const M4=(rx,ry,rz,x,y,z)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);   // Rammbock unter einem Schutzdach
    W.rein(M4(PI/2,0,0,0,1.15,-2.3),()=>W.rohr('holz',.2,.22,4.9,10,AL));W.rein(M4(PI/2,0,0,0,1.15,2.45),()=>W.rohr('glas',.24,.17,.4,10,[1.7,1.6,1.5]));
    for(const s of[-1,1]){W.kasten('holz',s*1.05-.09,.35,-2,s*1.05+.09,.6,2,HO);for(const z of[-1.8,0,1.8])W.kasten('holz',s*1.05-.08,.5,z-.08,s*1.05+.08,1.9,z+.08,HO);for(const z of[-1.3,1.3])W.rad(s*1.3,.45,z,.45,PI/2);
      W.rein(M4(0,0,-s*.62,0,2.72,0),()=>{for(let k=0;k<8;k++)W.kasten('holz',s>0?0:-1.75,-.05,-2.4+k*.6,s>0?1.75:0,.04,-1.83+k*.6,W.mal(AL,W.zw(.8,1.15)));});}
    for(const z of[-1.4,1.4])W.kasten('holz',-1.05,1.85,z-.07,1.05,1.98,z+.07,HO);}
  const ram=W.netz();ram.userData.sonne=0;ram.castShadow=ram.receiveShadow=true;scene.add(ram);
  BU.R=R;const m=new THREE.Group();m.userData={brand:[],burg:R,ms:Math.round(performance.now()-t0)};window._burgMs=m.userData.ms;
  const setz=()=>{for(let k=0;k<BU.n;k++){Sg.zu[k].visible=!BU.offen[k];Sg.auf[k].visible=BU.offen[k];const i=BU.P.sturm.findIndex(q=>q.ring===BU.WERTE.RF[k]);if(i>=0)Sg.leitern[i].visible=BU.leiter[k];}};
  WA.neu=q=>{if(!q){BU.neuStand();setz();return;}if(q.offen)BU.offen[q.ring]=true;if(q.leiter)BU.leiter[q.ring]=true;BU.neuNetz();setz();};setz();
  const park=BU.toW(BU.GX+30,BU.P.bruecke.nach[2]+9);WA.bild=t=>{if(!WA.ram){ram.visible=false;return;}const u=U.find(v=>v.wA&&!v.wA.k&&!gone(v)&&v.state!=='flieht'&&!v.ele);let x=ram.position.x,z=ram.position.z;if(phase==='aufstellung'){x=park[0];z=park[1];ram.rotation.y=BU.s>0?0:PI;}
    else if(u){const da=!u.hasDest&&!u.engaged,q=u.wA;if(da){const d=-q.hb-3.1+Math.max(0,Math.sin(t*2.6))*.9;x=qx(q,d);z=qz(q,d);ram.rotation.y=qf(q)+PI;}else{const a=u.f;x=u.cx+Math.sin(a)*6.4;z=u.cz+Math.cos(a)*6.4;ram.rotation.y=a;}}ram.visible=!(!u&&phase!=='aufstellung'&&BU.offen.every(Boolean));ram.position.set(x,H(x,z),z);};
  return m;};
const STADTWAND=(function(){
  if(BU)return BU.bild();
  const W=GEL&&GEL.mauer;if(!W)return null;let sd=(W.ep*97+(GEL.saat||1)*31+W.stufe*7)%9973;const zf=()=>{sd=(sd*7919+17)%9973;return sd/9973;},wahl=a=>a[Math.floor(zf()*a.length)%a.length];
  const stil=W.stil||'',jap=stil==='ostasien_jp',sea=stil==='suedost',osa=jap||sea||stil==='ostasien_cn',ind=stil==='indien',afr=stil==='afrika',meso=stil==='meso',andn=stil==='anden',ame=meso||andn,
    holz=W.art==='holz',nz=W.ep>=3&&!stil,ori=!osa&&!ame&&!holz&&(ind||afr||W.art==='orient'||GKL==='wueste'),ant=!stil&&W.ep===0,eck=ant||ori||osa||ame,kalt=GKL==='wald'||GKL==='schnee';
  const REG_=STADTBAU.region({stil:stil||'-',kultur:GEL.kultur,breite:GEL.breite,laenge:GEL.laenge}),KOR=REG_==='korea',CNN=REG_==='chinanord',CNS=REG_==='chinasued';   // Korea, Nord- und Südchina: eigene Häuser (28.12.)
  const CNW=stil==='ostasien_cn'&&W.ep<=1&&!holz&&!KOR;let MB=null;const HANCN=CNW?hanCn():null;
  // Atlas: Zeile 0/1 Fassaden, 2 Dächer, 3 Mauerwerk, Scharten, Tor, Holz
  // Neue Mauer (wehr.js): Mittelalter-Sturm ohne Stil und Holz; ?mauerbild=alt zeigt die alte
  const NEUW=!!(WA&&W.ep===2&&!stil&&!holz&&renderer.capabilities.isWebGL2&&new URLSearchParams(location.search).get('mauerbild')!=='alt');
  const D=256,SK=(()=>{try{return localStorage.getItem('schlachtGrafik')==='niedrig'?1:2;}catch(e){return 2;}})(),cv=document.createElement('canvas');cv.width=cv.height=D*4*SK;const g=cv.getContext('2d');g.scale(SK,SK);const ro=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},rgbA=(v,a)=>`rgba(${v},${v},${v},${a})`;
  const grund=(cx,cy,c)=>{ro(cx,cy,D,D,c);g.save();g.beginPath();g.rect(cx,cy,D,D);g.clip();for(let k=0;k<620;k++){const q=zf()<.5,gr=k<90?16+zf()*34:2+zf()*11;const x=cx+zf()*D,y=cy+zf()*D,fa=q?'58,42,26,':'255,248,230,',al=(k<90?.10:.075)*zf();if(k<90){const u=g.createRadialGradient(x,y,0,x,y,gr);u.addColorStop(0,`rgba(${fa}${al})`);u.addColorStop(1,`rgba(${fa}0)`);g.fillStyle=u;g.fillRect(x-gr,y-gr,gr*2,gr*2);}else{g.fillStyle=`rgba(${fa}${al})`;g.beginPath();g.ellipse(x,y,gr*.55,gr*(.2+zf()*.3),zf()*3,0,TAU);g.fill();}}
    for(let k=0;k<5;k++){const x=cx+zf()*D,y=cy+D*(.5+zf()*.45),q=5+zf()*13;g.fillStyle='rgba(120,92,66,.34)';g.beginPath();for(let a=0;a<9;a++){const w=a/9*TAU,l=q*(.55+zf()*.7);g[a?'lineTo':'moveTo'](x+Math.cos(w)*l*1.3,y+Math.sin(w)*l*.8);}g.fill();}g.restore();   // weiche Flecken und abgeplatzter Putz statt Rechtecke (27.12.)
    const u=g.createLinearGradient(0,cy+D*.72,0,cy+D);u.addColorStop(0,'rgba(50,38,24,0)');u.addColorStop(1,'rgba(50,38,24,.42)');g.fillStyle=u;g.fillRect(cx,cy,D,D);};
  // Quadermauerwerk (24.12. neu): ungleich hohe Lagen, ungleich breite Blöcke, bestoßene Kanten, Körnung, Flecken und schmale Fugen – Bildpunkt für Bildpunkt gerechnet
  const steine=(cx,cy,rh,bl,hell,fug)=>{const n=D*SK,im=g.createImageData(n,n),d=im.data,fr=parseInt(fug.slice(1),16),fc=[fr>>16,fr>>8&255,fr&255].map(v=>v*.86),HS2=[];let su=0;while(su<D-rh*.6){const q=rh*(.78+zf()*.5);HS2.push(q);su+=q;}const fs=D/su,sd0=zf()*90;
    for(let k=0,y0=0;k<HS2.length;k++){const hh=HS2[k]*fs,Y0=Math.round(y0*SK),Y1=k===HS2.length-1?n:Math.round((y0+hh)*SK),Bw=[];let sw=0;while(sw<D-bl*.5){const q=bl*(.6+zf()*.95);Bw.push(q);sw+=q;}const ws=D/sw,off=zf()*bl*SK|0;let x0=0;
      for(let b=0;b<Bw.length;b++){const X0=Math.round(x0*SK),X1=b===Bw.length-1?n:Math.round((x0+Bw[b]*ws)*SK),ton=hell-20+zf()*36,wa=(zf()-.5)*12,al=zf()<.13?-20:0,ver=zf()*50,ab=1+zf()*2.4;
        for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const fx=x/SK,fy=y/SK,n1=vn(fx*.33+ver,fy*.33+sd0),dx=Math.min(x-X0,X1-1-x)/SK,dy=Math.min(y-Y0,Y1-1-y)/SK,ec=dx<ab&&dy<ab?(ab-Math.hypot(ab-dx,ab-dy)):Math.min(dx,dy),e=ec+(n1-.5)*1.5,o=(y*n+(x+off)%n)*4;let q;
          if(e<.38){const f=1.0+.28*vn(fx*.6,fy*.6+9);d[o]=fc[0]*f;d[o+1]=fc[1]*f;d[o+2]=fc[2]*f;d[o+3]=255;continue;}
          q=ton+al+(vn(fx*.055+3+ver*.02,fy*.055+sd0)-.5)*30+(n1-.5)*17+(Math.random()-.5)*13;if(e<2.1){const l=(2.1-e)/1.55;q+=(y-Y0<Y1-1-y?13:-19)*l*(dy<=dx?1:.45);}if(vn(fx*.5+ver,fy*.42+40)>.83)q-=17;   // Löcher und Abplatzungen
          d[o]=q+wa*.4;d[o+1]=q-5;d[o+2]=q-15-wa*.6;d[o+3]=255;}
        x0+=Bw[b]*ws;}
      y0+=hh;}
    g.putImageData(im,cx*SK,cy*SK);};
  const fenster=(x,y,w,h,bo,laden)=>{const pf=()=>{if(bo){g.beginPath();g.arc(x+w/2,y+w/2,w/2,PI,0);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();}else{g.beginPath();g.rect(x,y,w,h);}};
      if(bo){g.fillStyle='rgba(235,225,200,.55)';g.beginPath();g.arc(x+w/2,y+w/2,w/2+3,PI,0);g.fill();ro(x-3,y+w/2,w+6,h-w/2+3,'rgba(235,225,200,.55)');}else ro(x-3,y-3,w+6,h+6,'rgba(228,216,190,.6)');
      pf();g.fillStyle='#1f1a16';g.fill();g.save();pf();g.clip();   // Laibung mit Schatten, Sprossen oder Butzen, oft ein halb offener Laden
      const zu=zf(),L2=laden||['#6a5236','#5d4a33','#66583f','#574434'][(zf()*4)|0],brett=(a,b)=>{ro(a,y,b,h,L2);for(let q=4;q<b;q+=5)ro(a+q,y,1,h,'rgba(20,14,8,.4)');for(const q of[.2,.78])ro(a,y+h*q,b,3,'rgba(24,17,10,.55)');};
      if(nz){for(let q=0;q<=3;q++)ro(x+w*q/3-1,y,2,h,'rgba(206,196,176,.75)');for(let q=1;q<4;q++)ro(x,y+h*q/4-1,w,2,'rgba(206,196,176,.75)');const l=g.createLinearGradient(x,y,x+w,y+h);l.addColorStop(0,'rgba(150,170,185,.34)');l.addColorStop(.5,'rgba(120,140,155,.05)');g.fillStyle=l;g.fillRect(x,y,w,h);}
      else if(W.ep>=1&&!ori&&!holz&&zu<.5){g.strokeStyle='rgba(120,112,92,.6)';g.lineWidth=1.1;for(let q=-h;q<w+h;q+=7){g.beginPath();g.moveTo(x+q,y);g.lineTo(x+q+h,y+h);g.moveTo(x+q+h,y);g.lineTo(x+q,y+h);g.stroke();}ro(x+w/2-1.5,y,3,h,'#4a3826');}
      else if(ori&&zu<.6){for(let q=3;q<w;q+=5)ro(x+q,y,1.6,h,'rgba(120,92,58,.75)');for(let q=3;q<h;q+=6)ro(x,y+q,w,1.4,'rgba(120,92,58,.75)');}
      else if(zu<.86)ro(x+w/2-1.5,y,3,h,'rgba(92,70,46,.9)'),ro(x,y+h*.42,w,3,'rgba(92,70,46,.9)');
      if(zu>.72&&!nz)brett(x,w*(zu>.9?1:.46));const s=g.createLinearGradient(0,y,0,y+h*.5);s.addColorStop(0,'rgba(8,6,4,.75)');s.addColorStop(1,'rgba(8,6,4,0)');g.fillStyle=s;g.fillRect(x,y,w,h*.5);g.restore();
      if(!nz&&!ori&&zf()<.4){for(const a of[x-w*.5-3,x+w+3]){ro(a,y,w*.5,h,L2);for(let q=4;q<w*.5;q+=5)ro(a+q,y,1,h,'rgba(20,14,8,.4)');ro(a,y+h,w*.5,3,'rgba(30,20,12,.4)');}}
      ro(x-4,y+h+2,w+8,4,'rgba(60,46,32,.45)');if(laden&&nz){ro(x-w*.55,y,w*.45,h,laden);ro(x+w*1.1,y,w*.45,h,laden);}},
    tuer=(x,y,w,h,bo)=>{if(bo){g.fillStyle='#2a1e14';g.beginPath();g.arc(x+w/2,y+w/2,w/2,PI,0);g.fill();ro(x,y+w/2,w,h-w/2,'#2a1e14');}else ro(x,y,w,h,'#2d2016');ro(x+3,y+(bo?w/2:3),w-6,h-(bo?w/2:3),'#4a3624');ro(x+w/2-1,y+(bo?w/2:3),2,h,'#2a1e14');};
  const holzwerk=(cx,cy,st,r)=>{g.strokeStyle='#4b3725';g.lineWidth=9;const L=(a,b,c,d)=>{g.beginPath();g.moveTo(cx+a,cy+b);g.lineTo(cx+c,cy+d);g.stroke();};for(const y of[4,st,D-6])L(0,y,D,y);for(let k=0;k<=5;k++)L(k*D/5,0,k*D/5,D);g.lineWidth=7;for(let k=0;k<5;k++)if((k+r)%2===0){L(k*D/5,st,(k+1)*D/5,4);L(k*D/5,D-6,(k+1)*D/5,st);}};
  for(let k=0;k<8;k++){const cx=(k%4)*D,cy=(k>>2)*D,vor=k>3,t=['#d9cdb4','#cfc0a2','#e0d6c0','#c9b795'][k%4];
    if(holz){grund(cx,cy,['#b9a585','#a8926f','#b3a07c','#9d8765'][k%4]);for(let x=0;x<D;x+=26)ro(cx+x,cy,5,D,'rgba(70,50,32,.55)');if(k%2===0)tuer(cx+104,cy+118,50,138);else fenster(cx+100,cy+90,46,40);continue;}
    grund(cx,cy,t);
    if(KOR){ro(cx,cy,D,D,vor?'#e2dccb':'#d9d1bd');for(let i=0;i<=4;i++)ro(cx+i*61,cy,11,D,'#453526');for(const y of[2,74,200])ro(cx,cy+y,D,9,'#453526');   // Hanok: heller Lehmputz zwischen dunklem Holz, Papiertüren, Steinsockel
      for(let i=0;i<4;i++){if(zf()<(vor?.1:.4))continue;const x=cx+i*61+16,y=cy+(i%2?96:112),hh=cy+200-y;ro(x,y,39,hh,'#cdbb93');for(let q=0;q<=4;q++)ro(x+q*9,y,2.5,hh,'#4f3d2a');for(let q=0;q<hh;q+=24)ro(x,y+q,39,2.5,'#4f3d2a');}
      steine(cx,cy+D-46,20,34,150,'#5f574a');continue;}
    if(CNN){steine(cx,cy,15,34,vor?150:162,'#6a5a43');g.fillStyle='rgba(176,140,90,.22)';g.fillRect(cx,cy,D,D);   // Nordchina: Lehmziegel, kleine Gitterfenster
      for(let i=0;i<3;i++){const x=cx+22+i*82;if(i===k%3){tuer(x,cy+138,44,D-138);continue;}ro(x,cy+132,48,52,'#4a3526');ro(x+4,cy+136,40,44,'#c9bb98');for(let q=1;q<5;q++){ro(x+4+q*8,cy+136,2,44,'#4a3526');ro(x+4,cy+136+q*9,40,2,'#4a3526');}}continue;}
    if(CNS){ro(cx,cy,D,D,['#e8e4d8','#dfdbd0','#e4e0d6','#d8d3c6'][k%4]);for(let i=0;i<26;i++)ro(cx+zf()*D,cy+zf()*70,2+zf()*4,30+zf()*120,'rgba(70,74,70,.07)');ro(cx,cy+D-34,D,34,'rgba(96,100,92,.45)');ro(cx,cy,D,13,'#33363a');   // Südchina: weiße Wände, wenige kleine Fenster
      for(let i=0;i<3;i++){const x=cx+30+i*80;if(i===k%3){ro(x-8,cy+120,56,D-120,'#8b8880');tuer(x,cy+132,40,D-132);}else{ro(x+8,cy+66,26,30,'#24262a');ro(x+4,cy+60,34,6,'#3a3d42');}}continue;}
    if(osa){for(let i=0;i<=4;i++)ro(cx+i*61,cy,10,D,vor?'#6d3226':'#4d3b2c');for(const y of[4,96,132,246])ro(cx,cy+y,D,8,vor?'#6d3226':'#4d3b2c');   // Ständerbau: Pfosten, Gitterfenster, Schiebetüren
      for(let r=0;r<2;r++)for(let i=0;i<4;i++){if(zf()<(vor?.05:.3))continue;const x=cx+i*61+14,y=cy+(r?146:20),hh=r?(i===k%4?98:52):60;ro(x,y,43,hh,vor||zf()<.4?'#d8ccb0':'#2a221b');for(let q=0;q<5;q++)ro(x+q*10,y,2.5,hh,'#5a4632');for(let q=0;q<hh;q+=13)ro(x,y+q,43,2.5,'#5a4632');}continue;}
    if(ame){if(andn){steine(cx,cy,34,46,172,'#7d7466');for(let i=0;i<4;i++)if(i===k%4||zf()<.5){const x=cx+12+i*62,q=i===k%4,y=cy+(q?130:150);g.fillStyle='#1d1712';g.beginPath();g.moveTo(x+6,y);g.lineTo(x+30,y);g.lineTo(x+37,cy+(q?D:196));g.lineTo(x,cy+(q?D:196));g.fill();ro(x,y-9,38,9,'rgba(225,215,190,.5)');}}
      else{ro(cx,cy+D*.78,D,D*.22,'rgba(134,58,42,.72)');ro(cx,cy+22,D,12,'rgba(134,58,42,.6)');if(vor)for(let i=0;i<8;i++){ro(cx+6+i*32,cy+42,20,20,'rgba(134,58,42,.55)');ro(cx+11+i*32,cy+47,10,10,'#e6dcc4');}for(let i=0;i<3;i++)if(i===k%3||zf()<.4){ro(cx+26+i*78,cy+118,44,D-118,'#e8dec6');ro(cx+32+i*78,cy+124,32,D-124,'#1e1711');}}continue;}
    if(afr){for(let i=0;i<8;i++)for(const y of[34,112])ro(cx+10+i*32,cy+y,7,13,'#4a3626');for(let i=0;i<4;i++)if(zf()<.55)fenster(cx+26+i*62,cy+62,15,24);tuer(cx+30+(k%3)*76,cy+164,40,92,true);if(vor)for(let i=0;i<=6;i++)ro(cx+i*41,cy,12,D,'rgba(255,236,200,.16)');continue;}
    if(ori){for(let i=0;i<3;i++)for(let r=0;r<2;r++)if(!(r===1&&i===k%3)&&zf()<.8)fenster(cx+30+i*80,cy+34+r*104,vor?34:24,vor?58:40,vor||k%2===0);tuer(cx+30+(k%3)*80-6,cy+158,48,98,true);ro(cx,cy+4,D,7,'rgba(120,92,60,.4)');for(let i=0;i<9;i++)ro(cx+10+i*28,cy+16,7,7,'#5a4430');}
    else if(ant){if(vor){for(let i=0;i<6;i++){ro(cx+10+i*44,cy+30,18,D-46,'#ece2cb');ro(cx+24+i*44,cy+30,5,D-46,'rgba(70,56,40,.4)');ro(cx+4+i*44,cy+24,30,10,'#efe6d2');if(i<5)ro(cx+30+i*44,cy+44,22,D-60,'#4a3a2c');}ro(cx,cy+8,D,14,'#e4d8be');}
      else{ro(cx,cy+D*.68,D,D*.32,'rgba(142,62,44,.62)');for(let i=0;i<4;i++)if(zf()<.85)fenster(cx+22+i*62,cy+46,26,30);for(let i=0;i<4;i++)i===k?tuer(cx+16+i*62,cy+140,40,116):zf()<.45&&fenster(cx+24+i*62,cy+146,20,24);}}
    else if(nz){const n=vor?5:4,w=D/n;for(let r=0;r<3;r++){for(let i=0;i<n;i++){if(r===2&&i===(k%n)){tuer(cx+i*w+w*.2,cy+180,w*.6,76,vor);continue;}fenster(cx+i*w+w*.28,cy+20+r*82,w*.44,44,vor&&r===2,!vor&&k%2?['#5c6a5a','#6a5444'][k>>1&1]:null);}ro(cx,cy+r*82+76,D,5,'rgba(110,92,68,.45)');}if(vor){for(let i=0;i<=n;i++)ro(cx+i*w-4,cy,8,D,'rgba(245,238,220,.55)');ro(cx,cy,D,9,'#e9dfc8');}}
    else{if(k%4!==2){holzwerk(cx,cy,126,k);}else{steine(cx,cy+150,18,34,176,'#8d806a');}
      for(let i=0;i<4;i++)if(zf()<.85)fenster(cx+22+i*62,cy+40,24,42,k===2||k===6);for(let i=0;i<4;i++)i===(k%4)?tuer(cx+14+i*62,cy+160,40,96,k%3===0):zf()<.6&&fenster(cx+22+i*62,cy+162,24,34);}}
  for(let k=0;k<4;k++){const cx=k*D,cy=2*D;   // Dächer: Mönch und Nonne, Biberschwanz, Schiefer/Schindel, Reet
    if(k===3||holz){ro(cx,cy,D,D,'#a89a78');for(let i=0;i<2600;i++){const x=zf()*D,y=zf()*D;ro(cx+x,cy+y,1.6,8+zf()*20,zf()<.55?'rgba(60,46,28,.28)':'rgba(230,214,170,.24)');}for(let y=60;y<D;y+=66)ro(cx,cy+y,D,5,'rgba(60,46,28,.28)');continue;}
    // Dachziegel (24.12. neu): kleine Reihen mit Schlagschatten der oberen Lage, gewölbte Hohlziegel, Farbe je Ziegel, Moos und Ruß
    {const n=D*SK,im=g.createImageData(n,n),d=im.data,NR=[17,20,22][k],NB=[19,18,14][k],ton=[];for(let q=0;q<NR*NB*2;q++)ton.push(zf());
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fy=y/n*NR,R=fy|0,ry=fy-R,vs=k&&R%2?.5:0,fx=(x/n*NB+vs)%NB,Q=fx|0,rx=fx-Q,t=ton[R*NB+Q],o=(y*n+x)*4,fl=vn(x/n*7+k*9,y/n*7+3),kn=vn(x/SK*.45,y/SK*.45);
        let q=182+(t-.5)*(t>.93||t<.06?78:44)+(fl-.5)*34+(kn-.5)*20+(Math.random()-.5)*10;const wo=k===0?Math.sin(rx*PI):1;q*=k===0?.72+.33*wo:rx<.07||rx>.95?.82:1;
        const kante=k===0?.16+.10*wo:.15+.05*Math.sin(rx*PI)+(t-.5)*.07;q*=ry<kante?.66+.28*ry/kante:ry>.88?1.06:1;const mo=Math.max(0,fl-.62)*1.5*(.5+kn);
        d[o]=q*(1-mo*.35);d[o+1]=(q-4)*(1-mo*.12);d[o+2]=(q-9)*(1-mo*.5);d[o+3]=255;}
      g.putImageData(im,cx*SK,cy*SK);}
    for(let i=0;i<26;i++)ro(cx+zf()*D,cy+zf()*D,8+zf()*30,6+zf()*20,zf()<.5?'rgba(60,66,40,.13)':'rgba(40,30,24,.13)');}
  {const cy=3*D;for(const x of[0,D])if(afr){grund(x,cy,'#d6cbb8');for(let i=0;i<9;i++)ro(x,cy+zf()*D,D,2,'rgba(90,66,42,.16)');}else steine(x,cy,16,30,190,'#94866e');for(const x of[60,186]){ro(D+x-14,cy+84,36,70,'rgba(230,220,196,.35)');ro(D+x+(NEUW?3:0),cy+90,NEUW?3:8,58,'#15110d');if(W.ep===2&&!stil&&!ori&&!NEUW)ro(D+x-10,cy+114,28,7,'#15110d');/* keine aufgemalten Kreuze mehr */}
    for(let i=0;i<30;i++){const x=zf()*D*2,q=30+zf()*90;const u=g.createLinearGradient(0,cy,0,cy+q);u.addColorStop(0,'rgba(48,42,30,.34)');u.addColorStop(1,'rgba(48,42,30,0)');g.fillStyle=u;g.fillRect(x,cy,4+zf()*13,q);}
    ro(2*D,cy,D,D,'#4a3624');for(let x=0;x<D;x+=25){ro(2*D+x,cy,22,D,`rgb(${88+zf()*26|0},${66+zf()*18|0},44)`);}for(const y of[36,120,206]){ro(2*D,cy+y,D,14,'#2b2622');for(let x=12;x<D;x+=25)ro(2*D+x-3,cy+y+4,6,6,'#6d655a');}ro(2*D+D/2-2,cy,4,D,'#17110c');
    for(let x=0;x<D;x+=21){const v=120+zf()*46|0;ro(3*D+x,cy,19.5,D,`rgb(${v},${v-22},${v-46})`);ro(3*D+x+15,cy,4.5,D,'rgba(30,20,12,.4)');for(let i=0;i<5;i++)ro(3*D+x+zf()*14,cy+zf()*D,2,20+zf()*50,'rgba(40,28,16,.3)');}for(const y of[50,190])ro(3*D,cy+y,D,8,'rgba(50,36,24,.6)');}
  if(CNW)HANCN.atlas(g,D,SK,zf,vn);
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
  // Relief aus demselben Bild (26.12.): Fugen, Ziegelreihen, Fenster und Balken liegen tiefer oder höher; Rauheit steckt im vierten Kanal
  const relief=(()=>{const N=Math.min(cv.width,1536),c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.drawImage(cv,0,0,N,N);const im=x.getImageData(0,0,N,N),d=im.data,h=new Float32Array(N*N);for(let i=0;i<N*N;i++)h[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
    for(let y=0;y<N;y++){const yo=(y?y-1:0)*N,yu=(y<N-1?y+1:y)*N,o=y*N;for(let q=0;q<N;q++){const l=q?q-1:0,r_=q<N-1?q+1:q,dx=Math.max(-.32,Math.min(.32,h[o+r_]-h[o+l])),dy=Math.max(-.32,Math.min(.32,h[yu+q]-h[yo+q])),i=(o+q)*4,k=1/Math.sqrt(1+(dx*dx+dy*dy)*9);d[i]=127.5-dx*3*k*127.5;d[i+1]=127.5+dy*3*k*127.5;d[i+2]=127.5+k*127.5;d[i+3]=255;}}
    x.putImageData(im,0,0);const t2=new THREE.CanvasTexture(c);t2.anisotropy=4;t2.minFilter=THREE.LinearMipmapLinearFilter;TEXS.push(t2);return t2;})();
  // --- Bausteine
  const matt=c=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map((v,i)=>(l+(v-l)*.82)*[.90,.84,.77][i]);};   // gedeckt und rau, aber warm statt grau (23.12.)
  const P=[],Nn=[],Cc=[],Uv=[],dz=W.seite===0?-1:1,lz=x=>RI?RI.cz:WA?wandZ(0):dz*(FELD_Z+30+x*x/1500),lin=(a,b,c)=>[a,b,c].map(v=>Math.pow(v/255,2.2)),vA=new THREE.Vector3(),vB=new THREE.Vector3(),vN=new THREE.Vector3();
  const ORT={x:0,y:0,z:0,c:1,s:0,k:1},ort=(x,y,z,ry)=>{ORT.k=1;ORT.x=x;ORT.y=y;ORT.z=z;ORT.c=Math.cos(ry);ORT.s=Math.sin(ry);},w=(p)=>{const k=ORT.k;return[ORT.x+(p[0]*ORT.c+p[2]*ORT.s)*k,ORT.y+p[1]*k,ORT.z+(p[2]*ORT.c-p[0]*ORT.s)*k];};
  // Viereck a (unten links) b (unten rechts) c (oben rechts) d (oben links) in Bauteil-Koordinaten; Zelle, Ausschnitt [u0,v0,u1,v1]
  const vier=(a,b,c,d,zelle,col,uv,k)=>{if(zelle===16){zelle=12;const e=.30+zf()*.03,g_=.28+zf()*.03;uv=[e,g_,e+.005,g_+.005];}const A=w(a),B=w(b),C=w(c),E=w(d);vA.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);vB.set(E[0]-A[0],E[1]-A[1],E[2]-A[2]);if(vB.lengthSq()<1e-6)vB.set(C[0]-A[0],C[1]-A[1],C[2]-A[2]);vN.crossVectors(vA,vB).normalize();const M0=matt(col);
    const zx=zelle%4,zy=zelle>>2,e=.012,u0=(zx+e+(uv?uv[0]:0)*(1-2*e))/4,u1=(zx+e+(uv?uv[2]:1)*(1-2*e))/4,v0=1-(zy+1-e-(uv?uv[1]:0)*(1-2*e))/4,v1=1-(zy+1-e-(uv?uv[3]:1)*(1-2*e))/4;k=k||1;
    for(const[p,u,v]of[[A,u0,v0],[B,u1,v0],[C,u1,v1],[A,u0,v0],[C,u1,v1],[E,u0,v1]]){P.push(p[0],p[1],p[2]);Nn.push(vN.x,vN.y,vN.z);Uv.push(u,v);const g_=Math.max(0,Math.min(1,(p[1]-ORT.y+.2)/4.5)),f_=Math.abs(vN.y)<.7?k*(.60+.42*Math.sqrt(g_)):k;Cc.push(M0[0]*f_,M0[1]*f_*(1-.03*(1-g_)),M0[2]*f_*(1-.07*(1-g_)));}};   // Verschattung (26.12.): Wände werden zum Boden hin dunkler und wärmer
  // Quader um die Mitte: b breit (x), t tief (z), von y0 bis y1; vorn/hinten Zelle zv, Seiten zs, oben zo (null = offen); kachel: Meter je Bildbreite
  const quader=(mx,y0,mz,b,y1,t,zv,zs,zo,col,kachel,obencol)=>{const x0=mx-b/2,x1=mx+b/2,z0=mz-t/2,z1=mz+t/2,S=(a,q,l,ze)=>{const n=kachel?Math.max(1,Math.round(l/kachel)):1,ny=kachel?Math.max(1,Math.round((y1-y0)/kachel)):1;for(let i=0;i<n;i++)for(let j=0;j<ny;j++){const f0=i/n,f1=(i+1)/n,h0=y0+(y1-y0)*j/ny,h1=y0+(y1-y0)*(j+1)/ny,m=(p,f)=>a[p]+(q[p]-a[p])*f;vier([m(0,f0),h0,m(1,f0)],[m(0,f1),h0,m(1,f1)],[m(0,f1),h1,m(1,f1)],[m(0,f0),h1,m(1,f0)],ze,col);}};
    S([x0,z1],[x1,z1],b,zv);S([x1,z0],[x0,z0],b,zv);S([x1,z1],[x1,z0],t,zs);S([x0,z0],[x0,z1],t,zs);if(zo!=null)vier([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],zo,obencol||col,null,.92);};
  const satteldach=(mx,y,mz,b,t,h,zd,col,zg,cg,ue)=>{ue=ue==null?.5:ue;const x0=mx-b/2-ue,x1=mx+b/2+ue,z0=mz-t/2-ue,z1=mz+t/2+ue,ya=y-ue*h/(t/2)*.8;vier([x0,ya,z1],[x1,ya,z1],[x1,y+h,mz],[x0,y+h,mz],zd,col);vier([x1,ya,z0],[x0,ya,z0],[x0,y+h,mz],[x1,y+h,mz],zd,col,null,.94);
    for(const[xx,s]of[[mx+b/2,1],[mx-b/2,-1]])vier([xx,y,mz+s*t/2],[xx,y,mz-s*t/2],[xx,y+h*.98,mz],[xx,y+h*.98,mz],zg,cg,[.36,.62,.64,.78]);};
  const walmdach=(mx,y,mz,b,t,h,zd,col,ue)=>{ue=ue==null?.5:ue;const x0=mx-b/2-ue,x1=mx+b/2+ue,z0=mz-t/2-ue,z1=mz+t/2+ue,f=Math.max(0,(b-t)/2),a0=mx-f,a1=mx+f;vier([x0,y-.2,z1],[x1,y-.2,z1],[a1,y+h,mz],[a0,y+h,mz],zd,col);vier([x1,y-.2,z0],[x0,y-.2,z0],[a0,y+h,mz],[a1,y+h,mz],zd,col,null,.94);vier([x1,y-.2,z1],[x1,y-.2,z0],[a1,y+h,mz],[a1,y+h,mz],zd,col);vier([x0,y-.2,z0],[x0,y-.2,z1],[a0,y+h,mz],[a0,y+h,mz],zd,col);};
  const schweif=(mx,y,mz,b,t,hh,zd,col,ue,lift)=>{ue=ue==null?1.1:ue;lift=lift==null?.45:lift;const f=Math.max(.3,(b-t)/2),R=[[b/2+ue,t/2+ue,y-.35],[b/2*.72+f*.12,t/2*.62,y+hh*.36],[f,.12,y+hh]];   // ostasiatisches Dach: unten flach, oben steil, Ecken angehoben
    for(let j=0;j<2;j++){const[a,c,u]=R[j],[a2,c2,u2]=R[j+1],e=j?0:lift,S=(p,q,m,P2,Q2,k)=>{const M2=[(P2[0]+Q2[0])/2,P2[1],(P2[2]+Q2[2])/2];vier(p,m,M2,P2,zd,col,[0,0,.5,.6],k);vier(m,q,Q2,M2,zd,col,[.5,0,1,.6],k);};
      S([mx-a,u+e,mz+c],[mx+a,u+e,mz+c],[mx,u,mz+c],[mx-a2,u2,mz+c2],[mx+a2,u2,mz+c2],1);S([mx+a,u+e,mz-c],[mx-a,u+e,mz-c],[mx,u,mz-c],[mx+a2,u2,mz-c2],[mx-a2,u2,mz-c2],.9);S([mx+a,u+e,mz+c],[mx+a,u+e,mz-c],[mx+a,u,mz],[mx+a2,u2,mz+c2],[mx+a2,u2,mz-c2],.95);S([mx-a,u+e,mz-c],[mx-a,u+e,mz+c],[mx-a,u,mz],[mx-a2,u2,mz-c2],[mx-a2,u2,mz+c2],.95);}},
    halle=(mx,y,mz,b,t,n,hh,zv,cw,cd)=>{for(let k=0;k<n;k++){const q=1-k*.2,bb=b*q,tt=t*q,y0=y+k*(hh+1.5);quader(mx,y0-(k?1.2:0),mz,bb,y0+hh,tt,zv,zv,null,cw,Math.max(5,hh*1.7));if(k<n-1)schweif(mx,y0+hh,mz,bb,tt,2.6,8,cd,1.4,.4);else schweif(mx,y0+hh,mz,bb,tt,Math.min(tt*.55,5),8,cd,1.5,.6);}};
  const rundum=(mx,mz,n,ring,zelle,col,kachel)=>{if(kachel&&zelle===12){const R2=[ring[0]];for(let j=1;j<ring.length;j++){const[a0,b0]=ring[j-1],[a1,b1]=ring[j],m=Math.max(1,Math.round(Math.hypot(b1-b0,a1-a0)/(TAU*Math.max(1,(a0+a1)/2)/kachel)));for(let q=1;q<=m;q++)R2.push([a0+(a1-a0)*q/m,b0+(b1-b0)*q/m]);}ring=R2;}for(let j=0;j<ring.length-1;j++){const[r0,y0]=ring[j],[r1,y1]=ring[j+1];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,u=kachel?[i/n*kachel%1,0,i/n*kachel%1+1/n*kachel,1]:null;vier([mx+Math.sin(a)*r0,y0,mz+Math.cos(a)*r0],[mx+Math.sin(b)*r0,y0,mz+Math.cos(b)*r0],[mx+Math.sin(b)*r1,y1,mz+Math.cos(b)*r1],[mx+Math.sin(a)*r1,y1,mz+Math.cos(a)*r1],zelle,col,u&&u[2]>1?[0,0,1/n*kachel,1]:u);}}};
  /* Stadtbäume aus mehreren unregelmäßigen Laubballen statt glatter Kegel; Zypressen schlank und gezackt (nach PALM bleibt die Palme) */
  const ballen=(mx,my,mz,r,hy,col)=>{const n=7,R=[];for(let j=0;j<=4;j++){const a=j/4*Math.PI;R.push(Array.from({length:n},()=>Math.sin(a)*r*(.72+zf()*.55)));}
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){const P_=(jj,ii)=>{const a=(ii%n)/n*TAU+jj*.4,y=my-Math.cos(jj/4*Math.PI)*hy;return[mx+Math.sin(a)*R[jj][ii%n],y,mz+Math.cos(a)*R[jj][ii%n]];};
      const k=.55+j*.19+zf()*.14;vier(P_(j,i),P_(j,i+1),P_(j+1,i+1),P_(j+1,i),11,col.map(v=>v*k),[zf()*.5,zf()*.5,zf()*.5+.45,zf()*.5+.45]);}};
  const baum=zypresse=>{rundum(0,0,5,[[.42,-2],[.26,3.2]],15,lin(120,96,70));
    if(zypresse){const c=lin(58,74,46);for(let j=0;j<5;j++)ballen((zf()-.5)*.35,2.6+j*1.75,(zf()-.5)*.35,1.35-j*.2,1.5,c);}
    else{const c=wahl([lin(80,96,52),lin(96,108,58),lin(68,86,46),lin(108,112,64)]),q=1.5+zf()*.9;ballen(0,4.6,0,q*1.2,q,c);for(let j=0;j<4;j++){const a=j*1.7+zf();ballen(Math.sin(a)*q,4.2+zf()*2.2,Math.cos(a)*q,q*.72,q*.66,c);}}};
  const zinnen=(x0,x1,y,mz,col)=>{if(MB){MB.wehr(x0,x1,y,mz);return;}const n=Math.max(2,Math.round((x1-x0)/2.3)),s=(x1-x0)/n;for(let k=0;k<n;k++)quader(x0+(k+.5)*s,y,mz,s*.58,y+1.15,.75,12,12,12,col);};
  // --- Farben
  const FEU=[.96,1.02,1],stein=CNW?lin(182,152,112):osa?(jap?lin(168,162,150):lin(166,158,146)):meso?lin(250,240,214):andn?lin(226,214,192):afr?lin(206,164,116):ind?lin(204,150,112):ori?lin(214,184,138):kalt?lin(166,158,146):ant?lin(206,190,160):lin(184,170,146),holzf=lin(150,122,90),putz=(jap?[[232,226,212],[214,204,184],[186,164,134],[222,214,196]]:osa?[[218,206,182],[196,176,146],[206,188,160],[178,150,120]]:meso?[[250,242,222],[240,224,194],[232,206,168],[252,246,230]]:andn?[[244,230,200],[226,210,182],[250,226,182],[234,218,192]]:afr?[[210,166,118],[196,150,104],[218,178,130],[184,140,98]]:ind?[[222,196,160],[210,164,126],[228,212,184],[204,178,142]]:ori?[[226,200,156],[212,184,140],[232,212,176],[200,172,130]]:ant?[[226,206,170],[214,186,146],[234,220,192],[206,170,132]]:nz?[[214,202,176],[206,186,150],[198,190,176],[216,198,164],[188,164,140]]:[[214,200,172],[198,180,150],[222,212,190],[186,166,138]]).map(c=>lin(...c)),
    dach=(jap?[[146,152,160],[160,163,166],[136,142,152]]:sea?[[190,128,92],[170,122,94],[200,150,108]]:osa?[[164,163,158],[176,170,160],[152,156,158],[182,166,146]]:ame?[[250,226,172],[236,210,156],[224,204,160]]:holz?[[168,150,112],[150,134,100]]:ori?[[196,168,124]]:ant?[[178,106,76],[164,96,70],[188,120,88]]:kalt?[[132,100,84],[112,104,102],[140,78,60],[104,92,82]]:nz?[[150,86,66],[128,80,66],[112,112,118],[160,98,74]]:[[166,96,70],[146,86,66],[126,92,72],[118,110,104]]).map((c,i,A)=>lin(...c)).reduce((A,c,i,B)=>i<B.length-1?B:B.concat(B,B,B).slice(0,Math.max(4,B.length)),[]),/* mindestens vier Farben: Tempel und Palast greifen fest auf 0–2 zu, im Orient gab es nur eine (Absturz bis v382) */zDach=()=>holz?11:ant?8:kalt?10:wahl([8,9,9,10]),schiefer=lin(98,102,108),kupfer=lin(112,142,128),gruen=lin(96,104,62);
  if(KOR||CNN||CNS){const set=(A,L)=>{A.length=0;for(const c of L)A.push(lin(...c));};
    set(putz,KOR?[[232,226,210],[222,214,196],[236,232,220],[214,204,184]]:CNN?[[214,190,150],[198,174,136],[206,184,150],[186,166,134]]:[[244,242,234],[234,232,224],[240,236,226],[224,222,214]]);
    set(dach,KOR?[[140,144,148],[128,132,136],[150,152,154],[120,122,124]]:CNN?[[156,150,138],[142,138,128],[166,158,144],[134,130,122]]:[[86,90,96],[74,78,86],[96,98,102],[80,82,88]]);}
  const boden=(x)=>RI?H(RI.cx,RI.cz):H(Math.max(-FELD_X,Math.min(FELD_X,x)),WA?wandZ(3):dz*FELD_Z),HV=-dz;   // HV: Richtung zum Feld (lokale z-Achse der Fassaden zeigt zum Feld)
  const vorn=HV>0?0:PI;   // Drehung, mit der lokales +z zum Schlachtfeld schaut
  // --- Mauer
  if(CNW)MB=HANCN.mauerbau({vier,quader,holzf,stein});
  const FE=W.fest||{},h=(nz?5.4:holz?4.8:7)+W.stufe*.9+(FE.wall==='hoch'?1.8:0),seg=17,scha=Math.max(0,Math.min(1,+W.schaden||0)),BR=new Map(),FEUER=[],HAEUS=[];   // schaden 0–1 nach Dauer der Belagerung: Breschen, rußige Mauern, brennende Häuser
  if(scha>.15&&!WA)for(let k=0;k<1+Math.round(scha*3);k++){const i=(zf()<.5?-1:1)*(2+(zf()*8|0));BR.set(i,.25+zf()*.35);}
  const zieg=W.ep>=4?lin(172,132,104):lin(186,164,134),band=lin(204,196,174),erde=lin(142,126,90);
  const rohr=(x,y,z)=>{const c=lin(62,60,56);for(let k=0;k<6;k++){const a=k/6*TAU,b=(k+1)/6*TAU,r0=.3,r1=.2;vier([x+Math.cos(a)*r0,y+Math.sin(a)*r0,z-1.3],[x+Math.cos(b)*r0,y+Math.sin(b)*r0,z-1.3],[x+Math.cos(b)*r1,y+Math.sin(b)*r1+.08,z+1.9],[x+Math.cos(a)*r1,y+Math.sin(a)*r1+.08,z+1.9],12,c);}for(const u of[-1,1])quader(x+u*.55,y-.65,z-.5,.16,y+.35,1.5,15,15,15,holzf);};
  const ortRel=(x,z,r)=>{const c=Math.cos(r),q=Math.sin(r),X=ORT.x+x*ORT.c+z*ORT.s,Z=ORT.z-x*ORT.s+z*ORT.c,C1=ORT.c*c-ORT.s*q,S1=ORT.s*c+ORT.c*q;ORT.x=X;ORT.z=Z;ORT.c=C1;ORT.s=S1;};
  const korb=(x,z,y,r,hh)=>{rundum(x,z,9,[[r,y-.4],[r*1.06,y+hh*.5],[r*.96,y+hh]],15,lin(250,222,170),1);rundum(x,z,9,[[r*.96,y+hh],[r*.6,y+hh+.22],[0,y+hh+.28]],16,erde,1);};   // Schanzkorb
  const bastion=(u,P_)=>{const mx=P_?P_[0]:u*78,mz=P_?P_[1]:wandZ(0),y0_=P_?H(mx,mz):boden(mx),yB=Math.min(y0_,P_?H(P_[2],P_[3]):H(mx,wandZ(-20))),HB=h+.3+y0_-yB;ort(mx,yB,mz,P_?P_[4]:vorn);const F=[[-15,-3],[-13.6,15],[0,27],[13.6,15],[15,-3]],inn=(p,t)=>[p[0]*(1-t*.075),p[1]-t*(p[1]>0?1.9:0)];
    for(let k=0;k<4;k++){const a=F[k],b=F[k+1],o=p=>[p[0]*1.045,p[1]+(p[1]>0?1:0)],a0=o(a),b0=o(b),n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6)),m_=(p,q_,t)=>[p[0]+(q_[0]-p[0])*t,p[1]+(q_[1]-p[1])*t];
      for(let j=0;j<n;j++){const p0=m_(a0,b0,j/n),p1=m_(a0,b0,(j+1)/n),q0=m_(a,b,j/n),q1=m_(a,b,(j+1)/n);vier([p0[0],-3,p0[1]],[p1[0],-3,p1[1]],[q1[0],HB-.5,q1[1]],[q0[0],HB-.5,q0[1]],12,zieg.map(v=>v*(.94+zf()*.1)),null);
        vier([q0[0]*1.012,HB-.55,q0[1]+.14],[q1[0]*1.012,HB-.55,q1[1]+.14],[q1[0]*1.012,HB-.1,q1[1]+.14],[q0[0]*1.012,HB-.1,q0[1]+.14],12,band);
        const i0=inn(q0,1),i1=inn(q1,1),k0=inn(q0,2.2),k1=inn(q1,2.2),sp=j>0&&j<n-1||n===2;vier([q0[0],HB-.1,q0[1]],[q1[0],HB-.1,q1[1]],[i1[0],HB+1.5,i1[1]],[i0[0],HB+1.5,i0[1]],16,erde.map(v=>v*(.95+zf()*.1)));vier([i0[0],HB+1.5,i0[1]],[i1[0],HB+1.5,i1[1]],[k1[0],HB+1.3,k1[1]],[k0[0],HB+1.3,k0[1]],11,gruen);vier([k1[0],HB-.2,k1[1]],[k0[0],HB-.2,k0[1]],[k0[0],HB+1.3,k0[1]],[k1[0],HB+1.3,k1[1]],15,holzf);}}
    for(let k=0;k<4;k++){const a=inn(F[k],2),b=inn(F[k+1],2);vier([a[0],HB-.15,a[1]],[b[0],HB-.15,b[1]],[0,HB-.15,2],[0,HB-.15,2],11,lin(150,134,98));}
    for(const[x_,z_,r_]of[[-7.4,16.6,-.72],[7.4,16.6,.72],[-3.6,20,-.72],[3.6,20,.72],[-12.6,6,-1.5],[12.6,6,1.5]]){const O=Object.assign({},ORT);ortRel(x_,z_,r_);rohr(0,HB+1.05,.4);Object.assign(ORT,O);}
    rundum(0,25.4,8,[[.2,HB-2.4],[1.15,HB-.3],[1.15,HB+2.5],[1.4,HB+2.55],[0,HB+4]],12,band,1);};
  const truemmer=(b,zt)=>{for(let k=0;k<16;k++){const q=.6+zf()*1.5,x=(zf()-.5)*b,z=zt+(zf()-.2)*5;quader(x,-.6,z,q,q*.55*(1.3-Math.abs(x)/b),q*(.7+zf()*.5),12,12,12,stein.map(v=>v*(.6+zf()*.35)));}};
  // Belagerungsschanzen der Angreifer: zwei Batterien mit Schanzkörben, dazu Laufgräben im Zickzack zur Festung
  const oben_=(a,b,c,d,z,col)=>(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])>0?vier(a,b,c,d,z,col):vier(d,c,b,a,z,col);
  const schanzen=()=>{for(const b of WA.BT){const u=Math.sign(b.x),z0=wandZ(b.d),y0=H(b.x,z0);ort(b.x,y0,z0,vorn+PI);   // lokales +z zeigt zur Mauer
      const by=(x,z)=>H(b.x-dz*-x*0,z0)-y0;for(let k=0;k<11;k++){const x=(k-5)*1.75;if(k===2||k===5||k===8)continue;korb(x,6.2,0,.84,1.35);if(k!==1&&k!==4&&k!==7)korb(x+.87,7.3,0,.8,1.3);}
      for(const[p,q_]of[[-9.7,-6.1],[-4.4,-.9],[.9,4.4],[6.1,9.7]]){vier([p,-.5,10.6],[q_,-.5,10.6],[q_,1.0,7.7],[p,1.0,7.7],16,erde);vier([p,1.0,7.7],[q_,1.0,7.7],[q_,1.05,6.6],[p,1.05,6.6],16,erde);}
      for(const e of[-1,1]){for(let k=0;k<5;k++)korb(e*9.9,4.6-k*1.75,0,.82,1.3-k*.08);vier([e*12.6,-.5,e>0?7:-4.5],[e*12.6,-.5,e>0?-4.5:7],[e*10.6,1,e>0?-4:6.4],[e*10.6,1,e>0?6.4:-4],16,erde);}
      for(let k=0;k<3;k++)for(let j=0;j<4-k;j++)rundum(-8+j*.52+k*.26,-4.4,7,[[0,.02+k*.42],[.24,.12+k*.42],[.24,.34+k*.42],[0,.46+k*.42]],12,lin(70,68,66),1);
      for(let k=0;k<5;k++)rundum(6.4+k%3*.95,-4.6-(k/3|0)*.95,8,[[.36,-.1],[.42,.5],[.36,1.05],[0,1.06]],15,lin(170,136,92),1);
      ort(0,0,0,0);const L=[[u*(Math.abs(b.x)-13),b.d+2],[u*66,b.d+16],[u*96,b.d+30],[u*60,b.d+44]],boden2=lin(112,94,68);let kn=0;
      for(let s_=0;s_<3;s_++){const A=L[s_],B_=L[s_+1],zz=Math.hypot(B_[0]-A[0],B_[1]-A[1]),n=Math.round(zz/1.7),tx=(B_[0]-A[0])/zz,td=(B_[1]-A[1])/zz,nx=-td,nd=tx,vz=nd>0?1:-1,PR=[[-2.5,-.08],[-1.7,.72],[-1.0,.66],[-.6,.05],[.7,.05],[1.0,.30],[1.7,.34],[2.4,-.08]].map(p=>[p[0]*-vz,p[1]]);   // hoher Erdwurf zur Festung, flacher nach hinten
        for(let k=0;k<n;k++){const P2=(t,q)=>{const x=A[0]+tx*t+nx*q[0],d=A[1]+td*t+nd*q[0],z=wandZ(d);return[x,H(x,z)+q[1],z];},t0=k/n*zz-(k?0:.8),t1=(k+1)/n*zz+(k<n-1?0:.8);for(let j=0;j<PR.length-1;j++)oben_(P2(t0,PR[j]),P2(t1,PR[j]),P2(t1,PR[j+1]),P2(t0,PR[j+1]),16,(j===3||j===2||j===4?boden2:erde).map(v=>v*(.9+zf()*.16)));
          if(k%1===0){const p=P2((t0+t1)/2,[1.25*vz,0]);korb(p[0],p[2],p[1],.66,1.12);kn++;}}}
    }};
  const HU_=(L,z0,m)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){const pt=(a,b)=>{const x=-L/2+a/8*L,z=z0[0]+b/8*(z0[1]-z0[0]);return[x,m(x,z),z];};oben_(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),16,(nz?erde:stein.map(v=>v*.7)).map(v=>v*(.82+zf()*.3)));}};   // Schuttkegel als geschlossener Hügel
  const BRF=Array.from({length:12},()=>new THREE.Vector4(0,-999,0,1e6));
  let TEILE={};const ZT={};   // ZT: dasselbe für die Zitadelle (beim Wechsel in die zweite Phase getauscht)
  // Sturm: Eckpunktbereiche je Abschnitt (heil, Trümmer, Torflügel)
  // Neue Mauer (27.12.): Mittelalter-Sturm aus Bauteilen (wehr.js), sonst und mit ?mauerbild=alt die alte. Nur das Bild: Lage, Höhen und Regeln bleiben.
  const NW=(function(){if(!NEUW)return null;HAUS.kit.material();const t0=performance.now(),sek=[];let tn=0;
    for(let ii=0;ii<(RI?RI.n:30);ii++){const q=RI?WA.L[ii]:null,i=RI?q.k:ii-15,A=RI?RI.pos(q.s-RI.seg/2,0).slice():[i*seg-seg/2,wandZ(0)],B=RI?RI.pos(q.s+RI.seg/2,0).slice():[i*seg+seg/2,wandZ(0)],e={A,B};
      if(i===0){e.tor=RI?q.id:0;e.schluessel=RI?'tor'+q.id:'tor';}else{if(RI||Math.abs(i)<=3)e.key=i;if(RI?RI.turmAn(q):i%3===0||FE.turm&&i!==1&&Math.abs(i)<5){e.turm=true;e.turmNr=tn++;}}sek.push(e);}
    const c0=((OPT.farben||[0xb02a22,0x7a3fa0])[W.seite?1:0])|0,fc=new THREE.Color(c0).convertSRGBToLinear(),gr=(fc.r+fc.g+fc.b)/3;
    const N=WEHR.bauen({sek,zu:!!RI,innen:RI?[RI.cx,RI.cz]:null,aus:-dz,h,saat:(((GEL.saat|0)*131+(RI&&GEL.mauer.form!=null?GEL.mauer.form|0:GSAAT|0)*17+4242)>>>0)%2000000,sand:ori,gang:FE.wall==='wehrgang',farbe:[fc.r*.75+gr*.2,fc.g*.75+gr*.2,fc.b*.75+gr*.2],Hb:(x,z)=>H(x,z),
      Z:{zeit:UWT,brand:BRF,nacht:NACHT,schnee:WET==='schnee'||GKL==='schnee',nass:WET==='regen',boden:boden(0)}});
    for(const o of N.meshes){o.layers.enable(2);scene.add(o);}GMATS.push(N.mat);TEXS.push(...HAUS.stapel);Object.assign(TEILE,N.TEILE);window._wehrMs=Math.round(performance.now()-t0);return N;})();
  for(let ii=0;ii<(NW?0:RI?RI.n:30);ii++){const q_=RI?WA.L[ii]:null,i=RI?q_.k:ii-15,an=P.length,A0=RI?RI.pos(q_.s-RI.seg/2,0):null,A1=RI?RI.pos(q_.s+RI.seg/2,0):null,x=RI?A0[0]:i*seg-(WA?seg/2:0),z=RI?A0[1]:lz(x),x1=RI?A1[0]:x+seg,z1=RI?A1[1]:lz(x1),mx=RI?q_.x:(x+x1)/2,mz=RI?q_.z:(z+z1)/2,y=RI?H(mx,mz):boden(mx),L=Math.hypot(x1-x,z1-z)+(RI?1.3:.5),ry=RI?q_.f:vorn-Math.atan2(z1-z,x1-x);ort(mx,y,mz,ry);
    if(i===0){   // Tor: zwei Türme, Torbogen, Flügel, Zugang
      for(const u of[-1,1]){if(MB){MB.flanke(u*6.2,h);}else if(holz){quader(u*5.8,-2,0,5,h+3.4,5.4,15,15,15,holzf,5);satteldach(u*5.8,h+3.4,0,5,5.4,2.6,11,dach[0],15,holzf);}
        else if(nz){quader(u*7.6,-2,0,7,h-.2,5,12,12,11,zieg,8,gruen);quader(u*7.6,h-.6,.1,7.2,h-.15,5.3,12,12,12,band,4);quader(u*4.9,-2,1,3,h+1.1,5.2,12,12,12,band,2.2);for(const e of[3.95,5.75])rundum(u*e,3.75,9,[[.52,-2],[.5,.4],[.42,.6],[.38,h-.3],[.56,h]],12,band,1);}
        else if(eck){quader(u*6.2,-2,.6,6.4,h+(osa?1.5:4.4),7,13,13,12,stein,8);if(osa){if(jap)halle(u*6.2,h+1.5,.6,5.6,5.6,1,3,4,putz[0],dach[0]);}else if(ame){quader(u*6.2,h+4.4,.6,7,h+5.1,7.6,12,12,12,stein);}else if(ant)walmdach(u*6.2,h+4.4,.6,6.4,7,2,8,dach[0]);else for(const s of[-1,1])zinnen(u*6.2-3.2,u*6.2+3.2,h+4.4,.6+s*3.2,stein);}
        else{rundum(u*6.2,.8,14,[[4,-2],[3.7,h+4.2],[4.2,h+4.8],[4.2,h+6]],13,stein,3);rundum(u*6.2,.8,14,[[4.7,h+5.8],[0,h+12.5]],10,wahl([schiefer,dach[0]]),2);}}
      const bo=h-.6;if(holz)quader(0,4.9,0,6.8,h+1.4,3.4,15,15,15,holzf,5);else quader(0,4.9,0,6.4,h+1.4,3.4,12,12,12,stein,6);{const a0=P.length;vier([-3,-1,.9],[3,-1,.9],[3,5,.9],[-3,5,.9],14,lin(210,190,160));vier([3,-1,.4],[-3,-1,.4],[-3,5,.4],[3,5,.4],14,lin(190,170,140));TEILE.tor=[a0,P.length];if(RI)TEILE['tor'+q_.id]=TEILE.tor;}if(MB)MB.durchfahrt();else{for(const u of[-1,1])quader(u*3,-2,1.4,.8,5.2,1.6,12,12,12,stein);quader(0,4.6,1.4,6.8,5.5,1.7,12,12,12,stein);}
      if(MB){MB.torhaus(h,mx,mz,y);}else if(nz){quader(0,h+.05,1,13.2,h+1.25,6.2,12,12,12,band,0);quader(0,h+1.25,1,12.4,h+1.6,5.8,12,12,12,band,0);satteldach(0,h+1.6,1,12.6,6,2.3,12,band,12,band,.15);quader(0,h+1.9,4.05,2.1,h+3.2,.25,12,12,12,lin(150,122,70),0);for(const u of[-1,1]){rundum(u*6.4,3.4,7,[[.5,h+1.6],[.62,h+2.2],[.2,h+2.6],[.5,h+3.1],[0,h+3.6]],12,band,1);quader(u*3.5,-2,8.4,.5,3.2,.5,15,15,15,holzf);quader(u*3.5,2.9,5.6,.22,3.2,6,15,15,15,holzf);}quader(0,-.35,7,5.6,.12,6.4,15,15,15,holzf,3);}else if(osa&&!jap)halle(0,h+1.45,.3,19,6.4,2,3.2,4,lin(196,150,124),dach[0]);else if(jap)halle(0,h+1.4,0,7,4.6,1,2.6,4,putz[0],dach[0]);else if(ame)quader(0,h+1.4,.6,6.4,h+2.2,3.8,12,12,12,stein);else if(!holz)zinnen(-3.2,3.2,h+1.4,1.3,stein);
      if(!nz||!WA)for(const u of[-1,1]){const bx=u*(holz?5.8:6.2),bz=holz?2.8:nz?2.95:4.2+(eck?0:.65),c0=((OPT.farben||[0xb02a22,0x7a3fa0])[W.seite?1:0])|0,q0=[c0>>16&255,c0>>8&255,c0&255],gr=(q0[0]+q0[1]+q0[2])/3,f=lin(...q0.map(v=>(v*.74+gr*.26)*.82)),go=lin(172,140,78);
        // Banner aus Stoff (27.12.): Falten, Saum, zwei Zipfel, Raute; Farbe des Reichs, das die Stadt hält
        const n=8,wz=k=>bz+.10+.09*Math.sin(k*2.1+u),X=k=>bx-.85+k*1.7/n,un=k=>h-3.7+.75*Math.abs(Math.abs(k/n-.5)*4-1);
        for(let k=0;k<n;k++){const sch=.82+.3*(.5+.5*Math.cos(k*2.1+u+1)),bahn=(o0,o1,u0,u1,c,d)=>vier([X(k),u0,wz(k)+d],[X(k+1),u1,wz(k+1)+d],[X(k+1),o1,bz+.06+d],[X(k),o0,bz+.06+d],16,c.map(v=>v*sch));bahn(h+1,h+1,un(k),un(k+1),f,0);bahn(un(k)+.42,un(k+1)+.42,un(k)+.2,un(k+1)+.2,go,.02);bahn(h+.72,h+.72,h+.5,h+.5,go,.03);
          const r0=.95*(1-Math.abs(k/n-.5)*4),r1=.95*(1-Math.abs((k+1)/n-.5)*4);if(r0>0||r1>0)bahn(h-1.1+Math.max(0,r0),h-1.1+Math.max(0,r1),h-1.1-Math.max(0,r0),h-1.1-Math.max(0,r1),go,.05);}
        quader(bx,h+.98,bz+.08,2,h+1.1,.1,15,15,15,holzf);}
      continue;}
    if(BR.has(i)){const f=BR.get(i),n=8,ru=stein.map(v=>v*.72);for(let k=0;k<n;k++){const e=Math.abs(k-(n-1)/2)/((n-1)/2),hh=h*(f+(1-f)*Math.pow(e,1.7))*(.88+zf()*.2);quader(-L/2+(k+.5)*L/n,-2,0,L/n+.02,hh,holz?1:2.8,holz?15:12,holz?15:12,holz?15:12,holz?holzf:ru,holz?0:0);}
      ort(mx,y,mz,ry);truemmer(L*.8,2.2);continue;}
    if(holz){quader(0,-2,0,L,h*.45,4.6,3,3,3,lin(112,108,72));quader(0,h*.4,.5,L,h+1.2,.7,15,15,15,holzf,6);quader(0,h*.4,-1.2,L,h*.62,2.6,15,15,15,holzf,8);}
    else if(nz&&WA){   // v372: geböschte Ziegelmauer mit Steinband, darauf Erdwall mit Schießscharten und Geschützen
      vier([-L/2,-2,3.5],[L/2,-2,3.5],[L/2,h-.5,2.35],[-L/2,h-.5,2.35],12,zieg,[0,0,2.1,1]);quader(0,h-.55,.3,L,h-.15,4.5,12,12,12,band,4);quader(0,-2,-.6,L,h-.3,4.2,12,12,11,zieg,8,gruen);
      const sch=[-5.6,0,5.6];for(let k=0;k<4;k++){const a=k?sch[k-1]+.8:-L/2,b=k<3?sch[k]-.8:L/2;vier([a,h-.15,2.45],[b,h-.15,2.45],[b,h+1.15,1.75],[a,h+1.15,1.75],16,erde,[.1,.1,.6,.4]);vier([a,h+1.15,1.75],[b,h+1.15,1.75],[b,h+1.2,.75],[a,h+1.2,.75],11,gruen);vier([b,h-.3,.7],[a,h-.3,.7],[a,h+1.2,.75],[b,h+1.2,.75],15,holzf,[0,0,.8,.5]);
        for(const[x_,e]of[[a,-1],[b,1]])if(Math.abs(x_)<L/2-.1){const A=[x_,h-.15,2.45],B_=[x_,h+1.15,1.75],C_=[x_,h+1.2,.75],D_=[x_,h-.3,.7];e>0?vier(A,D_,C_,B_,12,zieg):vier(D_,A,B_,C_,12,zieg);}}
      for(const x_ of sch)if(((i*3+x_*2)|0)%2===0||x_===0)rohr(x_,h+.32,1.2);}
    else if(nz){const c=stein;vier([-L/2,-2,3.4],[L/2,-2,3.4],[L/2,h,2.2],[-L/2,h,2.2],12,c,null);vier([-L/2,h,2.5],[L/2,h,2.5],[L/2,h+.5,2.5],[-L/2,h+.5,2.5],12,c,[0,0,1,.1]);vier([-L/2,h+.5,2.5],[L/2,h+.5,2.5],[L/2,h+1.6,.4],[-L/2,h+1.6,.4],11,gruen);vier([-L/2,h+1.6,.4],[L/2,h+1.6,.4],[L/2,h+.4,-6],[-L/2,h+.4,-6],11,gruen,null,.85);if(i%2){quader(-2,h+.4,1.7,1.4,h+1.5,1.8,12,12,12,c,0,c);quader(2,h+.4,1.7,1.4,h+1.5,1.8,12,12,12,c,0,c);}}
    else if(MB){MB.wand(L,h);}
    else{quader(0,-2,0,L,h,2.8,(i%2)?13:12,12,12,stein,8.6);quader(0,-2,.35,L+.1,.9,3.1,12,12,12,stein,0);quader(0,h-.35,.25,L,h,3.4,12,12,12,stein);if(ame)quader(0,h,1.4,L,h+.95,.7,12,12,12,stein);else if(jap){quader(0,h,1.35,L,h+1.2,.6,3,3,null,putz[0],3);schweif(0,h+1.2,1.35,L,.6,.7,8,dach[0],.35,0);}else zinnen(-L/2,L/2,h,1.35,stein);
      if(W.ep===2&&!stil&&i%4===1){quader(0,h-.2,2.1,L*.8,h+2.1,1.6,15,15,15,holzf,5);satteldach(0,h+2.1,1.4,L*.8,3.6,1.5,10,dach[1%dach.length],15,holzf);}}
    if(FE.wall==='wehrgang'&&!MB&&!nz&&!osa&&!jap&&!(W.ep===2&&!stil&&i%4===1)){for(const u of[-.42,-.14,.14,.42])for(const f of[1.5,-.9])quader(u*L,h-.2,f,.26,h+2.5,.26,15,15,15,holzf);satteldach(0,h+2.4,.3,L,3.6,1.5,ant||ori?8:11,dach[Math.abs(i)%dach.length],15,holzf,.35);}
    if(WA&&(RI||Math.abs(i)<=3)){TEILE[i]={heil:[an,P.length]};
      if(!holz){const mt=nz?zieg:stein,kern=nz?erde.map(v=>v*.9):stein.map(v=>v*.62),T=nz?2.2:1.4,Tb=nz?-2.7:-1.4;for(const[st,ti_,rh]of[['s1',.34,.9],['s2',.86,2.2]]){const c0=P.length,n=10;ort(mx,y,mz,ry);   // die Verkleidung bricht vorn heraus, der Wehrgang dahinter steht noch
          quader(0,-2,(Tb+.5+T*.25)/2,L,h-.05,T*.25-Tb-.5,nz?16:12,12,nz?16:12,kern,8);quader(0,-2,Tb+.25,L,h-.05,.5,12,12,12,mt,8.6);
          for(let k=0;k<n;k++){const x=-L/2+(k+.5)*L/n,e=Math.abs(k-4.5)/4.5,ab=Math.max(0,1-Math.pow(e/(st==='s1'?.62:.86),2)),hh=h*(1-ti_*ab*(.8+zf()*.35)),vo=T+(nz?.35:0);quader(x,-2,(T*.2+vo)/2,L/n+.03,Math.max(.4,hh),vo-T*.2,12,12,12,mt.map(v=>v*(ab>.02?.72+zf()*.2:.96)),6);if(ab<.02&&!holz)quader(x,h,1.35,L/n,h+1.1,nz?1.6:.7,nz?16:12,nz?16:12,nz?16:12,nz?erde:stein);}
          HU_(L*(st==='s1'?.6:.85),[T-.3,T+rh*2.1],(x,z)=>{const a=Math.max(0,1-Math.pow(Math.abs(x)/(L*(st==='s1'?.3:.425)),2)),b=Math.max(0,1-(z-T)/(rh*2.1));return rh*a*b*(.82+.36*vn(x*.9+i*9,z*.9))-.12;});
          for(let k=0;k<(st==='s1'?9:18);k++){const q=.35+zf()*.7,x=(zf()-.5)*L*.7,z=T+zf()*rh*2.4;quader(x,-.3,z,q,q*.7+rh*.5*zf()*Math.max(0,1-(z-T)/(rh*2)),q*(.6+zf()*.6),12,12,12,mt.map(v=>v*(.7+zf()*.3)));}
          TEILE[i][st]=[c0,P.length];}}
      const b0=P.length,n=8,ru=(nz?zieg:stein).map(v=>v*.8);ort(mx,y,mz,ry);
      if(!holz)HU_(L*.92,[7.2,-6.6],(x,z)=>{const a=Math.abs(z),k=Math.max(0,Math.min(1,(a-1)/5.2)),c=Math.max(0,Math.min(1,(Math.abs(x)-3.4)/2.4));return(1.46+c*1.1*vn(x+i*5,z*.8))*(1-k*k*(3-2*k))*(1-c*.25)-.05+.08*vn(x*2,z*2);});   // Trümmer: Stümpfe links und rechts, Schutt in der Lücke
      for(let k=0;k<n;k++){const e=Math.abs(k-(n-1)/2)/((n-1)/2),hh=h*Math.pow(e,2.4)*(.8+zf()*.2)+.25;quader(-L/2+(k+.5)*L/n,-2,0,L/n+.02,hh,holz?.8:nz?4.6:2.8,holz?15:12,holz?15:12,holz?15:12,holz?holzf:ru);}
      if(holz){truemmer(L*.7,2.4);truemmer(L*.7,-3.2);}else for(let k=0;k<26;k++){const q=.4+zf()*.9,x=(zf()-.5)*L*.95,z=(zf()-.5)*12.5,y_=Math.max(0,1.45*(1-Math.abs(z)/6.4)),ra=Math.abs(x)>3.6?1:.45;quader(x,-.6,z,q*ra,y_+q*.5*ra,q*ra*(.6+zf()*.6),12,12,12,(nz?zieg:stein).map(v=>v*(.65+zf()*.4)));}TEILE[i].schutt=[b0,P.length];}
    if(RI&&nz){if(!ii)schanzen();if(RI.bast.includes(q_)){const a=RI.pos(q_.s-RI.seg/2,-1),b=RI.pos(q_.s-RI.seg/2,1),e=RI.pos(q_.s-RI.seg/2,-20);bastion(0,[x,z,e[0],e[1],Math.atan2(a[0]-b[0],a[1]-b[1])]);}continue;}
    if(nz&&WA){if(i===-8)bastion(-1),bastion(1),schanzen();if(Math.abs(i)<=7)continue;}
    if(RI?RI.turmAn(q_):i%3===0||nz&&i%4===0||FE.turm&&i!==1&&Math.abs(i)<5){const yT=RI?H(x,z):boden(x),rT=RI?(()=>{const a=RI.pos(q_.s-RI.seg/2,-1),b=RI.pos(q_.s-RI.seg/2,1);return Math.atan2(a[0]-b[0],a[1]-b[1]);})():ry;ort(x,yT,z,rT);const th=h+3.4;
      if(nz){if(i%4===0){const q=[[-8,1],[-6.4,8],[0,13.5],[6.4,8],[8,1]];for(let k=0;k<4;k++){const a=q[k],b=q[k+1];vier([a[0]*1.05,-2,a[1]+1.2],[b[0]*1.05,-2,b[1]+1.2],[b[0],h+.2,b[1]],[a[0],h+.2,a[1]],12,stein);vier([a[0],h+.2,a[1]],[b[0],h+.2,b[1]],[b[0]*.8,h+1.5,b[1]-1.6],[a[0]*.8,h+1.5,a[1]-1.6],11,gruen);}vier([-6.4,h+1.4,6.4],[0,h+1.4,11.9],[6.4,h+1.4,6.4],[0,h+1.4,-1],11,gruen,null,.85);ort(x,yT,z+0,ry);rundum(0,12.2,8,[[1,h],[1.05,h+2.6]],12,stein);rundum(0,12.2,8,[[1.3,h+2.5],[0,h+3.9]],10,schiefer);}}
      else if(holz){quader(0,-1,0,4.6,th,4.6,15,15,15,holzf,5);quader(0,th,0,5.6,th+1.1,5.6,15,15,null,holzf);satteldach(0,th+2.4,0,5.6,5.6,2.6,11,dach[0],15,holzf);for(const a of[-2.5,2.5])for(const b of[-2.5,2.5])quader(a,th,b,.35,th+2.4,.35,15,15,15,holzf);}
      else if(MB){MB.turm(h);}
      else if(osa){quader(0,-2,.8,7,h+.6,7,13,13,12,stein,8);halle(0,h+.6,.8,6.2,6,i%2?1:2,2.9,4,jap?putz[0]:lin(196,150,124),dach[Math.abs(i)%dach.length]);}
      else if(afr){rundum(0,.8,4,[[5,-2],[4,th],[3.2,th+1.2],[0,th+4.4]],12,stein,2);for(let k=0;k<3;k++)for(const u of[-1.2,0,1.2])quader(u,h*.35+k*2.6,3.4-k*.16,.24,h*.35+k*2.6+.24,2,15,15,15,holzf);}
      else if(ame){quader(0,-2,.8,7,th-1.6,7,12,12,12,stein,8);quader(0,th-1.6,.8,7.6,th-1,7.6,12,12,12,stein);if(andn&&i%2===0)satteldach(0,th+.9,.8,5,5,3.4,11,dach[0],0,stein,.6),quader(0,th-1,.8,5,th+.9,5,0,0,null,stein);}
      else if(ant||ori){quader(0,-2,.8,6.4,th,6.4,13,13,12,stein,8);quader(0,th-.3,.8,6.9,th+.1,6.9,12,12,12,stein);if(ant&&i%2===0)walmdach(0,th+.1,.8,6.4,6.4,2.1,8,dach[0]);else for(const s of[-1,1]){zinnen(-3.2,3.2,th+.1,.8+s*3,stein);}}
      else{rundum(0,.6,14,[[4.1,-2],[3.5,1.5],[3.4,th],[3.9,th+.7],[3.9,th+1.8]],13,stein,3);if(W.ep===2||i%2===0)rundum(0,.6,14,[[4.4,th+1.6],[0,th+7.4]],10,i%2?dach[0]:schiefer,2);}}}
  /* Zitadelle (28.12.): eigener Mauerzug innerhalb der Stadt, so hoch und dick wie die Stadtmauer. Mittelalter: Burg aus denselben Bauteilen (wehr.js);
     Neuzeit: bastionierte Ziegelmauer mit Steinband und Erdbrustwehr, Ecken auf Gehrung; sonst Quadermauer mit Zinnen und Ecktürmen. Innen der Turmbau (RI.haus). */
  const zitBau=()=>{const F=ZP,ring=zitRing(F,RI),L=ring.abschnitte(holz,100,90),mt=nz?zieg:stein,y=H(F.X,F.Z),n=F.P.length,gb=atan2_(F.fx,F.fz),k=F.k;
    if(NEUW){const t0=performance.now(),sek=[];let tn=0;L.forEach((q,i)=>{const e={A:q.a.slice(),B:q.b.slice()};if(q.id===0){e.tor=0;e.schluessel='tor0';}else e.key=q.k;if(F.T[i]){e.turm=true;e.turmNr=tn++;}sek.push(e);});
      const c0=((OPT.farben||[0xb02a22,0x7a3fa0])[W.seite?1:0])|0,fc=new THREE.Color(c0).convertSRGBToLinear(),gr=(fc.r+fc.g+fc.b)/3;
      const N=WEHR.bauen({sek,zu:true,innen:[F.X,F.Z],aus:-dz,h,saat:(((GEL.saat|0)*131+9173)>>>0)%2000000,sand:ori,gang:false,farbe:[fc.r*.75+gr*.2,fc.g*.75+gr*.2,fc.b*.75+gr*.2],Hb:(x,z)=>H(x,z),Z:{zeit:UWT,brand:BRF,nacht:NACHT,schnee:WET==='schnee'||GKL==='schnee',nass:WET==='regen',boden:boden(0)}});
      for(const o of N.meshes){o.layers.enable(2);scene.add(o);}GMATS.push(N.mat);Object.assign(ZT,N.TEILE);window._zitMs=Math.round(performance.now()-t0);}
    else{
      const T=nz?2.4:1.4;
      /* Profil von außen unten über die Krone nach innen unten: [Abstand nach außen, Höhe, Kachel, Farbe] der Fläche, die hier beginnt */
      const PR=nz?[[3.4,-2,12,zieg],[2.35,h-.55,12,band],[2.62,h-.5,12,band],[2.62,h-.15,12,band],[2.35,h-.15,16,erde],[1.7,h+1.15,11,gruen],[.75,h+1.2,15,holzf],[.7,h-.3,16,erde],[-2.1,h-.3,12,band],[-2.1,h-.1,12,mt],[-2.5,h-.1,12,mt],[-2.6,-2]]
        :holz?[[1,-2,15,holzf],[1,h,15,holzf],[.5,h,15,holzf],[.5,h-.4,15,holzf],[-1.2,h-.4,15,holzf],[-1.2,-2]]:[[T+.25,-2,12,stein],[T,h-.4,12,stein],[T+.22,h-.35,12,stein],[T+.22,h,13,stein],[-T,h,12,stein],[-T,-2]];
      const nAus=L.map(q=>[-q.nx,-q.nz]),geh=i=>{const a=nAus[(i+n-1)%n],b=nAus[i],d=Math.max(.3,1+a[0]*b[0]+a[1]*b[1]);return[(a[0]+b[0])/d,(a[1]+b[1])/d];};
      L.forEach((q,i)=>{const M0=geh(i),M1=geh((i+1)%n),o=nAus[i],xl=[Math.cos(q.f),-Math.sin(q.f)],um=q.tx*xl[0]+q.tz*xl[1]<0;
        /* Punkt: s in Metern entlang der Kante (0..len), d nach außen; an den Enden folgt er der Gehrung */
        const pt=(s,d,yy)=>{const m=s<=.001?M0:s>=q.len-.001?M1:o;return[q.a[0]+q.tx*s+m[0]*d,y+yy,q.a[1]+q.tz*s+m[1]*d];};
        const streifen=(s0,s1,prof)=>{ort(0,0,0,0);const m=Math.max(1,Math.round((s1-s0)/4));for(let j=0;j<m;j++){let a=s0+(s1-s0)*j/m,b=s0+(s1-s0)*(j+1)/m;if(um){const t=a;a=b;b=t;}
            for(let r=0;r<prof.length-1;r++){const A=prof[r],B=prof[r+1];vier(pt(a,A[0],A[1]),pt(b,A[0],A[1]),pt(b,B[0],B[1]),pt(a,B[0],B[1]),A[2],A[3]);}}};
        const stirn=(s,prof,e)=>{ort(0,0,0,0);const lo=prof[prof.length-1][0],hi=prof[0][0],yo=nz?h-.3:h,A=pt(s,hi,-2),B=pt(s,lo,-2),C=pt(s,lo,yo),D=pt(s,prof[1][0],yo);(e>0)!==um?vier(A,B,C,D,12,mt):vier(B,A,D,C,12,mt);};
        const krone=(s0,s1)=>{ort(q.x,y,q.z,q.f);const u=s=>(um?-1:1)*(s-q.len/2),a=Math.min(u(s0),u(s1)),b=Math.max(u(s0),u(s1));
          if(nz){if(b-a>5)for(const x of[a+(b-a)*.3,a+(b-a)*.7])rohr(x,h+.32,1.2);}else if(holz){for(let x=a+.3;x<b;x+=.6)quader(x,h-.1,.75,.5,h+.7+.12*zf(),.5,15,15,15,holzf);}else zinnen(a,b,h,T-.05,stein);};
        const heil=(s0,s1)=>{streifen(s0,s1,PR);krone(s0,s1);};
        const a0=P.length;
        if(q.id===0){const m=q.len/2;heil(0,m-3);heil(m+3,q.len);stirn(m-3,PR,1);stirn(m+3,PR,-1);ort(q.x,y,q.z,q.f);
          const ob=h-.2,vo=nz?2.9:T+.2;quader(0,4.6,(vo-T)/2,6.02,ob+.2,vo+T,12,12,12,nz?band:stein,4);for(const u of[-1,1])quader(u*3.35,-2,vo-.75,.9,ob-.4,1.5,12,12,12,nz?band:stein,2);
          if(nz){quader(0,ob+.2,vo-.6,8.4,ob+.6,1.6,12,12,12,band,0);satteldach(0,ob+.6,vo-.6,8.2,1.6,1.5,12,band,12,band,.1);}
          else if(holz)satteldach(0,ob+.2,0,7,3.4,1.8,11,dach[0],15,holzf);
          else{zinnen(-3,3,ob+.2,vo-.1,stein);for(const u of[-1,1]){const x=u*5.9;quader(x,-2,.5,4.6,h+3,4.6+T,13,13,12,stein,8);if(ant)walmdach(x,h+3,.5,4.6,4.6+T,1.8,8,dach[0]);else for(const e of[-1,1])zinnen(x-2.3,x+2.3,h+3,.5+e*(2.3+T/2-.3),stein);}}
          const t0=P.length;vier([-3,-1,.55],[3,-1,.55],[3,4.7,.55],[-3,4.7,.55],14,lin(200,178,148));vier([3,-1,.1],[-3,-1,.1],[-3,4.7,.1],[3,4.7,.1],14,lin(180,160,130));ZT.tor0=[t0,P.length];}
        else{heil(0,q.len);ZT[q.k]={heil:[a0,P.length]};
          const b0=P.length;ort(q.x,y,q.z,q.f);const l=q.len,m=Math.max(3,Math.round(l/2)),ru=mt.map(v=>v*.8),loch=Math.min(10,l-1);
          if(l>6){const a=(l-loch)/2;if(a>.4){heil(0,a);heil(l-a,l);stirn(a,PR,1);stirn(l-a,PR,-1);ort(q.x,y,q.z,q.f);}
            for(let j=0;j<m;j++){const e=Math.abs(j-(m-1)/2)/((m-1)/2),hh=h*Math.pow(e,2.4)*(.7+zf()*.25)+.3;quader(-loch/2+(j+.5)*loch/m,-2,0,loch/m+.02,hh,holz?.8:nz?4.4:2.6,holz?15:12,holz?15:12,holz?15:12,holz?holzf:ru);}
            for(let j=0;j<22;j++){const g=.4+zf()*.9,x=(zf()-.5)*loch,z=(zf()-.5)*9,hy=Math.max(0,1.3*(1-Math.abs(z)/4.6));quader(x,-.6,z,g,hy+g*.45,g*(.6+zf()*.6),12,12,12,mt.map(v=>v*(.65+zf()*.4)));}}
          ZT[q.k].schutt=[b0,P.length];}});
      /* Ecken: Türme an der Burg, Schilderhäuschen auf den Bastionsspitzen */
      for(let i=0;i<n;i++){const v=F.P[i];if(F.T[i]){ort(v[0],y,v[1],gb);if(holz){quader(0,-2,0,4.4,h+2.6,4.4,15,15,15,holzf,5);satteldach(0,h+2.6,0,5.2,5.2,2.4,11,dach[0],15,holzf);}else{quader(0,-2,0,5.4,h+2.8,5.4,13,13,12,stein,8);quader(0,h+2.5,0,5.9,h+2.9,5.9,12,12,12,stein);if(ant)walmdach(0,h+2.9,0,5.4,5.4,2,8,dach[0]);else for(const e of[-1,1]){zinnen(-2.9,2.9,h+2.9,e*2.6,stein);for(const x of[-2.6,2.6])quader(x,h+2.9,e*1.1,.6,h+3.9,.9,12,12,12,stein);}}}
        else if(F.bast){const m=geh(i),l2=m[0]*m[0]+m[1]*m[1],q0=L[(i+n-1)%n],q1=L[i];if(l2>1.9&&q0.tx*q1.nx+q0.tz*q1.nz>0){ort(v[0]+m[0]*1.9,y,v[1]+m[1]*1.9,0);rundum(0,0,6,[[.2,h-1.6],[.85,h-.4],[.85,h+1.7],[1.05,h+1.75],[0,h+3]],12,band,1);}}}
    }
    /* Turmbau an der Rückseite des Hofs: Kasten 17 × 7 m (RI.haus) */
    const w=F.W(0,-9),b=17*k,t=7*k,wand=nz?mt:holz?holzf:stein,dk=[.035,.03,.028];ort(w[0],y,w[1],gb);
    const fenster=(yy,z,anz,br)=>{for(let j=0;j<anz;j++){const x=-br/2+(j+.5)*br/anz;if(Math.abs(x)<1.4&&yy<3)continue;vier([x-.4,yy,z],[x+.4,yy,z],[x+.4,yy+1.3,z],[x-.4,yy+1.3,z],14,dk);quader(x,yy-.18,z,1.1,yy,.2,12,12,12,band);}};
    const tuer=z=>vier([-1,-.1,z],[1,-.1,z],[1,3,z],[-1,3,z],14,lin(190,165,135));
    if(nz){quader(0,-2,0,b,7.6,t,12,12,12,zieg,6);quader(0,-.2,0,b+.3,.7,t+.3,12,12,12,band);quader(0,3.7,0,b+.2,4,t+.2,12,12,12,band);quader(0,7.3,0,b+.5,7.7,t+.5,12,12,12,band);walmdach(0,7.7,0,b+.3,t+.3,3.4,10,[.50,.52,.58]);fenster(1.4,t/2+.02,7,b);fenster(5,t/2+.02,7,b);tuer(t/2+.04);for(const x of[-b*.28,b*.28])quader(x,9,0,.8,12,.8,12,12,12,zieg);}
    else if(holz){quader(0,-1,0,b,5,t,15,15,15,holzf,5);satteldach(0,5,0,b+.4,t+.4,3.6,11,dach[0],15,holzf);tuer(t/2+.04);}
    else if(ant){quader(0,-2,-.5,b,6,t-1,13,13,12,stein,6);walmdach(0,6,0,b+.3,t+.3,2.4,8,dach[0]);for(let j=0;j<8;j++){const x=-b/2+.5+j*(b-1)/7;quader(x,-.3,t/2-.3,.55,6,.55,12,12,12,band);}quader(0,5.6,t/2-.3,b,6.05,.7,12,12,12,band);tuer(t/2-.98);}
    else{const bk=b-6.4;quader(-3.2,-2,0,bk,7.4,t,13,13,12,stein,6);satteldach(-3.2,7.4,0,bk+.3,t+.4,3.4,11,dach[0],13,stein);fenster(4.6,t/2+.02,4,bk);tuer(t/2+.04);const x=b/2-3.2;quader(x,-2,0,6.4,h+9,t,13,13,12,stein,6);quader(x,h+8.6,0,7,h+9.1,t+.6,12,12,12,stein);for(const e of[-1,1]){zinnen(x-3.4,x+3.4,h+9.1,e*(t/2+.1),stein);for(const u of[-3.3,3.3])quader(x+u,h+9.1,e*t*.2,.5,h+10.1,1,12,12,12,stein);}for(const yy of[5,9,12.5])vier([x-.14,yy,t/2+.02],[x+.14,yy,t/2+.02],[x+.14,yy+1.2,t/2+.02],[x-.14,yy+1.2,t/2+.02],14,dk);}
    ort(0,0,0,0);
  };
  const atan2_=(x,z)=>Math.atan2(x,z);
  // Zitadelle hinter dem Markt, überdachter Wehrgang
  const zitadelle=()=>{if(!WA||FE.innen!=='zitadelle')return;if(ZP){zitBau();return;}const o=RI?lmR(15,13):[-30,wandZ(82),boden(0)];ort(o[0],o[2],o[1],RI?o[4]:vorn);if(RI)ORT.k=o[3];const zi=holz?15:12,c=holz?holzf:stein;quader(0,-3,0,20,13,15,zi,zi,12,c,7);quader(-3,13,-1,10,22,9,holz?15:13,holz?15:13,12,c,7);for(const e of[-1,1])for(const f of[-1,1])quader(e*9.4,-3,f*7,4.6,17,4.6,holz?15:13,holz?15:13,12,c,6);if(!holz){for(const f of[-1,1]){zinnen(-7,7,13,f*7.2,c);zinnen(-8,2,22,-1+f*4.2,c);for(const e of[-1,1])zinnen(e*9.4-2.3,e*9.4+2.3,17,f*7,c);}}else satteldach(-3,22,-1,10,9,4,11,dach[0],15,holzf);vier([-1.8,-1,7.6],[1.8,-1,7.6],[1.8,4.4,7.6],[-1.8,4.4,7.6],14,lin(200,178,146));};
  // --- Straßenzeilen am Hang: Haus an Haus, Traufe zur Straße, Lücken als Gassen; vorn verdeckt die Mauer das Erdgeschoss
  const hang=t=>RI?0:WA?Math.max(0,t-98)*.17:t*(holz?.05:.155),platzfrei=(x,t)=>WA&&Math.abs(x)<56&&t<104,LM=[],frei=(x,z,b)=>!LM.some(q=>Math.abs(q[0]-x)<q[2]+b/2&&Math.abs(q[1]-z)<q[3]);
  const vz=mulberry((((RI&&GEL.mauer.form!=null?GEL.mauer.form:GEL.saat)|0)*7919+W.ep*131+77)>>>0),sv=GEL.saat?1:0;vz();   // 25.12.: jede Stadt eigener Grundriss – Lage der großen Bauten, Straßen, Plätze, Farbton
  // Stadt im Ring: große Bauten und Häuser als gedrehte Rechtecke in den Blöcken zwischen den Straßen
  const ZP=RI&&RI.zp,BOX=ZP?[{x:ZP.X,z:ZP.Z,c:ZP.fz,s:ZP.fx,hb:ZP.E+1.5,ht:ZP.E+1.5}]:[],eck4=(b,f)=>{for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1],[1,0],[-1,0]])if(!f(b.x+u*b.hb*b.c+v*b.ht*b.s,b.z-u*b.hb*b.s+v*b.ht*b.c))return false;return true;},
    trifft=(a,b)=>{const dx=b.x-a.x,dz_=b.z-a.z;for(const[p,q]of[[a,b],[b,a]])for(const[ex,ez,l]of[[p.c,-p.s,p.hb],[p.s,p.c,p.ht]]){const w2=Math.abs(q.c*ex-q.s*ez)*q.hb+Math.abs(q.s*ex+q.c*ez)*q.ht;if(Math.abs(dx*ex+dz_*ez)>l+w2-.12)return false;}return true;},
    passt=(x,z,ry,b,tb,rand)=>{const o={x,z,c:Math.cos(ry),s:Math.sin(ry),hb:b/2,ht:tb/2};if(GROSSE)for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(RI.haus(x+i/6*o.hb*o.c+j/6*o.ht*o.s,z-i/6*o.hb*o.s+j/6*o.ht*o.c,0)<=0)return null;if(!eck4(o,(X,Z)=>RI.haus(X,Z,-(rand||0))>0))return null;return BOX.some(q=>trifft(o,q))?null:o;},
    lmR=(rb,rt)=>{const T=[...RI.stra].sort((a,b)=>a-b);for(let k=.80;k>.36;k-=.05)for(let e=0,s0=(vz()*T.length)|0;e<T.length;e++){const i=(e+s0)%T.length,a0=T[i],a1=i+1<T.length?T[i+1]:T[0]+TAU,am=(a0+a1)/2;for(let q=RI.PR+5+rt*k*.8;q<(GROSSE?RI.rmax*.8:70);q+=2){const am2=am-(a1===a0?0:((a0-RI.sa(a0,q))+(T[(i+1)%T.length]-RI.sa(T[(i+1)%T.length],q)))/2),x=RI.cx+Math.sin(am2)*q,z=RI.cz-WA.s*Math.cos(am2)*q,ry=RI.plan?Math.atan2(-Math.sin(Math.round((am-RI.dreh)/(PI/2))*PI/2+RI.dreh),WA.s*Math.cos(Math.round((am-RI.dreh)/(PI/2))*PI/2+RI.dreh)):Math.atan2(RI.cx-x,RI.cz-z)+(vz()-.5)*.35,o=passt(x,z,ry,rb*1.72*k,rt*1.72*k,.2);if(o){BOX.push(o);return[x,z,boden(0),k,ry];}}}return[0,0,-400,.1,0];};
  const HPUTZ=['#d8ccb2','#c9a56a','#c08f74','#b8b09c','#d3bb86','#a3a583','#cdbf9f','#ddd3bd'].map(h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];});
  const HNEU=!stil&&!holz&&renderer.capabilities.isWebGL2&&!!RI&&(new URLSearchParams(location.search).get('haus')!=='alt'),ANTIK=HNEU&&W.ep<=1;let NEUH=HNEU&&(ANTIK||W.ep===2)?[]:null;
  const CNA=CNW&&!!RI&&HANCN.an();if(CNA)NEUH=[];
  const NZL=HNEU&&W.ep>=3&&!ori?[]:null,NZG=[],pStand=()=>[P.length,Nn.length,Cc.length,Uv.length],pZurueck=a=>{P.length=a[0];Nn.length=a[1];Cc.length=a[2];Uv.length=a[3];};   // Neuzeit: Häuser aus Bauteilen (HAUSNZ); das Atlasbild wird gerechnet und verworfen, damit der Zufall und so jede Grundfläche gleich bleibt
  let lmV=0;const lm=(x,t,rb,rt)=>{if(RI){const o=lmR(rb,rt);ORTE_LM.push(o);return o;}if(lmV&&sv){const ax=Math.abs(x);x=x*(.86+vz()*.42)+(ax<20?(vz()-.5)*30:0);t+=(vz()-.3)*20;if(WA&&t<40)t=40;if(!holz&&ax>30&&ax<70&&LM.length&&Math.abs(Math.abs(LM[0][0])-Math.abs(x))<30)x*=1.1;}if(WA)t+=66;const z=t;LM.push([x,z,rb,rt]);return[x,lz(x)+dz*t,boden(x)+hang(t)];},setz=(o,d)=>{ort(o[0],o[2],o[1],RI?o[4]:vorn+(d||0));if(RI)ORT.k=o[3];},sg=zf()<.5?-1:1;
  zitadelle();lmV=1;
  /* Bebauungsplan (27.12.): eine große Kirche (bzw. Tempel) nie am Markt, ab Grad 3 eine kleine dazu; Rathaus und Zunfthaus am Markt, Speicher an der Mauergasse; dann geschlossene Straßenfronten, Hinterhäuser, Höfe */
  let PLANA=null;if(NEUH){const G=RI.G,y=boden(0),gr=CNA?HANCN.plan(G,GROSSE):ANTIK?[{art:'tempel',w:12.6,d:19.6,ort:'kirche'},{art:'halle',w:20,d:6.6,ort:G>1?'markt':'rand'},...(G>2?[{art:'theater',w:23.5,d:20,ort:'rand'}]:[]),...(G>2?[{art:'tempel2',w:8.2,d:13.2,ort:'kirche'}]:[])]
      :[{art:'kirche',s:G>2?.92:.8,w:(G>2?.92:.8)*13.4,d:(G>2?.92:.8)*31.2,ort:'kirche'},{art:'speicher',w:8.8,d:13.4,ort:'rand'},...(G>2?[{art:'kapelle',w:8,d:14,ort:'kirche'}]:[]),{art:'rathaus',w:10.6,d:14.2,ort:'markt'},...(G>1?[{art:'zunft',w:9,d:10.6,ort:'markt',fern:1}]:[]),...(GROSSE?[{art:'speicher',w:8.8,d:13.4,ort:'rand'},{art:'zunft',w:9,d:10.6,ort:'markt',fern:1}]:[]),...(GROSSE>1?[{art:'kapelle',w:8,d:14,ort:'kirche'},{art:'speicher',w:8.8,d:13.4,ort:'rand'}]:[])];
    if(ANTIK&&GROSSE)gr.push({art:'halle',w:20,d:6.6,ort:'kirche'},{art:'tempel2',w:8.2,d:13.2,ort:'kirche'});
    PLANA=STADTBAU.plan({RI,s:WA.s,ep:W.ep,plan:RI.plan,rnd:zf,gross:gr,sperr:BOX});
    for(const g of PLANA.gross){ORTE_LM.push(g?[g.x,g.z,y,1,g.ry]:[0,0,-400,.1,0]);if(!g)continue;if(g.art==='theater'){ort(g.x,y,g.z,g.ry);ORT.k=.62;theater();continue;}NEUH.push({kirche:1,art:g.art,x:g.x,y,z:g.z,ry:g.ry,s:g.m.s||1,bw:g.m.w,bd:g.m.d,b:1,t:1,h:g.art==='kirche'?20:12,r:.8,c:CNA?HANCN.putz(2):ANTIK?[.84,.78,.66]:[1,1,1]});}}
  const nzP=NZL&&pStand(),nzO=ORTE_LM.length;
  if(!holz&&!NEUH){
    if(osa){const rot=lin(206,124,96),gelb=lin(224,186,116);let o=lm(sg*42,70,26,20);setz(o,sg*.05);   // Palasthalle auf Terrassen bzw. Burgturm, Stufenpagode, Tempel
      if(jap&&W.ep>=2){quader(0,-8,0,27,2,25,12,12,12,stein,7);{const n=4,q=[[13.4,2],[11,9]];for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),e=Math.sin(a),P2=(x,z,y)=>[x*c+z*e,y,-x*e+z*c];vier(P2(-13.4,13.4,2),P2(13.4,13.4,2),P2(10.6,10.6,9),P2(-10.6,10.6,9),12,stein);}}halle(0,9,0,19,18,4,3.6,4,lin(226,220,206),dach[0]);}
      else{for(let k=0;k<3;k++)quader(0,-8+k*.2,0,50-k*5,1.6+k*1.7,30-k*4,12,12,12,lin(206,200,184),9);vier([-4,-1,24],[4,-1,24],[4,5,11],[-4,5,11],12,lin(214,206,190));halle(0,5,0,34,15,2,5.4,5,rot,sea?dach[0]:W.ep>=2?gelb:dach[1]);for(const u of[-1,1])halle(u*30,2,2,11,10,1,4.4,5,rot,dach[0]);}
      o=lm(-sg*50,58,11,11);setz(o);if(sea){for(const[x,z,q]of[[0,0,1],[-11,6,.55],[11,6,.55],[-11,-8,.55],[11,-8,.55]]){quader(x,-7,z,11*q,7*q,11*q,12,12,12,lin(186,168,140),7);rundum(x,z,12,[[6*q,6*q],[6.3*q,11*q],[5.2*q,12*q],[5.4*q,16*q],[4.2*q,17*q],[4.2*q,21*q],[2.8*q,22*q],[2.4*q,26*q],[.9*q,29*q],[0,34*q]],12,lin(186,168,140),2);}}
      else if(!jap&&W.ep===0){const erde=lin(190,166,128);quader(0,-7,0,19,1.2,19,12,12,12,lin(206,200,184),6);   // Antike China: Terrassenturm (tai) statt Pagode
        for(let k=0;k<3;k++){const b=15-k*3.4,y=1.2+k*4;quader(0,y,0,b,y+4,b,12,12,12,erde,7);walmdach(0,y+3,0,b+2,b+2,1.5,8,dach[0]);for(const u of[-1,0,1])for(const e of[-1,1]){quader(u*b*.45,y,e*(b/2+.8),.3,y+3.1,.3,15,15,15,rot);if(u)quader(e*(b/2+.8),y,u*b*.16,.3,y+3.1,.3,15,15,15,rot);}}
        vier([-2,-.6,14],[2,-.6,14],[2,5.2,7.6],[-2,5.2,7.6],12,lin(214,206,190));halle(0,13.2,0,7,5.6,2,2.8,4,rot,dach[0]);}
      else{const n=jap?5:7;quader(0,-7,0,13,2,13,12,12,12,lin(206,200,184),6);for(let k=0;k<n;k++){const q=1-k*(jap?.09:.075),y=2+k*5;if(jap){quader(0,y,0,8.4*q,y+3.4,8.4*q,5,5,null,rot,6);schweif(0,y+3.4,0,8.4*q,8.4*q,k===n-1?3.4:1.7,8,dach[0],2.3,.5);}else{rundum(0,0,8,[[4.8*q,y],[4.8*q,y+3.7]],5,lin(214,180,146),4);rundum(0,0,8,[[6.6*q,y+3.5],[4.4*q,y+5]],8,dach[k%2],2);}}rundum(0,0,6,[[1.6,1+n*5+(jap?.6:.4)],[.5,3+n*5],[.55,6+n*5],[0,9+n*5]],12,lin(150,122,76));}
      for(const[x,t]of[[-sg*96,84],[sg*104,58],[-sg*8,98]]){o=lm(x,t,14,9);setz(o,(zf()-.5)*.2);quader(0,-7,0,23,1.4,14,12,12,12,lin(200,192,176),8);halle(0,1.4,0,17,9,zf()<.5?2:1,3.8,5,rot,wahl(dach));}}
    else if(meso){const weiss=lin(250,241,218),rot=lin(196,104,78);for(const[x,t,q,n]of[[sg*44,72,1,2],[-sg*62,60,.68,1],[-sg*4,100,.6,1],[sg*116,64,.5,1]]){let o=lm(x,t,24*q+3,22*q);setz(o,(zf()-.5)*.08);const st=6,H1=4.4*q;   // Stufenpyramiden mit Treppe und Tempeln
        for(let k=0;k<st;k++){const b=(44-k*5.4)*q;quader(0,k?k*H1:-8,0,b,(k+1)*H1,b*.86,12,12,12,k%2?weiss:weiss.map(v=>v*.93),7*q);quader(0,(k+1)*H1-.7*q,0,b+.5,(k+1)*H1-.15*q,b*.86+.5,12,12,null,rot,0);}
        const yt=st*H1,zt=(44-5*5.4)*q*.43;for(const u of n>1?[-1,1]:[0]){vier([u*6*q-3.6*q,-1,24*q],[u*6*q+3.6*q,-1,24*q],[u*6*q+3.6*q,yt,zt],[u*6*q-3.6*q,yt,zt],12,lin(232,220,192),[0,0,1,1]);for(const e of[-1,1])vier([u*6*q+e*4*q-.6*q,-.6,24.5*q],[u*6*q+e*4*q+.6*q,-.6,24.5*q],[u*6*q+e*4*q+.6*q,yt+.7*q,zt+.6],[u*6*q+e*4*q-.6*q,yt+.7*q,zt+.6],12,rot);const tb=n>1?7*q:12*q;quader(u*4.6*q,yt,-1.4*q,tb,yt+5*q,7*q,4,4,null,u<0?lin(150,164,160):weiss,6*q);quader(u*4.6*q,yt+5*q,-1.4*q,tb+.8*q,yt+8*q,7.6*q,12,12,12,u<0?lin(112,134,136):rot,4);quader(u*4.6*q,yt+8*q,-2.4*q,tb*.8,yt+11*q,1.4*q,5,5,12,weiss,5);}}
      const o=lm(-sg*108,88,24,14);setz(o);for(const[x,z,b,t]of[[0,-7,40,8],[-17,3,8,16],[17,3,8,16]]){quader(x,-7,z,b,2.4,t,12,12,12,weiss,8);quader(x,2.4,z,b-2,7.4,t-2,4,4,12,putz[0],7);quader(x,7.4,z,b-1.4,9.4,t-1.4,5,5,12,putz[3],7);}}
    else if(andn){let o=lm(sg*42,74,28,20);setz(o,sg*.06);   // Terrassen aus Quadern, Sonnentempel mit Goldband, Speicher
      for(let k=0;k<4;k++)quader(0,k?k*4:-8,-k*2.4,56-k*7,(k+1)*4,32-k*5,12,12,11,stein,9,lin(128,132,88));vier([-3,-1,24],[3,-1,24],[3,16,2],[-3,16,2],3,lin(184,176,160));for(const[x,b]of[[-10.5,12],[4,13],[14.5,6]]){quader(x,16,-8,b,22,9,4,4,null,stein,7);quader(x,20.8,-8,b+.3,21.7,9.3,12,12,null,lin(196,160,84));satteldach(x,22,-8,b,9,5.4,11,dach[0],0,stein,1);}
      o=lm(-sg*58,56,22,14);setz(o);for(let k=0;k<3;k++){quader(0,k?k*5:-8,-k*5,40,(k+1)*5,14,12,12,11,stein.map(v=>v*(1-k*.04)),9,lin(124,130,84));}for(let k=0;k<4;k++){quader(-14+k*9.4,15,-11,7,19,6,0,0,null,stein,6);satteldach(-14+k*9.4,19,-11,7,6,3.8,11,dach[k%2],0,stein,.8);}
      for(const[x,t]of[[-sg*4,102],[sg*112,58],[-sg*116,84]]){o=lm(x,t,12,8);setz(o);rundum(0,0,16,[[7,-7],[6.4,9],[6.9,9.4],[6.9,10]],12,stein,3);rundum(0,0,16,[[7.6,9.6],[0,15.5]],11,dach[0],2);}}
    else if(afr){const lehm=putz[0],habes=W.ep<=1;for(const[x,t,q]of[[sg*42,68,1],[-sg*68,84,.66],[-sg*20,44,.5]]){let o=lm(x,t,24*q+2,15*q+2);setz(o,(zf()-.5)*.1);   // Lehmmoschee bzw. Palast: sich verjüngende Türme mit Balkenköpfen
        quader(0,-7,-4*q,42*q,11*q,18*q,4,5,3,lehm,9*q+2,putz[2]);for(let k=0;k<9;k++){const u=(k-4)*4.9*q;rundum(u,5.4*q,4,[[1.3*q,-4],[1*q,11*q],[.1,14.4*q]],12,lehm);}
        for(const u of[-1,0,1]){const b=(u?5.4:6.8)*q,hh=(u?20:26)*q;rundum(u*14*q,5*q,4,[[b,-6],[b*.72,hh],[b*.5,hh+2*q],[.12,hh+7*q]],12,lehm,2);for(let j=0;j<5;j++)for(const e of[-1,0,1])quader(u*14*q+e*1.5*q,(4+j*4)*q,5*q+b*.62,.3*q+.05,(4+j*4)*q+.34*q,2.4*q,15,15,15,holzf);}}
      if(habes){const o=lm(sg*98,52,8,8);setz(o);for(const[x,q]of[[0,1],[-7,.6],[6,.45]]){quader(x,-6,0,6*q,1.5,5*q,12,12,12,lin(176,168,154));vier([x-1.6*q,1,.9*q],[x+1.6*q,1,.9*q],[x+1.1*q,34*q,.6*q],[x-1.1*q,34*q,.6*q],1,lin(178,172,160),[.1,0,.9,1]);vier([x+1.6*q,1,-.9*q],[x-1.6*q,1,-.9*q],[x-1.1*q,34*q,-.6*q],[x+1.1*q,34*q,-.6*q],1,lin(160,154,144),[.1,0,.9,1]);for(const e of[-1,1])vier([x+e*1.6*q,1,e*.9*q],[x+e*1.6*q,1,-e*.9*q],[x+e*1.1*q,34*q,-e*.6*q],[x+e*1.1*q,34*q,e*.6*q],12,lin(168,162,150));}}}
    else if(ind){const sa=lin(206,158,118),we=lin(230,220,200),spitz=(x,z,q,c)=>{quader(x,-7,z,13*q,3*q,13*q,12,12,12,c,6);const P2=[[7.6,3],[7.8,8],[7.4,13],[6.5,18],[5.2,23],[3.6,27],[3.8,27.8],[3.6,29],[1.2,30.4],[.5,33],[0,35]].map(a=>[a[0]*q,a[1]*q]);rundum(x,z,8,P2,12,c,3);for(let k=0;k<4;k++){const a=k*PI/2;rundum(x+Math.sin(a)*5.6*q,z+Math.cos(a)*5.6*q,6,[[2.6*q,2*q],[2.6*q,9*q],[1.8*q,14*q],[.5*q,17*q],[0,19*q]],12,c.map(v=>v*.95),2);}};
      let o=lm(sg*42,70,24,22);setz(o,sg*.05);quader(0,-8,0,44,3,38,12,12,12,sa,9);{const y0=ORT.y;ORT.y+=3;spitz(0,-9,1,sa);quader(0,0,4,13,8,12,4,4,null,sa,7);walmdach(0,8,4,13,12,5,12,sa,.6);quader(0,0,13,10,6,8,0,0,null,sa,7);walmdach(0,6,13,10,8.01,3.6,12,sa,.6);for(const u of[-1,1])for(const e of[-1,1])spitz(u*17,e*13,.36,sa);ORT.y=y0;}
      o=lm(-sg*58,62,22,17);setz(o);if(W.ep>=2){quader(0,-7,0,34,2,28,12,12,12,we,9);quader(0,2,0,24,13,20,5,4,3,W.ep>=3?we:sa,10);rundum(0,0,16,[[7,13],[7,16.6]],5,we,2);rundum(0,0,16,[[7.2,16.6],[8.2,19.6],[7.9,22.4],[6,25.6],[3,28],[.9,29.6],[0,33]],12,we,2);for(const u of[-1,1])for(const e of[-1,1]){rundum(u*9.4,e*7.6,8,[[2.3,13],[2.3,15.4],[2.7,16.8],[1.7,18.6],[0,20.4]],12,we,1);rundum(u*15.4,e*12.4,8,[[1.7,2],[1.4,21],[2.1,21.6],[2.1,22.4],[1.3,22.6],[1.3,25],[1.7,25.4],[0,28]],12,we,1);}}else{rundum(0,0,20,[[15,-6],[15,2.4],[12.6,2.6],[12.6,5],[11.4,9.6],[8.4,13.6],[4,16],[1.8,16.6],[1.8,18.6],[.4,19],[.4,24],[0,25]],12,we,3);for(const u of[-1,1])rundum(u*4.6,17,8,[[.7,-4],[.6,10],[.9,10.6]],12,sa);quader(0,8.6,17,13,9.4,.7,12,12,12,sa);quader(0,6.6,17,12,7.2,.6,12,12,12,sa);}
      for(const[x,t,q]of[[-sg*6,96,.62],[sg*108,54,.55],[-sg*112,82,.7]]){o=lm(x,t,10,10);setz(o);spitz(0,0,q,wahl([sa,we,putz[1]]));}}
    else if(ant){   // Tempel auf dem Burgberg, Theaterrund, Basilika
      let o=lm(sg*46,74,24,16);setz(o,sg*.18);quader(0,-8,0,40,3.4,25,12,12,12,stein,9);quader(0,3.4,0,34,5,20,12,12,12,stein,9);quader(0,5,-1,23,14,12,12,12,null,putz[2],8);for(let k=0;k<8;k++)for(const zz of[8.4,-9.4]){if(zz<0&&k>0&&k<7)continue;rundum(-14.4+k*4.1,zz,9,[[.92,5],[.9,5.35],[.72,5.5],[.6,13.3],[.86,13.7],[.86,14]],0,lin(218,208,188));}for(let k=1;k<5;k++)for(const xx of[-14.4,14.3])rundum(xx,8.4-k*3.6,9,[[.92,5],[.9,5.35],[.72,5.5],[.6,13.3],[.86,13.7],[.86,14]],0,lin(218,208,188));quader(0,14,-.5,32.4,15.8,19.6,0,0,null,lin(222,208,182));satteldach(0,15.8,-.5,31.4,19,4.6,8,dach[0],0,lin(222,208,182),.7);
      o=lm(-sg*66,48,22,18);setz(o);theater();
      o=lm(-sg*8,96,18,12);setz(o,-.1);quader(0,-6,0,30,9,13,4,0,null,putz[0],9);satteldach(0,9,0,30,13,3.8,8,dach[1],0,putz[0]);quader(0,9,0,22,12.5,7,0,0,null,putz[2],8);satteldach(0,12.5,0,22,7,2.4,8,dach[2],0,putz[2]);}
    else if(ori){   // Kuppelbau mit schlanken Türmen, Palast
      let o=lm(sg*40,66,22,18);setz(o);quader(0,-6,0,28,10,24,4,5,3,putz[2],10,putz[0]);rundum(0,0,16,[[8.4,10],[8.4,13.5]],5,putz[2],2);rundum(0,0,16,[[8.8,13.5],[8.6,16.5],[7.2,19.4],[4.6,21.6],[1.6,22.8],[.2,24.4]],12,W.ep>=2?kupfer:putz[0],2);if(W.ep>=1)for(const u of[-1,1]){rundum(u*15.5,10,8,[[1.9,-6],[1.5,24],[2.3,24.8],[2.3,26]],12,putz[2],1);rundum(u*15.5,10,8,[[1.2,26],[1.1,29.4],[1.5,29.6],[0,34]],12,putz[0],1);}
      o=lm(-sg*52,84,20,14);setz(o);quader(0,-6,0,34,12,16,4,5,3,putz[0],9,putz[1]);for(const u of[-1,1]){quader(u*15,-6,3,7,16.5,12,5,5,3,putz[3],8,putz[1]);zinnen(u*15-3.5,u*15+3.5,16.5,8.6,putz[3]);}zinnen(-11,11,12,7.6,putz[0]);}
    else{   // Hauptkirche, Burg oder Schloss, kleinere Kirchtürme
      const wand=lin(208,196,172);let o=lm(sg*30,64,18,24);setz(o,.06);const kh=nz?17:16;{quader(0,-6,-6,13,kh,34,12,1&&12,null,wand,8);satteldach2(0,kh,-6,13,34,nz?6:9,nz?10:wahl([9,10]),nz?schiefer:dach[0],wand);for(const u of[-1,1])quader(u*9.4,-6,-6,6,kh*.55,31,12,12,null,wand,8),vier([u*12.6,kh*.52,u>0?10:-22],[u*12.6,kh*.52,u>0?-22:10],[u*6.4,kh*.78,u>0?-22:10],[u*6.4,kh*.78,u>0?10:-22],10,nz?schiefer:dach[0]);
      for(const u of W.ep>=2?[-1,1]:[0]){const tx=u*7,tz=13,ty=W.ep>=2?33:27;quader(tx,-6,tz,7,ty,7,13,13,12,wand,8);if(nz){rundum(tx,tz,8,[[3.3,ty],[3.3,ty+3.6]],13,wand,1);rundum(tx,tz,12,[[3.8,ty+3.6],[4.1,ty+5],[2.9,ty+7.4],[1.1,ty+8.8],[.9,ty+11],[0,ty+14]],10,kupfer,1);}else rundum(tx,tz,W.ep>=2?8:4,[[4.4,ty],[0,ty+(W.ep>=2?19:9)]],10,schiefer,1);}
      if(nz){rundum(0,-14,12,[[7,kh],[7,kh+8]],5,wand,3);rundum(0,-14,14,[[7.6,kh+8],[7.3,kh+11.4],[5.4,kh+14.4],[2.4,kh+16.2],[1.6,kh+16.6],[1.5,kh+19.4],[0,kh+22]],10,kupfer,2);}}
      o=lm(-sg*58,92,24,16);setz(o,-sg*.1);if(nz){quader(0,-6,0,48,13,12,5,6,null,putz[0],16);walmdach(0,13,0,48,12,5,10,schiefer);for(const u of[-1,1]){quader(u*21,-6,4,10,15,18,6,6,null,putz[0],12);walmdach(u*21,15,4,10,18.01,5.4,10,schiefer);}quader(0,13,3.4,13,17,6.6,7,7,null,putz[2]);satteldach(0,17,3.4,13,7,2.8,10,schiefer,1,putz[2]);}
      else{quader(0,-6,-2,15,25,13,13,13,12,stein,8);for(const s of[-1,1])zinnen(-7.5,7.5,25,-2+s*6.1,stein);for(const u of[-1,1]){rundum(u*17,5,12,[[4.4,-6],[4.2,17],[4.8,17.8],[4.8,19.4]],13,stein,3);rundum(u*17,5,12,[[5.2,19.2],[0,27]],10,schiefer,2);quader(u*9,-6,6,15,12,2.4,12,12,12,stein,8);zinnen(u*9-7,u*9+7,12,7,stein);}}
      for(const[x,t,q]of[[sg*104,50,.62],[-sg*112,62,.7],[-sg*14,40,.5]]){o=lm(x,t,7,10);setz(o,(zf()-.5)*.3);const ky=11*q+3;quader(0,-5,-4,8*q+2,ky,16*q+3,2,2,null,wand,8);satteldach2(0,ky,-4,8*q+2,16*q+3,6*q+1,9,wahl(dach),wand);quader(0,-5,6*q+2,5,ky+12*q+3,5,13,13,12,wand,7);rundum(0,6*q+2,nz?10:4,nz?[[3,ky+12*q+3],[3,ky+12*q+5],[1.2,ky+12*q+7],[0,ky+12*q+10]]:[[3.6,ky+12*q+3],[0,ky+24*q+4]],10,nz?kupfer:schiefer,1);}}}
  function theater(){for(let k=0;k<20;k++){const a=k/20*TAU,b=(k+1)/20*TAU,R=17;for(let s=-1;s<3;s++){const u=s<0?-4:s*12.2/3,o=s<0?0:(s+1)*12.2/3;vier([Math.sin(a)*R,u,Math.cos(a)*R*.8],[Math.sin(b)*R,u,Math.cos(b)*R*.8],[Math.sin(b)*R,o,Math.cos(b)*R*.8],[Math.sin(a)*R,o,Math.cos(a)*R*.8],s<0?12:s<2?4:0,lin(220,202,170),[k%5/5,.05,k%5/5+.2,.98]);}vier([Math.sin(a)*R,12.2,Math.cos(a)*R*.8],[Math.sin(b)*R,12.2,Math.cos(b)*R*.8],[Math.sin(b)*R*.6,2,Math.cos(b)*R*.48],[Math.sin(a)*R*.6,2,Math.cos(a)*R*.48],12,stein,null,.8);}}
  function satteldach2(mx,y,mz,b,t,hh,zd,col,cg){const ue=.6,x0=mx-b/2-ue,x1=mx+b/2+ue,z0=mz-t/2-ue,z1=mz+t/2+ue;vier([x1,y-.4,z1],[x1,y-.4,z0],[mx,y+hh,z0],[mx,y+hh,z1],zd,col);vier([x0,y-.4,z0],[x0,y-.4,z1],[mx,y+hh,z1],[mx,y+hh,z0],zd,col,null,.94);for(const[zz,s]of[[mz+t/2,1],[mz-t/2,-1]])vier([mx-s*b/2,y,zz],[mx+s*b/2,y,zz],[mx,y+hh*.98,zz],[mx,y+hh*.98,zz],12,cg,[.2,.2,.8,.8]);}
  if(NZL){pZurueck(nzP);ORTE_LM.slice(nzO).forEach((o,i)=>{if(o[2]<-300)return;const[rb,rt]=i===0?[18,24]:i===1?[24,16]:[7,10],k=o[3];NZG.push({art:['kirche','palais','kapelle','speicher','wirtshaus'][i],x:o[0],y:o[2],z:o[1],ry:o[4],w:rb*1.72*k,d:rt*1.72*k});});}
  // Straßen quer durch die Zeilen (gerade in der Antike, krumm im Mittelalter), dazu ein bis zwei kleine Plätze
  const krumm=!sv||ant&&!ori?0:nz?1.5+vz()*2:3+vz()*4,kw=.018+vz()*.022,kp=vz()*TAU,GAS=[],PL=[];if(sv&&!holz){for(let k=0,n=2+(vz()*3|0);k<n;k++)GAS.push([(k-(n-1)/2)*(300/n)+(vz()-.5)*50,(vz()-.5)*(ant?.12:.7),2.6+vz()*2.2]);for(let k=0,n=1+(vz()*2|0);k<n;k++)PL.push([(vz()<.5?-1:1)*(70+vz()*70),(WA?92:44)+vz()*44,9+vz()*6]);
    const f=[.93+vz()*.12,.93+vz()*.10,.90+vz()*.14],g=[.88+vz()*.22,.90+vz()*.16,.90+vz()*.18];for(const c of putz)for(let i=0;i<3;i++)c[i]*=f[i];for(const c of dach)for(let i=0;i<3;i++)c[i]*=g[i];}
  const gasse=(x,t,b)=>GAS.some(q=>Math.abs(x-q[0]-q[1]*(t-60))<q[2]+b/2)||PL.some(q=>Math.abs(x-q[0])<q[2]+b/2&&Math.abs(t-q[1])<q[2]);
  const hausBau=(x,y,z,ry,b,tb,hh,r,t)=>{ort(x,y,z,ry);const nz0=NZL&&pStand();const hf=ANTIK?hh*1.35:hh,brand=scha>.1&&r<6&&zf()<scha*.16;if(brand)FEUER.push([x,y,z,b,hf]);if(r<7&&t>30)HAEUS.push([x,y,z,b,hf]);
        if(NEUH){const c_=brand?[.12,.11,.10]:wahl(HPUTZ);NEUH.push({x,y,z,ry,b,t:tb,h:hh,c:c_,pi:brand?-1:HPUTZ.indexOf(c_)});return;}const c=brand?wahl(putz).map(v=>v*.3):wahl(putz),vo=zf()<.16,f=(vo?4:0)+(zf()*4|0),giebelvorn=!eck&&!holz&&zf()<(nz?.12:.42);
        quader(0,-5,0,b,hh,tb,f,(zf()*4)|0,ori?3:null,c,0,putz[1]);if(ori){quader(0,hh,tb/2-.2,b,hh+.7,.4,3,3,3,c);if(zf()<.35)quader(b*.2,hh,-tb*.2,b*.4,hh+2.4,tb*.4,1,1,3,wahl(putz),0,putz[1]);if(!afr&&zf()<.12)rundum(-b*.2,0,10,[[2.2,hh],[2.1,hh+1],[1.3,hh+2],[0,hh+2.6]],12,putz[2],1);}
        else if(KOR){schweif(0,hh,0,b,tb,tb*.40,8,brand?lin(58,50,46):wahl(dach),1.05,.34);quader(0,-.6,tb/2+.12,b+.3,.55,.3,12,12,12,stein);if(t<30)quader(b/2+.35,-.3,-tb*.2,.55,hh*.72,.55,12,12,12,lin(150,140,128));}   // Steinsockel und Ondol-Kamin
        else if(CNN)satteldach(0,hh,0,b,tb,tb*.34,8,brand?lin(58,50,46):wahl(dach),12,c,.3);
        else if(CNS){satteldach(0,hh,0,b,tb,tb*.34,8,brand?lin(58,50,46):wahl(dach),12,c,.25);if(!brand)for(const e of[-1,1])for(const[q,o]of[[.82,.45],[.42,tb*.26+.5]]){quader(e*(b/2+.02),hh-.2,0,.32,hh+o,tb*q+.3,12,12,12,c);quader(e*(b/2+.02),hh+o,0,.5,hh+o+.17,tb*q+.6,8,8,8,dach[1]);}}   // Stufengiebel
        else if(osa)schweif(0,hh,0,b,tb,tb*(sea?.62:.42),8,brand?lin(58,50,46):wahl(dach),jap?.7:.9,.28);else if(meso&&zf()<.62){quader(0,hh,0,b+.3,hh+.8,tb+.3,3,3,3,c,0,putz[3]);}else if(ame)satteldach(0,hh,0,b,tb,tb*(andn?.62:.5),11,brand?lin(58,50,46):wahl(dach),3,c.map(v=>v*.55),.7);
        else if(giebelvorn)satteldach2(0,hh,0,b,tb,b*(nz?.42:.62),zDach(),brand?lin(58,50,46):wahl(dach),c);else if(ant&&zf()<.5)walmdach(0,hh,0,b,tb,tb*.2,8,wahl(dach));else satteldach(0,hh,0,b,tb,tb*(ant?.2:holz?.62:nz?.44:.52),zDach(),brand?lin(58,50,46):wahl(dach),3,c);
        if(!ori&&!ame)vier([-b/2-.05,hh-.75,tb/2+.04],[b/2+.05,hh-.75,tb/2+.04],[b/2+.05,hh,tb/2+.04],[-b/2-.05,hh,tb/2+.04],12,c,[.1,.1,.2,.2],.42);   // Schatten unter der Traufe
        vier([-b/2-.08,-1,tb/2+.06],[b/2+.08,-1,tb/2+.06],[b/2+.08,.75,tb/2+.06],[-b/2-.08,.75,tb/2+.06],12,c,[.3,.3,.45,.4],.6);   // Sockel
        if(!eck&&!holz&&zf()<.7){const sx=(zf()-.5)*b*.6,sy=hh+tb*.42;quader(sx,hh,-tb*.12,.95,sy+1.6,.95,12,12,12,lin(150,112,92));}
        if(nz&&!giebelvorn&&zf()<.5)for(const u of[-.25,.25]){quader(u*b,hh+.7,tb*.27,1.5,hh+2.3,2,2,2,null,c);satteldach2(u*b,hh+2.3,tb*.27,1.5,2,.8,10,schiefer,c);}
        if(NZL){pZurueck(nz0);NZL.push({x,y,z,ry,b,t:tb,h:hh,brand});}};
  /* Umland der großen Stadt: Häuser laufen in den Instanzen der Stadt mit, Obstbäume in den Baumgruppen, der Rest steht im Kleinkram-Netz */
  const umlandBau=(NEUH,BAEU,HPUTZ)=>{const y=(x,z)=>hoeheMin(x,z,2.6)-.05,hs=(v,u,w,b,t,h,r,dr)=>{const c=Math.cos(v.ry),s=Math.sin(v.ry),x=v.x+u*c+w*s,z=v.z-u*s+w*c,p=(v.k*31+u*7|0)&7;NEUH.push({x,y:y(x,z),z,ry:v.ry+(dr||0),b,t,h,r,c:HPUTZ[p],pi:p});};
    for(const v of VORST){if(v.art==='huette')hs(v,0,0,v.b,v.t,v.h,.05+.3*v.k);else if(v.art==='schenke')hs(v,0,0,8.2,7,6.2,.7);else if(v.art==='landgut'){hs(v,0,-3.6,9.6,5.6,7.3,.7);hs(v,-6,1.6,6,4.6,4.6,.3,PI/2);hs(v,6,-.6,5,4.4,4.6,.3,-PI/2);}
      if(v.art==='obst')for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if((v.k*97+i*5+j*3|0)%6===0)continue;const x=v.x+i*4.6+j*.5,z=v.z+j*4.3;BAEU.push([ant?'olive':'laub',x,H(x,z),z,.34+.10*((v.k*13+i+j*2)%1+1)%1*.2,i*2.1+j]);}
      if(v.art==='landgut')for(const e of[-1,1]){const x=v.x+e*10,z=v.z+8;BAEU.push(['zypresse',x,H(x,z),z,.5,e]);}}};
  const LTYP=RI?STADTBAU.umlandTyp({ep:W.ep,art:W.art,stil,klima:GKL,flora:FLO,kultur:GEL.kultur,breite:GEL.breite,laenge:GEL.laenge}):null;
  const BAEU=[];if(RI){PL.length=0;const y=boden(0),mass=()=>[holz?5+zf()*4:ant?6+zf()*4:nz?7+zf()*4:5+zf()*3.2,holz?4.8:5.8+zf()*1.7,holz?2.8:ori?4.4+(zf()*(afr?2:3)|0)*2.7:osa?4+(zf()*1.9|0)*3:ame?3.6+(zf()*1.4|0)*2.4:ant?4.6+(zf()*2.2|0)*2.7:6+(zf()*2|0)*2.4],setzH=(x,z,ry,b,tb,hh)=>{const o=passt(x,z,ry,b,tb,.05);if(!o)return false;BOX.push(o);hausBau(x,y,z,ry,b,tb,hh,2,60);return true;};
   if(NEUH){for(const h of PLANA.haeuser){hausBau(h.x,y,h.z,h.ry,h.hb*2,h.ht*2,h.h,2,60);NEUH[NEUH.length-1].r=h.r;}
    for(const h of PLANA.hof)if(h.art==='baum'||h.art==='garten'&&h.r>2.6&&zf()<.35)BAEU.push([PALM||AKAZ?'pinie':ant?(zf()<.45?'zypresse':zf()<.6?'olive':'pinie'):'laub',h.x+(h.art==='baum'?0:h.r*.8),y,h.z,.40+zf()*.24,zf()*TAU]);
    VORST=LTYP?[]:GROSSE?STADTBAU.umland(RI,WA.s,GEL.mauer.form==null?GSAAT:GEL.mauer.form|0,[FELD_X+36,FELD_Z+30],W.ep):STADTBAU.vorstadt(RI,WA.s,GEL.mauer.form==null?GSAAT:GEL.mauer.form|0,[HX-8,HZ-8]);
    if(GROSSE&&!LTYP)umlandBau(NEUH,BAEU,HPUTZ);else for(const v of VORST)if(v.art==='huette')NEUH.push({x:v.x,y:hoeheMin(v.x,v.z,2.6)-.05,z:v.z,ry:v.ry,b:5.2+v.k*1.4,t:4.8,h:3.2,r:.05,c:HPUTZ[(v.k*8)|0],pi:(v.k*8)|0});
   }else{
    for(const a of RI.stra)for(const s of[-1,1])for(let l=RI.PR+3;l<(GROSSE?RI.rmax:92);){const[b,tb,hh]=mass(),[mx,mz,tx,tz]=RI.st(a,l+b/2),ex=-tz*WA.s*s*-1,ez=tx*WA.s*s*-1,f=RI.SB+tb/2+.15+(holz?zf()*1.2:zf()*.45),x=mx+ex*f,z=mz+ez*f;l+=setzH(x,z,Math.atan2(-ex,-ez)+(holz?(zf()-.5)*.3:RI.plan?0:(zf()-.5)*.10),b,tb,hh)?b+(zf()<.15?2.2:.12):1.2;}   // Zeilen an den Straßen
    if(GROSSE)for(const g of RI.gas)for(const e of[-1,1]){let i=1,q=0;while(i<g.P.length){const A=g.P[i-1],B=g.P[i],n=Math.hypot(B[0]-A[0],B[1]-A[1])||1,[b,tb,hh]=mass(),tx=(B[0]-A[0])/n,tz=(B[1]-A[1])/n,f=e*(g.b+tb/2+.2),l=q+b/2,x=A[0]+tx*l+tz*f,z=A[1]+tz*l-tx*f;q+=setzH(x,z,Math.atan2(-tz*e,tx*e),b,tb,hh)?b+.15:1.3;while(i<g.P.length){const m=Math.hypot(g.P[i][0]-g.P[i-1][0],g.P[i][1]-g.P[i-1][1]);if(q<m)break;q-=m;i++;}}}   // Zeilen an den Gassen der großen Stadt
    const QV=GROSSE?RI.rmax:90;if(RI.plan&&!GROSSE)for(let u=-90;u<90;u+=9.4)for(let v=-90;v<90;){const[b,tb,hh]=mass(),w=RI.dreh,U=u+((Math.round(v/30)&1)?.4:0),V=v+b/2,co=Math.cos(w),si=Math.sin(w),px_=V*co+U*si,pz_=-V*si+U*co;v+=setzH(RI.cx+px_,RI.cz-WA.s*pz_,Math.atan2(si,-WA.s*co)+((Math.round(u/9.4)&1)?PI:0),b,Math.min(tb,7),hh)?b+(zf()<.12?2.4:.12):1.4;}   // geplante Stadt: Baublöcke im Raster
    for(let row=0;row<6;row++)for(let s=-RI.L/2;s<RI.L/2;){const[b,tb,hh]=mass(),d=RI.GA+tb/2+.2+row*(7+(holz?2:1.0)),A=RI.pos(s+b/2,d-1),B=RI.pos(s+b/2,d+1),u=row%2?-1:1;s+=(zf()>.06+(holz?.25:0)&&setzH((A[0]+B[0])/2,(A[1]+B[1])/2,Math.atan2((A[0]-B[0])*u,(A[1]-B[1])*u),b,tb,hh))?b+(zf()<.12?2.6:.15):1.3;}   // Zeilen entlang der Mauergasse und dahinter
    for(let k=0;k<(GROSSE?16000:7000);k++){const a=zf()*TAU,q=GROSSE?QV*Math.sqrt(zf()):12+zf()*82,x=RI.cx+Math.sin(a)*q,z=RI.cz+Math.cos(a)*q,g=zf();if(RI.haus(x,z,-1.2)<=0)continue;if(k<4200||g<.42){const gr=k<2000?1.45:k<4200?1.1:.85,b=(3.8+zf()*2.6)*gr;setzH(x,z,(RI.plan?RI.dreh*WA.s*-1:Math.atan2(RI.cx-x,RI.cz-z)+(zf()-.5)*.5)+(zf()*4|0)*PI/2,b,(3.6+zf()*1.3)*gr,2.6+zf()*(holz?.6:2.2));}
      else if(g<.68){const b=2.6+zf()*3,tb=2.4+zf()*2,ry=a+(zf()*2|0)*PI/2,o=passt(x,z,ry,b,tb,.1);if(!o)continue;BOX.push(o);ort(x,y,z,ry);for(const u of[-1,1]){quader(u*b/2,-.3,0,.22,.85,tb,12,12,12,holz?holzf:stein);quader(0,-.3,u*tb/2,b,.85,.22,12,12,12,holz?holzf:stein);}const n=Math.max(2,Math.round(tb/.8));for(let i=0;i<n;i++){const z0=-tb/2+(i+.5)*tb/n;quader(0,-.1,z0,b-.5,.22,tb/n*.55,16,16,16,lin(96,76,54));for(let u=-b/2+.5;u<b/2-.3;u+=.62)ballen(u,.42,z0,.24+zf()*.12,.26,lin(76+zf()*40,104+zf()*24,52));}}   // Küchengärten mit Mäuerchen
     else{const o=passt(x,z,0,2.4,2.4,0);if(!o)continue;BOX.push(o);{BAEU.push([PALM||AKAZ?'pinie':ant?(zf()<.45?'zypresse':zf()<.6?'olive':'pinie'):ori&&!afr&&!ind?(zf()<.6?'zypresse':'olive'):'laub',x,y,z,.42+zf()*.26,zf()*TAU]);continue;}ort(x,y,z,zf()*3);ORT.k=.62+zf()*.3;PALM?(rundum(0,0,5,[[.4,-2],[.25,8]],15,holzf),rundum(0,0,7,[[.3,7.4],[3,6.6],[2.2,8.4],[0,9.2]],11,lin(84,104,58),1)):baum(ant&&zf()<.5||ori&&!afr&&!ind&&zf()<.7);}}
   }RI.box=BOX;
    if(LTYP){const SP=[];if(WA.nz)for(const b of WA.BT){const u=Math.sign(b.x),Q=[[b.x,b.d],[u*(Math.abs(b.x)-13),b.d+2],[u*66,b.d+16],[u*96,b.d+30],[u*60,b.d+44]];SP.push([b.x,wandZ(b.d),15]);for(let i=1;i<4;i++)for(let k=0;k<=4;k++)SP.push([Q[i][0]+(Q[i+1][0]-Q[i][0])*k/4,wandZ(Q[i][1]+(Q[i+1][1]-Q[i][1])*k/4),5]);}   // Laufgräben und Batterien freihalten
      VORST=STADTBAU.land({sperr:SP,RI,saat:GEL.mauer.form==null?GSAAT:GEL.mauer.form|0,gross:[FELD_X+36,FELD_Z+30],typ:LTYP,ep:W.ep,big:!!GROSSE,hart:ANTIK&&!!GROSSE,nass:(x,z)=>WF(x,z)>.2||!!(LP&&LP.ks&&kuestS(x,z)>-12)});   // Umland je Kulturraum (28.12.), gemalt in dieses Netz; hart nur, wo es schon vorher Hindernisse gab
      STADTBAU.malen(VORST,{ort,lage:()=>ORT,quader,vier,satteldach,walmdach,schweif,rundum,ballen,H,lin,stein,putz,dach,holzf,z:zf,BAEU,typ:LTYP,kahl:GKL==='schnee'||WET==='schnee'});ort(0,0,0,0);}}
  const reihen=RI?0:(holz?5:8)+(WA?4:0);for(let r=0;r<reihen;r++){const t0=11+r*(holz?15:12.5)+r*r*.25,X=holz?150:235-(WA?0:r*4);
    for(let x=-X+zf()*8;x<X;){const b=(holz?7+zf()*7:ant?9+zf()*6:nz?9+zf()*7:7+zf()*5.5),t=t0+(zf()-.5)*(holz?7:2.6)+krumm*Math.sin(x*kw+kp),tb=(holz?5.5:8)+zf()*2.4,hh=(holz?2.8:ori?4.4+(zf()*(afr?2:3)|0)*2.7:osa?4+(zf()*1.9|0)*3:ame?3.6+(zf()*1.4|0)*2.4:ant?5+(zf()*2.4|0)*2.8:nz?8.5+(zf()*2.5|0)*2.6:6.2+(zf()*2.3|0)*2.4);x+=b/2;
      if(!platzfrei(x,t)&&frei(x,t,b)&&!gasse(x,t,b)&&zf()>(holz?.42:.05+r*.012)){const z=lz(x)+dz*t,y=boden(x)+hang(t);const ry_=vorn+(holz?(zf()-.5)*1.6:(zf()-.5)*.07);hausBau(x,y,z,ry_,b,tb,hh,r,t);}
      x+=b/2+(zf()<.13?3.5+zf()*3:holz?4+zf()*8:.15);}
    for(let k=0;k<(holz?9:7);k++){const x=(zf()-.5)*X*1.8,t=t0+6.2;
      if(!PALM&&!(platzfrei(x,t)||!frei(x,t,4))){ort(x,boden(x)+hang(t),lz(x)+dz*t,zf()*3);baum(ant&&zf()<.5||ori&&!afr&&!ind&&zf()<.7);continue;}if(platzfrei(x,t)||!frei(x,t,4))continue;ort(x,boden(x)+hang(t),lz(x)+dz*t,zf()*3);const q=2+zf()*1.5,gc=wahl([lin(74,86,50),lin(86,96,56),lin(64,78,48)]);PALM?(rundum(0,0,5,[[.4,-2],[.25,8]],15,holzf),rundum(0,0,7,[[.3,7.4],[3,6.6],[2.2,8.4],[0,9.2]],11,lin(84,104,58),1)):ant||ori&&!afr&&!ind?rundum(0,0,6,[[.4,-2],[1.25,2],[1,6.5],[0,10.5]],11,lin(62,76,50),1):rundum(0,0,7,[[.4,-2],[.4,2.4],[q,4],[q*1.1,6],[q*.6,8.4],[0,9.2]],11,gc,1);}}
  for(const[x,t,r]of PL){if(!frei(x,t,6))continue;ort(x,boden(x)+hang(t),lz(x)+dz*t,0);const c1=lin(206,196,176);rundum(0,0,10,[[2.3,-1],[2.3,.8],[1.9,.82],[1.85,.5]],12,c1,2);rundum(0,0,10,[[1.86,.52],[0,.54]],12,lin(86,120,128));rundum(0,0,6,[[.3,.2],[.26,2.2],[.6,2.5],[0,2.9]],12,c1,1);
    for(let k=0;k<5;k++){const a=k/5*TAU+vz();ort(x+Math.cos(a)*r*.72,boden(x)+hang(t),lz(x)+dz*t+Math.sin(a)*r*.6,vz()*3);if(PALM)rundum(0,0,5,[[.4,-2],[.25,8]],15,holzf),rundum(0,0,7,[[.3,7.4],[3,6.6],[2.2,8.4],[0,9.2]],11,lin(84,104,58),1);else baum(ant||ori&&!ind);}}
  // Denkmal bzw. Brunnen am hinteren Rand des Platzes (25.12.)
  if(WA&&!holz&&FE.innen!=='zitadelle'&&(CNW||!(NEUH&&!ANTIK))){if(RI){const T=[...RI.stra].sort((a,b)=>a-b),a=(T[0]+T[1])/2,q=Math.min(RI.PR+.5,RI.mr(a)-3.4);ort(RI.cx+Math.sin(a)*q,boden(0),RI.cz-WA.s*Math.cos(a)*q,vorn);ORT.k=.8;}else ort(0,boden(0),wandZ(86),vorn);const c1=lin(214,204,184),br=lin(92,104,82);
    if(MB){MB.brunnen();}
    else if(ori||osa||afr||ame){rundum(0,0,8,[[4.6,-.6],[4.6,.32],[3.9,.34],[3.9,1.15],[3.5,1.18],[3.45,.8]],12,c1,2);rundum(0,0,8,[[3.46,.82],[0,.86]],12,lin(86,120,128));rundum(0,0,8,[[.55,.4],[.42,2.1],[1.5,2.5],[1.55,2.75],[.3,2.7],[.22,3.7],[0,4.0]],12,c1,2);}
    else{for(let k=0;k<3;k++)quader(0,k?k*.42:-.6,0,7.2-k*1.3,(k+1)*.42,7.2-k*1.3,12,12,12,c1,3);quader(0,1.26,0,2.7,3.7,2.7,12,12,12,c1,3);quader(0,3.7,0,3.2,4.1,3.2,12,12,12,c1);
      if(W.ep>=3)rundum(0,0,4,[[1.15,4.1],[.78,13.2],[0,14.4]],12,c1,3);else{rundum(0,0,12,[[1.05,4.1],[.86,4.5],[.7,11.7],[.9,12.1],[.9,12.4],[0,12.42]],12,c1,3);rundum(0,0,7,[[.5,12.4],[.42,13.2],[.55,14.1],[.24,14.5],[.27,14.85],[0,15.1]],12,br,1);rundum(.62,.1,5,[[.12,13.7],[.09,15.4],[0,15.5]],12,br,1);}}}
  // Hang unter der Stadt, damit hinter der Mauer keine Lücke bleibt
  const HANG0=P.length/3;
  if(!RI)for(let i=-16;i<16;i++)for(let j=0;j<4;j++){const q=(a,b)=>{const x=a*seg,t=3+b*32;return[x,boden(x)+hang(t)-.75,lz(x)+dz*t];};ort(0,0,0,0);const a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);dz<0?vier(a,b,c,d,11,lin(150,134,104),[.05,.05,.95,.95],.75):vier(b,a,d,c,11,lin(150,134,104),[.05,.05,.95,.95],.75);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.95,metalness:0,side:THREE.DoubleSide}));m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!!WA;scene.add(m);m.userData.dreiecke=P.length/9;
  for(const a of new Set(BAEU.map(q=>q[0]))){const L=BAEU.filter(q=>q[0]===a),V=NEARGEO[a];V.forEach((g,vi)=>{const K=L.filter((_,i)=>i%V.length===vi);if(!K.length)return;const im=new THREE.InstancedMesh(g,matLaub,K.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),c=new THREE.Color();im.customDepthMaterial=matLaubTiefe;
    K.forEach((q,i)=>{const s=q[4]*(a==='zypresse'?1.1:1);M.compose(new THREE.Vector3(q[1],q[2]-.1,q[3]),Q.setFromAxisAngle(Y,q[5]),new THREE.Vector3(s,s*(.95+(i%3)*.08),s));im.setMatrixAt(i,M);const v=.80+(i*.37%1)*.28;im.setColorAt(i,c.setRGB(v,v*.98,v*.9));});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);});}

  /* Stadtmaterial: Relief, nasse oder verschneite Flächen, Schein der Brände auf den Häusern, nachts Licht in den Fenstern */
  const schnee=WET==='schnee'||GKL==='schnee',nassW=WET==='regen';
  if((new URLSearchParams(location.search).get('g')||'')!=='niedrig'){m.material.normalMap=relief;m.material.normalScale=new THREE.Vector2(1.15,1.15);}
  m.material.onBeforeCompile=q=>{q.uniforms.uBrf={value:BRF};q.uniforms.uTb=UWT;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNw;varying vec3 vNn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNw=position;vNn=normal;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vNw;varying vec3 vNn;uniform vec4 uBrf[12];uniform float uTb;float sh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float sn1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>','#include <color_fragment>\n{float gr=sn1(vNw.xz*.35+vNw.y*.21)*.6+sn1(vNw.xz*1.7+vNw.yy*1.3)*.4;diffuseColor.rgb*=.86+.28*gr;'+(schnee?'float up=smoothstep(.30,.62,vNn.y+(gr-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),up*.92);':nassW?'diffuseColor.rgb*=.70;':'')+'}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(nassW?'roughnessFactor=mix(.62,.30,smoothstep(.3,.9,vNn.y));':''))
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 gl=vec3(0.);for(int i=0;i<12;i++){float a=smoothstep(0.,14.,uTb-uBrf[i].w);if(a<=0.)continue;vec3 v=uBrf[i].xyz-vNw;float d2=dot(v,v);gl+=vec3(1.,.40,.11)*a*(.86+.14*sin(uTb*9.+float(i)*2.))*(.35+.65*max(0.,dot(normalize(v),vNn)))/(1.+d2*.022);}totalEmissiveRadiance+=diffuseColor.rgb*(gl*${NACHT?'1.9':'.75'}+vec3(${NACHT?'.0':'.055,.058,.066'})); }
${NACHT?"{vec3 z=floor(vNw/vec3(2.6,2.7,2.6)+.37);float h=fract(sin(dot(z,vec3(12.9898,78.233,37.719)))*43758.5453),l=dot(texture2D(map,vUv).rgb,vec3(1.));totalEmissiveRadiance+=vec3(1.,.34,.07)*step(.66,h)*smoothstep(.255,.285,l)*(1.-smoothstep(.36,.44,l))*(.55+.75*fract(h*31.));}":''}`);};m.material.customProgramCacheKey=()=>'stadt3'+(NACHT?1:0)+(schnee?1:0)+(nassW?1:0);
  if(MB)MB.blick(m);
  const BOX4=RI&&RI.box&&RI.box.map(b=>({x:b.x,z:b.z,c:b.c,s:b.s,hb:b.hb,ht:b.ht,ry:Math.atan2(b.s,b.c)}));
  if(NZL&&NZL.length){const N=HAUSNZ.bauen(NZL,NZG,{RI,s:WA.s,yb:H(0,wandZ(40))+.03,box:BOX4,saat:GSAAT*31+W.ep,Z:{zeit:UWT,brand:BRF,nacht:NACHT,schnee,nass:nassW,himmel:LICHT_ALT?null:UHIM,boden:boden(0)}});
    N.netz.layers.enable(2);scene.add(N.netz);scene.add(N.schatten);GMATS.push(N.mat);TEXS.push(...HAUS.stapel);}
  if(HNEU&&!ori&&!(new URLSearchParams(location.search).get('boden')==='alt')){const M=HAUSNZ.boden({RI,s:WA.s,H,box:BOX4||[],ant:W.ep===0,gross:!!GROSSE,HX:HX-2,HZ:HZ-2,saat:GSAAT*17+5});M.layers.enable(2);scene.add(M);GMATS.push(M.material);window._nzb=M.userData.boden;}
  let KRN=null;function KRAMB(){   // Höfe, Marktstände, Gärten und Vorstadt: zwei feste Netze, ein Material
    if(KRN){for(const m of KRN.netze){scene.remove(m);m.geometry.dispose();}KRN.mat.dispose();}const _t0=performance.now();
    const wege=[...RI.tor].map(i=>{const L=[];for(let d=17;d<(GROSSE?104:76);d+=2.6){const p=RI.pos(i*RI.seg+Math.sin(d*.07+i)*d*.10,-d);if(Math.abs(p[1])<HZ-8)L.push(p.slice());}return L;});
    KRN=STADTBAU.kram({A:PLANA,RI,s:WA.s,yb:H(0,wandZ(40))+.03,H,vor:VORST.filter(v=>!v.atlas),wege,saat:GSAAT*31+W.ep,antik:ANTIK||CNA,lehm:CNA,denkmal:ANTIK&&FE.innen!=='zitadelle',Z:{zeit:UWT,brand:BRF,nacht:NACHT,schnee,nass:nassW,himmel:LICHT_ALT?null:UHIM,boden:boden(0)}});
    for(const m of KRN.netze)scene.add(m);GMATS.push(KRN.mat);window._kram=[KRN.dreiecke,Math.round(performance.now()-_t0)];}
  /* Mittelalter: Fachwerk, Byzanz, Süden oder Orient je nach Kultur der Verteidiger (bekannt erst mit der Aufstellung) */
  if(NEUH&&NEUH.length&&!ANTIK&&!CNA){let bauIst;HANTIK=roster=>{const n={},s=GEL.mauer.seite?1:0;for(const r of roster||[])if(r.s===s&&r.kultur)n[r.kultur]=(n[r.kultur]||0)+(r.tag==='gen'?3:1);
      const q=new URLSearchParams(location.search).get('bau'),bau=q?(q==='nord'?null:q):STADTBAU.mixWahl({kultur:Object.keys(n).sort((a,b)=>n[b]-n[a])[0],orient:ori,klima:GKL}),O={zeit:UWT,brand:BRF,nacht:NACHT,schnee,nass:nassW,himmel:LICHT_ALT?null:UHIM,boden:boden(0)},_t0=performance.now();
      if(HSTADT){if(bau===bauIst)return;for(const o of HSTADT.meshes)scene.remove(o);HSTADT.weg();}bauIst=bau;
      for(const h of NEUH)if(h.kirche)h.c=bau?STADTBAU.mixPutz(bau,0):[1,1,1];
      if(bau)for(const h of NEUH)if(h.pi>=0){h.c=STADTBAU.mixPutz(bau,h.pi);h.r=Math.max(.55,h.r);}
      else for(const h of NEUH)if(h.pi>=0){h.c=HPUTZ[h.pi];if(h.r0!=null)h.r=h.r0;}
      HSTADT=bau?STADTBAU.mix(NEUH,O,bau):HAUS.stadt(NEUH,O);HSTADT.det=HANDY?.7:1;HSTADT.bau=bau;window._hz=Math.round(performance.now()-_t0);for(const o of HSTADT.meshes)scene.add(o);GMATS.push(...HSTADT.mat);TEXS.push(...HAUS.stapel);KRAMB();};
    for(const h of NEUH)h.r0=h.r;}
  if(CNA&&NEUH.length)HANTIK=()=>HANCN.beginn(NEUH,{zeit:UWT,brand:BRF,nacht:NACHT,schnee,nass:nassW,himmel:LICHT_ALT?null:UHIM,boden:boden(0)},KRAMB);
  /* Antike: Bauweise nach Kultur der Verteidiger, erst mit der Aufstellung bekannt */
  if(ANTIK&&NEUH.length)HANTIK=roster=>{if(HSTADT){for(const o of HSTADT.meshes)scene.remove(o);HSTADT.weg();HSTADT=null;}
    const n={},s=GEL.mauer.seite?1:0;for(const r of roster)if(r.s===s&&r.kultur)n[r.kultur]=(n[r.kultur]||0)+(r.tag==='gen'?3:1);
    const kultur=Object.keys(n).sort((a,b)=>n[b]-n[a])[0],bau=new URLSearchParams(location.search).get('bau')||HAUSAN.bauweise(kultur,ori),_t0=performance.now();
    for(const h of NEUH)if(h.pi>=0)h.c=HAUSAN.putz(bau,h.pi);
    HSTADT=HAUSAN.stadt(NEUH,{zeit:UWT,brand:BRF,nacht:NACHT,schnee,nass:nassW,himmel:LICHT_ALT?null:UHIM,boden:boden(0)},bau);HSTADT.det=HANDY?.7:1;HSTADT.bau=bau;window._hz=Math.round(performance.now()-_t0);for(const o of HSTADT.meshes)scene.add(o);GMATS.push(...HSTADT.mat);TEXS.push(...HAUS.stapel);KRAMB();};
  const brfSetzen=K=>{K.filter(q=>q[5]<1e5).slice(-12).forEach((q,i)=>BRF[i].set(q[0],q[1]+q[4]+2.5,q[2],q[5]));};m.userData.hang0=HANG0;
  // Trefferpunkt auf der Feldseite der Mauer für verirrte Kanonenkugeln
  const PFBAU=()=>{const N=512,K=14,c=[],h=new Float32Array(N*N),a=new Uint8Array(N*N*4),nm=new Uint8Array(N*N*4),la=holz||CNW?.25:1;for(let k=0;k<K*K;k++)c.push([(k%K+.5+(zf()-.5)*.78)/K*N,((k/K|0)+.5+(zf()-.5)*.78)/K*N,zf(),zf()]);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const gx=x/N*K|0,gy=y/N*K|0;let d1=1e9,d2=1e9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const ii=(gx+i+K)%K,jj=(gy+j+K)%K,q=c[jj*K+ii];let dx=Math.abs(q[0]-x),dy=Math.abs(q[1]-y);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const e=Math.sqrt(dx*dx+dy*dy);if(e<d1){d2=d1;d1=e;id=jj*K+ii;}else if(e<d2)d2=e;}
        const t=x/N,u=y/N,w=(p,q)=>{const A=vn(x*p,y*p+q),B=vn((x-N)*p,y*p+q),C=vn(x*p,(y-N)*p+q),E=vn((x-N)*p,(y-N)*p+q);return(A*(1-t)+B*t)*(1-u)+(C*(1-t)+E*t)*u;},n1=w(.16,3),n2=w(.035,20),e=(d2-d1)*.5+(n1-.5)*3,st=Math.max(0,Math.min(1,(e-.3)/2.6)),q=c[id],o=(y*N+x)*4,g0=Math.random()-.5;
        h[y*N+x]=st*(1+(q[3]-.5)*.5)*la+n1*.22+g0*.05;const v=(150+q[2]*46+(n1-.5)*34+(n2-.5)*36+g0*14)*(.9+.1*st),er=[128+n1*30+g0*16,111+n1*26+g0*14,86+n1*20+g0*12],m=st*la*(n2>.66?Math.max(.35,1-(n2-.66)*3.4):1);a[o]=er[0]+(v-er[0])*m;a[o+1]=er[1]+(v-5-er[1])*m;a[o+2]=er[2]+(v-15-er[2])*m;a[o+3]=255;}
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const H0=(i,j)=>h[((y+j+N)%N)*N+(x+i+N)%N],dx=(H0(-1,0)-H0(1,0))*1.5,dy=(H0(0,-1)-H0(0,1))*1.5,l=Math.hypot(dx,dy,1),o=(y*N+x)*4;nm[o]=128+127*dx/l;nm[o+1]=128+127*dy/l;nm[o+2]=128+127/l;nm[o+3]=255;}
      const mk=(q,f)=>{const T=new THREE.DataTexture(q,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.generateMipmaps=true;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.anisotropy=4;if(f)T.encoding=THREE.sRGBEncoding;T.needsUpdate=true;return T;};return[mk(a,1),mk(nm,0)];};
  const PFM=ant||ANTIK?4.4:7.05;   // Kantenlänge des Pflasterbilds in Metern; in der Antike feiner (Steine um 30 cm)
  if(!WA){   // Schlacht vor der Stadt (26.12.): Straßen und Höfe aus gestampfter Erde und Pflaster statt der verzerrten Bretterfläche
    const q0=lin(168,158,140),q1=lin(206,172,122),px=[],pn=[],pu=[],pc=[];
    for(let i=-16;i<16;i++)for(let j=0;j<34;j++){const x0=i*seg,x1=x0+seg,d0=1+j*4,d1=d0+4,E=(x,d)=>[x,boden(x)+hang(d)-.12,lz(x)+dz*d,d],A=E(x0,d0),B=E(x1,d0),C=E(x1,d1),F=E(x0,d1);
      for(const e of dz>0?[A,C,B,A,F,C]:[A,B,C,A,C,F]){px.push(e[0],e[1],e[2]);pn.push(0,1,0);const n=vn(e[0]*.07+13,e[3]*.07+5),m=vn(e[0]*.21+3,e[3]*.21+8),k=holz?.92:Math.max(0,Math.min(1,.42+(n-.5)*1.2+(m-.5)*.5));pc.push(...[0,1,2].map(q=>(q0[q]*(1-k)*.82+q1[q]*k*.80)*(.84+.32*m)));pu.push(e[0]/PFM,e[2]/PFM);}}
    const PF=PFBAU(),pg=new THREE.BufferGeometry();for(const[k,a,n]of[['position',px,3],['normal',pn,3],['color',pc,3],['uv',pu,2]])pg.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    const pm=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:PF[0],normalMap:PF[1],vertexColors:true,roughness:.95,side:THREE.DoubleSide}));pm.receiveShadow=true;pm.frustumCulled=false;scene.add(pm);}
  if(WA){   // Pflaster des Platzes, bewegliche Teile (Abschnitt fällt, Tor geht auf, Leitern, Rammbock)
    const px=[],pn=[],pu=[],pc=[],q0=matt(lin(158,150,136)),q1=matt(lin(226,184,128)),yb=H(0,wandZ(40))+.03,SS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
    // Farbe je Ecke (24.12.): ausgetretene Straße vom Tor her, Schmutz in den Winkeln, zum Rand hin festgetretene Erde statt harter Kante
    const pf=(x,d)=>{const n=vn(x*.055+3,d*.055),m=vn(x*.19+9,d*.19),r=Math.max(SS(41,46.5,Math.abs(x)+m*5),SS(88,95.5,d+m*6)),st=1-SS(3,8,Math.abs(x)+(m-.5)*4),v=(.70+.34*n+.16*(m-.5))*(1+.16*st)*(1-.22*SS(12,2,d)*(1-st));return[0,1,2].map(k=>(q0[k]*(1-r)*v+q1[k]*r*(1.08+.3*(m-.5))));};
    const pe=[];if(RI){const g=GROSSE>1?2.5:2.2,X=Math.ceil(RI.rmax/g),Z=X,EM=new Map(),E=(i,j)=>{const ke=i*999+j,alt=EM.get(ke);if(alt)return alt;const o=E_(i,j);EM.set(ke,o);return o;},E_=(i,j)=>{let x=RI.cx+i*g,z=RI.cz+j*g,d=wandD(z,x);if(d<.7){RI.pos(_wgs,.7);x=_wgx;z=_wgz;}const hs=RI.haus(x,z,0),naeh=(()=>{let m=9;for(const b of BOX){const X=x-b.x,Z=z-b.z;if(X*X+Z*Z>400)continue;const u=Math.max(0,Math.abs(X*b.c-Z*b.s)-b.hb),w=Math.max(0,Math.abs(X*b.s+Z*b.c)-b.ht);m=Math.min(m,Math.hypot(u,w));}return m;})(),n=vn(x*.07+13,z*.07+5),m=vn(x*.21+3,z*.21+8),k=holz?.92:hs>.6?.85:Math.max(0,Math.min(1,.16+(n-.5)*1.2+(m-.5)*.5)),v=(.80+.30*n)*(hs>0?.80:1)*(d<4?.80:1)*(.62+.38*Math.min(1,naeh/2.4));let sd=0,sw=0;{RI.at(x,z);const a=_wgt,q=_wgr;let b=1e9;if(q>RI.PR+1.5&&_wgd>1)for(const f of RI.stra){const w=a-RI.sa(f,q);if(Math.cos(w)<=0)continue;const e=q*Math.sin(w);if(Math.abs(e)<Math.abs(b))b=e;}if(Math.abs(b)<RI.SB+1.4){sd=b;sw=1;}}
      const so=holz||CNW?.9:hs>.25?1:Math.max(0,Math.min(1,(d<RI.GA?.40:.16)+(naeh<1.3?.26:0)+(n-.5)*.7+(m-.5)*.4));return[x,z,d,[0,1,2].map(q=>(q0[q]*(1-k)+q1[q]*k*1.02)*v*(.88+.24*m)),[so,sd,sw]];};
      for(let i=-X;i<X;i++)for(let j=-Z;j<Z;j++){const a=wandD(RI.cz+j*g,RI.cx+i*g),b=wandD(RI.cz+(j+1)*g,RI.cx+(i+1)*g),c=wandD(RI.cz+(j+1)*g,RI.cx+i*g),d=wandD(RI.cz+j*g,RI.cx+(i+1)*g);if(Math.max(a,b,c,d)<.7)continue;const A=E(i,j),B=E(i+1,j),C=E(i+1,j+1),D_=E(i,j+1);for(const e of[A,C,B,A,D_,C]){px.push(e[0],yb,e[1]);pn.push(0,1,0);pc.push(...e[3]);pe.push(...e[4]);pu.push(e[0]/PFM,e[1]/PFM);}}}
    else for(let i=-16;i<16;i++)for(let j=0;j<32;j++){const s_=47/16,e_=94/32,x0=i*s_,x1=x0+s_,d0=2+j*e_,d1=d0+e_,z0=wandZ(d0),z1=wandZ(d1),w=dz>0?[[x0,z0,d0],[x1,z1,d1],[x1,z0,d0],[x0,z0,d0],[x0,z1,d1],[x1,z1,d1]]:[[x0,z0,d0],[x1,z0,d0],[x1,z1,d1],[x0,z0,d0],[x1,z1,d1],[x0,z1,d1]];
      for(const[x,z,d]of w){px.push(x,yb,z);pn.push(0,1,0);pc.push(...pf(x,d));pu.push(x/PFM,z/PFM);}}
    // 25.12.: Straßen und Höfe hinter und neben dem Platz tragen dasselbe Pflaster, staubiger; vorher lag dort eine verzerrte Bretterfläche
    for(let i=-16;i<16;i++)for(let j=0;j<34;j++){const x0=i*seg,x1=x0+seg,d0=1+j*4,d1=d0+4;if(RI||Math.max(Math.abs(x0),Math.abs(x1))<=45&&d1<=94)continue;const E=(x,d)=>[x,boden(x)+hang(d)-.12,lz(x)+dz*d,d],A=E(x0,d0),B=E(x1,d0),C=E(x1,d1),F=E(x0,d1);
      for(const e of dz>0?[A,C,B,A,F,C]:[A,B,C,A,C,F]){px.push(e[0],e[1],e[2]);pn.push(0,1,0);const n=vn(e[0]*.07+13,e[3]*.07+5),m=vn(e[0]*.21+3,e[3]*.21+8),k=holz?.9:Math.max(0,Math.min(1,.30+(n-.5)*1.1+(m-.5)*.5));pc.push(...[0,1,2].map(q=>(q0[q]*(1-k)*.80+q1[q]*k*.86)*(.86+.3*m)));pu.push(e[0]/PFM,e[2]/PFM);}}
    // Pflaster (24.12.): vieleckige Steinplatten wie auf römischen Straßen, Fugen mit Erde, Relief aus derselben Höhe
    const PF=PFBAU();
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(px,3));pg.setAttribute('normal',new THREE.Float32BufferAttribute(pn,3));pg.setAttribute('color',new THREE.Float32BufferAttribute(pc,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(pu,2));
    if(RI)pg.setAttribute('aE',new THREE.Float32BufferAttribute(pe,3));
    const pm=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:PF[0],normalMap:PF[1],vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));if(CNW)pm.material.normalScale.set(.16,.16);/* gestampfte Erde: keine Plattenfugen */if(RI)pm.material.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aE;varying vec3 vE;varying vec3 vPq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPq=position;vE=aE;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vE;varying vec3 vPq;float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float pn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);}').replace('#include <color_fragment>',`#include <color_fragment>\nfloat pg=pn_(vPq.xz*.22)*.6+pn_(vPq.xz*.9)*.4,pk=pn_(vPq.xz*2.6),pl=pn_(vPq.xz*vec2(9.,9.3)+3.);
{float so=smoothstep(.38,.62,vE.x+(pg-.5)*.75+(pk-.5)*.22);float lu=dot(diffuseColor.rgb,vec3(.33));vec3 er=vec3(.150,.112,.074)*(.62+.42*pk+.34*pl)*(.75+.5*pg);er=mix(er,vec3(.070,.088,.034)*(.6+.8*pl),smoothstep(.93,1.,vE.x)*smoothstep(.50,.66,pn_(vPq.xz*.31+7.))*${schnee||GKL==='wueste'?'.0':'.75'});
diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.80,.74,.64),smoothstep(.45,.75,pg)*.6),er,so*.93);
float rr=vE.y+.34*sin(vPq.x*.23+vPq.z*.17)+.10*sin(vPq.x*.9-vPq.z*.7),sw=smoothstep(.55,.95,vE.z),ri=(1.-smoothstep(.13,.36,abs(rr)))*sw,sp=(1.-smoothstep(.07,.24,abs(abs(rr-.1)-1.05)))*sw*(.35+.65*pg);   // Rinne in der Straßenmitte, Karrenspuren
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.052,.036)*(.7+.6*pl),ri*.80);diffuseColor.rgb*=1.-.30*sp;diffuseColor.rgb*=1.-.18*smoothstep(.60,.90,pn_(vPq.xz*.55+21.))*(1.-so);}
`+(schnee?'{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.92),smoothstep(.30,.52,pg+(.12-l)*.6)*.9);}':nassW?'diffuseColor.rgb*=.62;float pf_=smoothstep(.60,.70,pg);diffuseColor.rgb*=1.-.45*pf_;':'')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(nassW?'roughnessFactor=mix(.55,.08,pf_);':'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(nassW?'normal=normalize(mix(normal,geometryNormal,pf_));':'')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(nassW?`totalEmissiveRadiance+=vec3(${HOR.r.toFixed(3)},${HOR.g.toFixed(3)},${HOR.b.toFixed(3)})*pf_*(.03+.42*pow(1.-max(dot(normalize(vViewPosition),geometryNormal),0.),3.));`:''));};if(RI)pm.material.customProgramCacheKey=()=>'platzr2'+(GKL==='wueste'?'w':'')+(schnee?1:0)+(nassW?1:0);
    if(!holz&&!RI){const zq=wandZ(66);pm.material.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPq=position;');   // helle Steinbänder im Raster und Ringe um die Platzmitte
      q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPq;').replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=vec2(vPq.x,(vPq.z-(${zq.toFixed(2)}))*${dz.toFixed(1)});float in_=step(abs(p.x),43.)*smoothstep(-58.,-50.,p.y)*(1.-smoothstep(20.,24.,p.y))*(1.-smoothstep(36.,43.,abs(p.x)));vec2 g=abs(fract(p/12.+.5)-.5)*12.;float rr=length(p),ln=1.-smoothstep(.30,.42,min(g.x,g.y)),ri=1.-smoothstep(.34,.46,abs(rr-17.6));ln*=step(18.,rr);float fu=smoothstep(.0,.10,abs(fract((rr>15.9||rr<3.?p.x+p.y:atan(p.y,p.x)*rr)/1.1)-.5)*1.1);
float ab=sin(p.x*.31+sin(p.y*.23)*2.)*sin(p.y*.27+sin(p.x*.19)*2.)*.5+.5;vec3 hc=vec3(.40,.36,.30)*(.72+.45*dot(diffuseColor.rgb,vec3(1.1)));diffuseColor.rgb=mix(diffuseColor.rgb,hc*(.55+.45*fu),max(ln,ri)*in_*(.10+.26*ab));}`);};pm.material.customProgramCacheKey=()=>'platz2'+dz+zq;}pm.receiveShadow=true;pm.renderOrder=1;scene.add(pm);
    const PA=geo.attributes.position,Y0=Float32Array.from(PA.array),heb=(b,dy)=>{if(b.zeig){b.zeig(dy===0);return;}for(let k=b[0]+1;k<b[1];k+=3)PA.array[k]=dy===0?Y0[k]:Y0[k]+dy;PA.needsUpdate=true;};
    /* Belagerungsgerät (23.12. neu): je Gerät ein zusammengefügtes Netz mit Farben je Bauteil – dicker, heller und damit auch aus Feldherrensicht erkennbar */
    const{hm,bau}=GERAET,{HOLZ,DUNKEL,EISEN,HAUT,HAUT2,TUCH,SEIL}=GERAET.F,lg=[],tz_=mulberry(4711);
    // Rand des Platzes (24.12.): Marktstände, Karren, Fässer, Säcke, Heu, Trog und Brennholz außerhalb der Kampffläche (|x| > 47)
    {const B=bau(),rn=mulberry(913),STEIN=0x9a9382,pk=A=>A[Math.floor(rn()*A.length)],yb=H(0,wandZ(40)),TU=[0x8a4a33,0x9a7448,0x6d6a52,0x7d3a2c,0xa08c62,0x5c5440];
      const stand=(x,z,s)=>{const t=pk(TU),b=3.4+rn();for(const u of[-1,1])for(const v of[-1,1])B.kasten(.14,v*s>0?2.9:2.3,.14,x+v*1.15,yb+(v*s>0?1.45:1.15),z+u*b/2,DUNKEL);B.kasten(2.9,.05,b+.5,x,yb+2.66,z,t,0,0,s*.23);for(let k=0;k<5;k++)B.kasten(.05,.28,(b+.5)/5-.04,x-s*1.42,yb+2.18,z-b/2+(k+.5)*(b+.5)/5-.25,k%2?t:TU[4]);B.kasten(1.0,.10,b,x-s*.7,yb+.95,z,HOLZ);for(const u of[-1,1])B.kasten(.8,.9,.1,x-s*.7,yb+.45,z+u*b*.42,DUNKEL);
        for(let k=0;k<7;k++){const q=z-b*.42+k*b*.14;rn()<.5?B.kasten(.42,.22,.36,x-s*(.55+rn()*.3),yb+1.1,q,pk([HOLZ,DUNKEL,0xa8905c])):B.zyl(.16,.20,.26,x-s*(.55+rn()*.3),yb+1.12,q,pk([0x9a5a3a,0x7f6a48,0x8a4a33]),0,0,0,9);}for(let k=0;k<3;k++)B.kasten(.7,.55,.6,x+s*(.7+rn()*.4),yb+.28,z-1+k*1.0,pk([HOLZ,DUNKEL]),0,rn());};
      const fass=(x,z)=>{B.zyl(.40,.34,.5,x,yb+.75,z,HOLZ,0,0,0,12);B.zyl(.34,.40,.5,x,yb+.25,z,HOLZ,0,0,0,12);for(const h of[.18,.5,.82])B.zyl(.415,.415,.05,x,yb+h,z,EISEN,0,0,0,12);};
      const karren=(x,z,s)=>{B.kasten(1.5,.12,2.6,x,yb+.95,z,HOLZ);for(const v of[-1,1]){B.kasten(.08,.55,2.6,x+v*.75,yb+1.25,z,DUNKEL);B.rad(.62,.12,x+v*.95,yb+.62,z);B.kasten(.09,.09,2.0,x+v*.5,yb+.80,z+s*2.2,DUNKEL,s*.18);}for(let k=0;k<6;k++)B.zyl(.30,.24,.62,x+(rn()-.5)*.9,yb+1.3,z+(rn()-.5)*1.9,pk([0xa08c62,0x94805a,0x8a7550]),1.3,rn()*3,0,8);};
      const heu=(x,z)=>{for(let k=0;k<4;k++)B.zyl(1.15-k*.27,.95-k*.27,.55,x+(rn()-.5)*.2,yb+.27+k*.5,z+(rn()-.5)*.2,k%2?0xa8904e:0x9a8244,0,rn()*3,0,9);B.kasten(.06,1.8,.06,x+1.0,yb+1.0,z,DUNKEL,0,0,.35);};
      const stapel=(x,z)=>{for(let r=0;r<4;r++)for(let k=0;k<6-r;k++)B.zyl(.16,.16,1.5,x,yb+.17+r*.28,z+(k-(5-r)/2)*.33,k%3?0x7a5a38:0x6a4c30,0,0,PI/2,8);};
      const trog=(x,z)=>{B.kasten(.8,.7,2.4,x,yb+.35,z,STEIN);B.kasten(.56,.02,2.1,x,yb+.705,z,0x34474a);B.kasten(.22,1.5,.22,x+.5,yb+.75,z-1.3,STEIN);};
      if(RI&&RI.box){const N=[...RI.box].filter(b=>b.hb>1.9&&b.ht>1.9&&(!NEUH||b.zeile&&b.zeile!=='hinten')),MARK=[0x8a4a33,0x9a7448,0x6d6a52,0x7d3a2c,0xa08c62,0x4f5a55];let n=0;   // vor den Häusern: Vordächer, Bänke, Kisten, Krüge, Leitern, Holz; über den Gassen Wäsche
        for(const b of N){if(n>150)break;const q=rn();if(q>(NEUH?.38:.72))continue;n++;const ry=Math.atan2(b.s,b.c),vx=b.s,vz=b.c,wx=b.c,wz=-b.s,P=(l,v)=>[b.x+wx*l+vx*(b.ht+v),b.z+wz*l+vz*(b.ht+v)],l=(rn()-.5)*b.hb*1.1;
          if(q<.20){const w=1.6+rn()*1.2,[x,z]=P(l,.62),f=pk(MARK);B.kasten(w,.05,1.35,x,yb+2.42,z,f,.24,ry,0);const[x2,z2]=P(l,1.28);B.kasten(w,.20,.03,x2,yb+2.16,z2,f,0,ry,0);for(const u of[-1,1]){const[a,c]=P(l+u*(w/2-.08),1.2);B.kasten(.07,2.2,.07,a,yb+1.1,c,DUNKEL);}const[x3,z3]=P(l,.55);B.kasten(w*.8,.85,.6,x3,yb+.42,z3,HOLZ,0,ry,0);for(let k=0;k<4;k++){const[a,c]=P(l+(k-1.5)*w*.18,.55);B.zyl(.12,.14,.22,a,yb+.96,c,pk([0x9a5a3a,0x7f6a48,0xa08c46]),0,0,0,7);}}
          else if(q<.34){const[x,z]=P(l,.42);B.kasten(1.5,.08,.38,x,yb+.46,z,HOLZ,0,ry,0);for(const u of[-1,1]){const[a,c]=P(l+u*.6,.42);B.kasten(.1,.44,.32,a,yb+.22,c,DUNKEL,0,ry,0);}}
          else if(q<.50){for(let k=0;k<2+rn()*3;k++){const[x,z]=P(l+(k-1)*.62,.42+rn()*.2);rn()<.5?B.kasten(.55,.5,.5,x,yb+.25,z,pk([HOLZ,DUNKEL]),0,ry+(rn()-.5)*.4,0):(B.zyl(.17,.25,.38,x,yb+.19,z,0x9a5a3a,0,0,0,9),B.zyl(.25,.12,.26,x,yb+.51,z,0x9a5a3a,0,0,0,9));}}
          else if(q<.58){const[x,z]=P(l,.55);for(const u of[-.24,.24])B.kasten(.07,3.6,.07,x+wx*u,yb+1.75,z+wz*u,HOLZ,-.24,ry,0);for(let k=1;k<9;k++){const v=k*.4;B.kasten(.48,.05,.05,x-vx*(v-1.75)*.24,yb+v,z-vz*(v-1.75)*.24,DUNKEL,0,ry,0);}}
          else for(let r2=0;r2<3;r2++)for(let k=0;k<5-r2;k++){const[x,z]=P(l+(k-(4-r2)/2)*.25,.42);B.zyl(.12,.12,.75,x,yb+.13+r2*.21,z,k%3?0x7a5a38:0x6a4c30,PI/2,ry,0,6);}}
        for(let k=0;k<(CNW?0:16);k++){const a=RI.stra[k%RI.stra.length],q=RI.PR+9+rn()*24,st_=RI.st(a,q),mx=st_[0],mz=st_[1],ex=-st_[3],ez=st_[2],h0=yb+4.3+rn()*.8;if(RI.haus(mx+ex*(RI.SB+.6),mz+ez*(RI.SB+.6),0)<=0||!RI.box.some(b=>Math.hypot(b.x-mx-ex*(RI.SB+3),b.z-mz-ez*(RI.SB+3))<4)||!RI.box.some(b=>Math.hypot(b.x-mx+ex*(RI.SB+3),b.z-mz+ez*(RI.SB+3))<4))continue;const ry=Math.atan2(-ez,ex);   // Wäscheleine von Haus zu Haus
          B.kasten(RI.SB*2+.4,.025,.025,mx,h0,mz,0x8a7a58,0,ry,0);for(let j=0;j<6;j++){const l=(j-2.5)*RI.SB*.31,hh=.5+rn()*.6;B.kasten(.55+rn()*.4,hh,.025,mx+ex*l,h0-hh/2,mz+ez*l,pk([0xc9bda0,0xb8a988,0x8a5a44,0x6d7a80,0xd3c8ac]),(rn()-.5)*.2,ry,0);}}}
      if(RI&&(NEUH||NZL)){}else if(RI)for(const s of[-1,1])for(let k=-3;k<=3;k++){const z=RI.cz+k*3.7,x=RI.cx+s*(Math.sqrt(Math.max(1,(RI.PR+2.4)**2-(k*3.7)**2)));let st=false;for(const b of RI.stra){const q=Math.atan2(x-RI.cx,-WA.s*(z-RI.cz));if(Math.abs(Math.atan2(Math.sin(q-b),Math.cos(q-b)))*RI.PR<RI.SB+1.8)st=true;}if(st)continue;const q=rn();q<.5?stand(x,z,s):q<.7?karren(x,z,1):q<.85?fass(x,z):heu(x,z);}
      else for(const s of[-1,1]){let d=9+rn()*5;while(d<88){const x=s*(49.6+rn()*1.6),z=wandZ(d),r=rn();if(r<.38){stand(x,z,s);d+=5.5;}else if(r<.52){karren(x,z,dz*(rn()<.5?-1:1));d+=5;}else if(r<.70){const n=2+Math.floor(rn()*4);for(let k=0;k<n;k++)fass(x+(rn()-.5)*1.6,z+k*.95-n*.4);d+=4;}else if(r<.82){heu(x,z);d+=3.6;}else if(r<.92){stapel(x,z);d+=3.5;}else{trog(x,z);d+=4;}d+=1+rn()*5;}}
      const m=B.netz();m.castShadow=m.receiveShadow=true;scene.add(m);}
    // Spuren der Belagerung vor der Mauer (25.12.): Schutzwände, zerbrochene Leitern, steckende Pfeile, liegende Schilde, Feuerstellen; nur Bild, kein Hindernis
    {const B=bau(),rn=mulberry(4177),L_=!GEL.mauer.geraet||GEL.mauer.geraet.lad||scha>0,G_=(x,d)=>H(x,wandZ(d)),wz=d=>wandZ(d),vz=-WA.s,SCH=[0x7a3a2c,0x5f5a3e,0x8a7448,0x47505a,0x6d3a2a];   // vz: zum Feld
      const pfeil=(x,d,k)=>{const y=G_(x,d),w=(rn()-.5)*.9,n=.45+rn()*.5;B.kasten(.035,.78*k,.035,x,y+.28*k,wz(d),0x8a7350,n*vz,0,w);B.kasten(.10,.18*k,.02,x+Math.sin(-w)*.32*k,y+.58*k,wz(d)+Math.sin(n*vz)*.32*k,0x9c9078,n*vz,rn()*3,w);};
      if(RI){for(let k=0;k<260;k++){const s=(rn()-.5)*RI.L,p=RI.pos(s,-3.5-Math.pow(rn(),1.4)*40),y=H(p[0],p[1])+grabenY(p[0],p[1]),w=(rn()-.5)*.9,n=(rn()-.5)*1.1;B.kasten(.035,.78,.035,p[0],y+.28,p[1],0x8a7350,n,0,w);B.kasten(.10,.18,.02,p[0]+Math.sin(-w)*.32,y+.58,p[1]+Math.sin(n)*.32,0x9c9078,n,rn()*3,w);}
        for(let k=0;k<26;k++){const p=RI.pos((rn()-.5)*RI.L,-4-rn()*22);B.zyl(.42,.42,.06,p[0],H(p[0],p[1])+grabenY(p[0],p[1])+.10,p[1],SCH[(rn()*5)|0],(rn()-.5)*.5,0,(rn()-.5)*.5,10);}}
      else{      for(let k=0;k<150;k++){const x=(rn()-.5)*118,d=-3.5-Math.pow(rn(),1.4)*44;pfeil(x,d,1);}
      const wand=(x,d,w)=>{const y=G_(x,d),z=wz(d);for(let k=-3;k<=3;k++)B.kasten(.40,1.75+(rn()-.5)*.14,.09,x+Math.cos(w)*k*.42,y+.9,z-Math.sin(w)*k*.42,k%2?HOLZ:0x7d6142,-.14*vz,w);for(const h of[.5,1.35])B.kasten(3.0,.12,.10,x+Math.sin(w)*.08*vz,y+h,z+Math.cos(w)*.10*vz,DUNKEL,-.14*vz,w);for(const u of[-1,1])B.kasten(.10,1.7,.10,x+Math.cos(w)*u*1.1+Math.sin(w)*.5*vz,y+.72,z-Math.sin(w)*u*1.1+Math.cos(w)*.5*vz,DUNKEL,.62*vz,w);
        for(let k=0;k<5;k++)B.kasten(.03,.03,.55,x+(rn()-.5)*2.4,y+.6+rn()*.9,z-vz*.3,0x8a7350,(rn()-.5)*.5,w+(rn()-.5)*.6);};
      if(L_){for(const u of[-1,1])for(let k=0;k<4;k++)wand(u*(50+k*4.4+rn()*1.5),-30-rn()*9,(rn()-.5)*.35);
        for(const[x,d,w]of[[-26,-4.6,.5],[27,-5.2,-.9],[43,-6,.2],[-45,-7,1.2]]){const y=G_(x,d)+.12,z=wz(d),c=Math.cos(w),s2=Math.sin(w),l=2.6+rn()*2;for(const u of[-.45,.45])B.kasten(l*(u>0?1:.72),.10,.12,x+s2*u,y,z+c*u,HOLZ,0,w,(rn()-.5)*.08);for(let k=-3;k<3;k++)if(rn()<.8)B.kasten(.09,.08,.95,x+c*k*.45,y+.03,z-s2*k*.45,DUNKEL,0,w+(rn()-.5)*.3);}
        for(let k=0;k<16;k++){const x=(rn()-.5)*100,d=-4-rn()*26;B.zyl(.42,.42,.06,x,G_(x,d)+.10,wz(d),SCH[(rn()*5)|0],(rn()-.5)*.5,0,(rn()-.5)*.5,10);if(rn()<.6)B.kasten(.05,.05,1.7,x+.6,G_(x,d)+.08,wz(d)+.4,0x7d6142,0,rn()*3);}
        for(const u of[-1,1]){const x=u*(57+rn()*5),d=-46-rn()*5;for(let k=0;k<6;k++)B.kasten(.16,.16,1.5,x,G_(x,d)+.12,wz(d),0x2e261f,.12,k*.55);for(let k=0;k<9;k++){const a=k*.7;B.zyl(.16,.2,.2,x+Math.cos(a)*.95,G_(x,d)+.08,wz(d)+Math.sin(a)*.95,0x77726a,0,a,0,6);}}}}
      const m=B.netz();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);}
    const leiter=(Ll,br)=>{const B=bau();for(const s2 of[-br/2,br/2])B.kasten(.2,Ll,.16,s2,Ll/2,0,HOLZ);for(let k=1;k<Ll/.5;k++)B.kasten(br,.11,.11,0,k*.5,0,k%5?HOLZ:DUNKEL);return B.netz();};
    const nei=Math.atan2(1.5,h+1.4),Ll=Math.hypot(1.5,h+1.4),LEITER=leiter(Ll,1.0);
    const teilH=(g,o,x,y,z,rx)=>{o.position.set(x,y,z);o.rotation.x=rx||0;g.add(o);return o;};
    const treppe=(()=>{const B=bau(),ns=12;for(let k=0;k<ns;k++)B.kasten(5.6,.14,.62,0,h*(1-(k+.6)/ns),2.9+k*.48,HOLZ);for(const s2 of[-2.7,2.7]){B.kasten(.16,.24,Math.hypot(5.8,h),s2,h/2-.1,5.5,DUNKEL,Math.atan2(h,5.8));for(const v of[.15,.5,.8])B.kasten(.2,h*(1-v),.2,s2,h*(1-v)/2,2.8+v*5.6,DUNKEL);}return B.netz();})();
    const leitern=q=>{const g=new THREE.Group(),y=boden(0);for(const dx of[-2.5,0,2.5]){const l=new THREE.Group();l.name='leiter';teilH(l,LEITER.clone(),0,0,0);l.position.set(dx,0,-1.6);l.rotation.x=nei;g.add(l);}
      g.add(treppe.clone());g.position.set(qx(q,-1.6),RI?H(q.x,q.z):y,qz(q,-1.6));if(RI)g.rotation.y=qf(q)+PI;else if(dz<0)g.rotation.y=PI;scene.add(g);lg.push(g);};
    // Leitern, die die Trupps sichtbar zur Mauer tragen (waagrecht in Schulterhöhe)
    const trag=[],tragVorlage=leiter(Ll,.9);for(let k=0;k<6;k++){const g=new THREE.Group();for(const dx of[-2.2,2.2])teilH(g,tragVorlage.clone(),dx,1.75,-Ll/2,PI/2);g.visible=false;scene.add(g);trag.push(g);}
    const HF=[0x6d4630,0x7a573a,0x5b3b29,0x6a4f38,0x7d5238,0x54402f],r9=mulberry(5151),fell=(B,b,l,x,y,z,rx,ry,rz)=>{B.kasten(b,.07+r9()*.05,l,x,y,z,HF[(r9()*6)|0],rx+(r9()-.5)*.07,ry+(r9()-.5)*.16,rz+(r9()-.5)*.05);};
    const ram=(()=>{const B=bau();   // Rammbock (v425): Schutzdach aus überlappenden, nassen Häuten auf Sparren, runder Stamm mit Eisenbändern an Seilen, Widderkopf
      for(const a of[-1.5,1.5]){B.balk(.34,.34,6.6,a,.95,0,DUNKEL);for(const c of[-2.7,0,2.7])B.balk(.26,2.35,.26,a,2,c,HOLZ);B.balk(.24,.24,6.6,a,3.12,0,DUNKEL);for(const s2 of[-1,1])B.balk(.13,2.9,.13,a,2.0,s2*1.35,HOLZ,s2*.88);for(const c of[-2.2,0,2.2])B.rad(.74,.26,a*1.24,.74,c);}
      for(const c of[-2.7,0,2.7]){B.balk(3.3,.24,.24,0,3.1,c,DUNKEL);B.balk(.2,1.15,.2,0,3.7,c,HOLZ);B.balk(3.0,.2,.2,0,.95,c,DUNKEL);}B.balk(.26,.26,7.3,0,4.32,0,DUNKEL);
      for(const a of[-1,1]){for(let k=0;k<9;k++)B.balk(2.3,.12,.12,a*.95,3.66,-3.2+k*.8,HOLZ,0,0,-a*.6);for(let r=0;r<3;r++)for(let k=0;k<6;k++)fell(B,1.0,1.42,a*(1.62-r*.66),3.36+r*.45,-3.0+k*1.2+(r%2)*.35,0,0,-a*.6);
        for(let k=0;k<6;k++)B.kasten(.07,1.0+r9()*.35,1.18,a*1.72,2.62,-2.95+k*1.18,HF[(r9()*6)|0],(r9()-.5)*.06,0,a*.05);}   // Häute hängen seitlich herab
      B.zyl(.40,.36,6.6,0,1.62,.4,HOLZ,PI/2,0,0,14);for(const c of[-2.4,-1.2,0,1.2,2.4,3.3])B.zyl(.42,.42,.16,0,1.62,c,EISEN,PI/2,0,0,14);B.zyl(.48,.40,.7,0,1.62,3.95,EISEN,PI/2,0,0,12);B.kegel(.40,.55,0,1.62,4.55,EISEN);
      for(const a of[-1,1])for(let k=0;k<5;k++){const w=k*.75;B.zyl(.09,.075,.26,a*(.40+Math.sin(w)*.24),1.80-Math.sin(w*.9)*.22,4.05-.3*Math.cos(w)+.12,EISEN,PI/2-w,0,0,7);}   // Widderhörner
      for(const c of[-1.7,1.7])for(const a of[-1,1])B.zyl(.045,.045,1.75,a*.28,2.45,c,SEIL,0,0,a*.30,6);for(const c of[-1.7,1.7])B.zyl(.45,.45,.12,0,1.62,c,SEIL,PI/2,0,0,12);
      const m=B.netz();m.visible=false;scene.add(m);return m;})();
    const stufeSetzen=q=>{const T=TEILE[q.k];if(!q.k||!T.s1)return;const s=q.offen?3:q.hp<q.max*.34?2:q.hp<q.max*.68?1:0;if(s===q.st)return;const alt=q.st;q.st=s;heb(T.heil,s?-80:0);if(T.holz)heb(T.holz,s||q.leiter?-80:0);heb(T.s1,s===1?0:-80);heb(T.s2,s===2?0:-80);heb(T.schutt,s===3?0:-80);   // die Bresche wächst sichtbar (v372)
      if(s&&s<3&&alt!=null&&phase==='schlacht'){mauerLochWeg(q.x);erdWurf(q.x,H(q.x,qz(q,0))+h*.6,qz(q,-2.4),16,1.2);staub(qx(q,-4),qz(q,-4),12,2.8,.7);ereignis('mauer_treffer',q.x,qz(q,-2));hinweis(s===1?'Die Mauer bekommt Risse.':'Die Mauer bröckelt. Noch ein paar Treffer.');}};
    for(const q in ZT)if(ZT[q].schutt)heb(ZT[q].schutt,-80);
    if(ZP){const stadtT=TEILE;WA.teile=an=>{TEILE=an?ZT:stadtT;};}
    for(const{k}of WA.L)if(k){heb(TEILE[k].schutt,-80);if(TEILE[k].s1){heb(TEILE[k].s1,-80);heb(TEILE[k].s2,-80);}}
    const turm=new THREE.Group(),br_=(()=>{const B=bau();B.kasten(2.8,.16,3.2,0,h+.05,3.5,HOLZ);for(const a of[-1,1])B.kasten(.12,.8,3.2,a*1.4,h+.45,3.5,DUNKEL);return B.netz();})();
    {const B=bau(),b=4.8,th=h+2.8;   // Belagerungsturm (v425): Balkengerüst mit Streben, versetzte Bretter, Häute über Front und Seiten, Leitern innen
      for(const a of[-1,1])for(const c of[-1,1])B.balk(.42,th+.6,.42,a*b/2,(th+.6)/2,c*2.2,DUNKEL);
      const stock=[1.0,h*.5,h,th];for(const a of[-1,1])for(let k=0;k<3;k++){const y0=stock[k],y1=stock[k+1],l=Math.hypot(4.4,y1-y0),w=Math.atan2(4.4,y1-y0);for(const s2 of[-1,1])B.balk(.15,l,.15,a*(b/2+.2),(y0+y1)/2,0,DUNKEL,s2*w);}
      for(const a of[-1,1])for(let k=0;k*.46<th-.9;k++){const kurz=r9()<.12;B.kasten(.13,.42,kurz?2.6:4.4,a*b/2,1.1+k*.46,kurz?(r9()-.5)*1.4:0,HOLZ,(r9()-.5)*.02,0,(r9()-.5)*.05);}
      for(let k=0;k*.46<h-1.2;k++)B.kasten(b,.42,.13,0,1.1+k*.46,2.2,HOLZ,0,0,(r9()-.5)*.02);
      for(let y=1.6;y<h-.2;y+=.95)for(let k=0;k<5;k++)if(r9()<.93)fell(B,1.2,1.12,-1.95+k*.98,y,2.34,PI/2+.05,0,0);   // nasse Häute gegen Brandpfeile
      for(const a of[-1,1])for(let y=1.8;y<h+1.4;y+=1.05)for(let k=0;k<2;k++)if(r9()<.75)B.kasten(.09,1.1,1.0,a*(b/2+.12),y,.55+k*.95,HF[(r9()*6)|0],(r9()-.5)*.1,0,a*.04);
      for(const y of[h*.5,h,th])B.balk(b+.5,.24,4.9,0,y,0,DUNKEL);for(const y of[h*.5,h,th])for(const c of[-1,1])B.balk(b+.9,.2,.2,0,y-.18,c*2.45,DUNKEL);
      for(let s2=0;s2<3;s2++){const y0=stock[s2],y1=stock[s2+1],x=s2%2?1:-1;for(const u of[-.3,.3])B.balk(.1,(y1-y0)*1.05,.1,x+u,(y0+y1)/2,-2.05,HOLZ,.12);for(let k=1;k<(y1-y0)/.4;k++)B.kasten(.6,.07,.07,x,y0+k*.4,-2.05-.12*(k*.4-(y1-y0)/2)*-1,DUNKEL);}
      for(const a of[-1,1]){for(let k=-2;k<=2;k++)B.kasten(.62,.95,.16,k*1.05,th+.5,a*2.3,HOLZ,0,0,(r9()-.5)*.04);for(let k=-1;k<=1;k++)B.kasten(.16,.95,.9,a*(b/2),th+.5,k*1.2,HOLZ);}
      if(GRT)for(let k=0;k<9;k++)B.balk(b+2.2,1.75,.72,0,-.93-(k%2)*.06,(k-4)*.76,k%2?0x5d4a30:0x6b5738);   // Faschinen unter dem Turm: über dem Gelände unsichtbar, im Graben tragen sie ihn
      for(const a of[-1,1])for(const c of[-1.6,1.6]){B.rad(.95,.34,a*(b/2+.42),.95,c);}for(const c of[-1.6,1.6])B.balk(b+1.6,.26,.26,0,.95,c,DUNKEL);
      for(const a of[-1,1]){B.zyl(.05,.05,3.6,a*1.5,h+1.4,2.9,SEIL,.72,0,0,6);}
      B.balk(.12,2.9,.12,0,th+1.6,0,DUNKEL);B.kasten(.05,.8,1.5,0,th+2.5,.82,TUCH);
      turm.add(B.netz(),br_);turm.userData.br=br_;turm.visible=false;turm.rotation.y=dz>0?0:PI;scene.add(turm);}
    WA.neu=q=>{if(!q){turm.visible=false;for(const q1 of WA.L)if(q1.k){const k=q1.k;heb(TEILE[k].heil,0);heb(TEILE[k].schutt,-80);q1.st=0;if(TEILE[k].holz)heb(TEILE[k].holz,0);if(TEILE[k].s1){heb(TEILE[k].s1,-80);heb(TEILE[k].s2,-80);}stufeSetzen(q1);}if(RI){for(const q1 of WA.L)if(!q1.k)heb(TEILE['tor'+q1.id],0);}else heb(TEILE.tor,0);for(const g of lg)scene.remove(g);lg.length=0;ram.visible=false;for(const g of trag)g.visible=false;return;}
      if(q.offen){if(q.k){if(TEILE[q.k].s1)stufeSetzen(q);else{heb(TEILE[q.k].heil,-80);heb(TEILE[q.k].schutt,0);}}else heb(RI?TEILE['tor'+q.id]:TEILE.tor,-80);}else if(q.leiter){if(TEILE[q.k]&&TEILE[q.k].holz)heb(TEILE[q.k].holz,-80);leitern(q);if(WA.towQ===q)for(const c of lg[lg.length-1].children)if(c.name==='leiter')c.visible=false;}};
    /* Vor dem ersten Befehl steht das Gerät bereit zwischen Heer und Mauer; danach bleibt es dort, wo sein Trupp es zuletzt hatte */
    const liegt=[];for(let k=0;k<2;k++){const g=new THREE.Group();for(const dx of[-1.3,1.3])teilH(g,tragVorlage.clone(),dx,.3,-Ll/2,PI/2);g.visible=false;scene.add(g);liegt.push(g);}
    const PARK=RI?-40:-52,pkt=(s,d)=>RI?RI.pos(s,d):[s,wandZ(d)],dreh=dz>0?0:PI;
    WA.bild=t=>{const vor=phase==='aufstellung';for(const q of WA.L)stufeSetzen(q);
      {const v=WA.towU,q=WA.towQ;if(q){turm.visible=!q.offen;turm.position.set(qx(q,-6.2),RI?H(q.x,q.z):boden(0),qz(q,-6.2));if(RI)turm.rotation.y=qf(q)+PI;}else if(v&&!gone(v)){turm.visible=true;const dd=Math.min(-6.2,wandD(v.cz,v.cx)+5.2);if(RI){const p=RI.pos(_wgs,dd);turm.position.set(p[0],H(p[0],p[1]),p[1]);turm.rotation.y=qf(wandAbschnitt(p[0],p[1]))+PI;}else turm.position.set(v.cx,H(v.cx,v.cz),wandZ(dd));}
        else if(vor){turm.visible=WA.tow;{const p=pkt(-24,PARK);turm.position.set(p[0],H(p[0],p[1]),p[1]);if(RI)turm.rotation.y=dreh;}}turm.userData.br.visible=!!q;}
      {let n=0,weg=false;if(WA.lad)for(const v of U){const q=v.wA||vor&&!v.art&&!v.fern&&v.vorQ;if(!q||!q.k||v.art)continue;weg=true;if(n>=trag.length||q.leiter||q.offen||v===WA.towU||gone(v)||v.state==='flieht')continue;
          const g=trag[n++],da=!v.hasDest&&!v.engaged&&wandD(v.cz,v.cx)>-9;g.visible=!da||v.wT<9;g.position.set(v.cx,H(v.cx,v.cz),v.cz);g.rotation.y=v.f;}   // am Fuß der Mauer werden sie aufgerichtet
        for(;n<trag.length;n++)trag[n].visible=false;
        const da=WA.lad&&!weg&&!WA.L.some(q=>q.leiter);liegt.forEach((g,k)=>{const x=17+k*11;g.visible=da;if(da){const p=pkt(x,PARK);g.position.set(p[0],H(p[0],p[1]),p[1]);g.rotation.y=dreh;}});}
      WA.ramM=ram;if(!WA.ram||WA.nz){ram.visible=false;return;}
      const zi=v=>v.wA||vor&&v.vorQ,u=U.find(v=>zi(v)&&!zi(v).k&&!gone(v)&&v.state!=='flieht'&&!v.ele&&!v.art);
      if(u&&!u.wA){const p=RI?RI.pos(_wgs,wandD(u.cz,u.cx)+3.4):[u.cx,wandZ(wandD(u.cz,u.cx)+3.4)];ram.visible=true;ram.position.set(p[0],H(p[0],p[1]),p[1]);ram.rotation.y=RI?qf(wandAbschnitt(p[0],p[1]))+PI:dreh;WA.ramQ=u.vorQ;}
      else if(u){const da=!u.hasDest&&!u.engaged,d_=Math.min(-4.3,wandD(u.cz,u.cx)+3.4)+(da?Math.max(0,Math.sin(t*2.6))*1.1:0),p=RI?RI.pos(da?u.wA.s:_wgs,d_):[da?u.wA.x:u.cx,wandZ(d_)],x=p[0],z=p[1];ram.visible=true;ram.position.set(x,H(x,z),z);ram.rotation.y=RI?qf(da?u.wA:wandAbschnitt(x,z))+PI:dreh;WA.ramQ=u.wA;}
      else if(!vor&&ram.visible&&(RI?WA.ramQ&&WA.ramQ.offen:WA.L[3].offen)){const k=.02,X=RI?qx(WA.ramQ,-9,9.5):9.5,Z=RI?qz(WA.ramQ,-9,9.5):wandZ(-9);ram.position.x+=(X-ram.position.x)*k;ram.position.z+=(Z-ram.position.z)*k;ram.position.y=H(ram.position.x,ram.position.z);ram.rotation.y+=((RI?qf(WA.ramQ)+PI:dreh)+.9-ram.rotation.y)*k;}   // Tor offen: die Männer schieben den Rammbock zur Seite
      else if(vor){ram.visible=true;{const p=pkt(0,PARK);ram.position.set(p[0],H(p[0],p[1]),p[1]);}ram.rotation.y=dreh;}
    };
  }
  if(WA)for(const o of WA.o)WA.neu(o.q);
  m.userData.brand=FEUER;m.userData.mauer=(x,z)=>{if(RI){if(z==null)return null;const q=wandAbschnitt(x,z);if(q.offen)return null;const l=Math.max(-8,Math.min(8,dS(wandS(x,z),q.s))),d=holz?-.95:NW?-1.46:-1.95;return{x:qx(q,d,l),y:H(q.x,q.z)+1.5+Math.random()*(h-2.4),z:qz(q,d,l),nx:-q.nx,nz:-q.nz,s:1,ry:0};}if(Math.abs(x)>230)return null;const nz1=-dz;if(WA){const q=wandAbschnitt(x);if(q.offen)return null;}const k=2*x/1500*dz,l=Math.hypot(k,1),nx=-k*nz1*dz*-1/l;return{x,y:boden(x)+1.5+Math.random()*(h-2.4),z:lz(x)+nz1*(holz?.95:1.95+(nz?1.0:0)),nx:nx*0,nz:nz1,s:1,ry:0};};
  {   // Brände (26.12. neu): züngelnde Flammen, quellender Rauch, Glut und Funken; bewegt sich ganz im Vertex-Shader. Ein Haus brennt ab seiner Startzeit aZ.
    const K=FEUER.slice(0,9).map(q=>[...q,-60]),NGF=NACHT?(HANDY?18:28):12,N0=K.length;if(W.sturm||W.brand||N0){const H1=HAEUS.filter(q=>!FEUER.some(f=>f[0]===q[0]&&f[2]===q[2])).map((q,i)=>[Math.abs(Math.sin(i*12.9898+GSAAT)*43758.5453)%1,q]).sort((x,y)=>x[0]-y[0]);for(const[,q]of H1){if(K.length>=(W.brand?34:14))break;if(K.every(f=>Math.hypot(f[0]-q[0],f[2]-q[2])>(W.brand?12:24)))K.push([...q,1e6]);}}
    brfSetzen(K);if(K.length){const iP=[],iA=[],iZ=[],r=mulberry(4242),NR=K.length>18?(HANDY?14:18):(HANDY?21:30),NF=HANDY?12:18,NG=NGF,
      // je Brand: drei Rauchquellen über dem Dach; Flammenzungen in der Fläche verteilt (Dachkern, an Traufen und Fenstern, abreißende Fetzen), damit das Feuer aus jeder Richtung räumlich bleibt
      dazu=(k,typ,n)=>{const[x,y,z,b,hh,z0]=K[k],herd=[0,1,2].map(i=>{const a=i*2.1+k*1.7;return[Math.cos(a)*b*(.18+.2*((k+i)%3)/2),Math.sin(a)*b*.28,i*.9];});
        for(let j=0;j<n;j++){let px=(r()-.5)*b*.6,py=.3,pz=(r()-.5)*4,ty=typ,q=.75+r()*.6;
          if(typ===0){const h=herd[j%3];px=h[0]+(r()-.5)*1.2;pz=h[1]+(r()-.5)*1.2;py=-.2+h[2]*.8;q=[1.05,.8,.62][j%3]*(.75+r()*.55);}
          else if(typ===1){const a=j*2.4+r()*.8;
            if(j<n*.45){const d=Math.sqrt(r())*b*.34;px=Math.cos(a)*d;pz=Math.sin(a)*d-dz*.7;py=-.8+r()*2.2;q=.7+r()*.7;}
            else if(j<n*.75){ty=1.2;px=Math.cos(a)*b*(.34+r()*.14);pz=Math.sin(a)*b*(.3+r()*.14)-dz*.7;py=-hh*(.1+r()*.35)-.3;q=.6+r()*.6;}
            else{ty=1.4;px=(r()-.5)*b*.6;pz=(r()-.5)*b*.5-dz*.7;py=1.+r()*1.6;q=.75+r()*.6;}}
          else if(typ===2){py=1.5;pz=0;}
          iP.push(x+px,y+hh+py,z+pz);iA.push(ty,(j+r()*.6)/n,q,b);iZ.push(z0);}};
      for(let k=0;k<K.length;k++)dazu(k,0,NR);for(let k=0;k<K.length;k++)dazu(k,2,1);for(let k=0;k<K.length;k++)dazu(k,1,NF);for(let k=0;k<K.length;k++)dazu(k,3,NG);
      const fg=new THREE.InstancedBufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));fg.setIndex([0,1,2,0,2,3]);fg.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(iP),3));fg.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(iA),4));const aZ=new THREE.InstancedBufferAttribute(new Float32Array(iZ),1);fg.setAttribute('aZ',aZ);fg.instanceCount=iZ.length;
      const uS={value:1},fm=new THREE.Mesh(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:UWT,uS,uW:{value:new THREE.Vector2(WIND.x,WIND.y)},uN:TLU.uN,uSo:{value:SD},uSL:{value:new THREE.Vector3(SUNC.r,SUNC.g,SUNC.b)}},
        vertexShader:`attribute vec3 iP;attribute vec4 iA;attribute float aZ;uniform float uT,uS;uniform vec2 uW;uniform vec3 uSo;varying vec2 vU;varying vec4 vD;varying float vN;varying vec3 vS;
void main(){float an=smoothstep(0.,14.,uT-aZ)*uS,T=uT,se=iA.y,q=iA.z,ty=iA.x;vec3 p=iP;vU=position.xy;float t=0.,a=1.;vec2 o=position.xy;
if(an<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
if(ty<.5){float h1=fract(se*37.3+q),h2=fract(se*91.1+q*3.);t=fract(T*.05*(.7+q*.42)+se);float al=smoothstep(0.,14.,uT-aZ-t*17.);
  p.y+=(t*44.-t*t*11.)*(.45+q*.6)+.6;p.xz+=uW*(t*4.+t*t*(17.+q*12.))+vec2(h1-.5,h2-.5)*t*t*15.+vec2(sin(t*9.+se*40.),cos(t*7.+se*31.))*(.3+t*2.6);
  float w=(3.6+t*(14.+h1*11.))*q*(.6+.4*an),ro=se*17.+T*.12*(h2-.5);o=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*o*w;a=smoothstep(0.,.05,t)*pow(1.-t,1.2)*al*uS;}
else if(ty<1.5){float fl=.78+.22*sin(T*(6.+fract(se*7.)*5.)+se*50.)*sin(T*3.7+se*23.);float w=(2.3+iA.w*.2)*q,hh=(4.+iA.w*.4)*q*an*fl;
  if(ty>1.3){t=fract(T*(.55+q*.3)+se*5.3);p.y+=t*4.6*q;p.xz+=uW*t*1.8;w*=.6*(1.-t*.55);hh*=.6*(1.-t*.3);a=an*smoothstep(0.,.18,t)*(1.-t);}
  else{a=an*(ty>1.1?.95:1.);if(ty>1.1){w*=.72;hh*=.7;}}
  o=vec2(o.x*w,(o.y+.5)*hh);}
else if(ty<2.5){o*=iA.w*2.4*an*(.9+.1*sin(T*9.+iP.x)*sin(T*5.3+iP.z));a=an*.42;}
else{t=fract(T*.23*q+se*3.7);p.y+=t*17.*q;p.xz+=uW*t*7.+vec2(sin(t*11.+se*60.),cos(t*9.+se*44.))*(1.+t*2.4);o*=.17*q;a=(1.-t)*an*step(.35,fract(se*91.7));}
vD=vec4(ty,se,t,a);vS=(viewMatrix*vec4(uSo,0.)).xyz;vec4 m=viewMatrix*vec4(p,1.);if(ty>.5&&ty<1.5){m.xyz*=1.-min(2.4,length(m.xyz)*.4)/length(m.xyz);float le=.12+.08*sin(T*2.3+se*19.);m.xy+=vec2(o.x,0.);m.xyz+=(viewMatrix*vec4(uW.x*o.y*le,o.y,uW.y*o.y*le,0.)).xyz;}else m.xy+=o;vN=smoothstep(${FOG_N.toFixed(1)},${FOG_F.toFixed(1)},-m.z);gl_Position=projectionMatrix*m;}`,
        fragmentShader:`varying vec2 vU;varying vec4 vD;varying float vN;varying vec3 vS;uniform float uT;uniform vec3 uSL;uniform sampler2D uN;
void main(){float ty=vD.x,se=vD.y,t=vD.z,r=length(vU)*2.;vec3 c;float a;
if(ty<.5){vec2 q=vU*.62+vec2(se*7.3,se*3.1);vec2 w=texture2D(uN,q*.7+vec2(uT*.013,-uT*.021)).rg;float n=texture2D(uN,q+(w-.5)*.35).r,n3=texture2D(uN,q*2.3-(w.gr-.5)*.25-vec2(uT*.018,uT*.035)).g;
a=smoothstep(.0,.55,(1.-r)*1.35+(n-.5)*1.4+(n3-.5)*.9)*(1.-smoothstep(.8,1.,r));
vec3 N=normalize(vec3(vU*2.+(vec2(n,n3)-.5)*2.2,sqrt(max(0.,1.-r*r))+.25));float li=clamp(dot(N,vS)*.62+.46,0.,1.);
c=mix(vec3(.045,.040,.038),vec3(.36,.335,.31),li*(.3+.7*t))*(.7+.6*n3);
c+=uSL*(pow(clamp(dot(N,vS),0.,1.),2.)*.18+max(0.,-vS.z)*.14)*smoothstep(.38,.92,r)*(.4+.6*t);c*=${NACHT?'.42':'1.'};
c+=vec3(1.,.34,.07)*exp(-t*${NACHT?'9.':'15.'})*(.75-vU.y)*${NACHT?'.95':'.75'}*n;a*=min(1.,vD.w*1.05);gl_FragColor=vec4(mix(c,vec3(.56,.52,.45)*${NACHT?'.3':'1.'},vN*.55)*a,a)*(1.-.55*vN);return;}
if(ty<1.5){float v=vU.y+.5;float n=texture2D(uN,vec2(vU.x*.7+se*5.3,v*.6-uT*(.55+se*.2))).r,m=texture2D(uN,vec2(vU.x*1.7+se*2.9,v*1.3-uT*1.15)).g;
float x=vU.x+(n-.5)*.62*v+sin(v*5.-uT*7.+se*30.)*.09*v;
float f=(1.-abs(x)*2.3/(1.05-v*.76))*.98+(n-.5)*1.5*(.22+v)+(m-.5)*.8*(.3+v)-v*.46;f*=smoothstep(0.,.14,v)*(1.-smoothstep(.8,1.,v))*(1.-smoothstep(.36,.5,abs(vU.x)));
a=smoothstep(.02,.34,f);c=mix(vec3(.42,.055,.008),vec3(1.,.36,.04),smoothstep(.04,.36,f));c=mix(c,vec3(1.,.66,.20),smoothstep(.34,.7,f));c=mix(c,vec3(1.,.90,.62),smoothstep(.62,1.,f)*(1.-v));
a*=vD.w;gl_FragColor=vec4(c*a,a*.62)*(1.-.7*vN);return;}
if(ty<2.5){a=pow(max(0.,1.-r),2.2)*vD.w;gl_FragColor=vec4(vec3(1.,.40,.10)*a*.85,a*.10)*(1.-.7*vN);return;}
a=smoothstep(1.,.2,r)*vD.w;gl_FragColor=vec4(vec3(1.,.55,.18)*a,a*.3)*(1.-vN);}`}));
      fm.frustumCulled=false;fm.renderOrder=3;scene.add(fm);m.userData.feuer=fm;
      // Haus k anzünden (ohne k: das nächste zu x); Startzeit in Sekunden der Wetteruhr
      m.userData.zuend=(x,vor,z)=>{let k=-1,d=1e9;for(let i=0;i<K.length;i++)if(K[i][5]>1e5){const e=RI&&z!=null?Math.hypot(K[i][0]-x,K[i][2]-z):Math.abs(K[i][0]-(x||0));if(e<d){d=e;k=i;}}if(k<0)return false;K[k][5]=UWT.value+(vor||0);brfSetzen(K);FEUER.push(K[k].slice(0,5));const G=K.length;let o=0;for(const n of[NR,1,NF,NG]){for(let j=0;j<n;j++)aZ.array[o+k*n+j]=K[k][5];o+=G*n;}aZ.needsUpdate=true;return true;};
      m.userData.feuerStaerke=uS;m.userData.herde=K;}}
  return m;
})();
grabenBauen();
