/* ---- Feuerpfeile (28.12., Moritz: „verunsichern auch feindliche Truppen … ein taktisches Mittel“): Schalter für Bogen- und Armbrustschützen. Kern ist der Schrecken, nicht der Schaden.
   Belege und Schätzungen: dev/docs/feuerpfeile.md. ALLE WERTE stehen in FEUERPFEIL. ---- */
const FEUERPFEIL={
  reich:.7,nachl:1.25,schaden:1.05,voll:.1,ungenau:1.5,   // Faktoren auf den Bogen: kürzer, langsamer (Salve im Mittel so oft wie vorher je Mann), je Treffer kaum schwächer, aber streut deutlich mehr
  zuend:.8,fenster:.5,streu:.4,bogen:.18,               // Salve: Entzünden (s), Zeitfenster, Streuung der Abschüsse (s); Scheitel des Bogens ≈ bogen × Entfernung
  treffer:1.1,nah:.5,radius:4.5,                        // Moralpunkte je Treffer bzw. Naheinschlag vor Sättigung (normaler Pfeil: 0,3 je Treffer)
  deckel:5.5,abkling:1,unruhe:10,                       // Sättigung: höchstens „deckel“ Punkte je Salve, wieder aufnahmefähig mit „abkling“ je s (÷ZK); so lange (s) fasst sich die Truppe kaum
  reiter:1.8,elefant:2,geordnet:.8,rang:.07,          // Pferde/Elefanten schneller; geschlossene Ordnung und erfahrene Truppen langsamer
  frisch:.75,nahkampf:.5,                               // nur wer noch 75 % stark ist, nicht kämpft und nicht umfasst ist, hat eine Untergrenze; im Nahkampf wirken sie halb
  boden:{schwert:12,speer:17,fern:8,reiter:4},bodenRang:2,bodenOrd:5,bodenBloss:3,   // Untergrenze = Fluchtschwelle + Truppe + Rang + Ordnung − ungeschützt (Elefanten: keine)
  scheu:2.5,panik:1.2,                                 // Sekunden scheuende Pferde; Reizung je Treffer am Elefanten
  turm:30,turmSteht:400,ramme:20,leiter:14,haut:.35,                 // Hitze bis das Gerät brennt; nasse Häute an Turm und Rammbock bremsen
  torGlut:750,torBrand:210,dach:.02,feld:.004,         // Holztor: Glut je Pfeil = max/torGlut, abgebrannt höchstens max/torBrand je s · Brandchance Dach (Stadt) und trockenes Feld
  ohne:['U1_','M4_'],                                  // Amerika und Westafrika: kein Beleg
};
FAEH_NAME.feuerpfeil='Feuerpfeile';
FAEH_TEXT.feuerpfeil='Feuerpfeile: kürzer und langsamer, töten weniger, zermürben mehr; gefährlich für Belagerungsgerät. Nicht bei Regen oder Schnee.';
const fpKann=u=>!!u.fern&&u.fern.typ==='pfeil'&&!u.def.reit&&!u.def.art&&!u.ele&&!FEUERPFEIL.ohne.some(p=>String(u.def.pakId).startsWith(p));
const fpGrund=()=>WET==='regen'?'bei Regen nicht':WET==='schnee'?'bei Schnee nicht':'';
let fpErklaert=false;
function fpSchalten(u,an){
  if(an===!!u.fp)return true;
  if(an&&fpGrund()){if(!u.side&&!KIS[0])hinweis('Keine Feuerpfeile '+fpGrund()+': Die Flamme hält nicht.');return false;}
  if(!u.fern0)u.fern0=u.def.fern;const F=u.fern0,W=FEUERPFEIL;
  u.fp=an;u.fpZ=W.zuend;u.fpFrei=0;u.fpBereit=false;u.def=Object.assign({},u.def,{fern:an?Object.assign({},F,{reich:F.reich*W.reich,nachl:F.nachl.map(x=>x*W.nachl),schaden:F.schaden*W.schaden,voll:W.voll,streu:(F.streu||1)*W.ungenau,moral:0,feuer:1}):F});u.fern=u.def.fern;
  if(!an&&u.wZ&&!u.art)u.wZ=null;
  if(an&&!u.side&&!KIS[0]&&!fpErklaert){fpErklaert=true;hinweis('Feuerpfeile: kürzer und langsamer. Sie töten weniger, aber sie zermürben, vor allem Pferde.');}
  return true;
}
/* Zustand für Bild und Rechnung */
const gFp=new Uint8Array(GN),FPB=[],FPG=[];   // gFp: dieser Pfeil brennt (nur Art 0) · FPB: brennendes Gerät und Tor · FPG: am Boden weiterbrennende Pfeile
let fpGn=0;const FPG_MAX=90;
function fpLeer(){gFp.fill(0);FPB.length=FPG.length=0;fpGn=0;fpErklaert=false;fpSpurLeer();if(WA){for(const q of WA.L)q.glut=0;WA.turmG=0;WA.ramAsche=0;if(WA.ram0===undefined){WA.ram0=WA.ram;WA.tow0=WA.tow;}else{WA.ram=WA.ram0;WA.tow=WA.tow0;}}}
const fpFlug=(d,F)=>F.feuer?Math.max(d/F.v,Math.sqrt(8*Math.max(2,d*FEUERPFEIL.bogen)/GRAV)):d/F.v;   // hoher Bogen
function fpTick(u,dt){
  const W=FEUERPFEIL;
  if(u.fpB>0)u.fpB=Math.max(0,u.fpB-W.abkling*(u.fpK||1)*dt/ZK);
  if(u.fpS>0){u.fpS-=dt;u.scheu=1;}
  if(!u.fp)return;
  if(WA&&u.side===WA.seite){const q=WA.towQ;u.wZ=q&&Math.hypot(u.cx-qx(q,-5),u.cz-qz(q,-5))<u.def.fern.reich?q:null;}   // steht der Belagerungsturm an der Mauer, gilt ihm die Salve
  // Salve: kurz entzünden, dann schießen alle innerhalb eines Augenblicks
  const ziel=(u.fZ>=0||!!u.wZ)&&!u.engaged&&u.state!=='flieht'&&u.state!=='wartet'&&!(u.hasDest&&u.curSpeed>.4);
  if(u.fpFrei>0)u.fpFrei-=dt;
  u.fpZ=Math.max(0,u.fpZ-dt);u.fpBereit=ziel&&u.fpZ<W.zuend;
  if(!ziel){u.fpZ=Math.max(u.fpZ,W.zuend);return;}
  if(u.fpZ>0)return;
  const F=u.def.fern;u.fpZ=(F.nachl[0]+F.nachl[1])/2*ZK;u.fpFrei=W.fenster;u.fpBereit=false;
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]===S_FORM)sCool[id]=Math.random()*W.streu;}
}
const fpOrdnung=v=>!!v.fa||v.fo==='sar'||v.fo==='hoplit'||!!v.def.pike;
function fpBoden(v){   // bis hierher zermürben Feuerpfeile allein
  const W=FEUERPFEIL,B=W.boden,t=v.def.reit?B.reiter:v.fern?B.fern:v.def.speer?B.speer:B.schwert;
  return FLIEH_MORAL+t+W.bodenRang*(v.ein.rang||0)+(fpOrdnung(v)?W.bodenOrd:0)-(v.def.bloss?W.bodenBloss:0);
}
function fpSchreck(v,w){   // w: Gewicht des Einschlags (Moralpunkte vor Sättigung)
  const W=FEUERPFEIL,k=(v.ele?W.elefant:v.def.reit?W.reiter:1)*(fpOrdnung(v)?W.geordnet:1)*(1-W.rang*(v.ein.rang||0)),deckel=W.deckel*k;
  let d=w*k*Math.max(0,1-(v.fpB||0)/deckel);v.fpB=(v.fpB||0)+d;v.fpK=k;
  d*=(1-.35*v.aura)*(v.engaged?W.nahkampf:1);
  if(!v.ele&&!v.engaged&&v.flank<=1&&v.strength>=v.np*W.frisch)d=Math.min(d,Math.max(0,v.morale-fpBoden(v)));
  v.morale-=d;v.beschuss=Math.max(v.beschuss,W.unruhe);zaehler.schreck=(zaehler.schreck||0)+d;
}
const fpGeraet=v=>{const q=v.wA;if(!q||q.offen||v.side===WA.seite)return'';const g=v.gr&&!v.gr.holt?v.gr.art:'';return WA.towU===v?'turm':q.k?(g==='lad'&&!q.leiter?'leiter':''):g==='ram'&&!v.ele?'ramme':'';};   // nur was der Trupp wirklich trägt (31.12.: „Die Leitern brennen“ beim Faschinenfüllen)
function fpBrennt(x,z,h,dauer,u){FPB.push({x,z,h,u:u||null,bis:spielzeit+dauer});if(FPB.length>12)FPB.shift();}
function fpHitze(v,g,w){
  const W=FEUERPFEIL;v.fpG=(v.fpG||0)+w*(g==='leiter'?1:W.haut);if(v.fpG<W[g])return;v.fpG=0;const ich=v.side===0;
  if(g==='turm'){WA.towU=null;WA.tow=false;v.wA=null;hinweis(ich?'Der Belagerungsturm brennt!':'Der feindliche Belagerungsturm brennt!');}
  else if(g==='ramme'){WA.ram=false;WA.ramAsche=spielzeit+14;hinweis(ich?'Der Rammbock brennt! Jetzt bleiben nur die Äxte.':'Der feindliche Rammbock brennt!');}
  else{v.wT=0;hinweis(ich?'Die Leitern brennen, neue müssen her!':'Die feindlichen Leitern brennen!');}
  v.morale-=6;G.fpGeraet=(G.fpGeraet||0)+1;
  const R=g==='ramme'&&WA.ramM&&WA.ramM.visible?WA.ramM.position:null;fpBrennt(R?R.x:v.cx,R?R.z:v.cz,R?3.6:g==='turm'?4:1,g==='leiter'?8:14,R?null:v);   // Rammbock: Flammen über dem Dach des Wracks
}
function fpTurm(u0){   // Turm steht schon an der Mauer und brennt ab: wer darin steigt, springt ab oder fällt
  const q=WA.towQ;WA.towQ=null;WA.tow=false;q.leiter=false;for(let i=WA.o.length-1;i>=0;i--)if(WA.o[i].q===q&&WA.o[i].turm)WA.o.splice(i,1);if(WA.neu)WA.neu(q);
  const x=qx(q,-4),z=qz(q,-4);
  for(let i=0;i<NA;i++){if(sSt[i]>S_KAMPF||sSide[i]===WA.seite)continue;const u=U[sUnit[i]];if(u.wehr||Math.hypot(sX[i]-x,sZ[i]-z)>6||!(sWY[i]>.4))continue;sWY[i]=0;sHP[i]-=1.5;if(sHP[i]<=0||Math.random()<.3)sterbeDir(i,0,-WA.s,u0,1);else u.morale-=.5;}
  hinweis(WA.seite===0?'Der feindliche Belagerungsturm an der Mauer brennt!':'Unser Belagerungsturm brennt!');G.fpTurm=(G.fpTurm||0)+1;
  for(const d of[-6.2,-5])fpBrennt(qx(q,d),qz(q,d),WA.h*(d<-6?.45:.95),18);
}
function fpSturm(dt){   // Holztor: die Glut der Pfeile brennt langsam weiter
  for(const q of WA.L){if(!(q.glut>0))continue;if(q.offen){q.glut=0;continue;}const d=Math.min(q.glut,q.max/FEUERPFEIL.torBrand*dt);q.glut-=d;wandSchaden(q,d);G.fpTor=(G.fpTor||0)+d;
    if(!(spielzeit<q.glutBild)){q.glutBild=spielzeit+2.5;const l=(Math.random()-.5)*3.4;fpBrennt(qx(q,-1.6,l),qz(q,-1.6,l),.6+Math.random()*2.4,3);}}
}
function fpBodenFeuer(x,z){FPG[fpGn]={x,z,t:spielzeit,d:2.5+Math.random()*2.5,s:Math.random()};fpGn=(fpGn+1)%FPG_MAX;}
function fpAufprall(tx,tz,side,u0){
  const W=FEUERPFEIL,R=W.radius,N=new Map();
  const x0=Math.max(0,((tx-R-GX0)/ZELLE)|0),x1=Math.min(GW-1,((tx+R-GX0)/ZELLE)|0),z0=Math.max(0,((tz-R-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((tz+R-GZ0)/ZELLE)|0);
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
    if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
    const d=Math.hypot(sX[j]-tx,sZ[j]-tz)-(sRad[j]>1?1:0);if(d>R)continue;const k=sUnit[j],a=N.get(k);if(!a||d<a[0])N.set(k,[d,j]);}
  let hit=null,hd=1e9;for(const[,[d,j]]of N)if(d<1.2&&d<hd){hd=d;hit=j;}
  for(const[k,[d,j]]of N){const v=U[k];if(v.state==='flieht')continue;const voll=j===hit,w=voll?W.treffer:W.nah*(1-.5*Math.max(0,d)/R);
    fpSchreck(v,w);
    if(v.def.reit){v.fpS=W.scheu;if(sRt[j]&&pT[j]<=0&&Math.random()<(voll?.6:.25))pferdZuck(j,Math.random()<.5?P_TREFF2:P_TREFF,.8);}
    if(v.ele&&voll)sHurt[j]+=W.panik;
    if(WA){const g=fpGeraet(v);if(g)fpHitze(v,g,voll?1:.5);}
  }
  if(Math.random()<.6&&!(WA&&Math.abs(wandD(tz,tx))<WA.b))fpBodenFeuer(tx,tz);
  if(WA&&WA.towQ&&side===WA.seite&&Math.hypot(tx-qx(WA.towQ,-5),tz-qz(WA.towQ,-5))<7&&(WA.turmG=(WA.turmG||0)+W.haut)>=W.turmSteht*W.haut){WA.turmG=0;fpTurm(u0);}
  const q=u0.wZ;
  if(WA&&q&&!q.k&&!q.offen&&side!==WA.seite&&Math.hypot(tx-qx(q,0),tz-qz(q,0))<6)q.glut=(q.glut||0)+q.max/W.torGlut;
  if(WA&&!fpGrund()&&Math.random()<W.dach&&STADTWAND&&STADTWAND.userData.zuend&&wandInnen(tz,tx)&&STADTWAND.userData.zuend(tx,1,tz,9))G.fpDach=(G.fpDach||0)+1;
  if(FWK&&FWK.aktiv)FWK.hitze(tx,tz,.3);
  if(FEU&&Math.random()<W.feld*4&&FEU.zuend(tx,tz,.25))G.fpFeld=(G.fpFeld||0)+1;   // trockenes Feld: auch zum eigenen Nachteil
}
/* KI (vorsichtig): nur als Verteidiger gegen Belagerungsgerät, sonst nie */
function fpKI(u){
  if(!WA||u.side!==WA.seite||gone(u)||u.state==='flieht'||!fpKann(u))return;
  let z=null,zd=u.fern0?u.fern0.reich*FEUERPFEIL.reich:u.fern.reich*FEUERPFEIL.reich;
  if(!fpGrund())for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||!(fpGeraet(v)||WA.towQ&&Math.hypot(v.cx-qx(WA.towQ,-6),v.cz-qz(WA.towQ,-6))<14))continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<zd){zd=d;z=v;}}
  if(z){fpSchalten(u,true);u.fBef=z.i;u.fpZiel=z.i;}
  else if(u.fp){fpSchalten(u,false);if(u.fBef===u.fpZiel)u.fBef=-1;}
}
/* Platz für einen Schützentrupp vor einem Abschnitt (29.12.): zwei Trupps bekamen denselben Fleck, standen ineinander und viele Männer traten auf der Stelle, ohne zu schießen. Jetzt nebeneinander */
function schussPlatz(u,q,d){
  const x=qx(q,d),z=qz(q,d),ex=x-qx(q,0),ez=z-qz(q,0),l=Math.hypot(ex,ez)||1,tx=-ez/l,tz=ex/l,w=u.br*u.abx+1.5;
  for(const k of[0,1,-1,2,-2]){const px=x+tx*w*k,pz=z+tz*w*k;if(k&&wandPush(px,pz,1,false))continue;
    if(!U.some(v=>v!==u&&v.side===u.side&&v.fern&&!gone(v)&&v.state!=='flieht'&&!v.wehr&&Math.hypot((v.hasDest?v.destX:v.cx)-px,(v.hasDest?v.destZ:v.cz)-pz)<w*.8))return[px,pz];}
  return[x,z];}
/* Schützen mit Feuerpfeilen gegen ein Holztor (Befehl wie Geschütze auf einen Abschnitt) */
function fpTor(u,q){
  if(!u.fp||q.k||u.mun<=0)return false;
  const d=-u.def.fern.reich*.6,[px,pz]=schussPlatz(u,q,d);befehl(u.i,px,pz,false);u.wZ=q;u.wA=null;u.fBef=-1;u.zielF=u.festF=Math.atan2(q.x-px,qz(q,0)-pz);return true;
}
/* Bild: Flammen (eine Zeichnung), stehende Rauchspur (eine), Schein am Boden bei Nacht und Abend (eine) – alles Instancing, leuchtet ohne eigenes Licht. */
const fpNetz=(N,attr,uni,vs,fs,add,order)=>{
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const[n,k]of attr)g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(N*k),k).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,uniforms:uni,vertexShader:vs,fragmentShader:fs}));
  m.frustumCulled=false;m.renderOrder=order;m.visible=false;scene.add(m);return{m,g,n:0,N,u:uni};};
/* Flamme: iS = Größe (m), Mindestgröße (Bildpunkte), Saat */
const fpMesh=fpNetz(900,[['iP',3],['iD',3],['iS',3]],{uT:{value:0},uH:{value:800}},
  `attribute vec3 iP;attribute vec3 iD;attribute vec3 iS;uniform float uH;varying vec2 vU;varying float vSe;
void main(){vec4 m=viewMatrix*vec4(iP,1.);vec2 a=(viewMatrix*vec4(iD,0.)).xy;float l=length(a);a=l>.05?a/l:vec2(0.,1.);vec2 b=vec2(-a.y,a.x);
float w=max(iS.x,iS.y*2.*(-m.z)/(projectionMatrix[1][1]*uH));float x=position.x*5.*w-w,y=position.y*w;vU=vec2(x/w,position.y);vSe=iS.z;
m.xy+=-a*x+b*y;m.z+=.3;gl_Position=projectionMatrix*m;}`,
  `uniform float uT;varying vec2 vU;varying float vSe;
void main(){float x=vU.x,f=.82+.18*sin(uT*31.+vSe*40.)*sin(uT*17.+vSe*13.),wl=.5+.5*clamp(1.-x/4.,0.,1.),d=length(vec2(x<0.?x:x/(3.6*f),vU.y/(x<0.?1.:wl))),k=max(0.,1.-d);
vec3 c=mix(vec3(1.,.30,.03),vec3(1.,.86,.45),smoothstep(.25,.85,k));float a=smoothstep(0.,.55,k);if(a<.01)discard;gl_FragColor=vec4(c*a*1.15,a*.7);}`,false,4);
/* Rauchspur: Stücke, die 1,4 s in der Luft stehen, breiter und blasser werden und leicht steigen (Ringpuffer) */
const SPUR_D=1.4,fpRauch=fpNetz(2600,[['iA',3],['iB',3],['iT',1]],{uT:{value:0},uH:{value:800},uC:{value:NACHT?new THREE.Vector3(.36,.35,.37):new THREE.Vector3(.23,.20,.18)}},
  `attribute vec3 iA;attribute vec3 iB;attribute float iT;uniform float uT,uH;varying float vY,vA;
void main(){float ag=uT-iT;if(ag<0.||ag>${SPUR_D.toFixed(1)}){gl_Position=vec4(2.,2.,2.,1.);return;}
vec3 up=vec3(0.,ag*.35,0.);vec4 a=viewMatrix*vec4(iA+up,1.),b=viewMatrix*vec4(iB+up,1.),m=mix(a,b,position.x);vec2 d=b.xy-a.xy;float l=length(d);d=l>.001?d/l:vec2(1.,0.);
float w=max(.06+.2*ag,(1.4+1.3*ag)*(-m.z)*2./(projectionMatrix[1][1]*uH));m.xy+=vec2(-d.y,d.x)*position.y*w;vY=position.y;vA=1.-ag/${SPUR_D.toFixed(1)};gl_Position=projectionMatrix*m;}`,
  `uniform vec3 uC;varying float vY,vA;void main(){float a=(1.-vY*vY)*.72*pow(vA,.7);gl_FragColor=vec4(uC*a,a);}`,false,3.6);
const fpSchein=fpNetz(160,[['iP',3],['iS',2]],{},
  `attribute vec3 iP;attribute vec2 iS;varying vec2 vU;varying float vK;void main(){vU=vec2(position.x*2.-1.,position.y);vK=iS.y;gl_Position=projectionMatrix*viewMatrix*vec4(iP+vec3(vU.x*iS.x,.12,vU.y*iS.x),1.);}`,
  `varying vec2 vU;varying float vK;void main(){float k=max(0.,1.-length(vU));gl_FragColor=vec4(vec3(1.,.48,.13)*k*k*vK,0.);}`,true,2.6);
const FP_SCHEIN=NACHT?.5:TAGZ===2?.18:0;
let spurH=0,spurNeu=false;
function fpSpurLeer(){const A=fpRauch.g.attributes;for(let i=0;i<fpRauch.N;i++)A.iT.setX(i,-99);spurH=0;fpRauch.g.instanceCount=0;spurNeu=true;}
function fpSpur(q){   // je Rechenschritt: alle 0,12 s Flugzeit ein Stück Rauch
  const t0=gGl[q],t=gT[q];if(t-t0<.12&&t<gL[q])return;gGl[q]=t;
  const o=q*3,i=spurH%fpRauch.N,A=fpRauch.g.attributes,p=(a,s)=>a.setXYZ(i,gO[o]+gV[o]*s,gO[o+1]+gV[o+1]*s-.5*GRAV*s*s,gO[o+2]+gV[o+2]*s);spurH++;p(A.iA,t0);p(A.iB,Math.min(t,gL[q]));A.iT.setX(i,spielzeit);spurNeu=true;
}
function fpFlamme(x,y,z,dx,dy,dz,gr,px,se){const M=fpMesh,i=M.n;if(i>=M.N)return;M.n++;const A=M.g.attributes;A.iP.setXYZ(i,x,y,z);A.iD.setXYZ(i,dx,dy,dz);A.iS.setXYZ(i,gr,px,se);}
function fpLicht(x,z,r,k){const M=fpSchein,i=M.n;if(!FP_SCHEIN||i>=M.N)return;M.n++;M.g.attributes.iP.setXYZ(i,x,H(x,z),z);M.g.attributes.iS.setXY(i,r,k*FP_SCHEIN);}
let fpUhr=-1;
function fpHoch(M,n,namen){M.g.instanceCount=n;M.m.visible=n>0;if(!n)return;for(const k of namen){const a=M.g.attributes[k];a.updateRange.offset=0;a.updateRange.count=n*a.itemSize;a.needsUpdate=true;}}
function fpBild(){   // nach den Geschossen: Entzünden, Boden, Gerät; dann hochladen
  for(const u of U){if(!u.fp||!u.fpBereit||gone(u)||u.vers&&u.side)continue;const fx=Math.sin(u.f),fz=Math.cos(u.f);
    for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]!==S_FORM)continue;const x=sX[id]+fx*.5,z=sZ[id]+fz*.5;fpFlamme(x,H(x,z)+(WA?sWY[id]:0)+1.55,z,0,-1,0,.09,2,(id*.377)%1);}
    fpLicht(u.mx,u.mz,8,.8);}
  for(const f of FPG){if(!f)continue;const a=spielzeit-f.t;if(a<0||a>f.d)continue;const q=Math.min(1,(f.d-a)/1.2);fpFlamme(f.x,H(f.x,f.z)+.15,f.z,0,-1,0,.14*q,2*q,f.s);fpLicht(f.x,f.z,2.6,q);}
  if(FPB.length){const neu=spielzeit-fpUhr>.16||spielzeit<fpUhr;if(neu)fpUhr=spielzeit;
    for(let i=FPB.length-1;i>=0;i--){const f=FPB[i];if(spielzeit>f.bis){FPB.splice(i,1);continue;}
      const x=f.u?f.u.cx:f.x,z=f.u?f.u.cz:f.z,y=H(x,z)+f.h,q=Math.min(1,(f.bis-spielzeit)/3);
      for(let k=0;k<5;k++){const a=k*2.4+i;fpFlamme(x+Math.cos(a)*(k?.8:0),y+(k&1)*.5,z+Math.sin(a)*(k?.8:0),0,-1,0,(k?.32:.5)*q,3*q,(k*.37+i*.13)%1);}
      fpLicht(x,z,6,q);
      if(neu){tlWolke(x+(Math.random()-.5),y+1.6,z+(Math.random()-.5),WIND.x*.5,1.2+Math.random(),WIND.y*.5,3+Math.random()*2,.8+Math.random()*.6,.45,1);tl(KLEIN,x,y+.6,z,(Math.random()-.5),1.5+Math.random()*1.5,(Math.random()-.5),.9,.07,1,5,y-f.h);}}}
  const h=renderer.domElement.clientHeight||800;
  fpMesh.u.uT.value=TLU.uT.value;fpMesh.u.uH.value=h;fpHoch(fpMesh,fpMesh.n,['iP','iD','iS']);fpMesh.n=0;
  fpHoch(fpSchein,fpSchein.n,['iP','iS']);fpSchein.n=0;
  fpRauch.u.uT.value=spielzeit;fpRauch.u.uH.value=h;const n=Math.min(spurH,fpRauch.N);if(spurNeu){spurNeu=false;fpHoch(fpRauch,n,['iA','iB','iT']);}
}
