/* ===== Lager je Kontinent (28.12., Wunsch Moritz; konzept: regulär nur Fernhandelswaren übers Meer). Schalter KONT_AN.
   Heimat = der Erdteil der Hauptstadt samt allem, was über Land daran hängt. Überseeische Besitzungen (nur über See erreichbar) liefern Fernwaren wie bisher ins Reichslager;
   alles andere bleibt im Lager ihres Erdteils. Fehlt der Heimat etwas, geht eine Sonderfracht hinüber (10 % Verlust). Was das Überseelager nicht fasst, wird dort verkauft.
   Nichts zu tun für den Spieler; Handel mit Partnern bleibt unverändert. ===== */
let KONT_AN=true;
const KONT={fracht:0.1,polster:8,bau:{holz:24,stein:24,ziegel:16,eisen:8,waffen:8,pferde:6,metall:8,geschuetz:4,pulver:4},fern:new Set(['weihrauch','bernstein','purpur','seide','gewuerz','zucker','pelz','kaffee','tabak','porzellan','edel','salpeter'])};
function kontUebersee(f,NETW){if(!KONT_AN||f==='horde')return null;const cap=capitalOf(f);if(cap==null)return null;const own=provsOf(f),mine=new Set(own),heim=PCENTER[cap].th,seen=new Set(own.filter(pi=>PCENTER[pi].th===heim)),Q=[...seen];
  while(Q.length){const c=Q.pop();for(const n of ADJ[c])if(mine.has(n)&&!seen.has(n)&&!(isSeaLink(c,n)&&PCENTER[c].th!==PCENTER[n].th)){seen.add(n);Q.push(n);}}
  const U={};let any=false;for(const pi of own)if(!seen.has(pi)&&!NETW.iso.has(pi)){U[pi]=PCENTER[pi].th;any=true;}return any?U:null;}
// Sonderfracht: die Heimat auf den Bedarf der letzten Runde (doppelt, plus Polster) auffüllen
function kontNachschub(F,st,use,need){const L=F.kl;if(!L)return;const E=F.eco||{},vor=E.use||null,fehlt=F.fehlt||{};
  for(const g of GKEYS){let da=0;for(const th in L)da+=L[th][g]||0;if(da<=0)continue;
    let ziel=vor?2*((vor[g]||0)+(fehlt[g]||0))+(KONT.bau[g]||KONT.polster):Infinity;if(GOODS[g].food)ziel=Math.max(ziel,2*need/GOODS[g].food+10);
    const will=Math.min(da,Math.max(0,ziel-(st[g]||0))/(1-KONT.fracht));if(will<=0)continue;for(const th in L)L[th][g]=(L[th][g]||0)*(1-will/da);st[g]=(st[g]||0)+will*(1-KONT.fracht);F.kf=(F.kf||0)+will;}}
// Überlauf der Überseelager: Verkauf vor Ort zum gewohnten Satz
function kontUeberlauf(f,F){const L=F.kl;if(!L)return 0;const own=provsOf(f),r=saleRate(f);let sale=0;
  for(const th in L){const P=own.filter(pi=>PCENTER[pi].th===+th),cap=30+8*P.length+20*P.reduce((s,pi)=>s+(S.prov[pi].b.lagerhaus||0),0);
    for(const g in L[th]){const v=L[th][g];if(v>cap){sale+=(v-cap)*priceOf(g)*r;L[th][g]=cap;}L[th][g]=Math.round(L[th][g]*10)/10;}}return sale;}
function kontNamen(f,g){const L=S.fac[f]&&S.fac[f].kl;if(!KONT_AN||!L)return'';return Object.keys(L).filter(th=>(L[th][g]||0)>=0.5).map(th=>`${THEATERS[th].name} ${Math.round(L[th][g])}`).join(', ');}
function ecoRound(f){
  const F=S.fac[f],st=F.store||(F.store={}),own=provsOf(f),prod={},use={};
  const add=(g,v)=>{if(v<=0)return;st[g]=(st[g]||0)+v;prod[g]=(prod[g]||0)+v;};
  const take=(g,v)=>{const h=Math.max(0,Math.min(st[g]||0,v));st[g]=(st[g]||0)-h;if(h>0)use[g]=(use[g]||0)+h;return h;};
  const NETW=supplyNet(f),isoFr={};const UE=kontUebersee(f,NETW);
  if(UE){const alt=F.kl||{};F.kl={};for(const pi in UE){const th=UE[pi];F.kl[th]=F.kl[th]||alt[th]||{};}}else delete F.kl;F.kf=0;
  for(const pi of own){const o=provProd(pi);
    if(NETW.iso.has(pi)){const need=2.6*S.prov[pi].pop;let have=0;for(const g of['getreide','fisch'])have+=(o[g]||0)*GOODS[g].food;isoFr[pi]=Math.min(1.2,have/Math.max(0.1,need));continue;}
    const k=transLoss(f,NETW.dist[pi]),ue=UE?UE[pi]:null;for(const g in o){const v=o[g]*k;if(ue!=null&&!KONT.fern.has(g)){if(v>0){F.kl[ue][g]=(F.kl[ue][g]||0)+v;prod[g]=(prod[g]||0)+v;}}else add(g,v);}}
  const needEst=own.filter(pi=>!NETW.iso.has(pi)).reduce((s,pi)=>s+2.6*S.prov[pi].pop,0);
  if(UE)kontNachschub(F,st,use,needEst+0.3*S.armies.filter(a=>a.f===f).reduce((s,a)=>s+a.units.length,0));
  const CEN=guildCenters(f);F.cen=CEN;const GQ=F.ghq&&CEN[F.ghq.r]&&CEN[F.ghq.r][F.ghq.k]?F.ghq:null;
  for(const pi of own){if(NETW.iso.has(pi))continue;const b0=S.prov[pi].b,zf=1+0.2*(b0.zunfthaus||0),cz=CEN[PROV_DEF[pi].reg]||{},b=(zf>1||Object.keys(cz).length||(GQ&&b0[GQ.k]>0))?Object.fromEntries(Object.entries(b0).map(([k,v])=>[k,EKEYS.includes(k)?v*zf*(cz[k]?1.25:1)*(cz[k]&&hasPriv(f,PROV_DEF[pi].reg,k)?1.25:1)*(GQ&&GQ.k===k?(GQ.r===PROV_DEF[pi].reg?1.2:1.1):1):v])):b0;
    if(b0.druckerei){const k=Math.min(b0.druckerei,st.papier||0);take('papier',k);add('schreib',1*b0.druckerei+2*k);}
    if(b.metsiederei){const k=Math.min(2*b.metsiederei,st.honig||0);take('honig',k);add('met',k);}
    if(b.glashuette){const k=Math.min(b.glashuette,st.holz||0,st.stein||0);take('holz',k);take('stein',k);add('glas',k);}
    if(b.ziegelei){const k=Math.min(2*b.ziegelei,st.holz||0);take('holz',k);add('ziegel',1.5*k);}
    if(b.papiermuehle){const k=Math.min(2*b.papiermuehle,st.holz||0);take('holz',k);add('papier',k);}
    if(b.hochofen){const k=Math.min(b.hochofen,(st.erz||0)/2,st.kohle||0);take('erz',2*k);take('kohle',k);add('eisen',3*k);}
    if(b.porzellanm){const k=Math.min(b.porzellanm,st.stein||0,st.kohle||0);take('stein',k);take('kohle',k);add('porzellan',2*k);}
    if(b0.manufaktur){const k=Math.min(3*b0.manufaktur,st.wolle||0);take('wolle',k);add('tuch',k*1.5);}
    if(b0.fabrik){const k=Math.min(2*b0.fabrik,(st.eisen||0)+(st.metall||0),(st.holz||0)*2);const fe=Math.min(k,st.eisen||0);take('eisen',fe);take('metall',k-fe);take('holz',k/2);add('werkzeug',2*k);}
    if(b.mill){add('brot',take('getreide',3*b.mill*(feat(pi).river?1.3:1)));}
    if(b.scriptorium){add('schreib',take('wolle',b.scriptorium));}
    if(b.weaver){add('tuch',take('wolle',2*b.weaver));}
    if(b.smelter){const k=Math.min((st.erz||0)/2,st.holz||0,b.smelter);take('erz',2*k);take('holz',k);add('metall',2*k);}
    if(b.smith){const k=Math.min((st.metall||0)/2,st.holz||0,b.smith);take('metall',2*k);take('holz',k);add('waffen',2*k);}
    if(b.werkschmied){const k=Math.min(st.metall||0,st.holz||0,b.werkschmied);take('metall',k);take('holz',k);add('werkzeug',2*k);}
    if(b.pulvermuehle){const k=Math.min(b.pulvermuehle,st.salpeter||0,st.holz||0);take('salpeter',k);take('holz',k);add('pulver',2*k);}
    if(b.giesserei){const k=Math.min(b.giesserei,(st.metall||0)/2,st.holz||0);take('metall',2*k);take('holz',k);add('geschuetz',k*(facPid(f)==='osmanen'?1.5:1));}
    if(b.brauerei){const k=Math.min(2*b.brauerei,Math.max(0,(st.getreide||0)-needEst));add('bier',take('getreide',k));}
    if(b.toepferei){const k=Math.min(b.toepferei,st.holz||0);take('holz',k);add('keramik',2*k);}
    if(b.tischlerei){const k=Math.min(b.tischlerei,(st.holz||0)/2);take('holz',2*k);add('moebel',k);}
    if(b.goldschmied){const k=Math.min(b.goldschmied,st.edel||0);take('edel',k);add('schmuck',2*k);}
  }
  const units=S.armies.filter(a=>a.f===f).reduce((s,a)=>s+a.units.length,0);
  const need0=own.filter(pi=>!NETW.iso.has(pi)).reduce((s,pi)=>s+2.6*S.prov[pi].pop,0)+0.3*units;
  // Salz macht Vorräte haltbar: senkt den Nahrungsbedarf um bis zu 12 %
  const saltW=own.filter(pi=>!NETW.iso.has(pi)&&lvlOf(pi)>=2).reduce((s,pi)=>s+0.06*S.prov[pi].pop,0),saltR=saltW>0?take('salz',saltW)/saltW:0;F.saltR=saltR;
  const need=need0*(1-0.12*saltR);let got=0;
  const foodProd=Math.max(0,(prod.getreide||0)-(use.getreide||0))+(prod.fisch||0)*GOODS.fisch.food+(prod.brot||0)*GOODS.brot.food;
  for(const g of['brot','fisch','getreide']){const v=GOODS[g].food,want=(need-got)/v;if(want<=0)break;got+=take(g,want)*v;}
  let buy=0;if(got<need&&saleRate(f)>0.5){const pr=priceOf('getreide')*1.5*EPOCH_INC[ep()],units=Math.min(need-got,Math.floor(Math.max(0,F.gold)*0.3/pr));if(units>0){got+=units;buy=Math.round(units*pr);}}
  const libs=own.filter(pi=>!NETW.iso.has(pi)).reduce((s,pi)=>s+[0,0.5,1,1.5][S.prov[pi].b.library||0],0);let schrR=1;if(libs>0)schrR=take('schreib',libs)/libs;
  // Bedarf je Ware aus allen Siedlungen, Zuteilung aus dem Reichslager, dann Transportverlust je Provinz
  const FEHLT={},needR={},tierPop=[0,0,0],tierR=[1,1,1],fr=need>0?got/need:1,LV={};
  for(const pi of own){if(NETW.iso.has(pi))continue;LV[pi]=lvlOf(pi);}
  for(const N of LVL_ALL){let want=0;for(const pi in LV)if(LV[pi]>=N.lvl&&!autoCover(N,+pi))want+=N.k*S.prov[pi].pop;if(want<=0)continue;
    let gg=0;for(const g of N.g){if(gg>=want-1e-9)break;gg+=take(g,want-gg);}needR[N.id]=gg/want;if(gg<want-.05)for(const g of N.g)FEHLT[g]=Math.max(FEHLT[g]||0,want-gg);}
  F.fehlt=FEHLT;
  let civS=0,civN=0,cS=0,nS=0,nN=0;
  for(const pi of own){const P=S.prov[pi];const l=lvlOf(pi);
    if(NETW.iso.has(pi)){const f0=clamp(isoFr[pi]!=null?isoFr[pi]:0,0,1);P.sup={c:0,n:0,k:0,s:f0*0.5,by:{food:f0}};}
    else{const k=clamp(transLoss(f,NETW.dist[pi]),0.3,1),by={food:clamp(fr,0,1)};let sum=by.food,cnt=1,cs=0,cn=0,ls=0,ln=0;const neu=P.upT!=null?clamp((S.turn-P.upT)/10,.1,1):1;   // 25.12.: Ansprüche der neuen Stufe wachsen über zehn Runden, statt die Stadt am Tag nach dem Aufstieg einbrechen zu lassen
      for(const N of lvlNeeds(l)){const r=autoCover(N,pi)?1:Math.max(typeof vqDeckt==='function'?vqDeckt(N,pi):0,clamp((needR[N.id]!=null?needR[N.id]:0)*k,0,1));const w=N.lvl===l?neu:1;by[N.id]=r;sum+=r*w;cnt+=w;if(N.lvl<=3){cs+=r*w;cn+=w;}else{ls+=r*w;ln+=w;}}
      P.sup={c:cn?cs/cn:by.food,n:ln?ls/ln:0,k,s:sum/cnt,by};}
    const sp=P.sup.s;
    // Wachstumsbalken
    if(P.up){}else if(sp>=0.75){if(l<5)P.gr=Math.min(100,(P.gr||0)+LVL_RATE[l]*(typeof vqTempo==='function'?vqTempo(pi,l):1)*(0.6+(sp-0.75)*1.6));P.bad=0;}
    else if(typeof vqLangsam==='function'&&vqLangsam(pi)){if(l<5)P.gr=Math.min(100,(P.gr||0)+LVL_RATE[l]*VQ_LANG);P.bad=0;}   // Rom mit Vierteln: satt, aber ohne Waren wächst die Stadt langsam statt nie
    else if(sp<0.5){P.gr=Math.max(0,(P.gr||0)-6);if((P.gr||0)<=0){P.bad=(P.bad||0)+1;if(truAn(f))P.bad=0;else if(P.bad>=8&&l>1){P.lvl=l-1;P.gr=50;P.bad=0;if(f===S.player)addLog(`${PROV_DEF[pi].city||PROV_DEF[pi].name} verfällt zum ${LVLN[l-1]}: Seit Runden fehlen Waren.`,true,'bad');}}}
    else P.bad=0;
    if(l===1&&(P.gr||0)>=100&&!P.up&&truAn(f)){P.up={t:1,l:2};P.grMsg=true;addLog(`${PROV_DEF[pi].city} wächst zum Marktflecken.`,true,'good');}
    if((P.gr||0)>=100&&l<5&&!P.up&&!P.grMsg&&f===S.player){P.grMsg=true;addLog(`${PROV_DEF[pi].city||PROV_DEF[pi].name} kann ${LVL_ZU[l+1]||'zur'} ${LVLN[l+1]} aufsteigen.`,true,'good');}
    // Stände aus der Stufe, Mangel trifft zuerst die höchste Schicht
    const T=LVL_SH[lvlOf(pi)];let c=T.c,n=T.n;if(sp<0.6){n*=0.4;c*=0.75;}else if(sp>=0.9){c+=0.03;n+=n>0?0.02:0;}
    P.sh={c:Math.round(c*1000)/1000,n:Math.round(n*1000)/1000};const t0=P.tier||0;P.tier=shTier(P);P.tierP=0;
    tierPop[0]+=P.pop*(1-c-n);tierPop[1]+=P.pop*c;tierPop[2]+=P.pop*n;
    if(lvlOf(pi)>=2&&!NETW.iso.has(pi)){civS+=P.sup.s;civN++;cS+=P.sup.c;}if(lvlOf(pi)>=4&&!NETW.iso.has(pi)){nS+=P.sup.n;nN++;}}
  tierR[0]=fr;tierR[1]=civN?cS/civN:1;tierR[2]=nN?nS/nN:1;
  const civR=civN?civS/civN:1,luxR=needR.schmuck!=null?needR.schmuck:null;
  const cap=storeCap(f);let sale=kontUeberlauf(f,F);
  const HOLD=F.hold||{};for(const g of GKEYS){const v=st[g]||0,hold=HOLD[g]&&g!=='edel',sell=g==='edel'?v:hold?0:Math.max(0,v-cap);if(sell>0){st[g]=v-sell;sale+=sell*priceOf(g)*(g==='edel'?1:saleRate(f));}if(hold&&v>cap*2)st[g]=cap*2;st[g]=Math.round((st[g]||0)*10)/10;}
  F.eco={prod,use,foodProd:Math.round(foodProd*10)/10,foodNeed:Math.round(need*10)/10,foodArmy:Math.round(0.3*units*10)/10,foodStock:Math.round(((st.getreide||0)+(st.fisch||0)*GOODS.fisch.food+(st.brot||0)*GOODS.brot.food)*10)/10,foodR:need>0?Math.min(1.2,got/need):1,civR,civN,sale:Math.round(sale*EPOCH_INC[ep()]),buy,cap,isoFr,iso:[...NETW.iso],schrR,libs,luxR,tierPop,tierR,needR};
}
function goodsCost(f,req){const st=(S.fac[f]&&S.fac[f].store)||{};let sur=0,sr=0;for(const g in req){const miss=Math.max(0,req[g]-(st[g]||0));if(miss>0)sur+=miss*priceOf(g)*(GMILD[g]||sr||(sr=saleRate(f)>0.5?3:4));}return Math.round(sur*(S.scen?EPOCH_COST:[1,1.2,1.5,1.9,2.2])[ep()]);}
function takeGoods(f,req){const st=S.fac[f].store||(S.fac[f].store={});for(const g in req)st[g]=Math.max(0,Math.round(((st[g]||0)-req[g])*10)/10);}
function buildGoods(key,lvl){if(BUILDINGS[key].kind==='b')return{holz:2+lvl,stein:1+lvl};const e=S?ep():0,o={holz:2+2*lvl,stein:e>=2?1+lvl:2+2*lvl};if(e>=2)o.ziegel=2+2*lvl;if(e>=4&&lvl>=1)o.eisen=lvl;return o;}
function goodsTag(f,req){const st=(S.fac[f]&&S.fac[f].store)||{};const sur=goodsCost(f,req);return Object.entries(req).map(([g,n])=>`<span class="gt${(st[g]||0)<n?' miss':''}">${gIcon(g,'gis')} ${n}</span>`).join('')+(sur?`<span class="gt miss">+${sur} Gold Zukauf</span>`:'');}
function betrSlots(pi){return 1+lvlOf(pi)+(PROV_DEF[pi].cap?1:0);}
function betrUsed(pi){const P=S.prov[pi],nb=B=>B&&!P.b[B.k]&&BUILDINGS[B.k].kind==='b'?1:0;return EKEYS.filter(k=>P.b[k]>0).length+nb(P.build)+nb(P.build2);}
function featHtml(pi){
  const F=feat(pi),o=S.prov[pi].owner==='frei'?{}:provProd(pi);
  const tags=[`Fruchtbar ${'●'.repeat(F.fert)}${'○'.repeat(5-F.fert)}`];if(F.coast)tags.push('Küste');if(F.river)tags.push('Fluss');if(F.forest)tags.push('Wald '+F.forest);if(F.pasture)tags.push('Weide '+F.pasture);if(F.vine)tags.push('Reben '+F.vine);if(F.stone)tags.push('Gestein '+F.stone);for(const d of F.dep)tags.push('Lager: '+DEPOSITS[d].n);if(ep()>=3){if(F.trop)tags.push('Tropen');if(F.spice)tags.push('Gewürze');if(F.fur)tags.push('Pelztiere');}
  const pr=Object.keys(o).filter(g=>o[g]>=0.05).map(g=>`${GOODS[g].i} ${(Math.round(o[g]*10)/10).toLocaleString('de-DE')}`).join(' · ');
  return`<div class="feat">${tags.map(t=>`<span>${t}</span>`).join('')}</div>${pr?`<p class="note" style="margin:6px 0 0">Erzeugt pro Runde: ${pr}</p>`:''}`;
}
const CHAINS=['🐑 Wolle → <b>Schreibstube</b> → 📜 Schreibstoff für Bibliotheken und Universitäten','⚓ <b>Häfen</b> verbinden alle eigenen Küstenorte und verbessern die Preise','🌾 Getreide → <b>Mühle</b> → 🍞 Brot, das mehr Menschen satt macht','🐑 Wolle → <b>Weberei</b> → 🧵 Tuch','⛏️ Erz + 🪵 Holz → <b>Schmelze</b> → 🔩 Metall','🔩 Metall + 🪵 Holz → <b>Schmiede</b> → ⚔️ Waffen zum Ausheben','🐎 Pferde aus dem <b>Gestüt</b> für Reiterei','🪵 Holz und 🪨 Stein für jedes Gebäude','🧵 Tuch und 🍷 Wein für die Bürger in Orten mit Markt'];
function ecoHints(f){const E=S.fac[f].eco,st=S.fac[f].store||{},h=[];if(!E)return h;
  if(E.foodR<1)h.push(`Nahrung reicht nur zu ${Math.round(E.foodR*100)} %. ${bName('farm')}, Fischerei oder Mühle bauen. Unter 80 % schrumpft die Bevölkerung, und es droht Unruhe.`);
  if(E.needR)for(const N of LVL_ALL){const r=E.needR[N.id];if(r!=null&&r<0.9)h.push(`Siedlungen ab ${LVLN[N.lvl]} bekommen nur ${Math.round(r*100)} % ${N.n}. Dafür: ${N.b}.`);}
  {const miss=['erz','metall','holz','stein'].filter(g=>(st[g]||0)<1&&(E.use[g]||0)>0);if(miss.length)h.push(`Es fehlt ${miss.map(g=>GOODS[g].n).join(', ')}. In der Warentabelle zeigt „Woher?“ Lagerstätten, Handelspartner und Eroberungsziele.`);}
  if((st.waffen||0)<2)h.push('Kaum Waffen im Lager. Ausheben kostet Aufpreis. Mine, Schmelze und Schmiede schließen die Kette.');
  if(E.iso&&E.iso.length)h.push(`${E.iso.length} ${E.iso.length===1?'Ort ist':'Orte sind'} abgeschnitten. Häfen an beiden Küsten oder eine Landverbindung helfen.`);
  if(E.libs&&E.schrR<0.9)h.push('Bibliotheken brauchen Schreibstoff: eine Schreibstube baut aus Wolle Pergament.');
  if((st.holz||0)<4||(st.stein||0)<3)h.push('Wenig Baustoffe. Gebäude kosten Aufpreis, Holzfäller und Steinbruch helfen.');
  return h;}

function netHtml(pi){
  const f=S.prov[pi].owner;if(f!==S.player)return'';const E=S.fac[f].eco;if(!E)return'';
  if(E.iso&&E.iso.includes(pi))return`<p class="note" style="color:var(--danger);margin:6px 0 0">Abgeschnitten: Dieser Ort versorgt nur sich selbst. Eine Landverbindung oder ein Hafen hier und an der Küste deines Kernlands schließt sie an.</p>`;
  const d=supplyNet(f).dist[pi],k=transLoss(f,d);return k<1?`<p class="note" style="margin:6px 0 0">Transportverlust ${Math.round((1-k)*100)} %: Weg ${(Math.round(d*10)/10).toLocaleString('de-DE')} bis zur Hauptstadt oder zum nächsten Lagerhaus. Straßenstationen, ein Lagerhaus oder ein Hafen verkürzen ihn.</p>`:'';
}
function specHtml(pi){const P=S.prov[pi];if(P.owner!==S.player||(P.b.library||0)<2)return'';
  return`<h3>Schwerpunkt der Akademie</h3><div class="seg">${BRANCHES.map((b,i)=>`<button data-act="spec" data-s="${i}" class="${P.spec===i?'on':''}">${b}</button>`).join('')}</div><p class="note">Forschung in diesem Zweig geht 25 % schneller.</p>`;}
// ---------- Warenbilder ----------
const GIMG=new Set(['getreide','fisch','brot','holz','stein','erz','metall','waffen','wolle','tuch','wein','pferde','schreib','salz','edel','gewuerz','zucker','keramik','schmuck','moebel','pelz','bier','seide','purpur','bernstein','weihrauch','tabak','kohle','eisen','kaffee','papier','ziegel','glas','met','honig','werkzeug','porzellan']);
// Kleine Symbole als klare Emoji, die gemalten Warenbilder nur groß (Ketten, Warenkarten)
const G_SHEET=['getreide','fisch','brot','holz','stein','erz','metall','waffen','wolle','tuch','wein','pferde','schreib','salz','edel','gewuerz','zucker','keramik','schmuck','moebel','pelz','bier','seide','purpur','bernstein','weihrauch','tabak','kohle','eisen','kaffee','papier','ziegel','glas','met','honig','werkzeug','porzellan'];
const gIcon=(g,cls)=>(cls==='gbig'||cls!=='roh'&&typeof document!=='undefined'&&document.body.classList.contains('neu'))&&GIMG.has(g)?(()=>{const i=G_SHEET.indexOf(g),c=i%8,r=Math.floor(i/8);return`<span class="${cls==='gbig'?'gbig':'gkl'} gsp" style="background-position:${(c/7*100).toFixed(3)}% ${(r/4*100).toFixed(3)}%"></span>`;})():`<span class="${cls==='gbig'?'gi':cls||'gi'} ge">${GOODS[g].i}</span>`;
// ---------- Wirtschaftsbereich ----------
const ECO_CHAINS=[
  {id:'brot',ins:['getreide'],b:'mill',out:'brot',use:'Nahrung für die Bevölkerung, macht mehr satt als Getreide'},
  {id:'tuch',ins:['wolle'],b:'weaver',out:'tuch',use:'Bürger in Marktstädten wollen Tuch'},
  {id:'schreib',ins:['wolle'],b:'scriptorium',out:'schreib',use:'Bibliotheken und Universitäten brauchen Schreibstoff'},
  {id:'metall',ins:['erz','holz'],b:'smelter',out:'metall',use:'Schmieden, Artillerie und Ausrüstung'},
  {id:'waffen',ins:['metall','holz'],b:'smith',out:'waffen',use:'Ausheben und Aufrüsten von Truppen'},
  {id:'werkzeug',ins:['metall','holz'],b:'werkschmied',out:'werkzeug',use:'Großstädte brauchen Werkzeug, auch für ihren Aufstieg'},
  {id:'wein',ins:[],b:'vineyard',out:'wein',use:'Bürger in Marktstädten wollen Wein und Öl'},
  {id:'pferde',ins:[],b:'stud',out:'pferde',use:'Reiterei ausheben'},
  {id:'salpeter',ins:[],b:'salpeterei',out:'salpeter',use:'Rohstoff für Schießpulver',ep:2},{id:'pulver',ins:['salpeter','holz'],b:'pulvermuehle',out:'pulver',use:'Musketen und Geschütze brauchen Pulver beim Ausheben',ep:2},{id:'geschuetz',ins:['metall','holz'],b:'giesserei',out:'geschuetz',use:'Artillerie ab dem Hochmittelalter ausheben',ep:2},
  {id:'salz',ins:[],b:'mine',out:'salz',use:'Haltbare Vorräte: Marktflecken und größere Orte brauchen bis zu 12 % weniger Nahrung'},
  {id:'bier',ins:['getreide'],b:'brauerei',out:'bier',use:'Bürger trinken Bier statt Wein'},
  {id:'keramik',ins:['holz'],b:'toepferei',out:'keramik',use:'Geschirr für die Bürger'},
  {id:'moebel',ins:['holz'],b:'tischlerei',out:'moebel',use:'Möbel für den Adel'},
  {id:'schmuck',ins:['edel'],b:'goldschmied',out:'schmuck',use:'Schmuck für den Adel'},
  {id:'zucker',ins:[],b:'plantage',out:'zucker',use:'Luxus für Bürger, sehr guter Verkaufspreis',ep:3},
  {id:'gewuerz',ins:[],b:'gewuerzgarten',out:'gewuerz',use:'Luxus für Bürger, höchster Verkaufspreis',ep:3},
  {id:'pelz',ins:[],b:'pelzposten',out:'pelz',use:'Begehrte Handelsware',ep:3},
  {id:'honig',ins:[],b:'imkerei',out:'honig',use:'Rohstoff für Met',ep:1},{id:'met',ins:['honig'],b:'metsiederei',out:'met',use:'Städte trinken Met wie Wein oder Bier',ep:1},
  {id:'glas',ins:['holz','stein'],b:'glashuette',out:'glas',use:'Großstädte wollen Glas',ep:1},{id:'ziegel',ins:['holz'],b:'ziegelei',out:'ziegel',use:'Baustoff für Stadtgebäude und Aufstiege ab dem Mittelalter',ep:2},
  {id:'papier',ins:['holz'],b:'papiermuehle',out:'papier',use:'Druckereien machen daraus Bücher (Schreibstoff)',ep:3},{id:'kaffee',ins:[],b:'kaffeeplantage',out:'kaffee',use:'Kolonialware für Großstädte',ep:3},{id:'tabak',ins:[],b:'tabakplantage',out:'tabak',use:'Kolonialware für Großstädte',ep:3},
  {id:'kohle',ins:[],b:'zeche',out:'kohle',use:'Brennstoff für Hochofen und Porzellan',ep:4},{id:'eisen',ins:['erz','kohle'],b:'hochofen',out:'eisen',use:'Baustoff und Fabriken',ep:4},{id:'porzellan',ins:['stein','kohle'],b:'porzellanm',out:'porzellan',use:'Metropolen wollen Porzellan',ep:4},
];
let ECO_TAB='over';
// ---------- Statthalter je Region ----------
const GOV_DIR={grow:{n:'Aufbau',d:'Nahrung, Waren für die Siedlungen, Aufstieg zuerst',k:['farm','aquaedukt','hospital','weaver','toepferei','brauerei','vineyard','tischlerei','mill','fishery','sheep','imkerei','metsiederei','glashuette','porzellanm','kornspeicher'],b:true},
  eco:{n:'Handel',d:'Märkte, Betriebe, Kontor, Straßen; arbeitet die Liste dessen, was dem Reich fehlt, doppelt so eifrig ab',k:['market','strasse','karawanserei','lagerhaus','kontor','bank','zunfthaus','manufaktur','druckerei','fabrik','ziegelei','papiermuehle','zeche','hochofen','lumber','quarry','mine','smelter','smith','salpeterei','pulvermuehle','giesserei'],b:true},
  tax:{n:'Steuern',d:'Markt, Bank, Zunfthaus; treibt die Steuern der Provinz um 10 % höher, Ordnung −0,5',k:['market','bank','zunfthaus','kontor','boerse','lagerhaus']},
  ord:{n:'Ordnung',d:'Tempel, Theater, Wirtshaus; hält Feste, sobald ein Ort unter Ordnung 0 fällt',k:['temple','theater','kloster','hospital','wirtshaus','festplatz','walls']},
  mil:{n:'Verteidigung',d:'Mauern, Kaserne, Grenzbefestigung, Rüstungsbetriebe; verstärkt bedrohte Garnisonen',k:['barracks','walls','grenzwall','burh','smith','stud','port','smelter','mine','giesserei','pulvermuehle']},
  fai:{n:'Glaube',d:'Tempel, Klöster und Kultbauten; Ordnung +0,25',k:['temple','kloster','felskirche','stelen','lehmmoschee','weisheit','festplatz']},
  hold:{n:'Nur verwalten',d:'Baut nichts selbst, gibt kein Gold aus und wirkt nur auf Ordnung (+0,5) und Verwaltungsgrenze',k:[],nob:true}};
const GOV_TR={fromm:{n:'Fromm',d:'Ordnung +0,5, baut gern Tempel und Klöster'},gierig:{n:'Gierig',d:'Zweigt 10 % der Steuern der Provinz ab'},tuechtig:{n:'Tüchtig',d:'Wirkt eine Stufe stärker'},bauherr:{n:'Bauherr',d:'Baut 15 % günstiger'},streng:{n:'Streng',d:'Ordnung +1, Wachstum etwas langsamer'}};
function govsOf(f){const F=S.fac[f];return F.gov||(F.gov={});}
function govOf(f,reg){const g=S.fac[f]&&S.fac[f].gov;return g?g[reg]||null:null;}
function govLv(G){return G?Math.min(4,G.s+(G.t==='tuechtig'?1:0)):0;}
function govCands(f,reg){const F=S.fac[f];F.govC=F.govC||{};let C=F.govC[reg];if(!C||C.t+10<=S.turn||C.e!==ep()){const r=Math.random,tk=Object.keys(GOV_TR);
    C=F.govC[reg]={t:S.turn,e:ep(),L:[0,1,2].map(()=>({n:cFull(f,ep())||MIN_NAMES[ep()][Math.floor(r()*12)],s:r()<0.5?1:r()<0.8?2:3,t:tk[Math.floor(r()*tk.length)],face:Math.floor(r()*4)}))};}return C.L;}
function govCost(G){return Math.round(50*G.s*EPOCH_COST[ep()]);}
function govSalary(f){return Object.values(govsOf(f)).reduce((s,G)=>s+Math.round(3*G.s*EPOCH_INC[ep()]),0);}
function appointGov(f,reg,i){const L=govCands(f,reg),G=L[i];if(!G)return false;const c=govCost(G);if(S.fac[f].gold<c)return false;S.fac[f].gold-=c;govsOf(f)[reg]=govMigrate(Object.assign({},G,{dir:'grow',auto:true,since:S.turn,loy:null,pot:Math.round(40*EPOCH_COST[ep()])}));L.splice(i,1);return true;}
function govOrd(pi){const P=S.prov[pi],G=govOf(P.owner,PROV_DEF[pi].reg);if(!G)return 0;return((G.ret||[]).includes('richter')?0.5:0)+0.5*govLv(G)+(G.t==='fromm'?0.5:0)+(G.t==='streng'?1:0)+({tax:-0.5,hold:0.5,fai:0.25}[G.dir]||0);}
// Verwaltungsgrenze: Orte über der Grenze kosten Ordnung; Statthalter, Titel und Gesetzgebung heben sie, Vasallen zählen nicht
function adminCap(f){return 8+6*ep()+2*Object.keys(govsOf(f)).length+3*facRank(f)+(hasTech(f,'law')?2:0)+2*refCount(f)+eroVerw();}
// Staatsform: steigt mit Epoche, Reformen erweitern die Verwaltung (kein hartes Limit, nur Ordnungsabzug darüber)
function refCount(f){const T=S&&S.fac[f]&&S.fac[f].ref;if(!T)return 0;let n=0;for(const k in T)n+=(T[k]||[]).length;return n;}
function staatsform(f){const e=ep();if(e===1&&spFrei())return staatsformE1(f);{const m=staatsformMa(f);if(m)return m;}return e===0?(provsOf(f).length<=4?'Stadtstaat':'Bundesreich'):['','Stammesreich','Lehnsstaat','Absolutismus','Nationalstaat'][Math.min(4,e)];}
function adminParts(f){const P=[[`Grundwert ${EPOCHS[ep()].gen}`,8+6*ep()]],g=Object.keys(govsOf(f)).length,r=facRank(f),n=refCount(f);if(g)P.push([`${g} Statthalter`,2*g]);if(r)P.push(['Rang des Herrschers',3*r]);if(hasTech(f,'law'))P.push(['Rechtswesen',2]);if(n)P.push([`${n} ${n===1?'Reform':'Reformen'}`,2*n]);if(eroVerw())P.push(['Verwaltung in Provinzen',eroVerw()]);return P;}
// ---------- Freie Städte, Stämme und heilige Stätten ----------
// Heilige Stätten: EINE Liste, an den Glauben gebunden (Ordnung und Pilgergold nur für Halter des passenden Glaubens)
const HOLY_SITES={latium:{rel:['christ'],n:'Rom'},judaea:{rel:['christ','ortho','evang','tewahedo','islam'],n:'Jerusalem'},hedschas:{rel:['islam'],n:'Mekka'},byzantion:{rel:['ortho'],n:'Konstantinopel'},aksum:{rel:['tewahedo'],n:'Aksum'},
  amhara:{rel:['tewahedo'],n:'Lalibela'},bihar:{rel:['buddh'],n:'Bodh Gaya'},awadh:{rel:['hindu'],n:'Varanasi'},kinai:{rel:['shinto','buddh'],n:'Ise und Nara'},shandong:{rel:['konfuz'],n:'Qufu und Taishan'},
  cusco:{rel:['inti'],n:'Coricancha'},tenochtitlan:{rel:['meso'],n:'Templo Mayor'},yucatan:{rel:['maya'],n:'Chichén Itzá'}};
const HOLY=new Set(Object.keys(HOLY_SITES));
function freeInfo(pi){const d=PROV_DEF[pi],F=feat(pi),P=S?S.prov[pi]:null,e=S?ep():0;
  const type=HOLY.has(d.id)&&(!S||holyLive(d.id))?'holy':(F.coast&&(d.tax>=10||(P&&P.b.market>0)))||d.tax>=16?'city':'tribe';
  const name=type==='holy'?`Heilige Stätte ${HOLY_SITES[d.id].n}`:type==='city'?(e<=1?`Stadtstaat ${d.city}`:`Freie Stadt ${d.city}`):(e<=1?`Stämme von ${d.name}`:e===2?`Herrschaft ${d.name}`:`Fürstentum ${d.name}`);
  const T={holy:`Heilige Stätte für ${((HOLY_SITES[d.id]||{}).rel||[]).map(r=>relName(r)).join(', ')}: Wer ihren Glauben teilt und sie hält, bekommt Ordnung +1 im ganzen Reich und Pilgergold. Wer sie mit Gewalt nimmt, verärgert alle Reiche dieses Glaubens.`,city:'Stadtstaat: Lässt sich mit einem Schutzvertrag friedlich anschließen.',tribe:'Stämme: Überfallen manchmal Nachbarn, lassen sich aber als Hilfstruppen anwerben oder mit einem Schutzvertrag anschließen.'}[type];
  return{type,name,d:T};}
function protCost(pi){return Math.max(10,Math.round(PROV_DEF[pi].tax*1.6*EPOCH_INC[ep()]));}
function leagueOf(pi){if(!S||S.prov[pi].owner!=='frei'||!isAct(pi))return null;const t=freeInfo(pi).type;if(t==='holy')return null;const d=PROV_DEF[pi],R=REG[d.reg];
  const mem=R.provs.filter(i=>S.prov[i].owner==='frei'&&isAct(i)&&freeInfo(i).type===t);if(mem.length<2)return null;
  return{k:d.reg+':'+t,t,mem,name:(t==='city'?'Städtebund':'Stammesbund')+' ('+R.name+')'};}
function leagueAngry(f,pi){const L=leagueOf(pi);if(!L||!S.lgAnger)return false;const A=S.lgAnger[L.k];return!!(A&&A.f===f&&S.turn-A.t<12);}
function leagueStrike(f,ti){const L=leagueOf(ti);if(!L)return;S.lgAnger=S.lgAnger||{};S.lgAnger[L.k]={f,t:S.turn};
  for(const m of L.mem)if(m!==ti){const P=S.prov[m];P.gar=Math.min(Math.round(garMax(m)*1.5),Math.round(P.gar*1.3)+1);if(P.prot&&P.prot.f===f)P.prot=null;}
  if(f===S.player&&L.mem.length>1)addLog(`${L.name} schließt die Reihen: Garnisonen in ${L.mem.length-1} ${L.mem.length===2?'Ort':'Orten'} +30 %, 12 Runden lang keine Verträge mit dir.`,true,'bad');}
function cstFree(pi){const id=PROV_DEF[pi].id;let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;const L=leagueOf(pi),key=L?L.k:id;let h2=0;for(const c of key)h2=(h2*31+c.charCodeAt(0))>>>0;
  const col=`hsl(${h2%360},38%,${36+(h2>>9)%14}%)`;return`--c:${col};--hb:${HER.url('fr_'+key,col)}`;}
function canProtect(f,pi){const P=S.prov[pi];if(P.owner!=='frei'||!isAct(pi))return{ok:false,why:''};if(leagueAngry(f,pi))return{ok:false,why:'Der Bund ist dir feindlich gesinnt'};if(P.prot&&P.prot.f!==f)return{ok:false,why:'Steht schon unter fremdem Schutz'};if(!provsOf(f).some(q=>ADJ[q].has(pi)))return{ok:false,why:'Nur für Nachbarn'};return{ok:true};}
function auxCost(pi){return Math.round(110*EPOCH_COST[ep()]);}
function canHireAux(f,pi){const P=S.prov[pi];if(P.owner!=='frei'||freeInfo(pi).type!=='tribe')return{ok:false,why:''};if(leagueAngry(f,pi))return{ok:false,why:'Der Bund ist dir feindlich gesinnt'};const own=provsOf(f).find(q=>ADJ[q].has(pi)&&!isSeaLink(q,pi));if(own==null)return{ok:false,why:'Nur von einem Nachbarort aus'};
  if((P.auxT||-99)+8>S.turn)return{ok:false,why:`Wieder in ${(P.auxT+8)-S.turn} Runden`};if(S.fac[f].gold<auxCost(pi))return{ok:false,why:'Zu wenig Gold'};return{ok:true,own};}
function hireAux(f,pi){const c=canHireAux(f,pi);if(!c.ok)return false;S.fac[f].gold-=auxCost(pi);S.prov[pi].auxT=S.turn;createArmy(f,c.own,['spear','missile'],0);if(f===S.player)addLog(`Hilfstruppen aus ${PROV_DEF[pi].name} stehen in ${PROV_DEF[c.own].name} bereit.`,true,'good');return true;}
function freeRound(){S.prov.forEach((P,pi)=>{if(P.owner!=='frei'||!isAct(pi))return;
  // Schutzvertrag: Zahlung je Runde, nach 10 Runden friedlicher Anschluss
  if(P.prot){const f=P.prot.f,c=protCost(pi);if(!alive(f)||S.fac[f].gold<c||!provsOf(f).some(q=>ADJ[q].has(pi))){if(f===S.player)addLog(`Der Schutzvertrag mit ${freeInfo(pi).name} endet.`,true,'bad');P.prot=null;}
    else{S.fac[f].gold-=c;if(S.turn-P.prot.since>=10){const nm=freeInfo(pi).name;P[OWN()]=f;P.prot=null;P.unrest=1;P.uw='Anschluss';P.gar=Math.max(2,Math.round(P.gar*0.6));const G=S.fac[f];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);
      if(f===S.player){addLog(`${nm} schließt sich deinem Reich an.`,true,'good');provNews(f,'conq',pi,'frei');}}}return;}
  // Stämme überfallen Nachbarn
  if(freeInfo(pi).type==='tribe'&&Math.random()<0.015){const ns=[...ADJ[pi]].filter(n=>{const o=S.prov[n].owner;return o!=='frei'&&o!=='horde'&&!isSeaLink(pi,n)&&!armiesAt(n).some(a=>a.f===o);});
    if(ns.length){const n=ns[Math.floor(Math.random()*ns.length)];S.prov[n].raid=S.turn;S.prov[n].unrest=Math.min(6,(S.prov[n].unrest||0)+0.5);S.prov[n].uw='Überfall';if(S.prov[n].owner===S.player)addLog(`${freeInfo(pi).name} plündern Höfe in ${PROV_DEF[n].name}. Steuern dort diese Runde halbiert. Ein Heer vor Ort schreckt sie ab.`,true,'bad');}}});}
function holyCount(f){const r=facRel(f);if(!r)return 0;let n=0;for(const id of HOLY){const pi=PI[id];if(pi!=null&&isAct(pi)&&S.prov[pi].owner===f&&HOLY_SITES[id].rel.includes(r))n++;}return n;}
// ---------- Gebiete per Diplomatie ----------
function provValue(pi){const P=S.prov[pi];return Math.round((PROV_DEF[pi].tax*22+lvlOf(pi)*70+BKEYS.concat(EKEYS).reduce((s,k)=>s+(P.b[k]||0),0)*25)*EPOCH_COST[ep()]);}
function cedeCands(f,x){return provsOf(x).filter(pi=>!PROV_DEF[pi].cap&&pi!==capitalOf(x)&&provsOf(f).some(q=>ADJ[q].has(pi))).sort((a,b)=>provValue(a)-provValue(b)).slice(0,3);}
function transferProv(from,to,pi){const P=S.prov[pi];if(from===S.player||isHuman(from))provNews(from,'lost',pi,to);P[OWN()]=to;P.unrest=Math.max(P.unrest||0,1.5);P.uw='Machtwechsel';P.build=null;P.build2=null;P.q=null;P.prot=null;
  for(const a of S.armies)if(a.p===pi&&a.f===from){const back=[...ADJ[pi]].find(n=>S.prov[n].owner===from);if(back!=null)a.p=back;}if(S.sieges&&S.sieges[pi])delete S.sieges[pi];
  const G=S.fac[to];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);G.gains.push(S.turn);checkElimination();}
function buyEval(ai,p,pi){const rel=relation(ai,p),ratio=warPower(p)/Math.max(1,warPower(ai)),n=provsOf(ai).length;
  if(n<3)return{ok:false,why:`${FACTIONS[ai].name} hat zu wenig Land, um etwas abzugeben.`};if(rel<10)return{ok:false,why:`Die Beziehung muss mindestens +10 sein (jetzt ${fmtNum(rel)}).`};
  const sc=rel/25+(ratio-1)*0.8+(n>6?0.6:0)-(lvlOf(pi)>=3?0.8:0)+(S.fac[ai].gold<100?0.5:0);return sc>0.9?{ok:true}:{ok:false,why:'Der Preis reicht nicht. Mehr Macht oder bessere Beziehungen helfen.'};}
// ---------- Erkunden ----------
function scoutCost(){return Math.round(60*EPOCH_COST[ep()]);}
function scoutTargets(f){const own=provsOf(f),seen=new Set(own),out=[];let fr=own.slice();
  for(let d=0;d<4&&out.length<6;d++){const nx=[];for(const pi of fr)for(const n of ADJ[pi]){if(seen.has(n)||!isAct(n))continue;seen.add(n);nx.push(n);if(S.known&&!S.known[n]&&out.length<6)out.push(n);}fr=nx;}return out;}
function sendScouts(f){const c=scoutCost(),F=S.fac[f];if(F.gold<c||(F.scoutT||-99)+4>S.turn)return 0;const T=scoutTargets(f);if(!T.length)return 0;F.gold-=c;F.scoutT=S.turn;for(const pi of T)S.known[pi]=true;try{applyKnown();refreshOwnership();}catch(e){}return T.length;}
function mapCost(x){return Math.round((40+6*provsOf(x).length)*EPOCH_COST[ep()]);}
function mapsUnknown(f,x){if(!S.known)return 0;let n=0;for(const pi of provsOf(x)){if(!S.known[pi])n++;for(const m of ADJ[pi])if(isAct(m)&&!S.known[m])n++;}return n;}
function buyMaps(f,x){const c=mapCost(x),F=S.fac[f],d=dip(f,x);if(F.gold<c||atWar(f,x)||(d.mapT||-99)+15>S.turn||relation(x,f)<-20)return false;F.gold-=c;S.fac[x].gold+=Math.round(c*0.7);d.mapT=S.turn;
  for(const pi of provsOf(x)){S.known[pi]=true;for(const m of ADJ[pi])if(isAct(m))S.known[m]=true;}try{applyKnown();refreshOwnership();}catch(e){}return true;}
// ---------- Regionsansicht ----------
let REGV=null,REGV_ADD=null;
function regionBalance(reg){const R=REG[reg],own=R.provs.filter(i=>S.prov[i].owner===S.player&&isAct(i)),prod={},dem={};
  for(const pi of own){const o=provProd(pi);for(const g in o)prod[g]=(prod[g]||0)+o[g];const l=lvlOf(pi),P=S.prov[pi];
    dem.getreide=(dem.getreide||0)+Math.max(0,2.6*P.pop-(o.fisch||0)*GOODS.fisch.food);for(const N of lvlNeeds(l)){const g=N.g[0];dem[g]=(dem[g]||0)+N.k*P.pop;}}
  return{own,prod,dem};}
function openRegion(reg,scroll){if(hofNeu()&&REG[reg]){szRegion(reg);return;}REGV=reg;const _st=(()=>{const c=document.querySelector('#dialog .rcols');return{x:c?c.scrollLeft:0,y:$('#dialog')?$('#dialog').scrollTop:0};})();const R=REG[reg],me=S.player,B=regionBalance(reg),full=regionHeld(me,reg);
  const tax=B.own.reduce((s,pi)=>s+provIncome(pi),0),ord=B.own.length?B.own.reduce((s,pi)=>s+provOrder(pi),0)/B.own.length:0,sup=B.own.length?B.own.reduce((s,pi)=>s+(S.prov[pi].sup?S.prov[pi].sup.s:1),0)/B.own.length:0;
  const gs=[...new Set([...Object.keys(B.dem),...Object.keys(B.prod).filter(g=>B.prod[g]>=0.3)])].filter(g=>GOODS[g]).sort((a,b)=>(B.dem[b]||0)-(B.dem[a]||0)).slice(0,10);
  const bal=gs.map(g=>{const p=B.prod[g]||0,d=B.dem[g]||0,ok=p>=d-0.05;return`<div class="rbg${d>0&&!ok?' miss':''}">${gIcon(g,'gis')}<span>${GOODS[g].n}</span><b class="num">${fmQ(p)}</b><small>${d>0?'Bedarf '+fmQ(d):'Überschuss'}</small></div>`;}).join('');
  const col=pi=>{const P=S.prov[pi],d=PROV_DEF[pi],own=P.owner===me;
    if(!own)return`<div class="rcol foreign"><b>${esc(d.city||d.name)}</b><small><span class="crest" style="${cst(P.owner)}"></span>${esc(FACTIONS[P.owner]?FACTIONS[P.owner].name:'Frei')}</small><p class="note">Nicht in deinem Besitz.</p></div>`;
    const l=lvlOf(pi),gr=Math.round(P.gr||0),su=P.sup?P.sup.s:1,q=P.q||[],sel=REGV_ADD&&REGV_ADD.pi===pi?REGV_ADD:null;
    const tile=(k,kind)=>`<button class="rtile${bOld(P,k)?' old':''}${sel&&sel.k===k?' on':''}" data-rsel="${pi}:${kind}:${k}">${bImgP(P,k,'rtimg')}<span>${esc(bNameP(P,k))} ${roman(P.b[k])}${bOld(P,k)?`<em>veraltet → ${esc(bName(k))}</em>`:''}</span></button>`;
    const group=(kind)=>{const isB=kind==='betr',keys=(isB?EKEYS:BKEYS).filter(k=>(P.b[k]||0)>0&&!BUILDINGS[k].free),cap=isB?betrSlots(pi):slotsOf(pi);
      let t=keys.map(k=>tile(k,kind)).join('');const bk=P.build&&!(P.b[P.build.k]>0)&&(BUILDINGS[P.build.k].kind==='b')===isB&&!BUILDINGS[P.build.k].free?P.build.k:null;
      if(bk)t+=`<div class="rtile bld">${bImg(bk,'rtimg')}<span>Bau: ${esc(bName(bk))} · ${P.build.t} R.</span></div>`;
      const qq=q.filter(k=>(BUILDINGS[k].kind==='b')===isB&&!(P.b[k]>0));t+=qq.map(k=>`<button class="rtile queued" data-rqdel="${pi}:${q.indexOf(k)}">${bImg(k,'rtimg')}<span>Geplant: ${esc(bName(k))}</span></button>`).join('');
      {const fr=cap-keys.length-(bk?1:0)-qq.length;if(fr>0)t+=`<button class="rtile plus${sel&&sel.kind===kind&&!sel.k?' on':''}" data-rsel="${pi}:${kind}:" aria-label="Bauen"><b>+</b><span>${fr} ${fr===1?'Platz':'Plätze'} frei</span></button>`;}
      return`<div class="rgh">${isB?'Betriebe':'Stadt'} <small>${keys.length+(bk?1:0)+qq.length}/${cap}</small></div><div class="rtiles">${t}</div>`;};
    const cur=P.build&&P.b[P.build.k]>0?`<small class="okc">${P.build.mod?'Umbau':'Ausbau'}: ${esc(bName(P.build.k))} · ${P.build.t} R.</small>`:'';
    return`<div class="rcol${sel?' sel':''}"><b>${esc(d.city||d.name)}</b><small>${LVLN[l]} · ${Math.round(d.tax*420*P.pop).toLocaleString('de-DE')} Einwohner</small>
      ${l<5?`<div class="grbar"><i style="width:${gr}%"></i></div>`:''}<small class="${su>=0.75?'okc':su<0.5?'badc':''}">Versorgung ${Math.round(su*100)} % · Ordnung ${fmtNum(provOrder(pi))}</small>${cur}
      ${group('city')}${group('betr')}${landAn()||govOf(me,reg)?'':`<label class="rtpl">Bauvorlage <select data-rtpl="${pi}"><option value="">keine</option>${Object.keys(TPL).map(k=>`<option value="${k}"${P.tpl===k?' selected':''}>${TPL[k].ico} ${TPL[k].n}</option>`).join('')}</select></label>${P.tpl?(()=>{const nx=tplNext(me,pi);return`<small class="muted">Als Nächstes: ${nx?esc(bName(nx))+' '+roman((P.b[nx]||0)+1):'nichts mehr möglich'}</small>`;})():''}`}<button class="btn rgo" data-goprov="${pi}">Zum Ort</button></div>`;};
  // Bauauswahl unter den Spalten
  const picker=()=>{if(!REGV_ADD)return'';const pi=REGV_ADD.pi,P=S.prov[pi],d=PROV_DEF[pi],isB=REGV_ADD.kind==='betr',k0=REGV_ADD.k,busy=!!P.build;
    const card=(k,mode)=>{const B=BUILDINGS[k],lv=P.b[k]||0,im=bImg(k);
      if(mode==='old'){const c=canModernize(me,pi,k);return`<div class="pcard old">${im}<div><b>${esc(bNameP(P,k))} ${roman(lv)} <em class="newu">veraltet</em></b><small>Wirkung −30 %. Umbau zu „${esc(bName(k))}“ in 1 Runde. ${modTxt(P,pi,k)}</small>${bLine(k)}</div><button class="btn${c.ok?' primary':''}" data-rmod="${pi}:${k}"${c.ok?'':' disabled'}>Umbauen · ${modernCost(me,pi,k)}${c.ok?'':'<small>'+esc(c.why)+'</small>'}</button></div>`;}
      const c=canBuild(me,pi,k),cost=buildCost(me,k,lv),soft=!c.ok&&/Gold|gebaut/.test(c.why),can=c.ok||soft;
      return`<div class="pcard${can?'':' dis'}">${im}<div><b>${esc(bName(k))}${lv?` ${roman(lv)} → ${roman(lv+1)}`:''}${B.ep!=null&&!lv?' <em class="newu">neu</em>':''}</b><small>${B.fx[lv]} · ${B.turns[lv]} ${B.turns[lv]===1?'Runde':'Runden'}</small>${bLine(k)}<span class="gts">${goodsTag(me,buildGoods(k,lv))}</span></div><button class="btn${c.ok?' primary':''}" data-rbuild="${pi}:${k}"${can?'':' disabled'}>${c.ok?cost+' Gold':soft?'Vormerken':''}${can?'':'<small>'+esc(c.why)+'</small>'}</button></div>`;};
    let body='';
    if(k0){const lv=P.b[k0]||0;body+=bOld(P,k0)?card(k0,'old'):'';if(lv<3)body+=card(k0,'up');else body+=`<p class="note">${esc(bName(k0))} ist auf höchster Stufe.</p>`;
      body+=`<div class="pcard demo"><div><b>Abreißen</b><small>Gibt den Platz frei für etwas anderes. Es gibt nichts zurück.</small></div><button class="btn danger" data-rdemo="${pi}:${k0}"${P.build&&P.build.k===k0?' disabled':''}>${REGV_ADD.demo?'Wirklich abreißen':'Abreißen'}</button></div>`;}
    else{const F=feat(pi),keys=(isB?EKEYS.filter(k=>BUILDINGS[k].need(F)):BKEYS.filter(k=>!BUILDINGS[k].free&&bVis(me,k)&&bVisP(pi,k))).filter(k=>!(BUILDINGS[k].ep>ep())&&!(P.b[k]>0)&&!(P.q||[]).includes(k));
      const okL=keys.filter(k=>{const c=canBuild(me,pi,k);return c.ok||/Gold|gebaut/.test(c.why);}),noL=keys.filter(k=>!okL.includes(k));
      body+=okL.map(k=>card(k,'new')).join('')||'<p class="note">Hier ist gerade nichts Neues möglich.</p>';
      {const nx=lvlOf(pi)+1,up=noL.filter(k=>BLVL[k]===nx),oth=noL.filter(k=>!(BLVL[k]>lvlOf(pi)));
       for(let lv=nx;lv<=5;lv++){const L2=noL.filter(k=>BLVL[k]===lv);if(L2.length)body+=`<p class="note" style="grid-column:1/-1">Ab ${LVLN[lv]}: ${L2.map(k=>esc(bName(k))).join(', ')}.</p>`;}
       if(oth.length)body+=`<p class="note" style="grid-column:1/-1">Gerade nicht möglich: ${oth.map(k=>`${esc(bName(k))} (${esc(canBuild(me,pi,k).why)})`).join(', ')}.</p>`;}
      if(isB){const no=EKEYS.filter(k=>!BUILDINGS[k].need(F)&&!(BUILDINGS[k].ep>ep()));if(no.length)body+=`<p class="note" style="grid-column:1/-1">Hier ohne Rohstoff: ${no.map(k=>bName(k)).join(', ')}.</p>`;}}
    return`<div class="rpick" id="rpick"><div class="rpickh"><b>${k0?esc(bName(k0)):isB?'Neuer Betrieb':'Neues Stadtgebäude'} · ${esc(d.city||d.name)}</b><small>${busy?'Ein Bau läuft, neue Bauten kommen in die Bauschlange (bis 3).':'Gold: '+S.fac[me].gold}</small><button class="btn" data-rclose="1">Schließen</button></div><div class="rpickg">${body}</div></div>`;};
  const html=`<h2>${esc(R.name)}</h2><p class="sub">${B.own.length} von ${R.provs.length} Orte${full?' · Provinz vereint: Steuern +12 %, Ordnung +1':''}</p>
    <div class="stats four"><div><span>Steuern</span><b>+${fq1(tax)}</b></div><div><span>Ordnung Ø</span><b>${fmtNum(Math.round(ord*10)/10)}</b></div><div><span>Versorgung Ø</span><b>${Math.round(sup*100)} %</b></div><div><span>Siedlungen</span><b style="font-size:13px">${(()=>{const c={};B.own.forEach(pi=>{const n=LVLN[lvlOf(pi)];c[n]=(c[n]||0)+1;});return Object.entries(c).map(([n,k])=>k+' '+n).join(', ')||'–';})()}</b></div></div>
    ${govHtml(reg)}
    ${B.own.length?`<div class="rcols rneu">${R.provs.filter(isAct).filter(pi=>S.prov[pi].owner===me).map(col).join('')}</div>`:''}${picker()}
    ${!landAn()&&B.own.length&&govOf(me,reg)?`<p class="note" style="margin:6px 0">Der Statthalter baut nach seinem Auftrag. ${ep()>=2?"Einzelne Städte lenkst du im Ortsfenster über das Stadtprofil.":"Einzelne Bauten kannst du jederzeit selbst in Auftrag geben."}</p>`:''}${!landAn()&&B.own.length&&!govOf(me,reg)?`<h3>Bauvorlagen</h3><p class="note" style="margin:0 0 6px">Eine Vorlage plant den nächsten Bau von selbst, sobald in der Siedlung nichts gebaut wird und die Bauschlange leer ist: erst alles auf Stufe I, dann II, dann III. Gebaut wird, sobald das Gold reicht. Du kannst jederzeit selbst eingreifen.</p><div class="seg tplall">${Object.keys(TPL).map(k=>`<button data-rtplall="${k}" class="${B.own.every(pi=>S.prov[pi].tpl===k)?'on':''}" title="${esc(TPL[k].d)}">${TPL[k].ico} ${TPL[k].n}</button>`).join('')}<button data-rtplall="" class="${B.own.every(pi=>!S.prov[pi].tpl)?'on':''}">Keine</button></div><p class="note" style="margin:4px 0 0">Gilt für alle deine Siedlungen der Provinz. Einzeln stellst du sie unten in jeder Spalte ein.</p>`:''}
    ${(()=>{const L=R.provs.filter(isAct).filter(pi=>S.prov[pi].owner!==me);return L.length?`<h3>Noch in fremder Hand</h3><div class="rfremd">${L.map(pi=>`<button data-goprov="${pi}"><span class="crest" style="${cst(S.prov[pi].owner)}"></span><b>${esc(PROV_DEF[pi].city||PROV_DEF[pi].name)}</b><small>${esc(FACTIONS[S.prov[pi].owner]?FACTIONS[S.prov[pi].owner].name:'Frei')}</small></button>`).join('')}</div>`:'';})()}
    ${(()=>{const mi=gs.filter(g=>(B.dem[g]||0)>0&&(B.prod[g]||0)<B.dem[g]-.05);return bal?`<h3>${mi.length?'Hier fehlt es an':'Die Provinz versorgt sich selbst'}</h3>${mi.length?`<div class="rbal nurfehl">${bal}</div>`:''}<details class="rwar"><summary>Alle Waren der Provinz</summary><div class="rbal">${bal}</div></details>`:'';})()}`;
  showModal(html,[{label:'Auf der Karte',fn:()=>{REGV=null;REGV_ADD=null;setTimeout(()=>{try{showRegion(reg);}catch(e){}},0);}},{label:'Schließen',cls:'primary',fn:()=>{REGV=null;REGV_ADD=null;}}]);$('#dialog').classList.add('wide');
  {const c=document.querySelector('#dialog .rcols');if(c)c.scrollLeft=_st.x;$('#dialog').scrollTop=_st.y;if(scroll){const p=$('#rpick');if(p)p.scrollIntoView({block:'nearest',behavior:'smooth'});}}
  const d=$('#dialog');
  d.querySelectorAll('[data-govapp]').forEach(b=>b.onclick=()=>{if(appointGov(me,reg,+b.dataset.govapp)){AUDIO.sfx('recruit');refresh();}openRegion(reg);});
  d.querySelectorAll('[data-govdir]').forEach(b=>b.onclick=()=>{const G=govOf(me,reg);if(G){G.dir=b.dataset.govdir;G.auto=G.dir!=='hold';AUDIO.sfx('click');}openRegion(reg);});try{govBind(d,reg,()=>openRegion(reg));}catch(e){console.warn(e);}
  d.querySelectorAll('[data-govauto]').forEach(b=>b.onclick=()=>{const G=govOf(me,reg);if(G){G.auto=!G.auto;AUDIO.sfx('click');}openRegion(reg);});
  d.querySelectorAll('[data-govoff]').forEach(b=>b.onclick=()=>{delete govsOf(me)[reg];AUDIO.sfx('click');refresh();openRegion(reg);});
  d.querySelectorAll('[data-rsel]').forEach(b=>b.onclick=()=>{const[pi,kind,k]=b.dataset.rsel.split(':');const same=REGV_ADD&&REGV_ADD.pi===+pi&&REGV_ADD.kind===kind&&(REGV_ADD.k||'')===k;REGV_ADD=same?null:{pi:+pi,kind,k:k||null};AUDIO.sfx('click');openRegion(reg,true);});
  d.querySelectorAll('[data-rclose]').forEach(b=>b.onclick=()=>{REGV_ADD=null;openRegion(reg);});
  d.querySelectorAll('[data-rmod]').forEach(b=>b.onclick=()=>{const[pi,k]=b.dataset.rmod.split(':');if(startModernize(me,+pi,k)){AUDIO.sfx('build');toast(`${bName(k)} wird umgebaut`);}REGV_ADD=null;refresh();openRegion(reg);});
  d.querySelectorAll('[data-rdemo]').forEach(b=>b.onclick=()=>{const[pi,k]=b.dataset.rdemo.split(':');if(!REGV_ADD.demo){REGV_ADD.demo=true;openRegion(reg,true);return;}if(demolish(me,+pi,k)){AUDIO.sfx('click');}REGV_ADD=null;refresh();openRegion(reg);});
  d.querySelectorAll('[data-rbuild]').forEach(b=>b.onclick=()=>{const[pi,k]=b.dataset.rbuild.split(':');const P=S.prov[+pi];
    if(!P.build&&canBuild(me,+pi,k).ok){startBuild(me,+pi,k);AUDIO.sfx('build');toast(`${bName(k)} wird gebaut`);}else{P.q=P.q||[];if(P.q.length<3&&!P.q.includes(k)){P.q.push(k);AUDIO.sfx('click');toast(`${bName(k)} vorgemerkt`);}}
    REGV_ADD=null;refresh();openRegion(reg);});
  d.querySelectorAll('[data-rtpl]').forEach(sl=>sl.onchange=()=>{const P=S.prov[+sl.dataset.rtpl];P.tpl=sl.value||null;AUDIO.sfx('click');openRegion(reg);});
  d.querySelectorAll('[data-rtplall]').forEach(b=>b.onclick=()=>{const v=b.dataset.rtplall||null;for(const pi of REG[reg].provs)if(S.prov[pi].owner===me)S.prov[pi].tpl=v;AUDIO.sfx('click');toast(v?`Bauvorlage ${TPL[v].n} für die Provinz`:'Bauvorlagen entfernt');openRegion(reg);});
  d.querySelectorAll('[data-rqdel]').forEach(b=>b.onclick=()=>{const[pi,j]=b.dataset.rqdel.split(':').map(Number);const P=S.prov[pi];if(P.q){P.q.splice(j,1);}AUDIO.sfx('click');openRegion(reg);});
  d.querySelectorAll('[data-goprov]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.goprov;REGV=null;closeModal();UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});}
function provChip(pi){return`<button class="pchip" data-goprov="${pi}">${esc(PROV_DEF[pi].name)}</button>`;}
// Wirtschaftsberater: wo geht Gold verloren? Beträge je Runde, aus denselben Faktoren wie provIncome
function moneyLeaks(f){const L=[],own=provsOf(f),add=(amt,t,tip,pi)=>{amt=Math.round(amt);if(amt>=2)L.push({amt,t,tip,pi});};
  const sumOrd=[],sumBlk=[],sumSg=[],sumRd=[];let ordL=0,blkL=0,sgL=0,rdL=0,grL=0;
  for(const pi of own){const P=S.prov[pi],inc=provIncome(pi);if(inc<=0)continue;const o=provOrder(pi);
    if(o<0){const m=Math.max(0.25,1+0.12*o),l=inc*(1/m-1);ordL+=l;sumOrd.push([pi,l]);}
    if(P.b.port>0&&blockaded(pi)){const l=inc*(1/0.6-1);blkL+=l;sumBlk.push([pi,l]);}
    if(siegeAt(pi)){sgL+=inc;sumSg.push([pi,inc]);}
    if(P.raid!=null&&S.turn-P.raid<=1&&!(P.dv&&P.dv.a>0)){rdL+=inc;sumRd.push([pi,inc]);}
    {const G=govOf(f,PROV_DEF[pi].reg);if(G){let m=1;if(G.t==='gierig')m*=0.9;if(G.loy!=null&&G.loy<40&&f===S.player)m*=1-(0.05+0.1*(40-G.loy)/40);if(m<1)grL+=inc*(1/m-1);}}}
  const nm=a=>a.sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>PROV_DEF[x[0]].name).join(', ');
  add(ordL,`Unruhe senkt die Steuern in ${sumOrd.length} ${sumOrd.length===1?'Ort':'Orten'} (${nm(sumOrd)})`,'Tempel, Theater, ein Fest oder niedrigere Steuern heben die Ordnung.',sumOrd.length?sumOrd[0][0]:null);
  add(blkL,`Blockierte Häfen (${nm(sumBlk)})`,'Eine eigene Flotte vertreibt die Blockade.',sumBlk.length?sumBlk[0][0]:null);
  add(sgL,`Belagerte Städte (${nm(sumSg)})`,'Ein Entsatzheer vertreibt die Belagerer.',sumSg.length?sumSg[0][0]:null);
  add(rdL,`Geplünderte Orte (${nm(sumRd)})`,'Ein Heer in der Nähe verhindert weitere Plünderungen.',sumRd.length?sumRd[0][0]:null);
  add(grL,'Statthalter zweigen Steuern ab (gierig oder untreu)','Treue heben: Geschenk, Ehrung oder Beförderung im Provinzfenster, oder einen anderen Statthalter einsetzen.');
  {const a=adminLoss(f);if(a>0){const tax=own.reduce((s,pi)=>s+provIncome(pi),0);add(tax*(a/(1-a)),`Verwaltungsgrenze überschritten (${Math.round(a*100)} % Steuerverlust)`,`Grenze jetzt ${adminCap(f)} Orte. Statthalter, ein höherer Titel, Reformen und die Gesetzgebung heben sie.`);}}
  // Heere im sicheren Hinterland
  {let n=0,c=0;for(const a of S.armies){if(a.f!==f||a.boat||a.goal!=null||a.st==='belagern')continue;const safe=S.prov[a.p].owner===f&&![a.p,...ADJ[a.p]].some(q=>{const o=S.prov[q].owner;return o!==f&&o!=='frei'&&atWar(f,o);})&&!frontierOf(f).includes(a.p);if(!safe)continue;n++;c+=a.units.reduce((t,u)=>t+uStat(f,u).upk,0);}
    if(n)add(c*0.5,`${n} ${n===1?'Heer steht':'Heere stehen'} im sicheren Hinterland (Sold ${Math.round(c)} je Runde)`,'Heere zusammenlegen, an die Front schicken oder schwache Einheiten entlassen.');}
  {const fl=(S.fleets||[]).filter(x=>x.f===f),war=rivals(f).some(x=>atWar(f,x)&&x!=='horde');if(fl.length&&!war)add(fleetUpk(f),`Flottensold ohne Krieg (${fl.length} ${fl.length===1?'Flotte':'Flotten'})`,'Im Frieden reicht eine kleine Flotte.');}
  {const E=S.fac[f].eco;if(E&&E.buy>0)add(E.buy,'Getreide muss zugekauft werden','Gutshöfe, Fischerei oder Mühlen bauen.');}
  {const F=S.fac[f];if(F.loan)add(F.loan.pay,`Rückzahlung der Anleihe (noch ${F.loan.left} Runden)`,'');}
  {const H=hofCost(f);if(H>0)add(H*0.25,`Hof und Statthalter kosten ${Math.round(H)} je Runde`,'Ämter ohne Nutzen nicht besetzen.');}
  return L.sort((a,b)=>b.amt-a.amt);}
function leaksHtml(f){const L=moneyLeaks(f);if(!L.length)return'<h3>Wo verliere ich Geld?</h3><p class="note">Keine nennenswerten Verluste. Gut gewirtschaftet.</p>';
  const tot=L.reduce((s,x)=>s+x.amt,0);
  return`<h3>Wo verliere ich Geld?</h3><p class="note" style="margin:0 0 6px">Zusammen etwa <b class="badc">${tot} Gold je Runde</b>, die sich zurückholen lassen.</p><ul class="leaks">${L.slice(0,8).map(x=>`<li><b class="num badc">−${x.amt}</b><span>${esc(x.t)}${x.tip?`<small>${esc(x.tip)}</small>`:''}</span>${x.pi!=null?`<button class="btn sm" data-leak="${x.pi}">Zeigen</button>`:''}</li>`).join('')}</ul>`;}
function powerHtml(f,parts){let h='';
  // Verträge
  if(parts.length)h+=`<h3>Handelsverträge</h3><ul class="leaks">${parts.map(x=>{const d=dip(f,x),left=Math.max(0,(d.tEnd||S.turn)-S.turn),rel=relation(f,x);return`<li><b class="num">${left}</b><span>${esc(FACTIONS[x].name)} · noch ${left} Runden${d.tlv?` · bewährte Partner +${2*d.tlv} Gold`:''}<small>${rel>=0?'Verlängert sich automatisch (Beziehung '+fmtNum(rel)+').':'<span class="badc">Läuft aus, wenn die Beziehung unter 0 bleibt ('+fmtNum(rel)+').</span>'}</small></span></li>`;}).join('')}</ul>`;
  // Monopole
  const M=S.mono||{},fern=GKEYS.filter(g=>GOODS[g].fern&&(!GOODS[g].ep||ep()>=GOODS[g].ep));const E=S.fac[f].eco||{prod:{}};
  h+=`<h3>Monopole auf Fernwaren</h3><p class="note" style="margin:0 0 6px">Wer 60 % der Welterzeugung einer Fernware hält, treibt ihren Preis um 30 % und erhält eine Monopolrente.${monoIncome(f)?` Deine Rente: <b class="okc">+${monoIncome(f)} Gold je Runde</b>.`:''}</p><div class="monos">${fern.map(g=>{let tot=0;for(const x of PLAYABLE){const Ex=S.fac[x]&&S.fac[x].eco;if(alive(x)&&Ex)tot+=Ex.prod[g]||0;}const mine=E.prod[g]||0,sh=tot>0?mine/tot:0,m=M[g];
    return`<div class="mono${m&&m.f===f?' own':''}">${gIcon(g,'gbig')}<div><b>${GOODS[g].n}</b><small>${m?(m.f===f?'Dein Monopol':'Monopol: '+esc(FACTIONS[m.f].name)):'kein Monopol'} · dein Anteil ${Math.round(sh*100)} %</small><span class="pbar"><i style="width:${Math.round(sh*100)}%;background:${sh>=0.6?'var(--good)':'var(--bronze-hi)'}"></i></span></div></div>`;}).join('')}</div>`;
  // Zunftprivilegien
  const C=S.fac[f].cen||{},cands=[];for(const r in C)for(const k in C[r])cands.push([r,k]);const pc=privCount(f),pm=privMax(f);
  h+=`<h3>Zunftprivilegien · ${pc}/${pm}</h3><p class="note" style="margin:0 0 6px">Ein Zunftzentrum entsteht mit drei gleichen Betrieben in einer Provinz. Ein Privileg gibt ihm +25 % Erzeugung und 3 Gold Abgabe je Runde, kostet aber Ordnung −0,5 in der Provinz. Mehr Privilegien je 10 Orte.</p>`;
  h+=cands.length?`<ul class="leaks">${cands.map(([r,k])=>{const on=hasPriv(f,r,k);return`<li><b class="num">${on?'✓':''}</b><span>${esc(bName(k))} in ${esc(REG[r].name)}<small>${on?'Privileg verliehen':'Zunftzentrum ohne Privileg'}</small></span><button class="btn sm${on?'':' primary'}" data-priv="${r}|${k}|${on?0:1}"${!on&&pc>=pm?' disabled':''}>${on?'Entziehen':'Verleihen'}</button></li>`;}).join('')}</ul>`:'<p class="note">Noch kein Zunftzentrum.</p>';
  // Embargos
  const mine=rivals(f).filter(x=>{const d=dip(f,x);return d.emb2&&d.emb2.by===f;}),onme=rivals(f).filter(x=>{const d=dip(f,x);return d.emb2&&d.emb2.by===x;});
  if(mine.length||onme.length)h+=`<h3>Embargos</h3><p class="note">${mine.length?'Von dir: '+mine.map(x=>esc(FACTIONS[x].name)).join(', ')+'. ':''}${onme.length?`<span class="badc">Gegen dich: ${onme.map(x=>esc(FACTIONS[x].name)).join(', ')}. Handelseinnahmen −${Math.min(45,15*onme.length)} %, Verkauf −${5*Math.min(3,onme.length)} %.</span>`:''}</p>`;
  return h;}
// Märkte und Verträge: für das alte Fenster und die Handelsseite der Schatzkammer
function handelHtml(f){const F=S.fac[f],E=F.eco||{sale:0},st=F.store||{},fm=v=>(Math.round(v*10)/10).toLocaleString('de-DE');let h='';
    const parts=rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war'),kl=kontorLv(f);
    const lux=['zucker','gewuerz','pelz','wein','tuch','edel','waffen','pferde'];
    h+=`<div class="needs"><div><span>Verkauf</span><span class="muted" style="flex:1">${Math.round(saleRate(f)*100)} % des Marktpreises</span><b class="num">+${E.sale||0}</b></div><div><span>Handel</span><span class="muted" style="flex:1">${parts.length} ${parts.length===1?'Partner':'Partner'}</span><b class="num">+${tradeIncome(f)}</b></div><div><span>Kontor</span><span class="muted" style="flex:1">${kl?'Stufe '+roman(kl):'keines'}</span><b class="num">${kl?'+'+8*kl+' %':'–'}</b></div></div>
    <p class="note">Überschuss über der Lagergrenze wird jede Runde verkauft. Ein Handelskontor an der Küste hebt den Erlös, jeder Handelsvertrag bringt feste Einnahmen.</p>
    ${flowHtml(f)}${powerHtml(f,parts)}${contractsHtml(f)}${parts.length?`<h3>Handelsrouten</h3>${routesHtml(f,parts)}`:'<p class="note">Noch keine Handelsverträge. In der Diplomatie eines Reichs kannst du welche anbieten.</p>'}
    <h3>Marktpreise</h3><div class="gcards">${GKEYS.filter(g=>!GOODS[g].ep||ep()>=GOODS[g].ep).sort((a,b)=>priceOf(b)-priceOf(a)).map(g=>`<div class="gcard">${gIcon(g,'gbig')}<div><b>${GOODS[g].n}</b><small>Preis ${fm(priceOf(g))} · für dich ${fm(priceOf(g)*(g==='edel'?1:saleRate(f))*EPOCH_INC[ep()])}</small><small>Lager ${fm(st[g]||0)}</small></div></div>`).join('')}</div>
    ${ep()>=3?`<h3>Kolonien</h3><p class="note">Freie Küstenorte in Amerika, Indien, Afrika und Arabien kannst du für ${colonyCost()} Gold besiedeln, wenn ein eigener Hafen mit Seeweg dorthin führt. Tippe dazu den Ort an. Zucker, Gewürze und Pelze bringen die besten Preise.</p>`:''}`;

  return h;}
function ecoWire(d,neu){const f=S.player,F=S.fac[f];
  d.querySelectorAll('[data-priv]').forEach(b=>b.onclick=()=>{const[r,k,on]=b.dataset.priv.split('|');if(setPriv(S.player,r,k,on==='1')){AUDIO.sfx(on==='1'?'coin':'click');}neu('trade');});
  d.querySelectorAll('[data-leak]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.leak;SZ.weg();closeModal();UI.sel=pi;UI.mode='prov';focusProv(pi,6);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-hold]').forEach(b=>b.onclick=()=>{const g=b.dataset.hold;F.hold=F.hold||{};F.hold[g]=!F.hold[g];AUDIO.sfx('click');neu();});
  d.querySelectorAll('[data-cfound]').forEach(b=>b.onclick=()=>{if(foundComp(f)){AUDIO.sfx('coin');renderTop();}neu('komp');});
  d.querySelectorAll('[data-cbuy]').forEach(b=>b.onclick=()=>{const c=compsAll().find(x=>x.id===+b.dataset.cbuy);if(c&&buyShare(f,c)){AUDIO.sfx('coin');renderTop();}neu('komp');});
  d.querySelectorAll('[data-csell]').forEach(b=>b.onclick=()=>{const c=compsAll().find(x=>x.id===+b.dataset.csell);if(c&&sellShare(f,c)){AUDIO.sfx('coin');renderTop();}neu('komp');});
  d.querySelectorAll('[data-ghq]').forEach(b=>b.onclick=()=>{const[r,k]=b.dataset.ghq.split('|');if(setGhq(f,r,k)){AUDIO.sfx('build');renderTop();}neu();});
  d.querySelectorAll('[data-debase]').forEach(b=>b.onclick=()=>{const DI=debaseInfo(f);confirmAct('Münze abwerten?',`Sofort +${DI.gold} Gold. Danach Steuern −${DI.cut} % für 15 Runden und Ordnung −1 für 12 Runden.`,'Abwerten',()=>{if(debase(f)){AUDIO.sfx('coin');renderTop();}neu();},neu);});
  d.querySelectorAll('[data-loan]').forEach(b=>b.onclick=()=>confirmAct('Anleihe aufnehmen?',b.textContent.trim()+'. Die Raten laufen 12 Runden. Fällt eine Rate aus, droht der Staatsbankrott.','Aufnehmen',()=>{if(takeLoan(f)){AUDIO.sfx('recruit');addLog(`Anleihe über ${F.loan.amt} Gold aufgenommen.`,true,'info');refresh();}neu();},neu));
  d.querySelectorAll('[data-gsrc]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openGoodSrc(b.dataset.gsrc);});
  d.querySelectorAll('[data-proc]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openProcure(b.dataset.proc);});
  d.querySelectorAll('[data-cacc]').forEach(b=>b.onclick=()=>{acceptContract(+b.dataset.cacc);neu('trade');});
  d.querySelectorAll('[data-cdec]').forEach(b=>b.onclick=()=>{declineContract(+b.dataset.cdec);neu('trade');});
  d.querySelectorAll('[data-resc]').forEach(b=>b.onclick=()=>{const x=b.dataset.resc,dd=dip(S.player,x);dd.esc=dd.esc?null:S.player;AUDIO.sfx('click');neu('trade');});
  d.querySelectorAll('[data-rup]').forEach(b=>b.onclick=()=>{if(upgradeRoute(b.dataset.rup)){AUDIO.sfx('build');renderTop();}neu('trade');});
  d.querySelectorAll('[data-gopost]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.gopost;AUDIO.sfx('click');SZ.weg();closeModal();UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-rshow]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');SZ.weg();closeModal();showRoute(b.dataset.rshow);});
  d.querySelectorAll('[data-goprov]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.goprov;SZ.weg();closeModal();AUDIO.sfx('click');UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-ebuild]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.ebuild;SZ.weg();closeModal();UI.sel=pi;UI.army=null;UI.mode='buildmenu';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
}
function openEconomy(tab){try{if(!PKST.pk_lb)pkLoad('pk_lb').then(()=>{try{if(!$('#modal').hidden&&document.querySelector('#modal .eco'))openEconomy();}catch(e){}});}catch(e){}/* v206: Waren-/Märkte-Bilder aus pk_lb, nach dem Laden neu zeichnen */
  if(tab)ECO_TAB=tab;const f=S.player,F=S.fac[f],E=F.eco||{prod:{},use:{},foodR:1,civR:1,civN:0,sale:0,cap:storeCap(f)},st=F.store||{},own=provsOf(f),N=supplyNet(f),T=TRANS[ep()];
  const fm=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
  const bar=r=>`<span class="pbar"><i style="width:${Math.round(clamp(r,0,1)*100)}%;background:${r>=1?'var(--good)':r>=0.8?'#d9b04a':'var(--danger)'}"></i></span>`;
  const tabs=[['over','Übersicht'],['fin','Haushalt'],['cit','Siedlungen'],['chain','Warenketten'],['prov','Alle Orte'],['trans','Transport'],['trade','Märkte & Verträge'],...(compsOn()?[['komp','Kompanien']]:[])];if(ECO_TAB==='komp'&&!compsOn())ECO_TAB='over';
  const EG=[['Haushalt',['fin']],['Waren',['over','chain']],['Siedlungen',['cit','prov']],['Handel',['trade','trans',...(compsOn()?['komp']:[])]]],TN=Object.fromEntries(tabs),eg=EG.find(g=>g[1].includes(ECO_TAB))||EG[1];
  const fq=v=>(Math.round(v*10)/10).toLocaleString('de-DE'),sg1=v=>(v>=0?'+':'−')+fq(Math.abs(v));
  const SCH=pkUrl('ev_schatz_'+eraOf(ep())+'1')||'img/ep_gold_x1.webp';
  const EA=[['fin','Schatzkammer',['fin'],SCH,'Die Schatzkammer',SCH],['over','Waren',['over','chain'],(pkUrl('ui_waren')||`img/ev_haendler_${eraOf(ep())}1.webp`),'Lager und Waren',(pkUrl('ui_waren')||`img/ev_haendler_${eraOf(ep())}1.webp`)],['cit','Siedlungen',['cit','prov'],`img/b_market_e${clamp(ep(),1,4)}.webp`,'Städte und Dörfer','img/start_3.webp'],['trade','Handel',['trade','trans',...(compsOn()?['komp']:[])],(pkUrl('ui_maerkte')||(TIMG.has(T.img)?`img/${T.img}.webp`:`img/ev_haendler_${eraOf(ep())}1.webp`)),'Märkte und Wege',(ECO_TAB==='trans'&&TIMG.has(T.img)?`img/${T.img}.webp`:(pkUrl('ui_maerkte')||(TIMG.has(T.img)?`img/${T.img}.webp`:'img/ev_haendler_a1.webp')))]];
  const ea=EA.find(x=>x[2].includes(ECO_TAB))||EA[1],I0=income(f),nG=GKEYS.filter(g=>(st[g]||0)>0.05||(E.prod[g]||0)>0.05).length,nP=rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war').length;
  const eSub={fin:`<b>${fq(F.gold)}</b> Gold · ${sg1(I0.net)}`,over:`<b>${nG}</b> Waren im Lager`,cit:`<b>${own.length}</b> ${own.length===1?'Siedlung':'Siedlungen'}`,trade:`<b>${nP}</b> ${nP===1?'Partner':'Partner'} · +${E.sale||0} Verkauf`};
  const eBan={fin:`Schatz <b>${fq(F.gold)}</b> · Bilanz <b>${sg1(I0.net)}</b> je Runde`,over:`Lager bis <b>${storeCap(f)}</b> je Ware`,cit:`<b>${own.length}</b> Orte`,trade:`Verkauf <b>+${E.sale||0}</b> · Handel <b>+${tradeIncome(f)}</b>`};
  let h=`<div class="eco"><h2>Wirtschaft</h2><nav class="fjump ejmp" aria-label="Bereiche">${EA.map(x=>`<button type="button" class="fchip${x===ea?' on':''}" data-etab="${x[0]}"><img src="${x[3]}" alt=""><span><b>${x[1]}</b><small>${eSub[x[0]]}</small></span></button>`).join('')}</nav>
    <header class="fban eban" style="background-image:url('${ea[5]}')"><h3>${ea[4]}</h3><p class="fcnt">${eBan[ea[0]]}</p>${ea[2].length>1?`<nav class="ejl">${ea[2].slice(1).map(k=>`<button type="button" data-ejump="${k}">${TN[k]}</button>`).join('')}</nav>`:''}</header>`;
  const PP={};for(const pi of own)PP[pi]=provProd(pi);
  for(const K of ea[2]){h+=`<section class="esec" id="esec-${K}">${K!==ea[2][0]?`<div class="fsm"><h3>${TN[K]}</h3></div>`:''}`;
  if(K==='over'){
    const rows=GKEYS.map(g=>({g,pr:E.prod[g]||0,us:E.use[g]||0,v:st[g]||0})).filter(x=>x.pr>0.05||x.us>0.05||x.v>0.05||['erz','metall','waffen','holz','stein'].includes(x.g));const hints=ecoHints(f);
    const ring=(r,lab,val,sub)=>{const p=Math.round(clamp(r,0,1)*100),c=r>=1?'var(--good)':r>=0.8?'#d9b04a':'var(--danger)';return`<div class="egau"><span class="ering" style="--p:${p};--rc:${c}"><b>${val}</b></span><span><b>${lab}</b><small>${sub}</small></span></div>`;};
    const fb=E.foodNeed!=null?E.foodProd-E.foodNeed:0,vr=fb<-0.05&&E.foodStock>0?Math.floor(E.foodStock/-fb):null;
    h+=`<div class="lagz"><div><b class="${E.foodR<.99||vr!=null&&vr<4?'badc':''}">${E.foodR<.99?Math.round(E.foodR*100)+' %':vr!=null?vr+' Runden':'Satt'}</b><span>${E.foodR<.99?'der Nahrung ist da, es wird gehungert':vr!=null?'reicht der Vorrat noch':`Nahrung${E.foodNeed!=null?`, ${sg1(fb)} je Runde`:''}`}</span></div><div><b class="${E.civN>0&&E.civR<.8?'badc':''}">${E.civN>0?Math.round(E.civR*100)+' %':'–'}</b><span>${E.civN>0?'der Wünsche deiner Städte erfüllt':'Noch keine Stadt mit Ansprüchen'}</span></div><div><b class="${E.sale>0?'okc':''}">+${E.sale||0}</b><span>Gold aus verkauftem Überschuss</span></div></div>
    ${needsHtml(f)}${hints.length?`<h3>Engpässe</h3><ul class="hints">${hints.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}`;
    const tile=x=>{const n=x.pr-x.us,pm=(S.prices&&S.prices[x.g])||1,short=x.us>x.pr+0.15||(x.v<2&&x.us>0),hold=F.hold&&F.hold[x.g],imp=F.imp&&F.imp[x.g],cap=storeCap(f)*(hold?2:1);
      return`<div class="wk${short?' short':''}${hold?' hold':''}"><button type="button" class="wkm" data-gsrc="${x.g}" aria-label="${GOODS[x.g].n}: woher?">${gIcon(x.g,'gbig')}<span class="wkt"><b>${GOODS[x.g].n}${imp?' <i class="wkimp" title="Liefervertrag">⇄</i>':''}</b><span class="wkv"><em>${fm(x.v)}</em><span class="wktr ${n>0.05?'up':n<-0.05?'dn':'eq'}">${n>0.05?'▲ +'+fm(n):n<-0.05?'▼ −'+fm(-n):'± 0'}</span></span><span class="wkl"><i style="width:${Math.round(clamp(x.v/cap,0,1)*100)}%"></i></span><small>Preis ${fm(priceOf(x.g))}${pm>1.15?' <span class="badc">teuer</span>':pm<0.85?' <span class="okc">billig</span>':''}</small></span></button>
        <span class="wka">${short?`<button type="button" class="wkb buy" data-proc="${x.g}">Besorgen</button>`:''}${x.g!=='edel'&&hold?`<button type="button" class="wkb${hold?' on':''}" data-hold="${x.g}" aria-pressed="${hold?'true':'false'}" title="Horten: kein Verkauf, Lager bis zur doppelten Grenze"><i class="wksw"></i>${hold?'Gehortet':'Horten'}</button>`:''}</span></div>`;};
    let grp='';const GS=gGroupSort(rows);h+=`<div class="fsm"><h3>Im Lager</h3></div>`;
    for(const x of GS){if(x.hdr){if(grp)h+='</div>';h+=`<h4 class="wkg">${x.hdr}</h4><div class="wkgrid">`;grp=x.hdr;continue;}h+=tile(x);}if(grp)h+='</div>';
    h+=`<details class="ebox"><summary>Alle Waren als Tabelle</summary><table class="rank goods"><thead><tr><th>Ware</th><th>Lager</th><th>Erzeugt</th><th>Verbraucht</th><th>Preis</th><th></th></tr></thead><tbody>${GS.map(x=>x.hdr?`<tr class="ggrp"><td colspan="6">${x.hdr}</td></tr>`:`<tr><td>${gIcon(x.g)} ${GOODS[x.g].n}</td><td class="num">${fm(x.v)}</td><td class="num" style="color:var(--good)">${x.pr>0.05?'+'+fm(x.pr):'–'}</td><td class="num" style="color:#e7907a">${x.us>0.05?'−'+fm(x.us):'–'}</td><td class="num" style="color:${(S.prices&&S.prices[x.g]||1)>1.15?'#f0a08c':(S.prices&&S.prices[x.g]||1)<0.85?'#9fdc7c':'inherit'}">${fm(priceOf(x.g))}</td><td><button class="gsrc" data-gsrc="${x.g}">${F.imp&&F.imp[x.g]?'⇄ ':''}Woher?</button></td></tr>`).join('')}</tbody></table></details>`;
  }else if(K==='fin'){
    const I=income(f),H=S.finH||[],{G:BG,gsum}=budgetGroups(f,I),GI={'Steuern und Verwaltung':'reich','Handel und Waren':'wirtschaft','Tribut und Vasallen':'laden','Heer (Sold)':'heer','Hof, Flotte und Kirche':'hof','Kredite und Anleihen':'chronik'};
    const inc=[],out=[];for(const[ic,n,R0]of BG){const R=R0.filter(r=>Math.round(+r[1]||0));if(gsum[n]!=null){const v=+gsum[n]||0;if(Math.round(v))(v>=0?inc:out).push([n,Math.abs(v)]);continue;}
      const p=R.filter(r=>r[1]>0).reduce((s,r)=>s+r[1],0),m=R.filter(r=>r[1]<0).reduce((s,r)=>s-r[1],0);if(Math.round(p))inc.push([n,p]);if(Math.round(m))out.push([n,m]);}
    const ti=inc.reduce((s,x)=>s+x[1],0),to=out.reduce((s,x)=>s+x[1],0),mx=Math.max(ti,to,1);
    const col=(L,t,cls,lab)=>{L.sort((a,b)=>b[1]-a[1]);return`<div class="tzc ${cls}"><div class="tzh"><span>${lab}</span><b>${fm(t)}</b></div><div class="tzb"><div class="tzp"><div class="tzbar" style="height:${Math.max(6,Math.round(t/mx*100))}%">${L.map(x=>`<i style="flex:${Math.max(1,x[1])} 1 0"></i>`).join('')}</div></div><ul>${L.map(x=>`<li><img class="uico" src="img/ui_${GI[x[0]]||'wirtschaft'}.webp" alt=""><span>${esc(x[0])}</span><b>${fm(x[1])}</b></li>`).join('')||'<li class="muted">nichts</li>'}</ul></div></div>`;};
    h+=`<div class="tz"><div class="tzgold"><img src="img/ui_laden.webp" alt=""><span class="tzcoin">${fm(F.gold)}</span><small>Gold im Schatz</small><b class="tznet ${I.net>=0?'okc':'badc'}">${I.net>=0?'+':'−'}${fm(Math.abs(I.net))}<small> je Runde</small></b></div>${col(inc,ti,'in','Einnahmen je Runde')}${col(out,to,'out','Ausgaben je Runde')}</div>`;
    {const tx=k=>{const T=TAX[k],a=[];a.push(T.mult===1?'Steuern wie gewohnt':`Steuern ${T.mult>1?'+':'−'}${Math.round(Math.abs(T.mult-1)*100)} %`);if(T.ord)a.push(`Ordnung ${T.ord>0?'+':'−'}${Math.abs(T.ord)}`);if(T.grow)a.push(T.grow>0?'mehr Wachstum':'weniger Wachstum');return a.join(', ');};
      h+=`<div class="fsm"><h3>Steuersatz</h3></div><div class="taxc">${Object.keys(TAX).map((k,i)=>`<button type="button" data-tax="${k}" class="taxk${F.taxRate===k?' on':''}"><span class="taxm">${'<i></i>'.repeat(i+1)}</span><b>${TAX[k].name}</b><small>${tx(k)}</small></button>`).join('')}</div>`;}
    h+=leaksHtml(f).replace(/<h3>Wo verliere ich Geld\?<\/h3>/,'<div class="fsm"><h3>Wo verliere ich Geld?</h3></div>');
    h+=`<details class="ebox"><summary>Alle Posten einzeln</summary>${budgetGroupsHtml(f,I)}</details>`;
    if(H.length>1){const W=520,Hh=150,pl=40,pr=10,pt=10,pb=22,mx=Math.max(10,...H.map(x=>x[1])),mn=Math.min(0,...H.map(x=>x[1])),t0=H[0][0],t1=H[H.length-1][0],X=t=>pl+(t-t0)/Math.max(1,t1-t0)*(W-pl-pr),Y=v=>pt+(1-(v-mn)/(mx-mn||1))*(Hh-pt-pb);
      const nm=Math.max(5,...H.map(x=>Math.abs(x[2]))),Y2=v=>pt+(1-(v+nm)/(2*nm))*(Hh-pt-pb);
      h+=`<details class="ebox"><summary>Verlauf der letzten ${H.length} Runden</summary><svg viewBox="0 0 ${W} ${Hh}" class="chron"><line x1="${pl}" x2="${W-pr}" y1="${Y2(0)}" y2="${Y2(0)}" class="gl"/><text x="${pl-6}" y="${Y(mx)+4}" text-anchor="end" class="ax">${Math.round(mx)}</text><text x="${pl-6}" y="${Y(mn)+4}" text-anchor="end" class="ax">${Math.round(mn)}</text><text x="${pl}" y="${Hh-6}" class="ax">Runde ${t0}</text><text x="${W-pr}" y="${Hh-6}" text-anchor="end" class="ax">Runde ${t1}</text>
        <polyline points="${H.map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="#e0b860" stroke-width="2.5"><title>Schatz</title></polyline><polyline points="${H.map(x=>X(x[0]).toFixed(1)+','+Y2(x[2]).toFixed(1)).join(' ')}" fill="none" stroke="#7cc4e0" stroke-width="2" stroke-dasharray="4 3"><title>Bilanz je Runde</title></polyline></svg><div class="chleg"><span><i style="background:#e0b860"></i>Schatz</span><span><i style="background:#7cc4e0"></i>Bilanz je Runde (Mitte = 0)</span></div></details>`;}
    const bank=own.some(pi=>S.prov[pi].b.bank>0),amt=Math.round(400*G()*(bank?1.5:1)),rate=bank?1.15:1.35;
    {const dk=debaseOk(f),DI=debaseInfo(f);h+=`<div class="fsm"><h3>Wenn die Kasse leer ist</h3></div><div class="ecards"><div class="ecard"><img class="uico" src="img/ui_speichern.webp" alt=""><div><b>Münze abwerten</b><small>Weniger Silber in jeder Münze: sofort ${DI.gold} Gold (zwei Runden Steuern). Danach Steuern −${DI.cut} % für 15 Runden, Ordnung −1 für 12 Runden${polOn(f)?', Bürger −15':''}. Jede weitere Abwertung innerhalb von 40 Runden wird teurer.</small><button class="btn" data-debase="1"${dk.ok?'':' disabled'}>Münze abwerten · +${DI.gold}${dk.ok?'':' · '+esc(dk.why)}</button></div></div>`;}
    h+=`<div class="ecard"><img class="uico" src="img/ui_chronik.webp" alt=""><div><b>Anleihe</b>${F.noLoan>S.turn?`<small>Nach dem Staatsbankrott leiht dir niemand Geld (noch ${F.noLoan-S.turn} Runden).</small>`:F.loan?`<small>Laufende Anleihe über ${F.loan.amt} Gold: noch ${F.loan.left} Raten zu ${F.loan.pay} Gold. Kannst du eine Rate nicht zahlen, droht der Staatsbankrott (Ordnung −2 für 6 Runden).</small>`:`<small>${bank?'Deine Bank vermittelt günstiges Geld':'Geldverleiher leihen dir Gold, eine eigene Bank macht es günstiger und mehr'}: ${amt} Gold sofort, zurück in 12 Raten zu ${Math.round(amt*rate/12)} Gold (${Math.round((rate-1)*100)} % Zins).</small><button class="btn" data-loan="1">Anleihe aufnehmen · +${amt}</button>`}</div></div></div>`;
    const C=F.cen||{},cl=Object.keys(C).flatMap(r=>Object.keys(C[r]).map(k=>({r,k})));
    h+=`<div class="fsm"><h3>Zunftzentren</h3></div><p class="note">Stehen in einer Provinz drei oder mehr gleiche Verarbeitungsbetriebe (Weberei, Schmiede, Mühle …), bilden sie ein Zunftzentrum: Diese Betriebe erzeugen dort 25 % mehr. Ein Zentrum kann Gilden-Hauptsitz werden (${ghqCost()} Gold): dort noch einmal +20 %, dieses Gewerbe im übrigen Reich +10 %.</p>${cl.length?`<div class="list">${cl.map(({r,k})=>{const on=F.ghq&&F.ghq.r===r&&F.ghq.k===k,c=canGhq(f,r,k);return`<div class="rcard"><b>${esc((REG[r]&&REG[r].name)||r)}: ${esc(bName(k))} · +25 %${on?' · Gilden-Hauptsitz':''}</b>${on?'':`<button class="btn" data-ghq="${r}|${k}"${c.ok?'':' disabled'}>Zum Hauptsitz machen${c.ok?'':' · '+esc(c.why)}</button>`}</div>`;}).join('')}</div>`:'<p class="note muted">Noch kein Zunftzentrum.</p>'}`;
    const MS=S.mshock||{},ml=Object.keys(MS);h+=`<div class="fsm"><h3>Marktlage</h3></div>${ml.length?`<ul class="hints">${ml.map(g=>`<li>${gIcon(g,'gis')} ${GOODS[g].n}: ${MS[g].m>1?'gefragt, Preis ×1,6':'Überangebot, Preis ×0,6'} · noch ${MS[g].t} Runden</li>`).join('')}</ul>`:'<p class="note muted">Ruhige Märkte.</p>'}`;
  }else if(K==='cit'){
    h+=`<div class="epintro"><p><b>Läuft von selbst (${esc(EPOCHS[ep()].name)}):</b> ${esc(AUTO_TXT[ep()])}</p></div>`;
    h+=`<p class="note">Jeder Ort hat eine Siedlung. Kommen ihre Waren an, füllt sich der Wachstumsbalken, dann steigt sie mit einem Bauprojekt auf. Höhere Stufen brauchen mehr Waren, bringen aber mehr Bürger und Adel, Steuern und Bauplätze.</p>`;
    for(let l=5;l>=1;l--){const ps=own.filter(pi=>lvlOf(pi)===l);if(!ps.length&&l>3)continue;
      h+=`<div class="tiercard">${cImg(Math.min(2,Math.max(0,l-2)),'cimg3')}<div class="tcb"><b>${LVLN[l]}</b><small>${ps.length} ${ps.length===1?'Siedlung':'Siedlungen'} · Stände ${Math.round(LVL_SH[l].c*100)} % ${tierName(1)}, ${Math.round(LVL_SH[l].n*100)} % ${tierName(2)} · ${Math.max(2,1+l)} Bauplätze</small>`;
      const L=LVL_NEEDS[l].filter(needOn);if(L&&L.length)h+=`<div class="needg">${L.map(N=>{const rr=E.needR?E.needR[N.id]:null;return`<div><span>${N.g.slice(0,3).map(g=>gIcon(g,'gis')).join('')}${N.n}</span>${rr==null?'<span class="pbar"></span><b class="muted">–</b>':bar(rr)+`<b class="num">${Math.round(rr*100)} %</b>`}<small class="muted">${N.b}</small></div>`;}).join('')}</div>`;
      else h+=`<small>Brauchen Nahrung: ${Math.round(E.foodR*100)} %</small>`;
      h+=`<div class="pchips">${ps.slice(0,10).map(provChip).join('')}${ps.length>10?`<span class="muted">+${ps.length-10}</span>`:''}</div></div></div>`;}
  }else if(K==='chain'){
    h+=`<p class="note">Rohstoffe aus allen angeschlossenen Orten fließen in ein gemeinsames Lager. Betriebe verarbeiten sie, egal wo sie stehen. Je kürzer der Weg zur Hauptstadt oder zu einem Lagerhaus, desto weniger geht unterwegs verloren.</p>`;
    for(const C of ECO_CHAINS){if(C.ep&&ep()<C.ep&&!(E.prod[C.out]>0))continue;
      const bl=own.filter(pi=>(S.prov[pi].b[C.b]||0)>0),out=E.prod[C.out]||0;
      const insH=C.ins.map(g=>{const src=own.filter(pi=>(PP[pi][g]||0)>0.05).sort((a,b)=>PP[b][g]-PP[a][g]);const sum=src.reduce((s,pi)=>s+PP[pi][g],0);
        return`<div class="cnode"><b>${gIcon(g,'gbig')} ${GOODS[g].n}</b><small>${fm(sum)} je Runde aus ${src.length} ${src.length===1?'Ort':'Orten'} · Lager ${fm(st[g]||0)}</small><div class="pchips">${src.slice(0,4).map(provChip).join('')}${src.length>4?`<span class="muted">+${src.length-4}</span>`:''}</div></div>`;}).join('<span class="carr">+</span>');
      const raw=own.filter(pi=>(PP[pi][C.out]||0)>0.05);
      const st2=bl.length?(C.ins.length&&C.ins.some(g=>(st[g]||0)<1)?'Rohstoff fehlt':'läuft'):raw.length?'nur Grundertrag':'kein Betrieb';
      h+=`<div class="chain${bl.length?'':' off'}">${C.ins.length?insH+'<span class="carr">→</span>':''}
        <div class="cnode"><b>${bImg(C.b,'cimg')}${bName(C.b)}</b><small>${bl.length?bl.map(pi=>`${roman(S.prov[pi].b[C.b])}`).length+' Betriebe':'noch keiner'} · <span class="${st2==='läuft'?'okc':st2==='Rohstoff fehlt'?'badc':'muted'}">${st2}</span></small><div class="pchips">${(bl.length?bl:raw).slice(0,4).map(provChip).join('')}</div></div>
        <span class="carr">→</span><div class="cnode"><b>${gIcon(C.out,'gbig')} ${GOODS[C.out].n}</b><small>+${fm(out)} je Runde · Lager ${fm(st[C.out]||0)}</small><small class="muted">${C.use}</small></div></div>`;}
  }else if(K==='prov'){
    const rows=own.map(pi=>{const P=S.prov[pi],o=PP[pi],top=Object.keys(o).filter(g=>o[g]>0.05).sort((a,b)=>o[b]-o[a]).slice(0,4),iso=N.iso.has(pi),k=iso?0:transLoss(f,N.dist[pi]),bs=EKEYS.filter(b=>P.b[b]>0);
      return{pi,iso,k,html:`<tr class="click" data-goprov="${pi}"><td>${esc(PROV_DEF[pi].name)}${N.hub[pi]!=null?' <span class="muted">· Lager</span>':''}</td><td class="num">${fm(P.pop)}</td><td>${top.map(g=>`${gIcon(g,'gis')}${fm(o[g])}`).join(' ')}</td><td>${bs.map(b=>bName(b)).join(', ')||'–'}</td><td class="num" style="color:${iso?'var(--danger)':k<0.8?'#e7907a':k<1?'#d9b04a':'var(--good)'}">${iso?'abgeschnitten':k<1?'−'+Math.round((1-k)*100)+' %':'0 %'}</td><td class="num">${roman(roadLv(pi))||'–'}</td></tr>`};}).sort((a,b)=>(a.iso?-1:0)-(b.iso?-1:0)||a.k-b.k);
    h+=`<table class="rank provt"><thead><tr><th>Provinz</th><th>Bev.</th><th>Erzeugt</th><th>Betriebe</th><th>Verlust</th><th>Straße</th></tr></thead><tbody>${rows.map(r=>r.html).join('')}</tbody></table>`;
  }else if(K==='trans'){
    const loss=own.filter(pi=>!N.iso.has(pi)&&transLoss(f,N.dist[pi])<1).sort((a,b)=>transLoss(f,N.dist[a])-transLoss(f,N.dist[b]));
    const lost=own.reduce((s,pi)=>{if(N.iso.has(pi))return s;const k=transLoss(f,N.dist[pi]);return s+Object.values(PP[pi]).reduce((t,v)=>t+v,0)*(1-k);},0);
    h+=`<div class="tcard"${TIMG.has(T.img)?` style="background-image:url('img/${T.img}.webp')"`:''}><div><span class="eyebrow">Transport · ${EPOCHS[ep()].name}</span><b>${T.n}</b><small>${T.txt}</small></div>${T.img2&&TIMG.has(T.img2)?`<img class="tin" src="img/${T.img2}.webp" alt="">`:''}</div>
    <ul class="hints"><li>${T.free+(hasTech(f,'roads')?2:0)} Schritte ohne Verlust${hasTech(f,'roads')?' (mit Straßenbau)':''}, danach −${Math.round(T.rate*100)} % je Schritt, höchstens −60 %.</li><li>Straßenstationen verkürzen jeden Schritt: Stufe I auf 75 %, II auf 55 %, III auf 40 %. Sie gelten zwischen zwei Orten, die beide eine Station haben.</li><li>Ein Lagerhaus sammelt die Waren seiner Umgebung und schickt sie gebündelt weiter: Orte im Umkreis von 2 bis 4 Schritten liefern fast ohne Verlust.</li><li>Häfen verbinden alle eigenen Häfen.${T.ocean?' Über den Ozean ebenfalls.':' Über den Ozean erst ab der Frühen Neuzeit.'}</li></ul>
    <p class="note">Unterwegs verloren: <b>${fm(lost)}</b> Waren je Runde. ${N.iso.size?`<span style="color:var(--danger)">${N.iso.size} abgeschnitten.</span>`:''}</p>
    ${loss.length?`<h3>Größte Verluste</h3><div class="list">${loss.slice(0,6).map(pi=>`<div class="rcard"><b>${esc(PROV_DEF[pi].name)}</b><small>−${Math.round((1-transLoss(f,N.dist[pi]))*100)} % · Straße ${roman(roadLv(pi))||'keine'}${S.prov[pi].b.lagerhaus?' · Lagerhaus':''}</small><button class="btn" data-ebuild="${pi}">Bauen</button></div>`).join('')}</div>`:'<p class="note">Kein Transportverlust. Dein Netz ist kurz genug.</p>'}
    <h3>Stufen</h3><div class="tlist">${TRANS.map((t,i)=>`<div class="${i===ep()?'on':i<ep()?'done':''}">${TIMG.has(t.img)?`<img src="img/${t.img}.webp" alt="" loading="lazy">`:''}<b>${EPOCHS[i].name}</b><span>${t.n}</span></div>`).join('')}</div>`;
  }else if(K==='komp'){h+=compHtml(f);
  }else if(K==='trade'){h+=handelHtml(f);
  }h+='</section>';}
  h+='</div>';
  let sc0=0;try{const d0=$('#dialog');if(!tab&&d0&&!$('#modal').hidden&&d0.querySelector('.eco'))sc0=d0.scrollTop;}catch(er){}
  showModal(h,[]);
  const d=$('#dialog');d.classList.add('wide');helpInject('eco',ECO_TAB);
  const ejump=k=>{const s=d.querySelector('#esec-'+k);if(s){const j=d.querySelector('.ejmp');d.scrollTop=Math.max(0,s.offsetTop-(j?j.offsetHeight:0)-8);}};
  if(sc0)d.scrollTop=sc0;else if(tab&&tab!==ea[2][0])ejump(tab);else d.scrollTop=0;
  d.querySelectorAll('[data-ejump]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');ECO_TAB=b.dataset.ejump;ejump(b.dataset.ejump);});
  d.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{S.fac[f].taxRate=b.dataset.tax;AUDIO.sfx('click');renderTop();renderSheet();openEconomy('fin');});
  d.querySelectorAll('[data-etab]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openEconomy(b.dataset.etab);});
  ecoWire(d,openEconomy);
}
const TIMG=new Set(['t_karren','t_karawane','t_kogge','t_fluss','t_kanal','t_ostindien','t_kutsche']);


let HOF_TAB='hof';
function openHof(tab){if(typeof tab!=='string')tab=null;if(tab)HOF_TAB=tab;const f=S.player,F=S.fac[f],hof=hofOf(f);
  if(HOF_TAB==='rat'){openRat();return;}
  const HG=[['Ämter',['hof','gov','pol']],['Familie',['fam']],['Feldherren',['gen']],['Geheimes',['ag']],['Glaube',['kir']],['Rat',['rat']]],HN={hof:'Ämter',gov:'Statthalter',pol:(typeof vmOn==='function'&&vmOn())?'Stände und Völker':'Parteien'},hg=HG.find(g=>g[1].includes(HOF_TAB))||HG[0];
  let h=`<h2>Hof</h2><p class="sub">${esc(FACTIONS[f].name)} · Gold ${F.gold} · Gehälter ${hofCost(f)} je Runde</p>${hofTabsHtml(HOF_TAB)}${hg[1].length>1?`<div class="seg subtabs">${hg[1].map(k=>`<button data-htab="${k}" class="${HOF_TAB===k?'on':''}">${HN[k]}</button>`).join('')}</div>`:''}`;
  if(HOF_TAB==='hof'){
    const stars=s=>`<span class="hst">${'★'.repeat(s)}<i>${'★'.repeat(Math.max(0,3-s))}</i></span>`;
    h+=`<header class="fban hban" style="background-image:url('${hofBg(heroImg('ev_thron',0,true))}')"><h3>Ämter</h3><p class="fcnt">Gehälter <b>${hofCost(f)}</b> je Runde · Gold <b>${F.gold}</b></p></header>
      <p class="hnote">Ernennen kostet einmalig Gold, danach zahlt jedes Amt ein Gehalt. Alle acht Runden bewerben sich neue Kandidaten.</p><div class="hgrid">`;
    for(const o of OKEYS){const O=OFFICES[o],m=hof[o];
      if(O.rank>facRank(f)){h+=`<div class="hoff locked"><div class="hseat"><span class="hchair"><img src="img/ui_hof.webp" alt=""></span><div><b class="hon">${offName(o,S.player)}</b><small class="hlock">🔒 Benötigt Rang ${rankName(S.player,O.rank)}</small><small>${O.d(1)}</small></div></div></div>`;continue;}
      h+=`<div class="hoff${m?' held':' empty'}"><div class="hseat">${m?minPort(m,'hport'):`<span class="hchair"><img src="img/ui_hof.webp" alt=""></span>`}<div><b class="hon">${offName(o,S.player)}</b>${m?`<span class="hwho">${esc(m.n)} ${stars(m.s)}</span>${peZeile(m)}<small class="heff">${O.d(minEff(m))}</small><small>${MIN_TRAITS[m.t].n} · Gehalt ${minSalary(m)}</small>${RAT_O.includes(o)?(()=>{minMigrate(m);return`<small class="muted">${m.age} Jahre · ${TR2[m.tr2]?TR2[m.tr2].n+' · ':''}Treue ${Math.round(m.loy)} · Erfahrung ${Math.round(m.xp)} · Vorschläge ${m.ok||0} angenommen, ${m.no||0} abgelehnt</small>`;})():''}`:`<span class="hwho hfree">Der Stuhl ist frei</span><small>${F.cand[o].length?'Wähle einen der Bewerber.':'Bald bewerben sich neue Kandidaten.'}</small>`}</div>${m?`<button class="btn hfire" data-fire="${o}">Entlassen</button>`:''}</div>
        <div class="hcands">${F.cand[o].map((c,i)=>{const cost=appointCost(c),ok=F.gold>=cost;return`<div class="hcand">${minPort(c,'hcp')}<div><b>${esc(c.n)} ${stars(c.s)}</b><small class="heff">${O.d(minEff(c))}</small><small>${MIN_TRAITS[c.t].n}: ${MIN_TRAITS[c.t].d} · Gehalt ${minSalary(c)}</small></div><button class="btn${ok?' primary':''}" data-appoint="${o}" data-i="${i}"${ok?'':' disabled'}>${m?'Ersetzen':'Ernennen'} · ${cost}</button></div>`;}).join('')}</div></div>`;}
    h+='</div>';
  }else if(HOF_TAB==='gov'){h+=govTeamHtml(f);
  }else if(HOF_TAB==='pol'){h+=polHtml(f);
  }else if(HOF_TAB==='kir'){h+=relHtml(f)+kirHtml(f);if(S&&satrapOf(S.player))h+=`<p class="note">Satrapien und Lehen findest du hier unter Glaube.</p>`;
  }else if(HOF_TAB==='fam'){h+=famHtml(f);
  }else{
    const mine=S.armies.filter(a=>a.f===f).sort((a,b)=>genOf(b).lvl-genOf(a).lvl||genOf(b).xp-genOf(a).xp);
    h+=`<p class="note">Jedes Heer führt ein Feldherr. Er sammelt in Schlachten Erfahrung, steigt bis Stufe 6 auf und erhält dabei neue Eigenschaften. Verliert sein Heer eine Schlacht, kann er fallen. Beim Zusammenlegen bleibt der erfahrenere Feldherr.</p>`;
    h+=mine.map(a=>`<div class="genrow" data-gotoarmy="${a.id}">${genHtml(a,true)}<small class="muted">${esc(a.name)} · ${a.units.length} ${a.units.length===1?'Einheit':'Einheiten'} · in ${esc(PROV_DEF[a.p].name)}</small></div>`).join('')||'<p class="note">Keine Heere.</p>';
  }
  showModal(h,[]);const d=$('#dialog');d.classList.add('wide');helpInject('hof',HOF_TAB);
  d.querySelectorAll('[data-polgift]').forEach(b=>b.onclick=()=>{if(polGift(f,b.dataset.polgift)){AUDIO.sfx('coin');refresh();}openHof('pol');});
  d.querySelectorAll('[data-polconc]').forEach(b=>b.onclick=()=>{if(polConcede(f,b.dataset.polconc)){AUDIO.sfx('click');refresh();}openHof('pol');});
  d.querySelectorAll('[data-htab]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');openHof(b.dataset.htab);});if(HOF_TAB==='gov')try{govTeamBind(d,f);}catch(e){console.warn(e);}try{relBind(d,f);}catch(e){console.warn(e);}
  d.querySelectorAll('[data-kir]').forEach(b=>b.onclick=()=>{kirAct(b.dataset.kir,b.dataset.x);renderTop();openHof('kir');});
  d.querySelectorAll('[data-goprov2]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.goprov2;closeModal();UI.sel=pi;UI.army=null;UI.mode='prov';focusProv(pi,10);$('#sheet').classList.remove('collapsed');refresh();});
  d.querySelectorAll('[data-appoint]').forEach(b=>b.onclick=()=>{if(appoint(f,b.dataset.appoint,+b.dataset.i)){AUDIO.sfx('build');toast(`${F.hof[b.dataset.appoint].n} ist neuer ${offName(b.dataset.appoint,S.player)}`);renderTop();}openHof();});
  d.querySelectorAll('[data-edu]').forEach(b=>b.onclick=()=>{dynOf(f).edu=b.dataset.edu;AUDIO.sfx('click');openHof('fam');});
  d.querySelectorAll('[data-heir]').forEach(b=>b.onclick=()=>{dynOf(f).heir=+b.dataset.heir;AUDIO.sfx('click');toast(`${dynHeir(f).n} ist nun Erbe`);openHof('fam');});
  d.querySelectorAll('[data-adopt]').forEach(b=>b.onclick=()=>{const c=adoptCands(f)[+b.dataset.adopt];if(c&&adopt(f,c)){AUDIO.sfx('build');renderTop();}openHof('fam');});
  d.querySelectorAll('[data-marry]').forEach(b=>b.onclick=()=>{const g=b.dataset.marry||null;if(marry(f,g)){AUDIO.sfx('build');renderTop();toast('Hochzeit am Hof');}openHof('fam');});
  d.querySelectorAll('[data-fire]').forEach(b=>b.onclick=()=>{delete F.hof[b.dataset.fire];AUDIO.sfx('click');openHof();});
  d.querySelectorAll('[data-gotoarmy]').forEach(b=>b.onclick=()=>{const a=getArmy(+b.dataset.gotoarmy);if(!a)return;closeModal();UI.army=a.id;UI.sel=null;UI.mode='army';focusProv(a.p,10);$('#sheet').classList.remove('collapsed');refresh();});
}

