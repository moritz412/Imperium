/* ===================== DYNASTIE: STAMMBAUM, FAMILIE IM DIENST, KINDERHEIRAT, THRONSTREIT ===================== */
const DYN_GT={kriegerisch:'tapfer',weise:'taktiker',verwalter:'sparsam',gerecht:'beliebt',bauherr:'belagerer',volksnah:'beliebt',kaufmann:'sparsam'};
const DYN_GV={verwalter:'tuechtig',bauherr:'bauherr',gerecht:'streng',weise:'fromm',volksnah:'fromm',kaufmann:'tuechtig'};
function dynPos(p){const t=(p&&p.tr)||[];return t.filter(x=>RUL_TRAITS[x]&&!RUL_TRAITS[x].neg).length-t.filter(x=>RUL_TRAITS[x]&&RUL_TRAITS[x].neg).length;}
function dynFind(f,id){const D=dynOf(f);return D.kids.find(k=>k.id===id)||(D.kin||[]).find(k=>k.id===id)||null;}
function dynRegs(f){const s=new Set();for(const pi of provsOf(f))s.add(PROV_DEF[pi].reg);return[...s].filter(r=>REG[r]);}
function dynJobTxt(f,p){const j=p&&p.job;if(!j)return'';if(j.k==='gen'){const a=getArmy(j.aid);return a&&a.gen&&a.gen.fam===p.id?'Feldherr · '+a.name:'';}
  if(j.k==='gov'){const G=govOf(f,j.reg);return G&&G.fam===p.id?'Statthalter · '+REG[j.reg].name:'';}return'';}
function dynFreeJob(f,p){const j=p&&p.job;if(!j)return;if(j.k==='gov'){const GS=govsOf(f);if(GS[j.reg]&&GS[j.reg].fam===p.id)delete GS[j.reg];}if(j.k==='gen'){const a=getArmy(j.aid);if(a&&a.gen&&a.gen.fam===p.id)a.gen.fam=null;}delete p.job;}
// Familienmitglied führt ein Heer: ersetzt den bisherigen Feldherrn, bringt eine Eigenschaft aus seiner Erziehung mit
function dynGenArmies(f){return S.armies.filter(a=>a.f===f&&a.units.length&&a.levy==null&&!(a.gen&&a.gen.leg));}
function dynMakeGen(f,p,aid){const a=getArmy(aid);if(!a||a.f!==f||!p||p.age<16)return false;dynFreeJob(f,p);for(const q of[...dynOf(f).kids,...(dynOf(f).kin||[])])if(q!==p&&q.job&&q.job.k==='gen'&&q.job.aid===aid)delete q.job;
  const t=(p.tr||[]).find(x=>DYN_GT[x]);a.gen={n:p.n,lvl:2,xp:GEN_LV[1]||0,tr:[DYN_GT[t]||'beliebt'],e:ep(),face:p.face||0,fam:p.id};p.job={k:'gen',aid};
  if(f===S.player)addLog(`${p.n} aus dem ${hausN(dynOf(f).house)} übernimmt den Befehl über ${a.name}.`,true,'good');return true;}
function dynMakeGov(f,p,reg){if(!p||p.age<16||!REG[reg])return false;dynFreeJob(f,p);const GS=govsOf(f);for(const q of[...dynOf(f).kids,...(dynOf(f).kin||[])])if(q!==p&&q.job&&q.job.k==='gov'&&q.job.reg===reg)delete q.job;
  const t=(p.tr||[]).find(x=>DYN_GV[x]);GS[reg]={n:p.n,s:dynPos(p)>=2?3:2,t:DYN_GV[t]||'streng',face:p.face||0,dir:'grow',auto:true,since:S.turn,fam:p.id};p.job={k:'gov',reg};
  if(f===S.player)addLog(`${p.n} aus dem ${hausN(dynOf(f).house)} wird Statthalter von ${REG[reg].name}.`,true,'good');return true;}
// Kinder verheiraten: mit einem anderen Reich (Beziehung, Verschwägerung für Erbansprüche) oder im eigenen Adel
function kidWedOk(f,k,g){if(!k||k.age<16||k.sp||k.bet||k.spOf!=null)return{ok:false,why:'Nicht möglich'};if(g==null)return{ok:true};const d=dip(f,g);if((d.wed||-99)+12>S.turn)return{ok:false,why:'Erst kürzlich verschwägert'};if(relation(g,f)<0)return{ok:false,why:'Lehnt ab (Beziehung zu schlecht)'};if(S.fac[f].gold<marryCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function kidWed(f,k,g){if(!kidWedOk(f,k,g).ok)return false;const sp=newPerson(k.sex==='m'?'f':'m',Math.max(16,k.age-2+Math.floor(Math.random()*4)));orName(sp,g==null?f:g);if(g==null)einheirat(sp,f);
  if(g==null){k.sp={n:sp.n,from:null};addMod(f,'order',1,4,'Hochzeit im Herrscherhaus');if(f===S.player)addLog(`${k.n} heiratet ${sp.n} aus dem eigenen Adel. Ordnung +1 für 4 Runden.`,true,'good');return true;}
  S.fac[f].gold-=marryCost();k.sp={n:sp.n,from:g};const d=dip(f,g);relAdd(f,g,WED_REL,'Heirat');d.wed=S.turn;
  if(f===S.player){addLog(`${k.n} heiratet ${sp.n} aus dem ${hausN(dynOf(g).house)} (${FACTIONS[g].name}). Beziehung +${WED_REL}, die Häuser sind verschwägert.`,true,'good');try{chronAdd('hist',`Hochzeit: ${k.n} und ${sp.n} aus ${FACTIONS[g].name}`);}catch(e){}}return true;}
// Thronstreit: Ein fähiger Verwandter erhebt nach einem Thronwechsel Anspruch
function dynRival(f){const D=dynOf(f),R=D.ruler,weak=!!D.regent||dynPos(R)<=0;const L=(D.kin||[]).filter(k=>k.sex==='m'&&k.age>=18&&k.age<=62&&!k.loyal&&dynPos(k)>=1&&dynPos(k)>dynPos(R)).sort((a,b)=>dynPos(b)-dynPos(a));
  if(!L.length)return null;const k=L[0];let p=weak?0.35:0.1;if(k.job)p*=0.5;return{k,p};}
function dynRevolt(f,k){const D=dynOf(f),cap=capitalOf(f),c=cap!=null?PROV_DEF[cap]:null,own=provsOf(f);D.kin=(D.kin||[]).filter(x=>x!==k);if(k.job)dynFreeJob(f,k);
  if(own.length<5||!c){addMod(f,'order',-3,6,'Thronstreit');if(f===S.player)addLog(`${k.n} sammelt Anhänger gegen ${D.ruler.n}. Das Reich ist zu klein für eine Spaltung, doch der Adel ist zerstritten: Ordnung −3 für 6 Runden.`,true,'bad');return[];}
  const L=own.filter(pi=>pi!==cap&&!isCapProv(pi)&&!armiesAt(pi).some(a=>a.f===f)).map(pi=>[pi,(PROV_DEF[pi].lon-c.lon)**2+(PROV_DEF[pi].lat-c.lat)**2]).sort((a,b)=>b[1]-a[1]);
  const n=Math.min(3,Math.max(1,Math.round(own.length*0.12))),ps=L.slice(0,n).map(x=>x[0]);
  for(const pi of ps){const P=S.prov[pi];P[OWN()]='frei';P.gar=Math.max(P.gar||0,Math.ceil(garMax(pi)*0.8));P.unrest=0;P.rebel=0;P.build=null;P.flip=S.turn;P.flipFrom=f;P.pret=k.n;}
  addMod(f,'order',-2,8,'Thronstreit');D.pret={n:k.n,ps,t:S.turn};
  if(f===S.player){addLog(`Thronstreit: ${k.n} lässt sich zum Gegenkönig ausrufen. ${ps.map(pi=>PROV_DEF[pi].name).join(', ')} ${ps.length>1?'fallen':'fällt'} von dir ab. Erobere ${ps.length>1?'sie':'sie'} zurück, um den Streit zu beenden.`,true,'bad');try{chronAdd('lost',`Thronstreit: ${k.n} ruft sich zum Gegenkönig aus`);}catch(e){}}
  else if(knows(f))addLog(`In ${FACTIONS[f].name} ruft sich ${k.n} zum Gegenkönig aus. ${ps.length} Ort${ps.length>1?'en':''} sagen sich los.`,false);return ps;}
function dynExile(f,k){const D=dynOf(f);D.kin=(D.kin||[]).filter(x=>x!==k);if(k.job)dynFreeJob(f,k);const g=rivals(f).filter(x=>x!=='horde'&&alive(x)&&S.fac[x]&&!isAlly(f,x)).sort((a,b)=>relation(a,f)-relation(b,f))[0];
  if(!g){if(f===S.player)addLog(`${k.n} verlässt den Hof und verschwindet ins Exil.`,true,'info');return null;}
  const X=S.fac[g];X.claims=X.claims||{};X.claims[f]=S.turn+30;relAdd(g,f,-(15),'Thronanspruch');
  if(f===S.player)addLog(`${k.n} flieht an den Hof von ${FACTIONS[g].name}. Dort gilt er als rechtmäßiger Erbe: ${FACTIONS[g].name} hat 30 Runden lang einen Kriegsgrund gegen dich, Beziehung −15.`,true,'bad');return g;}
const THRON_EV={id:'thronstreit',img:'ev_erbstreit',eb:'Herrscherhaus',title:c=>`${c.n} greift nach der Krone`,
  text:c=>`${c.old?c.old+' ist gestorben. ':''}${c.r} hat den Thron bestiegen, doch ${c.rel?c.rel+' ':''}${c.n} hält sich für den besseren Herrscher. Ein Teil des Adels steht hinter ihm, und in fernen Orten sammeln sich seine Anhänger.`,
  opts:[{label:'Den Anspruch abkaufen',cost:()=>Math.round(150*G()),desc:()=>'Er verzichtet gegen Land und Gold und bleibt treu. Ordnung −1 für 4 Runden',fx:(f,c)=>{const k=dynFind(f,c.id);if(k)k.loyal=1;addMod(f,'order',-1,4,'Abfindung des Thronanwärters');}},
    {label:'Ihm ein hohes Amt geben',desc:()=>'Er wird Statthalter einer großen Provinz und bleibt treu, solange er sie verwaltet',fx:(f,c)=>{const k=dynFind(f,c.id);if(!k)return;const R=dynRegs(f).filter(r=>{const G=govOf(f,r);return!(G&&G.fam);}).sort((a,b)=>provsOf(f).filter(pi=>PROV_DEF[pi].reg===b).length-provsOf(f).filter(pi=>PROV_DEF[pi].reg===a).length);if(R.length){dynMakeGov(f,k,R[0]);k.loyal=1;}else{k.loyal=1;addMod(f,'order',-1,4,'Thronanwärter');}}},
    {label:'Hart bleiben',desc:()=>'Halb und halb: Er flieht ins Ausland (Kriegsgrund gegen dich) oder ferne Orte erheben sich für ihn',fx:(f,c)=>{const k=dynFind(f,c.id);if(!k)return;if(Math.random()<0.5)dynExile(f,k);else dynRevolt(f,k);}}]};
function dynAfter(f,old,since0,house0,why){const F=S.fac[f];if(!F||!F.dyn)return;const D=F.dyn,R=D.ruler;if(!old||R===old)return;
  D.past=D.past||[];D.past.push({n:old.n,sex:old.sex,age:old.age,r:Math.max(0,S.turn-(since0||0)),y:S.year,h:house0||D.house,tr:(old.tr||[]).slice(0,2)});if(D.past.length>8)D.past.shift();
  if(R.job)dynFreeJob(f,R);if(!F.alive||S.scen||f==='horde'||S.turn<8)return;
  const x=dynRival(f);if(!x||Math.random()>=x.p)return;const k=x.k;
  if(f===S.player){S.dynQ={id:k.id,n:k.n,rel:k.rel||'',r:R.n};return;}if(isHumanP(f))return;
  // KI: zahlt, wenn sie kann, sonst Exil oder Spaltung
  if(F.gold>=Math.round(150*G())*1.5&&Math.random()<0.6){F.gold-=Math.round(150*G());k.loyal=1;return;}
  if(provsOf(f).length>=6&&Math.random()<0.5)dynRevolt(f,k);else dynExile(f,k);}
function dynRound2(f){const F=S.fac[f];if(!F||!F.dyn)return;const D=F.dyn,me=f===S.player;
  for(const p of[...D.kids,...(D.kin||[])]){if(!p.job)continue;if(!dynJobTxt(f,p)){const was=p.job.k;delete p.job;if(me)addLog(`${p.n} hat ${was==='gen'?'kein Heer mehr zu führen':'sein Amt als Statthalter verloren'} und kehrt an den Hof zurück.`,true,'info');if(p.loyal&&was==='gov')p.loyal=0;}}
  if(D.pret){const P=D.pret;if(P.ps.every(pi=>S.prov[pi].owner===f)){addMod(f,'order',2,6,'Thronstreit beendet');for(const pi of P.ps)S.prov[pi].pret=null;if(me){addLog(`Der Thronstreit ist vorbei: Die Anhänger von ${P.n} sind besiegt. Ordnung +2 für 6 Runden.`,true,'good');try{chronAdd('hist',`Sieg über den Gegenkönig ${P.n}`);}catch(e){}}D.pret=null;}
    else if(S.turn-P.t>40){for(const pi of P.ps)if(S.prov[pi])S.prov[pi].pret=null;if(me)addLog(`Die Anhänger von ${P.n} gehen eigene Wege. Der Thronstreit ist verjährt.`,true,'info');D.pret=null;}}
  // KI verheiratet erwachsene Kinder vorsichtig mit wohlgesinnten Nachbarn
  if(!isHumanP(f)&&Math.random()<0.03){const k=D.kids.find(x=>x.age>=16&&!x.sp);if(k){const g=rnd1x(marryTargets(f).filter(x=>!isHumanP(x)&&relation(x,f)>=20&&(dip(f,x).wed||-99)+12<=S.turn));if(g&&F.gold>=marryCost()*2)kidWed(f,k,g);}}}
// Einhängen: Thronwechsel, Rundenablauf, Ereignisse, Hofdialog
{const _s=succeed;succeed=function(f,why){const D0=S.fac[f]&&S.fac[f].dyn,old=D0?D0.ruler:null,since0=D0?D0.since:0,house0=D0?D0.house:null;_s(f,why);try{dynAfter(f,old,since0,house0,why);}catch(e){console.warn('Thronfolge',e);}};}
{const _r=dynRound;dynRound=function(f){_r(f);try{dynRound2(f);}catch(e){console.warn('Dynastie 2',e);}};}
{const _e=runEvents;runEvents=function(done){_e(()=>{if(S.dynQ&&!evFrei())return done();const c=S.dynQ;S.dynQ=null;if(c&&alive(S.player)&&dynFind(S.player,c.id))showEvent(THRON_EV,c,done);else done();});};}
{const _f=famHtml;famHtml=function(f){let t='';try{t=dynTreeHtml(f);}catch(e){console.warn('Stammbaum',e);}return t+_f(f);};}
{const _o=openHof;openHof=function(tab){_o(tab);try{if(HOF_TAB==='fam')dynBind(S.player);}catch(e){console.warn('Stammbaum',e);}};}
// Stammbaum: Ahnenreihe, Herrscherpaar, Kinder mit Ehen und Ämtern, Seitenlinie
function dynTreeHtml(f){const D=dynOf(f),R=D.ruler,h=dynHeir(f);
  const tr=p=>(p.tr||[]).length?`<span class="dtt">${p.tr.map(t=>RUL_TRAITS[t]?`<i class="${RUL_TRAITS[t].neg?'neg':''}">${RUL_TRAITS[t].n}</i>`:'').join('')}</span>`:'';
  const sx=p=>p.sex==='m'?'♂':'♀';
  const card=(p,role)=>{const job=dynJobTxt(f,p),sp=p.sp?`<small class="dtsp">⚭ ${esc(p.sp.n||'')}${p.sp.from&&FACTIONS[p.sp.from]?' · '+esc(FACTIONS[p.sp.from].name):p.sp.n?' · eigener Adel':''}</small>`:'';
    const acts=p.age>=16?`<span class="dtacts">${p.sex==='m'?`<button class="btn" data-dynjob="gen" data-p="${p.id}">Feldherr</button>`:''}<button class="btn" data-dynjob="gov" data-p="${p.id}">Als Statthalter einsetzen</button>${role==='kid'&&!p.sp?`<button class="btn" data-dynwed="${p.id}">Verheiraten</button>`:''}</span>`:'';
    return`<div class="dtp${h&&h.id===p.id?' heir':''}"><b>${h&&h.id===p.id?'👑 ':''}${esc(p.n)} <small>${sx(p)} ${p.age}</small></b>${p.rel&&role==='kin'?`<small>${esc(p.rel)}</small>`:''}${tr(p)}${sp}${job?`<small class="dtjob">${esc(job)}</small>`:''}${p.loyal?'<small class="okc">treu ergeben</small>':''}${acts}</div>`;};
  let s=`<h3>Stammbaum · ${esc(hausN(D.house))}</h3><div class="dyntree">`;
  if(D.past&&D.past.length)s+=`<div class="dtanc">${D.past.slice(-6).map(a=>`<span class="dtc"><b>${esc(a.n)}</b><small>${a.r} Runden${a.h&&a.h!==D.house?' · '+esc(a.h):''}</small></span>`).join('<span class="dtar">›</span>')}<span class="dtar">›</span></div>`;
  s+=`<div class="dtcore"><div class="dtp ruler"><b>${esc(R.n)} <small>${sx(R)} ${R.age}</small></b><small>${R.sex==='m'?'Herrscher':'Herrscherin'}${D.regent?' · Regentschaft':''}</small>${tr(R)}</div><span class="dtx">⚭</span><div class="dtp${R.sp?'':' empty'}">${R.sp?`<b>${esc(R.sp.n)} <small>${R.sp.age!=null?R.sp.age:''}</small></b><small>${R.sp.from&&FACTIONS[R.sp.from]?'aus '+esc(FACTIONS[R.sp.from].name):'eigener Adel'}</small>`:'<small>unverheiratet</small>'}</div></div>`;
  if(D.kids.length)s+=`<div class="dtv"></div><div class="dtkids">${[...D.kids].sort((a,b)=>b.age-a.age).map(k=>card(k,'kid')).join('')}</div>`;
  if((D.kin||[]).length)s+=`<div class="dtsub">Seitenlinie</div><div class="dtkids">${D.kin.map(k=>card(k,'kin')).join('')}</div>`;
  if(D.pret)s+=`<p class="dmsg no">Gegenkönig ${esc(D.pret.n)} hält ${D.pret.ps.filter(pi=>S.prov[pi].owner!==f).map(pi=>esc(PROV_DEF[pi].name)).join(', ')||'keinen Ort mehr'}. Erobere sie zurück, um den Thronstreit zu beenden.</p>`;
  s+=`</div><p class="note">Erwachsene Familienmitglieder können Heere führen oder Provinzen verwalten. Wer ein Amt hat, ist seltener in Versuchung, nach der Krone zu greifen. Ist der neue Herrscher schwach oder minderjährig und gibt es einen fähigeren Verwandten, droht nach einem Thronwechsel ein Thronstreit.</p>`;return s;}
function dynPick(title,rows,onPick){showModal(`<h2>${esc(title)}</h2><div class="list">${rows.length?rows.map((r,i)=>`<button class="arow" data-pk="${i}"${r.dis?' disabled':''}><span class="nm"><b>${r.b}</b><small>${r.s}</small></span></button>`).join(''):'<p class="note">Keine Auswahl möglich.</p>'}</div>`,[{label:'Zurück',fn:()=>openHof('fam')}]);
  $('#dialog').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const r=rows[+b.dataset.pk];closeModal();onPick(r);AUDIO.sfx('build');renderTop();openHof('fam');});}
function dynBind(f){const d=$('#dialog');if(!d)return;
  d.querySelectorAll('[data-dynjob]').forEach(b=>b.onclick=()=>{const p=dynFind(f,+b.dataset.p);if(!p)return;AUDIO.sfx('click');
    if(b.dataset.dynjob==='gen'){const L=dynGenArmies(f).sort((a,b)=>b.units.length-a.units.length);dynPick(`${p.n} als Feldherr`,L.map(a=>({a,b:esc(a.name),s:`${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · in ${esc(PROV_DEF[a.p].name)} · bisher ${esc(genOf(a).n)} (Stufe ${genOf(a).lvl||1})`})),r=>dynMakeGen(f,p,r.a.id));}
    else{const L=dynRegs(f);dynPick(`${p.n} als Statthalter`,L.map(r=>{const G=govOf(f,r),n=provsOf(f).filter(pi=>PROV_DEF[pi].reg===r).length;return{r,b:esc(REG[r].name),s:`${n} Ort${n>1?'en':''} · ${G?'bisher '+esc(G.n):'noch ohne Statthalter'}`};}),x=>dynMakeGov(f,p,x.r));}});
  d.querySelectorAll('[data-dynwed]').forEach(b=>b.onclick=()=>{const k=dynFind(f,+b.dataset.dynwed);if(!k)return;AUDIO.sfx('click');const own=kidWedOk(f,k,null);
    const rows=[{g:null,b:'Eigener Adel',s:'Kostenlos · Ordnung +1 für 4 Runden',dis:!own.ok}].concat(marryTargets(f).map(g=>{const c=kidWedOk(f,k,g);return{g,b:esc(FACTIONS[g].name),s:c.ok?`${marryCost()} Gold · Beziehung +${WED_REL}, die Häuser sind verschwägert`:esc(c.why),dis:!c.ok};}));
    dynPick(`${k.n} verheiraten`,rows,r=>kidWed(f,k,r.g));});}

/* ===================== HALTUNGEN, BELAGERUNG, ABNUTZUNG ===================== */
const STANCES={
  gewalt:{n:'Gewaltmarsch',ico:'»',d:'+50 % Bewegung in dieser Runde. Am Rundenende 3 % Verluste, bis dahin Verteidigung −15 %.'},
  fest:{n:'Befestigt',ico:'▣',d:'Verteidigung +25 %, Auffüllen +3 %. Geht nur, wenn das Heer in dieser Runde noch nicht gezogen ist.'},
  hinter:{n:'Hinterhalt',ico:'◐',d:'Nur in Wald, Hügeln oder Gebirge. Verteidigung +30 %, der Gegner unterschätzt das Heer. Am Rundenende überfällt es feindliche Heere in diesem oder einem benachbarten eigenen Ort, wenn die Aussicht gut ist (im Wald +40 %, sonst +25 %).'},
  pluendern:{n:'Plündern',ico:'✦',d:'Überfällt den reichsten feindlichen Nachbarort: Gold für dich, dort halbe Steuern und Unruhe.'},
  belagern:{n:'Belagerung',ico:'⛺',d:'Schließt eine feindliche Stadt ein. Die Garnison hungert aus, Mauern werden schwächer, nach spätestens acht Runden ergibt sie sich.'},
};
function stanceDef(a){return!a?1:a.st==='sammeln'?1-SAMMEL.schwach:a.st==='fest'?1.25:a.st==='hinter'?1.3:a.st==='gewalt'?0.85:1;}
/* ===== Haltung „Sammeln“ (28.12., Wunsch Moritz): Das Heer bleibt im eigenen Land stehen, füllt deutlich schneller auf und zieht Mannschaften aus den eigenen Nachbarprovinzen heran, ist dafür verwundbarer.
   Schalter SAMMEL_AN (Spieler), SAMMEL_KI (Computerreiche). „Befestigt/Lagern“ (fest) bleibt: Abwehr statt Zulauf. Vollzählige Heere beenden die Haltung von selbst. ===== */
let SAMMEL_KI=false;
const SAMMEL_AN=true,SAMMEL={grund:0.08,je:0.03,max:4,schwach:0.25,kiAb:0.65};
STANCES.sammeln={n:'Sammeln',ico:'⊕',d:'Füllt deutlich schneller auf: je Runde +8 %, dazu +3 % je eigenem Nachbarort (höchstens vier). Verteidigung −25 %.'};
function sammelNachbarn(a){return[...ADJ[a.p]].filter(n=>!isSeaLink(a.p,n)&&S.prov[n].owner===a.f&&!siegeAt(n)&&!armiesAt(n).some(x=>x.f!==a.f&&atWar(a.f,x.f))).length;}
function sammelPlus(a){return a.st==='sammeln'?SAMMEL.grund+SAMMEL.je*Math.min(SAMMEL.max,sammelNachbarn(a)):0;}
function sammelStand(a){let m=0,x=0;for(const u of a.units){const mx=uStat(a.f,u).men;m+=Math.min(mx,u.men);x+=mx;}return x?m/x:1;}
function sammelEnde(a){if(a.st!=='sammeln'||sammelStand(a)<0.999)return;a.st=null;if(a.f===S.player)addLog(`${a.name} ist wieder vollzählig.`,true,'good');}
function aiSammeln(f,a){if(!SAMMEL_KI||!SAMMEL_AN||a.boat||a.mp<maxMP(a)||S.prov[a.p].owner!==f||sammelStand(a)>=SAMMEL.kiAb)return false;
  if([...ADJ[a.p]].some(n=>{const o=S.prov[n].owner;return o!==f&&o!=='frei'&&atWar(f,o)||armiesAt(n).some(x=>x.f!==f&&atWar(f,x.f));}))return false;setStance(a,'sammeln');return a.st==='sammeln';}
/* ===== v199: Raubzug, Verwüstung, Danegeld ===== */
// v206 (Lückenbilder): Pakete pk_lk (55 Völker-Gesandte: _m1/_n1 für 25 Kulturen, _x1 für habescha/indigen/japanisch/koreanisch/suedostasiatisch) und pk_lb (Gebäude b_*, Artillerie u_art_e0–e2, ui_waren, ui_maerkte); heroImg bevorzugt die Epochen-Fassung vor _x1; BPK/upkKey/Wirtschaft-Banner
// v207 (Kosmetik/Erklärtexte): Reichsvolk-Kachel (.rktile) lässt rechts Platz für den Schließen-Knopf; HELP_ACT/HELP_ATTRS um Handel (Märkte, Routen, Verträge, Kompanien, Anleihe), Forschung (data-tech), Agenten (data-hire/agact/agtgt …) und Geschichte/Szenario (story*, mission, scenbribe) erweitert; Schließen-, Zurück- und ?-Knopf erklärt. Keine Datenpakete geändert, OFF_VER unverändert.
// v218 (W6, Wikinger Phase C+D): Alfred-Phase. Hook Schritt 4: Wessex bekommt den Feldherrn „Alfred“ (standhaft, beliebt; wikAlfred), Burh-Takt alle 6 Runden (wikBurh) und einmal Danegeld (wikDanegeld, nur im Krieg); Schritt 5 „Wedmore“ ist jetzt die Alfred-Phase (wikRound): Chippenham-Winter (Garnison der Hauptstadt halbiert, Wessex-Sperre aufgehoben, flags.chipp), Fyrd nach erster Wessex-Eroberung oder 8 Runden (wikFyrd, ca. 1,5× größtes Spielerheer, marschiert per Skript wikFyrdMarch), erste Schlacht = Edington (concludeAttack-Hülle, Kino k3 davor, flags.edington 'won'|'lost'), danach erst die Wedmore-Wahl (steps[5].w, bei „won“ dritte Wahl „Wessex unterwerfen"); Danelag-Vertrag nach Taufe/Treue (wikDanelag, feste Provinzlisten WIK_DANE/WIK_WESS, 12 Runden Frieden); Phase D: Paris, Waräger und Island entfallen (9 Schritte), Alt-Stände werden beim Laden umgerechnet (wikMigrate, WIK_OLD). Bilder über WIK_IMG (TODO Job 42: vk_u_alfred, vk_u_fyrd, vk_u_danelag).
// v219 (30.10.): Neue Echtzeitschlacht hinter Schalter (Einstellungen > Grafik, ?eschlacht=1; nur Antike, keine Mauern, kein Mehrspieler), Kern = dev/proto/schlacht_spiel.html (sync_schlacht.js), Schlacht-Schwierigkeit S.bdiff, Rückzug. Doku dev/docs/schlacht_integration.md.
// v217 (W5, Wikinger Phase A+B): Regeln raubzeit/marionette/winterlager im Szenario. Raubsperre in England bis „Das Große Heer“ (Wessex bis „Wedmore“), mit Rückfrage und Grund (wikRaidLock/wikLockModal in orderMove, askLand/doLand/disembark, canSiege); Hook Schritt 3: Heer „Ivar und Halfdan“ mit Flotte vor East Anglia (wikGrossesHeer), Ereignisse Pferde (wikPferde) und Thronstreit (wikThronstreit); Marionettenkönig beim Fall einer Hauptstadt (wikMarOffer/wikMarShow/wikMarDo, über holdCapFall); Winterlager ab Schritt 1 (lagerWhy/setLager/lagerRound, P.lager, Abwehr ×2 in provDefense, Unruhe doppelt, Versorgung lagerReach). Bilder über WIK_IMG (TODO Job 42: vk_u_*).
// v216 (Wikinger-Nachbesserung): Einschiffen/Anlanden per Kartentipp mit Rückfrage (embarkWhy/askEmbark/askLand/landCtx, einmaliger Hinweis landHint), Szenario-Regeln noSubmit (Wessex bis „Wedmore“ nicht unterwerfbar, kein Tribut) und holdConquest (Garnison 60 %, Unruhe 2, kein Abfall mit Heer, Hauptstadtfall macht kriegsmüde); nur Wikinger.
// v215 (Wikinger-Kino II): Sequenzen k5 „Der Weg der Waräger“ (Beginn Akt III) und k6 „Über das Nordmeer“ (Beginn Akt IV; Bilder pk_vk2, Erzähler audio/x_wikinger_kino2.json, keyPack wikinger_kino5/6), Kapitelbilder Normandie/Waräger/Miklagard/Island/Vinland + Saga-Ende (vk_kap_heimkehr, End-Ereignis nimmt E.img), Schritt-Sprecher wikinger_landnahme/wikinger_wedmore über Schritt-Feld vkey (ki:0 bleibt sonst stumm); neue Pakete pk_vk2, x_wikinger_kino2; OFF_VER v215
// v214 (Übersiedlung): „Die Heimat verlegen“ für Raubvölker (Block UB; ubCan/ubWindow/ubDo): Hauptstadt in Heimat-Provinz (Landnahme Stufe 3) + Provinzen in der alten Heimat-Region; Wahl behalten (Unruhe +1) / Lehen (pk2Realm + makeVassal, Tribut vassalTribute) / aufgeben (Gold ×5, Gefolge); F.kern (Region) steuert lnCore (Ordnung nach Taufe/Treue), F.home0 merkt die erste Hauptstadt-Region; KI 2 % je Runde; OFF_VER unverändert
// v213 (Wikinger spielbar; rules raidUpkeep 0,5 / homeUpkeep 0,7 / raidLoot 1,1): canRaub erlaubt Raubzug an Bord für Seeräuber (Landung plündert); Beute-Ziele 100/400, Eroberungs-Plünderung und Danegeld zählen als Beute; Startgold 400, halber Sold im Feindesland/auf See (rules.raidUpkeep); Schonfrist 25 Runden gegen neue KI-Kriegserklärungen (rules.shield, scenShield); Waräger-Ziele um Esten/Karelien/Liven, rus aufgedeckt; stSkip mit Meldung/Haken; Schritt-Jahre (steps[].year, nur Anzeige, kein Epochenwechsel); Paris-Ziel Parisier; Normandie verlegt Franken-Heere; Island/Vinland-Texte ehrlich
// v212: Wikinger starten mit Hafen in Vestfold und 3 Langschiffen (SCEN.ports/fleets, volle Reichweite in Runde 1); Akt-I-Text erklärt Einschiffen/Anlanden/Raubzug
// v211: rat_marschall_foederaten_01 neu gesprochen (Job 37, Text „Die Föderaten werden unruhig …“, Whisper ok)
// v210: dane_haus_gross (TRELLIS Job 36, Vorlage b aus Job 23) in models/c_en.json – Danelag-Städte mit eigenem großem Langhaus
// v209 (Nachbesserung Job 35): eigenes Burh-Bild b_burh_x1 (pk_lb, BPK.burh), neue Gießerei, Ballisten u_art_e0, Gesandte chinesisch m1/n1, japanisch m1/n1/x1 ohne Schrift/Westfiguren
// v208 (Sprecher geschnitten): Gestammel (von XTTS eingefügte Unsinn-Wörter) per Whisper-Wortzeiten aus 9 Clips herausgeschnitten (dev/pc/tts_schnitt.py; x_rat: 4, x_asien: 2, x_asien2: 1, x_stE0b: 1, x_stE1: 1); OFF_MAN-Größen und OFF_VER angepasst.
// v205 (W4): Kinosequenzen Wikinger (Segel im Morgennebel, Das Große Heer, Edington, zwei Enden Taufe/Treue), Kapitelbilder je Schritt, Taufe-Fenster mit eigenem Bild; Paket pk_vk, Sprecher x_wikinger_kino; Block „v205 (W4)“ VK_KINO vor stVk
// v204 (W3): Landnahme (Lager, Siedlung, Heimat), Taufe oder Treue zu den alten Göttern, Danelag-Mischkultur; Block „v204 (W3)“ nach dem Völkermosaik, Geschichte Wikinger mit den Schritten Landnahme und Wedmore
// v203 (W2 Paket B): englische Stadtbilder aus Einzelmodellen (models/c_en.json, enPre/enCityGeo/enMat, Epoche 1, Provinzen Englands; angel/dane je nach Besitzer) statt texturiertem Diorama
// v202 (W2 Paket A): Burh (BUILDINGS.burh, rzDef, garMax, burhWant) und Wikinger-Szenario mit vier englischen Reichen (Slots usa, mogul, vijaya, briten)
const RZ_SEE=new Set(['wikinger','nordleute','daenen','jarl_lade','sveakoenige','norweger','normannen']);
const RZ_PROF={see:{m:3,ret:0.15,dur:0},steppe:{m:2.5,ret:0.12,dur:1},// v201: Beute für Raubvölker deutlich höher (Moritz)
 other:{m:0.6,ret:0.07,dur:0}};
const RZ_REC=6,DANE_T=8;
// Raubvolk: 'see' (Wikinger), 'steppe' (Reiternomaden) oder null. Alle anderen Völker plündern mit 60 % Beute.
function raidKind(f){const F=S&&S.fac&&S.fac[f];if(!F)return null;if(f==='wikinger'||RZ_SEE.has(F.people))return'see';try{if(facCul(f)==='steppe')return'steppe';}catch(e){}return null;}
function raidPact(rf,o){if(!S||!S.dip||!o||o==='frei'||rf==='frei')return false;const d=S.dip[dkey(rf,o)];return!!(d&&d.dg&&d.dg.until>S.turn);}
// Verwüstung: erst aktiv (volle Wirkung), dann schrittweise Erholung über RZ_REC Runden
function dvSev(pi){const D=S.prov[pi]&&S.prov[pi].dv;if(!D)return 0;if(D.a>0)return 1;return D.r>0?D.r/(D.r0||RZ_REC):0;}
function dvLeft(pi){const D=S.prov[pi]&&S.prov[pi].dv;return D?(D.a||0)+(D.r||0):0;}
function dvGrow(pi){return 1-0.85*dvSev(pi);}
function dvTaxMul(pi){return 1-0.5*dvSev(pi);}
function daneAmt(f){return Math.round((60+14*Math.min(10,provsOf(f).length))*EPOCH_COST[ep()]);}
// Abwehr: Mauern, Grenzbefestigung, Fluchtburg, befestigtes Kloster, Küstenwache (Hafen, mit eigener Flotte mehr)
function rzDef(pi,kind){const P=S.prov[pi],why=[];let m=1,p=1;
  const w=Math.min(3,P.b.walls||0);if(w){m-=0.08*w;why.push('Mauern');}
  const g=gwLv(pi);if(g){m-=0.15*g;why.push('Grenzbefestigung');}
  {const bh=burhLv(pi);if(bh){m-=[0,0.2,0.35,0.5][bh];why.push('Burh');}}
  if(pKind(pi)==='burg'){m-=0.12;p*=0.5;why.push('Fluchtburg');}
  if((P.b.temple||0)>=1&&w>=1){m-=0.1;p*=0.7;why.push('befestigtes Kloster');}
  if(kind==='see'&&(P.b.port||0)>0){let fl=false;try{const h=fleetSeaPos(pi);fl=(S.fleets||[]).some(x=>x.f===P.owner&&x.x!=null&&Math.hypot(x.x-h.x,x.z-h.z)<2.5);}catch(e){}m-=fl?0.25:0.1;why.push(fl?'Küstenwache':'Hafen');}
  return{m:clamp(m,0.3,1),p,why};}
// Eine Plünderung der Provinz t durch das Heer a (mode 'rz' Raubzug, 'st' Haltung Plündern). Gibt {loot,men,dur} zurück.
function plunderProv(a,t,mode){const P=S.prov[t],rf=a.f,o=P.owner;if(o==='frei'||o===rf||!atWar(rf,o)||raidPact(rf,o))return null;if(rf===S.player)try{hnKeltPlunder(t);}catch(e){}
  const k=raidKind(rf),pr=RZ_PROF[k||'other'],sev=dvSev(t),bf=1-0.85*sev,df=rzDef(t,k),cruel=genFx(a,'cruel');
  let m=pr.m;if(k==='see'){let wet=false;try{const ft=feat(t);wet=!!(ft.coast||ft.river);}catch(e){}if(wet)m*=1.2;}
  const loot=Math.max(0,Math.round(PROV_DEF[t].tax*1.2*EPOCH_INC[ep()]*(1+cruel+genFx(a,'raid'))*m*bf*df.m*lnLoot(rf)*raidLootMul(rf)));
  S.fac[rf].gold+=loot;a.rzH=S.turn;if(k){const F0=S.fac[rf],rg=PROV_DEF[t].reg;F0.rzReg=F0.rzReg||{};F0.rzReg[rg]=(F0.rzReg[rg]||0)+1;}// v204: Plünderungen je Region für die Landnahme

  if(S.scen&&rf===S.player){S.scen.flags.beute=(S.scen.flags.beute||0)+loot;scenFame(rf,loot/30);}
  // Gefolge aus Beute: ein kleiner Teil der Verluste kehrt zurück (höchstens 15 % der Sollstärke und 2,5 Mann je Beute-Gold)
  let men=0;if(loot>0){let cap=0;for(const u of a.units)cap+=unitStat(rf,u.r,u.v).men;cap=Math.min(cap*0.15,loot*2.5);for(const u of a.units){const mx=unitStat(rf,u.r,u.v).men,miss=mx-u.men;if(miss<=0||cap<=0)continue;const add=Math.min(miss,cap,Math.max(1,Math.round(miss*pr.ret*bf)));u.men+=add;men+=add;cap-=add;}men=Math.round(men);}
  // Wirkung auf die Provinz
  const dur0=5+Math.floor(Math.random()*4)+pr.dur+(cruel>0?1:0),dur=clamp(Math.round(dur0*(0.5+0.5*df.m)),3,10),na=Math.max(1,Math.round(dur*Math.max(bf,0.4)));
  const D=P.dv||{a:0,r:RZ_REC,r0:RZ_REC};D.a=Math.max(D.a||0,na);D.r=RZ_REC;D.r0=RZ_REC;D.by=rf;P.dv=D;
  P.raid=S.turn;P.uw='Plünderung';P.unrest=Math.min(6,(P.unrest||0)+(mode==='rz'?0.8:0.6)*bf);
  P.pop=Math.max(0.5,P.pop*(1-0.08*bf*df.p));
  if(bf>=0.6&&Math.random()<Math.min(1,df.m+0.2)){const ks=BKEYS.filter(x=>P.b[x]>0&&x!=='farm'&&x!=='walls'&&x!=='grenzwall'&&x!=='burh');if(ks.length){const x=ks[Math.floor(Math.random()*ks.length)];P.b[x]--;}}
  const G=genOf(a);if(G){const dd=G.dd||(G.dd={});dd.b=(dd.b||0)+loot;}
  genDeed(a,'p');try{if(loot>=3&&bf>=0.6)okMark(G);fameRefresh(a);}catch(e){}
  if(!k&&polOn(rf)){const Q=polOf(rf);Q.klerus=Math.max(0,Q.klerus-(P.b.temple?4:2));}
  if(rf===S.player&&loot>0)addLog(`Raubzug in ${PROV_DEF[t].name}: +${loot} Gold${men?`, ${men} Mann Gefolge aus Beute`:''}. Der Ort ist ${na} Runden verwüstet.`,true,'good');
  if(o===S.player)addLog(`${FACTIONS[rf].name} plündert ${PROV_DEF[t].name}: Steuern und Wachstum sinken, ein Teil des Volkes flieht. ${na} Runden verwüstet, danach langsame Erholung.${df.why.length?' Es mildern: '+df.why.join(', ')+'.':''}`,true,'bad');
  return{loot,men,dur:na};}
// Landung/Einmarsch eines Raubzug-Heeres: kein Besetzen, kein Belagern
function rzLand(a,ti,res){const P=S.prov[ti];a.p=ti;res.raided=true;P.gar=Math.max(1,Math.round(P.gar*0.7));const r=plunderProv(a,ti,'rz');res.loot=r?r.loot:0;res.men=r?r.men:0;}
function canRaub(a){if(!a||(a.boat&&raidKind(a.f)!=='see'))return{ok:false,why:'An Bord eines Schiffes'};if(a.st==='belagern')return{ok:false,why:'Das Heer belagert gerade'};if(a.levy!=null)return{ok:false,why:'Aufgebote ziehen nicht auf Raubzug'};
  if(!S.prov.some(P=>P.owner!==a.f&&P.owner!=='frei'&&atWar(a.f,P.owner)))return{ok:false,why:'Kein Krieg: Es gibt kein Feindesland'};return{ok:true};}
function setRaub(a,on){if(!a)return;if(on){if(!canRaub(a).ok)return;if(a.st==='pluendern')a.st=null;a.rz=true;}else{a.rz=false;a.rzT=null;}}
function rzFed(a){return!!(a&&a.rz&&a.rzH!=null&&S.turn-a.rzH<=2);}
function raubHtml(a){const on=!!a.rz,c=canRaub(a),k=raidKind(a.f);
  const prof=k==='see'?'Seeräuber: 20 % mehr Beute an Küsten und Flüssen, Landung vom Schiff ohne Abzug.':k==='steppe'?'Reiternomaden: 20 % schneller, Orte brennen länger.':'Kein Raubvolk: nur 60 % Beute, der Klerus grollt.';
  return`<div class="list" style="margin:0 0 4px"><button class="btn block${on?' primary':''}" data-act="raub"${c.ok||on?'':' disabled'}><span style="display:block">🔥 Raubzug${on?' · läuft':''}<small style="display:block">${on?'Plündert jeden Feindort, in den es zieht, und besetzt sie nicht. Antippen beendet den Raubzug.':c.ok?'Zieht ins Feindesland, plündert und zieht weiter. Keine Heimkehr.':esc(c.why)}</small></span></button></div>
  <p class="note" style="margin:0 0 10px">Bringt Gold, etwas Gefolge aus Beute und Ruhm. Kostet: Der Ort ist 5 bis 10 Runden verwüstet, Land gewinnst du so nicht. Ist er schon verwüstet, gibt sie kaum noch Beute. Mauern, Burgen, Klöster und Küstenwachen mindern sie. ${prof}</p>`;}
// KI: Raubvölker ziehen selten und gemessen auf Raubzug (höchstens ein Heer, danach 16 Runden Pause)
function aiRaubFlag(f,a){if(a.rz&&a.rzT!=null&&S.turn>a.rzT){a.rz=false;a.rzT=null;}
  if(a.rz||isHumanP(f)||!raidKind(f))return;const F=S.fac[f];if((F.rzCd||0)>S.turn||a.units.length<3||a.mp<maxMP(a)||S.armies.some(x=>x.f===f&&x.rz))return;if(Math.random()>0.05)return;
  const has=[...ADJ[a.p]].some(n=>{const o=S.prov[n].owner;return o!=='frei'&&o!==f&&atWar(f,o)&&!raidPact(f,o)&&!isSeaLink(a.p,n);});if(!has)return;a.rz=true;a.rzT=S.turn+8;F.rzCd=S.turn+16;}
// Danegeld: payer zahlt an das Raubvolk rv, danach ruhen Raubzüge (und KI-Angriffe des Raubvolks) DANE_T Runden
function daneStart(payer,rv,amt){const d=dip(payer,rv);S.fac[payer].gold-=amt;S.fac[rv].gold+=amt;d.dg={until:S.turn+DANE_T,by:payer,amt};relAdd(payer,rv,3,'Danegeld');}
function daneOffers(a,o,seen){// ein KI-Reich bietet dem Raubvolk des Spielers Danegeld an
  if(a.f!==S.player||isHumanP(o)||seen[o])return;seen[o]=1;S.daneT=S.daneT||{};if((S.daneT[o]||-99)+10>S.turn||raidPact(a.f,o)||Math.random()>0.3||S.props.some(x=>x.type==='dane'&&x.from===o))return;
  const amt=Math.min(daneAmt(o),Math.floor(S.fac[o].gold*0.5));if(amt<30)return;S.daneT[o]=S.turn;S.props.push({from:o,to:S.player,type:'dane',amt});}
function showDane(p,done){const me=S.player,f=p.from,N=NF(f);if(!alive(f)||!atWar(f,me)||raidPact(me,f)||S.fac[f].gold<p.amt){showProposals(done);return;}revealFaction(f);
  showModal(`${heroHtml('dip_tribut',S.turn+'_'+f,false)}<h2>Danegeld aus ${esc(N)}</h2><p class="sub">Beziehung ${fmtNum(relation(f,me))}</p><p>${esc(N)} bietet ${p.amt} Gold, damit deine Heere ${DANE_T} Runden lang nicht in seinem Land plündern.</p><p class="note">Annehmen: +${p.amt} Gold, dein Raubzug verschont ${esc(N)} ${DANE_T} Runden (kein Frieden).<br>Ablehnen: Das Angebot verfällt.</p>${propContext(f)}`,[
    {label:'Ablehnen',fn:()=>{showProposals(done);}},
    {label:`${p.amt} Gold nehmen`,cls:'primary',fn:()=>{daneStart(f,me,p.amt);if(S.scen&&!S.scen.over)S.scen.flags.beute=(S.scen.flags.beute||0)+p.amt;addLog(`${N} zahlt dir ${p.amt} Gold Danegeld. ${DANE_T} Runden ruht dein Raubzug dort.`,true,'good');AUDIO.sfx('coin');refresh();showProposals(done);}}]);}
function raidTarget(a){let best=null,bt=-1;for(const n of ADJ[a.p]){if(isSeaLink(a.p,n))continue;const o=S.prov[n].owner;if(o===a.f||o==='frei'||!atWar(a.f,o)||gwLv(n)>=1||raidPact(a.f,o))continue;if(PROV_DEF[n].tax>bt){bt=PROV_DEF[n].tax;best=n;}}return best;}
function canStance(a,s){const full=a.mp>=maxMP(a);
  if(s==='gewalt')return a.st==='gewalt'?{ok:false,why:'Schon im Gewaltmarsch'}:a.mp<=0?{ok:false,why:'Keine Bewegung mehr'}:{ok:true};
  if(a.st===s)return{ok:true};
  if(!full)return{ok:false,why:'Das Heer ist in dieser Runde schon gezogen'};
  if(s==='sammeln'&&(a.boat||sammelStand(a)>=0.999))return{ok:false,why:a.boat?'An Bord eines Schiffes':'Das Heer ist vollzählig'};
  if(s==='hinter'&&pter(a.p)==='plain')return{ok:false,why:'Braucht Wald, Hügel oder Gebirge'};
  if(s==='pluendern'&&raidTarget(a)==null)return{ok:false,why:'Kein feindlicher Nachbarort im Krieg'};
  if(S.prov[a.p].owner!==a.f&&s!=='gewalt')return{ok:false,why:'Nur im eigenen Land'};
  return{ok:true};}
function setStance(a,s){if(a.st===s&&s!=='gewalt'){a.st=null;return;}if(!canStance(a,s).ok)return;if(a.st==='belagern')liftSiege(a);
  if(s==='gewalt'){a.mp=Math.round(a.mp+maxMP(a)*0.5);a.st='gewalt';}else{a.mp=0;a.st=s;if(s==='sammeln'){a.goal=null;a.goalPt=null;}}}
function clearStance(a){if(!a)return;if(a.st==='belagern')liftSiege(a);if(a.st!=='gewalt')a.st=null;}
// Belagerung
function siegeAt(ti){const s=S.sieges&&S.sieges[ti];if(!s)return null;const a=getArmy(s.aid);if(!a||a.st!=='belagern'||a.sieg!==ti||S.prov[ti].owner===a.f||!atWar(a.f,S.prov[ti].owner)||!(a.p===ti||ADJ[a.p].has(ti))){delete S.sieges[ti];if(a&&a.sieg===ti){a.st=null;a.sieg=null;if(a.p===ti&&S.prov[ti].owner!==a.f)siegeRetreat(a,ti);}return null;}return s;}
function siegeMul(ti){const s=siegeAt(ti),v=s&&gaTor(ti,s.f);return s?(1-Math.min(0.5,0.12*s.t))*(v==='offen'?.75:v?.9:1):1;}
function canSiege(a,ti){const P=S.prov[ti];if(!a||a.mp<=0)return{ok:false,why:'Keine Bewegung mehr'};if(a.f!==S.player&&scenSchon(a.f,ti))return{ok:false,why:'Schonfrist'};if(P.owner===a.f||!atWar(a.f,P.owner))return{ok:false,why:'Kein Krieg'};{const lk=wikRaidLock(a,ti,true);if(lk)return{ok:false,why:lk};}if(a.p!==ti&&!ADJ[a.p].has(ti))return{ok:false,why:'Nur von einem Nachbarort aus'};if(a.p!==ti&&isSeaLink(a.p,ti)&&seaBlocked(a.f,a.p,ti))return{ok:false,why:'Die Meerenge wird von feindlichen Schiffen blockiert'};
  if(armiesAt(ti).some(x=>x.f===P.owner))return{ok:false,why:'Ein Heer verteidigt die Stadt, erst schlagen'};if(siegeAt(ti))return{ok:false,why:'Wird schon belagert'};if(P.gar<=0)return{ok:false,why:'Keine Garnison'};return{ok:true};}
function showSiegeStart(a,ti){const d=PROV_DEF[ti],P=S.prov[ti];
  showModal(`${heroHtml('siege',S.turn+'_'+ti,true)}<p class="eyebrow" style="margin:0 0 6px">Belagerung</p><h2>${esc(d.city||d.name)} wird eingeschlossen</h2><p class="sub">${esc(d.name)} · ${fmtYear(S.year)}</p><p>${esc(a.name||'Dein Heer')} schließt die Stadt ein. Jede Runde schwindet die Garnison, Hunger und Krankheit tun ihr Übriges. Hält dein Heer aus, ergibt sich die Stadt ohne Sturm.</p><div class="evstat"><span>Garnison <b>${P.gar}</b></span><span>Mauern <b>${P.b.walls?roman(P.b.walls):'keine'}</b></span></div><p class="note">Das Heer bleibt dabei an Ort und Stelle. Wird es angegriffen oder zieht es ab, endet die Belagerung. Jede Runde baut es Belagerungsgerät: nach 1 Runde Sturmleitern, nach 2 einen Rammbock, nach 3 vor starken Mauern einen Belagerungsturm.</p>`,[{label:'Weiter',cls:'primary'}]);}
// Belagerungslager: das Heer rückt in die feindliche Provinz und schlägt vor der Stadt sein Lager auf
function campPt(ti,from){const C=CAP[ti];let dx=0.6,dz=0.4;if(from!=null&&CAP[from]){dx=CAP[from].x-C.x;dz=CAP[from].z-C.z;}const L=Math.hypot(dx,dz)||1;
  for(const r of[0.42,0.34,0.26,0.5])for(const da of[0,0.5,-0.5,1,-1,1.6,-1.6]){const ang=Math.atan2(dz,dx)+da,x=C.x+Math.cos(ang)*r,z=C.z+Math.sin(ang)*r;if(pidAt(x,z)===ti)return{x,z};}return null;}
function siegeCamp(a,ti){if(a.p!==ti){a.sFrom=a.p;a.p=ti;}a.goal=null;a.goalPt=null;const pt=campPt(ti,a.sFrom);try{setPos(a,ti,pt);}catch(e){}}
function siegeRetreat(a,ti){const C=[a.sFrom,...ADJ[ti]].filter(j=>j!=null&&j!==ti&&ADJ[ti].has(j)&&isAct(j)&&walkOk(a.f,j));C.sort((x,y)=>(S.prov[y].owner===a.f)-(S.prov[x].owner===a.f));
  if(C.length){const j=C[0];a.p=j;try{a.pos=borderPt(j,ti);}catch(e){a.pos=null;}}a.sFrom=null;}
function siegersIn(ti,f){return armiesAt(ti).filter(x=>x.f!==f&&x.units.length&&atWar(f,x.f)&&(x.st==='belagern'&&x.sieg===ti||lagert(x,ti)&&S.prov[ti].owner!==x.f));}
// Entsatzschlacht: ein Heer greift die Belagerer im eigenen (oder verbündeten) Land an, die Garnison fällt aus
function reliefBattle(a,ti,FE){const foes=siegersIn(ti,a.f);if(!foes.length)return null;const lgAll=foes.every(x=>lagert(x,ti));const P=S.prov[ti],own=P.owner===a.f||isAlly(a.f,P.owner);
  const sally=own&&!dringOn(ti)?P.gar*EPOCH_STR[ep()]*0.35:0,att=armyPower(a)+sally,def=foes.reduce((s,x)=>s+armyPower(x),0)*ringMul(S.sieges&&S.sieges[ti]);
  const attMen0=FE?FE.am:armyMen(a),defMen0=FE?FE.dm:foes.reduce((s,x)=>s+armyMen(x),0);
  const ar=att*rnd(0.85,1.15),dr=def*rnd(0.85,1.15),win=FE?FE.win:ar>dr,r=FE?1:win?dr/ar:ar/dr,wl=FE?0:0.08+0.32*r,ll=FE?0:0.5+0.35*(1-r);
  if(FE&&win)foes.forEach(d=>applyLoss(d,.12));else if(FE)applyLoss(a,.12);   // Verfolgung nach geschlagener Schlacht
  if(win){if(!FE){applyLoss(a,wl);foes.forEach(d=>applyLoss(d,ll));}for(const d of foes){const lg=lagert(d,ti);liftSiege(d);if(lg&&d.p===ti)siegeRetreat(d,ti);d.inl=null;d.mp=0;}}else if(!FE){applyLoss(a,ll);foes.forEach(d=>applyLoss(d,wl));}
  a.mp=0;try{gainXP(a,win?60:25);genXP(a,win?70:30);genDeed(a,win?'w':'l');foes.forEach(d=>{gainXP(d,win?20:50);genDeed(d,win?'l':'w');});}catch(e){}try{armyWarHook(a,(foes[0]||{}).f,foes,win,{});}catch(e){}
  const res={attF:a.f,defF:foes[0].f,prov:ti,from:null,win,att,def,attMen0,defMen0,attLost:Math.max(0,attMen0-armyMen(a)),defLost:Math.max(0,defMen0-foes.reduce((s,x)=>s+armyMen(x),0)),relief:true};
  removeEmpty();checkElimination();
  if(lgAll){if(a.f===S.player||foes[0].f===S.player)addLog(win?`${FACTIONS[a.f].name} vertreibt ${foes[0].name} aus ${PROV_DEF[ti].name}.`:`${foes[0].name} behauptet sich in ${PROV_DEF[ti].name} gegen ${FACTIONS[a.f].name}.`,true,(a.f===S.player)===win?'good':'bad');}
  else if(a.f===S.player||foes[0].f===S.player)addLog(win?`Entsatz für ${PROV_DEF[ti].city||PROV_DEF[ti].name}: ${FACTIONS[a.f].name} schlägt die Belagerer.`:`Der Entsatzversuch für ${PROV_DEF[ti].city||PROV_DEF[ti].name} scheitert.`,true,(a.f===S.player)===win?'good':'bad');
  return res;}
// Entsatz und Angriff auf ein Lager als echte Schlacht (v318): Vorschau mit Aussicht, dann berechnen oder selbst schlagen. Vor belagerter Stadt kämpft ein Teil der Garnison beim Entsatzheer mit.
function lagerSelbst(a,ti){try{return!S.mp&&isHumanP(S.player)&&eschGeeignet(a,ti);}catch(e){return false;}}
function lagerWahl(a,ti,done){const foes=siegersIn(ti,a.f);if(!foes.length){done(null);return;}const P=S.prov[ti],own=P.owner===a.f||isAlly(a.f,P.owner),bel=foes.some(x=>!lagert(x,ti)),ich=a.f===S.player,F0=foes[0],ort=PROV_DEF[ti].city||PROV_DEF[ti].name,
   sally=own&&!dringOn(ti)?P.gar*EPOCH_STR[ep()]*.35:0,A=armyPower(a)+sally,D=foes.reduce((s,x)=>s+armyPower(x),0)*ringMul(S.sieges&&S.sieges[ti]),me=ich?A:D,er=ich?D:A,[ot,oc]=oddsText(me/Math.max(1,er)),pct=Math.round(clamp(me/(me+er),.03,.97)*100),men=L=>zahl(L.reduce((s,x)=>s+armyMen(x),0));
  const aus=()=>{const res=reliefBattle(a,ti);refreshOwnership();refresh();done(res);};
  const t=ich?bel?`Entsatz für ${esc(ort)}`:`Angriff auf das Lager in ${esc(PROV_DEF[ti].name)}`:bel?`Ein Entsatzheer greift deine Belagerer an`:`Angriff auf dein Lager`;
  showModal(`${heroHtml('siege',S.turn+'_e'+ti,true)}<h2>${t}</h2><p class="sub">${esc(a.name||FACTIONS[a.f].name)} gegen ${esc(F0.name||FACTIONS[F0.f].name)} · ${esc(PROV_DEF[ti].name)}</p>
  <div class="ag"><div class="ags" style="--fc:${esc(FACTIONS[a.f].color)}"><div class="who"><span class="crest" style="${cst(a.f)}"></span>${esc(FACTIONS[a.f].name)}</div><b class="agm">${men([a])}</b><small>Mann${own&&bel&&P.gar>3&&!dringOn(ti)?', dazu ein Ausfall der Garnison':''}</small></div><span class="agx">gegen</span><div class="ags" style="--fc:${esc(FACTIONS[F0.f].color)}"><div class="who"><span class="crest" style="${cst(F0.f)}"></span>${esc(FACTIONS[F0.f].name)}</div><b class="agm">${men(foes)}</b><small>Mann im ${bel?'Belagerungsring':'Lager'}</small></div></div>
  <div class="odds"><span>Aussicht</span><span class="meter"><i style="width:${pct}%;background:${oc}"></i></span><span style="color:${oc}">${ot}</span></div>`,
  [{label:'Berechnen',fn:aus},{label:'Schlacht schlagen',cls:'primary',fn:()=>eschStart({a,ti,playerAttacker:ich,lager:{foes:ich?foes:[...foes].sort((x,y)=>(y.f===S.player)-(x.f===S.player)),bel,sally:own&&bel&&P.gar>3&&!dringOn(ti)},done})}]);}
function aiRelief(f){for(const a of S.armies.filter(x=>x.f===f)){if(!S.armies.includes(a)||a.mp<=0||a.boat||a.st==='belagern')continue;
    for(const n of[a.p,...ADJ[a.p]]){const o=S.prov[n].owner;if(o!==f&&!isAlly(f,o))continue;if(n!==a.p&&isSeaLink(a.p,n))continue;const fo=siegersIn(n,f);if(!fo.length)continue;
      const dp=fo.reduce((s,x)=>s+armyPower(x),0);if(armyPower(a)+S.prov[n].gar*EPOCH_STR[ep()]*0.35<dp*1.15)continue;a.p=n;a.pos=null;if(fo.some(x=>x.f===S.player)&&S.player!==f&&lagerSelbst(a,n)){a.mp=0;PENDING.push({aid:a.id,ti:n,lager:1});break;}reliefBattle(a,n);break;}}}
function startSiege(a,ti){if(!canSiege(a,ti).ok)return false;if(a.st==='belagern')liftSiege(a);a.rz=false;S.sieges=S.sieges||{};S.sieges[ti]={f:a.f,aid:a.id,t:0};a.st='belagern';a.sieg=ti;a.mp=0;siegeCamp(a,ti);hnSiegeBegin(a,ti);
  const o=S.prov[ti].owner;if(a.f!==S.player)provNews(o,'siege',ti,a.f);addLog(`${FACTIONS[a.f].name} belagert ${PROV_DEF[ti].name}.`,a.f===S.player||o===S.player,o===S.player?'bad':'info');return true;}
function liftSiege(a){const ti=a?a.sieg:null;if(a&&a.sieg!=null&&S.sieges)delete S.sieges[a.sieg];if(a){a.sieg=null;if(a.st==='belagern')a.st=null;if(ti!=null&&a.p===ti&&S.prov[ti].owner!==a.f)siegeRetreat(a,ti);}}
const CONQ={besetzen:{n:'Besetzen',d:'Die Stadt bleibt, wie sie ist. Unruhe wie gewohnt.'},
  pluendern:{n:'Plündern',d:'Viel Gold, die Bevölkerung sinkt um ein Viertel, ein Gebäude verliert eine Stufe, Unruhe +3.'},
  ausloeschen:{n:'Auslöschen',d:'Wenig Gold, die Bevölkerung sinkt um 60 %, alle Gebäude verlieren eine Stufe. Danach keine Unruhe, Glaube und Kultur werden deine. Alle Reiche trauen dir weniger (Beziehung −10).'}};
function conqGold(pi,k){return Math.round(PROV_DEF[pi].tax*(k==='pluendern'?7:3)*EPOCH_INC[ep()]);}
function applyConquest(f,pi,k){const P=S.prov[pi],a=S.armies.find(x=>x.f===f&&x.p===pi);if(k==='besetzen')return;if(f===S.player)try{hnKeltPlunder(pi);}catch(e){}const g=conqGold(pi,k)*(a&&genFx(a,'cruel')?1.3:1);S.fac[f].gold+=Math.round(g);try{eroHaerte(f,pi,k);}catch(e){console.warn('Provinz plündern',e);}if(k==='pluendern'&&f===S.player&&S.scen&&!S.scen.over)S.scen.flags.beute=(S.scen.flags.beute||0)+Math.round(g);
  cruelAdd(f,k==='pluendern'?1:2);
  if(k==='pluendern'){P.pop=Math.max(0.5,P.pop*0.75);const ks=BKEYS.filter(x=>P.b[x]>0&&x!=='farm');if(ks.length){const x=ks[Math.floor(Math.random()*ks.length)];P.b[x]--;}P.unrest=(P.unrest||0)+3;if(a)genDeed(a,'p');}
  else{P.pop=Math.max(0.4,P.pop*0.4);for(const x of BKEYS)if(P.b[x]>1)P.b[x]--;P.unrest=0;P.rebel=0;try{const c=facCul(f),r=facRel(f);if(c!=null)P.cul=c;if(r!=null)P.rel=r;}catch(e){}for(const x of rivals(f))if(x!=='horde'&&S.fac[x]&&S.fac[x].alive)relAdd(f,x,-(10),'Gewaltsame Eingliederung');}
  if(f===S.player||P.owner===S.player)addLog(`${PROV_DEF[pi].city}: ${k==='pluendern'?'geplündert':'ausgelöscht'} von ${FACTIONS[f].name}${f===S.player?`, +${Math.round(g)} Gold`:''}.`,true,f===S.player?'info':'bad');}
function conquestDecide(a,pi){if(!a)return;const f=a.f;if(f===S.player&&!S.mp){S.capQ=S.capQ||[];S.capQ.push(pi);return;}
  let k='besetzen';const cruel=genFx(a,'cruel')>0;if(cruel&&Math.random()<0.7)k='pluendern';else if(S.fac[f].gold<200&&Math.random()<0.3)k='pluendern';else if(cruel&&S.prov[pi].cul!==facCul(f)&&Math.random()<0.1)k='ausloeschen';applyConquest(f,pi,k);}
function showConquest(){if(!S||!S.capQ||!S.capQ.length||!$('#modal').hidden||BATTLE)return;if(S.marQ&&S.marQ.length&&wikMarShow())return;const pi=S.capQ.shift();if(S.prov[pi].owner!==S.player){showConquest();return;}if(eroFenster(pi))return;
  const d=PROV_DEF[pi];showModal(`${heroHtml('ev_conq',S.turn+'_'+pi,true)}<p class="eyebrow" style="margin:0 0 6px">Eroberung</p><h2>${esc(d.city)} ist gefallen</h2><p class="sub">${esc(d.name)} · ${fmtYear(S.year)}</p><p>Was geschieht mit der Stadt?</p><div class="list cqw">${conqWahl().map(k=>`<button class="btn${k==='besetzen'?' primary':''}" data-cq="${k}"><b>${CONQ[k].n}${k==='pluendern'||k==='ausloeschen'?` · +${conqGold(pi,k)} Gold`:''}</b><small>${CONQ[k].d}</small></button>`).join('')}</div>`,[]);
  document.querySelectorAll('#dialog [data-cq]').forEach(b=>b.onclick=()=>{const k=b.dataset.cq;closeModal();applyConquest(S.player,pi,k);AUDIO.sfx(k==='besetzen'?'click':k==='bund'?'tech':'coin');refreshOwnership();refresh();setTimeout(showConquest,50);});}
function captureBySiege(a,ti){faithReset();const P=S.prov[ti],prev=P.owner,_eX=eroPlan(ti,a.f),s=S.sieges[ti];try{const _cn=PROV_DEF[ti].city||PROV_DEF[ti].name;if(a.f===S.player)chronAdd('conq',`${_cn} nach Belagerung eingenommen`);else if(prev===S.player)chronAdd('lost',`${_cn} fällt nach Belagerung an ${FACTIONS[a.f].name}`);}catch(e){}stat(a.f,'siege');if(prev!=='frei'){stat(a.f,'conq');a.hold=S.turn+1;const dw=dip(a.f,prev);dw.won=dw.won||{};dw.won[a.f]=(dw.won[a.f]||0)+1;try{warNote(a.f,prev,10);wwAdd(prev,2);fameRefresh(a);}catch(e){}}delete S.sieges[ti];provNews(prev,'lost',ti,a.f);provNews(a.f,'conq',ti,prev);
  const _wc=holdConq(a.f)&&isCapP(ti);P.tier=Math.max(0,(P.tier||0)-1);P.tierP=0;shCut(P,0.6,0.4);P[OWN()]=a.f;try{epochKit(ti);}catch(e){}P.gar=Math.max(2,Math.round(garMax(ti)*0.3));P.build=null;P.build2=null;P.pop=Math.max(0.6,P.pop*0.9);P.unrest=(hasTech(a.f,'citizenship')?1.5:3)+(!S.scen&&P.cul&&P.cul!==facCul(a.f)?1:0);P.uw='Eroberung';P.rebel=0;if(holdConq(a.f)){P.gar=Math.max(2,Math.round(garMax(ti)*0.6));P.unrest=Math.min(P.unrest,2);holdCapFall(a.f,prev,_wc,ti);}
  a.p=ti;a.st=null;a.sieg=null;a.mp=0;const G=S.fac[a.f];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);genXP(a,70);genDeed(a,'c');try{eroFall(_eX);}catch(e){console.warn('Mitfallen',e);}try{conquestDecide(a,ti);}catch(e){console.warn('Eroberung',e);}
  addLog(`${PROV_DEF[ti].name} ergibt sich nach ${s?s.t:'einigen'} Runden Belagerung ${FACTIONS[a.f].name}.`,a.f===S.player||prev===S.player,a.f===S.player?'good':prev===S.player?'bad':'info');checkElimination();}
// Mindestbelagerung: Dörfer und Marktflecken ohne Mauern lassen sich direkt stürmen, Städte und ummauerte Orte erst nach Belagerung
// v303: Was auf der Karte ummauert ist, wird auch als Sturm auf Mauern gespielt (Hauptstädte, Großstädte); Werte der Kampagne bleiben unverändert
function hatMauer(ti){try{return(S.prov[ti].b.walls||0)>0||lvlOf(ti)>=3||isCapP(ti)||!!(CITY[ti]&&CITY[ti].tier>=3);}catch(e){return false;}}
function isCapP(ti){const o=S.prov[ti].owner;return o!=='frei'&&capitalOf(o)===ti;}
// Belagerungsgerät wächst mit jeder Belagerungsrunde: Leitern, dann Rammbock, dann Belagerungsturm (nur vor Mauern II+, vor dem Schießpulver)
function siegeEq(f,ti){const s=S.sieges&&S.sieges[ti],t=s&&s.f===f?s.t:0,w=S.prov[ti].b.walls||0,old=ep()<=2,st=techBonus(f,'storm')>0||hasTech(f,'siege');return{lad:t>=1||st,ram:old&&t>=2,tow:old&&w>=2&&t>=3,bat:!old&&t>=1};}
function siegeEqTxt(f,ti){const fx=typeof festVon==='function'?festVon(ti):{},fL=Object.keys(fx).map(o=>festName(o,fx[o])),fT=fL.length?`Festung: ${fL.join(', ')}. `:'',e=siegeEq(f,ti),L=[e.lad&&'Sturmleitern',e.ram&&'Rammbock',e.tow&&'Belagerungsturm',e.bat&&'Belagerungsbatterie'].filter(Boolean);const s=S.sieges&&S.sieges[ti],t=s&&s.f===f?s.t:0,old=ep()<=2,w=S.prov[ti].b.walls||0;
  const nx=!e.lad?'Leitern nach 1 Runde':old&&!e.ram?`Rammbock nach ${fx.graben==='wasser'?3:2} Runden`:old&&w>=2&&!e.tow&&fx.graben!=='wasser'?`Belagerungsturm nach ${fx.graben==='graben'?4:3} Runden`:'';return fT+(L.length?'Belagerungsgerät: '+L.join(', ')+'.':'Noch kein Belagerungsgerät.')+(nx?' Als Nächstes: '+nx+'.':'');}
function minSiege(ti){const P=S.prov[ti],l=lvlOf(ti),k=pKind(ti),w=Math.max(0,(P.b.walls||0)-(k==='stadt'&&!isCapProv(ti)?1:0));return Math.max(isCapP(ti)?2:0,Math.max(0,l-2)+w+(k==='burg'?2:0));}
// Belagerungsgeschütz verkürzt die Belagerung: ab der Frühen Neuzeit je Geschütz eine Runde (höchstens drei), davor zwei Geschütze eine Runde. Gegen Spieler höchstens eine Runde.
function artCut(a,ti){if(!a)return 0;const n=a.units.filter(u=>u.r==='art'&&u.men>0).length;let c=ep()>=3?Math.min(3,n):Math.min(1,Math.floor(n/2));if(ti!=null&&ep()>=3&&pKind(ti)==='burg')c=Math.floor(c/2);if(ti!=null&&a.f!==S.player&&S.prov[ti].owner===S.player)c=Math.min(c,1);return c;}
function siegeNeed(f,ti,a){const s=S.sieges&&S.sieges[ti];a=a||(s&&s.f===f?getArmy(s.aid):null);const n=Math.max(0,minSiege(ti)-(techBonus(f,'storm')>0?1:0)-artCut(a,ti)-(a?genFx(a,'sr'):0)),v=gaTor(ti,f);return v==='offen'?Math.min(1,n):v&&n>1?n-1:n;}   // Geheimauftrag: P.tv
function stormOk(f,ti,a){const m=siegeNeed(f,ti,a);if(!m)return true;const s=S.sieges&&S.sieges[ti];return!!(s&&s.f===f&&s.t>=m);}
function siegeRound(){belagerungBasis();for(const h of NACH_BELAGERUNG)h();}
function belagerungBasis(){if(!S.sieges)return;for(const k of Object.keys(S.sieges)){const ti=+k,s=siegeAt(ti);if(!s)continue;const P=S.prov[ti],a=getArmy(s.aid);s.t++;
  const vor=typeof festVon==='function'&&festVon(ti).innen==='speicher';P.gar=Math.max(0,Math.round(P.gar*Math.min(.985,0.86+0.03*(P.b.walls||0)+(vor?.05:0)))-(vor?0:1));P.unrest=Math.min(6,(P.unrest||0)+0.5);
  if(blockaded(ti))P.gar=Math.round(P.gar*0.85);
  if(armiesAt(ti).some(x=>x.f===P.owner))continue;
  if(P.gar<=0||s.t>=(vor?12:8))captureBySiege(a,ti);}}
// Plündern
function raidRound(){// v199: Verwüstung klingt ab, Raubzug-Heere plündern, Haltung Plündern wie bisher
  for(const P of S.prov){const D=P.dv;if(!D)continue;if(D.a>0)D.a--;else if(D.r>0)D.r--;if(D.a<=0&&D.r<=0)delete P.dv;}
  const seen={};
  for(const a of S.armies.slice()){
    if(a.rz&&a.rzT!=null&&S.turn>a.rzT&&!isHumanP(a.f)){a.rz=false;a.rzT=null;}
    if(a.st==='pluendern'){const t=raidTarget(a);if(t==null){a.st=null;continue;}const r=plunderProv(a,t,'st');if(r)daneOffers(a,S.prov[t].owner,seen);}
    else if(a.rz&&!a.boat&&a.units.length){const t=a.p,o=S.prov[t].owner;if(o==='frei'||o===a.f||!atWar(a.f,o)||a.rzH===S.turn)continue;if(dvSev(t)>0){if(a.f===S.player&&a.rzW!==t){a.rzW=t;addLog(`${a.name}: In ${PROV_DEF[t].name} ist nichts mehr zu holen. Zieh weiter.`,true,'info');}continue;}const r=plunderProv(a,t,'rz');if(r)daneOffers(a,o,seen);}}}
// Hinterhalt: verborgene Heere überfallen Feinde im eigenen Wald- und Hügelland
function ambushMul(x){return feat(x.p).forest?1.4:1.25;}
function ambushTarget(x){const zone=[x.p,...[...ADJ[x.p]].filter(n=>!isSeaLink(x.p,n)&&S.prov[n].owner===x.f)];let best=null,bp=0;
  for(const n of zone)for(const e of S.armies){if(e.p!==n||e.f===x.f||!e.units.length||e.boat||!atWar(x.f,e.f))continue;const p=armyPower(e);if(!best||p<bp){best=e;bp=p;}}return best;}
const HINTER_Q=[];
function hinterSelbst(x){try{while(HINTER_Q.length&&HINTER_Q[0].t<S.turn)HINTER_Q.shift();return!S.mp&&isHumanP(S.player)&&eschGeeignet(x,x.p);}catch(e){return false;}}
// Nach dem Rundenwechsel: Ein Feind zieht am Versteck vorbei
function hinterAngebot(weiter){const q=HINTER_Q.shift();if(!q){weiter();return;}const x=getArmy(q.x),e=getArmy(q.e);
  if(!x||!e||!x.units.length||!e.units.length||x.st!=='hinter'||S.over||!atWar(x.f,e.f)){hinterAngebot(weiter);return;}
  if(e.f===S.player){hinterErlitten(x,e,weiter);return;}
  const ap=armyPower(x)*ambushMul(x),dp=armyPower(e)*.85,[ot,oc]=oddsText(ap/Math.max(1,dp)),wald=feat(x.p).forest,c=CAP[e.p],zu=()=>{removeEmpty();refreshOwnership();refresh();hinterAngebot(weiter);};
  refresh();if(c)camTween={tx:c.x,tz:c.z+.5,d:7};try{AUDIO.sfx('march');}catch(er){}
  const seite=(a,t)=>`<div class="ags" style="--fc:${esc(FACTIONS[a.f].color)}"><div class="who"><span class="crest" style="${cst(a.f)}"></span>${esc(a.name)}</div><b class="agm">${zahl(armyMen(a))}</b><small>${t}</small></div>`;
  showModal(`${heroHtml(eraOf(ep())==='a'?'ev_feldherr':'ev_ueberfall',q.e,true)}<h2>Sie kommen die Straße entlang</h2><p>${esc(FACTIONS[e.f].name)} zieht ${wald?'durch den Wald':'durch die Hügel'} von ${esc(PROV_DEF[e.p].name)}, in langer Kolonne und ohne Vorhut. ${esc(genOf(x).n)} liegt mit seinen Männern im Unterholz. Noch hat euch niemand gesehen.</p><div class="ag">${seite(x,'Mann im Versteck')}<span class="agx">gegen</span>${seite(e,'Mann auf dem Marsch')}</div><p class="agt"><b style="color:${oc}">${ot}</b></p>`,
    [{label:'Ziehen lassen',fn:()=>zu()},{label:'Berechnen',fn:()=>{ambushBattle(x,e,ap,dp);zu();}},{label:'Selbst zuschlagen',cls:'primary',fn:()=>eschStart({a:x,ti:e.p,playerAttacker:true,hinter:{x,e},done:zu})}]);}
// v371: Der Spieler wird überfallen und entscheidet selbst (früher nur ausgewürfelt). Die Regeln, wann die KI lauert, sind unverändert
function vorhut(e){const g=genOf(e),cav=e.units.filter(u=>u.r==='cav').length/Math.max(1,e.units.length);return Math.min(.75,.1+cav*.9+(g.tr.includes('taktiker')||g.tr.includes('reiter')?.2:0));}
function hinterErlitten(x,e,weiter){const gw=Math.random()<vorhut(e),m0x=armyMen(x),m0e=armyMen(e),ap=armyPower(x)*(gw?1.05:ambushMul(x)),dp=armyPower(e)*(gw?1:.85),[ot,oc]=oddsText(dp/Math.max(1,ap)),wald=feat(x.p).forest,c=CAP[e.p],zu=()=>{removeEmpty();refreshOwnership();refresh();naZeigen(()=>hinterAngebot(weiter));};
  refresh();if(c)camTween={tx:c.x,tz:c.z+.5,d:7};try{AUDIO.sfx('horn');}catch(er){}
  const seite=(a,t)=>`<div class="ags" style="--fc:${esc(FACTIONS[a.f].color)}"><div class="who"><span class="crest" style="${cst(a.f)}"></span>${esc(a.name)}</div><b class="agm">${zahl(armyMen(a))}</b><small>${t}</small></div>`;
  const nachher=(gut,lx,le,txt)=>showModal(`${heroHtml(gut?'battle_win':'battle_lose',S.turn,true)}<h2>${txt[0]}</h2><p>${esc(txt[1])}</p><div class="stats"><div><span>Eigene Verluste</span><b>${zahl(le)}</b></div><div><span>Verluste des Feindes</span><b>${zahl(lx)}</b></div></div>`,[{label:'Weiter',cls:'primary',fn:zu}]);
  const aus=()=>{applyLoss(e,gw?.08:.16);applyLoss(x,.03);x.st=null;x.mp=0;e.mp=0;const zr=[...ADJ[e.p]].find(n=>!isSeaLink(e.p,n)&&isAct(n)&&S.prov[n].owner===e.f);if(zr!=null){e.p=zr;e.pos=null;}else if(S.prov[e.p].owner!==e.f&&S.prov[e.p].owner!==x.f)e.pos=null;const lx=Math.max(0,m0x-armyMen(x)),le=Math.max(0,m0e-armyMen(e));addLog(`${e.name} gerät bei ${PROV_DEF[x.p].name} in einen Hinterhalt von ${FACTIONS[x.f].name} und schlägt sich durch. Verluste ${le} Mann.`,true,'bad');removeEmpty();nachher(false,lx,le,['Durchgebrochen',`Die Wagen bleiben zurück, die Verwundeten auch. ${genOf(e).n} bringt den Rest heraus${zr!=null?`, zurück nach ${PROV_DEF[zr].name}`:''}.`]);};
  const wuerfel=()=>{const v=ambushBattle(x,e,ap,dp);nachher(!v.win,v.lx,v.le,v.win?['Die Straße gehört ihnen','Als es still wird, steht die Kolonne nicht mehr. Was noch laufen konnte, ist gelaufen.']:['Der Hinterhalt ist zerschlagen','Sie hatten mit einer Kolonne gerechnet und eine Schlachtreihe gefunden.']);};
  const B=[{label:'Durchbrechen',fn:aus},{label:'Berechnen',fn:wuerfel}];if(eschGeeignet(x,x.p))B.push({label:'Ring bilden und kämpfen',cls:'primary',fn:()=>eschStart({a:x,ti:e.p,playerAttacker:false,hinter:{x,e,uns:1,gw},done:zu})});
  showModal(`${heroHtml(eraOf(ep())==='a'?'ev_feldherr':'ev_ueberfall',x.id,true)}<h2>${gw?'Die Vorhut kommt im Galopp zurück':'Die Vögel sind verstummt'}</h2><p>${gw?`„${wald?'Im Wald':'Hinter den Hügeln'}, beide Seiten!“ Sie haben an der Straße bei ${esc(PROV_DEF[x.p].name)} auf euch gewartet. Es bleibt gerade genug Zeit, die Reihen zu schließen.`:`Dann das Horn, von links und von rechts. Feindliche Krieger brechen bei ${esc(PROV_DEF[x.p].name)} aus ${wald?'dem Wald':'den Hügeln'}, und deine Männer tragen die Schilde noch auf dem Rücken.`} ${esc(genOf(e).n)} braucht einen Befehl.</p><div class="ag">${seite(e,'Mann auf der Straße')}<span class="agx">gegen</span>${seite(x,'Mann im Hinterhalt')}</div><p class="agt"><b style="color:${oc}">${ot}</b><span>Durchbrechen kostet Männer und Zeit, aber das Heer bleibt bestehen.</span></p>`,B);}
function ambushRound(){const out=[];for(const x of S.armies.slice()){if(x.st!=='hinter'||!x.units.length||!S.armies.includes(x))continue;if(pter(x.p)==='plain'){x.st=null;continue;}
    const e=ambushTarget(x);if(!e)continue;const ap=armyPower(x)*ambushMul(x),dp=armyPower(e)*0.85;
    if(x.f===S.player&&hinterSelbst(x)){if(ap>=dp*.45&&!HINTER_Q.some(q=>q.e===e.id))HINTER_Q.push({x:x.id,e:e.id,t:S.turn});continue;}   // der Spieler entscheidet selbst, ob er zuschlägt
    if(ap<dp*0.95)continue;if(e.f===S.player&&!S.mp&&!S.scen){if(!HINTER_Q.some(q=>q.e===e.id))HINTER_Q.push({x:x.id,e:e.id,t:S.turn});continue;}out.push(ambushBattle(x,e,ap,dp));}
  removeEmpty();return out;}
function ambushBattle(x,e,ap,dp){const m0x=armyMen(x),m0e=armyMen(e);
  const ar=ap*rnd(0.85,1.15),dr=dp*rnd(0.85,1.15),win=ar>dr,r=win?dr/ar:ar/dr,wl=0.06+0.25*r,ll=0.45+0.35*(1-r);
  if(win){applyLoss(x,wl);applyLoss(e,ll);}else{applyLoss(x,ll);applyLoss(e,wl);}
  return ambushFolge(x,e,win,m0x,m0e);}
// Folgen eines Hinterhalts: gleich, ob ausgewürfelt oder selbst geschlagen
function ambushFolge(x,e,win,m0x,m0e){const where=e.p,forest=feat(x.p).forest>0;
  if(win){e.mp=0;if(e.st==='belagern')liftSiege(e);else clearStance(e);
    if(e.units.length&&S.prov[e.p].owner===x.f){const back=[...ADJ[e.p]].filter(n=>!isSeaLink(e.p,n)&&isAct(n)&&S.prov[n].owner!==x.f).sort((p,q)=>(S.prov[q].owner===e.f)-(S.prov[p].owner===e.f))[0];if(back!=null){e.p=back;e.pos=null;}}}
  x.st=null;x.mp=0;try{gainXP(x,win?60:25);genXP(x,win?70:30);genDeed(x,win?'w':'l');gainXP(e,win?20:40);genDeed(e,win?'l':'w');}catch(er){}try{armyWarHook(x,e.f,[e],win,{});}catch(er){}
  const lx=Math.max(0,m0x-armyMen(x)),le=Math.max(0,m0e-armyMen(e)),pn=PROV_DEF[where].name,wo=forest?'im Wald bei':'in den Hügeln bei';
  if(x.f===S.player){addLog(win?`Hinterhalt ${wo} ${pn}: ${x.name} überfällt ein Heer von ${FACTIONS[e.f].name}. Feind −${le} Mann, eigene Verluste ${lx}.`:`Hinterhalt ${wo} ${pn} misslingt: ${x.name} verliert ${lx} Mann, der Feind ${le}.`,true,win?'good':'bad');if(win)try{chronAdd('win',`Hinterhalt ${wo} ${pn}`);}catch(er){}}
  else if(e.f===S.player)addLog(win?`Hinterhalt! ${FACTIONS[x.f].name} überfällt ${e.name} ${wo} ${pn}. Verluste ${le} Mann${e.units.length?', das Heer weicht zurück':''}.`:`${e.name} schlägt einen Hinterhalt von ${FACTIONS[x.f].name} ${wo} ${pn} zurück. Verluste ${le} Mann, Feind −${lx}.`,true,win?'bad':'good');
  return{win,x:x.f,e:e.f,lx,le,p:where};}
// Abnutzung
function attritionOf(a){const d=PROV_DEF[a.p],P=S.prov[a.p],F=feat(a.p),why=[];let r=0;
  if(aridAt(d.lon,d.lat)>0.72&&!F.river&&!(P.owner===a.f&&P.b.port)&&!(P.b.karawanserei>0&&(P.owner===a.f||isAlly(a.f,P.owner)))){r+=0.04;why.push('Wüste');}
  if(Math.abs(d.lat)>60){r+=0.02;why.push('Kälte');}
  const E=S.fac[a.f].eco;if(P.owner===a.f&&E&&(E.isoFr&&E.isoFr[a.p]!=null?E.isoFr[a.p]:E.foodR)<0.8){r+=0.03;why.push('Hunger');}
  if(season()===3&&d.lat>44&&P.owner!==a.f&&!(isAlly(a.f,P.owner))){r+=0.03;why.push('Winter');}
  if(gwLv(a.p)>=3&&P.owner!==a.f&&atWar(a.f,P.owner)){r+=0.03;why.push('Grenzfestung');}
  if(a.st==='gewalt'){r+=0.03;why.push('Gewaltmarsch');}
  if(a.st==='belagern'){r+=0.02;why.push('Seuchen im Lager');}
  try{r=amkAttr(a,r);}catch(e){}
  if(a.f==='horde')r*=0.5;if(r>0&&a.st!=='gewalt'&&fluNachschub(a))r*=0.5;
  if(r>0&&a.units&&genFx(a,'attr')){r*=1+genFx(a,'attr');}
  return{r,why};}
function attritionRound(){const rep=[];for(const a of S.armies){const{r,why}=attritionOf(a);if(r<=0)continue;let lost=0;
  for(const u of a.units){const mx=unitStat(a.f,u.r,u.v).men,b=u.men;u.men=Math.round(u.men*(1-r));if(u.men<mx*0.18)u.men=0;lost+=b-u.men;}
  a.units=a.units.filter(u=>u.men>0);if(a.f===S.player&&lost>0)rep.push(`${a.name} −${lost} (${why.join(', ')})`);}
  removeEmpty();if(rep.length)addLog(`Abnutzung: ${rep.join(' · ')}.`,true,'bad');
  for(const a of S.armies)if(a.st==='gewalt')a.st=null;}

