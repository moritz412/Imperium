/* ===================== RENDER (Three.js) ===================== */
const canvas=$('#gl');
/* Farbstimmung (22.12.): erwachsener, rauer Look für Karte und Schlacht – gedeckte Farben (Grün am stärksten), mehr Kontrast, kühle Schatten, warme Lichter.
   Eine Funktion am Ende aller eingebauten Materialien (Three.js-Baustein encodings_fragment), keine zusätzliche Bildnachbearbeitung. */
const STIMMUNG='vec3 stimmung(vec3 g){float l=dot(g,vec3(.299,.587,.114));float gr=max(0.,g.g-max(g.r,g.b)),ge=max(0.,min(g.r,g.g)-g.b);g=mix(vec3(l),g,clamp(.88-gr*1.5-ge*.42-max(0.,g.r-max(g.g,g.b))*.62,.3,1.));l=dot(g,vec3(.299,.587,.114));g*=mix(vec3(.93,.98,1.07),vec3(1.035,1.,.945),smoothstep(.12,.72,l));g=mix(g,g*g*(3.-2.*g),.34);return clamp(g*.985,0.,1.);}\n';
if(!THREE.ShaderChunk._stimmung){THREE.ShaderChunk._stimmung=1;THREE.ShaderChunk.common=THREE.ShaderChunk.common+'\n'+STIMMUNG;THREE.ShaderChunk.encodings_fragment=THREE.ShaderChunk.encodings_fragment+'\ngl_FragColor.rgb=stimmung(gl_FragColor.rgb);';}
/* iPad (30.12.): Der Bildschirmpuffer hat dort keine Mehrfachproben mehr. Sie kosteten in jeder Schlacht rund 90 MB und wurden nicht gebraucht, weil dort nur ein fertiges Bild hineinkopiert wird. Die Karte glättet in einem eigenen Ziel (KNB.zeichne, vierfach wie bisher), das in der Schlacht frei wird. */
const EIGENGL=KNAPPG&&!HANDYG&&!!window.WebGL2RenderingContext;
const renderer=new THREE.WebGLRenderer({canvas,antialias:!EIGENGL,depth:!EIGENGL,stencil:!EIGENGL});   // auf dem iPad kommt nur ein fertiges Bild hinein, Tiefe und Stempel liegen im eigenen Ziel (19 MB)
/* Geglättetes Ziel ohne Ballast: Gebraucht wird nur das aufgelöste Farbbild. Three.js legt daneben eine zweite, einfache Tiefe an und überträgt sie in jedem Bild; das entfällt.
   msFertig() sagt der Grafikkarte, dass die Mehrfachproben nach dem Auflösen niemand mehr liest, dann muss sie sie nicht in den Speicher zurückschreiben. */
function msSchlank(R){const p=renderer.properties.get(R),g=renderer.getContext(),st=renderer.state;if(!p.__webglMultisampledFramebuffer)return;
  if(p.__webglDepthbuffer){st.bindFramebuffer(g.FRAMEBUFFER,p.__webglFramebuffer);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_STENCIL_ATTACHMENT,g.RENDERBUFFER,null);g.deleteRenderbuffer(p.__webglDepthbuffer);p.__webglDepthbuffer=null;st.bindFramebuffer(g.FRAMEBUFFER,p.__webglMultisampledFramebuffer);}
  R.depthBuffer=R.stencilBuffer=false;}
function msFertig(R){const p=renderer.properties.get(R),g=renderer.getContext();if(!p.__webglMultisampledFramebuffer)return;renderer.state.bindFramebuffer(g.DRAW_FRAMEBUFFER,p.__webglMultisampledFramebuffer);g.invalidateFramebuffer(g.DRAW_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_STENCIL_ATTACHMENT]);}
let PRATIO=Math.min(window.devicePixelRatio||1,2,GFX_CAP[GFX.q]||2);setTimeout(()=>{try{FPSMON.show(GFX.fps);}catch(e){}},0);try{localStorage.removeItem('imperium.pr');}catch(e){}renderer.setPixelRatio(PRATIO);   // 27.12.: die gesenkte Auflösung gilt nur für diese Sitzung – ein Ruckler beim Laden machte die Karte sonst dauerhaft unscharf
/* Nachbild der Karte (v433): sanftes Leuchten für Feuer, Fackeln und Sonne auf hellen Flächen, dazu Farbstimmung (Lichter warm, Schatten kühl, etwas mehr Tiefe).
   Kein zweites großes Zwischenbild: Das fertige Bild wird kopiert und mit einem Durchgang verfeinert. Wird es eng, fällt es als Erstes weg. */
let KNBWEG=()=>{};
const KNB=(()=>{let tot=false,W=0,H=0,T=null,B=null,C=null,Q=null,R=null;const gl2=renderer.capabilities.isWebGL2;
  const bau=()=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
    const mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vU;'+f,depthTest:false,depthWrite:false,toneMapped:false}),q=new THREE.Mesh(geo,null),sc=new THREE.Scene();q.frustumCulled=false;sc.add(q);
    return{q,sc,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),hell:mk({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture2D(t,vU+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*p).rgb;c*=.25;
      float l=dot(c,vec3(.3,.59,.11)),glut=smoothstep(.30,.62,c.r-c.b)*smoothstep(.70,.96,c.r),hell=smoothstep(.62,.95,l);gl_FragColor=vec4(c*(glut*.9+hell*.42),1.);}`),
      weich:mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,vU)*.227;c+=(texture2D(t,vU+d*1.385)+texture2D(t,vU-d*1.385))*.316;c+=(texture2D(t,vU+d*3.231)+texture2D(t,vU-d*3.231))*.0703;gl_FragColor=c;}`),
      kopie:mk({t:{value:null}},'uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vU).rgb,1.);}'),
      ende:mk({t:{value:null},b:{value:null}},`uniform sampler2D t,b;void main(){vec3 c=texture2D(t,vU).rgb,l=texture2D(b,vU).rgb;c=1.-(1.-c)*(1.-min(l*.9,vec3(1.)));float y=dot(c,vec3(.3,.59,.11));
        c*=1.07;c=mix(c,c*c*(3.-2.*c),.14);c+=mix(vec3(-.010,.002,.016),vec3(.022,.010,-.016),smoothstep(.12,.62,y));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.07);gl_FragColor=vec4(c,1.);}`)};};
  KNBWEG=()=>{for(const x of[T,B,C,R])if(x)x.dispose();T=B=C=R=null;W=0;};const weg=KNBWEG,v2=new THREE.Vector2(),null2=new THREE.Vector2(0,0);
  let pruef=0;const px=new Uint8Array(4),probe=gl=>{let s=0;for(const[a,b]of[[.5,.5],[.3,.4],[.7,.4],[.3,.65],[.6,.7]]){gl.readPixels(W*a|0,H*b|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);s+=px[0]+px[1]+px[2];}return s;};   // einmal je Bildgröße nachsehen, ob das verfeinerte Bild stimmt; sonst bleibt es aus
  const an=()=>gl2&&!tot&&GFX.q!=='leicht';
  const pass=(m,z)=>{Q.q.material=m;renderer.setRenderTarget(z);renderer.render(Q.sc,Q.cam);};
  function eigen(sc,cam,mitNach){   // iPad: vierfach geglättetes Ziel, danach in einem Durchgang (mit oder ohne Nachbild) auf den Bildschirm
    if(!Q)Q=bau();renderer.getDrawingBufferSize(v2);if(!R||v2.x!==W||v2.y!==H){weg();W=v2.x;H=v2.y;R=new THREE.WebGLMultisampleRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:true,encoding:renderer.outputEncoding});R.samples=4;renderer.setRenderTarget(R);msSchlank(R);}
    renderer.setRenderTarget(R);renderer.render(sc,cam);msFertig(R);const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
    if(!mitNach||!an()){Q.kopie.uniforms.t.value=R.texture;pass(Q.kopie,null);}
    else{if(!B){const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false},w=Math.max(8,W>>2),h=Math.max(8,H>>2);B=new THREE.WebGLRenderTarget(w,h,o);C=new THREE.WebGLRenderTarget(w,h,o);}
      Q.hell.uniforms.t.value=R.texture;Q.hell.uniforms.p.value.set(1/W,1/H);pass(Q.hell,B);for(const n of[1,2.4]){Q.weich.uniforms.t.value=B.texture;Q.weich.uniforms.d.value.set(n/B.width,0);pass(Q.weich,C);Q.weich.uniforms.t.value=C.texture;Q.weich.uniforms.d.value.set(0,n/B.height);pass(Q.weich,B);}
      Q.ende.uniforms.t.value=R.texture;Q.ende.uniforms.b.value=B.texture;pass(Q.ende,null);}
    renderer.shadowMap.autoUpdate=sa;}
  return{an,zeichne(sc,cam,mitNach){if(EIGENGL&&gl2){eigen(sc,cam,mitNach);return;}renderer.render(sc,cam);if(mitNach)this.nach();},aus(){tot=true;weg();needRender=Math.max(needRender||0,2);},nach(){if(!an())return;try{if(!Q)Q=bau();renderer.getDrawingBufferSize(v2);if(v2.x!==W||v2.y!==H){weg();W=v2.x;H=v2.y;T=new THREE.DataTexture(null,W,H,THREE.RGBFormat);T.minFilter=T.magFilter=THREE.LinearFilter;T.needsUpdate=true;
        const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false},w=Math.max(8,W>>2),h=Math.max(8,H>>2);B=new THREE.WebGLRenderTarget(w,h,o);C=new THREE.WebGLRenderTarget(w,h,o);pruef=1;}
      const gl=renderer.getContext(),vor=pruef?probe(gl):0;if(pruef)while(gl.getError());renderer.copyFramebufferToTexture(null2,T);if(pruef&&gl.getError())throw new Error('Kopie');const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;const p=(m,z)=>{Q.q.material=m;renderer.setRenderTarget(z);renderer.render(Q.sc,Q.cam);};
      Q.hell.uniforms.t.value=T;Q.hell.uniforms.p.value.set(1/W,1/H);p(Q.hell,B);for(const n of[1,2.4]){Q.weich.uniforms.t.value=B.texture;Q.weich.uniforms.d.value.set(n/B.width,0);p(Q.weich,C);Q.weich.uniforms.t.value=C.texture;Q.weich.uniforms.d.value.set(0,n/B.height);p(Q.weich,B);}
      Q.ende.uniforms.t.value=T;Q.ende.uniforms.b.value=B.texture;p(Q.ende,null);renderer.shadowMap.autoUpdate=sa;
      if(pruef){pruef=0;const n=probe(gl);if(vor>40&&n<vor*.4)throw new Error('Bild '+vor+' > '+n);}}catch(e){tot=true;weg();try{renderer.setRenderTarget(null);renderer.render(scene,camera);}catch(x){}console.warn('Nachbild Karte',e);}}};})();
/* Wird die Karte zäh, sinkt erst das Nachbild, dann die Schärfe. 31.12.: Laderuckler zählen nicht mehr (12 s Schonzeit nach dem Laden und nach jeder Schlacht, Mittelwert der Reihe statt Durchschnitt); läuft es danach lange mit vollen 60, kommt eine Stufe Schärfe zurück, höchstens zweimal je Sitzung. */
const PRM={L:[],ab:0,S:null,gut:0,hoch:0};function prWatch(dt){const t=performance.now();if(PRM.S!==S){PRM.S=S;prSchon();}if(t<PRM.ab)return;PRM.L.push(dt);if(PRM.L.length<90)return;const m=PRM.L.sort((a,b)=>a-b)[45];PRM.L=[];
  const setz=x=>{PRATIO=x;renderer.setPixelRatio(PRATIO);resize();};
  if(m>.034){PRM.gut=0;if(KNB.an())KNB.aus();else if(PRATIO>1.25)setz(Math.max(1.25,PRATIO-.25));return;}
  PRM.gut=m<.0185?PRM.gut+1:0;if(PRM.gut>=6&&PRM.hoch<2){PRM.gut=0;const z=Math.min(window.devicePixelRatio||1,GFX_CAP[GFX.q]||2);if(PRATIO<z-.01){PRM.hoch++;setz(Math.min(z,PRATIO+.25));}}}
function prSchon(){PRM.ab=performance.now()+12000;PRM.L=[];PRM.gut=0;}
const scene=new THREE.Scene();
scene.background=new THREE.Color('#16262e');
scene.fog=new THREE.Fog('#16262e',24,52);
const camera=new THREE.PerspectiveCamera(42,1,0.1,200);
scene.add(new THREE.HemisphereLight('#e8f0f6','#5a4a30',0.78));
// Sonne von Westen statt von der Kameraseite: Hänge links hell, rechts im Schatten -> Relief lesbar
const SUN=new THREE.Vector3(-0.72,0.62,0.18).normalize();
const sun=new THREE.DirectionalLight('#ffe9c8',1.0);sun.position.copy(SUN).multiplyScalar(20);scene.add(sun);
const MAPHEMI=scene.children.find(o=>o.isHemisphereLight);
// Licht je Jahreszeit: Frühling klar, Sommer hell und warm, Herbst golden, Winter kühl
const SEALIGHT=[[[1.07,0.96,0.79],[0.95,0.99,1.02],'#ffeccc'],[[1.15,0.99,0.76],[0.95,0.96,0.97],'#fff0c8'],[[1.14,0.86,0.61],[0.94,0.90,0.90],'#ffd2a0'],[[0.98,0.96,0.95],[0.93,0.95,1.0],'#ecebe8']];   // 22.12.: Sonne kräftiger, Himmelslicht schwächer (mehr Relief)
let _seaL=-1;function seasonLight(){const s=typeof S!=='undefined'&&S?season():1;if(s===_seaL)return;_seaL=s;const L=SEALIGHT[s];TU.uSunC.value.setRGB(...L[0]);TU.uAmbC.value.setRGB(...L[1]);sun.color.set(L[2]);if(MAPHEMI)MAPHEMI.intensity=(s===3?0.84:0.78)*(typeof MAPDIMK!=='undefined'?MAPDIMK:1);needRender=3;}

const RIVERS_DEF=[[[11.95,43.88],[12.2,44.0],[12.42,44.15]],[[26.5,-17.8],[28.8,-16.6],[30.4,-15.6],[32.6,-15.9],[34.4,-17.2],[35.6,-18.4],[36.3,-18.8]],[[27.5,-22.6],[29.5,-22.2],[31.3,-22.4],[32.4,-23.9],[33.6,-25.1]],[[37.9,-0.4],[38.9,-1.1],[40.1,-2.5]],[[42.6,4.2],[42.8,1.6],[42.5,-0.3]],[[37.4,-7.8],[38.6,-7.9],[39.3,-7.8]],[[8.6,46.6],[9.5,47.5],[7.6,47.6],[7.8,48.6],[8.4,49.5],[8.3,50],[7.6,50.4],[6.9,51],[6.4,51.8],[5.9,51.9],[4.5,51.9]],[[8.5,47.9],[10,48.4],[12.1,49],[13.5,48.6],[15,48.3],[16.4,48.2],[17.1,48.1],[18.8,47.8],[19,47],[18.9,45.8],[20.4,44.8],[21.5,44.6],[22.6,44.2],[24,43.7],[25.9,43.9],[27.9,44.1],[28.2,45.4],[29.7,45.2]],[[8,46.3],[6.5,46.4],[5,45.8],[4.8,45],[4.8,43.9],[4.6,43.4]],[[7.5,44.7],[8.6,45.1],[9.7,45.1],[11,45],[12.4,44.9]],[[4,45],[3.1,47],[2,47.8],[0.7,47.4],[-1.5,47.2],[-2.2,47.3]],[[4.7,47.8],[3.5,48.4],[2.3,48.8],[1,49.3],[0.2,49.5]],[[15.6,50.3],[14.3,50.4],[13.7,51],[12.4,51.8],[11.6,52.4],[10.5,53.4],[9,53.9]],[[18.9,49.8],[20,50.1],[21.5,51],[21,52.3],[19.5,52.6],[18.6,53.2],[18.7,54.3]],[[33,55.5],[30.7,54.2],[30.3,52.5],[30.5,50.4],[31.6,49.4],[34.4,48.4],[35.1,47.8],[33,46.7],[31.9,46.6]],[[38.2,53.8],[39.2,51.7],[41,49.6],[41,48],[39.6,47.3]],[[33.5,57.2],[37,57.3],[40,57.6],[43.9,56.3],[45.8,56]],[[31.2,29],[31.2,30],[30.9,30.8],[31,31.4]],[[-4,43],[-2.5,42.6],[-1,41.8],[0.5,40.9],[0.8,40.7]],[[-2,40.4],[-4,39.9],[-6.5,39.6],[-9,38.8]],[[12,43.8],[12.4,42.8],[12.5,41.9],[12.25,41.75]],[[38.5,38.8],[38.4,37],[39.6,36],[40.9,35],[42.5,34.4],[44,33.4],[45.8,32.3]],[[42,37.9],[43.1,36.3],[43.8,34.6],[44.5,33.3],[45.8,32.6]],[[-1.9,51.7],[-1,51.6],[0,51.5],[0.7,51.5]],[[23.5,49.3],[26.5,48.5],[28.5,47.5],[30,46.3]],[[-5.5,37.6],[-4.5,37.9],[-3.6,37.9]],[[32.53,15.6],[32.9,17.5],[34,17.7],[33.3,19.5],[31.8,18.5],[30.5,18.2],[30.4,19.5],[31.3,21.8],[32.9,24.1],[32.65,25.7],[32.2,26.2],[31.2,27.2],[30.8,28.1],[31.2,29]],[[37.3,11.6],[36,11.8],[34.6,11.5],[33.6,13.4],[32.53,15.6]],[[30.8,7],[31.66,9.53],[32.4,12],[32.53,15.6]],[[-10.2,10.8],[-8,12.6],[-6,13.6],[-4.2,14.5],[-3,16.7],[-1,16.9],[0,16.3],[1.5,14.3],[2.1,13.5],[3.5,11.7],[4.5,10],[6,9],[6.75,7.8],[6.7,7]],[[13.4,9.3],[11,9.2],[9,8.6],[6.75,7.8]],[[-11.4,14.4],[-12.4,14.9],[-13.4,16],[-14.6,16.6],[-16.2,16.5],[-16.5,16]],[[45.8,32.3],[47,31],[47.8,30.5],[48.4,30]],[[45.8,32.6],[46.9,31.6],[47.4,31]],[[45.8,56],[47.5,55.9],[49.1,55.8],[49.3,53.3],[50.1,53.2],[48.3,52.3],[46,51.5],[45.4,50.1],[44.5,48.7],[46,47.6],[47.9,46.4],[48.6,45.9]],[[56.2,58],[55,56.5],[53.8,56],[51.5,55.6],[49.6,55.3]],[[59.2,54.2],[58.8,52],[57.5,51.3],[55.1,51.8],[52.8,51.2],[51.4,51.2],[51.6,49],[51.9,47.1]],[[62,40],[61.2,40.9],[60.6,41.5],[59.9,42.5],[59.5,43.4]],[[77.5,34.6],[74.5,35.6],[72.5,34],[71.6,33],[71,31],[70.5,29.5],[69,27.8],[68.4,26],[67.9,24.8],[67.4,24.2]],[[77,31.5],[75,31.2],[73.5,30.3],[71.6,29.4],[70.5,29.5]],[[78.16,29.95],[80.35,26.45],[81.85,25.45],[83,25.3],[85.1,25.6],[87.5,25.2],[88.1,24.4],[89.5,23.8],[90.5,23.2],[91,22.6]],[[77.6,30.3],[77.2,28.6],[78,27.2],[79.5,26.3],[81.85,25.45]],[[93,26.7],[91.7,26.2],[90,25.8],[89.8,24.5],[89.5,23.8]],[[73.8,20],[75.7,19.4],[78,18.9],[80,18],[81.8,16.9],[82.2,16.6]],[[73.7,17.9],[75.5,16.6],[77.5,16.2],[80.6,16.3],[81.1,15.8]],[[81.6,22.7],[79.9,23.1],[76,22.2],[73.4,21.8],[72.7,21.7]],[[-95,47.3],[-93.3,45],[-91.6,43.4],[-91,41],[-90.2,38.6],[-89.2,37],[-90,35.1],[-91.1,33],[-91.2,31],[-90.1,29.95],[-89.4,29.2]],[[-80,40.4],[-82,38.6],[-84.5,39.1],[-85.8,38.3],[-87.6,37.8],[-89.2,37]],[[-104,47.9],[-100.4,46.8],[-96,41.3],[-94.6,39.1],[-90.2,38.8]],[[-76.5,44.2],[-73.6,45.5],[-71.2,46.8],[-70.4,47.3]],[[-106.6,35.1],[-106.5,31.8],[-104,29.5],[-101,29.4],[-99.5,27.5],[-97.4,25.95]],[[-73.25,-3.75],[-70,-4.2],[-65,-3.4],[-60,-3.1],[-55,-2.4],[-52,-1.6],[-50.5,-0.5]],[[-54.6,-25.4],[-56.5,-27.3],[-58.8,-27.5],[-60.7,-31.6],[-60.6,-33],[-58.6,-34.1]],[[-57.9,-21],[-57.6,-25.3],[-58.8,-27.5]],[[-67.5,6.1],[-63.5,8.1],[-61,8.6]],[[-75.5,2],[-74.8,5.5],[-74,8.5],[-74.8,11]],[[96.0,35.0],[98.5,34.8],[101.5,35.9],[103.8,36.1],[105.5,37.5],[106.5,39.5],[107.5,40.8],[109.8,40.6],[111.0,40.2],[110.6,38.0],[110.4,35.6],[111.5,34.8],[113.6,34.9],[115.5,35.6],[116.9,36.7],[118.8,37.7]],[[94.5,33.0],[97.0,32.8],[99.0,30.5],[100.3,28.0],[101.5,26.6],[103.0,27.5],[104.6,28.8],[106.5,29.5],[108.0,30.8],[110.5,31.0],[111.3,30.7],[112.2,30.3],[114.3,30.6],[116.0,29.8],[117.5,30.5],[118.8,32.1],[120.0,32.3],[121.3,31.6]],[[97.2,31.1],[98.7,28.5],[99.2,25.5],[100.1,22.0],[101.5,20.3],[102.6,18.0],[104.7,16.5],[105.8,15.1],[105.95,13.5],[104.9,11.6],[105.8,10.2],[106.6,9.6]],[[97.6,25.8],[96.0,24.0],[96.1,21.9],[95.0,21.2],[94.9,19.5],[95.2,17.5],[95.3,16.0]],[[100.5,24.5],[102.9,22.6],[104.9,21.5],[105.85,21.03],[106.6,20.3]],[[104.5,24.8],[107.5,24.0],[109.5,23.6],[111.5,23.4],[113.3,23.1]],[[119.0,42.5],[122.0,43.4],[123.3,42.3],[122.2,40.8]],[[100.1,15.7],[100.5,14.35],[100.55,13.6]],[[121.5,53.3],[124.0,53.4],[126.5,52.9],[127.5,50.3],[130.5,48.0],[132.5,47.8],[134.7,48.3],[136.0,49.5],[137.0,51.0],[140.4,52.9]]];
// ---------- Gelände im Kampagnen-Stil: Höhen, gemalte Textur, Provinzgrenzen im Shader ----------
// Jeder Schauplatz (Alte Welt, Indien, Amerika) ist eine eigene Kachelfläche mit eigenen Rastern und Texturen.
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const VNA=new Float64Array(16384).fill(NaN),VNB=new Float64Array(16384),VNW=new Float64Array(16384);   // Gitterwerte merken: Nachbarpunkte teilen sich dieselben Ecken
function vnEcke(a,b){const i=(Math.imul(a|0,73856093)^Math.imul(b|0,19349663))&16383;if(VNA[i]===a&&VNB[i]===b)return VNW[i];const s=Math.sin(a*127.1+b*311.7)*43758.5453;VNA[i]=a;VNB[i]=b;return VNW[i]=s-Math.floor(s);}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=vnEcke,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,y,o){let s=0,a=0.5,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,y*f);f*=2.03;a*=0.5;}return s/(1-Math.pow(0.5,o));}
function blurGrid(a,w,h,n){let src=Float32Array.from(a);const tmp=new Float32Array(w*h);
  for(let p=0;p<n;p++){
    for(let r=0;r<h;r++){const o=r*w;for(let c=0;c<w;c++){const l=c>0?src[o+c-1]:src[o+c],rr=c<w-1?src[o+c+1]:src[o+c];tmp[o+c]=(l+src[o+c]+rr)/3;}}
    for(let r=0;r<h;r++){const o=r*w,u=r>0?o-w:o,d=r<h-1?o+w:o;for(let c=0;c<w;c++)src[o+c]=(tmp[u+c]+tmp[o+c]+tmp[d+c])/3;}
  }return src;}
function edt(seed,TXW,TXH){
  const N=TXW*TXH,R=TXW,near=new Int32Array(N).fill(-1),dd=new Float32Array(N).fill(1e9);
  for(let k=0;k<N;k++)if(seed[k]){near[k]=k;dd[k]=0;}
  const tn=(k,r,c,o)=>{const s0=near[o];if(s0<0)return;const rr=(s0/R)|0,cc=s0-rr*R,d=(r-rr)*(r-rr)+(c-cc)*(c-cc);if(d<dd[k]){dd[k]=d;near[k]=s0;}};
  for(let r=0;r<TXH;r++){for(let c=0;c<R;c++){const k=r*R+c;if(r>0){tn(k,r,c,k-R);if(c>0)tn(k,r,c,k-R-1);if(c<R-1)tn(k,r,c,k-R+1);}if(c>0)tn(k,r,c,k-1);}for(let c=R-2;c>=0;c--)tn(r*R+c,r,c,r*R+c+1);}
  for(let r=TXH-1;r>=0;r--){for(let c=R-1;c>=0;c--){const k=r*R+c;if(r<TXH-1){tn(k,r,c,k+R);if(c>0)tn(k,r,c,k+R-1);if(c<R-1)tn(k,r,c,k+R+1);}if(c<R-1)tn(k,r,c,k+1);}for(let c=1;c<R;c++)tn(r*R+c,r,c,r*R+c-1);}
  return{near,dd};
}
const SEA=65534,NOPB=65528,NONE=65535,PAL_W=1024;

const MG='MG',FG='FG',LF='LF',LFW='LFW',HG='HG';
const WORLDS=[];
function worldAt(x,z){for(let i=0;i<WORLDS.length;i++){const W=WORLDS[i];if(x>=W.X0&&x<W.X0+W.MW&&z>=W.Z0&&z<W.Z0+W.MH)return W;}return null;}
const isLandTex=(x,z)=>{const W=worldAt(x,z);return W?W.land(x,z):false;};
function sampleGrid(g,x,z){const W=worldAt(x,z);if(!W)return g===HG?-0.03:0;return W.sg(W[g],x,z);}
const heightAt=(x,z)=>sampleGrid(HG,x,z);
const nearEdge=(x,z,m=1.7)=>{const W=worldAt(x,z);return!W||x<W.X0+m||x>W.X0+W.MW-m||z<W.Z0+m||z>W.Z0+W.MH-m;};
const pidAt=(x,z)=>{const W=worldAt(x,z);return W?W.pid(x,z):SEA;};
const RIVER_PTS=[],COASTP=new Map();
RIVERS_DEF.forEach(rv=>{for(let k=0;k+1<rv.length;k++)for(let t=0;t<1;t+=0.2)RIVER_PTS.push(toXZ(rv[k][0]+(rv[k+1][0]-rv[k][0])*t,rv[k][1]+(rv[k+1][1]-rv[k][1])*t));});
POLYS.forEach(P=>{if(P.th==null)P.th=thOfLL(P.pts.reduce((s,q)=>s+q[0],0)/P.pts.length,0);});
WATER.forEach(P=>{if(P.th==null)P.th=thOfLL(P.pts.reduce((s,q)=>s+q[0],0)/P.pts.length,0);});
const PAL=new Uint8Array(PAL_W*3*4);const palTex=new THREE.DataTexture(PAL,PAL_W,3,THREE.RGBAFormat);palTex.magFilter=palTex.minFilter=THREE.NearestFilter;palTex.generateMipmaps=false;palTex.needsUpdate=true;
const DET=new Uint8Array(128*128*4);for(let i=0;i<128*128;i++){const v=110+Math.random()*90;DET[i*4]=DET[i*4+1]=DET[i*4+2]=v;DET[i*4+3]=255;}
// Kartenboden (22.12.): nahtlose Bodenkachel wie in der Schlacht – R Höhe von Gras und Erde, G Erdflecken, B/A Normale. Nur gerechnet, keine Datei.
const BODTEX=(()=>{const D=512,n=D*D,h=new Float32Array(n),w=new Float32Array(n),R=(a,b)=>{let q=Math.imul(a,374761393)+Math.imul(b,668265263);q=Math.imul(q^(q>>>13),1274126177);return((q^(q>>>16))>>>0)/4294967296;};
  const okt=(out,f,a,sd)=>{const G=new Float32Array(f*f);for(let i=0;i<f*f;i++)G[i]=R(i%f+sd*91,(i/f|0)+sd*17);for(let y=0;y<D;y++){const fy=y/D*f,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a0=y0*f,a1=((y0+1)%f)*f;for(let x=0;x<D;x++){const fx=x/D*f,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%f,p=G[a0+x0]+(G[a0+x1]-G[a0+x0])*sx,q=G[a1+x0]+(G[a1+x1]-G[a1+x0])*sx;out[y*D+x]+=a*(p+(q-p)*sy-.5);}}};
  okt(h,8,.34,1);okt(h,19,.3,2);okt(h,47,.3,3);okt(h,113,.34,4);okt(h,256,.4,5);okt(w,5,.8,6);okt(w,13,.55,7);okt(w,37,.35,8);
  let sd=7;const Z=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let k=0;k<5200;k++){const x=Z()*D,y=Z()*D,an=Z()*6.283,L=4+Z()*7,v=(Z()-.38)*.42,c=Math.cos(an),e=Math.sin(an);for(let t=0;t<L;t++){const i=((y+e*t|0)+D)%D*D+((x+c*t|0)+D)%D;h[i]+=v;}}   // Halme und Furchen
  for(let k=0;k<420;k++){const x=Z()*D,y=Z()*D,q=1.2+Z()*Z()*4;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const d=Math.hypot(a,b*1.25)/q;if(d<1)h[((y+b|0)+D)%D*D+((x+a|0)+D)%D]+=.55*(1-d*d);}}   // Steine
  const d=new Uint8Array(n*4),cl=v=>v<0?0:v>255?255:v;for(let y=0;y<D;y++){const u=((y+D-1)%D)*D,o=((y+1)%D)*D,c=y*D;for(let x=0;x<D;x++){const i=c+x,l=(x+D-1)%D,q=(x+1)%D;d[i*4]=cl(128+h[i]*150);d[i*4+1]=cl(128+w[i]*170);d[i*4+2]=cl(128+(h[c+l]-h[c+q])*170);d[i*4+3]=cl(128+(h[u+x]-h[o+x])*170);}}
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;})();
const detTex=new THREE.DataTexture(DET,128,128,THREE.RGBAFormat);detTex.wrapS=detTex.wrapT=THREE.RepeatWrapping;detTex.magFilter=THREE.LinearFilter;detTex.minFilter=THREE.LinearFilter;detTex.needsUpdate=true;
const SEASONS=[{n:'Frühling',ico:'🌱',d:'Siedlungen wachsen schneller'},{n:'Sommer',ico:'☀',d:'Hitze in Schlachten im Süden häufiger'},{n:'Herbst',ico:'🍂',d:'Ernte: Getreide +20 %'},{n:'Winter',ico:'❄',d:'Getreide −15 %, Heere bewegen sich langsamer, im Norden Verluste außerhalb eigener Orte'}];
function season(){return S?((S.turn||0)%4+4)%4:1;}
const TU={uSunC:{value:new THREE.Color(1.0,0.89,0.72)},uAmbC:{value:new THREE.Color(1,1,1)},uSea:{value:1},uWet:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,0,0))},det:{value:detTex},bod:{value:BODTEX},luft:{value:BODTEX},uLuft:{value:0},berg:{value:BODTEX},uBerg:{value:0},pal:{value:palTex},fogCol:{value:new THREE.Color('#5d707a')},fogNear:{value:20},fogFar:{value:50},time:{value:0},tint:{value:new THREE.Color('#c9a86a')},tintA:{value:0},sunDir:{value:SUN.clone()},uEp:{value:0}};
new THREE.TextureLoader().load('img/boden_luft.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;TU.luft.value=t;TU.uLuft.value=1;needRender=3;},undefined,()=>{});
new THREE.TextureLoader().load('img/berge.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;TU.berg.value=t;TU.uBerg.value=1;needRender=3;},undefined,()=>{});
const TERRAIN_MESHES=[];
const TV=`attribute vec2 sh;varying vec2 vSh;varying vec2 vUv;varying float vDepth;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normal;vSh=sh;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 mv=viewMatrix*w;vDepth=-mv.z;gl_Position=projectionMatrix*mv;}`;
const TF=STIMMUNG+`uniform sampler2D map,pid,pal,det,aux,bod,luft,berg;uniform float uLuft,uBerg;uniform vec2 wsz,tsz;uniform vec3 fogCol,tint,sunDir,uLat;uniform vec3 uSunC,uAmbC;uniform float fogNear,fogFar,time,tintA,uEp,uSea;uniform vec4 uWet[8];varying vec2 vSh;varying vec2 vUv;varying float vDepth;varying vec3 vN;varying vec3 vW;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec4 palAt(float i){return texture2D(pal,vec2((i+0.5)/1024.0,0.16667));}
  vec4 dispAt(float i){return texture2D(pal,vec2((i+0.5)/1024.0,0.5));}
  vec4 regAt(float i){return texture2D(pal,vec2((i+0.5)/1024.0,0.83333));}
  vec3 locked(vec3 c){float l=dot(c,vec3(0.3,0.59,0.11));return mix(vec3(0.80,0.71,0.55)*(0.32+1.0*l)*vec3(0.46,0.47,0.52),vec3(0.16,0.17,0.2),0.18);}
  float gT=0.01;float str_(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.0,1.0);float e=length(p-a-d*h),aa=gT;return 1.0-smoothstep(w-aa,w+aa,e);}
  // Unerkundetes Land wie auf alten Karten: gezeichnete Berge und Bäumchen in Tusche (25.12.)
  float tusche(vec2 w,float y){float R=0.0,fw=fwidth(w.y);for(int k=0;k<2;k++){float s=k==0?0.62:0.44;vec2 o=k==0?vec2(0.0):vec2(0.31,0.17),c=floor((w+o)/s),p=fract((w+o)/s)-0.5;float h=fract(sin(dot(c,vec2(12.9898,78.233))+float(k)*7.7)*43758.5453),h2=fract(h*37.7);
      gT=fw/s*1.1+0.004;p-=vec2(h-0.5,h2-0.5)*0.40;p.y=-p.y;p+=(vec2(texture2D(bod,w*0.83).r,texture2D(bod,w*0.83+0.37).r)-0.5)*0.13;p*=1.0+0.55*fract(h*91.3);float da=texture2D(bod,(c+0.5)*0.137).r;
      if(k==0){if(y>0.20&&da>0.46&&h>0.22){float m=0.10+0.13*h2,b=0.19+0.09*h;float a=max(max(str_(p,vec2(-b,-m*0.8),vec2(-b*0.35,m*0.35),0.007),str_(p,vec2(-b*0.35,m*0.35),vec2(0.0,m),0.007)),max(str_(p,vec2(0.0,m),vec2(b*0.45,m*0.05),0.015),str_(p,vec2(b*0.45,m*0.05),vec2(b*1.1,-m*0.9),0.011)));for(int i=1;i<4;i++){float t=float(i)*0.25;vec2 q=mix(vec2(0.0,m),vec2(b*1.05,-m*0.9),t);a=max(a,0.6*str_(p,q,q+vec2(-0.05-0.03*h2,-0.07-0.05*t),0.006));}R=max(R,a);}}
      else if(y<0.26&&da>0.47&&h2>0.35){float r=length((p-vec2(0.0,0.05))*vec2(1.0,0.85)),aa=gT,a=(1.0-smoothstep(0.014,0.014+aa,abs(r-0.088)));a=max(a,str_(p,vec2(0.0,-0.05),vec2(0.0,-0.15),0.013));a=max(a,0.6*(1.0-smoothstep(0.06,0.06+aa,r))*step(0.0,p.x)*step(0.45,fract(p.y*26.0)));R=max(R,a*0.85);}}
    return R*(1.0-smoothstep(0.020,0.060,fw));}
  vec3 parch(vec3 c,float g){float l=dot(c,vec3(0.3,0.59,0.11));float f=texture2D(bod,vW.xz*0.27).r*0.5+texture2D(bod,vW.xz*1.9).r*0.5;
    vec3 q=vec3(0.67,0.57,0.415)*(0.72+0.42*f)*(0.84+0.24*smoothstep(0.15,0.75,l));float f2=texture2D(bod,vW.xz*0.071+0.31).r;q*=mix(vec3(0.80,0.74,0.64),vec3(1.06,1.04,1.0),smoothstep(0.34,0.60,f2));   // altes Papier: Flecken und Vergilbung

    float sl=1.0-normalize(vN).y,hv=vW.y*11.0,hf=fwidth(hv)+1e-4,ln=1.0-smoothstep(0.55,1.5,abs(fract(hv)-0.5)/hf);
    float sch=smoothstep(0.02,0.11,sl)*step(0.0,dot(normalize(vN).xz,vec2(1.0,-0.25)))*(0.5+0.5*sin((vW.x*0.9+vW.z)*46.0+f*5.0));
    return mix(q,vec3(0.20,0.135,0.08),max(clamp(ln*0.34*smoothstep(0.012,0.05,sl)+sch*0.26,0.0,0.6),tusche(vW.xz,vW.y)*0.78));}
  float grat(vec2 p){float a=clamp((texture2D(det,p*0.0165).r-0.50)*3.6,0.0,1.0),b=clamp((texture2D(det,p.yx*0.037+0.3).r-0.50)*3.6,0.0,1.0),c=clamp((texture2D(det,p*0.083+0.6).r-0.50)*3.6,0.0,1.0);a=a*a*(3.0-2.0*a);b=b*b*(3.0-2.0*b);a=1.0-abs(2.0*a-1.0);b=1.0-abs(2.0*b-1.0);c=1.0-abs(2.0*c-1.0);return a*a*0.60+b*b*(0.18+0.30*a)+c*0.13;}
  // Gesperrtes Land (spätere Epoche) an einer Kartenstelle: 1 ja, 0 nein, -1 Meer; sperre() mittelt neun Stellen mit unruhigem Rand, damit keine Treppen stehen (26.12.)
  float spA(vec2 uv){vec4 q=texture2D(pid,uv);float i=floor(q.r*255.0+0.5)+floor(q.g*255.0+0.5)*256.0;if(i>65533.5)return -1.0;return i>65527.5?((i-65528.0)>uEp+0.5?1.0:0.0):(palAt(i).a*255.0>8.5?1.0:0.0);}
  float sperre(vec2 W){vec2 b0=vUv+(vec2(texture2D(bod,W*0.31).r+texture2D(bod,W*1.13).r*0.5,texture2D(bod,W.yx*0.31+0.4).r+texture2D(bod,W.yx*1.13+0.2).r*0.5)-0.75)*3.4/tsz;float s=0.0,n=0.0;for(int k=0;k<9;k++){if(k==4&&(s<0.5||s>n-0.5))break;float i=8.0-float(k),a=i*2.4;float v=spA(b0+vec2(cos(a),sin(a))*sqrt(i)*0.75/tsz);if(v>-0.5){s+=v;n+=1.0;}}return n>0.5?s/n:0.0;}   // die vier äußeren zuerst: überall gleich = fertig
  float gO=-1.0;float bsd(vec2 uv,float P,float dC){vec4 q=texture2D(pid,uv);float i2=floor(q.r*255.0+0.5)+floor(q.g*255.0+0.5)*256.0;if(i2>65533.5)return dC;float d2=texture2D(aux,uv).r*9.0-1.0;if(abs(i2-P)<0.5)return d2;gO=i2;return -d2;}
  void main(){
    vec2 W=vUv*wsz;
    vec4 pv=texture2D(pid,vUv);float id=floor(pv.r*255.0+0.5)+floor(pv.g*255.0+0.5)*256.0,nb=floor(pv.b*255.0+0.5)+floor(pv.a*255.0+0.5)*256.0;
    vec4 ax=texture2D(aux,vUv);float dd=abs(ax.r*9.0-1.0),cd=(ax.b-0.5)*32.0,cdg=cd;
    if(abs(cd)<6.0){vec2 o1=vec2(1.3,0.6)/tsz,o2=vec2(-0.6,1.3)/tsz;
      cd=cd*0.2+((texture2D(aux,vUv+o1).b+texture2D(aux,vUv-o1).b+texture2D(aux,vUv+o2).b+texture2D(aux,vUv-o2).b)*0.25-0.5)*25.6;   // Treppen glätten
      cdg=cd;cd+=(texture2D(bod,W*0.47+0.11).g-0.5)*2.3+(texture2D(bod,mat2(0.8,0.6,-0.6,0.8)*W*1.7).g-0.5)*0.85+(texture2D(bod,W*4.3).r-0.5)*0.16;}
    if(id<65533.5&&dd<4.0){vec2 tp=vUv*tsz-0.5,fq=fract(tp),b0=(floor(tp)+0.5)/tsz,e1=vec2(1.0/tsz.x,0.0),e2=vec2(0.0,1.0/tsz.y);
      float s00=bsd(b0,id,dd),s10=bsd(b0+e1,id,dd),s01=bsd(b0+e2,id,dd),s11=bsd(b0+e1+e2,id,dd);
      float sd=mix(mix(s00,s10,fq.x),mix(s01,s11,fq.x),fq.y);
      if(gO>=0.0&&(nb>65533.5||abs(nb-id)<0.5))nb=gO;if(sd<0.0&&nb<65533.5){float t0=id;id=nb;nb=t0;}dd=abs(sd);}
    float fwC=fwidth(cd),aaC=max(fwC*0.8,0.18);float landK=smoothstep(-aaC,aaC,cd);
    bool anLand=cd>-aaC-fwC*2.5,anMeer=cd<aaC+fwC*2.5;   // 31.12.: Wasser unter Land und Land unter Wasser nicht mehr mitrechnen (Gewicht dort genau null); Rand mit Zugabe, damit die Bildstufen der Texturen an der Küste stimmen
    vec3 base=texture2D(map,vUv).rgb;base=mix(base,vec3(0.42,0.46,0.27),smoothstep(0.02,0.10,base.b-base.r)*landK);   // Meerfarbe unter schmalem Land
    vec2 Wr=mat2(0.8,0.6,-0.6,0.8)*W;float pxW=length(fwidth(W)),nr=1.0-smoothstep(0.004,0.02,pxW);
    vec4 b1=vec4(0.0),b2=texture2D(bod,Wr*0.31+0.19),b3=texture2D(bod,W*0.083+0.4);float dn=0.0,dn2=0.0,kueste=0.0;vec3 lc=vec3(0.0),lc0=lc,pc=lc,wc=lc;
    float cs=texture2D(det,W*0.021+vec2(time*0.0021,time*0.0013)).r*0.6+texture2D(det,W*0.047+vec2(time*0.0033,-time*0.0011)).r*0.4;
    if(anLand){
    {vec2 wp=vec2(texture2D(bod,W*0.21).r+texture2D(bod,W*0.77).g*0.4,texture2D(bod,W.yx*0.23+0.4).r+texture2D(bod,W.yx*0.71+0.2).g*0.4)-0.7;ax.g=texture2D(aux,vUv+wp*0.85/wsz).g;}   // v325: Ackerland mit unregelmäßigem Rand
    float wue=smoothstep(0.5,0.68,base.r)*smoothstep(0.1,0.2,base.r-base.b)*smoothstep(0.015,0.05,base.r-base.g);
    dn=texture2D(det,W*1.56).r*0.6+texture2D(det,Wr*0.38+0.37).r*0.4;
    dn2=texture2D(det,Wr*5.15).r;
    lc=base*(0.84+0.32*dn)*(1.0+(0.1+0.14*nr)*(dn2-0.5));
    {float sk=smoothstep(0.5,0.68,base.r)*smoothstep(0.1,0.2,base.r-base.b)*smoothstep(0.015,0.05,base.r-base.g);
     lc=mix(lc,vec3(dot(lc,vec3(0.3,0.59,0.11)))*vec3(1.05,1.0,0.88),sk*0.5);
     float rp=sin(dot(Wr,vec2(52.0,21.0))+dn*9.0+dn2*3.0);lc*=1.0+sk*nr*0.035*rp*smoothstep(0.3,0.7,dn);
     float dz=dot(Wr,vec2(2.7,0.9))+(texture2D(det,W*0.011).r-0.6)*13.0+(texture2D(det,W*0.043).r-0.6)*2.2,dt=fract(dz),dm=smoothstep(0.55,0.68,texture2D(det,W*0.0043+0.6).r);
     lc*=1.0-sk*0.20;lc*=1.0+sk*dm*0.30*(smoothstep(0.0,0.72,dt)*(1.0-smoothstep(0.72,0.86,dt))-0.45);
     lc=mix(lc,lc*vec3(1.05,0.93,0.82),sk*smoothstep(0.5,0.66,texture2D(det,W*0.0071+0.2).r)*0.7);
     float tal=smoothstep(0.10,0.62,ax.g+(dn-0.6)*0.35)*sk;lc=mix(lc,vec3(0.30,0.385,0.165)*(0.72+0.5*dn),tal*0.92);}
    b1=texture2D(bod,W*1.15);
    vec2 bnm=(b1.ba-0.5)*0.9+(b2.ba-0.5)*0.75;float bh=(b1.r-0.5)*0.6+(b2.r-0.5)*0.55;
    {float erd=smoothstep(0.60,0.80,b2.g*0.55+b3.g*0.45+(0.5-b1.r)*0.18);   // offene Erde zwischen dem Gras
     vec3 ec=mix(vec3(0.36,0.29,0.20),vec3(0.50,0.43,0.31),b1.r);lc=mix(lc,ec*(0.55+0.9*dot(base,vec3(0.3,0.59,0.11))),erd*0.62);
     lc*=1.0+bh*(1.15-0.7*uLuft);lc*=0.86+0.28*b3.r;}
    if(uLuft>0.0){   // Luftbild-Boden (23.12.): Gras, Erde, Büsche mit Schatten; zwei verdrehte Lagen gegen sichtbare Wiederholung, eine grobe für die Ferne
      vec3 l1=texture2D(luft,W*0.95).rgb,l2=texture2D(luft,Wr*0.74+0.37).rgb,l3=texture2D(luft,W*0.097+0.2).rgb;
      vec3 lm=mix(l1,l2,smoothstep(0.42,0.58,texture2D(det,W*0.057+0.13).r*0.6+b3.g*0.4))*2.0;float wu2=smoothstep(0.5,0.68,base.r)*smoothstep(0.1,0.2,base.r-base.b)*smoothstep(0.015,0.05,base.r-base.g);
      lc*=mix(vec3(1.0),lm,uLuft*(1.0-0.65*wu2)*(1.0-0.5*step(2.5,uSea)));lc*=mix(vec3(1.0),l3*2.0,uLuft*0.42*smoothstep(0.004,0.03,pxW));}
    {float m1=texture2D(det,W*0.011).r,m2=texture2D(det,W*0.0047+0.31).r;
     lc*=0.94+0.12*m1;lc=mix(lc,lc*vec3(1.07,1.02,0.86),smoothstep(0.45,0.75,m2)*0.45);
     lc*=mix(vec3(1.03,1.01,0.95),vec3(0.93,0.96,1.03),smoothstep(0.18,0.95,vW.y));}
    {float lat=uLat.x-(vW.z-uLat.y)/uLat.z,al=abs(lat);
     if(uSea<0.5){lc*=vec3(0.96,1.05,0.94);}
     else if(uSea<1.5){lc=mix(lc,lc*vec3(1.05,1.02,0.88),0.55);}
     else if(uSea<2.5){float he=smoothstep(28.0,38.0,al);lc=mix(lc,lc*vec3(1.11,0.98,0.76),0.55*he);lc=mix(lc,lc*vec3(1.16,0.86,0.62),he*0.42*smoothstep(0.48,0.66,b2.g*0.5+b3.r*0.5));}
     else{float sn=max(smoothstep(43.5,48.5,al+(dn-0.5)*5.0),smoothstep(0.32,0.6,vW.y+(dn-0.5)*0.1)*smoothstep(28.0,36.0,al));float fl=0.62*smoothstep(0.42,0.62,b1.r*0.45+b2.g*0.55)+0.38*smoothstep(0.35,0.6,b3.g);lc=mix(lc*vec3(0.90,0.89,0.86),vec3(0.90,0.885,0.865)*(0.84+0.16*dn+0.10*(b1.r-0.5)),sn*(1.0-0.30*fl));}}   // v328: Schnee warm-weiß und lückenhaft statt blauer Fläche
    float fels=0.0;
    if(cd>-3.0&&cd<4.5){
      float zug=texture2D(det,W*0.043+0.21).r*0.6+texture2D(det,W*0.11).r*0.4;   // welche Küstenabschnitte felsig sind
      fels=clamp(smoothstep(0.67,0.72,zug)+smoothstep(0.12,0.3,vW.y)*smoothstep(0.46,0.6,zug),0.0,1.0);
      kueste=1.0-smoothstep(0.6+b2.g*1.3,1.4+b2.g*1.6+b1.r*0.5,cd);kueste*=1.0-smoothstep(0.10,0.24,vW.y+(b2.g-0.5)*0.10);
      vec3 sand=mix(vec3(0.55,0.53,0.43),vec3(0.70,0.68,0.56),b3.g)*(0.9+0.2*b1.r);
      sand*=1.0-0.16*smoothstep(0.62,0.7,texture2D(bod,W*3.1).g)+0.05*sin(cd*9.0+b2.r*7.0);   // Kiesflecken und Spülsaum
      sand=mix(sand,sand*vec3(0.66,0.69,0.71),1.0-smoothstep(0.45,1.0,cd+(b1.r-0.5)*0.4));   // nass
      {float auf=0.35+0.3*sin(time*0.9+(texture2D(det,W*0.21).r-0.6)*9.0);sand=mix(sand,vec3(0.82,0.84,0.80),(1.0-smoothstep(0.05,0.2,abs(cd-auf)))*smoothstep(0.4,0.6,texture2D(bod,W*2.7).g)*0.25*(1.0-smoothstep(0.02,0.06,vW.y)));}   // auslaufender Schaum
      vec4 fb=texture2D(bod,W*1.9+0.5);float blk=fb.g*0.6+b1.r*0.4;
      vec3 stein=mix(vec3(0.17,0.19,0.19),vec3(0.50,0.54,0.52),smoothstep(0.38,0.68,blk+(fb.a-0.5)*1.1+(texture2D(bod,W*6.1).b-0.5)*0.5));
      stein*=1.0-0.5*(1.0-smoothstep(0.05,0.45,cd));stein=mix(stein,vec3(0.30,0.32,0.18),smoothstep(0.55,0.7,b3.g)*smoothstep(0.7,1.6,cd));
      lc=mix(lc,mix(sand,stein,fels),kueste*0.94);
      lc=mix(lc,lc*vec3(0.78,0.88,0.66),(1.0-kueste)*(1.0-smoothstep(2.0,4.5,cd))*smoothstep(0.45,0.65,b2.g)*0.6);   // Strandhafer und Gestrüpp dahinter
    }
    {float gk=1.0-smoothstep(0.0022,0.0075,pxW);   // nahe Kamera: Bodenkorn, Grasbüschel, Steinchen
     if(gk>0.0){vec4 k1=texture2D(bod,Wr*3.7+0.13),k2=texture2D(bod,W*8.9+0.71);float grn=smoothstep(-0.03,0.05,lc.g-lc.r*0.93);
       lc*=1.0+gk*((k1.r-0.5)*0.34+(k2.r-0.5)*0.26+(k1.a-0.5)*0.22);
       float busch=smoothstep(0.58,0.72,k1.g*0.45+k2.r*0.55+(b1.r-0.5)*0.3);lc=mix(lc,lc*mix(vec3(0.80,0.80,0.66),vec3(0.66,0.82,0.58),grn),busch*gk*0.75*(1.0-kueste));
       lc=mix(lc,vec3(0.68,0.64,0.54),step(0.86,k2.r)*step(0.6,k1.g)*gk*0.45);}}
    lc0=lc;
    float fm=ax.g*(1.0-kueste)*smoothstep(1.2,2.8,cd)*(1.0-smoothstep(0.012,0.055,1.0-normalize(vN).y));   // keine Felder an Hängen und am Strand
    fm*=mix(1.0,smoothstep(0.22,0.5,fm),wue);   // in der Wüste nur am Wasser
    if(fm>0.02){
      vec2 wq=W+(vec2(texture2D(det,W*0.0675).r,texture2D(det,W*0.0612+0.5).r)-0.5)*0.10+(vec2(texture2D(det,W*0.0041).r,texture2D(det,W*0.0037+0.5).r)-0.5)*0.7;
      // Gewanne (Voronoi) mit Streifenfeldern; ab der Neuzeit größere, eingehegte Schläge (22.12.)
      float neu=step(2.5,uEp);vec2 q=mat2(0.94,0.34,-0.34,0.94)*wq*mix(vec2(13.5,7.4),vec2(8.6,6.4),neu);
      vec2 ip=floor(q),fp=fract(q);float d1=8.0,d2=8.0;vec2 bc=ip,br=vec2(0.0);
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=vec2(h21(ip+g),h21(ip+g+5.31))*0.8+0.1,r=g+o-fp;vec2 r2=r*r;float dq=sqrt(r2.x*r2.x+r2.y*r2.y);if(dq<d1){d2=d1;d1=dq;bc=ip+g;br=r;}else if(dq<d2)d2=dq;}
      float h=h21(bc),h2=h21(bc+17.31),an=(h<0.68?0.0:1.5708)+(h2-0.5)*0.16;
      float su=dot(br,vec2(cos(an),sin(an)))*mix(5.0+4.0*h2,2.4+1.4*h2,neu)+40.0,si=floor(su),sf=fract(su),hs=h21(bc*1.7+vec2(si,si*0.37));
      float pxq=length(fwidth(q)),pxs=pxq*6.0,nah=1.0-smoothstep(0.5,1.6,pxs);hs=mix(h,hs,nah);
      float k=step(h2,fm*1.05)*(1.0-smoothstep(0.5,1.3,pxq))*smoothstep(0.02,0.2,fm);
      vec3 fc=hs<0.24?vec3(0.74,0.65,0.40):hs<0.46?vec3(0.50,0.56,0.31):hs<0.60?vec3(0.50,0.41,0.30):hs<0.82?vec3(0.65,0.62,0.38):vec3(0.40,0.49,0.28);
      if(uSea<0.5)fc=mix(fc,hs<0.5?vec3(0.42,0.56,0.27):vec3(0.52,0.44,0.32),0.45);
      else if(uSea<1.5)fc=mix(fc,hs<0.55?vec3(0.80,0.68,0.37):fc,0.5);
      else if(uSea<2.5)fc=mix(fc,hs<0.5?vec3(0.66,0.56,0.38):vec3(0.47,0.37,0.26),0.5);
      else fc=mix(fc,vec3(0.60,0.57,0.50),0.6);
      fc=mix(fc,vec3(0.585,0.55,0.36)*(0.90+0.22*h),0.34);fc=mix(fc,hs<0.6?vec3(0.33,0.43,0.19):vec3(0.52,0.53,0.27),wue*0.62);   // v310: ruhigere Fluren, Unterschiede eher zwischen den Schlägen als zwischen den Streifen
      fc*=1.0+(0.06*sin(sf*31.4)*(1.0-smoothstep(0.1,0.5,pxs))+0.10*(b1.r-0.5))*nah;
      fc*=1.0-0.22*(1.0-smoothstep(0.03,0.12+pxs*0.5,min(sf,1.0-sf)))*nah;
      float e=(sqrt(d2)-sqrt(d1));
      float lum=clamp(dot(base,vec3(0.3,0.59,0.11))/0.4,0.75,1.25);
      // Rain: Grasstreifen, in der Neuzeit dunkle Hecken
      float rn=1.0-smoothstep(mix(0.03,0.025,neu),mix(0.09,0.075,neu)+pxq*0.8,e+(b1.r-0.5)*0.06);
      vec3 fcol=mix(fc*(0.88+0.24*dn)*lum,mix(lc*0.80,vec3(0.20,0.24,0.14),neu*0.6),rn*0.7);
      k*=smoothstep(0.0,0.15+pxq*0.5,e+(b1.r-0.5)*0.13+(b2.g-0.5)*0.10);   // v350: Feldränder laufen ins Gras aus statt hart zu enden
      lc=mix(lc,fcol*(0.88+0.24*b1.r),k*0.62);
    }
    lc=mix(lc,mix(vec3(0.55,0.485,0.335)*(0.80+0.34*dn2),lc,0.38),ax.a*0.58);   // v373: festgetretene Erde statt heller Scheiben
    vec3 N=normalize(vN);
    vec2 gu=W*3.37;
    float gx=texture2D(det,gu+vec2(0.04,0.0)).r-texture2D(det,gu-vec2(0.04,0.0)).r,gz=texture2D(det,gu+vec2(0.0,0.04)).r-texture2D(det,gu-vec2(0.0,0.04)).r;
    float rough=smoothstep(0.06,0.3,1.0-N.y)+smoothstep(0.3,1.0,vW.y)*0.7;
    N=normalize(N+vec3(gx,0.0,gz)*0.55*rough*(1.0-smoothstep(0.012,0.035,pxW)));
    N=normalize(N+vec3(bnm.x,0.0,bnm.y)*0.85);
    // Gebirge (v324): Grate, Rinnen und Schutthalden aus der Erosionskachel; der grobe Anteil steckt schon im Gelände, hier kommt nur das Feine dazu
    float gK=smoothstep(0.24,0.62,vW.y)*(1.0-kueste)*uBerg*(0.22+0.78*smoothstep(0.012,0.09,1.0-N.y)),gR=0.5,cav=0.0;
    if(gK>0.01){vec2 bu=W/7.0;vec3 b0=texture2D(berg,bu).rgb,bL=texture2D(berg,bu,4.5).rgb;vec2 nd=(b0.rg-bL.rg)*2.0;cav=(b0.b-bL.b)*9.0;gR=clamp(0.5+cav,0.0,1.0);
      N=normalize(N+vec3(nd.x,0.0,nd.y)*1.15*gK);}
    {float lu=dot(lc,vec3(0.3,0.59,0.11));lc=mix(lc,lu*mix(vec3(0.98,1.03,0.80),vec3(1.0,1.0,0.96),smoothstep(0.55,1.0,vW.y)),gK*0.72);}   // Bergwiesen grünlich, weiter oben grau statt rötlich
    float slope=1.0-normalize(vN).y;
    float mtn=smoothstep(0.5,1.2,vW.y);
    float rk=smoothstep(0.24-0.10*mtn,0.46-0.16*mtn,slope+(bh-0.02)*0.10)*smoothstep(0.03,0.09,vW.y);
    float sfein=1.0-N.y;rk=max(rk,gK*clamp(smoothstep(0.10,0.30,sfein+(bh)*0.12)+smoothstep(0.62,0.9,gR)*0.6,0.0,1.0));
    rk=max(rk,smoothstep(2.6,0.6,cd)*step(0.0,cd)*smoothstep(0.1,0.22,vW.y)*smoothstep(0.06,0.16,slope));
    rk*=1.0-kueste*(1.0-fels);
    float strata=0.5+0.5*sin(vW.y*95.0+dn*5.0+texture2D(det,W*0.9).r*3.0);
    vec3 rockC=mix(vec3(0.47,0.45,0.41),vec3(0.70,0.67,0.61),dn)*(0.94+0.09*strata);rockC=mix(rockC,vec3(0.50,0.495,0.485)*(0.80+0.30*dn+0.22*(b1.r-0.5)),gK*0.8);rockC=mix(rockC,base*1.1,0.18*(1.0-gK));rockC*=mix(1.0,0.62+0.62*gR,gK);
    rockC*=mix(1.0,0.72,smoothstep(0.45,0.75,slope)*smoothstep(0.55,0.75,texture2D(det,W*2.3).r));
    {float scr=smoothstep(0.06,0.14,slope)*(1.0-smoothstep(0.16,0.3,slope))*smoothstep(0.35,0.7,vW.y);lc=mix(lc,vec3(0.6,0.57,0.52)*(0.86+0.24*dn),scr*0.35);}
    rockC=mix(rockC,vec3(0.88,0.84,0.74)*(0.88+0.18*dn2),1.0-smoothstep(0.12,0.38,vW.y));
    lc=mix(lc,rockC,rk);
    {float st=smoothstep(0.10,0.24,slope)*smoothstep(0.13,0.24,vW.y)*(1.0-gK*0.45);   // v348: steile Hänge bekommen ihr Muster von der Seite, sonst zieht sich die Bodentextur in die Länge
     if(st>0.01){vec2 sw=abs(N.x)>abs(N.z)?vec2(vW.z,vW.y*0.8):vec2(vW.x,vW.y*0.8);vec4 s1=texture2D(bod,sw*2.3+0.17);float s2=texture2D(det,vec2(sw.x*1.9,sw.y*0.55)).r,s3=texture2D(det,sw*0.43+0.4).r;
      float gr=smoothstep(0.42,0.60,s3*0.6+s1.g*0.4-smoothstep(0.35,0.75,vW.y)*0.22);vec3 hang=mix(vec3(0.42,0.375,0.31),vec3(0.55,0.50,0.42),s2)*(0.62+0.72*s1.r);hang=mix(hang,vec3(0.33,0.36,0.20)*(0.60+0.75*s1.r),gr);
      float bh2=uBerg*smoothstep(0.24,0.42,vW.y);if(bh2>0.01){vec2 u2=W/2.1+0.31;vec3 e0=texture2D(berg,u2).rgb,e1=texture2D(berg,u2,4.0).rgb;float ce=clamp(0.5+(e0.b-e1.b)*12.0,0.0,1.0);N=normalize(N+vec3((e0.r-e1.r)*2.0,0.0,(e0.g-e1.g)*2.0)*2.4*st*bh2*(1.0-gK*0.9));hang=mix(hang,vec3(0.50,0.475,0.43)*(0.7+0.5*s1.r),smoothstep(0.55,0.85,ce)*bh2*0.75);hang*=mix(1.0,0.48+0.98*ce,bh2);}   // v359: Runsen und Felsrippen auch an kleinen Bergen

      lc=mix(lc,hang,st*0.92);}}
    pc=mix(lc0,lc,max(rk,0.6*smoothstep(0.12,0.26,slope)*smoothstep(0.13,0.24,vW.y)));
    float snl=(uSea>2.5?1.12:uSea>1.5?1.5:uSea>0.5?1.72:1.38)+(0.45-gR)*0.55*gK;{float la=abs(uLat.x-(vW.z-uLat.y)/uLat.z);snl+=1.6*(1.0-smoothstep(24.0,38.0,la));}snl-=0.74;float sn=smoothstep(snl,snl+0.25,vW.y+(dn-0.5)*0.5+(dn2-0.5)*0.08*nr)*(1.0-smoothstep(0.5,0.74,slope))*mix(1.0,1.0-smoothstep(0.10,0.34,(1.0-N.y)*0.75+slope*0.45+(gR-0.5)*0.34+(b1.r-0.5)*0.16)*0.93,gK);sn=max(sn,smoothstep(snl+0.3,snl+0.55,vW.y)*0.6*(1.0-smoothstep(0.7,0.9,slope)));
    vec3 snC=mix(vec3(0.86,0.93,1.05),vec3(0.90,0.90,0.90),step(2.5,uSea))*(0.90+0.16*gR);lc=mix(lc,snC,sn);pc=mix(pc,snC,sn);
    float rex=1.25+0.75*mtn;vec3 Nl=normalize(vec3(N.x*rex,N.y,N.z*rex));float dif=max(dot(Nl,sunDir)*0.76+0.24,0.0);
    float ao=1.0-vSh.x*(0.26+0.2*mtn),shd=1.0-vSh.y*0.34;
    vec3 amb=mix(vec3(0.44,0.42,0.40),vec3(0.45,0.50,0.58),smoothstep(0.55,1.0,Nl.y))*ao;
    float cld=smoothstep(0.52,0.66,cs)*0.32*(1.0-smoothstep(0.03,0.12,pxW));
    vec3 Lf=amb*uAmbC+uSunC*dif*0.98*shd*(0.75+0.25*ao)*(1.0-cld);lc*=Lf;pc*=Lf;
    }
    if(anMeer){
    float sd=max(0.0,-cd);
    float dw=texture2D(det,W*0.05).r-0.5;float lb=dot(texture2D(map,vUv+vec2(dw,-dw)*0.004,5.0).rgb,vec3(0.3,0.59,0.11));
    float dep=smoothstep(0.08,0.5,1.0-lb*2.2);dep=mix(dep,max(dep,smoothstep(3.0,15.0,sd)),0.62);
    float g1=texture2D(det,W*0.013+0.7).r,g2=texture2D(det,Wr*0.031+0.2).r,g3=texture2D(det,W*0.083+vec2(time*0.0009,0.0)).r;
    wc=mix(vec3(0.150,0.288,0.335),vec3(0.062,0.138,0.215),dep);
    wc*=1.0+0.16*(g1-0.6)+0.08*(g2-0.6);                                              // Strömungen und Untergrund
    wc=mix(wc,vec3(0.135,0.335,0.355),(1.0-smoothstep(0.0,6.0,sd+(g3-0.6)*5.0))*0.7);   // Türkis im Flachen
    wc=mix(wc,vec3(0.36,0.47,0.40),(1.0-smoothstep(0.0,1.6,sd))*0.6);
    wc=mix(wc,wc*0.62,smoothstep(0.55,0.68,b3.g*0.5+b2.g*0.5)*(1.0-smoothstep(1.0,4.0,sd)));   // Seegras und Riffe
    float pxw=pxW,wf=1.0-smoothstep(0.012,0.05,pxw);
    // gerichtete Dünung in vier Größen: Sinuszüge quer zum Wind, durch Rauschen verzogen und in Gruppen an- und abschwellend
    vec2 wg=vec2(0.0);float kamm=0.0;
    {float vz=(texture2D(det,W*0.052).r-0.6)*4.0+(g3-0.6)*2.5;
     vec2 d0=vec2(0.80,0.60),d1=vec2(0.93,0.36),d2=vec2(0.55,0.83),d3=vec2(0.99,0.11);
     float a0=smoothstep(0.42,0.75,g3),a1=smoothstep(0.42,0.75,texture2D(det,W*0.17+vec2(-time*0.002,time*0.001)).r),gr=smoothstep(0.45,0.72,texture2D(det,Wr*0.11).r);
     float p0=dot(W,d0)*7.0-time*1.1+vz,p1=dot(W,d1)*13.0-time*1.5+vz*1.7+g2*3.0,p2=dot(W,d2)*24.0-time*2.1+vz*2.3+g1*7.0,p3=dot(W,d3)*47.0-time*2.9+vz*3.9+g2*9.0;
     float f0=1.0-smoothstep(0.035,0.13,pxw),f1=1.0-smoothstep(0.025,0.09,pxw),f2=1.0-smoothstep(0.028,0.09,pxw),f3=1.0-smoothstep(0.014,0.045,pxw);
     wg=d0*cos(p0)*0.07*(0.35+a0)*f0+d1*cos(p1)*0.075*(0.3+a1)*f1+d2*cos(p2)*0.065*(0.3+gr)*f2+d3*cos(p3)*0.05*(0.4+a0)*f3;
     kamm=(sin(p0)*(0.35+a0)+sin(p1)*(0.3+a1))*0.4;}
    vec2 wu=vec2(dot(W,vec2(0.8,0.6)),dot(W,vec2(-0.6,0.8)));
    vec2 rb1=texture2D(bod,wu*vec2(0.83,0.37)+vec2(-time*0.016,g1*0.07)).ba-0.5,rb2=texture2D(bod,Wr*0.37+vec2(-time*0.007,time*0.005)+g2*0.05).ba-0.5;
    vec2 rg=(vec2(0.8,0.6)*rb1.x+vec2(-0.6,0.8)*rb1.y*0.45)*0.75+rb2*0.55;rg*=0.55*(1.0-0.7*smoothstep(0.008,0.03,pxw));
    vec3 wn=normalize(vec3(-wg.x-rg.x,1.0,-wg.y-rg.y));
    wc*=1.0+clamp(dot(vec2(wn.x,wn.z),vec2(-0.75,0.45))*1.25,-0.32,0.36)+kamm*0.07*(1.0-smoothstep(0.06,0.2,pxw));
    vec3 V=normalize(cameraPosition-vW);
    float fre=pow(1.0-max(dot(V,wn),0.0),3.0);
    wc=mix(wc,mix(fogCol,vec3(0.56,0.66,0.74),0.55),clamp(fre*0.75+0.02,0.0,0.45));
    {vec3 G=normalize(vec3(-0.30,0.80,-0.52));float r=max(dot(reflect(-G,wn),V),0.0),bahn=pow(r,7.0),fu=texture2D(bod,W*3.3+vec2(time*0.031,-time*0.017)).r*texture2D(bod,Wr*2.6-vec2(time*0.023,0.0)).r;
     wc+=vec3(0.86,0.92,0.90)*(pow(r,28.0)*0.12+bahn*0.035+smoothstep(0.27,0.52,fu)*smoothstep(0.80,1.0,r)*0.17*(1.0-smoothstep(0.02,0.07,pxw)));}
    // vereinzelte Schaumkronen auf den Kämmen
    {float wo=texture2D(det,Wr*0.071-vec2(time*0.0032,0.0)).r,flk=texture2D(bod,wu*vec2(2.6,1.1)-vec2(time*0.04,0.0)).r;
     wc=mix(wc,vec3(0.80,0.84,0.84),smoothstep(0.66,0.76,wo)*smoothstep(0.35,0.85,kamm)*smoothstep(0.55,0.72,flk)*smoothstep(2.0,6.0,sd)*wf*0.6);}
    // Brandung: zwei Wellen mit versetztem Takt laufen auf, reißen ab und zerfallen in Spitzenschaum; vor Fels Gischt
    float sfm=0.0;
    if(sd<4.0&&cd<0.8){
      float sg=mix(sd,max(0.0,-cdg)+0.15*(texture2D(det,W*0.6).r-0.6),smoothstep(0.25,1.5,sd));   // draußen laufen die Wellen glatt, erst am Ufer folgen sie jeder Zacke
      float u1=texture2D(det,W*0.13).r-0.6,lace=texture2D(bod,W*2.7+vec2(time*0.012,time*0.008)).g*0.6+texture2D(bod,Wr*5.3-vec2(time*0.02,0.0)).r*0.4;
      for(int i=0;i<2;i++){float ph=fract(time*0.085+float(i)*0.5+u1*1.1),lage=(1.0-ph)*2.1,br=0.09+0.25*ph,q=(sg-lage)/br;
        float bnd=(q<0.0?smoothstep(-0.5,0.0,q):1.0-smoothstep(0.0,1.6,q));
        sfm=max(sfm,bnd*smoothstep(0.0,0.3,ph)*(1.0-smoothstep(0.80,0.99,ph))*smoothstep(0.40,0.60,lace+bnd*0.12+(texture2D(det,W*0.33+float(i)*0.37).r-0.6)*0.8));}
      sfm=max(sfm,(1.0-smoothstep(0.0,0.35+0.25*sin(time*0.9+u1*9.0),sd))*smoothstep(0.36,0.56,lace)*0.85);
      {float riff=smoothstep(0.60,0.68,texture2D(bod,W*1.9+0.5).g)*(1.0-smoothstep(0.3,1.9,sd))*smoothstep(0.55,0.66,texture2D(det,W*0.043+0.21).r*0.6+texture2D(det,W*0.11).r*0.4);
       sfm=max(sfm,riff*smoothstep(0.35,0.6,lace));wc=mix(wc,vec3(0.25,0.27,0.24),smoothstep(0.66,0.73,texture2D(bod,W*1.9+0.5).g)*(1.0-smoothstep(0.3,1.4,sd))*step(0.01,riff)*0.85);}
    }
    wc=mix(wc,vec3(0.78,0.83,0.82),sfm*0.66*wf+sfm*0.22*(1.0-wf));
    wc*=1.0-0.15*smoothstep(0.42,0.80,cs*0.72+g3*0.16+b2.g*0.12+(g2-0.6)*0.3)*(1.0-smoothstep(0.05,0.2,pxw));             // Wolkenschatten ziehen übers Meer
    }
    vec3 col=mix(wc,lc,landK);
    float own=id>65533.5?nb:id;
    if(own<65533.5&&landK>0.001){
      float g=dot(mix(wc,lc0,landK),vec3(0.3,0.59,0.11));vec3 c2=col;
      if(own>65527.5){c2=mix(col,vec3(dot(col,vec3(0.3,0.59,0.11))),0.18)*0.94;}
      else{
        vec4 p=palAt(own),dp=dispAt(own);float st=floor(p.a*255.0+0.5);
        if(st>8.5){c2=mix(col,vec3(dot(col,vec3(0.3,0.59,0.11))),0.18)*0.94;}
        else if(st<0.5){c2=parch(pc,g);{float wl=cd>0.0&&cd<4.2?1.0-smoothstep(0.10,0.10+fwidth(cd)*1.4,abs(fract(cd*0.72+0.35)-0.5)*1.39):0.0;c2=mix(c2,vec3(0.20,0.135,0.08),wl*0.42*(1.0-cd/4.2));c2*=1.0-0.22*(1.0-smoothstep(0.0,3.5,abs(cd)));}if(id<65527.5&&nb<65527.5&&palAt(nb).a>0.002&&palAt(nb).a<0.034){float aa=max(fwidth(dd)*0.8,0.04);float wU=clamp(1.6*fwidth(dd),0.10,0.34);c2=mix(c2,vec3(0.17,0.13,0.09),0.62*(1.0-smoothstep(wU-aa,wU+aa,dd)));c2*=1.0-0.16*(1.0-smoothstep(0.0,2.2,dd));}}
        else{
          c2=mix(c2,dp.a>0.3?dp.rgb*(0.45+0.75*g):c2*0.6+dp.rgb*0.55,dp.a*(1.0-0.75*kueste));c2*=0.95+0.1*fract(sin(own*12.9898)*43758.5453);
          {float ol=floor(regAt(own).a*255.0+0.5);if(ol<254.5){vec3 oc=palAt(1023.0-ol).rgb;float fw=fwidth(W.x+W.y),sp=0.34*exp2(floor(log2(max(1.0,fogNear/8.0)))),h=abs(fract((W.x+W.y)/sp)-0.5)*2.0,a2=clamp(2.0*fw/sp,0.02,0.45);c2=mix(c2,oc*(0.42+0.85*g)+0.03,0.64*(1.0-smoothstep(0.42-a2,0.42+a2,h)));}}   // besetzt: Streifen in der Farbe des alten Herrn
          if(st>1.5&&st<2.5){c2=mix(c2,vec3(0.95,0.93,0.86),0.05);float pz=fwidth(dd),bw=clamp(5.0*pz,0.12,1.6),gw=clamp(26.0*pz,0.5,4.2),dr=min(dd,max(cd,0.0));c2=mix(c2,vec3(0.93,0.80,0.50),max((1.0-smoothstep(bw*0.6,bw,dr))*0.9,(1.0-smoothstep(0.0,gw,dr))*0.34)*(0.92+0.08*sin(time*2.4)));}
          else if(st>2.5&&st<3.5)c2=mix(c2,vec3(0.78,0.70,0.50),0.16);
          else if(st>3.5&&st<4.5)c2=mix(c2,vec3(0.75,0.28,0.21),0.27);
          else if(st>4.5&&st<5.5)c2=mix(c2,vec3(0.6,0.75,0.92),0.3);
          else if(st>5.5&&st<6.5)c2=mix(c2,vec3(0.55,0.9,0.4),0.26);
          else if(st>6.5&&st<7.5)c2=mix(c2,vec3(1.0,0.84,0.36),0.26);
          else if(st>7.5&&st<8.5){float gg=dot(c2,vec3(0.3,0.59,0.11));c2=mix(c2,vec3(gg*0.7),0.55);}
          if(id<65527.5&&nb<65533.5){
            vec4 q=nb<65527.5?palAt(nb):vec4(0.0);float aa=max(fwidth(dd)*0.8,0.04);
            if(distance(q.rgb,p.rgb)>0.02||q.a<0.002){
              float px=fwidth(dd),wL=clamp(1.9*px,0.06,0.26),wB=clamp(wL+4.8*px,wL+0.2,1.05),ln=1.0-smoothstep(wL-aa,wL+aa,dd),bd=(1.0-smoothstep(wB-aa,wB+aa,dd))*(1.0-ln),gl=(1.0-smoothstep(1.0,4.5,dd))*(1.0-ln);
              c2=mix(c2,p.rgb*(0.55+0.6*g)+0.04,0.32*gl);c2=mix(c2,p.rgb*1.22+0.07,0.97*bd);c2=mix(c2,mix(vec3(0.05,0.04,0.03),p.rgb*0.3,0.3),0.92*ln);
            }else{vec4 rp=regAt(own),rq=regAt(nb);
              if(abs(rp.r-rq.r)>0.002){float kd=abs(rp.g-rq.g)>0.002?1.0:0.0;   // Provinzgrenze (im Spiel „Provinz“ = REGION_LIST)
                if(uEp>0.5){float w=clamp((2.7+0.9*kd)*fwidth(dd),0.18,0.58+0.16*kd),ln=1.0-smoothstep(w-aa,w+aa,dd),r=clamp(w+2.6*fwidth(dd),w+0.2,2.2),hl=(1.0-smoothstep(r-aa,r+aa,dd))*(1.0-ln);
                  c2=mix(c2,vec3(0.94,0.85,0.62),0.66*hl);c2=mix(c2,vec3(0.27,0.075,0.04),(0.90+0.08*kd)*ln);}   // rotbrauner Kern wie im Atlas, heller Saum: kein Fluss, auf Wald und Feld lesbar
                else{float w=clamp((0.9+0.6*kd)*fwidth(dd),0.05,0.22+0.14*kd),ln=1.0-smoothstep(w-aa,w+aa,dd);c2=mix(c2,vec3(0.14,0.12,0.09),(0.28+0.18*kd)*ln);}}
              else if(uEp>0.5){float wf2=clamp(0.8*fwidth(dd),0.03,0.20),ln=1.0-smoothstep(wf2*0.5,wf2+aa*0.6,dd);c2=mix(c2,vec3(0.16,0.14,0.10),0.20*ln);}   // Ortsgrenze tritt zurück
              else{float wf2=clamp(1.7*fwidth(dd),0.07,0.34),ln=1.0-smoothstep(wf2-aa,wf2+aa,dd),hl=(1.0-smoothstep(1.6-aa,1.6+aa,dd))*(1.0-ln);
                c2=mix(c2,vec3(0.11,0.095,0.075),0.58*ln);c2=mix(c2,c2*1.1+0.03,0.18*hl);}}   // Antike: die Orte zählen

          }
        }
        if(id<65527.5&&nb<65533.5){float Lme=st>8.5?1.0:0.0,Lnb=nb<65527.5?(palAt(nb).a*255.0>8.5?1.0:0.0):((nb-65528.0)>uEp+0.5?1.0:0.0);
          if(Lme!=Lnb&&Lme<0.5&&st<0.5)c2=mix(mix(locked(pc),c2,0.5),c2,smoothstep(0.0,3.5,dd));}
      }
      if(uEp<3.5){float sL=sperre(W);if(sL>0.0)c2=mix(c2,locked(pc),smoothstep(0.12,0.88,sL));}
      col=mix(col,c2,landK);
      {float sv=regAt(own).b;if(sv>0.004){float fl=smoothstep(0.50,0.60,b2.g*0.5+b3.g*0.3+dn*0.2);float gr2=dot(col,vec3(0.3,0.59,0.11));col=mix(col,mix(vec3(gr2),col,0.55)*vec3(0.88,0.80,0.70),min(1.0,sv*1.2)*landK);col=mix(col,vec3(0.125,0.108,0.092)*(0.7+0.7*b1.r),fl*0.66*sv*landK);}}
    }
    col=mix(col,tint,tintA);
    float cl=texture2D(det,W*0.0123+vec2(time*0.008,time*0.004)).r*0.6+texture2D(det,W*0.0292-vec2(time*0.005,0.0)).r*0.4;
    col*=(1.0-0.24*smoothstep(0.50,0.70,cl))*(1.0+0.09*smoothstep(0.50,0.36,cl)*vec3(1.05,1.0,0.86));   // Wolkenschatten und Lichtinseln dazwischen
    {vec3 wt=vec3(0.0);float wn1=texture2D(det,W*0.031+vec2(time*0.004,0.0)).r-0.5;   // Wetter der Provinzen: x Regen, y Schnee, z Nebel (wie in der Schlacht)
     for(int i=0;i<8;i++){vec4 q=uWet[i];if(q.w<0.5)continue;float a=1.0-smoothstep(q.z*0.55,q.z*1.25,length(vW.xz-q.xy)+wn1*1.6);if(q.w<1.5)wt.x=max(wt.x,a);else if(q.w<2.5)wt.y=max(wt.y,a);else wt.z=max(wt.z,a);}
     float lw=dot(col,vec3(0.3,0.59,0.11));
     col=mix(col,mix(vec3(lw),col,0.90)*vec3(0.74,0.77,0.79),wt.x*0.85);
     float sb=smoothstep(0.35,0.6,dn*0.6+dn2*0.4+wt.y*0.25);col=mix(col,mix(col*0.8,vec3(0.78,0.82,0.88),sb*landK*0.8),wt.y);
     col=mix(col,mix(col*0.86,vec3(0.47,0.51,0.51),0.55),wt.z*(0.30+0.5*texture2D(det,W*0.05+vec2(time*0.006,time*0.002)).r));}
    col=clamp((col-0.5)*1.02+0.515,0.0,1.0)*vec3(1.02,1.0,0.965);
    {float lu=dot(col,vec3(0.3,0.59,0.11));col=mix(vec3(lu),col,0.9);}
    {float ed=min(min(vUv.x,1.0-vUv.x)*wsz.x,min(vUv.y,1.0-vUv.y)*wsz.y);col=mix(vec3(0.075,0.18,0.25),col,smoothstep(0.0,1.6,ed));}
    {float hz=smoothstep(1.12,1.85,vDepth/max(cameraPosition.y,0.5))*(1.0-smoothstep(9.0,16.0,cameraPosition.y));vec3 vd=normalize(vW-cameraPosition);float zs=max(dot(normalize(vd.xz+1e-4),vec2(-0.970,0.243)),0.0);col=mix(col,mix(vec3(0.42,0.51,0.58),vec3(0.80,0.67,0.47),zs*zs),hz*(0.24+0.22*zs*zs));}   // Dunst zum Horizont hin
    {float fk=clamp((vDepth-fogNear)/(fogFar-fogNear),0.0,1.0);col=mix(col,vec3(dot(col,vec3(0.3,0.59,0.11))),fk*0.35);col=mix(col,fogCol,fk);}
    gl_FragColor=vec4(mix(col,stimmung(col),0.62),1.0);
  }`;
// Gebackene Geländeverschattung statt Shadow-Mapping: kostet nur beim Laden, nicht pro Bild.
// x = Talverschattung (Höhe unter Umgebungsmittel), y = Schlagschatten entlang der Sonnenrichtung.
function bakeShade(hg,HGW,HGH,sx,sz){
  const N=HGW*HGH,out=new Uint8Array(N*2),hb=blurGrid(hg,HGW,HGH,5);let hmax=0;for(let i=0;i<N;i++)if(hg[i]>hmax)hmax=hg[i];
  const L=Math.hypot(SUN.x,SUN.z),dxw=SUN.x/L,dzw=SUN.z/L,tanE=SUN.y/L,st=Math.min(sx,sz)*0.9,dc=dxw*st/sx,dr=dzw*st/sz,rise=tanE*st;
  const at=(c,r)=>{if(c<0||r<0||c>=HGW-1||r>=HGH-1)return-0.03;const c0=c|0,r0=r|0,u=c-c0,v=r-r0,i=r0*HGW+c0;return hg[i]*(1-u)*(1-v)+hg[i+1]*u*(1-v)+hg[i+HGW]*(1-u)*v+hg[i+HGW+1]*u*v;};
  for(let r=0;r<HGH;r++)for(let c=0;c<HGW;c++){const i=r*HGW+c,h=hg[i];if(h<=0)continue;
    out[i*2]=clamp((hb[i]-h)*5.5,0,1)*255;
    let s=0,hr=h+0.004,cc=c,rr=r;
    for(let k=1;k<90;k++){cc+=dc;rr+=dr;hr+=rise;if(hr>hmax)break;const d=at(cc,rr)-hr;if(d>0){const v=d/(0.012+0.006*k);if(v>s){s=v;if(s>=1){s=1;break;}}}}
    out[i*2+1]=clamp(s,0,1)*255;}
  return out;}
// Gebirge (v324): ein nahtloses, durch Erosion gerechnetes Stück Hochgebirge (tools/berge). Hier die Höhe 128×128 für das Gelände, fein als img/berge.webp für Licht und Farbe. Beides liegt deckungsgleich (Kachel BERG_P Karteneinheiten).
