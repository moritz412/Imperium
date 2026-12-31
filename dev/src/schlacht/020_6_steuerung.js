/* ====================================================================================================
   6  STEUERUNG  (Zeiger: Tippen, Doppeltippen, Ziehen, zwei Finger, Maus)
   ==================================================================================================== */
let az=PI,el=GEL&&GEL.mauer&&GEL.mauer.seite===1?.2:.4,dist=95;const ziel=new THREE.Vector3(0,0,-38);
if(WA&&WA.seite===1){el=.43;dist=GROSSE?138:112;ziel.z=-12-GRV;}else if(GROSSE){dist=125;ziel.z=GRV-34;}   // Sturm als Angreifer (23.12.): Mauer, Tor und Gerät gleich im Blick
/* Startblick beim Stadtsturm: Abstand und Ziel so, dass das eigene Fußvolk über den Truppenkarten liegt und Tor samt Mauer unter der Kopfleiste bleiben. */
function sturmBlick(){
  if(ZIT&&ZIT.an)return;if(!WA||WA.seite!==1){heerBlick();return;}
  const q=WA.L.filter(q=>!q.k).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0],E=U.filter(u=>!u.side&&!u.art&&u.state!=='wartet'&&!(BU&&u.gen));if(!q||!E.length)return;
  const v=new THREE.Vector3(),bild=(x,z,y)=>v.set(x,H(x,z)+y,z).project(camera),oben=1-380/innerHeight,unten=-(1-400/innerHeight),
    hinten=()=>E.every(u=>bild(u.cx,u.cz,0).y>=unten);
  az=PI;el=.52;ziel.x=0;
  for(let d=GROSSE?138:112;d<=252;d+=7){dist=d;let a=-140,b=60;for(let i=0;i<14;i++){ziel.z=(a+b)/2;camSetzen();if(hinten())a=ziel.z;else b=ziel.z;}
    ziel.z=a;camSetzen();if(bild(q.x,q.z,13).y<=oben&&E.every(u=>Math.abs(bild(u.cx,u.cz,0).x)<.9))break;}
}
/* (31.12.: Die Obergrenze ist nötig – camSetzen klemmt dist, sonst fror das Spiel ein, wenn der Blick schon weit zurück stand.) */
/* Startblick sonst (Feld, Verteidigung): so weit zurück, dass auch die Flügel im Bild stehen (30.12.: die Reiterei stand links außerhalb) */
function heerBlick(){
  if(WA||HINT||HUNS)return;const E=U.filter(u=>!u.side&&!u.art&&u.state!=='wartet'),v=new THREE.Vector3();if(!E.length)return;
  for(const bis=Math.min(dist+48,GROSSE?380:300);dist<bis;dist+=4){camSetzen();if(E.every(u=>{v.set(u.cx,H(u.cx,u.cz),u.cz).project(camera);return Math.abs(v.x)<.94&&v.y>-(1-300/innerHeight);}))break;}
  camSetzen();
}
function camSetzen(){
  if(typeof BESUCH!=='undefined'&&BESUCH&&BESUCH.an){BESUCH.kamera();return;}
  ziel.x=Math.max(-FELD_X,Math.min(FELD_X,ziel.x));ziel.z=Math.max(-FELD_Z,Math.min(FELD_Z,ziel.z));
  el=Math.max(.06,Math.min(1.38,el));dist=Math.max(5,Math.min(GROSSE?380:300,dist));   // nah heran für Zweikämpfe (30.10.)
  ziel.y=H(ziel.x,ziel.z);
  camera.position.set(ziel.x+dist*Math.sin(az)*Math.cos(el),ziel.y+dist*Math.sin(el),ziel.z+dist*Math.cos(az)*Math.cos(el));
  const hc=HA(camera.position.x,camera.position.z)+2.2;if(camera.position.y<hc)camera.position.y=hc;   // nicht unter den Boden
  if(!LICHT_ALT){const hb=camera.position.y-ziel.y,n=hb>90?3:hb>45?2:hb>18?1:.5;if(n!==camera.near){camera.near=n;camera.updateProjectionMatrix();}}   // Nahebene mit der Kamerahöhe: feinere Tiefenstufen in der Totale (27.12.)
  camera.lookAt(ziel);camera.updateMatrixWorld();
}
const _v=new THREE.Vector3(),_g={x:0,z:0},_g0={x:0,z:0};
function bodenAn(px,py,out){   // Strahl gegen das Höhenfeld (Schrittsuche + Halbierung), keine Speicheranforderung
  _v.set(px/innerWidth*2-1,-(py/innerHeight*2-1),.5).unproject(camera).sub(camera.position).normalize();
  const ox=camera.position.x,oy=camera.position.y,oz=camera.position.z,dx=_v.x,dy=_v.y,dz=_v.z;
  let tt=0,pt=0,step=1.5,hit=false;
  for(let k=0;k<1000;k++){
    const y=oy+dy*tt;
    if(dy>0&&y>90)return false;
    if(y<H(ox+dx*tt,oz+dz*tt)){hit=true;break;}
    pt=tt;tt+=step;if(step<6)step*=1.012;if(tt>2800)return false;
  }
  if(!hit)return false;
  let lo=pt,hi=tt;
  for(let k=0;k<9;k++){const m=(lo+hi)*.5;if(oy+dy*m<H(ox+dx*m,oz+dz*m))hi=m;else lo=m;}
  out.x=ox+dx*hi;out.z=oz+dz*hi;return true;
}
function einheitBei(x,z,r,nurSeite){
  let best=null,bd=r;
  for(const u of U){if(gone(u))continue;if(nurSeite!==undefined&&u.side!==nurSeite)continue;
    const d=Math.hypot(u.cx-x,u.cz-z);if(d<bd){bd=d;best=u;}}
  return best;
}
/* Kreis um Truppen ziehen = alle darin wählen: kurz halten, bis der kleine Ring erscheint, dann ziehen. Ohne Halten schiebt der Finger immer das Feld (26.12.2026, Moritz: „fängt immer an, Kreise zu ziehen“). */
const KREIS=(()=>{const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),pl=document.createElementNS(NS,'path');svg.id='kreis';svg.appendChild(pl);cvEl().parentNode.appendChild(svg);
  function cvEl(){return $('eingabe');}
  const auf=u=>{_v.set(u.cx,H(u.cx,u.cz)+1,u.cz).project(camera);return _v.z>1?null:[(_v.x+1)/2*innerWidth,(1-_v.y)/2*innerHeight];};
  const drin=(P,x,y)=>{let n=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])n=!n;}return n;};
  const nahe=(x,y)=>U.some(u=>{if(u.side!==0||gone(u)||u.state==='flieht'||u.state==='wartet')return false;const q=auf(u);return q&&Math.hypot(q[0]-x,q[1]-y)<Math.max(34,Math.min(120,2600/dist));});
  // Summe der Richtungsänderungen (Grad) auf geglätteter Bahn
  const kruemmung=P=>{let s=0,v=null,l=P[0];for(const q of P){const dx=q[0]-l[0],dy=q[1]-l[1];if(dx*dx+dy*dy<400)continue;const w=Math.atan2(dy,dx);if(v!=null)s+=wrap(w-v);v=w;l=q;}return Math.abs(s)*180/PI;};
  const zeigen=P=>{svg.style.display='block';const F=frontPlan(P);svg.classList.toggle('front',!!F);pl.setAttribute('d',F?frontBild(F):'M'+P.map(q=>q[0].toFixed(0)+' '+q[1].toFixed(0)).join('L')+(P.length>8?'Z':''));};
  const waehlen=P=>{const L=U.filter(u=>{if(u.side!==0||gone(u)||u.state==='flieht'||u.state==='wartet')return false;const q=auf(u);return q&&(drin(P,q[0],q[1])||P.some(a=>Math.hypot(a[0]-q[0],a[1]-q[1])<16));});if(!L.length)return 0;selM.clear();for(const u of L)selM.add(u.i);sel=L[0].i;uiAuswahl();return L.length;};
  const punkt=(x,y)=>{svg.style.display='block';svg.classList.remove('front');const n=26;pl.setAttribute('d',`M${x-n} ${y}a${n} ${n} 0 1 0 ${2*n} 0a${n} ${n} 0 1 0 ${-2*n} 0Z`);};
  return{zeigen,waehlen,nahe,kruemmung,punkt,weg(){svg.style.display='none';}};
})();
const HALTEN=420;   // ms ruhig halten, dann zeichnet der Finger (Kreis oder Front); wer vorher zieht, schiebt immer das Feld
const zeiger=new Map();let gest=null;
const cv=$('eingabe');
lis(cv,'contextmenu',e=>e.preventDefault());
lis(cv,'pointerdown',e=>{
  try{cv.setPointerCapture(e.pointerId);}catch(x){}kz.on=false;if(FE_AUF)feindeKlappen(false);
  if(e.isPrimary&&zeiger.size){zeiger.clear();gest=null;KREIS.weg();}   // erster Finger liegt neu auf: vergessene Finger streichen (iOS meldet das Loslassen nicht immer)
  zeiger.set(e.pointerId,{x:e.clientX,y:e.clientY,btn:e.button});
  if(zeiger.size===1){
    gest={mode:'tipp',x0:e.clientX,y0:e.clientY,t0:e.timeStamp||performance.now(),bewegt:false,u:null,P:[[e.clientX,e.clientY]],cam:[ziel.x,ziel.z]};{const g=gest;setTimeout(()=>{if(gest===g&&g.mode==='tipp'&&!g.bewegt&&zeiger.size===1&&phase!=='aufstellung'){g.mode='kreis';KREIS.punkt(g.x0,g.y0);}},HALTEN);}
    if(e.pointerType==='mouse'&&e.button===2)gest.mode='dreh';
    else if(phase==='aufstellung'&&bodenAn(e.clientX,e.clientY,_g)){
      const u=einheitBei(_g.x,_g.z,7,0);if(u){gest.mode='ziehen';gest.u=u;gest.war=selM.size>1&&selM.has(u.i);gest.schon=selM.size===1&&sel===u.i;if(gest.war)sel=u.i;else select(u.i);gest.V=versatz_(selListe(),u);}
    }
  }else if(zeiger.size===2){KREIS.weg();
    const [a,b]=[...zeiger.values()];
    gest={mode:'zwei',bewegt:true,ang:Math.atan2(b.y-a.y,b.x-a.x),abst:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,t0:0};
  }
});
lis(cv,'pointermove',e=>{
  const p=zeiger.get(e.pointerId);if(!p||!gest)return;
  const px=p.x,py=p.y;p.x=e.clientX;p.y=e.clientY;
  if(gest.mode==='zwei'&&zeiger.size>=2){
    const [a,b]=[...zeiger.values()];
    const ang=Math.atan2(b.y-a.y,b.x-a.x),ab=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    az-=wrap(ang-gest.ang);dist*=gest.abst/Math.max(20,ab);el+=(my-gest.my)*.004;hilfeGetan(4);
    gest.ang=ang;gest.abst=ab;gest.mx=mx;gest.my=my;blickAus();camSetzen();return;
  }
  if(zeiger.size!==1)return;
  if(!gest.bewegt&&Math.hypot(e.clientX-gest.x0,e.clientY-gest.y0)>10)gest.bewegt=true;
  if(!gest.bewegt)return;
  if(gest.P&&gest.mode!=='ziehen'&&gest.mode!=='dreh'){gest.P.push([e.clientX,e.clientY]);
    if(gest.mode==='kreis'){KREIS.zeigen(gest.P);return;}}
  if(gest.mode==='ziehen'){
    if(bodenAn(e.clientX,e.clientY,_g)){verbandStellen(gest.V,_g.x,_g.z);ordnungZu();hilfeGetan(2);}
  }else if(gest.mode==='dreh'){
    az-=(e.clientX-px)*.006;el+=(e.clientY-py)*.004;hilfeGetan(4);camSetzen();
  }else{   // Gelände schieben: Bodenpunkt bleibt unter dem Finger
    gest.mode='schieben';blickAus();
    if(bodenAn(px,py,_g0)&&bodenAn(e.clientX,e.clientY,_g)){ziel.x+=_g0.x-_g.x;ziel.z+=_g0.z-_g.z;camSetzen();}
  }
});
function zeigerEnde(e){
  const p=zeiger.get(e.pointerId);zeiger.delete(e.pointerId);if(!p||!gest)return;
  if(e.type==='pointerup'&&gest.mode==='tipp'&&!gest.bewegt&&zeiger.size===0&&performance.now()-gest.t0<600)tippen(e.clientX,e.clientY);
  if(e.type==='pointerup'&&gest.mode==='ziehen'&&!gest.bewegt&&zeiger.size===0){if(gest.war)select(gest.u.i);else if(gest.schon)select(-1);}   // noch einmal antippen wählt ab
  if(gest.mode==='kreis'&&zeiger.size===0){KREIS.weg();if(e.type==='pointerup'&&gest.P.length<4)tippen(e.clientX,e.clientY);else if(e.type==='pointerup'){const F=frontPlan(gest.P);if(F){frontBefehl(F,laufAn);hinweis(F.G.length===1?F.G[0].u.name+' stellt sich auf':'Front wird aufgestellt');gest=null;return;}const n=KREIS.waehlen(gest.P);hinweis(n?n+(n===1?' Einheit gewählt':' Einheiten gewählt'):'Keine Truppen im Kreis');}}
  if(zeiger.size===0)gest=null;else if(zeiger.size===1&&gest.mode==='zwei'){gest={mode:'schieben',bewegt:true,x0:0,y0:0,t0:0};}
}
lis(cv,'pointerup',zeigerEnde);lis(cv,'pointercancel',zeigerEnde);
for(const[z,n]of[[document,'visibilitychange'],[window,'blur']])lis(z,n,()=>{if(zeiger.size){zeiger.clear();gest=null;KREIS.weg();}});
lis(cv,'wheel',e=>{dist*=1+Math.sign(e.deltaY)*.1;camSetzen();e.preventDefault();},{passive:false});
['gesturestart','gesturechange'].forEach(t=>lis(document,t,e=>e.preventDefault()));
lis(document,'touchmove',e=>{if(!(e.target.closest&&e.target.closest('#tonkarte,#fenster,#ende,#ordn')))e.preventDefault();},{passive:false});

function setzSofort(u){   // 27.12. (Moritz): In der Aufstellung steht die Truppe sofort am neuen Platz, niemand läuft
  if(u.wehr||u.state==='wartet')return;let x=0,z=0,n=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||id==null)continue;slotPos(u,s,id);sX[id]=_tx;sZ[id]=_tz;sR[id]=u.f;sVX[id]=sVZ[id]=0;sWY[id]=0;if(WA)gangSetzen(id,null);x+=_tx;z+=_tz;n++;}
  if(n){u.mx=x/n;u.mz=z/n;}u.stX=u.cx;u.stZ=u.cz;u.startX=u.cx;u.startZ=u.cz;u.hoehe=H(u.cx,u.cz);}
function vorStellen(u,q,k){   // vor der Schlacht: Einheit mit Rammbock, Leitern oder Geschütz gleich vor ihren Abschnitt setzen; mit „Beginnen“ geht sie los
  if(BU&&q.wehr?!(u.art&&q.br&&!q.br.offen&&q.ring===BU.front):BU&&!BU.darf(u,q))return false;
  if(BU&&u.art&&q.stelle)return false;
  const fuellt=!!(q.graben&&!q.graben.voll);
  if(q.offen||q.bas||q.k&&(u.def.reit||u.ele)&&!u.art||q.k&&!u.art&&!u.fern&&!WA.lad&&!fuellt)return false;
  if(!u.art&&!(u.fern&&u.mun>0)){const art=!q.k?'ram':fuellt?'fasch':'lad';if(!GER.brauch(u,art)){if(q.k){if(u.side===0)hinweis(art==='fasch'?'Reiter können den Graben nicht füllen.':'Alle Sturmleitern sind vergeben.');return false;}if(u.gr)GER.lass(u);}}
  const F=u.def.fern,d=-(u.art?Math.max(45,Math.min(95,F?F.reich*.42:60)):u.fern?Math.max(36,Math.min(44,F.reich*.45)):26),l=k?(k%2?1:-1)*((k+1)>>1)*15:0;
  if(BU){const b=BU.toB(qx(q,0,l),qz(q,0,l)),w=BU.toW(Math.max(b[0]+22,SW.linie(b[1])+5+u.rz),b[1]);platziere(u,w[0],w[1]);}else platziere(u,qx(q,d,l),qz(q,d,l));u.f=Math.atan2(q.x-u.cx,qz(q,0)-u.cz);u.vorQ=q;setzSofort(u);return true;}   // an der Burg nie in den Beschuss
const versatz_=(L,u)=>(L.includes(u)?L:[u]).map(v=>({u:v,x:v.cx-u.cx,z:v.cz-u.cz}));
function verbandStellen(V,x,z){   // gewählte Einheiten gemeinsam setzen, die Abstände bleiben auch am Rand
  let x0=0,x1=0,z0=0,z1=0;for(const q of V){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}
  if(V.length>1){x=Math.max(-FELD_X+8-x0,Math.min(FELD_X-8-x1,x));z=Math.max(-FELD_Z+8-z0,Math.min(-20-z1,z));}
  for(const q of V)platziere(q.u,x+q.x,z+q.z);}
function platziere(u,x,z){platziere_(u,x,z);u.vorQ=null;setzSofort(u);}
function platziere_(u,x,z){   // Aufstellung
  u.cx=Math.max(-FELD_X+8,Math.min(FELD_X-8,x));u.cz=Math.max(-FELD_Z+8,Math.min(-20,z));
  if(BU){BU.platziere(u,x,z);return;}
  if(RI&&WA.seite===1){let X=Math.max(-FELD_X+8,Math.min(FELD_X-8,x)),Z=Math.max(-FELD_Z+8,Math.min(FELD_Z-8,z));if(wandD(Z,X)>-26){RI.pos(_wgs,-26);X=_wgx;Z=Math.max(-FELD_Z+8,Math.min(FELD_Z-8,_wgz));}u.cx=X;u.cz=Z;u.f=Math.atan2(RI.cx-X,RI.cz-Z);}   // Belagerer dürfen ringsum Stellung nehmen
  if(WA&&WA.seite===0){u.wehr=null;if(RI){if(wandD(z,x)<6.5){RI.pos(_wgs,6.5);x=_wgx;z=_wgz;}if(RI.raus(x,z,.5)){x=_hx;z=_hz;}u.cx=x;u.cz=z;}else{u.cx=Math.max(-39,Math.min(39,x));u.cz=wandZ(Math.max(7,Math.min(WA.t-6,wandD(z))));}}
  if(HN){hindPush(u.cx,u.cz,4);u.cx=_hx;u.cz=_hz;}
  if(FLU){flussPush(u.cx,u.cz,5);u.cz=_hz;}
}
let RICHT=false;   // „Drehen“ (26.12.2026): der nächste Tipp setzt die Blickrichtung; sie bleibt, bis ein neuer Befehl kommt
function richten(x,z){const L=selListe();RICHT=false;if(!L.length)return;for(const u of L){if(u.wehr||gone(u)||u.state==='flieht')continue;const o=u.hasDest&&u.atkT<0?[u.destX,u.destZ]:[u.cx,u.cz],f=Math.atan2(x-o[0],z-o[1]);u.festF=f;if(phase==='aufstellung'){u.f=f;setzSofort(u);}else u.zielF=f;}hinweis(L.length>1?L.length+' Einheiten drehen sich':L[0].name+' dreht sich');uiAktualisieren();}
function zeichenBei(px,py){for(let i=0;i<U.length;i++){const b=BN[i];if(!b||!b.vis||U[i].grp==null||!b.gz.classList.contains('an'))continue;const r=b.gz.getBoundingClientRect();if(Math.hypot(px-(r.left+r.width/2),py-(r.top+r.height/2))<18)return U[i];}return null;}
function sturmAuf(q){   // gewählte Truppen im Kampf gegen Tor oder Mauerabschnitt q
  let n=0;const L=selListe();L.forEach((u,k)=>{let z=q;if(BU){if(k%2&&!u.art)z=WA.L.find(o=>o!==q&&!o.wehr&&o.ring===q.ring&&!o.offen&&!o.leiter)||q;}else if(k&&!u.art)z=RI?WA.L[((WA.L.indexOf(q)+(k%2?1:-1)*((k+1)>>1))%WA.L.length+WA.L.length)%WA.L.length]:WA.L[Math.max(0,Math.min(6,q.k+3+(k%2?1:-1)*((k+1)>>1)))];if(z.bas)z=q;if(sturmBefehl(u.i,z))n++;});
  if(n){const u=U[sel];hinweis(u.art?(q.k?'Beschuss auf die Mauer':'Beschuss auf das Tor'):q.graben&&!q.graben.voll?'Graben füllen, dann Leitern!':q.k?'Leitern an die Mauer!':u.wQ?'Am Tor ist kein Platz: Der Trupp wartet dahinter.':u.gr&&u.gr.art==='ram'?'Rammbock ans Tor!':'Tor aufbrechen!');}return true;}
function vorAuf(q){   // dasselbe in der Aufstellung
  let n=0;const L=selListe();L.forEach((u,k)=>{let z=q;if(k&&q.k&&!u.art&&!BU)z=RI?WA.L[((WA.L.indexOf(q)+(k%2?1:-1)*((k+1)>>1))%WA.L.length+WA.L.length)%WA.L.length]:WA.L[Math.max(0,Math.min(6,q.k+3+(k%2?1:-1)*((k+1)>>1)))];if(z.bas||!z.k)z=q;if(vorStellen(u,z,z===q?k:0))n++;});
  if(n){const u=U[sel];hinweis(u.art?'Die Geschütze stehen bereit.':u.fern?'Die Schützen stehen in Schussweite.':!q.k?(u.gr&&u.gr.art==='ram'?'Der Rammbock steht vor dem Tor.':'Der Trupp steht vor dem Tor.'):q.graben&&!q.graben.voll?'Graben füllen, dann Leitern.':'Die Leitern liegen bereit.');uiAktualisieren();}
  else hinweis(U[sel].def.reit?'Reiter brauchen ein offenes Tor oder eine Bresche.':'Dafür fehlen Sturmleitern. Wähle das Tor.');return n>0;}
const waehlUm=i=>select(sel===i&&selM.size===1?-1:i);   // noch einmal auf die gewählte Truppe: Auswahl auf
function ramAn(px,py){const m=WA.ramM;if(!m||!m.visible||!WA.ram||WA.nz)return false;_v.set(m.position.x,m.position.y+1.4,m.position.z);const d=_v.distanceTo(camera.position);_v.project(camera);if(_v.z>1)return false;return Math.hypot((_v.x+1)/2*innerWidth-px,(1-_v.y)/2*innerHeight-py)<Math.max(26,Math.min(70,2600/d));}
function tippen(px,py){
  if(!bodenAn(px,py,_g))return;
  if(RICHT){richten(_g.x,_g.z);return;}
    const wp=(WA||BU)&&(phase==='aufstellung'||phase==='schlacht')&&wappenBei(px,py);   // Tipp auf ein Wappen im Gedränge
    if(wp){if(wp.side===0){waehlUm(wp.i);return;}if(phase==='schlacht'&&sel>=0&&!gone(U[sel])&&U[sel].state!=='flieht'){hilfeGetan(2);VORM.weg();gruppenAngriff(wp.i);return;}}
    const mw=mannAuf(px,py);if(mw&&mw.side===0&&(phase==='aufstellung'||phase==='schlacht')){VORM.weg();waehlUm(mw.i);return;}   // Tipp auf Männer oben auf der Mauer wählt sie, schickt sie nie hinunter
  if(WA&&sel>=0&&angr()===1&&!gone(U[sel])&&wehrGeht(U[sel])){const q=wandAn(px,py);if(q&&q.k&&!einheitBei(_g.x,_g.z,5,0)&&(phase==='schlacht'||phase==='aufstellung')&&mauerAuf(q,selListe()))return;}
  if(WA&&angr()===0&&(phase==='schlacht'||phase==='aufstellung')&&ramAn(px,py)){const g=GER.L.find(g=>g.art==='ram');if(g){GER.tipp(g);return;}}   // Tipp auf den Rammbock meint den Rammbock, nicht die Mauer dahinter (Moritz 28.12.)
  if(WA&&phase==='schlacht'&&sel>=0&&angr()===0&&!gone(U[sel])){const q=wandAn(px,py);if(q&&!q.offen){const w=einheitBei(qx(q,-5),qz(q,-5),9,0);if(!(w&&!selM.has(w.i)&&w.wA!==q)&&sturmAuf(q))return;}}
  if(WA&&phase==='aufstellung'&&sel>=0&&angr()===0){const q=wandAn(px,py);if(q&&!q.bas){vorAuf(q);return;}}
  if(turmTipp(px,py))return;
  const zg=(phase==='aufstellung'||phase==='schlacht')&&zeichenBei(px,py);if(zg){gruppeWaehlen(zg.grp);return;}   // Tipp auf das Gruppenzeichen an der Standarte: ganze Gruppe
  const u=einheitBei(_g.x,_g.z,7);
  if(phase==='aufstellung'){
    if(fwTipp(_g.x,_g.z))return;
    if(u&&u.side===0)select(u.i);
    else if(sel>=0&&!u){ordnungZu();verbandStellen(versatz_(selListe(),U[sel]),_g.x,_g.z);hilfeGetan(2);}
    else if(GER&&!u)GER.frei=null;
    return;
  }
  if(phase!=='schlacht')return;
  if(u&&u.side===0){waehlUm(u.i);return;}
  if(GER&&sel<0)GER.frei=null;
  if(sel<0||U[sel].state==='flieht'||gone(U[sel]))return;
  if(u&&u.side===1){if(selListe().some(v=>v.wehr&&!(v.fern&&v.mun>0))&&!VORM.gleich(px,py,_g)){VORM.setz(px,py,_g);return;}hilfeGetan(2);VORM.weg();gruppenAngriff(u.i);return;}
  /* Marsch erst beim zweiten Tipp an derselben Stelle (28.12., Moritz): Ein verrutschter Finger holt niemanden mehr von der Mauer oder aus der Reihe */
  if(!VORM.gleich(px,py,_g)){VORM.setz(px,py,_g);return;}
  hilfeGetan(2);const zi=VORM.ort();VORM.weg();gruppenBefehl(zi[0],zi[1],laufAn);
}
function select(i,add){   // add (langer Druck auf eine zweite Karte): zur Auswahl hinzufügen / entfernen
  if(i>=0&&U[i]&&U[i].state==='wartet')return;
  if(add&&i>=0&&sel>=0){if(selM.has(i)){selM.delete(i);if(sel===i)sel=selM.size?[...selM][0]:-1;}else{selM.add(i);sel=i;}}
  else{selM.clear();if(i>=0)selM.add(i);sel=i;}   // Tipp auf Karte oder Truppe: immer nur sie; die ganze Gruppe über ihr Zeichen (Moritz 28.12.: „es sollte beides gehen“)
  if(i>=0)hilfeGetan(1);
  if(GER)GER.nachWahl(i);
  uiAuswahl();
}
/* Front aufziehen (25.12.): Einheiten wählen, kurz halten und eine gerade Linie ziehen. Breite, Tiefe und Blickrichtung folgen der Linie; ein Bogen wählt wie bisher aus. */
function setBreite(u,w){if(u.art||u.ele||u.wagen||u.fa||u.wehr)return;if(!u.br0){u.br0=u.br;u.tf0=u.tief;u.rx0=u.rx;u.rz0=u.rz;}
  const n=Math.max(4,u.strength||u.np),b=Math.max(4,Math.min(Math.ceil(n/2),Math.round(w/u.abx)));if(b===u.br)return;u.br=b;u.tief=Math.ceil(u.np/b);u.rx=u.rx0+(b-u.br0)*u.abx/2;u.rz=Math.max(u.reit?3.2:2.2,u.rz0+(u.tief-u.tf0)*u.abz/2);}
function frontPlan(P){   // Bildschirmbahn -> Plätze je Einheit oder null
  const L=selListe().filter(u=>u.side===0&&!gone(u)&&u.state!=='flieht'&&u.state!=='wartet');if(!L.length||P.length<5)return null;
  const a=P[0],b=P[P.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<60)return null;let ab=0,len=0;P.forEach((q,i)=>{ab=Math.max(ab,Math.abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/l);if(i)len+=Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]);});if(ab>Math.max(16,l*.11)||len>l*1.35)return null;
  if(!bodenAn(a[0],a[1],_g0)||!bodenAn(b[0],b[1],_g))return null;const ax=_g0.x,az_=_g0.z,W=Math.hypot(_g.x-ax,_g.z-az_);if(W<8)return null;const ux=(_g.x-ax)/W,uz=(_g.z-az_)/W;
  let ex=0,ez=0,n=0;for(const v of U)if(v.side===1&&!gone(v)&&v.state!=='wartet'&&!v.vers){ex+=v.cx;ez+=v.cz;n++;}ex=n?ex/n:0;ez=n?ez/n:FELD_Z;const mx=ax+ux*W/2,mz=az_+uz*W/2;let nx=-uz,nz=ux;if(nx*(ex-mx)+nz*(ez-mz)<0){nx=-nx;nz=-nz;}
  L.sort((p,q)=>(p.cx*ux+p.cz*uz)-(q.cx*ux+q.cz*uz));const fest=L.filter(u=>u.art||u.ele||u.wagen||u.fa),fb=fest.reduce((s,u)=>s+u.rx*2+2,0),rest=Math.max(6,(W-fb)/Math.max(1,L.length-fest.length));let t=0;const G=L.map(u=>{const w=fest.includes(u)?u.rx*2+2:rest,o=t+w/2;t+=w;return{u,w:w-1.4,x:ax+ux*o,z:az_+uz*o};});
  return{G,f:Math.atan2(nx,nz),ux,uz,nx,nz};}
function frontBild(F){const pt=(x,z)=>{_v.set(x,H(x,z)+.3,z).project(camera);return((_v.x+1)/2*innerWidth).toFixed(0)+' '+((1-_v.y)/2*innerHeight).toFixed(0);};let d='';
  for(const g of F.G){const n=Math.max(4,g.u.strength||g.u.np),br=g.u.art||g.u.ele||g.u.wagen?0:Math.max(4,Math.min(Math.ceil(n/2),Math.round(g.w/g.u.abx))),b=br?((br-1)*g.u.abx+1)/2:g.u.rx,t=br?Math.max(1.2,(Math.ceil(n/br)-1)*g.u.abz/2+.8):g.u.rz,e=(i,j)=>pt(g.x+F.ux*b*i+F.nx*t*j,g.z+F.uz*b*i+F.nz*t*j);d+='M'+e(-1,-1)+'L'+e(1,-1)+'L'+e(1,1)+'L'+e(.16,1)+'L'+e(0,1+2.2/t)+'L'+e(-.16,1)+'L'+e(-1,1)+'Z';}return d;}
function frontBefehl(F,laufen){for(const g of F.G){const u=g.u;setBreite(u,g.w);if(phase==='aufstellung'){platziere(u,g.x,g.z);u.f=F.f;setzSofort(u);}else{befehl(u.i,g.x,g.z,laufen);u.zielF=u.festF=F.f;}}ereignis('horn',F.G[0].u.cx,F.G[0].u.cz);}
function gruppenBefehl(x,z,laufen){   // mehrere gewählte Einheiten: nebeneinander an das Ziel
  const L=selListe();if(!L.length)return;
  if(L.length===1){befehl(L[0].i,x,z,laufen);return;}
  if(imVerband(L)){marschOrdnung(L,x,z,laufen);return;}
  let cx=0,cz=0;for(const u of L){cx+=u.cx;cz+=u.cz;}cx/=L.length;cz/=L.length;
  let dx=x-cx,dz=z-cz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const px=-dz,pz=dx,W=L.reduce((s,u)=>s+frontMass(u),0);let t=-W/2;
  L.sort((p,q)=>((p.cx-cx)*px+(p.cz-cz)*pz)-((q.cx-cx)*px+(q.cz-cz)*pz));
  L.forEach((u,k)=>{const w=frontMass(u),o=t+w/2;t+=w;befehl(u.i,x+px*o,z+pz*o,laufen);if(l>20)u.zielF=Math.atan2(dx,dz);});   // Trupp an Trupp (29.12., vorher fest 16 m: Lücken)
}
/* ---- Front schließen (30.12., Moritz: „dass sie quasi Seite an Seite stehen … keine offene Flanke“): Fußvolk Schulter an Schulter in einer Linie zum Feind, Reiter außen, Schützen und Geschütze dahinter.
   Die Truppen werden zugleich eine Gruppe und halten beim Marschieren die Linie. Wer einen Nachbarn dicht an der Seite hat, ist dort nicht aus der Flanke zu fassen (gedeckt() in 015). ---- */
const frontMass=u=>(u.art||u.ele||u.wagen?u.rx*2:(u.br-1)*u.abx*u.fk+1)+1;
const frontMoeglich=()=>!WA&&selListe().filter(u=>grFrei(u)&&u.state!=='wartet').length>1;
function frontSchliessen(){
  const L=selListe().filter(u=>grFrei(u)&&u.state!=='wartet'&&!u.engaged);if(L.length<2||WA){if(phase==='schlacht')hinweis('Wer kämpft, kann sich nicht einreihen.');return false;}
  let cx=0,cz=0,ex=0,ez=0,n=0;const hint=u=>u.art||u.fern&&u.mun>0&&!u.reit,V0=L.filter(u=>!hint(u)),K=V0.length?V0:L,B=L.filter(u=>!K.includes(u));
  for(const u of K){cx+=u.cx;cz+=u.cz;}cx/=K.length;cz/=K.length;
  const F=U.filter(v=>v.side===1&&!gone(v)&&v.state!=='flieht'&&!v.vers).sort((a,b)=>Math.hypot(a.cx-cx,a.cz-cz)-Math.hypot(b.cx-cx,b.cz-cz)).slice(0,5);for(const v of F){ex+=v.cx;ez+=v.cz;n++;}
  const f=phase==='aufstellung'||!n?0:Math.atan2(ex/n-cx,ez/n-cz),nx=Math.sin(f),nz=Math.cos(f),px=nz,pz=-nx,quer=u=>u.cx*px+u.cz*pz;
  const R=K.filter(u=>u.reit||u.ele).sort((a,b)=>quer(a)-quer(b)),M=K.filter(u=>!R.includes(u)).sort((a,b)=>quer(a)-quer(b)),mitte=cx*px+cz*pz,li=R.filter((u,k)=>M.length?quer(u)<mitte:k<R.length/2),V=M.length?li.concat(M,R.filter(u=>!li.includes(u))):R;
  const reihe=(A,ab)=>{const W=A.reduce((s,u)=>s+frontMass(u),0);let t=-W/2;const lim=FELD_X-6-W/2,mx=Math.max(-Math.max(0,lim),Math.min(Math.max(0,lim),cx-nx*ab)),mz=cz-nz*ab;   // passt die Linie nicht mehr aufs Feld, rückt sie zur Mitte
    for(const u of A){const w=frontMass(u),o=t+w/2;t+=w;const x=(Math.abs(nz)>.7?mx:cx-nx*ab)+px*o,z=mz+pz*o;if(phase==='aufstellung'){platziere(u,x,z);u.f=f;setzSofort(u);}else{befehl(u.i,x,z,laufAn);u.zielF=u.festF=f;}}};
  reihe(V,0);if(B.length)reihe(B.sort((a,b)=>quer(a)-quer(b)),Math.max(...V.map(u=>u.rz))+Math.max(...B.map(u=>u.rz))+3);
  if(!imVerband(L)||new Set(L.map(u=>u.grp)).size>1)gruppeBilden();hinweis('Die Front ist geschlossen: Seite an Seite, keine offene Flanke in der Mitte.');ereignis('horn',cx,cz);return true;}

/* ---- Gruppen (28.12., Moritz: „Ich kann keine Truppen gruppieren“): höchstens vier feste Gruppen (u.grp 0–3) der Spielerseite. Ein Tipp auf das Zeichen I bis IV wählt die Gruppe, ein Tipp auf Karte oder Truppe die einzelne Einheit.
   Marsch in Ordnung: Die Abstände bleiben, alle gehen im Schritt der Langsamsten (Geschütze folgen für sich, Fliehende zählen nicht). Nichts davon handelt ohne Befehl. ---- */
const GR_N=4;
const grFrei=u=>u.side===0&&!gone(u)&&u.state!=='flieht';
const mitglieder=g=>U.filter(u=>u.grp===g&&grFrei(u));
function gruppeWaehlen(g,i){if(GER)GER.frei=null;const M=g==null?[]:mitglieder(g);if(M.length<2){select(i);return;}selM.clear();for(const u of M)selM.add(u.i);sel=M.some(u=>u.i===i)?i:M[0].i;hilfeGetan(1);uiAuswahl();}
function gruppeKnopf(){   // 'bilden' | 'loesen' | null
  const L=selListe().filter(grFrei);if(L.length<2)return null;const g=L[0].grp;
  if(g!=null&&L.every(u=>u.grp===g)&&mitglieder(g).length===L.length)return'loesen';
  for(let k=0;k<GR_N;k++)if(mitglieder(k).filter(u=>!selM.has(u.i)).length<2)return'bilden';
  return null;}
function gruppenRest(){for(let k=0;k<GR_N;k++){const M=mitglieder(k);if(M.length===1)M[0].grp=null;}}
function gruppeBilden(){
  const L=selListe().filter(grFrei);if(L.length<2)return false;
  let g=-1;for(let k=0;k<GR_N&&g<0;k++)if(mitglieder(k).filter(u=>!selM.has(u.i)).length<2)g=k;if(g<0)return false;
  for(const u of U)if(u.side===0&&u.grp===g)u.grp=null;for(const u of L){u.grp=g;u.gm=null;}gruppenRest();hinweis(L.length+' Einheiten bilden die Gruppe '+['I','II','III','IV'][g]);return true;}
function gruppeLoesen(){const L=selListe();for(const u of L){u.grp=null;u.gm=null;}gruppenRest();hinweis('Gruppe aufgelöst');}
const imVerband=L=>L.some(u=>u.grp!=null&&L.some(v=>v!==u&&v.grp===u.grp));
function marschOrdnung(L,x,z,laufen){
  const fuss=L.filter(u=>!u.art),M=fuss.length?fuss:L;
  let mx=0,mz=0,fs=0,fc=0;for(const u of M){mx+=u.cx;mz+=u.cz;fs+=Math.sin(u.f);fc+=Math.cos(u.f);}mx/=M.length;mz/=M.length;
  const f0=Math.atan2(fs,fc),h=Math.atan2(x-mx,z-mz),d=wrap(h-f0),rot=Math.hypot(x-mx,z-mz)>25&&Math.abs(d)<1.75?d:0,c=Math.cos(rot),s=Math.sin(rot);   // die Front schwenkt in die Marschrichtung; zurück oder ein kurzes Stück: ohne Schwenk
  const tempo=Math.min(...M.map(u=>(laufen&&!u.faNoRun?u.def.run:u.def.walk)*u.faV)),gm={L:M,v:tempo};
  for(const u of L){const ox=u.cx-mx,oz=u.cz-mz;if(!befehl(u.i,x+ox*c+oz*s,z-ox*s+oz*c,laufen))continue;u.zielF=wrap(f0+rot);if(M.includes(u))u.gm=gm;}
}
function gruppenAngriff(t){   // Verband greift an: jede Einheit nimmt den Gegner, der ihr gegenübersteht (im Umkreis von 40 m um den angetippten); Schützen und Geschütze halten auf den angetippten
  const L=selListe(),T=U[t];for(const u of L)u.anlAus=-1;if(!imVerband(L)||!T){for(const a of L)angriff(a.i,t);return;}
  const nah=L.filter(u=>!(u.fern&&u.mun>0)&&!u.art);for(const u of L)if(!nah.includes(u))angriff(u.i,t);
  if(!nah.length)return;
  let cx=0,cz=0;for(const u of nah){cx+=u.cx;cz+=u.cz;}cx/=nah.length;cz/=nah.length;const l=Math.hypot(T.cx-cx,T.cz-cz)||1,px=-(T.cz-cz)/l,pz=(T.cx-cx)/l,quer=v=>v.cx*px+v.cz*pz;
  let Z=U.filter(v=>v.side!==0&&!gone(v)&&v.state!=='flieht'&&!v.vers&&Math.hypot(v.cx-T.cx,v.cz-T.cz)<40);if(!Z.includes(T))Z=[T];
  Z.sort((a,b)=>Math.hypot(a.cx-T.cx,a.cz-T.cz)-Math.hypot(b.cx-T.cx,b.cz-T.cz));Z=Z.slice(0,nah.length).sort((a,b)=>quer(a)-quer(b));
  nah.sort((a,b)=>quer(a)-quer(b)).forEach((u,k)=>{const z=Z[Math.floor(k*Z.length/nah.length)].i;angriff(u.i,z);if(nah.length<=Z.length*3)u.anlAus=z;});   // die geschlossene Front bleibt beisammen, niemand schert zur Flanke aus
}

/* ---- Sturm (22.12.): Befehle gegen Tor und Mauer, Schaden, Steine von der Mauer, Führung beider Seiten ---- */
const angr=()=>1-WA.seite;
const sWY=new Float32Array(N);   // Höhe auf der Mauer je Figur
function wehrFrei(q,u){return q.k&&(!BU||BU.aufWehr(q,u))&&!q.bas&&!q.offen&&!U.some(v=>v!==u&&!gone(v)&&(v.wehr===q||v.wehrZ===q));}
function wehrGeht(u){return u.side===WA.seite&&(u.fern||!KIS[u.side]&&!u.gen)&&!u.def.reit&&!u.art&&!u.ele;}
function wehrAuf(u,q,sofort){u.wehr=q;u.wehrZ=null;u.hasDest=false;u.atkT=-1;u.cx=qx(q,.55);u.cz=qz(q,.55);u.f=qf(q);if(sofort)for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0)continue;slotPos(u,s,id);sX[id]=_tx;sZ[id]=_tz;sR[id]=u.f;sWY[id]=BU?q.oben-H(_tx,_tz):WA.h;gangSetzen(id,q);}}
function wehrAb(u){if(!u.wehr)return;const q=u.wehr;u.wehr=null;u.cx=qx(q,WA.b+3);u.cz=qz(q,WA.b+3);}
function wehrBefehl(i,q){const u=U[i];if(!u||gone(u)||u.state==='flieht'||!wehrGeht(u))return false;if(!wehrFrei(q,u)){if(u.side===0&&!KIS[0])hinweis(q.k?(q.offen?'Dieser Abschnitt ist zerstört.':'Dort steht schon jemand.'):'Über dem Tor ist kein Platz.');return false;}
  if(u.wehr===q)return true;if(ENGE_AN&&u.wehr&&gangOben(u.wehr,q)){u.wehr=q;u.wehrZ=null;u.atkT=-1;u.fBef=-1;return true;}   // Nachbarabschnitt: oben entlang
  befehl(i,qx(q,WA.b+5),qz(q,WA.b+5),true);u.wehrZ=q;return true;}
function sturmBefehl(i,q){   // Einheit gegen Abschnitt q: Geschütze beschießen, Fußvolk rammt das Tor oder legt Leitern an
  const u=U[i];if(!u||gone(u)||u.state==='flieht'||u.side!==angr()||q.offen||q.bas)return false;
  if(u.art){if(BU&&(q.stelle||q.wehr&&(!q.br||q.br.offen||q.ring!==BU.front))){if(u.side===0&&!KIS[0])hinweis(q.stelle?'Geschütze brechen Tore und Mauerstücke, nicht diese Stelle.':'Dort lässt sich keine Bresche schlagen.');return false;}u.wQ=false;u.wA=null;u.wZ=q;u.fBef=-1;u.atkT=-1;u.hasDest=false;
    const F=u.def.fern,d=Math.hypot(q.x-u.cx,qz(q,-2)-u.cz);if(F&&d>F.reich*.92){const k=F.reich*.8/d;u.destX=q.x+(u.cx-q.x)*k;u.destZ=qz(q,-2)+(u.cz-qz(q,-2))*k;u.hasDest=true;u.run=false;}return true;}
  if(fpTor(u,q))return true;
  if(BU&&q.wehr){if(u.side===0&&!KIS[0])hinweis('Nur Geschütze schlagen Breschen in die Mauer.');return false;}
  if(BU&&!BU.darf(u,q))return false;
  const fuellt=!!(q.graben&&!q.graben.voll);
  if(u.fern&&u.mun>0&&q.k&&!q.leiter){   // 27.12.: Schützen beschießen die Mauer, sie holen keine Leitern. Steht dort niemand, gehen sie in Schussweite und warten
    let T=null,td=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.sn<=0||!v.wehr)continue;const d=Math.hypot(v.cx-q.x,v.cz-qz(q,0));if(d<td){td=d;T=v;}}
    if(T&&td<34){angriff(i,T.i);return true;}
    const d=-Math.max(12,Math.min(34,u.def.fern.reich*.45)),[px,pz]=schussPlatz(u,q,d);befehl(i,px,pz,false);u.zielF=u.festF=Math.atan2(q.x-px,qz(q,0)-pz);return true;}
  if(q.k&&(u.def.reit||u.ele)){if(u.side===0&&!KIS[0])hinweis('Reiter kommen nicht über Leitern. Sie brauchen das Tor oder eine Bresche.');return false;}
  if(q.k&&!WA.lad&&!fuellt){if(u.side===0&&!KIS[0])hinweis('Keine Sturmleitern: Belagere die Stadt eine Runde oder ramme das Tor.');return false;}
  if(BU&&q.leiter){befehl(i,qx(q,q.hb+q.lauf+4),qz(q,q.hb+q.lauf+4),true);return true;}
  if(q.k&&q.leiter){befehl(i,qx(q,WA.b+(RI?5:9)),qz(q,WA.b+(RI?5:9)),true);return true;}
  u.wQ=false;
  if(q.k){const turm=!BU&&WA.tow&&!WA.towQ&&(u.gr&&u.gr.art==='tow'||GER.L.some(g=>g.art==='tow'&&!g.u));   // der erste Trupp gegen die Mauer schiebt den Belagerungsturm
    if(!GER.brauch(u,turm?'tow':fuellt?'fasch':'lad')){if(u.side===0&&!KIS[0])hinweis(fuellt?'Dieser Trupp kann den Graben nicht füllen.':'Alle Sturmleitern sind vergeben.');return false;}}
  else if(!GER.brauch(u,'ram')&&u.gr)GER.lass(u);
  u.wA=q;u.wT=0;u.atkT=-1;u.fBef=-1;u.loesen=false;if(BU&&!q.k)GER.anstellen(u,q);GER.ziel(u);return true;}
function wandSchaden(q,n){if(q.offen)return;q.hp-=n;if(q.hp<=0){wandOffen(q);mauerLochWeg(q.x);if(!(SBR&&q.k))erde(qx(q,-2),H(q.x,qz(q,0))+2,qz(q,-2),26,1.5);staub(qx(q,-3),qz(q,-3),16,3.4,.75);staub(qx(q,2),qz(q,2),12,3,.6);ereignis(q.k?'mauer_sturz':'tor_bruch',q.x,qz(q,0));
  for(const v of U)if(!gone(v)&&v.state!=='flieht')v.morale=Math.min(v.def.mor,v.morale+(v.side===angr()?6:-5));
  hinweis(q.k?'Die Mauer ist gebrochen!':'Das Tor ist offen!');
  for(const v of U)if(v.wehr===q){for(let s=0;s<PRO;s++){const id=v.occ[s];if(id>=0&&sSt[id]<=S_KAMPF&&Math.random()<.35)sterbeDir(id,0,WA.s,U.find(w=>w.side===angr())||v,1);}wehrAb(v);}for(let i=0;i<NA;i++)if(sSt[i]>=S_STIRBT&&(RI?Math.hypot(sX[i]-q.x,sZ[i]-q.z):Math.abs(sX[i]-q.x))<8.5&&sWY[i]>0)sWY[i]=0;}}
function sturmTick(dt){
  if(BU){BU.sturmTick(dt);return;}
  const ab=U.filter(v=>v.side===WA.seite&&!gone(v)&&v.state!=='flieht'&&!v.def.reit&&v.sn>0&&(v.wehr||wandInnen(v.cz,v.cx))&&wandD(v.cz,v.cx)<18);
  GER.tick(dt);if(SZ)SZ.tick();
  festungTick(dt/ZK,ab.length?ab:U.filter(v=>v.side===WA.seite&&!gone(v)&&v.state!=='flieht'&&wandInnen(v.cz,v.cx)));
  for(const u of U){if(u.side!==angr())continue;if(gone(u)||u.state==='flieht'){u.wA=null;if(WA.towU===u)WA.towU=null;continue;}
    if(u.wZ&&(u.wZ.offen||u.mun<=0))u.wZ=null;
    const d=wandD(u.cz,u.cx);
    if(d<0&&d>-11&&!u.engaged&&(u.wA||wandBei(u.cx,2,false,u.cz))){const v=ab.find(v=>v.wehr&&(RI?Math.hypot(v.cx-u.cx,v.cz-u.cz)<24:Math.abs(v.cx-u.cx)<20));if(v){u.stT=(u.stT||0)-dt;if(u.stT<=0&&WA.towU!==u){u.stT=(1.2+Math.random()*1.0)*(WA.fest.wall==='wehrgang'?.6:1);   // Steine und Speere von der Mauer
      const q0r=u.wA&&!u.wA.k&&u.gr&&u.gr.art==='ram';for(let t=0;t<6;t++){const id=u.occ[(Math.random()*u.np)|0];if(id<0||sSt[id]>S_KAMPF)continue;if(u.fa==='schildkroete'&&Math.random()<.7||q0r&&Math.random()<.5)break;sHP[id]-=.9;spritzer(sX[id],sZ[id],0,-WA.s,3);ereignis('treffer_fern',sX[id],sZ[id]);u.morale-=.35;if(sHP[id]<=0)sterbeDir(id,0,WA.s,v,1);break;}}}}
    const q=u.wA;if(!q)continue;
    if(q.offen||q.leiter){u.wA=null;if(!u.engaged&&(u.side===1||KIS[0]||!u.hasDest))befehl(u.i,qx(q,WA.b+(RI?6:10)),qz(q,WA.b+(RI?6:10)),!q.leiter);continue;}
    const tw=WA.towU===u;if(u.engaged||Math.abs(dS(wandS(u.cx,u.cz),qs(q)))>5||d<(tw?-13:-9))continue;
    if(q.k&&!(u.gr&&u.gr.art===(tw?'tow':'lad')&&!u.gr.holt)){if(!u.gr&&!GER.brauch(u,'lad'))u.wA=null;else GER.ziel(u);continue;}
    const ram=GER.ramAm(q);
    const n=u.strength/Math.max(1,u.np);u.wT+=dt;
    if(!q.k){wandSchaden(q,(u.ele?6.5:WA.nz?3.4:ram?4.4:1.7)*(WA.fest.graben==='wasser'?.75:1)*n*(1+(u.anfT>0?.2:0))*dt);if(Math.random()<dt*(ram||u.ele?.8:2)){ereignis(ram||u.ele?'ramme':'schild',qx(q,-2),qz(q,-2));staub(qx(q,-2.4),qz(q,-2.4),2,.8,.35);}}
    else if(tw){if(u.wT>8){wandLeiter(q,true);hinweis(u.side===0?'Der Belagerungsturm steht an der Mauer!':'Der Feind hat einen Belagerungsturm an der Mauer!');}}
    else{const ob=ab.some(v=>Math.hypot(v.cx-q.x,v.cz-qz(q,0))<(RI?14:14)&&wandD(v.cz,v.cx)<9);   // v420: Aufrichten dauert, und wer oben steht, stößt die Leitern wieder um
      if(ob&&u.wT>12*ZK&&Math.random()<dt*.028/ZK){u.wT=6;u.morale-=2.5;for(let k=0;k<3;k++){const id=u.occ[(Math.random()*Math.min(u.np,u.br*2))|0];if(id>=0&&sSt[id]<=S_KAMPF){sHP[id]-=1.6;if(sHP[id]<=0)sterbeDir(id,0,WA.s,ab[0],1);}}staub(qx(q,-4),qz(q,-4),8,1.8,.5);ereignis('leiter',qx(q,-3),qz(q,-3));hinweis(u.side===0?'Sie stoßen die Leitern um!':'Eure Männer stoßen die Leitern um!');}
      else if(u.wT>(WA.fest.wall==='hoch'?48:36)){wandLeiter(q);if(u.gr){u.gr.weg=true;u.gr.u=null;u.gr=null;}hinweis(u.side===0?'Die Leitern stehen!':'Der Feind legt Leitern an!');}}
    if(Math.random()<dt*7){const id=u.occ[(Math.random()*Math.min(u.np,u.br))|0];if(id>=0&&sSt[id]===S_FORM&&sAct[id]===A_NIX&&!q.k&&!u.ele){const t=setClip(id,C.schlag_a,sJit[id],true);sAct[id]=A_REAKT;sActT[id]=t;sFace[id]=-1;sKX[id]=sKZ[id]=0;}}}
}
function sturmKI(u){   // Führung im Sturm; true = Einheit ist versorgt, false = gewöhnliches Verhalten
  if(BU)return BU.ki(u);
  const innen=wandInnen(u.cz,u.cx);
  if(stillT>(u.side===angr()?40:75)&&WA.o.length&&!u.art&&!u.engaged&&!(u.def.reit&&!WA.o.some(o=>o.art!=='leiter'))){   // Stillstand (24.12.): niemand kämpft oder schießt mehr, obwohl ein Weg offen ist → auf den nächsten Gegner
    let e=null,ed=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.sn<=0)continue;const q=Math.hypot(v.mx-u.cx,v.mz-u.cz)+(wandInnen(v.cz,v.cx)===innen?0:25);if(q<ed){ed=q;e=v;}}if(e){u.wA=null;auftrag(u,e.i,true);return true;}}
  if(u.side===angr()){
    if(innen)return false;const frei=WA.o.some(o=>o.art!=='leiter'),auf=WA.o.length>0;
    if(u.art){if(!u.wZ&&u.mun>0&&(!frei||u.sperrT>15))sturmBefehl(u.i,WA.L.filter(q=>!q.bas).reduce((b,q)=>q.hp/q.max+Math.hypot(q.x-u.cx,qz(q,0)-u.cz)*.004<b.hp/b.max+Math.hypot(b.x-u.cx,qz(b,0)-u.cz)*.004?q:b,torL()));return!!u.wZ||frei;}
    if(u.fern&&u.mun>0&&!u.bajo&&auf&&u.fern.typ==='kugel'&&(u.sperrT>12&&schlachtZ>NZ_BAJO||stillT>25)){u.bajo=true;u.hasDest=false;}   // 28.12.: Mauern und Häuser sperren die Sicht, ein Weg ist offen – die Musketiere gehen mit dem Bajonett hinein
    if(u.fern&&u.mun>0&&!u.bajo){if(wandD(u.cz,u.cx)<-(u.fern.reich*.5+4)&&!u.hasDest){const d_=-Math.max(9,Math.min(34,u.fern.reich*.45));if(RI){RI.pos(_wgs,d_);u.destX=_wgx;u.destZ=_wgz;}else{u.destX=Math.max(-44,Math.min(44,u.cx));u.destZ=wandZ(d_);}u.hasDest=true;u.atkT=-1;u.run=false;}return true;}
    if(u.def.reit){if(frei)return false;if(schlachtZ>170*ZK&&!U.some(v=>v.wA===torL()&&!gone(v)))return sturmBefehl(u.i,torL());if(u.wA)return true;if(!u.hasDest&&wandD(u.cz,u.cx)>-40){u.destX=u.startX;u.destZ=u.startZ;u.hasDest=true;}else if(!u.hasDest)halt(u);return true;}
    if(u.gen&&schlachtZ<120*ZK&&!frei){halt(u);return true;}
    if(u.wA){if(!u.hasDest&&(Math.abs(dS(wandS(u.cx,u.cz),qs(u.wA)))>4||wandD(u.cz,u.cx)<-8.5))sturmBefehl(u.i,u.wA);return true;}
    if(u.engaged)return false;
    if(schlachtZ<6&&U.some(v=>v.side===u.side&&v.art&&v.mun>0)&&!auf){halt(u);return true;}
    // Aufgaben verteilen: erst Tor, dann Leitern neben dem Tor; stehen schon zwei Zugänge offen, dorthin
    const bel=q=>U.filter(v=>v!==u&&v.side===u.side&&v.wA===q&&!gone(v)).length,ziele=WA.L.filter(q=>!q.bas&&!q.offen&&!q.leiter&&(q.k?WA.lad&&(RI?Math.min(...[...RI.tor].map(i=>Math.abs(dS(q.s,i*RI.seg))))<RI.seg*2.2:Math.abs(q.k)<3):true)&&!bel(q));
    if(!torL().offen&&!bel(torL())&&auf&&sturmBefehl(u.i,torL()))return true;   // das Tor bleibt wichtig: nur dort kommen Reiter durch
    if(WA.o.length<(RI?5:3)&&ziele.length&&(!frei||WA.lad&&WA.o.length<(RI?4:2))){const we=q=>(RI?Math.abs(dS(q.s,RI.keil(u)))*1.4+Math.abs(dS(wandS(u.cx,u.cz),q.s))*.15:Math.abs(q.x-u.cx))-(q.k?0:14);ziele.sort((p,q)=>we(p)-we(q));if(sturmBefehl(u.i,ziele[0]))return true;}
    if(!auf){if(!u.hasDest&&wandD(u.cz,u.cx)<-34){if(RI){RI.pos(_wgs,-26);u.destX=_wgx;u.destZ=_wgz;}else{u.destX=Math.max(-40,Math.min(40,u.cx));u.destZ=wandZ(-26);}u.hasDest=true;u.run=false;}return true;}
    return false;
  }
  // Verteidiger: hinter bedrohten Abschnitten und Öffnungen stehen, Eingedrungene angreifen
  if(u.fern&&u.mun>0)return false;if(!innen)return false;
  let e=null,ed=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.sn<=0||v.vers)continue;const dd=wandD(v.mz,v.mx);if(dd<-1.5)continue;const q=Math.hypot(v.mx-u.cx,v.mz-u.cz);if(q<ed){ed=q;e=v;}}
  if(e&&(ed<(u.def.reit?70:42)||schlachtZ>260*ZK)){auftrag(u,e.i,ed<26||u.def.reit);return true;}
  if(u.engaged)return true;if(u.def.reit||u.gen){if(u.atkT>=0)halt(u);return true;}
  const L=U.filter(v=>v.side===u.side&&!v.fern&&!v.gen&&!v.def.reit&&!v.art&&aktiv(v)),k=Math.max(0,L.indexOf(u));
  if(PK&&!PK.fertig&&L.length>=3&&k===L.length-1){if(Math.hypot(u.cx-PK.x,u.cz-PK.z)>PK.r*.7&&!u.hasDest)befehl(u.i,PK.x,PK.z-WA.s*(RI?0:6),false);return true;}
  const wert=q=>(q.offen?9:q.leiter?8:0)+U.reduce((s,v)=>s+(v.wA===q&&!gone(v)?6:v.wZ===q?2:0),0)+(q.k?0:3)+(1-q.hp/q.max)*3,Z=(RI?WA.L.filter(q=>wert(q)>=3):WA.L.slice()).sort((p,q)=>wert(q)-wert(p)||(RI?Math.abs(p.id)-Math.abs(q.id):Math.abs(p.k)-Math.abs(q.k))),q=Z[k%Math.min(Z.length,Math.max(1,Math.min(5,L.length-1)))];
  const zx=qx(q,RI?7:0),zz=RI?qz(q,7):wandZ(WA.b+(q.offen||q.leiter?10:8));if(Math.hypot(u.cx-zx,u.cz-zz)>3.5){if(!u.hasDest||Math.hypot(u.destX-zx,u.destZ-zz)>3){u.destX=zx;u.destZ=zz;u.hasDest=true;u.atkT=-1;u.run=Math.hypot(u.cx-zx,u.cz-zz)>22;}}else if(!u.hasDest)u.f+=wrap(qf(q)-u.f);
  return true;
}
function wandAn(px,py){   // Antippen der Mauer: Sehstrahl gegen die Feldseite -> Abschnitt oder null
  _v.set(px/innerWidth*2-1,-(py/innerHeight*2-1),.5).unproject(camera).sub(camera.position).normalize();
  if(BU)return BU.an();
  if(RI){let b=null;const o=camera.position;for(let t=8;t<420;t+=1.2){const x=o.x+_v.x*t,y=o.y+_v.y*t,z=o.z+_v.z*t,d=wandD(z,x),s=_wgs,h=y-H(x,z);if(h<-.4)break;if(Math.abs(d)<WA.b+.5&&h<WA.h+2.4){if(angr()===0&&_v.x*(x-RI.cx)+_v.z*(z-RI.cz)>0)break;b=wandAbschnitt(x,z);if(b.bas)b=WA.L.filter(q=>!q.bas).sort((p,q)=>Math.abs(dS(p.s,b.s))-Math.abs(dS(q.s,b.s)))[0];break;}}return b;}
  const zf=wandZ(-WA.b-.3),t=(zf-camera.position.z)/_v.z;if(!(t>0))return null;if(WA.s*_v.z<0&&angr()===0)return null;const x=camera.position.x+_v.x*t,y=camera.position.y+_v.y*t-H(x,zf);
  if(y<-.5||y>WA.h+3||Math.abs(x)>WA.xs+13)return null;return wandAbschnitt(x);}

