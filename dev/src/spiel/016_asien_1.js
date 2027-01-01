// ===== Asien Stufe 1: Mandat des Himmels (China), Tributsystem, Shogunat (Japan) =====
function mandOn(f){try{return!!(S&&f&&f!=='frei'&&f!=='horde'&&S.fac[f]&&addonOn('as')&&facCul(f)==='chinesisch');}catch(e){return false;}}
function mandOf(f){const F=S&&S.fac[f];return F&&F.mand!=null?F.mand:50;}
function mandName(m){return m>75?'unangefochten':m>=50?'gefestigt':m>=25?'brüchig':'verloren';}
function shoOn(f){try{return!!(S&&f&&f!=='frei'&&S.fac[f]&&addonOn('as')&&facCul(f)==='japanisch'&&ep()>=2);}catch(e){return false;}}
function sankinCost(f){f=f||(S&&S.player);const sh=f&&S&&S.fac[f]&&S.fac[f].shogun&&S.shogun===f;return Math.round(60*EPOCH_COST[ep()]*(sh?0.7:1));}
function dlOf(pi){const P=S.prov[pi];return P.dl!=null?P.dl:60;}
function triOver(f){for(const x of rivals(f)){const d=dip(f,x);if(d.tri===x)return x;}return null;}
function trisOf(f){return rivals(f).filter(x=>dip(f,x).tri===f);}
function borders(a,b){const B=new Set(provsOf(b));return provsOf(a).some(pi=>[...(ADJ_ALL[pi]||ADJ[pi])].some(q=>B.has(q)));}
// Kann o (Mandatsträger) t als Tributstaat aufnehmen?
function triCan(o,t){if(!mandOn(o)||mandOf(o)<60||o===t||!alive(t)||t==='horde'||mandOn(t))return false;const d=dip(o,t);
  if(d.st==='war'||d.vas||d.tri||triOver(t))return false;return facPower(t)<facPower(o)*0.6&&borders(o,t);}
function triAccept(t,o){if(isHuman(t))return false;const r=relation(t,o),q=facPower(t)/Math.max(1,facPower(o));return r>=0||q<0.35||(r>=-15&&Math.random()<0.4);}
function triStart(o,t){const d=dip(o,t);d.tri=o;d.triT=S.turn;relAdd(o,t,8,'Tributgesandtschaft');
  if(o===S.player||t===S.player)addLog(`${FACTIONS[t].name} schickt Tributgesandte an den Hof von ${FACTIONS[o].name}. Sie bringen Geschenke und erhalten reichere zurück, dazu Handelsrechte.`,true,'good');}
function triEnd(o,t,why){const d=dip(o,t);if(d.tri!==o)return;d.tri=null;if(o===S.player||t===S.player)addLog(`Das Tributverhältnis zwischen ${FACTIONS[o].name} und ${FACTIONS[t].name} endet${why?': '+why:'.'}`,true,'warn');}
function mandRound(){const e=ep();
  for(const f of PLAYABLE){if(!alive(f)||!mandOn(f))continue;const F=S.fac[f],own=provsOf(f);if(!own.length)continue;
    if(F.mand==null)F.mand=50;let m=F.mand;
    const ords=own.map(pi=>provOrder(pi)),avg=ords.reduce((a,b)=>a+b,0)/ords.length,low=ords.filter(o=>o<0).length/ords.length;
    const E=F.eco,hung=E&&E.foodR!=null&&E.foodR<0.9;
    let tg=35+avg*3.5-low*40-(hung?15:0)+((typeof regionHeld==='function'&&(regionHeld(f,'cn_nord')||regionHeld(f,'cn_mitte')))?8:0)+trisOf(f).length*2;
    tg=clamp(tg,5,95);const dN=own.length-(F.mandN==null?own.length:F.mandN);F.mandN=own.length;
    m=clamp(m+(tg-m)*0.06+clamp(dN,-3,3)*2,0,100);
    // Himmelszeichen: Flut, Dürre, Komet – seltene Schläge, die das Mandat ins Wanken bringen
    if(Math.random()<0.015){const d=12+Math.round(Math.random()*10),W=['Der Gelbe Fluss bricht aus seinem Bett','Eine Dürre lässt die Ernte verdorren','Ein Komet steht über der Hauptstadt','Heuschrecken fallen über die Felder her'];m=clamp(m-d,0,100);
      if(f===S.player||knows(f))addLog(`${rnd1x(W)}: In ${FACTIONS[f].name} fragen die Menschen, ob der Himmel dem Herrscher noch gewogen ist. Mandat −${d}.`,true,f===S.player?'bad':'info');}
    // Zeitenwende: Mit jeder neuen Epoche steht das Mandat neu auf dem Prüfstand
    if(F.mandE!==e){if(F.mandE!=null)m=clamp(m-15,0,100);F.mandE=e;}
    F.mand=Math.round(m*10)/10;
    // Dynastiewechsel: das Mandat ist verloren, ein neues Haus greift nach dem Thron
    if((F.mandX==null||S.turn-F.mandX>=40)&&(m<15&&Math.random()<0.03||m<25&&Math.random()<0.01)){F.mandX=S.turn;
      try{const D=dynOf(f);D.house=neuesHaus(f,D.house);const r=orName(newPerson('m',30+Math.floor(Math.random()*15)),f);adultTraits(r);D.ruler=r;D.since=S.turn;}catch(er){}
      F.gold=Math.round(F.gold*0.7);F.mand=45;addMod(f,'order',-1,6,'Dynastiewechsel');
      for(const t of trisOf(f))triEnd(f,t,'der Dynastiewechsel hat die Gesandten verunsichert');
      if(f===S.player||knows(f))addLog(`Das Mandat des Himmels ist auf ein neues Haus übergegangen: In ${FACTIONS[f].name} herrscht jetzt das ${hausN((dynOf(f)||{}).house)}.`,true,f===S.player?'bad':'info');}}
  // Tributstaaten: kleine Zahlungen, Handel, regelmäßige Gesandtschaften
  for(const k in S.dip){const d=S.dip[k];if(!d.tri)continue;const[a,b]=k.split('|'),o=d.tri,t=o===a?b:a;
    if(!alive(o)||!alive(t)){d.tri=null;continue;}
    if(d.st==='war'){d.tri=null;if(S.fac[o])S.fac[o].mand=clamp(mandOf(o)-8,0,100);if(o===S.player||t===S.player)addLog(`Krieg zwischen ${FACTIONS[o].name} und ${FACTIONS[t].name}: Das Tributverhältnis ist zerbrochen.`,true,'warn');continue;}
    if(!mandOn(o)||mandOf(o)<40){triEnd(o,t,`${FACTIONS[o].name} hat das Mandat des Himmels nicht mehr fest in der Hand`);continue;}
    // Gold fließt über tributeParts im Haushalt (Tributgesandtschaften)
    if((S.turn-(d.triT||0))%10===9)relAdd(o,t,3,'Tributgesandtschaft');}
  // KI-Mandatsträger werben vorsichtig um Tributstaaten (selten)
  for(const o of PLAYABLE){if(!alive(o)||isHuman(o)||!mandOn(o)||mandOf(o)<60||Math.random()>0.03)continue;
    const C=rivals(o).filter(t=>triCan(o,t));if(!C.length)continue;const t=rnd1x(C);
    if(isHuman(t)){S.triAsk=S.triAsk||{};if(S.triAsk[o+'|'+t]>S.turn-30)continue;S.triAsk[o+'|'+t]=S.turn;if(t===S.player)triOffer(o);continue;}if(triAccept(t,o))triStart(o,t);}}
function triOffer(o){addLog(`${FACTIONS[o].name} lädt dich ein, Tribut an ihren Hof zu schicken: Vorrang ihres Herrschers, dafür Gegengeschenke und Handelsrechte (+${Math.round(2*EPOCH_INC[ep()])} Gold je Runde). Annehmen kannst du im Diplomatiefenster.`,true,'info');}
function shoRound(){
  for(const f of PLAYABLE){if(!alive(f)||!shoOn(f))continue;const F=S.fac[f],own=provsOf(f),cap=capitalOf(f);if(!own.length)continue;
    // Entfernung zur Hauptstadt über eigenes Land
    const dist={};if(cap!=null){const q=[cap];dist[cap]=0;const O=new Set(own);while(q.length){const x=q.shift();for(const y of (ADJ_ALL[x]||ADJ[x])){if(O.has(y)&&dist[y]==null){dist[y]=dist[x]+1;q.push(y);}}}}
    let sum=0,n=0;const sk=F.sankin>S.turn;
    for(const pi of own){const P=S.prov[pi];if(pi===cap){P.dl=100;continue;}if(P.dl==null)P.dl=60;const ds=dist[pi]==null?6:dist[pi],o=provOrder(pi);
      const tg=clamp(62-ds*4+(o>3?5:o<0?-15:0)+(sk?22:0)+(F.shogun&&S.shogun===f?8:0),5,95);P.dl=Math.round(clamp(P.dl+(tg-P.dl)*0.08,0,100)*10)/10;sum+=P.dl;n++;
      if(P.dl<15&&own.length>2&&Math.random()<0.03){const nm=PROV_DEF[pi].name;try{weltLoose(f,pi);}catch(er){P[OWN()]='frei';}P.dl=null;
        if(f===S.player||knows(f))addLog(`Der Daimyō von ${nm} sagt sich von ${FACTIONS[f].name} los.`,true,f===S.player?'bad':'info');}}
    F.dlAvg=n?Math.round(sum/n):100;
    if(!isHuman(f)&&!sk&&n&&F.dlAvg<45&&F.gold>sankinCost(f)*2&&Math.random()<0.2)sankinIssue(f);}}
function sankinIssue(f){const F=S.fac[f],c=sankinCost(f);if(F.gold<c||F.sankin>S.turn)return false;F.gold-=c;F.sankin=S.turn+20;
  if(f===S.player)addLog('Sankin-kōtai: Die Daimyō müssen abwechselnd am Hof wohnen und ihre Familien dort lassen. Teuer für alle, aber ihre Treue wächst.',true,'good');return true;}
function oasRound(){if(!S||!addonOn('as'))return;try{mandRound();}catch(e){console.warn('Mandat',e);}try{shoRound();}catch(e){console.warn('Shogunat',e);}}
function oasOrderParts(pi,f){const out=[];if(mandOn(f)){const m=mandOf(f);if(m>75)out.push(['Mandat des Himmels',1]);else if(m<25)out.push(['Mandat verloren',m<15?-2:-1]);}
  if(shoOn(f)&&!isCapProv(pi)){const l=dlOf(pi);if(l<30)out.push(['Daimyō unzufrieden',-1.5]);else if(l>75)out.push(['Treue Daimyō',0.5]);}return out;}
function oasHtml(){const f=S.player;let b='';
  if(mandOn(f)){const m=mandOf(f),T=trisOf(f),C=rivals(f).filter(t=>triCan(f,t)&&knows(t));
    b+=`<h3>Mandat des Himmels</h3><div class="mbar" style="height:8px;border-radius:4px;background:rgba(128,128,128,.25);overflow:hidden;margin:4px 0"><i style="display:block;height:100%;width:${Math.round(m)}%;background:${m>75?'var(--good)':m<25?'var(--danger)':'#d8a52a'}"></i></div>
    <p class="note"><b>${Math.round(m)} von 100 · ${mandName(m)}.</b> Hohe Ordnung, gehaltene Kernprovinzen in Nord- oder Mittelchina und Tributstaaten stärken das Mandat. Unruhige Orte und Hunger schwächen es, jeder gewonnene oder verlorene Ort wirkt sofort. Über 75: Ordnung +1 und Steuern +5 %. Unter 25: Ordnung sinkt, unter 15 droht ein Dynastiewechsel.</p>
    <p class="note">${T.length?`Tributstaaten: ${T.map(t=>esc(FACTIONS[t].name)).join(', ')}.`:'Noch keine Tributstaaten.'} ${m>=60?(C.length?`Mögliche Tributstaaten (im Diplomatiefenster anbieten): ${C.slice(0,4).map(t=>esc(FACTIONS[t].name)).join(', ')}.`:'Kleinere Nachbarn können im Diplomatiefenster als Tributstaat aufgenommen werden.'):'Ab Mandat 60 kannst du kleineren Nachbarn den Tributstatus anbieten.'}</p>`;}
  else{const o=triOver(f);if(o)b+=`<p class="note">Du schickst Tribut an ${esc(FACTIONS[o].name)} und erhältst Gegengeschenke und Handelsrechte (+${Math.round(2*EPOCH_INC[ep()])} Gold je Runde).</p>`;}
  if(shoOn(f)){const own=provsOf(f).filter(pi=>!isCapProv(pi)),F=S.fac[f],low=own.filter(pi=>dlOf(pi)<30).sort((a,b)=>dlOf(a)-dlOf(b)),sk=F.sankin>S.turn,c=sankinCost();
    b+=`<h3>Shogunat · Treue der Daimyō</h3><p class="note">Jeder Ort wird von einem Daimyō gehalten. Durchschnittliche Treue <b>${own.length?Math.round(own.reduce((s,pi)=>s+dlOf(pi),0)/own.length):100}</b>. Ferne und unruhige Orte werden untreu. Unter 30 sinkt die Ordnung, unter 15 kann sich ein Daimyō lossagen.${low.length?` Untreu: ${low.slice(0,5).map(pi=>`${esc(PROV_DEF[pi].name)} ${Math.round(dlOf(pi))}`).join(', ')}.`:''}</p>
    ${sk?`<p class="note">Sankin-kōtai gilt noch ${F.sankin-S.turn} Runden.</p>`:`<button class="btn block" data-sankin="1"${F.gold>=c?'':' disabled'}>Sankin-kōtai erlassen · ${c} Gold · 20 Runden stark steigende Treue</button>`}`;}
  return b;}
function triHtml(f,btn){const p=S.player,d=dip(p,f);if(!addonOn('as'))return'';
  if(d.tri===p)return`<p class="note">${esc(FACTIONS[f].name)} ist dein Tributstaat.</p>`+btn('untri','Tributverhältnis beenden','danger');
  if(d.tri===f)return`<p class="note">Du bist Tributstaat von ${esc(FACTIONS[f].name)}.</p>`+btn('untri','Tributverhältnis beenden','danger');
  if(triCan(p,f))return btn('tri',`Tributstatus anbieten · Mandat ${Math.round(mandOf(p))}`,'',d.tried&&d.tried.tri===S.turn);
  if(triCan(f,p)&&!isHuman(f))return btn('trito','Tribut an diesen Hof schicken · Gegengeschenke und Handelsrechte');
  return'';}
function triAct(f,act){const p=S.player,d=dip(p,f),N=FACTIONS[f].name;
  if(act==='untri'){const o=d.tri;if(!o)return null;triEnd(o,o===p?f:p,'auf deinen Wunsch');relAdd(p,f,-5,'Tribut gekündigt');return{ok:true,t:'Das Tributverhältnis ist beendet.'};}
  if(act==='tri'){d.tried=d.tried||{};d.tried.tri=S.turn;if(!triCan(p,f))return{ok:false,t:'Nicht möglich.'};if(triAccept(f,p)){triStart(p,f);return{ok:true,t:`${N} nimmt den Tributstatus an.`};}relAdd(p,f,-3,'Tribut abgelehnt');return{ok:false,t:`${N} lehnt ab und hält sich für ebenbürtig.`};}
  if(act==='trito'){if(!triCan(f,p))return{ok:false,t:'Nicht möglich.'};triStart(f,p);return{ok:true,t:`Deine Gesandten sind auf dem Weg an den Hof von ${N}.`};}
  return null;}
function epShield(){return!!S&&ep()>0&&S.epochTurn!=null&&S.turn<S.epochTurn+EPOCH_SHIELD;}
function shielded(){return S.turn<dif().grace||epShield();}
const BROLE_E=[{},{},{cav:{chg:20,atk:9,def:7}},{missile:{range:18,ratk:8,ammo:24,atk:3.5,def:3.5,gun:true}},{missile:{range:20,ratk:9,ammo:28,atk:5,def:5,mor:64,gun:true},cav:{chg:14}}];
const REP=[{id:'rep_mil',br:0,name:'Militärische Lehren',d:'Angriff +3 %, Garnisonen +3 % je Stufe',fx:{atk:0.03,gar:0.03}},{id:'rep_eco',br:1,name:'Verwaltungsreformen',d:'Steuern +3 %, Baukosten −2 % je Stufe',fx:{tax:0.03,build:-0.02}},{id:'rep_cul',br:2,name:'Gelehrsamkeit',d:'Forschung +4 %, Ordnung +0,2 je Stufe',fx:{rp:0.04,order:0.2}}];
/* Ab der Frühen Neuzeit forscht ein großes Reich mit 150 bis 260 Punkten bei Kosten um 50: jede Runde ein Wissen, nach 24 Runden war alles erforscht, das Zeitalter dauert 37 (gemessen 01.01.2027).
   Das teuerste Drittel der Zeit braucht darum mindestens zwei Runden. Kleine Reiche brauchen ohnehin länger, ältere Künste und Geschichten bleiben wie sie sind */
const FO_ZWEI=new Map();
function foSchwer(t){if(!t||t.rep||S.scen||ep()<3||t.ep!==ep())return false;const e=ep();if(!FO_ZWEI.has(e)){const L=TECHS.filter(x=>x.ep===e&&!x.xc).map(x=>x.cost).sort((a,b)=>a-b);FO_ZWEI.set(e,L[Math.floor(L.length*2/3)]||1e9);}return t.cost>=FO_ZWEI.get(e);}
const foSchritt=(f,t,g)=>foSchwer(t)?Math.min(g,tCost(f,t)*.501):g;   // so viel bringt eine Runde höchstens
function repLv(f,br){const F=S.fac[f];return(F.rep&&F.rep[br])||0;}
function repCost(f,br){const L=TECHS.filter(t=>t.ep===ep());const avg=L.length?L.reduce((s,t)=>s+t.cost,0)/L.length:40;return Math.round(avg*1.2*(1+0.3*repLv(f,br)));}
for(const R of REP)TECH_BY[R.id]={id:R.id,br:R.br,rep:true,name:R.name,desc:R.d,get cost(){return S?repCost(S.player,R.br):40;}};
function techBonus(f,k){let s=0;if(!S||!S.fac[f]||!S.fac[f].tech)return 0;{const F=S.fac[f];if(F.rep)for(const R of REP){const n=F.rep[R.br]||0;if(n&&R.fx[k])s+=R.fx[k]*n;}}{const pk=PERKS[S.fac[f].people];if(pk&&pk[k])s+=pk[k];}const T=S.fac[f].tech;for(const t of TECHS_FX)if(T[t.id]&&t.fx[k])s+=t.fx[k];{const bx=S.fac[f].bfx;if(bx&&bx[k])s+=bx[k];}if(k!=='order')s+=modSum(f,k);if(k!=='order')s+=polSum(f,k);s+=wonderSum(f,k);s+=minSum(f,k);if(k!=='ordm')s+=rulerSum(f,k);return s;}
function rolesNow(){return ep()>=3?[...ROLE_ORDER,'art']:ROLE_ORDER;}
function unitName(f,role,e0){const e=e0!=null?e0:ep(),pid=S&&S.fac[f]&&S.fac[f].people,ov=pid&&PEOPLE[pid]&&PEOPLE[pid].units;if(e===0&&UNIT_NAMES[f]&&UNIT_NAMES[f][role])return UNIT_NAMES[f][role];if(ov&&ov[role]&&!(e===3&&pid!=='osmanen'&&facCul(f)==='griechisch')&&!(role==='missile'&&e>=3&&S&&S.fac[f]&&S.fac[f].gun))return ov[role];if(e>=3&&S&&facCul(f)==='indigen')return S.fac[f]&&S.fac[f].gun?(role==='missile'?'Musketenschützen':IND_NAMES[role]):IND_NAMES[role];if(e===0)return(UNIT_NAMES[f]||UNIT_NAMES.frei)[role]||(role==='art'?'Torsionsgeschütze':'Kanonen');{const g=S?unitCulGroup(f,e):null,T=g&&UNIT_CUL_NAMES[g]&&UNIT_CUL_NAMES[g][e];if(T&&T[role])return T[role];}return EPOCH_UNIT_NAMES[e][role]||UNIT_NAMES.frei[role];}
// Kontinente im Endlosspiel: Ostasien und Amerika lassen sich beim Start abwählen (Alte Welt immer dabei). Abgewählt = dort bleibt alles leer und inaktiv
let CONT_SEL=(()=>{try{const v=JSON.parse(localStorage.getItem('imperium.conts')||'null');if(v)return{oas:v.oas!==false,am:v.am!==false};}catch(e){}return{oas:true,am:true};})();
const CONT_TH={oas:4,am:2},CONT_N={oas:'Ostasien',am:'Amerika'};let COFF=null;
function contsApply(){COFF=null;if(!S||S.scen||!S.conts)return;const off=Object.keys(CONT_TH).filter(k=>S.conts[k]===false).map(k=>CONT_TH[k]);if(!off.length)return;COFF=PROV_DEF.map((p,i)=>off.includes(PCENTER[i].th));}
function contsClear(){if(!COFF)return;const had=new Set();S.prov.forEach((P,i)=>{if(!COFF[i])return;if(P.owner!=='frei'&&P.owner!=='horde')had.add(P.owner);P[OWN()]='frei';P.act=false;P.build=null;P.q=[];});
  S.armies=S.armies.filter(a=>!COFF[a.p]);for(const f of had){if(f===S.player||!S.fac[f])continue;if(!S.prov.some(P=>P.owner===f)){S.fac[f].alive=false;for(const k in S.dip){const[a,b]=k.split('|');if(a===f||b===f)delete S.dip[k];}}}}
function contsStart(){S.conts=Object.assign({},CONT_SEL);contsApply();contsClear();try{refreshAdj();}catch(e){}}
const isAct=i=>S?(S.prov[i].act!==false&&!(COFF&&COFF[i])):PROV_DEF[i].ep===0;

function activeCount(){let n=0;PROV_DEF.forEach((p,i)=>{if(isAct(i))n++;});return n;}
function winTarget(){const n=Math.round(activeCount()*[0.06,0.12,0.18,0.25,0.33][ep()]),a=S.worldStart===ep()&&S.startN||0;return a>=n*.8?Math.max(n,a+Math.max(6,Math.round(a*.25))):n;}// Startwelten: wer schon groß beginnt, braucht ein eigenes Ziel
function refreshAdj(){ADJ.forEach((s,i)=>{s.clear();if(!isAct(i))return;for(const n of ADJ_ALL[i])if(isAct(n))s.add(n);});}
function applyPeople(f){const pid=S&&S.fac[f]&&S.fac[f].people||SLOT_PEOPLE[f];try{const F=S&&S.fac[f];if(F){if(F.culP!==undefined&&F.culP!==pid)delete F.cul;F.culP=pid;}}catch(e){}const P=PEOPLE[pid];if(!P)return;Object.assign(FACTIONS[f],{name:P.name,color:P.color,prefix:P.prefix,desc:P.desc||''});FCOL[f].set(P.color);FMAT[f].color.set(P.color);if(DISCMAT[f])DISCMAT[f].color.set(P.color);if(FLAGTEX[f])updateFlag(f);if(BANTEX[f])updateBanner(f);}
function resetPeople(){for(const f in SLOT_PEOPLE){const P=PEOPLE[SLOT_PEOPLE[f]];Object.assign(FACTIONS[f],{name:P.name,color:P.color,prefix:P.prefix,desc:P.desc||''});FCOL[f].set(P.color);FMAT[f].color.set(P.color);if(DISCMAT[f])DISCMAT[f].color.set(P.color);if(FLAGTEX[f])updateFlag(f);if(BANTEX[f])updateBanner(f);}}
const EP_CITY={"adulis":["Adulis","Adulis","Massawa","Massawa","Massawa"],"hamasien":["Debarwa","Debarwa","Debarwa","Debarwa","Asmara"],"keren":["Senhit","Senhit","Senhit","Keren","Keren"],"amhara":[null,null,"Gondar",null,null],"latium": ["Roma", "Roma", "Rom", "Rom", "Rom"], "insubrien": ["Mediolanum", null, "Mailand", null, null], "venetien": ["Patavium", null, "Venedig", null, null], "aemilia": ["Felsina", "Bononia", "Bologna", null, null], "ligurien": ["Genua", null, "Genua", null, null], "kampanien": ["Capua", null, "Neapel", null, null], "tarent": ["Taras", "Tarentum", "Tarent", null, null], "etrurien": ["Tarquinii", "Florentia", "Florenz", null, null], "taurini": ["Taurasia", "Augusta Taurinorum", "Turin", null, null], "byzantion": ["Byzantion", "Konstantinopel", "Konstantinopel", "Istanbul", "Istanbul"], "karthago": ["Karthago", null, "Tunis", null, null], "mauretanien": ["Tingis", null, "Tanger", null, null], "caesariensis": ["Iol", "Caesarea", "Algier", null, null], "emporia": ["Leptis Magna", null, "Tripolis", null, null], "memphis": ["Memphis", null, "Kairo", null, null], "judaea": ["Jerusalem", "Aelia Capitolina", "Jerusalem", null, null], "syrien": ["Antiochia", null, "Antiochia", "Aleppo", null], "babylonien": ["Seleukeia", "Ktesiphon", "Bagdad", null, null], "phoenikien": ["Tyros", null, "Akkon", "Beirut", null], "ionien": ["Ephesos", null, "Smyrna", "Izmir", null], "galatien": ["Ankyra", null, "Ankara", null, null], "kappadokien": ["Mazaka", "Caesarea", "Kayseri", null, null], "lykaonien": ["Ikonion", null, "Konya", null, null], "bithynien": ["Nikomedia", null, "Bursa", null, null], "trapezus": ["Trapezus", null, "Trapezunt", null, null], "kolchis": ["Phasis", null, "Kutaissi", null, null], "iberia_k": ["Mtskheta", null, "Tiflis", null, null], "osroene": ["Edessa", null, "Edessa", "Urfa", null], "attika": ["Athen", null, "Athen", null, null], "achaia": ["Korinth", null, "Morea", "Korinth", null], "makedonien": ["Pella", "Thessalonike", "Thessaloniki", "Saloniki", null], "serdica": ["Serdica", null, "Sredez", "Sofia", null], "philippopolis": ["Philippopolis", null, "Plowdiw", null, null], "dakien": ["Sarmizegetusa", null, "Hunyad", null, null], "transsilvanien": ["Apulum", null, "Weißenburg", "Karlsburg", null], "dobrudscha": ["Tomis", null, "Constanța", null, null], "moesien": ["Oescus", null, "Tarnowo", null, null], "triballer": ["Naissus", null, "Niš", null, null], "dardanien": ["Scupi", null, "Skopje", null, null], "pannonien": ["Carnuntum", "Vindobona", "Wien", null, null], "aquincum": ["Aquincum", null, "Buda", "Ofen", "Pest"], "savia": ["Segestica", "Siscia", "Zagreb", "Agram", null], "noricum": ["Noreia", "Iuvavum", "Salzburg", null, null], "raetien": ["Brigantium", "Augusta Vindelicum", "Augsburg", null, null], "helvetier": ["Aventicum", null, "Zürich", null, null], "massalia": ["Massalia", "Massilia", "Marseille", null, null], "narbo": ["Narbo", null, "Narbonne", null, null], "tolosa": ["Tolosa", null, "Toulouse", null, null], "allobroger": ["Vienna", null, "Lyon", null, null], "seealpen": ["Nicaea", null, "Nizza", null, null], "arverner": ["Gergovia", "Augustonemetum", "Clermont", null, null], "bituriger": ["Avaricum", null, "Bourges", null, null], "haeduer": ["Bibracte", "Augustodunum", "Dijon", null, null], "sequaner": ["Vesontio", null, "Besançon", null, null], "aquitanien": ["Burdigala", null, "Bordeaux", null, null], "piktonen": ["Limonum", null, "Poitiers", null, null], "carnuten": ["Cenabum", "Aurelianum", "Orléans", null, null], "parisier": ["Lutetia", null, "Paris", null, null], "remer": ["Durocortorum", null, "Reims", null, null], "nervier": ["Bagacum", null, "Brügge", "Brüssel", null], "treverer": ["Titelberg", "Augusta Treverorum", "Trier", null, null], "kaleter": ["Rotomagus", null, "Rouen", null, null], "armorika": ["Darioritum", null, "Rennes", "Brest", null], "tarraco": ["Tarraco", null, "Barcelona", null, null], "edetaner": ["Saguntum", "Valentia", "Valencia", null, null], "carpetaner": ["Toletum", null, "Toledo", "Madrid", null], "turdetaner": ["Hispalis", null, "Sevilla", null, null], "gades": ["Gades", null, "Cádiz", null, null], "malaka": ["Malaka", null, "Málaga", null, null], "oretaner": ["Castulo", null, "Córdoba", null, null], "lusitanien": ["Scallabis", "Olisipo", "Lissabon", null, null], "bracarer": ["Bracara", null, "Porto", null, null], "vettonen": ["Salmantica", null, "Salamanca", null, null], "keltiberien": ["Numantia", null, "Saragossa", null, null], "cantium": ["Durovernum", null, "Canterbury", null, null], "trinovanten": ["Camulodunum", "Londinium", "London", null, null], "belgae_b": ["Venta", null, "Winchester", null, null], "briganten": ["Isurium", "Eboracum", "York", null, null], "votadiner": ["Din Eidyn", null, "Edinburgh", null, null], "laigin": ["Dún Ailinne", null, "Dublin", null, null], "ubier": ["Goldberg", "Colonia Agrippina", "Köln", null, null], "chatten": ["Mattium", null, "Frankfurt", null, null], "cherusker": ["Teutoburg", null, "Paderborn", "Hannover", null], "friesen": ["Flevum", null, "Utrecht", "Amsterdam", null], "suebi": ["Heidengraben", null, "Stuttgart", null, null], "vindeliker": ["Manching", null, "Regensburg", "München", null], "hermunduren": ["Gleichberg", null, "Nürnberg", null, null], "chauken": ["Weserland", null, "Bremen", null, null], "boier": ["Závist", null, "Prag", null, null], "quaden": ["Staré Hradisko", null, "Brünn", null, null], "semnonen": ["Semnonenhain", null, "Brandenburg", "Berlin", null], "langobarden_g": ["Bardengau", null, "Lübeck", "Hamburg", null], "angeln": ["Sliasthorp", "Haithabu", "Schleswig", null, null], "hermionen": ["Saalegau", null, "Magdeburg", "Leipzig", null], "lugier": ["Ślęża", null, "Breslau", null, null], "kotiner": ["Wawel", null, "Krakau", null, null], "veneter_w": ["Masowien", null, "Płock", "Warschau", null], "gutonen": ["Weichselmündung", null, "Danzig", null, null], "aestier": ["Truso", null, "Königsberg", null, null], "liven": ["Daugmale", null, "Riga", null, null], "esten": ["Varbola", null, "Reval", null, null], "fennen": ["Aboa", null, "Åbo", null, null], "skane": ["Uppåkra", null, "Lund", null, null], "svear": ["Uppsala", null, "Uppsala", "Stockholm", null], "viken": ["Kaupang", null, "Oslo", "Christiania", null], "trondelag": ["Lade", null, "Nidaros", "Trondheim", null], "kimbern": ["Himmerland", null, "Aalborg", null, null], "neurer": ["Kiew", null, "Kiew", null, null], "ilmen": ["Ladoga", null, "Nowgorod", null, "Sankt Petersburg"], "oka": ["Djakowo", null, "Moskau", null, null], "samara": ["Bolgar", null, "Bolgar", "Kasan", null], "kalmuken": ["Itil", null, "Sarai", "Astrachan", null], "bosporus": ["Pantikapaion", null, "Kertsch", null, null], "chersonesos": ["Chersonesos", null, "Cherson", "Bachtschyssaraj", "Sewastopol"], "olbia": ["Olbia", null, "Olbia", "Otschakow", "Odessa"], "roxolanen": ["Tanais", null, "Tana", "Asow", null], "bastarnen": ["Tyras", null, "Akkerman", null, null], "damaskus": ["Damaskus", null, null, null, null], "alexandria": ["Alexandria", null, null, null, null]};
const OAS_EP_CITY={
 zhili:["Ji","Youzhou","Yanjing","Peking","Peking"],shandong:["Linzi","Guanggu","Qingzhou","Jinan","Jinan"],henan:["Luoyang","Luoyang","Kaifeng","Kaifeng","Kaifeng"],
 shanxi:["Jinyang","Pingcheng","Taiyuan","Taiyuan","Taiyuan"],guanzhong:["Xianyang","Chang'an","Chang'an","Xi'an","Xi'an"],hexi:[null,"Guzang","Liangzhou","Liangzhou","Liangzhou"],
 amdo:[null,null,"Qingtang","Xining","Xining"],sichuan:["Chengdu","Chengdu","Chengdu","Chengdu","Chengdu"],yunnan:[null,"Dian","Dali","Kunming","Kunming"],
 hubei:["Ying","Jiangling","Jiangling","Wuchang","Wuchang"],jiangnan:["Jinling","Jiankang","Jinling","Nanjing","Jiangning"],zhejiang:[null,"Kuaiji","Hangzhou","Hangzhou","Hangzhou"],
 jiangxi:[null,"Yuzhang","Hongzhou","Nanchang","Nanchang"],hunan:["Changsha","Changsha","Tanzhou","Changsha","Changsha"],fujian:[null,"Jin'an","Quanzhou","Fuzhou","Fuzhou"],
 lingnan:["Panyu","Panyu","Guangzhou","Guangzhou","Kanton"],guangxi:[null,"Shi'an","Guizhou","Guilin","Guilin"],liaodong:["Xiangping","Xiangping","Dongjing","Liaoyang","Mukden"],
 mandschurei:[null,"Buyeo","Huining","Huining","Ningguta"],formosa:[null,null,null,"Tayouan","Taiwan-fu"],
 pjongan:["Wanggeom","Pjöngjang","Seogyeong","Pjöngjang","Pjöngjang"],hamgyong:[null,"Okjeo","Hamju","Hamhŭng","Hamhŭng"],hanseong:["Wiryeseong","Wiryeseong","Kaegyŏng","Hanseong","Hanseong"],
 gongju:["Ungjin","Ungjin","Gongju","Gongju","Gongju"],gyeongju:["Seorabeol","Seorabeol","Gyeongju","Gyeongju","Gyeongju"],jeolla:[null,"Wansan","Jeonju","Jeonju","Jeonju"],
 hakata:["Na","Na","Dazaifu","Hakata","Fukuoka"],satsuma:[null,"Hayato","Kagoshima","Kagoshima","Kagoshima"],shikoku:[null,"Tosa","Tosa","Kōchi","Kōchi"],
 chugoku:[null,"Izumo","Izumo","Yamaguchi","Hiroshima"],kinai:["Makimuku","Naniwa","Heian-kyō","Kyōto","Kyōto"],owari:[null,"Owari","Owari","Kiyosu","Nagoya"],
 hokuriku:[null,null,"Kaga","Kanazawa","Kanazawa"],kanto:[null,"Musashi","Kamakura","Edo","Edo"],mutsu:[null,null,"Hiraizumi","Sendai","Sendai"],ezo:[null,null,null,"Matsumae","Matsumae"],
 orchon:["Longcheng","Mumocheng","Ordu-Baliq","Karakorum","Erdene Zuu"],onon:["Onon-Ordu","Onon-Ordu","Delüün Boldog","Avarga","Avarga"],selenge:[null,"Selenge","Bai-Baliq","Selenge","Kjachta"],
 shangdu:["Xilin Gol","Xilin Gol","Shangjing","Shangdu","Dolon Nor"],hulunbuir:[null,"Hulun","Hulun","Hailar","Hailar"],khovd:[null,"Altai","Altai","Altai","Khovd"],
 dsungarei:[null,"Jushi","Beschbalik","Beschbalik","Ürümqi"],turfan:[null,"Gaochang","Qocho","Turfan","Turfan"],
 daiviet:["Cổ Loa","Long Biên","Đại La","Thăng Long","Thăng Long"],champa:[null,"Simhapura","Indrapura","Vijaya","Quy Nhơn"],angkor:["Vyadhapura","Vyadhapura","Yasodharapura","Longvek","Oudong"],
 ayutthaya:[null,null,"Lavo","Ayutthaya","Bangkok"],sukhothai:[null,null,"Sukhothai","Phitsanulok","Phitsanulok"],lanxang:[null,null,"Muang Sua","Luang Prabang","Luang Prabang"],
 pagan:[null,"Halin","Pagan","Ava","Amarapura"],pegu:[null,"Thaton","Thaton","Pegu","Rangun"],malakka:[null,null,"Temasek","Malakka","Malakka"],
 aceh:[null,null,"Lamuri","Kutaraja","Kutaraja"],majapahit:[null,"Kanjuruhan","Medang","Trowulan","Surabaya"],sunda:[null,"Tarumanagara","Sunda Kelapa","Banten","Batavia"],
 brunei:[null,null,"Po-ni","Brunei","Brunei"],luzon:[null,null,"Tondo","Maynila","Manila"]};
Object.assign(EP_CITY,OAS_EP_CITY);
// Städtenamen je Epoche; Landschaften, Provinzen und die Namensfunktion: 016b_ortsnamen.js
function epCity(id,e){const L=EP_CITY[id];if(!L)return null;let n=null;for(let k=0;k<=e&&k<L.length;k++)if(L[k])n=L[k];return n;}
function applyEpochLook(){if(S&&ep()===1&&spFrei())pkUrl('st_rom');maVorladen();/* sonst steht beim ersten Öffnen das Ruinenbild */needRender=3;try{syncTowns();}catch(e){console.warn('Siedlungen',e);}try{document.body.dataset.ep=ep();if(!document.getElementById('mapVig')){const v=document.createElement('div');v.id='mapVig';const gl=document.getElementById('gl');(gl&&gl.parentNode?gl.parentNode:document.body).insertBefore(v,gl?gl.nextSibling:null);}}catch(e){}ROADSIG='x';try{syncRoads();}catch(e){}try{applyEpochNames();}catch(e){console.warn('Namen',e);}try{scenNames();}catch(e){}
  const E=EPOCHS[ep()].look,haze=new THREE.Color(E.bg).lerp(new THREE.Color('#c2d4de'),0.8);
  scene.background.copy(haze);scene.fog.color.copy(haze);TMAT.uniforms.fogCol.value.copy(haze);
  TMAT.uniforms.tint.value.set(E.tint);TMAT.uniforms.tintA.value=E.ta*0.22;/* v309: späte Epochen nicht mehr grau verschleiert */
  sea.material.color.set('#13303f').lerp(new THREE.Color(E.tint),E.ta*0.6);
  syncTiles();dimTrees();syncCities();
  SEA_LINES.forEach(s=>s.ln.visible=isAct(s.a)&&isAct(s.b)&&isKnown(s.a)&&isKnown(s.b));syncOcean();
  document.body.style.setProperty('--epb',`url('${location.href.replace(/[^/]*$/,'')}img/ep_${ep()}.webp')`);TU.uEp.value=ep();WORLDS.forEach(W=>W.group.visible=W.T.ep<=ep());updateTheaterUI();
}
const _M5=new THREE.Matrix4();
function epochTechCount(f,e){return TECHS.filter(t=>t.ep===e&&!t.xc&&hasTech(f,t.id)).length;}
function epochInfo(){const e=ep(),lead=Math.max(0,...PLAYABLE.filter(alive).map(f=>epochTechCount(f,e)));return{e,lead,min:S.epochTurn+EPOCH_MIN,max:Math.max(S.epochTurn+EPOCH_MAX,S.epGrace||0),mine:epochTechCount(S.player,e),wende:hasWende(S.player,e)};}
// Geschichten: kein Epochenwechsel, auch nicht nach Sieg/Niederlage beim Weiterspielen – außer die Geschichte sieht ihn ausdrücklich vor (epochs:true)
function scenNoEpoch(){return!!(S&&S.scen&&!(SCEN[S.scen.id]&&SCEN[S.scen.id].epochs));}
function yearCapHit(){const e=ep(),E=EPOCHS[e],N=EPOCHS[e+1];return!!(S&&N&&!S.scen&&S.year>=N.year-E.ypt*2);}
function checkEpoch(){
  if(ep()>=EPOCHS.length-1||scenNoEpoch())return;
  const I=epochInfo();
  const al=PLAYABLE.filter(alive),half=al.filter(f=>hasWende(f,I.e)).length>=Math.ceil(al.length/2);
  const cap=yearCapHit();if(cap&&S.epCapT==null)S.epCapT=S.turn;if(!cap)S.epCapT=null;
  const cond=(S.turn>=I.min&&(I.wende||half))||cap,human=!S.mp&&alive(S.player);
  if(S.turn>=I.max||(cap&&S.turn>=S.epCapT+3)||(cond&&(!human||S.epGo))){S.epGo=false;S.epReady=false;S.epCapT=null;doEpoch();try{GATE_E=S.epoch;mapGate(true);}catch(e){}return;}
  if(cond&&human&&!S.epReady){S.epReady=true;addLog(cap?`Das Zeitalter ${EPOCHS[I.e].gen} neigt sich dem Ende: Du kannst das Zeitalter ${EPOCHS[I.e+1].gen} jetzt ausrufen. Spätestens in Runde ${S.epCapT+3} beginnt es von selbst.`:`Eine neue Zeit kann beginnen: Du kannst das Zeitalter ${EPOCHS[I.e+1].gen} ausrufen. Spätestens in Runde ${I.max} beginnt es von selbst.`,true,'good');}
}
// Volkswechsel des Spielers beim Epochenwechsel: neues Herrscherhaus; bei anderem Kulturkreis kulturpassende Namen und – wenn die Untertanen mehrheitlich so glauben – der Glaube des neuen Volkes
function peopleSwitch(f,c0){const F=S.fac[f],D=F&&F.dyn;if(!F)return;let c1=null;try{c1=facCul(f);}catch(e){}
  if(D){const old=D.house;let h=null;try{h=cHouse(f);}catch(e){}if(!hausListe(f)&&(!h||h===old)){h=null;try{const c=facCul(f),CH=CUL_HOUSES[c];let C=CH?CH.slice(0,clamp(ep(),0,4)+1).filter(x=>x!==old):[];if(!C.length&&!housePool(f))C=(houseList(f)[ep()]||[]).filter(x=>x!==old);if(C.length)h=CH?C[C.length-1]:rnd1x(C);}catch(e){}}
    if(h&&h!==old){D.house=h;D.since=S.turn;addLog(`Mit ${FACTIONS[f].name} kommt ein neues Herrscherhaus auf den Thron: ${hausN(h)}.`,true,'info');try{chronAdd('ruler',`${hausN(h)} folgt auf ${hausN(old)}.`);}catch(e){}}
    if(c1&&c0&&c1!==c0){const ps=[D.ruler,D.ruler&&D.ruler.sp,...(D.kids||[]),...(D.kin||[])].filter(Boolean);const was=D.ruler&&D.ruler.n;ps.forEach(p=>{try{orName(p,f);}catch(e){}});if(D.ruler&&was&&D.ruler.n!==was)addLog(`${was} herrscht nun unter dem Namen ${D.ruler.n}.`,true,'info');}}
  if(c1&&c0&&c1!==c0){const r1=CUL_REL0[c1],cur=facRel(f);if(r1&&cur&&r1!==cur){const sh=relShares(f).find(x=>x[0]===r1);if(sh&&sh[1]>=0.5){setStateRel(f,r1,'Volkswechsel');addLog(`Der Glaube deines neuen Volkes wird Staatsglaube: ${relName(r1)}.`,true,'info');}
    else addLog(`Dein neues Volk pflegt eigentlich ${relName(r1)}, doch deine Untertanen glauben überwiegend anders. Der Staatsglaube bleibt ${relName(cur)}; wechseln kannst du im Hof unter Glaube.`,true,'info');}}}
function successorOptions(f,resv){
  const e=S.epoch,cnt={};for(const pi of provsOf(f)){const g=PROV_DEF[pi].reg;cnt[g]=(cnt[g]||0)+1;}
  const cap=capitalOf(f),cr=cap!=null?PROV_DEF[cap].reg:null;
  {const OC=['chinesisch','japanisch','koreanisch','suedostasiatisch'],c0=(()=>{try{return facCul(f);}catch(e){return null;}})();
   // Ostasiatische Reiche behalten ihren Kulturraum: Regionen anderer Kultur zählen nur, wenn keine eigene gehalten wird (Chu wurde sonst zum Sultanat Aceh)
   if(OC.includes(c0)&&Object.keys(cnt).some(g=>REG_CULT[g]===c0))for(const g of Object.keys(cnt))if(REG_CULT[g]!==c0)delete cnt[g];}
  const tot=Object.values(cnt).reduce((a,b)=>a+b,0);
  // Kernland zuerst: Region mit den meisten Provinzen (Hauptstadt-Region +2). Früher fielen große Reiche durch die 30-%-Schwelle und behielten ihren antiken Namen bis 1800
  const wt=g=>cnt[g]+(g===cr?2:0),regs=Object.keys(cnt).sort((a,b)=>wt(b)-wt(a)).filter((g,i)=>i===0||cnt[g]>=Math.max(3,tot*0.25)).slice(0,3);
  const used=new Set(PLAYABLE.filter(x=>x!==f&&alive(x)).map(x=>S.fac[x].people));if(resv)for(const r of resv)used.add(r);
  const ok=id=>PEOPLE[id]&&PEOPLE[id].prefix!=='Horde'&&!used.has(id)&&id!==S.fac[f].people;
  // Volk steht in seiner Kernregion noch für diese Epoche in der Liste → Name bleibt (Funan wurde sonst um 400 zu Pyu)
  {const g0=regs[0],L0=g0&&REG[g0]&&REG[g0].p?REG[g0].p[e-1]||[]:[];if(L0.includes(S.fac[f].people))return[];}
  const opts=[];for(const g of regs){if(!REG[g]||!REG[g].p)continue;for(const id of (REG[g].p[e-1]||[]))if(ok(id)&&!opts.includes(id))opts.push(id);}
  // Wer Ostrom ist, kann immer Byzanz werden, auch wenn der Osten nicht seine größte Gegend ist
  if(e===2&&spFrei()&&S.fac[f].people==='ostrom'&&!used.has('byzanz')){const i=opts.indexOf('byzanz');if(i>=0)opts.splice(i,1);opts.unshift('byzanz');}
  // Notlösung: alle Kernvölker schon vergeben → weitere gehaltene Regionen nach Größe
  const cc0=regs[0]&&REG_CULT[regs[0]],OAS_C=['chinesisch','japanisch','koreanisch','suedostasiatisch'];
  if(!opts.length)for(const g of Object.keys(cnt).sort((a,b)=>wt(b)-wt(a))){if(!REG[g]||!REG[g].p)continue;if(OAS_C.includes(cc0)&&REG_CULT[g]!==cc0)continue;for(const id of (REG[g].p[e-1]||[]))if(ok(id)&&!opts.includes(id))opts.push(id);if(opts.length)break;}
  return opts;
}
function doEpoch(){
  try{if(!S.mp){const B=chronBook();B.story=!!(S.story&&S.story[S.player]&&S.story[S.player].done);try{const o=bkOwnSnap();if(o)B.own=o;}catch(e){}S.books=S.books||[];S.books.push(B);S.bookShow=B;S.chronStart=null;S.chronStart=null;}}catch(e){console.warn('Chronik',e);}
  for(const P of S.prov){if(!P.b)continue;P.bep=P.bep||{};for(const k in BNAMES)if((P.b[k]||0)>0&&P.bep[k]==null)P.bep[k]=ep();}
  const e=ep()+1,y0=S.year;S.epoch=e;S.epochTurn=S.turn;S.wechselT=S.turn;S.epGrace=null;S.year=EPOCHS[e].year;try{if(!S.mp){S.chronStart=chronSnap();chronAdd('epoch',`Beginn des Zeitalters ${EPOCHS[e].name}`);}}catch(er){}
  try{generationenNeu(S.year-y0);dynJump(S.year-y0);familienNach(S.year-y0);}catch(er){console.warn('Generationen',er);}
  dissolveHorde();const news={e,jahre:Math.round(S.year-y0),provs:[],spawned:[],changes:[],choice:null};
  if(S.known)REGION_LIST.forEach(R=>{if(R.provs.some(i=>S.prov[i].owner===S.player))R.provs.forEach(i=>S.known[i]=true);});
  PROV_DEF.forEach((d,i)=>{if(d.ep===e&&!(COFF&&COFF[i])){const P=S.prov[i];Object.assign(P,{act:true,owner:'frei',gar:d.gar,rec:2,pop:1,unrest:0,build:null,rebel:0});P.b={farm:1,market:d.tax>=24?1:0,barracks:0,temple:0,walls:d.gar>=14?1:0};for(const k of [...BKEYS,...EKEYS])if(P.b[k]==null)P.b[k]=0;if(P.spec==null)P.spec=1;news.provs.push(i);}});
  refreshAdj();
  PROV_DEF.forEach((d,i)=>{if(d.ep===e){const P=S.prov[i];P.cul=cultOfProv(i);P.rel=relFor(i,P.cul,e);P.cp=0;P.rp=0;}});{const cr={};for(const f of PLAYABLE){if(!S.fac[f]||!alive(f))continue;const c=capitalOf(f);cr[f]=c!=null?S.prov[c].rel:null;}const rel0=S.prov.map(P=>P.rel);religionTide(e);
    try{const me=S.player;if(!S.mp&&alive(me)){const L=provsOf(me).filter(pi=>rel0[pi]&&S.prov[pi].rel!==rel0[pi]).map(pi=>[pi,rel0[pi],S.prov[pi].rel]);news.faith={L};}}catch(er){console.warn('Glaubenswelle',er);}
    // Glaubenswelle: Wird die Hauptstadt erfasst und folgt die Mehrheit, wechselt der Staatsglaube mit (wie bisher), sonst bleibt er
    for(const f in cr){const c=capitalOf(f);if(c==null)continue;const nr=S.prov[c].rel;if(nr&&nr!==cr[f]&&nr!==facRel(f)){const sh=(relShares(f).find(x=>x[0]===nr)||[nr,0])[1];if(sh>=0.5){if(f===S.player&&!S.mp){S.fac[f].relWave={nr,old:facRel(f),c,e,sh};if(news.faith)news.faith.wave=nr;}else setStateRel(f,nr,'Glaubenswelle');}}}}
  for(const sp of EPOCHS[e].spawns||[]){
    const F=S.fac[sp.slot];if(F.alive)continue;if(SPAWN_PK[sp.slot]&&S.addons&&S.addons[SPAWN_PK[sp.slot]]===false)continue;
    const ps=sp.provs.map(id=>PI[id]).filter(i=>i!=null&&!isHumanP(S.prov[i].owner)&&!(COFF&&COFF[i]));if(!ps.length)continue;
    const prev=new Set(ps.map(i=>S.prov[i].owner).filter(o=>o!=='frei'));
    S.armies=S.armies.filter(a=>!ps.includes(a.p)||isHumanP(a.f));
    // Spielerheere in Provinzen der neuen Macht ziehen in das nächste eigene Land zurück; laufende Belagerungen dort enden
    try{for(const pi of ps){if(S.sieges&&S.sieges[pi])delete S.sieges[pi];}
      for(const A of S.armies){if(!ps.includes(A.p)||!isHumanP(A.f))continue;const own=provsOf(A.f).filter(i=>!ps.includes(i));if(!own.length)continue;const P0=PROV_DEF[A.p];own.sort((x,y)=>Math.hypot(PROV_DEF[x].lon-P0.lon,PROV_DEF[x].lat-P0.lat)-Math.hypot(PROV_DEF[y].lon-P0.lon,PROV_DEF[y].lat-P0.lat));const from=A.p;A.p=own[0];A.goal=null;A.fz=null;A.mp=0;try{if(TOK&&TOK.get(A.id)){const t=TOK.get(A.id);t.target=CAP[A.p];}}catch(e){}if(A.f===S.player)addLog(`${A.name} zieht sich aus ${PROV_DEF[from].name} nach ${PROV_DEF[A.p].name} zurück: Dort entsteht ${FACTIONS[sp.slot].name}.`,true,'info');}}catch(er){console.warn('Spawn-Rückzug',er);}
    for(const k in S.dip){const[a,b]=k.split('|');if(a===sp.slot||b===sp.slot)delete S.dip[k];}
    for(const x in S.fac){const M=S.fac[x].met;if(M)delete M[sp.slot];}
    Object.assign(F,{gold:350*EPOCH_COST[e],alive:true,born:true,was:null,people:SLOT_PEOPLE[sp.slot],res:null,saved:{},taxRate:'normal'});
    grantOldTechs(F,e);
    applyPeople(sp.slot);
    ps.forEach((pi,k)=>{S.prov[pi][OWN()]=sp.slot;S.prov[pi].unrest=0;S.prov[pi].build=null;S.prov[pi].b.barracks=Math.max(1,S.prov[pi].b.barracks);if(k===0)S.prov[pi].b.temple=1;createArmy(sp.slot,pi,k===0?sp.army:sp.army.slice(0,3),1);});
    news.spawned.push(sp.slot);for(const o of prev)if(alive(o)&&!atWar(sp.slot,o)){dip(sp.slot,o).st='war';dip(sp.slot,o).warT=0;}
    addLog(`${FACTIONS[sp.slot].name} betritt die Bühne der Geschichte.`,true,'info');
  }
  if(e===3)for(const[port,land]of COLONY_SEEDS){const pi=PI[port],li=PI[land];if(pi==null||li==null)continue;if(COFF&&COFF[li])continue;const o=S.prov[pi].owner;if(o==='frei'||!alive(o)||S.prov[li].owner!=='frei')continue;
    const P=S.prov[li];P[OWN()]=o;P.unrest=0;P.gar=Math.max(4,Math.round(PROV_DEF[li].gar*0.6));createArmy(o,li,['spear','missile','missile','cav'],1);
    news.colonies=(news.colonies||[]).concat([[o,li]]);if(o===S.player)S.known[li]=true;addLog(`${FACTIONS[o].name} gründet eine Niederlassung in ${PROV_DEF[li].name}.`,o===S.player,'info');}
  // Menschliche Spieler wählen später; ihre Optionen werden vorab reserviert, damit keine KI dasselbe Volk nimmt
  const RESV=new Set(),order=PLAYABLE.filter(f=>isHumanP(f)).concat(PLAYABLE.filter(f=>!isHumanP(f)));
  for(const f of order){
    if(!alive(f)||news.spawned.includes(f))continue;
    const opts=successorOptions(f,RESV);if(!opts.length)continue;if(!isHumanP(f)&&AM_KEEP.has(S.fac[f].people))continue;if(isHumanP(f))opts.forEach(o=>RESV.add(o));
    const old=FACTIONS[f].name,oldP=S.fac[f].people;
    if(isHumanP(f)){(news.chBy=news.chBy||{})[f]={choice:opts.slice(),keep:oldP};news.changes.push([old,f]);if(f===S.player){news.choice=opts.slice();news.keep=oldP;}continue;}
    S.fac[f].people=opts[0];applyPeople(f);S.fac[f].was=old;if(spFrei())try{neuesVolkHof(f);}catch(er){console.warn('Neues Haus',er);}
    news.changes.push([old,f]);
    if(f!==S.player)addLog(`${old} wird zu ${FACTIONS[f].name}.`,false,'info');
  }
  for(const f of PLAYABLE)if(alive(f)&&!S.fac[f].res)S.fac[f].saved={};
  // Reiche, die durch neue Mächte oder aktivierte Provinzen ihr ganzes Land verloren haben, gehen sofort unter und stehen im Bericht
  try{news.fallen=PLAYABLE.filter(f=>S.fac[f]&&S.fac[f].alive&&!isHumanP(f)&&provsOf(f).length===0).map(f=>FACTIONS[f].name);if(news.fallen.length)checkElimination();}catch(er){console.warn('Untergang',er);}
  addLog(`Eine neue Epoche beginnt: ${EPOCHS[e].name}.`,true,'good');
  // v198: Neue Kartenteile – wie man hinkommt (Seewege)
  try{const TH_WEG={oaf:'Ostafrika ist jetzt auf der Karte. Über Land führt kein Weg hin: Schiffe fahren vom Horn von Afrika (Zeila) nach Mogadischu, ab der Frühen Neuzeit auch über den Ozean von Oman und Hormus.',ind:'Indien ist jetzt auf der Karte. Flotten erreichen es per Hochseefahrt von Hormus aus (Flottenmenü › Hochseefahrt).',am:'Amerika ist jetzt auf der Karte. Flotten erreichen es per Hochseefahrt von den Kanaren, Senegambien, Cornwall oder der Bretagne aus (Flottenmenü › Hochseefahrt).'};
    for(const T of THEATERS)if(T.ep===e&&TH_WEG[T.id]&&!(S.conts&&S.conts[T.id]===false))addLog(TH_WEG[T.id],true,'info');}catch(er){}
  S.epochNews=news;
  if(S.mp){S.mp.epNews={};for(const h of S.mp.humans)if(alive(h))S.mp.epNews[h]=Object.assign({},news,news.chBy&&news.chBy[h]?news.chBy[h]:{choice:null,keep:null});S.epochNews=null;}
  try{epochPend(e,S.mp?null:S.bookShow);}catch(er){console.warn('Epochenwahl',er);}
  applyEpochLook();
}




