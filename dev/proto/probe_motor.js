/* PROBE „Bewegung“ (28.12.): kleiner Figurenmotor. F2 (Netze, Animations-Textur, Shader) wird zur Laufzeit aus dem Schlachtkern geholt,
   der Kern bleibt unverändert. Zusätzlich: Baukasten-Figuren (probe_f2_*) – je Baustein ein instanziertes Netz. */
const PM=(()=>{
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const json=p=>fetch(p).then(r=>{if(!r.ok)throw new Error(p+' '+r.status);return r.json();});
let F2=null;const PAL={value:[]};
async function start(){
  const t=await fetch('schlacht_spiel.html').then(r=>r.text());
  const s0=t.indexOf('const STIMMUNG='),s1=t.indexOf('const COM0=',s0),a=t.indexOf('const F2=(()=>{'),e=t.indexOf('return{leer,bewegung,geometrie,texturen,material};})();',a);
  if(s0<0||a<0||e<0)throw new Error('F2 im Schlachtkern nicht gefunden');
  (0,eval)(t.slice(s0,s1));
  F2=new Function('THREE','KNAPP','SONNE_AN','GKL','HINT','NACHT','OPT',t.slice(a,e+'return{leer,bewegung,geometrie,texturen,material};})();'.length)+'return F2;')(THREE,false,false,'',false,false,{});
  // gedeckte Volks- und Stofffarben: 0 Römerrot, 1 Weißleinen, 2.. Keltentuche, 8.. Aufgebot
  PAL.value=['#8e2f22','#b9ad92','#3f5a44','#7a5a2a','#35465e','#6e2f2a','#8a7440','#4b4a3a','#6b5a44','#877a62','#4a5347','#5d4636','#7d6a3e','#9a8f7a','#424b57','#73402c'].map(c=>new THREE.Color(c).convertSRGBToLinear());
}
const BEW={},ANIM={};
async function bewegung(pfad){
  if(BEW[pfad])return BEW[pfad];
  return BEW[pfad]=json(pfad).then(d=>{const r=F2.bewegung(d,b64),tex=new THREE.DataTexture(r.f,r.w,r.h,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
    const clip={};for(const c of d.clips)clip[c.n]=c;return{tex:{value:tex},gr:{value:new THREE.Vector2(r.w,r.h)},clip,h:r.h};});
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
  const mat=F2.material({tex,anim:B.tex,gr:B.gr,zeit,pal:PAL,palN:PAL.value.length,mensch:true});
  const bau=paket.startsWith('probe_'),st=pk.stufen[lod],teile={},faecher={};let looks=0;
  if(bau)for(const n in st){teile[n]=netz(scene,st[n],mat,cap);const[f,v]=n.split('.');if(v)(faecher[f]=faecher[f]||[]).push(v);}
  else{const s=st.vg;const v=s?new Uint8Array(b64(s)):[];looks=v.some(x=>x&&x<255)?4:1;teile.basis=netz(scene,st,mat,cap);}
  return{teile,faecher,clip:B.clip,bau,looks,mat};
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
    Q.setFromAxisAngle(UP,m.ry);P.set(m.x,m.y||0,m.z);S.set(m.sx,m.sy,m.sz);M4.compose(P,Q,S);
    const c=m.clip,a=m.alt||c;
    for(const n of m.teile){
      const me=m.kit.teile[n];if(!me)continue;const i=me.count++,g=me.geometry.attributes,o=i*4;me.setMatrixAt(i,M4);
      let v=g.aAnim.array;v[o]=c.row;v[o+1]=c.len;v[o+2]=m.t0;v[o+3]=m.sp;
      v=g.aAnimAlt.array;v[o]=a.row;v[o+1]=a.len;v[o+2]=m.t0Alt;v[o+3]=m.spAlt;
      v=g.aLoop.array;v[o]=(c.loop?1:0)+2*m.look;v[o+1]=a.loop?1:0;v[o+2]=m.tb;v[o+3]=0;
      v=g.aTon.array;v[o]=m.ton[0];v[o+1]=m.ton[1];v[o+2]=m.hell[0];v[o+3]=m.hell[1];
      const f=m.farbe[n],ic=me.instanceColor.array;ic[i*3]=f?f[0]:1;ic[i*3+1]=f?f[1]:1;ic[i*3+2]=f?f[2]:1;
    }
  }
  for(const k of kits)for(const n in k.teile){const me=k.teile[n],g=me.geometry.attributes;me.visible=me.count>0;if(!me.count)continue;
    for(const x of[g.aAnim,g.aAnimAlt,g.aLoop,g.aTon,me.instanceMatrix,me.instanceColor]){x.updateRange.offset=0;x.updateRange.count=me.count*x.itemSize;x.needsUpdate=true;}}
}
/* ---- Keine Klone: je Mann Bausteine, Statur, Farben (aus einer Saat) ---- */
function zufall(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}   // mulberry32
const HAAR={blond:[1.08,.84,.48],rot:[1.15,.58,.30],braun:[.62,.45,.32],dunkel:[.28,.23,.20],schwarz:[.16,.14,.13],grau:[1.05,1.04,1.02],kalk:[1.30,1.20,.95]};
function mensch(kit,typ,saat,o){
  const r=zufall(saat*7919+13),w=a=>a[(r()*a.length)|0],F=kit.faecher,T=['basis'],hat=(f,v)=>{if(F[f]&&F[f].includes(v))T.push(f+'.'+v);};
  const kopf=w(F.kopf);hat('kopf',kopf);
  let haarFarbe,bart=null,helm=null,haar=null,schild,waffe,rumpf=null,mantel=null,ton,ton2,hell=.8+r()*.35;
  const alt=kopf==='k2';
  if(typ==='kelt'){
    haarFarbe=alt&&r()<.6?HAAR.grau:w([HAAR.blond,HAAR.blond,HAAR.rot,HAAR.braun,HAAR.braun,HAAR.dunkel,HAAR.kalk]);
    helm=r()<.3?w(['eisen','bronze','filz']):null;haar=helm?(r()<.5?'lang':null):w(['lang','lang','kurz','kalk']);
    bart=r()<.75?w(['schnauz','schnauz','voll']):null;if(kopf==='k0')bart=r()<.3?'schnauz':null;
    rumpf=w(['tunika','tunika','tunika','bloss','kette']);if(rumpf==='kette'&&r()<.5)rumpf='tunika';mantel=r()<.3?w(['wolle','pelz']):null;
    schild=w(['oval','oval','sechseck','rund']);waffe=w(['lang','lang','kurz','axt']);ton=2+((r()*6)|0);ton2=2+((r()*6)|0);
  }else if(typ==='aufgebot'){
    haarFarbe=alt?HAAR.grau:w([HAAR.blond,HAAR.braun,HAAR.braun,HAAR.dunkel,HAAR.rot]);
    helm=r()<.7?w(['eisenhut','nasal','filz','gugel','filz']):null;haar=helm==='gugel'?null:w(['lang','kurz','kurz']);bart=r()<(alt?.9:.4)?'voll':null;
    rumpf=w(['kittel','kittel','wams','leder']);mantel=r()<.22?'umhang':null;schild=r()<.85?w(['holz','holz','gross','spitz']):null;waffe=w(['axt','axt','messer','schwert']);ton=8+((r()*8)|0);ton2=w([1,1,0,6,13,3]);
  }else{   // Legion: einheitliche Ausrüstung, verschiedene Menschen
    haarFarbe=alt&&r()<.5?HAAR.grau:w([HAAR.braun,HAAR.dunkel,HAAR.dunkel,HAAR.schwarz,HAAR.blond]);
    helm=r()<.82?'haube':w(['feder','eisen']);haar=r()<.5?'kurz':null;schild='scutum';waffe='gladius';ton=0;ton2=0;hell=.92+r()*.14;
  }
  if(haar)hat('haar',haar);if(bart)hat('bart',bart);if(helm)hat('helm',helm);if(rumpf)hat('rumpf',rumpf);if(mantel)hat('mantel',mantel);if(schild)hat('schild',schild);if(waffe)hat('waffe',waffe);
  const farbe={};if(helm==='filz')farbe['helm.filz']=w([[.55,.45,.36],[.38,.36,.33],[.62,.30,.22],[.34,.40,.28]]);if(haar)farbe['haar.'+haar]=haarFarbe;if(bart)farbe['bart.'+bart]=haarFarbe;
  // Statur: Größe 1,62–1,84 m, Breite unabhängig davon
  const gr=typ==='kelt'?.95+r()*.12:.93+r()*.10,br=(typ==='aufgebot'?.90+r()*.22:.94+r()*.14)*Math.sqrt(gr);
  return mann(kit,Object.assign({teile:T,farbe,sx:br,sy:gr,sz:br*(.95+r()*.12),ton:[ton+.44*r()*.3,ton2],hell:[hell,.75+r()*.4]},o));
}
return{start,kit,mann,mensch,setze,zeichne,zufall,json,b64,PAL,zeit,get F2(){return F2;}};
})();
