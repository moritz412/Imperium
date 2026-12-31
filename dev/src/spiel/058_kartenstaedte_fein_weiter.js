function applyTokModel(t,a){if(KF.token(t,a))return;t.kf=null;const e=ep(),A=ARMY[e];
  if(A){if(ARMYDET)loadArmyH(e);let v=armyVar(a),h=ARMYDET&&(HMAP_ON||ARMYH[e])?1:0,n=Math.min(5,Math.max(1,Math.ceil(a.units.length/1.8))),ty=null,na=0,nc=0,ca=false,fs=null;
    const tp=t.target&&t.target.lengthSq()>0?t.target:t.g.position,nearC=Math.hypot(tp.x-CAM.tx,tp.z-CAM.tz)<Math.max(2.4,CAM.d*0.75);
    const det=!!(h&&HMAP_ON&&nearC);try{fs=GFX.q!=='leicht'?figOf(a.f):null;if(fs&&(!PCENTER[a.p]||PCENTER[a.p].th===CAM.th)&&(nearC||CAM.d<14))for(const x of[fs.s,fs.c,fs.g])if(x)mdlNeed(x);}catch(err){fs=null;}
    const fok=!!(fs&&fs.s&&MDL[fs.s]),lo=fok&&!det;
    if(det||fok){try{ty=detTypeOf(a.f);const nm=a.units.filter(x=>x.r==='missile').length;na=nm?Math.min(2,n-1,Math.max(1,Math.round(n*nm/a.units.length))):0;const cv=a.units.filter(x=>x.r==='cav'&&!(x.v&&/^elef|streitw|wagen|ratha/.test(x.v))&&(fok&&fs.c||!(x.v&&/^(kamel|nabat|dromed|beduin|mehari)$/.test(x.v)))).length;nc=cv&&(!fok||fs.c)?Math.min(3,n-na,Math.max(1,Math.round(n*cv/a.units.length))):0;ca=facCul(a.f)==='steppe';if(ca&&cv*2>=a.units.length){nc=n;na=0;}}catch(err){ty=null;}if(lo){n=1;na=0;nc=Math.min(nc,n);}}
    if(!ty&&!ARMYH[e])h=0;
    let nEle=Math.min(2,a.units.filter(x=>x.v&&/^elef/.test(x.v)).length),nCam=fok&&fs.c&&!(fs.kam&&MDL[fs.kam])?0:Math.min(2,a.units.filter(x=>x.v&&/^(kamel|nabat|dromed|beduin|mehari)$/.test(x.v)).length);const nArt=Math.min(2,a.units.filter(x=>x.r==='art').length),nChr=Math.min(2,a.units.filter(x=>x.v&&/^(streitw|wagen|galwagen|kyrwagen|ratha|cnwagen)$/.test(x.v)).length);
    const xs={};if(fs&&GFX.q!=='leicht'){try{for(const q of['ele','kam','art','chr'])if(fs[q])mdlNeed(fs[q]);}catch(err){}if(nEle&&MDL[fs.ele]){xs.e=nEle;nEle=0;}if(nCam&&MDL[fs.kam]){xs.k=nCam;nCam=0;}if(nArt&&fs.art&&MDL[fs.art])xs.t=nArt;if(nChr&&MDL[fs.chr])xs.w=nChr;}
    const key=e+v+n+a.f+(h?'h':'')+(lo?'L':'')+(ty?ty+na+'c'+nc+(ca?'a':''):'')+(fs?'F'+[fs.s,fs.c,fs.g].map(x=>x&&MDL[x]?x:'-').join(','):'')+'E'+nEle+'K'+nCam+'X'+(xs.e|0)+(xs.k|0)+(xs.t|0)+(xs.w|0)+(GFX.q==='leicht'?'L':'');if(t.mk===key)return;
    if(t.mg){t.g.remove(t.mg);tokFree(t.mg);}let G;if(ty&&GFX.q!=='leicht'&&(det||fok)){try{G=armyGeoX(ty,n,na,nc,ca,fs,lo,xs);}catch(err){console.warn('Kartenfigur',err);G=null;}}if(!G)G=armyGeo(e,v,n,h&&ARMYH[e]?1:0);const mg=new THREE.Group(),AM=armyMats(t,a.f);mg.add(new THREE.Mesh(G.b,AM.b));t.facM=new THREE.Mesh(G.f,AM.fm);mg.add(t.facM);{const sm=GFX.q!=='leicht'?figShadowMesh(G):null;if(sm)mg.add(sm);}for(let k=0;k<nEle;k++){const m=new THREE.Mesh(FIGGEO.eleph,FIGMAT);m.scale.setScalar(0.085);m.position.set((1.4+1.9+k*0.9)*ARMY_SC,0.07,(-0.6+k*1.5)*ARMY_SC);mg.add(m);}for(let k=0;k<nCam;k++){const m=new THREE.Mesh(FIGGEO.camel,FIGMAT);m.scale.setScalar(0.07);m.position.set((1.4-1.1-k*0.8)*ARMY_SC,0.072,(1.9+k*1.2)*ARMY_SC);m.rotation.y=Math.PI/2;mg.add(m);}mg.rotation.y=t.face!=null?t.face:-0.5;t.mg=mg;t.g.add(mg);
    t.body.visible=false;t.cloak.visible=false;t.flag.visible=false;t.disc.visible=false;t.mk=key;t.ring.scale.setScalar(0.9);t.shad=true;return;}
  loadArmy(e);
  const M=MODELS[`gen${e}`];if(!M||t.mk===e)return;if(t.mg)t.g.remove(t.mg);
  const mg=new THREE.Group();mg.add(new THREE.Mesh(M.base,VCMAT2));t.facM=new THREE.Mesh(M.fac,FMAT[a.f]);mg.add(t.facM);mg.scale.setScalar(0.11);mg.rotation.y=-0.5;t.mg=mg;t.g.add(mg);
  t.body.visible=false;t.cloak.visible=false;t.flag.visible=false;t.disc.visible=false;t.mk=e;}
// Weicher Schatten unter Heeresfiguren
const TOKSHG=new THREE.PlaneGeometry(0.42,0.3).rotateX(-Math.PI/2),TOKSHM=(()=>new THREE.MeshBasicMaterial({map:softTex([[32,32,2,31,[[0,0,0,0,0.42],[0.6,0,0,0,0.18],[1,0,0,0,0]]]]),transparent:true,depthWrite:false}))();
const DUSTG=new THREE.PlaneGeometry(0.5,0.32).rotateX(-Math.PI/2),DUSTM=(()=>{const L=[];for(let k=0;k<9;k++)L.push([12+Math.random()*40,16+Math.random()*32,1,14,[[0,200,178,140,0.55],[1,200,178,140,0]]]);
  return new THREE.MeshBasicMaterial({map:softTex(L),transparent:true,depthWrite:false});})();
function makeToken(a){
  const g=new THREE.Group();
  const disc=new THREE.Mesh(GEO.disc,DISCMAT[a.f]);disc.position.y=0.01;disc.visible=false;g.add(disc);
  const tsh=new THREE.Mesh(TOKSHG,TOKSHM);tsh.position.y=0.006;tsh.renderOrder=1;g.add(tsh);
  const body=new THREE.Mesh(ARMY_GEO,VCMAT);g.add(body);
  const cloak=new THREE.Mesh(PG.box,FMAT[a.f]);cloak.scale.set(0.05,0.07,0.012);cloak.position.set(0,0.225,-0.03);g.add(cloak);
  const flag=new THREE.Mesh(GEO.flag,BANMAT[a.f]);flag.position.set(0.115,0.44,-0.02);g.add(flag);
  const ring=new THREE.Mesh(GEO.ring,MAT.ring);ring.position.y=0.04;ring.visible=false;g.add(ring);
  let spr=null;if(SPRITE_TOK){body.visible=false;cloak.visible=false;flag.visible=false;disc.visible=true;disc.scale.set(1.25,1,1.25);
    const k=spriteKey(a);spr=new THREE.Sprite(spriteMat(k));spr.center.set(0.5,0.06);spr.scale.set(0.42,0.42,1);spr.position.y=0.012;spr.userData.k=k;g.add(spr);}
  g.scale.setScalar(1.5);
  scene.add(g);
  const chip=document.createElement('button');chip.className='achip';chip.style.setProperty('--c',FACTIONS[a.f].color);
  chip.addEventListener('click',e=>{e.stopPropagation();if(performance.now()-suppressClick<400)return;onArmyChip(a.id);});chip.addEventListener('pointerdown',e=>{e.stopPropagation();armyChipDown(e,a.id);});
  labelsEl.appendChild(chip);
  const dust=new THREE.Mesh(DUSTG,DUSTM);dust.position.y=0.02;dust.visible=false;dust.renderOrder=2;g.add(dust);
  const T0={g,sh:tsh,flag,ring,chip,spr,body,cloak,disc,dust,target:new THREE.Vector3(),seed:Math.random()*6};if(MODELS_READY)applyTokModel(T0,a);return T0;
}
const SLOT=[[0.5,0.34],[-0.5,0.34],[0,0.66],[0.56,-0.36],[-0.56,-0.36],[0,-0.68]];
loadModels();
// trockener Platz nach der gezeichneten Küste, nicht nur nach dem gröberen Landraster (v315)
function trocken(x,z,m){if(!isLandTex(x,z))return false;const W=worldAt(x,z);return!W||!W.cd||W.cd(x,z)>(m==null?.8:m);}
function slotPos(pi,k){const c=CAP[pi];let kk=k;for(let q=0;q<SLOT.length;q++){const a=SLOT[(k+q)%SLOT.length],cc=CITY[pi],f=KIT_ON&&KIT[ep()]&&cc&&cc.tier?Math.max(1,(CITY_R[cc.tier]*1.15+0.22)/0.6):1;if(trocken(c.x+a[0]*f,c.z+a[1]*f)){kk=k+q;break;}}const[ox0,oz0]=SLOT[kk%SLOT.length],cc=CITY[pi],f=KIT_ON&&KIT[ep()]&&cc&&cc.tier?Math.max(1,(CITY_R[cc.tier]*1.15+0.22)/0.6):1,ox=ox0*f,oz=oz0*f;const x=c.x+ox,z=c.z+oz;return new THREE.Vector3(x,groundAt(x,z),z);}
let FIGPRE=null;
// Figurenpakete: zuerst das eigene Reich, dann Reiche auf demselben Schauplatz (gestaffelt), fremde Kontinente erst bei Bedarf
function figPreload(){try{if(!S||GFX.q==='leicht')return;if(KF.an()){if(!FIGPRE)setTimeout(objPreload,6000);FIGPRE='kf';try{const c=S.player,sh=shipOf(c,ep());if(sh)mdlNeed(sh);}catch(e){}return;}const k=ep()+'|'+Object.keys(S.fac).length;if(FIGPRE===k)return;FIGPRE=k;
  const need=f=>{try{const fs=figOf(f);for(const x of[fs.s,fs.c,fs.g,fs.a])if(x)mdlNeed(x);const sh=shipOf(f,ep());if(sh)mdlNeed(sh);}catch(e){}};
  need(S.player);let th=null;try{const c=capitalOf(S.player);th=c!=null?PCENTER[c].th:null;}catch(e){}
  const near=Object.keys(S.fac).filter(f=>f!==S.player&&S.fac[f]&&!S.fac[f].dead&&(()=>{try{const c=capitalOf(f);return c!=null&&PCENTER[c].th===th;}catch(e){return false;}})());
  setTimeout(()=>{near.forEach(need);},2500);setTimeout(objPreload,6000);}catch(e){}}
function tokFree(o){try{if(o)o.traverse(x=>{if(x.userData&&x.userData.own&&x.geometry)x.geometry.dispose();});}catch(e){}}
function syncTokens(){needRender=3;figPreload();
  const live=new Set(S?S.armies.map(a=>a.id):[]);
  for(const[id,t]of TOK)if(!live.has(id)){scene.remove(t.g);tokFree(t.mg);t.chip.remove();TOK.delete(id);}
  if(!S)return;
  const by={};S.armies.forEach(a=>{if(a.boat){const t=TOK.get(a.id);if(t){t.g.visible=false;t.chip.style.display='none';}return;}(by[a.p]=by[a.p]||[]).push(a);});
  for(const pi in by)by[pi].sort((a,b)=>a.id-b.id).forEach((a,k)=>{
    let t=TOK.get(a.id);
    const P=posOf(a);let tp;
    if(P){const sameSpot=by[pi].filter(b=>b!==a&&b.id<a.id&&posOf(b)&&Math.hypot(posOf(b).x-P.x,posOf(b).z-P.z)<0.2).length,ox=sameSpot*0.26;tp=new THREE.Vector3(P.x+ox,groundAt(P.x+ox,P.z),P.z);}
    else tp=slotPos(+pi,k);
    if(!t){t=makeToken(a);TOK.set(a.id,t);t.g.position.copy(tp);}
    t.target.copy(tp);
    const mine=a.f===S.player,sel=UI.army===a.id;
    t.ring.visible=sel;const kn=isKnown(a.p);t.g.visible=kn;t.chip.style.display=kn?'':'none';
    t.chip.className='achip'+(sel?' sel':mine&&a.mp>0&&!S.over?' ready':'');
    if(!kn){t.a=a;return;}   // unbekannte Heere: nichts aufbauen
    const ch=`<i style="${cst(a.f)}"></i><span class="num">${a.units.length}</span>${shaken(a)?'<em class="shk" title="Erschüttert">↯</em>':''}${a.fz&&a.f===S.player?'<em class="fzf" title="Feldzug">⚑</em>':''}<small class="pw">${Math.round(armyPower(a))}</small>${compBar(a)}${a.st?`<em class="stc">${STB[a.st]&&LSYM[STB[a.st]]?`<img src="${LSYM[STB[a.st]]}" alt="" style="width:19px;height:19px;display:block">`:STANCES[a.st].ico}</em>`:''}${a.camp!=null?'<em class="campb">⚑</em>':''}`+(mine&&!S.over?`<b class="mpb"><u style="width:${Math.round(clamp(a.mp/maxMP(a),0,1)*100)}%"></u></b>`:'')+(mine&&a.goal!=null?'<em class="gl">➜</em>':'');if(t.ch!==ch){t.ch=ch;t.chip.innerHTML=ch;}
    t.chip.setAttribute('aria-label',`${a.name}, ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'}`);
    if(KF.an()||MODELS_READY||ARMY[ep()])applyTokModel(t,a);
    if(P&&P.face!=null&&t.g.position.distanceToSquared(t.target)<1e-4)t.face=Math.atan2(-Math.cos(P.face),Math.sin(P.face));
    if(t.spr){const k=spriteKey(a);if(k!==t.spr.userData.k){t.spr.material=spriteMat(k);t.spr.userData.k=k;}const im=t.spr.material.map.image;if(im&&im.width)t.spr.scale.set(0.4*im.width/im.height,0.4,1);}
    t.a=a;
  });
}
// Provinz-Beschriftungen
const KARTE_FERN=13,PMARK=[];   // Karte: ab dieser Höhe Provinznamen; je Ort 0 nichts, 1 Provinzhauptstadt, 2 Reichshauptstadt (081c). Hier, weil die Bildschleife schon vor 081c läuft.
const PLAB=PROV_DEF.map((p,i)=>{const el=document.createElement('div');el.className='plabel';el.innerHTML=`<i></i>${esc(p.name)}<b class="dst"></b>`;labelsEl.appendChild(el);return el;});
function dipIco(o){if(!S||o===S.player||o==='frei')return['',''];if(o==='horde'||atWar(S.player,o))return['⚔','war'];const d=dip(S.player,o);if(d.vas===o)return['♛','ally'];if(d.st==='ally')return['🛡','ally'];if(d.trade)return['⚖','trade'];if(d.nap>S.turn)return['✋','nap'];return['🕊','peace'];}
function syncLabels(){PLAB.forEach((el,i)=>{const o=S?S.prov[i].owner:PROV_DEF[i].owner;el.style.setProperty('--c',S?FACTIONS[o].color:'#888');const b=el.lastChild;if(b&&b.classList&&b.classList.contains('dst')){const[t,c]=dipIco(o);if(b.textContent!==t){b.textContent=t;b.className='dst '+c;}}
  let pm='';try{if(S&&S.player&&!S.over){if(postsOf(S.player).some(x=>x.pi===i))pm='has';else if(isKnown(i)&&postsOf(S.player).length<postMax(S.player)&&postSite(S.player,i))pm='can';}}catch(e){}if(el.dataset.pm!==pm){el.dataset.pm=pm;el.classList.toggle('pcan',pm==='can');el.classList.toggle('phas',pm==='has');}});try{provMarken();}catch(e){}}
// Marschweg mit Pfeil und Rundenangabe
const PATHG=new THREE.Group();PATHG.renderOrder=6;scene.add(PATHG);
const PATHMAT=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,opacity:0.95,depthTest:false,depthWrite:false});
const PATHBG=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:'#15110c',transparent:true,opacity:0.55,depthTest:false,depthWrite:false});
const pathLab=document.createElement('div');pathLab.id='pathlab';pathLab.style.visibility='hidden';labelsEl.appendChild(pathLab);
let pathLabPos=null;
// Befehlsblase am Ziel: ein Tipp bestätigt den Marsch oder Angriff, ✕ bricht ab. Liegt über allen Marken und bleibt im sichtbaren Kartenbereich.
const cmdBub=document.createElement('div');cmdBub.id='cmdbub';cmdBub.style.visibility='hidden';labelsEl.appendChild(cmdBub);
let bubPos=null,bubBox=null,undoId=null;
const undoBub=document.createElement('button');undoBub.id='undoBub';undoBub.type='button';undoBub.textContent='↶ Rückgängig';undoBub.style.visibility='hidden';labelsEl.appendChild(undoBub);
undoBub.addEventListener('pointerdown',e=>e.stopPropagation());
undoBub.addEventListener('click',e=>{e.stopPropagation();if(!S||busy)return;undoMove();});
cmdBub.addEventListener('pointerdown',e=>e.stopPropagation());
cmdBub.addEventListener('click',e=>{const b=e.target.closest('[data-bub]');if(!b||!S||busy)return;e.stopPropagation();
  if(b.dataset.bub==='x'){AUDIO.sfx('click');UI.preview=null;UI.previewPt=null;refresh();return;}
  if(b.dataset.bub==='go'&&!b.disabled)bubGo();});
function bubGo(){const a=getArmy(UI.army),pi=UI.preview;if(!a||pi==null||UI.mode!=='move')return;
  if(pi===a.p&&lagert(a)&&a.mp>0&&UI.previewPt&&Math.hypot(UI.previewPt.x-CAP[pi].x,UI.previewPt.z-CAP[pi].z)<=.34){UI.preview=null;UI.previewPt=null;orderMove(a,pi);return;}
  if(pi===a.p){UI.tapPt=UI.previewPt;try{onProvinceTap(pi);}finally{UI.tapPt=null;}return;}
  marchTo(a,pi,UI.previewPt);}
function bubLabel(a,dest,endPt){
  if(dest===a.p&&lagert(a)&&a.mp>0&&endPt&&Math.hypot(endPt.x-CAP[dest].x,endPt.z-CAP[dest].z)<=.34)return{cls:'atk',go:'⚔ Stadt angreifen',sub:FACTIONS[S.prov[dest].owner].name};
  if(dest===a.p){const c=endPt?localCost(a,endPt):1,ok=a.mp>=c;return{cls:ok?'':'atk',go:ok?`↔ Umstellen · ${c} Bewegung`:null,sub:ok?'':`Zu weit · ${c} nötig, ${a.mp} übrig`};}
  const R=reachMap(a),L=R.get(dest);if(!L)return null;
  const o=S.prov[dest].owner,foreign=!L.own,now=L.t===0;
  if(isNeutralFor(a.f,dest)&&now)return{cls:'later',go:'➜ Einrücken',sub:`Gebiet von ${FACTIONS[o].name}`};
  if(foreign&&now){let sub='';
    if(o!=='frei'&&o!=='horde'&&!atWar(a.f,o))sub='Bedeutet Krieg mit '+FACTIONS[o].name;
    else try{const cx=startAttackCtx(a,dest),att=cx.res.att,def=cx.res.def,pct=Math.round(clamp(att/(att+def),0.03,0.97)*100),[ot]=oddsText(att/Math.max(1,def));sub=`Aussicht ${pct} % · ${ot}`;const X=eroPlan(dest,a.f);if(X&&X.frei.length)sub=`Aussicht ${pct} % · befreit ${eroZahl(X.frei.length)}`;else if(X&&X.mit.length)sub=`Aussicht ${pct} % · ${eroZahl(X.mit.length)} ${X.mit.length===1?'fällt':'fallen'} mit`;}catch(e){}
    if(feindland(a.f,dest)){const imLand=endPt&&Math.hypot(endPt.x-CAP[dest].x,endPt.z-CAP[dest].z)>.34;return imLand?{cls:'later',go:'➜ Hier lagern',sub:`Feindesland · ${sub}`,atk:1}:{cls:'atk',go:'⚔ Stadt angreifen',sub,lag:1};}
    return{cls:'atk',go:'⚔ Angreifen',sub};}
  if(now)return{cls:'',go:'➜ Marschieren',sub:'Ankunft diese Runde'};
  return{cls:'later',go:'⚑ Marschziel setzen',sub:`Ankunft ${turnsTxt(L.t)}${foreign?' · danach Angriff':''}`};}
function bubSet(a,dest,endPt){const B=bubLabel(a,dest,endPt);if(!B){bubPos=null;cmdBub.style.visibility='hidden';return;}
  cmdBub.className=B.cls;
  cmdBub.innerHTML=`<button type="button" class="bgo" data-bub="go"${B.go?'':' disabled'}><b>${esc(B.go||'Nicht möglich')}</b>${B.sub?`<small>${esc(B.sub)}</small>`:''}</button><button type="button" class="bx" data-bub="x" aria-label="Abbrechen">✕</button>`;
  const c=dest===a.p&&endPt?{x:endPt.x,y:groundAt(endPt.x,endPt.z)+0.3,z:endPt.z}:{x:CAP[dest].x,y:CAP[dest].hd+0.32,z:CAP[dest].z};
  bubPos=c;cmdBub.style.visibility='';try{camera.updateMatrixWorld();}catch(e){}
  // sichtbaren Bereich einmal je Neuzeichnen bestimmen: unter der Kopfleiste, neben dem Blatt
  try{const t=$('#top'),tb=t&&!t.hidden?t.getBoundingClientRect().bottom:0,sh=$('#sheet'),sr=sh&&!sh.hidden&&!sh.classList.contains('collapsed')?sh.getBoundingClientRect():null,hi=$('#hint'),hr=hi&&!hi.hidden?hi.getBoundingClientRect():null;bubBox={top:tb+6,hr:hr&&hr.width>0?hr:null,sr:sr&&sr.width>0?sr:null,w:cmdBub.offsetWidth,h:cmdBub.offsetHeight};}catch(e){bubBox=null;}
  try{placeBub();}catch(e){}}
// Heer-Marken: liegen mehrere Marken auf dem Bildschirm übereinander, fächern sie nebeneinander auf (Reihen zu höchstens 4)
function placeChips(){const L=[];
  for(const t2 of TOK.values()){const el=t2.chip;if(el.style.display==='none'||!t2.g.visible){el.style.visibility='hidden';continue;}const p=t2.g.position;
    V.set(p.x,p.y+(t2.shad?0.6:0.55),p.z).project(camera);if(V.z>1||V.x<-1.2||V.x>1.2||V.y<-1.2||V.y>1.2){el.style.visibility='hidden';continue;}
    L.push({el,id:t2.a?t2.a.id:0,x:(V.x+1)/2*innerWidth,y:(1-V.y)/2*innerHeight,w:el.offsetWidth||56});}
  const n=L.length,par=L.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i])),ov=(a,b,ax,ay,bx,by)=>Math.abs(ay-by)<30&&Math.abs(ax-bx)<(a.w+b.w)/2+4;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(ov(L[i],L[j],L[i].x,L[i].y,L[j].x,L[j].y))par[f(i)]=f(j);
  const lay=()=>{const G={};L.forEach((o,i)=>{(G[f(i)]=G[f(i)]||[]).push(o);});
    for(const k in G){const g=G[k];if(g.length===1){g[0].sx=g[0].x;g[0].sy=g[0].y;g[0].stk=false;continue;}
      g.sort((a,b)=>a.id-b.id);const cx=g.reduce((s,o)=>s+o.x,0)/g.length,cy=Math.max(...g.map(o=>o.y)),R=4;
      for(let r=0;r*R<g.length;r++){const row=g.slice(r*R,r*R+R),W=row.reduce((s,o)=>s+o.w,0)+6*(row.length-1);let x=cx-W/2;
        for(const o of row){o.sx=x+o.w/2;o.sy=cy-r*36;o.stk=true;x+=o.w+6;}}}};
  // Auffächern kann neue Überschneidungen mit Nachbarn erzeugen: dann Gruppen zusammenlegen und neu legen (höchstens 3 Durchgänge)
  for(let it=0;it<3;it++){lay();let ch=false;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(f(i)!==f(j)&&ov(L[i],L[j],L[i].sx,L[i].sy,L[j].sx,L[j].sy)){par[f(i)]=f(j);ch=true;}if(!ch)break;if(it===2)lay();}
  for(const o of L){o.el.classList.toggle('stk',!!o.stk);o.el.style.visibility='';o.el.style.transform=`translate(${o.sx.toFixed(1)}px,${o.sy.toFixed(1)}px) translate(-50%,-100%)`;}
}
// Hinweisfeld: weicht aus, wenn es das gewählte Heer, die Befehlsblase oder das Ziel verdecken würde
function placeHint(){const h=$('#hint');if(!h||h.hidden||KPMQ.matches){if(h)h.classList.remove('hl');return;}
  const keep=[];const a=UI.army!=null&&S?TOK.get(UI.army):null;
  const pt=(x,y,z,r)=>{V.set(x,y,z).project(camera);if(V.z<=1)keep.push({x:(V.x+1)/2*innerWidth,y:(1-V.y)/2*innerHeight,r});};
  if(a&&a.g.visible){const p=a.g.position;pt(p.x,p.y+0.15,p.z,44);pt(p.x,p.y+0.55,p.z,36);}
  if(UI.previewPt)pt(UI.previewPt.x,UI.previewPt.y||0,UI.previewPt.z,30);
  try{if(cmdBub.style.visibility!=='hidden'){const b=cmdBub.getBoundingClientRect();if(b.width)keep.push({x:b.left+b.width/2,y:b.top+b.height/2,r:Math.max(b.width,b.height)/2});}}catch(e){}
  const r=h.getBoundingClientRect(),w=r.width,ht=r.height,left=h.classList.contains('hl');
  if(!left)h._rx=r.right;const rx=h._rx!=null?h._rx-w:innerWidth-w-12;
  const hit=x=>keep.some(k=>k.x+k.r>x&&k.x-k.r<x+w&&k.y+k.r>r.top&&k.y-k.r<r.top+ht);
  const hitR=hit(left?rx:r.left),hitL=hit(12);
  if(!left&&hitR&&!hitL)h.classList.add('hl');else if(left&&!hitR)h.classList.remove('hl');}
function placeUndo(){const t=undoId!=null&&!BATTLE?TOK.get(undoId):null;if(t&&t.g.visible){const p=t.g.position;placeEl(undoBub,p.x,p.y+(t.shad?0.6:0.55),p.z,-34);}else undoBub.style.visibility='hidden';}
function placeBub(){if(!bubPos){cmdBub.style.visibility='hidden';return;}V.set(bubPos.x,bubPos.y,bubPos.z).project(camera);if(V.z>1){cmdBub.style.visibility='hidden';return;}
  cmdBub.style.visibility='';const B=bubBox||{top:60,w:cmdBub.offsetWidth,h:cmdBub.offsetHeight};const w=B.w||200,h=B.h||50,m=8;
  let x=(V.x+1)/2*innerWidth-w/2,y=(1-V.y)/2*innerHeight-h-14;
  x=clamp(x,m,innerWidth-w-m);y=clamp(y,B.top,innerHeight-h-m);
  const r=B.sr;if(r&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top){const L=r.left-w-m,Rr=r.right+m;
    if(L>=m&&(Rr+w>innerWidth-m||Math.abs(L-x)<=Math.abs(Rr-x)))x=L;else if(Rr+w<=innerWidth-m)x=Rr;else y=Math.max(B.top,r.top-h-m);}
  const q=B.hr;if(q&&x<q.right&&x+w>q.left&&y<q.bottom&&y+h>q.top){if(q.bottom+6+h<=innerHeight-m)y=q.bottom+6;else if(q.left-w-m>=m)x=q.left-w-m;}
  cmdBub.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;}
function ribbon(pts,cols,w,mat,ro){
  const n=pts.length,pos=new Float32Array((n*2+3)*3),col=new Float32Array((n*2+3)*3),idx=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,P=pts[i],c=cols[i];
    pos.set([P.x+nx,P.y,P.z+nz,P.x-nx,P.y,P.z-nz],i*6);col.set([c.r,c.g,c.b,c.r,c.g,c.b],i*6);if(i<n-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  const A=pts[n-2],B=pts[n-1],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,c=cols[n-1],o=n*6,hw=w*2.6,hl=w*4.2;
  pos.set([B.x-uz*hw,B.y,B.z+ux*hw,B.x+uz*hw,B.y,B.z-ux*hw,B.x+ux*hl,B.y,B.z+uz*hl],o);col.set([c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b],o);idx.push(n*2,n*2+2,n*2+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,mat);m.renderOrder=ro;m.frustumCulled=false;PATHG.add(m);
}
function syncPath(){
  while(PATHG.children.length){const m=PATHG.children.pop();m.geometry.dispose();}
  pathLabPos=null;pathLab.style.visibility='hidden';needRender=3;bubPos=null;cmdBub.style.visibility='hidden';
  undoId=null;try{if(S&&undoValid())undoId=UNDO.cur;}catch(e){}try{placeUndo();}catch(e){}
  if(!S)return;const a=getArmy(UI.army);if(!a||a.f!==S.player)return;
  const isPv=UI.mode==='move'&&UI.preview!=null;
  try{if(UI.mode!=='move')fzDraw(a);}catch(e){}
  const dest=UI.mode==='move'&&UI.preview!=null?UI.preview:a.goal;if(dest==null)return;
  const endPt=UI.mode==='move'&&UI.preview!=null?UI.previewPt:a.goalPt;
  if(dest===a.p){const tok0=TOK.get(a.id);if(!endPt||!tok0)return;const c=localCost(a,endPt),ok=a.mp>=c,A=tok0.target,L0=Math.hypot(endPt.x-A.x,endPt.z-A.z),end=Math.max(0.4,1-0.3/Math.max(0.01,L0)),col=new THREE.Color(ok?'#8fd16a':'#e0573f'),pts=[],cols=[];
    for(let i=0;i<=14;i++){const u=i/14*end,x=A.x+(endPt.x-A.x)*u,z=A.z+(endPt.z-A.z)*u;pts.push(new THREE.Vector3(x,groundAt(x,z)+0.05,z));cols.push(col);}
    ribbon(pts,pts.map(()=>new THREE.Color('#15110c')),0.062,PATHBG,6);ribbon(pts,cols,0.038,PATHMAT,7);
    if(isPv){bubSet(a,dest,endPt);return;}
    pathLab.className=ok?'':'atk';pathLab.textContent=ok?`Umstellen · ${c} Bewegung`:`Zu weit · ${c} nötig, ${a.mp} übrig`;pathLabPos={x:endPt.x,y:groundAt(endPt.x,endPt.z)+0.3,z:endPt.z};pathLab.style.visibility='';return;}
  const R=reachMap(a),L=R.get(dest);if(!L)return;
  const nodes=[a.p,...pathTo(R,dest)],tok=TOK.get(a.id),pts=[],cols=[];
  const GC=new THREE.Color('#8fd16a'),YC=new THREE.Color('#f0cf6a'),RC=new THREE.Color('#e0573f');
  for(let k=0;k+1<nodes.length;k++){
    const last=k+2===nodes.length,A=k===0&&tok?tok.target:CAP[nodes[k]],B=last&&endPt&&ptIn(nodes[k+1],endPt)?endPt:CAP[nodes[k+1]],l=R.get(nodes[k+1]);
    const col=!l.own?(l.t===0?RC:YC):l.t===0?GC:YC,sea=isSeaLink(nodes[k],nodes[k+1]);
    const dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),n=Math.max(8,Math.ceil(len/0.1)),ox=-dz*0.1,oz=dx*0.1,end=last?Math.max(0.5,1-0.32/len):1;
    for(let i=k===0?0:1;i<=n;i++){const u=i/n*end,bend=Math.sin(u*Math.PI),x=A.x+dx*u+ox*bend,z=A.z+dz*u+oz*bend;
      pts.push(new THREE.Vector3(x,(sea?0.05+bend*0.3:groundAt(x,z))+0.05,z));cols.push(col);}
  }
  if(pts.length<2)return;
  ribbon(pts,pts.map(()=>new THREE.Color('#15110c')),0.062,PATHBG,6);ribbon(pts,cols,0.038,PATHMAT,7);
  const foreign=!L.own,atk=foreign&&L.t===0;
  if(isPv){bubSet(a,dest,endPt);return;}
  pathLab.className=atk?'atk':L.t>0?'later':'';
  pathLab.textContent=atk?'Angriff':L.t===0?'Diese Runde':L.t===1?'Nächste Runde':`${L.t} Runden`;
  const c=CAP[dest];pathLabPos={x:c.x,y:c.hd+0.32,z:c.z};pathLab.style.visibility='';
}


// Kamera
const CAM={tx:0,tz:0,d:16,pitch:0.98,th:0,b:{x0:-18,x1:25,z0:-22.5,z1:9,d0:5,d1:34}};
function theaterBounds(ti){const T=THEATERS[ti];return{x0:T.X0+1,x1:T.X0+T.MW-1,z0:T.Z0+1.3,z1:T.Z0+T.MH-1,d0:1.7,d1:ti===0?40*MS:Math.max(20*MS,T.MH*0.8)};}
function setTheater(ti,center){if(THEATERS[ti].ep>ep()&&S)return;if(S&&S.conts&&Object.keys(CONT_TH).some(k=>S.conts[k]===false&&CONT_TH[k]===ti))return;CAM.th=ti;CAM.b=theaterBounds(ti);
  if(center||thOfXZ(CAM.tx,CAM.tz)!==ti){let c=null;if(S){const own=provsOf(S.player).filter(i=>PCENTER[i].th===ti);if(own.length)c=CAP[capitalOf(S.player)!=null&&PCENTER[capitalOf(S.player)].th===ti?capitalOf(S.player):own[0]];}
    const T=THEATERS[ti];CAM.tx=c?c.x:T.X0+T.MW/2;CAM.tz=c?c.z+0.6:T.Z0+T.MH/2;CAM.d=Math.min(CAM.d,CAM.b.d1);camTween=null;}
  clampCam();updateTheaterUI();needRender=3;}
// Ein ferner Kontinent erscheint erst, wenn man ihn kennt: eigenes Land, entdeckte Provinz oder ab dem Hochmittelalter (Fernhandel)
function thBekannt(i){if(!S||THEATERS[i].ep>0||ep()>=2||CAM.th===i)return true;const me=S.player;return S.prov.some((P,k)=>PCENTER[k].th===i&&isAct(k)&&(P.owner===me||S.known&&S.known[k]));}
function updateTheaterUI(){const el=$('#thSel');if(!el)return;const off=S&&S.conts?Object.keys(CONT_TH).filter(k=>S.conts[k]===false).map(k=>CONT_TH[k]):[];const av=THEATERS.map((T,i)=>i).filter(i=>THEATERS[i].ep<=ep()&&!off.includes(i)&&thBekannt(i));el.hidden=!S||av.length<2;
  el.innerHTML=av.map(i=>`<button data-th="${i}" class="${CAM.th===i?'on':''}">${THEATERS[i].name}</button>`).join('');}
CAM.b=theaterBounds(0);
const BCAM={tx:0,tz:10,d:50,pitch:0.86,b:{x0:-34,x1:34,z0:-28,z1:34,d0:10,d1:90}};
let CV=CAM;
let lastCk='',needRender=5,lastWave=0;
function clampCam(){const b=CV.b;CV.d=clamp(CV.d,b.d0,b.d1);const m=CV===CAM?Math.min(CV.d*0.3,(b.z1-b.z0)/2-0.1):0,mx=CV===CAM?Math.min(CV.d*0.12,(b.x1-b.x0)/2-0.1):0;CV.tx=clamp(CV.tx,b.x0+mx,b.x1-mx);CV.tz=clamp(CV.tz,b.z0+m,b.z1);}
let CAMGY=0,SZN=null;function applyCam(){if(SZN&&CV===CAM){SZN.bild();return;}const C=CV,pt=C===CAM?0.74+0.34*clamp((C.d-5)/25,0,1):C.pitch,h=C.d*Math.cos(pt),y=C.yaw||0;
  // Kamera folgt dem Gelände: im Hochland nicht in den Berg tauchen
  let gy=0;if(C===CAM){try{gy=Math.max(0,heightAt(C.tx,C.tz))*clamp(1.4-C.d/12,0,1);}catch(e){}CAMGY+=(gy-CAMGY)*(Math.abs(gy-CAMGY)>0.6?1:0.25);if(Math.abs(gy-CAMGY)>0.002)needRender=Math.max(needRender,2);gy=CAMGY;}
  camera.position.set(C.tx+h*Math.sin(y),C.d*Math.sin(pt)+gy,C.tz+h*Math.cos(y));camera.lookAt(C.tx,gy,C.tz);}
// Liegt rechts das Blatt über der Karte, das Ziel in die Mitte des freien Kartenbereichs rücken (sonst landet z. B. Rom unter dem Blatt)
function sheetShift(d){try{const el=document.getElementById('sheet');if(!el||el.hidden)return 0;const r=el.getBoundingClientRect(),W=innerWidth;if(r.width<40||r.height<innerHeight*0.45)return 0;const li=r.right<W*.55;if(!li&&r.left<W*0.45)return 0;const px=li?-r.right/2:(W-r.left)/2;return px/W*2*d*Math.tan(21*Math.PI/180)*(camera.aspect||W/innerHeight)*Math.cos(CAM.yaw||0);}catch(e){return 0;}}
function focusProv(pi,d){const c=CAP[pi],th=PCENTER[pi].th;if(th!==CAM.th){CAM.th=th;CAM.b=theaterBounds(th);CAM.tx=c.x;CAM.tz=c.z+0.6;updateTheaterUI();}const dd=Math.min(d||CAM.d,CAM.b.d1);camTween={tx:c.x+sheetShift(dd),tz:c.z+0.6,d:dd};}
let camTween=null;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

// Eingabe nach Total-War-Vorbild:
// Ein Finger: schwenken · vom Heer aus ziehen = Marschweg zeichnen · Schlacht: von gewählter Einheit ziehen = Weg,
// über eigene Einheiten ziehen = auswählen, auf freiem Boden halten und ziehen = Frontlinie · Halten = Info
// Zwei Finger: zoomen und drehen
const ptrs=new Map();let drag=null,holdT=null,suppressClick=0;
const gestSvg=$('#gest'),gestLine=$('#gestLine'),gestDots=$('#gestDots');
function gestDraw(pts,col,dots){if(!gestLine)return;gestSvg.style.display=pts?'block':'none';if(!pts){gestDots.innerHTML='';return;}gestLine.setAttribute('points',pts.map(p=>p[0].toFixed(0)+','+p[1].toFixed(0)).join(' '));gestLine.setAttribute('stroke',col||'#e4b86c');gestDots.innerHTML=(dots||[]).map(d=>`<rect x="${(d[0]-9).toFixed(0)}" y="${(d[1]-5).toFixed(0)}" width="18" height="10" rx="2" transform="rotate(${(d[2]||0).toFixed(0)} ${d[0].toFixed(0)} ${d[1].toFixed(0)})"/>`).join('');}
function screenGround(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const hit=BATTLE?ray.intersectObject(BATTLE.ground)[0]:ray.intersectObjects(TERRAIN_MESHES.filter(m=>m.parent&&m.parent.visible))[0];return hit?hit.point:null;}
function holdInfo(x,y,html){const el=$('#holdCard');if(!el)return;if(!html){el.hidden=true;return;}el.innerHTML=html;el.hidden=false;const w=el.offsetWidth,h=el.offsetHeight;el.style.left=clamp(x-w/2,8,innerWidth-w-8)+'px';el.style.top=clamp(y-h-34,8,innerHeight-h-8)+'px';}
function holdAt(x,y){
  if(BATTLE){const u=pickUnit(x,y);if(!u)return false;
    holdInfo(x,y,`<b>${esc(u.name)}</b><span>${FACTIONS[u.f].name}</span><span>${Math.round(u.men)} von ${u.maxMen} Mann · Moral ${Math.round(u.morale)}</span><span>${{idle:'bereit',move:'marschiert',fight:'im Kampf',routing:'flieht',fled:'geflohen'}[u.state]||u.state}${u.reinf?' · Verstärkung':''}</span>`);return true;}
  if(!S)return false;const p=screenGround(x,y);if(!p)return false;const id=pidAt(p.x,p.z);
  if(id>=NOPB){holdInfo(x,y,id===SEA?'<b>Meer</b>':`<b>${id-NOPB>ep()?'Unerschlossenes Land':'Unbewohntes Land'}</b>`);return true;}
  const P=S.prov[id],d=PROV_DEF[id];
  if(!isAct(id)){holdInfo(x,y,`<b>${esc(d.name)}</b><span>Öffnet sich in der Epoche ${esc(EPOCHS[d.ep].name)}</span>`);return true;}
  if(!isKnown(id)){holdInfo(x,y,`<b>Unerforschtes Land</b>`);return true;}
  const ar=armiesAt(id);
  holdInfo(x,y,`<b>${esc(d.name)}</b><span>${esc(FACTIONS[P.owner].name)} · ${esc(d.city)}</span><span>Garnison ${P.gar} · ${TER[pter(id)].n}</span>${ar.map(a=>`<span>${esc(a.name)}: ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'}, ${armyMen(a)} Mann</span>`).join('')}${MAPMODE!=='pol'?'<hr class="vih">'+viewInfo(id):''}`);return true;
}
function startDrag(x,y,extra){
  drag=Object.assign({x0:x,y0:y,t0:performance.now(),moved:false,pinch:false,mode:null,cand:'pan',pts:[[x,y]]},extra||{});
  if(BATTLE&&!extra){const u=pickUnit(x,y);if(u&&u.side===0&&active(u)&&u.state!=='routing'){drag.unit=u;drag.cand=BATTLE.sel.has(u)?'path':'lasso';}}
  clearTimeout(holdT);holdT=setTimeout(()=>{if(!drag||drag.moved||drag.pinch||ptrs.size>1)return;
    if(BATTLE&&drag.cand==='pan'&&selList().length){drag.mode='front';drag.cand='front';navigator.vibrate&&navigator.vibrate(12);bmsg('Frontlinie ziehen');return;}
    if(drag.cand==='pan'||drag.cand==='lasso'||drag.cand==='path'){if(holdAt(drag.x0,drag.y0)){drag.mode='hold';}}},430);
}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1){let fig=null;
    // Ausgewähltes eigenes Heer an der Figur ziehen = marschieren; Antippen bleibt Antippen
    if(!BATTLE&&S&&!busy&&!S.over)try{const aid=armyFigAt(e.clientX,e.clientY,e.pointerType==='mouse'?0:34,true),a=aid!=null?getArmy(aid):null;if(a&&a.f===S.player&&a.mp>0)fig=aid;}catch(err){}   // jedes eigene Heer, auch ohne vorherige Auswahl (Spieltest 23.12.)
    if(fig!=null)startDrag(e.clientX,e.clientY,{cand:'march',aid:fig,fig:true});else startDrag(e.clientX,e.clientY);drag.t0=e.timeStamp;}
  else if(drag){drag.pinch=true;drag.moved=true;drag.mode='pinch';gestDraw(null);}
  camTween=null;});
function armyChipDown(e,id){
  if(!S||busy||BATTLE)return;const a=getArmy(id);if(!a||a.f!==S.player||a.mp<=0||S.over)return;
  try{canvas.setPointerCapture(e.pointerId);}catch(x){}ptrs.clear();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  startDrag(e.clientX,e.clientY,{cand:'march',aid:id,chip:true});drag.t0=e.timeStamp;
}
function lassoPick(x0,y0,x1,y1){const B=BATTLE;for(const u of B.units){if(u.side!==0||!active(u)||u.state==='routing')continue;
  V.set(u.x,gh(u.x,u.z)+0.6,u.z).project(camera);const sx=(V.x+1)/2*innerWidth,sy=(1-V.y)/2*innerHeight;
  const vx=x1-x0,vy=y1-y0,L=vx*vx+vy*vy||1,t=clamp(((sx-x0)*vx+(sy-y0)*vy)/L,0,1),d=Math.hypot(x0+vx*t-sx,y0+vy*t-sy);if(d<34&&!B.sel.has(u)){B.sel.add(u);updateBUI();}}}
function frontSlots(){const n=selList().length,[a,b]=[drag.pts[0],drag.pts[drag.pts.length-1]];const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  return Array.from({length:n},(_,k)=>{const t=(k+0.5)/n;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ang];});}
function gestMove(e){
  const p=ptrs.get(e.pointerId);if(!p||!drag)return;
  if(ptrs.size===1){
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>8){drag.moved=true;if(drag.mode!=='hold')drag.mode=drag.mode||drag.cand;holdInfo(0,0,null);
      if(drag.mode==='lasso'){BATTLE.sel.clear();BATTLE.sel.add(drag.unit);updateBUI();}
      if(drag.mode==='march'){if(UI.army!==drag.aid||UI.mode!=='move')selectArmy(drag.aid);document.body.classList.add('zieht');}}
    if(drag.mode==='hold'){holdAt(e.clientX,e.clientY);}
    else if(drag.mode==='pan'){const k=2*CV.d*Math.tan(camera.fov*Math.PI/360)/innerHeight,cy=Math.cos(CV.yaw||0),sy=Math.sin(CV.yaw||0);CV.tx-=(dx*cy+dy*1.22*sy)*k;CV.tz-=(-dx*sy+dy*1.22*cy)*k;clampCam();}
    else if(drag.moved){const last=drag.pts[drag.pts.length-1];if(Math.hypot(e.clientX-last[0],e.clientY-last[1])>6)drag.pts.push([e.clientX,e.clientY]);
      if(drag.mode==='lasso'){lassoPick(last[0],last[1],e.clientX,e.clientY);gestDraw(drag.pts,'#9fdc7c');}
      else if(drag.mode==='front'){drag.pts=[drag.pts[0],[e.clientX,e.clientY]];gestDraw(drag.pts,'#e4b86c',frontSlots());}
      else if(drag.mode==='path')gestDraw(drag.pts,'#e4b86c');
      else if(drag.mode==='march'){gestDraw(drag.pts,'#e4b86c');const g=screenGround(e.clientX,e.clientY),a=getArmy(drag.aid);
        if(g&&a){const id=pidAt(g.x,g.z);if(id<NOPB&&(id===a.p||reachMap(a).has(id))){const neu=id!==UI.preview;UI.previewPt={x:g.x,y:g.y,z:g.z};if(neu){UI.preview=id;refresh();}}}}}
  }else if(ptrs.size===2){
    const ids=[...ptrs.keys()],o=ptrs.get(ids[0]===e.pointerId?ids[1]:ids[0]);
    const before=Math.hypot(p.x-o.x,p.y-o.y),after=Math.hypot(e.clientX-o.x,e.clientY-o.y);
    if(before>10){CV.d*=before/after;
      const a0=Math.atan2(p.y-o.y,p.x-o.x),a1=Math.atan2(e.clientY-o.y,e.clientX-o.x);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
      if(Math.abs(da)<0.3)CV.yaw=(CV.yaw||0)+da;clampCam();updateNorth();}
  }
  p.x=e.clientX;p.y=e.clientY;
}
// Tipp auf den abgelegten Zielpunkt bestätigt den Marsch, auch wenn dort ein Schild oder eine Figur steht
function zielTipp(x,y){if(BATTLE||!S||busy)return false;if(performance.now()-BEST_T<450)return true;const a=getArmy(UI.army),q=UI.previewPt;if(!a||a.f!==S.player||UI.mode!=='move'||UI.preview==null||!q||!UI.gelegt)return false;
  const v=new THREE.Vector3(q.x,q.y!=null?q.y:0.05,q.z).project(camera);if(Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)>36)return false;UI.gelegt=0;bubGo();return true;}
function gestEnd(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(ptrs.size>0||!drag)return;clearTimeout(holdT);
  const d=drag;drag=null;gestDraw(null);holdInfo(0,0,null);document.body.classList.remove('zieht');
  if(e.type==='pointercancel'){suppressClick=performance.now();if(d.mode==='march'){UI.preview=null;refresh();}return;}
  if(d.mode==='hold'){suppressClick=performance.now();return;}
  if(!d.moved&&!d.pinch&&zielTipp(e.clientX,e.clientY)){suppressClick=performance.now();return;}
  if(!d.moved&&!d.pinch){if(d.chip){suppressClick=performance.now();if(e.timeStamp-d.t0<700)onArmyChip(d.aid);return;}if((d.cand!=='march'||d.fig)&&e.timeStamp-d.t0<600)tapAt(e.clientX,e.clientY);return;}
  if(d.mode==='march'){suppressClick=performance.now();const a=getArmy(d.aid),g=screenGround(e.clientX,e.clientY);if(!a||!g)return;const id=pidAt(g.x,g.z);
    if(id>=NOPB||id!==a.p&&!reachMap(a).has(id)){toast(id>=NOPB?'Dort kann kein Heer stehen.':'Dieses Ziel ist zu weit entfernt.');UI.preview=null;UI.previewPt=null;refresh();return;}
    {const z=vereinZiel(a,e.clientX,e.clientY,id);if(z){UI.mode='army';UI.army=a.id;UI.preview=null;UI.previewPt=null;refresh();vereinFrage(a,z,{x:g.x,z:g.z});return;}delete a.verein;}
    UI.mode='move';UI.army=a.id;UI.preview=id;UI.previewPt={x:g.x,y:g.y,z:g.z};UI.gelegt=1;AUDIO.sfx('click');refresh();for(const ms of[220,900])setTimeout(()=>{const q=UI.previewPt;if(!q||!UI.gelegt||camTween)return;const v=new THREE.Vector3(q.x,q.y||0,q.z).project(camera),X=(v.x+1)/2*innerWidth,Y=(1-v.y)/2*innerHeight;if([[0,0],[28,0],[-28,0],[0,28],[0,-28]].some(([a1,b1])=>{const o=document.elementFromPoint(X+a1,Y+b1);return!o||o!==canvas&&!o.closest('#cmdbub,.achip');}))camTween={tx:CAM.tx+(q.x-CAM.tx)*.55,tz:CAM.tz+(q.z-CAM.tz)*.35,d:CAM.d};},ms);   // Ziel unter Menü oder Tafel abgelegt: Karte schiebt es ins Freie
    if(!UI.ziehTip){UI.ziehTip=1;toast('Doppelt antippen bestätigt den Marsch, ✕ bricht ab.');}return;}   // abgelegt, noch nicht marschiert: Bestätigen über Doppeltipp oder Sprechblase
  if(d.mode==='path'){const w=d.pts.map(q=>screenGround(q[0],q[1])).filter(Boolean);if(w.length>1)orderPath(w);return;}
  if(d.mode==='front'){const A=screenGround(d.pts[0][0],d.pts[0][1]),Bp=screenGround(d.pts[d.pts.length-1][0],d.pts[d.pts.length-1][1]);if(A&&Bp)orderFront(A,Bp);return;}
  if(d.mode==='lasso'){const n=selList().length;bmsg(`${n} ${n===1?'Einheit':'Einheiten'} gewählt`);return;}
}
addEventListener('pointermove',gestMove);addEventListener('pointerup',gestEnd);addEventListener('pointercancel',gestEnd);
canvas.addEventListener('wheel',e=>{e.preventDefault();CV.d*=1+e.deltaY*0.0012;clampCam();camTween=null;},{passive:false});
function updateNorth(){const b=$('#northBtn');if(!b||!b.style)return;const y=CV.yaw||0;b.hidden=Math.abs(y)<0.04;const sv=b.querySelector('svg');if(sv)sv.style.transform=`rotate(${(-y*180/Math.PI).toFixed(1)}deg)`;}

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function armyFigAt(x,y,weit,eigen){if(!S)return null;let best=null,bd=1e9;const P0=new THREE.Vector3();
  for(const[id,t]of TOK){const A0=getArmy(id);if(!t.g.visible||!A0)continue;const p=t.g.position;
    P0.set(p.x,p.y,p.z).project(camera);if(P0.z>1)continue;const ax=(P0.x+1)/2*innerWidth,ay=(1-P0.y)/2*innerHeight;
    P0.set(p.x,p.y+0.42,p.z).project(camera);const bx=(P0.x+1)/2*innerWidth,by=(1-P0.y)/2*innerHeight;
    const vx=bx-ax,vy=by-ay,L=vx*vx+vy*vy||1,k=clamp(((x-ax)*vx+(y-ay)*vy)/L,0,1),d=Math.hypot(ax+vx*k-x,ay+vy*k-y);
    const r=Math.max(clamp(Math.sqrt(L)*0.45,16,34),weit&&(id===UI.army||eigen&&A0.f===S.player)?weit:0);if(d<r&&d<bd){bd=d;best=id;}}
  return best;}
let BEST_T=0;function tapAt(x,y){
  if(performance.now()-BEST_T<450)return;   // zweiter Tipp eines Doppeltipps, der den Marsch bestätigt hat
  if(BATTLE){battleTap(x,y);return;}
  if(!S||busy)return;
  ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const hit=ray.intersectObjects(TERRAIN_MESHES.filter(m=>m.parent&&m.parent.visible))[0],id=hit?pidAt(hit.point.x,hit.point.z):SEA;
  if(UI.mode==='fsail'){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl&&hit){fleetSailTap(fl,hit.point.x,hit.point.z);return;}}
  if(UI.fpv||FPV.children.length){UI.fpv=null;fleetPreview(null);}
  // Figur getroffen? Heere auch dann antippen können, wenn die Figur über eine Provinzgrenze ragt oder in fremdem Land steht
  {const aid=armyFigAt(x,y);if(aid!=null){const t=TOK.get(aid);UI.tapPt=t?{x:t.target.x,z:t.target.z}:null;onArmyChip(aid);UI.tapPt=null;return;}}
  if(id===SEA){UI.sel=null;UI.army=null;UI.preview=null;UI.previewPt=null;UI.mode='idle';refresh();return;}
  if(id>=NOPB){toast(id-NOPB>ep()?`Dieses Land öffnet sich ${EPOCHS[id-NOPB].gen?'in der Epoche '+EPOCHS[id-NOPB].gen.replace(/^(der|des) /,''):'später'}.`:'Unbewohntes Land.');return;}
  if(!isAct(id)){toast(`${PROV_DEF[id].name} öffnet sich mit der Epoche ${EPOCHS[PROV_DEF[id].ep].gen.replace(/^(der|des) /,'')}.`);return;}
  if(!isKnown(id)&&!(UI.mode==='move'&&getArmy(UI.army))&&!landTapOk(id)){toast('Unerforschtes Land. Wähle ein Heer und Marschieren, um es zu erkunden.');return;}
  UI.tapPt=hit?{x:hit.point.x,z:hit.point.z}:null;
  onProvinceTap(id);UI.tapPt=null;if(MAPMODE==='dip'&&UI.mode!=='move')try{const o=S.prov[id].owner;if(o&&o!=='frei'&&knows(o)&&S.fac[o])setDipView(o);}catch(e){}if(MAPMODE!=='pol'&&UI.mode!=='move')try{viewTapInfo(x,y,id);}catch(e){}
}

const V=new THREE.Vector3();
function placeEl(el,x,y,z,dy){V.set(x,y,z).project(camera);if(V.z>1||V.x<-1.2||V.x>1.2||V.y<-1.2||V.y>1.2){el.style.visibility='hidden';return;}el.style.visibility='';const sx=(V.x+1)/2*innerWidth,sy=(1-V.y)/2*innerHeight;el.style.transform=`translate(${sx.toFixed(1)}px,${(sy+(dy||0)).toFixed(1)}px) translate(-50%,-100%)`;}
// ---------- Leben auf der Karte: Vogelschwärme, Rauch über Städten, Wolken in der Fernsicht ----------
const AMB=(()=>{const g=new THREE.Group();g.renderOrder=3;
  // Vogel: zwei Flügel als flaches V, Flügelschlag über die Y-Skalierung
  // Vögel: Rumpf, Kopf, Schnabel, Schwanz und zweigliedrige Flügel; 5 Flügelstellungen je Art (Möwe, Krähe), Spannweite 1, vorn = +x
  const NB=64,BIRDF=[[0.62,0.35],[0.15,0.05],[-0.35,-0.2],[-0.6,-0.4],[0.08,-0.02]];
  const birdGeo=(sp,fr)=>{const T3=THREE,A={P:[],N:[],C:[]},col=(c)=>new T3.Color(c);const W=sp?col('#f2f2ee'):col('#2c2a28'),Wg=sp?col('#b8bec4'):col('#3a3836'),Tip=sp?col('#1c1c1c'):col('#242220'),Bk=sp?col('#e0b030'):col('#1a1816');
    const put=(geo,m,c)=>{const q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(m);q.computeVertexNormals();const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){A.P.push(p.getX(i),p.getY(i),p.getZ(i));A.N.push(n.getX(i),n.getY(i),n.getZ(i));const cc=typeof c==='function'?c(p.getX(i),p.getY(i),p.getZ(i)):c;A.C.push(cc.r,cc.g,cc.b);}};
    const mm=(x,y,z,sx,sy,sz,rz)=>new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(0,0,rz||0)),new T3.Vector3(sx,sy,sz));
    put(new T3.SphereGeometry(1,8,6),mm(0,0,0,0.2,0.065,0.07),(x,y)=>y<-0.02&&!sp?col('#3e3b38'):W);put(new T3.SphereGeometry(1,6,5),mm(0.2,0.025,0,0.06,0.05,0.048),W);
    put(new T3.ConeGeometry(0.018,0.07,5),mm(0.28,0.02,0,1,1,1,-Math.PI/2),Bk);
    {const tg=new T3.BufferGeometry();tg.setAttribute('position',new T3.Float32BufferAttribute([-0.16,0.01,0.03, -0.32,0.0,0.07, -0.16,0.01,-0.03, -0.32,0.0,0.07, -0.33,0.0,-0.07, -0.16,0.01,-0.03],3));put(tg,new T3.Matrix4(),sp?W:Tip);}
    const[a1,a2]=BIRDF[fr];for(const s of[-1,1]){const rot=(x,y,z,ang,oy,oz)=>{const dy=y-oy,dz=z-oz,c=Math.cos(ang*s),sn=Math.sin(ang*s);return[x,oy+dy*c+dz*sn*0+(s*dz)*Math.sin(ang)*0,oz+dz];};
      const P=(x,zr)=>{// Flügelpunkt: Spannweitenanteil zr (0..0.5), Knick bei 0.24
        const e=0.24;let y,z;if(zr<=e){y=Math.sin(a1)*zr;z=Math.cos(a1)*zr;}else{const ey=Math.sin(a1)*e,ez=Math.cos(a1)*e,r=zr-e;y=ey+Math.sin(a1+a2)*r;z=ez+Math.cos(a1+a2)*r;}return[x,y,s*z];};
      const q=[[0.09,0.03],[-0.08,0.03],[0.07,0.24],[-0.1,0.24],[0.0,0.5],[-0.12,0.44]];const pts=q.map(([x,zr])=>P(x,zr));
      const tri=[0,1,2,1,3,2,2,3,4,3,5,4];const arr=[];for(const i of tri)arr.push(...pts[i]);const wg=new T3.BufferGeometry();wg.setAttribute('position',new T3.Float32BufferAttribute(arr,3));
      put(wg,new T3.Matrix4(),(x,y,z)=>Math.abs(z)>0.34?Tip:Wg);}
    const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(A.P,3));G.setAttribute('normal',new T3.Float32BufferAttribute(A.N,3));G.setAttribute('color',new T3.Float32BufferAttribute(A.C,3));return G;};
  const BMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});const BM=[0,1].map(sp=>BIRDF.map((_,fr)=>{const m=new THREE.InstancedMesh(birdGeo(sp,fr),BMAT,NB);m.frustumCulled=false;m.count=0;g.add(m);return m;}));
  const flocks=[];for(let i=0;i<8;i++)flocks.push({x:0,z:0,a:Math.random()*6.28,v:0.05+Math.random()*0.04,h:0.28+Math.random()*0.18,n:5+Math.floor(Math.random()*4),born:-1,ph:Math.random()*6,sp:0});
  // Rauch: kleine Kugeln, steigen auf und verblassen (Farbe pro Instanz, Deckkraft über Größe)
  const NS=90,smT=(()=>{const L=[];for(let k=0;k<5;k++)L.push([20+Math.random()*24,20+Math.random()*24,1,14+Math.random()*10,[[0,255,255,255,0.55],[1,255,255,255,0]]]);return softTex(L);})(),sm=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:smT,color:'#b3aca2',transparent:true,opacity:0.3,depthWrite:false}),NS);sm.frustumCulled=false;g.add(sm);
  // Boote in Hafenstädten (je Epoche eine Instanzgruppe)
  // Marschstaub, Belagerungslager (Zelte) und Brandspuren verwüsteter Provinzen
  const NDU=70,du=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:smT,color:'#a08862',transparent:true,opacity:0.7,depthWrite:false}),NDU);du.frustumCulled=false;du.count=0;g.add(du);const DUP=[];
  const tentG=(()=>{const L=[],pm=(geo,x,y,z,sx,sy,sz,col,ry)=>L.push({geo,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),new THREE.Vector3(sx,sy,sz)),col:new THREE.Color(col)});
    const ridge=new THREE.CylinderGeometry(1,1,1,3,1);ridge.rotateZ(Math.PI/2);ridge.rotateX(Math.PI/6*0);pm(ridge,0,0.012,0,0.05,0.024,0.026,'#d8ccb0');pm(PG.cyl,0.022,0.032,0,0.0012,0.03,0.0012,'#4a3424');pm(PG.box,0.022,0.044,0.006,0.0015,0.008,0.012,'#9a2a22');return mergeParts(L);})();
  const NTE=90,te=new THREE.InstancedMesh(tentG,new THREE.MeshLambertMaterial({vertexColors:true,color:'#c9b896'}),NTE);te.frustumCulled=false;te.count=0;g.add(te);
  const scT=(()=>{const L=[];for(let k=0;k<7;k++)L.push([16+Math.random()*32,16+Math.random()*32,1,10+Math.random()*12,[[0,88,70,48,0.42],[1,88,70,48,0]]]);return softTex(L);})();
  const NSC=60,sc=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:scT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),NSC);sc.frustumCulled=false;sc.count=0;sc.renderOrder=1;g.add(sc);
  const hsh=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s);};
  const HB={},HBMAT=new THREE.MeshLambertMaterial({vertexColors:true}),hbM=(k,mk)=>{if(!HB[k]){const m=new THREE.InstancedMesh(mk(),HBMAT,48);m.frustumCulled=false;m.count=0;g.add(m);HB[k]=m;}return HB[k];};
  // Wolken: weiche Scheiben, nur in der Fernsicht
  const cmat=new THREE.MeshBasicMaterial({map:softTex([[32,32,2,31,[[0,255,255,255,0.9],[0.55,255,255,255,0.45],[1,255,255,255,0]]]]),transparent:true,depthWrite:false,opacity:0}),NC=26,clouds=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),cmat,NC);clouds.frustumCulled=false;clouds.renderOrder=5;g.add(clouds);
  const cl=[];for(let i=0;i<NC;i++)cl.push({x:0,z:0,s:1.5+Math.random()*2.5,init:false,k:Math.random()});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);
  let lastT=0;
  function frame(t){if(typeof S==='undefined'||!S||CITYV){g.visible=false;return;}g.visible=true;const dt=Math.min(0.2,(t-lastT)/1000);lastT=t;const T=t/1000,d=CAM.d,R=d*1.15;
    // Vögel nur in der Nähe
    let bi=0;const near=d<16,BC=[[0,0,0,0,0],[0,0,0,0,0]];
    for(const F of flocks){if(!near){continue;}
      const dx=F.x-CAM.tx,dz=F.z-CAM.tz;if(F.born<0||Math.hypot(dx,dz)>R*1.4){const a=Math.random()*6.28,rr=F.born<0?Math.random()*R*0.7:R;F.x=CAM.tx+Math.cos(a)*rr;F.z=CAM.tz+Math.sin(a)*rr*0.8;F.a=a+Math.PI+(Math.random()-0.5)*1.2;F.born=T;F.sp=groundAt(F.x,F.z)<=0.02?1:Math.random()<0.2?1:0;}
      F.a+=Math.sin(T*0.3+F.ph)*0.15*dt;F.x+=Math.cos(F.a)*F.v*dt;F.z+=Math.sin(F.a)*F.v*dt;const gy=Math.max(0,groundAt(F.x,F.z));
      for(let k=0;k<F.n&&bi<NB;k++,bi++){const row=Math.ceil(k/2),side=k%2?1:-1,ox=-row*0.03,oz=side*row*0.024;
        const px=F.x+Math.cos(F.a)*ox-Math.sin(F.a)*oz,pz=F.z+Math.sin(F.a)*ox+Math.cos(F.a)*oz,ph=(T*(F.sp?5:8)+k*1.3+F.ph)/(Math.PI*2),glide=Math.sin(T*0.7+k*0.9+F.ph)>0.45;
        const fr=glide?4:[0,1,2,3,2,1][Math.floor((ph%1+1)%1*6)];
        Q.setFromEuler(E.set(0,-F.a,Math.sin(T*0.5+k)*0.12));const bs=F.sp?0.016:0.014;M.compose(P.set(px,gy+F.h+Math.sin(T*1.3+k)*0.006,pz),Q,Sc.set(bs,bs,bs));const mesh=BM[F.sp][fr];mesh.setMatrixAt(BC[F.sp][fr]++,M);}}
    for(let s2=0;s2<2;s2++)for(let f2=0;f2<5;f2++){const m=BM[s2][f2];m.count=BC[s2][f2];m.instanceMatrix.needsUpdate=true;}
    // Rauch über bekannten Städten im Sichtfeld
    let si=0;if(d<18){for(let pi=0;pi<CAP.length&&si<NS;pi++){const c=CAP[pi],P2=S.prov[pi];if(!c||!isAct(pi)||!isKnown(pi)||(CITY[pi].tier||1)<2)continue;if(Math.abs(c.x-CAM.tx)>R||Math.abs(c.z-CAM.tz)>R)continue;
      const y0=groundAt(c.x,c.z),n=P2&&P2.raid!=null&&S.turn-P2.raid<=2?0:3;for(let k=0;k<n&&si<NS;k++,si++){const ph=((T*0.22+k/n+pi*0.37)%1),sz=0.012+ph*0.035;
        M.compose(P.set(c.x+0.05*Math.sin(pi*3.1)+ph*0.06,y0+0.12+ph*0.32,c.z+0.04*Math.cos(pi*2.3)-ph*0.03),Q.copy(camera.quaternion),Sc.set(sz*1.3,sz*1.3,sz*1.3));sm.setMatrixAt(si,(1-ph)<0.06?Z:M);}}}
    // Belagerungen und Verwüstung in Sichtweite
    {let ti=0,ci=0;if(d<16){const near=pi=>{const c=CAP[pi];return c&&isAct(pi)&&isKnown(pi)&&Math.abs(c.x-CAM.tx)<R&&Math.abs(c.z-CAM.tz)<R;};
      const cr=pi=>{try{const cc=CITY[pi];return(cc&&cc.tier?[0.22,0.22,0.3,0.4,0.5][Math.min(4,cc.tier)]:0.22);}catch(e){return 0.25;}};
      for(const k in (S.sieges||{})){const pi=+k;if(!near(pi)||!siegeAt(pi))continue;const c=CAP[pi],r0=cr(pi)+0.14;
        for(let j=0;j<9&&ti<NTE;j++){const a=j/9*6.283+hsh(pi,j)*0.4,rr=r0+hsh(j,pi)*0.12,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;if(groundAt(x,z)<=0.025)continue;Q.setFromEuler(E.set(0,-a+Math.PI/2,0));M.compose(P.set(x,groundAt(x,z)-0.004,z),Q,Sc.set(.85,.85,.85));te.setMatrixAt(ti++,M);
          if(j%3===0&&si<NS){const ph=((T*0.25+j*0.31+pi*0.17)%1),sz=0.01+ph*0.03;M.compose(P.set(x+ph*0.04,groundAt(x,z)+0.03+ph*0.22,z-ph*0.02),Q.copy(camera.quaternion),Sc.set(sz,sz,sz));sm.setMatrixAt(si++,M);}}}
      for(let pi=0;pi<CAP.length&&ci<NSC;pi++){const P2=S.prov[pi];if(!P2||!near(pi))continue;const age=Math.min(P2.raid!=null?S.turn-P2.raid:99,P2.flip!=null?S.turn-P2.flip:99),sv=P2.dv?dvSev(pi):0;if(age>3&&sv<=0)continue;const c=CAP[pi],k=Math.max(age>3?0:1-age/4,sv),r0=cr(pi);
        for(let j=0;j<(sv>0?14:9)&&ci<NSC;j++){const a=hsh(pi,j*3)*6.283,rr=r0+0.06+hsh(j,pi*2)*0.42,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;if(groundAt(x,z)<=0.025)continue;const s=(0.16+hsh(pi*3,j)*0.16)*(0.5+0.5*k);Q.setFromEuler(E.set(0,a,0));M.compose(P.set(x,groundAt(x,z)+0.004,z),Q,Sc.set(s,1,s));sc.setMatrixAt(ci++,M);
          if(sv>=0.6&&j%4===0&&si<NS){const ph=((T*0.2+j*0.27+pi*0.13)%1),sz=0.014+ph*0.04;M.compose(P.set(x+ph*0.05,groundAt(x,z)+0.02+ph*0.3,z),Q.copy(camera.quaternion),Sc.set(sz,sz,sz));sm.setMatrixAt(si++,M);}}}}
      te.count=ti;te.instanceMatrix.needsUpdate=true;sc.count=ci;sc.instanceMatrix.needsUpdate=true;}
    // Staub hinter marschierenden Heeren
    {for(const[,t]of TOK){const p=t.g.position;if(t._lp){const mv=Math.hypot(p.x-t._lp.x,p.z-t._lp.z);if(mv>0.0008&&t.g.visible&&d<16&&DUP.length<NDU&&Math.random()<0.7)DUP.push({x:p.x+(Math.random()-0.5)*0.08,z:p.z+(Math.random()-0.5)*0.08,b:T,s:0.035+Math.random()*0.025});t._lp.copy(p);}else t._lp=p.clone();}
      let di=0;for(let k=DUP.length-1;k>=0;k--){const q=DUP[k],a=T-q.b;if(a>1.6){DUP.splice(k,1);continue;}const sz=q.s*(1+a*1.4);M.compose(P.set(q.x,groundAt(q.x,q.z)+0.02+a*0.05,q.z),Q.copy(camera.quaternion),Sc.set(sz,sz,sz));du.setMatrixAt(di++,M);}
      du.count=di;du.instanceMatrix.needsUpdate=true;if(di)needRender=Math.max(needRender,2);}
    for(;si<NS;si++)sm.setMatrixAt(si,Z);sm.instanceMatrix.needsUpdate=true;
    // Hafenboote: liegen vor bekannten Hafenstädten im Sichtfeld und schaukeln
    {const e=ep(),HC={};let hm=null,hk=null;let hi=0;if(d<11){for(let pi=0;pi<CAP.length&&hi<48;pi++){const c=CAP[pi],P2=S.prov[pi];if(!c||!isAct(pi)||!isKnown(pi)||!(P2.b&&P2.b.port>0))continue;if(Math.abs(c.x-CAM.tx)>R*1.2||Math.abs(c.z-CAM.tz)>R*1.2)continue;
      let sp;try{sp=fleetSeaPos(pi);}catch(err){continue;}if(!sp)continue;const dx=c.x-sp.x,dz=c.z-sp.z,L=Math.hypot(dx,dz)||1,nb=Math.min(4,1+(P2.b.port||0));
      for(let k=0;k<nb&&hi<48;k++){const s1=Math.sin(pi*12.9898+k*78.233)*43758.5453,r1=s1-Math.floor(s1),s2=Math.sin(pi*3.7+k*9.1)*1000,r2=s2-Math.floor(s2);const ox=sp.x-dx/L*(0.05+r1*0.22)+(-dz/L)*(r2-0.5)*0.55,oz=sp.z-dz/L*(0.05+r1*0.22)+(dx/L)*(r2-0.5)*0.55;
        if(groundAt(ox,oz)>0.025)continue;{const ow=P2.owner,gk=shipLoKey(e,ow);{let g9=null;try{g9=shipLoGeo(e,ow);}catch(x9){}if(!g9||gk[0]==='-'||g9===SHIPLIB.get(e,true).b)continue;}/* v300: ohne geladenes Schiffsmodell lieber kein Boot als ein Klotz */if(gk!==hk){hk=gk;hm=hbM(gk,()=>shipLoGeo(e,ow));}if((HC[gk]||0)>=48)continue;}Q.setFromEuler(E.set(Math.sin(T*1.1+k+pi)*0.03,Math.atan2(-dz,dx)+Math.PI/2+(r1-0.5)*1.2,Math.sin(T*0.9+k*2+pi)*0.05));const sc=0.11+r2*0.04;M.compose(P.set(ox,0.004+Math.sin(T*1.4+k+pi)*0.003,oz),Q,Sc.set(sc,sc,sc));hm.setMatrixAt(HC[hk]=(HC[hk]||0),M);HC[hk]++;hi++;}}}
      for(const k in HB){HB[k].count=HC[k]||0;HB[k].instanceMatrix.needsUpdate=true;}}
    // Wolken: blenden ab mittlerer Höhe ein
    const ck=clamp((d-11)/10,0,1)*0.55;cmat.opacity=ck;clouds.visible=ck>0.01;
    if(clouds.visible){const RR=d*1.6;for(let i=0;i<NC;i++){const C=cl[i];if(!C.init||Math.abs(C.x-CAM.tx)>RR||Math.abs(C.z-CAM.tz)>RR){C.x=CAM.tx+(C.init?-Math.sign(C.x-CAM.tx)*RR*0.95:(Math.random()-0.5)*2*RR);C.z=CAM.tz+(Math.random()-0.5)*2*RR;C.init=true;}
      C.x+=0.035*dt*(0.7+C.k);C.z+=0.012*dt;M.compose(P.set(C.x,1.4+C.k*0.6,C.z),Q.identity(),Sc.set(C.s*(1+0.3*C.k),1,C.s));clouds.setMatrixAt(i,M);}clouds.instanceMatrix.needsUpdate=true;}}
  frame.flocks=flocks;
  return{g,frame,flocks,active:()=>!REDUCED&&typeof S!=='undefined'&&!!S&&!CITYV&&!BATTLE};})();
/* Wetter auf der Karte (22.12.): die 8 nächsten Provinzen mit Regen, Schnee oder Nebel um den Blickpunkt; Boden und Meer färbt das Gelände-Material (uWet), Niederschlag ist ein Kasten um die Kamera */
const KWET=(()=>{const N=1500,pos=new Float32Array(N*6),ae=new Float32Array(N*2);for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();for(let k=0;k<2;k++){pos.set([x,y,z],(i*2+k)*3);ae[i*2+k]=k;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aE',new THREE.BufferAttribute(ae,1));
  const u={uC:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3(8,2.2,8)},uT:{value:0},uWet:TU.uWet,uA:{value:0},uK:{value:1}};
  const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    vertexShader:'uniform vec3 uC,uB;uniform float uT,uK;uniform vec4 uWet[8];attribute float aE;varying float vA;varying float vS;void main(){vec3 q=position;float rg=0.0,sn=0.0;vec3 c0=uC+(fract(q-uC/uB)-0.5)*uB;for(int i=0;i<8;i++){vec4 w=uWet[i];float a=1.0-smoothstep(w.z*0.5,w.z*1.05,length(c0.xz-w.xy));if(w.w>0.5&&w.w<1.5)rg=max(rg,a);else if(w.w>1.5&&w.w<2.5)sn=max(sn,a);}'
      +'vS=step(rg,sn);float v=mix(2.6,0.35,vS)*(0.8+0.4*q.x);vec3 p=q;p.y=fract(q.y-uT*v/uB.y);vec3 w=vec3(c0.x+(p.y-0.5)*0.35+vS*sin(uT*1.3+q.x*40.0)*0.05,p.y*uB.y,c0.z);w+=aE*mix(vec3(0.02,0.13,0.0),vec3(0.012,0.012,0.0),vS)*uK;vA=max(rg,sn)*smoothstep(0.0,0.12,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}',
    fragmentShader:'uniform float uA;varying float vA;varying float vS;void main(){gl_FragColor=vec4(mix(vec3(0.72,0.78,0.84),vec3(0.96),vS),uA*vA*mix(0.20,0.9,vS));}'}));
  m.frustumCulled=false;m.renderOrder=6;m.visible=false;let key='',any=false;
  function frame(t){if(typeof S==='undefined'||!S||BATTLE||CITYV){m.visible=false;return;}if(!m.parent)scene.add(m);
    const k=(S.turn||0)+'|'+Math.round(CAM.tx/1.5)+'|'+Math.round(CAM.tz/1.5);
    if(k!==key){key=k;const L=[];if(GFX.q!=='leicht'||true)for(let i=0;i<PCENTER.length;i++){const c=PCENTER[i];if(!c||!isAct(i))continue;const d=Math.hypot(c.x-CAM.tx,c.z-CAM.tz);if(d>16)continue;const w=wetterVon(i),a=w==='regen'?1:w==='schnee'?2:w==='nebel'?3:0;if(a)L.push([d,c.x,c.z,a]);}
      L.sort((a,b)=>a[0]-b[0]);any=false;for(let i=0;i<8;i++){const q=L[i];TU.uWet.value[i].set(q?q[1]:0,q?q[2]:0,1.55,q?q[3]:0);if(q&&q[3]<3)any=true;}needRender=Math.max(needRender,2);}
    m.visible=any&&CAM.d<26&&GFX.q!=='leicht'&&!REDUCED;if(m.visible){const f=clamp(CAM.d/9,0.7,2.4);u.uB.value.set(9*f,2.4,8*f);u.uC.value.set(CAM.tx,0,CAM.tz-CAM.d*0.12);u.uT.value=t/1000;u.uK.value=0.7+f*0.45;u.uA.value=1-0.6*clamp((CAM.d-12)/14,0,1);}}
  return{frame,active:()=>m.visible};})();
// Dorfmodelle (v302): je Kultur ein kleines Straßendorf mit lesbaren Häusern, Gärten, Bäumen und einem Mittelpunkt (Villa, Kirche, Halle, Schrein). Maße in Metern/100
const DORFG={};function dorfModell(q,v){const key=q+v;if(DORFG[key])return DORFG[key];let sd=v*977+q.length*131+q.charCodeAt(0)*7+q.charCodeAt(q.length-1);const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)],m=.01,L=[],T=-1.2;
  const tri=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();return g;},a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0],g0=tri([a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e]),e2=[-.3,1,0],f2=[.3,1,0],walm=tri([a,b,f2,a,f2,e2,c,d,e2,c,e2,f2,b,c,f2,d,a,e2]),
    kegel=new THREE.ConeGeometry(1,1,8,1,true),zyl=new THREE.CylinderGeometry(1,1,1,8,1),busch=new THREE.IcosahedronGeometry(1,0),kuppel=new THREE.SphereGeometry(1,8,4,0,6.2832,0,1.5708),box=PG.box;
  const P=(g,x,y,z,sx,sy,sz,col,ry)=>L.push(part(g,x*m,y*m,z*m,sx*m,sy*m,sz*m,col,ry||0)),lok=(x,z,ry,dx,dz)=>{const co=Math.cos(ry),si=Math.sin(ry);return[x+dx*co+dz*si,z-dx*si+dz*co];};
  const K={eu_ant:{w:['#b8a586','#c4b496','#a8946f'],d:['#8a5842','#7d4f3c','#966449','#87604a'],dh:.36},eu_ma:{w:['#b9a888','#c8b997','#a18f70'],d:['#6f5d42','#7f6b4b','#84503a','#5f4f3a'],dh:.72},eu_nz:{w:['#d2c8b4','#c4b79d','#ddd5c4'],d:['#8c4a37','#7a4032','#5b5653'],dh:.62},
    ostasien_cn:{w:['#b8a88c','#a99878','#c6bba4'],d:['#4d4a48','#5a5552','#6b5f4e'],dh:.5,walm:1},ostasien_jp:{w:['#a89a80','#8f7c62','#c0b69e'],d:['#6d5f48','#5d523f','#4b4947'],dh:.8,walm:1},suedost:{w:['#8f744f','#7e6545','#a0855c'],d:['#7c6a47','#6a5a3c','#8d7a55'],dh:.8,st:1},indien:{w:['#c3a47c','#b08f68','#d1b68f'],d:['#8b7450','#a05c42','#7a6646'],dh:.5},
    nordam:{w:['#8d7a5a','#7d6b4e'],d:['#75664a','#857555'],dh:.5},anden:{w:['#8f8371','#a0927d'],d:['#8a7748','#7a693f'],dh:.7},habescha:{w:['#8f8271','#a09280','#7d7161'],d:['#8b7a50','#7b6b45'],dh:.7},meso:{w:['#cbbfa6','#bba98a'],d:['#8c7747','#7a683e'],dh:.7}}[q]||null,flach=q==='orient',rund=q==='nord'||q==='afrika'||q==='habescha',jurte=q==='steppe',REET=['#7d6e50','#8a7957','#6e6147','#96845f'];
  const haus=(x,z,l,ry,k=1)=>{const t=l*(.52+R()*.1);
    if(jurte){const r=l*.3;P(zyl,x,1.2,z,r,3.6,r,pick(['#d8d0c0','#c9beaa','#b7a98f']));P(kegel,x,3+r*.28,z,r*1.08,r*.62,r*1.08,pick(['#cfc5b2','#bdb09a']));return;}
    if(rund&&R()<(q==='afrika'?.85:q==='habescha'?.7:.4)){const r=l*.3;P(zyl,x,(3+T)/2,z,r,3-T,r,pick(q==='afrika'?['#a8794f','#98683f','#b88a5f']:['#8d7c60','#7a6a50']));P(kegel,x,3+r*.55,z,r*1.42,r*1.25,r*1.42,pick(REET),R()*6);return;}
    if(flach){const h=(3.6+R()*2.6)*k,wc=pick(['#cdb38a','#bfa277','#d9c5a0','#b4966c']);P(box,x,(h+T)/2,z,l*.8,h-T,t*1.15,wc,ry);P(box,x,h+.3,z,l*.7,.5,t,'#a88e66',ry);if(R()<.5){const o=lok(x,z,ry,l*.2,-t*.2);P(box,o[0],h+1.4,o[1],l*.32,2.8,t*.55,wc,ry);}return;}
    const C=K||{w:['#8d7c60','#7a6a50','#9b8a6c'],d:REET,dh:.72},h=(3.4+R()*1)*k,o=C.st?1.8:0;if(o)for(const[dx,dz]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const p=lok(x,z,ry,dx*l,dz*t);P(box,p[0],.4,p[1],.6,3.4,.6,'#4a3a28');}
    P(box,x,o+(h+(o?0:T))/2,z,l,h-(o?0:T),t,pick(C.w),ry);P(C.walm?walm:g0,x,o+h*.94,z,l*(C.walm?1.24:1.08),t*C.dh,t*1.34,pick(C.d),ry);};
  const baum=(x,z,k)=>{if(flach||q==='afrika'&&R()<.4){P(zyl,x,3.4*k,z,.35,7*k,.35,'#7a6246');for(let i=0;i<3;i++)P(busch,x+Math.cos(i*2.1)*1.3,7*k,z+Math.sin(i*2.1)*1.3,2.1*k,.7*k,1.1*k,'#66753f',i*2.1);return;}if(q==='eu_ant'&&R()<.5){P(kegel,x,5*k,z,1.3*k,10.5*k,1.3*k,'#39472f');return;}P(zyl,x,1.2,z,.4,3,.4,'#54432e');P(busch,x,4.4*k,z,2.9*k,3.1*k,2.9*k,pick(['#4d5a35','#5a663c','#44512f','#667044']),R()*3);};
  const beet=(x,z,l,t,ry)=>{P(box,x,.12,z,l,.5,t,'#6b553a',ry);L[L.length-1].bt=1;const c9=pick(['#8a8246','#7c7a42','#9a8648','#6f7040']);for(let k=0;k<4;k++){const o=lok(x,z,ry,0,((k+.5)/4-.5)*t*.9);P(box,o[0],.4,o[1],l*.94,1,t*.13,c9,ry);L[L.length-1].bt=1;}};
  // Weg mit leichtem Bogen, Häuser zu beiden Seiten
  const wx=x=>9*Math.sin(x*.028+v*1.7),wr=x=>-Math.atan(9*.028*Math.cos(x*.028+v*1.7));
  for(let i=-3;i<=3;i++)for(const s of[-1,1]){const x=i*15+(R()-.5)*5+(s>0?6:0),z=wx(x)+s*(10.5+R()*3);if(i===0&&s<0||R()<.12)continue;const l=10+R()*5,ry=wr(x)+(R()-.5)*.24+(R()<.22?1.57:0);haus(x,z,l,ry);
      if(R()<.7)beet(x+(R()-.5)*4,z+s*(9+R()*2),8+R()*5,5+R()*4,wr(x));if(R()<.45)haus(x+(R()-.5)*8,z+s*(17+R()*4),7+R()*3,ry+1.57,.8);if(R()<.75)baum(x+7,z+s*(5+R()*9),.8+R()*.5);}
  for(let i=0;i<7;i++){const w=R()*6.283,rr=34+R()*22;baum(Math.cos(w)*rr*1.25,Math.sin(w)*rr*.72,.8+R()*.6);}
  for(let i=0;i<5;i++){const x=(R()-.5)*96,s=R()<.5?-1:1;P(kegel,x,1.5,wx(x)+s*(27+R()*6),1.9,3.6,1.9,'#a58d52');}
  // Mittelpunkt
  {const x=0,z=wx(0)-15;if(q==='eu_ant'){const w='#c4b596',dd='#8a5842';for(const[dx,dz,l,ry]of[[0,-7,24,0],[-10,2,14,1.57],[10,2,14,1.57]]){P(box,x+dx,1.9,z+dz,l,5.4,6,w,ry);P(g0,x+dx,4.4,z+dz,l*1.06,2.4,7.6,dd,ry);}P(box,x,.2,z+3,12,.4,10,'#8c8a55');}
    else if(q==='eu_ma'||q==='eu_nz'){const w=q==='eu_ma'?'#aaa18e':'#d9d2c2',dd=q==='eu_ma'?'#6b5a48':'#7a4032';P(box,x+3,3,z,17,8.4,8,w);P(g0,x+3,7,z,17.6,6,9.6,dd);P(box,x-8,6,z,6,15,6,w);P(PG.roof,x-8,17+(q==='eu_nz'?2:0),z,4.9,q==='eu_nz'?12:8,4.9,q==='eu_nz'?'#4f5552':dd);}
    else if(q==='nord'){P(box,x,2.2,z,27,6,10,'#7a6a50');P(g0,x,4.8,z,30,8.4,14,'#6e6147');}
    else if(flach){P(box,x,3.2,z,11,8.4,11,'#d9c8a6');P(kuppel,x,7.2,z,4.7,4.6,4.7,'#c8b48c');P(box,x+9,1.2,z+4,5,3,5,'#bfa277');}
    else if(q.startsWith('ostasien')){P(box,x,2.6,z,15,6.4,10,'#8a4a36');P(walm,x,5.4,z,20,3.2,15,'#4d4a48');P(box,x,8.2,z,9,2.4,5.6,'#8a4a36');P(walm,x,9.2,z,13,4,9.4,'#4d4a48');}
    else if(q==='indien'||q==='suedost'){P(box,x,1.5,z,13,4,11,'#b79a74');P(box,x,5,z,8,4.6,8,'#c2a680');P(PG.roof,x,12,z,6.4,11,6.4,'#ab8c64');}
    else if(q==='meso'||q==='anden'){for(let i=0;i<4;i++)P(box,x,1+i*2.2,z,20-i*4.4,2.3,18-i*4,i%2?'#b8ab92':'#a99b80');P(box,x,9.6,z,5,3.4,4.4,'#c9bda2');P(g0,x,11.2,z,6.4,3,6,'#8c7747');}
    else if(q==='habescha'){P(zyl,x,2,z,5.8,6,5.8,'#9a8d7b');P(kegel,x,8.6,z,7.8,7.6,7.8,'#7d6d48');for(let i=0;i<6;i++)P(busch,x+Math.cos(i*1.05)*10,3.4,z+Math.sin(i*1.05)*10,2.6,3.4,2.6,'#4a5a38');}
    else if(q==='afrika'){P(zyl,x,1.6,z,5.4,5.4,5.4,'#98683f');P(kegel,x,8,z,7.6,7.6,7.6,'#8a7957');for(let i=0;i<3;i++){P(zyl,x+9+i*4,2,z+4,1.4,3.6,1.4,'#a8794f');P(kegel,x+9+i*4,4.8,z+4,2,2,2,'#7d6e50');}}
    else if(jurte){P(zyl,x,1.6,z,6.4,5,6.4,'#e0d8c6');P(kegel,x,5.8,z,6.9,3.8,6.9,'#c8a86a');}else{P(box,x,2.2,z,24,6,9,'#85724f');P(g0,x,4.8,z,25,5.4,11,'#75664a');}}
  const g=mergeParts(L),po=g.attributes.position,co=g.attributes.color;teileFertig(g,L,m,t=>t.geo===busch||t.bt?'l':t.geo===kuppel?'m':jurte?'s':K&&!K.st&&!/^(meso|anden|nordam)$/.test(q)?(t.geo===kegel?'l':0):flach||q==='afrika'||q==='meso'||q==='anden'?'p':'h');g.userData.teile=null;for(let k=0;k<po.count;k++){const q=.62+.38*clamp(po.getY(k)/(5*m),0,1);co.setXYZ(k,co.getX(k)*q,co.getY(k)*q,co.getZ(k)*q);}
  g.computeBoundingSphere();[g0,walm,kegel,zyl,busch,kuppel].forEach(x=>x.dispose());return DORFG[key]=g;}
// Dörfer im Land (22.12.): je Provinz ein bis drei Weiler abseits der Stadt, im selben Maßstab; verwüstete Provinzen zeigen verkohlte Dörfer
const DORF=(()=>{const g=new THREE.Group(),CAPN=70,IMS={},POS=new Map(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),SC=new THREE.Vector3(),C=new THREE.Color();let ck='';
  const orte=pi=>{let L=POS.get(pi);if(L)return L;L=[];const c=CAP[pi],T=PROV_TILES[pi]||[];if(c&&T.length>6){let sd=pi*7919+17;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
      const NZ=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
      for(let t=0;t<220&&L.length<3;t++){const rd=t<140?.17:.11;if(t>=140&&L.length)break;const q=T[Math.floor(R()*T.length)],d=Math.hypot(q.x-c.x,q.z-c.z);if(d<.58||d>1.8||nearEdge(q.x,q.z)||sampleGrid(FG,q.x,q.z)>.32||sampleGrid(MG,q.x,q.z)>.45)continue;const h=heightAt(q.x,q.z);if(h<.03||h>.6)continue;
        // v302: Abstand zu Grenze, Fluss und Küste, damit das Dorf nicht darauf steht
        let ok=true;for(const[a,b]of NZ){const x=q.x+a*rd,z=q.z+b*rd;if(!isLandTex(x,z)||pidAt(x,z)!==pi||Math.abs(heightAt(q.x+a*.1,q.z+b*.1)-h)>.035){ok=false;break;}}if(!ok||RIVER_PTS.some(r=>Math.abs(r[0]-q.x)<rd+.03&&Math.abs(r[1]-q.z)<rd+.03)||L.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<.45))continue;L.push({x:q.x,z:q.z,h,a:R()*6.283,s:.8+R()*.4});}}POS.set(pi,L);return L;};
  function frame(){if(typeof S==='undefined'||!S||BATTLE||CITYV&&false||GFX.q==='leicht'){g.visible=false;return;}if(!g.parent)scene.add(g);g.visible=CAM.d<13;if(!g.visible)return;
    const k=Math.round(CAM.tx*2)+'|'+Math.round(CAM.tz*2)+'|'+Math.round(CAM.d)+'|'+S.turn+'|'+ep();if(k===ck)return;ck=k;const n={},R=CAM.d*1.25+1,e=ep();
    for(let i=0;i<CAP.length;i++){const c=CAP[i];if(!c||!isAct(i)||!isKnown(i)||Math.abs(c.x-CAM.tx)>R||Math.abs(c.z-CAM.tz)>R)continue;const q=pcPre(i,cityStyle(i,e),e),art=STADT_ART.has(q)?q:q==='nord'?'nord':null;if(!art)continue;
      const L=orte(i),m=Math.min(L.length,1+Math.min(2,CITY[i].tier||1)),v=dvSev(i);let im=IMS[art];if(!im){const G=dorfModell(art,1);im=IMS[art]=new THREE.InstancedMesh(G,enMat(),CAPN);im.frustumCulled=false;im.setColorAt(0,C.set(1,1,1));g.add(im);n[art]=0;}
      n[art]=n[art]||0;for(let j=0;j<m&&n[art]<CAPN;j++){const o=L[j],s=.235*(.8+.25*o.s);M.compose(V.set(o.x,o.h+.002,o.z),Q.setFromAxisAngle(Y,o.a),SC.set(s,s,s));im.setMatrixAt(n[art],M);if(v>0)C.setRGB(.3,.26,.23);else C.setRGB(.8,.78,.74);im.setColorAt(n[art]++,C);}}
    for(const a in IMS){const im=IMS[a];im.count=n[a]||0;im.visible=im.count>0;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}}
  // Fluren und Wege der Dörfer einmalig in die Bodenkarte malen: Felder rund um den Weiler, Dorfplatz, Weg zur Stadt
  function fluren(){const t0=performance.now();for(const W of WORLDS){const A=W.aux;if(!A||A.ok)continue;A.ok=1;const fx=A.w/A.mw,fz=A.h/A.mh;
      const tup=(x,z,rad,ch,val,weich)=>{const c0=(x-A.x0)*fx-.5,r0=(z-A.z0)*fz-.5,R=rad*fx;for(let r=Math.floor(r0-R);r<=r0+R+1;r++)for(let c=Math.floor(c0-R);c<=c0+R+1;c++){if(c<0||r<0||c>=A.w||r>=A.h||!A.land(r*A.w+c))continue;const d=Math.hypot(c-c0,r-r0)/R;if(d>1)continue;const o=((A.h-1-r)*A.w+c)*4+ch,v=val*(weich?1-d*d:1)*255;if(v>A.d[o])A.d[o]=v;}};
      for(let i=0;i<CAP.length;i++){const c=CAP[i];if(!c||worldAt(c.x,c.z)!==W)continue;let L;try{L=orte(i);}catch(e){continue;}const ar=aridAt(PROV_DEF[i].lon,PROV_DEF[i].lat);
        for(const o of L){if(ar<.6)tup(o.x,o.z,.46,1,.95-ar*.6,true);tup(o.x,o.z,.11,3,.62,true);
          const l=Math.hypot(c.x-o.x,c.z-o.z),n=Math.ceil(l*fx*1.2),q=(hash(i,o.x*9)-.5)*.3;for(let k=0;k<=n;k++){const t=k/n,b=Math.sin(t*3.1416)*q*l,x=o.x+(c.x-o.x)*t-(c.z-o.z)/l*b,z=o.z+(c.z-o.z)*t+(c.x-o.x)/l*b;tup(x,z,.9/fx,3,.42,false);}}}
      for(const rv of RIVERS_DEF){const n=rv.length;for(let k=0;k+1<n;k++){const[x0,z0]=toXZ(rv[k][0],rv[k][1]),[x1,z1]=toXZ(rv[k+1][0],rv[k+1][1]);if(worldAt(x0,z0)!==W)continue;const ar=aridAt(rv[k][0],rv[k][1]);if(ar<.42)continue;const l=Math.hypot(x1-x0,z1-z0),m=Math.max(1,Math.ceil(l/.12)),q=clamp((k/(n-1)-.66)/.34,0,1);
          for(let t=0;t<m;t++){const u=t/m,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,b=.24+.16*vnoise(x*1.3,z*1.3)+q*.7;tup(x,z,b,1,Math.min(1,.75+ar*.3),true);}}}
      A.t.needsUpdate=true;}return performance.now()-t0;}
  return{frame,orte,g,fluren};})();
setTimeout(()=>{try{DORF.ms=DORF.fluren();needRender=3;}catch(e){console.warn('Fluren',e);}},0);
// Baustellen (v302): Tretradkran, Gerüst und halbfertige Mauer an jedem Ort, der baut oder wächst; der Ausleger schwenkt, die Last steigt und sinkt
const BAUKRAN=(()=>{const g=new THREE.Group(),N=48,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),SC=new THREE.Vector3(),m=.01,LI=[];let A=null,B=null,C=null,ck='';
  const H='#6d5234',H2='#80633f',ST='#83775f',ST2='#6f6450';
  function bau(){const mach=f=>{const L=[];f((geo,x,y,z,sx,sy,sz,col,ry)=>L.push(part(geo,x*m,y*m,z*m,sx*m,sy*m,sz*m,col,ry||0)),(x0,y0,z0,x1,y1,z1,d,col)=>{const a=new THREE.Vector3(x0,y0,z0),b=new THREE.Vector3(x1,y1,z1),l=a.distanceTo(b),q=new THREE.Quaternion().setFromUnitVectors(Y,b.clone().sub(a).normalize()),c=a.add(b).multiplyScalar(.5*m);L.push({geo:PG.box,m:new THREE.Matrix4().compose(c,q,new THREE.Vector3(d*m,l*m,d*m)),col:new THREE.Color(col)});});
        const G=mergeParts(L);G.setAttribute('aM',new THREE.BufferAttribute(new Float32Array(G.attributes.position.count).fill(-m),1));const I=new THREE.InstancedMesh(G,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x181818}),N);I.frustumCulled=false;g.add(I);return I;};
    A=mach((P,S)=>{const b=PG.box;for(const[x,z,l,t]of[[-5,0,17,11],[8,4,9,12],[1,9,13,6]])P(PG.disc,x,.2,z,l*.55,.9,t*.6,'#4b3f2d');
      // Rohbau: Mauerzüge verschieden hoch, Bogen, Gerüst davor
      for(const[x,h]of[[-11,11],[-7,8],[-3,9.5],[1,5.5],[5,3.5]])P(b,x,h/2,-5,4.1,h,2.4,x%2?ST:ST2);for(const[z,h]of[[-1.5,9],[2.5,6],[6.5,3]])P(b,-12,h/2,z,2.4,h,4.1,ST);
      for(const x of[-13,-8,-3,2])for(const z of[-2.4,0])S(x,0,z,x,13,z,.45,H);for(const y of[4.4,8.8]){P(b,-5.5,y,-1.2,17,.35,2.8,H2);S(-14,y+1,0,3,y+1,0,.3,H);}S(-13,0,0,-8,8.8,0,.3,H);S(-3,0,0,2,8.8,0,.3,H);
      // Mast mit Streben, Tretrad
      S(9,0,4,9,17,4,.95,H);S(4.5,0,4,9,11,4,.5,H2);S(13.5,0,4,9,11,4,.5,H2);S(9,0,8.5,9,11,4,.5,H2);S(9,0,-.5,9,11,4,.5,H2);
      for(let i=0;i<12;i++){const w=i/12*6.2832,w2=(i+1)/12*6.2832,r=3.6;for(const z of[6.2,8.6])S(9+Math.cos(w)*r,4.2+Math.sin(w)*r,z,9+Math.cos(w2)*r,4.2+Math.sin(w2)*r,z,.42,H2);if(i%3===0)S(9,4.2,7.4,9+Math.cos(w)*r,4.2+Math.sin(w)*r,7.4,.3,H);}
      // Steinstapel, Balken, Hütte
      for(const[x,z,h]of[[2,9,1.8],[4.6,9.4,1.2],[2.4,11,1.1],[-6,8,1.6],[-8.4,8.6,1.1]])P(b,x,h/2+.4,z,2.3,h,1.7,ST,x);P(b,-3,.9,10.4,8,1,1.6,H2,.2);P(b,12,1.7,-6,5,3.4,4.4,'#8a7350');P(PG.roof,12,4.4,-6,4.6,2.4,4.2,'#7d6e50');});
    B=mach((P,S)=>{S(-3.5,15,0,14,22,0,.75,H);S(0,20.5,0,14,22,0,.22,'#3a2d1e');S(0,20.5,0,-3.5,15,0,.22,'#3a2d1e');S(0,15,0,0,20.5,0,.6,H);});
    C=mach((P,S)=>{S(0,0,0,0,1,0,.16,'#2c2318');});C.geometry.translate(0,0,0);
    const L=[part(PG.box,0,0,0,2.6*m,1.8*m,2*m,ST)];const G=mergeParts(L);D=new THREE.InstancedMesh(G,C.material,N);D.frustumCulled=false;g.add(D);}
  let D=null;const ORT=new Map();
  function ort(pi){let o=ORT.get(pi+'|'+(CITY[pi].tier||1));if(o)return o;const c=CAP[pi];let r=.24;try{r=Math.max(.22,CITY[pi].tier?CITY_R[CITY[pi].tier]||.3:.22);}catch(e){}
    for(const f of[1.02,1.15,1.3,1.5]){for(const w of[.75,2.3,.2,2.9,5.5,3.9,1.5]){const x=c.x+Math.cos(w)*r*f,z=c.z+Math.sin(w)*r*f,h=groundAt(x,z);let ok=isLandTex(x,z);for(const[a,b]of[[.06,0],[-.06,0],[0,.06],[0,-.06]])if(!isLandTex(x+a,z+b)||Math.abs(groundAt(x+a,z+b)-h)>.02)ok=false;if(!ok||RIVER_PTS.some(q=>Math.abs(q[0]-x)<.09&&Math.abs(q[1]-z)<.09))continue;o={x,z,h,w:pi%7};break;}if(o)break;}
    if(!o)o={x:c.x+r*1.1,z:c.z+r*.4,h:groundAt(c.x+r*1.1,c.z+r*.4),w:pi%7};ORT.set(pi+'|'+(CITY[pi].tier||1),o);return o;}
  function frame(t){if(typeof S==='undefined'||!S||BATTLE||CITYV){g.visible=false;return;}g.visible=CAM.d<13;if(!g.visible)return;if(!g.parent)scene.add(g);if(!A)bau();
    const s=.4*WELT_K,k=Math.round(CAM.tx*2)+'|'+Math.round(CAM.tz*2)+'|'+Math.round(CAM.d)+'|'+S.turn+'|'+S.prov.reduce((q,P)=>q+(P.build?1:0)+(P.build2?1:0)+(P.up?1:0),0);
    if(k!==ck){ck=k;LI.length=0;const R=CAM.d*1.25+1;for(let i=0;i<CAP.length&&LI.length<N;i++){const c=CAP[i],P=S.prov[i];if(!c||!P||!(P.build||P.build2||P.up)||!isAct(i)||!isKnown(i)||Math.abs(c.x-CAM.tx)>R||Math.abs(c.z-CAM.tz)>R)continue;LI.push(ort(i));}
      LI.forEach((o,i)=>{M.compose(V.set(o.x,o.h,o.z),Q.identity(),SC.set(s,s,s));A.setMatrixAt(i,M);});A.count=B.count=C.count=D.count=LI.length;A.instanceMatrix.needsUpdate=true;}
    if(!LI.length){g.visible=false;return;}
    if(!frame.t||CAM.d<9&&!REDUCED&&t-frame.t>30||frame.k!==ck){frame.t=t;frame.k=ck;LI.forEach((o,i)=>{const p=t*.00018+o.w,w=REDUCED?.5:.5+1.0*Math.sin(p),hub=REDUCED?9:4+7*(.5+.5*Math.sin(p*2+1.2)),ax=9*m*s,az=4*m*s;Q.setFromAxisAngle(Y,w);SC.set(s,s,s);M.compose(V.set(o.x+ax,o.h,o.z+az),Q,SC);B.setMatrixAt(i,M);
      const lx=o.x+ax+Math.cos(w)*14*m*s,lz=o.z+az-Math.sin(w)*14*m*s,y1=o.h+22*m*s,y0=o.h+hub*m*s;M.compose(V.set(lx,y0,lz),Q,SC.set(s,(y1-y0)/m,s));C.setMatrixAt(i,M);M.compose(V.set(lx,y0-.6*m*s,lz),Q,SC.set(s,s,s));D.setMatrixAt(i,M);});B.instanceMatrix.needsUpdate=C.instanceMatrix.needsUpdate=D.instanceMatrix.needsUpdate=true;}}
  return{frame,ort,LI,g};})();window.BAU_ORT=i=>BAUKRAN.ort(i);
// Tageslauf (v302): das Licht wandert langsam vom Morgen über Mittag und Abend zur Dämmerung und zurück, nur Farbe und Kraft, nie dunkel. Ein Tag dauert zwölf Minuten
const TAG=(()=>{const D=720000,Kl=[[0,[1.05,.94,.82],[.94,.97,1.05]],[.14,[1.02,.99,.95],[.99,1,1.01]],[.34,[1,1,1],[1,1,1]],[.56,[1.05,.95,.82],[.98,.96,.98]],[.72,[1.10,.82,.60],[.94,.90,.98]],[.82,[.84,.70,.72],[.84,.86,1.06]],[.92,[.82,.80,.92],[.84,.91,1.12]],[1,[1.05,.94,.82],[.94,.97,1.05]]];let n=-1e9,fix=null;
  const bei=p=>{let i=0;while(i<Kl.length-2&&p>Kl[i+1][0])i++;const A=Kl[i],B=Kl[i+1],k=clamp((p-A[0])/(B[0]-A[0]),0,1),q=k*k*(3-2*k),mi=j=>A[j].map((x,l)=>x+(B[j][l]-x)*q);return[mi(1),mi(2)];};
  function licht(){const s=S?season():1,L=SEALIGHT[s],p=fix!=null?fix:REDUCED?.34:((performance.now()/D)+.1)%1,[a,b]=bei(p);TU.uSunC.value.setRGB(L[0][0]*a[0],L[0][1]*a[1],L[0][2]*a[2]);TU.uAmbC.value.setRGB(L[1][0]*b[0],L[1][1]*b[1],L[1][2]*b[2]);sun.color.set(L[2]);sun.color.r*=a[0];sun.color.g*=a[1];sun.color.b*=a[2];if(MAPHEMI){MAPHEMI.color.setRGB(.91*b[0],.94*b[1],.965*b[2]);}}
  return{frame(t){if(t-n<400)return;n=t;licht();},set(p){fix=p;n=-1e9;needRender=5;},bei};})();window.TAG_SET=p=>TAG.set(p);
// Was hört man hier? Anteile von Meer, Wald, Wiese, Wüste, Wind, Regen und Stadt rund um den Blickpunkt
const KLANGORT=(()=>{let n=0;const Z={};function mess(){if(typeof S==='undefined'||!S||BATTLE||ESCH){AUDIO.klang(null);return;}const d=CAM.d,R=d*.42,nah=clamp((13-d)/9,.22,1);let see=0,wa=0,be=0,wu=0;const T=THEATERS[CAM.th||0]||THEATERS[0];
    for(let k=0;k<9;k++){const a=k*.785,q=k===8?0:R,x=CAM.tx+Math.cos(a)*q,z=CAM.tz+Math.sin(a)*q;if(!isLandTex(x,z)){see++;continue;}wa+=sampleGrid(FG,x,z);be+=sampleGrid(MG,x,z);const W=worldAt(x,z);if(W)wu+=aridAt(W.T.lon(x),W.T.lat(z));}
    const la=9-see,w=season()===3;let rg=0,sn=0;for(const q of TU.uWet.value)if(q.w){const e=Math.hypot(q.x-CAM.tx,q.y-CAM.tz),v=clamp(1.3-e/Math.max(1.8,d*.55),0,1);if(q.w===1)rg=Math.max(rg,v);else if(q.w===2)sn=Math.max(sn,v);}
    let st=0,fl=0;if(d<7)for(let i=0;i<CAP.length;i++){const c=CAP[i];if(!c||!isKnown(i))continue;const e=Math.hypot(c.x-CAM.tx,c.z-CAM.tz);if(e<1.6)st=Math.max(st,(1-e/1.6)*(.35+.16*(CITY[i].tier||1))*clamp((7-d)/4,0,1));}
    if(d<6)for(const q of RIVER_PTS){const e=Math.abs(q[0]-CAM.tx)+Math.abs(q[1]-CAM.tz);if(e<.9)fl=Math.max(fl,1-e/.9);}
    Z.kueste=see&&la?nah*Math.min(1,see/4):see?nah*.7:0;Z.wald=la?nah*clamp(wa/la*1.6,0,1)*(1-rg*.6)*(w?.35:1):0;Z.wueste=la?nah*clamp(wu/la*1.2-.3,0,1):0;Z.wiese=la?nah*clamp(1-wa/la*1.4-be/la-(Z.wueste||0),0,1)*(la/9)*(1-rg*.7)*(w?0:1):0;
    Z.regen=rg*(.5+.5*nah);Z.wind=clamp(.18+be/Math.max(1,la)*.7+sn*.6+(d>16?.35:0)+rg*.2,0,1);Z.fluss=fl*nah*.7;Z.stadt=st;Z.bau=d<6?BAUKRAN.LI.reduce((q,o)=>Math.max(q,1-Math.hypot(o.x-CAM.tx,o.z-CAM.tz)/1.1),0)*clamp((6-d)/3,0,1):0;Z.winter=w;Z.ep=ep();Z.marsch=[...TOK.values()].some(t=>t.walk&&Math.hypot(t.g.position.x-CAM.tx,t.g.position.z-CAM.tz)<d*.5)?nah:0;AUDIO.klang(Z);}
  AUDIO.blitz(()=>{if(REDUCED||BATTLE||ESCH)return;const a=TU.uAmbC.value,s0=[a.r,a.g,a.b];const an=k=>{a.setRGB(s0[0]*k,s0[1]*k,s0[2]*(k*1.06));needRender=Math.max(needRender,2);};an(1.7);setTimeout(()=>an(1),70);setTimeout(()=>an(1.45),150);setTimeout(()=>an(1),260);});
  return{t(now){if(now-n<350)return;n=now;try{mess();}catch(e){if(!window.__klErr){window.__klErr=1;console.warn('Klang',e);}}},Z};})();
// Leben auf der Karte (nur Nahsicht): Herden, Karren und Karawanen, Fischerboote, Wild, Wasserräder, Flüchtlinge, Lagerfeuer, Feldarbeit
const LIFE=(()=>{const g=new THREE.Group();g.renderOrder=3;const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
  const pp=(geo,x,y,z,sx,sy,sz,col,ry=0,rz=0,rx=0)=>({geo,m:new T3.Matrix4().compose(V(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz)),V(sx,sy,sz)),col:new T3.Color(col)});
  const B=PG.box,C=PG.cyl,SP=PG.sph,CO=PG.cone;
  const legs=(h,dx,dz,w,col)=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>pp(B,a*dx,h/2,b*dz,w,h,w,col));
  const GEO={
    sheep:mergeParts([pp(SP,0,0.46,0,0.38,0.24,0.22,'#bdb5a2'),pp(B,0.4,0.55,0,0.2,0.18,0.15,'#3b342c'),...legs(0.3,0.2,0.11,0.07,'#2e2822')]),
    cow:mergeParts([pp(B,0,0.55,0,0.78,0.4,0.34,'#7b5233'),pp(B,0.47,0.6,0,0.22,0.22,0.2,'#5e3e26'),pp(B,0.47,0.73,0,0.04,0.05,0.34,'#d8ccb0'),pp(B,-0.1,0.6,0,0.3,0.3,0.36,'#e2d6c2'),...legs(0.38,0.3,0.12,0.09,'#4a3220')]),
    horse:mergeParts([pp(B,0,0.66,0,0.72,0.3,0.24,'#6b4a31'),pp(B,0.38,0.88,0,0.14,0.36,0.14,'#6b4a31',0,-0.6),pp(B,0.52,1.02,0,0.24,0.12,0.12,'#5a3d28'),pp(B,0.34,0.95,0,0.16,0.3,0.04,'#2a1f18',0,-0.6),pp(B,-0.4,0.62,0,0.06,0.3,0.06,'#2a1f18',0,0.4),...legs(0.52,0.28,0.09,0.07,'#4c3424')]),
    camel:mergeParts([pp(B,0,0.86,0,0.7,0.3,0.28,'#c39c66'),pp(SP,-0.02,1.04,0,0.18,0.16,0.14,'#b88f5a'),pp(B,0.42,1.05,0,0.12,0.42,0.12,'#c39c66',0,-0.45),pp(B,0.56,1.26,0,0.22,0.11,0.1,'#b88f5a'),...legs(0.72,0.24,0.1,0.07,'#a67f4e')]),
    llama:mergeParts([pp(B,0,0.66,0,0.56,0.3,0.24,'#eee6d8'),pp(B,0.3,0.98,0,0.11,0.46,0.11,'#eee6d8'),pp(B,0.36,1.22,0,0.2,0.1,0.1,'#d8cbb4'),pp(B,0.29,1.32,0.03,0.03,0.08,0.03,'#d8cbb4'),pp(B,0.29,1.32,-0.03,0.03,0.08,0.03,'#d8cbb4'),...legs(0.5,0.2,0.09,0.07,'#a8957a')]),
    deer:mergeParts([pp(B,0,0.6,0,0.6,0.24,0.2,'#8d5d36'),pp(B,0.32,0.8,0,0.1,0.3,0.1,'#8d5d36',0,-0.5),pp(B,0.44,0.94,0,0.18,0.1,0.09,'#7a4f2d'),pp(B,0.42,1.08,0.05,0.025,0.2,0.025,'#d8c8a8',0,0,0.4),pp(B,0.42,1.08,-0.05,0.025,0.2,0.025,'#d8c8a8',0,0,-0.4),pp(B,-0.3,0.66,0,0.06,0.08,0.08,'#efe6d6'),...legs(0.48,0.24,0.07,0.05,'#5c3c22')]),
    cart:mergeParts([pp(B,-0.2,0.34,0,0.55,0.12,0.36,'#7a5a3a'),pp(B,-0.2,0.46,0,0.5,0.14,0.32,'#c8b48a'),pp(C,-0.2,0.2,0.21,0.2,0.04,0.2,'#4a3626',0,0,Math.PI/2),pp(C,-0.2,0.2,-0.21,0.2,0.04,0.2,'#4a3626',0,0,Math.PI/2),pp(B,0.22,0.3,0,0.4,0.04,0.04,'#5a4430'),
      pp(B,0.62,0.42,0,0.5,0.28,0.24,'#8a6a4a'),pp(B,0.9,0.46,0,0.16,0.16,0.14,'#6e5238'),...legs(0.28,0.2,0.08,0.07,'#4a3a2a').map(q=>{q.m.premultiply(new T3.Matrix4().makeTranslation(0.62,0,0));return q;}),pp(C,-0.05,0.62,0,0.06,0.22,0.06,'#6a5a8a'),pp(SP,-0.05,0.78,0,0.06,0.06,0.06,'#c99a72')]),
    person:mergeParts([pp(C,0,0.3,0,0.11,0.42,0.1,'#7a6450'),pp(SP,0,0.6,0,0.085,0.09,0.085,'#c99a72'),pp(B,-0.1,0.42,0,0.12,0.18,0.16,'#9a8a6a'),pp(B,0.02,0.05,0.05,0.06,0.1,0.06,'#3a2e24'),pp(B,0.02,0.05,-0.05,0.06,0.1,0.06,'#3a2e24')]),
    farmer:mergeParts([pp(C,0,0.3,0,0.11,0.42,0.1,'#8a7656'),pp(SP,0,0.6,0,0.085,0.09,0.085,'#c99a72'),pp(CO,0,0.7,0,0.15,0.06,0.15,'#d8c27a'),pp(B,0.16,0.42,0,0.03,0.5,0.03,'#5a4430',0,-0.6),pp(B,0.3,0.2,0,0.1,0.03,0.05,'#6a6a6a')]),
    fire:mergeParts([pp(CO,0,0.25,0,0.22,0.5,0.22,'#ff9a2a'),pp(CO,0,0.18,0,0.3,0.3,0.3,'#ffcf5a'),pp(B,0,0.03,0,0.5,0.05,0.08,'#3a2a1c',0.6),pp(B,0,0.03,0,0.5,0.05,0.08,'#3a2a1c',-0.6)]),
    wheel:mergeParts([pp(C,0,0,0,0.5,0.08,0.5,'#5a4430',0,0,Math.PI/2),pp(C,0,0,0,0.16,0.14,0.16,'#3e2e20',0,0,Math.PI/2),...[0,1,2,3,4,5,6,7].map(k=>pp(B,0,Math.cos(k*Math.PI/4)*0.48,Math.sin(k*Math.PI/4)*0.48,0.06,0.16,0.12,'#6a5038',0,0,0,k*Math.PI/4)),pp(B,0.2,0.1,0,0.3,0.7,0.5,'#8a7a62')])};
  const MAT=new THREE.MeshLambertMaterial({vertexColors:true}),FMAT=new THREE.MeshBasicMaterial({vertexColors:true});
  const CAPN={sheep:200,cow:120,horse:120,camel:120,llama:70,deer:70,cart:36,person:1,farmer:1,fire:40,wheel:30};const IM={};
  for(const k in CAPN){const m=new THREE.InstancedMesh(GEO[k],k==='fire'?FMAT:MAT,CAPN[k]);m.frustumCulled=false;m.count=0;g.add(m);IM[k]=m;}
  const FLD=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#ffffff',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),600);FLD.frustumCulled=false;FLD.renderOrder=1;g.add(FLD);const FCOL=new THREE.Color();for(let q=0;q<600;q++)FLD.setColorAt(q,FCOL.set('#ffffff'));FLD.count=0;
  const FPAL=[['#6f9a3e','#7fa848','#5f8a36','#86aa52'],['#c9a44a','#d6b65a','#b8933c','#9aa64c'],['#8a6a3a','#9a7a44','#7a5c30','#a08a4a'],['#7a6a52','#857560','#6e6048','#7d7058']];
  let boatM=null,boatE=-1;
  const M=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),P=new T3.Vector3(),Sc=new T3.Vector3(),ZM=new T3.Matrix4().makeScale(0,0,0);
  const hsh=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s);};
  const cnt={};const LS=1.15;const put=(k,x,z,a,s,tilt,yo)=>{if(k==='person'||k==='farmer'||cnt[k]>=CAPN[k])return;s*=LS;const y=groundAt(x,z);if(y<=0.02&&k!=='wheel')return;Q.setFromEuler(E.set(0,-a,tilt||0));M.compose(P.set(x,Math.max(0,y)+(yo||0),z),Q,Sc.set(s,s,s));IM[k].setMatrixAt(cnt[k]++,M);};
  // Wasserräder: einmal je Stadt nahe einem Fluss
  let WH=null;function wheels(){if(WH)return WH;WH=[];try{const R=RIVERS_DEF.map(rv=>rv.map(([lo,la])=>toXZ(lo,la)));for(let pi=0;pi<CAP.length;pi++){const c=CAP[pi];if(!c)continue;let best=null,bd=0.09;for(const rv of R)for(let i=1;i<rv.length;i++){const[x,z]=rv[i],d2=(x-c.x)**2+(z-c.z)**2;if(d2<bd){bd=d2;const[x0,z0]=rv[i-1];best={x,z,a:Math.atan2(z-z0,x-x0)};}}if(best)WH.push(Object.assign(best,{pi}));}}catch(e){}return WH;}
  const FARM={on:false};// Moritz 19.10.: Feld-Flecken raus
  function frame(t){for(const k in cnt)cnt[k]=0;for(const k in CAPN)cnt[k]=0;
    const show=typeof S!=='undefined'&&S&&!CITYV&&!BATTLE&&!REDUCED&&CAM.d<11&&GFX.q!=='leicht';const LOW=GFX.q==='mittel';g.visible=!!show;if(!show){for(const k in IM)IM[k].count=0;if(boatM)boatM.count=0;return false;}
    const T=t/1000,R=CAM.d*1.0,e=ep(),sea=season(),vis=[];
    for(let pi=0;pi<CAP.length;pi++){const c=CAP[pi];if(!c||!isAct(pi)||!isKnown(pi)||!S.prov[pi])continue;if(Math.abs(c.x-CAM.tx)>R||Math.abs(c.z-CAM.tz+0.6)>R)continue;vis.push(pi);}
    let fi=0;for(const pi of vis){const c=CAP[pi],P2=S.prov[pi],D=PROV_DEF[pi],cul=P2.cul,cR=(()=>{try{const cc=CITY[pi];return cc&&cc.tier?[0.22,0.22,0.3,0.4,0.5][Math.min(4,cc.tier)]:0.22;}catch(e){return 0.25;}})(),arid=(()=>{try{return aridAt(D.lon,D.lat);}catch(e){return 0;}})();
      const war=P2.raid!=null&&S.turn-P2.raid<=2;
      // Herden
      if(!war&&sea!==3){const nh=1+Math.floor(hsh(pi,1)*2.5);for(let h=0;h<nh;h++){const a=hsh(pi,h*7+2)*6.283,r=cR+0.22+hsh(h,pi)*0.4,cx=c.x+Math.cos(a)*r,cz=c.z+Math.sin(a)*r;
        let ty=cul==='steppe'?'horse':arid>0.55?'camel':cul==='indigen'?(D.lat<-5?'llama':null):cul==='afrikanisch'||cul==='habescha'?'cow':(hsh(pi,h)<0.55?'sheep':'cow');if(!ty)continue;
        const n=ty==='sheep'?7:ty==='llama'?5:4,sc={sheep:0.015,cow:0.019,horse:0.021,camel:0.023,llama:0.018}[ty];
        for(let k=0;k<n;k++){const ph=hsh(pi*3+h,k)*6.283,ox=(hsh(k,pi+h)-0.5)*0.17,oz=(hsh(pi+h,k*5)-0.5)*0.13,w=0.025;const x=cx+ox+Math.sin(T*0.05+ph)*w,z=cz+oz+Math.cos(T*0.04+ph)*w;const dx=Math.cos(T*0.05+ph)*0.05,dz=-Math.sin(T*0.04+ph)*0.04;put(ty,x,z,Math.atan2(dz,dx),sc);}}}
      // Feldarbeit (Frühling bis Herbst)
      if(FARM.on&&!war&&cul!=='steppe'&&arid<0.6&&!(cul==='indigen'&&false)){const tier=(()=>{try{return CITY[pi].tier||1;}catch(e){return 1;}})(),np=4+Math.min(4,tier),pal=FPAL[sea]||FPAL[1];
        for(let jx=0;jx<np;jx++){const a=hsh(pi,jx*7+3)*6.283,r=cR*1.5+0.12+hsh(jx,pi*5)*0.22,cx=c.x+Math.cos(a)*r,cz=c.z+Math.sin(a)*r,y0=groundAt(cx,cz);if(y0<=0.03)continue;const rot=hsh(pi*3,jx)*3.1416,dx=Math.cos(rot),dz=Math.sin(rot);
          for(let st=0;st<4&&fi<600;st++){const o=(st-1.5)*0.034,x=cx-dz*o,z=cz+dx*o,y=groundAt(x,z);if(y<=0.03)continue;Q.setFromEuler(E.set(0,-rot,0));M.compose(P.set(x,y+0.004,z),Q,Sc.set(0.15,1,0.03));FLD.setMatrixAt(fi,M);FLD.setColorAt(fi,FCOL.set(pal[(st+jx)%4]));fi++;}
          if(!LOW&&sea!==3&&jx<(sea===1?5:3)){const ph=hsh(jx,pi)*6.283;put('farmer',cx+Math.cos(rot)*(hsh(pi,jx)-0.5)*0.1,cz+Math.sin(rot)*(hsh(pi,jx)-0.5)*0.1,rot+ph,0.045,Math.max(0,Math.sin(T*2.2+jx*1.7))*0.5);}}}
      // Wege: Karren und Karawanen zu friedlichen Nachbarn
      for(const q of ADJ[pi]||[]){if(q<pi||!CAP[q]||!S.prov[q]||!isKnown(q))continue;const o1=P2.owner,o2=S.prov[q].owner;if(o1!==o2&&atWar(o1,o2))continue;const c2=CAP[q],L=Math.hypot(c2.x-c.x,c2.z-c.z);if(L>1.6||L<0.2)continue;if(groundAt((c.x+c2.x)/2,(c.z+c2.z)/2)<=0.02)continue;
        const ar2=(()=>{try{const D2=PROV_DEF[q];return aridAt(D2.lon,D2.lat);}catch(e){return 0;}})(),cam=Math.max(arid,ar2)>0.55&&cul!=='indigen';
        let u=(T*0.012/L+hsh(pi,q))%2;const back=u>1;u=back?2-u:u;const x=c.x+(c2.x-c.x)*u,z=c.z+(c2.z-c.z)*u;let a=Math.atan2(c2.z-c.z,c2.x-c.x);if(back)a+=Math.PI;
        {const d1=u*L,d2=(1-u)*L;if(d1<cR+0.05||d2<0.3)continue;}
        if(cam){for(let k=0;k<3;k++)put('camel',x-Math.cos(a)*k*0.085,z-Math.sin(a)*k*0.085,a,0.034);put('person',x+Math.cos(a)*0.08,z+Math.sin(a)*0.08,a,0.032);}
        else if(cul==='indigen'&&e<=3){for(let k=0;k<3;k++)put(k===0?'person':'llama',x-Math.cos(a)*k*0.065,z-Math.sin(a)*k*0.065,a,k===0?0.032:0.028);}
        else put('cart',x,z,a,0.05);}
      // Wild am Waldrand
      if(!LOW&&hsh(pi,9)<0.5&&cul!=='steppe'&&arid<0.5){const a=hsh(pi,13)*6.283,r=cR+0.5+hsh(pi,17)*0.3;let cx=c.x+Math.cos(a)*r,cz=c.z+Math.sin(a)*r;
        let fx=0,fz=0;for(const[,tk]of TOK){if(!tk.g.visible)continue;const p=tk.g.position,dd=Math.hypot(p.x-cx,p.z-cz);if(dd<0.45){fx+=(cx-p.x)/(dd+0.01)*(0.45-dd)*1.6;fz+=(cz-p.z)/(dd+0.01)*(0.45-dd)*1.6;}}
        const fl=Math.hypot(fx,fz);cx+=fx;cz+=fz;for(let k=0;k<3;k++){const ph=hsh(pi,k*3)*6.283,x=cx+(hsh(k,pi)-0.5)*0.14+Math.sin(T*0.06+ph)*0.015,z=cz+(hsh(pi,k)-0.5)*0.1;put('deer',x,z,fl>0.01?Math.atan2(fz,fx):ph+T*0.02,0.03);}}
      // Flüchtlinge aus verwüsteten oder eroberten Provinzen
      {const age=Math.min(P2.raid!=null?S.turn-P2.raid:99,P2.flip!=null?S.turn-P2.flip:99);if(age<=2){const q=[...(ADJ[pi]||[])].find(j=>CAP[j]&&S.prov[j]&&S.prov[j].owner!==P2.owner&&!atWar(S.prov[j].owner,P2.owner))??[...(ADJ[pi]||[])].find(j=>CAP[j]);if(q!=null){const c2=CAP[q],a=Math.atan2(c2.z-c.z,c2.x-c.x);
        for(let k=0;k<7;k++){const u=((T*0.01+k*0.045+hsh(pi,k)*0.02)%0.6)+0.15,x=c.x+(c2.x-c.x)*u+(hsh(k,pi)-0.5)*0.03,z=c.z+(c2.z-c.z)*u+(hsh(pi,k*2)-0.5)*0.03;put(k===3?'cart':'person',x,z,a,k===3?0.045:0.03);}}}}
      // Lagerfeuer bei Belagerungen
      if(S.sieges&&S.sieges[pi]&&siegeAt(pi)){for(let j=0;j<4;j++){const a=j/4*6.283+0.4,rr=0.42,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;const fl=0.9+0.25*Math.sin(T*13+j*2.1)+0.12*Math.sin(T*23+j);Q.setFromEuler(E.set(0,T*0.5+j,0));const y=groundAt(x,z);if(y<=0.02||cnt.fire>=CAPN.fire)continue;M.compose(P.set(x,y,z),Q,Sc.set(0.04,0.04*fl*1.3,0.04));IM.fire.setMatrixAt(cnt.fire++,M);}}
    }
    // Wasserräder (nicht in Amerika vor der Neuzeit)
    for(const w of LOW?[]:wheels()){if(cnt.wheel>=CAPN.wheel)break;if(Math.abs(w.x-CAM.tx)>R||Math.abs(w.z-CAM.tz+0.6)>R||!isKnown(w.pi)||!isAct(w.pi))continue;const cu=S.prov[w.pi]&&S.prov[w.pi].cul;if(cu==='indigen'||cu==='steppe')continue;
      Q.setFromEuler(E.set(T*1.2,-w.a,0,'YXZ'));M.compose(P.set(w.x,0.02,w.z),Q,Sc.set(0.05,0.05,0.05));IM.wheel.setMatrixAt(cnt.wheel++,M);}
    // Fischerboote vor Küstenprovinzen
    {const fid=(()=>{try{const i=pidAt(CAM.tx,CAM.tz-0.6),d=i!=null&&i>=0?PROV_DEF[i]:null,th=d&&PCENTER[i]?PCENTER[i].th:0;if(th===4)return's_sampan';if(d&&d.lat>47)return's_fischer_nord';return's_fischer_med';}catch(er){return's_fischer_med';}})();{const bk=shipLoKey(0,null,fid)+e+fid;if(boatE!==bk){if(boatM){g.remove(boatM);}boatM=new THREE.InstancedMesh(shipLoGeo(0,null,fid),MAT,30);boatM.frustumCulled=false;g.add(boatM);boatE=bk;}}let bi=0;
      for(const pi of vis){if(bi>=30)break;let sp=null;try{sp=fleetSeaPos(pi);}catch(er){}if(!sp)continue;const c=CAP[pi];const n=1+Math.floor(hsh(pi,4)*2);
        for(let k=0;k<n&&bi<30;k++){const r=0.12+hsh(pi,k*9)*0.12,ph=hsh(k,pi*7)*6.283,w=0.05+hsh(pi,k)*0.04,ang=T*w+ph,bx=sp.x+(sp.x-c.x)*0.4,bz=sp.z+(sp.z-c.z)*0.4,x=bx+Math.cos(ang)*r,z=bz+Math.sin(ang)*r;if(groundAt(x,z)>0.0)continue;
          Q.setFromEuler(E.set(Math.sin(T*1.3+k)*0.04,-(ang+Math.PI/2),Math.sin(T*1.1+k+pi)*0.05));M.compose(P.set(x,0.004,z),Q,Sc.set(0.055,0.055,0.055));boatM.setMatrixAt(bi++,M);}}
      if(!bi||shipLoKey(0,null,fid)[0]==='-'){boatM.setMatrixAt(0,ZM);bi=1;}boatM.count=bi;boatM.instanceMatrix.needsUpdate=true;}
    if(!fi){FLD.setMatrixAt(0,ZM);fi=1;}FLD.count=fi;FLD.instanceMatrix.needsUpdate=true;if(FLD.instanceColor)FLD.instanceColor.needsUpdate=true;
    let any=0;for(const k in IM){if(!cnt[k]){IM[k].setMatrixAt(0,ZM);cnt[k]=1;}else any+=cnt[k];IM[k].count=cnt[k];IM[k].instanceMatrix.needsUpdate=true;}return any>0;}
  return{g,frame,FARM,IM,FLD};})();
// Kartenwetter: Regen im Herbst, Schnee im Winter im Norden, nur in der Nahsicht
const MAPWX=(()=>{const N=420;const rg=new THREE.PlaneGeometry(0.007,0.13),sg=new THREE.CircleGeometry(0.018,6);
  const rm=new THREE.MeshBasicMaterial({color:'#d0dceb',transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide}),sm=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide});
  const rain=new THREE.InstancedMesh(rg,rm,N),snow=new THREE.InstancedMesh(sg,sm,N);rain.frustumCulled=snow.frustumCulled=false;rain.renderOrder=snow.renderOrder=6;const g=new THREE.Group();g.add(rain,snow);
  const P=[];for(let i=0;i<N;i++)P.push({x:0,z:0,y:-1,v:0,ph:Math.random()*6});const M=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),SC=new THREE.Vector3(1,1,1);let lt=0;
  function kind(){return null;/* ersetzt durch KWET (22.12.): Wetter je Provinz */if(typeof S==='undefined'||!S||BATTLE||CITYV||REDUCED||CAM.d>14)return null;const se=season(),T=THEATERS[CAM.th||0]||THEATERS[0],lat=T.la-(CAM.tz-T.oz)/T.k,wet=((S.turn*37+(CAM.th||0)*11)%10);
    if(se===3)return lat>41?'snow':wet<6?'rain':null;if(se===2)return wet<5&&lat>28?'rain':null;if(se===0)return wet<3&&lat>35?'rain':null;return null;}
  function frame(t){const k=kind();const dt=Math.min(0.1,(t-lt)/1000);lt=t;if(!k){g.visible=false;return false;}if(!g.parent)scene.add(g);g.visible=true;const R=CAM.d*0.55,H=CAM.d*0.35,sn=k==='snow',im=sn?snow:rain,oth=sn?rain:snow;
    E.set(0,-(CAM.yaw||0),0);for(let i=0;i<N;i++){const p=P[i];const gy=Math.max(0,groundAt(p.x,p.z));if(p.y<gy||Math.abs(p.x-CAM.tx)>R||Math.abs(p.z-CAM.tz)>R){p.x=CAM.tx+(Math.random()*2-1)*R;p.z=CAM.tz+(Math.random()*2-1)*R;p.y=Math.max(0,groundAt(p.x,p.z))+Math.random()*H;p.v=sn?0.08+Math.random()*0.05:0.9+Math.random()*0.4;}
      p.y-=p.v*dt;if(sn){p.x+=Math.sin(t*0.0012+p.ph)*0.012*dt;}else{p.x+=0.08*dt;}
      Q.setFromEuler(sn?E.set(-1.2,0,p.ph):E.set(0,-(CAM.yaw||0),0.12));M.compose(V.set(p.x,p.y,p.z),Q,SC);im.setMatrixAt(i,M);oth.setMatrixAt(i,Z);}
    im.instanceMatrix.needsUpdate=true;oth.instanceMatrix.needsUpdate=true;return true;}
  return{frame,kind};})();
let last=performance.now();
