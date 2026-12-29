/* ====================================================================================================
   8  ABLAUF, HAUPTSCHLEIFE, TEST-SCHNITTSTELLE
   ==================================================================================================== */
function festText(){const f=WA.fest,L=[f.graben&&{graben:'Graben',wasser:'Wassergraben',pfahl:'Pfahlreihen'}[f.graben],f.turm&&{schuetzen:'Schützentürme',geschuetz:'Geschütztürme',feuer:'Feuertöpfe'}[f.turm],f.tor&&{doppel:'Doppeltor',torburg:'Torburg',ausfall:'Ausfallpforte'}[f.tor],f.innen==='zitadelle'&&'Zitadelle'].filter(Boolean);return(L.length?'Vor dir: '+L.join(', ')+'. ':'')+(RI&&phase==='aufstellung'?(RI.tor.size>1?RI.tor.size+' Tore führen hinein. ':'')+'Du darfst rings um die Stadt Stellung nehmen. ':'');}
function start(){
  if(phase!=='aufstellung')return false;
  SPERR_SAGT={};phase='schlacht';FE_AUF=false;pausiert=false;stillT=0;tickAcc=0;kiAcc=.5;TON.start();if(NACHT)for(const u of U)if(u.side!==NACHT.von)u.morale=Math.max(30,u.morale-10);
  if(WA)for(const u of U)if(u.vorQ){const q=u.vorQ;u.vorQ=null;sturmBefehl(u.i,q);}
  for(const u of U)if(u.side===0&&u.stance==='angreifen')u.aiT=0;
  if(HUNS)hunsStart();else if(HINT){lauerStart();uiAktualisieren();return true;}
  if(BU)hinweis(angr()===0?'Tippe auf das Tor oder die Sturmstelle daneben. Dann nimm Hof für Hof.':'Haltet Hof für Hof. Wer schwach wird, zieht sich in den nächsten Hof zurück.');
  else if(WA)hinweis(angr()===0?festText()+(WA.BT.length&&U.some(u=>u.side===0&&u.art)?'Deine Batterie schießt die Bresche: tippe sie an, dann die Mauer. ':'Tippe auf Tor oder Mauer. ')+'Dann den Marktplatz '+PK.zeit+' s halten.':(RI?'Tippe eine Einheit an, dann die Mauer: Sie steigt hinauf. ':'')+'Kein Feind darf den Marktplatz halten.');
  else if(PK)hinweis(PK.seite===1?'Nimm die Siedlung ein: halte den Kreis '+PK.zeit+' s allein.':'Verteidige die Siedlung: kein Feind darf allein im Kreis stehen.');
  else try{const n=+(localStorage.getItem('schlachtFront')||0);if(n<3){localStorage.setItem('schlachtFront',n+1);hinweis('Truppen wählen, kurz halten und eine Linie ziehen: So stellst du deine Front auf.');}}catch(e){}
  uiAktualisieren();return true;
}
function neu(){
  $('ende').style.display='none';
  blutLeeren();gefallen[0]=gefallen[1]=0;ergebnis=null;if(ZIT)ZIT.reset();pausiert=false;tempoV=1;sel=-1;selM.clear();schlachtZ=0;if(PK){PK.uhr=0;PK.fertig=false;PK.los=false;PK.besetzt=false;}
  const alt=U.map(u=>({ring:u.ring,flag:u.flag,auraR:u.auraR}));
  einheitenAnlegen();U.forEach((u,i)=>{u.ring=alt[i].ring;u.flag=alt[i].flag;u.auraR=alt[i].auraR;});
  phase='aufstellung';tickAcc=0;lastZ='';FE_AUF=false;hinweisLeeren();uiAktualisieren();
}
/* ---- Nachbild (26.12.): Leuchten (Bloom) für Feuer, Glanz und Sonne, Lichtstrahlen aus dem Himmel. Eigene kleine Shader, keine Bibliothek.
   Das Bild entsteht wie bisher (gleiche Töne, vierfache Kantenglättung) in einem Zwischenbild; Leuchten und Strahlen rechnen in Viertelgröße. Wird es eng, schaltet es sich zuerst ab. ---- */
const NACHB=(()=>{let an=false,tot=false,fest=false,W=0,H_=0,A=null,B=null,C=null,D=null;const gl2=renderer.capabilities.isWebGL2,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vU;'+f,depthTest:false,depthWrite:false,toneMapped:false}),
   q=new THREE.Mesh(geo,null);q.frustumCulled=false;sc.add(q);
  const mHell=mk({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vU+o*p);}c*.25;c*=.25;
    float l=max(c.r,max(c.g,c.b)),glut=smoothstep(.22,.62,c.r-c.b)*smoothstep(.62,.95,c.r),hell=smoothstep(.90,1.0,min(c.r,c.g))*step(.5,c.a);gl_FragColor=vec4(c.rgb*(glut*.95+hell*.30),1.-c.a);}`),
   mWeich=mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,vU)*.227;c+=(texture2D(t,vU+d*1.385)+texture2D(t,vU-d*1.385))*.316;c+=(texture2D(t,vU+d*3.231)+texture2D(t,vU-d*3.231))*.0703;gl_FragColor=c;}`),
   mStrahl=mk({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-vU)/24.*.85,u=vU;float a=0.,w=1.,n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);u+=d*n;for(int i=0;i<24;i++){vec2 c=clamp(u,0.,1.);a+=texture2D(t,c).a*w*step(abs(u.x-.5),.62)*step(u.y,1.15);w*=.955;u+=d;}gl_FragColor=vec4(vec3(a/15.),1.);}`),
   mEnd=mk({t:{value:null},b:{value:null},s:{value:null},k:{value:0},f:{value:new THREE.Color()},m:{value:new THREE.Vector2()},g:{value:1}},`uniform sampler2D t,b,s;uniform float k,g;uniform vec3 f;uniform vec2 m;void main(){vec3 c=texture2D(t,vU).rgb;vec3 l=texture2D(b,vU).rgb*g;c=1.-(1.-c)*(1.-min(l,vec3(1.)));
    if(k>0.){float a=texture2D(s,vU).r,h=max(0.,1.-length((vU-m)*vec2(1.,.8))*.72);c=1.-(1.-c)*(1.-min(f*(a*a*k*h*h),vec3(.8)));}
    float v=length(vU-.5);c*=1.-.16*smoothstep(.42,.80,v);gl_FragColor=vec4(c,1.);}`);
  const rt=(w,h,ms)=>{const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:!!ms,stencilBuffer:false,encoding:ms?THREE.sRGBEncoding:THREE.LinearEncoding},R=ms&&gl2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(w,h,o):new THREE.WebGLRenderTarget(w,h,o);if(R.samples)R.samples=KNAPP?2:4;return R;};
  const weg=()=>{for(const x of[A,B,C,D])if(x)x.dispose();A=B=C=D=null;W=0;},pass=(m,z)=>{q.material=m;renderer.setRenderTarget(z);renderer.render(sc,cam);},v=new THREE.Vector3();
  const zeichne=()=>{if(!an||tot||!gl2){UNB.value=0;renderer.render(scene,camera);return;}
    const g=renderer.getDrawingBufferSize(new THREE.Vector2());if(g.x!==W||g.y!==H_){weg();W=g.x;H_=g.y;A=rt(W,H_,true);const w=Math.max(8,W>>2),h=Math.max(8,H_>>2);B=rt(w,h);C=rt(w,h);D=rt(w,h);}
    const ac=renderer.autoClear;UNB.value=1;renderer.setRenderTarget(A);renderer.render(scene,camera);const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
    mHell.uniforms.t.value=A.texture;mHell.uniforms.p.value.set(1/W,1/H_);pass(mHell,B);
    let k=0;if(!NACHT&&DECK<.5){v.copy(camera.position).addScaledVector(SD,1000).project(camera);const vor=camera.getWorldDirection(new THREE.Vector3()).dot(SD);if(vor>.05&&Math.abs(v.x)<2.4&&v.y<3){mStrahl.uniforms.t.value=B.texture;mStrahl.uniforms.s.value.set(v.x*.5+.5,v.y*.5+.5);mEnd.uniforms.m.value.copy(mStrahl.uniforms.s.value);pass(mStrahl,D);k=Math.min(1,(vor-.05)*2.2)*(HINT?1.1:TAGZ===1?.75:1.0);}}
    for(const n of NACHT?[1,2.4,5]:[1,2.4]){mWeich.uniforms.t.value=B.texture;mWeich.uniforms.d.value.set(n/B.width,0);pass(mWeich,C);mWeich.uniforms.t.value=C.texture;mWeich.uniforms.d.value.set(0,n/B.height);pass(mWeich,B);}
    const E=mEnd.uniforms;E.t.value=A.texture;E.b.value=B.texture;E.s.value=D.texture;E.k.value=OPT.besuch?k*.3:k;E.f.value.setRGB(1,.80,.52);E.g.value=NACHT?2.6:OPT.besuch?.65:1.15;renderer.setRenderTarget(null);pass(mEnd,null);renderer.shadowMap.autoUpdate=sa;};
  return{zeichne,setze(x){an=x&&!tot;if(!an)weg();},aus(){if(fest)return;tot=true;an=false;weg();},zwang(x){fest=true;tot=false;an=x!==false;},get an(){return an&&!tot;},weg(){weg();geo.dispose();for(const m of[mHell,mWeich,mStrahl,mEnd])m.dispose();}};})();
const SPIEGEL=(()=>{let R=null,n=0;const c2=new THREE.PerspectiveCamera(),B=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),d=new THREE.Vector3(),z=new THREE.Vector3();
  const mit=()=>{for(const o of[himmel,STADTWAND,...LODV.map(q=>q.far),sun,hemi,PROBE,...scene.children.filter(o=>o.userData.berge||o.isPointLight)])if(o)o.layers.enable(2);c2.layers.set(2);};
  return{an:false,zeichne(){if(!this.an||!WASSER){USP.uSpK.value=0;return;}if(!R){const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,encoding:THREE.sRGBEncoding};R=new THREE.WebGLRenderTarget(512,320,o);mit();}
      if(n++%2)return;const h=USP.uSpH.value;camera.updateMatrixWorld();camera.getWorldDirection(d);c2.position.set(camera.position.x,2*h-camera.position.y,camera.position.z);z.set(d.x,-d.y,d.z).add(c2.position);c2.up.set(0,-1,0);{const u=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);c2.up.set(u.x,-u.y,u.z);}
      c2.lookAt(z);c2.projectionMatrix.copy(camera.projectionMatrix);c2.projectionMatrixInverse.copy(camera.projectionMatrixInverse);c2.updateMatrixWorld();c2.matrixWorldInverse.copy(c2.matrixWorld).invert();USP.uSpM.value.copy(B).multiply(c2.projectionMatrix).multiply(c2.matrixWorldInverse);
      const hp=himmel.position.clone(),sa=renderer.shadowMap.autoUpdate,nb=UNB.value;himmel.position.copy(c2.position);himmel.updateMatrixWorld();UNB.value=0;renderer.shadowMap.autoUpdate=false;USP.uSpK.value=0;USP.uSp.value=null;renderer.setRenderTarget(R);renderer.clear();renderer.render(scene,c2);renderer.setRenderTarget(null);himmel.position.copy(hp);himmel.updateMatrixWorld();UNB.value=nb;renderer.shadowMap.autoUpdate=sa;USP.uSp.value=R.texture;USP.uSpK.value=1;},
    lies(){if(!R)return'kein R';const b=new Uint8Array(4*5);renderer.readRenderTargetPixels(R,250,40,5,1,b);const c=new Uint8Array(4*5);renderer.readRenderTargetPixels(R,250,280,5,1,c);return[USP.uSpK.value,[...b],[...c],c2.position.toArray(),WASSER];},weg(){if(R)R.dispose();R=null;USP.uSp.value=null;USP.uSpK.value=0;}};})();
/* ---- Grafikstufen ---- */
const GRAFIK_ORDNUNG=['niedrig','mittel','hoch'];
const STUFEN={   // pr Pixeldichte-Grenze · schatten Kartengröße (0 = aus) · Gras nah/fern · baum/busch Anteil · staub Wölkchen · figS 0 keine, 1 nahe, 2 alle Figuren werfen Schatten · blob 1 alle, 2 ferne, 0 keine
  niedrig:{n:'Niedrig',umw:.4,nahR:0,pr:1,schatten:0,grasN:2600,grasF:1800,baum:.4,busch:.4,staub:80,figS:0,blob:1,f0:5,f1:20,fmax:8},
  mittel:{n:'Mittel',umw:.75,nahR:45,pr:1.5,schatten:2048,grasN:7000,grasF:4200,baum:.75,busch:.7,staub:200,figS:1,blob:2,f0:12,f1:42,fmax:36},
  hoch:{n:'Hoch',umw:1,nahR:70,pr:2,schatten:2048,grasN:13000,grasF:9000,baum:1,busch:1,staub:520,figS:2,blob:0,f0:20,f1:70,fmax:90},
};
let zaeh=0,zfl=0,PRMAX=2,grafikName='mittel',STUFE=STUFEN.mittel,shExt=0;
function setGrafik(nm){
  const S=STUFEN[nm];if(!S)return false;
  grafikName=nm;STUFE=S;NACHB.setze(nm!=='niedrig'&&!OPT.ohneNachbild);SPIEGEL.an=nm==='hoch';
  const sh=S.schatten>0;
  renderer.setPixelRatio(Math.min(S.pr,window.devicePixelRatio||1));
  renderer.shadowMap.type=nm==='hoch'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  renderer.shadowMap.enabled=sh;sun.castShadow=sh;
  const sk=HANDY?1536:S.schatten;
  if(sh&&sun.shadow.mapSize.x!==sk){sun.shadow.mapSize.set(sk,sk);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  shExt=0;nahW.k='';SONNE.faellig=SONNE_AN;nSetzen();
  gelNetz.castShadow=sh&&!SONNE_AN;gelNetz.receiveShadow=sh;gelAussen.receiveShadow=sh;
  for(const k in VEG){const v=VEG[k],fr=v.f==='baum'?S.baum:v.f==='busch'?S.busch:Math.max(.5,S.busch);
    v.m.count=Math.round(v.n*fr);v.m.castShadow=sh&&v.f!=='busch'&&!SONNE_AN;v.m.receiveShadow=sh;}
  lodR=S.nahR;
  for(const sp of LODV){sp.act=Math.round(sp.n*(sp.busch?S.busch:S.baum));const cs=sh&&!sp.busch;
    sp.far.castShadow=cs&&!SONNE_AN;sp.far.receiveShadow=false;for(const m of sp.near){m.castShadow=cs&&!SONNE_AN;m.receiveShadow=false;}for(const m of[sp.sch,sp.st2])if(m){m.count=sp.act;m.castShadow=sh;}}
  lodUpdate(true);
  GRAS[0].m.geometry.instanceCount=Math.min(GRAS[0].max,S.grasN);GRAS[1].m.geometry.instanceCount=Math.min(GRAS[1].max,S.grasF);
  for(const g of GRAS)g.m.receiveShadow=sh;
  if(KORNR.m)KORNR.m.receiveShadow=sh;
  for(const k in UMW){const w=UMW[k];w.m.count=Math.round(w.n*(/^fels/.test(k)?S.umw:1));w.m.castShadow=sh&&!(SONNE_AN&&/^fels/.test(k));w.m.receiveShadow=sh;}
  for(const K of KRAM){K.m.count=Math.round(K.n*(nm==='niedrig'?.35:nm==='mittel'?.75:1));K.m.receiveShadow=sh;}   // Felsen je Stufe ausgedünnt, Häuser immer
  hindGridBauen();
  for(const K of KIT){K.im.forEach((m,l)=>{m.castShadow=!K.v2&&sh&&S.figS>=(l?2:1);m.receiveShadow=sh;});if(K.sch)K.sch.castShadow=sh&&S.figS>=1;}
  pMax=Math.min(PN,Math.round(S.staub*4.5*(HANDY?.6:1)));WOLKEN.leer(pMax);KLEIN.leer(Math.min(SN,HANDY?360:nm==='niedrig'?360:nm==='mittel'?520:SN));
  for(const m of GMATS)m.needsUpdate=true;
  blobMesh.visible=true;
  btnText('bGrafik','Grafik',S.n);
  try{localStorage.setItem('schlachtGrafik',nm);}catch(e){}
  groesse();
  return true;
}
function sonneNachfuehren(){   // Schattenkarte folgt dem Blickziel; auf Texelraster gerastet (kein Flimmern)
  if(!sun.castShadow){sun.position.set(ziel.x+SD.x*300,ziel.y+SD.y*300,ziel.z+SD.z*300);sun.target.position.copy(ziel);return;}
  const ext=Math.max(30,Math.min(130,Math.ceil(dist*.75*(LICHT_ALT?1:Math.min(2,.62/Math.max(.3,Math.sin(el))))/10)*10)),sc=sun.shadow.camera;   // 27.12.: bei flachem Blick reicht das Bild weiter als der Kameraabstand – Schattenkarte entsprechend weiter (bis doppelt)
  if(ext!==shExt){shExt=ext;sc.left=-ext;sc.right=ext;sc.top=ext;sc.bottom=-ext;sc.updateProjectionMatrix();}
  const tex=2*ext/sun.shadow.mapSize.x,cx=ziel.x,cy=ziel.y,cz=ziel.z;
  const a=cx*LR.x+cy*LR.y+cz*LR.z,b=cx*LU.x+cy*LU.y+cz*LU.z,da=Math.round(a/tex)*tex-a,db=Math.round(b/tex)*tex-b;
  const px=cx+LR.x*da+LU.x*db,py=cy+LR.y*da+LU.y*db,pz=cz+LR.z*da+LU.z*db;
  sun.target.position.set(px,py,pz);sun.position.set(px+SD.x*300,py+SD.y*300,pz+SD.z*300);if(SONNE_AN)nahWerfer();
}
/* Steine, Felsen und Garben (viele Dreiecke, übers ganze Feld verteilt): in die Echtzeit-Schattenkarte kommen nur die im Bereich der Karte, die übrigen Schatten stehen in der Sonnenkarte (27.12.) */
function nurSchatten(m){let n=0;m.onBeforeRender=()=>{n=m.count;m.count=0;};m.onAfterRender=()=>{m.count=n;};return m;}   // reine Schattenwerfer: Three.js ruft das nur im Hauptbild auf, dort kosten sie dann weder Aufruf noch Ecken
const nahW={k:'',M:new Map()};
function nahWerfer(){
  const k=shExt+'|'+Math.round(ziel.x/6)+'|'+Math.round(ziel.z/6);if(k===nahW.k)return;nahW.k=k;const e=shExt+14,c=ziel;
  for(const m of[VEG.stein&&VEG.stein.m,GARB,...Object.keys(UMW).filter(q=>/^fels/.test(q)).map(q=>UMW[q].m)]){if(!m)continue;
    let w=nahW.M.get(m);if(!w){w=new THREE.InstancedMesh(m.geometry,m.material.side===THREE.DoubleSide?leerB:F2.leer,m.instanceMatrix.count);w.frustumCulled=false;w.castShadow=true;w.userData.sonne=0;nurSchatten(w);w.instanceMatrix.setUsage(THREE.DynamicDrawUsage);nahW.M.set(m,w);scene.add(w);}
    const A=m.instanceMatrix.array,B=w.instanceMatrix.array;let n=0;
    for(let i=0;i<m.count;i++){const o=i*16,x=A[o+12]-c.x,y=A[o+13]-c.y,z=A[o+14]-c.z;if(A[o+5]===0||Math.abs(x*LR.x+y*LR.y+z*LR.z)>e||Math.abs(x*LU.x+y*LU.y+z*LU.z)>e)continue;for(let q=0;q<16;q++)B[n*16+q]=A[o+q];n++;}
    w.count=n;w.visible=n>0;w.instanceMatrix.needsUpdate=true;}
}
const LR=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),SD).normalize(),LU=new THREE.Vector3().crossVectors(SD,LR).normalize();
/* ---- Sonnenkarte, Teil 2: Backen. Dreimal wird die vorhandene Schattenkarte der Sonne geliehen (kein zusätzlicher Speicher) und auf das ganze Feld gestellt:
   1 nur Gelände, 2 alles Feste, 3 alles Feste senkrecht von oben. Danach malt das Gelände selbst, von oben gesehen, die Karte: weiche Ränder nach dem Abstand zum Werfer.
   Senken und Hangfüße kommen aus der Höhenfunktion (4-m-Raster). Läuft beim ersten Bild und nach einem Wechsel der Grafikstufe. ---- */
const SONNE=(()=>{let AO=null,AOT=null,hu=0,ho=1;const NX=SKX/2+1,NZ=SKZ/2+1;
  const himmelsSicht=()=>{const h=new Float32Array(NX*NZ);AO=new Uint8Array(NX*NZ);hu=1e9;ho=-1e9;   // Horizont in 8 Richtungen bis 56 m
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const y=h[j*NX+i]=HA(-SKX+i*4,-SKZ+j*4);if(y<hu)hu=y;if(y>ho)ho=y;}hu-=1;ho+=1;
    const R=[[1,0],[0,1],[-1,0],[0,-1],[.7,.7],[-.7,.7],[-.7,-.7],[.7,-.7]];
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const y=h[j*NX+i];let s=0;for(const[a,b]of R){let t=0;for(const d of[2,4,8,14]){const x=Math.max(0,Math.min(NX-1,Math.round(i+a*d))),z=Math.max(0,Math.min(NZ-1,Math.round(j+b*d))),q=(h[z*NX+x]-y)/(d*4);if(q>t)t=q;}s+=t/Math.sqrt(1+t*t);}
      AO[j*NX+i]=255*Math.max(.55,1-s/8*1.7);}};
  const mat=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    uniforms:{t:{value:null},M:{value:new THREE.Matrix4()},ao:{value:null},art:{value:0},sd:{value:SD},tw:{value:1},hr:{value:new THREE.Vector2()}},
    vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=vec4(w.x/${SKX}.,w.z/${SKZ}.,0.,1.);}`,
    fragmentShader:`#include <packing>
uniform sampler2D t,ao;uniform mat4 M;uniform int art;uniform vec3 sd;uniform float tw;uniform vec2 hr;varying vec3 vP;
float vor(vec3 p){vec3 c=(M*vec4(p,1.)).xyz;if(any(lessThan(c.xy,vec2(0.)))||any(greaterThan(c.xy,vec2(1.))))return 0.;return max(0.,(c.z-unpackRGBAToDepth(texture2D(t,c.xy)))*tw);}   // Meter bis zum Werfer, 0 = frei
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.y<0.)n=-n;n=normalize(vec3(n.x,max(n.y,.3),n.z));
float rand=min(${SKX}.-abs(vP.x),${SKZ}.-abs(vP.z)),f=smoothstep(1.,26.,rand);
if(art==2){float s=0.,g=0.;for(int i=0;i<24;i++){float r=(float(i)+.5)/24.,a=float(i)*2.399963;vec2 o=vec2(cos(a),sin(a))*r*4.6;float d=vor(vec3(vP.x+o.x,vP.y+.5,vP.z+o.y)),w=1.-.6*r;s+=w*step(.4,d)*(1.-.35*smoothstep(4.,14.,d));g+=w;}
  gl_FragColor=vec4(0.,mix(1.,texture2D(ao,vec2(vP.x/${4*NX}.,vP.z/${4*NZ}.)+.5).r*(1.-.55*s/g),f),0.,0.);return;}
vec3 b=vP+n*.12+sd*.3;float bl=0.,m=0.;
for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*3.2,a=float(i)*2.399963;vec2 o=vec2(cos(a),sin(a))*r;float d=vor(b+vec3(o.x,-(n.x*o.x+n.z*o.y)/n.y,o.y));if(d>.25){bl+=d;m+=1.;}}
float s=1.;if(m>0.){float rad=clamp(.6+bl/m*${DECK>.5?'.09':'.032'},.85,${DECK>.5?'6.':'4.'});s=0.;for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.)*rad,a=float(i)*2.399963;vec2 o=vec2(cos(a),sin(a))*r;s+=1.-step(.25,vor(b+vec3(o.x,-(n.x*o.x+n.z*o.y)/n.y,o.y)));}s/=24.;}
s=mix(1.,smoothstep(.14,1.,s),f);gl_FragColor=art==0?vec4(0.,0.,s,clamp((vP.y-hr.x)/hr.y,0.,1.)):vec4(s,0.,0.,0.);}`});
  function backe(warte){
    S.faellig=false;const t0=performance.now();if(!AO)himmelsSicht();const t1=performance.now();
    USKP.value.set(hu,ho-hu,0,0);AOT=new THREE.DataTexture(AO,NX,NZ,THREE.LuminanceFormat,THREE.UnsignedByteType);AOT.minFilter=AOT.magFilter=THREE.LinearFilter;AOT.needsUpdate=true;
    const sm=renderer.shadowMap,sh=sun.shadow,sc=sh.camera,alt={en:sm.enabled,au:sm.autoUpdate,cs:sun.castShadow,rt:renderer.getRenderTarget(),ac:renderer.autoClear,cc:renderer.getClearColor(new THREE.Color()),ca:renderer.getClearAlpha(),n:sc.near,f:sc.far};
    if(!alt.en&&!sh.map)sh.mapSize.set(1536,1536);
    const zwang=[gelNetz,gelAussen];for(const k in VEG)zwang.push(VEG[k].m);for(const sp of LODV)if(sp.sch)zwang.push(sp.sch);for(const k in UMW)if(k!=='balliste')zwang.push(UMW[k].m);if(GARB)zwang.push(GARB);const war=zwang.map(o=>o.castShadow);for(const o of zwang)o.castShadow=true;
    scene.updateMatrixWorld();const boden=[gelAussen,gelNetz],fest=[];scene.traverseVisible(o=>{if(!o.isMesh||o===gelNetz||o===gelAussen||o.userData.sonne===0)return;if(o.userData.sonne==='boden')boden.push(o);else if(o.castShadow&&o.count!==0)fest.push(o);});
    const stamm=[];for(const sp of LODV)if(sp.sch&&!sp.busch){const im=stammKarten(VEGGEO[sp.t],sp.M,sp.act,.42);im.updateMatrixWorld();stamm.push(im);fest.push(im);}
    const B=new THREE.Scene(),G=new THREE.Scene(),m=mat(),u=m.uniforms,cam=new THREE.OrthographicCamera(-1e5,1e5,1e5,-1e5,1,2e4);cam.position.set(0,1e4,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();
    B.autoUpdate=G.autoUpdate=false;B.overrideMaterial=leerB;G.overrideMaterial=m;G.children=boden;u.ao.value=AOT;u.hr.value.set(hu,ho-hu);
    sm.enabled=true;sm.autoUpdate=true;sun.castShadow=true;renderer.autoClear=false;
    renderer.setRenderTarget(SKRT);renderer.setClearColor(0x000000,0);renderer.clear();
    const licht=(d,l,r,o,un,vorn,hinten)=>{sun.target.position.set(0,0,0);sun.position.copy(d).multiplyScalar(vorn);sun.updateMatrixWorld();sun.target.updateMatrixWorld();sc.left=l;sc.right=r;sc.top=o;sc.bottom=un;sc.near=1;sc.far=vorn-hinten;sc.updateProjectionMatrix();u.tw.value=sc.far-1;},
      lauf=(art,L)=>{B.children=[sun,sun.target,...L];renderer.setRenderTarget(SKRT);renderer.render(B,cam);u.t.value=sh.map.texture;u.M.value.copy(sh.matrix);u.art.value=art;renderer.setRenderTarget(SKRT);renderer.render(G,cam);};
    {const E=[[1e9,-1e9],[1e9,-1e9],[1e9,-1e9]],v=new THREE.Vector3();for(let k=0;k<8;k++){v.set(k&1?SKX:-SKX,k&2?ho+22:hu,k&4?SKZ:-SKZ);[LR,LU,SD].forEach((a,i)=>{const q=v.dot(a);E[i][0]=Math.min(E[i][0],q);E[i][1]=Math.max(E[i][1],q);});}
      licht(SD,E[0][0],E[0][1],E[1][1],E[1][0],E[2][1]+300,E[2][0]-10);}
    lauf(0,boden);lauf(1,boden.concat(fest));licht(new THREE.Vector3(0,1,0),-SKX,SKX,SKZ,-SKZ,ho+90,hu-10);lauf(2,fest);
    if(warte){const b=new Uint8Array(4);renderer.readRenderTargetPixels(SKRT,9,9,1,1,b);}
    zwang.forEach((o,i)=>{o.castShadow=war[i];});B.children=[];G.children=[];m.dispose();for(const q of stamm){q.geometry.dispose();q.dispose();}AOT.dispose();AOT=null;
    sm.enabled=alt.en;sm.autoUpdate=alt.au;sun.castShadow=alt.cs;sc.near=alt.n;sc.far=alt.f;shExt=0;sc.updateProjectionMatrix();renderer.autoClear=alt.ac;renderer.setClearColor(alt.cc,alt.ca);renderer.setRenderTarget(alt.rt);
    if(!alt.en&&sh.map){sh.map.dispose();sh.map=null;}
    LAGE.sonnenkarte={rechnen:Math.round(t1-t0),gesamt:Math.round(performance.now()-t0),werfer:fest.length,hoehe:[Math.round(hu),Math.round(ho)]};}
  const S={faellig:false,an:SONNE_AN,backe,
    bild(){const d=new Uint8Array(768*640*4);renderer.readRenderTargetPixels(SKRT,0,0,768,640,d);return d;},   // nur für Bilder und Tests
    weg(){if(SKRT)SKRT.dispose();AO=null;}};
  if(SONNE_AN)lis(renderer.domElement,'webglcontextrestored',()=>{S.faellig=true;});
  return S;})();
function groesse(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camSetzen();}
lis(window,'resize',groesse);

/* Staub: laufende, fliehende und kämpfende Einheiten wirbeln Wölkchen auf */
let trittT=0;
function trittSpuren(dt){   // alle 2,5 s: Erde unter den Füßen in die Bodenkarte (22.12.)
  if(phase!=='schlacht'||(trittT-=dt)>0)return;trittT=2.5;let n=0;
  for(const u of U){if(gone(u)||u.sn<=0)continue;const k=u.engaged?26:(u.curSpeed>1&&u.reit)?12:u.curSpeed>.5?6:0;if(!k)continue;
    for(let s=0;s<PRO;s+=2){const i=u.occ[s];if(i<0||sSt[i]>S_FLIEH)continue;const a=((sX[i]+HX)/(2*HX)*SPX)|0,b=((sZ[i]+HZ)/(2*HZ)*SPZ)|0;
      for(let q=0;q<4;q++){const x=a+(q&1),z=b+(q>>1);if(x<0||z<0||x>=SPX||z>=SPZ)continue;const o=(z*SPX+x)*4;if(SPL[o]<176){SPL[o]=Math.min(176,SPL[o]+k*(.6+.8*Math.random()));n++;}}}}
  if(n)splTex.needsUpdate=true;
}
function staubEmission(dt){
  trittSpuren(dt);
  const pf=pMax/600;
  for(const u of U){
    if(gone(u))continue;
    let rate=0;
    if(u.state==='flieht')rate=5;else if(u.curSpeed>2.2)rate=6;else if(u.kaempfend>0)rate=Math.min(8,u.kaempfend*.42);else if(u.curSpeed>.5&&WET!=='regen'&&WET!=='schnee')rate=2.4;
    if(rate<=0){u.dAcc=0;continue;}
    if(WET!=='regen'&&WET!=='schnee'&&(u.sAcc=(u.sAcc||Math.random())+dt*Math.min(1.5,Math.max(.7,pf))*(u.reit&&u.curSpeed>2.2?2.2:u.kaempfend>0?Math.min(1.8,.4+u.kaempfend*.08):u.curSpeed>2.2?1:.4))>=1){u.sAcc=0;for(let tr=0;tr<4;tr++){const id=u.i*PRO+((Math.random()*u.np)|0);if(sSt[id]<=S_FLIEH){schwaden(sX[id],sZ[id],u.reit?4.4:3.5,u.reit?.62:.56);if(u.reit&&u.curSpeed>2.2){const h=sR[id];schwaden(sX[id]-Math.sin(h)*4,sZ[id]-Math.cos(h)*4,3.4,.42);}break;}}}
    u.dAcc+=rate*pf*dt*(T_NASS?.6:T_MENGE);
    while(u.dAcc>=1){
      u.dAcc-=1;
      for(let tr=0;tr<4;tr++){const id=u.i*PRO+((Math.random()*u.np)|0);if(sSt[id]<=S_FLIEH){const h=sR[id],w=u.curSpeed>2.2?(u.reit?1.8:.7):0;staub(sX[id]-Math.sin(h)*w,sZ[id]-Math.cos(h)*w,1,u.kaempfend>0?1.3:u.curSpeed>2.2?1.6:1.1,u.kaempfend>0||u.curSpeed>2.2?.34:.2);break;}}
    }
  }
}
let abbauT=false;
let letzt=0,fz=0,ft=0,uiT=0,lodT=0;const fpsLog=[];
let bildN=0;   // gezeichnete Bilder
function schleife(t){
  if(!OPT.extern)requestAnimationFrame(schleife);
  if(abbauT)return;
  const dt=Math.min(.25,(t-letzt)/1000);letzt=t;
  if(phase==='aufstellung'){schritt(Math.min(dt,.05));}
  else if((phase==='schlacht'||phase==='ende')&&!pausiert){
    const g=dt*(REG?REG.z:tempoV),n=Math.max(1,Math.ceil(g/.05)),h=g/n;
    for(let k=0;k<n;k++)schritt(h);
  }
  for(const K of KIT)K.mat.userData.U.uTime.value=spielzeit;
  UWT.value=t/1000;
  if(BESUCH&&BESUCH.an)BESUCH.schritt(Math.min(dt,.1),t);else{
  if(kz.on){const k=1-Math.exp(-dt*7);ziel.x+=(kz.x-ziel.x)*k;ziel.z+=(kz.z-ziel.z)*k;if(kz.d){dist+=(kz.d-dist)*k;if(Math.abs(dist-kz.d)<1)kz.d=0;}if(Math.hypot(kz.x-ziel.x,kz.z-ziel.z)<.4&&!kz.d)kz.on=false;}
  if(!REG)blickSchritt(dt);
  if(REG)try{regieSchritt(dt);}catch(e){console.warn('Filmszene',e);regieAus();camSetzen();}else camSetzen();}   // Kamera folgt dem Gelände (auch wenn Ziel sich nicht bewegt hat: billig)
  himmel.position.copy(camera.position);
  {let k=0;const wo=u=>{if(k<10&&!gone(u)&&u.state!=='wartet'&&!(u.side===1&&u.vers)&&WF(u.cx,u.cz)>.08)USICHT.value[k++].set(u.cx,H(u.cx,u.cz)+1.2,u.cz,9+u.rx*.5);};for(const i of selM)wo(U[i]);for(const u of U)if(u.side===0&&!selM.has(u.i))wo(u);for(const u of U)if(u.side===1)wo(u);for(;k<10;k++)USICHT.value[k].w=0;}
  GRAS[0].uni.uCen.value.set(ziel.x,ziel.z);GRAS[1].uni.uCen.value.set(ziel.x,ziel.z);
  sonneNachfuehren();nSchritt(t);if(FACK)FACK();
  if(t-lodT>=500){lodT=t;lodUpdate(false);}
  if(HSTADT)HSTADT.tick(camera);
  baueInstanzen();baueGeschosse();baueGeschuetze();try{markerUpdate(t);}catch(e){if(!schleife.m){schleife.m=1;console.warn('Marken',e);}}   // Marken sind Zierde: ein Fehler dort darf die Schlacht nie anhalten
  if(WA&&WA.bild)WA.bild(spielzeit);
  KTRIT.stand();
  if(!pausiert&&phase!=='aufstellung'){staubEmission(Math.min(.1,dt));TRITT.schritt();KTRIT.laden();}
  if(FEU&&!pausiert)FEU.bild(Math.min(.1,dt));if(!pausiert){staubSchritt(Math.min(.1,dt));spritzSchritt(Math.min(.1,dt)*(REG?REG.z:tempoV));}
  tlHoch();
  let vb=null;if(REG){vb=[];for(const u of U)for(const o of[u.ring,u.auraR])if(o&&o.visible){o.visible=false;vb.push(o);}if(PK)for(const o of[PK.ring,PK.fill])if(o&&o.visible){o.visible=false;vb.push(o);}}   // keine Spielmarken im Film
  if(SONNE.faellig){SONNE.backe();sonneNachfuehren();}
  SPIEGEL.zeichne();NACHB.zeichne();bildN++;if(vb)for(const o of vb)o.visible=true;
  if(t-uiT>250){uiT=t;uiAktualisieren();}
  TON.schritt(t);
  if(t-bannerT>66){bannerT=t;bannerSchritt();}   // ~15 Hz
  fz++;if(!ft)ft=t;
  if(t-ft>=2000){const f=fz*1000/(t-ft);if(OPT.fps!==false)$('fps').textContent=fmt(f)+' B/s';fpsLog.push(Math.round(f*10)/10);fz=0;ft=t;const BSU=!!window.STADTBESUCH&&!REG;zaeh=f<(BSU?40:24)&&(BSU||phase==='schlacht')?zaeh+1:0;if(zaeh>=2&&NACHB.an){zaeh=0;NACHB.aus();if(!NACHB.an)SPIEGEL.an=false;}   // zuerst fällt das Nachbild weg
    /* Pixeldichte in beide Richtungen (28.12., Moritz: auf Entfernung unscharf): läuft es flüssig, wird das Bild schärfer; nach einem Rückschritt bleibt der tiefere Wert */
    else if(zaeh>=(BSU?1:3)&&renderer.getPixelRatio()>(BSU?1:1.25)){zaeh=0;PRMAX=renderer.getPixelRatio()-.25;renderer.setPixelRatio(Math.max(BSU?1:1.25,renderer.getPixelRatio()-.25));groesse();}   // Stadtbesuch: schon unter 40 B/s, bis Pixeldichte 1 (29.12.)
    zfl=f>=48&&!REG&&(phase==='schlacht'||phase==='aufstellung')&&grafikName!=='niedrig'?zfl+1:0;if(zfl>=2){const p0=renderer.getPixelRatio(),p1=Math.min(PRMAX,window.devicePixelRatio||1,p0+.25);zfl=0;if(p1>p0+.01){renderer.setPixelRatio(p1);groesse();}}}   // wird es eng, sinkt nur die Pixeldichte, nicht die Ausstattung
}

const GELADEN={};   // Paket-Id -> true (Figurenpakete werden nur für das gewählte Gefecht geladen)
/* Sattelbahn (24.12.): wohin sich der Sitz des Reiters je Einzelbild bewegt (vor, hoch, Neigung), aus den Knochen des Tiers gerechnet. Vorher saß der Reiter starr in der Luft, auch wenn das Pferd stieg */
function sattelBahn(d){
  const nm=d.bones.map(b=>b.n),pf=nm.includes('pf_ruecken'),k=nm.indexOf(pf?'pf_ruecken':'el_brust');if(k<0)return null;
  const Q=new Int16Array(b64(d.q)),P=new Float32Array(b64(d.hip)),n=nm.length,J=d.j,o=new Float32Array(d.h*3),S=d.sitz||(pf?[0,.12,1.45]:[0,-1.05,2.6]),kette=[];for(let b=k;b>=0;b=d.bones[b].p)kette.unshift(b);
  const dreh=(f,b,x,y,z)=>{const w=(f*n+b)*4,a=Q[w]/32767,e=Q[w+1]/32767,c=Q[w+2]/32767,q=Q[w+3]/32767,tx=2*(e*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-e*x);return[x+q*tx+e*tz-c*ty,y+q*ty+c*tx-a*tz,z+q*tz+a*ty-e*tx];};
  for(let f=0;f<d.h;f++){let X=[P[f*3],P[f*3+1],P[f*3+2]];for(let m=1;m<kette.length;m++){const a=kette[m-1],b=kette[m],v=dreh(f,a,J[b][0]-J[a][0],J[b][1]-J[a][1],J[b][2]-J[a][2]);X=[X[0]+v[0],X[1]+v[1],X[2]+v[2]];}
    const v=dreh(f,k,S[0]-J[k][0],S[1]-J[k][1],S[2]-J[k][2]),g=dreh(f,k,0,-1,0);o[f*3]=-(X[1]+v[1]-S[1]);o[f*3+1]=X[2]+v[2]-S[2];o[f*3+2]=Math.atan2(g[2],Math.hypot(g[0],g[1]));}
  return o;
}
function gangPhase(d){   // 27.12.: je Gang-Clip die Phase, in der der linke Fuß (Tier: links hinten) am weitesten vorn ist; Schlüssel = erste Zeile des Clips
  const nm=d.bones.map(b=>b.n),k=['LeftFoot','pf_hl_huf','el_hl_fuss'].map(n=>nm.indexOf(n)).find(i=>i>=0),r={};if(k===undefined)return r;
  const Q=new Int16Array(b64(d.q)),n=nm.length,J=d.j,kette=[];for(let b=k;b>=0;b=d.bones[b].p)kette.unshift(b);
  for(const c of d.clips){if(!c.speed||c.n==='klettern')continue;let a=0,e=0;
    for(let f=0;f<c.len;f++){let y=0;for(let m=1;m<kette.length;m++){const p=kette[m-1],b=kette[m],w=((c.row+f)*n+p)*4,q0=Q[w]/32767,q1=Q[w+1]/32767,q2=Q[w+2]/32767,q3=Q[w+3]/32767;   // y-Zeile der Drehung (vorn = -y)
        y+=2*(q0*q1+q2*q3)*(J[b][0]-J[p][0])+(1-2*(q0*q0+q2*q2))*(J[b][1]-J[p][1])+2*(q1*q2-q0*q3)*(J[b][2]-J[p][2]);}
      a-=y*Math.cos(f/c.len*2*PI);e-=y*Math.sin(f/c.len*2*PI);}
    r[c.row]=(Math.atan2(e,a)/2/PI+1)%1;}
  return r;}
function jubelTief(d){   // 28.12.: je Jubel-Clip die Bilder, in denen die Hände fast wieder unten sind. Nur dort wird gewechselt – sonst staucht die 0,2-s-Überblendung den hochgereckten Arm (bis 90 %)
  const nm=d.bones.map(b=>b.n),hd=['LeftHand','RightHand'].map(n=>nm.indexOf(n)),ste=d.clips.find(c=>c.n==='stehen'),r={};if(!ste||hd[0]<0||hd[1]<0)return r;
  const Q=new Int16Array(b64(d.q)),P=new Float32Array(b64(d.hip)),n=nm.length,J=d.j;
  const ort=(f,k)=>{const kette=[];for(let b=k;b>=0;b=d.bones[b].p)kette.unshift(b);let X=[P[f*3],P[f*3+1],P[f*3+2]];for(let m=1;m<kette.length;m++){const p=kette[m-1],b=kette[m],w=(f*n+p)*4,a=Q[w]/32767,e=Q[w+1]/32767,c=Q[w+2]/32767,q=Q[w+3]/32767,x=J[b][0]-J[p][0],y=J[b][1]-J[p][1],z=J[b][2]-J[p][2],tx=2*(e*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-e*x);X=[X[0]+x+q*tx+e*tz-c*ty,X[1]+y+q*ty+c*tx-a*tz,X[2]+z+q*tz+a*ty-e*tx];}return X;};
  const ziel=d.ruhe_hand||hd.map(k=>ort(ste.row,k));   // 29.12.: Aufnahme-Pakete bringen die alten Ruhehände mit (gleiche Saat = gleicher Ablauf)
  for(const c of d.clips){if(!/^jubeln/.test(c.n)||c.loop)continue;const alt=d.tief&&d.tief[c.n];if(d.tief){if(alt)r[c.row]=Uint8Array.from(alt,v=>+v);continue;}const a=[];for(let f=0;f<c.len;f++)a.push(Math.max(...hd.map((k,i)=>{const X=ort(c.row+f,k);return Math.hypot(X[0]-ziel[i][0],X[1]-ziel[i][1],X[2]-ziel[i][2]);})));const g=Math.min(...a)+.2;r[c.row]=Uint8Array.from(a,v=>v<=g?1:0);}
  return r;}
function handBahn(d){   // je Bild: Griffpunkt und Richtung der Stange in der rechten Faust (three-Achsen), nur für Fahnenträger
  if(!d.faust)return null;const nm=d.bones.map(b=>b.n),k=nm.indexOf('RightHand'),Q=new Int16Array(b64(d.q)),P=new Float32Array(b64(d.hip)),n=nm.length,J=d.j,o=new Float32Array(d.h*6),kette=[];for(let b=k;b>=0;b=d.bones[b].p)kette.unshift(b);
  const dreh=(f,b,x,y,z)=>{const w=(f*n+b)*4,a=Q[w]/32767,e=Q[w+1]/32767,c=Q[w+2]/32767,q=Q[w+3]/32767,tx=2*(e*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-e*x);return[x+q*tx+e*tz-c*ty,y+q*ty+c*tx-a*tz,z+q*tz+a*ty-e*tx];},g=d.faust.g,A=d.faust.an;
  for(let f=0;f<d.h;f++){let X=[P[f*3],P[f*3+1],P[f*3+2]];for(let m=1;m<kette.length;m++){const a=kette[m-1],b=kette[m],v=dreh(f,a,J[b][0]-J[a][0],J[b][1]-J[a][1],J[b][2]-J[a][2]);X=[X[0]+v[0],X[1]+v[1],X[2]+v[2]];}
    const v=dreh(f,k,g[0]-J[k][0],g[1]-J[k][1],g[2]-J[k][2]),r=dreh(f,k,A[0],A[1],A[2]);o[f*6]=X[0]+v[0];o[f*6+1]=X[2]+v[2];o[f*6+2]=-(X[1]+v[1]);o[f*6+3]=r[0];o[f*6+4]=r[2];o[f*6+5]=-r[1];}
  return o;}
async function figurLaden(id,i,n,ladeBar){   // Figuren v2: Netze, 3 Texturen, Bewegungen der Kampfart
  $('ladez').textContent='Truppen ('+(i+1)+'/'+n+')';const P=AS+'figuren/f2_'+id;
  const [pk,tex]=await Promise.all([fetch(P+'.json').then(r=>{if(!r.ok)throw new Error('Figur fehlt: '+id);return r.json();}),F2.texturen(P,(renderer.capabilities.maxTextureSize>=8192&&!/iPhone|Android/.test(navigator.userAgent))?1:.5)]);
  TEXS.push(tex.a,tex.n,tex.r);ladeBar((i+.6)/n);
  if(!BEW[pk.clips]){const r=await fetch(AS+'figuren/b2_'+pk.clips+'.json');if(!r.ok)throw new Error('Bewegung fehlt: '+pk.clips);const d=await r.json(),A=F2.bewegung(d,b64);
    const t=new THREE.DataTexture(A.f,A.w,A.h,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;TEXS.push(t);
    BEW[pk.clips]={clips:d.clips,tex:{value:t},gr:{value:new THREE.Vector2(A.w,A.h)},sattel:sattelBahn(d),ph:gangPhase(d),tief:jubelTief(d),hand:handBahn(d)};}
  await new Promise(r=>setTimeout(r,8));
  pk.bew=BEW[pk.clips];pk.clips=pk.bew.clips.map(c=>Object.assign({},c));pk.tex=tex;kitBauen(KIT.length,pk,id);GELADEN[id]=true;ladeBar((i+1)/n);
}
/*HAUS>*/
/* Häuser aus Bauteilen in echten Maßen (Meter). Probe 27.12.2026, noch nicht im Spiel.
   Jede Fläche trägt ihr Bild im festen Maßstab: Ein größeres Haus bekommt mehr Balken und Ziegel, nie größere. */
const HAUS=(()=>{
let sd=11;const z=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)];
const lin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];},mal=(c,f)=>c.map(v=>v*f);
/* ---- Bilder: nahtlos, Höhe -> Relief ---- */
const ht=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,69069)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const vn=(x,y,p,q,s)=>{const X=Math.floor(x),Y=Math.floor(y);let f=x-X,g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const m=(a,b)=>(a%b+b)%b,a=ht(m(X,p),m(Y,q),s),b=ht(m(X+1,p),m(Y,q),s),c=ht(m(X,p),m(Y+1,q),s),d=ht(m(X+1,p),m(Y+1,q),s);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g;};
const fb=(u,v,p,q,s,o=4)=>{let r=0,a=.5,k=0;for(let i=0;i<o;i++){r+=a*vn(u*p,v*q,p,q,s+i);k+=a;a*=.5;p*=2;q*=2;}return r/k;};
let NS=512,NL=11,NR=0,FOTOAN=false,FEINAN=false;const SCH=['putz','holz','stein','ziegel','pflaster','erde','stoff','glas','fassade','stroh','fachwand','putzalt','putzbruch','marmor'],LAG={};SCH.forEach((k,i)=>LAG[k]=i);LAG.quader=2.25;let ARR=null,DV=[3/14,1/3],ANTD=false;   // DV: Versatz des zweiten Dachbilds (ganze Ziegel), ANTD: Tonziegel der Antike
function bild(_,fn,st,rau){return{fn,st,rau};}
/* Zufallsbild für das Rauschen im Shader: eine Abfrage statt acht gerechneter Zufallszahlen je Aufruf. Grün = Rot um (37,17) versetzt (nächste Ebene) */
let RAUSCH=null;
function rauschen(){if(RAUSCH)return RAUSCH;const n=256,z=new Uint8Array(n*n),d=new Uint8Array(n*n*4);let s=9173;for(let i=0;i<n*n;i++){s=(s*16807)%2147483647;z[i]=s>>>8&255;}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d[i]=z[y*n+x];d[i+1]=z[((y+17)%n)*n+(x+37)%n];d[i+3]=255;}
  const T=RAUSCH=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=T.magFilter=THREE.LinearFilter;T.generateMipmaps=false;T.needsUpdate=true;TEXS.push(T);return T;}
/* Jede Schicht: Bild A = Farbe + Rauheit, Bild B = Relief; alles in zwei Texturstapeln, ein Material für die ganze Stadt */
function stapel(Q){const n=NL,nr=NR&&NR<NS?NR:NS,k_=NS/nr,A=new Uint8Array(NS*NS*4*n),N=new Uint8Array(nr*nr*4*n);SCH.slice(0,n).forEach((k,l)=>{const q=Q[k],H=new Float32Array(NS*NS),o=l*NS*NS*4,o2=l*nr*nr*4;if(!q){for(let i=0;i<NS*NS;i++)A.set([30,31,28,70],o+i*4);for(let i=0;i<nr*nr;i++)N.set([128,128,255,255],o2+i*4);return;}if(q.foto){A.set(q.foto.a,o);N.set(q.foto.n,o2);return;}
    for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const i=y*NS+x,c=q.fn((x+.5)/NS,(y+.5)/NS);H[i]=c[3];for(let k2=0;k2<3;k2++)A[o+i*4+k2]=Math.max(0,Math.min(255,c[k2]*255));A[o+i*4+3]=(c[4]==null?q.rau:c[4])*255;}
    const st=q.st*(nr/512);for(let y=0;y<nr;y++)for(let x=0;x<nr;x++){const i=y*nr+x,h=(a,b)=>H[((b+nr)%nr)*k_*NS+((a+nr)%nr)*k_],dx=(h(x+1,y)-h(x-1,y))*st,dy=(h(x,y+1)-h(x,y-1))*st,w=1/Math.hypot(dx,dy,1);N[o2+i*4]=127.5-dx*w*127.5;N[o2+i*4+1]=127.5-dy*w*127.5;N[o2+i*4+2]=127.5+w*127.5;N[o2+i*4+3]=255;}});
  return[A,N].map((d,j)=>{const s=j?nr:NS,T=new THREE.DataTexture2DArray(d,s,s,n);T.format=THREE.RGBAFormat;T.type=THREE.UnsignedByteType;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.anisotropy=8;T.needsUpdate=true;return T;});}
/* bl: feste Überblendung · I: Instanzen (iT = Putzfarbe + Überblendung) · Z: Umgebung der Schlacht {zeit, brand, nacht, schnee, nass, himmel (Farbe des Himmelslichts für nassen Glanz)} */
function stadtMat(bl,I,Z){const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,metalness:0}),B2=!!bl||I===2;m.onBeforeCompile=s=>{s.uniforms.tFarb={value:ARR[0]};s.uniforms.tRel={value:ARR[1]};s.uniforms.tRausch={value:rauschen()};if(bl)s.uniforms.uBl={value:bl};if(Z){s.uniforms.uBrf={value:Z.brand};s.uniforms.uTb=Z.zeit;if(Z.nass&&Z.himmel)s.uniforms.uHim=Z.himmel;}
    s.vertexShader='attribute vec3 aU;varying vec3 vU3;varying vec3 vWp;varying vec3 vWn;'+(I?'attribute vec4 iT;attribute float iR;varying vec4 vT;varying vec2 vDr;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvU3=aU;'+(I?'mat4 iM=modelMatrix*instanceMatrix;vWp=(iM*vec4(position,1.)).xyz;vWn=normalize(mat3(iM)*normal);vT=iT;vDr=vec2(fract(sin(dot(floor(instanceMatrix[3].xz*8.),vec2(12.98,78.23)))*4375.5),iR);':'vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;')).replace('#include <color_vertex>','vColor.xyz=color.xyz*color.xyz*2.0;');
    s.fragmentShader=(bl?'uniform float uBl;':'')+(I?'varying vec4 vT;varying vec2 vDr;\n#define vDh vDr.x\n#define vRe vDr.y\n':'')+(Z?'uniform vec4 uBrf[12];uniform float uTb;'+(Z.nass&&Z.himmel?'uniform vec3 uHim;':''):'')+'precision highp sampler2DArray;uniform sampler2DArray tFarb;uniform sampler2DArray tRel;varying vec3 vU3;varying vec3 vWp;varying vec3 vWn;float hz(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*4375.5);}uniform sampler2D tRausch;float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 r=textureLod(tRausch,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}\n'+s.fragmentShader
      .replace('#include <map_fragment>',(B2?'{float bq='+(bl?'uBl':'vT.w')+',pn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(bq>0.?pn>=bq:pn<1.+bq)discard;}':'')+`vec3 u3=vec3(vU3.xy,floor(vU3.z+.5));vec4 fa=texture(tFarb,u3);vec2 dU=dFdx(vU3.xy),dV=dFdy(vU3.xy);float quad=step(.12,fract(vU3.z+.5)-.5)*step(vU3.z,2.5);
#ifdef FOTO
/* Quader und Verbandmauerwerk rechnen ihre Fugen selbst: darunter ruhiger Travertin */
if(quad>.5)fa=textureGrad(tFarb,vec3(vU3.xy*.7,13.),dU*.7,dV*.7);
else if(u3.z<.5&&length(vViewPosition)<45.){float yb=vWp.y-uBoden,w1=smoothstep(.50,.68,nz(vWp*vec3(.23,.34,.23)+vec3(3.,7.,1.))),br=nz(vWp*vec3(.55,.9,.55)+11.)+.3*(nz(vWp*2.9)-.5)+.18*(nz(vWp*9.)-.5),br2=nz((vWp+vec3(0.,.05,0.))*vec3(.55,.9,.55)+11.)+.3*(nz((vWp+vec3(0.,.05,0.))*2.9)-.5)+.18*(nz((vWp+vec3(0.,.05,0.))*9.)-.5),
tief=(1.-smoothstep(.5,1.5,yb+.7*(nz(vWp*1.9)-.5)))*step(abs(vWn.y),.4),sw_=.735+.04*smoothstep(.2,1.2,yb),w2=step(sw_,br)*tief;
if(w1>0.)fa=mix(fa,textureGrad(tFarb,vec3(vU3.xy*.73+.31,11.),dU*.73,dV*.73),w1);if(w2>0.)fa=mix(fa,textureGrad(tFarb,vec3(vU3.xy*1.19+.63,12.),dU*1.19,dV*1.19),w2);
/* Tiefe: oben wirft die stehengebliebene Putzkante Schatten, rundum ein heller Bruchrand */
fa.rgb*=1.-.45*w2*(1.-step(sw_,br2));fa.rgb*=1.+.16*step(sw_-.018,br)*(1.-step(sw_,br))*tief;}
/* Spritzschmutz und Moos am Fuß der Wände */
if(u3.z<2.5&&abs(vWn.y)<.4&&vWp.y-uBoden<1.){float yb=vWp.y-uBoden,sp=1.-smoothstep(.05,.55+.35*nz(vWp*1.7),yb),mo=sp*smoothstep(.56,.74,nz(vWp*vec3(.8,2.,.8)+5.)+.12*nz(vWp*9.));fa.rgb*=mix(vec3(1.),vec3(.78,.71,.62),sp*(.6+.4*nz(vWp*7.)));fa.rgb=mix(fa.rgb,vec3(.33,.37,.22)*(.8+.5*nz(vWp*13.)),mo*.7);}
/* zweiter Maßstab gegen sichtbare Wiederholung */
if((u3.z<.5||u3.z>1.5&&u3.z<2.5||u3.z>3.5&&u3.z<5.5||u3.z>9.5)&&length(vViewPosition)<60.){float mg=textureLod(tFarb,vec3(.5,.5,u3.z),12.).g;fa.rgb*=mix(1.,texture(tFarb,vec3(vU3.xy*.213+.37,u3.z)).g/max(mg,.05),.32);
/* heller Putz und Travertin: Zeichnung verstärken, damit sie in der Sonne nicht als weiße Fläche stehen */
if(u3.z<.5||u3.z>12.5)fa.rgb*=clamp(1.+.7*(fa.g/max(mg,.05)-1.),.7,1.2);}
#endif

if(u3.z>2.5&&u3.z<3.5||u3.z>8.5&&u3.z<9.5){float w2=smoothstep(.38,.62,nz(vWp*.62+3.));fa=mix(fa,textureGrad(tFarb,vec3(vU3.xy+vec2(${DV[0].toFixed(5)},${DV[1].toFixed(5)}),u3.z),dU,dV),w2);}
diffuseColor.rgb*=pow(fa.rgb,vec3(2.2));float gFen=0.;
float qa=fract(vU3.z+.5)-.5;
if(quad>.5&&qa>.41){vec2 q=vU3.xy*2.1;float R=floor(q.y/.095),xx=q.x/.29+.5*mod(R,2.);float hq=fract(sin(dot(vec2(floor(xx),R),vec2(127.1,311.7)))*4375.85);vec2 f=vec2(fract(xx),fract(q.y/.095));float wj=length(dU+dV)*2.1,fu=(1.-smoothstep(.004,.012+wj,min(min(f.x,1.-f.x)*.29,min(f.y,1.-f.y)*.095)))*(1.-smoothstep(.03,.1,wj));
/* Rautenmuster aus überbrannten Köpfen */float ra=abs(mod(xx*.29+R*.095*.7,2.4)-1.2),rb=abs(mod(xx*.29-R*.095*.7,2.4)-1.2),rt=(1.-step(.11,min(ra,rb)))*step(.3,hq);
vec3 zc=mix(vec3(.27,.080,.043),vec3(.36,.135,.062),hq)*(.82+.36*pow(fa.rgb.g,1.));zc=mix(zc,vec3(.055,.030,.028),max(rt*.85,step(.93,hq)*.7));diffuseColor.rgb*=1./max(pow(fa.rgb,vec3(2.2)),vec3(.004));diffuseColor.rgb*=mix(zc,vec3(.30,.26,.21),fu*.75);diffuseColor.rgb*=.78+.4*nz(vWp*vec3(.5,.3,.5));}
else if(quad>.5&&qa>.31){float y=vWp.y+.04*nz(vWp*.8),la=fract(y/.85),R=floor(y/.85),wj=length(dFdy(vWp))*1.;float fu=(1.-smoothstep(.01,.035+wj,min(la,1.-la)*.85));float lx=fract((vU3.x*2.1+R*.55)/1.3),loch=(1.-smoothstep(.04,.06+wj,length(vec2((lx-.5)*1.3,(la-.16)*.85))))*step(.74,fract(sin((floor((vU3.x*2.1+R*.55)/1.3)+R*17.)*91.7)*437.5))*.7;
diffuseColor.rgb*=1./max(pow(fa.rgb,vec3(2.2)),vec3(.004));diffuseColor.rgb*=vec3(.40,.285,.180)*(.82+.30*nz(vWp*vec3(1.3,2.2,1.3))+.07*fract(sin(R*71.3)*4375.5))*(.9+.2*fa.g)*(.84+.30*nz(vWp*vec3(2.6,.22,2.6)))*(.84+.32*nz(vWp*.24+5.));diffuseColor.rgb*=1.-.15*fu*smoothstep(.35,.7,nz(vWp*vec3(.9,.5,.9)+3.));diffuseColor.rgb*=1.-.5*loch;}
else if(quad>.5){vec2 q=vU3.xy*2.1;float R=floor(q.y/.36),xx=q.x/(.62+.22*fract(sin(R*91.7)*437.5))+fract(sin(R*12.98)*4375.5);float hq=fract(sin(dot(vec2(floor(xx),R),vec2(127.1,311.7)))*4375.85);vec2 f=vec2(fract(xx),fract(q.y/.36));float dj=min(min(f.x,1.-f.x)*.7,min(f.y,1.-f.y)*.36),wj=length(dU+dV)*2.1,fu=(1.-smoothstep(.006,.022+wj,dj))*(1.-smoothstep(.05,.20,wj));
diffuseColor.rgb*=1./max(pow(fa.rgb,vec3(2.2)),vec3(.004));diffuseColor.rgb*=mix(vec3(.300,.272,.226),pow(fa.rgb,vec3(2.2)),.34)*(.84+.30*hq)*(1.-.27*fu)*mix(vec3(1.),vec3(1.05,.98,.88),step(.7,hq));diffuseColor.rgb*=.80+.34*nz(vWp*vec3(.9,.16,.9));}
${I?`{float L=u3.z;if(L<.5||L>9.5&&L<12.5||L>7.5&&L<8.5)diffuseColor.rgb*=vT.rgb;else if(L>2.5&&L<3.5||L>8.5&&L<9.5){float r2=fract(vDh*7.31),r3=fract(vDh*53.7),zi=step(L,3.5);vec3 to=vDh<.22?vec3(1.12,.96,.86):vDh<.44?vec3(.62,.62,.65):vDh<.60?vec3(1.22,1.26,1.24):vDh<.80?vec3(.80,.94,1.0):vec3(.78,.80,.72);
${ANTD?'to=mix(vec3(1.),to,.55);':'if(zi>.5&&vRe<.5&&r2<.42){float l=dot(diffuseColor.rgb,vec3(.4,.4,.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(1.22,1.15,1.04),.88);to=vec3(.75+.5*r3);}'}
diffuseColor.rgb*=mix(vec3(.82+.36*vDh),to,zi);
if(zi>.5){vec2 fc=vU3.xy*vec2(${(1/(DV[0]*2)).toFixed(4)},${(1/(DV[1]*2)).toFixed(4)});vec2 fz=floor(fc);float hp=fract(sin(dot(fz,vec2(12.9898,78.233))+vDh*41.)*43758.5);float al=.045+.07*(1.-vRe);diffuseColor.rgb*=hp<al?vec3(1.45,1.20,.98):hp>1.-al*.7?vec3(.60,.58,.58):vec3(.94+.12*hp);}
diffuseColor.rgb*=.80+.40*nz(vec3(vU3.x*2.7,vU3.y*.45,vDh*50.));float mo=smoothstep(.50,.80,nz(vWp*.55+vDh*9.))*smoothstep(.25,.9,r3)*.45;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.062,.034)*(.6+.8*fa.g*2.),mo);if(dot(vT.rgb,vec3(1.))<.75)diffuseColor.rgb*=.28;}}`:''}
{float g1=nz(vWp*.33),g2=nz(vWp*vec3(1.1,.45,1.1)+7.);
#ifdef FOTO
diffuseColor.rgb*=.87+.18*g1+.09*g2;
/* Schulter für helle Flächen: was sehr hell ist, wird gedämpft, dunklere bleiben */
diffuseColor.rgb*=1.-.2*smoothstep(.3,.72,dot(diffuseColor.rgb,vec3(.3,.55,.15)))*step(u3.z,.5)+0.;if(u3.z>12.5)diffuseColor.rgb*=.86;
#else
diffuseColor.rgb*=.70+.40*g1+.22*g2;
#endif
${Z?`float fu=smoothstep(-.1,.75+.5*g2,vWp.y-uBoden);if(vU3.z<2.5)diffuseColor.rgb*=mix(vec3(.62,.56,.48),vec3(1.),fu);`:`if(vU3.z<2.5&&vU3.z>-.5)diffuseColor.rgb*=mix(vec3(.62,.56,.48),vec3(1.),smoothstep(-.1,.75+.5*g2,vWp.y));`}
${Z&&Z.schnee?'float up=smoothstep(.30,.62,abs(vWn.y)*step(1.5,vWp.y-uBoden)+(g2-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),up*.92);':Z&&Z.nass?'diffuseColor.rgb*=.72;':''}}
if(u3.z>6.5&&u3.z<7.5&&fa.b<.2)gFen=1.;else if(u3.z>7.5&&u3.z<8.5&&fa.a<.55)gFen=1.;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor='+(Z&&Z.nass?'mix(fa.a*.88,.68,smoothstep(.3,.9,abs(vWn.y)))':'fa.a')+';')
      .replace('#include <normal_fragment_maps>',`{float nah=1.-smoothstep(${FOTOAN?'18.,40.':'35.,90.'},length(vViewPosition));if(nah>.01){vec3 mn=texture(tRel,u3).xyz*2.-1.;mn.xy*=nah*mix(1.,.30,quad);vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(vU3.xy),s1=dFdy(vU3.xy);float sd=sign(s1.t*s0.s-s0.t*s1.s);vec3 T_=-(q0*s1.t-q1*s0.t)*sd,B_=-(-q0*s1.s+q1*s0.s)*sd;float lt=dot(T_,T_),lb=dot(B_,B_);if(lt>1e-20&&lb>1e-20)normal=normalize(T_*inversesqrt(lt)*mn.x+B_*inversesqrt(lb)*mn.y+normal*mn.z);}}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(gFen>.5){vec3 vr=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(vr,normalize(vNormal))),0.,1.),2.);totalEmissiveRadiance+=vec3(.30,.36,.42)*(.035+.30*fr)${Z&&Z.nacht?'*.05':''};
${Z&&Z.nacht?'float fh=hz(floor(vWp/vec3(1.7,2.6,1.7)));totalEmissiveRadiance+=vec3(1.,.42,.10)*step(.62,fh)*(.35+.45*fract(fh*31.));':''}}
${Z&&Z.nass&&Z.himmel?`{vec3 vr=normalize(vViewPosition);vec3 rw=inverseTransformDirection(reflect(-vr,normal),viewMatrix);float fr=.01+.99*pow(1.-clamp(dot(vr,normal),0.,1.),5.);   // 27.12.: nasse Dächer und Pflaster spiegeln den Himmel (gerechnet, keine Umgebungskarte)
totalEmissiveRadiance+=uHim*fr*smoothstep(.25,.85,abs(vWn.y))*smoothstep(-.08,.22,rw.y)*.22*(1.-gFen);}`:''}
${Z?`{vec3 gl=vec3(0.);for(int i=0;i<12;i++){float a=smoothstep(0.,14.,uTb-uBrf[i].w);if(a<=0.)continue;vec3 v=uBrf[i].xyz-vWp;float d2=dot(v,v);gl+=vec3(1.,.40,.11)*a*(.86+.14*sin(uTb*9.+float(i)*2.))*(.35+.65*abs(dot(normalize(v),vWn)))/(1.+d2*.022);}totalEmissiveRadiance+=diffuseColor.rgb*(gl*${Z.nacht?'1.9':'.75'}+vec3(${Z.nacht?'.0':'.055,.058,.066'}));}`:''}`);
    s.fragmentShader='#define uBoden ('+(Z?(+Z.boden).toFixed(3):'0.')+')\n'+(FOTOAN&&FOTO.schichten?'#define FOTO\n':'')+s.fragmentShader;};
  m.customProgramCacheKey=()=>'stadt7'+(FOTOAN?'f':'')+(ANTD?'a':'')+(bl?'b':'')+(I||0)+(Z?[+!!Z.nacht,+!!Z.schnee,+!!Z.nass+(Z.nass&&Z.himmel?2:0),(+Z.boden).toFixed(3)].join(''):'');return m;}
/* Überblenden in 12 Schritten: positiver Wert = erscheint, negativer = verschwindet; beide zusammen ergeben immer ein volles Bild */
const BLN=12,BLM={};function blende(m,x){const q=Math.round(x*BLN);if(q>=BLN){m.visible=true;m.material=SM;}else if(q<=0)m.visible=false;else{m.visible=true;m.material=BLM[q]||(BLM[q]=stadtMat(q/BLN));}}
function blendeAus(m,x){const q=Math.round(x*BLN);if(q<=0){m.visible=true;m.material=SM;}else if(q>=BLN)m.visible=false;else{m.visible=true;m.material=BLM[-q]||(BLM[-q]=stadtMat(-(1-q/BLN)));}}
const zelle=(u,v,nx,ny,s,vz)=>{const y=v*ny,Y=Math.floor(y),o=vz?((Y%2)*.5+(ht(Y,3,s)-.5)*.3):0,x=u*nx+o,X=Math.floor(x);return[x-X,y-Y,((X%nx)+nx)%nx,Y];};
function voro(u,v,n,s,ny=n){const x=u*n,y=v*ny,X=Math.floor(x),Y=Math.floor(y);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=(X+i+n)%n,q=(Y+j+ny)%ny,dx=X+i+.5+(ht(p,q,s)-.5)*.75-x,dy=Y+j+.5+(ht(p,q,s+1)-.5)*.75-y,d=Math.hypot(dx,dy);if(d<a){b=a;a=d;id=p*131+q;}else if(d<b)b=d;}return[a,b-a,ht(id,7,s)];}
const EIGEN={};let M,SM,ANTB=false;function material(){if(SM)return;M={
  putz:bild(1024,(u,v)=>{const f=fb(u,v,5,5,1,5),g=fb(u,v,60,60,9,3),r=fb(u,v,3,3,20,5),riss=Math.abs(fb(u,v,4,4,33,5)-.5)<.0022?1:0,ab=Math.max(0,r-.64)*7,k=Math.min(1,ab);let q=.80+(f-.5)*.26+(g-.5)*.12-riss*.07;const l=[q,q*.985,q*.95],m=[.60+g*.16,.52+g*.14,.42+g*.1];return[...l.map((c,i)=>c+(m[i]-c)*k),f*.6+g*.35-k*.35-riss*.3];},2.4,.95),
  holz:bild(1024,(u,v)=>{const m=fb(u,v,3,60,2,3),f=fb(u,v,14,260,5,2),l=fb(u,v,2,7,8,3),rs=fb(u,v,2,70,12,2),ri=rs<.24?(.24-rs)*3.2:0,q=.62+(m-.5)*.30+(f-.5)*.26+(l-.5)*.26-Math.min(.26,ri);return[q,q*.965,q*.915,m*.5+f*.4-ri*.8];},2.6,.9),
  stein:bild(1024,(u,v)=>{const w=fb(u,v,9,9,2,3)-.5,[a,b,t]=voro(u+w*.02,v+w*.016,7,5,11),n=fb(u,v,34,34,7,4),g=fb(u,v,4,4,31,4),k=Math.min(1,Math.max(0,(b-.05-(n-.5)*.10)/.13)),q=.40+t*.17+(n-.5)*.34+(g-.5)*.16,m=[.47+n*.16,.42+n*.14,.34+n*.12],wa=(t*7%1-.5)*.07;const s=[q*(1.03+wa),q*.96,q*(.84-wa)];return[...s.map((c,i)=>m[i]+(c-m[i])*k),k*(.8-a*.35)+n*.4];},3.2,.94),
  ziegel:bild(1024,(u,v)=>{const nx=14,ny=6,y=v*ny,Y=Math.floor(y),ry=y-Y,x=u*nx+(Y%2)*.5,X=Math.floor(x),rx=x-X,t=ht((X%nx+nx)%nx,Y,3),t2=ht((X%nx+nx)%nx,Y,5),n=fb(u,v,40,40,4,3),fl=fb(u,v,4,4,11,4),sp=Math.min(rx,1-rx)<.035,mo=Math.max(0,fl-.63)*.7*(.25+n*1.1)*(ry<.4?1.25:.75);let q=.36+(t-.5)*.09+(n-.5)*.22+(fl-.5)*.08+(t2>.95?.04:t2<.05?-.04:0);if(sp)q*=.45;const c=[q*1.05,q*(.70+t2*.08),q*(.54+t2*.09)];return[c[0]*(1-mo*.8)+.17*mo,c[1]*(1-mo*.7)+.19*mo,c[2]*(1-mo*.7)+.12*mo,(sp?0:.6)+n*.35+Math.sin(rx*Math.PI)*.12,.86];},2.4,.86),
  pflaster:bild(1024,(u,v)=>{const w=[u+(fb(u,v,5,5,2,3)-.5)*.05,v+(fb(u,v,5,5,3,3)-.5)*.05],[a,b,t]=voro(w[0],w[1],23,5),n=fb(u,v,40,40,4,4),fl=fb(u,v,3,3,9,4),k=Math.min(1,Math.max(0,(b-.05)/.16)),ho=k*(1-a*.8),q=.27+t*.12+(n-.5)*.24+k*.03,er=[.22+n*.12,.18+n*.10,.13+n*.07],kd=k*(1-Math.min(1,Math.max(0,fl-.55)*4.5));return[er[0]+(q-er[0])*kd,er[1]+(q*.97-er[1])*kd,er[2]+(q*.90-er[2])*kd,ho*kd*1.1+n*.16,.80+.15*(1-kd)];},4.4,.85),
  erde:bild(512,(u,v)=>{const n=fb(u,v,6,6,2,6),g=fb(u,v,70,70,7,2),s=voro(u,v,22,8),st=s[0]<.2&&s[2]>.7,q=.33+(n-.5)*.34+(g-.5)*.18+(st?.2:0);return[q,q*.84,q*.62,n*.7+g*.3+(st?.5:0)];},3,.97),
  glas:bild(512,(u,v)=>{if(ANTD)return[.118,.122,.11,.5,.275];const a=(u+v)*8,b=(u-v)*8,X=Math.floor(a),Y=Math.floor(b),f=a-X,g=b-Y,t=ht(((X%8)+8)%8,((Y%8)+8)%8,6),bl=Math.min(f,1-f,g,1-g)<.09,n=fb(u,v,8,8,3,2);const q=.20+t*.16+(n-.5)*.10;return bl?[.17,.165,.155,.9,.62]:[q*.78,q*.84,Math.min(.19,q*.86),.35+t*.25,.24];},1.1,.3),
  stoff:bild(256,(u,v)=>{const a=Math.sin(u*Math.PI*96)*Math.sin(v*Math.PI*96),f=fb(u,v,4,4,2,4),q=.80+a*.07+(f-.5)*.3;return[q,q*.98,q*.94,a*.3+f];},1,.98)};
  /* Fernbild einer Fachwerkwand: vier Felder, ein Stockwerk */
  M.fassade=bild(512,(u,v)=>{const g=u*4,G=Math.floor(g),x=g-G,n=fb(u,v,24,24,5,3),b=Math.min(x,1-x)<.085||v<.09||v>.92||(v>.36&&v<.42),f=(G===1||G===2)&&x>.17&&x<.83&&v>.45&&v<.86,d=G%3===0&&Math.abs(x-(G?1-v:v))<.07;if(f)return[.10,.10,.09,.2,.4];if(b||d)return[.30+n*.12,.25+n*.10,.19+n*.08,.7,.9];const q=.72+n*.2;return[q,q*.98,q*.94,.4,.95];},1.6,.95);
  M.fachwand=bild(512,(u,v)=>{const g=u*4,G=Math.floor(g),x=g-G,n=fb(u,v,24,24,5,3),b=Math.min(x,1-x)<.085||v<.09||v>.92||(G%2&&v>.36&&v<.42),d=G%3===0&&Math.abs(x-(G?1-v:v))<.07;if(b||d)return[.30+n*.12,.25+n*.10,.19+n*.08,.7,.9];const q=.72+n*.2;return[q,q*.98,q*.94,.4,.95];},1.6,.95);
  M.stroh=bild(512,(u,v)=>{const h=fb(u,v,90,5,2,3),f=fb(u,v,200,12,6,2),l=fb(u,v,3,3,9,4),s=(v*3)%1,q=.42+(h-.5)*.34+(f-.5)*.30+(l-.5)*.24-(s<.1?.08:0);return[q*1.05,q*.93,q*.66,h*.6+f*.6];},2.6,.97);
  for(const k in EIGEN)if(k!=='marmorton')M[k]=EIGEN[k];ANTB=!!(EIGEN.fassade&&EIGEN.fachwand);   // Zusatzmodule (haus_antike.js) ersetzen Schichten, die ihre Epoche nicht braucht
  ARR=stapel(M);SM=stadtMat();
  M.pf=new THREE.MeshBasicMaterial({color:0x4d5a62,transparent:true,opacity:.42,depthWrite:false});}
const MASS={quader:2.1,fassade:4.32,fachwand:4.32,stroh:2.2,putz:2.6,holz:1.1,stein:2.1,ziegel:1,pflaster:3.2,erde:3,stoff:1.2,glas:1};
/* ---- Sammler ---- */
let B={},T=[new THREE.Matrix4()],W=0;const v3=new THREE.Vector3(),n3=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
const schief0=p=>W?[p[0]+.035*Math.sin(p[1]*.9+W)+.012*p[1]*Math.sin(W*3),p[1]+.04*Math.sin(p[0]*.8+W*2)+.03*Math.sin(p[2]*.7+W),p[2]+.03*Math.sin(p[1]*1.1+p[0]*.6+W)]:p;
/* WAND = [Breite, unten, oben, Versatz an den vier Ecken]: in einer Wandfläche wird der Versatz zwischen den Ecken gemittelt */
let WAND=null;const wandRahmen=(L,y0,y1,f)=>{if(!W||WAND){f();return;}const e=(x,y)=>schief0([x,y,0]).map((v,i)=>v-[x,y,0][i]);WAND=[L,y0,y1,e(0,y0),e(L,y0),e(0,y1),e(L,y1),T.length];try{f();}finally{WAND=null;}};
const schief=p=>{if(!WAND||T.length!==WAND[7])return schief0(p);const[L,y0,y1,a,b,c,d]=WAND,s=p[0]/L,t=(p[1]-y0)/(y1-y0||1);return p.map((v,i)=>v+(a[i]*(1-s)+b[i]*s)*(1-t)+(c[i]*(1-s)+d[i]*s)*t);};
const rein=(m,f)=>{T.push(T[T.length-1].clone().multiply(m));f();T.pop();},wo=(x,y,zz,ry,f)=>rein(new THREE.Matrix4().makeRotationY(ry||0).setPosition(x,y,zz),f);
let DET=0;
function q4(m,a,b,c,d,uv,col,ao){if(FOTOAN&&col===EIGEN.marmorton&&m!=='glas')m='marmor';const o=B.a||(B.a={p:[],n:[],u:[],c:[]}),lg=LAG[m],L=[a,b,c,d].map(p=>{p=schief(p);v3.set(p[0],p[1],p[2]).applyMatrix4(T[T.length-1]);return[v3.x,v3.y,v3.z];});e1.set(L[1][0]-L[0][0],L[1][1]-L[0][1],L[1][2]-L[0][2]);e2.set(L[3][0]-L[0][0],L[3][1]-L[0][1],L[3][2]-L[0][2]);n3.crossVectors(e1,e2).normalize();for(const i of[0,1,2,0,2,3]){o.p.push(...L[i]);o.n.push(n3.x,n3.y,n3.z);o.u.push(uv[i][0],uv[i][1],lg);const k=ao?ao[i]:1;o.c.push(col[0]*k,col[1]*k,col[2]*k);}}
const UVP=(m,a,b,c,d,k=0)=>{const s=MASS[m];return[[a/s+k,b/s+k],[c/s+k,b/s+k],[c/s+k,d/s+k],[a/s+k,d/s+k]];};
const UV=(m,w,h,lx)=>{const s=MASS[m],u=z(),v=z(),a=w/s,b=h/s;return lx?[[u,v],[u,v+a],[u+b,v+a],[u+b,v]]:[[u,v],[u+a,v],[u+a,v+b],[u,v+b]];};
/* Quader; Holz läuft immer mit der Faser entlang der langen Seite */
function kasten(m,x0,y0,z0,x1,y1,z1,col,ohne=''){const w=x1-x0,h=y1-y0,t=z1-z0,f=(a,b,c,d,p,q)=>q4(m,a,b,c,d,UV(m,p,q,m==='holz'&&q>p),col);
  if(!ohne.includes('v'))f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],w,h);if(!ohne.includes('h'))f([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],w,h);
  if(!ohne.includes('r'))f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],t,h);if(!ohne.includes('l'))f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],t,h);
  if(!ohne.includes('o'))f([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],w,t);if(!ohne.includes('u'))f([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],w,t);}
/* Balken in der Wandebene von (x,y) nach (X,Y) */
function balken(x,y,X,Y,b,col,z0=-.02,z1=.045){const l=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x),k=mal(col,zw(.82,1.15));rein(new THREE.Matrix4().makeRotationZ(a).setPosition(x,y,0),()=>{const w=W;W=0;kasten('holz',0,-b/2,z0,l,b/2,z1+zw(-.008,.01),k,DET?'hlrou':'h');W=w;});}
function rohr(m,r0,r1,h,n,col,offen,bauch=0){const U=MASS[m];for(let s=0;s<(bauch?4:1);s++){const S=bauch?4:1,y0=h*s/S,y1=h*(s+1)/S,R=t=>r0+(r1-r0)*t+bauch*Math.sin(t*Math.PI),a0=R(s/S),a1=R((s+1)/S);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,k=.8+ht(i,3,n)*.35;q4(m,[Math.sin(a)*a0,y0,Math.cos(a)*a0],[Math.sin(b)*a0,y0,Math.cos(b)*a0],[Math.sin(b)*a1,y1,Math.cos(b)*a1],[Math.sin(a)*a1,y1,Math.cos(a)*a1],[[y0/U,i*.13],[y0/U,i*.13+.12],[y1/U,i*.13+.12],[y1/U,i*.13]],mal(col,k));if(!offen&&s===S-1)q4(m,[0,h,0],[Math.sin(a)*a1,h,Math.cos(a)*a1],[Math.sin(b)*a1,h,Math.cos(b)*a1],[0,h,0],[[0,0],[.2,0],[.2,.2],[0,.2]],mal(col,.75));}}}
const HD=['#7a624b','#86694a','#6b594a','#8f7050'].map(lin),LADEN=['#5a6b52','#6d4a35','#4d5a63','#7a6240'].map(lin);
/* Fenster: Laibung, dunkles Inneres, Rahmen, Sprossen, Läden */
function fenster(x,y,b,h,o){if(DET){kasten('glas',x,y,-.09,x+b,y+h,-.07,[.8,.85,.8],'hlrou');const F=mal(o.holz,1.15);for(const[a,c,d,e]of[[x-.05,y-.07,x+b+.05,y],[x-.05,y+h,x+b+.05,y+h+.05],[x+b/2-.025,y,x+b/2+.025,y+h],[x-.05,y,x,y+h],[x+b,y,x+b+.05,y+h]])kasten('holz',a,c,-.08,d,e,.03,F,'hlro');if(o.laden)for(const X of[x-b/2-.05,x+b+.05])kasten('holz',X,y,0,X+b/2,y+h,.05,o.laden,'hou');return;}const t=-.17,h0=o.holz,F=mal(h0,1.2);kasten('glas',x,y,t-.02,x+b,y+h,t,[.9,.95,.9],'hlrou');
  q4('putz',[x,y,0],[x,y,t],[x,y+h,t],[x,y+h,0],UV('putz',.2,h),mal(o.putz,.55));q4('putz',[x+b,y,t],[x+b,y,0],[x+b,y+h,0],[x+b,y+h,t],UV('putz',.2,h),mal(o.putz,.55));q4('holz',[x,y+h,0],[x,y+h,t],[x+b,y+h,t],[x+b,y+h,0],UV('holz',b,.2),mal(h0,.5));
  const s=.045;kasten('holz',x,y,t,x+s,y+h,t+.05,F);kasten('holz',x+b-s,y,t,x+b,y+h,t+.05,F);kasten('holz',x,y+h-s,t,x+b,y+h,t+.05,F);kasten('holz',x,y,t,x+b,y+s,t+.05,F);kasten('holz',x+b/2-.02,y,t,x+b/2+.02,y+h,t+.045,F);kasten('holz',x,y+h*.6,t,x+b,y+h*.6+.035,t+.045,F);
  kasten('holz',x-.07,y-.07,-.02,x+b+.07,y,.09,mal(h0,1.1));
  if(o.laden){const c=mal(o.laden,zw(.8,1.2));for(const s2 of[-1,1]){const w=b/2,a=wahl([2.9,2.75,2.3,3.0]);wo(s2<0?x-.01:x+b+.01,y,.05,s2<0?-(3.1416-a)*1:(3.1416-a),()=>{const X=s2<0?-w:0;for(let i=0;i<3;i++)kasten('holz',X+i*w/3+.004,0,0,X+(i+1)*w/3-.004,h,.03,mal(c,zw(.85,1.1)));for(const q of[.18,.78])kasten('holz',X+.02,h*q,.03,X+w-.02,h*q+.07,.05,mal(c,.8));});}}}
function tuer(x,y,b,h,o,offen){if(DET){kasten('holz',x,y,-.14,x+b,y+h,-.08,mal(o.laden||o.holz,.8),'hlrou');for(const X of[x-.14,x+b])kasten('holz',X,y,-.1,X+.14,y+h,.07,o.holz,'hou');kasten('holz',x-.18,y+h,-.1,x+b+.18,y+h+.17,.08,o.holz,'h');return;}const t=-.22;kasten('glas',x,y,t-.35,x+b,y+h,t-.33,[.7,.6,.5],'hlrou');for(const X of[x-.14,x+b])kasten('holz',X,y,-.1,X+.14,y+h,.07,mal(o.holz,1.1));kasten('holz',x-.18,y+h,-.1,x+b+.18,y+h+.17,.08,mal(o.holz,1.05));for(const X of[x,x+b])q4('stein',[X,y,-.1],[X,y,t-.33],[X,y+h,t-.33],[X,y+h,-.1],UV('stein',.4,h),[.35,.33,.3]);
  kasten('stein',x-.16,y-.16,-.25,x+b+.16,y,.32,[.8,.78,.74]);
  wo(x,y,t+.08,offen?1.15:0,()=>{const c=mal(o.laden||o.holz,.95);for(let i=0;i<5;i++)kasten('holz',i*b/5+.004,.02,-.03,(i+1)*b/5-.004,h-.02,.02,mal(c,zw(.8,1.15)));for(const q of[.16,.78])kasten('holz',.03,h*q,.02,b-.05,h*q+.09,.045,mal(c,.7));kasten('glas',b-.14,h*.46,.02,b-.09,h*.52,.06,[1,1,1]);});}
/* Fachwerkfeld: Schwelle, Rähm, Ständer rund alle Meter, Riegel, Streben, Gefache */
function fachwerk(w,h,o,fen,einfach){const n=Math.max(2,Math.round(w/1.08)),g=w/n,H=o.holz,b=.19,ri=h*.40;const auf=new Set();if(fen)for(let i=0;i<n;i++)if((i%2===(n>4?1:0)&&i<n)||(n>5&&i===n-2)||fen===2)auf.add(i);
  for(let i=0;i<n;i++){const uk=z(),x0=i*g,x1=x0+g,c=mal(o.putz,zw(.90,1.07)),t=.0;const f=(a,b2,c2,d)=>c2>a&&d>b2&&q4('putz',[a,b2,t],[c2,b2,t],[c2,d,t],[a,d,t],UVP('putz',a,b2,c2,d,uk),c,[b2<.3?.72:1,b2<.3?.72:1,d>h-.3?.62:1,d>h-.3?.62:1]);
    if(auf.has(i)){const fw=Math.min(g-.24,.78),fh=Math.min(h*.42,1.05),fx=x0+(g-fw)/2,fy=ri+.13;f(x0,0,x1,fy);f(x0,fy,fx,fy+fh);f(fx+fw,fy,x1,fy+fh);f(x0,fy+fh,x1,h);fenster(fx,fy,fw,fh,o);}else f(x0,0,x1,h);}
  for(let i=0;i<=n;i++)balken(i===0?b/2:i===n?w-b/2:i*g,0,i===0?b/2:i===n?w-b/2:i*g+zw(-.03,.03),h,b+zw(-.025,.03),H);
  for(let i=0;i<n;i++)if(!einfach||i%2)balken(i*g+b/2,ri,(i+1)*g-b/2,ri+zw(-.03,.03),.15,H,-.02,.035);
  const st=o.muster;for(const s of[0,1]){const i=s?n-1:0;if(auf.has(i))continue;const a=s?w-b:b,e=s?w-g:g;balken(a,.12,e+(s?.05:-.05),h-.14,.16,H,-.02,.05);if(st===1)balken(e,.12,a,h-.14,.16,H,-.02,.03);}
  if(st===2)for(let i=1;i<n-1;i++)if(!auf.has(i)||ri>.9){balken(i*g+.08,.12,(i+1)*g-.08,ri-.08,.12,H,-.02,.03);balken((i+1)*g-.08,.12,i*g+.08,ri-.08,.12,H,-.02,.022);}
  balken(0,.1,w,.1,.22,H,-.02,.075);balken(0,h-.09,w,h-.09,.2,H,-.02,.065);}
/* Dach: echte Ziegelreihen als Stufen, First hängt durch */
function dach(w,d,y,st,o,ueb=.45){const hb=w/2,Hh=hb*st,l0=Math.hypot(hb,Hh),l=l0+ueb/Math.cos(Math.atan(st))*.75,mt=o.stroh?'stroh':'ziegel',R=Math.round(l/.19),nz=Math.max(4,Math.round(d/1.2)),v0=o.stufen?-.06:.5,L=d+v0+(o.stufen?-.06:.12),ho=t=>y+Hh+.12-.16*Math.sin(t*Math.PI)*Math.min(1,d/9);
  if(DET||o.stroh){const nz2=DET===2?1:o.stroh&&!DET?8:4,nr=DET===2?2:o.stroh&&!DET?5:4,uo=[z(),z(),z(),z(),z()],vo=[z(),z(),z(),z(),z()].map(q=>o.stroh?q:Math.floor(q*6)/6),dk=o.stroh?.28:.05,sc=o.stroh?1/2.2:1/2.1,sv=o.stroh?1/2.2:1/1.14;for(const s of[-1,1])for(let r=0;r<nr;r++)for(let i=0;i<nz2;i++){const P=(a,t,he)=>{const k=a/l0,wb=o.stroh?.10*Math.sin(t*7+a*2+W):0;return[hb+s*hb*k,ho(t)-Hh*k+he+wb,v0-t*L];},a0=r/nr*l,a1=(r+1)/nr*l,t0=i/nz2,t1=(i+1)/nz2,he=dk*.8,A=P(a1,t0,he),Bq=P(a1,t1,he),C=P(a0,t1,he),D=P(a0,t0,he),U0=t0*L*sc+uo[r%5]+(s>0?.37:0),U1=t1*L*sc+uo[r%5]+(s>0?.37:0),c=mal(o.dach,zw(.95,1.04));q4(mt,...(s>0?[A,Bq,C,D]:[Bq,A,D,C]),s>0?[[U0,vo[r%5]-a1*sv],[U1,vo[r%5]-a1*sv],[U1,vo[r%5]-a0*sv],[U0,vo[r%5]-a0*sv]]:[[U1,vo[r%5]-a1*sv],[U0,vo[r%5]-a1*sv],[U0,vo[r%5]-a0*sv],[U1,vo[r%5]-a0*sv]],c);
      if(r===nr-1&&DET<2){const E=P(a1,t0,he-dk),F=P(a1,t1,he-dk);q4(mt,...(s>0?[E,F,Bq,A]:[F,E,A,Bq]),[[U0,0],[U1,0],[U1,dk*sv],[U0,dk*sv]],mal(c,.55));}if(o.stroh&&DET<2&&(i===0||i===nz2-1)){const q=i?t1:t0,e0=P(a0,q,he-dk),e1=P(a1,q,he-dk),f0=P(a0,q,he),f1=P(a1,q,he);q4(mt,e0,e1,f1,f0,[[0,0],[.6,0],[.6,.12],[0,.12]],mal(c,.7));}}
    if(DET<2&&!o.stroh)kasten('ziegel',hb-.13,y+Hh+.05,v0-L,hb+.13,y+Hh+.17,v0,mal(o.dach,.68),'u');if(DET)return y+Hh;}
  if(!o.stroh)for(const s of[-1,1])for(let r=0;r<R;r++){const a0=r/R*l,a1=(r+1)/R*l+.035,P=(a,t,he)=>{const k=a/l0;return[hb+s*hb*k,ho(t)-Hh*k+he+.05*Math.max(0,k-.8),v0-t*L];},u=z(),vv=Math.floor(z()*6)/6;const c=mal(o.dach,zw(.94,1.05));
    for(let i=0;i<nz;i++){const t0=i/nz,t1=(i+1)/nz,U0=u+t0*L/2.1,U1=u+t1*L/2.1,A=P(a1,t0,.045),Bq=P(a1,t1,.045),C=P(a0,t1,.0),D=P(a0,t0,.0),k=.96+.08*ht(r,i,s+5);q4('ziegel',...(s>0?[A,Bq,C,D]:[Bq,A,D,C]),s>0?[[U0,vv+.02],[U1,vv+.02],[U1,vv+.15],[U0,vv+.15]]:[[U1,vv+.02],[U0,vv+.02],[U0,vv+.15],[U1,vv+.15]],mal(c,k));const A2=P(a1,t0,.012),B2=P(a1,t1,.012);q4('ziegel',...(s>0?[A2,B2,Bq,A]:[B2,A2,A,Bq]),[[U0,vv+.02],[U1,vv+.02],[U1,vv+.03],[U0,vv+.03]],mal(c,.34));}}
  if(!o.stroh)for(let i=0;i<Math.round(L/.36);i++){const n=Math.round(L/.36),t=i/n,zz=v0-t*L;rein(new THREE.Matrix4().makeRotationX(-Math.PI/2+.05).setPosition(hb,ho(t)-.03,zz),()=>{const w0=W;W=0;for(let k=0;k<5;k++){const a=-1.5+k*.6,b=a+.6,r=.135,c=mal(o.dach,.62+.14*ht(i,2,3)),uu=ht(i,5,1)*.8;q4('ziegel',[Math.sin(a)*r,0,-Math.cos(a)*r*-1],[Math.sin(b)*r,0,Math.cos(b)*r],[Math.sin(b)*.12,.4,Math.cos(b)*.12],[Math.sin(a)*.12,.4,Math.cos(a)*.12],[[uu+.012,.045],[uu+.052,.045],[uu+.052,.13],[uu+.012,.13]],c);}W=w0;});}
  /* Sparren, Traufbretter, Windbretter */
  const H=mal(o.holz,1.05);for(const s of[-1,1]){const w1=Math.atan2(Hh,hb);for(let q=0;q<=Math.floor(d/.8);q++){const zz=-.1-q*.8;if(zz<-d)break;rein(new THREE.Matrix4().makeRotationZ(s>0?-w1:Math.PI+w1).setPosition(hb,y+Hh-.12,zz),()=>{const w0=W;W=0;kasten('holz',l0-.25,s>0?-.13:.01,-.06,l-.06,s>0?-.01:.13,.06,H);W=w0;});}
    for(const zz of[v0-.03]){rein(new THREE.Matrix4().makeRotationZ(s>0?-w1:Math.PI+w1).setPosition(hb,y+Hh+.05,zz),()=>{const w0=W;W=0;if(s>0)kasten('holz',0,-.24,-.02,l+.02,.0,.03,mal(o.holz,1.1));else kasten('holz',0,-.0,-.02,l+.02,.24,.03,mal(o.holz,1.1));W=w0;});}}
  return y+Hh;}
/* Giebeldreieck mit Balken */
function giebel(w,h,o,luke){if(DET===2||o.stufen){q4(o.stufen?o.mauer||'stein':'fachwand',[0,0,0],[w,0,0],[w/2,h,0],[w/2,h,0],[[0,0],[w/4.32,0],[w/8.64,h/2.5],[w/8.64,h/2.5]],o.stufen?[.80,.76,.68]:o.putz);if(o.stufen)stufen(w,h,o);return;}const n=6,H=o.holz;for(let r=0;r<n;r++){const y0=h*r/n,y1=h*(r+1)/n,a=w/2*r/n,b=w/2*(r+1)/n;q4('putz',[a,y0,0],[w-a,y0,0],[w-b,y1,0],[b,y1,0],[[a/2.6,y0/2.6],[(w-a)/2.6,y0/2.6],[(w-b)/2.6,y1/2.6],[b/2.6,y1/2.6]],mal(o.putz,.97),r>n-3?[.7,.7,.55,.55]:null);}
  balken(0,.1,w,.1,.2,H,-.02,.07);const ke=h*.46,ab=t=>w/2*t/h+.12;balken(ab(ke),ke,w-ab(ke),ke,.18,H,-.02,.06);const m=Math.max(4,Math.round(w/1.15));for(let i=1;i<m;i++){const x=w*i/m,t=Math.min(x,w-x)*2/w*h-.12;if(t>.35)balken(x,.1,x,luke&&Math.abs(x-w/2)<.5?Math.min(t,ke):t,.16,H);}
  {const e=.17*Math.hypot(1,h/(w/2)),k=e/(h/(w/2));balken(k,.02,w/2,h-e,.2,H,-.02,.07);balken(w-k,.02,w/2,h-e,.2,H,-.02,.07);}balken(w*.2,.15,w*.34,ke-.08,.14,H);balken(w*.8,.15,w*.66,ke-.08,.14,H);
  if(luke){const y=ke+.12,b=.85,hh=Math.min(1.15,h*.3);kasten('glas',w/2-b/2,y,.0,w/2+b/2,y+hh,.012,[.8,.7,.6],'hlrou');for(const s of[-1,1])kasten('holz',w/2+s*b/2-.06,y,-.02,w/2+s*b/2+.06,y+hh,.07,H);kasten('holz',w/2-b/2-.1,y+hh,-.02,w/2+b/2+.1,y+hh+.12,.08,H);wo(w/2-b/2,y,.05,-2.2,()=>{for(let i=0;i<3;i++)kasten('holz',i*.28,0,0,i*.28+.27,hh,.03,mal(o.holz,zw(1.2,1.6)));});
    kasten('holz',w/2-.07,h*.80,-.3,w/2+.07,h*.80+.15,1.15,mal(H,1.1));kasten('stoff',w/2-.012,h*.80-1.5,1.0,w/2+.012,h*.8,1.024,[.5,.42,.3]);}}
function steinwand(w,h,o){const S=[.80,.76,.68],n=Math.max(2,Math.round(w/1.9)),g=w/n,b=.95,fh=1.35,fy=.65,uk=z();const f=(a,c,d,e)=>q4('stein',[a,c,0],[d,c,0],[d,e,0],[a,e,0],UVP('stein',a,c,d,e,uk),S,[1,1,e>h-.2?.7:1,e>h-.2?.7:1]);
  for(let i=0;i<n;i++){const X=i*g,x=X+(g-b)/2;f(X-.01,0,X+g+.01,fy);f(X-.01,fy,x,fy+fh);f(x+b,fy,X+g+.01,fy+fh);f(X-.01,fy+fh,X+g+.01,h);fenster(x,fy,b,fh,{...o,putz:S,laden:null,holz:[.62,.58,.50]});kasten('stein',x+b/2-.06,fy,-.1,x+b/2+.06,fy+fh,.04,mal(S,1.1),'hou');kasten('stein',x-.14,fy+fh,-.04,x+b+.14,fy+fh+.17,.07,mal(S,1.1),'h');}
  kasten('stein',-.03,h-.16,-.02,w+.03,h+.02,.10,mal(S,1.12),'h');}
/* Ein ganzes Haus: Front z=0 nach +z, Breite w, Tiefe d */
function stufen(w,h,o){const mt=o.mauer||'stein',S=o.mauer?[1,.93,.80]:[.80,.76,.68],n=5;for(let i=0;i<n;i++){const a=w/2*i/n,y1=h*(i+1)/n+.42;for(const s of[0,1]){const x0=s?w-a-w/2/n:a,x1=x0+w/2/n;kasten(mt,x0,h*i/n-.1,-.28,x1,y1,.06,S,DET?'hu':'u');kasten(mt,x0-.05,y1,-.33,x1+.05,y1+.10,.11,mal(S,1.08),'u');}}if(DET<2)for(const[x,y]of[[w/2,h*.52],[w/2-1,h*.18],[w/2+1,h*.18]]){kasten('glas',x-.3,y,.05,x+.3,y+.95,.07,[1,1,1],'hlrou');kasten('stein',x-.4,y-.1,.05,x+.4,y,.14,S);kasten('stein',x-.4,y+.95,.05,x+.4,y+1.07,.12,S);}}
function hausFern(w,d,ge,o){W=0;const h0=o.eg||2.75,k=o.vor==null?.38:o.vor,c=o.putz,S=[.80,.76,.68];let y=0,v=0;const ring=(m,y0,y1,vv,col)=>{const u=m==='fassade'?1/4.32:1/2.1,g=m==='fassade'?[0,1]:[y0/2.1,y1/2.1],f=(a,b,L)=>q4(m,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[[0,g[0]],[L*u,g[0]],[L*u,g[1]],[0,g[1]]],col);const m0=m;f([0,vv],[w,vv],w);f([w,-d],[0,-d],w);if(m==='fassade')m='fachwand';f([w,vv],[w,-d],d+vv);f([0,-d],[0,vv],d+vv);m=m0;};
  ring(o.steinEG||o.stein?'stein':'fassade',0,h0,0,o.steinEG||o.stein?mal(S,.9):c);y=h0;for(let g=0;g<ge;g++){v+=k;const h=(g?2.35:2.5)+.17;ring(o.stein?'stein':'fassade',y,y+h,v,o.stein?S:c);y+=h;}
  if(o.traufe){const D=d+v;rein(new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(0,0,v),()=>dachT(D,w,y,o.steil,o));}else{const Hh=w/2*o.steil;wo(0,y,v+.02,0,()=>giebel(w,Hh,o,0));wo(0,0,v,0,()=>dach(w,d+v,y,o.steil,o));wo(w,y,-d,Math.PI,()=>giebel(w,Hh,o,0));const sx=w*.72,sy=y+w*.28*o.steil;kasten('stein',sx-.31,sy-.6,-d*.55-.31,sx+.31,sy+2,-d*.55+.31,[.80,.62,.52],'u');}
  if(o.stein){const n=Math.max(2,Math.round(w/1.9)),g=w/n;for(let e=0;e<ge;e++)for(let i=0;i<n;i++)kasten('glas',i*g+(g-.95)/2,h0+.17+e*2.6+.65,v,i*g+(g+.95)/2,h0+.17+e*2.6+2,v+.03,[.9,.9,.9],'hlrou');}
  return y;}
function haus(w,d,ge,o){if(DET===2)return hausFern(w,d,ge,o);W=1+z()*6;const h0=o.eg||2.75,k=o.vor==null?.38:o.vor;let y=0;const S=[.80,.76,.68];
  /* Erdgeschoss */
  const so=.45;const eg=o.steinEG,wand=eg?'stein':'putz',cw=eg?S:o.putz;
  const oeff=[],tb=1.0,tx=o.tuer==='r'?w-tb-.55:.55;oeff.push([tx,.16,tb,2.0,'t']);if(o.laden_eg){const lb=Math.min(1.9,w-tb-1.7),lx=o.tuer==='r'?.55:w-lb-.55;oeff.push([lx,.95,lb,1.25,'l']);}else for(let x=o.tuer==='r'?.6:2.3;x+.8<(o.tuer==='r'?w-2:w-.4);x+=1.7)oeff.push([x,1.1,.72,.95,'f']);
  oeff.sort((a,b)=>a[0]-b[0]);let X=0;const uk=z(),st=(a,b,c,dd)=>{if(c-a<.01||dd-b<.01)return;a-=.02;c+=.02;const s0=b<so?Math.min(so,dd):b;if(b<so){q4('stein',[a,b,.06],[c,b,.06],[c,s0,.06],[a,s0,.06],UVP('stein',a,b,c,s0,uk),mal(S,.78),[.5,.5,.95,.95]);q4('stein',[a,s0,.06],[c,s0,.06],[c,s0,0],[a,s0,0],UV('stein',c-a,.06),S);}if(dd>s0)q4(wand,[a,s0,0],[c,s0,0],[c,dd,0],[a,dd,0],UVP(wand,a,s0,c,dd,uk),cw,[.8,.8,dd>h0-.2?.55:1,dd>h0-.2?.55:1]);};
  for(const[a,b,c,e]of oeff){st(X,0,a,h0);st(a,0,a+c,b);st(a,b+e,a+c,h0);X=a+c;}st(X,0,w,h0);
  for(const[a,b,c,e,t]of oeff){if(t==='t')tuer(a,b,c,e,o,o.offen);else if(t==='f')fenster(a,b,c,e,o);else{kasten('glas',a,b,-.6,a+c,b+e,-.58,[1.3,1.0,.7],'hlrou');for(const q of[a,a+c])q4(wand,[q,b,0],[q,b,-.58],[q,b+e,-.58],[q,b+e,0],UV(wand,.6,e),mal(cw,.4));q4('holz',[a,b,-.58],[a+c,b,-.58],[a+c,b,0],[a,b,0],UV('holz',c,.6),o.holz);kasten('holz',a-.12,b+e,-.05,a+c+.12,b+e+.17,.08,o.holz);
      rein(new THREE.Matrix4().makeRotationX(.05).setPosition(a,b-.05,.02),()=>{for(let i=0;i<4;i++)kasten('holz',0,0,i*.17,c,.04,i*.17+.165,mal(lin('#7a5c3c'),zw(.8,1.2)));});for(const q of[a+.15,a+c-.15])balken(q,b-.7,q,b-.05,.06,o.holz,.02,.6);
      if(!DET)for(let i=0;i<7;i++)wo(a+.2+i*(c-.4)/6,b,.18+z()*.3,z()*3,()=>o.ware?.(i));
      rein(new THREE.Matrix4().makeRotationX(-1.0).setPosition(a-.05,b+e+.12,.03),()=>{for(let i=0;i<6;i++)kasten('holz',0,0,-.0+i*.0,0,0,0,o.holz);for(let i=0;i<8;i++)kasten('holz',i*(c+.1)/8+.004,0,0,(i+1)*(c+.1)/8-.004,.95,.025,mal(lin('#6b5238'),zw(.75,1.2)));});}}
  if(!eg){for(let x=0;x<=w+.01;x+=w/Math.round(w/1.3)){if(oeff.some(q=>x>q[0]-.1&&x<q[0]+q[2]+.1))continue;balken(Math.min(w-.1,Math.max(.1,x)),so,Math.min(w-.1,Math.max(.1,x)),h0,.2,o.holz);}}else if(!DET)for(const x of[0,w-.42])for(let i=0;i<Math.floor((h0-so)/.4);i++)kasten('stein',x+(i%2?0:(x?.12:0)),so+i*.4+.01,-.02,x+(i%2?.42:(x?.42:.30)),so+i*.4+.39,.05,mal(S,zw(.92,1.12)));
  const seite=(X0,ry,Dp,y0,h,zv)=>wo(X0,y0,zv,ry,()=>{if(y0<.1||o.stein)q4('stein',[0,0,0],[Dp,0,0],[Dp,h,0],[0,h,0],UV('stein',Dp,h),mal(S,.8));else{fachwerk(Dp,h,o,0,1);kasten('holz',0,-.24,-.05,Dp,.02,.05,mal(o.holz,.9));}});
  balken(0,h0-.05,w,h0-.05,.2,o.holz,-.05,.07);let vor=0;seite(w,Math.PI/2,d,0,h0,0);seite(0,-Math.PI/2,d,0,h0,-d);const rueck=(y0,h,g)=>wo(w,y0,-d,Math.PI,()=>{if(g<0||o.stein){q4('stein',[0,0,0],[w,0,0],[w,h,0],[0,h,0],UV('stein',w,h),mal(S,.86));if(g<0)kasten('holz',w*.4,0,-.02,w*.4+1.0,1.95,.05,mal(o.holz,.9),'hu');}else fachwerk(w,h,o,1,1);kasten('holz',0,h-.12,-.05,w,h+.14,.05,mal(o.holz,.9),'hu');});rueck(0,h0,-1);y=h0;
  for(let g=0;g<ge;g++){const h=g?2.35:2.5,v1=vor+k;/* Balkenköpfe unter der Vorkragung */
    if(DET&&k)kasten('holz',0,y-.02,vor-.02,w,y+.17,v1+.03,mal(o.holz,.7),'hlr');
    if(k&&!DET)for(let i=0,n=Math.round(w/.62);i<=n;i++){const x=.09+(w-.18)*i/n;kasten('holz',x-.085,y-.02,vor-.3,x+.085,y+.17,v1+.05,mal(o.holz,zw(.85,1.2)));}
    q4('holz',[0,y-.15,vor-.27],[w,y-.15,vor-.27],[w,y+.25,vor-.27],[0,y+.25,vor-.27],UV('holz',w,.4),mal(o.holz,.25));
    q4('holz',[0,y+.17,vor-.02],[w,y+.17,vor-.02],[w,y+.17,v1],[0,y+.17,v1],UV('holz',w,k||.01),mal(o.holz,.6));
    if(k&&o.knagge)for(const x of[.12,w/2,w-.12])rein(new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(x,0,vor),()=>{const w0=W;W=0;balken(-.0,y-.5,k,y-.02,.13,o.holz,-.07,.07);W=w0;});
    y+=.17;vor=v1;wo(0,y,vor,0,()=>o.stein?steinwand(w,h,o):fachwerk(w,h,o,1));seite(w,Math.PI/2,d+vor,y,h,vor);seite(0,-Math.PI/2,d+vor,y,h,-d);rueck(y,h,g);y+=h;}
  /* Dach: Giebel zur Straße oder Traufe zur Straße */
  if(o.traufe){const D=d+vor;rein(new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(0,0,vor),()=>{const s=o.steil;W=0;dachT(D,w,y,s,o);});}
  else{const Hh=w/2*o.steil;wo(0,y,vor+.02,0,()=>giebel(w,Hh,o,o.luke));wo(0,0,vor,0,()=>dach(w,d+vor,y,o.steil,o));wo(w,y,-d,Math.PI,()=>giebel(w,Hh,o,0));
    const sx=w*.72,sy=y+w*.28*o.steil;schorn(sx,sy,-d*.55,o);}
  W=0;return y;}
function dachT(D,w,y,s,o){/* First längs der Straße: lokal x=Tiefe (nach hinten), z=Breite */wo(0,0,w,0,()=>dach(D,w,y,s,o,.5));for(const[zz,r]of[[w,0],[0,1]])wo(r?D:0,y,zz,r?Math.PI:0,()=>giebel(D,D/2*s,o,0));schorn(D*.62,y+D*.38*s,w*.3,o);
  /* Gauben */for(const t of o.gaube||[]){const gx=D*.16,gy=y+gx*s,b=1.15;wo(gx-.35,gy-.25,w*t+b/2,-Math.PI/2,()=>{const h=1.15;fachwerkKlein(b,h,o);for(const X of[0,b])q4('putz',[X,0,0],[X,0,-1.5],[X,h,-1.5],[X,h,0],UV('putz',1.5,h),mal(o.putz,.7));wo(0,h,.02,0,()=>giebel(b,b*.5,o,0));dach(b,1.4,h,1,o,.22);});}}
function fachwerkKlein(b,h,o){const f=.5,x=(b-f)/2;q4('putz',[0,0,0],[x,0,0],[x,h,0],[0,h,0],UV('putz',x,h),o.putz);q4('putz',[x+f,0,0],[b,0,0],[b,h,0],[x+f,h,0],UV('putz',x,h),o.putz);q4('putz',[x,0,0],[x+f,0,0],[x+f,.25,0],[x,.25,0],UV('putz',f,.25),o.putz);fenster(x,.25,f,.68,{...o,laden:null});q4('putz',[x,.93,0],[x+f,.93,0],[x+f,h,0],[x,h,0],UV('putz',f,.2),o.putz);for(const X of[.07,b-.07])balken(X,0,X,h,.14,o.holz);balken(0,.07,b,.07,.14,o.holz);balken(0,h-.07,b,h-.07,.14,o.holz);}
const RAUCH=[];function schorn(x,y,zz,o){const b=.62,h=1.9;kasten('stein',x-b/2,y-1,zz-b/2,x+b/2,y+h,zz+b/2,[.82,.62,.50]);kasten('stein',x-b/2-.07,y+h,zz-b/2-.07,x+b/2+.07,y+h+.13,zz+b/2+.07,[.7,.66,.6]);if(!DET)kasten('erde',x-.2,y+h+.13,zz-.2,x+.2,y+h+.14,zz+.2,[.10,.09,.08]);v3.set(x,y+h+.2,zz).applyMatrix4(T[T.length-1]);if(!DET)RAUCH.push(v3.toArray());}
/* ---- Kleinteile ---- */
const HO=lin('#8a6a45');
function fass(x,zz,s=1,lie){wo(x,lie?.33*s:0,zz,z()*6,()=>rein(lie?new THREE.Matrix4().makeRotationZ(1.57):new THREE.Matrix4(),()=>{rohr('holz',.27*s,.27*s,.9*s,14,HO,0,.075*s);for(const q of[.1,.27,.66,.82])wo(0,q*.9*s,0,0,()=>rohr('glas',(.285+.07*Math.sin(q*3.1))*s,(.285+.07*Math.sin(q*3.1))*s,.045,14,[1.6,1.5,1.4],1));}));}
function kiste(x,zz,b,h,ry,y=0){wo(x,y,zz,ry,()=>{for(let i=0;i<4;i++)for(const s of[0,1]){kasten('holz',-b/2,i*h/4+.005,s?b/2-.025:-b/2,b/2,(i+1)*h/4-.005,s?b/2:-b/2+.025,mal(HO,zw(.8,1.2)));kasten('holz',s?b/2-.025:-b/2,i*h/4+.005,-b/2,s?b/2:-b/2+.025,(i+1)*h/4-.005,b/2,mal(HO,zw(.8,1.2)));}kasten('holz',-b/2,h*.5,-b/2,b/2,h*.52,b/2,mal(HO,.5));});}
function kugel(m,x,y,zz,r,c,fl=1){wo(x,y,zz,0,()=>{const N=8,K=5;for(let j=0;j<K;j++)for(let i=0;i<N;i++){const p=(a,b)=>{const t=b/K*Math.PI,f=a/N*6.2832;return[Math.sin(t)*Math.sin(f)*r,-Math.cos(t)*r*fl,Math.sin(t)*Math.cos(f)*r];};q4(m,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[[0,0],[.1,0],[.1,.1],[0,.1]],mal(c,.65+.5*j/K));}});}
function korb(x,zz,c,y=0,s=1){wo(x,y,zz,0,()=>{rohr('holz',.2*s,.28*s,.26*s,12,lin('#a58453'),1);wo(0,.18*s,0,0,()=>rohr('stoff',.24*s,.02,.02,12,mal(c,.5)));for(let i=0;i<13;i++){const a=i*2.4,r=.055*Math.sqrt(i)*s;kugel('putz',Math.sin(a)*r,(.27-i*.004)*s,Math.cos(a)*r,.065*s,mal(c,zw(.7,1.2)));}});}
function sack(x,zz,h=.7,lie){const c=lin(wahl(['#a8946c','#9c8a68','#b5a27c']));wo(x,0,zz,z()*6,()=>rein(lie?new THREE.Matrix4().makeRotationZ(1.45).setPosition(0,.2,0):new THREE.Matrix4(),()=>{rohr('stoff',.2,.1,h,10,c,0,.12);wo(0,h,0,0,()=>rohr('stoff',.05,.13,.13,8,c,1));}));}
function rad(x,y,zz,r,ry){wo(x,y,zz,ry,()=>{const N=18;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(w,q,t)=>[Math.sin(w)*q,Math.cos(w)*q,t];for(const[t,s]of[[.04,1],[-.04,-1]])q4('holz',p(a,r-.09,t),p(b,r-.09,t),p(b,r,t),p(a,r,t),[[0,0],[.3,0],[.3,.1],[0,.1]],HO);q4('glas',p(a,r,-.04),p(b,r,-.04),p(b,r,.04),p(a,r,.04),[[0,0],[1,0],[1,1],[0,1]],[2,1.8,1.6]);q4('holz',p(a,r-.09,-.04),p(b,r-.09,-.04),p(b,r-.09,.04),p(a,r-.09,.04),[[0,0],[.3,0],[.3,.1],[0,.1]],mal(HO,.7));}for(let i=0;i<8;i++)rein(new THREE.Matrix4().makeRotationZ(i*.7854),()=>kasten('holz',.05,-.022,-.022,r-.06,.022,.022,HO));rein(new THREE.Matrix4().makeRotationX(1.57).setPosition(0,0,-.1),()=>rohr('holz',.09,.08,.2,10,HO));});}
function karren(x,zz,ry,kipp){wo(x,0,zz,ry,()=>rein(new THREE.Matrix4().makeRotationZ(kipp||0).setPosition(0,.62,0),()=>{for(let i=0;i<6;i++)kasten('holz',-1.05,0,-.55+i*.185,1.05,.045,-.55+i*.185+.175,mal(HO,zw(.75,1.15)));for(const s of[-.57,.55]){kasten('holz',-1.05,.12,s,1.05,.27,s+.03,mal(HO,.95));kasten('holz',-1.05,.33,s,1.05,.45,s+.03,mal(HO,.85));for(const q of[-1,-.35,.35,1])kasten('holz',q-.03,-.05,s-.01,q+.03,.5,s+.05,mal(HO,.8));}for(const s of[-.42,.4])kasten('holz',.9,-.03,s,2.5,.05,s+.07,mal(HO,.9));kasten('holz',-.05,-.12,-.75,.05,-.02,.75,mal(HO,.7));for(const s of[-.72,.72])rad(0,-.06,s,.56,0);}));}
function leine(a,b){const n=22,h=t=>-.35*Math.sin(t*Math.PI),P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h(t),a[2]+(b[2]-a[2])*t];for(let i=0;i<n;i++){const p=P(i/n),q=P((i+1)/n);q4('holz',p,q,[q[0],q[1]+.02,q[2]],[p[0],p[1]+.02,p[2]],[[0,0],[.1,0],[.1,.02],[0,.02]],[.5,.45,.36]);}
  let t=.12;while(t<.84){const br=zw(.07,.13),c=lin(wahl(['#cfc6b2','#b9ab8f','#8f9a94','#a67f63','#d6cfbf','#77808a'])),l=zw(.6,1.1),N=6,K=4;for(let i=0;i<N;i++)for(let k=0;k<K;k++){const f=(u,v)=>{const p=P(t+br*u);return[p[0]+Math.sin(u*9+v*2)*.03*v,p[1]-l*v,p[2]+Math.sin(u*14+v)*.07*v+.12*v*v];};const u0=i/N,u1=(i+1)/N,v0=k/K,v1=(k+1)/K;q4('stoff',f(u0,v1),f(u1,v1),f(u1,v0),f(u0,v0),[[u0,1-v1],[u1,1-v1],[u1,1-v0],[u0,1-v0]],mal(c,.85+.2*Math.sin(u0*14)));}t+=br+zw(.02,.06);}}
function scheite(x,zz,b,h,ry){wo(x,0,zz,ry,()=>{for(let r=0;r<h/.14;r++)for(let i=0;i<b/.15;i++)rein(new THREE.Matrix4().makeRotationX(1.57).setPosition(i*.15+(r%2)*.07,.07+r*.125,-.2),()=>rohr('holz',zw(.055,.075),zw(.055,.075),zw(.42,.5),6,mal(HO,zw(.6,1.1))));});}
function schild(x,y,zz,ry,c,form){wo(x,y,zz,ry,()=>{kasten('glas',-.02,0,0,.02,.04,.95,[2,1.8,1.5]);kasten('glas',-.015,-.32,.0,.015,-.29,.03,[2,2,2]);for(const q of[.35,.8])kasten('glas',-.008,-.12,q,.008,0,q+.016,[2,2,2]);kasten('holz',-.025,-.62,.26,.025,-.12,.89,c);kasten('holz',-.03,-.64,.24,.03,-.60,.91,mal(c,.5));kasten('holz',-.03,-.14,.24,.03,-.10,.91,mal(c,.5));
  for(const s of[-.035,.035])wo(s,-.37,.575,s<0?-1.57:1.57,()=>{const g=[1.0,.72,.28];if(form==='brezel')for(let i=0;i<16;i++){const a=i/16*6.28,b=a+.4,r=(t)=>[Math.sin(t)*.17,Math.cos(t*1)*.11+.03*Math.cos(3*t),0];const p=r(a),q=r(b);balken(p[0],p[1],q[0],q[1],.035,mal(g,1.2),-.005,.012);}else{balken(-.0,-.17,0,.1,.04,mal(g,1),-.004,.012);balken(-.13,.12,.13,.12,.10,mal(g,1),-.004,.014);}});});}
function huhn(x,zz,ry,c){wo(x,0,zz,ry,()=>{kugel('stoff',0,.2,0,.13,c,.85);kugel('stoff',0,.36,.13,.055,c);rein(new THREE.Matrix4().makeRotationX(-.7).setPosition(0,.24,-.1),()=>rohr('stoff',.07,.02,.2,6,mal(c,.7)));rein(new THREE.Matrix4().makeRotationX(.5).setPosition(0,.22,.08),()=>rohr('stoff',.07,.04,.13,6,c));kasten('putz',-.01,.35,.17,.01,.37,.215,[.8,.5,.12]);kasten('putz',-.008,.4,.1,.008,.44,.17,[.6,.05,.03]);for(const s of[-.04,.04])kasten('putz',s-.008,0,-.01,s+.008,.12,.006,[.7,.45,.12]);});}
