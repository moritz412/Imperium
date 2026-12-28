/* ===================== ECHTZEITSCHLACHT ===================== */
const BROLE={
  spear:{atk:5.5,def:9,chg:3,spd:2.3,mor:68,ratio:5},
  sword:{atk:8.5,def:6,chg:5,spd:2.5,mor:66,ratio:5},
  missile:{atk:3,def:3,chg:1,spd:2.7,mor:55,ratio:5,range:24,ratk:5.5,ammo:16},
  cav:{atk:7.5,def:5,chg:14,spd:5.4,mor:72,ratio:4},
  art:{atk:1.5,def:2,chg:0,spd:1.2,mor:55,ratio:12,range:46,ratk:16,ammo:30},
};
const ICON={spear:'<svg viewBox="0 0 12 12"><path d="M6 11V4M4 5l2-4 2 4z"/></svg>',sword:'<svg viewBox="0 0 12 12"><path d="M6 1v7M3 8h6M6 8v3"/></svg>',missile:'<svg viewBox="0 0 12 12"><path d="M4 1q7 5 0 10M4 1v10"/></svg>',cav:'<svg viewBox="0 0 12 12"><path d="M3 2v4a3 3 0 006 0V2"/></svg>',art:'<svg viewBox="0 0 12 12"><path d="M2 8l8-4M4 10.5a1.5 1.5 0 100-.01"/></svg>'};
const PAUSE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M9 6v12M15 6v12"/></svg>';
const PLAY_SVG='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linejoin="round"><path d="M8 5l11 7-11 7z"/></svg>';
const BW=34,BD=30;
let BATTLE=null,BUID=0;
const BGEO={body:new THREE.CylinderGeometry(0.15,0.26,1.0,8).translate(0,0.5,0),head:new THREE.SphereGeometry(0.16,8,6),horse:new THREE.BoxGeometry(0.42,0.55,1.15),tree:new THREE.ConeGeometry(1,2.8,10).translate(0,1.4,0),shield:new THREE.BoxGeometry(0.5,0.62,0.07),spear:new THREE.CylinderGeometry(0.025,0.025,1,5).translate(0,0.5,0),arrow:new THREE.BoxGeometry(0.05,0.05,0.8),ring:new THREE.RingGeometry(0.9,1,40).rotateX(-Math.PI/2),pole:new THREE.CylinderGeometry(0.05,0.05,3,4).translate(0,1.5,0),flag:new THREE.BoxGeometry(1,0.6,0.04)};
// Figuren aus Einzelteilen: Körper (Parteifarbe), Gliedmaßen mit Haut/Hose/Schuhen, Helm je Epoche, Pferd mit Beinen.
// sw/piv steuern das Schwingen von Armen und Beinen im Vertex-Shader (aAnim = Phase, Stärke je Figur).
function figMerge(parts){let n=0;const P=[],N=[],C=[],W=[],V=[],UV=[],K=[];const m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),col=new THREE.Color();
  for(const p of parts){let g=p.g.index?p.g.toNonIndexed():p.g.clone();m4.compose(new THREE.Vector3(...(p.p||[0,0,0])),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.r||[0,0,0]))),new THREE.Vector3(...(p.s||[1,1,1])));g.applyMatrix4(m4);
    const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;col.set(p.c||'#ffffff');for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(col.r,col.g,col.b);W.push(p.sw||0);V.push(p.piv||0);K.push(p.k||0);UV.push(ua&&!p.nouv?ua.getX(i):0.02,ua&&!p.nouv?ua.getY(i):0.5);}n+=pa.count;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setAttribute('sw',new THREE.Float32BufferAttribute(W,1));G.setAttribute('piv',new THREE.Float32BufferAttribute(V,1));G.setAttribute('kd',new THREE.Float32BufferAttribute(K,1));G.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));return G;}
const FIGU={uT:{value:0}};const _SELE=new THREE.Vector3(1.3,1.3,1.3);
const FIGMAT=new THREE.MeshLambertMaterial({vertexColors:true});
FIGMAT.onBeforeCompile=sh=>{sh.uniforms.uT=FIGU.uT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float sw;attribute float piv;attribute float kd;attribute vec2 aAnim;uniform float uT;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nif(sw!=0.0){float an=sw*aAnim.y*0.55*sin(uT*9.0+aAnim.x);float hv=fract(sin(aAnim.x*12.9898+0.7)*43758.5453);float still=1.0-min(aAnim.y,1.0);if(kd>0.5&&kd<1.5)an+=sign(sw)*(hv-0.5)*0.3*still;if(kd>1.5)an+=sign(sw)*((hv-0.5)*0.14+0.05*sin(uT*1.3+aAnim.x*3.0))*still;float yy=transformed.y-piv;float zz=transformed.z;transformed.y=piv+yy*cos(an)-zz*sin(an);transformed.z=yy*sin(an)+zz*cos(an);}');};
FIGMAT.customProgramCacheKey=()=>'figA2';
const FIGGEO=(()=>{const cyl=(a,b,h,s=7)=>new THREE.CylinderGeometry(a,b,h,s),sph=(r,w=8,h=6)=>new THREE.SphereGeometry(r,w,h),box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
  const SK='#c99a76',PA='#5d4c3b',SH='#33271d';
  // Verformung einer Grundform (Brustkorb, Schädel): fn(x,y,z) liefert neue Koordinaten
  const dform=(g,fn)=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const r=fn(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,r[0],r[1],r[2]);}g.computeVertexNormals();return g;};
  // Rumpf: Brust vorn gewölbt, Rücken flacher, Taille schmaler
  const torso=dform(new THREE.CylinderGeometry(0.165,0.135,0.42,10,2),(x,y,z)=>{const t=(y+0.21)/0.42;const w=0.88+0.12*t;return[x*w,y,z>0?z*(1+0.22*Math.max(0,t-0.35)):z*0.92];});
  const body=figMerge([{g:torso,p:[0,0.79,0],s:[1,1,0.72]},{g:cyl(0.14,0.21,0.24,10),p:[0,0.5,0],s:[1,1,0.8]},{g:sph(0.088,6,5),p:[0.175,0.96,0],s:[1,0.85,1]},{g:sph(0.088,6,5),p:[-0.175,0.96,0],s:[1,0.85,1]},{g:cyl(0.15,0.15,0.05,10),p:[0,0.62,0],s:[1,1,0.75],c:'#4a3a2a'},{g:new THREE.CylinderGeometry(0.075,0.11,0.06,10,1,true),p:[0,1.0,0],s:[1,1,0.85]}]);
  // Kopf: Schädel hinten voller, Kiefer schmaler, Kinn, flaches Gesicht; dazu Nase, Augen, Brauen, Ohren
  const skull=dform(sph(0.118,10,8),(x,y,z)=>{const r=0.118,ny=y/r;let X=x*0.9,Y=y*1.06,Z=z;if(ny<0){X*=1-0.24*(-ny);if(z>0)Z=z*(1-0.06*(-ny))+(ny<-0.45?0.012:0);}if(z<0&&ny>-0.2)Z=z*1.1;if(Z>0.075)Z=0.075+(Z-0.075)*0.55;return[X,Y,Z];});
  const head=[{g:skull,p:[0,1.14,0],c:SK},{g:new THREE.ConeGeometry(0.02,0.05,4),p:[0,1.098,0.097],r:[Math.PI/2-0.35,0,0],c:'#b8876a'},
    {g:box(0.022,0.013,0.008),p:[0.034,1.124,0.094],c:'#2a1d14'},{g:box(0.022,0.013,0.008),p:[-0.034,1.124,0.094],c:'#2a1d14'},{g:box(0.088,0.013,0.016),p:[0,1.138,0.09],c:'#8a5a3e'},{g:box(0.04,0.008,0.008),p:[0,1.068,0.088],c:'#8a4a3a'},
    {g:sph(0.026,4,3),p:[0.104,1.135,-0.005],s:[0.45,1,0.8],c:'#b8876a'},{g:sph(0.026,4,3),p:[-0.104,1.135,-0.005],s:[0.45,1,0.8],c:'#b8876a'}];
  const limb=figMerge([
    {g:cyl(0.058,0.045,0.42,6),p:[0.075,0.21,0],c:PA,sw:1,piv:0.44,k:1},{g:cyl(0.058,0.045,0.42,6),p:[-0.075,0.21,0],c:PA,sw:-1,piv:0.44,k:1},
    {g:box(0.085,0.05,0.17),p:[0.075,0.025,0.035],c:SH,sw:1,piv:0.44,k:1},{g:box(0.085,0.05,0.17),p:[-0.075,0.025,0.035],c:SH,sw:-1,piv:0.44,k:1},
    {g:cyl(0.047,0.04,0.4,6),p:[0.225,0.78,0],c:SK,sw:-0.7,piv:0.97,k:2},{g:cyl(0.047,0.04,0.4,6),p:[-0.225,0.78,0],c:SK,sw:0.7,piv:0.97,k:2},
    {g:sph(0.047,5,4),p:[0.225,0.56,0],c:SK,sw:-0.7,piv:0.97,k:2},{g:sph(0.047,5,4),p:[-0.225,0.56,0],c:SK,sw:0.7,piv:0.97,k:2},
    {g:cyl(0.05,0.058,0.09,6),p:[0,1.02,0],c:SK},...head]);
  const horse=figMerge([{g:cyl(0.2,0.2,0.95,9),p:[0,0.08,0],r:[Math.PI/2,0,0],s:[1,1,1.1]},{g:sph(0.21,8,6),p:[0,0.08,0.45]},{g:sph(0.2,8,6),p:[0,0.1,-0.45]},
    {g:cyl(0.09,0.13,0.5,7),p:[0,0.38,0.62],r:[0.75,0,0]},{g:box(0.14,0.14,0.36),p:[0,0.56,0.86],r:[0.5,0,0]},{g:box(0.04,0.08,0.05),p:[0.05,0.66,0.74]},{g:box(0.04,0.08,0.05),p:[-0.05,0.66,0.74]},
    {g:box(0.05,0.3,0.06),p:[0,0.45,0.55],r:[0.75,0,0],c:'#2a1d14'},{g:cyl(0.03,0.07,0.45,5),p:[0,-0.05,-0.62],r:[-0.6,0,0],c:'#2a1d14'},
    ...[[0.12,0.4,1],[-0.12,0.4,-1],[0.12,-0.38,-1],[-0.12,-0.38,1]].map(([x,z,w])=>({g:cyl(0.05,0.04,0.55,6),p:[x,-0.3,z],sw:w,piv:-0.05})),
    ...[[0.12,0.4,1],[-0.12,0.4,-1],[0.12,-0.38,-1],[-0.12,-0.38,1]].map(([x,z,w])=>({g:box(0.08,0.06,0.09),p:[x,-0.56,z+0.01],c:'#3a3028',sw:w,piv:-0.05}))]);
  const OC=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n,1,true,1.0,Math.PI*2-2.0);// vorn offen (Gesicht frei)
  const helm=e=>e===0?figMerge([{g:new THREE.SphereGeometry(0.135,12,6,0,Math.PI*2,0,Math.PI/2),p:[0,0.0,0]},{g:box(0.03,0.09,0.24),p:[0,0.15,-0.01],c:'#8a2a20'},{g:box(0.012,0.05,0.2),p:[0,0.21,-0.02],c:'#6a1a14'},{g:box(0.03,0.1,0.05),p:[0.118,-0.06,0.05],r:[0,0,0.12]},{g:box(0.03,0.1,0.05),p:[-0.118,-0.06,0.05],r:[0,0,-0.12]},{g:box(0.2,0.025,0.07),p:[0,-0.02,-0.13],r:[-0.5,0,0]},{g:sph(0.016,4,3),p:[0,0.135,0.0]}])
    :e===1?figMerge([{g:new THREE.ConeGeometry(0.135,0.17,10,1,true),p:[0,0.08,0]},{g:cyl(0.137,0.137,0.03,10),p:[0,0.0,0]},{g:box(0.02,0.1,0.02),p:[0,-0.05,0.13]},{g:OC(0.137,0.155,0.12,10),p:[0,-0.075,-0.01],c:'#9a9ea4'},...[0,1,2,3].map(k=>({g:box(0.012,0.17,0.012),p:[Math.sin(k*Math.PI/2)*0.1,0.06,Math.cos(k*Math.PI/2)*0.1],r:[Math.cos(k*Math.PI/2)*-0.6,0,Math.sin(k*Math.PI/2)*0.6],c:'#c9a038'}))])
    :e===2?figMerge([{g:new THREE.SphereGeometry(0.13,10,6,0,Math.PI*2,0,Math.PI/2),p:[0,0.01,0]},{g:cyl(0.23,0.23,0.02,12),p:[0,0.0,0]},{g:OC(0.128,0.15,0.13,10),p:[0,-0.075,-0.01],c:'#9a9ea4'}])
    :e===3?figMerge([{g:new THREE.SphereGeometry(0.13,10,6,0,Math.PI*2,0,Math.PI/2),p:[0,0.01,0]},{g:box(0.03,0.05,0.26),p:[0,0.13,0]},{g:cyl(0.2,0.2,0.02,12),p:[0,0.0,0],s:[1,1,0.7]},{g:box(0.025,0.08,0.06),p:[0.12,-0.06,0.04]},{g:box(0.025,0.08,0.06),p:[-0.12,-0.06,0.04]},{g:sph(0.03,5,4),p:[0,0.13,-0.12],s:[0.6,1.6,0.6],c:'#e8e2d4'}])
    :figMerge([{g:cyl(0.12,0.13,0.15,10),p:[0,0.07,0]},{g:box(0.25,0.02,0.12),p:[0,0.0,0.06]},{g:cyl(0.122,0.122,0.025,10),p:[0,0.135,0],c:'#c9a038'},{g:sph(0.028,6,4),p:[0,0.1,0.125],c:'#e8e2d4'},{g:cyl(0.02,0.03,0.1,5),p:[0,0.19,0.1],c:'#b32a22'}]);
  const gun=figMerge([{g:cyl(0.07,0.09,1.2,8),p:[0,0.35,0.15],r:[Math.PI/2-0.15,0,0],c:'#4a4440'},{g:box(0.3,0.12,0.9),p:[0,0.18,-0.1],c:'#5b4430'},{g:cyl(0.22,0.22,0.05,10),p:[0.2,0.22,-0.1],r:[0,0,Math.PI/2],c:'#4a3626'},{g:cyl(0.22,0.22,0.05,10),p:[-0.2,0.22,-0.1],r:[0,0,Math.PI/2],c:'#4a3626'}]);
  const engine=figMerge([{g:box(0.5,0.12,0.9),p:[0,0.2,0],c:'#5b4430'},{g:box(0.08,0.6,0.08),p:[0.18,0.5,-0.1],c:'#5b4430'},{g:box(0.08,0.6,0.08),p:[-0.18,0.5,-0.1],c:'#5b4430'},{g:box(0.06,0.06,1.1),p:[0,0.55,0.15],r:[-0.5,0,0],c:'#6b5238'},{g:cyl(0.2,0.2,0.05,8),p:[0.27,0.2,0.3],r:[0,0,Math.PI/2],c:'#4a3626'},{g:cyl(0.2,0.2,0.05,8),p:[-0.27,0.2,0.3],r:[0,0,Math.PI/2],c:'#4a3626'}]);
  // Kriegselefant: Rumpf, Kopf mit Rüssel, Stoßzähne, Ohren, vier Säulenbeine, Kampfturm
  const EG='#7f7a74',EG2='#6c6862',IV='#ece2cc',WD='#6a4a2c',CL='#8a2a20';
  const eleph=figMerge([{g:sph(0.5,14,10),p:[0,0.2,0],s:[0.72,0.8,1.25],c:EG},{g:sph(0.36,10,8),p:[0,0.32,-0.38],s:[0.95,0.9,0.8],c:EG2},{g:sph(0.32,10,8),p:[0,0.33,0.68],s:[1,1.05,0.9],c:EG},
    {g:box(0.08,0.4,0.3),p:[0.3,0.33,0.62],r:[0,0.35,0.1],c:EG2},{g:box(0.08,0.4,0.3),p:[-0.3,0.33,0.62],r:[0,-0.35,-0.1],c:EG2},
    {g:cyl(0.09,0.075,0.32,8),p:[0,0.18,0.92],r:[0.5,0,0],c:EG},{g:cyl(0.075,0.06,0.3,8),p:[0,-0.08,1.02],r:[0.12,0,0],c:EG},{g:cyl(0.06,0.045,0.28,8),p:[0,-0.34,1.05],r:[-0.25,0,0],c:EG},
    {g:new THREE.ConeGeometry(0.035,0.42,6),p:[0.12,0.04,0.98],r:[1.2,0,-0.15],c:IV},{g:new THREE.ConeGeometry(0.035,0.42,6),p:[-0.12,0.04,0.98],r:[1.2,0,0.15],c:IV},
    {g:sph(0.03,5,4),p:[0.11,0.36,0.93],c:'#1d1814'},{g:sph(0.03,5,4),p:[-0.11,0.36,0.93],c:'#1d1814'},
    {g:cyl(0.025,0.015,0.35,5),p:[0,0.05,-0.62],r:[-0.4,0,0],c:EG2},{g:sph(0.04,5,4),p:[0,-0.12,-0.68],s:[1,1.6,1],c:'#2a2420'},
    ...[[0.24,0.42,1],[-0.24,0.42,-1],[0.24,-0.4,-1],[-0.24,-0.4,1]].map(([x,z,w])=>({g:cyl(0.115,0.105,0.72,8),p:[x*0.9,-0.42,z],c:EG,sw:w*0.6,piv:-0.06})),
    ...[[0.24,0.42],[-0.24,0.42],[0.24,-0.4],[-0.24,-0.4]].map(([x,z])=>({g:cyl(0.12,0.12,0.05,8),p:[x*0.9,-0.79,z],c:'#d9d0bd'})),
    {g:box(0.86,0.06,0.9),p:[0,0.6,-0.02],c:CL},{g:box(0.5,0.3,0.55),p:[0,0.78,-0.05],c:WD},{g:box(0.54,0.04,0.59),p:[0,0.94,-0.05],c:'#4a3420'},
    ...[[0.23,0.22],[-0.23,0.22],[0.23,-0.32],[-0.23,-0.32]].map(([x,z])=>({g:cyl(0.018,0.018,0.32,4),p:[x,1.1,z],c:WD})),{g:new THREE.ConeGeometry(0.42,0.2,4),p:[0,1.32,-0.05],r:[0,Math.PI/4,0],c:CL}]);
  // Streitwagen: Plattform mit Brüstung, zwei Speichenräder, Deichsel, zwei kleine Pferde
  const WD2='#6b4a2c',WD3='#4a3220',HC='#5a3a24';
  const wheel=(x)=>[{g:new THREE.TorusGeometry(0.34,0.035,5,14),p:[x,-0.05,-0.25],r:[0,Math.PI/2,0],c:WD3},...[0,1,2,3].map(k=>({g:box(0.02,0.66,0.025),p:[x,-0.05,-0.25],r:[k*Math.PI/4,0,0],c:WD2})),{g:cyl(0.06,0.06,0.08,8),p:[x,-0.05,-0.25],r:[0,0,Math.PI/2],c:WD3}];
  const pony=(x)=>[{g:cyl(0.13,0.13,0.62,8),p:[x,0.02,0.75],r:[Math.PI/2,0,0],c:HC},{g:cyl(0.06,0.08,0.32,6),p:[x,0.22,1.1],r:[0.7,0,0],c:HC},{g:box(0.09,0.09,0.24),p:[x,0.34,1.24],r:[0.5,0,0],c:HC},
    ...[[0.07,0.98,1],[-0.07,0.98,-1],[0.07,0.52,-1],[-0.07,0.52,1]].map(([dx,z,w])=>({g:cyl(0.03,0.025,0.42,5),p:[x+dx,-0.3,z],c:HC,sw:w,piv:-0.1}))];
  const chariot=figMerge([{g:box(0.7,0.06,0.55),p:[0,0.08,-0.25],c:WD2},{g:box(0.7,0.3,0.04),p:[0,0.25,0.02],c:'#8a6a3a'},{g:box(0.04,0.3,0.55),p:[0.34,0.25,-0.25],c:'#8a6a3a'},{g:box(0.04,0.3,0.55),p:[-0.34,0.25,-0.25],c:'#8a6a3a'},
    ...wheel(0.4),...wheel(-0.4),{g:box(0.05,0.05,1.1),p:[0,0.05,0.5],c:WD3},{g:box(0.6,0.04,0.05),p:[0,0.12,1.0],c:WD3},...pony(0.18),...pony(-0.18)]);
  // Kamel: langer Rumpf mit Höcker und Sattel, S-förmiger Hals, schmaler Kopf, lange dünne Beine mit Knien und breiten Sohlen
  const CM='#b48c58',CM2='#9c7646',CMd='#6e5232',SD='#9a2a22',SD2='#d8b24a';
  const legC=([x,z,w])=>[{g:cyl(0.06,0.05,0.5,6),p:[x,-0.3,z],c:CM,sw:w,piv:-0.05},{g:sph(0.06,6,5),p:[x,-0.56,z],c:CM2,sw:w,piv:-0.05},{g:cyl(0.045,0.035,0.42,6),p:[x,-0.79,z],c:CM,sw:w,piv:-0.05},{g:box(0.11,0.04,0.13),p:[x,-1.0,z+0.02],c:CMd,sw:w,piv:-0.05}];
  const camel=figMerge([{g:sph(0.42,12,9),p:[0,0.1,0],s:[0.6,0.62,1.25],c:CM},{g:sph(0.27,10,8),p:[0,0.4,-0.04],s:[0.82,0.95,1.15],c:CM2},
    {g:box(0.52,0.05,0.56),p:[0,0.6,-0.04],c:SD},{g:box(0.54,0.02,0.58),p:[0,0.575,-0.04],c:SD2},{g:box(0.04,0.2,0.04),p:[0,0.72,0.2],c:CMd},{g:box(0.04,0.2,0.04),p:[0,0.72,-0.28],c:CMd},
    {g:cyl(0.1,0.14,0.52,7),p:[0,0.16,0.66],r:[1.15,0,0],c:CM},{g:cyl(0.075,0.1,0.48,7),p:[0,0.43,0.92],r:[0.18,0,0],c:CM},{g:box(0.13,0.13,0.3),p:[0,0.68,1.04],r:[0.25,0,0],c:CM2},
    {g:box(0.1,0.08,0.12),p:[0,0.62,1.2],r:[0.3,0,0],c:CMd},{g:box(0.03,0.06,0.03),p:[0.05,0.78,0.96],c:CM2},{g:box(0.03,0.06,0.03),p:[-0.05,0.78,0.96],c:CM2},
    {g:sph(0.02,4,3),p:[0.065,0.71,1.08],c:'#1d1814'},{g:sph(0.02,4,3),p:[-0.065,0.71,1.08],c:'#1d1814'},{g:box(0.012,0.012,0.5),p:[0,0.5,0.9],r:[0.9,0,0],c:SD},
    {g:cyl(0.025,0.015,0.38,5),p:[0,-0.02,-0.6],r:[-0.5,0,0],c:CM2},{g:sph(0.035,5,4),p:[0,-0.18,-0.7],s:[1,1.6,1],c:CMd},
    ...[[0.13,0.38,1],[-0.13,0.38,-1],[0.13,-0.36,-1],[-0.13,-0.36,1]].flatMap(legC)]);
  // Kopfbedeckungen nach Volk (ersetzen den Helm der Epoche in der Schlacht)
  const gear={
    turb:figMerge([{g:sph(0.14,10,7),p:[0,0.05,0],s:[1,0.72,1.02],c:'#e9e2d0'},{g:sph(0.12,8,6),p:[0,0.1,0],s:[1,0.6,1],c:'#d8cfb8'},{g:sph(0.025,5,4),p:[0,0.08,0.13],c:'#b32a22'}]),
    turbc:figMerge([{g:sph(0.14,10,7),p:[0,0.05,0],s:[1,0.72,1.02],c:'#d9822b'},{g:sph(0.12,8,6),p:[0,0.1,0],s:[1,0.6,1],c:'#c96f1f'},{g:sph(0.025,5,4),p:[0,0.08,0.13],c:'#2a8a4a'},{g:cyl(0.006,0.004,0.12,4),p:[0.03,0.2,0.08],r:[0.3,0,-0.3],c:'#f0e8d8'}]),
    fur:figMerge([{g:cyl(0.16,0.15,0.07,10),p:[0,0.02,0],c:'#5a4330'},{g:new THREE.ConeGeometry(0.115,0.2,8),p:[0,0.15,0],c:'#8a3a28'},{g:sph(0.022,5,4),p:[0,0.26,0],c:'#c9a35a'}]),
    feath:figMerge([{g:new THREE.TorusGeometry(0.125,0.025,5,12),p:[0,0.03,0],r:[Math.PI/2,0,0],c:'#1f8a7a'},...[-2,-1,0,1,2].map(k=>({g:box(0.02,0.24,0.008),p:[k*0.035,0.15,-0.02],r:[0,0,k*-0.25],c:['#c0281e','#2a8a3a','#e8c020','#2a5ab8','#c0281e'][k+2]}))]),
    band:figMerge([{g:new THREE.TorusGeometry(0.122,0.022,5,12),p:[0,0.03,0],r:[Math.PI/2,0,0],c:'#c9a038'},{g:sph(0.11,8,6,0,Math.PI*2,0,Math.PI/2),p:[0,0.0,0],c:'#1e1612'}])};
  return{body,limb,horse,eleph,chariot,camel,gear,helm:[0,1,2,3,4].map(helm),gun,engine};})();
// Welche Kopfbedeckung ein Volk in der Schlacht trägt
function gearOf(f){try{const c=facCul(f),e=ep();if(!c)return null;if(c==='indigen'&&e<=3)return'feath';if(c==='steppe'&&e<=3)return'fur';if(c==='indisch'&&e<=3)return'turbc';
  if((c==='afrikanisch'||c==='habescha')&&e<=3)return'band';if((c==='arabisch'||c==='persisch'||((c==='aegyptisch'||c==='semitisch'||c==='berber')&&e>=2))&&e>=1&&e<=3)return'turb';return null;}catch(err){return null;}}
const FIELDGEO=(()=>{const cyl=(a,b,h,s=7)=>new THREE.CylinderGeometry(a,b,h,s),sph=(r,w=7,h=5)=>new THREE.SphereGeometry(r,w,h),cone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s);
  const TR='#5a4330',D1='#2f4a26',D2='#3a5a2c',D3='#46682f';
  const pine=figMerge([{g:cyl(0.11,0.16,0.9,6),p:[0,0.45,0],c:TR},{g:cone(1.0,1.5,8),p:[0,1.35,0],c:D1},{g:cone(0.8,1.3,8),p:[0,2.0,0],c:D2},{g:cone(0.55,1.1,8),p:[0,2.6,0],c:D3}]);
  const oak=figMerge([{g:cyl(0.13,0.2,1.4,6),p:[0,0.7,0],c:TR},{g:cyl(0.06,0.08,0.7,5),p:[0.3,1.4,0],r:[0,0,-0.7],c:TR},{g:sph(0.95,8,6),p:[0,2.05,0],c:D2},{g:sph(0.72,7,5),p:[0.62,1.75,0.2],c:D1},{g:sph(0.68,7,5),p:[-0.55,1.85,-0.3],c:D3},{g:sph(0.6,7,5),p:[0.1,2.65,0.1],c:D3}]);
  const rock=figMerge([{g:new THREE.DodecahedronGeometry(0.45,0),s:[1,0.6,0.85],c:'#8a857a'},{g:new THREE.DodecahedronGeometry(0.28,0),p:[0.38,-0.05,0.12],s:[1,0.7,1],c:'#7a756b'}]);
  const bush=figMerge([{g:sph(0.38,7,5),p:[0,0.25,0]},{g:sph(0.3,6,5),p:[0.32,0.18,0.1]},{g:sph(0.28,6,5),p:[-0.28,0.2,-0.12]}]);
  const tuft=figMerge([{g:cone(0.05,0.32,3),p:[0,0.16,0],r:[0.15,0,0.1]},{g:cone(0.05,0.28,3),p:[0.07,0.14,0.02],r:[-0.1,0,-0.3]},{g:cone(0.05,0.26,3),p:[-0.06,0.13,-0.03],r:[0.2,0,0.35]}]);
  const shadow=new THREE.CircleGeometry(0.3,10).rotateX(-Math.PI/2);
  return{pine,oak,rock,bush,tuft,shadow};})();
const FIELDMAT=new THREE.MeshLambertMaterial({vertexColors:true});
const SHADOWMAT=new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:0.2,depthWrite:false});
// Feine Bodentextur: wiederholtes Rauschen auf der großen Geländetextur
const GDETAIL=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  for(let i=0;i<2600;i++){const v=Math.floor(90+Math.random()*90);x.fillStyle=`rgba(${v},${v},${v},0.55)`;const px=Math.random()*N,py=Math.random()*N,r=0.6+Math.random()*1.8;for(const dx of[-N,0,N])for(const dy of[-N,0,N]){x.beginPath();x.arc(px+dx,py+dy,r,0,6.283);x.fill();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
function seasonize(mat,broad,map){mat.onBeforeCompile=sh=>{sh.uniforms.uSea=TU.uSea;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSea;').replace('#include <color_fragment>',`#include <color_fragment>
  {float gd=diffuseColor.g-max(diffuseColor.r,diffuseColor.b);if(gd>0.025){float L=dot(diffuseColor.rgb,vec3(0.33));
   if(uSea>1.5&&uSea<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.66,0.4,0.14)*(0.55+L*1.5),${broad?'0.6':'0.06'});
   else if(uSea>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,${broad?'vec3(0.40,0.34,0.28)*(0.7+L)':'vec3(0.88,0.91,0.95)'},${broad?'0.75':'0.3'});
   else if(uSea<0.5)diffuseColor.rgb*=vec3(0.95,1.07,0.92);}${map?'float L2=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(L2)*vec3(1.06,1.0,0.82),0.24)*vec3(0.9,0.86,0.8);':''}}`);};mat.customProgramCacheKey=()=>'sea'+(broad?1:0)+(map?'m':'');return mat;}
seasonize(FIELDMAT,true);const FIELDMATP=seasonize(new THREE.MeshLambertMaterial({vertexColors:true}),false);
const FIGTEX=(()=>{const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=2;return t;};
  // Stoff: Falten, Saum, Gürtelkante
  const cloth=mk(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){const g=x.createLinearGradient(i,0,i+4,0);g.addColorStop(0,'rgba(0,0,0,0.0)');g.addColorStop(0.5,'rgba(0,0,0,0.16)');g.addColorStop(1,'rgba(0,0,0,0.0)');x.fillStyle=g;x.fillRect(i,0,4,h);}
    x.fillStyle='rgba(0,0,0,0.28)';x.fillRect(0,h-5,w,3);x.fillStyle='rgba(255,236,190,0.5)';x.fillRect(0,h-3,w,2);for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*0.06})`;x.fillRect(Math.random()*w,Math.random()*h,1,2);}});
  // Schild: Rand, Buckel-Kreuz und Flügelmotiv (eigenes Motiv)
  const shield=mk(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,0.18)';x.fillRect(0,0,w,h);x.fillStyle='#a8a8a8';x.fillRect(8,8,w-16,h-16);
    x.strokeStyle='#fff6d8';x.lineWidth=5;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#fff6d8';x.fillRect(w/2-4,14,8,h-28);x.fillRect(14,h/2-4,w-28,8);
    x.beginPath();for(const s of[-1,1]){x.moveTo(w/2,h/2);x.quadraticCurveTo(w/2+s*30,h/2-34,w/2+s*44,h/2-14);x.quadraticCurveTo(w/2+s*26,h/2-8,w/2,h/2);x.moveTo(w/2,h/2);x.quadraticCurveTo(w/2+s*30,h/2+34,w/2+s*44,h/2+14);x.quadraticCurveTo(w/2+s*26,h/2+8,w/2,h/2);}x.fill();
    x.fillStyle='#d9c27a';x.beginPath();x.arc(w/2,h/2,9,0,6.283);x.fill();x.strokeStyle='rgba(60,40,20,0.7)';x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);});
  return{cloth,shield};})();
const FIGMATB=new THREE.MeshLambertMaterial({vertexColors:true,map:FIGTEX.cloth});
const SHMAT=new THREE.MeshLambertMaterial({map:FIGTEX.shield,side:THREE.DoubleSide});
const SHGEO=(()=>{const g=new THREE.CylinderGeometry(0.44,0.44,0.66,12,1,true,-0.6,1.2);g.translate(0,0,-0.4);const b=new THREE.SphereGeometry(0.06,8,6);b.translate(0,0,0.07);
  const m=THREE.BufferGeometryUtils?null:null;return figMerge([{g},{g:b,nouv:true,c:'#d9c27a'}]);})();
const WPNGEO={sword:figMerge([{g:new THREE.BoxGeometry(0.035,0.5,0.012),p:[0,0.33,0],c:'#c9ccd0'},{g:new THREE.BoxGeometry(0.13,0.025,0.03),p:[0,0.08,0],c:'#8a6a3a'},{g:new THREE.CylinderGeometry(0.018,0.018,0.11,5),p:[0,0.02,0],c:'#4a3424'},{g:new THREE.SphereGeometry(0.025,5,4),p:[0,-0.04,0],c:'#8a6a3a'}]),
  bow:figMerge([{g:new THREE.TorusGeometry(0.34,0.014,4,12,Math.PI*0.8),r:[0,Math.PI/2,Math.PI/2+Math.PI*0.1],c:'#6b4a2a'},{g:new THREE.CylinderGeometry(0.004,0.004,0.65,3),p:[0,0,-0.1],c:'#ddd'}])};
// ---------- Detaillierter Feldherr (prozedural, eigene Texturen) ----------
// Detaillierte Geschütze, prozedural (Torsion, Bombarde, Feldkanone, Napoleonische Kanone)
const GUNLIB=(()=>{const T=THREE;
  const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;};
  const tx=(c,r)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(r)t.repeat.set(r[0],r[1]);t.anisotropy=4;return t;};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const wood=(base,dark)=>cv(128,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=`rgba(${dark},${rnd(0.08,0.3)})`;x.lineWidth=rnd(0.5,2.2);x.beginPath();let px=rnd(0,w);x.moveTo(px,0);for(let y=0;y<=h;y+=16){px+=rnd(-2,2);x.lineTo(px,y);}x.stroke();}
    for(let i=0;i<5;i++){const cx=rnd(10,w-10),cy=rnd(10,h-10);x.strokeStyle=`rgba(${dark},0.35)`;for(let r=2;r<9;r+=2){x.beginPath();x.ellipse(cx,cy,r*0.6,r*1.6,0,0,7);x.stroke();}}});
  const metal=(base,spots,n)=>cv(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<(n||400);i++){x.fillStyle=`rgba(${spots[Math.floor(Math.random()*spots.length)]},${rnd(0.04,0.18)})`;const r=rnd(0.5,4);x.beginPath();x.arc(rnd(0,w),rnd(0,h),r,0,7);x.fill();}});
  const rope=cv(64,128,(x,w,h)=>{x.fillStyle='#a88c5c';x.fillRect(0,0,w,h);for(let y=-w;y<h+w;y+=6){x.strokeStyle='rgba(60,40,15,0.55)';x.lineWidth=2;x.beginPath();x.moveTo(0,y);x.lineTo(w,y+w*0.5);x.stroke();x.strokeStyle='rgba(255,240,200,0.25)';x.lineWidth=1;x.beginPath();x.moveTo(0,y+2);x.lineTo(w,y+2+w*0.5);x.stroke();}});
  const P=o=>matteM(new T.MeshPhongMaterial(o));
  const mk={};
  function mats(){if(mk.done)return mk;
    const wA=wood('#7a5534','40,22,8'),wB=wood('#6b3f22','30,15,5'),wC=wood('#5e6248','30,32,20'),br=metal('#8c7548',['70,50,20','190,160,100','60,75,50'],600),ir=metal('#3d3d3e',['20,20,20','110,80,60','90,90,95'],600),wr=metal('#4a4038',['30,25,20','120,70,40','80,60,50'],700);
    Object.assign(mk,{done:1,
      wood:P({map:tx(wA,[1,2]),bumpMap:tx(wA,[1,2]),bumpScale:0.02,shininess:12,specular:'#2a2018'}),
      woodR:P({map:tx(wB,[1,2]),bumpMap:tx(wB,[1,2]),bumpScale:0.02,shininess:14,specular:'#2a2018'}),
      paint:P({map:tx(wC,[1,2]),bumpMap:tx(wC,[1,2]),bumpScale:0.01,shininess:18,specular:'#333'}),
      bronze:P({map:tx(br,[2,2]),bumpMap:tx(br,[2,2]),bumpScale:0.01,color:'#bfae92',specular:'#7a6238',shininess:45}),
      iron:P({map:tx(ir,[2,2]),bumpMap:tx(ir,[2,2]),bumpScale:0.015,specular:'#555',shininess:18}),
      wiron:P({map:tx(wr,[2,3]),bumpMap:tx(wr,[2,3]),bumpScale:0.03,specular:'#555',shininess:20}),
      rope:P({map:tx(rope,[1,3]),bumpMap:tx(rope,[1,3]),bumpScale:0.03,shininess:4}),
      black:P({color:'#0c0b0a',shininess:2}),ball:P({color:'#2a2a2c',specular:'#999',shininess:70}),cloth:P({color:'#8a7a5a',shininess:3})});return mk;}
  // Hilfen
  function add(g,geo,m,p,r,s){const o=new T.Mesh(geo,m);if(p)o.position.set(p[0],p[1],p[2]);if(r)o.rotation.set(r[0],r[1],r[2]);if(s)o.scale.set(s[0],s[1],s[2]);g.add(o);return o;}
  const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||12);
  function beam(g,m,a,b,w,h){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),o=new T.Mesh(box(w,h,L),m);o.position.copy(A).add(B).multiplyScalar(0.5);o.lookAt(B);g.add(o);return o;}
  function rod(g,m,a,b,r,n){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),o=new T.Mesh(cyl(r,r,L,n||6),m);o.position.copy(A).add(B).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(o);return o;}
  // Speichenrad, Achse entlang x, Mittelpunkt im Ursprung
  function wheel(r,sp,mw,mi,lo){const g=new T.Group();const seg=lo?16:30;
    add(g,new T.TorusGeometry(r*0.9,r*0.075,lo?4:6,seg),mw,null,[0,Math.PI/2,0],[1,1,1.6]);
    add(g,new T.TorusGeometry(r*0.985,r*0.035,4,seg),mi,null,[0,Math.PI/2,0],[1,1,2.6]);
    add(g,cyl(r*0.15,r*0.17,r*0.42,lo?8:12),mw,null,[0,0,Math.PI/2]);add(g,cyl(r*0.09,r*0.09,r*0.52,8),mi,null,[0,0,Math.PI/2]);
    for(const sx of[-1,1])add(g,cyl(r*0.175,r*0.175,r*0.03,12),mi,[sx*r*0.13,0,0],[0,0,Math.PI/2]);
    for(let i=0;i<sp;i++){const a=i/sp*Math.PI*2;const s=new T.Mesh(cyl(r*0.028,r*0.04,r*0.75,5),mw);s.position.set(0,Math.cos(a)*r*0.5,Math.sin(a)*r*0.5);s.rotation.x=a;g.add(s);}
    return g;}
  function lathe(pts,seg){return new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||20);}
  // Bronzerohr: Profil entlang y, danach auf z gedreht. L Länge, R Bodenradius
  function barrel(M,L,R,howitzer){const g=new T.Group();const pr=[[0,-0.1*R],[0.35*R,-0.1*R],[0.4*R,0.05*R],[0.25*R,0.2*R],[0.3*R,0.35*R],[0.55*R,0.42*R],[0.98*R,0.5*R],[R,0.62*R],[R*1.06,0.68*R],[R*1.06,0.78*R],[R*0.97,0.82*R]];
    const len=L,ys=[0.82*R];const add2=(r,y)=>pr.push([r,y]);
    if(howitzer){add2(R*0.95,len*0.45);add2(R*1.02,len*0.47);add2(R*1.02,len*0.52);add2(R*0.9,len*0.54);add2(R*0.88,len*0.92);add2(R*1.0,len*0.95);add2(R*1.0,len);add2(R*0.62,len);add2(R*0.62,len*0.97);add2(0,len*0.97);}
    else{add2(R*0.94,len*0.33);add2(R*1.0,len*0.35);add2(R*1.0,len*0.38);add2(R*0.86,len*0.4);add2(R*0.72,len*0.86);add2(R*0.74,len*0.88);add2(R*0.68,len*0.9);add2(R*0.8,len*0.95);add2(R*0.84,len*0.975);add2(R*0.84,len);add2(R*0.4,len);add2(R*0.4,len*0.97);add2(0,len*0.97);}
    const b=add(g,lathe(pr,22),M.bronze,null,[Math.PI/2,0,0]);
    add(g,new T.SphereGeometry(R*0.26,10,8),M.bronze,[0,0,-0.2*R]);
    add(g,new T.CircleGeometry(howitzer?R*0.6:R*0.39,14),M.black,[0,0,len*0.995]);
    // Schildzapfen
    add(g,cyl(R*0.32,R*0.32,R*2.9,10),M.bronze,[0,0,len*0.42-0.05],[0,0,Math.PI/2]);
    if(!howitzer){for(const sx of[-1,1]){const d=new T.Mesh(new T.TorusGeometry(R*0.28,R*0.08,5,10,Math.PI),M.bronze);d.position.set(sx*R*0.3,R*0.98,len*0.42);d.rotation.set(0,Math.PI/2,0);g.add(d);}}
    return g;}
  function shot(g,M,x,z,n){const r=0.07;let k=0;for(let l=0;l<3;l++)for(let i=0;i<3-l;i++)for(let j=0;j<3-l;j++){if(k++>=n)return;add(g,new T.SphereGeometry(r,8,6),M.ball,[x+(i-(2-l)/2)*r*2,r+l*r*1.6,z+(j-(2-l)/2)*r*2]);}}
  // Feldkanone (em: Holzlafette rotbraun, np: Blocklafette lackiert)
  function fieldGun(np,lo){const M=mats(),g=new T.Group(),wh=new T.Group(),W=np?M.paint:M.woodR,R=0.68;g.userData.wheels=wh;wh.userData.r=R;wh.position.set(0,R,0);g.add(wh);
    for(const sx of[-1,1]){const w=wheel(R,np?14:12,W,M.iron,lo);w.position.x=sx*0.66;wh.add(w);}
    add(g,box(1.12,0.13,0.14),W,[0,R,0]);add(g,cyl(0.05,0.05,1.5,8),M.iron,[0,R,0],[0,0,Math.PI/2]);
    const fy=R+0.2,ry=0.12,fz=0.35,rz=np?-2.3:-2.2;
    if(np){beam(g,W,[0,fy,fz],[0,ry,rz],0.3,0.26);beam(g,M.iron,[0,ry-0.02,rz+0.15],[0,ry+0.02,rz-0.04],0.32,0.06);add(g,new T.TorusGeometry(0.08,0.018,5,10),M.iron,[0,ry+0.15,rz+0.15],[Math.PI/2,0,0]);
      for(const sx of[-1,1])beam(g,W,[sx*0.17,fy+0.1,fz+0.05],[sx*0.17,fy-0.05,-0.6],0.06,0.32);
      {const ty=fy+(ry-fy)*((-1.05-fz)/(rz-fz))+0.3;add(g,box(0.4,0.32,0.36),W,[0,ty,-1.05],[0.25,0,0]);for(const sx of[-1,1])add(g,box(0.03,0.34,0.38),M.iron,[sx*0.21,ty,-1.05],[0.25,0,0]);}}
    else{for(const sx of[-1,1]){beam(g,W,[sx*0.21,fy,fz],[sx*0.17,ry,rz],0.09,0.32);beam(g,M.iron,[sx*0.265,fy+0.02,fz-0.2],[sx*0.225,fy-0.2,-0.6],0.015,0.05);}
      for(const z of[-0.4,-1.1,-1.8]){const t=(z-fz)/(rz-fz);add(g,box(0.4,0.18,0.12),W,[0,fy+(ry-fy)*t,z]);}
      beam(g,M.iron,[0,ry-0.03,rz+0.05],[0,ry+0.1,rz-0.08],0.42,0.04);}
    const gb=barrel(M,np?1.7:1.95,np?0.15:0.17,false);gb.position.set(0,R+0.38,np?0.05:0.0);gb.rotation.x=-0.04;gb.position.z-=(np?1.7:1.95)*0.42-0.05;g.add(gb);
    for(const sx of[-1,1])add(g,box(0.08,0.22,0.24),M.iron,[sx*0.24,R+0.36,0]);
    add(g,box(0.18,0.08,0.4),W,[0,R+0.15,-0.55]);add(g,cyl(0.035,0.035,0.3,6),M.iron,[0,R+0.25,-0.62]);
    rod(g,M.wood,[-0.36,0.3,0.0],[-0.32,0.12,-2.0],0.022);add(g,cyl(0.07,0.07,0.2,8),M.cloth,[-0.36,0.31,0.08],[Math.PI/2-0.09,0,0]);
    add(g,cyl(0.11,0.09,0.22,10),M.wood,[0.42,0.11,-1.3]);for(const y of[0.04,0.18])add(g,new T.TorusGeometry(0.105,0.01,4,12),M.iron,[0.42,y,-1.3],[Math.PI/2,0,0]);
    shot(g,M,1.05,-0.6,np?10:14);return g;}
  // Bombarde auf Holzbett
  function bombard(lo){const M=mats(),g=new T.Group();
    for(const sx of[-1,1])add(g,box(0.18,0.28,2.9),M.wood,[sx*0.38,0.14,-0.2]);for(const z of[-1.4,-0.4,0.6])add(g,box(0.94,0.12,0.2),M.wood,[0,0.32,z]);
    add(g,box(0.6,0.22,1.6),M.wood,[0,0.48,0.3],[0.06,0,0]);
    const b=new T.Group();b.position.set(0,0.8,-0.2);b.rotation.x=-0.05;g.add(b);
    add(b,cyl(0.3,0.3,1.7,lo?14:22),M.wiron,[0,0,0.85],[Math.PI/2,0,0]);add(b,cyl(0.2,0.24,0.75,lo?12:18),M.wiron,[0,-0.06,-0.35],[Math.PI/2,0,0]);
    add(b,new T.CircleGeometry(0.22,16),M.black,[0,0,1.705]);add(b,new T.TorusGeometry(0.26,0.045,5,lo?14:22),M.wiron,[0,0,1.7]);
    for(let i=0;i<9;i++)add(b,new T.TorusGeometry(0.305,0.03,4,lo?14:22),M.iron,[0,0,0.05+i*0.2]);for(let i=0;i<3;i++)add(b,new T.TorusGeometry(0.235,0.03,4,16),M.iron,[0,-0.05,-0.6+i*0.25]);
    for(const z of[0.2,0.95]){const r=new T.Mesh(new T.TorusGeometry(0.34,0.035,5,16,Math.PI),M.rope);r.position.set(0,0,z);r.rotation.set(0,0,Math.PI);b.add(r);}
    for(const sx of[-1,1]){rod(g,M.wood,[sx*0.5,0,-1.75],[sx*0.45,1.0,-1.55],0.07,6);}add(g,box(1.2,0.3,0.22),M.wood,[0,0.75,-1.62],[-0.2,0,0]);
    add(g,box(0.7,0.12,0.3),M.wood,[0,0.08,1.2]);
    shot(g,{ball:P({color:'#8a8478',shininess:4})},0.95,-0.5,6);
    add(g,cyl(0.16,0.14,0.35,10),M.wood,[-0.9,0.17,-0.9]);for(const y of[0.06,0.28])add(g,new T.TorusGeometry(0.155,0.012,4,14),M.iron,[-0.9,y,-0.9],[Math.PI/2,0,0]);
    return g;}
  // Torsionsgeschütz (Ballista) auf Dreibein
  function ballista(lo){const M=mats(),g=new T.Group();const H=1.05;
    add(g,cyl(0.07,0.09,H,8),M.wood,[0,H/2,0]);for(let i=0;i<3;i++){const a=i/3*Math.PI*2+Math.PI/3;rod(g,M.wood,[0,H*0.45,0],[Math.sin(a)*0.75,0.02,Math.cos(a)*0.75],0.045,6);}
    add(g,cyl(0.12,0.12,0.1,10),M.bronze,[0,H+0.02,0]);
    const s=new T.Group();s.position.set(0,H+0.12,0);s.rotation.x=-0.08;g.add(s);
    add(s,box(0.14,0.12,2.0),M.wood,[0,0,-0.35]);add(s,box(0.06,0.04,1.9),M.woodR,[0,0.08,-0.3]);
    add(s,box(0.62,0.1,0.18),M.wood,[0,-0.2,0.45]);add(s,box(0.62,0.1,0.18),M.wood,[0,0.32,0.45]);for(const sx of[-0.31,-0.1,0.1,0.31])add(s,box(0.06,0.52,0.16),M.wood,[sx,0.06,0.45]);
    for(const sx of[-0.2,0.2]){add(s,cyl(0.075,0.075,0.5,10),M.rope,[sx,0.06,0.45]);for(const y of[-0.26,0.38])add(s,cyl(0.09,0.09,0.04,12),M.bronze,[sx,y,0.45]);
      const arm=rod(s,M.wood,[sx,0.06,0.45],[sx*3.4,0.06,0.15],0.03,6);}
    rod(s,M.rope,[-0.68,0.06,0.15],[0,0.1,-0.55],0.008,4);rod(s,M.rope,[0.68,0.06,0.15],[0,0.1,-0.55],0.008,4);
    add(s,box(0.18,0.08,0.24),M.bronze,[0,0.12,-0.55]);rod(s,M.wood,[0,0.15,-0.5],[0,0.15,0.7],0.016,5);add(s,new T.ConeGeometry(0.03,0.12,6),M.iron,[0,0.15,0.75],[Math.PI/2,0,0]);
    add(s,cyl(0.05,0.05,0.4,8),M.wood,[0,0.02,-1.25],[0,0,Math.PI/2]);for(const sx of[-1,1])add(s,box(0.03,0.22,0.03),M.wood,[sx*0.22,0.02,-1.25]);
    add(s,box(0.3,0.22,0.03),M.bronze,[0,0.06,0.56]);for(const sx of[-1,1])rod(s,M.wood,[sx*0.68,0.06,0.15],[sx*0.7,0.06,0.05],0.022,5);
    const bolts=new T.Group();g.add(bolts);for(let i=0;i<5;i++)rod(g,M.wood,[0.55+i*0.04,0.03,-0.4],[0.55+i*0.04,0.03,0.5],0.012,4);
    return g;}
  function build(ty,lo){const g=ty==='np'||ty==='np_h'?fieldGun(true,lo):ty==='em'?fieldGun(false,lo):ty==='kn'?bombard(lo):ballista(lo);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
  return{build};})();

// ---------- Geschütze in der Schlacht ----------
const GUNT={};
function gunTy(u){return(u.ref&&u.ref.v==='torsion')||ep()<=1?'tor':ep()===2?'kn':ep()===3?'em':'np';}
function gunTemplate(ty){if(GUNT[ty])return GUNT[ty];const g=GUNLIB.build(ty,true);g.updateMatrixWorld(true);const wh=g.userData.wheels||null;
  const inW=o=>{for(let p=o;p;p=p.parent)if(p===wh)return true;return false;};const by=new Map(),inv=new THREE.Matrix4(),wp=wh?wh.position.clone():null;
  g.traverse(o=>{if(!o.isMesh)return;const w=wh&&inW(o);let ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();ge.applyMatrix4(o.matrixWorld);if(w)ge.translate(-wp.x,-wp.y,-wp.z);
    if(!ge.attributes.uv)ge.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count*2),2));const k=(w?'w':'b')+o.material.uuid;if(!by.has(k))by.set(k,{w,m:o.material,L:[]});by.get(k).L.push(ge);});
  const parts=[];for(const{w,m,L}of by.values()){let n=0;for(const x of L)n+=x.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const x of L){P.set(x.attributes.position.array,o*3);N.set(x.attributes.normal.array,o*3);U.set(x.attributes.uv.array,o*2);o+=x.attributes.position.count;x.dispose();}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.computeBoundingSphere();G.userData.keep=1;parts.push({geo:G,mat:m,w});}
  return GUNT[ty]={parts,wp,wr:wh?wh.userData.r:0};}
const _GS=new THREE.Vector3(0.9,0.9,0.9),_GM=new THREE.Matrix4(),_GW=new THREE.Matrix4(),_GQ=new THREE.Quaternion(),_GE=new THREE.Euler(),_GP=new THREE.Vector3();
function gunBuild(B){B.guns={};B.gunList=[];const cnt={};for(const u of B.units)if(u.role==='art'){u.gty=gunTy(u);for(const g of u.alive){g.gk=cnt[u.gty]=(cnt[u.gty]||0);cnt[u.gty]++;g.gt=u.gty;g.wa=0;g.px=g.x;g.pz=g.z;B.gunList.push({g,u});}}
  for(const ty in cnt){const T0=gunTemplate(ty),n=cnt[ty];B.guns[ty]={T:T0,meshes:T0.parts.map(p=>{const m=new THREE.InstancedMesh(p.geo,p.mat,n);m.frustumCulled=false;m.userData.w=p.w;for(let i=0;i<n;i++){m.setMatrixAt(i,ZERO);m.setColorAt(i,_C.set('#ffffff'));}B.scene.add(m);return m;})};}}
function gunFrame(B){if(!B.gunList||!B.gunList.length)return;
  for(const{g,u}of B.gunList){const G=B.guns[g.gt];if(!G)continue;const T0=G.T;let rc=0;
    if(g.dead){if(g.deadSet)continue;g.deadSet=1;}
    else{const t=u.lastShot!=null?B.t-u.lastShot:9;rc=t<0?0:t<0.07?t/0.07:Math.max(0,1-(t-0.07)/1.3);rc=g.gt==='tor'?0:rc*rc*(g.gt==='kn'?0.25:0.6);
      const dm=Math.hypot(g.x-g.px,g.z-g.pz);if(T0.wr)g.wa+=(dm+Math.abs(rc-(g.rc||0)))/T0.wr*(rc<(g.rc||0)?1:-1);g.px=g.x;g.pz=g.z;g.rc=rc;}
    const y=gh(g.x,g.z);_GQ.setFromEuler(_GE.set(g.dead?0.25:0,u.th+(g.dead?0.6:0),g.dead?0.35:0,'YXZ'));_GM.compose(_GP.set(g.x,y,g.z),_GQ,_GS);_GM.multiply(_GW.makeTranslation(0,0,-rc));
    for(const m of G.meshes){if(m.userData.w){_DM2.copy(_GM).multiply(_GW.makeTranslation(T0.wp.x,T0.wp.y,T0.wp.z)).multiply(_GW.makeRotationX(g.wa));m.setMatrixAt(g.gk,_DM2);}else m.setMatrixAt(g.gk,_GM);
      if(g.dead){m.setColorAt(g.gk,_C.set('#5a5550'));m.instanceColor.needsUpdate=true;}m.instanceMatrix.needsUpdate=true;}}}
// Detaillierter Feldherr, prozedural (Y oben, Front +Z, Höhe ~1,8)
var FIGKLEIN;   // gesetzt, solange Figuren für die Karte gebaut werden: dort zählt nur die mittlere Farbe
function buildHero(opt){opt=opt||{};const TAU=Math.PI*2,TY=opt.type,LEG=TY==='leg',HOP=TY==='hop',BARB=TY==='barb',KN=TY==='kn',EM=TY==='em',NP=TY==='np',CL=KN||EM||NP,GUN=EM||NP,SOL=LEG||HOP||BARB||KN||EM||NP,ARCH=!!opt.archer,OR=!!opt.orient,CAV=!!opt.cav,F=opt.lo?(opt.F||0.34):1,R0=THREE,rs=(n,m)=>Math.max(m,Math.round(n*F));
  const T=F===1?THREE:Object.assign(Object.create(THREE),{SphereGeometry:function(r,w,h,a,b,c,d){return new R0.SphereGeometry(r,rs(w||8,5),rs(h||6,3),a,b,c,d);},
    CylinderGeometry:function(a,b,h,s,hs,o,ts,tl){return new R0.CylinderGeometry(a,b,h,rs(s||8,4),1,o,ts,tl);},TorusGeometry:function(r,t,a,b,arc){return new R0.TorusGeometry(r,t,rs(a||8,3),rs(b||12,6),arc);},
    LatheGeometry:function(p,seg,a,b){return new R0.LatheGeometry(p,rs(seg||12,6),a,b);},PlaneGeometry:function(w,h,a,b){return new R0.PlaneGeometry(w,h,rs(a||1,1),rs(b||1,1));},ConeGeometry:function(r,h,s,hs,o,a,b){return new R0.ConeGeometry(r,h,rs(s||8,4),1,o,a,b);}});
  const cloakCol=opt.cloak||'#8e1c1c',crestCol=opt.crest||'#a3161a';
  // ---------- Texturen ----------
  function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];}
  function noise(x,w,h,a,n,sz){if(FIGKLEIN)return;for(let i=0;i<n;i++){const v=Math.random();x.fillStyle=`rgba(${v>0.5?255:0},${v>0.5?255:0},${v>0.5?255:0},${Math.random()*a})`;const s=sz*(0.5+Math.random());x.fillRect(Math.random()*w,Math.random()*h,s,s);}}
  function normalFrom(hc,str){if(FIGKLEIN)return new T.CanvasTexture(FIGKLEIN);const w=hc.width,h=hc.height,src=hc.getContext('2d').getImageData(0,0,w,h).data,[c,x]=cv(w,h),o=x.createImageData(w,h),d=o.data;
    const H=(i,j)=>src[(((j+h)%h)*w+((i+w)%w))*4]/255;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(H(i+1,j)-H(i-1,j))*str,dy=(H(i,j+1)-H(i,j-1))*str,l=Math.hypot(dx,dy,1),k=(j*w+i)*4;d[k]=(-dx/l*0.5+0.5)*255;d[k+1]=(dy/l*0.5+0.5)*255;d[k+2]=(1/l*0.5+0.5)*255;d[k+3]=255;}
    x.putImageData(o,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
  function tex(c,rep){const t=new T.CanvasTexture(c);t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return t;}
  // Mäander (eigene Zeichnung) entlang einer Linie
  function meander(x,x0,y0,len,s,col){x.strokeStyle=col;x.lineWidth=s*0.18;x.beginPath();for(let k=0;k*s<len;k++){const X=x0+k*s;x.moveTo(X,y0+s*0.8);x.lineTo(X,y0);x.lineTo(X+s*0.8,y0);x.lineTo(X+s*0.8,y0+s*0.55);x.lineTo(X+s*0.3,y0+s*0.55);x.lineTo(X+s*0.3,y0+s*0.3);}x.stroke();}
  // Bronze (Kürass): Grundfarbe + Gravur als Relief
  const BR=(()=>{const W=1024,Hh=512,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);
    const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#6e5428');g.addColorStop(0.5,'#b08c4c');g.addColorStop(1,'#7d6030');x.fillStyle=g;x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.08,9000,2);
    hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    const both=(f)=>{f(x,'rgba(240,210,140,0.85)');f(hx,'#e0e0e0');};
    // Brustmedaillon und Ranken vorne (u=0.5)
    both((X,col)=>{X.strokeStyle=col;X.lineWidth=5;X.beginPath();X.arc(W*0.5,Hh*0.36,34,0,TAU);X.stroke();X.lineWidth=3;for(let k=0;k<12;k++){const a=k/12*TAU;X.beginPath();X.moveTo(W*0.5+Math.cos(a)*10,Hh*0.36+Math.sin(a)*10);X.lineTo(W*0.5+Math.cos(a)*28,Hh*0.36+Math.sin(a)*28);X.stroke();}
      for(const s of[-1,1]){X.lineWidth=4;X.beginPath();X.moveTo(W*0.5+s*40,Hh*0.36);X.bezierCurveTo(W*0.5+s*90,Hh*0.25,W*0.5+s*120,Hh*0.42,W*0.5+s*160,Hh*0.3);X.stroke();for(let k=0;k<4;k++){X.beginPath();X.arc(W*0.5+s*(70+k*28),Hh*(0.31+(k%2)*0.06),8,0,TAU);X.stroke();}}
      X.lineWidth=6;X.beginPath();X.moveTo(0,Hh*0.9);X.lineTo(W,Hh*0.9);X.moveTo(0,Hh*0.95);X.lineTo(W,Hh*0.95);X.stroke();});
    meander(x,0,Hh*0.84,W,16,'rgba(235,205,130,0.9)');meander(hx,0,Hh*0.84,W,16,'#d8d8d8');
    // Muskelschatten
    const sh=(cx,cy,rx,ry,a)=>{const gg=x.createRadialGradient(cx,cy,2,cx,cy,rx);gg.addColorStop(0,`rgba(255,235,180,${a})`);gg.addColorStop(1,'rgba(255,235,180,0)');x.fillStyle=gg;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fill();};
    for(const s of[-1,1])sh(W*0.5+s*70,Hh*0.42,70,40,0.35);for(let k=0;k<3;k++)for(const s of[-1,1])sh(W*0.5+s*30,Hh*(0.6+k*0.08),30,16,0.25);
    noise(x,W,Hh,0.12,2500,4);
    return{map:tex(c),nrm:normalFrom(hc,6)};})();
  const plainBronze=(()=>{const[c,x]=cv(256,256);x.fillStyle='#a6834a';x.fillRect(0,0,256,256);noise(x,256,256,0.1,3000,2);const[hc,hx]=cv(256,256);hx.fillStyle='#808080';hx.fillRect(0,0,256,256);
    for(const X of[x,hx]){X.strokeStyle=X===x?'rgba(240,210,140,0.7)':'#d0d0d0';X.lineWidth=3;for(let k=0;k<6;k++){X.beginPath();X.arc(128,128,20+k*18,0,TAU);X.stroke();}}return{map:tex(c),nrm:normalFrom(hc,4)};})();
  const greaveTex=(()=>{const W=512,Hh=512,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle='#a07d44';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.1,4000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(const[X,col]of[[x,'rgba(240,210,140,0.85)'],[hx,'#e0e0e0']]){X.strokeStyle=col;X.lineWidth=4;X.beginPath();X.arc(W*0.5,Hh*0.82,30,0,TAU);X.stroke();for(let k=0;k<5;k++){X.beginPath();X.moveTo(W*0.5,Hh*(0.2+k*0.12));X.bezierCurveTo(W*0.42,Hh*(0.25+k*0.12),W*0.38,Hh*(0.15+k*0.12),W*0.5,Hh*(0.1+k*0.12));X.stroke();X.beginPath();X.moveTo(W*0.5,Hh*(0.2+k*0.12));X.bezierCurveTo(W*0.58,Hh*(0.25+k*0.12),W*0.62,Hh*(0.15+k*0.12),W*0.5,Hh*(0.1+k*0.12));X.stroke();}
      X.lineWidth=6;X.beginPath();X.moveTo(W*0.5,Hh*0.05);X.lineTo(W*0.5,Hh*0.7);X.stroke();}
    return{map:tex(c),nrm:normalFrom(hc,5)};})();
  const helmTex=(()=>{const W=512,Hh=256,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle='#ab8848';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.12,3000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(const[X,col]of[[x,'rgba(245,215,150,0.9)'],[hx,'#e8e8e8']]){X.strokeStyle=col;X.lineWidth=4;X.beginPath();X.moveTo(0,Hh*0.85);X.lineTo(W,Hh*0.85);X.stroke();for(let k=0;k<16;k++){const xx=k*W/16;X.beginPath();X.moveTo(xx,Hh*0.85);X.bezierCurveTo(xx+10,Hh*0.65,xx+22,Hh*0.65,xx+32,Hh*0.85);X.stroke();}
      X.beginPath();X.moveTo(W*0.5-60,Hh*0.6);X.bezierCurveTo(W*0.5-30,Hh*0.4,W*0.5+30,Hh*0.4,W*0.5+60,Hh*0.6);X.stroke();}
    return{map:tex(c),nrm:normalFrom(hc,5)};})();
  const leatherRed=(()=>{const[c,x]=cv(128,512);x.fillStyle='#6b1c1a';x.fillRect(0,0,128,512);noise(x,128,512,0.15,3000,2);x.fillStyle='#c9a35a';for(let k=0;k<3;k++){x.beginPath();x.arc(64,90+k*140,14,0,TAU);x.fill();x.fillStyle='rgba(255,240,190,0.6)';x.beginPath();x.arc(60,86+k*140,5,0,TAU);x.fill();x.fillStyle='#c9a35a';}
    x.strokeStyle='#c9a35a';x.lineWidth=6;x.strokeRect(6,4,116,504);x.fillStyle='#d8c49a';for(let k=0;k<10;k++)x.fillRect(4+k*12,470,6,42);return tex(c);})();
  const linen=(()=>{const[c,x]=cv(512,512);x.fillStyle='#e6dcc6';x.fillRect(0,0,512,512);for(let i=0;i<512;i+=3){x.fillStyle=`rgba(120,100,70,${0.05+Math.random()*0.05})`;x.fillRect(i,0,1,512);x.fillRect(0,i,512,1);}
    for(let i=0;i<512;i+=32){const g=x.createLinearGradient(i,0,i+32,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.5,'rgba(0,0,0,0.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(i,0,32,512);}
    x.fillStyle='#8a1e1c';x.fillRect(0,470,512,26);meander(x,0,474,512,18,'#d9b35c');return tex(c);})();
  const cloakTex=(()=>{const W=1024,Hh=1024,[c,x]=cv(W,Hh);x.fillStyle=cloakCol;x.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=40){const g=x.createLinearGradient(i,0,i+40,0);g.addColorStop(0,'rgba(0,0,0,0.12)');g.addColorStop(0.5,'rgba(255,255,255,0.05)');g.addColorStop(1,'rgba(0,0,0,0.12)');x.fillStyle=g;x.fillRect(i,0,40,Hh);}
    noise(x,W,Hh,0.08,20000,2);x.fillStyle='rgba(0,0,0,0.25)';x.fillRect(0,Hh-80,W,80);meander(x,0,Hh-70,W,26,'#d4a84c');x.fillStyle='#d4a84c';x.fillRect(0,Hh-82,W,5);x.fillRect(0,Hh-20,W,5);
    meander(x,4,0,0,0,'#000');x.save();x.translate(W-40,0);x.rotate(Math.PI/2);meander(x,0,0,Hh-90,22,'#d4a84c');x.restore();x.save();x.translate(40,Hh-90);x.rotate(-Math.PI/2);meander(x,0,0,Hh-90,22,'#d4a84c');x.restore();return tex(c);})();
  const skinTex=(()=>{const[c,x]=cv(256,256);x.fillStyle='#c48d6a';x.fillRect(0,0,256,256);noise(x,256,256,0.06,3000,2);return tex(c);})();
  // Gesicht auf der Kugel: Front bei u=0.25
  const faceTex=(()=>{const W=1024,Hh=512,[c,x]=cv(W,Hh);x.fillStyle='#c48d6a';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.05,6000,2);const fx=W*0.25,fy=Hh*0.5;
    const blob=(X,Y,rx,ry,col)=>{const g=x.createRadialGradient(X,Y,1,X,Y,Math.max(rx,ry));g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,rx,ry,0,0,TAU);x.fill();};
    blob(fx,fy+40,70,40,'rgba(160,80,60,0.25)');for(const s of[-1,1]){blob(fx+s*44,fy+60,32,24,'rgba(200,90,80,0.18)');}
    for(const s of[-1,1]){const ex=fx+s*34,ey=fy-6;x.fillStyle='#f2ece0';x.beginPath();x.ellipse(ex,ey,13,6,0,0,TAU);x.fill();x.fillStyle='#4a3420';x.beginPath();x.arc(ex+s*1,ey,5,0,TAU);x.fill();x.fillStyle='#111';x.beginPath();x.arc(ex+s*1,ey,2.4,0,TAU);x.fill();
      x.strokeStyle='#3a2416';x.lineWidth=2;x.beginPath();x.ellipse(ex,ey,14,7,0,Math.PI,TAU);x.stroke();x.fillStyle='#2a1a10';x.save();x.translate(ex,ey-16);x.rotate(-s*0.12);x.fillRect(-18,-3,36,7);x.restore();blob(ex,ey+10,16,6,'rgba(90,50,40,0.25)');}
    x.strokeStyle='rgba(110,60,45,0.7)';x.lineWidth=3;x.beginPath();x.moveTo(fx-10,fy+38);x.quadraticCurveTo(fx,fy+44,fx+10,fy+38);x.stroke();
    x.fillStyle='#8a4a3c';x.beginPath();x.ellipse(fx,fy+70,18,5,0,0,TAU);x.fill();
    // Bart und Schnurrbart
    for(let i=0;i<9000;i++){const a=Math.random()*TAU,r=Math.random();const X=fx+Math.cos(a)*r*90,Y=fy+70+Math.sin(a)*r*70;if(Y<fy+50&&Math.abs(X-fx)<70)continue;if(Math.abs(X-fx)<18&&Y>fy+62&&Y<fy+78)continue;x.fillStyle=`rgba(${25+Math.random()*25},${15+Math.random()*15},10,${0.5+Math.random()*0.4})`;x.fillRect(X,Y,1.5,3+Math.random()*3);}
    for(let i=0;i<1500;i++){const X=fx-30+Math.random()*60,Y=fy+56+Math.random()*10;x.fillStyle='rgba(30,18,10,0.8)';x.fillRect(X,Y,1.5,4);}
    // Haar hinten
    x.fillStyle='#24160d';x.fillRect(fx+W*0.16,0,W*0.6,Hh*0.6);x.fillRect(0,0,fx-W*0.24+W*0.0>0?fx-W*0.16:0,Hh*0.6);x.fillRect(0,0,W,Hh*0.16);for(let i=0;i<6000;i++){x.fillStyle=`rgba(60,40,25,${Math.random()*0.5})`;x.fillRect(Math.random()*W,Math.random()*Hh*0.6,1,4);}x.fillStyle='#c48d6a';
    return tex(c);})();
  const sandal=(()=>{const[c,x]=cv(128,128);x.fillStyle='#5a3a22';x.fillRect(0,0,128,128);noise(x,128,128,0.2,1500,2);return tex(c);})();
  const segTex=(()=>{const W=512,Hh=512,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle='#8a8f95';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.12,8000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(let k=0;k<7;k++){const y=Hh*0.18+k*Hh*0.1;const g=x.createLinearGradient(0,y,0,y+Hh*0.1);g.addColorStop(0,'rgba(255,255,255,0.25)');g.addColorStop(0.8,'rgba(0,0,0,0.05)');g.addColorStop(1,'rgba(0,0,0,0.45)');x.fillStyle=g;x.fillRect(0,y,W,Hh*0.1);
      hx.fillStyle='#b0b0b0';hx.fillRect(0,y,W,Hh*0.09);hx.fillStyle='#303030';hx.fillRect(0,y+Hh*0.09,W,Hh*0.01);
      x.fillStyle='#b8903f';for(const u of[0.38,0.62])x.fillRect(W*u-6,y+Hh*0.03,12,Hh*0.04);}
    x.fillStyle='rgba(0,0,0,0.35)';x.fillRect(W*0.5-2,Hh*0.18,4,Hh*0.7);x.fillStyle='#6d4a2a';x.fillRect(W*0.5-10,Hh*0.05,20,Hh*0.12);
    return{map:tex(c),nrm:normalFrom(hc,5)};})();
  const scutumTex=(()=>{const W=512,Hh=768,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle=opt.shield||opt.cloak||'#8e1c1c';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.1,9000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(const[X,col]of[[x,'#c9a24e'],[hx,'#e0e0e0']]){X.strokeStyle=col;X.lineWidth=14;X.strokeRect(10,10,W-20,Hh-20);X.lineWidth=7;
      X.beginPath();for(const s of[-1,1]){X.moveTo(W/2,Hh/2);X.bezierCurveTo(W/2+s*60,Hh/2-160,W/2+s*170,Hh/2-110,W/2+s*200,Hh/2-230);X.moveTo(W/2,Hh/2);X.bezierCurveTo(W/2+s*60,Hh/2+160,W/2+s*170,Hh/2+110,W/2+s*200,Hh/2+230);}X.stroke();
      X.lineWidth=5;for(const yy of[0.18,0.82]){X.beginPath();for(let k=0;k<5;k++){const xx=W*0.3+k*W*0.1;X.moveTo(xx,Hh*yy-20);X.lineTo(xx+20,Hh*yy);X.lineTo(xx,Hh*yy+20);}X.stroke();}}
    x.fillStyle='#c9a24e';x.beginPath();x.ellipse(W/2,Hh/2,70,90,0,0,TAU);x.fill();x.fillStyle='rgba(255,240,190,0.5)';x.beginPath();x.ellipse(W/2-18,Hh/2-25,22,30,0,0,TAU);x.fill();
    hx.fillStyle='#ffffff';hx.beginPath();hx.ellipse(W/2,Hh/2,70,90,0,0,TAU);hx.fill();return{map:tex(c),nrm:normalFrom(hc,4)};})();
  const mailTex=(()=>{const W=256,Hh=256,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle='#3f4347';x.fillRect(0,0,W,Hh);hx.fillStyle='#606060';hx.fillRect(0,0,W,Hh);
    for(let j=0;j<Hh;j+=5)for(let i=0;i<W;i+=5){const ox=(j/5)%2?2.5:0;x.strokeStyle='rgba(150,155,162,0.6)';x.lineWidth=1.2;x.beginPath();x.arc(i+ox,j,2.2,0,TAU);x.stroke();hx.strokeStyle='#d0d0d0';hx.lineWidth=1.2;hx.beginPath();hx.arc(i+ox,j,2.2,0,TAU);hx.stroke();}
    const t=tex(c);t.repeat.set(3,3);const n=normalFrom(hc,3);n.repeat.set(3,3);return{map:t,nrm:n};})();
  const roundTex=(()=>{const W=512,[c,x]=cv(W,W),[hc,hx]=cv(W,W);x.fillStyle=opt.shield||'#8e1c1c';x.fillRect(0,0,W,W);noise(x,W,W,0.1,6000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,W);
    for(const[X,col]of[[x,'#c9a24e'],[hx,'#e8e8e8']]){X.strokeStyle=col;X.lineWidth=26;X.beginPath();X.arc(W/2,W/2,W/2-16,0,TAU);X.stroke();X.lineWidth=5;X.beginPath();X.arc(W/2,W/2,W/2-44,0,TAU);X.stroke();
      X.fillStyle=col;X.beginPath();for(let k=0;k<16;k++){const a=k/16*TAU,r=k%2?40:120;X.lineTo(W/2+Math.cos(a)*r,W/2+Math.sin(a)*r);}X.closePath();X.fill();}
    return{map:tex(c),nrm:normalFrom(hc,4)};})();
  const ovalTex=(()=>{const W=384,Hh=640,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle=opt.shield||'#2a5a2a';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.12,8000,2);for(let i=0;i<W;i+=24){x.fillStyle='rgba(0,0,0,0.08)';x.fillRect(i,0,2,Hh);}hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(const[X,col]of[[x,'#d8c9a0'],[hx,'#e0e0e0']]){X.fillStyle=col;X.fillRect(W/2-14,20,28,Hh-40);X.strokeStyle=col;X.lineWidth=7;for(const s of[-1,1]){X.beginPath();X.arc(W/2+s*95,Hh*0.25,40,0,TAU);X.stroke();X.beginPath();X.arc(W/2+s*95,Hh*0.75,40,0,TAU);X.stroke();}}
    x.fillStyle='#7a5a32';x.beginPath();x.ellipse(W/2,Hh/2,55,70,0,0,TAU);x.fill();return{map:tex(c),nrm:normalFrom(hc,4)};})();
  const trouserTex=(()=>{const[c,x]=cv(128,128);x.fillStyle=['#6b5a3a','#4e5a3a','#6a3a2a','#3e4a5a'][Math.floor(Math.random()*4)];x.fillRect(0,0,128,128);for(let i=0;i<128;i+=16){x.fillStyle='rgba(0,0,0,0.18)';x.fillRect(i,0,6,128);x.fillRect(0,i,128,6);}noise(x,128,128,0.15,1500,2);return tex(c,[3,3]);})();
  const surTex=(()=>{const W=256,Hh=256,[c,x]=cv(W,Hh);x.fillStyle='#e8e8e8';x.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=20){const g=x.createLinearGradient(i,0,i+20,0);g.addColorStop(0,'rgba(0,0,0,0.1)');g.addColorStop(0.5,'rgba(255,255,255,0.06)');g.addColorStop(1,'rgba(0,0,0,0.1)');x.fillStyle=g;x.fillRect(i,0,20,Hh);}noise(x,W,Hh,0.06,4000,2);x.fillStyle='#c9a24e';x.fillRect(0,Hh-10,W,6);return tex(c);})();
  const kiteTex=(()=>{const W=384,Hh=640,[c,x]=cv(W,Hh),[hc,hx]=cv(W,Hh);x.fillStyle='#e0e0e0';x.fillRect(0,0,W,Hh);noise(x,W,Hh,0.08,6000,2);hx.fillStyle='#808080';hx.fillRect(0,0,W,Hh);
    for(const[X,col]of[[x,'#7a6a40'],[hx,'#e8e8e8']]){X.strokeStyle=col;X.lineWidth=16;X.strokeRect(8,8,W-16,Hh-16);}
    x.fillStyle='rgba(255,255,255,0.85)';x.fillRect(W/2-22,40,44,Hh-120);x.fillRect(40,Hh*0.28,W-80,44);
    x.fillStyle='rgba(0,0,0,0.18)';for(let k=0;k<4;k++){x.beginPath();x.moveTo(40,Hh*0.5+k*40);x.lineTo(W/2,Hh*0.5+k*40+40);x.lineTo(W-40,Hh*0.5+k*40);x.lineTo(W-40,Hh*0.5+k*40+14);x.lineTo(W/2,Hh*0.5+k*40+54);x.lineTo(40,Hh*0.5+k*40+14);x.fill();}
    return{map:tex(c),nrm:normalFrom(hc,4)};})();
  // ---------- Materialien ----------
  const P=(o)=>matteM(new T.MeshPhongMaterial(o));
  const M={bronzeC:P({map:BR.map,normalMap:BR.nrm,specular:'#3a2e1a',shininess:22,color:'#d8c8b0'}),bronze:P({map:plainBronze.map,normalMap:plainBronze.nrm,specular:'#8a7040',shininess:55}),
    greave:P({map:greaveTex.map,normalMap:greaveTex.nrm,specular:'#4a3a22',shininess:30,side:T.DoubleSide,color:'#d8c8b0'}),helm:P({map:helmTex.map,normalMap:helmTex.nrm,specular:'#4a3a22',shininess:28,color:'#d8c8b0'}),
    leather:P({map:leatherRed,shininess:12,specular:'#222'}),linen:P({map:linen,shininess:4,specular:'#111',side:T.DoubleSide}),cloak:P({map:cloakTex,shininess:6,specular:'#151515',side:T.DoubleSide}),
    skin:P({map:skinTex,shininess:10,specular:'#2a1a12'}),face:P({map:faceTex,shininess:10,specular:'#2a1a12'}),hair:P({color:'#24160d',shininess:20}),
    crest:P({color:crestCol,shininess:8,side:T.DoubleSide}),sandal:P({map:sandal,shininess:10}),steel:P({color:'#c8ccd0',specular:'#ffffff',shininess:90}),gold:P({color:'#b8903f',specular:'#806030',shininess:50}),strap:P({color:'#3e2716',shininess:15}),mail:P({map:mailTex.map,normalMap:mailTex.nrm,specular:'#555',shininess:25}),round:(()=>{const m=P({map:roundTex.map,normalMap:roundTex.nrm,shininess:25,specular:'#444',side:T.DoubleSide});m.userData.k='scutum';return m;})(),oval:(()=>{const m=P({map:ovalTex.map,normalMap:ovalTex.nrm,shininess:10,specular:'#222',side:T.DoubleSide});m.userData.k='scutum';return m;})(),trous:P({map:trouserTex,shininess:5}),steel:P({color:'#9aa0a8',specular:'#ffffff',shininess:85}),white:P({color:'#e8e6df',shininess:6}),black:P({color:'#1b1a19',specular:'#555',shininess:40}),wood:P({color:'#5a3a1e',shininess:25}),sur:(()=>{const m=P({map:surTex,shininess:6,side:T.DoubleSide});m.userData.k='scutum';return m;})(),kite:(()=>{const m=P({map:kiteTex.map,normalMap:kiteTex.nrm,shininess:15,specular:'#333',side:T.DoubleSide});m.userData.k='scutum';return m;})(),seg:P({map:segTex.map,normalMap:segTex.nrm,specular:'#9aa0a8',shininess:45}),scutum:(()=>{const m=P({map:scutumTex.map,normalMap:scutumTex.nrm,shininess:18,specular:'#333',side:T.DoubleSide});m.userData.k='scutum';return m;})(),iron:P({color:'#8d9298',specular:'#bbbbbb',shininess:60})};
  // ---------- Geometrie-Hilfen ----------
  const root=new T.Group();root.name='Hero';
  const lathe=(pts,seg,sx,sz)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[1],p[0])),seg||28,Math.PI,TAU);if(sx||sz)g.scale(sx||1,1,sz||1);g.computeVertexNormals();return g;};
  const mesh=(g,m,par,pos,rot,sc)=>{const o=new T.Mesh(g,m);if(pos)o.position.set(...pos);if(rot)o.rotation.set(...rot);if(sc)o.scale.set(...sc);(par||root).add(o);return o;};
  const grp=(par,pos)=>{const g=new T.Group();if(pos)g.position.set(...pos);(par||root).add(g);return g;};
  // Becken als Bezugspunkt
  const pelvis=grp(root,[0,0.94,0]);
  // ---------- Beine ----------
  const legs={};
  for(const s of[-1,1]){const hip=grp(pelvis,[s*0.1,0,0]);const thighG=lathe([[0.02,0.07],[0,0.077],[-0.06,0.083],[-0.2,0.075],[-0.34,0.059],[-0.42,0.05],[-0.46,0.046]],28,1,0.95);mesh(thighG,BARB||EM||(KN&&OR)?M.trous:KN?M.mail:NP?M.white:M.skin,hip);
    const knee=grp(hip,[0,-0.42,0]);
    const shinG=lathe([[0.04,0.046],[0,0.05],[-0.08,0.058],[-0.16,0.056],[-0.3,0.042],[-0.4,0.034],[-0.43,0.033]],28,1,0.95);mesh(shinG,BARB||(KN&&OR)?M.trous:KN?M.mail:EM?M.white:NP?M.black:M.skin,knee);
    // Beinschiene: vordere Halbschale
    {const gv=new T.LatheGeometry([[-0.02,0.064],[-0.08,0.067],[-0.16,0.066],[-0.26,0.054],[-0.35,0.044],[-0.38,0.042]].map(p=>new T.Vector2(p[1],p[0])),28,-Math.PI*0.62,Math.PI*1.24);gv.computeVertexNormals();
     if(LEG||BARB||CL){gv.dispose();}else{const gm=mesh(gv,M.greave,knee);}
     const kc=new T.SphereGeometry(0.056,18,12,-Math.PI*0.45+Math.PI*0.5,Math.PI*0.9,Math.PI*0.2,Math.PI*0.55);if(!LEG&&!BARB&&!CL)mesh(kc,M.greave,knee,[0,0.01,0.004]);}
    const ankle=grp(knee,[0,-0.4,0]);
    const foot=mesh(new T.SphereGeometry(0.05,16,10),M.skin,ankle,[0,-0.03,0.04],null,[0.85,0.55,1.9]);
    if(!CL)mesh(new T.BoxGeometry(0.1,0.018,0.24),M.sandal,ankle,[0,-0.058,0.04]);
    if(CL){mesh(new T.CylinderGeometry(0.044,0.05,NP?0.36:0.14,14),NP?M.black:M.strap,ankle,[0,NP?0.11:0,0.005]);mesh(new T.SphereGeometry(0.052,14,10),NP?M.black:M.strap,ankle,[0,-0.035,0.045],null,[0.9,0.6,1.9]);}else
    for(let k=0;k<4;k++)mesh(new T.TorusGeometry(0.046-k*0.002,0.007,6,18),M.strap,ankle,[0,-0.01+k*0.035,0.0+(k===0?0.05:0)],[Math.PI/2+(k===0?0.4:0),0,0],[1,1.05,1]);
    if(!CL)for(let k=0;k<3;k++)mesh(new T.BoxGeometry(0.09,0.008,0.012),M.strap,ankle,[0,-0.032,0.08+k*0.035],[0.3,0,0]);
    legs[s]={hip,knee,ankle};}
  // ---------- Tunika-Rock und Pteryges ----------
  const skirt=lathe([[0.06,0.15],[-0.05,0.17],[-0.14,0.19],[-0.22,0.205]],48,1,0.82);{const p=skirt.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(x,z),k=Math.max(0,-y)*0.06;p.setX(i,x*(1+Math.sin(a*14)*k));p.setZ(i,z*(1+Math.sin(a*14)*k));}skirt.computeVertexNormals();}
  if(KN){const sk=skirt.clone();sk.scale(1.06,1.9,1.06);sk.translate(0,0.06,0);mesh(sk,M.sur,pelvis);}else if(EM){const sk=skirt.clone();sk.scale(1.12,0.8,1.12);mesh(sk,M.trous,pelvis);}else if(NP){const tg=new T.CylinderGeometry(0.17,0.2,0.36,24,1,true,Math.PI*0.62,Math.PI*0.76);tg.translate(0,-0.1,0);tg.scale(1,1,0.85);mesh(tg,M.sur,pelvis);}else mesh(skirt,BARB?M.trous:M.linen,pelvis);
  const stripG=new T.BoxGeometry(0.052,0.2,0.012);
  if(BARB||CL){}else if(LEG){for(let k=0;k<6;k++){mesh(new T.BoxGeometry(0.018,0.24,0.008),M.leather,pelvis,[-0.06+k*0.024,-0.05,0.16],[0.1,0,0]);}}
  else for(let row=0;row<2;row++){const n=row?22:18,ry=row?-0.1:-0.02,rr=row?0.185:0.17;for(let k=0;k<n;k++){const a=k/n*TAU+(row?0.07:0);const o=mesh(stripG,M.leather,pelvis,[Math.sin(a)*rr,ry,Math.cos(a)*rr*0.84],[row?0.16:0.1,a,0]);o.rotation.order='YXZ';}}
  // Gürtel
  mesh(new T.TorusGeometry(0.168,0.022,8,48),M.bronze,pelvis,[0,0.075,0],[Math.PI/2,0,0],[1,0.84,1]);
  for(let k=0;k<10;k++){const a=(k/10-0.5)*1.6+Math.PI*0;mesh(new T.SphereGeometry(0.012,8,6),M.gold,pelvis,[Math.sin(a)*0.172,0.075,Math.cos(a)*0.145]);}
  // ---------- Rumpf (Muskelpanzer) ----------
  const chest=grp(pelvis,[0,0.08,0]);
  const torso=lathe([[0,0.165],[0.08,0.15],[0.18,0.16],[0.3,0.185],[0.4,0.195],[0.47,0.18],[0.52,0.13],[0.55,0.07]],64,1,0.72);
  {const p=torso.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>0){const pec=Math.exp(-(((Math.abs(x)-0.08)/0.065)**2+((y-0.36)/0.06)**2))*0.03,abs=Math.exp(-((x/0.08)**2+((y-0.18)/0.11)**2))*0.012*(1+0.5*Math.sin(y*90)),cut=Math.exp(-((x/0.012)**2))*Math.exp(-(((y-0.25)/0.18)**2))*-0.008;z+=pec+abs+cut;}p.setXYZ(i,x,y,z);}torso.computeVertexNormals();}
  mesh(torso,LEG?M.seg:KN&&OR?M.sur:BARB||KN?M.mail:EM||NP?M.sur:M.bronzeC,chest);
  if(EM){const bp=new T.SphereGeometry(0.21,28,14,0,Math.PI,Math.PI*0.25,Math.PI*0.5);bp.scale(0.86,1.25,0.82);mesh(bp,M.steel,chest,[0,0.3,0.012]);mesh(new T.CylinderGeometry(0.18,0.19,0.07,24,1,true),M.steel,chest,[0,0.08,0],null,[1,1,0.78]);}
  if(NP){for(const sx of[-1,1]){const cb=mesh(new T.BoxGeometry(0.035,0.62,0.012),M.white,chest,[0,0.27,0.135],[0,0,sx*0.62]);}mesh(new T.TorusGeometry(0.168,0.014,6,30),M.white,chest,[0,0.02,0],[Math.PI/2,0,0],[1,0.74,1]);for(let k=0;k<6;k++)mesh(new T.SphereGeometry(0.009,6,4),M.gold,chest,[0,0.12+k*0.06,0.142]);
    for(const sx of[-1,1])mesh(new T.BoxGeometry(0.08,0.32,0.01),M.white,chest,[sx*0.06,0.3,0.138]);}
  if(KN){const sc=torso.clone();sc.scale(1.04,0.82,1.06);mesh(sc,M.sur,chest,[0,0.0,0]);mesh(new T.TorusGeometry(0.17,0.016,6,30),M.strap,chest,[0,0.02,0],[Math.PI/2,0,0],[1,0.74,1]);}
  if(LEG)for(const s of[-1,1])for(let k=0;k<4;k++)mesh(new T.SphereGeometry(0.1-k*0.008,20,10,0,TAU,0,Math.PI*0.45),M.seg,chest,[s*(0.17+k*0.012),0.5-k*0.035,0],[0,0,s*(0.55+k*0.12)],[1,0.5,0.85]);
  // Ärmel der Tunika, Schulterlaschen

  // Hals, Kopf
  const neck=grp(chest,[0,0.53,0]);mesh(new T.CylinderGeometry(0.056,0.064,0.12,20),M.skin,neck,[0,0.03,0]);
  const head=grp(neck,[0,0.135,0.012]);
  const hg=opt.F?new R0.SphereGeometry(0.105,44,34):new T.SphereGeometry(0.105,64,48);{const p=hg.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>0){const nose=Math.exp(-((x/0.016)**2+((y+0.005)/0.035)**2))*0.028*(y<0.03?1:0.6),brow=Math.exp(-(((y-0.03)/0.012)**2))*Math.exp(-((x/0.06)**2))*0.008,cheek=Math.exp(-(((Math.abs(x)-0.05)/0.03)**2+((y+0.02)/0.03)**2))*0.006,eye=-Math.exp(-(((Math.abs(x)-0.035)/0.018)**2+((y-0.01)/0.012)**2))*0.006;z+=nose+brow+cheek+eye;}
      if(y<-0.03){const j=(-0.03-y);x*=1-j*1.4;z*=1-j*0.8;}p.setXYZ(i,x,y*1.12,z*1.02);}hg.computeVertexNormals();}
  mesh(hg,M.face,head);
  for(const s of[-1,1])mesh(new T.SphereGeometry(0.022,10,8),M.skin,head,[s*0.104,0.0,-0.005],null,[0.45,1,0.8]);
  // Bart als Schale
  const bg=new T.SphereGeometry(0.1065,40,24,Math.PI*0.12,Math.PI*0.76,Math.PI*0.6,Math.PI*0.3);{const p=bg.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<-0.03){const j=(-0.03-y);x*=1-j*1.3;z*=1-j*0.6;}p.setXYZ(i,x,y*1.12,z*1.02+0.003);}bg.computeVertexNormals();}
  const beardTex=(()=>{const[c,x]=cv(256,256);const fk=FIGKLEIN?4:1;for(let i=0;i<14000/fk;i++){const X=Math.random()*256,Y=Math.random()*256,e=Math.min(X,256-X,Y*1.6,256-Y)/50;if(Math.random()>Math.min(1,e))continue;x.fillStyle=`rgba(${28+Math.random()*30},${18+Math.random()*18},10,${0.6+Math.random()*0.4})`;x.fillRect(X,Y,1.4*fk,3+Math.random()*5);}return tex(c);})();
  mesh(bg,P({map:beardTex,shininess:5,transparent:true,alphaTest:0.25,side:T.DoubleSide}),head);
  // ---------- Helm ----------
  const helm=grp(head,[0,0.035,-0.008]);if(LEG||KN)M.helm=M.iron;if(EM)M.helm=OR?M.white:M.steel;if(NP)M.helm=M.black;if(BARB)M.helm=M.bronze;
  if(!NP)mesh(new T.SphereGeometry(0.116,48,24,0,TAU,0,Math.PI*0.47),M.helm,helm,[0,0,0],null,[1,1.0,1.1]);
  if(!GUN){mesh(new T.CylinderGeometry(0.12,0.121,0.03,48,1,true),M.helm,helm,[0,-0.002,0],null,[1,1,1.1]);}
  if(!GUN){mesh(new T.TorusGeometry(0.121,0.006,8,48),M.gold,helm,[0,-0.017,0],[Math.PI/2,0,0],[1,1.1,1]);}
  // Stirnschirm vorne
  if(!GUN){const vis=new T.CylinderGeometry(0.128,0.124,0.026,32,1,true,-Math.PI*0.32,Math.PI*0.64);mesh(vis,M.helm,helm,[0,0.012,0.004],null,[1,1,1.12]);}
  if(!GUN)for(const st of[0.13,0.73]){const cg2=new T.SphereGeometry(0.119,14,10,Math.PI*st,Math.PI*0.14,Math.PI*0.5,Math.PI*0.2);mesh(cg2,M.helm,helm,[0,-0.01,0],null,[1.03,1.1,1.1]);}
  if(!GUN){mesh(new T.SphereGeometry(0.124,24,8,Math.PI*0.2,Math.PI*0.6,Math.PI*0.48,Math.PI*0.2),M.helm,helm,[0,0,0],[0,Math.PI,0],[1,1.1,1.1]);}
  if(EM&&OR){mesh(new T.CylinderGeometry(0.085,0.112,0.24,24),M.white,helm,[0,0.13,-0.01],[-0.12,0,0]);const fl=new T.BoxGeometry(0.15,0.24,0.012);fl.translate(0,-0.12,0);mesh(fl,M.white,helm,[0,0.25,-0.05],[0.55,0,0]);mesh(new T.CylinderGeometry(0.115,0.115,0.02,24),M.gold,helm,[0,0.02,0]);mesh(new T.BoxGeometry(0.035,0.09,0.01),M.gold,helm,[0,0.07,0.105],[-0.12,0,0]);}
  else if(EM){mesh(new T.SphereGeometry(0.135,24,6,0,TAU,Math.PI*0.48,Math.PI*0.06),M.steel,helm,[0,0.015,0],null,[1.35,1,1.6]);const cr=new T.CylinderGeometry(0.11,0.11,0.012,24,1,false,0,Math.PI);cr.rotateZ(Math.PI/2);cr.rotateY(Math.PI/2);mesh(cr,M.steel,helm,[0,0.1,0],null,[1,1,1.15]);}
  else if(NP){mesh(new T.CylinderGeometry(0.115,0.108,0.2,24),M.black,helm,[0,0.1,0]);mesh(new T.CylinderGeometry(0.117,0.117,0.015,24),M.gold,helm,[0,0.2,0]);mesh(new T.BoxGeometry(0.16,0.012,0.08),M.black,helm,[0,0.0,0.12],[0.2,0,0]);mesh(new T.CylinderGeometry(0.018,0.022,0.09,10),M.white,helm,[0,0.25,0.06]);mesh(new T.SphereGeometry(0.03,10,8),M.gold,helm,[0,0.12,0.115]);}
  else if(KN&&OR){mesh(new T.ConeGeometry(0.117,0.17,24,1,true),M.iron,helm,[0,0.14,0],null,[1,1,1.1]);mesh(new T.ConeGeometry(0.012,0.06,8),M.iron,helm,[0,0.25,0]);for(const[y,r]of[[0.012,0.128],[0.04,0.122]])mesh(new T.TorusGeometry(r,0.024,10,40),M.white,helm,[0,y,0],[Math.PI/2,0,0],[1,1.1,1]);mesh(new T.SphereGeometry(0.125,20,10,0,TAU,Math.PI*0.5,Math.PI*0.32),M.mail,helm,[0,-0.01,0],null,[1.02,1.15,1.1]);}
  else if(KN){mesh(new T.ConeGeometry(0.119,0.085,24,1,true),M.iron,helm,[0,0.1,0],null,[1,1,1.1]);mesh(new T.BoxGeometry(0.02,0.075,0.012),M.iron,helm,[0,-0.035,0.13]);mesh(new T.SphereGeometry(0.125,20,10,0,TAU,Math.PI*0.5,Math.PI*0.32),M.mail,helm,[0,-0.01,-0.005],null,[1.08,1.15,1.1]);}
  else if(BARB){mesh(new T.ConeGeometry(0.03,0.05,10),M.bronze,helm,[0,0.135,0]);}else if(!LEG)mesh(new T.BoxGeometry(0.014,0.03,0.2),M.gold,helm,[0,0.13,-0.0]);else{mesh(new T.CylinderGeometry(0.008,0.012,0.03,8),M.gold,helm,[0,0.125,0]);mesh(new T.TorusGeometry(0.1,0.006,6,30,Math.PI),M.iron,helm,[0,0.05,0],[0,Math.PI/2,0],[1.05,1,1.1]);}
  const strandG=new T.BoxGeometry(0.008,0.16,0.012);strandG.translate(0,0.08,0);
  if(!LEG&&!BARB&&!CL)for(let k=0;k<(HOP?70:200);k++){const t=k/199,a=(t-0.5)*2.5,len=0.85+Math.random()*0.35;mesh(strandG,M.crest,helm,[(Math.random()-0.5)*0.034,0.13,Math.sin(a)*0.1],[a*0.95+(Math.random()-0.5)*0.15,0,(Math.random()-0.5)*0.3],[1,len*(1-Math.abs(t-0.5)*0.4),1]);}
  // ---------- Arme ----------
  const arms={};
  for(const s of[-1,1]){const sh=grp(chest,[s*0.22,0.47,0]);sh.rotation.z=s*0.12;
    mesh(lathe([[0.02,0.056],[0,0.06],[-0.06,0.064],[-0.13,0.058],[-0.22,0.047],[-0.3,0.042]],26,1,0.92),KN?M.mail:CL?M.sur:M.skin,sh);
    mesh(lathe(CL?[[0.03,0.064],[-0.02,0.068],[-0.18,0.06],[-0.27,0.05]]:[[0.03,0.07],[-0.02,0.075],[-0.1,0.07],[-0.12,0.068]],28),KN?M.mail:CL?M.sur:M.linen,sh);
    if(EM)mesh(new T.SphereGeometry(0.075,14,10),M.trous,sh,[0,-0.04,0],null,[1,0.9,1]);if(NP)mesh(new T.BoxGeometry(0.1,0.02,0.07),M.gold,sh,[0,0.035,0]);
    if(!BARB&&!CL)for(let k=0;k<9;k++){const a=k/9*TAU;const o=mesh(new T.BoxGeometry(0.034,0.1,0.008),M.leather,sh,[Math.sin(a)*0.078,-0.03,Math.cos(a)*0.078],[0,a,0]);o.rotation.order='YXZ';o.rotation.x=0.12;}
    const el=grp(sh,[0,-0.28,0]);
    mesh(new T.SphereGeometry(0.031,16,12),KN?M.mail:CL?M.sur:M.skin,el,[0,-0.004,-0.006],null,[1,1.15,0.85]);mesh(lathe([[0.05,0.038],[0.02,0.042],[0,0.044],[-0.05,0.049],[-0.12,0.045],[-0.2,0.036],[-0.26,0.03]],26,1,0.88),KN?M.mail:CL?M.sur:M.skin,el);if(NP)mesh(new T.CylinderGeometry(0.05,0.05,0.06,14),M.white,el,[0,-0.22,0]);
    // Armschiene
    if(!CL)mesh(new T.CylinderGeometry(0.044,0.036,0.12,22,1,true),M.bronze,el,[0,-0.17,0]);
    const hand=grp(el,[0,-0.27,0]);mesh(new T.SphereGeometry(0.036,14,10),M.skin,hand,[0,-0.035,0.002],null,[0.78,1.05,0.45]);
    for(let k=0;k<4;k++){const fx=(-1.5+k)*0.0115,L=[0.026,0.029,0.028,0.023][k];const f1=grp(hand,[fx,-0.07,0.004]);f1.rotation.x=0.35;mesh(new T.CylinderGeometry(0.0062,0.0066,L,7),M.skin,f1,[0,-L/2,0]);const f2=grp(f1,[0,-L,0]);f2.rotation.x=0.55;mesh(new T.CylinderGeometry(0.0055,0.006,L*0.8,7),M.skin,f2,[0,-L*0.4,0]);mesh(new T.SphereGeometry(0.0056,6,5),M.skin,f2,[0,-L*0.8,0]);}
    {const th=grp(hand,[s*-0.022,-0.03,0.012]);th.rotation.set(0.5,0,s*0.6);mesh(new T.CylinderGeometry(0.0075,0.008,0.04,7),M.skin,th,[0,-0.02,0]);}
    arms[s]={sh,el,hand};}
  // ---------- Schwert, Scheide, Wehrgehänge ----------
  const scab=grp(pelvis,[-0.182,-0.068,0.138]);scab.rotation.set(0.45,0,0.15);
  mesh(new T.BoxGeometry(0.05,0.5,0.02),M.strap,scab,[0,-0.25,0]);for(const yy of[-0.05,-0.25,-0.45])mesh(new T.BoxGeometry(0.056,0.03,0.025),M.gold,scab,[0,yy,0]);mesh(new T.ConeGeometry(0.03,0.05,8),M.gold,scab,[0,-0.52,0],[Math.PI,0,0]);
  mesh(new T.CylinderGeometry(0.014,0.016,0.09,10),P({color:'#4a2c18'}),scab,[0,0.06,0]);mesh(new T.SphereGeometry(0.024,12,10),M.gold,scab,[0,0.12,0]);mesh(new T.BoxGeometry(0.07,0.014,0.03),M.gold,scab,[0,0.015,0]);
  const balT=(()=>{const[c,x]=cv(64,512);x.fillStyle='#4a2e18';x.fillRect(0,0,64,512);noise(x,64,512,0.2,800,2);x.fillStyle='#b8903f';for(let k=0;k<12;k++){x.beginPath();x.arc(32,20+k*42,7,0,TAU);x.fill();}x.strokeStyle='#2a1a0c';x.lineWidth=4;x.strokeRect(2,0,60,512);return tex(c);})();
  const bal=GUN?null:mesh(new T.BoxGeometry(0.036,0.72,0.01),P({map:balT,shininess:15}),chest,[-0.02,0.25,0.138],[0.0,0,-0.62]);
  if(!SOL||opt.genCloak){
  // ---------- Umhang ----------
  const cg=new T.PlaneGeometry(0.72,1.25,36,50);{const p=cg.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/0.36,v=(p.getY(i)+0.625)/1.25;const yy=0.06-(1-v)*1.22;
      const spread=0.75+0.25*(1-v),a=u*Math.PI*0.62*spread,R=0.17+(1-v)*0.16+(v>0.9?-(v-0.9)*0.5:0),fold=Math.sin(u*9+v*1.5)*0.022*(1-v)**0.8+Math.sin(u*23+v*3)*0.007*(1-v);
      const drop=Math.abs(u)>0.75?(Math.abs(u)-0.75)*0.12*(1-v):0;
      p.setXYZ(i,Math.sin(a)*(R+fold)*1.05,yy-drop,-Math.cos(a)*(R+fold)*0.78-0.03);}cg.computeVertexNormals();}
  {const cm=mesh(cg,M.cloak,chest,[0,0.47,0]);if(CAV){cm.rotation.x=0.5;cm.scale.set(1.2,0.85,1.15);cm.position.set(0,0.46,-0.05);}}
  // Umhangrolle über den Schultern
  {const rg=new T.TorusGeometry(0.17,0.032,12,48,Math.PI*1.25);rg.rotateZ(-Math.PI*0.125);const r=mesh(rg,M.cloak,chest,[0,0.5,-0.01],[Math.PI/2,0,Math.PI],[1.12,0.82,1]);}
  // Überwurf über der linken Schulter
  const dg=new T.PlaneGeometry(0.34,0.5,16,20);{const p=dg.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/0.17,v=(p.getY(i)+0.25)/0.5;const a=u*1.4,yy=0.04-(1-v)*0.42;p.setXYZ(i,-0.17+Math.sin(a)*0.1,yy,0.0+Math.cos(a)*(0.13+0.03*(1-v))+Math.sin(u*7+v*2)*0.012*(1-v));}dg.computeVertexNormals();}
  
  // Fibel
  mesh(new T.CylinderGeometry(0.028,0.028,0.012,24),M.bronze,chest,[0.13,0.49,0.1],[Math.PI/2-0.4,0,0.3]);
  }else if(GUN&&!CAV&&(ARCH||NP||!EM)){
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;
   mesh(new T.BoxGeometry(0.03,0.36,0.05),M.wood,pl,[0,-0.08,0.01]);mesh(new T.BoxGeometry(0.04,0.18,0.07),M.wood,pl,[0,-0.32,0.02],[0.2,0,0]);mesh(new T.CylinderGeometry(0.009,0.011,0.82,8),M.black,pl,[0,0.42,0.02]);mesh(new T.BoxGeometry(0.02,0.4,0.03),M.wood,pl,[0,0.25,0.015]);
   mesh(new T.BoxGeometry(0.012,0.035,0.03),M.steel,pl,[0,0.02,0.045]);if(NP)mesh(new T.ConeGeometry(0.006,0.26,4),M.steel,pl,[0,0.95,0.035]);
   if(EM){const fl=grp(chest,[0.0,0.1,0]);for(let k=0;k<8;k++){const a=k/8*Math.PI-Math.PI/2;mesh(new T.CylinderGeometry(0.014,0.014,0.06,8),M.wood,fl,[Math.sin(a)*0.21,0.05,Math.cos(a)*0.17]);}}
  }else if(GUN&&!CAV){
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;mesh(new T.CylinderGeometry(0.014,0.016,4.2,8),M.wood,pl,[0,1.2,0]);mesh(new T.ConeGeometry(0.02,0.2,4),M.steel,pl,[0,3.38,0]);
  }else if(GUN&&CAV){
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;mesh(new T.BoxGeometry(0.012,0.85,0.03),M.steel,pl,[0,0.45,0],[0,0,0]);mesh(new T.TorusGeometry(0.05,0.006,4,10,Math.PI),M.gold,pl,[0,0.02,0.02],[0,Math.PI/2,0]);mesh(new T.CylinderGeometry(0.016,0.016,0.1,8),M.black,pl,[0,-0.03,0]);
  }else if(ARCH&&KN&&!CAV){
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;const wd=P({color:'#6b4526',shininess:18}),cord=P({color:'#d8d0c0'});
   mesh(new T.BoxGeometry(0.045,0.62,0.05),wd,pl,[0,0.12,0.015]);mesh(new T.BoxGeometry(0.05,0.16,0.07),wd,pl,[0,-0.24,0.02],[0.15,0,0]);mesh(new T.BoxGeometry(0.012,0.5,0.012),wd,pl,[0,0.2,0.045]);
   {const cur=new R0.CatmullRomCurve3([[-0.33,0.36,0.04],[-0.17,0.44,0.04],[0,0.465,0.04],[0.17,0.44,0.04],[0.33,0.36,0.04]].map(p=>new R0.Vector3(...p)));mesh(new R0.TubeGeometry(cur,rs(20,8),0.011,rs(6,4)),M.steel,pl);}
   for(const sx of[-1,1]){const a=new R0.Vector3(sx*0.33,0.36,0.04),b=new R0.Vector3(0,0.06,0.045),L=a.distanceTo(b),c=mesh(new T.CylinderGeometry(0.0022,0.0022,L,4),cord,pl);c.position.copy(a).add(b).multiplyScalar(0.5);c.quaternion.setFromUnitVectors(new R0.Vector3(0,1,0),b.clone().sub(a).normalize());}
   mesh(new T.TorusGeometry(0.05,0.008,4,rs(12,6)),M.steel,pl,[0,0.51,0.04]);mesh(new T.CylinderGeometry(0.006,0.006,0.38,5),wd,pl,[0,0.25,0.06]);mesh(new T.ConeGeometry(0.012,0.04,4),M.steel,pl,[0,0.45,0.06]);
   mesh(new T.BoxGeometry(0.02,0.05,0.03),M.steel,pl,[0,0.06,0.04]);
   const q=grp(pelvis,[0.17,-0.02,-0.04]);q.rotation.set(0.05,0,0.1);mesh(new T.BoxGeometry(0.09,0.22,0.06),M.strap,q);for(let k=0;k<5;k++)mesh(new T.CylinderGeometry(0.004,0.004,0.1,4),wd,q,[(k-2)*0.016,0.14,0]);
  }else if(ARCH){
   const bow=grp(root,[0,0,0]);root.userData.bow=bow;const cur=new R0.CatmullRomCurve3([[0,-0.62,0.04],[0,-0.32,0.13],[0,0,0.16],[0,0.32,0.13],[0,0.62,0.04]].map(p=>new R0.Vector3(...p)));
   mesh(new R0.TubeGeometry(cur,rs(24,10),0.013,rs(6,4)),P({color:'#5a3a1e',shininess:20}),bow);mesh(new T.CylinderGeometry(0.0025,0.0025,1.18,4),P({color:'#d8d0c0'}),bow,[0,0,0.045]);mesh(new T.CylinderGeometry(0.02,0.02,0.1,8),M.strap,bow,[0,0,0.16]);
   const q=grp(chest,[0.08,0.3,-0.15]);q.rotation.set(0.25,0,-0.35);mesh(new T.CylinderGeometry(0.042,0.036,0.45,12),M.strap,q);for(let k=0;k<6;k++){const a=k/6*TAU;mesh(new T.CylinderGeometry(0.004,0.004,0.2,4),P({color:'#8a6a40'}),q,[Math.sin(a)*0.022,0.3,Math.cos(a)*0.022]);mesh(new T.BoxGeometry(0.002,0.05,0.02),P({color:'#e8e0d0',side:T.DoubleSide}),q,[Math.sin(a)*0.022,0.37,Math.cos(a)*0.022],[0,a,0]);}
  }else if(CAV){
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;mesh(new T.CylinderGeometry(0.013,0.013,2.4,8),P({color:'#6b4a2a'}),pl,[0,0.5,0]);mesh(new T.ConeGeometry(0.022,0.18,6),M.iron,pl,[0,1.78,0]);
   const sh=grp(arms[-1].el,[0.06,-0.16,0]);sh.rotation.set(0,-Math.PI/2,0);if(KN){const shp=new R0.Shape();shp.moveTo(0,0.34);shp.quadraticCurveTo(0.22,0.34,0.22,0.16);shp.quadraticCurveTo(0.2,-0.2,0,-0.5);shp.quadraticCurveTo(-0.2,-0.2,-0.22,0.16);shp.quadraticCurveTo(-0.22,0.34,0,0.34);const kg=new R0.ShapeGeometry(shp,rs(10,4));{const p=kg.attributes.position,uv=kg.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);uv.setXY(i,x/0.44+0.5,(y+0.5)/0.84);p.setZ(i,-x*x*0.9);}kg.computeVertexNormals();}mesh(kg,M.kite,sh,[0,0,0.02]);}
   else{const rg=new T.SphereGeometry(0.6,24,6,0,TAU,0,0.5);rg.rotateX(Math.PI/2);rg.scale(1,1,0.6);mesh(rg,M.round,sh,[0,0,-0.48]);}
  }else{
   const sh=grp(chest,[-0.13,0.1,0.3]);sh.rotation.set(0.04,-0.35,0);
   if(LEG){const sg=new T.CylinderGeometry(0.5,0.5,1.0,24,1,true,-0.5,1.0);mesh(sg,M.scutum,sh,[0,0,-0.5]);}
   else if(HOP||(KN&&OR)){const rg=new T.SphereGeometry(1.0,32,8,0,TAU,0,KN?0.36:0.45);rg.rotateX(Math.PI/2);rg.scale(1,1,0.7);mesh(rg,M.round,sh,[0,0.02,-0.68]);sh.position.y=0.18;}
   else if(KN){const shp=new R0.Shape();shp.moveTo(0,0.42);shp.quadraticCurveTo(0.27,0.42,0.27,0.2);shp.quadraticCurveTo(0.24,-0.25,0,-0.62);shp.quadraticCurveTo(-0.24,-0.25,-0.27,0.2);shp.quadraticCurveTo(-0.27,0.42,0,0.42);
     const kg=new R0.ShapeGeometry(shp,rs(10,4));{const p=kg.attributes.position,uv=kg.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);uv.setXY(i,x/0.54+0.5,(y+0.62)/1.04);p.setZ(i,-x*x*0.9);}kg.computeVertexNormals();}
     mesh(kg,M.kite,sh,[0,-0.02,0.07]);sh.position.y=0.04;}
   else{const og=new T.SphereGeometry(1,24,12,0,TAU,0,0.5);og.rotateX(Math.PI/2);og.scale(0.42,0.66,0.2);mesh(og,M.oval,sh,[0,-0.06,-0.17]);}
   if(!KN)mesh(new T.SphereGeometry(0.075,18,10,0,TAU,0,Math.PI/2),M.gold,sh,[0,0,0.004],[Math.PI/2,0,0],[1,1.2,0.6]);
   if(!LEG){const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;mesh(new T.CylinderGeometry(0.013,0.013,2.1,8),P({color:'#6b4a2a'}),pl,[0,0.5,0]);mesh(new T.ConeGeometry(0.022,0.16,6),HOP?M.bronze:M.iron,pl,[0,1.62,0]);mesh(new T.ConeGeometry(0.014,0.07,6),M.bronze,pl,[0,-0.56,0],[Math.PI,0,0]);}
   else{
   // Pilum in der rechten Hand
   const pl=grp(arms[1].hand,[0,-0.06,0.0]);root.userData.pl=pl;mesh(new T.CylinderGeometry(0.012,0.012,1.3,8),P({color:'#6b4a2a'}),pl,[0,0.25,0]);mesh(new T.CylinderGeometry(0.005,0.006,0.6,6),M.iron,pl,[0,1.2,0]);mesh(new T.ConeGeometry(0.012,0.05,6),M.iron,pl,[0,1.52,0]);mesh(new T.CylinderGeometry(0.02,0.018,0.05,10),M.iron,pl,[0,0.9,0]);
  }}
  function mergeGroup(g){const by=new Map(),keep=[];for(const c of g.children.slice()){if(!c.isMesh||c.children.length){continue;}const m=c.material;if(!by.has(m))by.set(m,[]);by.get(m).push(c);}
    for(const[m,L]of by){if(L.length<2)continue;const parts=[];let n=0;for(const o of L){o.updateMatrix();let ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();ge.applyMatrix4(o.matrix);if(!ge.attributes.uv){const uv=new Float32Array(ge.attributes.position.count*2);ge.setAttribute('uv',new T.BufferAttribute(uv,2));}parts.push(ge);n+=ge.attributes.position.count;g.remove(o);}
      const P2=new Float32Array(n*3),N2=new Float32Array(n*3),U2=new Float32Array(n*2);let o2=0;for(const ge of parts){P2.set(ge.attributes.position.array,o2*3);N2.set(ge.attributes.normal.array,o2*3);U2.set(ge.attributes.uv.array,o2*2);o2+=ge.attributes.position.count;ge.dispose();}
      const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P2,3));G.setAttribute('normal',new T.BufferAttribute(N2,3));G.setAttribute('uv',new T.BufferAttribute(U2,2));G.computeBoundingSphere();g.add(new T.Mesh(G,m));}
    for(const c of g.children)if(!c.isMesh)mergeGroup(c);}
  const walkSet=new Set();
  mergeGroup(root);
  Object.assign(root.userData,{pelvis,legs,arms,chest,head});
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
  // Pose: leichte Kontrapost
  arms[1].sh.rotation.x=-0.08;arms[1].el.rotation.x=-0.3;arms[-1].sh.rotation.set(-0.12,0,-0.42);arms[-1].el.rotation.set(-0.5,0,0.8);arms[-1].hand.rotation.set(0,0.4,-0.5);legs[1].hip.rotation.set(0.04,0,0.02);legs[-1].hip.rotation.set(-0.08,0,-0.06);legs[-1].knee.rotation.x=0.12;pelvis.rotation.z=0.025;chest.rotation.z=-0.03;head.rotation.y=0.15;
  if(SOL&&(GUN||(KN&&ARCH))&&!CAV){arms[-1].sh.rotation.set(-0.05,0,0.05);arms[-1].el.rotation.set(-0.3,0,0);arms[1].sh.rotation.set(-0.1,0,0.05);arms[1].el.rotation.set(-1.25,0,0);if(root.userData.pl)root.userData.pl.rotation.x=(EM&&!ARCH)?1.05:1.25;}
  else if(SOL&&ARCH){arms[-1].sh.rotation.set(-0.5,0,0.1);arms[-1].el.rotation.set(-0.5,0,0);arms[1].sh.rotation.set(-0.1,0,0.05);arms[1].el.rotation.set(-0.3,0,0);}
  else if(SOL&&CAV){arms[1].sh.rotation.set(-0.3,0,0.1);arms[1].el.rotation.set(-1.2,0,0);if(root.userData.pl)root.userData.pl.rotation.x=GUN?0.6:1.5;arms[-1].sh.rotation.set(-0.5,0,-0.15);arms[-1].el.rotation.set(-1.0,0,0.2);
    for(const s of[-1,1]){legs[s].hip.rotation.set(-1.35,0,s*0.62);legs[s].knee.rotation.set(1.45,0,-s*0.35);}}
  else if(SOL){arms[-1].sh.rotation.set(-0.2,0,0.08);arms[-1].el.rotation.set(-1.0,0,0.35);arms[-1].hand.rotation.set(0,0,0);arms[1].sh.rotation.set(-0.15,0,0.05);arms[1].el.rotation.set(-1.05,0,0);arms[1].hand.rotation.set(0,0,0);if(root.userData.pl)root.userData.pl.rotation.x=1.2;}
  // Haltungsvarianten für Kartenfiguren: nicht alle stehen gleich
  {const pv=opt.pose|0,pl=root.userData.pl;
   if(SOL&&!CAV&&!GUN&&!ARCH){
    if(pv===1){arms[1].sh.rotation.set(-0.75,0,0.1);arms[1].el.rotation.set(-1.25,0,0);if(pl)pl.rotation.x=0.6;legs[1].hip.rotation.set(-0.38,0,0.03);legs[-1].hip.rotation.set(0.28,0,-0.04);legs[-1].knee.rotation.x=0.35;chest.rotation.set(0.06,0.18,0);head.rotation.set(0,-0.2,0);}
    else if(pv===2){pelvis.rotation.z=0.07;chest.rotation.set(0,-0.1,-0.07);head.rotation.set(0.18,-0.35,0);arms[1].el.rotation.set(-0.75,0,0);if(pl)pl.rotation.x=1.45;legs[1].hip.rotation.set(0.02,0,0.1);legs[-1].knee.rotation.x=0.22;}
    else if(pv===3){chest.rotation.set(0,-0.22,0);head.rotation.set(-0.05,0.55,0);legs[1].hip.rotation.set(0.05,0,0.14);legs[-1].hip.rotation.set(-0.05,0,-0.14);arms[-1].sh.rotation.set(-0.45,0,0.1);}}
   if(SOL&&ARCH&&!CAV&&pv%2===1){arms[-1].sh.rotation.set(-1.45,0,0.1);arms[-1].el.rotation.set(-0.1,0,0);arms[1].sh.rotation.set(-1.3,0,-0.25);arms[1].el.rotation.set(-1.6,0,0);head.rotation.set(0,0.35,0);chest.rotation.set(0,-0.25,0);}
   if(CAV&&opt.genPose){arms[1].sh.rotation.set(-2.35,0,0.18);arms[1].el.rotation.set(-0.25,0,0);if(pl)pl.rotation.x=0.25;arms[-1].sh.rotation.set(-0.35,0,-0.1);arms[-1].el.rotation.set(-1.25,0,0.3);head.rotation.set(-0.08,0.25,0);chest.rotation.set(-0.05,0.12,0);}
   else if(CAV&&pv>0){if(pl)pl.rotation.x=[1.5,1.1,0.8,1.7][pv&3];head.rotation.set(0,[0,0.3,-0.3,0.15][pv&3],0);}}
  const rest={ls:arms[-1].sh.rotation.clone(),le:arms[-1].el.rotation.clone()};
  root.userData.walk=(t,k)=>{if(k>0&&!SOL){arms[-1].sh.rotation.z=rest.ls.z*(1-k);arms[-1].el.rotation.set(rest.le.x*(1-k),0,rest.le.z*(1-k));}const w=Math.sin(t*6)*0.5*k;legs[1].hip.rotation.x=w;legs[-1].hip.rotation.x=-w;legs[1].knee.rotation.x=Math.max(0,-w)*0.9;legs[-1].knee.rotation.x=Math.max(0,w)*0.9;arms[1].sh.rotation.x=-w*0.6;arms[-1].sh.rotation.x=w*0.6;pelvis.position.y=0.94-Math.abs(Math.sin(t*6))*0.015*k;};
  if(root.userData.bow){root.updateMatrixWorld(true);const hp=new R0.Vector3(0,-0.06,0.01);arms[-1].hand.localToWorld(hp);root.worldToLocal(hp);root.userData.bow.position.set(hp.x,hp.y,hp.z-0.16);root.updateMatrixWorld(true);arms[-1].sh.attach(root.userData.bow);}
  root.userData.bones=CAV?[]:[['legL',legs[-1].hip],['legR',legs[1].hip],['kneeL',legs[-1].knee,'legL'],['kneeR',legs[1].knee,'legR'],['armR',arms[1].sh],['elR',arms[1].el,'armR']].concat(ARCH&&!KN?[['armL',arms[-1].sh]]:[]);
  return root;}
// Pferd (Y oben, Front +Z), Rücken ~1,42
