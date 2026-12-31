/* ===================== WARENWIRTSCHAFT (Rohstoffe, Betriebe, Bedarf) ===================== */
const GOODS={
  getreide:{n:'Getreide',i:'🌾',p:1,food:1},fisch:{n:'Fisch',i:'🐟',p:2,food:1.2},brot:{n:'Brot',i:'🍞',p:3,food:1.6},
  holz:{n:'Holz',i:'🪵',p:1},stein:{n:'Stein',i:'🪨',p:1},erz:{n:'Erz',i:'⛏️',p:2},metall:{n:'Metall',i:'🔩',p:4},waffen:{n:'Waffen',i:'⚔️',p:6},
  wolle:{n:'Wolle',i:'🐑',p:1},tuch:{n:'Tuch',i:'🧵',p:4},wein:{n:'Wein und Öl',i:'🍷',p:4},pferde:{n:'Pferde',i:'🐎',p:6},schreib:{n:'Schreibstoff',i:'📜',p:5},salz:{n:'Salz',i:'🧂',p:4},edel:{n:'Edelmetall',i:'🪙',p:10},
  weihrauch:{n:'Weihrauch',i:'⚱️',p:8,fern:1},bernstein:{n:'Bernstein',i:'🟠',p:6,fern:1},purpur:{n:'Purpur',i:'🟣',p:9,fern:1},seide:{n:'Seide',i:'🧣',p:10,fern:1},
  gewuerz:{n:'Gewürze',i:'🌶️',p:9,ep:3},zucker:{n:'Zucker',i:'🍬',p:7,ep:3},pelz:{n:'Pelze',i:'🦊',p:6,ep:3},
  bier:{n:'Bier',i:'🍺',p:3},werkzeug:{n:'Werkzeug',i:'🔨',p:5},
  honig:{n:'Honig',i:'🍯',p:2,ep:1},met:{n:'Met',i:'🍶',p:4,ep:1},glas:{n:'Glas',i:'🥂',p:6,ep:1},ziegel:{n:'Ziegel',i:'🧱',p:2,ep:2},
  papier:{n:'Papier',i:'📄',p:4,ep:3},kaffee:{n:'Kaffee',i:'☕',p:8,ep:3},tabak:{n:'Tabak',i:'🍂',p:7,ep:3},
  kohle:{n:'Kohle',i:'⬛',p:2,ep:4},eisen:{n:'Eisen',i:'⛓️',p:5,ep:4},porzellan:{n:'Porzellan',i:'🍵',p:10,ep:4},salpeter:{n:'Salpeter',i:'🧪',p:3,ep:2},pulver:{n:'Schießpulver',i:'💥',p:6,ep:2},geschuetz:{n:'Geschütze',i:'💣',p:12,ep:2},keramik:{n:'Geschirr',i:'🏺',p:3},moebel:{n:'Möbel',i:'🪑',p:6},schmuck:{n:'Schmuck',i:'💍',p:10},
};
const GKEYS=Object.keys(GOODS);
// Waren in Gruppen (Anzeige; 40 Waren bleiben)
const GGRP=[['Nahrung',['getreide','fisch','brot','salz','bier','wein','honig','met','zucker','kaffee']],['Baustoffe und Werkzeug',['holz','stein','ziegel','werkzeug','kohle','glas']],['Rüstung und Metall',['erz','metall','eisen','waffen','pferde','salpeter','pulver','geschuetz']],['Textil und Handwerk',['wolle','tuch','papier','schreib','keramik','moebel']],['Luxus und Fernhandel',['edel','weihrauch','bernstein','purpur','seide','gewuerz','pelz','tabak','porzellan','schmuck']]];
function gGroupOf(g){for(const[n,L]of GGRP)if(L.includes(g))return n;return'Weitere';}
function gGroupSort(rows){const out=[],seen=new Set();for(const[n,L]of GGRP.concat([['Weitere',[]]])){const R=rows.filter(x=>gGroupOf(x.g)===n);if(!R.length)continue;out.push({hdr:n});R.forEach(x=>{out.push(x);seen.add(x.g);});}return out;}
const DEPOSITS={weihrauch:{n:'Weihrauchbäume',g:'weihrauch'},bernstein:{n:'Bernsteinküste',g:'bernstein'},purpur:{n:'Purpurschnecken',g:'purpur'},seide:{n:'Seidenweberei',g:'seide'},eisen:{n:'Eisen',g:'erz'},kupfer:{n:'Kupfer',g:'erz'},zinn:{n:'Zinn',g:'erz'},silber:{n:'Silber',g:'edel'},gold:{n:'Gold',g:'edel'},salz:{n:'Salz',g:'salz'},marmor:{n:'Marmor',g:'stein'}};
const DEP_FIX={ghana:["gold"],mali_k:["gold"],bono:["gold"],assuan:["gold"],aksum:["gold"],charcas:["silber"],zacatecas:["silber"],minas:["gold"],golkonda:["gold"],tuat:["salz"],air:["kupfer","salz"],perm:["salz","kupfer"],baschkiren:["eisen"],kerman:["kupfer"],oman:["kupfer"],kuba:["kupfer"],cusco:["gold"],atacama:["kupfer","silber"],santiago:["gold"],orenburg:["kupfer"],kasachen:["salz"],isfahan:["eisen"],medien:["eisen"],kolumbien:["gold"],quito:["gold"],dumnonier:['zinn'],noricum:['eisen','salz'],dakien:['gold'],transsilvanien:['gold','salz'],attika:['silber','marmor'],zypern:['kupfer'],etrurien:['eisen'],arretium:['eisen'],
  turdetaner:['silber','kupfer'],contestaner:['silber'],gallaecia:['zinn','gold'],asturer:['gold'],keltiberien:['eisen'],kantabrer:['eisen'],lydien:['gold'],makedonien:['gold'],abdera:['gold'],chalkidike:['silber'],
  pontus:['eisen'],trapezus:['silber'],boier:['eisen'],helvetier:['salz'],hermunduren:['salz'],kolchis:['gold'],lakonien:['eisen'],achaia:['marmor'],latium:['salz'],samnium:[],syrakus:[],karthago:[],massalia:[],arverner:['eisen'],
  odrysen:['gold'],epirus:[],numidien:['marmor'],belli:['eisen'],lusitanien:['zinn'],aquitanien:['salz'],cantium:['eisen'],silurer:['gold','kupfer'],ilmen:[],quaden:['eisen'],lugier:['salz']};
{const FD={hadramaut:'weihrauch',jemen:'weihrauch',oman:'weihrauch',aestier:'bernstein',kuren:'bernstein',gutonen:'bernstein',phoenikien:'purpur',gujarat:'seide',bengalen:'seide',sindh:'seide',persis:'seide'};for(const id in FD){const L=DEP_FIX[id]||(DEP_FIX[id]=[]);if(!L.includes(FD[id]))L.push(FD[id]);}}
const RG={spear:{waffen:1},sword:{waffen:2},missile:{holz:1},cav:{pferde:2},art:{metall:3}};
const EPOCH_INC=[1,1.05,1.1,1.15,1.2];
let FEAT=null;
function feat(i){
  if(!FEAT){
    const river=new Set();for(const[x,z]of RIVER_PTS){const id=pidAt(x,z);if(id<65528)river.add(id);}
    FEAT=PROV_DEF.map((d,k)=>{
      let m=0,fo=0,n=0;for(const c of PROV_TILES[k]){m+=sampleGrid(MG,c.x,c.z);fo+=sampleGrid(FG,c.x,c.z);n++;}n=Math.max(1,n);m/=n;fo/=n;
      const pc=PCENTER[k],afr=isAfr(d.lon,d.lat),lat=d.lat,lon=d.lon;
      const am=lon<-30,ind=lon>61;let dry=aridAt(lon,lat);if(afr&&lat>16)dry=Math.max(dry,0.7);
      const nile=['alexandria','memphis','pelusion','babylonien','mesene','assyrien','thebais','assuan','faras','dongola','meroe','alwa'].includes(d.id),rv=river.has(k)||nile;
      const fert=clamp(Math.round(4.3*(1-m*1.3)*(1-fo*0.45)*(1-dry*0.55)+(rv?1:0)+(nile?1.5:0)+(hash(k*3.1,7.7)-0.5)*1.2-(lat>57?1:0)),1,5);
      const steppe=lon>27&&lat>44&&lat<53?1:0;
      const pasture=clamp(Math.round((1-fo)*(m>0.1&&m<0.5?2:1)+steppe+(dry>0.3&&!nile?0.5:0)-(fert>=4?1:0)),0,3);
      const tr=tropAt(lon,lat);
      const vine=(am||ind)?((Math.abs(lat)>28&&Math.abs(lat)<42&&dry<0.75)?1:0):lat<46.5&&!(afr&&lat<33)?clamp(Math.round((lat<44?1.5:0.8)+(m>0.05&&m<0.5?0.5:0)-(dry>0.8?1:0)),0,2):0;
      let dep=DEP_FIX[d.id];
      if(!dep){dep=[];const rr=hash(k*7.3,1.9);if(rr<0.12+m*0.5){const pool=m>0.3?['eisen','kupfer','eisen','silber','zinn','gold']:['eisen','kupfer','salz','marmor'];dep.push(pool[Math.floor(hash(k,3.3)*pool.length)]);}}
      const forest=clamp(Math.round(fo*4.5),0,3);
      const trop=tr>0.35&&dry<0.6;
      const spice=(ind&&(lat<24||tr>0.3))||['jemen','abessinien'].includes(d.reg)||(am&&tr>0.6&&lat>-12&&lat<22);
      const fur=(forest>0||fo>0.12)&&((!am&&lat>54)||(am&&lat>41)||(d.reg==='wolga'));
      return{fert,coast:(COASTP.get(k)||0)>=6,river:rv,forest,pasture,stone:clamp(Math.round(m*4),0,2),vine,dep,trop,spice,fur};
    });
  }
  return FEAT[i];
}

// ---------- Transport je Epoche, Straßen, Lagerhäuser ----------
const TRANS=[
  {n:'Ochsenkarren',img:'t_karren',free:3,rate:0.08,txt:'Waren reisen auf Karren über Feldwege.'},
  {n:'Karawanen und Saumpfade',img:'t_karawane',free:4,rate:0.07,txt:'Karawanen tragen Waren weiter, auch durch Wüste und Steppe.'},
  {n:'Koggen und Flussschiffe',img:'t_kogge',img2:'t_fluss',free:4,rate:0.06,river:true,txt:'Flüsse werden zu Handelswegen: ein Schritt entlang eines Flusses zählt nur 60 %.'},
  {n:'Kanäle und Ostindienfahrer',img:'t_ostindien',img2:'t_kanal',free:5,rate:0.05,river:true,ocean:true,txt:'Hochseeschiffe verbinden Häfen über den Ozean. Kolonien liefern ins Lager.'},
  {n:'Chausseen und Postkutschen',img:'t_kutsche',free:6,rate:0.04,river:true,ocean:true,txt:'Gepflasterte Fernstraßen machen den Landtransport schnell und billig.'},
];
const roadLv=pi=>{const b=S.prov[pi].b;return b?Math.max(b.strasse||0,b.karawanserei||0):0;};
const ROADK=[1,0.75,0.55,0.4];
let SN_CACHE=new Map();
function supplyNet(f){
  const own=provsOf(f),sig=S.turn+'|'+ep()+'|'+capitalOf(f)+'|'+own.join(',')+'|'+own.map(pi=>{const b=S.prov[pi].b;return(b.port||0)+''+roadLv(pi)+(b.lagerhaus||0)+(b.port&&blockaded(pi)?'x':'');}).join('');
  const C=SN_CACHE.get(f);if(C&&C.sig===sig)return C.v;
  const T=TRANS[ep()],cap=capitalOf(f),mine=new Set(own),ports=own.filter(pi=>S.prov[pi].b.port>0&&!blockaded(pi));
  const w=(a,b)=>{let x=1;if(isSeaLink(a,b)){const oc=OCEAN_SET.has(Math.min(a,b)+'-'+Math.max(a,b));if(oc&&!T.ocean)return Infinity;x=oc?2.5:1.2;}
    else{if(fluAn()&&fluWeg(a,b))x*=0.5;else if(T.river&&feat(a).river&&feat(b).river)x*=0.6;x*=ROADK[Math.min(roadLv(a),roadLv(b))];}return x;};
  const dijk=(srcs)=>{const d={},par={},done=new Set(),Q=[];for(const[s,v]of srcs){d[s]=v;par[s]=null;Q.push(s);}
    while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(d[Q[i]]<d[Q[bi]])bi=i;const c=Q.splice(bi,1)[0];if(done.has(c))continue;done.add(c);
      const nx=[...ADJ[c]].filter(n=>mine.has(n));if(S.prov[c].b.port>0&&!blockaded(c))for(const p of ports)if(p!==c&&!nx.includes(p))nx.push(p);
      const st=fluKette(f,c);for(const q of st)if(!nx.includes(q))nx.push(q);
      for(const n of nx){const ww=ADJ[c].has(n)?w(c,n):st.includes(n)?1:(PCENTER[c].th===PCENTER[n].th?1.2:(T.ocean?2.5:Infinity));if(!isFinite(ww))continue;const nd=d[c]+ww;if(d[n]==null||nd<d[n]-1e-9){d[n]=nd;par[n]=c;Q.push(n);}}}
    return{d,par};};
  let v;
  if(cap==null)v={dist:{},raw:{},par:{},iso:new Set(own),hub:{}};
  else{const R=dijk([[cap,0]]),dist={},hub={};const par=Object.assign({},R.par);
    for(const pi of own)if(R.d[pi]!=null)dist[pi]=R.d[pi];
    for(const wh of own.filter(pi=>(S.prov[pi].b.lagerhaus||0)>0&&R.d[pi]!=null)){const lv=S.prov[wh].b.lagerhaus,W=dijk([[wh,0]]),base=R.d[wh]*0.35;
      for(const pi in W.d){const e=base+Math.max(0,W.d[pi]-(1+lv));if(dist[pi]!=null&&e<dist[pi]-1e-9){dist[pi]=e;hub[pi]=wh;par[pi]=W.par[pi]==null?cap:W.par[pi];}}}
    v={dist,raw:R.d,par,hub,iso:new Set(own.filter(pi=>dist[pi]==null))};}
  SN_CACHE.set(f,{sig,v});return v;
}
function transLoss(f,d){const T=TRANS[ep()],free=T.free+(hasTech(f,'roads')?2:0);return d==null?0:Math.max(0.4,1-T.rate*Math.max(0,d-free));}
function storeCap(f){const own=provsOf(f);return 30+8*own.length+20*own.reduce((s,pi)=>s+(S.prov[pi].b.lagerhaus||0),0);}
function kontorLv(f){return Math.max(0,...provsOf(f).map(pi=>S.prov[pi].b.kontor||0));}
// ---------- Kolonien ----------
const COLONY_REGS=new Set(['sahel_w','sahel_o','abessinien','nubien','jemen','arabien','sahara']);
function colonyCost(){return Math.round(450*EPOCH_COST[ep()]);}
function canColonize(f,pi){
  const P=S.prov[pi];if(!S||ep()<3)return{ok:false,why:'Erst ab der Frühen Neuzeit'};
  if(P.owner!=='frei'||P.act===false)return{ok:false,why:'Nur freies Land'};
  if(!feat(pi).coast)return{ok:false,why:'Nur an der Küste'};
  const th=PCENTER[pi].th;if(th===0&&!COLONY_REGS.has(PROV_DEF[pi].reg))return{ok:false,why:'Nur in Übersee, Afrika und Arabien'};
  const own=provsOf(f);let link=own.some(o=>ADJ[pi].has(o));
  if(!link){const ports=own.filter(o=>S.prov[o].b.port>0||OCEAN_ROUTES.some(([a,b])=>PI[a]===o||PI[b]===o));
    link=ports.some(o=>PCENTER[o].th===th)||OCEAN_ROUTES.some(([a,b])=>{const A=PI[a],B=PI[b];return own.includes(A)&&PCENTER[B].th===th||own.includes(B)&&PCENTER[A].th===th;});
    // Afrika/Arabien über jeden Hafen – aber nicht von Ostasien aus (Đại Việt gründete sonst Kolonien in Senegambien)
    if(!link&&th===0)link=own.some(o=>S.prov[o].b.port>0&&PCENTER[o].th!==4);}
  if(!link)return{ok:false,why:'Braucht einen eigenen Hafen mit Seeweg dorthin oder ein Nachbarort'};
  const cost=colonyCost();if(S.fac[f].gold<cost)return{ok:false,why:'Zu wenig Gold',cost};
  return{ok:true,cost};
}
function colonize(f,pi){const c=canColonize(f,pi);if(!c.ok)return false;const P=S.prov[pi];S.fac[f].gold-=c.cost;
  P[OWN()]=f;P.tier=0;P.tierP=0;P.sh={c:0,n:0};P.gar=Math.max(3,Math.round(PROV_DEF[pi].gar*0.4));P.unrest=2;P.uw='Neue Kolonie';P.pop=Math.min(P.pop||1,0.7);P.build=null;
  if(f===S.player)S.known[pi]=true;addLog(`${FACTIONS[f].name} gründet die Kolonie ${PROV_DEF[pi].name}.`,f===S.player,'good');try{amkOnColony(f,pi);}catch(e){}return true;}
function aiColonize(f){const F=S.fac[f];if(ep()<3||F.gold<colonyCost()*1.4||Math.random()>0.3)return;
  // Ostasiatische KI-Reiche gründen Kolonien nur in Ostasien (sonst Đại Việt in Kalkutta)
  const cap=capitalOf(f),asia=cap!=null&&PCENTER[cap].th===4;
  let best=null,bs=-1;for(let pi=0;pi<S.prov.length;pi++){if(S.prov[pi].owner!=='frei'||S.prov[pi].act===false)continue;if(asia&&PCENTER[pi].th!==4)continue;const c=canColonize(f,pi);if(!c.ok)continue;const sc=PROV_DEF[pi].tax+(feat(pi).trop?4:0)+Math.random()*6;if(sc>bs){bs=sc;best=pi;}}
  if(best!=null)colonize(f,best);}
function marketPrices(){
  const tot={},use={};for(const f of PLAYABLE){const E=S.fac[f]&&S.fac[f].eco;if(!alive(f)||!E)continue;for(const g in E.prod)tot[g]=(tot[g]||0)+E.prod[g];for(const g in E.use)use[g]=(use[g]||0)+E.use[g];}
  const P=S.prices||(S.prices={});S.mshock=S.mshock||{};const MS=S.mshock;
  for(const g in MS){if(--MS[g].t<=0){delete MS[g];if(knows&&S.player)addLog(`Marktbericht: Der Preis für ${GOODS[g].n} normalisiert sich.`,true,'info');}}
  if(Math.random()<0.14){const cand=GKEYS.filter(g=>g!=='edel'&&!MS[g]&&(!GOODS[g].ep||ep()>=GOODS[g].ep));if(cand.length){const g=cand[Math.floor(Math.random()*cand.length)],up=Math.random()<0.55,t=5+Math.floor(Math.random()*4);
    MS[g]={m:up?1.6:0.6,t};const why=up?rnd1(['Ein Krieg im Osten treibt die Nachfrage','Höfe und Städte kaufen in großen Mengen','Eine Missernte bei den Nachbarn']):rnd1(['Volle Speicher überall','Händler überschwemmen die Märkte','Eine reiche Ernte drückt die Preise']);
    if(S.player)addLog(`Marktbericht: ${why}. ${GOODS[g].n} ${up?'steigen':'fallen'} für ${t} Runden ${up?'auf das 1,6-Fache':'auf 60 %'}.`,true,up?'good':'info');}}
  for(const g of GKEYS){const target=clamp(((use[g]||0)+3)/((tot[g]||0)+3)*1.4,0.5,2.2)*(MS[g]?MS[g].m:1);P[g]=Math.round(((P[g]||1)*0.6+target*0.4)*100)/100;}
}
const priceOf=g=>GOODS[g].p*((S&&S.prices&&S.prices[g])||1);
function saleRate(f){let r=0.5-0.05*Math.min(3,embargoesOn(f));if(rivals(f).some(x=>dip(f,x).trade&&dip(f,x).st!=='war'))r+=0.15;if(provsOf(f).some(pi=>S.prov[pi].b.port>=2))r+=0.1;r+=0.08*kontorLv(f);r+=techBonus(f,'sale');return r;}
function provProd(pi){
  const P=S.prov[pi],F=feat(pi),b=P.b,o={},add=(g,v)=>{if(v>0)o[g]=(o[g]||0)+v;};
  const ord=provOrder(pi),eff=ord<0?Math.max(0.5,1+0.1*ord):1;
  add('getreide',0.95*(1+techBonus(P.owner,'food'))*F.fert*P.pop*(1+0.35*b.farm)*eff*[1,1,1.2,0.85][season()]*harvMul(pi));
  if(b.wirtshaus)add('getreide',[0,0.8,1.5,2.5][b.wirtshaus]*eff);
  if(F.coast)add('fisch',(0.8+1.6*(b.fishery||0))*eff);
  add('holz',(F.forest*0.4+(F.forest?2*(b.lumber||0):0))*eff);
  add('stein',(F.stone*0.3+((F.stone||F.dep.includes('marmor'))?2*(b.quarry||0):0)+(F.dep.includes('marmor')?1:0))*eff);
  for(const dp of F.dep){const g=DEPOSITS[dp].g;if(GOODS[g].fern)add(g,(0.8+0.5*(b.market||0))*eff);else if(g!=='stein')add(g,(0.4+(g==='edel'?1:2)*(b.mine||0))*eff);}
  add('wolle',(F.pasture*0.4+(F.pasture?2*(b.sheep||0):0))*eff);
  if(F.pasture>=2)add('pferde',(b.stud||0)*eff);
  if(['alexandria','memphis','pelusion'].includes(PROV_DEF[pi].id))add('schreib',1*eff);
  if(ep()>=2){if(b.salpeterei&&(F.pasture>0||F.fert>=3))add('salpeter',1.5*b.salpeterei*eff);if(['bengalen','bihar'].includes(PROV_DEF[pi].id))add('salpeter',(0.8+1.5*(b.mine||0))*eff);}
  {const s=pSway(pi);if(s==='gelehrt'||s==='kloster')add('schreib',1*eff);}
  if(F.coast&&b.port)add('fisch',b.port*eff);
  add('wein',(F.vine*0.4+(F.vine?2*(b.vineyard||0):0))*eff);
  if(ep()>=1&&(F.forest>0||F.pasture>0))add('honig',2*(b.imkerei||0)*eff);
  if(ep()>=3){if(F.trop)add('kaffee',(0.3+1.5*(b.kaffeeplantage||0))*eff);if(F.trop||F.vine>=2)add('tabak',2*(b.tabakplantage||0)*eff);}
  if(ep()>=4&&(F.stone>0||F.dep.includes('eisen')))add('kohle',(0.3+2*(b.zeche||0))*eff);
  if(ep()>=3){if(F.trop)add('zucker',(0.5+2*(b.plantage||0))*eff);if(F.spice)add('gewuerz',(0.3+1.5*(b.gewuerzgarten||0))*eff);if(F.fur)add('pelz',(0.4+2*(b.pelzposten||0))*eff);}
  return o;
}
// ---------- Bürgerstufen ----------
const TIERN=[['Bauern','Plebejer','Patrizier'],['Bauern','Handwerker','Adel'],['Bauern','Bürger','Adel'],['Bauern','Bürger','Adel'],['Arbeiter','Bürger','Großbürger']];
const tierName=(t,e)=>TIERN[clamp(e==null?ep():e,0,4)][t];
const TIER_TAX=[1,1.3,1.7],TIER_ICO=['🧑‍🌾','🧑‍🔧','👑'];
const NEEDS=[[],
  [{id:'tuch',g:['tuch'],k:0.35,n:'Kleidung (Tuch)',b:'Schäferei und Weberei'},{id:'trank',g:['wein','bier','met'],k:0.35,n:'Wein, Bier oder Met',b:'Weingut, Brauerei oder Imkerei und Metsiederei'},{id:'keramik',g:['keramik'],k:0.25,n:'Geschirr',b:'Töpferei'}],
  [{id:'wein',g:['wein'],k:0.3,n:'Wein und Öl',b:'Weingut'},{id:'schmuck',g:['schmuck'],k:0.25,n:'Schmuck',b:'Mine mit Gold oder Silber und Goldschmied'},{id:'moebel',g:['moebel'],k:0.25,n:'Möbel',b:'Holzfäller und Tischlerei'},{id:'schreib',g:['schreib'],k:0.15,n:'Bücher (Schreibstoff)',b:'Schreibstube, später Papiermühle und Druckerei'},{id:'fern',g:['seide','weihrauch','purpur','bernstein'],k:0.15,n:'Fernwaren',b:'Handel mit fernen Ländern: Weihrauch aus Arabien, Bernstein von der Ostsee, Purpur aus Phönikien, Seide aus Indien'},{id:'lux',g:['gewuerz','zucker','pelz'],k:0.25,n:'Luxuswaren',b:'Plantage, Gewürzgarten oder Pelzposten',ep:3}]];

// ---------- Siedlungsstufen ----------
const LVL_ART=['','ein','ein','eine','eine','eine'],LVL_ZU=['','zum','zum','zur','zur','zur'];const LVLN=['','Dorf','Marktflecken','Stadt','Großstadt','Metropole'],LVL_COL=['#8f8676','#e0c86a','#58c23a','#2a86ea','#a24fe8','#ff9f10'];
const LVL_NEEDS=[[],[],
  [{id:'kleid',g:['tuch'],k:0.3,n:'Kleidung (Tuch)',b:'Schäferei und Weberei'},{id:'geschirr',g:['keramik'],k:0.2,n:'Geschirr',b:'Töpferei'}],
  [{id:'trank',g:['wein','bier','met'],k:0.3,n:'Wein, Bier oder Met',b:'Weingut, Brauerei oder Imkerei und Metsiederei'},{id:'werkzeug',g:['werkzeug','metall'],k:0.15,n:'Werkzeug',b:'Mine, Schmelze und Werkzeugschmiede'}],
  [{id:'moebel',g:['moebel'],k:0.2,n:'Möbel',b:'Holzfäller und Tischlerei'},{id:'schmuck',g:['schmuck','edel','bernstein'],k:0.15,n:'Schmuck',b:'Gold- oder Silbermine und Goldschmied'},{id:'buecher',g:['schreib'],k:0.12,n:'Bücher (Schreibstoff)',b:'Schreibstube, später Papiermühle und Druckerei'},
   {id:'glas',g:['glas'],k:0.12,n:'Glas',b:'Glashütte an Küste oder Fluss',ep:1},{id:'kolonial',g:['zucker','kaffee','tabak','gewuerz'],k:0.15,n:'Kolonialwaren',b:'Plantagen in den Tropen oder Handel',ep:3}],
  [{id:'fern',g:['seide','weihrauch','purpur','bernstein','gewuerz','zucker','pelz'],k:0.15,n:'Fernwaren',b:'Handel mit fernen Ländern oder eigene Fundorte'},{id:'porzellan',g:['porzellan','glas'],k:0.1,n:'Porzellan',b:'Kohlenzeche und Porzellanmanufaktur',ep:4}]];
LVL_NEEDS.forEach((L,l)=>L.forEach(N=>N.lvl=l));
const LVL_ALL0=LVL_NEEDS.flat();
const needOn=N=>!N.ep||ep()>=N.ep;
const LVL_ALL=new Proxy(LVL_ALL0,{get(t,p){if(p==='filter'||p==='forEach'||p==='map'||p===Symbol.iterator||p==='length'||p==='find'||p==='some'){const a=t.filter(needOn);const v=a[p];return typeof v==='function'?v.bind(a):v;}return t[p];}});
const lvlNeeds=l=>LVL_NEEDS.slice(2,l+1).flat().filter(needOn);
const LVL_UP=[null,null,{holz:20,stein:10},{stein:30,metall:10},{stein:40,werkzeug:15,gold:300},{stein:60,schmuck:20,gold:600}];
const LVL_RATE=[0,9,7,4.8,3.8,0];   // 25.12.: Metropolen kamen in 90 Runden nie zustande (vorher 3,6 und 2,2)
const LVL_SH=[null,{c:0,n:0},{c:0.2,n:0},{c:0.35,n:0.05},{c:0.45,n:0.1},{c:0.5,n:0.15}];
const BLVL={boerse:4,weisheit:4,garten:2,werkschmied:2,theater:3,aquaedukt:3,kloster:2,zunfthaus:3,hospital:3,bank:4,druckerei:3,manufaktur:3,fabrik:4,market:2,barracks:2,schiess:2,stall:2,werkst:3,weaver:2,toepferei:2,mill:2,brauerei:2,smelter:2,port:2,temple:3,scriptorium:3,walls:3,smith:2,lagerhaus:3,tischlerei:3,library:3,kontor:4,goldschmied:4};
BLVL.giesserei=3;
const GROSS_ANTIKE=['latium','karthago','syrakus','attika','alexandria'];   // 31.12.: um 300 v. Chr. längst Städte, keine Marktflecken
function lvlOf(pi){const P=S.prov[pi];if(P.lvl==null){const d=PROV_DEF[pi],t=P.tier||0;P.lvl=Math.max(d.cap?(P.owner&&P.owner!=='frei'&&provsOf(P.owner).length>=5?3:2):d.tax>=24?2:1,t===2?4:t===1?3:1,(P.b&&P.b.market>=2)?3:(P.b&&P.b.market)?2:1);if(P.lvl<3&&GROSS_ANTIKE.includes(d.id)&&!S.scen&&!S.mp&&ep()===0&&S.turn<=1)P.lvl=3;P.gr=25;P.bad=0;}return P.lvl;}
function lvlUpCost(f,pi){const l=lvlOf(pi)+1,R=LVL_UP[l];if(!R)return null;const goods={};for(const g in R)if(g!=='gold')goods[g]=R[g];if(ep()>=2&&l>=3)goods.ziegel=10*(l-2);if(ep()>=4&&l>=4)goods.eisen=8*(l-3);
  return{l,goods,gold:Math.round((R.gold||0)*EPOCH_COST[ep()]),total:Math.round((R.gold||0)*EPOCH_COST[ep()])+goodsCost(f,goods)};}
// Freies Spiel: Burg oder Stadt folgt der Aufgabe des Orts, niemand muss es eigens wählen
function artFolgt(f,pi){try{const P=S.prov[pi];if(truAn(f)&&!pKind(pi)&&!isCapProv(pi)){const r=rolleVon(pi);P.kind=r==='festung'||r==='heer'?'burg':'stadt';}}catch(e){}}
function canLvlUp(f,pi){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};const l=lvlOf(pi);if(l>=5)return{ok:false,why:'Höchste Stufe'};if(l>=4&&pKind(pi)==='burg')return{ok:false,why:'Eine Burg wächst höchstens zur Großstadt'};if(l>=3&&!pKind(pi)&&!isCapProv(pi)&&!truAn(f))return{ok:false,why:'Erst Burg oder Stadt wählen'};if(P.up)return{ok:false,why:'Aufstieg läuft'};
  if((P.gr||0)<100)return{ok:false,why:`Wachstum ${Math.round(P.gr||0)} von 100`};const c=lvlUpCost(f,pi);if(S.fac[f].gold<c.total)return{ok:false,why:'Zu wenig Gold',c};return{ok:true,c};}
function startLvlUp(f,pi){const k=canLvlUp(f,pi);if(!k.ok)return false;S.fac[f].gold-=k.c.total;takeGoods(f,k.c.goods);if(k.c.l>=3)artFolgt(f,pi);S.prov[pi].up={t:2,l:k.c.l};
  if(f===S.player)addLog(`${PROV_DEF[pi].city||PROV_DEF[pi].name}: Ausbau ${LVL_ZU[k.c.l]||'zur'} ${LVLN[k.c.l]} beginnt (2 Runden).`,true,'info');return true;}
function tierReq(pi,t){const P=S.prov[pi];
  if(t===1)return[{ok:P.b.market>=1,n:'Markt'},{ok:P.pop>=1,n:'Bevölkerung 1,0'}];
  if(t===2)return[{ok:P.b.market>=2,n:'Markt II'},{ok:(P.b.temple||0)>=1||(P.b.library||0)>=1,n:'Tempel oder Bibliothek'},{ok:P.pop>=1.5,n:'Bevölkerung 1,5'}];return[];}

// ---------- Schichten: Bauern, Bürger, Adel als Anteile je Provinz ----------
function shInit(P){if(P.sh)return P.sh;const t=P.tier||0;return P.sh=t===2?{c:0.45,n:0.12}:t===1?{c:0.3,n:0}:{c:0,n:0};}
const shTier=P=>{const h=P.sh||{c:0,n:0};return h.n>=0.08?2:h.c>=0.2?1:0;};

function shCut(P,kc,kn){if(P.sh){P.sh.c*=kc;P.sh.n*=kn;P.tier=shTier(P);}}


const CIMG=new Set([0,1,2,3,4].flatMap(e=>[1,2,3].map(t=>`c_e${e}_${t}`)));
const cImg=(t,cls)=>CIMG.has(`c_e${ep()}_${t+1}`)?`<img class="${cls||'cimg2'}" src="img/c_e${ep()}_${t+1}.webp" alt="">`:`<span class="${cls||'cimg2'} ge">${TIER_ICO[t]}</span>`;
const FOLD=new Set((()=>{try{return JSON.parse(localStorage.getItem('imperium.fold')||'[]');}catch(e){return[];}})());
function foldSave(){try{localStorage.setItem('imperium.fold',JSON.stringify([...FOLD].filter(k=>!k.startsWith('u'))));}catch(e){}}
function kindHtml(pi){const P=S.prov[pi];if(P.owner==='frei')return'';const own=P.owner===S.player,l=lvlOf(pi),k=pKind(pi),cap=isCapProv(pi);
  if(!k&&!own)return'';
  if(!k&&l<3)return own?`<p class="note kindnote">🏛/🏰 Ab Stufe Stadt wählt die Siedlung ihren Weg: Burg oder Stadt.</p>`:'';
  if(!k){return`<div class="kindbox choose"><b class="kh">Burg oder Stadt?</b><p class="note" style="margin:2px 0 8px">Die erste Wahl ist kostenlos. Ohne Wahl kann die Siedlung nicht weiter aufsteigen.</p><div class="kindopts">${['stadt','burg'].map(x=>{const c=canKind(S.player,pi,x);return`<button class="kindopt" data-act="kind" data-k="${x}"${c.ok?'':' disabled'}><span class="ki">${KIND[x].ico}</span><b>${KIND[x].n}</b><small>${esc(KIND[x].d)}${c.ok?'':' · '+esc(c.why)}</small></button>`;}).join('')}</div></div>`;}
  const s=pSway(pi),o=k==='burg'?'stadt':'burg';
  let x=`<div class="kindbox ${k}"><b class="kh">${KIND[k].ico} ${esc(kindName(pi))}${cap?' · Hauptstadt':''}</b><p class="note" style="margin:2px 0 6px">${esc(cap?'Steuern +15 %, wächst bis zur Metropole.':KIND[k].d)}${s?' '+esc(SWAY[s].n)+': '+esc(SWAY[s].d)+'.':''}${cap?' Die Hauptstadt bleibt immer Stadt, ihre Mauern wirken voll.':''}</p>`;
  if(P.kchg)x+=`<p class="note" style="color:var(--bronze-hi)">Umbau zur ${KIND[P.kchg.to].n}: noch ${P.kchg.t} ${P.kchg.t===1?'Runde':'Runden'}.</p>`;
  if(own&&!cap&&!P.kchg){const c=canKind(S.player,pi,o);x+=`<div class="row"><button class="btn" data-act="kind" data-k="${o}"${c.ok?'':' disabled'}>Zur ${KIND[o].n} umbauen · ${kindCost()} Gold · 4 Runden</button></div>${c.ok?'':`<p class="note" style="margin:2px 0 0">${esc(c.why)}</p>`}<p class="note" style="margin:2px 0 6px">Danach Ordnung −2 für 4 Runden, ${o==='burg'?'Markt, Bank, Theater und Bibliothek':'Mauern und Kaserne'} verlieren eine Stufe.</p>`;}
  if(own&&!P.kchg){const opts=Object.keys(SWAY).filter(w=>SWAY[w].k===k);
    x+=l>=4?`<b class="kh2">Sonderweg${s?'':' wählen'}</b><div class="kindopts three">${opts.map(w=>{const c=canSway(S.player,pi,w);return`<button class="kindopt${s===w?' on':''}" data-act="sway" data-s="${w}"${c.ok?'':' disabled'}><b>${esc(SWAY[w].n)}</b><small>${esc(SWAY[w].d)}${s===w?' · gewählt':c.ok?' · '+c.cost+' Gold':' · '+esc(c.why||'')}</small></button>`;}).join('')}</div>`:`<p class="note" style="margin:0">Sonderwege ab Großstadt: ${opts.map(w=>SWAY[w].n).join(', ')}.</p>`;}
  return x+'</div>';}
function tierHtml(pi){const P=S.prov[pi];if(P.owner==='frei')return'';const own=P.owner===S.player,l=lvlOf(pi),su=P.sup,h=shInit(P),pc=v=>Math.round(clamp(v,0,1)*100),t=shTier(P);
  const gr=Math.round(P.gr||0),sp=su?su.s:1,col=v=>v>=0.75?'okc':v<0.5?'badc':'';
  const sum=`<summary class="foldh">${cImg(Math.min(2,Math.max(0,l-2)))}<span class="fs"><span class="eyebrow">Siedlung · ${LVLN[l]}${P.up?' · Ausbau läuft':''}</span><b>${l<5?`Wachstum ${gr} %`:'Höchste Stufe'}${su&&own?` · <span class="${col(sp)}">Versorgung ${pc(sp)} %</span>`:''}</b><small>${pc(h.c)} % ${tierName(1)} · ${pc(h.n)} % ${tierName(2)} · ${slotsOf(pi)} Bauplätze</small></span></summary>`;
  let x=`<details class="tierbox fold" data-fold="tier"${FOLD.has('tier')?' open':''}>${sum}<div class="foldb">`;
  x+=`<div class="lvlrow">${[1,2,3,4,5].map(k=>`<span class="${k<l?'past':k===l?'on':''}">${LVLN[k]}</span>`).join('<i>›</i>')}</div>`;
  if(l<5)x+=`<div class="grbar"><i style="width:${gr}%"></i></div>`;
  if(own&&su){const L=[{id:'food',n:'Nahrung',g:['getreide']},...lvlNeeds(l)];
    x+=`<div class="needg">${L.map(N=>{const r=su.by&&su.by[N.id]!=null?su.by[N.id]:0;const ac=N.id!=='food'&&autoCover(N,pi);return`<div><span>${gIcon(N.g[0],'gis')}${N.n}${ac?' <small class="okc" title="Markt oder Lagerhaus versorgen automatisch">· Markt</small>':''}</span><span class="pbar"><i style="width:${pc(r)}%;background:${r>=0.75?'var(--good)':r>=0.5?'#d9b04a':'var(--danger)'}"></i></span><b class="num ${col(r)}">${pc(r)} %</b></div>`;}).join('')}</div>`;
    x+=`<p class="note" style="margin:6px 0 0">Ab 75 % Versorgung wächst die Siedlung, unter 50 % schrumpft der Balken. Bleibt er acht Runden leer, fällt sie eine Stufe zurück.${su.k<0.95?` Auf dem Weg hierher gehen ${100-pc(su.k)} % verloren, Straßenstation oder Lagerhaus helfen.`:''}</p>`;
    if(l<5){const nx=LVL_NEEDS[l+1].filter(needOn);x+=`<p class="note" style="margin:4px 0 0">Als ${LVLN[l+1]} braucht sie zusätzlich ${nx.map(N=>N.n).join(', ')}. Sie bekommt einen Bauplatz und einen Betriebsplatz mehr und schaltet ${Object.keys(BLVL).filter(k=>BLVL[k]===l+1&&!(BUILDINGS[k].ep>ep())).map(k=>bName(k)).join(', ')||'weitere Gebäude'} frei.</p>`;}
    if(P.up)x+=`<p class="note" style="color:var(--good)">Ausbau ${LVL_ZU[P.up.l]||'zur'} ${LVLN[P.up.l]}: noch ${P.up.t} ${P.up.t===1?'Runde':'Runden'}.</p>`;
    else if(l<5&&gr>=100){const k=canLvlUp(S.player,pi),c=lvlUpCost(S.player,pi);x+=`<div class="row" style="margin-top:6px"><button class="btn${k.ok?' primary':''}" data-act="lvlup"${k.ok?'':' disabled'}>Aufstieg ${LVL_ZU[c.l]||'zur'} ${LVLN[c.l]} · ${c.total} Gold</button></div><p class="note" style="margin:2px 0 0">Baustoffe: <span class="gts">${goodsTag(S.player,c.goods)}</span>${c.gold?` · ${c.gold} Gold`:''} · 2 Runden${k.ok?'':' · '+k.why}</p>`;}}
  return x+'</div></details>';}
// Handelspartner liefern Überschüsse an Waren, die dir fehlen (gegen Bezahlung)
// 25.12.: Auch Waren, die ganz fehlen, werden eingekauft (vorher nur solche, die schon verbraucht wurden – wer kein Tuch hatte, bekam nie welches). RUEST_G: Rüstungswaren, von denen jedes Reich einen kleinen Vorrat hält (ab Epoche, +1)
const RUEST_G={waffen:1,pferde:1,metall:1,werkzeug:1,pulver:3,geschuetz:4};
function importGoods(f){const F=S.fac[f],E=F.eco;if(!E)return;const st=F.store||(F.store={}),cap=storeCap(f);F.imp={};F.expAlt=F.exp||0;F.expGA=F.expG||{};F.exp=0;F.expG={};let paid=0;
  for(const x of rivals(f)){const d=dip(f,x);if(!d.trade||d.st==='war'||d.robT===S.turn)continue;const X=S.fac[x],Ex=X&&X.eco,sx=X&&X.store;if(!Ex||!sx)continue;
    let left=routeInfo(f,x).cap-(d.used||0);if(left<0.1)continue;
    for(const g of GKEYS){if(left<0.1)break;const luecke=(F.fehlt&&F.fehlt[g]||0)>.05&&(st[g]||0)<2*F.fehlt[g]+1||RUEST_G[g]&&RUEST_G[g]<=ep()+1&&(st[g]||0)<4,want=luecke||(E.use[g]||0)>(E.prod[g]||0)+0.05||((st[g]||0)<3&&(E.use[g]||0)>0)||(g==='erz'&&(st[g]||0)<3&&provsOf(f).some(pi=>(S.prov[pi].b.smelter||0)>0));if(!want)continue;
      const sur=(Ex.prod[g]||0)-(Ex.use[g]||0);if(sur<0.3||(sx[g]||0)<2)continue;
      const amt=Math.round(Math.min(2.5,sur*0.6,(sx[g]||0)-2,cap-(st[g]||0),left)*10)/10;if(amt<0.1)continue;
      const cost=Math.round(amt*priceOf(g)*EPOCH_INC[ep()]*0.8);if(F.gold-paid<cost)continue;
      sx[g]-=amt;st[g]=(st[g]||0)+amt;X.exp=(X.exp||0)+cost;X.expG=X.expG||{};X.expG[g]=(X.expG[g]||0)+amt;paid+=cost;d.used=(d.used||0)+amt;left-=amt;const I=F.imp[g]||(F.imp[g]={amt:0,from:[]});I.amt+=amt;if(!I.from.includes(x))I.from.push(x);}}
  F.impPaid=paid;}
function goodSrcHtml(g){const f=S.player,F=S.fac[f],G=GOODS[g],own=provsOf(f),PP={};for(const pi of own)PP[pi]=provProd(pi);
  const fm=v=>(Math.round(v*10)/10).toLocaleString('de-DE');let h=`<h2>${G.i} ${G.n}: woher?</h2><p class="sub">Lager ${fm((F.store||{})[g]||0)} · Preis ${fm(priceOf(g))}</p>`;{const kn=kontNamen(f,g);if(kn)h+=`<p class="note">In Übersee lagern: ${kn}. ${KONT.fern.has(g)?'':'Übers Meer kommt davon nur, was der Heimat fehlt.'}</p>`;}
  const prod=own.filter(pi=>(PP[pi][g]||0)>0.05).sort((a,b)=>PP[b][g]-PP[a][g]);
  h+=`<h3>Eigene Erzeugung</h3>`+(prod.length?`<div class="pchips">${prod.slice(0,10).map(provChip).join('')}</div>`:'<p class="note">Keiner deiner Orte erzeugt diese Ware.</p>');
  const deps=Object.keys(DEPOSITS).filter(k=>DEPOSITS[k].g===g),C=ECO_CHAINS.find(c=>c.out===g),opts=[];
  if(deps.length&&!G.fern){for(const pi of own){const fe=feat(pi);if(fe.dep.some(dp=>deps.includes(dp))&&!(S.prov[pi].b.mine>0))opts.push(`<button class="pchip" data-ebuild="${pi}">⛏ Mine in ${esc(PROV_DEF[pi].name)}</button>`);}}
  if(C){const bl=own.filter(pi=>(S.prov[pi].b[C.b]||0)>0);opts.push(`<span class="muted">${esc(bName(C.b))}${C.ins.length?` aus ${C.ins.map(x=>GOODS[x].n).join(' und ')}`:''}: ${bl.length?`${bl.length} vorhanden`:'noch keiner'}</span>`);}
  if(g==='holz')opts.push('<span class="muted">Holzfäller in Waldorten</span>');if(g==='stein')opts.push('<span class="muted">Steinbruch in Hügel- und Gebirgsorten</span>');if(g==='wolle')opts.push('<span class="muted">Schäferei auf Weideland</span>');
  if(G.fern){const src=PROV_DEF.map((d,i)=>i).filter(i=>feat(i).dep.some(dp=>deps.includes(dp)));
    h+=`<h3>Herkunft</h3><p class="note" style="margin:0 0 6px">Fernware: wächst nur hier. Ein Markt im Ort steigert die Ernte.</p><div class="pchips">${src.map(i=>{const k=isKnown(i)&&isAct(i),o=S.prov[i].owner;return`<span class="pchip">${k?`<span class="crest" style="${cst(o)}"></span>${esc(PROV_DEF[i].name)} · ${esc(o==='frei'?'freies Volk':FACTIONS[o].name)}`:`${esc(PROV_DEF[i].name)} · ${isAct(i)?'unerforscht':'noch nicht erreichbar'}`}</span>`;}).join('')}</div>`;}
  h+=`<h3>Selbst herstellen</h3>`+(opts.length?`<div class="pchips">${opts.join('')}</div>`:'<p class="note">Diese Ware wächst nur auf passendem Land, das du noch nicht besitzt.</p>');
  const imp=F.imp&&F.imp[g];h+=`<h3>Einfuhr über Handel</h3>`;
  if(imp)h+=`<p class="note okc">Diese Runde ${fm(imp.amt)} von ${imp.from.map(x=>esc(FACTIONS[x].name)).join(', ')}.</p>`;
  const sellers=rivals(f).filter(x=>x!=='horde'&&knows(x)&&S.fac[x].eco&&((S.fac[x].eco.prod[g]||0)-(S.fac[x].eco.use[g]||0))>=0.3).map(x=>[x,dip(f,x).trade?3:dip(f,x).st==='war'?0:tradeEval(x,f).ok?2:1]).sort((a,b)=>b[1]-a[1]||(S.fac[b[0]].eco.prod[g]||0)-(S.fac[a[0]].eco.prod[g]||0)).map(x=>x[0]);   // wer liefert oder liefern würde, steht oben

  h+=sellers.length?`<div class="list">${sellers.slice(0,6).map(x=>{const d=dip(f,x),te=d.trade?null:tradeEval(x,f);return`<button class="arow" data-gdip="${x}"><span class="crest" style="${cst(x)}"></span><span class="nm"><b>${esc(FACTIONS[x].name)}</b><small>Überschuss ${fm((S.fac[x].eco.prod[g]||0)-(S.fac[x].eco.use[g]||0))} je Runde · ${d.st==='war'?'Krieg':d.trade?'Handelspartner, liefert':te.ok?'würde Handel zustimmen':'kein Handel: '+esc(te.why)}</small></span></button>`;}).join('')}</div>`:'<p class="note">Kein bekanntes Reich hat davon einen Überschuss.</p>';
  h+=`<p class="note">Handelspartner liefern Waren, die dir fehlen, aus ihrem Überschuss (bis 2,5 je Partner und Runde). Du zahlst 80 % des Marktpreises.</p>`;
  if(deps.length){const foreign=PROV_DEF.map((d,i)=>i).filter(i=>isAct(i)&&isKnown(i)&&S.prov[i].owner!==f&&feat(i).dep.some(dp=>deps.includes(dp))).slice(0,6);
    if(foreign.length)h+=`<h3>Erobern</h3><div class="pchips">${foreign.map(i=>`<button class="pchip" data-goprov="${i}">${esc(PROV_DEF[i].name)} · ${esc(FACTIONS[S.prov[i].owner].name)}</button>`).join('')}</div>`;}
  h+=`<p class="note">Fehlt eine Ware ganz, zahlst du beim Bauen und Ausheben einen Aufpreis.</p>`;return h;}
function openGoodSrc(g){if(hofNeu()&&GOODS[g]){szWare(g);return;}const hF=S.fac[S.player],hH=!!(hF.hold&&hF.hold[g]);showModal(goodSrcHtml(g)+(g!=='edel'?`<p class="note">${hH?'Wird gehortet: kein Verkauf, das Lager fasst das Doppelte, was darüber liegt, verdirbt.':'Überschuss über der Lagergrenze geht jede Runde auf den Markt.'}</p>`:''),[{label:'Zurück',fn:()=>openEconomy()},...(g!=='edel'?[{label:hH?'Wieder verkaufen':'Horten statt verkaufen',fn:()=>{hF.hold=hF.hold||{};hF.hold[g]=!hH;openGoodSrc(g);}}]:[]),{label:'Beschaffen',fn:()=>openProcure(g)},{label:'Schließen',cls:'primary'}]);const d=$('#dialog');d.classList.add('wide');
  d.querySelectorAll('[data-goprov]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.goprov;closeModal();UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-ebuild]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.ebuild;closeModal();UI.sel=pi;UI.army=null;UI.mode='buildmenu';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-gdip]').forEach(b=>b.onclick=()=>openDiplomacy(b.dataset.gdip));}
const GUILD_K=['mill','weaver','smelter','smith','werkschmied','brauerei','toepferei','tischlerei','goldschmied','scriptorium','metsiederei','glashuette','ziegelei','papiermuehle','hochofen','porzellanm'];
function guildCenters(f){const R={};for(const pi of provsOf(f)){const b=S.prov[pi].b,r=PROV_DEF[pi].reg;for(const k of GUILD_K)if(b[k]>0){R[r]=R[r]||{};R[r][k]=(R[r][k]||0)+1;}}const out={};for(const r in R)for(const k in R[r])if(R[r][k]>=3){out[r]=out[r]||{};out[r][k]=true;}return out;}
function takeLoan(f){const F=S.fac[f];if(F.loan||F.noLoan>S.turn)return false;const bank=provsOf(f).some(pi=>S.prov[pi].b.bank>0),amt=Math.round(400*G()*(bank?1.5:1)),rate=bank?1.15:1.35;F.loan={amt,pay:Math.round(amt*rate/12),left:12,bank};F.gold+=amt;return true;}
// Grundversorgung in späten Epochen: Märkte und Lagerhäuser decken einfache Bedürfnisse ohne eigene Betriebe
// Mittelalter: Stufe-2-Bedürfnisse (Kleidung, Geschirr) mit Markt II oder Lagerhaus. Frühe Neuzeit: zusätzlich Stufe 3 mit Lagerhaus oder Markt III. Napoleonisch: Stufe 2 und 3 schon mit Markt I.
function autoCover(N,pi){const e=ep();if(e>=4&&N&&N.lvl===4&&(N.id==='moebel'||N.id==='glas')){const b=S.prov[pi].b;return(b.market||0)>=2||(b.lagerhaus||0)>=1;}if(e<2||!N||N.lvl<2||N.lvl>3)return false;const b=S.prov[pi].b,m=b.market||0,l=b.lagerhaus||0;
  if(e>=4)return m>=1||l>=1;if(N.lvl===2)return m>=2||l>=1;return e>=3&&(l>=1||m>=3);}
// Kornspeicher schützen ab der Völkerwanderung eine Provinz vor Hunger
const noHunger=pi=>ep()>=1&&(S.prov[pi].b.kornspeicher||0)>0;
const AUTO_TXT=['Noch nichts. In der Antike kommen alle Waren aus eigenen Betrieben und aus dem Handel.',
 'Orte mit Kornspeicher hungern nicht. Neue Orte starten mit einem Gutshof.',
 'Kleidung und Geschirr kommen über Markt II oder ein Lagerhaus. Kornspeicher schützen vor Hunger, neue Orte starten mit einem Gutshof.',
 'Dazu Getränke und Werkzeug über ein Lagerhaus oder Markt III. Neue Orte starten mit Gutshof, Markt und Straßenstation.',
 'Kleidung, Geschirr, Getränke und Werkzeug über Markt I oder Lagerhaus, Möbel und Glas über Markt II oder Lagerhaus. Von Hand bleiben Schmuck, Bücher, Kolonial- und Fernwaren.'];
// Startausstattung: Neu gewonnene Provinzen beginnen in späteren Epochen nicht leer
function epochKit(pi){const P=S.prov[pi],e=ep();if(e<1||!P||P.owner==='frei')return;const put=(k,lv)=>{if((P.b[k]||0)>=lv)return;if(!(P.b[k]>0)&&!BUILDINGS[k].free&&slotsUsed(pi)>=slotsOf(pi))return;P.b[k]=lv;};
  put('farm',1);if(e>=3){put('market',1);put(roadKey(pi),1);}if(e>=4)put('farm',2);}
