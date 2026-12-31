/* ---- Bild und Licht (29.12.): Nachbild der Schlacht. Eigene kleine Shader, keine Bibliothek.
   Neu (BILD_NEU): Die Szene entsteht in halber Gleitkommagenauigkeit ohne ACES je Material (Werte in Anzeigekurve, nach oben offen).
   Danach: Raumverschattung aus der Tiefe (halbe Auflösung), Leuchten aus echten Helligkeiten, EINE Tonwertkurve mit weicher Schulter (Farbton bleibt), Farbstimmung der Lage.
   Ohne Gleitkommaziele, bei ?hdr=0 oder ?licht=v486: der bisherige Weg (26.12.: Leuchten und Strahlen über dem fertigen Bild). Wird es eng, fällt stufenweise: Raumverschattung, Strahlen, alles. ---- */
const BILD_LOOKS={   // sat Sättigung dazu · k Kontrast (Anteil der Lage, fest dazu) · sh/hi Tönung Schatten/Lichter (Faktor) · bel Helligkeit · sp Schwarzpunkt · vg Randabdunklung
  1:{n:'natürlich-kontrastreich',sat:.05,ka:.6,kb:.24,sh:[.97,.99,1.035],hi:[1.015,1,.975],bel:1,sp:.006,vg:.07},
  2:{n:'warm-dramatisch',sat:.07,ka:1,kb:.20,sh:[.91,.95,1.09],hi:[1.09,1.0,.87],bel:.97,sp:.012,vg:.25},
  3:{n:'kühl-filmisch',sat:-.14,ka:.6,kb:.20,sh:[.89,.99,1.11],hi:[.975,1.0,1.03],bel:1,sp:.014,vg:.2}};
const NACHB=(()=>{let an=false,tot=false,fest=false,W=0,H_=0,A=null,B=null,C=null,D=null,E1=null,E2=null,hdr=false,sp=0,ms=0,geprueft=false,stufeN='';
  const gl2=renderer.capabilities.isWebGL2,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),geo=new THREE.BufferGeometry(),LOOK=BILD_LOOKS[BQ.get('look')]||BILD_LOOKS[1];
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,f,d)=>new THREE.ShaderMaterial({uniforms:u,defines:d||{},vertexShader:VS,fragmentShader:'varying vec2 vU;'+f,depthTest:false,depthWrite:false,toneMapped:false}),
   q=new THREE.Mesh(geo,null);q.frustumCulled=false;sc.add(q);
  const mHell=mk({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec4 e=texture2D(t,vU+o*p);if(dot(e.rgb,vec3(1.))<1.e4)c+=e;}c*=.25;
    #ifdef HDR
    float m=max(c.r,max(c.g,c.b)),glut=smoothstep(.22,.62,min(c.r,1.)-c.b)*smoothstep(.62,.95,c.r),hell=max(m-.97,0.)/max(m,.001)*1.15*(.35+.65*step(.5,c.a));
    #ifndef NACHT
    glut*=smoothstep(.20,.34,(c.r-c.g)/max(c.r,.001))*smoothstep(.45,.65,(c.r-c.b)/max(c.r,.001))*smoothstep(.96,1.2,c.r);   // am Tag nur Feuer: sonniges Korn, Sand und Dächer galten sonst als Glut und legten einen Schleier über Truppen
    #endif
    gl_FragColor=vec4(min(c.rgb,vec3(2.5))*(glut*.8+hell),1.-c.a);
    #else
    float l=max(c.r,max(c.g,c.b)),glut=smoothstep(.22,.62,c.r-c.b)*smoothstep(.62,.95,c.r),hell=smoothstep(.90,1.0,min(c.r,c.g))*step(.5,c.a);gl_FragColor=vec4(c.rgb*(glut*.95+hell*.30),1.-c.a);
    #endif
    }`),
   mWeich=mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,vU)*.227;c+=(texture2D(t,vU+d*1.385)+texture2D(t,vU-d*1.385))*.316;c+=(texture2D(t,vU+d*3.231)+texture2D(t,vU-d*3.231))*.0703;gl_FragColor=c;}`),
   mStrahl=mk({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-vU)/24.*.85,u=vU;float a=0.,w=1.,n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);u+=d*n;for(int i=0;i<24;i++){vec2 c=clamp(u,0.,1.);a+=texture2D(t,c).a*w*step(abs(u.x-.5),.62)*step(u.y,1.15);w*=.955;u+=d;}gl_FragColor=vec4(vec3(a/15.),1.);}`),
   mEnd=mk({t:{value:null},b:{value:null},s:{value:null},k:{value:0},f:{value:new THREE.Color()},m:{value:new THREE.Vector2()},g:{value:1}},`uniform sampler2D t,b,s;uniform float k,g;uniform vec3 f;uniform vec2 m;void main(){vec3 c=texture2D(t,vU).rgb;vec3 l=texture2D(b,vU).rgb*g;c=1.-(1.-c)*(1.-min(l,vec3(1.)));
    if(k>0.){float a=texture2D(s,vU).r,h=max(0.,1.-length((vU-m)*vec2(1.,.8))*.72);c=1.-(1.-c)*(1.-min(f*(a*a*k*h*h),vec3(.8)));}
    float v=length(vU-.5);c*=1.-.16*smoothstep(.42,.80,v);gl_FragColor=vec4(c,1.);}`);
  /* Raumverschattung: Lage je Bildpunkt aus der Tiefe, 10 Proben auf einer Spirale (Drehung im 4×4-Muster, das sich im Weichzeichner mit Gewichten ½ 1 1 1 ½ genau aufhebt; vorher Schrägstreifen neben Büschen), Radius in Metern (wächst mit der Entfernung, damit Truppen auch aus Spielhöhe auf dem Boden stehen) */
  const mAO=mk({d:{value:null},pr:{value:new THREE.Vector4()},px:{value:new THREE.Vector2()},res:{value:new THREE.Vector2()},sk:{value:1}},`uniform highp sampler2D d;uniform vec4 pr;uniform vec2 px,res;uniform float sk;
vec3 pos(vec2 u){u=(floor(u*res)+.5)/res;float z=pr.x*pr.y/((pr.y-pr.x)*texture2D(d,u).x-pr.y);return vec3((u*2.-1.)*pr.zw*(-z),z);}
void main(){if(texture2D(d,vU).x>=.99999){gl_FragColor=vec4(1.,1.,1.,1.);return;}vec3 P=pos(vU);float dist=-P.z;
 vec3 l=pos(vU-vec2(px.x,0.)),r=pos(vU+vec2(px.x,0.)),u=pos(vU+vec2(0.,px.y)),o=pos(vU-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,abs(o.z-P.z)<abs(u.z-P.z)?P-o:u-P));
 float R=clamp(dist*.012,.6,2.1),rp=clamp(R*sk/dist,3.,48.),a=mod((mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))*7.,16.)/16.*6.2832,occ=0.;
 for(int i=0;i<10;i++){float t=(float(i)+.6)/10.;a+=2.39996;vec3 v=pos(vU+vec2(cos(a),sin(a))*t*rp*px)-P;float vv=dot(v,v);occ+=max(0.,(dot(v,n)-.03*R)/sqrt(vv+.02*R*R))*max(0.,1.-vv/(R*R*2.2));}
 float z=min(dist/900.,.999)*255.;gl_FragColor=vec4(clamp(1.-occ*.24,0.,1.),floor(z)/255.,fract(z),1.);}`),
   mAOw=mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;float tf(vec3 c){return (c.g*255.+c.b)*900./255.;}void main(){vec4 c=texture2D(t,vU);float z=tf(c.rgb),s=c.r,g=1.;for(int i=0;i<4;i++){float o=i<2?float(i)+1.:-(float(i)-1.);vec3 q=texture2D(t,vU+d*o).rgb;float w=max(0.,1.-abs(tf(q)-z)/(.35+z*.018))*(abs(o)>1.5?.5:1.);s+=q.r*w;g+=w;}gl_FragColor=vec4(s/g,c.g,c.b,1.);}`);
  const OHNE=!((renderer.getContext().getContextAttributes()||{}).antialias)&&!!R0,mKopie=mk({t:{value:null}},'uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vU).rgb,1.);}');let G=null;   // iPad: der Bildschirm hat keine Mehrfachproben (051); ohne Nachbild glättet dieses Ziel
  const FRAG_HDR=`uniform sampler2D t,b,s,a;uniform float k,g,ao,bel,sat,kon,spu,gg,vg;uniform vec3 f,sh,hi,ab;uniform vec2 m,px;
float ma(vec3 c){return max(c.r,max(c.g,c.b));}float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
#ifdef FXAA
/* Kantenglättung im Schlussbild (30.12., eigene Fassung des bekannten FXAA-Verfahrens): Verlauf der Kante suchen und nur quer dazu mischen. Vorher wurde jeder kontrastreiche Punkt mit
   seinen Nachbarn vermengt: Flächen weich, Treppen blieben. Flächen kosten fünf Abrufe wie bisher, nur Kanten bis zu 21. */
float lk(vec2 u){return lu(min(texture2D(t,u).rgb,vec3(1.)));}
vec3 kante(vec3 c){float M=lu(min(c,vec3(1.))),N=lk(vU+vec2(0.,px.y)),S=lk(vU-vec2(0.,px.y)),O=lk(vU+vec2(px.x,0.)),W=lk(vU-vec2(px.x,0.)),h=max(M,max(max(N,S),max(O,W))),l=min(M,min(min(N,S),min(O,W))),k=h-l;
 if(k<max(.035,h*.10))return c;
 float NO=lk(vU+px),SW=lk(vU-px),NW=lk(vU+vec2(-px.x,px.y)),SO=lk(vU+vec2(px.x,-px.y));
 bool w=abs(NW+SW-2.*W)+2.*abs(N+S-2.*M)+abs(NO+SO-2.*O)>=abs(NW+NO-2.*N)+2.*abs(W+O-2.*M)+abs(SW+SO-2.*S);   // waagrechte Kante?
 float a=w?S:W,b=w?N:O,ga=abs(a-M),gb=abs(b-M),q=w?px.y:px.x,g=.25*max(ga,gb),mi;if(ga>=gb){q=-q;mi=.5*(a+M);}else mi=.5*(b+M);
 vec2 u=vU+(w?vec2(0.,q*.5):vec2(q*.5,0.)),d=w?vec2(px.x,0.):vec2(0.,px.y),u1=u-d,u2=u+d;float e1=lk(u1)-mi,e2=lk(u2)-mi;bool f1=abs(e1)>=g,f2=abs(e2)>=g;
 for(int i=0;i<5;i++){float s=i<2?1.5:i<4?2.5:6.;if(!f1){u1-=d*s;e1=lk(u1)-mi;f1=abs(e1)>=g;}if(!f2){u2+=d*s;e2=lk(u2)-mi;f2=abs(e2)>=g;}if(f1&&f2)break;}
 float d1=w?vU.x-u1.x:vU.y-u1.y,d2=w?u2.x-vU.x:u2.y-vU.y,o=((d1<d2?e1:e2)<0.)!=(M-mi<0.)?.5-min(d1,d2)/(d1+d2):0.;
 float p=clamp(abs((2.*(N+S+O+W)+NO+NW+SO+SW)/12.-M)/k,0.,1.);p=p*p*(3.-2.*p);o=max(o,p*p*.62);   // einzelne Punkte und haarfeine Linien
 return texture2D(t,vU+(w?vec2(0.,q*o):vec2(q*o,0.))).rgb;}
#endif
void main(){vec3 c=texture2D(t,vU).rgb;if(!(dot(c,vec3(1.))<1.e4))c=vec3(.05);   // ein einziger ungültiger Bildpunkt machte sonst über den Lichtschein das ganze Bild schwarz (29.12.)

#ifdef FXAA
 c=kante(c);
#endif
#ifdef AO
 {float fig=smoothstep(.97,.86,texture2D(t,vU).a)*step(.5,texture2D(t,vU).a);float x=(1.-texture2D(a,vU).r)*ao*(1.-.75*smoothstep(.8,1.2,ma(c)))*(1.-.9*fig);
 #ifdef ZEIG
  gl_FragColor=vec4(vec3(1.-x),1.);return;
 #endif
  c*=max(vec3(0.),1.-x*vec3(1.06,.98,.84));}
#endif
 c*=bel;
 float mm=ma(c);if(mm>.80){float n=.80+.20*(1.-exp(-(mm-.80)/.36));c*=n/mm;c=mix(c,vec3(n),clamp((mm-1.15)*.28,0.,.5));}
 vec3 l=texture2D(b,vU).rgb*g;c=1.-(1.-c)*(1.-min(l,vec3(.9)));
 if(k>0.){float r=texture2D(s,vU).r,h=max(0.,1.-length((vU-m)*vec2(1.,.8))*.72);c=1.-(1.-c)*(1.-min(f*(r*r*k*h*h),vec3(.7)));}
 float y=lu(c),gr=max(0.,c.g-max(c.r,c.b)),ge=max(0.,min(c.r,c.g)-c.b),ro=max(0.,c.r-max(c.g,c.b));
 c=mix(vec3(y),c,clamp(sat-gr*ab.x-ge*ab.y-ro*ab.z,.3,1.3)); c*=mix(sh,hi,smoothstep(.12,.72,lu(c)));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),kon);c=clamp((c-spu)/(1.-spu),0.,1.)*gg;
 c*=1.-vg*smoothstep(.42,.82,length(vU-.5));
 gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
  const mHdr=mk({t:{value:null},b:{value:null},s:{value:null},a:{value:null},k:{value:0},g:{value:1},ao:{value:1},bel:{value:1},sat:{value:1},kon:{value:.3},spu:{value:0},gg:{value:1},vg:{value:.15},f:{value:new THREE.Color()},sh:{value:new THREE.Vector3()},hi:{value:new THREE.Vector3()},ab:{value:new THREE.Vector3()},m:{value:new THREE.Vector2()},px:{value:new THREE.Vector2()}},FRAG_HDR);
  /* ---- Umschalten Gleitkomma-Weg ↔ alter Weg: Tonwertkurve und Farbstimmung sitzen dann im Schlussbild statt in jedem Material (alle Programme werden einmal neu übersetzt) ---- */
  const ID='vec3 stimmung(vec3 g){return g;}\n',CT='vec3 CustomToneMapping( vec3 color ) { return color; }',TP0=THREE.ShaderChunk._tp0||(THREE.ShaderChunk._tp0=THREE.ShaderChunk.tonemapping_pars_fragment);
  const hdrKann=()=>{if(!gl2||!BILD_NEU||BQ.get('hdr')==='0')return false;const g=renderer.getContext();return !!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));};
  function hdrSetzen(x){
    if(x===hdr)return;hdr=x;
    if(x)THREE.ShaderChunk.tonemapping_pars_fragment=TP0.replace(CT,'vec3 CustomToneMapping( vec3 color ) { return clamp(color*toneMappingExposure*1.68,0.0,16.0); }'   /* klemmen: negative Werte (Himmelslicht im Schatten) ergäben in der sRGB-Kurve NaN = schwarze Punkte */);else THREE.ShaderChunk.tonemapping_pars_fragment=TP0;
    renderer.toneMapping=x?THREE.CustomToneMapping:THREE.ACESFilmicToneMapping;
    const von=x?STIM:ID,nach=x?ID:STIM,C=THREE.ShaderChunk;C.common=C.common.replace(von,nach);
    scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material)){if(m.isShaderMaterial&&m.fragmentShader.indexOf(von)>=0)m.fragmentShader=m.fragmentShader.replace(von,nach);m.needsUpdate=true;}});
    renderer.gammaFactor+=x?3e-6:-3e-6;   // zählt zum Programmschlüssel
  }
  const rt=(w,h,p)=>{p=p||{};const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:p.f?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:!!p.tiefe,stencilBuffer:!!p.tiefe/* Tiefe+Stempel: sonst 16 Bit (r128), Streifen auf Trittspuren */,encoding:p.szene?THREE.sRGBEncoding:THREE.LinearEncoding},R=p.ms&&gl2?new THREE.WebGLMultisampleRenderTarget(w,h,o):new THREE.WebGLRenderTarget(w,h,o);if(R.samples)R.samples=p.ms;
    if(p.dt){R.depthTexture=new window.THREE.DepthTexture(w,h);R.depthTexture.format=THREE.DepthStencilFormat;R.depthTexture.type=THREE.UnsignedInt248Type;R.depthTexture.minFilter=R.depthTexture.magFilter=THREE.NearestFilter;}return R;};
  const weg=()=>{for(const x of[A,B,C,D,E1,E2,G])if(x){if(x.depthTexture)x.depthTexture.dispose();x.dispose();}A=B=C=D=E1=E2=G=null;W=0;},pass=(m,z)=>{q.material=m;renderer.setRenderTarget(z);renderer.render(sc,cam);},v=new THREE.Vector3(),vv=new THREE.Vector3(),vz=new THREE.Vector2();
  let aoK=1,strK=1;   // iPad und Handy: Raumverschattung und Strahlen blenden aus, ohne ein Ziel neu anzulegen oder ein Programm zu übersetzen
  const eigen=typeof msSchlank==='function'&&!!R0,schlank=x=>{if(eigen&&x.isWebGLMultisampleRenderTarget){renderer.setRenderTarget(x);msSchlank(x);}},fertig=x=>{if(eigen&&x.isWebGLMultisampleRenderTarget)msFertig(x);};   // 051: ohne zweite Tiefe
  const aoAn=()=>hdr&&grafikName==='hoch'&&sp<1&&BQ.get('ao')!=='0';
  function ziele(g){
    weg();W=g.x;H_=g.y;const px=W*H_,aoN=aoAn();
    // Kantenglättung: auf iPad/Handy ab 2 Mio. Bildpunkten keine Mehrfachproben im Gleitkommaziel (Speicher), dafür Glättung im Schlussbild
    ms=hdr?(KNAPP&&px>2e6?0:KNAPP?2:px>4e6?2:4):(KNAPP?2:4);
    A=rt(W,H_,{szene:true,tiefe:true,ms,f:hdr,dt:aoN});if(!aoN)schlank(A);const w=Math.max(8,W>>2),h=Math.max(8,H_>>2);B=rt(w,h);C=rt(w,h);D=rt(w,h);
    if(aoN){E1=rt(Math.max(8,W>>1),Math.max(8,H_>>1));E2=rt(E1.width,E1.height);}
    mHell.defines=hdr?{HDR:1}:{};if(NACHT)mHell.defines.NACHT=1;mHell.needsUpdate=true;mHdr.defines={};if(aoN)mHdr.defines.AO=1;if(aoN&&BQ.get('ao')==='zeig')mHdr.defines.ZEIG=1;if(hdr&&ms===0)mHdr.defines.FXAA=1;mHdr.needsUpdate=true;
  }
  function stimmungSetzen(u){   // Werte der Lage (012) plus gewählte Farbstimmung
    const L=LAGE,O=LOOK,n=NACHT?.3:DECK>.5?.5:1,misch=(a,f)=>a.map((x,i)=>x*(1+(f[i]-1)*n)),h=misch(L.hi||[1,1,1],O.hi),s=misch(L.sh||[1,1,1],O.sh),farbe=BQ.get('farbe')!=='0';
    u.sh.value.set(...s);u.hi.value.set(...h);u.sat.value=(L.sat==null?.9:L.sat)+(farbe?O.sat:-.02);u.kon.value=Math.min(.62,(L.k==null?.33:L.k)*O.ka+O.kb*n);u.spu.value=(L.sp||0)+O.sp;u.gg.value=L.g||.985;u.bel.value=O.bel;u.vg.value=O.vg;
    if(farbe)u.ab.value.set(1.0,.34,.26);else u.ab.value.set(1.5,.42,.62);
  }
  const zeichne=()=>{F2.UDUENN.value=(hdr&&an&&ms===0&&!tot?.72:.5)*2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(vz).y;if(!an||tot||!gl2){UNB.value=0;if(!OHNE||!gl2){renderer.render(scene,camera);return;}
      const g=renderer.getDrawingBufferSize(vz);if(!G||G.width!==g.x||G.height!==g.y){weg();G=rt(g.x,g.y,{szene:true,tiefe:true,ms:4});schlank(G);}
      renderer.setRenderTarget(G);renderer.render(scene,camera);fertig(G);mKopie.uniforms.t.value=G.texture;const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;pass(mKopie,null);renderer.shadowMap.autoUpdate=sa;return;}
    const g=renderer.getDrawingBufferSize(new THREE.Vector2());if(g.x!==W||g.y!==H_||!A)ziele(g);
    const ac=renderer.autoClear;UNB.value=1;renderer.setRenderTarget(A);renderer.render(scene,camera);if(!A.depthTexture)fertig(A);const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
    if(hdr&&!geprueft){geprueft=true;const x=renderer.getContext(),e=x.checkFramebufferStatus(x.FRAMEBUFFER);if(e!==x.FRAMEBUFFER_COMPLETE){console.warn('HDR nicht möglich',e);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=sa;hdrSetzen(false);weg();return;}}
    if(KNAPP&&hdr){if(sp>0&&aoK>0)aoK=Math.max(0,aoK-.04);if(sp>1&&strK>0)strK=Math.max(0,strK-.04);}
    if(E1&&(KNAPP?aoK>0:aoAn())){const P=camera.projectionMatrix.elements,U=mAO.uniforms;U.d.value=A.depthTexture;U.pr.value.set(camera.near,camera.far,1/P[0],1/P[5]);U.res.value.set(W,H_);U.px.value.set(1/E1.width,1/E1.height);U.sk.value=P[5]*.5*E1.height;pass(mAO,E1);
      mAOw.uniforms.t.value=E1.texture;mAOw.uniforms.d.value.set(1/E1.width,0);pass(mAOw,E2);mAOw.uniforms.t.value=E2.texture;mAOw.uniforms.d.value.set(0,1/E1.height);pass(mAOw,E1);}
    mHell.uniforms.t.value=A.texture;mHell.uniforms.p.value.set(1/W,1/H_);pass(mHell,B);
    let k=0;const ziel_=hdr?mHdr:mEnd;if(!NACHT&&DECK<.5&&(KNAPP&&hdr?strK>0:sp<2)){v.copy(camera.position).addScaledVector(SD,1000).project(camera);const vor=camera.getWorldDirection(vv).dot(SD);if(vor>.05&&Math.abs(v.x)<2.4&&v.y<3){mStrahl.uniforms.t.value=B.texture;mStrahl.uniforms.s.value.set(v.x*.5+.5,v.y*.5+.5);ziel_.uniforms.m.value.copy(mStrahl.uniforms.s.value);pass(mStrahl,D);k=Math.min(1,(vor-.05)*2.2)*(HINT?1.1:TAGZ===1?.75:1.0)*strK;}}
    for(const n of NACHT?[1,2.4,5]:sp>1&&!(KNAPP&&hdr)?[1.6]:[1,2.4]){mWeich.uniforms.t.value=B.texture;mWeich.uniforms.d.value.set(n/B.width,0);pass(mWeich,C);mWeich.uniforms.t.value=C.texture;mWeich.uniforms.d.value.set(0,n/B.height);pass(mWeich,B);}
    const E=ziel_.uniforms;E.t.value=A.texture;E.b.value=B.texture;E.s.value=D.texture;E.k.value=OPT.besuch?k*.3:k;
    if(hdr){stimmungSetzen(E);E.f.value.copy(SUNC).lerp(new window.THREE.Color(1,.82,.55),.4);E.g.value=NACHT?2.2:OPT.besuch?.55:.9;E.a.value=E1?E1.texture:null;E.ao.value=(OPT.besuch?.85:1)*aoK;E.px.value.set(1/W,1/H_);}
    else{E.f.value.setRGB(1,.80,.52);E.g.value=NACHT?2.6:OPT.besuch?.65:1.15;}
    renderer.setRenderTarget(null);pass(ziel_,null);renderer.shadowMap.autoUpdate=sa;};
  return{zeichne,
    setze(x){stufeN=grafikName;an=x&&!tot;hdrSetzen(an&&hdrKann());weg();},
    aus(){if(fest)return;   // zu wenig Bilder: erst die Raumverschattung, dann Strahlen und zweites Weichzeichnen, dann das ganze Nachbild
      if(KNAPP&&hdr){if(sp<2)sp=sp===0&&aoAn()?1:2;return;}   // 30.12.: nie mitten im Kampf auf den alten Lichtweg. Das übersetzte alle Programme neu (Stillstand) und änderte das Licht sichtbar
      if(hdr&&sp===0&&aoAn()){sp=1;weg();return;}if(hdr&&sp<2){sp=2;weg();return;}tot=true;an=false;hdrSetzen(false);weg();},
    vorab(n){if(fest||!hdr||tot)return;sp=n;aoK=n>0?0:1;strK=n>1?0:1;weg();},   // Entscheidung vor der Schlacht (026b), noch unter dem Ladeschirm
    zwang(x){fest=true;tot=false;sp=0;aoK=strK=1;an=x!==false;hdrSetzen(an&&hdrKann());weg();},
    get an(){return an&&!tot;},get mehr(){return an&&!tot&&!(KNAPP&&hdr&&sp>1);},get info(){return{hdr,ao:!!E1,ms,stufe:sp,look:LOOK.n,w:W,h:H_};},
    weg(){weg();geo.dispose();for(const m of[mKopie,mHell,mWeich,mStrahl,mEnd,mHdr,mAO,mAOw])m.dispose();THREE.ShaderChunk.tonemapping_pars_fragment=TP0;}};})();
