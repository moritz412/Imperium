/* Figuren v2: Netz, Texturen, Material (Three.js r128). Quelle ist der Schlachtkern dev/proto/schlacht_spiel.html; diese Kopie nutzt die Ansichtsseite. */
const F2=(()=>{
const SKIN=`
attribute vec4 aBone;attribute vec4 aWeight;attribute vec4 aAnim;attribute vec4 aAnimAlt;attribute vec3 aLoop;attribute float aVG;
uniform float uTime;uniform highp sampler2D uAnimTex;uniform vec2 uTexSize;
vec4 bTex(float bone,float row,float k){return texture2D(uAnimTex,vec2((bone*4.0+k+0.5)/uTexSize.x,(row+0.5)/uTexSize.y));}
mat4 bMat(float bone,float r0,float r1,float fr){
  return mat4(mix(bTex(bone,r0,0.0),bTex(bone,r1,0.0),fr),mix(bTex(bone,r0,1.0),bTex(bone,r1,1.0),fr),
              mix(bTex(bone,r0,2.0),bTex(bone,r1,2.0),fr),mix(bTex(bone,r0,3.0),bTex(bone,r1,3.0),fr));}
mat4 skinClip(vec4 an,float lp){
  float fLen=an.y;float fT=max(uTime-an.z,0.0)*an.w*30.0;float fA;float fB;
  if(lp>0.5){fT=mod(fT,fLen);fA=floor(fT);fB=mod(fA+1.0,fLen);}
  else{fT=an.w<0.0?max(fLen-1.0+fT,0.0):min(fT,fLen-1.0);fA=floor(fT);fB=min(fA+1.0,fLen-1.0);}
  float fF=fT-fA;float rowA=an.x+fA;float rowB=an.x+fB;
  mat4 sk=mat4(0.0);
  for(int i=0;i<4;i++){float w=aWeight[i];if(w>0.0){sk+=w*bMat(aBone[i],rowA,rowB,fF);}}
  return sk;}`;
const SKMAT=`mat4 skM=aAnim.x<-0.5?mat4(1.0):skinClip(aAnim,mod(aLoop.x,2.0));
float blN=clamp((uTime-aLoop.z)/0.2,0.0,1.0);
if(blN<1.0){mat4 skO=skinClip(aAnimAlt,aLoop.y);skM=skO+(skM-skO)*blN;}
if(aVG<254.5&&mod(floor(aVG/exp2(floor(aLoop.x*0.5))+0.001),2.0)<0.5)skM=mat4(0.0);`;
function bewegung(d,b64){   // b2_*.json -> Animations-Textur (4 Spalten je Knochen, three-Achsen) wie bisher
  const nb=d.bones.length,Q=new Int16Array(b64(d.q)),H=new Float32Array(b64(d.hip)),FR=d.frei?new Float32Array(b64(d.frei)):null,nf=FR?d.bones.filter(b=>b.p===-2).length:0,F=new Float32Array(d.h*nb*16),R=new Float32Array(nb*9),X=new Float32Array(nb*3),J=d.j;
  for(let f=0;f<d.h;f++)for(let i=0;i<nb;i++){
    const o=(f*nb+i)*4,x=Q[o]/32767,y=Q[o+1]/32767,z=Q[o+2]/32767,w=Q[o+3]/32767,r=i*9,p=d.bones[i].p,j=J[i];
    R[r]=1-2*(y*y+z*z);R[r+1]=2*(x*y-z*w);R[r+2]=2*(x*z+y*w);R[r+3]=2*(x*y+z*w);R[r+4]=1-2*(x*x+z*z);R[r+5]=2*(y*z-x*w);R[r+6]=2*(x*z-y*w);R[r+7]=2*(y*z+x*w);R[r+8]=1-2*(x*x+y*y);
    if(p===-2)for(let k=0;k<3;k++)X[i*3+k]=FR[(f*nf+i-nb+nf)*3+k];   // Zusatzknochen (Muskete, Sehne, Pfeil): eigene Lage je Bild
    else if(p<0)for(let k=0;k<3;k++)X[i*3+k]=H[f*3+k];
    else{const a=j[0]-J[p][0],b=j[1]-J[p][1],c=j[2]-J[p][2],s=p*9;for(let k=0;k<3;k++)X[i*3+k]=X[p*3+k]+R[s+k*3]*a+R[s+k*3+1]*b+R[s+k*3+2]*c;}
    const t=[0,1,2].map(k=>X[i*3+k]-R[r+k*3]*j[0]-R[r+k*3+1]*j[1]-R[r+k*3+2]*j[2]),e=(f*nb+i)*16;
    // Blender (x,y,z) -> three (x,z,-y): M'=C M C^T
    F[e]=R[r];F[e+1]=R[r+6];F[e+2]=-R[r+3];F[e+4]=R[r+2];F[e+5]=R[r+8];F[e+6]=-R[r+5];F[e+8]=-R[r+1];F[e+9]=-R[r+7];F[e+10]=R[r+4];F[e+12]=t[0];F[e+13]=t[2];F[e+14]=-t[1];F[e+15]=1;}
  return{w:nb*4,h:d.h,f:F};}
function geometrie(s,b64){
  const g=new THREE.BufferGeometry(),q=new Uint16Array(b64(s.pos)),p=new Float32Array(s.n*3),n3=new Int8Array(b64(s.nrm)),n4=new Int8Array(s.n*4);
  for(let i=0;i<s.n;i++)for(let k=0;k<3;k++){p[i*3+k]=q[i*3+k]/65535*s.sp[k]+s.lo[k];n4[i*4+k]=n3[i*3+k];}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n4,4,true));
  g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b64(s.uv)),2,true));
  g.setAttribute('aBone',new THREE.BufferAttribute(new Uint8Array(b64(s.si)),4));g.setAttribute('aWeight',new THREE.BufferAttribute(new Uint8Array(b64(s.sw)),4,true));
  {const v=s.vg?new Uint8Array(b64(s.vg)):new Uint8Array(s.n),w=new Float32Array(s.n);let m=0;for(let i=0;i<s.n;i++){w[i]=v[i]||255;if(w[i]<255)m|=v[i];}g.setAttribute('aVG',new THREE.BufferAttribute(w,1));g.userData.looks=m;}   // Looks je Ecke (24.12.)
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(s.idx)),1));g.userData.tris=s.tris;return g;}
const leer=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});   // reine Schattenwerfer: im Hauptbild ohne Fläche
leer.onBeforeCompile=sh=>{sh.vertexShader='void main(){gl_Position=vec4(2.0,2.0,2.0,1.0);}';sh.fragmentShader='void main(){gl_FragColor=vec4(0.0);}';};leer.customProgramCacheKey=()=>'f2leer';
function texturen(pfad,mass){
  const lade=k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{let q=i;if(mass&&mass<1&&k!=='r'){q=document.createElement('canvas');q.width=i.width*mass;q.height=i.height*mass;q.getContext('2d').drawImage(i,0,0,q.width,q.height);}const t=new THREE.Texture(q);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;ok(t);};i.onerror=()=>no(new Error(pfad+k));i.src=pfad+'_'+k+'.webp';});
  return Promise.all(['a','n','r'].map(lade)).then(([a,n,r])=>({a,n,r}));}
function material(o){   // o: {tex,anim,gr,zeit,pal,palN}
  const U={uTime:o.zeit,uAnimTex:o.anim,uTexSize:o.gr,uPal:o.pal,tA:{value:o.tex.a},tN:{value:o.tex.n},tR:{value:o.tex.r}};
  const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,metalness:0});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec2 vU2;varying vec3 vTon;varying vec3 vTon2;varying float vGr;attribute vec4 aTon;uniform vec3 uPal['+o.palN+'];'+SKIN)
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;\n'+SKMAT+'\nobjectNormal=(skM*vec4(objectNormal,0.0)).xyz;')
    .replace('#include <begin_vertex>',`vec3 transformed=(skM*vec4(position,1.0)).xyz;vU2=uv;
vTon=aTon.x>=0.0?uPal[int(aTon.x+0.5)]*aTon.z:vec3(.5);vTon2=aTon.y>=0.0?uPal[int(aTon.y+0.5)]*aTon.w:vec3(.5);vGr=fract(aTon.z*7.7+aTon.w*3.1);`)
    .replace('#include <color_vertex>','#ifdef USE_INSTANCING_COLOR\nvColor=instanceColor;\n#endif');
    sh.fragmentShader=sh.fragmentShader
    .replace('#include <common>','#include <common>\nuniform sampler2D tA;uniform sampler2D tN;uniform sampler2D tR;varying vec2 vU2;varying vec3 vTon;varying vec3 vTon2;varying float vGr;')
    .replace('#include <map_fragment>',`vec3 tn=texture2D(tN,vU2).rgb;vec3 tr=texture2D(tR,vU2).rgb;vec3 bc=pow(texture2D(tA,vU2).rgb,vec3(2.2));
float mk=tn.b;vec3 tf=mk>.75?vTon2:vTon;float gl=dot(bc,vec3(.3,.59,.11));tf=mix(vec3(dot(tf,vec3(.3,.59,.11))),tf,.86);
bc=mix(bc,tf*pow(mix(vec3(gl),bc,.25)*2.35,vec3(1.35)),smoothstep(.2,.4,mk));diffuseColor.rgb=bc*(.88+.24*vGr);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(tr.g,.12,1.0);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=tr.b;')
    .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(vU2),s1=dFdy(vU2);float sd=sign(s1.t*s0.s-s0.t*s1.s);
vec3 T=-(q0*s1.t-q1*s0.t)*sd,B=-(-q0*s1.s+q1*s0.s)*sd;vec2 mn=tn.xy*2.0-1.0;float mz=sqrt(max(1.0-dot(mn,mn),.04));float lt=dot(T,T),lb=dot(B,B);
if(lt>1e-20&&lb>1e-20)normal=normalize(T*inversesqrt(lt)*mn.x+B*inversesqrt(lb)*mn.y+normal*mz);}`)
    .replace('#include <aomap_fragment>',`float ao=tr.r;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(.55,1.0,ao);reflectedLight.directSpecular*=ao;
{vec3 V=normalize(vViewPosition);vec3 rw=inverseTransformDirection(reflect(-V,normal),viewMatrix);float h=rw.y;vec3 sky=mix(vec3(.62,.66,.70),vec3(.30,.42,.62),clamp(h*1.3,0.,1.));vec3 env=mix(vec3(.16,.14,.09),sky,smoothstep(-.18-.4*roughnessFactor,.12+.4*roughnessFactor,h));
float nv=clamp(dot(normal,V),0.,1.);vec3 F0=material.specularColor;vec3 F=F0+(max(vec3(1.0-roughnessFactor),F0)-F0)*pow(1.0-nv,5.0);reflectedLight.indirectSpecular+=env*F*ao*ao*mix(1.0,.55,roughnessFactor);}`);
  };
  m.customProgramCacheKey=()=>'f2a'+o.palN;m.userData.U=U;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+SKIN).replace('#include <begin_vertex>',SKMAT+'\nvec3 transformed=(skM*vec4(position,1.0)).xyz;');};
  d.customProgramCacheKey=()=>'f2d';m.userData.depth=d;return m;}
return{leer,bewegung,geometrie,texturen,material};})();
