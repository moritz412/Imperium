/* ---- Vorwärmen (30.12.): Alles, was die Schlacht je zeigt (wartende Verstärkung, andere Entfernungsstufen, Trümmer, Feuer, Leichen), wird noch unter dem Ladeschirm einmal in ein winziges Bild gezeichnet.
   Three.js lädt Netze, Bilder und Programme sonst erst hoch, wenn sie zum ersten Mal im Blick sind, also mitten im Kampf. ?warm=0 schaltet ab. ---- */
async function vorwaermen(){   // in kleinen Gruppen mit Luft dazwischen: der Ladeschirm lebt weiter, statt viele Sekunden zu stehen
  if(BQ.get('warm')==='0')return;const L=[],N=[],alt=renderer.getRenderTarget(),t0=performance.now(),zu=()=>{for(const [o,v,f,z,q,l] of L.splice(0)){o.visible=v;o.frustumCulled=f;o.layers.mask=l;if(z>=0)o.count=z;if(q>=0&&q>o.geometry.instanceCount)o.geometry.instanceCount=q;}};let R=null,laengst=0;
  try{if(FEU)FEU.vor();
    scene.traverse(o=>{const g=o.geometry,z=o.isInstancedMesh?o.count:-1,q=g&&g.isInstancedBufferGeometry?g.instanceCount:-1;L.push([o,o.visible,o.frustumCulled,z,q,o.layers.mask]);
      o.visible=true;o.frustumCulled=false;if(z>1)o.count=1;if(q>1)g.instanceCount=1;   // ein Stück je Netz genügt: hochgeladen wird immer der ganze Puffer
      if(g&&(o.isMesh||o.isPoints||o.isLine)){N.push([o,o.layers.mask]);o.layers.mask=0;}});
    R=new THREE.WebGLRenderTarget(16,16,{depthBuffer:true,stencilBuffer:true});R.texture.encoding=THREE.sRGBEncoding;   // gleiche Kodierung wie das Hauptbild, sonst andere Programme
    for(let i=0,n=6;i<N.length&&!abbauT;){const G=N.slice(i,i+=n),t=performance.now();for(const [o,l] of G)o.layers.mask=l;
      renderer.setRenderTarget(R);renderer.render(scene,camera);renderer.setRenderTarget(alt);for(const [o] of G)o.layers.mask=0;
      const d=performance.now()-t;laengst=Math.max(laengst,d);n=d>200?Math.max(1,n>>1):d<60?Math.min(24,n+2):n;$('balki').style.width=Math.round(92+4*i/N.length)+'%';await new Promise(r=>setTimeout(r,0));}
  }catch(e){console.warn('Vorwärmen',e);}
  zu();renderer.setRenderTarget(alt);if(R)R.dispose();window._warmMs=Math.round(performance.now()-t0);window._warmMax=Math.round(laengst);
}
/* ---- Probelauf (30.12.): Auf dem iPad wird im Kampf nichts mehr umgeschaltet. Ob das Gerät das volle Nachbild trägt, entscheiden sechs echte Bilder unter dem Ladeschirm.
   Erst unter 13 Bildern je Sekunde fallen Raumverschattung und Strahlen weg, Schärfe und Schatten nie. ?probe=0 schaltet ab. ---- */
async function probelauf(){
  if(!STARR||BESUCH||BQ.get('probe')==='0'||!NACHB.an)return;const g=renderer.getContext(),px=new Uint8Array(4);let b=1e9;
  try{for(let i=0;i<6&&!abbauT;i++){const t=performance.now();NACHB.zeichne();renderer.setRenderTarget(null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);if(i>1)b=Math.min(b,performance.now()-t);await new Promise(r=>setTimeout(r,0));}}catch(e){console.warn('Probelauf',e);return;}
  if(abbauT)return;const n=b>100?2:b>77?1:0;if(n)NACHB.vorab(n);window._probeMs=Math.round(b);
  if(OPT.log)OPT.log('Schlacht bereit','Vorwärmen '+(window._warmMs||0)+' ms (längster Teil '+(window._warmMax||0)+'), Probebild '+Math.round(b)+' ms'+(n?', Nachbild vereinfacht (Stufe '+n+')':''));
}
