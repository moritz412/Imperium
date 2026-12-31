/* ===================== FLOTTEN (freie Seebewegung) ===================== */
// Flotten haben eine Position auf dem Meer (fl.x, fl.z) und eine Reichweite je Runde (fl.mp, Karteneinheiten).
// fl.p = nächstgelegene Küstenprovinz (Seegebiet) für Anzeige, KI und Statistik. Häfen liegen fest an fleetSeaPos(pi).
const SHIP_T=[{n:'Trieren',p:10,c:110},{n:'Dromonen',p:12,c:120},{n:'Koggen',p:15,c:140},{n:'Galeonen',p:24,c:180},{n:'Linienschiffe',p:36,c:240}];
const FLEET_MP=4,FLEET_MAX=12,BLOCK_R=1.0,NAV_C=0.25,ENGAGE_R=0.45,LAND_R=1.5,SHIP_CAP=4;
const coastal=pi=>!!feat(pi).coast;
function fleetRange(fl){return 10+ep()*0.8;}
// Seegraph bleibt für Meerengen (Heere) und Ozeanfahrten erhalten

const SEACONN={},SEACL={};
function waterLine(a,b,n){let w=0;for(let s=1;s<n;s++){const t=s/n;if(!isLandTex(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))w++;}return w/(n-1);}
function seaClose(pi){if(SEACL[pi])return SEACL[pi];const a=fleetSeaPos(pi),th=PCENTER[pi].th,o=[];
  for(let j=0;j<PROV_DEF.length;j++){if(j===pi||!coastal(j)||PCENTER[j].th!==th)continue;const b=fleetSeaPos(j),d=Math.hypot(a.x-b.x,a.z-b.z);if(d>7)continue;const adj=ADJ_ALL[pi].has(j),wl=waterLine(a,b,8);
    if(adj?(wl>=0.4||d<3.5):(wl>=0.86&&d<5.5))o.push(j);}
  return SEACL[pi]=o;}
// ---- Navigationsraster je Kartenwelt ----
const NAV=new Map();
function navOf(W){let N=NAV.get(W);if(N)return N;const gw=Math.ceil(W.MW/NAV_C),gh=Math.ceil(W.MH/NAV_C),sea=new Uint8Array(gw*gh);
  for(let r=0;r<gh;r++)for(let c=0;c<gw;c++){const x=W.X0+(c+0.5)*NAV_C,z=W.Z0+(r+0.5)*NAV_C;sea[r*gw+c]=W.land(x,z)||heightAt(x,z)>0.14||(W.cd&&W.cd(x,z)>-2.5)?0:1;}
  N={W,gw,gh,sea};NAV.set(W,N);return N;}
function navCell(N,x,z){const c=Math.floor((x-N.W.X0)/NAV_C),r=Math.floor((z-N.W.Z0)/NAV_C);return c<0||c>=N.gw||r<0||r>=N.gh?-1:r*N.gw+c;}
function navSea(N,x,z){const k=navCell(N,x,z);return k>=0&&N.sea[k]===1;}
function navXZ(N,k){return{x:N.W.X0+(k%N.gw+0.5)*NAV_C,z:N.W.Z0+(Math.floor(k/N.gw)+0.5)*NAV_C};}
function navSnap(N,x,z,maxR){const c0=Math.floor((x-N.W.X0)/NAV_C),r0=Math.floor((z-N.W.Z0)/NAV_C),R=Math.ceil((maxR||1.6)/NAV_C);let best=-1,bd=1e9;
  for(let dr=-R;dr<=R;dr++)for(let dc=-R;dc<=R;dc++){const c=c0+dc,r=r0+dr;if(c<0||c>=N.gw||r<0||r>=N.gh)continue;const k=r*N.gw+c;if(!N.sea[k])continue;const d=dr*dr+dc*dc;if(d<bd){bd=d;best=k;}}return best;}
function navLOS(N,a,b){const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/0.1));for(let i=1;i<n;i++){const t=i/n;if(!navSea(N,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
// A* über Seezellen (8 Nachbarn), danach Sichtlinien-Glättung. maxC begrenzt die Suche.
function seaPathXZ(x0,z0,x1,z1,maxC){const W=worldAt(x0,z0);if(!W||worldAt(x1,z1)!==W)return null;const N=navOf(W);const s=navSnap(N,x0,z0,1.2),g=navSnap(N,x1,z1,1.6);if(s<0||g<0)return null;
  const gp=navXZ(N,g),H=k=>{const p=navXZ(N,k);return Math.hypot(p.x-gp.x,p.z-gp.z);};
  const G=new Map([[s,0]]),P=new Map(),heap=[[H(s),s]],lim=(maxC||1e9)+0.5,gw=N.gw;
  const push=e=>{heap.push(e);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  let found=false,steps=0;const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
  while(heap.length&&steps++<60000){const[,k]=pop();if(k===g){found=true;break;}const gk=G.get(k),c=k%gw,r=(k-c)/gw;
    for(const[dc,dr,w]of D){const cc=c+dc,rr=r+dr;if(cc<0||cc>=gw||rr<0||rr>=N.gh)continue;const nk=rr*gw+cc;if(!N.sea[nk])continue;if(dc&&dr&&(!N.sea[r*gw+cc]||!N.sea[rr*gw+c]))continue;
      const ng=gk+w*NAV_C;if(ng>lim)continue;const og=G.get(nk);if(og!=null&&og<=ng)continue;G.set(nk,ng);P.set(nk,k);push([ng+H(nk),nk]);}}
  if(!found)return null;const raw=[];for(let k=g;k!=null;k=P.get(k))raw.push(navXZ(N,k));raw.reverse();raw[0]={x:x0,z:z0};if(navSea(N,x1,z1))raw[raw.length-1]={x:x1,z:z1};
  const pts=[raw[0]];let i=0;while(i<raw.length-1){let j=raw.length-1;while(j>i+1&&!navLOS(N,raw[i],raw[j]))j--;pts.push(raw[j]);i=j;}
  let cost=0;for(let k=1;k<pts.length;k++)cost+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z);return{pts,cost};}
// Punkt auf dem Pfad nach Strecke d
function pathAt(pts,d){let acc=0;for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],L=Math.hypot(b.x-a.x,b.z-a.z);if(acc+L>=d){const t=L?(d-acc)/L:0;return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};}acc+=L;}return{...pts[pts.length-1]};}
function pathCut(pts,d){const out=[pts[0]];let acc=0;for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],L=Math.hypot(b.x-a.x,b.z-a.z);if(acc+L>=d){const t=L?(d-acc)/L:0;out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});return out;}out.push(b);acc+=L;}return out;}
// ---- Lage einer Flotte ----
const COASTL=new Map();
function coastList(W){let L=COASTL.get(W);if(!L){L=[];for(let i=0;i<PROV_DEF.length;i++)if(coastal(i)&&CAP[i]&&worldAt(fleetSeaPos(i).x,fleetSeaPos(i).z)===W)L.push(i);COASTL.set(W,L);}return L;}
// Musikregion: Kultur der Provinz unter der Kameramitte
const MUS_REG={keltisch:'nord',germanisch:'nord',nordisch:'nord',britisch:'nord',slawisch:'nord',arabisch:'orient',persisch:'orient',semitisch:'orient',aegyptisch:'orient',berber:'orient',kaukasisch:'orient',steppe:'steppe',indisch:'indien',afrikanisch:'afrika',habescha:'afrika',indigen:'amerika'};
Object.assign(MUS_REG,{chinesisch:'steppe',koreanisch:'steppe',japanisch:'steppe',suedostasiatisch:'indien'});
function battleMusRegion(){try{let c=null;if(typeof BATTLE!=='undefined'&&BATTLE&&BATTLE.ti!=null&&S.prov[BATTLE.ti])c=S.prov[BATTLE.ti].cul;if(!c&&S)c=facCul(S.player);return MUS_REG[c]||'med';}catch(e){return'med';}}
// Stück-ID nach Provinz in Bildmitte (sonst Hauptstadt), Kultur und Epoche
function musTrackId(pi0){if(!S||!S.prov)return'rom_ant';const e=ep(),y=S.year||0;let pi=pi0!=null?pi0:null;
  if(pi==null&&typeof CAM!=='undefined'&&typeof pidAt==='function')for(const[dx,dz]of[[0,0],[0.3,0],[-0.3,0],[0,0.3],[0,-0.3]]){const q=pidAt(CAM.tx+dx,CAM.tz-0.6+dz);if(q!=null&&q>=0&&S.prov[q]){pi=q;break;}}
  if(pi==null){try{pi=capitalOf(S.player);}catch(er){}}if(pi==null)return e<=1?'rom_ant':e===2?'eu_ma':'eu_nz';
  const d=PROV_DEF[pi],c=S.prov[pi].cul||cultOfProv(pi),own=S.prov[pi].owner;let pid='';try{pid=own&&own!=='frei'?(facPid(own)||''):'';}catch(er){}
  const eu=()=>e<=1?'rom_ant':e===2?'eu_ma':(e>=4||y>=1789)?'eu_nap':'eu_nz';
  if(c==='chinesisch'||c==='koreanisch')return'china';if(c==='japanisch')return'japan';if(c==='suedostasiatisch'||c==='khmer'||c==='suedost')return'suedost';
  if(c==='steppe')return e>=2&&/osman|seldsch/i.test(pid)?'osman':'steppe';if(c==='indisch')return'indien';if(c==='habescha')return'habescha';if(c==='afrikanisch')return'afrika';
  if(c==='indigen'){if(['anden','peru','chile_r','neugranada'].includes(d.reg)||/inka|chimu|moche|tiwanaku/i.test(pid))return'anden';if(d.lat>24||d.reg==='westen')return'nordam';return'meso';}
  if(['arabisch','semitisch','aegyptisch','berber','kaukasisch','persisch'].includes(c))return e>=2&&/osman|seldsch/i.test(pid)?'osman':'orient_ma';
  if(c==='griechisch')return e<=1?'gri_ant':e===2?(/osman/i.test(pid)?'osman':'byz_ma'):(/osman/i.test(pid)?'osman':eu());
  if(c==='punisch')return e<=1?'rom_ant':'orient_ma';
  if(['keltisch','germanisch','britisch','nordisch','slawisch','baltisch','thrakisch'].includes(c))return e<=1?'kelt':eu();
  return eu();}
let mRegLast='med';function musRegionNow(){if(!S||!S.prov||typeof CAM==='undefined')return'med';if(typeof BATTLE!=='undefined'&&BATTLE)return'med';let pi=null;for(const[dx,dz]of[[0,0],[0.3,0],[-0.3,0],[0,0.3],[0,-0.3],[0.6,0],[-0.6,0],[0,-0.6]]){const q=pidAt(CAM.tx+dx,CAM.tz-0.6+dz);if(q!=null&&q>=0&&S.prov[q]){pi=q;break;}}if(pi==null)return mRegLast;return mRegLast=MUS_REG[S.prov[pi].cul]||'med';}
function zoneAt(x,z){const W=worldAt(x,z);let best=null,bd=1e9;for(const i of coastList(W)){if(!isAct(i))continue;const p=fleetSeaPos(i),d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;best=i;}}return best;}
function fleetInit(fl){if(fl.x==null||fl.z==null){const p=fleetSeaPos(fl.p);fl.x=p.x;fl.z=p.z;}if(!fl.cargo)fl.cargo=[];if(fl.mp!=null&&fl.mp<=FLEET_MP&&!fl.mpv2){fl.mp=fl.mp>0?fleetRange(fl):0;}fl.mpv2=1;return fl;}
function fleetsInit(){for(const fl of S.fleets||[])fleetInit(fl);}
function setFleetPos(fl,x,z){fl.x=x;fl.z=z;const zn=zoneAt(x,z);if(zn!=null)fl.p=zn;for(const id of fl.cargo||[]){const a=getArmy(id);if(a)a.zone=fl.p;}}
// Provinzen mit Land in Reichweite der Flotte (Anlanden, Einschiffen)
function coastNear(x,z,R){const out=new Set();for(let r=0.25;r<=(R||LAND_R);r+=0.25)for(let k=0;k<20;k++){const a=k/20*6.2832,id=pidAt(x+Math.cos(a)*r,z+Math.sin(a)*r);if(id<NOPB&&isAct(id))out.add(id);}return out;}
function fleetsAt(pi){return(S.fleets||[]).filter(x=>x.p===pi);}

function fleetPower(fl){return fl.n*SHIP_T[clamp(fl.e,0,4)].p*(0.4+0.6*fl.hp/100);}
// Häfen: nur Provinzen mit Hafengebäude; blockiert, wenn eine feindliche Flotte nahe am Hafen liegt
function blockaded(pi){const P=S.prov[pi];if(!P||!(P.b&&P.b.port>0))return false;const o=P.owner,h=fleetSeaPos(pi);return(S.fleets||[]).some(x=>x.f!==o&&atWar(x.f,o)&&Math.hypot((x.x??h.x+9)-h.x,(x.z??h.z+9)-h.z)<BLOCK_R)||!!meerSperre(pi);}
function blockerOf(pi){const P=S.prov[pi],h=fleetSeaPos(pi);return(S.fleets||[]).find(x=>x.f!==P.owner&&atWar(x.f,P.owner)&&Math.hypot(x.x-h.x,x.z-h.z)<BLOCK_R)||meerSperre(pi);}
function seaBlocked(f,i,j){if(!S.fleets||!S.fleets.length)return false;{const mf=meerFahrt(f,i,j);if(mf)return mf==='zu';}let en=0,me=0;const A=fleetSeaPos(i),B=fleetSeaPos(j);for(const x of S.fleets){if(x.x==null)continue;const d=Math.min(Math.hypot(x.x-A.x,x.z-A.z),Math.hypot(x.x-B.x,x.z-B.z));if(d>1.6)continue;if(x.f===f)me+=fleetPower(x);else if(atWar(f,x.f))en+=fleetPower(x);}return en>0&&en>me;}
function fleetName(f){const F=S.fac[f];F.fcount=(F.fcount||0)+1;return`Flotte ${roman(F.fcount)}`;}
function shipCost(f){return Math.round(SHIP_T[ep()].c*EPOCH_COST[ep()]);}
function portFleet(f,pi){const h=fleetSeaPos(pi);return(S.fleets||[]).find(x=>x.f===f&&x.x!=null&&Math.hypot(x.x-h.x,x.z-h.z)<0.8)||null;}
function canBuildShip(f,pi){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(!(P.b.port>0))return{ok:false,why:'Braucht einen Hafen'};if(blockaded(pi))return{ok:false,why:'Der Hafen ist blockiert'};if(P.shipT===S.turn)return{ok:false,why:'Diese Runde schon ein Schiff gebaut'};
  const fl=portFleet(f,pi);if(fl&&fl.n>=FLEET_MAX)return{ok:false,why:'Flotte im Hafen ist voll'};const c=Math.round(shipCost(f)*((P.b.port||0)>=3?0.75:1))+goodsCost(f,{holz:3});if(S.fac[f].gold<c)return{ok:false,why:'Zu wenig Gold',cost:c};return{ok:true,cost:c};}
function buildShip(f,pi){const c=canBuildShip(f,pi);if(!c.ok)return null;S.fac[f].gold-=c.cost;takeGoods(f,{holz:3});S.prov[pi].shipT=S.turn;S.fleets=S.fleets||[];
  let fl=portFleet(f,pi);if(fl){fl.e=Math.round((fl.e*fl.n+ep())/(fl.n+1));fl.hp=Math.round((fl.hp*fl.n+100)/(fl.n+1));fl.n++;}else{const h=fleetSeaPos(pi);fl={id:S.nextId++,f,p:pi,x:h.x,z:h.z,n:1,hp:100,mp:0,mpv2:1,e:ep(),cargo:[],name:fleetName(f)};S.fleets.push(fl);}return fl;}
function fleetUpk(f){return Math.round((S.fleets||[]).filter(x=>x.f===f).reduce((s,x)=>s+x.n*2,0)*EPOCH_INC[ep()]);}
function homePort(fl){const W=worldAt(fl.x,fl.z);let best=null,bd=1e9;for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.owner!==fl.f||!(P.b.port>0)||blockaded(i))continue;const h=fleetSeaPos(i);if(worldAt(h.x,h.z)!==W)continue;const d=Math.hypot(h.x-fl.x,h.z-fl.z);if(d<bd){bd=d;best=i;}}return best;}
function killFleet(fl){for(const id of fl.cargo||[]){const a=getArmy(id);if(a){S.armies.splice(S.armies.indexOf(a),1);if(a.f===S.player)addLog(`${a.name} ist mit ${fl.name} untergegangen.`,true,'bad');}}fl.cargo=[];const i=S.fleets.indexOf(fl);if(i>=0)S.fleets.splice(i,1);}
// erg (25.12.): Ausgang einer selbst geführten Seeschlacht {win,a:[übrig,hp],d:[übrig,hp],gen} statt der Rechnung
function navalBattle(A,D,erg){const pa=fleetPower(A)*rnd(0.85,1.15),pd=fleetPower(D)*rnd(0.85,1.15)*1.05,win=erg?erg.win:pa>pd,r=win?pd/pa:pa/pd,W=win?A:D,L=win?D:A;
  const res={att:A.f,def:D.f,an:A.n,dn:D.n,p:D.p,win};const wl=Math.round(W.n*(0.08+0.3*r)),ll=Math.max(1,Math.round(L.n*(0.5+0.4*(1-r))));
  if(erg){const an=A.n,dn=D.n;A.n=Math.min(FLEET_MAX,erg.a[0]+(win?erg.gen:0));D.n=Math.min(FLEET_MAX,erg.d[0]+(win?0:erg.gen));if(win&&A.n<1)A.n=1;if(!win&&D.n<1)D.n=1;A.hp=clamp(Math.round(erg.a[1]),15,100);D.hp=clamp(Math.round(erg.d[1]),15,100);res.aLost=Math.max(0,an-erg.a[0]);res.dLost=Math.max(0,dn-erg.d[0]);res.gen=erg.gen;res.selbst=true;}
  else{W.n=Math.max(1,W.n-wl);W.hp=Math.max(20,W.hp-Math.round(15+25*r));L.n-=ll;L.hp=Math.max(15,L.hp-40);res.aLost=win?wl:ll;res.dLost=win?ll:wl;}
  if(L.n<=0){killFleet(L);res.sunk=true;}else{const h=homePort(L);if(h!=null){const p=fleetSeaPos(h);setFleetPos(L,p.x,p.z);L.mp=0;}else{killFleet(L);res.sunk=true;}}
  W.mp=0;try{blzEreignis(W.f,'seesieg');}catch(e){}const pl=A.f===S.player||D.f===S.player;addLog(`Seeschlacht bei ${PROV_DEF[res.p].name}: ${FACTIONS[W.f].name} siegt über ${FACTIONS[L.f].name}${res.sunk?', die feindliche Flotte ist vernichtet':''}.`,pl,pl?(W.f===S.player?'good':'bad'):'info');return res;}
function fleetReveal(fl,pts){if(fl.f!==S.player||!S.known)return 0;let n=0;const W=worldAt(fl.x,fl.z);for(const i of coastList(W)){if(S.known[i]||!isAct(i))continue;const h=fleetSeaPos(i);if(pts.some(q=>Math.hypot(q.x-h.x,q.z-h.z)<3.2)){S.known[i]=true;n++;}}if(n){try{applyKnown();refreshOwnership();}catch(e){}}return n;}
function fleetExplore(fl){if(fl.mp<=0)return 0;const R=fl.mp*1.5;fl.mp=0;if(fl.f!==S.player||!S.known)return 0;let n=0;const W=worldAt(fl.x,fl.z);for(const i of coastList(W)){if(S.known[i]||!isAct(i))continue;const h=fleetSeaPos(i);if(Math.hypot(h.x-fl.x,h.z-fl.z)<R&&waterLine({x:fl.x,z:fl.z},h,12)>0.7){S.known[i]=true;n++;}}if(n){try{applyKnown();refreshOwnership();}catch(e){}}return n;}
// Bewegung: Pfad bis zur Reichweite; feindliche Flotten am Weg stoppen die Fahrt (Gefecht, wenn gewollt oder angegriffen)
function enemyFleetNear(fl,x,z,R){let best=null,bd=R;for(const o of S.fleets||[]){if(o===fl||o.f===fl.f||!atWar(fl.f,o.f)||o.x==null)continue;const d=Math.hypot(o.x-x,o.z-z);if(d<bd){bd=d;best=o;}}return best;}
function moveFleetTo(fl,x,z,opt){opt=opt||{};fleetInit(fl);if(fl.str&&!opt.str&&fl.f===S.player)fl.str=null;/* eigener Kurs beendet die Streife */if(fl.mp<=0.05)return null;const path=seaPathXZ(fl.x,fl.z,x,z,opt.full?fl.mp*6:Math.max(fl.mp*6,30));if(!path)return null;
  const reach=Math.min(fl.mp,path.cost);let stop=reach,foe=null;
  for(let d=0.15;d<=reach;d+=0.15){const q=pathAt(path.pts,d),e=enemyFleetNear(fl,q.x,q.z,ENGAGE_R);if(e&&!(d<0.5&&Math.hypot(e.x-fl.x,e.z-fl.z)<ENGAGE_R)){stop=d;foe=e;break;}}
  const trail=pathCut(path.pts,stop),end=trail[trail.length-1];fl.anim=trail;setFleetPos(fl,end.x,end.z);fl.mp=Math.max(0,fl.mp-stop);
  fl.goal=(!foe&&path.cost>reach+0.05&&fl.f===S.player)?{x,z}:null;try{fleetReveal(fl,trail);}catch(e){}
  if(foe)return opt.wahl&&seeGeht()?{moved:true,see:foe}:navalBattle(fl,foe);
  for(let pi=0;pi<S.prov.length;pi++){if(!blockaded(pi)||meerSperre(pi))continue;const b=blockerOf(pi);if(b===fl&&(S.prov[pi].owner===S.player||fl.f===S.player)&&fl.blk!==pi){fl.blk=pi;addLog(`${fl.name} (${FACTIONS[fl.f].name}) blockiert den Hafen von ${PROV_DEF[pi].name}.`,true,fl.f===S.player?'good':'bad');}}
  return{moved:true,arrived:!fl.goal};}
function oceanRoutesFor(fl){const o=[];if(!TRANS[ep()].ocean||fl.p==null)return o;const th=PCENTER[fl.p].th;
  for(const[a,b]of OCEAN_ROUTES)for(const[p,q]of[[PI[a],PI[b]],[PI[b],PI[a]]]){if(PCENTER[p].th!==th||!isAct(p)||!isAct(q))continue;const hh=fleetSeaPos(p);o.push({p,q,d:Math.hypot(hh.x-fl.x,hh.z-fl.z)});}
  return o.sort((x,y)=>x.d-y.d);}
const OCEAN_NEAR=1.6;
function oceanCross(fl,p,q){fleetInit(fl);const h=fleetSeaPos(p);
  if(Math.hypot(h.x-fl.x,h.z-fl.z)>OCEAN_NEAR){const r=moveFleetTo(fl,h.x,h.z,{full:true});if(r&&r.p!=null){fl.ocean=null;return r;}
    if(!r){return{fail:true};}
    if(Math.hypot(h.x-fl.x,h.z-fl.z)>OCEAN_NEAR||fl.mp<=0.05){fl.ocean={p,q};return{wait:true};}}
  if(fl.mp<=0.05){fl.ocean={p,q};fl.goal=null;return{wait:true};}
  const t=fleetSeaPos(q),W0=worldAt(fl.x,fl.z);fl.anim=null;setFleetPos(fl,t.x,t.z);fl.mp=0;fl.goal=null;fl.ocean=null;
  if(fl.f===S.player&&S.known){S.known[q]=true;try{fleetReveal(fl,[{x:t.x,z:t.z}]);applyKnown();refreshOwnership();}catch(e){}}
  for(const id of fl.cargo||[]){const a=getArmy(id);if(a){a.zone=fl.p;}}
  return{crossed:true,q};}
function moveFleet(fl,pi){const h=fleetSeaPos(pi);return moveFleetTo(fl,h.x,h.z);}

// ---- Ein- und Ausschiffen ----
function cargoUnits(fl){return(fl.cargo||[]).reduce((s,id)=>{const a=getArmy(id);return s+(a?a.units.length:0);},0);}
function embarkFleets(a){if(a.boat)return[];const out=[];for(const fl of S.fleets||[]){if(fl.f!==a.f)continue;fleetInit(fl);if(!coastNear(fl.x,fl.z,LAND_R).has(a.p))continue;if(cargoUnits(fl)+a.units.length>fl.n*SHIP_CAP)continue;out.push(fl);}return out;}
function embark(a,fl){if(!a||!fl||a.boat||a.mp<=0)return false;if(!embarkFleets(a).includes(fl))return false;a.boat=fl.id;a.embP=a.p;fl.cargo.push(a.id);a.mp=0;a.goal=null;a.pos=null;try{clearStance(a);}catch(e){}if(a.camp!=null)a.camp=null;return true;}
function landTargets(fl){fleetInit(fl);return[...coastNear(fl.x,fl.z,LAND_R)].filter(j=>isAct(j));}
function disembark(a,fl,pi){if(!a||!fl||a.boat!==fl.id)return null;if(a.landT===S.turn)return{err:'Dieses Heer ist in dieser Runde schon gelandet.'};if(!landTargets(fl).includes(pi))return{err:'Diese Küste ist zu weit entfernt.'};{const lk=wikRaidLock(a,pi,false,true);if(lk)return{err:lk};}{const lk=hnSeaLock(a,pi);if(lk)return{err:lk};}
  const drop=()=>{a.boat=null;fl.cargo=fl.cargo.filter(x=>x!==a.id);a.landT=S.turn;a.mp=0;};
  const unk=a.f===S.player&&S.known&&!S.known[pi];if(a.f===S.player&&S.known){S.known[pi]=true;for(const m of ADJ[pi])if(isAct(m))S.known[m]=true;try{applyKnown();}catch(e){}}
  if(walkOk(a.f,pi)){drop();a.p=pi;let best=null,bd=9;for(let r=0.2;r<=1.6&&!best;r+=0.2)for(let k=0;k<16;k++){const t=k/16*6.2832,x=fl.x+Math.cos(t)*r,z=fl.z+Math.sin(t)*r;if(pidAt(x,z)===pi){best={x,z};break;}}try{if(best)setPos(a,pi,best);}catch(e){}trespass(a,pi);return{landed:true,unk};}
  a.p=a.embP!=null?a.embP:a.p;a._land=true;const res=resolveAttack(a,pi);delete a._land;res.landing=true;
  if(!S.armies.includes(a)){fl.cargo=fl.cargo.filter(x=>x!==a.id);return{res};}
  if(res.captured||res.raided){drop();a.p=pi;}else if(res.siegeStarted||a.sieg===pi){drop();}else{a.landT=S.turn;a.mp=0;}return{res};}
// Fahrziele des Spielers über mehrere Runden
function fleetGoals(){fleetGoals0();for(const fl of (S.fleets||[]).filter(x=>x.f===S.player&&x.ocean&&!x.goal)){const o=fl.ocean;const r=oceanCross(fl,o.p,o.q);if(r&&r.crossed){addLog(`${fl.name} hat den Ozean überquert und liegt vor ${PROV_DEF[o.q].name}.`,true,'good');}else if(r&&r.p!=null)try{showNaval(r);}catch(e){}}}
function fleetGoals0(){
  for(const fl of (S.fleets||[]).filter(x=>x.f===S.player&&x.goal)){const g=fl.goal;fl.goal=null;const r=moveFleetTo(fl,g.x,g.z);if(r&&r.p!=null)try{showNaval(r);}catch(e){}if(fl.goal==null&&r&&r.moved)addLog(`${fl.name} hat ihr Ziel erreicht.`,true,'info');}}
function fleetRound(){for(const fl of S.fleets||[]){fleetInit(fl);const h=homePort(fl);if(h!=null&&Math.hypot(fleetSeaPos(h).x-fl.x,fleetSeaPos(h).z-fl.z)<0.9)fl.hp=Math.min(100,fl.hp+(pSway(h)==='hafen'?30:15));fl.mp=fleetRange(fl);}
  for(const a of S.armies)if(a.boat&&!(S.fleets||[]).some(x=>x.id===a.boat))a.boat=null;}
// ---- KI: wenige Flotten, gezielte Einsätze ----
function aiFleets(f){if(f==='horde')return;const F=S.fac[f],own=provsOf(f),ports=own.filter(pi=>S.prov[pi].b.port>0&&!blockaded(pi));if(!ports.length)return;
  const enemies=rivals(f).filter(x=>atWar(f,x)&&x!=='horde');const mine=(S.fleets||[]).filter(x=>x.f===f),ships=mine.reduce((s,x)=>s+x.n,0);
  const navalFoe=enemies.some(x=>provsOf(x).some(pi=>S.prov[pi].b.port>0));const want=navalFoe?Math.min(5,1+Math.floor(ports.length/2)):Math.min(meerAn()&&ports.length>=5?3:2,ports.length);
  {const pi=ports.slice().sort((a,b)=>threat(b,f)-threat(a,f))[0],sc=canBuildShip(f,pi).cost||Math.round(200*G());if(ships<want&&F.gold>Math.max(sc*(ep()<=1?1.6:2.5),ep()<=1?0:600)&&Math.random()<0.5)buildShip(f,pi);}
  for(const fl of mine){if(!S.fleets.includes(fl)||fl.cargo&&fl.cargo.length)continue;const o=mine.find(x=>x!==fl&&S.fleets.includes(x)&&!(x.cargo&&x.cargo.length)&&x.x!=null&&Math.hypot(x.x-fl.x,x.z-fl.z)<0.8);if(o){o.hp=Math.round((o.hp*o.n+fl.hp*fl.n)/(o.n+fl.n));o.n+=fl.n;S.fleets.splice(S.fleets.indexOf(fl),1);}}
  const taken=new Set();for(const fl of mine.filter(x=>S.fleets.includes(x))){fleetInit(fl);for(let pi=0;pi<S.prov.length;pi++)if(blockerOf(pi)===fl)taken.add(pi);}
  for(const fl of mine){if(!S.fleets.includes(fl)||fl.mp<=0)continue;
    if(fl.hp<55){const h=homePort(fl);if(h!=null){moveFleet(fl,h);}continue;}
    let best=null,bv=0,bx=0,bz=0;const R=fl.mp*1.15;
    for(const o of S.fleets){if(o.f===f||!atWar(f,o.f)||o.x==null)continue;const d=Math.hypot(o.x-fl.x,o.z-fl.z);if(d>R)continue;if(isHumanP(o.f)&&S.turn<dif().grace)continue;const r=fleetPower(fl)/Math.max(1,fleetPower(o));if(r<1.3)continue;const v=3+r-d*0.05;if(v>bv){bv=v;best=o;bx=o.x;bz=o.z;}}
    for(let j=0;j<S.prov.length;j++){const P=S.prov[j];if(!(P.b.port>0)||P.owner===f||P.owner==='frei'||!atWar(f,P.owner)||taken.has(j))continue;if(isHumanP(P.owner)&&(S.turn<dif().grace||!siegeAt(j)&&Math.random()<0.6))continue;
      const h=fleetSeaPos(j),d=Math.hypot(h.x-fl.x,h.z-fl.z);if(d>R*2)continue;const def=(S.fleets||[]).filter(o=>o.f===P.owner&&o.x!=null&&Math.hypot(o.x-h.x,o.z-h.z)<2).reduce((s,o)=>s+fleetPower(o),0);if(def>fleetPower(fl)*0.8)continue;
      const v=1+PROV_DEF[j].tax/15+(siegeAt(j)?2.5:0)-d*0.04+Math.random()*0.4;if(v>bv){bv=v;best=j;bx=h.x;bz=h.z;}}
    if(best!=null&&bv>1){if(typeof best==='number')taken.add(best);const r=moveFleetTo(fl,bx,bz);fl.goal=null;}else meerKi(f,fl);}}
// Flotten auf der Karte
const FLT=new Map(),FLEETPOS={};
function fleetSeaPos(pi){if(FLEETPOS[pi])return FLEETPOS[pi];const c=CAP[pi];let best=null;
  for(let r=0.3;r<3.2&&!best;r+=0.25)for(let k=0;k<20;k++){const a=k/20*Math.PI*2,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;const Wc=worldAt(x,z);if(!isLandTex(x,z)&&!isLandTex(x+0.15,z)&&!isLandTex(x-0.15,z)&&!isLandTex(x,z+0.15)&&!isLandTex(x,z-0.15)&&heightAt(x,z)<0.06&&(!Wc||!Wc.cd||Wc.cd(x,z)<-4)){best={x,z};break;}}
  if(!best)for(let r=0.3;r<3.2&&!best;r+=0.25)for(let k=0;k<20;k++){const a=k/20*Math.PI*2,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(!isLandTex(x,z)&&!isLandTex(x+0.15,z)&&!isLandTex(x-0.15,z)){best={x,z};break;}}
  return FLEETPOS[pi]=best||{x:c.x+0.6,z:c.z+0.6};}
function makeFleetTok(fl){const g=new THREE.Group();const ships=[];const fe=clamp(fl.e!=null?fl.e:ep(),0,4),SG0=SHIPLIB.get(fe,false);let SG=SG0;try{if(GFX.q!=='leicht'){const sid=shipOf(fl.f,fe),Q=shipGeo(sid,SG0);if(Q)SG=Q;}}catch(er){}for(let k=0;k<3;k++){const m=new THREE.Group();m.add(new THREE.Mesh(SG.b,VCMAT));m.add(new THREE.Mesh(SG.f,FMAT[fl.f]||FMAT.frei));{const kw=KIEL();kw.scale.setScalar(0.62);kw.position.y=0.004;m.add(kw);}m.scale.setScalar(k?0.36:0.42);m.position.set([0,-0.24,0.22][k],0.005,[0,0.2,0.16][k]);m.rotation.y=0.6+(k?0.15*k:0);g.add(m);ships.push(m,m);}
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.3,0.35,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#f0d080',transparent:true,opacity:0.85,depthWrite:false}));ring.position.y=0.012;ring.visible=false;g.add(ring);
  scene.add(g);const chip=document.createElement('button');chip.className='achip fchip';chip.style.setProperty('--c',FACTIONS[fl.f].color);
  chip.dataset.help='Flotte. Mit gewähltem Heer antippen: einschiffen. Mit Ladung einen Küstenort antippen: anlanden.';chip.addEventListener('click',e=>{e.stopPropagation();if(performance.now()-suppressClick<400)return;onFleetChip(fl.id);});labelsEl.appendChild(chip);return{g,chip,ships,ring,seed:Math.random()*6};}
// Häfen sichtbar: Mole, Leuchtturm, Kran; blockierte Häfen mit rotem Ring
const PORTG=new THREE.Group();let PORTSIG='';
const PORTGEO=(()=>{let G=null;return()=>G||(G=(()=>{const L=[],pm=(geo,x,y,z,sx,sy,sz,col)=>L.push({geo,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx,sy,sz)),col:new THREE.Color(col)});
  pm(PG.box,0,0.008,0,0.52,0.03,0.07,'#a8977c');pm(PG.box,0.24,0.008,0.07,0.07,0.03,0.2,'#a8977c');for(let k=0;k<6;k++)pm(PG.cyl,-0.22+k*0.09,-0.01,0.04,0.008,0.05,0.008,'#5a4030');
  pm(PG.cyl,0.27,0.07,0.15,0.026,0.14,0.026,'#d8cfbe');pm(PG.cyl,0.27,0.15,0.15,0.03,0.025,0.03,'#7a5a3a');pm(PG.sph,0.27,0.17,0.15,0.016,0.016,0.016,'#ffd27a');
  pm(PG.box,-0.12,0.05,-0.02,0.008,0.08,0.008,'#5a4030');pm(PG.box,-0.09,0.09,-0.02,0.07,0.006,0.006,'#5a4030');pm(PG.box,0.06,0.03,-0.02,0.08,0.035,0.05,'#8a6a48');pm(PG.box,0.06,0.052,-0.02,0.085,0.01,0.055,'#9a4a32');
  return mergeParts(L);})());})();
const PORTMAT=new THREE.MeshLambertMaterial({vertexColors:true});const PORTRING=new THREE.MeshBasicMaterial({color:'#d8402c',transparent:true,opacity:0.7,depthWrite:false});
let BOATS=null;const mkBoats=()=>(()=>{const N=160,P=[part(PG.box,0,0.008,0,0.05,0.014,0.018,'#5b3e26'),part(PG.box,0,0.03,0,0.002,0.04,0.002,'#3a2a1c'),part(PG.box,0.004,0.032,0,0.024,0.03,0.002,'#e6dcc4')];
  const src=mergeParts(P),geo=new THREE.InstancedBufferGeometry();geo.index=src.index;for(const k in src.attributes)geo.setAttribute(k,src.attributes[k]);const off=new Float32Array(N*4);geo.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,4));geo.instanceCount=0;
  const mat=new THREE.ShaderMaterial({vertexColors:true,uniforms:{uT:{value:0}},vertexShader:`attribute vec4 aOff;uniform float uT;varying vec3 vC;void main(){float a=uT*0.06*(aOff.w>0.5?1.0:-1.0)+aOff.w*31.0,r=0.16+fract(aOff.w*7.3)*0.22;
      vec3 c=vec3(aOff.x+cos(a)*r,aOff.y,aOff.z+sin(a)*r);float ry=-a+(aOff.w>0.5?-1.5708:1.5708);vec3 p=position*1.4;p=vec3(p.x*cos(ry)-p.z*sin(ry),p.y+sin(uT*1.7+aOff.w*20.0)*0.004,p.x*sin(ry)+p.z*cos(ry));
      vC=color*(0.75+0.25*max(0.0,normal.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.0);}`,fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.0);}`});
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=2;scene.add(m);
  return{m,set(L){let n=0;for(const[x,z,k]of L)for(let j=0;j<k&&n<N;j++){off[n*4]=x;off[n*4+1]=0.012;off[n*4+2]=z;off[n*4+3]=((x*3.1+z*5.7+j*0.37)%1+1)%1;n++;}geo.instanceCount=n;geo.attributes.aOff.needsUpdate=true;m.visible=n>0;}};})();
// Hafen als kleiner Ort im Maßstab der Städte (v312): Kaimauer, zwei Stege auf Pfählen, Mole mit Feuer, Speicher, Kran, Stapel, vertäute Schiffe. +x zeigt an Land.
const HAFENG={};function hafenGeo(t,e){const st=t.slice(8),nz=e>=3,key=st+(nz?'n':e>=1?'m':'a');if(HAFENG[key])return HAFENG[key];const L=[],P=(g,x,y,z,sx,sy,sz,c,ry)=>L.push(part(g,x,y,z,sx,sy,sz,c,ry||0)),B=PG.box;
  const mk=F=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(F.flat(),3));g.computeVertexNormals();return g;},a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],f1=[-.5,1,0],f2=[.5,1,0],h1=[-.28,1,0],h2=[.28,1,0];
  const giebel=mk([a,b,f2,a,f2,f1,c,d,f1,c,f1,f2,b,c,f2,d,a,f1]),walm=mk([a,b,h2,a,h2,h1,c,d,h1,c,h1,h2,b,c,h2,d,a,h1]);
  const rumpf=(()=>{const g=new THREE.BoxGeometry(1,1,1,6,1,1).toNonIndexed(),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),w=(1-Math.pow(Math.abs(x)*2,2.6)*.94)*(y<0?.55:1);q.setZ(i,q.getZ(i)*w);if(y>0)q.setY(i,y+Math.pow(Math.abs(x)*2,3)*.45);}g.computeVertexNormals();return g;})();
  const F={med:{w:['#b9a27e','#a98f6b','#c2ae8c'],d:['#94563a','#86503a','#9c6245'],s:'#988a72'},nord:{w:['#75614a','#66543f','#84705a'],d:nz?['#7c4636','#6a4a40','#5c5a58']:['#5f5340','#54493a','#6a5b44'],s:'#7e7868'},ori:{w:['#c0a57c','#b2956a','#cbb38e'],d:['#a98c62','#9c8058','#b59a70'],s:'#a8946f'},asia:{w:['#8a735a','#9a8468','#75604a'],d:['#54544e','#4a4b48','#605c52'],s:'#86806f'}}[st]||{w:['#a98f6b'],d:['#94563a'],s:'#988a72'};
  let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pk=A=>A[Math.floor(R()*A.length)],holz=['#5e4830','#6b5338','#523f2a'];
  P(B,.045,-.027,0,.105,.082,.36,F.s);for(let z=-.17;z<=.171;z+=.034)P(B,-.0085,-.005,z,.004,.05,.03,pk(['#8b7e67','#7b705c','#a0937a']));   // Kaimauer mit Steinlagen
  for(const z of[-.115,.03]){const l=z<0?.17:.21;for(let k=0;k<l/.0085;k++)P(B,-.006-k*.0085,.0075-.036*Math.min(1,k*.0085/.07),z,.0073,.003,.024,pk(holz));for(let k=0;k<5;k++)for(const q of[-1,1])P(B,-.02-k*l/5,-.022-.036*Math.min(1,(.02+k*l/5)/.07),z+q*.011,.004,.066,.004,'#3f3021');}
  for(let k=0;k<15;k++){const w=k/14,x=.02-.27*w,z=.185-.055*w*w;P(B,x,-.034+(k%3)*.001-.030*Math.min(1,w*1.4),z,.026,.076,.030,pk([F.s,'#7d7360','#8d826c']),.2+w*.3);}   // Mole aus Blöcken
  if(nz||st==='med'){P(PG.cyl,-.25,.035-.030,.13,.010,.07,.010,'#b7aa90');P(PG.cyl,-.25,.042,.13,.0125,.004,.0125,'#6d5c47');P(PG.cyl,-.25,.050,.13,.006,.013,.006,'#e8b45a');P(PG.cone,-.25,.061,.13,.0095,.011,.0095,'#54412f');}else{P(B,-.25,-.030,.13,.006,.045,.006,'#4b3925');P(PG.sph,-.25,-.005,.13,.006,.006,.006,'#e8a24a');}
  for(const row of[0,1])for(let k=0;k<11;k++){const z=-.163+k*.0325+(row?.008:0),h=(nz?.021:.013)*(.8+R()*.45),l=.026+R()*.005,x=.044+row*.032+R()*.003,q=R()<.25?0:Math.PI/2;if(!row&&(k===4||k===8)||R()<.06)continue;P(B,x,h/2-.004,z,q?l:.024,h+.026,q?l*.92:.026,pk(F.w));const Y=h+.009;if(st==='ori')P(B,x,Y+.001,z,q?l*1.04:.026,.003,q?l*.96:.028,pk(F.d));else P(st==='asia'?walm:giebel,x,Y,z,.030,nz?.015:.011,.029,pk(F.d),q);P(B,x-.0137,.011,z,.0015,.011,.006,'#2b2118');if(nz)for(const u of[-.007,.007])P(B,x-.0137,h*.75,z+u,.0015,.005,.004,'#2b2118');}   // Speicher
  P(B,.004,.03,-.04,.006,.052,.006,'#4f3b26');P(B,-.012,.058,-.04,.05,.004,.004,'#5e4830',.25);P(B,-.034,.042,-.035,.001,.03,.001,'#2b2118');P(B,-.034,.026,-.035,.008,.007,.008,'#8a6a42');P(B,.004,.014,-.04,.014,.012,.014,'#5e4830');   // Kran
  for(let k=0;k<20;k++){const z=-.165+R()*.33,x=.008+R()*.014;if(R()<.4)P(PG.cyl,x,.019,z,.0036,.009,.0036,pk(['#7a5836','#6a4a2c']));else P(B,x,.0185,z,.006+R()*.005,.006+R()*.005,.007,pk(['#8d7146','#a48a5e','#6e5636','#9a8a6a']),R());}   // Fässer, Kisten, Säcke
  const schiff=(x,z,l,m,ry,segel)=>{const w=l*.27,L0=L.length;P(rumpf,x,.006,z,l,l*.15,w,pk(['#4c3623','#5a402a','#3f2d1e']),ry);P(rumpf,x,.006+l*.085,z,l*.96,l*.02,w*.86,'#8a6f4a',ry);for(let k=0;k<m;k++){const o=(m===1?0:(k-(m-1)/2)*.3)*l,X=x+Math.cos(ry)*o,Z=z-Math.sin(ry)*o,H=l*(nz?.75:.62)*(m===3&&k!==1?.85:1);P(B,X,H/2,Z,.0026,H,.0026,'#3a2a1c',ry);P(B,X,H*.82,Z,.0022,.0022,w*1.5,'#4a3725',ry);P(PG.cyl,X,H*.80,Z,.0028,.0028,.0028,'#cdbd98');P(B,X,H*.795,Z,.0052,.0052,w*1.35,segel,ry);if(nz){P(B,X,H*.56,Z,.0022,.0022,w*1.7,'#4a3725',ry);P(B,X,H*.54,Z,.0052,.005,w*1.5,segel,ry);}}for(let k=L0;k<L.length;k++)L[k].m.elements[13]-=.034;};
  const sg=st==='asia'?'#8c6a48':st==='ori'?'#c9b48c':'#bfae8c';schiff(-.105,-.088,.085,nz?2:1,0,sg);schiff(-.10,.060,nz?.115:.09,nz?3:1,0,sg);schiff(-.14,.004,.062,1,.05,sg);schiff(-.045,-.143,.05,1,-.05,sg);for(const[x,z,q]of[[-.03,.095,.5],[-.05,.115,.2],[-.026,-.02,1.4],[-.19,-.12,.9]])P(rumpf,x,-.036,z,.028,.006,.010,'#6a4d31',q);
  const G=mergeParts(L),po=G.attributes.position,co=G.attributes.color;for(let i=0;i<po.count;i++){const k=.60+.24*clamp((po.getY(i)+.045)/.09,0,1);co.setXYZ(i,co.getX(i)*k,co.getY(i)*k,co.getZ(i)*k);}[giebel,walm,rumpf].forEach(x=>x.dispose());return HAFENG[key]=G;}
function syncPorts(){if(!S)return;if(!PORTG.parent)scene.add(PORTG);const list=[];for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(!(P.b&&P.b.port>0)||!isAct(i)||!isKnown(i))continue;list.push([i,blockaded(i)?1:0]);}
  const sig=list.map(x=>x.join(':')).join(',')+'|'+CAM.th+'|'+ep();if(sig===PORTSIG)return;PORTSIG=sig;while(PORTG.children.length){const m=PORTG.children.pop();if(m.geometry&&m.isInstancedMesh)m.dispose&&m.dispose();}
  const vis=list.filter(([i])=>PCENTER[i].th===CAM.th);if(!vis.length)return;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  const ptype=i=>{try{const cu=cultOfProv(i),d=PROV_DEF[i],th=PCENTER[i].th;if(th===4||['chinesisch','japanisch','koreanisch','suedostasiatisch'].includes(cu))return'm_hafen_asia';if(['arabisch','berber','persisch','indisch','afrikanisch','habescha','orient'].includes(cu)||d.lat<31&&d.lon>25)return'm_hafen_ori';if(d.lat>=48||['nordisch','germanisch','britisch','slawisch','baltisch'].includes(cu))return'm_hafen_nord';return'm_hafen_med';}catch(e){return'm_hafen_med';}};
  const grp={};for(const v of vis){const t=ptype(v[0]);(grp[t]=grp[t]||[]).push(v);}
  for(const t in grp){const L=grp[t],im=new THREE.InstancedMesh(hafenGeo(t,ep()),PORTMAT,L.length);im.frustumCulled=false;
  try{/* v300: die Klötzchenboote entfallen, vor den Häfen liegen schon richtige Schiffe (HB) */}catch(e){}
  L.forEach(([i],k)=>{const h=fleetSeaPos(i),c=CAP[i],ln=Math.hypot(h.x-c.x,h.z-c.z)||1,ux=(c.x-h.x)/ln,uz=(c.z-h.z)/ln;let a=Math.atan2(-(h.z-c.z),h.x-c.x),sx=h.x,sz=h.z,hu=.05;
    // v300: Hafen genau an die sichtbare Uferlinie, quer zur Küste; das Landende steht auf dem Strand
    for(let t=0;t<ln;t+=0.012){const x=h.x+ux*t,z=h.z+uz*t;const W=worldAt(x,z);if(W&&W.cd?W.cd(x,z)>.6:isLandTex(x,z)){let nx=-ux,nz=-uz;if(W&&W.cd){const e=.09,gx=W.cd(x+e,z)-W.cd(x-e,z),gz=W.cd(x,z+e)-W.cd(x,z-e),gl=Math.hypot(gx,gz);if(gl>.5){nx=-gx/gl;nz=-gz/gl;}}hu=0;let of=.058;for(;of<.125;of+=.011){let hi=0;for(const q of[-.09,0,.09])for(const b of[.03,.062])hi=Math.max(hi,heightAt(x+nx*(of-b)-nz*q,z+nz*(of-b)+nx*q));if(hi<.07)break;}sx=x+nx*of;sz=z+nz*of;a=Math.atan2(-nz,nx);break;}}
    let hy=hu?.05:.040;if(!hu)hy=clamp(heightAt(sx-Math.cos(a)*.045,sz+Math.sin(a)*.045)+.002,.040,.078);   // v360: Speicherzeile steht auf dem Strand, Kai davor im Wasser
      // v348: Kai vor dem Ufer knapp über dem Wasser statt oben auf dem steilen Strand
    Q.setFromAxisAngle(Y,a+Math.PI);M.compose(new THREE.Vector3(sx,hy,sz),Q,new THREE.Vector3(.64,.80,.64));im.setMatrixAt(k,M);});PORTG.add(im);}
  for(const[i,b]of vis)if(b){const h=fleetSeaPos(i),r=new THREE.Mesh(new THREE.RingGeometry(BLOCK_R*0.92,BLOCK_R,40).rotateX(-Math.PI/2),PORTRING);r.position.set(h.x,0.02,h.z);PORTG.add(r);}needRender=3;}
function syncFleets(){if(!S)return;fleetsInit();const live=new Set((S.fleets||[]).map(x=>x.id));for(const[id,t]of FLT)if(!live.has(id)){scene.remove(t.g);t.chip.remove();FLT.delete(id);}
  for(const fl of S.fleets||[]){let t=FLT.get(fl.id);if(!t){t=makeFleetTok(fl);FLT.set(fl.id,t);t.g.position.set(fl.x,0,fl.z);}
    const near=(S.fleets||[]).filter(o=>o!==fl&&o.id<fl.id&&Math.hypot(o.x-fl.x,o.z-fl.z)<0.35).length;t.tx=fl.x+near*0.42;t.tz=fl.z+near*0.3;
    if(fl.anim&&fl.anim.length>1&&!REDUCED){t.path=fl.anim;t.pt0=performance.now();t.plen=0;for(let k=1;k<fl.anim.length;k++)t.plen+=Math.hypot(fl.anim[k].x-fl.anim[k-1].x,fl.anim[k].z-fl.anim[k-1].z);}fl.anim=null;
    t.ty=clamp(heightAt(t.tx,t.tz)-0.01,0,0.5);if(!t.path)t.g.position.set(t.tx,t.ty,t.tz);
    const vis=isKnown(fl.p)&&(PCENTER[fl.p].th===CAM.th);t.g.visible=vis;t.chip.style.display=vis?'':'none';const nv=Math.min(3,Math.ceil(fl.n/4));t.ships.forEach((m,i)=>m.visible=Math.floor(i/2)<nv);
    const mine=fl.f===S.player,sel=UI.fleet===fl.id;t.ring.visible=sel;const cu=(fl.cargo||[]).length;
    t.chip.className='achip fchip'+(sel?' sel':mine&&fl.mp>0.3&&!S.over?' ready':'');t.chip.innerHTML=`<i style="${cst(fl.f)}"></i><span class="num">⚓${fl.n}</span>${cu?`<em class="stc">⚔${cu}</em>`:''}`;}
  try{syncPorts();}catch(e){console.warn('Häfen',e);}try{meerSync();}catch(e){console.warn('Meere',e);}needRender=3;}
// Fahrt sichtbar animieren
function fleetAnim(t){let on=false;for(const[,k]of FLT){if(!k.path)continue;const dur=Math.min(1600,300+k.plen*120),u=Math.min(1,(t-k.pt0)/dur),d=k.plen*(1-(1-u)*(1-u));const q=pathAt(k.path,d),q2=pathAt(k.path,Math.min(k.plen,d+0.05));k.g.position.set(q.x,clamp(heightAt(q.x,q.z)-0.01,0,0.5),q.z);if(Math.hypot(q2.x-q.x,q2.z-q.z)>1e-4)k.g.rotation.y=Math.atan2(-(q2.z-q.z),q2.x-q.x)-0.6+Math.PI/2;if(u>=1){k.path=null;k.g.position.set(k.tx,k.ty||0,k.tz);}on=true;}if(on)needRender=Math.max(needRender,2);}
// Vorschau des Kurses
// v216: Ein- und Ausschiffen über die Karte, jeweils mit Rückfrage (Knöpfe in den Blättern bleiben)
function embarkWhy(a,fl){fleetInit(fl);if(a.mp<=0)return'Dieses Heer hat keine Bewegung mehr.';if(!coastNear(fl.x,fl.z,LAND_R).has(a.p))return`Flotte zu weit weg – erst an die Küste von ${PROV_DEF[a.p].name} segeln.`;if(cargoUnits(fl)+a.units.length>fl.n*SHIP_CAP)return`Kein Platz: ${SHIP_CAP} Einheiten je Schiff.`;return'';}
function doEmbark(a,fl){if(a&&fl&&embark(a,fl)){AUDIO.sfx('march');toast(`${a.name} ist an Bord von ${fl.name}`);UI.army=null;UI.fleet=fl.id;UI.mode='fleet';UI.sel=fl.p;refresh();return true;}toast('Einschiffen nicht möglich.');return false;}
function askEmbark(a,fl){showModal(`<h2>Einschiffen?</h2><p>${esc(a.name)} geht an Bord von ${esc(fl.name)}. Restliche Bewegung verfällt.</p><p class="note">${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · Platz ${cargoUnits(fl)+a.units.length}/${fl.n*SHIP_CAP}</p>`,[{label:'Abbrechen'},{label:'Einschiffen',cls:'primary',fn:()=>doEmbark(a,fl)}]);}
function doLand(a,fl,pi){{const lk=wikRaidLock(a,pi,false,true);if(lk){wikLockModal(a,pi,()=>doLand(a,fl,pi),true);return;}}{const lk=hnSeaLock(a,pi);if(lk){hnLockModal(a,pi,lk);return;}}const r=disembark(a,fl,pi);if(!r)return;if(r.err){toast(r.err);return;}
  if(r.landed){AUDIO.sfx('march');toast(`${a.name} ist in ${PROV_DEF[pi].name} gelandet${r.unk?' · neues Land erkundet':''}`);UI.army=a.id;UI.mode='army';UI.sel=pi;refreshOwnership();refresh();}
  else if(r.res){AUDIO.sfx('horn');battleLog(r.res);UI.mode=r.res.captured?'prov':'fleet';UI.sel=r.res.captured?pi:fl.p;refreshOwnership();refresh();showBattle(r.res);}}
// Lage „etwas anlanden“: eigene Flotte mit Ladung gewählt oder ein Heer an Bord gewählt
function landCtx(){if(!S)return null;let fl=null,list=[];const a=UI.army!=null?getArmy(UI.army):null;
  if(a&&a.f===S.player&&a.boat){fl=(S.fleets||[]).find(x=>x.id===a.boat);list=[a];}
  else if(UI.mode==='fleet'&&UI.fleet!=null){fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(fl&&fl.f===S.player)list=(fl.cargo||[]).map(id=>getArmy(id)).filter(Boolean);}
  return fl&&fl.f===S.player&&list.length?{fl,list}:null;}
function landTapOk(pi){const c=landCtx();return!!(c&&landTargets(c.fl).includes(pi));}
function askLand(L,fl,pi){{const lk=L.find(x=>wikRaidLock(x,pi,false,true));if(lk){wikLockModal(lk,pi,()=>doLand(lk,fl,pi),true);return;}}{const lk=L.map(x=>hnSeaLock(x,pi)).find(Boolean);if(lk){hnLockModal(L[0],pi,lk);return;}}const o=S.prov[pi].owner,kn=isKnown(pi),nm=kn?PROV_DEF[pi].name:'unerforschter Küste',a0=L[0],foe=!walkOk(a0.f,pi),raid=!!(a0.rz&&raidKind(a0.f)==='see');
  const tx=foe?`${o==='frei'?'Der Ort ist bewacht.':esc(FACTIONS[o].name)+' hält '+(kn?esc(PROV_DEF[pi].name):'diese Küste')+'.'} Das ist ein Landungsangriff${raid?': im Raubzug ohne Abzug.':' (Angriff −20 %).'}`:(o===a0.f?'Eigenes Land, die Landung ist friedlich.':'Die Landung ist friedlich.');
  showModal(`<h2>Anlanden bei ${esc(nm)}?</h2><p>${tx}</p>`,[{label:'Abbrechen'},...L.map(a=>({label:L.length>1?`${a.name} anlanden`:(foe?'Angreifen':'Anlanden'),cls:'primary',fn:()=>doLand(a,fl,pi)}))]);}
// Nach dem Segeln einer beladenen Flotte an eine Küste: einmal je Spiel ein Hinweis
function landHint(fl){try{if(!S||fl.f!==S.player||!cargoUnits(fl)||!landTargets(fl).length)return;if(UI.mode==='fsail')UI.mode='fleet';if(S.hintLand)return;S.hintLand=1;toast('Tippe einen Küstenort an, um anzulanden.');}catch(e){}}
const FPV=new THREE.Group();FPV.renderOrder=6;const FPVMAT=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.9,depthTest:false,side:THREE.DoubleSide});
function fleetPreview(fl,x,z){if(!FPV.parent)scene.add(FPV);while(FPV.children.length){const m=FPV.children.pop();m.geometry.dispose();}if(!fl||x==null){needRender=3;return null;}
  const path=seaPathXZ(fl.x,fl.z,x,z,Math.max(fl.mp*6,30));if(!path)return null;const pts=[];for(let d=0;d<=path.cost;d+=0.08)pts.push(pathAt(path.pts,d));pts.push(path.pts[path.pts.length-1]);
  const cA=new THREE.Color('#9ad06a'),cB=new THREE.Color('#e0b040'),V=pts.map(p=>new THREE.Vector3(p.x,clamp(heightAt(p.x,p.z),0,0.5)+0.03,p.z)),cols=pts.map((p,i)=>i*0.08<=fl.mp?cA:cB),list=[];
  for(let i=0;i+1<V.length;i+=2)list.push(strip(V.slice(i,i+2),cols.slice(i,i+2),0.05));mergeStrips(list,FPVMAT,FPV);
  const e=new THREE.Mesh(new THREE.RingGeometry(0.16,0.22,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:path.cost<=fl.mp?'#9ad06a':'#e0b040',depthTest:false,transparent:true}));e.position.copy(V[V.length-1]);e.renderOrder=7;FPV.add(e);for(const m of FPV.children)m.renderOrder=7;needRender=3;return path;}
function onFleetChip(id){if(!S||busy)return;const fl=(S.fleets||[]).find(x=>x.id===id);if(!fl)return;
  if(UI.mode!=='fsail'&&fl.f===S.player&&UI.army!=null){const a=getArmy(UI.army);if(a&&a.f===fl.f&&!a.boat){const w=embarkWhy(a,fl);if(w){toast(w);return;}AUDIO.sfx('click');askEmbark(a,fl);return;}}
  if(UI.mode==='fsail'){const me=(S.fleets||[]).find(x=>x.id===UI.fleet);if(me&&fl.f!==me.f){if(!atWar(me.f,fl.f)){toast(`Kein Krieg mit ${FACTIONS[fl.f].name}.`);return;}fleetSailTap(me,fl.x,fl.z,fl);return;}}
  AUDIO.sfx('click');UI.fleet=id;UI.army=null;UI.sel=fl.p;UI.mode='fleet';fleetPreview(null);$('#sheet').classList.remove('collapsed');refresh();}
// Antippen im Segelmodus: erster Tipp zeigt den Kurs, zweiter Tipp an derselben Stelle segelt los
function fleetSailTap(fl,x,z,foe){if(!fl||fl.f!==S.player)return;
  const id=pidAt(x,z);if(id!==SEA&&id<NOPB&&!foe){const h=fleetSeaPos(id);if(coastal(id)){x=h.x;z=h.z;}else{toast('Kein Zugang zum Meer.');return;}}
  if(UI.fpv&&Math.hypot(UI.fpv.x-x,UI.fpv.z-z)<0.5){UI.fpv=null;fleetPreview(null);if(fl.mp<=0.05){toast('Keine Bewegung mehr in dieser Runde. Das Ziel bleibt gespeichert.');fl.goal={x,z};refresh();return;}
    fl.ocean=null;const r=moveFleetTo(fl,x,z,{wahl:true});AUDIO.sfx('sail');if(!r){toast('Dorthin gibt es keinen Seeweg.');return;}UI.sel=fl.p;UI.mode=fl.mp>0.3&&!fl.goal?'fsail':'fleet';refresh();if(r.see){seeWahl(fl,r.see);return;}if(r.p!=null)showNaval(r);landHint(fl);refresh();return;}
  const path=fleetPreview(fl,x,z);if(!path){toast('Dorthin gibt es keinen Seeweg.');return;}UI.fpv={x,z};AUDIO.sfx('click');
  const turns=path.cost<=fl.mp?0:Math.ceil((path.cost-fl.mp)/fleetRange(fl));toast(`${foe?'Angriff auf '+foe.name+' · ':''}Strecke ${path.cost.toFixed(1)} · ${turns?`Ankunft in ${turns} ${turns===1?'Runde':'Runden'}`:'diese Runde'} · nochmal tippen zum Segeln`);}
function fleetSheetHtml(){const fl=(S.fleets||[]).find(x=>x.id===UI.fleet);if(!fl)return null;fleetInit(fl);const mine=fl.f===S.player,T=SHIP_T[clamp(fl.e,0,4)],P=S.prov[fl.p],hp=homePort(fl),inPort=hp!=null&&Math.hypot(fleetSeaPos(hp).x-fl.x,fleetSeaPos(hp).z-fl.z)<0.9;
  const blk=[];for(let pi=0;pi<S.prov.length;pi++)if(blockerOf(pi)===fl)blk.push(pi);
  const st=meerFlZeile(fl)?meerFlZeile(fl):inPort?'Im eigenen Hafen, wird repariert':blk.length?`Blockiert den Hafen von ${blk.map(i=>esc(PROV_DEF[i].name)).join(', ')}`:'Auf See';
  let h=`<div class="ptitle"><span class="crest" style="${cst(fl.f)}"></span><div><h2>${esc(fl.name)}</h2><p>${esc(FACTIONS[fl.f].name)} · vor ${esc(PROV_DEF[fl.p].name)} · Stärke ${Math.round(fleetPower(fl))}</p></div></div>
    <div class="stats"><div><span>Schiffe</span><b>${fl.n} ${T.n}</b></div><div><span>Zustand</span><b>${fl.hp} %</b></div><div><span>Reichweite</span><b>${fl.mp.toFixed(1)}/${fleetRange(fl).toFixed(0)}</b></div></div><p class="note" style="margin:-4px 0 10px">${st}. Platz für ${fl.n*SHIP_CAP} Einheiten. Sold ${Math.round(fl.n*2*EPOCH_INC[ep()])} je Runde.${fl.goal?' Unterwegs zu einem Ziel.':''}</p>`;
  if(!mine)return h;h+=meerFlKnopf(fl);
  if(hp!=null&&inPort){const c=canBuildShip(S.player,hp);h+=`<div class="row"><button class="btn${c.ok?' primary':''}" data-act="ship" data-p="${hp}"${c.ok?'':' disabled'}>Schiff bauen · ${shipCost(S.player)} Gold</button></div>${c.ok?'':`<p class="note" style="margin:4px 0 0">${c.why}</p>`}`;}
  h+=`<div class="row" style="margin-top:8px"><button class="btn primary" data-act="fsail"${fl.mp>0.05?'':' disabled'}>⛵ Segeln: Ziel auf dem Meer antippen</button>${fl.mp>0.05?'<button class="btn" data-act="fexplore">Erkunden</button>':''}</div>
    <p class="note" style="margin:4px 0 8px">Grün = diese Runde erreichbar, gelb = spätere Runden. Eine Flotte nahe an einem feindlichen Hafen blockiert ihn: halbe Steuern, kein Seehandel, und eine Belagerung hungert die Stadt schneller aus.</p>`;
  // Ladung und Anlanden
  const cargo=(fl.cargo||[]).map(id=>getArmy(id)).filter(Boolean);
  if(cargo.length){const LT=landTargets(fl);h+=`<h3>An Bord · ${cargoUnits(fl)}/${fl.n*SHIP_CAP} Einheiten</h3>`;
    for(const a of cargo){h+=`<p class="note" style="margin:4px 0"><b>${esc(a.name)}</b> · ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'}${a.landT===S.turn?' · diese Runde schon gelandet':''}</p>`;
      if(a.landT!==S.turn)h+=`<div class="list">${LT.map(j=>{const o=S.prov[j].owner,ok=walkOk(a.f,j);return`<button class="arow" data-act="land" data-a="${a.id}" data-p="${j}"><span class="crest" style="${cst(o)}"></span><span class="nm"><b>Ausladen: ${isKnown(j)?esc(PROV_DEF[j].name):'Unerforschte Küste'}</b><small>${hnSeaLock(a,j)?'🔒 '+esc(hnSeaLock(a,j)):ok?(o===a.f?'Eigenes Land':'Anlanden'):'Landung mit Angriff · '+esc(FACTIONS[o].name)}${!ok&&!hnSeaLock(a,j)&&minSiege(j)?' · Stadt: erst Belagerung nötig':''}</small></span></button>`;}).join('')||'<p class="note">Keine Küste in Reichweite. Fahre näher ans Land.</p>'}</div>`;}}
  else{const near=coastNear(fl.x,fl.z,LAND_R),cand=S.armies.filter(a=>a.f===fl.f&&!a.boat&&near.has(a.p));
    if(cand.length)h+=`<h3>Einschiffen</h3><div class="list">${cand.map(a=>`<button class="arow" data-act="embark2" data-a="${a.id}" data-id="${fl.id}"${a.mp>0&&cargoUnits(fl)+a.units.length<=fl.n*SHIP_CAP?'':' disabled'}><span class="crest" style="${cst(a.f)}"></span><span class="nm"><b>${esc(a.name)} an Bord nehmen</b><small>${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · ${a.mp>0?'kostet die restliche Bewegung des Heeres':'Heer hat keine Bewegung mehr'}${cargoUnits(fl)+a.units.length>fl.n*SHIP_CAP?' · zu wenig Platz':''}</small></span></button>`).join('')}</div>`;
    else h+=`<p class="note">Zum Einschiffen ein eigenes Heer in einen Küstenort neben der Flotte bringen.</p>`;}
  // Hochseefahrt
  {const OR=oceanRoutesFor(fl);if(fl.ocean)h+=`<p class="note" style="margin:6px 0"><b>Hochseefahrt nach ${esc(THEATERS[PCENTER[fl.ocean.q].th].name)}</b> geplant: Die Flotte segelt zum Ablegepunkt vor ${esc(PROV_DEF[fl.ocean.p].name)} und überquert dann den Ozean.</p>`;
   else if(OR.length)h+=`<h3>Hochseefahrt</h3><div class="list">${OR.slice(0,4).map(o=>{const here=o.d<=OCEAN_NEAR;return`<button class="arow" data-act="focean" data-p="${o.p}" data-q="${o.q}"><span class="nm"><b>Nach ${esc(THEATERS[PCENTER[o.q].th].name)}: ${isKnown(o.q)?esc(PROV_DEF[o.q].name):'unbekannte Küste'}</b><small>Ablegen vor ${esc(PROV_DEF[o.p].name)} · ${here?(fl.mp>0.05?'Überfahrt sofort, kostet die ganze Runde':'Überfahrt nächste Runde'):'erst zum Ablegepunkt, dann eine Runde Überfahrt'}</small></span><span class="pw num">${o.d.toFixed(1)}</span></button>`;}).join('')}</div>`;
   else if(!TRANS[ep()].ocean)h+=`<p class="note" style="margin:6px 0">Hochseefahrt nach Indien und Amerika ab der Frühen Neuzeit.</p>`;}
  // Schnellziele
  const Q=[];for(let j=0;j<S.prov.length;j++){const Pj=S.prov[j];if(!(Pj.b&&Pj.b.port>0)||!isKnown(j)||PCENTER[j].th!==PCENTER[fl.p].th)continue;const hh=fleetSeaPos(j),d=Math.hypot(hh.x-fl.x,hh.z-fl.z);if(d<0.5||d>fl.mp*1.3)continue;const o=Pj.owner;
    const tag=o===fl.f?'Eigener Hafen':atWar(fl.f,o)&&o!=='frei'?(blockaded(j)?'schon blockiert':'Blockieren'):'';if(tag)Q.push({j,d,tag});}
  for(const o of S.fleets){if(o.f===fl.f||!atWar(fl.f,o.f)||o.x==null)continue;const d=Math.hypot(o.x-fl.x,o.z-fl.z);if(d>fl.mp*1.3||!isKnown(o.p))continue;const[t,cc]=oddsText(fleetPower(fl)/Math.max(1,fleetPower(o)));Q.push({foe:o,d,tag:`Seeschlacht · ${t}`,cls:cc});}
  Q.sort((a,b)=>a.d-b.d);if(Q.length&&fl.mp>0.05)h+=`<h3>Ziele in der Nähe</h3><div class="list">${Q.slice(0,10).map(x=>x.foe?`<button class="arow" data-act="fattack" data-id="${x.foe.id}"><span class="crest" style="${cst(x.foe.f)}"></span><span class="nm"><b>${esc(x.foe.name)}</b><small>${esc(FACTIONS[x.foe.f].name)} · <span style="color:${x.cls}">${x.tag}</span></small></span><span class="pw num">${x.d.toFixed(1)}</span></button>`:`<button class="arow" data-act="fport" data-p="${x.j}"><span class="crest" style="${cst(S.prov[x.j].owner)}"></span><span class="nm"><b>Hafen ${esc(PROV_DEF[x.j].name)}</b><small>${esc(FACTIONS[S.prov[x.j].owner].name)} · ${x.tag}</small></span><span class="pw num">${x.d.toFixed(1)}</span></button>`).join('')}</div>`;
  return h;}
/* Seeschlacht selbst führen (25.12., Probe): eigene Seite staedte/see/ im Rahmen, Auftrag über window.SEE_AUFTRAG, Ergebnis per Nachricht. Nur wo die Seite erreichbar ist (Web-App) */
const seeGeht=()=>!S.mp&&(window.IMP_ENV==='pwa'||/^(localhost|127\.)/.test(location.hostname));
function seeWahl(A,D){const f=S.player,[t,cc]=oddsText(fleetPower(A)/Math.max(1,fleetPower(D))),aus=()=>{const r=navalBattle(A,D);refresh();showNaval(r);refresh();};
  showModal(`${heroHtml('naval_win',S.turn+'_'+D.id,false)}<h2>Feindliche Flotte voraus</h2><p class="sub">${esc(D.name||'Flotte')} · ${esc(FACTIONS[D.f].name)} · <span style="color:${cc}">${t}</span></p><p>${A.n} ${A.n===1?'Schiff':'Schiffe'} gegen ${D.n}.</p>`,[{label:'Selbst führen (Probe)',cls:'primary',fn:()=>seeStart(A,D,aus)},{label:'Kapitäne kämpfen lassen',fn:aus}]);}
function seeStart(A,D,aus){const e=ep(),ost=x=>/chines|japan|korea|suedost/.test(facCul(x)),q=e>=2&&ost(A.f)&&ost(D.f)?'5':e>=2?String(e):'',seite=fl=>{const k=Math.min(10,fl.n);return{name:FACTIONS[fl.f].name,mut:1,schiffe:Array.from({length:k},(_,i)=>({n:`${FACTIONS[fl.f].name} ${roman(i+1)}`,men:clamp(.5+fl.hp/200,.4,1),hull:clamp(fl.hp/100,.35,1)}))};};
  const an=A.n,dn=D.n;window.SEE_AUFTRAG={ort:`Vor ${PROV_DEF[D.p]?PROV_DEF[D.p].city||PROV_DEF[D.p].name:'der Küste'}`,spieler:0,seiten:[seite(A),seite(D)]};
  const h=document.createElement('div');h.id='seeRahmen';h.style.cssText='position:fixed;inset:0;z-index:9000;background:#39464c';const g=GFX.q==='leicht'?'niedrig':GFX.q==='hoch'?'hoch':'mittel';h.innerHTML=`<iframe src="staedte/see/index.html?g=${g}&saat=${S.turn*37+D.id}${q?'&ep='+q:''}" title="Seeschlacht" allow="autoplay; fullscreen" style="border:0;width:100%;height:100%"></iframe>`;document.body.appendChild(h);
  let erg=null,fertig=false;try{AUDIO.pause&&AUDIO.pause();}catch(x){}
  const weg=()=>{fertig=true;removeEventListener('message',hoer);h.remove();window.SEE_AUFTRAG=null;needRender=3;},notfall=setTimeout(()=>{if(!fertig&&!h.dataset.da){weg();toast('Die Seeschlacht ließ sich nicht laden. Die Kapitäne kämpfen allein.');aus();}},45000);
  h.querySelector('iframe').addEventListener('load',()=>{try{if(h.querySelector('iframe').contentDocument.getElementById('start'))h.dataset.da=1;}catch(x){}});
  function hoer(ev){if(ev.source!==h.querySelector('iframe').contentWindow||!ev.data)return;if(ev.data.typ==='seeschlacht'){erg=ev.data;return;}if(ev.data.typ!=='seeschlacht-zurueck'||fertig)return;clearTimeout(notfall);weg();if(!erg){aus();return;}
    const zaehl=(L,n)=>{const da=L.filter(s=>s.st==='da'),k=L.length,rest=Math.round(da.length/k*n);return[rest,da.length?da.reduce((s,x)=>s+(x.hull*.65+x.men*.35)*100,0)/da.length:15];},gen=erg.seiten[erg.sieg?1:0].filter(s=>s.st==='genommen').length;
    const r=navalBattle(A,D,{win:erg.sieg,a:zaehl(erg.seiten[0],an),d:zaehl(erg.seiten[1],dn),gen});refresh();showNaval(r);refresh();}
  addEventListener('message',hoer);}
function showNaval(res){if(!res||!res.p&&res.p!==0)return;const me=res.att===S.player?'att':'def',won=(me==='att')===res.win;AUDIO.sfx(won?'win':'horn');
  showModal(`${heroHtml(won?'naval_win':'naval_lose',S.turn+'_'+res.p,false)}<h2>Seeschlacht bei ${esc(PROV_DEF[res.p].name)}</h2><p class="sub">${won?'Sieg':'Niederlage'}</p><div class="vs"><div><div class="who"><span class="crest" style="${cst(res.att)}"></span>${esc(FACTIONS[res.att].name)}</div><dl><dt>Schiffe</dt><dd>${res.an}</dd><dt>Verloren</dt><dd>${res.aLost}</dd></dl></div><div><div class="who"><span class="crest" style="${cst(res.def)}"></span>${esc(FACTIONS[res.def].name)}</div><dl><dt>Schiffe</dt><dd>${res.dn}</dd><dt>Verloren</dt><dd>${res.dLost}</dd></dl></div></div>${res.sunk?'<p class="note">Die unterlegene Flotte ist vernichtet.</p>':'<p class="note">Die unterlegene Flotte zieht sich in ihren Heimathafen zurück.</p>'}${res.gen?`<p class="note">${res.gen} ${res.gen===1?'Schiff wurde':'Schiffe wurden'} geentert und fahren jetzt unter neuer Flagge.</p>`:''}`,[{label:'Weiter',cls:'primary'}]);}

