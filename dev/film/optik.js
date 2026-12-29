/* Film-Optik (läuft im Schlachtkern): Akkumulation vieler Proben je Bild – Kantenglättung, echte Schärfentiefe über die Linse, weiche Schatten
   (Sonne je Probe leicht versetzt), Bewegungsunschärfe (Zeit je Probe). Je Probe: Bodennebel und Lichtstrahlen (Schattenkarte der Sonne).
   Am Ende: Glanz, Halation, Filmkurve, Farbstimmung, Vignette, Korn. */
const OPTIK=(()=>{
  let W=0,HH=0,rtS=null,rtA=null,rtB1=[],Q,SC,CAM;
  const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mk=(u,f,add)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'precision highp float;varying vec2 vU;'+f,depthTest:false,depthWrite:false,toneMapped:false,
    transparent:!!add,blending:add?THREE.CustomBlending:THREE.NoBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation});
  const NOISE=`float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const mAtmo=mk({tC:{value:null},tD:{value:null},tS:{value:null},invVP:{value:new THREE.Matrix4()},sM:{value:new THREE.Matrix4()},cam:{value:new THREE.Vector3()},sd:{value:new THREE.Vector3()},
      cSonne:{value:new THREE.Vector3()},cLuft:{value:new THREE.Vector3()},neb:{value:new THREE.Vector4()},schacht:{value:0},zeit:{value:0},saat:{value:0},gew:{value:1},schein:{value:1}},
    `uniform sampler2D tC,tD,tS;uniform mat4 invVP,sM;uniform vec3 cam,sd,cSonne,cLuft;uniform vec4 neb;uniform float schacht,zeit,saat,gew,schein;${NOISE}
float unp(vec4 v){return dot(v,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));}
float licht(vec3 p){vec4 c=sM*vec4(p,1.);vec3 q=c.xyz/c.w;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;return step(q.z-.002,unp(texture2D(tS,q.xy)));}
void main(){
  vec4 t=texture2D(tC,vU);vec3 c=pow(max(t.rgb,0.),vec3(2.2));
  float d=texture2D(tD,vU).x;vec4 w=invVP*vec4(vU*2.-1.,d*2.-1.,1.);w.xyz/=w.w;vec3 v=w.xyz-cam;float L=length(v);vec3 r=v/L;bool himmel=d>.999999;
  float s=max(dot(r,sd),0.);
  if(himmel){L=900.;c+=cSonne*(pow(s,2500.)*14.+pow(s,220.)*.55+pow(s,18.)*.07)*schein;}
  else c*=1.+1.4*smoothstep(.55,1.,max(c.r,max(c.g,c.b)));   // Glanzlichter bekommen Kraft
  /* Bodennebel: neb = (Dichte je m, Sockelhöhe, Abfallhöhe, Ballung) */
  float ry=r.y,k=1./neb.z,a=neb.x*exp(-max(cam.y-neb.y,-4.)*k),od=abs(ry*k*L)<.001?a*L:a*(1.-exp(-ry*k*L))/(ry*k);od=clamp(od,0.,6.);
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+saat*17.13)*43758.5453);
  float Lm=min(L,260.),m=0.;for(int i=0;i<6;i++){vec3 p=cam+r*Lm*(float(i)+j)/6.;m+=n3(p*vec3(.045,.11,.045)+vec3(zeit*.09,0.,zeit*.04))*.65+n3(p*vec3(.13,.3,.13)-vec3(zeit*.2,0.,0.))*.35;}
  od*=mix(1.,smoothstep(.22,.78,m/6.)*2.,neb.w);
  float T=exp(-od);
  float g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*dot(r,sd),1.5);
  /* Lichtstrahlen: entlang des Blicks fragen, wo die Sonne hinkommt */
  float Ls=min(L,150.),vis=0.;for(int i=0;i<28;i++){vec3 p=cam+r*Ls*(float(i)+j)/28.;float hh=exp(-max(p.y-neb.y,0.)/(neb.z*3.));vis+=licht(p)*(.35+.65*hh)*(.55+.9*n3(p*.09+vec3(zeit*.12)));}vis/=28.;
  vec3 ein=cLuft+cSonne*ph*.16*mix(.45,vis,.85);
  c=c*T+ein*(1.-T);
  c+=cSonne*vis*schacht*ph*(Ls/150.)*(himmel?.35:1.)*.09;
  gl_FragColor=vec4(c*gew,gew);}`,true);
  const mHell=mk({t:{value:null},p:{value:new THREE.Vector2()},ab:{value:0}},`uniform sampler2D t;uniform vec2 p;uniform float ab;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vU+o*p).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(ab>0.?c*max(0.,l-ab)/max(l,1e-4):c,1.);}`);
  const mWeich=mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.231).rgb+texture2D(t,vU-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
  const mEnd=mk({t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},bel:{value:1},glanz:{value:.5},tief:{value:new THREE.Vector3(1,1,1)},hoch:{value:new THREE.Vector3(1,1,1)},sat:{value:1},kon:{value:.3},hebe:{value:0},zeit:{value:0},korn:{value:1},rand:{value:new THREE.Vector2()},px:{value:new THREE.Vector2()},blende:{value:1}},
    `uniform sampler2D t,b1,b2,b3;uniform float bel,glanz,sat,kon,hebe,zeit,blende,korn;uniform vec3 tief,hoch;uniform vec2 px,rand;
float sch(float x){return x<.62?x:.62+.38*(1.-exp(-(x-.62)/.44));}
void main(){
  vec2 v=vU-.5;
  vec3 c=texture2D(t,vU).rgb;
  vec3 g1=texture2D(b1,vU).rgb,g2=texture2D(b2,vU).rgb,g3=texture2D(b3,vU).rgb;
  c+=(g1*.35+g2*.35+g3*.45)*glanz;
  c+=vec3(1.,.28,.08)*max(0.,g2.r-g2.b*.5)*.10*glanz;   // Halation
  c*=bel;
  c=vec3(sch(c.r),sch(c.g),sch(c.b));
  c=pow(max(c,0.),vec3(1./2.2));
  float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);
  c*=mix(tief,hoch,smoothstep(.08,.72,l));
  c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),kon);
  c=hebe+c*(1.-hebe);
  c*=1.-smoothstep(.18,.95,length(v*vec2(1.,.72))*1.55)*.42;
  c*=(1.-rand.x*(1.-smoothstep(.05,.55,vU.y)))*(1.-rand.y*(1.-smoothstep(.06,.30,vU.x)));   // Verlauffilter unten und links
  float n=fract(sin(dot(gl_FragCoord.xy+fract(zeit*7.31)*97.,vec2(12.9898,78.233)))*43758.5453)-.5,m=fract(sin(dot(gl_FragCoord.xy*.73+fract(zeit*3.17)*53.,vec2(39.346,11.135)))*24634.6345)-.5;
  c+=(n+m)*.022*(1.-l*.65)*korn;
  gl_FragColor=vec4(c*blende,1.);}`);
  function bauen(w,h){
    if(!Q){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
      Q=new THREE.Mesh(geo,mEnd);Q.frustumCulled=false;SC=new THREE.Scene();SC.add(Q);CAM=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}
    if(w===W&&h===HH)return;W=w;HH=h;
    const rt=(w,h,typ,tiefe)=>{const r=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:typ,depthBuffer:!!tiefe,stencilBuffer:false});if(tiefe){r.depthTexture=new window.THREE.DepthTexture(w,h,THREE.UnsignedIntType);r.texture.encoding=THREE.sRGBEncoding;}return r;};
    for(const r of[rtS,rtA,...rtB1])if(r)r.dispose();
    rtS=rt(w,h,THREE.UnsignedByteType,true);rtA=rt(w,h,THREE.HalfFloatType);
    rtB1=[];for(const d of[4,8,16])rtB1.push(rt(w/d|0,h/d|0,THREE.HalfFloatType),rt(w/d|0,h/d|0,THREE.HalfFloatType));
  }
  const pass=(m,z)=>{Q.material=m;renderer.setRenderTarget(z);renderer.render(SC,CAM);};
  return{
    start(w,h){bauen(w,h);renderer.setRenderTarget(rtA);renderer.setClearColor(0,0);renderer.clear();},
    /* eine Probe: Szene zeichnen, Nebel und Strahlen darüber, aufaddieren */
    probe(n,o,saat){
      UNB.value=1;renderer.setClearColor(HOR,0);renderer.setRenderTarget(rtS);renderer.clear();renderer.render(scene,camera);OPTIK.info={aufrufe:renderer.info.render.calls,dreiecke:renderer.info.render.triangles};
      const u=mAtmo.uniforms;u.tC.value=rtS.texture;u.tD.value=rtS.depthTexture;u.tS.value=sun.shadow.map?sun.shadow.map.texture:null;
      u.invVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);u.sM.value.copy(sun.shadow.matrix);u.cam.value.copy(camera.position);u.sd.value.copy(SD);
      u.cSonne.value.fromArray(o.cSonne);u.cLuft.value.fromArray(o.cLuft);u.neb.value.fromArray(o.nebel);u.schacht.value=o.schacht;u.schein.value=o.schein==null?1:o.schein;u.zeit.value=o.zeit;u.saat.value=saat;u.gew.value=1/n;
      renderer.autoClear=false;pass(mAtmo,rtA);renderer.autoClear=true;
    },
    ende(o){
      let q=rtA,w=W,h=HH;
      for(let k=0;k<3;k++){const A=rtB1[k*2],B=rtB1[k*2+1];mHell.uniforms.t.value=q.texture;mHell.uniforms.p.value.set(1/w,1/h);mHell.uniforms.ab.value=k?0:.72;pass(mHell,A);
        for(const s of[1,2]){mWeich.uniforms.t.value=A.texture;mWeich.uniforms.d.value.set(s/A.width,0);pass(mWeich,B);mWeich.uniforms.t.value=B.texture;mWeich.uniforms.d.value.set(0,s/A.height);pass(mWeich,A);}
        q=A;w=A.width;h=A.height;}
      const E=mEnd.uniforms;E.t.value=rtA.texture;E.b1.value=rtB1[0].texture;E.b2.value=rtB1[2].texture;E.b3.value=rtB1[4].texture;
      E.bel.value=o.bel;E.glanz.value=o.glanz;E.tief.value.fromArray(o.tief);E.hoch.value.fromArray(o.hoch);E.sat.value=o.sat;E.kon.value=o.kon;E.hebe.value=o.hebe||0;E.zeit.value=o.zeit;E.korn.value=o.korn==null?1:o.korn;E.rand.value.fromArray(o.rand||[0,0]);E.blende.value=o.blende==null?1:o.blende;
      pass(mEnd,null);renderer.setRenderTarget(null);
    }
  };
})();
