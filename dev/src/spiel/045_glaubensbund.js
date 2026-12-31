// ===== Glaubensbund: Vertrag nur zwischen Reichen gleichen Staatsglaubens (Vorstufe zum Bündnis) =====
// Wirkung: Beziehung +6. Wird ein Partner angegriffen, kann er den Bund um Hilfe bitten: Goldhilfe (kein Kriegseintritt). Endet bei Krieg, Bündnis oder Glaubenswechsel.
const GB_HELP_CD=10;
function gbHelpAmt(){return Math.round(80*EPOCH_COST[ep()]);}
function isGB(a,b){if(!S||a===b||!S.fac[a]||!S.fac[b])return false;const d=S.dip[dkey(a,b)];if(!d||!d.gb)return false;if(d.st!=='peace'){return false;}const ra=facRel(a);return!!ra&&ra===facRel(b);}
function gbPartners(f){return rivals(f).filter(x=>alive(x)&&isGB(f,x));}
function gbCan(a,b){if(a==='horde'||b==='horde')return{ok:false,why:'Nicht möglich.'};const d=dip(a,b),ra=facRel(a),rb=facRel(b);
  if(!ra||ra!==rb)return{ok:false,why:'Nur zwischen Reichen gleichen Staatsglaubens.'};try{const nf=nemF();if(nf&&(a===nf||b===nf)&&(a===S.player||b===S.player))return{ok:false,why:'Mit dem Erzfeind gibt es keinen Bund.'};}catch(e){}if(d.st==='war')return{ok:false,why:'Ihr seid im Krieg.'};if(d.st==='ally')return{ok:false,why:'Ihr seid schon verbündet.'};if(d.gb)return{ok:false,why:'Der Glaubensbund besteht schon.'};return{ok:true};}
function makeGB(a,b){const c=gbCan(a,b);if(!c.ok)return false;const d=dip(a,b);d.gb=S.turn+1;relAdd(a,b,2,'Glaubensbund geschlossen');const pl=a===S.player||b===S.player;
  addLog(`${FACTIONS[a].name} und ${FACTIONS[b].name} schließen einen Glaubensbund (${relName(facRel(a))}).`,pl,'good');if(pl)try{chronAdd('ally',`Glaubensbund mit ${FACTIONS[a===S.player?b:a].name}`);}catch(e){}return true;}
function endGB(a,b,why){const d=S.dip[dkey(a,b)];if(!d||!d.gb)return;d.gb=0;d.gbAsk=null;const pl=a===S.player||b===S.player;if(pl&&why)addLog(`Der Glaubensbund zwischen ${FACTIONS[a].name} und ${FACTIONS[b].name} endet: ${why}.`,true,'info');}
// Aufräumen (jede Runde): Krieg, Bündnis oder Glaubenswechsel beenden den Bund
function gbRound(){if(!S||!S.dip)return;for(const k in S.dip){const d=S.dip[k];if(!d||!d.gb)continue;const ab=k.split('|');if(ab.length!==2){continue;}const[a,b]=ab;
  if(!S.fac[a]||!S.fac[b]||!alive(a)||!alive(b)){d.gb=0;continue;}if(d.st==='war')endGB(a,b,'Krieg zwischen den Partnern');else if(d.st==='ally')endGB(a,b,'aus dem Glaubensbund wurde ein Bündnis');else if(facRel(a)!==facRel(b))endGB(a,b,'die Partner haben nicht mehr denselben Glauben');}}
// Hilfe aus dem Bund: Partner c entscheidet über Goldhilfe für den Angegriffenen v (Feind e)
function gbHelpEval(c,v){const amt=gbHelpAmt(),r=relation(c,v);if(S.fac[c].gold<amt*1.5)return{ok:false,why:`${FACTIONS[c].name} hat selbst zu wenig Gold.`};if(r<5)return{ok:false,why:`Die Beziehung reicht nicht (${fmtNum(r)}, nötig 5).`};return{ok:true,amt};}
function gbHelpGive(c,v,e,amt){amt=Math.min(amt,Math.max(0,Math.floor(S.fac[c].gold)));if(amt<=0)return false;S.fac[c].gold-=amt;S.fac[v].gold+=amt;relAdd(v,c,5,'Hilfe des Glaubensbunds');wgAdd(v,c,'hilfe');
  addLog(`${FACTIONS[c].name} schickt ${FACTIONS[v].name} ${amt} Gold Hilfe im Krieg gegen ${FACTIONS[e].name} (Glaubensbund).`,c===S.player||v===S.player,c===S.player?'info':'good');return true;}
function gbHelpRefuse(c,v,e){relAdd(v,c,-8,'Hilfe im Glaubensbund verweigert');if(c===S.player||v===S.player)addLog(`${FACTIONS[c].name} verweigert ${FACTIONS[v].name} die Hilfe des Glaubensbunds gegen ${FACTIONS[e].name}.`,true,v===S.player?'bad':'info');}
// v ruft Partner c gegen e um Hilfe. Rückgabe {ok,t}
function gbAsk(v,c,e){const d=dip(v,c);if(!isGB(v,c))return{ok:false,t:'Kein Glaubensbund.'};if(!atWar(v,e))return{ok:false,t:'Kein Krieg.'};if(d.gbAsk!=null&&S.turn-d.gbAsk<GB_HELP_CD)return{ok:false,t:`Der Bund wurde vor kurzem schon gerufen (wieder in ${GB_HELP_CD-(S.turn-d.gbAsk)} Runden).`};
  d.gbAsk=S.turn;const amt=gbHelpAmt();
  if(isHumanP(c)){S.props.push({from:v,to:c,type:'gbhelp',e,amt});return{ok:true,t:`Bitte an ${FACTIONS[c].name} gesendet.`};}
  const r=gbHelpEval(c,v);if(r.ok&&Math.random()<0.85){gbHelpGive(c,v,e,r.amt);return{ok:true,t:`${FACTIONS[c].name} schickt ${r.amt} Gold Hilfe.`};}
  gbHelpRefuse(c,v,e);return{ok:false,t:`${FACTIONS[c].name} lehnt ab. ${r.ok?'Man will sich aus dem Krieg heraushalten.':r.why} Beziehung −8.`};}
// Angriff: KI-Opfer rufen ihren Bund automatisch (höchstens 2 Partner)
function gbOnWar(a,b){try{if(isHumanP(b)){if(b===S.player){const P=gbPartners(b).filter(c=>c!==a&&!atWar(c,a));if(P.length)addLog(`Dein Glaubensbund mit ${P.map(c=>FACTIONS[c].name).join(', ')} kann dir gegen ${FACTIONS[a].name} mit Gold helfen: Bitte über die Diplomatie.`,true,'info');}return;}for(const c of gbPartners(b).slice(0,2)){if(c===a||atWar(c,a)||isAlly(c,b))continue;gbAsk(b,c,a);}}catch(e){console.warn('Glaubensbund',e);}}
function setTrade(a,b,on){if(on&&(a==='horde'||b==='horde'))return;if(on&&embargoBetween(a,b))return;const d=dip(a,b);d.trade=on;if(on){relAdd(a,b,5,'Handelsvertrag');d.tEnd=S.turn+TRADE_TERM;}addLog(`${FACTIONS[a].name} und ${FACTIONS[b].name} ${on?'schließen ein Handelsabkommen':'beenden ihren Handel'}.`,a===S.player||b===S.player,on?'good':'info');}
function tradeIncome(f){const kl=kontorLv(f),base=rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war'&&!robbed(f,x)).reduce((s,x)=>s+8+3*kl+techBonus(f,'trade')+2*Math.min(provsOf(f).length,provsOf(x).length)+3*((dip(f,x).rlv||1)-1)+2*(dip(f,x).tlv||0),0);return Math.round(base*(1-Math.min(0.45,0.15*embargoesOn(f))));}
function vassalTribute(v){return Math.round(provsOf(v).reduce((s,pi)=>s+provIncome(pi),0)*0.25);}
// Tribut in drei Formen: Tribut aus Verträgen (d.trib), Vasallenabgabe (d.vas), Tributgesandtschaft (Asien, d.tri: der Tributstaat erhält Gegengeschenke)
function tributeParts(f){const o={dip:0,vas:0,tri:0};const I=EPOCH_INC[ep()];for(const x of rivals(f)){const d=dip(f,x),t=d.trib;if(d.vas){if(d.vas===f)o.vas-=vassalTribute(f);else o.vas+=vassalTribute(x);}
    if(d.tri&&d.st!=='war'&&alive(x)){if(d.tri===f)o.tri+=Math.round(1*I);else if(d.tri===x)o.tri+=Math.round(2*I);}
    if(!t)continue;if(t.from===f)o.dip-=t.amt;if(t.to===f)o.dip+=t.amt;}return o;}
function tributeNet(f){const o=tributeParts(f);return o.dip+o.vas+o.tri;}
// ===== Handel als Machtmittel =====
const TRADE_TERM=20;
// Laufzeit: Verträge enden nach 20 Runden. Bei Beziehung ab 0 und ohne Krieg verlängern sie sich, jede Verlängerung macht die Partner vertrauter (+2 Gold, höchstens +6).
function tradeTerms(){for(const k in S.dip){const d=S.dip[k];if(!d.trade)continue;if(d.tEnd==null){d.tEnd=S.turn+TRADE_TERM;continue;}if(S.turn<d.tEnd)continue;
    const[a,b]=k.split('|');if(!S.fac[a]||!S.fac[b])continue;const me=a===S.player||b===S.player,o=a===S.player?b:a;
    if(d.st!=='war'&&relation(a,b)>=0&&!embargoBetween(a,b)){d.tEnd=S.turn+TRADE_TERM;d.tlv=Math.min(3,(d.tlv||0)+1);if(me)addLog(`Der Handelsvertrag mit ${FACTIONS[o].name} verlängert sich um ${TRADE_TERM} Runden. Bewährte Partner: +${2*d.tlv} Gold je Runde.`,true,'good');}
    else{d.trade=false;d.tlv=0;if(me)addLog(`Der Handelsvertrag mit ${FACTIONS[o].name} ist ausgelaufen. Die Beziehung war zu schlecht für eine Verlängerung.`,true,'bad');}}}
// Embargo: kein Handel, das Ziel verliert je Embargo 15 % seiner Handelseinnahmen (höchstens 45 %) und 5 % Verkaufserlös
function embargoBetween(a,b){const d=dip(a,b);return!!(d.emb2&&(d.emb2.by===a||d.emb2.by===b));}
function embargoesOn(t){let n=0;for(const x of rivals(t)){const d=dip(t,x);if(d.emb2&&d.emb2.by===x)n++;}return n;}
function setEmbargo(a,b,on){const d=dip(a,b);if(on){d.emb2={by:a,t:S.turn};if(d.trade){d.trade=false;d.tlv=0;}relAdd(a,b,-15,'Embargo');if(a===S.player||b===S.player)addLog(`${FACTIONS[a].name} verhängt ein Embargo gegen ${FACTIONS[b].name}.`,true,a===S.player?'info':'bad');}
  else if(d.emb2&&d.emb2.by===a){d.emb2=null;d.rel+=5;if(a===S.player||b===S.player)addLog(`${FACTIONS[a].name} hebt das Embargo gegen ${FACTIONS[b].name} auf.`,true,'info');}}
function aiEmbargo(f){if(f==='horde')return;for(const x of rivals(f)){if(x==='horde'||!alive(x)||atWar(f,x))continue;const d=dip(f,x);
    if(d.emb2&&d.emb2.by===f){if(relation(f,x)>-20&&Math.random()<0.25)setEmbargo(f,x,false);continue;}
    const human=isHumanP(x);if(relation(f,x)>(human?-60:-45)||Math.random()>(human?0.04:0.08))continue;if(human&&S.turn<dif().grace+10)continue;setEmbargo(f,x,true);}}
// Monopole auf Fernwaren: Wer 60 % der Weltproduktion hält, erhält eine Monopolrente und treibt den Preis
function monoRound(){const M=S.mono||(S.mono={}),old=Object.assign({},M);for(const g of GKEYS){if(!GOODS[g].fern)continue;let tot=0,best=null,bv=0;
    for(const f of PLAYABLE){const E=S.fac[f]&&S.fac[f].eco;if(!alive(f)||!E)continue;const v=E.prod[g]||0;tot+=v;if(v>bv){bv=v;best=f;}}
    if(tot>=1.5&&bv/tot>=0.6){M[g]={f:best,share:bv/tot,amt:bv};if(S.prices&&S.prices[g])S.prices[g]=Math.min(2.5,S.prices[g]*1.3);}else delete M[g];
    const me=S.player,was=old[g]&&old[g].f,now=M[g]&&M[g].f;if(was!==now&&me&&(was===me||now===me))addLog(now===me?`Monopol auf ${GOODS[g].n}: Du hältst ${Math.round(M[g].share*100)} % der Erzeugung. Der Preis steigt, du erhältst eine Monopolrente.`:`Dein Monopol auf ${GOODS[g].n} ist verloren.`,true,now===me?'good':'bad');}}
function monoIncome(f){let s=0;for(const g in S.mono||{}){const m=S.mono[g];if(m.f===f)s+=m.amt*priceOf(g)*0.6*EPOCH_INC[ep()];}return Math.round(s);}
// Zunftprivilegien: verstärken ein Zunftzentrum (+25 % Erzeugung, +3 Gold Abgabe), kosten aber Ordnung −0,5 in der Region
function privsOf(f){const F=S.fac[f];return F.priv||(F.priv={});}
function privMax(f){return 1+Math.floor(provsOf(f).length/10);}
function privCount(f){return Object.values(privsOf(f)).reduce((s,o)=>s+Object.keys(o).length,0);}
function hasPriv(f,reg,k){const P=privsOf(f);return!!(P[reg]&&P[reg][k]);}
function setPriv(f,reg,k,on){const P=privsOf(f);if(on){if(privCount(f)>=privMax(f))return false;P[reg]=P[reg]||{};P[reg][k]=true;if(f===S.player)addLog(`Zunftprivileg für ${bName(k)} in ${REG[reg].name}: Erzeugung +25 %, Abgabe +3 Gold, Ordnung −0,5 in der Provinz.`,true,'good');return true;}
  if(P[reg]){delete P[reg][k];if(!Object.keys(P[reg]).length)delete P[reg];}S.fac[f].privRev=S.turn+5;S.fac[f].privRevReg=reg;if(f===S.player)addLog(`Zunftprivileg in ${REG[reg].name} entzogen. Die Zunft murrt: Ordnung −1 in der Provinz für 5 Runden.`,true,'bad');return true;}
function privIncome(f){return Math.round(privCount(f)*3*EPOCH_INC[ep()]);}
function aiPriv(f){if(f==='horde'||Math.random()>0.1||S.fac[f].gold<500||privCount(f)>=privMax(f))return;const C=S.fac[f].cen||{};for(const r in C)for(const k in C[r]){if(!hasPriv(f,r,k)){setPriv(f,r,k,true);return;}}}
// ===== Handelswege im Feld =====
// Räuber und Piraten: unbewachte Wege mit Unruhe, feindlichen Heeren oder Flotten werden überfallen. Geleitschutz halbiert die Gefahr.
function escCost(a,b){return Math.round(8*(dip(a,b).rlv||1)*EPOCH_INC[ep()]);}
function routeDanger(a,b){const p=routePath(a,b);if(!p)return{d:0,why:[]};let d=0.03,why=[];const foes=new Set(rivals(a).filter(x=>atWar(a,x)).concat(rivals(b).filter(x=>atWar(b,x))));let sea=0,unr=0,arm=0,fl=0;
  for(let i=0;i<p.length;i++){const pi=p[i],P=S.prov[pi];if(provOrder(pi)<0||P.rebel)unr++;if([pi,...ADJ[pi]].some(q=>armiesAt(q).some(x=>foes.has(x.f)||x.f==='horde')))arm++;
    if(i>0&&isSeaLink(p[i-1],pi)){sea++;const h=fleetSeaPos(pi);if((S.fleets||[]).some(o=>foes.has(o.f)&&o.x!=null&&Math.hypot(o.x-h.x,o.z-h.z)<3))fl++;}}
  {const w=meerWeg(a,b,p);sea=Math.max(0,sea-w.sicher);if(w.sicher&&!sea)fl=0;fl+=w.feind;}
  if(unr){d+=0.05*Math.min(3,unr);why.push('Unruhe am Weg');}if(arm){d+=0.08*Math.min(3,arm);why.push('feindliche Heere');}if(sea){d+=0.02*Math.min(4,sea);why.push('Piraten auf See');}if(fl){d+=0.1*Math.min(2,fl);why.push('feindliche Flotten');}
  if(ep()===1){d+=0.03;}const rl=Math.max(...p.map(pi=>S.prov[pi].owner===a||S.prov[pi].owner===b?roadLv(pi):0));d*=1-0.12*rl;
  const D=dip(a,b);if(D.esc&&(D.esc===a||D.esc===b))d*=0.5;return{d:Math.min(0.6,d),why};}
function robRound(){for(const k in S.dip){const d=S.dip[k];if(!d.trade||d.st==='war')continue;const[a,b]=k.split('|');if(!alive(a)||!alive(b))continue;
    if(d.esc){const pay=d.esc,c=escCost(a,b);if(S.fac[pay].gold>=c)S.fac[pay].gold-=c;else{d.esc=null;if(pay===S.player)addLog(`Kein Gold für den Geleitschutz nach ${FACTIONS[pay===a?b:a].name}. Er wird eingestellt.`,true,'bad');}}
    const R=routeDanger(a,b);if(Math.random()>=R.d)continue;d.robT=S.turn;d.robN=(d.robN||0)+1;
    if(a===S.player||b===S.player){const o=a===S.player?b:a;addLog(`Überfall auf die Handelsroute nach ${FACTIONS[o].name}${R.why.length?' ('+R.why.join(', ')+')':''}: Diese Runde gehen Handelsgewinn und Importe auf dieser Route verloren.`,true,'bad');TRSIG='';}}}
function robbed(a,b){return dip(a,b).robT===S.turn;}
// Handelsposten im Ausland: bei einem Handelspartner, +6 Gold je Runde, Route trägt mehr. Verloren bei Krieg.
function postsOf(f){const F=S.fac[f];return F.posts||(F.posts=[]);}
function postCost(){return Math.round(180*EPOCH_COST[ep()]);}
function postMax(f){return 1+kontorLv(f);}
function canPost(f,pi){const o=S.prov[pi].owner;if(o===f||o==='frei'||o==='horde')return{ok:false,why:'Nur bei fremden Reichen'};const d=dip(f,o);if(!d.trade||d.st==='war')return{ok:false,why:'Braucht ein Handelsabkommen'};
  if(!feat(pi).coast&&!PROV_DEF[pi].cap&&lvlOf(pi)<3)return{ok:false,why:'Nur in Hafen- oder Großstädten'};if(postsOf(f).some(x=>x.pi===pi))return{ok:false,why:'Schon vorhanden'};if(postsOf(f).filter(x=>S.prov[x.pi].owner===o).length)return{ok:false,why:'Ein Posten je Partner'};
  if(postsOf(f).length>=postMax(f))return{ok:false,why:`Höchstens ${postMax(f)} Posten (mehr mit Handelskontor)`};if(S.fac[f].gold<postCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:postCost()};}
function postSite(f,pi){if(!S||!f||!isAct(pi))return false;const o=S.prov[pi].owner;if(o===f||o==='frei'||o==='horde')return false;const d=dip(f,o);if(!d.trade||d.st==='war')return false;
  if(!feat(pi).coast&&!PROV_DEF[pi].cap&&lvlOf(pi)<3)return false;return!postsOf(f).some(x=>S.prov[x.pi].owner===o);}
function postSites(f){const out=[];for(let pi=0;pi<S.prov.length;pi++)if(isKnown(pi)&&postSite(f,pi))out.push(pi);return out;}
function addPost(f,pi){const c=canPost(f,pi);if(!c.ok)return false;S.fac[f].gold-=c.cost;postsOf(f).push({pi,o:S.prov[pi].owner,t:S.turn});relAdd(f,S.prov[pi].owner,(5),'Handelsposten');if(f===S.player)addLog(`Handelsposten in ${PROV_DEF[pi].city} gegründet: +${postInc()} Gold je Runde, die Route nach ${FACTIONS[S.prov[pi].owner].name} trägt mehr.`,true,'good');return true;}
function postInc(){return Math.round(6*EPOCH_INC[ep()]);}
function postRound(f){const L=postsOf(f);for(const x of L.slice()){const o=S.prov[x.pi].owner;if(o===f||o==='frei'||atWar(f,o)||!dip(f,o).trade){L.splice(L.indexOf(x),1);if(f===S.player)addLog(`Der Handelsposten in ${PROV_DEF[x.pi].city} ist verloren${atWar(f,o)?': Krieg':''}.`,true,'bad');}}}
function postIncome(f){return postsOf(f).filter(x=>!robbed(f,S.prov[x.pi].owner)).length*postInc();}
function hasPostWith(f,x){return postsOf(f).some(p=>S.prov[p.pi].owner===x);}
// Kredite an KI-Reiche: mit eigener Bank, Rückzahlung über 10 Runden mit 15 % Zins; im Krieg oder bei Pleite fällt die Rate aus
function lendOk(f,x){if(!provsOf(f).some(pi=>S.prov[pi].b.bank>0))return{ok:false,why:'Braucht eine eigene Bank'};if(atWar(f,x))return{ok:false,why:'Krieg'};if((S.fac[f].lent||[]).some(l=>l.x===x))return{ok:false,why:'Läuft bereits ein Kredit'};return{ok:true};}
function lendAmt(){return Math.round(400*EPOCH_COST[ep()]);}
function lend(f,x){const c=lendOk(f,x),amt=lendAmt();if(!c.ok||S.fac[f].gold<amt)return false;S.fac[f].gold-=amt;S.fac[x].gold+=amt;const F=S.fac[f];F.lent=F.lent||[];F.lent.push({x,pay:Math.round(amt*1.15/10),left:10,miss:0});relAdd(f,x,(10),'Kredit gewährt');if(f===S.player)addLog(`Kredit an ${FACTIONS[x].name}: ${amt} Gold, zurück in 10 Raten zu ${Math.round(amt*1.15/10)} Gold.`,true,'good');return true;}
function lendRound(f){const F=S.fac[f];if(!F.lent||!F.lent.length){F.lentGot=0;return 0;}let got=0;for(const l of F.lent.slice()){const X=S.fac[l.x];if(!X||!X.alive||atWar(f,l.x)){F.lent.splice(F.lent.indexOf(l),1);if(f===S.player)addLog(`Der Kredit an ${FACTIONS[l.x].name} ist verloren${atWar(f,l.x)?': Krieg':''}.`,true,'bad');continue;}
    if(X.gold>=l.pay){X.gold-=l.pay;got+=l.pay;l.left--;}else{l.miss++;relAdd(f,l.x,-(3),'Kreditrate ausgefallen');if(f===S.player)addLog(`${FACTIONS[l.x].name} kann die Rate nicht zahlen.`,true,'bad');if(l.miss>=3){F.lent.splice(F.lent.indexOf(l),1);if(f===S.player)addLog(`${FACTIONS[l.x].name} ist zahlungsunfähig, der Rest des Kredits ist verloren.`,true,'bad');continue;}}
    if(l.left<=0){F.lent.splice(F.lent.indexOf(l),1);if(f===S.player)addLog(`${FACTIONS[l.x].name} hat den Kredit vollständig zurückgezahlt.`,true,'good');}}F.lentGot=got;return got;}
function lendIncome(f){return S.fac[f].lentGot||0;}

// ===== Kirche, Adel und große Politik (Phase 7) =====
// Kirche: Gunst des Papstes für katholische Reiche im Mittelalter und in der Frühen Neuzeit
const KATH=r=>r==='christ';
let KSH={},KSHT=-1;function kathShare(f){if(KSHT!==S.turn){KSH={};KSHT=S.turn;}if(!(f in KSH)){const L=provsOf(f);KSH[f]=L.length?L.filter(pi=>KATH(S.prov[pi].rel)).length/L.length:0;}return KSH[f];}
function kirOn(f){return!!(S&&f&&f!=='horde'&&f!=='frei'&&S.fac[f]&&S.fac[f].alive&&(ep()===2||ep()===3)&&KATH(facRel(f))&&kathShare(f)>=0.5);}
// Wer Rom hält, ist der Heilige Stuhl: kein Bann, volle Gunst
function papal(f){const pi=PI.latium;return pi!=null&&S.prov[pi].owner===f;}
function pietyOf(f){const F=S.fac[f];if(F.piety==null)F.piety=50;return F.piety;}
function banned(f){return!!(S&&S.fac[f]&&S.fac[f].bann>S.turn);}
function kirParts(f){const own=provsOf(f),n=Math.max(1,own.length),F=S.fac[f],L=[];
  const t=own.reduce((s,pi)=>s+(S.prov[pi].b.temple?1:0)+(S.prov[pi].b.kloster?1:0),0);
  L.push(['Grundwert',-0.6]);L.push(['Kirchen und Klöster',Math.round(Math.min(1.5,t/n*1.5)*10)/10]);
  if(F.tithe)L.push(['Zehnt an Rom',1.5]);if(ordenOn(f))L.push(['Ritterorden',0.5]);
  if(S.crusade&&S.crusade.mem&&S.crusade.mem[f])L.push(['Kreuzzug',1]);
  const agg=rivals(f).filter(x=>atWar(f,x)&&kirOn(x)&&!banned(x)&&S.cbAgg&&S.cbAgg[x+'<'+f]&&S.turn-S.cbAgg[x+'<'+f].t<25).length;if(agg)L.push(['Angriff auf Glaubensbrüder',-1.2*agg]);
  const her=own.filter(pi=>S.prov[pi].rel&&!KATH(S.prov[pi].rel)).length;if(her)L.push(['Andersgläubige im Reich',-Math.round(Math.min(1,her/n*1.5)*10)/10]);
  if(banned(f))L.push(['Kirchenbann',-0.5]);return L;}
function kirCost(f,tax){const F=S.fac[f];return(F&&F.tithe&&kirOn(f)?Math.round(tax*0.05):0)+ordenUpk(f)+headCost(f,tax);}
function excommunicate(x,by){if(papal(x))return;const X=S.fac[x];X.bann=S.turn+12;X.piety=Math.max(0,pietyOf(x)-10);for(const y of PLAYABLE)if(y!==x&&alive(y)&&kirOn(y))relAdd(x,y,-20,'Kirchenbann');
  if(S.crusade&&S.crusade.mem)delete S.crusade.mem[x];
  addLog(`Der Papst belegt ${FACTIONS[x].name} mit dem Kirchenbann${by?` (auf Betreiben von ${FACTIONS[by].name})`:''}. Katholische Reiche dürfen es ohne Rufverlust angreifen.`,x===S.player||by===S.player||knows(x),x===S.player?'bad':'info');
  if(x===S.player)try{chronAdd('lost','Der Papst verhängt den Kirchenbann');}catch(e){}}
function bannCost(f,x){return S.cbAgg&&S.cbAgg[f+'<'+x]&&S.turn-S.cbAgg[f+'<'+x].t<25?20:30;}
function canBann(f,x){if(!kirOn(f)||!kirOn(x))return{ok:false,why:'Nur zwischen katholischen Reichen'};if(papal(x))return{ok:false,why:'Rom selbst kann nicht gebannt werden'};if(banned(f))return{ok:false,why:'Du stehst selbst unter dem Bann'};if(banned(x))return{ok:false,why:'Steht schon unter dem Bann'};
  const c=bannCost(f,x),pf=pietyOf(f),px=pietyOf(x);if(pf<c+20)return{ok:false,why:`Braucht Kirchengunst ${c+20}`};if(c===30&&px>pf-25)return{ok:false,why:'Der Papst sieht keinen Grund (Gunst zu nah an deiner)'};return{ok:true,cost:c};}
function askBann(f,x){const c=canBann(f,x);if(!c.ok)return false;S.fac[f].piety-=c.cost;excommunicate(x,f);return true;}
function penanceCost(){return Math.round(250*G());}
function penance(f){const F=S.fac[f];if(!banned(f)||F.gold<penanceCost())return false;F.gold-=penanceCost();F.bann=0;F.piety=Math.min(100,pietyOf(f)+15);if(f===S.player)addLog('Bußgang nach Rom: Der Papst hebt den Kirchenbann auf.',true,'good');return true;}
function kirRound(f){if(!kirOn(f))return;const F=S.fac[f];pietyOf(f);const v=kirParts(f).reduce((s,x)=>s+x[1],0);F.piety=clamp(Math.round((F.piety+v)*10)/10,0,100);if(papal(f)){F.piety=100;F.bann=0;}
  if(F.piety<=0&&!banned(f)){excommunicate(f,null);F.piety=15;}
  if(!isHumanP(f)){F.tithe=F.gold>900*G();if(banned(f)&&F.gold>penanceCost()*3)penance(f);
    if(!ordenOn(f)&&!F.orden&&Math.random()<0.03&&F.gold>ordenCost()*3){const pi=provsOf(f).find(p=>ordenOk(f,p).ok);if(pi!=null)foundOrden(f,pi);}
    if(F.piety>=70&&Math.random()<0.04){const x=rivals(f).find(y=>atWar(f,y)&&canBann(f,y).ok);if(x)askBann(f,x);}}}
// Kreuzzug: der Papst ruft gegen ein nichtchristliches Reich, Teilnehmer erhalten Angriff +15 % gegen das Ziel
function crCost(){return Math.round(150*G());}
function crusadeTarget(){let best=null,bs=-1;for(let i=0;i<S.prov.length;i++){const P=S.prov[i],o=P.owner;if(!isAct(i)||o==='frei'||o==='horde'||!alive(o))continue;const r=facRel(o);if(!r||['christ','ortho','evang','tewahedo'].includes(r)||KATH(P.rel))continue;
    const near=[...ADJ[i]].some(q=>kirOn(S.prov[q].owner));const hc=holyFor(PROV_DEF[i].id,'christ'),s=(PROV_DEF[i].id==='judaea'?10:0)+(hc?3:0)+(near?4:0)+PROV_DEF[i].tax/10+Math.random();if(s>bs&&(near||hc)){bs=s;best=i;}}return best;}
function crJoin(f){const C=S.crusade;if(!C||C.mem[f]||banned(f)||S.fac[f].gold<crCost())return false;S.fac[f].gold-=crCost();C.mem[f]=true;S.fac[f].piety=Math.min(100,pietyOf(f)+10);return true;}
function crusadeStart(){const t=crusadeTarget();if(t==null)return;const foe=S.prov[t].owner;S.crusade={ti:t,foe,t0:S.turn,until:S.turn+16,mem:{}};S.crLast=S.turn;
  for(const f of PLAYABLE)if(kirOn(f)&&!isHumanP(f)&&!banned(f)&&pietyOf(f)>=45&&S.fac[f].gold>=crCost()*2&&Math.random()<0.55)crJoin(f);
  addLog(`Der Papst ruft zum Kreuzzug gegen ${FACTIONS[foe].name}. Ziel ist ${PROV_DEF[t].city||PROV_DEF[t].name}.`,kirOn(S.player),'info');
  if(kirOn(S.player)&&!S.mp&&!banned(S.player))(S.kirQ=S.kirQ||[]).push({k:'kreuz'});}
function crusadeRound(){const C=S.crusade;
  if(!C){if(ep()===2&&S.turn-(S.crLast!=null?S.crLast:-99)>=22&&S.turn-(S.epochTurn||0)>=4&&Math.random()<0.12&&PLAYABLE.filter(kirOn).length>=2)crusadeStart();return;}
  if(ep()!==2&&ep()!==3){S.crusade=null;return;}
  const own=S.prov[C.ti].owner;
  if(C.mem[own]){for(const f in C.mem)if(alive(f))S.fac[f].piety=Math.min(100,pietyOf(f)+(f===own?25:10));S.fac[own].gold+=Math.round(300*G());addMod(own,'order',2,10,'Kreuzzug siegreich');
    addLog(`Der Kreuzzug ist siegreich: ${FACTIONS[own].name} nimmt ${PROV_DEF[C.ti].city||PROV_DEF[C.ti].name} ein.`,true,own===S.player?'good':'info');if(own===S.player)try{chronAdd('win',`Kreuzzug: ${PROV_DEF[C.ti].city} erobert`);}catch(e){}S.crusade=null;return;}
  if(own!==C.foe&&own!=='frei'&&!kirOn(own))C.foe=own;
  if(S.turn>=C.until||!alive(C.foe)||kirOn(own)){addLog(`Der Kreuzzug gegen ${FACTIONS[C.foe].name} endet ohne Sieg.`,!!C.mem[S.player],'info');S.crusade=null;}}
function kirAtt(a,ti){let m=hwAtt(a,ti);const P=S.prov[ti],C=S.crusade;if(C&&C.mem&&C.mem[a.f]&&P.owner===C.foe)m*=1.15;
  if(ordenOn(a.f)&&P.rel&&!['christ','ortho','evang','tewahedo'].includes(P.rel))m*=1.1;return m;}
// Inquisition: bekehrt eine andersgläubige Provinz schneller, kostet Ruhe und Menschen
function inqCost(){return Math.round(80*G());}
function canInq(f,pi){const P=S.prov[pi];if(!kirOn(f))return{ok:false,why:'Nur für katholische Reiche ab dem Mittelalter'};if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(KATH(P.rel))return{ok:false,why:'Schon katholisch'};
  if((P.inq||-99)+6>S.turn)return{ok:false,why:'Gerade erst durchgeführt'};if(pietyOf(f)<25)return{ok:false,why:'Braucht Gunst der Kirche 25'};if(S.fac[f].gold<inqCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function inquisition(f,pi){if(!canInq(f,pi).ok)return false;const P=S.prov[pi];S.fac[f].gold-=inqCost();P.inq=S.turn;P.rp=(P.rp||0)+50;P.unrest=Math.min(8,(P.unrest||0)+2);P.uw='Inquisition';P.pop=Math.max(0.4,P.pop*0.95);S.fac[f].piety=Math.min(100,pietyOf(f)+4);
  if(polOn(f)){const Q=polOf(f);Q.klerus=Math.min(100,Q.klerus+5);Q.buerger=Math.max(0,Q.buerger-3);}
  if(f===S.player)addLog(`Inquisition in ${PROV_DEF[pi].name}: Bekehrung +50 %, Unruhe +2, die Bevölkerung schrumpft.`,true,'info');return true;}
function inqHtml(pi){if(!S||S.prov[pi].owner!==S.player||!kirOn(S.player)||KATH(S.prov[pi].rel))return'';const c=canInq(S.player,pi);
  return`<div class="row"><button class="btn" data-act="inq"${c.ok?'':' disabled'}>✝ Inquisition · ${inqCost()} Gold</button></div><p class="note" style="margin:2px 0 0">${c.ok?'Bekehrung +50 %, Unruhe +2, Bevölkerung −5 %, Gunst der Kirche +4.':esc(c.why)}</p>`;}
// Ritterorden: ein Orden je christlichem Reich mit Sitz in einer Burg
const ORDEN_N=['Templerorden','Johanniterorden','Deutscher Orden','Orden von Calatrava','Orden von Santiago','Schwertbrüderorden','Lazarusorden'];
function ordenCost(){return Math.round(400*G());}
function ordenOn(f){const O=S&&S.fac[f]&&S.fac[f].orden;return!!(O&&S.prov[O.pi]&&S.prov[O.pi].owner===f&&(ep()===2||ep()===3));}
function ordenSeat(pi){const o=S&&S.prov[pi]&&S.prov[pi].owner;return!!(o&&o!=='frei'&&ordenOn(o)&&S.fac[o].orden.pi===pi);}
function ordenUpk(f){return ordenOn(f)?Math.round(10*EPOCH_INC[ep()]):0;}
function ordenOk(f,pi){if(ep()!==2&&ep()!==3)return{ok:false,why:'Nur im Mittelalter und in der Frühen Neuzeit'};if(!['christ','ortho'].includes(facRel(f)))return{ok:false,why:'Nur für christliche Reiche'};if(ordenOn(f))return{ok:false,why:'Dein Reich hat schon einen Orden'};
  const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(pKind(pi)!=='burg')return{ok:false,why:'Braucht eine Burg'};if(S.fac[f].gold<ordenCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function foundOrden(f,pi){if(!ordenOk(f,pi).ok)return false;const used=new Set(PLAYABLE.map(x=>S.fac[x]&&S.fac[x].orden&&S.fac[x].orden.n).filter(Boolean));const n=ORDEN_N.find(x=>!used.has(x))||'Ritterorden';
  S.fac[f].gold-=ordenCost();S.fac[f].orden={pi,n,t:S.turn};S.prov[pi].gar=Math.min(garMax(pi),S.prov[pi].gar+3);
  addLog(`${FACTIONS[f].name} gründet den ${n} mit Sitz in ${PROV_DEF[pi].city}.`,f===S.player||knows(f),f===S.player?'good':'info');if(f===S.player)try{chronAdd('hist',`Gründung des ${n} in ${PROV_DEF[pi].city}`);}catch(e){}return true;}
// Lehen: eine Provinz an einen Adligen vergeben
function satrapOf(f){return!!(S&&f&&f!=='frei'&&addonOn('ar')&&['persisch','arabisch','semitisch'].includes(facCul(f)));}

function fiefOn(pi){const P=S&&S.prov[pi];return!!(P&&P.fief&&ep()<=3&&(ep()>=1||satrapOf(P.owner)));}
function fiefsOf(f){return provsOf(f).filter(pi=>S.prov[pi].fief);}
function fiefMax(f){return Math.max(1,Math.floor(provsOf(f).length/4));}
function canFief(f,pi){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if((ep()<1&&!satrapOf(f))||ep()>3)return{ok:false,why:'Lehen gibt es von der Völkerwanderung bis zur Frühen Neuzeit'};if(isCapProv(pi))return{ok:false,why:'Nicht die Hauptstadt'};if(P.fief)return{ok:false,why:'Ist schon ein Lehen'};
  if(fiefsOf(f).length>=fiefMax(f))return{ok:false,why:`Höchstens ${fiefMax(f)} Lehen (ein Viertel deiner Orte)`};return{ok:true};}
function giveFief(f,pi){if(!canFief(f,pi).ok)return false;const P=S.prov[pi],n=cGiven(f,'m')||GEN_NAMES[ep()][Math.floor(Math.random()*20)];P.fief={n,t:S.turn};P.gar=Math.min(garMax(pi),Math.round(P.gar*1.3)+1);if(polOn(f))polOf(f).adel=Math.min(100,polOf(f).adel+6);
  if(f===S.player)addLog(`${PROV_DEF[pi].name} wird Lehen von ${n}. Steuern dort −40 %, Garnison +50 %, Ordnung +1.`,true,'info');return true;}
function satrapHtml(pi){const P=S.prov[pi];if(P.fief)return`<div class="row"><button class="btn" data-act="unfief">Satrap ${esc(P.fief.n)} absetzen</button></div><p class="note" style="margin:2px 0 0">Satrapie: Steuern −35 %, Garnison +50 %, Ordnung +1, keine Unruhe wegen fremder Kultur. Absetzen: Unruhe +2.</p>`;
  const c=canFief(S.player,pi);return`<div class="row"><button class="btn" data-act="fief"${c.ok?'':' disabled'}>Als Satrapie einrichten</button></div><p class="note" style="margin:2px 0 0">${c.ok?'Ein Satrap verwaltet den Ort halb selbständig: Steuern −35 %, Garnison +50 %, Ordnung +1, fremde Kultur stört nicht mehr.':esc(c.why)}</p>`;}
function revokeFief(f,pi){const P=S.prov[pi];if(P.owner!==f||!P.fief)return false;const n=P.fief.n;P.fief=null;P.unrest=Math.min(8,(P.unrest||0)+2);P.uw='Lehen entzogen';if(polOn(f))polOf(f).adel=Math.max(0,polOf(f).adel-10);if(f===S.player)addLog(`${n} verliert das Lehen ${PROV_DEF[pi].name}. Unruhe +2, der Adel ist verärgert.`,true,'bad');return true;}
function fiefRound(f){if(!polOn(f))return;const Q=polOf(f);if(Q.adel>20)return;for(const pi of fiefsOf(f)){if(Math.random()<0.04){const P=S.prov[pi];P.unrest=Math.min(8,(P.unrest||0)+2);P.uw='Unzufriedener Lehnsherr';addLog(`${P.fief.n}, Lehnsmann in ${PROV_DEF[pi].name}, verweigert die Gefolgschaft. Unruhe +2.`,true,'bad');}}}
function fiefHtml(pi){if(!S||S.prov[pi].owner!==S.player||(ep()<1&&!satrapOf(S.player))||ep()>3||isCapProv(pi))return'';const P=S.prov[pi];if(satrapOf(S.player))return satrapHtml(pi);
  if(P.fief)return`<div class="row"><button class="btn" data-act="unfief">Lehen von ${esc(P.fief.n)} einziehen</button></div><p class="note" style="margin:2px 0 0">Lehen: Steuern −40 %, Garnison +50 %, Ordnung +1, der Adel ist zufriedener. Einziehen: Unruhe +2, Adel −10.</p>`;
  const c=canFief(S.player,pi);return`<div class="row"><button class="btn" data-act="fief"${c.ok?'':' disabled'}>Als Lehen vergeben</button></div><p class="note" style="margin:2px 0 0">${c.ok?'Ein Adliger verwaltet den Ort: Steuern −40 %, Garnison +50 %, Ordnung +1, Adel +6 und stetig zufriedener.':esc(c.why)}</p>`;}
// Münzverschlechterung: schnelles Gold jetzt, Teuerung danach
function debaseOk(f){const F=S.fac[f];if((F.debT!=null?F.debT:-99)+15>S.turn)return{ok:false,why:`Erst in ${F.debT+15-S.turn} Runden wieder`};return{ok:true};}
function debaseInfo(f){const F=S.fac[f],n=(F.debT!=null&&S.turn-F.debT<=40?(F.debN||0):0)+1;return{gold:Math.round(income(f).tax*2),cut:Math.min(20,5*(1+n)),n};}
function debase(f){if(!debaseOk(f).ok)return 0;const F=S.fac[f],I=debaseInfo(f);F.gold+=I.gold;F.debT=S.turn;F.debN=I.n;addMod(f,'tax',-I.cut/100,15,'Teuerung nach Münzabwertung');addMod(f,'order',-1,12,'Münzabwertung');
  if(polOn(f))polOf(f).buerger=Math.max(0,polOf(f).buerger-15);if(f===S.player)addLog(`Die Münze wird abgewertet: +${I.gold} Gold sofort. Danach Steuern −${I.cut} % für 15 Runden und Ordnung −1 für 12 Runden.`,true,'info');return I.gold;}
// Gilden-Hauptsitz: ein Zunftzentrum wird Hauptsitz, sein Gewerbe erzeugt im ganzen Reich mehr
function ghqCost(){return Math.round(250*G());}
function canGhq(f,r,k){const F=S.fac[f],C=F.cen||{};if(!(C[r]&&C[r][k]))return{ok:false,why:'Kein Zunftzentrum'};if(F.ghq&&F.ghq.r===r&&F.ghq.k===k)return{ok:false,why:'Ist schon Hauptsitz'};if(F.ghq&&S.turn-F.ghq.t<15)return{ok:false,why:`Umzug erst in ${15-(S.turn-F.ghq.t)} Runden`};if(F.gold<ghqCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function setGhq(f,r,k){if(!canGhq(f,r,k).ok)return false;const F=S.fac[f];F.gold-=ghqCost();F.ghq={r,k,t:S.turn};if(f===S.player)addLog(`Gilden-Hauptsitz: ${bName(k)} in ${(REG[r]&&REG[r].name)||r}. Dort +20 %, im übrigen Reich +10 %.`,true,'good');return true;}
// Heiratsallianzen und Erbansprüche
function heirClaim(g){let best=null,bv=-999;for(const x of PLAYABLE){if(x===g||x==='horde'||!alive(x))continue;const D=dynOf(x),d=dip(x,g),tie=(D.ruler.sp&&D.ruler.sp.from===g)||(d.wed!=null&&S.turn-d.wed<=40);if(!tie)continue;const v=relation(g,x);if(v>bv){bv=v;best=x;}}return best;}
function inheritOk(x,g){return!isHumanP(g)&&!atWar(x,g)&&relation(g,x)>=40&&provsOf(g).length<=Math.max(2,Math.round(provsOf(x).length*0.6));}
function addClaim(x,g){const X=S.fac[x];X.claims=X.claims||{};X.claims[g]=S.turn+30;addLog(`Das Haus von ${FACTIONS[x].name} ist mit dem erloschenen Herrscherhaus von ${FACTIONS[g].name} verschwägert und erhebt Anspruch auf den Thron (Kriegsgrund für 30 Runden).`,x===S.player||g===S.player||knows(x),x===S.player?'good':g===S.player?'bad':'info');if(x===S.player)try{chronAdd('hist',`Erbanspruch auf ${FACTIONS[g].name}`);}catch(e){}}
function inheritRealm(x,g){const n=provsOf(g).length;for(const pi of provsOf(g)){const P=S.prov[pi];P[OWN()]=x;P.flip=S.turn;P.flipFrom=g;P.unrest=Math.max(P.unrest||0,1);P.fief=null;}
  for(const a of S.armies)if(a.f===g){a.f=x;a.st=null;a.sieg=null;a.camp=null;a.goal=null;a.fz=null;}for(const fl of S.fleets||[])if(fl.f===g)fl.f=x;
  if(S.sieges)for(const k of Object.keys(S.sieges))if(S.sieges[k].f===g)delete S.sieges[k];
  S.fac[x].gold+=Math.max(0,S.fac[g].gold);S.fac[g].gold=0;S.fac[g].alive=false;try{S.fac[g].dyn.ruler.age=30;}catch(e){}faithReset();
  addLog(`Erbfall: Das Herrscherhaus von ${FACTIONS[g].name} ist erloschen. ${FACTIONS[x].name} erbt das ganze Reich (${n} Orte).`,true,x===S.player?'good':'info');if(x===S.player)try{chronAdd('conq',`${FACTIONS[g].name} durch Erbfall gewonnen`);}catch(e){}}
function claimRound(){for(const f of PLAYABLE){const F=S.fac[f];if(!F||!F.claims)continue;for(const g in F.claims)if(F.claims[g]<=S.turn||!alive(g))delete F.claims[g];}}
// KI-Landungen gegen den Spieler: selten, nach der Schonfrist, nur gegen Provinzen ohne Spielerheer
function landVsHumanOk(f,x){return isHumanP(x)&&!shielded()&&(S.diff==null||S.diff>=1)&&S.turn-(S.landP!=null?S.landP:-99)>=12;}
// Ereignisse der Kirche (für den Spieler)
const KIR_EV={kreuz:{id:'kreuzzug',hist:true,ok:()=>!!S.crusade&&!S.crusade.mem[S.player],title:()=>'Aufruf zum Kreuzzug',text:()=>`Der Papst ruft die Fürsten der Christenheit zum Kreuzzug gegen ${FACTIONS[S.crusade.foe].name}. Ziel ist ${PROV_DEF[S.crusade.ti].city||PROV_DEF[S.crusade.ti].name}. Wer das Kreuz nimmt, kämpft 16 Runden lang mit dem Segen der Kirche.`,
  opts:[{label:'Das Kreuz nehmen',cost:()=>crCost(),desc:()=>`Gunst der Kirche +10, Angriff gegen ${FACTIONS[S.crusade.foe].name} +15 %, Kriegsgrund. Bei Erfolg: Gunst +25, ${Math.round(300*G())} Gold, Ordnung +2`,fx:f=>{S.fac[f].gold+=crCost();crJoin(f);}},
    {label:'Ablehnen',desc:()=>'Gunst der Kirche −10',fx:f=>{S.fac[f].piety=Math.max(0,pietyOf(f)-10);}}]}};
