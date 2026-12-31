/* ====================================================================================================
   1  FIGURENMOTOR  (GPU-Skinning aus Animations-Textur, wie dev/proto/schlacht_figuren.html)
   ==================================================================================================== */
const renderer=OPT.renderer||new THREE.WebGLRenderer({canvas:OPT.canvas||document.getElementById('cv'),antialias:true,powerPreference:'high-performance'});
const R0=OPT.renderer?{enc:renderer.outputEncoding,tm:renderer.toneMapping,ex:renderer.toneMappingExposure,sh:renderer.shadowMap.enabled,st:renderer.shadowMap.type}:null;   // Zustand des Kampagnen-Renderers, wird beim Abbau zurückgesetzt
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
const LICHT_ALT=(()=>{try{return OPT.licht==='alt'||new URLSearchParams(location.search).get('licht')==='alt';}catch(e){return false;}})();   // 27.12.: ?licht=alt zeigt Licht, Farbstimmung, Schattenfilter und Tiefe wie vor dem Lichtpaket (Vergleich)
const SONNE_AN=!LICHT_ALT&&renderer.capabilities.isWebGL2&&(()=>{try{return OPT.sonnenkarte!=='alt'&&new URLSearchParams(location.search).get('sonnenkarte')!=='alt';}catch(e){return true;}})();   // 27.12.: Sonnenkarte (Schatten und Himmelslicht über das ganze Feld, einmal je Schlacht); ?sonnenkarte=alt zeigt den Stand davor
if(R0)R0.gf=renderer.gammaFactor;
/* Bild und Licht (29.12.): BILD_NEU schaltet das neue Licht (nicht bei „niedrig“; ?licht=v486 zeigt den Stand davor). Einzeln abschaltbar: ?hdr=0 ?ao=0 ?wolken=0 ?dunst=0 ?farbe=0 ?himmel=0 ?eck=0 ?schleier=0, Farbstimmung ?look=1|2|3 */
const BQ=(()=>{try{return new URLSearchParams(location.search);}catch(e){return new URLSearchParams('');}})();
const BILD_STUFE=(()=>{try{return OPT.grafik||BQ.get('g')||localStorage.getItem('schlachtGrafik')||'';}catch(e){return'';}})();
const STARR=KNAPP&&!HANDY;   // iPad: Schärfe und Nachbild bleiben im Kampf, wie sie sind (Umschalten legt alle Bildpuffer neu an, kurz liegen beide im Speicher)
renderer.setPixelRatio(Math.min(BILD_STUFE==='niedrig'?1:!KNAPP?2:BILD_STUFE==='mittel'?1.5:1.75,window.devicePixelRatio||1));   // gleich in der Schärfe der Stufe laden: vorher lag während des Ladens ein Bildschirmpuffer in voller Dichte im Speicher
const BILD_NEU=!LICHT_ALT&&renderer.capabilities.isWebGL2&&BQ.get('licht')!=='v486'&&OPT.licht!=='v486'&&BILD_STUFE!=='niedrig',bildAn=k=>BILD_NEU&&BQ.get(k)!=='0';
const FERN_NEU=bildAn('truppen')&&bildAn('fern');   // 30.12.: Körper statt Farbflächen aus Spielhöhe; ?fern=0 zeigt den Stand davor
if(bildAn('schleier'))WURZ.classList.add('hell');else WURZ.classList.remove('hell');
renderer.shadowMap.enabled=false;
const scene=new THREE.Scene();      // Nebel und Himmel: siehe Abschnitt 2
const camera=new THREE.PerspectiveCamera(45,1,.5,3200);
/* Farbstimmung (22.12.): erwachsener, rauer Look für Karte und Schlacht – gedeckte Farben (Grün am stärksten), mehr Kontrast, kühle Schatten, warme Lichter.
   Eine Funktion am Ende aller eingebauten Materialien (Three.js-Baustein encodings_fragment), keine zusätzliche Bildnachbearbeitung. */
const STIMMUNG='vec3 stimmung(vec3 g){float l=dot(g,vec3(.299,.587,.114));float gr=max(0.,g.g-max(g.r,g.b)),ge=max(0.,min(g.r,g.g)-g.b);g=mix(vec3(l),g,clamp(.88-gr*1.5-ge*.42-max(0.,g.r-max(g.g,g.b))*.62,.3,1.));l=dot(g,vec3(.299,.587,.114));g*=mix(vec3(.93,.98,1.07),vec3(1.035,1.,.945),smoothstep(.12,.72,l));g=min(g,vec3(1.));g=mix(g,g*g*(3.-2.*g),.34);return clamp(g*.985,0.,1.);}\n';
if(!THREE.ShaderChunk._stimmung){THREE.ShaderChunk._stimmung=1;THREE.ShaderChunk.common=THREE.ShaderChunk.common+'\n'+STIMMUNG;THREE.ShaderChunk.encodings_fragment=THREE.ShaderChunk.encodings_fragment+'\ngl_FragColor.rgb=stimmung(gl_FragColor.rgb);';}
const COM0=THREE.ShaderChunk._com0||(THREE.ShaderChunk._com0=THREE.ShaderChunk.common),SCH0=THREE.ShaderChunk._sch0||(THREE.ShaderChunk._sch0=THREE.ShaderChunk.shadowmap_pars_fragment);   // Urfassungen: Farbstimmung und Schattenfilter werden je Schlacht eingesetzt und beim Abbau zurückgesetzt (wie der Nebel)
const hemi=new THREE.HemisphereLight(0xa9c4f2,0x6a5f3a,.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe7c4,2.2);scene.add(sun);scene.add(sun.target);
sun.shadow.camera.near=10;sun.shadow.camera.far=700;sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;

const UPAL={value:[]};   // Farbpalette der Völker (aus KFARB, beim Start gefüllt)
/* ---- Figuren v2 (Dez. 2026): eigene Figuren aus dev/pc/figur2 (3 Stufen, Farb-/Normal-/Materialtextur, gemeinsame Bewegungen je Kampfart) ---- */
const F2=(()=>{
const SKIN=`
attribute vec4 aBone;attribute vec4 aWeight;attribute vec4 aAnim;attribute vec4 aAnimAlt;attribute vec4 aLoop;attribute vec4 aVG;
uniform float uTime;uniform highp sampler2D uAnimTex;uniform vec2 uTexSize;uniform float uZeile;uniform float uLooks;uniform float uDuenn;attribute vec4 aTon;
vec4 bTex(float bone,float row,float k){return texture2D(uAnimTex,vec2((bone*3.0+k+0.5)/uTexSize.x,(row+0.5)/uTexSize.y));}
mat4 bMat(float bone,float r0,float r1,float fr){
  vec4 a=mix(bTex(bone,r0,0.0),bTex(bone,r1,0.0),fr),b=mix(bTex(bone,r0,1.0),bTex(bone,r1,1.0),fr),c=mix(bTex(bone,r0,2.0),bTex(bone,r1,2.0),fr);
  return mat4(a.x,b.x,c.x,0.0,a.y,b.y,c.y,0.0,a.z,b.z,c.z,0.0,a.w,b.w,c.w,1.0);}   // drei Zeilen je Knochen, die vierte ist immer 0 0 0 1
mat4 skinClip(vec4 an,float lp){
  float fLen=an.y;float fT=max(uTime-an.z,0.0)*an.w*30.0;float fA;float fB;
  if(lp>0.5){fT=mod(fT,fLen);fA=floor(fT);fB=mod(fA+1.0,fLen);}
  else{fT=an.w<0.0?max(fLen-1.0+fT,0.0):min(fT,fLen-1.0);fA=floor(fT);fB=min(fA+1.0,fLen-1.0);}
  float fF=fT-fA;float rowA=an.x+fA;float rowB=an.x+fB;
  mat4 sk=mat4(0.0);
  for(int i=0;i<4;i++){float w=aWeight[i];if(w>0.0){sk+=w*bMat(aBone[i],rowA,rowB,fF);}}
  return sk;}`;
/* 28.12. Einwohner: uZeile = eigene Haltung je Kit (Bloecke in b2_zivil), uLooks = Kopf aus der Zufallszahl der Person (aTon) statt aus aLoop */
const SKMAT=`vec4 zv=vec4(uZeile,0.0,0.0,0.0);float lk=uLooks>0.5?floor(fract(aTon.z*17.31+aTon.w*5.17)*4.0):floor(aLoop.x*0.5);
mat4 skM=aAnim.x<-0.5?mat4(1.0):skinClip(aAnim+zv,mod(aLoop.x,2.0));
float blN=clamp((uTime-aLoop.z)/0.2,0.0,1.0);
if(blN<1.0){mat4 skO=skinClip(aAnimAlt+zv,mod(aLoop.y,2.0));skM=skO+(skM-skO)*blN;}
if(aVG.x<254.5&&mod(floor(aVG.x/exp2(lk)+0.001),2.0)<0.5)skM=mat4(0.0);`;
/* 28.12.: Elefantenführer (aLoop.y+2) spreizen die Beine um den breiten Hals, sonst verschwinden sie im Tier. Knochen 2–5 und 27–30 = Beine */
/* 29.12. Mimik: Gewichte je Ecke in aVG (y Kiefer, z Oberlid, w Braue; nur nahe Stufe), Ausdruck je Mann in aLoop.y (+8 je Stufe): 0 ruhig, 1 angespannt, 2 schreit, 3 tot, 4 redet.
   Ruhelage: x quer, y Höhe, z nach vorn. Kiefer dreht um das Gelenk vor dem Ohr, das Lid gleitet über den Augapfel. */
const MIMIK=`if(aVG.y+aVG.z+aVG.w>0.5){float mi=floor(aLoop.y/8.0+0.01),se=fract(aTon.z*53.7+aTon.w*19.3+aAnim.z*0.0),ti=uTime+se*40.0;
float bl=ti*(.19+.10*se);bl=fract(bl);bl=smoothstep(0.0,.014,bl)*(1.0-smoothstep(.022,.050,bl));   // Blinzeln alle drei bis fünf Sekunden
float ru=fract(ti*(.42+.16*se)),sc=smoothstep(.0,.07,ru)*(1.0-smoothstep(.40,.62,ru));   // Schrei in Stößen
float ki=mi<.5?.012*sin(ti*.9):mi<1.5?.05+.05*sin(ti*3.1+se*6.0):mi<2.5?.10+.62*sc:mi<3.5?.26:.02+.16*max(0.0,sin(ti*11.0)*sin(ti*3.7+1.0)),li=mi<.5?bl:mi<1.5?max(bl,.16):mi<2.5?max(bl*(1.0-sc),.05+.10*sc):mi<3.5?.72:bl,br=mi<.5?0.0:mi<1.5?.75:mi<2.5?1.0:mi<3.5?0.0:.25*sin(ti*1.7);
vec3 mg=aVG.yzw/255.0;float wi=ki*.36*mg.x;vec2 ge=vec2(1.585,.028),d0=rp.yz-ge;rp.yz=ge+vec2(d0.x*cos(wi)-d0.y*sin(wi),d0.x*sin(wi)+d0.y*cos(wi));
rp.y-=li*mg.y*.0105+br*mg.z*.0042;rp.z+=li*mg.y*.0016+br*mg.z*.0010;rp.x-=sign(rp.x)*br*mg.z*.0018;}`;
const SPREIZ=`if(mod(aLoop.y,8.0)>1.5){float bw=0.0;for(int i=0;i<4;i++){float b=aBone[i];if((b>1.5&&b<5.5)||(b>26.5&&b<30.5))bw+=aWeight[i];}transformed.x+=sign(position.x)*bw*.27*clamp((.99-transformed.y)/.34,0.0,1.0);}
if(uLooks>0.5&&aLoop.x>2.0){float hw=0.0;for(int i=0;i<4;i++){if(aBone[i]<0.5)hw+=aWeight[i];}   // 29.12. Einwohner unterwegs: der Rock schwingt verzögert nach (nur Stoff hängt am Becken)
float rk=smoothstep(0.0,0.5,hw)*smoothstep(1.0,0.45,position.y),ph=6.2832*fract(max(uTime-aAnim.z,0.0)*aAnim.w*30.0/aAnim.y)*2.0;transformed.z+=rk*.045*sin(ph-1.4);transformed.x+=rk*.022*sin(ph*.5-1.0);}
if(aLoop.w>0.5){float sx=mod(aLoop.w,256.0)/200.0-0.635,sz=floor(aLoop.w/256.0)/200.0-0.635,hh=max(transformed.y-0.45,0.0);transformed.x+=sx*hh;transformed.z+=sz*hh;transformed.y-=length(vec2(sx,sz))*0.15*clamp(transformed.y,0.0,1.0);}`;   // Treffer (aLoop.w): Oberkörper gibt nach, die Unterschenkel bleiben stehen

const DUENN_AN=BQ.get('duenn')!=='0',UDUENN={value:0};   // halbe Mindestbreite je Meter Entfernung, je Bild gesetzt (025z)
/* iPad und Handy: Nach dem Hochladen wird die Kopie im Hauptspeicher frei (nach einem Grafikverlust wird die Seite ohnehin neu geladen) */
function loslassen(t){if(KNAPP)t.onUpdate=()=>{const b=t.image;t.onUpdate=null;if(b&&b.getContext)b.width=b.height=0;t.image={width:1,height:1,depth:1};};return t;}
let BLOCK=0;const GEW={value:null},WERK={value:null};   // Zeilen je Haltungsblock (b2_zivil); Webstruktur fuer Stoff in der Naehe (pc/figur2/gewebe.py, Vorlage KI-erzeugt mit Gemini)
/* Bewegungstextur; „niedrig“ in halber Genauigkeit (halber Speicher, höchstens rund 1 mm Abweichung), „mittel“ und „hoch“ unverändert genau */
function bewegungsTextur(A){const halb=BILD_STUFE==='niedrig';let D=A.f;
  if(halb){const I=new Int32Array(D.buffer,D.byteOffset,D.length);D=new Uint16Array(I.length);for(let i=0;i<I.length;i++){const x=I[i],e=(x>>>23&255)-112;D[i]=x>>>16&32768|(e<=0?0:Math.min(31743,(e<<10|x>>>13&1023)+(x>>>12&1)));}}
  const t=new THREE.DataTexture(D,A.w,A.h,THREE.RGBAFormat,halb?THREE.HalfFloatType:THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;return loslassen(t);}
function bewegung(d,b64){if(d.block)BLOCK=d.block;   // b2_*.json -> Animations-Textur (3 Zeilen je Knochen, three-Achsen) wie bisher
  const nb=d.bones.length,Q=new Int16Array(b64(d.q)),H=new Float32Array(b64(d.hip)),FR=d.frei?new Float32Array(b64(d.frei)):null,nf=FR?d.bones.filter(b=>b.p===-2).length:0,F=new Float32Array(d.h*nb*12),R=new Float32Array(nb*9),X=new Float32Array(nb*3),J=d.j;
  for(let f=0;f<d.h;f++)for(let i=0;i<nb;i++){
    const o=(f*nb+i)*4,x=Q[o]/32767,y=Q[o+1]/32767,z=Q[o+2]/32767,w=Q[o+3]/32767,r=i*9,p=d.bones[i].p,j=J[i];
    R[r]=1-2*(y*y+z*z);R[r+1]=2*(x*y-z*w);R[r+2]=2*(x*z+y*w);R[r+3]=2*(x*y+z*w);R[r+4]=1-2*(x*x+z*z);R[r+5]=2*(y*z-x*w);R[r+6]=2*(x*z-y*w);R[r+7]=2*(y*z+x*w);R[r+8]=1-2*(x*x+y*y);
    if(p===-2)for(let k=0;k<3;k++)X[i*3+k]=FR[(f*nf+i-nb+nf)*3+k];   // Zusatzknochen (Muskete, Sehne, Pfeil): eigene Lage je Bild
    else if(p<0)for(let k=0;k<3;k++)X[i*3+k]=H[f*3+k];
    else{const a=j[0]-J[p][0],b=j[1]-J[p][1],c=j[2]-J[p][2],s=p*9;for(let k=0;k<3;k++)X[i*3+k]=X[p*3+k]+R[s+k*3]*a+R[s+k*3+1]*b+R[s+k*3+2]*c;}
    const t=[0,1,2].map(k=>X[i*3+k]-R[r+k*3]*j[0]-R[r+k*3+1]*j[1]-R[r+k*3+2]*j[2]),e=(f*nb+i)*12;
    // Blender (x,y,z) -> three (x,z,-y): M'=C M C^T
    F[e]=R[r];F[e+1]=R[r+2];F[e+2]=-R[r+1];F[e+3]=t[0];F[e+4]=R[r+6];F[e+5]=R[r+8];F[e+6]=-R[r+7];F[e+7]=t[2];F[e+8]=-R[r+3];F[e+9]=-R[r+5];F[e+10]=R[r+4];F[e+11]=-t[1];}
  return{w:nb*3,h:d.h,f:F};}
function geometrie(s,b64,schatten,von){
  if(s.billig&&grafikName==='niedrig')s=s.billig;   // Stufe niedrig: Nahfigur mit den alten Kosten
  const g=new THREE.BufferGeometry(),q=new Uint16Array(b64(s.pos)),p=new Float32Array(s.n*3),n3=new Int8Array(b64(s.nrm)),n4=new Int8Array(s.n*4);
  for(let i=0;i<s.n;i++)for(let k=0;k<3;k++){p[i*3+k]=q[i*3+k]/65535*s.sp[k]+s.lo[k];n4[i*4+k]=n3[i*3+k];}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n4,4,true));
    const si=new Uint8Array(b64(s.si)),sw=new Uint8Array(b64(s.sw)),I=new Uint16Array(b64(s.idx)),uv=new Uint16Array(b64(s.uv));if(von&&BQ.get('fern')!=='0')erbe(s,von,b64,p,I,n4);if(DUENN_AN&&!schatten)g.userData.duenn=duenn(s,p,I,n4,uv,si,sw);
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('aBone',new THREE.BufferAttribute(si,4));g.setAttribute('aWeight',new THREE.BufferAttribute(sw,4,true));
  {const v=s.vg?new Uint8Array(b64(s.vg)):new Uint8Array(s.n),mi=s.mk?new Uint8Array(b64(s.mk)):null,w=new Uint8Array(s.n*4);let m=0;for(let i=0;i<s.n;i++){w[i*4]=v[i]||255;if(w[i*4]<255)m|=v[i];if(mi)for(let k=0;k<3;k++)w[i*4+1+k]=mi[i*3+k];}g.setAttribute('aVG',new THREE.BufferAttribute(w,4));g.userData.looks=m;}   // Looks je Ecke (24.12.)
  g.setIndex(new THREE.BufferAttribute(I,1));g.userData.tris=s.tris;return g;}
/* Normalen der gröberen Stufen (30.12.): Beim Verkleinern (figur2/backen2.py, dez) wurden Vorder- und Rückseite dünner Teile am Rand verschweißt und die Normalen daraus gemittelt:
   Ab 20 m Entfernung zeigten auf Schilden, Röcken und Helmrändern viele Ecken nach hinten – Streifen, Flecken, flache Farbe. Hier erbt jede Ecke die Normale der feinen Stufe
   an derselben Texturstelle. Einmal beim Laden, gleiche Dreiecke, kein Speicher. */
function erbe(s,von,b64,P,I,n4){
  const u=new Uint16Array(b64(s.uv)),U=new Uint16Array(b64(von.uv)),N3=new Int8Array(b64(von.nrm)),G=128,K=new Int32Array(G*G).fill(-1),X=new Int32Array(von.n),A=new Float32Array(s.n*3);
  for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;
    for(const o of[a,b,c]){A[o]+=x;A[o+1]+=y;A[o+2]+=z;}}   // Seite, zu der die Ecke gehört (Ecken sind an den Nähten der Textur getrennt)
  for(let i=0;i<von.n;i++){const c=(U[i*2+1]>>9)*G+(U[i*2]>>9);X[i]=K[c];K[c]=i;}
  for(let i=0;i<s.n;i++){const x=u[i*2],y=u[i*2+1],a=x>>9,b=y>>9,o=i*4,l=Math.hypot(A[i*3],A[i*3+1],A[i*3+2])||1,ax=A[i*3]/l,ay=A[i*3+1]/l,az=A[i*3+2]/l;let g=-1,d=1600*1600;
    for(let q=Math.max(0,b-3);q<=Math.min(G-1,b+3);q++)for(let p=Math.max(0,a-3);p<=Math.min(G-1,a+3);p++)for(let j=K[q*G+p];j>=0;j=X[j]){const e=(U[j*2]-x)**2+(U[j*2+1]-y)**2;if(e<d&&N3[j*3]*ax+N3[j*3+1]*ay+N3[j*3+2]*az>82){d=e;g=j*3;}}
    if(g>=0){n4[o]=N3[g];n4[o+1]=N3[g+1];n4[o+2]=N3[g+2];}else{n4[o]=Math.round(ax*127);n4[o+1]=Math.round(ay*127);n4[o+2]=Math.round(az*127);}}}
/* Dünne Teile (30.12.): Speerschaft, Klinge, Bogen und Gewehrlauf sind aus Spielhöhe schmaler als ein Bildpunkt und zerfielen auf dem iPad (dort keine Mehrfachproben) in Striche;
   in der mittleren und fernen Stufe waren Schäfte zudem nur ein flaches Blatt aus zwei Dreiecken und von der Kante gesehen gar nicht da.
   Hier einmal beim Laden gesucht: lange, schmale Stücke, die starr an einem Knochen hängen. Kennung in den freien Knochenplätzen (Gewicht 0), kein neues Attribut, kein Speicher:
   Platz 4 = 255 mindestens gut ein Bildpunkt breit (Halbmesser in mm in Platz 3) · 254 Schaft als Band, das sich zur Kamera dreht (Seite in Platz 2, Achse in der Normale). */
function duenn(s,P,I,Nr,uv,si,sw){
  const n=s.n,ix=new Map(),W=new Int32Array(n).fill(-1),V=[],Ec=[];
  for(let i=0;i<n;i++)if(sw[i*4]===255){const k=P[i*3]+'_'+P[i*3+1]+'_'+P[i*3+2];let j=ix.get(k);if(j===undefined){j=V.length;ix.set(k,j);V.push(i);Ec.push([]);}W[i]=j;Ec[j].push(i);}
  const m=V.length,E=new Int32Array(m);for(let i=0;i<m;i++)E[i]=i;const f=i=>{while(E[i]!==i)i=E[i]=E[E[i]];return i;};
  for(let t=0;t<I.length;t+=3){const a=W[I[t]],b=W[I[t+1]],c=W[I[t+2]];if(a>=0&&b>=0)E[f(a)]=f(b);if(b>=0&&c>=0)E[f(b)]=f(c);}
  const T=new Map(),D=new Map();for(let i=0;i<m;i++){const r=f(i);let l=T.get(r);if(!l)T.set(r,l=[]);l.push(i);}
  for(let t=0;t<I.length;t+=3){const a=W[I[t]];if(a>=0&&W[I[t+1]]>=0&&W[I[t+2]]>=0){const r=f(a);let l=D.get(r);if(!l)D.set(r,l=[]);l.push(t);}}
  const p=(i,k)=>P[V[i]*3+k];let z=0;
  for(const [r,l] of T){const dr=D.get(r);if(!dr||l.length<3||l.length>400)continue;
    let a=l[0],b=a,d=0;for(let q=0;q<3;q++){d=-1;let c=b;for(const i of l){const e=(p(i,0)-p(a,0))**2+(p(i,1)-p(a,1))**2+(p(i,2)-p(a,2))**2;if(e>d){d=e;c=i;}}b=a;a=c;}   // die zwei entferntesten Ecken = Achse
    const L=Math.sqrt(d);if(L<.40)continue;
    const A=[0,1,2].map(k=>(p(a,k)-p(b,k))/L),la=i=>(p(i,0)-p(b,0))*A[0]+(p(i,1)-p(b,1))*A[1]+(p(i,2)-p(b,2))*A[2],F=14,Z=new Float32Array(F*4),fach=i=>Math.min(F-1,Math.max(0,la(i)/L*F|0));
    for(const i of l){const o=fach(i)*4;for(let k=0;k<3;k++)Z[o+k]+=p(i,k);Z[o+3]++;}
    const H=l.map(i=>{const o=fach(i)*4,v=[0,1,2].map(k=>p(i,k)-Z[o+k]/Z[o+3]),h=v[0]*A[0]+v[1]*A[1]+v[2]*A[2];return Math.sqrt(Math.max(0,v[0]*v[0]+v[1]*v[1]+v[2]*v[2]-h*h));}),S=H.slice().sort((x,y)=>x-y),br=S[S.length*.7|0];
    if(br>=.036)continue;
    if(dr.length<=5&&L>.7&&br<.022){   // zum Blatt verkümmerter Schaft -> Band mit vier Ecken
      const e=[I[dr[0]],I[dr[0]+1],I[dr[0]+2]].sort((x,y)=>la(W[x])-la(W[y])),u=e[0],o=e[2],Q=[...new Set(l.flatMap(i=>Ec[i]))];if(la(W[o])-la(W[u])>L*.6&&Q.length>=4){
        const me=g=>{const x=l.filter(i=>g?la(i)>L*.6:la(i)<L*.4);return[0,1,2].map(k=>x.reduce((c,i)=>c+p(i,k),0)/x.length);},mu=me(0),mo=me(1),uu=[uv[u*2],uv[u*2+1]],uo=[uv[o*2],uv[o*2+1]],hb=Math.max(10,Math.round(br*1000));
        for(let k=0;k<4;k++){const i=Q[k],oben=k>1,q=oben?mo:mu,t=oben?uo:uu;for(let c=0;c<3;c++){P[i*3+c]=q[c];Nr[i*4+c]=Math.round(A[c]*127);}uv[i*2]=t[0];uv[i*2+1]=t[1];si[i*4+1]=k===1||k===2?1:0;si[i*4+2]=hb;si[i*4+3]=254;}
        dr.forEach((t,k)=>{const w=k===0?[0,1,2]:k===1?[0,2,3]:[0,0,0];for(let c=0;c<3;c++)I[t+c]=Q[w[c]];});if(dr.length>1){z+=4;continue;}}}
    l.forEach((i,k)=>{if(H[k]<.05)for(const e of Ec[i]){si[e*4+2]=Math.round(H[k]*1000);si[e*4+3]=255;z++;}});}
  return z;}
const DUENN=`vec3 dP=vec3(0.0);if(aBone.w>253.5&&aWeight.x>.99){vec3 lp=(skM*vec4(position,1.0)).xyz,wo=(modelMatrix*instanceMatrix*vec4(lp,1.0)).xyz,bl=cameraPosition-wo;float soll=min(uDuenn*length(bl),.075),hm=aBone.z*.001;
if(aBone.w>254.5)dP=objectNormal*max(soll-hm,0.0);
else{vec3 bi=normalize(bl*mat3(instanceMatrix)),qu=cross(objectNormal,bi);float ql=length(qu);qu=ql>.02?qu/ql:vec3(1.0,0.0,0.0);float se=aBone.y*2.0-1.0;dP=qu*se*max(soll,hm);objectNormal=normalize(cross(qu,objectNormal)+qu*se*.8);}}`;
const leer=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});   // reine Schattenwerfer: im Hauptbild ohne Fläche
leer.onBeforeCompile=sh=>{sh.vertexShader='void main(){gl_Position=vec4(2.0,2.0,2.0,1.0);}';sh.fragmentShader='void main(){gl_FragColor=vec4(0.0);}';};leer.customProgramCacheKey=()=>'f2leer';
/* Ruestungsrelief (28.12.): kleine gerechnete Muster nur in der nahen Stufe – keine Textur. Kennung je Kit (RUE): 1 Kette, 2 Schuppen, 3 Lamellen/Lack, 4 Platte, 0 ohne;
   dazu fuer alle: Leder mit Narben, Metall mit Treibspuren, staerkere gebackene Kanten und Nieten. Muster liegen in Ruhelage (wie beim Backen: u = atan(x,z)*0,165, v = Hoehe)
   und blenden aus, sobald eine Masche unter gut drei Bildpunkte faellt (kein Flimmern). */
const RUE_GLSL=`{vec3 dx=dFdx(vRu),dy=dFdy(vRu);float px=max(length(dx),length(dy)),nah=(1.0-smoothstep(.0045,.009,px))*(1.0-smoothstep(9.0,11.5,length(vViewPosition)));
if(nah>0.0){gRel=nah;vec3 rp=vRu;float ax=abs(rp.x),met=smoothstep(.18,.42,tr.b),ohne=(1.0-smoothstep(.2,.35,mk))*(1.0-gHaut),typ=uRue.x;
float rumpf=max((1.0-smoothstep(.215,.235,ax))*(1.0-smoothstep(.17,.20,abs(rp.z))),step(1.06,rp.y)*(1.0-smoothstep(.40,.44,ax))*(1.0-smoothstep(.10,.13,abs(rp.z))));
float zone=rumpf*step(uRue.w,rp.y)*(1.0-smoothstep(uRueO-.01,uRueO+.01,rp.y))*(1.0-step(.99,rp.y)*step(rp.y,1.055));
float arm=step(.195,ax)*step(1.06,rp.y),rr2=max(rp.x*rp.x+rp.z*rp.z,.001);
vec2 q=vec2(mix(atan(rp.x,rp.z)*.165,rp.z+rp.x*.5,arm),rp.y),qx=vec2(mix(.165*(rp.z*dx.x-rp.x*dx.z)/rr2,dx.z+dx.x*.5,arm),dx.y),qy=vec2(mix(.165*(rp.z*dy.x-rp.x*dy.z)/rr2,dy.z+dy.x*.5,arm),dy.y),gr=vec2(0.0);
float k=0.0;
if(typ>.5&&typ<1.5){float P=uRue.y;k=zone*met*ohne*(1.0-smoothstep(P*.24,P*.40,px));
 if(k>0.0){float hh=0.0;vec2 pz=vec2(P,P*.92);for(int o=0;o<2;o++){float of=float(o)*.5;vec2 d=(fract(q/pz+of+.5)-.5)*pz;float r=length(d)+1e-5,w=(r-P*.47)/(P*.22),nei=.5+.5*(float(o)*2.0-1.0)*clamp(d.x/(P*.47),-1.0,1.0),h=max(1.0-w*w,0.0)*(.62+.38*nei);
   if(h>hh){hh=h;gr=d/r*(-2.0*w/(P*.22))*P*.20*step(abs(w),1.0);}}
  bc*=mix(1.0,.38+.92*hh,k);tr.g=mix(tr.g,.66-.36*hh,k);tr.b=mix(tr.b,.30+.66*hh,k);tr.r*=mix(1.0,.55+.45*hh,k);}}
else if(typ>1.5&&typ<2.5){vec2 S=uRue.yz;float led=step(tr.b,.18)*step(tr.g,.55);k=zone*max(met,led)*ohne*(1.0-smoothstep(S.x*.14,S.x*.28,px));
 if(k>0.0){float j=floor(q.y/S.y),x=q.x/S.x+.5*mod(j,2.0),fx=fract(x)*2.0-1.0,v=q.y/S.y-.30*fx*fx,fy=fract(v),jj=floor(v),t=clamp(fy/.22,0.0,1.0),zuf=fract(sin(floor(x)*12.9+jj*78.2)*43758.5),fug=smoothstep(.78,.97,abs(fx)),lip=(1.0-smoothstep(.10,.30,fy))*smoothstep(.0,.05,fy);
  float dfy=.0016*6.0*t*(1.0-t)/.22*step(fy,.22)-.0036*(1.0-.35*fx*fx),dfx=.0036*(1.0-fy)*(-.7*fx)-fug*.0022*sign(fx)*(1.0-smoothstep(.97,1.0,abs(fx)));
  gr=vec2((dfx*2.0-dfy*1.2*fx)/S.x,dfy/S.y);
  bc*=mix(1.0,(.80+.40*zuf)*(1.0+.55*lip)*(1.0-.50*fug)*(1.0-.55*smoothstep(.70,1.0,fy))*(.45+.55*smoothstep(.0,.07,fy)),k);tr.g=mix(tr.g,clamp(tr.g-.10-.14*lip+.3*fug,.18,.9),k);tr.r*=mix(1.0,1.0-.35*smoothstep(.70,1.0,fy),k);}}
else if(typ>2.5&&typ<3.5){vec2 S=uRue.yz;float lack=step(tr.b,.5)*step(tr.g,.62)*(1.0-gHaut);k=zone*lack*(1.0-smoothstep(S.x*.22,S.x*.42,px));
 if(k>0.0){float v=q.y/S.y,fy=fract(v),x=fract(q.x/S.x)-.5,schnur=(1.0-smoothstep(.22,.34,abs(x)))*smoothstep(.20,.28,fy),t=clamp(fy/.18,0.0,1.0);
  gr=vec2(schnur*(-x*.010)/S.x,(.0018*6.0*t*(1.0-t)/.18*step(fy,.18)-.0034+schnur*.0012*cos(fy*50.0)*3.0)/S.y);
  bc*=mix(1.0,(1.0+.22*(1.0-smoothstep(.05,.20,fy)))*(1.0-.45*smoothstep(.80,1.0,fy))*(.82+.22*schnur),k);tr.g=mix(tr.g,mix(.30,.82,schnur),k);}}
if(k>0.0){vec2 g=gr*k;gRx+=dot(g,qx);gRy+=dot(g,qy);}
float platte=met*(1.0-smoothstep(.2,.35,mk))*(1.0-k)*nah;
if(platte>0.0){float a=nz1(vRu*48.0+vGr*7.0),b=nz1(vRu*vec3(260.0,26.0,260.0)+vGr*3.0),e=smoothstep(.22,.60,length(tn.xy*2.0-1.0));
 float h=(a-.5)*.0011*platte;gRx+=dFdx(h);gRy+=dFdy(h);
 bc*=1.0+platte*(.55*e+.22*(a-.5));tr.g=mix(tr.g,clamp(tr.g*.80+(a-.5)*.16-.10*e-.12*smoothstep(.62,.85,b)*(1.0-smoothstep(.002,.004,px)),.20,.85),platte);
 if(typ>3.5){float u=atan(rp.x,rp.z)*.165,d=length(vec2((fract(u/.032)-.5)*.032,rp.y-1.068)),kn=(1.0-smoothstep(.0045,.0062,d))*rumpf*platte*(1.0-smoothstep(.0022,.0038,px));
  if(kn>0.0){float hn=sqrt(max(1.0-d*d/.00004,0.0))*.004*kn;gRx+=dFdx(hn);gRy+=dFdy(hn);bc*=1.0+.45*kn;tr.g=mix(tr.g,.24,kn);}}}
float leder=step(tr.b,.14)*ohne*smoothstep(.52,.58,tr.g)*(1.0-smoothstep(.80,.86,tr.g))*smoothstep(1.12,1.3,bc.r/max(bc.g,.003))*(1.0-smoothstep(.16,.26,dot(bc,vec3(.3,.59,.11))))*(1.0-gKopf)*(1.0-k)*nah*(1.0-smoothstep(.0022,.0042,px));
if(leder>0.0){float a=nz1(vRu*165.0),b=nz1(vRu*vec3(40.0,75.0,40.0)+a*.8),falz=1.0-smoothstep(.0,.09,abs(b-.5));
 float h=((a-.5)*.0009-falz*.0007)*leder;gRx+=dFdx(h);gRy+=dFdy(h);bc*=1.0+leder*(.34*(a-.5)-.22*falz);tr.g=mix(tr.g,clamp(tr.g-.34*smoothstep(.4,.8,a)+.12*falz,.30,.90),leder);}}}`;
/* 28.12.: Webstruktur in Ruhelage (dreiseitig), Faeden ca. 2 mm; blendet ueber die Mipmaps von selbst aus */
const WEB_GLSL=`void webe(float k,vec3 tn,inout vec3 bc){vec3 dx=dFdx(vRu),dy=dFdy(vRu);float px=max(length(dx),length(dy));k*=uGewAn*(1.0-smoothstep(.0028,.0075,px));if(k<=0.001)return;
vec3 nr=abs(cross(dx,dy));vec2 q,qx,qy;if(nr.z>=nr.x&&nr.z>=nr.y){q=vRu.xy;qx=dx.xy;qy=dy.xy;}else if(nr.x>=nr.y){q=vRu.zy;qx=dx.zy;qy=dy.zy;}else{q=vRu.xz;qx=dx.xz;qy=dy.xz;}
vec3 w=texture2D(tG,q*3.1).rgb;float lein=step(.55,fract(vGr*7.77+.13)),lb=texture2D(tW,q*1.55+.37).b;bc*=1.0+k*((w.b-.5)*.46+(lb-.5)*mix(.22,.62,lein));
vec2 g=(vec2(.5)-w.rg)*k*.55;gRx+=dot(g,qx);gRy+=dot(g,qy);gRel=max(gRel,.12*k);}
/* 29.12.: echte Oberflaechen aus Scans fuer alles, was nicht Stoff oder Haut ist: Metall mit Kratzern und Patina, Leder mit Narben */
void werk(float met,float led,inout vec3 bc,inout float ra){vec3 dx=dFdx(vRu),dy=dFdy(vRu);float px=max(length(dx),length(dy)),nah=uGewAn*(1.0-smoothstep(.004,.011,px));if(nah<=0.001)return;
vec3 nr=abs(cross(dx,dy));vec2 q=nr.z>=nr.x&&nr.z>=nr.y?vRu.xy:nr.x>=nr.y?vRu.zy:vRu.xz;q+=vec2(vGr*3.1,vGr*5.7);
if(met>.01){float m=texture2D(tW,q*1.7).g,f=texture2D(tW,q*4.3+.21).g,k=met*nah;bc*=1.0+k*((m-.5)*.62+(f-.5)*.34);ra=clamp(ra+k*((.5-m)*.42+(.5-f)*.22),.16,.92);float h=(f-.5)*.0009*k;gRx+=dFdx(h);gRy+=dFdy(h);gRel=max(gRel,.2*k);}
if(led>.01){float l=texture2D(tW,q*3.4).r,k=led*nah*(1.0-smoothstep(.0022,.0050,px));bc*=1.0+k*(l-.5)*.85;ra=clamp(ra-k*(l-.45)*.45,.30,.92);float h=(l-.5)*.0011*k;gRx+=dFdx(h);gRy+=dFdy(h);gRel=max(gRel,.2*k);}}`;
/* Einwohner: Stoffklasse aus dem Materialkanal (Haut .5, Stoff 1, Haar .25) statt geraten; jede Person eigener Hautton, Haar bleibt wie gemalt */
const ZIV_GLSL=`{float kl=tr.b;tr.b=0.0;float nf=1.0-smoothstep(14.0,30.0,length(vViewPosition)),g2=fract(vGr*5.37+.21);
gHaut=smoothstep(.34,.42,kl)*(1.0-smoothstep(.60,.70,kl));float tuch=smoothstep(.72,.90,kl);
bc*=mix(vec3(1.0),mix(vec3(1.05,1.03,1.01),vec3(.84,.78,.73),g2),gHaut);
if(nf>.01){vec3 rp=vRu+vec3(vGr*9.0,0.0,vGr*5.0);
if(tuch>.01){bc*=1.0+(nz1(rp*vec3(9.0,5.0,9.0))-.5)*.20*tuch*nf;webe(tuch,tn,bc);tr.g=mix(tr.g,.93,tuch);}
if(gHaut>.01){float a=nz1(rp*55.0),b=nz1(rp*190.0);bc*=1.0+((a-.5)*.10+(b-.5)*.08)*gHaut*nf;}}}`;
function texturen(pfad,mass){
  const lade=k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{i.onload=i.onerror=null;let q=i;if(mass&&mass<1&&k!=='r'){q=document.createElement('canvas');q.width=i.width*mass;q.height=i.height*mass;q.getContext('2d').drawImage(i,0,0,q.width,q.height);}const t=new THREE.Texture(q);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;if(KNAPP)t.onUpdate=()=>{const b=t.image;t.onUpdate=null;if(b&&b.getContext){b.width=b.height=0;}else if(b)b.removeAttribute('src');t.image={width:1,height:1};};   // liegt jetzt auf der Grafikkarte, das Original wird frei
ok(t);};i.onerror=()=>no(new Error(pfad+k));i.src=pfad+'_'+k+'.webp';});
  if(!GEW.value){const g=new THREE.TextureLoader().load(pfad.replace(/f2_[^/]*$/,'')+'gewebe.webp');g.wrapS=g.wrapT=THREE.RepeatWrapping;g.anisotropy=4;GEW.value=g;TEXS.push(g);const w=new THREE.TextureLoader().load(pfad.replace(/f2_[^/]*$/,'')+'werkstoff.webp');w.wrapS=w.wrapT=THREE.RepeatWrapping;w.anisotropy=4;WERK.value=w;TEXS.push(w);}   // echte Scans (CC0, pc/figur2/werkstoff.py): Leder, Metall, Leinen
  const z=/f2_(Z_[a-z]+)$/.exec(pfad),block=z?{Z_alt:1,Z_frau:2,Z_matrone:2,Z_traeger:3,Z_haendler:4}[z[1]]||0:0;
  return Promise.all(['a','n','r'].map(lade)).then(([a,n,r])=>({a,n,r,block}));}
/* 29.12. (Moritz, iPad: helle Punkte auf Armen, gescheckte Beine): Die Kantenglättung rechnet an Dreieckskanten die Texturstelle über den Rand hinaus und traf das Nachbarstück im Atlas. centroid bleibt im Dreieck */
const CENT=(()=>{try{return renderer.capabilities.isWebGL2;}catch(e){return false;}})()?'centroid varying vec2 vUc;':'';
/* 30.12. Neuzeit (Moritz: »wie Spielzeugsoldaten«): Röcke gedeckt wie Indigo und Krapp, Hosen und Riemen gebrochenes Leinen und Leder, Tschakos und Mützen dunkel. Nur Farbe je Bildpunkt; Messing, Haut und Haar bleiben */
const NZ_GLSL=`{float t=smoothstep(.2,.4,mk)*(1.0-smoothstep(.70,.80,mk)),ly=dot(bc,vec3(.3,.59,.11)),sa=max(bc.r,max(bc.g,bc.b))-min(bc.r,min(bc.g,bc.b)),a=fract(vGr*7.9+.13),b=fract(vGr*17.3+.41);
float hell=smoothstep(.16,.42,ly),w=(1.0-smoothstep(.1,.25,mk))*smoothstep(.10,.24,ly)*(1.0-smoothstep(.38,.50,sa/max(.001,max(bc.r,max(bc.g,bc.b)))))*(1.0-step(.3,tr.b));
vec3 rock=mix(bc,ly*vec3(.90,1.0,1.10),.05+.14*a)*mix(.58+.22*b,.70+.16*b,hell)*mix(vec3(1.0),vec3(1.0,.95,.84),hell);bc=mix(bc,rock,t);
bc=mix(bc,ly*mix(vec3(.66,.60,.48),vec3(.47,.39,.27),a*a)*(.80+.30*b),w);
float kopf=(1.0-smoothstep(.16,.22,abs(vRu.x)))*(1.0-smoothstep(.20,.28,abs(vRu.z)));
bc*=1.0-.55*kopf*t*smoothstep(1.66,1.70,vRu.y);}`;
/* Tschako-Träger: alles Unbunte über der Stirn ist mattes, dunkles Leder (im Verkleinerungsbild war der ganze Tschako grau); Messing bleibt. Turbane und Filzmützen anderer Truppen bleiben hell */
const TSCHAKO_GLSL=`{float h=(1.0-smoothstep(.16,.22,abs(vRu.x)))*(1.0-smoothstep(.20,.28,abs(vRu.z)))*smoothstep(1.735,1.755,vRu.y)*(1.0-smoothstep(.1,.25,mk))*(1.0-smoothstep(.25,.5,tr.b))*(1.0-smoothstep(.45,.62,(max(bc.r,max(bc.g,bc.b))-min(bc.r,min(bc.g,bc.b)))/max(.001,max(bc.r,max(bc.g,bc.b)))));
bc=mix(bc,vec3(.011,.0095,.009)*(.8+.5*fract(vGr*5.3+.2)),h);tr.g=mix(tr.g,.9,h);gMatt=h;}`;
function material(o){   // o: {tex,anim,gr,zeit,pal,palN,nz}
  const U={uTime:o.zeit,uAnimTex:o.anim,uTexSize:o.gr,uPal:o.pal,tA:{value:o.tex.a},tN:{value:o.tex.n},tR:{value:o.tex.r},uZeile:{value:(o.tex.block||0)*BLOCK},uLooks:{value:o.zivil?1:0},uDuenn:UDUENN,tG:GEW,tW:WERK,uGewAn:{value:grafikName==='niedrig'?0:1}};const R=o.rue||null;if(R){U.uRue={value:new THREE.Vector4(R[0],R[1],R[2],R[3])};U.uRueO={value:R[4]};}
  const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,metalness:0});if(SONNE_AN)m.defines.SONK_V='max(0.0,sonW.y-SONFUSS)';   // Sonnenkarte je Ecke: der Schatten steigt am Mann hoch
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec2 vU2;'+CENT+'varying vec3 vTon;varying vec3 vTon2;varying float vGr;varying float vZei;varying vec2 vSm;varying vec3 vRu;uniform vec3 uPal['+o.palN+'];'+SKIN)
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;\n'+SKMAT+'\nobjectNormal=(skM*vec4(objectNormal,0.0)).xyz;'+(DUENN_AN?DUENN:''))
    .replace('#include <begin_vertex>',`vec3 rp=position;{vec3 z4=fract(sin(vec3(aTon.z*91.7+aTon.w*37.3)+vec3(0.0,2.1,4.7))*vec3(437.5,251.9,719.3))*2.0-1.0;float z1=fract(z4.x*3.7+z4.y*1.9)*2.0-1.0;   // 26.12.: jeder Mann ein eigenes Gesicht (Kiefer, Breite, Nase, Kinn, Brauen) und etwas anderer Rumpf
float ax_=abs(rp.x),kw=smoothstep(1.47,1.53,rp.y)*(1.0-smoothstep(.13,.17,ax_))*(1.0-smoothstep(.17,.22,abs(rp.z-.02))),ja=1.0-smoothstep(1.555,1.625,rp.y),vo=smoothstep(.07,.13,rp.z);
float na=exp(-pow((rp.y-1.606)/.017,2.0)-pow(rp.x/.017,2.0))*smoothstep(.13,.155,rp.z);
rp.y+=kw*(rp.y-1.62)*.07*z1*step(rp.y,1.62);rp.x*=1.0+kw*(.045*z4.x+ja*.10*z4.y);rp.z+=kw*(na*.009*z4.z+ja*vo*.008*z1+vo*.004*z4.y*exp(-pow((rp.y-1.655)/.014,2.0)));
float ru=smoothstep(.92,1.02,rp.y)*(1.0-smoothstep(1.38,1.46,rp.y))*(1.0-smoothstep(.20,.26,ax_));rp.z*=1.0+ru*.10*z4.z;}
${MIMIK}
vec3 transformed=(skM*vec4(rp,1.0)).xyz;vU2=uv;${CENT?'vUc=uv;':''}vRu=position;${SPREIZ}${DUENN_AN?'transformed+=dP;':''}
vZei=aTon.x>=0.0?fract(aTon.x)/.44:(-1.0-aTon.x)/.44;vZei=clamp(vZei,0.0,1.0);
vTon=aTon.x>=0.0?uPal[int(aTon.x+0.5)]*aTon.z:vec3(.5);vTon2=aTon.y>=0.0?uPal[int(aTon.y+0.5)]*aTon.w:vec3(.5);vGr=fract(aTon.z*7.7+aTon.w*3.1);vSm=vec2(transformed.y,clamp((uTime-20.0)/110.0,0.0,1.0));`)
    .replace('#include <color_vertex>','#ifdef USE_INSTANCING_COLOR\nvColor=instanceColor;\n#endif');
    sh.fragmentShader=sh.fragmentShader
    .replace('#include <common>','#include <common>\nuniform sampler2D tG;uniform sampler2D tW;uniform float uGewAn;uniform sampler2D tA;uniform sampler2D tN;uniform sampler2D tR;varying vec2 vU2;'+CENT+'varying vec3 vTon;varying vec3 vTon2;varying float vGr;varying float vZei;varying vec2 vSm;varying vec3 vRu;float gHaut=0.0,gKopf=0.0,gFalt=0.0,gStoff=0.0,gRel=0.0,gRx=0.0,gRy=0.0,gGlut=0.0,gMatt=0.0;'+(R?'uniform vec4 uRue;uniform float uRueO;':'')+'float nz1(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);vec4 h=vec4(dot(i,vec3(1.0,57.0,113.0)))+vec4(0.0,1.0,57.0,58.0);vec4 a=fract(sin(h)*43758.5),b=fract(sin(h+113.0)*43758.5);vec4 m=mix(a,b,f.z);vec2 n=mix(m.xz,m.yw,f.x);return mix(n.x,n.y,f.y);}\n'+WEB_GLSL)
    .replace('#include <map_fragment>',`${CENT?'vec2 gu=dFdx(vU2),gw=dFdy(vU2);vec3 tn=textureGrad(tN,vUc,gu,gw).rgb,tr=textureGrad(tR,vUc,gu,gw).rgb,bc=pow(textureGrad(tA,vUc,gu,gw).rgb,vec3(2.2));':'vec3 tn=texture2D(tN,vU2).rgb;vec3 tr=texture2D(tR,vU2).rgb;vec3 bc=pow(texture2D(tA,vU2).rgb,vec3(2.2));'}
float mk=tn.b;vec3 tf=mk>.75?vTon2:vTon;float gl=dot(bc,vec3(.3,.59,.11));tf=mix(vec3(dot(tf,vec3(.3,.59,.11))),tf,.86);
${o.zivil?'tf=mix(tf,vec3(.46,.36,.24),.22);   // Einwohner: gedeckte Faerbung, nie fast schwarz':''}
float hlt=smoothstep(.2,.4,mk)*smoothstep(.22,.62,dot(tf,vec3(.3,.59,.11)));   // helle Volksfarben: Flecken im Stoff weicher (kein Dalmatiner)
bc=mix(bc,tf*mix(1.0,.86,hlt)*pow(mix(vec3(gl),bc,.25)*2.35,vec3(mix(1.35,.42,hlt))),smoothstep(.2,.4,mk));bc*=.88+.24*vGr;
${FERN_NEU&&!o.zivil?`{float fz=smoothstep(14.0,45.0,length(vViewPosition)),st=smoothstep(.2,.4,mk)*(1.0-smoothstep(.70,.80,mk)),a=fract(vGr*13.7+.31),b=fract(vGr*29.3+.77),ly=dot(bc,vec3(.3,.59,.11)),sa=max(bc.r,max(bc.g,bc.b))-min(bc.r,min(bc.g,bc.b));
bc=mix(bc,mix(bc,ly*vec3(1.16,1.0,.78),${o.nz?'.04+.10*a)*(.72+.24*b)':'.10+.30*a)*(.74+.42*b)'},fz*st);   // verschossene, verschieden alte Tücher statt einer Farbe für alle
bc*=mix(vec3(1.0),mix(vec3(.80,.73,.60),vec3(.54,.46,.35),a),fz*(1.0-smoothstep(.1,.25,mk))*smoothstep(.22,.45,ly)*(1.0-smoothstep(.10,.30,sa))*(1.0-step(.3,tr.b)));   // Leinen und Leder nie reinweiß
${o.nz?'':'bc=mix(bc,ly*vec3(1.05,.98,1.0),fz*.55*smoothstep(.02,.12,bc.b-max(bc.r,bc.g)));'}}`:''}   // grelles Blau gedeckter (Neuzeit: Uniformblau bleibt)
${o.ele?'{float un=1.0-smoothstep(.1,.25,mk),lu=dot(bc,vec3(.3,.59,.11)),gr=un*(1.0-smoothstep(.05,.22,abs(bc.r-bc.b)))*(1.0-smoothstep(.10,.30,lu));bc=mix(bc,vec3(1.12,1.0,.86)*(lu*1.02+.010),gr);}':''}   // 30.12.: Elefantenhaut war fast schwarz und blau – warmes, staubiges Grau
${o.zivil?ZIV_GLSL:`{float nf=1.0-smoothstep(14.0,34.0,length(vViewPosition)),lu=dot(bc,vec3(.3,.59,.11)),rg=bc.r/max(bc.g,.004),gb=bc.g/max(bc.b,.004),un=1.0-smoothstep(.1,.25,mk);   // 26.12.: jeder Mann eigene Haut, eigenes Haar, eigener Faltenwurf – gegen den Puppenlook
gHaut=un*smoothstep(1.35,1.6,rg)*smoothstep(1.12,1.2,gb)*(1.0-smoothstep(1.85,2.5,gb))*smoothstep(.02,.10,lu)*(1.0-step(.5,tr.b));
float hb=0.0,g2=fract(vGr*5.37+.21),g3=fract(vGr*11.9+.6);
${o.mensch?'gKopf=smoothstep(1.49,1.55,vRu.y)*(1.0-smoothstep(.15,.22,abs(vRu.x)))*(1.0-smoothstep(.20,.28,abs(vRu.z)));':''}   // 27.12.: Gesichter waren schwarze Flecken (Blut über das ganze Gesicht, dunkle Haut doppelt abgedunkelt, Helm eines anderen Looks im Schattenbild)
float dkl=gKopf*un*smoothstep(1.12,1.4,rg)*(1.0-step(.5,tr.b))*smoothstep(.006,.014,lu)*(1.0-smoothstep(.022,.07,lu));bc*=1.0+1.15*dkl;g2*=1.0-.75*max(dkl,gKopf*.35);
bc=mix(bc,bc*mix(vec3(.98,.94,.90),vec3(.80,.72,.66),g2*g2*.55+.45*g2),un*smoothstep(1.12,1.4,rg)*(1.0-hb)*(1.0-step(.5,tr.b)));
bc=mix(bc,mix(vec3(.30),vec3(lu),.62)*mix(vec3(.80,.60,.36),mix(vec3(.42,.27,.15),vec3(.62,.55,.46),g3),g2),hb);
${o.mensch&&!o.glatt?'{float st=gHaut*gKopf*smoothstep(1.525,1.545,vRu.y)*(1.0-smoothstep(1.585,1.60,vRu.y))*smoothstep(.06,.10,vRu.z)*step(.45,fract(vGr*3.17));bc*=mix(vec3(1.0),vec3(.66,.64,.66),st*(.45+.55*nz1(vRu*260.0)));bc*=mix(vec3(1.0),mix(vec3(1.05,1.01,.94),vec3(.76,.72,.63),fract(vGr*7.31)),gKopf*step(.5,tr.b));bc=max(bc,vec3(.030,.020,.013)*gKopf*(1.0-step(.5,tr.b)));}':''}   // 28.12.: Bartschatten bei jedem zweiten Mann, Helme verschieden angelaufen, Bärte dunkelbraun statt schwarzer Block
gStoff=smoothstep(.70,.86,tr.g)*(1.0-gHaut)*(1.0-hb)*(1.0-step(.3,tr.b))*nf${o.zivil?'*(1.0-gKopf)':''};
if(nf>.01){vec3 rp=vRu+vec3(vGr*9.0,0.0,vGr*5.0);
if(gStoff>.01){float a=nz1(rp*vec3(17.0,3.6,17.0)),b=nz1(rp*vec3(39.0,8.0,39.0)+a*1.6);gFalt=(a*.65+b*.35)*gStoff;bc*=1.0+(gFalt/gStoff-.5)*.34*gStoff;bc*=1.0-.09*(1.0-.7*hlt)*gStoff*smoothstep(.50,.80,nz1(rp*3.0));}   // 29.12.: Tücher sahen gefleckt aus
if(gHaut>.01){float a=nz1(rp*vec3(24.0,17.0,24.0)),b=nz1(rp*95.0);bc*=mix(vec3(1.0),mix(vec3(.74,.64,.54),vec3(1.08,1.02,.98),smoothstep(.28,.62,a)),gHaut*nf*.6);bc*=1.0+(b-.5)*.2*gHaut*nf;tr.g=mix(tr.g,.40+.26*a,gHaut*nf*.8);}}}
if(gStoff>.01)webe(gStoff,tn,bc);
{float gm=smoothstep(.12,.40,tr.b)*(1.0-smoothstep(.2,.35,mk)),gg=dot(bc,vec3(.3,.59,.11));if(bc.b>bc.r*.92)bc=mix(bc,gg*vec3(1.13,1.0,.82),gm);   // 29.12.: Stahl war tiefblau (kühle Schattenfarbe auf bläulichem Eisen) – warmes Grau hebt das auf, Bronze bleibt
float me=smoothstep(.35,.6,tr.b)*(1.0-smoothstep(.2,.35,mk)),le=(1.0-smoothstep(.10,.2,tr.b))*(1.0-smoothstep(.2,.35,mk))*(1.0-gHaut)*(1.0-gKopf)*smoothstep(.44,.52,tr.g)*(1.0-smoothstep(.70,.80,tr.g));if(max(me,le)>.01)werk(me,le,bc,tr.g);}
`}
${R?RUE_GLSL:''}
{float fl=texture2D(tN,vU2*3.1+vGr*1.7).r*.6+texture2D(tR,vU2*5.3+vGr).r*.4,sl=smoothstep(.95,.08,vSm.x+(fl-.5)*.7)*(.22+.4*vSm.y+.3*vZei);   // Schlamm an Beinen und Schildrand, mit der Schlacht mehr
${o.zivil?'sl*=.3;':''}
bc=mix(bc,vec3(.105,.076,.048)*(.7+.6*fl),sl);
float bl=smoothstep(.50,.60,texture2D(tR,vU2*2.3+vGr*5.1).r*.5+fl*.5)*smoothstep(.45,.75,vGr+vSm.y*.35)*vSm.y*smoothstep(.35,.8,vSm.x);{float zb=smoothstep(.70-.17*vZei,.80-.16*vZei,texture2D(tR,vU2*3.7+vGr*3.3).r*.42+texture2D(tN,vU2*1.9+vGr*6.1).g*.22+fl*.36)*smoothstep(.12,.45,vZei)*smoothstep(.15,.7,vSm.x);bl=max(bl*.6,zb);bc=mix(bc,bc*vec3(.66,.60,.54),vZei*.35*(1.0-.6*gKopf));}if(gKopf*bl>.01)bl*=mix(1.0,.75*smoothstep(.60,.74,nz1(vRu*41.0+vGr*23.0)),gKopf);   // 25.12.: je mehr Treffer ein Mann gab und nahm, desto gezeichneter
${OPT.blut===false||o.zivil?'bl=0.0;':''}bc=mix(bc,mix(vec3(.13,.012,.009),vec3(.045,.008,.006),fl),bl*.66);tr.g=mix(tr.g,min(tr.g,.5),bl);tr.b*=1.0-max(bl,sl)*.8;}
${bildAn('truppen')?'{float fz=smoothstep(16.0,55.0,length(vViewPosition)),ly=dot(bc,vec3(.3,.59,.11));bc=mix(bc,max(vec3(0.0),mix(vec3(ly),bc,'+(FERN_NEU?'(1.0+.18*smoothstep(.70,.80,mk))':'1.22')+'))*('+(GKL==='wueste'?FERN_NEU?'.86':'.66':FERN_NEU?'1.06':'.98')+'+.14*smoothstep(.2,.4,mk))+vec3(.006,.005,.004),fz);}':''}   // 29.12.: aus Spielhöhe hellere, sattere Stoffe und Schilde
${o.pferd&&FERN_NEU?'{float ly=dot(bc,vec3(.3,.59,.11));bc=mix(bc,ly*vec3(1.12,.98,.84),.18*smoothstep(.70,.80,mk))*mix(1.0,.78,smoothstep(14.0,45.0,length(vViewPosition)));}':''}   // 31.12.: Pferde standen aus Spielhöhe fleischfarben im Licht
${o.nz&&FERN_NEU?NZ_GLSL+(o.nz===2?TSCHAKO_GLSL:''):''}
diffuseColor.rgb=bc;gGlut=step(tr.g,.07)*step(tr.b,.2);`)   // selbstleuchtend: nur die Flamme an der Lunte (Rauheit 0 im Paket)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*gGlut*1.8;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(tr.g,.12,1.0);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=tr.b;')
    .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(vU2),s1=dFdy(vU2);float sd=sign(s1.t*s0.s-s0.t*s1.s);
vec3 T=-(q0*s1.t-q1*s0.t)*sd,B=-(-q0*s1.s+q1*s0.s)*sd;vec2 mn=(tn.xy*2.0-1.0)*(1.0+.9*gRel);float mz=sqrt(max(1.0-dot(mn,mn),.04));float lt=dot(T,T),lb=dot(B,B);
if(lt>1e-20&&lb>1e-20)normal=normalize(T*inversesqrt(lt)*mn.x+B*inversesqrt(lb)*mn.y+normal*mz);
if(gRel>0.0){vec3 r1=cross(q1,normal),r2=cross(normal,q0);float dt=dot(q0,r1);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-sign(dt)*(gRx*r1+gRy*r2));}
if(gStoff>.01){float hx=dFdx(gFalt)*.030,hy=dFdy(gFalt)*.030;vec3 r1=cross(q1,normal),r2=cross(normal,q0);float dt=dot(q0,r1);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2));}}`)
    .replace('#include <aomap_fragment>',`float fw=smoothstep(12.0,80.0,length(vViewPosition)),ao=mix(mix(tr.r,.52+.48*tr.r,gKopf),1.0,fw*${FERN_NEU?'.15':'.6'});reflectedLight.indirectDiffuse*=ao*(${GKL==='schnee'||GKL==='wueste'?'1.6+2.2':HINT?'1.12+.25':FERN_NEU?'1.3+1.25':'1.3+1.5'}*fw)*mix(vec3(1.38,1.30,1.18),vec3(1.0),fw);   // in der Ferne mehr Himmelslicht, sonst werden Truppen im Gegenlicht zu schwarzen Flecken (25.12.)
reflectedLight.indirectDiffuse*=mix(vec3(1.0),vec3(1.36,1.15,1.04),gHaut)*(1.0+.25*gKopf);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.09,.056,.038)*gHaut;   // 28.12.: Haut im Schatten bleibt lesbar und warm (Streulicht in der Haut)
reflectedLight.directDiffuse*=mix(.55,1.0,ao);reflectedLight.directSpecular*=ao;
{vec3 V=normalize(vViewPosition);vec3 rw=inverseTransformDirection(reflect(-V,normal),viewMatrix);float h=rw.y;vec3 sky=mix(vec3(.66,.67,.68),vec3(.37,.42,.49),clamp(h*1.3,0.,1.))${NACHT?'*vec3(.10,.12,.19)':''};vec3 env=mix(vec3(.16,.14,.09)${NACHT?'*.15':''},sky,smoothstep(-.18-.4*roughnessFactor,.12+.4*roughnessFactor,h));
float nv=clamp(dot(normal,V),0.,1.);vec3 F0=material.specularColor;vec3 F=F0+(max(vec3(1.0-roughnessFactor),F0)-F0)*pow(1.0-nv,5.0);reflectedLight.indirectSpecular+=env*F*ao*ao*mix(1.0,.55,roughnessFactor);}\n${FERN_NEU&&!o.zivil?`{float fz=smoothstep(14.0,45.0,length(vViewPosition)),ho=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).x*normal.x+(viewMatrix*vec4(0.0,1.0,0.0,0.0)).y*normal.y+(viewMatrix*vec4(0.0,1.0,0.0,0.0)).z*normal.z;
float tie=${o.mensch?'mix(.34,1.0,smoothstep(.0,1.30,vSm.x))':'mix(.45,1.0,smoothstep(.2,1.3,vSm.x))'},ob=.36+.80*smoothstep(-.80,.90,ho);   // Himmel kommt von oben: Schultern und Helme hell, Beine und Unterseiten dunkel (die Nachbarn verdecken den Himmel)
reflectedLight.indirectDiffuse*=mix(1.0,tie*ob*2.15,fz);reflectedLight.directDiffuse*=mix(1.0,(.55+.45*tie)*1.30,fz);\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.0,.86,.62)*(.5-.42*ho)*tie*fz*${NACHT?'.03':GKL==='wueste'||GKL==='schnee'?'.42':'.20'};/* Licht, das der helle Boden zurückwirft: Schattenseite bleibt farbig */}`:''}${SONNE_AN?'{float hs=mix(1.0,gHim,.7)*mix(.72,1.0,gSon);reflectedLight.indirectDiffuse*=hs;reflectedLight.indirectSpecular*=hs;}':''}${bildAn('truppen')?`
{float fz=smoothstep(16.0,55.0,length(vViewPosition)),nv=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),saum=pow(1.0-nv,2.0)*fz;
reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(${NACHT?'.02,.035,.07':'.06,.095,.17'})*fz;   // kühler Himmelsanteil in den Schatten
reflectedLight.directSpecular*=1.0+.8*fz*metalnessFactor;
#if NUM_DIR_LIGHTS>0
reflectedLight.directSpecular+=directionalLights[0].color*(diffuseColor.rgb*.55+.045)*saum*${NACHT?'.08':'.11'}*mix(.35,1.0,${SONNE_AN?'gSon':'1.0'});   // Lichtsaum gegen den Boden
#endif
}`:''}`)
    .replace('#include <tonemapping_fragment>',(o.nz?'{float ly=dot(gl_FragColor.rgb,vec3(.3,.59,.11));if(ly>.24)gl_FragColor.rgb*=(.24+(ly-.24)*.16)/ly;}\n':'')+'#include <tonemapping_fragment>')   // 31.12. Neuzeit: Leinen und Riemen fressen in der Sonne nicht zu Reinweiß aus
    .replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(!(dot(gl_FragColor.rgb,vec3(1.0))<1.0e4))gl_FragColor.rgb=diffuseColor.rgb*.3;gl_FragColor.rgb*=1.0-.45*gMatt;'+(bildAn('truppen')?'\ngl_FragColor.a=.75;':''));   // Kennung Figur: die Raumverschattung dunkelt nur den Boden dazwischen
  };
  m.customProgramCacheKey=()=>'f2i'+(o.ele?'e':'')+o.palN+(o.mensch?'m':'t')+(o.glatt?'g':'')+(o.zivil?'z':'')+(R?'r':'')+(o.nz?'n'+o.nz:'')+(o.pferd?'p':'')+(GKL==='wueste'?'w':'');m.userData.U=U;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+SKIN).replace('#include <begin_vertex>',SKMAT+'\nvec3 transformed=(skM*vec4(position,1.0)).xyz;'+SPREIZ);};
  d.customProgramCacheKey=()=>'f2d';m.userData.depth=d;return m;}
return{leer,bewegung,bewegungsTextur,loslassen,geometrie,texturen,material,UDUENN,GEW};})();
const WAG_LENKER={kelt:'G2_mann',sichel:'G5_mann',cn:'G6_mann',ind:'G5_mann',kyr:'G0_mann'};   // Lenker des Streitwagens
const BEW={};   // Kampfart -> {clips, tex, gr}
let PFK=-1,EFK=-1;     // Kit-Index des Pferdes (Paket P_pferd) / des Elefanten (Paket E_elefant)
const KIT=[],KITIX={};   // KITIX: Paket-Id -> Index in KIT   // je Kit: {pk, mat, im:[nah,mittel], clip:{name:{row,len,loop}}, n:[0,0]}
/* Ruestung je Figurenpaket fuer das Nahrelief (aus dev/pc/figur2/kits.py, welt.py): [Kennung, Masche/Schuppe quer, hoch, unten, oben] */
const RUE=(()=>{const R={},K=(n,u,o)=>n.split(' ').forEach(i=>{R[i]=[1,.016,0,u,o||1.485];}),S=(n,b,h,u,o)=>n.split(' ').forEach(i=>{R[i]=[2,b,h,u,o||1.485];});
  K('A1_triarius A1_legion A1_eques A6_reiter',.70);K('A6_adlig R1_comitat M4_af_schwert',.66);K('M3_ar_schwert',.66);K('M1_huskarl M2_knecht',.56,1.66);K('M2_ritter M2_templer',.12,1.66);K('M2_sergeant M2_armbrust',1.40,1.66);
  S('M1_panzerreiter',.024,.024,.68);S('M3_thematen',.030,.032,.72,1.66);S('M3_kataphrakt',.030,.034,.58,1.66);S('O1_cn_speer O1_cn_dao O1_cn_reiter',.034,.038,.64);S('M3_ar_reiter',.026,.030,.72,1.66);S('M3_st_lanze',.034,.042,.60);S('S1_in_schwert',.030,.032,.74);S('S1_in_reiter',.028,.030,.72);S('A7_hoplit',.022,.020,1.11,1.29);
  'O1_jp_speer O1_jp_tachi O1_jp_bogen O1_jp_reiter'.split(' ').forEach(i=>{R[i]=[3,.011,.040,.68,1.47];});
  'A1_hastatus A3_iberisch M2_pike M2_hellebarde N1_reiter N1_as_musket N1_landsknecht N1_rodela N1_fluegelhusar N2_kuerass O1_ashigaru'.split(' ').forEach(i=>{R[i]=[4,.016,0,1.0,1.5];});
  return R;})();
function kitBauen(i,pk,id){
  const v2=true,mo={tex:pk.tex,anim:pk.bew.tex,gr:pk.bew.gr,zeit:{value:0},pal:UPAL,palN:UPAL.value.length,mensch:!/^(P_|K_|E_)/.test(id),ele:id==='E_elefant',pferd:/^P_/.test(id),nz:/^(N2_(linie|grenadier|reiter|husar|jaeger)|F_nap|G4_)/.test(id)?2:/^(N\d_|F_nz|G3_)/.test(id)?1:0},mat=F2.material(mo),im=[];
  const matN=mo.mensch?F2.material(Object.assign({rue:RUE[id]||[0,.02,.02,9,0]},mo)):mat;   // eigenes Programm nur fuer die nahe Stufe (Ruestungsrelief); Zeit und Farben gemeinsam
  let looks=1;
  for(const stufe of [0,1,2,'schatten']){
    const g0=F2.geometrie(pk.stufen[stufe==='schatten'?2:stufe],b64,stufe==='schatten',stufe===1||stufe===2?pk.stufen[0]:null);if(!stufe)looks=g0.userData.looks?4:1;
    const teil=looks>1&&stufe!=='schatten';   // je Look ein eigenes Netz (gemeinsame Ecken), damit unsichtbare Varianten nichts kosten; nur der Schatten bleibt in einem
    for(let k=0;k<(teil?looks:1);k++){
    let g=g0;if(teil){g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);const I=g0.index.array,V=g0.attributes.aVG.array,o=[];for(let q=0;q<I.length;q+=3)if(V[I[q]*4]>254||V[I[q]*4]>>k&1)o.push(I[q],I[q+1],I[q+2]);g.setIndex(new THREE.BufferAttribute(new Uint16Array(o),1));g.userData={tris:o.length/3,looks:g0.userData.looks};}
    const cap=teil?(stufe?Math.ceil(N*.5):Math.min(N,96)):N;
    g.setAttribute('aAnim',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));
    g.setAttribute('aAnimAlt',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));
    g.setAttribute('aLoop',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));
    g.setAttribute('aTon',new THREE.InstancedBufferAttribute(new Float32Array(cap*4).fill(-1),4));   // Farben je Volk (Palettenindex, Helligkeit)
    const m=new THREE.InstancedMesh(g,stufe==='schatten'?F2.leer:stufe===0?matN:mat,cap);m.frustumCulled=false;m.count=0;m.customDepthMaterial=mat.userData.depth;m.userData.cap=cap;
    m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);   // Tönung je Instanz (Feldherr); sonst 1 = unverändert
    for(const k of ['aAnim','aAnimAlt','aLoop','aTon'])g.attributes[k].setUsage(THREE.DynamicDrawUsage);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);im.push(m);}
  }
  const sch=v2?im.pop():null;if(v2)pk.stufen=null;
  const clip={};pk.clips.forEach((c,k)=>{c.k=k;clip[c.n]=c;});
  GMATS.push(mat,mat.userData.depth);if(matN!==mat)GMATS.push(matN);
  KITIX[id]=i;if(id==='P_pferd')PFK=i;if(clip.stampfen&&clip.trompeten&&clip.ansturm)EFK=i;
  for(const n of['sarissa_bereit','gehen_sarissa','sarissa_schraeg','sarissa_hoch','gehen_sarissa_hoch'])if(clip[n])clip[n].loop=true;   // Pike gesenkt: Schleifen (in der Paketdatei als einmalig gekennzeichnet)
  const rit=!!clip.reiten;
  const cl=CN.map(n=>(rit&&RIT[n]&&clip[RIT[n]])||clip[n]||clip[CN_ERSATZ[n]]||clip.stehen||pk.clips[0]);
  for(const m of sch?[...im,sch]:im)m.userData.sonne=0;   // bewegt sich: nicht in die Sonnenkarte
  if(SONNE_AN&&sch)nurSchatten(sch);
  KIT[i]={alt:cl.map(c=>ALT[c.n]?[c,...ALT[c.n].map(n=>clip[n]).filter(Boolean)]:null),jub:clip.jubeln4?['jubeln','jubeln2','jubeln3','jubeln4','jubeln5'].map(n=>clip[n]).filter(Boolean):null,pk,mat,im,sch,v2,n:im.map(()=>0),clip,cl,looks,ix:looks>1?[0,looks,2*looks]:[0,1,2],nah:0,mann:!!clip.kurbeln,kamel:id==='K_kamel',pcl:clip.galopp?PFN.map(n=>clip[n]||clip.stehen):(clip.stampfen&&clip.trompeten?EFN.map(n=>clip[n]||clip.stehen):null),tris:im[0].geometry.userData.tris};
}

