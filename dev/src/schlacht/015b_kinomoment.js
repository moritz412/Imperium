/* ---- Kinomomente (29.12., Moritz: „an sich gerne, natürlich auch nicht übertrieben“): zwei bis drei Sekunden in leichter Zeitlupe,
   höchstens drei je Schlacht, mindestens 60 s Abstand, ein Tipp bricht ab, abschaltbar (OPT.regie===false).
   Die Kampfregeln MELDEN nur (augenblick); hier wird gewählt, die Kamera geprüft und gezeigt. Nichts hier ändert Regeln, verbraucht keinen
   Zufall der Schlacht und ruft ereignis() nicht auf: gleiche Saat, gleicher Ausgang. Findet sich keine gute Einstellung, gibt es keinen Moment. */
const AUG={nur:'',n:0,max:3,abstand:60,uhr:0,letzt:-1e9,q:[],log:[],nein:[],stoss:false,pruefT:0};
const KINO_RANG={ende:5,feld:4,tor:3,flanke:2,heer:1.5,stoss:1};
const KINO_WART={ende:1.2,feld:.25,tor:.5,flanke:.35,heer:.3,stoss:.3};   // so lange sammelt sich das Bild (Reiter nachrücken, Splitter, Jubel)
function kinoNeu(){Object.assign(AUG,{n:0,uhr:0,letzt:-1e9,stoss:false,pruefT:0});AUG.q.length=AUG.log.length=AUG.nein.length=0;}

/* Eingaben des Spielers: während er zieht oder zielt (und kurz danach) kein Moment */
let ZIEHT=-1e9;
for(const e of['pointerdown','pointermove','pointerup','pointercancel','wheel'])lis(window,e,v=>{if(v.type!=='pointermove'||v.buttons||v.pointerType==='touch')ZIEHT=performance.now();},{capture:true,passive:true});
const kinoBedient=()=>zeiger.size>0||performance.now()-ZIEHT<2500||$('tonkarte').classList.contains('an');
const kinoNot=()=>U.some(u=>u.side===0&&!gone(u)&&u.state!=='flieht'&&u.sn>0&&(u.engaged||u.kessel)&&u.morale<FLIEH_MORAL+10);

/* Meldungen aus den Kampfregeln */
function augenblick(typ,i,f){
  if(OPT.regie===false||phase!=='schlacht'&&typ!=='ende'||KIS[0])return false;
  if(AUG.nur&&typ!==AUG.nur)return false;const c={typ,t:AUG.uhr};
  if(typ==='flanke'){const a=U[sUnit[i]],b=U[sUnit[f]];if(!a.reit||a.ele||b.state==='flieht'||b.lebend<12||a.augT&&schlachtZ-a.augT<60)return false;
    const w=Math.abs(wrap(Math.atan2(sX[i]-sX[f],sZ[i]-sZ[f])-b.f));if(w<1.2)return false;a.augT=schlachtZ;
    const v=Math.hypot(sVX[i],sVZ[i])||1;Object.assign(c,{u:a.i,v:b.i,x:sX[f],z:sZ[f],dx:sVX[i]/v,dz:sVZ[i]/v,ruecken:w>2.3});}
  else if(typ==='tor')c.q=i;
  else if(typ==='feld'){c.u=i;c.id=f;}
  else if(typ==='heer')c.u=i;
  else if(typ==='ende')c.was=i;
  AUG.q.push(c);return true;
}

/* je Rechenschritt: Uhr, erster großer Zusammenstoß, Auswahl des bedeutendsten */
function kinoTakt(dt){
  AUG.uhr+=dt/(phase==='schlacht'?Math.max(1,tempoV):1);   // Sekunden, wie der Spieler sie erlebt
  if(REG){if(!REG.kino)AUG.letzt=AUG.uhr;if(performance.now()>REG.ende)regieAus();}
  if(OPT.regie===false){AUG.q.length=0;return;}
  if((AUG.pruefT+=dt)<.2)return;AUG.pruefT=0;
  if(!AUG.stoss&&(!AUG.nur||AUG.nur==='stoss')&&phase==='schlacht')for(const u of U)if(u.side===0&&!u.fern&&!u.art&&!gone(u)&&u.engaged&&u.kaempfend>=8){
    let v=null,d=1e9;for(const e of U)if(e.side!==u.side&&!gone(e)&&e.sn>0){const q=Math.hypot(e.mx-u.mx,e.mz-u.mz);if(q<d){d=q;v=e;}}
    if(v&&d<40){AUG.stoss=true;AUG.q.push({typ:'stoss',t:AUG.uhr,u:u.i,v:v.i});}break;}
  if(!AUG.q.length)return;
  const reif=AUG.q.filter(c=>AUG.uhr-c.t>=KINO_WART[c.typ]);if(!reif.length)return;
  reif.sort((a,b)=>KINO_RANG[b.typ]-KINO_RANG[a.typ]);const c=reif[0];
  for(const o of reif)AUG.q.splice(AUG.q.indexOf(o),1);   // nur der bedeutendste; die anderen verfallen
  const grund=kinoSperre(c.typ);
  if(grund){AUG.nein.push({typ:c.typ,grund,uhr:AUG.uhr});return;}
  kinoZeigen(c);
}
function kinoSperre(typ){
  if(REG)return'läuft';if(pausiert)return'pause';if(tempoV>2)return'schnell';if(AUG.n>=AUG.max)return'drei';
  if(AUG.uhr-AUG.letzt<AUG.abstand)return'abstand';if(typ!=='ende'&&AUG.n>=AUG.max-1)return'aufgehoben';   // der letzte gehört der Entscheidung
  if(kinoBedient())return'eingabe';if(typ!=='ende'&&kinoNot())return'not';return'';
}

/* ---- Einstellungen: je Anlass zwei bis drei. F Mittelpunkt, (dx,dz) Blickachse, s Seite ---- */
function kinoMitte(u,nurKampf){let x=0,z=0,n=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]>S_FLIEH||nurKampf&&sSt[id]!==S_KAMPF)continue;x+=sX[id];z+=sZ[id];n++;}
  return n>=4?[x/n,z/n,n]:nurKampf?kinoMitte(u,false):[u.cx,u.cz,n];}
function kinoPlan(c){
  const L=[],dazu=(name,F,dx,dz,a,quer,h,o)=>{for(const[hoch,ab]of[[0,0],[2.4,3]])for(const s of[1,-1]){const px=dz*s,pz=-dx*s,x=F[0]-dx*a+px*quer,z=F[1]-dz*a+pz*quer,w=o&&o.weg||[dx*1.2,dz*1.2];
      L.push({name:name+(s>0?'+':'-')+(hoch?' hoch':''),P:[x,h+hoch,z],W:w,B:[F[0]+(o&&o.vor||0)*dx,o&&o.bh||1.3,F[1]+(o&&o.vor||0)*dz],fov:o&&o.fov||38,rang:(o&&o.rang||0)-ab});}};
  let soll={n:14},F,dx,dz;
  const achse=(ax,az_)=>{const l=Math.hypot(ax,az_)||1;dx=ax/l;dz=az_/l;};
  if(c.typ==='stoss'){const u=U[c.u],v=U[c.v];if(gone(u)||gone(v))return null;const m=kinoMitte(u,true);F=m;achse(v.mx-u.mx,v.mz-u.mz);const r=Math.max(6,Math.min(22,(u.rx||10)*.6));
    soll={n:20,beide:[u.i,v.i]};
    dazu('linie',F,dx,dz,1.5,r+6,2.3,{rang:6,weg:[dx*.4,dz*.4],fov:36});
    dazu('hinter',F,dx,dz,11,4,3.6,{vor:3,rang:4,fov:40});
    dazu('schraeg',F,dx,dz,7,12,4.6,{rang:2});}
  else if(c.typ==='flanke'){const a=U[c.u],b=U[c.v];if(gone(a)||gone(b))return null;let x=0,z=0,n=0;
    for(let s=0;s<PRO;s++){const id=a.occ[s];if(id>=0&&sSt[id]<=S_KAMPF&&Math.hypot(sX[id]-c.x,sZ[id]-c.z)<14){x+=sX[id];z+=sZ[id];n++;}}
    if(n<6)return null;F=[(x/n+c.x)/2,(z/n+c.z)/2];achse(c.dx,c.dz);soll={n:14,beide:[a.i,b.i]};
    dazu('ritt',F,dx,dz,10,5,2.9,{vor:2,rang:6,weg:[dx*4,dz*4],fov:40});
    dazu('seite',F,dx,dz,0,12,2.6,{rang:4,weg:[dx*1.5,dz*1.5]});
    dazu('gegen',F,dx,dz,-9,7,3.2,{rang:1,weg:[-dx,-dz]});}
  else if(c.typ==='tor'){const q=c.q;if(!q||BU&&q.k)return null;
    const gx=q.x,gz=qz(q,0),ox=qx(q,-1)-qx(q,0),oz=qz(q,-1)-qz(q,0);achse(-ox,-oz);F=[gx-dx*1.5,gz-dz*1.5];soll={n:6,tor:true};
    dazu('davor',F,dx,dz,17,5,3.4,{vor:2,bh:2.6,rang:6,weg:[dx*3,dz*3],fov:40});
    dazu('schraeg',F,dx,dz,12,13,4.8,{vor:1,bh:2.4,rang:4});
    dazu('nah',F,dx,dz,11,2.5,2.4,{vor:2,bh:2.4,rang:2,weg:[dx*2,dz*2],fov:44});}
  else if(c.typ==='feld'){const u=U[c.u];if(!u||u.state==='flieht')return null;F=[sX[c.id],sZ[c.id]];achse(Math.sin(u.f),Math.cos(u.f));soll={n:10,mann:c.id,kampf:8};   // fällt er abseits des Getümmels, sieht man nur Rücken im Feld: dann lieber nichts
    dazu('seite',F,dx,dz,1,8,2.4,{bh:.9,rang:5,weg:[dx*.3,dz*.3],fov:34});
    dazu('hinten',F,dx,dz,9,3.5,3.4,{bh:.9,rang:4,fov:36});
    dazu('hoch',F,dx,dz,6,10,6,{bh:.8,rang:2,fov:34});}
  else if(c.typ==='ende'){const sd=c.was==='sieg'?0:1;let u=null;for(const v of U)if(v.side===sd&&!gone(v)&&v.state!=='flieht'&&!v.art&&(!u||v.sn>u.sn))u=v;if(!u||u.sn<20)return null;
    F=kinoMitte(u);achse(Math.sin(u.f),Math.cos(u.f));const t=Math.min(12,(u.rz||8)*.5);soll={n:18};
    dazu('jubel',F,dx,dz,-(t+8),5,2.2,{bh:1.5,rang:6,weg:[-dx*1.5,-dz*1.5]});
    dazu('schraeg',F,dx,dz,-8,13,3.8,{rang:4});
    dazu('hinter',F,dx,dz,t+10,4,3.6,{vor:6,rang:2,fov:42});}
  else if(c.typ==='heer'){const u=U[c.u];if(!u||gone(u))return null;F=kinoMitte(u);achse(-F[0],-F[1]);soll={n:14};
    dazu('hinter',F,dx,dz,15,6,4.2,{vor:8,rang:5,weg:[dx*3,dz*3]});
    dazu('vorn',F,dx,dz,-15,7,2.6,{rang:4,weg:[dx,dz]});}
  else return null;
  return{L,soll,F};
}

/* ---- Bildaufbau prüfen: Boden, Haus, Baum, Mauer, Mann im Weg? Genug Geschehen in der Mitte? ---- */
let KBAUM=null;
function kinoBaeume(x,z,r){   // Bäume und Büsche im Umkreis: [x, z, Kronenradius, Oberkante]
  const L=[];for(const sp of LODV){const g=NEARGEO[sp.t][0];if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,w=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z),h=bb.max.y;
    for(let i=0;i<sp.act;i++){const s=sp.M[i*16+5];if(!s||Math.abs(sp.X[i]-x)>r||Math.abs(sp.Z[i]-z)>r)continue;L.push([sp.X[i],sp.Z[i],w*Math.hypot(sp.M[i*16],sp.M[i*16+2])*.85,sp.Y[i]+h*s]);}}
  for(const h of HIND)if(Math.abs(h.x-x)<r&&Math.abs(h.z-z)<r)L.push([h.x,h.z,h.r,HA(h.x,h.z)+(h.r>1.2?7:2)]);
  return L;
}
function kinoFrei(px,py,pz,bx,by,bz,ziel_r){   // Sichtlinie von der Kamera zum Geschehen; die letzten Meter dürfen verdeckt sein (dort passiert es)
  const d=Math.hypot(bx-px,bz-pz),n=Math.ceil(d/.8);
  for(let k=0;k<=n;k++){const t=k/n,x=px+(bx-px)*t,y=py+(by-py)*t,z=pz+(bz-pz)*t,rest=d*(1-t);
    if(y<HA(x,z)+(k?.35:1.2))return'boden';
    if(WA){const w=wandD(z,x);if(Math.abs(w)<WA.b+1.5&&y<H(x,z)+WA.h+2&&rest>ziel_r)return'mauer';}
    for(const o of KBAUM)if(y<o[3]+.4&&(x-o[0])*(x-o[0])+(z-o[1])*(z-o[1])<(o[2]+(k?.2:1.4))**2&&(rest>2.5||!k))return'hindernis';}
  return'';
}
const _kf=new THREE.Vector3(),_kr=new THREE.Vector3(),_ko=new THREE.Vector3();
function kinoPruefe(e,soll){
  const P=e.P,B=e.B;
  if(Math.abs(P[0])>HX-4||Math.abs(P[2])>HZ-4)return{nein:'rand'};
  if(WA&&!soll.tor&&(wandD(P[2],P[0])>-8||wandD(B[2],B[0])>-8))return{nein:'stadt'};   // zwischen Häusern und an der Mauer lässt sich die Sicht nicht sicher prüfen
  const py=HA(P[0],P[2])+P[1],by=H(B[0],B[2])+B[1];
  KBAUM=kinoBaeume((P[0]+B[0])/2,(P[2]+B[2])/2,45);
  for(const k of[0,1]){const x=P[0]+e.W[0]*k,z=P[2]+e.W[1]*k,y=HA(x,z)+P[1];
    for(const q of[0,-3,3]){const g=kinoFrei(x,y,z,B[0]+(B[2]-z)*q/20,by,B[2]-(B[0]-x)*q/20,soll.tor?6:3);if(g)return{nein:g};}}
  _kf.set(B[0]-P[0],by-py,B[2]-P[2]).normalize();_kr.set(-_kf.z,0,_kf.x).normalize();_ko.crossVectors(_kr,_kf);
  const tv=Math.tan(e.fov*PI/360)*.84,th=Math.tan(e.fov*PI/360)*camera.aspect;
  let mitte=0,vorn=0,a=0,b=0,kampf=0,held=false;const nah=[];
  for(const u of U){if(gone(u)||u.side===1&&u.vers)continue;
    for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]>S_TOT)continue;const tot=sSt[id]>S_FLIEH,x=sX[id],z=sZ[id],y=H(x,z)+(tot?.3:sRt[id]?1.8:1.1);
      if(!tot&&Math.hypot(x-P[0],z-P[2])<(sRt[id]?3.2:2.2)&&P[1]<4.5)return{nein:'mann an der Kamera'};
      if(tot)continue;
      const rx=x-P[0],ry=y-py,rz=z-P[2],t=rx*_kf.x+ry*_kf.y+rz*_kf.z;if(t<.5||t>55)continue;
      const h=Math.abs(rx*_kr.x+rz*_kr.z)/(t*th),v=Math.abs(rx*_ko.x+ry*_ko.y+rz*_ko.z)/(t*tv);if(h>1||v>1)continue;
      if(t<(sRt[id]?6:4)){vorn++;continue;}
      if(h<.65&&v<.75&&t<36){mitte++;if(sSt[id]===S_KAMPF)kampf++;if(soll.beide){if(u.i===soll.beide[0])a++;else if(u.i===soll.beide[1])b++;}if(id===soll.mann)held=true;if(nah.length<140)nah.push(x,z);}}}
  if(vorn>(e.name.startsWith('hinter')?2:1))return{nein:'Rücken im Bild'};
  if(mitte<soll.n)return{nein:'leeres Feld'};
  if(soll.kampf&&kampf<soll.kampf)return{nein:'kein Gefecht im Bild'};
  if(soll.beide&&(a<4||b<4))return{nein:'nur eine Seite im Bild'};
  if(soll.mann!=null&&sSt[soll.mann]<=S_FLIEH&&!held)return{nein:'Feldherr nicht im Bild'};
  let eng=0;for(let i=0;i<nah.length;i+=2)for(let j=0;j<nah.length;j+=2)if(i!==j&&(nah[i]-nah[j])**2+(nah[i+1]-nah[j+1])**2<.14){eng++;break;}
  if(eng>nah.length/2*.3)return{nein:'Figuren ineinander'};
  const l=Math.hypot(_kf.x,_kf.z)||1,gegen=(_kf.x*SD.x+_kf.z*SD.z)/(l*(Math.hypot(SD.x,SD.z)||1));   // Gegenlicht: Blick zur Sonne hin
  return{wert:e.rang*5+Math.min(60,mitte)*.6+Math.max(0,gegen)*14-vorn*4};
}
function kinoWahl(c){
  const p=kinoPlan(c);if(!p)return{grund:'nichts zu zeigen'};
  let best=null,w=-1e9;const nein={};
  for(const e of p.L){const r=kinoPruefe(e,p.soll);if(r.nein){nein[r.nein]=(nein[r.nein]||0)+1;continue;}if(r.wert>w){w=r.wert;best=e;}}
  return best?{e:best,wert:w}:{grund:'keine gute Einstellung '+JSON.stringify(nein)};
}

/* ---- Zeigen: kurz abblenden, Schnitt, Zeitlupe mit leiser Fahrt, ein Schlag, abblenden, genau zurück ---- */
const KINO_D=2.7;
function kinoZeigen(c){
  const r=kinoWahl(c);if(!r.e){AUG.nein.push({typ:c.typ,grund:r.grund,uhr:AUG.uhr});return false;}
  const e=r.e,M={az,el,dist,x:ziel.x,z:ziel.z,near:camera.near,fov:camera.fov},P0=new THREE.Vector3(),B0=new THREE.Vector3();
  let schwarz=null,drin=false,schlag=false,alt=null,neu=null;
  const shot={d:KINO_D,z:1,fov:M.fov,
    an(){P0.copy(camera.position);B0.set(M.x,H(M.x,M.z),M.z);},
    f(t){const s=t*KINO_D;
      if(s<.2){_rp.copy(P0);_rb.copy(B0);REG.z=1;}
      else{const k=sanft((s-.2)/(KINO_D-.2)),x=e.P[0]+e.W[0]*k,z=e.P[2]+e.W[1]*k;_rp.set(x,HA(x,z)+e.P[1],z);_rb.set(e.B[0],H(e.B[0],e.B[2])+e.B[1],e.B[2]);
        REG.z=c.typ==='ende'?.6:s<KINO_D-.6?.35:.35+.65*sanft((s-(KINO_D-.6))/.6);
        if(!drin){drin=true;camera.near=.5;camera.fov=e.fov;camera.updateProjectionMatrix();}}
      if(!schlag&&s>.75){schlag=true;TON.schlag(c.typ,e.B[0],e.B[2]);}
      if(schwarz)schwarz.style.opacity=(s<.2?s/.2:s>KINO_D-.18?(s-KINO_D+.18)/.18:Math.max(0,1-(s-.2)/.25)).toFixed(2);},
    heim(){az=M.az;el=M.el;dist=M.dist;ziel.x=M.x;ziel.z=M.z;camera.near=M.near;camera.updateProjectionMatrix();}};
  const text=c.typ==='flanke'?()=>hinweis(U[c.u].name+(c.ruecken?' bricht dem Feind in den Rücken!':' schlägt in die Flanke!')):null;
  if(!regie([shot],text))return false;
  AUG.n++;AUG.letzt=AUG.uhr;AUG.log.push({typ:c.typ,uhr:AUG.uhr,shot:e.name,wert:Math.round(r.wert)});
  const b=$('regie');b.classList.add('kino');b.style.pointerEvents='';
  schwarz=b.querySelector('u');if(!schwarz){schwarz=document.createElement('u');b.appendChild(schwarz);}schwarz.style.opacity='0';
  TON.dicht(true,true);
  if(STUFE.f0&&grafikName!=='niedrig'){alt=STUFE;neu=STUFE=Object.assign({},STUFE,{f0:Math.max(STUFE.f0,34),f1:Math.max(STUFE.f1,60),fmax:Math.max(STUFE.fmax,70)});}   // die Männer im Bild in der höchsten Figurenstufe
  REG.kino=true;REG.weg=()=>{if(neu&&STUFE===neu)STUFE=alt;};
  return true;
}
/* Antippen irgendwo: sofort zurück, und der Tipp wird verschluckt (er ist kein Befehl) */
function regieTipp(b,e){
  e.stopPropagation();e.preventDefault();b.style.pointerEvents='auto';const u=b.querySelector('u');if(u)u.style.opacity='0';regieAus();
  let fertig=false;const los=()=>{if(fertig)return;fertig=true;window.removeEventListener('pointerup',los,true);window.removeEventListener('pointercancel',los,true);setTimeout(()=>{if(!b.classList.contains('an'))b.style.pointerEvents='';},90);};
  window.addEventListener('pointerup',los,true);window.addEventListener('pointercancel',los,true);setTimeout(los,1500);
}
