/* Formtiefe der antiken Häuser aus der Nähe (28.12.): nur in der Besuchsstadt (K.fein) und nur in der nahen Stufe.
   Alles geht in dieselben Sammler wie die Häuser: ein Material, keine zusätzlichen Zeichenaufrufe. */
var FEIN=(()=>{
const uv=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
/* Sparrenköpfe unter der Traufe (a–b Traufe, d über a am First) und Stirnziegel auf jeder Deckziegelbahn */
function traufe(a,b,d,o){const K=HAUS.kit,{q4,mal}=K,ex=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...ex);if(L<1)return;for(let i=0;i<3;i++)ex[i]/=L;
  let inx=d[0]-a[0],inz=d[2]-a[2];const m=(inx*ex[0]+inz*ex[2]);inx-=ex[0]*m;inz-=ex[2]*m;const l=Math.hypot(inx,inz);if(l<.3)return;inx/=l;inz/=l;
  const P=(q,i,y)=>[a[0]+ex[0]*q+inx*i,a[1]+ex[1]*q+y,a[2]+ex[2]*q+inz*i],h=o.holz;
  for(let q=.3;q<L-.2;q+=.62){const w=.055,y0=-.2,y1=-.07,i0=.04,i1=.46;
    q4('holz',P(q-w,i0,y0),P(q+w,i0,y0),P(q+w,i0,y1),P(q-w,i0,y1),uv(.08,.08),mal(h,.9));
    q4('holz',P(q-w,i1,y0),P(q+w,i1,y0),P(q+w,i0,y0),P(q-w,i0,y0),uv(.08,.3),mal(h,.55));
    for(const s of[-w,w])q4('holz',P(q+s,i1,y0),P(q+s,i0,y0),P(q+s,i0,y1),P(q+s,i1,y1),uv(.3,.08),mal(h,.7));}
  for(let q=.5;q<L-.2;q+=.5)q4('ziegel',P(q-.085,-.015,-.075),P(q+.085,-.015,-.075),P(q+.045,-.015,.085),P(q-.045,-.015,.085),uv(.08,.08),mal(o.dach,1.12));}
/* vorspringender Steinsockel zwischen den Türen, dazu Unkraut in der Fuge zum Pflaster */
function sockel(L,oeff,so,o){const K=HAUS.kit,{kasten,q4,mal,lin,ht}=K,H=HAUSAN.helfer;let X=0;
  const stueck=(a,b)=>{if(b-a<.25)return;/* unter 25 cm: die Straße vermisst die Wände darüber */kasten('stein',a,0,-.02,b,.2,.065,mal(H.STEIN,.82),'hu');kasten('stein',a,.2,-.02,b,.245,.08,H.STEIN,'h');
    for(let x=a+.15;x<b-.1;x+=.55){const r=ht(Math.round(x*31),Math.round(L*17),5);if(r<.62)continue;const h=.07+(r-.62)*.45,c=lin(r>.85?'#6f7a3a':'#8a8450');
      for(let k=0;k<5;k++){const u=ht(k,Math.round(x*97),9)-.5,v=ht(k,Math.round(x*89),11),bx=x+u*.2,bz=.085+v*.09;q4('putz',[bx-.012,0,bz],[bx+.012,0,bz],[bx+u*.12+.003,h*(.6+v*.6),bz+.03],[bx+u*.12-.003,h*(.6+v*.6),bz+.03],uv(.02,.05),mal(c,.75+v*.5));}}};
  for(const[x,y,b,h,t]of oeff){if(y>.3)continue;stueck(X,x-.16);X=x+b+.16;}stueck(X,L);}
/* Gewände: Travertinrahmen um Türen und Läden, schmale Holzzarge ums Fenster */
function rahmen(x,y,b,h,t,o){const K=HAUS.kit,{kasten,mal}=K,H=HAUSAN.helfer;
  if(t==='f'){for(const s of[x-.065,x+b])kasten('holz',s,y,-.05,s+.065,y+h,.035,o.holz,'h');kasten('stein',x-.13,y+h+.13,-.02,x+b+.13,y+h+.19,.075,mal(H.STEIN,.85),'h');kasten('stein',x-.13,y-.13,-.02,x+b+.13,y-.06,.08,mal(H.STEIN,.85),'h');return;}
  const m=t==='t'?'stein':'holz',c=t==='t'?mal(H.STEIN,.9):mal(o.holz,.95),j=t==='t'?.14:.09;
  for(const s of[x-j,x+b])kasten(m,s,y,-.04,s+j,y+h,.045,c,'h');
  kasten(m,x-j-.05,y+h+.13,-.02,x+b+j+.05,y+h+.25,.07,c,'h');}
/* Traufgesims: zwei Stufen und Zahnschnitt entlang einer Wand */
function gesims(L,H,putz){const K=HAUS.kit,{kasten,mal}=K;kasten('putz',-.02,H-.34,-.02,L+.02,H-.27,.05,mal(putz,.95),'h');
  for(let x=.08;x<L-.1;x+=.24)kasten('putz',x,H-.27,-.02,x+.11,H-.18,.085,mal(putz,.9),'ho');kasten('putz',-.05,H-.18,-.02,L+.05,H-.1,.13,mal(putz,1.02),'h');}
/* kannelierte Säule: attische Basis, Schaft mit 20 Kanneluren und Schwellung, korinthisches Kapitell */
function saeule(x,y,zz,h,r,o){const K=HAUS.kit,{wo,q4,rohr,kasten,mal}=K,H=HAUSAN.helfer,c=H.MARMOR,bh=r*.62,kh=Math.min(r*2,h*.2),sh=h-bh-kh;
  wo(x,y,zz,0,()=>{kasten('marmor',-r*1.4,0,-r*1.4,r*1.4,bh*.34,r*1.4,c,'u');
    wo(0,bh*.34,0,0,()=>{rohr('marmor',r*1.2,r*1.2,bh*.28,20,c,1,r*.14);wo(0,bh*.28,0,0,()=>{rohr('marmor',r*1.08,r*1.08,bh*.16,20,mal(c,.9),1,-r*.08);wo(0,bh*.16,0,0,()=>rohr('marmor',r*1.08,r*1.04,bh*.22,20,c,0,r*.08));});});
    const N=40,S=4,rad=t=>r*(1-.16*t+.035*Math.sin(t*Math.PI));
    for(let s=0;s<S;s++){const t0=s/S,t1=(s+1)/S,y0=bh+sh*t0,y1=bh+sh*t1;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,ka=i&1?.895:1,kb=i&1?1:.895,P=(w,k,t,yy)=>[Math.sin(w)*rad(t)*k,yy,Math.cos(w)*rad(t)*k],ao=(ka<1?.86:1);
      q4('marmor',P(a,ka,t0,y0),P(b,kb,t0,y0),P(b,kb,t1,y1),P(a,ka,t1,y1),[[i*.04,y0/2.2],[i*.04+.04,y0/2.2],[i*.04+.04,y1/2.2],[i*.04,y1/2.2]],mal(c,ao*(s===S-1?.95:1)));}}
    const yk=bh+sh,rt=r*.84;wo(0,yk,0,0,()=>{rohr('marmor',rt*1.1,rt*1.1,kh*.07,20,c,1);rohr('marmor',rt,rt*1.32,kh*.8,16,mal(c,.82),1);
      for(const[n,y0,y1,aus,dreh,hell]of[[8,.07,.45,.3,0,1],[8,.2,.68,.36,.39,1.04]])for(let i=0;i<n;i++){const a=i/n*6.2832+dreh,sn=Math.sin(a),cs=Math.cos(a),P=(rr,q,yy)=>[sn*rr+cs*q,yy*kh,cs*rr-sn*q],w=rt*.36,r0=rt*1.04,r1=rt*(1.06+aus*.45),r2=rt*(1.12+aus),ym=y0+(y1-y0)*.75;
        q4('marmor',P(r0,-w,y0),P(r0,w,y0),P(r1,w*.8,ym),P(r1,-w*.8,ym),uv(.1,.15),mal(c,hell*.93));q4('marmor',P(r1,-w*.8,ym),P(r1,w*.8,ym),P(r2,w*.2,y1),P(r2,-w*.2,y1),uv(.1,.05),mal(c,hell*1.08));}
      for(let i=0;i<4;i++)wo(0,0,0,i*1.5708+.7854,()=>kasten('marmor',-rt*.12,kh*.66,rt*1.2,rt*.12,kh*.86,rt*1.78,c,'h'));
      kasten('marmor',-r*1.3,kh*.86,-r*1.3,r*1.3,kh,r*1.3,c);});});}
/* Gebälk: Faszien am Architrav und Zahnschnitt unter dem Kranzgesims (y = Unterkante des Gebälks) */
function gebaelk(x0,z0,x1,z1,y){const K=HAUS.kit,{kasten,mal,wo}=K,H=HAUSAN.helfer,c=H.MARMOR,w=x1-x0,t=z1-z0;
  wo((x0+x1)/2,0,(z0+z1)/2,0,()=>H.ringsum(w,t,L=>{for(const[a,b,p]of[[.15,.29,.022],[.29,.41,.042],[.41,.45,.075]])kasten('marmor',-p,y+a,-.01,L+p,y+b,p,mal(c,.96+p),'h');
    for(let q=.02;q<L-.1;q+=.23)kasten('marmor',q,y+.81,-.03,q+.12,y+.95,.11,c,'ho');
    for(let q=.1;q<L-.3;q+=.78)for(let i=0;i<3;i++)kasten('marmor',q+i*.085,y+.49,-.03,q+i*.085+.05,y+.79,.028,mal(c,.88),'h');}));}
return{traufe,sockel,rahmen,gesims,saeule,gebaelk};})();
