/* ====================================================================================================
   Schussweite der Burg, Setzschilde der Belagerer und das Bild zu Gerät, Schirmen und Trümmern (30.12., Moritz)
   ==================================================================================================== */
/* ---- Schussweite: Die Belagerer beginnen hinter der Linie, die die Schützen der Besatzung von der Mauer erreichen. Ein Mann schießt nie weiter als seine Reichweite (wurfStart), oben liegt er nur näher ---- */
var SW=BU?(()=>{
  let Q=null,linie_=null,netz=null,tafel=null,stand=-1;
  const quellen=()=>{if(Q)return Q;const vert=WA.seite,L=[];let R=0;
    const reich=r=>{const f=r&&r.fern;return f?f.reich*WREICH:0;};
    for(const r of ROSTER)if(r.s===vert&&r.werte.fern&&!r.werte.art)R=Math.max(R,r.werte.fern.reich);for(const u of U)if(u.side===vert&&u.fern&&!u.art)R=Math.max(R,u.def.fern.reich);
    if(R){for(const q of WA.L)if(q.wehr&&q.ring===0&&!q.nurBr||q.wehr&&q.ring===1&&BU.P.kniff&&BU.P.kniff.art==='kreuz'){const b=BU.toB(q.x,q.z);L.push([b[0]+1,b[1],R]);}
      if(!L.length)for(const q of WA.L)if(q.wehr){const b=BU.toB(q.x,q.z);L.push([b[0]+1,b[1],R]);}
      for(const u of U)if(u.side===vert&&u.fern&&u.wehr){const b=BU.toB(u.cx,u.cz);L.push([b[0]+1,b[1],u.def.fern.reich]);}}
    const K=BU.P.kniff;if(K&&K.art==='albarrana')for(const t of K.tuerme)L.push([t[0],t[1],K.reich]);
    return Q=L;};
  const o={neu(){Q=null;linie_=null;stand=-1;},
    /* vorderste sichere Burgtiefe bei Querlage bz */
    linie(bz){let x=BU.GX+12;for(const[sx,sz,r]of quellen()){const d=r+4-0,dz=bz-sz;if(Math.abs(dz)<d)x=Math.max(x,sx+Math.sqrt(d*d-dz*dz));}return Math.min(x,BU.GX+172);},
    sicher(x,z){const b=BU.toB(x,z);return b[0]>=o.linie(b[1])-.5;},
    /* Band am Boden, nur in der Aufstellung */
    bild(){const an=phase==='aufstellung';if(netz){netz.visible=an;}if(tafel)tafel.hidden=!an;if(!an||stand===0)return;stand=0;
      if(netz){scene.remove(netz);netz.geometry.dispose();}const P=[],I=[];let n=0;const breit=Math.min(62,BU.P.sporn(o.linie(0))-3);
      for(let bz=-breit;bz<breit;bz+=4.6){const seg=[bz,bz+1.4,bz+2.8];for(let k=0;k<2;k++){const a=BU.toW(o.linie(seg[k])-.45,seg[k]),b=BU.toW(o.linie(seg[k])+.45,seg[k]),c=BU.toW(o.linie(seg[k+1])-.45,seg[k+1]),d=BU.toW(o.linie(seg[k+1])+.45,seg[k+1]);for(const p of[a,b,c,d])P.push(p[0],H(p[0],p[1])+.22,p[1]);I.push(n,n+2,n+1,n+1,n+2,n+3);n+=4;}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);netz=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x8e2a12,transparent:true,opacity:.72,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));netz.renderOrder=40;netz.frustumCulled=false;scene.add(netz);},
    schild(){if(!netz||!netz.visible){if(tafel)tafel.hidden=true;return;}if(!tafel){tafel=document.createElement('div');tafel.id='swtafel';tafel.textContent='Schussweite der Burg';tafel.style.cssText='position:absolute;left:0;top:0;z-index:2;pointer-events:none;font:600 13px var(--f2);color:#f0c48c;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap';WURZ.appendChild(tafel);}
      let ok=false;const G=SBILD?SBILD.liste().map(e=>e.el.getBoundingClientRect()):[];for(const k of[30,-30,44,-44,58,-58,14,-14,0]){const w=BU.toW(o.linie(k),k);_v.set(w[0],H(w[0],w[1])+1,w[1]).project(camera);const x=(_v.x+1)/2*innerWidth,y=(1-_v.y)/2*innerHeight;
      if(_v.z<1&&x>130&&x<innerWidth-240&&y>150&&y<innerHeight-190&&!G.some(r=>x<r.right+6&&x+150>r.left-6&&y<r.bottom+20&&y+18>r.top-6)){tafel.style.transform='translate('+x.toFixed(0)+'px,'+y.toFixed(0)+'px)';ok=true;break;}}tafel.hidden=!ok;}};
  return o;})():null;
/* ---- Setzschilde: Schützen zu Fuß führen sie im Sturm auf Burg und Mauer mit (Antike und Mittelalter). Sie fangen Geschosse von vorn ab, nichts gegen Steine aus Bliden und gegen Nahkampf ---- */
const SZ_P=.6;
var SZ=WA&&(BU||(GEL.mauer.ep|0)<3)?(()=>{
  let ms=null;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(1,1,1),_p=new THREE.Vector3(),_c=new THREE.Color();
  const kann=u=>u.side===1-WA.seite&&u.fern&&!u.reit&&!u.art&&!u.ele&&['pfeil','bolzen','stein'].includes(u.def.fern.typ);
  const breite=u=>Math.max(4,Math.min(20,Math.round((u.br-1)*u.abx*u.fk/1.45)+1)),vorn=u=>Math.max(1.6,u.rz*.9)+.9;
  const reihe=u=>({x:u.mx+Math.sin(u.f)*vorn(u),z:u.mz+Math.cos(u.f)*vorn(u),f:u.f,n:breite(u)});
  const o={kann,aus:false,
    neu(){for(const u of U){u.sz=!o.aus&&kann(u);u.szAb=null;}},
    /* Schutz eines Treffers: Geschoss aus Richtung (ax,az), Mann j blickt nach sR[j] */
    faengt(u,j,ax,az){if(!u.sz||u.engaged||u.state==='flieht')return false;const l=Math.hypot(ax,az)||1;if((ax*Math.sin(u.f)+az*Math.cos(u.f))/l<.45)return false;return Math.random()<SZ_P;},
    tick(){for(const u of U){if(!kann(u)||o.aus)continue;
      if(u.sz){if(u.engaged||u.state==='flieht'||gone(u)){u.sz=false;u.szAb=reihe(u);u.szAb.n=Math.max(2,Math.round(u.szAb.n*u.strength/Math.max(1,u.np)))||3;}}
      else if(u.szAb&&!u.engaged&&u.state!=='flieht'&&!gone(u)&&Math.hypot(u.mx-u.szAb.x,u.mz-u.szAb.z)<9){u.sz=true;u.szAb=null;}}},
    bild(){if(!ms){ms=TRM.instanz(TRM.paveseGeo(),220,true);scene.add(ms);}let n=0;
      for(const u of U){const R=u.sz&&!gone(u)?reihe(u):u.szAb;if(!R)continue;const lauf=u.sz&&u.hasDest&&u.curSpeed>.25,ab=!u.sz;_c.set(FARBE[u.side]).lerp(new THREE.Color(0x8a7458),.28).convertSRGBToLinear();
        for(let k=0;k<R.n&&n<220;k++){const l=(k-(R.n-1)/2)*1.45+Math.sin(k*7.1+u.i)*.12,x=R.x+Math.cos(R.f)*l,z=R.z-Math.sin(R.f)*l,um=ab&&(k*5+u.i)%4===0,wipp=lauf?Math.sin(spielzeit*5+k*1.9)*.06:0;
          _e.set(um?-1.45:lauf?-.18+wipp:Math.sin(k*3.3+u.i)*.04,R.f+Math.sin(k*4.7)*.07,Math.sin(k*2.1+u.i)*.05,'YXZ');_q.setFromEuler(_e);_p.set(x,H(x,z)+(um?.06:lauf?.18+Math.abs(wipp):0),z);ms.setMatrixAt(n,_m.compose(_p,_q,_s));ms.setColorAt(n,_c);n++;}}
      ms.count=n;ms.instanceMatrix.needsUpdate=true;if(ms.instanceColor)ms.instanceColor.needsUpdate=true;},
    zahl:()=>ms?ms.count:0};
  return o;})():null;
/* ---- Bild: Gerät auf dem Feld, Schirme, gebrochene Tore, Zeichen über dem Gerät ---- */
var SBILD=WA?(()=>{
  let box=null,schirme=null,leitern=[],ballen=[];const K=new Map(),_p=new THREE.Vector3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(1,1,1),tore=new Map();
  const ICON={fasch:'<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M7 17h34M5 27h38M9 37h30"/></g><g stroke="#1c1408" stroke-width="2.500"><path d="M17 12v30M31 12v30"/></g>',
    tow:'<path d="M14 6h20v5h-3v28h-14V11h-3z"/><circle cx="16" cy="42" r="3.500"/><circle cx="32" cy="42" r="3.500"/>'};
  const NAME={ram:'Rammbock',lad:'Leitern',fasch:'Faschinen',tow:'Turm'};
  const knopf=g=>{let b=K.get(g);if(b)return b;b=document.createElement('button');b.type='button';b.className='mplatz gerz';b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">'+(ICON[g.art]||ZZ.icon(g.art==='lad'?'leiter':g.art))+'</svg><em></em>';
    b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('pointerup',e=>{e.stopPropagation();GER.tipp(g);});box.appendChild(b);K.set(g,b);return b;};
  /* gebrochene Tore: Trümmer statt offener Flügel */
  const torBild=()=>{for(const q of WA.L){if(q.k)continue;const an=q.offen&&!q.innen;let m=tore.get(q);
      if(an&&!m){const t=q.tor,w=t?t.breite:5.2,hoch=t?Math.min(4,t.durch):3.8,d=t?t.t/2-1.3:.6,x=qx(q,-d),z=qz(q,-d);m=TRM.tor(w,hoch,(q.ring|0)*13+(q.id|0)+5);m.position.set(x,BU?t.boden+BU.Y0:H(q.x,q.z),z);m.rotation.y=Math.atan2(-q.nx,-q.nz);scene.add(m);tore.set(q,m);}
      else if(!an&&m){scene.remove(m);m.geometry.dispose();tore.delete(q);}}};
  const geraet=()=>{let nl=0,nf=0;for(const g of GER.L){if(g.art!=='lad'&&g.art!=='fasch'||!GER.da(g)||!BU&&g.art==='lad'&&g.u&&g.u.wA)continue;const u=g.u&&!g.holt?g.u:null,x=u?u.mx:g.x,z=u?u.mz:g.z,f=u?u.f:BU?(BU.s>0?0:PI):0;
        if(g.art==='lad'){let m=leitern[nl];if(!m){m=leitern[nl]=new THREE.Mesh(TRM.leiterGeo(7.5),TRM.M());m.castShadow=true;m.userData.sonne=0;scene.add(m);}m.visible=!(u&&u.wA&&u.wA.leiter);m.position.set(x,H(x,z)+(u?1.25:0),z);m.rotation.y=f;nl++;}
        else{let m=ballen[nf];if(!m){const P=[];for(let k=0;k<14;k++)P.push([(k%4-1.5)*.75+Math.sin(k*7)*.2,.25+(k>7?.5:0),(k%3-1)*.6,Math.sin(k*3)*.3,0]);m=ballen[nf]=TRM.fuellung(P,9);scene.add(m);}m.visible=true;m.position.set(x,H(x,z)+(u?.9:0),z);m.rotation.y=f;nf++;}}
      for(let k=nl;k<leitern.length;k++)leitern[k].visible=false;for(let k=nf;k<ballen.length;k++)ballen[k].visible=false;};
  const schirmBild=()=>{if(!BRE)return;if(!schirme){schirme=TRM.instanz(TRM.schirmGeo(),SCHIRM_N*4);scene.add(schirme);}let n=0;
    for(const g of BRE.gr){if(!g.schirme)continue;const q=g.q,f=Math.atan2(q.nx,q.nz);g.schirme.forEach((s,k)=>{const tot=s.hp<=0;_e.set(tot?-1.45:-(1-s.hp/SCHIRM_HP)*.28,f+Math.sin(k*5)*.08+(tot?.4:0),(1-s.hp/SCHIRM_HP)*(k%2?.14:-.14),'YXZ');_q.setFromEuler(_e);_p.set(s.x,H(s.x,s.z)+(tot?.08:0),s.z);schirme.setMatrixAt(n++,_m.compose(_p,_q,_s));});}
    schirme.count=n;schirme.instanceMatrix.needsUpdate=true;};
  const zeichen=()=>{const an=(phase==='aufstellung'||phase==='schlacht')&&angr()===0;
    if(!an){if(box)box.hidden=true;return;}if(!box){box=document.createElement('div');box.id='gzeichen';WURZ.appendChild(box);}box.hidden=false;const w=innerWidth,h=innerHeight,da=new Set(),belegt=[];
    for(const g of GER.L){if(!GER.da(g))continue;const u=g.u&&!g.holt?g.u:null,x=u?u.mx:g.x,z=u?u.mz:g.z;_p.set(x,H(x,z)+(u?4.5:3.4),z).project(camera);if(_p.z>1)continue;
      let sx=(_p.x+1)/2*w+(u?46:0),sy=(1-_p.y)/2*h;if(sx<112||sx>w-112||sy>h-(h<500?120:205)||sy<20)continue;sy=Math.max(sy,zzOben()+26);
      for(let k=0;k<6&&belegt.some(p=>Math.abs(p[0]-sx)<76&&Math.abs(p[1]-sy)<68);k++)sx+=78;belegt.push([sx,sy]);   // auch die Beschriftungen dürfen sich nicht überdecken
      const b=knopf(g),st=GER.lit(g)?'an':g.u?'fuehrt':'frei';if(b._st!==st){b._st=st;b.classList.toggle('an',st==='an');b.classList.toggle('fuehrt',st==='fuehrt');b.setAttribute('aria-label',NAME[g.art]+(st==='an'?', gewählt':st==='fuehrt'?', wird geführt':', frei'));}
      const t=NAME[g.art]+(g.holt?' holen':'');if(b._t!==t)b.lastChild.textContent=b._t=t;b.style.transform='translate('+(sx-26).toFixed(1)+'px,'+(sy-26).toFixed(1)+'px)';b.hidden=false;da.add(g);}
    for(const[g,b]of K){if(!GER.L.includes(g)){b.remove();K.delete(g);}else if(!da.has(g))b.hidden=true;}};
  return{frame(){if(REG)return;if(BRE)BRE.bild();torBild();geraet();schirmBild();if(SZ)SZ.bild();if(SW){SW.bild();SW.schild();}zeichen();},
    liste(){return box&&!box.hidden?[...K].filter(([,b])=>!b.hidden).map(([g,b])=>({art:g.art,st:b._st,fuehrt:g.u?g.u.i:-1,el:b,g})):[];}};})():null;
/* Unterkante der Leisten oben (Stärke, Gegnerkarten, Hinweiszeile): Darüber steht kein Zeichen */
let _zzT=0,_zzY=118;
function zzOben(){const n=performance.now();if(n-_zzT<250)return _zzY;_zzT=n;let y=60;for(const id of['kraft','feinde','hinweis']){const e=$(id);if(!e||id==='hinweis'&&!e.classList.contains('an'))continue;const r=e.getBoundingClientRect();if(r.height>0&&r.top<innerHeight*.45)y=Math.max(y,r.bottom);}return _zzY=Math.max(90,y+8);}
