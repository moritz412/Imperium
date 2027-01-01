function todoCompact(){try{return matchMedia(TODO_MQ).matches;}catch(e){return false;}}
try{matchMedia(TODO_MQ).addEventListener('change',()=>{TODO_OPEN=false;renderTodo();});}catch(e){}
try{new MutationObserver(()=>renderTodo()).observe($('#hint'),{attributes:true,attributeFilter:['hidden']});}catch(e){}

// ---------- Region auf der Karte zeigen ----------
var REGHL=null;

function showRegion(r){REGHL=r;const R=REG[r];AUDIO.sfx('click');syncTiles();
  const ps=R.provs.filter(i=>isAct(i));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const i of ps){const c=CAP[i];x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);z0=Math.min(z0,c.z);z1=Math.max(z1,c.z);}
  if(ps.length){camTween={tx:(x0+x1)/2,tz:(z0+z1)/2+0.6,d:clamp(Math.max(x1-x0,z1-z0)*1.6+5,8,26)};}
  let bar=$('#regBar');if(!bar){bar=document.createElement('div');bar.id='regBar';document.body.appendChild(bar);}
  const me=S.player,mine=ps.filter(i=>S.prov[i].owner===me).length,full=regionHeld(me,r);
  bar.hidden=false;bar.innerHTML=`<div class="rbh"><span class="eyebrow">Provinz</span><b>${esc(R.name)}</b><em>${mine}/${ps.length} deine</em><button class="btn" id="regOff">Fertig</button></div>
    <div class="rbl">${ps.map(i=>{const o=S.prov[i].owner,k=isKnown(i);return`<button class="rbp${o===me?' me':''}" data-rp="${i}"><span class="crest" style="${cst(k?o:'frei')}"></span>${esc(k?PROV_DEF[i].name:'Unbekannt')}</button>`;}).join('')}</div>
    <p class="rbn">${full?`Vereint: Steuern +${Math.round(REG_TAX*100)} %, Ordnung +1 in allen Orten der Provinz.`:`Hältst du alle ${ps.length} Orte, steigen dort Steuern um 15 % und die Ordnung um 1.`}</p>`;
  bar.querySelector('#regOff').onclick=regionOff;
  bar.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rp;UI.sel=i;UI.army=null;UI.mode='prov';focusProv(i,Math.min(CAM.d,14));refresh();});
  refresh();}
function regionOff(){REGHL=null;const b=$('#regBar');if(b)b.hidden=true;syncTiles();refresh();}

// ---------- Handelsrouten: Weg, Kapazität, Ausbau, Verkehr auf der Karte ----------
const VEH=[['Ochsenkarren','Handelsgaleeren'],['Maultierkarawanen','Koggen'],['Fuhrwerke','Karavellen'],['Postkutschen','Fregatten'],['Eisenbahn','Dampfschiffe']];
const TR_EP=[1,1.15,1.3,1.5,1.8],RCACHE=new Map();
function routePath(a,b){const ca=capitalOf(a),cb=capitalOf(b);if(ca==null||cb==null)return null;const k=ca+'>'+cb;if(RCACHE.has(k))return RCACHE.get(k);
  const prev=new Map([[ca,-1]]),q=[ca];let found=ca===cb;
  for(let h=0;h<q.length&&!found;h++){const pi=q[h];for(const n of ADJ[pi]){if(prev.has(n)||!isAct(n))continue;prev.set(n,pi);if(n===cb){found=true;break;}q.push(n);}}
  let p=null;if(found){p=[];for(let x=cb;x!==-1;x=prev.get(x))p.push(x);p.reverse();}RCACHE.set(k,p);return p;}
function routeInfo(a,b){const d=dip(a,b),p=routePath(a,b),L=p?Math.max(1,p.length-1):8,lv=d.rlv||1;
  const sea=!!p&&p.some((pi,i)=>i>0&&isSeaLink(p[i-1],pi));
  const cap=Math.round((hasPostWith(a,b)||hasPostWith(b,a)?1.3:1)*(sea?3:2.2)*[1,1.6,2.3][lv-1]*TR_EP[ep()]*(1+0.12*Math.min(kontorLv(a),kontorLv(b)))*clamp(9/(5+L),0.45,1.3)*10)/10;
  return{p,L,sea,lv,cap,veh:VEH[ep()][sea?1:0],used:d.usedL||0};}
const routeCost=lv=>Math.round(110*lv*EPOCH_INC[ep()]);
function upgradeRoute(x){const me=S.player,d=dip(me,x),lv=d.rlv||1,c=routeCost(lv);if(!d.trade||lv>=3||S.fac[me].gold<c)return false;
  S.fac[me].gold-=c;d.rlv=lv+1;addLog(`Die Handelsroute nach ${FACTIONS[x].name} ist ausgebaut (Stufe ${roman(lv+1)}).`,true,'good');TRSIG='';refreshOwnership();return true;}
function routesHtml(f,parts){const fm=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
  return`<p class="note">Jede Route trägt nur begrenzt viele Waren je Runde, in beide Richtungen zusammen. Ist sie voll, kommen Importe nicht mehr an. Ausbau erhöht die Kapazität und bringt +3 Gold je Runde und Stufe. Kurze Wege, Seewege und Handelskontore tragen mehr.</p><div class="trcards">`+
    parts.map(x=>{const R=routeInfo(f,x),r=R.cap?R.used/R.cap:0,c=routeCost(R.lv),col=r>=0.95?'var(--danger)':r>=0.6?'#d9b04a':'var(--good)';
      return`<div class="trc"><span class="crest" style="${cst(x)}"></span><div class="trcb"><b>${esc(FACTIONS[x].name)}</b><small>${R.sea?'⚓ Seeweg':'🛤 Landweg'} · ${R.L} Etappen · ${esc(R.veh)} · Stufe ${roman(R.lv)}</small>
        <div class="rload"><span class="pbar"><i style="width:${Math.round(clamp(r,0,1)*100)}%;background:${col}"></i></span><b class="num">${fm(R.used)} / ${fm(R.cap)}</b></div></div>
        ${(()=>{const D=routeDanger(f,x),dd=dip(f,x),rb=robbed(f,x);return`<small class="rdang ${D.d>=0.15?'badc':D.d>=0.08?'':'okc'}">Gefahr ${Math.round(D.d*100)} % je Runde${D.why.length?' · '+D.why.join(', '):''}${rb?' · <b class="badc">diese Runde überfallen</b>':''}${dd.esc?' · Geleitschutz aktiv':''}${hasPostWith(f,x)?' · Handelsposten':''}</small>`;})()}
        <div class="rbtns"><button class="btn" data-resc="${x}">${dip(f,x).esc?'Geleit beenden':'Geleitschutz · '+escCost(f,x)+'/R'}</button>${R.lv<3?`<button class="btn" data-rup="${x}"${S.fac[f].gold<c?' disabled':''}>Ausbauen · ${c}</button>`:'<small class="muted">voll ausgebaut</small>'}<button class="btn" data-rshow="${x}">Karte</button></div></div>`;}).join('')+'</div>'+postListHtml(f);}
function postListHtml(f){const L=postsOf(f),Sx=postSites(f).sort((a,b)=>PROV_DEF[b].tax-PROV_DEF[a].tax),full=L.length>=postMax(f);
  let h=`<h3 style="margin-top:14px">Handelsposten ${L.length} / ${postMax(f)}</h3><p class="note">Auf der Karte trägt eine geeignete Stadt ein ⚖ am Ortsnamen (solange ein Posten frei ist), eine Stadt mit deinem Posten ein goldenes ⚖. Geeignet sind Hafen- und Großstädte bei Handelspartnern, ein Posten je Partner.</p>`;
  if(L.length)h+=`<div class="list">${L.map(x=>`<button class="arow" data-gopost="${x.pi}"><span class="crest" style="${cst(S.prov[x.pi].owner)}"></span><span class="nm"><b>⚖ ${esc(PROV_DEF[x.pi].city)}</b><small>Eigener Posten · ${esc(FACTIONS[S.prov[x.pi].owner].name)} · +${postInc()} Gold je Runde</small></span></button>`).join('')}</div>`;
  if(full&&Sx.length)h+=`<p class="note">Alle Posten belegt. Ein höheres Handelskontor erlaubt mehr.</p>`;
  if(Sx.length)h+=`<div class="list">${Sx.slice(0,12).map(pi=>`<button class="arow" data-gopost="${pi}"><span class="crest" style="${cst(S.prov[pi].owner)}"></span><span class="nm"><b>${esc(PROV_DEF[pi].city)}</b><small>${esc(FACTIONS[S.prov[pi].owner].name)} · ${feat(pi).coast?'Hafen':'Großstadt'} · ${postCost()} Gold</small></span></button>`).join('')}</div>`;
  else if(!L.length)h+=`<p class="note">Gerade keine geeignete Stadt. Dafür braucht es ein Handelsabkommen mit einem Reich, das eine Hafen- oder Großstadt hat.</p>`;
  return h;}
function showRoute(x){const a=capitalOf(S.player),b=capitalOf(x);if(a==null||b==null)return;const A=CAP[a],B=CAP[b];if(PCENTER[a].th!==PCENTER[b].th){focusProv(b,14);return;}
  camTween={tx:(A.x+B.x)/2,tz:(A.z+B.z)/2+0.6,d:clamp(Math.hypot(A.x-B.x,A.z-B.z)*1.2+5,8,26)};}
const halb=g=>{g.scale.multiplyScalar(.5);return g;};
const TRG=new THREE.Group();TRG.renderOrder=4;scene.add(TRG);
const TRMAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:0.72,depthTest:false});
const VGEO={cart:new THREE.BoxGeometry(0.06,0.024,0.036),cover:new THREE.BoxGeometry(0.046,0.024,0.032),hull:new THREE.BoxGeometry(0.1,0.022,0.034),bow:new THREE.ConeGeometry(0.017,0.04,4),sail:new THREE.PlaneGeometry(0.045,0.055),wake:(()=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([0.07,0,0,-0.14,0.045,0,-0.14,-0.045,0,-0.14,0.03,0,-0.14,-0.03,0],3));G.setIndex([0,1,3,0,4,2]);G.computeVertexNormals();return G;})()};
const VMAT={wood:new THREE.MeshLambertMaterial({color:'#6b4a2a'}),cloth:new THREE.MeshLambertMaterial({color:'#efe5cc',side:THREE.DoubleSide}),wake:new THREE.MeshBasicMaterial({color:'#e8f4f6',transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false})};
let TRSIG='',TRV=[],TRV_T=0,TRV_ON=false;
// Handelswagen: Planwagen mit Rädern und zwei Ochsen (vorn = +x); Schiffe je Epoche aus SHIPLIB
const VCARTG=(()=>{const L=[],pm=(geo,x,y,z,sx,sy,sz,col,rx,ry,rz)=>L.push({geo,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx,sy,sz)),col:new THREE.Color(col)});
  const half=new THREE.CylinderGeometry(1,1,1,10,1,false,0,Math.PI);
  pm(PG.box,0,0.017,0,0.062,0.01,0.032,'#6b4a2a');pm(PG.box,0,0.025,0.016,0.062,0.012,0.002,'#5a3c22');pm(PG.box,0,0.025,-0.016,0.062,0.012,0.002,'#5a3c22');
  pm(half,0,0.03,0,0.017,0.058,0.017,'#e6dcc2',0,0,Math.PI/2);pm(PG.box,-0.0,0.034,0,0.005,0.03,0.035,'#8a6a44');
  for(const x of[-0.02,0.022])for(const z of[-0.019,0.019])pm(PG.cyl,x,0.011,z,0.011,0.004,0.011,'#3e2a18',Math.PI/2);
  pm(PG.box,0.045,0.014,0,0.03,0.003,0.003,'#5a3c22');
  for(const z of[-0.009,0.009]){pm(PG.sph,0.068,0.016,z,0.014,0.009,0.0075,'#8a6448');pm(PG.sph,0.083,0.017,z,0.006,0.006,0.005,'#7a5640');for(const[dx,dz]of[[-0.008,-0.004],[-0.008,0.004],[0.008,-0.004],[0.008,0.004]])pm(PG.cyl,0.068+dx,0.006,z+dz,0.002,0.012,0.002,'#5a4030');}
  pm(PG.sph,0.03,0.02,0.012,0.004,0.006,0.004,'#a8644a');pm(PG.sph,0.03,0.028,0.012,0.003,0.003,0.003,'#d8b090');
  return mergeParts(L);})();
function mkVeh(sea){const g=new THREE.Group();
  if(sea){const wk=new THREE.Mesh(VGEO.wake,VMAT.wake);wk.rotation.x=-Math.PI/2;wk.position.set(-0.09,-0.008,0);g.add(wk);const sm=new THREE.Mesh(typeof S!=='undefined'&&S?shipLoGeo(ep(),S.player):SHIPLIB.get(0,true).b,VCMAT);sm.rotation.y=Math.PI/2;/* v300: Modell nachreichen, sobald es geladen ist (sonst blieb ein brauner Klotz) */sm.onBeforeRender=()=>{if(sm.userData.da||!S)return;if(shipLoKey(ep(),S.player)[0]!=='-'){sm.geometry=shipLoGeo(ep(),S.player);sm.userData.da=1;}else shipLoGeo(ep(),S.player);};sm.scale.setScalar(0.075);sm.position.y=-0.004;g.add(sm);g.scale.setScalar(2.2);g.visible=false;TRG.add(g);return g;}
  if(!sea){const c=new THREE.Mesh(vcartGeo(),VCMAT);g.add(c);g.scale.setScalar(2.2);g.visible=false;TRG.add(g);return g;}
  if(sea){const wk=new THREE.Mesh(VGEO.wake,VMAT.wake);wk.rotation.x=-Math.PI/2;wk.position.set(-0.09,-0.008,0);g.add(wk);g.add(new THREE.Mesh(VGEO.hull,VMAT.wood));const b=new THREE.Mesh(VGEO.bow,VMAT.wood);b.rotation.z=-Math.PI/2;b.position.x=0.07;g.add(b);const s=new THREE.Mesh(VGEO.sail,VMAT.cloth);s.position.set(0,0.04,0);s.rotation.y=Math.PI/2;g.add(s);}
  else{const c=new THREE.Mesh(VGEO.cart,VMAT.wood);c.position.y=0.016;g.add(c);const v=new THREE.Mesh(VGEO.cover,VMAT.cloth);v.position.y=0.04;g.add(v);}
  g.scale.setScalar(2.2);g.visible=false;TRG.add(g);return g;}
function syncTrade(){if(!S){TRSIG='';while(TRG.children.length)TRG.remove(TRG.children[0]);TRV=[];return;}
  const me=S.player,parts=rivals(me).filter(x=>{const d=dip(me,x);return d.trade&&d.st!=='war'&&alive(x);});
  const info=parts.map(x=>[x,routeInfo(me,x)]);
  const sig=me+'|'+S.turn+'|'+info.map(([x,R])=>(robbed(me,x)?'R':'')+x+':'+(R.p||[]).join('.')+':'+R.lv+':'+Math.round((R.cap?R.used/R.cap:0)*4)+':'+(R.p||[]).filter(i=>isKnown(i)).length).join(',');
  if(sig===TRSIG)return;TRSIG=sig;
  for(const m of TRG.children.slice())if(m.isMesh&&m.geometry&&!Object.values(VGEO).includes(m.geometry))m.geometry.dispose();
  while(TRG.children.length)TRG.remove(TRG.children[0]);TRV=[];
  const list=[];
  for(const[x,R]of info){const p=R.p;if(!p||p.length<2)continue;const r=R.cap?R.used/R.cap:0,col=new THREE.Color(robbed(me,x)?'#b02a2a':r>=0.95?'#d9573c':r>=0.6?'#e0b040':'#a8cf72');
    const poly=[],vis=[];
    for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(PCENTER[a].th!==PCENTER[b].th){continue;}
      const sea=isSeaLink(a,b),A=CAP[a],B=CAP[b];let pts;
      if(sea){pts=[];for(let s2=0;s2<=16;s2++){const t=s2/16;pts.push(new THREE.Vector3(A.x+(B.x-A.x)*t,0.05,A.z+(B.z-A.z)*t));}}else pts=roadPts(a,b,0.035);
      const v=isKnown(a)&&isKnown(b);if(v){// gestrichelt, an den Städten ausgespart, damit Stadtmodelle frei bleiben
        const cr=pi=>{try{const cc=CITY[pi];return(cc&&cc.tier?[0,0.12,0.2,0.3,0.38][Math.min(4,cc.tier)]:0.12)+0.04;}catch(e){return 0.16;}},rA=cr(a),rB=cr(b),D=sea?0.04:0.03,G=sea?0.035:0.026;let run=[],acc=0,on=true;
        const push=()=>{if(run.length>1)list.push(strip(run,run.map(()=>col),sea?0.0055:0.006));run=[];};
        const dp=[pts[0]];for(let i=1;i<pts.length;i++){const p0=pts[i-1],p1=pts[i],m=Math.max(1,Math.ceil(p0.distanceTo(p1)/0.012));for(let k=1;k<=m;k++)dp.push(p0.clone().lerp(p1,k/m));}
        for(let i=0;i<dp.length;i++){const q=dp[i];if(i){acc+=q.distanceTo(dp[i-1]);if(acc>(on?D:G)){acc=0;if(on)push();on=!on;}}
          const free=Math.hypot(q.x-A.x,q.z-A.z)>rA&&Math.hypot(q.x-B.x,q.z-B.z)>rB;if(on&&free)run.push(q);else if(run.length)push();}
        push();}
      for(const q of pts){poly.push(q);vis.push(v?(sea?2:1):0);}}
    if(poly.length<2)continue;const cum=[0];for(let i=1;i<poly.length;i++)cum.push(cum[i-1]+poly[i].distanceTo(poly[i-1]));const len=cum.at(-1);if(len<0.05)continue;
    const n=Math.min(6,1+R.lv,Math.max(0,30-TRV.length));for(let k=0;k<n;k++){TRV.push({poly,vis,cum,len,rev:k%2===1,off:len*k/n,sp:0.11,land:halb(mkVeh(false)),sea:halb(mkVeh(true))});}}
  mergeStrips(list,TRMAT,TRG);needRender=Math.max(needRender,2);}
function tradeAnim(t){if(!TRV.length)return;const on=!REDUCED&&!CITYV&&CAM.d<26&&S&&!$('#top').hidden;
  if(!on){if(TRV_ON){for(const v of TRV){v.land.visible=false;v.sea.visible=false;}TRV_ON=false;needRender=Math.max(needRender,1);}return;}
  if(t-TRV_T<55)return;TRV_T=t;TRV_ON=true;
  for(const v of TRV){let s=((t*0.001*v.sp+v.off)%v.len+v.len)%v.len;if(v.rev)s=v.len-s;
    let lo=0,hi=v.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(v.cum[m]<=s)lo=m;else hi=m;}
    const A=v.poly[lo],B=v.poly[hi],k=(s-v.cum[lo])/Math.max(1e-6,v.cum[hi]-v.cum[lo]),kind=v.vis[lo]&&v.vis[hi]?v.vis[hi]:0;
    const g=kind===2?v.sea:v.land,o=kind===2?v.land:v.sea;o.visible=false;g.visible=kind>0;if(!g.visible)continue;
    g.position.set(A.x+(B.x-A.x)*k,(kind===2?0.03:A.y+(B.y-A.y)*k-0.03),A.z+(B.z-A.z)*k);
    const dx=(B.x-A.x)*(v.rev?-1:1),dz=(B.z-A.z)*(v.rev?-1:1);g.rotation.y=Math.atan2(-dz,dx);}
  needRender=Math.max(needRender,1);}

const fmQ=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
// ---------- Lieferaufträge: Partner bestellen Waren, geliefert wird über die Handelsroute ----------
function contractsOf(h){return(S.contracts||[]).filter(c=>c.to===h);}
function contractRound(){if(!S.contracts)S.contracts=[];const hs=S.mp?mpLiving():[S.player];
  try{impRound();}catch(e){console.warn('Lieferverträge',e);}
  for(const c of S.contracts.slice()){if(c.kind==='imp')continue;const h=c.to,x=c.from,d=dip(h,x);
    if(c.st==='offer'){if(S.turn>c.exp||!alive(x)||!d.trade)S.contracts.splice(S.contracts.indexOf(c),1);continue;}
    if(!alive(x)||d.st==='war'){S.contracts.splice(S.contracts.indexOf(c),1);addLog(`Lieferauftrag für ${FACTIONS[x].name} entfällt.`,true,'info',h);continue;}
    const st=S.fac[h].store||(S.fac[h].store={}),R=routeInfo(h,x),free=d.trade?Math.max(0,R.cap-(d.used||0)):0,rest=c.amt-c.done,k=Math.round(Math.min(rest,st[c.g]||0,free)*10)/10;
    if(k>=0.1){st[c.g]-=k;c.done=Math.round((c.done+k)*10)/10;d.used=(d.used||0)+k;}
    if(c.done>=c.amt-0.05){S.fac[h].gold+=c.pay;d.rel+=8;S.contracts.splice(S.contracts.indexOf(c),1);addLog(`Lieferauftrag erfüllt: ${fmQ(c.amt)} ${GOODS[c.g].n} an ${FACTIONS[x].name}, +${c.pay} Gold, Beziehung +8.`,true,'good',h);}
    else if(S.turn>=c.due){d.rel-=6;const part=Math.round(c.pay*c.done/c.amt*0.5);S.fac[h].gold+=part;S.contracts.splice(S.contracts.indexOf(c),1);addLog(`Lieferauftrag für ${FACTIONS[x].name} verfehlt (${fmQ(c.done)} von ${fmQ(c.amt)} ${GOODS[c.g].n})${part?`, Teilzahlung ${part} Gold`:''}. Beziehung −6.`,true,'bad',h);}}
  for(const h of hs){const mine=contractsOf(h);if(mine.length>=3||Math.random()>0.35)continue;
    const parts=rivals(h).filter(x=>{const d=dip(h,x);return d.trade&&d.st!=='war'&&alive(x)&&!mine.some(c=>c.from===x);});if(!parts.length)continue;
    const x=rnd1(parts),E=S.fac[x].eco;if(!E)continue;
    const Eh=S.fac[h].eco||{prod:{},use:{}},sth=S.fac[h].store||{},R=routeInfo(h,x),dur=8;
    // Was kann ich in 8 Runden realistisch liefern? Überschuss, Lager, Kapazität des Handelswegs
    const cap=g=>{const sur=Math.max(0,(Eh.prod[g]||0)-(Eh.use[g]||0)),own=(Eh.prod[g]||0);return Math.min((R.cap||0)*dur*0.6,(sth[g]||0)*0.8+sur*dur*0.75+own*dur*0.15);};
    const gs=GKEYS.filter(g=>(!GOODS[g].ep||ep()>=GOODS[g].ep)&&g!=='edel'&&GOODS[g].p>=2&&cap(g)>=2);if(!gs.length)continue;
    const short=gs.filter(g=>(E.use[g]||0)>(E.prod[g]||0)+0.2);const g=rnd1(short.length?short:gs);
    const amt=Math.max(2,Math.min(Math.round((3+Math.random()*5)*(1+0.25*ep())),Math.floor(cap(g)))),pay=Math.round(Math.max(40,amt*priceOf(g)*2.6)*EPOCH_INC[ep()]);
    S.contracts.push({id:(S.nextId++),to:h,from:x,g,amt,done:0,pay,st:'offer',exp:S.turn+3,dur:dur});
    addLog(`${FACTIONS[x].name} bietet einen Lieferauftrag an: ${amt} ${GOODS[g].n} für ${pay} Gold.`,true,'info',h);}}
function acceptContract(id){const c=(S.contracts||[]).find(c=>c.id===id);if(!c||c.st!=='offer')return;c.st='active';c.due=S.turn+c.dur;AUDIO.sfx('recruit');}
function declineContract(id){const i=(S.contracts||[]).findIndex(c=>c.id===id);if(i>=0){relAdd(S.player,S.contracts[i].from,-(2),'Auftrag abgelehnt');S.contracts.splice(i,1);}}
function contractsHtml(f){const L=contractsOf(f),fm=v=>(Math.round(v*10)/10).toLocaleString('de-DE'),st=S.fac[f].store||{};
  let h=`<h3>Lieferaufträge</h3>`;if(!L.length)return h+`<p class="note">Handelspartner bestellen ab und zu Waren bei dir. Angebote erscheinen hier und ${hofNeu()?'in der Lage':'im Lagebrett'}. Geliefert wird jede Runde aus deinem Lager über die Handelsroute, so viel sie trägt.</p>`;
  h+=`<div class="trcards">`+L.map(c=>{const R=routeInfo(f,c.from),left=c.st==='active'?c.due-S.turn:c.exp-S.turn+1;
    return`<div class="trc">${gIcon(c.g,'gbig')}<div class="trcb"><b>${fmQ(c.amt)} ${GOODS[c.g].n} an ${esc(FACTIONS[c.from].name)}</b><small>Lohn ${c.pay} Gold · Beziehung +8 · ${c.st==='active'?`noch ${left} ${left===1?'Runde':'Runden'}`:`Angebot gilt noch ${left} ${left===1?'Runde':'Runden'}, dann ${c.dur} Runden Lieferzeit`}</small>
      ${c.st==='active'?`<div class="rload"><span class="pbar"><i style="width:${Math.round(c.done/c.amt*100)}%;background:var(--good)"></i></span><b class="num">${fm(c.done)} / ${fm(c.amt)}</b></div>`:''}
      <small class="muted">Lager ${fm(st[c.g]||0)} · Route trägt ${fm(R.cap)} je Runde, geteilt mit dem übrigen Handel</small></div>
      <div class="rbtns">${c.st==='offer'?`<button class="btn primary" data-cacc="${c.id}">Annehmen</button><button class="btn" data-cdec="${c.id}">Ablehnen</button>`:`<button class="btn" data-gsrc="${c.g}">Woher?</button>`}</div></div>`;}).join('')+'</div>';
  return h;}
/* ===================== HOF: Warenbeschaffung, Statthalter-Team, Rat, Rüstung, paralleles Bauen ===================== */
// Einstellungen je Partie: Rat (aus / dringend / normal), Statthalter-Abfall an/aus, Berichtsabstand
function hofOpt(){if(!S.hofOpt)S.hofOpt={rat:'norm',abfall:true,rep:5};return S.hofOpt;}
const fq1=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
// ---------- Paralleles Bauen: Bauhütte (Hauptstadt), Dombauhütten (Großstädte) ----------
function parOk(pi){const P=S.prov[pi],f=P&&P.owner;if(!f||f==='frei'||f==='horde'||!S.fac[f])return false;if(hasTech(f,'dombau')&&lvlOf(pi)>=4)return true;return hasTech(f,'bauhuette')&&capitalOf(f)===pi;}
function bBusy(pi){const P=S.prov[pi];return!!P.rb&&P.rb.f===P.owner||!!P.build&&(!!P.build2||!parOk(pi));}
function bRun(P,k){return P.build&&P.build.k===k?P.build:P.build2&&P.build2.k===k?P.build2:null;}
function buildSlotsTxt(pi){return parOk(pi)?(S.prov[pi].build2?'zwei Bauprojekte laufen':'zwei Bauprojekte gleichzeitig möglich'):'ein Bauprojekt gleichzeitig';}
// ---------- Rüstung: Salpeter, Pulver, Geschütze ----------
const GUNV=new Set(['janits','jaeger','voltig','arkebus','sepoy','minute']),ARTV=new Set(['bombarde','feldkan','haubitze','topcu']);
const GMILD={salpeter:1.5,pulver:1.5,geschuetz:1.5};
function gunOn(f){if(!S||ep()<2||!S.fac[f])return false;return facCul(f)!=='indigen'||!!S.fac[f].gun;}
function isGunU(f,role,v){if(!gunOn(f))return false;if(role==='missile')return GUNV.has(v)||(!v&&ep()>=3&&!indNoGun(f));if(role==='art')return ARTV.has(v)||(!v&&ep()>=3);return false;}
function recGoods(f,role,v){const base=RG[role]||{};if(!S||!isGunU(f,role,v))return base;if(role==='missile')return{waffen:1,pulver:1};return v==='topcu'?{geschuetz:2,pulver:2}:{geschuetz:1,pulver:2};}
function gunUnits(f){let m=0,a=0;for(const A of S.armies)if(A.f===f)for(const u of A.units){if(isGunU(f,u.r,u.v)){if(u.r==='art')a++;else m++;}}return{m,a};}
// ---------- Reichsweite Bedarfsliste ----------
const NEED_FIX={getreide:'farm',holz:'lumber',stein:'quarry',erz:'mine',metall:'smelter',waffen:'smith',wolle:'sheep',tuch:'weaver',brot:'mill',wein:'vineyard',pferde:'stud',schreib:'scriptorium',keramik:'toepferei',moebel:'tischlerei',schmuck:'goldschmied',bier:'brauerei',ziegel:'ziegelei',werkzeug:'werkschmied',salpeter:'salpeterei',pulver:'pulvermuehle',geschuetz:'giesserei',glas:'glashuette',met:'metsiederei',honig:'imkerei',papier:'papiermuehle'};
function empireNeeds(f){const F=S.fac[f];if(!F||f==='frei'||f==='horde')return[];if(F.needs&&F.needs.t===S.turn)return F.needs.L;const E=F.eco,st=F.store||{},L=[];
  const add=(g,miss,w,why)=>{if(!GOODS[g]||(GOODS[g].ep&&GOODS[g].ep>ep())||miss<=0.05)return;const prio=Math.round(miss*GOODS[g].p*w*10)/10;let x=L.find(y=>y.g===g);if(!x){x={g,miss:0,prio:0,why:[]};L.push(x);}x.miss=Math.round(Math.max(x.miss,miss)*10)/10;x.prio=Math.round((x.prio+prio)*10)/10;if(!x.why.includes(why))x.why.push(why);};
  if(E){for(const g of GKEYS){if(g==='edel')continue;const u=E.use[g]||0,p=E.prod[g]||0;if(u>p+0.15&&(st[g]||0)<u*4)add(g,u-p,['holz','stein','ziegel'].includes(g)?2:1.2,'Verbrauch über Erzeugung');}
    if(E.foodR<1)add('getreide',Math.max(0.5,(E.foodNeed||0)-(E.foodProd||0)),3,'Nahrung');
    if(E.needR){const own=provsOf(f);for(const N of LVL_ALL){const r=E.needR[N.id];if(r!=null&&r<0.85&&!GOODS[N.g[0]].fern){const want=own.filter(pi=>lvlOf(pi)>=N.lvl).reduce((s,pi)=>s+N.k*S.prov[pi].pop,0);add(N.g[0],Math.max(0.2,(1-r)*want),1.5,'Siedlungen: '+N.n);}}}}
  if((st.holz||0)<4)add('holz',2,2,'Baustoffe');if((st.stein||0)<3)add('stein',1.5,2,'Baustoffe');if(ep()>=2&&(st.ziegel||0)<3)add('ziegel',1.5,1.5,'Baustoffe');
  if((st.waffen||0)<2)add('waffen',1.2,1.2,'Ausheben');
  if(gunOn(f)){const gu=gunUnits(f);if((gu.m+gu.a>0||ep()>=3)&&(st.pulver||0)<3)add('pulver',1.5,1.4,'Feuerwaffen und Geschütze');if((gu.a>0||ep()>=3)&&(st.geschuetz||0)<1)add('geschuetz',1,1.2,'Geschütze ausheben');}
  L.sort((a,b)=>b.prio-a.prio);F.needs={t:S.turn,L};return L;}
// Welcher Bau deckt eine Ware? (für Statthalter und Rat)
function needKeys(g){const o=[];if(NEED_FIX[g])o.push(NEED_FIX[g]);for(const k of EKEYS)if(BUILDINGS[k].g===g&&!o.includes(k))o.push(k);return o;}
// ---------- Ware beschaffen: Lieferanten und Lieferverträge ----------
function impPrice(f,x,g){const d=dip(f,x),rel=relation(x,f);return Math.round(priceOf(g)*EPOCH_INC[ep()]*(d.trade?0.9:1.15)*(rel<0?1.15:rel>=30?0.95:1)*10)/10;}
function impOf(f){return(S.contracts||[]).filter(c=>c.kind==='imp'&&c.by===f);}
function impEval(f,x,g){const d=dip(f,x),X=S.fac[x];if(!alive(x)||x==='horde')return{ok:false,why:'Kein Reich'};if(d.st==='war')return{ok:false,why:'Krieg'};if(d.emb2&&d.emb2.by===x)return{ok:false,why:'Embargo gegen dich'};
  if(!inContact(f,x))return{ok:false,why:'Kein Kontakt'};const rel=relation(x,f);if(rel<-20)return{ok:false,why:`Beziehung zu schlecht (${fmtNum(rel)})`};
  const E=X.eco,sx=X.store||{},sur=E?(E.prod[g]||0)-(E.use[g]||0):0;if(sur<0.2&&(sx[g]||0)<4)return{ok:false,why:'Hat keinen Überschuss'};
  if(!routePath(f,x))return{ok:false,why:'Kein Weg zwischen den Hauptstädten'};if(impOf(f).some(c=>c.from===x&&c.g===g))return{ok:false,why:'Liefert schon'};return{ok:true,sur,stock:sx[g]||0};}
function procSuppliers(f,g){return rivals(f).filter(x=>x!=='horde'&&S.fac[x]&&S.fac[x].eco&&knows(x)&&inContact(f,x)).map(x=>{const E=S.fac[x].eco,sx=S.fac[x].store||{},sur=(E.prod[g]||0)-(E.use[g]||0);return{x,sur,stock:sx[g]||0,ev:impEval(f,x,g)};})
  .filter(o=>o.sur>=0.2||o.stock>=4).sort((a,b)=>(b.ev.ok-a.ev.ok)||(impPrice(f,a.x,g)-impPrice(f,b.x,g))||(b.sur-a.sur));}
function startImp(f,x,g,amt){const e=impEval(f,x,g);if(!e.ok)return false;S.contracts=S.contracts||[];S.contracts.push({id:(S.nextId++),kind:'imp',by:f,from:x,g,amt,pr:impPrice(f,x,g),st:'active',since:S.turn,got:0,paid:0,miss:0});
  if(f===S.player)addLog(`Liefervertrag: ${FACTIONS[x].name} liefert ${fq1(amt)} ${GOODS[g].n} je Runde.`,true,'good');return true;}
function stopImp(id){const i=(S.contracts||[]).findIndex(c=>c.id===id&&c.kind==='imp');if(i>=0)S.contracts.splice(i,1);}
// Jede Runde: Lieferung über den Handelsweg, Bezahlung, kleine Beziehungspflege; ohne Ware drei Runden lang endet der Vertrag
function impRound(){if(!S.contracts)return;for(const c of S.contracts.slice()){if(c.kind!=='imp')continue;const f=c.by,x=c.from;
    if(!alive(f)||!alive(x)||atWar(f,x)){S.contracts.splice(S.contracts.indexOf(c),1);if(alive(f))addLog(`Liefervertrag mit ${FACTIONS[x].name} endet.`,true,'bad',f);continue;}
    const d=dip(f,x),X=S.fac[x],F=S.fac[f],sx=X.store||(X.store={}),st=F.store||(F.store={}),R=routeInfo(f,x),free=Math.max(0,(d.trade?R.cap:R.cap*0.5)-(d.used||0));
    let k=Math.round(Math.min(c.amt,Math.max(0,(sx[c.g]||0)-1),free,Math.max(0,F.gold)/Math.max(0.1,c.pr))*10)/10;
    if(k>=0.1){const pay=Math.round(k*c.pr);sx[c.g]-=k;st[c.g]=Math.round(((st[c.g]||0)+k)*10)/10;F.gold-=pay;X.gold+=pay;d.used=(d.used||0)+k;c.got=Math.round((c.got+k)*10)/10;c.paid+=pay;c.last=k;c.miss=0;if((S.turn-c.since)%4===3)relAdd(x,f,1,'Liefervertrag');}
    else{c.last=0;c.miss=(c.miss||0)+1;if(c.miss>=3){S.contracts.splice(S.contracts.indexOf(c),1);addLog(`${FACTIONS[x].name} kann seit drei Runden kein ${GOODS[c.g].n} liefern. Der Liefervertrag endet.`,true,'info',f);}}}}
function procureHtml(g){const f=S.player,F=S.fac[f],G=GOODS[g],st=F.store||{},E=F.eco||{prod:{},use:{}},nd=empireNeeds(f).find(n=>n.g===g),cur=impOf(f).filter(c=>c.g===g);
  let h=`<h2>${G.i} Ware besorgen: ${esc(G.n)}</h2><p class="sub">Lager ${fq1(st[g]||0)} · Erzeugung ${fq1(E.prod[g]||0)} · Verbrauch ${fq1(E.use[g]||0)} je Runde${nd?` · <b class="badc">fehlt ${fq1(nd.miss)} je Runde</b> (${esc(nd.why.join(', '))})`:''}</p>`;
  if(cur.length)h+=`<h3>Laufende Lieferverträge</h3><div class="trcards">${cur.map(c=>`<div class="trc"><span class="crest" style="${cst(c.from)}"></span><div class="trcb"><b>${esc(FACTIONS[c.from].name)}: ${fq1(c.amt)} je Runde</b><small>${fq1(c.pr)} Gold je Stück · bisher ${fq1(c.got)} geliefert, ${c.paid} Gold bezahlt${c.last===0?' · <b class="badc">diese Runde nichts geliefert</b>':''}</small></div><div class="rbtns"><button class="btn" data-impstop="${c.id}">Kündigen</button></div></div>`).join('')}</div>`;
  const L=procSuppliers(f,g);
  // Ware besorgen: bester Weg zuerst, die anderen als Alternative
  {const ok=L.filter(o=>o.ev.ok).sort((a,b)=>impPrice(f,a.x,g)-impPrice(f,b.x,g)),best=ok[0],nk0=needKeys(g).filter(k=>BUILDINGS[k]&&!(BUILDINGS[k].ep>ep()));
   let noTr=null;try{noTr=ok.find(o=>!dip(f,o.x).trade&&tradeCount(f)<tradeSlots(f)&&tradeEval(o.x,f).ok);}catch(e){}
   const W=[];if(best)W.push(`<b>Liefervertrag mit ${esc(FACTIONS[best.x].name)}</b> · ${fq1(impPrice(f,best.x,g))} Gold je Stück, sofort wirksam (Liste unten)`);
   if(noTr)W.push(`<b>Erst Handelsabkommen mit ${esc(FACTIONS[noTr.x].name)}</b> · danach 10 % billiger und doppelte Liefermenge <button class="btn" data-procdip="${noTr.x}">Zur Diplomatie</button>`);
   if(nk0.length)W.push(`<b>Selbst herstellen</b> · ${nk0.slice(0,2).map(k=>esc(bName(k))).join(' oder ')} bauen, dauert länger, kostet danach nichts <button class="btn" data-gsrc2="${g}">Wo?</button>`);
   if(W.length)h+=`<div class="procrec"><h3>Ware besorgen</h3><p class="note" style="margin:0 0 4px">Empfohlen:</p><div class="pr1">${W[0]}</div>${W.length>1?`<p class="note" style="margin:6px 0 2px">Alternativen:</p>${W.slice(1).map(x=>`<div class="pr2">${x}</div>`).join('')}`:''}</div>`;}
  h+=`<h3>Lieferanten</h3>`+(L.length?`<div class="procl">${L.slice(0,8).map(o=>{const x=o.x,d=dip(f,x),R=routeInfo(f,x),pr=impPrice(f,x,g),rel=relation(x,f),mx=Math.max(0.5,Math.min(2,Math.floor(Math.max(o.sur,o.stock/6)*2)/2));
      const amts=[...new Set([Math.min(1,mx),mx])].filter(a=>a>=0.5);
      return`<div class="procr${o.ev.ok?'':' dis'}"><span class="crest" style="${cst(x)}"></span><div class="procb"><b>${esc(FACTIONS[x].name)}</b><div class="procc"><span>Überschuss ${fq1(Math.max(0,o.sur))}/R · Lager ${fq1(o.stock)}</span><span>${R.p?`${R.sea?'⚓ Seeweg':'🛤 Landweg'} · ${R.L} Etappen`:'kein Weg'}</span><span>Preis ${fq1(pr)} je Stück</span><span class="${rel>=10?'okc':rel<0?'badc':''}">Beziehung ${fmtNum(rel)}</span><span>${d.trade?'Handelspartner':'Kontakt'}</span></div>${o.ev.ok?'':`<small class="muted">${esc(o.ev.why)}</small>`}</div>
        <div class="procbtn">${o.ev.ok?amts.map((a,i)=>`<button class="btn${i===amts.length-1?' primary':''}" data-impgo="${x}|${a}">${fq1(a)} je Runde · ${Math.round(a*pr)} Gold/R</button>`).join(''):''}</div></div>`;}).join('')}</div>`
    :`<p class="note">Kein Reich, mit dem du Kontakt hast, hat davon einen Überschuss.</p>`);
  h+=`<p class="note">Ein Liefervertrag läuft, bis du ihn kündigst. Geliefert wird jede Runde über den Weg zwischen den Hauptstädten, so viel er trägt. Mit Handelsabkommen ist die Ware 10 % billiger und der Weg trägt doppelt so viel. Wer drei Runden nichts liefern kann, beendet den Vertrag.</p>`;
  const nk=needKeys(g).filter(k=>BUILDINGS[k]&&!(BUILDINGS[k].ep>ep()));
  h+=`<div class="row" style="margin-top:8px"><button class="btn" data-gsrc2="${g}">Selbst herstellen: woher?</button>${nk.length?`<small class="muted" style="align-self:center">${nk.slice(0,2).map(k=>esc(bName(k))).join(' oder ')}</small>`:''}</div>`;return h;}
function openProcure(g,back){if(hofNeu()&&GOODS[g]){szWare(g);return;}showModal(procureHtml(g),[{label:'Zur Wirtschaft',fn:()=>openEconomy()},{label:'Schließen',cls:'primary'}]);const d=$('#dialog');d.classList.add('wide');
  d.querySelectorAll('[data-impgo]').forEach(b=>b.onclick=()=>{const[x,a]=b.dataset.impgo.split('|');if(startImp(S.player,x,g,+a)){AUDIO.sfx('coin');toast(`Liefervertrag mit ${FACTIONS[x].name}`);try{ratDone('procure',g);}catch(e){}renderTop();}openProcure(g);});
  d.querySelectorAll('[data-impstop]').forEach(b=>b.onclick=()=>{stopImp(+b.dataset.impstop);AUDIO.sfx('click');openProcure(g);});
  d.querySelectorAll('[data-gsrc2]').forEach(b=>b.onclick=()=>openGoodSrc(b.dataset.gsrc2));d.querySelectorAll('[data-procdip]').forEach(b=>b.onclick=()=>openDiplomacy(b.dataset.procdip));}
// Wirtschaft → Handel: was kommt herein, was geht hinaus
function flowHtml(f){const F=S.fac[f],I=impOf(f),out=contractsOf(f).filter(c=>c.st==='active'),auto=F.imp?Object.keys(F.imp):[],E=F.eco||{};
  const inL=I.map(c=>`<li>${gIcon(c.g,'gis')} <b>${fq1(c.amt)} ${esc(GOODS[c.g].n)}</b> je Runde von ${esc(FACTIONS[c.from].name)} · ${fq1(c.pr)} Gold je Stück${c.last===0?' · <span class="badc">stockt</span>':''} <button class="gsrc" data-proc="${c.g}">Vertrag</button></li>`)
    .concat(auto.map(g=>`<li>${gIcon(g,'gis')} ${fq1(F.imp[g].amt)} ${esc(GOODS[g].n)} automatisch von ${F.imp[g].from.map(x=>esc(FACTIONS[x].name)).join(', ')}</li>`));
  const outL=out.map(c=>`<li>${gIcon(c.g,'gis')} <b>${esc(GOODS[c.g].n)}</b> an ${esc(FACTIONS[c.from].name)} · ${fq1(c.done)}/${fq1(c.amt)} · Lohn ${c.pay} Gold</li>`);
  if(E.sale)outL.push(`<li>Überschuss am Markt verkauft: +${E.sale} Gold je Runde</li>`);
  return`<h3>Warenfluss</h3><div class="flowc"><div><h4>⬇ Kommt herein</h4>${inL.length?`<ul class="hints">${inL.join('')}</ul>`:`<p class="note">Nichts. Fehlt dir eine Ware, ${hofNeu()?'tippe sie in der Schatzkammer an':'hilft „Beschaffen“ in der Übersicht'}.</p>`}</div><div><h4>⬆ Geht hinaus</h4>${outL.length?`<ul class="hints">${outL.join('')}</ul>`:'<p class="note">Nichts.</p>'}</div></div>`;}
function needsHtml(f){const L=empireNeeds(f).slice(0,5);if(!L.length)return'';
  return`<h3>Was dem Reich fehlt</h3><div class="needl">${L.map(n=>{const imp=impOf(f).some(c=>c.g===n.g),run=claimRun(f)[n.g];return`<div class="needr">${gIcon(n.g,'gis')}<div><b>${esc(GOODS[n.g].n)}</b> <span class="badc">−${fq1(n.miss)} je Runde</span><small>${esc(n.why.join(', '))}${run?` · ${run} ${run===1?'Betrieb':'Betriebe'} im Bau`:''}${imp?' · Liefervertrag läuft':''}</small></div><button class="btn" data-proc="${n.g}">Beschaffen</button></div>`;}).join('')}</div>`;}
// Betriebe im Bau je Ware (Koordination der Statthalter)
function claimRun(f){const o={};for(const pi of provsOf(f)){const P=S.prov[pi];for(const B of[P.build,P.build2])if(B&&!B.mod&&BUILDINGS[B.k]){const g=BUILDINGS[B.k].g||(B.k==='farm'?'getreide':null);if(g)o[g]=(o[g]||0)+1;}}return o;}

// ---------- Statthalter-Team ----------
const GOV_POT={spar:{n:'Sparsam',p:0.15},norm:{n:'Normal',p:0.3},gross:{n:'Großzügig',p:0.5}};
function regOwn(f,reg){return REG[reg]?REG[reg].provs.filter(pi=>S.prov[pi].owner===f&&isAct(pi)):[];}
function regTax(f,reg){return regOwn(f,reg).reduce((s,pi)=>s+provIncome(pi),0);}
function govMigrate(G){if(G.loy==null){const r=Math.random();G.loy=G.fam?80:58+Math.round(r*14);G.amb=G.fam?20:Math.round(15+Math.random()*55)+(G.t==='gierig'?15:0);G.xp=G.xp||0;G.pot=G.pot||0;G.bud=G.bud||'norm';}
  if(!G.rep)G.rep={t0:S.turn,b:[],gold:0,lv:0,fest:0,gar:0,ord0:null};if(G.auto===false&&G.dir!=='hold')G.dir='hold';if(!GOV_DIR[G.dir])G.dir='grow';return G;}
// Zuweisung je Runde: Anteil der Regionssteuern plus Grundbetrag je Provinz (kleine Regionen bauen sonst kaum)
function govPotIn(f,reg,G,own){const p=(GOV_POT[G.bud]||GOV_POT.norm).p,n=(own||regOwn(f,reg)).length;return Math.max(0,regTax(f,reg))*p+n*2*EPOCH_COST[ep()]*p/0.3;}
// Reichskasse gut gefüllt (mindestens 5-fache Baukosten über der Rücklage): Statthalter darf die Hälfte vorstrecken lassen
function govRich(F,c,reserve){return F.gold-reserve>=5*c;}
function govPotCap(f,reg,G){return Math.round(Math.max(regTax(f,reg)*(GOV_POT[G.bud]||GOV_POT.norm).p*6,250*EPOCH_COST[ep()]));}
// Steuerwirkung des Statthalters (gierig, Korruption bei geringer Treue, Auftrag Steuern)
function govTaxMul(pi){const P=S.prov[pi];if(!P||P.owner==='frei'||P.owner==='horde')return 1;const G=govOf(P.owner,PROV_DEF[pi].reg);if(!G)return 1;let m=1;if(G.t==='gierig')m*=0.9;if(G.loy!=null&&G.loy<40&&P.owner===S.player)m*=1-(0.05+0.1*(40-G.loy)/40);if(G.dir==='tax')m*=1.1;return m;}
function govLoyTxt(v){return v>=70?'treu ergeben':v>=45?'loyal':v>=30?'unzufrieden':v>=20?'untreu':'auf Abfall bedacht';}
// v197: Treue-Ziel und Gründe sichtbar
function loyWhy(v,L){if(!L||!L.length)return'';const t=Math.round(clamp(L.reduce((s,x)=>s+x[1],0),0,100)),d=t-v,ar=d>=2?'▲':d<=-2?'▼':'■';
  return`<small class="lywhy"><b class="${d>=2?'okc':d<=-2?'badc':''}">${ar} Ziel ${t}</b> · ${L.map(([n,x])=>`${esc(n)} ${x>0?'+':'−'}${Math.abs(x)}`).join(' · ')}</small>`;}
function govBar(v,col){return`<span class="pbar gbar"><i style="width:${Math.round(clamp(v,0,100))}%;background:${col||(v>=45?'var(--good)':v>=30?'#d9b04a':'var(--danger)')}"></i></span>`;}
function govGiftCost(G){return Math.round(45*(G.s||1)*EPOCH_COST[ep()]);}
function govPromoCost(G){return Math.round(70*((G.s||1)+1)*EPOCH_COST[ep()]);}
function govAct(f,reg,a){const G=govOf(f,reg),F=S.fac[f];if(!G)return false;govMigrate(G);
  if(a==='gift'){const c=govGiftCost(G);if(F.gold<c||(G.giftT||-99)+6>S.turn)return false;F.gold-=c;G.loy=Math.min(100,G.loy+20);G.giftT=S.turn;return true;}
  if(a==='honor'){if((G.honT||-99)+12>S.turn)return false;G.honT=S.turn;G.hon=S.turn+10;G.loy=Math.min(100,G.loy+12);G.amb=Math.max(0,(G.amb||0)-10);return true;}
  if(a==='promo'){const c=govPromoCost(G);if(F.gold<c||G.s>=3)return false;F.gold-=c;G.s++;G.loy=Math.min(100,G.loy+10);G.amb=Math.min(100,(G.amb||0)+5);return true;}
  if(a==='off'){delete govsOf(f)[reg];for(const pi of regOwn(f,reg))S.prov[pi].unrest=Math.min(6,(S.prov[pi].unrest||0)+1);for(const r in govsOf(f)){const H=govsOf(f)[r];if(H.loy!=null)H.loy=Math.max(0,H.loy-3);}return true;}
  return false;}
// Erfahrung, Treue, Abfall (Treue und Abfall nur für den Spieler, nie vor Runde 30, abschaltbar)
// v197: Treue-Ziel des Statthalters mit Gründen; Erfolge (Bauten, Aufstiege der letzten 12 Runden) heben es
function govTgtParts(f,G,own,dist){const F=S.fac[f],L=[['Grundhaltung',58]],ad=(n,v)=>{v=Math.round(v);if(v)L.push([n,v]);};
  if(G.fam)ad('Familie',20);if((G.hon||0)>=S.turn)ad('Ehrung',12);ad('Erfolge',Math.min(12,3*okRecent(G)));if(F.gold<0)ad('Leere Kasse',-15);
  ad(own.length>2||dist>1.5?'Ehrgeiz, große ferne Provinz':'Ehrgeiz',-Math.min(35,(G.amb||0)/100*own.length*2.2*(1+dist/2)));try{if(polOn(f)&&polOf(f).adel<30)ad('Adel unzufrieden',-10);}catch(e){}return L;}
function govPerson(f,reg,G,own,me){if(!isHumanP(f))return;G.xp=(G.xp||0)+1;const lv=1+[30,80,150].filter(x=>x<=G.xp).length;if(lv>(G.lvx||1)){G.lvx=lv;if(G.s<3){G.s++;G.rep.note=(G.rep.note||[]).concat(`steigt auf Stufe ${G.s}`);}}
  if(!me)return;const F=S.fac[f],cap=capitalOf(f),c0=own[0];let dist=1;try{if(cap!=null)dist=Math.min(4,Math.hypot(PROV_DEF[c0].lon-PROV_DEF[cap].lon,PROV_DEF[c0].lat-PROV_DEF[cap].lat)/8);}catch(e){}
  G.tgtL=govTgtParts(f,G,own,dist);let tgt=G.tgtL.reduce((s,x)=>s+x[1],0);
  G.loy=Math.round(clamp(G.loy+(tgt-G.loy)*0.1,0,100)*10)/10;
  const can=hofOpt().abfall&&S.turn>=30&&!S.mp&&(S.diff==null||S.diff>=1)&&own.length>=3&&!G.fam;
  if(G.warn!=null){const army=S.armies.some(a=>a.f===f&&own.includes(a.p)&&a.units.length);
    if(!can||G.loy>=25||army){G.warn=null;G.wcd=S.turn+10;addLog(army&&G.loy<25?`Deine Truppen in ${REG[reg].name} halten ${G.n} in Schach. Kein Abfall.`:`${G.n} (${REG[reg].name}) bleibt dir treu.`,true,'good');return;}
    if(S.turn>=G.warn){G.warn=null;G.wcd=S.turn+12;if(Math.random()<0.3*epF('gov')){const nm=REG[reg].name;delete govsOf(f)[reg];let pk2=false;try{pk2=pk2GovRevolt(f,reg,G,own,cap);}catch(e){console.warn('Statthalter-Abfall',e);}if(!pk2){for(const pi of own)if(pi!==cap)weltLoose(f,pi);addLog(`Statthalter ${G.n} sagt sich los: ${nm} ist nicht mehr Teil deines Reichs.`,true,'bad');}try{chronAdd('lost',`${nm}: Statthalter ${G.n} fällt ab`);}catch(e){}}
      else{G.loy=Math.min(100,G.loy+6);addLog(`${G.n} (${REG[reg].name}) zögert und bleibt vorerst. Die Treue ist aber gering.`,true,'info');}}return;}
  if(can&&G.loy<20+epA('govT')&&(G.amb||0)>60&&!(G.wcd>S.turn)&&peReif(G)){G.warn=S.turn+2;addLog(`Abfall droht: Statthalter ${G.n} (${REG[reg].name}) sammelt Anhänger. In 2 Runden sagt er sich vielleicht los. Geschenk, Ehrung, Beförderung, Abberufen oder ein Heer in der Provinz helfen.`,true,'bad');}}
function govRound(f){const F=S.fac[f],GS=govsOf(f),me=f===S.player&&!S.mp,human=isHumanP(f),NE=human?empireNeeds(f):[],CL=claimRun(f);
  for(const reg in GS){const G=govMigrate(GS[reg]);if(!human)G.rep={t0:0,b:[],gold:0,lv:0,fest:0,gar:0,ord0:0};
    if((G.ret||[]).length<2&&S.turn-(G.since||0)>=6&&Math.random()<0.04){const c=Object.keys(GOV_RET).filter(k=>!(G.ret||[]).includes(k)),k=c[Math.floor(Math.random()*c.length)];G.ret=(G.ret||[]).concat(k);if(f===S.player)G.rep.note=(G.rep.note||[]).concat(`holt sich einen ${GOV_RET[k].n}`);}
    const own=REG[reg].provs.filter(pi=>S.prov[pi].owner===f&&isAct(pi));if(!own.length)continue;
    if(G.rep.ord0==null)G.rep.ord0=own.reduce((s,pi)=>s+provOrder(pi),0)/own.length;
    govPerson(f,reg,G,own,me);if(!GS[reg])continue;
    const D=GOV_DIR[G.dir]||GOV_DIR.grow;
    // Regionskasse (nur Spieler): Anteil der Regionssteuern, höchstens 6 Runden, friert bei leerem Schatz ein
    const usePot=human;if(usePot&&F.gold>0){G.pot=Math.min(govPotCap(f,reg,G),(G.pot||0)+govPotIn(f,reg,G,own));}
    const reserve=(usePot?60:150)*EPOCH_COST[ep()],afford=c=>usePot?((G.pot>=c||(G.pot>=c*0.5&&govRich(F,c,reserve)))&&F.gold-c>=reserve):(F.gold-c>reserve&&c<=F.gold*0.4),spend=c=>{if(usePot){G.pot=Math.max(0,G.pot-c);G.rep.gold+=c;}};
    if(D.nob)continue;
    // Ordnung: Feste bei Unruhe · Verteidigung: bedrohte Garnisonen verstärken
    if(G.dir==='ord')for(const pi of own){const P=S.prov[pi];if(provOrder(pi)<0&&!festOn(P)&&!(P.festCd>S.turn)){const c=festCost(pi);if(afford(c)&&holdFest(pi)){spend(c);G.rep.fest++;}}}
    if(G.dir==='mil')for(const pi of own){const P=S.prov[pi],mx=Math.round(garMax(pi)*1.25);if(P.levy&&P.gar<mx){const c=Math.round(20*EPOCH_COST[ep()]);if(afford(c)){F.gold-=c;spend(c);P.gar=Math.min(mx,P.gar+2);G.rep.gar++;}}}
    if(me&&landAn())continue;// v287: gebaut wird nur auf Auftrag des Spielers (Landesausbau)
    let done=false;
    for(const pi of own){const P=S.prov[pi];if(P.build||P.up)continue;
      if((P.gr||0)>=100&&D.b!==false&&canLvlUp(f,pi).ok&&afford(lvlUpCost(f,pi).total)){const c=lvlUpCost(f,pi).total;if(startLvlUp(f,pi)){spend(c);done=true;G.rep.lv++;G.xp+=5;okMark(G),G.rep.b.push(`Aufstieg ${PROV_DEF[pi].city||PROV_DEF[pi].name}`);break;}}
      const ok=Object.keys(BNAMES).find(k=>bOld(P,k));if(ok&&afford(modernCost(f,pi,ok))){const c=modernCost(f,pi,ok);startModernize(f,pi,ok);spend(c);done=true;okMark(G),G.rep.b.push(`Umbau ${bName(ok)}`);break;}}
    if(done)continue;
    // Statthalter des Spielers arbeiten mit Stadtrollen: erst laufende Rollen ausbauen, dann Städten ohne Aufgabe eine geben
    if(me)try{const vor={eco:['handel','werk'],mil:['festung','heer'],ord:['kultur'],grow:['korn','handel']}[G.dir]||[];let b=null,bv=-1;for(const pi of own){if(bBusy(pi)||S.prov[pi].build||S.prov[pi].up)continue;const ro=rolleVon(pi),E=rolleEignung(pi);for(const q in ROLLEN){if(ro&&q!==ro)continue;const c=rolleSchritt(pi,q);if(!c.ok||c.weg.length&&!ro||!afford(c.gold))continue;const v=E[q][0]+(vor.includes(q)?16:0)+(ro?20:0)-c.st*3;if(v>bv){bv=v;b=[pi,q,c];}}}
      if(b){const[pi,q,c]=b;if(rolleStart(f,pi,q)){spend(c.gold);G.xp+=5;okMark(G);G.rep.b.push(`${rolleName(q)} ${RST_N[c.st]} (${PROV_DEF[pi].name})`);continue;}}}catch(e){console.warn('Rolle Statthalter',e);}
    for(let nb=0;nb<(ep()>=3?2:1);nb++){
    let best=null,bs=-1;const fr=frontierOf(f);
    for(const pi of own){const P=S.prov[pi];if(bBusy(pi)||P.up||(P.q&&P.q.length))continue;
      for(const key of [...BKEYS,...EKEYS]){const c=canBuild(f,pi,key);if(!c.ok||!afford(c.cost))continue;
        let sc=buildScore(f,pi,key,fr)+(D.k.includes(key)?1.6:0)+(G.t==='fromm'&&(key==='temple'||key==='kloster')?1:0)+(key==='strasse'?(P.b.strasse>0?1.0:1.8):0);// Straßenbau: wichtig, aber nicht vor Bedarf und Schwerpunkt

        if(NE.length){const g=BUILDINGS[key].g||(key==='farm'?'getreide':null),n=g&&NE.find(x=>x.g===g);if(n&&!(P.b[key]>0)){const left=n.miss-2*(CL[g]||0);if(left>0)sc+=Math.min(2.5,0.4+n.prio/6)*(G.dir==='eco'?2:1);}}
        if(sc>bs){bs=sc;best=[pi,key];}}}
    if(best&&bs>1){const[pi,key]=best;const lv=S.prov[pi].b[key]||0;if(startBuild(f,pi,key)){const B=bRun(S.prov[pi],key);if(G.t==='bauherr'&&B){const back=Math.round(B.cost*0.15);F.gold+=back;B.cost-=back;}spend(B?B.cost:0);G.xp+=3;const g=BUILDINGS[key].g;if(g)CL[g]=(CL[g]||0)+1;okMark(G),G.rep.b.push(`${bName(key)}${lv?' '+roman(lv+1):''} (${PROV_DEF[pi].name})`);}}else break;}}
  if(f===S.player&&!S.mp){const n=hofOpt().rep||5;if(S.turn%n===0)govReport(f);}}
// Bericht aller Statthalter, alle 5 Runden eine Zeile je Region
function govReport(f){const GS=govsOf(f),L=[];for(const reg in GS){const G=govMigrate(GS[reg]),own=regOwn(f,reg);if(!own.length)continue;const o1=own.reduce((s,pi)=>s+provOrder(pi),0)/own.length;
    let worry='';{const bad=own.filter(pi=>provOrder(pi)<0.5).sort((a,b)=>provOrder(a)-provOrder(b))[0];if(bad!=null)worry=`Unruhe in ${PROV_DEF[bad].name}`;else{const lo=own.filter(pi=>S.prov[pi].sup&&S.prov[pi].sup.s<0.6)[0];if(lo!=null){const by=S.prov[lo].sup.by||{},k=Object.keys(by).filter(k=>k!=='food').sort((a,b)=>by[a]-by[b])[0],N=k&&LVL_ALL.find(x=>x.id===k);worry=`${PROV_DEF[lo].city||PROV_DEF[lo].name} braucht ${N?N.n:'Nahrung'}`;}}}
    if(G.warn!=null)worry='Abfall droht!';
    L.push({reg,n:G.n,s:G.s,dir:G.dir,loy:Math.round(G.loy),pot:Math.round(G.pot||0),b:G.rep.b.slice(0,6),nb:G.rep.b.length,gold:Math.round(G.rep.gold),fest:G.rep.fest,gar:G.rep.gar,note:(G.rep.note||[]).slice(0,2),o0:G.rep.ord0,o1,worry});
    G.rep={t0:S.turn,b:[],gold:0,lv:0,fest:0,gar:0,ord0:o1};}
  if(!L.length)return;S.govRep={t:S.turn,L};try{const ab=L.some(x=>x.worry==='Abfall droht!'),un=L.some(x=>/^Unruhe/.test(x.worry)),mg=L.some(x=>/ braucht /.test(x.worry)),ka=L.some(x=>!x.nb&&x.pot<20);setTimeout(()=>ab?RATV.say('rat_gov_warnung_abfall',{cd:6}):RATV.say(un?'rat_gov_bericht_sorge':mg?'rat_gov_bericht_mangel':ka?'rat_gov_bericht_kasse':'rat_gov_bericht_gut',{lvl:'alle',cd:5}),2600);}catch(e){}addLog(`Berichte der Statthalter: ${L.length} ${L.length===1?'Provinz':'Provinzen'}, ${L.reduce((s,x)=>s+x.nb,0)} Bauprojekte seit dem letzten Bericht.`,true,'info');}
function govRepLine(x){const D=GOV_DIR[x.dir]||GOV_DIR.grow;return`<div class="grep"><div><b>${esc(REG[x.reg]?REG[x.reg].name:x.reg)}</b> · ${esc(x.n)} (Stufe ${x.s}, ${esc(D.n)}, ${peTw(`Treue ${x.loy}`,peWorte(x.loy))})<small>${x.nb?`${x.nb} ${x.nb===1?'Bau':'Bauten'}: ${esc(x.b.join(', '))}${x.nb>x.b.length?' …':''}`:'keine Bauten'}${x.gold?` · ${x.gold} Gold aus der Provinzkasse`:''}${x.fest?` · ${x.fest} ${x.fest===1?'Fest':'Feste'}`:''}${x.gar?` · Garnison ${x.gar}× verstärkt`:''} · Ordnung ${x.o0!=null?fmtNum(Math.round(x.o0*10)/10)+' → ':''}${fmtNum(Math.round(x.o1*10)/10)}${x.note.length?' · '+esc(x.note.join(', ')):''}${x.worry?` · <span class="badc">Sorge: ${esc(x.worry)}</span>`:''}</small></div><button class="btn" data-hrreg="${x.reg}">Provinz</button></div>`;}
function govRepSec(){const R=S&&S.govRep;if(!R||S.turn-R.t>1||S.mp)return'';return`<h3 style="margin-top:4px">Berichte der Statthalter</h3><div class="greps">${R.L.map(govRepLine).join('')}</div>`;}
function govRepBind(reopen){document.querySelectorAll('#dialog [data-hrreg]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const r=b.dataset.hrreg;closeModal();openRegion(r);if(reopen)try{showResume(reopen);}catch(e){}});}
// Statthalterkarte im Regionsfenster
function govHtml(reg){const f=S.player,G=govOf(f,reg),own=REG[reg].provs.filter(pi=>S.prov[pi].owner===f);if(!own.length)return'';
  if(G){govMigrate(G);const D=GOV_DIR[G.dir]||GOV_DIR.grow,xpN=[30,80,150].find(x=>x>G.xp),gc=govGiftCost(G),pc=govPromoCost(G),gold=S.fac[f].gold;
    return`<h3>Statthalter</h3><div class="govcard big">${(()=>{const k=kopfUrl(f,G.n+(G.kz||''),G.face,clamp(G.e==null?ep():G.e,0,4));return`<i class="gkopf" style="background-image:url('${k.u}')"></i>`;})()}<div style="flex:1"><b>${esc(G.n)}${G.fam?' <em class="newu">Familie</em>':''}</b>${peZeile(G)}<small>Stufe ${G.s} · ${GOV_TR[G.t].n}: ${GOV_TR[G.t].d} · Ordnung in der Provinz ${fmtNum(govOrd(own[0]))} · Gehalt ${Math.round(3*G.s*EPOCH_INC[ep()])} Gold/Runde${(G.ret||[]).length?' · Gefolge: '+G.ret.map(k=>GOV_RET[k].n+' ('+GOV_RET[k].d+')').join(', '):''}</small>
      <div class="gbars"><span>Treue</span>${govBar(G.loy)}<b class="num">${Math.round(G.loy)}</b><small>${govLoyTxt(G.loy)}${G.loy<40?' · zweigt '+Math.round((0.05+0.1*(40-G.loy)/40)*100)+' % der Steuern ab':''}</small>${loyWhy(G.loy,G.tgtL)}</div>
      <div class="gbars"><span>Erfahrung</span>${govBar(xpN?G.xp/xpN*100:100,'#7cc4e0')}<b class="num">${Math.round(G.xp)}</b><small>${xpN?`nächste Stufe bei ${xpN}`:'höchste Erfahrung'}</small></div></div></div>
    ${G.warn!=null?`<p class="dmsg">Abfall droht in ${Math.max(0,G.warn-S.turn)} ${G.warn-S.turn===1?'Runde':'Runden'}. Treue über 25 oder ein Heer in der Provinz verhindern ihn.</p>`:''}
    <div class="ghead">Auftrag</div><div class="seg wrap govdir">${Object.keys(GOV_DIR).map(k=>`<button data-govdir="${k}" class="${G.dir===k?'on':''}">${GOV_DIR[k].n}</button>`).join('')}</div>
    <p class="note" style="margin:4px 0">${esc(D.d)}.</p>
    <div class="ghead">Provinzkasse · ${Math.round(G.pot||0)} Gold (höchstens ${govPotCap(f,reg,G)}) · +${Math.round(govPotIn(f,reg,G))} je Runde</div><div class="seg govpot">${Object.keys(GOV_POT).map(k=>`<button data-govpot="${k}" class="${G.bud===k?'on':''}">${GOV_POT[k].n} · ${Math.round(GOV_POT[k].p*100)} %</button>`).join('')}</div>
    <p class="note" style="margin:4px 0 10px">${landAn()?'Anteil der Steuern für die Kasse. Sie bezahlt beim Landausbau mit.':'Anteil der Steuern, den er hier verbauen darf.'}</p>
    <div class="row wrap"><button class="btn" data-govact="gift"${gold>=gc&&!((G.giftT||-99)+6>S.turn)?'':' disabled'}>Geschenk · ${gc} · Treue +20</button><button class="btn" data-govact="honor"${(G.honT||-99)+12>S.turn?' disabled':''}>Ehrung · Treue +12</button><button class="btn" data-govact="promo"${gold>=pc&&G.s<3?'':' disabled'}>Befördern · ${pc}</button><button class="btn danger" data-govact="off">Abberufen</button></div>`;}
  const L=govCands(f,reg),da=new Set();for(const G of L){for(let k=0;k<14;k++){G.kz=k?'·'+k:'';if(!da.has(kopfUrl(f,G.n+G.kz,G.face,ep()).u))break;}da.add(kopfUrl(f,G.n+G.kz,G.face,ep()).u);}return`<h3>Wer soll hier regieren?</h3>
    <div class="gwahl">${L.map((G,i)=>{const c=govCost(G),ok=S.fac[f].gold>=c,k=kopfUrl(f,G.n+(G.kz||''),G.face,ep());return`<button data-govapp="${i}"${ok?'':' disabled'}><i class="${k.q?'q':''}" style="background-image:url('${k.u}')"></i><b>${esc(G.n)}</b><em>${'★'.repeat(G.s)}</em><strong>${GOV_TR[G.t].n}</strong><small>${GOV_TR[G.t].d}</small><u>${c} Gold</u></button>`;}).join('')}</div>`;}
function govBind(d,reg,back){const me=S.player;
  d.querySelectorAll('[data-govpot]').forEach(b=>b.onclick=()=>{const G=govOf(me,reg);if(G){G.bud=b.dataset.govpot;AUDIO.sfx('click');}back();});
  d.querySelectorAll('[data-govact]').forEach(b=>b.onclick=()=>{const a=b.dataset.govact,G=govOf(me,reg);if(!G)return;const go=()=>{if(govAct(me,reg,a)){AUDIO.sfx(a==='off'?'click':'coin');renderTop();refresh();}back();};
    if(a==='off')confirmAct('Statthalter abberufen?',`${G.n} verlässt ${REG[reg].name}. Unruhe in der Provinz +1, die anderen Statthalter verlieren etwas Treue.`,'Abberufen',go,back);else go();});}
// Hof → Statthalter: das ganze Team auf einen Blick
function govTeamHtml(f){const GS=govsOf(f),regs=Object.keys(GS).filter(r=>regOwn(f,r).length),O=hofOpt();
  const free=[...new Set(provsOf(f).map(pi=>PROV_DEF[pi].reg))].filter(r=>REG[r]&&!GS[r]);
  const gp=G=>{const n=[...String(G.n||'')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);return`<img class="hport${n%4>=2?' flip':''}" src="img/gp_e${clamp(G.e==null?ep():G.e,0,4)}_${n%2}.webp" alt="">`;};
  let h=`<header class="fban hban" style="background-image:url('${heroImg('ev_heerfolge',0,true)}')"><h3>Die Statthalter</h3><p class="fcnt"><b>${regs.length}</b> ${regs.length===1?'Provinz':'Provinzen'} vergeben${free.length?` · <b>${free.length}</b> frei`:''}</p></header>
  <p class="hnote">Sie halten Ordnung in ihrer Provinz, sammeln die Provinzkasse und berichten alle ${O.rep} Runden. Treue sinkt mit Ehrgeiz, großer Provinz und weitem Weg zur Hauptstadt.</p>`;
  h+=`<div class="gteam hgrid">${regs.map(r=>{const G=govMigrate(GS[r]),own=regOwn(f,r);return`<div class="hoff gvcard${G.warn!=null?' warn':''}"><div class="hseat">${gp(G)}<div><b class="hon">${esc(REG[r].name)}</b><span class="hwho">${esc(G.n)} <span class="hst">${'★'.repeat(clamp(G.s,0,3))}<i>${'★'.repeat(Math.max(0,3-G.s))}</i></span></span><small>${GOV_TR[G.t].n}${G.fam?' · aus deiner Familie':''} · ${own.length} ${own.length===1?'Provinz':'Provinzen'}${G.warn!=null?' · <b class="badc">droht abzufallen</b>':''}</small></div><button class="btn gtgo" data-gtreg="${r}">Provinz</button></div>
      <div class="gloy"><span>Treue</span>${govBar(G.loy)}<b>${Math.round(G.loy)}</b></div>
      <div class="gsel"><label><span>Auftrag</span><select data-gtdir="${r}">${Object.keys(GOV_DIR).map(k=>`<option value="${k}"${G.dir===k?' selected':''}>${GOV_DIR[k].n}</option>`).join('')}</select></label><label><span>Kasse <b>${Math.round(G.pot||0)}</b></span><select data-gtpot="${r}">${Object.keys(GOV_POT).map(k=>`<option value="${k}"${G.bud===k?' selected':''}>${GOV_POT[k].n} ${Math.round(GOV_POT[k].p*100)} %</option>`).join('')}</select></label></div>
      <small class="gbis">${G.rep.b.length?'Zuletzt gebaut: '+esc(G.rep.b.slice(-2).join(', ')):'Seit dem letzten Bericht noch nichts gebaut'}</small></div>`;}).join('')}
    ${free.map(r=>`<button type="button" class="hoff empty gfree" data-gtreg="${r}"><span class="hseat"><span class="hchair"><img src="img/ui_hof.webp" alt=""></span><span><b class="hon">${esc(REG[r].name)}</b><span class="hwho hfree">Der Stuhl ist frei</span><small>In der Provinz einen Statthalter ernennen</small></span></span></button>`).join('')}</div>`;
  if(!regs.length&&!free.length)h+='<p class="note">Noch keine Statthalter.</p>';
  const R=S.govRep;if(R)h+=`<div class="fsm"><h3>Letzter Bericht · Runde ${R.t}</h3></div><div class="greps">${R.L.map(govRepLine).join('')}</div>`;
  h+=`<details class="ebox"><summary>Regeln für Statthalter und Rat</summary><div class="gopts"><label class="sw"><span>Statthalter können abfallen (ab Runde 30, mit 2 Runden Vorwarnung)</span><input type="checkbox" id="gAbf"${O.abfall?' checked':''}></label>
    <div class="gtc"><span>Bericht alle</span><div class="seg">${[3,5,10].map(n=>`<button data-grep="${n}" class="${O.rep===n?'on':''}">${n} Runden</button>`).join('')}</div></div>
    <div class="gtc"><span>Rat</span><div class="seg">${RAT_MODES.map(([k,n])=>`<button data-ratm="${k}" class="${O.rat===k?'on':''}">${n}</button>`).join('')}</div></div></div></details>`;
  return h;}
function govTeamBind(d,f){d.querySelectorAll('[data-gtdir]').forEach(s=>s.onchange=()=>{const G=govOf(f,s.dataset.gtdir);if(G){G.dir=s.value;G.auto=G.dir!=='hold';AUDIO.sfx('click');}});
  d.querySelectorAll('[data-gtpot]').forEach(s=>s.onchange=()=>{const G=govOf(f,s.dataset.gtpot);if(G){G.bud=s.value;AUDIO.sfx('click');}openHof('gov');});
  d.querySelectorAll('[data-gtreg]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openRegion(b.dataset.gtreg);});d.querySelectorAll('[data-hrreg]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openRegion(b.dataset.hrreg);});
  const a=d.querySelector('#gAbf');if(a)a.onchange=e=>{hofOpt().abfall=e.target.checked;};
  d.querySelectorAll('[data-grep]').forEach(b=>b.onclick=()=>{hofOpt().rep=+b.dataset.grep;AUDIO.sfx('click');openHof('gov');});
  d.querySelectorAll('[data-ratm]').forEach(b=>b.onclick=()=>{hofOpt().rat=b.dataset.ratm;if(b.dataset.ratm==='aus'&&S.rat)S.rat.L=[];AUDIO.sfx('click');renderTodo();openHof('gov');});}

// ---------- Rat: Berater mit Person und begründeten Ein-Tipp-Vorschlägen ----------
const RAT_MODES=[['aus','Aus'],['dring','Nur Dringendes'],['norm','Normal']];
const RAT_O=['kanzler','marschall','diplomat','gelehrter','statthalter'];
const TR2={kuehn:{n:'Kühn',w:{mil:1.3}},vorsichtig:{n:'Vorsichtig',w:{def:1.3,dip:1.15}},fromm:{n:'Fromm',w:{fai:1.3}},kaufmann:{n:'Kaufmännisch',w:{eco:1.3}},traditionell:{n:'Traditionell',w:{doc:1.4}},neuerer:{n:'Neuerer',w:{res:1.3}}};
function minMigrate(m){if(!m)return m;if(m.loy==null){const r=Math.random;m.age=m.age||Math.round(28+r()*30);m.tr2=m.tr2||Object.keys(TR2)[Math.floor(r()*6)];m.loy=Math.round(50+r()*30);m.xp=m.xp||0;m.ok=m.ok||0;m.no=m.no||0;m.since=m.since!=null?m.since:S.turn;}return m;}
// Kulturleitlinien: gute, historisch passende Strategien je Kulturkreis (Gewicht, nie exklusiv)
function docGrp(f){const c=facCul(f),e=ep();if(c==='latein')return e<=1?'rom':'see';if(c==='griechisch')return'hellas';if(c==='punisch')return'punier';if(['germanisch','nordisch','slawisch','keltisch','britisch'].includes(c))return'nord';
  if(c==='steppe')return'steppe';if(['arabisch','persisch','berber','semitisch'].includes(c)||(c==='aegyptisch'&&e>=1))return'orient';if(c==='aegyptisch')return'nil';if(c==='habescha')return'habescha';if(c==='chinesisch'||c==='koreanisch')return'china';if(c==='japanisch')return'japan';if(c==='indisch')return'indien';
  if(c==='indigen'){try{const g=amGroup(f);return g==='anden'||g==='muisca'||g==='mapuche'?'anden':'meso';}catch(e){return'meso';}}return null;}
const DOCTRINE={
 rom:[{b:'strasse',t:'Wie die Via Appia: Eine Straße bindet {p} an das Reich und senkt den Transportverlust.',c:pi=>transLoss(S.prov[pi].owner,supplyNet(S.prov[pi].owner).dist[pi])<0.95},{b:'aquaedukt',t:'Ein Aquädukt lässt {p} wachsen, wie es Rom vorgemacht hat.'}],
 hellas:[{b:'port',t:'Die Hellenen leben vom Meer: Ein Hafen in {p} öffnet Handel und Kolonien.'},{b:'theater',t:'Ein Theater in {p} hebt Ordnung und Ansehen, ganz in griechischer Tradition.'}],
 punier:[{b:'port',t:'Karthago herrscht über das Meer: ein Hafen in {p}.'},{b:'kontor',t:'Ein Kontor in {p} bringt punische Händler und bessere Preise.'}],
 see:[{b:'kontor',t:'Wie Venedig und Genua: Ein Kontor in {p} macht den Handel zur Quelle des Reichtums.'},{b:'port',t:'Ein Hafen in {p} stärkt Flotte und Seehandel.'}],
 nord:[{b:'kloster',t:'Klöster wie Fulda und Corvey: In {p} bringt eines Ordnung, Wissen und Schreibstoff.'},{b:'walls',t:'Eine Burg an der Grenze: Mauern für {p}.',c:pi=>isBorderProv(pi)}],
 steppe:[{b:'stud',t:'Die Steppe lebt vom Pferd: Ein Gestüt in {p} versorgt die Reiterei.'},{b:'strasse',t:'Yam-Stationen: Eine Poststation in {p} hält das weite Reich zusammen.',c:pi=>transLoss(S.prov[pi].owner,supplyNet(S.prov[pi].owner).dist[pi])<0.95},{b:'karawanserei',t:'Eine Karawanserei in {p} bringt die Seidenstraße zu uns.'}],
 orient:[{b:'karawanserei',t:'Karawansereien tragen den Fernhandel: eine in {p}.'},{b:'weisheit',t:'Ein Haus der Weisheit in {p} zieht Gelehrte aus aller Welt an.'}],
 nil:[{b:'farm',t:'Der Nil ist das Herz des Landes: Ein Gutshof in {p} füllt die Kornspeicher.'},{b:'port',t:'Ein Hafen in {p} öffnet den Handel über das Meer.'}],
 habescha:[{b:'port',t:'Handel über das Rote Meer, wie einst Aksum: ein Hafen in {p}.'},{b:'kontor',t:'Ein Kontor in {p} lenkt den Handel mit Weihrauch und Elfenbein.'},{b:'stelen',t:'Stelen in {p} zeigen die Macht des Reichs.'}],
 china:[{b:'kornspeicher',t:'Immerwährende Kornspeicher: Einer in {p} schützt vor Hunger und Unruhe.'},{b:'library',t:'Beamtenprüfungen brauchen Gelehrte: eine Akademie in {p}.'}],
 japan:[{b:'walls',t:'Eine Burg sichert {p} gegen rivalisierende Fürsten.',c:pi=>isBorderProv(pi)},{b:'temple',t:'Ein Tempel in {p} stärkt die Ordnung.'}],
 indien:[{b:'garten',t:'Ein Garten in {p} hebt Ansehen und Steuern wie bei den großen Höfen Indiens.'},{b:'salpeterei',t:'Indischer Salpeter ist begehrt: Eine Siederei in {p} bringt Ware für Pulver und Handel.'}],
 meso:[{b:'farm',t:'Chinampas, schwimmende Gärten: Ein Gutshof in {p} ernährt die Stadt.'},{b:'temple',t:'Ein Tempel in {p} stärkt Glauben und Ordnung.'}],
 anden:[{b:'strasse',t:'Qhapaq Ñan: Der Königsweg verbindet {p} mit dem Reich.',c:pi=>transLoss(S.prov[pi].owner,supplyNet(S.prov[pi].owner).dist[pi])<0.95},{b:'kornspeicher',t:'Qollqa-Speicher in {p} sichern Vorräte für schlechte Jahre.'}]};
// Regeln: Lage prüfen → Vorschlag mit Begründung und Ein-Tipp-Aktion
function ratBestBuild(f,key,cond){let best=null,bs=-1e9;for(const pi of provsOf(f)){const P=S.prov[pi];if(cond&&!cond(pi))continue;if((P.b[key]||0)>0&&key!=='walls')continue;if(P.q&&P.q.includes(key))continue;const c=canBuild(f,pi,key);if(!(c.ok||/Gold|gebaut/.test(c.why||'')))continue;const sc=PROV_DEF[pi].tax+(c.ok?5:0)+(pi===capitalOf(f)?3:0);if(sc>bs){bs=sc;best={pi,c};}}return best;}
const RAT_RULES=[
 {id:'mangel',o:'kanzler',cat:'eco',cd:8,f:f=>{const L=empireNeeds(f).filter(n=>!impOf(f).some(c=>c.g===n.g)&&!(n.g==='pulver'||n.g==='geschuetz'));for(const n of L.slice(0,3)){const S2=procSuppliers(f,n.g).filter(o=>o.ev.ok);if(!S2.length)continue;const o=S2[0];
   return{k:'mangel_'+n.g,urg:Math.min(5,1.5+n.prio/4),txt:`Uns fehlt ${GOODS[n.g].n}: ${fq1(n.miss)} je Runde. ${mzSatz(o.x,'hat')} Überschuss und ${MZ_N.has(FACTIONS[o.x].name)?'liefern':'liefert'} für ${fq1(impPrice(f,o.x,n.g))} Gold je Stück.`,why:[`${GOODS[n.g].i} ${n.why[0]}`,`Lager ${fq1((S.fac[f].store||{})[n.g]||0)}`,`Aufpreis beim Bauen ohne Ware`],act:{k:'procure',g:n.g},vo:'waren_mangel'};}return null;}},
 {id:'sold',o:'kanzler',cat:'eco',cd:8,f:f=>{const F=S.fac[f],I=income(f);if(I.net>=0||I.upk<=0||I.upk<-I.net)return null;const n=Math.max(0,Math.floor(F.gold/Math.max(1,-I.net)));if(n>6)return null;
   let big=null,bu=0;for(const a of S.armies){if(a.f!==f||!a.units.length)continue;const u=a.units.reduce((t,x)=>t+uStat(f,x).upk,0);if(u>bu){bu=u;big=a;}}
   try{RATV.say('rat_kanzler_sold',{cd:12});}catch(e){}
   return{k:'sold',urg:n<=2?4.5:3.2,txt:`Der Sold frisst die Kasse: Die Heere kosten ${fmtNum(Math.round(I.upk))} Gold je Runde, die Bilanz liegt bei ${fmtNum(Math.round(I.net))}. ${n<=0?'Der Schatz ist leer – nächste Runde laufen Truppen davon.':`Der Schatz reicht noch etwa ${n} Runde${n===1?'':'n'}.`}${big?` Teuerstes Heer: ${big.name} (${Math.round(bu)} Sold).`:''} Einheiten entlassen oder Heere in die Heimat holen.`,why:[`Sold ${Math.round(I.upk)}`,`Bilanz ${Math.round(I.net)}`,`Schatz ${Math.round(F.gold)}`],act:big?{k:'goprov',pi:big.p}:{k:'open',w:'eco',tab:'fin'},vo:'kasse_knapp'};}},
 {id:'kasse',o:'kanzler',cat:'eco',cd:10,f:f=>{const F=S.fac[f],I=income(f);if(I.net>=0||F.gold>3*Math.abs(I.net)||F.taxRate==='high')return null;return{k:'kasse',urg:F.gold<Math.abs(I.net)*1.5?4:2.5,txt:`Die Kasse leert sich: ${fmtNum(Math.round(I.net))} Gold je Runde. Höhere Steuern für einige Runden würden helfen.`,why:[`Schatz ${Math.round(F.gold)}`,'Steuern hoch: +25 %, Ordnung −3'],act:{k:'tax',r:'high'},vo:'kasse_knapp'};}},
 {id:'route',o:'kanzler',cat:'eco',cd:12,f:f=>{for(const x of rivals(f)){const d=dip(f,x);if(!d.trade||d.st==='war'||(d.rlv||1)>=3)continue;const R=routeInfo(f,x);if(R.cap&&R.used/R.cap>=0.95){const c=routeCost(R.lv);return{k:'route_'+x,urg:2,txt:`Der Handelsweg nach ${FACTIONS[x].name} ist voll. Ein Ausbau trägt mehr Waren und bringt Gold.`,why:[`Auslastung ${fq1(R.used)}/${fq1(R.cap)}`,'+3 Gold je Runde und Stufe'],act:{k:'route',x},cost:c,vo:'route_voll'};}}return null;}},
 {id:'voll',o:'kanzler',cat:'eco',cd:15,f:f=>{const F=S.fac[f],I=income(f),c=capitalOf(f);if(c==null||I.net<=0||F.gold<1200*EPOCH_COST[ep()]||bBusy(c))return null;return{k:'voll',urg:1.4,txt:`Die Truhen sind voll. Gold, das ruht, arbeitet nicht: In ${PROV_DEF[c].city||PROV_DEF[c].name} ist Platz für ein neues Bauwerk.`,why:[`Schatz ${Math.round(F.gold)}`,`Bilanz +${Math.round(I.net)}`],act:{k:'open',w:'build',pi:c},vo:'kasse_voll'};}},
 {id:'grenze',o:'marschall',cat:'def',cd:8,f:f=>{for(const pi of frontierOf(f)){const P=S.prov[pi];if((P.b.walls||0)>=2||bBusy(pi))continue;const foe=S.armies.find(a=>a.f!==f&&a.f!=='frei'&&a.units.length&&ADJ[pi].has(a.p)&&atWar(f,a.f));if(!foe)continue;const c=canBuild(f,pi,'walls');if(!(c.ok||/Gold/.test(c.why||'')))continue;
   return{k:'grenze_'+pi,urg:3.5,txt:`Ein Heer von ${FACTIONS[foe.f].name} steht vor ${PROV_DEF[pi].name}. Mauern würden die Stadt halten.`,why:[`Garnison ${P.gar}`,`Mauern ${roman(P.b.walls||0)||'keine'}`],act:{k:'build',pi,key:'walls'},cost:c.cost||buildCost(f,'walls',P.b.walls||0),vo:'grenze_gefahr'};}return null;}},
 {id:'ruestung',o:'marschall',cat:'mil',cd:10,f:f=>{const st=S.fac[f].store||{};if(gunOn(f)){const gu=gunUnits(f);if((gu.m+gu.a>0||ep()>=3)&&(st.pulver||0)<2){const S2=procSuppliers(f,'pulver').filter(o=>o.ev.ok);if(S2.length)return{k:'pulver',urg:2.8,txt:`Pulver ist knapp. Ohne Pulver kosten Musketen und Geschütze beim Ausheben Aufpreis. ${FACTIONS[S2[0].x].name} könnte liefern.`,why:[`Pulver ${fq1(st.pulver||0)}`,`${gu.m+gu.a} Einheiten mit Feuerwaffen`],act:{k:'procure',g:'pulver'},vo:'ruestung_mangel'};
     const b=ratBestBuild(f,'pulvermuehle');if(b)return{k:'pulvermuehle',urg:2.4,txt:`Pulver ist knapp und niemand liefert. Eine Pulvermühle in ${PROV_DEF[b.pi].name} macht uns unabhängig.`,why:[`Pulver ${fq1(st.pulver||0)}`,'Braucht Salpeter und Holz'],act:{k:'build',pi:b.pi,key:'pulvermuehle'},cost:b.c.cost||buildCost(f,'pulvermuehle',0),vo:'ruestung_mangel'};}}
   if((st.waffen||0)<1.5&&rivals(f).some(x=>x!=='horde'&&atWar(f,x))){const S2=procSuppliers(f,'waffen').filter(o=>o.ev.ok);if(S2.length)return{k:'waffen',urg:2.6,txt:`Wir führen Krieg, aber die Zeughäuser sind leer. ${FACTIONS[S2[0].x].name} hat Waffen übrig.`,why:[`Waffen ${fq1(st.waffen||0)}`,'Ausheben kostet sonst Aufpreis'],act:{k:'procure',g:'waffen'},vo:'ruestung_mangel'};}return null;}},
 {id:'kaserne',o:'marschall',cat:'mil',cd:20,f:f=>{const Z=truAn(f)?'werkst':'barracks',Zn=Z==='werkst'?1:2;if(ep()<1||provsOf(f).some(pi=>(S.prov[pi].b[Z]||0)>=Zn))return null;const c=capitalOf(f);if(c==null||bBusy(c))return null;const k=canBuild(f,c,Z);if(!(k.ok||/Gold/.test(k.why||'')))return null;const zn=Zn===1?bName('werkst'):'Kaserne II';return{k:'kaserne',urg:1.5,txt:`Noch kann niemand im Reich Geschütze bauen. Dafür fehlt: ${zn}. In ${PROV_DEF[c].name} errichten?`,why:[`Für Geschütze nötig: ${zn}`],act:{k:'build',pi:c,key:Z},cost:k.cost||buildCost(f,Z,S.prov[c].b[Z]||0),vo:'garnison'};}},
 {id:'handel',o:'diplomat',cat:'eco',cd:10,f:f=>{if(tradeCount(f)>=tradeSlots(f))return null;const c=rivals(f).filter(x=>x!=='horde'&&knows(x)&&!dip(f,x).trade&&dip(f,x).st!=='war'&&inContact(f,x)).map(x=>({x,e:tradeEval(x,f)})).filter(o=>o.e.ok).sort((a,b)=>relation(b.x,f)-relation(a.x,f))[0];if(!c)return null;
   return{k:'handel_'+c.x,urg:2,txt:`${FACTIONS[c.x].name} würde einem Handelsabkommen zustimmen. Das bringt feste Einnahmen und Waren.`,why:[`Beziehung ${fmtNum(relation(c.x,f))}`,`Handelsplätze ${tradeCount(f)}/${tradeSlots(f)}`],act:{k:'open',w:'dip',x:c.x},vo:'handel_partner'};}},
 {id:'frieden',o:'diplomat',cat:'dip',cd:12,f:f=>{const W=rivals(f).filter(x=>x!=='horde'&&atWar(f,x)).sort((x,y)=>warScore(f,x)-warScore(f,y)),ww=wwOf(f);for(const x of W){const d=dip(f,x),n=d.warT||0;if(ww<70&&n<12)continue;const sc=warScore(f,x);return{k:'frieden_'+x,urg:ww>=70?3.2:2.2,txt:ww>=70?`Das Reich ist kriegsmüde (${Math.round(ww)}). Ordnung und Steuern leiden. Ein Frieden mit ${FACTIONS[x].name} würde es entlasten.`:`Der Krieg mit ${FACTIONS[x].name} dauert schon ${n} Runden. Ein Frieden würde Sold und Ordnung schonen.`,why:[`${n} Runden Krieg`,`Kriegsstand ${sc>=0?'+':''}${sc}`,`Kriegsmüdigkeit ${Math.round(ww)}`],act:{k:'open',w:'dip',x},vo:'frieden_rat'};}return null;}},
 {id:'groll',o:'diplomat',cat:'dip',cd:10,f:f=>{const G0=S.groll||{},x=Object.keys(G0).filter(x=>alive(x)&&G0[x].v>=GROLL_ON&&!atWar(f,x)&&knows(x)).sort((a,b)=>G0[b].v-G0[a].v)[0];if(!x)return null;const G=G0[x];
   return{k:'groll_'+x,urg:G.v>=80?4.2:3.4,txt:`${G.dem} Der Groll wächst (${G.v}). Ein Geschenk, ein Nichtangriffspakt oder ein starkes Heer an der Grenze würde ihn senken.`,why:(G.w||[]).slice(0,3),act:{k:'open',w:'dip',x},vo:'groll'};}},
 {id:'freund',o:'diplomat',cat:'dip',cd:15,f:f=>{const x=rivals(f).filter(x=>x!=='horde'&&knows(x)&&sharesBorder(f,x)&&!atWar(f,x)&&!(dip(f,x).nap>S.turn)&&!isAlly(f,x)&&relation(x,f)>=25)[0];if(!x)return null;return{k:'freund_'+x,urg:1.5,txt:`${FACTIONS[x].name} ist uns wohlgesonnen. Ein Nichtangriffspakt sichert die gemeinsame Grenze.`,why:[`Beziehung ${fmtNum(relation(x,f))}`,'gemeinsame Grenze'],act:{k:'open',w:'dip',x},vo:'buendnis'};}},
 {id:'forschung',o:'gelehrter',cat:'res',cd:4,f:f=>{const F=S.fac[f];if(F.res)return null;const av=TECHS.filter(t=>techAvail(f,t)&&!t.doc).sort((a,b)=>tCost(f,a)-tCost(f,b));if(!av.length)return null;const t=av[0];return{k:'forschung',urg:3,txt:`Die Gelehrten sitzen untätig. ${t.name} wäre das nächste Ziel: ${t.desc}`,why:[`${tCost(f,t)} Punkte`],act:{k:'research',id:t.id},vo:'forschung'};}},
 {id:'tempel',o:'gelehrter',cat:'fai',cd:10,f:f=>{for(const pi of provsOf(f)){const P=S.prov[pi];if(provOrder(pi)>=0||(P.b.temple||0)>0||bBusy(pi))continue;const c=canBuild(f,pi,'temple');if(!(c.ok||/Gold/.test(c.why||'')))continue;return{k:'tempel_'+pi,urg:2.4,txt:`In ${PROV_DEF[pi].name} gärt es. Ein ${bName('temple')} würde die Gemüter beruhigen.`,why:[`Ordnung ${fmtNum(provOrder(pi))}`],act:{k:'build',pi,key:'temple'},cost:c.cost||buildCost(f,'temple',0),vo:'glaube'};}return null;}},
 {id:'bekehr',o:'gelehrter',cat:'fai',cd:12,f:f=>{const fr=facRel(f);if(!fr)return null;for(const pi of provsOf(f)){const P=S.prov[pi];if(P.rel===fr||(P.b.temple||0)>0||bBusy(pi)||provOrder(pi)<0)continue;const c=canBuild(f,pi,'temple');if(!(c.ok||/Gold/.test(c.why||'')))continue;const ci=convInfo(pi),v=ci?ci.v:0,tk=ci?ci.tk:1;
   return{k:'bekehr_'+pi,urg:1.6,txt:`In ${PROV_DEF[pi].name} glauben die Menschen an ${relName(P.rel)}. Ein ${bName('temple')} würde sie schneller zu unserem Glauben führen.`,why:[`Bekehrung ${Math.round(P.rp||0)} %`,`jetzt ${fmtNum(v)} je Runde, mit Tempel ${fmtNum(v+1.6*tk)}`],act:{k:'build',pi,key:'temple'},cost:c.cost||buildCost(f,'temple',0),vo:'glaube'};}return null;}},
 {id:'heiligst',o:'gelehrter',cat:'fai',cd:20,f:f=>{const fr=facRel(f);if(!fr)return null;for(const id of HOLY){const pi=PI[id];if(pi==null||!isAct(pi)||!isKnown(pi)||!holyFor(id,fr))continue;const o=S.prov[pi].owner;if(o===f||(o!=='frei'&&holyFor(id,facRel(o))))continue;if(![...ADJ[pi]].some(q=>S.prov[q].owner===f))continue;
   return{k:'heilig_'+id,urg:1.8,txt:`${HOLY_SITES[id].n} ist heilig für unseren Glauben und liegt an unserer Grenze in fremder Hand. Wer sie hält, gewinnt Ordnung und Pilgergold.`,why:[o==='frei'?'freie Stätte':FACTIONS[o].name,`Pilgergold +${Math.round(8*EPOCH_INC[ep()])} je Runde`],act:{k:'goprov',pi},vo:'glaube'};}return null;}},
 {id:'toleranz',o:'gelehrter',cat:'fai',cd:25,f:f=>{const F=S.fac[f],r=facRel(f);if(!r||tolOf(f)!==0||!canTol(f))return null;const fs=1-((relShares(f).find(x=>x[0]===r)||[0,0])[1]);if(fs<0.3)return null;
   return{k:'toleranz',urg:1.7,txt:`${Math.round(fs*100)} % unserer Untertanen folgen einem anderen Glauben. Die Verfolgung kostet in jedem dieser Orte viel Ordnung. Duldung würde die Lage entspannen.`,why:['Verfolgung: Ordnung −2,5 je Ort','Duldung: −2'],act:{k:'hof',tab:'kir'},vo:'glaube'};}},
 {id:'schreib',o:'gelehrter',cat:'res',cd:12,f:f=>{const E=S.fac[f].eco;if(!E||!E.libs||E.schrR>=0.9)return null;return{k:'schreib',urg:1.8,txt:`Unsere Bibliotheken bekommen nur ${Math.round(E.schrR*100)} % des Schreibstoffs, den sie brauchen.`,why:['Forschung leidet'],act:{k:'procure',g:'schreib'},vo:'schreibstoff'};}},
 {id:'region',o:'statthalter',cat:'gov',cd:10,f:f=>{const r=[...new Set(provsOf(f).map(pi=>PROV_DEF[pi].reg))].filter(r=>REG[r]&&!govOf(f,r)&&regOwn(f,r).length>=2).sort((a,b)=>regOwn(f,b).length-regOwn(f,a).length)[0];if(!r)return null;return{k:'region_'+r,urg:1.8,txt:`${REG[r].name} hat keinen Statthalter. ${regOwn(f,r).length} Orte warten auf Verwaltung.`,why:['Ordnung und Verwaltungsgrenze +2'],act:{k:'gov',reg:r},vo:'region_ohne'};}},
 {id:'treue',o:'statthalter',cat:'gov',cd:6,f:f=>{const GS=govsOf(f);for(const r in GS){const G=GS[r];if(G.loy==null||G.loy>=30)continue;return{k:'treue_'+r,urg:G.warn!=null?5:2.6,txt:G.warn!=null?`${G.n} in ${REG[r].name} bereitet den Abfall vor! Ein Geschenk oder eine Ehrung könnte ihn halten.`:`${G.n} (${REG[r].name}) ist ${govLoyTxt(G.loy)}. Eine Geste der Wertschätzung wäre klug.`,why:[`Treue ${Math.round(G.loy)}`,`Ehrgeiz ${Math.round(G.amb||0)}`],act:{k:'open',w:'region',reg:r},vo:'statthalter_untreu'};}return null;}},
 {id:'aufstieg',o:'statthalter',cat:'gov',cd:6,f:f=>{for(const pi of provsOf(f)){const P=S.prov[pi];if((P.gr||0)<100||P.up||lvlOf(pi)<2)continue;const G=govOf(f,PROV_DEF[pi].reg);if(G&&G.auto&&G.dir!=='hold')continue;const k=canLvlUp(f,pi);if(!k.ok)continue;return{k:'aufstieg_'+pi,urg:2.2,txt:`${PROV_DEF[pi].city||PROV_DEF[pi].name} ist bereit, ${LVL_ZU[lvlOf(pi)+1]||'zur'} ${LVLN[lvlOf(pi)+1]} aufzusteigen.`,why:['mehr Bauplätze und Steuern'],act:{k:'lvlup',pi},cost:k.c.total,vo:'aufstieg'};}return null;}},
 {id:'unruhe',o:'statthalter',cat:'gov',cd:6,f:f=>{for(const pi of provsOf(f)){const P=S.prov[pi];if(provOrder(pi)>-2||festOn(P)||(P.festCd>S.turn))continue;const c=festCost(pi);return{k:'unruhe_'+pi,urg:3.2,txt:`${PROV_DEF[pi].name} steht kurz vor dem Aufruhr. ${FEST_N[ep()]} würde die Lage entspannen.`,why:[`Ordnung ${fmtNum(provOrder(pi))}`],act:{k:'fest',pi},cost:c,vo:'unruhe'};}return null;}},
 {id:'bauplatz',o:'statthalter',cat:'gov',cd:12,f:f=>{for(const pi of provsOf(f)){if(lvlOf(pi)<4||bBusy(pi)||S.prov[pi].q&&S.prov[pi].q.length)continue;const G=govOf(f,PROV_DEF[pi].reg);if(G&&G.dir!=='hold')continue;if(slotsOf(pi)-slotsUsed(pi)<=0)continue;return{k:'bauplatz_'+pi,urg:1.3,txt:`In ${PROV_DEF[pi].city||PROV_DEF[pi].name} liegt ein Bauplatz brach.`,why:[`${slotsUsed(pi)}/${slotsOf(pi)} Bauplätze`],act:{k:'open',w:'build',pi},vo:'bauplatz'};}return null;}},
 {id:'doc',o:'statthalter',cat:'doc',cd:14,f:f=>{const g=docGrp(f),L=g&&DOCTRINE[g];if(!L)return null;for(const D of L){if(!BUILDINGS[D.b]||(BUILDINGS[D.b].ep>ep()))continue;if(D.b==='salpeterei'&&ep()<2)continue;const b=ratBestBuild(f,D.b,D.c);if(!b||bBusy(b.pi))continue;
   return{k:'doc_'+D.b,urg:1.6,txt:D.t.replace('{p}',PROV_DEF[b.pi].name),why:['Bewährte Strategie unseres Volkes'],act:{k:'build',pi:b.pi,key:D.b},cost:b.c.cost||buildCost(f,D.b,S.prov[b.pi].b[D.b]||0),vo:'doc_'+D.b};}return null;}}];
// Sprecher eines Vorschlags: das Amt oder ersatzweise der Kanzler (Diplomat erst ab Königsrang)
function ratSpeaker(f,o){const hof=hofOf(f);let oo=o;if(o==='diplomat'&&(OFFICES.diplomat.rank>facRank(f)||!hof.diplomat))oo='kanzler';const m=hof[oo];return{o:oo,m:m?minMigrate(m):null};}
function ratRound(f){if(f!==S.player||S.mp||S.scen)return;const O=hofOpt();const R=S.rat||(S.rat={L:[],cd:{}});R.L=R.L.filter(p=>S.turn-p.t<3);if(O.rat==='aus'){R.L=[];return;}
  const max=O.rat==='dring'?1:3,newMax=O.rat==='dring'?1:2,g=docGrp(f),C=[];
  for(const r of RAT_RULES){let p=null;try{p=r.f(f);}catch(e){console.warn('Rat',r.id,e);}if(!p)continue;if((R.cd[p.k]||0)>S.turn||R.L.some(x=>x.k===p.k))continue;if(O.rat==='dring'&&p.urg<3)continue;
    const sp=ratSpeaker(f,r.o);if(!sp.m&&p.urg<3)continue;const tw=sp.m&&TR2[sp.m.tr2]?TR2[sp.m.tr2].w:{};let sc=p.urg*(r.cat==='doc'&&g?1.4:1)*(tw[r.cat]||1)*(sp.m?0.6+0.2*minEff(sp.m):0.7);C.push(Object.assign(p,{o:sp.o,sc,id:r.id,cdR:r.cd,t:S.turn,vo:`rat_${sp.o}_${p.vo||r.id}_01`}));}
  C.sort((a,b)=>b.sc-a.sc);let added=0;const usedO=new Set(R.L.map(p=>p.o));
  for(const p of C){if(R.L.length>=max||added>=newMax)break;if(usedO.has(p.o)||p.sc<1.1)continue;R.L.push(p);usedO.add(p.o);added++;R.cd[p.k]=S.turn+3;}
  try{const u=R.L.filter(p=>p.t===S.turn&&(p.urg||0)>=3).sort((a,b)=>b.urg-a.urg)[0];if(u)setTimeout(()=>RATV.say(ratVoBase(u),{cd:6,txt:u.txt}),1800);}catch(e){}}
function ratDone(kind,arg){const R=S.rat;if(!R)return;R.L=R.L.filter(p=>!(p.act&&p.act.k===kind&&(p.act.g===arg||p.act.pi===arg)));}
function ratAccept(i){const R=S.rat,p=R&&R.L[i];if(!p)return;const f=S.player,F=S.fac[f],a=p.act,sp=ratSpeaker(f,p.o);R.L.splice(i,1);ratVoiceReact(p.o,true);R.cd[p.k]=S.turn+((RAT_RULES.find(r=>r.id===p.id)||{}).cd||10);
  if(sp.m){sp.m.ok=(sp.m.ok||0)+1;sp.m.xp=(sp.m.xp||0)+5;sp.m.loy=Math.min(100,(sp.m.loy||60)+1);}
  closeModal();
  if(a.k==='build'){const c=canBuild(f,a.pi,a.key);if(c.ok){startBuild(f,a.pi,a.key);AUDIO.sfx('build');toast(`${bName(a.key)} in ${PROV_DEF[a.pi].name} wird gebaut`);}else{const P=S.prov[a.pi];P.q=P.q||[];if(!P.q.includes(a.key))P.q.push(a.key);toast(`${bName(a.key)} vorgemerkt: ${c.why}`);}selProv(a.pi);}
  else if(a.k==='procure')openProcure(a.g);
  else if(a.k==='tax'){F.taxRate=a.r;toast('Steuern angehoben');refresh();}
  else if(a.k==='route'){if(upgradeRoute(a.x))AUDIO.sfx('build');refresh();}
  else if(a.k==='fest'){if(holdFest(a.pi)){AUDIO.sfx('coin');toast(`${FEST_N[ep()]} in ${PROV_DEF[a.pi].name}`);}selProv(a.pi);}
  else if(a.k==='lvlup'){if(startLvlUp(f,a.pi)){AUDIO.sfx('build');}selProv(a.pi);}
  else if(a.k==='research'){setResearch(f,a.id);AUDIO.sfx('click');toast(`Forschung: ${TECH_BY[a.id].name}`);}
  else if(a.k==='gov'){openRegion(a.reg);setTimeout(()=>{try{const h=[...document.querySelectorAll('#dialog h3')].find(x=>/Statthalter/.test(x.textContent));if(h)h.scrollIntoView({block:'center'});}catch(e){}},60);}
  else if(a.k==='hof')openHof(a.tab);
  else if(a.k==='goprov'){closeModal();selProv(a.pi);}
  else if(a.k==='open'){if(a.w==='dip')openDiplomacy(a.x);else if(a.w==='region')openRegion(a.reg);else if(a.w==='build'){UI.sel=a.pi;UI.army=null;UI.mode='buildmenu';focusProv(a.pi,10);$('#sheet').classList.remove('collapsed');refresh();}else if(a.w==='eco')openEconomy(a.tab);}
  renderTop();renderTodo();}
function ratLater(i,never){const R=S.rat,p=R&&R.L[i];if(!p)return;R.L.splice(i,1);R.cd[p.k]=S.turn+(never?40:6);if(never){const sp=ratSpeaker(S.player,p.o);if(sp.m)sp.m.no=(sp.m.no||0)+1;}}
// Porträts für Rat und Statthalter je Kulturraum (Paket 11/12)
function hofPortraitKey(role){try{const k=uiThemeKey(),e=ep();const M={and:'anden',meso:'meso',or:'orient',af:'afrika',cn:'china',jp:'japan',in:'indien',sea:'sea',stp:'steppe',na:'na'};
  let c=M[k];if(!c){c=e===0||e<3&&spaetKoepfe(S.player,e)?'rom':e<=2?'eu_ma':'eu_nz';}return'hof_'+role+'_'+c;}catch(x){return null;}}
function hofPic(role,ico){const k=hofPortraitKey(role);if(!k||!PKOF[k])return`<span class="oico">${ico}</span>`;const u=pkUrl(k);return u?`<img class="hofpic" src="${u}" alt="">`:`<span class="oico" data-hof="${k}">${ico}</span>`;}
const RAT_MAPV={glaube:'rel',unruhe:'ord',garnison:'mil',aufstieg:'cit',bauplatz:'eco',schreibstoff:'han'};
function ratMapOf(p){const pi=p&&p.act&&p.act.pi;if(pi==null||!PROV_DEF[pi])return null;return[RAT_MAPV[p.vo]||MAPMODE||'pol',pi];}
function ratHtml(){const f=S.player,R=S.rat||{L:[]},O=hofOpt();
  let h=`<h2>Der Rat</h2><p class="sub">Vorschläge deiner Berater · Runde ${S.turn}</p>`;
  h+=R.L.length?`<div class="ratl">${R.L.map((p,i)=>{const sp=ratSpeaker(f,p.o),O2=OFFICES[sp.o],gold=S.fac[f].gold,poor=p.cost&&gold<p.cost&&p.act.k!=='build';
    return`<div class="ratr" data-rato="${sp.o}"><button class="ratp" data-rathof="1" title="Hof öffnen">${hofPic('berater',O2.ico)}</button><div class="ratb"><small class="muted">${esc(offName(sp.o,f))}${sp.m?' '+esc(sp.m.n):''}${sp.m&&TR2[sp.m.tr2]?' · '+TR2[sp.m.tr2].n:''}</small><b>${esc(p.txt)}</b><div class="ratw">${p.why.map(w=>`<span>${esc(w)}</span>`).join('')}</div></div>
      <div class="ratbtn">${ratMapOf(p)?`<button class="btn" data-ratmap="${i}" title="Auf der Karte zeigen">🗺</button>`:''}<button class="btn primary" data-ratok="${i}"${poor?' disabled':''}>${p.cost?(p.act.k==='build'&&gold<p.cost?'Vormerken':'Annehmen · '+p.cost):'Annehmen'}</button><button class="btn" data-ratlater="${i}">Später</button><button class="btn" data-ratnever="${i}" title="Nicht mehr vorschlagen">⋯</button></div></div>`;}).join('')}</div>`
    :`<p class="note">Der Rat hat gerade nichts vorzuschlagen. In ruhigen Runden schweigt er.</p>`;
  h+=`<div class="gtc" style="margin-top:10px"><span>Rat</span><div class="seg">${RAT_MODES.map(([k,n])=>`<button data-ratm="${k}" class="${O.rat===k?'on':''}">${n}</button>`).join('')}</div></div><p class="note">„Später“ legt den Vorschlag einige Runden zur Seite, „⋯“ für 40 Runden. Ablehnen hat keine Folgen.</p><div class="gtc"><span>Stimmen</span><div class="seg">${[['aus','Aus'],['dring','Nur Dringendes'],['alle','Alles']].map(([k,n])=>`<button data-ratv="${k}" class="${RATV.cfg.on===k?'on':''}">${n}</button>`).join('')}</div></div>`;return h;}
function hofTabsHtml(cur){const HG=[['Ämter',['hof','gov','pol']],['Familie',['fam']],['Feldherren',['gen']],['Geheimes',['ag']],['Glaube',['kir']],['Rat',['rat']]];
  return`<div class="seg ecotabs areatabs">${HG.map(([n,ks])=>`<button data-htab="${ks.includes(cur)?cur:ks[0]}" class="${ks.includes(cur)?'on':''}">${n}</button>`).join('')}</div>`;}
function openRat(){HOF_TAB='rat';const f=S.player,F=S.fac[f];showModal(`<h2>Hof</h2><p class="sub">${esc(FACTIONS[f].name)} · Gold ${F.gold} · Gehälter ${hofCost(f)} je Runde</p>${hofTabsHtml('rat')}`+ratHtml().replace(/<h2>Der Rat<\/h2><p class="sub">([^<]*)<\/p>/,'<p class="note" style="margin-top:0">$1</p>'),[]);const d=$('#dialog');d.classList.add('wide');helpInject('hof','rat');
  d.querySelectorAll('[data-htab]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openHof(b.dataset.htab);});try{RATV.pre();ratVoiceOpen();}catch(e){}
  d.querySelectorAll('[data-ratok]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');ratAccept(+b.dataset.ratok);});
  d.querySelectorAll('[data-ratlater]').forEach(b=>b.onclick=()=>{try{const p=S.rat.L[+b.dataset.ratlater];if(p)ratVoiceReact(p.o,false);}catch(e){}ratLater(+b.dataset.ratlater,false);AUDIO.sfx('click');renderTodo();openRat();});
  d.querySelectorAll('[data-ratnever]').forEach(b=>b.onclick=()=>{ratLater(+b.dataset.ratnever,true);AUDIO.sfx('click');renderTodo();openRat();});
  d.querySelectorAll('[data-rathof]').forEach(b=>b.onclick=()=>openHof('hof'));
  d.querySelectorAll('[data-ratmap]').forEach(b=>b.onclick=()=>{const p=S.rat.L[+b.dataset.ratmap];const m=p&&ratMapOf(p);if(m){AUDIO.sfx('click');showOnMap(m[0],m[1]);}});
  d.querySelectorAll('[data-ratv]').forEach(b=>b.onclick=()=>{RATV.set('on',b.dataset.ratv);AUDIO.sfx('click');d.querySelectorAll('[data-ratv]').forEach(x=>x.classList.toggle('on',x===b));});
  d.querySelectorAll('[data-ratm]').forEach(b=>b.onclick=()=>{hofOpt().rat=b.dataset.ratm;if(b.dataset.ratm==='aus'&&S.rat)S.rat.L=[];else{try{ratRound(S.player);}catch(e){}}AUDIO.sfx('click');renderTodo();openRat();});}
// Berater: Erfahrung und Treue wachsen mit der Zeit im Amt
