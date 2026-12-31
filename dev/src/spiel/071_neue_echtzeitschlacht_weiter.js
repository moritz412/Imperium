function sidePower(s){return BATTLE.units.filter(u=>u.side===s&&active(u)).reduce((t,u)=>t+(u.st.atk+u.st.def)*u.men/120*(u.state==='routing'?0.3:1),0);}

/* ---------- Simulation ---------- */
function radDir(u,dx,dz){const fx=Math.sin(u.th),fz=Math.cos(u.th),lx=dx*fz-dz*fx,lz=dx*fx+dz*fz;return u.hw*u.hd/Math.sqrt((u.hd*lx)**2+(u.hw*lz)**2||1);}
function flankOf(D,A){const dx=A.x-D.x,dz=A.z-D.z,fx=Math.sin(D.th),fz=Math.cos(D.th),lx=dx*fz-dz*fx,lz=dx*fx+dz*fz;if(lz<-D.hd*0.3)return 2;if(lz<D.hd*0.6&&Math.abs(lx)>D.hw*0.8)return 1;return 0;}
function turnTo(u,a,rate,dt){let d=a-u.th;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;u.th+=clamp(d,-rate*dt,rate*dt);}
function nearestEnemy(u,maxd,noRout){return minBy(BATTLE.units.filter(v=>v.side!==u.side&&active(v)&&(!noRout||v.state!=='routing')&&dist(u,v)<=maxd),v=>dist(u,v));}
function damage(D,cas,shock){if(cas<=0||!active(D))return;cas=Math.min(cas,D.men);D.men-=cas;D.lossWin+=cas;D.morale-=shock;killFigs(D);}
function killFigs(D){
  const want=Math.ceil(Math.max(0,D.men)/D.ratio);if(D.alive.length<=want)return;
  while(D.alive.length>want){const front=D.state==='routing'?D.alive.length:Math.min(D.alive.length,D.files);const g=D.alive.splice(Math.floor(Math.random()*front),1)[0];layDead(D,g);}
  computeSlots(D);
}
const _Q2=new THREE.Quaternion(),_E2=new THREE.Euler(),_V2=new THREE.Vector3();
function layDead(u,g){
  const B=BATTLE,y=gh(g.x,g.z),r=Math.random()*6.28;
  if(g.wi>=0)(u.wpn==='sword'?B.mSword:B.mBow).setMatrixAt(g.wi,ZERO);
  if(B.fall&&!u.mil&&g.hi<0&&g.gi<0&&!B.paused){B.fall.push({g,x:g.x,y,z:g.z,r,t0:B.t});}
  else{_Q.setFromEuler(_E.set(Math.PI/2,r,0));_M.compose(_P.set(g.x,y+0.18,g.z),_Q,_S1);B.mBody.setMatrixAt(g.bi,_M);B.mHead.setMatrixAt(g.bi,ZERO);}
  _C.set(FACTIONS[u.f].color).multiplyScalar(0.55);B.mBody.setColorAt(g.bi,_C);
  if(g.ei>=0&&B.mEle)B.mEle.setMatrixAt(g.ei,ZERO);if(g.ci>=0&&B.mChr)B.mChr.setMatrixAt(g.ci,ZERO);if(g.ki>=0&&B.mCam)B.mCam.setMatrixAt(g.ki,ZERO);
  if(g.hi>=0){_Q.setFromEuler(_E.set(0,r,Math.PI/2));_M.compose(_P.set(g.x,y+0.22,g.z),_Q,_S1);B.mHorse.setMatrixAt(g.hi,_M);_C.setHSL(0.07,0.3,0.1);B.mHorse.setColorAt(g.hi,_C);B.mHorse.instanceColor.needsUpdate=true;B.animH.setXY(g.hi,0,0);}
  if(g.gi>=0)g.dead=1;if(g.gi>=0&&!g.gt){_Q.setFromEuler(_E.set(0.3,r,0.4));_M.compose(_P.set(g.x,y,g.z),_Q,_S1);B.mGun.setMatrixAt(g.gi,_M);B.mGun.setColorAt(g.gi,_C.set('#6b6560'));B.mGun.instanceColor.needsUpdate=true;}
  B.animL.setXY(g.bi,0,0);
  B.mBody.instanceColor.needsUpdate=true;
  if(g.si>=0)B.mShield.setMatrixAt(g.si,ZERO);if(g.pi>=0)B.mSpear.setMatrixAt(g.pi,ZERO);
}
function melee(A,D,dt){
  let rate=A.men*A.st.atk*0.009/D.st.def;
  if(D.form!=='circle'&&D.state!=='routing'){const fl=flankOf(D,A);if(fl===2){rate*=2;D.flank=2;}else if(fl===1){rate*=1.45;D.flank=Math.max(D.flank,1);}}
  if(A.charge>0)rate*=1+A.st.chg/6;
  if(A.role==='spear'&&D.role==='cav')rate*=1.8;
  if(A.pike&&D.role==='cav')rate*=A.role==='spear'?A.pike/1.8:A.pike;
  if(A.role==='cav'&&D.role==='spear'&&D.state!=='routing')rate*=0.6;
  if(A.role==='cav'&&D.pike>2&&D.state!=='routing'&&!flankOf(D,A))rate*=0.55;
  const dh=gh(A.x,A.z)-gh(D.x,D.z);if(dh>1)rate*=1.2;else if(dh<-1)rate*=0.85;
  if(A.role==='cav'&&inForest(D.x,D.z))rate*=0.7;
  if(inRiver(D.x,D.z))rate*=1.3;else if(inFord(D.x,D.z))rate*=1.15;if(inRiver(A.x,A.z))rate*=0.75;else if(inFord(A.x,A.z))rate*=0.85;
  if(A.form==='wedge')rate*=1.15;if(D.form==='wedge')rate*=1.15;if(D.form==='circle')rate*=0.8;if(A.form==='circle')rate*=0.75;
  if(D.state==='routing')rate*=1.6;
  {const W=BATTLE.wall;if(W){if(D.side===W.ds&&nearWall(D)&&onDefSide(D,0.5))rate*=0.6;if(A.climb)rate*=0.65;if(D.climb)rate*=1.3;}}
  damage(D,rate*dt,A.charge>0?A.st.chg*dt*0.4:0);
}
// ---------- Pulverdampf und Mündungsfeuer ----------
const SMOKE_N=700,FLASH_N=160;
function smokeMat(add){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
  uniforms:{uScale:{value:600},uCol:{value:new THREE.Color(add?'#ffb054':'#d8d4cb')},uSh:{value:new THREE.Color(add?'#fff2c0':'#8e8a84')}},
  vertexShader:'attribute float aSize;attribute float aAlpha;attribute float aSeed;varying float vA;varying float vS;uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=min(480.0,aSize*uScale/max(0.5,-mv.z));vA=aAlpha;vS=aSeed;}',
  fragmentShader:add
   ?'varying float vA;varying float vS;uniform vec3 uCol;uniform vec3 uSh;void main(){vec2 p=gl_PointCoord-0.5;float r=length(p)*2.0;float a=atan(p.y,p.x);float st=0.55+0.45*abs(sin(a*3.0+vS*6.0));float k=clamp(1.0-r/st,0.0,1.0);if(k<=0.0)discard;gl_FragColor=vec4(mix(uCol,uSh,k*k)*k*vA,1.0);}'
   :'varying float vA;varying float vS;uniform vec3 uCol;uniform vec3 uSh;void main(){vec2 p=gl_PointCoord-0.5;float a=atan(p.y,p.x);float r=length(p)*2.0+0.12*sin(a*5.0+vS*9.0)+0.07*sin(a*9.0-vS*4.0);float k=smoothstep(1.0,0.25,r);if(k<=0.01)discard;vec3 c=mix(uCol,uSh,clamp(gl_PointCoord.y*0.9+r*0.25,0.0,1.0)*0.55);gl_FragColor=vec4(c,k*vA);}'});}
// Wehende Fahnen: eigene Geometrie mit Segmenten und Wellen im Vertex-Shader
const FLAGU={uT:{value:0}},FLAGW={},FLAGWGEO=new THREE.PlaneGeometry(1,1,10,2);FLAGWGEO.userData.keep=1;
function flagWave(f){if(FLAGW[f])return FLAGW[f];if(!FLAGMAT[f])updateFlag(f);const m=FLAGMAT[f].clone();m.onBeforeCompile=sh=>{sh.uniforms.uFT=FLAGU.uT;sh.vertexShader='uniform float uFT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fk=position.x+0.5;float ph=modelMatrix[3].x*0.7+modelMatrix[3].z*0.4;transformed.z+=sin(position.x*5.5-uFT*4.2+ph)*0.13*fk+sin(position.x*9.0-uFT*6.1+ph)*0.04*fk;transformed.y-=0.06*fk*fk;');};m.customProgramCacheKey=()=>'flagw';return FLAGW[f]=m;}
// Staub unter Reitern und marschierenden Kolonnen
function dustEmit(B,dt){if(!B.dust||dt<=0)return;const wet=B.precip&&!B.precip.sn?0.25:B.precip?0.5:1;for(const u of B.units){if(!active(u)||!u.alive.length)continue;const mv=u.state==='move'||u.state==='routing'||u.charge>0;if(!mv)continue;
  const rate=(u.role==='cav'?12:u.role==='art'?3:2.2)*wet*dt*Math.min(1,u.alive.length/8);let n=Math.floor(rate)+(Math.random()<rate%1?1:0);while(n-->0){const g=u.alive[Math.floor(Math.random()*u.alive.length)];
    smokePush(B.dust,g.x+rnd(-0.4,0.4),gh(g.x,g.z)+0.25,g.z+rnd(-0.4,0.4),{vx:rnd(-0.2,0.2),vy:rnd(0.15,0.4),vz:rnd(-0.2,0.2),s0:u.role==='cav'?1.2:0.8,s1:(u.role==='cav'?5:3.4)*rnd(0.8,1.2),a:0.5,life:rnd(2,3.2)});}}}
function smokeBuild(B){const mk=(n,add)=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),sz=new Float32Array(n),al=new Float32Array(n),sd=new Float32Array(n);for(let i=0;i<n;i++){pos[i*3+1]=-999;sd[i]=Math.random();}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aSize',new THREE.BufferAttribute(sz,1));g.setAttribute('aAlpha',new THREE.BufferAttribute(al,1));g.setAttribute('aSeed',new THREE.BufferAttribute(sd,1));
    const m=smokeMat(add),pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=add?6:5;B.scene.add(pts);return{pts,g,m,P:[],free:[...Array(n).keys()].reverse(),n};};
  B.smk=mk(SMOKE_N,false);B.fls=mk(FLASH_N,true);B.dust=mk(500,false);B.dust.m.uniforms.uCol.value.set('#d4c4a0');B.dust.pts.renderOrder=4;B.dust.m.uniforms.uSh.value.set('#7d6a50');B.windX=rnd(-0.5,0.5);B.windZ=rnd(-0.5,0.5);}
function smokePush(S2,x,y,z,o){if(!S2.free.length){const old=S2.P.shift();if(!old)return;S2.free.push(old.i);}const i=S2.free.pop();S2.P.push({i,x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s0:o.s0,s1:o.s1,a:o.a,life:o.life,t:0,dl:o.dl||0});}
function smokeEmit(u,art){const B=BATTLE;if(!B||!B.smk)return;const fx=Math.sin(u.th),fz=Math.cos(u.th),n=art?u.alive.length:Math.min(22,Math.ceil(u.alive.length/2));
  const sh=u.alive.slice();for(let i=sh.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sh[i],sh[j]]=[sh[j],sh[i]];}
  for(let k=0;k<n&&k<sh.length;k++){const g=sh[k],kn=u.gty==='kn',f=art?(kn?1.45:1.15):0.75,x=g.x+fx*f,z=g.z+fz*f,y=gh(g.x,g.z)+(art?(kn?0.72:0.95):1.32),dl=art?0:Math.random()*0.25;
    smokePush(B.fls,x,y,z,{s0:art?2.2:1.3,s1:art?1.2:0.4,a:1,life:art?0.16:0.1,dl});
    const m=art?5:3;for(let j=0;j<m;j++){const sp=(art?3.2:2)*(0.4+Math.random()*0.8);
      smokePush(B.smk,x+rnd(-0.15,0.15),y+rnd(-0.1,0.1),z+rnd(-0.15,0.15),{vx:fx*sp+rnd(-0.3,0.3),vy:rnd(0.1,0.35),vz:fz*sp+rnd(-0.3,0.3),s0:art?1.6:0.9,s1:(art?7:5)*rnd(0.8,1.25),a:(art?0.62:0.55)*rnd(0.75,1),life:(art?9:7)*rnd(0.75,1.2),dl:dl+j*0.03});}}}
function smokeFrame(B,dt){if(!B.smk)return;const sc=innerHeight/(2*Math.tan(camera.fov*Math.PI/360));B.smk.m.uniforms.uScale.value=sc;if(B.dust)B.dust.m.uniforms.uScale.value=sc;B.fls.m.uniforms.uScale.value=sc;
  for(const S2 of[B.smk,B.fls,B.dust]){if(!S2)continue;const pos=S2.g.attributes.position.array,sz=S2.g.attributes.aSize.array,al=S2.g.attributes.aAlpha.array,fl=S2===B.fls;
    for(let k=S2.P.length-1;k>=0;k--){const p=S2.P[k];if(p.dl>0){p.dl-=dt;al[p.i]=0;continue;}p.t+=dt;const q=p.t/p.life;
      if(q>=1){pos[p.i*3+1]=-999;al[p.i]=0;S2.free.push(p.i);S2.P.splice(k,1);continue;}
      const dr=Math.exp(-dt*1.6);p.vx=p.vx*dr+B.windX*dt*0.6;p.vz=p.vz*dr+B.windZ*dt*0.6;p.vy=p.vy*0.995+dt*0.05;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      pos[p.i*3]=p.x;pos[p.i*3+1]=p.y;pos[p.i*3+2]=p.z;
      if(fl){sz[p.i]=p.s0+(p.s1-p.s0)*q;al[p.i]=1-q;}else{sz[p.i]=p.s0+(p.s1-p.s0)*(1-Math.pow(1-q,2.2));al[p.i]=p.a*Math.min(1,p.t*6)*Math.pow(1-q,1.4);}}
    S2.g.attributes.position.needsUpdate=true;S2.g.attributes.aSize.needsUpdate=true;S2.g.attributes.aAlpha.needsUpdate=true;}}
function volley(u,t){
  u.lastShot=BATTLE.t;const B=BATTLE,d=dist(u,t);let cas=u.men*u.st.ratk*0.011*rnd(0.7,1.3);
  if(t.form==='circle')cas*=0.65;if(inForest(t.x,t.z))cas*=0.6;if(t.role==='cav')cas*=1.15;
  {const W=BATTLE.wall;if(W){if(t.side===W.ds&&nearWall(t)&&onDefSide(t))cas*=0.55;if(u.side===W.ds&&nearWall(u))cas*=1.2;}}
  const art=u.role==='art',gun=u.st.gun,delay=gun?0.2+d/120:art?0.6+d/40:0.8+d/30;if(art){cas*=3;const sp=minBy(B.units.filter(v=>v!==t&&v.side===t.side&&active(v)&&dist(v,t)<6),v=>dist(v,t));if(sp)B.hits.push({t:B.t+delay,u:sp,cas:cas*0.4,shock:4});}B.hits.push({t:B.t+delay,u:t,cas,shock:art?7:0});u.ammo--;AUDIO.sfx(art&&!(u.ref&&u.ref.v==='torsion')?'cannon':gun?'musket':'arrows');if((art&&ep()>=2&&!(u.ref&&u.ref.v==='torsion'))||gun)try{smokeEmit(u,art);}catch(e){}
  const n=gun?0:Math.min(10,Math.ceil(u.alive.length/2));
  for(let i=0;i<n&&B.freeArrows.length;i++){
    const s=u.alive[Math.floor(Math.random()*u.alive.length)],e=t.alive[Math.floor(Math.random()*t.alive.length)]||t;
    B.arrows.push({idx:B.freeArrows.pop(),sx:s.x,sy:gh(s.x,s.z)+1.2,sz:s.z,ex:e.x+rnd(-1,1),ey:gh(e.x,e.z)+0.3,ez:e.z+rnd(-1,1),h:gun?0.1:art?d*0.12:d*0.18,t0:B.t+Math.random()*0.25,dur:delay});
  }
}
function rout(u){
  u.state='routing';u.order=null;u.rallyT=0;u.charge=0;BATTLE.sel.delete(u);
  for(const v of BATTLE.units)if(v!==u&&v.side===u.side&&active(v)&&dist(u,v)<14)v.morale-=4;
  bmsg(`${u.name} fliehen!`,u.side===0?'bad':'good');AUDIO.sfx('rout');
}

// ---------- Belagerungsschlacht: Mauer, Tor, Türme ----------
const onDefSide=(u,m)=>{const W=BATTLE.wall;return(u.z-W.z)*W.sg>-(m||0);};
const nearWall=u=>{const W=BATTLE.wall;return W&&Math.abs(u.z-W.z)<3.2;};
function buildWall(){const B=BATTLE,W=B.wall,g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({color:'#a99a82'}),dmat=new THREE.MeshLambertMaterial({color:'#5a3e26'}),rmat=new THREE.MeshLambertMaterial({color:'#8a3a2a'});
  const H=3+0.6*W.lv,box=(x,y,z,w,h,d,m)=>{const ms=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||mat);ms.position.set(x,y,z);g.add(ms);return ms;};
  for(let x=-BW-8;x<BW+8;x+=4){if(Math.abs(x+2)<3.5)continue;const y=gh(x+2,W.z);box(x+2,y+H/2-0.6,W.z,4.05,H+1.2,1.6);for(let k=0;k<2;k++)box(x+1+k*2,y+H+0.35,W.z-W.sg*0.55,0.9,0.7,0.5);}
  const tw=(x,r,h)=>{const y=gh(x,W.z);const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.08,h,10),mat);c.position.set(x,y+h/2-0.6,W.z);g.add(c);const roof=new THREE.Mesh(new THREE.ConeGeometry(r*1.2,1.8,10),rmat);roof.position.set(x,y+h+0.3,W.z);g.add(roof);};
  for(const x of[-28,-16,16,28])tw(x,1.5,H+1.6);tw(-4.4,1.7,H+2.4);tw(4.4,1.7,H+2.4);
  W.gate=box(0,gh(0,W.z)+H*0.4,W.z,5.4,H*0.8+0.4,0.7,dmat);box(0,gh(0,W.z)+H+0.2,W.z,6,1.2,1.6);
  W.towers=[-28,-16,-4.4,4.4,16,28];B.scene.add(g);W.g=g;}
function wallStep(u,dx,dz,step,dt){const B=BATTLE,W=B.wall;let nx=clamp(u.x+dx*step,-BW-4,BW+4),nz=clamp(u.z+dz*step,-BD-10,BD+10);
  if(W){const cross=(u.z-W.z)*(nz-W.z)<=0||Math.abs(nz-W.z)<0.9,gate=Math.abs(nx)<3.1;
    if(cross){if(u.side===W.ds){if(!gate)nz=u.z;}
      else if(gate&&!W.broken){nz=u.z;if(u.role!=='missile'&&u.role!=='art'&&u.role!=='cav'){W.hp-=dt*(u.men/30)*(1+0.5*(u.role==='sword'));if(W.hp<=0)breakGate();}}
      else if(W.towX!=null&&Math.abs(nx-W.towX)<2.4&&u.role!=='cav'){}
      else if(!gate||!W.broken){if(u.role==='cav'){nz=u.z;}else{const k=W.eq&&W.eq.lad?0.34:0.14;nx=u.x+dx*step*k;nz=u.z+dz*step*k;u.climb=true;if(W.eq&&W.eq.lad)siegeLadder(u.x);}}}}
  u.x=nx;u.z=nz;}
function siegeLadder(x){const B=BATTLE,W=B.wall;if(!W||!W.g||W.lads.length>=10||W.lads.some(l=>Math.abs(l-x)<2.2))return;W.lads.push(x);const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:'#6b4a2a'}),H=3+0.6*W.lv+1.2;
  for(const sx of[-0.28,0.28]){const r=new THREE.Mesh(new THREE.BoxGeometry(0.08,H,0.08),m);r.position.set(sx,H/2,0);g.add(r);}for(let y=0.3;y<H;y+=0.38){const r=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.05,0.05),m);r.position.set(0,y,0);g.add(r);}
  g.position.set(x,gh(x,W.z-W.sg*1.2)-0.2,W.z-W.sg*1.25);g.rotation.x=W.sg*0.28;B.scene.add(g);}
function siegeEngines(){const B=BATTLE,W=B.wall;if(!W||!W.eq)return;const mat=new THREE.MeshLambertMaterial({color:'#6b4a2a'}),dark=new THREE.MeshLambertMaterial({color:'#4a3220'}),hide=new THREE.MeshLambertMaterial({color:'#8a6a48'}),z0=W.z-W.sg*26;
  const wheel=(g,x,z,r)=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.18,12),dark);w.rotation.z=Math.PI/2;w.position.set(x,r,z);g.add(w);};
  if(W.eq.ram){const g=new THREE.Group();const roof=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,3.6,3,1,false),hide);roof.rotation.x=Math.PI/2;roof.rotation.y=Math.PI;roof.position.y=1.6;roof.scale.set(1,1,0.8);g.add(roof);
    const log=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.26,4.4,10),dark);log.rotation.x=Math.PI/2;log.position.set(0,0.95,0.3);g.add(log);const head=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.26,0.4,10),new THREE.MeshLambertMaterial({color:'#5a5a5c'}));head.rotation.x=Math.PI/2;head.position.set(0,0.95,2.5);g.add(head);
    for(const sx of[-0.95,0.95])for(const sz of[-1.2,1.2])wheel(g,sx,sz,0.42);g.rotation.y=W.sg>0?0:Math.PI;B.scene.add(g);W.ram={g,log,x:0,z:z0,hp:70,ph:0};}
  if(W.eq.tow){const g=new THREE.Group(),H=3+0.6*W.lv+2.2;const body=new THREE.Mesh(new THREE.BoxGeometry(2.5,H,2.5),hide);body.position.y=H/2;g.add(body);
    for(const sx of[-1.27,1.27])for(const sz of[-1.27,1.27]){const pst=new THREE.Mesh(new THREE.BoxGeometry(0.22,H+0.4,0.22),dark);pst.position.set(sx,H/2+0.2,sz);g.add(pst);}for(let y=1.4;y<H;y+=1.6)for(const sz of[-1.28,1.28]){const b=new THREE.Mesh(new THREE.BoxGeometry(2.7,0.14,0.08),dark);b.position.set(0,y,sz);g.add(b);}const top=new THREE.Mesh(new THREE.BoxGeometry(2.0,0.9,2.0),mat);top.position.y=H+0.3;g.add(top);
    const ramp=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.12,2.2),mat);ramp.position.set(0,H-0.4,1.6);ramp.rotation.x=-1.2;g.add(ramp);g.userData.ramp=ramp;for(const sx of[-1.3,1.3])for(const sz of[-1.1,1.1])wheel(g,sx,sz,0.5);
    g.rotation.y=W.sg>0?0:Math.PI;B.scene.add(g);W.tow={g,x:-12,z:z0,hp:120,H};}
  if(W.ram||W.tow)setTimeout(()=>bmsg(`${[W.ram&&'Rammbock',W.tow&&'Belagerungsturm'].filter(Boolean).join(' und ')} ${W.ram&&W.tow?'rücken':'rückt'} gegen die Mauer vor.`,W.ds===0?'bad':'good'),2200);}
function siegeBurn(g,x,z,fall){const B=BATTLE;g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(0.28);}});if(fall){g.rotation.z=1.35*(Math.random()<0.5?1:-1);g.position.y+=0.6;}B.fires=B.fires||[];B.fires.push({x,z,t:0,h:fall?2:1.6});}
function fireFrame(dt){const B=BATTLE;if(!B||!B.fires||!B.smk)return;for(const F of B.fires){F.t+=dt;if(F.t>14)continue;const k=F.t<8?1:1-(F.t-8)/6,y=gh(F.x,F.z);
  for(let i=0;i<3;i++)if(Math.random()<k*dt*16)smokePush(B.fls,F.x+rnd(-1.2,1.2),y+rnd(0.2,F.h),F.z+rnd(-1.2,1.2),{vy:rnd(0.8,1.8),s0:rnd(1.3,2.2),s1:0.3,a:1,life:rnd(0.4,0.8)});
  if(Math.random()<k*dt*5)smokePush(B.smk,F.x+rnd(-0.6,0.6),y+F.h+0.5,F.z+rnd(-0.6,0.6),{vy:rnd(0.7,1.2),vx:rnd(-0.2,0.2),vz:rnd(-0.2,0.2),s0:1.2,s1:rnd(4,6),a:0.45,life:rnd(5,8)});}}
function siegeEqFrame(dt){const B=BATTLE,W=B&&B.wall;try{fireFrame(dt);}catch(e){}if(!W||dt<=0)return;const def=B.units.filter(u=>u.side===W.ds&&active(u)&&(u.role==='missile'||u.role==='art'));
  const step=(o,sp,tz)=>{const d=tz-o.z;if(Math.abs(d)>0.05){o.z+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);return false;}return true;};
  if(W.ram){const R=W.ram;const fire=def.filter(u=>Math.hypot(u.x-R.x,u.z-R.z)<26).length;R.hp-=dt*Math.min(3,fire)*(W.broken?0:1.6);
    if(R.hp<=0){siegeBurn(R.g,R.x,R.z);W.ram=null;bmsg('Der Rammbock brennt!',W.ds===0?'good':'bad');}
    else{const at=step(R,2.4,W.z-W.sg*3.2);R.g.position.set(R.x,gh(R.x,R.z),R.z);if(at&&!W.broken){R.ph+=dt*2.2;R.log.position.z=0.3+Math.max(0,Math.sin(R.ph))*0.7;W.hp-=dt*(5+2*W.lv);if(W.hp<=0)breakGate();}}}
  if(W.tow&&W.towX==null){const T=W.tow;T.hp-=dt*Math.min(4,def.filter(u=>Math.hypot(u.x-T.x,u.z-T.z)<30).length)*(def.some(u=>u.role==='art')?1.6:0.7);
    if(T.hp<=0){siegeBurn(T.g,T.x,T.z,true);W.tow=null;bmsg('Der Belagerungsturm brennt und stürzt um!',W.ds===0?'good':'bad');}
    else{const at=step(T,1.6,W.z-W.sg*2.6);T.g.position.set(T.x,gh(T.x,T.z),T.z);if(at){W.towX=T.x;T.g.userData.ramp.rotation.x=-0.15;bmsg('Der Belagerungsturm liegt an der Mauer: Über die Brücke stürmen die Truppen!',W.ds===0?'bad':'good');}}}}
function breakGate(){const W=BATTLE.wall;if(W.broken)return;W.broken=true;W.hp=0;if(W.gate)W.gate.visible=false;AUDIO.sfx('cannon');bmsg('Das Tor ist gebrochen!',W.ds===0?'bad':'good');}
function wallFire(dt){const B=BATTLE,W=B.wall;if(!W)return;W.towT-=dt;if(W.towT>0)return;W.towT=3.5;
  const tg=B.units.filter(u=>u.side!==W.ds&&active(u)&&u.state!=='routing');if(!tg.length)return;
  for(const x of W.towers){const t=minBy(tg,u=>Math.hypot(u.x-x,u.z-W.z));if(!t||Math.hypot(t.x-x,t.z-W.z)>24)continue;const d=Math.hypot(t.x-x,t.z-W.z),cas=(1.2+0.6*W.lv)*(ep()>=3?1.3:1)*rnd(0.7,1.3);B.hits.push({t:B.t+0.5+d/40,u:t,cas});
    if(B.freeArrows.length){const e=t.alive[0]||t;B.arrows.push({idx:B.freeArrows.pop(),sx:x,sy:gh(x,W.z)+5,sz:W.z,ex:e.x,ey:gh(e.x,e.z)+0.3,ez:e.z,h:d*0.15,t0:B.t,dur:0.5+d/40});}}}
function moveUnit(u,dt){
  const B=BATTLE;
  if(u.state==='routing'){
    const ez=u.side===0?BD+10:-BD-10;u.th=u.side===0?0:Math.PI;
    u.z+=Math.sign(ez-u.z)*u.st.spd*1.25*dt;u.rallyT+=dt;
    if(Math.abs(u.z)>BD+4){u.state='fled';B.sel.delete(u);}
    else if(u.rallyT>8&&u.morale>40&&!nearestEnemy(u,14)){u.state='idle';u.order=null;u.th=u.tth;bmsg(`${u.name} sammeln sich`,u.side===0?'good':'bad');}
    return;
  }
  if(u.engaged.length){u.moveT=0;const t=u.fightT||u.engaged[0];turnTo(u,Math.atan2(t.x-u.x,t.z-u.z),0.35,dt);u.state='fight';return;}
  if(u.skirm&&u.st.range&&u.ammo>0&&!(u.order&&u.order.type==='move')&&!(B.wall&&u.side===B.wall.ds)){const th=minBy(B.units.filter(v=>v.side!==u.side&&active(v)&&v.state!=='routing'&&!v.st.range&&dist(u,v)<(v.role==='cav'?11:8)),v=>dist(u,v));
    if(th){const dx=u.x-th.x,dz=u.z-th.z,d=Math.hypot(dx,dz)||1,edge=Math.abs(u.z)>BD+2||Math.abs(u.x)>BW+2;
      if(!edge){turnTo(u,Math.atan2(dx,dz),3,dt);wallStep(u,dx/d,dz/d,u.st.spd*1.05*dt,dt);u.state='move';u.skT=(u.skT||0)+dt;if(u.side===0&&!u.skMsg){u.skMsg=1;bmsg(`${u.name} weichen zurück`);}return;}}}
  const o=u.order;let tx=null,tz=null,stopAt=0.35;
  if(o&&o.type==='attack'){if(!active(o.target))u.order=null;else{tx=o.target.x;tz=o.target.z;if(u.st.range&&u.ammo>0)stopAt=u.st.range*0.85;}}
  else if(o&&o.type==='move'){tx=o.x;tz=o.z;}
  else if(o&&o.type==='path'){let q=o.pts[o.i];while(q&&o.i<o.pts.length-1&&Math.hypot(q.x-u.x,q.z-u.z)<1.1){o.i++;q=o.pts[o.i];}if(q){tx=q.x;tz=q.z;}}
  if(tx==null){u.moveT=0;u.state='idle';turnTo(u,u.tth,1.5,dt);return;}
  // Fluss: nur an den Furten übersetzen, sonst Umweg zur nächsten Furt
  let rr=false;if(B.river&&!(o&&o.wade)&&Math.hypot(tx-u.x,tz-u.z)>stopAt){const R=B.river,su=Math.sign(u.z-riverZ(u.x))||1,st=Math.sign(tz-riverZ(tx))||1;
    if(su!==st){const fx=minBy(R.fords,f=>Math.abs(u.x-f)+Math.abs(f-tx));rr=true;if(Math.abs(u.x-fx)>2.2){tx=fx;tz=riverZ(fx)+su*2.6;stopAt=0.6;}else{tx=fx;tz=riverZ(fx)-su*3;stopAt=0.3;}}}
  const dx=tx-u.x,dz=tz-u.z,d=Math.hypot(dx,dz);
  if(d<=stopAt){u.moveT=0;u.state='idle';if(rr)return;if(o.type==='move'||o.type==='path')u.order=null;else turnTo(u,Math.atan2(dx,dz),1.5,dt);return;}
  turnTo(u,Math.atan2(dx,dz),u.role==='cav'?3:2,dt);
  let spd=u.st.spd*(u.form==='circle'?0.5:1)*(inForest(u.x,u.z)?(u.role==='cav'?0.5:0.7):1)*(inRiver(u.x,u.z)?0.4:inFord(u.x,u.z)?0.7:1);
  if(o.type==='attack'&&o.target.state==='routing'&&u.role!=='cav')spd*=1.1;
  const step=Math.min(spd*dt,d);u.climb=false;wallStep(u,dx/d,dz/d,step,dt);
  u.moveT+=dt;u.state='move';
}
function bGen(side){return BATTLE.units.find(u=>u.gen&&u.side===side&&active(u)&&u.state!=='routing');}
function useAbility(side,k){const B=BATTLE,g=bGen(side),cd=side===0?B.ab:B.abE;if(!g||cd[k]>B.t)return false;const near=B.units.filter(u=>u.side===side&&active(u)&&!u.gen&&dist(u,g)<28);
  if(k==='rally'){for(const u of near){u.morale=Math.min(u.baseMor+10,u.morale+30);if(u.state==='routing'&&u.morale>40){u.state='idle';u.order=null;}}cd.rally=B.t+45;}
  else{for(const u of near){if(!u.inspUntil)u.st.atk*=1.25;u.inspUntil=B.t+20;}cd.inspire=B.t+60;}
  bmsg(`${g.name}: ${k==='rally'?'Sammelt die Truppen':'Feuert die Truppen an, Angriff +25 %'} (${near.length} Einheiten)`,side===0?'good':'bad');AUDIO.sfx('horn');return true;}
function moraleStep(u,dt){
  if(u.inspUntil&&BATTLE.t>u.inspUntil){u.st.atk/=1.25;u.inspUntil=0;}
  {const g=!u.gen&&bGen(u.side);if(g&&dist(u,g)<22&&u.state!=='routing')u.morale=Math.min(u.baseMor,u.morale+0.7*dt);}
  if(u.gen&&!u.genDead&&(u.men<u.maxMen*0.12||u.state==='routing')){u.genDead=true;for(const v of BATTLE.units)if(v.side===u.side&&v!==u&&active(v))v.morale-=15;bmsg(`${u.name} ist gefallen! Die Moral sinkt.`,u.side===0?'bad':'good');}
  u.morale-=u.lossWin/u.maxMen*95;u.lossWin=0;
  if(u.flank===2)u.morale-=2.2*dt;else if(u.flank===1)u.morale-=1*dt;u.flank=0;
  if(u.men<u.maxMen*0.35)u.morale-=0.8*dt;
  if(BATTLE.weather==='hitze'&&u.engaged.length)u.morale-=0.35*dt;
  let rn=0;for(const v of BATTLE.units)if(v!==u&&v.side===u.side&&v.state==='routing'&&dist(u,v)<12)rn++;
  u.morale-=Math.min(3,rn)*0.6*dt;
  u.fireHit-=dt;
  if(u.state==='routing'){if(!nearestEnemy(u,12))u.morale=Math.min(u.baseMor,u.morale+3*dt);}
  else if(!u.engaged.length&&u.fireHit<=0)u.morale=Math.min(u.baseMor,u.morale+2.5*dt);
  if(u.state!=='routing'&&u.morale<15)rout(u);
  if(u.men<u.maxMen*0.08){u.state='fled';BATTLE.sel.delete(u);bmsg(`${u.name} aufgerieben`,u.side===0?'bad':'good');}
}
function aiThink(){
  const B=BATTLE,mine=B.units.filter(u=>u.side===1&&active(u)&&u.state!=='routing'),foes=B.units.filter(u=>u.side===0&&active(u));
  if(!foes.length)return;
  if(B.wall){const W=B.wall;
    if(W.ds===1){const inside=foes.filter(f=>onDefSide(f,2.5));for(const u of mine){if(u.role==='missile'||u.role==='art'){if(!u.order)continue;}const t=minBy(inside,f=>dist(u,f));if(t&&dist(u,t)<26)u.order={type:'attack',target:t};else if(u.order&&u.order.type==='attack'&&!onDefSide(u.order.target,2.5))u.order=null;}return;}
    else if(!W.broken){for(const u of mine){if(onDefSide(u,0)){const t=minBy(foes,f=>dist(u,f));if(t)u.order={type:'attack',target:t};continue;}if(u.role==='missile'){const t=minBy(foes,f=>dist(u,f));if(t)u.order={type:'attack',target:t};continue;}if(u.role==='art'){u.order={type:'move',x:u.x,z:W.z-W.sg*(u.st.range*0.8)};continue;}u.order={type:'move',x:(u.id%3-1)*1.4,z:W.z+W.sg*3};}return;}}
  if(B.attSide===0&&!B.aiAggro){if(B.men1_0==null)B.men1_0=B.units.filter(u=>u.side===1).reduce((t,u)=>t+u.men,0);
    const now=B.units.filter(u=>u.side===1).reduce((t,u)=>t+Math.max(0,u.men),0),rng=r=>r==='missile'||r==='art',outshot=foes.filter(f=>rng(f.role)).length>mine.filter(m=>rng(m.role)).length;
    // Verteidiger warten nicht tatenlos im Beschuss: Verluste oder unterlegene Fernkämpfer lösen den Angriff aus
    if(B.t>50||now<B.men1_0*0.94||(outshot&&B.t>12)||foes.some(f=>mine.some(m=>dist(f,m)<24)))B.aiAggro=true;else return;}
  const solid=foes.filter(f=>f.state!=='routing');
  for(const u of mine){
    const o=u.order;if(o&&o.type==='attack'&&active(o.target)&&o.target.state!=='routing')continue;
    let pick;
    if(u.role==='cav')pick=minBy(foes,f=>dist(u,f)*(f.role==='missile'?0.4:f.state==='routing'?0.6:f.role==='spear'?2.2:1));
    else if(u.role==='missile'||u.role==='art')pick=minBy(solid.length?solid:foes,f=>dist(u,f)*(f.role==='cav'?1.5:1));
    else pick=minBy(solid.length?solid:foes,f=>dist(u,f)+(f.engaged.length?-6:0));
    if(pick)u.order={type:'attack',target:pick};
  }
}
function simStep(dt){
  const B=BATTLE;B.t+=dt;
  const U=B.units.filter(active);
  for(const u of U)u.engaged=[];
  for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){
    const a=U[i],b=U[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||0.01;if(d>30)continue;
    const ra=radDir(a,dx/d,dz/d),rb=radDir(b,-dx/d,-dz/d);
    if(a.side!==b.side){
      if(d<ra+rb+1){a.engaged.push(b);b.engaged.push(a);}
      const ov=ra+rb+0.2-d;if(ov>0){const ka=a.state==='routing'?0.8:b.state==='routing'?0.2:0.5;a.x-=dx/d*ov*ka;a.z-=dz/d*ov*ka;b.x+=dx/d*ov*(1-ka);b.z+=dz/d*ov*(1-ka);}
    }else{const ov=(ra+rb)*0.9-d;if(ov>0){a.x-=dx/d*ov*0.25;a.z-=dz/d*ov*0.25;b.x+=dx/d*ov*0.25;b.z+=dz/d*ov*0.25;}}
  }
  for(const u of U){
    const fighting=u.state!=='routing'&&u.engaged.length>0;
    if(fighting&&!u.wasEng&&u.moveT>1.2){u.charge=u.role==='cav'?2.6:1.6;if(u.role==='cav')AUDIO.sfx('charge');}
    u.wasEng=fighting;if(u.charge>0)u.charge-=dt;
    if(fighting){const o=u.order;const t=o&&o.type==='attack'&&u.engaged.includes(o.target)?o.target:(u.engaged.find(e=>e.state!=='routing')||u.engaged[0]);u.fightT=t;melee(u,t,dt);}
  }
  for(const u of U){
    if(!u.st.range||u.ammo<=0||u.state==='routing'||u.engaged.length||!active(u))continue;
    u.fireT-=dt;if(u.fireT>0)continue;
    {const W=B.wall;if(W&&!W.broken&&u.side!==W.ds&&u.role==='art'&&Math.abs(u.z-W.z)<=u.st.range&&Math.abs(u.x)<u.st.range){W.hp-=14*u.men/u.maxMen*(ep()>=3?1.5:1);AUDIO.sfx('cannon');u.lastShot=B.t;if(ep()>=2&&!(u.ref&&u.ref.v==='torsion'))try{smokeEmit(u,true);}catch(e){}u.fireT=6+Math.random();if(W.hp<=0)breakGate();continue;}}
    const o=u.order;let t=null;
    if(o&&o.type==='attack'&&active(o.target)&&dist(u,o.target)<=u.st.range)t=o.target;
    else if(!(o&&o.type==='move'))t=nearestEnemy(u,u.st.range,false);
    if(t){volley(u,t);u.fireT=(u.role==='art'?5:3.2)+Math.random()*0.6;}else u.fireT=0.5;
  }
  for(let i=B.hits.length-1;i>=0;i--){const h=B.hits[i];if(B.t>=h.t){B.hits.splice(i,1);damage(h.u,h.cas,h.shock||0);h.u.fireHit=2;}}
  for(const u of U)if(active(u))moveUnit(u,dt);
  wallFire(dt);
  for(const u of U)if(active(u))moraleStep(u,dt);
  B.aiT-=dt;if(B.aiT<=0){B.aiT=0.8;aiThink();
    {const g=bGen(1);if(g){const L=B.units.filter(u=>u.side===1&&active(u)&&!u.gen);if(L.filter(u=>u.morale<35||u.state==='routing').length>=2)useAbility(1,'rally');else if(L.some(u=>u.engaged.length))useAbility(1,'inspire');}}}
  const solid=s=>B.units.some(u=>u.side===s&&active(u)&&u.state!=='routing');
  if(!solid(0))endBattle(1,'field');else if(!solid(1))endBattle(0,'field');else if(B.t>=B.limit)endBattle(B.attSide===0?1:0,'time');
}

/* ---------- Darstellung ---------- */
function updateFigures(dt){
  const B=BATTLE;
  for(const u of B.units){
    if(!active(u)){if(!u.hid){u.alive.forEach(g=>{B.mBody.setMatrixAt(g.bi,ZERO);B.mHead.setMatrixAt(g.bi,ZERO);if(g.hi>=0)B.mHorse.setMatrixAt(g.hi,ZERO);if(g.ei>=0&&B.mEle)B.mEle.setMatrixAt(g.ei,ZERO);if(g.ci>=0&&B.mChr)B.mChr.setMatrixAt(g.ci,ZERO);if(g.ki>=0&&B.mCam)B.mCam.setMatrixAt(g.ki,ZERO);if(g.gi>=0)B.mGun.setMatrixAt(g.gi,ZERO);if(g.wi>=0)(u.wpn==='sword'?B.mSword:B.mBow).setMatrixAt(g.wi,ZERO);if(g.si>=0)B.mShield.setMatrixAt(g.si,ZERO);if(g.pi>=0)B.mSpear.setMatrixAt(g.pi,ZERO);});u.hid=true;}continue;}
    const fx=Math.sin(u.th),fz=Math.cos(u.th),fight=u.engaged.length>0&&u.state!=='routing',rt=u.state==='routing',cav=u.role==='cav',sp=(u.st.spd*1.7+1.5)*dt;
    _Q.setFromEuler(_E.set(0,u.th,0));
    const lower=u.role==='spear'&&(fight||u.state==='move')&&ep()<=3,_Qs=new THREE.Quaternion().setFromEuler(new THREE.Euler(lower?1.3:0.1,u.th,0,'YXZ')),_Ss=new THREE.Vector3(1,u.spearLen||1,1);
    for(let k=0;k<u.alive.length;k++){
      const g=u.alive[k],s=u.slots[k]||[0,0];
      let tx=u.x+fz*s[0]+fx*s[1],tz=u.z-fx*s[0]+fz*s[1];
      if(rt){tx+=Math.sin(g.bi*1.7)*1.6;tz+=Math.cos(g.bi*2.3)*1.6;}
      else if(fight){tx+=Math.sin(B.t*6+g.bi)*0.18;tz+=Math.cos(B.t*5.3+g.bi*1.3)*0.18;}
      if(dt>0){const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d>sp){g.x+=dx/d*sp;g.z+=dz/d*sp;}else{g.x=tx;g.z=tz;}}
      const y=gh(g.x,g.z);
      {const mv=u.state==='move'||rt;B.animL.setY(g.bi,cav?0:mv?1:fight?0.45:0);if(g.hi>=0)B.animH.setY(g.hi,mv?(rt?1.4:1.1):fight?0.3:0);}
      if(u.role==='art'){if(g.gt){B.mGun.setMatrixAt(g.gi,ZERO);}else{_M.compose(_P.set(g.x,y,g.z),_Q,_S1);B.mGun.setMatrixAt(g.gi,_M);}const ox=g.gt?-fx*0.9+fz*1.0:-fx*1.1,oz=g.gt?-fz*0.9-fx*1.0:-fz*1.1;_M.compose(_P.set(g.x+ox,y,g.z+oz),_Q,_S1);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x+ox,y+1.15,g.z+oz),_Q,_S1);B.mHead.setMatrixAt(g.bi,_M);}
      else if(cav){if(g.wi>=0){const sw=fight?Math.max(0,Math.sin(B.t*4.5+g.bi*1.3))*1.6:0.5;_Q2.setFromEuler(_E2.set(sw,u.th,0,'YXZ'));_M.compose(_P.set(g.x+fz*0.24+fx*0.1,y+0.55+0.56*0.85,g.z-fx*0.24+fz*0.1),_Q2,_S1);B.mSword.setMatrixAt(g.wi,_M);}
        if(g.ci>=0){_M.compose(_P.set(g.x,y+0.42,g.z),_Q,_SELE);B.mChr.setMatrixAt(g.ci,_M);B.animC.setY(g.ci,(u.state==='move'||rt)?1.2:fight?0.3:0);_M.compose(_P.set(g.x-fx*0.3,y+0.62,g.z-fz*0.3),_Q,_SC);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x-fx*0.3,y+0.62+1.15*0.85,g.z-fz*0.3),_Q,_SC);B.mHead.setMatrixAt(g.bi,_M);}
        else if(g.ki>=0){_M.compose(_P.set(g.x,y+1.02,g.z),_Q,_S1);B.mCam.setMatrixAt(g.ki,_M);B.animK.setY(g.ki,(u.state==='move'||rt)?(rt?1.2:0.9):fight?0.25:0);_M.compose(_P.set(g.x-fx*0.04,y+1.3,g.z-fz*0.04),_Q,_SC);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x-fx*0.04,y+1.3+1.15*0.85,g.z-fz*0.04),_Q,_SC);B.mHead.setMatrixAt(g.bi,_M);}
        else if(g.ei>=0){_M.compose(_P.set(g.x,y+1.12,g.z),_Q,_SELE);B.mEle.setMatrixAt(g.ei,_M);B.animE.setY(g.ei,(u.state==='move'||rt)?0.8:fight?0.25:0);_M.compose(_P.set(g.x,y+2.1,g.z),_Q,_SC);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x,y+2.1+1.15*0.85,g.z),_Q,_SC);B.mHead.setMatrixAt(g.bi,_M);}
        else{_M.compose(_P.set(g.x,y+0.62,g.z),_Q,_S1);B.mHorse.setMatrixAt(g.hi,_M);_M.compose(_P.set(g.x,y+0.55,g.z),_Q,_SC);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x,y+0.55+1.15*0.85,g.z),_Q,_SC);B.mHead.setMatrixAt(g.bi,_M);}}
      else{const bob=fight?Math.abs(Math.sin(B.t*8+g.bi))*0.08:0;_M.compose(_P.set(g.x,y+bob,g.z),_Q,_S1);B.mBody.setMatrixAt(g.bi,_M);_M.compose(_P.set(g.x,y+1.15+bob,g.z),_Q,_S1);B.mHead.setMatrixAt(g.bi,_M);
        if(g.si>=0){_M.compose(_P.set(g.x+fx*0.24-fz*0.12,y+0.58+bob,g.z+fz*0.24+fx*0.12),_Q,_S1);B.mShield.setMatrixAt(g.si,_M);}
        if(g.pi>=0){_M.compose(_P.set(g.x+fz*0.2+fx*0.05,y+0.35+bob,g.z-fx*0.2+fz*0.05),_Qs,_Ss);B.mSpear.setMatrixAt(g.pi,_M);}
        if(g.wi>=0){if(u.wpn==='sword'){const sw=fight?Math.max(0,Math.sin(B.t*5.5+g.bi*1.7))*1.7:0.35;_Q2.setFromEuler(_E2.set(sw,u.th,0,'YXZ'));_M.compose(_P.set(g.x+fz*0.24+fx*0.08,y+0.56+bob,g.z-fx*0.24+fz*0.08),_Q2,_S1);B.mSword.setMatrixAt(g.wi,_M);}
          else{_Q2.setFromEuler(_E2.set(0,u.th,0,'YXZ'));_M.compose(_P.set(g.x-fz*0.24+fx*0.12,y+0.72+bob,g.z+fx*0.24+fz*0.12),_Q2,_S1);B.mBow.setMatrixAt(g.wi,_M);}}}
    }
  }
  B.mBody.instanceMatrix.needsUpdate=true;B.mHead.instanceMatrix.needsUpdate=true;if(B.gearM)for(const t in B.gearM)B.gearM[t].m.instanceMatrix.needsUpdate=true;B.mHorse.instanceMatrix.needsUpdate=true;if(B.mEle){B.mEle.instanceMatrix.needsUpdate=true;if(B.animE)B.animE.needsUpdate=true;}if(B.mChr){B.mChr.instanceMatrix.needsUpdate=true;if(B.animC)B.animC.needsUpdate=true;}if(B.mCam){B.mCam.instanceMatrix.needsUpdate=true;if(B.animK)B.animK.needsUpdate=true;}B.mShield.instanceMatrix.needsUpdate=true;B.mSpear.instanceMatrix.needsUpdate=true;
  for(const u of B.units)if(u.gm){const G=u.gm;if(!active(u)||u.genDead){G.outer.visible=false;continue;}G.outer.visible=true;
    const fx=Math.sin(u.th),fz=Math.cos(u.th),x=u.x+fx*3,z=u.z+fz*3;G.outer.position.set(x,gh(x,z),z);G.outer.rotation.y=u.th;
    const mv=u.state==='move'||u.state==='routing',k=mv?1:u.engaged.length?0.35:0;G.ph+=dt*(mv?7.6:4);if(G.hero){G.hero.userData.walk(G.ph/6*7.6/7.6,k);continue;}for(const P of G.piv)P.p.rotation.x+=((Math.sin(G.ph+P.ph)*P.amp*k)-P.p.rotation.x)*Math.min(1,dt*10);}
  if(B.fall&&B.fall.length){for(let i=B.fall.length-1;i>=0;i--){const F=B.fall[i],k=clamp((B.t-F.t0)/0.5,0,1),a=k*k*Math.PI/2*0.98;
      _Q2.setFromEuler(_E2.set(-a,F.r,0,'YXZ'));_M.compose(_P.set(F.x,F.y+0.04*k,F.z),_Q2,_S1);B.mBody.setMatrixAt(F.g.bi,_M);
      _P.set(0,1.15,0).applyQuaternion(_Q2).add(_V2.set(F.x,F.y+0.04*k,F.z));_M.compose(_P,_Q2,_S1);B.mHead.setMatrixAt(F.g.bi,_M);if(k>=1)B.fall.splice(i,1);}}
  try{detFrame(B);}catch(e){}
  B.mSword.instanceMatrix.needsUpdate=true;B.mBow.instanceMatrix.needsUpdate=true;
  B.mLimb.instanceMatrix.needsUpdate=true;B.mGun.instanceMatrix.needsUpdate=true;B.mShadow.instanceMatrix.needsUpdate=true;B.animL.needsUpdate=true;B.animH.needsUpdate=true;FIGU.uT.value=B.t;
}
const _D=new THREE.Object3D();
function updateArrows(){
  const B=BATTLE;
  for(let i=B.arrows.length-1;i>=0;i--){
    const a=B.arrows[i],k=(B.t-a.t0)/a.dur;
    if(k>=1){B.mArrow.setMatrixAt(a.idx,ZERO);B.freeArrows.push(a.idx);B.arrows.splice(i,1);continue;}
    if(k<0)continue;
    const p=q=>[a.sx+(a.ex-a.sx)*q,a.sy+(a.ey-a.sy)*q+a.h*4*q*(1-q),a.sz+(a.ez-a.sz)*q];
    const[x,y,z]=p(k),[x2,y2,z2]=p(Math.min(1,k+0.02));
    _D.position.set(x,y,z);_D.lookAt(x2,y2,z2);_D.updateMatrix();B.mArrow.setMatrixAt(a.idx,_D.matrix);
  }
  B.mArrow.instanceMatrix.needsUpdate=true;
}
function battleFrame(dt){TU.uSea.value=BATTLE&&BATTLE.season!=null?BATTLE.season:season();
  const B=BATTLE;
  if(!B.paused&&!B.ended){let rem=dt*B.speed;while(rem>0&&!B.ended&&BATTLE===B){const s=Math.min(0.05,rem);simStep(s);rem-=s;}}
  if(BATTLE!==B)return;
  if(!B.paused&&!B.ended)for(const u of B.units)if(u.ally&&active(u)&&u.state!=='routing'&&(!u.order||u.order.type==='attack'&&!active(u.order.target))){const t=nearestEnemy(u,999,true);if(t)u.order={type:'attack',target:t};}
  AUDIO.battle(B.paused||B.ended?0:B.units.filter(u=>active(u)&&u.state==='fight').length/2,B.paused?0:dt*B.speed);
  updateFigures(B.paused?0:dt*B.speed);updateArrows();try{gunFrame(B);}catch(e){}try{if(!B.paused&&!B.ended)siegeEqFrame(dt*B.speed);}catch(e){}weatherFrame(B.paused?0:dt*B.speed);try{FLAGU.uT.value=performance.now()/1000;dustEmit(B,B.paused?0:dt*B.speed);smokeFrame(B,B.paused?0:dt*B.speed);}catch(e){}
  const tgts=new Set();for(const s of B.sel)if(s.order&&s.order.type==='attack')tgts.add(s.order.target);
  for(const u of B.units){
    const vis=active(u);u.banner.visible=vis;
    if(vis){u.banner.position.set(u.x,gh(u.x,u.z),u.z);u.banner.rotation.y=u.th;}
    u.ring.visible=vis&&(B.sel.has(u)||tgts.has(u));
    if(u.ring.visible){u.ring.material=B.sel.has(u)?BMAT.sel:BMAT.tgt;u.ring.position.set(u.x,gh(u.x,u.z)+0.15,u.z);const r=Math.max(u.hw,u.hd)+0.6;u.ring.scale.set(r,1,r);}
  }
  if(B.markT>0){B.markT-=dt;BMAT.mark.opacity=clamp(B.markT,0,1)*0.9;if(B.markT<=0)B.marker.visible=false;}
  applyCam();{const c0=performance.now();KNB.zeichne(B.scene,camera);try{FPSMON.tick(performance.now(),performance.now()-c0);}catch(e){}}
  for(const u of B.units){if(!active(u)){u.chip.style.visibility='hidden';continue;}placeEl(u.chip,u.x,gh(u.x,u.z)+3.5,u.z);}
  B.uiT-=dt;if(B.uiT<=0)updateBUI();
}

/* ---------- Bedienung ---------- */
function pickUnit(x,y){
  let best=null,bd=Infinity;
  for(const u of BATTLE.units){
    if(!active(u)||u.ally)continue;
    V.set(u.x,gh(u.x,u.z)+0.6,u.z).project(camera);const sx=(V.x+1)/2*innerWidth,sy=(1-V.y)/2*innerHeight;
    const fx=Math.sin(u.th),fz=Math.cos(u.th);V.set(u.x+fz*u.hw,gh(u.x,u.z)+0.6,u.z-fx*u.hw).project(camera);
    const rs=Math.hypot((V.x+1)/2*innerWidth-sx,(1-V.y)/2*innerHeight-sy);
    const d=Math.hypot(x-sx,y-sy);if(d<Math.max(30,rs*1.05)&&d<bd){bd=d;best=u;}
  }
  return best;
}
function unitTap(u){
  const B=BATTLE;if(!B||B.ended)return;
  if(u.ally){bmsg(`${u.name}: verbündete Truppen von ${FACTIONS[u.f].name} kämpfen selbstständig`,'info');return;}
  if(u.side===0){if(u.state==='routing'){bmsg(`${u.name} fliehen und hören keine Befehle`,'bad');return;}
    if(B.multi){if(B.sel.has(u))B.sel.delete(u);else B.sel.add(u);}else{B.sel.clear();B.sel.add(u);}}
  else if(B.sel.size){orderAttack(u);}
  else bmsg(`${u.name}: ${Math.round(u.men)} Mann`);
  updateBUI();
}
function battleTap(x,y){
  const B=BATTLE;if(B.ended)return;
  const u=pickUnit(x,y);if(u){unitTap(u);return;}
  if(!B.sel.size)return;
  ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const hit=ray.intersectObject(B.ground)[0];if(hit)orderMoveTo(hit.point.x,hit.point.z);
}
function selList(){return[...BATTLE.sel].filter(u=>active(u)&&u.state!=='routing');}
function orderMoveTo(px,pz){
  const B=BATTLE,list=selList();if(!list.length)return;
  let cx=0,cz=0;list.forEach(u=>{cx+=u.x;cz+=u.z;});cx/=list.length;cz/=list.length;
  const dx=px-cx,dz=pz-cz,far=Math.hypot(dx,dz)>3,th=Math.atan2(dx,dz);
  AUDIO.sfx('click');list.forEach(u=>{u.order={type:'move',x:clamp(px+(u.x-cx),-BW,BW),z:clamp(pz+(u.z-cz),-BD,BD)};if(far)u.tth=th;});
  B.marker.position.set(px,gh(px,pz)+0.15,pz);B.marker.scale.setScalar(1.6);B.marker.visible=true;B.markT=1.2;
}
function orderPath(w){
  const B=BATTLE,list=selList();if(!list.length)return;
  const pts=[];for(const p of w){const l=pts[pts.length-1];if(!l||Math.hypot(p.x-l.x,p.z-l.z)>1.6)pts.push({x:p.x,z:p.z});}
  const end=w[w.length-1];if(pts.length&&Math.hypot(end.x-pts[pts.length-1].x,end.z-pts[pts.length-1].z)>0.3)pts.push({x:end.x,z:end.z});
  let cx=0,cz=0;list.forEach(u=>{cx+=u.x;cz+=u.z;});cx/=list.length;cz/=list.length;
  const s0=pts[0],ox=cx-s0.x,oz=cz-s0.z,shift=Math.hypot(ox,oz)<4;
  const L=pts[pts.length-1],P2=pts[Math.max(0,pts.length-2)],th=Math.atan2(L.x-P2.x,L.z-P2.z);
  AUDIO.sfx('click');
  list.forEach(u=>{const dx=u.x-cx,dz=u.z-cz;u.order={type:'path',pts:pts.map(p=>({x:clamp(p.x+(shift?dx:dx*0.4),-BW,BW),z:clamp(p.z+(shift?dz:dz*0.4),-BD,BD)})),i:0};u.tth=th;});
  B.marker.position.set(L.x,gh(L.x,L.z)+0.15,L.z);B.marker.scale.setScalar(1.6);B.marker.visible=true;B.markT=1.4;bmsg('Marschweg gesetzt');
}
function orderFront(A,Bp){
  const B=BATTLE,list=selList();if(!list.length)return;
  let vx=Bp.x-A.x,vz=Bp.z-A.z;let len=Math.hypot(vx,vz);
  const need=list.reduce((s,u)=>s+Math.max(4,u.hw*2+1),0);
  if(len<need){const mx=(A.x+Bp.x)/2,mz=(A.z+Bp.z)/2,ux=len>0.5?vx/len:1,uz=len>0.5?vz/len:0;A={x:mx-ux*need/2,z:mz-uz*need/2};Bp={x:mx+ux*need/2,z:mz+uz*need/2};vx=Bp.x-A.x;vz=Bp.z-A.z;len=need;}
  const ux=vx/len,uz=vz/len;let nx=-uz,nz=ux;
  const en=B.units.filter(v=>v.side===1&&active(v));let ex=0,ez=-30;if(en.length){ex=en.reduce((s,v)=>s+v.x,0)/en.length;ez=en.reduce((s,v)=>s+v.z,0)/en.length;}
  const mx=(A.x+Bp.x)/2,mz=(A.z+Bp.z)/2;if((ex-mx)*nx+(ez-mz)*nz<0){nx=-nx;nz=-nz;}
  const th=Math.atan2(nx,nz);
  const sorted=list.slice().sort((a,b)=>(a.x*ux+a.z*uz)-(b.x*ux+b.z*uz));
  AUDIO.sfx('click');
  sorted.forEach((u,k)=>{const t=(k+0.5)/sorted.length,px=A.x+vx*t,pz=A.z+vz*t;u.order={type:'move',x:clamp(px,-BW,BW),z:clamp(pz,-BD,BD)};u.tth=th;});
  B.marker.position.set(mx,gh(mx,mz)+0.15,mz);B.marker.scale.setScalar(1.6);B.marker.visible=true;B.markT=1.2;bmsg('Neue Frontlinie');
}
function orderAttack(t){AUDIO.sfx('click');const list=selList();list.forEach(u=>u.order={type:'attack',target:t});if(list.length)bmsg(`Angriff auf ${t.name}`);}
function bmsg(t,cls){const box=$('#bmsg');if(!box)return;const d=document.createElement('div');d.className=cls||'';d.textContent=t;box.appendChild(d);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>d.remove(),2600);}

function buildBattleUI(){
  const B=BATTLE;
  $('#bui').hidden=false;
  [0,1].forEach(s=>{const f=s===0?S.player:B.enemyF;const el=$('#bside'+s);el.querySelector('.crest').setAttribute('style',cst(f));el.style.setProperty('--c',FACTIONS[f].color);});
  const bl=$('#blabels');bl.innerHTML='';
  for(const u of B.units){
    const c=document.createElement('button');c.className='bchip';c.style.setProperty('--c',FACTIONS[u.f].color);
    c.innerHTML=`${ICON[u.role]}<span class="num"></span>`;c.setAttribute('aria-label',u.name);
    c.addEventListener('click',e=>{e.stopPropagation();unitTap(u);});bl.appendChild(c);u.chip=c;
  }
  const cards=$('#bcards');cards.innerHTML='';
  for(const u of B.units.filter(u=>u.side===0)){
    const c=document.createElement('button');c.className='bcard';
    c.innerHTML=`<span class="t">${uImg(u.f,u.role,u.ref&&u.ref.ep!=null?Math.min(u.ref.ep,ep()):ep(),u.name,false)||ICON[u.role]}<span>${esc(u.name)}</span>${u.rank?`<em class="rkb">${'★'.repeat(u.rank)}</em>`:''}</span><span class="pbar men"><i></i></span><span class="pbar mor"><i></i></span><span class="st"></span>`;
    c.addEventListener('click',()=>{if(!active(u)||u.state==='routing'||B.ended)return;if(B.sel.has(u))B.sel.delete(u);else B.sel.add(u);updateBUI();});
    cards.appendChild(c);u.card=c;
  }
  updateBUI();
}
function updateBUI(){
  const B=BATTLE;if(!B)return;B.uiT=0.2;
  [0,1].forEach(s=>{const el=$('#bside'+s);el.querySelector('i').style.width=clamp(sidePower(s)/Math.max(1,B.init[s])*100,0,100)+'%';
    el.querySelector('b').textContent=`${FACTIONS[s===0?S.player:B.enemyF].name} · ${Math.round(B.units.filter(u=>u.side===s&&active(u)).reduce((a,u)=>a+u.men,0))}`;});
  $('#bTime').textContent=fmtTime(Math.max(0,B.limit-B.t));
  const pb=$('#bPause');pb.innerHTML=B.paused?PLAY_SVG:PAUSE_SVG;pb.setAttribute('aria-label',B.paused?'Weiter':'Pause');
  $('#bSpeed').textContent=B.speed+'×';
  const tg=new Set();for(const s of B.sel)if(s.order&&s.order.type==='attack')tg.add(s.order.target);
  for(const u of B.units){
    u.chip.className='bchip'+(B.sel.has(u)?' sel':tg.has(u)?' tgt':'')+(u.state==='routing'?' rout':'');
    u.chip.lastChild.textContent=Math.round(u.men);
    if(u.card){
      const gone=!active(u);u.card.className='bcard'+(B.sel.has(u)?' sel':'')+(gone?' gone':'');
      u.card.querySelector('.men i').style.width=Math.round(u.men/u.maxMen*100)+'%';
      const mb=u.card.querySelector('.mor');mb.classList.toggle('low',u.morale<35);mb.querySelector('i').style.width=clamp(Math.round(u.morale),0,100)+'%';
      u.card.querySelector('.st').textContent=gone?'Geflohen':u.state==='routing'?'Flieht':u.state==='fight'?'Im Kampf':u.state==='move'?'Marschiert':u.st.range?`Bereit · ${u.ammo} Salven`:'Bereit';
    }
  }
  const sl=selList();
  $('#bhelp').textContent=sl.length?`${sl.length} gewählt · Boden antippen = marschieren · von der Einheit aus ziehen = Weg · auf Boden halten und ziehen = Frontlinie · Feind antippen = angreifen`:'Einheit antippen oder mit dem Finger über mehrere ziehen · halten = Info';
  const forms=new Set(sl.map(u=>u.form));
  const rng=sl.filter(u=>u.st.range&&u.role!=='art');
  document.querySelectorAll('#bbar [data-b]').forEach(b=>{const v=b.dataset.b;b.classList.toggle('on',(v==='line'||v==='wedge'||v==='circle')&&forms.size===1&&forms.has(v)||v==='multi'&&!!B.multi||v==='skirm'&&rng.length>0&&rng.every(u=>u.skirm));b.disabled=v==='skirm'?!rng.length:v!=='all'&&v!=='multi'&&!sl.length;
    if(v==='rally'||v==='inspire'){const g=bGen(0),cd=Math.ceil((B.ab[v]||0)-B.t);b.disabled=!g||cd>0;b.textContent=(v==='rally'?'⚑ Sammeln':'✦ Anfeuern')+(g&&cd>0?` ${cd}s`:'');b.title=v==='rally'?'Truppen im Umkreis des Feldherrn: Moral +30, Fliehende sammeln sich':'Truppen im Umkreis des Feldherrn: Angriff +25 % für 20 Sekunden';}});
}
$('#bbar').addEventListener('click',e=>{
  const b=e.target.closest('[data-b]');const B=BATTLE;if(!b||!B||B.ended||b.disabled)return;
  const v=b.dataset.b,own=B.units.filter(u=>u.side===0&&active(u)&&u.state!=='routing');
  if(v==='rally'||v==='inspire'){if(!useAbility(0,v))bmsg(bGen(0)?'Noch nicht bereit':'Kein Feldherr mehr auf dem Feld');return;}
  if(v==='all'){if(own.every(u=>B.sel.has(u)))B.sel.clear();else own.forEach(u=>B.sel.add(u));}
  else if(v==='multi'){B.multi=!B.multi;bmsg(B.multi?'Mehrfachauswahl: Einheiten nacheinander antippen':'Mehrfachauswahl aus');}
  else if(v==='same'){const rs=new Set(selList().map(u=>u.role));own.filter(u=>rs.has(u.role)).forEach(u=>B.sel.add(u));bmsg(`${selList().length} Einheiten gleicher Art gewählt`);}
  else if(v==='skirm'){const L=selList().filter(u=>u.st.range&&u.role!=='art');if(L.length){const on=!L.every(u=>u.skirm);L.forEach(u=>u.skirm=on);bmsg(on?'Plänkeln an: Fernkämpfer weichen dem Nahkampf aus':'Plänkeln aus: Fernkämpfer halten die Stellung');}}
  else if(v==='halt')selList().forEach(u=>u.order=null);
  else selList().forEach(u=>{u.form=v;computeSlots(u);});
  updateBUI();
});
$('#bPause').addEventListener('click',()=>{const B=BATTLE;if(!B||B.ended)return;B.paused=!B.paused;AUDIO.sfx('click');updateBUI();});
$('#bSpeed').addEventListener('click',()=>{const B=BATTLE;if(!B)return;B.speed=B.speed===1?2:B.speed===2?3:1;updateBUI();});
$('#bMenu').addEventListener('click',()=>{const B=BATTLE;if(!B||B.ended)return;const was=B.paused;B.paused=true;updateBUI();
  showModal(`<h2>Schlacht</h2><p class="sub">Restzeit ${fmtTime(Math.max(0,B.limit-B.t))}. Läuft die Zeit ab, gewinnt der Verteidiger.</p>`,
  [{label:'Weiterkämpfen',cls:'primary',fn:()=>{B.paused=was;updateBUI();}},{label:'Automatisch beenden',fn:autoFinish},{label:'Rückzug',cls:'danger',fn:retreat}]);});

function briefing(){
  if(BATTLE.wall)setTimeout(()=>bmsg(BATTLE.wall.ds===1?'Belagerungsschlacht: Brich das Tor mit Artillerie oder Fußtruppen, oder stürme mit Leitern über die Mauer':'Die Stadt wird bestürmt: Halte Tor und Mauern',BATTLE.wall.ds===1?'good':'bad'),1200);
  const B=BATTLE,d=PROV_DEF[B.ti],me=B.units.filter(u=>u.side===0),en=B.units.filter(u=>u.side===1);
  const men=l=>Math.round(l.reduce((s,u)=>s+u.men,0));
  showModal(`<h2>Schlacht bei ${esc(d.city)}</h2><p class="sub">${esc(d.name)} · ${B.attSide===0?'Du greifst an':'Du verteidigst'}</p>
  <div class="vs"><div><div class="who"><span class="crest" style="${cst(S.player)}"></span>Du</div><dl><dt>Einheiten</dt><dd>${me.length}</dd><dt>Mann</dt><dd>${men(me)}</dd></dl></div>
  <div><div class="who"><span class="crest" style="${cst(B.enemyF)}"></span>${esc(FACTIONS[B.enemyF].name)}</div><dl><dt>Einheiten</dt><dd>${en.length}</dd><dt>Mann</dt><dd>${men(en)}</dd></dl></div></div>
  <ul class="log" style="margin-top:12px"><li><span>Gelände</span>${TERR_N[B.terr]||''}${B.river?' Ein Fluss trennt die Heere: Übersetzen geht nur an den zwei hellen Furten, deine Truppen nehmen den Weg dorthin von selbst. In der Furt sind sie langsam und verwundbar, wer sie hält, ist im Vorteil.':''}</li>
  <li><span>Wetter</span>${WEATHER[B.weather].ico} ${WEATHER[B.weather].n}: ${WEATHER[B.weather].d}</li>
  <li><span>Befehle</span>Einheit antippen, dann Boden (marschieren) oder Feind (angreifen).</li>
  <li><span>Mehrere</span>„＋ Mehrfach“ und Einheiten antippen, Karten unten antippen oder „Alle“. „Gleiche“ wählt alle derselben Art.</li>
  <li><span>Taktik</span>Flanke und Rücken treffen doppelt. Speere stoppen Reiter, Reiter brechen Schützen. Hügel geben Vorteil, Wald bremst Reiter und schützt vor Pfeilen.</li>
  <li><span>Pause</span>Oben links neben der Zeit. Auch in der Pause kannst du Befehle geben.</li><li><span>Feldherr</span>Steht hinter deiner Linie. Truppen in seiner Nähe halten länger stand. ⚑ Sammeln: Moral +30, Fliehende kehren zurück (alle 45 s). ✦ Anfeuern: Angriff +25 % für 20 s (alle 60 s). Fällt er, sinkt die Moral aller.</li><li><span>Geschütze</span>Treffen hart, auch benachbarte Einheiten, und erschüttern die Moral.</li></ul>`,
  [{label:'Schlacht beginnen',cls:'primary',fn:()=>{if(BATTLE){BATTLE.paused=false;updateBUI();}}}]);
}
function autoFinish(){
  const B=BATTLE;if(!B||B.ended)return;
  const p=[0,1].map(s=>Math.max(0.01,sidePower(s))),defS=B.attSide===0?1:0;
  const r0=p[0]*rnd(0.85,1.15)*(defS===0?1.06:1),r1=p[1]*rnd(0.85,1.15)*(defS===1?1.06:1),w=r0>=r1?0:1,r=w===0?r1/r0:r0/r1;
  for(const u of B.units){if(!active(u))continue;const f=u.side===w?0.06+0.25*r:0.4+0.3*(1-r);u.men=Math.max(0,u.men*(1-clamp(f*rnd(0.8,1.2),0,1)));}
  endBattle(w,'auto');
}
function retreat(){const B=BATTLE;if(!B||B.ended)return;for(const u of B.units)if(u.side===0)u.men*=0.88;endBattle(1,'retreat');}
function endBattle(winSide,how){
  const B=BATTLE;if(!B||B.ended)return;B.ended=true;B.paused=true;
  const P=S.prov[B.ti];
  for(const u of B.units)if(u.ref){let m=Math.max(0,Math.round(u.men));if(m<unitStat(u.f,u.role).men*0.18)m=0;u.ref.men=m;}
  const attWin=winSide===B.attSide;
  if(!attWin){const mil=B.units.filter(u=>u.mil);if(mil.length)P.gar=clamp(Math.round(mil.reduce((s,u)=>s+Math.max(0,u.men),0)/120*7),1,PROV_DEF[B.ti].gar);}
  if(how==='field'||how==='time')bmsg(winSide===0?'Sieg!':'Niederlage',(winSide===0?'good':'bad')+' big');
  updateBUI();
  setTimeout(()=>{
    teardownBattle(B);
    const res=concludeAttack(B.ctx,attWin);battleLog(res);
    if(B.attSide===0){UI.mode=res.captured?'prov':'idle';UI.sel=res.captured?B.ti:null;UI.army=null;}
    refreshOwnership();refresh();showBattle(res,B.done);
  },how==='field'||how==='time'?1600:0);
}
function teardownBattle(B){
  if(BATTLE===B)BATTLE=null;CV=CAM;AUDIO.setTheme('map');needRender=5;
  $('#bui').hidden=true;$('#blabels').innerHTML='';$('#bcards').innerHTML='';$('#bmsg').innerHTML='';
  labelsEl.style.display='';$('#top').hidden=false;$('#sheet').hidden=false;
  B.scene.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose();if(o.isMesh&&o.geometry&&!BGEO_SET.has(o.geometry)&&!o.geometry.userData.keep)o.geometry.dispose();});
  if(B.ground.material.map)B.ground.material.map.dispose();B.ground.material.dispose();
}

/* ---------- Gegnerischer Angriff auf eigenes Heer ---------- */
function retreatTarget(a){let best=null,bs=-1e9;for(const n of ADJ[a.p]){if(isSeaLink(a.p,n))continue;const o=S.prov[n].owner;if(o!==a.f&&!isAlly(a.f,o))continue;
    if(armiesAt(n).some(x=>x.f!==a.f&&atWar(a.f,x.f)))continue;const sc=-threat(n,a.f)/20+(o===a.f?3:0)+provDefense(n)/80+Math.random()*0.1;if(sc>bs){bs=sc;best=n;}}return best;}
function doRetreat(a,loss){const t=retreatTarget(a);if(t==null)return null;genDeed(a,'r');if(loss){applyLoss(a,loss);a.units=a.units.filter(u=>u.men>0);}clearStance(a);a.st=null;a.p=t;a.pos=null;a.mp=0;a.goal=null;return t;}
function canRetreatManual(a){if(!a||a.f!==S.player||a.mp<=0)return{ok:false,why:'Keine Bewegung mehr'};const foreign=S.prov[a.p].owner!==a.f,near=[...ADJ[a.p]].some(n=>armiesAt(n).some(x=>atWar(a.f,x.f)));
  if(!foreign&&!near)return{ok:false,why:'Kein Feind in der Nähe'};return retreatTarget(a)==null?{ok:false,why:'Kein sicherer Rückzugsweg'}:{ok:true};}
function processPending(done){
  const n=PENDING.shift();if(!n){done();return;}
  const a=getArmy(n.aid);
  if(n.lager){if(!a||S.over||a.p!==n.ti||!siegersIn(n.ti,a.f).some(x=>x.f===S.player)){processPending(done);return;}refreshOwnership();refresh();const c=CAP[n.ti];camTween={tx:c.x,tz:c.z+.6,d:9};lagerWahl(a,n.ti,res=>{if(res)showBattle(res,()=>processPending(done));else processPending(done);});return;}
  if(!a||S.over||S.prov[n.ti].owner!==S.player||!ADJ[a.p].has(n.ti)||S.prov[a.p].owner!==a.f){processPending(done);return;}
  if(S.mp||!armiesAt(n.ti).some(x=>x.f===S.player)){battleLog(resolveAttack(a,n.ti));refreshOwnership();processPending(done);return;}
  refreshOwnership();refresh();const c=CAP[n.ti];camTween={tx:c.x,tz:c.z+0.6,d:12};
  if(n.nacht==null)n.nacht=nachtKI(a,n.ti);const cx=startAttackCtx(a,n.ti),att=cx.res.att,def=cx.res.def,[ot,oc]=oddsText(def/Math.max(1,att)),pct=Math.round(clamp(def/(att+def),0.03,0.97)*100);
  showModal(`${vbAn()?heroHtml('dip_krieg',S.turn+'_v'+n.ti,true)||heroHtml('siege',S.turn+'_v'+n.ti,true):''}<h2>${n.nacht?'Überfall in der Nacht':'Angriff durch '+esc(FACTIONS[a.f].name)}</h2><p class="sub">${esc(a.name)}${n.nacht?' von '+esc(FACTIONS[a.f].name)+' kommt im Dunkeln nach':' marschiert auf'} ${esc(PROV_DEF[n.ti].name)}</p>
  <div class="vs"><div><div class="who"><span class="crest" style="${cst(S.player)}"></span>Du</div><dl><dt>Stärke</dt><dd>${Math.round(def)}</dd><dt>Garnison</dt><dd>${S.prov[n.ti].gar}</dd></dl></div>
  <div><div class="who"><span class="crest" style="${cst(a.f)}"></span>${esc(FACTIONS[a.f].name)}</div><dl><dt>Stärke</dt><dd>${Math.round(att)}</dd><dt>Einheiten</dt><dd>${a.units.length}</dd></dl></div></div>
  <div class="odds"><span>Aussicht</span><span class="meter"><i style="width:${pct}%;background:${oc}"></i></span><span style="color:${oc}">${ot}</span></div><p class="note">Rückzug: Deine Heere weichen mit 10 % Verlusten in einen sicheren Nachbarort aus. Dann kämpft nur die Garnison.</p>`,
  [{label:'Berechnen',fn:()=>{tokAttack(a,n.ti,()=>{const res=resolveAttack(a,n.ti);battleLog(res);refreshOwnership();refresh();showBattle(res,()=>processPending(done));});}},
   ...(armiesAt(n.ti).filter(x=>x.f===S.player).every(x=>retreatTarget(x)!=null)?[{label:'Rückzug',fn:()=>{const mine=armiesAt(n.ti).filter(x=>x.f===S.player);const to=mine.map(x=>doRetreat(x,0.1));
     addLog(`Deine Heere ziehen sich aus ${PROV_DEF[n.ti].name} nach ${PROV_DEF[to[0]].name} zurück.`,true,'info');const res=resolveAttack(a,n.ti);battleLog(res);refreshOwnership();refresh();showBattle(res,()=>processPending(done));}}]:[]),
   {label:'Schlacht schlagen',cls:'primary',fn:()=>zurSchlacht({a,ti:n.ti,playerAttacker:false,nacht:n.nacht,done:()=>processPending(done)})}]);
}


// ---------- Spuren auf der Karte: Rauch über Belagerungen, Feuer nach Plünderung, Pestfahne, Baugerüst, Schlachtfelder ----------
const MARKG=new THREE.Group();scene.add(MARKG);
const MKM={smoke:new THREE.MeshLambertMaterial({color:'#7a746c',transparent:true,opacity:0.5,depthWrite:false}),dsmoke:new THREE.MeshLambertMaterial({color:'#3b3631',transparent:true,opacity:0.55,depthWrite:false}),
  fire:new THREE.MeshBasicMaterial({color:'#ff7a1f'}),fire2:new THREE.MeshBasicMaterial({color:'#ffd35a'}),wood:new THREE.LineBasicMaterial({color:'#a07a44'}),
  pole:new THREE.MeshLambertMaterial({color:'#4d3b28'}),plague:new THREE.MeshLambertMaterial({color:'#e2c62e',side:THREE.DoubleSide}),mound:new THREE.MeshLambertMaterial({color:'#6e5a3c'})};
const MKG={sph:new THREE.SphereGeometry(1,10,8),cone:new THREE.ConeGeometry(1,1,7),disc:new THREE.CircleGeometry(1,24),box:new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),
  pole:new THREE.CylinderGeometry(1,1,1,5),flag:new THREE.PlaneGeometry(1,1),mound:new THREE.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI/2),tent:new THREE.ConeGeometry(1,1,4),sbox:new THREE.BoxGeometry(1,1,1)};
Object.assign(MKM,{tent:new THREE.MeshLambertMaterial({color:'#d8ccb0'}),tent2:new THREE.MeshLambertMaterial({color:'#b9a98a'}),swood:new THREE.MeshLambertMaterial({color:'#6b4a2a'}),hide:new THREE.MeshLambertMaterial({color:'#7a5a3a'}),iron:new THREE.MeshLambertMaterial({color:'#2e3034'})});
// Belagerungslager auf der Karte: Zelte hinter dem Heer, Belagerungsgerät vor der Mauer
function mkM(id,H,x,z,ry,W){const G=mdlStat(id,H,W,0);if(!G)return null;const m=new THREE.Mesh(G,OBJMAT);m.position.set(x,groundAt(x,z),z);m.rotation.y=ry||0;MARKG.add(m);return m;}
function campTent(f){try{const cu=facCul(f),pid=facPid(f)||'',e=ep();if(cu==='steppe')return'ff_jurte';if(/osman/i.test(pid)||['arabisch','berber','persisch','indisch'].includes(cu)||unitCulGroup(f,e)==='orient')return'ff_zelt_ori';if(e<=1&&(cu==='latein'||cu==='griechisch'||cu==='italisch'))return'ff_zelt_rom';return'ff_zelt_ma';}catch(er){return'ff_zelt_ma';}}
function mkSiegeCamp(ti,cityR){const s=siegeAt(ti);if(!s)return;const a=getArmy(s.aid);if(!a)return;const C=CAP[ti];const p=posOf(a)||campPt(ti,a.sFrom);if(!p)return;
  let dx=p.x-C.x,dz=p.z-C.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const px=-dz,pz=dx,face=Math.atan2(dx,dz);
  for(const[u,v,k]of[[-0.17,0.1,0],[0,0.16,1],[0.17,0.1,0],[-0.09,0.25,1],[0.1,0.26,0],[0.25,0.2,1]]){const x=p.x+px*u+dx*v,z=p.z+pz*u+dz*v;if(!isLandTex(x,z))continue;if(mkM(campTent(a.f),0.07,x,z,face+k))continue;const t=mk(MKG.tent,k?MKM.tent2:MKM.tent,x,groundAt(x,z)+0.028,z,0.042,0.056,0.042);t.rotation.y=face+Math.PI/4;}
  {const x=p.x+dx*0.2,z=p.z+dz*0.2;if(isLandTex(x,z)){mkM('ff_feuer',0.035,x,z,0);mkPlume(PLUME.feuer,x,z,.04,.045,8);}}
  const eq=siegeEq(a.f,ti),r=Math.min(rimR(ti,Math.atan2(dz,dx),cityR)+0.07,L*0.9),bx=C.x+dx*r,bz=C.z+dz*r;let slot=0;const at=()=>{const o=[0,-0.11,0.11,-0.22,0.22][slot++%5];return[bx+px*o,bz+pz*o];};
  if(eq.ram){const[x,z]=at(),y=groundAt(x,z);if(ep()<=2&&mkM('sg_ramme',0.06,x,z,face)){}else{const m=mk(MKG.sbox,MKM.hide,x,y+0.022,z,0.04,0.04,0.085);m.rotation.y=face;const ro=mk(MKG.tent,MKM.hide,x,y+0.052,z,0.034,0.03,0.06);ro.rotation.y=face+Math.PI/4;}}
  if(eq.tow){const[x,z]=at(),y=groundAt(x,z);if(mkM('sg_turm',0.2,x,z,face)){}else{const m=mk(MKG.sbox,MKM.swood,x,y+0.09,z,0.05,0.18,0.05);m.rotation.y=face;mk(MKG.sbox,MKM.hide,x,y+0.185,z,0.058,0.014,0.058).rotation.y=face;}}
  if(eq.lad)for(const o of[-0.05,0.05]){const[x0,z0]=[bx+px*(o+0.3),bz+pz*(o+0.3)];if(!isLandTex(x0,z0))continue;if(mkM('sg_leiter',0.11,x0,z0,face))continue;const y=groundAt(x0,z0);const l=mk(MKG.pole,MKM.pole,x0-dx*0.03,y+0.06,z0-dz*0.03,0.004,0.13,0.004);l.rotation.order='YXZ';l.rotation.y=face;l.rotation.x=-0.45;}
  const nA=a.units.filter(u=>u.r==='art'&&u.men>0).length;for(let k=0;k<Math.min(3,nA);k++){const[x,z]=at(),y=groundAt(x,z);{const ai=ep()>=3?'art_kan':ep()===2&&S.year>=1350?'art_bom':ep()===2?'sg_trebuchet':'sg_onager';if(mkM(ai,ai==='sg_onager'?0.07:ai==='sg_trebuchet'?0.11:0.06,x,z,face+Math.PI))continue;}
    if(ep()>=3){const c=mk(MKG.pole,MKM.iron,x,y+0.02,z,0.009,0.07,0.009);c.rotation.order='YXZ';c.rotation.y=face+Math.PI;c.rotation.x=Math.PI/2-0.15;mk(MKG.sbox,MKM.swood,x,y+0.01,z,0.03,0.016,0.03).rotation.y=face;}
    else{mk(MKG.sbox,MKM.swood,x,y+0.012,z,0.045,0.02,0.03).rotation.y=face;const arm=mk(MKG.pole,MKM.swood,x,y+0.045,z,0.004,0.08,0.004);arm.rotation.order='YXZ';arm.rotation.y=face;arm.rotation.x=0.6;}}}
const SCARM=[];
function mk(geo,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);MARKG.add(m);return m;}
// Rauchsäule und Feuer als bewegte Bildflächen, die sich zur Kamera drehen (23.12., ersetzt die alten Kugeln und Kegel); Fuß im Ursprung, Bewegung rechnet der Shader
const PLUME=(()=>{const g=new THREE.PlaneGeometry(1,1,1,8).translate(0,.5,0),V=`varying vec2 vU;varying float vS;void main(){vU=uv;vec4 c=modelMatrix*vec4(0.0,0.0,0.0,1.0);float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);vS=fract(c.x*3.7+c.z*5.3);
    vec3 re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),au=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*0.45+vec3(0.0,0.75,0.0));gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+re*position.x*sx+au*position.y*sy,1.0);}`,
  U={bod:{value:BODTEX},uT:TU.time,sc:TU.uSunC},K='uniform sampler2D bod;uniform float uT,uD;uniform vec3 sc;varying vec2 vU;varying float vS;float ns(vec2 p){return texture2D(bod,p).r*0.62+texture2D(bod,p*2.7+0.3).r*0.38;}';
  const rauch=d=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({uD:{value:d}},U),vertexShader:V,fragmentShader:K+`void main(){float y=vU.y,t=uT*0.035+vS*9.0;float n1=ns(vec2(vU.x*0.32+vS,y*0.42-t)),n2=ns(vec2(vU.x*0.8-vS,y*0.9-t*1.7));
    float x=vU.x-0.32-y*y*0.30-(n1-0.5)*0.55*y,w=0.045+0.17*pow(y,0.7);float d=1.0-smoothstep(w*0.25,w*1.15,abs(x)+(n2-0.5)*0.20*(0.3+y));
    float a=d*smoothstep(0.0,0.05,y)*pow(1.0-y,0.8)*(0.45+1.1*smoothstep(0.35,0.62,n2))*(0.55+0.35*uD);if(a<0.01)discard;
    float hell=0.62+0.5*smoothstep(0.25,-0.6,x/w)+(n2-0.5)*0.9;vec3 c=mix(mix(vec3(0.42,0.39,0.35),vec3(0.15,0.13,0.12),uD),vec3(0.50,0.48,0.45),y*0.7)*hell*(0.55+0.5*sc);
    c=mix(c,vec3(0.75,0.30,0.08),(1.0-smoothstep(0.0,0.13,y))*0.55);gl_FragColor=vec4(c,clamp(a*1.7,0.0,0.88));}`});
  const feuer=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({uD:{value:0}},U),vertexShader:V,fragmentShader:K+`void main(){float y=vU.y,t=uT*0.33+vS*7.0,x=(vU.x-0.5)*2.0;float n=ns(vec2(vU.x*0.42+vS,y*0.36-t)),n2=ns(vec2(vU.x*1.1-vS,y*0.8-t*1.6));
    float zunge=0.42+0.36*sin(vU.x*11.0+vS*20.0)*sin(vU.x*5.0+uT*2.3+vS*9.0)+(n-0.5)*1.5,f=smoothstep(0.0,0.35,zunge*(1.0-x*x)-y+(n2-0.5)*0.42);f*=smoothstep(1.0,0.55,abs(x));
    float glut=exp(-6.0*(x*x+y*y*3.0))*0.40;vec3 c=mix(vec3(0.85,0.16,0.02),vec3(1.0,0.72,0.25),smoothstep(0.25,0.95,f*(1.0-y*0.7)))*f+vec3(1.0,0.35,0.08)*glut;float a=clamp(max(c.r,max(c.g,c.b))*1.25,0.0,1.0);if(a<0.02)discard;gl_FragColor=vec4(c/max(a,0.02)*(0.92+0.12*sin(uT*9.0+vS*30.0))*1.1,a);}`});
  return{g,rauch:[rauch(0),rauch(1)],feuer};})();
function mkPlume(M,x,z,b,h,o){const m=mk(PLUME.g,M,x,groundAt(x,z),z,b,h,b);m.renderOrder=o;m.frustumCulled=false;return m;}
function mkSmoke(x,z,k,dark){mkPlume(PLUME.rauch[dark?1:0],x+.05*k,z,.42*k,.82*k,9);}
function mkFire(x,z){for(const[a,b,k]of[[0,0,1],[.05,.022,.7],[-.045,.03,.62]])mkPlume(PLUME.feuer,x+a,z+b,.085*k,.085*k,8);}
function mkScaffold(x,z){if(mkM('m_geruest',0.065,x,z,0))return;const y=groundAt(x,z),a=new THREE.LineSegments(MKG.box,MKM.wood);a.position.set(x,y+0.04,z);a.scale.set(0.06,0.07,0.06);MARKG.add(a);
  const b=new THREE.LineSegments(MKG.box,MKM.wood);b.position.set(x,y+0.09,z);b.scale.set(0.04,0.035,0.04);MARKG.add(b);mk(MKG.pole,MKM.pole,x+0.035,y+0.07,z,0.0025,0.15,0.0025);const j=mk(MKG.pole,MKM.pole,x+0.015,y+0.145,z,0.002,0.06,0.002);j.rotation.z=Math.PI/2;}
function mkPlague(x,z){const y=groundAt(x,z);mk(MKG.pole,MKM.pole,x,y+0.18,z,0.007,0.36,0.007);const f=mk(MKG.flag,MKM.plague,x+0.07,y+0.3,z,0.14,0.09,1);f.rotation.y=0.4;}
function mkScar(x,z,k){if(!isLandTex(x,z)||[[.12,0],[-.12,0],[0,.12],[0,-.12]].some(([a,b])=>!isLandTex(x+a,z+b)||Math.abs(heightAt(x+a,z+b)-heightAt(x,z))>.05))return;const y=groundAt(x,z),i=Math.min(SCARM.length,5);let M=SCARM.find(m=>Math.abs(m.userData.k-k)<0.01);
  if(!M){M=new THREE.MeshBasicMaterial({color:'#3a2c1e',map:mkScar.t||(mkScar.t=softTex([[30,32,1,26,[[0,255,255,255,.75],[1,255,255,255,0]]],[42,26,1,16,[[0,255,255,255,.5],[1,255,255,255,0]]]])),transparent:true,opacity:0.3*k,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});M.userData.k=k;SCARM.push(M);}
  const d=mk(MKG.disc,M,x,y+0.012,z,0.15);d.rotation.x=-Math.PI/2;
  if(mkM('m_grabhuegel',0,x+0.05,z+0.02,0.5,0.1))return;[[0.08,0.04],[-0.07,0.07],[0.01,-0.08],[-0.03,-0.02]].forEach(([dx,dz])=>mk(MKG.mound,MKM.mound,x+dx,groundAt(x+dx,z+dz),z+dz,0.014,0.01,0.02));}
// Besitzwechsel: Banner des neuen Herrn und ein Ring in seiner Farbe
const FLIPM={},FLIPRING=new THREE.RingGeometry(0.8,1,32);function flipMat(f,k){const key=f+'_'+k;if(!FLIPM[key])FLIPM[key]=new THREE.MeshBasicMaterial({color:FACTIONS[f]?FACTIONS[f].color:'#ccc',transparent:true,opacity:0.4*k,depthWrite:false});else FLIPM[key].color.set(FACTIONS[f]?FACTIONS[f].color:'#ccc');return FLIPM[key];}
function mkFlip(x,z,f,k,r){const y=groundAt(x,z);const ring=mk(FLIPRING,flipMat(f,k),x,y+0.014,z,r*.8+0.05);ring.rotation.x=-Math.PI/2;
  const bx=x+r*0.7,bz=z-r*0.5,by=groundAt(bx,bz);mk(MKG.pole,MKM.pole,bx,by+0.11,bz,0.004,0.22,0.004);const fl=mk(MKG.flag,FMAT[f]||MKM.plague,bx+0.042,by+0.19,bz,0.084,0.055,1);fl.rotation.y=0.5;}
function syncMarks(){while(MARKG.children.length)MARKG.remove(MARKG.children[0]);try{ruinenKarte();}catch(e){console.warn('Ruinen',e);}if(!S)return;
  const vis=pi=>CAP[pi]&&isAct(pi)&&isKnown(pi),cr=pi=>{try{const cc=CITY[pi];return Math.max(0.22,cc&&cc.tier&&KIT_ON&&KIT[ep()]?CITY_R[cc.tier]:0.22);}catch(e){return 0.22;}};
  for(const k in (S.sieges||{})){const pi=+k;if(vis(pi)){const c=CAP[pi];mkSmoke(c.x+0.04,c.z-0.04,1,true);try{mkSiegeCamp(pi,cr(pi));}catch(e){console.warn('Lager',e);}}}
  S.prov.forEach((P,pi)=>{if(!vis(pi))return;const c=CAP[pi];
    const r=cr(pi),at=(a,f)=>[c.x+Math.cos(a)*r*f,c.z+Math.sin(a)*r*f];
    if(P.raid!=null&&S.turn-P.raid<=2){for(const a of[0.3,1.4,2.6,4.2])mkFire(...at(a,0.95));mkSmoke(...at(1.4,0.95),1,false);mkSmoke(...at(4.2,0.95),0.8,false);}
    if(P.dv&&dvSev(pi)>=0.5){mkSmoke(...at(0.8,0.9),0.9,false);mkSmoke(...at(3.4,1.0),0.7,false);}
    if(P.plague!=null&&S.turn-P.plague<=4)mkPlague(...at(3.6,1.02));
    try{weltMarks(P,pi,at,c,r);}catch(e){}
    if(P.flip!=null&&S.turn-P.flip<=2&&P.owner!=='frei')mkFlip(c.x,c.z,P.owner,S.turn-P.flip<=1?1:0.5,r);});
  for(const m of (S.marks||[])){const age=S.turn-m.t;if(age>4||!vis(m.pi))continue;const c=CAP[m.pi],dx=m.x-c.x,dz=m.z-c.z,L=Math.hypot(dx,dz)||1,d=Math.max(L,cr(m.pi)+0.3);mkScar(c.x+dx/L*d,c.z+dz/L*d,Math.round((1-age/5)*10)/10);}
  try{mkFelder(vis);}catch(e){console.warn('Schlachtfelder',e);}
  MARKG.visible=!CITYV;needRender=Math.max(needRender,2);}

// ---------- Lagebrett: was in dieser Runde Aufmerksamkeit braucht, ein Tap führt hin ----------
let TODO_I={};
function selProv(pi){UI.sel=pi;UI.army=null;UI.mode='prov';UI.preview=null;focusProv(pi,Math.min(CAM.d,12));refresh();}
function todoItems(){if(!S||S.over)return[];const me=S.player,out=[];try{const x=epochTodo();if(x)out.push(x);}catch(e){}
  try{const R=S.rat;if(R&&R.L.length&&!S.mp&&hofOpt().rat!=='aus')R.L.forEach(p=>out.push({k:'rat:'+p.k,rat:p,warn:(p.urg||0)>=4,pr:30+(p.urg||1)*12,t:p.txt,go:()=>jwCardOpen(p)}));}catch(e){}
  try{if(REP_LAST&&REP_LAST.turn===S.turn+':'+S.player&&!REP_LAST.seen)out.push({k:'rep',ico:'📜',n:REP_LAST.mine.length,t:'Rundenbericht',go:()=>{REP_LAST.seen=true;showReport(REP_LAST.mine,()=>{renderTodo();},REP_LAST.gl);}});}catch(e){}
  const ready=S.armies.filter(a=>a.f===me&&a.units.length&&a.mp>=maxMP(a)&&a.goal==null&&!a.st).sort((a,b)=>a.id-b.id);
  if(ready.length)out.push({k:'army',ico:'⚔',img:'heer',n:ready.length,t:ready.length===1?'Heer ohne Befehl':'Heere ohne Befehl',go:i=>{const a=ready[i%ready.length];selectArmy(a.id);focusProv(a.p,Math.min(CAM.d,12));}});
  const done=((S.doneB&&S.doneB[me])||[]).filter(pi=>S.prov[pi].owner===me);
  if(done.length)out.push({k:'built',ico:'🏛',img:'bau',n:done.length,t:done.length===1?'Bau fertig':'Bauten fertig',go:i=>selProv(done[i%done.length])});
  const unrest=provsOf(me).filter(pi=>provOrder(pi)<0).sort((a,b)=>provOrder(a)-provOrder(b));
  if(unrest.length)out.push({k:'unrest',ico:'🔥',img:'unruhe',n:unrest.length,t:'Unruhe',warn:true,go:i=>selProv(unrest[i%unrest.length])});try{eroTodo(out);}catch(e){console.warn('Belagerte Hauptstadt',e);}
  {const own=ratProv(me),upR=own.filter(pi=>{const P=S.prov[pi];return lvlOf(pi)>=2&&lvlOf(pi)<5&&(P.gr||0)>=100&&!P.up&&(landAn()||!(govOf(me,PROV_DEF[pi].reg)||{}).auto);});
   if(upR.length)out.push({k:'lvlup',ico:'🏘',img:'bau',n:upR.length,t:upR.length===1?'Aufstieg möglich':'Aufstiege möglich',go:i=>selProv(upR[i%upR.length])});
   const E=S.fac[me].eco;if(E&&E.needR){const miss=LVL_ALL.filter(N=>E.needR[N.id]!=null&&E.needR[N.id]<0.6).sort((a,b)=>E.needR[a.id]-E.needR[b.id]);
     if(miss.length){const N=miss[0],ps=own.filter(pi=>lvlOf(pi)>=N.lvl);out.push({k:'need',ico:'📦',img:'export',warn:true,t:ps.length===1?`${esc(PROV_DEF[ps[0]].city||PROV_DEF[ps[0]].name)} braucht ${N.n}`:`Siedlungen brauchen ${N.n}`,go:()=>openEconomy()});}}}
  {const I=income(me);let L=[];try{L=moneyLeaks(me);}catch(e){}const tot=L.reduce((s,x)=>s+x.amt,0);if(tot>=Math.max(15,Math.abs(I.tax)*0.12))out.push({k:'leak',ico:'💰',warn:true,n:tot,t:'Gold geht verloren',go:()=>openEconomy('fin')});}
  {const F=S.fac[me],own=ratProv(me),fr=own.filter(pi=>{const P=S.prov[pi];if(bBusy(pi)||P.build||(govOf(me,PROV_DEF[pi].reg)||{}).auto)return false;return slotsOf(pi)-slotsUsed(pi)>0||betrSlots(pi)-betrUsed(pi)>0;});
   if(typeof rolleSchritt==='function'&&ratGross()){{const V=own.filter(pi=>vtAn(pi)&&!S.prov[pi].vb&&!siegeAt(pi)).filter(pi=>{if(vqAn()){const T=viertelStand(pi);return T.stufen<T.max&&T.viertel.some(x=>(x.richtung||x.stufe!==1?[x.richtung]:x.richtungen).some(w=>viertelVorschau(pi,x.v,w).ok));}const A=vtVon(pi);if(Object.keys(A).length<vtPl(pi))return S.fac[me].gold>=150;return VT_O.some(o=>{if(!A[o])return false;const c=vtSchritt(pi,o,A[o].w);return!c.fertig&&!c.why;});});if(V.length)out.push({k:'slots',ico:'🏗',img:'bau',n:V.length,t:V.length===1?`${PROV_DEF[V[0]].city} kann ausgebaut werden`:'Städte können ausgebaut werden',go:i=>{const pi=V[(i||0)%V.length];if(vqAn()){szStadt(pi);return;}selProv(pi);focusProv(pi,8);}});}
    const q=own.filter(pi=>!vtAn(pi)&&!S.prov[pi].rb&&!S.prov[pi].build&&(landAn()||!(govOf(me,PROV_DEF[pi].reg)||{}).auto)),o=q.filter(pi=>!rolleVon(pi)),b=q.filter(pi=>rolleVon(pi)&&rolleSchritt(pi,rolleVon(pi)).ok);if(o.length)out.push({k:'slots',ico:'🏗',img:'bau',n:o.length,t:o.length===1?`${PROV_DEF[o[0]].city} braucht eine Aufgabe`:'Städte ohne Aufgabe',go:i=>selProv(o[i%o.length])});else if(b.length)out.push({k:'slots',ico:'🏗',img:'bau',n:b.length,t:b.length===1?`${PROV_DEF[b[0]].city} kann ausgebaut werden`:'Städte können wachsen',go:i=>selProv(b[i%b.length])});}
   else if(fr.length&&F.gold>=150*EPOCH_COST[ep()])out.push({k:'slots',ico:'🏗',img:'bau',n:fr.length,t:fr.length===1?'Freier Bauplatz':'Orte mit freiem Bauplatz',go:i=>selProv(fr[i%fr.length])});}
  {const ch=landAn()?[]:ratProv(me).filter(pi=>!pKind(pi)&&lvlOf(pi)>=3&&!S.prov[pi].kchg&&(landAn()||!(govOf(me,PROV_DEF[pi].reg)||{}).auto));if(ch.length)out.push({k:'kind',ico:'🏰',n:ch.length,t:ch.length===1?'Burg oder Stadt wählen':'Siedlungen: Burg oder Stadt wählen',go:i=>selProv(ch[i%ch.length])});}
  if(!S.fac[me].res)out.push({k:'res',ico:'📖',img:'forschung',t:'Forschung wählen',go:()=>$('#resBtn').click()});
  try{const D=gaD(me),w=gaOffen(me);if(w)out.push({k:'ag',ico:'🕵',img:'agent',warn:true,pr:85,t:w==='gp'?`Ein Anschlag droht in ${gaOrt(S.fac[me].gp.pi)}`:D.a?`${gaOrt(D.a.pi)}: Dein Auftrag braucht dich`:'Nachricht aus dem Verborgenen',go:()=>gaMelden(()=>{renderTop();refresh();})});
   else if(!D.a&&S.turn>3&&S.turn-(D.t||0)>=5){const Q=GAS.rat&&GAS.rat.t===S.turn&&GAS.rat.f===me?GAS.rat:(GAS.rat={t:S.turn,f:me,V:gaListe(me)[0]}),V=Q.V&&gaOk(me,Q.V.k,Q.V.pi,Q.V.x)?Q.V:null;/* je Runde einmal gesucht */if(V&&S.fac[me].gold>=V.g*2)out.push({k:'ag',ico:'🕵',img:'agent',t:`${gaTitel(V)}: ${gaOrt(V.pi)}`,go:()=>openHof('ag')});}}catch(e){console.warn('Geheimauftrag',e);}
  {const of=(S.contracts||[]).filter(c=>c.to===me&&c.st==='offer');if(of.length)out.push({k:'contract',ico:'📦',img:'export',n:of.length,t:of.length===1?'Lieferauftrag':'Lieferaufträge',go:()=>openEconomy('trade')});}
  try{if(polOn(me)){const P=polOf(me),bad=PKEYS.filter(p=>P[p]<=30);if(bad.length)out.push({k:'pol',ico:POL[bad[0]].ico,img:'hof',n:'',t:bad.map(p=>POL[p].n).join(' und ')+' unzufrieden',go:()=>openHof('pol')});}}catch(e){}
  try{const hof=hofOf(me),vac=OKEYS.filter(o=>!hof[o]&&(!OFFICES[o].rank||facRank(me)>=OFFICES[o].rank));if(vac.length)out.push({k:'hof',ico:'👑',img:'hof',n:vac.length,t:vac.length===1?'Amt unbesetzt':'Ämter unbesetzt',go:()=>openHof(hofNeu()?'amt':undefined)});}catch(e){}
  try{const regs=[...new Set(provsOf(me).map(pi=>PROV_DEF[pi].reg))].filter(r=>REG[r]&&!govOf(me,r)&&REG[r].provs.filter(pi=>S.prov[pi].owner===me&&isAct(pi)).length>=1).sort((x,y)=>REG[y].provs.filter(pi=>S.prov[pi].owner===me).length-REG[x].provs.filter(pi=>S.prov[pi].owner===me).length);if(regs.length){out.push({k:'gov',ico:'⚖️',img:'hof',n:regs.length,warn:false,t:regs.length===1?`Statthalter möglich: ${REG[regs[0]].name||'Provinz'}`:'Provinzen ohne Statthalter',go:i=>{openRegion(regs[i%regs.length]);setTimeout(()=>{try{const h=[...document.querySelectorAll('#dialog h3')].find(x=>/Statthalter/.test(x.textContent));if(h)h.scrollIntoView({block:'center'});}catch(e){}},60);}});}}catch(e){}
  try{const sh=relShares(me),top=sh[0],r=facRel(me);if(top&&r&&top[0]!==r&&top[1]>=0.5&&canAdoptRel(me,top[0]).ok)out.push({k:'rel',ico:'✝',img:'hof',n:Math.round(top[1]*100)+'%',t:`folgen ${relName(top[0])}`,go:()=>openHof('kir')});}catch(e){}
  try{const W=S.invW;if(W&&W.tgt===me&&!S.mp){const n=Math.max(0,W.due-S.turn);out.push({k:'inv',ico:'🐎',warn:true,n,t:n?`Heerzug in ${n} ${n===1?'Runde':'Runden'}`:'Heerzug diese Runde',go:()=>invOpen()});}else if(S.stm&&!S.mp){const C=crisisOf(S.stm.id),n=Math.max(1,S.stm.due-S.turn);if(C)out.push({k:'inv',ico:'🐎',warn:true,n:n+2,t:`${C.title}: noch etwa ${n} ${n===1?'Runde':'Runden'}`,go:()=>sturmZeigen()});}}catch(e){}
  try{const R=S.rise;if(R&&R.L&&!S.mp)for(const r of R.L)if(!r.off&&alive(r.f)&&S.turn-r.t0<6)out.push({k:'rise',ico:'⚑',warn:true,t:`Aufsteiger: ${FACTIONS[r.f].name}`,go:()=>openRiser(r.f)});}catch(e){}
  try{const C=S.coal;if(C&&C.t===me&&!S.mp)out.push({k:'coal',ico:'⚔',warn:true,n:C.m.length,t:'Koalition gegen dich',go:()=>openCoalition()});}catch(e){}
  const PR={coal:100,inv:96,epoch:90,rise:70,unrest:80,leak:62,need:60,army:55,rep:52,res:50,contract:45,built:40,lvlup:40,pol:40,rel:35,kind:30,slots:25,gov:24,hof:20,ag:20};
  {const ak=new Set(out.filter(x=>x.rat&&x.rat.act).map(x=>{const a=x.rat.act;return a.k==='research'?'res':a.k==='lvlup'?'lvlup':a.k==='gov'?'gov':a.k==='procure'?'need':a.k==='open'&&a.w==='build'?'slots':'';}));
   for(let i=out.length-1;i>=0;i--)if(!out[i].rat&&ak.has(out[i].k))out.splice(i,1);}/* Rat-Vorschlag ersetzt die gleichartige Aufgabe */
  out.forEach((x,i)=>{if(x.pr==null)x.pr=(PR[x.k]||20)+(x.warn?8:0);x.ix=i;});out.sort((a,b)=>b.pr-a.pr||a.ix-b.ix);
  return out;}
var REP_LAST=null,TODO_ALL=false,JW_CARD=null;
function jwShort(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).replace(/[\s,.;:]+\S*$/,'')+' …':t;}
function jwChip(x,i,cmp){if(x.rat){const p=x.rat,sp=ratSpeaker(S.player,p.o),O2=OFFICES[sp.o]||{ico:'👤'};
    return`<button class="tchip jwrat${x.warn?' warn':''}${JW_CARD&&JW_CARD.p===p?' on':''}" data-td="${i}" data-rato="${sp.o}" aria-label="Rat: ${esc(p.txt)}"><span class="ratp">${hofPic('berater',O2.ico)}</span><span class="tl">${esc(jwShort(p.txt,cmp?60:46))}</span></button>`;}
  return`<button class="tchip${x.warn?' warn':''}" data-td="${i}" aria-label="${esc(x.t)}">${x.img?`<img class="uico ti" src="img/ui_${x.img}.webp" alt="">`:`<span class="ti">${x.ico}</span>`}${x.n!=null?`<b>${x.n}</b>`:''}<span class="tl">${esc(x.t)}</span></button>`;}
function jwCardClose(){const c=document.getElementById('jwCard');if(c)c.hidden=true;const was=JW_CARD;JW_CARD=null;if(was)try{document.querySelectorAll('#todo .jwrat.on').forEach(b=>b.classList.remove('on'));}catch(e){}}
function jwCardOpen(p){const R=S.rat;if(!R||!R.L.includes(p)){jwCardClose();renderTodo();return;}if(JW_CARD&&JW_CARD.p===p){jwCardClose();return;}
  let c=document.getElementById('jwCard');if(!c){c=document.createElement('div');c.id='jwCard';c.setAttribute('role','dialog');c.setAttribute('aria-label','Vorschlag des Rats');document.body.appendChild(c);}
  const f=S.player,sp=ratSpeaker(f,p.o),O2=OFFICES[sp.o]||{ico:'👤'},gold=S.fac[f].gold,poor=p.cost&&gold<p.cost&&p.act.k!=='build',i=R.L.indexOf(p);
  c.innerHTML=`<div class="jwh2"><span class="ratp" data-rato="${sp.o}">${hofPic('berater',O2.ico)}</span><small class="muted">${esc(offName(sp.o,f))}${sp.m?' '+esc(sp.m.n):''}</small><button class="jwx" id="jwX" aria-label="Schließen">✕</button></div><b class="jwt">${esc(p.txt)}</b>${p.why&&p.why.length?`<div class="ratw">${p.why.map(w=>`<span>${esc(w)}</span>`).join('')}</div>`:''}
    <div class="jwb">${ratMapOf(p)?`<button class="btn" id="jwMap" title="Auf der Karte zeigen">🗺</button>`:''}<button class="btn primary" id="jwOk"${poor?' disabled':''}>${p.cost?(p.act.k==='build'&&gold<p.cost?'Vormerken':'Annehmen · '+p.cost):'Annehmen'}</button><button class="btn" id="jwLater">Später</button><button class="btn" id="jwRat" title="Alle Vorschläge im Rat">Rat</button></div>`;
  c.hidden=false;JW_CARD={p};if(todoCompact())TODO_OPEN=false;renderTodo();jwCardPlace();
  const idx=()=>S.rat.L.indexOf(p);
  $('#jwX').onclick=()=>{AUDIO.sfx('click');jwCardClose();};
  $('#jwOk').onclick=()=>{const k=idx();jwCardClose();if(k>=0){AUDIO.sfx('click');ratAccept(k);}renderTodo();};
  $('#jwLater').onclick=()=>{const k=idx();jwCardClose();if(k>=0){try{ratVoiceReact(p.o,false);}catch(e){}ratLater(k,false);AUDIO.sfx('click');}renderTodo();};
  $('#jwRat').onclick=()=>{AUDIO.sfx('click');jwCardClose();openRat();};
  {const b=$('#jwMap');if(b)b.onclick=()=>{const m=ratMapOf(p);jwCardClose();if(m){AUDIO.sfx('click');showOnMap(m[0],m[1]);}};}
  try{RATV.pre();RATV.say(ratVoBase(p),{cd:4,txt:p.txt});}catch(e){}}
function jwCardPlace(){const c=document.getElementById('jwCard');if(!c||c.hidden)return;const t=$('#todo'),r=t&&!t.hidden?t.getBoundingClientRect():null,W=innerWidth,H=innerHeight;
  let w=Math.min(380,W-24),x=12,y=r?r.bottom+8:80,lim=W-12;
  const sh=document.getElementById('sheet');try{if(sh&&!sh.hidden&&!sh.classList.contains('collapsed')){const s2=sh.getBoundingClientRect();if(s2.left>W/2)lim=s2.left-8;}}catch(e){}
  if(r&&t.classList.contains('cmp')&&!TODO_OPEN){x=Math.max(8,r.left);y=r.bottom+8;w=Math.min(380,lim-x);if(w<230)w=Math.min(380,W-24);}
  else if(r&&t.classList.contains('cmp')){let cr=r.left;t.querySelectorAll('.tchip').forEach(b=>{const q=b.getBoundingClientRect();if(q.width)cr=Math.max(cr,q.right);});
    x=cr+8;y=Math.max(r.top,56);w=Math.min(380,lim-x);if(w<230){w=Math.min(380,W-24);x=Math.max(8,Math.min(r.left,lim-w));}}
  else if(x+w>lim)x=Math.max(8,lim-w);
  c.style.width=w+'px';
  c.style.left=x+'px';c.style.top=Math.max(8,Math.min(y,H-c.offsetHeight-12))+'px';}
addEventListener('resize',()=>{try{jwCardPlace();}catch(e){}});
document.addEventListener('pointerdown',e=>{try{if(!JW_CARD)return;if(e.target.closest&&e.target.closest('#jwCard,#todo'))return;jwCardClose();}catch(x){}},true);
function renderTodo(){const el=$('#todo');if(!el)return;try{if(typeof ratFuellen==='function'&&ratFuellen()){el.hidden=true;return;}}catch(e){console.warn('Rat',e);}if(!S||$('#top').hidden||BATTLE||!$('#hint').hidden||CITYV){el.hidden=true;jwCardClose();return;}
  if(TODO_I.turn!==S.turn+':'+S.player){TODO_I={turn:S.turn+':'+S.player};TODO_ALL=false;}
  if(typeof ratGross==='function'&&ratGross()){const n=ratListe().length;el.hidden=!n||$('#modal').classList.contains('blatt')&&!$('#modal').hidden;el.classList.remove('cmp');
    if(!el.hidden){el.innerHTML=`<button class="tchip" id="tdRat"><img class="uico ti" src="img/ui_hof.webp" alt=""><span class="tl">Rat</span><b>${n}</b></button>`;$('#tdRat').onclick=()=>{if(busy)return;AUDIO.sfx('click');$('#sheet').classList.remove('collapsed');UI.mode='idle';UI.sel=null;UI.army=null;UI.preview=null;refresh();};}return;}
  const L=todoItems();if(JW_CARD&&!L.some(x=>x.rat===JW_CARD.p))jwCardClose();if(!L.length){el.hidden=true;return;}el.hidden=false;
  const cmp=todoCompact();el.classList.toggle('cmp',cmp);
  if(cmp&&!TODO_OPEN){const w=L.some(x=>x.warn),n=L.length;el.innerHTML=`<button class="tchip tdall${w?' warn':''}" id="tdAll" aria-label="Jetzt wichtig: ${n} offen"><span class="ti">📋</span><b>${n}</b><span class="tl2">Jetzt wichtig</span></button>`;$('#tdAll').onclick=()=>{AUDIO.sfx('click');TODO_OPEN=true;renderTodo();};return;}
  const all=cmp||TODO_ALL,V=all?L:L.slice(0,3),more=L.length-3;
  el.innerHTML=(cmp?`<button class="tchip tdclose" id="tdClose" aria-label="Jetzt wichtig zuklappen"><span class="ti">✕</span><span class="tl2">Jetzt wichtig</span></button>`:`<span class="jwlab" aria-hidden="true">Jetzt wichtig</span>`)+V.map((x,i)=>jwChip(x,i,cmp)).join('')+
    (!cmp&&more>0?`<button class="tchip tdmore" id="tdMore" aria-expanded="${TODO_ALL}">${TODO_ALL?'Weniger':`Alle anzeigen · <b>${L.length}</b>`}</button>`:'');
  if(cmp)$('#tdClose').onclick=()=>{AUDIO.sfx('click');TODO_OPEN=false;jwCardClose();renderTodo();};
  {const b=$('#tdMore');if(b)b.onclick=()=>{AUDIO.sfx('click');TODO_ALL=!TODO_ALL;renderTodo();};}
  el.querySelectorAll('[data-td]').forEach(b=>b.onclick=()=>{if(busy)return;const x=V[+b.dataset.td],i=TODO_I[x.k]||0;TODO_I[x.k]=i+1;AUDIO.sfx('click');
    if(x.rat){x.go(i);return;}closeModal();jwCardClose();if(cmp)TODO_OPEN=false;x.go(i);if(cmp)renderTodo();});
  try{jwCardPlace();}catch(e){}}
var TODO_OPEN=false;const TODO_MQ='(orientation:landscape) and (max-height:560px), (max-width:700px)';
