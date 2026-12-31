/* ====================================================================================================
   Feldlager und Feldbefestigung: Bild und Grundrisse (31.12.). Regeln in 011b_feldwerk.js.
   Alles per Skript, je Bauteil ein Instanznetz (Holz/Erde und Stoff getrennt), Stoff mit der vorhandenen Webstruktur.
   Lager je Volk und Zeit: Marschlager (Rom), Wagenburg, Zeltlager mit Palisade, Jurtenlager, Schanze, Redoute mit Fleschen, ostasiatisches Lager.
   ==================================================================================================== */
const LAGER={pos:[],t:0};
function lagerTyp(g,seite){
  const E=(g&&g.einheiten||[]).filter(e=>(e.s?1:0)===seite),ep=Math.max(0,...E.map(e=>e.epoche|0));
  const z={};for(const e of E){const k=e.kultur||'';z[k]=(z[k]||0)+1;}const k=Object.keys(z).sort((a,b)=>z[b]-z[a])[0]||'',st=String(E[0]&&E[0].stamm||'').split(' ')[0];
  if(/chines|japan|korea|suedost/.test(k))return'asien';
  if(k==='steppe'||/^(hunnen|mongolen|skythen|tataren|rouran)$/.test(st))return ep>=4?'schanze':'jurten';
  if(ep>=4)return'redoute';if(ep===3)return'schanze';
  if(ep<=1&&/latein|roemisch|griechisch/.test(k)&&(ep===0?k!=='griechisch':true))return'castrum';
  if(/hussiten|boehmen/.test(st)||ep<=1&&/german|nordisch|slaw|kelt|britisch/.test(k)||ep===2&&k==='slawisch')return'wagenburg';
  return'palisade';
}
const LAGER_NAME={castrum:'Marschlager',wagenburg:'Wagenburg',palisade:'Feldlager',jurten:'Jurtenlager',schanze:'Schanzlager',redoute:'Redoute und Fleschen',asien:'Heerlager'};
/* Bauteile: 011f_lager_teile.js, Erdwerke, Wege und Lagerleben: 011g_erdwerk.js */
/* ---- Instanzen, Flammen, Tore ---- */
function fwBild(W){
  let TE=null,meshes=[],INST=[],DEKO=[],mF=null,mT=null,flamme=null,dreckig=true,uhr=0,tor=[],zustand=new Map(),wolke=0,feuerNeu=true;
  let netzNeu=false;
  /* gebrochen: Holz liegt als Trümmer am Boden (Variante _s3), Wagen kippt um */
  function gefallen(s,e){if(e.fest)return;if(s.t==='wagen')e.m0.copy(e.mw||(e.mw=e.m0.clone())).multiply(_m.makeTranslation(0,.1,.3)).multiply(_m2.makeRotationX(1.25));e.m.copy(e.m0);if(e.c.r>.6)e.c.setScalar(.75);}
  const M4=()=>new THREE.Matrix4(),_q=new THREE.Quaternion(),_y=new THREE.Vector3(0,1,0),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_m=M4(),_m2=M4();
  const FEST=[];   // Lagerfeuer: x, y, z
  const ERD=erdwerk(W);let erdNeu=false;
  function material(){
    mF=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}),'fwholz',.55,1.2);
    mT=steinDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),'fwtuch',.45,.5);
    const alt=mT.onBeforeCompile;mT.onBeforeCompile=sh=>{alt(sh);sh.uniforms.uGW=F2.GEW;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uGW;').replace('diffuseColor.rgb*=(1.0+dt','float gw=texture2D(uGW,vec2(vTP.x+vTP.z,vTP.y+vTP.z*.5)*1.6).r;if(gw<.02)gw=.5;diffuseColor.rgb*=1.0+(gw-.5)*.5;diffuseColor.rgb*=(1.0+dt');};
  }
  /* Instanz an (x,z), gedreht um ry; Rückgabe: Eintrag */
  function setze(k,x,z,ry,sc=1,farbe,y){const m=M4().compose(_v.set(x,y!=null?y:H(x,z)-.04,z),_q.setFromAxisAngle(_y,ry),_s.set(sc,sc,sc)),e={k,m,m0:m.clone(),c:new THREE.Color(1,1,1),m3:[],x,z};if(farbe!=null)e.c.set(farbe).convertSRGBToLinear();INST.push(e);return e;}
  function strecke(s){   // Module längs einer Strecke, dem Gelände nach geneigt
    const L=[],nx=-s.uz,nz=s.ux;
    if(s.t==='tor'){for(const[x,z,ux,uz]of[[s.ax,s.az,s.ux,s.uz],[s.bx,s.bz,-s.ux,-s.uz]]){const e=setze('tor',x,z,Math.atan2(-uz,ux),1);const q=s.lg/2/3.9;e.tor={x,z,ry:Math.atan2(-uz,ux),q,dreh:(-uz*-nz+ux*0)>=0?1:-1,auf:0,s,aus:[nx,nz],u:[ux,uz]};e.tor.dreh=(uz*nx-ux*nz)>0?-1:1;torBild(e);L.push(e);tor.push(e);}for(const e of L)e.k0=e.k;s.inst=L;stufeBild(s);return;}
    const n=Math.max(1,Math.round(s.lg/4)),l=s.lg/n;
    for(let i=0;i<n;i++){const x0=s.ax+s.ux*l*i,z0=s.az+s.uz*l*i,x1=x0+s.ux*l,z1=z0+s.uz*l,y0=H(x0,z0),y1=H(x1,z1);if(W.nass((x0+x1)/2,(z0+z1)/2))continue;
      const k=fwVariante(s,i),e=setze(k,(x0+x1)/2,(z0+z1)/2,0);
      e.m.set((x1-x0)/4,0,nx,(x0+x1)/2, (y1-y0)/4,1,0,(y0+y1)/2-.05, (z1-z0)/4,0,nz,(z0+z1)/2, 0,0,0,1);e.m0.copy(e.m);L.push(e);}
    for(const e of L)e.k0=e.k;s.inst=L;stufeBild(s);}
  function stufeBild(s){const n=s.stufe|0;for(const e of s.inst||[])e.k=n&&TE[e.k0+'_s'+Math.min(3,n)]?e.k0+'_s'+Math.min(3,n):e.k0;}
  function torBild(e){const t=e.tor,y=H(t.x,t.z)-.04;e.m.compose(_v.set(t.x,y,t.z),_q.setFromAxisAngle(_y,t.ry+t.dreh*t.auf*1.5),_s.set(t.q,1,1));if(t.s.tot)e.m.multiply(_m.makeRotationX(t.dreh*1.45));e.m0.copy(e.m);}
  function netze(){
    for(const m of meshes){scene.remove(m);m.dispose&&m.dispose();}meshes=[];
    const n={};for(const e of INST)n[e.k]=(n[e.k]||0)+1;const R={};
    for(const k in n){const t=TE[k];if(!t)continue;R[k]={i:0,L:[]};for(const[g,mat]of[[t.F,mF],[t.T,mT]]){if(!g)continue;const m=new THREE.InstancedMesh(g,mat,n[k]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);meshes.push(m);R[k].L.push(m);}}
    for(const e of INST){const r=R[e.k];if(!r)continue;const i=r.i++;e.m3=r.L.map(m=>[m,i]);schreibe(e);}
    ERD.bauen();erdNeu=false;dreckig=false;}
  function schreibe(e){for(const[m,i]of e.m3){m.setMatrixAt(i,e.m);m.setColorAt(i,e.c);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}}
  function flammen(){
    const MAX=110,q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));q.setIndex([0,1,2,0,2,3]);
    q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3).setUsage(THREE.DynamicDrawUsage));q.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2).setUsage(THREE.DynamicDrawUsage));q.instanceCount=0;
    flamme=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:UWT},
      vertexShader:'attribute vec3 iP;attribute vec2 iA;uniform float uT;varying vec2 vU;varying float vS;void main(){vU=vec2(position.x,position.y);vS=iA.x;vec4 m=viewMatrix*vec4(iP,1.);float h=1.55*iA.y*(.85+.15*sin(uT*8.+iA.x*50.));m.x+=position.x*1.25*iA.y;m.xyz+=(viewMatrix*vec4(0.,position.y*h,0.,0.)).xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform float uT;varying vec2 vU;varying float vS;float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float v=vU.y,n=n2(vec2(vU.x*4.+vS*23.,v*3.-uT*2.8-vS*9.))*.65+n2(vec2(vU.x*9.+vS*11.,v*6.-uT*5.))*.35,x=vU.x+(n-.5)*.5*v,f=(1.-abs(x)*2.6/(1.02-v*.78))*.95+(n-.5)*1.5*(.2+v)-v*.55;f*=smoothstep(0.,.1,v+.03);float a=smoothstep(.02,.4,f);vec3 c=mix(vec3(.62,.10,.015),vec3(1.,.40,.06),smoothstep(.05,.42,f));c=mix(c,vec3(1.,.80,.40),smoothstep(.45,1.,f));gl_FragColor=vec4(c*a,a*.7);}`}));
    flamme.frustumCulled=false;flamme.renderOrder=3;scene.add(flamme);}
  function flammenSetzen(){
    if(!flamme)flammen();const P=flamme.geometry.attributes.iP,A=flamme.geometry.attributes.iA;let o=0;const eins=(x,y,z,h,se)=>{if(o>=P.count)return;P.setXYZ(o,x,y,z);A.setXY(o,se%1,h);o++;};
    for(const it of W.items)if(it.st===1)for(let k=0;k<4;k++){const a=k*1.7+it.x,r=k?it.r*.55:0,x=it.x+Math.cos(a)*r,z=it.z+Math.sin(a)*r;eins(x,H(x,z)+(k?.3:1.1),z,(k?1.5:2.3),it.x*.13+k*.31);}
    for(let k=0;k<FEST.length;k+=3)for(let j=0;j<3;j++){const a=j*2.09+k;eins(FEST[k]+Math.cos(a)*.16,FEST[k+1],FEST[k+2]+Math.sin(a)*.16,.8+((j*.37+k*.11)%.5),j*.33+k*.07);}
    flamme.geometry.instanceCount=o;P.needsUpdate=A.needsUpdate=true;feuerNeu=false;}
  const B={
    setze,deko:DEKO,
    feuer(x,z){const y=H(x,z);FEST.push(x,y+.12,z);LAGER.pos.push(x,y+1.4,z);const e=setze('feuerstelle',x,z,x);e.fest=true;DEKO.push(e);feuerNeu=true;},
    neu(){dreckig=true;},
    weg(){ERD.weg();for(const m of meshes){scene.remove(m);m.dispose&&m.dispose();}meshes=[];if(flamme){scene.remove(flamme);flamme.geometry.dispose();flamme.material.dispose();flamme=null;}if(mF){mF.dispose();mT.dispose();mF=mT=null;}if(TE){for(const k in TE)for(const g of[TE[k].F,TE[k].T])g&&g.dispose();TE=null;}},
    bruch(s,feuer){erdNeu=netzNeu=true;stufeBild(s);for(const e of s.inst||[]){if(feuer)e.c.setScalar(.22);if(e.tor){e.tor.auf=0;torBild(e);}else{gefallen(s,e);}}
      if(s.t==='wagen'){const x=(s.ax+s.bx)/2,z=(s.az+s.bz)/2;(s.schutt=s.schutt||setze('truemmer',x,z,Math.atan2(-s.uz,s.ux))).fest=true;}feuerNeu=true;},
    stufe(s){netzNeu=true;stufeBild(s);if(!s.tot)erdNeu=true;},
    netze(){netzNeu=true;},
    brand(o){feuerNeu=true;for(const e of o.inst||(o.seg&&o.seg.inst)||[]){e.c.multiplyScalar(.55);schreibe(e);}},
    asche(o){feuerNeu=true;if(o.zelt)for(const e of o.inst||[]){e.c.setScalar(.13);e.m.copy(e.m0).multiply(_m.makeScale(1.1,.22,1.1));schreibe(e);}},
    stand:()=>({inst:INST.length,netze:meshes.length,dreiecke:meshes.reduce((a,m)=>a+m.count*m.geometry.attributes.position.count/3,0),flammen:flamme?flamme.geometry.instanceCount:0}),
    frame(dt){
      if(dreckig){if(!TE){TE=fwTeile();material();}INST.length=0;tor.length=0;for(const e of DEKO){e.m.copy(e.m0);if(e.c0)e.c.copy(e.c0);INST.push(e);}
        for(const s of W.seg)strecke(s);
        fwEcken(W,setze);
        for(const s of W.seg){s.schutt=null;if(s.tot)for(const e of s.inst)if(!e.tor)gefallen(s,e);}
        for(const q of W.tuerme)INST.push(q.e);
        netze();feuerNeu=true;
        if(KORNR.frei){const C=W.lager,S=W.seg;KORNR.frei((x,z)=>{if(C&&Math.abs(x)<C.HW+7&&(z-C.z0)*C.s>-9&&(z-C.z0)*C.s<C.D+7)return true;for(const s of S)if(W.dist(s,x,z)<5.5)return true;return false;});}}
      if(netzNeu&&TE){netzNeu=false;netze();}
      if(erdNeu){erdNeu=false;ERD.bauen();}
      werkZeichen(W);
      if(feuerNeu)flammenSetzen();
      if((uhr+=dt)>.09){const d=uhr;uhr=0;
        for(const s of W.seg){const w=!s.tot&&schlachtZ-s.hit<1.6&&phase==='schlacht';if(!w&&!s.wackelt)continue;s.wackelt=w;   // wer geschlagen wird, bebt
          for(const e of s.inst||[]){if(e.tor)continue;e.m.copy(e.m0);if(w)e.m.multiply(_m.makeRotationX(Math.sin(spielzeit*26+e.x)*.012*(1+s.stufe)));schreibe(e);}}
        for(const e of tor){const t=e.tor;if(t.s.tot)continue;let nah=false;const mx=(t.s.ax+t.s.bx)/2,mz=(t.s.az+t.s.bz)/2;
          for(let i=0;i<NA&&phase==='schlacht';i++)if(sSide[i]===t.s.seite&&sSt[i]<=S_FLIEH&&Math.abs(sX[i]-mx)<5.5&&Math.abs(sZ[i]-mz)<5.5){nah=true;break;}   // offen, solange eigene Männer hindurchgehen
          const z=nah?1:0;if(Math.abs(t.auf-z)>.01){t.auf+=Math.max(-d*1.6,Math.min(d*1.6,z-t.auf));torBild(e);schreibe(e);}}
        if((wolke+=d)>.45){wolke=0;for(const it of W.items)if(it.st===1&&Math.random()<.6){const x=it.x+Math.random()-.5,z=it.z+Math.random()-.5;tlWolke(x,H(x,z)+2.6,z,WIND.x*.6,1.6+Math.random(),WIND.y*.6,4+Math.random()*3,1.6+Math.random(),.55,1);}}}
      if(LAGER.pos.length)lagerRauch(dt);}
  };
  return B;
}
function lagerRauch(dt){
  if((LAGER.t-=dt)>0)return;LAGER.t=.55;
  for(let k=0;k<LAGER.pos.length;k+=3){const x=LAGER.pos[k],y=LAGER.pos[k+1],z=LAGER.pos[k+2];
    tlWolke(x+(Math.random()-.5)*.4,y,z+(Math.random()-.5)*.4,WIND.x*.3,1.6+Math.random()*.5,WIND.y*.3,3.5+Math.random()*1.5,1.1,.3,1);
    if(NACHT)for(let j=0;j<2;j++)tl(KLEIN,x+(Math.random()-.5)*.6,y-.7,z+(Math.random()-.5)*.6,(Math.random()-.5)*.5,1.6+Math.random()*2,(Math.random()-.5)*.5,.9+Math.random()*1.4,.055,.95,5,y-3);}
}
/* ---- Grundriss: x quer, d = Tiefe von der Front nach hinten ---- */
function lagerBauen(g){
  if(FWK)FWK.bild.weg();FWK=null;LAGER.pos.length=0;
  if(!GEL||WA||HINT||BESUCH)return;
  const L=GEL.lager,F=GEL.feldwerk,seite=L?(L.seite?1:0):F&&F.seite!=null?(F.seite?1:0):OPT.extern&&F!==false&&GEL.vorteil!=null?(GEL.vorteil?1:0):null;
  if(seite==null)return;
  FWK=feldwerkNeu();FWK.seite=seite;FWK.bild=fwBild(FWK);
  if(!L)return;
  const W=FWK,B=W.bild,spaet=Math.max(0,...(g&&g.einheiten||[]).map(e=>e.epoche|0))>=3,t0=L.typ&&LAGER_NAME[L.typ]?L.typ:lagerTyp(g,seite),typ=L.doppel&&/jurten|wagenburg|redoute/.test(t0)?(spaet?'schanze':'palisade'):t0,s=seite?1:-1,rn=mulberry(4177+(GSAAT|0));
  const n=(g&&g.einheiten||[]).filter(e=>(e.s?1:0)===seite&&!e.verst).length,HW=Math.max(50,Math.min(74,34+n*2.4)),D=54,z0=s*(FELD_Z-60);
  const P=(x,d)=>[x,z0+s*d],farbe=(OPT.farben||[0xb02a22,0x7a3fa0])[seite];
  W.lager={typ,n:LAGER_NAME[typ],HW,D,z0,s,P};W.lage={x0:-HW,x1:HW,z0:Math.min(z0,z0+s*D),z1:Math.max(z0,z0+s*D)};W.zu=typ!=='jurten'&&typ!=='redoute';
  const mitte=P(0,D/2);
  /* Zug von Punkten [x,d]; Außenseite zeigt vom Lagerinneren weg */
  function linie(t,a,b,aussen){let[ax,az]=P(...a),[bx,bz]=P(...b);const m=aussen?P(...aussen):mitte,ux=bx-ax,uz=bz-az;
    if(-uz*((ax+bx)/2-m[0])+ux*((az+bz)/2-m[1])<0){[ax,bx]=[bx,ax];[az,bz]=[bz,az];}
    const lg=Math.hypot(bx-ax,bz-az),k=t==='tor'?1:Math.max(1,Math.round(lg/(t==='schanz'||t==='korb'?8:4)));
    for(let i=0;i<k;i++){const x0=ax+(bx-ax)*i/k,y0=az+(bz-az)*i/k,x1=ax+(bx-ax)*(i+1)/k,y1=az+(bz-az)*(i+1)/k;if(W.nass((x0+x1)/2,(y0+y1)/2))continue;
      const q=W.bauSeg(t,x0,y0,x1,y1,seite);const br=FWART[t].brand;if(br>=.3&&t!=='reiter')W.item((x0+x1)/2,(y0+y1)/2,2,br,seite,{seg:q});}}
  /* Seite a–b mit Torlücke (Breite br) bei Anteil u */
  function mitTor(t,a,b,u=.5,br=8,tor='tor'){const lg=Math.hypot(b[0]-a[0],b[1]-a[1]),q=(v)=>[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],h=br/2/lg;linie(t,a,q(u-h));linie(t,q(u+h),b);if(tor)linie(tor,q(u-h),q(u+h));return[q(u-h),q(u+h),q(u)];}
  const deko=(k,x,d,ry=0,sc=1,col)=>{const[wx,wz]=P(x,d);if(W.nass(wx,wz))return null;const e=B.setze(k,wx,wz,ry+(s>0?0:PI),sc,col);e.c0=e.c.clone();B.deko.push(e);return e;};
  let hell=null;
  const zelt=(k,x,d,r,ry=0,col)=>{if(hell&&col==null&&k!=='feldrot')col=hell[rn()*3|0];const e=deko(k,x,d,ry+(rn()-.5)*(typ==='castrum'?.08:.55),typ==='castrum'?.96+rn()*.08:.84+rn()*.3,col!=null?col:[0xffffff,0xece4d4,0xd2c6b2,0xfaf3e4,0xbdb3a2][rn()*5|0]);if(!e)return;const[wx,wz]=P(x,d);W.item(wx,wz,r,1,seite,{zelt:true,inst:[e]});hindAdd(wx,wz,r*.66);const h=HIND[HIND.length-1];if(h&&h.x===wx)h.allein=true;};
  const banner=(x,d)=>{const[wx,wz]=P(x,d);if(W.nass(wx,wz))return;const e=B.setze('banner',wx,wz,s>0?0:PI,1,farbe);e.c0=e.c.clone();B.deko.push(e);};
  const turm=(x,d)=>{const e=deko('turm',x,d);if(e)turmNeu(W,e,P(0,D/2),seite);};
  /* je drei Zelte eine Rotte, dazwischen eine Lagergasse; hie und da fehlt eines */
  const reihen=(k,d0,nr,dx,dd,r,aus=6)=>{for(let j=0;j<nr;j++)for(const q of[-1,1]){let i=0;for(let x=aus+rn()*.8;x<HW-8;x+=dx+(++i%3?0:2.4))if(rn()>(typ==='castrum'?.02:.11))zelt(k,q*(x+(rn()-.5)*(typ==='castrum'?.2:.9)),d0+j*dd+(typ==='castrum'?0:(rn()-.5)*1.5+(x>HW*.55?q*.7:0)),r);}};
  const leine=(x,d)=>{const e=deko('leine',x,d,PI/2*(x<0?1:-1));if(!e)return;const[wx,wz]=P(x,d);for(let z=-3;z<=3;z+=2)hindAdd(wx+(x<0?.9:-.9),wz+z,1.1);};
  const w=HW,feld=(k,r)=>{zelt(k,0,D-11,r);banner(-r-2,D-14);banner(r+2,D-14);};
  if(typ==='castrum'){
    const Q=[[-w,5],[-w+5,0],[w-5,0],[w,5],[w,D-5],[w-5,D],[-w+5,D],[-w,D-5]];
    linie('wall',Q[0],Q[1]);mitTor('wall',Q[1],Q[2]);linie('wall',Q[2],Q[3]);mitTor('wall',Q[3],Q[4]);linie('wall',Q[4],Q[5]);mitTor('wall',Q[5],Q[6]);linie('wall',Q[6],Q[7]);mitTor('wall',Q[7],Q[0]);
    if((g&&g.einheiten||[]).some(e=>(e.epoche|0)===1)){   // spätrömisch: Zelte aus hellem Leinen, vorn die runden Zelte der Foederaten, Trosswagen an den Flanken
      hell=[0xffffff,0xf4ead6,0xfff6e4];reihen('zrund',D-20,1,8.6,6,2.2,9);reihen('pavillon',D-13,2,7.4,6.6,2.1,9);for(const x of[-w+7,w-7])for(let k=0;k<4;k++)deko('karren',x+(rn()-.5)*3,8+k*5.5,PI/2+(rn()-.5)*.5);
    }else reihen('zleder',D-20,3,6,6.2,1.9,9);
    feld('feldrot',3.6);for(const x of[-7,7]){banner(x,3);banner(x,D-4);}
  }else if(typ==='wagenburg'){
    const N=16,Q=[];for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,c=Math.cos(a),sn=Math.sin(a);Q.push([Math.sign(c)*Math.pow(Math.abs(c),.55)*w,D/2+Math.sign(sn)*Math.pow(Math.abs(sn),.55)*D/2]);}
    for(let i=0;i<N;i++){const a=Q[i],b=Q[(i+1)%N];if(Math.abs((a[0]+b[0])/2)<6)mitTor('wagen',a,b,.5,8);else linie('wagen',a,b);}
    reihen('zrund',D-18,2,9,8,2.2,9);feld('rundgross',3.4);for(let i=0;i<8;i++)deko('karren',(rn()-.5)*w*1.5,D-24+rn()*4,rn()*TAU);
  }else if(typ==='jurten'){
    const Q=[[-w,D-12],[-w,16],[-w+14,3],[-22,0],[22,0],[w-14,3],[w,16],[w,D-12]];
    linie('wagen',Q[0],Q[1]);linie('wagen',Q[2],[-27,1]);linie('wagen',[-22,0],[-7,0]);linie('wagen',[7,0],[22,0]);linie('wagen',[27,1],Q[5]);linie('wagen',Q[6],Q[7]);
    reihen('jurte',D-19,3,10,8.5,2.7,9);feld('jurtegross',4.4);for(const x of[-w+8,w-8])for(let k=0;k<3;k++)deko('karren',x+(rn()-.5)*5,D-4-k*5,rn()*TAU);
  }else if(typ==='asien'){
    const Q=[[-w,0],[w,0],[w,D],[-w,D]];
    mitTor('zaun',Q[0],Q[1]);mitTor('zaun',Q[1],Q[2],.45);linie('zaun',Q[2],Q[3]);mitTor('zaun',Q[3],Q[0],.55);
    reihen('pavillon',D-19,3,7.5,7,2.1,9);feld('pavgross',3.8);
    for(const x of[-6.5,6.5])turm(x,2.4);for(const x of[-w+2.5,w-2.5])for(const d of[2.5,D-2.5])turm(x,d);
    for(let x=-w+8;x<w-6;x+=9)if(Math.abs(x)>9)banner(x,1.6);for(let x=-24;x<=24;x+=8)if(x)banner(x,D-22);
  }else if(typ==='schanze'){
    const b=Math.min(34,w*.62),Q=[[-w,7],[-b,-5],[-b+13,6],[b-13,6],[b,-5],[w,7],[w,D-8],[w-8,D],[-w+8,D],[-w,D-8]];
    linie('schanz',Q[0],Q[1]);linie('schanz',Q[1],Q[2]);mitTor('schanz',Q[2],Q[3],.5,8,'reiter');linie('schanz',Q[3],Q[4]);linie('schanz',Q[4],Q[5]);mitTor('schanz',Q[5],Q[6],.45,8,'reiter');linie('schanz',Q[6],Q[7]);mitTor('schanz',Q[7],Q[8],.5,8,null);linie('schanz',Q[8],Q[9]);mitTor('schanz',Q[9],Q[0],.55,8,'reiter');
    for(const[x0,x1]of[[-b+14,-6],[6,b-14]])if(x1-x0>4)linie('korb',[x0,3.6],[x1,3.6]);
    reihen('zkeil',D-19,4,5.6,5.2,1.7,8);feld('feldweiss',3.4);for(const q of[-1,1]){banner(q*6,D-22);deko('karren',q*(w-6),D-7,q);}
  }else if(typ==='redoute'){
    const r=19,innen=[0,9];
    linie('schanz',[-r,4],[-r+9,-2],innen);linie('schanz',[-r+9,-2],[r-9,-2],innen);linie('schanz',[r-9,-2],[r,4],innen);linie('schanz',[r,4],[r,18],innen);linie('schanz',[r,18],[7,21],innen);linie('schanz',[-7,21],[-r,18],innen);linie('schanz',[-r,18],[-r,4],innen);
    linie('korb',[-8,.6],[8,.6],innen);
    for(const q of[-1,1]){const x=q*(w-12);linie('schanz',[x-12,9],[x,0],[x,9]);linie('schanz',[x,0],[x+12,9],[x,9]);linie('korb',[x-3.5,5.5],[x+3.5,5.5],[x,12]);
      linie('reiter',[q*(r+3),3],[q*(w-26),3],[q*r,20]);linie('verhau',[q*(w+1),12],[q*(w+1),24],[0,18]);}
    reihen('zkeil',D-17,4,5.6,5,1.7,8);feld('feldweiss',3.4);banner(0,10);
  }else{
    const Q=[[-w,7],[-w+8,0],[w-8,0],[w,7],[w,D-6],[w-6,D],[-w+6,D],[-w,D-6]];
    linie('palisade',Q[0],Q[1]);const[t0,t1]=mitTor('palisade',Q[1],Q[2]);linie('palisade',Q[2],Q[3]);linie('palisade',Q[3],Q[4]);linie('palisade',Q[4],Q[5]);const[h0,h1]=mitTor('palisade',Q[5],Q[6]);linie('palisade',Q[6],Q[7]);linie('palisade',Q[7],Q[0]);
    for(const q of[t0,t1])turm(q[0]+(q[0]<0?-1.6:1.6),q[1]+2.4);for(const q of[h0,h1])turm(q[0]+(q[0]<0?-1.6:1.6),q[1]-2.4);
    reihen('zfirst',D-14,2,7,7,2.2,9);reihen('zrund',D-22,1,8,0,2.2,12);feld('rundgross',3.4);
  }
  if(L.doppel){   // doppelter Ring (122): vor der Front ein zweites Werk mit drei Gassen; Fußvolk kommt langsam hinüber, Reiter nur durch die Gassen
    const A=[[-w-2,-9],[-31,-13],[-25,-13],[-6,-13],[6,-13],[25,-13],[31,-13],[w+2,-9]];
    for(let i=0;i<8;i+=2)linie('schanz',A[i],A[i+1]);linie('pfaehle',[-w-2,-9],[-w-5,9]);linie('pfaehle',[w+2,-9],[w+5,9]);
    for(const[x0,x1]of[[-22,-9],[9,22]])linie(spaet?'reiter':'pfaehle',[x0,-7],[x1,-7]);for(const q of[-1,1])linie('verhau',[q*(w-14),-16],[q*w,-13]);
    if(!spaet)for(const x of[-28,28])turm(x,-7);}
  /* Lagerleben: Pferdeleinen an den Flanken, Vorräte und Feuer sparsam */
  if(typ!=='wagenburg')for(const q of[-1,1])leine(q*(w-3.6),D-13);
  for(const q of[-1,1]){deko('saecke',q*(w*.34+rn()*3),D-2.6-rn(),rn()*TAU);deko('saecke',q*(w*.66),D-24.5,rn()*TAU);}
  for(const q of[-1,1]){for(const[x,d]of[[w*.3,D-24],[w*.72,D-24],[w*.5,D-3]]){const[wx,wz]=P(q*x,d);if(!W.nass(wx,wz))B.feuer(wx,wz);}
    deko('waffen',q*5,D-22);deko('holz',q*(w*.5),D-25,q);deko('waffen',q*(w-9),D-23);}
  lagerLeben(W,typ,P,deko,rn);
  ausfallLager(W,L,P,seite);
  W.ordnen();
  /* im Lager liegt kein Acker: Feldfarbe und Furchen weg, darunter kommt der ausgetretene Boden */
  {const Q=feldTex.image.data;for(let j=0;j<SPZ;j++){const pz=-HZ+(j+.5)/SPZ*2*HZ;if((pz-z0)*s<(L.doppel?-19:-9)||(pz-z0)*s>D+7)continue;for(let i=0;i<SPX;i++){const px=-HX+(i+.5)/SPX*2*HX;if(Math.abs(px)<HW+7)Q[(j*SPX+i)*4+3]=0;}}feldTex.needsUpdate=true;}
  umHide(0,0,0,(px,pz)=>Math.abs(px)<HW+6&&(pz-z0)*s>(L.doppel?-19:-9)&&(pz-z0)*s<D+8);for(let x=-HW+4;x<HW;x+=9)for(let d=4;d<D;d+=10)umPaint(x,z0+s*d,7);
}
/* Verteidiger im Lager antreten lassen: Geschütze und Schützen vorn, Fußvolk dahinter, Reiter in der Mitte hinten */
function lagerAufstellen(){
  if(!FWK||!FWK.lager)return;
  const{HW,P,s}=FWK.lager,f=s>0?PI:0,M=U.filter(u=>u.side===FWK.seite&&u.state!=='wartet');
  const redoute=FWK.lager.typ==='redoute';
  const G=[M.filter(u=>u.art),M.filter(u=>!u.art&&u.fern&&!u.def.reit&&!u.ele),M.filter(u=>!u.art&&!u.fern&&!u.def.reit&&!u.ele),M.filter(u=>!u.art&&(u.def.reit||u.ele))];
  let d=5,breit=0,reihe=[],tief=0;
  const setz=(u,x,d)=>{const[wx,wz]=P(Math.max(-HW+u.rx+1,Math.min(HW-u.rx-1,x)),d);u.cx=Math.max(-FELD_X+8,Math.min(FELD_X-8,wx));u.cz=wz;u.f=f;u.zielF=null;u.hasDest=false;u.post=[u.cx,u.cz];setzSofort(u);};
  /* Redoute: erst die Werke besetzen (zwei Plätze in der Mitte, je einer in den Fleschen), der Rest dahinter als Reserve – niemand steht auf einer Brustwehr */
  if(redoute){const platz=[[-8,9],[8,9],[-(HW-12),12],[HW-12,12]];
    for(const L of G.slice(0,3))for(let i=0;i<L.length&&platz.length;){const u=L[i];if(u.rx>9){i++;continue;}const[x,dd]=platz.shift();setz(u,x,dd);L.splice(i,1);}
    d=24;}
  const raus=()=>{if(!reihe.length)return;reihe.sort((a,b)=>b.rang-a.rang);let l=0,r=0;reihe.forEach((q,i)=>{const b=q.b;let x;if(!i){x=0;l=-b/2;r=b/2;}else if(i&1){x=r+b/2;r+=b;}else{x=l-b/2;l-=b;}
        setz(q.u,x,d+q.u.rz);});
    d+=tief+2;reihe=[];breit=0;tief=0;};
  for(const L of G){for(const u of L){const b=2*u.rx+2.5;if(breit+b>2*HW-10)raus();reihe.push({u,b,rang:u.gen?-1:u.strength});breit+=b;tief=Math.max(tief,2*u.rz);}
    if(L!==G[0])raus();}
  raus();
}
