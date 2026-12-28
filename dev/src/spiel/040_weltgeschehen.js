/* ===================== WELTGESCHEHEN: Seuchen, Naturgewalten, Hungersnöte, Krisen der späten Epochen ===================== */
const WELT_EPI=['Fieberseuche','Pest','Pest','Blattern','Cholera'];
const WELT_DIS={
  vulkan:{n:'Vulkanausbruch',img:'ev_feuer',pop:0.88,b:1,ord:-2,dur:6,txt:'Der Berg speit Feuer und Asche. Felder verschwinden unter grauem Staub, Dächer brechen unter der Last.',
    box:[[13.5,16.5,37,41.5],[-24.5,-13,63,66.8],[-104,-96,17,21],[-80,-66,-35,2],[95,125,-10,6],[128,146,30,44],[25,28,36,37.2]]},
  beben:{n:'Erdbeben',img:'ev_feuer',pop:0.9,b:1,ord:-2,dur:5,txt:'Die Erde bebt. Mauern stürzen ein, in den Gassen liegen Trümmer, und aus den Ruinen steigt Rauch.',
    box:[[19,30,35,42],[26,45,36,41.5],[44,62,26,38],[12,18,37,44.5],[34,37.5,30,37.5],[-10,-7,36.5,40],[129,146,30,44],[98,106,26,34],[-80,-66,-35,2],[-104,-96,15,21]]},
  flut:{n:'Große Flut',img:'welt_flut',pop:0.93,b:0,ord:-1,dur:4,harv:1,txt:'Der Fluss tritt über die Ufer. Dörfer stehen unter Wasser, Vieh ertrinkt, und die Ernte ist verloren.',
    box:[[3,8.5,51,54],[110,121,30,38],[85,92.5,21,27],[42,48.5,30,36.5],[8,13,44,46],[30,32,24,31.5],[-92,-89,29,35]]}};
function weltW(){return S.welt||(S.welt={inf:{},q:{},med:{},dis:{},fam:{},aut:{},sup:{},last:{},cd:{},ep:null,Q:[],hy:-1,ph:{}});}
const weltFixCost=()=>Math.round(70*G());
function weltOn(pi){const W=S&&S.welt;return W&&W.inf[pi]!=null&&W.ep&&S.turn-W.inf[pi]<6;}
// Ordnung je Provinz (in orderParts eingehängt)
function weltOrder(pi){const W=S&&S.welt,r=[];const P=S.prov[pi];
  if(W){const t=S.turn;if(weltOn(pi))r.push([(W.ep&&W.ep.n)||'Seuche',-1.5]);
    const d=W.dis[pi];if(d&&t-d.t<WELT_DIS[d.k].dur){const o=WELT_DIS[d.k].ord;r.push([WELT_DIS[d.k].n+(d.fix?' (Wiederaufbau)':''),d.fix?o/2:o]);}
    const fm=W.fam[PROV_DEF[pi].reg];if(fm&&t<fm.u&&!(fm.aid&&fm.aid[P.owner]))r.push(['Hungersnot',P.b.kornspeicher?-1:-2]);
    const a=W.aut[pi];if(a&&t<a.u)r.push(['Selbstverwaltung',2]);
    if(W.sup[pi]&&t<W.sup[pi])r.push(['Aufstand niedergeschlagen',-3]);}
  {const e=ep();if(e>=3&&lvlOf(pi)>=3)r.push(e===3?['Neue Ideen',-0.5]:['Ruf nach Freiheit',-1]);}
  return r;}
// Steuern je Provinz (in provIncome eingehängt)
function weltIncMul(pi){const W=S&&S.welt;if(!W)return 1;let m=1;const t=S.turn,a=W.aut[pi];if(a&&t<a.u)m*=0.5;if(weltOn(pi))m*=0.85;const fm=W.fam[PROV_DEF[pi].reg];if(fm&&t<fm.u&&!(fm.aid&&fm.aid[S.prov[pi].owner]))m*=0.9;return m;}
const weltMe=f=>f===S.player&&!S.mp&&alive(f);
function weltRound(){if(!S||S.scen)return;const W=weltW(),e=ep(),t=S.turn;
  try{weltEpi(W,e,t);}catch(er){console.warn('Seuche',er);}
  try{weltDis(W,e,t);}catch(er){console.warn('Naturgewalt',er);}
  try{weltFam(W,e,t);}catch(er){console.warn('Hungersnot',er);}
  if(e>=3)try{weltLate(W,e,t);}catch(er){console.warn('Krise',er);}
  for(const k in W.dis)if(t-W.dis[k].t>=WELT_DIS[W.dis[k].k].dur)delete W.dis[k];
  for(const k in W.aut)if(t>=W.aut[k].u)delete W.aut[k];
  for(const k in W.sup)if(t>=W.sup[k])delete W.sup[k];
  for(const k in W.q)if(t>=W.q[k])delete W.q[k];
  for(const k in W.med)if(t>=W.med[k])delete W.med[k];
  for(const k in W.fam)if(t>=W.fam[k].u)delete W.fam[k];
  if(W.Q.length>6)W.Q.splice(0,W.Q.length-6);}
// --- Seuche: springt von Provinz zu Provinz und über Häfen
function weltInfect(W,pi,t){W.inf[pi]=t;W.ep.cnt++;const P=S.prov[pi];P.plague=t;if(W.ep.nw){try{amkPoxHit(W,pi,t);}catch(e){console.warn('Amerika Seuche',e);}return;}const o=P.owner;if(o==='frei'||o==='horde'||!S.fac[o])return;
  W.ep.fac=W.ep.fac||{};if(W.ep.fac[o])return;W.ep.fac[o]=1;
  if(weltMe(o)){W.Q.push({k:'seuche',ctx:{pi}});try{chronAdd('plague',`${W.ep.n||'Eine Seuche'} erreicht ${PROV_DEF[pi].city||PROV_DEF[pi].name}`);}catch(e){}return;}
  if(isHumanP(o))return;const F=S.fac[o],c=Math.round(50*G());
  if(F.gold>c*3&&Math.random()<0.6){F.gold-=c;for(const q of provsOf(o))W.q[q]=t+8;addMod(o,'tax',-0.05,6,'Quarantäne');}}
// Eine Seuche starten (Weltgeschehen, Schwarzer Tod, spätere Varianten wie die Seuchenwelle der Neuen Welt): o = Ausgangsprovinz, n = Name, opt = {msg} eigene Meldung
function epiStart(o,n,opt){if(!S||S.scen)return false;const W=weltW(),t=S.turn;if(W.ep||o==null)return false;W.ep=Object.assign({n,o,t0:t,cnt:0,fac:{}},(opt&&opt.ep)||{});W.inf={};weltInfect(W,o,t);
  const nm=PROV_DEF[o].city||PROV_DEF[o].name;addLog((opt&&opt.msg)||`${n} in ${nm}: Händler und Seeleute tragen eine Krankheit ins Land. Sie springt über Nachbarländer und Häfen weiter.`,true,S.prov[o].owner===S.player?'bad':'info');return true;}
function epiOrigin(){const L=[];for(let i=0;i<S.prov.length;i++){if(!isAct(i)||S.prov[i].owner==='horde'||!(S.prov[i].b.port>0))continue;const d=PROV_DEF[i];if(d.lon!=null&&d.lon>=24&&d.lon<=45&&d.lat>=30&&d.lat<=48)L.push(i);}
  if(!L.length)for(let i=0;i<S.prov.length;i++)if(isAct(i)&&S.prov[i].b.port>0)L.push(i);return L.length?L[Math.floor(Math.random()*L.length)]:null;}
function weltEpi(W,e,t){
  if(!W.ep){if(t-(S.epochTurn||0)<4||t-(W.last.ep==null?-99:W.last.ep)<28||Math.random()>0.035)return;
    const C=[];let sum=0;for(let i=0;i<S.prov.length;i++){if(!isAct(i))continue;const P=S.prov[i];if(P.owner==='horde')continue;const w=1+(P.b.market||0)+(P.b.port||0)+lvlOf(i)*0.5;C.push([i,w]);sum+=w;}
    if(!C.length)return;let s=sum*Math.random(),o=C[0][0];for(const[i,w]of C){s-=w;if(s<=0){o=i;break;}}
    epiStart(o,WELT_EPI[e]||'Seuche');return;}
  if(W.ep.nw){amkPoxSpread(W,t);return;}
  const act=Object.keys(W.inf).map(Number).filter(pi=>t-W.inf[pi]<6),nw=new Set();
  for(const pi of act){if(t-W.inf[pi]<1)continue;const P=S.prov[pi];
    const med=W.med[P.owner]>t;P.pop=Math.max(0.5,P.pop*(med||P.b.hospital?0.985:0.97));P.plague=t;
    if(W.ep.cnt+nw.size>=36)continue;
    for(const n of ADJ[pi]){if(W.inf[n]!=null||nw.has(n)||!isAct(n))continue;let p=0.17;if(W.q[n]>t)p*=0.25;if(W.q[pi]>t)p*=0.5;if(S.prov[n].b.hospital)p*=0.7;if(Math.random()<p)nw.add(n);}
    if((P.b.port||0)>0&&!(W.q[pi]>t)&&Math.random()<0.05){const L=[];for(let i=0;i<S.prov.length;i++)if(isAct(i)&&(S.prov[i].b.port||0)>0&&W.inf[i]==null&&!(W.q[i]>t))L.push(i);if(L.length)nw.add(L[Math.floor(Math.random()*L.length)]);}}
  for(const n of nw)weltInfect(W,n,t);
  if(!act.length&&!nw.size){addLog(`${W.ep.n} ist abgeklungen. ${W.ep.cnt} ${W.ep.cnt===1?'Provinz war':'Provinzen waren'} betroffen.`,true,W.ep.fac&&W.ep.fac[S.player]?'good':'info');W.last.ep=t;W.ep=null;W.inf={};}}
// --- Naturgewalten: selten, nur in passenden Gegenden
function weltDis(W,e,t){if(t-(W.last.dis==null?-99:W.last.dis)<8||Math.random()>0.05)return;
  const ks=Object.keys(WELT_DIS),k=ks[Math.floor(Math.random()*ks.length)],D=WELT_DIS[k],C=[];
  for(let i=0;i<S.prov.length;i++){if(!isAct(i)||W.dis[i])continue;const d=PROV_DEF[i];if(d.lon==null)continue;if(D.box.some(b=>d.lon>=b[0]&&d.lon<=b[1]&&d.lat>=b[2]&&d.lat<=b[3]))C.push(i);}
  if(!C.length)return;const pi=C[Math.floor(Math.random()*C.length)],P=S.prov[pi];W.last.dis=t;
  P.pop=Math.max(0.5,P.pop*D.pop);let lost=null;if(D.b){const L=Object.keys(P.b).filter(x=>P.b[x]>0&&BNAMES[x]);if(L.length){lost=L[Math.floor(Math.random()*L.length)];P.b[lost]--;}}
  if(D.harv&&S.harv){const r=PROV_DEF[pi].reg;S.harv[r]=Math.min(S.harv[r]==null?2:S.harv[r],D.harv);}
  W.dis[pi]={k,t,lost};const o=P.owner,nm=PROV_DEF[pi].city||PROV_DEF[pi].name;
  if(weltMe(o)){W.Q.push({k:'dis',ctx:{pi}});return;}
  if(isKnown(pi))addLog(`${D.n} in ${nm}${o!=='frei'&&FACTIONS[o]?' ('+FACTIONS[o].name+')':''}.`,true,'info');
  if(o!=='frei'&&o!=='horde'&&S.fac[o]&&!isHumanP(o)&&lost&&S.fac[o].gold>weltFixCost()*3){S.fac[o].gold-=weltFixCost();P.b[lost]++;W.dis[pi].fix=1;}}
// --- Hungersnot: Missernte nach einem schlechten Vorjahr
function weltFam(W,e,t){
  for(const r in W.fam){const fm=W.fam[r];if(t>=fm.u||!REG[r])continue;for(const pi of REG[r].provs){const P=S.prov[pi];if(!isAct(pi)||P.owner==='frei'||(fm.aid&&fm.aid[P.owner]))continue;P.pop=Math.max(0.5,P.pop*(P.b.kornspeicher?0.995:0.985));}}
  if(season()!==0||W.hy===t||!S.harv)return;W.hy=t;const prev=W.ph||{};W.ph=Object.assign({},S.harv);
  for(const r in S.harv){if(S.harv[r]!==0||W.fam[r]||!REG[r])continue;if(!(prev[r]!=null&&prev[r]<=1))continue;
    const ps=REG[r].provs.filter(pi=>isAct(pi)&&S.prov[pi].owner!=='frei');if(!ps.length)continue;W.fam[r]={u:t+4,aid:{}};
    const owners=[...new Set(ps.map(pi=>S.prov[pi].owner))];
    for(const o of owners){if(o==='horde'||!S.fac[o])continue;if(weltMe(o)){W.Q.push({k:'fam',ctx:{reg:r}});try{chronAdd('famine',`Hungersnot in ${REG[r].name}`);}catch(e){}continue;}
      if(isHumanP(o))continue;const c=weltFamCost(o,r);if(S.fac[o].gold>c*3&&Math.random()<0.5){S.fac[o].gold-=c;W.fam[r].aid[o]=1;}}
    if(!owners.includes(S.player)&&ps.some(pi=>isKnown(pi)))addLog(`Hungersnot in ${REG[r].name}: Nach schlechten Ernten fehlt das Brot.`,true,'info');}}
function weltFamCost(f,r){return Math.round(35*G()*Math.max(1,REG[r].provs.filter(pi=>S.prov[pi].owner===f).length));}
// --- Krisen der späten Epochen: Unabhängigkeit ferner Provinzen, geplatzte Spekulation, Volkszorn
function weltLate(W,e,t){const hc=hortCap();
  for(const f of PLAYABLE){if(f==='horde'||!alive(f)||!S.fac[f])continue;const F=S.fac[f],cd=W.cd[f]||(W.cd[f]={}),own=provsOf(f),n=own.length;
    if(n>=10&&t-(cd.ind==null?-99:cd.ind)>=30&&Math.random()<Math.min(0.02,0.0015*n)){const c=capitalOf(f);if(c!=null){const d=bfsDist(f,[c]),fc=facCul(f),C=[];
      for(const pi of own){if(pi===c||PROV_DEF[pi].cap)continue;const dd=d[pi]===Infinity?6:d[pi];if(dd<4)continue;const P=S.prov[pi];let w=dd+(P.cul&&P.cul!==fc?3:0);try{if(provOrder(pi)<6)w+=2;}catch(er){}C.push([pi,w]);}
      if(C.length){cd.ind=t;let s=C.reduce((a,b)=>a+b[1],0)*Math.random(),pi=C[0][0];for(const[i,w]of C){s-=w;if(s<=0){pi=i;break;}}
        const cu=S.prov[pi].cul,grp=[pi];for(const q of ADJ[pi]){if(grp.length>=3)break;const Q=S.prov[q];if(Q.owner===f&&!PROV_DEF[q].cap&&q!==c&&(!cu||Q.cul===cu))grp.push(q);}
        if(weltMe(f))W.Q.push({k:'ind',ctx:{pi,grp}});else if(!isHumanP(f))weltIndAI(W,f,grp,t);}}}
    if(F.gold>2*hc&&t-(cd.fin==null?-99:cd.fin)>=40&&Math.random()<0.02){cd.fin=t;if(weltMe(f))W.Q.push({k:'fin',ctx:{}});else if(!isHumanP(f))F.gold=Math.round(F.gold*0.75);}
    if(F.taxRate==='high'&&n>=6&&t-(cd.zorn==null?-99:cd.zorn)>=20&&Math.random()<0.04){cd.zorn=t;if(weltMe(f))W.Q.push({k:'zorn',ctx:{pi:capitalOf(f)}});else if(!isHumanP(f)){F.taxRate='normal';addMod(f,'order',-1,4,'Volkszorn');}}}}
function weltLoose(f,pi){const P=S.prov[pi];P[OWN()]='frei';P.gar=Math.ceil(garMax(pi)*0.7);P.unrest=0;P.rebel=0;P.build=null;P.q=null;try{provNews(f,'revolt',pi);}catch(e){}}
function weltIndAI(W,f,grp,t){const nm=grp.map(q=>PROV_DEF[q].name).join(', ');
  if(Math.random()<0.5){for(const q of grp)W.aut[q]={u:t+20};if(grp.some(isKnown))addLog(`${FACTIONS[f].name} gewährt ${nm} die Selbstverwaltung.`,true,'info');return;}
  const gone=grp.filter(q=>!S.armies.some(a=>a.f===f&&a.p===q));for(const q of gone)weltLoose(f,q);for(const q of grp)if(!gone.includes(q))W.sup[q]=t+8;
  if(gone.length&&grp.some(isKnown))addLog(`Unabhängigkeit: ${gone.map(q=>PROV_DEF[q].name).join(', ')} ${gone.length===1?'sagt':'sagen'} sich von ${FACTIONS[f].name} los.`,true,'info');}
// Entscheidungen des Spielers (in runEvents eingehängt)
const WELT_EV={
  seuche:{id:'welt_seuche',img:'ev_seuche',eb:'Weltgeschehen · Seuche',ok:c=>S.welt&&S.welt.ep,
    title:c=>`${S.welt.ep?S.welt.ep.n:'Seuche'} in ${PROV_DEF[c.pi].name}`,
    text:c=>{const o=S.welt.ep?S.welt.ep.o:c.pi;return`Die Krankheit, die in ${PROV_DEF[o].city||PROV_DEF[o].name} ausbrach, hat dein Reich erreicht. Sie springt von Provinz zu Provinz und mit den Schiffen von Hafen zu Hafen. Wo die gelbe Fahne weht, sterben die Menschen, und die Steuern bleiben aus.`;},
    opts:[{label:'Grenzen und Häfen schließen',cost:()=>Math.round(50*G()),desc:()=>'Quarantäne für 8 Runden: Die Seuche breitet sich in deinem Reich kaum noch aus. Steuern −5 % für 6 Runden',fx:f=>{const W=weltW();for(const q of provsOf(f))W.q[q]=S.turn+8;addMod(f,'tax',-0.05,6,'Quarantäne');}},
      {label:'Ärzte und Spitäler bezahlen',cost:()=>Math.round(70*G()),desc:()=>'10 Runden lang sterben in deinen Provinzen nur halb so viele Menschen',fx:f=>{weltW().med[f]=S.turn+10;}},
      {label:'Beten und abwarten',desc:()=>'Ordnung +1 für 4 Runden, sonst keine Wirkung',fx:f=>{addMod(f,'order',1,4,'Bittprozessionen');}}]},
  dis:{id:'welt_dis',eb:'Weltgeschehen · Naturgewalt',ok:c=>S.welt&&S.welt.dis[c.pi],img:c=>WELT_DIS[S.welt.dis[c.pi].k].img,
    title:c=>`${WELT_DIS[S.welt.dis[c.pi].k].n} in ${PROV_DEF[c.pi].city||PROV_DEF[c.pi].name}`,
    text:c=>{const d=S.welt.dis[c.pi],D=WELT_DIS[d.k];return`${D.txt} Bevölkerung −${Math.round((1-D.pop)*100)} %${d.lost?', '+bName(d.lost)+' zerstört':''}${D.harv?', die Ernte der Region ist schlecht':''}.`;},
    opts:[{label:'Wiederaufbau bezahlen',cost:()=>weltFixCost(),desc:c=>{const d=S.welt.dis[c.pi];return`${d&&d.lost?bName(d.lost)+' wird wiederhergestellt, ':''}die Unruhe in der Provinz halbiert sich`;},fx:(f,c)=>{const d=S.welt.dis[c.pi];if(!d)return;if(d.lost&&S.prov[c.pi].owner===f)S.prov[c.pi].b[d.lost]++;d.lost=null;d.fix=1;}},
      {label:'Die Leute sich selbst helfen lassen',desc:c=>{const d=S.welt.dis[c.pi],D=WELT_DIS[d.k];return`Ordnung ${D.ord} in der Provinz für ${D.dur} Runden, das Gebäude bleibt zerstört`;},fx:()=>{}}]},
  fam:{id:'welt_fam',img:'ev_ernte',eb:'Weltgeschehen · Hungersnot',ok:c=>S.welt&&S.welt.fam[c.reg],
    title:c=>`Hungersnot in ${REG[c.reg].name}`,
    text:c=>`Die zweite schlechte Ernte in Folge${S.clim<0?' in einem kalten, nassen Jahr':''} hat die Speicher in ${REG[c.reg].name} geleert. Auf den Märkten gibt es kein Brot mehr, die Menschen essen Saatgut und Baumrinde. Wer kann, zieht in die Städte.`,
    opts:[{label:'Getreide aus der Ferne kaufen',cost:c=>weltFamCost(S.player,c.reg),desc:()=>'Die Hungersnot trifft deine Provinzen dort nicht',fx:(f,c)=>{const fm=S.welt.fam[c.reg];if(fm){fm.aid=fm.aid||{};fm.aid[f]=1;}}},
      {label:'Die Speicher bewachen lassen',desc:()=>'4 Runden: Ordnung −2 (mit Kornspeicher −1), Steuern −10 %, Bevölkerung schrumpft',fx:()=>{}}]},
  ind:{id:'welt_ind',img:'ev_aufruhr',eb:'Krise der Epoche · Unabhängigkeit',ok:c=>c.grp.some(q=>S.prov[q].owner===S.player),
    title:c=>`Unabhängigkeitsbewegung in ${PROV_DEF[c.pi].name}`,
    text:c=>`Fern der Hauptstadt wollen ${c.grp.map(q=>PROV_DEF[q].name).join(', ')} sich selbst regieren. Ihre Sprecher verlangen eigene Gesetze und eigene Steuern, hinter ihnen stehen Bürger, Kaufleute und bewaffnete Freiwillige.`,
    opts:[{label:'Selbstverwaltung gewähren',desc:()=>'20 Runden lang halbe Steuern in diesen Provinzen, dafür Ordnung +2',fx:(f,c)=>{const W=weltW();for(const q of c.grp)if(S.prov[q].owner===f)W.aut[q]={u:S.turn+20};}},
      {label:'Zugeständnisse erkaufen',cost:c=>Math.round(hortCap()*0.2*c.grp.length),desc:()=>'Die Bewegung verliert an Zulauf. Ordnung +1 im ganzen Reich für 6 Runden',fx:f=>{addMod(f,'order',1,6,'Zugeständnisse');}},
      {label:'Hart durchgreifen',desc:()=>'Wo deine Truppen stehen, bleibt die Provinz (Ordnung −3 für 8 Runden). Alle anderen sagen sich los',fx:(f,c)=>{const W=weltW();for(const q of c.grp){if(S.prov[q].owner!==f)continue;if(S.armies.some(a=>a.f===f&&a.p===q))W.sup[q]=S.turn+8;else{weltLoose(f,q);addLog(`${PROV_DEF[q].name} sagt sich los und erklärt sich für unabhängig.`,true,'bad');}}}}]},
  fin:{id:'welt_fin',img:'hist_preisrevolution',eb:'Krise der Epoche · Finanzen',
    title:()=>'Die Spekulationsblase platzt',
    text:()=>'Monatelang wurden Anteile an Handelskompanien, Land und Wechseln immer teurer. Jetzt will jeder verkaufen, und niemand kauft mehr. Auch deine Schatzkammer hat mitgespielt.',
    opts:[{label:'Die Verluste abschreiben',desc:()=>`Gold −20 % (etwa ${Math.round(S.fac[S.player].gold*0.2)})`,fx:f=>{S.fac[f].gold=Math.round(S.fac[f].gold*0.8);}},
      {label:'Die Banken stützen',desc:()=>`Gold −12 % (etwa ${Math.round(S.fac[S.player].gold*0.12)}), Ordnung −2 für 6 Runden`,fx:f=>{S.fac[f].gold=Math.round(S.fac[f].gold*0.88);addMod(f,'order',-2,6,'Bankenkrise');}}]},
  zorn:{id:'welt_zorn',img:'ev_revolt',eb:'Krise der Epoche · Volkszorn',ok:()=>S.fac[S.player].taxRate==='high',
    title:c=>`Volkszorn in ${PROV_DEF[c.pi].city||PROV_DEF[c.pi].name}`,
    text:()=>'Die Steuern sind hoch, das Brot ist teuer. Vor dem Palast versammelt sich eine Menge und verlangt Entlastung. Steine fliegen gegen die Fenster.',
    opts:[{label:'Die Steuern senken',desc:()=>'Steuersatz wird normal, Ordnung +1 für 4 Runden',fx:f=>{S.fac[f].taxRate='normal';addMod(f,'order',1,4,'Entlastung');}},
      {label:'Die Garde ausrücken lassen',desc:()=>'Ordnung −2 für 8 Runden, die Hauptstadt verliert Einwohner',fx:(f,c)=>{addMod(f,'order',-2,8,'Blutige Unruhen');if(c.pi!=null)popProv(c.pi,0.96);}}]}};
// ===== Amerika Stufe 1+2: Titel (über das bestehende Titelsystem titleSet) =====
// Einfügestelle A: in titleSet direkt nach "  if(cu==='indigen'){"  →  {const _a=amkTitle(f,pid);if(_a)return T(_a[0],_a[1]);}
// Einfügestelle B: in titleSet vor "  // Sonderfälle der Geschichten-Völker" →  {const _c=amkColTitle(f,pid);if(_c)return T(_c[0],_c[1]);}
// Rückgabe: [Herrschertitel je Rang 0..3, Reichsname je Rang 0..3] oder null (dann gilt der alte Zweig).
// Tabellen liegen in den Funktionen (kein const auf oberster Ebene → keine TDZ, falls titleSet früh läuft).
function amkTitle(f,pid){if(!S||!addonOn('am'))return null;
  const P={
    tarasken:[['Achá','Irecha','Irecha','Cazonci'],['Herrschaft','Stadtstaat','Königreich','Irechequa']],
    tlaxcala:[['Teuctli','Tlatoani','Tlatoani','Tlatoani'],['Altepetl','Altepetl','Bund der vier Altepetl','Tlaxcallan']],
    zapoteken:[['Coqui','Coqui','Coquitao','Coquitao'],['Herrschaft','Stadtstaat','Königreich','Großreich']],
    tolteken:[['Tecuhtli','Tlatoani','Tlatoani','Huey Tlatoani'],['Altepetl','Stadtstaat','Tollan','Tollan']],
    mayapan:[['Batab','Halach Uinic','Halach Uinic','Halach Uinic'],['Batabil','Kuchkabal','Bund von Mayapán','Bund von Mayapán']],
    chimu:[['Alaec','Alaec','Ciquic','Ciquic'],['Herrschaft','Herrschaft','Chimor','Chimor']],
    colla:[['Mallku','Mallku','Qhapaq Mallku','Qhapaq Mallku'],['Ayllu','Marka','Reich der Qulla','Reich der Qulla']],
    chanka:[['Curaca','Curaca','Apu','Apu'],['Ayllu','Herrschaft','Bund','Bund']],
    quitu:[['Curaca','Curaca','Shyri','Shyri'],['Ayllu','Herrschaft','Reich','Reich']],
    taino:[['Nitaíno','Cacique','Cacique','Großer Cacique'],['Yucayeque','Cacicazgo','Cacicazgo','Großer Cacicazgo']],
    tupi:[['Tuxaua','Morubixaba','Morubixaba','Morubixaba'],['Taba','Stamm','Stammesbund','Konföderation']],
    komantschen:[['Paraibo','Paraibo','Großer Paraibo','Großer Paraibo'],['Ranchería','Band','Comanchería','Comanchería']],
    cahokia:[['Häuptling','Sonne','Große Sonne','Große Sonne'],['Dorf','Häuptlingtum','Großes Häuptlingtum','Großes Häuptlingtum']]};
  if(P[pid])return P[pid];
  // Azteken (Huey Tlatoani), Maya (K'uhul Ajaw), Inka (Sapa Inka), Muisca (Zipa), Mapuche (Toqui), Haudenosaunee (Sachem): vorhandene Zweige bleiben
  if(['azteken','maya','inka','muisca','mapuche','haudeno','irokesen_v'].includes(pid))return null;
  let g=null;try{g=amGroup(f);}catch(e){}
  if(g==='meso')return[['Tecuhtli','Tlatoani','Tlatoani','Huey Tlatoani'],['Altepetl','Stadtstaat','Königreich','Großreich']];
  if(g==='maya')return[['Batab','Ajaw','Ajaw',"K'uhul Ajaw"],['Batabil','Ajawlel','Königreich','Großreich']];
  if(g==='tarasken')return P.tarasken;
  if(g==='anden')return[['Curaca','Curaca','Apu','Apu'],['Ayllu','Herrschaft','Reich','Reich']];
  if(g==='muisca')return[['Cacique','Cacique','Zipa','Zipa'],['Cacicazgo','Cacicazgo','Bund','Bund']];
  if(g==='taino')return P.taino;if(g==='tupi')return P.tupi;if(g==='komantschen')return P.komantschen;
  if(g==='nord')return[['Häuptling','Sachem','Sachem','Großer Sachem'],['Dorf','Stamm','Bund','Großer Bund']];
  return null;}
// Kolonialverwaltung als eigenes Reich (KI-Vizekönigreiche der Frühen Neuzeit)
function amkColTitle(f,pid){if(!S||!addonOn('am'))return null;
  const V=[['Gobernador','Capitán General','Vizekönig','Vizekönig'],['Gobernación','Generalkapitanat','Vizekönigreich','Vizekönigreich']];
  const C={neuspanien_v:V,peru_v:V,neugranada_v:V,la_plata_v:V,
    brasilien_v:[['Capitão-mor','Governador','Generalgouverneur','Vizekönig'],['Kapitanat','Gouvernement','Generalgouvernement','Vizekönigreich']],
    neufrankreich:[['Kommandant','Gouverneur','Generalgouverneur','Generalgouverneur'],['Posten','Gouvernement','Generalgouvernement','Generalgouvernement']],
    virginia_c:[['Gouverneur','Gouverneur','Gouverneur','Generalgouverneur'],['Kolonie','Kolonie','Kronkolonie','Kronkolonien']]};
  return C[pid]||null;}
// Kolonialtitel einer Krone in Amerika (zusätzlich zum Haupttitel, im Reichsfenster): „Vizekönig von Neuspanien“
function amkViceList(f){const out=[];if(!S||!addonOn('am')||ep()<3||!amkEur(f))return out;
  const R={neuspanien:'Neuspanien',peru:'Peru',neugranada:'Neugranada',la_plata:'Río de la Plata',brasilien:'Brasilien',nordost:'Neufrankreich und Neuengland',karibik:'den Westindischen Inseln'};
  const ib=facCul(f)==='iberisch'||['kastilien','spanien','portugal','aragon'].includes(facPid(f));
  for(const r in R){const G=REG[r];if(!G)continue;const ps=G.provs.filter(i=>isAct(i));if(ps.length<2)continue;const n=ps.filter(i=>S.prov[i].owner===f).length;
    if(n>=Math.max(2,Math.ceil(ps.length/2)))out.push({r,t:(ib&&r!=='nordost'?(r==='karibik'?'Generalkapitän von ':'Vizekönig von '):'Generalgouverneur von ')+R[r],a:ib?'Audiencia':'Kolonialrat'});}
  return out;}
// ===== Amerika Stufe 1+2 (amk): Koloniearten, Seuchenwelle, indigene Verbündete, Altepetl, Mitʼa und Qhapaq Ñan, Rat der Haudenosaunee, Pferdekultur =====
// Alles hängt am Zusatzpaket „am“ (addonOn('am')). Daten werden bei Bedarf angelegt, amkMigrate ergänzt alte Spielstände.
//  S.amk = {pox:null|{t0,inf:{pi:Runde},n,hit:{f:Runde},cap:{f:1}}, poxDone, poxN, horse, offer:{x:{to,r,t}}, vice:{f:[{r,t,a}]}, raid:{pi:1}}
//  S.prov[i].colT  'plantage'|'mine'|'pelz'|'mission' · colT0 Runde der Wahl · colAsk Hinweis an den Spieler gegeben
//  S.prov[i].alt   {t} tributpflichtiges Altepetl · S.prov[i].amkO zuletzt gesehener Besitzer (Erkennung von Eroberungen)
//  S.fac[f].altL   Tributhöhe 0 mild, 1 üblich, 2 hart
//  S.fac[f].mita   {u,cd} Mitʼa bis Runde u, wieder ab cd · S.fac[f].qn Ausbau Qhapaq Ñan 0..3
//  S.fac[f].rat    {v,t,n0,tus} Einigkeit des Rates 0..100, letzte Versammlung, Provinzzahl der Vorrunde, Tuscarora aufgenommen
//  S.fac[f].amkQ   Quarantäne bis Runde · amkFlee Ausweichen bis Runde · amkPT letzte Bündnissuche
//  dip(x,e).amkP   {r,t,done} Bündnis gegen den gemeinsamen Feind r
function amkOn(){return!!(S&&addonOn('am'));}
function amkW(){if(!S.amk)S.amk={pox:null,poxDone:false,horse:false,offer:{},vice:{},raid:{}};const W=S.amk;if(!W.offer)W.offer={};if(!W.vice)W.vice={};if(!W.raid)W.raid={};return W;}
const amkEC=()=>EPOCH_COST[ep()];
function amkAm(pi){const d=PROV_DEF[pi];return!!d&&d.lon<-30;}
function amkInd(f){return!!(S&&f&&f!=='frei'&&f!=='horde'&&S.fac[f]&&facCul(f)==='indigen');}
function amkEur(f){return!!(S&&f&&f!=='frei'&&f!=='horde'&&S.fac[f]&&S.fac[f].alive&&facCul(f)!=='indigen');}
function amkGrp(f){try{return amkInd(f)?amGroup(f):null;}catch(e){return null;}}
function amkNW(f){if(!amkInd(f)||!alive(f))return false;const c=capitalOf(f);return c!=null&&amkAm(c);}
// Dauerwirkung als Modifikator, der jede Runde erneuert wird (2 Runden Laufzeit, gleiche Bezeichnung ersetzt sich)
function amkMod(f,k,v,label){S.mods=S.mods.filter(m=>!(m.f===f&&m.k===k&&m.label===label));if(v)S.mods.push({f,k,v,t:2,label});}
const amkNum=v=>String(Math.round(v*100)/100).replace('.',',');

// ---------- 1. Koloniearten ----------
const AMK_SILVER=['charcas','zacatecas','minas','kolumbien','sonora'];
const AMK_COL={
  plantage:{n:'Plantage',a:'eine',ico:'🌿',d:'Zucker, Tabak oder Kakao für den Weltmarkt. Viel Gold, aber die Arbeit leisten Zwangsarbeiter und später verschleppte Afrikaner. Die Völker ringsum verlieren ihr Land.',
    inc:1.25,ord:-1,pop:0.75,rel:-8,b:['plantage','tabakplantage'],ok:pi=>{const F=feat(pi);return!!(F.trop||Math.abs(PROV_DEF[pi].lat)<33);},why:'Nur in warmem Land'},
  mine:{n:'Mine',a:'eine',ico:'⛏',d:'Silber und Gold aus den Bergen. Bringt jede Runde Edelmetall, doch die Zwangsarbeit unter Tage kostet viele Leben und schürt Unruhe.',
    inc:1,flat:3,ord:-1.5,pop:0.7,rel:-6,b:['mine'],ok:pi=>AMK_SILVER.includes(PROV_DEF[pi].id)||pter(pi)!=='plain',why:'Nur im Bergland'},
  pelz:{n:'Pelzposten',a:'ein',ico:'🦫',d:'Tauschhandel mit Biberfellen. Wenige Siedler, die Jäger ringsum bleiben Handelspartner. Gute Nachbarschaft, aber geringer Ertrag.',
    inc:0.9,ord:0.5,pop:null,rel:6,b:['pelzposten'],ok:pi=>!!(feat(pi).fur||PROV_DEF[pi].lat>38),why:'Nur in den nördlichen Wäldern'},
  mission:{n:'Mission',a:'eine',ico:'⛪',d:'Missionare sammeln die Menschen in neuen Dörfern. Mehr Ordnung und ein neuer Glaube, aber die alte Lebensweise zerbricht, und in den engen Dörfern breiten sich Krankheiten aus.',
    inc:0.9,ord:1,pop:0.85,rel:-2,b:['temple'],ok:()=>true,why:''}};
const AMK_COLK=Object.keys(AMK_COL);
function amkColEl(pi){const P=S.prov[pi];return amkOn()&&ep()>=3&&amkAm(pi)&&amkEur(P.owner);}
function amkColCost(){return Math.round(60*amkEC());}
function amkColFx0(k,pi){const C=AMK_COL[k],L=[`Steuern ×${amkNum(C.inc)}`];if(C.flat)L.push(`+${Math.round(C.flat*(AMK_SILVER.includes(PROV_DEF[pi].id)?2:1)*EPOCH_INC[ep()])} Gold je Runde`);
  L.push(`Ordnung ${C.ord>0?'+':'−'}${amkNum(Math.abs(C.ord))}`);if(C.pop)L.push(`Bevölkerung sinkt bis ${Math.round(C.pop*100)} %`);L.push(`Nachbarvölker ${C.rel>0?'+':'−'}${Math.abs(C.rel)}`);
  const b=C.b.find(x=>{const B=BUILDINGS[x];try{return B&&(!B.need||B.need(feat(pi)));}catch(e){return false;}});if(b)L.push(`${bName(b)} Stufe I`);return L.join(' · ');}
function amkColSet(pi,k,silent){const P=S.prov[pi],C=AMK_COL[k],f=P.owner;if(!C||!amkColEl(pi)||!C.ok(pi))return false;P.colT=k;P.colT0=S.turn;
  for(const b of C.b){const B=BUILDINGS[b];if(!B)continue;try{if(B.need&&!B.need(feat(pi)))continue;}catch(e){continue;}if(!(P.b[b]>0))P.b[b]=1;break;}
  const nb=new Set();for(const q of ADJ[pi]||[]){const o=S.prov[q].owner;if(amkInd(o)&&alive(o))nb.add(o);}
  for(const o of nb)relAdd(o,f,C.rel,C.rel<0?'Landnahme der Fremden':'Pelzhandel');
  if(!silent&&f===S.player)addLog(`In ${PROV_DEF[pi].name} entsteht ${C.a} ${C.n}.`,true,'info');return true;}
function amkColAI(pi){let best='mission',bs=2;const d=PROV_DEF[pi];
  for(const k of AMK_COLK){const C=AMK_COL[k];if(!C.ok(pi))continue;let s=k==='mine'?(AMK_SILVER.includes(d.id)?12:4):k==='plantage'?5+d.tax/4:k==='pelz'?5:2;s+=Math.random()*2;if(s>bs){bs=s;best=k;}}return best;}
function amkOnColony(f,pi){if(!amkOn())return;S.prov[pi].amkO=f;if(!isHumanP(f))amkColSet(pi,amkColAI(pi),true);}
// Eroberungen und Besitzwechsel erkennen (Kolonie, Altepetl)
function amkOwnRound(){const W=amkW();W.raid={};
  for(let pi=0;pi<S.prov.length;pi++){if(!amkAm(pi)||!isAct(pi))continue;const P=S.prov[pi],o=P.owner,o0=P.amkO;
    if(o0!==o){
      if(amkInd(o)){delete P.colT;delete P.colAsk;}
      if(P.alt&&o0!==undefined)delete P.alt;
      if(amkAltOn(o)&&!isCapProv(pi)&&!(o0===undefined&&PROV_DEF[pi].id==='tenochtitlan'))P.alt={t:S.turn};
      P.amkO=o;}
    if(amkColEl(pi)&&!P.colT){if(!isHumanP(o))amkColSet(pi,amkColAI(pi),true);else if(o===S.player&&!P.colAsk){P.colAsk=1;addLog(`${PROV_DEF[pi].name}: Wähle im Provinzfenster, was aus der Kolonie werden soll (Plantage, Mine, Pelzposten oder Mission).`,true,'info');}}
    if(P.colT&&!amkColEl(pi))delete P.colT;
    if(P.colT){const C=AMK_COL[P.colT];if(C&&C.pop&&P.pop>C.pop)P.pop=Math.max(C.pop,P.pop*0.99);if(P.colT==='mission')P.rp=(P.rp||0)+2;
      if(P.colT==='plantage'||P.colT==='mine')for(const q of ADJ[pi]||[])if(amkInd(S.prov[q].owner))W.raid[q]=1;}}
  W.vice={};for(const f of PLAYABLE){if(!amkEur(f))continue;const L=amkViceList(f);if(L.length)W.vice[f]=L;}}

// ---------- 2. Seuchenwelle (einmalig, ab dem ersten Kontakt in der Frühen Neuzeit) ----------
// Läuft über das gemeinsame Seuchensystem des Weltgeschehens (epiStart, S.welt.ep mit nw:true). Hier stehen nur die Besonderheiten der Neuen Welt:
// Ausbreitung nur in Amerika, viel ansteckender, indigene Bevölkerung verliert rund ein Drittel, Fieber in der Hauptstadt tötet den Herrscher.
function amkEpNW(){const W=S&&S.welt;return W&&W.ep&&W.ep.nw?W:null;}
function amkPoxOn(){return!!(S&&((S.amk&&S.amk.poxDone)||amkEpNW()));}
function amkPoxAge(pi){const W=amkEpNW();if(!W||W.inf[pi]==null)return null;const a=S.turn-W.inf[pi];return a<4?a:null;}
function amkPoxIn(f){return!!amkEpNW()&&provsOf(f).some(pi=>amkPoxAge(pi)!=null);}
// Aufruf aus weltInfect, wenn die Seuche die Neue-Welt-Variante ist
function amkPoxHit(W,pi,t){const X=W.ep;X.hit=X.hit||{};X.cap=X.cap||{};const o=S.prov[pi].owner;if(!amkInd(o))return;
  if(!X.hit[o]){X.hit[o]=t;
    if(weltMe(o))W.Q.push({k:'amk_pox',ctx:{pi}});
    else if(!isHumanP(o)){const F=S.fac[o],c=Math.round(40*amkEC());if(F.gold>c*3&&Math.random()<0.5){F.gold-=c;F.amkQ=t+10;}}
    if(o!==S.player&&knows(o))addLog(`Das fremde Fieber hat ${FACTIONS[o].name} erreicht.`,true,'info');}
  // Fieber in der Hauptstadt: Der Herrscher stirbt, der Hof zerstreitet sich (wie 1520 in Tenochtitlan und um 1527 in Tumipampa)
  if(!X.cap[o]&&capitalOf(o)===pi){X.cap[o]=1;addMod(o,'order',-2,6,'Tod des Herrschers am Fieber');
    if(o===S.player||knows(o))addLog(`In ${PROV_DEF[pi].city||PROV_DEF[pi].name} stirbt der Herrscher von ${FACTIONS[o].name} am Fieber. Um die Nachfolge entbrennt Streit.`,true,o===S.player?'bad':'info');}}
function amkPoxStart(){const W=amkW(),seeds=new Set();
  for(let pi=0;pi<S.prov.length;pi++){if(!isAct(pi)||!amkAm(pi)||!amkEur(S.prov[pi].owner))continue;
    for(const q of ADJ[pi]||[]){if(!isAct(q)||!amkAm(q))continue;const w=S.prov[q].owner;if(w==='frei'||amkInd(w))seeds.add(q);}}
  if(!seeds.size)return;const L=[...seeds],o=L[Math.floor(Math.random()*L.length)];
  // Läuft gerade eine andere Seuche, wartet die Welle, bis sie abgeklungen ist
  const ok=epiStart(o,'Blattern',{ep:{nw:true,hit:{},cap:{}},msg:'Mit den Schiffen aus der Alten Welt sind Krankheiten gekommen, die es hier nie gab: Pocken, Masern, Grippe. Niemand in der Neuen Welt ist dagegen gefeit. Über Handelswege und mit Boten wandert das Fieber ins Land, oft schneller als die Fremden selbst.'});
  if(!ok)return;const WW=S.welt;for(const q of L)if(q!==o)weltInfect(WW,q,S.turn);}
// Aufruf aus weltEpi für die Neue-Welt-Variante (statt der normalen Ausbreitung)
function amkPoxSpread(W,t){const X=W.ep,nw=new Set();
  for(const k in W.inf){const pi=+k,a=t-W.inf[pi];if(a<1||a>=4)continue;const P=S.prov[pi],o=P.owner,ind=o==='frei'||amkInd(o),fl=ind&&o!=='frei'&&S.fac[o]&&S.fac[o].amkFlee>t;
    popProv(pi,ind?(fl?0.94:0.88):0.96);
    if(o==='frei')P.gar=Math.max(1,Math.round(P.gar*0.85));
    if(ind)for(const A of S.armies)if(A.p===pi&&amkInd(A.f)){for(const u of A.units)u.men=Math.round(u.men*0.9);A.units=A.units.filter(u=>u.men>0);}
    for(const q of ADJ[pi]||[]){if(W.inf[q]!=null||nw.has(q)||!isAct(q)||!amkAm(q))continue;const w=S.prov[q].owner;let p=0.55;
      if(w!=='frei'&&S.fac[w]&&S.fac[w].amkQ>t)p*=0.5;if(o!=='frei'&&S.fac[o]&&S.fac[o].amkQ>t)p*=0.7;if(Math.random()<p)nw.add(q);}
    if(amkInd(o)&&Math.random()<0.25){const c=capitalOf(o);if(c!=null&&W.inf[c]==null)nw.add(c);}}
  try{removeEmpty();}catch(e){}
  for(const q of nw)weltInfect(W,q,t);
  const act=Object.keys(W.inf).some(k=>t-W.inf[k]<4);
  if(!act||t-X.t0>40){const A=amkW();A.poxDone=true;A.poxN=X.cnt;W.last.ep=t;W.ep=null;W.inf={};
    addLog(`Die große Sterbewelle ist abgeklungen. ${X.cnt} ${X.cnt===1?'Provinz der Neuen Welt war':'Provinzen der Neuen Welt waren'} betroffen. In manchen Gegenden lebt nur noch ein Bruchteil der Menschen von einst, ganze Dörfer stehen leer.`,true,'info');}}
function amkPoxRound(){const W=amkW();if(W.poxDone||S.scen||amkEpNW())return;if(ep()===3)amkPoxStart();}
Object.assign(WELT_EV,{amk_pox:{id:'amk_pox',img:'ev_seuche',eb:'Weltgeschehen · Neue Welt',ok:()=>!!amkEpNW(),
  title:()=>'Das fremde Fieber',
  text:c=>`In ${PROV_DEF[c.pi].name} liegen ganze Dörfer im Fieber. Die Kranken bekommen Pusteln am ganzen Körper, und unsere Heiler kennen kein Mittel dagegen. Die Krankheit kam mit den Fremden über das Meer. Niemand bei uns hat Abwehrkräfte gegen sie, und sie wandert schneller als jedes Heer.`,
  opts:[{label:'Die Kranken absondern',cost:()=>Math.round(40*EPOCH_COST[ep()]),desc:()=>'10 Runden springt die Seuche viel seltener in deine Provinzen über. Ordnung −1 für 6 Runden',fx:f=>{S.fac[f].amkQ=S.turn+10;addMod(f,'order',-1,6,'Kranke abgesondert');}},
    {label:'In die Berge und Wälder ausweichen',desc:()=>'8 Runden sterben in deinen Provinzen nur halb so viele Menschen. Steuern −15 % für 8 Runden',fx:f=>{S.fac[f].amkFlee=S.turn+8;addMod(f,'tax',-0.15,8,'Flucht vor dem Fieber');}},
    {label:'Heiler und Priester rufen',desc:()=>'Ordnung +1 für 6 Runden, gegen die Seuche selbst hilft es nicht',fx:f=>{addMod(f,'order',1,6,'Gebete gegen das Fieber');}}]}});

// ---------- 3. Indigene Verbündete (Tlaxcala-Prinzip) ----------
// Gemeinsamer Feind r: ein indigener Nachbar von x, den x hasst und fürchtet. x indigen, e Europäer, beide grenzen aneinander.
function amkFoe(x,e){if(!amkOn()||ep()<3||!amkNW(x)||!amkEur(e)||x===e||atWar(x,e)||isAlly(x,e)||!borders(x,e))return null;
  let best=null,bs=0;for(const r of rivals(x)){if(r===e||!amkInd(r)||isAlly(e,r)||isAlly(x,r)||!borders(x,r))continue;
    const h=(atWar(x,r)?40:0)-relation(x,r),fear=facPower(r)/Math.max(1,facPower(x));if(h<25||fear<0.8)continue;const s=h+fear*20;if(s>bs){bs=s;best=r;}}
  return best;}
function amkEurAccept(e,x,r){return relation(e,x)>=-10&&!isAlly(e,r)&&(atWar(e,r)||relation(e,r)<10);}
function amkIndAccept(x,e){return relation(x,e)>=-15&&Math.random()<0.75;}
function amkPactMake(x,e,r){makeAlliance(x,e);const d=dip(x,e);d.amkP={r,t:S.turn};
  if(atWar(e,r)&&!atWar(x,r))declareWar(x,r,true);
  const fr=provsOf(x).find(pi=>[...(ADJ[pi]||[])].some(q=>S.prov[q].owner===r)),at=fr!=null?fr:capitalOf(x);
  if(at!=null){try{const a=createArmy(x,at,['spear','spear','missile','missile'],1);a.name=`Hilfsheer ${FACTIONS[x].name}`;}catch(er){}}
  if(x===S.player||e===S.player||knows(x))addLog(`${FACTIONS[x].name} und ${FACTIONS[e].name} schließen ein Bündnis gegen ${FACTIONS[r].name}. Wie einst Tlaxcala gegen die Mexica hofft ${FACTIONS[x].name}, den übermächtigen Nachbarn mit Hilfe der Fremden zu brechen. ${FACTIONS[x].name} stellt ein Hilfsheer.`,true,'info');}
function amkPactRound(){const W=amkW();if(S.scen||ep()<3)return;
  for(const k in S.dip){const d=S.dip[k];if(!d.amkP||d.amkP.done)continue;const[a,b]=k.split('|');if(!alive(d.amkP.r)||d.st!=='ally'){d.amkP.done=true;
    if((a===S.player||b===S.player)&&!alive(d.amkP.r))addLog(`${FACTIONS[d.amkP.r].name} ist gefallen. Das Bündnis gegen den gemeinsamen Feind hat sein Ziel erreicht. Nun zeigt sich, ob die Fremden ihre Versprechen halten.`,true,'info');}}
  for(const x in W.offer)if(S.turn-W.offer[x].t>10)delete W.offer[x];
  for(const x of PLAYABLE){if(isHumanP(x)||!amkNW(x)||Math.random()>0.03)continue;const F=S.fac[x];if(F.amkPT>S.turn-30)continue;
    if(Object.keys(S.dip).some(k=>{const d=S.dip[k];return d.amkP&&!d.amkP.done&&k.split('|').includes(x);}))continue;
    for(const e of rivals(x)){const r=amkFoe(x,e);if(!r)continue;F.amkPT=S.turn;
      if(isHumanP(e)){W.offer[x]={to:e,r,t:S.turn};if(e===S.player)addLog(`${FACTIONS[x].name} schickt Gesandte: Sie bieten ein Bündnis gegen ${FACTIONS[r].name} an. Annehmen kannst du im Diplomatiefenster.`,true,'info');}
      else if(amkEurAccept(e,x,r))amkPactMake(x,e,r);
      break;}}}
function amkDipHtml(f,btn){if(!amkOn()||ep()<3||isHuman(f))return'';const p=S.player,d=dip(p,f),W=amkW();let h='';
  const off=W.offer[f];
  if(off&&off.to===p&&alive(off.r)&&!isAlly(p,f))h+=`<p class="note">${esc(FACTIONS[f].name)} bietet ein Bündnis gegen ${esc(FACTIONS[off.r].name)} an. Als Verbündete stellen sie ein Hilfsheer.</p>`+btn('amkpacc',`Bündnis gegen ${esc(FACTIONS[off.r].name)} annehmen`,'primary');
  else{const iAmInd=amkInd(p),r=iAmInd?amkFoe(p,f):amkFoe(f,p);
    if(r)h+=`<h3 class="dsub">Gemeinsamer Feind</h3><p class="note">${iAmInd?`Die Fremden könnten helfen, ${esc(FACTIONS[r].name)} zu brechen. Doch wer sie ins Land holt, wird sie so schnell nicht wieder los.`:`${esc(FACTIONS[f].name)} fürchtet ${esc(FACTIONS[r].name)}. Ein Bündnis brächte Kundschafter, Träger und ein Hilfsheer, so wie Tlaxcala für Cortés.`}</p>`+btn('amkpact',`Bündnis gegen ${esc(FACTIONS[r].name)} schmieden`,'',!!(d.tried&&d.tried.amkpact===S.turn));}
  if(d.amkP&&!d.amkP.done)h+=`<p class="note">Bündnis gegen ${esc(FACTIONS[d.amkP.r].name)} seit Runde ${d.amkP.t}.</p>`;
  if(amkRatOn(p)&&amkEur(f)&&!atWar(p,f)&&borders(p,f))h+=btn('amkkette',`Die Bundeskette knüpfen (${amkRatName(p)}) · Beziehung +20, 20 Runden Nichtangriff`,'',!amkRatCan(p));
  return h;}
function amkDipAct(f,act){const p=S.player,d=dip(p,f),N=FACTIONS[f].name,W=amkW();
  if(act==='amkpacc'){const o=W.offer[f];if(!o||o.to!==p||!alive(o.r))return{ok:false,t:'Das Angebot gilt nicht mehr.'};delete W.offer[f];amkPactMake(f,p,o.r);return{ok:true,t:`Bündnis mit ${N} gegen ${FACTIONS[o.r].name} geschlossen.`};}
  if(act==='amkpact'){d.tried=d.tried||{};d.tried.amkpact=S.turn;const iAmInd=amkInd(p),r=iAmInd?amkFoe(p,f):amkFoe(f,p);if(!r)return{ok:false,t:'Nicht möglich.'};
    if(iAmInd){if(!amkEurAccept(f,p,r)){relAdd(p,f,-2,'Abgewiesene Anfragen');return{ok:false,t:`${N} lehnt ab.`};}amkPactMake(p,f,r);return{ok:true,t:`${N} nimmt das Bündnis gegen ${FACTIONS[r].name} an.`};}
    if(!amkIndAccept(f,p)){relAdd(p,f,-2,'Abgewiesene Anfragen');return{ok:false,t:`${N} misstraut dir noch.`};}amkPactMake(f,p,r);return{ok:true,t:`${N} schließt sich dir gegen ${FACTIONS[r].name} an.`};}
  if(act==='amkkette'){if(!amkRatDo(p,'kette',f))return{ok:false,t:'Der Rat hat sich gerade erst versammelt.'};return{ok:true,t:`Die Bundeskette mit ${N} ist geknüpft.`};}
  return null;}

// ---------- 4. Tributreich (Altepetl) der Mexica ----------
function amkAltOn(f){return amkInd(f)&&amkGrp(f)==='meso'&&facPid(f)!=='tlaxcala';}
function amkAltL(f){const F=S.fac[f];return F&&F.altL!=null?F.altL:1;}
const AMK_ALTN=['mild','üblich','hart'];
function amkIntCost(){return Math.round(80*amkEC());}
function amkAltRound(){if(S.scen)return;const done={};
  for(const f of PLAYABLE){if(!isHumanP(f)&&amkAltOn(f)){const F=S.fac[f];F.altL=rivals(f).some(x=>atWar(f,x)&&!amkInd(x))?0:1;}}
  for(let pi=0;pi<S.prov.length;pi++){const P=S.prov[pi];if(!P.alt)continue;const f=P.owner;if(!amkAltOn(f)||isCapProv(pi)){delete P.alt;continue;}if(done[f])continue;
    const L=amkAltL(f);let p=0.003+0.006*L;if(provOrder(pi)<0)p+=0.02;if(amkPoxAge(pi)!=null)p+=0.01;
    let foe=null;for(const q of ADJ[pi]||[]){const w=S.prov[q].owner;if(w!=='frei'&&w!==f&&w!=='horde'&&S.fac[w]&&alive(w)&&atWar(w,f)){foe=w;break;}}if(foe)p+=0.015;
    if(Math.random()>=p)continue;done[f]=1;const nm=PROV_DEF[pi].name;
    if(S.armies.some(a=>a.f===f&&a.p===pi&&a.units.length>=2)){P.unrest=Math.min(8,(P.unrest||0)+1);P.uw='Murren über den Tribut';if(f===S.player)addLog(`In ${nm} murren die Fürsten über den Tribut. Dein Heer vor Ort hält sie noch in Schach.`,true,'warn');continue;}
    delete P.alt;
    if(foe){P[OWN()]=foe;P.amkO=foe;P.unrest=1;P.uw='Überläufer';P.build=null;P.rebel=0;if(foe===S.player)S.known[pi]=true;
      if(f===S.player||foe===S.player||knows(f))addLog(`${nm} verweigert ${FACTIONS[f].name} den Tribut und schließt sich ${FACTIONS[foe].name} an.`,true,f===S.player?'bad':foe===S.player?'good':'info');}
    else{weltLoose(f,pi);P.amkO='frei';if(f===S.player||knows(f))addLog(`${nm} verweigert den Tribut und sagt sich von ${FACTIONS[f].name} los.`,true,f===S.player?'bad':'info');}}
  // KI gliedert sehr selten ein, wenn sie reich und ruhig ist
  for(const f of PLAYABLE){if(isHumanP(f)||!amkAltOn(f)||Math.random()>0.01)continue;const F=S.fac[f],c=amkIntCost();if(F.gold<c*6)continue;
    const pi=provsOf(f).find(i=>S.prov[i].alt&&provOrder(i)>3);if(pi!=null){F.gold-=c;delete S.prov[pi].alt;S.prov[pi].unrest=Math.min(8,(S.prov[pi].unrest||0)+2);S.prov[pi].uw='Altepetl eingegliedert';}}}

// ---------- 5. Mitʼa und Qhapaq Ñan ----------
const AMK_ANDES=['cusco','lima','cajamarca','charcas','collao','quito','santiago','atacama','tucuman','kolumbien','wari','moche'];
function amkAndes(pi){return AMK_ANDES.includes(PROV_DEF[pi].id);}
function amkInkaOn(f){return amkInd(f)&&amkGrp(f)==='anden';}
function amkQN(f){const F=S&&S.fac[f];if(!F||!amkOn()||!amkInkaOn(f))return 0;if(F.qn==null)F.qn=facPid(f)==='inka'?1:0;return F.qn;}
function amkMitaCost(){return Math.round(50*amkEC());}
function amkMitaOn(f){const F=S.fac[f];return!!(F&&F.mita&&F.mita.u>S.turn);}
function amkMitaCan(f){const F=S.fac[f];return amkOn()&&amkInkaOn(f)&&!(F.mita&&F.mita.cd>S.turn)&&F.gold>=amkMitaCost();}
function amkMita(f){if(!amkMitaCan(f))return false;const F=S.fac[f];F.gold-=amkMitaCost();F.mita={u:S.turn+10,cd:S.turn+20};addMod(f,'build',-0.25,10,'Mitʼa');F.qn=Math.min(3,amkQN(f)+1);
  if(f===S.player)addLog('Die Mitʼa ist ausgerufen: Jede Dorfgemeinschaft schickt Arbeiter für Straßen, Terrassen und Speicher. Das Reich gibt ihnen Speise, Chicha und Kleidung. 10 Runden lang kostet Bauen ein Viertel weniger, und die Reichsstraße wächst.',true,'good');return true;}
function amkStep(a,i,j,c){if(!amkOn())return c;const L=amkQN(a.f);if(!L)return c;if(S.prov[i].owner===a.f&&S.prov[j].owner===a.f&&amkAndes(i)&&amkAndes(j))return Math.round(c*[1,0.85,0.75,0.65][L]);return c;}
function amkAttr(a,r){if(r<=0||!amkOn())return r;const L=amkQN(a.f);if(L&&S.prov[a.p].owner===a.f&&amkAndes(a.p))return r*[1,0.75,0.5,0.4][L];return r;}
function amkMitaAI(){for(const f of PLAYABLE){if(isHumanP(f)||!amkMitaCan(f))continue;if(S.fac[f].gold>amkMitaCost()*3&&Math.random()<0.15)amkMita(f);}}

// ---------- 6. Rat der Haudenosaunee (und Ratsfeuer anderer Völker des Nordens) ----------
function amkRatOn(f){return amkOn()&&amkInd(f)&&(amkGrp(f)==='nord'||['irokesen_v','haudeno'].includes(facPid(f)));}
function amkRat(f){const F=S.fac[f];if(!F.rat)F.rat={v:60,t:-99,n0:provsOf(f).length};return F.rat;}
function amkRatName(f){return['irokesen_v','haudeno'].includes(facPid(f))?'Rat der Haudenosaunee':'Ratsfeuer';}
function amkRatCan(f){return amkRatOn(f)&&S.turn-amkRat(f).t>=8;}
function amkRatJoin(f){for(const pi of provsOf(f))for(const q of ADJ[pi]||[]){const P=S.prov[q];if(P.owner==='frei'&&isAct(q)&&amkAm(q)&&PROV_DEF[q].lat>25&&!P.prot)return q;}return null;}
function amkRatChain(f){return rivals(f).filter(e=>amkEur(e)&&!atWar(f,e)&&!(dip(f,e).nap>S.turn)&&borders(f,e));}
function amkRatOpts(f){const R=amkRat(f),j=amkRatJoin(f);return[
  {k:'frieden',l:'Den Großen Frieden erneuern',d:'Ordnung +1 für 12 Runden, Beziehung +6 zu allen Nachbarn, Einigkeit +10',ok:true},
  {k:'aufnahme',l:'Ein Nachbarvolk in den Bund aufnehmen',d:j!=null?`${PROV_DEF[j].name} schließt sich friedlich an. Braucht Einigkeit 60, kostet 30`:'Kein freies Nachbarvolk',ok:j!=null&&R.v>=60},
  {k:'krieg',l:'Den Kriegsbeschluss fassen',d:'Angriff +10 % für 10 Runden. Braucht Einigkeit 40, kostet 20',ok:R.v>=40}];}
function amkRatDo(f,k,arg){if(!amkRatCan(f))return false;const R=amkRat(f),me=f===S.player,RN=amkRatName(f);
  if(k==='frieden'){addMod(f,'order',1,12,'Großer Frieden');for(const x of amNb(f))relAdd(f,x,6,'Großer Frieden');R.v=clamp(R.v+10,0,100);if(me)addLog(`${RN}: Die Clanmütter und Sachems erneuern das Gesetz des Großen Friedens. Die Nationen sprechen mit einer Stimme.`,true,'good');}
  else if(k==='kette'){const e=arg||amkRatChain(f)[0];if(!e||!amkEur(e)||atWar(f,e))return false;const d=dip(f,e);d.nap=S.turn+20;relAdd(f,e,20,'Bundeskette');addMod(f,'trade',3,15,'Bundeskette');R.v=clamp(R.v-5,0,100);
    if(me||e===S.player||knows(f))addLog(`${RN} knüpft mit ${FACTIONS[e].name} die Bundeskette: ein Bund aus Wampum-Gürteln, Geschenken und Versprechen. 20 Runden lang herrscht Frieden zwischen ihnen.`,true,'info');}
  else if(k==='aufnahme'){const q=amkRatJoin(f);if(q==null||R.v<60)return false;const P=S.prov[q];P[OWN()]=f;P.amkO=f;P.unrest=1;P.uw='Aufnahme in den Bund';P.build=null;P.rebel=0;R.v=clamp(R.v-30,0,100);
    const tus=['irokesen_v','haudeno'].includes(facPid(f))&&!R.tus;if(tus)R.tus=1;if(me)S.known[q]=true;
    if(me||knows(f))addLog(tus?`Die Tuscarora, aus dem Süden vertrieben, werden als sechste Nation in den Bund aufgenommen. Sie sitzen nun am Ratsfeuer von Onondaga. ${PROV_DEF[q].name} gehört zu ${FACTIONS[f].name}.`:`Ein Nachbarvolk in ${PROV_DEF[q].name} tritt dem Bund von ${FACTIONS[f].name} bei.`,true,me?'good':'info');}
  else if(k==='krieg'){if(R.v<40)return false;addMod(f,'atk',0.1,10,'Kriegsbeschluss des Rates');R.v=clamp(R.v-20,0,100);if(me)addLog(`${RN}: Die Kriegshäuptlinge erhalten den Auftrag. Das Kriegsbeil ist ausgegraben.`,true,'warn');}
  else return false;R.t=S.turn;return true;}
function amkRatRound(){for(const f of PLAYABLE){if(!alive(f)||!amkRatOn(f))continue;const R=amkRat(f),n=provsOf(f).length,war=rivals(f).some(x=>atWar(f,x)),lost=Math.max(0,(R.n0||n)-n);
    R.v=clamp(R.v+(war?-0.5:1.5)-lost*6,0,100);R.n0=n;amkMod(f,'def',R.v>=50?0.1:0,'Verteidigung des Langhauses');
    if(isHumanP(f)||!amkRatCan(f)||Math.random()>0.12)continue;
    const j=amkRatJoin(f),ch=amkRatChain(f).filter(e=>relation(f,e)<30);
    if(R.v<40)amkRatDo(f,'frieden');else if(j!=null&&R.v>=60&&Math.random()<0.3)amkRatDo(f,'aufnahme');else if(ch.length&&Math.random()<0.5)amkRatDo(f,'kette',ch[0]);else amkRatDo(f,'frieden');}}

// ---------- 7. Pferdekultur der Ebenen ----------
const AMK_PLAINS=['texas','neumexiko','sonora','illinois'];
function amkPlains(pi){const d=PROV_DEF[pi];if(AMK_PLAINS.includes(d.id))return true;return d.lon>-112&&d.lon<-88&&d.lat>27&&d.lat<50&&pter(pi)==='plain';}
function amkHerds(f){return amkInd(f)?provsOf(f).filter(amkPlains).length:0;}
function amkHorseOn(f){return amkOn()&&!!(S.amk&&S.amk.horse)&&amkHerds(f)>0;}
function amkCavMul(f){try{if(!amkHorseOn(f))return 1;return 1-Math.min(0.4,0.1*amkHerds(f));}catch(e){return 1;}}
function amkHorseRound(){const W=amkW();if(W.horse)return;const e=ep();if(!(e>=4||(e===3&&(S.year||0)>=1680)))return;W.horse=true;if(e>=4)return;
  addLog('Nach dem Aufstand der Pueblo-Völker von 1680 fallen die Herden der Spanier in Santa Fe in andere Hände. Über Tausch und Raub gelangen die Pferde zu Apachen, Komantschen und den Völkern der Ebenen. In wenigen Jahrzehnten werden aus Fußjägern Reitervölker: Wer Grasland hält, kann jetzt Reiter ausheben, und jede Provinz im Grasland macht sie billiger.',true,'info');}

// ---------- Ordnung, Steuern, Runde ----------
function amkOrderParts(pi,f){const out=[];if(!amkOn()||f==='frei')return out;const P=S.prov[pi],W=S.amk;
  if(P.colT&&AMK_COL[P.colT]){const C=AMK_COL[P.colT];if(P.colT==='mine'&&PROV_DEF[pi].id==='charcas')out.push(['Mita von Potosí',-2]);else out.push([C.n,C.ord]);}
  if(W&&W.raid&&W.raid[pi]&&amkInd(f))out.push(['Landnahme an der Grenze',-0.5]);
  if(P.alt){const L=amkAltL(f);out.push(['Eigener Tlatoani',1.5]);if(L)out.push(['Tributlast',-L]);}
  if(amkAndes(pi)&&amkInkaOn(f)){if(amkMitaOn(f))out.push(['Mitʼa: Arbeit gegen Speisung',1]);if(amkQN(f)>=2)out.push(['Qhapaq Ñan',0.5]);}
  if(amkRatOn(f)){const v=amkRat(f).v;if(v>=60)out.push(['Großer Frieden',1]);else if(v<25)out.push(['Zerstrittener Rat',-1]);}
  if(W&&W.vice&&W.vice[f]){const V=W.vice[f].find(x=>x.r===PROV_DEF[pi].reg);if(V)out.push([V.a,0.5]);}
  return out;}
function amkInc(pi,v){if(!amkOn())return v;const P=S.prov[pi];if(P.owner==='frei')return v;
  if(P.colT&&AMK_COL[P.colT]){const C=AMK_COL[P.colT];v*=C.inc;if(C.flat)v+=C.flat*(AMK_SILVER.includes(PROV_DEF[pi].id)?2:1)*EPOCH_INC[ep()];}
  if(P.alt)v*=[0.55,0.75,0.95][amkAltL(P.owner)];
  return v;}
function amkRound(){if(!amkOn())return;amkW();
  try{amkOwnRound();}catch(e){console.warn('Amerika Besitz',e);}
  try{amkPoxRound();}catch(e){console.warn('Amerika Seuche',e);}
  try{amkAltRound();}catch(e){console.warn('Amerika Altepetl',e);}
  try{amkMitaAI();}catch(e){console.warn('Amerika Mitʼa',e);}
  try{amkRatRound();}catch(e){console.warn('Amerika Rat',e);}
  try{amkHorseRound();}catch(e){console.warn('Amerika Pferde',e);}
  try{amkPactRound();}catch(e){console.warn('Amerika Bündnisse',e);}}
// Spielstand-Migration (aus migrate(s) aufgerufen, s ist der geladene Stand)
function amkMigrate(s){if(!s)return;if(!s.amk)s.amk={pox:null,poxDone:false,horse:false,offer:{},vice:{},raid:{}};const W=s.amk;
  if(!W.offer)W.offer={};if(!W.vice)W.vice={};if(!W.raid)W.raid={};if(W.pox)delete W.pox;
  // altes Einzelereignis „Das fremde Fieber“ schon erlebt oder Epoche vorbei: keine zweite Welle
  if(!W.poxDone&&((s.epoch||0)>=4||Object.values(s.fac||{}).some(F=>F&&F.amPox)))W.poxDone=true;
  if((s.epoch||0)>=4)W.horse=true;}

// ---------- UI: Provinzfenster ----------
function amkProvHtml(pi){if(!amkOn())return'';const P=S.prov[pi],f=S.player,own=P.owner===f;let h='';
  const a=amkPoxAge(pi);if(a!=null)h+=`<p class="note badc">Fremdes Fieber: Die Seuche aus der Alten Welt wütet hier noch ${4-a} ${4-a===1?'Runde':'Runden'}.</p>`;
  if(own&&amkColEl(pi)){const cur=P.colT&&AMK_COL[P.colT],c=amkColCost();
    h+=`<h3>Kolonie</h3>`+(cur?`<p class="note">${cur.ico} <b>${cur.n}</b>: ${esc(cur.d)}<br>${esc(amkColFx0(P.colT,pi))}</p>`:`<p class="note">Was soll aus dieser Kolonie werden? Die Wahl bestimmt Ertrag, Ordnung und das Verhältnis zu den Völkern ringsum.</p>`);
    h+=`<div class="list">${AMK_COLK.filter(k=>k!==P.colT).map(k=>{const C=AMK_COL[k],okL=C.ok(pi),ok=okL&&(!cur||S.fac[f].gold>=c);
      return`<button class="btn block" data-act="amkcol" data-k="${k}"${ok?'':' disabled'}>${C.ico} ${cur?'Umwidmen zu '+C.n+' · '+c+' Gold':C.n}<small>${esc(okL?amkColFx0(k,pi):C.why)}</small></button>`;}).join('')}</div>`;}
  if(own&&P.alt){const c=amkIntCost();h+=`<h3>Altepetl</h3><p class="note">Ein unterworfener Stadtstaat: Der eigene Tlatoani regiert weiter und schickt Tribut (Tributhöhe ${AMK_ALTN[amkAltL(f)]}, einstellbar im Reichsfenster). Wird er zu hart bedrückt oder stehen Feinde an der Grenze, kann er abfallen.</p><div class="row"><button class="btn" data-act="amkint"${S.fac[f].gold>=c?'':' disabled'}>Voll eingliedern · ${c} Gold · Unruhe +2</button></div><p class="note" style="margin:2px 0 0">Danach volle Steuern statt Tribut, der Tlatoani verliert seine Macht. Nicht umkehrbar.</p>`;}
  if(own&&amkAndes(pi)&&amkQN(f))h+=`<p class="note">Qhapaq Ñan, Ausbau ${amkQN(f)} von 3: Heere ziehen hier schneller und leiden weniger unter Mangel. Rasthäuser (Tambos) und Läufer (Chaskis) verbinden das Reich.</p>`;
  if(own&&amkHorseOn(f)&&amkPlains(pi))h+=`<p class="note">Grasland mit Pferdeherden: Reiter werden billiger.</p>`;
  return h;}
function amkProvAct(act,pi,k){const P=S.prov[pi],f=S.player,F=S.fac[f];if(P.owner!==f)return false;
  if(act==='amkcol'){if(!AMK_COL[k])return false;if(P.colT){const c=amkColCost();if(F.gold<c)return false;F.gold-=c;}return amkColSet(pi,k);}
  if(act==='amkint'){const c=amkIntCost();if(!P.alt||F.gold<c)return false;F.gold-=c;delete P.alt;P.unrest=Math.min(8,(P.unrest||0)+2);P.uw='Altepetl eingegliedert';addLog(`${PROV_DEF[pi].name} ist jetzt voll eingegliedert. Volle Steuern, aber die Fürsten grollen.`,true,'info');return true;}
  return false;}

// ---------- UI: Reichsfenster ----------
function amkHtml(){if(!amkOn()||!S)return'';const f=S.player,F=S.fac[f],W=amkW();let b='';
  {const NW=amkEpNW();if(NW&&(provsOf(f).some(amkAm)||amkInd(f))){const n=Object.keys(NW.inf).filter(k=>S.turn-NW.inf[k]<4).length;
    b+=`<h3>Das fremde Fieber</h3><p class="note">Seit Runde ${NW.ep.t0} zieht eine Seuchenwelle durch die Neue Welt, gerade in ${n} ${n===1?'Provinz':'Provinzen'}. Wo sie wütet, stirbt bei den indigenen Völkern binnen drei Runden rund ein Drittel der Menschen, dazu viele Krieger. Kolonien trifft es schwächer.</p>`;}}
  if(amkAltOn(f)){const T=provsOf(f).filter(pi=>S.prov[pi].alt),L=amkAltL(f);
    b+=`<h3>Tributreich</h3><p class="note">${T.length?`Tributpflichtige Altepetl: ${T.map(pi=>esc(PROV_DEF[pi].name)).join(', ')}.`:'Keine tributpflichtigen Altepetl.'} Unterworfene Städte behalten ihren Tlatoani und zahlen Tribut in Kakao, Baumwollmänteln, Federn und Jade. Sie sind ruhiger als voll eingegliederte Provinzen, fallen aber leichter ab, wenn Feinde nahe sind.</p>
    <div class="seg">${AMK_ALTN.map((n,i)=>`<button data-amk="altL:${i}" class="${L===i?'on':''}">${n[0].toUpperCase()+n.slice(1)}</button>`).join('')}</div>
    <p class="note">Mild: 55 % der Steuern, kaum Abfall. Üblich: 75 %, Ordnung −1. Hart: 95 %, Ordnung −2, häufiger Abfall.</p>`;}
  if(amkInkaOn(f)){const q=amkQN(f),on=amkMitaOn(f),c=amkMitaCost(),cd=F.mita&&F.mita.cd>S.turn?F.mita.cd-S.turn:0;
    b+=`<h3>Mitʼa und Qhapaq Ñan</h3><p class="note">Reichsstraße: Ausbau ${q} von 3. In eigenen Andenprovinzen ziehen Heere ${[0,15,25,35][q]} % schneller und leiden ${[0,25,50,60][q]} % weniger unter Mangel. Jede Mitʼa baut die Straße weiter aus.</p>
    ${on?`<p class="note">Die Mitʼa läuft noch ${F.mita.u-S.turn} Runden: Bauen −25 %, Ordnung +1 in den Anden.</p>`:`<button class="btn block" data-amk="mita"${amkMitaCan(f)?'':' disabled'}>Mitʼa ausrufen · ${c} Gold für Speise und Chicha · 10 Runden Bauen −25 %${cd?` · wieder in ${cd} Runden`:''}</button>`}`;}
  if(amkRatOn(f)){const R=amkRat(f),can=amkRatCan(f),ch=amkRatChain(f);
    b+=`<h3>${amkRatName(f)}</h3><div class="mbar" style="height:8px;border-radius:4px;background:rgba(128,128,128,.25);overflow:hidden;margin:4px 0"><i style="display:block;height:100%;width:${Math.round(R.v)}%;background:${R.v>=60?'var(--good)':R.v<25?'var(--danger)':'#d8a52a'}"></i></div>
    <p class="note"><b>Einigkeit ${Math.round(R.v)} von 100.</b> Frieden stärkt den Rat, Krieg und verlorenes Land schwächen ihn. Ab 50: Verteidigung +10 %. Ab 60: Ordnung +1. Unter 25: Ordnung −1. ${can?'Der Rat kann einberufen werden.':`Nächste Versammlung in ${8-(S.turn-R.t)} Runden.`}</p>
    <div class="list">${amkRatOpts(f).map(o=>`<button class="btn block" data-amk="rat:${o.k}"${can&&o.ok?'':' disabled'}>${o.l}<small>${esc(o.d)}</small></button>`).join('')}${ch.slice(0,3).map(e=>`<button class="btn block" data-amk="rat:kette:${e}"${can?'':' disabled'}>Bundeskette mit ${esc(FACTIONS[e].name)} knüpfen<small>Beziehung +20, Handel +3 für 15 Runden, 20 Runden Nichtangriff, Einigkeit −5</small></button>`).join('')}</div>`;}
  if(amkInd(f)&&amkHerds(f)>0)b+=`<h3>Pferdekultur</h3><p class="note">${W.horse?`Deine ${amkHerds(f)} Graslandprovinzen halten Pferdeherden: Reiter kosten ${Math.round((1-amkCavMul(f))*100)} % weniger.`:'Noch gibt es keine Pferde in den Ebenen. Sie kommen mit den Fremden aus dem Süden, spätestens nach 1680.'}</p>`;
  if(amkEur(f)){const own=provsOf(f).filter(amkAm);if(own.length){const cnt={};for(const pi of own){const k=S.prov[pi].colT||'_';cnt[k]=(cnt[k]||0)+1;}const V=W.vice[f]||[];
    b+=`<h3>Kolonien in der Neuen Welt</h3><p class="note">${AMK_COLK.filter(k=>cnt[k]).map(k=>`${AMK_COL[k].ico} ${cnt[k]} ${AMK_COL[k].n}`).join(' · ')||'Noch keine Kolonieart gewählt.'}${cnt._?` · ${cnt._} ohne Wahl (im Provinzfenster festlegen)`:''}</p>${V.length?`<p class="note">Kolonialverwaltung: ${V.map(x=>`<b>${esc(x.t)}</b>`).join(', ')}. ${esc(V[0].a)}: Ordnung +0,5 in diesen Regionen.</p>`:''}`;}}
  const P=[];for(const k in S.dip){const d=S.dip[k];if(!d.amkP||d.amkP.done)continue;const[a,c]=k.split('|');if(a!==f&&c!==f)continue;P.push(`${esc(FACTIONS[a===f?c:a].name)} gegen ${esc(FACTIONS[d.amkP.r].name)}`);}
  if(P.length)b+=`<p class="note">Bündnisse gegen einen gemeinsamen Feind: ${P.join(', ')}.</p>`;
  return b;}
function amkReichAct(v){const f=S.player,[k,x,y]=String(v).split(':');
  if(k==='altL'&&amkAltOn(f)){S.fac[f].altL=clamp(+x||0,0,2);return true;}
  if(k==='mita')return amkMita(f);
  if(k==='rat'){const ok=amkRatDo(f,x,y);if(ok&&x==='aufnahme'){try{applyKnown&&applyKnown();refreshOwnership();}catch(e){}}return ok;}
  return false;}
function amkWire(){document.querySelectorAll('[data-amk]').forEach(b=>b.onclick=()=>{const k=b.dataset.amk,run=()=>{if(amkReichAct(k))AUDIO.sfx('click');else AUDIO.sfx('error');renderTop();renderSheet();openOverview();};if(k==='mita')confirmAct('Mitʼa ausrufen',`Kosten ${amkMitaCost()} Gold für Speise und Chicha. 10 Runden Bauen −25 %, Ordnung +1, die Reichsstraße wird ausgebaut. Danach 10 Runden Pause.`,'Ausrufen',run,()=>openOverview());else run();});}
function weltEvents(){const W=S.welt;if(!W||!W.Q||!W.Q.length)return[];const out=[];
  for(const x of W.Q.splice(0)){const E=WELT_EV[x.k];if(!E)continue;try{if(E.ok&&!E.ok(x.ctx))continue;}catch(e){continue;}
    const E2=Object.assign({},E,{img:typeof E.img==='function'?E.img(x.ctx):E.img,opts:E.opts.map(o=>Object.assign({},o,{cost:o.cost?()=>o.cost(x.ctx):null}))});out.push({E:E2,ctx:x.ctx});}
  return out;}
// Spuren auf der Karte (in syncMarks eingehängt)
function weltMarks(P,pi,at,c,r){const W=S.welt;if(!W)return;if(weltOn(pi)){if(!MKM.seuche)MKM.seuche=new THREE.MeshBasicMaterial({color:'#c8b234',transparent:true,opacity:0.2,depthWrite:false});const m=mk(MKG.disc,MKM.seuche,c.x,groundAt(c.x,c.z)+0.012,c.z,r+0.18);m.rotation.x=-Math.PI/2;}const d=W.dis[pi];if(!d||S.turn-d.t>=WELT_DIS[d.k].dur)return;
  if(d.k==='vulkan'){mkSmoke(...at(0.8,1.15),1.4,true);mkSmoke(...at(1.1,1.3),1,true);}
  else if(d.k==='beben'){for(const[a,k]of[[2.2,1.05],[2.6,0.9],[3.0,1.1],[0.4,1]]){const[x,z]=at(a,k);mk(MKG.mound,MKM.mound,x,groundAt(x,z),z,0.035,0.025,0.045);}mkSmoke(...at(2.6,0.9),0.6,false);}
  else if(d.k==='flut'){if(!MKM.flut)MKM.flut=new THREE.MeshBasicMaterial({color:'#4f84a8',transparent:true,opacity:0.42,depthWrite:false});const[x,z]=at(5.6,1.15);const m=mk(MKG.disc,MKM.flut,x,groundAt(x,z)+0.01,z,r*0.9);m.rotation.x=-Math.PI/2;}}
const MOD_NAMES={trade:'Handel',order:'Ordnung',tax:'Steuern',grow:'Wachstum',rp:'Forschung',atk:'Angriff',gar:'Garnison'};
function modText(m){return m.k==='order'?`${MOD_NAMES.order} ${fmtNum(m.v)}`:`${MOD_NAMES[m.k]} ${m.v>0?'+':'−'}${(Math.abs(m.v)*100).toLocaleString('de-DE')} %`;}

const WONDERS=[
  {id:'akademie',ep:0,name:'Akademie',desc:'Forschung +15 %',cost:500,turns:6,fx:{rp:0.15},cult:6},
  {id:'amphitheater',ep:0,name:'Großes Amphitheater',desc:'Ordnung +1,5 überall',cost:450,turns:5,fx:{order:1.5},cult:5},
  {id:'basilika',ep:1,name:'Große Basilika',desc:'Ordnung +2 überall',cost:650,turns:6,fx:{order:2},cult:7},
  {id:'bibliothek',ep:1,name:'Große Bibliothek',desc:'Forschung +20 %',cost:650,turns:6,fx:{rp:0.2},cult:7},
  {id:'kathedrale',ep:2,name:'Gotische Kathedrale',desc:'Ordnung +2 überall',cost:850,turns:7,fx:{order:2},cult:9},
  {id:'universitas',ep:2,name:'Erste Universität',desc:'Forschung +25 %',cost:850,turns:7,fx:{rp:0.25},cult:8},
  {id:'palast',ep:3,name:'Barockpalast',desc:'Steuern +10 %',cost:1000,turns:7,fx:{tax:0.1},cult:10},
  {id:'arsenal',ep:3,name:'Großes Arsenal',desc:'Angriff +10 %',cost:950,turns:6,fx:{atk:0.1},cult:6},
  {id:'triumph',ep:4,name:'Triumphbogen',desc:'Angriff +10 %, Ordnung +1',cost:1100,turns:6,fx:{atk:0.1,order:1},cult:10},
  {id:'boerse',ep:4,name:'Börse',desc:'Steuern +15 %',cost:1100,turns:6,fx:{tax:0.15},cult:8},
  // Großbauten der übrigen Welt (26.12.): bis dahin gab es zehn, alle aus Europa. cu = Kulturraum, der sie errichten kann
  {id:'ahnentempel',ep:0,cu:'cn',name:'Ahnentempel des Kaisers',desc:'Ordnung +1,5 überall',cost:470,turns:5,fx:{order:1.5},cult:6,al:['hall']},
  {id:'kanal',ep:0,cu:'cn',name:'Großer Bewässerungskanal',desc:'Steuern +8 %',cost:520,turns:6,fx:{tax:0.08},cult:4,al:['hall']},
  {id:'pagode',ep:1,cu:'cn',name:'Pagode von Luoyang',desc:'Ordnung +2 überall',cost:650,turns:6,fx:{order:2},cult:8,mdl:'lmk_pagode',al:['hindu']},
  {id:'hofakademie',ep:1,cu:'cn',name:'Kaiserliche Hofakademie',desc:'Forschung +20 %',cost:650,turns:6,fx:{rp:0.2},cult:6,al:['hall']},
  {id:'sternwarte',ep:2,cu:'cn',name:'Himmelsuhr und Sternwarte',desc:'Forschung +25 %',cost:850,turns:7,fx:{rp:0.25},cult:8,al:['hall']},
  {id:'kaiserkanal',ep:2,cu:'cn',name:'Kaiserkanal',desc:'Steuern +10 %',cost:900,turns:7,fx:{tax:0.1},cult:6,al:['hall']},
  {id:'verbotenestadt',ep:3,cu:'cn',name:'Verbotene Stadt',desc:'Steuern +8 %, Ordnung +1',cost:1050,turns:7,fx:{tax:0.08,order:1},cult:11,al:['palace']},
  {id:'sommerpalast',ep:4,cu:'cn',name:'Alter Sommerpalast',desc:'Ordnung +2,5 überall',cost:1100,turns:6,fx:{order:2.5},cult:11,al:['palace']},
  {id:'schreininsel',ep:1,cu:'jp',name:'Großer Schrein von Ise',desc:'Ordnung +2 überall',cost:640,turns:6,fx:{order:2},cult:8,al:['hall']},
  {id:'grosserbuddha',ep:2,cu:'jp',name:'Großer Buddha von Nara',desc:'Ordnung +2 überall',cost:850,turns:7,fx:{order:2},cult:9,al:['hall']},
  {id:'reiherburg',ep:3,cu:'jp',name:'Burg des Weißen Reihers',desc:'Verteidigung +12 %',cost:980,turns:6,fx:{def:0.12},cult:7,mdl:'lmk_himeji',al:['keep']},
  {id:'kabuki',ep:4,cu:'jp',name:'Großes Theater von Edo',desc:'Ordnung +2,5 überall',cost:1050,turns:6,fx:{order:2.5},cult:10,al:['hall']},
  {id:'stupa',ep:0,cu:'ind',name:'Große Stupa',desc:'Ordnung +1,5 überall',cost:470,turns:5,fx:{order:1.5},cult:7,al:['hindu']},
  {id:'nalanda',ep:1,cu:'ind',name:'Klosteruniversität Nalanda',desc:'Forschung +22 %',cost:680,turns:6,fx:{rp:0.22},cult:8,al:['hindu']},
  {id:'sonnentempel',ep:2,cu:'ind',name:'Sonnentempel',desc:'Ordnung +2 überall',cost:850,turns:7,fx:{order:2},cult:9,al:['hindu']},
  {id:'mausoleum',ep:3,cu:'ind',name:'Marmornes Mausoleum',desc:'Steuern +8 %, Ordnung +1',cost:1050,turns:7,fx:{tax:0.08,order:1},cult:12,mdl:'lmk_taj',al:['mughal']},
  {id:'sternhof',ep:4,cu:'ind',name:'Jantar Mantar',desc:'Forschung +20 %',cost:1050,turns:6,fx:{rp:0.2},cult:8,al:['mughal']},
  {id:'bronzetrommel',ep:0,cu:'sea',name:'Heiligtum der Bronzetrommeln',desc:'Ordnung +1,5 überall',cost:440,turns:5,fx:{order:1.5},cult:6,al:['hindu']},
  {id:'huegeltempel',ep:1,cu:'sea',name:'Tempelberg der Ahnen',desc:'Ordnung +2 überall',cost:640,turns:6,fx:{order:2},cult:7,al:['hindu']},
  {id:'angkorwat',ep:2,cu:'sea',name:'Tempelstadt Angkor',desc:'Ordnung +2, Steuern +5 %',cost:920,turns:7,fx:{order:2,tax:0.05},cult:12,mdl:'lmk_angkor',al:['hindu']},
  {id:'goldpagode',ep:3,cu:'sea',name:'Goldene Pagode',desc:'Ordnung +2,5 überall',cost:980,turns:6,fx:{order:2.5},cult:10,al:['hindu']},
  {id:'koenigsdamm',ep:4,cu:'sea',name:'Königlicher Werfthafen',desc:'Steuern +12 %',cost:1050,turns:6,fx:{tax:0.12},cult:7,al:['hall']},
  {id:'feuertempel',ep:1,cu:'ost',name:'Großer Feuertempel',desc:'Ordnung +2 überall',cost:650,turns:6,fx:{order:2},cult:7,al:['fire', 'apadana']},
  {id:'hausderweisheit',ep:2,cu:'ost',name:'Sternwarte des Kalifen',desc:'Forschung +25 %',cost:850,turns:7,fx:{rp:0.25},cult:9,al:['mosque_b']},
  {id:'alhambra',ep:2,cu:'ost',name:'Palast der Löwen',desc:'Steuern +8 %',cost:870,turns:7,fx:{tax:0.08},cult:9,mdl:'lmk_alhambra',al:['mosque_b']},
  {id:'grossmoschee',ep:3,cu:'ost',name:'Große Kuppelmoschee',desc:'Ordnung +2,5 überall',cost:1000,turns:7,fx:{order:2.5},cult:11,al:['mosque_b']},
  {id:'basar',ep:4,cu:'ost',name:'Gedeckter Basar',desc:'Steuern +14 %',cost:1050,turns:6,fx:{tax:0.14},cult:7,al:['mosque_b']},
  {id:'koenigsstele',ep:0,cu:'afr',name:'Königsstelen',desc:'Ordnung +1,5 überall',cost:440,turns:5,fx:{order:1.5},cult:7,mdl:'lmk_stelen',al:['stele']},
  {id:'goldmarkt',ep:1,cu:'afr',name:'Goldmarkt der Karawanen',desc:'Steuern +8 %',cost:600,turns:6,fx:{tax:0.08},cult:5,al:['chief']},
  {id:'lehmmosch',ep:2,cu:'afr',name:'Große Lehmmoschee',desc:'Ordnung +2 überall',cost:830,turns:6,fx:{order:2},cult:9,mdl:'lmk_djenne',al:['mudmosque']},
  {id:'gelehrtenstadt',ep:3,cu:'afr',name:'Gelehrtenviertel von Timbuktu',desc:'Forschung +22 %',cost:950,turns:7,fx:{rp:0.22},cult:9,al:['mudmosque']},
  {id:'koenigsgraeber',ep:4,cu:'afr',name:'Königsgräber',desc:'Ordnung +2,5 überall',cost:1000,turns:6,fx:{order:2.5},cult:10,al:['chief']},
  {id:'felsenkirchen',ep:2,cu:'hab',name:'Felsenkirchen von Lalibela',desc:'Ordnung +2,5 überall',cost:850,turns:7,fx:{order:2.5},cult:11,mdl:'lmk_lalibela',al:['felsk']},
  {id:'gondarburg',ep:4,cu:'hab',name:'Palastburg von Gondar',desc:'Verteidigung +12 %',cost:1000,turns:6,fx:{def:0.12},cult:8,al:['gondar']},
  {id:'grosserkurgan',ep:0,cu:'stp',name:'Großer Kurgan',desc:'Angriff +8 %',cost:430,turns:5,fx:{atk:0.08},cult:5,al:['khan']},
  {id:'goldenejurte',ep:1,cu:'stp',name:'Goldene Jurte',desc:'Angriff +10 %',cost:600,turns:5,fx:{atk:0.1},cult:6,al:['khan']},
  {id:'khanstadt',ep:2,cu:'stp',name:'Residenz des Großkhans',desc:'Steuern +10 %',cost:850,turns:6,fx:{tax:0.1},cult:7,al:['khan']},
  {id:'grosspyramide',ep:2,cu:'ame',name:'Große Pyramide',desc:'Ordnung +2 überall',cost:820,turns:6,fx:{order:2},cult:9,al:['pyramid']},
  {id:'haupttempel',ep:3,cu:'ame',name:'Haupttempel',desc:'Angriff +8 %, Ordnung +1',cost:950,turns:6,fx:{atk:0.08,order:1},cult:11,mdl:'lmk_templomayor',al:['pyramid']},
  {id:'sonnenfestung',ep:3,cu:'ame',name:'Königsstraße der Anden',desc:'Steuern +10 %',cost:980,turns:7,fx:{tax:0.1},cult:7,al:['pyramid']},
  {id:'ratshaus',ep:4,cu:'ame',name:'Haus des Großen Rates',desc:'Ordnung +3 überall',cost:950,turns:5,fx:{order:3},cult:9,al:['hall']},
];
const WCU=f=>{const c=facCul(f);return{chinesisch:'cn',koreanisch:'cn',japanisch:'jp',indisch:'ind',suedostasiatisch:'sea',khmer:'sea',suedost:'sea',afrikanisch:'afr',habescha:'hab',steppe:facPid(f)==='osmanen'?'ost':'stp',indigen:'ame',arabisch:'ost',semitisch:'ost',persisch:'ost',aegyptisch:'ost',berber:'ost',punisch:ep()>=2?'ost':'eu',kaukasisch:'ost'}[c]||'eu';};
const W_ALT={ost:{akademie:1,bibliothek:1,amphitheater:1,arsenal:1},afr:{},hab:{basilika:1},eu:1};   // welche der zehn alten Bauten andere Kulturräume ebenfalls kennen
function wonderDarf(f,W){const c=WCU(f);if(W.cu)return W.cu===c||W.cu==='afr'&&c==='hab';return c==='eu'||!!(W_ALT[c]&&W_ALT[c][W.id]);}
const WONDER_BY={};WONDERS.forEach(W=>WONDER_BY[W.id]=W);
const wonderCost=W=>Math.round(W.cost*EPOCH_COST[ep()]);
function wonderSum(f,k){let s=0;for(const id in(S&&S.wonders)||{}){const w=S.wonders[id];if(S.prov[w.pi].owner===f&&WONDER_BY[id].fx[k])s+=WONDER_BY[id].fx[k];}return s;}
function startWonder(f,pi,id){const W=WONDER_BY[id],c=wonderCost(W);if(S.fac[f].gold<c||S.wbuild[f]||S.wonders[id])return false;S.fac[f].gold-=c;S.wbuild[f]={id,pi,t:W.turns,paid:c};return true;}
function wonderRound(){
  for(const f in S.wbuild){
    const w=S.wbuild[f];if(!w)continue;const W=WONDER_BY[w.id];
    if(!alive(f)||S.prov[w.pi].owner!==f){delete S.wbuild[f];if(f===S.player)addLog(`Der Bau von ${W.name} wurde abgebrochen.`,true,'bad');continue;}
    if(S.wonders[w.id]){S.fac[f].gold+=Math.round(w.paid/2);delete S.wbuild[f];if(f===S.player)addLog(`${W.name} wurde anderswo zuerst vollendet. Die Hälfte der Kosten fließt zurück.`,true,'bad');continue;}
    if(--w.t<=0){S.wonders[w.id]={pi:w.pi};delete S.wbuild[f];addLog(`${FACTIONS[f].name} vollendet ${W.name} in ${PROV_DEF[w.pi].city}.`,true,f===S.player?'good':'info');if(f===S.player)try{chronAdd('wonder',`${W.name} in ${PROV_DEF[w.pi].city} vollendet`);}catch(e){}}
  }
}
function wondersHtml(){
  const f=S.player,wb=S.wbuild[f];let h=`<h3>Großbauten</h3>`;
  if(wb){const W=WONDER_BY[wb.id];h+=`<div class="prog" style="margin:0 0 10px"><span>${W.name} in ${esc(PROV_DEF[wb.pi].city)}</span><span class="pbar"><i style="width:${Math.round((1-wb.t/W.turns)*100)}%"></i></span><span class="num">${wb.t} R.</span></div>`;}
  const list=WONDERS.filter(W=>W.ep<=ep()&&W.ep>=ep()-1&&!S.wonders[W.id]&&wonderDarf(f,W)).reverse();
  if(list.length)h+='<div class="list">'+list.map(W=>{const c=wonderCost(W),ok=!wb&&S.fac[f].gold>=c;return`<div class="rcard"><b>${W.name}</b><small>${W.desc} · Kultur +${W.cult} pro Runde · ${W.turns} Runden${wb?' · Ein Großbau läuft bereits':''}</small><button class="btn${ok?' primary':''}" data-act="wonder" data-w="${W.id}"${ok?'':' disabled'}>${c} Gold</button></div>`;}).join('')+'</div>';
  else h+='<p class="note">Alle Großbauten dieser Zeit sind vergeben.</p>';
  return h+'<p class="note">Jeder Großbau existiert nur einmal. Wer zuerst fertig ist, bekommt ihn. Wer die Provinz erobert, übernimmt ihn.</p>';
}
const WMESH=[];const WGEO=new THREE.ConeGeometry(0.08,0.62,4),WMAT=new THREE.MeshPhongMaterial({color:'#e4b86c',emissive:'#4a3010',shininess:20,flatShading:true});
function syncWonders(){
  WMESH.forEach(m=>scene.remove(m));WMESH.length=0;if(!S)return;
  const by={};for(const id in S.wonders){const pi=S.wonders[id].pi;by[pi]=(by[pi]||0)+1;const c=CAP[pi],k=by[pi];const m=new THREE.Mesh(WGEO,WMAT);m.position.set(c.x-0.28-0.18*(k-1),c.hd+0.31,c.z+0.22);m.visible=!(KIT_ON&&KIT[ep()]);scene.add(m);WMESH.push(m);}
}
function culturePerTurn(f){
  const own=provsOf(f);let c=own.reduce((s,pi)=>s+S.prov[pi].b.temple,0)+own.length*0.2;
  c+=TECHS.filter(t=>t.br===2&&hasTech(f,t.id)).length*0.5;
  for(const id in S.wonders)if(S.prov[S.wonders[id].pi].owner===f)c+=WONDER_BY[id].cult;
  return Math.round(c*10)/10;
}
function victoryHtml(){
  const f=S.player,n=provsOf(f).length,a=activeCount(),dom=Math.round(n/a*100),last=ep()===EPOCHS.length-1,g=S.fac[f].gold,c=Math.floor(S.culture[f]||0);
  const bar=(l,v,max,note)=>`<div class="vrow"><div class="vlab"><b>${l}</b><span>${note}</span></div><span class="pbar"><i style="width:${clamp(v/max*100,0,100)}%"></i></span></div>`;
  return`<h3>Siegbedingungen</h3>`+bar('Herrschaft',n,winTarget(),`${n} von ${winTarget()} Provinzen${last?'':' · gilt im Napoleonischen Zeitalter'}`)
    +bar('Kultur',c,VIC_CULT,`${c.toLocaleString('de-DE')} von ${VIC_CULT.toLocaleString('de-DE')} · +${culturePerTurn(f).toLocaleString('de-DE')} pro Runde`)
    +(S.victory?`<p class="note" style="color:var(--good)">Sieg errungen: ${S.victory}</p>`:'');
}
function modsHtml(){const ms=S.mods.filter(m=>m.f===S.player);return ms.length?`<h3>Laufende Ereignisse</h3><ul class="log">${ms.map(m=>`<li><span>${m.t>=999?'dauerhaft':m.t+' '+(m.t===1?'Runde':'Runden')}</span>${esc(m.label)}: ${modText(m)}</li>`).join('')}</ul>`:'';}
function checkVictory(){if(scenOn())return;
  if(S.victory)return false;const f=S.player;let type=null,txt='';
  const others=PLAYABLE.filter(x=>x!==f&&alive(x)).length;
  if((ep()===EPOCHS.length-1&&provsOf(f).length>=winTarget())||(S.turn>10&&others===0)){type='Herrschaft';txt=`${FACTIONS[f].name} beherrscht ${(()=>{const g=CUL_GRP[facCul(f)];return g==='amerika'?'die Neue Welt':g==='orient'?'den Orient und das Mittelmeer':g==='afrika'?'Afrika und das Mittelmeer':g==='indien'?'Indien und den Westen Asiens':g==='steppe'?'die Steppe und ihre Nachbarn':'Europa';})()}.`;}
  else if((S.culture[f]||0)>=VIC_CULT){type='Kultur';txt=`${FACTIONS[f].name} prägt Kunst, Wissen und Glauben eines ganzen Kontinents.`;}
  if(!type)return false;
  S.victory=type;save(KEY_AUTO);AUDIO.sfx('win');try{achGrant('v_'+type);achWin();}catch(e){}
  showModal(`${heroHtml('game_win',S.turn,false)}<h2>Sieg: ${type}</h2><p class="sub">${fmtYear(S.year)} · Runde ${S.turn}</p><p>${esc(txt)}</p><p class="note">Du kannst weiterspielen, solange du willst.</p>`,[{label:'Das Buch des Reiches',fn:()=>openReichBook('last')},{label:'Rückblick',fn:()=>openReview()},{label:'Weiterspielen',cls:'primary'}]);
  return true;
}

// Ereignisse
const ownProv=f=>{const o=provsOf(f);return o.length?{pi:rnd1(o)}:null;};
const NOTHING={label:'Ablehnen',desc:()=>'Nichts geschieht',fx:()=>{}};
const DYN_EV=[
  {id:'krank',title:()=>'Der Herrscher erkrankt',text:()=>{const R=dynOf(S.player).ruler;return`${R.n} liegt mit hohem Fieber darnieder. Die Ärzte sind uneins, der Hof flüstert schon über die Nachfolge.`;},ctx:f=>{const R=dynOf(f).ruler;return R.age>=45&&!R.ill?{}:null;},opts:[
    {label:'Die besten Ärzte holen',cost:()=>Math.round(90*G()),desc:()=>'Der Herrscher erholt sich wahrscheinlich',fx:f=>{const R=dynOf(f).ruler;R.ill=S.turn;if(Math.random()<0.15)R.tr=[...new Set([...R.tr,'kraenklich'])];}},
    {label:'Für ihn beten lassen',desc:()=>'Ordnung +1 für 4 Runden, aber 25 % Gefahr, dass er kränklich bleibt',fx:f=>{const R=dynOf(f).ruler;R.ill=S.turn;addMod(f,'order',1,4,'Gebete für den Herrscher');if(Math.random()<0.25)R.tr=[...new Set([...R.tr,'kraenklich'])];}}]},
  {id:'erbstreit',title:()=>'Streit unter den Erben',text:()=>{const D=dynOf(S.player),k=D.kids.filter(x=>x.age>=16);return`${k[0].n} und ${k[1].n} streiten offen darum, wer den Thron erben soll. Der Adel ergreift Partei.`;},ctx:f=>dynOf(f).kids.filter(x=>x.age>=16).length>=2?{}:null,opts:[
    {label:'Den Ältesten bestätigen',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>{const D=dynOf(f);const k=[...D.kids].sort((a,b)=>b.age-a.age)[0];D.heir=k.id;addMod(f,'order',1,5,'Klare Thronfolge');}},
    {label:'Den Fähigsten wählen',desc:()=>'Der Erbe mit den meisten guten Eigenschaften, Ordnung −1 für 4 Runden',fx:f=>{const D=dynOf(f);const sc=k=>k.tr.filter(t=>!RUL_TRAITS[t].neg).length-k.tr.filter(t=>RUL_TRAITS[t].neg).length;const k=D.kids.filter(x=>x.age>=16).sort((a,b)=>sc(b)-sc(a))[0];D.heir=k.id;addMod(f,'order',-1,4,'Übergangener Erbe');}}]},
  {id:'brautwerbung',title:()=>'Eine Brautwerbung',text:c=>`Gesandte aus ${FACTIONS[c.g].name} bitten um die Hand eines Kindes deines Hauses. Eine Verbindung würde beide Häuser einen.`,ctx:f=>{const D=dynOf(f);if(!D.kids.some(k=>k.age>=16&&!k.sp))return null;const L=marryTargets(f).filter(g=>relation(g,f)>=0&&inContact(f,g));return L.length?{g:rnd1(L)}:null;},opts:[
    {label:'Zustimmen',desc:c=>`Beziehung zu ${FACTIONS[c.g].name} +${WED_REL}, Handel wird wahrscheinlicher`,fx:(f,c)=>{const D=dynOf(f),k=D.kids.find(k=>k.age>=16&&!k.sp&&!k.bet);if(k&&alive(c.g))dynWed(f,k,c.g,true);else{relAdd(f,c.g,WED_REL,'Heirat');dip(f,c.g).wed=S.turn;}}},
    {label:'Ablehnen',desc:c=>`Beziehung zu ${FACTIONS[c.g].name} −10`,fx:(f,c)=>{relAdd(f,c.g,-(10),'Brautwerbung abgelehnt');}}]},
  {id:'talent',title:()=>'Der Erbe zeigt Talent',text:()=>{const h=dynHeir(S.player);return`Die Lehrer berichten Erstaunliches über ${h.n}. Wohin soll seine Ausbildung führen?`;},ctx:f=>{const h=dynHeir(f);return h&&h.age>=10&&h.age<16&&!h.tal?{}:null;},opts:[
    {label:'Ins Feldlager',desc:()=>'Wird sicher kriegerisch',fx:f=>{const h=dynHeir(f);h.tal=1;dynOf(f).edu='krieg';h.tr=['kriegerisch'];}},
    {label:'An die Akademie',cost:()=>Math.round(40*G()),desc:()=>'Wird sicher weise',fx:f=>{const h=dynHeir(f);h.tal=1;dynOf(f).edu='gel';h.tr=['weise'];}},
    {label:'In die Kanzlei',desc:()=>'Wird sicher ein guter Verwalter',fx:f=>{const h=dynHeir(f);h.tal=1;dynOf(f).edu='verw';h.tr=['verwalter'];}}]},
  {id:'thronwarnung',title:()=>'Sorge um die Thronfolge',text:()=>`Der Herrscher altert, doch kein Erbe ist bestimmt. Der Kanzler drängt: Ohne Nachfolger droht nach seinem Tod ein Machtkampf.`,ctx:f=>{const D=dynOf(f);return D.ruler.age>=55&&!dynHeir(f)&&!(D.warnT>S.turn-12)?(D.warnT=S.turn,{}):null;},opts:[
    {label:'Später darum kümmern',desc:()=>'Unter Hof → Familie kannst du heiraten oder adoptieren',fx:()=>{}}]}];
