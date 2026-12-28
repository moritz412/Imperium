/* ---- Feuerpfeile (28.12., Moritz: „verunsichern auch feindliche Truppen … ein taktisches Mittel“): Schalter für Bogen- und Armbrustschützen. Kern ist der Schrecken, nicht der Schaden.
   Belege und Schätzungen: dev/docs/feuerpfeile.md. ALLE WERTE stehen in FEUERPFEIL. ---- */
const FEUERPFEIL={
  reich:.7,nachl:1.35,schaden:.4,voll:.02,            // Faktoren auf den Bogen: kürzer, langsamer, schwächer gegen Männer
  treffer:1.1,nah:.5,radius:4.5,                        // Moralpunkte je Treffer bzw. Naheinschlag (normaler Pfeil: 0,3 je Treffer)
  deckel:10,abkling:1.9,                               // Sättigung: höchstens „deckel“ Punkte auf einen Schlag, danach höchstens „abkling“ Punkte je Sekunde (geteilt durch ZK)
  reiter:1.6,elefant:2,geordnet:.75,rang:.07,          // Pferde/Elefanten scheuen stärker; geschlossene Ordnung und erfahrene Truppen halten mehr aus
  frisch:.75,boden:12,bodenReiter:8,nahkampf:.5,        // wer noch 75 % stark ist, nicht kämpft und nicht umfasst ist, sinkt durch Feuerpfeile nur bis „Fluchtschwelle + boden“; im Nahkampf wirken sie halb
  scheu:2.5,panik:1.2,                                 // Sekunden scheuende Pferde; Reizung je Treffer am Elefanten
  turm:30,ramme:20,leiter:14,haut:.35,                 // Hitze bis das Gerät brennt; nasse Häute an Turm und Rammbock bremsen
  tor:.15,dach:.02,feld:.004,                          // Schaden je Pfeil am Holztor; Brandchance Dach (Stadt) und trockenes Feld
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
  u.fp=an;u.def=Object.assign({},u.def,{fern:an?Object.assign({},F,{reich:F.reich*W.reich,nachl:F.nachl.map(x=>x*W.nachl),schaden:F.schaden*W.schaden,voll:W.voll,moral:0,feuer:1}):F});u.fern=u.def.fern;
  if(!an&&u.wZ&&!u.art)u.wZ=null;
  if(an&&!u.side&&!KIS[0]&&!fpErklaert){fpErklaert=true;hinweis('Feuerpfeile: kürzer und langsamer. Sie töten weniger, aber sie zermürben, vor allem Pferde.');}
  return true;
}
/* Zustand für Bild und Rechnung */
const gFp=new Uint8Array(GN),FPB=[];   // gFp: dieser Pfeil brennt (nur Art 0) · FPB: brennendes Gerät und Tor {x,y,z,u,bis}
function fpLeer(){gFp.fill(0);FPB.length=0;fpErklaert=false;if(WA){if(WA.ram0===undefined){WA.ram0=WA.ram;WA.tow0=WA.tow;}else{WA.ram=WA.ram0;WA.tow=WA.tow0;WA.ramAsche=0;}}}
function fpTick(u,dt){
  if(u.fpB>0)u.fpB=Math.max(0,u.fpB-FEUERPFEIL.abkling*dt/ZK);
  if(u.fpS>0){u.fpS-=dt;u.scheu=1;}
}
function fpSchreck(v,w){   // w: Gewicht des Einschlags (Moralpunkte vor Sättigung)
  const W=FEUERPFEIL,m=v.ele?W.elefant:v.def.reit?W.reiter:1,deckel=W.deckel*m;
  let d=w*m*Math.max(0,1-(v.fpB||0)/deckel);if(v.fa)d*=W.geordnet;if(v.engaged)d*=W.nahkampf;d*=(1-W.rang*(v.ein.rang||0))*(1-.35*v.aura);
  v.fpB=(v.fpB||0)+d;
  if(!v.ele&&!v.engaged&&v.flank<=1&&v.strength>=v.np*W.frisch)d=Math.min(d,Math.max(0,v.morale-FLIEH_MORAL-(v.def.reit?W.bodenReiter:W.boden)));
  v.morale-=d;zaehler.schreck=(zaehler.schreck||0)+d;
}
const fpGeraet=v=>{const q=v.wA;if(!q||q.offen||v.side===WA.seite)return'';return WA.towU===v?'turm':q.k?(WA.lad&&!q.leiter?'leiter':''):WA.ram&&!WA.nz&&!v.ele?'ramme':'';};
function fpBrennt(x,z,h,dauer,u){FPB.push({x,z,h,u:u||null,bis:spielzeit+dauer});if(FPB.length>12)FPB.shift();}
function fpHitze(v,g,w){
  const W=FEUERPFEIL;v.fpG=(v.fpG||0)+w*(g==='leiter'?1:W.haut);if(v.fpG<W[g])return;v.fpG=0;const ich=v.side===0;
  if(g==='turm'){WA.towU=null;WA.tow=false;v.wA=null;hinweis(ich?'Der Belagerungsturm brennt!':'Der feindliche Belagerungsturm brennt!');}
  else if(g==='ramme'){WA.ram=false;WA.ramAsche=spielzeit+14;hinweis(ich?'Der Rammbock brennt! Jetzt bleiben nur die Äxte.':'Der feindliche Rammbock brennt!');}
  else{v.wT=0;hinweis(ich?'Die Leitern brennen, neue müssen her!':'Die feindlichen Leitern brennen!');}
  v.morale-=6;zaehler.geraetBrand=(zaehler.geraetBrand||0)+1;
  const R=g==='ramme'&&WA.ramM&&WA.ramM.visible?WA.ramM.position:null;fpBrennt(R?R.x:v.cx,R?R.z:v.cz,R?3.6:g==='turm'?4:1,g==='leiter'?8:14,R?null:v);   // Rammbock: Flammen über dem Dach des Wracks
}
function fpAufprall(tx,tz,side,u0){
  const W=FEUERPFEIL,R=W.radius,N=new Map();
  const x0=Math.max(0,((tx-R-GX0)/ZELLE)|0),x1=Math.min(GW-1,((tx+R-GX0)/ZELLE)|0),z0=Math.max(0,((tz-R-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((tz+R-GZ0)/ZELLE)|0);
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
    if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
    const d=Math.hypot(sX[j]-tx,sZ[j]-tz)-(sRad[j]>1?1:0);if(d>R)continue;const k=sUnit[j],a=N.get(k);if(!a||d<a[0])N.set(k,[d,j]);}
  let hit=null,hd=1e9;for(const[k,[d,j]]of N)if(d<1.2&&d<hd){hd=d;hit=j;}
  for(const[k,[d,j]]of N){const v=U[k];if(v.state==='flieht')continue;const voll=j===hit,w=voll?W.treffer:W.nah*(1-.5*Math.max(0,d)/R);
    fpSchreck(v,w);
    if(v.def.reit){v.fpS=W.scheu;if(sRt[j]&&pT[j]<=0&&Math.random()<(voll?.6:.25))pferdZuck(j,Math.random()<.5?P_TREFF2:P_TREFF,.8);}
    if(v.ele&&voll)sHurt[j]+=W.panik;
    if(WA){const g=fpGeraet(v);if(g)fpHitze(v,g,voll?1:.5);}
  }
  const q=u0.wZ;
  if(WA&&q&&!q.k&&!q.offen&&side!==WA.seite&&Math.hypot(tx-qx(q,0),tz-qz(q,0))<6){wandSchaden(q,W.tor);zaehler.torFeuer=(zaehler.torFeuer||0)+W.tor;if(Math.random()<.08)fpBrennt(qx(q,-1.6,(Math.random()-.5)*3),qz(q,-1.6,(Math.random()-.5)*3),1.2+Math.random()*1.5,7);}
  if(WA&&!fpGrund()&&Math.random()<W.dach&&STADTWAND&&STADTWAND.userData.zuend&&wandInnen(tz,tx))STADTWAND.userData.zuend(tx,1,tz,9);
  if(FEU&&Math.random()<W.feld*4)FEU.zuend(tx,tz,.25);   // trockenes Feld: auch zum eigenen Nachteil
}
/* KI (vorsichtig): nur als Verteidiger gegen Belagerungsgerät, sonst nie */
function fpKI(u){
  if(!WA||u.side!==WA.seite||gone(u)||u.state==='flieht'||!fpKann(u))return;
  let z=null,zd=u.fern0?u.fern0.reich*FEUERPFEIL.reich:u.fern.reich*FEUERPFEIL.reich;
  if(!fpGrund())for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||!fpGeraet(v))continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<zd){zd=d;z=v;}}
  if(z){fpSchalten(u,true);u.fBef=z.i;u.fpZiel=z.i;}
  else if(u.fp){fpSchalten(u,false);if(u.fBef===u.fpZiel)u.fBef=-1;}
}
/* Schützen mit Feuerpfeilen gegen ein Holztor (Befehl wie Geschütze auf einen Abschnitt) */
function fpTor(u,q){
  if(!u.fp||q.k||u.mun<=0)return false;
  const d=-u.def.fern.reich*.6;befehl(u.i,qx(q,d),qz(q,d),false);u.wZ=q;u.wA=null;u.fBef=-1;u.zielF=u.festF=Math.atan2(q.x-qx(q,d),qz(q,0)-qz(q,d));return true;
}
/* Bild: Flamme am Pfeil mit dünner Rauchspur, brennendes Gerät. Eine Zeichnung (Instancing), leuchtet ohne eigenes Licht – auch abends und nachts. */
const fpMesh=(function(){
  const N=260,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const[n,k]of[['iP',3],['iD',3],['iS',4]])g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(N*k),k).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:{value:0}},
    vertexShader:`attribute vec3 iP;attribute vec3 iD;attribute vec4 iS;varying vec2 vU;varying vec4 vS;
void main(){vec4 m=viewMatrix*vec4(iP,1.);vec2 a=(viewMatrix*vec4(iD,0.)).xy;float l=length(a);a=l>.05?a/l:vec2(0.,1.);vec2 b=vec2(-a.y,a.x);
float w=iS.x*max(1.,-m.z/55.),L=w*4.+iS.y;float x=position.x*(L+w)-w,y=position.y*w;vU=vec2(x/w,position.y);vS=vec4(iS.z,L/w,iS.w,w);
m.xy+=-a*x+b*y;m.z+=.25;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform float uT;varying vec2 vU;varying vec4 vS;
void main(){float x=vU.x,y=vU.y,se=vS.x,f=.82+.18*sin(uT*31.+se*40.)*sin(uT*17.+se*13.);
float wl=.5+.5*clamp(1.-x/4.,0.,1.),d=length(vec2(x<0.?x:x/(3.6*f),y/(x<0.?1.:wl))),k=max(0.,1.-d);
vec3 c=mix(vec3(1.,.30,.03),vec3(1.,.86,.45),smoothstep(.25,.85,k));float a=smoothstep(0.,.55,k);
float t=clamp((x-2.5)/max(1.,vS.y-2.5),0.,1.),wr=.16+.55*t,r=(1.-smoothstep(wr*.4,wr,abs(y+.18*sin(x*.9+se*20.-uT*6.)*t)))*smoothstep(2.,3.6,x)*(1.-t)*.55*vS.z;
float al=max(a*.85,r);if(al<.01)discard;
gl_FragColor=vec4(c*a*1.15+vec3(.34,.32,.30)*r*(1.-a),al*mix(1.,.7,a));}`}));
  m.frustumCulled=false;m.renderOrder=4;scene.add(m);return{m,g,n:0,N};
})();
function fpFlamme(x,y,z,dx,dy,dz,gr,schweif,se,rauch){
  const M=fpMesh,i=M.n;if(i>=M.N)return;M.n++;const A=M.g.attributes;A.iP.setXYZ(i,x,y,z);A.iD.setXYZ(i,dx,dy,dz);A.iS.setXYZW(i,gr,schweif,se,rauch);
}
let fpUhr=-1;
function fpBild(){   // nach den Geschossen: brennendes Gerät dazu, dann hochladen
  const M=fpMesh;
  if(FPB.length){const neu=spielzeit-fpUhr>.16||spielzeit<fpUhr;if(neu)fpUhr=spielzeit;
    for(let i=FPB.length-1;i>=0;i--){const f=FPB[i];if(spielzeit>f.bis){FPB.splice(i,1);continue;}
      const x=f.u?f.u.cx:f.x,z=f.z,y=H(x,z)+f.h,q=Math.min(1,(f.bis-spielzeit)/3);
      for(let k=0;k<5;k++){const a=k*2.4+i;fpFlamme(x+Math.cos(a)*(k?.8:0),y+(k&1)*.5,z+Math.sin(a)*(k?.8:0),0,-1,0,(k?.32:.5)*q,0,(k*.37+i*.13)%1,0);}
      if(neu){tlWolke(x+(Math.random()-.5),y+1.6,z+(Math.random()-.5),WIND.x*.5,1.2+Math.random(),WIND.y*.5,3+Math.random()*2,.8+Math.random()*.6,.45,1);tl(KLEIN,x,y+.6,z,(Math.random()-.5),1.5+Math.random()*1.5,(Math.random()-.5),.9,.07,1,5,y-f.h);}}}
  M.g.instanceCount=M.n;M.m.visible=M.n>0;if(M.n){for(const k of['iP','iD','iS']){const a=M.g.attributes[k];a.updateRange.offset=0;a.updateRange.count=M.n*a.itemSize;a.needsUpdate=true;}M.m.material.uniforms.uT.value=TLU.uT.value;}
  M.n=0;
}
