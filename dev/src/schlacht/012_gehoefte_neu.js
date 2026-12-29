/* ---- Gehöfte neu (24.12.): je Kultur und Epoche gebaut statt eingefärbter Klötze. aG = Meter waagrecht, Meter hoch, Art, Zufall je Bauteil.
   Arten: 0 Putz, 1 Dachziegel, 2 Stroh, 3 Bretter, 4 Bruchstein, 5 Lehm, 6 Flechtwerk, 7 glatt. Relief und Muster rechnet der Shader, in der Ferne blenden sie aus ---- */
let HOFM=null;function hofMat(){if(HOFM)return HOFM;const m=HOFM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:THREE.DoubleSide});
  m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aG;varying vec4 vG;varying vec3 vHP;varying float vNy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vNy=normal.y;').replace('#include <project_vertex>','#include <project_vertex>\nvHP=-mvPosition.xyz;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vG;varying vec3 vHP;varying float vNy;float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec4 hStein(vec2 q,float s){vec2 g=q/vec2(s*1.55,s);float r=floor(g.y);g.x+=hh(vec2(r,7.))*.9;vec2 c=vec2(floor(g.x),r),f=vec2(fract(g.x),fract(g.y));float w=.10+.10*hh(c+3.);vec2 e=min(f,1.-f)*vec2(s*1.55,s)+(hn(q*9.)-.5)*.05;float d=min(e.x,e.y);return vec4(smoothstep(.01,.05+w*.2,d),hh(c),hh(c+9.),d);}
vec4 hof(vec2 q,float a,float z,float px){float k=1.-smoothstep(.04,.16,px),h=0.;vec3 t=vec3(1.);float g1=hn(q*.55+z*31.),g2=hn(q*2.3+z*17.),g3=hn(q*13.);
  if(a<.5){t*=.84+.2*g1+.12*g2;h=.35*g2+.12*g3*k;float br=smoothstep(.70,.75,g1*.62+g2*.38+.1*smoothstep(1.2,.0,q.y));vec4 st=hStein(q,.17);t=mix(t,vec3(.80,.66,.52)*(.62+.38*st.y)*(.55+.45*st.x),br*k);h=mix(h,st.x*.7-.5,br*k);
    t*=mix(vec3(.60,.54,.44),vec3(1.),smoothstep(.0,1.1,q.y+(g2-.5)*.7));float ri=abs(hn(vec2(q.x*1.7,q.y*.7)+z*5.)-.5);t*=1.-.13*(1.-smoothstep(.0,.007,ri))*k;}
  else if(a<1.5){float r=q.y/.34,ri=floor(r),f=fract(r),u=q.x/.27+.5*mod(ri,2.)*.0,c=floor(u),e=fract(u);float w=sin(e*3.1416);h=(w*1.1+(1.-f)*.9)*k+.3*g2;t*=.72+.42*hh(vec2(c,ri)+z*9.)+.16*g3;t*=mix(1.,(.50+.6*w)*(1.-.45*smoothstep(.82,1.,f)),k);t=mix(t,t*vec3(.62,.78,.48),smoothstep(.60,.8,g1)*.65);t*=.86+.24*g1;}
  else if(a<2.5){float r=q.y/.85+.25*hn(vec2(q.x*1.1,3.)),f=fract(r),s1=hn(vec2(q.x*34.,q.y*2.2)),s2=hn(vec2(q.x*11.,q.y*.9+4.));h=(s1*.9+s2*.8)*k-smoothstep(.0,.12,f)*0.+(1.-f)*.7;t*=.50+.42*s1*k+.34*s2+.21*(1.-k);t*=1.-.42*smoothstep(.86,1.,f);t=mix(t,t*vec3(.66,.82,.50),smoothstep(.55,.78,g1)*.7);t=mix(t,vec3(dot(t,vec3(.33)))*vec3(1.,.95,.86),.25);}
  else if(a<3.5){float b=floor(q.x/.21),f=fract(q.x/.21);float s1=hn(vec2(q.x*46.+b*7.,q.y*1.6)),s2=hn(vec2(q.x*13.+b*3.,q.y*.5));float fu=smoothstep(.0,.09,min(f,1.-f));h=(fu*1.1+.5*s1)*k;t*=.52+.34*s1+.32*s2;t*=.76+.4*hh(vec2(b,z*13.));t*=mix(1.,.45+.55*fu,k);t=mix(t,vec3(dot(t,vec3(.33)))*vec3(1.02,.96,.88),.3);t*=mix(vec3(.62,.6,.5),vec3(1.),smoothstep(.0,.8,q.y+.4*g2));}
  else if(a<4.5){vec4 st=hStein(q,.27);h=st.x*1.3+.4*g3;t*=mix(.86,.62+.5*st.y,k)*(.86+.2*g2+.14*g3);t=mix(t,t*vec3(1.08,.98,.82),st.z*.6);t*=mix(1.,.38+.62*st.x,k);t=mix(t,t*vec3(.62,.78,.46),smoothstep(.56,.8,g1)*.55);}
  else if(a<5.5){t*=.80+.24*g1+.16*g2;h=.6*g2+.25*g3*k;float sp=smoothstep(.80,.86,hn(vec2(q.x*30.,q.y*70.)));t*=1.+.18*sp*k;float ri=abs(hn(q*1.3+z*7.)-.5);t*=1.-.12*(1.-smoothstep(.0,.008,ri))*k;t*=1.-.22*smoothstep(.5,.8,hn(vec2(q.x*3.4,q.y*.35)));t*=mix(vec3(.62,.55,.46),vec3(1.),smoothstep(.0,1.0,q.y+(g2-.5)*.8));}
  else if(a<6.5){float c=q.x/.42,w=sin(q.y*52.+3.1416*floor(c));float v=sin(fract(c)*3.1416);h=(w*.6+v*.8)*k;t*=.58+.24*(w*.5+.5)*k+.3*hn(vec2(q.x*5.,floor(q.y*8.3)))+.12*(1.-k);t*=mix(1.,.6+.4*v,k);}
  else t*=.86+.2*g2;
  return vec4(t,h);}`).replace('#include <color_fragment>',`#include <color_fragment>
float hpx=max(length(dFdx(vG.xy)),length(dFdy(vG.xy)));vec4 hf=hof(vG.xy,vG.z,vG.w,hpx);diffuseColor.rgb*=hf.rgb;${GKL==='schnee'||WET==='schnee'?`{float sn=smoothstep(.28,.55,abs(vNy)+(hn(vG.xy*1.3+vG.w*9.)-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.80)*(.90+.16*hn(vG.xy*2.)),sn*.94);hf.w*=1.-sn*.8;}`:''}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float am=.034*(1.-smoothstep(.02,.12,hpx));vec3 sx=dFdx(-vHP),sy=dFdy(-vHP),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(hf.w)*r1+dFdy(hf.w)*r2)*am;normal=normalize(abs(dt)*normal-gd);}`);};
  m.customProgramCacheKey=()=>'hof2'+GKL+WET;GMATS.push(m);return m;}
function hofTeil(){   // kleiner Baukasten: alles in Metern, Boden bei y = 0
  const P=[],N=[],C=[],G=[],rn=mulberry(77);let O=[0,0,0,1,0];const ort=(x,y,z,ry)=>{O=[x,y,z,Math.cos(ry||0),Math.sin(ry||0)];},w=p=>[O[0]+p[0]*O[3]+p[2]*O[4],O[1]+p[1],O[2]-p[0]*O[4]+p[2]*O[3]];
  const F=c=>{const q=new THREE.Color(c).convertSRGBToLinear(),l=q.r*.3+q.g*.59+q.b*.11,k=.66,e=.80;return[(l+(q.r-l)*e)*k,(l+(q.g-l)*e)*k*.98,(l+(q.b-l)*e)*k*.95];},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]);
  const vier=(a,b,c,d,art,col,u0=0,v0=0,q)=>{const A=w(a),B=w(b),Cc=w(c),D=w(d),e=sub(B,A),f=sub(len(sub(D,A))<1e-4?Cc:D,A);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=len(n)||1;n=n.map(v=>v/l);const lu=len(sub(b,a)),lt=len(sub(c,d)),lv=len(sub(d,a)),z=q==null?rn():q,co=F(col),m=(lu-lt)/2;
    for(const[p,u,v]of[[A,0,0],[B,lu,0],[Cc,lu-m,lv],[A,0,0],[Cc,lu-m,lv],[D,m,lv]]){P.push(...p);N.push(...n);C.push(...co);G.push(u0+u,v0+v,art,z);}};
  const kasten=(x,y,z,b,h,t,art,col,ry=0,o={})=>{const S=O;const p=w([x,y,z]),al=Math.atan2(S[4],S[3]);ort(p[0],p[1],p[2],al+ry);const X=b/2,Z=t/2,q=rn(),v0=o.v0||0;vier([-X,0,Z],[X,0,Z],[X,h,Z],[-X,h,Z],art,col,0,v0,q);vier([X,0,-Z],[-X,0,-Z],[-X,h,-Z],[X,h,-Z],art,col,9,v0,q);vier([X,0,Z],[X,0,-Z],[X,h,-Z],[X,h,Z],art,col,21,v0,q);vier([-X,0,-Z],[-X,0,Z],[-X,h,Z],[-X,h,-Z],art,col,33,v0,q);if(!o.offen)vier([-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z],o.oben==null?art:o.oben,o.ocol||col,0,3,q);O=S;};
  // Satteldach: First längs x, Überstand, Dicke am Rand, Giebelwände
  const sattel=(x,y,z,b,t,h,art,col,gart,gcol,ue=.35,d=.14)=>{const X=b/2,Z=t/2,k=h/Z,y0=-ue*k,XU=X+ue*.8;const e=(p)=>[x+p[0],y+p[1],z+p[2]];
    for(const s of[1,-1]){const a=e([-XU*s,y0,(Z+ue)*s]),b2=e([XU*s,y0,(Z+ue)*s]),c=e([XU*s,h,0]),dd=e([-XU*s,h,0]);vier(a,b2,c,dd,art,col,0,0);const L=v=>[v[0],v[1]+d,v[2]];vier(L(a),L(b2),L(c),L(dd),art,col,0,0);vier(a,b2,L(b2),L(a),art===1?1:art===2?2:3,col,0,0);for(const q of[-1,1])vier(e([q*XU,y0,(Z+ue)*s]),e([q*XU,h,0]),L(e([q*XU,h,0])),L(e([q*XU,y0,(Z+ue)*s])),3,'#6a5238');
      if(gart!=null)vier(e([X*s,0,Z*s]),e([X*s,0,-Z*s]),e([X*s,h*.985,0]),e([X*s,h*.985,0]),gart,gcol,21,3);}
    kasten(x,y+h+d*.4,z,XU*2,.16,.30,art===2?2:art,art===2?'#6f6040':col);};
  const walm=(x,y,z,b,t,h,art,col,ue=.35)=>{const X=b/2+ue,Z=t/2+ue,f=Math.max(0,(b-t)/2),y0=y-ue*h/(t/2);vier([x-X,y0,z+Z],[x+X,y0,z+Z],[x+f,y+h,z],[x-f,y+h,z],art,col);vier([x+X,y0,z-Z],[x-X,y0,z-Z],[x-f,y+h,z],[x+f,y+h,z],art,col);vier([x+X,y0,z+Z],[x+X,y0,z-Z],[x+f,y+h,z],[x+f,y+h,z],art,col);vier([x-X,y0,z-Z],[x-X,y0,z+Z],[x-f,y+h,z],[x-f,y+h,z],art,col);for(const s of[-1,1]){kasten(x,y0-.1,z+s*Z,2*X,.12,.1,3,'#5f4a32');kasten(x+s*X,y0-.1,z,.1,.12,2*Z,3,'#5f4a32');}};
  // Drehkörper: ring = [[r,y],…]
  const rund=(x,z,n,ring,art,col,wob=0,y=0)=>{const W=Array.from({length:n},(_,i)=>1+wob*(rn()-.5));for(let j=0;j<ring.length-1;j++){const[a,ya]=ring[j],[b,yb]=ring[j+1];let u=0;for(let i=0;i<n;i++){const w0=i/n*TAU,w1=(i+1)/n*TAU,p=(q,r,yy,i2)=>[x+Math.sin(q)*r*W[i2%n],y+yy,z+Math.cos(q)*r*W[i2%n]];vier(p(w0,a,ya,i),p(w1,a,ya,i+1),p(w1,b,yb,i+1),p(w0,b,yb,i),art,col,u,ya*1.15,.37);u+=Math.max(a,b)*TAU/n;}}};
  const tuer=(x,y,z,b,h,ry,col='#4b3521',ra='#6d5538')=>{const S=O,p=w([x,y,z]),al=Math.atan2(S[4],S[3]);ort(p[0],p[1],p[2],al+ry);kasten(0,0,.03,b,h,.06,3,col);kasten(0,h*.28,.08,b*.96,.10,.04,3,'#33261a');kasten(0,h*.72,.08,b*.96,.10,.04,3,'#33261a');for(const s of[-1,1])kasten(s*(b/2+.09),0,.06,.18,h+.05,.16,3,ra);kasten(0,h,.06,b+.44,.2,.2,3,ra);O=S;};
  const fenster=(x,y,z,b,h,ry,lad='#5b4730')=>{const S=O,p=w([x,y,z]),al=Math.atan2(S[4],S[3]);ort(p[0],p[1],p[2],al+ry);kasten(0,0,.0,b,h,.06,7,'#120e0a');for(const s of[-1,1])kasten(s*(b/2+.05),-.06,.04,.1,h+.12,.1,3,'#6d5538');kasten(0,h,.04,b+.24,.12,.12,3,'#6d5538');kasten(0,-.1,.07,b+.3,.1,.2,4,'#9a907c');kasten(0,0,.04,.05,h,.04,3,'#4a3826');if(lad)for(const s of[-1,1])kasten(s*(b*.5+b*.27+.06),-.02,.09,b*.5,h+.04,.05,3,lad,s*.12);O=S;};
  const krug=(x,z,q,col='#9a5a3a')=>rund(x,z,9,[[.06*q,0],[.17*q,.16*q],[.24*q,.42*q],[.19*q,.68*q],[.08*q,.80*q],[.12*q,.88*q],[.02,.88*q]],7,col);
  const geo=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(G,4));return g;};
  return{ort,vier,kasten,sattel,walm,rund,tuer,fenster,krug,geo,rn};
}
const HOFB={   // Bauten je Landschaft; Grundfläche bleibt in den bekannten Kreisen (Haus 4,2 m, Schuppen 2,6 m, Rundhaus 4,3 m)
  sued(){const B=hofTeil(),pz='#e2d3b4',zi='#b06a48';B.kasten(.7,-.5,0,6.4,1.0,4.6,4,'#a89a80');B.kasten(.7,.5,0,6.3,2.7,4.5,0,pz,0,{v0:.3});B.sattel(.7,3.2,0,6.3,4.5,1.15,1,zi,0,pz);   // Wohnhaus
    B.kasten(-3.0,-.5,-.9,2.7,5.6,2.7,0,'#d9c7a4');B.walm(-3.0,5.1,-.9,2.7,2.7,.8,1,'#a8603f');B.fenster(-3.0,3.6,.46,.55,.7,0,null);B.fenster(-1.64,3.7,-.9,.5,.65,PI/2,null);   // Turm
    for(const x of[-1.1,1.0,3.1]){B.rund(x,3.55,9,[[.24,0],[.24,.12],[.17,.16],[.155,2.15],[.25,2.3],[.25,2.42]],4,'#cbbd9c');}B.kasten(1,2.4,3.55,5.1,.2,.24,3,'#6a5136');B.vier([-1.7,2.52,3.95],[3.7,2.52,3.95],[3.7,3.2,2.2],[-1.7,3.2,2.2],1,zi);B.vier([-1.7,2.44,3.95],[3.7,2.44,3.95],[3.7,2.60,3.95],[-1.7,2.60,3.95],3,'#5b4630');   // Laube
    B.tuer(.6,.02,2.26,1.05,2.0,0);B.fenster(2.6,1.35,2.26,.7,.8,0);B.fenster(-1.2,1.35,2.26,.6,.8,0);B.fenster(3.87,1.4,-.3,.7,.8,PI/2);B.fenster(.2,1.5,-2.26,.7,.7,PI);B.krug(3.3,3.0,1.1);B.krug(3.72,2.7,.9,'#a5643f');B.krug(-1.5,2.75,1,'#8e5234');B.kasten(1.9,0,2.6,1.3,.42,.4,4,'#b3a68b');return B.geo();},
  nord(){const B=hofTeil(),pz='#d8c8a6',ho='#4a3624',dz='#7d5a42';B.kasten(0,-.6,0,7.0,1.35,4.9,4,'#8d8674');const y0=.75;B.kasten(0,y0,0,6.8,2.2,4.7,0,pz,0,{v0:1});B.kasten(0,2.95,0,7.3,2.0,5.2,0,'#dccdac',0,{v0:3});B.sattel(0,4.95,0,7.3,5.2,3.3,1,dz,0,'#d8c8a6',.4,.18);
    const fw=(z,s,b,y,h,n)=>{for(let i=0;i<=n;i++)B.kasten((i/n-.5)*(b-.18),y,z*s,.2,h,.14,3,ho);for(const yy of[0,h*.5,h-.18])B.kasten(0,y+yy,z*s,b,.18,.16,3,ho);for(const i of[0,n-1]){const x0=(i/n-.5)*b+.1,x1=((i+1)/n-.5)*b-.1,d=s*(z+.08),u=i?[x1,x0]:[x0,x1];B.vier([u[0]-.08,y+.1,d],[u[0]+.1,y+.1,d],[u[1]+.08,y+h-.1,d],[u[1]-.1,y+h-.1,d],3,ho);}};   // Fachwerk mit Streben
    for(const s of[1,-1]){fw(2.36,s,6.85,y0,2.2,5);fw(2.61,s,7.35,2.95,2.0,6);}for(const s of[1,-1]){for(const zz of[-2.5,-.85,.85,2.5])B.kasten(s*3.66,2.95,zz,.14,2.0,.2,3,ho);for(const yy of[2.95,3.95,4.8])B.kasten(s*3.66,yy,0,.16,.18,5.25,3,ho);for(const zz of[-2.25,-.8,.8,2.25])B.kasten(s*3.41,y0,zz,.14,2.2,.2,3,ho);B.kasten(s*3.68,4.95,0,.14,3.0,.2,3,ho);B.kasten(s*3.68,6.2,0,.14,.16,2.9,3,ho);}
    for(let i=0;i<8;i++)for(const s of[-1,1])B.kasten(-3.3+i*.94,2.78,s*2.6,.16,.18,.3,3,ho);
    B.tuer(-.7,.05,2.45,1.1,2.0,0);for(const x of[-2.5,1.3,2.6])B.fenster(x,1.5,2.42,.62,.8,0);for(const x of[-2.45,-.6,1.2,2.55])B.fenster(x,3.6,2.68,.6,.8,0,null);B.fenster(3.74,3.5,0,.7,.8,PI/2,null);B.fenster(-3.74,3.5,0,.7,.8,-PI/2,null);
    B.kasten(1.9,5.6,-.7,.9,3.7,.8,4,'#8f7f6a');B.kasten(1.9,9.3,-.7,1.06,.16,.96,4,'#7d705d');B.kasten(-1.4,5.9,1.7,1.3,1.2,1.4,0,pz);B.ort(-1.4,7.1,1.7,PI/2);B.sattel(0,0,0,1.5,1.3,.75,1,dz,0,pz,.15,.1);B.ort(0,0,0,0);B.fenster(-1.4,6.2,2.42,.5,.6,0,null);
    for(let i=0;i<9;i++)for(let j=0;j<3-(i%3===2);j++)B.rund(2.0+i*.22,2.75,6,[[.1,j*.2],[.11,j*.2+.2],[.0,j*.2+.2]],3,'#7b603f');return B.geo();},
  neu(){const B=hofTeil(),pz='#d9cdb2',dz='#8a4f3b';B.kasten(0,-.6,0,7.6,1.2,5,4,'#9a917e');B.kasten(0,.6,0,7.5,2.9,4.9,0,pz,0,{v0:.4});B.walm(0,3.5,0,7.5,4.9,2.7,1,dz,.4);for(const x of[-3.7,3.7])for(const z of[-2.42,2.42])for(let k=0;k<7;k++)B.kasten(x,.6+k*.42,z,k%2?.5:.36,.40,k%2?.36:.5,4,'#b8ac93');
    B.kasten(0,3.3,0,7.8,.22,5.2,4,'#bdb196');for(const x of[-2.7,-1.35,1.35,2.7])B.fenster(x,1.35,2.46,.7,1.2,0,'#4f5f58');for(const x of[-2.5,0,2.5])B.fenster(x,1.35,-2.46,.7,1.2,PI,'#4f5f58');for(const s of[-1,1])B.fenster(s*3.76,1.35,0,.7,1.2,s*PI/2,'#4f5f58');B.tuer(0,.1,2.46,1.1,2.2,0,'#4a3a2c','#b3a78e');B.kasten(0,0,2.9,1.8,.18,.8,4,'#a59a84');
    for(const x of[-2.4,2.4]){B.kasten(x,4.6,-.4,.8,2.6,.8,4,'#8d5b48');B.kasten(x,7.2,-.4,.96,.16,.96,4,'#7a6a5a');}for(const x of[-1.7,1.7]){B.kasten(x,4.0,1.7,1.1,1.05,1.3,0,pz);B.ort(x,5.05,1.7,PI/2);B.sattel(0,0,0,1.4,1.1,.55,1,dz,0,pz,.12,.1);B.ort(0,0,0,0);B.fenster(x,4.25,2.38,.5,.62,0,null);}return B.geo();},
  wueste(){const B=hofTeil(),l1='#c9a878',l2='#bd9a6a';const br=(x,y,z,b,t,c)=>{for(const s of[-1,1]){B.kasten(x,y,z+s*(t/2-.14),b,.5,.28,5,c);B.kasten(x+s*(b/2-.14),y,z,.28,.5,t,5,c);}for(const sx of[-1,1])for(const sz of[-1,1])B.kasten(x+sx*(b/2-.16),y+.4,z+sz*(t/2-.16),.36,.42,.36,5,c);};
    B.kasten(.5,-.5,0,6.6,3.8,4.8,5,l1,0,{ocol:'#a98d62'});br(.5,3.3,0,6.6,4.8,l1);B.kasten(-1.3,3.3,-.8,2.9,2.5,2.9,5,l2,0,{ocol:'#a98d62'});br(-1.3,5.8,-.8,2.9,2.9,l2);B.kasten(-3.4,-.5,.9,1.6,2.9,2.8,5,l2,0,{ocol:'#a98d62'});
    for(let i=0;i<8;i++)B.kasten(-2.4+i*.83,2.75,2.55,.14,.14,.75,3,'#6b5136');for(let i=0;i<4;i++)B.kasten(-2.4+i*.72,5.2,.78,.12,.12,.5,3,'#6b5136');
    for(let i=0;i<9;i++)B.kasten(3.98,-.1+0*i,-2.1+i*.42,.9,.3+i*.40,.42,5,'#b8986a');B.tuer(.3,.02,2.42,1.05,1.95,0,'#4f6460','#6d5538');B.fenster(2.3,1.5,2.42,.5,.7,0,null);B.fenster(-1.5,1.6,2.42,.45,.6,0,null);B.fenster(-1.3,4.1,.66,.55,.8,0,'#4f6460');
    /* auch zur Feld- und Seitenseite Türen und Fenster (28.12.: von hinten ein blinder Klotz) */
    B.tuer(1.5,.02,-2.42,1.0,1.9,PI,'#5a4a36','#6d5538');for(const[x,y,w,h]of[[-1.6,1.6,.5,.7],[-.2,1.6,.45,.6],[2.9,1.7,.5,.7]])B.fenster(x,y,-2.42,w,h,PI,'#4f6460');B.fenster(-1.3,4.1,-2.27,.55,.8,PI,'#4f6460');
    B.fenster(-4.22,1.2,.9,.5,.65,-PI/2,'#4f6460');B.fenster(-2.82,1.6,-1.5,.45,.6,-PI/2,null);B.fenster(-2.77,4.2,-.8,.45,.7,-PI/2,null);B.fenster(.17,4.2,-.8,.45,.7,PI/2,null);
    B.vier([-1.0,2.35,4.1],[1.7,2.25,4.1],[1.7,2.95,2.44],[-1.0,3.0,2.44],7,'#9a4a36');for(const x of[-.95,1.65])B.kasten(x,0,4.05,.1,2.4,.1,3,'#6b5136');B.rund(3.2,3.6,10,[[.75,0],[.78,.35],[.62,.72],[.3,.95],[.12,1]],5,'#a98458');B.krug(2.2,2.9,1.1,'#a5714a');B.krug(1.85,3.2,.85,'#8e5a38');return B.geo();},
  rund(){const B=hofTeil();B.rund(0,0,22,[[3.25,-.4],[3.3,.25]],4,'#8d8674',.03);B.rund(0,0,22,[[3.1,.2],[3.08,1.75]],6,'#8f7650',.02);for(let i=0;i<22;i++){const a=(i+.5)/22*TAU;B.kasten(Math.sin(a)*3.16,0,Math.cos(a)*3.16,.15,1.8,.15,3,'#5b452e',a);}
    B.rund(0,0,26,[[4.15,1.05],[4.2,1.22],[3.2,2.45],[2.15,3.75],[1.1,5.05],[.42,5.85],[.0,5.9]],2,'#a48f60',.045);B.rund(0,0,26,[[4.12,1.05],[2.9,1.9]],2,'#6e5d3c',.03);for(let k=0;k<3;k++)B.rund(0,0,26,[[3.32-k*1.06+.09,2.32+k*1.32],[3.32-k*1.06,2.52+k*1.32],[3.3-k*1.06-.1,2.55+k*1.32]],2,'#7f6b44',.05);
    for(let i=0;i<7;i++){const a=i/7*TAU;B.vier([Math.sin(a)*.55-.04,5.35,Math.cos(a)*.55],[Math.sin(a)*.55+.04,5.35,Math.cos(a)*.55],[-Math.sin(a)*.32+.04,6.55,-Math.cos(a)*.32],[-Math.sin(a)*.32-.04,6.55,-Math.cos(a)*.32],3,'#5b452e');}
    B.kasten(0,0,3.35,1.5,1.95,1.1,3,'#4c3926');B.ort(0,1.95,3.5,PI/2);B.sattel(0,0,0,1.8,1.7,.8,2,'#98845a',3,'#5b452e',.25,.16);B.ort(0,0,0,0);B.tuer(0,0,3.92,.95,1.7,0,'#3d2c1b');for(let i=0;i<8;i++)B.rund(-2.6+i*.26,3.6,6,[[.11,0],[.12,.24],[0,.24]],3,'#7b603f');B.krug(1.5,3.7,.9,'#6e5a46');return B.geo();},
  schuppen(art){const B=hofTeil();if(art==='wueste'){B.kasten(0,-.4,0,4.2,2.6,3.2,5,'#bf9d6e',0,{ocol:'#a98d62'});for(let i=0;i<5;i++)B.kasten(-1.6+i*.8,1.8,1.7,.12,.12,.5,3,'#6b5136');B.tuer(0,0,1.62,1,1.7,0);B.fenster(-1,.9,-1.62,.4,.5,PI,null);B.fenster(1,.9,-1.62,.4,.5,PI,null);return B.geo();}
    const st=art==='sued';B.kasten(0,-.5,0,4.3,st?2.7:1.0,3.3,4,'#a0947c');if(!st)B.kasten(0,.5,0,4.2,1.7,3.2,3,'#7d6446');B.sattel(0,2.2,0,4.3,3.3,st?.95:2.1,st?1:2,st?'#a8644a':'#a08c5e',3,'#6e573c',.4,.16);for(const s of[-1,1])B.tuer(s*.62,0,1.68,1.16,1.95,0,'#5f4a32');for(let i=0;i<6;i++)B.kasten(2.35,0,-1.2+i*.42,.08,1.9+.3*(i%2),.34,3,'#7b6344',0);
    for(const[x,z]of[[-2.3,.2],[-2.35,.85]])B.rund(x,z,10,[[.22,0],[.29,.28],[.29,.46],[.22,.76],[0,.76]],3,'#7a5f42');return B.geo();},
  heu(){const B=hofTeil();B.rund(0,0,14,[[1.25,-.1],[1.42,.5],[1.34,1.15],[1.05,1.75],[.62,2.25],[.22,2.55],[.05,2.62]],2,'#c4a65e',.10);for(let k=0;k<2;k++)B.rund(0,0,14,[[1.48-k*.32,.42+k*.8],[1.36-k*.32,.62+k*.8]],2,'#a88d4c',.14);B.kasten(0,2.3,0,.09,1.0,.09,3,'#5b452e');for(const a of[.5,2.6,4.4])B.vier([Math.sin(a)*.2,2.5,Math.cos(a)*.2],[Math.sin(a)*.2+.06,2.5,Math.cos(a)*.2],[Math.sin(a)*1.35+.06,.85,Math.cos(a)*1.35],[Math.sin(a)*1.35,.85,Math.cos(a)*1.35],3,'#6b5538');return B.geo();},
  mauer(l){const B=hofTeil(),n=9;B.kasten(0,-.35,0,l,1.25,.52,4,'#a69b85');for(let i=0;i<n;i++){const b=l/n;B.kasten(-l/2+(i+.5)*b+(B.rn()-.5)*.08,.82+B.rn()*.06,(B.rn()-.5)*.08,b*(.8+B.rn()*.22),.2+B.rn()*.12,.44+B.rn()*.16,4,B.rn()<.5?'#9a8f7a':'#b0a58e',(B.rn()-.5)*.25);}for(let i=0;i<7;i++)B.kasten((B.rn()-.5)*l,-.1,(B.rn()<.5?-1:1)*(.4+B.rn()*.25),.25+B.rn()*.2,.22+B.rn()*.1,.25,4,'#988d78',B.rn()*3);return B.geo();},
  langhaus(){const B=hofTeil(),ho='#6b5338';B.kasten(0,-.45,0,6.9,.7,3.9,4,'#8d8674');B.kasten(0,.2,0,6.7,1.35,3.7,6,'#8a7250');for(let i=0;i<=6;i++)for(const s of[-1,1])B.kasten(-3.3+i*1.1,0,s*1.92,.17,1.7,.17,3,ho);   // Germanen: Pfostenlanghaus, tief gezogenes Strohdach
    B.sattel(0,1.5,0,7.0,4.0,2.9,2,'#a18d5c',6,'#7d6444',.55,.26);for(const s of[-1,1])for(const q of[-1,1])B.vier([s*3.95,4.2,q*.3],[s*4.0,4.2,q*.3+.02],[s*4.0,5.2,-q*.42],[s*3.95,5.2,-q*.42+.14],3,'#4a3826');
    B.tuer(.4,0,1.95,1.05,1.6,0,'#3d2c1b');B.fenster(-1.9,.8,1.9,.45,.4,0,null);for(let i=0;i<9;i++)B.kasten(-3.2+i*.3,0,2.7+(i%2)*.04,.07,.95+(i%3)*.08,.07,3,'#6a5238');B.krug(1.7,2.5,.9,'#6e5a46');return B.geo();},
  block(){const B=hofTeil(),n=8,bh=.27;B.kasten(0,-.45,0,5.6,.65,4.3,4,'#8a8272');B.kasten(0,.2,0,5.1,n*bh,3.8,7,'#2a2016');   // Slawen: Blockhaus aus liegenden Stämmen mit überkreuzten Köpfen
    for(let i=0;i<n;i++){const y=.2+i*bh;for(const s of[-1,1]){B.kasten(0,y,s*1.95,5.9,bh*.88,.24,3,i%2?'#6f5236':'#7d5e3d');B.kasten(s*2.6,y+bh*.45,0,.24,bh*.88,4.5,3,i%2?'#765838':'#66492f');}}
    const h=.2+n*bh+.14;B.sattel(0,h,0,5.6,4.2,2.4,3,'#5f5344',3,'#6f5236',.5,.2);B.tuer(-.9,.2,2.09,.95,1.6,0,'#3d2c1b');B.fenster(1.3,1.1,2.09,.55,.5,0,'#6a7a6a');for(let i=0;i<10;i++)for(let j=0;j<3;j++)B.rund(1.5+i*.2-(j%2)*.1,2.5,6,[[.09,j*.17],[.1,j*.17+.17],[0,j*.17+.17]],3,'#7b603f');return B.geo();},
  hanok(){const B=hofTeil(),wand='#e6dfcc',ho='#3f3022',zi='#5b5f64';B.kasten(0,-.5,0,6.8,1.05,3.9,4,'#97907f');B.kasten(0,.55,-.15,6.2,1.95,2.9,0,wand,0,{v0:.5});for(let i=0;i<=4;i++)for(const s of[-1.63,1.33])B.kasten(-3.1+i*1.55,.55,s,.17,1.95,.17,3,ho);for(const y of[.6,1.35,2.4])B.kasten(0,y,1.34,6.3,.11,.08,3,ho);   // Korea: Hanok
    B.walm(0,2.5,0,6.4,3.2,1.25,1,zi,.75);for(const s of[-1,1])B.vier([s*3.95,2.28,1.9],[s*4.35,2.72,2.3],[s*4.3,2.86,2.25],[s*3.9,2.44,1.86],1,'#4a4e54');B.kasten(0,3.72,0,3.6,.24,.36,1,'#474a50');
    for(const x of[-1.55,1.55])B.tuer(x,.55,1.34,.8,1.45,0,'#cbb990','#4a3626');B.kasten(0,.3,1.75,6.2,.12,.6,3,'#7a5d3c');B.kasten(3.0,-.3,-2.2,.55,2.5,.55,4,'#8d7f6c');B.kasten(3.0,2.2,-2.2,.8,.14,.8,1,zi);for(let i=0;i<3;i++)B.krug(-2.6+i*.55,2.6,1.05,'#5f3f2c');return B.geo();},
  lehm(){const B=hofTeil(),l='#b7996c';B.kasten(0,-.45,0,6.6,.8,4.1,4,'#8d8574');B.kasten(0,.3,0,6.4,2.4,3.9,5,l,0,{v0:.3});B.sattel(0,2.7,0,6.5,4.0,1.15,1,'#77746c',5,l,.3,.14);B.kasten(0,3.92,0,6.9,.18,.28,1,'#55534e');   // Nordchina: Lehmziegel, gerades Ziegeldach
    B.tuer(0,.3,1.97,1.0,1.85,0,'#5a3826');for(const x of[-2.1,2.1])B.fenster(x,1.2,1.97,.95,.8,0,null);B.krug(2.8,2.6,1.1);B.krug(-2.9,2.5,.85);return B.geo();},
  weiss(){const B=hofTeil(),w='#e4e0d4',sw='#3c4046';B.kasten(0,-.45,0,6.2,.8,3.9,4,'#8a8a80');B.kasten(0,.3,0,6.0,3.3,3.7,0,w,0,{v0:.3});B.sattel(0,3.6,0,5.9,3.8,1.15,1,sw,0,w,.25,.12);   // Südchina: weiße Wände, schwarze Ziegel, Stufengiebel
    for(const s of[-1,1])for(const[t,h]of[[4.1,.45],[2.5,1.15],[1.0,1.65]]){B.kasten(s*3.08,3.4,0,.26,h,t,0,w);B.kasten(s*3.08,3.4+h,0,.42,.14,t+.25,1,sw);}
    B.tuer(0,.3,1.87,1.05,2.0,0,'#2f2620','#8b8880');for(const x of[-1.9,1.9])B.fenster(x,2.5,1.87,.5,.55,0,null);B.krug(2.4,2.5,1.15,'#5f4a3a');return B.geo();},
  ostmauer(l,art){const B=hofTeil(),k=art==='hanok';B.kasten(0,-.35,0,l,k?1.3:art==='lehm'?2.0:2.15,.45,k?4:art==='lehm'?5:0,k?'#99927f':art==='lehm'?'#ab8e64':'#e2ded2');B.kasten(0,k?.95:art==='lehm'?1.65:1.8,0,l+.05,.13,.66,1,art==='weiss'?'#3c4046':'#5e6064');if(!k)B.kasten(0,(art==='lehm'?1.65:1.8)+.13,0,l+.05,.09,.3,1,'#44464a');return B.geo();},
  zaun(l){const B=hofTeil(),n=6;for(let i=0;i<=n;i++)B.kasten(-l/2+i*l/n,-.3,(B.rn()-.5)*.05,.09,1.45+B.rn()*.22,.09,3,'#6a5238',B.rn());for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n,h0=.98+B.rn()*.1,h1=.98+B.rn()*.1;for(const s of[1,-1])B.vier(s>0?[a,.02,.035]:[b,.02,-.035],s>0?[b,.02,.035]:[a,.02,-.035],s>0?[b,h1,.035]:[a,h0,-.035],s>0?[a,h0,.035]:[b,h1,-.035],6,'#8d734d',i*.67);}return B.geo();}
};
let HOFK='';
/* Vorderasien und Ägypten: Lehmhäuser mit Flachdach, auch in der Steppe (28.12.: bei Gaugamela standen strohgedeckte Rundhäuser) */
const morgenland=g=>{const k=GEL&&GEL.kultur||'',b=GEL&&GEL.breite,l=GEL&&GEL.laenge;if(/pers|parth|orient|arab|mesopot|aegypt/.test(k)||b!=null&&l>34&&l<66&&b<39)return true;const f=(g.einheiten||[]).filter(e=>e.s===1);return k===''&&f.length>0&&f.filter(e=>/pers|parth|orient|arab|aegypt/.test(e.kultur||'')).length>f.length/2;};
function hofBauen(g,kel,wue){   // Netze der Umgebungsteile gegen die gebauten tauschen, passend zu Epoche und Land
  const L=(g.einheiten||[]).map(e=>e.epoche|0),e=L.length?Math.max(...L):0,art=wue||morgenland(g)?'wueste':e>=3?'neu':e===2&&GKL!=='mittelmeer'?'nord':e===2&&GEL?'nord':'sued';
  // Volk des Landes: GEL.kultur, sonst Mehrheit der Gegner; danach Gehöft (Korea, China) bzw. Nordhaus (Kelten Rundhaus, Germanen Langhaus, Slawen Blockhaus)
  const Z={};for(const q of g.einheiten||[])if(q.s===1&&q.kultur)Z[q.kultur]=(Z[q.kultur]||0)+1;
  const kul=GEL&&GEL.kultur||Object.keys(Z).sort((a,b)=>Z[b]-Z[a])[0]||'',reg=STADTBAU.region({kultur:kul,breite:GEL&&GEL.breite,laenge:GEL&&GEL.laenge}),ost=reg==='korea'?'hanok':reg==='chinanord'?'lehm':reg==='chinasued'?'weiss':'',
    nhaus=/german|nord/.test(kul)?'langhaus':/slaw/.test(kul)?'block':'rund',k=art+(kel?1:0)+ost+nhaus+(art==='wueste'?'w':'');if(k===HOFK)return;HOFK=k;const mat=hofMat();
  const setz=(n,geo,r)=>{let w=UMW[n];if(!w){const im=new THREE.InstancedMesh(geo,mat,14);im.frustumCulled=false;im.count=0;im.castShadow=im.receiveShadow=true;scene.add(im);w=UMW[n]={m:im,n:0,r,cx:0,cz:0};}else{w.m.geometry.dispose();w.m.geometry=geo;w.m.material=mat;w.cx=w.cz=0;}};
  setz('haus_mittelmeer',ost?HOFB[ost]():HOFB[art](),4.2);setz('schuppen',HOFB.schuppen(art==='neu'||ost?'nord':art),2.6);setz('rundhaus_kelt',ost?HOFB[ost]():art==='wueste'?HOFB.wueste():HOFB[nhaus](),4.3);setz('heuhaufen',HOFB.heu(),1.2);setz('steinmauer',ost?HOFB.ostmauer(6.1,ost):HOFB.mauer(6.1),3);setz('flechtzaun',HOFB.zaun(4.0),2);
}
/* Korngarben (25.12.): zu Hocken gestellt auf abgeernteten Feldern am Rand des Schlachtfelds, reine Zierde */
let GARB=null;
function garbenStellen(){
  if(!(LACKER>0)||WA||GKL==='schnee'||WET==='schnee'||GKL==='wueste'){if(GARB)GARB.count=0;return;}
  if(!GARB){const B=hofTeil();for(const[x,z,h]of[[0,0,1.18],[.42,.12,1.05],[-.40,.16,1.08],[.10,-.42,1.02],[-.16,.44,1.0]])B.rund(x,z,7,[[.27,-.12],[.21,.34*h],[.135,.62*h],[.23,.92*h],[.29,1.10*h],[.05,1.20*h]],2,'#b48b42',.18);GARB=new THREE.InstancedMesh(B.geo(),hofMat(),220);GARB.frustumCulled=false;GARB.castShadow=!SONNE_AN;GARB.receiveShadow=true;scene.add(GARB);}
  const D=feldTex.image.data,r=mulberry(6203+(GSAAT|0)),c=Math.cos(LP.feld),e=Math.sin(LP.feld),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3(),ord=[];
  for(let u=-300;u<300;u+=15)for(let v=-300;v<300;v+=9.5){const uu=u+(r()-.5)*1.1,vv=v+(r()-.5)*1.4,x=uu*c+vv*e,z=-uu*e+vv*c;if(Math.abs(x)>HX-8||Math.abs(z)>HZ-8||(Math.abs(x)<104&&Math.abs(z)<96)||r()<.12)continue;
    if(vn(x*.012+40,z*.012+9)<.44)continue;const o=(Math.min(SPZ-1,((z+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x+HX)/(2*HX)*SPX)|0))*4;if(D[o+3]<205||D[o]<48||D[o]<D[o+1]*1.15||D[o+2]<D[o]*.36)continue;ord.push([x,z,r()]);}
  ord.sort((a,b)=>a[2]-b[2]);let n=0;for(const[x,z,q]of ord){if(n>=220)break;const k=1.38+.28*((q*7)%1);GARB.setMatrixAt(n++,M.compose(V.set(x,H(x,z),z),Q.setFromAxisAngle(Y,q*TAU*3),S.set(k,k,k)));}
  GARB.count=n;GARB.instanceMatrix.needsUpdate=true;
}
function umweltBauen(g){   // je Gefecht neu: Bodenkarte und Bäume zurücksetzen, Teile setzen, Hindernisse bauen
  SPL.set(SPL0);kramStreuen(g);garbenStellen();
  for(let k=UMTREE.length-1;k>=0;k--){const t=UMTREE[k];t.a.set(t.v,t.o);}UMTREE.length=0;
  for(const k in UMW){UMW[k].n=0;UMW[k].m.count=0;}
  HIND.length=0;
  const FUSS=[];   // Grundflächen der Gebäude: Gras und Bäume weichen
  if(UMD&&g&&g.umgebung!=='keine'){
    let sd=7;const sk=String(g.id||'')+'|'+String(g.n||'')+'|'+(g.seiten||[]).join(',')+'|'+((g.einheiten||[]).length)+'|'+(g.saat||0);
    for(let i=0;i<sk.length;i++)sd=(Math.imul(sd,31)+sk.charCodeAt(i))|0;
    const rn=mulberry(sd>>>0);
    const wue=GKL==='wueste',feind=(g.einheiten||[]).filter(e=>e.s===1),kel=!wue&&!morgenland(g)&&(g.umgebung==='kelt'||(GEL&&GEL.dorf==='kelt')||(g.umgebung!=='mittelmeer'&&feind.length&&feind.filter(e=>e.kultur==='keltisch').length>feind.length/2)||(g.umgebung!=='mittelmeer'&&(GKL==='schnee'||GKL==='steppe'||GKL==='wald')&&Math.max(0,...(g.einheiten||[]).map(e=>e.epoche|0))<2));   // Norden und Steppe der Antike: Rundhäuser statt Villen
    try{hofBauen(g,kel,wue);}catch(e){console.warn('Gehöft',e);}
    // Gehöft / Rundhäuser an einer Flanke: flachste Stelle aus 48 Versuchen
    const sg=rn()<.5?-1:1;let bx=sg*140,bz=40,bs=1e9;
    for(let t=0;t<48;t++){const x=sg*(128+rn()*36),z=12+rn()*56,sc=hoeheSpanne(x,z,11)*3+WF(x,z)*8+(wegD(x,z)<9?3:0)+(FLU&&Math.abs(z-flussZ(x))<FLHW+16?60:0);if(sc<bs){bs=sc;bx=x;bz=z;}}
    if(PK){bx=PK.x+(PK.x>0?-1:1)*(PK.r+12);bz=PK.z+(PK.seite?10:-10);}   // Siedlung am Rand des Eroberungspunkts
    const th=Math.atan2(-bx,-bz)+(rn()-.5)*.5,ct=Math.cos(th),st=Math.sin(th);
    const W=(lx,lz)=>[bx+lx*ct+lz*st,bz-lx*st+lz*ct];   // lokal (rechts, vorn) -> Welt
    const teil=(name,lx,lz,rot,sc,hind)=>{   // Teil an lokalem Ort; Bodenhöhe = tiefster Punkt der Grundfläche (nichts schwebt)
      const w=UMW[name];if(!w)return;
      const[x,z]=W(lx,lz),r=w.r*sc,y=hoeheMin(x,z,r*.7)-.04;
      const o=umPut(name,x,y,z,rot,sc);if(o<0)return;
      const c=Math.cos(rot),s=Math.sin(rot),ox=x+w.cx*sc*c+w.cz*sc*s,oz=z-w.cx*sc*s+w.cz*sc*c;   // Mittelpunkt der Grundfläche (Teile sind nicht immer zentriert)
      if(hind!==false)hindAdd(ox,oz,r,'',0);
      FUSS.push([ox,oz,r+(name==='steinmauer'||name==='flechtzaun'?.6:1.8)]);
    };
    if(!kel){   // Gehöft: Haus, Hofmauer (hinten und seitlich), Zaun mit Tor vorn, Heu
      teil('haus_mittelmeer',-1.2,.4,th,1);teil('schuppen',6.0,-4.4,th-.25,1);
      for(const lx of[-6,0,6])teil('steinmauer',lx,-8.5,th,1);
      for(const sx of[-1,1])for(const lz of[-5.5,.5])teil('steinmauer',sx*9.2,lz,th+PI/2,1);
      if(!wue){for(const lx of[-7.2,-3.2,3.2,7.2])teil('flechtzaun',lx,6.8,th,1);
      teil('heuhaufen',-6,-5,rn()*TAU,1);teil('heuhaufen',13,-2,rn()*TAU,1);}
    }else{   // Kelten: zwei bis drei Rundhäuser mit Flechtzäunen und Heu
      const nh=2+(rn()<.5?1:0);
      for(let k=0;k<nh;k++){
        const lx=(k-(nh-1)/2)*17+(rn()-.5)*3,lz=(rn()-.5)*6;
        teil('rundhaus_kelt',lx,lz,rn()*TAU,1);
        for(let a=-1;a<=1;a++){const an=a*.75,fx=lx+Math.sin(an)*10.5,fz=lz+Math.cos(an)*10.5;teil('flechtzaun',fx,fz,th+an,1);}
        if(k===0)teil('heuhaufen',lx-8,lz-4,rn()*TAU,1);
      }
      teil('heuhaufen',(nh-1)/2*17+9,-3,rn()*TAU,1);
    }
    if(GEL&&!wue){   // Dorf außerhalb des Kampffelds (22.12.)
      let dx=0,dz=0,ds=1e9;for(let t=0;t<90;t++){const x=(rn()<.5?-1:1)*(222+rn()*62),z=(rn()*2-1)*190,sc=hoeheSpanne(x,z,24)*2+WF(x,z)*20+(FLU&&Math.abs(z-flussZ(x))<FLHW+30?60:0)+(LP.ks&&kuestS(x,z)>-34?90:0)+Math.hypot(x-bx,z-bz)*.02;if(sc<ds){ds=sc;dx=x;dz=z;}}
      const hs=kel?['rundhaus_kelt','rundhaus_kelt']:['haus_mittelmeer','schuppen'],w0=UMW[hs[0]];
      if(w0&&ds<40)for(let k=0;k<9;k++){const hn=hs[k%3===2?1:0],w=UMW[hn]||w0,a=k*.8+rn()*.4,rr=k?13+rn()*17:0,x=dx+Math.cos(a)*rr,z=dz+Math.sin(a)*rr*1.2,sc=.9+rn()*.25;
        if(Math.abs(x)>HX-6||FUSS.some(f=>Math.hypot(f[0]-x,f[1]-z)<f[2]+w.r*sc+1.5))continue;
        if(umPut(hn,x,hoeheMin(x,z,w.r*sc*.7)-.04,z,rn()*TAU,sc)>=0)FUSS.push([x,z,w.r*sc+1.6]);}
    }
    // Felsen: verstreut am Rand und auf Hügeln, nie in Kampfmitte und Aufstellungszonen (|x|<118 und |z|<100)
    const fm=wue||GTYP==='mountain'?1.6:1,felsen=[['fels_gross',Math.round(3*fm),.75,.5],['fels_platte',Math.round(3*fm),.7,.4],['fels_mittel',Math.round(6*fm),.7,.45],['fels_klein',Math.round(20*fm),.6,.6]],gruppe=[];
    for(const[name,anz,s0,sv]of felsen){
      const w=UMW[name];if(!w)continue;let ok=0;
      for(let t=0;t<400&&ok<anz;t++){
        let x=(rn()*2-1)*215,z=(rn()*2-1)*170;if(gruppe.length&&name!=='fels_gross'){const g=gruppe[(rn()*gruppe.length)|0],w=rn()*TAU,d=g[2]+1+rn()*(name==='fels_klein'?7:4);x=g[0]+Math.cos(w)*d;z=g[1]+Math.sin(w)*d;}   // Gruppen am Hang statt einzelner Brocken im Feld
        if(Math.abs(x)<118&&Math.abs(z)<100)continue;
        if(WF(x,z)>.45||wegD(x,z)<4||(LP&&LP.ks&&kuestS(x,z)>-6))continue;
        const h=H(x,z);if(name==='fels_gross'){grad(x,z);if(rn()>Math.min(1,Math.max(0,h)/8+Math.hypot(_gx,_gz)*2.2)&&t<330)continue;}   // Hügel bevorzugt
        if(Math.hypot(x-bx,z-bz)<22)continue;
        if(FLU&&Math.abs(z-flussZ(x))<FLHW+6)continue;
        const sc=s0+rn()*sv,o=umPut(name,x,h-.07*sc,z,rn()*TAU,sc,(rn()-.5)*.14,(rn()-.5)*.14);
        if(o<0)break;ok++;if(name==='fels_gross')gruppe.push([x,z,w.r*sc]);
        if(w.r*sc>1)hindAdd(x,z,w.r*sc,name,o);
      }
    }
    for(const f of FUSS){umHide(f[0],f[1],f[2]);umPaint(f[0],f[1],f[2]+1.6);}
  }
  if(WA&&BU){umHide(0,0,0,(px,pz)=>wandD(pz,px)>-9||BU.toB(px,pz)[0]<BU.GX+62&&Math.abs(px)<BU.P.sporn(BU.toB(px,pz)[0])+4);for(let x=-60;x<=60;x+=5)for(let z=-90;z<=BU.GX+12;z+=5){const p=BU.toW(z,x);umPaint(p[0],p[1],6);}for(let d=8;d<74;d+=3){const p=BU.toW(BU.GX+d,BU.P.bruecke.nach[2]+Math.sin(d*.07)*d*.1);umPaint(p[0],p[1],4.5+Math.max(0,9-d*.3));}}
  else if(WA){umHide(0,0,0,(px,pz)=>wandD(pz,px)>(GRT?-18:-9));if(RI){for(const f of VORST){umHide(f.x,f.z,f.r+1.5);if(!GROSSE)umPaint(f.x,f.z,f.r+1.8);else if(!/obst|heu|grab/.test(f.art)&&!f.fl)umPaint(f.x,f.z,f.r*.8+.8);if(f.hart){hindAdd(f.x,f.z,f.hart);const q=HIND[HIND.length-1];if(q&&q.x===f.x)q.allein=true;}}if(GRT)for(let q=0;q<RI.L;q+=2.6){let p=RI.pos(q,-17.4);umPaint(p[0],p[1],3.4);p=RI.pos(q,-5);umPaint(p[0],p[1],2.8);}const xm=Math.ceil(RI.rmax/8)*8;for(let x=-xm;x<=xm;x+=8)for(let z=-xm;z<=xm;z+=8)if(wandD(RI.cz+z,RI.cx+x)>1)umPaint(RI.cx+x,RI.cz+z,8);for(const i of RI.tor)for(let d=2;d<(GROSSE?100:70);d+=3){const w=Math.sin(d*.07+i)*d*.10,p=RI.pos(i*RI.seg+w,-d);if(Math.abs(p[1])<HZ-8)umPaint(p[0],p[1],3.6+Math.max(0,5-d*.2));}}else for(let i=-6;i<=6;i++)for(let j=0;j<11;j++)umPaint(i*9,wandZ(4+j*9),9);}
  lagerBauen(g);
  if(FLU&&FLU.nb)for(let k=0;k<FLU.fords.length;k++)if(FLU.br[k])for(const v of[-1,1]){const x=FLU.fords[k],z=flussZ(x)+v*(BRL+3);umHide(x,z,6);umPaint(x,z,5);}   // Auffahrten frei und ausgetreten
  if(FLU)umHide(0,0,0,(px,pz)=>Math.abs(pz-flussZ(px))<FLHW+2.5);   // keine Bäume, Büsche, Steine im Flussbett
  for(const k in UMW)UMW[k].m.instanceMatrix.needsUpdate=true;
  hindGridBauen();
  splTex.needsUpdate=true;
  lodUpdate(true);
}

/* ---- Gras: Büschel aus zwei gekreuzten Karten (Alpha-Test) um das Blickziel; Höhe, Farbe, Art und Wind im Vertex-Shader ---- */
const WIND=new THREE.Vector2(.8,.6);
const grasBasis=(function(){
  const pos=[],uv=[],nor=[],idx=[];
  for(let b=0;b<2;b++){
    const a=b*PI/2,ca=Math.cos(a),sa=Math.sin(a),o=pos.length/3;
    for(const[x,y]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(x*ca,y,x*sa+(y-.0)*(b?-.16:.16));nor.push(0,1,0);uv.push(x+.5,1-y);}
    idx.push(o,o+1,o+2,o+1,o+3,o+2);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
})();
const GRAS=[];   // {m, uni, max}
/* ---- Kornfelder mit Höhe (28.12.): reifes Korn steht 0,8–1,1 m hoch. Nah: die Grasbüschel werden zu Ährenbüscheln, weiter weg stehen Halmreihen; wo Truppen kämpfen, liegt es flach. Nur Aussehen ---- */
const KORN_DA=LACKER>0&&GKL!=='schnee'&&GKL!=='wueste'&&WET!=='schnee';
const KTW=KORN_DA?256:1,KTH=KORN_DA?216:1,KTRIT=(()=>{const d=new Uint8Array(KTW*KTH),t=new THREE.DataTexture(d,KTW,KTH,THREE.LuminanceFormat,THREE.UnsignedByteType);t.unpackAlignment=1;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
  return{d,t,neu:false,zuletzt:0,fleck(x,z,r){if(!KORN_DA)return;const cx=(x+HX)/(2*HX)*KTW,cz=(z+HZ)/(2*HZ)*KTH,rx=r/(2*HX)*KTW+.6,rz=r/(2*HZ)*KTH+.6;
      for(let j=Math.max(0,cz-rz|0);j<=Math.min(KTH-1,cz+rz|0);j++)for(let i=Math.max(0,cx-rx|0);i<=Math.min(KTW-1,cx+rx|0);i++){const e=1-Math.hypot((i+.5-cx)/rx,(j+.5-cz)/rz);if(e<=0)continue;const o=j*KTW+i,v=Math.min(255,d[o]+110*Math.min(1,e*2));if(v>d[o]){d[o]=v;this.neu=true;}}},
    laden(){const n=performance.now();if(this.neu&&n-this.zuletzt>400){this.neu=false;this.zuletzt=n;t.needsUpdate=true;}},leer(){d.fill(0);this.neu=false;t.needsUpdate=true;}};})();
/* Ährentextur, selbst gezeichnet: R Helligkeit als Faktor auf die Feldfarbe (128 = Feldfarbe), G Ähre (1) oder Halm (0), A Deckung; waagrecht kachelbar */
const kornTex=(()=>{const W=KORN_DA?512:2,H_=KORN_DA?256:2,c=document.createElement('canvas');c.width=W;c.height=H_;const g=c.getContext('2d'),r=mulberry(4177);g.lineCap='round';
  const strich=(x0,y0,cx,cy,x1,y1,w,col)=>{g.strokeStyle=col;g.lineWidth=w;for(const o of[-W,0,W]){g.beginPath();g.moveTo(x0+o,y0);g.quadraticCurveTo(cx+o,cy,x1+o,y1);g.stroke();}};
  const grau=(v,a)=>`rgb(${v|0},${a?255:0},0)`;
  if(KORN_DA)for(let k=0;k<210;k++){const t=k/210,x=(k*97.3+r()*40)%W,h=H_*(.60+.26*r()+(r()<.06?.1:0)),nei=(r()-.5)*56,x1=x+nei,y1=H_-h,v=74+t*62+r()*34;
    strich(x,H_+2,x+nei*.15,H_-h*.6,x1,y1,2.6+r()*1.4,grau(v));
    if(r()<.55){const by=H_-h*(.2+r()*.45),s=r()<.5?-1:1;strich(x+nei*.1,by,x+s*14,by-22,x+s*(20+r()*16),by-6-r()*26,2.2,grau(v*.86));}   // Blatt
    const an=Math.atan2(y1-(H_-h*.6),x1-(x+nei*.15))+(r()<.2?(nei<0?-.9:.9):0),ca=Math.cos(an),sa=Math.sin(an),l=24+r()*16,hv=v+30;
    for(let q=0;q<6;q++){const u=q/6*l,ex=x1+ca*u,ey=y1+sa*u;strich(ex,ey,ex,ey,ex+ca*24-sa*(q%2?7:-7),ey+sa*24+ca*(q%2?7:-7),1.1,grau(hv+14,1));strich(ex,ey,ex,ey,ex+ca*6-sa*(q%2?3:-3),ey+sa*6+ca*(q%2?3:-3),4.6-q*.4,grau(hv+(q%2?-14:12),1));}}
  const src=KORN_DA?g.getImageData(0,0,W,H_).data:new Uint8Array(W*H_*4);
  for(let i=0;i<src.length;i+=4)if(src[i+3]<90){src[i]=112;src[i+1]=0;}
  const M=[{data:new Uint8Array(src),width:W,height:H_}];let s=M[0].data,w=W,h=H_;
  while(w>1||h>1){const nw=Math.max(1,w>>1),nh=Math.max(1,h>>1),d=new Uint8Array(nw*nh*4);
    for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const o=(y*nw+x)*4;let R=0,G=0,A=0,ww=0;for(const[dx,dy]of[[0,0],[1,0],[0,1],[1,1]]){const q=(Math.min(h-1,y*2+dy)*w+Math.min(w-1,x*2+dx))*4,a=s[q+3]+1;R+=s[q]*a;G+=s[q+1]*a;A+=s[q+3];ww+=a;}
      d[o]=R/ww;d[o+1]=G/ww;d[o+3]=Math.min(255,A/4*1.12);}   // Deckung etwas anheben, sonst wird das Korn in der Ferne durchsichtig
    M.push({data:d,width:nw,height:nh});s=d;w=nw;h=nh;}
  const x=new THREE.DataTexture(M[0].data,W,H_,THREE.RGBAFormat,THREE.UnsignedByteType);x.wrapS=THREE.RepeatWrapping;x.magFilter=THREE.LinearFilter;x.minFilter=THREE.LinearMipmapLinearFilter;x.generateMipmaps=false;x.flipY=false;x.mipmaps=M;x.anisotropy=Math.min(2,ANISO);x.needsUpdate=true;return x;})();
const KORNU={uKorn:{value:kornTex},uTrit:{value:KTRIT.t}};
/* reifes Korn in der Feldkarte (linear): warm (Blau weit unter Rot) und nicht zu dunkel – Stoppel, Brache, Grünland und Acker liegen darüber bzw. darunter */
const KORNGL='float kreif(vec4 f){return step(.2,f.r)*(1.-smoothstep(.34,.385,f.b/max(f.r,.001)));}\n';
const BLUMEN=({wueste:0,schnee:0,steppe:.008,wald:.006})[GKL]??.014,DUERR=({wueste:.5,schnee:.1,steppe:.3,wald:.04})[GKL]??.09;
function grasSchicht(n,R,bh,bw){
  const ig=new THREE.InstancedBufferGeometry();ig.index=grasBasis.index;
  for(const k of['position','normal','uv'])ig.setAttribute(k,grasBasis.attributes[k]);
  const sd=new Float32Array(n*4);for(let i=0;i<n*4;i++)sd[i]=rnd();
  ig.setAttribute('aSeed',new THREE.InstancedBufferAttribute(sd,4));ig.instanceCount=n;
  const uni={uCen:{value:new THREE.Vector2()},uP:{value:R*2},uRad:{value:R},uBH:{value:bh},uBW:{value:bw},uWind:{value:WIND},uTime:UWT};
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaTest:.5});mat.alphaToCoverage=true;if(SONNE_AN)mat.defines={SONK_V:'0.0'};
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uni,GU,HU,ULU,KORNU,{uAtlas:{value:atlas}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aSeed;uniform vec2 uCen;uniform float uP;uniform float uRad;uniform float uBH;uniform float uBW;uniform vec2 uWind;uniform float uTime;uniform float uWT;\nuniform sampler2D uTrit;\nvarying vec2 vGU;varying vec3 vGC;varying float vGK;varying float vGH;\n'+KORNGL+HDECL+GDECL+WSDECL+KFORM+KTON)
    .replace('#include <begin_vertex>',`
vec2 bs=aSeed.xy*uP;
vec2 wp=uCen+mod(bs-uCen+uP*.5,uP)-uP*.5;
float dc=length(wp-uCen);
vec4 sp=texture2D(uSplat,(wp-uSplO)*uSplK);vec4 fe=texture2D(uFeld,(kwarp(wp)-uSplO)*uSplK);
float korn=${KORN_DA?'smoothstep(.25,.6,fe.a+(aSeed.x-.5)*.3)*kreif(fe)':'0.0'};float acker=fe.a*(1.0-smoothstep(.15,.19,fe.r))*step(fe.g,fe.r);float stop=fe.a*step(fe.g,fe.r)*(1.0-acker)*(1.0-kreif(fe))*step(.19,fe.r);   // Korn steht, Stoppel kurz in Drillreihen, Acker kahl
if(stop>.5){float fq=dot(wp,uFR),ziel=(floor(fq*5.2/6.2832+.25)+.25)*6.2832/5.2;wp+=uFR*(ziel-fq)*.85;}
float r1=fract(aSeed.w*17.31+aSeed.z*5.7),r2=fract(aSeed.w*53.77);
float keep=(1.0-smoothstep(uRad*.55,uRad,dc))*(1.0-smoothstep(.2,.6,sp.r+(r2-.5)*.3))*(1.0-smoothstep(.3,.7,sp.a))*(1.0-smoothstep(.5,.9,sp.b)*.6);
float horst=texture2D(uCloud,wp*.035).r;
vec3 bl=uKam-vec3(wp.x,hgt(wp),wp.y);
float steil=smoothstep(.34,.58,bl.y/length(bl));   // von oben sähe man die gekreuzten Karten: dann in den Boden absenken
keep*=1.0-steil*(1.0-korn*.85);
keep*=1.0-acker;${WET==='schnee'&&GKL!=='schnee'?'keep*=step(r2,.42);':''}
float sc=uBH*(.86+aSeed.w*.28)*(.92+horst*.16)*keep;
float tr=texture2D(uTrit,(wp-uSplO)*uSplK).r;
if(korn>.5)sc=(.76+aSeed.w*.34)*(.86+horst*.28)*keep*(1.0-tr*(.66+.24*r2))*smoothstep(.45,1.0,kpfad(wp));
if(stop>.5)sc*=.55;
float art=korn>.5?8.0:stop>.5?8.0:r1<${BLUMEN.toFixed(3)}*smoothstep(.45,.65,horst)*4.0?9.0:(r1>1.0-${DUERR.toFixed(3)}*(.4+sp.g*1.4)?8.0:(r2<.5?6.0:7.0));
if(art==8.0&&korn<=.5)sc*=1.12;
float cs=cos(aSeed.z*6.2832);float sn=sin(aSeed.z*6.2832);
vec3 p=position;float tip=position.y;
p.xz=vec2(p.x*cs-p.z*sn,p.x*sn+p.z*cs)*uBW*(.75+aSeed.w*.5)*clamp(keep*3.0-.05,0.0,1.0)*(korn>.5?1.6+tr*.5:art==8.0?.75:1.0);
p.y*=sc;
float vh=position.y*(1.0-steil);
float ph=wp.x*.35+wp.y*.27;
float gust=sin(uTime*1.7+ph)+.6*sin(uTime*3.1+ph*2.3);
p.xz+=uWind*(gust*.10+.12)*tip*tip*sc*(1.0-korn*.3);
if(korn>.5){float a2=aSeed.z*31.0;p.xz+=vec2(cos(a2),sin(a2))*tip*tr*.55;}
vec3 transformed=vec3(wp.x,hgt(wp),wp.y)+p;
vGU=vec2((mod(art,4.0)+.015+uv.x*.97)/4.0,(floor(art/4.0)+.015+uv.y*.97)/4.0);
vec3 mk=makro(wp)*wsch(wp,uWT)${WET==='regen'?'*.66':''};
vGK=step(7.5,art);
vGH=vh;
if(korn>.5){vGK=2.0;vGU=vec2(uv.x*.42+floor(aSeed.z*13.0)*.077,uv.y);}
vGC=vGK>1.5?fe.rgb*(.50+r2*.22)*mix(vec3(1.0),vec3(.82,.90,.70),step(.72,r1)*.8)*kton(wp)*mk*mix(.36,1.08,position.y)*(1.0+.11*max(0.0,gust)*tip)*(1.0-.22*tr):vGK>.5?vec3(wsch(wp,uWT)${WET==='regen'?'*.6':''})*mix(art==8.0?mix(vec3(.40+r2*.16),groundCol(sp)*mk*(1.9+r2*.5),.72):vec3(.46+r2*.2),vec3(1.0,.86,.6)*(.8+r2*.3),korn):mix(groundCol(sp),fe.rgb,fe.a*.93)*mk*mix(vec3(1.0),(.94+r2*.12)*mix(vec3(1.0),vec3(1.08,1.03,.82),step(.82,aSeed.z)),vh)*(uBW>.6?mix(.86,1.16+.16*r1,vh):1.0);
${WET==='schnee'&&GKL!=='schnee'?'vGC=mix(vGC,vec3(.60,.65,.73),vGK>.5?.25:.62);':''}`);
    sh.fragmentShader=sh.fragmentShader.split('gl_FrontFacing').join('true')
      .replace('#include <common>','#include <common>\nuniform sampler2D uKorn;uniform sampler2D uAtlas;varying vec2 vGU;varying vec3 vGC;varying float vGK;varying float vGH;')
      .replace('#include <map_fragment>',`vec4 gt=texture2D(uAtlas,vGU),kt=texture2D(uKorn,vGU);
diffuseColor=vGK>1.5?vec4(vGC*(kt.r*1.95)*mix(vec3(1.0),vec3(1.24,1.06,.76),kt.g),kt.a):vec4(vGK>.5?pow(gt.rgb,vec3(2.2))*vGC:vGC*mix(vec3(1.0),clamp(gt.rgb/vec3(.5,.51,.47),.74,1.3),vGH),gt.a);`);
  };
  mat.customProgramCacheKey=()=>'gras7'+WET+KORN_DA;GMATS.push(mat);
  const m=new THREE.Mesh(ig,mat);m.frustumCulled=false;scene.add(m);GRAS.push({m,uni,max:n});return m;
}
grasSchicht(Math.round(13000*KV.gras),24,.35,.4);  // nah, dicht (Wadenhöhe 0,25–0,4 m)
grasSchicht(Math.round(9000*KV.gras),85,GKL==='wald'||GKL==='gemaessigt'||GKL==='steppe'?.50:.38,.85);  // fern, breitere Büschel
/* Halmreihen: aufrechte Streifen längs der Saatreihen auf allen reifen Feldern ums Schlachtfeld (ein Netz, ein Aufruf, 2 Dreiecke je Streifen). Höchstzahl nach Grafikstufe */
const KORNR={m:null,n:0};
(function(){
  if(!KORN_DA)return;const D=feldTex.image.data,c=Math.cos(LP.feld),e=Math.sin(LP.feld),q=mulberry(9173+(GSAAT|0)),L=[],B=2.7,AB=1.15;
  const feld=(x0,z0)=>{const[x,z]=kwarp(x0,z0);if(kpfad(x0,z0)<1.1)return null;if(Math.abs(x)>HX-3||Math.abs(z)>HZ-3)return null;const o=(Math.min(SPZ-1,((z+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x+HX)/(2*HX)*SPX)|0))*4;return D[o+3]>170&&D[o]>=51&&D[o+2]<D[o]*.36?o:null;};
  for(let u=-340;u<340;u+=B*.94)for(let v=-340;v<340;v+=AB){
    const uu=u+(q()-.5)*1.7,vv=v+(q()-.5)*.6,x=uu*c+vv*e,z=-uu*e+vv*c;if(Math.abs(x)>FELD_X+35||Math.abs(z)>FELD_Z+35)continue;
    const o=feld(x,z);if(o===null||feld(x+c*B*.5,z-e*B*.5)===null||feld(x-c*B*.5,z+e*B*.5)===null)continue;
    L.push([x,z,LP.feld+(q()-.5)*(q()<.3?2.6:1.1),q(),D[o]/255,D[o+1]/255,D[o+2]/255,Math.hypot(x*.8,z)+q()*60]);}
  if(!L.length)return;L.sort((a,b)=>a[7]-b[7]);const n=Math.min(L.length,12000),ig=new THREE.InstancedBufferGeometry(),P=new Float32Array(n*4),Y=new Float32Array(n*2),C=new Float32Array(n*4);
  ig.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));ig.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));ig.setIndex([0,1,2,1,3,2]);
  for(let i=0;i<n;i++){const s=L[i],hx=Math.cos(s[2])*B*.5,hz=-Math.sin(s[2])*B*.5;P.set([s[0],s[1],s[2],s[3]],i*4);Y.set([H(s[0]-hx,s[1]-hz),H(s[0]+hx,s[1]+hz)],i*2);C.set([s[4],s[5],s[6],0],i*4);}
  ig.setAttribute('aP',new THREE.InstancedBufferAttribute(P,4));ig.setAttribute('aY',new THREE.InstancedBufferAttribute(Y,2));ig.setAttribute('aC',new THREE.InstancedBufferAttribute(C,4));ig.instanceCount=n;
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaTest:.45});mat.alphaToCoverage=true;if(SONNE_AN)mat.defines={SONK_V:'0.0'};
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,GU,ULU,KORNU,{uWT:UWT,uWind:{value:WIND},uTime:UWT,uB:{value:B}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;attribute vec2 aY;attribute vec4 aC;uniform sampler2D uTrit;uniform vec2 uSplO;uniform vec2 uSplK;uniform vec2 uWind;uniform float uTime;uniform float uWT;uniform float uB;varying vec2 vGU;varying vec3 vGC;varying float vKX;varying float vKY;\n'+WSDECL+KTON+'vec3 kmk(vec2 p){vec4 a=texture2D(uCloud,p*.027+vec2(.37,.11)),b=texture2D(uCloud,p*.0061+vec2(.61,.27));return (1.+(a.r-.5)*.35+(b.r-.5)*.5)*mix(vec3(1.),vec3(1.12,1.02,.8),smoothstep(.2,.8,b.g));}\n')
    .replace('#include <begin_vertex>',`
vec2 ax=vec2(cos(aP.z),-sin(aP.z));
float lg=uB*(.72+.6*fract(aP.w*3.7));
vec2 wp=aP.xy+ax*position.x*lg;
float tr=texture2D(uTrit,(wp-uSplO)*uSplK).r;
float dc=length(uKam-vec3(aP.x,aY.x,aP.y));
vec3 bl=uKam-vec3(wp.x,aY.x,wp.y);
float steil=smoothstep(.45,.82,bl.y/length(bl))*smoothstep(35.,110.,dc);   // von oben trägt der Boden das Bild: stehende Streifen sähen wie Latten aus
float h=(.74+.30*aP.w+.09*sin(wp.x*.53+wp.y*.71)+position.x*(fract(aP.w*7.3)-.5)*.42)*(1.-tr*.76)*(1.-.8*steil)*(1.-smoothstep(130.,240.,dc));
float top=position.y;
float gust=sin(uTime*1.7+wp.x*.35+wp.y*.27)+.6*sin(uTime*3.1+wp.x*.81+wp.y*.62);
vec3 transformed=vec3(wp.x,mix(aY.x,aY.y,position.x+.5)+top*h-.02,wp.y);
transformed.xz+=(uWind*(gust*.05+.06)+vec2(-ax.y,ax.x)*((aP.w-.5)*.3+tr*(aP.w-.5)*1.2))*top;
vGU=vec2((position.x+.5)*lg*.5+aP.w*7.,1.-top);vKX=position.x;
vGC=aC.rgb*(.60+aP.w*.18)*kton(wp)*kmk(wp)*wsch(wp,uWT)${WET==='regen'?'*.66':''}*mix(.70,1.02,top*top)*(1.+.14*max(0.,gust)*top)*(1.-.22*tr);vKY=top;`);
    sh.fragmentShader=sh.fragmentShader.split('gl_FrontFacing').join('true')
      .replace('#include <common>','#include <common>\nuniform sampler2D uKorn;varying vec2 vGU;varying vec3 vGC;varying float vKX;varying float vKY;')
      .replace('#include <map_fragment>',`vec4 kt=texture2D(uKorn,vGU);diffuseColor=vec4(vGC*(kt.r*1.95)*mix(vec3(1.0),vec3(1.22,1.06,.78),kt.g),kt.a*(1.0-smoothstep(.20,.5,abs(vKX)))*(1.0-.5*smoothstep(.45,1.0,vKY+(texture2D(uKorn,vec2(vGU.x*.23,.55)).r-.5)*.9)));`);   // Enden und Oberkante fransen aus: keine Kanten wie bei Pappe
  };
  mat.customProgramCacheKey=()=>'kornreihe3'+WET;GMATS.push(mat);
  const m=new THREE.Mesh(ig,mat);m.frustumCulled=false;scene.add(m);KORNR.m=m;KORNR.n=n;})();

/* ---- Licht: tiefe, warme Sonne und kühles Himmelslicht (nur Farbe/Stärke der vorhandenen Lichter) ---- */
sun.color.set(0xffdcac);sun.intensity=2.45;hemi.color.set(0xb2c8f2);hemi.groundColor.set(0x7c6a46);hemi.intensity=.86;
if(GKL==='schnee'){sun.intensity*=.8;hemi.intensity*=.85;hemi.groundColor.set(0x8890a0);}else if(GKL==='wueste'){sun.intensity*=.88;hemi.intensity*=.9;}
/* ---- Himmel (Kuppel mit Verlauf, Sonnenhof, Wolken), Dunst, ferne Hügelketten ---- */
const TAGZ=+(new URLSearchParams(location.search).get('tz')??(!GEL||GEL.wetter==='nebel'?1:HINT?0:GSAAT%3));   // Tageszeit (22.12.): 0 Morgen, 1 Tag, 2 später Nachmittag – Sonnenstand, Licht und Himmel
const SD=(TAGZ===0?new THREE.Vector3(.72,.34,.42):TAGZ===2?new THREE.Vector3(-.80,.30,.34):new THREE.Vector3(-.60,.50,.45)).normalize();   // Richtung zur Sonne (tief, von rechts vorn)
const JZ=GEL&&GEL.jahr!=null?((GEL.jahr|0)%4+4)%4:1;   // Jahreszeit der Kampagne (0 Frühling, 1 Sommer, 2 Herbst, 3 Winter); ohne Angabe Sommer
if(!LICHT_ALT&&!HINT){const e=[[20,38,17],[24,52,20],[16,30,13],[13,21,12]][JZ][TAGZ]*PI/180,h=Math.hypot(SD.x,SD.z);SD.set(SD.x/h*Math.cos(e),Math.sin(e),SD.z/h*Math.cos(e));}   // Sonnenhöhe nach Jahreszeit und Tageszeit: Sommermittag steil, Herbst und Winter flach mit langen Schatten
const HZK=({gemaessigt:[[206,216,222],[70,114,182]],wueste:[[228,214,190],[100,138,192]],schnee:[[212,220,230],[112,138,176]],wald:[[198,210,220],[74,114,178]],steppe:[[220,216,204],[84,126,190]]})[GKL]||[[214,216,214],[76,118,184]];
const HOR=disp(...HZK[0]),ZEN=disp(...HZK[1]),SUNC=disp(255,218,160);
if(TAGZ===0){HOR.lerp(disp(226,206,186),.55);ZEN.lerp(disp(92,112,146),.4);sun.color.set(0xffd2a0);sun.intensity*=1.02;hemi.intensity*=.9;}
else if(TAGZ===2){HOR.lerp(disp(232,190,140),.6);ZEN.lerp(disp(84,98,134),.45);SUNC.set(0xffb468);sun.color.set(0xffbf7c);sun.intensity*=1.06;hemi.intensity*=.82;hemi.color.set(0xa3b4e0);}
else{sun.intensity*=1.08;hemi.intensity*=.92;}
if(HINT){hemi.intensity*=2.35;sun.intensity*=.84;}else if(LWALD>.5)hemi.intensity*=1.55;   // unter dichtem Laub kommt mehr Himmelslicht an: Truppen im Waldschatten bleiben lesbar (25.12.)
if(GEL&&GEL.mauer&&GEL.mauer.sturm&&GEL.mauer.seite!==0)SD.z=-Math.abs(SD.z);   // Sturm als Angreifer: die Sonne steht im Rücken, Mauer und Fassaden liegen im warmen Licht
let FOG_N=55,FOG_F=1350,DECK=0;   // Dunst nach hinten gibt Tiefe
{   // Wetter: Dunst/Himmel/Licht (nur Farb- und Intensitätswerte, keine neue Beleuchtung)
  const gr=(c,r,g,b,k)=>c.lerp(disp(r,g,b),k);
  if(WET==='regen'){gr(HOR,104,112,118,.9);gr(ZEN,58,66,76,.9);SUNC.multiplyScalar(.3);FOG_N=45;FOG_F=620;DECK=1;sun.intensity*=.55;hemi.intensity*=1.05;}
  else if(WET==='nebel'){gr(HOR,196,200,200,.85);gr(ZEN,170,176,180,.8);SUNC.multiplyScalar(.3);FOG_N=GEL&&GEL.mauer?75:60;FOG_F=GEL&&GEL.mauer?440:360;DECK=1;sun.intensity*=.45;hemi.intensity*=1.0;}
  else if(WET==='schnee'){gr(HOR,230,234,240,.6);gr(ZEN,170,182,200,.5);FOG_N=40;FOG_F=900;DECK=.6;sun.intensity*=.75;}
  else if(WET==='hitze'){gr(HOR,244,224,184,.45);gr(ZEN,110,150,196,.2);FOG_N=60;FOG_F=1500;sun.color.set(0xffd49a);sun.intensity*=1.05;}
}
if(HINT&&WET==='klar'){FOG_N=16;FOG_F=430;}   // Morgendunst über der Waldstraße
if(NACHT){   // Mondlicht: dieselben beiden Lichter, nur Farbe, Stärke und Richtung
  HOR.copy(disp(27,36,58));ZEN.copy(disp(7,11,26));SUNC.copy(disp(96,116,158));SD.set(-.42,.60,GEL&&GEL.mauer?-Math.sign(SD.z||1)*-.55:-.55).normalize();
  sun.color.set(0x7d9dff);sun.intensity=WET==='klar'||WET==='hitze'?.92:.55;hemi.color.set(0x4766c8);hemi.groundColor.set(0x2b2d40);hemi.intensity=.66;FOG_N=30;FOG_F=Math.min(FOG_F,520);}
/* ---- Licht je Lage (27.12., Maßnahmen B und C aus review_2712/grafik.md): Tageszeit, Jahreszeit, Klima und Wetter bestimmen Sonne, Himmelsfarben, Belichtung und Farbstimmung.
   Das Himmelslicht kommt aus 9 SH-Koeffizienten (THREE.LightProbe, Teil von r128): gerechneter Himmel (Verlauf, Aufhellung zur Sonne) oben, vom Boden zurückgeworfenes Sonnen- und Himmelslicht unten.
   Einmal je Schlacht gerechnet, kein Bilddurchlauf; alle eingebauten Materialien (Gelände, Bewuchs, Häuser, Figuren) bekommen es über die Lichtbausteine von Three.js. ?licht=alt: alter Stand ---- */
let PROBE=null,STIM=STIMMUNG;const UHIM={value:new THREE.Color(.6,.65,.7)},LAGE={alt:LICHT_ALT,jz:JZ,tagz:TAGZ,nacht:!!NACHT,wetter:WET,klima:GKL};
if(!LICHT_ALT){
  const L={sc:[1,.94,.84],si:2.8,he:.64,bel:1,sat:.90,k:.33,sh:[.93,.98,1.07],hi:[1.035,1,.945],sp:0,g:.985},mix3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),set=o=>Object.assign(L,o),tr=WET==='klar'||WET==='hitze';
  // sc/si Sonne (Arbeitsfarbe, Stärke) · he Himmelslicht auf waagrechter Fläche · bel Belichtung · sat Sättigung · k Kontrast · sh/hi Tönung der Schatten/Lichter · sp Schwarzpunkt (negativ = milchig)
  if(NACHT)set({sc:[.50,.62,1],si:tr?1.0:.6,he:tr?.36:.42,bel:1.15,sat:tr?.80:.72,k:.30,sh:[.80,.92,1.22],hi:[.93,1,1.10],sp:tr?0:.02});
  else{
    if(TAGZ===1){   // Mittag: Sommer hart und hell, Winter kalt und flach
      if(JZ===1)set({sc:[1,.96,.88],si:3.15,he:.52,bel:.90,sat:.92,k:.46,sh:[.92,.97,1.08],hi:[1.03,1,.95]});
      else if(JZ===2)set({sc:[1,.90,.74],si:2.7,he:.60,bel:1.02,k:.34,hi:[1.05,1,.92]});
      else if(JZ===3)set({sc:[1,.93,.85],si:2.6,he:.62,bel:1.08,sat:.80,k:.27,sh:[.89,.97,1.11],hi:[1,1,.99]});
    }else if(TAGZ===0){   // Morgen: klar, kühle Schatten
      set({sc:[1,.80,.60],si:2.6,he:.58,bel:1.12,sat:.85,k:.29,sh:[.89,.97,1.11],hi:[1.05,1,.93]});
      if(JZ===3)set({sc:[1,.84,.70],si:2.2,sat:.78,k:.25,bel:1.15});
    }else{   // später Nachmittag: warm, im Herbst golden
      set({sc:[1,.70,.42],si:2.7,he:.58,bel:1.15,sat:.92,k:.34,sh:[.90,.94,1.10],hi:[1.07,1,.88]});
      if(JZ===2)set({sc:[1,.65,.34],sat:.96,hi:[1.09,1,.84],bel:1.18});else if(JZ===3)set({sc:[1,.72,.52],si:2.3,sat:.80,k:.27,hi:[1.04,1,.94]});
    }
    if(GKL==='mittelmeer'||GKL==='steppe')set({bel:L.bel*(TAGZ===1?.90:.84),k:L.k+.05});   // trockener heller Boden: weniger Belichtung, mehr Kontrast (Moritz 28.12.: „sieht sehr hell aus“)
    if(GKL==='wueste')set({bel:L.bel*.90,k:L.k+.04,sat:L.sat-.04,hi:mix3(L.hi,[1.06,1,.90],.5)});
    else if(GKL==='schnee')set({sh:[.92,.975,1.075],hi:mix3(L.hi,[1.01,1,.985],.7),sat:Math.min(L.sat,.80),k:Math.min(L.k,.30)});
    else if(GKL==='wald'||GKL==='gemaessigt')set({sat:L.sat-.02});
    if(WET==='regen')set({sc:mix3(L.sc,[.78,.84,.92],.75),si:L.si*.30,he:.92,bel:1.2,sat:.74,k:.38,sp:.018,sh:[.90,.97,1.07],hi:[.97,1,1.035]});
    else if(WET==='nebel')set({sc:mix3(L.sc,[.9,.9,.9],.7),si:L.si*.36,he:1.0,bel:1.04,sat:.70,k:.16,sp:-.025,sh:[.96,.99,1.04],hi:[1,1,1]});
    else if(WET==='schnee')set({sc:mix3(L.sc,[.86,.9,.96],.7),si:L.si*.55,he:.92,bel:1.08,sat:.74,k:.26,sh:[.87,.96,1.13],hi:[.99,1,1.02]});
    else if(WET==='hitze')set({sc:mix3(L.sc,[1,.90,.70],.5),si:L.si*1.04,bel:L.bel*.97,sat:L.sat-.05,k:L.k+.03,hi:[1.05,1,.90]});
    if(DECK<.5){   // Himmel der Jahreszeit (Anzeigefarben; Tageszeit und Wetter sind oben schon eingerechnet)
      if(TAGZ===2&&JZ===2){HOR.lerp(disp(238,176,108),.4);SUNC.setRGB(1,.64,.32);}
      if(JZ===3){HOR.lerp(disp(226,228,232),.35);ZEN.lerp(disp(134,160,198),.35);}
      if(JZ===1&&TAGZ===1)ZEN.lerp(disp(58,100,176),.3);}
  }
  if(HINT){L.he*=2.6;L.si*=.84;}else if(LWALD>.5)L.he*=1.35;   // unter dichtem Laub kommt mehr Himmelslicht an: Truppen im Waldschatten bleiben lesbar (25.12.)
  const STADT=GEL&&GEL.mauer?((GEL.mauer.ep|0)>=2?2:1):0;   // 2: dunkle Stadt (Fachwerk, Schiefer, enge Gassen) braucht mehr Aufhellung und weniger Härte, 1: helle Putzstadt eher weniger Belichtung
  if(STADT===2)set({he:L.he*1.15,bel:L.bel*1.07,k:L.k-.03});else if(STADT===1)set({bel:L.bel*.96,k:L.k+.02});
  sun.color.setRGB(L.sc[0],L.sc[1],L.sc[2]);sun.intensity=L.si;renderer.toneMappingExposure=L.bel;
  // antike Stadt mit Fotooberflächen: Sonne als klares Streiflicht, mehr und kühleres Himmelslicht in den Schatten, flachere Tonwertkurve
  if(!NACHT&&DECK<.5&&GEL&&GEL.mauer&&(GEL.mauer.ep|0)<=1&&FOTO.aktiv){set({si:L.si*1.16,he:L.he*1.4,bel:L.bel*1.04,k:L.k*.45,sh:[.92,.98,1.09],hi:mix3(L.hi,[1.02,1,.97],.6)});sun.color.setRGB(L.sc[0],L.sc[1],L.sc[2]);sun.intensity=L.si;renderer.toneMappingExposure=L.bel;sun.color.lerp(new THREE.Color(1,1,1),.18);}
  if(OPT.besuch&&TAGZ===0&&!DECK&&FOTO.aktiv){FOG_N=2;FOG_F=230;HOR.lerp(new THREE.Color(.80,.62,.44),.35);}   // früher Morgen in der Stadt: Dunst in den Gassen
  // mittlere Bodenfarbe der Lage (Arbeitsfarbe) und Anteil des Bodens, der in der Sonne liegt
  const g0=lin(...GCOL[0]),g1=lin(...GCOL[1]);let alb=[g0.r*.55+g1.r*.45,g0.g*.55+g1.g*.45,g0.b*.55+g1.b*.45];
  if(WET==='schnee'&&GKL!=='schnee')alb=mix3(alb,[.52,.58,.68],.6);if(WET==='regen')alb=alb.map(v=>v*.75);if(GEL&&GEL.mauer)alb=mix3(alb,[.30,.27,.23],.5);
  const vis=HINT?.35:GEL&&GEL.mauer?.7:LWALD>.5?.6:1,lum=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722,ent=(c,k)=>{const l=lum(c);return c.map(v=>v+(l-v)*k);};
  const hL=HOR.clone().convertSRGBToLinear(),zL=ZEN.clone().convertSRGBToLinear(),eg=NACHT?.2:DECK>.5?.35:GKL==='schnee'||JZ===3?.2:0,hor=ent([hL.r,hL.g,hL.b],.35+eg),zen=ent([zL.r,zL.g,zL.b],.6+eg);   // Himmelslicht blasser als die Himmelsfarbe (Wolken, Dunst)
  const q=NACHT?.5:DECK>.5?.12:HINT?.2:.7+.6*(1-SD.y),sh2=Math.hypot(SD.x,SD.z)||1,sx=SD.x/sh2,sz=SD.z/sh2,ga=(NACHT||DECK>.5?.12:.4)*(1-SD.y);
  const him=(x,y,z,o)=>{const e=Math.pow(Math.max(y,0),.55),s1=x*SD.x+y*SD.y+z*SD.z,s=Math.max(s1,0),b=[0,0,0];for(let i=0;i<3;i++)b[i]=hor[i]+(zen[i]-hor[i])*e;const lb=lum(b);for(let i=0;i<3;i++)o[i]=b[i]*(1+q*.35*s1)+L.sc[i]*lb*q*.9*s*s*s*s;};
  const C=[],NT=24,NP=48,o=[0,0,0],up=[0,0,0];for(let i=0;i<9;i++)C.push([0,0,0]);
  const lauf=f=>{for(let a=0;a<NT;a++){const th=(a+.5)/NT*PI,st=Math.sin(th),y=Math.cos(th),dw=st*(PI/NT)*(TAU/NP);for(let b=0;b<NP;b++){const ph=(b+.5)/NP*TAU;f(st*Math.cos(ph),y,st*Math.sin(ph),dw);}}};
  lauf((x,y,z,dw)=>{if(y>0){him(x,y,z,o);for(let k=0;k<3;k++)up[k]+=o[k]*y*dw/PI;}});
  const ks=L.he/Math.max(lum(up),1e-4);let bod=ent(alb.map((v,k)=>v*(L.sc[k]*L.si*SD.y*vis+up[k]*ks*(.5+.5*vis))*(STADT?1.0:.75)),.25);
  {const l=lum(bod),lo=(HINT?.5:.22)*L.he,hi=.9*L.he;if(l<lo)bod=bod.map((v,k)=>v+(lo-l)*up[k]*ks/L.he);else if(l>hi)bod=bod.map(v=>v*hi/l);}   // Unterseiten nie schwarz (Umgebung strahlt mehrfach zurück), heller Sand und Schnee blenden nicht von unten
    // Boden strahlt Sonne und Himmel zurück; .75: ein Teil liegt immer im Schatten der Dinge selbst
  lauf((x,y,z,dw)=>{if(y>0){him(x,y,z,o);for(let k=0;k<3;k++)o[k]*=ks;}else{const f=1+ga*(x*sx+z*sz);for(let k=0;k<3;k++)o[k]=bod[k]*f;}   // von der Sonne abgewandt liegt der Boden im Schatten des Gegenstands: dunkler
    const Y=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];for(let i=0;i<9;i++)for(let k=0;k<3;k++)C[i][k]+=o[k]*Y[i]*dw;});
  const irr=(x,y,z)=>[0,1,2].map(k=>(C[0][k]*.886227+C[1][k]*1.023328*y+C[2][k]*1.023328*z+C[3][k]*1.023328*x+C[4][k]*.858086*x*y+C[5][k]*.858086*y*z+C[6][k]*(.743125*z*z-.247708)+C[7][k]*.858086*x*z+C[8][k]*.429043*(x*x-y*y))/PI);   // wie shGetIrradianceAt, in Einheiten „Farbe mal Fläche“
  {let mn=1e9;lauf((x,y,z)=>{const v=irr(x,y,z);mn=Math.min(mn,v[0],v[1],v[2]);});const u=.03*L.he;if(mn<u)for(let k=0;k<3;k++)C[0][k]+=(u-mn)*PI/.886227;}   // nie negativ (Überschwinger der 2. Ordnung)
  UHIM.value.setRGB((hor[0]*.7+zen[0]*.3)*ks,(hor[1]*.7+zen[1]*.3)*ks,(hor[2]*.7+zen[2]*.3)*ks);   // Himmel knapp über dem Horizont: was nasse Flächen spiegeln
  const sh=new THREE.SphericalHarmonics3();C.forEach((c,i)=>sh.coefficients[i].set(c[0],c[1],c[2]));PROBE=new THREE.LightProbe(sh,1);scene.remove(hemi);scene.add(PROBE);
  const r3=v=>v.map(x=>Math.round(x*1000)/1000);Object.assign(LAGE,L,{sonne:r3(SD.toArray()),boden:r3(alb),oben:r3(irr(0,1,0)),unten:r3(irr(0,-1,0)),zurSonne:r3(irr(sx,0,sz)),vonSonne:r3(irr(-sx,0,-sz)),quer:r3(irr(-sz,0,sx))});
  // Farbstimmung der Lage: dieselbe Funktion wie bisher, Werte je Schlacht eingesetzt (kein zusätzlicher Durchlauf)
  const v3=a=>'vec3('+a.map(x=>x.toFixed(3)).join(',')+')';
  STIM='vec3 stimmung(vec3 g){float l=dot(g,vec3(.299,.587,.114));float gr=max(0.,g.g-max(g.r,g.b)),ge=max(0.,min(g.r,g.g)-g.b);g=mix(vec3(l),g,clamp('+L.sat.toFixed(3)+'-gr*1.5-ge*.42-max(0.,g.r-max(g.g,g.b))*.62,.3,1.));l=dot(g,vec3(.299,.587,.114));g*=mix('+v3(L.sh)+','+v3(L.hi)+',smoothstep(.12,.72,l));g=min(g,vec3(1.));g=mix(g,g*g*(3.-2.*g),'+L.k.toFixed(3)+');'+(L.sp?'g=(g-'+L.sp.toFixed(3)+')/'+(1-L.sp).toFixed(3)+';':'')+'return clamp(g*'+L.g.toFixed(3)+',0.,1.);}\n';
  {const i=COM0.indexOf('vec3 stimmung(');THREE.ShaderChunk.common=(i<0?COM0+'\n':COM0.slice(0,i))+STIM;}
  // Schattenfilter „Mittel“: 4 Abrufe mit weichem Übergang statt 17 (PCF in r128); „Hoch“ bleibt PCFSoft (16 Abrufe)
  {const i=SCH0.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),j=SCH0.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(i>0&&j>i)THREE.ShaderChunk.shadowmap_pars_fragment=SCH0.slice(0,i)+'#if defined( SHADOWMAP_TYPE_PCF )\nvec2 texelSize=vec2(1.0)/shadowMapSize;vec2 uv=shadowCoord.xy;vec2 f=fract(uv*shadowMapSize+0.5);uv-=f*texelSize;\nshadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(texelSize.x,0.0),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.0,texelSize.y),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);\n'+SCH0.slice(j);}
  // Three.js unterscheidet übersetzte Programme nicht nach dem Inhalt der Bausteine: eine Kennung je Lage verhindert, dass ein Programm der vorigen Schlacht (andere Sonne, andere Stimmung) wiederverwendet wird
  {const s=JSON.stringify([L,SD.toArray(),HOR.toArray(),WET,HINT,!!(GEL&&GEL.mauer),SONNE_AN,HX]);let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%8999;renderer.gammaFactor=2+h/1e4;}   // gammaFactor wirkt nur bei Gamma-Ausgabe (hier sRGB), zählt aber zum Programmschlüssel
}
// Dunst höchstens so dicht wie an den Bergen dahinter, sonst liegt ein weißer Streifen zwischen Feld und Bergen (25.12.)
// Streuung (26.12.): Dunst Richtung Sonne warm und hell, abgewandt kühl und blau; dieselbe Kurve wie der Sonnenhof im Himmel. Die Bausteine werden je Schlacht vom Original aus gebaut und beim Abbau zurückgesetzt
const FOG0=THREE.ShaderChunk._fog0||(THREE.ShaderChunk._fog0=[THREE.ShaderChunk.fog_fragment,THREE.ShaderChunk.fog_pars_fragment,THREE.ShaderChunk.fog_vertex,THREE.ShaderChunk.fog_pars_vertex]);
{const v3=(x,y,z)=>`vec3(${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)})`,st=NACHT?.35:DECK>.5?.25:TAGZ===1?1.25:1.8;
THREE.ShaderChunk.fog_pars_fragment=FOG0[1]+'\n#ifdef USE_FOG\nvarying vec3 vFogV;\nvec3 streuung(vec3 fc,float fd){vec3 w=normalize((vec4(vFogV,0.)*viewMatrix).xyz);float s=max(dot(w,'+v3(SD.x,SD.y,SD.z)+'),0.),h=max(dot(normalize(w.xz+1e-4),normalize('+`vec2(${SD.x.toFixed(4)},${SD.z.toFixed(4)})`+')),0.);vec3 kuehl=mix(fc,fc*vec3(.80,.93,1.16),'+Math.min(1,.75*st).toFixed(2)+'*(1.-h)*smoothstep(20.,420.,fd));return kuehl+'+v3(SUNC.r,SUNC.g,SUNC.b)+'*('+st.toFixed(2)+'*(pow(h,3.)*.13+pow(s,5.)*.16+pow(s,36.)*.25)*smoothstep(8.,240.,fd));}\n#endif';
THREE.ShaderChunk.fog_pars_vertex=FOG0[3]+'\n#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';THREE.ShaderChunk.fog_vertex=FOG0[2]+'\n#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';}
THREE.ShaderChunk.fog_fragment=FOG0[0].replace('fogColor, fogFactor','streuung(fogColor,fogDepth), fogFactor').replace('gl_FragColor.rgb = mix(','fogFactor*='+({regen:'.9',nebel:'1.0',schnee:'.85'}[WET]||(HINT?'.70':'(.52+.30*pow(max(dot(normalize((vec4(vFogV,0.)*viewMatrix).xyz),vec3('+[SD.x,SD.y,SD.z].map(v=>v.toFixed(4))+')),0.),3.))'))+';gl_FragColor.rgb = mix(');
scene.fog=new THREE.Fog(HOR,FOG_N,FOG_F);renderer.setClearColor(HOR);
/* ---- Sonnenkarte, Teil 1 (27.12., Maßnahme D aus review_2712/grafik.md): alle beleuchteten Materialien lesen eine Karte über das ganze Feld (720 × 600 m, bei großen Städten mehr; 768 × 640 Punkte, 2 MB).
   R Sonne am Boden (Gelände, Bäume, Häuser, Mauern) · G Himmelssicht · B Sonne nur vom Gelände verdeckt · A Bodenhöhe. Nah gilt die Echtzeit-Schattenkarte, am Rand geht sie weich in R über;
   genommen wird das Dunklere, nicht das Produkt (keine doppelte Verdunkelung). Hohe Dinge (Wände, Dächer) lesen B, sonst würden sie sich selbst verschatten.
   SONK_BODEN: immer Boden · SONK_V: je Ecke gelesen (Höhe über dem Fuß) · SONK_BAUM: nur Geländeschatten. Teil 2 (Backen): „SONNE“ ---- */
const SKX=HX+36,SKZ=HZ+30,SKRT=SONNE_AN?new THREE.WebGLRenderTarget(768,640,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false,generateMipmaps:false}):null,USK={value:SKRT?SKRT.texture:null},USKP={value:new THREE.Vector4(0,1,0,0)};
const LFB0=THREE.ShaderChunk._lfb0||(THREE.ShaderChunk._lfb0=[THREE.ShaderChunk.lights_fragment_begin,THREE.ShaderChunk.shadowmask_pars_fragment,THREE.ShaderChunk.aomap_fragment]);
if(SONNE_AN){
  const f=x=>x.toFixed(6),st=HINT?.75:NACHT?.85:DECK>=1?.6:DECK>.3?.8:1,C=THREE.ShaderChunk;USKP.value.clone=()=>USKP.value;SKRT.texture.clone=()=>SKRT.texture;
  C.fog_pars_vertex+='\n#if defined(USE_FOG)&&defined(SONK_V)\nuniform sampler2D uSonK;varying vec3 vSonK;\n#ifdef USE_INSTANCING\n#define SONFUSS instanceMatrix[3].y\n#else\n#define SONFUSS sonW.y\n#endif\n#endif';
  C.fog_vertex+='\n#if defined(USE_FOG)&&defined(SONK_V)\n{vec3 sonW=(vec4(mvPosition.xyz-viewMatrix[3].xyz,0.)*viewMatrix).xyz;vSonK=texture2D(uSonK,(sonW.xz-vec2('+f(SD.x/SD.y)+','+f(SD.z/SD.y)+')*(SONK_V))*vec2('+f(.5/SKX)+','+f(.5/SKZ)+')+.5).rgb;}\n#endif';
  C.shadowmap_pars_fragment+=`
float gSon=1.,gHim=1.;
#ifdef USE_FOG
#define SONK
#ifdef SONK_V
varying vec3 vSonK;
#else
uniform sampler2D uSonK;uniform vec4 uSonP;
#endif
float sonne(float rt){
#ifdef SONK_V
  float bo=vSonK.r,ge=vSonK.b;gHim=${HINT?'mix(1.,vSonK.g,.4)':'vSonK.g'};
  #ifdef SONK_BAUM
  bo=ge;gHim=1.;
  #endif
#else
  vec3 w=(vec4(vFogV-viewMatrix[3].xyz,0.)*viewMatrix).xyz;vec4 k=texture2D(uSonK,w.xz*vec2(${f(.5/SKX)},${f(.5/SKZ)})+.5);float bo=k.r,ge=k.b;gHim=${HINT?'mix(1.,k.g,.4)':'k.g'};
  #ifndef SONK_BODEN
  float h=w.y-(k.a*uSonP.y+uSonP.x);bo=mix(bo,ge,smoothstep(.7,2.,h));gHim=mix(gHim,1.,smoothstep(0.,3.5,h));
  #endif
#endif
  float s=bo;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0&&!defined(SONK_BAUM)
  if(receiveShadow){vec2 c=abs(vDirectionalShadowCoord[0].xy*2.-1.);s=mix(min(rt,ge),bo,smoothstep(.78,.97,max(c.x,c.y)));}
#endif
  gSon=mix(1.,s,${st.toFixed(2)});return gSon;}
#else
float sonne(float rt){return rt;}
#endif
`;
  C.shadowmask_pars_fragment=LFB0[1].replace('return shadow;','return sonne(shadow);');
  C.aomap_fragment=LFB0[2]+'\n#ifdef SONK\nreflectedLight.indirectDiffuse*=gHim;\n#ifdef STANDARD\nreflectedLight.indirectSpecular*=gHim;\n#endif\n#endif\n';
  {const i=LFB0[0].indexOf('DirectionalLight directionalLight;');C.lights_fragment_begin=LFB0[0].slice(0,i)+LFB0[0].slice(i).replace('#pragma unroll_loop_start','float sonRt=1.;\n\t#pragma unroll_loop_start').replace('directLight.color *= all(','sonRt=all(').replace('RE_Direct( directLight','directLight.color*=sonne(sonRt);\n\t\tRE_Direct( directLight');}
  for(const k of['lambert','phong','physical'])Object.assign(THREE.ShaderLib[k].uniforms,{uSonK:USK,uSonP:USKP});   // Three.js legt je Material eine Kopie an; die Karte gibt sich beim Kopieren selbst zurück
}
USD.value=SD;USC.value=sun.color.clone().multiplyScalar(sun.intensity*.3);UCS.value=DECK?0:.3;
const UNB={value:0};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
  uniforms:{uSun:{value:SD},uHor:{value:HOR},uZen:{value:ZEN},uSunCol:{value:SUNC},uTime:UWT,uCloud:{value:cloudTex},uDeck:{value:DECK},uDeckC:{value:HOR.clone().multiplyScalar(.93)},uNacht:{value:NACHT?1:0},uNb:UNB},
  vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p.xyww;}',
  fragmentShader:STIM+`varying vec3 vD;uniform vec3 uSun;uniform vec3 uHor;uniform vec3 uZen;uniform vec3 uSunCol;uniform float uTime;uniform sampler2D uCloud;uniform float uDeck;uniform vec3 uDeckC;uniform float uNacht;uniform float uNb;
void main(){
  vec3 d=normalize(vD);float e=d.y;float ep=max(e,0.0);
  vec3 col=mix(uHor,uZen,pow(ep,.55));
  float s=max(dot(d,uSun),0.0);
  col+=uSunCol*(pow(s,5.0)*.10+pow(s,36.0)*.20+pow(s,500.0)*1.3)*(1.0-.3*pow(ep,.4));
  if(e>0.0){
    vec2 uv=d.xz/(e+.16)*.36+vec2(uTime*.0022,uTime*.0008);
    vec4 t1=texture2D(uCloud,uv*.8);vec4 t2=texture2D(uCloud,uv*2.3+.31);
    float c=t1.g+(t2.r-.5)*.55+(t2.g-.5)*.2;
    float cov=smoothstep(.27,.74,c)*smoothstep(.015,.2,e);cov=max(cov,uDeck*smoothstep(.0,.2,e));
    // Licht in der Wolke: zur Sonne hin dünner = hell, dicke Stellen unten grau
    vec2 zs=normalize(uSun.xz-d.xz+1e-4)*.035;
    float c2=texture2D(uCloud,(uv+zs)*.8).g+(texture2D(uCloud,(uv+zs)*2.3+.31).r-.5)*.55;
    float licht=clamp(.62+(c-c2)*2.6,0.0,1.0);
    vec3 cc=mix(vec3(.47,.51,.60),vec3(1.0,.94,.84),licht);
    if(uNacht>.5){cc=mix(vec3(.035,.045,.085),vec3(.20,.24,.34),licht*(.35+.65*pow(s,3.0)));   // Sterne und Mond
      vec3 q=d*115.0;vec3 z=floor(q);float h=fract(sin(dot(z,vec3(12.9898,78.233,37.719)))*43758.5453);float r2=length(fract(q)-.5-.3*(vec3(fract(h*17.),fract(h*31.),fract(h*53.))-.5));float st=step(.94,h)*(1.0-smoothstep(.0,.08+.18*fract(h*97.0),r2))*(.55+.45*sin(uTime*(1.0+3.0*fract(h*7.0))+h*90.0));col+=vec3(.80,.86,1.0)*st*smoothstep(.03,.25,e)*2.2;
      float mo=smoothstep(.99962,.99972,s);vec3 up=normalize(cross(uSun,vec3(0.,1.,0.)));vec2 mq=vec2(dot(d,up),dot(d,cross(up,uSun)))*42.0;float mt=texture2D(uCloud,mq*.35+.5).g;col=mix(col,vec3(.93,.92,.86)*(.72+.5*mt),mo);col+=vec3(.20,.24,.34)*pow(s,260.0)*.8;}
    cc=mix(cc,uDeckC,uDeck*.85);cc+=uSunCol*pow(s,5.0)*.3*(1.0-cov*.5);
    // hohe Schleierwolken
    float ci=smoothstep(.42,.8,texture2D(uCloud,vec2(uv.x*.55,uv.y*2.1)+.17).r)*smoothstep(.05,.45,e)*(1.0-uDeck);
    col=mix(col,mix(vec3(.93,.94,.95),vec3(.13,.16,.24),uNacht),ci*.3);
    col=mix(col,cc,cov*.94);
    col=mix(col,uHor,(1.0-smoothstep(0.0,.13,e))*.7);
  }
  if(e<0.0)col=uHor;
  gl_FragColor=vec4(stimmung(col),uNb>.5?0.0:1.0);
}`});
const himmel=new THREE.Mesh(new THREE.SphereGeometry(2700,32,16),skyMat);himmel.renderOrder=-100;himmel.frustumCulled=false;scene.add(himmel);
/* ---- Niederschlag (Regen: Striche, Schnee: Punkte) in einem Kasten um die Blickmitte; Wiederholung im Shader, keine CPU-Arbeit pro Tropfen ---- */
const NIED=(function(){
  if(WET!=='regen'&&WET!=='schnee')return null;
  const regen=WET==='regen',N=regen?4200:3200,pos=new Float32Array(N*(regen?2:1)*3),ae=new Float32Array(N*(regen?2:1)),as=new Float32Array(N*(regen?2:1));
  const BOX=[90,34,90];let sd=77;const rn=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  for(let i=0;i<N;i++){const x=rn()*BOX[0],y=rn()*BOX[1],z=rn()*BOX[2],v=.75+rn()*.5;
    for(let k=0;k<(regen?2:1);k++){const o=i*(regen?2:1)+k;pos[o*3]=x;pos[o*3+1]=y;pos[o*3+2]=z;ae[o]=k;as[o]=v;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aE',new THREE.BufferAttribute(ae,1));g.setAttribute('aS',new THREE.BufferAttribute(as,1));
  const u={uC:{value:new THREE.Vector3()},uT:{value:0},uBox:{value:new THREE.Vector3(...BOX)},uV:{value:regen?new THREE.Vector3(-3,-26,1.5):new THREE.Vector3(-.9,-2.6,.5)},uLen:{value:regen?.032:0},uCol:{value:regen?new THREE.Color(.72,.78,.84):new THREE.Color(1,1,1)},uA:{value:regen?.2:.85},uPx:{value:3},uPt:{value:regen?0:1}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:false,
    vertexShader:'uniform vec3 uC;uniform float uT;uniform vec3 uBox;uniform vec3 uV;uniform float uLen;uniform float uPx;attribute float aE;attribute float aS;varying float vF;void main(){vec3 p=position+uV*aS*uT;vec3 r=mod(p-uC+uBox*.5,uBox)-uBox*.5;vec3 w=uC+r-uV*aS*aE*uLen;vec4 c=viewMatrix*vec4(w,1.0);gl_Position=projectionMatrix*c;gl_PointSize=clamp(uPx*(60.0/max(8.0,-c.z)),1.5,5.0);vF=1.0-smoothstep(25.0,46.0,length(r.xz));}',
    fragmentShader:'uniform vec3 uCol;uniform float uA;uniform float uPt;varying float vF;void main(){float a=1.0;if(uPt>.5){float d=length(gl_PointCoord-.5);if(d>.5)discard;a=smoothstep(.5,.25,d);}gl_FragColor=vec4(uCol,uA*vF*a);}'});
  const o=regen?new THREE.LineSegments(g,m):new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=50;scene.add(o);
  return{o,g,u,per:regen?2:1,N};
})();
/* ---- Fackeln (26.12.): jeder siebte Mann trägt eine; Flamme und Schein als Punkte, dazu wenige echte Lichter bei den Einheiten nahe der Kamera ---- */
const FACK=NACHT&&(function(){
  const M=700,pos=new Float32Array(M*6),ar=new Float32Array(M*4),g=new THREE.BufferGeometry(),aP=new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage),aA=new THREE.BufferAttribute(ar,2).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',aP);g.setAttribute('aA',aA);
  const u={uT:UWT,uPx:{value:900}},m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,
    vertexShader:'attribute vec2 aA;uniform float uT;uniform float uPx;varying float vK;varying float vS;varying float vF;void main(){vK=aA.x;vS=aA.y;vec4 c=modelViewMatrix*vec4(position,1.0);vF=.80+.20*sin(uT*11.0+vS*40.0)*sin(uT*7.3+vS*91.0);gl_PointSize=clamp((vK>.5?6.2*vF:.62)*uPx/max(1.0,-c.z),vK>.5?3.0:2.6,vK>.5?420.0:120.0);gl_Position=projectionMatrix*c;}',
    fragmentShader:'uniform float uT;varying float vK;varying float vS;varying float vF;void main(){vec2 q=gl_PointCoord-.5;float a;vec3 c;if(vK>.5){float d=length(q)*2.0;a=pow(max(0.0,1.0-d),2.2)*.42*vF;c=vec3(1.0,.42,.12);}else{float y=.5-gl_PointCoord.y;float w=.20*(1.0-smoothstep(-.35,.5,y))+.03;float x=q.x+.05*sin(uT*13.0+vS*50.0+y*9.0)*(y+.5);a=(1.0-smoothstep(w*.35,w,abs(x)))*smoothstep(-.5,-.34,y)*(1.0-smoothstep(.25,.5,y));c=mix(vec3(1.0,.36,.06),vec3(1.0,.88,.52),(1.0-smoothstep(0.0,w*.7,abs(x)))*(1.0-smoothstep(-.1,.4,y)))*1.5;}gl_FragColor=vec4(c*a,a);}'}));
  m.frustumCulled=false;m.renderOrder=40;scene.add(m);
  const st=new THREE.InstancedMesh(new THREE.CylinderGeometry(.022,.018,.62,5),new THREE.MeshLambertMaterial({color:0x3a2817}),M);st.frustumCulled=false;st.count=0;scene.add(st);
  const L=[];for(let k=0;k<4;k++){const l=new THREE.PointLight(0xff6f22,0,30,1.7);scene.add(l);L.push(l);}
  const X=new THREE.Matrix4();
  return function(){   // je Bild: Fackeln an die Männer, Lichter an die nächsten Einheiten
    let n=0;u.uPx.value=renderer.domElement.height/(2*Math.tan(camera.fov*PI/360));
    for(let i=0;i<NA&&n<M;i++){const U_=U[sUnit[i]];if(!U_||U_.state==='wartet'||sSt[i]>=S_STIRBT||(U_.reit?i%3:i%5))continue;const hx=Math.cos(sR[i])*-.42+Math.sin(sR[i])*.16,hz=Math.sin(sR[i])*.42+Math.cos(sR[i])*.16,x=sX[i]+hx,z=sZ[i]+hz,y=H(x,z)+(U_.ele?3.9:U_.reit?2.75:2.02);
      X.makeTranslation(x,y-.24,z);st.setMatrixAt(n,X);const o=n*6;pos[o]=x;pos[o+1]=y+.16;pos[o+2]=z;pos[o+3]=x;pos[o+4]=y-.1;pos[o+5]=z;ar[n*4]=0;ar[n*4+1]=ar[n*4+3]=(i*.6180)%1;ar[n*4+2]=1;n++;}
    g.setDrawRange(0,n*2);aP.updateRange.count=n*6;aA.updateRange.count=n*4;aP.needsUpdate=aA.needsUpdate=true;st.count=n;st.instanceMatrix.needsUpdate=true;
    const E=U.filter(v=>!gone(v)&&v.state!=='wartet').map(v=>[Math.hypot(v.mx-camera.position.x,v.mz-camera.position.z)+.6*Math.hypot(v.mx-ziel.x,v.mz-ziel.z),v]).sort((a,b)=>a[0]-b[0]),lk=grafikName==='niedrig'?1:grafikName==='mittel'?2:4;
    for(let k=0;k<4;k++){const l=L[k],e=E[k];if(!e||k>=lk){l.intensity=0;continue;}const v=e[1],q=l.userData.v===v;l.userData.v=v;const y=H(v.mx,v.mz)+3.4;if(!q)l.userData.i=0;l.position.set(v.mx,y,v.mz);l.userData.i=Math.min(1,(l.userData.i||0)+.06);l.intensity=3.4*l.userData.i*(.90+.07*Math.sin(UWT.value*9.0+k*2.1)+.05*Math.sin(UWT.value*17.3+k));l.distance=24+Math.max(v.rx,v.rz)*1.1;}
  };
})();
function nSetzen(){   // Grafikstufe: niedrig 25 %, mittel 60 %, hoch 100 %
  if(!NIED)return;const f=grafikName==='niedrig'?.25:grafikName==='mittel'?.6:1;NIED.g.setDrawRange(0,Math.floor(NIED.N*f)*NIED.per);NIED.o.visible=f>0;
}
function nSchritt(t){   // Kasten folgt dem Blick (Mitte zwischen Kamera und Zielpunkt)
  if(!NIED)return;const c=NIED.u.uC.value;c.set((camera.position.x+ziel.x)/2,Math.max(ziel.y,camera.position.y*.5)+8,(camera.position.z+ziel.z)/2);NIED.u.uT.value=t/1000;
}
(function(){   // drei Höhenzüge in einem Netz: je weiter, desto mehr Dunst; Hänge zur Sonne heller, Fuß im Dunst
  const seg=480,Z=18,pos=[],col=[],idx=[];
  const S0=GEL?(Math.abs(GSAAT|0)%83)*1.37+(GKL?GKL.length*5.3+GKL.charCodeAt(0):0):0,HK=GTYP==='mountain'?1.75:GTYP==='rough'?1.15:GEL?.82:1,ZACK=GTYP==='mountain'?1.9:1;   // 25.12.: jede Schlacht hat ihre eigene Bergkette, im Gebirge höher und schroffer
  const rn=(a,f,s,h)=>vnp(a/TAU*f+s,(s+S0)*3.7+(h||0),f)-.5;
  const misch=(c,k)=>[c[0]+(HOR.r*255-c[0])*k,c[1]+(HOR.g*255-c[1])*k,c[2]+(HOR.b*255-c[2])*k];
  const berg=GKL==='wueste'?[176,138,104]:GKL==='schnee'?[150,164,184]:GKL==='steppe'?[134,128,100]:[96,108,88];
  for(const[r,hb,hv,sd,dunst,wald]of[[2150,60,235,2,.66,0],[1760,35,150,9,.45,.3],[1380,10,82,17,.24,.8]]){
    const o0=pos.length/3;
    for(let i=0;i<=seg;i++){
      const a=(i%seg)/seg*TAU,grat=rn(a,9,sd)*1.1+rn(a,23,sd+1)*.55*ZACK+rn(a,61,sd+2)*.22*ZACK+rn(a,157,sd+3)*.07*ZACK;
      const hh=(hb+hv*Math.max(.08,.5+grat))*HK;
      // Rinnen und Rippen (24.12.): der Hang springt vor und zurück, Licht aus der Neigung zum Nachbarn statt fester Farbfelder
      // Rippen verzweigen sich mit der Höhe (25.12.), sonst standen senkrechte Streifen am Hang
      const ripp=(w,t)=>{const m=Math.pow(t,.7);return(1-Math.abs(rn(w,61,sd+5,t*2.6)*2))*62*(1-t)*m*2+(1-Math.abs(rn(w,149,sd+6,t*6.5)*2))*22*(1-t)+rn(w,31,sd+7,t*1.4)*70*(1-t);},da=TAU/seg;
      for(let j=0;j<Z;j++){
        const t=j/(Z-1),y=-30+(hh+30)*t,q=ripp(a,t),rr=r*(1+.05*(1-t))-q*(hv/120+.35);
        pos.push(Math.cos(a)*rr,y,Math.sin(a)*rr);
        const st=(ripp((a+da)%TAU,t)-ripp((a-da+TAU)%TAU,t))/(2*da*r)*(hv/120+.35),nx=-Math.cos(a)+Math.sin(a)*st*.95,nz=-Math.sin(a)-Math.cos(a)*st*.95,ln=Math.hypot(nx,.75,nz),li=Math.max(0,(nx*SD.x+.75*SD.y+nz*SD.z)/ln);
        const k=.60+.62*li;let c=[berg[0]*k,berg[1]*k,berg[2]*k];
        if((GKL==='schnee'&&y>60+rn(a,70,sd)*50)||(GTYP==='mountain'&&GKL!=='wueste'&&y>255+rn(a,70,sd)*150)){const w=.7;c=[c[0]+(232-c[0])*w,c[1]+(236-c[1])*w,c[2]+(244-c[2])*w];}
        c=misch(c,Math.min(.9,dunst+(1-sst(0,.75,t))*.10));
        const l=lin(c[0],c[1],c[2]);col.push(l.r,l.g,l.b);
      }
      if(i<seg)for(let j=0;j<Z-1;j++){const o=o0+i*Z+j;idx.push(o,o+1,o+Z,o+1,o+Z+1,o+Z);}
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  const mt=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false,fog:false});if(NACHT)mt.color.setRGB(.13,.16,.25);
  mt.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFp=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vFp;float fh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{float rr=length(vFp.xz);vec2 q=vec2(atan(vFp.z,vFp.x)*1500.,vFp.y*2.2);float nah=1.-smoothstep(1350.,2150.,rr);q+=26.*vec2(fn(q*.009+7.),fn(q*.009+19.));float n=fn(q*.012)*.55+fn(q*.035)*.45,n2=fn(q*.012+vec2(.11,-.09))*.55+fn(q*.035+vec2(.3,-.25))*.45;
diffuseColor.rgb*=1.+(n-n2)*(.35+.45*nah);
${GKL==='wueste'?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.88,.83,.79),smoothstep(.35,.75,fn(vec2(q.x*.004,q.y*.09+fn(q*.01)*3.)))*(.3+.5*nah));':`float wn=fn(q*vec2(.0052,.0085)+3.)*.62+fn(q*.021)*.24+fn(q*.085)*.14,wm=smoothstep(.47,.515,wn)*(1.-smoothstep(${GKL==='steppe'?'60.,90.':'190.,270.'},vFp.y)),kr=fn(q*vec2(.17,.30));   // 25.12.: Waldstücke mit klarem Saum und Wiesen dazwischen statt Tarnmuster
diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.07*(fn(q*.007+31.)-.5)),diffuseColor.rgb*${GKL==='schnee'?'vec3(.70,.75,.80)':'vec3(.74,.81,.69)'}*(.86+.30*kr),wm*(.35+.65*nah));`}}`);};
  const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.userData.berge=1;scene.add(m);
})();

