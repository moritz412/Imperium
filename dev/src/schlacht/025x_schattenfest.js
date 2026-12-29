/* ---- Feste Schatten (29.12., Trick 2): Was sich nicht bewegt, wirft seinen Schatten einmal in ein eigenes Bild; danach zeichnet die Schattenkarte je Bild nur dieses Bild zurück und die bewegten Dinge dazu.
   Gilt, solange Blick und Sonne ruhen (beim Schwenken wird wie bisher alles gezeichnet). Was sich öfter ändert (Truppen, Geräte, Umbauten), erkennt sich selbst als beweglich. ?fest=0 schaltet ab. ---- */
const SCHFEST=(()=>{
  if(!bildAn('fest')||!SONNE_AN)return{an:false,vor(){},nach(){},weg(){},info:null};
  let CACHE=null,key='',ruhig=0,bild=0,spar=0,neu=0,akt=false,S=[],aus=false;const merk=new WeakMap(),scratch=new THREE.WebGLRenderTarget(4,4),B=new THREE.Scene(),res=new THREE.Vector2();B.autoUpdate=false;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const zurueck=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
  zurueck.customDepthMaterial=new THREE.ShaderMaterial({uniforms:{t:{value:null},r:{value:res}},side:THREE.DoubleSide,extensions:{fragDepth:true},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'#include <packing>\nuniform sampler2D t;uniform vec2 r;void main(){vec4 c=texture2D(t,gl_FragCoord.xy/r);gl_FragColor=c;gl_FragDepthEXT=min(unpackRGBAToDepth(c),1.);}'});
  zurueck.frustumCulled=false;zurueck.castShadow=false;scene.add(zurueck);
  function marke(o){const g=o.geometry,m=o.matrixWorld.elements,p=g.attributes.position;return(o.isInstancedMesh?o.instanceMatrix.version*7919+o.count*131:0)+(p?p.version*13:0)+(g.index?g.index.version*17:0)+m[12]*3.1+m[13]*5.3+m[14]*7.7+m[0]*11.3+m[2]*17.9+(isFinite(g.drawRange.count)?g.drawRange.count*.37:0)+o.id*1.7;}
  function sammeln(){const L=[];let k=0;scene.traverseVisible(o=>{if(!o.castShadow||o===zurueck||!(o.isMesh||o.isPoints||o.isLine))return;const g=o.geometry,a=g.attributes;
      if(o.isSkinnedMesh||a.aBone||a.aAnim)return;const s=marke(o);let e=merk.get(o);if(!e){e={s,n:0,t:-999};merk.set(o,e);}else if(e.s!==s){e.n=bild-e.t<40?e.n+1:1;e.t=bild;e.s=s;}
      if(e.n>=3&&bild-e.t<120)return;L.push(o);k+=s;});return[L,k];}
  return{an:true,
    vor(){akt=false;if(aus||!sun.castShadow||!renderer.shadowMap.enabled)return;bild++;const sh=sun.shadow,[L,k]=sammeln(),p=sun.position,t=sun.target.position;
      const neuK=[shExt,sh.mapSize.x,p.x,p.y,p.z,t.x,t.y,t.z,L.length,k].join('|');if(neuK!==key){key=neuK;ruhig=0;return;}
      if(++ruhig<2)return;
      if(ruhig===2){   // Blick ruht: feste Werfer einmal in das eigene Bild zeichnen
        if(CACHE&&CACHE.width!==sh.mapSize.x){CACHE.dispose();CACHE=null;}const echt=sh.map,alt=renderer.getRenderTarget(),ac=renderer.autoClear;sh.map=CACHE;
        B.children=[sun,sun.target,...L];B.overrideMaterial=leerB;renderer.autoClear=true;renderer.setRenderTarget(scratch);renderer.render(B,camera);
        CACHE=sh.map;sh.map=echt;B.children=[];renderer.setRenderTarget(alt);renderer.autoClear=ac;neu++;}
      if(!CACHE||!sh.map)return;S=L;for(const o of S)o.castShadow=false;res.set(CACHE.width,CACHE.height);zurueck.customDepthMaterial.uniforms.t.value=CACHE.texture;zurueck.castShadow=true;akt=true;spar++;},
    nach(){if(!akt)return;for(const o of S)o.castShadow=true;zurueck.castShadow=false;S=[];akt=false;},
    ab(){aus=true;},
    get info(){return{bilder:bild,gespart:spar,neu};},
    weg(){if(CACHE)CACHE.dispose();CACHE=null;scratch.dispose();geo.dispose();zurueck.material.dispose();zurueck.customDepthMaterial.dispose();}};})();
