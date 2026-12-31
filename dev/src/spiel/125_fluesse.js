/* ===================== Flüsse als Straßen (31.12., von Moritz freigegeben) =====================
   Große schiffbare Ströme aus der vorhandenen Flussgeometrie (RIVERS_DEF). Orte am selben Strom handeln miteinander (provIncome), versorgen sich (supplyNet),
   Heere ziehen zwischen ihnen schneller, flussab am schnellsten (stepCost), und leiden im Feld weniger Mangel (attritionOf). Ein Kriegsgegner am Ufer sperrt den Strom.
   Grenze bleibt der Übergang (riverX): Über einen großen Strom ohne Straße oder Brücke kostet er mehr. Zugefrorene Flüsse (frozen) tragen keine Kähne.
   Nur freies Spiel; gespeichert wird nur S.flu={h:{Strom:Reich}}. */
const fluAn=()=>!!(S&&!S.scen&&!S.mp);
/* n Name, d Dativ, r Linien in RIVERS_DEF flussab */
const FLU=[['nil','Nil','dem Nil',[26,17]],['donau','Donau','der Donau',[7]],['rhein','Rhein','dem Rhein',[6]],['rhone','Rhône','der Rhône',[8]],['po','Po','dem Po',[9]],['loire','Loire','der Loire',[10]],['seine','Seine','der Seine',[11]],
  ['elbe','Elbe','der Elbe',[12]],['weichsel','Weichsel','der Weichsel',[13]],['dnjepr','Dnjepr','dem Dnjepr',[14]],['don','Don','dem Don',[15]],['wolga','Wolga','der Wolga',[16,34]],['euphrat','Euphrat','dem Euphrat',[21,32]],['tigris','Tigris','dem Tigris',[22,33]],
  ['ebro','Ebro','dem Ebro',[18]],['tajo','Tajo','dem Tajo',[19]],['niger','Niger','dem Niger',[29]],['indus','Indus','dem Indus',[38]],['ganges','Ganges','dem Ganges',[40]],
  ['missi','Mississippi','dem Mississippi',[46]],['gelb','Gelber Fluss','dem Gelben Fluss',[56]],['jangtse','Jangtse','dem Jangtse',[57]],
  ['mekong','Mekong','dem Mekong',[58]],['irrawaddy','Irrawaddy','dem Irrawaddy',[59]]].map(([id,n,d,r])=>({id,n,d,r}));
let FLU_O=null,FLU_P=null;
/* Orte je Strom, flussab geordnet: der Fluss läuft durch ihr Land und der Hauptort liegt nah genug */
function fluBau(){if(FLU_O)return;FLU_O=FLU.map(()=>[]);FLU_P=new Map();FLU.forEach((F,fi)=>{const P=[];for(const ri of F.r){const rv=RIVERS_DEF[ri].map(([lo,la])=>toXZ(lo,la));for(let k=0;k+1<rv.length;k++){const[a,b]=rv[k],[c,d]=rv[k+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.12));for(let q=0;q<n;q++)P.push([a+(c-a)*q/n,b+(d-b)*q/n]);}}
    const T=THEATERS[thOfXZ(P[0][0],P[0][1])],zahl_={};for(const[x,z]of P){const p=pidAt(x,z);if(p<NOPB)zahl_[p]=(zahl_[p]||0)+1;}
    for(let i=0;i<PROV_DEF.length;i++){const c=CAP[i];if(!c||PCENTER[i].th!==THEATERS.indexOf(T))continue;let bd=1e9,s=0;P.forEach(([x,z],k)=>{const d=(x-c.x)**2+(z-c.z)**2;if(d<bd){bd=d;s=k;}});bd=Math.sqrt(bd);if(bd<.4||zahl_[i]>=3&&bd<1.5*Math.sqrt(T.k))FLU_O[fi].push({pi:i,s});}
    FLU_O[fi].sort((a,b)=>a.s-b.s);for(const o of FLU_O[fi]){if(!FLU_P.has(o.pi))FLU_P.set(o.pi,[]);FLU_P.get(o.pi).push(fi);}});}
const fluVon=pi=>{fluBau();return FLU_P.get(pi)||[];};
const fluOrte=fi=>{fluBau();return FLU_O[fi].filter(o=>isAct(o.pi));};
/* von i nach j auf demselben Strom: 1 flussab, −1 flussauf, 0 kein gemeinsamer Strom */
function fluWeg(i,j){for(const fi of fluVon(i))if(fluVon(j).includes(fi)){const L=FLU_O[fi];return L.find(o=>o.pi===j).s>=L.find(o=>o.pi===i).s?1:-1;}return 0;}
const fluZu=(f,pi)=>{const o=S.prov[pi].owner;return o==='horde'||o!==f&&o!=='frei'&&f!=='frei'&&atWar(f,o)||!!siegeAt(pi);};
/* Nachbarn am Strom, bis ein Kriegsgegner oder eine Belagerung den Weg sperrt; zu = erster sperrender Ort */
function fluPartner(pi,fi){const L=fluOrte(fi),k=L.findIndex(o=>o.pi===pi),f=S.prov[pi].owner,r=[];let zu=null;if(k<0||siegeAt(pi))return{r,zu:siegeAt(pi)?pi:null};for(const d of[-1,1])for(let q=k+d;q>=0&&q<L.length;q+=d){if(fluZu(f,L[q].pi)){if(zu==null)zu=L[q].pi;break;}r.push(L[q].pi);}return{r,zu};}
const FLU_JE=.016,FLU_MAX=.064;
function fluLage(pi){if(!fluAn()||S.prov[pi].owner==='frei')return null;let b=null;for(const fi of fluVon(pi)){const x=fluPartner(pi,fi);if(!b||x.r.length>b.n||x.r.length===b.n&&b.zu==null&&x.zu!=null)b={fi,n:x.r.length,zu:x.zu};}return b;}
function fluMul(pi){const L=fluLage(pi);return L?1+Math.min(FLU_MAX,FLU_JE*L.n):1;}
/* Versorgung: weitere eigene Orte am Strom, die sich über freies Wasser erreichen */
function fluKette(f,pi){if(!fluAn())return[];const o=[];for(const fi of fluVon(pi))for(const q of fluPartner(pi,fi).r)if(S.prov[q].owner===f)o.push(q);return o;}
/* Marsch zwischen zwei Orten am selben Strom: Kähne nehmen das Heer mit. c = Landweg mit Übergang */
function fluSchritt(i,j,c){if(!fluAn()||frozen(i,j))return c;const w=fluWeg(i,j);if(!w)return c;return Math.min(c,Math.round(TER[pter(j)].c*(w>0?.55:.85)));}
/* Übergang über einen großen Strom kostet ohne Straße mehr */
const fluBreit=(i,j)=>fluAn()&&(fluVon(i).length>0||fluVon(j).length>0);
/* Heer am Strom mit freiem Weg zu eigenem oder verbündetem Land: halber Mangel im Feld */
function fluNachschub(a){if(!fluAn()||a.boat)return false;for(const fi of fluVon(a.p)){const L=fluOrte(fi),k=L.findIndex(o=>o.pi===a.p);if(k<0)continue;for(const d of[-1,1])for(let q=k+d;q>=0&&q<L.length;q+=d){const o=S.prov[L[q].pi].owner;if(o===a.f||o!=='frei'&&isAlly(a.f,o))return true;if(o!=='frei'&&atWar(a.f,o))break;}}return false;}

/* ---------- Herr eines Stroms: mindestens drei Orte und zwei Drittel aller ---------- */
function fluHerr(fi){const L=fluOrte(fi),Z={};if(L.length<3)return null;for(const o of L){const f=S.prov[o.pi].owner;if(f!=='frei'&&f!=='horde')Z[f]=(Z[f]||0)+1;}const f=Object.keys(Z).sort((a,b)=>Z[b]-Z[a])[0];return f&&Z[f]>=3&&Z[f]>=L.length*.66?f:null;}
function fluRunde(){if(!fluAn())return;const neu=!S.flu,E=S.flu||(S.flu={h:{}});FLU.forEach((F,fi)=>{const h=fluHerr(fi),a=E.h[F.id]||null;if(h===a)return;if(h)E.h[F.id]=h;else delete E.h[F.id];if(neu)return;
    if(h)try{blzEreignis(h,'strom');}catch(e){}
    if(h===S.player){addLog(`Alles Land an ${F.d} hört auf dich.`,true,'good');meerMoment({k:'strom',t:`Du beherrschst ${F.d==='der '+F.n?'die':'den'} ${F.n.replace('Gelber','Gelben')}`,s:'Von der Quelle bis zur Mündung fahren die Kähne unter deinem Schutz.'});}
    else if(a===S.player)addLog(`Du hast die Herrschaft über das Land an ${F.d} verloren.`,true,'bad');});}
/* Stadtseite: ein kurzer Satz */
function fluSatz(pi){try{const L=fluLage(pi);if(!L)return'';const F=FLU[L.fi];if(L.zu!=null&&L.n<2)return`Krieg bei ${esc(PROV_DEF[L.zu].city)} sperrt ${F.d==='der '+F.n?'die':'den'} ${esc(F.n.replace('Gelber','Gelben'))}`;if(!L.n)return'';
  const g=provIncome(pi)*(1-1/fluMul(pi));return`Handel mit ${L.n} ${L.n===1?'Ort':'Orten'}, ${fmtNum(Math.max(.1,Math.round(g*10)/10))} Gold`;}catch(e){console.warn('Fluss',e);return'';}}
/* neben den Ständen, im selben Bau */
const FLU_SVG='<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#d9ab5c" stroke="#2a1c0a" stroke-width=".9" stroke-linejoin="round"><path d="M21.500 6h2.400v22h-2.400z"/><path d="M25 9c6 2 9 7 10 14H25z"/><path d="M4 28h40c-2 6-6 8-11 8H14C9 36 6 34 4 28z"/></g><path d="M4 42c4-3 7-3 10 0s7 3 10 0 7-3 10 0 7 3 10 0" fill="none" stroke="#d9ab5c" stroke-width="2.200"/></svg>';
function fluStand(pi){const t=fluSatz(pi);if(!t)return'';const zu=/^Krieg/.test(t),F=FLU[fluLage(pi).fi];return`<div><i>${FLU_SVG}</i><span><b>${zu?esc(F.n)+' gesperrt':'Kähne auf '+esc(F.d)}</b><small style="--f:${zu?'#e58a62':'#8fbf6a'}">${zu?t.replace(/ sperrt .*$/,''):t}</small></span></div>`;}

/* ---------- Karte: Kähne auf den gezeichneten Flüssen, je offenem Abschnitt zwischen zwei Orten einer oder zwei (ein Zeichenaufruf) ---------- */
const KAHN=(()=>{const N=72;let m=null,L=[],sig='',M,Q,P,K,Y;
  function netz(){const R=[],p=(g,x,y,z,sx,sy,sz,c,ry)=>R.push(part(g,x,y,z,sx,sy,sz,c,ry||0)),B=PG.box;
    p(B,0,.10,0,.94,.13,.26,'#6a482c');p(B,.52,.13,0,.18,.10,.17,'#6a482c');p(B,-.52,.13,0,.18,.10,.17,'#6a482c');p(B,0,.17,0,.86,.03,.21,'#3c2817');p(B,-.16,.24,0,.26,.13,.17,'#a98f5e');p(B,-.36,.22,.02,.12,.10,.13,'#8a4a32');p(B,.10,.21,-.03,.13,.08,.11,'#c8b27c');
    p(PG.cyl,.24,.42,0,.025,.62,.025,'#3a2a1c');p(B,.22,.47,0,.05,.40,.46,'#d8c69a',.62);p(B,.22,.68,0,.04,.03,.52,'#4a3725',.62);return mergeParts(R);}
  function bau(){L=[];if(!fluAn())return;const th=CAM.th;FLU.forEach((F,fi)=>{const O=fluOrte(fi).filter(o=>isKnown(o.pi)&&PCENTER[o.pi].th===th);if(O.length<2)return;const Z=RIVLINES.filter(l=>F.r.includes(l.r)&&l.p.length>12);if(!Z.length)return;
      for(let k=0;k+1<O.length&&L.length<N;k++){const a=O[k].pi,b=O[k+1].pi,fa=S.prov[a].owner,fb=S.prov[b].owner;if(fa==='horde'||fb==='horde'||siegeAt(a)||siegeAt(b)||fa!==fb&&fa!=='frei'&&fb!=='frei'&&atWar(fa,fb))continue;
        // Abschnitt auf der Linie, die beiden Orten am nächsten kommt
        let best=null;for(const l of Z){const nah=c=>{let d=1e9,q=0;for(let i=0;i<l.p.length;i+=2){const e=(l.p[i].x-c.x)**2+(l.p[i].z-c.z)**2;if(e<d){d=e;q=i;}}return[Math.sqrt(d),q];},A=nah(CAP[a]),B=nah(CAP[b]),d=A[0]+B[0];if((!best||d<best.d)&&B[1]-A[1]>8)best={d,l,i:A[1],j:B[1]};}
        if(!best)continue;const n=fa===S.player||fb===S.player?2:1;for(let q=0;q<n&&L.length<N;q++)L.push({l:best.l,i:best.i,j:best.j,ph:((a*37+b*11+q*53)%97)/97});}});}
  function frame(t){const an=fluAn()&&!CITYV&&!BATTLE&&GFX.q!=='leicht'&&CAM.d<17;if(!an){if(m)m.visible=false;return;}
    const s=S.turn+'|'+CAM.th+'|'+RIVLINES.length+'|'+RIV_KN+'|'+S.prov.length+'|'+ep();if(s!==sig){sig=s;bau();}if(!L.length){if(m)m.visible=false;return;}
    if(!m){M=new THREE.Matrix4();Q=new THREE.Quaternion();P=new THREE.Vector3();K=new THREE.Vector3();Y=new THREE.Vector3(0,1,0);m=new THREE.InstancedMesh(netz(),VCMAT,N);m.frustumCulled=false;m.renderOrder=4;scene.add(m);}
    const T=REDUCED?0:t/1000,R=CAM.d*1.25,g=.09+.0088*CAM.d;let n=0;
    for(const x of L){const l=x.l,len=x.j-x.i,U=2*len/.9,w=(T+x.ph*U)%U,ab=w<U*.42,u=ab?w/(U*.42):1-(w-U*.42)/(U*.58),f=x.i+u*len,i=Math.min(l.p.length-2,f|0),a=l.p[i],b=l.p[i+1],r=f-i;P.set(a.x+(b.x-a.x)*r,0,a.z+(b.z-a.z)*r);
      if(Math.abs(P.x-CAM.tx)>R||Math.abs(P.z-CAM.tz)>R)continue;const h=l.p[Math.max(0,i-3)],v=l.p[Math.min(l.p.length-1,i+4)],dx=v.x-h.x,dz=v.z-h.z,q=Math.hypot(dx,dz)||1,s=(ab?1:-1)*l.w[i]*.45;P.x+=-dz/q*s;P.z+=dx/q*s;P.y=Math.max(a.y,b.y)+.002;
      Q.setFromAxisAngle(Y,Math.atan2(-dz,dx)+(ab?0:Math.PI));K.set(g,g,g);m.setMatrixAt(n++,M.compose(P,Q,K));}
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;}
  return{frame,neu(){sig='';},get zahl(){return L.length;},get netz(){return m;},get liste(){return L;}};})();
