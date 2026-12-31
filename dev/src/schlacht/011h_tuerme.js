/* ====================================================================================================
   Wachtürme im Lager und Fortschritt beim Einreißen (31.12., Moritz: „Kann man … diese Türme besetzen, die da angedeutet sind?“).
   Schützen des Verteidigers besetzen einen Turm: Turm mit gewähltem Schützentrupp antippen, bis zu sechs Mann steigen die Leiter hinauf,
   der Rest bleibt daneben. Oben mehr Reichweite, Sicht über den Wall und Deckung; im Nahkampf unerreichbar. Der Turm kann brennen
   oder eingerissen werden, dann müssen die Männer herunter. Der Computer besetzt seine Türme selbst.
   ==================================================================================================== */
const TURM_NAH=18,TURM_REICH=10,TURM_DECK=.6,TURM_MANN=6,TURM_HOCH=4.56,TURM_HP=160;
const TURM_PLATZ=[[-.85,.85],[0,.95],[.85,.85],[-.95,0],[.95,0],[0,-.6]];
function turmNeu(W,e,mitte,seite){
  const dx=mitte[0]-e.x,dz=mitte[1]-e.z,l=Math.hypot(dx,dz)||1,ry=Math.atan2(-dx,-dz);   // Leiter (lokal -z) zur Lagermitte
  e.m.makeRotationY(ry).setPosition(e.x,H(e.x,e.z)-.04,e.z);e.m0.copy(e.m);
  W.bild.deko.splice(W.bild.deko.indexOf(e),1);   // eigene Liste: Türme ändern ihr Bild
  const T={x:e.x,z:e.z,ry,seite,e,fx:e.x+dx/l*2.9,fz:e.z+dz/l*2.9,sx:e.x+dx/l*6,sz:e.z+dz/l*6,hp:TURM_HP,tot:false,u:null,m:[],auf:[],px:[],pz:[],weg:[],oben:false,hit:-9,stufe:0};
  T.item=W.item(e.x,e.z,2,.75,seite,{turm:T,inst:[e]});W.tuerme.push(T);
}
const turmKann=u=>u.fern&&!u.art&&!u.def.reit&&!u.ele&&u.mun>0&&!gone(u)&&u.state!=='flieht'&&u.state!=='wartet';
function turmLos(T){if(T.u!=null){const u=U[T.u];if(u.turm===T)u.turm=null;}for(const i of T.m)T.weg.push(i);T.m=[];T.auf=[];T.u=null;T.oben=false;}
function turmFuellen(T,u){   // die nächsten freien Männer des Trupps (ohne Feldherrn) auf die Plätze
  for(let k=0;k<TURM_MANN;k++){const i=T.m[k];if(i!=null&&sSt[i]<=S_KAMPF&&sUnit[i]===u.i)continue;
    let b=-1,bd=1e9;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id==null||id<0||id===u.genId||sSt[id]>S_KAMPF||T.m.includes(id))continue;const d=(sX[id]-T.fx)**2+(sZ[id]-T.fz)**2;if(d<bd){bd=d;b=id;}}
    if(b<0)break;T.m[k]=b;T.auf[k]=0;}
}
function turmHoch(T,i){return H(T.x,T.z)+TURM_HOCH-H(sX[i],sZ[i]);}
/* bleibt=true (Computer): der Trupp hält seinen Platz, nur die kleine Gruppe geht zum Turm; sonst rückt der Trupp daneben. sofort = in der Aufstellung */
function turmBesetzen(W,u,T,sofort,bleibt){
  if(u.turm)turmLos(u.turm);if(T.u!=null)turmLos(T);
  u.turm=T;T.u=u.i;T.bleibt=!!bleibt;
  if(!bleibt){u.gm=null;u.atkT=-1;u.destX=T.sx;u.destZ=T.sz;u.hasDest=true;u.run=true;if(sofort){u.cx=T.sx;u.cz=T.sz;u.hasDest=false;u.post=[u.cx,u.cz];setzSofort(u);}}
  turmFuellen(T,u);
  if(sofort){T.m.forEach((i,k)=>turmAufstellen(W,T,i,k));T.oben=true;}
}
function turmAufstellen(W,T,i,k){const c=Math.cos(T.ry),s=Math.sin(T.ry),[a,b]=TURM_PLATZ[k];T.px[k]=sX[i]=T.x+a*c+b*s;T.pz[k]=sZ[i]=T.z-a*s+b*c;T.auf[k]=1;W.tY[i]=turmHoch(T,i);}
/* je Mann: Weg zur Leiter (-> W.x, W.z als Wunschgeschwindigkeit), oben stillstehen */
function turmGang(W,i,u){
  const T=u.turm,k=T.m.indexOf(i);if(k<0)return false;
  if(T.auf[k]){W.x=W.z=0;return true;}
  const dx=T.fx-sX[i],dz=T.fz-sZ[i],d=Math.hypot(dx,dz);
  if(d<1.3){T.auf[k]=1;T.px[k]=sX[i];T.pz[k]=sZ[i];W.x=W.z=0;return true;}
  if(W.quer(sX[i],sZ[i],T.fx,T.fz,0,u.side))return false;
  const v=Math.min(u.def.run,d*2)/d;W.x=dx*v;W.z=dz*v;return true;
}
function turmOben(W,i,u,dt){   // nach allen Stößen: wer klettert oder oben steht, bleibt auf seinem Platz
  const T=u.turm,k=T?T.m.indexOf(i):-1;if(k<0||!T.auf[k]||sSt[i]>S_KAMPF)return;
  const c=Math.cos(T.ry),s=Math.sin(T.ry),[a,b]=TURM_PLATZ[k],top=turmHoch(T,i),oben=W.tY[i]>=top-.05;
  const zx=oben?T.x+a*c+b*s:T.x+(T.fx-T.x)*.68,zz=oben?T.z-a*s+b*c:T.z+(T.fz-T.z)*.68,dx=zx-T.px[k],dz=zz-T.pz[k],d=Math.hypot(dx,dz),q=d>1e-3?Math.min(1,1.6*dt/d):0;
  T.px[k]+=dx*q;T.pz[k]+=dz*q;sX[i]=T.px[k];sZ[i]=T.pz[k];sVX[i]=sVZ[i]=0;
  if(d<.5||oben)W.tY[i]=Math.min(top,W.tY[i]+2.3*dt);
  if(oben)T.oben=true;
}
function turmBild(W,T){const n=T.tot?3:T.stufe;T.e.k=n?'turm_s'+n:'turm';W.bild.netze();}
function turmHieb(W,T,n){
  if(T.tot)return;T.hp-=n;T.hit=schlachtZ;
  if(T.hp<=0){T.tot=true;for(const i of T.m)if(sSt[i]<=S_KAMPF&&W.tY[i]>2)sHP[i]-=Math.min(sHP[i]-.2,1);turmLos(T);T.e.c.multiplyScalar(.7);staub(T.x,T.z,14,2.2,.6);ereignis('aufprall',T.x,T.z);
    hinweis(T.seite===0?'Ein Wachturm ist gefallen!':'Ein feindlicher Wachturm ist gefallen.');turmBild(W,T);return;}
  const s=T.hp<TURM_HP*.35?2:T.hp<TURM_HP*.7?1:0;if(s!==T.stufe){T.stufe=s;turmBild(W,T);}
}
function turmSchaden(W,x,z,n){for(const T of W.tuerme)if(Math.hypot(T.x-x,T.z-z)<3)turmHieb(W,T,n);}
function turmSekunde(W){
  for(const T of W.tuerme){if(T.tot)continue;
    if(T.item.st===1)turmHieb(W,T,11);else if(T.item.st===2)turmHieb(W,T,TURM_HP);
    let n=0;for(let i=0;i<NA&&n<10;i++){if(sSt[i]>S_KAMPF||sSide[i]===T.seite||Math.abs(sX[i]-T.x)>2.8||Math.abs(sZ[i]-T.z)>2.8||U[sUnit[i]].state==='flieht')continue;n++;W.AT[i]=schlachtZ;W.AF[i]=Math.atan2(T.x-sX[i],T.z-sZ[i]);}
    if(n)turmHieb(W,T,n);
    if(T.u!=null&&!T.tot)turmFuellen(T,U[T.u]);}
}
function turmKI(W,u){   // nur ein Turm gleich neben dem Posten: der Trupp verlässt seine Stellung nicht, die Lagerführung entscheidet weiter
  if(u.turm)return false;
  if(!W.tuerme.length||u.side!==W.seite||!turmKann(u))return false;
  if(W.tuerme.filter(q=>q.u!=null).length>=(W.lager&&W.lager.typ==='asien'?1:2))return false;   // höchstens zwei Türme: mit allen wäre das Heerlager kaum zu nehmen (31.12.)
  let T=null,bd=TURM_NAH;for(const q of W.tuerme){if(q.tot||q.u!=null||q.item.st)continue;const d=Math.hypot(q.x-u.cx,q.z-u.cz);if(d<bd){bd=d;T=q;}}
  if(T)turmBesetzen(W,u,T,false,true);return false;
}
function turmNeuAnfang(W){
  for(const T of W.tuerme){turmLos(T);T.weg.length=0;T.hp=TURM_HP;T.tot=false;T.stufe=0;T.hit=-9;T.e.k='turm';T.e.c.setScalar(1);}
  W.tY.fill(0);for(const u of U)u.turm=null;
  if(!W.tuerme.length)return;
  if(KIS[W.seite]){   // Computer: seine Schützen steigen gleich hinauf, die vordersten Türme zuerst
    for(const u of U){if(u.side!==W.seite||!turmKann(u))continue;turmKI(W,u);const T=u.turm;if(T){T.m.forEach((i,k)=>turmAufstellen(W,T,i,k));T.oben=true;}}}
  else if(W.seite===0)hinweis('Wähle Schützen und tippe einen Wachturm an, um ihn zu besetzen.');
}
/* Tipp auf einen Turm mit gewählten Schützen: am Bild messen (der Bodenpunkt läge weit dahinter) */
function turmTipp(px,py){
  if(!FWK||!FWK.tuerme.length||sel<0||FWK.seite!==0||(phase!=='aufstellung'&&phase!=='schlacht'))return false;
  const u=U[sel];if(!u||u.side!==0||!turmKann(u))return false;
  let T=null,bd=44;for(const q of FWK.tuerme)for(const h of[2.2,5.2]){_v.set(q.x,H(q.x,q.z)+h,q.z).project(camera);if(_v.z>1)continue;const d=Math.hypot((_v.x+1)/2*innerWidth-px,(1-_v.y)/2*innerHeight-py);if(d<bd){bd=d;T=q;}}
  if(!T||T.u===u.i)return false;
  if(T.tot||T.item.st)hinweis('Dieser Turm ist nicht mehr zu halten.');
  else{turmBesetzen(FWK,u,T,phase==='aufstellung');hinweis(u.name+' besetzt den Wachturm.');}
  return true;
}
/* Regel (im Takt der Schlacht, in der Aufstellung je Bild): angekommen = stehen und schießen; wer wegzieht, flieht oder ohne Geschosse ist, steigt ab */
function turmPruef(W,dt){
  for(const T of W.tuerme){
    if(T.u!=null){const u=U[T.u];
      if(!turmKann(u)||T.tot||u.turm!==T||!T.bleibt&&u.hasDest&&Math.hypot(u.destX-T.sx,u.destZ-T.sz)>9||!u.hasDest&&Math.hypot(u.cx-T.x,u.cz-T.z)>24)turmLos(T);
      else if(!T.bleibt&&u.hasDest&&Math.hypot(u.cx-T.sx,u.cz-T.sz)<5)halt(u);}
    for(let k=T.weg.length;k--;){const i=T.weg[k];W.tY[i]=Math.max(0,W.tY[i]-4*dt);if(!W.tY[i])T.weg.splice(k,1);}
    for(const i of T.m)if(sSt[i]>S_KAMPF)W.tY[i]=Math.max(0,W.tY[i]-6*dt);}
}
/* ---- je Bild: Absteigen, Balken über angeschlagenen Werken, Marke über freien Türmen ---- */
let WZ=null,wzT=0;
function werkZeichenWeg(){if(WZ){scene.remove(WZ);WZ.geometry.dispose();WZ.material.dispose();WZ=null;}}
function werkZeichen(W){
  const dt=Math.max(0,Math.min(.1,spielzeit-wzT));wzT=spielzeit;
  if(phase!=='schlacht')turmPruef(W,dt);
  if(!WZ){
    const MAX=48,q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));q.setIndex([0,1,2,0,2,3]);
    q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3).setUsage(THREE.DynamicDrawUsage));q.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2).setUsage(THREE.DynamicDrawUsage));q.instanceCount=0;
    WZ=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
      vertexShader:'attribute vec3 iP;attribute vec2 iA;varying vec2 vU;varying vec2 vA;void main(){vU=position.xy;vA=iA;vec4 m=viewMatrix*vec4(iP,1.);float s=max(1.,-m.z/60.);m.xy+=position.xy*(iA.y>.5?vec2(1.3):vec2(2.2,.36))*s;gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec2 vU;varying vec2 vA;void main(){if(vA.y>.5){float d=abs(vU.x)+abs(vU.y);if(d>.5)discard;gl_FragColor=d>.34?vec4(.12,.08,.04,.95):d<.14?vec4(.16,.1,.05,.95):vec4(.93,.74,.36,.95);return;}vec2 a=abs(vU);float r=max(a.x-.47,a.y-.3);vec3 c=r>0.?vec3(.62,.47,.24):(vU.x+.47<vA.x*.94?mix(vec3(.78,.2,.1),vec3(.95,.74,.3),vA.x):vec3(.09,.06,.04));gl_FragColor=vec4(c,.95);}'}));
    WZ.frustumCulled=false;WZ.renderOrder=9;scene.add(WZ);}
  const P=WZ.geometry.attributes.iP,A=WZ.geometry.attributes.iA;let o=0;
  const eins=(x,y,z,f,art)=>{if(o<P.count){P.setXYZ(o,x,y,z);A.setXY(o,f,art);o++;}};
  if(phase==='schlacht'){
    for(const s of W.seg)if(!s.tot&&s.hp>0&&s.hp<s.A.hp-12&&schlachtZ-s.hit<7){const x=(s.ax+s.bx)/2,z=(s.az+s.bz)/2;eins(x,H(x,z)+3.6,z,s.hp/s.A.hp,0);}
    for(const T of W.tuerme)if(!T.tot&&T.hp<TURM_HP&&schlachtZ-T.hit<7)eins(T.x,H(T.x,T.z)+8.4,T.z,T.hp/TURM_HP,0);}
  if(sel>=0&&W.seite===0&&U[sel]&&U[sel].side===0&&turmKann(U[sel]))for(const T of W.tuerme)if(!T.tot&&T.u==null&&!T.item.st)eins(T.x,H(T.x,T.z)+8.2+Math.sin(spielzeit*4)*.2,T.z,1,1);
  WZ.geometry.instanceCount=o;P.needsUpdate=A.needsUpdate=true;
}
