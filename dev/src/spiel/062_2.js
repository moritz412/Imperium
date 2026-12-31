/* ===================== PAKET 2: INNENLEBEN (Feldherren, innere Krisen, Grenzmarken) ===================== */
// Stärke wie Paket 1 (pk1F): Normal/Schwer voll, Leicht halb, in Geschichten und im Mehrspieler aus.
// Verlustgrenze je Epoche: Gegenkräfte (Paket 1) enden bei 15 % (pk1Cap, zählt Krisen mit), alle Verluste aus Gegenkräften und inneren Krisen zusammen höchstens 20 % (Leicht 10 %).
function pk2F(){return pk1F();}
function pk2S(){const R=S.pk2||(S.pk2={});R.q=R.q||[];R.R=R.R||{};return R;}
function pk2Max(){const L=pk1L();return Math.max(3,Math.round(L.base*0.2*pk2F()));}
function pk2Room(){if(!pk2F())return 0;const L=pk1L();return Math.max(0,pk2Max()-(L.n+(L.c||0)));}
function pk2Lose(n){if(!pk2F()||!n)return;const L=pk1L();L.c=(L.c||0)+n;}
function pk2Gold(v){return Math.round(v*EPOCH_COST[ep()]);}
const PK2_COL=['#7b4a9e','#2f8073','#b0702c','#4f6db0','#9a3a55','#5d8a2e','#b8952e','#3d6585','#8a5a3a','#6a3d7a'];
const PK2_ROLES=['spear','sword','missile','cav','spear','missile','sword','cav','spear','missile'];
// Freier Platz für ein neues Reich: ein untergegangenes Volk, das später nicht mehr auftritt
function pk2Slot(){const fut=new Set();for(let e=ep()+1;e<EPOCHS.length;e++)for(const sp of EPOCHS[e].spawns||[])fut.add(sp.slot);
  const bad=new Set([...NEW_SLOTS,...OAS_EVENTS.map(x=>x.slot),...Object.keys(SPAWN_PK)]),used=new Set(Object.keys(pk2S().R).filter(f=>alive(f)));
  const C=PLAYABLE.filter(f=>f!=='horde'&&f!=='frei'&&f!==S.player&&SLOT_PEOPLE[f]&&!PK2_SLOTS.includes(f)&&S.fac[f]&&!S.fac[f].alive&&!isHumanP(f)&&!fut.has(f)&&!bad.has(f)&&!used.has(f)&&!provsOf(f).length);
  const res=PK2_SLOTS.find(f=>S.fac[f]&&!S.fac[f].alive&&!used.has(f)&&!provsOf(f).length);if(res)return res;
  return C.find(f=>S.fac[f].born)||null;}
// Zusammenhängende Gruppe eigener Provinzen ab seed (ohne Hauptstadt, ohne eigenes Heer)
function pk2Cluster(f,seed,n,ok){const out=[],seen=new Set([seed]);let fr=[seed];const c0=PROV_DEF[seed];
  while(fr.length&&out.length<n){const nx=[];for(const pi of fr){if(out.length>=n)break;if(ok(pi))out.push(pi);else if(pi!==seed)continue;for(const q of ADJ[pi])if(!seen.has(q)&&S.prov[q].owner===f&&!isSeaLink(pi,q)){seen.add(q);nx.push(q);}}
    nx.sort((a,b)=>Math.hypot(PROV_DEF[a].lon-c0.lon,PROV_DEF[a].lat-c0.lat)-Math.hypot(PROV_DEF[b].lon-c0.lon,PROV_DEF[b].lat-c0.lat));fr=nx;}
  return out;}
function pk2FreeOk(f){const cap=capitalOf(f);return pi=>S.prov[pi].owner===f&&pi!==cap&&!isCapProv(pi)&&!S.armies.some(a=>a.f===f&&a.p===pi&&a.units.length);}
// Neues KI-Reich aus abgefallenen Provinzen: o={name,ruler,k,units,house,img}
function pk2Realm(par,ps,o){const sl=pk2Slot();if(!sl||!ps.length)return null;const F=S.fac[sl],P0=S.fac[par],me=S.player,R=pk2S();
  S.armies=S.armies.filter(a=>a.f!==sl);
  for(const k in S.dip){const[a,b]=k.split('|');if(a===sl||b===sl)delete S.dip[k];}
  for(const x in S.fac){const M=S.fac[x].met;if(M)delete M[sl];}
  if(S.groll)delete S.groll[sl];if(S.grollW)delete S.grollW[sl];if(S.wg)delete S.wg[sl];if(S.wes)delete S.wes[sl];
  const usedC=new Set(Object.keys(R.R).filter(alive).map(x=>R.R[x].c)),col=PK2_COL.find(c=>!usedC.has(c))||rnd1x(PK2_COL);
  let cul=null,rel=null;try{cul=facCul(par);rel=facRel(par);}catch(e){}
  const pid=P0.people||SLOT_PEOPLE[par];
  Object.assign(F,{gold:pk2Gold(200),alive:true,born:true,was:null,people:pid,res:null,saved:{},taxRate:'normal',capP:ps[0],gains:[],claims:null,cbFab:null,ult:null,hw:null,loan:null,rel:rel||null,
    pk2:{n:o.name,c:col,k:o.k,from:par,t:S.turn,p:pid,pre:FACTIONS[par].prefix}});
  if(cul)F.culO=cul;else delete F.culO;
  F.tech=Object.assign({},P0.tech||{});try{grantOldTechs(F,ep());}catch(e){}
  delete F.dyn;try{const D=dynOf(sl);D.ruler.n=o.ruler;D.ruler.sex='m';D.ruler.age=Math.max(28,D.ruler.age);if(o.house)D.house=o.house;D.since=S.turn;D.pret=null;}catch(e){}
  for(const pi of ps){const P=S.prov[pi];P[OWN()]=sl;P.gar=Math.max(P.gar||0,Math.ceil(garMax(pi)*0.8));P.unrest=0;P.rebel=0;P.build=null;P.q=null;P.flip=S.turn;P.flipFrom=par;P.pk2o=sl;if(S.sieges&&S.sieges[pi])delete S.sieges[pi];}
  applyPeople(sl);R.R[sl]={c:col,k:o.k,from:par,t:S.turn,n0:ps.length,img:o.img||null};
  if(isHumanP(par)){(S.fac[me].met||(S.fac[me].met={}))[sl]=true;try{revealFaction(sl);}catch(e){}}
  {const nu=Math.round((o.units||0)*(isHumanP(par)?pk2F():1));if(nu>0)try{createArmy(sl,ps[0],PK2_ROLES.slice(0,clamp(nu,1,10)),1);}catch(e){console.warn('Paket 2 Heer',e);}}
  try{declareWar(sl,par,true);}catch(e){console.warn('Paket 2 Krieg',e);}
  try{refreshOwnership();}catch(e){}return sl;}
// Name, Farbe und Heeresname eines neuen Reichs (überlebt Laden; endet, sobald der Platz ein anderes Volk bekommt)
{const _a=applyPeople;applyPeople=function(f){_a(f);try{const F=S&&S.fac&&S.fac[f],X=F&&F.pk2;if(!X)return;if(F.people!==X.p){delete F.pk2;delete F.culO;return;}
  Object.assign(FACTIONS[f],{name:X.n,color:X.c,prefix:X.pre||FACTIONS[f].prefix,desc:''});FCOL[f].set(X.c);FMAT[f].color.set(X.c);if(DISCMAT[f])DISCMAT[f].color.set(X.c);if(FLAGTEX[f])updateFlag(f);if(BANTEX[f])updateBanner(f);}catch(e){console.warn('Paket 2 Name',e);}};}
function pk2Of(f){const F=S&&S.fac&&S.fac[f];return F&&F.alive&&F.pk2?F.pk2:null;}
function pk2Mine(f){const X=pk2Of(f);return!!(X&&X.from===S.player);}
const PK2_KIND={pret:{eb:'Thronstreit',img:'ev_gegenkoenig'},gov:{eb:'Abfall eines Statthalters',img:'ev_statthalterkrone'},feld:{eb:'Putsch',get img(){return ep()<=1?'hist_rubikon':'ev_putsch';}},umb:{eb:'Zeitenwende',img:'ev_zeitenwende'},fod:{eb:'Aufstand der Föderaten',img:'ev_wanderzug'}};
function pk2BribeCost(sl){return pk2Gold(70*Math.max(1,provsOf(sl).length)+40);}
function pk2Bribe(sl){const me=S.player,ps=provsOf(sl);for(const pi of ps){const P=S.prov[pi];P[OWN()]=me;P.unrest=Math.max(P.unrest||0,1);delete P.pk2o;}
  for(const a of S.armies)if(a.f===sl){a.f=me;a.id=S.nextId++;a.goal=null;a.fz=null;a.st=null;}
  try{UI.army=null;}catch(e){}const F=S.fac[sl];F.alive=false;for(const k in S.dip){const[a,b]=k.split('|');if(a===sl||b===sl)delete S.dip[k];}
  const L=pk1L();L.c=Math.max(0,(L.c||0)-ps.length);addMod(me,'order',-1,4,'Gerede über Bestechung');const R=pk2S().R[sl];if(R)R.end=S.turn;
  try{refreshOwnership();syncTokens();}catch(e){}return`${ps.length} ${ps.length===1?'Ort kehrt':'Orte kehren'} zurück.`;}
function pk2Vassal(sl){const me=S.player;try{makePeace(me,sl);}catch(e){}makeVassal(me,sl);addMod(me,'order',-1,6,'Abtrünnige anerkannt');const R=pk2S().R[sl];if(R)R.vas=S.turn;return null;}
// Entscheidung nach dem Abfall: zurückholen, als Vasall anerkennen, bestechen
function pk2SecEv(sl){const X=S.fac[sl]&&S.fac[sl].pk2,R=pk2S().R[sl];if(!X||!alive(sl)||!atWar(S.player,sl))return null;const K=PK2_KIND[X.k]||PK2_KIND.umb,ps=provsOf(sl),nm=FACTIONS[sl].name,D=dynOf(sl);
  const lead={pret:`Der Gegenkönig ${D.ruler.n}`,gov:`Der abtrünnige Statthalter ${D.ruler.n}`,feld:`Der Feldherr ${D.ruler.n}`,umb:`${D.ruler.n}, der neue Herr von ${nm},`,fod:`Der Anführer der ${nm}, ${D.ruler.n},`,vm:`${D.ruler.n}, Fürst im ${nm},`}[X.k]||D.ruler.n;
  return{id:'pk2sec',img:(R&&R.img)||K.img,eb:K.eb,title:()=>`${nm} sagt sich los`,
    text:()=>`${lead} hält ${ps.length} ${ps.length===1?'Ort':'Orte'} (${ps.slice(0,4).map(pi=>PROV_DEF[pi].name).join(', ')}${ps.length>4?' …':''}) und hat ein eigenes Heer. Noch ist nichts entschieden. Wie antwortest du?`,
    opts:[{label:'Bestechen',cost:()=>pk2BribeCost(sl),desc:()=>'Die Anführer lenken gegen Gold ein: Das Land kehrt sofort zurück, ihr Heer tritt wieder in deinen Dienst. Zählt nicht mehr als Verlust. Ordnung −1 für 4 Runden',fx:()=>pk2Bribe(sl)},
      {label:'Als Vasall anerkennen',desc:()=>'Frieden. Das Land bleibt bei ihnen, zahlt aber Tribut und folgt dir in den Krieg. Eingliedern kannst du es später über die Diplomatie. Ordnung −1 für 6 Runden',fx:()=>pk2Vassal(sl)},
      {label:'Zurückholen',desc:()=>'Krieg. Zurückeroberte Orte beruhigen sich sofort. Ist das Reich besiegt: Ordnung +2 für 6 Runden',fx:()=>{if(R)R.re=1;return null;}}]};}
function pk2Queue(x){pk2S().q.push(x);}
{const _e=runEvents;runEvents=function(done){_e(()=>pk2RunQ(done));};}
function pk2RunQ(done){const R=S&&S.pk2;if(!R||!R.q||!R.q.length||!alive(S.player)||S.mp||!evFrei(0,1)){done();return;}const x=R.q.shift();let E=null,c={};
  try{if(x.k==='sec'){E=pk2SecEv(x.sl);const p=provsOf(x.sl)[0];if(p!=null)c.pi=p;}else if(x.k==='feld'){const a=getArmy(x.aid);if(a&&a.f===S.player&&a.gen&&a.gen.pw!=null){E=fhEv(a);E.opts=E.opts.filter(o=>!o.dis||!o.dis());c.pi=a.p;}}}catch(e){console.warn('Paket 2 Ereignis',e);}
  if(!E){pk2RunQ(done);return;}showEvent(E,c,()=>pk2RunQ(done));}

/* --- A: Ruhmreiche Feldherren werden Rivalen --- */
function fhMig(G){if(G.loy==null){G.loy=G.fam?85:62+Math.round(Math.random()*16);G.amb=G.fam?10:Math.round(20+Math.random()*45+((G.tr||[]).includes('ungestuem')?10:0));}return G;}
function fhDist(a){const cap=capitalOf(S.player);if(cap==null)return 0;try{return Math.min(4,Math.hypot(PROV_DEF[a.p].lon-PROV_DEF[cap].lon,PROV_DEF[a.p].lat-PROV_DEF[cap].lat)/8);}catch(e){return 0;}}
function fhOk(a){return a&&a.f===S.player&&a.units.length&&a.levy==null&&a.gen&&!a.gen.leg&&!a.boat;}
// v197: Treue-Ziel mit Gründen (Anzeige), Erfolge der letzten 12 Runden heben es, Landgut +15 wie angezeigt
function okRecent(G){return(G.okT||[]).filter(t=>S.turn-t<12).length;}
function okMark(G){if(!G)return;G.okT=(G.okT||[]).concat(S.turn).slice(-6);}
function fhTgtParts(a){const G=a.gen,me=S.player,hon=G.hon||0,big=a.units.length>=8?2:a.units.length>=5?1:0,L=[['Grundhaltung',70]],ad=(n,v)=>{v=Math.round(v);if(v)L.push([n,v]);};
  if(G.fam)ad('Familie',20);if((G.triT||-99)+12>S.turn)ad('Triumphzug',15);try{if(G.lg!=null&&lgOk(G.lg,a))ad('Landgut',15);}catch(e){}ad('Erfolge',Math.min(15,5*okRecent(G)));
  ad('Ruhm',-hon*6);ad('Großes Heer',-big*5);ad('Fern der Hauptstadt',-fhDist(a)*4);if(S.fac[me].gold<0)ad('Leere Kasse',-15);ad('Ehrgeiz',-(G.amb||0)*0.25);
  try{if(polOn(me)&&polOf(me).adel<30)ad('Adel unzufrieden',-8);}catch(e){}return L;}
function fhTgt(a){return fhTgtParts(a).reduce((s,x)=>s+x[1],0);}
// Gefahr: Ehrentitel 2+, großes Heer fern der Hauptstadt, Treue unter 30, Ehrgeiz ab 50
function fhDanger(a){const G=a.gen;return(G.hon||0)>=2&&a.units.length>=5&&fhDist(a)>=1.5&&!G.fam&&G.loy<30+epA('dang')&&(G.amb||0)>=50-epA('dang');}
function fhRound(){const me=S.player;if(!pk2F()||!alive(me))return;
  for(const a of S.armies.slice()){if(!fhOk(a))continue;const G=fhMig(a.gen),hon=G.hon||0;
    if(hon>=2)G.amb=Math.min(100,Math.round(((G.amb||0)+0.3*epF('amb'))*10)/10);
    if(G.lg!=null){if(lgOk(G.lg,a))G.amb=Math.max(0,Math.round(((G.amb||0)-0.3)*10)/10);else lgEnd(G.lg,a);}
    {const tg=fhTgt(a);G.loy=Math.round(clamp(G.loy+(tg-G.loy)*(tg>G.loy&&fhHome(a)?0.2:0.1),0,100)*10)/10;}
    if(G.pw!=null){if(!fhDanger(a)){G.pw=null;G.pcd=S.turn+10;addLog(`${G.n} (${a.name}) ist wieder ruhig. Die Gefahr eines Putsches ist vorbei.`,true,'good');continue;}
      if(S.turn>=G.pw){G.pw=null;G.pcd=S.turn+15;if(Math.random()<fhPutschP())fhPutsch(a);else{G.loy=Math.min(100,G.loy+6);addLog(`${G.n} (${a.name}) zögert und schreckt vor dem Putsch zurück. Seine Treue bleibt gering.`,true,'info');}}continue;}
    if(fhDanger(a)&&!(G.pcd>S.turn)&&S.turn>=12&&peReif(G)){G.pw=S.turn+3;addLog(`⚠ Putsch droht: ${G.n} („${genTitle(G,me)}“) sammelt in ${PROV_DEF[a.p].name} Getreue um sich. In 3 Runden greift er vielleicht nach der Krone. Ehren, kaltstellen oder wegschicken hilft.`,true,'bad');pk2Queue({k:'feld',aid:a.id});try{toast('⚠ Ein Feldherr wird gefährlich');}catch(e){}}}}
{const _f=fameRefresh;fameRefresh=function(a){const h0=a&&a.gen?(a.gen.hon||0):0;_f(a);try{if(a&&a.gen&&a.f===S.player&&(a.gen.hon||0)>h0){fhMig(a.gen);a.gen.amb=Math.min(100,(a.gen.amb||0)+10);}}catch(e){}};}
function fhNewGen(a,G){const n=newGeneral(a.f);n.lvl=Math.max(1,(G.lvl||1)-2);n.xp=GEN_LV[n.lvl-1]||0;a.gen=n;}
function fhRegion(){const me=S.player,cnt={};for(const pi of provsOf(me)){const r=PROV_DEF[pi].reg;if(REG[r]&&!govOf(me,r))cnt[r]=(cnt[r]||0)+1;}const cr=capitalOf(me)!=null?PROV_DEF[capitalOf(me)].reg:null;
  return Object.keys(cnt).filter(r=>r!==cr).sort((x,y)=>cnt[y]-cnt[x])[0]||null;}
function fhTriCost(a){return pk2Gold(90+30*((a.gen&&a.gen.hon)||0));}
function fhEv(a){const G=fhMig(a.gen),me=S.player,t=genTitle(G,me),reg=fhRegion(),dang=G.pw!=null,n=dang?Math.max(0,G.pw-S.turn):0,tri=(G.triT||-99)+12<=S.turn;
  const opts=[];
  if(tri)opts.push({label:'Ehren: Triumphzug',cost:()=>fhTriCost(a),desc:()=>peTw('Treue +30, Ehrgeiz −10, Ordnung','Das vergisst er lange nicht. Ordnung')+' +1 im ganzen Reich für 6 Runden',fx:()=>{const g=getArmy(a.id);if(!g||!g.gen)return null;g.gen.loy=Math.min(100,g.gen.loy+30);g.gen.amb=Math.max(0,(g.gen.amb||0)-10);g.gen.triT=S.turn;g.gen.pw=null;g.gen.pcd=S.turn+10;addMod(me,'order',1,6,'Triumphzug');return`${g.gen.n} zieht im Triumph durch die Hauptstadt.`;}});
  try{opts.push(...fhCareOpts(a));}catch(e){console.warn('Feldherren',e);}
  opts.push({label:'Kaltstellen',desc:()=>`Er wird an den Hof geholt. ${a.name} bekommt einen neuen Feldherrn (Stufe ${Math.max(1,(G.lvl||1)-2)}, ohne Ehrentitel). Keine Gefahr mehr. Der Adel murrt: Ordnung −1 für 4 Runden`,fx:()=>{const g=getArmy(a.id);if(!g||!g.gen)return null;const o=g.gen;pk2S().hof=(pk2S().hof||[]).concat([{n:o.n,t:S.turn,hon:o.hon||0}]).slice(-8);fhNewGen(g,o);addMod(me,'order',-1,4,'Feldherr kaltgestellt');try{chronAdd('hist',`${o.n} wird an den Hof geholt`);}catch(e){}return`${o.n} legt den Befehl nieder.`;}});
  if(reg)opts.push({label:`Wegschicken: Statthalter von ${REG[reg].name}`,desc:()=>`Er verwaltet ${REG[reg].name} statt ein Heer zu führen, ${a.name} bekommt einen neuen Feldherrn. Sein Ehrgeiz bleibt: Als Statthalter kann er später abfallen`,fx:()=>{const g=getArmy(a.id);if(!g||!g.gen||govOf(me,reg))return null;const o=g.gen;
    govsOf(me)[reg]={n:o.n,s:(o.lvl||1)>=4?3:2,t:'streng',face:o.face||0,dir:'grow',auto:true,since:S.turn,loy:Math.min(100,Math.max(45,o.loy+20)),amb:Math.round(o.amb||40),xp:0,pot:0,bud:'norm'};fhNewGen(g,o);return`${o.n} wird Statthalter von ${REG[reg].name}.`;}});
  opts.push({label:'Gewähren lassen',quiet:true,desc:()=>dang?`Kostet nichts. ${peTw('Bleibt seine Treue unter 30, putscht er','Vielleicht greift er')} in ${n||1} ${n===1?'Runde':'Runden'} ${peTw(`mit ${Math.round(fhPutschP()*100)} % Chance`,'nach der Krone')} und nimmt sein Heer und das Land ringsum mit`:'Kostet nichts. Treue und Ehrgeiz entwickeln sich weiter',fx:()=>null});
  return{id:'pk2feld',img:dang?(ep()<=1?'hist_rubikon':'ev_putsch'):'ev_feldherr',eb:dang?'Putsch droht':'Feldherr',title:()=>dang?`${G.n} greift nach der Macht`:`${G.n}: Ruhm und Ehrgeiz`,
    text:()=>`${G.n}${t?`, „${t}“,`:''} führt ${a.name} mit ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} in ${PROV_DEF[a.p].name}. Die Soldaten jubeln ihm zu, nicht dir.${peAn()?` Er ${peWorte(G.loy)}.`:` Treue ${Math.round(G.loy)}, Ehrgeiz ${Math.round(G.amb||0)}.`}${dang?` Er sammelt Getreue um sich: In ${n||1} ${n===1?'Runde':'Runden'} könnte er nach der Krone greifen.`:''}${tri?'':' Ein Triumph ist erst wieder in einigen Runden möglich.'}`,opts};}
function fhOpen(aid){const a=getArmy(+aid);if(!fhOk(a)){toast('Dieses Heer gibt es nicht mehr.');return;}if(a.gen.pw!=null)try{RATV.say('rat_marschall_putsch_ehre',{cd:8});}catch(e){}// v198
  pk2Choice(fhEv(a),{pi:a.p});}
// Entscheidung aus eigenem Antrieb (Knopf): wie ein Ereignis, aber mit ✕ und ohne Chronik-Eintrag für „Gewähren lassen“
function pk2Choice(E,ctx,after){const f=S.player;showModal(`${heroHtml(E.img,S.turn+'_'+(ctx.pi!=null?ctx.pi:''),true)}<p class="eyebrow" style="margin:0 0 6px">${esc(E.eb)}</p><h2>${esc(E.title(ctx))}</h2><p>${esc(E.text(ctx))}</p><div class="list" style="margin-top:14px">${E.opts.map((o,i)=>{const c=o.cost?o.cost():0,why=o.dis?o.dis():'',ok=S.fac[f].gold>=c&&!why;return`<button class="rcard pk2opt${o.cls?' '+o.cls:''}" data-o="${i}"${ok?'':' disabled'}><b>${esc(o.label)}</b><small>${esc(o.desc(ctx))}${c?` · ${c} Gold`:''}${why?` · ${esc(why)}`:S.fac[f].gold>=c?'':' · Zu wenig Gold'}</small></button>`;}).join('')}</div>`,[]);
  document.querySelectorAll('#dialog .pk2opt').forEach(b=>b.onclick=()=>{if(b.disabled)return;const o=E.opts[+b.dataset.o];if(o.cost)S.fac[f].gold-=o.cost();let msg=null;try{msg=o.fx(f,ctx);}catch(e){console.warn('Paket 2 Wahl',e);}if(!o.quiet){addLog(`${E.title(ctx)}: ${o.label}.`,true,'info');try{chronAdd('hist',`${E.title(ctx)}: ${o.label}`);}catch(e){}}closeModal();try{AUDIO.sfx('click');refreshOwnership();refresh();}catch(e){}if(msg)toast(msg);if(after)after();});}
function fhPutsch(a){const me=S.player,G=a.gen,room=pk2Room();
  if(room<1){addLog(`${G.n} ruft zum Putsch, doch die Truppen verweigern ihm die Gefolgschaft. Er flieht ins Ausland, ${a.name} bekommt einen neuen Feldherrn.`,true,'good');fhNewGen(a,G);return;}
  const cap=capitalOf(me),ok=pi=>S.prov[pi].owner===me&&pi!==cap&&!isCapProv(pi)&&!S.armies.some(x=>x!==a&&x.f===me&&x.p===pi&&x.units.length),own=provsOf(me);let seed=a.p;if(S.prov[seed].owner!==me||!ok(seed)){const L=own.filter(ok).sort((x,y)=>Math.hypot(PROV_DEF[x].lon-PROV_DEF[a.p].lon,PROV_DEF[x].lat-PROV_DEF[a.p].lat)-Math.hypot(PROV_DEF[y].lon-PROV_DEF[a.p].lon,PROV_DEF[y].lat-PROV_DEF[a.p].lat));seed=L[0];}
  const n=Math.min(room,clamp(Math.round(own.length*0.05),2,6)),ps=seed!=null?pk2Cluster(me,seed,n,ok):[];
  const sl=ps.length?pk2Realm(me,ps,{name:`Usurpator ${G.n}`,ruler:G.n,k:'feld',units:0,img:'hist_rubikon'}):null;
  if(!sl){addLog(`${G.n} ruft zum Putsch, findet aber keinen Rückhalt. ${a.name} löst sich in Desertionen auf.`,true,'bad');a.units=a.units.slice(0,Math.ceil(a.units.length/2));fhNewGen(a,G);return;}
  a.f=sl;a.id=S.nextId++;a.goal=null;a.fz=null;a.st=null;G.pw=null;try{UI.army=null;}catch(e){}
  pk2Lose(ps.length);addMod(me,'order',-1,6,'Bürgerkrieg');
  addLog(`${G.n} überschreitet den Rubikon: Mit ${a.name} ruft er sich zum Herrscher aus. ${ps.map(pi=>PROV_DEF[pi].name).join(', ')} ${ps.length>1?'folgen':'folgt'} ihm.`,true,'bad');
  try{chronAdd('lost',`Putsch: ${G.n} ruft sich zum Herrscher aus`);}catch(e){}pk2Queue({k:'sec',sl});try{syncTokens();}catch(e){}}
function fhLine(a){if(!pk2F()||!fhOk(a)||!(a.gen.hon>=1))return'';const G=fhMig(a.gen),d=G.pw!=null,risk=d?'Putsch droht':G.loy<30?'gefährlich':G.loy<45?'unruhig':'treu';
  if(peAn())return`<div class="pk2line${d?' bad':''}"><em>${d?'Greift nach der Macht':esc(G.n)+' '+peWorte(G.loy)}${(G.amb||0)>=60?', und er will mehr':''}</em><button class="btn" data-pk2="fh:${a.id}">Weitere Schritte</button>${fhActs(a)}</div>`;
  return`<div class="pk2line${d?' bad':''}"><span>Treue</span>${govBar(G.loy)}<b class="num">${Math.round(G.loy)}</b><span>Ehrgeiz</span>${govBar(G.amb||0,'#c99146')}<b class="num">${Math.round(G.amb||0)}</b><em>${risk}</em><button class="btn" data-pk2="fh:${a.id}">Weitere Schritte</button>${fhActs(a)}${loyWhy(G.loy,fhTgtParts(a))}</div>`;}
{const _g=genHtml;genHtml=function(a,full){const h=_g(a,full);try{return h+fhLine(a);}catch(e){return h;}};}

/* --- A2: Feldherren bei Laune halten (Geschenk, Landgut, Einheirat, Heimholen) --- */
function fhPutschP(){return Math.min(0.75,0.5*pk2F()*epF('putsch'));}
function fhGiftCost(a){return pk2Gold(40+20*((a.gen&&a.gen.hon)||0));}
function fhEinCost(a){return pk2Gold(150+40*((a.gen&&a.gen.hon)||0));}
function fhHome(a){const cap=capitalOf(S.player);return cap!=null&&(a.p===cap||[...ADJ[cap]].includes(a.p));}
function fhEinN(){const me=S.player;return S.armies.filter(a=>a.f===me&&a.units.length&&a.gen&&a.gen.ein!=null).length;}
// Landgut: Provinz zahlt ihre Steuern an den Feldherrn, solange er dient
function lgOk(pi,a){const P=S.prov[pi];if(!P||P.owner!==S.player||P.lgA==null)return false;const g=a&&a.id===P.lgA?a:getArmy(P.lgA);return!!(g&&g.f===S.player&&g.units.length&&g.gen&&g.gen.lg===pi);}
function lgEnd(pi,a){const P=S.prov[pi];if(a&&a.gen&&a.gen.lg===pi)delete a.gen.lg;if(!P||P.lgA==null)return;const n=P.lgN;delete P.lgA;delete P.lgN;if(P.owner===S.player)addLog(`Das Landgut ${PROV_DEF[pi].name} fällt an die Krone zurück${n?` (${n} dient nicht mehr)`:''}. Der Ort zahlt wieder Steuern.`,true,'info');}
function lgRound(){if(!S||S.mp)return;for(let pi=0;pi<S.prov.length;pi++){const P=S.prov[pi];if(P.lgA!=null&&!lgOk(pi))lgEnd(pi);}}
function lgPick(a){const me=S.player,cap=capitalOf(me),p0=PROV_DEF[a.p];return provsOf(me).filter(pi=>pi!==cap&&!isCapProv(pi)&&!S.prov[pi].mark&&!lgOk(pi)&&provIncome(pi)>0)
  .sort((x,y)=>Math.hypot(PROV_DEF[x].lon-p0.lon,PROV_DEF[x].lat-p0.lat)-Math.hypot(PROV_DEF[y].lon-p0.lon,PROV_DEF[y].lat-p0.lat))[0];}
{const _p=provIncome;provIncome=function(pi){const P=S.prov[pi];if(P&&P.lgA!=null&&P.owner===S.player&&lgOk(pi))return 0;return _p(pi);};}
{const _t=fhTgt;fhTgt=function(a){let t=_t(a);try{if(a.gen.lg!=null&&lgOk(a.gen.lg,a))t+=15;}catch(e){}return t;};}
function fhCareOpts(a){const G=a.gen,me=S.player,id=a.id,cap=capitalOf(me),gcd=Math.max(0,(G.gcd||0)-S.turn),out=[];
  out.push({label:'Beschenken',cost:()=>fhGiftCost(a),dis:()=>gcd?`Wieder in ${gcd} ${gcd===1?'Runde':'Runden'}`:'',desc:()=>'Gold und Ehrengaben aus deiner Hand'+peTw(': Treue +10','')+'. Wieder möglich nach 4 Runden',
    fx:()=>{const g=getArmy(id);if(!g||!g.gen)return null;g.gen.loy=Math.min(100,g.gen.loy+10);g.gen.gcd=S.turn+4;return`${g.gen.n} nimmt dein Geschenk dankbar an${peTw(' (Treue +10)','')}.`;}});
  if(G.lg!=null&&lgOk(G.lg,a))out.push({label:`Landgut ${PROV_DEF[G.lg].name}`,dis:()=>'Gehört ihm schon',desc:()=>'Er bezieht die Steuern dieses Orts'+peTw(': Treue-Ziel +15, Ehrgeiz −0,3 je Runde',' und bleibt dir verbunden'),fx:()=>null});
  else{const pi=lgPick(a);if(pi!=null){const inc=Math.round(provIncome(pi)*10)/10;out.push({label:`Landgut verleihen: ${PROV_DEF[pi].name}`,desc:()=>`Er erhält die Steuern von ${PROV_DEF[pi].name} (jetzt ${fmtNum(inc)} Gold je Runde), solange er dient. ${peTw('Treue-Ziel dauerhaft +15, Ehrgeiz −0,3 je Runde','Wer eigenes Land hat, sieht seltener nach deinem')}. Fällt zurück, wenn er stirbt, abgelöst wird oder der Ort verloren geht`,
    fx:()=>{const g=getArmy(id);if(!g||!g.gen||S.prov[pi].owner!==me||lgOk(pi))return null;S.prov[pi].lgA=g.id;S.prov[pi].lgN=g.gen.n;g.gen.lg=pi;g.gen.lgT=S.turn;try{chronAdd('hist',`${g.gen.n} erhält ${PROV_DEF[pi].name} als Landgut`);}catch(e){}return`${g.gen.n} erhält ${PROV_DEF[pi].name} als Landgut.`;}});}}
  if(cap!=null&&!fhHome(a)){const R=reachMap(a,30),L=R.get(cap),sg=a.st==='belagern'||a.boat;out.push({label:'Heimholen',dis:()=>sg?'Das Heer ist gebunden':!L?'Kein Weg zur Hauptstadt':'',desc:()=>`${a.name} marschiert zur Hauptstadt${L?` (Ankunft ${turnsTxt(L.t)})`:''}. In oder neben ${PROV_DEF[cap].name} erholt sich seine Treue doppelt so schnell`,
    fx:()=>{const g=getArmy(id);if(!g)return null;fhHomeGo(g);return null;}});}
  else if(cap!=null)out.push({label:'Daheim',dis:()=>'Er steht schon bei der Hauptstadt',desc:()=>'Hier erholt sich seine Treue doppelt so schnell',fx:()=>null});
  if(S.fac[me].dyn&&!G.fam&&G.ein==null)out.push({label:'Einheirat in deine Familie',cls:'warnopt',cost:()=>fhEinCost(a),desc:()=>peTw('Treue +25 und dauerhaft hoch (Ziel +20), Ehrgeiz −25, er putscht nicht mehr','Er gehört zur Familie und greift nicht mehr nach der Macht')+'. Achtung: Er wird Thronanwärter. Solange er ein Heer führt, wird ein Thronstreit nach einem Herrscherwechsel wahrscheinlicher (×1,25 und +5 Prozentpunkte), ein Gegenkönig nimmt einen Ort mehr mit',
    fx:()=>{const g=getArmy(id);if(!g||!g.gen)return null;fhEinDo(g);return`${g.gen.n} heiratet in dein Haus ein.`;}});
  return out;}
function fhEinDo(g){const G=g.gen,me=S.player;G.fam='ein';G.ein=S.turn;G.loy=Math.min(100,G.loy+25);G.amb=Math.max(0,(G.amb||0)-25);G.pw=null;G.pcd=S.turn+10;
  let h='';try{h=dynOf(me).house||'';}catch(e){}addLog(`${G.n} heiratet in ${h?'das '+hausN(h):'dein Haus'} ein. Er ist dir treu ergeben, gilt aber nun als möglicher Thronanwärter.`,true,'info');try{chronAdd('hist',`${G.n} heiratet ins Herrscherhaus ein`);}catch(e){}}
function fhHomeGo(a){const cap=capitalOf(S.player);if(cap==null||!a)return;a.fz=null;a.goal=cap;a.goalPt=null;let t=null;
  try{const R=reachMap(a,30),L=R.get(cap);if(!L){a.goal=null;toast('Kein Weg zur Hauptstadt.');return;}t=L.t;if(a.mp>0&&walkPath(a,R,cap))AUDIO.sfx('march');if(a.p===cap){a.goal=null;a.pos=null;}}catch(e){console.warn('Heimholen',e);}
  toast(a.p===cap?`${a.name} steht in der Hauptstadt.`:`${a.name} kehrt heim nach ${PROV_DEF[cap].name}${t!=null?`, Ankunft ${turnsTxt(t)}`:''}.`);}
// Knöpfe an der Heereskarte
function fhActs(a){const G=a.gen,me=S.player,gold=S.fac[me].gold,gc=fhGiftCost(a),gcd=Math.max(0,(G.gcd||0)-S.turn),cap=capitalOf(me),b=[];
  b.push(`<button class="btn" data-pk2="fhg:${a.id}"${gcd||gold<gc?' disabled':''}>Beschenken<small>${gcd?`in ${gcd} ${gcd===1?'Runde':'Runden'}`:`${gc} Gold${peTw(' · Treue +10','')}`}</small></button>`);
  if(G.lg!=null&&lgOk(G.lg,a))b.push(`<span class="pk2tag">Landgut ${esc(PROV_DEF[G.lg].name)}</span>`);else b.push(`<button class="btn" data-pk2="fhl:${a.id}">Landgut<small>${peTw('Treue-Ziel +15','bindet ihn an dich')}</small></button>`);
  if(cap!=null&&!fhHome(a))b.push(`<button class="btn" data-pk2="fhh:${a.id}"${a.st==='belagern'||a.boat?' disabled':''}>Heimholen<small>${peTw('Treue ×2','besänftigt ihn')}</small></button>`);else if(cap!=null)b.push(`<span class="pk2tag">${peTw('daheim · Treue ×2','Er steht bei der Hauptstadt')}</span>`);
  if(G.ein!=null)b.push(`<span class="pk2tag warn">Thronanwärter</span>`);else if(S.fac[me].dyn&&!G.fam)b.push(`<button class="btn" data-pk2="fhe:${a.id}">Einheirat<small>${fhEinCost(a)} Gold</small></button>`);
  return`<div class="pk2acts">${b.join('')}</div>`;}
function fhAct(k,aid){const a=getArmy(aid);if(!fhOk(a)){toast('Dieses Heer gibt es nicht mehr.');return;}const G=fhMig(a.gen),me=S.player,F=S.fac[me];
  if(k==='fhg'){const c=fhGiftCost(a);if((G.gcd||0)>S.turn||F.gold<c)return;F.gold-=c;G.loy=Math.min(100,G.loy+10);G.gcd=S.turn+4;toast(peTw(`${G.n}: Treue +10`,`${G.n} dankt dir.`));}
  else if(k==='fhl'){const o=fhCareOpts(a).find(x=>/^Landgut verleihen/.test(x.label));if(!o){toast('Kein Ort frei für ein Landgut.');return;}const m=o.fx();if(m)toast(m);}
  else if(k==='fhh'){fhHomeGo(a);}
  else if(k==='fhe'){fhEinOpen(a);return;}
  try{refresh();}catch(e){}}
function fhEinOpen(a){const G=a.gen,me=S.player,c=fhEinCost(a);let h='';try{h=dynOf(me).house||'';}catch(e){}
  showModal(`${heroHtml('ev_heirat',S.turn+'_'+a.id,true)}<p class="eyebrow">Herrscherhaus · Scheideweg</p><h2>${esc(G.n)} heiratet ein</h2><p>Eine Tochter ${h?'aus dem '+esc(hausN(h)):'deines Hauses'} wird ihm angetraut. Aus dem gefährlichen Feldherrn wird ein Mann der Familie.</p>
  <p class="note"><b>Bringt:</b> ${peTw('Treue +25 und dauerhaft hoch (Ziel +20), Ehrgeiz −25. Er putscht nicht mehr','Er gehört zur Familie und greift nicht mehr nach der Macht')}.<br><b>Kostet:</b> ${c} Gold. Er wird Thronanwärter: Solange er ein Heer führt, wird ein Thronstreit nach einem Herrscherwechsel wahrscheinlicher (×1,25 und +5 Prozentpunkte), und ein Gegenkönig nimmt einen Ort mehr mit. Das lässt sich nicht rückgängig machen.</p>`,
  [{label:'Abbrechen'},{label:`Einheiraten · ${c} Gold`,cls:'primary',fn:()=>{const g=getArmy(a.id);if(!g||!g.gen||S.fac[me].gold<c)return;S.fac[me].gold-=c;fhEinDo(g);try{refresh();}catch(e){}}}]);
  if(S.fac[me].gold<c){const b=[...document.querySelectorAll('#dialog .actions .btn')].pop();if(b){b.disabled=true;b.textContent='Zu wenig Gold';}}}
// Thronanwärter durch Einheirat und Schwerpunkt der Epoche (Mittelalter): Thronstreit wahrscheinlicher
{const _rv=dynRival;dynRival=function(f){const x=_rv(f);try{if(x&&S&&f===S.player&&pk2F()){let p=x.p*epF('thr');if(fhEinN())p=p*1.25+0.05;x.p=Math.min(0.6,Math.round(p*100)/100);}}catch(e){}return x;};}
{const _n=pk2ThronN;pk2ThronN=function(f){const n=_n(f);try{if(S&&f===S.player&&fhEinN())return Math.min(9,n+1);}catch(e){}return n;};}
// Anzeige in der Provinz
function lgHtml(pi){const P=S.prov[pi];if(!S||P.lgA==null||P.owner!==S.player||!lgOk(pi))return'';const a=getArmy(P.lgA);
  return`<div class="pk2card slim"><div><span class="eyebrow">Landgut</span><b>Landgut von ${esc(P.lgN||a.gen.n)}</b><small>Die Steuern gehen an den Feldherrn von ${esc(a.name)}, nicht an dich. Fällt zurück, wenn er nicht mehr dient.</small></div></div>`;}
{const _i=integHtml;integHtml=function(pi){let h=_i(pi);try{h+=lgHtml(pi);}catch(e){console.warn('Landgut',e);}return h;};}

/* --- Säule 2a: Thronstreit wächst mit dem Reich, der Gegenkönig wird ein eigenes Reich --- */
function pk2ThronN(f){const own=provsOf(f).length;return clamp(Math.round(own*0.08),2,8);}
function pk2DynRevolt(f,k){const me=S.player,own=provsOf(f),cap=capitalOf(f),pl=f===me,D=dynOf(f);if(cap==null||own.length<8||!D)return null;
  if(pl&&!pk2F())return null;
  if(!pl){if(isHumanP(f)||own.length<25||S.scen||S.mp)return null;if(Object.keys(pk2S().R).filter(x=>alive(x)&&pk2S().R[x].from!==me).length>=3)return null;}
  let n=pk2ThronN(f);if(pl){n=Math.min(n,pk2Room());
    if(n<1){D.kin=(D.kin||[]).filter(x=>x!==k);if(k.job)dynFreeJob(f,k);addMod(f,'order',-3,6,'Thronstreit');addLog(`${k.n} sammelt Anhänger gegen ${D.ruler.n}, doch nach den Verlusten dieser Epoche folgt ihm kaum jemand. Der Adel ist zerstritten: Ordnung −3 für 6 Runden.`,true,'bad');return[];}}
  const ok=pk2FreeOk(f),c=PROV_DEF[cap],far=own.filter(ok).sort((a,b)=>((PROV_DEF[b].lon-c.lon)**2+(PROV_DEF[b].lat-c.lat)**2)-((PROV_DEF[a].lon-c.lon)**2+(PROV_DEF[a].lat-c.lat)**2));
  if(!far.length)return null;const ps=pk2Cluster(f,far[0],n,ok);if(!ps.length)return null;
  const sl=pk2Realm(f,ps,{name:`Gegenkönig ${k.n}`,ruler:k.n,k:'pret',house:D.house,units:clamp(Math.round(ps.length*1.2)+1,3,9),img:'ev_thron'});if(!sl)return null;
  D.kin=(D.kin||[]).filter(x=>x!==k);if(k.job)dynFreeJob(f,k);addMod(f,'order',-2,8,'Thronstreit');D.pret={n:k.n,ps,t:S.turn};
  if(pl){pk2Lose(ps.length);addLog(`Thronstreit: ${k.n} lässt sich zum Gegenkönig ausrufen. ${ps.map(pi=>PROV_DEF[pi].name).join(', ')} ${ps.length>1?'sagen sich los':'sagt sich los'} und ${ps.length>1?'bilden':'bildet'} mit eigenem Heer ein Gegenreich.`,true,'bad');try{chronAdd('lost',`Thronstreit: ${k.n} ruft sich zum Gegenkönig aus`);}catch(e){}pk2Queue({k:'sec',sl});}
  else if(knows(f))addLog(`In ${FACTIONS[f].name} ruft sich ${k.n} zum Gegenkönig aus. ${ps.length} Orte bilden ein eigenes Reich.`,false);
  return ps;}
{const _d=dynRevolt;dynRevolt=function(f,k){try{const r=pk2DynRevolt(f,k);if(r)return r;}catch(e){console.warn('Thronstreit',e);}return _d(f,k);};}
try{THRON_EV.opts[2].desc=()=>{const f=S.player,n=pk2F()?Math.min(pk2ThronN(f),Math.max(0,pk2Room())):Math.min(3,Math.max(1,Math.round(provsOf(f).length*0.12)));return`Halb und halb: Er flieht ins Ausland (Kriegsgrund gegen dich), oder ${n>1?`bis zu ${n} ferne Orte erheben sich`:'ein ferner Ort erhebt sich'} für ihn${pk2F()?' als eigenes Reich mit Heer':''}`;};}catch(e){}
// Vorwarnung: alter oder schwacher Herrscher und ein Verwandter mit Anspruch
function pk2ThronRisk(){const me=S.player,D=dynOf(me);if(!D||!pk2F())return null;const x=dynRival(me);if(!x)return null;const R=D.ruler;if(!(R.age>=55||deathRisk(R)>=0.04||D.regent))return null;return x.k;}
function pk2ThronOpen(){const me=S.player,k=pk2ThronRisk();if(!k){toast('Kein Thronstreit in Sicht.');return;}try{RATV.say('rat_kanzler_thronstreit_warnung',{cd:8});}catch(e){}// v198
  const D=dynOf(me),c=pk2Gold(120),reg=fhRegion(),n=Math.min(pk2ThronN(me),pk2Room());
  showModal(`${heroHtml('ev_thronwarnung',S.turn,true)}<p class="eyebrow">Herrscherhaus · Vorwarnung</p><h2>${esc(k.n)} wartet auf seine Stunde</h2><p>${esc(D.ruler.n)} ist ${D.ruler.age} Jahre alt. ${esc(k.n)}${k.rel?' ('+esc(k.rel)+')':''} gilt vielen als der fähigere Mann. Stirbt der Herrscher, ruft er sich vielleicht zum Gegenkönig aus${n>0?` und nimmt bis zu ${n} ferne Orte mit`:''}.</p>
  <div class="list" style="margin-top:12px"><button class="rcard evopt" data-pk2="thr:buy"${S.fac[me].gold>=c?'':' disabled'}><b>Den Anspruch abkaufen</b><small>Er verzichtet und bleibt treu · ${c} Gold</small></button>${reg?`<button class="rcard evopt" data-pk2="thr:gov:${reg}"><b>Ihm ${esc(REG[reg].name)} anvertrauen</b><small>Als Statthalter bleibt er treu, solange er das Amt hat · kostenlos</small></button>`:''}</div>`,[{label:'Später'}]);}
function pk2ThronDo(a,reg){const me=S.player,k=pk2ThronRisk();if(!k)return;const D=dynOf(me);
  if(a==='buy'){const c=pk2Gold(120);if(S.fac[me].gold<c)return;S.fac[me].gold-=c;k.loyal=1;addLog(`${k.n} verzichtet gegen Gold und Land auf seinen Anspruch.`,true,'good');}
  else if(a==='gov'&&reg&&!govOf(me,reg)){dynMakeGov(me,k,reg);k.loyal=1;}closeModal();try{refresh();}catch(e){}}

/* --- Säule 2b: Statthalter nimmt seine Region als eigenes Reich mit --- */
function pk2GovRevolt(f,reg,G,own,cap){if(f!==S.player||!pk2F())return false;const room=pk2Room(),nm=REG[reg].name;
  if(room<1){addLog(`Statthalter ${G.n} sagt sich los, doch niemand folgt ihm. Er flieht mit der Provinzkasse von ${nm}.`,true,'bad');return true;}
  const ok=pk2FreeOk(f),L=own.filter(ok);if(!L.length)return false;const ps=pk2Cluster(f,L[0],Math.min(room,L.length),ok);
  const sl=pk2Realm(f,ps,{name:nm,ruler:G.n,k:'gov',units:clamp(2+ps.length,3,8)});if(!sl)return false;
  S.fac[sl].gold+=Math.round(G.pot||0);pk2Lose(ps.length);addLog(`Statthalter ${G.n} sagt sich los: ${nm} ist jetzt ein eigenes Reich mit Heer (${ps.length} ${ps.length===1?'Ort':'Orte'}).`,true,'bad');pk2Queue({k:'sec',sl});return true;}

/* --- Säule 2c: Umbruchsprüfung beim Epochenwechsel, 5 Runden Vorlauf --- */
function pk2UmbRegs(){const me=S.player,cap=capitalOf(me),cr=cap!=null?PROV_DEF[cap].reg:null,by={};for(const pi of provsOf(me)){const r=PROV_DEF[pi].reg;if(!REG[r]||r===cr||govOf(me,r))continue;(by[r]=by[r]||[]).push(pi);}
  const out=[];for(const r in by){const L=by[r];if(L.length<2)continue;const o=L.reduce((s,pi)=>s+provOrder(pi),0)/L.length;if(o<2)out.push({reg:r,o:Math.round(o*10)/10,n:L.length});}return out.sort((a,b)=>a.o-b.o);}
function pk2UmbNear(){if(ep()>=EPOCHS.length-1||scenNoEpoch())return false;const I=epochInfo();return!!(S.epReady||S.epGo||S.turn>=I.max-5||yearCapHit());}
function pk2UmbRound(){if(!pk2F()||!alive(S.player))return;const R=pk2S();let U=R.umb;
  if(U&&U.due!=null&&!U.done&&S.turn>=U.due){pk2UmbCheck();return;}
  if((!U||U.e!==ep())&&pk2UmbNear()){U=R.umb={e:ep(),t:S.turn};const L=pk2UmbRegs();U.n0=L.length;
    if(L.length){addLog(`⚠ Die Zeitenwende naht: Mit dem neuen Zeitalter geraten ${L.length===1?'eine Provinz':L.length+' Provinzen'} ohne Statthalter ins Wanken (${L.slice(0,4).map(x=>REG[x.reg].name).join(', ')}). Wo die Ordnung dann unter 2 liegt, kann das Land abfallen. Die Prüfung kommt frühestens in 5 Runden.`,true,'bad');try{toast('⚠ Die Zeitenwende naht');}catch(e){}}
    else addLog('Die Zeitenwende naht. Alle Provinzen deines Reichs sind gefestigt: Statthalter oder Ordnung ab 2.',true,'good');}}
function pk2UmbCheck(){const R=pk2S(),U=R.umb;if(!U)return;U.done=true;U.due=null;const me=S.player,k=pk2F(),L=pk2UmbRegs(),gone=[],held=[];if(!k)return;
  for(const x of L){if(gone.length>=2){held.push(x.reg);continue;}const p=clamp(0.2+0.1*(2-x.o),0.2,0.6)*k,room=pk2Room();if(room<2||Math.random()>=p){held.push(x.reg);continue;}
    const ok=pk2FreeOk(me),own=REG[x.reg].provs.filter(pi=>S.prov[pi].owner===me&&ok(pi));if(own.length<1){held.push(x.reg);continue;}
    const ps=pk2Cluster(me,own[0],Math.min(room,own.length),ok),ru=orName(newPerson('m',30+Math.floor(Math.random()*20)),me).n;
    const sl=pk2Realm(me,ps,{name:REG[x.reg].name,ruler:ru,k:'umb',units:clamp(1+ps.length,2,6)});if(!sl){held.push(x.reg);continue;}pk2Lose(ps.length);gone.push(sl);pk2Queue({k:'sec',sl});}
  if(gone.length){addLog(`Die Zeitenwende erschüttert das Reich: ${gone.map(s=>FACTIONS[s].name).join(' und ')} ${gone.length>1?'sagen':'sagt'} sich los.${held.length?` ${held.map(r=>REG[r].name).join(', ')} ${held.length>1?'halten':'hält'} stand.`:''}`,true,'bad');try{chronAdd('lost',`Zeitenwende: ${gone.map(s=>FACTIONS[s].name).join(', ')} fallen ab`);}catch(e){}}
  else if(L.length)addLog(`Die Zeitenwende ist überstanden: ${L.map(x=>REG[x.reg].name).slice(0,4).join(', ')} ${L.length>1?'haben':'hat'} gewankt, aber standgehalten.`,true,'good');}
{const _d=doEpoch;doEpoch=function(){_d.apply(this,arguments);try{const U=S.pk2&&S.pk2.umb;if(U&&!U.done&&U.e===ep()-1&&pk2F()){if(S.turn-U.t>=5)pk2UmbCheck();else U.due=U.t+5;}}catch(e){console.warn('Zeitenwende',e);}};}
function pk2UmbOpen(){const U=S.pk2&&S.pk2.umb,L=pk2UmbRegs(),left=U&&U.due!=null?Math.max(0,U.due-S.turn):U?Math.max(0,U.t+5-S.turn):5;
  showModal(`${heroHtml('ev_zeitenwende',S.turn,true)}<p class="eyebrow">Die Zeitenwende naht</p><h2>${L.length?`${L.length===1?'Eine Provinz wankt':L.length+' Provinzen wanken'}`:'Das Reich steht fest'}</h2><p>Mit dem neuen Zeitalter ordnet sich die Welt neu. Provinzen ohne Statthalter, deren Ordnung unter 2 liegt, können dann abfallen (höchstens zwei). ${left?`Frühestens in ${left} ${left===1?'Runde':'Runden'}.`:'Die Prüfung folgt mit dem Wechsel.'}</p>
  ${L.length?`<div class="list" style="margin-top:10px">${L.map(x=>`<button class="rcard evopt" data-pk2="reg:${x.reg}"><b>${esc(REG[x.reg].name)}</b><small>${x.n} Orte · Ordnung ${fmtNum(x.o)} · Gefahr ${Math.round(clamp(0.2+0.1*(2-x.o),0.2,0.6)*pk2F()*100)} %</small></button>`).join('')}</div><p class="note">Was hilft: einen Statthalter einsetzen oder die Ordnung auf 2 heben (Feste, Truppen in den Städten, Garnisonen).</p>`:''}`,[{label:'Schließen',cls:'primary'}]);}

/* --- E: Grenzmarken und Föderaten --- */
const MARK_N=['Grenzsiedler','Föderaten','Grenzmark','Militärgrenze','Kosakenheer'];
const MARK_FOLK=[['Kelten','Thraker','Sarmaten','Numider','Iberer','Germanen'],null,['Kumanen','Székler','Wenden','Basken','Waräger'],['Kosaken','Grenzer','Uskoken','Walachen','Heiducken'],['Kosaken','Grenzer','Kalmücken','Kroaten','Baschkiren']];
function markFolk(){const e=ep();return rnd1x(MARK_FOLK[e]||MIG_FOLK);}
function marksOf(f){return provsOf(f).filter(pi=>S.prov[pi].mark);}
let MARK_C={s:null,t:-1,n:0};function markN(f){if(MARK_C.s!==S||MARK_C.t!==S.turn)MARK_C={s:S,t:S.turn,n:marksOf(f).length};return MARK_C.n;}
function markMax(f){return Math.min(4,1+Math.floor(provsOf(f).length/20));}
function markCost(){return pk2Gold(60);}
function markPay(){return pk2Gold(5);}
function markCan(pi){const P=S.prov[pi],me=S.player;if(!S||S.mp||S.scen||P.owner!==me||P.mark)return{ok:false};if(pi===capitalOf(me)||isCapProv(pi))return{ok:false};
  if(![...ADJ[pi]].some(n=>{const o=S.prov[n].owner;return o!==me&&o!=='frei'&&isAct(n)&&!isAlly(me,o)&&lordOf(o)!==me;})&&![...ADJ[pi]].some(n=>S.prov[n].owner==='frei'&&isAct(n)))return{ok:false};
  if(marksOf(me).length>=markMax(me))return{ok:false,why:`Höchstens ${markMax(me)} ${markMax(me)===1?'Grenzmark':'Grenzmarken'} (eine weitere je 20 Orte)`};return{ok:true};}
function markRoles(){const e=ep();return e>=2?['cav','cav','spear','missile']:['cav','spear','missile','sword'];}
function markArmy(pi,M){const a=createArmy(S.prov[pi].owner,pi,markRoles(),1);a.levy=1e9;a.fod=pi;a.name=M.n;M.aid=a.id;M.w0=0;return a;}
function markMake(pi,folk,free){const me=S.player,P=S.prov[pi];if(!free){const c=markCost();if(S.fac[me].gold<c)return false;S.fac[me].gold-=c;}
  const M=P.mark={n:folk||markFolk(),t:S.turn,loy:65,pay:0};MARK_C.t=-1;markArmy(pi,M);P.unrest=Math.min(8,(P.unrest||0)+1);
  addLog(`Die ${M.n} siedeln in ${PROV_DEF[pi].name} als ${MARK_N[ep()]}. Ihr Heer steht ohne Sold bereit, der Ort zahlt keine Steuern.`,true,'good');try{chronAdd('hist',`${M.n}: ${MARK_N[ep()]} in ${PROV_DEF[pi].name}`);}catch(e){}return true;}
function markIntegrate(pi){const me=S.player,P=S.prov[pi],M=P.mark;if(!M)return;const c=pk2Gold(80);if(S.fac[me].gold<c)return;S.fac[me].gold-=c;const a=getArmy(M.aid);if(a){a.levy=null;a.fod=null;}delete P.mark;P.unrest=Math.min(8,(P.unrest||0)+2);MARK_C.t=-1;
  addLog(`Die ${M.n} in ${PROV_DEF[pi].name} werden eingegliedert: Der Ort zahlt wieder Steuern, ihr Heer bekommt Sold.`,true,'info');}
function markRound(){const me=S.player;if(!S||S.mp||S.scen||!alive(me))return;const F=S.fac[me],k=pk2F();
  for(let pi=0;pi<S.prov.length;pi++){const P=S.prov[pi],M=P.mark;if(!M)continue;if(P.owner!==me){const a=getArmy(M.aid);if(a&&a.f===me){a.levy=null;a.fod=null;}delete P.mark;continue;}
    let a=getArmy(M.aid);if(a&&(a.f!==me||!a.units.length))a=null;let paid=false;if(M.pay){const c=markPay();if(F.gold>=c){F.gold-=c;paid=true;}}
    let win=0;if(a&&a.gen){const w=(a.gen.dd&&a.gen.dd.w)||0;if(w>(M.w0||0))win=w-(M.w0||0);M.w0=w;}
    const t=60+(paid?18:0)-(M.pay&&!paid?10:0)-(F.gold<0?20:0)-(provOrder(pi)<0?10:0)-(a?0:10);M.loy=Math.round(clamp(M.loy+(t-M.loy)*0.1+win*5,0,100)*10)/10;
    if(!a&&M.loy>=40){if(M.rb==null)M.rb=S.turn+8;else if(S.turn>=M.rb){M.rb=null;markArmy(pi,M);addLog(`Die ${M.n} in ${PROV_DEF[pi].name} haben ein neues Heer aufgestellt.`,true,'good');}}
    if(!k)continue;// Aufstand nur mit Gegenkräften (nicht in Geschichten/Mehrspieler)
    if(M.w!=null){if(M.loy>=30){M.w=null;M.cd=S.turn+10;addLog(`Die ${M.n} in ${PROV_DEF[pi].name} sind besänftigt.`,true,'good');}
      else if(S.turn>=M.w){M.w=null;M.cd=S.turn+12;if(Math.random()<0.5*k)markRevolt(pi);else{M.loy+=5;addLog(`Die ${M.n} in ${PROV_DEF[pi].name} murren weiter, bleiben aber.`,true,'info');}}}
    else if(M.loy<25&&!(M.cd>S.turn)){M.w=S.turn+2;addLog(`⚠ Die ${M.n} in ${PROV_DEF[pi].name} murren: Ohne Jahrgeld und Siege fühlen sie sich verraten. In 2 Runden erheben sie sich vielleicht.`,true,'bad');}}}
function markRevolt(pi){const me=S.player,P=S.prov[pi],M=P.mark,a=getArmy(M.aid),room=pk2Room();delete P.mark;MARK_C.t=-1;
  if(room<1){if(a){a.units=[];removeEmpty();}addLog(`Die ${M.n} verlassen ${PROV_DEF[pi].name} und ziehen davon.`,true,'bad');return;}
  const sl=pk2Realm(me,[pi],{name:M.n,ruler:orName(newPerson('m',35),me).n,k:'fod',units:a&&a.f===me?0:3,img:'ev_wanderzug'});
  if(!sl){if(a){a.units=[];removeEmpty();}return;}if(a&&a.f===me){a.f=sl;a.levy=null;a.fod=null;a.id=S.nextId++;a.goal=null;}pk2Lose(1);
  addLog(`Aufstand der ${M.n}: ${PROV_DEF[pi].name} sagt sich los, ihr Heer kämpft jetzt gegen dich.`,true,'bad');try{chronAdd('lost',`Aufstand der ${M.n} in ${PROV_DEF[pi].name}`);}catch(e){}pk2Queue({k:'sec',sl});try{syncTokens();}catch(e){}}
{const _p=provIncome;provIncome=function(pi){const P=S.prov[pi];if(P&&P.mark&&P.owner===S.player)return 0;return _p(pi);};}
{const _c=adminCap;adminCap=function(f){const v=_c(f);try{if(S&&f===S.player)return v+markN(f);}catch(e){}return v;};}
function markHtml(pi){const P=S.prov[pi],me=S.player;if(!S||P.owner!==me||S.mp||S.scen)return'';const M=P.mark;
  if(M){const a=getArmy(M.aid),c=markPay();return`<div class="pk2card">${heroHtml('ev_grenzmark',pi,true).replace('ephero evhero','pk2img')}<div><span class="eyebrow">${MARK_N[ep()]}</span><b>Die ${esc(M.n)}</b><small>Keine Steuern · ${a&&a.f===me?`Heer ohne Sold (${a.units.length} Einheiten)`:'Heer wird neu aufgestellt'} · zählt nicht zur Verwaltungsgrenze</small>
    <div class="pk2line${M.w!=null?' bad':''}"><span>Treue</span>${govBar(M.loy)}<b class="num">${Math.round(M.loy)}</b><em>${M.w!=null?'Aufstand droht':M.loy<30?'murren':M.loy<50?'abwartend':'treu'}</em></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn" data-pk2="mkpay:${pi}">${M.pay?'Jahrgeld einstellen':`Jahrgeld zahlen · ${c} Gold je Runde`}</button><button class="btn" data-pk2="mkint:${pi}"${S.fac[me].gold>=pk2Gold(80)?'':' disabled'}>Eingliedern · ${pk2Gold(80)} Gold</button></div></div></div>`;}
  if(!markCan(pi).ok)return'';
  return`<div class="pk2card slim"><div><span class="eyebrow">Grenzort</span><small>Hier können ${MARK_N[ep()]} siedeln: Heer ohne Sold, dafür keine Steuern.</small></div><button class="btn" data-pk2="mk:${pi}">Ansehen</button></div>`;}
function markOpen(pi){const ok=markCan(pi);if(!ok.ok){toast(ok.why||'Hier ist keine Grenzmark möglich.');return;}const folk=markFolk(),c=markCost(),me=S.player;
  showModal(`${heroHtml('ev_grenzmark',pi,true)}<p class="eyebrow">${MARK_N[ep()]}</p><h2>Die ${esc(folk)} in ${esc(PROV_DEF[pi].name)}</h2><p>Ein Grenzvolk bietet an, ${esc(PROV_DEF[pi].name)} für dich zu halten. Es lebt nach eigenem Recht und kämpft für dich, solange du es ehrst.</p>
  <p class="note"><b>Bringt:</b> sofort ein Heer aus vier Einheiten ohne Sold, das nach Verlusten neu entsteht. Der Ort zählt nicht zur Verwaltungsgrenze.<br><b>Kostet:</b> ${c} Gold und alle Steuern des Orts. Fällt ihre Treue (Jahrgeld und Siege halten sie), erheben sie sich.</p>`,[{label:'Abbrechen'},{label:`Ansiedeln · ${c} Gold`,cls:'primary',fn:()=>{if(markMake(pi,folk))try{refresh();}catch(e){}}}]);
  if(S.fac[me].gold<c){const b=[...document.querySelectorAll('#dialog .actions .btn')].pop();if(b){b.disabled=true;b.textContent='Zu wenig Gold';}}}
{const _i=integHtml;integHtml=function(pi){let h=_i(pi);try{h+=markHtml(pi);}catch(e){console.warn('Grenzmark',e);}return h;};}
{const _m=migEvents;migEvents=function(f){const L=_m(f);try{if(f===S.player&&!S.scen&&!S.mp)for(const x of L){const pi=x.ctx&&x.ctx.pi;if(pi==null||!markCan(pi).ok)continue;const folk=(x.E.title()||'').replace(/^Die (.+) bitten um Land$/,'$1');
  x.E.opts.splice(1,0,{label:'Als Grenzmark ansiedeln',desc:()=>'Kein Gold: Sie halten die Grenze mit vier Einheiten ohne Sold, der Ort zahlt aber keine Steuern mehr. Ohne Jahrgeld und Siege sinkt ihre Treue',fx:ff=>{markMake(pi,folk,true);return null;}});}}catch(e){console.warn('Grenzmark',e);}return L;};}

/* --- Rundenablauf, Hinweise, Knöpfe --- */
function pk2Round(){const me=S.player;if(!S||S.mp||!alive(me))return;const R=pk2S();
  try{fhRound();}catch(e){console.warn('Feldherren',e);}try{pk2UmbRound();}catch(e){console.warn('Zeitenwende',e);}try{markRound();}catch(e){console.warn('Grenzmark',e);}
  for(const sl in R.R){const X=R.R[sl];if(X.end){if(S.turn-X.end>60)delete R.R[sl];continue;}
    if(X.from===me&&X.re)for(const pi of provsOf(me)){const P=S.prov[pi];if(P.pk2o===sl){P.unrest=Math.min(P.unrest||0,0.5);delete P.pk2o;}}
    if(!alive(sl)){X.end=S.turn;if(X.from===me&&!X.vas){addMod(me,'order',2,6,'Abtrünnige besiegt');addLog(`${FACTIONS[sl].name} ist besiegt. Das Reich ist wieder geeint: Ordnung +2 für 6 Runden.`,true,'good');try{chronAdd('hist',`Sieg über ${FACTIONS[sl].name}`);}catch(e){}}}}}
{const _p=pk1Round;pk1Round=function(){_p();try{pk2Round();}catch(e){console.warn('Paket 2',e);}};}
// Paket 1 kennt die neuen Reiche: Eroberungen zählen zur Verlustgrenze, ein Bürgerkrieg zählt als eine Gegenkraft
{const _f=pk1Force;pk1Force=function(f){return _f(f)||(!!S&&pk2Mine(f)&&atWar(S.player,f));};}
{const _w=pk1WarN;pk1WarN=function(ex){let n=_w(ex);try{const me=S.player;if(!pk2Mine(ex)&&Object.keys((S.pk2&&S.pk2.R)||{}).some(f=>pk2Mine(f)&&atWar(me,f)&&f!==nemF()&&!riseOf(f)))n++;}catch(e){}return n;};}
function pk2Todo(out){const me=S.player;
  for(const a of S.armies){if(!fhOk(a)||!a.gen.hon)continue;const G=a.gen;if(G.loy==null)continue;
    if(G.pw!=null)out.push({k:'pk2fh',ico:'⚔',warn:true,pr:97,n:Math.max(0,G.pw-S.turn),t:`Putsch droht: ${G.n}`,go:()=>fhOpen(a.id)});
    else if(G.hon>=2&&G.loy<40)out.push({k:'pk2fh',ico:'⚔',pr:44,t:`${G.n} wird ehrgeizig`,go:()=>fhOpen(a.id)});}
  for(const reg in govsOf(me)){const G=govsOf(me)[reg];if(G&&G.warn!=null)out.push({k:'pk2gov',ico:'⚖️',warn:true,pr:95,n:Math.max(0,G.warn-S.turn),t:`Abfall droht: ${REG[reg].name}`,go:()=>openRegion(reg)});}
  {const k=pk2ThronRisk();if(k)out.push({k:'pk2thr',ico:'👑',pr:58,t:`Thronstreit droht: ${k.n}`,go:()=>pk2ThronOpen()});}
  {const U=S.pk2&&S.pk2.umb;if(U&&!U.done&&(U.e===ep()||U.due!=null)){const L=pk2UmbRegs();if(L.length)out.push({k:'pk2umb',ico:'⏳',warn:true,pr:88,n:L.length,t:'Die Zeitenwende naht',go:()=>pk2UmbOpen()});}}
  for(const pi of marksOf(me)){const M=S.prov[pi].mark;if(M.w!=null)out.push({k:'pk2mk',ico:'🛡',warn:true,pr:90,t:`Die ${M.n} murren`,go:()=>selProv(pi)});}
  for(const sl in (S.pk2&&S.pk2.R)||{})if(pk2Mine(sl)&&atWar(me,sl))out.push({k:'pk2sec',ico:'⚑',warn:true,pr:72,t:`Abtrünnig: ${FACTIONS[sl].name}`,go:()=>{const p=provsOf(sl)[0];if(p!=null)focusProv(p,12);try{openDiplomacy(sl);}catch(e){}}});
  out.forEach((x,i)=>{if(x.ix==null)x.ix=i;});out.sort((a,b)=>b.pr-a.pr||a.ix-b.ix);}
{const _t=todoItems;todoItems=function(){const out=_t();try{if(S&&!S.over&&pk2F())pk2Todo(out);}catch(e){console.warn('Paket 2 Hinweise',e);}return out;};}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-pk2]');if(!b||!S)return;ev.stopPropagation();ev.preventDefault();if(b.disabled)return;const[k,v,w]=b.dataset.pk2.split(':');try{AUDIO.sfx('click');}catch(e){}
  try{if(k==='fh')fhOpen(v);else if(/^fh[glhe]$/.test(k))fhAct(k,+v);else if(k==='epf')epFocusOpen();else if(k==='mk')markOpen(+v);else if(k==='mkpay'){const M=S.prov[+v].mark;if(M){M.pay=M.pay?0:1;toast(M.pay?`Jahrgeld: ${markPay()} Gold je Runde`:'Kein Jahrgeld mehr');}refresh();}
    else if(k==='mkint'){markIntegrate(+v);refresh();}else if(k==='thr')pk2ThronDo(v,w);else if(k==='reg'){closeModal();openRegion(v);}}catch(e){console.warn('Paket 2 Knopf',e);}},true);

/* --- Schwerpunkt je Epoche: maßvolle Gewichte für innere Krisen (Verlustgrenze unverändert, Leicht halb) --- */
// amb: Ehrgeiz wächst schneller · putsch: Putschchance · dang: Gefahrenschwelle Treue/Ehrgeiz (Punkte) · vm: Stimmung der Völker reagiert stärker · mig: Wanderzüge öfter
// inv: Heerzüge größer · gov: Abfall der Statthalter · govT: Warnschwelle Statthalter (Punkte) · thr: Thronstreit · dul: Anteil Wunsch Glaubensduldung · stand: Intrigen der Stände · vmBad: Abfallschwelle der Völker (Punkte)
const EP_FOCUS=[
  {n:'Bürgerkrieg',img:'hist_rubikon',t:'ehrgeizige Feldherren und Bürgerkrieg',amb:1.5,putsch:1.3,dang:5,
    d:()=>'Siegreiche Feldherren werden schneller ehrgeizig und greifen eher nach der Macht. Geschenke, Landgüter, Triumphzüge und die Nähe zur Hauptstadt halten sie treu.'},
  {n:'Völker in Bewegung',img:'ev_wanderzug',t:'wandernde Völker, unruhige Föderaten und Invasionen',vm:1.3,mig:1.35,inv:1.15,
    d:()=>'Die Völker in deinem Reich reagieren stärker auf Gunst und Kränkung. Wanderzüge bitten öfter um Land, als Föderaten oder Grenzmark. Heerzüge fallen größer ein.'},
  {n:'Krone und Lehen',img:'ev_thron',t:'Thronstreit, untreue Lehnsleute und Gegenkönige',gov:1.35,govT:3,thr:1.4,
    d:()=>'Statthalter fallen eher ab, und nach einem Thronwechsel steht öfter ein Gegenkönig auf. Statthalter aus der Familie und abgekaufte Ansprüche schützen die Krone.'},
  {n:'Glaube und Stände',img:'ev_reform',t:'Glaubensspaltung und aufsässige Stände',dul:0.35,stand:1.4,
    d:()=>'Die Völker bitten öfter um Glaubensduldung, und unzufriedene Stände zetteln eher Intrigen an. Halte Adel, Klerus und Bürger über 25.'},
  {n:'Revolution und Nation',img:'ev_revolt',t:'Völker, die eigene Staaten wollen, und Generäle, die nach der Krone greifen',vmBad:5,amb:1.3,putsch:1.2,dang:3,
    d:()=>`Unzufriedene Völker sagen sich früher los: Abfall droht schon ab ${fmtNum(vmBad())} Zufriedenheit statt ${VM_BAD}. Siegreiche Generäle greifen wieder eher nach der Macht.`}];
function epFoc(){return(S&&EP_FOCUS[ep()])||{};}
function epF(k){const m=pk2F();if(!m)return 1;const v=epFoc()[k];return v==null?1:1+(v-1)*m;}
function epA(k){const m=pk2F();if(!m)return 0;const v=epFoc()[k];return v?Math.round(v*m*100)/100:0;}
function vmBad(){return VM_BAD+epA('vmBad');}
function epFocusHtml(){if(!pk2F())return'';const X=epFoc();if(!X.n)return'';
  return`<div class="epfocus"><div class="epfimg" style="background-image:url('${heroImg(X.img,ep(),true)||'img/ep_'+ep()+'.webp'}')"></div><div><span class="eyebrow">Was diese Zeit prägt · ${esc(X.n)}</span><b>In dieser Zeit drohen vor allem ${esc(X.t)}.</b><p>${esc(X.d())}</p></div></div>`;}
function epFocusOpen(){const X=epFoc();if(!X.n)return;showModal(`${heroHtml(X.img,ep(),true)}<p class="eyebrow">${esc(EPOCHS[ep()].name)} · ${esc(X.n)}</p><h2>Was diese Zeit prägt</h2><p>In dieser Zeit drohen vor allem ${esc(X.t)}.</p><p class="note">${esc(X.d())}${pk2F()<1?' Auf Leicht wirkt alles nur halb so stark.':''}</p>`,[{label:'Verstanden',cls:'primary'}]);}
{const _d=doEpoch;doEpoch=function(){_d.apply(this,arguments);try{if(pk2F()&&alive(S.player)){const X=epFoc();if(X.n)addLog(`Ein neues Zeitalter: In dieser Zeit drohen vor allem ${X.t}. ${X.d()}`,true,'info');}}catch(e){console.warn('Schwerpunkt',e);}};}
{const _t=todoItems;todoItems=function(){const out=_t();try{if(S&&!S.over&&!S.mp&&pk2F()&&S.turn-(S.epochTurn||0)<12&&epFoc().n){out.push({k:'epfoc',ico:'📜',pr:12,t:`Zeit der Gefahr: ${epFoc().n}`,go:()=>epFocusOpen()});}}catch(e){}return out;};}
{const _p=pk2Round;pk2Round=function(){_p();try{lgRound();}catch(e){console.warn('Landgut',e);}};}

