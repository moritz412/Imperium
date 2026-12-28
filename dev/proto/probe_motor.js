/* PROBE „Bewegung“ (28.12.): kleiner Figurenmotor. F2 (Netze, Animations-Textur, Shader) wird zur Laufzeit aus dem Schlachtkern geholt,
   der Kern bleibt unverändert. Zusätzlich: Baukasten-Figuren (probe_f2_*) – je Baustein ein instanziertes Netz. */
const PM=(()=>{
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const json=p=>fetch(p).then(r=>{if(!r.ok)throw new Error(p+' '+r.status);return r.json();});
let F2=null,F2B=null;const PAL={value:[]};
/* Fassung für den Baukasten: unsichtbare Bausteine werden übersprungen (ein Netz je Bausatz), Hautton je Mann (passend zum Kopf), ruhigere Haut */
function ruhig(q){
  const r=(a,b)=>{if(!q.includes(a))throw new Error('Kern geändert, Stelle fehlt: '+a.slice(0,50));q=q.split(a).join(b);};
  // höchstens 16 Merkmale je Netz: aVG entfällt, aTeil = (Baustein, Filz), aHaut = (Hautton, Maske)
  r('attribute float aVG;','attribute vec2 aTeil;attribute vec4 aHaut;');
  r('if(aVG<254.5&&mod(floor(aVG/exp2(floor(aLoop.x*0.5))+0.001),2.0)<0.5)skM=mat4(0.0);','');
  r("mat4 skM=aAnim.x<-0.5?mat4(1.0):skinClip(aAnim,mod(aLoop.x,2.0));","bool weg=aTeil.x>-.5&&mod(floor(aHaut.w/exp2(aTeil.x)+.001),2.0)<.5;mat4 skM=weg?mat4(0.0):skinClip(aAnim,mod(aLoop.x,2.0));");
  r("if(blN<1.0){","if(!weg&&blN<1.0){");
  r("attribute vec4 aTon;uniform","attribute vec4 aTon;varying vec3 vHaut;uniform");
  r("vGr=fract(aTon.z*7.7+aTon.w*3.1);","vGr=fract(aTon.z*7.7+aTon.w*3.1);vHaut=aHaut.rgb;");
  r("#ifdef USE_INSTANCING_COLOR\\nvColor=instanceColor;\\n#endif","#ifdef USE_COLOR\\nfloat fz=floor(fract(aTon.z*13.7+aTon.w*5.3)*4.0);vColor=mix(vec3(1.0),fz<.5?vec3(.55,.45,.36):fz<1.5?vec3(.38,.36,.33):fz<2.5?vec3(.62,.30,.22):vec3(.34,.40,.28),aTeil.y);\\n#endif");
  r("varying vec3 vRu;float gHaut","varying vec3 vRu;varying vec3 vHaut;float gHaut");
  r("if(nf>.01){vec3 rp=vRu","bc=mix(bc,vHaut*clamp(dot(bc,vec3(.3,.59,.11))/.17,.45,1.45),gHaut);\nif(nf>.01){vec3 rp=vRu");
  r("gHaut*nf*.6)","gHaut*nf*.12)");r("*.2*gHaut*nf","*.08*gHaut*nf");
  r("g2*g2*.55+.45*g2","(g2*g2*.55+.45*g2)*.15");
  return q;
}
async function start(){
  const t=await fetch('schlacht_spiel.html').then(r=>r.ok?r:fetch('../../proto/schlacht_spiel.html')).then(r=>r.text());   // im Netz liegt die gebaute Testseite nur unter proto/
  const s0=t.indexOf('const STIMMUNG='),s1=t.indexOf('const COM0=',s0),a=t.indexOf('const F2=(()=>{'),e=t.indexOf('return{leer,bewegung,geometrie,texturen,material};})();',a);
  if(s0<0||a<0||e<0)throw new Error('F2 im Schlachtkern nicht gefunden');
  (0,eval)(t.slice(s0,s1));
  const quelle=t.slice(a,e+'return{leer,bewegung,geometrie,texturen,material};})();'.length),mache=q=>new Function('THREE','KNAPP','SONNE_AN','GKL','HINT','NACHT','OPT',q+'return F2;')(THREE,false,false,'',false,false,{});
  F2=mache(quelle);F2B=mache(ruhig(quelle));await PK.start(t.slice(a,e));
  // gedeckte Volks- und Stofffarben: 0 Römerrot, 1 Weißleinen, 2.. Keltentuche, 8.. Aufgebot
  PAL.value=['#8e2f22','#b9ad92','#3f5a44','#7a5a2a','#35465e','#6e2f2a','#8a7440','#4b4a3a','#6b5a44','#877a62','#4a5347','#5d4636','#7d6a3e','#9a8f7a','#424b57','#73402c'].map(c=>new THREE.Color(c).convertSRGBToLinear());
}
const BEW={},ANIM={};
async function bewegung(pfad){
  if(BEW[pfad])return BEW[pfad];
  return BEW[pfad]=json(pfad).then(d=>{const r=F2.bewegung(d,b64),tex=new THREE.DataTexture(r.f,r.w,r.h,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
    const clip={};for(const c of d.clips)clip[c.n]=c;return{knochen:d.bones.map(b=>b.n),j:d.j,f:r.f,tex:{value:tex},gr:{value:new THREE.Vector2(r.w,r.h)},clip,h:r.h};});
}
const zeit={value:0};
function netz(scene,pack,mat,cap){
  const g=F2.geometrie(pack,b64);
  for(const n of['aAnim','aAnimAlt','aLoop','aTon']){g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));g.attributes[n].setUsage(THREE.DynamicDrawUsage);}
  const m=new THREE.InstancedMesh(g,mat,cap);m.frustumCulled=false;m.count=0;m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=mat.userData.depth;
  m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;
}
/* Kit: {teile:{name:mesh}, clip, faecher:{fach:[namen]}}. paket = 'f2_A1_hastatus' | 'probe_f2_kelt'; bew = Pfad der Bewegungsdatei */
async function kit(scene,paket,bewPfad,cap,lod=0){
  const pk=await json('figuren/'+paket+'.json'),B=await bewegung(bewPfad||'figuren/b2_'+pk.clips+'.json'),tex=await F2.texturen('figuren/'+paket,1);
  const bau=paket.startsWith('probe_'),st=pk.stufen[lod];
  const mat=(bau?F2B:F2).material({tex,anim:B.tex,gr:B.gr,zeit,pal:PAL,palN:PAL.value.length,mensch:true});
  if(bau){
    mat.vertexColors=true;mat.customProgramCacheKey=()=>'f2bau';mat.userData.depth.customProgramCacheKey=()=>'f2baud';
    const koepfe=KOEPFE.get(scene)||new Map();KOEPFE.set(scene,koepfe);if(!koepfe.has(bewPfad))koepfe.set(bewPfad,PK.netze(scene,B.tex,B.gr,zeit,160));
    const{mesh,teil,faecher}=verbunden(scene,st,mat,cap);
    return{B,teile:{alles:mesh},teil,faecher,koepfe:koepfe.get(bewPfad),clip:B.clip,bau,looks:0,mat};
  }
  const teile={},s=st.vg,v=s?new Uint8Array(b64(s)):[],looks=v.some(x=>x&&x<255)?4:1;teile.basis=netz(scene,st,mat,cap);
  return{B,teile,faecher:{},clip:B.clip,bau,looks,mat};
}
const KOEPFE=new WeakMap();
/* Alle Bausteine eines Satzes in ein Netz: je Ecke die Nummer des Bausteins (aTeil, -1 = immer), je Mann eine Bitmaske */
function verbunden(scene,st,mat,cap){
  const namen=Object.keys(st),gs=namen.map(n=>F2.geometrie(st[n],b64)),teil={},faecher={};let nv=0,ni=0;gs.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index.count;});
  const g=new THREE.BufferGeometry(),A={};for(const[n,sz,T,norm]of[['position',3,Float32Array],['normal',4,Int8Array,true],['uv',2,Uint16Array,true],['aBone',4,Uint8Array],['aWeight',4,Uint8Array,true],['aTeil',2,Float32Array]])A[n]=new THREE.BufferAttribute(new T(nv*sz),sz,!!norm);
  const I=new(nv>65535?Uint32Array:Uint16Array)(ni);let ov=0,oi=0,bit=0;
  namen.forEach((name,k)=>{const q=gs[k],m=q.attributes.position.count,[f,v]=name.split('.');
    for(const n in A)if(q.attributes[n])A[n].array.set(q.attributes[n].array,ov*A[n].itemSize);
    for(let i=ov;i<ov+m;i++){A.aTeil.array[i*2]=v?bit:-1;A.aTeil.array[i*2+1]=name==='helm.filz'?1:0;}
    const qi=q.index.array;for(let i=0;i<qi.length;i++)I[oi+i]=qi[i]+ov;
    if(v){teil[name]=bit++;(faecher[f]=faecher[f]||[]).push(v);}ov+=m;oi+=qi.length;});
  if(bit>24)throw new Error('zu viele Bausteine für eine Maske');
  for(const n in A)g.setAttribute(n,A[n]);g.setIndex(new THREE.BufferAttribute(I,1));
  for(const[n,sz]of[['aAnim',4],['aAnimAlt',4],['aLoop',4],['aTon',4],['aHaut',4]])g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(cap*sz),sz).setUsage(THREE.DynamicDrawUsage));
  const me=new THREE.InstancedMesh(g,mat,cap);me.frustumCulled=false;me.count=0;me.castShadow=true;me.receiveShadow=true;me.customDepthMaterial=mat.userData.depth;me.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(me);
  return{mesh:me,teil,faecher};
}
function mann(kit,o){return Object.assign({kit,x:0,z:0,ry:0,sx:1,sy:1,sz:1,teile:['basis'],look:0,ton:[0,0],hell:[1,1],farbe:{},clip:null,alt:null,t0:0,tb:-9,sp:1,spAlt:1,t0Alt:0,loopN:false},o);}
function setze(m,name,now,sp=1,opt={}){
  const c=m.kit.clip[name]||m.kit.clip.kampf_bereit;if(m.clip===c&&c.loop&&!opt.neu){return c.len/30/sp;}
  if(m.clip){m.alt=m.clip;m.t0Alt=m.t0;m.spAlt=m.sp;m.tb=now;}else{m.alt=c;m.tb=-9;m.t0Alt=now;m.spAlt=sp;}
  m.clip=c;m.sp=sp;m.t0=opt.phase!=null?now-opt.phase*c.len/30/sp:now;return c.len/30/sp;
}
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
function zeichne(kits,maenner,now){
  zeit.value=now;for(const k of kits)for(const n in k.teile)k.teile[n].count=0;
  for(const m of maenner){
    Q.setFromAxisAngle(UP,m.ry);P.set(m.x,m.y||0,m.z);S.set(m.sx,m.sy,m.sz);(m.mat||(m.mat=new THREE.Matrix4())).compose(P,Q,S);
    const c=m.clip,a=m.alt||c,me=m.kit.bau?m.kit.teile.alles:m.kit.teile.basis,i=me.count++,g=me.geometry.attributes,o=i*4;me.setMatrixAt(i,m.mat);
    let v=g.aAnim.array;v[o]=c.row;v[o+1]=c.len;v[o+2]=m.t0;v[o+3]=m.sp;
    v=g.aAnimAlt.array;v[o]=a.row;v[o+1]=a.len;v[o+2]=m.t0Alt;v[o+3]=m.spAlt;
    v=g.aLoop.array;v[o]=(c.loop?1:0)+2*m.look;v[o+1]=a.loop?1:0;v[o+2]=m.tb;v[o+3]=0;
    v=g.aTon.array;v[o]=m.ton[0];v[o+1]=m.ton[1];v[o+2]=m.hell[0];v[o+3]=m.hell[1];
    if(m.kit.bau){
      if(m.maske==null){m.maske=0;for(const n of m.teile){const bit=m.kit.teil[n];if(bit!=null)m.maske+=1<<bit;}}
      g.aHaut.array.set(m.haut,o);g.aHaut.array[o+3]=m.maske;
    }else{const f=m.farbe.basis,ic=me.instanceColor.array;ic[i*3]=f?f[0]:1;ic[i*3+1]=f?f[1]:1;ic[i*3+2]=f?f[2]:1;}
  }
  for(const k of kits)for(const n in k.teile){const me=k.teile[n],g=me.geometry.attributes;me.visible=me.count>0;if(!me.count)continue;
    for(const x of[g.aAnim,g.aAnimAlt,g.aLoop,g.aTon,g.aHaut,me.instanceMatrix,me.instanceColor]){if(!x)continue;x.updateRange.offset=0;x.updateRange.count=me.count*x.itemSize;x.needsUpdate=true;}}
  PK.zeichne([...new Set(kits.filter(k=>k.koepfe).map(k=>k.koepfe))],maenner);
}
/* Weltlage beider Füße (für die Rutschmessung), aus derselben Bewegungstafel wie der Shader, ohne Übergangsmischung */
function fuesse(m,now){
  const B=m.kit.B,c=m.clip,nb=B.knochen.length;let t=Math.max(now-m.t0,0)*m.sp*30;t=c.loop?((t%c.len)+c.len)%c.len:Math.min(Math.max(t,0),c.len-1);
  const a=Math.floor(t),b=c.loop?(a+1)%c.len:Math.min(a+1,c.len-1),u=t-a;
  return['LeftFoot','RightFoot'].map(n=>{const i=B.knochen.indexOf(n),j=B.j[i],p=[j[0],j[2],-j[1]],o=[0,0,0];
    for(const[fr,w]of[[a,1-u],[b,u]]){const e=((c.row+fr)*nb+i)*16,F=B.f;for(let k=0;k<3;k++)o[k]+=w*(F[e+k]*p[0]+F[e+4+k]*p[1]+F[e+8+k]*p[2]+F[e+12+k]);}
    const x=o[0]*m.sx,z=o[2]*m.sz,cs=Math.cos(m.ry),sn=Math.sin(m.ry);return[m.x+x*cs+z*sn,o[1]*m.sy,m.z-x*sn+z*cs];});
}
/* ---- Keine Klone: je Mann Bausteine, Statur, Farben (aus einer Saat) ---- */
function zufall(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}   // mulberry32
/* natürliche Haarfarben (sRGB, hier linear) */
const lin=c=>c.map(x=>Math.pow(x,2.2));
const HAAR={schwarz:[.075,.060,.052],dbraun:[.16,.105,.068],braun:[.27,.18,.11],hbraun:[.40,.28,.17],dblond:[.50,.39,.23],blond:[.64,.52,.31],rotbraun:[.34,.17,.09],rot:[.45,.24,.12],grau:[.43,.41,.38],weiss:[.66,.64,.60],kalk:[.72,.66,.52]};
for(const n in HAAR)HAAR[n]=lin(HAAR[n]);
/* je Volk: Köpfe (Form, Hautton, Alter stecken im Kopf), Haarfarben, Frisuren, Bärte */
const VOLK={
  kelt:{koepfe:[0,1,3,4,11,0,4,2],farben:['blond','dblond','rotbraun','rot','braun','hbraun','dbraun'],haar:['scheitel','mittel','mittel','lang','lang','knoten','zopf','kalk','kurz','glatze'],bart:['schnauz','schnauz','kurz','lang','keiner','keiner','kinn']},
  aufgebot:{koepfe:[0,1,2,3,4,11,8,5],farben:['dblond','hbraun','braun','braun','dbraun','rotbraun','blond'],haar:['kurz','kurz','mittel','scheitel','lang','kranz','glatze'],bart:['keiner','keiner','kurz','kurz','lang','schnauz']},
  legion:{koepfe:[1,4,5,6,7,8,9,10,0,3],farben:['schwarz','schwarz','dbraun','dbraun','braun','hbraun'],haar:['kurz','kurz','kurz','glatze','kranz'],bart:['keiner','keiner','keiner','keiner','kurz']}};
function mensch(kit,typ,saat,o){
  const r=zufall(saat*7919+13),w=a=>a[(r()*a.length)|0],F=kit.faecher,T=[],hat=(f,v)=>{if(v&&F[f]&&F[f].includes(v))T.push(f+'.'+v);};
  const V=VOLK[typ],D=PK.D,k=w(V.koepfe),alter=D.alter[k],ton0=D.ton[k];
  let farbeName=alter>.76?w(['grau','grau','weiss']):alter>.64&&r()<.35?'grau':ton0==='braun'||ton0==='dunkel'?'schwarz':ton0==='oliv'?w(['schwarz','dbraun','dbraun','braun']):w(V.farben);
  let haar=w(V.haar),bart=w(V.bart);if(alter>.7&&typ!=='kelt'&&r()<.5)haar=w(['kranz','glatze']);if(alter<.5&&(haar==='kranz'||haar==='glatze'))haar='kurz';
  if(haar==='kalk'){if(farbeName==='grau'||farbeName==='weiss')haar='lang';else farbeName='kalk';}
  let helm=null,schild,waffe,rumpf=null,mantel=null,ton,ton2,hell=.8+r()*.35;
  if(typ==='kelt'){
    helm=r()<.3?w(['eisen','bronze','filz']):null;rumpf=w(['tunika','tunika','tunika','bloss','kette']);if(rumpf==='kette'&&r()<.5)rumpf='tunika';mantel=r()<.3?w(['wolle','pelz']):null;
    schild=w(['oval','oval','sechseck','rund']);waffe=w(['lang','lang','kurz','axt']);ton=2+((r()*6)|0);ton2=2+((r()*6)|0);
  }else if(typ==='aufgebot'){
    helm=r()<.7?w(['eisenhut','nasal','filz','gugel','filz']):null;rumpf=w(['kittel','kittel','wams','leder']);mantel=r()<.22?'umhang':null;schild=r()<.85?w(['holz','holz','gross','spitz']):null;waffe=w(['axt','axt','messer','schwert']);ton=8+((r()*8)|0);ton2=w([1,1,0,6,13,3]);
  }else{   // Legion: einheitliche Ausrüstung, verschiedene Menschen
    helm=r()<.82?'haube':w(['feder','eisen']);schild='scutum';waffe='gladius';ton=0;ton2=0;hell=.92+r()*.14;
  }
  hat('helm',helm);hat('rumpf',rumpf);hat('mantel',mantel);hat('schild',schild);hat('waffe',waffe);
  const kopf={k,stil:D.haar.stile.indexOf(haar),bart:D.haar.bart.indexOf(bart),helm:helm==='gugel'?2:helm?1:0,farbe:HAAR[farbeName]};
  // Statur: Größe 1,62–1,84 m, Breite unabhängig davon
  const gr=typ==='kelt'?.95+r()*.12:.93+r()*.10,br=(typ==='aufgebot'?.90+r()*.22:.94+r()*.14)*Math.sqrt(gr);
  return mann(kit,Object.assign({teile:T,kopf,haut:lin(D.haut[k]).map(x=>x*.92),sx:br,sy:gr,sz:br*(.95+r()*.12),ton:[ton+.44*r()*.3,ton2],hell:[hell,.75+r()*.4]},o));
}
return{start,kit,mann,mensch,setze,zeichne,fuesse,zufall,json,b64,PAL,zeit,get F2(){return F2;}};
})();
