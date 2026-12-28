/* PROBE „Bewegung“ (28.12.): gemeinsame Köpfe mit Haar und Bart für alle Bausätze – EIN Netz je Art für Köpfe, eines für Haar/Bart.
   Welcher Kopf, welche Frisur, welcher Bart und welche Farbe je Mann steht in Instanzmerkmalen; die Formen liegen in Daten-Texturen. */
const PK=(()=>{
let D=null,TEX=null,SKIN='',SKMAT='';
const dt=(a,w,h)=>{const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t;};
const rgba=(f,w,h)=>{const o=new Float32Array(w*h*4);for(let i=0;i<w*h;i++){o[i*4]=f[i*3];o[i*4+1]=f[i*3+1];o[i*4+2]=f[i*3+2];}return o;};
async function start(kern){
  SKIN=kern.match(/const SKIN=`([\s\S]*?)`;/)[1];SKMAT=kern.match(/const SKMAT=`([\s\S]*?)`;/)[1].replace(/\nif\(aVG<254\.5[^\n]*/,'');SKIN=SKIN.replace('attribute float aVG;','');
  D=await PM.json('figuren/probe_koepfe.json');const b=PM.b64,h=D.haar;
  const lade=n=>new Promise((ok,no)=>new THREE.TextureLoader().load('figuren/probe_koepfe_'+n+'.webp',t=>{t.flipY=false;t.anisotropy=4;t.needsUpdate=true;ok(t);},undefined,no));
  const F=(s,t)=>new t(b(s));
  D.P=F(D.pos,Float32Array);D.N=F(D.nrm,Float32Array);D.n=D.ton.length;
  const hn=h.nh*h.k*2,bn=h.nb*h.k*2,hs=h.stile.length,bs=h.bart.length;
  TEX={a:await lade('a'),m:await lade('m'),h:await lade('h'),
    kp:dt(rgba(D.P,D.nv,D.n),D.nv,D.n),kn:dt(rgba(D.N,D.nv,D.n),D.nv,D.n),
    /* Haar- und Barttafel: Zeile = Stil, Spalte = Ecke (Haar links, Bart rechts) */
    hp:null,hn:null,w:hn+bn,hz:Math.max(hs,bs)};
  const hp=F(h.hpos,Float32Array),hq=F(h.hnrm,Float32Array),bp=F(h.bpos,Float32Array),bq=F(h.bnrm,Float32Array),P=new Float32Array(TEX.w*TEX.hz*4),N=new Float32Array(TEX.w*TEX.hz*4);
  const ein=(Z,src,stile,n,ab)=>{for(let s=0;s<stile;s++)for(let v=0;v<n;v++){const o=(s*TEX.w+ab+v)*4,q=(s*n+v)*3;Z[o]=src[q];Z[o+1]=src[q+1];Z[o+2]=src[q+2];}};
  ein(P,hp,hs,hn,0);ein(P,bp,bs,bn,hn);ein(N,hq,hs,hn,0);ein(N,bq,bs,bn,hn);TEX.hp=dt(P,TEX.w,TEX.hz);TEX.hn=dt(N,TEX.w,TEX.hz);D.hn=hn;D.bn=bn;
}
const HOL=`uniform highp sampler2D tKp;uniform highp sampler2D tKn;uniform vec2 uKg;attribute vec4 aKopf;attribute vec3 aFarbe;
vec3 hol(sampler2D t,float x,float y,vec2 g){return texture2D(t,vec2((x+.5)/g.x,(y+.5)/g.y)).xyz;}`;
function netze(scene,anim,gr,zeit,cap){
  const b=PM.b64,h=D.haar,U={uTime:zeit,uAnimTex:anim,uTexSize:gr,tKp:{value:TEX.kp},tKn:{value:TEX.kn},uKg:{value:new THREE.Vector2(D.nv,D.n)},
    tHp:{value:TEX.hp},tHn:{value:TEX.hn},uHg:{value:new THREE.Vector2(TEX.w,TEX.hz)},uHn:{value:D.hn},tA:{value:TEX.a},tM:{value:TEX.m},tH:{value:TEX.h},uAugz:{value:D.augez}};
  const inst=g=>{for(const n of['aAnim','aAnimAlt','aLoop','aKopf'])g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aFarbe',new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage));return g;};
  const netz=(g,m,schatten)=>{const x=new THREE.InstancedMesh(inst(g),m,cap);x.frustumCulled=false;x.count=0;x.castShadow=schatten;x.receiveShadow=true;if(m.userData.depth)x.customDepthMaterial=m.userData.depth;x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(x);return x;};
  /* Kopf */
  const nv=D.nv,g=new THREE.BufferGeometry(),vid=new Float32Array(nv*2),si=new Uint8Array(b(D.si)),sw=new Uint8Array(b(D.sw));for(let i=0;i<nv;i++){vid[i*2]=i;}const au=new Uint8Array(b(D.auge));for(let i=0;i<nv;i++)vid[i*2+1]=au[i];
  g.setAttribute('position',new THREE.BufferAttribute(D.P.slice(0,nv*3),3));g.setAttribute('normal',new THREE.BufferAttribute(D.N.slice(0,nv*3),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b(D.uv)),2));g.setAttribute('aBone',new THREE.BufferAttribute(si,4));g.setAttribute('aWeight',new THREE.BufferAttribute(sw,4,true));
  g.setAttribute('aVid',new THREE.BufferAttribute(vid,2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b(D.idx)),1));
  const KV='vec3 kp=hol(tKp,aVid.x,aKopf.x,uKg);';
  const haupt=(vertex,frag,extra)=>{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.64,metalness:0},extra));m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);vertex(sh);frag(sh);};return m;};
  const tiefe=(vs,key)=>{const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+SKIN+HOL+'\nattribute vec2 aVid;').replace('#include <begin_vertex>',vs);};d.customProgramCacheKey=()=>key;return d;};
  const mk=haupt(sh=>{sh.vertexShader=sh.vertexShader
      .replace('#include <common>','#include <common>'+SKIN+HOL+'\nattribute vec2 aVid;varying vec2 vU2;varying vec4 vK;varying vec3 vF;varying float vAg;')
      .replace('#include <beginnormal_vertex>',SKMAT+'\nvec3 objectNormal=(skM*vec4(hol(tKn,aVid.x,aKopf.x,uKg),0.0)).xyz;')
      .replace('#include <begin_vertex>',KV+'vec3 transformed=(skM*vec4(kp,1.0)).xyz;vK=aKopf;vF=aFarbe;vAg=aVid.y;vU2=(vec2(mod(aKopf.x,4.0),floor(aKopf.x/4.0+.01))*vec2(256.0,341.0)+uv*vec2(256.0,341.0))/1024.0;');},
    sh=>{sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D tA;uniform sampler2D tM;varying vec2 vU2;varying vec4 vK;varying vec3 vF;varying float vAg;')
      .replace('#include <map_fragment>',`vec3 c=texture2D(tA,vU2).rgb,ms=texture2D(tM,vU2).rgb;vec3 f=pow(vF,vec3(1.0/2.2));
float br=ms.r*.95,ba=ms.g*(vK.z<.5?.36:(vK.z>1.5&&vK.z<3.5?.70:.40)),kh=ms.b*(vK.y<.5?.12:(vK.y>6.5&&vK.y<7.5?.18:.88));
c=mix(c,f*.55,br*(1.0-vAg));c=mix(c,f*.66,ba);c=mix(c,f*.62,kh);diffuseColor.rgb=pow(c,vec3(2.2));`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAg>.5?.25:roughness;')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=1.55*vec3(1.10,.98,.90);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.028,.014)*(1.0-vAg);');});
  mk.customProgramCacheKey=()=>'pkkopf';
  mk.userData.depth=tiefe(SKMAT+'\n'+KV+'vec3 transformed=(skM*vec4(kp,1.0)).xyz;','pkkopfd');
  const kopf=netz(g,mk,true);
  /* Haar und Bart */
  const hg=new THREE.BufferGeometry(),n=D.hn+D.bn,anker=new Uint16Array(b(h.anker)),av=new Float32Array(n),id=new Float32Array(n),kb=new Float32Array(n*4),gw=new Float32Array(n*4);
  for(let i=0;i<n;i++){av[i]=anker[i];id[i]=i;for(let k=0;k<4;k++){kb[i*4+k]=si[anker[i]*4+k];gw[i*4+k]=sw[anker[i]*4+k]/255;}}
  hg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));hg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
  hg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b(h.uv)),2));hg.setAttribute('aBone',new THREE.BufferAttribute(kb,4));hg.setAttribute('aWeight',new THREE.BufferAttribute(gw,4));
  hg.setAttribute('aVid',new THREE.BufferAttribute(av,1));hg.setAttribute('aHid',new THREE.BufferAttribute(id,1));
  hg.setIndex(new THREE.BufferAttribute(new Uint16Array(b(h.idx)),1));
  /* Karte = Stilvorlage + Unterschied des Ankerpunkts zwischen diesem Kopf und Kopf 0; unter dem Helmrand (aKopf.w) verschwindet das Haar */
  const HV=`float bart=step(uHn-.5,aHid),stil=mix(aKopf.y,aKopf.z,bart);vec3 d=hol(tKp,aVid,aKopf.x,uKg)-hol(tKp,aVid,0.0,uKg);
vec3 hp=hol(tHp,aHid,stil,uHg)+d;
if(aKopf.w>.5&&bart<.5){float lim=uAugz+.040-.052*smoothstep(-.03,.07,-hp.z);if(aKopf.w>1.5)lim=uAugz-.20;if(hp.y>lim){hp=vec3(0.0,uAugz,-.005);}}`;
  const mh=haupt(sh=>{sh.vertexShader=sh.vertexShader
      .replace('#include <common>','#include <common>'+SKIN+HOL+'\nuniform highp sampler2D tHp;uniform highp sampler2D tHn;uniform vec2 uHg;uniform float uHn;uniform float uAugz;attribute float aVid;attribute float aHid;varying vec2 vU2;varying vec3 vF;')
      .replace('#include <beginnormal_vertex>',SKMAT+'\nfloat bart0=step(uHn-.5,aHid);vec3 objectNormal=(skM*vec4(hol(tHn,aHid,mix(aKopf.y,aKopf.z,bart0),uHg),0.0)).xyz;')
      .replace('#include <begin_vertex>',HV+'vec3 transformed=(skM*vec4(hp,1.0)).xyz;vF=aFarbe;vU2=uv;');},
    sh=>{sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D tH;varying vec2 vU2;varying vec3 vF;')
      .replace('#include <map_fragment>','vec4 t4=texture2D(tH,vU2);diffuseColor.rgb=(vF+vec3(.004))*pow(.62+.80*t4.r,2.0)*1.05;diffuseColor.a=clamp((t4.a-.40)*1.0+.40+t4.a*.25,0.0,1.0);')
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=1.5;reflectedLight.directSpecular*=.45;reflectedLight.indirectSpecular*=.3;');},
    {side:THREE.DoubleSide,alphaTest:.34,roughness:.55});
  mh.alphaToCoverage=true;mh.customProgramCacheKey=()=>'pkhaar';
  const haar=netz(hg,mh,false);
  return{kopf,haar,tris:D.tris+h.nh*(h.k-1)*2+h.nb*(h.k-1)*2};
}
/* m.kopf = {k,stil,bart,helm,farbe:[linear rgb]} */
function zeichne(liste,maenner){
  for(const K of liste){K.kopf.count=0;K.haar.count=0;}
  for(const m of maenner){
    if(!m.kopf||!m.kit.koepfe)continue;const c=m.clip,a=m.alt||c,f=m.kopf;
    for(const me of[m.kit.koepfe.kopf,m.kit.koepfe.haar]){
      const i=me.count++,g=me.geometry.attributes,o=i*4;me.setMatrixAt(i,m.mat);
      let v=g.aAnim.array;v[o]=c.row;v[o+1]=c.len;v[o+2]=m.t0;v[o+3]=m.sp;
      v=g.aAnimAlt.array;v[o]=a.row;v[o+1]=a.len;v[o+2]=m.t0Alt;v[o+3]=m.spAlt;
      v=g.aLoop.array;v[o]=c.loop?1:0;v[o+1]=a.loop?1:0;v[o+2]=m.tb;v[o+3]=0;
      v=g.aKopf.array;v[o]=f.k;v[o+1]=f.stil;v[o+2]=f.bart;v[o+3]=f.helm;
      v=g.aFarbe.array;v[i*3]=f.farbe[0];v[i*3+1]=f.farbe[1];v[i*3+2]=f.farbe[2];
    }
  }
  for(const K of liste)for(const me of[K.kopf,K.haar]){me.visible=me.count>0;if(!me.count)continue;const g=me.geometry.attributes;
    for(const x of[g.aAnim,g.aAnimAlt,g.aLoop,g.aKopf,g.aFarbe,me.instanceMatrix]){x.updateRange.offset=0;x.updateRange.count=me.count*x.itemSize;x.needsUpdate=true;}}
}
return{start,netze,zeichne,get D(){return D;}};
})();
