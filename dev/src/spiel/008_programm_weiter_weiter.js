const TDESC_WELT={"manipel":"Das Heer kämpft in beweglichen Abteilungen statt in einer starren Front.","latifundien":"Große Güter erzeugen Überschüsse für den Markt.","veteranen":"Ausgediente Krieger erhalten Land in den Provinzen.","foederaten":"Verbündete Völker kämpfen gegen Land und Geschenke.","klosterregel":"Gelehrte und Fromme leben nach fester Regel und schreiben auf, was sie wissen.","reichskirche":"Priester und Gelehrte werden zu Stützen des Throns.","turnier":"Im Wettkampf üben die Krieger, was sie im Krieg brauchen.","soeldner":"Kämpfer dienen für festen Sold statt aus Pflicht.","oranisch":"Jeder Griff wird geübt, bis sich das Heer wie ein Mann bewegt.","hofkultur":"Der Adel lebt in der Nähe des Herrschers statt auf seinen Gütern.","sozietaet":"Gelehrte sammeln, vergleichen und prüfen, was sie wissen.","wende1":"Nach Jahrhunderten der Umbrüche entstehen wieder große Reiche mit Beamten und Gesetzen.","wende2":"Neue Herrscher, neue Waffen und neue Wege über das Meer verändern die Welt."};
const TNAME_NWPRE={pulver:'Massenaufgebot',feldartillerie:'Schleuderer und Speerschleudern'};
function tName(f,t){if(!t)return'';try{if(!S||!S.fac[f])return t.name;const r=techRegion(f);if(TREG_NW.has(r)&&TNAME_NWPRE[t.id]&&!nwContact(f))return TNAME_NWPRE[t.id];const m=TNAME_REG[r];return(m&&m[t.id])||t.name;}catch(e){return t.name;}}
// Startwelten: eigenes Wissen früherer Epochen nachtragen (vorhandene Techniken bleiben unangetastet)
function grantCulTechs(){TRC.t=-1;const e=ep();for(const f of PLAYABLE){const F=S.fac[f];if(!F||!alive(f)||!F.tech)continue;for(const t of CUL_TECHS)if((t.ep||0)<e&&!F.tech[t.id]&&techCulOk(f,t))F.tech[t.id]=true;}TRC.t=-1;}
const pctS=v=>(v>0?'+':'−')+Math.round(Math.abs(v)*100)+' %';
const TECH_BY={};TECHS.forEach(t=>TECH_BY[t.id]=t);
const TECHS_FX=TECHS.filter(t=>t.fx&&Object.keys(t.fx).length);
const TAX={low:{name:'Niedrig',mult:0.8,ord:2,grow:0.004},normal:{name:'Normal',mult:1,ord:0,grow:0},high:{name:'Hoch',mult:1.25,ord:-3,grow:-0.006}};
const hasTech=(f,id)=>!!(S&&S.fac[f]&&S.fac[f].tech&&S.fac[f].tech[id]);
// Ältere Technologien vergeben (neue Reiche); bei Doktrin-Paaren nur eine Seite
function grantOldTechs(F,e){TRC.t=-1;const fid=S&&S.fac?Object.keys(S.fac).find(k=>S.fac[k]===F):null;for(const t of TECHS){if(t.ep>=e||F.tech[t.id])continue;if((t.reg||NW_BLOCK.has(t.id))&&fid){let ok=true;try{ok=techCulOk(fid,t);}catch(er){ok=!t.reg;}if(!ok)continue;}else if(t.reg)continue;if(t.ex){if(F.tech[t.ex])continue;F.tech[Math.random()<0.5?t.id:t.ex]=true;continue;}F.tech[t.id]=true;}TRC.t=-1;}
// Voraussetzungen: req (eine oder Liste, alle nötig), reqAny (eine von mehreren, Wahlknoten), need (Zeitalterwende: Anzahl Techniken der Epoche, je Bereich mindestens per)
function wendeNeed(f,t){const L=TECHS.filter(x=>x.ep===t.ep&&!x.xc&&!x.reg&&hasTech(f,x.id)),per=[0,1,2].map(b=>L.filter(x=>x.br===b).length),n=EPOCH_TECHS,p=(t.need&&t.need.per)||0;return{have:L.length,n,per,p,ok:L.length>=n&&per.every(c=>c>=p)};}
function techReqOk(f,t){const r=t.req;if(r&&!(Array.isArray(r)?r.every(x=>hasTech(f,x)):hasTech(f,r)))return false;if(t.reqAny&&!t.reqAny.some(x=>hasTech(f,x)))return false;if(t.need&&!wendeNeed(f,t).ok)return false;return true;}
// Doktrinen schließen sich dauerhaft aus, Wahlknoten nur in ihrer eigenen Epoche
function techExcl(f,t){return!!(t.ex&&hasTech(f,t.ex)&&(!t.wahl||ep()===(t.ep||0)));}
function techAvail(f,t){return!hasTech(f,t.id)&&(t.ep||0)<=ep()&&techReqOk(f,t)&&!techExcl(f,t)&&techCulOk(f,t);}
const hasWende=(f,e)=>hasTech(f,'wende'+e);
// ===== Burg oder Stadt =====
// Ab Stufe 3 wählt jede Siedlung einen Weg. Die Hauptstadt ist immer Stadt (ohne Mauernachteil). Ab Stufe 4 ein Sonderweg.
const KIND={stadt:{n:'Stadt',n3:'Residenzstadt',ico:'🏛',d:'Steuern +15 %, wächst bis zur Metropole, Mauern wirken eine Stufe schwächer.'},
  burg:{n:'Burg',n3:'Sternfestung',ico:'🏰',d:'Garnison +50 %, Belagerung dauert 2 Runden länger, ein Bauplatz mehr, Kaserne und Mauern 30 % günstiger. Feindliche Heere müssen in Nachbarorten anhalten. Wächst höchstens zur Großstadt.'}};
const SWAY={handel:{k:'stadt',n:'Handelsstadt',d:'Steuern +10 %, zusätzlich 4 Gold Handel je Runde'},
  gelehrt:{k:'stadt',n:'Gelehrtenstadt',d:'Forschung +3, Schreibstoff +1 je Runde'},
  hafen:{k:'stadt',n:'Hafenstadt',d:'Steuern +10 %, Flotten reparieren hier doppelt so schnell',need:pi=>S.prov[pi].b.port>0,why:'Braucht einen Hafen'},
  mark:{k:'burg',n:'Grenzmark',d:'Einheiten 20 % günstiger, eine Aushebung mehr je Runde, Sicht auf alle Nachbarorte'},
  hafenf:{k:'burg',n:'Hafenfestung',d:'Blockaden senken die Steuern nicht, Garnison +25 %',need:pi=>S.prov[pi].b.port>0,why:'Braucht einen Hafen'},
  kloster:{k:'burg',n:'Klosterburg',d:'Ordnung +1,5, Schreibstoff +1 je Runde'}};
function isCapProv(pi){const P=S.prov[pi];return P.owner!=='frei'&&capitalOf(P.owner)===pi;}
function pKind(pi){if(!S)return null;const P=S.prov[pi];if(!P||P.owner==='frei')return null;if(isCapProv(pi))return'stadt';return P.kind||null;}
function pSway(pi){const k=pKind(pi),s=S.prov[pi].sw;return s&&SWAY[s]&&SWAY[s].k===k?s:null;}
function kindName(pi){const k=pKind(pi);if(!k)return'';const s=pSway(pi);return s?SWAY[s].n:(ep()>=3?KIND[k].n3:KIND[k].n);}
function kindCost(){return Math.round(120*EPOCH_COST[ep()]);}
function swayCost(){return Math.round(150*EPOCH_COST[ep()]);}
function canKind(f,pi,k){const P=S.prov[pi];if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(isCapProv(pi))return{ok:false,why:'Die Hauptstadt bleibt Stadt'};if(lvlOf(pi)<3)return{ok:false,why:'Ab Stufe Stadt'};
  if(P.kchg)return{ok:false,why:'Umbau läuft'};if(P.kind===k)return{ok:false,why:'Schon gewählt'};if(k==='burg'&&lvlOf(pi)>=5)return{ok:false,why:'Eine Metropole kann keine Burg werden'};
  const c=P.kind?kindCost():0;if(S.fac[f].gold<c)return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:c};}
function setKind(f,pi,k){const c=canKind(f,pi,k);if(!c.ok)return false;const P=S.prov[pi];
  if(!P.kind){P.kind=k;P.sw=null;if(f===S.player)addLog(`${PROV_DEF[pi].city}: wird ${KIND[k].n}.`,true,'good');return true;}
  S.fac[f].gold-=c.cost;P.kchg={to:k,t:4};if(f===S.player)addLog(`${PROV_DEF[pi].city}: Umbau zur ${KIND[k].n} beginnt (4 Runden).`,true,'info');return true;}
function canSway(f,pi,s){const P=S.prov[pi],W=SWAY[s];if(!W)return{ok:false};if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};if(pKind(pi)!==W.k)return{ok:false,why:`Nur für ${KIND[W.k].n}`};
  if(lvlOf(pi)<4)return{ok:false,why:'Ab Stufe Großstadt'};if(P.kchg)return{ok:false,why:'Umbau läuft'};if(P.sw===s)return{ok:false,why:'Schon gewählt'};if(W.need&&!W.need(pi))return{ok:false,why:W.why};
  if(S.fac[f].gold<swayCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:swayCost()};}
function setSway(f,pi,s){const c=canSway(f,pi,s);if(!c.ok)return false;S.fac[f].gold-=c.cost;S.prov[pi].sw=s;if(f===S.player)addLog(`${PROV_DEF[pi].city} wird ${SWAY[s].n}.`,true,'good');return true;}
// Umbau abschließen, Gebäude die nicht passen verlieren eine Stufe, Ordnung −2 für 4 Runden
function kindRound(f){for(const pi of provsOf(f)){const P=S.prov[pi];
    if(P.kchg){if(--P.kchg.t>0)continue;const k=P.kchg.to;P.kchg=null;P.kind=k;P.sw=null;P.kOrd=S.turn+4;
      const lose=k==='burg'?['market','bank','theater','library']:['walls','barracks'];for(const b of lose)if(P.b[b]>0)P.b[b]--;
      if(f===S.player)addLog(`${PROV_DEF[pi].city} ist jetzt ${KIND[k].n}. ${k==='burg'?'Markt, Bank, Theater und Bibliothek':'Mauern und Kaserne'} verlieren je eine Stufe.`,true,'info');}
    if(P.sw==='mark'&&f===S.player&&S.known){let n=0;for(const q of ADJ[pi])if(isAct(q)&&!S.known[q]){S.known[q]=true;n++;}if(n)try{applyKnown();}catch(e){}}}
  // Unentschiedene Siedlungen: KI und Statthalter wählen selbst
  const fr=new Set(frontierOf(f));for(const pi of provsOf(f)){const P=S.prov[pi];if(P.kind||P.kchg||lvlOf(pi)<3||isCapProv(pi))continue;
    const G=govOf(f,PROV_DEF[pi].reg);if(f===S.player&&!(G&&G.auto))continue;
    const hot=[...ADJ[pi]].some(q=>{const o=S.prov[q].owner;return o!==f&&o!=='frei'&&(atWar(f,o)||pi%3===0);});const k=f===S.player?(G.dir==='mil'?'burg':'stadt'):(hot&&lvlOf(pi)<5?'burg':'stadt');setKind(f,pi,k);}
  if(f!==S.player||Object.values(govsOf(f)).some(G=>G.auto)){const F=S.fac[f];for(const pi of provsOf(f)){const P=S.prov[pi],k=pKind(pi);if(!k||P.sw||lvlOf(pi)<4||F.gold<swayCost()*3)continue;
      const G=govOf(f,PROV_DEF[pi].reg);if(f===S.player&&!(G&&G.auto))continue;
      const port=P.b.port>0,s=k==='burg'?(fr.has(pi)?'mark':port?'hafenf':'kloster'):(port?'hafen':(P.b.library||0)>=2?'gelehrt':'handel');setSway(f,pi,s);}}}
// Sperrwirkung: Feindliche Heere halten in Nachbarprovinzen einer Burg an
function burgStop(f,j){for(const n of ADJ[j]){if(isSeaLink(j,n))continue;const o=S.prov[n].owner;if(o===f||o==='frei'||!atWar(f,o))continue;if(pKind(n)==='burg'||(S.prov[n].b.grenzwall||0)>=1)return n;}return null;}
function aridProv(pi){const d=PROV_DEF[pi];return aridAt(d.lon,d.lat)>0.55;}
function roadKey(pi){return addonOn('ar')&&aridProv(pi)?'karawanserei':'strasse';}
function burhCul(pi){const P=S.prov[pi];return(P.cul||cultOfProv(pi))==='britisch';}
function burhLv(pi){return Math.min(3,(S.prov[pi].b&&S.prov[pi].b.burh)||0);}
// KI: Burh vor allem gegen Raubvölker im Krieg oder nach Verwüstung
function burhWant(f,pi){let thr=!!(S.prov[pi].dv&&dvLeft(pi)>0);if(!thr)try{thr=Object.keys(S.fac).some(x=>x!==f&&alive(x)&&raidKind(x)&&atWar(f,x));}catch(e){}return thr?1.6:-0.8;}
function bVisP(pi,k){if(k==='burh'&&!(S.prov[pi].b.burh>0))return burhCul(pi)&&ep()<=BUILDINGS.burh.epMax;if(k==='strasse'||k==='karawanserei')return k===roadKey(pi)||(S.prov[pi].b[k]||0)>0;return true;}
function bVis(f,k){const B=BUILDINGS[k];if(B.tru&&!truAn(f))return false;if(B.pk&&!addonOn(B.pk))return false;if(B.cul&&!B.cul.includes(facCul(f)))return false;if(B.rel&&!B.rel.includes(facRel(f)))return false;return true;}
function isBorderProv(pi){const o=S.prov[pi].owner;return[...ADJ[pi]].some(n=>!isSeaLink(pi,n)&&isAct(n)&&S.prov[n].owner!==o&&!isAlly(o,S.prov[n].owner));}
function gwLv(pi){return(S.prov[pi].b&&S.prov[pi].b.grenzwall)||0;}
function slotsOf(pi){if(!S)return 3;return(pKind(pi)==='burg'?1:0)+1+lvlOf(pi)+(PROV_DEF[pi].cap?1:0)+(S.prov[pi].sp||0);}
function demolish(f,pi,k){const P=S.prov[pi];if(P.owner!==f||!(P.b[k]>0)||(P.build&&P.build.k===k))return false;P.b[k]=0;if(P.bep)delete P.bep[k];if(f===S.player)addLog(`${PROV_DEF[pi].name}: ${bName(k)} abgerissen, der Platz ist frei.`,true,'info');return true;}
function slotsUsed(pi){const P=S.prov[pi],nb=B=>B&&!P.b[B.k]&&BUILDINGS[B.k].kind!=='b'&&!BUILDINGS[B.k].free?1:0;return BKEYS.filter(k=>P.b[k]>0&&!BUILDINGS[k].free).length+nb(P.build)+nb(P.build2);}
function garMax(pi){return Math.round((S.ero&&eroMarktlos(pi)?ERO_MARKT:1)*(pKind(pi)==='burg'?1.5:1)*(fiefOn(pi)?1.5:1)*(ordenSeat(pi)?1.3:1)*(pSway(pi)==='hafenf'?1.25:1)*PROV_DEF[pi].gar*(S.prov[pi].owner==='frei'?1.35:1)*(S.prov[pi].owner!=='frei'&&capitalOf(S.prov[pi].owner)===pi?1.5:1)*(1+0.4*bLv(S.prov[pi],'walls')+0.15*burhLv(pi)+techBonus(S.prov[pi].owner,'gar')));}
function recMax(pi){return S.prov[pi].bes&&eroBes(pi)?0:(pSway(pi)==='mark'?1:0)+2+[0,1,2,4][S.prov[pi].b.barracks];}
function noHorse(f,role){if(f==null||!S.fac||!S.fac[f]||facCul(f)!=='indigen'||ep()>3)return false;if(role==='cav'){try{if(amkHorseOn(f))return false;}catch(e){}}if(role!=='art'&&ep()===3&&facPid(f)==='mapuche')return false;return true;}
function canRecruit(f,pi,role,v){if(S.prov[pi].bes&&eroBes(pi))return false;if((role==='cav'||role==='art')&&noHorse(f,role))return false;const V=v&&VARIANTS[v];if(seltenVoll(f,v))return false;if(V&&S.prov[pi].b.barracks<(V.bar||1))return false;if(role==='art')return S.prov[pi].b.barracks>=2;return role!=='cav'||S.prov[pi].b.barracks>0;}
// Rüstung (25.12.): Truppen kosteten in jeder Epoche gleich viel, große Reiche konnten 1792 aus einer Rundeneinnahme 36 Einheiten zahlen. Preis steigt je Epoche und mit der Reichsgröße (ab 12 Provinzen), Sold schwächer. Geschichten bleiben unverändert
const RUEST_P=[1,1.1,1.3,1.75,2],RUEST_S=[1,1,1.15,1.35,1.55];
function ruest(f,sold){if(!S||S.scen||!S.fac[f])return 1;const g=Math.min(.75,.015*Math.max(0,provsOf(f).length-12));return sold?RUEST_S[ep()]*(1+g*.7):RUEST_P[ep()]*(1+g);}
function recruitCost(f,pi,role,v){return Math.round(ruest(f)*(ep()>=3?0.85:1)*(pSway(pi)==='mark'?0.8:1)*unitStat(f,role,v).cost*[1,1,0.9,0.8][S.prov[pi].b.barracks]*(role==='cav'&&hasTech(f,'horses')?0.8:1)*(role==='cav'?amkCavMul(f):1)*(1+milRec(f,role)))+goodsCost(f,recGoods(f,role,v));}
function buildCost(f,key,lvl){return Math.round(BUILDINGS[key].cost[lvl]*(hasTech(f,'architecture')?0.75:1)*(1+techBonus(f,'build'))*EPOCH_COST[ep()])+goodsCost(f,buildGoods(key,lvl));}
const TPL={handel:{n:'Handel',ico:'💰',d:'Markt, Straße, Hafen, Kontor, Lager, Bank',k:['market','strasse','karawanserei','port','kontor','lagerhaus','zunfthaus','bank']},
  festung:{n:'Festung',ico:'🛡',d:'Mauern, Kaserne, Straße, Tempel',k:['walls','barracks','strasse','karawanserei','temple']},
  gelehrt:{n:'Gelehrsamkeit',ico:'📜',d:'Bibliothek, Tempel, Kloster, Druckerei, Theater',k:['library','temple','kloster','druckerei','theater']},
  wachstum:{n:'Wachstum',ico:'🌾',d:'Gutshof, Aquädukt, Hospital, Markt, Theater',k:['farm','aquaedukt','hospital','market','theater']},
  gewerbe:{n:'Gewerbe',ico:'⚒',d:'Betriebe für fehlende Waren, Zunfthaus, Manufaktur, Fabrik',k:['zunfthaus','manufaktur','fabrik'],betr:true}};
// Nächster Bau nach Vorlage: erst alles auf Stufe I, dann II, dann III; nur was hier geht (Gold darf fehlen)
function tplNext(f,pi){const P=S.prov[pi],T=TPL[P.tpl];if(!T)return null;let keys=T.k.slice();
  if(T.betr){const Bl=regionBalance(PROV_DEF[pi].reg),miss=g=>(Bl.dem[g]||0)-(Bl.prod[g]||0);const E=EKEYS.filter(k=>BUILDINGS[k].need(feat(pi))&&!(BUILDINGS[k].ep>ep())).sort((a,b)=>miss(BUILDINGS[b].g)-miss(BUILDINGS[a].g));keys=keys.concat(E);}
  const okc=k=>{const c=canBuild(f,pi,k);return c.ok||/Gold/.test(c.why||'');};
  for(let t=1;t<=3;t++)for(const k of keys)if(BUILDINGS[k]&&(P.b[k]||0)<t&&!(P.q||[]).includes(k)&&okc(k))return k;return null;}

function truAn(f){try{return!!f&&f===S.player&&landAn();}catch(e){return false;}}
function canBuild(f,pi,key){
  const P=S.prov[pi],lvl=P.b[key]||0,B=BUILDINGS[key];if(B.tru&&!truAn(f))return{ok:false,why:'Nur im freien Spiel'};if(B.tru&&P.owner===f&&!istHauptort(pi))return{ok:false,why:'Nur in Hauptorten'};if(lvl<3&&truAn(f)&&TRU_REQ[key]){const t=truTech(f,key,lvl+1);if(t)return{ok:false,why:`Braucht die Forschung ${tName(f,t)}`};}
  if(B.ep!=null&&B.ep>ep())return{ok:false,why:`Ab ${EPOCHS[B.ep].name}`};
  if(P.owner!==f)return{ok:false,why:'Nicht dein Ort'};
  if(lvl===0&&B.epMax!=null&&ep()>B.epMax)return{ok:false,why:'Nur bis zum Mittelalter'};
  if(lvl===0&&key==='burh'&&!burhCul(pi))return{ok:false,why:'Nur in britischen Orten'};
  if(lvl>=3)return{ok:false,why:'Höchste Stufe'};
  if(P.rb&&P.rb.f===f)return{ok:false,why:'Die Stadt wird ausgebaut'};
  if(P.build&&(P.build2||!parOk(pi)))return{ok:false,why:'Es wird bereits gebaut'};
  if(P.build&&P.build.k===key)return{ok:false,why:'Wird schon gebaut'};
  if(lvl===0&&B.kind!=='b'&&B.need&&!B.need(feat(pi)))return{ok:false,why:B.why||'Hier nicht möglich'};
  if(lvl===0&&B.need2&&!B.need2(pi))return{ok:false,why:B.why||'Hier nicht möglich'};
  if(lvl===0&&key==='grenzwall'&&!isBorderProv(pi))return{ok:false,why:'Nur in Grenzorten'};
  if(B.pk&&!addonOn(B.pk))return{ok:false,why:`Kapitel ${ADDONS[B.pk].n} ist aus`};if(lvl===0&&B.cul&&!B.cul.includes(facCul(f)))return{ok:false,why:'Passt nicht zur Kultur deines Reichs'};if(lvl===0&&B.rel&&!B.rel.includes(facRel(f)))return{ok:false,why:'Braucht den passenden Staatsglauben'};
  if(lvl===0&&key==='karawanserei'&&!aridProv(pi))return{ok:false,why:'Nur in Wüste und Steppe'};
  if(lvl===0&&key==='strasse'&&roadKey(pi)==='karawanserei')return{ok:false,why:'In Wüste und Steppe baut man eine Karawanserei'};
  if(lvl===0&&key==='weisheit'&&provsOf(f).some(q=>S.prov[q].b.weisheit>0||(S.prov[q].build&&S.prov[q].build.k==='weisheit')))return{ok:false,why:'Nur ein Haus der Weisheit je Reich'};
  if(lvl===0&&BLVL[key]&&lvlOf(pi)<BLVL[key]&&!(key==='port'&&portEarly(pi)))return{ok:false,why:`Braucht ${LVLN[BLVL[key]]}`};
  if(key==='library'&&lvl===2&&P.pop<1.6)return{ok:false,why:'Universität braucht 1,6 Bevölkerung'};
  if(lvl===0){if(B.kind==='b'){if(!B.need(feat(pi)))return{ok:false,why:B.why||'Hier nicht möglich'};if(betrUsed(pi)>=betrSlots(pi))return{ok:false,why:'Kein Betriebsplatz frei'};}else if(!B.free&&slotsUsed(pi)>=slotsOf(pi))return{ok:false,why:'Kein Bauplatz frei'};}
  if(lvl===2&&B.req3&&!(truAn(f)&&TRU_REQ[key])&&!hasTech(f,B.req3))return{ok:false,why:`Benötigt ${TECH_BY[B.req3].name}`};
  const cost=Math.round(buildCost(f,key,lvl)*(pKind(pi)==='burg'&&(key==='barracks'||key==='walls')?0.7:1)*(govRet(f,PROV_DEF[pi].reg,'baumeister')?0.9:1)*lnBuildMul(f,pi));
  if(S.fac[f].gold<cost)return{ok:false,why:'Zu wenig Gold',cost};
  return{ok:true,cost,turns:B.turns[lvl]};
}
function startBuild(f,pi,key){const c=canBuild(f,pi,key);if(!c.ok)return false;S.fac[f].gold-=c.cost;const P=S.prov[pi],g=buildGoods(key,P.b[key]||0);takeGoods(f,g);const B={k:key,t:c.turns,cost:c.cost,goods:g,turn:S.turn};if(P.build){B.f=f;P.build2=B;}else P.build=B;return true;}
function buildRefund(pi,two){const B=two?S.prov[pi].build2:S.prov[pi].build;if(!B)return null;const f=S.prov[pi].owner,full=B.turn===S.turn,k=full?1:0.5,cost=B.cost!=null?B.cost:buildCost(f,B.k,S.prov[pi].b[B.k]);return{full,gold:Math.round(cost*k),goods:B.goods||{},k};}
function cancelBuild(pi,two){const P=S.prov[pi],B=two?P.build2:P.build,r=buildRefund(pi,two);if(!B||!r)return false;const F=S.fac[P.owner],st=F.store||(F.store={});
  F.gold+=r.gold;for(const g in r.goods)st[g]=(st[g]||0)+Math.round(r.goods[g]*r.k*10)/10;if(two)P.build2=null;else{P.build=P.build2||null;if(P.build)delete P.build.f;P.build2=null;}
  if(P.owner===S.player)addLog(`Bau von ${bName(B.k)} in ${PROV_DEF[pi].name} abgebrochen, ${r.gold} Gold zurück.`,true,'info');return true;}
function askCancelBuild(pi,back,two){const P=S.prov[pi],B=two?P.build2:P.build;if(!B)return;const r=buildRefund(pi,two);
  showModal(`<h2>Bau abbrechen?</h2><p class="sub">${esc(bName(B.k))} ${roman((P.b[B.k]||0)+1)} in ${esc(PROV_DEF[pi].name)} · noch ${B.t} ${B.t===1?'Runde':'Runden'}</p><p>Du bekommst ${r.gold} Gold${Object.keys(r.goods).length?' und '+(r.full?'alle':'die Hälfte der')+' Baustoffe':''} zurück.</p><p class="note">${r.full?'In der Runde, in der du den Bau angeordnet hast, gibt es alles zurück.':'Der Bau läuft schon, deshalb gibt es nur die Hälfte zurück.'}</p>`,
    [{label:'Weiterbauen',fn:back},{label:'Bau abbrechen',cls:'danger',fn:()=>{cancelBuild(pi,two);AUDIO.sfx('click');refreshOwnership();refresh();if(back)back();}}]);}
function capitalOf(f){const Fc=S&&S.fac&&S.fac[f];if(Fc&&Fc.capP!=null&&S.prov[Fc.capP]&&S.prov[Fc.capP].owner===f)return Fc.capP;const own=provsOf(f);const c=own.find(pi=>PROV_DEF[pi].cap&&PROV_DEF[pi].owner===f);if(c!=null)return c;return own.sort((a,b)=>PROV_DEF[b].tax-PROV_DEF[a].tax)[0];}
function capDist(f,pi){const c=capitalOf(f);if(c==null)return 0;const d=bfsDist(f,[c]);return d[pi]===Infinity?4:d[pi];}
/* Haken nach den Grundfunktionen (statt Ketten von x=function…): jedes Thema trägt sich in seiner Datei ein, Reihenfolge = Reihenfolge der Teile. */
const NACH_RUNDE=[],NACH_ORDNUNG=[],NACH_BILD=[],NACH_ZUG=[],NACH_BELAGERUNG=[];
function orderParts(pi){const L=orderBasis(pi);for(const h of NACH_ORDNUNG)h(pi,L);return L;}
function orderBasis(pi){
  const P=S.prov[pi],f=P.owner;if(f==='frei')return[];
  const parts=[['Grundwert',2]];if(ep()>=2&&lvlOf(pi)>=3)parts.push(['Ansprüche der Bürger',-[0,0,1,2,3][ep()]+(lvlOf(pi)===3?0.5:0)]);if(S.fac[f]&&S.fac[f].badWar>S.turn)parts.push(['Krieg ohne Grund',-1]);{const wl=S.fac[f]?wwLv(f):0;if(wl)parts.push([wl===2?'Kriegsmüdigkeit (erschöpft)':'Kriegsmüdigkeit',wl===2?-2:-1]);}
  if(P.b.temple)parts.push([bNameP(P,'temple')+(bOld(P,'temple')?' (veraltet)':''),Math.round(2*bLv(P,'temple')*10)/10]);
  {const s=pSway(pi);if(s==='kloster')parts.push(['Klosterburg',1.5]);if(pKind(pi)==='stadt'&&ep()>=3&&!isCapProv(pi))parts.push(['Residenzstadt',0.5]);if(P.kOrd>S.turn)parts.push(['Umbau Burg/Stadt',-2]);}
  {const PR=S.fac[f]&&S.fac[f].priv,rg=PROV_DEF[pi].reg;if(PR&&PR[rg]&&Object.keys(PR[rg]).length)parts.push(['Zunftprivileg',-0.5]);if(S.fac[f]&&S.fac[f].privRev>S.turn&&S.fac[f].privRevReg===rg)parts.push(['Zunft verärgert',-1]);}
  if(fiefOn(pi))parts.push([satrapOf(f)?'Satrap vor Ort':'Lehnsherr vor Ort',1]);
  if(KATH(P.rel)&&kirOn(f)){if(banned(f))parts.push(['Kirchenbann',-2]);else if(pietyOf(f)>=75)parts.push(['Gunst der Kirche',1]);}
  if(P.rel&&P.rel===facRel(f)&&headOn(f)){const H=HEADS[P.rel];if(hbanned(f))parts.push([H.ban,-2]);else if(hgOf(f)>=75)parts.push([H.g,1]);}
  if(messeOn(P))parts.push(['Messe',1]);if(P.jm===S.turn)parts.push(['Jahrmarkt',1]);{const hv=harvOf(pi);if(hv===0)parts.push(['Missernte',P.b.kornspeicher?-0.5:-1]);}
  if(P.b.theater)parts.push(['Theater',P.b.theater]);if(P.b.wirtshaus)parts.push([bNameP(P,'wirtshaus'),[0,1,1.5,2][P.b.wirtshaus]]);if(P.b.festplatz)parts.push([bNameP(P,'festplatz'),[0,1,1.5,2][P.b.festplatz]]);if(P.b.pfalz)parts.push(['Pfalz',[0,1,1.5,2][P.b.pfalz]]);{let nb=0;for(const n of ADJ[pi]){const q=S.prov[n];if(q&&q.owner===P.owner&&q.b&&q.b.pfalz)nb=Math.max(nb,q.b.pfalz>=3?1:0.5);}if(nb)parts.push(['Pfalz in der Nähe',nb]);}try{const wh=hofDist(pi);if(wh!=null)parts.push(wh<=2?['Nähe des Hofes',1]:['Fern vom Hof',-1]);}catch(e){}if(P.b.garten)parts.push(['Persischer Garten',[0,1,1.5,2][P.b.garten]]);if(P.b.stelen)parts.push(['Stelenfeld',[0,1,1.5,2][P.b.stelen]]);if(P.b.felskirche)parts.push(['Felsenkirche',P.b.felskirche]);if(P.b.lehmmoschee)parts.push(['Lehmmoschee',[0,1,2,2][P.b.lehmmoschee]]);if(P.b.kloster)parts.push(['Kloster',P.b.kloster>=3?2:1]);if(P.b.hospital)parts.push(['Hospital',P.b.hospital>=3?2:1]);
  const units=S.armies.filter(a=>a.f===f&&a.p===pi).reduce((s,a)=>s+a.units.length,0);if(units)parts.push(['Truppen in der Stadt',Math.min(6,Math.round(units*0.8*10)/10)]);
  {const gm=garMax(pi),g=gm>0?clamp(P.gar/gm,0,1):0;if(g>0.05)parts.push(['Garnison',Math.round(g*2*10)/10]);}
  const tr=TAX[S.fac[f].taxRate||'normal'];if(tr.ord)parts.push(['Steuersatz',tr.ord]);
  if(P.unrest>0)parts.push(['Unruhe ('+(P.uw||'Eroberung')+')',-Math.round(P.unrest*10)/10]);
  if(festOn(P))parts.push([FEST_N[ep()],3]);
  const cd=capDist(f,pi);if(cd>0)parts.push(['Entfernung',-Math.round(Math.min(4+Math.max(0,ep()-2),cd*(0.35+0.05*Math.max(0,ep()-2)))*10)/10]);
  if(hasTech(f,'law'))parts.push(['Gesetzgebung',2]);
  const fo=techBonus(f,'order');if(fo)parts.push(['Forschung, Wunder und Reformen',fo>0?ordDim(fo):fo]);{const po=polOrder(f);if(po)parts.push(['Klerus',po]);}
  {const M={};for(const m of S.mods||[])if(m.f===f&&m.k==='order'){const l=m.label||'Ereignis';M[l]=(M[l]||0)+m.v;}for(const l in M)if(M[l])parts.push([l,Math.round(M[l]*10)/10]);}
  const ms=minSum(f,'ordm');if(ms)parts.push(['Hofamt '+offName('statthalter',f),ms]);{const rs=rulerSum(f,'ordm');if(rs)parts.push(['Herrscher',rs]);}
  parts.push(...faithParts(pi));
  const n=verwN(f),cp=adminCap(f);if(n>cp)parts.push(['Über der Verwaltungsgrenze',-Math.min(4+Math.max(0,ep()-2),Math.round((n-cp)*3)/10)]);{const ao=armyOver(f);if(ao)parts.push(['Zu viele Heere im Feld',-Math.min(3,ao*0.5)]);}
  {const go=govOrd(pi);if(go)parts.push(['Statthalter der Provinz',go]);}
  {const h=holyCount(f);if(h)parts.push(['Heilige Stätten',Math.min(2,h)]);}
  if(P.bes&&eroBes(pi))parts.push(['Fremde Besatzung',-1]);
  if(regionHeld(f,PROV_DEF[pi].reg))parts.push(['Provinz vereint',1]);
  parts.push(...titleOrderParts(f,pi));
  {const E=S.fac[f].eco;if(E&&typeof zsAn==='function'&&zsAn(pi)){parts.push(...zsParts(pi));if(E.iso&&E.iso.includes(pi))parts.push(['Abgeschnitten',-1]);}else if(E){const fr=E.isoFr&&E.isoFr[pi]!=null?E.isoFr[pi]:E.foodR;if(fr<0.8&&!noHunger(pi))parts.push(['Hunger',-2]);if(E.iso&&E.iso.includes(pi))parts.push(['Abgeschnitten',-1]);{const h=shInit(P),su=P.sup;if(su){if(h.c>0.1){if(su.c>=0.9)parts.push([tierName(1)+' versorgt',1]);else if(su.c<0.5)parts.push([tierName(1)+' unzufrieden',-1]);}if(h.n>0.05&&(f!==S.player||lvlOf(pi)>=4)){if(su.n>=0.9)parts.push([tierName(2)+' versorgt',1]);else if(su.n<0.5)parts.push([tierName(2)+' unzufrieden',-2]);}}}}}
  const gn=(S.fac[f].gains||[]).filter(t=>S.turn-t<10).length;if(gn>2)parts.push(['Überdehnung',-Math.min(4,(gn-2)*0.5)]);
  try{parts.push(...weltOrder(pi));}catch(e){}
  try{parts.push(...amkOrderParts(pi,f));}catch(e){}
  try{parts.push(...oasOrderParts(pi,f));}catch(e){}
  // Spätere Epochen: Untertanen erwarten mehr (Städte stärker als Dörfer)
  {const e=ep();if(e>=3){const lv=lvlOf(pi);parts.push(['Ansprüche der Untertanen',-Math.round((0.6*(e-2)+(lv>=3?0.4*(e-2):0))*10)/10]);}}
  // Abnehmender Ertrag: Gestapelte Pluspunkte über 10 zählen nur halb
  {const pos=parts.reduce((s,p)=>s+(p[1]>0?p[1]:0),0);if(pos>ORD_SOFT)parts.push(['Gewöhnung (Pluspunkte über '+ORD_SOFT+' zählen halb)',-Math.round((pos-ORD_SOFT)*0.5*10)/10]);}
  return parts;
}
// Ordnung austariert: abnehmender Ertrag für Forschung, weiche Obergrenze, kleiner Nutzen hoher Ordnung
const ORD_SOFT=12;
function ordDim(x){return Math.round(6*Math.log(1+x/6)*10)/10;}
function ordTaxBonus(o){return o>5?Math.min(0.1,(o-5)*0.02):0;}
// Steuerboni aus Forschung, Reformen, Titeln: weicher Deckel je Epoche statt harter 35 %
const TAX_CAP=[0.35,0.4,0.45,0.52,0.6];
const REG_TAX=0.12;// ganz gehaltene Region: Steuern
function taxBonusEff(f){const raw=techBonus(f,'tax')+(hasTech(f,'coinage')?0.1:0),cap=TAX_CAP[ep()]||0.35;if(raw<=0)return raw;return Math.round(cap*(1-Math.exp(-raw/cap))*1000)/1000;}
// --- Meldungen mit Bild (nach Rundenende, nur für menschliche Spieler)
const NEWS=[];
const FT_AN=true,FT_K=[],FT_ART={unrest:{k:'bad',r:.5,t:(n,m)=>`Unruhen in ${n}: ${m?'Sie drohen':'Der Ort droht'} abzufallen`},revolt:{k:'bad',r:.2,t:(n,m)=>`${n} ${m?'haben':'hat'} sich erhoben und ${m?'sind':'ist'} frei`},siege:{k:'bad',r:.4,t:(n,m)=>`${n} ${m?'werden':'wird'} belagert`},lvl:{k:'good',r:3.5,t:(n,m,L)=>m?`${n} sind gewachsen`:`${n} ist jetzt ${LVL_ART[lvlOf(L[0].pi)]||'ein'} ${LVLN[lvlOf(L[0].pi)]}`}};
function provNews(f,k,pi,by){if(!S||!f||f==='frei'||!(f===S.player||isHuman(f)))return;if(k==='lost'&&f===S.player)try{pk1Lost(by);}catch(e){}if(NEWS.some(n=>n.f===f&&n.k===k&&n.pi===pi))return;NEWS.push({f,k,pi,by});}
// Bildbibliothek: Schlüssel -> vorhandene Varianten je Zeitalter (a Antike, m Mittelalter, n Neuzeit). Neue Bilder hier eintragen.
const IMGLIB={rm_wahl:['x1'],rm_bund:['x1'],rm_sentinum:['x1'],rm_decius:['x1'],rm_pyrrhus:['x1'],rm_kineas:['x1'],ar_ev_gold:['x1'],ep_gold:['x1'],ev_karawane_ar:['x1'],ev_ring:['a1'],ev_reform:['x1'],hist_soeldnerkrieg:['a1'],ev_levee:['n1'],ev_heerfolge:['m1'],ev_wanderzug:['a1'],ev_unrest:['a1','a2','m1','m2','n1','n2','n3'],ev_revolt:['a1','a2','m1','m2','n1','n2','n3'],ev_lost:['a1','a2','m1','n1','n2','n3'],ev_conq:['a1','a2','m1','m2','m3','n1','n2'],battle_win:['a1','a2','m1','m2','m3','n1','n2'],battle_lose:['a1','m1','n1','n2'],naval_win:['a1','a2','m1','n1'],naval_lose:['a1','m1','n1'],siege:['a1','m1','n1'],ev_seuche:['a1','m1','n1'],ev_ernte:['a1','m1','n1'],ev_aufruhr:['a1','m1','n1'],ev_gelehrte:['a1','m1','n1'],ev_haendler:['a1','m1','m2','n1'],ev_soeldner:['a1','m1','n1'],ev_feuer:['a1','m1','n1'],ev_heirat:['a1','m1','n1'],ev_ueberfall:['a1','m1','m2','m3','n1'],ev_denker:['a1','m1','n1'],ev_feldherr:['a1','m1','n1'],ev_thron:['a1','m1','n1'],ev_talent:['a1','m1','n1'],ev_thronwarnung:['a1','m1','n1'],hist_olympia:['a1'],ev_goldkarawane_af:['x1'],hist_mansamusa:['m1'],ev_adulis_af:['x1'],hist_geissler:['m1'],hist_arbeitsmangel:['m1'],hist_hunnen:['a1'],hist_attila:['a1'],hist_katalaun:['a1'],hist_kreuzzug:['m1'],hist_pest:['m1'],hist_heimkehr:['m1'],hist_neuewelt:['n1'],hist_reformation:['n1'],hist_revolution:['n1'],hist_industrie:['n1'],ev_krank:['a1','m1','n1','n2'],ev_erbstreit:['a1','m1','m2','n1'],ev_brautwerbung:['a1','m1','n1'],hist_kaiser:['n1'],hist_vaterland:['n1'],hist_preisrevolution:['n1'],hist_silberflotte:['n1'],hist_religionsfrieden:['n1'],hist_bauernkrieg:['n1']};
// Bildpakete img/pk_*.json (Data-URLs): ein Paket statt vieler Einzeldateien. Ohne geladenes Paket gelten die bisherigen Bilder
const PKREG={"pk_rom":["rm_wahl_x1", "rm_bund_x1", "rm_sentinum_x1", "rm_decius_x1", "rm_pyrrhus_x1", "rm_kineas_x1"], "pk_lk":["vm_aegyptisch_m1", "vm_aegyptisch_n1", "vm_afrikanisch_m1", "vm_afrikanisch_n1", "vm_arabisch_m1", "vm_arabisch_n1", "vm_berber_m1", "vm_berber_n1", "vm_britisch_m1", "vm_britisch_n1", "vm_chinesisch_m1", "vm_chinesisch_n1", "vm_germanisch_m1", "vm_germanisch_n1", "vm_griechisch_m1", "vm_griechisch_n1", "vm_habescha_m1", "vm_habescha_n1", "vm_habescha_x1", "vm_iberisch_m1", "vm_iberisch_n1", "vm_indigen_m1", "vm_indigen_n1", "vm_indigen_x1", "vm_indisch_m1", "vm_indisch_n1", "vm_japanisch_m1", "vm_japanisch_n1", "vm_japanisch_x1", "vm_kaukasisch_m1", "vm_kaukasisch_n1", "vm_keltisch_m1", "vm_keltisch_n1", "vm_koreanisch_m1", "vm_koreanisch_n1", "vm_koreanisch_x1", "vm_latein_m1", "vm_latein_n1", "vm_nordisch_m1", "vm_nordisch_n1", "vm_persisch_m1", "vm_persisch_n1", "vm_punisch_m1", "vm_punisch_n1", "vm_semitisch_m1", "vm_semitisch_n1", "vm_slawisch_m1", "vm_slawisch_n1", "vm_steppe_m1", "vm_steppe_n1", "vm_suedostasiatisch_m1", "vm_suedostasiatisch_n1", "vm_suedostasiatisch_x1", "vm_thrakisch_m1", "vm_thrakisch_n1"],"pk_lb":["b_boerse_x1", "b_burh_x1", "b_giesserei_x1", "b_pulvermuehle_x1", "b_salpeterei_x1", "b_stelen_x1", "u_art_e0", "u_art_e1", "u_art_e2", "ui_maerkte", "ui_waren"],"pk_vk":["vk_e1_danelag_x1", "vk_e1_taufe_x1", "vk_e1_vertrag_x1", "vk_e2_opfer_x1", "vk_e2_westen_x1", "vk_k1_beute_x1", "vk_k1_fjord_x1", "vk_k1_flucht_x1", "vk_k1_kloster_x1", "vk_k1_sturm_x1", "vk_k2_flotte_x1", "vk_k2_jorvik_x1", "vk_k2_lager_x1", "vk_k2_thing_x1", "vk_k3_burh_x1", "vk_k3_schildwall_x1", "vk_k3_sieg_x1", "vk_kap_burhbau_x1", "vk_kap_danegeld_x1", "vk_kap_jorvik_x1", "vk_kap_landnahme_x1", "vk_kap_raubzeit_x1", "vk_kap_thronstreit_x1"], "pk_vk2":["vk_k4_fluss_x1", "vk_k4_garde_x1", "vk_k4_kiew_x1", "vk_k4_miklagard_x1", "vk_k4_schleppe_x1", "vk_k4_stromschnellen_x1", "vk_k5_groenland_x1", "vk_k5_island_x1", "vk_k5_saga_x1", "vk_k5_vinland_x1", "vk_kap_heimkehr_x1", "vk_kap_island_x1", "vk_kap_miklagard_x1", "vk_kap_normandie_x1", "vk_kap_vinland_x1", "vk_kap_waraeger_x1"], "pk_tk":["ev_schatz_a1", "ev_schatz_m1", "ev_schatz_n1", "ev_urkunden_x1", "tk_absolutismus", "tk_agrarreform", "tk_architecture", "tk_aufklaerung", "tk_banken", "tk_barock", "tk_bastionen", "tk_bauhuette", "tk_buchdruck", "tk_burgen", "tk_citizenship", "tk_codecivil", "tk_coinage", "tk_dampf", "tk_divisionen", "tk_dombau", "tk_dreifelder", "tk_drill", "tk_fabriken", "tk_feldartillerie", "tk_fernhandel", "tk_festungsguertel", "tk_foederaten", "tk_fruchtwechsel", "tk_gewoelbe", "tk_gotik", "tk_hofkultur", "tk_horses", "tk_iron", "tk_irrigation", "tk_kanaele", "tk_kastelle", "tk_kathedralen", "tk_kettenhemd", "tk_klassizismus", "tk_kloster", "tk_klosterregel", "tk_kodex", "tk_kolonialhandel", "tk_konfession", "tk_lagerbau", "tk_latifundien", "tk_law", "tk_lehnsrecht", "tk_lehnswesen", "tk_levee", "tk_limitanei", "tk_magazin", "tk_manipel", "tk_merkantilismus", "tk_messen", "tk_mission", "tk_muehle", "tk_muenzreform", "tk_nation", "tk_oranisch", "tk_pikemuskete", "tk_plattenpanzer", "tk_pulver", "tk_reichskirche", "tk_roads", "tk_schildwall", "tk_siege", "tk_skriptorium", "tk_soeldner", "tk_sozietaet", "tk_stadtrecht", "tk_staedtebuende", "tk_stehendesheer", "tk_steigbuegel", "tk_trade", "tk_turnier", "tk_universitaet", "tk_veteranen", "tk_wechselbrief", "tk_wende0", "tk_wende1", "tk_wende2", "tk_wende3", "tk_writing", "tk_zuenfte", "ui_gfx_hoch", "ui_gfx_leicht", "ui_gfx_mittel"],"pk_p2":["ev_gegenkoenig_a1", "ev_gegenkoenig_m1", "ev_gegenkoenig_n1", "ev_grenzmark_a1", "ev_grenzmark_m1", "ev_grenzmark_n1", "ev_putsch_m1", "ev_putsch_n1", "ev_statthalterkrone_a1", "ev_statthalterkrone_m1", "ev_statthalterkrone_n1", "ev_triumph_a1", "ev_triumph_m1", "ev_triumph_n1", "ev_zeitenwende_x1", "vm_aegyptisch_x1", "vm_afrikanisch_x1", "vm_arabisch_x1", "vm_berber_x1", "vm_britisch_x1", "vm_chinesisch_x1", "vm_germanisch_x1", "vm_griechisch_x1", "vm_iberisch_x1", "vm_indisch_x1", "vm_kaukasisch_x1", "vm_keltisch_x1", "vm_latein_x1", "vm_nordisch_x1", "vm_persisch_x1", "vm_punisch_x1", "vm_semitisch_x1", "vm_slawisch_x1", "vm_steppe_x1", "vm_thrakisch_x1"], "pk_glaube":["head_islam_x1", "head_ortho_x1", "head_tewahedo_x1", "hs_aksum_x1", "hs_amhara_x1", "hs_awadh_x1", "hs_bihar_x1", "hs_byzantion_x1", "hs_cusco_x1", "hs_hedschas_x1", "hs_judaea_x1", "hs_kinai_x1", "hs_latium_x1", "hs_shandong_x1", "hs_tenochtitlan_x1", "hs_yucatan_x1", "hw_dschihad_x1", "hw_glaubenskrieg_x1", "hw_kreuzzug_x1"],"pk_neu":["ev_glaubensbund_x1", "ev_glaubenswelle_x1", "ev_hausgesetz_x1", "ev_soeldner_meuterei_x1", "ev_westfalen_x1", "war_feldzug_x1", "war_frieden_a1", "war_frieden_n1", "war_musterung_a1", "war_musterung_m1", "war_soeldner_a1", "war_soeldner_m1", "war_soeldner_n1", "war_triumph_m1", "war_triumph_n1", "war_tross_x1"],"pk_vg":["vg_jin_s_1_x1", "vg_nwei_1_x1", "vg_yamato_1_x1", "vg_goguryeo_1_x1", "vg_tang_2_x1", "vg_song_2_x1", "vg_heian_2_x1", "vg_goryeo_2_x1", "vg_khmer_2_x1", "vg_daiviet_2_x1", "vg_liao_2_x1", "vg_ming_3_x1", "vg_hosokawa_3_x1", "vg_shogunat_3_x1", "vg_joseon_3_x1", "vg_mogulreich_3_x1", "vg_ayutthaya_3_x1", "vg_nyuan_3_x1", "vg_qing_4_x1", "vg_tokugawa_4_x1", "vg_azteken_3_x1", "vg_maya_3_x1", "vg_inka_3_x1", "vg_irokesen_v_3_x1", "vg_komantschen_4_x1", "vg_westrom_1_x1", "vg_frankreich_2_x1", "vg_osmanen_3_x1"],"pk_sys":["am_blumenkrieg_x1", "am_malon_x1", "am_mita_x1", "am_quipu_x1", "am_salz_x1", "am_tribut_x1", "ev_bann_x1", "ev_busse_x1", "ev_mission_x1", "ev_predigt_x1", "ev_steuerstreik_x1", "ev_verschwoerung_x1", "fam_enkel_x1", "fam_exil_x1", "fam_fremdheirat_x1", "fam_geisel_x1", "fam_lehen_x1", "fam_onkelmacht_x1", "fam_personalunion_x1", "fam_regentschaft_x1", "fam_tochterhilfe_x1", "fam_verlobung_x1", "fam_zwist_x1", "hau_ratsfeuer_x1", "head_islam_x1", "head_ortho_x1", "head_tewahedo_x1", "hs_aksum_x1", "hs_amhara_x1", "hs_awadh_x1", "hs_bihar_x1", "hs_byzantion_x1", "hs_cusco_x1", "hs_hedschas_x1", "hs_judaea_x1", "hs_kinai_x1", "hs_latium_x1", "hs_shandong_x1", "hs_tenochtitlan_x1", "hs_yucatan_x1", "hw_dharma_x1", "hw_dschihad_x1", "hw_heilig_x1", "mil_banner_x1", "mil_buerger_x1", "mil_bund_x1", "mil_condottieri_x1", "mil_corvee_x1", "mil_habesha_x1", "mil_heerbann_x1", "mil_iqta_x1", "mil_kapikulu_x1", "mil_legion_x1", "mil_lehen_x1", "mil_levee_x1", "mil_mansab_x1", "mil_mita_x1", "mil_orden_x1", "mil_phalanx_x1", "mil_sahel_x1", "mil_samurai_x1", "mil_stehend_x1", "mil_tumen_x1", "tewahedo_af_x1", "war_frieden_m1", "war_muede_x1", "war_musterung_n1", "war_triumph_a1", "weisheit_ar_x1"],"pk_hof":["hof_berater_afrika", "hof_berater_anden", "hof_berater_china", "hof_berater_eu_ma", "hof_berater_eu_nz", "hof_berater_indien", "hof_berater_japan", "hof_berater_meso", "hof_berater_na", "hof_berater_orient", "hof_berater_rom", "hof_berater_sea", "hof_berater_steppe", "hof_statthalter_afrika", "hof_statthalter_anden", "hof_statthalter_china", "hof_statthalter_eu_ma", "hof_statthalter_eu_nz", "hof_statthalter_indien", "hof_statthalter_japan", "hof_statthalter_meso", "hof_statthalter_na", "hof_statthalter_orient", "hof_statthalter_rom", "hof_statthalter_sea", "hof_statthalter_steppe"],"pk_kt":["kt_algebra", "kt_astrolab", "kt_ayurveda", "kt_barai", "kt_bisheng", "kt_blumenkrieg", "kt_bushido", "kt_chinampas", "kt_dezimalheer", "kt_dreischwestern", "kt_felsenkirchen", "kt_feuerlanze", "kt_friedensbund", "kt_geez", "kt_geobukseon", "kt_goldsalz", "kt_griechfeuer", "kt_hangeul", "kt_janitscharen", "kt_jokamachi", "kt_kaiserkanal", "kt_kalender", "kt_kanon", "kt_karavelle", "kt_kumsok", "kt_mitma", "kt_monsun", "kt_paiza", "kt_pochteca", "kt_praeriepferd", "kt_pruefung", "kt_qhapaqnan", "kt_quipu", "kt_shunya", "kt_tanegashima", "kt_terrassen", "kt_wootz", "kt_yam", "kt_zement"],"pk_reich":["battle_lose_a2","battle_lose_m2","crisis_a1","crisis_m1","crisis_n1","dip_buendnis_a1","dip_buendnis_m1","dip_buendnis_n1","dip_frieden_a1","dip_frieden_m1","dip_frieden_n1","dip_handel_a1","dip_handel_m1","dip_handel_n1","dip_krieg_a1","dip_krieg_m1","dip_krieg_n1","dip_tribut_a1","dip_tribut_m1","dip_tribut_n1","ev_lost_m2","fest_a1","fest_m1","fest_n1","game_lose_x1","game_win_x1","hunger_a1","hunger_m1","hunger_n1","re_konzil_x1","re_missionar_x1","re_schisma_x1","ruler_death_a1","ruler_death_m1","ruler_death_n1","ruler_new_a1","ruler_new_m1","ruler_new_n1","wi_boerse_x1","wi_ev_bankrott_x1","wi_kompanie_x1"],"pk_schlacht":["battle_lose_afrika_a1","battle_lose_afrika_m1","battle_lose_afrika_n1","battle_lose_anden_m1","battle_lose_byz_m1","battle_lose_china_a1","battle_lose_china_m1","battle_lose_china_n1","battle_lose_indien_a1","battle_lose_indien_m1","battle_lose_indien_n1","battle_lose_japan_m1","battle_lose_japan_n1","battle_lose_korea_m1","battle_lose_korea_n1","battle_lose_meso_m1","battle_lose_orient_a1","battle_lose_orient_m1","battle_lose_orient_n1","battle_lose_pers_a1","battle_lose_pers_m1","battle_lose_pers_n1","battle_lose_sea_m1","battle_lose_sea_n1","battle_lose_steppe_a1","battle_lose_steppe_m1","battle_lose_steppe_n1","battle_win_afrika_a1","battle_win_afrika_m1","battle_win_afrika_n1","battle_win_anden_m1","battle_win_byz_m1","battle_win_china_a1","battle_win_china_m1","battle_win_china_n1","battle_win_indien_a1","battle_win_indien_m1","battle_win_indien_n1","battle_win_japan_m1","battle_win_japan_n1","battle_win_korea_m1","battle_win_korea_n1","battle_win_meso_m1","battle_win_orient_a1","battle_win_orient_m1","battle_win_orient_n1","battle_win_pers_a1","battle_win_pers_m1","battle_win_pers_n1","battle_win_sea_m1","battle_win_sea_n1","battle_win_steppe_a1","battle_win_steppe_m1","battle_win_steppe_n1"],"pk_asien":["oa_cn_ev_himmelsopfer_x1","oa_cn_ev_schatzflotte_x1","oa_cn_ev_tribut_x1","oa_cn_kanal_x1","oa_cn_ruler_x1","oa_cn_u_feuerlanze","oa_cn_u_ming","oa_cn_u_tangreiter","oa_jp_ev_sankin_x1","oa_jp_ev_sekigahara_x1","oa_jp_ruler_x1","oa_jp_u_ashigaru","oa_jp_u_reiter","oa_jp_u_sohei","oa_jp_yashiki_x1","oa_kr_ev_hansan_x1","oa_kr_ev_imjin_x1","oa_kr_palast_x1","oa_kr_ruler_x1","oa_kr_seowon_x1","oa_kr_u_bogen","oa_kr_u_schildkroete","oa_mn_ev_kurultai_x1","oa_mn_ev_yam_x1","oa_mn_jurten_x1","oa_mn_ruler_x1","oa_mn_u_bogenreiter","oa_mn_u_lanzer","oa_sa_ev_malakka_x1","oa_sa_ev_wasserbau_x1","oa_sa_ruler_x1","oa_sa_u_khmer","oa_sa_u_kris","oa_sa_u_majapahit"],"pk_amerika":["av_ev_ankunft_x1","av_ev_cahokia_x1","av_ev_hochfelder_x1","av_ev_pferde_x1","av_ev_rat_x1","av_ev_seuchenwelle_x1","av_ev_tikal_x1","av_ev_tlaxcala_x1","av_moche_x1","av_ruler_sachem_x1","av_ruler_sipan_x1","av_ruler_tikal_x1","av_teotihuacan_x1","av_tikal_x1","av_tiwanaku_x1","av_u_cahokia","av_u_moche","av_u_teo","av_u_tlaxcala","u_sp_inkaschl"],"pk_regional":["de_berlincoelln_x1","de_ev_duerer_x1","de_ev_hanse_x1","de_ev_hoftag_x1","de_ev_hugenotten_x1","de_ev_kurfuersten_x1","de_ev_markt_x1","de_ev_napoleon1806_x1","de_ev_tafelrunde_x1","de_kaiserburg_x1","de_sanssouci_x1","de_u_grenadier","de_u_landsknecht","hb_ev_adulis_x1","hb_ev_debarwa_x1","hb_ev_debrebizen_x1","hb_ev_kaffee_x1","hb_ev_stelen_x1","hb_ev_timkat_x1","hb_ev_zemene_x1","hb_ruler_bahrnegash_x1","hb_ruler_ezana_x1","hb_u_lanzenreiter","hb_u_schildtraeger"]};
PKREG.pk_n1=(
  'fam_zwist_a1 fam_enkel_a1 fam_exil_a1 fam_fremdheirat_a1 fam_geisel_a1 fam_lehen_a1 fam_onkelmacht_a1 fam_personalunion_a1 fam_regentschaft_a1 fam_tochterhilfe_a1 fam_verlobung_a1 ev_erbstreit_china_a1 ev_erbstreit_indien_a1 ev_gelehrte_china_a1 ev_gelehrte_indien_a1 ev_haendler_china_a1 ev_haendler_indien_a1 ev_heirat_china_a1 ev_heirat_indien_a1 ev_krank_china_a1 ev_krank_indien_a1 '+
  'ev_thron_china_a1 ev_thron_indien_a1 hof_szene_a1 hof_szene_a2 hof_szene_a3 hof_szene_a4 ke_brunnen_x1 ke_buch_m1 ke_buch_n1 ke_geisel_a1 ke_geisel_m1 ke_geldwechsler_m1 ke_geldwechsler_n1 ke_kanal_a1 ke_kanal_m1 ke_kanal_n1 ke_ketten_a1 ke_ketten_m1 ke_ketten_n1 ke_urkunde_a1 ke_urkunde_m1 ke_urkunde_n1 ke_vier_alte_a1 ke_vier_alte_m1 ke_vier_alte_n1 ke_vorzimmer_a1 '+
  'ke_vorzimmer_m1 ke_vorzimmer_n1 ke_weber_n1 ').trim().split(' ');
PKREG.pk_n2=(
  'amb_wahl_a1 amb_wahl_n1 amb_wertung_a1 amb_bauen_a1 amb_bauen_m1 amb_bauen_n1 amb_grenze_a1 amb_grenze_m1 amb_grenze_n1 amb_haefen_a1 amb_haefen_m1 amb_haefen_n1 amb_wahl_m1 amb_werke_a1 amb_werke_m1 amb_werke_n1 amb_wertung_m1 amb_wertung_n1 kr_koalition_n1 kr_nach_gut_a1 kr_nach_gut_m1 kr_nach_gut_n1 kr_nach_schlecht_a1 kr_nach_schlecht_m1 kr_nach_schlecht_n1 kr_vorzeichen_bruch_a1 kr_vorzeichen_bruch_m1 '+
  'kr_vorzeichen_bruch_n1 kr_vorzeichen_konf_n1 kr_vorzeichen_pest_m1 kr_vorzeichen_sturm_a1 kr_vorzeichen_sturm_m1 kr_vorzeichen_sturm_n1 ruhm_ansi_x1 ruhm_azcapotzalco_x1 ruhm_gaillard_x1 ruhm_gaugamela_x1 ruhm_handan_x1 ruhm_hastings_x1 ruhm_konstantinopel_x1 ruhm_nagashino_x1 ruhm_panipat_x1 ruhm_saragossa_x1 ruhm_syrakus_x1 ruhm_talas_x1 ruhm_tondibi_x1 ruhm_waterloo_x1 '+
  'ruhm_wien_x1 ').trim().split(' ');
// v503 (30.12.): Hof- und Ereignisbilder je Kulturraum (Pakete img/pk_ku_<raum>.json, geladen erst bei Bedarf); Ereignis:Zeiten
// v504 (30.12.): Startkamera: Beim Angriff auf Burgen steht das eigene Fussvolk mit dem Tor im Bild, in Feldschlachten auch die Fluegel
// v505 (30.12.): Kartenmusik: Griechen, Orient, Japan, Neuzeit und Kelten neu komponiert
// v506 (30.12.): Neue Sprecher: alle 712 Saetze von Erzaehler und Beratern neu gesprochen
// v507 (30.12.): 271 weitere Ereignisbilder je Kulturraum: Eroberung, Ernte, Feldherren, Aufstand, Seuche, Soeldner, Ueberfall, Brand, Triumph und mehr
// v508 (30.12.): Geschichten: Hof, Wirtschaft und Diplomatie wieder lesbar (neues Kleid auch dort). Schlacht: Elefanten nicht mehr schwarzblau, Figuren im Schatten heller, aus Spielhoehe besser zu erkennen
// v509 (30.12.): 128 neue Ereignisbilder fuer Korea, Suedostasien und Nordamerika
// v510 (30.12.): Oberflaeche Etappe 1: X geht eine Ebene zurueck, Runde beenden beendet immer, alles Offene in einer Liste, Startmenue im selben Stil, Friedenssperre vorher sichtbar. 32 weitere Ereignisbilder
// v511 (30.12.): Truppen aus Spielhoehe: Flecken auf Schilden und Roecken behoben, Speere und Laeufe zerfallen nicht mehr in Striche, Licht von oben, sauberere Kanten
// v512 (30.12.): Reich auf der Karte waehlen: Weltkarte je Epoche statt Wappenliste, Weltgegenden, Regeln in einem Fenster; eigener Kontinent spielt immer mit
// v513 (30.12.): Nebelschlacht auf Hoch wird nicht mehr weiss; keine Kartenanzeige ueber dem Startmenue nach beruehmten Schlachten; alte helle Menues blitzen nicht mehr auf; Nebenorte nennen ihre Hauptstadt
// v514 (30.12.): iPad: Hoch braucht in Schlachten etwa ein Viertel weniger Grafikspeicher bei gleichem Bild, beendete Schlachten werden frei, kein Umschalten des Lichts im Kampf, Laden in kleinen Schritten, Karte rechnet weniger
// v515 (30.12.): Hof und Familie als gemalter Saal mit vier Seiten: Aemter, Familie, Staende, Glaube; Personen, Stammbaum, Hausgesetz und Statthalter als eigene Seiten
// v516 (30.12.): Truppen der Neuzeit tragen ihre Uniformen: Briten rot, Franzosen blau, kein ausgebranntes Weiss, Pferde natuerlicher; ruhigere Wiese, groessere Fahnen, weniger Staub
// v517 (30.12.): Burgkampf: Mauern und Tore brechen wirklich, Graben mit Faschinen fuellen, Setzschilde fuer Schuetzen, Geraet an- und abwaehlen, Aufstellung ausser Schussweite; Gelaende und Figuren an der Burg sauber
// v518 (30.12.): Reich, Lage und Gold: offene Dinge links mit Bild, Region mit Statthalter und Land auf einer Seite, Ziele und Schatzkammer als Schauplatz, eine Seite je Ware, Stadtseiten gleich aufgebaut
// v519 (30.12.): Napoleon-Schlacht: Zeichen nach Waffe, alle Musketen feuern, Feuer halten und Salve so oft du willst, Bajonettsturm, Karree gegen Reiter, neue Balance
// v520 (30.12.): Heerestafel mit Teilen und Tauschen, Haus und Ruf am Verhandlungstisch, neue Oberflaeche auch in allen 37 Geschichten
// v521 (30.12.): Feldlager zum Kaempfen in sieben Arten je Kultur und Epoche, Schanzen fuer den Verteidiger in der Aufstellung, Einfrieren beim Aufstellen behoben
// v522 (30.12.): Provinzen auf der Karte: feste Hauptstaedte mit Wappen, klare Grenzen je Epoche, einheitlich Provinz und Ort; elf neue Kartenstuecke fuer Byzanz, Napoleon, Osmanen, Afrika, Aethiopien, Indien, Suedostasien, Steppe und Amerika
// v523 (30.12.): Gemalte Portraets fuer Frauen und Kinder am Hof, passend zu 22 Kulturen und Zeiten; eigene Stadtansichten fuer Asien, Orient, Afrika, Amerika und die Steppe
// v524 (30.12.): Belagerung: naechtlicher Ausfall der Besatzung mit Schlacht im Lager, Mauern unterminieren und Gegenmine, Reisigdamm vor dem Tor
// v525 (30.12.): Wirtschaft: Adel stellt erst in Grossstaedten Ansprueche, Waffenstadt versorgt das ganze Reich mit Werkzeug und Pulver, Stadtseite nennt ein Mittel das wirklich hilft
// v526 (30.12.): Ladeschirm: schwarz mit goldenem Schriftzug und gluehender Muenze
// v527 (30.12.): Stadtseite sagt wo der Aufstieg kommt und warum er noch nicht geht, grosse Staedte der Antike beginnen als Stadt, neue Stadtansichten und Kinderportraets
// v528 (30.12.): Belagerung: Uebergabe aushandeln, doppelter Ring, Scheinflucht, Bautrupps, Gemaelde. Erobern nach Epochen: mit der Hauptstadt faellt die Provinz, besetztes Land, Frieden mit ganzen Provinzen
// v529 (30.12.): Schlacht: Truppenrollen je Epoche abgeglichen, Geschuetze brechen im Nahkampf, eingekesselte Truppen fallen schnell, Truppenfenster zeigt stark und schwach gegen
// v530 (30.12.): Orts- und Personennamen je Epoche und Volk, Meere beherrschen, Fluesse als Handelsstrassen, Geistesblitze in der Forschung, Gemaelde je Kulturraum
// v531 (30.12.): Hof: hoechstens sechs Leute mit Wunsch und Gedaechtnis statt Posten, Geschichten mit Folgen, Offiziere rufen in der Schlacht
// v532 (30.12.): Schlacht: Feldlager nach historischen Vorlagen, Waelle brechen sichtbar in Stufen, Wachtuerme besetzbar, Kampf in der Enge, Besatzung geht ueber Treppen auf die Mauer, Stadtbresche mit Schutt
// v533 (30.12.): Computerreiche: sechs Grossmaechte halten und erobern besser (gegen dich unveraendert), Raete und Konklave statt Thronerbe, Namen am chinesischen Hof, Hilfetexte ohne Treuezahlen
// v534 (30.12.): Voelkerwanderung: spaetantike Mauern mit U-Tuermen, Feldzeichen je Volk, Truppen der Zeit, spaetroemisches Lager. Mittelalter: eigene Staedte und Burgen fuer Frankreich und England
// v535 (30.12.): Voelkerwanderung im Reich und Balance der Truppen
// v536 (30.12.): Nachzuegler in Gassen, Burgschuetzen am Graben, Scheinflucht, Lagerwall innen, Bresche
// v537 (30.12.): Karte der Voelkerwanderung, hoechstens zwei Entscheidungen je Runde, Bresche und Lagerwall schoener
// v538 (30.12.): Zwei Arbeitsstaende zusammengefuehrt: Schlachtoberflaeche, Seeschlacht, Donjon-Burg, Frankreich und England in der Neuzeit
// v539 (30.12.): Mittelalter fuer Rom und Byzanz, Kniffe fuer Frankreich und England
// v540 (30.12.): Staedte und Festungen fuer Italien, Iberien und Al-Andalus; Reiterei des Computers bleibt bei Uebermacht an der Linie
// v541 (30.12.): Bankrott-Fenster nur noch bei Schulden, loescht kein Guthaben mehr
// v542 (30.12.): Fruehe Neuzeit durchgesehen; Staedte fuer Polen, Ungarn, Boehmen, Russland, Skandinavien und Norddeutschland
// v543 (30.12.): Napoleonische Zeit durchgesehen, Ende 1821 kommt immer, Speicherleck nach Schlachten behoben
// v540 (30.12.): Staedte und Festungen fuer Italien, Iberien und Al-Andalus
// v535 (30.12.): Voelkerwanderung im Reich: Titel, Namen, Aemter, Haeuser, Kapitel und Ablauf des Wechsels
// v538 (31.12.): Burg mit Donjon fuer Nord- und Westfrankreich und Normannen, Republiken waehlen ihr Oberhaupt, Computer bricht einen laufenden Sturm nicht mehr ab
// v538 (31.12.): Schlachtoberflaeche: Mut statt Moral, Umschalter zeigen den geltenden Zustand, Ziel als Satz; Kampfmusik laedt auch bei schnellem Gefecht vollstaendig; Seeschlacht mit Schiffskarten und Kurslinie, Schiffe kreisen nicht mehr um ihr Ziel; sieben neue Gemaelde fuer die Azteken, eines fuer die Irokesen
// v531 (30.12.): Hof: hoechstens sechs Leute mit Wunsch und Gedaechtnis statt Posten, Geschichten mit Folgen, Offiziere rufen in der Schlacht
// v531 (30.12.): Schlacht: Offiziere rufen bei wichtigen Anlaessen (Reiter von links, Haltet stand, In die Bresche)
// v531 (30.12.): Schlacht: Offiziere rufen bei wichtigen Anlaessen (Reiter von links, Haltet stand, In die Bresche)
// v531 (30.12.): Schlacht: Offiziere rufen bei wichtigen Anlaessen (Reiter von links, Haltet stand, In die Bresche)
// v530 (30.12.): Orts- und Personennamen je Epoche und Volk, Meere beherrschen, Fluesse als Handelsstrassen, Geistesblitze in der Forschung
// v529 (30.12.): Schlacht: Truppenrollen je Epoche abgeglichen, Geschuetze brechen im Nahkampf, eingekesselte Truppen fallen schnell, Truppenfenster zeigt stark und schwach gegen
// v528 (30.12.): Belagerung: Uebergabe aushandeln, doppelter Ring, Scheinflucht, Bautrupps, Gemaelde. Erobern nach Epochen: mit der Hauptstadt faellt die Provinz, besetztes Land, Frieden mit ganzen Provinzen
const KU_LISTE={korea:'conq:amn denker:amn erbstreit:amn ernte:amn feldherr:amn feuer:amn gelehrte:amn haendler:amn heirat:amn krank:amn lost:amn revolt:amn seuche:amn soeldner:amn thron:amn triumph:amn ueberfall:amn unrest:amn',
  sea:'conq:amn denker:amn erbstreit:amn ernte:amn feldherr:amn feuer:amn gelehrte:amn haendler:amn heirat:amn krank:amn lost:amn revolt:amn seuche:amn soeldner:amn thron:amn triumph:amn ueberfall:amn unrest:amn',
  na:'conq:amn denker:amn erbstreit:amn ernte:amn feldherr:amn feuer:amn gelehrte:amn haendler:amn heirat:mn krank:mn lost:amn revolt:amn seuche:amn soeldner:amn thron:amn triumph:amn ueberfall:amn unrest:amn',
  afrika:'erbstreit:amn gelehrte:amn haendler:amn heirat:n krank:amn thron:amn',
  china:'erbstreit:n gelehrte:mn haendler:mn heirat:n krank:mn thron:mn',
  indien:'erbstreit:mn gelehrte:mn haendler:mn heirat:mn krank:mn thron:mn',
  japan:'erbstreit:amn gelehrte:am haendler:amn heirat:mn krank:amn thron:amn',
  meso:'erbstreit:amn gelehrte:am haendler:amn heirat:mn krank:amn thron:amn',
  nord:'erbstreit:amn gelehrte:amn haendler:amn heirat:am krank:amn thron:amn',
  orient:'erbstreit:amn gelehrte:amn haendler:amn krank:amn thron:amn',
  steppe:'erbstreit:amn gelehrte:amn haendler:mn heirat:amn krank:mn thron:amn'};
// v507: zweites Paket je Raum (Kriegs-, Land- und Volksereignisse; Auswahl dev/pc/wahl65.py)
const KV_LISTE={afrika:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:amn soeldner:amn ueberfall:amn unrest:amn denker:amn feuer:amn triumph:amn heirat:am',
  china:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:amn soeldner:an ueberfall:amn unrest:amn denker:amn feuer:amn triumph:amn erbstreit:m heirat:m',
  indien:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:amn soeldner:amn ueberfall:amn unrest:amn denker:amn feuer:amn triumph:amn',
  japan:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:am soeldner:mn ueberfall:am unrest:am denker:amn feuer:amn triumph:amn gelehrte:n heirat:a',
  meso:'conq:amn ernte:mn lost:mn seuche:mn soeldner:n unrest:amn denker:n feuer:amn triumph:amn gelehrte:n heirat:a',
  nord:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:amn soeldner:amn ueberfall:am unrest:am denker:amn feuer:amn triumph:amn heirat:n',
  orient:'conq:amn ernte:amn feldherr:amn lost:amn revolt:amn seuche:amn soeldner:amn ueberfall:amn unrest:amn denker:amn feuer:amn triumph:amn heirat:amn',
  steppe:'conq:mn ernte:mn feldherr:amn lost:amn revolt:mn seuche:mn soeldner:amn ueberfall:n unrest:mn denker:amn feuer:amn triumph:amn krank:a'};
for(const[q,L]of[['pk_ku_',KU_LISTE],['pk_kv_',KV_LISTE]])for(const r in L)PKREG[q+r]=L[r].split(' ').flatMap(x=>{const[e,z]=x.split(':');return[...z].map(q=>`ev_${e}_${r}_${q}1`);});
// 31.12.: gemalte Seiten zu Belagerung und Reiterlist (belBild in 119)
PKREG.pk_belag3=['ausfall','ausfall_wehr','mine','mine_einsturz','uebergabe','uebergabe_rat','doppelring','scheinflucht'].flatMap(m=>['a1','m1','n1','nap','orient_m1','ostasien_m1','indien_m1'].filter(s=>m!=='scheinflucht'||s!=='nap').map(s=>`ev_${m}_${s}`));
// 31.12.: Seegebiete, Flüsse, Geistesblitze (belKopf in 119)
PKREG.pk_see='seeherrschaft:m1,n1,nap,orient_m1,ostasien_m1,indien_m1 seesperre:m1,n1,nap,orient_m1,ostasien_m1 flusshandel:a1,m1,n1,nap,orient_m1,ostasien_m1,indien_m1 geistesblitz:a1,m1,n1,nap,orient_m1,ostasien_m1'.split(' ').flatMap(x=>{const[m,L]=x.split(':');return L.split(',').map(s=>`ev_${m}_${s}`);});
const PKOF={},PKU={},PKST={};for(const p in PKREG)for(const n of PKREG[p])PKOF[n]=p;
try{Object.assign(IMGLIB,{"ev_gegenkoenig":["a1","m1","n1"],"ev_grenzmark":["a1","m1","n1"],"ev_putsch":["m1","n1"],"ev_statthalterkrone":["a1","m1","n1"],"ev_triumph":["a1","m1","n1"],"ev_zeitenwende":["x1"],"vm_aegyptisch":["x1"],"vm_afrikanisch":["x1"],"vm_arabisch":["x1"],"vm_berber":["x1"],"vm_britisch":["x1"],"vm_chinesisch":["x1"],"vm_germanisch":["x1"],"vm_griechisch":["x1"],"vm_iberisch":["x1"],"vm_indisch":["x1"],"vm_kaukasisch":["x1"],"vm_keltisch":["x1"],"vm_latein":["x1"],"vm_nordisch":["x1"],"vm_persisch":["x1"],"vm_punisch":["x1"],"vm_semitisch":["x1"],"vm_slawisch":["x1"],"vm_steppe":["x1"],"vm_thrakisch":["x1"]});}catch(e){}
Object.assign(IMGLIB,{ev_glaubensbund:['x1'],ev_glaubenswelle:['x1'],ev_hausgesetz:['x1'],ev_soeldner_meuterei:['x1'],ev_westfalen:['x1'],war_feldzug:['x1'],war_soeldner:['a1','m1','n1'],war_musterung:['a1','m1','n1'],war_triumph:['a1','m1','n1'],war_frieden:['a1','m1','n1'],war_tross:['x1']});
// Bild aus einem neuen Paket, solange es noch lädt ein vorhandenes Ersatzbild
function heroOr(k,alt,seed){try{if(heroImg(k,seed,false))return heroHtml(k,seed,false);}catch(e){}return alt?heroHtml(alt,seed,false):'';}
setTimeout(()=>{try{pkLoad('pk_neu');}catch(e){}},6000);setTimeout(()=>{try{pkLoad('pk_glaube');}catch(e){}},7500);
for(const n in PKOF){const m=n.match(/^(.+)_([amnx]\d)$/);if(!m)continue;const L=IMGLIB[m[1]]||(IMGLIB[m[1]]=[]);if(!L.includes(m[2]))L.push(m[2]);}
function pkB64(s){const b=atob(s.slice(s.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:'image/webp'}));}
function pkLoad(p){if(PKST[p])return PKST[p];return PKST[p]=fetch(`img/${p}.json`).then(r=>r.ok?r.json():{}).then(d=>{for(const k in d){try{PKU[k]=pkB64(d[k]);}catch(e){}}try{if(typeof PIC!=='undefined'&&PIC.pkUnits)PIC.pkUnits(p);}catch(e){}try{document.querySelectorAll('[data-sys]').forEach(e=>{const u=PKU[e.dataset.sys];if(u){e.style.backgroundImage=PB.fix(`url('${u}')`);e.hidden=false;e.removeAttribute('data-sys');}});}catch(e){}if(p==='pk_hof')try{document.querySelectorAll('[data-hof]').forEach(e=>{const u=PKU[e.dataset.hof];if(u)e.outerHTML=`<img class="hofpic" src="${u}" alt="">`;});}catch(e){}if(p==='pk_kt')try{document.querySelectorAll('img[data-kt]').forEach(i=>{const u=PKU['kt_'+i.dataset.kt];if(u)i.src=u;});}catch(e){}return true;}).catch(e=>{delete PKST[p];return false;});}
function pkUrl(n){if(PKU[n])return PKU[n];if(PKOF[n])pkLoad(PKOF[n]);return null;}
function pkOk(n){return!PKOF[n]||!!PKU[n];}
// Vorladen beim Spielstart: Reich und Schlachten sofort, regionale Pakete gestaffelt
function pkPreload(){try{setTimeout(()=>pkLoad('pk_reich'),8000);setTimeout(()=>pkLoad('pk_schlacht'),14000);setTimeout(()=>pkLoad('pk_tk'),20000);setTimeout(()=>pkLoad('pk_n1'),3000);setTimeout(()=>pkLoad('pk_n2'),10000);try{setTimeout(()=>{if(S&&S.scen&&S.scen.id==='wikinger')pkLoad('pk_vk');pkLoad('pk_vk2');},1500);}catch(e){};setTimeout(()=>['pk_regional','pk_asien','pk_amerika'].forEach((p,i)=>setTimeout(()=>pkLoad(p),i*5000)),22000);}catch(e){}}
// Kulturgruppe für Schlachtbilder (Ort der Schlacht)
function battleGrp(pi){try{const P=S.prov[pi],d=PROV_DEF[pi],c=P.cul||facCul(P.owner),e=ep();
  const M={chinesisch:'china',japanisch:'japan',koreanisch:'korea',suedostasiatisch:'sea',indisch:'indien',steppe:'steppe',persisch:'pers',arabisch:'orient',semitisch:'orient',aegyptisch:'orient',berber:'orient',kaukasisch:'orient',afrikanisch:'afrika',habescha:'afrika'};
  if(c==='indigen')return d.lat>8?'meso':'anden';if(c==='griechisch'&&e>=1&&e<=2)return'byz';return M[c]||null;}catch(e){return null;}}
function battleKey(win,pi){const b=win?'battle_win':'battle_lose',g=battleGrp(pi);return g&&heroImg(b+'_'+g,0,false)?b+'_'+g:b;}
// Ereignisbilder aus den Paketen, sobald geladen; sonst das bisherige Bild
const EVIMG={welt_fam:'hunger',welt_ind:'crisis',welt_zorn:'crisis',welt_fin:'crisis',bankrott:'wi_ev_bankrott',thronstreit:'ruler_death',hb_timkat:'hb_ev_timkat',hb_buna:'hb_ev_kaffee',hb_debre_bizen:'hb_ev_debrebizen',hb_bahr_negash:'hb_ev_debarwa',hb_zemene:'hb_ev_zemene',hb_kosmas:'hb_ev_adulis',shogun:'oa_jp_ruler',amk_pox:'av_ev_seuchenwelle',am_pocken:'av_ev_seuchenwelle',am_fremde:'av_ev_ankunft',am_frieden:'av_ev_rat',am_bison:'av_ev_pferde'};
function evKey(E){const k=EVIMG[E.id];return k&&heroImg(k,0,false)?k:null;}
function eraOf(e){return e<=1?'a':e===2?'m':'n';}
// Variante zufällig, aber stabil für denselben Anlass (seed)
// v466: Bilder mit grob falscher Zeit (Fachwerk und Barock in der Antike, Flugzeug am Himmel) ruhen, bis der PC Ersatz gemalt hat. Nach dem Einbau der neuen Bilder hier austragen.
const BILD_AUS=new Set([]);
// Diese Ereignisse haben je Kulturraum und Zeit eigene Bilder; solange sie nicht geladen sind, gilt das allgemeine
const KUL_REG={cn:'china',in:'indien',jp:'japan',af:'afrika',stp:'steppe',or:'orient',meso:'meso',and:'meso',ko:'korea',sea:'sea',na:'na'};
function kulRaum(f,z){const c=facCul(f),r=c==='indigen'||c==='steppe'?techRegion(f):TREG_CUL[c]||'eu';
  if(r==='eu')return['keltisch','germanisch','nordisch','britisch','slawisch'].includes(c)&&(z==='a'||c==='nordisch')?'nord':null;
  if(r==='meso'&&z==='n'||r==='and'&&z!=='n')return null;   // Pyramiden nur in Mesoamerika, Andendorf nur in den Anden
  if(z==='a'&&(c==='aegyptisch'||c==='berber')||z!=='a'&&c==='habescha')return null;
  return KUL_REG[r]||null;}
function kulKey(key){try{if(!/^ev_[a-z]+$/.test(key))return key;const z=eraOf(ep()),g=kulRaum(S.player,z),n=g&&`${key}_${g}_${z}1`;if(n&&PKOF[n]&&pkUrl(n))return`${key}_${g}`;}catch(e){}return key;}
// Hofseite in der Antike: Szene aus dem eigenen Kulturraum; ohne passende das bisherige Bild
const HOF_SZENE={orient:1,med:2,nord:3,indien:4};
function hofBg(alt){try{const c=facCul(S.player),i=eraOf(ep())==='a'&&c!=='aegyptisch'&&c!=='berber'&&HOF_SZENE[CUL_GRP[c]],n=`hof_szene_a${i}`;if(i&&PKOF[n])return pkUrl(n)||alt;}catch(e){}return alt;}
function heroImg(key,seed,fallback){key=kulKey(key);{const z=nzBild(key,seed);if(z)return z;}const era=eraOf(ep()),va0=(IMGLIB[key]||[]).filter(v=>(v[0]===era||v[0]==='x')&&!BILD_AUS.has(key+'_'+v)),ve=va0.filter(v=>v[0]===era),va=ve.length&&ve.some(v=>pkOk(key+'_'+v))?ve:va0,vs=va.filter(v=>pkOk(key+'_'+v));if(vs.length<va.length)va.forEach(v=>{if(!pkOk(key+'_'+v))pkUrl(key+'_'+v);});if(!vs.length)return fallback?`img/ep_${ep()}.webp`:null;
  let h=2166136261;const str=String(seed==null?Math.random():seed);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}const nm=`${key}_${vs[(h>>>0)%vs.length]}`;return PKU[nm]||`img/${nm}.webp`;}
function picMsg(key,title,txt,then){showModal(`${heroHtml(key,S?S.turn:0,true)}<h2>${esc(title)}</h2><p>${esc(txt)}</p>`,[{label:'Weiter',cls:'primary',fn:()=>{if(then)then();}}]);}
function heroHtml(key,seed,fallback){const u=heroImg(key,seed,fallback);return u?`<div class="ephero evhero" style="background-image:url('${u}')"></div>`:'';}
// 26.12.: Hintergrund der großen Seiten aus dem eigenen Kulturraum (nur vorhandene gemalte Bilder); sonst das bisherige Bild
function weltBg(alt,wissen){try{if(!S||!S.fac[S.player])return alt;const f=S.player,r=techRegion(f),e=ep(),h=facCul(f)==='habescha',Q={cn:['vg_jin_s_1','vg_jin_s_1','vg_song_2','vg_ming_3','vg_qing_4'],jp:['vg_yamato_1','vg_yamato_1','vg_heian_2','vg_hosokawa_3','vg_tokugawa_4'],ko:['vg_goguryeo_1','vg_goguryeo_1','vg_goryeo_2','vg_joseon_3','vg_joseon_3'],in:[0,0,0,'vg_mogulreich_3','vg_mogulreich_3'],or:wissen?[0,0,'weisheit_ar','weisheit_ar','weisheit_ar']:[0,0,0,/osman/.test(f)&&'vg_osmanen_3',/osman/.test(f)&&'vg_osmanen_3'],af:h?Array(5).fill('hb_ev_debrebizen'):[],stp:[0,0,'oa_mn_ev_kurultai','oa_mn_ev_kurultai','vg_nyuan_3'],sea:['oa_sa_ev_wasserbau','oa_sa_ev_wasserbau','vg_khmer_2','vg_ayutthaya_3','vg_ayutthaya_3'],meso:Array(5).fill(/maya/.test(f)?'vg_maya_3':'vg_azteken_3'),and:Array(5).fill(wissen?'am_quipu':'vg_inka_3'),na:Array(5).fill('hau_ratsfeuer')}[r],k=Q&&Q[e];
  if(!k)return alt;const n=k+'_x1';if(pkOk(n)||PKU[n])return PKU[n]||`img/${n}.webp`;return pkUrl(n)||alt;}catch(x){return alt;}}
function evImg(k,seed){return k==='siege'?heroImg('siege',seed,true):heroImg('ev_'+k,seed,true);}
function newsText(n){const d=PROV_DEF[n.pi],c=esc(d.city||d.name),pn=esc(d.name),by=n.by&&FACTIONS[n.by]?esc(FACTIONS[n.by].name):'';
  if(n.k==='unrest')return{eb:'Meldung · Aufruhr',t:`Unruhen in ${c}`,p:`In ${pn} gärt es. Händler verrammeln ihre Läden, auf den Plätzen sammeln sich Menschen und verfluchen die Statthalter. Bleibt die Lage so, sagt sich der Ort in der nächsten Runde los.`,tone:'bad'};
  if(n.k==='revolt')return{eb:'Meldung · Aufstand',t:`${c} hat sich erhoben`,p:`Aufständische haben die Garnison von ${pn} vertrieben und die Tore geschlossen. Der Ort ist jetzt frei. Mit einem Heer kannst du ihn zurückholen, doch die Bürger werden sich daran erinnern.`,tone:'bad'};
  if(n.k==='lost')return{eb:'Meldung · Verlust',t:`${c} ist gefallen`,p:`${pn} ist an ${by||'den Feind'} gefallen. Rauch steht über den Dächern, Flüchtlinge ziehen mit ihrer Habe über die Straßen. Die Bauten der Stadt haben Schaden genommen.`,tone:'bad'};
  if(n.k==='siege')return{eb:'Meldung · Belagerung',t:`${c} wird belagert`,p:`${by||'Ein Feind'} hat ${pn} eingeschlossen. Jede Runde schwindet die Garnison. Schick ein Heer, um die Belagerung zu brechen, sonst ergibt sich die Stadt.`,tone:'bad'};
  if(n.k==='lvl'){const l=lvlOf(n.pi);return{eb:'Meldung · Wachstum',t:`${c} ist jetzt ${LVL_ART[l]||'ein'} ${LVLN[l]}`,p:`Neue Viertel, Werkstätten und Märkte: ${pn} ist gewachsen. Mehr Bürger zahlen Steuern, und neue Gebäude sind möglich. Die Siedlung braucht jetzt aber auch mehr Waren.`,tone:'good'};}
  if(n.k==='conq')return{eb:'Meldung · Eroberung',t:`${c} gehört dir`,p:`Deine Truppen ziehen in ${pn} ein. Die Bürger beobachten die neuen Herren mit Misstrauen. In den ersten Runden ist mit Unruhe zu rechnen.`,tone:'good'};
  return{eb:'Meldung',t:pn,p:'',tone:'info'};}
// v362: mehrere gleiche Meldungen einer Runde in einem Fenster statt acht nacheinander; Antippen führt zum Ort
const NEWS_BUND={lvl:[2,'Meldung · Wachstum',n=>`${n} Orte sind gewachsen`,'Neue Viertel, Werkstätten und Märkte: Mehr Bürger zahlen Steuern, und neue Gebäude sind möglich.','good'],lost:[3,'Meldung · Verlust',n=>`${n} Orte sind gefallen`,'Rauch steht über den Dächern, Flüchtlinge ziehen mit ihrer Habe über die Straßen.','bad'],revolt:[3,'Meldung · Aufstand',n=>`${n} Orte haben sich erhoben`,'Aufständische haben die Garnisonen vertrieben. Mit einem Heer kannst du die Orte zurückholen.','bad'],unrest:[3,'Meldung · Aufruhr',n=>`Unruhen in ${n} Orte`,'Es gärt. Bleibt die Lage so, sagen sich diese Orte in der nächsten Runde los. Ein Heer vor Ort, ein Fest oder niedrigere Steuern helfen.','bad']};
function showNewsBund(k,done){const D=NEWS_BUND[k];if(!D)return false;const L=NEWS.filter(n=>n.f===S.player&&n.k===k);if(L.length<D[0])return false;
  for(const n of L)NEWS.splice(NEWS.indexOf(n),1);const row=n=>{const d=PROV_DEF[n.pi],by=n.by&&FACTIONS[n.by]?FACTIONS[n.by].name:'';return k==='lvl'?LVLN[lvlOf(n.pi)]:k==='unrest'?'Ordnung '+fmtNum(provOrder(n.pi)):by?'an '+by:'jetzt frei';};
  showModal(`<div class="ephero evhero" style="background-image:url('${evImg(k,S.turn+'_'+L[0].pi)}')"></div><p class="eyebrow" style="margin:0 0 6px">${D[1]}</p><h2>${D[2](L.length)}</h2><p>${D[3]}</p><div class="list nbund" style="margin-top:12px">${L.map(n=>`<button class="rcard" type="button" data-nb="${n.pi}"><b>${esc(PROV_DEF[n.pi].city||PROV_DEF[n.pi].name)}</b><small>${esc(row(n))}</small></button>`).join('')}</div>`,[{label:'Weiter',cls:'primary',fn:()=>showProvNews(done)}]);
  document.querySelectorAll('#dialog [data-nb]').forEach(b=>b.onclick=()=>{const pi=+b.dataset.nb;closeModal();focusProv(pi,6);UI.sel=pi;UI.mode='prov';UI.army=null;refresh();showProvNews(done);});AUDIO.sfx(D[4]==='good'?'win':'horn');return true;}
function showProvNews(done){const i=NEWS.findIndex(n=>n.f===S.player);if(i<0){done();return;}if(showNewsBund(NEWS[i].k,done))return;const n=NEWS.splice(i,1)[0],T=newsText(n),pi=n.pi,P=S.prov[pi],next=()=>showProvNews(done);
  let extra='';const btns=[];
  if(n.k==='unrest'&&P.owner===S.player){const neg=orderParts(pi).filter(p=>p[1]<0).sort((a,b)=>a[1]-b[1]).slice(0,4);
    extra=`<div class="evstat"><span>Ordnung <b class="ord-neg">${fmtNum(provOrder(pi))}</b></span>${neg.map(p=>`<span>${esc(p[0])} <b>${fmtNum(p[1])}</b></span>`).join('')}</div><p class="note">Abhilfe: ein Heer in den Ort schicken, ${FEST_N[ep()]} veranstalten oder die Steuern senken.</p>`;
    const fc=festCost(pi);if(!festOn(P)&&!(P.festCd>S.turn)&&S.fac[S.player].gold>=fc)btns.push({label:`${FEST_N[ep()]} · ${fc} Gold`,cls:'primary',fn:()=>{holdFest(pi);AUDIO.sfx('click');refresh();next();}});}
  if(n.k==='conq'&&P.owner===S.player)extra=`<div class="evstat"><span>Ordnung <b class="${provOrder(pi)<0?'ord-neg':'ord-pos'}">${fmtNum(provOrder(pi))}</b></span><span>Garnison <b>${P.gar}/${garMax(pi)}</b></span></div>`;
  btns.push({label:'Zum Ort',fn:()=>{focusProv(pi,6);UI.sel=pi;UI.mode='prov';UI.army=null;refresh();next();}});
  btns.push({label:'Weiter',fn:next});
  showModal(`<div class="ephero evhero" style="background-image:url('${evImg(n.k,S.turn+'_'+pi)}')"></div><p class="eyebrow" style="margin:0 0 6px">${T.eb}</p><h2>${T.t}</h2><p class="sub">${esc(PROV_DEF[pi].name)} · ${fmtYear(S.year)}</p><p>${T.p}</p>${extra}`,btns);
  AUDIO.sfx(T.tone==='good'?'win':'horn');}
