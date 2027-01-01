/* ====================================================================================================
   Frankreich und England, Stadthäuser (31.12.). Musterhäuser für HAUS.stadt aus denselben Bildern wie das Fachwerk, kein neues Bild.
   Welches Volk baut, sagt volkBau(): GEL.volkbau ('fr'|'en'|'it'|'es'|'al', setzt die Kampagne; Süden: 030e) oder ?bau=… auf der Testseite.
   VOLKBAU.stadt(L,Z,volk,ep): L wie beim Fachwerk, Haus {x,y,z,ry,b,t,h,r,brand}, großer Bau {kirche:1,art,s}. Grundflächen bleiben.
   Haus lokal: Mitte des Grundrisses, Front nach +z. Neuzeit und Napoleon: 030d_volkbau_neuzeit.js.
   ==================================================================================================== */
function volkBau(){const C=/^(fr|en|it|es|al|nb|po|ru|sk)$/,q=new URLSearchParams(location.search).get('bau');if(C.test(q))return q;if(q)return null;const v=GEL&&GEL.volkbau;return C.test(v)?v:null;}
const VOLKBAU=(()=>{
let K,P=null;
const PUTZ={fr:['#d8c9a6','#cdb78c','#e0d5ba','#c4a982','#d6c3a0','#bfae8e','#ded0ae','#c9b59a'],en:['#e9e6da','#dedacb','#e4dccb','#d8d8ce','#ece7d6','#d6cfbd','#e2ddd0','#cfc9b8']};
const putz=(v,i)=>{if(!PUTZ[v])return(/^(it|es|al)$/.test(v)?VOLKSUED:VOLKNORD).putz(v,i);const c=new THREE.Color(PUTZ[v][((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
/* ---- Werkzeug ---- */
function werkzeug(){if(P)return P;K=HAUS.kit;K.material();const{q4,kasten,rohr,wo,rein,mal,lin,UV,UVP,zw,z}=K;
  const W1=[1,1,1],DU=[.30,.31,.34],STEIN=[.90,.83,.68],SOCKEL=[.66,.61,.51],HELL=[1.08,1.02,.86],BACK=[.93,.60,.50],BACK2=[.80,.50,.43];
  const HOLZ={fr:lin('#5d4532'),en:lin('#2e251e')},WEISS=lin('#e6e1d2'),EISEN=lin('#2a2c2e');
  const SCHIEFER=[[.25,.49,.80],[.30,.54,.82],[.21,.43,.72],[.34,.56,.78]],ZIEGEL=[[1,.80,.68],[.88,.70,.62],[1.08,.88,.70],[.80,.66,.60]],STEINDACH=[.66,.66,.62],STROH=[1,.93,.78];
  /* Rechteck in der Wandebene z */
  const f=(m,x0,y0,x1,y1,zz,col,ao)=>{if(x1-x0>.01&&y1-y0>.01)q4(m,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],UVP(m,x0,y0,x1,y1),col,ao);};
  const tri=(m,a,b,c,col)=>{const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);q4(m,a,b,c,c,[[0,0],[w/2.1,0],[w/4.2,h/2.1],[w/4.2,h/2.1]],col);};
  /* die vier Wände: fn(seite, Länge) in Wandkoordinaten x 0..Länge, Blick +z. 0 vorn, 1 rechts, 2 hinten, 3 links */
  const seiten=(w,d,fn,vor=0,y=0)=>{[[-w/2,d/2+vor,0,w],[w/2,d/2+vor,Math.PI/2,d+vor],[w/2,-d/2,Math.PI,w],[-w/2,-d/2,-Math.PI/2,d+vor]].forEach(([x,zz,ry,L],i)=>wo(x,y,zz,ry,()=>fn(i,L)));};
  const sockel=(w,d,h=.35)=>seiten(w+.1,d+.1,(i,L)=>f('stein',0,-.5,L,h,0,SOCKEL));
  /* Balken in der Wandebene */
  const bal=(x,y,X,Y,b,col,t=.045)=>{const l=Math.hypot(X-x,Y-y);if(l<.05)return;rein(new THREE.Matrix4().makeRotationZ(Math.atan2(Y-y,X-x)).setPosition(x,y,0),()=>{if(K.DET)f('holz',0,-b/2,l,b/2,t,col);else kasten('holz',0,-b/2,-.01,l,b/2,t,col,'hlr');});};
  /* Fenster: art 'blei' kleine Scheiben im Holzrahmen, 'kreuz' Steingewände mit Steinkreuz, 'schiebe' weißer Schiebefensterrahmen, 'bogen' Rundbogen */
  const fen=(x,y,b,h,art,laden)=>{const det=K.DET;f('glas',x,y,x+b,y+h,det===2?.03:.02,art==='schiebe'?[.62,.70,.80]:[.55,.58,.62]);if(det===2)return;
    const rm=art==='kreuz'||art==='bogen'?'stein':'holz',rc=art==='schiebe'?WEISS:rm==='stein'?HELL:mal(HOLZ.en,1.5),r=art==='schiebe'?.07:.1,t=art==='schiebe'?.06:.09;
    kasten(rm,x-r,y-r,0,x+b+r,y,t+.04,rc,'h');kasten(art==='schiebe'?'stein':rm,x-r-.03,y+h,0,x+b+r+.03,y+h+(art==='schiebe'?.18:r+.03),t,art==='schiebe'?HELL:rc,'h');
    if(!det){kasten(rm,x-r,y,0,x,y+h,t,rc,'hou');kasten(rm,x+b,y,0,x+b+r,y+h,t,rc,'hou');
      const s=art==='kreuz'?.11:.045,sm=art==='kreuz'?'stein':'holz';f(sm,x+b/2-s/2,y,x+b/2+s/2,y+h,.045,rc);
      if(art==='schiebe'){f('holz',x,y+h*.5-.035,x+b,y+h*.5+.035,.05,rc);for(const q of[.25,.75])f('holz',x,y+h*q-.015,x+b,y+h*q+.015,.04,rc);for(const q of[.25,.75])f('holz',x+b*q-.012,y,x+b*q+.012,y+h,.038,rc);}
      else{f(sm,x,y+h*.66-s/2,x+b,y+h*.66+s/2,.047,rc);if(art==='blei')for(const q of[.25,.75])f('holz',x+b*q-.012,y,x+b*q+.012,y+h,.035,rc);}}
    if(art==='bogen'){const cx=x+b/2,R=b/2;for(let i=0;i<4;i++){const a=Math.PI*i/4,c=Math.PI*(i+1)/4,p=w=>[cx-Math.cos(w)*R,y+h+Math.sin(w)*R*1.3,.025];q4('glas',[cx,y+h,.025],[cx,y+h,.025],p(c),p(a),[[0,0],[0,0],[1,1],[0,1]],[.5,.55,.6]);}}
    if(laden&&!det)for(const[x0,x1]of[[x-r-b*.48,x-r],[x+b+r,x+b+r+b*.48]])kasten('holz',x0,y,0,x1,y+h,.05,laden,'h');};
  const reihe=(L,y,b,h,ab,art,laden,aus)=>{const n=Math.max(1,Math.floor((L-.7)/ab)),g=L/n;for(let i=0;i<n;i++){if(aus&&aus(i,n))continue;fen(g*(i+.5)-b/2,y,b,h,art,laden&&i%2===0?laden:null);}};
  const tuer=(x,b,h,col,rahmen)=>{const det=K.DET;f('holz',x,0,x+b,h,.025,col);if(det===2)return;const m=rahmen?'stein':'holz',c=rahmen||mal(col,1.6);kasten(m,x-.16,0,0,x,h,.1,c,'hu');kasten(m,x+b,0,0,x+b+.16,h,.1,c,'hu');kasten(m,x-.2,h,0,x+b+.2,h+.2,.13,c,'h');if(!det)kasten('stein',x-.2,-.1,0,x+b+.2,.08,.45,SOCKEL,'h');};
  /* Schornstein mit Aufsätzen; n Züge nebeneinander */
  const kamin=(x,zz,y0,y1,n=1,col=BACK,m='ziegel')=>{const det=K.DET,w=.42*n+.18;kasten(m,x-w/2,y0,zz-.3,x+w/2,y1-.55,zz+.3,col,'u');
    if(det===2){kasten(m,x-w/2,y1-.55,zz-.24,x+w/2,y1,zz+.24,mal(col,.9),'u');return;}
    for(let i=0;i<n;i++){const X=x-w/2+.3+i*.42;kasten(m,X-.15,y1-.55,zz-.17,X+.15,y1,zz+.17,mal(col,.92+.16*((i%2))),'u');kasten('stein',X-.2,y1,zz-.22,X+.2,y1+.09,zz+.22,mal(SOCKEL,.8));}
    kasten('stein',x-w/2-.07,y1-.66,zz-.37,x+w/2+.07,y1-.52,zz+.37,mal(SOCKEL,.95));};
  /* Satteldach. quer=false: First in die Tiefe (Giebel zur Gasse), quer=true: First parallel zur Front */
  const dachO=(dach,stroh)=>({dach,holz:HOLZ.fr,stroh:!!stroh});
  const dach=(w,d,y,st,col,quer,stroh,ueb)=>{const o=dachO(col,stroh),u=ueb==null?(stroh?.55:.32):ueb;if(quer)wo(-w/2,0,-d/2,-Math.PI/2,()=>K.dach(d,w,y,st,o,u));else wo(-w/2,0,d/2,0,()=>K.dach(w,d,y,st,o,u));return quer?d/2*st:w/2*st;};
  /* Giebelwand: quer=false vorn und hinten, sonst links und rechts */
  const giebel=(w,d,y,H,m,col,quer,fw,was)=>{const L=quer?d:w,fn=()=>{tri(m,[0,0,0],[L,0,0],[L/2,H,0],col);was&&was(L,H);};
    if(quer){wo(w/2,y,d/2,Math.PI/2,fn);wo(-w/2,y,-d/2,-Math.PI/2,fn);}else{wo(-w/2,y,d/2+(fw||0),0,fn);wo(w/2,y,-d/2,Math.PI,fn);}};
  /* Walmdach (auch Mansarde oben): Traufe w×d in Höhe y, First in Höhe y+H */
  const walm=(w,d,y,H,col,m='ziegel',ue=.3)=>{const x=w/2+ue,zz=d/2+ue,fx=Math.max(0,(w-d)/2),fz=Math.max(0,(d-w)/2),a=[-x,y,zz],b=[x,y,zz],c=[x,y,-zz],e=[-x,y,-zz],A=[-fx,y+H,fz],B=[fx,y+H,fz],C=[fx,y+H,-fz],E=[-fx,y+H,-fz];
    const q=(p0,p1,p2,p3,c_)=>{const l=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),h=Math.hypot(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2]),n=K.DET===2?1:Math.max(1,Math.round(h/1.14)),m_=(u,v,t)=>u.map((s,i)=>s+(v[i]-s)*t);
      for(let r=0;r<n;r++){const s=m_(p0,p3,r/n),t=m_(p1,p2,r/n),tt=m_(p1,p2,(r+1)/n),ss=m_(p0,p3,(r+1)/n),vv=(r*7%6)/6;q4(m,s,t,tt,ss,[[0,vv],[l/2.1,vv],[l/2.1,vv+h/n/1.14],[0,vv+h/n/1.14]],mal(c_,r%2?.96:1.03),[.9,.9,1.02,1.02]);}};
    q(a,b,B,A,col);q(c,e,E,C,mal(col,.93));q(b,c,C,B,mal(col,.97));q(e,a,A,E,mal(col,.95));
    if(K.DET<2){const F=mal(col,.66);if(fz>.1)kasten('ziegel',-.14,y+H-.08,-fz,.14,y+H+.1,fz,F,'u');else kasten('ziegel',-fx-.1,y+H-.08,-.14,fx+.1,y+H+.1,.14,F,'u');}};
  /* Gaube auf der Dachfläche vor der Wandebene: Häuschen mit Fenster und kleinem Satteldach */
  const gaube=(x,y,zz,b,h,col,wand,wc)=>{const det=K.DET;kasten(wand,x-b/2,y,zz-1.1,x+b/2,y+h,zz,wc,det?'hu':'u');f('glas',x-b/2+.14,y+.16,x+b/2-.14,y+h-.12,zz+.02,[.55,.6,.65]);if(det===2)return;
    if(!det)f('holz',x-.03,y+.16,x+.03,y+h-.12,zz+.035,WEISS);for(const s of[-1,1]){const a=[x+s*(b/2+.14),y+h-.03,zz+.14],c=[x+s*(b/2+.14),y+h-.03,zz-1.1],A=[x,y+h+b*.5,zz+.14],C=[x,y+h+b*.5,zz-1.1];q4('ziegel',...(s>0?[a,c,C,A]:[c,a,A,C]),[[0,0],[.6,0],[.6,.5],[0,.5]],col);}
    tri(wand,[x-b/2,y+h,zz+.01],[x+b/2,y+h,zz+.01],[x,y+h+b*.45,zz+.01],wc);};
  return P={K,W1,DU,STEIN,SOCKEL,HELL,BACK,BACK2,HOLZ,WEISS,EISEN,SCHIEFER,ZIEGEL,STEINDACH,STROH,f,tri,seiten,sockel,bal,fen,reihe,tuer,kamin,dach,giebel,walm,gaube};}

/* ---- Fachwerk ----
   fr: enge Ständer, Andreaskreuze unter den Fenstern und an den Ecken. en: dicht gestellte schwarze Pfosten, darüber Felder mit Vierungen (Rauten aus Krummhölzern) */
function gerippe(volk,L,y,h,o={}){const{f,bal,fen,HOLZ,K}=P,H=o.holz||HOLZ[volk],det=K.DET,en=volk==='en';
  f('putz',0,y,L,y+h,0,o.putz||P.W1,[.94,.94,.7,.7]);
  const fenB=en?.95:.66,fenH=Math.min(1.15,h*.44),fy=y+h*.40,nf=o.ohne?0:Math.max(1,Math.floor((L-.5)/(en?2.1:1.7))),g=nf?L/nf:L,oeff=[];for(let i=0;i<nf;i++)oeff.push(g*(i+.5));
  bal(0,y+.09,L,y+.09,.24,H,.075);bal(0,y+h-.09,L,y+h-.09,.22,H,.07);
  if(det===2){for(let x=.1;x<L;x+=(L-.2)/Math.max(2,Math.round(L/1.3)))bal(x,y,x,y+h,en?.22:.18,H);for(const c of oeff)f('glas',c-fenB/2,fy,c+fenB/2,fy+fenH,.05,[.55,.58,.62]);return;}
  const ab=(en?.52:.66)*(det?1.7:1),n=Math.max(2,Math.round((L-.2)/ab)),s=(L-.2)/n,vier=en&&o.vier;
  if(vier){const m=Math.max(2,Math.round(L/1.25)),q=L/m;for(let i=0;i<=m;i++){const x=Math.min(L-.1,Math.max(.1,i*q));bal(x,y,x,y+h,.2,H);}
    bal(0,fy-.06,L,fy-.06,.16,H,.055);const yu=y+.2,yo=fy-.14,my=(yu+yo)/2;for(let i=0;i<m;i++){const a=i*q+.11,b=(i+1)*q-.11,mx=(a+b)/2;bal(a,my,mx,yo,.12,H,.04);bal(mx,yo,b,my,.12,H,.042);bal(b,my,mx,yu,.12,H,.04);bal(mx,yu,a,my,.12,H,.042);}}
  else{for(let i=0;i<=n;i++){const x=.1+i*s;if(!oeff.some(c=>Math.abs(x-c)<fenB/2+.03))bal(x,y,x,y+h,en?.19:.15,H);else{bal(x,y,x,fy,en?.19:.15,H);bal(x,fy+fenH,x,y+h,en?.19:.15,H);}}
    if(!en){bal(0,fy-.1,L,fy-.1,.14,H,.055);for(const c of oeff){const a=c-fenB/2-.05,b=c+fenB/2+.05,yu=y+.15,yo=fy-.14;bal(a,yu,b,yo,.11,H,.05);bal(a,yo,b,yu,.11,H,.052);}}
    else if(!o.glatt)bal(0,y+h*.34,L,y+h*.34,.14,H,.055);
    const e=Math.min(1.1,L*.24);bal(.12,y+.15,e,y+h-.18,.16,H,.06);bal(L-.12,y+.15,L-e,y+h-.18,.16,H,.06);}
  for(const c of oeff)fen(c-fenB/2,fy,fenB,fenH,'blei',o.laden&&(c%2<1)?o.laden:null);}
/* Stadthaus aus Fachwerk. o: ge Obergeschosse, vor Auskragung je Geschoss, quer First parallel zur Gasse, stroh, stein Erdgeschoss aus Stein, vier, kamine */
function fachhaus(volk,w,d,o){const{K,STEIN,SOCKEL,HOLZ,DU,f,seiten,sockel,tuer,fen,dach,giebel,kamin,bal}=P,{wo,kasten,mal}=K,det=K.DET,H=HOLZ[volk];
  const eg=o.eg||2.7,og=2.55,vor=o.vor==null?.3:o.vor,ge=o.ge||0;sockel(w,d);
  seiten(w,d,(i,L)=>{if(o.stein){f('stein',0,0,L,eg,0,mal(STEIN,.96),[.75,.75,1,1]);if(i===0){tuer(L*.14,1.0,2.1,mal(H,1.3),mal(STEIN,1.15));fen(L*.56,.95,Math.min(1.4,L*.3),1.25,'kreuz');}else if(i!==2)fen(L*.45,1.0,.7,1.0,'blei');}
    else{f('putz',0,0,L,eg,0,P.W1,[.75,.75,.9,.9]);bal(0,eg-.1,L,eg-.1,.24,H,.075);bal(0,.1,L,.1,.2,H,.06);if(det<2){const n=Math.max(2,Math.round(L/(volk==='en'?.8:1.1)));for(let j=0;j<=n;j++){const x=Math.min(L-.1,Math.max(.1,j*L/n));bal(x,0,x,eg,.17,H);}}else for(const x of[.12,L-.12])bal(x,0,x,eg,.2,H);
      if(i===0){tuer(L*.12,.95,2.05,mal(H,1.5));fen(L*.55,1.0,Math.min(1.3,L*.32),1.0,'blei');}else if(i===1)fen(L*.4,1.1,.7,.8,'blei');}});
  let y=eg;for(let g=1;g<=ge;g++){const v=vor*g;seiten(w,d,(i,L)=>gerippe(volk,L,y,og,{ohne:i===2&&det>0,vier:o.vier&&g===ge&&i===0,laden:o.laden}),v,0);
    if(det<2){const zz=d/2+v;kasten('holz',-w/2-.04,y-.16,zz-vor-.05,w/2+.04,y+.04,zz+.04,mal(H,1.1),'o');const n=Math.max(2,Math.round(w/.6));if(!det&&vor>.05)for(let k=0;k<=n;k++){const x=-w/2+.1+k*(w-.2)/n;kasten('holz',x-.07,y-.3,zz-vor,x+.07,y-.14,zz+.02,mal(H,.9),'o');}}
    else kasten('holz',-w/2,y-.12,d/2+v-vor,w/2,y,d/2+v,mal(H,1.1),'o');y+=og;}
  const v=vor*ge,dd=d+v,st=o.steil||1.35;let Hh;wo(0,0,v/2,0,()=>{Hh=dach(w,dd,y,st,o.dach,o.quer,o.stroh);
    giebel(w,dd,y,Hh,'putz',P.W1,o.quer,0,(L,h)=>{bal(0,.08,L,.08,.2,H,.07);if(det<2){bal(.16,.1,L/2,h-.14,.19,H,.07);bal(L-.16,.1,L/2,h-.14,.19,H,.07);bal(L*.22,h*.44,L*.78,h*.44,.16,H,.06);}
      const n=det===2?3:Math.max(3,Math.round(L/(volk==='en'?.6:.75)));for(let j=1;j<n;j++){const x=L*j/n,t=(1-Math.abs(x/L-.5)*2)*h-.16;if(t>.3)bal(x,.1,x,t,.14,H,.045);}
      if(volk==='fr'&&det<2){bal(L*.2,.15,L*.42,h*.42,.12,H,.055);bal(L*.8,.15,L*.58,h*.42,.12,H,.055);}
      if(det<2)f('glas',L/2-.3,h*.16,L/2+.3,h*.16+Math.min(.8,h*.24),.065,[.5,.52,.55]);});
    const kn=o.kamine==null?1:o.kamine;for(let k=0;k<kn;k++){const s=k?-1:1;if(o.quer)kamin(s*(w/2-.5),0,y,y+Hh+1.1,volk==='en'?3:1,o.stroh?P.BACK2:P.BACK);else kamin(s*(w/2-.75),-dd*.2,y+Hh*.2,y+Hh+.8,volk==='en'?2:1);}});}
/* Niedriges Landhaus unter Stroh (England) oder Ziegel: Fachwerk, ein Kamin am Giebel */
function kate(volk,w,d,o){fachhaus(volk,w,d,{ge:0,eg:2.3,dach:o.dach,stroh:o.stroh,quer:true,steil:o.steil||1.3,kamine:1});}
/* Steinhaus mit hohen Kreuzstockfenstern (Frankreich), Schieferdach mit Gauben. m: 'stein' oder 'ziegel' (England, mit Steingewänden und Kamingruppen) */
function steinhaus(w,d,o){const{K,STEIN,SOCKEL,HELL,f,seiten,sockel,tuer,fen,reihe,dach,giebel,walm,kamin,gaube}=P,{wo,kasten,mal}=K,det=K.DET,m=o.m||'stein',col=o.col||STEIN,ge=o.ge||1,eg=3,og=2.9,H=eg+og*ge;sockel(w,d,.4);
  seiten(w,d,(i,L)=>{f(m,0,0,L,H,0,col,[.72,.72,1,1]);if(det<2)for(let g=0;g<ge;g++)kasten('stein',-.05,eg+og*g-.09,0,L+.05,eg+og*g+.07,.09,HELL,'h');kasten('stein',-.05,H-.18,0,L+.05,H,.13,mal(HELL,.95),'h');
    if(det<2)for(const e of[0,L])for(let y=.1,n=0;y<H-.4;y+=.55,n++){const b=n%2?.55:.34;kasten('stein',e?e-b:-.04,y,0,e?e+.04:b,y+.44,.05,HELL,'h');}
    const aus=i===0?(k,n)=>k===0:null,ab=o.ab||1.9,hoch=o.hoch||1.75;
    for(let g=0;g<ge;g++)if(i!==2||det<2)reihe(L,eg+og*g+.55,o.fb||.85,hoch,ab,o.art||'kreuz',o.laden);
    if(i===0){const n=Math.max(1,Math.floor((L-.7)/ab)),gw=L/n;tuer(gw*.5-.6,1.2,2.5,P.HOLZ.fr,HELL);for(let k=1;k<n;k++)fen(gw*(k+.5)-.45,.95,.9,1.4,o.art||'kreuz');}else if(i!==2)reihe(L,1.0,.7,1.1,2.6,'kreuz');});
  const st=o.steil||1.45;
  if(o.walm){walm(w,d,H,Math.min(w,d)/2*st,o.dach);for(const s of[-1,1])kamin(s*(w/2-.9),-d*.12,H,H+Math.min(w,d)/2*st+.9,2,m==='ziegel'?col:mal(col,.95),m);
    if(det<2)for(const x of(w>6.5?[-w*.22,w*.22]:[0]))gaube(x,H+.02,d/2+.12,1.0,1.15,o.dach,m,col);}
  else{const Hh=dach(w,d,H,st,o.dach,true,false,.28);giebel(w,d,H,Hh,m,col,true,0,(L,h)=>{if(det<2)f('glas',L/2-.3,h*.22,L/2+.3,h*.22+.8,.02,[.5,.52,.55]);});
    for(const s of[-1,1])kamin(s*(w/2-.36),0,H,H+Hh+1.15,o.zuege||2,m==='ziegel'?col:mal(col,.95),m);
    if(det<2)for(const x of(w>6.5?[-w*.22,w*.22]:[0]))gaube(x,H+.02,d/2+.1,1.05,1.3,o.dach,m,col);}}

/* ---- Große Bauten Mittelalter ---- */
/* Strebebogen: Pfeiler außen, Bogen schräg zur Hochwand */
function strebe(x0,x1,zz,hp,y0,y1){const{K,STEIN,HELL}=P,{kasten,mal,q4,UV}=K,s=Math.sign(x0-x1);
  kasten('quader',x0-.32,-.3,zz-.32,x0+.32,hp,zz+.32,mal(STEIN,.97),'u');if(K.DET<2){kasten('quader',x0-.2,hp,zz-.2,x0+.2,hp+1.1,zz+.2,HELL,'u');for(const r of[.0,.14])q4('quader',[x0-s*.25,hp-.5-r,zz+.16],[x1,y0-r,zz+.16],[x1,y1-r,zz+.16],[x0-s*.25,hp+.1-r,zz+.16],UV('quader',2,.5),r?mal(STEIN,.7):HELL);}
  q4('quader',[x0,hp-.5,zz],[x1,y0,zz],[x1,y1,zz],[x0,hp+.1,zz],UV('quader',2,.6),STEIN);q4('quader',[x0,hp+.1,zz-.18],[x0,hp+.1,zz+.18],[x1,y1,zz+.18],[x1,y1,zz-.18],UV('quader',.4,2),HELL);}
/* Spitzbogenfenster: hoch, dunkel, mit Steinrahmen und Mittelstab */
function lanzette(x,y,b,h){const{K,HELL,f}=P,{q4,kasten}=K,det=K.DET;f('glas',x-b/2,y,x+b/2,y+h,.03,[.55,.62,.72]);q4('glas',[x-b/2,y+h,.03],[x+b/2,y+h,.03],[x,y+h+b*.9,.03],[x,y+h+b*.9,.03],[[0,0],[1,0],[.5,1],[.5,1]],[.55,.62,.72]);if(det===2)return;
  for(const s of[-1,1]){kasten('quader',x+s*(b/2+.07)-.07,y,0,x+s*(b/2+.07)+.07,y+h,.12,HELL,'hou');q4('quader',[x+s*(b/2+.14),y+h,.1],[x,y+h+b*.9+.18,.1],[x,y+h+b*.9,.1],[x+s*b/2,y+h,.1],[[0,0],[.5,0],[.5,.1],[0,.1]],HELL);}
  kasten('quader',x-b/2-.16,y-.14,0,x+b/2+.16,y,.18,HELL,'h');if(!det){kasten('quader',x-.04,y,0,x+.04,y+h+b*.5,.08,HELL,'hou');kasten('quader',x-b/2,y+h*.62,0,x+b/2,y+h*.62+.08,.07,HELL,'h');}}
/* Langhauswand mit Fensterreihe in Wandkoordinaten: von (x,z0) entlang -z oder +z */
const wandZ_=(x,za,zb,y0,y1,fn,col)=>{const{K,f}=P,{wo,mal}=K,L=Math.abs(za-zb),r=x>0;wo(x,0,r?Math.max(za,zb):Math.min(za,zb),r?Math.PI/2:-Math.PI/2,()=>{f('quader',0,y0,L,y1,0,col,[.8,.8,1,1]);fn&&fn(L);});};
/* Französische Kathedrale: hohes Mittelschiff, niedrige Seitenschiffe, Strebewerk, zwei Westtürme, Rosenfenster, runder Chor, steiles Schieferdach. 13,4 × 31,2 */
function kathedrale(){const{K,STEIN,HELL,f,tri,dach,giebel,SCHIEFER}=P,{wo,kasten,q4,UV,mal}=K,det=K.DET,S=mal(STEIN,1.04),dc=SCHIEFER[0],
    zw_=11.6,za=-10.2,hm=13,hs=5.6,xm=3.6,xs=6.0;
  for(const s of[-1,1]){wandZ_(s*xm,za,zw_,hs,hm,L=>{for(let z0=2.2;z0<L-1;z0+=3.5)lanzette(z0,hs+2.2,1.3,3.4);kasten('quader',-.05,hm-.25,0,L+.05,hm+.05,.14,HELL,'h');},S);
    wandZ_(s*xs,za+.6,zw_-4.4,-.5,hs,L=>{for(let z0=1.9;z0<L-1;z0+=3.5)lanzette(z0,1.1,1.2,2.4);},S);
    q4('ziegel',...(s>0?[[xs+.15,hs-.1,zw_-4.4],[xs+.15,hs-.1,za+.6],[xm,hs+1.6,za+.6],[xm,hs+1.6,zw_-4.4]]:[[-xs-.15,hs-.1,za+.6],[-xs-.15,hs-.1,zw_-4.4],[-xm,hs+1.6,zw_-4.4],[-xm,hs+1.6,za+.6]]),UV('ziegel',17,2.6),dc);
    for(let zz=za+.9;zz<zw_-4;zz+=3.5)strebe(s*(xs+.55),s*xm,zz,8.2,9.6,11.2);}
  wo(0,0,(zw_+za)/2,0,()=>dach(2*xm+.1,zw_-za,hm,1.7,dc,false,false,.25));
  /* Chor: halbrund in fünf Seiten, Kegeldach */
  {const n=5,p=(i,r)=>{const a=-Math.PI/2+Math.PI*i/n;return[Math.sin(a)*r,za-Math.cos(a)*r];};for(let i=0;i<n;i++){const a=p(i,xm),b=p(i+1,xm),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(a[1]-b[1],b[0]-a[0]);
      wo(a[0],0,a[1],ry+0,()=>{f('quader',0,-.5,l,hm,0,S,[.8,.8,1,1]);lanzette(l/2,4.2,.9,5.6);});
      const A=p(i,xm+.3),B=p(i+1,xm+.3);tri('ziegel',[A[0],hm-.1,A[1]],[B[0],hm-.1,B[1]],[0,hm+xm*1.6,za],mal(dc,i%2?.94:1.04));
      const q=p(i+.5,xm+2.4);if(det<2||i%2)strebe(q[0],p(i+.5,xm*.9)[0],q[1],7,8.8,10.4);}}
  /* Westfassade mit zwei Türmen */
  wo(-xm,0,zw_,0,()=>{f('quader',0,-.5,2*xm,hm+1.2,0,HELL,[.8,.8,1,1]);tri('quader',[0,hm+1.2,0],[2*xm,hm+1.2,0],[xm,hm+1.2+4.6,0],HELL);});
  wo(0,0,zw_,0,()=>{f('glas',-1.25,0,1.25,3.1,.03,[.35,.26,.18]);tri('glas',[-1.25,3.1,.03],[1.25,3.1,.03],[0,4.8,.03],[.35,.26,.18]);
    for(const r of[1.55,1.9])for(const s of[-1,1]){kasten('quader',s*r-.14,0,0,s*r+.14,3.1,.4-(r-1.55)*.6,mal(HELL,r>1.7?1:.9),'hu');q4('quader',[s*(r+.14),3.1,.3],[0,3.1+r*1.6+.2,.3],[0,3.1+r*1.6-.1,.3],[s*(r-.14),3.1,.3],UV('quader',2,.3),HELL);}
    /* Rose */const R=1.9,cy=9.4,N=det===2?8:16;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(w,r,zz)=>[Math.cos(w)*r,cy+Math.sin(w)*r,zz];tri('glas',p(a,R,.04),p(b,R,.04),[0,cy,.04],[.7,.55,.75]);if(det<2)q4('quader',p(a,R,.1),p(b,R,.1),p(b,R+.32,.1),p(a,R+.32,.1),UV('quader',.7,.3),HELL);}
    if(det<2){for(let i=0;i<8;i++)wo(0,cy,.07,0,()=>K.rein(new THREE.Matrix4().makeRotationZ(i*Math.PI/4),()=>kasten('quader',0,-.05,-.02,R,.05,.04,HELL,'hu')));kasten('quader',-xm,hm+1,0,xm,hm+1.3,.16,HELL,'h');}});
  for(const s of[-1,1]){const x=s*(xm+1.2),zc=zw_-1.7,b=2.55,H=21.5;wo(x,0,zc,0,()=>{for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>{f('quader',-b/2*1.0,-.5,b/2,H,b/2,S,[.8,.8,1,1]);
        wo(0,0,b/2,0,()=>{if(k!==2){lanzette(0,5.2,.6,2.4);if(k===0)lanzette(0,11.2,.8,2.0);}for(const u of[-.55,.55])lanzette(u,15.4,.55,3.8);if(det<2)for(const y of[9.6,14.4,H-.35])kasten('quader',-b/2-.08,y,0,b/2+.08,y+.3,.18,HELL,'h');});});
      for(const u of[-1,1])for(const v of[-1,1]){kasten('quader',u*b/2-.3,-.4,v*b/2-.3,u*b/2+.3,14.4,v*b/2+.3,mal(STEIN,.96),'u');if(det<2){kasten('quader',u*(b/2-.1)-.18,H,v*(b/2-.1)-.18,u*(b/2-.1)+.18,H+1.2,v*(b/2-.1)+.18,HELL,'u');K.rein(new THREE.Matrix4().setPosition(u*(b/2-.1),H+1.2,v*(b/2-.1)),()=>{for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>tri('quader',[-.18,0,.18],[.18,0,.18],[0,1.0,0],HELL));});}}
      for(let k=0;k<4;k++)wo(0,H,0,k*Math.PI/2,()=>{tri('ziegel',[-b/2,0,b/2],[b/2,0,b/2],[0,s>0?5.2:6.4,0],k%2?dc:mal(dc,1.1));if(det<2)f('quader',-b/2,0,b/2,.55,b/2+.04,HELL);});});}}
/* Englische Kirche: Langhaus, Querhaus, breiter Vierungsturm mit Zinnen und Ecktürmchen, gerade geschlossener Chor, flach geneigte Bleidächer, Südvorhalle. 13,4 × 31,2 */
function englischeKirche(){const{K,STEIN,HELL,f,tri,dach,giebel,STEINDACH}=P,{wo,kasten,q4,UV,mal}=K,det=K.DET,S=mal(STEIN,.90),SH=mal(HELL,.94),dc=[.62,.68,.74],xm=4.2,hm=8.4,za=14.6,zb=-14.6,tz=-1.2,tb=3.9;
  for(const[z0,z1,h,st]of[[tz+tb,za,hm,.72],[zb,tz-tb,hm-1.2,.5]]){for(const s of[-1,1])wandZ_(s*xm,z0,z1,-.5,h,L=>{for(let u=2;u<L-1;u+=3.1){lanzette(u,2.0,1.35,3.0);}for(let u=.45;u<L;u+=3.1){kasten('quader',u-.3,-.3,0,u+.3,h*.62,.8,mal(STEIN,.86),'hu');kasten('quader',u-.3,h*.62,0,u+.3,h*.86,.42,mal(STEIN,.86),'hu');}
        kasten('quader',0,h,-.3,L,h+.42,.1,SH,'u');if(det<2)for(let u=.3;u<L-.5;u+=1.3)kasten('quader',u,h+.42,-.22,u+.7,h+.92,.06,SH,'u');},S);
    wo(0,0,(z0+z1)/2,0,()=>dach(2*xm-.5,Math.abs(z1-z0),h+.1,st,dc,false,false,0));}
  /* Giebel: Westfenster und großes Ostfenster der geraden Chorwand */
  wo(-xm,0,za,0,()=>{f('quader',0,-.5,2*xm,hm,0,S,[.8,.8,1,1]);tri('quader',[0,hm,0],[2*xm,hm,0],[xm,hm+xm*.72+.3,0],S);lanzette(xm,3.4,2.6,3.4);f('glas',xm-.9,0,xm+.9,2.5,.03,[.35,.26,.18]);});
  wo(xm,0,zb,Math.PI,()=>{f('quader',0,-.5,2*xm,hm-1.2,0,S,[.8,.8,1,1]);tri('quader',[0,hm-1.2,0],[2*xm,hm-1.2,0],[xm,hm-1.2+xm*.5+.3,0],S);for(const u of[-1.7,0,1.7])lanzette(xm+u,2.2,1.4,u?3.0:3.7);for(const u of[0,2*xm])kasten('quader',u-.5,-.3,0,u+.5,hm-1.8,.9,mal(STEIN,.86),'u');});
  /* Querhaus */
  for(const s of[-1,1]){const x=s*6.4,L=6.4-xm;wo(s>0?xm:x,0,tz+3,0,()=>f('quader',0,-.5,L,hm,0,S));wo(s>0?x:-xm,0,tz-3,Math.PI,()=>f('quader',0,-.5,L,hm,0,S));
    wandZ_(x,tz-3,tz+3,-.5,hm,L=>{lanzette(L/2,2.4,2.1,3.4);tri('quader',[0,hm,0],[L,hm,0],[L/2,hm+2.1,0],S);for(const u of[.3,L-.3])kasten('quader',u-.3,-.3,0,u+.3,hm*.7,.6,mal(STEIN,.86),'hu');},S);
    for(const e of[-1,1])q4('ziegel',...(e*s>0?[[s*xm,hm,tz+e*3.1],[x+s*.1,hm,tz+e*3.1],[x+s*.1,hm+2.0,tz],[s*xm,hm+2.0,tz]]:[[x+s*.1,hm,tz+e*3.1],[s*xm,hm,tz+e*3.1],[s*xm,hm+2.0,tz],[x+s*.1,hm+2.0,tz]]),UV('ziegel',2.4,3.6),dc);}
  /* Vierungsturm */const b=2*tb,H=17.5;wo(0,0,tz,0,()=>{for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>{f('quader',-b/2,hm-1.4,b/2,H,b/2,S,[.82,.82,1,1]);wo(0,0,b/2,0,()=>{for(const u of[-1.4,1.4])lanzette(u,H-5.6,1.15,3.2);
        kasten('quader',-b/2-.1,H-6.6,0,b/2+.1,H-6.35,.16,SH,'h');kasten('quader',-b/2-.12,H-.1,-.35,b/2+.12,H+.25,.18,SH,'u');const n=det===2?3:5;for(let i=0;i<n;i++){const x=-b/2+.5+i*(b-1.9)/(n-1);kasten('quader',x,H+.25,-.32,x+.9,H+1.15,.06,S,'u');}});});
    q4('ziegel',[-b/2,H,b/2],[b/2,H,b/2],[b/2,H,-b/2],[-b/2,H,-b/2],UV('ziegel',b,b),dc);
    for(const u of[-1,1])for(const v of[-1,1]){const x=u*(b/2-.05),zz=v*(b/2-.05);kasten('quader',x-.45,hm-1.4,zz-.45,x+.45,H+1.7,zz+.45,mal(STEIN,.94),'u');if(det<2)wo(x,H+1.7,zz,0,()=>{for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>tri('quader',[-.45,0,.45],[.45,0,.45],[0,1.7,0],SH));});}
    kasten('holz',-.05,H,-.05,.05,H+3.2,.05,P.EISEN,'u');});
  /* Südvorhalle */wo(-xm-1.2,0,8,-Math.PI/2,()=>{for(const u of[-1.5,1.5])wo(u,0,0,0,()=>kasten('quader',-.3,-.3,-1.2,.3,3,1.0,S,'u'));f('glas',-1.2,0,1.2,2.3,.0,[.2,.16,.12]);tri('quader',[-1.8,3,1.0],[1.8,3,1.0],[0,4.6,1.0],S);f('quader',-1.8,2.4,1.8,3,1.0,SH);
    for(const s of[-1,1])q4('ziegel',...(s>0?[[1.95,2.9,1.1],[1.95,2.9,-1.3],[0,4.7,-1.3],[0,4.7,1.1]]:[[-1.95,2.9,-1.3],[-1.95,2.9,1.1],[0,4.7,1.1],[0,4.7,-1.3]]),UV('ziegel',2.4,2.6),dc);});}
/* Kapelle 8 × 14: schmaler Saal, Dachreiter */
function kapelle(volk){const{K,STEIN,HELL,f,tri,dach,SCHIEFER,STEINDACH}=P,{wo,kasten,mal}=K,w=6.6,d=12,h=5,st=volk==='fr'?1.5:.85,dc=volk==='fr'?SCHIEFER[1]:STEINDACH,S=mal(STEIN,.96);
  for(const s of[-1,1])wandZ_(s*w/2,-d/2,d/2,-.5,h,L=>{for(let u=2;u<L-1;u+=2.8)lanzette(u,1.4,.8,2.0);for(const u of[.4,4.6,L-.4])kasten('quader',u-.24,-.3,0,u+.24,h*.72,.55,mal(STEIN,.86),'hu');},S);
  for(const[x,zz,ry]of[[-w/2,d/2,0],[w/2,-d/2,Math.PI]])wo(x,0,zz,ry,()=>{f('quader',0,-.5,w,h,0,S);tri('quader',[0,h,0],[w,h,0],[w/2,h+w/2*st+.2,0],S);if(ry)lanzette(w/2,1.8,1.8,2.4);else{lanzette(w/2,3.4,1.0,1.4);f('glas',w/2-.7,0,w/2+.7,2.4,.03,[.35,.26,.18]);}});
  dach(w,d,h,st,dc,false,false,.3);kasten('holz',-.5,h+w/2*st-.4,d*.2-.5,.5,h+w/2*st+1.3,d*.2+.5,mal(P.HOLZ.fr,1.2),'u');wo(0,h+w/2*st+1.3,d*.2,0,()=>{for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>tri('ziegel',[-.65,0,.65],[.65,0,.65],[0,2.1,0],dc));});}
/* Markthalle 10,6 × 14,2: offene Holzhalle unter großem Walmdach (fr); Obergeschoss aus Fachwerk auf Steinpfeilern (en). Stände dazwischen füllen den Grundriss */
function markthalle(volk){const{K,STEIN,HOLZ,SOCKEL,f,seiten,walm,dach,giebel,ZIEGEL,bal}=P,{wo,kasten,mal,zw}=K,det=K.DET,en=volk==='en',w=9.4,d=12.8,h=en?3.2:3.5,H=HOLZ[volk];
  for(const x of[-w/2+.25,0,w/2-.25])for(let i=0;i<5;i++){const zz=-d/2+.25+i*(d-.5)/4;if(x===0&&(i===0||i===4))continue;if(en){kasten('stein',x-.26,-.3,zz-.26,x+.26,h,zz+.26,STEIN,'u');}else{kasten('stein',x-.24,-.3,zz-.24,x+.24,.5,zz+.24,SOCKEL,'u');kasten('holz',x-.15,.5,zz-.15,x+.15,h,zz+.15,mal(H,1.2),'u');
      if(det<2){for(const s of[-1,1])if(Math.abs(zz+s*1.2)<d/2)K.rein(new THREE.Matrix4().makeRotationX(s*.72).setPosition(x,h-1.1,zz),()=>kasten('holz',-.08,0,-.08,.08,1.45,.08,H,'ou'));}}}
  for(const s of[-1,1])for(let i=0;i<4;i++){const zz=-d/2+1.5+i*3.0;kasten('holz',s*2.9-.6,.0,zz-.9,s*2.9+.6,.85,zz+.9,mal(H,1.5),'u');if(det<2)for(let k=0;k<4;k++)kasten('stoff',s*2.9-.45+zw(-.05,.05),.85,zz-.8+k*.42,s*2.9+.4,1.05+zw(0,.15),zz-.45+k*.42,[[.55,.22,.16],[.42,.46,.2],[.7,.55,.28],[.35,.3,.2]][(i+k)%4],'u');}
  seiten(w,d,(i,L)=>{kasten('holz',-.05,h-.3,-.3,L+.05,h,.06,H,'');});
  if(en){seiten(w+.3,d+.3,(i,L)=>gerippe('en',L,h,2.8,{vier:i%2===0,glatt:1}));const y=h+2.8,Hh=dach(w+.3,d+.3,y,1.05,ZIEGEL[0],false,false,.35);giebel(w+.3,d+.3,y,Hh,'putz',P.W1,false,0,(L,q)=>{bal(0,.1,L,.1,.22,H,.07);bal(.2,.1,L/2,q-.15,.2,H,.07);bal(L-.2,.1,L/2,q-.15,.2,H,.07);for(let j=1;j<8;j++){const x=L*j/8,t=(1-Math.abs(x/L-.5)*2)*q-.2;if(t>.3)bal(x,.1,x,t,.15,H);}});}
  else{walm(w,d,h,6.4,ZIEGEL[1],'ziegel',.9);if(det<2)for(const s of[-1,1]){wo(s*w*.27,h+2.1,0,s*Math.PI/2,()=>P.gaube(0,0,w*.1+.5,.9,.7,ZIEGEL[3],'holz',mal(H,1.4)));}
    wo(0,h+6.3,0,0,()=>{kasten('holz',-.6,0,-.6,.6,1.3,.6,mal(H,1.3),'u');for(let k=0;k<4;k++)wo(0,1.3,0,k*Math.PI/2,()=>P.tri('ziegel',[-.85,0,.85],[.85,0,.85],[0,1.8,0],P.SCHIEFER[0]));});}}
/* Marktkreuz (England): Stufen und Schaft, im Gemenge des Markts */
function marktkreuz(){const{K,STEIN,HELL}=P,{kasten,mal}=K;for(let i=0;i<3;i++){const r=1.5-i*.36;kasten('stein',-r,i*.3-.3,-r,r,i*.3+.02,r,mal(STEIN,.9+i*.05),'u');}
  kasten('stein',-.34,.6,-.34,.34,1.4,.34,STEIN,'u');kasten('stein',-.17,1.4,-.17,.17,4.2,.17,HELL,'u');kasten('stein',-.3,4.2,-.3,.3,4.45,.3,STEIN);kasten('stein',-.11,4.45,-.11,.11,5.3,.11,HELL,'u');kasten('stein',-.5,4.75,-.09,.5,4.97,.09,HELL);}

/* ---- Mittelalter: Muster und große Bauten je Volk. [w, d, Klasse nach Höhe, bauen] ---- */
function muster(volk){const{SCHIEFER:S,ZIEGEL:Z,STROH,STEINDACH:SD,BACK,STEIN}=werkzeug(),fh=(w,d,o)=>()=>fachhaus(volk,w,d,o),sh=(w,d,o)=>()=>steinhaus(w,d,o);
  if(volk==='fr')return[
    [4.6,5.0,0,()=>kate('fr',4.6,5,{dach:Z[0],steil:1.3})],[6.0,5.4,0,()=>kate('fr',6,5.4,{dach:S[1],steil:1.4})],
    [4.8,6.2,1,fh(4.8,6.2,{ge:1,dach:S[0],steil:1.75,vor:.34})],[6.4,6.6,1,fh(6.4,6.6,{ge:1,dach:Z[1],steil:1.4,quer:true,stein:1,vor:.28})],[6.8,6.8,1,sh(6.8,6.8,{ge:1,dach:S[2],steil:1.5})],
    [5.0,6.2,2,fh(5,6.2,{ge:2,dach:S[1],steil:1.85,vor:.28,stein:1})],[5.6,6.6,2,fh(5.6,6.6,{ge:2,dach:Z[3],steil:1.6,vor:.3})],[7.2,6.6,2,sh(7.2,6.6,{ge:2,dach:S[0],steil:1.45,hoch:1.85})],[6.4,6.6,2,sh(6.4,6.6,{ge:2,dach:S[3],walm:1,steil:1.55,hoch:1.85})]];
  return[
    [4.8,4.8,0,()=>kate('en',4.8,4.8,{dach:STROH,stroh:1,steil:1.25})],[6.2,5.6,0,()=>kate('en',6.2,5.6,{dach:STROH,stroh:1,steil:1.3})],
    [6.4,6.4,1,fh(6.4,6.4,{ge:1,dach:STROH,stroh:1,quer:true,steil:1.2,vor:.2})],[4.8,6.2,1,fh(4.8,6.2,{ge:1,dach:Z[0],steil:1.3,vor:.36,vier:1})],[6.6,6.6,1,fh(6.6,6.6,{ge:1,dach:Z[2],steil:1.15,quer:true,vor:.34,vier:1,kamine:2})],
    [5.0,6.4,2,fh(5,6.4,{ge:2,dach:Z[1],steil:1.35,vor:.3,vier:1})],[7.0,6.6,2,fh(7,6.6,{ge:2,dach:SD,steil:1.05,quer:true,vor:.26,stein:1,vier:1,kamine:2})],[6.6,6.6,2,sh(6.6,6.6,{ge:2,m:'ziegel',col:BACK,dach:Z[3],steil:1.1,hoch:1.35,zuege:4})]];}
function grosse(volk){const{STEIN,SCHIEFER,ZIEGEL,SOCKEL}=werkzeug();
  return{kirche:[13.4,31.2,volk==='fr'?kathedrale:englischeKirche],kapelle:[8,14,()=>kapelle(volk)],rathaus:[10.6,14.2,()=>markthalle(volk)],
    zunft:[9,10.6,()=>volk==='fr'?steinhaus(8.6,10,{ge:2,dach:SCHIEFER[0],walm:1,steil:1.6,hoch:1.9,ab:1.7}):fachhaus('en',8.4,9.6,{ge:2,dach:ZIEGEL[0],steil:1.05,vor:.34,stein:1,vier:1,kamine:2,quer:true})],
    speicher:[8.8,13.4,()=>volk==='fr'?steinhaus(8.2,12.8,{ge:1,walm:1,dach:ZIEGEL[1],steil:1.3,ab:3.2,hoch:1.1,fb:.6}):steinhaus(8.2,12.8,{ge:1,m:'ziegel',col:[.86,.56,.46],walm:1,dach:ZIEGEL[3],steil:1.0,ab:3.2,hoch:1.1,fb:.6,zuege:3})]};}

/* ---- Stadt: Musterhäuser als Instanzen (HAUS.stadt) ---- */
function stadt(L,Z,volk,ep){const neu=ep>=3&&typeof VOLKNZ!=='undefined';if(neu)HAUS.kit.NS=256;werkzeug();const NO=/^(nb|po|ru|sk)$/.test(volk),SU=/^(it|es|al)$/.test(volk),M=NO?(neu?VOLKNORDNZ.muster(volk,ep):VOLKNORD.muster(volk)):SU?(neu?VOLKSUEDNZ.muster(volk,ep):VOLKSUED.muster(volk)):neu?VOLKNZ.muster(volk,ep):muster(volk),G=NO?(neu?VOLKNORDNZ.grosse(volk,ep):VOLKNORD.grosse(volk)):SU?(neu?VOLKSUEDNZ.grosse(volk,ep):VOLKSUED.grosse(volk)):neu?VOLKNZ.grosse(volk,ep):grosse(volk);
  const drei=(fn,seed)=>{const g=[];for(let q=0;q<3;q++){K.DET=q;K.sd=seed;K.beginn();K.saat(seed);K.DET=q;fn();g.push(K.netz().geometry);}K.DET=0;return g;};
  /* Neuzeit und Napoleon: sechs statt acht Muster, große Bauten ohne eigene Nahstufe, Bilder in halber Auflösung wie HAUSNZ: höchstens 5 MB mehr als ohne Volk */
  const S=HAUS.stadt(L,Z,{bau(mu){(neu?M.filter((m,i)=>i!==2&&i!==6):M).forEach(([w,d,g,fn],i)=>mu.push({w,d,g,G:drei(fn,1300+i*7919)}));let j=30;for(const a in G){if(!L.some(h=>h.art===a))continue;const[w,d,fn]=G[a];const T=drei(fn,1300+j++*7919);if(neu)T[0]=T[1];mu.push({art:a,w,d,g:9,G:T,k:!neu});}},
    wahl(h,i,mu){if(h.kirche){const k=mu.findIndex(m=>m.art===(h.art||'kirche'));if(k>=0)return k;}const g=h.h>7.2?2:h.h>4.9?1:0;let best=0,bw=1e9;mu.forEach((m,k)=>{if(m.g!==g)return;const e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))*.6+K.ht(i,k,5)*.55;if(e<bw){bw=e;best=k;}});return best;}});
  return S;}
return{stadt,putz,werkzeug,gerippe,fachhaus,steinhaus,kathedrale,englischeKirche,kapelle,markthalle,marktkreuz,lanzette};})();
