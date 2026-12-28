/* ====================================================================================================
   BESUCH   („Deine Stadt wird echt“, 28.12.2026) – dieselbe Stadt wie beim Sturm, ohne Heere.
   Ein Finger: umsehen (aus der Luft: verschieben) · Antippen: hingehen oder Bau ansehen · zwei Finger / Mausrad: von Straßenhöhe bis zur Übersicht.
   Die Kamera steht nur auf freien Feldern eines Halbmeter-Rasters; beim Aufsteigen geht sie erst senkrecht hoch, erst über den Dächern zurück.
   ==================================================================================================== */
var BESUCH=!OPT.besuch?null:(function(){
const Q=new URLSearchParams(OPT.standalone?location.search:''),OHNE=Q.get('ohne')==='1',LEUTE=!OHNE||Q.get('leute')==='1',BLICKQ=Q.get('blick');
const ZE=.5,AUGE=1.72;
let an=false,ST=null,NB=0,X0=0,Z0=0,ROH=null,FREI=null,HOCH=null,weg=[],ui=null,karte=null,fest=null;
const S={x:0,z:0,yaw:0,pitch:.04,h:0,hz:0,ziehZeit:-9,uhr:0,gegangen:0};
const glatt=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k);};
const zi=x=>Math.floor((x-X0)/ZE),zj=z=>Math.floor((z-Z0)/ZE);
const frei=(x,z)=>{const i=zi(x),j=zj(z);return i>=0&&j>=0&&i<NB&&j<NB&&FREI[j*NB+i]===1;};
const roh=(x,z)=>{const i=zi(x),j=zj(z);return i>=0&&j>=0&&i<NB&&j<NB&&ROH[j*NB+i]===1;};
/* Abstand zur nächsten Wand (acht Richtungen), Sichtweite in Blickrichtung */
const weit=(x,z,w,max)=>{const dx=Math.sin(w),dz=Math.cos(w);for(let d=.25;d<max;d+=.25)if(!roh(x+dx*d,z+dz*d))return d;return max;};
const luft=(x,z,r)=>{if(!frei(x,z))return false;for(let k=0;k<8;k++){const a=k*PI/4;if(!frei(x+Math.sin(a)*r,z+Math.cos(a)*r))return false;}return true;};
/* Blickweite: die kürzeste von drei Sichtlinien */
const offen=(x,z,w)=>Math.min(weit(x,z,w,30),weit(x,z,w-.3,30),weit(x,z,w+.3,30));
function offeneRichtung(x,z,w,min){if(offen(x,z,w)>=min)return w;let best=w,bw=0;for(let k=1;k<=24;k++)for(const s of[1,-1]){const v=w+s*k*PI/24,o=offen(x,z,v);if(o>=min)return v;if(o>bw){bw=o;best=v;}}return best;}
/* guter Standort nahe (x,z): mit Abstand zu allen Wänden */
const blick=(x,z)=>{for(let k=0;k<16;k++)if(offen(x,z,k*PI/8)>=5)return true;return false;};
function standort(x,z){for(const r of[1.3,.9,.5]){if(luft(x,z,r)&&blick(x,z))return[x,z];for(let q=.5;q<16;q+=.5)for(let k=0;k<16;k++){const a=k*PI/8,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;if(luft(X,Z,r)&&blick(X,Z))return[X,Z];}}return naechstes(x,z);}
/* ---------- Raster ---------- */
function raster(){const RI=ST.RI,rm=(RI.rmax||110)+4;NB=Math.ceil(rm*2/ZE);X0=RI.cx-rm;Z0=RI.cz-rm;FREI=new Uint8Array(NB*NB);HOCH=new Float32Array(NB*NB);
  for(let j=0;j<NB;j++)for(let i=0;i<NB;i++){const x=X0+(i+.5)*ZE,z=Z0+(j+.5)*ZE;RI.at(x,z);if(_wgd>3.2)FREI[j*NB+i]=1;}
  const sperr=(x,z,c,s,hb,ht,h,pad)=>{const R=Math.hypot(hb,ht)+pad;for(let j=Math.max(0,zj(z-R));j<=Math.min(NB-1,zj(z+R));j++)for(let i=Math.max(0,zi(x-R));i<=Math.min(NB-1,zi(x+R));i++){
      const dx=X0+(i+.5)*ZE-x,dz=Z0+(j+.5)*ZE-z;if(Math.abs(dx*c-dz*s)<=hb+pad&&Math.abs(dx*s+dz*c)<=ht+pad){FREI[j*NB+i]=0;HOCH[j*NB+i]=Math.max(HOCH[j*NB+i],h||6);}}};
  for(const b of ST.boxen)sperr(b.x,b.z,b.c,b.s,b.hb,b.ht,b.h,.6);
  for(const h of ST.NEUH)if(!h.kirche&&!h.viertelbau)sperr(h.x,h.z,Math.cos(h.ry),Math.sin(h.ry),h.b/2,h.t/2,h.h*1.2+3,.6);
  sperr(RI.cx,RI.cz,1,0,2.2,2.2,6,.5);
  /* dazu die echte Geometrie: Vordächer, Lauben, Karren, Stände. Für die Leute so (ROH), für die Kamera einen halben Meter breiter */
  const feld=(x,z)=>{const i=zi(x),j=zj(z);if(i>=0&&j>=0&&i<NB&&j<NB){FREI[j*NB+i]=0;if(!HOCH[j*NB+i])HOCH[j*NB+i]=2.4;}};
  STADTSTRASSE.belegt(ST,(x,y,z)=>feld(x,z));
  if(!ST.schmuck){const vor=FREI.slice();ST.schmuck=STADTSTRASSE.bauen(ST,(x,z)=>{const i=zi(x),j=zj(z);return i>=0&&j>=0&&i<NB&&j<NB&&vor[j*NB+i]===1;},(x,z,hb,ht,ry)=>sperr(x,z,Math.cos(ry),Math.sin(ry),hb,ht,2,.1));}
  ROH=FREI.slice();for(let j=1;j<NB-1;j++)for(let i=1;i<NB-1;i++){const k=j*NB+i;if(!ROH[k])continue;if(!(ROH[k-1]&&ROH[k+1]&&ROH[k-NB]&&ROH[k+NB]))FREI[k]=0;}
  /* nur das zusammenhängende Stück, in dem der Markt liegt */
  const M=new Uint8Array(NB*NB);let best=null;for(let k=0;k<NB*NB;k++){if(!FREI[k]||M[k])continue;const L=[k];M[k]=1;for(let h=0;h<L.length;h++){const a=L[h],i=a%NB,j=a/NB|0;for(const[u,v]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const e=v*NB+u;if(u>=0&&v>=0&&u<NB&&v<NB&&FREI[e]&&!M[e]){M[e]=1;L.push(e);}}}if(!best||L.length>best.length)best=L;}
  FREI.fill(0);for(const k of best||[])FREI[k]=1;
  for(let k=0;k<NB*NB;k++)if(FREI[k])ROH[k]=1;}
function naechstes(x,z){if(frei(x,z))return[x,z];for(let r=1;r<60;r++){let bd=1e9,b=null;for(let a=-r;a<=r;a++)for(const[u,v]of[[a,-r],[a,r],[-r,a],[r,a]]){const X=x+u*ZE,Z=z+v*ZE;if(frei(X,Z)){const d=u*u+v*v;if(d<bd){bd=d;b=[X,Z];}}}if(b)return b;}return null;}
const sicht=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/(ZE*.5));for(let k=0;k<=n;k++){const q=k/(n||1);if(!frei(ax+(bx-ax)*q,az+(bz-az)*q))return false;}return true;};
/* A* auf dem Raster, danach gerade ziehen */
function suche(ax,az,bx,bz){const A=naechstes(ax,az),B=naechstes(bx,bz);if(!A||!B)return[];if(sicht(A[0],A[1],B[0],B[1]))return[B];
  const s=zj(A[1])*NB+zi(A[0]),t=zj(B[1])*NB+zi(B[0]),G=new Float64Array(NB*NB).fill(1e9),V=new Int32Array(NB*NB).fill(-1),C=new Uint8Array(NB*NB),Hf=[];G[s]=0;const ti=t%NB,tj=t/NB|0;
  const push=(k,f)=>{Hf.push([f,k]);let i=Hf.length-1;while(i){const p=(i-1)>>1;if(Hf[p][0]<=Hf[i][0])break;[Hf[p],Hf[i]]=[Hf[i],Hf[p]];i=p;}},pop=()=>{const r=Hf[0],e=Hf.pop();if(Hf.length){Hf[0]=e;let i=0;for(;;){let a=2*i+1,b=a+1,m=i;if(a<Hf.length&&Hf[a][0]<Hf[m][0])m=a;if(b<Hf.length&&Hf[b][0]<Hf[m][0])m=b;if(m===i)break;[Hf[i],Hf[m]]=[Hf[m],Hf[i]];i=m;}}return r[1];};
  push(s,0);let da=false;const eng=k=>{const i=k%NB,j=k/NB|0;let n=0;for(const[u,v]of[[2,0],[-2,0],[0,2],[0,-2]])if(!(FREI[(j+v)*NB+i+u]))n++;return n;};
  while(Hf.length){const a=pop();if(a===t){da=true;break;}if(C[a])continue;C[a]=1;const i=a%NB,j=a/NB|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const e=(j+v)*NB+i+u;if(!FREI[e])continue;const w=G[a]+(u&&v?1.414:1)+eng(e)*.35;if(w<G[e]){G[e]=w;V[e]=a;push(e,w+Math.hypot(i+u-ti,j+v-tj));}}}
  if(!da)return[];const P=[];for(let k=t;k>=0;k=V[k])P.push([X0+(k%NB+.5)*ZE,Z0+((k/NB|0)+.5)*ZE]);P.reverse();
  const R=[];let k=0;while(k<P.length-1){let m=P.length-1;while(m>k+1&&!sicht(P[k][0],P[k][1],P[m][0],P[m][1]))m=Math.max(k+1,m-Math.max(1,(m-k)>>2));R.push(P[m]);k=m;}
  /* am Ende genau auf den gewünschten Fleck, nicht nur in die Mitte seines Felds */
  if(R.length){const v=R.length>1?R[R.length-2]:A;if(luft(B[0],B[1],.45)&&sicht(v[0],v[1],B[0],B[1]))R[R.length-1]=B;}return R;}
/* ---------- Kamera ---------- */
function kamera(){
  if(!an)return;
  if(fest){camera.position.set(...fest.p);camera.lookAt(...fest.l);if(camera.fov!==fest.fov||camera.near!==1){camera.fov=fest.fov;camera.near=1;camera.updateProjectionMatrix();}camera.updateMatrixWorld();return;}
  const h=S.h,y0=ST.y,hoehe=AUGE+185*Math.pow(h,2.1),s=glatt(0,.55,h),pitch=S.pitch*(1-s)-.98*s,zurueck=Math.max(0,hoehe-27)*.66;
  const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),x=S.x-fx*zurueck,z=S.z-fz*zurueck,cy=y0+hoehe,cp=Math.cos(pitch);
  camera.position.set(x,cy,z);camera.lookAt(x+fx*cp,cy+Math.sin(pitch),z+fz*cp);
  const near=hoehe<4?.2:Math.min(3,hoehe/30),fov=62-18*s;if(Math.abs(camera.near-near)>.04||Math.abs(camera.fov-fov)>.2){camera.near=near;camera.fov=fov;camera.updateProjectionMatrix();}
  camera.updateMatrixWorld();}
function schritt(dt,t){S.uhr+=dt;S.h+=(S.hz-S.h)*Math.min(1,dt*7);if(S.h<.002&&S.hz===0)S.h=0;
  let geht=0;
  if(weg.length){const P=weg[0],dx=P[0]-S.x,dz=P[1]-S.z,d=Math.hypot(dx,dz),v=(weg.length>1||d>6?3.4:Math.max(1,d*.6))*(1+S.h*6),st=v*dt;
    if(d<=st||d<.15){S.x=P[0];S.z=P[1];weg.shift();}else{S.x+=dx/d*st;S.z+=dz/d*st;}geht=v;
    if(S.h<.2&&S.uhr-S.ziehZeit>.8&&d>1.2){const w=Math.atan2(dx,dz),e=Math.atan2(Math.sin(w-S.yaw),Math.cos(w-S.yaw));S.yaw+=e*Math.min(1,dt*2.2);S.pitch+=(.04-S.pitch)*Math.min(1,dt);}}
  S.gegangen+=geht*dt;
  /* am Ziel nie mit der Nase zur Wand stehen bleiben */
  if(S.ging&&!weg.length&&S.h<.2){S.dreh=offeneRichtung(S.x,S.z,S.yaw,7);S.dzeit=S.uhr;}S.ging=weg.length>0;
  if(S.dreh!=null&&!weg.length){if(S.ziehZeit>S.dzeit)S.dreh=null;else{const e=Math.atan2(Math.sin(S.dreh-S.yaw),Math.cos(S.dreh-S.yaw));S.yaw+=e*Math.min(1,dt*3);if(Math.abs(e)<.02)S.dreh=null;}}
  ziel.x=S.x;ziel.z=S.z;ziel.y=ST.y;const vor=Math.max(0,1-S.h*4)*14;ziel.x+=Math.sin(S.yaw)*vor;ziel.z+=Math.cos(S.yaw)*vor;
  dist=40+S.h*200;el=.35+S.h*.7;az=S.yaw+PI;
  kamera();
  if(LEUTE)STADTLEUTE.tick(dt,camera);}
/* ---------- Eingabe ---------- */
const ray=new THREE.Vector3();
function strahl(px,py){ray.set(px/innerWidth*2-1,-(py/innerHeight*2-1),.5).unproject(camera).sub(camera.position).normalize();return ray;}
function trifft(px,py){const d=strahl(px,py),o=camera.position;let best=null,bt=1e9;
  for(const I of ST.info){const c=Math.cos(I.ry),s=Math.sin(I.ry),ox=(o.x-I.x)*c-(o.z-I.z)*s,oz=(o.x-I.x)*s+(o.z-I.z)*c,dx=d.x*c-d.z*s,dz=d.x*s+d.z*c;let a=0,b=1e9;
    for(const[p,v,lo,hi]of[[ox,dx,-I.hb,I.hb],[o.y-ST.y,d.y,I.h>4?.4:0,I.h],[oz,dz,-I.ht,I.ht]]){if(Math.abs(v)<1e-6){if(p<lo||p>hi){b=-1;break;}continue;}let t0=(lo-p)/v,t1=(hi-p)/v;if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);b=Math.min(b,t1);}
    if(b>=a&&a<bt){bt=a;best=I;}}
  const tb=d.y<-.01?(ST.y-o.y)/d.y:1e9;return{I:best&&bt<tb+1?best:null,boden:tb<900?[o.x+d.x*tb,o.z+d.z*tb]:null,weit:[o.x+d.x*30,o.z+d.z*30]};}
/* im Hauptspiel liefert OPT.karte(viertel) Stand und Wirkung des Viertels; der Knopf führt auf der Stadtseite zu seiner Karte */
function zeige(I){if(!ui)return;if(!I){karte.classList.remove('an');return;}karte.querySelector('b').textContent=I.name;karte.querySelector('p').textContent=I.satz;
  const K=OPT.karte&&I.q?OPT.karte(I.q):null,s=karte.querySelector('small'),k=karte.querySelector('button');s.textContent=K?K.zeile:'';k.textContent=K?K.knopf:'';k.dataset.q=K?I.q:'';karte.classList.toggle('mit',!!K);karte.classList.add('an');}
function tippe(px,py){const r=trifft(px,py);zeige(r.I);const hin=(x,z)=>{const n=standort(x,z);return n?suche(S.x,S.z,n[0],n[1]):[];};
  if(r.I&&S.h<.2){return;}
  const z=r.boden||r.weit;if(r.I){weg=hin(r.I.x+Math.sin(r.I.ry)*(r.I.ht+7),r.I.z+Math.cos(r.I.ry)*(r.I.ht+7));return;}
  weg=hin(z[0],z[1]);S.ging=weg.length>0;if(S.h>.3&&weg.length){const e=weg[weg.length-1];S.x=e[0];S.z=e[1];weg=[];S.hz=0;}
  else if(weg.length&&ui){const m=ui.querySelector('.bziel');m.dataset.x=weg[weg.length-1][0];m.dataset.z=weg[weg.length-1][1];m.classList.remove('an');void m.offsetWidth;m.classList.add('an');m.style.left=px+'px';m.style.top=py+'px';}}
const Z=new Map();let pinch=0,tip=null;
function eingabe(el_){
  el_.addEventListener('pointerdown',e=>{e.stopPropagation();try{el_.setPointerCapture(e.pointerId);}catch(x){}Z.set(e.pointerId,[e.clientX,e.clientY]);tip=Z.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp,weit:0}:null;pinch=0;});
  el_.addEventListener('pointermove',e=>{const p=Z.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
    if(Z.size>=2){const[a,b]=[...Z.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)S.hz=Math.max(0,Math.min(1,S.hz-(d-pinch)/420));pinch=d;return;}
    if(tip){tip.weit+=Math.abs(dx)+Math.abs(dy);if(tip.weit<9)return;}S.ziehZeit=S.uhr;
    if(S.h<.35){S.yaw+=dx*.0052;S.pitch=Math.max(-.55,Math.min(.7,S.pitch+dy*.004));}
    else{const k=(AUGE+185*Math.pow(S.h,2.1))/innerHeight*1.5,fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),x=S.x+(dx*-fz+dy*fx)*k*-1,z=S.z+(dx*fx+dy*fz)*k;const R=ST.RI;if(Math.hypot(x-R.cx,z-R.cz)<R.rmax){S.x=x;S.z=z;}weg=[];}});
  const los=e=>{if(!Z.delete(e.pointerId))return;if(tip&&tip.weit<9&&e.timeStamp-tip.t<500&&e.type==='pointerup')tippe(e.clientX,e.clientY);tip=null;pinch=0;if(!Z.size&&S.h<.35&&!frei(S.x,S.z)){const n=standort(S.x,S.z);if(n){S.x=n[0];S.z=n[1];}}};
  el_.addEventListener('pointerup',los);el_.addEventListener('pointercancel',los);
  el_.addEventListener('wheel',e=>{e.preventDefault();S.hz=Math.max(0,Math.min(1,S.hz+e.deltaY*.0009));},{passive:false});
  lis(window,'keydown',e=>{const k=e.key.toLowerCase(),v={w:[0,3],s:[0,-3],arrowup:[0,3],arrowdown:[0,-3],a:[.25,0],d:[-.25,0],arrowleft:[.12,0],arrowright:[-.12,0]}[k];if(!v)return;e.preventDefault();
    if(v[1]){const x=S.x+Math.sin(S.yaw)*v[1],z=S.z+Math.cos(S.yaw)*v[1];weg=suche(S.x,S.z,x,z);S.ziehZeit=S.uhr;}else{S.yaw+=v[0];S.ziehZeit=S.uhr;}});}
/* ---------- Oberfläche: nur Zurück, Stadtname, Karte eines Baus ---------- */
function oberflaeche(){
  const st=document.createElement('style');st.textContent=`#esch.besuch>*:not(#cv):not(#lade):not(#bes){display:none!important}
#esch.besuch::before,#esch.besuch::after{display:none}
#bes .bn{filter:drop-shadow(0 0 10px rgba(0,0,0,.6))}
#bes{position:absolute;inset:0;z-index:40;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;font-family:'Alegreya Sans',system-ui,sans-serif;color:#efe4cd}
#bes .bz{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));height:48px;padding:0 20px 0 14px;display:flex;align-items:center;gap:10px;border:1px solid #c9a25c;border-radius:4px;background:linear-gradient(#3a2f22,#241d16);box-shadow:0 3px 10px rgba(0,0,0,.45),inset 0 0 0 2px rgba(0,0,0,.35);color:#f3e7c9;font:17px 'Marcellus',Georgia,serif;cursor:pointer}
#bes .bn{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);padding:4px 46px 7px;font:30px 'Marcellus',Georgia,serif;letter-spacing:.06em;color:#f6ead0;text-shadow:0 2px 6px rgba(0,0,0,.85),0 0 18px rgba(0,0,0,.55);pointer-events:none;white-space:nowrap}
#bes .bn::after{content:'';position:absolute;left:8px;right:8px;bottom:0;height:2px;background:linear-gradient(90deg,transparent,#d8b56a 30%,#d8b56a 70%,transparent)}
#bes .bk{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translate(-50%,14px);width:min(520px,86vw);padding:14px 26px 16px;text-align:center;background:linear-gradient(#2e261d,#1f1913);border:1px solid #c9a25c;border-radius:5px;box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px rgba(201,162,92,.35);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
#bes .bk.an{opacity:1;transform:translate(-50%,0)}#bes .bk small,#bes .bk button{display:none}#bes .bk.mit.an{pointer-events:auto}#bes .bk.mit small{display:block;margin-top:7px;font-size:16px;color:#c9b995}
#bes .bk.mit button{display:inline-block;margin-top:11px;min-height:46px;padding:0 26px;border:1px solid #e8c98a;border-radius:6px;background:linear-gradient(#c79a4c,#9a6f2c);color:#1c1408;font:18px 'Marcellus',Georgia,serif;cursor:pointer}#bes .bk b{display:block;font:23px 'Marcellus',Georgia,serif;color:#e8c67e}#bes .bk p{margin:6px 0 0;font-size:17px;line-height:1.4}
#bes .bziel{position:absolute;width:34px;height:14px;margin:-7px 0 0 -17px;border:2px solid #f0d28c;border-radius:50%;opacity:0;pointer-events:none}#bes .bziel.an{animation:bz .8s ease-out}@keyframes bz{0%{opacity:.95;transform:scale(1.4)}100%{opacity:0;transform:scale(.4)}}`;
  WURZ.appendChild(st);WURZ.classList.add('besuch');
  ui=document.createElement('div');ui.id='bes';ui.innerHTML='<div class="bziel"></div><div class="bn"></div><button class="bz"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M11 3 5 9l6 6" fill="none" stroke="#e8c67e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Zurück</button><div class="bk"><b></b><p></p><small></small><button></button></div>';
  ui.querySelector('.bn').textContent=OPT.stadtplan.ort;karte=ui.querySelector('.bk');
  const kk=karte.querySelector('button');karte.addEventListener('pointerdown',e=>e.stopPropagation());kk.addEventListener('click',()=>{if(OPT.onEnde)OPT.onEnde({besuch:true,q:kk.dataset.q});});
  const z=ui.querySelector('.bz');z.addEventListener('pointerdown',e=>e.stopPropagation());z.addEventListener('click',()=>{if(OPT.onEnde)OPT.onEnde({besuch:true});else if(history.length>1)history.back();else location.href=location.pathname;});
  if(OHNE){for(const c of ui.children)c.style.display='none';}
  WURZ.appendChild(ui);eingabe(ui);}
/* Fester Blickpunkt je Viertel (Standbild für das Baumenü): hängt nur am Bauplatz. Im Baumenü ist nur oben rechts frei (links Schrift, ab einem Drittel
   der Höhe Kacheln): der Hauptbau steht dort, bei NX/NY in Bildschirmkoordinaten (-1…1). Die Blickrichtung wird so gedreht, dass er genau dort landet. */
function blickpunkt(q){const P=ST.plots[q]||ST.plots.markt;const g=Math.max(P.w,P.d),y=ST.y,NX=.46,NY=.50,FOV=48,SEITE=1194/834;
  const vor=[Math.sin(P.ry),Math.cos(P.ry)],re=[Math.cos(P.ry),-Math.sin(P.ry)];
  const B=new THREE.Vector3(P.x-vor[0]*g*.12,y+3,P.z-vor[1]*g*.12),p=new THREE.Vector3(B.x+vor[0]*(g*1.15+17)+re[0]*g*.4,y+Math.max(21,Math.min(34,g*1.1+9)),B.z+vor[1]*(g*1.15+17)+re[1]*g*.4);
  const d=B.clone().sub(p).normalize(),f=d.clone(),oben=new THREE.Vector3(0,1,0),ty=Math.tan(FOV*PI/360);
  for(let i=0;i<12;i++){const r=f.clone().cross(oben).normalize(),u=r.clone().cross(f),z=f.clone().addScaledVector(r,NX*ty*SEITE).addScaledVector(u,NY*ty).normalize();f.add(d).sub(z).normalize();}
  return{p:p.toArray(),l:p.clone().addScaledVector(f,30).toArray(),fov:FOV};}
function start(){
  ST=STADTVIERTEL.stand;if(!ST)return false;raster();
  const RI=ST.RI,a=RI.stra[0],q=RI.PR+[7,9,10][ST.g],T=ST.tempel;
  /* auf der Hauptstraße den ersten Fleck nehmen, von dem der Tempel frei zu sehen ist */
  let N=null;for(const d of[0,-4,4,-7,8,-10]){const P=RI.st(a,q+d),n=standort(P[0],P[1]);if(!N)N=n;if(T&&n&&offen(n[0],n[1],Math.atan2(T.x-n[0],T.z-n[1]))>=9){N=n;break;}}S.x=N[0];S.z=N[1];
  /* Ankunft: Blick auf den Tempel am Forum */
  {const w=T?Math.atan2(T.x-S.x,T.z-S.z):Math.atan2(RI.cx-S.x,RI.cz-S.z);S.yaw=offen(S.x,S.z,w)>=8?w:offeneRichtung(S.x,S.z,w,9);S.pitch=.09;}
  markerWeg();   // keine Schlachtmarken: Kreise, Fahnen, Orte
  hemi.intensity*=1.55;hemi.groundColor.lerp(new THREE.Color(0xc9ae84),.5);renderer.toneMappingExposure*=1.07;   // Schatten auf Augenhöhe heller
  if(HSTADT){HSTADT.sofort=true;HSTADT.det=HANDY?1:1.45;}   // Häuser in der Nähe immer ganz: kein Punktmuster beim Stufenwechsel
  if(BLICKQ){hemi.intensity*=1.18;renderer.toneMappingExposure*=1.16;}   // Standbilder liegen hinter Schrift und Verlauf: etwas heller
  an=true;if(BLICKQ)fest=blickpunkt(BLICKQ);if(LEUTE)STADTLEUTE.start(ST,roh);oberflaeche();kamera();return true;}
/* leeres Gefecht: keine Truppen, nur die Kultur der Stadt */
const gefecht=()=>({id:'besuch',n:OPT.stadtplan.ort,name:OPT.stadtplan.ort,seiten:['—',OPT.stadtplan.ort],einheiten:[]});
const roster=()=>[{s:1,kultur:'roemisch',tag:''}];
/* ---- Test- und Bildschnittstelle ---- */
const api={get zustand(){return{x:S.x,z:S.z,yaw:S.yaw,h:S.h,frei:frei(camera.position.x,camera.position.z),hoehe:camera.position.y-ST.y,weg:weg.length,gegangen:S.gegangen};},
  zeigeBau(q){const I=ST.info.find(v=>v.q===q);zeige(I);return!!I;},
  get stand(){return{schlange:ST.schlange||false,brand:ST.brand||false,antikeBilder:HAUS.antikeBilder,offen:!!GEL.mauer.offen,info:ST.info.map(I=>({q:I.q,name:I.name,x:+I.x.toFixed(1),z:+I.z.toFixed(1),ry:+I.ry.toFixed(3),hb:I.hb,ht:I.ht,h:I.h})),plots:ST.plots,haeuser:ST.NEUH.filter(h=>!h.viertelbau&&!h.kirche).map(h=>[+h.x.toFixed(2),+h.z.toFixed(2),h.liste?h.liste.join(''):'']),cx:ST.RI.cx,cz:ST.RI.cz,PR:ST.RI.PR,stra:ST.RI.stra.slice(),rmax:ST.RI.rmax};},
  setze(o){Object.assign(S,o);if(o.h!=null)S.hz=o.h;weg=[];S.dreh=null;S.ging=false;kamera();},
  /* wie ein Spaziergänger hingestellt: freier Fleck, Blick ins Offene */
  stelle(x,z,yaw){const n=standort(x,z);S.x=n[0];S.z=n[1];S.yaw=offeneRichtung(n[0],n[1],yaw,8);S.h=S.hz=0;S.pitch=.04;weg=[];S.dreh=null;S.ging=false;kamera();},
  geheZu(x,z){const n=standort(x,z);weg=n?suche(S.x,S.z,n[0],n[1]):[];S.ging=weg.length>0;return weg.length;},
  zuBau(q,abstand,seit){const I=ST.info.find(v=>v.q===q)||ST.info[0];if(!I)return null;const v=[Math.sin(I.ry),Math.cos(I.ry)],r=[Math.cos(I.ry),-Math.sin(I.ry)],vx=I.x+v[0]*(I.ht+.9),vz=I.z+v[1]*(I.ht+.9);
    let N=null,best=-1;for(const d of[0,3,-2,6,9,-4])for(const q2 of[0,2,-2,4,-4,7,-7]){const x=I.x+v[0]*(I.ht+(abstand||9)+d)+r[0]*((seit||0)+q2),z=I.z+v[1]*(I.ht+(abstand||9)+d)+r[1]*((seit||0)+q2);if(!luft(x,z,1.1)||!sicht(x,z,vx,vz))continue;
      const w=20-Math.abs(d)-Math.abs(q2)*.6;if(w>best){best=w;N=[x,z];}}
    if(!N)N=standort(vx+v[0]*6,vz+v[1]*6);
    S.x=N[0];S.z=N[1];{const w=Math.atan2(I.x-N[0],I.z-N[1]);S.yaw=offen(N[0],N[1],w)>=6?w:offeneRichtung(N[0],N[1],w,8);}S.dreh=null;S.ging=false;S.h=S.hz=0;S.pitch=.1;weg=[];kamera();return I.name;},
  /* nur für Bilder: fester Blick (Viertel wie im Standbild oder {p,l,fov}), ohne Angabe wieder frei */
  get hoeheGrund(){return ST.y;},
  schau(v){fest=!v?null:typeof v==='string'?blickpunkt(v):v;kamera();},
  /* nur für Tests: Gehen ohne Zeichnen; Stelle der Kamera gegen Häuser und Dächer prüfen */
  schritte(n,dt){for(let i=0;i<n;i++)schritt(dt||.05,0);},
  lage(){const x=camera.position.x,z=camera.position.z,y=camera.position.y-ST.y,i=zi(x),j=zj(z);let inBau=false;for(const b of ST.boxen){const dx=x-b.x,dz=z-b.z;if(y<(b.h||6)&&Math.abs(dx*b.c-dz*b.s)<b.hb+.15&&Math.abs(dx*b.s+dz*b.c)<b.ht+.15){inBau=true;break;}}
    let nah=9;for(let k=0;k<8;k++)nah=Math.min(nah,weit(x,z,k*PI/4,9));
    return{x,z,y,inBau,nah,roh:roh(x,z),sicht:offen(x,z,S.yaw),frei:frei(x,z),dach:i>=0&&j>=0&&i<NB&&j<NB?HOCH[j*NB+i]:0};},
  get schmuck(){return ST.schmuck;},frei,roh,tippe,get leute(){return STADTLEUTE.stand;},
  /* nur für Tests: n Schritte ohne Zeichnen */ lauf(n,dt){for(let i=0;i<n;i++)STADTLEUTE.tick(dt||.05,camera);return STADTLEUTE.stand;},bildschirm(x,y,z){const v=new THREE.Vector3(x,ST.y+y,z).project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z];}};
return{gefecht,roster,start,schritt,kamera,api,leute:LEUTE,get an(){return an;}};
})();
/* Testseite: grober Speicher der gezeichneten Szene (Netzdaten und Bilder), für den Vergleich Besuch / Schlachtstadt */
if(OPT.standalone)window.__speicher=()=>{const G=new Set(),T=new Set(TEXS);let netz=0,bild=0;scene.traverse(o=>{if(o.geometry)G.add(o.geometry);if(o.isInstancedMesh){netz+=o.instanceMatrix.array.byteLength;}});
  const A=new Set();for(const g of G){for(const k in g.attributes)A.add(g.attributes[k].array);if(g.index)A.add(g.index.array);}for(const a of A)if(a)netz+=a.byteLength;
  for(const t of T){const i=t.image;if(i&&i.width)bild+=i.width*i.height*(i.depth||1)*(t.type===THREE.FloatType?16:4)*(t.generateMipmaps?1.33:1);}
  return{netzMB:+(netz/1048576).toFixed(1),bildMB:+(bild/1048576).toFixed(1)};};
/* Zeichenaufrufe und Dreiecke eines ganzen Bilds (alle Durchgänge, nicht nur der letzte) */
if(OPT.standalone)window.__zaehlen=()=>new Promise(res=>{const I=renderer.info;I.autoReset=false;requestAnimationFrame(()=>{I.reset();requestAnimationFrame(()=>{const r={aufrufe:I.render.calls,dreiecke:I.render.triangles};I.autoReset=true;res(r);});});});
