/* ========== China der Antike (stil ostasien_cn, Epoche 0/1): Streitende Reiche bis Han ==========
   Stampflehm (hangtu), Lehmziegel, Holzständerbau, graue Rundziegel, Stroh; Hofhäuser, Terrassenbauten, hölzerne Tortürme. Keine Pagoden, keine Quader.
   Quellen und Maße: dev/docs/bauplaene/china_antike.md. Baut auf HAUS (Sammler, Schichtenstapel, Material) auf; die Mauer nutzt die Bausteine der STADTWAND. Nur das Bild. */
/* als Funktion, weil die Teile davor mitten in Klammern enden: so gilt sie im ganzen Schlachtkern (hochgezogen) */
function hanCn(){
const K=HAUS.kit,{q4,kasten,rohr,wo,mal,lin,zw,ht,fb}=K,PI=Math.PI,kl=v=>Math.max(0,Math.min(1,v));
let DET=0;
/* ---------- Schichten für die Häuser ---------- */
function bilder(){K.antik=1;K.NS=256;
  /* graue Hohl- und Deckziegel: senkrechte Rippen je 0,4 m, Querfugen nur schwach, keine Farbe je Ziegel (sonst Karo aus der Ferne) */
  K.EIGEN.ziegel={st:3,rau:.88,fn:(u,v)=>{const x=(u*5)%1,d=Math.abs(x-.5),im=d<.22?Math.sqrt(1-(d/.22)**2):0,ry=(v*7+(im?.4:0))%1,n=fb(u,v,32,32,4,3),f=fb(u,v,3,3,21,4),mo=kl((f-.58)*3);
    let q=.40+(n-.5)*.10+(f-.5)*.16+im*.13;if(!im&&d<.30)q*=.66;if(ry>.90)q*=.86;return[q*(1-mo*.10),q*1.01,q*(.98-mo*.14),im*.95+(1-ry)*.12+n*.08];}};
  /* Stampflehm: Lagen von 8–14 cm, Schalungslöcher */
  K.EIGEN.fachwand={st:2.4,rau:.97,fn:(u,v)=>{const y=v*18+fb(u,v,3,3,7,3)*.5,Y=Math.floor(y),ry=y-Y,n=fb(u,v,40,40,4,3),f=fb(u,v,4,4,19,4),t=ht(((Y%18)+18)%18,3,5),x=(u*4+((Y/6|0)%2)*.5)%1,
    loch=(((Y%6)+6)%6===3)&&Math.hypot((x-.5)*.5,(ry-.5)*.11)<.035,q=loch?.24:.74+(t-.5)*.13+(n-.5)*.17+(f-.5)*.20-(ry<.13?.11:0);return[q,q*.95,q*.87,loch?0:.55+(ry<.13?-.3:0)+n*.3];}};
  /* Fernbild: Lehmwand zwischen Holzpfosten, Gitterfenster (Alpha < .55 = Licht bei Nacht) */
  K.EIGEN.fassade={st:2,rau:.95,fn:(u,v)=>{const x=(u*3)%1,n=fb(u,v,24,24,5,3),f=fb(u,v,4,4,8,4);if(x<.06||x>.94||v>.90)return[.30+n*.1,.21+n*.07,.14+n*.05,.7,.9];
    const ax=Math.abs(x-.5),q=.80+(n-.5)*.14+(f-.5)*.22-(v<.14?.14:0);if(ax<.17&&v>.42&&v<.68){const stab=(x*22)%1<.34;return stab?[.33,.23,.14,.7,.85]:[.09,.07,.05,.1,.4];}
    if(ax<.21&&v>=.38&&v<.72)return[.30,.21,.13,.8,.9];return[q,q*.97,q*.92,.4+n*.3,.95];}};
  Object.assign(K.MASS,{ziegel:2,fassade:4.32,fachwand:2});}
/* ---------- Bauteile der Häuser ---------- */
const HOLZ=['#6b4f36','#5a4330','#76573a','#4f3b2a'].map(lin),TUER=['#4a3020','#5c2f22','#3f2e22'].map(lin),DACH=[[.86,.87,.88],[.74,.75,.77],[.94,.93,.90],[.68,.70,.72]],STROH=[.95,.86,.66],EINS=[1,1,1],DUNKEL=[.5,.45,.4];
const quad=(m,x0,y0,x1,y1,col,zz)=>{const s=K.MASS[m];q4(m,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],[[x0/s,y0/s],[x1/s,y0/s],[x1/s,y1/s],[x0/s,y1/s]],col);};
function tuer(x,b,h,o){if(DET===2){quad('holz',x-b/2,0,x+b/2,h,o.tuer,.03);return;}
  kasten('glas',x-b/2,0,-.02,x+b/2,h,.015,[1.4,1.1,.9],'hlrou');for(const s of[-1,1])quad('holz',x+(s<0?-b/2+.03:.015),.08,x+(s<0?-.015:b/2-.03),h-.04,o.tuer,.03);
  for(const s of[-1,1])kasten('holz',x+s*b/2-.06,0,-.01,x+s*b/2+.06,h+.05,.09,o.holz,'hu');kasten('holz',x-b/2-.16,h,-.01,x+b/2+.16,h+.16,.11,o.holz,'h');
  if(!DET){kasten('stein',x-b/2-.12,0,-.02,x+b/2+.12,.12,.22,[.8,.72,.6],'hu');for(const s of[-1,1])kasten('glas',x+s*.09-.025,h*.52,.03,x+s*.09+.025,h*.58,.055,[3,2.2,1],'h');}}
/* Gitterfenster mit senkrechten Stäben (in Han-Modellen und Gräbern belegt) */
function fenster(x,y,b,h,o){quad('glas',x-b/2,y,x+b/2,y+h,DUNKEL,.015);if(DET===2)return;
  const n=DET?3:Math.max(4,Math.round(b/.13));for(let i=1;i<n;i++){const X=x-b/2+i*b/n;quad('holz',X-.022,y,X+.022,y+h,o.holz,.03);}
  if(DET){quad('holz',x-b/2-.08,y+h,x+b/2+.08,y+h+.1,o.holz,.04);return;}
  kasten('holz',x-b/2-.08,y-.08,-.01,x+b/2+.08,y,.07,o.holz,'h');kasten('holz',x-b/2-.08,y+h,-.01,x+b/2+.08,y+h+.09,.07,o.holz,'h');for(const s of[-1,1])kasten('holz',x+s*b/2-.04,y,-.01,x+s*b/2+.04,y+h,.055,o.holz,'hou');}
/* Ziegeldach: gerade, sanft geneigte Flächen; walm>0: Walmdach (First kürzer), sonst Satteldach mit Giebeln. Firstbalken, Traufscheiben */
function dach(w,d,y,hh,o,p={}){const ue=p.ue==null?.45:p.ue,ug=p.ug==null?.3:p.ug,stroh=p.stroh,m=stroh?'stroh':'ziegel',col=stroh?STROH:o.dach,s=K.MASS[m],x=w/2+ug,z=d/2+ue,yt=y-ue*hh/(d/2),yf=y+hh,f=p.walm?Math.max(.15,(w-d)/2+(p.f||0)):x,L=Math.hypot(z,yf-yt);
  const fl=(a,b,c,dd,c_)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...e),uv=q=>{const u=((q[0]-a[0])*e[0]+(q[1]-a[1])*e[1]+(q[2]-a[2])*e[2])/l;return[u/s,Math.hypot(q[0]-a[0]-e[0]*u/l,q[1]-a[1]-e[1]*u/l,q[2]-a[2]-e[2]*u/l)/s];};q4(m,a,b,c,dd,[a,b,c,dd].map(uv),c_||col);
    if(DET<2){const t=stroh?.24:.09;q4(m,[a[0],a[1]-t,a[2]],[b[0],b[1]-t,b[2]],b,a,[[0,0],[l/s,0],[l/s,t/s],[0,t/s]],mal(c_||col,.55));}};
  fl([-x,yt,z],[x,yt,z],[f,yf,0],[-f,yf,0]);fl([x,yt,-z],[-x,yt,-z],[-f,yf,0],[f,yf,0],mal(col,.94));
  if(p.walm){fl([x,yt,z],[x,yt,-z],[f,yf,0],[f,yf,0]);fl([-x,yt,-z],[-x,yt,z],[-f,yf,0],[-f,yf,0]);}
  else for(const e of[-1,1]){const X=e*w/2,mw=p.wand||'putz',sm=K.MASS[mw];q4(mw,[X,y,e*d/2],[X,y,-e*d/2],[X,yf-.04,0],[X,yf-.04,0],[[0,y/sm],[d/sm,y/sm],[d/2/sm,yf/sm],[d/2/sm,yf/sm]],EINS);}
  if(DET===2)return;
  const gr=(a,b,br,hoch,c)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,ex=-dz/l*br,ez=dx/l*br,A=[a[0],a[1]+hoch,a[2]],B=[b[0],b[1]+hoch,b[2]],uv=[[0,0],[l/2,0],[l/2,.1],[0,.1]];
    q4(m,[a[0]+ex,a[1],a[2]+ez],[b[0]+ex,b[1],b[2]+ez],B,A,uv,c);q4(m,[b[0]-ex,b[1],b[2]-ez],[a[0]-ex,a[1],a[2]-ez],A,B,uv,mal(c,.85));};
  const cg=mal(col,stroh?.8:.66);gr([-f,yf-.04,0],[f,yf-.04,0],stroh?.3:.17,stroh?.16:.24,cg);
  if(!stroh){for(const e of[-1,1])kasten('ziegel',e*f-.14,yf-.02,-.13,e*f+.14,yf+.36,.13,cg,'u');
    if(p.walm)for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])gr([a*x,yt,b*z],[a*f,yf,0],.11,.13,cg);
    else for(const a of[-1,1])for(const b of[-1,1])gr([a*(x-.06),yt,b*z],[a*(x-.06),yf,0],.09,.1,cg);
    if(!DET)for(let q=-x+.2;q<x-.1;q+=.4)for(const b of[-1,1])kasten('ziegel',q-.075,yt-.13,b*z-.04,q+.075,yt+.035,b*z+.04,mal(col,.78),'u');}   // Traufscheiben (wadang)
  if(!DET)for(let q=-w/2+.3;q<w/2;q+=.85)for(const b of[-1,1])kasten('holz',q-.055,yt-.12,b*(d/2-.05),q+.055,yt-.01,b*(z-.1),o.holz,'o');}
/* Haus im Holzständerbau mit Lehmfüllung: Pfosten, Riegel, Tür, Gitterfenster nach vorn, kleine Fenster hinten; p: y (Unterkante), felder, tuer, vorhalle, sockel */
function haus(w,d,h,o,p={}){const y=p.y||0,so=p.sockel==null?.25:p.sockel;
  wo(0,y,0,0,()=>{const fz=p.vorhalle?d/2-p.vorhalle:d/2,t=fz+d/2,zm=(fz-d/2)/2;
    if(DET===2){for(const[ry,L,ab]of[[0,w,t/2],[PI,w,t/2],[PI/2,t,w/2],[-PI/2,t,w/2]])wo(0,0,zm,ry,()=>wo(0,0,ab,0,()=>{const n=Math.max(1,Math.round(L/4.3));q4('fassade',[-L/2,0,0],[L/2,0,0],[L/2,h,0],[-L/2,h,0],[[0,0],[n,0],[n,1],[0,1]],EINS,[.75,.75,1,1]);}));}
    else{kasten('putz',-w/2,0,-d/2,w/2,h,fz,EINS,'ou');kasten('stein',-w/2-.1,-.05,-d/2-.1,w/2+.1,so,fz+.1,[.72,.64,.52],'u');
      const n=p.felder||Math.max(2,Math.round(w/1.9)),g=w/n,ti=p.tuer==null?n>>1:Math.min(n-1,p.tuer);
      wo(0,0,fz,0,()=>{for(let i=0;i<=n;i++){const x=-w/2+i*g;kasten('holz',x-.09,0,-.05,x+.09,h,.075,o.holz,'hu');}kasten('holz',-w/2-.1,h-.24,-.02,w/2+.1,h,.1,o.holz,'h');
        for(let i=0;i<n;i++){const x=-w/2+(i+.5)*g;if(i===ti)tuer(x,Math.min(1.2,g-.3),Math.min(2.2,h-.55),o);else fenster(x,1.05+so*.5,Math.min(.95,g-.55),Math.min(.85,h-1.75),o);}});
      for(const[ry,ab,L]of[[PI/2,w/2,t],[-PI/2,w/2,t],[PI,d/2,w]])wo(0,0,ry===PI?0:zm,ry,()=>wo(0,0,ab,0,()=>{for(const q of[-L/2+.08,0,L/2-.08])kasten('holz',q-.08,0,-.02,q+.08,h,.05,o.holz,'hu');kasten('holz',-L/2,h-.22,-.02,L/2,h,.065,o.holz,'h');
        if(L>3&&!DET)fenster(L*.25,h-1.15,.55,.45,o);}));}
    if(p.vorhalle){const n=Math.max(2,Math.round(w/2.2));for(let i=0;i<=n;i++){const x=-w/2+.14+i*(w-.28)/n;if(DET===2)quad('holz',x-.13,0,x+.13,h,o.saule||o.holz,d/2-.14);
        else{wo(x,0,d/2-.14,0,()=>rohr('holz',.13,.11,h-.25,DET?5:8,o.saule||o.holz,1));kasten('holz',x-.3,h-.27,d/2-.26,x+.3,h-.1,d/2-.02,o.holz);if(!DET)kasten('stein',x-.2,0,d/2-.34,x+.2,.18,d/2+.06,[.8,.73,.6],'u');}}
      if(DET<2)kasten('holz',-w/2,h-.1,d/2-.22,w/2,h+.02,d/2-.06,o.holz);}});}
/* Hofmauer aus Stampflehm mit Ziegel- oder Strohabdeckung */
function mauer(x0,z0,x1,z1,o,p={}){const h=p.h||2.2,t=.34,L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(-(z1-z0),x1-x0);if(L<.2)return;
  wo(x0,0,z0,ry,()=>{if(DET===2){quad('fachwand',0,-.1,L,h,EINS,0);return;}
    kasten('fachwand',0,-.1,-t/2,L,h,t/2,EINS,'uo');const m=p.stroh?'stroh':'ziegel',c=p.stroh?STROH:mal(o.dach,.82),s=K.MASS[m],b=t/2+.14;
    q4(m,[-.04,h-.04,b],[L+.04,h-.04,b],[L+.04,h+.2,0],[-.04,h+.2,0],[[0,0],[L/s,0],[L/s,.16],[0,.16]],c);q4(m,[L+.04,h-.04,-b],[-.04,h-.04,-b],[-.04,h+.2,0],[L+.04,h+.2,0],[[0,0],[L/s,0],[L/s,.16],[0,.16]],mal(c,.9));});}
/* Hoftor: zwei Pfosten, zwei Flügel, kleines Satteldach */
function tor(x,z,b,o,stroh){wo(x,0,z,0,()=>{if(DET===2)quad('holz',-b/2,0,b/2,2.2,o.tuer,0);else{for(const s of[-1,1]){kasten('fachwand',s*(b/2+.28)-.28,-.1,-.24,s*(b/2+.28)+.28,2.45,.24,EINS,'u');quad('holz',s<0?-b/2:.015,0,s<0?-.015:b/2,2.15,o.tuer,.1);kasten('holz',s*b/2-.07,0,-.05,s*b/2+.07,2.3,.17,o.holz,'u');}kasten('holz',-b/2-.3,2.15,-.1,b/2+.3,2.38,.2,o.holz);}
  dach(b+1,.9,2.45,.42,o,{stroh,ue:.2,ug:.1,wand:'fachwand'});});}
/* Kleinzeug im Hof */
function hofzeug(x,z,o){if(DET)return;for(const[a,b,s]of[[0,0,1],[.42,.12,.75]])wo(x+a,0,z+b,0,()=>{rohr('putz',.2*s,.3*s,.4*s,8,lin('#7c6a58'),0);wo(0,.4*s,0,0,()=>rohr('putz',.3*s,.14*s,.28*s,8,lin('#7c6a58'),1));});}
/* ---------- Musterhäuser: [Name, Breite, Tiefe, Klasse 0|1|2, fn] ---------- */
const HAEUSER=[
  ['strohhaus',5,4.6,0,(w,d,o)=>{haus(w,d-.6,2.5,o,{felder:3});wo(0,0,0,0,()=>dach(w,d-.6,2.5,1.75,o,{stroh:1,ue:.55,ug:.4}));}],
  ['strohhof',6,6.4,0,(w,d,o)=>{const t=d*.56;wo(0,0,-d/2+t/2,0,()=>{haus(w,t,2.5,o,{felder:3,tuer:0});dach(w,t,2.5,1.7,o,{stroh:1,ue:.5,walm:1});});
    mauer(-w/2+.17,d/2-.17,-.9,d/2-.17,o,{h:1.7,stroh:1});mauer(.6,d/2-.17,w/2-.17,d/2-.17,o,{h:1.7,stroh:1});mauer(-w/2+.17,-d/2+t,-w/2+.17,d/2,o,{h:1.7,stroh:1});mauer(w/2-.17,d/2,w/2-.17,-d/2+t,o,{h:1.7,stroh:1});hofzeug(w/2-1,d/2-.9,o);}],
  ['ziegelhaus',5.4,5,0,(w,d,o)=>{haus(w,d-.5,2.8,o,{vorhalle:.9,felder:3});dach(w,d-.5,2.8,1.3,o,{ue:.5,ug:.35});}],
  ['winkelhof',6.6,7,1,(w,d,o)=>{const t=d*.46,b=w*.36,q=d-t-.15;wo(0,0,-d/2+t/2,0,()=>{haus(w,t,3.3,o,{vorhalle:.8,felder:3});dach(w,t,3.3,1.55,o,{ue:.45});});
    wo(-w/2+b/2,0,d/2-q/2,0,()=>{wo(0,0,0,PI/2,()=>{haus(q,b,2.5,o,{felder:2});dach(q,b,2.5,.95,o,{ue:.3,ug:.1});});});
    mauer(-w/2+b,d/2-.17,-.35,d/2-.17,o);tor(.55,d/2-.2,1.15,o);mauer(1.45,d/2-.17,w/2-.17,d/2-.17,o);mauer(w/2-.17,d/2,w/2-.17,-d/2+t,o);hofzeug(w/2-.9,d/2-1.1,o);}],
  ['dreiseithof',7.4,7.4,1,(w,d,o)=>{const t=d*.40,b=w*.29,q=d-t-.3;wo(0,0,-d/2+t/2,0,()=>{haus(w,t,3.4,o,{felder:3,sockel:.5});dach(w,t,3.4,1.5,o,{walm:1,ue:.5});});
    for(const s of[-1,1])wo(s*(w/2-b/2),0,-d/2+t+q/2,0,()=>wo(0,0,0,-s*PI/2,()=>{haus(q,b,2.45,o,{felder:2,sockel:.15});dach(q,b,2.45,.8,o,{ue:.25,ug:.05});}));
    mauer(-w/2+b,d/2-.17,-.95,d/2-.17,o);tor(0,d/2-.22,1.25,o);mauer(.95,d/2-.17,w/2-b,d/2-.17,o);}],
  ['mauerhof',6.8,7,1,(w,d,o)=>{const t=d*.44;wo(-w*.07,0,-d/2+t/2+.1,0,()=>{haus(w*.82,t,3.2,o,{felder:3,tuer:1});dach(w*.82,t,3.2,1.5,o,{ue:.5,walm:1});});
    mauer(-w/2+.17,d/2-.17,w/2-2.4,d/2-.17,o);tor(w/2-1.55,d/2-.22,1.2,o);mauer(w/2-.6,d/2-.17,w/2-.17,d/2-.17,o);mauer(-w/2+.17,-d/2,-w/2+.17,d/2,o);mauer(w/2-.17,d/2,w/2-.17,-d/2,o);
    wo(w/2-1.1,0,.55,-PI/2,()=>{haus(2.4,1.7,2.1,o,{felder:2,sockel:.1});dach(2.4,1.7,2.1,.65,o,{stroh:1,ue:.25,ug:.15});});hofzeug(-w/2+.9,1,o);}],
  ['marktladen',6,6.2,1,(w,d,o)=>{const t=d-1.5;wo(0,0,-.75,0,()=>{haus(w,t,3.1,o,{felder:3,tuer:0});dach(w,t,3.1,1.45,o,{ue:.45,ug:.25});});
    if(DET===2)return;for(const x of[-w/2+.15,0,w/2-.15])kasten('holz',x-.07,0,d/2-.18,x+.07,2.25,d/2-.04,o.holz,'u');q4('stroh',[-w/2,2.2,d/2],[w/2,2.2,d/2],[w/2,2.75,d/2-1.55],[-w/2,2.75,d/2-1.55],[[0,0],[w/2.2,0],[w/2.2,.75],[0,.75]],STROH);
    kasten('holz',.25,0,d/2-.85,w/2-.35,.8,d/2-.35,o.holz,'u');if(!DET)for(let i=0;i<4;i++)wo(.55+i*.55,.8,d/2-.6,0,()=>rohr('putz',.13,.1,.24,7,lin(i%2?'#7c6a58':'#96664a'),0));}],
  ['halle schlicht',7.4,5.6,1,(w,d,o)=>{haus(w,d-.4,3.2,o,{vorhalle:1,sockel:.45});dach(w,d-.4,3.2,1.5,o,{ue:.55,walm:1});}],
  ['lou',5.6,5.8,2,(w,d,o)=>{haus(w,d,3,o,{felder:3});dach(w,d,3,.75,o,{ue:.75,ug:.75,walm:1,f:1.6});wo(0,0,0,0,()=>{haus(w*.74,d*.66,2.6,o,{y:3.35,felder:2,sockel:.1});});wo(0,0,0,0,()=>dach(w*.74,d*.66,5.95,1.3,o,{ue:.6,ug:.4,walm:1}));}],
  ['speicherhaus',5.2,5.4,2,(w,d,o)=>{if(DET<2)for(const x of[-w/2+.25,0,w/2-.25])for(const z of[-d/2+.25,d/2-.25])kasten('holz',x-.13,0,z-.13,x+.13,.9,z+.13,o.holz,'ou');kasten('holz',-w/2,.8,-d/2,w/2,1.0,d/2,o.holz,DET===2?'u':'');
    haus(w-.3,d-.3,3.5,o,{y:1,felder:3,sockel:.05});dach(w-.3,d-.3,4.5,1.45,o,{ue:.55,ug:.4});if(!DET)for(let i=0;i<5;i++)kasten('holz',-.55,i*.2,d/2+1-i*.2-.22,.55,i*.2+.2,d/2+1-i*.2,o.holz,'u');}],
  ['hof mit lou',7.2,7.2,2,(w,d,o)=>{const t=d*.42,b=w*.42;wo(-w/2+b/2,0,-d/2+t/2,0,()=>{haus(b,t,4.9,o,{felder:2,sockel:.4});dach(b,t,4.9,1.25,o,{walm:1,ue:.7,ug:.7});if(DET<2){kasten('holz',-b/2-.3,2.75,-t/2-.3,b/2+.3,2.9,t/2+.3,o.holz,'o');dach(b,t,2.9,.35,o,{walm:1,ue:.45,ug:.45,f:t-b*.4});}});
    wo(b/2,0,-d/2+t/2,0,()=>{haus(w-b,t,3.1,o,{felder:2,vorhalle:.7});dach(w-b,t,3.1,1.35,o,{ue:.4,ug:.05});});
    mauer(-w/2+.17,d/2-.17,-.9,d/2-.17,o,{h:2.6});tor(0,d/2-.22,1.2,o);mauer(.9,d/2-.17,w/2-.17,d/2-.17,o,{h:2.6});mauer(-w/2+.17,-d/2+t,-w/2+.17,d/2,o,{h:2.6});mauer(w/2-.17,d/2,w/2-.17,-d/2+t,o,{h:2.6});hofzeug(w/2-1,0,o);}]];
/* ---------- große Bauten ---------- */
/* Lehmterrasse mit geböschten Seiten und Estrich */
function terrasse(w,d,y0,y1,x=0,z=0){const b=(y1-y0)*.14,P=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]],A=P.map(([px,pz])=>[px+Math.sign(px-x)*b,y0-.1,pz+Math.sign(pz-z)*b]),B=P.map(([px,pz])=>[px,y1,pz]);
  for(let i=0;i<4;i++){const j=(i+1)%4,L=i%2?d:w;q4('fachwand',A[i],A[j],B[j],B[i],[[0,0],[L/2,0],[L/2,(y1-y0)/2],[0,(y1-y0)/2]],EINS,[.7,.7,1,1]);}
  q4('erde',B[0],B[1],B[2],B[3],[[0,0],[w/3,0],[w/3,d/3],[0,d/3]],[.86,.76,.62]);if(DET<2)kasten('holz',x-w/2-.05,y1-.22,z+d/2-.06,x+w/2+.05,y1-.04,z+d/2+.07,HOLZ[1],'h');}
function treppe(x,y1,z,b,t){const n=DET===2?2:Math.max(4,Math.round(y1/.22));for(let i=0;i<n;i++)kasten('stein',x-b/2,0,z,x+b/2,y1*(n-i)/n,z+t*(i+1)/n,[.74,.66,.52],'uh');}
/* Schmuckturm (que) vor Palast und Tempel: Lehmpfeiler mit kleinem Ziegeldach */
function que(x,z,h,o){wo(x,0,z,0,()=>{terrasse(1.3,1.1,0,h);kasten('holz',-.85,h,-.75,.85,h+.35,.75,o.holz);dach(1.7,1.5,h+.35,.6,o,{walm:1,ue:.35,ug:.35});});}
const GROSS={
  tempel:['ahnentempel',13,20,(w,d,o)=>{const t=8.4,hz=-d/2+t/2+.6;terrasse(w-1,t+1.6,0,1.5,0,hz);treppe(0,1.5,hz+t/2+.8,3.2,2);
    wo(0,1.5,hz,0,()=>{haus(w-2.6,t-.6,4,o,{vorhalle:1.6,felder:5,sockel:.3});dach(w-2.6,t-.6,4,2.5,o,{walm:1,ue:.9,ug:.9});});
    mauer(-w/2+.17,hz+t/2,-w/2+.17,d/2-.2,o,{h:2.6});mauer(w/2-.17,d/2-.2,w/2-.17,hz+t/2,o,{h:2.6});mauer(-w/2+.17,d/2-.2,-1.9,d/2-.2,o,{h:2.6});mauer(1.9,d/2-.2,w/2-.17,d/2-.2,o,{h:2.6});
    wo(0,0,d/2-1,0,()=>{for(const x of[-1.75,1.75])kasten('holz',x-.14,0,-.14,x+.14,3.3,.14,o.saule,'u');kasten('holz',-2,2.9,-.18,2,3.25,.18,o.saule);dach(4,2,3.3,.95,o,{ue:.5,ug:.4});});
    for(const s of[-1,1])wo(s*3.6,0,hz+t/2+3.6,0,()=>hofzeug(0,0,o));}],
  tempel2:['schrein',8,13,(w,d,o)=>{terrasse(w-1,7.4,0,.9,0,-d/2+4.2);treppe(0,.9,-d/2+7.9,2.2,1.2);wo(0,.9,-d/2+4.2,0,()=>{haus(w-2.2,5.6,3.3,o,{vorhalle:1.2,felder:3});dach(w-2.2,5.6,3.3,1.8,o,{walm:1,ue:.7,ug:.7});});
    for(const s of[-1,1])que(s*(w/2-1),d/2-1,3.4,o);mauer(-w/2+.17,-.5,-w/2+.17,d/2-.2,o,{h:1.8});mauer(w/2-.17,d/2-.2,w/2-.17,-.5,o,{h:1.8});}],
  palast:['terrassenpalast',21,21,(w,d,o)=>{/* Hochterrasse (tai) wie der Congtai in Handan: zwei Stufen, Umgang, Halle mit doppeltem Dach */
    terrasse(w-2,15,0,3,0,-2.5);terrasse(w-7,10,3,5.4,0,-4);treppe(0,3,5,4.6,4.4);wo(0,3,0,0,()=>treppe(0,2.4,1,3.4,3.2));
    wo(0,5.4,-4,0,()=>{haus(w-9.4,7,3.6,o,{vorhalle:1.4,felder:5,sockel:.45});dach(w-9.4,7,3.6,1.1,o,{walm:1,ue:1.3,ug:1.3,f:2.2});haus(w-12.4,4.4,2.2,o,{y:4.1,felder:3,sockel:.1});wo(0,6.3,0,0,()=>dach(w-12.4,4.4,0,2.1,o,{walm:1,ue:1,ug:1}));});
    for(const s of[-1,1]){wo(s*(w/2-3.1),3,.6,0,()=>{haus(3.2,7,2.6,o,{felder:2,sockel:.1});wo(0,0,0,PI/2,()=>dach(7,3.2,2.6,1.1,o,{ue:.5,ug:.4}));});que(s*(w/2-3),d/2-1.6,5.2,o);}}],
  halle:['markthalle',19,6.4,(w,d,o)=>{kasten('stein',-w/2,-.1,-d/2,w/2,.35,d/2,[.7,.62,.5],'u');haus(w-.6,d-.6,3.3,o,{vorhalle:2.6,felder:8,sockel:.35});dach(w-.6,d-.6,3.3,1.75,o,{ue:.65,ug:.5,walm:1});}],
  speicher:['speicher',9,13,(w,d,o)=>{for(const z of[-d/4,d/4])wo(0,0,z,0,()=>{kasten('stein',-w/2,-.1,-d/4+.7,w/2,.9,d/4-.7,[.7,.62,.5],'u');haus(w-.4,d/2-1.8,3.2,o,{y:.9,felder:4,sockel:.05,tuer:1});dach(w-.4,d/2-1.8,4.1,1.6,o,{ue:.6,ug:.4});
      if(DET<2)for(const x of[-w*.22,w*.22])wo(x,5.7,0,0,()=>{kasten('holz',-.35,-.4,-.3,.35,.15,.3,HOLZ[1],'u');dach(.8,.8,.15,.32,o,{ue:.2,ug:.15});});});}]};
const PUTZ=['#bfa277','#b39068','#c8ae86','#a68a66','#cdbd9c','#ad9072','#b99c74','#c4b08c'];
const putz=i=>{const c=new THREE.Color(PUTZ[((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.1,c.g*1.1,c.b*1.1];};
function muster(i,fn,w,d){const o={holz:HOLZ[i%4],tuer:TUER[i%3],dach:DACH[(i*3)%4],saule:lin('#7a352a')};const G=[];
  for(let q=0;q<3;q++){DET=q;K.DET=q;K.sd=900+i*7919;K.leer();K.W=q<2?.6+i*.5:0;fn(w,d,o);G.push(K.netz().geometry);}DET=0;K.DET=0;K.W=0;return G;}
/* erst beim Beginn (wie HANTIK der Antike): Häuser setzen, dann Höfe und Marktstände */
function beginn(L,Z,dann){if(HSTADT)return;const t0=performance.now();for(const h of L)if(h.pi>=0)h.c=putz(h.pi);
  HSTADT=stadt(L,Z);HSTADT.det=HANDY?.7:1;HSTADT.bau='han';window._hz=Math.round(performance.now()-t0);for(const o of HSTADT.meshes)scene.add(o);GMATS.push(...HSTADT.mat);TEXS.push(...HAUS.stapel);dann();}
/* große Bauten für den Bebauungsplan: Ahnentempel zuerst (Schlüsselort), dann Terrassenpalast, Markthalle, Speicher */
function plan(G,gross){const B=(art,w,d,ort)=>({art,w,d,ort}),T=B('tempel',13,20,'kirche'),P=B('palast',21,21,'kirche'),H=B('halle',19,6.4,'markt'),S=B('speicher',9,13,'rand'),k=B('tempel2',8,13,'kirche');
  return[T,P,H,S,...(G>2?[k,{...S}]:[]),...(gross?[{...H},{...S}]:[])];}
/* wie HAUSAN.stadt: eigene Musterhäuser für HAUS.stadt */
function stadt(L,Z){bilder();const art={};
  return HAUSAN.schatten(HAUS.stadt(L,Z,{bau(mu){K.material();HAEUSER.forEach(([name,w,d,g,fn],i)=>mu.push({name,w,d,g,G:muster(i,fn,w,d)}));
      let j=40;for(const a in GROSS){const[name,w,d,fn]=GROSS[a];if(!L.some(h=>h.art===a))continue;art[a]=mu.length;mu.push({name,w,d,g:9,k:1,G:muster(j++,fn,w,d)});}},
    wahl(h,i,mu){if(h.kirche){const k=art[h.art]!=null?art[h.art]:Object.values(art)[0],m=mu[k];h.s=Math.max(.45,Math.min(1.2,Math.min(h.bw/m.w,h.bd/m.d)));return k;}
      if(h.mod!=null)return h.mod;const r=ht(i,9,3),g=h.h>8?(r<.5?2:1):h.h>5.5?(r<.18?2:1):r<.6?0:1;h.yk=1;let best=0,bw=1e9;mu.forEach((m,k)=>{if(m.g!==g)return;const e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))+ht(i,k,17)*.55;if(e<bw){bw=e;best=k;}});return best;}}),L.length);}

/* ==================== Stadtmauer und Tore (Atlas der STADTWAND) ==================== */
/* Atlasfelder neu bemalen: 0–3 Lehmziegel, 4–7 Holzgeschoss der Türme, 8–10 graue Rundziegel, 12/13 Stampflehm. g: Zeichenfläche (D je Feld), SK: Verdichtung */
function atlas(g,D,SK,zf,vn){
  const ro=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const pix=(cx,cy,f)=>{const n=D*SK,im=g.createImageData(n,n),d=im.data;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=f(x/SK,y/SK),o=(y*n+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255;}g.putImageData(im,cx*SK,cy*SK);};
  for(let k=0;k<4;k++){const cx=k*D;   // Lehmziegel im Verband, teils verputzt
    pix(cx,0,(x,y)=>{const R=y/9|0,xx=(x+(R%2)*12+(k*7))/24,X=xx|0,fu=(y%9)<1.3||(xx%1)<.05,t=vn(X*7.3+k*31,R*5.1),n=vn(x*.45,y*.45),pu=Math.max(0,Math.min(1,(vn(x*.028+k*9,y*.028)-.46)*5)),q=(fu?150:168+(t-.5)*44)+(n-.5)*26,p=184+(n-.5)*22+(vn(x*.07,y*.07+k)-.5)*30;
      const a=q+(p-q)*pu,s=y>D*.8?1-(y-D*.8)/D*.9:1;return[a*s,(a-9)*s,(a-27)*s];});}
  for(let k=0;k<4;k++){const cx=k*D,cy=D;   // Holzständer, Lehmfelder, Gitterfenster, Tür
    pix(cx,cy,(x,y)=>{const n=vn(x*.3,y*.3+k),f=vn(x*.04+k*3,y*.04),q=182+(n-.5)*24+(f-.5)*34;return[q,q-12,q-34];});
    for(let i=0;i<=4;i++){ro(cx+i*63-5,cy,10,D,'#4a3423');}for(const y of[0,44,D-22])ro(cx,cy+y,D,12,'#43301f');
    for(let i=0;i<4;i++){const x=cx+i*63+14,y=cy+92;if(i===(k%4)){ro(x-3,cy+80,42,D-80,'#38281a');ro(x+1,cy+86,34,D-92,'#5a3a26');ro(x+17,cy+86,2,D-92,'#2a1c12');continue;}ro(x-2,y-6,40,84,'#43301f');ro(x+2,y,32,72,'#1a140f');for(let s=4;s<32;s+=7)ro(x+2+s,y,2.6,72,'#7a5c3e');}}
  for(let k=0;k<3;k++){const cx=k*D,NB=8;   // Dachziegel: Deckziegel als helle Rippen, Querfugen schwach, nur große weiche Flecken
    pix(cx,2*D,(x,y)=>{const u=(x/D*NB)%1,d=Math.abs(u-.5),im=d<.23?Math.sqrt(1-(d/.23)**2):0,ry=((y+(im?9:0))%21)/21,f=vn(x*.025+k*11,y*.025),n=vn(x*.5,y*.5);
      let q=112+k*5+im*36-(d>=.23&&d<.33?30:0)+(f-.5)*30+(n-.5)*10;if(ry>.9)q*=.90;const mo=Math.max(0,f-.6)*40;return[q-mo*.4,q+1,q+1-mo];});}
  for(let k=0;k<2;k++){const cx=k*D,L=[];let s=0;while(s<D){const q=5+zf()*3.4;L.push([s,q,(zf()-.5)*24,zf()*40]);s+=q;}   // Stampflehm: Lagen, Schalungslöcher, Kastenfugen
    pix(cx,3*D,(x,y)=>{const yy=Math.max(0,Math.min(D-.1,y+(vn(x*.03+k*5,y*.01)-.5)*3));let i=0;while(i<L.length-1&&L[i+1][0]<=yy)i++;const l=L[i],ry=(yy-l[0])/l[1],n=vn(x*.5,y*.5),f=vn(x*.022+l[3],y*.022),mittel=vn(x*.12,y*.12+k*4);
      let q=186+l[2]+(n-.5)*26+(f-.5)*36+(mittel-.5)*18+(Math.random()-.5)*10;if(ry<.16)q-=24*(.4+mittel);else if(ry<.34)q+=8;
      if(i%7===3&&Math.hypot(((x+l[3]*3+(vn(i*3.1,x/37|0)-.5)*14)%37)-18,(ry-.55)*l[1]*1.25)<2.9)q=72;
      const bx=(x+k*43)%97;if(bx<1.3)q-=20;const st=Math.max(0,vn(x*.16,y*.006+k)-.6)*70*Math.max(0,1-y/D);return[q-st,q-10-st,q-30-st];});}}
/* Werkzeuge aus der STADTWAND: vier, quader, holzf, stein, dach (Farbe), erde */
const mauerbau=A=>{const{vier,quader,holzf,stein}=A,TORE=[],dc=[.43,.45,.43],dk=dc.map(v=>v*.6),dg=[.030,.024,.018];
  /* geböschter Lehmkörper: unten b0 x t0, oben b1 x t1, um (mx,mz) */
  const boesch=(mx,mz,y0,y1,b0,t0,b1,t1,deckel=true)=>{const E=(b,t,y)=>[[mx-b/2,y,mz+t/2],[mx+b/2,y,mz+t/2],[mx+b/2,y,mz-t/2],[mx-b/2,y,mz-t/2]],U=E(b0,t0,y0),O=E(b1,t1,y1),m=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f];
    for(let i=0;i<4;i++){const j=(i+1)%4,n=Math.max(1,Math.round((i%2?t0:b0)/8.6));for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;vier(m(U[i],U[j],a),m(U[i],U[j],b),m(O[i],O[j],b),m(O[i],O[j],a),12+(k+i&1),stein);}}
    if(deckel)vier(O[0],O[1],O[2],O[3],12,stein.map(v=>v*.82),[.1,.1,.6,.3]);};
  /* Walmdach aus grauen Ziegeln, gerade, mit Grat und First; Ziegelfeld je 4 m, damit die Rippen 0,5 m breit bleiben */
  const walm=(mx,y,mz,b,t,h,ue)=>{const x=b/2+ue,z=t/2+ue,f=Math.max(.2,(b-t)/2),yt=y-ue*.25,yf=y+h,P=(px,py,pz)=>[mx+px,py,mz+pz],m=(p,q,a)=>[p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a,p[2]+(q[2]-p[2])*a];
    const fl=(a,b_,c,d,l,k)=>{const n=Math.max(1,Math.round(l/4));for(let i=0;i<n;i++)vier(m(a,b_,i/n),m(a,b_,(i+1)/n),m(d,c,(i+1)/n),m(d,c,i/n),8+(i%3),dc.map(v=>v*k));
      vier([a[0],a[1]-.16,a[2]],[b_[0],b_[1]-.16,b_[2]],b_,a,12,dk,[.3,.3,.4,.34]);};
    fl(P(-x,yt,z),P(x,yt,z),P(f,yf,0),P(-f,yf,0),2*x,1);fl(P(x,yt,-z),P(-x,yt,-z),P(-f,yf,0),P(f,yf,0),2*x,.9);fl(P(x,yt,z),P(x,yt,-z),P(f,yf,0),P(f,yf,0),2*z,.96);fl(P(-x,yt,-z),P(-x,yt,z),P(-f,yf,0),P(-f,yf,0),2*z,.96);
    quader(mx,yf-.12,mz,2*f+.3,yf+.3,.36,8,8,8,dk);for(const e of[-1,1])quader(mx+e*f,yf+.2,mz,.34,yf+.75,.42,8,8,8,dk);
    for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[mx+a*x,yt,mz+c*z],q=[mx+a*f,yf,mz],ex=c*.16,ez=-a*.16;vier([p[0]-ex,p[1]+.02,p[2]-ez],[p[0]+ex,p[1]+.02,p[2]+ez],[q[0]+ex,q[1]+.22,q[2]+ez],[q[0]-ex,q[1]+.22,q[2]-ez],8,dk,[0,0,.1,1]);}};
  /* offene Laube aus Pfosten und Brüstung auf einer Plattform, darüber Dach */
  const laube=(mx,y,mz,b,t,hh)=>{const nx=Math.max(2,Math.round(b/2.6));quader(mx,y,mz,b+.7,y+.22,t+.7,15,15,15,holzf);
    for(let i=0;i<=nx;i++)for(const s of[-1,1])quader(mx-b/2+i*b/nx,y,mz+s*t/2,.3,y+hh,.3,15,15,null,holzf);
    for(const s of[-1,1]){quader(mx,y+.95,mz+s*t/2,b,y+1.07,.14,15,15,15,holzf,5);quader(mx+s*b/2,y+.95,mz,.14,y+1.07,t,15,15,15,holzf,5);quader(mx,y+hh-.4,mz+s*t/2,b+.3,y+hh,.34,15,15,15,holzf,5);quader(mx+s*b/2,y+hh-.4,mz,.34,y+hh,t,15,15,15,holzf,5);}
    quader(mx,y+.2,mz-.2,b*.5,y+hh,t*.45,4,4,null,[holzf[0]*2,holzf[1]*2,holzf[2]*2],b*.5);};
  /* Brustwehr aus Lehmziegeln mit Scharten und Ziegelabdeckung statt Zinnen */
  const wehr=(x0,x1,y,mz,col)=>{const n=Math.max(1,Math.round((x1-x0)/3.4)),s=(x1-x0)/n,c=[stein[0]*1.08,stein[1]*1.03,stein[2]*.98];quader((x0+x1)/2,y,mz,x1-x0,y+.55,.6,0,0,0,c,6);
    for(let k=0;k<n;k++){const x=x0+(k+.5)*s;quader(x,y+.55,mz,s*.72,y+1.3,.55,0,0,null,c,6);quader(x,y+1.3,mz,s*.72+.16,y+1.44,.78,8,8,8,dk);}};
  return{boesch,walm,laube,wehr,
    /* Mauerabschnitt: geböschter Stampflehm, Wehrgang bei h, Brustwehr außen */
    wand(L,h){boesch(0,0,-2,h,L+.04,4.7,L+.04,3.0,false);quader(0,h-.2,.0,L,h,3.2,12,12,12,stein.map(v=>v*.86),8.6);boesch(0,0,-2,.5,L+.1,5.3,L+.1,4.7);wehr(-L/2,L/2,h,1.3);},
    /* Lehmsockel mit Holzturm */
    turm(h,tief){boesch(0,.8,-2,h+.6,8.2,8.2,6.4,6.4);wehr(-3.2,3.2,h+.6,3.7);laube(0,h+.6,.5,4.6,4.2,3.1);walm(0,h+3.75,.5,4.6,4.2,2.1,1.15);},
    /* beide Sockel neben dem Tor (u = -1|1) */
    flanke(x,h){boesch(x,.6,-2,h+.9,7.4,8.4,6.0,6.8);wehr(x-3,x+3,h+.9,3.7);},
    /* Torturm über der Durchfahrt: Holzgeschoss und Dach auf schmaler Plattform, nach vorn zurückgesetzt, damit das Tor zu sehen ist */
    blick(netz){if(TORE.length)torFrei(netz,TORE);},
    torhaus(h,mx,mz,y){TORE.push([mx,mz,y+h+1.3]);quader(0,h+.4,-.6,8.6,h+.95,5.4,15,15,15,holzf,5);laube(0,h+.95,-1.1,10.6,3.6,3.2);walm(0,h+4.2,-1.1,10.6,3.6,2.2,.85);},
    /* Durchfahrt: Pfosten und Sturzbalken vor den Flügeln, Balkendecke */
    durchfahrt(){for(const u of[-1,1]){quader(u*3,-2,1.45,.55,5.0,.6,15,15,15,holzf,5);quader(u*3,-.2,1.5,.85,.5,.95,12,12,12,stein);}quader(0,4.75,1.5,7,5.35,.7,15,15,15,holzf,3.5);quader(0,5.35,1.45,7.4,5.55,.9,8,8,8,dk);},
    /* Ziehbrunnen mit Holzrahmen und Dächlein */
    brunnen(){for(const[x,z,b,t]of[[0,.8,1.9,.3],[0,-.8,1.9,.3],[.8,0,.3,1.3],[-.8,0,.3,1.3]])quader(x,-.3,z,b,.75,t,15,15,15,holzf);vier([-.65,.3,.65],[.65,.3,.65],[.65,.3,-.65],[-.65,.3,-.65],14,dg);
      for(const x of[-1.15,1.15])quader(x,-.3,0,.2,3,.2,15,15,null,holzf);quader(0,2.5,0,2.5,2.68,.16,15,15,15,holzf);quader(0,1.6,0,.34,2.0,.34,15,15,15,holzf);walm(0,3,0,2.4,1.2,.7,.4);}};};
/* ---------- Blick aufs Tor frei: Aufbauten über dem Tor werden beim Kampf davor durchrastert (wie die Überblendung der Häuser) ---------- */
function torFrei(netz,tore){const V=Array.from({length:4},()=>new THREE.Vector4(0,0,1e4,0));tore.slice(0,4).forEach((t,i)=>V[i].set(t[0],t[1],t[2],0));
  const vor=netz.material.onBeforeCompile,key=netz.material.customProgramCacheKey;
  netz.material.onBeforeCompile=q=>{vor(q);q.uniforms.uTor={value:V};q.fragmentShader=q.fragmentShader.replace('uniform float uTb;','uniform float uTb;uniform vec4 uTor[4];')
    .replace('#include <color_fragment>','#include <color_fragment>\n{for(int i=0;i<4;i++){if(uTor[i].w>0.&&vNw.y>uTor[i].z&&distance(vNw.xz,uTor[i].xy)<9.5){if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<uTor[i].w)discard;}}}');};
  netz.material.customProgramCacheKey=()=>key()+'tor';
  let t0=0,tp=0;netz.onBeforeRender=()=>{const jt=performance.now();if(jt===t0)return;const dt=Math.min(.1,(jt-t0)/1000);t0=jt;if(jt-tp>250){tp=jt;for(let i=0;i<Math.min(4,tore.length);i++){const t=tore[i];
        t.ziel=phase!=='aufstellung'&&U.some(u=>!u.wehr&&!gone(u)&&Math.hypot(u.cx-t[0],u.cz-t[1])<30)?.8:0;}}
    for(let i=0;i<Math.min(4,tore.length);i++)V[i].w+=Math.max(-dt*1.6,Math.min(dt*1.6,(tore[i].ziel||0)-V[i].w));};}
const an=()=>renderer.capabilities.isWebGL2&&new URLSearchParams(location.search).get('haus')!=='alt';
return{an,plan,beginn,stadt,putz,atlas,mauerbau,HAEUSER,GROSS};}
