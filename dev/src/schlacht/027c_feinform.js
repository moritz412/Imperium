/* Formtiefe der antiken Häuser aus der Nähe (28.12.): nur in der Besuchsstadt (K.fein) und nur in der nahen Stufe.
   Alles geht in dieselben Sammler wie die Häuser: ein Material, keine zusätzlichen Zeichenaufrufe. */
var FEIN=(()=>{
const uv=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
/* Sparrenköpfe unter der Traufe (a–b Traufe, d über a am First) und Stirnziegel auf jeder Deckziegelbahn */
function traufe(a,b,d,o){const K=HAUS.kit,{q4,mal}=K,ex=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...ex);if(L<1)return;for(let i=0;i<3;i++)ex[i]/=L;
  let inx=d[0]-a[0],inz=d[2]-a[2];const m=(inx*ex[0]+inz*ex[2]);inx-=ex[0]*m;inz-=ex[2]*m;const l=Math.hypot(inx,inz);if(l<.3)return;inx/=l;inz/=l;
  const P=(q,i,y)=>[a[0]+ex[0]*q+inx*i,a[1]+ex[1]*q+y,a[2]+ex[2]*q+inz*i],h=o.holz;
  for(let q=.3;q<L-.2;q+=.76){const w=.055,y0=-.2,y1=-.07,i0=.04,i1=.46;
    q4('holz',P(q-w,i0,y0),P(q+w,i0,y0),P(q+w,i0,y1),P(q-w,i0,y1),uv(.08,.08),mal(h,.9));
    q4('holz',P(q-w,i1,y0),P(q+w,i1,y0),P(q+w,i0,y0),P(q-w,i0,y0),uv(.08,.3),mal(h,.55));
    for(const s of[-w,w])q4('holz',P(q+s,i1,y0),P(q+s,i0,y0),P(q+s,i0,y1),P(q+s,i1,y1),uv(.3,.08),mal(h,.7));}
  for(let q=.5;q<L-.2;q+=.58)q4('ziegel',P(q-.085,-.015,-.075),P(q+.085,-.015,-.075),P(q+.045,-.015,.085),P(q-.045,-.015,.085),uv(.08,.08),mal(o.dach,1.12));}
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
  for(let x=.08;x<L-.1;x+=.5)kasten('putz',x,H-.27,-.02,x+.11,H-.18,.085,mal(putz,.9),'ho');kasten('putz',-.05,H-.18,-.02,L+.05,H-.1,.13,mal(putz,1.02),'h');}
/* kannelierte Säule: attische Basis, Schaft mit 20 Kanneluren und Schwellung, korinthisches Kapitell */
function saeule(x,y,zz,h,r,o){const K=HAUS.kit,{wo,q4,rohr,kasten,mal}=K,H=HAUSAN.helfer,c=H.MARMOR,bh=r*.62,kh=Math.min(r*2,h*.2),sh=h-bh-kh;
  wo(x,y,zz,0,()=>{kasten('marmor',-r*1.4,0,-r*1.4,r*1.4,bh*.34,r*1.4,c,'u');
    wo(0,bh*.34,0,0,()=>{rohr('marmor',r*1.2,r*1.2,bh*.28,20,c,1,r*.14);wo(0,bh*.28,0,0,()=>{rohr('marmor',r*1.08,r*1.08,bh*.16,20,mal(c,.9),1,-r*.08);wo(0,bh*.16,0,0,()=>rohr('marmor',r*1.08,r*1.04,bh*.22,20,c,0,r*.08));});});
    const N=32,S=3,rad=t=>r*(1-.16*t+.035*Math.sin(t*Math.PI));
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
/* Leben zwischen den Häusern (nur Besuch): Wäscheleinen über den Gassen, Kübelpflanzen, Ranken, Sonnentücher, Laternen.
   Alles im selben Netz wie der Straßenschmuck (kein zusätzlicher Zeichenaufruf); Rauch ist ein einziges Punktnetz. */
var LEBEN=(()=>{
const uv=[[0,0],[1,0],[1,1],[0,1]];
function alles(ST){const K=HAUS.kit;if(!K.fein||!HSTADT||!HSTADT.haus)return;const{q4,kasten,rohr,wo,mal,lin,ht}=K,R=ST.RI;K.W=0;
  let s=7919;const z=()=>{s=(s*16807)%2147483647;return s/2147483647;},zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)];
  const TUCH=['#8d3b28','#c9b58a','#e4dcc8','#4f6a7a','#7a6a3a','#d8c9a4','#9a5a3a'].map(lin),GRUEN=['#4c6328','#5d7430','#3f5522','#6d7c36'].map(lin),TON=['#a5673f','#96573a','#b07a4c'].map(lin),HZ=lin('#4a3522');
  const blatt=(x,y,zz,r)=>{const c=mal(wahl(GRUEN),zw(.75,1.3)),a=zw(0,6.28),b=zw(-.9,.9),u=[Math.cos(a)*r,0,Math.sin(a)*r],v=[-Math.sin(a)*Math.sin(b)*r*.7,Math.cos(b)*r*.7,Math.cos(a)*Math.sin(b)*r*.7];
    q4('stoff',[x-u[0],y,zz-u[2]],[x-v[0],y-v[1],zz-v[2]],[x+u[0],y,zz+u[2]],[x+v[0],y+v[1],zz+v[2]],uv,c);};
  /* Kletterranke: zwei geschlängelte Triebe, daran Büschel hängender, spitz zulaufender Blätter; nach oben lichter */
  const ranke=(X,d,hoch)=>{const holz=lin('#4a3a26');
    for(let t=0;t<2;t++){let x=X+(t?.08:-.04),y=0;const ende=hoch*(t?zw(.55,.8):1);while(y<ende){const x2=X+(x-X)*.6+zw(-.2,.2),y2=y+zw(.28,.45),zz=d+.012+t*.012;
      q4('holz',[x-.014,y,zz],[x+.014,y,zz],[x2+.011,y2,zz],[x2-.011,y2,zz],uv,mal(holz,zw(.8,1.2)));
      const n=y2<.5?2:Math.round(9-4*y2/hoch),br=.1+.16*Math.sin(Math.min(1,y2/hoch)*2.6);
      for(let j=0;j<n;j++){const bx=x2+zw(-br,br),by=y2+zw(-.22,.18),bz=d+zw(.03,.13),r=zw(.055,.105),w=zw(-.8,.8),sn=Math.sin(w),cs=Math.cos(w),P=(u,v,o)=>[bx+u*cs-v*sn,by+u*sn+v*cs,bz+o],c=mal(wahl(GRUEN),zw(.62,1.25)*(.8+1.4*(bz-d)));
        q4('stoff',P(0,r*.55,-.012),P(-r*.68,r*.08,.01),P(zw(-.02,.02),-r,.028),P(r*.68,r*.12,.008),uv,c);}
      x=x2;y=y2;}}};
  const H=[];for(let i=0;i<HSTADT.n;i++){const h=HSTADT.haus(i);if(h.h.viertelbau||h.h.kirche||Math.hypot(h.h.x-R.cx,h.h.z-R.cz)>54)continue;const g=h.g,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),e=h.m.elements,
      sx=Math.hypot(e[0],e[1],e[2]),sz=Math.hypot(e[8],e[9],e[10]);H.push({x:h.h.x,y:h.h.y,z:h.h.z,ry:h.h.ry,w:h.h.b?h.h.b/2:Math.min(b.max.x,-b.min.x)*sx-.2,d:h.h.t?h.h.t/2:Math.min(b.max.z,-b.min.z)*sz-.2});}
  /* an der Front: Kübel, Ranken, Sonnentuch, Laterne */
  for(const h of H)wo(h.x,h.y,h.z,h.ry,()=>{const w=h.w,d=h.d+.12;
    if(z()<.55)for(let k=0,n=1+(z()*3|0),x=zw(-w+.4,w-1.4);k<n;k++){const r=zw(.14,.24),X=x+k*.55;wo(X,0,d+.2,0,()=>{rohr('putz',r*.7,r,r*1.7,9,wahl(TON),1,r*.15);for(let j=0;j<12;j++)blatt(zw(-r,r)*1.2,r*1.7+zw(0,.45),zw(-r,r),zw(.09,.16));});}
    if(z()<.22)ranke((z()<.5?-1:1)*(w-.25),d,zw(2.4,4.6));
    if(z()<.3){const x0=zw(-w+.3,0),x1=x0+zw(1.3,Math.min(2.6,w)),c=wahl(TUCH),y=zw(2.55,2.85);for(let i=0;i<6;i++){const a=x0+(x1-x0)*i/6,b=x0+(x1-x0)*(i+1)/6,f=i&1?mal(c,.82):c;
          q4('stoff',[a,y-.45,d+.95],[b,y-.45,d+.95],[b,y,d-.05],[a,y,d-.05],uv,f);q4('stoff',[a,y-.66,d+.97],[(a+b)/2,y-.73,d+.98],[b,y-.66,d+.97],[b,y-.45,d+.95],uv,mal(f,.9));}
        for(const X of[x0+.03,x1-.03])kasten('holz',X-.02,y-.47,d-.05,X+.02,y-.43,d+.95,HZ);}
    if(z()<.28){const X=zw(-w+.3,w-.3);kasten('holz',X-.02,2.62,d-.06,X+.02,2.66,d+.34,HZ);kasten('glas',X-.006,2.44,d+.3,X+.006,2.62,d+.312,[1.4,1.2,.9]);kasten('glas',X-.075,2.22,d+.23,X+.075,2.44,d+.38,[3,2.3,1.3]);kasten('holz',X-.1,2.44,d+.2,X+.1,2.49,d+.41,HZ);}});
  /* Wäsche und Tücher quer über die Gassen: zwischen zwei Häusern, deren Wände sich nah gegenüberstehen */
  const wandpunkt=(h,dx,dz)=>{const c=Math.cos(h.ry),sn=Math.sin(h.ry),u=dx*c-dz*sn,v=dx*sn+dz*c,t=Math.min(h.w/Math.max(1e-3,Math.abs(u)),h.d/Math.max(1e-3,Math.abs(v)));return[h.x+dx*t,h.z+dz*t,t];};
  const benutzt=new Map();let leinen=0;
  for(let i=0;i<H.length&&leinen<60;i++)for(let j=i+1;j<H.length;j++){const a=H[i],b=H[j];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz);if(l<4||l>22||(benutzt.get(i)|0)>2||(benutzt.get(j)|0)>2)continue;dx/=l;dz/=l;
    const A=wandpunkt(a,dx,dz),B=wandpunkt(b,-dx,-dz),g=l-A[2]-B[2];if(g<2||g>8.5||z()<.35)continue;benutzt.set(i,(benutzt.get(i)|0)+1);benutzt.set(j,(benutzt.get(j)|0)+1);leinen++;
    const y=Math.max(a.y,b.y)+zw(3.7,5.2),P=t=>[A[0]+(B[0]-A[0])*t,y-Math.sin(t*Math.PI)*g*.05,A[1]+(B[1]-A[1])*t];
    for(let k=0;k<8;k++){const p=P(k/8),q=P((k+1)/8);q4('holz',[p[0],p[1]-.012,p[2]],[q[0],q[1]-.012,q[2]],[q[0],q[1]+.012,q[2]],[p[0],p[1]+.012,p[2]],uv,mal(HZ,.8));}
    for(let t=.08+z()*.08;t<.9;){const br=zw(.45,1.1)/g,lang=zw(.5,1.15),c=wahl(TUCH),p=P(t),q=P(Math.min(.95,t+br)),m=P(Math.min(.95,t+br/2)),f=zw(-.09,.09),nx=-(B[1]-A[1])/g*f,nz=(B[0]-A[0])/g*f;
      q4('stoff',[p[0]+nx,p[1]-lang,p[2]+nz],[m[0]-nx,m[1]-lang*.93,m[2]-nz],[m[0],m[1],m[2]],[p[0],p[1],p[2]],uv,c);q4('stoff',[m[0]-nx,m[1]-lang*.93,m[2]-nz],[q[0]+nx,q[1]-lang*1.04,q[2]+nz],[q[0],q[1],q[2]],[m[0],m[1],m[2]],uv,mal(c,.88));t+=br+zw(.04,.2);}}
  rauch(H,z,zw);}
/* Rauch über Herdstellen und Garküchen: weiche Punkte, die im Shader aufsteigen */
let punkte=null;
function rauch(H,z,zw){if(punkte){scene.remove(punkte);punkte.geometry.dispose();}const Q=H.filter(()=>z()<.09).slice(0,11),N=14,p=[],a=[];for(const h of Q)for(let i=0;i<N;i++){p.push(h.x+zw(-1,1),h.y+(z()<.4?2.6:7.2),h.z+zw(-1,1));a.push(i/N+zw(0,.05),zw(0,6.28));}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(a,2));
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<14;i++){const X=32+Math.cos(i*2.4)*i,Y=32+Math.sin(i*2.4)*i,gr=x.createRadialGradient(X,Y,0,X,Y,16);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);}
  const T=new THREE.CanvasTexture(c);TEXS.push(T);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:UWT,tR:{value:T},uH:{value:renderer.domElement.height}},
    vertexShader:'attribute vec2 aS;uniform float uT;uniform float uH;varying float vA;void main(){float t=fract(aS.x+uT*.045);vec3 p=position+vec3(t*t*3.2+sin(aS.y+t*5.)*.35,t*6.,t*t*1.1+cos(aS.y+t*4.)*.3);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(360.,(.7+t*2.6)*uH/max(1.,-mv.z));vA=smoothstep(0.,.12,t)*(1.-t)*smoothstep(2.,7.,-mv.z);}',
    fragmentShader:'uniform sampler2D tR;varying float vA;void main(){gl_FragColor=vec4(.62,.59,.56,texture2D(tR,gl_PointCoord).a*vA*.55);}'});
  punkte=new THREE.Points(g,m);punkte.frustumCulled=false;punkte.renderOrder=40;scene.add(punkte);}
return{alles};})();
