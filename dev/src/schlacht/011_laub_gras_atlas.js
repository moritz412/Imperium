/* ---- Laub-/Gras-Atlas (1024², 4×4 Kacheln zu 256): 0,1 Eiche · 2 Pinie · 3 Zypresse · 4 Olive · 5 Busch · 6,7 Grasbüschel · 8 Trockenhalme · 9 Blumen · 10 Rinde · 11–15 Fernbilder (beim Laden aus der Nahstufe gerendert) ---- */
const PALM=FLO==='tropen'||FLO==='palme'||(!FLO&&GKL==='wueste'),BAMB=FLO==='bambus';
/* 25.12.: Bäume nach Klima. Die Plätze „pinie“ und „zypresse“ tragen im Norden Fichte und Birke, in der Steppe Birke und Pappel, in der Wüste Schirmakazie und Palme; im Schnee sind Laubbäume kahl. */
const NORD=!FLO&&(GKL==='schnee'||GKL==='wald'||GKL==='gemaessigt'),STEPP=!FLO&&GKL==='steppe',KAHL=NORD&&GKL==='schnee',AKAZ=!FLO&&GKL==='wueste';
const AT=1024,AK=256,atlasD=new Uint8Array(AT*AT*4);
function atlasMips(){   // eigene Verkleinerungsstufen: Farbe nach Deckung gewichtet, Deckung je Kachel erhalten (sonst wird das Laub in der Ferne durchsichtig)
  const M=[{data:atlasD,width:AT,height:AT}],deck=[];
  for(let t=0;t<16;t++){let n=0;const x0=(t%4)*AK,y0=(t>>2)*AK;for(let y=0;y<AK;y++)for(let x=0;x<AK;x++)if(atlasD[((y0+y)*AT+x0+x)*4+3]>127)n++;deck.push(n/(AK*AK));}
  let s=atlasD,S=AT;
  while(S>1){
    const D=S>>1,d=new Uint8Array(D*D*4);
    for(let y=0;y<D;y++)for(let x=0;x<D;x++){const a=(2*y*S+2*x)*4,q=[a,a+4,a+S*4,a+S*4+4];let r=0,g=0,b=0,al=0,w=0;
      for(let k=0;k<4;k++){const i=q[k],ww=s[i+3]+1;r+=s[i]*ww;g+=s[i+1]*ww;b+=s[i+2]*ww;w+=ww;al+=s[i+3];}
      const o=(y*D+x)*4;d[o]=r/w;d[o+1]=g/w;d[o+2]=b/w;d[o+3]=al/4;}
    const roh=d.slice(),K=D/4;
    if(K>=4)for(let t=0;t<16;t++){
      const x0=(t%4)*K,y0=(t>>2)*K,H2=new Uint32Array(256);
      for(let y=0;y<K;y++)for(let x=0;x<K;x++)H2[d[((y0+y)*D+x0+x)*4+3]]++;
      let soll=deck[t]*K*K,sum=0,th=255;while(th>8&&sum<soll){sum+=H2[th];th--;}
      const f=Math.max(1,128/(th+1));if(f>1)for(let y=0;y<K;y++)for(let x=0;x<K;x++){const i=((y0+y)*D+x0+x)*4+3;d[i]=Math.min(255,d[i]*f);}
    }
    M.push({data:d,width:D,height:D});s=roh;S=D;
  }
  return M;
}
function atlasKachel(t,malen,saat){
  const c=document.createElement('canvas');c.width=c.height=AK;const g=c.getContext('2d');g.lineCap='round';malen(g,mulberry(saat));
  const p=g.getImageData(0,0,AK,AK).data;let r=0,gr=0,b=0,n=0;
  for(let i=0;i<p.length;i+=4)if(p[i+3]>200){r+=p[i];gr+=p[i+1];b+=p[i+2];n++;}
  r/=n||1;gr/=n||1;b/=n||1;
  const x0=(t%4)*AK,y0=(t>>2)*AK;
  for(let y=0;y<AK;y++)for(let x=0;x<AK;x++){const i=(y*AK+x)*4,o=((y0+y)*AT+x0+x)*4,a=p[i+3],rand=x<3||y<3||x>AK-4||y>AK-4;
    if(a>40){atlasD[o]=p[i];atlasD[o+1]=p[i+1];atlasD[o+2]=p[i+2];}else{atlasD[o]=r;atlasD[o+1]=gr;atlasD[o+2]=b;}
    atlasD[o+3]=rand&&t!==10?0:a;}
}
const rgb=(c,k)=>'rgb('+Math.min(255,c[0]*k)+','+Math.min(255,c[1]*k)+','+Math.min(255,c[2]*k)+')';
const lfarbe=(r,g,b)=>{if(GKL==='steppe'||GKL==='wueste')return[r*1.12+10,g*1.02+4,b*.85];if(GKL==='schnee'){const m=(r+g+b)/3;return[m*.45+r*.45,m*.45+g*.45,m*.5+b*.5];}return[r,g,b];};
function schneeAuf(g,r,n){if(GKL!=='schnee'&&WET!=='schnee')return;g.globalCompositeOperation='source-atop';for(let k=0;k<n*.45;k++){const a=r()*TAU,d=Math.sqrt(r())*96,x=128+Math.cos(a)*d,y=104+Math.sin(a)*d*.7-r()*20,b=10+r()*20;
  fleck(g,x,y,b,b*.42,(r()-.5)*.5,'rgba(214,222,232,'+(.28+r()*.3)+')');fleck(g,x,y-b*.12,b*.6,b*.2,(r()-.5)*.5,'rgba(236,240,246,.5)');}g.globalCompositeOperation='source-over';}
/* Blattbüschel: Zweige, darauf viele Blätter; hinten dunkel, vorn/oben hell */
function laubKachel(farbe,warm,anz,la,lb,rx,ry){return(g,r)=>{
  for(let k=0;k<11;k++){const a=k/11*TAU+r()*.5,d=60+r()*40;strich(g,128,140,128+Math.cos(a)*d*rx,128+Math.sin(a)*d*ry,2.5+r()*2,'rgb(74,60,44)');}
  for(let k=0;k<anz;k++){const t=k/anz,a=r()*TAU,d=Math.pow(r(),.55),x=128+Math.cos(a)*d*112*rx,y=128+Math.sin(a)*d*112*ry,an=a+(r()-.5)*1.8;
    const hell=(.5+t*.62)*(1-(y-128)/520)*(.86+r()*.28),f=r()<.12?warm:farbe,L=la*(.75+r()*.5);
    fleck(g,x,y,L,lb*(.75+r()*.5),an,rgb(f,hell));
    if(t>.6&&r()<.5)strich(g,x-Math.cos(an)*L*.7,y-Math.sin(an)*L*.7,x+Math.cos(an)*L*.7,y+Math.sin(an)*L*.7,1,rgb(f,hell*1.3));}
  schneeAuf(g,r,90);
};}
function zweigKachel(dicht){return(g,r)=>{   // kahle Krone: feines Astwerk mit Schnee auf den Ästen
  const ast=(x,y,an,L,w,t)=>{const x1=x+Math.cos(an)*L,y1=y+Math.sin(an)*L,k=.62+r()*.4;strich(g,x,y,x1,y1,w,rgb([86,74,62],k));if(w>1.6)strich(g,x,y-w*.42,x1,y1-w*.42,w*.5,'rgba(226,232,240,.85)');if(t<=0)return;const m=2+(r()<dicht?1:0);for(let q=0;q<m;q++)ast(x+(x1-x)*(.55+.45*q/(m-1||1)),y+(y1-y)*(.55+.45*q/(m-1||1)),an+(r()-.5)*1.5,L*(.62+r()*.2),w*.66,t-1);};
  for(let k=0;k<9;k++)ast(128,140,-PI/2+(k/8-.5)*PI*1.75+(r()-.5)*.3,34+r()*16,4.4,4);};}
if(KAHL){atlasKachel(0,zweigKachel(.7),101);atlasKachel(1,zweigKachel(.5),102);}
if(!KAHL)atlasKachel(0,laubKachel(lfarbe(84,100,48),lfarbe(128,126,56),430,11.5,6.5,1,.92),101);
if(!KAHL)atlasKachel(1,laubKachel(lfarbe(72,92,46),lfarbe(112,116,52),380,12.5,7,.94,1),102);
if(NORD)atlasKachel(2,(g,r)=>{const c=KAHL?lfarbe(46,68,46):[74,98,62],w=KAHL?lfarbe(82,96,52):[112,126,70];   // Fichtenast: vom Stamm (unten) zur Spitze (oben), Seitenzweige mit Nadeln
  for(let k=0;k<30;k++){const t=k/29,y=250-t*232,B=(1-t*.86)*104*(.8+r()*.3);for(const s2 of[-1,1]){const a=-PI/2+s2*(1.05-t*.35+(r()-.5)*.2),x1=128+Math.cos(a)*B,y1=y+Math.sin(a)*B*.75;strich(g,128,y,x1,y1,2.2,'rgb(64,50,38)');const n=Math.ceil(B/3.2);for(let q=0;q<n;q++){const u=q/n,x=128+(x1-128)*u,yy=y+(y1-y)*u,h=(.55+.55*u)*(.8+r()*.4),f=r()<.12?w:c;for(const s3 of[-1,1]){const b=a+s3*(.75+r()*.35);strich(g,x,yy,x+Math.cos(b)*(9+r()*7),yy+Math.sin(b)*(9+r()*7),2.1,rgb(f,h));}}}}
  strich(g,128,254,128,14,4,'rgb(70,54,40)');schneeAuf(g,r,230);},103);
else if(STEPP||AKAZ)atlasKachel(2,AKAZ?laubKachel([108,112,62],[150,140,84],620,5.2,2.5,1,.72):laubKachel([122,126,58],[158,146,66],430,7,4.6,.95,1),103);
else atlasKachel(2,(g,r)=>{const c=lfarbe(66,92,56),w=lfarbe(110,116,60);   // Pinie: Nadelbüschel
  for(let k=0;k<12;k++){const a=k/12*TAU,d=50+r()*45;strich(g,128,150,128+Math.cos(a)*d,128+Math.sin(a)*d*.7,3,'rgb(86,64,46)');}
  for(let k=0;k<150;k++){const t=k/150,a=r()*TAU,d=Math.pow(r(),.6),x=128+Math.cos(a)*d*98,y=132+Math.sin(a)*d*78,hell=(.55+t*.7)*(.85+r()*.3),f=r()<.14?w:c;
    for(let q=0;q<22;q++){const an=-PI*.5+(r()-.5)*PI*1.75,L=13+r()*14;strich(g,x,y,x+Math.cos(an)*L,y+Math.sin(an)*L,1.7,rgb(f,hell*(.85+r()*.35)));}}
  schneeAuf(g,r,120);},103);

if(PALM)atlasKachel(3,(g,r)=>{const c=[92,112,54],w=[150,140,72];   // Palmwedel: Mittelrippe von unten nach oben, Fiedern zu beiden Seiten
  for(let k=0;k<64;k++){const t=k/63,y=250-t*240,L=(26+92*Math.sin(Math.min(1,t*.92+.1)*PI)*.98)*(.86+r()*.2);for(const s2 of[-1,1]){const a=-PI/2+s2*(1.12-t*.55+(r()-.5)*.14),h=(.72+.5*r())*(s2>0?1.06:.88),f=r()<.13?w:c;strich(g,128,y,128+Math.cos(a)*L,y+Math.sin(a)*L*.8,5.2-t*1.8,rgb(f,h));}}
  strich(g,128,254,128,8,4.5,'rgb(150,136,84)');},104);
else if(BAMB)atlasKachel(3,(g,r)=>{const c=[80,100,48],w=[126,128,68];   // Bambuslaub: hängende Lanzettblätter an feinen Zweigen
  for(let k=0;k<30;k++){const a=-PI/2+(r()-.5)*PI*1.5,L=60+r()*60;strich(g,128,150,128+Math.cos(a)*L,150+Math.sin(a)*L,2,'rgb(118,128,66)');}
  for(let k=0;k<330;k++){const t=k/330,a=r()*TAU,d=Math.pow(r(),.6)*104,x=128+Math.cos(a)*d,y=126+Math.sin(a)*d*.96,an=PI*.5+(r()-.5)*1.7,f=r()<.15?w:c;fleck(g,x,y,15+r()*9,3.1+r()*1.4,an,rgb(f,(.55+t*.6)*(.85+r()*.3)));}
  schneeAuf(g,r,90);},104);
else if(NORD||STEPP)atlasKachel(3,KAHL?zweigKachel(.25):STEPP?laubKachel([96,108,56],[136,132,64],430,7.5,5,.8,1.05):laubKachel([104,124,58],[146,144,66],360,7,4.8,.9,1.04),104);   // Birken- bzw. Pappellaub
else atlasKachel(3,(g,r)=>{const c=lfarbe(56,78,46),w=lfarbe(92,102,52);   // Zypresse: aufrechte Schuppenzweige
  for(let k=0;k<900;k++){const t=k/900,y=30+r()*200,b=Math.sin(Math.min(1,(y-14)/232)*PI*.86+.18)*84,x=128+(r()*2-1)*b,an=-PI*.5+(x-128)/110+(r()-.5)*.6,L=10+r()*17,hell=(.5+t*.75)*(.85+r()*.3),f=r()<.08?w:c;
    strich(g,x,y+6,x+Math.cos(an)*L,y+6+Math.sin(an)*L,3+r()*2.5,rgb(f,hell));}
  schneeAuf(g,r,70);},104);
atlasKachel(4,laubKachel(lfarbe(118,128,98),lfarbe(166,174,148),400,12,3.6,1,.9),105);
atlasKachel(5,laubKachel(lfarbe(...(GKL==='wald'||GKL==='gemaessigt'?[66,84,44]:[92,104,56])),lfarbe(...(GKL==='wald'||GKL==='gemaessigt'?[98,106,54]:[146,134,68])),520,8,5,1,.88),106);
const halm=(g,x,y,an,L,bog,w,c0,c1)=>{const x1=x+Math.cos(an)*L*.55,y1=y+Math.sin(an)*L*.55,x2=x1+Math.cos(an+bog)*L*.48,y2=y1+Math.sin(an+bog)*L*.48,nx=-Math.sin(an),ny=Math.cos(an);
  const gr=g.createLinearGradient(x,y,x2,y2);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.moveTo(x-nx*w,y-ny*w);g.quadraticCurveTo(x1-nx*w*.8,y1-ny*w*.8,x2,y2);g.quadraticCurveTo(x1+nx*w*.8,y1+ny*w*.8,x+nx*w,y+ny*w);g.fill();};
for(let v=0;v<2;v++)atlasKachel(6+v,(g,r)=>{   // Grasbüschel: hell/dunkel als Faktor auf die Bodenfarbe (128 = Bodenfarbe)
  const n=v?58:72;   // 29.12.: weniger, feinere Halme von hinten dunkel nach vorn hell; vorher füllten sie die untere Hälfte ganz aus und wirkten wie Pappe
  for(let k=0;k<n;k++){const t=k/n,q=(r()+r()+r())/3-.5,x=128+q*(v?230:250),an=-PI/2+(x-128)/150+(r()-.5)*.6,L=((v?90:66)+Math.pow(r(),1.4)*(v?155:125))*(1-Math.abs(q)*.55),h=(.52+t*.62)*(.88+r()*.24),sn=GKL==='schnee',f=r();
    halm(g,x,255,an,L,(r()-.5)*1.0,1.3+r()*1.5,sn?'rgb(120,112,96)':rgb([92,98,84],h),sn?rgb([200,196,180],h):rgb(f<.16?[220,198,136]:f<.3?[150,172,116]:[180,192,138],h));}
},111+v);
atlasKachel(8,(g,r)=>{for(let k=0;k<26;k++){const x=128+(r()-.5)*90,an=-PI/2+(x-128)/150+(r()-.5)*.5,L=140+r()*100,h=.8+r()*.35;
    halm(g,x,254,an,L,(r()-.5)*.7,1.8+r()*1.6,rgb([128,108,70],h),rgb([205,180,116],h));
    if(r()<.6){const ex=x+Math.cos(an)*L,ey=254+Math.sin(an)*L;for(let q=0;q<5;q++)fleck(g,ex+(r()-.5)*7,ey+q*6,2.6,5,an+PI/2,rgb([196,168,104],h));}}},113);
atlasKachel(9,(g,r)=>{for(let k=0;k<30;k++){const x=128+(r()-.5)*150,an=-PI/2+(x-128)/200+(r()-.5)*.4;halm(g,x,254,an,50+r()*90,(r()-.5)*.8,2.5,'rgb(72,84,42)','rgb(128,142,80)');}
  const F=[[222,218,200],[210,176,62],[164,66,48],[222,218,200]];
  for(let k=0;k<8;k++){const x=60+r()*136,y=80+r()*100,f=F[k%F.length];strich(g,x,y,128+(x-128)*.5,254,2,'rgb(92,108,54)');for(let q=0;q<5;q++){const a=q/5*TAU;fleck(g,x+Math.cos(a)*4,y+Math.sin(a)*3,4,3,a,rgb(f,.9+r()*.2));}fleck(g,x,y,2.4,2,0,'rgb(120,90,30)');}},114);
atlasKachel(10,(g,r)=>{g.fillStyle='rgb(104,92,78)';g.fillRect(0,0,AK,AK);   // Rinde: schmale Längsfurchen und Schuppen
  for(let k=0;k<1500;k++){const x=r()*AK,y=r()*AK,L=16+r()*60,d=r()<.55,c=d?'rgba(48,39,30,'+(.2+r()*.45)+')':'rgba(150,136,116,'+(.15+r()*.3)+')';
    strich(g,x,y,x+(r()-.5)*5,y+L,1+r()*2.6,c);strich(g,x,y-AK,x+(r()-.5)*5,y-AK+L,1.5,c);}},115);
const atlas=new THREE.DataTexture(atlasD,AT,AT,THREE.RGBAFormat,THREE.UnsignedByteType);
atlas.encoding=THREE.sRGBEncoding;atlas.magFilter=THREE.LinearFilter;atlas.minFilter=THREE.LinearMipmapLinearFilter;atlas.generateMipmaps=false;atlas.anisotropy=Math.min(2,ANISO);
atlas.mipmaps=atlasMips();atlas.needsUpdate=true;
const kUV=(t,u,v)=>[((t%4)+.015+u*.97)/4,((t>>2)+.015+v*.97)/4];

/* ---- Bewuchs: Bäume, Büsche (Blattkarten + Astwerk), Steine ---- */
const USD={value:null},USC={value:null};   // Sonnenrichtung/-farbe fürs Durchleuchten (unten gesetzt)
const VWIND=`#include <begin_vertex>
#ifdef USE_INSTANCING
float swp=instanceMatrix[3].x*.11+instanceMatrix[3].z*.07;
#else
float swp=0.0;
#endif
float swh=max(position.y,0.0);
transformed.x+=(sin(uWT*1.3+swp)+.5*sin(uWT*2.9+swp*2.0))*.0016*swh*swh;
transformed.z+=sin(uWT*1.1+swp+1.7)*.0010*swh*swh;
transformed.x+=sin(uWT*4.3+position.z*3.1+position.y*2.3+swp)*.035*aFl;
transformed.y+=sin(uWT*3.6+position.x*2.7+swp)*.025*aFl;`;
const USICHT={value:Array.from({length:10},()=>new THREE.Vector4(0,0,0,0))};   // eigene und sichtbare Truppen: Laub zwischen Kamera und ihnen löst sich auf (25.12.)
const matLaub=new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,side:THREE.DoubleSide,alphaTest:.5});
matLaub.alphaToCoverage=true;if(SONNE_AN)matLaub.defines={SONK_V:'max(0.0,sonW.y-SONFUSS)',SONK_BAUM:''};
matLaub.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,ULU,{uSD:USD,uSC:USC,uSicht:USICHT});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFl;uniform float uWT;uniform vec3 uSD;uniform vec4 uSicht[10];varying float vFrei;varying float vDurch;varying float vWS;varying float vWY;varying float vNah;\n'+WSDECL)
    .replace('#include <begin_vertex>',VWIND+`
vec4 wq=vec4(transformed,1.0);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
wq=modelMatrix*wq;
vDurch=pow(max(dot(normalize(wq.xyz-uKam),uSD),0.0),3.0)*step(.001,aFl);
vWS=wsch(wq.xz,uWT);vWY=wq.y;vNah=length(wq.xyz-uKam);
vFrei=0.0;
#ifdef USE_INSTANCING
vec3 fu=instanceMatrix[3].xyz;
#else
vec3 fu=wq.xyz;
#endif
// ganzer Baum statt einzelner Blätter: steht der Stamm nahe am Blickstrahl und reicht die Krone hinein, verschwindet die Krone als Ganzes
for(int i=0;i<10;i++){vec4 z=uSicht[i];if(z.w<.5)continue;vec3 a=z.xyz-uKam,b=fu-uKam;float t=dot(a.xz,b.xz)/dot(a.xz,a.xz);if(t>.12&&t<1.12){float hr=a.y*min(t,1.0)-b.y;if(hr>-2.0&&hr<15.0&&length(b.xz-a.xz*min(t,1.0))<z.w+1.5)vFrei=1.0;}}`);
  sh.fragmentShader=sh.fragmentShader.split('gl_FrontFacing').join('true')
    .replace('#include <common>','#include <common>\nvarying float vDurch;varying float vWS;varying float vWY;varying float vNah;varying float vFrei;uniform vec3 uSC;')
    .replace('#include <map_fragment>','if(vFrei>.35)discard;\nif(vNah<14.0&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(9.0,14.0,vNah))discard;   // 25.12.: Laub direkt vor der Kamera löst sich auf\n#include <map_fragment>')
    .replace('#include <envmap_fragment>','outgoingLight*=vWS;\noutgoingLight+=diffuseColor.rgb*uSC*(vDurch*1.1+.05)'+(SONNE_AN?'*gSon':'')+';\n#include <envmap_fragment>')
    .replace('#include <fog_fragment>',DUNST('vWY'));
};
matLaub.customProgramCacheKey=()=>'laub4';GMATS.push(matLaub);
const matLaubTiefe=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:.5,side:THREE.DoubleSide});
matLaubTiefe.onBeforeCompile=sh=>{sh.uniforms.uWT=UWT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFl;uniform float uWT;').replace('#include <begin_vertex>',VWIND);};
matLaubTiefe.customProgramCacheKey=()=>'laubT1';GMATS.push(matLaubTiefe);
/* Fels und Gemäuer: Detailtextur über drei Achsen (kein UV nötig), weiche Normalen */
function steinDetail(mat,key,sk,staerke){
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,ULU,{uTR:{value:TR}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTP;varying vec3 vTN;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 tq=vec4(transformed,1.0);vec3 tn=vec3(objectNormal);
#ifdef USE_INSTANCING
tq=instanceMatrix*tq;tn=mat3(instanceMatrix)*tn;
#endif
vTP=(modelMatrix*tq).xyz;vTN=normalize(mat3(modelMatrix)*tn);`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTP;varying vec3 vTN;uniform sampler2D uTR;uniform float uWT;\n'+WSDECL)
      .replace('#include <color_fragment>',`#include <color_fragment>
vec3 bw=abs(vTN);bw*=bw;bw/=bw.x+bw.y+bw.z+1e-4;
vec3 tp=vTP*${sk.toFixed(3)};
float dt=texture2D(uTR,tp.zy).r*bw.x+texture2D(uTR,tp.xz).r*bw.y+texture2D(uTR,tp.xy).r*bw.z-.5;
float dg=texture2D(uTR,tp.xz*.31+tp.y*.17).r-.5;
diffuseColor.rgb*=(1.0+dt*${staerke.toFixed(2)}+dg*.5)*wsch(vTP.xz,uWT);`)
      .replace('#include <fog_fragment>',DUNST('vTP.y'));
  };
  mat.customProgramCacheKey=()=>key;GMATS.push(mat);return mat;
}
const matVeg=steinDetail(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x000000,shininess:1}),'stein1',.55,1.7);
/* Fernbaum (v421): eine Karte je Baum, im Vertex-Programm zur Kamera gedreht; wählt die Ansicht nach Blickrichtung und Höhenwinkel. Gilt auch für den Schattenwurf (dort blickt die Sonne; modelViewMatrix, denn viewMatrix setzt Three.js r128 bei Tiefenmaterialien nicht – bis 27.12. warfen ferne Bäume deshalb gar keinen Schatten). */
const FEL=[.12,.62,1.15];let FERNTEX=null,FERNRT=null;
const FVM=SONNE_AN?'modelViewMatrix':'viewMatrix';const FERNV=`attribute vec3 aArt;
vec3 fN;vec3 fP;vec2 fU;
void fernBild(){mat3 im=mat3(instanceMatrix);vec3 s=vec3(length(im[0]),length(im[1]),length(im[2]));mat3 vm=mat3(${FVM});float w=aArt.y,h=aArt.z;
vec3 wc=(modelMatrix*instanceMatrix*vec4(0.0,h*.5,0.0,1.0)).xyz,t3=${FVM}[3].xyz,cp=-vec3(dot(vm[0],t3),dot(vm[1],t3),dot(vm[2],t3)),d=projectionMatrix[2][3]<-.5?normalize(cp-wc):vec3(vm[0].z,vm[1].z,vm[2].z);
vec3 dl=vec3(dot(im[0],d)/s.x,dot(im[1],d)/s.y,dot(im[2],d)/s.z);float el=asin(clamp(dl.y,-1.0,1.0)),e=el<.37?0.0:el<.88?1.0:2.0,E=el<.37?${FEL[0].toFixed(3)}:el<.88?${FEL[1].toFixed(3)}:${FEL[2].toFixed(3)};
float k=mod(floor(atan(dl.z,dl.x)/6.2831853*6.0+6.5),6.0),n=aArt.x+e*6.0+k;fU=(vec2(mod(n,16.0),floor(n/16.0))+vec2(.012)+(position.xy*.5+.5)*.976)/vec2(16.0,8.0);
vec3 r=normalize(cross(vec3(0.0,1.0,0.0),d)+vec3(1e-4,0.0,0.0)),u=cross(d,r),o=r*position.x*w*s.x+u*position.y*(h*.5*cos(E)*s.y+w*sin(E)*s.x),nw=normalize(r*position.x*.75+u*position.y*.7+d*.55+vec3(0.0,.25,0.0));
fP=vec3(dot(im[0],o)/(s.x*s.x),dot(im[1],o)/(s.y*s.y),dot(im[2],o)/(s.z*s.z))+vec3(0.0,h*.5,0.0);fN=vec3(dot(im[0],nw),dot(im[1],nw),dot(im[2],nw));}
`;
const fernEin=sh=>{sh.vertexShader=FERNV.replace('attribute','\nattribute')+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('void main() {','void main() {\nfernBild();').replace('#include <beginnormal_vertex>','vec3 objectNormal=fN;').replace('#include <begin_vertex>','vec3 transformed=fP;\nvUv=fU;');};
const matFern=new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,side:THREE.DoubleSide,alphaTest:.36});matFern.alphaToCoverage=true;if(SONNE_AN)matFern.defines=Object.assign({},matLaub.defines);
matFern.onBeforeCompile=sh=>{matLaub.onBeforeCompile(sh);fernEin(sh);};matFern.customProgramCacheKey=()=>'fern1';GMATS.push(matFern);
const matFernTiefe=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:.4,side:THREE.DoubleSide});matFernTiefe.onBeforeCompile=fernEin;matFernTiefe.customProgramCacheKey=()=>'fernT1';GMATS.push(matFernTiefe);
function weich(pos,nrm,anteil){   // Normalen gleicher Punkte mitteln (teilweise: Kanten bleiben lesbar)
  const M=new Map(),k=i=>Math.round(pos[i*3]*40)+','+Math.round(pos[i*3+1]*40)+','+Math.round(pos[i*3+2]*40),n=pos.length/3,K=[];
  for(let i=0;i<n;i++){const q=K[i]=k(i);let s=M.get(q);if(!s)M.set(q,s=[0,0,0]);s[0]+=nrm[i*3];s[1]+=nrm[i*3+1];s[2]+=nrm[i*3+2];}
  for(let i=0;i<n;i++){const s=M.get(K[i]),l=Math.hypot(s[0],s[1],s[2])||1;for(let c=0;c<3;c++)nrm[i*3+c]=nrm[i*3+c]*(1-anteil)+s[c]/l*anteil;}
}
function lump(g,amt,seed){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const k=1+(hash2(Math.round(x*50)+seed,Math.round(y*50)*7+Math.round(z*50))-.5)*amt;p.setXYZ(i,x*k,y*k,z*k);}}
const srgbL=(r,g,b,k)=>{const f=v=>Math.pow(Math.min(1,Math.max(0,v/255*k)),2.2);return[f(r),f(g),f(b)];};
function teil(P,geo,px,py,pz,sx,sy,sz,colFn,lumpA){
  const g=geo.index?geo.toNonIndexed():geo;if(lumpA)lump(g,lumpA,(P.pos.length/9)|0);
  g.scale(sx,sy,sz);g.translate(px,py,pz);g.computeVertexNormals();
  const p=g.attributes.position.array,n=g.attributes.normal.array;
  for(let f=0;f<p.length;f+=9){
    const c=colFn((p[f+1]+p[f+4]+p[f+7])/3,(p[f]+p[f+3]+p[f+6])/3,(p[f+2]+p[f+5]+p[f+8])/3);
    for(let k=0;k<3;k++){P.pos.push(p[f+k*3],p[f+k*3+1],p[f+k*3+2]);P.nrm.push(n[f+k*3],n[f+k*3+1],n[f+k*3+2]);P.col.push(c[0],c[1],c[2]);}
  }
}
function geoVon(P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(P.nrm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(P.col,3));
  if(P.uv){g.setAttribute('uv',new THREE.Float32BufferAttribute(P.uv,2));g.setAttribute('aFl',new THREE.Float32BufferAttribute(P.fl,1));}return g;}
const rb=()=>({pos:[],nrm:[],col:[],uv:[],fl:[]});
const ecke=(P,p,n,c,uv,fl)=>{P.pos.push(p[0],p[1],p[2]);P.nrm.push(n[0],n[1],n[2]);P.col.push(c[0],c[1],c[2]);P.uv.push(uv[0],uv[1]);P.fl.push(fl);};
const norm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];};
/* Röhre (Stamm/Ast): Punktfolge + Radien, N Seiten, weiche Normalen, Rinde; hell = Grundhelligkeit */
function rohr(P,pts,rad,N,hell,ton){
  const n=pts.length,R=[];
  for(let i=0;i<n;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    const[tx,ty,tz]=norm(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    let u=Math.abs(tz)<.9?[ty,-tx,0]:[0,tz,-ty];u=norm(u[0],u[1],u[2]);
    const v=[ty*u[2]-tz*u[1],tz*u[0]-tx*u[2],tx*u[1]-ty*u[0]],ring=[];
    for(let j=0;j<=N;j++){const an=j/N*TAU,c=Math.cos(an),s=Math.sin(an),nn=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];
      ring.push([[pts[i][0]+nn[0]*rad[i],pts[i][1]+nn[1]*rad[i],pts[i][2]+nn[2]*rad[i]],nn]);}
    R.push(ring);
  }
  for(let i=0;i<n-1;i++){const h0=hell*(i?1:.75),h1=hell;
    for(let j=0;j<N;j++){const q=[[i,j,0],[i,j+1,0],[i+1,j,1],[i,j+1,0],[i+1,j+1,1],[i+1,j,1]];
      for(const[a,b,e]of q){const h=e?h1:h0,p=R[a][b];ecke(P,p[0],p[1],[h*ton[0],h*ton[1],h*ton[2]],kUV(10,b/N,e?.02:.98),0);}}}
}
/* Blattbüschel: n Karten auf einer Kugelschale um (cx,cy,cz); Beleuchtungsnormale kugelförmig um die ganze Krone, innen und unten dunkel */
function ballen(P,K,cx,cy,cz,r,sy,n,gr,tile,o){
  o=o||{};
  for(let k=0;k<n;k++){
    let dy=1-2*(k+.5)/n+(rnd()-.5)*.3;dy=Math.max(-1,Math.min(1,dy));const a=k*2.399963+rnd()*.8,w=Math.sqrt(1-dy*dy);
    let dx=Math.cos(a)*w,dz=Math.sin(a)*w;if(o.oben&&dy<-.35)dy*=.35;
    const rr=r*(.62+rnd()*.38),px=cx+dx*rr,py=cy+dy*rr*sy,pz=cz+dz*rr;
    const f=norm(dx+(rnd()-.5)*.9,dy*.7+(o.flach||0)+(rnd()-.5)*.7,dz+(rnd()-.5)*.9);
    let re=norm(f[2],0,-f[0]);if(Math.abs(f[1])>.97)re=[1,0,0];
    let up=[f[1]*re[2]-f[2]*re[1],f[2]*re[0]-f[0]*re[2],f[0]*re[1]-f[1]*re[0]];
    const ro=(rnd()-.5)*(o.roll===undefined?1.1:o.roll),co=Math.cos(ro),si=Math.sin(ro);
    const R2=[re[0]*co+up[0]*si,re[1]*co+up[1]*si,re[2]*co+up[2]*si],U2=[up[0]*co-re[0]*si,up[1]*co-re[1]*si,up[2]*co-re[2]*si];
    const s=gr*(.8+rnd()*.45)*.5,sh=s*(o.hoch||1),ti=tile===0&&k%3===0?1:tile,hv=(o.hell||1)*(.84+rnd()*.34),gv=rnd();
    const V=[[-1,-1,0,1],[1,-1,1,1],[-1,1,0,0],[1,1,1,0]].map(([u,v,tu,tv])=>{
      const p=[px+R2[0]*u*s+U2[0]*v*sh,py+R2[1]*u*s+U2[1]*v*sh,pz+R2[2]*u*s+U2[2]*v*sh];
      const ex=(p[0]-K.x)/K.r,ey=(p[1]-K.y)/K.h,ez=(p[2]-K.z)/K.r;
      const nn=norm(ex*.7+(p[0]-cx)/r*.45,ey*.8+(p[1]-cy)/r*.45+.38,ez*.7+(p[2]-cz)/r*.45);
      const d=Math.min(1,Math.hypot(ex,ey,ez)),ao=(.34+.66*sst(.3,.98,d))*(.74+.26*sst(-.8,.7,ey))*hv;
      return[p,nn,[ao*(1+gv*.16),ao*(1+gv*.05),ao*(1-gv*.14)],kUV(ti,tu,tv),1];});
    for(const i of[0,1,2,1,3,2])ecke(P,...V[i]);
  }
}
const TON_RINDE=[1,1,1],TON_PINIE=[1.3,.92,.74],TON_OLIVE=[1.05,1.05,1];
const NEARGEO={laub:[],pinie:[],zypresse:[],olive:[],busch:[]},VEGGEO={},FERN={};
(function(){
  for(let v=0;v<3;v++){
    let P;
    { // Steineiche / Laubbaum: kurzer gebogener Stamm mit Wurzelanlauf, Hauptäste, breite unregelmäßige Krone
      // v421: gegabelte Äste, viele kleine Zweigballen mit Lücken statt weniger großer Kugeln; Stamm schlanker
      P=rb();const l=[.6,-.8,.3][v],H=[6.6,7.6,6.0][v],R=[3.7,4.1,3.4][v],ns=[6,7,6][v],a0=v*1.3,cx=l*.55,K={x:cx,y:H,z:0,r:R*1.14,h:R*.92},st=[l*.42,2.5,0];
      rohr(P,[[0,-.1,0],[l*.05,.35,l*.03],[l*.24,1.4,l*.08],st],[.52,.31,.25,.21],8,.9,TON_RINDE);
      rohr(P,[st,[l*.6,H*.62,-l*.16],[cx,H+R*.25,l*.1]],[.18,.12,.03],6,.85,TON_RINDE);
      ballen(P,K,cx,H,0,R*.42,.8,9,2.1,0,{hell:.42});
      for(let k=0;k<ns;k++){const a=a0+k*(TAU/ns)+(rnd()-.5)*.55,rr=R*(.60+rnd()*.16),tief=(k&1)?-.34:.10,bx=cx+Math.cos(a)*rr,bz=Math.sin(a)*rr,by=H+tief*R+(rnd()-.5)*.5,gx=st[0]+(bx-st[0])*.5,gy=st[1]+(by-st[1])*.62,gz=bz*.46;
        {const s0=(k*.62)%1,an=[st[0]+(l*.6-st[0])*s0*.8,st[1]-.25+(H*.62-st[1])*s0*.9,-l*.16*s0];rohr(P,[an,[an[0]+(gx-an[0])*.6,an[1]+(gy-an[1])*.8+.1,an[2]+(gz-an[2])*.7],[gx,gy,gz],[bx,by,bz]],[.12,.10,.075,.028],5,.82,TON_RINDE);}
        for(let q=0;q<4;q++){const b=a+(q-1.5)*.42+(rnd()-.5)*.25,d=rr+R*(.02+rnd()*.26)*(q===0||q===3?.45:1),x=cx+Math.cos(b)*d,z=Math.sin(b)*d,y=by+(rnd()-.35)*R*.42;
          if(q<3)rohr(P,[[gx+(bx-gx)*.5,gy+(by-gy)*.5,gz+(bz-gz)*.5],[x,y,z]],[.045,.015],3,.75,TON_RINDE);ballen(P,K,x,y,z,R*(.23+rnd()*.12),.74,10,1.08,0);}}
      for(let k=0;k<9;k++){const a=k*2.399963+v,d=R*.48*Math.sqrt((k+.4)/9),x=cx+Math.cos(a)*d,z=Math.sin(a)*d;ballen(P,K,x,H+R*(.62-.28*(d/R)/.48)+(rnd()-.5)*.35,z,R*(.22+rnd()*.09),.72,11,1.0,0);}
      NEARGEO.laub.push(geoVon(P));
    }
    const birke=(ziel,tile)=>{   // Birke: heller schlanker Stamm, lockere hängende Krone
      P=rb();const H=[9.4,10.8,8.2][v],l=[.5,-.6,.3][v],K={x:l*.7,y:H*.66,z:0,r:2.5,h:H*.42},at=t=>[l*t*t+Math.sin(t*4+v)*.12,t*H-.1,Math.sin(t*3+v*2)*.16*t];
      rohr(P,[0,.12,.35,.62,.85,1].map(at),[.30,.21,.17,.12,.07,.03],6,1.25,[1.75,1.72,1.66]);
      const n=11;for(let k=0;k<n;k++){const t=.40+.56*k/(n-1),a=k*2.399963+v,q=at(t),d=(.35+1.35*Math.sin(Math.min(1,(1-t)*1.5+.12)*PI*.62))*(.85+rnd()*.3),bx=q[0]+Math.cos(a)*d,bz=q[2]+Math.sin(a)*d,by=q[1]+.35;
        rohr(P,[[q[0],q[1]-.5,q[2]],[(q[0]+bx)/2,q[1]+.1,(q[2]+bz)/2],[bx,by,bz]],[.07,.05,.02],3,.8,[1.1,1.0,.9]);ballen(P,K,bx,by-.15,bz,.78+.35*(1-t),1.15,12,1.15,tile,{hoch:1.25,roll:.5});}
      ballen(P,K,at(1)[0],H-.35,at(1)[2],.55,1.3,9,.95,tile,{hoch:1.3,roll:.4});NEARGEO[ziel].push(geoVon(P));};
    if(NORD){ // Fichte: Etagen hängender Äste, unten breit, oben spitz
      P=rb();const H=[12.4,14.6,10.2][v],R=[2.7,2.9,2.5][v],y0=[1.3,2.0,.8][v];rohr(P,[[0,-.1,0],[0,H*.45,0],[0,H*.96,0]],[.34,.2,.03],6,.75,[1.05,.86,.72]);
      const et=19;let nr=0;for(let e=0;e<et;e++){const t=e/(et-1),y=y0+(H-y0-.25)*Math.pow(t,.93),b=R*Math.pow(1-t,.86)*(.86+.24*rnd())+.30,m=Math.max(5,Math.round(9-t*5));for(let k=0;k<m;k++){const a=(nr++)*2.399963+(rnd()-.5)*.35,L=b*(.84+rnd()*.3),th=.42+.34*(1-t)+(rnd()-.5)*.22-(e>et-3?.35:0),ca=Math.cos(a),sa=Math.sin(a),w=L*.50+.10,hv=(.78+rnd()*.36)*(.72+.28*t),dy=-Math.sin(th)*L,dx=Math.cos(th)*L,yy=y+(rnd()-.5)*(H-y0)/et*1.5;
          const V=[[-1,0,0,1],[1,0,1,1],[-1,1,0,0],[1,1,1,0]].map(([u,q,tu,tv])=>{const x=q*dx+.03,p=[ca*x-sa*u*w,yy+q*dy+(Math.abs(u)?-.10*w:0),sa*x+ca*u*w],ao=(q?1:.40)*hv;return[p,norm(ca*.8-sa*u*.35,.62,sa*.8+ca*u*.35),[ao,ao,ao],kUV(2,tu,tv),.35];});
          for(const i of[0,1,2,1,3,2])ecke(P,...V[i]);}}
      NEARGEO.pinie.push(geoVon(P));
    }else if(STEPP)birke('pinie',2);
    else if(AKAZ){ // Schirmakazie: mehrere dünne Stämme, flacher zweistöckiger Schirm
      P=rb();const H=[5.4,6.2,4.7][v],R=[3.3,3.7,2.8][v],K={x:0,y:H+.1,z:0,r:R*1.1,h:1.1},ns=[3,2,3][v];
      for(let k=0;k<ns;k++){const a=k*TAU/ns+v,ex=Math.cos(a)*R*.42,ez=Math.sin(a)*R*.42;rohr(P,[[Math.cos(a)*.1,-.1,Math.sin(a)*.1],[ex*.25,H*.3,ez*.25],[ex*.7,H*.72,ez*.7],[ex*1.2,H,ez*1.2]],[.27,.18,.12,.05],5,.95,[1.15,.98,.8]);
        for(let q=0;q<3;q++){const b=a+(q-1)*.85,bx=Math.cos(b)*R*.72,bz=Math.sin(b)*R*.72;rohr(P,[[ex*.6,H*.62,ez*.6],[(ex+bx)*.5,H*.86,(ez+bz)*.5],[bx,H+.05,bz]],[.08,.06,.02],3,.9,[1.15,.98,.8]);ballen(P,K,bx,H+.1+rnd()*.35,bz,R*.36,.26,11,1.35,2,{flach:.95,oben:true,roll:.7});}}
      ballen(P,K,0,H+.45,0,R*.5,.24,20,1.45,2,{flach:1.1,oben:true,roll:.7});NEARGEO.pinie.push(geoVon(P));
    }else{ // Schirmpinie: langer rötlicher Stamm, flacher breiter Schirm
      P=rb();const l=[1.0,-1.3,.5][v],H=[8.4,9.2,7.6][v],R=[4.5,5.0,4.1][v],cx=l*1.3,K={x:cx,y:H+.2,z:0,r:R*1.1,h:1.9};
      const pts=[];for(let k=0;k<6;k++){const t=k/5;pts.push([l*t*t*1.3+Math.sin(t*3+v)*.25,t*H-.1,Math.sin(t*2.2+v*2)*.3*t]);}
      rohr(P,pts,[.42,.29,.25,.22,.18,.12],8,1,TON_PINIE);
      for(let k=0;k<8;k++){const a=v*.9+k*.785+(rnd()-.5)*.3,rr=R*(.52+.2*rnd()),bx=cx+Math.cos(a)*rr,bz=Math.sin(a)*rr,my=H*(.78+.012*k);
        rohr(P,[[cx*.75,my,0],[cx+Math.cos(a)*rr*.5,H*.92,Math.sin(a)*rr*.5],[bx,H+.12,bz]],[.10,.07,.025],5,.9,TON_PINIE);
        for(let q=0;q<3;q++){const b=a+(q-1)*.36,d=rr+R*(.04+rnd()*.24)*(q===1?1:.5),x=cx+Math.cos(b)*d,z=Math.sin(b)*d;rohr(P,[[cx+Math.cos(a)*rr*.75,H,Math.sin(a)*rr*.75],[x,H+.2,z]],[.035,.012],3,.85,TON_PINIE);ballen(P,K,x,H+.28+rnd()*.35,z,R*(.17+rnd()*.06),.50,10,1.05,2,{flach:.55,oben:true,roll:.9});}}
      for(let k=0;k<8;k++){const a=k*2.399963+v,d=R*.44*Math.sqrt((k+.3)/8);ballen(P,K,cx+Math.cos(a)*d,H+.75+rnd()*.35-d*.12,Math.sin(a)*d,R*(.18+rnd()*.06),.5,11,1.1,2,{flach:.7,oben:true,roll:.9});}
      ballen(P,K,cx,H+.2,0,R*.42,.3,8,2.0,2,{hell:.5,flach:.3});
      NEARGEO.pinie.push(geoVon(P));
    }
    if(PALM){   // Palme: leicht geschwungener Stamm, Schopf aus gebogenen Wedeln, unten trockene
      P=rb();const H=[9.2,11,7.6][v],l=[1.1,-1.5,.6][v],pts=[],rad=[];for(let k=0;k<7;k++){const t=k/6;pts.push([l*t*t,t*H-.1,Math.sin(t*2+v)*.35*t]);rad.push(k?.24-.07*t:.42);}rohr(P,pts,rad,7,.95,[1.12,1.02,.86]);
      const tx=l,tz=Math.sin(2+v)*.35,n=21;for(let k=0;k<n;k++){const a=k*2.399963+v,alt2=k>16,st=alt2?-.75:1.15-1.15*(k/16),L=(alt2?2.3:3.5)*(.88+rnd()*.24),ca=Math.cos(a),sa=Math.sin(a),B=.62,seg=4,Q=[];let x=0,y=0,an=st;
        for(let j=0;j<=seg;j++){Q.push([tx+ca*x,H+y,tz+sa*x]);x+=Math.cos(an)*L/seg;y+=Math.sin(an)*L/seg;an-=(alt2?.18:.52);}
        const hv=(alt2?.62:.82+.3*(1-k/16))*(.9+rnd()*.2),ton=alt2?[1.3,1,.62]:[1,1,1];for(let j=0;j<seg;j++){const E=(i,u)=>{const b=B*(.75+.45*Math.sin(Math.min(1,i/seg+.2)*PI)),q=Q[i];return[[q[0]-sa*u*b,q[1]-Math.abs(u)*b*.28,q[2]+ca*u*b],norm(ca*.35-sa*u*.3,.9,sa*.35+ca*u*.3),[hv*ton[0]*(.72+.28*i/seg),hv*ton[1]*(.72+.28*i/seg),hv*ton[2]*(.72+.28*i/seg)],kUV(3,(u+1)/2,1-i/seg),.5];};
          for(const u of[-1,0]){const c0=E(j,u),c1=E(j,u+1),c2=E(j+1,u),c3=E(j+1,u+1);for(const e of[c0,c1,c2,c1,c3,c2])ecke(P,...e);}}}
      NEARGEO.zypresse.push(geoVon(P));
    }else if(BAMB){   // Bambushorst: viele schlanke Halme, oben überhängend
      P=rb();const n=17,K={x:0,y:5.6,z:0,r:3.1,h:3.6};for(let k=0;k<n;k++){const a=k*2.399963+v,d=.15+.95*Math.sqrt(k/n),H=(7.4+rnd()*2.6)*[1,1.12,.9][v],b=.5+d*1.1+rnd()*.5,x0=Math.cos(a)*d,z0=Math.sin(a)*d,Q=[0,.35,.65,.86,1].map(t=>[x0+Math.cos(a)*b*t*t,t*H*(1-.1*t*t)-.1,z0+Math.sin(a)*b*t*t]);
        rohr(P,Q,[.075,.07,.055,.04,.015],4,1.25,[1.0,1.28,.62]);for(const[i,q]of[[2,.62],[3,.85],[4,.8]])ballen(P,K,Q[i][0],Q[i][1]-.1,Q[i][2],q,.9,i===3?5:4,1.7,3,{roll:.5});}
      NEARGEO.zypresse.push(geoVon(P));
    }else if(NORD)birke('zypresse',3);
    else{ // Zypresse: schlanke, dichte Säule (in der Steppe als Pappel, breiter)
      P=rb();const H=[11,12.6,9.5][v],w=[1.25,1.05,1.5][v]*(STEPP?1.45:1),lean=[0,.25,-.2][v],K={x:lean*.5,y:H*.52,z:0,r:w*1.05,h:H*.56};
      rohr(P,[[0,-.1,0],[0,1.5,0],[lean*.5,H*.55,0]],[.32,.22,.08],5,.75,TON_RINDE);
      const n=120;
      for(let k=0;k<n;k++){const t=(k+.5)/n,y=.9+t*(H-1.25),b=w*Math.pow(Math.sin(Math.min(1,t*.86+.1)*PI),.7)*(.9+rnd()*.2),a=k*2.399963+v,cx=lean*t,d=b*.62;
        const px=cx+Math.cos(a)*d,pz=Math.sin(a)*d,s=Math.max(.34,b*.85),re=[-Math.sin(a),0,Math.cos(a)],kip=.18+rnd()*.3,hv=.82+rnd()*.34;
        const V=[[-1,-1,0,1],[1,-1,1,1],[-1,1,0,0],[1,1,1,0]].map(([u,vv,tu,tv])=>{
          const aus=(vv<0?kip:-kip*.4),p=[px+re[0]*u*s+Math.cos(a)*aus,y+vv*s*1.25,pz+re[2]*u*s+Math.sin(a)*aus];
          const ex=(p[0]-cx)/b,ez=p[2]/b,d2=Math.min(1,Math.hypot(ex,ez)),ao=(.45+.55*sst(.25,.95,d2))*(.75+.25*t)*hv;
          return[p,norm(ex,(t-.45)*.7+.2,ez),[ao,ao,ao],kUV(3,tu,tv),.45];});
        for(const i of[0,1,2,1,3,2])ecke(P,...V[i]);}
      NEARGEO.zypresse.push(geoVon(P));
    }
    { // Olivenbaum: knorrige, gedrehte Stämme, lockere silbrige Krone
      P=rb();const ns=[2,3,2][v],R=[2.2,2.4,2.0][v],K={x:0,y:3.5,z:0,r:R*1.15,h:1.7};
      for(let k=0;k<ns;k++){const a=k*TAU/ns+v*.8,ex=Math.cos(a)*1.0,ez=Math.sin(a)*1.0;
        rohr(P,[[Math.cos(a)*.12,-.1,Math.sin(a)*.12],[ex*.3+Math.sin(a)*.3,1.0,ez*.3-Math.cos(a)*.3],[ex*.75-Math.sin(a)*.25,2.1,ez*.75+Math.cos(a)*.25],[ex*1.1,3.3,ez*1.1]],[.46,.3,.2,.08],6,1,TON_OLIVE);
        rohr(P,[[ex*.6,1.7,ez*.6],[ex*.2-ez*.8,3.2,ez*.2+ex*.8]],[.13,.05],4,.9,TON_OLIVE);
        ballen(P,K,ex*1.1,3.4,ez*1.1,R*.58,.72,24,1.15,4);}
      ballen(P,K,0,3.9,0,R*.66,.66,28,1.2,4);
      for(let k=0;k<3;k++){const a=v+k*2.1;ballen(P,K,Math.cos(a)*R*.7,3.1+rnd()*.5,Math.sin(a)*R*.7,R*.42,.75,13,1.0,4);}
      NEARGEO.olive.push(geoVon(P));
    }
    { // Busch
      P=rb();const K={x:0,y:.55,z:0,r:1.45,h:1.0};
      ballen(P,K,0,.55,0,.8,.75,16,1.1,5,{oben:true});
      for(let k=0;k<3;k++){const a=v*1.1+k*2.1+rnd()*.5;ballen(P,K,Math.cos(a)*.7,.38+rnd()*.3,Math.sin(a)*.7,.58+rnd()*.15,.8,9,.85,5,{oben:true});}
      NEARGEO.busch.push(geoVon(P));
    }
  }
  /* ---- Fernstufe (v421): jede Art wird aus 6 Richtungen und 3 Höhenwinkeln gerendert; in der Ferne steht eine einzige Karte, die die passende Ansicht zeigt. Vorher drei gekreuzte Bildkarten, von oben verzerrt. ---- */
  const arten=['laub','pinie','zypresse','olive','busch'],alt=renderer.getRenderTarget(),altC=renderer.getClearColor(new THREE.Color()),altA=renderer.getClearAlpha(),FK=(()=>{try{return HANDY||BILD_STUFE==='niedrig'}catch(e){}})()?128:192;
  const rt=new THREE.WebGLRenderTarget(FK*16,FK*8,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,120);
  rt.texture.encoding=THREE.sRGBEncoding;rt.texture.anisotropy=Math.min(2,ANISO);
  const bm=new THREE.ShaderMaterial({side:THREE.DoubleSide,blending:THREE.NoBlending,uniforms:{m:{value:atlas}},vertexShader:'attribute vec3 color;varying vec3 vC;varying vec2 vU;void main(){vC=color;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform sampler2D m;varying vec3 vC;varying vec2 vU;void main(){vec4 t=texture2D(m,vU);if(t.a<.5)discard;gl_FragColor=vec4(pow(pow(t.rgb,vec3(2.2))*vC,vec3(1.0/2.2)),1.0);}'});
  const grund=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,uniforms:{c:{value:new THREE.Color(.23,.27,.14)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,0.0);}'}));grund.frustumCulled=false;grund.renderOrder=-9;
  const altAuto=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();{const s0=new THREE.Scene();s0.add(grund);renderer.render(s0,cam);}
  arten.forEach((a,i)=>{const g=NEARGEO[a][0];g.computeBoundingBox();const bb=g.boundingBox,w=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z)*1.03,h=bb.max.y*1.02,me=new THREE.Mesh(g,bm);me.frustumCulled=false;sc.add(me);
    for(let e=0;e<3;e++)for(let k=0;k<6;k++){const el=FEL[e],az=k/6*TAU,hh=h/2*Math.cos(el)+w*Math.sin(el),n=i*18+e*6+k,d=[Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)];cam.left=-w;cam.right=w;cam.bottom=-hh;cam.top=hh;cam.position.set(d[0]*60,h/2+d[1]*60,d[2]*60);cam.up.set(0,1,0);cam.lookAt(0,h/2,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
      rt.viewport.set((n%16)*FK+2,(n>>4)*FK+2,FK-4,FK-4);rt.scissor.copy(rt.viewport);rt.scissorTest=true;renderer.setRenderTarget(rt);renderer.clearDepth();renderer.render(sc,cam);}
    sc.remove(me);
    const G=new THREE.BufferGeometry(),q=[[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]];G.setAttribute('position',new THREE.Float32BufferAttribute(q.flatMap(([u,v])=>[u,v,0]),3));G.setAttribute('normal',new THREE.Float32BufferAttribute(q.flatMap(()=>[0,1,0]),3));G.setAttribute('color',new THREE.Float32BufferAttribute(q.flatMap(()=>[1,1,1]),3));G.setAttribute('uv',new THREE.Float32BufferAttribute(q.flatMap(()=>[0,0]),2));G.setAttribute('aFl',new THREE.Float32BufferAttribute(q.map(()=>.002),1));G.setAttribute('aArt',new THREE.Float32BufferAttribute(q.flatMap(()=>[i*18,w,h]),3));
    FERN[a]=VEGGEO[a]=G;});
  rt.scissorTest=false;rt.viewport.set(0,0,FK*16,FK*8);{const p=renderer.properties.get(rt),g=renderer.getContext();if(p.__webglDepthbuffer){renderer.setRenderTarget(rt);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,null);g.deleteRenderbuffer(p.__webglDepthbuffer);p.__webglDepthbuffer=null;}}   // Tiefe nur zum Backen gebraucht (9 MB)
  renderer.setRenderTarget(alt);renderer.setClearColor(altC,altA);renderer.autoClear=altAuto;bm.dispose();FERNTEX=rt.texture;FERNRT=rt;matFern.map=matFernTiefe.map=FERNTEX;matFern.needsUpdate=matFernTiefe.needsUpdate=true;
  atlas.mipmaps=atlasMips();atlas.needsUpdate=true;
  /* ---- Fels mit Moos: Hauptblock + zwei Brocken, Oberseiten (Normale nach oben) bemoost ---- */
  const P={pos:[],nrm:[],col:[]};
  const gr=()=>srgbL(130,124,112,.85+rnd()*.25);
  {const fels=(R,D,px,py,pz,sx,sy,sz,sd)=>{const g=new THREE.IcosahedronGeometry(R,D),p=g.attributes.position,E=[];for(let k=0;k<9;k++){const a=k*2.399963+sd,y=1-2*(k+.5)/9;E.push([Math.cos(a)*Math.sqrt(1-y*y),y,Math.sin(a)*Math.sqrt(1-y*y),.70+.22*hash2(k*7+sd*13|0,k*3+5)]);}   // v421: Bruchflächen, Schichten und Riefen statt eines eckigen Balls
      for(let i=0;i<p.count;i++){let x=p.getX(i)/R,y=p.getY(i)/R,z=p.getZ(i)/R,m=1.02;for(const e of E){const d=x*e[0]+y*e[1]+z*e[2];if(d>.05)m=Math.min(m,e[3]/d);}
        const n=vn(x*2.1+sd*9+y,z*2.1+y*1.7+sd)-.5,f=vn(x*6.3+sd*3,z*6.3+y*5.1)-.5,s=Math.sin((y*7+x*1.6+sd)*2.2)*.5;m*=1+n*.20+f*.075+s*.022;p.setXYZ(i,x*R*m,y*R*m,z*R*m);}
      teil(P,g,px,py,pz,sx,sy,sz,(y,x,z)=>{const c=srgbL(130,124,112,.97),k=.76+.34*vn(x*3.1+sd,z*3.1+y*2.3)+.14*vn(x*9+sd,z*9+y*8);return c.map(v=>v*k);});};
    fels(1.25,5,0,.52,0,1.12,.76,.96,.7);fels(.66,3,1.18,.24,.42,1,.75,1,2.9);fels(.46,2,-.95,.17,-.72,1,.7,1,5.1);fels(.24,1,.5,.08,1.05,1,.7,1,7.7);}
  weich(P.pos,P.nrm,.86);   // weniger Dreiecke (27.12.), dafür weicher gerundet
  const mo=GKL==='schnee'?[222,228,236]:(GKL==='steppe'||GKL==='wueste')?[154,136,98]:[84,94,50];
  for(let i=0;i<P.pos.length/3;i++){const m=sst(.45,.95,P.nrm[i*3+1])*(.4+.6*vn(P.pos[i*3]*2.3,P.pos[i*3+2]*2.3)),c=srgbL(...mo,1),u=.62+.38*sst(-.05,.7,P.pos[i*3+1]);
    for(let k=0;k<3;k++)P.col[i*3+k]=(P.col[i*3+k]*(1-m)+c[k]*m)*u;}
  VEGGEO.stein=geoVon(P);
})();
const VEG={};     // Steine: {m,n,f}
/* Schatten der Bäume und Büsche (27.12.): je Art ein Netz aus zur Sonne gedrehten Karten (2 Dreiecke je Baum) statt der vollen Nahstufe; im Hauptbild ohne Fläche */
const leerB=SONNE_AN?new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}):null;if(leerB){leerB.onBeforeCompile=F2.leer.onBeforeCompile;leerB.customProgramCacheKey=()=>'f2leer';}
/* Stämme eigens als gekreuzte Streifen (Breite 2b): in den Bildkarten gehen sie beim Verkleinern verloren, der Kronenschatten läge dann abgetrennt neben dem Baum */
const stammKarten=(geo,M,n,b)=>{const h=geo.attributes.aArt.array[2]*.6,P=[];for(const[x,z]of[[b,0],[0,b]])P.push(-x,0,-z,x,0,z,-x,h,-z,x,0,z,x,h,z,-x,h,-z);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const im=new THREE.InstancedMesh(g,leerB,0);im.instanceMatrix=new THREE.InstancedBufferAttribute(M,16);im.count=n;im.frustumCulled=false;im.castShadow=true;return im;};
const schattenKarten=(geo,M,n)=>{const im=new THREE.InstancedMesh(geo,leerB,0);im.instanceMatrix=new THREE.InstancedBufferAttribute(M,16);im.count=n;im.customDepthMaterial=matFernTiefe;im.castShadow=true;im.frustumCulled=false;scene.add(im);return nurSchatten(im);};
const LODV=[];    // Bäume/Büsche mit Fern-/Nahstufe
(function(){
  const L={laub:[],pinie:[],zypresse:[],olive:[],busch:[],stein:[]},CAP=HINT?{laub:900,pinie:330,zypresse:60,olive:0,busch:900,stein:110}:GEL?{laub:KAHL?300:760,pinie:NORD?480:240,zypresse:170,olive:130,busch:700,stein:110}:{laub:560,pinie:190,zypresse:150,olive:110,busch:560,stein:90};
  const nass=(x,z)=>!!(LP&&LP.ks&&kuestS(x,z)>-9);
  const zone=(x,z)=>!HINT&&Math.abs(x)<78&&Math.abs(z)<96;   // Aufstellungszone bleibt frei
  const add=(t,x,z,s)=>{if(L[t].length>=CAP[t]||nass(x,z))return;if(KV.b<1&&t!=='busch'&&t!=='stein'&&t!=='olive'&&rnd()>KV.b)return;L[t].push([x,z,s,rnd()*TAU]);};
  if(HINT)for(let x=-215;x<215;x+=3.1)for(const[z0,b]of[[-37,7],[58,7]]){if(rnd()<.25)continue;const z=z0+(rnd()-.5)*b;L.busch.length<CAP.busch&&L.busch.push([x+(rnd()-.5)*2,z,.6+rnd()*.75,rnd()*TAU]);}   // Unterholz am Waldrand
  const baum=(r,h)=>HINT&&(GKL==='gemaessigt'||GKL==='wald')?(r<.74?'laub':'pinie'):FLO==='tropen'?(r<.62?'laub':'zypresse'):BAMB?(r<.5?'laub':r<.74?'pinie':'zypresse'):FLO==='karg'?(r<.6?'laub':'pinie'):GKL==='gemaessigt'?(r<.72?'laub':r<.86?'pinie':'zypresse'):GKL==='wald'?(r<.56?'laub':r<.88?'pinie':'zypresse'):GKL==='schnee'?(r<.22?'laub':r<.84?'pinie':'zypresse'):(r<(h>4?.25:.55)?'laub':r<(h>4?.7:.8)?'pinie':'zypresse');
  for(let k=0;k<WALD.length;k++){
    const p=WALD[k],sp=(Math.abs(p[0])>300||Math.abs(p[1])>240||Math.hypot(p[0],p[1])>300)?11:HINT?(p[1]>100||p[1]<-90?13:p[1]>0?8.6:Math.abs(p[0])>110?9.5:7.4):6.6;
    for(let x=p[0]-p[2]*1.2;x<=p[0]+p[2]*1.2;x+=sp)for(let z=p[1]-p[3]*1.2;z<=p[1]+p[3]*1.2;z+=sp){
      const xx=x+(rnd()-.5)*sp*.7,zz=z+(rnd()-.5)*sp*.7,w=wald(xx,zz);
      if(w<.35||rnd()>w*1.1||zone(xx,zz)||wegD(xx,zz)<4)continue;
      const h=H(xx,zz),r=rnd(),s=.85+rnd()*.5;
      add(baum(r,h),xx,zz,s);
    }
  }
  if(!HINT&&!WA){   // Baumgruppen im Mittelgrund rund ums Feld (25.12.), eigener Zufall
    const g=mulberry(5531),N=GKL==='mittelmeer'?11:GKL==='wueste'?5:GKL==='steppe'?6:9;for(let n=0,v=0;n<N&&v<120;v++){const a=g()*TAU,rr=1+g()*.75,cx=Math.cos(a)*98*rr,cz=Math.sin(a)*116*rr;if(zone(cx,cz)||wald(cx,cz)>.15||wegD(cx,cz)<9||nass(cx,cz))continue;grad(cx,cz);if(Math.hypot(_gx,_gz)>.22)continue;n++;
      const m=3+Math.floor(g()*5)+(AKAZ?2:0),art=AKAZ?(g()<.62?'zypresse':'pinie'):baum(g(),0);for(let k=0;k<m;k++){const w=g()*TAU,d=2.5+Math.sqrt(g())*9,x=cx+Math.cos(w)*d,z=cz+Math.sin(w)*d;if(!zone(x,z)&&wegD(x,z)>4&&!nass(x,z))L[art].length<CAP[art]&&L[art].push([x,z,.85+g()*.55,g()*TAU]);}
      for(let k=0;k<6;k++){const w=g()*TAU,d=3+g()*11,x=cx+Math.cos(w)*d,z=cz+Math.sin(w)*d;if(!zone(x,z)&&wegD(x,z)>3&&!nass(x,z))L.busch.push([x,z,.6+g()*.8,g()*TAU]);}}}
  for(let k=0;k<300&&L.laub.length+L.pinie.length+L.zypresse.length<800;k++){   // Einzelbäume
    const x=(rnd()*2-1)*(HX-10),z=(rnd()*2-1)*(HZ-10);
    if(zone(x,z)||wald(x,z)>.2||wegD(x,z)<4)continue;grad(x,z);if(Math.hypot(_gx,_gz)>.25)continue;
    if(rnd()>.28)continue;const r=rnd();add(!FLO&&(GKL==='mittelmeer'||GKL==='steppe')?(r<.5?'laub':r<.8?'pinie':'zypresse'):baum(r,0),x,z,.9+rnd()*.5);
  }
  for(let k=0;k<FHECK.length;k+=2){const x=FHECK[k],z=FHECK[k+1];if(Math.abs(x)<92&&Math.abs(z)<84)continue;add(rnd()<.1&&GKL!=='steppe'?'laub':'busch',x,z,.7+rnd()*.5);}   // Hecken an Feldrändern
  if(GKL==='mittelmeer'&&!FLO)for(let x=-310;x<=-190;x+=13){const z=WG[0]+18*Math.sin(x*.011+WG[1])+6*Math.sin(x*.037+WG[1]);add('zypresse',x,z+5.5,1.1);add('zypresse',x+6,z-5.5,1.05);}   // Zypressenallee
  // Olivenhaine auf freiem, flachem Gelände
  for(let g=0,tries=0;g<Math.round(5*KV.olive)&&tries<400;tries++){
    const cx=(rnd()*2-1)*(HX-40),cz=(rnd()*2-1)*(HZ-40);
    if(zone(cx,cz)||wald(cx,cz)>.02||wegD(cx,cz)<12||H(cx,cz)>5)continue;grad(cx,cz);if(Math.hypot(_gx,_gz)>.12)continue;
    g++;for(let k=0;k<22;k++){const a=rnd()*TAU,d=Math.sqrt(rnd())*26,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
      if(zone(x,z)||wald(x,z)>.1||wegD(x,z)<5)continue;add('olive',x,z,.85+rnd()*.45);}
  }
  // weiche Waldränder: kleine Bäume und Büsche im Randbereich, Unterholz im Inneren
  for(let k=0;k<WALD.length;k++){
    const p=WALD[k];
    for(let x=p[0]-p[2]*1.3;x<=p[0]+p[2]*1.3;x+=4.2)for(let z=p[1]-p[3]*1.3;z<=p[1]+p[3]*1.3;z+=4.2){
      const xx=x+(rnd()-.5)*4,zz=z+(rnd()-.5)*4,w=wald(xx,zz);
      if(zone(xx,zz)||wegD(xx,zz)<3.2||w<.06)continue;
      if(w<.5){
        const r=rnd();if(r<.14)add('laub',xx,zz,.5+rnd()*.3);else if(r<.2&&KV.olive>0)add('olive',xx,zz,.6+rnd()*.3);else if(r<.55)add('busch',xx,zz,.8+rnd()*.8);
      }else if(rnd()<.2)add('busch',xx,zz,.6+rnd()*.6);
    }
  }
  for(let k=0;k<4000&&L.busch.length<CAP.busch;k++){
    const x=(rnd()*2-1)*(HX-6),z=(rnd()*2-1)*(HZ-6),w=wald(x,z);
    if(wegD(x,z)<2.6)continue;if(zone(x,z)&&rnd()>.1)continue;
    if(w<.04&&rnd()>.22*KV.busch)continue;add('busch',x,z,.7+rnd()*.9);
  }
  for(let k=0;k<4000&&L.stein.length<CAP.stein;k++){
    const x=(rnd()*2-1)*(HX-6),z=(rnd()*2-1)*(HZ-6);if(wegD(x,z)<2.4||(zone(x,z)&&rnd()>.08))continue;
    const h=H(x,z);if(rnd()>(.15+Math.min(.6,h*.07))*KV.stein)continue;add('stein',x,z,.5+rnd()*rnd()*2.6+(h>5?.6:0));
  }
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),ax=new THREE.Vector3(0,1,0),cl=new THREE.Color();
  for(const t in L){
    const a=L[t];for(let i=a.length-1;i>0;i--){const j=(rnd()*(i+1))|0,tmp=a[i];a[i]=a[j];a[j]=tmp;}   // mischen -> Ausdünnen je Stufe gleichmäßig
    const n=a.length,tree=t==='laub'||t==='pinie'||t==='zypresse'||t==='olive',M=new Float32Array(16*Math.max(1,n)),C=new Float32Array(3*Math.max(1,n));
    const X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),V=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const e=a[i],y=tree?e[2]*(.92+rnd()*.2):e[2];
      q.setFromAxisAngle(ax,e[3]);sc.set(e[2]*(t==='zypresse'?.9:1),y,e[2]*(t==='zypresse'?.9:1));ps.set(e[0],HA(e[0],e[1])-.15,e[1]);
      m4.compose(ps,q,sc);for(let k=0;k<16;k++)M[i*16+k]=m4.elements[k];
      const v=.82+rnd()*.3,wm=rnd()*rnd();C[i*3]=v*(1+wm*.22);C[i*3+1]=v*(.96+rnd()*.06);C[i*3+2]=v*(.92-wm*.2+rnd()*.1);
      X[i]=e[0];Y[i]=ps.y;Z[i]=e[1];V[i]=(rnd()*3)|0;   // Formvariante: fest je Baum
    }
    if(t==='stein'){
      const im=new THREE.InstancedMesh(VEGGEO[t],matVeg,Math.max(1,n));
      for(let i=0;i<n;i++){m4.fromArray(M,i*16);im.setMatrixAt(i,m4);cl.setRGB(C[i*3],C[i*3+1],C[i*3+2]);im.setColorAt(i,cl);}
      im.frustumCulled=false;scene.add(im);VEG[t]={m:im,n,f:'stein'};continue;
    }
    const mk=(geo,cap,fern)=>{const im=new THREE.InstancedMesh(geo,fern?matFern:matLaub,Math.max(1,cap));im.customDepthMaterial=fern?matFernTiefe:matLaubTiefe;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.setColorAt(0,cl.setRGB(1,1,1));im.instanceColor.setUsage(THREE.DynamicDrawUsage);im.count=0;im.frustumCulled=false;scene.add(im);return im;};
    const cap=Math.min(n,t==='busch'?260:200);
    LODV.push({t,n,M,C,X,Y,Z,V,st:new Uint8Array(n),far:mk(VEGGEO[t],n,1),near:NEARGEO[t].map(g=>mk(g,cap)),sch:SONNE_AN&&n?schattenKarten(VEGGEO[t],M,n):null,st2:SONNE_AN&&n&&t!=='busch'?(m=>{m.userData.sonne=0;scene.add(m);return nurSchatten(m);})(stammKarten(VEGGEO[t],M,n,.2)):null,act:n,busch:t==='busch',cap,cv:[0,0,0]});
  }
})();
/* Fern-/Nahstufe: Zuordnung je Baum alle ~0,5 s (Hysterese 22 %); nur bei Änderung werden die Instanzpuffer neu beschrieben; keine Zuweisungen */
let lodR=0;
function lodUpdate(force){
  const R=lodR,R2=R*R,Rl=R*1.22,L2=Rl*Rl,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  for(let s=0;s<LODV.length;s++){
    const sp=LODV[s],n=sp.n,st=sp.st,V=sp.V,cv=sp.cv,cap=sp.cap;let ch=force;
    cv[0]=cv[1]=cv[2]=0;
    for(let i=0;i<n;i++){
      let nr=0;
      if(R>0&&i<sp.act){const dx=sp.X[i]-cx,dy=sp.Y[i]-cy,dz=sp.Z[i]-cz,d2=dx*dx+dy*dy+dz*dz;nr=st[i]?(d2<L2?1:0):(d2<R2?1:0);
        if(nr){if(cv[V[i]]>=cap)nr=0;else cv[V[i]]++;}}
      if(nr!==st[i]){st[i]=nr;ch=true;}
    }
    if(!ch)continue;
    cv[0]=cv[1]=cv[2]=0;let kf=0;if(force)for(const m of[sp.sch,sp.st2])if(m)m.instanceMatrix.needsUpdate=true;
    const fm=sp.far.instanceMatrix.array,fc=sp.far.instanceColor.array,M=sp.M,C=sp.C;
    for(let i=0;i<sp.act;i++){
      let dm,dc,k;
      if(st[i]){const v=V[i],im=sp.near[v];k=cv[v]++;dm=im.instanceMatrix.array;dc=im.instanceColor.array;}
      else{k=kf++;dm=fm;dc=fc;}
      const o=i*16,p=k*16;for(let j=0;j<16;j++)dm[p+j]=M[o+j];
      dc[k*3]=C[i*3];dc[k*3+1]=C[i*3+1];dc[k*3+2]=C[i*3+2];
    }
    sp.far.count=kf;sp.far.instanceMatrix.needsUpdate=true;sp.far.instanceColor.needsUpdate=true;
    for(let v=0;v<3;v++){const im=sp.near[v];im.count=cv[v];im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}
  }
}
function vegInfo(){   // Dreiecke je Art/Stufe und aktuelle Instanzzahlen
  const o={},tr=g=>g.attributes.position.count/3;
  for(const sp of LODV){let nn=0;for(let v=0;v<3;v++)nn+=sp.near[v].count;
    o[sp.t]={fern:tr(VEGGEO[sp.t]),nah:sp.near.map(m=>tr(m.geometry)),aktiv:sp.act,instFern:sp.far.count,instNah:nn,gesamt:sp.n};}
  o.stein={tris:tr(VEGGEO.stein),n:VEG.stein.m.count};
  return o;
}

/* ---- Feste Umgebungsteile (30.10.): Felsen, Gehöft oder Rundhäuser, Zäune, Mauern, Heu. Teile aus figuren/umgebung.json (ein Fetch), je Teil ein InstancedMesh mit Vertexfarben.
   Platzierung je Gefecht deterministisch (Saat aus dem Gefecht). Hindernisse sind Kreise (x,z,r), aus denen Soldaten herausgeschoben werden; Gras und Bäume weichen den Gebäuden. Die Balliste wird nicht verteilt, sondern von den Geschützeinheiten gezeichnet (baueGeschuetze). ---- */
const UMW={},UMCAP={fels_gross:10,fels_mittel:24,fels_klein:48,fels_platte:12,haus_mittelmeer:10,rundhaus_kelt:12,flechtzaun:24,steinmauer:12,heuhaufen:8,balliste:24};
let UMD=null,UMFETCH=false;
const HIND=[],HIW=Math.ceil(2*HX/8)+2,HIH=Math.ceil(2*HZ/8)+2,HGR=new Array(HIW*HIH).fill(null);   // Hindernisliste und 8-m-Raster
let HN=0,_hx=0,_hz=0;
const HC=[];   // Hindernisgruppen (sich berührende Kreise zu einem Umgehungskreis x,z,r zusammengefasst) für die Umgehung der Einheitsanker
const SPL0=SPL.slice(),UMTREE=[];   // Bodenkarte ohne Gehöft · versteckte Bäume/Büsche/Steine (zum Zurückholen)
async function umgebungLaden(){
  await FOTO.laden();
  if(UMD!==null||UMFETCH)return;UMFETCH=true;
  try{const r=await holFest(AS+'figuren/umgebung.json');if(!r.ok)throw new Error('HTTP '+r.status);UMD=await r.json();}
  catch(e){UMD=false;console.warn('Umgebungsteile nicht geladen',e);return;}
  const mat=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}),'stein2',.5,1.5);
  const matBau=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,metalness:0}),'stein3',.8,.85);
  const MOOSK=GKL==='schnee'?[.72,.76,.82]:GKL==='steppe'?[.3,.25,.12]:GKL==='wueste'?[.5,.4,.22]:null;
  for(const name in UMD.teile){
    const t=UMD.teile[name],n=t.pos.length/3,C=new Float32Array(n*3);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let k=0;k<n;k++){
      for(let c=0;c<3;c++)C[k*3+c]=Math.pow(t.col[k*3+c]/255,2.2);
      if(MOOSK&&name.startsWith('fels')&&t.col[k*3+1]>t.col[k*3]*1.08){const q=MOOSK;C[k*3]=q[0];C[k*3+1]=q[1];C[k*3+2]=q[2];}else if(GKL==='wueste'&&name.startsWith('fels')){const q=(C[k*3]+C[k*3+1]+C[k*3+2])/3;C[k*3]=q*1.75;C[k*3+1]=q*1.22;C[k*3+2]=q*.72;}   // Moos -> Klima (Schnee, trockener Boden)
      const x=t.pos[k*3],z=t.pos[k*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;
    }
    let g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(t.pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(t.nrm),3));
    g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(t.idx),1));
    const fels=name.startsWith('fels');
    if(fels)g=felsFeiner(g,name==='fels_gross'?2:1,name.length*7.3);
    const im=new THREE.InstancedMesh(g,fels?mat:matBau,UMCAP[name]||8);im.frustumCulled=false;im.count=0;im.castShadow=true;im.receiveShadow=true;scene.add(im);
    UMW[name]={m:im,n:0,r:t.r,cx:(x0+x1)/2,cz:(z0+z1)/2};
  }
}
function felsFeiner(g0,teilen,saat){   // Dreiecke vierteln, Punkte leicht rau versetzen, Normalen weich (nur Darstellung; Hindernisradius bleibt)
  const s=g0.toNonIndexed();let p=Array.from(s.attributes.position.array),c=Array.from(s.attributes.color.array);g0.dispose();s.dispose();
  for(let t=0;t<teilen;t++){const P=[],C=[];
    for(let f=0;f<p.length;f+=9){const v=[0,1,2].map(k=>[p.slice(f+k*3,f+k*3+3),c.slice(f+k*3,f+k*3+3)]),m=(a,b)=>[a[0].map((x,i)=>(x+b[0][i])/2),a[1].map((x,i)=>(x+b[1][i])/2)];
      const ab=m(v[0],v[1]),bc=m(v[1],v[2]),ca=m(v[2],v[0]);
      for(const q of[v[0],ab,ca,ab,v[1],bc,ca,bc,v[2],ab,bc,ca]){P.push(...q[0]);C.push(...q[1]);}}
    p=P;c=C;}
  for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],k=1+(vn(x*2.7+y*1.9,z*2.7-y*1.3)-.5)*.2;p[i]=x*k;p[i+2]=z*k;if(y>.05)p[i+1]=y*(1+(k-1)*.7);}
  // Bruchkanten und Schichtung (24.12.): Kappen an schrägen Ebenen, darunter waagrechte Bänke; so wird aus dem runden Kiesel gewachsener Fels
  let hm=.01,rm=.01;for(let i=0;i<p.length;i+=3){hm=Math.max(hm,p[i+1]);rm=Math.max(rm,Math.hypot(p[i],p[i+2]));}
  const EB=[];for(let k=0;k<7;k++){const w=saat+k*2.4,t=.15+.75*((k*.618+saat)%1);EB.push([Math.cos(w)*Math.cos(t),Math.sin(t),Math.sin(w)*Math.cos(t),.60+.22*((k*.37+saat*.13)%1)]);}
  for(let i=0;i<p.length;i+=3){let x=p[i]/rm,y=p[i+1]/hm,z=p[i+2]/rm;for(const e of EB){const d=x*e[0]+y*e[1]+z*e[2]-e[3];if(d>0){x-=e[0]*d*.82;y-=e[1]*d*.82;z-=e[2]*d*.82;}}
    const b=y*5.2+.5*vn(x*2.1+saat,z*2.1),q=1-.10*sst(.62,.96,b-Math.floor(b)),f=.62+.3*vn(p[i]*3.1+p[i+1]*2,p[i+2]*3.1)-.16*(1-q)*10;x*=q;z*=q;p[i]=x*rm;p[i+1]=y*hm;p[i+2]=z*rm;const w=Math.max(.2,f)*.52,mo=sst(.55,.9,vn(x*2.6+saat*3,z*2.6+y))*sst(.25,.8,y)*.55;c[i]=c[i]*w*(1-mo*.35);c[i+1]=c[i+1]*w*(.96+mo*.06);c[i+2]=c[i+2]*w*(.86-mo*.42);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
  weich(g.attributes.position.array,g.attributes.normal.array,.38);return g;
}
const _um4=new THREE.Matrix4(),_umq=new THREE.Quaternion(),_ume=new THREE.Euler(),_ump=new THREE.Vector3(),_ums=new THREE.Vector3();
function umPut(name,x,y,z,rot,sc,tx,tz){   // Teil setzen (Ort, Höhe, Drehung um y, Größe, leichte Neigung) -> laufende Nummer oder -1
  const w=UMW[name];if(!w||w.n>=w.m.instanceMatrix.count||WA&&wandD(z,x)>-12)return -1;
  _ume.set(tx||0,rot,tz||0,'YXZ');_umq.setFromEuler(_ume);_ump.set(x,y,z);_ums.set(sc,sc,sc);_um4.compose(_ump,_umq,_ums);
  w.m.setMatrixAt(w.n,_um4);w.m.instanceMatrix.needsUpdate=true;return w.n++;
}
function hoeheMin(x,z,r){let m=1e9;for(let k=0;k<6;k++){const a=k*1.0472,rr=k?r:0,h=H(x+Math.cos(a)*rr,z+Math.sin(a)*rr);if(h<m)m=h;}return m;}
function hoeheSpanne(x,z,r){let a=1e9,b=-1e9;for(let k=0;k<9;k++){const an=k*.7854,rr=k?r:0,h=H(x+Math.cos(an)*rr,z+Math.sin(an)*rr);if(h<a)a=h;if(h>b)b=h;}return b-a;}
function umHide(x,z,r,pred){   // Bäume, Büsche und Steine im Kreis (oder nach Bedingung pred(x,z)) ausblenden (Matrix auf Größe 0; Original merken)
  const r2=r*r;
  const arr=(M,n,X,Z)=>{for(let i=0;i<n;i++){const px=X?X[i]:M[i*16+12],pz=Z?Z[i]:M[i*16+14],dx=px-x,dz=pz-z;
    if((pred?pred(px,pz):dx*dx+dz*dz<r2)&&M[i*16+5]!==0){UMTREE.push({a:M,o:i*16,v:Float32Array.from(M.subarray(i*16,i*16+16))});for(const e of[0,1,2,4,5,6,8,9,10])M[i*16+e]=0;}}};
  for(const sp of LODV)arr(sp.M,sp.n,sp.X,sp.Z);
  const st=VEG.stein;if(st){arr(st.m.instanceMatrix.array,st.n);st.m.instanceMatrix.needsUpdate=true;}
}
function umPaint(x,z,r){   // Bodenkarte: Erde statt Gras im Kreis (Gras und Waldboden aus)
  const i0=Math.max(0,Math.floor((x-r+HX)/(2*HX)*SPX)),i1=Math.min(SPX-1,Math.ceil((x+r+HX)/(2*HX)*SPX)),j0=Math.max(0,Math.floor((z-r+HZ)/(2*HZ)*SPZ)),j1=Math.min(SPZ-1,Math.ceil((z+r+HZ)/(2*HZ)*SPZ));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const px=-HX+(i+.5)/SPX*2*HX,pz=-HZ+(j+.5)/SPZ*2*HZ,d=Math.hypot(px-x,pz-z);if(d>=r)continue;
    const k=1-sst(r*.55,r,d),o=(j*SPX+i)*4;SPL[o]=Math.max(SPL[o],Math.round(255*k));SPL[o+1]=Math.round(SPL[o+1]*(1-k));SPL[o+2]=Math.round(SPL[o+2]*(1-k));
  }
}
function hindAdd(x,z,r,k,o){if(WA&&wandD(z,x)>-14)return;HIND.push({x,z,r,k,o});}
function hindGridBauen(){   // Raster der Hindernisse (ausgedünnte Felsen zählen nicht mit)
  HGR.fill(null);HN=0;HC.length=0;const act=[];
  for(const h of HIND){
    if(h.k){const w=UMW[h.k];if(w&&h.o>=w.m.count)continue;}
    act.push(h);
    const ex=h.r+2.7,i0=Math.max(0,Math.floor((h.x-ex+HX)/8)),i1=Math.min(HIW-1,Math.floor((h.x+ex+HX)/8)),j0=Math.max(0,Math.floor((h.z-ex+HZ)/8)),j1=Math.min(HIH-1,Math.floor((h.z+ex+HZ)/8));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){let L=HGR[j*HIW+i];if(!L)L=HGR[j*HIW+i]=[];L.push(h.x,h.z,h.r);}
    HN++;
  }
  // Gruppen: Kreise, die sich bis auf 6 m nähern, bilden ein Hindernis (Gehöft mit Mauern und Zäunen); Umgehungskreis = umschließender Kreis
  for(let i=act.length-1;i>=0;i--)if(act[i].allein)act.splice(i,1);   // Häuser am Torweg: jeder Mann weicht aus, aber die Einheit macht keinen Bogen um die ganze Zeile
  const g=act.map((h,i)=>i),fi=i=>{while(g[i]!==i){g[i]=g[g[i]];i=g[i];}return i;};
  for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const a=act[i],b=act[j];if(Math.hypot(a.x-b.x,a.z-b.z)<a.r+b.r+6)g[fi(i)]=fi(j);}
  const grp={};act.forEach((h,i)=>{(grp[fi(i)]||(grp[fi(i)]=[])).push(h);});
  for(const k in grp){const L=grp[k];let cx=0,cz=0;for(const h of L){cx+=h.x;cz+=h.z;}cx/=L.length;cz/=L.length;let rr=0;
    for(let it=0;it<2;it++){rr=0;for(const h of L)rr=Math.max(rr,Math.hypot(h.x-cx,h.z-cz)+h.r);}
    HC.push(cx,cz,rr);}
  HS.length=0;for(const h of HIND)if(h.r>=2&&!/fels|zaun|mauer|heu/.test(h.k||'')&&(!h.k||!UMW[h.k]||h.o<UMW[h.k].m.count))HS.push(h.x,h.z,h.r*.85,4);
}
function hindPush(x,z,pad){   // Punkt aus Hindernissen schieben -> _hx,_hz
  _hx=x;_hz=z;if(!HN)return false;
  const i=Math.floor((x+HX)*.125),j=Math.floor((z+HZ)*.125);if(i<0||j<0||i>=HIW||j>=HIH)return false;
  const L=HGR[j*HIW+i];if(!L)return false;let moved=false;
  for(let k=0;k<L.length;k+=3){const dx=_hx-L[k],dz=_hz-L[k+1],rr=L[k+2]+pad,d2=dx*dx+dz*dz;
    if(d2<rr*rr){const d=Math.sqrt(d2)||1e-3;_hx=L[k]+dx/d*rr;_hz=L[k+1]+dz/d*rr;moved=true;}}
  return moved;
}
/* Streugut (23.12.): Steine, niedrige Sträucher und hohe Horste über das Feld, je Art ein InstancedMesh ohne Schattenwurf; reine Zierde, kein Hindernis */
const KRAM=(function(){
  const rn=mulberry(911),col=(P,c,k)=>{const x=new THREE.Color(c).convertSRGBToLinear();P.push(x.r*k,x.g*k,x.b*k);};
  const netz=(teile,flach)=>{const P=[],N=[],C=[];for(const[g0,farbe,dunkel]of teile){const g=g0.index?g0.toNonIndexed():g0;g.computeVertexNormals();const a=g.attributes.position.array,n=g.attributes.normal.array;let lo=1e9,hi=-1e9;for(let i=1;i<a.length;i+=3){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i]);}
      for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);if(flach)N.push(n[i],n[i+1],n[i+2]);else N.push(n[i]*.5,.8,n[i+2]*.5);col(C,farbe,dunkel+(1-dunkel)*(a[i+1]-lo)/Math.max(.01,hi-lo));}g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
  const brocken=(r,x,y,z,sy)=>{const g=new THREE.IcosahedronGeometry(r,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),k=.7+.6*hash2(Math.round(vx*97+vz*13),Math.round(vy*89+x*7));p.setXYZ(i,vx*k+x,vy*k*sy+y,vz*k+z);}return g;};
  const blaetter=(n,r,h_,br)=>{const P=[];for(let i=0;i<n;i++){const a=rn()*TAU,d=rn()*r,x=Math.cos(a)*d,z=Math.sin(a)*d,hh=h_*(.55+rn()*.6),nx=Math.cos(a)*hh*.45,nz=Math.sin(a)*hh*.45,q=rn()*TAU,bx=Math.cos(q)*br,bz=Math.sin(q)*br;
      P.push(x-bx,0,z-bz,x+bx,0,z+bz,x+nx,hh,z+nz,x+bx,0,z+bz,x-bx,0,z-bz,x+nx,hh,z+nz);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;};
  const laubball=(n,r,x,y,z,bl)=>{const P=[];for(let i=0;i<n;i++){const a=rn()*TAU,h=rn()*1.6-.6,w=Math.sqrt(Math.max(0,1-h*h*.8)),d=r*(.6+rn()*.5),px=x+Math.cos(a)*w*d,py=Math.max(.02,y+h*d*.8),pz=z+Math.sin(a)*w*d,q=rn()*TAU,k=rn()*TAU,l=bl*(.7+rn()*.7),ux=Math.cos(q)*l,uz=Math.sin(q)*l,vx=Math.cos(k)*l*.6,vy=l*(.3+rn()*.8),vz=Math.sin(k)*l*.6,
      A=[px-ux,py,pz-uz],B=[px+ux,py,pz+uz],D=[px+vx,py+vy,pz+vz];P.push(...A,...B,...D,...B,...A,...D);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;};
  const sand=GKL==='wueste'||GKL==='steppe',schnee=GKL==='schnee',stein=schnee?0x8e949c:sand?0x8c7758:0x6c685c,laub=schnee?0x8a8f86:sand?0x8a7a44:0x55602e,halmF=schnee?0xb9b7a6:sand?0xc2a662:0xa49352;
  // 24.12.: Kräuter und Halme als Blattkarten aus dem Atlas, Steine aus Schnittebenen mit Felstextur (vorher spitze Dreiecke und glatte Klötze)
  const karten=(L,hell)=>{const P=[],N=[],C=[],UV=[];for(const[t,a,w,h,x,z,ne]of L){const c=Math.cos(a),sn=Math.sin(a),e=[[-.5,0,0,1],[.5,0,1,1],[-.5,1,0,0],[.5,1,1,0]].map(([u,y,tu,tv])=>[u*w*c+x-sn*y*ne,y*h,u*w*sn+z+c*y*ne,kUV(t,tu,tv),y]);for(const k of[0,1,2,1,3,2]){const q=e[k],l=(.50+.50*q[4])*hell;P.push(q[0],q[1],q[2]);N.push(-sn*ne*.6,.9,c*ne*.6);C.push(l,l,l);UV.push(q[3][0],q[3][1]);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));return g;};
  const busch=[],horst=[];for(let k=0;k<7;k++){const a=k*.9+rn()*.4,d=k<3?0:.26;busch.push([5,a,.95+rn()*.3,.62+rn()*.26,Math.cos(a*1.7)*d,Math.sin(a*1.7)*d,(rn()-.5)*.35]);}for(let k=0;k<5;k++){const a=k*1.26+rn()*.4;horst.push([8,a,.62+rn()*.3,.55+rn()*.32,Math.cos(a)*.08,Math.sin(a)*.08,.10+rn()*.22]);}
  const steine=()=>{const P=[],N=[],C=[];for(const[r,x,y,z,sy]of[[.36,0,.08,0,.62],[.19,.50,.03,.16,.66],[.12,-.33,.02,.36,.7],[.09,.22,.02,-.40,.7]]){const E=[];for(let k=0;k<13;k++){const a=rn()*TAU,e=-.2+rn()*1.2;E.push([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),.62+rn()*.34]);}
      const g=new THREE.IcosahedronGeometry(1,r>.3?3:r>.15?2:1),q=g.attributes.position,o=P.length;for(let i=0;i<q.count;i++){const v=[q.getX(i),q.getY(i),q.getZ(i)];let d=1.15;for(const e of E){const k=v[0]*e[0]+v[1]*e[1]+v[2]*e[2];if(k>.05)d=Math.min(d,e[3]/k);}d*=1+.13*(vn(v[0]*2.6+x*9,v[2]*2.6+v[1]*2.1)-.5)+.06*(vn(v[0]*7+v[1]*5,v[2]*7+x)-.5);q.setXYZ(i,v[0]*d*r+x,v[1]*d*r*sy+y,v[2]*d*r+z);}
      g.computeVertexNormals();const a=Array.from(q.array),n=Array.from(g.attributes.normal.array);weich(a.map(v=>v*8),n,.62);for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);N.push(n[i],n[i+1],n[i+2]);col(C,stein,.40+.34*sst(-.02,r*.7,a[i+1])+.14*vn(a[i]*9,a[i+2]*9));}g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
  const km=new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,alphaTest:.45,side:THREE.DoubleSide});km.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.split('gl_FrontFacing').join('true');};km.customProgramCacheKey=()=>'kram1';GMATS.push(km);
  const mk=(geo,max,mat)=>{const m=new THREE.InstancedMesh(geo,mat,max);m.frustumCulled=false;m.count=0;m.receiveShadow=true;scene.add(m);return{m,max,n:0};};
  return[mk(steine(),300,steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}),'stein2',.5,1.5)),mk(karten(busch,sand?.95:.80),360,km),mk(karten(horst,sand?.85:GKL==='mittelmeer'?.60:.46),1000,km)];
})();
function kramStreuen(g){
  let sd=31;const sk=String(g&&g.id||'')+'|'+((g&&g.einheiten||[]).length);for(let i=0;i<sk.length;i++)sd=(Math.imul(sd,31)+sk.charCodeAt(i))|0;
  const rn=mulberry(sd>>>0),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3();
  const frei=(x,z)=>wegD(x,z)>3.2&&!(FLU&&Math.abs(z-flussZ(x))<FLHW+3)&&!(LP&&LP.ks&&kuestS(x,z)>-12)&&!(WA&&wandD(z,x)>-7);
  for(let art=0;art<3;art++){const K=KRAM[art];K.n=0;
    for(let t=0;t<K.max*3&&K.n<K.max;t++){
      // in Gruppen: ein Keim, darum bis zu fünf Geschwister
      const cx=(rn()-.5)*330,cz=(rn()-.5)*250,m=1+(rn()*(art===2?7:4)|0),sp=art===2?3.5:2.6;
      for(let k=0;k<m&&K.n<K.max;k++){const x=cx+(rn()-.5)*sp*2,z=cz+(rn()-.5)*sp*2;if(!frei(x,z))continue;const q=(.55+rn()*rn()*1.1)*(k?.75:1);
        Q.setFromAxisAngle(Y,rn()*TAU);M.compose(V.set(x,H(x,z)-.04,z),Q,S.set(q,q*(.8+rn()*.4),q));K.m.setMatrixAt(K.n++,M);}}
    K.m.instanceMatrix.needsUpdate=true;}
}
/* ---- Feldlager (GEL.lager={seite,ring}): hinter der Aufstellung der Lagernden – nur Bild, keine Hindernisse, keine Regeln.
   Alles Feste in EINEM Netz (Zelte, Wall/Palisade, Karren), die Flammen in einem zweiten; der Rauch nutzt den vorhandenen Partikelring. ---- */
const LAGER={netz:null,feuer:null,pos:[],t:0};
function lagerBauen(g){
  for(const k of['netz','feuer'])if(LAGER[k]){scene.remove(LAGER[k]);LAGER[k].geometry.dispose();LAGER[k].material.dispose();LAGER[k]=null;}
  LAGER.pos.length=0;
  const L=GEL&&GEL.lager;if(!L)return;const seite=L.seite?1:0;if(WA&&seite===WA.seite)return;   // hinter dieser Seite steht schon die Stadt
  const s=seite?1:-1,zc=s*(FELD_Z-22),rn=mulberry(4177+(GSAAT|0));
  const E=(g&&g.einheiten||[]),ep=Math.max(0,...E.filter(e=>(e.s?1:0)===seite).map(e=>e.epoche|0));
  const P=[],N=[],C=[],FP=[],FC=[],v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],e1=new THREE.Vector3(),n=new THREE.Vector3();
  const lin3=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];};
  // lokale Koordinaten: x quer, d = Tiefe vom Feld weg; die Höhe folgt dem Boden
  const tri=(a,b,c,k)=>{v[0].set(...a);v[1].set(...b);v[2].set(...c);n.subVectors(v[2],v[1]).cross(e1.subVectors(v[0],v[1])).normalize();for(const q of v){P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);C.push(k[0],k[1],k[2]);}};
  const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);};
  const welt=(x,d,h,y0)=>[x,y0+h,zc+s*d];
  const haus=(x,d,dreh)=>{const y=H(x,zc+s*d),c=Math.cos(dreh),sn=Math.sin(dreh);return(lx,h,ld)=>welt(x+lx*c-ld*sn,d+lx*sn+ld*c,h,y);};
  const beid=(a,b,c,k)=>{tri(a,b,c,k);tri(a,c,b,k);};
  const viereck=(a,b,c,d,k)=>{beid(a,b,c,k);beid(a,c,d,k);};
  const kasten=(W,x0,x1,h0,h1,d0,d1,k)=>{viereck(W(x0,h0,d0),W(x1,h0,d0),W(x1,h1,d0),W(x0,h1,d0),k);viereck(W(x0,h0,d1),W(x1,h0,d1),W(x1,h1,d1),W(x0,h1,d1),k);viereck(W(x0,h0,d0),W(x0,h0,d1),W(x0,h1,d1),W(x0,h1,d0),k);viereck(W(x1,h0,d0),W(x1,h0,d1),W(x1,h1,d1),W(x1,h1,d0),k);viereck(W(x0,h1,d0),W(x1,h1,d0),W(x1,h1,d1),W(x0,h1,d1),k);};
  const tuch=ep===0?[0x8a6b47,0x7d5f3e,0x94744f]:ep<3?[0xc9bda0,0xb8a988,0xd3c8ac]:[0xd9d3c2,0xcfc8b4,0xe0dbcb],holz=lin3(0x68523a),dunkel=lin3(0x1e160f),erde=lin3(0x6e5a3c),erdeH=lin3(0x84704a);
  const wappen=lin3((OPT.farben||[0xb02a22,0x7a3fa0])[seite]);
  const stab=(A,B,r0,r1,k,n)=>{n=n||5;const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),q=b.clone().sub(a).normalize(),u=new THREE.Vector3(q.y,q.z,q.x).cross(q).normalize(),w=q.clone().cross(u),p=(c,r,i)=>{const g=i/n*TAU,x=Math.cos(g)*r,y=Math.sin(g)*r;return[c.x+u.x*x+w.x*y,c.y+u.y*x+w.y*y,c.z+u.z*x+w.z*y];};
    for(let i=0;i<n;i++){const s=k.map(v=>v*(.82+.3*((i*7)%n)/n));quad(p(a,r0,i),p(a,r0,i+1),p(b,r1,i+1),p(b,r1,i),s);if(r1>.03)tri(p(b,r1,i),p(b,r1,i+1),B,s);}};
  const seil=(A,B)=>stab(A,B,.018,.018,lin3(0x9a8a66),3);
  const bahn=(f,nu,nv,k)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const s=k.map(q=>q*((i%2?.90:1.02)+(rn()-.5)*.10)*(.80+.24*(j+1)/nv));viereck(f(i/nu,j/nv),f((i+1)/nu,j/nv),f((i+1)/nu,(j+1)/nv),f(i/nu,(j+1)/nv),s);}};   // Stoffbahnen mit Nähten, unten schmutziger
  const first=(x,d,b,l,h,k)=>{const W=haus(x,d,(rn()-.5)*.08),hw=h*.22;
    for(const q of[-1,1])bahn((u,v)=>{const sag=Math.sin(u*PI)*Math.sin(v*PI)*.13+Math.sin(u*PI)*.07*v;return W(q*b/2*(1-v)*(1-.10*Math.sin(v*PI)),hw+(h-hw)*v-sag,(u-.5)*l);},6,3,k),bahn((u,v)=>W(q*(b/2+.06*(1-v)),hw*v,(u-.5)*l),6,1,k.map(z=>z*.8));
    bahn((u,v)=>{const w=(u-.5)*b*(1-Math.max(0,v-.18)/.82);return W(w,h*v,l/2);},4,3,k.map(q=>q*.80));
    bahn((u,v)=>{const w0=(b/2)*(1-Math.max(0,v-.18)/.82),o=.24*b*(1-v)*(v<.8?1:0);return W(-o-u*(w0-o),h*v,-l/2-.04*Math.sin(u*PI));},3,3,k.map(q=>q*.84));bahn((u,v)=>{const w0=(b/2)*(1-Math.max(0,v-.18)/.82),o=.24*b*(1-v)*(v<.8?1:0);return W(o+u*(w0-o),h*v,-l/2-.04*Math.sin(u*PI));},3,3,k.map(q=>q*.84));
    beid(W(-.23*b,0,-l/2+.5),W(.23*b,0,-l/2+.5),W(0,h*.82,-l/2+.5),dunkel);stab(W(0,h+.02,-l/2-.35),W(0,h+.02,l/2+.25),.05,.05,holz);stab(W(0,0,-l/2-.1),W(0,h+.35,-l/2-.1),.055,.045,holz);
    for(const q of[-1,1])for(const u of[-.42,0,.42])seil(W(q*b*.49,hw,u*l),W(q*(b*.5+.95),.02,u*l*1.12));};
  const rund=(x,d,R,hw,h,k,band)=>{const W=haus(x,d,rn()*.6),N8=10;for(let i=0;i<N8;i++){const a=i/N8*TAU,b=(i+1)/N8*TAU,p=(w,r,y)=>W(Math.cos(w)*r,y,Math.sin(w)*r),kk=i%2&&band?wappen:k;
      viereck(p(a,R,0),p(b,R,0),p(b,R,hw),p(a,R,hw),kk);beid(p(a,R*1.12,hw),p(b,R*1.12,hw),W(0,h,0),kk.map(q=>q*.92));}
    kasten(W,-.05,.05,h-.1,h+.9,-.05,.05,holz);beid(W(0,h+.9,0),W(.9,h+.7,0),W(0,h+.5,0),wappen);beid(W(-.45,0,-R*1.02),W(.45,0,-R*1.02),W(0,hw+.2,-R*1.02),dunkel);};
  const karren=(x,d,dreh)=>{const W=haus(x,d,dreh),hz=lin3(0x6b4c2e);kasten(W,-1,1,.75,.95,-1.6,1.6,hz);for(const q of[-1,1]){kasten(W,q*.95-.06,q*.95+.06,.95,1.45,-1.6,1.6,holz);
      for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,p=w=>W(q*1.18,.65+Math.sin(w)*.65,-.3+Math.cos(w)*.65);beid(p(a),p(b),W(q*1.18,.65,-.3),i%2?dunkel:holz);}}
    kasten(W,-.08,.08,.7,.82,1.6,3.4,holz);if(rn()<.6)for(let i=0;i<4;i++)kasten(W,-.7+i%2*.75,-.05+i%2*.75,.95,1.55+rn()*.3,-1.3+(i>>1)*1.3,-.45+(i>>1)*1.3,lin3(0x9a855c));};
  const nass=(x,d)=>{const z=zc+s*d;return!!(FLU&&Math.abs(z-flussZ(x))<FLHW+3)||!!(LP&&LP.ks&&kuestS(x,z)>-8);};
  // Zelte in Reihen mit freier Lagergasse; hinten in der Mitte das Feldherrenzelt
  for(let rh=0;rh<3;rh++)for(let i=-6;i<=6;i++){if(!i||(rh===2&&Math.abs(i)<2))continue;const x=i*7.4,d=-7+rh*9.5;if(nass(x,d))continue;
    const k=lin3(tuch[(rn()*3)|0]);if((ep===1||ep===2)&&(i+rh*2)%3===0)rund(x,d,2.1,1.6,3.6,k,rh===1);else first(x,d,3.6,ep<3?4.4:4,ep<3?2.2:2.4,k);}
  if(!nass(0,14)){if(ep===0)first(0,14,7,8,4,lin3(0x8e3b2a));else if(ep<3)rund(0,14,4,2.4,5.6,lin3(0xd8ceb4),true);else first(0,14,6.5,7.5,3.8,lin3(0xe4dfd0));}
  for(const[x,d,w]of[[-52,12,.4],[-50,2,1.7],[51,10,-.5],[47,-4,1.2],[-16,17,1.5],[19,16,-1.4]])if(!nass(x,d))karren(x,d,w+(rn()-.5)*.3);
  // Umwehrung ringsum (v425): Graben, Erdwall mit Grassoden, Palisade aus Pfählen mit Querhölzern, vier Tore mit Türmen
  const wh=ep>=3?1.5:1.35,HK_=28;
  const strecke=(x0,d0,x1,d1)=>{const lg=Math.hypot(x1-x0,d1-d0),m=Math.ceil(lg/2.6),ux=(x1-x0)/lg,ud=(d1-d0)/lg,p=(t,q,h)=>{const x=x0+ux*t-ud*q,d=d0+ud*t+ux*q;return welt(x,d,h,H(x,zc+s*d)-.05);},dr=lin3(0x3d3020),gras=lin3(0x5d6236);
    const PR=[[-4.6,.02,erdeH],[-4.0,.42,erde],[-3.5,.40,erde],[-3.0,.05,dr],[-1.9,.05,dr],[-1.5,.30,erde],[-.75,wh,gras],[.9,wh+.05,erdeH],[2.4,.0,erde]];
    for(let i=0;i<m;i++){const a=i*lg/m,b=(i+1)*lg/m;if(nass(x0+ux*a,d0+ud*a)||nass(x0+ux*b,d0+ud*b))continue;
      for(let k=0;k<PR.length-1;k++){const c=PR[k][2].map(q=>q*(.86+rn()*.26)),w=(q,t2)=>q+Math.sin(t2*1.7+k)*.06;viereck(p(a,w(PR[k][0],a),PR[k][1]),p(b,w(PR[k][0],b),PR[k][1]),p(b,w(PR[k+1][0],b),PR[k+1][1]),p(a,w(PR[k+1][0],a),PR[k+1][1]),c);}
      for(const[e,g]of[[a,i===0],[b,i===m-1]])if(g){for(let k=5;k<PR.length-1;k++)beid(p(e,PR[k][0],0),p(e,PR[k][0],PR[k][1]),p(e,PR[k+1][0],PR[k+1][1]),erde);}
      if(ep<4)for(let t=a+.18;t<b;t+=ep===3?1.0:.305){const hh=(ep===3?.7:1.75)+rn()*.22,k=holz.map(q=>q*(.8+rn()*.6)),q=-.45+(rn()-.5)*.07,f=p(t+(rn()-.5)*.06,q,wh+hh+.28),A=p(t,q,wh-.35),B=p(t+(rn()-.5)*.04,q,wh+hh);stab(A,B,.155,.14,k,5);const n_=5;stab(B,f,.14,.012,lin3(0xa98a5e),4);}
      if(ep<3)for(const h of[.55,1.35])stab(p(a,-.22,wh+h),p(b,-.22,wh+h),.05,.05,holz,4);}};
  const turm=(x,d)=>{if(nass(x,d))return;const W=haus(x,d,0),b=1.35,hh=ep<3?5.2:4.4;for(const u of[-1,1])for(const v of[-1,1])stab(W(u*b,-.3,v*b),W(u*b*.88,hh+(ep<3?2.2:.95),v*b*.88),.15,.12,holz,6);
    for(const u of[-1,1]){stab(W(u*b,.4,-b),W(u*b*.92,hh-.4,b*.92),.06,.06,holz,4);stab(W(-b,.4,u*b),W(b*.92,hh-.4,u*b*.92),.06,.06,holz,4);}
    for(let k=-4;k<=4;k++)kasten(W,k*.33-.15,k*.33+.15,hh-.1,hh,-1.5,1.5,holz.map(q=>q*(1+rn()*.5)));for(const u of[-1,1])for(let k=0;k<7;k++){const z=-1.4+k*.46;kasten(W,u*1.42-.04,u*1.42+.04,hh,hh+1.0,z-.2,z+.2,holz.map(q=>q*(.9+rn()*.6)));kasten(W,z-.2,z+.2,hh,hh+1.0,u*1.42-.04,u*1.42+.04,holz.map(q=>q*(.9+rn()*.6)));}
    if(ep<3)for(const q of[-1,1])bahn((u,v)=>W(q*1.75*(1-v),hh+2.0+1.1*v-Math.sin(u*PI)*.06,(u-.5)*3.7),4,2,lin3(0x7a5636));for(const u of[-.25,.25])stab(W(u,0,1.9),W(u,hh,1.5),.045,.045,holz,4);for(let k=1;k<hh/.42;k++)stab(W(-.25,k*.42,1.9-.4*k*.42/hh),W(.25,k*.42,1.9-.4*k*.42/hh),.03,.03,holz,3);
    stab(W(0,hh+2.9,0),W(0,hh+5,0),.04,.03,holz,4);bahn((u,v)=>W(.05+u*1.3,hh+4.0+v*.85+Math.sin(u*5)*.06,Math.sin(u*4.2)*.18),4,1,wappen);};
  const T_=(x,d)=>[x,d];
  strecke(-58,-16,-14,-16);strecke(14,-16,58,-16);strecke(-58,1,-58,-16);strecke(-58,HK_,-58,9);strecke(58,-16,58,1);strecke(58,9,58,HK_);strecke(-4.5,HK_,-58,HK_);strecke(58,HK_,4.5,HK_);
  for(const[x,d]of[[-12.4,-16],[12.4,-16],[-57.6,-.8],[-57.6,10.8],[57.6,-.8],[57.6,10.8],[-6,HK_-.4],[6,HK_-.4]])turm(x,d);
  // Lagerleben: Speerpyramiden, Schildreihen, Brennholz, Fässer, Pferdeleine
  const bunt=[wappen.map(q=>q*.45+.03),lin3(0x6d5a3a),lin3(0x8a7448)];
  for(const[x,d]of[[-26,-12],[-40,-11.5],[27,-12],[41,-11.5],[-9,8],[10,7.5]]){if(nass(x,d))continue;const W=haus(x,d,rn()*3);for(let k=0;k<7;k++){const a=k/7*TAU;stab(W(Math.cos(a)*.55,0,Math.sin(a)*.55),W(-Math.cos(a)*.10,2.25,-Math.sin(a)*.10),.025,.022,lin3(0x8a6c44),3);}for(let k=0;k<4;k++){const a=k*1.6,cx=Math.cos(a)*.95,cz=Math.sin(a)*.95,N8=8;for(let i=0;i<N8;i++){const g=i/N8*TAU,g2=(i+1)/N8*TAU,q=w=>W(cx-Math.sin(a)*Math.cos(w)*.42,.44+Math.sin(w)*.42,cz+Math.cos(a)*Math.cos(w)*.42);beid(q(g),q(g2),W(cx*1.12,.44,cz*1.12),bunt[k%3]);}}}
  for(const[x,d]of[[-30,7.5],[33,7.3],[-46,17],[46,18]]){if(nass(x,d))continue;const W=haus(x,d,rn()*.5);for(let r2=0;r2<4;r2++)for(let k=0;k<6-r2;k++)stab(W(-.8,.14+r2*.24,(k-(5-r2)/2)*.29),W(.8,.14+r2*.24,(k-(5-r2)/2)*.29),.13,.13,lin3(k%3?0x74532f:0x8a6540),6);}
  for(const[x,d]of[[-22,22],[-20.8,22.4],[-21.5,23.3],[22,22],[23.2,22.6],[4.6,17.5],[-5,17.8]]){if(nass(x,d))continue;const W=haus(x,d,0);stab(W(0,0,0),W(0,.45,0),.31,.38,lin3(0x7d5a36),9);stab(W(0,.45,0),W(0,.92,0),.38,.31,lin3(0x86623c),9);}
  // Feuer mit Steinkranz
  for(const[x,d]of[[-33,-2.3],[-18,7.2],[3,3],[25,-2.3],[40,7.2],[-3,-10]]){if(nass(x,d))continue;const y=H(x,zc+s*d),W=haus(x,d,rn()*TAU);
    for(let i=0;i<7;i++){const a=i/7*TAU,cx=Math.cos(a)*.7,cz=Math.sin(a)*.7;kasten(W,cx-.16,cx+.16,0,.22,cz-.16,cz+.16,lin3(0x77716a));}
    kasten(W,-.5,.5,.05,.2,-.09,.09,dunkel);kasten(W,-.09,.09,.08,.23,-.5,.5,dunkel);
    FP.push(x,y+.12,zc+s*d);
    LAGER.pos.push(x,y+1.4,zc+s*d);}
  const netz=(pos,nor,col,mat)=>{const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(nor)gg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(gg,mat);scene.add(m);return m;};
  LAGER.netz=netz(P,N,C,steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),'stein2',.45,1.4));LAGER.netz.castShadow=LAGER.netz.receiveShadow=true;
  if(FP.length){const q=new THREE.InstancedBufferGeometry(),iP=[],iA=[];q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));q.setIndex([0,1,2,0,2,3]);for(let k=0;k<FP.length;k+=3)for(let j=0;j<3;j++){const a=j*2.09+k;iP.push(FP[k]+Math.cos(a)*.16,FP[k+1],FP[k+2]+Math.sin(a)*.16);iA.push(rn(),.8+rn()*.5);}
    q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(iP),3));q.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(iA),2));q.instanceCount=iP.length/3;   // Lagerfeuer: züngelnde Flammen statt fester Kegel
    LAGER.feuer=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:UWT},
      vertexShader:'attribute vec3 iP;attribute vec2 iA;uniform float uT;varying vec2 vU;varying float vS;void main(){vU=vec2(position.x,position.y);vS=iA.x;vec4 m=viewMatrix*vec4(iP,1.);float h=1.55*iA.y*(.85+.15*sin(uT*8.+iA.x*50.));m.x+=position.x*1.25*iA.y;m.xyz+=(viewMatrix*vec4(0.,position.y*h,0.,0.)).xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform float uT;varying vec2 vU;varying float vS;float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float v=vU.y,n=n2(vec2(vU.x*4.+vS*23.,v*3.-uT*2.8-vS*9.))*.65+n2(vec2(vU.x*9.+vS*11.,v*6.-uT*5.))*.35,x=vU.x+(n-.5)*.5*v,f=(1.-abs(x)*2.6/(1.02-v*.78))*.95+(n-.5)*1.5*(.2+v)-v*.55;f*=smoothstep(0.,.1,v+.03);float a=smoothstep(.02,.4,f);vec3 c=mix(vec3(.62,.10,.015),vec3(1.,.40,.06),smoothstep(.05,.42,f));c=mix(c,vec3(1.,.80,.40),smoothstep(.45,1.,f));gl_FragColor=vec4(c*a,a*.7);}`}));LAGER.feuer.frustumCulled=false;LAGER.feuer.renderOrder=3;scene.add(LAGER.feuer);}
  // Boden festgetreten, Bäume und Büsche weichen
  umHide(0,0,0,(px,pz)=>Math.abs(px)<64&&(pz-zc)*s>-22&&(pz-zc)*s<46);for(let i=-6;i<=6;i++)for(let j=0;j<4;j++)umPaint(i*9,zc+s*(-9+j*10),7);
}
function lagerRauch(dt){
  if((LAGER.t-=dt)>0)return;LAGER.t=.55;
  for(let k=0;k<LAGER.pos.length;k+=3){const x=LAGER.pos[k],y=LAGER.pos[k+1],z=LAGER.pos[k+2];
    tlWolke(x+(Math.random()-.5)*.4,y,z+(Math.random()-.5)*.4,WIND.x*.3,1.6+Math.random()*.5,WIND.y*.3,3.5+Math.random()*1.5,1.1,.3,1);
    if(NACHT)for(let j=0;j<2;j++)tl(KLEIN,x+(Math.random()-.5)*.6,y-.7,z+(Math.random()-.5)*.6,(Math.random()-.5)*.5,1.6+Math.random()*2,(Math.random()-.5)*.5,.9+Math.random()*1.4,.055,.95,5,y-3);}
}
