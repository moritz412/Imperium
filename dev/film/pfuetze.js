/* Pfuetze (nur im Film, laeuft im Schlachtkern): Schlamm mit echter Uferlinie, spiegelndes Wasser mit Ringen aus Schritten, Spritzer. Texturen: tex/schlamm*.jpg (Poly Haven Brown Mud 03, CC0). */
const PFUETZE=(()=>{
  let M=null,R=null,an=false,Y=0,tr=null;const RINGE=[],MAXR=8,kam=new THREE.PerspectiveCamera(),TM=new THREE.Matrix4();
  const lade=f=>new Promise((ok,no)=>new THREE.TextureLoader().load('tex/'+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;ok(t);},null,no));
  const rau=(x,z)=>{let v=0,a=1,t=0,f=1.1;for(let o=0;o<5;o++){v+=a*vnp((x+40)*f/64,(z+40)*f/64,Math.round(64));t+=a;a*=.52;f*=2.07;}return v/t-.5;};
  const pegel=.105;   // Wasserspiegel ueber dem Gelaende
  function hoehe(x,z,cx,cz){const dx=(x-cx)/2.05,dz=(z-cz-.10)/1.42,r=Math.hypot(dx,dz)+.075*Math.sin(Math.atan2(dz,dx)*3+1.1)+.05*Math.sin(Math.atan2(dz,dx)*5+.4);
    const n=vn(x*1.7+3,z*1.7+9)-.5,m=vn(x*5.3,z*5.3)-.5,k=vn(x*15,z*15)-.5;let h=.045+.13*Math.min(1.25,Math.pow(Math.max(0,r),1.6))+n*.075+m*.030+k*.010;
    const d=Math.hypot(x-cx,z-cz),rand=Math.max(0,Math.min(1,(d-2.5)/1.5));return h*(1-rand)+.012*rand;}
  async function bauen(cx,cz){
    const[td,tn,ro]=await Promise.all([lade('schlamm.jpg'),lade('schlamm_n.jpg'),lade('schlamm_r.jpg')]);td.encoding=THREE.sRGBEncoding;
    Y=H(cx,cz);const g=new THREE.PlaneGeometry(8.4,8.4,260,260);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,C=new Float32Array(p.count*4);
    for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz,h=hoehe(x,z,cx,cz),d=Math.hypot(x-cx,z-cz);p.setXYZ(i,x,H(x,z)*(d>2.5?1:0)+(d>2.5?0:Y)+h,z);uv.setXY(i,x*.62,z*.62);
      const nass=1-Math.max(0,Math.min(1,(h-pegel)/.06)),e=.42+.42*(1-nass);C[i*4]=C[i*4+1]=C[i*4+2]=e;C[i*4+3]=1-Math.max(0,Math.min(1,(d-3.1)/1.0));}
    g.setAttribute('color',new THREE.BufferAttribute(C,4));g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({map:td,normalMap:tn,roughnessMap:ro,normalScale:new THREE.Vector2(.85,.85),vertexColors:true,transparent:true,roughness:.95,metalness:0});mat.defines=Object.assign({STANDARD:'',USE_COLOR_ALPHA:''},mat.defines);
    const schlamm=new THREE.Mesh(g,mat);schlamm.receiveShadow=true;schlamm.renderOrder=1;scene.add(schlamm);
    R=new THREE.WebGLRenderTarget(1600,900,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});R.texture.encoding=THREE.sRGBEncoding;
    const u={tR:{value:R.texture},tM:{value:TM},uT:{value:0},uR:{value:Array.from({length:MAXR},()=>new THREE.Vector4(0,0,-99,0))},uS:{value:SD},uK:{value:new THREE.Vector3()},uC:{value:new THREE.Vector2(cx,cz)}};
    const w=new THREE.PlaneGeometry(6,6);w.rotateX(-PI/2);
    M=new THREE.Mesh(w,new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 vP;uniform mat4 tM;varying vec4 vT;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vT=tM*q;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:`uniform sampler2D tR;uniform float uT;uniform vec4 uR[${MAXR}];uniform vec3 uS,uK;uniform vec2 uC;varying vec3 vP;varying vec4 vT;
float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
void main(){if(length((vP.xz-uC)*vec2(.82,1.))>2.25)discard;vec2 n=vec2(0.);
  for(int i=0;i<${MAXR};i++){vec4 r=uR[i];float a=uT-r.z;if(a<0.||a>4.)continue;vec2 d=vP.xz-r.xy;float L=length(d)+1e-3,c=.62;   // Ringe: laufen mit .6 m/s nach aussen, hinten laenger
    float x=L-c*a,hu=exp(-pow(x/(.055+.16*a),2.));n+=d/L*sin(x*(62.-18.*min(a,1.6)))*hu*r.w*exp(-a*1.15)/sqrt(.35+L);}
  vec2 q=vP.xz;n+=(vec2(no(q*7.+uT*.6),no(q*7.+19.-uT*.5))-.5)*.011+(vec2(no(q*23.-uT*1.1),no(q*23.+7.+uT))-.5)*.006;
  vec3 v=normalize(uK-vP),N=normalize(vec3(n.x,1.,n.y));vec2 uv=vT.xy/vT.w+n*vec2(.55,.9);
  vec3 s=vec3(0.);vec2 b=vec2(.0011,.0016);s+=texture2D(tR,uv).rgb*.4;s+=texture2D(tR,uv+b).rgb*.15;s+=texture2D(tR,uv-b).rgb*.15;s+=texture2D(tR,uv+b*vec2(1.,-1.)).rgb*.15;s+=texture2D(tR,uv-b*vec2(1.,-1.)).rgb*.15;
  float co=max(dot(v,N),0.),F=.40+.60*pow(1.-co,2.2);vec3 grund=vec3(.085,.062,.043)*(.8+.5*no(q*5.));
  vec3 r=reflect(-v,N);float g=pow(max(dot(r,uS),0.),420.)*1.6+pow(max(dot(r,uS),0.),40.)*.18;
  gl_FragColor=vec4(mix(grund,s,F)+vec3(1.,.78,.5)*g,1.);}`}));
    M.position.set(cx,Y+pegel,cz);scene.add(M);an=true;
    /* Tropfen */
    const N=1100;tr=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:{value:SD}},vertexShader:'varying vec3 vN,vV;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vV=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 vN,vV;uniform vec3 uS;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-max(dot(n,v),0.),2.),g=pow(max(dot(refract(-v,n,.75),uS),0.),6.),h=pow(max(dot(reflect(-v,n),uS),0.),60.);gl_FragColor=vec4(mix(vec3(.30,.26,.22),vec3(.80,.76,.72),f)+vec3(1.,.80,.55)*(g*.42+h*1.2),clamp(.10+.50*f+g*.5+h,0.,1.));}'}),N);tr.frustumCulled=false;tr.castShadow=false;tr.renderOrder=4;tr.count=0;tr.userData.D=[];scene.add(tr);
    for(const g of GRAS)g.m.visible=false;umHide(cx,cz,16);
  }
  function ring(x,z,t,st){RINGE.push([x,z,t,st]);if(RINGE.length>MAXR)RINGE.shift();}
  function spritzer(x,z,t,n,wucht,zufall){for(let i=0;i<n&&tr.userData.D.length<1100;i++){const a=zufall()*TAU,k=zufall(),v=wucht*(.35+k*.9),st=.55+zufall()*.8;tr.userData.D.push({x:x+Math.cos(a)*.10,z:z+Math.sin(a)*.10,t:t+zufall()*.03,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:v*st*1.7,g:.0022+.0075*Math.pow(zufall(),3)*(1+wucht*.3)});}}
  const o3=new THREE.Object3D();
  function bild(t){if(!an)return;const U=M.material.uniforms;U.uT.value=t;RINGE.forEach((r,i)=>U.uR.value[i].set(...r));
    const D=tr.userData.D;let k=0;for(const d of D){const q=t-d.t;if(q<0)continue;const y=Y+pegel+d.vy*q-4.9*q*q;if(y<Y+pegel-.02)continue;const vy=d.vy-9.8*q;o3.position.set(d.x+d.vx*q,y,d.z+d.vz*q);o3.lookAt(o3.position.x+d.vx,y+vy,o3.position.z+d.vz);const s=Math.hypot(d.vx,vy,d.vz);o3.scale.set(d.g,d.g,d.g*(1+s*.34));o3.updateMatrix();tr.setMatrixAt(k++,o3.matrix);}tr.count=k;tr.instanceMatrix.needsUpdate=true;}
  /* Spiegelbild: Kamera unter der Wasserflaeche, schraege Schnittebene auf Wasserhoehe (Verfahren wie im Reflector-Beispiel von three.js) */
  const n_=new THREE.Vector3(0,1,0),pl=new THREE.Plane(),cp=new THREE.Vector4(),q_=new THREE.Vector4(),z_=new THREE.Vector3(),b_=new THREE.Vector3();
  function spiegeln(){if(!an)return;const h=Y+pegel;M.material.uniforms.uK.value.copy(camera.position);
    kam.position.set(camera.position.x,2*h-camera.position.y,camera.position.z);camera.getWorldDirection(z_);b_.set(0,1,0).applyQuaternion(camera.quaternion);b_.y*=-1;kam.up.copy(b_);kam.lookAt(kam.position.x+z_.x,kam.position.y-z_.y,kam.position.z+z_.z);kam.near=camera.near;kam.far=camera.far;kam.updateMatrixWorld();
    kam.projectionMatrix.copy(camera.projectionMatrix);
    TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);TM.multiply(kam.projectionMatrix);TM.multiply(kam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n_,z_.set(0,h+.004,0));pl.applyMatrix4(kam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=kam.projectionMatrix;
    q_.x=(Math.sign(cp.x)+P.elements[8])/P.elements[0];q_.y=(Math.sign(cp.y)+P.elements[9])/P.elements[5];q_.z=-1;q_.w=(1+P.elements[10])/P.elements[14];cp.multiplyScalar(2/cp.dot(q_));P.elements[2]=cp.x;P.elements[6]=cp.y;P.elements[10]=cp.z+1;P.elements[14]=cp.w;
    kam.projectionMatrixInverse.copy(P).invert();
    M.visible=false;const hp=himmel.position.clone();himmel.position.copy(kam.position);himmel.updateMatrixWorld();const su=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(R);renderer.setClearColor(HOR,1);renderer.clear();renderer.render(scene,kam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=su;himmel.position.copy(hp);himmel.updateMatrixWorld();M.visible=true;}
  return{bauen,ring,spritzer,bild,spiegeln,get an(){return an;},get y(){return Y+pegel;}};
})();
