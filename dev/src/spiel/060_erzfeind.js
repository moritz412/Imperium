/* ===================== ERZFEIND ===================== */
const NEM_HIST={rom:['karthago','makedonien','gallier'],karthago:['rom'],makedonien:['rom'],gallier:['rom'],samniten:['rom'],syrakus:['karthago'],massilia:['gallier','karthago'],arverner:['rom'],epirus:['rom','makedonien'],athen:['makedonien'],
  odrysen:['makedonien'],keltiberer:['rom','karthago'],etrusker:['rom'],tarent:['rom'],sparta:['makedonien'],ptolemaeer:['seleukiden'],seleukiden:['ptolemaeer','rom'],pergamon:['seleukiden'],bithynien:['pontus'],pontus:['rom','bithynien'],
  illyrer:['rom','makedonien'],dakier:['rom'],numider:['karthago','rom'],lusitaner:['rom'],belger:['rom'],boier:['rom'],
  westrom:['germanen','westgoten','ostrom'],ostrom:['bulgaren','westrom'],hellenen:['makedonien','rom'],mauren:['westgoten','westrom'],franken:['westgoten','germanen','sachsen'],germanen:['westrom','franken'],briten:['angelsachsen','westrom'],
  westgoten:['franken','westrom'],kirchenstaat:['langobarden'],langobarden:['byzanz','kirchenstaat'],byzanz:['bulgaren','cordoba'],bulgaren:['byzanz'],cordoba:['asturien'],almohaden:['kastilien','asturien'],frankreich:['hrr','england'],hrr:['frankreich','kirchenstaat'],
  sachsen:['hrr','franken'],angelsachsen:['wikinger'],asturien:['cordoba'],kiewer_rus:['bulgaren','byzanz'],wikinger:['angelsachsen'],italien_staaten:['hrr'],rhomaeer:['osmanen'],serbien:['osmanen','rhomaeer'],granada:['kastilien'],marokko:['kastilien'],
  frankreich_nz:['habsburg','england'],habsburg:['osmanen','frankreich_nz'],brandenburg:['schweden','polen'],england:['frankreich_nz','spanien'],kastilien:['granada','frankreich_nz'],moskau_gf:['polen','schweden'],schweden:['polen','moskau_gf'],
  osmanen:['habsburg'],polen:['moskau_gf','osmanen'],italien:['oesterreich'],griechenland:['osmanen'],serbien_f:['osmanen'],frankreich_kaiser:['grossbritannien','oesterreich'],oesterreich:['preussen','frankreich_kaiser'],
  preussen:['oesterreich','frankreich_kaiser'],grossbritannien:['frankreich_kaiser'],spanien:['frankreich_kaiser'],russland:['osmanen','frankreich_kaiser']};
const NEM_GEN={karthago:['Hannibal Barkas','Hasdrubal Barkas','Hamilkar Barkas','Mago Barkas'],rom:['Scipio Africanus','Fabius Maximus','Claudius Marcellus','Aemilius Paullus'],makedonien:['Philipp V.','Perseus','Antigonos Doson'],
  gallier:['Vercingetorix','Brennus','Ambiorix'],arverner:['Vercingetorix','Bituitus'],samniten:['Gaius Pontius'],epirus:['Pyrrhos'],syrakus:['Agathokles','Hieron'],seleukiden:['Antiochos III.'],ptolemaeer:['Ptolemaios IV.'],pontus:['Mithridates VI.'],
  numider:['Massinissa','Jugurtha'],lusitaner:['Viriathus'],keltiberer:['Retogenes'],westrom:['Flavius Aëtius','Stilicho'],ostrom:['Belisar','Narses'],germanen:['Arminius','Marbod'],westgoten:['Alarich','Eurich'],franken:['Chlodwig','Karl Martell'],
  byzanz:['Basileios II.','Nikephoros Phokas'],bulgaren:['Krum','Simeon'],cordoba:['Almansor','Abd ar-Rahman'],asturien:['Ramiro','Ordoño'],frankreich:['Philipp II. August','Ludwig IX.'],hrr:['Friedrich Barbarossa','Otto der Große'],
  england:['Eduard III.','Heinrich V.'],angelsachsen:['Alfred der Große','Æthelstan'],wikinger:['Ragnar','Ivar'],frankreich_nz:['Turenne','Condé'],habsburg:['Prinz Eugen','Wallenstein'],osmanen:['Süleyman','Kara Mustafa'],kastilien:['Gonzalo de Córdoba'],
  granada:['Boabdil'],schweden:['Gustav Adolf','Karl XII.'],moskau_gf:['Iwan IV.'],polen:['Jan Sobieski'],preussen:['Friedrich II.','Blücher'],oesterreich:['Erzherzog Karl','Radetzky'],frankreich_kaiser:['Napoleon','Davout','Ney'],
  grossbritannien:['Wellington','Nelson'],russland:['Kutusow','Suworow'],spanien:['Castaños']};
function nemF(){return S&&S.nem&&S.nem.f&&alive(S.nem.f)?S.nem.f:null;}
function pidOf(f){return S.fac[f]&&S.fac[f].people||SLOT_PEOPLE[f]||f;}
function nearRealm(a,b){for(const pi of provsOf(a))for(const n of ADJ[pi]){if(S.prov[n].owner===b)return true;for(const m of ADJ[n])if(S.prov[m].owner===b)return true;}return false;}
function pickNemesis(){const me=S.player;let pick=null,why='calc';
  for(const pid of(NEM_HIST[pidOf(me)]||[])){const f=rivals(me).find(x=>x!=='horde'&&!isHuman(x)&&pidOf(x)===pid&&provsOf(x).length);if(f){pick=f;why='hist';break;}}
  if(!pick){let bs=0;for(const x of rivals(me)){if(x==='horde'||isHuman(x)||!knows(x)||!provsOf(x).length)continue;const near=sharesBorder(me,x)?1.6:nearRealm(me,x)?1:0;if(!near)continue;
    const sc=facPower(x)*near*(atWar(me,x)?1.5:1)*(1+Math.max(0,-relation(x,me))/60);if(sc>bs){bs=sc;pick=x;}}}
  const old=S.nem&&S.nem.f;
  if(!pick){if(S.nem)S.nem.f=null;return null;}
  if(pick!==old){S.nem={f:pick,why,since:S.turn,y:S.year,ten:0,cd:3,camp:null,st:{bw:0,bl:0,pw:0,pl:0},news:[{k:'intro'}],gi:0};
    if(S.fac[me])(S.fac[me].met||(S.fac[me].met={}))[pick]=true;try{revealFaction(pick);}catch(e){}}
  return pick;}
function ensureNem(){if(!S||S.over)return;if(S.nem&&S.nem.e!=null&&S.nem.e!==ep()){S.nem.e=ep();pickNemesis();return;}if(!S.nem||(!nemF()&&!(S.nem.wait>S.turn)))pickNemesis();if(S.nem&&S.nem.e==null)S.nem.e=ep();}
function nemStat(res){const N=S&&S.nem,f=nemF(),me=S.player;if(!N||!f||!res)return;
  if(res.attF===me&&res.defF===f){if(res.win)N.st.bw++;else N.st.bl++;if(res.captured){N.st.pw++;if(PROV_DEF[res.prov].cap||capitalOf(f)==null)N.news.push({k:'cap',t:res.prov});}}
  else if(res.attF===f&&res.defF===me){if(res.win)N.st.bl++;else N.st.bw++;if(res.captured)N.st.pl++;}}
function campStep(a){const t=a.camp;if(t==null)return false;const o=S.prov[t].owner;if(isHumanP(o)&&pk1Stop(a.f)){a.camp=null;return false;}
  if(o===a.f||!atWar(a.f,o)){a.camp=null;return false;}
  if(a.f==='rom'&&o===S.player&&hnNoLand(t)||hnNoIt(a.f,o,t)){a.camp=null;return false;}// v238: Erzfeind-Heer zieht nicht gegen Karthagos Heimat
  if(ADJ[a.p].has(t)&&!(isSeaLink(a.p,t)&&seaBlocked(a.f,a.p,t))){
    if(isHumanP(o)&&shielded()){a.mp=0;return true;}
    const ratio=armyPower(a)/Math.max(1,provDefense(t,a.f,true));
    if(ratio>=0.85){if(o===S.player&&armiesAt(t).some(x=>x.f===S.player)){PENDING.push({aid:a.id,ti:t});a.mp=0;return true;}battleLog(resolveAttack(a,t));return true;}
    a.mp=0;return true;}
  const own=new Set(provsOf(a.f)),dist=new Map(),q=[];for(const n of ADJ[t])if(own.has(n)){dist.set(n,0);q.push(n);}
  while(q.length){const c=q.shift();for(const n of ADJ[c])if(own.has(n)&&!dist.has(n)){dist.set(n,dist.get(c)+1);q.push(n);}}
  let nb=null,nd=dist.has(a.p)?dist.get(a.p):1e9;for(const n of ADJ[a.p])if(dist.has(n)&&dist.get(n)<nd){nd=dist.get(n);nb=n;}
  if(nb!=null){a.p=nb;a.mp=0;return true;}return false;}
function startCampaign(f){const me=S.player,N=S.nem;let best=null,bs=-1e9,stage=null;
  for(const pi of provsOf(me))for(const n of ADJ[pi]){if(S.prov[n].owner!==f)continue;const sea=isSeaLink(pi,n);if(sea&&seaBlocked(f,n,pi))continue;
    const sc=(sea?-1.5:0)+PROV_DEF[pi].tax/10+(PROV_DEF[pi].cap?3:0)+(S.titles&&S.titles.r[PROV_DEF[pi].reg]===f?2:0)-provDefense(pi,f)/80+Math.random()*1.5;if(sc>bs){bs=sc;best=pi;stage=n;}}
  if(best==null){N.cd=4;return;}
  let a=armiesAt(stage).find(x=>x.f===f&&x.units.length<armyMax(f));if(!a)a=createArmy(f,stage,[],0);
  const want=provDefense(best,f)*1.25+armiesAt(best).filter(x=>x.f===me).reduce((s,x)=>s+armyPower(x)*0.3,0),roles=['spear','sword','missile','cav'].filter(r=>rolesNow().includes(r)),vs=variantsNow(f);let add=0;
  while(a.units.length<armyMax(f)&&add<8&&(armyPower(a)<want||a.units.length<4+Math.min(3,ep()))){let v=vs.length&&Math.random()<0.4?vs[Math.floor(Math.random()*vs.length)]:null;if(seltenVoll(f,v))v=null;a.units.push(newUnit(f,v?VARIANTS[v].role:roles[add%roles.length],v||undefined));add++;}
  const G=genOf(a),names=NEM_GEN[pidOf(f)];if(names){G.n=names[(N.gi||0)%names.length];N.gi=(N.gi||0)+1;}G.lvl=Math.max(G.lvl,2+Math.min(3,Math.floor(S.turn/25)));G.xp=GEN_LV[G.lvl-1];
  a.mp=0;a.camp=best;S.fac[f].gold=Math.max(0,S.fac[f].gold-add*Math.round(15*EPOCH_COST[ep()]));
  N.camp={aid:a.id,t:best,s:stage,g:G.n,age:0,n:a.units.length};N.cd=7+Math.floor(Math.random()*3);
  N.news.push({k:'camp',g:G.n,t:best,s:stage,n:a.units.length,pw:Math.round(armyPower(a)),def:Math.round(provDefense(best,f))});
  if(S.known){S.known[stage]=true;}}
function nemesisRound(){if(!S||S.over)return;ensureNem();const me=S.player,f=nemF();const N=S.nem;if(!f||!N)return;
  if(!alive(f))return;
  if(!atWar(me,f)){if(N.camp){const a=getArmy(N.camp.aid);if(a)a.camp=null;N.camp=null;}
    const d=dip(me,f);N.ten=(N.ten||0)+(sharesBorder(me,f)?2:1);
    const ratio=warPower(f)/Math.max(1,warPower(me));
    if(N.ten>=12&&d.truce<=0&&S.turn>=dif().grace+2&&nemWarOk(f,ratio)&&!isAlly(me,f)&&!pk1Busy(f)){if(wesAn()&&!S.mp&&N.vor==null){N.vor=S.turn;addLog(`⚠ ${FACTIONS[f].name} zieht Heere an der Grenze zusammen. Nächste Runde bricht der Erzfeind den Frieden.`,true,'bad');return;}delete N.vor;declareWar(f,me);N.ten=0;N.cd=2;N.news.push({k:'war',q:pk1F()?riseQuote(f):null});}else if(N.vor!=null){delete N.vor;addLog(`${FACTIONS[f].name} zögert: Die Heere ziehen sich wieder von der Grenze zurück.`,true,'good');}
    return;}delete N.vor;
  N.cd=(N.cd==null?3:N.cd)-1;
  if(N.camp){const a=getArmy(N.camp.aid);
    if(!a||!a.units.length){N.news.push({k:'fail',g:N.camp.g,t:N.camp.t});addMod(me,'order',1,5,'Feldzug abgewehrt');N.camp=null;N.cd=Math.max(N.cd,5);}
    else if(S.prov[N.camp.t].owner===f){N.news.push({k:'won',g:N.camp.g,t:N.camp.t});a.camp=null;N.camp=null;N.cd=Math.max(N.cd,6);}
    else if(++N.camp.age>8){a.camp=null;N.camp=null;}}
  if(!N.camp&&N.cd<=0){if(pk1Cap())N.cd=5;else startCampaign(f);}}
function nemCheckFall(){const N=S&&S.nem;if(!N||!N.f)return;if(!alive(N.f)&&!N.fell){N.fell=true;N.news.push({k:'triumph',f:N.f});S.fac[S.player].gold+=Math.round(200*EPOCH_COST[ep()]);addMod(S.player,'order',2,10,'Triumph');N.wait=S.turn+5;}}
function threatsOf(f){return S.armies.filter(a=>a.f!==f&&a.units.length&&atWar(f,a.f)&&isKnown(a.p)&&(S.prov[a.p].owner===f||[...ADJ[a.p]].some(n=>S.prov[n].owner===f))).sort((a,b)=>armyPower(b)-armyPower(a));}
function rulerPk(f){try{const cu=bildCul(f),e=ep(),d=PROV_DEF[capitalOf(f)]||{lat:20};const k=cu==='chinesisch'?'oa_cn_ruler':cu==='japanisch'?'oa_jp_ruler':cu==='koreanisch'?'oa_kr_ruler':cu==='suedostasiatisch'?'oa_sa_ruler':cu==='steppe'&&e>=2&&e<=3?'oa_mn_ruler':cu==='habescha'?(e<=1?'hb_ruler_ezana':'hb_ruler_bahrnegash'):cu==='indigen'?(d.lat>28?'av_ruler_sachem':d.lat>8?'av_ruler_tikal':'av_ruler_sipan'):null;return k?pkUrl(k+'_x1'):null;}catch(e){return null;}}
function rulerPort(f,p,cls){const e=ep();{let u=null;try{if(p.sex==='m'&&dynOf(f).ruler===p)u=rulerPk(f);}catch(x){}if(u)return`<img class="${cls}" src="${u}" alt="">`;}const k=kopfUrl(f,p.n||p.name,p.face,clamp(p.e==null?e:p.e,0,4));return p.sex==='m'?`<img class="${cls}${k.q?' flip':''}" src="${k.u}" alt="" style="object-fit:cover;object-position:50% 12%">`:`<span class="${cls} ge" style="${cst(f)}"><span class="crest" style="${cst(f)}"></span></span>`;}
function nemNewsHtml(n,f){const nm=esc(FACTIONS[f].name),R=dynOf(f).ruler;
  switch(n.k){
    case'intro':return`<li class="bad"><b>Dein Erzfeind: ${nm}.</b> ${S.nem.why==='hist'?`Eine alte Rivalität: ${nm} und ${esc(FACTIONS[S.player].name)} kämpfen um dieselbe Vorherrschaft.`:S.nem.why==='riser'?`${nm} steigt rasch auf und sieht in dir das größte Hindernis.`:`${nm} ist die stärkste Macht an deinen Grenzen.`} ${esc(R.n)} wird dir keinen Frieden gönnen. Seine Lage findest du unter Reich bei den Mächten.</li>`;
    case'war':return`<li class="bad"><b>${esc(rankName(f))} ${esc(R.n)} erklärt dir den Krieg.</b> ${nm} hat lange gerüstet. Rechne mit Feldzügen gegen deine Grenzorte.${n.q?` <i>${esc(R.n)}: „${esc(n.q)}“</i>`:''}</li>`;
    case'camp':return`<li class="bad"><b>Feldzug: ${esc(n.g)} sammelt ${n.n} Einheiten in ${esc(PROV_DEF[n.s].name)}.</b> Ziel ist vermutlich ${esc(PROV_DEF[n.t].name)} (Stärke ${n.pw} gegen deine Verteidigung ${n.def}). Verstärke den Ort oder greif zuerst an.</li>`;
    case'fail':return`<li class="good"><b>Der Feldzug von ${esc(n.g)} ist gescheitert.</b> Siegesfeiern im Reich: Ordnung +1 für 5 Runden.</li>`;
    case'won':return`<li class="bad"><b>${esc(PROV_DEF[n.t].name)} ist an ${nm} gefallen.</b> ${esc(n.g)} hat sein Ziel erreicht.</li>`;
    case'cap':return`<li class="good"><b>Du hast ${esc(PROV_DEF[n.t].name)} erobert.</b> Ein schwerer Schlag für ${nm}.</li>`;
    case'triumph':return`<li class="good"><b>Triumph! ${esc(FACTIONS[n.f].name)} ist besiegt.</b> Beute und Jubel: Gold und Ordnung +2 für 10 Runden.</li>`;}
  return'';}
function showNemNews(cb){const N=S&&S.nem;const done=()=>showRankNews(cb);if(nachWechsel(2)&&N&&N.news&&N.news.every(n=>n.k==='intro')){done();return;}if(!N||!N.news||!N.news.length){done();return;}
  // Nach einem sauberen Start kommt zuerst die Geschichte, der Erzfeind stellt sich eine Runde später vor
  if(S.wsT!=null&&S.turn-S.wsT<=1&&N.news.every(n=>n.k==='intro')){done();return;}
  const f=N.f,list=N.news.splice(0),camp=list.find(n=>n.k==='camp');if(!f||!FACTIONS[f]){done();return;}
  const R=dynOf(f).ruler;
  showModal(`<div class="nemhead">${rulerPort(f,R,'gport')}<div><span class="eyebrow">Erzfeind</span><h2><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</h2><p class="sub">${esc(mainTitle(f))} · ${esc(R.n)}, ${R.age} Jahre</p></div></div><ul class="nemlog">${list.map(n=>nemNewsHtml(n,f)).join('')}</ul>`,
    [...(camp?[{label:'Zeigen',fn:()=>{focusProv(camp.s,6);UI.sel=camp.s;UI.mode='prov';refresh();done();}}]:[]),{label:'Erzfeind ansehen',fn:()=>openNemesis(done)},{label:'Weiter',cls:'primary',fn:done}]);
  AUDIO.sfx('horn');}
function openNemesis(after){const f=nemF();if(!f){toast('Zurzeit hast du keinen Erzfeind.');after&&after();return;}const me=S.player,N=S.nem,D=dynOf(f),R=D.ruler,h=dynHeir(f),d=dip(me,f);
  const trs=p=>p.tr.length?`<div class="trs">${p.tr.map(t=>`<span class="tr${RUL_TRAITS[t].neg?' neg':''}" title="${RUL_TRAITS[t].d}">${RUL_TRAITS[t].n}</span>`).join('')}</div>`:'';
  const cmp=(l,a,b)=>{const t=Math.max(1,a+b);return`<div class="cmprow"><span>${l}</span><b class="num">${Math.round(a).toLocaleString('de-DE')}</b><span class="cmpbar"><i class="me" style="width:${Math.round(a/t*100)}%"></i><i class="th" style="width:${Math.round(b/t*100)}%"></i></span><b class="num">${Math.round(b).toLocaleString('de-DE')}</b></div>`;};
  const pw=x=>Math.round(S.armies.filter(a=>a.f===x).reduce((s,a)=>s+armyPower(a),0));
  const claims=Object.keys(S.titles?S.titles.r:{}).filter(r=>S.titles.r[r]===f&&REG[r].provs.some(i=>S.prov[i].owner===me)).map(r=>REG[r].name),mine=Object.keys(S.titles?S.titles.r:{}).filter(r=>S.titles.r[r]===me&&REG[r].provs.some(i=>S.prov[i].owner===f)).map(r=>REG[r].name);
  const C=N.camp,ca=C&&getArmy(C.aid);
  const th=threatsOf(me).filter(a=>a.f===f);
  let html=`<div class="nemhead">${rulerPort(f,R,'gport')}<div><span class="eyebrow">Erzfeind seit ${fmtYear(N.y!=null?N.y:S.year)}</span><h2><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</h2><p class="sub">${esc(mainTitle(f))} · ${esc(hausN(D.house))}</p></div></div>
  <p class="note">${N.why==='hist'?'Eine alte Rivalität: Nur eines der beiden Reiche kann die Vorherrschaft gewinnen.':N.why==='riser'?'Ein Aufsteiger dieser Epoche. Es wächst schnell und sieht in dir das größte Hindernis.':'Das stärkste Reich an deinen Grenzen. Es sieht in dir das größte Hindernis.'}${FACTIONS[f].desc?' '+esc(FACTIONS[f].desc):''}</p>
  <div class="gencard">${rulerPort(f,R,'gport')}<div><span class="eyebrow">${R.sex==='m'?'Herrscher':'Herrscherin'}</span><b>${esc(R.n)}, ${R.age} Jahre</b>${trs(R)}<small>Erbe: ${h?`${esc(h.n)} (${h.age})`:'keiner – ein Thronstreit könnte das Reich schwächen'}</small></div></div>
  <h3>Kräftevergleich <small class="muted">du · ${esc(FACTIONS[f].name)}</small></h3>
  ${cmp('Orte',provsOf(me).length,provsOf(f).length)}${cmp('Heere',armyCount(me),armyCount(f))}${cmp('Heeresstärke',pw(me),pw(f))}${cmp('Einkommen',Math.max(0,income(me).net),Math.max(0,income(f).net))}
  <h3>Lage</h3>`;
  if(d.st==='war'){html+=`<p class="note"><b style="color:var(--danger)">Krieg</b> seit ${d.warT} Runden. Schlachten: ${N.st.bw} gewonnen, ${N.st.bl} verloren · Orte: ${N.st.pw} erobert, ${N.st.pl} verloren.</p>`;
    html+=C&&ca?`<div class="campcard"><b>⚑ Feldzug von ${esc(C.g)}</b><small>${ca.units.length} ${ca.units.length===1?'Einheit':'Einheiten'} in ${esc(PROV_DEF[ca.p].name)} · Ziel ${esc(PROV_DEF[C.t].name)} · Stärke ${Math.round(armyPower(ca))} gegen Verteidigung ${Math.round(provDefense(C.t,f))}</small><button class="btn" data-nemgo="${ca.p}">Zeigen</button></div>`:`<p class="note">Kein Feldzug bekannt. ${N.cd>0?`Späher erwarten den nächsten in etwa ${N.cd} Runden.`:'Ein neuer Feldzug steht bevor.'}</p>`;
    if(th.length)html+=`<p class="note">${th.length} feindliche ${th.length===1?'Heer steht':'Heere stehen'} an deinen Grenzen.</p>`;}
  else{const t=Math.min(12,N.ten||0);html+=`<p class="note">Frieden${d.truce>0?` (Waffenstillstand noch ${d.truce} Runden)`:''}. Die Spannung wächst jede Runde, an einer gemeinsamen Grenze doppelt so schnell.</p><div class="tension"><span>Kriegsgefahr</span><span class="pbar"><i style="width:${Math.round(t/12*100)}%"></i></span></div>`;}
  if(claims.length||mine.length)html+=`<h3>Ansprüche</h3><p class="note">${claims.length?`${esc(FACTIONS[f].name)} beansprucht ${claims.map(esc).join(', ')}. `:''}${mine.length?`Du beanspruchst ${mine.map(esc).join(', ')}.`:''}</p>`;
  html+=`<p class="note">Besiegst du ${esc(FACTIONS[f].name)}, feierst du einen Triumph: Gold und Ordnung +2 für 10 Runden. Danach tritt ein neuer Rivale auf.</p>`;
  showModal(html,[{label:'Diplomatie',fn:()=>openDiplomacy(f)},{label:'Hauptstadt zeigen',fn:()=>{const c=capitalOf(f);if(c!=null){focusProv(c,8);}after&&after();}},{label:'Schließen',cls:'primary',fn:()=>after&&after()}]);
  $('#dialog').classList.add('wide');
  document.querySelectorAll('[data-nemgo]').forEach(b=>b.onclick=()=>{closeModal();focusProv(+b.dataset.nemgo,6);after&&after();});}
function openThreats(){const me=S.player,L=threatsOf(me),nf=nemF();
  if(!L.length){toast('Keine feindlichen Heere an deinen Grenzen.');return;}
  showModal(`<h2>Bedrohungen</h2><p class="sub">Feindliche Heere in oder an deinen Orten</p><div class="list">${L.map(a=>{const tgt=[...ADJ[a.p]].filter(n=>S.prov[n].owner===me);return`<button class="arow" data-thr="${a.id}"><span class="crest" style="${cst(a.f)}"></span><span class="nm"><b>${esc(a.name)}${a.f===nf?' <em class="nemtag">Erzfeind</em>':''}${a.camp!=null?' <em class="nemtag">⚑ Feldzug</em>':''}</b><small>${esc(FACTIONS[a.f].name)} · ${esc(genOf(a).n)} · ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · in ${esc(PROV_DEF[a.p].name)}${tgt.length&&S.prov[a.p].owner!==me?' · bedroht '+tgt.slice(0,2).map(n=>esc(PROV_DEF[n].name)).join(', '):''}</small></span><span class="pw num">${Math.round(armyPower(a))}</span></button>`;}).join('')}</div>`,[{label:'Schließen',cls:'primary'}]);
  document.querySelectorAll('[data-thr]').forEach(b=>b.onclick=()=>{const a=getArmy(+b.dataset.thr);closeModal();if(a){focusProv(a.p,6);UI.army=a.id;UI.sel=null;UI.mode='army';refresh();}});}
function renderNemTop(){const b=$('#nemBtn'),t=$('#thrBtn');if(!b||!S)return;const f=nemF();
  if(f){b.hidden=false;b.querySelector('.crest').setAttribute('style',cst(f));b.classList.toggle('war',atWar(S.player,f));b.title=`Erzfeind: ${FACTIONS[f].name}`;}else b.hidden=true;
  const n=threatsOf(S.player).length;t.hidden=!n;t.querySelector('b').textContent=n;}

/* ===================== REICHSNAMEN AUF DER KARTE ===================== */
const RLAB=[];let rlabSig='';
function realmComps(f){const set=new Set(provsOf(f).filter(i=>isAct(i)&&isKnown(i))),seen=new Set(),out=[];
  for(const s of set){if(seen.has(s))continue;const c=[],q=[s];seen.add(s);while(q.length){const i=q.pop();c.push(i);for(const n of ADJ[i])if(set.has(n)&&!seen.has(n)&&!isSeaLink(i,n)){seen.add(n);q.push(n);}}out.push(c);}return out;}
function labelGeom(ps){let x=0,z=0;for(const i of ps){x+=CAP[i].x;z+=CAP[i].z;}x/=ps.length;z/=ps.length;let a=0,b=0,c=0;for(const i of ps){const dx=CAP[i].x-x,dz=CAP[i].z-z;a+=dx*dx;b+=dz*dz;c+=dx*dz;}
  const an=0.5*Math.atan2(2*c,a-b),ux=Math.cos(an),uz=Math.sin(an);let mn=0,mx=0;for(const i of ps){const t=(CAP[i].x-x)*ux+(CAP[i].z-z)*uz;mn=Math.min(mn,t);mx=Math.max(mx,t);}
  const mid=(mn+mx)/2;let cx=x+ux*mid,cz=z+uz*mid,bi=ps[0],bd=1e9;for(const i of ps){const d=(CAP[i].x-cx)**2+(CAP[i].z-cz)**2;if(d<bd){bd=d;bi=i;}}
  if(!isLandTex(cx,cz)){cx=cx*0.35+CAP[bi].x*0.65;cz=cz*0.35+CAP[bi].z*0.65;}return{x:cx,z:cz,ux,uz,L:Math.max(1.3,mx-mn+1.3)};}
function syncRealmLabels(){if(!S||typeof labelsEl==='undefined')return;ortBosporus();try{syncHolyMarks();}catch(e){console.warn('Heilige Stätten',e);}try{syncHanMarks();}catch(e){console.warn('Handelsmarken',e);}const parts=[],nf=nemF();
  if(MAPMODE==='reg'){for(const K of KLIST){const ps=K.r.flatMap(r=>REG[r].provs).filter(i=>isAct(i)&&isKnown(i));if(ps.length>=3&&K.r.length>1){const h=S.titles&&S.titles.k[K.id];parts.push({kind:'k',ps,text:kName(K),f:h||null});}}
    for(const R of REGION_LIST){const ps=R.provs.filter(i=>isAct(i)&&isKnown(i));if(ps.length)parts.push({kind:'r',ps,text:R.name,f:S.titles&&S.titles.r[R.id]||null});}}
  else for(const f of PLAYABLE){if(f==='horde'||!alive(f)||!knows(f))continue;const cs=realmComps(f).sort((a,b)=>b.length-a.length);cs.forEach((c,k)=>{if(c.length<(k===0?1:3))return;parts.push({kind:'f',ps:c,text:FACTIONS[f].name,f,nem:f===nf,me:f===S.player,sub:MAPMODE==='dip'&&f!==S.player&&typeof attOf==='function'?(atWar(S.player,f)?'Krieg':isAlly(S.player,f)?'Bündnis':attOf(f).n)+(dip(S.player,f).trade?' · Handel':''):null});});}
  if(MAPMODE!=='reg')try{provNamen(parts);}catch(e){console.warn('Provinznamen',e);}
  const sig=MAPMODE+'|'+parts.map(p=>p.kind+p.text+(p.f||'')+p.ps.length+':'+p.ps[0]+(p.nem?'!':'')+(p.sub||'')).join('|');if(sig===rlabSig)return;rlabSig=sig;
  RLAB.forEach(l=>l.el.remove());RLAB.length=0;
  for(const p of parts){const g=labelGeom(p.ps),el=document.createElement('div');el.className='rlabel '+p.kind+(p.nem?' nem':'')+(p.me?' me':'');
    el.innerHTML=(p.nem?'<i>⚔</i>':'')+esc(p.text)+(p.sub?`<small>${esc(p.sub)}</small>`:'');if(p.f&&FACTIONS[p.f])el.style.setProperty('--c',FACTIONS[p.f].color);labelsEl.prepend(el);
    RLAB.push({...g,el,kind:p.kind,th:PCENTER[p.ps[0]].th,n:p.text.length+(p.nem?2:0)});}}
const RLV1=new THREE.Vector3(),RLV2=new THREE.Vector3();
function placeRealmLabels(){try{placeHolyMarks();placeHanMarks();}catch(e){}if(!RLAB.length)return;const NP=[],FEST=[],d=CAM.d,fade=clamp((d-4.2)/3.5,0,1),W=innerWidth,H=innerHeight;
  for(const l of RLAB){let vis=l.th===CAM.th&&(l.kind==='p'?d>=KARTE_FERN:l.kind==='r'?d>2.5&&d<18:fade>0.02);
    if(vis){const ax=l.ux*l.L*0.5,az=l.uz*l.L*0.5;RLV1.set(l.x-ax,0.25,l.z-az).project(camera);RLV2.set(l.x+ax,0.25,l.z+az).project(camera);
      if(RLV1.z>1||RLV2.z>1)vis=false;else{
        const x1=(RLV1.x+1)/2*W,y1=(1-RLV1.y)/2*H,x2=(RLV2.x+1)/2*W,y2=(1-RLV2.y)/2*H,len=Math.hypot(x2-x1,y2-y1);
        let an=Math.atan2(y2-y1,x2-x1);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;an=clamp(an,-0.38,0.38);
        const mn=l.kind==='r'?10:l.kind==='p'?9.5:12,mxs=l.kind==='f'?44:l.kind==='k'?46:l.kind==='p'?17:24,fs0=len/(l.n*0.98),fs=clamp(fs0,mn,mxs),cx=(x1+x2)/2,cy=(y1+y2)/2;
        if(fs0<mn*0.55||cx<-300||cx>W+300||cy<-120||cy>H+120)vis=false;
        else{l.el.style.fontSize=fs.toFixed(1)+'px';l.el.style.opacity=(l.kind==='r'||l.kind==='p'?0.9:l.kind==='k'?0.9:0.82*fade).toFixed(2);l.el.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) translate(-50%,-50%) rotate(${an.toFixed(3)}rad)`;
          const q={l,cx,cy,an,fs,w:l.n*fs*(l.kind==='p'?.56:.95)};if(l.kind==='p')NP.push(q);else if(fade>.3)FEST.push(rlPunkte(q,0));}}}
    l.el.style.visibility=vis?'visible':'hidden';}
  if(NP.length)rlFrei(NP,FEST);}
function nemCardHtml(){const f=nemF();if(!f)return'';const d=dip(S.player,f),C=S.nem.camp;
  return`<div class="nemcard"><span class="crest" style="${cst(f)}"></span><div><span class="eyebrow">Erzfeind</span><b>${esc(FACTIONS[f].name)}</b><small>${esc(mainTitle(f))} · ${d.st==='war'?`<span style="color:var(--danger)">Krieg</span>${C?` · Feldzug von ${esc(C.g)} gegen ${esc(PROV_DEF[C.t].name)}`:''}`:`Frieden · Kriegsgefahr ${Math.round(Math.min(12,S.nem.ten||0)/12*100)} %`}</small></div><button class="btn" data-nemopen>Ansehen</button></div>`;}

