/* ===================== FAMILIE & DYNASTIEN PHASE 2 (Moritz 20.10.) =====================
   Personalunion als verbundenes Reich, Thronanwärter im Exil (beide Richtungen), Geiseln und Mündel, Loyalität 0–100,
   Botschafter-Amt, weitere Hausgesetze (Tanistry, osmanische Thronfolge, Panaca), Ehen über Glaubensgrenzen.
   Alles optional im Spielstand: D.pu, D.lv, F.exl, d.hos, d.pu, d.mund, p.loy, p.job.k==='amb'. */
Object.assign(LAWS,{
  tan:{n:'Tanistry',d:'Schon zu Lebzeiten des Herrschers gilt der fähigste erwachsene Mann des Hauses als Nachfolger (Tanist), nie ein Kind',fem:0},
  osman:{n:'Osmanische Thronfolge',d:'Einer der Söhne setzt sich durch; seine Brüder verlieren jeden Anspruch und verschwinden aus der Thronfolge. Danach bleibt es lange ruhig',fem:0},
  panaca:{n:'Panaca (Inka)',d:'Der Herrscher bestimmt einen Sohn; der verstorbene Sapa Inka behält Hof und Güter (Panaca), was den Nachfolger Einkünfte kostet',fem:0}});
{const _lf=lawFor;lawFor=function(f){try{const e=ep(),c=facCul(f);
  if(/osman/.test(f))return e<=2?'osman':'sen';
  if(/inka|tawantin|huascar/.test(f))return'panaca';
  if((c==='keltisch'||/irland|schott|pikt|gael|dalriada|alba|eire/.test(f))&&e<=2)return'tan';
  if(c==='britisch'&&e<=1)return'tan';}catch(x){}return _lf(f);};}
{const _dh=dynHeir;dynHeir=function(f){const D=dynOf(f);if(!D)return null;if(D.pu)return null;const law=lawOf(f),R=D.ruler;
  if(law==='tan'){const C=[...(D.kids||[]),...(D.kin||[])].filter(k=>k.sex==='m'&&k.age>=16&&k.age<=65&&k.spOf==null);const des=C.find(k=>k.id===D.heir);if(des)return des;
    const b=C.sort((a,c)=>dynPos(c)-dynPos(a)||((c.pa===R.id)-(a.pa===R.id))||c.age-a.age)[0];return b||_dh(f);}
  if(law==='osman'||law==='panaca'){const sons=(D.kids||[]).filter(k=>k.sex==='m'),des=sons.find(k=>k.id===D.heir);if(des)return des;
    const ad=sons.filter(k=>k.age>=16).sort((a,c)=>dynPos(c)-dynPos(a)||c.age-a.age);return ad[0]||[...sons].sort((a,c)=>c.age-a.age)[0]||_dh(f);}
  return _dh(f);};}
// ---------- Loyalität 0–100 ----------
function loyOf(p){if(!p)return 50;if(p.loy==null)p.loy=p.loyal?80:p.groll?20:55;return p.loy;}
function loyAdd(p,v){if(!p||!v)return;p.loy=clamp(loyOf(p)+v,0,100);if(p.loy>=75)p.loyal=1;else if(p.loyal&&p.loy<60)p.loyal=0;if(p.loy<25&&v<0)p.groll=1;else if(p.groll&&p.loy>=55)p.groll=0;}
function loyTxt(v){return v>=75?'treu ergeben':v>=55?'zuverlässig':v>=35?'unzufrieden':'unzuverlässig';}
function loyRound(f,D){const R=D.ruler,weak=dynPos(R)<=0||!!D.regent;for(const p of dynPool(D)){if(p.age<16||p.spOf!=null)continue;loyOf(p);
    if(p.loyal&&p.loy<75)p.loy=Math.max(p.loy,80);if(p.groll&&p.loy>35)p.loy=Math.min(p.loy,35);// Ereignisse setzen weiter die alten Merkmale
    let v=0;if(p.job)v+=0.4;if(weak)v-=0.2;if(p.groll)v-=0.3;if(!p.job&&!p.groll)v+=(55-p.loy)*0.01;
    if(p.job&&p.job.k==='gen'){const a=getArmy(p.job.aid);const h=a&&a.gen&&a.gen.fam===p.id?(a.gen.hon||0):0;if(h>(p.honL||0)){p.honL=h;v+=10;if(f===S.player)addLog(`${p.n} trägt nun einen Ehrentitel und ist dem Herrscher dankbar (Loyalität +10).`,true,'good');}}
    if(v)loyAdd(p,v);
    if(p.job&&p.job.k==='gov'){const G=govOf(f,p.job.reg);if(G&&G.fam===p.id&&G.loy!=null)G.loy=G.loy*0.85+p.loy*0.15;}}}
{const _rv=dynRival;dynRival=function(f){const x=_rv(f);if(!x||!x.k)return x;const l=loyOf(x.k);if(l>=75)return null;x.p=Math.min(0.6,x.p*clamp(1.6-l/60,0.25,1.6)*(lawOf(f)==='panaca'?1.3:1));return x;};}
{const _ff=dynFreeJob;dynFreeJob=function(f,p){if(p&&p.job&&p.job.k==='amb'){delete p.job;return;}const had=p&&p.job;_ff(f,p);if(had&&p)loyAdd(p,-6);};}
{const _jt=dynJobTxt;dynJobTxt=function(f,p){const j=p&&p.job;if(j&&j.k==='amb')return FACTIONS[j.g]&&alive(j.g)?'Botschafter · '+FACTIONS[j.g].name:'';return _jt(f,p);};}
function giftCost(){return Math.round(40*G());}
// ---------- Botschafter ----------
function ambOk(f,p,g){if(!p||p===dynOf(f).ruler||p.age<16||p.spOf!=null||p.job)return{ok:false,why:'Nicht möglich'};if(!alive(g)||g==='horde'||atWar(f,g))return{ok:false,why:'Krieg'};if(!inContact(f,g))return{ok:false,why:'Kein Kontakt'};
  const D=dynOf(f);if(dynPool(D).some(q=>q.job&&q.job.k==='amb'&&q.job.g===g))return{ok:false,why:'Dort ist schon ein Botschafter'};return{ok:true};}
function ambOf(f,g){const D=S.fac[f]&&S.fac[f].dyn;return D?dynPool(D).find(q=>q.job&&q.job.k==='amb'&&q.job.g===g)||null:null;}
function ambRound(f,D){for(const p of dynPool(D)){const j=p.job;if(!j||j.k!=='amb')continue;const g=j.g;
  if(!alive(g)||atWar(f,g)){delete p.job;if(f===S.player)addLog(`${p.n} kehrt als Botschafter von ${FACTIONS[g]?FACTIONS[g].name:'der Fremde'} an deinen Hof zurück.`,true,'info');continue;}
  const m=memOf(dip(f,g)).find(x=>x.k==='Botschafter'),cap=p.kenner===g?30:20;if((m?m.v:0)<cap)relAdd(f,g,p.kenner===g?2:1,'Botschafter');}}
// ---------- Personalunion: verbundenes Reich ----------
function puLord(g){const G=S.fac[g]&&S.fac[g].dyn;return G&&G.pu&&alive(G.pu.lord)?G.pu.lord:null;}
function puOf(x){return rivals(x).filter(g=>{const G=S.fac[g]&&S.fac[g].dyn;return G&&G.pu&&G.pu.lord===x;});}
function puCount(){let n=0;for(const g of PLAYABLE){const G=S.fac[g]&&S.fac[g].dyn;if(G&&G.pu&&alive(g))n++;}return n;}
function puOk(x,g){if(!x||!g||x===g||S.scen||isHumanP(g)||x==='horde'||g==='horde'||!alive(x)||!alive(g))return false;
  if(atWar(x,g)||relation(g,x)<30||!inContact(x,g))return false;
  if(puOf(x).length||puLord(x)||lordOf(g)||lordOf(x)===g||vassalsOf(g).length||puCount()>=2)return false;
  if(S.puT&&S.puT[x]!=null&&S.turn-S.puT[x]<40)return false;
  const D=dynOf(x),d=dip(x,g),tie=bloodOf(x,g).length>0||(D.ruler.sp&&D.ruler.sp.from===g)||(d.wed!=null&&S.turn-d.wed<=40);return tie&&provsOf(g).length>=2;}
function puSync(g){const G=S.fac[g]&&S.fac[g].dyn;if(!G||!G.pu)return;const x=G.pu.lord,D=S.fac[x]&&S.fac[x].alive&&S.fac[x].dyn;
  if(!D||!alive(g)){puEnd(g,'Das Reich des gemeinsamen Herrschers ist untergegangen');return;}
  const R=D.ruler;G.ruler={id:R.id,n:R.n,sex:R.sex,age:R.age,tr:(R.tr||[]).slice(),pa:R.pa,pu:1};G.house=D.house;G.kids=[];G.kin=[];G.heir=null;G.regent=0;}
function puStart(x,g,old){const G=dynOf(g),D=dynOf(x),d=dip(x,g),reign=Math.max(0,S.turn-(G.since||0));
  if(old){try{old.bn=old.bn||bynameOf(old,reign);dynDie(G,old,{h:G.house,r:reign});G.past=G.past||[];G.past.push({n:old.n,sex:old.sex,age:old.age,r:reign,y:S.year,h:G.house,tr:(old.tr||[]).slice(0,2)});if(G.past.length>8)G.past.shift();}catch(e){}}
  G.pu={lord:x,t:S.turn,h0:G.house,lh:D.house,gen:0};G.since=S.turn;delete G.rg;puSync(g);
  for(const y of rivals(g))if(y!==x&&isAlly(g,y)){const dd=dip(g,y);dd.st='peace';dd.vas=null;}
  d.st='ally';d.vas=g;d.vasT=S.turn;d.trib=null;d.pu={t:S.turn};relAdd(x,g,10,'Erbfall');S.puT=S.puT||{};S.puT[x]=S.turn;
  addMod(g,'order',-1,6,'Fremder Herrscher');
  addLog(`Erbfall: Das Herrscherhaus von ${FACTIONS[g].name} ist erloschen. ${D.ruler.n} aus dem Haus der ${D.house} erbt die Krone. ${FACTIONS[g].name} bleibt ein eigenes Reich, ist aber in Personalunion mit ${FACTIONS[x].name} verbunden.`,x===S.player||knows(g)||knows(x),x===S.player?'good':'info');
  if(x===S.player)try{chronAdd('ally',`Personalunion: ${D.ruler.n} erbt die Krone von ${FACTIONS[g].name}`);}catch(e){}}
function puEnd(g,why){const G=S.fac[g]&&S.fac[g].dyn;if(!G||!G.pu)return;const x=G.pu.lord,h0=G.pu.h0;G.pu=null;
  if(alive(g)){const r=orName(newPerson(Math.random()<0.85?'m':'f',28+Math.floor(Math.random()*14)),g);adultTraits(r);G.ruler=r;G.kids=[];G.kin=[];G.heir=null;G.since=S.turn;
    let L=[];try{L=(houseList(g)[ep()]||[]).slice();if(L.length<3&&!housePool(g))L=L.concat((HOUSES[ep()]||[]).filter(h=>!HOUSE_FREMD.has(h)));}catch(e){}const used=new Set();for(const y in S.fac)if(S.fac[y]&&S.fac[y].alive&&S.fac[y].dyn&&y!==g)used.add(S.fac[y].dyn.house);L=L.filter(h=>!used.has(h)&&h!==h0);if(L.length)G.house=rnd1x(L);
    addMod(g,'order',-1,4,'Neuer Herrscher');}
  if(S.fac[x]&&alive(g)){const d=dip(x,g);if(d.vas===g)d.vas=null;d.pu=null;d.st=relation(g,x)>=40?'ally':'peace';relAdd(x,g,-10,'Ende der Personalunion');}
  addLog(`${why||'Die Personalunion endet'}: ${FACTIONS[g].name} hat wieder einen eigenen Herrscher${alive(g)?' aus dem Haus der '+G.house:''}.`,x===S.player||knows(g),x===S.player?'bad':'info');
  if(x===S.player)try{chronAdd('lost',`Ende der Personalunion mit ${FACTIONS[g].name}`);}catch(e){}}
function puAfterLord(x,old){const D=S.fac[x]&&S.fac[x].dyn;if(!D)return;for(const g of puOf(x)){const G=S.fac[g].dyn;if(!G||!G.pu)continue;
  if(!alive(x)){puEnd(g,'Das Reich des gemeinsamen Herrschers ist untergegangen');continue;}
  if(D.ruler===old)continue;let p=0.15;const L=LAWS[lawOf(g)];if(D.ruler.sex==='f'&&L&&!L.fem)p+=0.35;if(relation(g,x)<20)p+=0.2;if(D.house!==G.pu.lh)p=1;if(D.ruler.age<16)p+=0.1;
  if(Math.random()<p){puEnd(g,`Mit dem Thronwechsel in ${FACTIONS[x].name} zerbricht die Personalunion`);continue;}
  G.pu.gen=(G.pu.gen||0)+1;puSync(g);if(x===S.player)addLog(`${D.ruler.n} folgt auch in ${FACTIONS[g].name} auf den Thron. Die Personalunion besteht fort.`,true,'good');}}
function puIntOk(p,f){const d=dip(p,f);if(!d.pu)return{ok:true};const since=S.turn-d.pu.t,rel=relation(f,p);if(since<30)return{ok:false,why:`Eingliedern erst nach 30 Runden Personalunion (noch ${30-since})`};if(rel<40)return{ok:false,why:'Beziehung unter +40'};return{ok:true};}
{const _vt=vassalTribute;vassalTribute=function(v){const t=_vt(v);try{const l=lordOf(v);if(l&&dip(l,v).pu)return Math.round(t*0.6);}catch(e){}return t;};}
{const _iv=integrateVassal;integrateVassal=function(lord,v){const d=dip(lord,v);if(d.pu){if(!isHumanP(lord)&&S.turn-d.pu.t<40)return;const G=S.fac[v]&&S.fac[v].dyn;if(G)G.pu=null;d.pu=null;addMod(lord,'order',-2,8,'Eingliederung des verbundenen Reiches');}_iv(lord,v);};}
{const _bd=dipBadge;dipBadge=function(f){const d=dip(S.player,f);if(d.pu)return`<span class="dtag ally">${d.vas===f?'Personalunion':'Personalunion (Herrscher)'}</span>`;return _bd(f);};}
{const _mt=marryTargets;marryTargets=function(f){return _mt(f).filter(g=>!puLord(g));};}
{const _tp=dynTakePartner;dynTakePartner=function(g,sex,age,noRuler){const l=puLord(g);if(l)return _tp(l,sex,age,noRuler);return _tp(g,sex,age,noRuler);};}
// ---------- Thronanwärter im Exil ----------
function exlOf(h){const F=S.fac[h];return F?(F.exl||(F.exl=[])):[];}
{const _de=dynExile;dynExile=function(f,k){const g=_de(f,k);try{if(g&&k){const D=S.fac[f].dyn;exlOf(g).push({from:f,id:k.id,n:k.n,sex:k.sex,age:k.age,tr:(k.tr||[]).slice(0,3),h:D?D.house:'',t:S.turn});
    if(g===S.player)addLog(`${k.n} aus dem Haus der ${D?D.house:''} flieht an deinen Hof und erhebt Anspruch auf den Thron von ${FACTIONS[f].name}. Solange er bei dir lebt, hast du einen Kriegsgrund. In der Diplomatie kannst du ihn ausliefern, in dein Haus aufnehmen oder im Krieg auf den Thron setzen.`,true,'info');}}catch(e){console.warn('Exil',e);}return g;};}
function exlRound(h){const F=S.fac[h];if(!F||!F.exl||!F.exl.length)return;const dy=AGE_TURN();F.exl=F.exl.filter(e=>{e.age+=dy;
  if(!alive(e.from)||S.turn-e.t>60||Math.random()<deathRisk({age:e.age,tr:e.tr})){if(h===S.player&&alive(e.from))addLog(`${e.n}, der Thronanwärter von ${FACTIONS[e.from].name}, ${S.turn-e.t>60?'gibt seinen Anspruch auf':'ist im Exil gestorben'}.`,true,'info');
    if(F.claims&&F.claims[e.from]&&!F.exl.some(x=>x!==e&&x.from===e.from))F.claims[e.from]=Math.min(F.claims[e.from],S.turn);return false;}
  F.claims=F.claims||{};F.claims[e.from]=Math.max(F.claims[e.from]||0,S.turn+5);return true;});}
function exlPerson(e,f){const p=newPerson(e.sex||'m',Math.round(e.age||30));p.n=e.n;p.tr=(e.tr||[]).slice();if(!p.tr.length)adultTraits(p);return p;}
function exlInstall(w,f,e){const G=dynOf(f),old=G.ruler,reign=Math.max(0,S.turn-(G.since||0));try{old.bn=old.bn||bynameOf(old,reign);dynDie(G,old,{h:G.house,r:reign});}catch(x){}
  const p=exlPerson(e,f);G.ruler=p;G.since=S.turn;G.heir=null;G.regent=0;delete G.rg;G.kids=[];if(e.h)G.house=e.h;exlOf(w).splice(exlOf(w).indexOf(e),1);
  if(S.fac[w].claims)delete S.fac[w].claims[f];
  if(!isHumanP(f)&&provsOf(f).length<=8&&!lordOf(f)&&!vassalsOf(f).length)makeVassal(w,f);else{relAdd(w,f,40,'Auf den Thron gesetzt');}
  addMod(f,'order',-2,6,'Neuer Herrscher von fremden Gnaden');
  addLog(`${e.n} besteigt mit Hilfe von ${FACTIONS[w].name} den Thron von ${FACTIONS[f].name}.`,w===S.player||f===S.player||knows(f),w===S.player?'good':'info');
  if(w===S.player)try{chronAdd('hist',`${e.n} wird auf den Thron von ${FACTIONS[f].name} gesetzt`);}catch(x){}}
{const _cb=cbOf;cbOf=function(f,x){const o=_cb(f,x);try{const e=S.fac[f]&&(S.fac[f].exl||[]).find(q=>q.from===x);if(e&&!o.some(c=>c.k==='praet'))o.push({k:'praet',n:'Thronanwärter',d:`${e.n} lebt an deinem Hof und erhebt Anspruch auf den Thron von ${FACTIONS[x].name}.`});}catch(e){}return o;};}
// ---------- Geiseln und Mündel ----------
function hosCand(f){const D=S.fac[f]&&S.fac[f].dyn;if(!D)return null;const h=dynHeir(f);return dynPool(D).filter(p=>p.age>=6&&p.age<=20&&!p.sp&&!p.bet&&!p.job&&p.spOf==null&&!(h&&h.id===p.id)).sort((a,b)=>(b.pa===D.ruler.id)-(a.pa===D.ruler.id)||a.age-b.age)[0]||null;}
function hosActive(d){return d&&d.hos&&(d.hos.until>S.turn||d.hos.cap);}
function hosReturn(d,why){const H=d.hos;if(!H)return;d.hos=null;const D=S.fac[H.from]&&S.fac[H.from].alive&&S.fac[H.from].dyn;if(!D||!H.p)return;const p=H.p;p.age+=Math.round(AGE_RATE()*Math.max(0,S.turn-H.t));if(p.age>=16&&(!p.tr||!p.tr.length))adultTraits(p);p.kenner=H.to;D.kin=D.kin||[];D.kin.push(p);try{dynNorm(H.from,D);}catch(e){}
  if(alive(H.to))relAdd(H.from,H.to,10,'Kenner des Hofes');
  if(H.from===S.player)addLog(`${p.n} kehrt ${why||'als Geisel'} vom Hof von ${FACTIONS[H.to]?FACTIONS[H.to].name:'?'} zurück. Er kennt den fremden Hof gut (als Botschafter dort doppelt wirksam).`.replace('Er kennt',p.sex==='f'?'Sie kennt':'Er kennt'),true,'good');
  else if(H.to===S.player)addLog(`Die Geisel ${p.n} kehrt nach ${FACTIONS[H.from].name} zurück.`,true,'info');}
function hosRound(f){for(const x of rivals(f)){const d=S.dip[dkey(f,x)];if(!d||!d.hos||d.hos.to!==f)continue;const H=d.hos;
  if(!alive(H.from)){d.hos=null;continue;}if(H.cap&&!atWar(f,H.from)){H.cap=0;H.until=Math.min(H.until,S.turn);}
  if(!H.cap&&H.until<=S.turn&&!atWar(f,H.from))hosReturn(d,'nach Ablauf des Friedenspfands');}}
{const _mp=makePeace;makePeace=function(a,b,t){let ws=0;try{ws=warScore(a,b);}catch(e){}_mp(a,b,t);
  try{if(S.scen||a==='horde'||b==='horde'||!S.fac[a]||!S.fac[b]||Math.abs(ws)<20)return;const W=ws>0?a:b,L=ws>0?b:a,d=dip(a,b);
    // Thronanwärter des Verlierers am Hof des Siegers: die KI setzt ihn ein, wenn sie klar gewonnen hat
    const e=(S.fac[W].exl||[]).find(q=>q.from===L);if(e&&!isHumanP(W)&&!isHumanP(L)&&Math.abs(ws)>=40){exlInstall(W,L,e);return;}
    if(d.hos)return;const pl=a===S.player||b===S.player;if(!pl&&Math.random()>0.3)return;const p=hosCand(L);if(!p)return;
    const D=S.fac[L].dyn;dynRemove(D,p);d.hos={from:L,to:W,id:p.id,n:p.n,t:S.turn,until:S.turn+20,p};
    if(L===S.player)addLog(`Als Friedenspfand lebt ${p.n} (${p.age}) nun 20 Runden am Hof von ${FACTIONS[W].name}. Bricht dein Reich den Frieden, ist die Geisel in Gefahr: Ruf −10, Ordnung −2.`,true,'bad');
    else if(W===S.player)addLog(`Als Friedenspfand schickt ${FACTIONS[L].name} ${p.n} (${p.age}) für 20 Runden an deinen Hof. Ein Kriegsbruch würde ${FACTIONS[L].name} teuer zu stehen kommen.`,true,'good');}catch(e){console.warn('Geisel',e);}};}
{const _dw=declareWar;declareWar=function(a,b,chain){const d=dip(a,b),H=d&&d.hos;let ret=false;
  try{if(H&&H.until>S.turn&&d.st!=='war'){if(H.from===a){trustAdd(a,-10,'Geisel im Stich gelassen');addMod(a,'order',-2,6,'Geisel in Feindeshand');relAdd(a,b,-20,'Friedenspfand gebrochen');H.cap=1;if(a===S.player)addLog(`Du brichst den Frieden, obwohl ${H.n} als Geisel am Hof von ${FACTIONS[b].name} lebt. Ruf −10, Ordnung −2 für 6 Runden.`,true,'bad');}
    else if(H.to===a){trustAdd(a,-6,'Geisel als Druckmittel');ret=true;}}}catch(e){}
  _dw(a,b,chain);if(ret)try{hosReturn(d,'bei Kriegsausbruch');}catch(e){}};}
// ---------- Ehen über Glaubensgrenzen ----------
function faithGap(f,g){try{const a=facRel(f),b=facRel(g);if(!a||!b||a===b)return 0;if(relRival(a,b))return 2;const r=relGap(a,b);return r&&r[1]>0?0:1;}catch(e){return 0;}}
function faithWedOk(f,g){if(g==null)return{ok:true};const k=faithGap(f,g);if(k===2&&relation(g,f)<40)return{ok:false,why:'Glaubensfeinde: Ehe erst ab Beziehung +40'};return{ok:true};}
{const _kw=kidWedOk;kidWedOk=function(f,k,g){const o=_kw(f,k,g);if(!o.ok)return o;return faithWedOk(f,g);};}
{const _cm=canMarry;canMarry=function(f,g){const o=_cm(f,g);if(!o.ok)return o;return faithWedOk(f,g);};}
{const _bo=dynBetOk;dynBetOk=function(f,p,g){const o=_bo(f,p,g);if(!o.ok)return o;return faithWedOk(f,g);};}
function faithWedFx(f,g,n){const k=faithGap(f,g);if(!k)return;if(k===2){addMod(f,'order',-2,6,'Ehe mit Glaubensfeinden');if(f===S.player)addLog(`Ehe über die Glaubensgrenze: ${n} heiratet in ein Haus anderen Glaubens, mit dem dein Glaube verfeindet ist. Der Ehepartner nimmt deinen Glauben an, doch Geistliche und Adel murren: Ordnung −2 für 6 Runden.`,true,'bad');}
  else if(tolOf(f)!==2){addMod(f,'order',-1,4,'Ehe mit Andersgläubigen');if(f===S.player)addLog(`${n} heiratet in ein Haus anderen Glaubens. Der Ehepartner nimmt deinen Glauben an, ein Teil des Hofes murrt: Ordnung −1 für 4 Runden (bei Toleranz nicht).`,true,'info');}}
{const _dw2=dynWed;dynWed=function(f,k,g,free){const q=_dw2(f,k,g,free);try{if(q&&g!=null){faithWedFx(f,g,k.n);if(!free&&faithGap(f,g)===2)S.fac[f].gold-=Math.round(marryCost()*0.5);}}catch(e){}return q;};}
// ---------- Rundenablauf ----------
function fam2Round(f){const F=S.fac[f];if(!F||!F.alive||!F.dyn)return;const D=F.dyn;
  if(D.lv!==3){D.lv=3;if(!S.scen){const nl=lawFor(f);if(nl==='tan'||nl==='osman'||nl==='panaca')D.law=nl;}}
  loyRound(f,D);ambRound(f,D);exlRound(f);hosRound(f);
  if(D.mund&&(!alive(D.mund)||D.mundId!==D.ruler.id))D.mund=null;}
{const _r=dynRound;dynRound=function(f){const D=S.fac[f]&&S.fac[f].dyn;if(D&&D.pu){try{puSync(f);}catch(e){console.warn('Personalunion',e);}return;}_r(f);try{fam2Round(f);}catch(e){console.warn('Familie 2',e);}};}
// Thronfolge: Personalunion, osmanische Thronfolge, Panaca, Fortbestand verbundener Reiche
{const _s=succeed;succeed=function(f,why){const F=S.fac[f],D=F&&F.dyn;if(D&&D.pu){puSync(f);return;}
  if(D&&F.alive&&!S.scen&&!dynHeir(f)&&!(D.kin||[]).length){let cl=null;try{cl=heirClaim(f);}catch(e){}if(cl&&puOk(cl,f)&&!inheritOk(cl,f)&&Math.random()<0.4){try{puStart(cl,f,D.ruler);return;}catch(e){console.warn('Personalunion',e);}}}
  const old=D?D.ruler:null;_s(f,why);
  try{const D2=S.fac[f]&&S.fac[f].dyn;if(!D2||!old)return;
    if(D2.ruler!==old){const law=lawOf(f);
      if(law==='osman'){const bro=(D2.kin||[]).filter(p=>p.sex==='m'&&p.pa===old.id&&p.id!==D2.ruler.id);for(const p of bro){if(p.job)dynFreeJob(f,p);dynRemove(D2,p);dynDie(D2,p);}D2.lt=S.turn;
        if(bro.length&&(f===S.player||knows(f)))addLog(`${FACTIONS[f].name}: ${D2.ruler.n} hat sich durchgesetzt. Seine Brüder (${bro.map(p=>p.n).join(', ')}) verlieren jeden Anspruch und verschwinden aus der Thronfolge.`,f===S.player,'info');}
      if(law==='panaca'){addMod(f,'tax',-0.05,10,'Panaca des verstorbenen Sapa Inka');if(f===S.player)addLog(`Die Panaca von ${bnN(old)} behält Hof und Güter des Verstorbenen: Steuern −5 % für 10 Runden.`,true,'info');}}
    puAfterLord(f,old);}catch(e){console.warn('Familie 2 Thronfolge',e);}};}
// ---------- Anzeige: Diplomatie ----------
{const _hh=dipHouseHtml;dipHouseHtml=function(g){const me=S.player;try{const G=S.fac[g]&&S.fac[g].dyn;
  if(G&&G.pu&&inContact(me,g)){const x=G.pu.lord,d=dip(me,g),ok=puIntOk(me,g);return`<div class="dphouse"><p class="note"><b>Personalunion</b> mit ${x===me?'deinem Reich':esc(FACTIONS[x].name)} seit ${S.turn-G.pu.t} Runden: ${esc(G.ruler.n)} aus dem Haus der ${esc(G.house)} trägt beide Kronen. ${FACTIONS[g].name} behält Verwaltung und Heer, folgt aber ${x===me?'dir':'seinem Herrscher'} in den Krieg und zahlt ${x===me?'dir ':''}einen Teil seiner Einkünfte.${x===me?` ${ok.ok?'Eingliedern ist jetzt möglich.':esc(ok.why)+'.'} Beim nächsten Thronwechsel kann die Union zerbrechen.`:''}</p></div>`;}}catch(e){}
  let s=_hh(g);try{if(!g||g===me||!S.fac[g]||!inContact(me,g))return s;const parts=[],btn=(a,l,dis)=>`<button class="btn block" data-dip="fam:${a}"${dis?' disabled':''}>${l}</button>`;
    const a=ambOf(me,g);if(a){const G=dynOf(g);parts.push(`<p class="note">Dein Botschafter ${esc(a.n)} berichtet vom Hof: ${[...dynPool(G)].slice(0,8).map(p=>`${esc(p.n)} (${esc(relOf(G,p))}, ${p.age})`).join(', ')||'keine weiteren Familienmitglieder'}.</p>`);}
    const d=dip(me,g),H=d.hos;if(H&&H.p)parts.push(`<p class="note">${H.from===me?`<b class="badc">Geisel:</b> ${esc(H.n)} aus deinem Haus lebt als Friedenspfand am Hof von ${esc(FACTIONS[g].name)}`:`<b class="okc">Geisel:</b> ${esc(H.n)} aus dem Haus der ${esc(dynOf(g).house)} lebt als Friedenspfand an deinem Hof`}${H.cap?' (in Gefangenschaft, bis Frieden herrscht)':`, noch ${Math.max(0,H.until-S.turn)} Runden`}.</p>`);
    for(const e of exlOf(me).filter(q=>q.from===g)){parts.push(`<p class="note"><b class="okc">Thronanwärter an deinem Hof:</b> ${esc(e.n)} (${Math.round(e.age)}) aus dem Haus der ${esc(e.h||'')} erhebt Anspruch auf den Thron von ${esc(FACTIONS[g].name)}. Solange er bei dir lebt, hast du einen Kriegsgrund.</p>`);
      parts.push(btn('ausl:'+e.id,`Ausliefern · Beziehung +20`)+btn('aufn:'+e.id,`In dein Haus aufnehmen · sein Blut gibt dir einen Erbanspruch`));
      if(atWar(me,g)){const ws=warScore(me,g);parts.push(btn('eins:'+e.id,ws>=30?`Frieden: ${esc(e.n)} auf den Thron setzen`:`Auf den Thron setzen (erst ab klarem Vorteil im Krieg, jetzt ${ws})`,ws<30));}}
    for(const e of exlOf(g).filter(q=>q.from===me)){const c=Math.round(100*G());parts.push(`<p class="note"><b class="badc">Dein Verwandter im Exil:</b> ${esc(e.n)} lebt am Hof von ${esc(FACTIONS[g].name)} und erhebt Anspruch auf deinen Thron. ${esc(FACTIONS[g].name)} hat dadurch einen Kriegsgrund gegen dich.</p>`+btn('zur:'+e.id,`Zurückholen und versöhnen · ${c} Gold (ab Beziehung 0)`,S.fac[me].gold<c||relation(g,me)<0||atWar(me,g)));}
    const GD=S.fac[g].dyn;if(GD&&isAlly(me,g)&&GD.regent&&GD.ruler.age<16&&!isHumanP(g)&&!GD.mund){const c=Math.round(60*G_());parts.push(btn('mund',`Den jungen ${esc(GD.ruler.n)} als Mündel aufnehmen · ${c} Gold · Beziehung +12 und dauerhaft +8, solange er herrscht`,S.fac[me].gold<c));}
    else if(GD&&GD.mund===me)parts.push(`<p class="note okc">${esc(GD.ruler.n)} ist an deinem Hof aufgewachsen (Mündel).</p>`);
    if(parts.length)s+=`<div class="dphouse">${parts.join('')}</div>`;}catch(e){console.warn('Familie 2 Diplomatie',e);}return s;};}
function G_(){return EPOCH_COST[ep()];}
{const _rp=relParts;relParts=function(a,b){const p=_rp(a,b);try{const d=dip(a,b);if(d.pu)p.push(['Gemeinsamer Herrscher',10]);if(hosActive(d)&&!d.hos.cap)p.push(['Geisel als Friedenspfand',12]);
  const A=S.fac[a]&&S.fac[a].dyn,B=S.fac[b]&&S.fac[b].dyn;if((A&&A.mund===b&&A.mundId===A.ruler.id)||(B&&B.mund===a&&B.mundId===B.ruler.id))p.push(['Mündel am Hof',8]);
  if((S.fac[a]&&(S.fac[a].exl||[]).some(e=>e.from===b))||(S.fac[b]&&(S.fac[b].exl||[]).some(e=>e.from===a)))p.push(['Thronanwärter am Hof',-10]);}catch(e){}return p;};}
{const _da=dipAction;dipAction=function(f,act){const p=S.player,d=dip(p,f),N=FACTIONS[f].name;
  if(act==='integrate'&&d.pu){const o=puIntOk(p,f);if(!o.ok){openDiplomacy(f,{ok:false,t:o.why});return;}}
  if(act==='unally'&&d.pu){puEnd(f,'Du gibst die Krone ab');refresh();openDiplomacy(f,{ok:true,t:`Die Personalunion mit ${N} ist aufgelöst.`});return;}
  if(!act.startsWith('fam:')){_da(f,act);return;}
  let msg=null;const[,k,id]=act.split(':');const e=k==='zur'?exlOf(f).find(q=>q.id===+id&&q.from===p):exlOf(p).find(q=>q.id===+id&&q.from===f);
  if(k==='ausl'&&e){exlOf(p).splice(exlOf(p).indexOf(e),1);if(S.fac[p].claims&&!exlOf(p).some(q=>q.from===f))delete S.fac[p].claims[f];relAdd(p,f,20,'Thronanwärter ausgeliefert');msg={ok:true,t:`${e.n} wird an ${N} ausgeliefert. Beziehung +20.`};}
  else if(k==='aufn'&&e){const D=dynOf(p),q=exlPerson(e,p);q.bl=f;q.pa=null;q.rel=q.sex==='f'?'Verwandte':'Verwandter';loyAdd(q,15);D.kin=D.kin||[];D.kin.push(q);
    const m=dynPool(D).find(x=>x!==q&&x.sex!==q.sex&&x.age>=16&&!x.sp&&!x.bet&&x.spOf==null);if(m&&q.age<=45){q.sp={id:m.id,n:m.n,sex:m.sex,age:m.age,from:null};m.sp={id:q.id,n:q.n,sex:q.sex,age:q.age,from:f};}
    exlOf(p).splice(exlOf(p).indexOf(e),1);S.fac[p].claims=S.fac[p].claims||{};S.fac[p].claims[f]=S.turn+30;relAdd(p,f,-10,'Thronanwärter aufgenommen');try{dynNorm(p,D);}catch(x){}
    msg={ok:true,t:`${e.n} gehört nun zu deinem Haus${m?' und heiratet '+m.n:''}. Sein Blut gibt deinem Haus einen Anspruch auf den Thron von ${N} (Beziehung −10).`};}
  else if(k==='eins'&&e&&atWar(p,f)&&warScore(p,f)>=30){makePeace(p,f);exlInstall(p,f,e);refreshOwnership();msg={ok:true,t:`Frieden: ${e.n} besteigt den Thron von ${N}.`};}
  else if(k==='zur'&&e){const c=Math.round(100*G());if(S.fac[p].gold>=c&&relation(f,p)>=0&&!atWar(p,f)){S.fac[p].gold-=c;S.fac[f].gold+=Math.round(c/2);const q=exlPerson(e,p);q.pa=null;q.loy=70;q.rel=q.sex==='f'?'Verwandte':'Verwandter';const D=dynOf(p);D.kin=D.kin||[];D.kin.push(q);try{dynNorm(p,D);}catch(x){}
      exlOf(f).splice(exlOf(f).indexOf(e),1);if(S.fac[f].claims&&!exlOf(f).some(q2=>q2.from===p))delete S.fac[f].claims[p];msg={ok:true,t:`${e.n} kehrt zurück und schwört dir Treue. ${N} verliert den Kriegsgrund.`};}
    else msg={ok:false,t:`${N} lässt ${e.n} nicht ziehen.`};}
  else if(k==='mund'){const G=dynOf(f),c=Math.round(60*G_());if(S.fac[p].gold>=c&&G.regent){S.fac[p].gold-=c;G.mund=p;G.mundId=G.ruler.id;relAdd(p,f,12,'Mündel');msg={ok:true,t:`Der junge ${G.ruler.n} wächst an deinem Hof auf. Die Bindung hält, solange er herrscht.`};}}
  if(msg){AUDIO.sfx(msg.ok?'recruit':'error');renderTop();}openDiplomacy(f,msg);};}
{const _od=openDiplomacy;openDiplomacy=function(f,msg){_od(f,msg);try{const d=dip(S.player,f);if(!d.pu)return;const b=document.querySelector('#dialog [data-dip="integrate"]');if(!b)return;const o=puIntOk(S.player,f),n=b.previousElementSibling;
  if(n&&n.classList.contains('note'))n.textContent=`Personalunion seit ${S.turn-d.pu.t} Runden, ${FACTIONS[f].name} zahlt ${vassalTribute(f)} Gold pro Runde. Eingliedern geht nach 30 Runden bei Beziehung ab +40 und kostet Ordnung −2 für 8 Runden.`;
  if(!o.ok)b.disabled=true;}catch(e){}};}
// ---------- Anzeige: Familie (Hof) und Personenblatt ----------
{const _fh=famHtml;famHtml=function(f){let s=_fh(f);try{const me=f,L=[];
  for(const g of puOf(me))L.push(`<b>${esc(FACTIONS[g].name)}</b> in Personalunion seit ${S.turn-S.fac[g].dyn.pu.t} Runden`);
  {const l=puLord(me);if(l)L.push(`Dein Reich ist in Personalunion mit ${esc(FACTIONS[l].name)} verbunden`);}
  for(const x of rivals(me)){const d=S.dip[dkey(me,x)];if(d&&d.hos&&d.hos.p)L.push(d.hos.from===me?`${esc(d.hos.n)} lebt als Geisel in ${esc(FACTIONS[x].name)}`:`${esc(d.hos.n)} aus ${esc(FACTIONS[x].name)} lebt als Geisel an deinem Hof`);}
  for(const e of exlOf(me))L.push(`Thronanwärter an deinem Hof: ${esc(e.n)} (Anspruch auf ${esc(FACTIONS[e.from].name)})`);
  for(const x of rivals(me))for(const e of(S.fac[x].exl||[]).filter(q=>q.from===me))L.push(`<span class="badc">${esc(e.n)} aus deinem Haus lebt im Exil in ${esc(FACTIONS[x].name)}</span>`);
  const D=dynOf(me);for(const p of dynPool(D))if(p.job&&p.job.k==='amb')L.push(`${esc(p.n)} ist Botschafter in ${esc(FACTIONS[p.job.g].name)}`);
  if(L.length)s=`<h3>Häuser und Höfe</h3><p class="note">${L.join(' · ')}</p>`+s;}catch(e){console.warn('Familie 2 Hof',e);}return s;};}
// ---------- Hausgesetz ändern (nur Spieler, bewusste Entscheidung) ----------
const LAW_ALT={prim:['sal','sen','best'],sal:['prim'],sen:['prim','best'],best:['prim','sen'],wahl:['prim'],tan:['prim','sen'],osman:['sen','best'],panaca:['best']};
const LAW_CD=30;
function lawCust(f){try{return lawFor(f);}catch(e){return'prim';}}
function lawOpts(f){const cur=lawOf(f),cu=lawCust(f),e=ep(),c=facCul(f),set=new Set([cu,...(LAW_ALT[cu]||[])]);
  if(set.has('sal')&&(c==='indigen'||['chinesisch','japanisch','koreanisch','indisch','persisch','arabisch','steppe','suedostasiatisch'].includes(c)||e<1))set.delete('sal');
  if(set.has('best')&&cu!=='best'&&cu!=='panaca'&&cu!=='osman'&&e>=2)set.delete('best');
  if(set.has('sen')&&cu==='prim'&&e>=3)set.delete('sen');
  set.delete(cur);return[...set].filter(k=>LAWS[k]);}
function lawCost(f,k){const back=k===lawCust(f);return{gold:back?80+20*ep():150+40*ep(),adel:back?-5:-12,order:back?0:-1,ot:6,back};}
function lawWhy(f){const D=dynOf(f);if(!D)return'Kein Herrscherhaus';if(S.scen&&S.scen.id==='haudenosaunee')return'Bei den Haudenosaunee wählen die Clanmütter.';
  if(D.pu)return'Das Reich ist in Personalunion gebunden.';if(D.regent)return'Während einer Regentschaft kann das Hausgesetz nicht geändert werden.';
  if(D.pret)return'Erst muss der Thronstreit beendet sein.';const cd=(D.lawT==null?-999:D.lawT)+LAW_CD-S.turn;if(cd>0)return`Erst in ${cd} Runden wieder möglich.`;return'';}
function lawBoxHtml(f){try{if(f!==S.player)return'';const D=dynOf(f);if(!D)return'';const L=LAWS[lawOf(f)],cu=lawCust(f),why=lawWhy(f),opts=lawOpts(f);
  return`<div class="famline"><span>Hausgesetz</span><b>${esc(L.n)}${lawOf(f)===cu?' <small class="muted">(Brauch)</small>':' <small class="muted">(geändert)</small>'}</b></div>`+
   (opts.length?`<p class="note" style="margin:2px 0 8px">${why?esc(why):`Das Hausgesetz kann geändert werden, danach ${LAW_CD} Runden nicht mehr.`} <button class="btn" onclick="lawOpen()"${why?' disabled':''}>Hausgesetz ändern</button></p>`:'');}catch(e){return'';}}
function lawOpen(){const f=S.player,why=lawWhy(f);if(why){toast(why);return;}const F=S.fac[f],cu=lawCust(f);
  const rows=lawOpts(f).map(k=>{const L=LAWS[k],c=lawCost(f,k),ok=F.gold>=c.gold;
    return`<button class="arow" data-lawset="${k}"${ok?'':' disabled'}><span class="nm"><b>${esc(L.n)}${k===cu?' · Brauch des Reiches':''}</b><small style="display:block">${esc(L.d)}</small><small style="display:block;margin-top:2px">Kosten: ${c.gold} Gold · Adel ${c.adel}${c.order?` · Ordnung ${c.order} für ${c.ot} Runden`:''}${ok?'':' · zu wenig Gold'}</small></span></button>`;}).join('');
  showModal(`${heroOr('ev_hausgesetz',null,S.turn)}<h2>Hausgesetz ändern</h2><p class="sub">Jetzt: <b>${esc(LAWS[lawOf(f)].n)}</b></p><p class="note">Ein neues Gesetz gilt ab der nächsten Thronfolge. Ein Gesetz gegen den Brauch des Reiches verärgert den Adel stärker als die Rückkehr zum Brauch. Danach ist ${LAW_CD} Runden keine weitere Änderung möglich.</p><div class="list">${rows}</div>`,[{label:'Abbrechen',fn:()=>openHof('fam')}]);
  const d=$('#dialog');if(d)d.querySelectorAll('[data-lawset]').forEach(b=>b.onclick=()=>{lawSet(f,b.dataset.lawset);AUDIO.sfx('click');renderTop();openHof('fam');});}
function lawSet(f,k){const D=dynOf(f),F=S.fac[f];if(!D||!LAWS[k]||lawWhy(f)||!lawOpts(f).includes(k))return false;const c=lawCost(f,k);if(F.gold<c.gold)return false;
  const old=LAWS[lawOf(f)].n;F.gold-=c.gold;const P=polOf(f);P.adel=Math.max(0,Math.min(100,P.adel+c.adel));if(c.order)addMod(f,'order',c.order,c.ot,'Neues Hausgesetz');
  D.law=k;D.lawSet=c.back?0:1;D.lawT=S.turn;if((k==='sen'||k==='wahl'||k==='tan')&&D.heir!=null)D.heir=null;
  if(f===S.player){addLog(`Das Haus der ${D.house} gibt sich ein neues Gesetz: ${LAWS[k].n} statt ${old}. ${c.gold} Gold, Adel ${c.adel}${c.order?`, Ordnung ${c.order} für ${c.ot} Runden`:''}.`,true,'info');try{chronAdd('hist',`Neues Hausgesetz: ${LAWS[k].n}`);}catch(e){}}
  return true;}
{const _j=dynJump;dynJump=function(years){const keep={};try{for(const f of PLAYABLE){const D=S.fac[f]&&S.fac[f].dyn;if(D&&D.lawSet&&D.law)keep[f]=D.law;}}catch(e){}_j(years);try{for(const f in keep){const D=S.fac[f]&&S.fac[f].dyn;if(D&&!D.pu)D.law=keep[f];}}catch(e){}};}
{const _fh=famHtml;famHtml=function(f){let s=_fh(f);try{s=lawBoxHtml(f)+s;}catch(e){}return s;};}
{const _fc=famHtml;famHtml=function(f){let s=_fc(f);try{s+=claimsHtml(f);}catch(e){}return s;};}
{const _sh=dynSheet;dynSheet=function(f,id){_sh(f,id);try{const D=dynOf(f),p=id===D.ruler.id?null:dynPool(D).find(x=>x.id===id);if(!p||p.age<16||p.spOf!=null)return;const dl=$('#dialog');if(!dl)return;
  const sh=dl.querySelector('.dpsheet'),row=dl.querySelector('.dpsheet + .row');const l=Math.round(loyOf(p));
  if(sh)sh.insertAdjacentHTML('beforeend',`<div class="dpl"><span>Loyalität</span><b>${l} · ${loyTxt(l)}${p.kenner&&FACTIONS[p.kenner]?` · kennt den Hof von ${esc(FACTIONS[p.kenner].name)}`:''}</b></div>`);
  if(row){const gc=giftCost(),cd=(p.giftT||-99)+10-S.turn;row.insertAdjacentHTML('beforeend',`<button class="btn" data-dyngift="${p.id}"${cd>0||S.fac[f].gold<gc?' disabled':''}>${cd>0?`Ehrengeschenk wieder in ${cd} Runden`:`Ehrengeschenk · ${gc} Gold · Loyalität +15`}</button>`+(!p.job?`<button class="btn" data-dynamb="${p.id}">Botschafter</button>`:p.job.k==='amb'?`<button class="btn" data-dynambx="${p.id}">Botschafter zurückrufen</button>`:''));}
  dl.querySelectorAll('[data-dyngift]').forEach(b=>b.onclick=()=>{const gc=giftCost();if(S.fac[f].gold<gc)return;S.fac[f].gold-=gc;p.giftT=S.turn;loyAdd(p,15);AUDIO.sfx('recruit');renderTop();dynSheet(f,p.id);});
  dl.querySelectorAll('[data-dynambx]').forEach(b=>b.onclick=()=>{delete p.job;AUDIO.sfx('click');dynSheet(f,p.id);});
  dl.querySelectorAll('[data-dynamb]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');const rows=rivals(f).filter(g=>g!=='horde'&&knows(g)&&inContact(f,g)&&!atWar(f,g)).map(g=>{const c=ambOk(f,p,g);return{g,b:esc(FACTIONS[g].name),s:c.ok?`Beziehung +1 je Runde bis +${p.kenner===g?30:20}${p.kenner===g?' (kennt diesen Hof: doppelt)':''} · genaue Kenntnis des fremden Hauses`:esc(c.why),dis:!c.ok};});
    dynPick(`${p.n} als Botschafter`,rows,r=>{p.job={k:'amb',g:r.g};loyAdd(p,5);if(f===S.player)addLog(`${p.n} geht als Botschafter an den Hof von ${FACTIONS[r.g].name}.`,true,'good');});});}catch(e){console.warn('Familie 2 Personenblatt',e);}};}

// Amerika: Hilfsfunktionen für die Ereignisse der Völker der Neuen Welt
function amOf(f){try{if(facCul(f)!=='indigen'||ep()<3)return false;const c=capC(f);return c!=null&&PROV_DEF[c].lon<-30;}catch(e){return false;}}
function amNb(f){const o=new Set();for(const pi of provsOf(f))for(const n of ADJ[pi]||[]){const w=S.prov[n].owner;if(w&&w!=='frei'&&w!==f&&alive(w))o.add(w);}return[...o];}
function amContact(f){for(const pi of provsOf(f))for(const n of ADJ[pi]||[]){const w=S.prov[n].owner;if(w&&w!=='frei'&&w!==f&&alive(w)&&facCul(w)!=='indigen')return{pi:n,o:w};}return null;}
// Habescha-Paket: Provinzen Eritrea/Tigray, Einmal-Merker je Reich
const HB_ERI=['adulis','hamasien','keren','akordat','dahlak','aksum'];
function hbPi(f,ids){for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner===f)return i;}return null;}
function hbOnce(f,k){const F=S.fac[f];return!(F.hbEv&&F.hbEv[k]);}
function hbMark(f,k){const F=S.fac[f];(F.hbEv=F.hbEv||{})[k]=S.turn;}
function hbTew(f){const c=capitalOf(f);return c!=null&&S.prov[c].rel==='tewahedo';}
const EVENTS=[
  {id:'hb_kosmas',img:'ev_adulis_af',title:()=>'Der Reisende aus Alexandria',text:c=>`Ein Kaufmann aus Alexandria namens Kosmas ist in ${PROV_DEF[c.pi].city} an Land gegangen. Er ist bis nach Indien gesegelt und schreibt alles auf, was er sieht. Vor dem Stadttor steht ein alter Marmorthron mit einer griechischen Inschrift über die Siege früherer Könige. Kosmas bittet, sie abschreiben zu dürfen.`,
   ctx:f=>{if(!addonOn('af')||ep()!==1||!hbOnce(f,'kosmas'))return null;const pi=hbPi(f,['adulis']);return pi!=null?{pi}:null;},opts:[
    {label:'Die Inschrift abschreiben lassen',desc:()=>'Kultur +40, Forschung +5 % für 10 Runden',fx:f=>{hbMark(f,'kosmas');S.culture[f]=(S.culture[f]||0)+40;addMod(f,'rp',0.05,10,'Bericht des Kosmas');}},
    {label:'Zoll auf seine Waren erheben',desc:()=>`+${Math.round(80*G())} Gold`,fx:f=>{hbMark(f,'kosmas');S.fac[f].gold+=Math.round(80*G());}}]},
  {id:'hb_abba_salama',img:'ev_gelehrte',title:()=>'Abba Salama',text:()=>'Frumentius ist nach Alexandria gereist. Dort hat ihn der Patriarch Athanasius zum Bischof geweiht und zurückgeschickt. Das Volk nennt ihn Abba Salama, Vater des Friedens. Er will Priester weihen und Kirchen bauen, auch weit weg von der Hauptstadt.',
   ctx:f=>habOf(f)&&ep()===1&&hbTew(f)&&hbOnce(f,'salama')?{}:null,opts:[
    {label:'Kirchen im ganzen Land bauen',cost:()=>Math.round(80*G()),desc:()=>'Alle Provinzen nehmen den Glauben schneller an, Ordnung +1 für 10 Runden',fx:f=>{hbMark(f,'salama');for(const pi of provsOf(f))S.prov[pi].rp=(S.prov[pi].rp||0)+30;addMod(f,'order',1,10,'Abba Salama');try{faithReset();}catch(e){}}},
    {label:'Erst die Hauptstadt festigen',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>{hbMark(f,'salama');addMod(f,'order',1,5,'Bischof in der Hauptstadt');}}]},
  {id:'hb_neun_heilige',img:'ev_gelehrte',title:()=>'Die Neun Heiligen',text:()=>'Neun Mönche aus dem Römischen Reich sind ins Hochland gekommen. Sie übersetzen die Bibel in Ge’ez und suchen Orte für Klöster. Einer von ihnen, Abune Aregawi, will auf einem Tafelberg beten, den man nur an einem Seil erklimmen kann: Debre Damo.',
   ctx:f=>habOf(f)&&ep()===1&&hbTew(f)&&hbOnce(f,'neun')?{}:null,opts:[
    {label:'Klöster stiften',cost:()=>Math.round(100*G()),desc:()=>'Kloster in der Hauptstadt, Forschung +10 % für 20 Runden',fx:f=>{hbMark(f,'neun');const c=capitalOf(f);if(c!=null){const b=S.prov[c].b;b.kloster=Math.max(1,b.kloster||0);}addMod(f,'rp',0.1,20,'Die Neun Heiligen');}},
    {label:'Die Mönche ziehen lassen',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>{hbMark(f,'neun');addMod(f,'order',1,5,'Segen der Mönche');}}]},
  {id:'hb_debre_bizen',img:'ev_gelehrte',title:()=>'Das Kloster über den Wolken',text:c=>`Um das Jahr 1350 steigt ein Mönch namens Filipos auf einen Berg hoch über ${PROV_DEF[c.pi].name}. Dort oben, wo morgens die Wolken unter einem liegen, gründet er ein Kloster: Debre Bizen. Bald kommen Schüler, und die Mönche bitten um Land, das sie bebauen dürfen.`,
   ctx:f=>{if(!habOf(f)||ep()!==2||!hbOnce(f,'bizen'))return null;const pi=hbPi(f,['hamasien']);return pi!=null?{pi}:null;},opts:[
    {label:'Land schenken',cost:()=>Math.round(60*G()),desc:()=>'Kloster in Hamasien, Ordnung +1 und Forschung +5 % für 15 Runden',fx:(f,c)=>{hbMark(f,'bizen');const b=S.prov[c.pi].b;b.kloster=Math.max(1,b.kloster||0);addMod(f,'order',1,15,'Debre Bizen');addMod(f,'rp',0.05,15,'Debre Bizen');}},
    {label:'Abgaben vom Klosterland verlangen',desc:()=>`+${Math.round(70*G())} Gold, Unruhe +1 in Hamasien`,fx:(f,c)=>{hbMark(f,'bizen');S.fac[f].gold+=Math.round(70*G());const P=S.prov[c.pi];P.unrest=Math.min(8,(P.unrest||0)+1);}}]},
  {id:'hb_bahr_negash',img:'ev_thron',title:()=>'Der König des Meeres',text:c=>`In ${PROV_DEF[c.pi].city} sitzt der Bahr Negash, der König des Meeres. Er herrscht über das Land zwischen Hochland und Küste und hält den Weg nach Massawa offen. Nun schickt er Boten: Er will eigene Truppen und einen Anteil am Zoll.`,
   ctx:f=>{if(!habOf(f)||facPid(f)==='medri_bahri'||ep()<2||ep()>3)return null;const pi=hbPi(f,['hamasien']);return pi!=null?{pi}:null;},opts:[
    {label:'Ihm den Zoll überlassen',desc:()=>'Ordnung +2 für 15 Runden, Steuern −5 % für 15 Runden',fx:f=>{addMod(f,'order',2,15,'Treuer Bahr Negash');addMod(f,'tax',-0.05,15,'Zoll für Debarwa');}},
    {label:'Ihn an seine Pflicht erinnern',desc:()=>'Steuern +8 % für 15 Runden, Unruhe +2 in Hamasien und Keren',fx:f=>{addMod(f,'tax',0.08,15,'Zoll von Massawa');for(const id of ['hamasien','keren']){const i=PI[id];if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=Math.min(8,(S.prov[i].unrest||0)+2);}}}]},
  {id:'hb_massawa_1557',img:'ev_ueberfall',title:()=>'Janitscharen in Massawa',text:()=>'Im Jahr 1557 landen osmanische Truppen in Massawa. Özdemir Pascha macht die Küste zur Provinz Habesch und zieht hinauf bis Debarwa. Der Sultan verlangt Tribut, sonst kommen die Kanonen.',
   ctx:f=>habOf(f)&&ep()===3&&hbOnce(f,'massawa')&&hbPi(f,['adulis','hamasien','keren','dahlak'])!=null?{}:null,opts:[
    {label:'Tribut zahlen',cost:()=>Math.round(120*G()),desc:()=>'Ordnung +1 für 10 Runden, Beziehung zu den Osmanen +20',fx:f=>{hbMark(f,'massawa');addMod(f,'order',1,10,'Tribut an den Sultan');try{const d=dip(f,'osmanen');d.rel=clamp((d.rel||0)+20,-100,100);}catch(e){}}},
    {label:'Die Pässe sperren',desc:()=>'Garnison +25 % und Angriff +5 % für 15 Runden, Beziehung zu den Osmanen −20',fx:f=>{hbMark(f,'massawa');addMod(f,'gar',0.25,15,'Pässe gesperrt');addMod(f,'atk',0.05,15,'Gegen die Janitscharen');try{const d=dip(f,'osmanen');d.rel=clamp((d.rel||0)-20,-100,100);}catch(e){}}}]},
  {id:'hb_timkat',img:'ev_ernte',title:()=>'Timkat',text:c=>`Im Januar feiert ${PROV_DEF[c.pi].city} Timkat, die Taufe Christi. Priester tragen die Tabots, die heiligen Tafeln, in bunten Tüchern zum Wasser. Die ganze Nacht wird gesungen und gebetet. Am Morgen segnet der Priester das Wasser, und die Menschen springen hinein.`,
   ctx:f=>{if(!habOf(f)||ep()<1||!hbTew(f))return null;return{pi:capitalOf(f)};},opts:[
    {label:'Ein großes Fest ausrichten',cost:()=>Math.round(70*G()),desc:()=>'Ordnung +2 für 10 Runden',fx:f=>addMod(f,'order',2,10,'Timkat')},
    {label:'Schlicht feiern',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>addMod(f,'order',1,5,'Timkat')}]},
  {id:'hb_buna',img:'ev_haendler',title:()=>'Die Kaffeezeremonie',text:()=>'Im Hof werden grüne Kaffeebohnen über dem Feuer geröstet. Der Rauch zieht mit Weihrauch durch den Raum, das Wasser kocht in der Jebena, der Tonkanne. Drei Runden werden getrunken: Abol, Tona und Bereka. Die dritte bringt Segen. Heute sind Gesandte aus fremden Ländern eingeladen.',
   ctx:f=>habOf(f)&&ep()>=3&&rivals(f).some(x=>!atWar(f,x))?{}:null,opts:[
    {label:'Die Gesandten bewirten',desc:()=>'Beziehung zu allen Reichen ohne Krieg +8',fx:f=>{for(const x of rivals(f))if(!atWar(f,x))try{const d=dip(f,x);d.rel=clamp((d.rel||0)+8,-100,100);}catch(e){}}},
    {label:'Kaffee an die Händler verkaufen',desc:()=>`+${Math.round(90*G())} Gold`,fx:f=>{S.fac[f].gold+=Math.round(90*G());}}]},
  {id:'hb_zemene',img:'ev_erbstreit',title:()=>'Das Zeitalter der Fürsten',text:()=>'Der Kaiser in Gondar ist nur noch ein Name. Die Ras in Tigray, Gojjam und Yejju führen Krieg gegeneinander und setzen Kaiser ein und ab, wie es ihnen gefällt. Die Chronisten nennen diese Zeit Zemene Mesafint, das Zeitalter der Fürsten.',
   ctx:f=>habOf(f)&&ep()===4&&hbOnce(f,'zemene')&&provsOf(f).length>=3?{}:null,opts:[
    {label:'Die Fürsten gegeneinander ausspielen',desc:()=>`+${Math.round(100*G())} Gold, Ordnung −1 für 10 Runden`,fx:f=>{hbMark(f,'zemene');S.fac[f].gold+=Math.round(100*G());addMod(f,'order',-1,10,'Zwist der Ras');}},
    {label:'Die Großen an den Hof rufen',cost:()=>Math.round(100*G()),desc:()=>'Ordnung +1 für 15 Runden, Steuern −5 % für 15 Runden',fx:f=>{hbMark(f,'zemene');addMod(f,'order',1,15,'Versöhnung der Ras');addMod(f,'tax',-0.05,15,'Geschenke an die Ras');}}]},
  {id:'hb_tewodros',img:'ev_thron',title:()=>'Der Mann aus Qwara',text:()=>'Ein Mann aus dem Grenzland von Qwara hat einen Ras nach dem anderen besiegt. Er heißt Kassa Haylu. Im Februar 1855 lässt er sich zum Kaiser krönen und nennt sich Tewodros. Er will das Land einen, die Macht der Fürsten brechen und eigene Kanonen gießen lassen.',
   ctx:f=>habOf(f)&&ep()===4&&!hbOnce(f,'zemene')&&hbOnce(f,'tewodros')?{}:null,opts:[
    {label:'Mit eiserner Hand einen',desc:()=>'Angriff +10 % für 20 Runden, Unruhe +2 in vier Provinzen',fx:f=>{hbMark(f,'tewodros');addMod(f,'atk',0.1,20,'Tewodros');const c=capitalOf(f);provsOf(f).filter(pi=>pi!==c).slice(0,4).forEach(pi=>{const P=S.prov[pi];P.unrest=Math.min(8,(P.unrest||0)+2);});}},
    {label:'Mit Reformen einen',cost:()=>Math.round(120*G()),desc:()=>'Ordnung +1 und Steuern +5 % für 30 Runden',fx:f=>{hbMark(f,'tewodros');addMod(f,'order',1,30,'Reformen des Tewodros');addMod(f,'tax',0.05,30,'Reformen des Tewodros');}}]},

  {id:'am_tribut',title:()=>'Die Tributlisten',text:()=>'Die Steuereintreiber legen die Listen vor: Kakao, Baumwollmäntel, Federn und Jade aus den unterworfenen Städten. Manche Städte murren über die Last.',ctx:f=>amOf(f)&&['meso','tarasken','maya'].includes(amGroup(f))&&provsOf(f).length>=3?{}:null,opts:[
    {label:'Den Tribut erhöhen',desc:()=>`+${Math.round(110*G())} Gold, Ordnung −1 für 8 Runden`,fx:f=>{S.fac[f].gold+=Math.round(110*G());addMod(f,'order',-1,8,'Hoher Tribut');}},
    {label:'Den Tribut senken',desc:()=>'Ordnung +1 für 12 Runden, Steuern −5 % für 12 Runden',fx:f=>{addMod(f,'order',1,12,'Milder Tribut');addMod(f,'tax',-0.05,12,'Milder Tribut');}}]},
  {id:'am_blumenkrieg',title:()=>'Ein Blumenkrieg',text:()=>'Die Priester verlangen einen Xochiyaoyotl, einen Blumenkrieg: kein Krieg um Land, sondern ein verabredeter Kampf um Gefangene für die Götter.',ctx:f=>amOf(f)&&facPid(f)==='azteken'?{}:null,opts:[
    {label:'Den Blumenkrieg ausrufen',cost:()=>Math.round(60*G()),desc:()=>'Angriff +8 % und Ordnung +1 für 12 Runden, Beziehung zu allen Nachbarn −8',fx:f=>{addMod(f,'atk',0.08,12,'Blumenkrieg');addMod(f,'order',1,12,'Blumenkrieg');for(const x of amNb(f))relAdd(f,x,-(8),'Blumenkrieg');}},
    {label:'Die Priester vertrösten',desc:()=>'Ordnung −1 für 6 Runden',fx:f=>addMod(f,'order',-1,6,'Unzufriedene Priester')}]},
  {id:'am_mita',title:()=>'Die Mitʼa ruft',text:()=>'Jede Dorfgemeinschaft schickt Arbeiter für Straßen, Terrassen und Speicher des Reiches. Die Fürsten fragen, wohin die Arbeit fließen soll.',ctx:f=>amOf(f)&&['anden','muisca'].includes(amGroup(f))?{}:null,opts:[
    {label:'Terrassen und Speicher',cost:()=>Math.round(70*G()),desc:()=>'Bevölkerungswachstum +0,4 % für 20 Runden',fx:f=>addMod(f,'grow',0.004,20,'Terrassen')},
    {label:'Straßen und Rasthäuser',cost:()=>Math.round(70*G()),desc:()=>'Ordnung +1 und Steuern +5 % für 15 Runden',fx:f=>{addMod(f,'order',1,15,'Reichsstraße');addMod(f,'tax',0.05,15,'Reichsstraße');}}]},
  {id:'am_quipu',title:()=>'Die Knotenschnüre',text:()=>'Die Quipucamayoc verzeichnen auf ihren Knotenschnüren jede Herde, jeden Speicher und jeden Arbeitsdienst des Reiches.',ctx:f=>amOf(f)&&amGroup(f)==='anden'?{}:null,opts:[
    {label:'Eine Zählung anordnen',desc:()=>'Steuern +8 % für 15 Runden',fx:f=>addMod(f,'tax',0.08,15,'Zählung')},
    {label:'Die Amautas lehren lassen',cost:()=>Math.round(50*G()),desc:()=>'Forschung +15 % für 15 Runden',fx:f=>addMod(f,'rp',0.15,15,'Amautas')}]},
  {id:'am_fremde',title:()=>'Fremde an der Grenze',text:c=>`Bei ${PROV_DEF[c.pi].name} sind Fremde aufgetaucht: bärtige Männer in Eisen, mit Donnerrohren und großen Tieren, auf denen sie reiten. Sie nennen sich ${FACTIONS[c.o].name}.`,ctx:f=>{if(!amOf(f)||S.fac[f].amMet)return null;return amContact(f);},opts:[
    {label:'Gesandte und Handel',desc:c=>`Forschung +10 % für 15 Runden, Beziehung zu ${FACTIONS[c.o].name} +15`,fx:(f,c)=>{S.fac[f].amMet=1;addMod(f,'rp',0.1,15,'Fremde Waren');if(c&&c.o&&alive(c.o))relAdd(f,c.o,(15),'Fremde Waren');}},
    {label:'Sie zurückwerfen',desc:c=>`Angriff +10 % für 10 Runden, Beziehung zu ${FACTIONS[c.o].name} −15`,fx:(f,c)=>{S.fac[f].amMet=1;addMod(f,'atk',0.1,10,'Gegen die Fremden');if(c&&c.o&&alive(c.o))relAdd(f,c.o,-(15),'Feindseligkeit gegen Fremde');}}]},
  {id:'am_pocken',title:()=>'Das fremde Fieber',text:()=>'Krankheiten ziehen den Fremden voraus. Ganze Dörfer liegen fiebernd, die Heiler kennen kein Mittel dagegen.',ctx:f=>!amkPoxOn()&&amOf(f)&&ep()===3&&!S.fac[f].amPox&&S.fac[f].amMet&&amContact(f)?{}:null,opts:[
    {label:'Die Kranken absondern',cost:()=>Math.round(60*G()),desc:()=>'Bevölkerung −15 % überall, Ordnung −1 für 6 Runden',fx:f=>{S.fac[f].amPox=1;popAll(f,0.85);addMod(f,'order',-1,6,'Seuche');}},
    {label:'Die Götter anrufen',desc:()=>'Bevölkerung −25 % überall, Ordnung +1 für 6 Runden',fx:f=>{S.fac[f].amPox=1;popAll(f,0.75);addMod(f,'order',1,6,'Gebete');}}]},
  {id:'am_frieden',title:()=>'Das Gesetz des Großen Friedens',text:()=>'Am Ratsfeuer von Onondaga erinnern die Clanmütter an das Gesetz des Großen Friedens: Die Nationen des Bundes sollen mit einer Stimme sprechen.',ctx:f=>amOf(f)&&facPid(f)==='irokesen_v'?{}:null,opts:[
    {label:'Den Rat einberufen',desc:()=>'Ordnung +1 für 15 Runden, Beziehung zu allen Nachbarn +6',fx:f=>{addMod(f,'order',1,15,'Großer Frieden');for(const x of amNb(f))relAdd(f,x,(6),'Großer Frieden');}},
    {label:'Die Kriegshäuptlinge stärken',desc:()=>'Angriff +8 % für 12 Runden',fx:f=>addMod(f,'atk',0.08,12,'Kriegshäuptlinge')}]},
  {id:'am_malon',title:()=>'Der Malón',text:()=>'Die Lonkos wollen einen Malón: einen schnellen Raubzug über die Grenze, um Vieh, Beute und Ruhm zu holen.',ctx:f=>amOf(f)&&facPid(f)==='mapuche'&&amNb(f).length?{}:null,opts:[
    {label:'Den Malón erlauben',desc:()=>`+${Math.round(90*G())} Gold, Beziehung zu allen Nachbarn −10`,fx:f=>{S.fac[f].gold+=Math.round(90*G());for(const x of amNb(f))relAdd(f,x,-(10),'Malón');}},
    {label:'Zu einem Parlament laden',desc:()=>'Beziehung zu allen Nachbarn +10, Ordnung +1 für 8 Runden',fx:f=>{for(const x of amNb(f))relAdd(f,x,(10),'Parlament');addMod(f,'order',1,8,'Parlament');}}]},
  {id:'am_salz',title:()=>'Das Salz von Zipaquirá',text:()=>'Aus den Salzquellen der Hochebene kochen die Muisca Salzbrote, die bis an die Küste gehandelt werden. In der Lagune von Guatavita wartet der Zipa auf das Goldopfer.',ctx:f=>amOf(f)&&facPid(f)==='muisca'?{}:null,opts:[
    {label:'Salz verkaufen',desc:()=>`+${Math.round(80*G())} Gold, Handel +3 für 10 Runden`,fx:f=>{S.fac[f].gold+=Math.round(80*G());addMod(f,'trade',3,10,'Salzhandel');}},
    {label:'Gold in der Lagune opfern',cost:()=>Math.round(60*G()),desc:()=>'Ordnung +2 für 10 Runden',fx:f=>addMod(f,'order',2,10,'Goldopfer')}]},
  {id:'am_bison',title:()=>'Die großen Herden',text:()=>'Die Bisonherden ziehen nach Süden. Mit den Pferden können die Jäger ihnen folgen wie nie zuvor, und Händler aus Santa Fe wollen Felle und Pferde.',ctx:f=>amOf(f)&&facPid(f)==='komantschen'?{}:null,opts:[
    {label:'Eine große Jagd',desc:()=>'Bevölkerungswachstum +0,5 % für 10 Runden',fx:f=>addMod(f,'grow',0.005,10,'Bisonjagd')},
    {label:'Mit Fellen und Pferden handeln',desc:()=>`+${Math.round(90*G())} Gold`,fx:f=>{S.fac[f].gold+=Math.round(90*G());}}]},
  {id:'goldkarawane_af',title:()=>'Die Goldkarawane',text:()=>'Tausend Kamele mit Salz, Gold und Elfenbein ziehen durch die Wüste. Die Führer verlangen Schutz für die Brunnen und Oasen am Weg.',ctx:f=>addonOn('af')&&goldCaravan(f)>0?{}:null,opts:[
    {label:'Brunnen und Oasen bewachen',cost:()=>Math.round(70*G()),desc:()=>'Goldkarawanen bringen 10 Runden lang doppelt so viel',fx:f=>{S.fac[f].gkT=S.turn+10;}},
    {label:'Einen Anteil verlangen',desc:()=>`+${Math.round(120*G())} Gold, Handelspartner −5`,fx:f=>{S.fac[f].gold+=Math.round(120*G());for(const x of rivals(f))if(dip(f,x).trade)relAdd(f,x,-(5),'Zollanteil gefordert');}}]},
  {id:'adulis_af',title:()=>'Schiffe im Hafen von Adulis',text:c=>`Im Hafen von ${PROV_DEF[c.pi].city} ankern Schiffe aus Ägypten, Arabien und Indien. Sie bringen Glas, Wein und Gewürze und wollen Elfenbein, Gold und Weihrauch.`,ctx:f=>{if(!addonOn('af'))return null;const pi=PI.adulis;return pi!=null&&S.prov[pi].owner===f?{pi}:null;},opts:[
    {label:'Zoll erheben',desc:()=>`+${Math.round(100*G())} Gold`,fx:f=>{S.fac[f].gold+=Math.round(100*G());}},
    {label:'Ein Handelshaus einrichten',cost:()=>Math.round(60*G()),desc:()=>'Steuern +8 % für 10 Runden, alle Handelspartner +5',fx:f=>{addMod(f,'tax',0.08,10,'Handelshaus in Adulis');for(const x of rivals(f))if(dip(f,x).trade)relAdd(f,x,(5),'Handelshaus');}}]},
  {id:'tewahedo_af',title:()=>'Der Glaube des Königs',text:()=>'Ein Gelehrter aus Tyros, Frumentius, lehrt am Hof den Glauben an Christus. Der König überlegt, ihn anzunehmen und Münzen mit dem Kreuz prägen zu lassen.',ctx:f=>{if(!addonOn('af')||ep()<1||!habOf(f))return null;const c=capitalOf(f);return c!=null&&S.prov[c].rel!=='tewahedo'?{pi:c}:null;},opts:[
    {label:'Den Glauben annehmen',desc:()=>'Die Hauptstadt wird Tewahedo, die übrigen Provinzen folgen schneller. Ordnung −1 für 4 Runden',fx:f=>{const c=capitalOf(f);S.prov[c].rel='tewahedo';for(const pi of provsOf(f))S.prov[pi].rp=(S.prov[pi].rp||0)+40;addMod(f,'order',-1,4,'Glaubenswechsel');faithReset();}},
    {label:'Bei den alten Göttern bleiben',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>addMod(f,'order',1,5,'Alte Götter')}]},
  {id:'karawane_ar',title:()=>'Eine Karawane erreicht die Stadt',text:c=>`Hunderte Kamele mit Gewürzen, Seide und Weihrauch lagern vor ${PROV_DEF[c.pi].city}. Die Karawanserei ist voll, der Basar summt.`,ctx:f=>{if(!addonOn('ar'))return null;const L=provsOf(f).filter(pi=>S.prov[pi].b.karawanserei>0);return L.length?{pi:L[Math.floor(Math.random()*L.length)]}:null;},opts:[
    {label:'Hohen Zoll erheben',desc:()=>`+${Math.round(90*G())} Gold, Handelsbeziehungen −3`,fx:(f,c)=>{S.fac[f].gold+=Math.round(90*G());for(const x of rivals(f))if(dip(f,x).trade)relAdd(f,x,-(3),'Hoher Zoll');}},
    {label:'Den Basar öffnen',desc:()=>'Ordnung +1 für 5 Runden, Handelspartner +5',fx:(f,c)=>{addMod(f,'order',1,5,'Karawane');for(const x of rivals(f))if(dip(f,x).trade)relAdd(f,x,(5),'Basar geöffnet');}}]},
  {id:'weisheit_ar',title:()=>'Die Übersetzerschule',text:c=>`Im Haus der Weisheit in ${PROV_DEF[c.pi].city} übertragen Gelehrte griechische, persische und indische Schriften. Sie bitten um Geld für neue Handschriften.`,ctx:f=>{if(!addonOn('ar'))return null;const pi=provsOf(f).find(q=>S.prov[q].b.weisheit>0);return pi!=null&&S.fac[f].res?{pi}:null;},opts:[
    {label:'Handschriften kaufen',cost:()=>Math.round(120*G()),desc:()=>'Aktuelle Forschung +40 %',fx:(f,c)=>{const F=S.fac[f];if(F.res){const t=TECH_BY[F.res.id];F.res.prog+=tCost(f,t)*0.4;}}},
    {label:'Später',desc:()=>'Nichts geschieht',fx:()=>{}}]},
  {id:'seuche',title:()=>'Seuche',text:c=>`In ${PROV_DEF[c.pi].name} breitet sich eine Krankheit aus. Die Heiler sind ratlos.`,ctx:f=>S.scen?ownProv(f):null,opts:[
    {label:'Quarantäne verhängen',cost:()=>Math.round(60*G()),desc:()=>'Bevölkerung −5 %',fx:(f,c)=>{popProv(c.pi,0.95);S.prov[c.pi].plague=S.turn;}},
    {label:'Gebete anordnen',desc:()=>'Bevölkerung −15 %, Ordnung +1 für 5 Runden',fx:(f,c)=>{popProv(c.pi,0.85);S.prov[c.pi].plague=S.turn;addMod(f,'order',1,5,'Gebete');}}]},
  {id:'ernte',title:()=>'Reiche Ernte',text:c=>`Die Felder von ${PROV_DEF[c.pi].name} tragen so viel wie seit Jahren nicht.`,ctx:ownProv,opts:[
    {label:'Vorräte verkaufen',desc:()=>`+${Math.round(90*G())} Gold`,fx:f=>{S.fac[f].gold+=Math.round(90*G());}},
    {label:'Vorräte anlegen',desc:()=>'Wachstum +0,5 % für 10 Runden',fx:f=>addMod(f,'grow',0.005,10,'Kornspeicher')}]},
  {id:'aufruhr',title:()=>'Aufruhr',text:c=>`In ${PROV_DEF[c.pi].name} murrt das Volk über Abgaben und Willkür.`,ctx:f=>{const o=provsOf(f).filter(pi=>provOrder(pi)<2);return o.length?{pi:rnd1(o)}:null;},opts:[
    {label:'Zugeständnisse machen',cost:()=>Math.round(50*G()),desc:()=>'Ordnung +1 für 6 Runden',fx:f=>addMod(f,'order',1,6,'Zugeständnisse')},
    {label:'Hart durchgreifen',desc:()=>'Garnison +4, Ordnung −1 für 6 Runden',fx:(f,c)=>{S.prov[c.pi].gar+=4;addMod(f,'order',-1,6,'Härte');}}]},
  {id:'gelehrte',title:()=>'Alte Schriften',text:()=>'Gelehrte haben in einem Archiv vergessene Schriften entdeckt.',ctx:()=>({}),opts:[
    {label:'Schriften studieren',desc:()=>'Die laufende Forschung macht einen großen Sprung',fx:f=>{const F=S.fac[f];if(F.res)F.res.prog+=TECH_BY[F.res.id].cost*0.4;else addMod(f,'rp',0.2,6,'Alte Schriften');}},
    {label:'An Händler verkaufen',desc:()=>`+${Math.round(70*G())} Gold`,fx:f=>{S.fac[f].gold+=Math.round(70*G());}}]},
  {id:'haendler',title:()=>'Händler aus der Ferne',text:()=>'Eine Karawane bietet an, einen festen Markt in deiner Hauptstadt zu gründen.',ctx:()=>({}),opts:[
    {label:'Den Markt bezahlen',cost:()=>Math.round(100*G()),desc:()=>'Steuern +10 % für 12 Runden',fx:f=>addMod(f,'tax',0.1,12,'Markt der Fremden')},NOTHING]},
  {id:'soeldner',title:()=>'Söldner',text:()=>'Ein Söldnerhauptmann bietet dir seine Truppe an.',ctx:f=>{const c=capitalOf(f);return c!=null?{pi:c}:null;},opts:[
    {label:'Anwerben',cost:()=>Math.round(140*G()),desc:()=>`Zwei Einheiten ${unitStat(S.player,ep()>=3?'missile':'sword').name} in der Hauptstadt`,fx:(f,c)=>{const r=ep()>=3?'missile':'sword',m=unitStat(f,r).men;const a=S.armies.find(x=>x.f===f&&x.p===c.pi&&x.units.length<=8)||createArmy(f,c.pi,[],0);a.units.push(newUnit(f,r),newUnit(f,r));}},NOTHING]},
  {id:'ueberfall',title:()=>'Plünderer',text:c=>`Räuberbanden überfallen Dörfer in ${PROV_DEF[c.pi].name}.`,ctx:f=>{const o=frontierOf(f);return o.length?{pi:rnd1(o)}:null;},opts:[
    {label:'Schutzgeld zahlen',cost:()=>Math.round(60*G()),desc:()=>'Die Banden ziehen ab',fx:()=>{}},
    {label:'Garnison schicken',desc:()=>'Garnison −50 %, vielleicht Bevölkerung −10 %',fx:(f,c)=>{S.prov[c.pi].gar=Math.max(1,Math.round(S.prov[c.pi].gar/2));if(Math.random()<0.5){popProv(c.pi,0.9);return'Die Banden konnten einige Dörfer plündern.';}return'Die Banden wurden vertrieben.';}}]},
  {id:'heirat',title:c=>`Heiratsangebot aus ${FACTIONS[c.r].name}`,text:c=>`Der Hof von ${FACTIONS[c.r].name} schlägt eine Ehe zwischen euren Häusern vor.`,ctx:f=>{const r=rivals(f).filter(x=>!atWar(f,x)&&x!=='horde'&&inContact(f,x)&&knows(x));return r.length?{r:rnd1(r)}:null;},opts:[
    {label:'Mitgift zahlen und annehmen',cost:()=>Math.round(40*G()),desc:()=>`Beziehung +${WED_REL}`,fx:(f,c)=>{relAdd(f,c.r,WED_REL,'Heirat');const R=dynOf(f).ruler;if(!R.sp&&R.age>=16){R.sp=orName(newPerson(R.sex==='m'?'f':'m',Math.max(16,R.age-5)),c.r);R.sp.from=c.r;dip(f,c.r).wed=S.turn;return`${R.n} heiratet ${R.sp.n}.`;}}},
    {label:'Mitgift fordern',desc:()=>`+${Math.round(60*G())} Gold, Beziehung −10`,fx:(f,c)=>{S.fac[f].gold+=Math.round(60*G());relAdd(f,c.r,-(10),'Mitgift gefordert');}}]},
  {id:'feuer',title:()=>'Stadtbrand',text:c=>`Ein Feuer wütet in ${PROV_DEF[c.pi].city}.`,ctx:f=>{const o=provsOf(f).filter(pi=>BKEYS.some(k=>S.prov[pi].b[k]>0));return o.length?{pi:rnd1(o)}:null;},opts:[
    {label:'Wiederaufbau bezahlen',cost:()=>Math.round(70*G()),desc:()=>'Kein bleibender Schaden',fx:()=>{}},
    {label:'Schaden hinnehmen',desc:()=>'Ein Gebäude verliert eine Stufe',fx:(f,c)=>{const k=rnd1(BKEYS.filter(k=>S.prov[c.pi].b[k]>0));S.prov[c.pi].b[k]--;return`${bName(k)} beschädigt.`;}}]},
  {id:'denker',title:()=>'Ein Denker',text:c=>`Ein berühmter Lehrer zieht nach ${PROV_DEF[c.pi].city} und sammelt Schüler um sich.`,ctx:ownProv,opts:[
    {label:'Fördern',cost:()=>Math.round(40*G()),desc:()=>'Kultur +40, Forschung +15 % für 8 Runden',fx:f=>{S.culture[f]=(S.culture[f]||0)+40;addMod(f,'rp',0.15,8,'Gelehrtenschule');}},
    {label:'Gewähren lassen',desc:()=>'Kultur +15',fx:f=>{S.culture[f]=(S.culture[f]||0)+15;}}]},
  {id:'feldherr',title:()=>'Ein fähiger Feldherr',text:()=>'Ein junger Offizier hat sich in Gefechten ausgezeichnet.',ctx:()=>({}),opts:[
    {label:'Befördern',cost:()=>Math.round(50*G()),desc:()=>'Angriff +10 % für 10 Runden',fx:f=>addMod(f,'atk',0.1,10,'Feldherr')},{...NOTHING,label:'Übergehen'}]},
];
// Der Schwarze Tod: startet die Seuche des Weltgeschehens in einem Hafen im Osten (nur einmal)
function pestStart(){try{epiStart(epiOrigin(),'Der Schwarze Tod',{msg:'Der Schwarze Tod: Auf Galeeren aus dem Osten kommt eine Seuche in die Häfen. Sie springt von Stadt zu Stadt.'});}catch(e){}}
const HIST=[
  {eb:'Krise der Epoche',img:'hist_soeldnerkrieg',id:'soeldnerkrieg',ep:0,after:24,hist:true,title:()=>'Der Söldnerkrieg',text:()=>'Die Söldner warten seit Monaten auf ihren Sold. Ihre Anführer drohen, die Städte zu plündern, die sie schützen sollten. Andere Reiche haben dasselbe Problem.',opts:[
    {label:'Den Sold nachzahlen',cost:()=>Math.round(220*G()),desc:()=>'Die Söldner bleiben treu, Ordnung +1 für 10 Runden',fx:f=>addMod(f,'order',1,10,'Sold gezahlt')},
    {label:'Mit Land abfinden',desc:()=>'Zwei Grenzprovinzen verlieren 10 % Bevölkerung, dafür Garnison +20 % für 15 Runden',fx:f=>{frontierOf(f).slice(0,2).forEach(pi=>popProv(pi,0.9));addMod(f,'gar',0.2,15,'Söldner angesiedelt');}},
    {label:'Den Aufstand niederschlagen',desc:()=>'Unruhe +3 in der Hauptstadt und zwei weiteren Provinzen, Angriff −10 % für 8 Runden',fx:f=>{const c=capitalOf(f);[c,...provsOf(f).filter(x=>x!==c).slice(0,2)].forEach(pi=>{if(pi!=null){const P=S.prov[pi];P.unrest=Math.min(8,(P.unrest||0)+3);P.uw='Söldneraufstand';}});addMod(f,'atk',-0.1,8,'Söldneraufstand');}}]},
  {id:'olympia',ep:0,after:10,hist:true,title:()=>'Olympische Spiele',text:()=>'In Olympia treffen sich Athleten aus der ganzen Welt. Ein Sieg bringt Ruhm.',opts:[
    {label:'Athleten schicken',cost:()=>50,desc:()=>'Kultur +60, Ordnung +1 für 5 Runden',fx:f=>{S.culture[f]=(S.culture[f]||0)+60;addMod(f,'order',1,5,'Olympischer Ruhm');}},{...NOTHING,label:'Fernbleiben'}]},
  {eb:'Krise der Epoche',id:'hunnen',ep:1,after:6,hist:true,title:()=>'Die Hunnen kommen',text:()=>'Reiterhorden aus der Steppe ziehen nach Westen und verwüsten alles auf ihrem Weg.',opts:[
    {label:'Grenzen befestigen',cost:()=>Math.round(100*G()),desc:()=>'Garnisonen +30 % für 10 Runden',fx:f=>addMod(f,'gar',0.3,10,'Grenzwälle'),nx:['attila',4]},
    {label:'Abwarten',desc:()=>'Grenzprovinzen verlieren die halbe Garnison und Bevölkerung',fx:f=>{frontierOf(f).forEach(pi=>{S.prov[pi].gar=Math.max(1,Math.round(S.prov[pi].gar/2));popProv(pi,0.92);});},nx:['attila',4]}]},
  {id:'mansamusa',ep:2,after:12,hist:true,title:()=>'Die Pilgerfahrt des Mansa Musa',text:()=>'Der Herrscher von Mali reist mit Tausenden Begleitern und Kamelen voller Gold nach Mekka. In Kairo verschenkt er so viel Gold, dass dort die Preise fallen. Alle Welt spricht vom Reichtum des Sahel.',opts:[
    {label:'Gesandte nach Mali schicken',cost:()=>Math.round(80*G()),desc:()=>'Gold +5 % Steuern für 10 Runden durch neuen Handel',fx:f=>addMod(f,'tax',0.05,10,'Gold aus Mali')},
    {label:'Den Lauf der Dinge beobachten',desc:()=>'Nichts geschieht',fx:()=>{}}]},
  {id:'kreuzzug',ep:2,after:8,hist:true,ok:f=>KATH(facRel(f))&&!kirOn(f),title:()=>'Kreuzzugsaufruf',text:()=>'Der Papst ruft die Fürsten zum Kriegszug ins Heilige Land.',opts:[
    {label:'Dem Ruf folgen',cost:()=>Math.round(150*G()),desc:()=>'Ordnung +2 und Angriff +10 % für 10 Runden',fx:f=>{addMod(f,'order',2,10,'Kreuzzug');addMod(f,'atk',0.1,10,'Kreuzzug');},nx:['heimkehr',8]},
    {label:'Sich verweigern',desc:()=>'Ordnung −1 für 10 Runden',fx:f=>addMod(f,'order',-1,10,'Kreuzzug verweigert')}]},
  {eb:'Krise der Epoche',id:'pest',ep:2,after:18,hist:true,title:()=>'Der Schwarze Tod',text:()=>'Eine Seuche aus dem Osten rafft ganze Städte dahin.',opts:[
    {label:'Städte abriegeln',cost:()=>Math.round(200*G()),desc:()=>'Quarantäne in allen Provinzen für 12 Runden: Die Seuche springt viel seltener über, Steuern −5 %',fx:f=>{pestStart();try{const W=weltW();for(const q of provsOf(f))W.q[q]=S.turn+12;}catch(e){}addMod(f,'tax',-0.05,12,'Quarantäne');},nx:['geissler',3]},
    {label:'Nichts tun',desc:()=>'Die Seuche breitet sich ungehindert aus, Ordnung −2 für 6 Runden',fx:f=>{pestStart();addMod(f,'order',-2,6,'Pest');},nx:['geissler',3]}]},
  {id:'neuewelt',ep:3,after:5,hist:true,title:()=>'Eine Neue Welt',text:()=>'Seefahrer berichten von unbekannten Ländern jenseits des Ozeans.',opts:[
    {label:'Expeditionen finanzieren',cost:()=>Math.round(250*G()),desc:()=>'Steuern +15 % für 25 Runden',fx:f=>addMod(f,'tax',0.15,25,'Überseehandel'),nx:['silberflotte',6]},NOTHING]},
  {eb:'Krise der Epoche',id:'reformation',ep:3,after:12,hist:true,title:()=>'Die Reformation',text:()=>'Ein Mönch stellt die Kirche in Frage. Seine Schriften verbreiten sich mit dem Buchdruck.',opts:[
    {label:'Reform annehmen',desc:()=>'Forschung +20 % für 15 Runden, Ordnung −2 für 8 Runden. Dein Staatsglaube wird protestantisch',fx:f=>{addMod(f,'rp',0.2,15,'Reformation');addMod(f,'order',-2,8,'Glaubensstreit');setStateRel(f,'evang','Reformation');},nx:['bauernkrieg',5]},
    {label:'Gegenreformation',desc:()=>'Ordnung +1 und Forschung −10 % für 15 Runden',fx:f=>{addMod(f,'order',1,15,'Gegenreformation');addMod(f,'rp',-0.1,15,'Gegenreformation');},nx:['bauernkrieg',5]}]},
  {eb:'Krise der Epoche',id:'revolution',ep:4,after:4,hist:true,title:()=>'Revolution!',text:()=>'In Paris stürmt das Volk die Bastille. Die Ideen von Freiheit und Gleichheit verbreiten sich.',opts:[
    {label:'Reformen gewähren',desc:()=>'Steuern −10 % und Ordnung +3 für 10 Runden',fx:f=>{addMod(f,'tax',-0.1,10,'Reformen');addMod(f,'order',3,10,'Reformen');},nx:['vaterland',4]},
    {label:'Ordnung erzwingen',desc:()=>'Angriff +10 % und Ordnung −3 für 10 Runden',fx:f=>{addMod(f,'atk',0.1,10,'Mobilmachung');addMod(f,'order',-3,10,'Unterdrückung');},nx:['vaterland',4]}]},
  {id:'industrie',ep:4,after:12,hist:true,title:()=>'Industrialisierung',text:()=>'Dampfmaschinen und Manufakturen verändern die Arbeit.',opts:[
    {label:'Fabriken fördern',cost:()=>Math.round(300*G()),desc:()=>'Steuern +20 % für 20 Runden',fx:f=>addMod(f,'tax',0.2,20,'Fabriken')},{...NOTHING,label:'Abwarten'}]},
  // ---------- Ereignisketten: Folgen früherer Entscheidungen ----------
  {id:'attila',chain:true,hist:true,title:()=>'Attila vor den Toren (451)',text:()=>'Der Hunnenkönig Attila steht mit einem gewaltigen Heer an deinen Grenzen. Seine Gesandten fordern Gold und Geiseln.',opts:[
    {label:'Tribut zahlen',cost:()=>Math.round(150*G()),desc:()=>'Ordnung +1 für 6 Runden. Die Hunnen ziehen weiter',fx:f=>addMod(f,'order',1,6,'Hunnenfrieden')},
    {label:'Koalition schmieden',cost:()=>Math.round(80*G()),desc:()=>'Beziehung +15 zu allen Nachbarn, dann folgt die Entscheidungsschlacht',fx:f=>{for(const x of rivals(f))if(sharesBorder(f,x))relAdd(f,x,(15),'Diplomatische Werbung');},nx:['katalaun',3]},
    {label:'Allein standhalten',desc:()=>'Garnisonen +20 % für 8 Runden, Grenzprovinzen −5 % Bevölkerung, dann folgt die Entscheidungsschlacht',fx:f=>{addMod(f,'gar',0.2,8,'Belagerungszustand');frontierOf(f).forEach(pi=>popProv(pi,0.95));},nx:['katalaun',3]}]},
  {id:'katalaun',chain:true,hist:true,title:()=>'Die Katalaunischen Felder',text:()=>'Auf einer weiten Ebene stellen sich die Völker des Westens dem Hunnenheer. Der Ausgang entscheidet über Jahrzehnte.',opts:[
    {label:'Ins Feld ziehen',desc:()=>'Angriff +10 % für 10 Runden, Kultur +80',fx:f=>{addMod(f,'atk',0.1,10,'Sieger über Attila');S.culture[f]=(S.culture[f]||0)+80;}},
    {label:'Hinter den Mauern bleiben',desc:()=>'Garnisonen +25 % für 10 Runden',fx:f=>addMod(f,'gar',0.25,10,'Feste Städte')}]},
  {id:'heimkehr',chain:true,hist:true,title:()=>'Die Kreuzfahrer kehren heim',text:()=>'Die Überlebenden bringen Beute, Gewürze und Schriften aus dem Orient mit, aber auch Geschichten von verlorenen Kameraden.',opts:[
    {label:'Wissen aus dem Orient',desc:()=>'Forschung +20 % für 10 Runden',fx:f=>addMod(f,'rp',0.2,10,'Wissen des Orients')},
    {label:'Beute verteilen',desc:()=>`${Math.round(180*G())} Gold, Ordnung +1 für 6 Runden`,fx:f=>{S.fac[f].gold+=Math.round(180*G());addMod(f,'order',1,6,'Kreuzfahrerbeute');}}]},
  {id:'geissler',chain:true,hist:true,title:()=>'Geißlerzüge',text:()=>'Büßer ziehen durch die Städte, geißeln sich und predigen das Ende der Welt. Die Menschen suchen Schuldige.',opts:[
    {label:'Gewähren lassen',desc:()=>'Ordnung −1 für 6 Runden, die Kirche ist zufrieden',fx:f=>addMod(f,'order',-1,6,'Geißlerzüge'),nx:['arbeitsmangel',4]},
    {label:'Verbieten',desc:()=>'Ordnung −2 für 3 Runden',fx:f=>addMod(f,'order',-2,3,'Verbot der Geißler'),nx:['arbeitsmangel',4]}]},
  {id:'arbeitsmangel',chain:true,hist:true,title:()=>'Mangel an Händen',text:()=>'Nach der Pest fehlen überall Arbeiter. Bauern und Handwerker fordern höhere Löhne und ziehen in die Städte.',opts:[
    {label:'Höhere Löhne zulassen',desc:()=>'Steuern −8 % für 10 Runden, Wachstum +0,4 % für 15 Runden',fx:f=>{addMod(f,'tax',-0.08,10,'Lohnfreiheit');addMod(f,'grow',0.004,15,'Lohnfreiheit');}},
    {label:'Bauern an die Scholle binden',desc:()=>'Steuern +5 % und Ordnung −2 für 10 Runden',fx:f=>{addMod(f,'tax',0.05,10,'Schollenbindung');addMod(f,'order',-2,10,'Schollenbindung');}}]},
  {id:'bauernkrieg',chain:true,hist:true,title:()=>'Der Bauernkrieg (1525)',text:()=>'Bauern berufen sich auf die neue Lehre und fordern in zwölf Artikeln Freiheit von Leibeigenschaft und Abgaben.',opts:[
    {label:'Forderungen anhören',desc:()=>'Steuern −5 % und Ordnung +2 für 8 Runden',fx:f=>{addMod(f,'tax',-0.05,8,'Zwölf Artikel');addMod(f,'order',2,8,'Zwölf Artikel');},nx:['religionsfrieden',6]},
    {label:'Aufstand niederschlagen',desc:()=>'Ordnung −1 für 6 Runden, Grenzprovinzen −3 % Bevölkerung',fx:f=>{addMod(f,'order',-1,6,'Blutgericht');frontierOf(f).forEach(pi=>popProv(pi,0.97));},nx:['religionsfrieden',6]}]},
  {id:'religionsfrieden',chain:true,hist:true,title:()=>'Augsburger Religionsfrieden (1555)',text:()=>'Die Fürsten einigen sich: Wessen Land, dessen Glaube. Der Streit ruht, aber er ist nicht beigelegt.',opts:[
    {label:'Wessen Land, dessen Glaube',desc:()=>'Ordnung +2 für 20 Runden',fx:f=>addMod(f,'order',2,20,'Religionsfrieden')},
    {label:'Toleranz gewähren',cost:()=>Math.round(120*G()),desc:()=>'Forschung +10 % und Ordnung +1 für 20 Runden',fx:f=>{addMod(f,'rp',0.1,20,'Toleranz');addMod(f,'order',1,20,'Toleranz');}}]},
  {id:'silberflotte',chain:true,hist:true,title:()=>'Die Silberflotte',text:()=>'Schwer beladene Galeonen bringen Silber aus den Minen jenseits des Ozeans. Doch Piraten lauern.',opts:[
    {label:'Silber prägen',desc:()=>'Sofort viel Gold, später droht Teuerung',fx:f=>{S.fac[f].gold+=Math.round(300*G());},nx:['preisrevolution',6]},
    {label:'Geleitschutz und Handel',cost:()=>Math.round(100*G()),desc:()=>'+5 Gold je Handelspartner für 20 Runden',fx:f=>addMod(f,'trade',5,20,'Silberhandel')}]},
  {id:'preisrevolution',chain:true,hist:true,title:()=>'Die Preisrevolution',text:()=>'Zu viel Silber im Umlauf: Brot und Tuch werden teurer, die Löhne halten nicht Schritt.',opts:[
    {label:'Münzen abwerten',desc:()=>'Steuern +10 % für 6 Runden, danach Ordnung −2 für 6 Runden',fx:f=>{addMod(f,'tax',0.1,6,'Abwertung');addMod(f,'order',-2,12,'Teuerung');}},
    {label:'Sparsam haushalten',desc:()=>'Steuern −5 % und Ordnung +1 für 10 Runden',fx:f=>{addMod(f,'tax',-0.05,10,'Sparsamkeit');addMod(f,'order',1,10,'Sparsamkeit');}}]},
  {id:'vaterland',chain:true,hist:true,title:()=>'Das Vaterland in Gefahr (1792)',text:()=>'Fremde Mächte marschieren gegen die Revolution. Das Volk wird zu den Waffen gerufen.',opts:[
    {label:'Levée en masse',desc:()=>'Sold −15 % und Angriff +5 % für 10 Runden, Ordnung −1',fx:f=>{addMod(f,'upk',-0.15,10,'Volksaufgebot');addMod(f,'atk',0.05,10,'Volksaufgebot');addMod(f,'order',-1,10,'Volksaufgebot');},nx:['kaiser',8]},
    {label:'Söldner anwerben',cost:()=>Math.round(200*G()),desc:()=>'Verteidigung +10 % für 10 Runden',fx:f=>addMod(f,'def',0.1,10,'Söldner'),nx:['kaiser',8]}]},
  {id:'kaiser',chain:true,hist:true,title:()=>'Die Kaiserkrönung (1804)',text:()=>'Ein siegreicher General setzt sich in Notre-Dame selbst die Krone auf. Die Revolution ist zu Ende, oder doch nicht?',opts:[
    {label:'Ein Kaiserreich ausrufen',desc:()=>'Ordnung +2 für 15 Runden, Kultur +100. Dein Herrscher trägt den Kaisertitel',fx:f=>{addMod(f,'order',2,15,'Kaiserreich');S.fac[f].emp=1;S.culture[f]=(S.culture[f]||0)+100;}},
    {label:'Republik bleiben',desc:()=>'Forschung +15 % für 15 Runden',fx:f=>addMod(f,'rp',0.15,15,'Republik')}]},
  // ===== Weltgeschichte außerhalb Europas (26.12.): je Kulturraum Krisen und Wendepunkte aller Epochen =====
  {id:'w_buecher',ep:0,after:12,hist:true,wk:['chinesisch'],img:'ev_gelehrte',eb:'Krise der Epoche',title:()=>'Verbrennung der Bücher',text:()=>'Ein Kanzler rät, die alten Schriften zu verbrennen. Wer die Vergangenheit lobe, tadle die Gegenwart. Hunderte Gelehrte warten auf dein Wort.',opts:[
    {label:'Die Schriften verbrennen',desc:()=>'Ordnung +2 für 12 Runden, Forschung −15 % für 12 Runden',fx:f=>{addMod(f,'order',2,12,'Ein Reich, eine Schrift');addMod(f,'rp',-0.15,12,'Bücherverbrennung');}},
    {label:'Schrift und Maße vereinheitlichen',cost:()=>Math.round(160*G()),desc:()=>'Steuern +8 % für 15 Runden',fx:f=>addMod(f,'tax',0.08,15,'Einheitliche Maße')},
    {label:'Die Gelehrten schützen',desc:()=>'Forschung +15 % für 12 Runden, Ordnung −1 für 8 Runden',fx:f=>{addMod(f,'rp',0.15,12,'Schule der Gelehrten');addMod(f,'order',-1,8,'Streit der Schulen');}}]},
  {id:'w_mauer',ep:0,after:26,hist:true,wk:['chinesisch','koreanisch'],img:'ev_grenzmark',title:()=>'Mauern gegen die Steppe',text:()=>'Reiter aus dem Norden brennen Dörfer nieder und sind fort, bevor ein Heer sie stellt. Deine Baumeister wollen alte Wälle zu einer einzigen Mauer verbinden.',opts:[
    {label:'Hunderttausende zum Bau befehlen',desc:()=>'Garnisonen +35 % für 25 Runden, Ordnung −2 für 10 Runden',fx:f=>{addMod(f,'gar',0.35,25,'Lange Mauer');addMod(f,'order',-2,10,'Fron am Wall');}},
    {label:'Seide und Prinzessinnen schicken',cost:()=>Math.round(140*G()),desc:()=>'Handel +12 % für 15 Runden',fx:f=>addMod(f,'trade',0.12,15,'Friede durch Heirat')},
    {label:'Eigene Reiter aufstellen',cost:()=>Math.round(120*G()),desc:()=>'Angriff +8 % für 12 Runden',fx:f=>addMod(f,'atk',0.08,12,'Hosen und Steigbügel')}]},
  {id:'w_seide',ep:1,after:10,hist:true,wk:['chinesisch','persisch','steppe','kaukasisch'],img:'ev_haendler',title:()=>'Seidenraupen im Wanderstab',text:()=>'Zwei Mönche sollen Eier der Seidenraupe in hohlen Stäben außer Landes gebracht haben. Wer das Geheimnis kennt, braucht die Karawanen nicht mehr.',opts:[
    {label:'Die Straße sichern',cost:()=>Math.round(130*G()),desc:()=>'Handel +15 % für 15 Runden',fx:f=>addMod(f,'trade',0.15,15,'Sichere Karawanen')},
    {label:'Hohe Zölle nehmen',desc:()=>'Steuern +8 % für 8 Runden, Handel −8 % für 12 Runden',fx:f=>{addMod(f,'tax',0.08,8,'Zoll auf Seide');addMod(f,'trade',-0.08,12,'Kaufleute meiden dich');}}]},
  {id:'w_acht',ep:1,after:16,hist:true,wk:['chinesisch'],img:'ev_erbstreit',eb:'Krise der Epoche',title:()=>'Das geteilte Reich',text:()=>'Im Norden herrschen Reitervölker, im Süden die geflohenen Familien. Beide Höfe nennen sich Erben des Himmels.',opts:[
    {label:'Fremde Sitten verbieten',desc:()=>'Ordnung −1 für 8 Runden, danach Forschung +15 % für 15 Runden',fx:f=>{addMod(f,'order',-1,8,'Neue Sitten');addMod(f,'rp',0.15,15,'Ein Volk, eine Sprache');}},
    {label:'Jedem seine Sitten lassen',desc:()=>'Ordnung +1,5 für 12 Runden',fx:f=>addMod(f,'order',1.5,12,'Zwei Völker, ein Hof')},
    {label:'Zum Feldzug rüsten',cost:()=>Math.round(170*G()),desc:()=>'Angriff +10 % für 12 Runden',fx:f=>addMod(f,'atk',0.1,12,'Marsch nach Süden')}]},
  {id:'w_pruefung',ep:2,after:9,hist:true,wk:['chinesisch','koreanisch'],img:'ev_gelehrte',title:()=>'Die Prüfungen',text:()=>'Drei Tage sitzen die Bewerber in ihren Zellen und schreiben um ihr Leben. Der Adel murrt: Soll der Sohn eines Bauern über ihn richten?',opts:[
    {label:'Ämter nur nach Leistung',desc:()=>'Forschung +15 % und Steuern +5 % für 15 Runden, Ordnung −1 für 8 Runden',fx:f=>{addMod(f,'rp',0.15,15,'Beamtenprüfung');addMod(f,'tax',0.05,15,'Fähige Beamte');addMod(f,'order',-1,8,'Adel verärgert');}},
    {label:'Die großen Familien bevorzugen',desc:()=>'Ordnung +1,5 für 12 Runden',fx:f=>addMod(f,'order',1.5,12,'Adel zufrieden')}]},
  {id:'w_papiergeld',ep:2,after:20,hist:true,wk:['chinesisch'],img:'ev_schatz',title:()=>'Fliegendes Geld',text:()=>'Kupfermünzen sind schwer. In Sichuan tauschen Kaufleute bedrucktes Papier, und jeder nimmt es an. Der Schatzmeister möchte es selbst drucken.',opts:[
    {label:'Maßvoll drucken',desc:()=>'Handel +15 % für 18 Runden',fx:f=>addMod(f,'trade',0.15,18,'Papiergeld')},
    {label:'So viel drucken, wie wir brauchen',desc:()=>`+${Math.round(320*G())} Gold sofort, Ordnung −2 für 12 Runden`,fx:f=>{S.fac[f].gold+=Math.round(320*G());addMod(f,'order',-2,12,'Wertloses Papier');}},
    {label:'Beim Kupfer bleiben',desc:()=>'Nichts geschieht',fx:()=>{}}]},
  {id:'w_mongolen',ep:2,after:16,hist:true,wk:['chinesisch','koreanisch','persisch','semitisch','arabisch','slawisch','kaukasisch','japanisch'],img:'ev_ueberfall',eb:'Krise der Epoche',title:()=>'Der Sturm aus der Steppe',text:()=>'Boten bringen eine kurze Botschaft: Ergebt euch, und ihr werdet leben. Wo man die Gesandten tötete, stehen heute keine Städte mehr.',opts:[
    {label:'Tribut zahlen',cost:()=>Math.round(240*G()),desc:()=>'Handel +10 % für 15 Runden unter dem Frieden des Khans',fx:f=>addMod(f,'trade',0.1,15,'Friede des Khans')},
    {label:'Die Städte befestigen',cost:()=>Math.round(120*G()),desc:()=>'Garnisonen +30 % für 14 Runden',fx:f=>addMod(f,'gar',0.3,14,'Wacht gegen die Steppe')},
    {label:'Die Gesandten abweisen',desc:()=>'Verteidigung +10 % für 10 Runden, zwei Grenzprovinzen verlieren 15 % Bevölkerung',fx:f=>{addMod(f,'def',0.1,10,'Trotz');frontierOf(f).slice(0,2).forEach(pi=>popProv(pi,0.85));}}]},
  {id:'w_haijin',ep:3,after:14,hist:true,wk:['chinesisch','koreanisch','japanisch'],img:'ev_haendler',eb:'Krise der Epoche',title:()=>'Kein Brett ins Meer',text:()=>'Seeräuber plündern die Küste, und Schmuggler verdienen an ihnen. Der Hof verlangt ein Verbot: Nicht einmal ein Brett soll noch ins Meer.',opts:[
    {label:'Das Meer verbieten',desc:()=>'Ordnung +2 für 15 Runden, Handel −15 % für 15 Runden',fx:f=>{addMod(f,'order',2,15,'Geschlossene Küste');addMod(f,'trade',-0.15,15,'Verbotenes Meer');}},
    {label:'Den Handel erlauben und besteuern',desc:()=>'Handel +15 % für 15 Runden, Ordnung −1 für 10 Runden',fx:f=>{addMod(f,'trade',0.15,15,'Offene Häfen');addMod(f,'order',-1,10,'Fremde im Hafen');}},
    {label:'Küstenwachen bauen',cost:()=>Math.round(200*G()),desc:()=>'Garnisonen +20 % und Handel +5 % für 15 Runden',fx:f=>{addMod(f,'gar',0.2,15,'Küstenwacht');addMod(f,'trade',0.05,15,'Sichere Küste');}}]},
  {id:'w_macartney',ep:4,after:8,hist:true,wk:['chinesisch'],img:'ev_haendler',title:()=>'Der Gesandte, der nicht kniet',text:()=>'Ein britischer Lord bringt Uhren, Kanonen und ein Planetarium. Er bittet um Häfen, aber er weigert sich, vor dem Thron die Stirn auf den Boden zu legen.',opts:[
    {label:'„Wir brauchen eure Waren nicht“',desc:()=>'Ordnung +2 für 12 Runden',fx:f=>addMod(f,'order',2,12,'Mitte der Welt')},
    {label:'Einen Hafen öffnen',desc:()=>'Handel +18 % für 15 Runden, Ordnung −1 für 10 Runden',fx:f=>{addMod(f,'trade',0.18,15,'Handel in Kanton');addMod(f,'order',-1,10,'Fremde Teufel');}},
    {label:'Die Kanonen untersuchen lassen',cost:()=>Math.round(220*G()),desc:()=>'Forschung +18 % für 15 Runden',fx:f=>addMod(f,'rp',0.18,15,'Lernen von den Barbaren')}]},
  {id:'w_lotus',ep:4,after:18,hist:true,wk:['chinesisch','suedostasiatisch'],img:'ev_revolt',eb:'Krise der Epoche',title:()=>'Der Weiße Lotus',text:()=>'In den Bergen predigen Geheimbünde das Ende der Dynastie. Bauern, denen man das Land nahm, hören zu.',opts:[
    {label:'Steuern erlassen',desc:()=>'Steuern −10 % für 8 Runden, Ordnung +2 für 12 Runden',fx:f=>{addMod(f,'tax',-0.1,8,'Steuererlass');addMod(f,'order',2,12,'Beruhigte Dörfer');}},
    {label:'Dorfwehren aufstellen',cost:()=>Math.round(180*G()),desc:()=>'Garnisonen +25 % für 12 Runden',fx:f=>addMod(f,'gar',0.25,12,'Dorfwehren')},
    {label:'Hart durchgreifen',desc:()=>'Ordnung −2 für 6 Runden, Angriff +6 % für 10 Runden',fx:f=>{addMod(f,'order',-2,6,'Strafzüge');addMod(f,'atk',0.06,10,'Erprobte Truppen');}}]},
  {id:'w_buddha',ep:1,after:8,hist:true,wk:['japanisch','koreanisch'],img:'ev_mission',eb:'Krise der Epoche',title:()=>'Ein goldenes Bild über dem Meer',text:()=>'Ein Gesandter schenkt dem Hof eine vergoldete Buddha-Figur. Die einen Familien wollen den neuen Gott ehren, die anderen fürchten den Zorn der alten.',opts:[
    {label:'Einen Tempel stiften',cost:()=>Math.round(140*G()),desc:()=>'Forschung +15 % für 15 Runden, Kultur +60',fx:f=>{addMod(f,'rp',0.15,15,'Mönche und Schriften');S.culture[f]=(S.culture[f]||0)+60;}},
    {label:'Bei den alten Göttern bleiben',desc:()=>'Ordnung +1,5 für 12 Runden',fx:f=>addMod(f,'order',1.5,12,'Die alten Götter')}]},
  {id:'w_genji',ep:2,after:10,hist:true,wk:['japanisch'],img:'ev_denker',title:()=>'Die Geschichte vom Prinzen',text:()=>'Eine Hofdame schreibt einen Roman, und der ganze Hof wartet auf das nächste Kapitel. Draußen im Land sammeln die Krieger ihre eigenen Männer.',opts:[
    {label:'Den Glanz des Hofes fördern',cost:()=>Math.round(130*G()),desc:()=>'Kultur +120, Ordnung +1 für 10 Runden',fx:f=>{S.culture[f]=(S.culture[f]||0)+120;addMod(f,'order',1,10,'Glanz des Hofes');}},
    {label:'Die Krieger an den Hof binden',desc:()=>'Angriff +8 % für 12 Runden, Ordnung −1 für 8 Runden',fx:f=>{addMod(f,'atk',0.08,12,'Dienst der Krieger');addMod(f,'order',-1,8,'Raue Sitten');}}]},
  {id:'w_schwertjagd',ep:3,after:22,hist:true,wk:['japanisch'],img:'ev_aufruhr',title:()=>'Die Jagd nach Schwertern',text:()=>'Bauern sollen Bauern sein und Krieger Krieger. Alle Klingen im Land sollen eingesammelt und zu Nägeln für einen großen Buddha geschmolzen werden.',opts:[
    {label:'Die Schwerter einsammeln',desc:()=>'Ordnung +2,5 für 15 Runden, Garnisonen −15 % für 10 Runden',fx:f=>{addMod(f,'order',2.5,15,'Schwertjagd');addMod(f,'gar',-0.15,10,'Unbewaffnete Dörfer');}},
    {label:'Dem Volk die Waffen lassen',desc:()=>'Garnisonen +20 % für 12 Runden, Ordnung −1 für 8 Runden',fx:f=>{addMod(f,'gar',0.2,12,'Bewaffnete Dörfer');addMod(f,'order',-1,8,'Bauernbünde');}}]},
  {id:'w_hwaseong',ep:4,after:9,hist:true,wk:['koreanisch'],img:'ev_gelehrte',title:()=>'Eine Festung in drei Jahren',text:()=>'Ein junger Gelehrter zeichnet Kräne mit Flaschenzügen. Zehn Männer heben damit Steine, an denen sonst hundert zerren. Der König will jeden Arbeiter bezahlen und jeden Nagel aufschreiben lassen.',opts:[
    {label:'Die Festung bauen',cost:()=>Math.round(190*G()),desc:()=>'Garnisonen +25 % für 15 Runden',fx:f=>addMod(f,'gar',0.25,15,'Neue Festung')},
    {label:'Die Kräne den Dörfern geben',desc:()=>'Steuern +8 % für 14 Runden',fx:f=>addMod(f,'tax',0.08,14,'Dämme und Mühlen')},
    {label:'Schulen für die neue Lehre',cost:()=>Math.round(150*G()),desc:()=>'Forschung +20 % für 14 Runden',fx:f=>addMod(f,'rp',0.2,14,'Praktische Lehre')}]},
  {id:'w_fuersten',ep:4,after:10,hist:true,wk:['habescha'],img:'ev_thronwarnung',eb:'Krise der Epoche',title:()=>'Die Zeit der Fürsten',text:()=>'Der Kaiser in Gondar trägt noch die Krone, aber die Heere gehören den Herren von Tigray, Gojjam und Yejju. Jeder von ihnen möchte bestimmen, wer als Nächster auf dem Thron sitzt.',opts:[
    {label:'Den mächtigsten Herrn zum Reichsverweser machen',desc:()=>'Angriff +10 % für 12 Runden, Ordnung −1,5 für 12 Runden',fx:f=>{addMod(f,'atk',0.1,12,'Heer des Reichsverwesers');addMod(f,'order',-1.5,12,'Neid der Fürsten');}},
    {label:'Die Kirche schlichten lassen',cost:()=>Math.round(160*G()),desc:()=>'Ordnung +2 für 14 Runden',fx:f=>addMod(f,'order',2,14,'Friede der Klöster')},
    {label:'Die Ländereien neu verteilen',desc:()=>'Steuern −8 % für 10 Runden, Ordnung +2,5 für 10 Runden',fx:f=>{addMod(f,'tax',-0.08,10,'Verschenktes Land');addMod(f,'order',2.5,10,'Zufriedene Fürsten');}}]},
  {id:'w_georgijewsk',ep:4,after:12,hist:true,wk:['kaukasisch'],img:'ev_tribut',eb:'Krise der Epoche',title:()=>'Zwischen drei Reichen',text:()=>'Im Süden sammelt der Schah ein Heer, im Westen wartet der Sultan. Aus dem Norden kommt ein Brief: Schutz für alle Zeit, wenn der König seinen Hof einem fremden Zaren unterstellt.',opts:[
    {label:'Den Schutz annehmen',desc:()=>'Garnisonen +25 % für 12 Runden, Steuern −6 % für 12 Runden',fx:f=>{addMod(f,'gar',0.25,12,'Fremde Bataillone');addMod(f,'tax',-0.06,12,'Preis des Schutzes');}},
    {label:'Die Bergvölker zu den Waffen rufen',cost:()=>Math.round(150*G()),desc:()=>'Angriff +10 % für 14 Runden',fx:f=>addMod(f,'atk',0.1,14,'Aufgebot der Berge')},
    {label:'Allen Geschenke schicken',cost:()=>Math.round(200*G()),desc:()=>'Handel +12 % und Ordnung +1 für 12 Runden',fx:f=>{addMod(f,'trade',0.12,12,'Offene Straßen');addMod(f,'order',1,12,'Ruhe an den Pässen');}}]},
  {id:'w_rangaku',ep:4,after:10,hist:true,wk:['japanisch'],img:'ev_gelehrte',title:()=>'Die Holländer auf der Insel',text:()=>'Nur auf einer künstlichen Insel dürfen Europäer leben. Dort kaufen Ärzte ein Buch mit Zeichnungen des menschlichen Körpers und merken: Es stimmt.',opts:[
    {label:'Fremdes Wissen übersetzen',cost:()=>Math.round(170*G()),desc:()=>'Forschung +22 % für 15 Runden',fx:f=>addMod(f,'rp',0.22,15,'Hollandkunde')},
    {label:'Das Land geschlossen halten',desc:()=>'Ordnung +2 für 15 Runden',fx:f=>addMod(f,'order',2,15,'Geschlossenes Land')}]},
  {id:'w_ashoka',ep:1,after:14,hist:true,wk:['indisch','suedostasiatisch'],img:'ev_denker',title:()=>'Die Null',text:()=>'Ein Rechenmeister malt einen Punkt, wo nichts steht, und gibt ihm einen Wert. Seine Schüler rechnen damit schneller als jeder Schreiber.',opts:[
    {label:'Schulen für Rechnen und Sternkunde',cost:()=>Math.round(140*G()),desc:()=>'Forschung +20 % für 14 Runden',fx:f=>addMod(f,'rp',0.2,14,'Rechenschulen')},
    {label:'Die Kaufleute lernen lassen',desc:()=>'Handel +12 % für 14 Runden',fx:f=>addMod(f,'trade',0.12,14,'Schnelle Rechner')}]},
  {id:'w_chola',ep:2,after:13,hist:true,wk:['indisch','suedostasiatisch'],img:'naval_win',eb:'Krise der Epoche',title:()=>'Flotten über dem Golf',text:()=>'Ein König aus Südindien schickt seine Schiffe über das offene Meer und plündert die Häfen Sumatras. Die Meerenge gehört dem, der sie halten kann.',opts:[
    {label:'Zölle an der Meerenge erheben',desc:()=>'Handel +15 % für 12 Runden, Ordnung −1 für 6 Runden',fx:f=>{addMod(f,'trade',0.15,12,'Zoll der Meerenge');addMod(f,'order',-1,6,'Angst vor Rache');}},
    {label:'Die Häfen befestigen',cost:()=>Math.round(160*G()),desc:()=>'Garnisonen +25 % für 14 Runden',fx:f=>addMod(f,'gar',0.25,14,'Befestigte Häfen')}]},
  {id:'w_wasser',ep:2,after:24,hist:true,wk:['suedostasiatisch'],img:'ev_ernte',eb:'Krise der Epoche',title:()=>'Die Kanäle verschlammen',text:()=>'Seit zwei Jahren bleibt der Monsun schwach, dann kommt er mit aller Gewalt. Die alten Becken laufen über, und niemand hat die Kanäle gereinigt.',opts:[
    {label:'Das ganze Volk an die Dämme',desc:()=>'Ordnung −2 für 6 Runden, danach Steuern +8 % für 15 Runden',fx:f=>{addMod(f,'order',-2,6,'Arbeit an den Dämmen');addMod(f,'tax',0.08,15,'Volle Becken');}},
    {label:'Näher ans Meer ziehen',cost:()=>Math.round(190*G()),desc:()=>'Handel +15 % für 15 Runden',fx:f=>addMod(f,'trade',0.15,15,'Neue Häfen')},
    {label:'Den Göttern opfern',desc:()=>'Ordnung +1 für 6 Runden, zwei Provinzen verlieren 12 % Bevölkerung',fx:f=>{addMod(f,'order',1,6,'Große Opfer');provsOf(f).slice(0,2).forEach(pi=>popProv(pi,0.88));}}]},
  {id:'w_gama',ep:3,after:7,hist:true,wk:['indisch','suedostasiatisch','arabisch','afrikanisch','persisch'],img:'ev_haendler',eb:'Krise der Epoche',title:()=>'Fremde Schiffe mit Kreuzen',text:()=>'Vier Schiffe sind um Afrika gekommen. Ihre Geschenke sind ärmlich, ihre Kanonen nicht. Der Kapitän fragt nach Pfeffer und nach Christen.',opts:[
    {label:'Ihnen einen Stützpunkt geben',desc:()=>`+${Math.round(200*G())} Gold, Handel +8 % für 12 Runden, Ordnung −1 für 10 Runden`,fx:f=>{S.fac[f].gold+=Math.round(200*G());addMod(f,'trade',0.08,12,'Portugiesen im Hafen');addMod(f,'order',-1,10,'Fremde Kanonen');}},
    {label:'Die alten Kaufleute schützen',cost:()=>Math.round(140*G()),desc:()=>'Handel +12 % für 12 Runden',fx:f=>addMod(f,'trade',0.12,12,'Bund der Kaufleute')},
    {label:'Ihre Kanonen nachgießen',cost:()=>Math.round(180*G()),desc:()=>'Angriff +8 % für 14 Runden',fx:f=>addMod(f,'atk',0.08,14,'Neue Geschütze')}]},
  {id:'w_dinilahi',ep:3,after:18,hist:true,wk:['indisch'],img:'ev_glaubensbund',title:()=>'Das Haus der Anbetung',text:()=>'Am Donnerstagabend lässt der Kaiser Muslime, Hindus, Christen, Jains und Parsen miteinander streiten. Bis zum Morgen hat keiner den anderen überzeugt, aber alle haben zugehört.',opts:[
    {label:'Die Kopfsteuer abschaffen',desc:()=>'Steuern −6 % und Ordnung +2,5 für 14 Runden',fx:f=>{addMod(f,'tax',-0.06,14,'Kopfsteuer abgeschafft');addMod(f,'order',2.5,14,'Friede mit allen');}},
    {label:'Den eigenen Glauben stärken',desc:()=>'Steuern +8 % für 12 Runden, Ordnung −1,5 für 12 Runden',fx:f=>{addMod(f,'tax',0.08,12,'Kopfsteuer');addMod(f,'order',-1.5,12,'Zorn der Hindus');}}]},
  {id:'w_plassey',ep:4,after:9,hist:true,wk:['indisch'],img:'ev_verschwoerung',eb:'Krise der Epoche',title:()=>'Kaufleute mit einer Armee',text:()=>'Eine Handelsgesellschaft aus London treibt Steuern ein, setzt Fürsten ab und bezahlt mehr Soldaten als mancher König. Dein General hat Briefe von ihr bekommen.',opts:[
    {label:'Die Fürsten vereinen',cost:()=>Math.round(230*G()),desc:()=>'Angriff +10 % und Verteidigung +5 % für 12 Runden',fx:f=>{addMod(f,'atk',0.1,12,'Bund der Fürsten');addMod(f,'def',0.05,12,'Bund der Fürsten');}},
    {label:'Raketen und Geschütze bauen',cost:()=>Math.round(200*G()),desc:()=>'Angriff +12 % für 10 Runden',fx:f=>addMod(f,'atk',0.12,10,'Eiserne Raketen')},
    {label:'Mit ihnen Geschäfte machen',desc:()=>`+${Math.round(350*G())} Gold, Ordnung −2 für 12 Runden`,fx:f=>{S.fac[f].gold+=Math.round(350*G());addMod(f,'order',-2,12,'Verkauftes Land');}}]},
  {id:'w_hedschra',ep:1,after:20,hist:true,wk:['arabisch','semitisch','persisch','aegyptisch','berber','habescha'],img:'hs_hedschas',eb:'Krise der Epoche',title:()=>'Ein Prophet in Mekka',text:()=>'Ein Kaufmann spricht von dem einen Gott. Die Mächtigen seiner Stadt verfolgen ihn, doch seine Anhänger werden mit jedem Jahr mehr. Einige bitten auch bei dir um Schutz.',opts:[
    {label:'Den Verfolgten Schutz geben',desc:()=>'Ordnung +1,5 für 12 Runden, Kultur +50',fx:f=>{addMod(f,'order',1.5,12,'Gerechter Herrscher');S.culture[f]=(S.culture[f]||0)+50;}},
    {label:'Die Karawanenstraßen halten',cost:()=>Math.round(130*G()),desc:()=>'Handel +12 % für 14 Runden',fx:f=>addMod(f,'trade',0.12,14,'Sichere Karawanen')},
    {label:'Die Grenzen bewachen',desc:()=>'Garnisonen +20 % für 12 Runden',fx:f=>addMod(f,'gar',0.2,12,'Wache an der Wüste')}]},
  {id:'w_ibnsina',ep:2,after:7,hist:true,wk:['arabisch','semitisch','persisch','aegyptisch','berber','iberisch'],img:'ev_gelehrte',title:()=>'Der Kanon der Medizin',text:()=>'Ein Arzt, der mit achtzehn schon Fürsten heilte, will alles Wissen über den Körper in fünf Büchern ordnen. Er braucht Ruhe, Papier und einen Herrn, der ihn nicht einsperrt.',opts:[
    {label:'Ihn an den Hof holen',cost:()=>Math.round(150*G()),desc:()=>'Forschung +20 % für 14 Runden',fx:f=>addMod(f,'rp',0.2,14,'Kanon der Medizin')},
    {label:'Ein Krankenhaus bauen',cost:()=>Math.round(170*G()),desc:()=>'Ordnung +2 für 14 Runden',fx:f=>addMod(f,'order',2,14,'Haus der Kranken')}]},
  {id:'w_tulpen',ep:4,after:7,hist:true,wk:['arabisch','semitisch','persisch','aegyptisch','berber','punisch'],alsoP:['osmanen'],img:'ev_reform',eb:'Krise der Epoche',title:()=>'Die Neue Ordnung',text:()=>'Fremde Offiziere drillen Rekruten im Takt der Trommel. Die alten Truppen kehren in den Kasernen die Kessel um, das Zeichen des Aufruhrs.',opts:[
    {label:'Das neue Heer aufbauen',cost:()=>Math.round(240*G()),desc:()=>'Angriff +10 % für 15 Runden, Ordnung −2 für 8 Runden',fx:f=>{addMod(f,'atk',0.1,15,'Neue Ordnung');addMod(f,'order',-2,8,'Umgekehrte Kessel');}},
    {label:'Den alten Truppen nachgeben',desc:()=>'Ordnung +2 für 12 Runden, Forschung −10 % für 10 Runden',fx:f=>{addMod(f,'order',2,12,'Alte Rechte');addMod(f,'rp',-0.1,10,'Keine Neuerungen');}}]},
  {id:'w_ezana',ep:1,after:9,hist:true,wk:['habescha','afrikanisch'],img:'hs_aksum',title:()=>'Das Kreuz auf den Münzen',text:()=>'Ein schiffbrüchiger Syrer hat den jungen König unterrichtet. Nun fragt dieser, ob auf seinen Goldmünzen Sichel und Scheibe bleiben oder das Kreuz stehen soll.',opts:[
    {label:'Das Kreuz prägen',desc:()=>'Handel +12 % für 14 Runden durch Freundschaft mit Byzanz, Ordnung −1 für 6 Runden',fx:f=>{addMod(f,'trade',0.12,14,'Freunde in Byzanz');addMod(f,'order',-1,6,'Alte Priester');}},
    {label:'Sichel und Scheibe behalten',desc:()=>'Ordnung +1,5 für 12 Runden',fx:f=>addMod(f,'order',1.5,12,'Zeichen der Ahnen')}]},
  {id:'w_salz',ep:2,after:9,hist:true,wk:['afrikanisch','berber'],img:'ev_goldkarawane_af',title:()=>'Gold gegen Salz',text:()=>'Am Rand der Wüste legen Händler ihr Salz nieder und gehen fort. Über Nacht liegt Gold daneben. Kein Wort wird gesprochen, und niemand betrügt.',opts:[
    {label:'Den stummen Handel schützen',cost:()=>Math.round(110*G()),desc:()=>'Handel +18 % für 14 Runden',fx:f=>addMod(f,'trade',0.18,14,'Gold gegen Salz')},
    {label:'Die Goldgruben selbst suchen',desc:()=>`+${Math.round(260*G())} Gold, Handel −10 % für 12 Runden`,fx:f=>{S.fac[f].gold+=Math.round(260*G());addMod(f,'trade',-0.1,12,'Gebrochenes Vertrauen');}}]},
  {id:'w_timbuktu',ep:3,after:10,hist:true,wk:['afrikanisch','habescha'],img:'ev_gelehrte',title:()=>'Bücher wertvoller als Gold',text:()=>'In Timbuktu bringt kein Handel mehr ein als der mit Handschriften. Doch von Norden kommt ein Heer mit Musketen durch die Wüste.',opts:[
    {label:'Die Schulen fördern',cost:()=>Math.round(170*G()),desc:()=>'Forschung +22 % für 14 Runden',fx:f=>addMod(f,'rp',0.22,14,'Handschriften')},
    {label:'Selbst Musketen kaufen',cost:()=>Math.round(210*G()),desc:()=>'Angriff +10 % für 14 Runden',fx:f=>addMod(f,'atk',0.1,14,'Musketen aus dem Norden')},
    {label:'Die Schätze verstecken',desc:()=>'Verteidigung +8 % für 12 Runden',fx:f=>addMod(f,'def',0.08,12,'Verborgene Schätze')}]},
  {id:'w_sklaven',ep:3,after:24,hist:true,wk:['afrikanisch'],img:'ev_lost',eb:'Krise der Epoche',title:()=>'Schiffe an der Küste',text:()=>'Fremde bieten Gewehre und Tuch, und sie wollen Menschen dafür. Ein Nachbar hat schon zugesagt. Deine Grenzdörfer bitten um Schutz.',opts:[
    {label:'Den Handel verbieten',desc:()=>'Ordnung +2,5 für 15 Runden, Handel −12 % für 12 Runden',fx:f=>{addMod(f,'order',2.5,15,'Schutz der Dörfer');addMod(f,'trade',-0.12,12,'Verschlossene Küste');}},
    {label:'Die Dörfer bewaffnen',cost:()=>Math.round(190*G()),desc:()=>'Garnisonen +30 % für 14 Runden',fx:f=>addMod(f,'gar',0.3,14,'Bewaffnete Dörfer')},
    {label:'Wegsehen',desc:()=>'Zwei Grenzprovinzen verlieren 20 % Bevölkerung, Ordnung −2 für 10 Runden',fx:f=>{frontierOf(f).slice(0,2).forEach(pi=>popProv(pi,0.8));addMod(f,'order',-2,10,'Verratene Dörfer');}}]},
  {id:'w_dschihad',ep:4,after:12,hist:true,wk:['afrikanisch'],img:'ev_glaubenswelle',eb:'Krise der Epoche',title:()=>'Der Lehrer mit der Fahne',text:()=>'Ein Gelehrter klagt die Fürsten an, sie quälten die Armen und vergäßen Gott. Hirten und Bauern sammeln sich um ihn.',opts:[
    {label:'Seine Reformen annehmen',desc:()=>'Forschung +12 % und Ordnung +1,5 für 14 Runden, Steuern −6 % für 10 Runden',fx:f=>{addMod(f,'rp',0.12,14,'Gelehrte im Rat');addMod(f,'order',1.5,14,'Gerechtere Herrschaft');addMod(f,'tax',-0.06,10,'Milde Abgaben');}},
    {label:'Ihn aus dem Land weisen',desc:()=>'Ordnung −2 für 10 Runden, Angriff +8 % für 10 Runden',fx:f=>{addMod(f,'order',-2,10,'Zorn der Frommen');addMod(f,'atk',0.08,10,'Gerüstete Fürsten');}}]},
  {id:'w_zeichen',ep:3,after:5,hist:true,wk:['indigen'],img:'hs_tenochtitlan',eb:'Krise der Epoche',title:()=>'Berge, die auf dem Wasser schwimmen',text:()=>'Boten beschreiben Türme auf dem Meer, Männer aus Eisen und Hirsche, die Menschen tragen. Die Priester streiten, ob es Götter sind.',opts:[
    {label:'Sie beobachten und lernen',cost:()=>Math.round(120*G()),desc:()=>'Forschung +20 % für 14 Runden',fx:f=>addMod(f,'rp',0.2,14,'Wissen über die Fremden')},
    {label:'Bündnisse mit alten Feinden suchen',desc:()=>'Verteidigung +12 % für 14 Runden',fx:f=>addMod(f,'def',0.12,14,'Bund gegen die Fremden')},
    {label:'Ihnen Gold schicken, damit sie gehen',cost:()=>Math.round(200*G()),desc:()=>'Ordnung +1 für 8 Runden. Gold macht sie neugierig',fx:f=>addMod(f,'order',1,8,'Hoffnung auf Frieden')}]},
  {id:'w_pocken',ep:3,after:13,hist:true,wk:['indigen'],img:'ev_seuche',eb:'Krise der Epoche',title:()=>'Die Krankheit ohne Namen',text:()=>'Erst kommt das Fieber, dann die Pusteln. Es trifft Dörfer, die nie einen Fremden gesehen haben. Die Heiler sind ratlos und sterben selbst.',opts:[
    {label:'Die Wege sperren',desc:()=>'Handel −15 % für 10 Runden, Verluste gering',fx:f=>{addMod(f,'trade',-0.15,10,'Gesperrte Wege');provsOf(f).forEach(pi=>popProv(pi,0.95));}},
    {label:'Die Kranken pflegen',cost:()=>Math.round(150*G()),desc:()=>'Ordnung +1,5 für 12 Runden, jede Provinz verliert 10 % Bevölkerung',fx:f=>{addMod(f,'order',1.5,12,'Niemand wird verlassen');provsOf(f).forEach(pi=>popProv(pi,0.9));}}]},
  {id:'w_pferde',ep:4,after:7,hist:true,wk:['indigen'],img:'ev_talent',title:()=>'Der große Hund',text:()=>'So nannten die Alten das Pferd. Die Jungen reiten es, als hätten sie nie etwas anderes getan, und folgen den Büffeln bis zum Horizont.',opts:[
    {label:'Ein Volk von Reitern werden',desc:()=>'Angriff +12 % für 15 Runden',fx:f=>addMod(f,'atk',0.12,15,'Reiter der Ebene')},
    {label:'Pferde züchten und tauschen',desc:()=>'Handel +15 % für 15 Runden',fx:f=>addMod(f,'trade',0.15,15,'Pferdehandel')}]},
  {id:'w_verfassung',ep:4,after:16,hist:true,wk:['indigen'],img:'ev_hausgesetz',title:()=>'Verträge aus Papier',text:()=>'Die Fremden legen einen Vertrag vor. Sie nennen es Freundschaft, solange das Gras wächst und das Wasser fließt. Die Mütter der Klans haben Zweifel.',opts:[
    {label:'Unterschreiben',desc:()=>`+${Math.round(220*G())} Gold, Ordnung −1,5 für 12 Runden`,fx:f=>{S.fac[f].gold+=Math.round(220*G());addMod(f,'order',-1.5,12,'Verlorenes Land');}},
    {label:'Auf die Mütter der Klans hören',desc:()=>'Ordnung +2 für 14 Runden, Verteidigung +6 % für 14 Runden',fx:f=>{addMod(f,'order',2,14,'Rat der Mütter');addMod(f,'def',0.06,14,'Einiges Volk');}}]},
  {id:'w_maodun',ep:0,after:10,hist:true,wk:['steppe'],img:'ev_thron',title:()=>'Der pfeifende Pfeil',text:()=>'Ein Fürstensohn befiehlt seinen Reitern, dorthin zu schießen, wohin sein pfeifender Pfeil fliegt. Zuerst zielt er auf sein bestes Pferd.',opts:[
    {label:'Bedingungslosen Gehorsam verlangen',desc:()=>'Angriff +10 % für 14 Runden, Ordnung −1 für 8 Runden',fx:f=>{addMod(f,'atk',0.1,14,'Der pfeifende Pfeil');addMod(f,'order',-1,8,'Furcht');}},
    {label:'Die Stämme beschenken',cost:()=>Math.round(110*G()),desc:()=>'Ordnung +2 für 12 Runden',fx:f=>addMod(f,'order',2,12,'Geschenke des Khans')}]},
  {id:'w_kurultai',ep:2,after:8,hist:true,wk:['steppe'],img:'ev_gegenkoenig',eb:'Krise der Epoche',title:()=>'Der Kurultai',text:()=>'Alle Stämme lagern an einem Fluss. Wer hier auf den weißen Filz gehoben wird, dem folgen sie bis ans Ende der Erde. Oder bis zum nächsten Streit.',opts:[
    {label:'Ein Gesetz für alle Stämme',desc:()=>'Ordnung +2 und Angriff +5 % für 14 Runden',fx:f=>{addMod(f,'order',2,14,'Die Jassa');addMod(f,'atk',0.05,14,'Ein Heer');}},
    {label:'Beute versprechen',desc:()=>'Angriff +14 % für 10 Runden, Ordnung −1,5 für 10 Runden',fx:f=>{addMod(f,'atk',0.14,10,'Hunger nach Beute');addMod(f,'order',-1.5,10,'Unruhige Stämme');}}]},
  {id:'w_buddhasteppe',ep:3,after:12,hist:true,wk:['steppe'],img:'ev_glaubenswelle',title:()=>'Der Ozean der Weisheit',text:()=>'Ein Khan verleiht einem Lama einen neuen Titel und lässt sich dafür Wiedergeburt eines großen Ahnen nennen. Im Westen der Steppe rufen derweil die Muezzine.',opts:[
    {label:'Lehrer einladen',cost:()=>Math.round(150*G()),desc:()=>'Forschung +15 % und Ordnung +1 für 14 Runden',fx:f=>{addMod(f,'rp',0.15,14,'Klöster und Schulen');addMod(f,'order',1,14,'Neuer Glaube');}},
    {label:'Den ewigen blauen Himmel ehren',desc:()=>'Angriff +8 % für 14 Runden',fx:f=>addMod(f,'atk',0.08,14,'Der blaue Himmel')}]},
];
// Wem ein historisches Ereignis begegnet: nach Kultur, Glaube und Lage (sonst bekäme Mali einen Kreuzzugsaufruf und die Osmanen die Reformation)
{const EU=f=>{const c=facCul(f);return(CUL_GRP[c]==='med'||CUL_GRP[c]==='nord')&&c!=='punisch';},cu=f=>facCul(f),rl=f=>{try{return facRel(f);}catch(e){return null;}};
  const OK={olympia:f=>['griechisch','latein','thrakisch','aegyptisch','semitisch','punisch','persisch','kaukasisch'].includes(cu(f)),
    hunnen:f=>!['steppe','indigen','indisch','afrikanisch','habescha'].includes(cu(f)),
    mansamusa:f=>facPid(f)!=='mali'&&cu(f)!=='indigen',
    kreuzzug:f=>rl(f)==='christ',pest:f=>cu(f)!=='indigen',
    neuewelt:f=>cu(f)!=='indigen'&&provsOf(f).some(i=>coastal(i)),
    reformation:f=>['christ','ortho'].includes(rl(f)),
    revolution:f=>EU(f),industrie:f=>EU(f)||['arabisch','aegyptisch','persisch','semitisch','indisch'].includes(cu(f))};
  for(const H of HIST){if(OK[H.id])H.ok=OK[H.id];else if(H.wk)H.ok=f=>H.wk.includes(cu(f))&&facPid(f)!=='osmanen'||!!(H.alsoP&&H.alsoP.includes(facPid(f)));}}
