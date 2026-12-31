/* ---- weiche Kontaktschatten (Kreisflecken) für Figuren, wenn keine echten Schatten laufen ---- */
const blobTex=(function(){const D=64,d=new Uint8Array(D*D*4);for(let y=0;y<D;y++)for(let x=0;x<D;x++){const r=Math.hypot(x-31.5,y-31.5)/32,a=Math.max(0,1-r);d[(y*D+x)*4+3]=Math.round(a*a*255);}
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
const BLV=LICHT_ALT?[.35,-.28,.05,-.04]:(()=>{const h=Math.hypot(SD.x,SD.z)||1,k=Math.min(.6,.24/Math.max(SD.y,.2)+.12);return[-SD.x/h*k,-SD.z/h*k,-SD.x/h*.06,-SD.z/h*.06];})();   // Versatz der Kontaktflecken: von der Sonne weg, bei tiefer Sonne weiter (27.12.)
const blobMesh=(function(){
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);
  const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:blobTex,color:0x000000,transparent:true,opacity:.5,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),N);
  m.frustumCulled=false;m.count=0;m.renderOrder=2;scene.add(m);return m;
})();

/* gemeinsamer Schatten einer geschlossenen Truppe: weiches Rechteck, 32×32 (4 KB) */
const TRUPP_N=64,truppMesh=(function(){const D=32,d=new Uint8Array(D*D*4);for(let y=0;y<D;y++)for(let x=0;x<D;x++){const q=Math.pow(Math.pow(Math.abs(x-15.5)/16,4)+Math.pow(Math.abs(y-15.5)/16,4),.25),a=Math.max(0,Math.min(1,(1-q)/.55));d[(y*D+x)*4+3]=Math.round(a*a*(3-2*a)*255);}
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;TEXS.push(t);
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);
  const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:t,color:0x140d06,transparent:true,opacity:.34,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),TRUPP_N);
  m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=1.9;scene.add(m);return m;
})();

/* ---- Teilchen (27.12.): Staub, Rauch, Pulverdampf, Funken, Brocken, Blut. Jedes Teilchen bekommt beim Entstehen Start, Geschwindigkeit, Startzeit,
   Lebensdauer, Größe und Art; Bewegung, Wachsen, Ausblenden, Wind und Licht rechnet der Shader. Zwei Ringpuffer (Wolken / Kleines), je ein Zeichenaufruf,
   hochgeladen wird nur, was neu ist. Weicher Übergang zum Boden aus der gemerkten Bodenhöhe, ohne Tiefendurchlauf.
   Arten: 0 Staub, 1 Pulverdampf und Rauch, 2 Mündungsfeuer, 3 Erdbrocken, 4 Staubschwaden, 5 Funke, 6 Blut, 7 Schlamm-/Schneespritzer, 8 Trümmerstaub ---- */
const PN=1440,SN=640,TS=16;let pMax=200;
const T_SCHNEE=GKL==='schnee'||WET==='schnee',T_NASS=WET==='regen'&&!T_SCHNEE;
const T_MENGE=T_SCHNEE?.8:T_NASS?.8:(WET==='hitze'?1.15:1)*(GKL==='wueste'?1.3:GKL==='steppe'?1.15:GKL==='gemaessigt'||GKL==='wald'?.75:1);   // wie viel der Boden hergibt
const tFarbe=(r,g,b)=>new THREE.Vector3(r/255,g/255,b/255);
const T_STAUB=tFarbe(...(T_SCHNEE?[232,237,245]:GKL==='wueste'?[214,188,146]:GKL==='steppe'?[194,175,132]:GKL==='gemaessigt'||GKL==='wald'?[170,154,130]:[199,179,146]));
const T_ERDE=tFarbe(...(T_SCHNEE?[196,200,208]:GKL==='wueste'?[134,104,68]:T_NASS?[52,40,28]:[74,54,36]));
const T_TRUEMMER=tFarbe(...(T_SCHNEE?[206,208,214]:T_NASS?[118,110,100]:GKL==='wueste'?[196,174,140]:[170,160,142]));
const rauschTex=(function(){const D=128,d=new Uint8Array(D*D*4),R=mulberry(9137),G=[0,1].map(()=>[8,16,32].map(f=>({f,v:Float32Array.from({length:f*f},R)})));   // kachelbares Rauschen für die Wolkenränder
  const w=(o,x,y)=>{const f=o.f,px=x/D*f,py=y/D*f,i=px|0,j=py|0,a=px-i,b=py-j,u=a*a*(3-2*a),v=b*b*(3-2*b),g=(p,q)=>o.v[(q%f)*f+p%f];return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v;};
  for(let y=0;y<D;y++)for(let x=0;x<D;x++)for(let k=0;k<2;k++){const n=w(G[k][0],x,y)*.55+w(G[k][1],x,y)*.30+w(G[k][2],x,y)*.15;d[(y*D+x)*4+k]=Math.max(0,Math.min(255,(.5+(n-.5)*1.7)*255));}
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;TEXS.push(t);return t;})();
const TLU={uKino:{value:1},uT:{value:0},uT2:{value:0},uW:{value:WIND},uSD:{value:SD},uN:{value:rauschTex},uFog:{value:new THREE.Vector2(FOG_N,FOG_F)},uHor:{value:HOR},
  uSonne:{value:new THREE.Vector3(SUNC.r,SUNC.g,SUNC.b)},uLicht:{value:NACHT?new THREE.Vector3(.17,.20,.30):T_NASS?new THREE.Vector3(.74,.76,.80):new THREE.Vector3(1,1,1)},
  uStaub:{value:T_STAUB},uErde:{value:T_ERDE},uTru:{value:T_TRUEMMER},uSonK:USK};
const tlMat=new THREE.ShaderMaterial({uniforms:TLU,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;attribute vec4 aD;uniform float uT,uT2;uniform vec2 uW,uFog;uniform vec3 uSD;
varying vec2 vU,vR,vH;varying vec4 vD;varying vec3 vS;varying float vN;${SONNE_AN?'varying float vSo;uniform sampler2D uSonK;':''}
void main(){float s0=aC.x,al=aC.y,ty=aC.z,se=aC.w,L=aB.w,ag=(abs(ty-6.)<.5?uT2:uT)-aA.w;
if(ag<0.||ag>=L){gl_Position=vec4(2.,2.,2.,1.);return;}
float t=ag/L,w=s0,a=al,g=mix(aD.x,aD.y,t),k=.9,ky=1.8;vec3 p=aA.xyz,v=aB.xyz;float fl=abs(fract(ty)-.25)<.01?.45:1.;bool wolke=ty<1.5||(ty>3.5&&ty<4.5)||ty>7.5;
if(wolke){float f=(1.-exp(-k*ag))/k,wf=ty<.5?.5:ty<1.5?.38:ty<4.5?.6:.3;p.xz+=v.xz*f+uW*wf*(ag-f);p.y+=v.y*(1.-exp(-ky*ag))/ky+(ty>.5?.07*ag:0.);
  p.xz+=vec2(sin(ag*.9+se*40.),cos(ag*.7+se*23.))*min(ag*.12,.5);w=s0*(.55+1.5*t+.6*sqrt(t));a*=min(1.,t*9.)*(1.-t)*(ty>.5&&ty<1.5?1.+.5*t:1.);p.y=max(p.y,g+w*.24*(fl<1.?.4:1.));}
else if(ty<2.5){p+=v*ag;a*=1.-t;}
else if(ty<3.5){float f=(1.-exp(-k*ag))/k;p.xz+=v.xz*f;p.y+=v.y*ag-4.9*ag*ag;w=s0*(.8+.9*t);a*=1.-t*t;}
else if(ty<5.5){p+=v*ag+vec3(uW.x,0.,uW.y)*ag*ag*.25+vec3(sin(ag*7.+se*40.),sin(ag*5.+se*17.)*.5,cos(ag*6.+se*29.))*.22*min(ag,1.);p.y-=.5*ag*ag;a*=(1.-t)*(.6+.4*sin(ag*23.+se*90.));}
else{p+=v*ag;p.y-=4.9*ag*ag;a*=ty<6.5?1.:1.-t*t;if(p.y<g)a=0.;}
if(a<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
${SONNE_AN?`vSo=texture2D(uSonK,(p.xz-uSD.xz/uSD.y*max(0.,p.y-g))/vec2(${2*SKX}.,${2*SKZ}.)+.5).r;`:''}
vec4 m=viewMatrix*vec4(p,1.);float d=length(m.xyz),zu=fl<1.?0.:min(w*.22,d*.4),q=(d-zu)/d;m.xyz*=q;   // ein Stück zur Kamera: weniger harte Schnitte an Männern und Boden
if(wolke)a*=smoothstep(3.,14.,d);   // dicht vor der Kamera verdeckt nichts die Truppen
vU=position.xy*2.;float r=se*6.283+ag*(se-.5)*.35;vR=mat2(cos(r),sin(r),-sin(r),cos(r))*vU;
if(ty>5.5&&ty<6.5)vR.y*=2.4;
vH=vec2(p.y+position.y*w*fl*viewMatrix[1][1]-g,.05+w*.22);vD=vec4(ty,se,t,a);vS=(viewMatrix*vec4(uSD,0.)).xyz;vN=smoothstep(uFog.x,uFog.y,d);
m.xy+=position.xy*w*q*vec2(1.,fl);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`${SONNE_AN?'varying float vSo;':''}uniform sampler2D uN;uniform vec3 uSonne,uLicht,uStaub,uErde,uTru,uHor;uniform float uKino;varying vec2 vU,vR,vH;varying vec4 vD;varying vec3 vS;varying float vN;
void main(){float ty=vD.x,se=vD.y,t=vD.z,r=length(vU),a;vec3 c;if(r>1.)discard;
if(ty<1.5||(ty>3.5&&ty<4.5)||ty>7.5){vec2 n=texture2D(uN,vR*.27+vec2(se*7.31,se*3.7)).rg;
  float d=(1.-r)*1.35+(n.r-.5)*(.9+.9*t)+(n.g-.5)*.45;a=smoothstep(0.,.8,d)*(1.-smoothstep(.72,1.,r))*vD.w*smoothstep(-.04,vH.y,vH.x);
  vec3 N=normalize(vec3(vU+(n.gr-.5)*1.3,sqrt(max(0.,1.-r*r))+.3));float li=clamp(dot(N,vS)*.62+.5,0.,1.);
  c=ty<.5||(ty>3.5&&ty<4.5)?uStaub:ty>7.5?uTru:vec3(.73,.73,.72);
  c*=mix(ty>.5&&ty<1.5?vec3(.60,.62,.66):vec3(.66,.64,.64),vec3(1.14,1.10,1.04),li)*(.88+.24*n.g);
  c=(c+uSonne*(max(0.,-vS.z)*.22+li*li*.10)*smoothstep(.35,.95,r)${SONNE_AN?'*vSo':''})*uLicht${SONNE_AN?'*mix(vec3(.62,.66,.74),vec3(1.),vSo)':''};}
else if(ty<2.5){a=pow(1.-r,1.4)*vD.w;gl_FragColor=vec4(vec3(1.,.74,.34)*a*1.25,a*.3)*(1.-.6*vN);return;}
else if(ty<3.5||ty>6.5){vec2 n=texture2D(uN,vR*1.1+vec2(se*5.3,se*9.1)).rg;   // Brocken und Spritzer statt weicher Scheibe
  a=max(smoothstep(.60,.70,n.g)*(1.-smoothstep(.55,1.,r)),(1.-smoothstep(.1,.9,r))*n.r*.55*(1.-t))*vD.w;c=(ty>6.5?mix(uErde,uStaub,.28):uErde)*(.7+.7*n.r)*uLicht;}
else if(ty<5.5){a=(1.-smoothstep(.15,1.,r))*vD.w;gl_FragColor=vec4(vec3(1.,.56,.17)*a*1.5,a*.25)*(1.-.6*vN);return;}
else{float q=length(vR);if(q>1.)discard;a=min(1.,vD.w)*(1.-q*q*q);c=vec3(.35,.02,.02);}
c=mix(c,uHor,vN*.75);a*=uKino;gl_FragColor=vec4(c*a,a);}`});
function teilchenRing(max){   // Ringpuffer: h zählt geschrieben, o hochgeladen
  const d=new Float32Array(max*TS),ib=new THREE.InstancedInterleavedBuffer(d,TS).setUsage(THREE.DynamicDrawUsage),g=new THREE.InstancedBufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);
  ['aA','aB','aC','aD'].forEach((n,i)=>g.setAttribute(n,new THREE.InterleavedBufferAttribute(ib,4,i*4)));
  const m=new THREE.Mesh(g,tlMat);m.frustumCulled=false;m.renderOrder=3.5;scene.add(m);
  const R={m,d,ib,n:max,h:0,o:0,alles:false,
    leer(n){R.n=n;R.h=R.o=0;R.alles=true;for(let i=0;i<max;i++)d[i*TS+11]=0,d[i*TS+7]=0;g.instanceCount=n;},
    hoch(){if(R.alles){ib.updateRange.offset=0;ib.updateRange.count=-1;ib.needsUpdate=true;R.alles=false;R.o=R.h;return;}
      if(R.o===R.h)return;if(R.h-R.o>=R.n){ib.updateRange.offset=0;ib.updateRange.count=R.n*TS;R.o=R.h;}
      else{const a=R.o%R.n,k=Math.min(R.h-R.o,R.n-a);ib.updateRange.offset=a*TS;ib.updateRange.count=k*TS;R.o+=k;}   // über das Ringende hinaus: Rest im nächsten Bild
      ib.needsUpdate=true;}};
  R.leer(max);return R;
}
const WOLKEN=teilchenRing(PN),KLEIN=teilchenRing(SN);
function tl(R,x,y,z,vx,vy,vz,leben,gr,al,art,g0,g1,t0){
  const o=(R.h%R.n)*TS,d=R.d;R.h++;
  d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=t0==null?TLU.uT.value:t0;d[o+4]=vx;d[o+5]=vy;d[o+6]=vz;d[o+7]=leben;
  d[o+8]=gr;d[o+9]=al;d[o+10]=art;d[o+11]=Math.random();d[o+12]=g0;d[o+13]=g1==null?g0:g1;
}
function tlWolke(x,y,z,vx,vy,vz,leben,gr,al,art){const g=H(x,z),e=Math.min(leben,5)*.45;tl(WOLKEN,x,y,z,vx,vy,vz,leben,gr,al,art,g,H(x+(vx+WIND.x)*e,z+(vz+WIND.y)*e));}
function spritzBoden(x,z,n,gr){   // nasser Boden oder Schnee: kurze Spritzer statt Staub
  const g=H(x,z);for(let k=0;k<n;k++){const a=Math.random()*6.283,v=.4+Math.random()*1.1;tl(KLEIN,x+(Math.random()-.5),g+.15,z+(Math.random()-.5),Math.cos(a)*v,1.2+Math.random()*1.8,Math.sin(a)*v,.45+Math.random()*.35,gr*(.35+Math.random()*.3),.85,7,g);}
}
function staub(x,z,n,gr,al,tief){   // n Wölkchen am Boden bei (x,z); große (Mauer, Tor, Bresche) sind Trümmerstaub · tief = Staub im Handgemenge (30.12.): flach, dünn, hinter den Männern
  const tru=gr>=2.5;
  if(!tru&&T_NASS){spritzBoden(x,z,Math.max(1,n),gr);return;}
  for(let k=0;k<n;k++){
    const px=x+(Math.random()-.5)*(tru?3:1.2),pz=z+(Math.random()-.5)*(tru?3:1.2);
    if(tru)tlWolke(px,H(px,pz)+.4+Math.random()*1.6,pz,(Math.random()-.5)*3.4,.6+Math.random()*2.2,(Math.random()-.5)*3.4,4+Math.random()*4,gr*(.6+Math.random()*.6),al*.9,8);
    else tlWolke(px,H(px,pz)+(tief?.12:.25),pz,(Math.random()-.5)*.8,(.5+Math.random()*.6)*(tief?.35:1),(Math.random()-.5)*.8,1.8+Math.random()*1.5,gr*(.8+Math.random()*.6),Math.min(.7,al*(tief?.8:1.15)),tief?.25:0);
  }
  if(T_SCHNEE&&Math.random()<.35)spritzBoden(x,z,2,gr*.8);
}
function schwaden(x,z,gr,al,tief){   // 24.12.: große, träge Staubwolke über Gemenge und Reiterei, zieht mit dem Wind
  if(T_NASS)return;
  const a=Math.random()*6.283,d=Math.random()*1.6,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
  tlWolke(px,H(px,pz)+(.5+Math.random()*.5)*(tief?.35:1),pz,(Math.random()-.5)*.5,(.35+Math.random()*.35)*(tief?.25:1),(Math.random()-.5)*.5,4.5+Math.random()*3,gr*(.75+Math.random()*.6)*(tief?.72:1),al*Math.min(1,T_MENGE)*(T_SCHNEE?.5:.72)*(tief?.6:1),tief?4.25:4);
}
function pulver(x,y,z,fx,fz,kan){   // Mündungsfeuer und Pulverdampf, zieht mit dem Wind ab und bleibt lange stehen
  const l=kan?1.3:1.05,n=kan?14:2,g=H(x,z);
  tl(KLEIN,x+fx*l,y+(kan?0:-.12),z+fz*l,0,0,0,.11,kan?1.9:.6,1,2,g-3);
  if(kan)for(let k=0;k<7;k++){const v=4+Math.random()*9;tl(KLEIN,x+fx*l,y,z+fz*l,fx*v+(Math.random()-.5)*3,(Math.random()-.3)*2.5,fz*v+(Math.random()-.5)*3,.3+Math.random()*.5,.07,1,5,g);}
  for(let k=0;k<n;k++){const v=(kan?5:2.6)*(.35+Math.random()*.8),d=l+Math.random()*.5;
    tlWolke(x+fx*d+(Math.random()-.5)*.25,y+(kan?0:-.12)+(Math.random()-.5)*.2,z+fz*d+(Math.random()-.5)*.25,fx*v+(Math.random()-.5)*.6,.22+Math.random()*.3,fz*v+(Math.random()-.5)*.6,
      (kan?8:6)+Math.random()*4,(kan?2.8:1.55)*(.7+Math.random()*.7),(kan?.64:.55)*(T_NASS?.75:1),1);}
  if(kan&&!T_NASS)for(let k=0;k<3;k++)staub(x+fx*(2+k*.8),z+fz*(2+k*.8),1,1.8,.3);
}
/* ---- Blut (30.10.): Flecken am Boden (Ringpuffer) und kurze Spritzer beim Treffer ---- */
const BMAX=700;let bHead=0;
const BLUT_AN=OPT.blut!==false;   // OPT.blut===false: kein Blut am Boden, keine Spritzer, keine Blutflecken an den Männern
const blutTex=(function(){   // weiß + Alpha (Farbe kommt je Instanz): eingesickerte Lache mit zerfranstem Rand, dichtem Kern und einzelnen Tropfen
  const D=128,d=new Uint8Array(D*D*4),R=mulberry(4177),gl=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t);},TR=[];
  for(let k=0;k<26;k++){const w=R()*TAU*(k<14?.3:1)+(k<14?.4:0),q=.50+R()*.40;TR.push([64+Math.cos(w)*q*60,64+Math.sin(w)*q*60,.8+R()*R()*3.6,.35+R()*.6]);}
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){
    const u=(x-64)/64,v=(y-64)/64,r=Math.hypot(u,v*1.15),n=vn(x*.07+3,y*.07)*.65+vn(x*.19,y*.19+7)*.35,fein=vn(x*.45,y*.45),rand=r+(n-.5)*.75+(fein-.5)*.14;
    let a=(1-gl(.62,.86,rand))*(.70+.30*(1-gl(.25,.65,rand+(vn(x*.11+11,y*.11)-.5)*.5)))*(.86+.28*fein);
    for(const[tx,ty,tr,ta]of TR){const e=Math.hypot(x-tx,y-ty)/tr;if(e<1.3)a=Math.max(a,ta*(1-gl(.7,1.3,e)));}
    const o=(y*D+x)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(Math.min(1,a)*255);
  }
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;})();
const blutMesh=(function(){
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);
  const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:blutTex,color:0xffffff,transparent:true,opacity:.78,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),BMAX);
  const c=new THREE.Color();for(let i=0;i<BMAX;i++){m.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));c.setRGB(.092+Math.random()*.045,.007,.005);m.setColorAt(i,c);}
  m.frustumCulled=false;m.count=BMAX;m.renderOrder=2;scene.add(m);return m;
})();
const _bm=new THREE.Matrix4(),_bq=new THREE.Quaternion(),_bs=new THREE.Vector3(),_bp=new THREE.Vector3(),_by=new THREE.Vector3(0,1,0);
const _bn=new THREE.Vector3(),_bq2=new THREE.Quaternion();
function blutFleck(x,z,gr){
  if(!BLUT_AN)return;const i=bHead;bHead=(bHead+1)%BMAX;
  grad(x,z);_bp.set(x,H(x,z)+.03,z);_bq.setFromUnitVectors(_by,_bn.set(-_gx,1,-_gz).normalize()).multiply(_bq2.setFromAxisAngle(_by,Math.random()*6.28));   // am Hang anliegend
  const q=gr*(.7+Math.random()*.6);_bs.set(q,1,q*(.6+Math.random()*.5));
  _bm.compose(_bp,_bq,_bs);blutMesh.setMatrixAt(i,_bm);blutMesh.instanceMatrix.needsUpdate=true;
}
/* Trittspuren (27.12.): wo Truppen laufen und ringen, wird der Boden aufgewühlt und bleibt es. Ringspeicher aus flachen Flecken, am Hang ausgerichtet; keine Arbeit je Mann */
const TMAX=2000,TRITT=(()=>{const D=128,d=new Uint8Array(D*D*4),R=mulberry(771),A=new Float32Array(D*D);
  for(let k=0;k<150;k++){const a=R()*TAU,q=Math.sqrt(R())*46,cx=64+Math.cos(a)*q,cy=64+Math.sin(a)*q,l=2.4+R()*2.2,b=1.2+R()*1.1,w=(R()-.5)*1.1,co=Math.cos(w),si=Math.sin(w),st=.45+R()*.55;for(let y=Math.max(0,cy-6|0);y<Math.min(D,cy+7);y++)for(let x=Math.max(0,cx-6|0);x<Math.min(D,cx+7);x++){const u=(x-cx)*co+(y-cy)*si,v=-(x-cx)*si+(y-cy)*co,e=1-Math.hypot(u/b,v/l);if(e>0)A[y*D+x]=Math.max(A[y*D+x],Math.min(1,e*2.4)*st);}}
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){const r_=Math.hypot(x-64,y-64)/64,f=Math.max(0,1-Math.pow(r_,2.2)),n=vn(x*.09,y*.09)*.6+vn(x*.23+5,y*.23)*.4,o=(y*D+x)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=255*Math.min(1,f*(.30*Math.max(0,n-.25)*1.6+A[y*D+x]*.75));}
  const tx=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);tx.minFilter=THREE.LinearMipmapLinearFilter;tx.magFilter=THREE.LinearFilter;tx.generateMipmaps=true;tx.needsUpdate=true;TEXS.push(tx);
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);const hell=GKL==='schnee'||WET==='schnee',m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:tx,color:hell?lin(118,112,106):GKL==='wueste'?lin(92,70,46):WET==='regen'?lin(34,26,18):lin(74,50,28),transparent:true,opacity:hell?.42:.30,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),TMAX);
  m.frustumCulled=false;m.count=0;m.renderOrder=1;scene.add(m);let h=0;const DICHT=new Map(),ZELLT=new Int32Array(TMAX).fill(-1),N=new THREE.Vector3(),Q2=new THREE.Quaternion();
  return{an:true,fleck(x,z,gr,f,viel){if(RI&&wandD(z,x)>-1||GRT&&grabenY(x,z)<-.1||FLU&&Math.abs(z-flussZ(x))<FLHW)return;KTRIT.fleck(x,z,gr*.8);/* höchstens drei Flecken je 3 m: sonst wird aus langem Ringen eine schwarze Bahn (28.12.) */const zq=(((x+900)/3)|0)*1000+(((z+900)/3)|0),dn=DICHT.get(zq)||0;if(dn>=(viel?3:1))return;/* wer nur durchzieht, hinterlässt eine lockere Spur; aufgewühlt wird, wo gekämpft wird (Moritz 28.12.: „viel zu stark“) */if(ZELLT[h]>=0)DICHT.set(ZELLT[h],(DICHT.get(ZELLT[h])||1)-1);ZELLT[h]=zq;DICHT.set(zq,dn+1);grad(x,z);N.set(-_gx,1,-_gz).normalize();_bq.setFromUnitVectors(_by,N);Q2.setFromAxisAngle(_by,f+(Math.random()-.5)*.5);_bq.multiply(Q2);_bp.set(x,H(x,z)+.04,z);_bs.set(gr,1,gr*1.15);_bm.compose(_bp,_bq,_bs);m.setMatrixAt(h,_bm);h=(h+1)%TMAX;m.count=Math.min(TMAX,m.count+1);m.instanceMatrix.needsUpdate=true;},
    schritt(){if(!this.an)return;for(const u of U){if(gone(u)||u.state==='wartet'||u.wehr||!u.np)continue;const d=Math.hypot(u.cx-(u.trX==null?1e9:u.trX),u.cz-(u.trZ||0)),k=u.engaged;if(k?Math.random()>.05:d<3.4)continue;if(!k){u.trX=u.cx;u.trZ=u.cz;}for(let i=0;i<(k?1:3);i++){const id=u.occ[(Math.random()*u.np)|0];if(id<0||sSt[id]>S_KAMPF)continue;this.fleck(sX[id],sZ[id],(k?3.4:3.2)+Math.random()*1.4,sR[id],k);}}},
    leer(){h=0;m.count=0;DICHT.clear();ZELLT.fill(-1);KTRIT.leer();}};})();
function spritzer(x,z,dx,dz,n){   // vom Treffer weg (dx,dz Richtung), Brusthöhe
  if(!BLUT_AN)return;n=n*2;const y0=1.05+Math.random()*.35,g=H(x,z);
  for(let k=0;k<n;k++)tl(KLEIN,x,g+y0+Math.random()*.08,z,dx*(1+Math.random()*1.5)+(Math.random()-.5)*1.2,.8+Math.random()*1.4,dz*(1+Math.random()*1.5)+(Math.random()-.5)*1.2,
    .45+Math.random()*.35,(k<2?.085:.03+Math.random()*.035)*1.15,.82+Math.random()*.16,6,g,g,TLU.uT2.value);
}
function spritzSchritt(dt){TLU.uT2.value+=dt;}
/* ---- Einschläge (22.12.): Krater mit aufgeworfenem Rand (Ringpuffer) und Erdfontäne; Treffer in der Stadtmauer als Löcher ---- */
const KRN=130;let krH=0;
const kraterTex=(function(){const D=128,d=new Uint8Array(D*D*4);for(let y=0;y<D;y++)for(let x=0;x<D;x++){const u=x/D-.5,v=y/D-.5,r=Math.hypot(u,v)*2,w=Math.atan2(v,u),q=r*(1+.07*Math.sin(w*3+1)+.035*Math.sin(w*7+2)+.02*Math.sin(w*17))+(Math.random()-.5)*.05,o=(y*D+x)*4;
    const li=.5+.5*Math.sin(w+.8),gl=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t);},str=gl(.35,.95,.5+.5*Math.sin(w*9+Math.sin(w*4)*1.6));
    const l=(44+li*22+gl(.18,.50,q)*(46+li*34)-gl(.58,.80,q)*30)*(.88+Math.random()*.24),a=Math.max(1-gl(.50,.80,q),(1-gl(.62,1,r))*.5*str);
    d[o]=l;d[o+1]=l*.80;d[o+2]=l*.58;d[o+3]=Math.round(Math.min(1,a)*255);}
  const t=new THREE.DataTexture(d,D,D,THREE.RGBAFormat,THREE.UnsignedByteType);t.encoding=THREE.sRGBEncoding;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
const kraterMesh=(function(){const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map:kraterTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),KRN);
  const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<KRN;i++)m.setMatrixAt(i,z);m.frustumCulled=false;m.renderOrder=2;m.receiveShadow=true;scene.add(m);return m;})();
const KR={boden:0,mauer:0},KRW=new Float32Array(KRN).fill(1e9);   // KRW: x der Löcher in der Mauer (verschwinden mit dem Abschnitt)
function mauerLochWeg(x){for(let i=0;i<KRN;i++)if(Math.abs(KRW[i]-x)<9){KRW[i]=1e9;_bm.makeScale(0,0,0);kraterMesh.setMatrixAt(i,_bm);}kraterMesh.instanceMatrix.needsUpdate=true;}
const erdWurf=(...a)=>erde(...a);   // unter diesem Namen auch dort erreichbar, wo „erde“ eine Farbe ist
function erde(x,y,z,n,k,rx,rz){const g=H(x,z);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=Math.random();
    tl(KLEIN,x+Math.cos(a)*.4*k,y+.2,z+Math.sin(a)*.4*k,Math.cos(a)*(.6+v)*k+(rx||0)*3,(2.5+Math.random()*4.5)*Math.sqrt(k),Math.sin(a)*(.6+v)*k+(rz||0)*3,.6+Math.random()*.7,(.45+Math.random()*.7)*k,.95,3,g);}
  if(n>=5&&!T_NASS)tlWolke(x,y+.5,z,(rx||0),.8,(rz||0),2+Math.random(),1.6*k,.35,0);}
function krater(x,z,gr){const i=krH;krH=(krH+1)%KRN;KRW[i]=1e9;KR.boden++;_bp.set(x,H(x,z)+.035,z);
  const e=.6,nx=H(x-e,z)-H(x+e,z),nz=H(x,z-e)-H(x,z+e);_bq.setFromUnitVectors(_by,new THREE.Vector3(nx,2*e,nz).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(_by,Math.random()*6.28));_bs.set(gr,1,gr*(.85+Math.random()*.3));_bm.compose(_bp,_bq,_bs);kraterMesh.setMatrixAt(i,_bm);kraterMesh.instanceMatrix.needsUpdate=true;}
function mauerTreffer(x,z){const M=STADTWAND&&STADTWAND.userData.mauer;if(!M)return false;const o=M(x,z);if(!o)return false;const i=krH;krH=(krH+1)%KRN;KRW[i]=o.x;KR.mauer++;ereignis('mauer_treffer',o.x,o.z);if(Math.random()<.10&&STADTWAND.userData.zuend&&STADTWAND.userData.brand.length<7)STADTWAND.userData.zuend(o.x,1.5,RI?o.z:null);_bp.set(o.x,o.y,o.z);_bq.setFromUnitVectors(_by,new THREE.Vector3(o.nx,0,o.nz));const q=1.5+Math.random()*1.3;_bs.set(q,1,q);_bm.compose(_bp,_bq,_bs);kraterMesh.setMatrixAt(i,_bm);kraterMesh.instanceMatrix.needsUpdate=true;
  erde(o.x,o.y,o.z,7,.7,o.nx,o.nz);for(let k=0;k<5;k++)tlWolke(o.x+(Math.random()-.5)*2,o.y+(Math.random()-.5),o.z+o.nz*.6,(Math.random()-.5)*1.2,.3+Math.random()*.5,o.nz*(1+Math.random()),2+Math.random()*2,1.8+Math.random(),.55,8);return true;}
function kraterLeeren(){_bm.makeScale(0,0,0);for(let i=0;i<KRN;i++)kraterMesh.setMatrixAt(i,_bm);kraterMesh.instanceMatrix.needsUpdate=true;krH=0;KR.boden=KR.mauer=0;}
/* Verlorene Waffen (25.12.): Schild, Speer, Schwert, Helm, ab der Neuzeit Muskete und Hut bleiben auf dem Feld liegen. Je Sorte ein Ringpuffer, reine Zierde */
const FUND=(function(){const MX=170,c=(h,k)=>{const q=new THREE.Color(h).convertSRGBToLinear();return[q.r*(k||1),q.g*(k||1),q.b*(k||1)];};
  const netz=T=>{const P=[],Nn=[],C=[];for(const[g0,f]of T){const g=g0.index?g0.toNonIndexed():g0;g.computeVertexNormals();P.push(...g.attributes.position.array);Nn.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(...f);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
  const zyl=(r0,r1,l,n,x,y,z,quer)=>{const g=new THREE.CylinderGeometry(r0,r1,l,n);if(quer)g.rotateZ(PI/2);g.translate(x,y,z);return g;},box=(a,b,d,x,y,z)=>{const g=new THREE.BoxGeometry(a,b,d);g.translate(x,y,z);return g;},kugel=(r,sy,x,y,z)=>{const g=new THREE.SphereGeometry(r,12,6,0,TAU,0,PI/2);g.scale(1,sy,1);g.translate(x,y,z);return g;};
  const holz=c(0x6d4f33),eisen=c(0x7d8086,.8),bronze=c(0x8d6b36),leder=c(0x3f2c1e),tuch=[.62,.62,.62];
  const schild=()=>{const g=new THREE.SphereGeometry(1.1,18,5,0,TAU,0,.42);g.translate(0,-1.0,0);const r=new THREE.TorusGeometry(.447,.022,5,20);r.rotateX(PI/2);r.translate(0,.005,0);return netz([[g,tuch],[r,bronze],[kugel(.09,.8,0,.095,0),eisen]]);};
  const G={schild:schild(),speer:netz([[zyl(.016,.016,2.2,5,0,.03,0,true),holz],[(()=>{const g=new THREE.ConeGeometry(.045,.26,4);g.rotateZ(-PI/2);g.translate(1.22,.03,0);return g;})(),eisen]]),
    schwert:netz([[box(.62,.012,.055,.2,.025,0),eisen],[box(.03,.035,.17,-.12,.025,0),bronze],[zyl(.017,.017,.14,5,-.2,.025,0,true),leder]]),helm:netz([[kugel(.135,1.15,0,.0,0),bronze],[zyl(.165,.165,.012,14,0,.012,0),bronze]]),
    muskete:netz([[zyl(.013,.013,1.05,5,.3,.045,0,true),eisen],[box(.9,.045,.05,.02,.025,0),holz],[box(.32,.1,.045,-.5,.02,.02),holz]]),hut:netz([[zyl(.10,.11,.13,10,0,.075,0),leder],[zyl(.2,.2,.014,10,0,.012,0),leder]])};
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),M={},O=new THREE.Matrix4().makeScale(0,0,0);
  for(const k in G){const m=new THREE.InstancedMesh(G[k],mat,MX);m.frustumCulled=false;m.receiveShadow=true;for(let i=0;i<MX;i++){m.setMatrixAt(i,O);m.setColorAt(i,new THREE.Color(1,1,1));}m.count=0;scene.add(m);M[k]={m,h:0};}
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
  return{MX,M,leg(k,x,z,f){const F=M[k],i=F.h;F.h=(i+1)%MX;F.m.count=Math.max(F.m.count,i+1);const q=.94+Math.random()*.14;_e.set((Math.random()-.5)*.3,Math.random()*TAU,(Math.random()-.5)*.26+(k==='helm'&&Math.random()<.5?1.2:0));_m.compose(_p.set(x,H(x,z)+.035,z),_q.setFromEuler(_e),_s.set(q*(k==='schild'&&f&&f.oval?.82:1),q,q*(k==='schild'&&f&&f.oval?1.32:1)));F.m.setMatrixAt(i,_m);
      if(k==='schild'){_c.setHex(f&&f.farbe!=null?f.farbe:0x9a8a70).convertSRGBToLinear();{const h_=[[.20,.115,.055],[.30,.20,.10],[.28,.045,.03],[.36,.31,.22]][Math.random()*4|0];_c.setRGB(_c.r*.08+h_[0]*.9,_c.g*.08+h_[1]*.9,_c.b*.08+h_[2]*.9);}const l=_c.r*.3+_c.g*.59+_c.b*.11,w=.5+Math.random()*.35;_c.setRGB((l+(_c.r-l)*.7)*w*1.5+.03,(l+(_c.g-l)*.7)*w*1.5+.025,(l+(_c.b-l)*.7)*w*1.5+.02);}else _c.setScalar(.7+Math.random()*.4);F.m.setColorAt(i,_c);F.m.instanceMatrix.needsUpdate=F.m.instanceColor.needsUpdate=true;},
    leer(){for(const k in M){M[k].m.count=0;M[k].h=0;}}};})();
function fundLegen(j,u){if(u.art||u.ele)return;const D=u.def,x=sX[j],z=sZ[j],weg=()=>{const a=Math.random()*TAU,r=.7+Math.random()*1.1;return[x+Math.cos(a)*r,z+Math.sin(a)*r];},leg=(k,f)=>{const[a,b]=weg();if(WA&&Math.abs(wandD(b,a)-3)<7)return;FUND.leg(k,a,b,f);},pul=PULVER_PAK[D.pakId]||D.ep>=3;
  if(pul){if(Math.random()<.2)leg('hut');return;}   // 28.12.: Schild, Waffe und Muskete behält die liegende Figur bei sich (fallen.py) – keine zweiten daneben
  if(D.speer&&Math.random()<.18)leg('speer');else if(Math.random()<.06)leg('schwert');if(Math.random()<.08)leg('helm');}   // nur noch vereinzelt Verlorenes (Zweitspeer, Messer, abgeworfener Helm)
function blutLeeren(){if(FEU)FEU.leer();FUND.leer();kraterLeeren();_bm.makeScale(0,0,0);for(let i=0;i<BMAX;i++)blutMesh.setMatrixAt(i,_bm);blutMesh.instanceMatrix.needsUpdate=true;bHead=0;WOLKEN.leer(WOLKEN.n);KLEIN.leer(KLEIN.n);}
function staubSchritt(dt){
  if(FWK)FWK.bild.frame(dt);
  TLU.uT.value+=dt;
}
function tlHoch(){WOLKEN.hoch();KLEIN.hoch();}   // je Bild einmal, vor dem Zeichnen: nur die neuen Teilchen

/* ---- Feldzeichen (22.12.): Antike und Steppe Tuch am Querholz, ab dem Frühmittelalter wehendes Banner; Zeichen je Kulturgruppe, Grundfarbe der Seite ---- */
const FAHNEGEO=new THREE.PlaneGeometry(1.5,1.0,10,3),TUCHGEO=new THREE.PlaneGeometry(.82,1.02,4,8),STANGEGEO=new THREE.CylinderGeometry(.024,.031,5.2,7),QUERGEO=new THREE.CylinderGeometry(.025,.025,1.0,6),SPITZGEO=new THREE.ConeGeometry(.075,.36,6),KNAUFGEO=new THREE.SphereGeometry(.085,8,6);
const FAHNTEX={};
const FAHNZEICHEN={latein:'kranz',griechisch:'stern',punisch:'mond',semitisch:'mond',berber:'raute',arabisch:'mond',aegyptisch:'sonne',persisch:'sonne',kaukasisch:'stern',steppe:'sonne',keltisch:'ringe',britisch:'ringe',iberisch:'raute',thrakisch:'stern',germanisch:'raute',nordisch:'ringe',slawisch:'sonne',indisch:'rad',suedostasiatisch:'rad',afrikanisch:'zacken',habescha:'zacken',chinesisch:'scheibe',japanisch:'scheibe',koreanisch:'scheibe'};
function fahnenBild(z,hoch,gold,farbe){
  const key=z+(hoch?'h':'q')+(gold?'g':'')+farbe;if(FAHNTEX[key])return FAHNTEX[key];
  const W=hoch?192:256,H_=hoch?256:176,cv=document.createElement('canvas');cv.width=W;cv.height=H_;const x=cv.getContext('2d'),G=gold?'#ffd878':'#e6c274';
  {const c=new THREE.Color(farbe),l={};c.getHSL(l);c.setHSL(l.h,l.s*.82,Math.min(.5,l.l*.85));x.fillStyle='#'+c.getHexString();}x.fillRect(0,0,W,H_);
  for(let i=0;i<W;i+=3){x.fillStyle='rgba(0,0,0,'+(.02+.05*Math.abs(Math.sin(i*.9)))+')';x.fillRect(i,0,1,H_);}   // Gewebe
  x.strokeStyle=G;x.lineWidth=gold?14:8;x.strokeRect(9,9,W-18,H_-18-(hoch?26:0));
  const cx=W/2,cy=hoch?(H_-26)/2:H_/2,r=Math.min(W,H_)*.29;x.save();x.translate(cx,cy);x.fillStyle=x.strokeStyle=G;x.lineWidth=r*.2;x.lineCap='round';
  const kreis=(q,voll)=>{x.beginPath();x.arc(0,0,q,0,7);voll?x.fill():x.stroke();},dreh=(n,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i*2*Math.PI/n);f(i);x.restore();}};
  if(spaetMalen(x,z,r)||maMalen(x,z,r)){}
  else if(z==='kreuz'){x.fillRect(-r*.2,-r*1.1,r*.4,r*2.2);x.fillRect(-r*1.1,-r*.2,r*2.2,r*.4);}
  else if(z==='mond'){x.beginPath();x.arc(0,0,r,.35*Math.PI-1.57,1.65*Math.PI-1.57+6.283*0,true);x.arc(0,-r*.32,r*.76,1.62*Math.PI-1.57,.38*Math.PI-1.57,false);x.fill('evenodd');}
  else if(z==='stern')dreh(12,i=>{x.beginPath();x.moveTo(-r*.13,-r*.25);x.lineTo(0,-r*(i%2?.8:1.15));x.lineTo(r*.13,-r*.25);x.fill();});
  else if(z==='sonne'){kreis(r*.45,true);dreh(12,()=>x.fillRect(-r*.06,-r*1.1,r*.12,r*.45));}
  else if(z==='rad'){kreis(r);kreis(r*.2,true);x.lineWidth=r*.09;dreh(12,()=>{x.beginPath();x.moveTo(0,0);x.lineTo(0,-r);x.stroke();});}
  else if(z==='ringe'){x.lineWidth=r*.13;dreh(3,()=>{x.beginPath();x.arc(0,-r*.42,r*.56,0,7);x.stroke();});}
  else if(z==='raute'){dreh(4,()=>{x.beginPath();x.moveTo(0,-r*.15);x.lineTo(r*.38,-r*.6);x.lineTo(0,-r*1.1);x.lineTo(-r*.38,-r*.6);x.fill();});}
  else if(z==='zacken'){x.lineWidth=r*.24;x.lineJoin='miter';for(const q of[-.7,0,.7]){x.beginPath();for(let i=0;i<=6;i++)x[i?'lineTo':'moveTo'](r*(i/3-1)*1.15,r*(q+(i%2?.22:-.22)));x.stroke();}}
  else if(z==='scheibe'){kreis(r*.95);kreis(r*.6,true);}
  else{x.lineWidth=r*.12;for(const sg of[-1,1])for(let i=0;i<8;i++){const a=.35+i*.33;x.save();x.translate(sg*Math.sin(a)*r,Math.cos(a)*r);x.rotate(sg*(-a+.9));x.beginPath();x.ellipse(0,0,r*.1,r*.27,0,0,7);x.fill();x.restore();}dreh(5,()=>{x.beginPath();x.moveTo(-r*.13,0);x.lineTo(0,-r*.5);x.lineTo(r*.13,0);x.fill();});}
  x.restore();
  if(hoch){x.clearRect(0,H_-22,W,22);x.fillStyle=G;for(let i=2;i<W;i+=9)x.fillRect(i,H_-26,5,24);}   // Fransen
  else{x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();x.moveTo(W,H_*.16);x.lineTo(W*.74,H_/2);x.lineTo(W,H_*.84);x.fill();}   // Schwalbenschwanz
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return FAHNTEX[key]=t;
}
// Landesfahnen ab dem Hochmittelalter (24.12.): geschichtliche Farben je Volk, am Mast ein Streifen in der Farbe der Seite
const LANDFAHNE={frankreich_nz:['kreuzM','#1d2f63','#e8e2d2'],frankrep:['senk','#22366e','#e8e2d2','#9c2624'],frankreich_kaiser:['senk','#22366e','#e8e2d2','#9c2624'],england:['kreuzM','#e8e2d2','#a32420'],genua:['kreuzM','#e8e2d2','#a32420'],georgien_kgr:['kreuzM','#e8e2d2','#a32420'],grossbritannien:['union'],eic:['union'],
  kastilien:['schraeg','#e8e2d2','#a03024'],neuspanien_v:['schraeg','#e8e2d2','#a03024'],peru_v:['schraeg','#e8e2d2','#a03024'],neugranada_v:['schraeg','#e8e2d2','#a03024'],la_plata_v:['schraeg','#e8e2d2','#a03024'],schottland:['schraeg','#22406e','#e8e2d2'],spanien:['quer','#a32a22','#d8a83a','#d8a83a','#a32a22'],
  aragon:['senk','#d8a83a','#a32a22','#d8a83a','#a32a22','#d8a83a','#a32a22','#d8a83a','#a32a22','#d8a83a'],portugal:['kreuzT','#e8e2d2','#a32420'],habsburg:['quer','#a32a22','#e8e2d2','#a32a22'],oesterreich:['quer','#a32a22','#e8e2d2','#a32a22'],toskana:['quer','#a32a22','#e8e2d2','#a32a22'],
  reichsfuersten:['adler','#d8a83a','#1b1815'],hrr:['adler','#d8a83a','#1b1815'],preussen:['adler','#e8e2d2','#1b1815'],brandenburg:['adler','#e8e2d2','#9c2624'],polen:['adler','#a32a22','#ece6d8'],deutschorden:['kreuzM','#e8e2d2','#1b1815'],russland:['quer','#e8e2d2','#27407a','#9c2624'],
  schweden:['kreuzN','#27508a','#d8a83a'],daenemark:['kreuzN','#9f2420','#e8e2d2'],schweiz:['kreuzM','#9f2420','#e8e2d2'],sardinien_p:['kreuzM','#9f2420','#e8e2d2'],niederlande:['quer','#a5371f','#e8e2d2','#27407a'],ungarn:['quer','#a32a22','#e8e2d2','#a32a22','#e8e2d2','#a32a22','#e8e2d2','#a32a22','#e8e2d2'],
  kursachsen:['quer','#1b1815','#d8a83a','#1b1815','#d8a83a','#1b1815','#d8a83a'],kirchenstaat:['senk','#8f2420','#d8a83a'],byzanz:['kreuzM','#8f2420','#d8a83a'],usa:['usa'],haiti:['quer','#27407a','#9c2624'],osmanen:['mond','#9c2420','#ece6d8'],tunis:['mond','#9c2420','#ece6d8'],algier:['quer','#9c2420','#d8a83a','#3d6a3c'],marokko:['senk','#962420'],
  krimkhanat:['mond','#2f6a86','#d8a83a'],marathen:['senk','#c8702a'],mogulreich:['mond','#37603a','#d8a83a'],qing:['scheibe','#d6a838','#27508a'],venedig:['kreuzT','#8a2420','#d8a83a'],neapel:['schraeg','#e8e2d2','#a03024']};
function landFahne(pid,farbe,gold){const L=LANDFAHNE[pid],key='L'+pid+farbe+(gold?'g':'');if(!L)return null;if(FAHNTEX[key])return FAHNTEX[key];
  const W=256,H_=176,cv=document.createElement('canvas');cv.width=W;cv.height=H_;const x=cv.getContext('2d'),[art,...f]=L,st=26,B=W-st,ro=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  x.save();x.translate(st,0);x.beginPath();x.rect(0,0,B,H_);x.clip();const cx=B/2,cy=H_/2,diag=(c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-10,-10*H_/B);x.lineTo(B+10,H_+10*H_/B);x.moveTo(B+10,-10*H_/B);x.lineTo(-10,H_+10*H_/B);x.stroke();};
  if(art==='senk')f.forEach((c,i)=>ro(c,i*B/f.length,0,B/f.length+1,H_));
  else if(art==='quer')f.forEach((c,i)=>ro(c,0,i*H_/f.length,B,H_/f.length+1));
  else if(art==='kreuzM'){ro(f[0],0,0,B,H_);ro(f[1],cx-17,0,34,H_);ro(f[1],0,cy-17,B,34);}
  else if(art==='kreuzN'){ro(f[0],0,0,B,H_);ro(f[1],B*.30,0,32,H_);ro(f[1],0,cy-16,B,32);}
  else if(art==='kreuzT'){ro(f[0],0,0,B,H_);x.fillStyle=f[1];for(let i=0;i<4;i++){x.save();x.translate(cx,cy);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(-9,0);x.lineTo(-22,-62);x.lineTo(22,-62);x.lineTo(9,0);x.fill();x.restore();}}
  else if(art==='schraeg'){ro(f[0],0,0,B,H_);diag(f[1],24);}
  else if(art==='union'){ro('#22366e',0,0,B,H_);diag('#e8e2d2',32);ro('#e8e2d2',cx-24,0,48,H_);ro('#e8e2d2',0,cy-24,B,48);ro('#a32420',cx-15,0,30,H_);ro('#a32420',0,cy-15,B,30);}
  else if(art==='usa'){for(let i=0;i<13;i++)ro(i%2?'#e8e2d2':'#a32a22',0,i*H_/13,B,H_/13+1);ro('#22366e',0,0,B*.42,H_*7/13);x.fillStyle='#ece6d8';for(let i=0;i<13;i++){const a=i/13*6.283;x.beginPath();x.arc(B*.21+Math.cos(a)*32,H_*.27+Math.sin(a)*32,4.6,0,7);x.fill();}}
  else if(art==='mond'){ro(f[0],0,0,B,H_);x.fillStyle=f[1];x.beginPath();x.arc(cx-12,cy,46,0,7);x.fill();x.fillStyle=f[0];x.beginPath();x.arc(cx+6,cy,38,0,7);x.fill();x.fillStyle=f[1];x.save();x.translate(cx+40,cy);x.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,r=i%2?8:19;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();x.restore();}
  else if(art==='scheibe'){ro(f[0],0,0,B,H_);x.strokeStyle=f[1];x.lineWidth=12;x.strokeRect(6,6,B-12,H_-12);x.fillStyle='#9c2624';x.beginPath();x.arc(cx,cy,34,0,7);x.fill();}
  else if(art==='adler'){ro(f[0],0,0,B,H_);x.fillStyle=f[1];x.save();x.translate(cx,cy+4);x.scale(1.16,1.16);
    for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(5,-26);x.quadraticCurveTo(20,-50,38,-58);x.quadraticCurveTo(34,-48,48,-48);x.quadraticCurveTo(43,-38,56,-32);x.quadraticCurveTo(46,-27,57,-12);x.quadraticCurveTo(45,-12,52,5);x.quadraticCurveTo(40,0,42,16);x.quadraticCurveTo(28,4,28,19);x.quadraticCurveTo(17,6,5,12);x.fill();
      x.beginPath();x.moveTo(3,24);x.lineTo(20,34);x.lineTo(29,30);x.lineTo(24,39);x.lineTo(28,48);x.lineTo(17,43);x.lineTo(1,33);x.fill();x.restore();}
    x.beginPath();x.ellipse(0,0,11,31,0,0,7);x.fill();x.beginPath();x.moveTo(-6,26);x.lineTo(-16,60);x.lineTo(-7,56);x.lineTo(0,66);x.lineTo(7,56);x.lineTo(16,60);x.lineTo(6,26);x.fill();
    x.beginPath();x.moveTo(-6,-22);x.lineTo(-6,-46);x.quadraticCurveTo(-4,-57,6,-55);x.quadraticCurveTo(17,-53,19,-43);x.lineTo(7,-44);x.lineTo(7,-22);x.fill();x.restore();}
  x.restore();{const c=new THREE.Color(farbe);x.fillStyle='#'+c.getHexString();}x.fillRect(0,0,st,H_);x.fillStyle=gold?'#e6bd5c':'rgba(20,14,8,.45)';x.fillRect(st-3,0,3,H_);
  if(gold){x.strokeStyle='#d9ad4c';x.lineWidth=9;x.setLineDash([5,3]);x.strokeRect(st,4,B-4,H_-8);x.setLineDash([]);}   // goldene Fransen für den Feldherrn
  for(let i=0;i<W;i+=2){x.fillStyle='rgba(20,14,8,'+(.03+.09*Math.abs(Math.sin(i*.09)*Math.sin(i*.031+1)))+')';x.fillRect(i,0,2,H_);}for(let i=0;i<420;i++){x.fillStyle=Math.random()<.6?'rgba(40,28,16,.10)':'rgba(255,245,220,.07)';x.fillRect(Math.random()*W,Math.random()*H_,2+Math.random()*14,1+Math.random()*4);}
  for(let i=0;i<9;i++){x.clearRect(W-Math.random()*7,Math.random()*H_,9,3+Math.random()*9);}   // ausgefranste Flugkante
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return FAHNTEX[key]=t;}
function fahnenStoff(tex,hoch){
  const m=new THREE.MeshLambertMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.uWT=UWT;sh.uniforms.uKam=ULU.uKam;   // cameraPosition bleibt bei Lambert in r128 leer
    /* 30.12.: aus 70–110 m kaum zu erkennen – das Tuch wächst mit dem Abstand (ab 35 m, höchstens um 45 %), bleibt am Mast bzw. Querholz hängen und leuchtet im Gegenlicht etwas nach */
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uWT;uniform vec3 uKam;')
    .replace('#include <begin_vertex>',`#include <begin_vertex>
float gr=1.0+.45*smoothstep(35.0,95.0,length(uKam-modelMatrix[3].xyz));`+(hoch?`
float fk=.5-position.y/1.65;
transformed.z+=(sin(position.y*2.6+uWT*2.6)*.12+sin(position.x*4.0+uWT*1.7)*.05+.10)*fk;
transformed.x*=min(gr,1.2);transformed.y=.51-(.51-transformed.y)*gr;`:`
float fk=(position.x+.975)/1.95;
transformed.z+=(sin(position.x*3.4-uWT*6.0)*.16+sin(position.y*4.0+uWT*3.3)*.06)*fk*gr;
transformed.y-=fk*fk*.12;
transformed.x=(transformed.x+.75)*gr-.75;transformed.y=.5-(.5-transformed.y)*gr;`));
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',NACHT?'#include <emissivemap_fragment>':'#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.16;');};
  m.customProgramCacheKey=()=>'fahne4'+(hoch?1:0);GMATS.push(m);return m;
}

