/* ---- Vorwärmen (30.12.): Alles, was die Schlacht je zeigt (wartende Verstärkung, andere Entfernungsstufen, Trümmer, Feuer, Leichen), wird noch unter dem Ladeschirm einmal in ein winziges Bild gezeichnet.
   Three.js lädt Netze, Bilder und Programme sonst erst hoch, wenn sie zum ersten Mal im Blick sind, also mitten im Kampf. ?warm=0 schaltet ab. ---- */
function vorwaermen(){
  if(BQ.get('warm')==='0')return;const L=[],alt=renderer.getRenderTarget(),t0=performance.now();let R=null;
  try{if(FEU)FEU.vor();
    scene.traverse(o=>{const g=o.geometry,z=o.isInstancedMesh?o.count:-1,q=g&&g.isInstancedBufferGeometry?g.instanceCount:-1;L.push([o,o.visible,o.frustumCulled,z,q]);
      o.visible=true;o.frustumCulled=false;if(z>1)o.count=1;if(q>1)g.instanceCount=1;});   // ein Stück je Netz genügt: hochgeladen wird immer der ganze Puffer
    R=new THREE.WebGLRenderTarget(16,16,{depthBuffer:true,stencilBuffer:true});R.texture.encoding=THREE.sRGBEncoding;   // gleiche Kodierung wie das Hauptbild, sonst andere Programme
    renderer.setRenderTarget(R);renderer.render(scene,camera);
  }catch(e){console.warn('Vorwärmen',e);}
  for(const [o,v,f,z,q] of L){o.visible=v;o.frustumCulled=f;if(z>=0)o.count=z;if(q>=0&&q>o.geometry.instanceCount)o.geometry.instanceCount=q;}
  renderer.setRenderTarget(alt);if(R)R.dispose();window._warmMs=Math.round(performance.now()-t0);
}
