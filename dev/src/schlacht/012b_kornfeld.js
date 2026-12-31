/* ====================================================================================================
   Kornfeld als stehender Bestand (29.12.): statt einzelner Karten eine geschlossene Fläche in Halmhöhe mit Ährenbild von oben,
   zum Feldrand hin läuft der Bestand schräg und ausgefranst auf den Boden aus (Moritz 29.12.: die Wand am Rand sah wie eine angehobene Platte aus),
   darauf die kleinen Büschel der Grasschichten (012). Ein Netz, ein Aufruf,
   höchstens KORN_DREI Dreiecke (wie vorher die Halmreihen). Wo Männer stehen, gehen oder kämpfen, liegt das Korn flacher (KTRIT). Nur Aussehen.
   ==================================================================================================== */
const KORN_H=.80,KORN_DREI=24000,KORNR={m:null,n:0,h:null};
/* Ähren von oben, selbst gezeichnet (keine Vorlage): R Helligkeit (128 = Feldfarbe), G Ähre; 3,5 m je Kachel, kachelbar */
const ahrenTex=(()=>{const D=KORN_DA?512:2,c=document.createElement('canvas');c.width=c.height=D;const g=c.getContext('2d'),r=mulberry(8123);g.lineCap='round';g.fillStyle='rgb(62,0,0)';g.fillRect(0,0,D,D);
  const linie=(x,y,x2,y2,w,v,a)=>{g.strokeStyle=`rgb(${v|0},${a},0)`;g.lineWidth=w;for(const ox of[-D,0,D])for(const oy of[-D,0,D]){if(Math.max(x,x2)+ox<-4||Math.min(x,x2)+ox>D+4||Math.max(y,y2)+oy<-4||Math.min(y,y2)+oy>D+4)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x2+ox,y2+oy);g.stroke();}};
  if(KORN_DA){
    for(let k=0;k<2600;k++){const x=r()*D,y=r()*D,a=r()*6.3,l=9+r()*16;linie(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,1.4,66+r()*52,0);}   // Halme und Blätter in der Tiefe
    for(let k=0;k<3400;k++){const x=r()*D,y=r()*D,a=(r()<.6?.5:r()*6.3)+(r()-.5)*1.3,ca=Math.cos(a),sa=Math.sin(a),l=8+r()*7,v=112+r()*84;
      linie(x+2.5,y+3,x+2.5+ca*l,y+3+sa*l,4.2,52,0);   // Schlagschatten der Ähre
      linie(x,y,x+ca*l,y+sa*l,3.6,v,255);linie(x+ca*2,y+sa*2-1,x+ca*(l-2),y+sa*(l-2)-1,1.3,v+40,255);
      for(let q=-1;q<=1;q++)linie(x+ca*l*.6,y+sa*l*.6,x+ca*(l+8)-sa*q*4,y+sa*(l+8)+ca*q*4,.8,v+22,200);}}   // Grannen
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,ANISO);return t;})();
(function(){
  if(!KORN_DA)return;const D=feldTex.image.data,S=splTex.image.data;
  const korn=(x,z)=>{const o=(Math.max(0,Math.min(SPZ-1,z|0))*SPX+Math.max(0,Math.min(SPX-1,x|0)))*4;return D[o+3]>170&&D[o]>=51&&D[o+2]<D[o]*.36?1:0;};
  const wert=(x0,z0)=>{const[x,z]=kwarp(x0,z0);if(Math.abs(x0)>HX-4||Math.abs(z0)>HZ-4)return 0;
    const fx=(x+HX)/(2*HX)*SPX-.5,fz=(z+HZ)/(2*HZ)*SPZ-.5,ix=Math.floor(fx),iz=Math.floor(fz),ux=fx-ix,uz=fz-iz;
    let v=(korn(ix,iz)*(1-ux)+korn(ix+1,iz)*ux)*(1-uz)+(korn(ix,iz+1)*(1-ux)+korn(ix+1,iz+1)*ux)*uz;if(v<=0)return 0;
    const o=(Math.min(SPZ-1,((z0+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x0+HX)/(2*HX)*SPX)|0))*4;if(S[o]>90)return 0;   // Wege und nackte Erde
    const z1=WG[0]+18*Math.sin(x0*.011+WG[1])+6*Math.sin(x0*.037+WG[1]),x2=WG[2]+16*Math.sin(z0*.016+WG[3])+5*Math.sin(z0*.05+WG[3]-1);
    if(Math.min(Math.abs(z0-z1),Math.abs(x0-x2))<2.2)return 0;
    if(FLU&&Math.abs(z0-flussZ(x0))<FLHW+3)return 0;
    return v*Math.min(1,Math.max(0,kpfad(x0,z0)-.4));};
  const glaetten=(V,w,h)=>{   // Kanten runden, Einzelfetzen und kleine Löcher entfernen
    const Q=V.slice();for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const o=j*w+i;V[o]=(Q[o]*4+(Q[o-1]+Q[o+1]+Q[o-w]+Q[o+w])*2+Q[o-w-1]+Q[o-w+1]+Q[o+w-1]+Q[o+w+1])/16;}
    const seen=new Uint8Array(V.length);
    for(let s=0;s<V.length;s++){if(seen[s])continue;const an=V[s]>0,L=[s];seen[s]=1;
      for(let k=0;k<L.length;k++){const o=L[k],i=o%w;for(const q of[i>0?o-1:-1,i<w-1?o+1:-1,o-w,o+w])if(q>=0&&q<V.length&&!seen[q]&&V[q]>0===an){seen[q]=1;L.push(q);}}
      if(L.length<(an?16:8))for(const o of L)V[o]=an?-.3:.3;}};
  const XR=Math.min(HX-4,FELD_X+90),ZR=Math.min(HZ-4,FELD_Z+90);
  let zelle=2.6,T;
  for(let versuch=0;versuch<9;versuch++,zelle*=1.13){
    const nx=Math.ceil(2*XR/zelle),nz=Math.ceil(2*ZR/zelle),V=new Float32Array((nx+1)*(nz+1));
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)V[j*(nx+1)+i]=wert(-XR+i*zelle,-ZR+j*zelle)-.5;
    glaetten(V,nx+1,nz+1);
    T=[];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const E=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],P=[];
      for(let k=0;k<4;k++){const a=E[k],b=E[(k+1)%4],va=V[a[1]*(nx+1)+a[0]],vb=V[b[1]*(nx+1)+b[0]];
        if(va>0){const o=a[1]*(nx+1)+a[0],w=nx+1;P.push([-XR+a[0]*zelle,-ZR+a[1]*zelle,0,V[o-1]>0&&V[o+1]>0&&V[o-w]>0&&V[o+w]>0?1:.72]);}
        if(va>0!==vb>0){const t=va/(va-vb);P.push([-XR+(a[0]+(b[0]-a[0])*t)*zelle,-ZR+(a[1]+(b[1]-a[1])*t)*zelle,va>0?1:2,0]);}}   // 1 Austritt, 2 Eintritt; vierter Wert: Höhe am Rand
      if(P.length<3)continue;
      for(let k=1;k<P.length-1;k++)T.push(P[0],P[k],P[k+1]);
      }
    if(T.length/3<=KORN_DREI)break;}
  if(!T.length)return;
  const n=T.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),K=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  const rand=(x)=>Math.min(1,Math.max(0,x/14));
  const punkt=(x,z,top,seite,u,nx,nz)=>{const s=(Math.min(SPZ-1,((z+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x+HX)/(2*HX)*SPX)|0))*4,[wx,wz]=kwarp(x,z),
      f=(Math.min(SPZ-1,Math.max(0,((wz+HZ)/(2*HZ)*SPZ)|0))*SPX+Math.min(SPX-1,Math.max(0,((wx+HX)/(2*HX)*SPX)|0)))*4,q=korn((wx+HX)/(2*HX)*SPX,(wz+HZ)/(2*HZ)*SPZ)?f:s,g=D[q]<51?[146,125,84]:[D[q],D[q+1],D[q+2]];
    pos.set([x,H(x,z),z],o*3);nor.set([nx*.7,.71,nz*.7],o*3);K.set([seite,u,top*rand(XR-Math.abs(x))*rand(ZR-Math.abs(z))],o*3);C.set([g[0]/255,g[1]/255,g[2]/255],o*3);if(!seite)nor.set([0,1,0],o*3);o++;};
  for(const p of T)punkt(p[0],p[1],p[3],0,0,0,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('aK',new THREE.BufferAttribute(K,3));g.setAttribute('aC',new THREE.BufferAttribute(C,3));
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaTest:.45});mat.alphaToCoverage=true;if(SONNE_AN)mat.defines={SONK_V:'0.0'};
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,GU,ULU,KORNU,{uAhr:{value:ahrenTex},uWT:UWT,uWind:{value:WIND},uKH:{value:KORN_H}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aK;attribute vec3 aC;uniform sampler2D uTrit;uniform vec2 uSplO;uniform vec2 uSplK;uniform vec2 uWind;uniform float uWT;uniform float uKH;\nvarying vec2 vW;varying vec3 vKC;varying vec4 vKS;\n')
      .replace('#include <begin_vertex>',`
vec2 wp=position.xz;
float tr=texture2D(uTrit,(wp-uSplO)*uSplK).r;
float voll=uKH*(1.+.09*sin(wp.x*.83+wp.y*.47)*sin(wp.y*1.13-wp.x*.29)+.05*sin(wp.x*.21+wp.y*.17));
float h=voll*(1.-.86*smoothstep(.04,.72,tr));
if(tr>.965)h=-.2;   // verbrannt: Aschefleck am Boden wird sichtbar
float ho=aK.x>.5?aK.z*(h+.24*step(.3,h)):aK.z*h;
float gust=sin(uWT*1.6+wp.x*.31+wp.y*.23)+.6*sin(uWT*2.7+wp.x*.77+wp.y*.59);
vec3 transformed=vec3(wp.x,position.y+ho-(aK.z<.5?.06:0.),wp.y);
transformed.xz+=uWind*(gust*.07+.05)*aK.z;
vW=wp;vKC=aC;vKS=vec4(aK.x,aK.y,aK.z,tr);`);
    sh.fragmentShader=sh.fragmentShader.split('gl_FrontFacing').join('true')
      .replace('#include <common>','#include <common>\nuniform sampler2D uKorn;uniform sampler2D uAhr;uniform vec2 uFR;uniform float uWT;varying vec2 vW;varying vec3 vKC;varying vec4 vKS;\n'+WSDECL+KTON+'const vec3 KTONG=vec3(.86,.83,.77);\n')
      .replace('#include <map_fragment>',`
vec2 w=vW;float dd=length(vec3(w.x,0.,w.y)-vec3(uKam.x,0.,uKam.z));
float fq=dot(w,uFR),fp=dot(w,vec2(-uFR.y,uFR.x));
vec3 bc=vKC*kton(w)*wsch(w,uWT)${WET==='regen'?'*.66':''};
float welle=sin(dot(w,vec2(.8,.6))*.34-uWT*1.7+texture2D(uCloud,w*.019).r*7.)*sin(dot(w,vec2(-.6,.8))*.12+texture2D(uCloud,w*.0061).g*6.);
{
  vec4 a=texture2D(uAhr,vec2(fq,fp)/3.5),b=texture2D(uAhr,vec2(fp,-fq)/8.9+vec2(.37,.61));
  float hell=mix(a.r,b.r,.3)*1.9+.06;
  float reihe=sin(fq*5.46+b.r*1.6);
  float fleck=texture2D(uCloud,w*.037).r+texture2D(uCloud,w.yx*.113).g-1.;   // ungleiche Reife, Lagerstellen
  hell=mix(.92,hell,1.+.35*(1.-smoothstep(10.,60.,dd)));
  bc*=hell*(1.+.19*reihe*(1.-smoothstep(110.,330.,dd)))*(1.+.26*welle)*(1.+.34*fleck)*mix(vec3(1.),vec3(1.16,1.03,.74),a.g);
  bc*=mix(.80,1.,smoothstep(10.,48.,dd));
  float nieder=smoothstep(.08,.48,vKS.w);
  if(nieder>0.){vec4 s=texture2D(uAhr,vec2(fq,fp)/5.3+b.rg*.11);bc=mix(bc,vKC*(.34+s.r*.76)*vec3(.82,.74,.64),nieder);}   // 30.12.: in Fahrtrichtung gestreckt ergab waagrechte Striche
  float saum=smoothstep(.0,.62,vKS.z),fr=texture2D(uAhr,vec2(fq*.9,fp*.31)).r*.55+texture2D(uCloud,w*.21).r*.45;   // Rand: einzelne Halme und Büschel, dahinter schließt sich der Bestand
  bc*=mix(.74,1.,saum);
  diffuseColor=vec4(bc*KTONG,smoothstep(-.10,.10,saum-fr*1.05+.12));
}`);
  };
  mat.customProgramCacheKey=()=>'kornfeld6'+WET;GMATS.push(mat);
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);KORNR.m=m;KORNR.n=n/3;
  KORNR.h=(x,z)=>wert(x,z)>.5&&!(KORNR.weg&&KORNR.weg(x,z));
  const B=KBEST.image.data,A=new Uint8Array(KTW*KTH);for(let j=0;j<KTH;j++)for(let i=0;i<KTW;i++)A[j*KTW+i]=wert((i+.5)/KTW*2*HX-HX,(j+.5)/KTH*2*HZ-HZ)>.6?1:0;
  /* 30.12.: zum Rand hin abgestuft (155 = Rand … 255 = innen): die Büschel werden dort niedriger, keine Kulissenkante */
  for(let j=0;j<KTH;j++)for(let i=0;i<KTW;i++){let s=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)s+=A[Math.max(0,Math.min(KTH-1,j+y))*KTW+Math.max(0,Math.min(KTW-1,i+x))];B[j*KTW+i]=A[j*KTW+i]?155+Math.round(100*Math.max(0,Math.min(1,(s/25-.45)*1.9))):0;}KBEST.needsUpdate=true;
  /* Lager und Feldwerke (011c): dort steht kein Korn. weg(x,z) wählt die Stellen, null stellt alles wieder her */
  const B0=B.slice(),idx=new THREE.BufferAttribute(new Uint32Array(n),1);
  KORNR.frei=weg=>{KORNR.weg=weg;const I=idx.array;let c=0;
    for(let k=0;k<n;k+=3){const x=(pos[k*3]+pos[k*3+3]+pos[k*3+6])/3,z=(pos[k*3+2]+pos[k*3+5]+pos[k*3+8])/3;if(weg&&weg(x,z))continue;I[c++]=k;I[c++]=k+1;I[c++]=k+2;}
    if(!g.index)g.setIndex(idx);idx.needsUpdate=true;g.setDrawRange(0,c);
    for(let j=0;j<KTH;j++)for(let i=0;i<KTW;i++){const o=j*KTW+i;B[o]=B0[o]&&!(weg&&weg((i+.5)/KTW*2*HX-HX,(j+.5)/KTH*2*HZ-HZ))?B0[o]:0;}KBEST.needsUpdate=true;};})();
