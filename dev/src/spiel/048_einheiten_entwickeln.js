/* ===================== EINHEITEN ENTWICKELN (Erfahrung, Ausrüstung, Aufwertung) ===================== */
const RANKS=[{n:'Rekruten',xp:0,b:0,m:0},{n:'Erprobt',xp:100,b:0.05,m:5},{n:'Veteranen',xp:300,b:0.1,m:10},{n:'Elite',xp:700,b:0.15,m:15},{n:'Legendär',xp:1500,b:0.2,m:25}];
const rankOf=u=>{let k=0;for(let i=0;i<RANKS.length;i++)if((u.xp||0)>=RANKS[i].xp)k=i;return k;};
const EQ_NAMES=[[['Einfache Waffen','Geschmiedete Waffen','Meisterwaffen'],['Leder','Bronzepanzer','Muskelpanzer']],[['Einfache Waffen','Gute Waffen','Meisterwaffen'],['Leder','Kettenhemd','Schuppenpanzer']],[['Einfache Waffen','Gute Waffen','Meisterwaffen'],['Gambeson','Kettenhemd','Plattenrüstung']],[['Einfache Waffen','Gute Waffen','Meisterwaffen'],['Wams','Brustharnisch','Dreiviertelharnisch']],[['Einfache Waffen','Gute Waffen','Präzisionswaffen'],['Uniform','Lederzeug','Kürass']]];
const ELITE=[{spear:'Schwere Speerträger',sword:'Schwere Fußkämpfer',missile:'Elite-Schützen',cav:'Schwere Reiterei',art:'Schwere Geschütze'},
  {spear:'Gardespeerträger',sword:'Gefolgsleute',missile:'Kompositbogner',cav:'Gepanzerte Reiter'},
  {spear:'Schwere Lanzenknechte',sword:'Ritterbürtige Knechte',missile:'Langbogner',cav:'Schwere Ritter'},
  {spear:'Altgediente Spießer',sword:'Garde-Hellebardiere',missile:'Garde-Musketiere',cav:'Garde-Kürassiere',art:'Belagerungsgeschütze'},
  {spear:'Alte Garde',sword:'Chasseurs',missile:'Garde-Infanterie',cav:'Garde-Kürassiere',art:'Garde-Artillerie'}];
const ELITE_F={rom:{sword:'Principes',spear:'Evocati',missile:'Rorarii',cav:'Equites Singulares'},makedonien:{spear:'Pezhetairoi',sword:'Agema',cav:'Königliche Hetairoi'},karthago:{spear:'Libyphönizische Veteranen',cav:'Numidische Elitereiter'},
  samniten:{sword:'Linteata-Legion'},athen:{spear:'Epilektoi-Hopliten'},epirus:{cav:'Gepanzerte Elefanten'},odrysen:{cav:'Thrakische Adelsreiter'},keltiberer:{sword:'Soldurii'},arverner:{sword:'Gefolgschaft des Königs'},syrakus:{spear:'Garde des Tyrannen'},massilia:{spear:'Bürgerhopliten'}};
const ELITE_SPAET={spear:'Lanciarii',sword:'Palatini',missile:'Sagittarii Seniores',cav:'Clibanarii'};   // Garde und Feldheer der Spätantike
function eliteName(f,role,e){const pid=facPid(f);if(e===1&&ELITE_SPAET[role]&&/latein|griech/.test(facCul(f)||''))return ELITE_SPAET[role];if(e===0&&ELITE_F[pid]&&ELITE_F[pid][role])return ELITE_F[pid][role];return(ELITE[e]||ELITE[0])[role]||'Elite';}
function newUnit(f,r,v){if((r==='cav'||r==='art')&&noHorse(f,r)){r=r==='cav'?'sword':'missile';v=null;}const u={r,men:unitStat(f,r,v).men,xp:0,wpn:0,arm:0,tier:0,ep:ep()};if(v)u.v=v;return u;}
function uStat(f,u){
  const st=unitStat(f,u.r,u.v),e=ep(),ue=u.ep==null?e:Math.min(u.ep,e);
  if(ue<e){st.str=Math.round(st.str*EPOCH_STR[ue]/EPOCH_STR[e]*10)/10;if(!u.v)st.name=unitName(f,u.r,ue);st.old=true;}
  if(u.tier){st.str=Math.round(st.str*1.2*10)/10;st.name=u.v?st.name+' (Veteranen)':eliteName(f,u.r,ue);st.upk=Math.round(st.upk*1.25);st.elite=true;}
  if(u.sld){st.upk=Math.round(st.upk*2);st.name+=' (Söldner)';st.sld=true;}else if(u.v==='condott')st.sld=true;
  if(u.kelt){st.upk=Math.max(1,Math.round(st.upk*0.5));st.name+=' (keltische Verbündete)';}
  const rk=rankOf(u),R=RANKS[rk];st.rank=rk;st.atkM=(1+R.b)*(1+0.08*(u.wpn||0));st.defM=(1+R.b)*(1+0.08*(u.arm||0));st.morB=R.m;if(u.reg){const b=regBonus(u);st.atkM*=b;st.defM*=b;st.rn=u.reg.n;st.gat=st.name;}st.pow=st.str*(st.atkM+st.defM)/2;
  return st;
}
function equipCost(f,u,kind){const L=(kind==='wpn'?u.wpn:u.arm)||0;return{gold:Math.round(25*(L+1)*EPOCH_COST[ep()]),goods:kind==='wpn'?{waffen:2*(L+1)}:{metall:2*(L+1)},L};}
function canEquip(f,a,u,kind){const c=equipCost(f,u,kind),P=S.prov[a.p];
  if(c.L>=2)return{ok:false,why:'Beste Stufe'};if(P.owner!==f)return{ok:false,why:'Nur im eigenen Land'};
  if((P.b.smith||0)<c.L+1)return{ok:false,why:`Braucht Waffenschmiede ${roman(c.L+1)} in ${PROV_DEF[a.p].name}`};
  const tot=c.gold+goodsCost(f,c.goods);if(S.fac[f].gold<tot)return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:tot,c};}
function doEquip(f,a,u,kind){const k=canEquip(f,a,u,kind);if(!k.ok)return false;S.fac[f].gold-=k.cost;takeGoods(f,k.c.goods);if(kind==='wpn')u.wpn=(u.wpn||0)+1;else u.arm=(u.arm||0)+1;return true;}
function upgradeInfo(f,a,u){
  const e=ep(),old=(u.ep==null?e:u.ep)<e,P=S.prov[a.p],base=unitStat(f,u.r,u.v).cost;
  if(old)return{kind:'mod',label:'Modernisieren',gold:Math.round(base*(epShield()?0.25:0.5)),goods:{waffen:2},need:1,why:null};
  if(u.tier)return{kind:'max',label:'Höchste Stufe',why:'Höchste Stufe dieser Epoche'};
  return{kind:'tier',label:'Aufwerten',gold:Math.round(base*0.6),goods:u.r==='cav'?{waffen:1,pferde:1}:{waffen:2},need:2,why:rankOf(u)<1?'Braucht den Rang Erprobt':null};
}
function canUpgrade(f,a,u){const I=upgradeInfo(f,a,u),P=S.prov[a.p];if(I.kind==='max'||I.why)return{ok:false,why:I.why,I};
  if(P.owner!==f)return{ok:false,why:'Nur im eigenen Land',I};if(truLv(f,a.p,u.r)<I.need)return{ok:false,why:`Braucht ${truAn(f)?bName(TRU_L[u.r]):'Kaserne'} ${roman(I.need)} in ${PROV_DEF[a.p].name}`,I};
  const tot=I.gold+goodsCost(f,I.goods);if(S.fac[f].gold<tot)return{ok:false,why:'Zu wenig Gold',I};return{ok:true,cost:tot,I};}
function doUpgrade(f,a,u){const k=canUpgrade(f,a,u);if(!k.ok)return false;S.fac[f].gold-=k.cost;takeGoods(f,k.I.goods);
  if(k.I.kind==='mod'){u.ep=ep();u.xp=Math.round((u.xp||0)*0.8);if(u.v&&VARIANTS[u.v]&&ep()>VARIANTS[u.v].e1)delete u.v;}else{const rk=rankOf(u);u.tier=1;u.xp=Math.max(RANKS[rk].xp,Math.round((u.xp||0)*0.7));}
  u.men=Math.min(u.men,unitStat(f,u.r,u.v).men);return true;}
function gainXP(a,v){if(!a)return;v*=1+genFx(a,'xp');for(const u of a.units)u.xp=Math.round((u.xp||0)+v*(0.8+Math.random()*0.4));}
function aiUnits(f){
  const F=S.fac[f];if(F.gold<300)return;
  for(const a of S.armies.filter(x=>x.f===f)){for(const u of a.units){if(F.gold<300)return;
    {const T=retrainTargets(f,u);if(T.length&&Math.random()<0.3&&canRetrain(f,a,u,T[0]).ok){doRetrain(f,a,u,T[0]);continue;}}
    const I=upgradeInfo(f,a,u);if((I.kind==='mod'&&Math.random()<0.6||I.kind==='tier'&&Math.random()<0.25)&&canUpgrade(f,a,u).ok){doUpgrade(f,a,u);continue;}
    if(Math.random()<0.15){const kind=Math.random()<0.5?'wpn':'arm';if(canEquip(f,a,u,kind).ok)doEquip(f,a,u,kind);}}}
}
// Wo kann dieses Heer aufrüsten? Nächste eigene Provinzen mit Waffenschmiede oder Kaserne
function retinueHtml(a){const G=genOf(a);if((G.ret||[]).length>=3||S.prov[a.p].owner!==a.f||lvlOf(a.p)<3)return'';const c=Object.keys(RETINUE).filter(k=>!(G.ret||[]).includes(k));
  return`<details class="fold retfold"><summary class="foldh"><span class="fs"><b>⚑ Gefolge anwerben</b><small>${(G.ret||[]).length}/3 · ${retCost()} Gold je Begleiter · nur in eigenen Städten</small></span></summary><div class="foldb"><div class="list">${c.map(k=>{const ok=canRetinue(a,k).ok;return`<button class="arow" data-act="ret" data-k="${k}"${ok?'':' disabled'}><span class="nm"><b>${RETINUE[k].n}</b><small>${RETINUE[k].d}</small></span></button>`;}).join('')}</div></div></details>`;}
function armoryHtml(a){if(!a||a.f!==S.player||a.boat)return'';const f=a.f;let wantS=0,wantB=0;for(const u of a.units){const L=Math.min(u.wpn||0,u.arm||0);if(L<2)wantS=Math.max(wantS,1);const I=upgradeInfo(f,a,u);if(I.kind!=='max'&&!I.why)wantB=Math.max(wantB,I.need);}
  if(!wantS&&!wantB)return'';let R;try{R=reachMap(a,6);}catch(e){R=new Map();}const L=[];
  for(const pi of provsOf(f)){const P=S.prov[pi],s=P.b.smith||0,bk=truAn(f)?truMax(pi):P.b.barracks||0,ok=(wantS&&s>=1)||(wantB&&bk>=wantB);if(!ok)continue;const r=pi===a.p?{t:0}:R.get(pi);if(!r)continue;
    L.push({pi,t:r.t,txt:[s?`Waffenschmiede ${roman(s)}`:'',bk>=2?(truAn(f)?TRU_K.filter(k=>P.b[k]>=2).map(k=>`${bName(k)} ${roman(P.b[k])}`).join(' · '):`Kaserne ${roman(bk)}`):''].filter(Boolean).join(' · ')});}
  L.sort((x,y)=>x.t-y.t);if(!L.length)return`<p class="note" style="margin:2px 0 8px">⚒ Aufrüsten: Kein eigener Ort mit Waffenschmiede oder Truppengebäude II in Reichweite.</p>`;
  return`<div class="armory"><b>⚒ Aufrüsten möglich</b>${L.slice(0,4).map(x=>x.pi===a.p?`<span class="arm-here">hier: ${x.txt}</span>`:`<button class="btn sm" data-act="armGo" data-p="${x.pi}">${esc(PROV_DEF[x.pi].name)} · ${x.txt} · ${turnsTxt(x.t)}</button>`).join('')}</div>`;}
function unitCardHtml(a,u,i,mine){
  const st=uStat(a.f,u),rk=st.rank,R=RANKS[rk],nx=RANKS[rk+1],pct=nx?Math.round(((u.xp||0)-R.xp)/(nx.xp-R.xp)*100):100,e=Math.min(u.ep==null?ep():u.ep,ep());
  const EQ=EQ_NAMES[e]||EQ_NAMES[0];
  const fk='u'+a.id+':'+i,mp=Math.round(u.men/unitStat(a.f,u.r,u.v).men*100);let canUp=false;if(mine){try{const I=canUpgrade(a.f,a,u);canUp=retrainTargets(a.f,u).some(k=>canRetrain(a.f,a,u,k).ok)||((u.wpn||0)<2&&canEquip(a.f,a,u,'wpn').ok)||((u.arm||0)<2&&canEquip(a.f,a,u,'arm').ok)||(I.I.kind!=='max'&&I.ok);}catch(e){}}
  let h=`<details class="ucard fold${st.old?' old':''}" data-fold="${fk}"${FOLD.has(fk)?' open':''}><summary class="uc-h">${uImg(a.f,u.r,e,st.name,st.elite)}<div class="uc-n"><b>${esc(st.rn||st.name)}</b><small>${st.rn?esc(st.name)+' · ':''}${st.label}${st.elite?' · Elite':''}${st.old?' · veraltet':''}</small><span class="uc-mini"><span class="pbar"><i style="width:${mp}%"></i></span><small class="num">${u.men} Mann</small></span></div>${canUp?'<em class="upd" title="Ausrüstung oder Aufwertung möglich">▲</em>':''}<span class="rk r${rk}" title="${R.n}">${'★'.repeat(rk)||'☆'}</span><i class="chev"></i></summary><div class="foldb">
  <div class="uc-row"><span>${R.n}</span><span class="pbar xp"><i style="width:${clamp(pct,0,100)}%"></i></span><small class="num">${u.xp||0}${nx?' / '+nx.xp:''} EP</small></div>
  <div class="uc-row"><span>Mann</span><span class="pbar"><i style="width:${Math.round(u.men/unitStat(a.f,u.r,u.v).men*100)}%"></i></span><small class="num">${u.men}</small></div>
  ${u.reg?`<p class="regt">${regText(u)}</p>`:''}<div class="uc-eq"><span title="Waffen">⚔️ ${EQ[0][u.wpn||0]}</span><span title="Rüstung">🛡️ ${EQ[1][u.arm||0]}</span></div>`;
  if(mine){const w=canEquip(a.f,a,u,'wpn'),ar=canEquip(a.f,a,u,'arm'),up=canUpgrade(a.f,a,u),I=up.I;
    const btn=(act,lab,k,tip)=>`<button class="btn sm${k.ok?'':' off'}" data-act="${act}" data-i="${i}"${k.ok?'':' disabled'} title="${esc(tip||'')}">${lab}${k.ok?` · ${k.cost}`:''}</button>`;
    h+=`<div class="uc-b">${(u.wpn||0)<2?btn('eqw','Waffen',w,w.why):''}${(u.arm||0)<2?btn('eqa','Rüstung',ar,ar.why):''}${I.kind!=='max'?btn('upg',I.label,up,up.why):''}</div>`;
    {const T=retrainTargets(a.f,u);if(T.length)h+=`<div class="uc-b retr">${T.map(k=>{const c=canRetrain(a.f,a,u,k),cost=retrainCost(a.f,u,k),nb=unitStat(a.f,u.r,k);return`<button class="btn sm${c.ok?' primary':' off'}" data-act="retr" data-i="${i}" data-to="${k}"${c.ok?'':' disabled'} title="${esc(c.why||VARIANTS[k].d)}">⇧ ${esc(VARIANTS[k].n)} · ${cost}</button><small class="uc-why">${esc(VARIANTS[k].d)} Stärke ${nb.str}.${c.ok?'':' '+esc(c.why)}</small>`;}).join('')}</div>`;}
    const why=[w,ar,up].filter(k=>!k.ok&&k.why&&k.why!=='Beste Stufe'&&k.why!=='Höchste Stufe dieser Epoche').map(k=>k.why);if(why.length)h+=`<small class="uc-why">${esc([...new Set(why)].join(' · '))}</small>`;}
  return h+'</div></details>';
}

/* ===================== BILDER: Gebäude und Einheiten ===================== */
// Gebäudebilder je Epoche (Dateiname img/b_<key>_e<n>.webp); neue Bilder hier eintragen
const BIMGE=new Set(['temple_e1','temple_e2','temple_e3','temple_e4','market_e1','market_e2','market_e3','market_e4','barracks_e1','barracks_e2','barracks_e3','barracks_e4','library_e2','library_e3','library_e4','walls_e1','walls_e2','walls_e3','walls_e4','strasse_e1','strasse_e2','strasse_e3','port_e1','port_e2','port_e3','port_e4','strasse_e4','library_e1']);
// Herrscherbilder Amerika: Mesoamerika, Anden, Kolonien und Republiken
function amRuler(f){try{const cu=facCul(f),p=facPid(f);if(cu==='indigen'){if(['azteken','maya','tarasken','tlaxcala'].includes(p))return'img/am_ruler_m1.webp';if(['inka','chimu','chanka','colla','quitu','muisca'].includes(p))return'img/am_ruler_m2.webp';return null;}const c=capitalOf(f);if(c!=null&&PCENTER[c]&&PCENTER[c].th==='am')return'img/am_ruler_n1.webp';}catch(e){}return null;}
const BIMG={felskirche:'img/af_felskirche.webp',wirtshaus:'img/wirtshaus.webp',festplatz:'img/festplatz.webp',pfalz:'img/pfalz.webp',lehmmoschee:'img/af_moschee.webp',karawanserei:'img/ar_karawanserei.webp',weisheit:'img/ar_weisheit.webp',garten:'img/ar_garten.webp',kornspeicher:'img/kornspeicher.webp',grenzwall:'img/grenzwall.webp',burh:'img/grenzwall.webp',brauerei:'img/brauerei.webp',tischlerei:'img/tischlerei.webp',goldschmied:'img/goldschmied.webp',toepferei:'img/toepferei.webp',strasse:'img/strasse.webp',lagerhaus:'img/lagerhaus.webp',kontor:'img/kontor.webp',plantage:'img/plantage.webp',gewuerzgarten:'img/gewuerzgarten.webp',pelzposten:'img/pelzposten.webp',farm:'img/farm.webp',market:'img/market.webp',barracks:'img/barracks.webp',temple:'img/temple.webp',walls:'img/walls.webp',port:'img/port.webp',library:'img/library.webp',lumber:'img/lumber.webp',fishery:'img/fishery.webp',quarry:'img/quarry.webp',mine:'img/mine.webp',sheep:'img/sheep.webp',stud:'img/stud.webp',vineyard:'img/vineyard.webp',mill:'img/mill.webp',weaver:'img/weaver.webp',smelter:'img/smelter.webp',smith:'img/smith.webp',werkschmied:'img/smith.webp',scriptorium:'img/scriptorium.webp',kloster:'img/kloster.webp',hospital:'img/hospital.webp',zunfthaus:'img/zunfthaus.webp',aquaedukt:'img/aquaedukt.webp',bank:'img/bank.webp',druckerei:'img/druckerei.webp',glashuette:'img/glashuette.webp',metsiederei:'img/metsiederei.webp',hochofen:'img/hochofen.webp',ziegelei:'img/ziegelei.webp',tabakplantage:'img/tabakplantage.webp',kaffeeplantage:'img/kaffeeplantage.webp',papiermuehle:'img/papiermuehle.webp',theater:'img/theater.webp',manufaktur:'img/manufaktur.webp',fabrik:'img/fabrik.webp',imkerei:'img/imkerei.webp',zeche:'img/zeche.webp',porzellanm:'img/porzellanm.webp'};
const PIC=(()=>{
  const W=192,cache=new Map();
  const mkc=()=>{const c=document.createElement('canvas');c.width=c.height=W;return c;};
  const hx=c=>{if(typeof c!=='string'||c.length!==7)c='#888888';const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};
  const sh=(c,k)=>{const f=v=>Math.round(k>=1?v+(255-v)*(k-1):v*k);const[r,g,b]=hx(c);return`rgb(${f(r)},${f(g)},${f(b)})`;};
  let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  function bg(x,c0){const g=x.createRadialGradient(96,80,8,96,96,140);g.addColorStop(0,c0||'#5c412a');g.addColorStop(1,'#130c07');x.fillStyle=g;x.fillRect(0,0,W,W);}
  function finish(x){for(let i=0;i<1500;i++){x.fillStyle=rnd()<0.5?'rgba(255,236,200,0.05)':'rgba(0,0,0,0.07)';x.fillRect(rnd()*W,rnd()*W,1+rnd()*2.2,1+rnd()*1.6);}
    const v=x.createRadialGradient(96,96,62,96,96,138);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.6)');x.fillStyle=v;x.fillRect(0,0,W,W);
    const l=x.createLinearGradient(0,0,W,W);l.addColorStop(0,'rgba(255,220,160,0.10)');l.addColorStop(0.5,'rgba(255,220,160,0)');x.fillStyle=l;x.fillRect(0,0,W,W);}
  function path(x,pts){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();}
  function fp(x,pts,c,st){path(x,pts);x.fillStyle=c;x.fill();if(st){x.strokeStyle=st;x.lineWidth=0.8;x.stroke();}}
  function ell(x,cx,cy,rx,ry,c,st){x.beginPath();x.ellipse(cx,cy,Math.max(0.1,rx),Math.max(0.1,ry),0,0,Math.PI*2);x.fillStyle=c;x.fill();if(st){x.strokeStyle=st;x.lineWidth=1;x.stroke();}}
  function ln(x,a,b,c,w){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.strokeStyle=c;x.lineWidth=w||1;x.lineCap='round';x.stroke();}

  /* ---------- isometrische Dioramen für Betriebe ---------- */
  const O=[96,104],SC=10.2;
  const P=(a,b,z)=>[O[0]+(a-b)*SC*0.866,O[1]+(a+b)*SC*0.5-z*SC];
  const E='rgba(30,18,8,.35)';
  function box(x,a,b,z,w,d,h,c){const t=z+h;
    fp(x,[P(a,b+d,z),P(a+w,b+d,z),P(a+w,b+d,t),P(a,b+d,t)],sh(c,0.96),E);
    fp(x,[P(a+w,b,z),P(a+w,b+d,z),P(a+w,b+d,t),P(a+w,b,t)],sh(c,0.66),E);
    fp(x,[P(a,b,t),P(a+w,b,t),P(a+w,b+d,t),P(a,b+d,t)],sh(c,1.12),E);}
  function roof(x,a,b,z,w,d,rh,c,wall){const m=b+d/2,t=z+rh,o=0.3;
    fp(x,[P(a-o,b-o,z),P(a+w+o,b-o,z),P(a+w+o,m,t),P(a-o,m,t)],sh(c,0.7));
    fp(x,[P(a+w,b,z),P(a+w,b+d,z),P(a+w,m,t)],sh(wall,0.66),E);
    fp(x,[P(a-o,b+d+o,z),P(a+w+o,b+d+o,z),P(a+w+o,m,t),P(a-o,m,t)],c,E);
    x.globalAlpha=0.22;for(let i=0.3;i<w+o;i+=0.55)ln(x,P(a+i,b+d+o,z),P(a+i,m,t),'#2a160a',0.8);x.globalAlpha=1;}
  function house(x,a,b,w,d,h,wall,rc,rh){shadow(x,a,b,w,d);box(x,a,b,0,w,d,h,wall);
    for(let i=0.6;i<w-0.4;i+=1.4)fp(x,[P(a+i,b+d,h*0.4),P(a+i+0.5,b+d,h*0.4),P(a+i+0.5,b+d,h*0.4+0.7),P(a+i,b+d,h*0.4+0.7)],'#2a1a10');
    roof(x,a,b,h,w,d,rh||1.4,rc,wall);}
  function shadow(x,a,b,w,d){fp(x,[P(a+w,b,0),P(a+w+1.3,b+0.4,0),P(a+w+1.3,b+d+0.4,0),P(a+w,b+d,0)],'rgba(0,0,0,.22)');}
  function base(x,grass){box(x,-5,-5,-1.1,10,10,1.1,'#6a4a2c');
    fp(x,[P(-5,-5,0),P(5,-5,0),P(5,5,0),P(-5,5,0)],grass);
    for(let i=0;i<70;i++){const a=-4.7+rnd()*9.4,b=-4.7+rnd()*9.4,p=P(a,b,0);ell(x,p[0],p[1],2+rnd()*4,1+rnd()*2,rnd()<0.5?'rgba(255,240,180,.08)':'rgba(0,0,0,.08)');}}
  function tree(x,a,b,s){s=s||1;const p=P(a,b,0);ell(x,p[0]+5*s,p[1]+1,7*s,2.5*s,'rgba(0,0,0,.25)');x.fillStyle='#4a321e';x.fillRect(p[0]-1.2*s,p[1]-9*s,2.4*s,9*s);
    ell(x,p[0],p[1]-14*s,7*s,8*s,'#2c4420');ell(x,p[0]-2*s,p[1]-16*s,4.5*s,5*s,'#456a2e');ell(x,p[0]-3*s,p[1]-18*s,2*s,2*s,'#6a8c42');}
  function fence(x,a0,b0,a1,b1,n){for(let i=0;i<=n;i++){const t=i/n,a=a0+(a1-a0)*t,b=b0+(b1-b0)*t;ln(x,P(a,b,0),P(a,b,0.9),'#5a3a1e',1.6);}
    ln(x,P(a0,b0,0.7),P(a1,b1,0.7),'#7a5530',1.3);ln(x,P(a0,b0,0.35),P(a1,b1,0.35),'#7a5530',1.3);}
  function sheep(x,a,b){const p=P(a,b,0);ell(x,p[0]+1,p[1]+1,5,1.6,'rgba(0,0,0,.25)');ln(x,[p[0]-2,p[1]],[p[0]-2,p[1]-3],'#3a2e26',1.2);ln(x,[p[0]+2,p[1]],[p[0]+2,p[1]-3],'#3a2e26',1.2);
    ell(x,p[0],p[1]-5,5.5,3.6,'#ece6d6');ell(x,p[0]-1,p[1]-6,3,2,'#fffaf0');ell(x,p[0]+5.5,p[1]-6,1.8,1.6,'#3a2e26');}
  function horse(x,cx,cy,s,c,dir){x.save();x.translate(cx,cy);x.scale(s*(dir||1),s);ell(x,2,1,16,3,'rgba(0,0,0,.25)');
    for(const lx of[-9,-6,6,9])ln(x,[lx,-8],[lx+(lx>0?1:-1),0],sh(c,0.7),2.2);
    ell(x,0,-11,12,5.5,c);fp(x,[[8,-14],[13,-24],[17,-25],[18,-21],[12,-12]],c);ell(x,16,-23,4,2.2,c);
    ln(x,[9,-17],[13,-25],sh(c,0.45),2);ln(x,[-12,-12],[-15,-4],sh(c,0.45),2.2);ell(x,-3,-13,5,2,sh(c,1.15));x.restore();}
  function amph(x,a,b){const p=P(a,b,0);ell(x,p[0],p[1]-4,2.6,4,'#b8623a');ell(x,p[0],p[1]-8.5,1.2,1,'#9a4e2c');ell(x,p[0]-1,p[1]-5,0.8,2,'rgba(255,220,180,.35)');}
  function glow(x,cx,cy,r){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,214,120,.95)');g.addColorStop(0.35,'rgba(255,130,40,.6)');g.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);}
  function smoke(x,cx,cy){for(let i=0;i<7;i++)ell(x,cx+i*3+rnd()*4,cy-i*9,5+i*1.6,4+i*1.3,`rgba(${150+i*8},${145+i*8},${140+i*8},${0.5-i*0.05})`);}
  function water(x,pts){fp(x,pts,'#2c7484');x.save();path(x,pts);x.clip();for(let i=0;i<30;i++){const p=[rnd()*W,rnd()*W];ln(x,p,[p[0]+5+rnd()*5,p[1]],'rgba(170,230,230,.5)',1);}x.restore();}
  function stones(x,a,b,n,c){for(let i=0;i<n;i++){const p=P(a+rnd()*1.6-0.8,b+rnd()*1.6-0.8,0);ell(x,p[0],p[1]-2,2+rnd()*2.5,1.6+rnd()*1.6,sh(c,0.75+rnd()*0.45));}}

  const SCN={
    fishery(x){base(x,'#7f8a4c');water(x,[P(-5,0.6,0),P(5,0.6,0),P(5,5,0),P(-5,5,0)]);
      house(x,-4.2,-3.8,4,3,2,'#d8c7a3','#9c7d40',1.6);
      for(let i=0;i<3;i++){const a=1.5+i*1.1;ln(x,P(a,-3.8,0),P(a,-3.8,2.2),'#5a3a1e',1.5);}ln(x,P(1.5,-3.8,2),P(3.7,-3.8,2),'#5a3a1e',1.2);
      for(let i=0;i<6;i++){const p=P(1.7+i*0.38,-3.8,1.95);ell(x,p[0],p[1]+4,1.2,3.4,'#c4ccd2');}
      x.globalAlpha=0.5;for(let i=0;i<6;i++)ln(x,P(-0.5+i*0.3,-1.5,1.5),P(-0.5+i*0.3,-1.5,0.2),'#d8cfa8',0.7);x.globalAlpha=1;
      box(x,1.2,-0.5,0.1,1.2,5,0.25,'#7a5532');for(let i=0;i<4;i++)ln(x,P(1.3,0.5+i*1.2,-0.4),P(1.3,0.5+i*1.2,0.1),'#4a2e18',1.4);
      fp(x,[P(-3.6,2.5,0.1),P(-0.6,2.5,0.1),P(0.2,3.1,0.45),P(-0.6,3.7,0.1),P(-3.6,3.7,0.1),P(-4.2,3.1,0.45)],'#6b4426',E);
      fp(x,[P(-3.4,2.7,0.35),P(-0.8,2.7,0.35),P(-0.8,3.5,0.35),P(-3.4,3.5,0.35)],'#4a2e18');ln(x,P(-2,3.1,0.4),P(-2,3.1,3.6),'#5a3a1e',1.4);
      fp(x,[P(-2,3.1,3.4),P(-2,3.1,1),P(-0.4,3.1,1.2)],'#e6dcc0','rgba(0,0,0,.2)');stones(x,3.8,-2.6,4,'#8a8072');},
    quarry(x){base(x,'#8d8a5c');box(x,-5,-5,0,10,2.6,3.4,'#b9b2a2');box(x,-5,-2.4,0,6,2,1.7,'#c6bfae');
      x.globalAlpha=0.3;for(let i=0;i<8;i++)ln(x,P(-5+i*1.25,-2.4,0.2+rnd()*1.4),P(-4.4+i*1.25,-2.4,1.5),'#5a5448',0.8);x.globalAlpha=1;
      box(x,1.4,0.8,0,1.3,1,0.85,'#d4cdbb');box(x,3,0.9,0,1.3,1,0.85,'#cfc8b6');box(x,2.2,0.85,0.85,1.3,1,0.85,'#dad3c1');
      ln(x,P(-0.6,1.2,0),P(-0.6,1.2,4.6),'#5a3a1e',2.2);ln(x,P(-0.6,1.2,4.4),P(1.8,-0.4,4.8),'#5a3a1e',1.8);ln(x,P(1.8,-0.4,4.8),P(1.8,-0.4,2.4),'#3a2a1a',0.8);
      box(x,1.3,-0.9,1.9,1,0.9,0.6,'#cfc8b6');house(x,-4.4,1.6,2.6,2.2,1.5,'#cdb894','#8a5a32',1.1);stones(x,3.8,3.4,7,'#b0a898');},
    mine(x){base(x,'#6e7748');fp(x,[[22,92],[58,30],[78,44],[104,14],[146,58],[168,92],[96,110]],'#6c6860');
      fp(x,[[58,30],[78,44],[104,14],[96,70],[60,82],[22,92]],'#84807a');fp(x,[[96,14],[104,14],[112,24],[100,26]],'#e8ecee');
      ell(x,92,82,13,15,'#120c08');ln(x,[78,96],[78,68],'#6b4426',3);ln(x,[106,96],[106,68],'#6b4426',3);ln(x,[75,68],[109,68],'#6b4426',3.5);glow(x,92,88,10);
      ln(x,P(-1.5,-1,0),P(-1.5,4.5,0),'#3a2e26',1.2);ln(x,P(-0.5,-1,0),P(-0.5,4.5,0),'#3a2e26',1.2);
      box(x,-1.7,2,0.25,1.4,1.4,0.9,'#6b4426');for(let i=0;i<6;i++){const p=P(-1.4+rnd()*0.9,2.2+rnd()*0.9,1.2);ell(x,p[0],p[1],2.2,1.6,rnd()<0.5?'#9a4a30':'#3e3a36');}
      stones(x,2.6,2.6,9,'#7a6e62');stones(x,3.4,1.2,6,'#8a4a34');tree(x,-4,3.8,0.9);},
    sheep(x){base(x,'#8aa24e');house(x,-4.4,-4.4,2.8,2.2,1.6,'#cdb88e','#9c7d40',1.3);
      fence(x,-4.6,-1.6,4.6,-1.6,8);fence(x,4.6,-1.6,4.6,4.6,6);
      [[-2.8,0.6],[-0.6,0.2],[1.6,1],[-1.6,2.6],[0.8,3],[2.8,2.4],[-3.2,3.8]].forEach(([a,b])=>sheep(x,a,b));tree(x,2.6,-3.6,1);tree(x,4,-3,0.8);},
    stud(x){base(x,'#8fa04f');house(x,-4.6,-4.6,7,2.6,1.7,'#a8794a','#7a4a2a',1.2);fence(x,-4.6,-1.2,4.6,-1.2,8);fence(x,4.6,-1.2,4.6,4.6,6);fence(x,-4.6,4.6,4.6,4.6,8);
      let p=P(-1.6,1.2,0);horse(x,p[0],p[1],0.85,'#6a3e22',1);p=P(1.8,1.6,0);horse(x,p[0],p[1],0.8,'#2a2420',-1);p=P(-0.2,3.4,0);horse(x,p[0],p[1],0.9,'#d8ccb4',1);tree(x,3.8,-3.8,0.9);},
    vineyard(x){base(x,'#9a9a56');house(x,-4.6,-4.6,3.4,2.6,1.8,'#efe6d2','#b8562f',1.2);
      for(let r=0;r<5;r++){const b=-1.2+r*1.3;ln(x,P(-4.4,b,0.8),P(4.4,b,0.8),'#6b4a2a',0.7);for(let a=-4.2;a<4.4;a+=0.7){const q=P(a,b,0.7);ell(x,q[0],q[1],3.2,2.6,r%2?'#46642a':'#527234');if(rnd()<0.5)ell(x,q[0]+1,q[1]+2,1.2,1.2,'#5a2a4a');}}
      amph(x,1,-3.6);amph(x,1.8,-3.4);amph(x,2.6,-3.7);tree(x,4,-4,0.85);},
    mill(x){base(x,'#7f9a4a');water(x,[P(-5,1,0),P(5,1,0),P(5,3.2,0),P(-5,3.2,0)]);house(x,-2.4,-3.6,4.2,3.4,2.6,'#d6c6a2','#a0522d',1.6);
      const c=P(0,1.2,1.4);x.save();x.translate(c[0],c[1]);x.transform(1,0.5,0,1,0,0);ell(x,0,0,15,15,'rgba(0,0,0,0)','#5a3a1e');x.lineWidth=3;x.strokeStyle='#6b4426';x.beginPath();x.arc(0,0,14,0,Math.PI*2);x.stroke();
      for(let i=0;i<8;i++){const a=i*Math.PI/4;ln(x,[0,0],[Math.cos(a)*14,Math.sin(a)*14],'#7a5530',1.6);}ell(x,0,0,2.5,2.5,'#3a2a1a');x.restore();
      for(let i=0;i<3;i++){const p=P(2.6+i*0.6,-0.4,0);ell(x,p[0],p[1]-4,3.2,4,'#d8c7a0','rgba(0,0,0,.25)');}tree(x,-4,-4,1);tree(x,3.6,4,0.9);},
    weaver(x){base(x,'#8a9650');house(x,-4.6,-4.4,4.8,3,2.2,'#d2c19c','#a85a32',1.4);
      ln(x,P(1,-3.6,0),P(1,-3.6,2.6),'#5a3a1e',1.8);ln(x,P(4.4,-3.6,0),P(4.4,-3.6,2.6),'#5a3a1e',1.8);ln(x,P(1,-3.6,2.5),P(4.4,-3.6,2.5),'#5a3a1e',1.2);
      [['#a8322a',1.3],['#2e4f8a',2.3],['#c9962e',3.3]].forEach(([c,a])=>fp(x,[P(a,-3.6,2.45),P(a+0.8,-3.6,2.45),P(a+0.8,-3.6,0.6),P(a,-3.6,0.5)],c,E));
      box(x,-1.4,0.6,0,2,1.2,1.5,'#7a5530');x.globalAlpha=0.6;for(let i=0;i<7;i++)ln(x,P(-1.3+i*0.28,1.8,1.5),P(-1.3+i*0.28,1.8,0.3),'#e8dcc0',0.6);x.globalAlpha=1;
      [['#a8322a',1.6,2],['#2e4f8a',3,2.4],['#c9962e',2.2,3.6]].forEach(([c,a,b])=>{const p=P(a,b,0);ell(x,p[0],p[1]-3,6,3,'#6b4426');x.fillStyle='#5a3a1e';x.fillRect(p[0]-6,p[1]-3,12,4);ell(x,p[0],p[1]+1,6,3,'#5a3a1e');ell(x,p[0],p[1]-3,5,2.3,c);});
      for(let i=0;i<4;i++){const p=P(-3.6+i*0.5,2.6,0);ell(x,p[0],p[1]-3,2.6,2.2,'#ece6d6');}},
    smelter(x){base(x,'#77704c');box(x,-4.4,-4.4,0,2.4,1.8,1.2,'#7a5530');const b=P(-0.5,-1,0);x.save();x.translate(b[0],b[1]);x.scale(1.5,1.5);x.translate(-b[0],-b[1]);fp(x,[[b[0]-20,b[1]],[b[0]+20,b[1]],[b[0]+11,b[1]-48],[b[0]-11,b[1]-48]],'#8d7d6a',E);
      fp(x,[[b[0]+4,b[1]],[b[0]+20,b[1]],[b[0]+11,b[1]-48],[b[0]+3,b[1]-48]],'#6c5e4e');ell(x,b[0],b[1]-48,11,3.5,'#5a4c3e');glow(x,b[0],b[1]-49,9);
      for(let i=0;i<5;i++)ln(x,[b[0]-16+i*2,b[1]-8-i*9],[b[0]+16-i*2,b[1]-8-i*9],'rgba(40,28,18,.35)',0.8);
      fp(x,[[b[0]-8,b[1]],[b[0]+6,b[1]],[b[0]+6,b[1]-12],[b[0]-1,b[1]-17],[b[0]-8,b[1]-12]],'#2a1408');glow(x,b[0]-1,b[1]-6,16);smoke(x,b[0],b[1]-58);x.restore();
      let p=P(2.6,2.6,0);ell(x,p[0],p[1]-3,14,6,'#1e1a18');ell(x,p[0]-3,p[1]-6,8,3,'#2e2a26');stones(x,-3,2.8,10,'#8a4a34');tree(x,4,-4,0.9);},
    smith(x){base(x,'#7c7a4e');for(const[a,b]of[[-4,-4],[1.5,-4],[-4,0],[1.5,0]])ln(x,P(a,b,0),P(a,b,2.4),'#5a3a1e',2.4);
      roof(x,-4.2,-4.2,2.4,5.9,4.4,1.3,'#8a5a32','#a07040');box(x,-3.6,-3.6,0,2,1.6,1.1,'#7e7468');glow(x,P(-2.6,-2.8,1.2)[0],P(-2.6,-2.8,1.2)[1],18);
      let p=P(0,-1.4,0);fp(x,[[p[0]-8,p[1]-9],[p[0]+9,p[1]-9],[p[0]+5,p[1]-6],[p[0]+3,p[1]-6],[p[0]+3,p[1]],[p[0]-3,p[1]],[p[0]-3,p[1]-6],[p[0]-6,p[1]-6]],'#2c2a2a');
      for(let i=0;i<12;i++)ell(x,p[0]+rnd()*20-10,p[1]-10-rnd()*14,0.9,0.9,'#ffd27a');
      for(let i=0;i<5;i++){const q=P(3.2,-2.6+i*0.6,0);ln(x,[q[0],q[1]],[q[0]+1,q[1]-20],'#cfd4da',1.6);ln(x,[q[0]-3,q[1]-5],[q[0]+3,q[1]-5],'#8a6a3a',1.4);}
      ln(x,P(2.8,-3,1.6),P(2.8,0.2,1.6),'#5a3a1e',1.4);stones(x,-2.6,3,6,'#3a3634');tree(x,4,3.6,0.9);},
    scriptorium(x){base(x,'#8a9452');shadow(x,-4.6,-4.6,6,3.4);box(x,-4.6,-4.6,0,6,3.4,2.8,'#ddd2ba');
      for(let i=0.8;i<5.6;i+=1.5){const q=[P(-4.6+i,-1.2,1),P(-4.6+i+0.6,-1.2,1),P(-4.6+i+0.6,-1.2,2),P(-4.6+i+0.3,-1.2,2.3),P(-4.6+i,-1.2,2)];fp(x,q,'#2a1a10');}
      roof(x,-4.6,-4.6,2.8,6,3.4,1.5,'#5a6470','#ddd2ba');box(x,1.6,-4.4,0,1.6,1.6,5,'#d6cab0');fp(x,[P(1.6,-2.8,5),P(3.2,-2.8,5),P(3.2,-4.4,5),P(1.6,-4.4,5),P(2.4,-3.6,6.6)],'#4e5864',E);
      for(let k=0;k<3;k++){const a=-3.4+k*2;ln(x,P(a,1.4,0),P(a,1.4,1.8),'#5a3a1e',1.4);ln(x,P(a+1.4,1.4,0),P(a+1.4,1.4,1.8),'#5a3a1e',1.4);fp(x,[P(a+0.15,1.4,1.65),P(a+1.25,1.4,1.65),P(a+1.25,1.4,0.35),P(a+0.15,1.4,0.35)],'#efe4c6',E);}
      for(let i=0;i<5;i++){const p=P(1.6+rnd()*2,2.8+rnd()*1.4,0);x.save();x.translate(p[0],p[1]-2);x.rotate(rnd()*0.6-0.3);ell(x,0,0,7,2.2,'#e8dcb8','rgba(80,60,30,.5)');x.restore();}tree(x,3.8,3.8,0.9);}
  };
  function bld(k,e0){if(k==='schiess')k='barracks';else if(k==='stall')k='stud';else if(k==='werkst')k=ep()>=3?'hochofen':'tischlerei';try{const u=bPkImg(k);if(u)return u;}catch(e){}try{const ks=bCtxPlayer();bc2Need(ks);for(const q of ks)for(const r of(BCUL_FB[q]||[]))bc2Need([r]);for(const q of ks)if(BIMG_CUL.has(k+'_'+q)&&BCUL[k+'_'+q])return BCUL[k+'_'+q];
    // Rückfall auf einen benachbarten Kulturkreis statt auf das europäische Bild (Habescha zeigte sonst fast nur europäische Gebäude)
    for(const q of ks)for(const r of (BCUL_FB[q]||[]))if(BIMG_CUL.has(k+'_'+r)&&BCUL[k+'_'+r])return BCUL[k+'_'+r];}catch(e){}{const e=e0!=null?e0:(typeof S!=='undefined'&&S?ep():0);if(e>0){for(let x=e;x>=1;x--)if(BIMGE.has(k+'_e'+x))return'img/b_'+k+'_e'+x+'.webp';}}if(BIMG[k])return BIMG[k];if(!SCN[k])return'';const key='b:'+k;if(cache.has(key))return cache.get(key);
    let url='';try{const c=mkc(),x=c.getContext('2d');seed=[...k].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%2147483647||7;bg(x);SCN[k](x);finish(x);url=c.toDataURL('image/png');}catch(e){}
    cache.set(key,url);return url;}

  /* ---------- Einheiten-Porträts ---------- */
  const SKIN='#d29c74',STEEL='#aab2bc',BRZ='#bf8d3c',WOOD='#6b4a2a';
  function shieldPath(x,kind,cx,cy){x.beginPath();
    if(kind==='round'){x.arc(cx,cy,23,0,Math.PI*2);return[cx-23,cy-23,46,46];}
    if(kind==='buckler'){x.arc(cx,cy,12,0,Math.PI*2);return[cx-12,cy-12,24,24];}
    if(kind==='scutum'){x.roundRect?x.roundRect(cx-15,cy-27,30,54,6):x.rect(cx-15,cy-27,30,54);return[cx-15,cy-27,30,54];}
    if(kind==='oval'){x.ellipse(cx,cy,16,27,0,0,Math.PI*2);return[cx-16,cy-27,32,54];}
    if(kind==='kite'){x.moveTo(cx-16,cy-24);x.quadraticCurveTo(cx,cy-30,cx+16,cy-24);x.quadraticCurveTo(cx+16,cy+4,cx,cy+32);x.quadraticCurveTo(cx-16,cy+4,cx-16,cy-24);return[cx-16,cy-28,32,60];}
    if(kind==='pelte'){x.moveTo(cx-15,cy-12);x.quadraticCurveTo(cx,cy-4,cx+15,cy-12);x.quadraticCurveTo(cx+13,cy+14,cx,cy+16);x.quadraticCurveTo(cx-13,cy+14,cx-15,cy-12);return[cx-15,cy-14,30,30];}
    return null;}
  function shield(x,kind,cx,cy,o){x.save();const bb=shieldPath(x,kind,cx,cy);if(!bb){x.restore();return;}x.closePath();x.save();x.clip();
    try{x.translate(bb[0],bb[1]);HER.paint(x,o.pid,o.col,bb[2],bb[3]);}catch(e){x.fillStyle=o.col;x.fillRect(0,0,bb[2],bb[3]);}x.restore();
    shieldPath(x,kind,cx,cy);x.lineWidth=2.6;x.strokeStyle=o.e===0?BRZ:'#3a2a1a';x.stroke();
    const g=x.createRadialGradient(cx-8,cy-10,2,cx,cy,30);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(0,0,0,.3)');shieldPath(x,kind,cx,cy);x.fillStyle=g;x.fill();
    if(kind!=='kite'&&kind!=='pelte')ell(x,cx,cy,4,4,o.e===0?BRZ:'#8a8a8a','rgba(0,0,0,.4)');x.restore();}
  function helmet(x,o){const e=o.e,r=o.role,hy=-84;
    if(o.light){if(e<=1){ln(x,[-9,hy-2],[9,hy-2],o.col,2.5);}else if(e===4){fp(x,[[-9,hy-3],[9,hy-3],[11,hy-8],[-11,hy-8]],'#2a2420');ell(x,0,hy-8,11,3,'#3a332c');}else{ell(x,0,hy-5,10,5,'#5a4a3a');}return;}
    if(e===0){ell(x,0,hy-3,10.5,9.5,BRZ);fp(x,[[-10.5,hy-2],[-10.5,hy+8],[-6,hy+8],[-6,hy]],BRZ);fp(x,[[10.5,hy-2],[10.5,hy+8],[6,hy+8],[6,hy]],BRZ);ell(x,-3,hy-7,3,2,'rgba(255,240,200,.45)');
      if(r!=='missile'){x.beginPath();x.moveTo(-12,hy-10);x.quadraticCurveTo(0,hy-30,14,hy-6);x.quadraticCurveTo(2,hy-20,-12,hy-10);x.fillStyle=o.elite?'#e8e0d0':'#a8281e';x.fill();}}
    else if(e===1){fp(x,[[-10,hy],[10,hy],[0,hy-18]],STEEL,'#555');ln(x,[0,hy-18],[0,hy],'#c9a24a',1.5);ln(x,[-10,hy],[10,hy],'#c9a24a',2);ln(x,[0,hy],[0,hy+7],STEEL,2.4);}
    else if(e===2){if(r==='sword'||o.cav||o.elite){fp(x,[[-10,hy-12],[10,hy-12],[10,hy+9],[-10,hy+9]],STEEL,'#555');ln(x,[-8,hy+1],[8,hy+1],'#1a1410',2);ln(x,[0,hy-12],[0,hy+9],'#8a929a',1.4);}
      else if(r==='missile'){ell(x,0,hy-2,15,3,STEEL,'#555');ell(x,0,hy-6,9,7,STEEL);}else{ell(x,0,hy-4,10.5,9,STEEL);ln(x,[0,hy-2],[0,hy+8],STEEL,2.6);}}
    else if(e===3){ell(x,0,hy-4,10,7,STEEL);x.beginPath();x.moveTo(-17,hy-2);x.quadraticCurveTo(0,hy-4,17,hy-2);x.quadraticCurveTo(14,hy-12,10,hy-5);x.lineTo(-10,hy-5);x.quadraticCurveTo(-14,hy-12,-17,hy-2);x.fillStyle=STEEL;x.fill();
      fp(x,[[-6,hy-10],[6,hy-10],[0,hy-20]],'#c4cad2');if(o.elite)ell(x,8,hy-14,3,6,'#e8e0d0');}
    else{if(r==='sword'){ell(x,0,hy-10,12,15,'#1a1612');}else{fp(x,[[-10,hy+1],[10,hy+1],[11,hy-17],[-11,hy-17]],'#1e1a18');ln(x,[-10,hy],[10,hy],'#111',2.5);ell(x,0,hy-6,3,3,'#d8b04a');ell(x,2,hy-22,2.6,6,o.elite?'#e8e0d0':'#b8282a');}}}
  function torso(x,o){const e=o.e,c=o.col;
    fp(x,[[-14,-72],[14,-72],[12,-40],[-12,-40]],e===4?c:sh(c,0.95));
    if(e===0){if(o.role!=='missile'){fp(x,[[-14,-72],[14,-72],[12,-46],[-12,-46]],o.elite?BRZ:'#e6dcc0','rgba(0,0,0,.3)');ln(x,[0,-70],[0,-48],'rgba(0,0,0,.18)',1);}
      for(let i=-12;i<12;i+=4)fp(x,[[i,-42],[i+3.4,-42],[i+3.4,-30],[i,-30]],o.role==='missile'?sh(c,0.9):'#d8cdb0','rgba(0,0,0,.25)');}
    else if(e===1||e===2){fp(x,[[-14,-72],[14,-72],[13,-34],[-13,-34]],'#868a90');x.globalAlpha=0.3;for(let yy=-70;yy<-36;yy+=3)ln(x,[-13,yy],[13,yy],'#3a3e44',0.8);x.globalAlpha=1;
      if(e===2)fp(x,[[-11,-70],[11,-70],[12,-32],[-12,-32]],c,'rgba(0,0,0,.3)');else fp(x,[[-13,-40],[13,-40],[14,-30],[-14,-30]],c);ln(x,[-13,-44],[13,-44],'#5a3a1e',3);}
    else if(e===3){fp(x,[[-14,-40],[14,-40],[15,-30],[-15,-30]],sh(c,0.8));if(o.role!=='missile'){fp(x,[[-12,-71],[12,-71],[10,-42],[0,-38],[-10,-42]],STEEL,'#555');ell(x,-4,-62,3,6,'rgba(255,255,255,.35)');}}
    else{ln(x,[-12,-70],[10,-42],'#efeae0',3.5);ln(x,[12,-70],[-10,-42],'#efeae0',3.5);fp(x,[[-14,-44],[14,-44],[16,-30],[-16,-30]],c);fp(x,[[-4,-72],[4,-72],[0,-64]],'#efeae0');}}
  function legs(x,o){const e=o.e;
    const lc=e===0?SKIN:e===1?'#5a4a3a':e===2?'#7d7f84':e===3?sh(o.col,0.75):'#ece6da';
    fp(x,[[-10,-34],[-2,-34],[-3,-2],[-9,-2]],lc,'rgba(0,0,0,.3)');fp(x,[[2,-34],[10,-34],[9,-2],[3,-2]],lc,'rgba(0,0,0,.3)');
    if(e===0&&o.role!=='missile'){fp(x,[[-10,-20],[-3,-20],[-3,-4],[-9,-4]],BRZ);fp(x,[[3,-20],[10,-20],[9,-4],[3,-4]],BRZ);}
    if(e===4){fp(x,[[-10,-14],[-3,-14],[-3,-2],[-9,-2]],'#1e1a18');fp(x,[[3,-14],[10,-14],[9,-2],[3,-2]],'#1e1a18');}
    ell(x,-6,-1,5,2.4,'#2a1c12');ell(x,6,-1,5,2.4,'#2a1c12');}
  function head(x,o){ell(x,0,-80,8.5,9.5,SKIN);ell(x,3,-78,2,3,'rgba(120,60,30,.25)');if(o.e===0&&o.role!=='missile')ell(x,0,-73,6,3.5,'#5a3a24');}
  function spear(x,o,len){const t=-50-len;ln(x,[18,4],[18,t],WOOD,o.e===3?2.4:3);fp(x,[[15,t+2],[21,t+2],[18,t-12]],STEEL,'#555');}
  function sword(x,o){ln(x,[14,-62],[24,-58],sh(o.col,0.85),6);ln(x,[25,-58],[38,-98],'#d8dde2',3.6);ln(x,[20,-60],[30,-55],'#8a6a3a',2.4);}
  function gun(x,o,bay){ln(x,[-8,-40],[30,-104],WOOD,4);ln(x,[6,-64],[32,-108],'#555b62',2);if(bay)ln(x,[32,-108],[38,-124],'#cfd4da',1.6);ell(x,-8,-40,3,4,WOOD);}
  function bow(x){x.beginPath();x.moveTo(22,-104);x.quadraticCurveTo(44,-66,22,-28);x.strokeStyle='#5a3a1e';x.lineWidth=3;x.stroke();ln(x,[22,-104],[22,-28],'#e8dcc0',0.8);ln(x,[22,-66],[46,-66],'#8a6a3a',1.2);}
  function xbow(x){ln(x,[-6,-58],[30,-58],WOOD,4);x.beginPath();x.moveTo(26,-74);x.quadraticCurveTo(32,-58,26,-42);x.strokeStyle='#555';x.lineWidth=2.5;x.stroke();}
  function sling(x){ln(x,[14,-62],[30,-96],'#8a6a3a',1.4);ell(x,30,-98,3,3,'#5a3a1e');}
  function javelins(x){for(let i=0;i<3;i++)ln(x,[14+i*3,6],[22+i*3,-112],WOOD,2);for(let i=0;i<3;i++)fp(x,[[20+i*3,-110],[24+i*3,-110],[22+i*3,-120]],STEEL);}
  function arm(x,o,to){ln(x,[11,-68],to,o.e===0?SKIN:o.e===4?o.col:sh(o.col,0.85),6);ell(x,to[0],to[1],3.4,3.4,SKIN);}
  function figure(x,o){ell(x,0,0,22,5,'rgba(0,0,0,.35)');const r=o.role,e=o.e,nm=o.name||'';
    let sk=null;if(r==='spear')sk=e===0?'round':e===1?'oval':e===2?'kite':null;else if(r==='sword')sk=e===0?(o.f==='rom'?'scutum':'oval'):e===1?'round':e===2?'kite':e===3?'buckler':null;else if(r==='missile'&&e===0&&!/bogen/i.test(nm))sk='pelte';
    if(r==='spear'){if(e===4)gun(x,o,true);else spear(x,o,e===3?150:e===0&&/phalang/i.test(nm)?140:76);}
    else if(r==='missile'){if(e>=3)gun(x,o,false);}
    legs(x,o);torso(x,o);head(x,o);helmet(x,o);
    if(r==='sword'){if(e===4)gun(x,o,true);else sword(x,o);}
    if(r==='missile'){if(e===0)(/bogen/i.test(nm)?bow(x):/schleuder/i.test(nm)?sling(x):javelins(x));else if(e===1)bow(x);else if(e===2)xbow(x);}
    if(r==='spear'&&e!==4)arm(x,o,[18,-50]);
    if(sk)shield(x,sk,-10,sk==='round'?-54:-52,o);else if(r!=='sword'||e===4)arm(x,Object.assign({},o),[e>=3&&r!=='spear'?6:-12,-50]);}
  function rider(x,o){x.save();x.translate(0,-30);
    torso(x,Object.assign({},o,{role:'sword'}));head(x,o);helmet(x,Object.assign({},o,{cav:true}));
    if(o.e<=2){ln(x,[-30,-40],[60,-92],WOOD,3);fp(x,[[57,-94],[62,-88],[66,-98]],STEEL);arm(x,o,[14,-52]);}else{sword(x,o);}
    if(o.e<=2)shield(x,o.e===2?'kite':'round',-12,-54,Object.assign({},o,{}));x.restore();}
  function cav(x,o){x.save();x.translate(0,0);ell(x,0,0,46,7,'rgba(0,0,0,.35)');
    if(/elefant/i.test(o.name||'')){const g='#7c7a76';for(const lx of[-26,-12,14,28])fp(x,[[lx-6,-46],[lx+6,-46],[lx+6,0],[lx-6,0]],sh(g,0.85));ell(x,0,-58,44,28,g);ell(x,34,-70,16,18,g);ell(x,26,-70,12,17,sh(g,0.82));
      x.beginPath();x.moveTo(46,-66);x.quadraticCurveTo(58,-40,48,-14);x.strokeStyle=g;x.lineWidth=7;x.lineCap='round';x.stroke();ln(x,[42,-58],[58,-50],'#f0e8d8',3);
      fp(x,[[-24,-84],[18,-84],[16,-110],[-22,-110]],o.col,E);fp(x,[[-30,-82],[24,-82],[22,-76],[-28,-76]],sh(o.col,0.7));ln(x,[-2,-110],[-2,-140],WOOD,2);for(const sx of[-14,8])x.save(),x.translate(sx,-100),x.scale(0.5,0.5),head(x,o),helmet(x,o),x.restore();x.restore();return;}
    const hc=o.e===4?'#3a2a20':o.elite?'#e0d6c4':'#6a3e22';
    for(const lx of[-28,-18,18,28])ln(x,[lx,-30],[lx+(lx>0?4:-4),-2],sh(hc,0.75),5);
    ell(x,0,-40,36,15,hc);fp(x,[[24,-48],[38,-82],[50,-86],[54,-76],[36,-38]],hc);ell(x,49,-80,10,6,hc);ln(x,[30,-56],[40,-84],sh(hc,0.45),4);ln(x,[-36,-42],[-46,-14],sh(hc,0.45),5);
    fp(x,[[-18,-52],[14,-52],[16,-28],[-20,-28]],o.col,E);ell(x,-6,-50,6,3,'#5a3a1e');
    fp(x,[[-6,-46],[2,-46],[0,-18],[-6,-18]],o.e===0?SKIN:o.e===4?'#ece6da':'#5a4a3a');ell(x,-3,-16,4,2,'#2a1c12');
    rider(x,o);x.restore();}
  function art(x,o){ell(x,-6,0,52,7,'rgba(0,0,0,.35)');fp(x,[[-48,-14],[20,-26],[24,-18],[-44,-4]],'#5a3a1e',E);
    x.save();x.translate(-4,-36);x.rotate(-0.18);fp(x,[[-46,-8],[50,-6],[50,6],[-46,9]],o.e===3?BRZ:'#3c3c3e',E);ell(x,50,0,3,6.5,'#1a1a1a');ell(x,-48,0,6,9,o.e===3?sh(BRZ,0.8):'#2a2a2c');ln(x,[-40,-6],[44,-5],'rgba(255,255,255,.25)',1.4);x.restore();
    for(const wx of[-14])x.save(),ell(x,wx,-16,17,17,'rgba(0,0,0,0)'),x.beginPath(),x.arc(wx,-16,16,0,Math.PI*2),x.strokeStyle='#4a2e18',x.lineWidth=4,x.stroke(),[0,1,2,3,4,5].forEach(i=>{const a=i*Math.PI/3;ln(x,[wx,-16],[wx+Math.cos(a)*15,-16+Math.sin(a)*15],'#5a3a1e',2);}),x.restore();
    for(let i=0;i<4;i++)ell(x,-50+i*7,-4,3.4,3.4,'#222');
    x.save();x.translate(48,4);x.scale(0.72,0.72);figure(x,Object.assign({},o,{role:'missile',light:true}));ln(x,[-10,-56],[-34,-86],WOOD,3);x.restore();}
  const UIMGS={},UNIT_IMG_LIST=[...SP_IMGS.map(k=>'u_sp_'+k),'u_e0_spear','u_e0_sword','u_e0_cav','u_e0_missile','u_e1_spear','u_e1_sword','u_e1_missile','u_e1_cav','u_e2_spear','u_e2_sword','u_e2_missile','u_e2_cav','u_e3_spear','u_e3_sword','u_e3_missile','u_e3_cav','u_e3_art','u_e4_spear','u_e4_sword','u_e4_missile','u_e4_cav','u_e4_art','u_elefant','u_kamel','u_jaguar','u_inka','u_sowar'];
  let uiT=null;
  // Typenbilder liegen gesammelt in einem Bogen (img/u_sheet.webp, 8 Spalten zu 192 px), das spart Dateien
  const U_SHEET=['schleud','hoplit','phalanx','legion','langschw','falx','leichtr','harch','wagen','torsion','foeder','varanger','speerwall','husk','berserker','kata','nubbow','bombarde','hellebarde','pikenier','lang','mamluk','ghazi','armbr','ritter','ulan','haubitze','speermil','jaeger','voltig','husar','garde','feldkan','grenad','tercio','dragoner','kuerass','bogen','sergeant','feudal','landsk','janits','speerw','kosak','evocati','manipel','paladin','sachs','socii','heerbann','scara','numid','scutar','libyer','balear','germreit','streitw','himkav','khurasani','baske','bondi','fyrd','machimoi','soldurii','aksumsp','habbog','auxreit','langobr','galater','halqa','templer','mongbog','chinkat','mandinka','malibog','balestr','condott','sipahi','azab','topcu','conquist','chasseur','kontin','rajput','inkakeule','minute','mansab','tlaxcal','arkebus','sepoy','atlatl','adlerkr','mongpanz','naffat','comreit','waldkr','mapureit','mapulanz','guecha','orejon','tarbog','holkan','elef2','samurai','chinarmbr'].map(k=>'u_sp_'+k);
  const uiDone=()=>{for(const ck of[...cache.keys()])if(ck.startsWith('u:'))cache.delete(ck);clearTimeout(uiT);uiT=setTimeout(()=>{try{if(S&&!BATTLE)renderSheet();}catch(e){}},300);};
  if(typeof Image!=='undefined'){for(const k of UNIT_IMG_LIST){if(U_SHEET.includes(k))continue;const I=new Image();I.onload=uiDone;I.src='img/'+k+'.webp';UIMGS[k]=I;}
    const SH=new Image();SH.onload=()=>{U_SHEET.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(SH,(i%8)*192,Math.floor(i/8)*192,192,192,0,0,192,192);c.complete=true;c.naturalWidth=192;UIMGS[k]=c;});uiDone();};SH.src='img/u_sheet.webp';}
  // v409: Bilder aus den Schlachtfiguren (img/u_sheet2.webp, 14 Spalten zu 192 px): jedes Volk zeigt auf der Karte, was auch im Feld steht
  const U_S2='A1_eques A1_hastatus A1_legion A1_triarius A1_veles A2_beduine A2_beduine_k A2_libysch A2_numidisch A3_iberisch A4_balearisch A6_adlig A6_falx A6_keltisch A6_nackt A6_plaenkler A6_reiter A6_speer A7_hellenistisch A7_hetairos A7_hoplit A7_machimoi A7_phalangit A7_toxotes A8_aksum A8_nubisch A9_skythe M1_berserker M1_bogen M1_heerbann M1_huskarl M1_panzerreiter M2_armbrust M2_hellebarde M2_knecht M2_langbogen M2_pike M2_ritter M2_sergeant M2_templer M3_ar_bogen M3_ar_reiter M3_ar_schwert M3_ar_speer M3_kataphrakt M3_mamluk M3_skutatos M3_st_bogen M3_st_lanze M3_st_speer M3_thematen M3_toxotes M4_af_bogen M4_af_reiter M4_af_schwert M4_af_speer M4_tuareg M4_tuareg_k N1_ar_musket N1_as_musket N1_fluegelhusar N1_janitschar N1_karolin N1_kizil N1_kosak N1_landsknecht N1_musketier N1_reiter N1_rodela N1_sipahi N1_strelitze N2_bey N2_grenadier N2_guerilla N2_hochland N2_husar N2_jaeger N2_kontin N2_kuerass N2_linie N2_nizam N2_reiter N2_sepoy O1_ashigaru O1_cn_armbrust O1_cn_dao O1_cn_reiter O1_cn_speer O1_jp_bogen O1_jp_reiter O1_jp_sohei O1_jp_speer O1_jp_tachi O1_kr_bogen O1_kr_hwarang O1_kr_schwert O1_kr_speer O1_qing_reiter O1_qing_schwert O1_qing_speer R1_comitat R1_speer S1_in_bogen S1_in_reiter S1_in_schwert S1_in_speer S1_mansab S2_kris S2_so_bogen S2_so_reiter S2_so_schwert S2_so_speer S2_viet U1_az_adler U1_az_jaguar U1_az_schwert U1_az_speer U1_az_wurf U1_in_keule U1_in_schleuder U1_in_speer U1_pl_bogen U1_pl_keule U1_pl_muskete U1_pl_reiter U1_pl_speer W_cn W_ind W_kelt W_kyr M1_krieger M1_franke'.split(' '),US2={};let SH2=null;const s2Lade=()=>{if(SH2||typeof Image==='undefined')return;SH2=new Image();SH2.onload=()=>{U_S2.forEach((k,i)=>US2[k]=i);uiDone();};SH2.src='img/u_sheet2.webp';};
  const figBild=(f,role,name,vk)=>{try{if(role==='art'||!S)return null;const cu=facCul(f),e=ep();if(vk?SP_IMGS.includes(vk)&&vk!=='machimoi'&&!(/^(speermil|bogen|leichtr|armbr|aufg_)/.test(vk)&&!/latein|griech|german|kelt|brit|nord|iber|slaw|thrak/.test(cu)):e!==1&&/latein|griech/.test(cu)||(e>1||e===1&&/nord|slaw/.test(cu))&&/german|kelt|brit|nord|iber|slaw/.test(cu))return null;s2Lade();const k=KF.figur(f,role,vk);if(!k||US2[k]==null)return null;const i=US2[k],c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(SH2,(i%14)*192,(i/14|0)*192,192,192,0,0,192,192);c.q=k;return c;}catch(err){return null;}};
  // Neue Welt ohne Feuerwaffen: keine europäischen Musketen- oder Ritterbilder
  const indImgKey=(f,role,e)=>{try{if(e<3||!S||facCul(f)!=='indigen'||(S.fac[f]&&S.fac[f].gun&&role==='missile'))return null;const p=facPid(f),meso=['azteken','maya','tarasken'].includes(p),and=['inka','chimu','chanka','colla','quitu','muisca'].includes(p);
    if(role==='missile')return meso?'u_sp_atlatl':'u_sp_bogen';if(role==='sword')return and?'u_sp_inkakeule':meso?'u_sp_adlerkr':'u_e0_sword';if(role==='spear')return and?'u_inka':meso?'u_jaguar':'u_e0_spear';return null;}catch(e){return null;}};
  // Einheitenbilder aus Bildpaketen (Asien, Amerika, Deutschland, Habescha) – nach Name, sonst nach Volk
  const UPK=[[/Ashigaru/,'oa_jp_u_ashigaru'],[/Berittene Samurai/,'oa_jp_u_reiter'],[/Sōhei|Kriegermönch/,'oa_jp_u_sohei'],[/Ming-Musketier/,'oa_cn_u_ming'],[/Feuerlanzen/,'oa_cn_u_feuerlanze'],[/Tang-Panzerreiter/,'oa_cn_u_tangreiter'],
    [/Mongolische Bogenreiter/,'oa_mn_u_bogenreiter'],[/Mongolische Lanzenreiter|Ordo-Panzerreiter/,'oa_mn_u_lanzer'],[/Joseon-Bogensch/,'oa_kr_u_bogen'],[/Khmer-Krieger/,'oa_sa_u_khmer'],[/Kris-Kämpfer/,'oa_sa_u_kris'],
    [/Tlaxcalteken/,'av_u_tlaxcala'],[/Inka-Schleuderer/,'u_sp_inkaschl'],[/Moche/,'av_u_moche'],[/Teotihuac/,'av_u_teo'],[/Mississippi|Cahokia/,'av_u_cahokia']];
  const upkKey=(f,role,name,e)=>{try{const n=(name||'').replace(/ \(Veteranen\)$/,'');for(const[r,k]of UPK)if(r.test(n))return k;const cu=facCul(f),p=facPid(f);
    if(cu==='germanisch'&&/Landsknecht/.test(n))return'de_u_landsknecht';if(cu==='germanisch'&&/Grenadier/.test(n))return'de_u_grenadier';
    if(cu==='habescha'){if(role==='cav')return'hb_u_lanzenreiter';if(role==='spear')return'hb_u_schildtraeger';}
    if(['majapahit','sunda','srivijaya','mataram'].includes(p)&&role==='spear')return'oa_sa_u_majapahit';if(role==='art'&&(e===1||e===2)){const v=VKEY[n];if(!v||v==='chinkat')return'u_art_e'+e;}/* Bombarden und Torsionsgeschütze behalten ihr eigenes Bild (Moritz 28.12.) */}catch(err){}return null;};
  const upkImg=(f,role,name,e)=>{const k=upkKey(f,role,name,e);if(!k)return null;if(!UIMGS[k]){if(PKU[k]){const I=new Image();I.onload=uiDone;I.src=PKU[k];UIMGS[k]=I;}else{pkUrl(k);return null;}}const I=UIMGS[k];return I.complete&&I.naturalWidth?I:null;};
  const pkUnits=p=>{for(const k of PKREG[p]||[])if(/(^u_|_u_)/.test(k)&&PKU[k]&&!UIMGS[k]){const I=new Image();I.onload=uiDone;I.src=PKU[k];UIMGS[k]=I;}};
  const uimg=(e,role)=>{const I=UIMGS[`u_e${e}_${role}`];return I&&I.complete&&I.naturalWidth?I:null;};
  function badge(x,o){x.save();x.beginPath();x.moveTo(140,124);x.lineTo(184,124);x.lineTo(184,150);x.quadraticCurveTo(184,174,162,186);x.quadraticCurveTo(140,174,140,150);x.closePath();
    x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=6;x.fillStyle='#1c140c';x.fill();x.shadowBlur=0;x.save();x.clip();try{x.translate(140,124);HER.paint(x,o.pid,o.col,44,62);}catch(err){x.fillStyle=o.col;x.fillRect(0,0,44,62);}x.restore();
    x.lineWidth=2.5;x.strokeStyle='#d8b06a';x.stroke();x.restore();}
  function unit(f,role,e,name,elite,karte){e=clamp(e|0,0,4);const vk=VKEY[(name||'').replace(/ \(Veteranen\)$/,'')],sk=vk&&SP_IMGS.includes(SP_WIE[vk]||vk)?'u_sp_'+(SP_WIE[vk]||vk):/elefant/i.test(name||'')?'u_elefant':/kamel/i.test(name||'')?'u_kamel':/jaguar|adlerkrieger|holkan/i.test(name||'')?'u_jaguar':/sowar/i.test(name||'')?'u_sowar':/keulenkrieger|schleuderer|orejones/i.test(name||'')&&facPid(f)==='inka'?'u_inka':indImgKey(f,role,e),SI=sk&&UIMGS[sk],PKI=upkImg(f,role,name,e),FB=PKI||e!==ep()||SP_WIE[vk]?null:figBild(f,role,name,vk),I=PKI||FB||(sk?(SI&&SI.complete&&SI.naturalWidth?SI:null):uimg(e,role));const key=`u:${karte?'k:':''}${f}:${role}:${e}:${elite?1:0}:${name}:${I?1:0}${FB?FB.q:''}`;if(cache.has(key))return cache.get(key);
    if(I){let url='';try{const c=mkc(),x=c.getContext('2d');x.drawImage(I,0,0,W,W);const col=FACTIONS[f]?FACTIONS[f].color:'#888888';if(karte){x.save();x.translate(96,4);x.scale(.68,.68);x.translate(-162,-124);badge(x,{pid:facPid(f),col});x.restore();}else badge(x,{pid:facPid(f),col});if(elite){x.strokeStyle='rgba(232,196,110,.95)';x.lineWidth=5;x.strokeRect(2.5,2.5,W-5,W-5);}url=c.toDataURL('image/webp',0.85);if(!url.startsWith('data:image/webp'))url=c.toDataURL('image/jpeg',0.86);}catch(err){url='';}
      if(url){cache.set(key,url);return url;}}
    let url='';try{const c=mkc(),x=c.getContext('2d');seed=([...key].reduce((a,ch)=>a*31+ch.charCodeAt(0),11)%2147483646)+1;
      bg(x,['#6a4a2c','#5a4630','#4e4a3c','#5a4a3a','#565046'][e]);
      const g=x.createLinearGradient(0,120,0,W);g.addColorStop(0,'rgba(70,58,34,0)');g.addColorStop(0.25,'#4a3c24');g.addColorStop(1,'#241a10');x.fillStyle=g;x.fillRect(0,120,W,72);
      for(let i=0;i<60;i++){const px=rnd()*W,py=135+rnd()*55;ln(x,[px,py],[px+rnd()*3-1.5,py-4-rnd()*5],rnd()<0.5?'rgba(120,130,60,.5)':'rgba(70,80,40,.5)',1);}
      const col=FACTIONS[f]?FACTIONS[f].color:'#888888',o={f,role,e,col,pid:facPid(f),elite,name};
      if(role==='art'){x.save();x.translate(92,184);x.scale(1.25,1.25);art(x,o);x.restore();}
      else if(role==='cav'){const bk=mkc(),bx=bk.getContext('2d');bx.translate(46,150);bx.scale(0.8,0.8);cav(bx,o);bx.globalCompositeOperation='source-atop';bx.setTransform(1,0,0,1,0,0);bx.fillStyle='rgba(28,18,10,.5)';bx.fillRect(0,0,W,W);x.drawImage(bk,0,0);
        x.save();x.translate(84,188);x.scale(1.22,1.22);cav(x,o);x.restore();}
      else{const bk=mkc(),bx=bk.getContext('2d');for(const[px,py]of[[44,150],[150,150]]){bx.save();bx.translate(px,py);bx.scale(1.0,1.0);figure(bx,o);bx.restore();}
        bx.globalCompositeOperation='source-atop';bx.fillStyle='rgba(28,18,10,.5)';bx.fillRect(0,0,W,W);x.drawImage(bk,0,0);
        x.save();x.translate(96,190);x.scale(1.38,1.38);figure(x,o);x.restore();}
      finish(x);if(elite){x.strokeStyle='rgba(232,196,110,.9)';x.lineWidth=4;x.strokeRect(2,2,W-4,W-4);}url=c.toDataURL('image/png');}catch(err){console.warn('PIC',err);}
    cache.set(key,url);return url;}
  function ukey(f,role,e,name){e=clamp(e|0,0,4);const k=upkKey(f,role,name,e);if(k)return k;if(/elefant/i.test(name||''))return'u_elefant';if(/kamel/i.test(name||''))return'u_kamel';const q=indImgKey(f,role,e);return q&&PKOF['x_'+q]?q:`u_e${e}_${role}`;}
  const B_BILD={stall:()=>'stud',werkst:e=>e>=3?'hochofen':'tischlerei'};
  function bkeys(k,e0){if(B_BILD[k])k=B_BILD[k](e0!=null?e0:ep());const L=[];try{const ks=bCtxPlayer();for(const q of ks)L.push(k+'_'+q);for(const q of ks)for(const r of(BCUL_FB[q]||[]))L.push(k+'_'+r);}catch(e){}for(let x=e0!=null?e0:ep();x>=1;x--)L.push('b_'+k+'_e'+x);L.push(k);return L;}
  return{figur:(f,r)=>!!figBild(f,r,'',null),bld,unit,pkUnits,ukey,bkeys};
})();
const trenn=s=>s.replace(/([a-zäöüß]{4})(schützen|kämpfer|reiter|krieger|träger|schleuderer|wagen|infanterie|garde|jäger|elefanten|bogenschützen|pura|legion)/g,'$1\u00AD$2').replace(/([a-zäöüß]{4})(schützen|kämpfer|reiter|krieger|träger|schleuderer|wagen|infanterie|garde|jäger|elefanten|bogenschützen|pura|legion)/g,'$1\u00AD$2');   // Trennstellen für schmale Karten
function bImgP(P,k,cls){return bImg(k,cls,bOld(P,k)?P.bep[k]:null);}
function bImg(k,cls,e){const u=PIC.bld(k,e);return u?`<img class="${cls||'bimg'}" src="${u}" alt="" loading="lazy">`:'';}
function uImg(f,role,e,name,elite,cls){const u=PIC.unit(f,role,e,name,elite);return u?`<img class="${cls||'uimg'}" src="${u}" alt="">`:'';}

