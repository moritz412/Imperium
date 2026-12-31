/* ---- Verteidigung der Mauer (28.12., Moritz: „Schützen auf der Mauer angeklickt und sie sind sofort runter“, „Positionierung auf der Mauer leichter machen“, „ich sehe keine Aufgänge“) ----
   MP: Zeichen über jedem freien Mauerabschnitt, solange eigene Truppen gewählt sind, die auf die Mauer können. Antippen schickt sie hinauf.
   VORM: Marschziele auf dem Feld. Der erste Tipp zeigt das Ziel, der zweite an derselben Stelle gibt den Befehl.
   Aufgänge: Treppen an der Innenseite jedes Abschnitts, nur Bild. */
function mannAuf(px,py){   // Einheit auf der Mauer unter dem Finger. Der Sehstrahl zum Boden landet weit hinter der Mauer, darum am Bild messen
  if(!WA)return null;let b=null,bd=30;
  for(const u of U){if(!u.wehr||gone(u))continue;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id==null||id<0)continue;_v.set(sX[id],H(sX[id],sZ[id])+sWY[id]+1.1,sZ[id]).project(camera);if(_v.z>1)continue;
    const d=Math.hypot((_v.x+1)/2*innerWidth-px,(1-_v.y)/2*innerHeight-py);if(d<bd){bd=d;b=u;}}}
  return b;}
function mauerAuf(q,L){   // gewählte Truppen auf Abschnitt q und die nächsten freien
  let n=0;for(const u of L){if(!wehrGeht(u))continue;const z=wehrFrei(q,u)?q:WA.L.filter(o=>wehrFrei(o,u)&&(!BU||o.ring===q.ring)).sort((a,b)=>Math.abs(dS(qs(a),qs(q)))-Math.abs(dS(qs(b),qs(q))))[0];if(!z)continue;
    if(phase==='aufstellung'){wehrAuf(u,z,true);n++;}else if(wehrBefehl(u.i,z))n++;}
  if(n){VORM.weg();hinweis(n>1?'Truppen auf die Mauer!':L.find(wehrGeht).name+' auf die Mauer!');uiAktualisieren();}return n;}
const VORM=(()=>{let r=null,x=0,z=0,px=0,py=0,t0=-1e9;const LANG=4500;
  return{
    gleich(a,b,g){return performance.now()-t0<LANG&&(Math.hypot(a-px,b-py)<52||Math.hypot(g.x-x,g.z-z)<7);},ort(){return[x,z];},
    setz(a,b,g){px=a;py=b;x=g.x;z=g.z;t0=performance.now();if(!r){r=ringBauen(0xffe2a0,.9);scene.add(r);}const R=Math.max(3.5,Math.min(9,camera.position.distanceTo(_v.set(x,H(x,z),z))*.045));ringSetzen(r,x,z,0,R,R,.42);r.visible=true;
      const w=selListe().some(u=>u.wehr);hinweis(w?'Noch einmal tippen: Die Truppe verlässt die Mauer.':'Noch einmal tippen: Marsch dorthin.');},
    frame(t){if(!r||!r.visible)return;const d=performance.now()-t0;if(d>LANG||phase!=='schlacht'||sel<0){this.weg();return;}r.material.opacity=(.55+.4*Math.sin(t*.009))*Math.min(1,(LANG-d)/600);},
    weg(){t0=-1e9;if(r)r.visible=false;}};})();
const MP=(()=>{let box=null;const K=new Map(),_p=new THREE.Vector3();
  const BILD='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 41V27h6v4h6v-4h10v4h6v-4h6v14z" fill="currentColor" opacity=".9"/><path d="M24 5l9 10h-5.500v9h-7v-9H15z" fill="currentColor"/></svg>';
  const knopf=q=>{let b=K.get(q);if(b)return b;b=document.createElement('button');b.className='mplatz';b.type='button';b.setAttribute('aria-label','Auf diesen Mauerabschnitt');b.innerHTML=BILD;
    b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('pointerup',e=>{e.stopPropagation();mauerAuf(q,selListe());});box.appendChild(b);K.set(q,b);return b;};
  /* Aufgänge: eine Treppe je Abschnitt, in einem Netz; an einer Bresche verschwindet sie */
  let T=null;function treppen(){T={m:null,R:[]};if(!ENGE_AN&&(BU||WA.nz)||GEL.mauer.offen||!renderer.capabilities.isWebGL2)return;if(BU){leitern();return;}const k=HAUS.kit,h=WA.h,holz=WA.art==='holz'||!!WA.holz,mat=holz?'holz':'stein';if(!(h>2))return;
    try{k.material();k.beginn();const n=Math.max(6,Math.round(h/.34)),lauf=Math.min(.42,9.5/n),D=(WA.nz?2.7:WA.b)+.85;
      for(const q of WA.L){if(!q.k||q.bas)continue;const a=k.zahl(),re=q.k%2?1:-1,x=qx(q,D),z=qz(q,D),y=Math.min(H(x,z),H(qx(q,D,4),qz(q,D,4)),H(qx(q,D,-4),qz(q,D,-4)));
        const A=RI?RI.pos(q.s-RI.seg*.3,D).slice():[0,0],B=RI?RI.pos(q.s+RI.seg*.3,D).slice():[1,0];let ry=Math.atan2(-(B[1]-A[1]),B[0]-A[0]);if(Math.cos(ry-qf(q))<0)ry+=PI;   // Sehne der Mauer, nicht die Ecknormale
        k.wo(x,y,z,ry,()=>{for(let i=0;i<n;i++){const u=re*(i+.5-n/2)*lauf,o=(i+1)*h/n,c=holz?[.62,.5,.38]:[.64+.09*((i*7%5)/5),.62+.09*((i*7%5)/5),.57+.09*((i*7%5)/5)];
          if(holz)k.kasten(mat,u-lauf/2-.03,o-.12,-.7,u+lauf/2+.03,o,.75,c);else k.kasten(mat,u-lauf/2,i?-.5:-.6,-.8,u+lauf/2,o,.9,c);}
          {const u=re*(n/2-1.1)*lauf,c=holz?[.6,.48,.36]:[.62,.6,.55];if(ENGE_AN)k.kasten(mat,u-1.1*lauf-.35,h-.14,.7,u+1.1*lauf+.35,h+.01,1.75,c);}   // Tritt hinüber zum Gang
          if(holz)for(const s of[-.72,.72])for(let i=2;i<n;i+=4){const u=re*(i+.5-n/2)*lauf;k.kasten(mat,u-.08,-.5,s-.08,u+.08,(i+1)*h/n,s+.08,[.5,.4,.3]);}});
        T.R.push({q,a,b:k.zahl(),weg:false});}
      const m=k.netz();if(!holz&&WA.stein)wieMauer(m,WA.stein);m.castShadow=m.receiveShadow=true;scene.add(m);T.m=m;}catch(e){console.warn('Aufgänge',e);}}
  /* Stein-Aufgänge: Atlas, Farbe und Steinmaß (8,6 m je Kachel) wie die Stadtmauer; jedes Dreieck bleibt ohne Verzerrung in der Kachel, unterhalb ihrer Regenspuren */
  function wieMauer(m,S){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,P=g.attributes.position.array,n=P.length/3,U=new Float32Array(n*2),C=new Float32Array(n*3),N=new Float32Array(n*3),M=8.6,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    for(let f=0;f<n;f+=3){a.set(P[f*3+3]-P[f*3],P[f*3+4]-P[f*3+1],P[f*3+5]-P[f*3+2]);b.set(P[f*3+6]-P[f*3],P[f*3+7]-P[f*3+1],P[f*3+8]-P[f*3+2]);c.crossVectors(a,b).normalize();
      const oben=Math.abs(c.y)>.7,q=Math.hypot(c.x,c.z)||1,uv=[0,1,2].map(i=>{const x=P[(f+i)*3],y=P[(f+i)*3+1],z=P[(f+i)*3+2];return oben?[x/M,z/M]:[(x*c.z-z*c.x)/q/M,y/M];});
      for(const[k,max]of[[0,1],[1,.62]]){const lo=Math.min(...uv.map(v=>v[k])),hi=Math.max(...uv.map(v=>v[k])),weite=hi-lo,ab=Math.min(Math.max(0,max-weite),((lo%max)+max)%max);for(const v of uv)v[k]=v[k]-lo+ab;}
      for(let i=0;i<3;i++){const v=f+i;U[v*2]=.25*Math.min(1,uv[i][0]);U[v*2+1]=.25*Math.min(1,uv[i][1]);C.set([S.farbe[0]*.86,S.farbe[1]*.85,S.farbe[2]*.83],v*3);N.set([c.x,c.y,c.z],v*3);}}
    for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k);g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));m.geometry=g;m.material=S.mat;}
  /* Burg: je Abschnitt eine Leiter an der Hofseite, dieselben Maße wie der Weg der Männer (aufgang in 017e) */
  function leitern(){const k=HAUS.kit;try{k.material();k.beginn();for(const q of WA.L){if(!q.wehr||q.nurBr)continue;const A=aufgang(q),a=k.zahl(),y=H(A.fx,A.fz),h=A.y-y;if(h<1)continue;const lg=Math.hypot(h+.9,1.5*(h+.9)/h),c=[.62,.5,.38];
        k.wo(A.fx,y,A.fz,qf(q),()=>k.rein(new THREE.Matrix4().makeRotationX(Math.atan2(1.5,h)),()=>{for(const m of[-.42,.42])for(const s of[-.26,.26])k.kasten('holz',m+s-.045,-.2,-.05,m+s+.045,lg,.05,c);for(const m of[-.42,.42])for(let i=.25;i<lg-.1;i+=.3)k.kasten('holz',m-.26,i-.025,-.03,m+.26,i+.025,.03,[.7,.57,.43]);}));T.R.push({q,a,b:k.zahl(),weg:false});}
      const m=k.netz();m.castShadow=m.receiveShadow=true;scene.add(m);T.m=m;}catch(e){console.warn('Leitern',e);}}
  function bruch(){if(T&&T.m)for(const r of T.R)if(r.q.offen!==r.weg){r.weg=!!r.q.offen;const p=T.m.geometry.attributes.position;if(!r.y)r.y=Array.from({length:r.b-r.a},(_,i)=>p.getY(r.a+i));for(let i=r.a;i<r.b;i++)p.setY(i,r.weg?-90:r.y[i-r.a]);p.needsUpdate=true;}}
  let tk=0;
  return{frame(){if(!WA||REG)return;ZZ.frame();if(!T)treppen();if((tk++&31)===0)bruch();
      const an=(phase==='aufstellung'||phase==='schlacht')&&angr()===1,L=an?selListe().filter(u=>wehrGeht(u)&&!gone(u)&&u.state!=='flieht'&&u.state!=='wartet'):[];
      if(!L.length){if(box&&!box.hidden)box.hidden=true;return;}
      if(!box){box=document.createElement('div');box.id='mplaetze';WURZ.appendChild(box);}box.hidden=false;
      const w=innerWidth,h=innerHeight,G=[];for(const q of WA.L){if(!wehrFrei(q,L[0])||L.some(u=>u.wehr===q||u.wehrZ===q))continue;const x=qx(q,0),z=qz(q,0);_p.set(x,(BU?q.oben:H(x,z)+WA.h)+2.6,z);const d=_p.distanceTo(camera.position);_p.project(camera);if(_p.z>1)continue;
        const sx=(_p.x+1)/2*w,sy=(1-_p.y)/2*h;if(sx<112||sx>w-112||sy<118||sy>h-(h<500?120:205))continue;G.push([d,q,sx,sy]);}
      G.sort((a,b)=>a[0]-b[0]);const Z=[];for(const g of G)if(Z.length<9&&!Z.some(o=>Math.hypot(o[2]-g[2],o[3]-g[3])<62))Z.push(g);
      const da=new Set();for(const[,q,sx,sy]of Z){const b=knopf(q);b.style.transform='translate('+(sx-26).toFixed(1)+'px,'+(sy-26).toFixed(1)+'px)';b.hidden=false;da.add(q);}for(const[q,b]of K)if(!da.has(q))b.hidden=true;},
    zahl(){return[...K.values()].filter(b=>!b.hidden&&!box.hidden).length;},treppen(){return T?T.R.length:0;}};})();
/* ---- Zielzeichen des Angreifers (28.12., Moritz: „klareres Anklicken“, „Geschoss zielt auf Mauerabschnitt“, „kann ich alles angreifen mit Artillerie?“): über Tor und Mauerabschnitten steht, was die gewählte Truppe dort tun kann.
   Rammbock am Tor, Leitern an der Mauer, Fadenkreuz für Geschütze; das befohlene Ziel leuchtet, der Bogen zeigt den Zustand des Abschnitts ---- */
const ZZ=(()=>{let box=null;const K=new Map(),_p=new THREE.Vector3();
  const B={ram:'<path d="M5 22h27v7H5z"/><path d="M33 19.500c6 0 10 2.500 10 6s-4 6-10 6z"/><path d="M12 11l1.500 9M25 11l1.500 9M8 11h23" fill="none" stroke="currentColor" stroke-width="2.600"/><circle cx="12" cy="36" r="4"/><circle cx="28" cy="36" r="4"/>',
    axt:'<path d="M12 40L31 13" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 8c8-2 14 2 15 11-6-1-9 1-11 4L20 15c4-1 5-3 6-7z"/>',
    leiter:'<path d="M16 42L20 6M30 42L30 6M18.500 14H30M17.700 22H30M16.900 30H30M16.200 37H30" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',
    schuss:'<circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 5v11M24 32v11M5 24h11M32 24h11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="2.600"/>'};
  B.fasch='<path d="M7 19h34M5 28h38M9 37h30" fill="none" stroke="currentColor" stroke-width="5.500" stroke-linecap="round"/><path d="M17 13v30M31 13v30" stroke="#1c1408" stroke-width="2.500"/><path d="M24 4v8M20 9l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2.600"/>';B.leiter_aus=B.leiter+'<path d="M7 41L41 7" stroke="currentColor" stroke-width="3.500"/>';
  const NAME={ram:'Rammbock ans Tor',axt:'Tor aufbrechen',leiter:'Leitern an diese Mauer',leiter_aus:'Keine Sturmleitern',fasch:'Graben füllen, dann Leitern',schuss:'Diesen Abschnitt beschießen'};
  const frei=(u,a)=>GER.L.some(g=>g.art===a&&GER.da(g)&&(!g.u||g.u===u||!g.u.wA&&!g.u.vorQ));
  function art(u,q){if(!u||u.state==='flieht'||u.state==='wartet'||gone(u)||q.offen||q.bas)return'';if(BU&&q.wehr)return u.art&&q.br&&!q.br.offen&&q.ring===BU.front&&(u.mun>0||phase==='aufstellung')?'schuss':'';
    if(u.art)return!(BU&&q.stelle)&&(u.mun>0||phase==='aufstellung')?'schuss':'';if(BU&&!BU.darf(u,q))return'';if(!q.k)return u.fern&&u.mun>0?(u.fp?'schuss':''):!u.ele&&!u.def.reit&&frei(u,'ram')?'ram':u.def.reit&&!u.ele?'':'axt';
    if(u.def.reit||u.ele||u.fern&&u.mun>0||q.leiter||q.wehr)return'';if(q.graben&&!q.graben.voll)return'fasch';return WA.lad&&frei(u,'lad')?'leiter':BU?'leiter_aus':'';}
  const knopf=q=>{let b=K.get(q);if(b)return b;b=document.createElement('button');b.className='mplatz ziel';b.type='button';b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"></svg>';b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('pointerup',e=>{e.stopPropagation();if(sel<0)return;VORM.weg();
      if(b._an){let n=0;for(const u of selListe())if((u.wZ||u.wA||u.vorQ)===q&&GER.abbrechen(u))n++;if(n)hinweis('Befehl zurückgenommen.');}   // Tipp auf das leuchtende Zeichen nimmt den Befehl zurück
      else if(b._a==='leiter_aus')hinweis(WA.lad?'Alle Sturmleitern sind vergeben.':'Hier fehlen Sturmleitern: Sie werden während der Belagerung gezimmert. Brich das Tor auf.');
      else if(phase==='aufstellung')vorAuf(q);else sturmAuf(q);uiAktualisieren();});box.appendChild(b);K.set(q,b);return b;};
  return{frame(){const u=(phase==='aufstellung'||phase==='schlacht')&&angr()===0&&sel>=0?U[sel]:null;if(!u||u.side!==0||gone(u)){if(box&&!box.hidden)box.hidden=true;return;}
      if(!box){box=document.createElement('div');box.id='zziele';WURZ.appendChild(box);}box.hidden=false;
      const w=innerWidth,h=innerHeight,G=[],zi=u.wZ||u.wA||phase==='aufstellung'&&u.vorQ||null;for(const q of WA.L){const a=art(u,q);if(!a)continue;const x=qx(q,0),z=qz(q,0);if(RI&&(camera.position.x-x)*(qx(q,-6)-x)+(camera.position.z-z)*(qz(q,-6)-z)<0)continue;   // nur die Seite, die man sieht
        _p.set(x,(BU?q.oben:H(x,z)+WA.h)+(q.k?2.6:4.6),z);const d=_p.distanceTo(camera.position);_p.project(camera);if(_p.z>1)continue;const sx=(_p.x+1)/2*w;let sy=(1-_p.y)/2*h;if(sx<112||sx>w-112||sy<20||sy>h-(h<500?120:205))continue;sy=Math.max(sy,zzOben()+26);G.push([d-(q===zi?900:0)-(q.k?0:400),q,sx,sy,a]);}
      G.sort((a,b)=>a[0]-b[0]);const Z=[];for(const g of G)if(Z.length<8&&!Z.some(o=>Math.hypot(o[2]-g[2],o[3]-g[3])<66))Z.push(g);
      const da=new Set();for(const[,q,sx,sy,a]of Z){const b=knopf(q);if(b._a!==a){b._a=a;b.firstChild.innerHTML=B[a];b.setAttribute('aria-label',NAME[a]);b.classList.toggle('aus',a==='leiter_aus');}const an=q===zi;if(b._an!==an){b._an=an;b.classList.toggle('an',an);}
        const p=Math.max(0,Math.min(100,Math.round(q.hp/q.max*100)));if(b._p!==p){b._p=p;b.style.setProperty('--hp',p);b.classList.toggle('wund',p<99);}b.style.transform='translate('+(sx-26).toFixed(1)+'px,'+(sy-26).toFixed(1)+'px)';b.hidden=false;da.add(q);}for(const[q,b]of K)if(!da.has(q))b.hidden=true;},
    icon:a=>B[a],
    liste(){return box&&!box.hidden?[...K].filter(([,b])=>!b.hidden).map(([q,b])=>({k:q.k,a:b._a,an:!!b._an,el:b})):[];}};})();
