// ===== Ernte- und Wetterjahre =====
// Jedes Frühjahr würfelt jede Region ihr Erntejahr. Ein Klimajahr verschiebt die Wahrscheinlichkeiten für alle.
const HARV=[{n:'Missernte',m:0.6,c:'badc'},{n:'Schlechte Ernte',m:0.8,c:'badc'},{n:'Normale Ernte',m:1,c:''},{n:'Gute Ernte',m:1.2,c:'okc'}];
function harvRoll(){S.harv=S.harv||{};const clim=Math.random();S.clim=clim<0.15?-1:clim>0.85?1:0;
  for(const r in REG){let x=Math.random()+0.12*S.clim;S.harv[r]=x<0.07?0:x<0.25?1:x<0.8?2:3;}
  const me=S.player;if(!me||!S.fac[me])return;const regs=[...new Set(provsOf(me).map(pi=>PROV_DEF[pi].reg))],bad=regs.filter(r=>S.harv[r]<=1),good=regs.filter(r=>S.harv[r]===3);
  const nm=L=>L.map(r=>`${REG[r].name} (${HARV[S.harv[r]].n})`).join(', ');
  if(bad.length||good.length)addLog(`Erntejahr${S.clim<0?' (kaltes, nasses Jahr)':S.clim>0?' (mildes Jahr)':''}: ${good.length?'gut in '+good.map(r=>REG[r].name).join(', ')+'. ':''}${bad.length?'Schlecht in '+nm(bad)+'. Kornspeicher mildern die Folgen.':''}`,true,bad.length?'bad':'good');}
function harvOf(pi){return S&&S.harv&&S.harv[PROV_DEF[pi].reg]!=null?S.harv[PROV_DEF[pi].reg]:2;}
function harvMul(pi){const H=HARV[harvOf(pi)];if(H.m>=1)return H.m;const k=S.prov[pi].b.kornspeicher||0;return 1-(1-H.m)*(1-0.3*k);}
// ===== Messen und Jahrmärkte =====
// Messe: in Provinzen mit Markt II, 3 Runden Steuern +30 % hier und +10 % in eigenen Nachbarorten, Ordnung +1. Jahrmarkt: jeden Herbst automatisch, Steuern +10 %, Ordnung +1 in versorgten Provinzen mit Markt.
function messeCost(pi){return Math.round((40+PROV_DEF[pi].tax*4)*EPOCH_INC[ep()]);}
function messeOn(P){return P.messe!=null&&P.messe>=S.turn;}
function messeNear(pi){const o=S.prov[pi].owner;return[...ADJ[pi]].some(q=>S.prov[q].owner===o&&messeOn(S.prov[q]));}
function canMesse(f,pi){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if((P.b.market||0)<2)return{ok:false,why:'Braucht Markt II'};if(messeOn(P))return{ok:false,why:'Läuft bereits'};if(P.messeCd>S.turn)return{ok:false,why:`Wieder in ${P.messeCd-S.turn} Runden`};if(S.fac[f].gold<messeCost(pi))return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:messeCost(pi)};}
function holdMesse(f,pi){const c=canMesse(f,pi);if(!c.ok)return false;const P=S.prov[pi];S.fac[f].gold-=c.cost;P.messe=S.turn+2;P.messeCd=S.turn+10;if(f===S.player)addLog(`Messe in ${PROV_DEF[pi].city}: Händler aus allen Richtungen. Steuern +30 % hier und +10 % in den Nachbarorten für 3 Runden.`,true,'good');return true;}

function fairRound(){if(season()!==2)return;let n=0;for(let pi=0;pi<S.prov.length;pi++){const P=S.prov[pi];if(P.owner==='frei'||!(P.b.market>0))continue;if(P.sup&&P.sup.s<0.75)continue;P.jm=S.turn;if(P.owner===S.player)n++;}
  if(n)addLog(`Herbst: Jahrmärkte in ${n} ${n===1?'Stadt':'Städten'}. Steuern +10 % und Ordnung +1 in dieser Runde.`,true,'good');
  for(const f of PLAYABLE){if(f===S.player||!alive(f)||f==='horde')continue;const F=S.fac[f];if(F.gold<700||Math.random()>0.3)continue;const c=provsOf(f).filter(pi=>canMesse(f,pi).ok).sort((a,b)=>PROV_DEF[b].tax-PROV_DEF[a].tax);if(c.length)holdMesse(f,c[0]);}}
const FEST_N=['Brot und Spiele','Almosen verteilen','Stadtfest','Volksfest','Volksfest'];
function festCost(pi){return Math.round((18+PROV_DEF[pi].tax*3)*EPOCH_INC[ep()]);}
function festOn(P){return P.fest!=null&&P.fest>=S.turn;}
function holdFest(pi){const P=S.prov[pi],F=S.fac[P.owner],c=festCost(pi);if(festOn(P)||F.gold<c)return false;F.gold-=c;P.fest=S.turn+3;P.festCd=S.turn+8;
  if(P.owner===S.player)addLog(`${FEST_N[ep()]} in ${PROV_DEF[pi].name}: Ordnung +3 für 4 Runden.`,true,'good');return true;}
// Eine Verwaltungsgrenze (adminCap) für Ordnung und Steuern
function verwN(f){let n=provsOf(f).length;try{if(typeof bgVon==='function'&&ep()===0)n-=bgVon(f).length;}catch(e){}if(eroAn())n-=Math.floor((n-eroZaehlt(f))/2);return n;}// Bundesgenossen verwalten sich selbst
function adminLoss(f){return clamp((verwN(f)-adminCap(f))*0.02,0,0.45);}
// Ordnung gebündelt: 5 Gruppen plus „Kleineres“ (Rechnung unverändert)
function ordGroupOf(pi,l){const P=S.prov[pi];let fl=[];try{fl=faithParts(pi).map(x=>x[0]);}catch(e){}
  if(fl.includes(l)||(P.b.temple&&l.startsWith(bNameP(P,'temple')))||/Kirche|Bann|Klerus|Heilige|Kloster|Glaube|Mission|Patriarch|Kalif|Abuna|Gunst/.test(l))return'Glaube und Kultur';
  if(/Krieg|Truppen|Garnison|Heere|Unruhe|Überdehnung|Eroberung|Aufstand|Belager/.test(l))return'Krieg und Sicherheit';
  if(/Hunger|versorgt|unzufrieden|Messe|Jahrmarkt|Theater|Missernte|Abgeschnitten|Fest|Pfalz|Wirtshaus|Schenke|Steuersatz|Ansprüche|Zunft/.test(l)||/Festplatz|Arena|Spiele/.test(l))return'Wohlstand und Versorgung';
  if(/Grundwert|Entfernung|Verwaltung|Statthalter|Hofamt|Herrscher|Gesetz|Lehns|Satrap|Provinz|titel|Residenz|Umbau|Gewöhnung/.test(l))return'Verwaltung';
  return'Besonderes';}
function ordGroupsHtml(pi,parts){const G={},small=[],ORDR=['Verwaltung','Wohlstand und Versorgung','Glaube und Kultur','Krieg und Sicherheit','Besonderes'];
  for(const[l,v]of parts){if(!v)continue;if(Math.abs(v)<0.5){small.push([l,v]);continue;}const g=ordGroupOf(pi,l);(G[g]=G[g]||[]).push([l,v]);}
  const li=([l,v])=>`<li><span>${esc(l)}</span><b class="${v>=0?'okc':'badc'}">${fmtNum(v)}</b></li>`,sum=L=>Math.round(L.reduce((s,x)=>s+x[1],0)*10)/10;
  const box=(n,L)=>{const v=sum(L);L.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));return`<details class="ordg"><summary><span>${n}</span><b class="${v>=0?'okc':'badc'}">${v>0?'+':''}${fmtNum(v)}</b></summary><ul class="brkl">${L.map(li).join('')}</ul></details>`;};
  let h='<div class="ordgs">';for(const n of ORDR)if(G[n])h+=box(n,G[n]);if(small.length)h+=box('Kleineres ('+small.length+')',small);return h+'</div>';}
function provOrder(pi){return Math.round(orderParts(pi).reduce((s,p)=>s+p[1],0)*10)/10;}
function provIncome(pi){const P=S.prov[pi];let v=provIncome0(pi)*nilMul(pi);if(P.owner!=='frei'){v*=fluMul(pi);if(integOf(pi)!=null)v*=0.5;if(P.bes&&eroBes(pi))v*=ERO_STEUER;else if(S.ero&&eroMarktlos(pi))v*=ERO_MARKT;if(townOf(pi))v*=1.1;if(P.kb!=null&&P.kb>=S.turn)v*=1.1;if(P.b.garten>0)v*=1+0.04*P.b.garten;if(P.b.boerse>0&&addonOn('wi'))v*=1+0.1*P.b.boerse;if(P.b.stelen>0)v*=1+0.03*P.b.stelen;if(P.b.felskirche>=3)v+=4*EPOCH_INC[ep()];if(P.b.karawanserei>0)v+=3*P.b.karawanserei*EPOCH_INC[ep()];}try{v*=weltIncMul(pi);}catch(e){}try{v=amkInc(pi,v);}catch(e){}try{v*=govTaxMul(pi);}catch(e){}try{if(P.owner!=='frei')v*=wwTaxMul(P.owner);}catch(e){}return fiefOn(pi)?v*(satrapOf(P.owner)?0.65:0.6):v;}
// Steuer-Aufschlüsselung für die Anzeige (gleiche Faktoren wie provIncome0/provIncome)
function taxParts(pi){const d=PROV_DEF[pi],P=S.prov[pi],f=P.owner;if(f==='frei')return[];const L=[],I=EPOCH_INC[ep()],pc=v=>(v>=1?'+':'−')+Math.round(Math.abs(v-1)*100)+' %',mul=(l,v)=>{if(v!=null&&Math.abs(v-1)>=0.005)L.push([l,pc(v)]);},add=(l,v)=>{if(v)L.push([l,fmtNum(v)]);},num=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
  L.push(['Grundsteuer'+(P.b.farm?' mit Gehöften':''),num(1.15*(d.tax+2*P.b.farm))]);
  mul('Markt, Bank und Wirtshaus',1+0.12*bLv(P,'market')+0.1*(P.b.bank||0)+[0,0,0.03,0.06][P.b.wirtshaus||0]);mul('Bevölkerung',0.5+0.5*P.pop);mul('Steuersatz',TAX[S.fac[f].taxRate||'normal'].mult);
  {const raw=techBonus(f,'tax')+(hasTech(f,'coinage')?0.1:0),eff=taxBonusEff(f);if(Math.abs(raw)>=0.005)L.push(['Steuerboni (Forschung, Reformen, Ämter, Ereignisse)',raw>0?`+${Math.round(raw*100)} %, wirksam +${Math.round(eff*100)} % (Deckel ${Math.round(TAX_CAP[ep()]*100)} %)`:`${Math.round(raw*100)} %`]);}
  mul('Epoche',I);{const x=templeRelFx(pi);if(x&&x.tax)mul('Glaube des Tempels',1+x.tax);}if(tolOf(f)===2)mul('Toleranz',1.05);if(mandOn(f)&&mandOf(f)>75)mul('Mandat des Himmels',1.05);
  {const x=fluLage(pi);if(x&&x.n)mul('Kähne auf '+FLU[x.fi].d,fluMul(pi));}
  if(hasTech(f,'trade')&&P.b.market>0)add('Handelskunde mit Markt',3);
  {const sh=shInit(P);if(sh.c||sh.n){const su=P.sup||{c:1,n:1};mul('Versorgung der Stände',1+0.6*sh.c*clamp(su.c,0,1)+1.6*sh.n*clamp(su.n,0,1)-(sh.c>0.1&&su.c<0.5?0.08:0));}}
  {const k=pKind(pi),s=pSway(pi);if(k==='stadt')mul('Stadt',1.15);if(s==='handel'||s==='hafen')mul(s==='handel'?'Handelsplatz':'Hafen',1.1);if(s==='handel')add('Handelsplatz',4*I);}
  if(messeOn(P))mul('Messe',1.3);else if(messeNear(pi))mul('Messe in der Nähe',1.1);if(P.jm===S.turn)mul('Jahrmarkt',1.1);
  if(regionHeld(f,d.reg))mul('Provinz vereint',1+REG_TAX);mul('Titel',titleTaxMul(f,pi));{const G=govOf(f,d.reg);if(G&&G.t==='gierig')mul('Gieriger Statthalter',0.9);if(G&&(G.ret||[]).includes('steuer'))mul('Gefolge des Statthalters',1.05);}
  if(P.raid!=null&&S.turn-P.raid<=1&&!(P.dv&&P.dv.a>0))mul('Überfall',0.5);if(dvSev(pi)>0)mul('Verwüstung',dvTaxMul(pi));if(lnOf(pi))mul('Landnahme',lnEco(pi));if(siegeAt(pi))mul('Belagerung',0.5);if(P.b.port>0&&blockaded(pi)&&pSway(pi)!=='hafenf')mul('Blockade',0.6);
  {const o=provOrder(pi);mul('Ordnung',o<0?Math.max(0.25,1+0.12*o):1+ordTaxBonus(o));}{const a=adminLoss(f);if(a>0)mul(`Über der Verwaltungsgrenze (${adminCap(f)} Orte)`,1-a);}
  {let t=provIncome0(pi);const k=1.15*(d.tax+2*(P.b.farm||0))*SATT_K;if(t>k+1){const voll=k+(t-k)/SATT_F;mul('Gesättigte Märkte',t/voll);}}
  try{mul('Nil',nilMul(pi));}catch(e){}if(integOf(pi)!=null)mul('Noch nicht eingegliedert',0.5);if(townOf(pi))mul('Burg oder Stadtrecht',1.1);if(P.kb!=null&&P.kb>=S.turn)mul('Gnadenerweis',1.1);
  if(P.b.garten>0)mul('Persischer Garten',1+0.04*P.b.garten);if(P.b.boerse>0&&addonOn('wi'))mul('Börse',1+0.1*P.b.boerse);if(P.b.stelen>0)mul('Stelenfeld',1+0.03*P.b.stelen);if(P.b.felskirche>=3)add('Felsenkirche',4*I);if(P.b.karawanserei>0)add('Karawanserei',3*P.b.karawanserei*I);
  try{mul('Weltgeschehen',weltIncMul(pi));}catch(e){}try{mul('Kriegsmüdigkeit',wwTaxMul(f));}catch(e){}if(fiefOn(pi))mul(satrapOf(f)?'Satrapie':'Lehen',satrapOf(f)?0.65:0.6);
  L.push(['Ergebnis',num(provIncome(pi))+' Gold je Runde']);return L;}
// Sättigung (22.12.): Boni stapelten sich bis zum Zwanzigfachen der Grundsteuer, das Spätspiel schwamm in Gold. Über dem 3,6-Fachen von Steuerkraft und Höfen zählt jeder weitere Bonus nur noch zu einem Drittel.
const SATT_K=3.6,SATT_F=0.3;
function satt(pi,t){const P=S.prov[pi],b=1.15*(PROV_DEF[pi].tax+2*(P.b.farm||0)),k=b*SATT_K;return t>k?k+(t-k)*SATT_F:t;}
function provIncome0(pi){
  const d=PROV_DEF[pi],P=S.prov[pi],f=P.owner;if(f==='frei')return 0;
  const E=S.fac[f].eco;
  let t=1.15*(d.tax+2*P.b.farm)*(1+0.12*bLv(P,'market')+0.1*(P.b.bank||0)+[0,0,0.03,0.06][P.b.wirtshaus||0])*(0.5+0.5*P.pop)*TAX[S.fac[f].taxRate||'normal'].mult;
  t*=(1+taxBonusEff(f))*EPOCH_INC[ep()];{const x=templeRelFx(pi);if(x&&x.tax)t*=1+x.tax;}if(tolOf(f)===2)t*=1.05;if(mandOn(f)&&mandOf(f)>75)t*=1.05;
  if(hasTech(f,'trade')&&P.b.market>0)t+=3;
  {const h=shInit(P);if(h.c||h.n){const su=P.sup||{c:1,n:1};t*=1+0.6*h.c*clamp(su.c,0,1)+1.6*h.n*clamp(su.n,0,1)-(h.c>0.1&&su.c<0.5?0.08:0);}}
  {const k=pKind(pi),s=pSway(pi);if(k==='stadt')t*=1.15;if(s==='handel'||s==='hafen')t*=1.1;if(s==='handel')t+=4*EPOCH_INC[ep()];}
  if(messeOn(P))t*=1.3;else if(messeNear(pi))t*=1.1;if(P.jm===S.turn)t*=1.1;
  if(regionHeld(f,d.reg))t*=1+REG_TAX;
  t*=titleTaxMul(f,pi);{const G=govOf(f,d.reg);if(G&&G.t==='gierig')t*=0.9;if(G&&(G.ret||[]).includes('steuer'))t*=1.05;}
  if(P.raid!=null&&S.turn-P.raid<=1&&!(P.dv&&P.dv.a>0))t*=0.5;if(dvSev(pi)>0)t*=dvTaxMul(pi);if(siegeAt(pi))t*=0.5;if(P.b.port>0&&blockaded(pi)&&pSway(pi)!=='hafenf')t*=0.6;
  const o=provOrder(pi);if(o<0)t*=Math.max(0.25,1+0.12*o);else t*=1+ordTaxBonus(o);
  t*=lnEco(pi);t*=1-adminLoss(f);
  return Math.round(satt(pi,t));
}
function researchRate(f){const own=provsOf(f),E=S.fac[f].eco;let r=5+own.filter(pi=>pSway(pi)==='gelehrt').length*3+own.length*0.6+own.reduce((s,pi)=>s+bLv(S.prov[pi],'temple')*0.5+(S.prov[pi].b.kloster||0),0)+own.reduce((s,pi)=>s+[0,1,3,6][S.prov[pi].b.library||0]*(bOld(S.prov[pi],'library')?0.7:1),0)*(0.5+0.5*(E&&E.schrR!=null?E.schrR:1));r+=own.reduce((s,pi)=>s+(S.prov[pi].b.felskirche||0)+[0,1,2,4][S.prov[pi].b.lehmmoschee||0],0);r+=own.reduce((s,pi)=>{const x=templeRelFx(pi);return s+(x&&x.rp||0);},0);{const w=Math.max(0,...own.map(pi=>S.prov[pi].b.weisheit||0));if(w){r+=[0,2,4,7][w];r*=1+[0,0,0.04,0.08][w];}}r+=own.reduce((s,pi)=>{const h=shInit(S.prov[pi]);return s+0.4*h.c+2.5*h.n;},0);if(hasTech(f,'writing'))r*=1.2;r*=1+techBonus(f,'rp');return Math.round(r*10)/10;}
function setResearch(f,id){const F=S.fac[f];if(F.res){F.saved[F.res.id]=F.res.prog;}F.res={id,prog:F.saved[id]||0};delete F.saved[id];}
function migrate(s){
  try{for(const f in s.fac||{}){const F=s.fac[f];if(F){delete F.agents;delete F.geh;delete F.net;}}delete s.nextAg;}catch(e){}   // Agentenfiguren gibt es seit dem 27.12. nicht mehr
  if(!s.mods)s.mods=[];if(!s.events)s.events={};if(!s.culture)s.culture={};if(!s.wonders)s.wonders={};if(!s.wbuild)s.wbuild={};if(s.diff==null)s.diff=1;if(!s.evLast)s.evLast={};
  if(s.epoch==null){s.epoch=0;s.epochTurn=1;}
  // Alte Stände (vor Epochendauer 30–45): eine schon lange laufende Epoche nicht sofort beenden, mindestens 8 Runden Frist
  if(s.epV==null){s.epV=2;if(s.turn!=null&&s.epochTurn!=null&&s.turn>=s.epochTurn+EPOCH_MAX-6)s.epGrace=s.turn+8;}
  if(!s.wonE)s.wonE={};
  try{if(!s.addons||s.addons.ar!==false)(s.prov||[]).forEach((P,i)=>{if(!P||!P.b)return;const d=PROV_DEF[i];if(!(aridAt(d.lon,d.lat)>0.55))return;const lv=Math.max(P.b.strasse||0,P.b.karawanserei||0);if(P.b.strasse>0){P.b.karawanserei=lv;P.b.strasse=0;}});}catch(e){}
  if(!s.addons)s.addons={ar:true,wi:true};if(s.addons.af==null)s.addons.af=true;if(s.addons.am==null)s.addons.am=true;if(s.addons.as==null)s.addons.as=true;
  try{(s.prov||[]).forEach((P,i)=>{if(P&&HAB_P.has(PROV_DEF[i].id)&&P.cul&&P.cul!=='habescha'){P.cul='habescha';if(['christ','ortho'].includes(P.rel))P.rel='tewahedo';}});}catch(e){}if(s.addons.wi==null)s.addons.wi=true;
  if(!s.known)s.known=PROV_DEF.map(()=>true);
  while(s.known.length<PROV_DEF.length)s.known.push(false);
  {const P0=s.fac[s.player];if(P0&&!P0.met){P0.met={};s.prov.forEach((P,i)=>{if(s.known[i]&&P.owner!=='frei'&&P.owner!==s.player)P0.met[P.owner]=true;});}}
  for(const a of s.armies||[])if(a.mp>0&&a.mp<=2)a.mp=100;
  {const n0=s.prov.length;for(let i=n0;i<PROV_DEF.length;i++){const d=PROV_DEF[i],act=(d.ep||0)<=s.epoch;let own='frei';
    if(act&&n0>0){let bd=9,bj=-1;for(let j=0;j<n0;j++){const q=PROV_DEF[j];if(!s.prov[j]||!s.prov[j].act)continue;const dd=Math.hypot((q.lon-d.lon)*Math.cos(d.lat*0.01745),q.lat-d.lat);if(dd<bd){bd=dd;bj=j;}}if(bj>=0&&bd<3.2)own=s.prov[bj].owner;}
    s.prov.push({owner:own,gar:d.gar,rec:2,act});}}
  for(const f of PLAYABLE)if(!s.fac[f])s.fac[f]={gold:0,alive:false,born:false,count:0};
  for(const f in s.fac){if(!s.fac[f].people&&SLOT_PEOPLE[f])s.fac[f].people=SLOT_PEOPLE[f];if(s.fac[f].born==null)s.fac[f].born=!!s.fac[f].alive;}
  if(!s.dip){s.dip={};for(let i=0;i<PLAYABLE.length;i++)for(let j=i+1;j<PLAYABLE.length;j++)s.dip[dkey(PLAYABLE[i],PLAYABLE[j])]={st:'war',trade:false,rel:0,truce:0,trib:null,warT:10,prop:-99,tried:{}};}
  for(const k in s.dip)if(!s.dip[k].tried)s.dip[k].tried={};
  if(!s.props)s.props=[];initFaith(s,false);if(!s.sieges)s.sieges={};if(!s.fleets)s.fleets=[];if(!s.miss)s.miss=[];if(!s.crisis)s.crisis={};if(!s.hist)s.hist=[];
  s.prov.forEach(P=>{if(!P.b)P.b={farm:0,market:0,barracks:0,temple:0,walls:0};for(const k of BKEYS)if(P.b[k]==null)P.b[k]=0;if(P.pop==null)P.pop=1;if(P.unrest==null)P.unrest=0;if(P.build===undefined)P.build=null;if(P.rebel==null)P.rebel=0;});
  for(const a of s.armies||[])if(!a.gen){const S0=S;S=s;a.gen=newGeneral(a.f);S=S0;}
  for(const a of s.armies||[])for(const u of a.units){if(u.xp==null)u.xp=0;if(u.wpn==null)u.wpn=0;if(u.arm==null)u.arm=0;if(u.tier==null)u.tier=0;if(u.ep==null)u.ep=s.epoch||0;}
  s.prov.forEach(P=>{if(P.b){for(const k of EKEYS)if(P.b[k]==null)P.b[k]=0;for(const k of BKEYS)if(P.b[k]==null)P.b[k]=0;}if(P.spec==null)P.spec=1;if(P.tier==null){P.tier=P.owner!=='frei'&&P.b&&P.b.market>0&&P.pop>=1?1:0;P.tierP=0;}});
  for(const f in s.fac){const F=s.fac[f];if(!F.store)F.store={holz:6,stein:4,waffen:3,getreide:6};if(!F.gains)F.gains=[];if(!F.tech)F.tech={};if(F.res===undefined)F.res=null;if(!F.saved)F.saved={};if(!F.taxRate)F.taxRate='normal';}
  try{amkMigrate(s);}catch(e){console.warn('Amerika',e);}
  return s;
}
function seedBuildings(){S.prov.forEach((P,i)=>{const d=PROV_DEF[i];P.b.farm=1;if(d.cap){P.b.barracks=1;P.b.temple=1;}if(d.owner==='frei'&&d.gar>=15)P.b.walls=1;else if(d.owner==='frei'&&d.tax>=22)P.b.market=1;});}
function frontierOf(f){return provsOf(f).filter(pi=>[...ADJ[pi]].some(n=>S.prov[n].owner!==f));}
const BIN={pulvermuehle:['salpeter','holz'],giesserei:['metall','holz'],werkschmied:['metall','holz'],metsiederei:['honig'],glashuette:['holz','stein'],hochofen:['erz','kohle'],porzellanm:['stein','kohle'],papiermuehle:['holz'],ziegelei:['holz'],mill:['getreide'],weaver:['wolle'],smelter:['erz'],smith:['metall'],brauerei:['getreide'],toepferei:['holz'],tischlerei:['holz'],goldschmied:['edel'],scriptorium:['wolle'],manufaktur:['wolle'],druckerei:['papier']};
// Provinz-Profile ab dem Mittelalter: Statthalter bauen nach Schwerpunkt
const PROFILES={auto:{n:'Wie Provinz',d:'Folgt dem Auftrag des Statthalters der Provinz.',b:{}},
 handel:{n:'Handelsstadt',d:'Markt, Kontor, Lagerhaus, Straßen, später Bank und Börse.',b:{market:2.2,kontor:2,lagerhaus:1.2,strasse:1,karawanserei:1,port:0.8,bank:1.6,boerse:1.6}},
 korn:{n:'Kornkammer',d:'Gutshof, Kornspeicher, Mühle und Lagerhaus.',b:{farm:2.5,kornspeicher:2,mill:1.6,lagerhaus:1}},
 grenz:{n:'Grenzfestung',d:'Mauern, Kaserne, Grenzbefestigung.',b:{walls:2.5,barracks:2,grenzwall:2,strasse:0.6}},
 gelehrt:{n:'Gelehrtenstadt',d:'Bibliothek, Tempel, Kloster, Schreibstube, später Druckerei.',b:{library:2.5,temple:1.2,kloster:1.6,druckerei:2,weisheit:2,papiermuehle:1.2}},
 hafen:{n:'Hafenstadt',d:'Hafen, Lagerhaus, Kontor, Fischerei.',b:{port:2.5,lagerhaus:1.2,kontor:1.2,fishery:1.4}},
 gewerbe:{n:'Gewerbestadt',d:'Betriebe, Zunfthaus, später Manufaktur und Fabrik.',b:{zunfthaus:2,manufaktur:2,fabrik:2}}};
const PROF_KEYS=Object.keys(PROFILES);
function profBonus(pi,key){const P=S.prov[pi],pr=P&&P.prof&&PROFILES[P.prof];if(!pr||ep()<2)return 0;if(pr.b[key])return pr.b[key];if(P.prof==='gewerbe'&&BUILDINGS[key]&&BUILDINGS[key].kind==='b')return 1.2;return 0;}
function profHtml(pi){const P=S.prov[pi];if(P.owner!==S.player||ep()<2)return'';const cur=P.prof||'auto',G=govOf(S.player,PROV_DEF[pi].reg),D=G&&(GOV_DIR[G.dir]||GOV_DIR.grow);
  const reg=G?`Auftrag der Provinz: <b>${esc(D.n)}</b>`:'Kein Statthalter in der Provinz',sum=cur==='auto'?`Schwerpunkt: wie Provinz${G?' ('+esc(D.n)+')':''}`:`Schwerpunkt: ${esc(PROFILES[cur].n)} <small>(weicht von der Provinz ab)</small>`;
  return`<details class="profdet"${cur!=='auto'?' open':''}><summary>${sum}</summary><p class="note">${reg}. Diese Stadt folgt ihm. Nur wenn sie etwas Besonderes werden soll, hier ein eigenes Profil wählen${landAn()?'.':'; der Statthalter baut dann zusätzlich danach.'}</p><div class="seg wrap">${PROF_KEYS.map(k=>`<button data-act="prof" data-p="${k}" class="${cur===k?'on':''}">${k==='auto'?'Wie Provinz':PROFILES[k].n}</button>`).join('')}</div><p class="note">${cur==='auto'?'':esc(PROFILES[cur].d)+' '}${G&&G.auto?'':'Ohne Statthalter mit Bauauftrag ist es nur eine Empfehlung.'}</p></details>`;}
const GUNB={giesserei:1,pulvermuehle:2,salpeterei:2};// Rüstungsbetriebe begrenzen (Messung 20.10.)
function buildScore(f,pi,key,fr){const F=S.fac[f];const sc0=buildScore0(f,pi,key,fr,F)+profBonus(pi,key);let pen=0;if(key==='barracks'&&S.prov[pi].b.barracks===1&&!isHumanP(f)&&rolesNow().includes('art')&&!provsOf(f).some(q=>S.prov[q].b.barracks>=2||(S.prov[q].build&&S.prov[q].build.k==='barracks')))pen-=1.5;// KI: eine Kaserne II für Artillerie
const E=F.eco,st=F.store||{};
  if(BIN[key]&&!(S.prov[pi].b[key]>0))for(const g of BIN[key])if(((E&&E.prod[g])||0)<0.5&&(st[g]||0)<2)pen+=2;
  if(BUILDINGS[key].kind==='b'&&!(S.prov[pi].b[key]>0)){const n=provsOf(f).filter(q=>S.prov[q].b[key]>0).length;if(n>=1+provsOf(f).length/5)pen+=1.5;const g=BUILDINGS[key].g;if(g&&(st[g]||0)>15)pen+=1.5;if(GUNB[key]){const nb=n+provsOf(f).filter(q=>{const P=S.prov[q];return(P.build&&P.build.k===key)||(P.build2&&P.build2.k===key);}).length;if(nb>=GUNB[key]+Math.floor(provsOf(f).length/12))pen+=6;if((st[g]||0)>20)pen+=3;}}
  return sc0-pen;}
function buildScore0(f,pi,key,fr,F){
  let sc=Math.random();
        if(BUILDINGS[key].kind==='b'){const E=F.eco,st=F.store||{},g=BUILDINGS[key].g;sc+=0.3;
          if(E&&E.foodR<1&&(g==='brot'||g==='fisch'))sc+=1.6;if(g==='holz'&&(st.holz||0)<6)sc+=1.2;if(g==='stein'&&(st.stein||0)<5)sc+=1;
          if(g==='waffen'&&(st.metall||0)>3)sc+=1.2;if(gunOn(f)){if(g==='pulver'&&(st.pulver||0)<4)sc+=(st.salpeter||0)>2?1.4:0.7;if(g==='salpeter'&&(st.salpeter||0)<3)sc+=provsOf(f).some(q=>S.prov[q].b.pulvermuehle>0)?1.2:(st.pulver||0)<4?0.9:0;if(g==='geschuetz'&&(st.geschuetz||0)<2&&(st.metall||0)>3)sc+=0.8;}if(g==='metall'&&(st.erz||0)>3)sc+=1.2;if(g==='erz')sc+=0.7;if(g==='pferde')sc+=0.4;
          if(E&&E.needR)for(const N of LVL_ALL){const r=E.needR[N.id];if(r!=null&&r<0.9&&N.g.includes(g))sc+=1.3;}{const own=provsOf(f);if(own.some(q=>S.prov[q].b.market>0)&&['keramik','bier','tuch','wein'].includes(g)&&(st[g]||0)<8)sc+=0.9;if(own.some(q=>S.prov[q].b.market>=2)&&['moebel','schmuck'].includes(g)&&(st[g]||0)<8)sc+=0.8;}if(g==='tuch'&&(st.wolle||0)<2)sc-=1;if(g==='brot'&&(st.getreide||0)<3)sc-=1;}
        if(key==='farm'&&F.eco&&F.eco.foodR<1)sc+=1;if(key==='kornspeicher'){const hv=harvOf(pi);sc+=hv<=1?1.4:(F.eco&&F.eco.foodR<1?0.6:-0.4);}
        if(key==='port'&&F.eco&&F.eco.iso&&F.eco.iso.length)sc+=1.4;if(key==='port')sc+=0.3+(provsOf(f).some(q=>S.prov[q].b.port>0)?0:1.2);if(key==='library'&&F.gold>500)sc+=0.6;
        if(BUILDINGS[key].g==='schreib'&&F.eco&&F.eco.libs&&F.eco.schrR<0.9)sc+=1.4;
        if(key==='farm'||key==='market')sc+=1.2;
        {const g=BUILDINGS[key].g;if(g==='zucker'||g==='gewuerz'||g==='pelz')sc+=1.3;}
        if(key==='lagerhaus'){const n=provsOf(f).length;sc+=n>=8?0.9:-1;}
        if(key==='strasse'){const N=supplyNet(f),k=transLoss(f,N.dist[pi]);sc+=k<0.9?1.1:provsOf(f).length>6?0.2:-0.6;}
        if(key==='kontor'&&rivals(f).some(x=>dip(f,x).trade))sc+=0.6;
        if(key==='temple'&&provOrder(pi)<2)sc+=2;
        if(key==='wirtshaus')sc+=provOrder(pi)<2?1.6:(F.eco&&F.eco.foodR<1?0.5:-0.3);if(key==='festplatz')sc+=lvlOf(pi)<=2&&provOrder(pi)<2?1.2:-1;
        if((key==='barracks'||key==='walls')&&fr.includes(pi))sc+=0.7;
        if(key==='boerse')sc+=0.5;if(key==='stelen'||key==='felskirche'||key==='lehmmoschee')sc+=0.7;if(key==='karawanserei')sc+=aridProv(pi)?0.9:-2;if(key==='weisheit')sc+=0.8;if(key==='garten')sc+=provOrder(pi)<3?1:0.2;
        if(key==='burh')sc+=burhWant(f,pi);
        if(key==='grenzwall')sc+=fr.includes(pi)&&rivals(f).some(x=>x!=='horde'&&atWar(f,x))?0.6:-1.2;
        sc-=S.prov[pi].b[key]*0.4;
  return sc;}
// KI-Wahlknoten: Wirkung nach Lage bewerten (Krieg → Kampfwerte, wenig Gold → Steuern/Sold, unruhige Provinzen → Ordnung)
function wahlScore(f,t){const x=t.fx||{},F=S.fac[f],war=rivals(f).some(r=>r!=='horde'&&atWar(f,r)),poor=F.gold<300,own=provsOf(f);let ord=5;try{ord=own.length?own.reduce((s,pi)=>s+provOrder(pi),0)/own.length:5;}catch(e){}
  let tp=0;try{tp=nTP(f);}catch(e){}
  return((x.atk||0)+(x.def||0))*100*(war?1.6:1)+(x.gar||0)*35*(war?1.5:1)-(x.upk||0)*90*(poor?1.4:1)+(x.tax||0)*100*(poor?1.3:1)+(x.trade||0)*(1+0.5*tp)+(x.order||0)*6*(ord<2?2:1)+(x.rp||0)*70+(x.grow||0)*1500+Math.random()*1.5;}
// Computer baut Betriebe (25.12.): In der Antike waren 13 von 326 Betriebsplätzen belegt, Handwerkswaren fehlten in fast allen Reichen. Alle drei Runden ein Betrieb gegen den größten Mangel; fehlt dafür der Rohstoff, zuerst dieser
const BETR_IN={weaver:['wolle'],toepferei:['holz'],brauerei:['getreide'],smelter:['erz','holz'],smith:['metall','holz'],werkschmied:['metall','holz'],tischlerei:['holz'],goldschmied:['edel'],mill:['getreide'],scriptorium:['wolle'],glashuette:['holz','stein'],ziegelei:['holz'],papiermuehle:['holz'],metsiederei:['honig'],hochofen:['erz','kohle'],porzellanm:['stein','kohle'],pulvermuehle:['salpeter','holz'],giesserei:['metall','holz']};
function aiBetrieb(f){const F=S.fac[f],E=F.eco;if(!E||isHumanP(f)||F.betrT>S.turn)return;const own=provsOf(f);if(own.length<2)return;
  const st=F.store||{},net=g=>(E.prod[g]||0)-(E.use[g]||0),W=[];for(const N of LVL_ALL){const r=E.needR?E.needR[N.id]:null;if(r!=null&&r<.85)for(const g of N.g)W.push([g,1-r]);}
  if((st.waffen||0)<3&&net('waffen')<=0)W.push(['waffen',.55]);if((st.pferde||0)<3&&net('pferde')<=0)W.push(['pferde',.4]);if((st.werkzeug||0)<3&&net('werkzeug')<=0)W.push(['werkzeug',.45]);if(ep()>=2&&(st.ziegel||0)<3)W.push(['ziegel',.5]);if(ep()>=3&&(st.pulver||0)<3)W.push(['pulver',.6]);if(ep()>=4&&(st.eisen||0)<3)W.push(['eisen',.5]);
  {const gr=own.filter(pi=>lvlOf(pi)>=3).length;if(gr>=3)for(const g of ['moebel','glas','schreib'])if(needOn(LVL_ALL0.find(N=>N.lvl===4&&N.g.includes(g)))&&net(g)<=0&&(st[g]||0)<2&&!W.some(w=>w[0]===g))W.push([g,.3]);}   // vorsorgen, bevor die erste Stadt zur Großstadt wird (26.12.)
  if(E.iso&&E.iso.length){const iso=new Set(E.iso),K=own.filter(pi=>feat(pi).coast&&!(S.prov[pi].b.port>0)&&!bBusy(pi)),haupt=own.some(pi=>!iso.has(pi)&&S.prov[pi].b.port>0),Z=K.filter(pi=>haupt?iso.has(pi):!iso.has(pi));   // übers Meer getrennte Provinzen: erst ein Hafen im Kernland, dann drüben
    for(const pi of Z){const c=canBuild(f,pi,'port');if(c.ok&&F.gold-c.cost>=20){startBuild(f,pi,'port');F.betrT=S.turn+2;return;}}}
  W.sort((a,b)=>b[1]-a[1]);const krieg=rivals(f).some(x=>x!=='horde'&&atWar(f,x)),rest=krieg?45:20;
  const kette=(g,t)=>{if(t>3)return null;for(const k of EKEYS){if(BUILDINGS[k].g!==g||(BUILDINGS[k].ep||0)>ep())continue;for(const x of BETR_IN[k]||[])if(net(x)<.4&&(st[x]||0)<4){const v=kette(x,t+1);if(v)return v;}
      let b=null,bs=-1;for(const pi of own){if(bBusy(pi))continue;const c=canBuild(f,pi,k);if(!c.ok||F.gold-c.cost<rest)continue;const v=1+(S.prov[pi].b[k]>0?.4:0)+lvlOf(pi)*.1+(frontierOf(f).includes(pi)?-.5:0)+Math.random()*.3;if(v>bs){bs=v;b=pi;}}if(b!=null)return[b,k];}return null;};
  for(const[g]of W.slice(0,5)){const v=kette(g,0);if(v){startBuild(f,v[0],v[1]);F.betrT=S.turn+(own.length>=12?2:3);return;}}F.betrT=S.turn+1;}
function aiEconomy(f){
  try{aiBetrieb(f);}catch(e){console.warn('KI-Betriebe',e);}
  const F=S.fac[f];aiUnits(f);aiColonize(f);aiHof(f);try{aiEmbargo(f);aiPriv(f);}catch(e){console.warn('KI-Handel',e);}
  if(F.gold>350&&Math.random()<0.25){const regs=[...new Set(provsOf(f).map(pi=>PROV_DEF[pi].reg))].filter(r=>!govOf(f,r)&&REG[r].provs.filter(pi=>S.prov[pi].owner===f).length>=2);if(regs.length){const r=regs[0],L=govCands(f,r);if(appointGov(f,r,0)){const G=govOf(f,r);G.dir=frontierOf(f).some(pi=>PROV_DEF[pi].reg===r)?'mil':'grow';}}}
  if(!S.wbuild[f]&&Math.random()<0.15){const W=WONDERS.find(W=>W.ep<=ep()&&W.ep>=ep()-1&&wonderDarf(f,W)&&!S.wonders[W.id]&&!Object.values(S.wbuild).some(b=>b&&b.id===W.id)),c=capitalOf(f);if(W&&c!=null&&F.gold>wonderCost(W)*1.8)startWonder(f,c,W.id);}
  if(F.res&&TECH_BY[F.res.id]&&TECH_BY[F.res.id].rep&&TECHS.some(t=>techAvail(f,t)))F.res=null;   // v438: aus der Wiederholungsforschung zurück, sobald es Neues gibt (sonst blieben KI-Reiche nach dem Epochenwechsel stehen)
  if(!F.res){const av=TECHS.filter(t=>techAvail(f,t));if(av.length){let pick=av[Math.floor(Math.random()*av.length)];try{const w=av.map(t=>{const m=techMult(f,t);return Math.pow(1/m,1.5)*(t.wende?(S.turn>=S.epochTurn+EPOCH_MIN-8?14:6):1);}),sw=w.reduce((a,b)=>a+b,0);let r=Math.random()*sw;for(let i=0;i<av.length;i++){r-=w[i];if(r<=0){pick=av[i];break;}}}catch(e){}
    try{if(pick.wahl){const o=TECH_BY[pick.ex];if(o&&techAvail(f,o)&&wahlScore(f,o)>wahlScore(f,pick))pick=o;}}catch(e){}setResearch(f,pick.id);}else setResearch(f,REP[Math.floor(Math.random()*3)].id);}
  if(F.gold<200)return;
  const fr=frontierOf(f);
  const rl=kiRuecklage(f);   // Großmacht im Krieg: erst Truppen (050b)
  for(let k=0;k<(F.gold>600?4:2)&&F.gold-rl>180;k++){
    let best=null,bs=-1;
    for(const pi of provsOf(f)){
      if(bBusy(pi)||(S.prov[pi].build&&F.gold<400*EPOCH_COST[ep()]))continue;
      for(const key of [...BKEYS,...EKEYS]){
        const c=canBuild(f,pi,key);if(!c.ok||F.gold-c.cost<120+rl)continue;
        let sc=buildScore(f,pi,key,fr);
        if(sc>bs){bs=sc;best=[pi,key];}
      }
    }
    if(!best)break;startBuild(f,best[0],best[1]);
  }
}

