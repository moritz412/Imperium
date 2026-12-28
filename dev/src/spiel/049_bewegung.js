/* ===================== BEWEGUNG (Bewegungspunkte, Reichweite, Marschziele) ===================== */
const TER={plain:{n:'Ebene',c:60},rough:{n:'Wald und Hügel',c:75},mountain:{n:'Gebirge',c:95}},SEA_COST=90,OCEAN_COST=190;
const SEA_SET=new Set(SEA_ROUTES.map(([a,b])=>Math.min(PI[a],PI[b])+'-'+Math.max(PI[a],PI[b])));
const isSeaLink=(i,j)=>SEA_SET.has(Math.min(i,j)+'-'+Math.max(i,j));
let PTER=null;
function pter(i){
  if(!PTER)PTER=PROV_DEF.map((d,k)=>{let m=0,fo=0,n=0;for(const c of PROV_TILES[k]){m+=sampleGrid(MG,c.x,c.z);fo+=sampleGrid(FG,c.x,c.z);n++;}n=Math.max(1,n);m/=n;fo/=n;return m>0.42?'mountain':(m>0.2||fo>0.42)?'rough':'plain';});
  return PTER[i];
}
function maxMP(a){const rs=a.units.map(u=>u.r),gm=(1+genFx(a,'mp'))*(a.rz&&raidKind(a.f)==='steppe'?1.2:1)*(S&&season()===3?0.85:1)*(S&&ep()===4&&a.gen&&a.gen.lvl>=3?1.1:1);const mm=milMp(a);if(rs.includes('art'))return Math.round(70*gm)+mm;if(rs.length&&rs.every(r=>r==='cav'))return Math.round(110*gm)+mm;return Math.round(85*gm)+mm;}
// Flussquerung: Verbindung zweier Provinzen, deren Hauptorte ein Fluss trennt
let RIVX=null;
function segX(ax,az,bx,bz,cx,cz,dx,dz){const d=(bx-ax)*(dz-cz)-(bz-az)*(dx-cx);if(Math.abs(d)<1e-9)return false;const t=((cx-ax)*(dz-cz)-(cz-az)*(dx-cx))/d,u=((cx-ax)*(bz-az)-(cz-az)*(bx-ax))/d;return t>0&&t<1&&u>0&&u<1;}
function riverX(i,j){if(i!=null&&j!=null&&(bridged(i,j)||frozen(i,j)))return false;return riverXraw(i,j);}
function riverXraw(i,j){if(i==null||j==null||i===j)return false;if(!RIVX){RIVX=new Set();const R=RIVERS_DEF.map(rv=>rv.map(([lo,la])=>toXZ(lo,la)));
    for(let a=0;a<PROV_DEF.length;a++){if(!ADJ[a]||!CAP[a])continue;for(const b of ADJ[a]){if(b<=a||isSeaLink(a,b)||!CAP[b])continue;const A=CAP[a],B=CAP[b];
      if(R.some(P=>P.some((p,k)=>k>0&&segX(A.x,A.z,B.x,B.z,P[k-1][0],P[k-1][1],p[0],p[1]))))RIVX.add(a*4096+b);}}}
  return RIVX.has(Math.min(i,j)*4096+Math.max(i,j));}
function riverCost(i,j){return Math.min(roadLv(i),roadLv(j))>=2?8:25;}
function riverDef(a,ti){return!!(a&&a.p!=null&&a.p!==ti&&!a._land&&ADJ[a.p]&&ADJ[a.p].has(ti)&&!isSeaLink(a.p,ti)&&riverX(a.p,ti));}
function stepCost(a,i,j){if(isSeaLink(i,j)&&seaBlocked(a.f,i,j))return 9999;if(isSeaLink(i,j))return OCEAN_SET.has(Math.min(i,j)+'-'+Math.max(i,j))?OCEAN_COST:SEA_COST;let c=TER[pter(j)].c;try{if(a.rz&&raidKind(a.f)==='see'&&feat(i).river&&feat(j).river)c*=0.5;}catch(e){}// v201: Wikinger fahren auf Raubzug mit den Langschiffen flussaufwärts – ohne Hafen und Flotte, halbe Marschkosten
  if(S.prov[i].owner===a.f&&S.prov[j].owner===a.f){if(hasTech(a.f,'roads'))c*=0.7;c=Math.round(c*(1-[0,0.15,0.3,0.4][Math.min(roadLv(i),roadLv(j))]));}if(riverX(i,j))c+=riverCost(i,j);try{c=amkStep(a,i,j,c);}catch(e){}return c;}
function hasAcc(f,o){return o!==f&&o!=='frei'&&o!=='horde'&&!!S.dip[dkey(f,o)]&&dip(f,o).acc>S.turn&&!atWar(f,o);}
function passOk(f,j){const o=S.prov[j].owner;return o===f||(o!=='frei'&&o!=='horde'&&(isAlly(f,o)||hasAcc(f,o)));}
function isNeutralFor(f,j){const o=S.prov[j].owner;return o!==f&&o!=='frei'&&o!=='horde'&&!isAlly(f,o)&&!atWar(f,o)&&!hasAcc(f,o);}
function walkOk(f,j){return passOk(f,j)||isNeutralFor(f,j);}
// Durchmarsch durch neutrales Land: einmal je Runde und Reich Beziehung −4, Meldung
function trespass(a,j){if(!isNeutralFor(a.f,j))return;const o=S.prov[j].owner;S.tres=S.tres||{};const k=a.f+'|'+o;if(S.tres[k]===S.turn)return;S.tres[k]=S.turn;relAdd(a.f,o,-4,'Durchmarsch');
  if(a.f===S.player){addLog(`${a.name} betritt ${PROV_DEF[j].name}, Gebiet von ${FACTIONS[o].name}, ohne Durchmarschrecht. Beziehung −4.`,true,'info');toast(`Neutrales Gebiet: ${FACTIONS[o].name} · Beziehung −4`);}}
function enemyNear(f,j){for(const n of ADJ[j])for(const x of S.armies)if(x.p===n&&!x.boat&&x.f!==f&&x.units.length&&atWar(f,x.f))return true;return false;}
// Kürzeste Wege in (Runden, Restbewegung). Eigenes Land ist begehbar, fremdes Land ist nur Ziel.
// Frei im Feindesland stehen (Moritz 23.12.): Der Spieler rückt ein, ohne die Stadt anzugreifen. a.inl = Provinz, in der das Heer lagert. Wege führen nur vorwärts durch Feindesland, nie als Abkürzung ins eigene.
function feindland(f,j){if(!S||S.mp||f!==S.player)return false;const o=S.prov[j].owner;return o!==f&&(o==='frei'||o==='horde'||atWar(f,o));}
const lagert=(a,ti)=>!!a&&a.inl!=null&&a.inl===a.p&&(ti==null||a.p===ti);
function einruecken(a,dest,pt){
  const R=reachMap(a),L=R.get(dest);if(!L||L.t>0||!feindland(a.f,dest)||a.boat||a.hnPass||a.mp<=0)return false;
  if(wikRaidLock(a,dest)){wikLockModal(a,dest,()=>einruecken(a,dest,pt));return false;}
  const prev=L.prev;if(prev!==a.p&&prev>=0){walkPath(a,R,prev);if(a.p!==prev)return false;}
  if(a.st==='belagern')liftSiege(a);clearStance(a);a.sFrom=a.p;a.p=dest;a.inl=dest;a.mp=0;a.goal=null;a.goalPt=null;a.rein=0;
  setPos(a,dest,pt&&ptIn(dest,pt)?pt:campPt(dest,a.sFrom));
  if(S.known){let kn=false;for(const m of[dest,...ADJ[dest]])if(isAct(m)&&!S.known[m]){S.known[m]=true;kn=true;}if(kn)try{applyKnown();refreshOwnership();}catch(e){}}
  return true;}
function reachMap(a,maxT=8){if(a.boat)return new Map([[a.p,{t:0,r:0,prev:-1,own:true,c:0}]]);
  const mx=maxMP(a),R=new Map(),key=l=>l.t*1000-l.r,q=[a.p];
  R.set(a.p,{t:0,r:Math.max(0,a.mp),prev:-1,own:true,c:0});
  while(q.length){
    let bi=0;for(let k=1;k<q.length;k++)if(key(R.get(q[k]))<key(R.get(q[bi])))bi=k;
    const i=q.splice(bi,1)[0],L=R.get(i);
    for(const j of ADJ[i]){
      if(!isAct(j))continue;
      const c=stepCost(a,i,j);let t=L.t,rr=L.r;
      if(!(rr>=c||rr>=mx&&rr>0)){t++;rr=mx;if(t>maxT)continue;}
      rr=Math.max(0,rr-c);
      const own=walkOk(a.f,j),fl=!own&&feindland(a.f,j);if(own&&i!==a.p&&!walkOk(a.f,i))continue;
      if(!own||enemyNear(a.f,j)||burgStop(a.f,j)!=null)rr=0;
      const N={t,r:rr,prev:i,own,c},O=R.get(j);
      if(!O||key(N)<key(O)){R.set(j,N);if((own||fl)&&!q.includes(j))q.push(j);}
    }
  }
  return R;
}
function pathTo(R,dest){const p=[];let k=dest;while(k!=null&&k!==-1){p.unshift(k);const l=R.get(k);if(!l)return[];k=l.prev;}p.shift();return p;}
function walkPath(a,R,dest){if(a.hnPass)return false;let moved=false,kn=false;const me=a.f===S.player&&S.known;for(const n of pathTo(R,dest)){const l=R.get(n);if(!l.own&&l.t===0&&feindland(a.f,n)&&(n!==dest||a.rein)){const g=a.goal,gp=a.goalPt,rn=a.rein;if(einruecken(a,n,n===dest?gp:null)){moved=true;if(n!==dest){a.goal=g;a.goalPt=gp;a.rein=rn;}}break;}if(!l.own||l.t>0)break;a.p=n;a.mp=l.r;moved=true;trespass(a,n);if(me)for(const m of[n,...ADJ[n]])if(isAct(m)&&!S.known[m]){S.known[m]=true;kn=true;}}if(kn){try{applyKnown();refreshOwnership();}catch(e){}}if(moved)clearStance(a);return moved;}
// Freie Aufstellung: a.pos={pi,x,z} gilt nur, solange das Heer in dieser Provinz steht
function posOf(a){return a&&a.pos&&a.pos.pi===a.p?a.pos:null;}
function ptIn(pi,pt){return!!pt&&pidAt(pt.x,pt.z)===pi;}
function borderPt(from,to){const A=CAP[from],B=CAP[to];let last=0;for(let t=0;t<=1;t+=0.02){if(pidAt(A.x+(B.x-A.x)*t,A.z+(B.z-A.z)*t)!==from)break;last=t;}
  const L=Math.hypot(B.x-A.x,B.z-A.z)||1,t=Math.max(0,last-0.32/L);return{pi:from,x:A.x+(B.x-A.x)*t,z:A.z+(B.z-A.z)*t,face:Math.atan2(B.x-A.x,B.z-A.z)};}
function setPos(a,pi,pt){if(!a)return;a.pos=pt&&ptIn(pi,pt)?{pi,x:+pt.x.toFixed(3),z:+pt.z.toFixed(3)}:null;}
function turnsTxt(t){return t===0?'diese Runde':t===1?'nächste Runde':`in ${t} Runden`;}
// Heere zusammenführen (Wunsch Moritz 23.12.): ein Heer auf ein anderes ziehen, Frage, bestätigen. Passt nicht alles hinein, wird aufgefüllt und der Rest bleibt eigenständig.
const x_id=x=>x.id;
function heereVereinen(z,a,still){const frei=armyMax(z.f)-z.units.length;if(!z||!a||z===a||frei<=0){delete a.verein;if(!still)toast(`${z.name} ist schon voll besetzt.`);return false;}
  const alle=a.units.length<=frei,L=alle?a.units.slice():a.units.slice(0,frei);z.units.push(...L);z.mp=Math.min(z.mp,a.mp);delete a.verein;
  if(alle){if(genOf(a).lvl>genOf(z).lvl)z.gen=a.gen;if(a.tr&&!z.tr)z.tr=a.tr;S.armies.splice(S.armies.indexOf(a),1);UI.army=z.id;}else a.units=a.units.slice(frei);
  if(!still){AUDIO.sfx('build');toast(alle?`${a.name} geht in ${z.name} auf`:`${z.name} ist aufgefüllt, ${a.units.length} ${a.units.length===1?'Einheit bleibt':'Einheiten bleiben'} bei ${a.name}`);}return alle;}
function vereinZiel(a,x,y,pi){if(!S||S.mp)return null;const P=new THREE.Vector3();let b=null,bd=58;for(const[id,t]of TOK){const z=getArmy(id);if(!z||z===a||z.f!==a.f||z.boat||!t.g.visible||z.p!==pi&&z.p!==a.p)continue;for(const h of[.05,.42]){P.copy(t.g.position);P.y+=h;P.project(camera);if(P.z>1)continue;const d=Math.hypot((P.x+1)/2*innerWidth-x,(1-P.y)/2*innerHeight-y);if(d<bd){bd=d;b=z;}}}return b;}
function vereinFrage(a,z,pt,da){if(!S||!S.armies.includes(a)||!S.armies.includes(z))return;const mx=armyMax(a.f),frei=mx-z.units.length,n=a.units.length,E=k=>`${k} ${k===1?'Einheit':'Einheiten'}`,R=a.p===z.p?{t:0}:reachMap(a).get(z.p);
  if(!R){toast('Dieses Heer ist zu weit entfernt.');return;}
  const txt=frei<=0?`${z.name} ist mit ${E(mx)} schon voll.`:n<=frei?`${a.name} (${E(n)}) geht in ${z.name} (${E(z.units.length)}) auf. Zusammen sind es ${E(n+z.units.length)}.`:`${z.name} hat noch Platz für ${E(frei)}. Der Rest bleibt als ${a.name} bestehen.`;
  const B=[{label:'Abbrechen',fn:()=>refresh()}];if(!da&&a.p!==z.p)B.push({label:'Nur hinmarschieren',fn:()=>{delete a.verein;marchTo(a,z.p,{x:pt.x+.5,z:pt.z+.12});}});
  if(frei>0)B.push({label:'Zusammenführen',cls:'primary',fn:()=>{if(a.p===z.p){heereVereinen(z,a);UI.mode='army';refresh();return;}a.verein=z.id;const q=posOf(z)||CAP[z.p];marchTo(a,z.p,{x:q.x,z:q.z});}});
  showModal(`<h2>Truppen zusammenführen?</h2><p>${esc(txt)}</p>${R.t>0?`<p class="note">Ankunft ${esc(turnsTxt(R.t))}.</p>`:''}`,B);}
function marchTo(a,dest,pt){
  if(!S||S.over||!a)return;
  if(a.hnPass){toast(hnPassTxt(a));UI.preview=null;UI.previewPt=null;refresh();return;}
  if(a.st==='belagern'&&a.sieg!=null&&siegeAt(a.sieg)){
    if(dest===a.sieg){if(a.mp>0)orderMove(a,dest);else toast('Sturm in der nächsten Runde möglich.');return;}
    if(!UI._liftOk){UI.preview=null;UI.previewPt=null;showModal(`<h2>Belagerung abbrechen?</h2><p>${esc(a.name)} belagert ${esc(PROV_DEF[a.sieg].city||PROV_DEF[a.sieg].name)} seit ${siegeAt(a.sieg).t} ${siegeAt(a.sieg).t===1?'Runde':'Runden'}. Wenn das Heer abzieht, ist der Fortschritt verloren.</p>`,
      [{label:'Belagerung fortsetzen',cls:'primary',fn:()=>{UI.mode='army';refresh();}},{label:'Abziehen',fn:()=>{UI._liftOk=true;try{marchTo(a,dest,pt);}finally{UI._liftOk=false;}}}]);return;}}
  const R=reachMap(a),L=R.get(dest);
  if(!L||dest===a.p){toast('Dieses Ziel ist nicht erreichbar.');return;}
  if(isNeutralFor(a.f,dest)&&L.t===0&&!UI._neuOk){const o=S.prov[dest].owner,d=dip(a.f,o);UI.preview=null;UI.previewPt=null;
    showModal(`<h2>Gebiet von ${esc(FACTIONS[o].name)}</h2><p class="sub">${esc(PROV_DEF[dest].name)} · Beziehung ${fmtNum(relation(a.f,o))}</p><p>Du hast kein Durchmarschrecht. Dein Heer kann trotzdem einrücken: ${esc(FACTIONS[o].name)} nimmt das übel (Beziehung −4, jede Runde im Land −2), es gibt aber keinen Krieg. Ein Durchmarschrecht kannst du in der Diplomatie aushandeln.</p>${d.st==='ally'?'':'<p class="note">Willst du die Provinz erobern, wähle Angreifen. Das ist eine Kriegserklärung.</p>'}`,
      [{label:'Abbrechen'},{label:'Angreifen',fn:()=>{orderMove(a,dest);}},{label:'Durchziehen',cls:'primary',fn:()=>{UI._neuOk=true;try{marchTo(a,dest,pt);}finally{UI._neuOk=false;}}}]);return;}
  const foreign=!walkOk(a.f,dest);
  if(feindland(a.f,dest)&&!UI._stadt&&pt&&Math.hypot(pt.x-CAP[dest].x,pt.z-CAP[dest].z)>.34){UI.preview=null;UI.previewPt=null;UNDO=null;UI.army=a.id;
    if(L.t===0){if(einruecken(a,dest,pt)){AUDIO.sfx('march');toast(`${a.name} lagert in ${PROV_DEF[dest].name}`);}UI.sel=a.p;UI.mode='army';refresh();return;}
    a.rein=1;a.goal=dest;a.goalPt={x:pt.x,z:pt.z};if(walkPath(a,R,dest))AUDIO.sfx('march');a.goal=dest;a.goalPt={x:pt.x,z:pt.z};a.rein=1;UI.sel=a.p;UI.mode='army';toast(`${a.name} marschiert nach ${PROV_DEF[dest].name}, Ankunft ${turnsTxt(L.t)}`);refresh();return;}
  a.rein=0;
  let us=null;try{us=undoPrep(a,R,dest);}catch(e){us=null;}UNDO=null;
  BEST_T=performance.now();if(walkPath(a,R,dest))AUDIO.sfx('march');
  UI.preview=null;UI.previewPt=null;UI.sel=a.p;UI.army=a.id;
  if(a.p===dest&&siegersIn(dest,a.f).length&&(S.prov[dest].owner===a.f||isAlly(a.f,S.prov[dest].owner))){a.goal=null;a.goalPt=null;UI.mode='army';if(a.f===S.player&&lagerSelbst(a,dest)){refresh();lagerWahl(a,dest,res=>{if(res)showBattle(res);});return;}const res=reliefBattle(a,dest);refreshOwnership();refresh();if(res)showBattle(res);return;}
  if(foreign&&L.t===0){a.goal=null;a.goalPt=null;a.pos=borderPt(a.p,dest);UI.mode='army';refresh();orderMove(a,dest);return;}
  if(us&&!(foreign&&L.t===0))us.ok=true;
  if(a.p!==dest){a.goal=dest;a.goalPt=ptIn(dest,pt)?{x:pt.x,z:pt.z}:null;if(!foreign&&a.p!==dest)a.pos=null;toast(`${a.name} marschiert nach ${PROV_DEF[dest].name}, Ankunft ${turnsTxt(L.t)}`);}
  else{
    a.goal=null;a.goalPt=null;setPos(a,dest,pt);
    const near=x=>{if(!pt)return true;const q=posOf(x)||CAP[dest];return Math.hypot(q.x-pt.x,q.z-pt.z)<0.45;};
    const other=S.armies.find(x=>x!==a&&x.f===a.f&&x.p===dest&&!x.boat&&(a.verein===x.id||x.units.length<armyMax(a.f)&&near(x)));
    if(other){if(a.verein===x_id(other)){const z=other;if(heereVereinen(z,a))a=z;}else setTimeout(()=>vereinFrage(a,other,pt,true),350);}
  }
  try{undoSet(us,a);}catch(e){UNDO=null;}
  UI.mode=a.mp>0?'move':'army';refresh();
}
// Rückgängig für die letzte Bewegung: nur eigener Marsch in dieser Runde, ohne Kampf, ohne Aufdecken, ohne fremdes Gebiet und ohne Belagerung
let UNDO=null;
function knownN(){if(!S.known)return 0;let n=0;for(const k in S.known)if(S.known[k])n++;return n;}
function undoPrep(a,R,dest){if(!S||S.mp||a.f!==S.player||a.st==='belagern'||a.sieg!=null&&siegeAt(a.sieg))return null;
  const path=pathTo(R,dest);if(path.some(n=>isNeutralFor(a.f,n)||!isKnown(n)))return null;
  const cl=x=>JSON.parse(JSON.stringify(x));
  return{turn:S.turn,id:a.id,idx:S.armies.indexOf(a),arm:cl(a),oth:S.armies.filter(x=>x!==a&&x.f===a.f&&x.p===dest).map(x=>cl(x)),kn:knownN(),from:a.p,to:dest};}
function undoSet(us,a){UNDO=null;if(!us||!us.ok||!a)return;if(knownN()!==us.kn)return;if(a.id===us.id&&a.p===us.arm.p&&JSON.stringify(a)===JSON.stringify(us.arm))return;
  UNDO=Object.assign(us,{cur:a.id,post:JSON.stringify(a)});}
function undoValid(){const U=UNDO;if(!U||!S||S.mp||S.over||S.turn!==U.turn||busy||BATTLE)return false;const a=getArmy(U.cur);return!!a&&JSON.stringify(a)===U.post;}
function undoMove(){if(!undoValid()){UNDO=null;toast('Dieser Zug lässt sich nicht mehr zurücknehmen.');refresh();return;}
  const U=UNDO;UNDO=null;const cur=getArmy(U.cur);
  const put=(o,snap)=>{for(const k of Object.keys(o))delete o[k];Object.assign(o,JSON.parse(JSON.stringify(snap)));};
  if(U.cur!==U.id){// vereinigt: Ziel-Heer zurücksetzen, ursprüngliches Heer wieder einsetzen
    const so=U.oth.find(x=>x.id===U.cur);if(so)put(cur,so);S.armies.splice(Math.min(U.idx,S.armies.length),0,JSON.parse(JSON.stringify(U.arm)));}
  else put(cur,U.arm);
  try{AUDIO.sfx('click');}catch(e){}UI.army=U.id;UI.sel=U.from;UI.preview=null;UI.previewPt=null;const a=getArmy(U.id);UI.mode=a&&a.mp>0?'move':'army';
  try{syncTokens();}catch(e){}toast(`Marsch zurückgenommen: ${a?a.name:'Heer'} steht wieder in ${PROV_DEF[U.from].name}.`);refresh();}
function undoHtml(a){return undoValid()&&UNDO.cur===a.id?`<div class="row" style="margin:0 0 8px"><button class="btn" data-act="undoMove">↶ Letzten Marsch zurücknehmen</button></div>`:'';}
function trespassRound(){S.tres2=S.tres2||{};for(const a of S.armies){if(!a.units.length||!isNeutralFor(a.f,a.p))continue;const o=S.prov[a.p].owner,k=a.f+'|'+o;if(S.tres2[k]===S.turn)continue;S.tres2[k]=S.turn;relAdd(a.f,o,-2,'Durchmarsch');}}
// Feldzugsziele für den Spieler: Heer zieht über Runden zum Ziel, hält vor jedem Angriff, bei Feindheeren und ohne Nachschub
function fzPass(a,n,t){if(!isAct(n))return false;if(n===t||passOk(a.f,n))return true;const o=S.prov[n].owner;return o!==a.f&&o!=='frei'&&o!=='horde'&&atWar(a.f,o);}
function fzBfs(a,t){const prev=new Map([[a.p,-1]]),q=[a.p];for(let h=0;h<q.length;h++){const c=q[h];if(c===t)break;for(const n of ADJ[c]){if(prev.has(n)||isSeaLink(c,n)||!fzPass(a,n,t))continue;prev.set(n,c);q.push(n);}}return prev;}
function fzPath(a,t){if(a.p===t)return[];const prev=fzBfs(a,t);if(!prev.has(t))return null;const p=[];for(let k=t;k!==a.p;k=prev.get(k))p.unshift(k);return p;}
function fzCands(a){const prev=fzBfs(a,-1),d=new Map([[a.p,0]]);const out=[];for(const [n,c] of prev){if(c===-1)continue;d.set(n,d.get(c)+1);}
  for(const [n,h] of d){const o=S.prov[n].owner;if(n===a.p||o===a.f||o==='frei'||o==='horde'||!atWar(a.f,o)||!isKnown(n)||h>12)continue;out.push({n,h,o,cap:capitalOf(o)===n});}
  const k=c=>c.h-(c.cap?1.5:0);return out.sort((x,y)=>k(x)-k(y)).slice(0,14);}
function fzDl(h){return Math.max(6,Math.min(16,4+2*h));}
function fzStart(a,t){const P=fzPath(a,t);if(!P){toast('Kein Landweg zu diesem Ziel.');return false;}a.fz={t,t0:S.turn,dl:S.turn+fzDl(P.length),o:S.prov[t].owner};
  addLog(`${a.name} bricht zum Feldzug gegen ${PROV_DEF[t].name} auf (${FACTIONS[S.prov[t].owner].name}). Frist: ${fzDl(P.length)} Runden.`,true,'info',a.f);fzStep(a);
  if(a.goal!=null&&a.mp>0){const R=reachMap(a);if(R.get(a.goal)){walkPath(a,R,a.goal);if(a.p===a.goal){a.goal=null;a.goalPt=null;}}fzStep(a);}return true;}
function fzEnd(a,ok,why){const Z=a.fz;if(!Z)return;a.fz=null;const me=a.f,nm=PROV_DEF[Z.t].name;
  if(ok===true){try{genDeed(a,'fz');fameRefresh(a);}catch(e){}wwAdd(me,-6);if(isHumanP(me))addLog(`Feldzug erfolgreich: ${a.name} hält ${nm}. Ruhm für ${genOf(a).n}, Kriegsmüdigkeit −6.`,true,'good',me);try{if(me===S.player)chronAdd('hist',`Feldzug nach ${nm} erfolgreich`);}catch(e){}}
  else if(ok===false){wwAdd(me,5);if(isHumanP(me))addLog(`Feldzug gescheitert: ${a.name} hat ${nm} nicht rechtzeitig genommen. Kriegsmüdigkeit +5.`,true,'bad',me);}
  else if(why&&isHumanP(me))addLog(why,true,'info',me);}
// hält bei Feindheer im eigenen Feld oder auf dem nächsten Wegfeld (ab halber Stärke), daneben nur, wenn es mindestens gleich stark ist
function fzFoe(a,P){const mine=armyPower(a),on=new Set([a.p,P[0]]);for(const x of S.armies){if(x.boat||x.f===a.f||!x.units.length||!atWar(a.f,x.f))continue;const w=armyPower(x);if(on.has(x.p)&&w>=mine*0.5||ADJ[a.p].has(x.p)&&w>=mine)return x;}return null;}
function fzStep(a){const Z=a.fz;if(!Z||!S.armies.includes(a))return;const t=Z.t,o=S.prov[t].owner,me=a.f,nm=PROV_DEF[t].name;
  const say=(m,k)=>{if(Z.n===S.turn)return;Z.n=S.turn;if(isHumanP(me))addLog(m,true,k||'info',me);};
  if(o===me){fzEnd(a,true);return;}
  if(isAlly(me,o)){fzEnd(a,null,`Feldzug von ${a.name} beendet: ${nm} gehört jetzt einem Verbündeten.`);return;}
  if(!atWar(me,o)){fzEnd(a,null,`Feldzug von ${a.name} beendet: kein Krieg mehr mit ${FACTIONS[o].name}.`);return;}
  if(S.turn>Z.dl){fzEnd(a,false);return;}
  if(a.boat||a.st==='belagern')return;
  const P=fzPath(a,t);if(!P){fzEnd(a,null,`${a.name} findet keinen Landweg nach ${nm}. Der Feldzug wurde abgebrochen.`);return;}
  const left=Z.dl-S.turn,lt=left===1?'noch 1 Runde':`noch ${left} Runden`;
  if(a.unsup!=null&&a.unsup>=S.turn-1&&S.prov[a.p].owner!==me){a.goal=null;say(`${a.name} hält an: Der Nachschub reißt ab (Feldzug gegen ${nm}, ${lt}).`,'bad');return;}
  const foe=fzFoe(a,P);if(foe){a.goal=null;a.goalPt=null;say(`${a.name} hält an: ${foe.name} (${FACTIONS[foe.f].name}, Stärke ${Math.round(armyPower(foe))}) steht in ${PROV_DEF[foe.p].name}. Feldzug gegen ${nm}, ${lt}.`,'bad');return;}
  const i=P.findIndex(n=>!passOk(me,n));
  if(i===0){a.goal=null;a.goalPt=null;if(!posOf(a))try{a.pos=borderPt(a.p,P[0]);}catch(e){}say(`${a.name} steht vor ${PROV_DEF[P[0]].name} und wartet auf den Angriffsbefehl (Feldzug gegen ${nm}, ${lt}).`);return;}
  const stop=i<0?t:P[i-1];if(stop!==a.p&&a.goal!==stop){a.goal=stop;a.goalPt=null;}}
function fzHtml(a){if(a.f!==S.player)return'';const Z=a.fz;
  if(Z){const P=fzPath(a,Z.t),left=Z.dl-S.turn,nx=P?P.find(n=>!passOk(a.f,n)):null;return`<div class="fzline"><b>⚑ Feldzug gegen ${esc(PROV_DEF[Z.t].name)}</b><small>${esc(FACTIONS[S.prov[Z.t].owner].name)} · noch ${left} ${left===1?'Runde':'Runden'}${P?` · ${P.length} ${P.length===1?'Provinz':'Provinzen'} entfernt`:' · kein Landweg'}${nx!=null&&nx!==Z.t?` · nächster Angriff: ${esc(PROV_DEF[nx].name)}`:''}</small><small>Erfolg: Ruhm für den Feldherrn, Kriegsmüdigkeit −6. Scheitern: Kriegsmüdigkeit +5. Das Heer zieht selbst, hält aber vor jedem Angriff, bei starken Feindheeren und ohne Nachschub.</small><div class="row" style="margin-top:6px"><button class="btn" data-act="fzEnd">Feldzug abbrechen</button></div></div>`;}
  if(!rivals(a.f).some(x=>atWar(a.f,x)))return'';return`<div class="row" style="margin-top:8px"><button class="btn" data-act="fzPick">⚑ Feldzug ausrufen</button></div>`;}
function openFzPick(a){const C=fzCands(a);if(!C.length){toast('Kein erreichbares Kriegsziel auf dem Landweg.');return;}
  showModal(`${heroOr('war_feldzug',null,S.turn)}<h2>Feldzug ausrufen</h2><p class="sub">${esc(a.name)} · Ziel wählen. Das Heer marschiert selbst und hält vor jedem Angriff.</p><div class="list">${C.map(c=>`<button class="arow" data-fzt="${c.n}"><span class="crest" style="${cst(c.o)}"></span><span class="nm"><b>${esc(PROV_DEF[c.n].name)}${c.cap?' <em class="nemtag">Hauptstadt</em>':''}</b><small>${esc(FACTIONS[c.o].name)} · ${c.h} ${c.h===1?'Provinz':'Provinzen'} entfernt · Frist ${fzDl(c.h)} Runden</small></span></button>`).join('')}</div>`,[{label:'Abbrechen'}]);
  document.querySelectorAll('[data-fzt]').forEach(b=>b.onclick=()=>{const t=+b.dataset.fzt;closeModal();if(fzStart(a,t)){toast(`Feldzug gegen ${PROV_DEF[t].name} ausgerufen`);AUDIO.sfx('march');}UI.mode='army';refresh();});}
function fzDraw(a){if(!a.fz)return;const P=fzPath(a,a.fz.t);if(!P||!P.length)return;const nodes=[a.p,...P],tok=TOK.get(a.id),pts=[],cols=[],C=new THREE.Color('#e07a2e');
  for(let k=0;k+1<nodes.length;k++){const A=k===0&&tok?tok.target:CAP[nodes[k]],B=CAP[nodes[k+1]],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),n=Math.max(6,Math.ceil(len/0.12)),end=k+2===nodes.length?Math.max(0.5,1-0.25/len):1;
    for(let i=k===0?0:1;i<=n;i++){const u=i/n*end,x=A.x+dx*u,z=A.z+dz*u;pts.push(new THREE.Vector3(x,groundAt(x,z)+0.04,z));cols.push(C);}}
  if(pts.length<2)return;ribbon(pts,pts.map(()=>new THREE.Color('#15110c')),0.05,PATHBG,4);ribbon(pts,cols,0.028,PATHMAT,5);}

// ===== Söldner mit Risiko und Tross (Heer Stufe 2) =====
// Söldner: ab Epoche 2 ohne Kaserne und ohne Aushebungsplatz anwerbbar, doppelter Sold. Bleibt der Sold aus (Kasse < 0), gehen sie: desertieren, plündern oder laufen zum Feind über.
// Condottieri zählen als Söldner (Risiko), ihr Sold bleibt wie bisher. Die KI wirbt keine Söldner an und ist vom Risiko ausgenommen.
const SLD_ROLES=['spear','sword','missile','cav'],SLD_TURN=3;
const isSld=u=>!!u&&(!!u.sld||u.v==='condott');
function sldOn(f){return ep()>=2&&isHumanP(f);}
function sldOpts(f){const L=SLD_ROLES.filter(r=>!((r==='cav')&&noHorse(f,r))).map(r=>({r,v:null}));if(typeAvail(f,'condott'))L.push({r:'cav',v:'condott'});return L;}
function sldCost(f,o){return Math.round(ruest(f)*unitStat(f,o.r,o.v).cost*(o.v?1.25:1.5)*(S.scen?EPOCH_COST[ep()]||1:1));}
function sldUpk(f,o){const st=unitStat(f,o.r,o.v);return Math.round(o.v?st.upk:st.upk*2);}
function sldWhere(a){const o=S.prov[a.p].owner;return !a.boat&&(o===a.f||isAlly(a.f,o));}
function sldLeft(f){const F=S.fac[f];return F.sldT===S.turn?Math.max(0,SLD_TURN-(F.sldN||0)):SLD_TURN;}
function sldHire(a,i){const f=a.f,o=sldOpts(f)[i];if(!o||!sldOn(f)||!sldWhere(a)||a.units.length>=armyMax(f)||sldLeft(f)<=0)return false;const c=sldCost(f,o),F=S.fac[f];if(F.gold<c)return false;
  F.gold-=c;const u=newUnit(f,o.r,o.v);if(!o.v)u.sld=1;u.xp=Math.max(u.xp||0,20);a.units.push(u);if(F.sldT!==S.turn){F.sldT=S.turn;F.sldN=0;}F.sldN++;
  addLog(`${a.name} wirbt Söldner an: ${uStat(f,u).name} für ${c} Gold.`,true,'info');return true;}
function sldCount(f){let n=0,g=0;for(const a of S.armies)if(a.f===f)for(const u of a.units)if(isSld(u)){n++;g+=uStat(f,u).upk;}return{n,g:Math.round(g)};}
function cashTurns(f){const n=income(f).net,g=S.fac[f].gold;return n>=0?null:Math.max(0,Math.floor(g/-n));}
// Kasse leer: jede Söldnereinheit mit 60 % Wahrscheinlichkeit weg – halb desertiert, ein Viertel plündert, ein Viertel läuft über
function sldUnpaid(f){let gone=0;const hit={d:0,p:0,x:0};
  for(const a of S.armies.filter(x=>x.f===f&&x.units.length))for(const u of a.units.slice()){if(!isSld(u)||Math.random()>0.6)continue;
    const r=Math.random(),nm=uStat(f,u).name;a.units.splice(a.units.indexOf(u),1);gone++;
    if(r<0.5){hit.d++;addLog(`Kein Sold: ${nm} aus ${a.name} ziehen ab.`,true,'bad');continue;}
    if(r<0.75){hit.p++;const P=S.prov[a.p];P.unrest=(P.unrest||0)+3;if(P.owner===f)addMod(f,'order',-1,4,'Söldner plündern');addLog(`Kein Sold: ${nm} plündern ${PROV_DEF[a.p].name} und verschwinden. Unruhe +3.`,true,'bad');continue;}
    const foe=S.armies.find(b=>b.f!==f&&b.f!=='frei'&&b.f!=='horde'&&b.units.length&&b.units.length<armyMax(b.f)&&atWar(f,b.f)&&(b.p===a.p||ADJ[a.p].has(b.p)));
    if(foe){hit.x++;const v=Object.assign({},u);delete v.sld;foe.units.push(v);addLog(`Kein Sold: ${nm} laufen zu ${FACTIONS[foe.f].name} über (${foe.name}).`,true,'bad');}
    else{hit.d++;addLog(`Kein Sold: ${nm} aus ${a.name} ziehen ab.`,true,'bad');}}
  if(gone){removeEmpty();try{chronAdd&&chronAdd('sold',`${gone} Söldnereinheiten verlassen das Heer, weil der Sold ausbleibt.`);}catch(e){}if(f===S.player)S.sldMut={n:gone,d:hit.d,p:hit.p,x:hit.x};}
  return gone;}
// Tross: ohne Kampfkraft, Nachschub reicht 3 statt 2 Provinzen weit. Kostet Aufstellung und Unterhalt; geht bei einer verlorenen Schlacht an den Sieger.
const trossCost=()=>Math.round(60*(EPOCH_COST[ep()]||1)),trossUpkOne=()=>Math.round(5*(EPOCH_COST[ep()]||1));
function trossUpk(f){let n=0;for(const a of S.armies)if(a.f===f&&a.tr&&a.units.length)n++;return n*trossUpkOne();}
function trossBuy(a){const f=a.f;if(a.tr||a.boat||S.prov[a.p].owner!==f||S.fac[f].gold<trossCost())return false;S.fac[f].gold-=trossCost();a.tr={t:S.turn};addLog(`${a.name} stellt einen Tross auf: Nachschub reicht jetzt 3 Provinzen weit.`,true,'info');return true;}
function trossLost(a,by){if(!a.tr)return;a.tr=null;const loot=Math.round(30*(EPOCH_COST[ep()]||1));if(by&&S.fac[by]){S.fac[by].gold+=loot;}
  if(a.f===S.player)addLog(`Der Tross von ${a.name} ist verloren${by&&FACTIONS[by]?`, ${FACTIONS[by].name} erbeutet ${loot} Gold`:''}. Nachschub reicht wieder nur 2 Provinzen weit.`,true,'bad');
  else if(by===S.player)addLog(`Wir erbeuten den Tross von ${a.name}: +${loot} Gold.`,true,'good');}
function sldHtml(a){if(a.f!==S.player||!a.units.length)return'';const f=a.f,on=sldOn(f),n=a.units.filter(isSld).length;let h='<div class="sldbox">';
  if(n){const C=sldCount(f),k=cashTurns(f);h+=`<p class="note" style="margin:6px 0 2px"><b>Söldner in diesem Heer: ${n}</b> · im Reich ${C.n}, Sold ${C.g} Gold je Runde.${k!=null?` <b style="color:#e0a050">Die Kasse reicht noch ${k} ${k===1?'Runde':'Runden'}.</b> Danach ziehen Söldner ab, plündern oder laufen über.`:' Bleibt der Sold aus, ziehen sie ab, plündern oder laufen über.'}</p>`;}
  const tr=a.tr;h+=tr?sysImg('war_tross','small')+`<p class="note" style="margin:6px 0 2px">🐂 <b>Tross</b> · Unterhalt ${trossUpkOne()} Gold je Runde. Geht bei einer verlorenen Schlacht verloren.</p>`:'';
  h+='<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">';
  if(on){const ok=sldWhere(a)&&a.units.length<armyMax(f)&&sldLeft(f)>0;h+=`<button class="btn" data-act="sldPick"${ok?'':' disabled'}>⚔ Söldner anwerben</button>`;}
  if(!tr){const ok=!a.boat&&S.prov[a.p].owner===f&&S.fac[f].gold>=trossCost();h+=`<button class="btn" data-act="trBuy"${ok?'':' disabled'} title="Nachschub reicht 3 statt 2 Provinzen weit">🐂 Tross aufstellen · ${trossCost()} Gold</button>`;}
  else h+=`<button class="btn" data-act="trDrop">Tross auflösen</button>`;
  h+='</div>';if(!tr&&!a.boat&&S.prov[a.p].owner!==f)h+='<p class="note" style="margin:2px 0 0">Einen Tross stellt man in eigener Provinz auf.</p>';
  if(on&&!sldWhere(a))h+='<p class="note" style="margin:2px 0 0">Söldner wirbt man in eigenem oder verbündetem Land an.</p>';
  else if(on&&a.units.length>=armyMax(f))h+='<p class="note" style="margin:2px 0 0">Das Heer ist voll.</p>';
  else if(on&&sldLeft(f)<=0)h+=`<p class="note" style="margin:2px 0 0">In dieser Runde sind schon ${SLD_TURN} Söldner angeworben.</p>`;
  return h+'</div>';}
function openSldPick(a){const f=a.f,L=sldOpts(f),F=S.fac[f],left=sldLeft(f),free=armyMax(f)-a.units.length,k=cashTurns(f),C=sldCount(f);
  showModal(`${heroOr('war_soeldner',null,S.turn)}<h2>Söldner anwerben</h2><p class="sub">${esc(a.name)} · ohne Kaserne, sofort einsatzbereit. Noch ${Math.min(left,free)} in dieser Runde · Gold ${fmtNum(Math.round(F.gold))}</p>
  <p class="note">Söldner kosten doppelten Sold. Ist die Kasse leer, ziehen sie ab, plündern das Land oder laufen zum Feind über. Jetzt im Reich: ${C.n} Söldner, ${C.g} Gold Sold je Runde.${k!=null?` <b style="color:#e0a050">Die Kasse reicht noch ${k} ${k===1?'Runde':'Runden'}.</b>`:''}</p>
  <div class="list">${L.map((o,i)=>{const st=unitStat(f,o.r,o.v),c=sldCost(f,o),ok=F.gold>=c&&left>0&&free>0;return`<button class="arow" data-sld="${i}"${ok?'':' disabled'}><span class="nm"><b>${esc(o.v?st.name:st.name+' (Söldner)')}</b><small>Stärke ${st.str} · ${c} Gold · Sold ${sldUpk(f,o)} je Runde</small></span></button>`;}).join('')}</div>`,[{label:'Fertig'}]);
  document.querySelectorAll('[data-sld]').forEach(b=>b.onclick=()=>{if(sldHire(a,+b.dataset.sld)){AUDIO.sfx('click');openSldPick(a);try{refresh();}catch(e){}}});}
function advanceGoals(){trespassRound();try{fleetGoals();}catch(e){console.warn('Flottenziele',e);}
  for(const a of S.armies.filter(x=>x.f===S.player&&x.fz))try{fzStep(a);}catch(e){console.warn('Feldzug',e);}
  for(const a of S.armies.filter(x=>x.f===S.player&&x.goal!=null)){
    if(!S.armies.includes(a))continue;
    const g=a.goal,R=reachMap(a),L=R.get(g);
    if(!L||!isAct(g)){a.goal=null;addLog(`${a.name} findet keinen Weg nach ${PROV_DEF[g].name}. Der Marsch wurde abgebrochen.`,true,'info');continue;}
    walkPath(a,R,g);
    if(a.p===g){a.goal=null;setPos(a,g,a.goalPt);a.goalPt=null;if(a.verein!=null){const z=getArmy(a.verein);if(z&&z.f===a.f&&z.p===a.p&&!z.boat){const n=a.name;if(heereVereinen(z,a,true))addLog(`${n} ist angekommen und in ${z.name} aufgegangen.`,true,'info');continue;}delete a.verein;}if(a.rly){a.rly=0;const o=S.armies.find(x=>x!==a&&x.f===a.f&&x.p===g&&!x.boat&&x.units.length+a.units.length<=armyMax(a.f));if(o){o.units.push(...a.units);o.mp=Math.min(o.mp,a.mp);S.armies.splice(S.armies.indexOf(a),1);addLog(`Neue Truppen stoßen am Sammelpunkt ${PROV_DEF[g].name} zu ${o.name}.`,true,'good');continue;}}if(!a.fz)addLog(`${a.name} hat ${PROV_DEF[g].name} erreicht.`,true,'good');}
    else if(S.prov[g].owner!==a.f&&L.t===0){a.goal=null;a.goalPt=null;a.pos=borderPt(a.p,g);addLog(`${a.name} steht vor ${PROV_DEF[g].name} und wartet auf den Angriffsbefehl.`,true,'info');}
  }
  for(const a of S.armies.filter(x=>x.f===S.player&&x.fz&&x.goal==null))try{fzStep(a);}catch(e){console.warn('Feldzug',e);}
}

// Entdeckung: Unbekanntes Land bleibt Pergament
function isKnown(i){return!S||!S.known||!!S.known[i];}
function knows(f){return!S||f===S.player||f==='frei'||!!(S.fac[S.player].met&&S.fac[S.player].met[f]);}
function discover(){
  if(!S||!S.known)return false;const K=S.known,me=S.player;let ch=false;const mark=i=>{if(!K[i]){K[i]=true;ch=true;}};
  for(const pi of provsOf(me)){mark(pi);for(const n of ADJ[pi])mark(n);}
  for(const a of S.armies)if(a.f===me){mark(a.p);for(const n of ADJ[a.p])mark(n);}
  for(const x of rivals(me)){const d=dip(me,x);if(d.trade||d.st==='ally'){const c=capitalOf(x);if(c!=null)mark(c);}}
  const M=S.fac[me].met||(S.fac[me].met={});for(const x of rivals(me))if(!M[x]&&provsOf(x).some(i=>K[i])){M[x]=true;ch=true;if(S.turn>1)addLog(`Erster Kontakt mit ${FACTIONS[x].name}.`,true,'info');}
  return ch;
}
function applyKnown(){try{syncTowns();}catch(e){}try{const k=typeof S!=='undefined'&&S&&S.known?S.known.reduce((s,v)=>s+(v?1:0),0):-1;if(k!==RIV_KN){RIV_KN=k;for(const m of RIVG.children.slice()){if(m.geometry!==BRIDGEG)m.geometry.dispose();RIVG.remove(m);}buildRivers();}}catch(e){}try{syncRealmLabels();}catch(e){}dimTrees();syncCities();SEA_LINES.forEach(s=>s.ln.visible=isAct(s.a)&&isAct(s.b)&&isKnown(s.a)&&isKnown(s.b));syncOcean();needRender=3;}
function syncOcean(){if(typeof OCEAN_STUBS==='undefined')return;for(const o of OCEAN_STUBS){const on=isAct(o.a)&&isAct(o.b)&&isKnown(o.a);o.ln.visible=on;o.on=on;if(!on)o.el.style.visibility='hidden';}}

