/* ===================== GEGNER MIT CHARAKTER (v449): Wesenszüge, Gedächtnis, Stimmung =====================
   Kein eigenes KI-System: Wesenszüge und Erinnerungen sind kleine Zuschläge in den vorhandenen Formeln (warMood, aiEval, tradeEval, grollRound, aiFaction).
   Je Reich S.wes[f]={p:Volk,z:[a,b],r:Herrscher}, S.wg[f]=[{x,k,t,v,o}] (wer hat uns was getan, v verblasst). Nur für KI-Reiche, in Geschichten aus. */
const WESEN_AN=true;let WESEN_MESS=null;// WESEN_MESS: nur für Messläufe (true/false übersteuert den Schalter)
const wesAn=()=>!!S&&!S.scen&&(WESEN_MESS==null?WESEN_AN:WESEN_MESS);
// kr Kriegsneigung (Schwelle 1,8) · ch Entschlusskraft (×) · need nötige Übermacht im Feld · fr Friedensbereitschaft (Schwelle 1) · bu Bündnis (Schwelle 2,5) · bz ab welcher Beziehung sie ein Bündnis suchen · ha Handel (Schwelle 2) · gr Groll (×) · ruf ab welcher Beziehung sie einem Hilferuf folgen
const WESEN={
  rach:{n:'rachsüchtig',gr:1.25,fr:-.3},
  vors:{n:'vorsichtig',kr:-.35,ch:.7,need:.15,fr:.3},
  hand:{n:'händlerisch',kr:-.15,ch:.85,fr:.2,ha:1.5},
  treu:{n:'vertragstreu',kr:-.1,bu:.6,bz:-5,ruf:5},
  erob:{n:'eroberungslustig',kr:.4,ch:1.5,need:-.1,fr:-.4},
  fromm:{n:'fromm'},
  stolz:{n:'stolz',gr:1.15,fr:-.5,bu:-.3},
  opp:{n:'opportunistisch',bu:-.2,ruf:35},
  fried:{n:'friedliebend',kr:-.5,ch:.5,fr:.6,bu:.2},
  bund:{n:'bündnisfreudig',bu:1.1,bz:-8,ruf:10},
  miss:{n:'misstrauisch',bu:-1,bz:10,ha:-.8},
  gier:{n:'habgierig',ch:1.15}};
const WES_FEIND={erob:['fried','vors'],fried:['erob','rach'],vors:['erob'],bund:['miss'],miss:['bund'],treu:['opp'],opp:['treu'],rach:['fried']};
// Große Reiche nach ihrem geschichtlichen Ruf; ein Eintrag mit nur einem Zug bekommt den zweiten aus der Saat, alle übrigen beide
const WES_VOLK={rom:'stolz erob',karthago:'hand rach',makedonien:'stolz erob',gallier:'stolz gier',arverner:'stolz bund',samniten:'rach stolz',syrakus:'opp hand',massilia:'hand treu',epirus:'erob opp',athen:'stolz bund',sparta:'stolz vors',odrysen:'opp gier',keltiberer:'stolz rach',etrusker:'fromm vors',tarent:'hand bund',ptolemaeer:'hand vors',seleukiden:'stolz miss',pergamon:'bund hand',bithynien:'opp vors',pontus:'opp miss',illyrer:'gier opp',dakier:'gier stolz',numider:'opp bund',lusitaner:'rach treu',belger:'stolz rach',boier:'gier erob',
  germanen:'gier stolz',briten:'stolz miss',westrom:'stolz vors',ostrom:'fromm miss',westgoten:'opp erob',ostgoten:'opp bund',vandalen:'gier erob',franken:'erob opp',langobarden:'gier miss',hunnen:'gier erob',burgunder:'bund treu',sassaniden:'stolz fromm',
  byzanz:'fromm miss',rhomaeer:'fromm opp',bulgaren:'rach stolz',cordoba:'hand stolz',almohaden:'fromm erob',almoraviden:'fromm erob',frankreich:'stolz opp',hrr:'fromm stolz',kirchenstaat:'fromm bund',angelsachsen:'fromm treu',asturien:'fromm rach',kiewer_rus:'hand opp',wikinger:'gier erob',skandinavier:'gier hand',italien_staaten:'hand opp',venedig:'hand opp',serbien:'stolz rach',granada:'vors hand',marokko:'stolz hand',abbasiden:'fromm hand',fatimiden:'fromm hand',seldschuken:'erob fromm',mongolen:'erob rach',chasaren:'hand opp',ungarn:'gier stolz',mamluken:'stolz fromm',
  frankreich_nz:'stolz erob',habsburg:'fromm bund',brandenburg:'opp erob',england:'hand miss',kastilien:'fromm erob',portugal:'hand fromm',moskau_gf:'miss erob',schweden:'erob fromm',osmanen:'erob stolz',polen:'stolz treu',niederlande:'hand fried',safawiden:'fromm stolz',daenemark:'stolz hand',
  frankreich_kaiser:'erob stolz',oesterreich:'bund vors',preussen:'stolz opp',grossbritannien:'hand miss',spanien:'fromm stolz',russland:'erob miss',usa:'hand opp',
  araber:'fromm erob',aksum:'fromm hand',ghana:'hand vors',mali:'hand fromm',songhai:'erob hand',swahili:'hand fried',aethiopien:'fromm stolz',
  qin:'erob rach',chu:'stolz miss',qi:'hand fried',zhao:'miss rach',han_r:'stolz bund',tang:'stolz bund',song:'hand fried',ming:'stolz vors',qing:'stolz erob',xiongnu:'gier opp',rouran:'gier rach',nwei:'erob fromm',jin_s:'vors stolz',liao:'gier stolz',xixia:'opp fromm',jurchen:'erob gier',nyuan:'rach gier',gojoseon:'stolz miss',goguryeo:'stolz erob',baekje:'bund hand',silla:'opp bund',goryeo:'fromm vors',joseon:'treu vors',yamato:'stolz bund',heian:'fried fromm',shogunat:'stolz miss',tokugawa:'miss vors',
  funan:'hand fried',srivijaya:'hand bund',khmer:'fromm erob',daiviet:'stolz rach',pagan:'fromm fried',ayutthaya:'opp hand',taungoo:'erob stolz',malakka_s:'hand fromm',
  azteken:'erob fromm',inka:'erob treu',maya:'fromm rach',tarasken:'miss stolz',mapuche:'stolz rach',irokesen_v:'bund treu',komantschen:'gier opp',muisca:'hand fried',mogulreich:'erob stolz',vijayanagara:'fromm stolz',marathen:'rach gier'};
const WES_KULTUR={steppe:['gier','erob','opp','rach']};
const WES_HERR={kriegerisch:'erob',kaufmann:'hand',gerecht:'treu',weise:'vors',volksnah:'fried',prunk:'stolz',grausam:'rach',traege:'vors'};
function wesHash(t){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296;}
function wesPass(a,b){return a!==b&&!(WES_FEIND[a]||[]).includes(b)&&!(WES_FEIND[b]||[]).includes(a);}
function wesZug(f){if(!S||!S.fac[f]||f==='horde'||f==='frei')return[];const p=facPid(f),M=S.wes||(S.wes={});let W=M[f];if(W&&W.p===p)return W.z;
  if(S.wesS==null)S.wesS=Math.floor(Math.random()*1e9);const K=Object.keys(WESEN),r=n=>wesHash(S.wesS+'|'+f+'|'+p+'|'+n),z=(WES_VOLK[p]||'').split(' ').filter(k=>WESEN[k]);
  if(!z.length){const L=WES_KULTUR[facCul(f)]||K;z.push(L[Math.floor(r(1)*L.length)]);}if(z.length<2){const L=K.filter(k=>wesPass(z[0],k));z.push(L[Math.floor(r(2)*L.length)]);}
  const D=S.fac[f].dyn;M[f]={p,z,r:D&&D.ruler?D.ruler.id:null};return z;}
const wesWirkt=f=>wesAn()&&!isHumanP(f)&&f!=='horde'&&f!=='frei'&&!!S.fac[f];
const wesHat=(f,k)=>wesWirkt(f)&&wesZug(f).includes(k);
function wesSum(f,k){if(!wesWirkt(f))return 0;let s=0;for(const z of wesZug(f))s+=WESEN[z][k]||0;return s;}
function wesMul(f,k){if(!wesWirkt(f))return 1;let s=1;for(const z of wesZug(f))s*=WESEN[z][k]||1;return s;}
// Kriegsneigung von f gegen e: fester Teil, Lage und Erinnerung, zusammen höchstens ±0,9, gegen den Spieler höchstens +0,4 (Schwelle der KI: 1,8)
function wesKrieg(f,e,cb){if(!wesWirkt(f))return 0;let v=wesSum(f,'kr');const d=dip(f,e);
  if(wesHat(f,'rach')&&cb)v+=.35;if(wesHat(f,'hand')&&d.trade)v-=.4;if(wesHat(f,'treu')&&d.trade)v-=.3;
  if(wesHat(f,'fromm')){const a=facRel(f),b=facRel(e);if(a&&b)v+=a===b?-.35:.3;}
  if(wesHat(f,'opp'))v+=rivals(e).some(x=>x!==f&&atWar(e,x))||wwOf(e)>=40?.45:-.25;
  if(wesHat(f,'gier'))v+=S.fac[e].gold>S.fac[f].gold*1.5&&S.fac[e].gold>200?.35:0;
  if(wesHat(f,'miss')&&facPower(e)>facPower(f))v+=.25;if(wesHat(f,'stolz')&&provsOf(e).length>provsOf(f).length)v+=.25;
  return clamp(v-clamp(.4*wgWert(f,e),-.6,.6),-.9,isHumanP(e)?.4:.9);}
function wesFrieden(f,e,o={}){if(!wesWirkt(f))return 0;return clamp(wesSum(f,'fr')+(wesHat(f,'gier')?((o.gold||0)/160+(o.pay||0)/16):0)+clamp(.3*wgWert(f,e),-.5,.5),-1.1,1.5);}
function wesBund(f,e){if(!wesWirkt(f))return 0;let v=wesSum(f,'bu')+clamp(.8*wgWert(f,e),-1.5,1.2);if(wesHat(f,'fromm')){const a=facRel(f),b=facRel(e);if(a&&b)v+=a===b?.6:-.5;}return v;}
// Beziehung, ab der ein Verbündeter dem Ruf in den Krieg folgt (sonst 20)
function wesRuf(f){if(!wesWirkt(f))return 20;const L=wesZug(f).map(z=>WESEN[z].ruf).filter(x=>x!=null);return L.length?L.reduce((a,b)=>a+b,0)/L.length:20;}
// ---- Gedächtnis: vier Dinge, die ein Reich nicht so schnell vergisst ----
const WG={bruch:[-1,'bad'],raub:[-.8,'bad'],hilfe:[1,'good'],gnade:[.8,'good']};
function wgAdd(f,x,k,o){if(!wesAn()||f===x||isHumanP(f)||!S.fac[f]||!S.fac[x]||[f,x].some(y=>y==='horde'||y==='frei'))return;const M=S.wg||(S.wg={}),L=M[f]||(M[f]=[]);let e=L.find(q=>q.x===x&&q.k===k);
  if(e){e.v=Math.min(1.5,e.v*.5+1);e.t=S.turn;if(o!=null)e.o=o;}else L.push({x,k,t:S.turn,v:1,o:o==null?null:o});if(L.length>8){L.sort((a,b)=>b.v-a.v);L.length=8;}}
function wgVon(f,x){return wesAn()&&S.wg&&S.wg[f]?S.wg[f].filter(e=>e.x===x).sort((a,b)=>b.v-a.v):[];}
function wgWert(f,x){let s=0;for(const e of wgVon(f,x))s+=WG[e.k][0]*e.v;return s;}
function wgSatz(e){const alt=e.v<.5,st=e.o!=null&&PROV_DEF[e.o]?PROV_DEF[e.o].city||PROV_DEF[e.o].name:'';return{bruch:alt?'Dein Wortbruch verblasst langsam.':'Du hast dein Wort gebrochen. Das ist nicht vergessen.',raub:alt?`Der Verlust von ${st} schmerzt kaum noch.`:`Du hast ihnen ${st} genommen.`,hilfe:alt?'Deine Hilfe im Krieg ist lange her.':'Du hast ihnen im Krieg beigestanden.',gnade:alt?'Dein milder Frieden gerät in Vergessenheit.':'Du hast sie nach dem Sieg geschont.'}[e.k];}
// Großzügiger Frieden: Der klare Sieger verlangt nichts. Geprüft eine Runde später, weil Land, Tribut und Unterwerfung erst nach dem Friedensschluss übergeben werden
{const _mp=makePeace;makePeace=function(a,b,t){let ws=0;try{ws=warScore(a,b);}catch(e){}const r=_mp.apply(this,arguments);try{if(wesAn()&&Math.abs(ws)>=20&&!atWar(a,b)){const W=ws>0?a:b,L=ws>0?b:a;if(!(t&&(t.gold&&t.gold.to===W||t.trib&&t.trib.to===W)))dip(a,b).gn={W,L,t:S.turn,p:provsOf(L)};}}catch(e){console.warn('Gnade',e);}return r;};}
function wesRunde(){if(!wesAn())return;const me=S.player;
  for(const k in S.dip){const d=S.dip[k],G=d.gn;if(!G)continue;delete d.gn;if(d.st!=='war'&&!d.vas&&!(d.trib&&d.trib.to===G.W)&&alive(G.L)&&!G.p.some(i=>S.prov[i].owner===G.W))wgAdd(G.L,G.W,'gnade');}
  for(const f in S.wg||{}){if(!alive(f)){delete S.wg[f];continue;}const ra=wesHat(f,'rach');S.wg[f]=S.wg[f].filter(e=>{e.v*=ra&&WG[e.k][0]<0?.985:.97;return e.v>=.15&&alive(e.x)&&!(e.k==='raub'&&S.prov[e.o]&&S.prov[e.o].owner===f);});if(!S.wg[f].length)delete S.wg[f];}
  // Neuer Herrscher, neuer Ton: der zweite Wesenszug kann sich ändern, der erste gehört zum Volk
  for(const f of PLAYABLE){if(!wesWirkt(f)||!alive(f))continue;const z=wesZug(f),W=S.wes[f],D=S.fac[f].dyn,R=D&&D.ruler;if(!R)continue;if(W.r==null){W.r=R.id;continue;}if(W.r===R.id)continue;W.r=R.id;if(Math.random()>.45)continue;
    let n=(R.tr||[]).map(t=>WES_HERR[t]).find(k=>k&&k!==z[1]&&wesPass(z[0],k));if(!n){const L=Object.keys(WESEN).filter(k=>k!==z[1]&&wesPass(z[0],k));n=L[Math.floor(Math.random()*L.length)];}
    const alt=z[1];W.z=[z[0],n];if(!S.mp&&knows(f)&&nearRealm(f,me))addLog(`${R.n} herrscht nun über ${FACTIONS[f].name}. Der Hof gilt als ${WESEN[n].n}, nicht mehr als ${WESEN[alt].n}.`,true,'info');}
  if(!S.mp)try{wesWarnen();}catch(e){console.warn('Vorwarnung',e);}}
{const _n=newRound;newRound=function(){const r=_n.apply(this,arguments);try{wesRunde();}catch(e){console.warn('Wesen',e);}return r;};}
// ---- Stimmung: liest dieselben Werte, mit denen die KI entscheidet ----
// Darf f in diesem Zug überhaupt Krieg gegen e beginnen? (Bedingungen aus aiDiplomacy)
function wesDarf(f,e){const d=dip(f,e);if(d.st!=='peace'||d.truce>0||d.nap>S.turn||S.turn<4||wwOf(f)>=50||!sharesBorder(f,e)||relation(f,e)>=15)return false;if(isHumanP(e)&&(S.turn<8||scenShield()))return false;return rivals(f).filter(x=>atWar(f,x)).length<2;}
// Kriegswert; gegen den Spieler zählt auch die Bremse für Kriege aus Groll
function wesLust(f,e){if(!wesDarf(f,e))return 0;const sc=warMood(f,e);if(e===S.player&&!S.mp&&sc>1.8&&sc-grollWar(f,e,cbOf(f,e).length>0)<=1.8&&(pk1Busy(f)||pk1Cap()))return 1.5;return sc;}
// Nächstes Angriffsziel: gleiche Rechnung wie aiFaction, ohne den Zufallsanteil und mit 13 % Vorgriff, weil die KI vor dem Marsch noch aushebt. nur = nur Orte des Reichs e; frei = auch ohne ausreichende Übermacht
function wesZiel(f,e,frei){if(!frei&&(isHumanP(e)&&shielded()||pk1Stop(f)))return null;let best=null,bv=-1;
  for(const a of S.armies){if(a.f!==f||!a.units.length||a.boat||a.hold>=S.turn||a.camp!=null||a.st==='belagern'&&siegeAt(a.sieg))continue;const att=armyPower(a),ht=frei?0:threat(a.p,f);if(ht>0&&ht>(provDefense(a.p)-att)*1.1)continue;let b=null,w=-1;
    for(const n of ADJ[a.p]){const o=S.prov[n].owner;if(o===f||!isAct(n)||(frei?o!==e:!atWar(f,o)||raidPact(f,o)))continue;if(isSeaLink(a.p,n)&&seaBlocked(f,a.p,n))continue;const r=att/Math.max(1,provDefense(n,f,true))/(riverX(a.p,n)?1.2:1);if(!frei&&r<Math.max(1.1,(o==='frei'?1.6:isHumanP(o)?dif().need:1.3)+(o==='frei'?0:wesSum(f,'need')))*(siegeAt(n)&&siegeAt(n).aid===a.id?.8:1)*(shaken(a)?1.3:1)*.87)continue;const v=r+PROV_DEF[n].tax/25+(o!=='frei'?.3:0);if(v>w){w=v;b=n;}}
    if(b!=null&&S.prov[b].owner===e&&w>bv){bv=w;best={ti:b,a};}}
  if(!best&&frei){for(const pi of provsOf(e))if([...ADJ[pi]].some(n=>S.prov[n].owner===f)){const v=PROV_DEF[pi].tax/25-provDefense(pi)/60;if(!best||v>bv){bv=v;best={ti:pi,a:null};}}}
  return best;}
const WES_F={bad:'#e58a62',mid:'#e9c277',good:'#a5cf80'};
function wesStimmung(f){const me=S.player,d=dip(me,f),ort=i=>PROV_DEF[i].city||PROV_DEF[i].name,N=x=>knows(x)?FACTIONS[x].name:'ein fernes Reich',w=S.mp?null:warPendOf(f,me),nem=f===nemF(),X=(k,t,c)=>({k,t,c:WES_F[c]});
  if(w)return X('droht',`Droht dir mit Krieg${w.due>S.turn?`, noch ${w.due-S.turn} ${w.due-S.turn===1?'Runde':'Runden'}`:''}`,'bad');
  if(atWar(f,me)){if(!nem&&aiEval(f,me,'peace').ok)return X('muede','Ist des Krieges müde','mid');const C=nem&&S.nem.camp;if(C)return X('zieht',`Zieht gegen ${ort(C.t)}`,'bad');const z=wesZiel(f,me);return z?X('zieht',`Will als Nächstes ${ort(z.ti)}`,'bad'):shielded()?X('krieg','Sammelt noch seine Kräfte','bad'):X('krieg','Wartet auf eine Schwäche an deiner Grenze','bad');}
  if(nem&&S.nem.vor!=null)return X('droht','Bricht nächste Runde den Frieden','bad');
  const kr=rivals(f).filter(x=>atWar(f,x)&&x!=='horde'),l=wesLust(f,me);if(l>1.8||nem&&(S.nem.ten||0)>=8)return X('ruestet','Rüstet gegen dich','bad');
  if(wwOf(f)>=50)return X('ruhe','Kriegsmüde','mid');if(l>1.2){const z=wesZiel(f,me,true);if(z)return X('auge',`Hat ein Auge auf ${ort(z.ti)}`,'mid');}
  if(d.st==='ally')return kr.length?X('kampf',`Steht zu dir, kämpft gegen ${N(kr[0])}`,'good'):X('bund','Steht zu dir','good');if(kr.length)return X('kampf',`Kämpft gegen ${N(kr[0])}`,'mid');
  if(inContact(f,me)){if(relation(f,me)>=15+wesSum(f,'bz')&&aiEval(f,me,'ally').ok)return X('freund','Sucht ein Bündnis mit dir','good');if(!d.trade&&relation(f,me)>=12-(wesHat(f,'hand')?8:0)&&tradeEval(f,me).ok)return X('handel','Will mit dir handeln','good');}
  let o=null,ov=1.8;for(const x of rivals(f))if(x!==me&&x!=='horde'&&sharesBorder(f,x)){const v=wesLust(f,x);if(v>ov){ov=v;o=x;}}if(o)return X('gegen',`Rüstet gegen ${N(o)}`,'mid');
  if(!S.scen&&bundZahl(f)<BUND_MAX()&&(wesHat(f,'bund')||rivals(f).some(x=>x!==me&&sharesBorder(x,f)&&facPower(x)>facPower(f)*1.6&&!isAlly(x,f))))return X('sucht','Sucht Freunde','mid');
  return grollOf(f)>=GROLL_ON?X('groll','Grollt dir','bad'):X('ruhig','Hält Ruhe','mid');}
// Eine Runde Vorwarnung: Heere, die nach heutigem Stand im nächsten Zug angreifen. Höchstens zwei Meldungen je Runde, je Ort alle sechs Runden
function wesWarnen(){const me=S.player,V=S.wesV||(S.wesV={});for(const k in V)if(S.turn-V[k]>=6)delete V[k];let n=0;
  for(const f of rivals(me)){if(n>=2)break;if(f==='horde'||!atWar(f,me)||isHumanP(f))continue;const z=wesZiel(f,me);if(!z||V[z.ti]!=null||siegeAt(z.ti))continue;V[z.ti]=S.turn;n++;addLog(`⚠ ${FACTIONS[f].name} sammelt sich vor ${PROV_DEF[z.ti].city||PROV_DEF[z.ti].name}. Ein Angriff steht bevor.`,true,'bad');}}
// Anzeige: zwei Worte, eine Zeile Stimmung, höchstens ein Satz Erinnerung
function wesHtml(f){try{if(!wesAn()||isHumanP(f)||!knows(f))return'';const z=wesZug(f).map(k=>WESEN[k].n),s=wesStimmung(f),e=wgVon(f,S.player)[0],t=z.join(' und ');return`<p class="wesz"><b>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</b><span style="color:${s.c}">${esc(s.t)}</span>${e?`<small>${esc(wgSatz(e))}</small>`:''}</p>`;}catch(e){console.warn('Stimmung',e);return'';}}
{const st=document.createElement('style');st.textContent=`.wesz b{font:600 1.06em Alegreya,serif;color:#f3e6c8}.wesz span{font-weight:700}.wesz small{display:block;font-size:.93em;line-height:1.25;color:#cbbd9f}.wesz b::after{content:'·';margin:0 .4em;color:#8a7a58}.vhe .wesz{font:500 17.5px/1.3 'Alegreya Sans',sans-serif;margin:2px 0 8px!important}.vhe .wesz b,.vhe .wesz span{display:block}.vhe .wesz b::after{content:none}`;document.head.appendChild(st);}

/* ===================== GEGNER, DIE ZURÜCKSCHLAGEN (Groll, Aufsteiger, Verlustgrenze) ===================== */
// Stärke der neuen Gegenkräfte gegen den Spieler: Normal/Schwer voll, Leicht halb; in Geschichten und im Mehrspieler aus
function pk1F(){if(!S||S.scen||S.mp)return 0;return S.diff===0?0.5:1;}
// Verlustgrenze: Provinzen, die der Spieler in dieser Epoche an Erzfeind, Aufsteiger, Heerzug, Koalition oder Groll-Kriege verliert (höchstens 15 %, Leicht 7,5 %)
function pk1L(){const e=ep();if(!S.pk1L||S.pk1L.e!==e)S.pk1L={e,n:0,base:Math.max(10,provsOf(S.player).length)};return S.pk1L;}
// zählt Verluste durch innere Krisen (Paket 2, L.c) mit: Gegenkräfte enden bei 15 %, alles zusammen höchstens 20 % (pk2Max)
function pk1Cap(){const k=pk1F();if(!k)return false;const L=pk1L();return L.n+(L.c||0)>=Math.max(2,Math.round(L.base*0.15*k));}
// Gegenkräfte gegen den Spieler: Erzfeind, Aufsteiger, Heerzug, Mitglieder der Koalition gegen ihn, Reiche, die aus Groll Krieg führen
function pk1Force(f){if(!S||!f||f==='frei')return false;const me=S.player,C=S.coal;return f==='horde'||f===nemF()||!!riseOf(f)||!!(C&&C.t===me&&C.m.includes(f))||!!(S.grollW&&S.grollW[f]!=null&&atWar(me,f));}
function pk1Stop(f){return pk1Force(f)&&pk1Cap();}
function pk1Lost(by){if(!pk1F()||!pk1Force(by))return;pk1L().n++;}
// Wie viele Gegenkräfte führen gerade Krieg gegen den Spieler? (Koalition zählt als eine). ex = die Kraft, die gerade prüft
function pk1WarN(ex){const me=S.player,nf=nemF(),C=S.coal,inC=f=>!!(C&&C.t===me&&C.m.includes(f));let n=0;
  if(nf&&nf!==ex&&!inC(nf)&&atWar(me,nf))n++;
  if(C&&C.t===me&&ex!=='coal'&&!inC(ex)&&C.m.some(c=>atWar(c,me)))n++;
  if(ex!=='horde'&&hordeActive()&&S.fac.horde.hz&&S.fac.horde.hz.tgt===me)n++;
  for(const r of(S.rise&&S.rise.L)||[])if(r.f!==nf&&r.f!==ex&&!inC(r.f)&&atWar(me,r.f))n++;
  for(const f in S.grollW||{})if(f!==ex&&f!==nf&&!riseOf(f)&&!inC(f)&&atWar(me,f))n++;return n;}
function pk1Busy(ex){return pk1F()>0&&pk1WarN(ex)>=2;}
// Verlustgrenze erreicht: Belagerungen der Gegenkräfte enden, die Koalition bietet weißen Frieden an und hält mindestens 10 Runden still
function pk1CapRound(){const me=S.player;for(const f in S.grollW||{})if(!atWar(me,f)||!alive(f))delete S.grollW[f];
  if(!pk1Cap())return;const L=pk1L();
  for(const k of Object.keys(S.sieges||{})){const s=S.sieges[k];if(s&&S.prov[+k].owner===me&&pk1Force(s.f)){const a=getArmy(s.aid);if(a)liftSiege(a);else delete S.sieges[k];}}
  const C=S.coal;if(C&&C.t===me){C.rest=Math.max(C.rest||0,S.turn+10);C.warAt=null;
    if(!L.pz){L.pz=S.turn;addLog('Deine Gegner sind erschöpft: Sie haben in dieser Epoche genug Land gewonnen. Die Koalition bietet weißen Frieden an und hält mindestens 10 Runden still.',true,'good');}
    for(const c of C.m)if(atWar(c,me)){const d=dip(c,me);if(S.turn-(d.prop||-99)>=5&&!S.props.some(p=>p.from===c&&p.type==='peace')){d.prop=S.turn;S.props.push({from:c,to:me,type:'peace',gold:0});}}}}
// Regionale Übermacht: Anteil an den aktiven Provinzen im Umkreis von 3 Landschritten (zwischengespeichert je Runde)
let RSH_C={s:null,t:-1,m:{}};
function regShare(f){if(RSH_C.s!==S||RSH_C.t!==S.turn)RSH_C={s:S,t:S.turn,m:{}};const own=provsOf(f).filter(isAct),key=f+':'+own.length;if(key in RSH_C.m)return RSH_C.m[key];
  let r=0;if(own.length>=6){const seen=new Set(own);let fr=own;for(let d=0;d<3;d++){const nx=[];for(const pi of fr)for(const n of ADJ[pi])if(!seen.has(n)&&!isSeaLink(pi,n)){seen.add(n);nx.push(n);}fr=nx;}let tot=0;for(const pi of seen)if(isAct(pi))tot++;r=own.length/Math.max(1,tot);}
  return RSH_C.m[key]=r;}
// Misstrauen (Vorstufe der Koalition): keine neuen Bündnisse, Handel schwerer
function mistrust(p){return!!S&&!S.scen&&p!=='horde'&&provsOf(p).length>=12&&threatOf(p).v>=24;}
// Groll: KI-Nachbarn sammeln Gründe gegen den Spieler (0–100). Ab 60 warnt der Diplomat, danach droht Krieg.
const GROLL_ON=60,GROLL_W={anspruch:30,angriff:25,glaube:20,volk:15,ult:15,kreuz:15,heilig:15,fab:10,spion:10,erbe:10,bann:10,hbann:10};
function grollOf(f){const G=S&&S.groll&&S.groll[f];return G?G.v:0;}
function grollParts(f,me){const P=[];if(!alive(f)||!alive(me)||isAlly(f,me)||lordOf(f)===me)return P;
  for(const c of cbOf(f,me)){const w=GROLL_W[c.k];if(w)P.push([c.n,w,c.k]);}
  let nb=0;for(const pi of provsOf(f))if([...ADJ[pi]].some(n=>S.prov[n].owner===me))nb++;if(nb)P.push(['Lange Grenze',Math.min(15,nb*3),'grenze']);
  {const a=facRel(f),b=facRel(me);if(a&&b&&a!==b)P.push(['Anderer Glaube',10,'rel']);}
  if(tradeCount(me)>=tradeCount(f)+2)P.push(['Handelsneid',8,'handel']);
  {const r=relation(f,me);if(r<0)P.push(['Schlechte Beziehung',Math.min(15,Math.round(-r/4)),'bez']);else if(r>0)P.push(['Gute Beziehung',-Math.min(20,Math.round(r/2)),'bez']);}
  if(threatOf(me).v>=24)P.push(['Furcht vor deiner Macht',10,'macht']);
  {let dp=0;for(const a of S.armies)if(a.f===me&&a.units.length&&[...ADJ[a.p]].some(n=>S.prov[n].owner===f))dp+=armyPower(a);const v=Math.min(15,Math.round(dp/Math.max(1,facPower(f))*10));if(v)P.push(['Dein Heer an der Grenze',-v,'heer']);}
  if(dip(f,me).nap>S.turn)P.push(['Nichtangriffspakt',-20,'nap']);
  return P;}
function grollDemand(f,P){const F=FACTIONS[f].name,me=S.player,top=P.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])[0];const k=top?top[2]:'';
  if(k==='anspruch'){const pi=provsOf(me).find(i=>S.prov[i].flipFrom===f&&S.prov[i].flip!=null&&S.turn-S.prov[i].flip<30);if(pi!=null)return`${F} fordert ${PROV_DEF[pi].name} zurück.`;}
  if(k==='volk')return`${F} will seine Landsleute unter deiner Herrschaft befreien.`;
  if(k==='glaube')return`${F} beansprucht eine heilige Stätte in deinem Reich.`;
  if(k==='angriff')return`${F} sinnt auf Vergeltung.`;
  if(k==='rel')return`${F} hetzt gegen deinen Glauben.`;
  if(k==='handel')return`${F} neidet dir den Handel.`;
  if(k==='macht')return`${F} fürchtet deine Macht.`;
  return`${F} grollt dir.`;}
function grollRound(){const k=pk1F(),me=S.player;if(!k||!alive(me)){return;}S.groll=S.groll||{};
  for(const f of PLAYABLE){if(f===me||f==='horde'||!S.fac[f]||!alive(f)||isHumanP(f)){if(S.groll[f])delete S.groll[f];continue;}
    const near=sharesBorder(f,me)||nearRealm(f,me);let G=S.groll[f];if(!near&&!G)continue;
    const P=near?grollParts(f,me):[],tgt=clamp(P.reduce((s,x)=>s+x[1],0)*k*wesMul(f,'gr'),0,100);if(!G)G=S.groll[f]={v:0};
    G.v=Math.round(clamp(G.v+clamp(tgt-G.v,-3,4),0,100));if(!near&&G.v<=0){delete S.groll[f];continue;}
    if(near){G.w=P.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);G.dem=grollDemand(f,P);}
    if(G.v>=GROLL_ON&&!atWar(f,me)&&knows(f)&&(G.ann==null||S.turn-G.ann>=15)){G.ann=S.turn;addLog(`⚠ ${G.dem} Groll ${G.v} (${(G.w||[]).join(', ')}). Ohne Zugeständnis droht Krieg.`,true,'bad');}}}
// wirkt erst bei größeren Reichen voll: unter 10 Provinzen gar nicht, ab 40 Provinzen ganz
function grollWar(f,e,cb){if(e!==S.player||!S.groll)return 0;const g=grollOf(f),sz=clamp((provsOf(e).length-10)/30,0,1);if(!g||!sz)return 0;return sz*(Math.min(2,cb?g/50:g/150)+(riseStr(f)?0.4:0));}
function grollHtml(f){if(!S||S.mp)return'';const G=S.groll&&S.groll[f],r=riseOf(f);let h='';
  if(r)h+=`<p class="note">⚑ <b>Aufsteiger dieser Epoche</b>${riseStr(f)?`: Steuern +${Math.round(15*riseStr(f))} %, Heer +${Math.round(20*riseStr(f))} %`:' (Vorteile ruhen)'}. <button class="btn" data-riseopen="${f}" style="margin-left:6px">Ansehen</button></p>`;
  if(G&&G.v>=10)h+=`<p class="note">Groll gegen dich <b class="${G.v>=GROLL_ON?'badc':''}">${G.v}</b>${G.w&&G.w.length?': '+G.w.map(esc).join(', '):''}. ${G.v>=GROLL_ON?'Ab 60 droht Krieg. ':''}Geschenke, ein Nichtangriffspakt oder ein Heer an der Grenze senken ihn.</p>`;return h;}
// Aufsteiger: je Epoche 1–2 schnell wachsende KI-Reiche mit maßvollen Vorteilen und harter Bremse
function riseOf(f){const R=S&&S.rise;return R&&R.L?R.L.find(x=>x.f===f)||null:null;}
function riseStr(f){const k=pk1F();if(!k)return 0;const r=riseOf(f);if(!r||r.off||!alive(f))return 0;const n=provsOf(f).length,pn=provsOf(S.player).length;
  if(pn<20||n>=pn*0.6||n>=40||pk1Cap())return 0;return k;}
function riseQuote(f){const me=S.player;let reg=null,pv=null;
  for(const pi of provsOf(me))if([...ADJ[pi]].some(n=>S.prov[n].owner===f)){pv=pi;reg=REG[PROV_DEF[pi].reg]||null;break;}
  const L=[`Die Zeit von ${FACTIONS[me].name} ist abgelaufen.`,'Wer sich uns in den Weg stellt, wird fallen.'];
  if(reg&&reg.name)L.push(`${reg.name} wird uns gehören.`,`Wir holen uns ${reg.name}, Stadt für Stadt.`);
  {const G=S.groll&&S.groll[f];if(G&&G.dem&&/fordert (.+) zurück/.test(G.dem))L.push(`${G.dem.match(/fordert (.+) zurück/)[1]} war unser und wird es wieder sein.`);}
  return rnd1x(L);}
function riseRound(){const k=pk1F(),me=S.player;if(!k||!alive(me))return;const R=S.rise||(S.rise={e:ep(),L:[],chk:-99,h:{}});R.h=R.h||{};
  {const L=pk1L();L.base=Math.max(L.base,provsOf(me).length);}
  if(S.turn%5===0){const s={};for(const f of PLAYABLE)if(f!=='horde'&&S.fac[f]&&alive(f))s[f]=provsOf(f).length;R.h[S.turn]=s;for(const t in R.h)if(S.turn-t>20)delete R.h[t];}
  if(R.e!==ep()){R.e=ep();R.L=[];R.chk=-99;S.invW=null;}
  R.L=R.L.filter(r=>alive(r.f)&&provsOf(r.f).length>=3);
  for(const r of R.L)if(!r.off&&(r.bl||0)>=2){r.off=true;addLog(`${FACTIONS[r.f].name} hat zwei große Schlachten gegen dich verloren. Der Aufstieg ist gebrochen: Die Vorteile enden.`,true,'good');}
  if(S.turn-R.chk<20||S.turn-(S.epochTurn||0)<4)return;R.chk=S.turn;
  if(R.L.filter(r=>!r.off).length<(S.diff===0?1:2)){
    const ts=Object.keys(R.h).map(Number).filter(t=>S.turn-t>=10).sort((a,b)=>a-b),old=ts.length?R.h[ts[0]]:null,hist=NEM_HIST[pidOf(me)]||[],pn=provsOf(me).length;let best=null,bs=0,bg=0;
    for(const f of PLAYABLE){if(f===me||f==='horde'||!S.fac[f]||!alive(f)||isHumanP(f)||riseOf(f))continue;const n=provsOf(f).length;if(n<5||n>=pn*0.6||n>=40)continue;
      if(!(sharesBorder(f,me)||nearRealm(f,me)||facDist(f,me)<=4))continue;const g=old&&old[f]!=null?n-old[f]:0;
      const sc=g*2+n*0.25+(hist.includes(pidOf(f))?3:0)+(f===nemF()?2:0)+(grollOf(f)>=GROLL_ON?2:0);if(sc>bs){bs=sc;best=f;bg=g;}}
    if(best&&bs>=3){const D=dynOf(best),Rl=D.ruler,gn=(NEM_GEN[pidOf(best)]||[])[0]||null,r={f:best,t0:S.turn,y:S.year,n0:provsOf(best).length,bl:0,g:gn,q:riseQuote(best)};R.L.push(r);
      if(gn){const a=S.armies.filter(x=>x.f===best&&x.units.length).sort((x,y)=>y.units.length-x.units.length)[0];if(a)try{genOf(a).n=gn;}catch(e){}}
      (S.fac[me].met||(S.fac[me].met={}))[best]=true;try{revealFaction(best);}catch(e){}
      addLog(`⚑ Ein Aufsteiger: ${FACTIONS[best].name} unter ${Rl.n} wächst rasch${bg>0?` (+${bg} Provinzen in 15 Runden)`:''}. ${Rl.n}: „${r.q}“`,true,'bad');}}
  // Erzfeind darf ein Aufsteiger sein: der stärkste nahe Aufsteiger übernimmt, wenn gerade kein Krieg mit dem alten Erzfeind läuft
  const nf=nemF(),c=R.L.filter(r=>!r.off&&(sharesBorder(r.f,me)||nearRealm(r.f,me))).sort((a,b)=>facPower(b.f)-facPower(a.f))[0];
  if(c&&c.f!==nf&&(!nf||(!atWar(me,nf)&&facPower(c.f)>facPower(nf)*1.1))){S.nem={f:c.f,why:'riser',since:S.turn,y:S.year,ten:4,cd:3,camp:null,st:{bw:0,bl:0,pw:0,pl:0},news:[{k:'intro'}],gi:0,e:ep()};}}
function pk1Battle(res){const me=S.player;if(!res||!S.rise||!res.attF)return;let f=null,lost=false,m0=0,ls=0;
  if(res.attF===me){f=res.defF;lost=res.win;m0=res.defMen0||0;ls=res.defLost||0;}else if(res.defF===me){f=res.attF;lost=!res.win;m0=res.attMen0||0;ls=res.attLost||0;}
  const r=f&&riseOf(f);if(!r||!lost||!m0)return;const tot=S.armies.filter(a=>a.f===f).reduce((s,a)=>s+armyMen(a),0)+ls;if(m0>=tot*0.3)r.bl=(r.bl||0)+1;}
function openRiser(f,after){const r=riseOf(f);if(!r||!alive(f)){toast('Dieses Reich ist kein Aufsteiger mehr.');after&&after();return;}const D=dynOf(f),R=D.ruler,st=riseStr(f),me=S.player;
  const trs=R.tr&&R.tr.length?`<div class="trs">${R.tr.map(t=>`<span class="tr${RUL_TRAITS[t].neg?' neg':''}" title="${RUL_TRAITS[t].d}">${RUL_TRAITS[t].n}</span>`).join('')}</div>`:'';
  const why=st?`Vorteile: Steuern +${Math.round(15*st)} %, Heer +${Math.round(20*st)} %, nimmt freies Land schneller.`:`Die Vorteile ruhen: ${r.off?'zwei große Niederlagen gegen dich':provsOf(f).length>=provsOf(me).length*0.6||provsOf(f).length>=40?'es ist schon groß genug':pk1Cap()?'du hast in dieser Epoche schon genug Land an deine Gegner verloren':'dein Reich ist noch klein'}.`;
  showModal(`<div class="nemhead">${rulerPort(f,R,'gport')}<div><span class="eyebrow">Aufsteiger seit ${fmtYear(r.y!=null?r.y:S.year)}</span><h2><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</h2><p class="sub">${esc(mainTitle(f))} · ${esc(R.n)}, ${R.age} Jahre</p></div></div>${trs}
  <p class="note"><b>${esc(R.n)}:</b> „${esc(r.q)}“</p><p class="note">${provsOf(f).length} Provinzen (${r.n0} beim Aufstieg)${r.g?` · Feldherr ${esc(r.g)}`:''}${f===nemF()?' · dein Erzfeind':''}. ${why}</p>
  <p class="note">Was hilft: Zwei große Siege gegen sein Heer brechen den Aufstieg. Erreicht es 60 % deiner Größe, enden die Vorteile von selbst.</p>`,[{label:'Diplomatie',fn:()=>openDiplomacy(f)},{label:'Schließen',cls:'primary',fn:()=>after&&after()}]);}
function riserCardHtml(){if(!S||S.mp||!S.rise)return'';return S.rise.L.filter(r=>alive(r.f)&&r.f!==nemF()).map(r=>`<div class="nemcard"><span class="crest" style="${cst(r.f)}"></span><div><span class="eyebrow">Aufsteiger</span><b>${esc(FACTIONS[r.f].name)}</b><small>${provsOf(r.f).length} Provinzen · ${riseStr(r.f)?'wächst mit Vorteilen':'Vorteile ruhen'}</small></div><button class="btn" data-riseopen="${r.f}">Ansehen</button></div>`).join('');}
// Erzfeind gegen große Spieler: Kräfte in Grenznähe statt ganzer Reichsmacht
function nemLocal(f){const me=S.player,fp=new Set(provsOf(f)),near=new Set();for(const pi of fp)for(const n of ADJ[pi]){near.add(n);for(const m of ADJ[n])near.add(m);}
  let pw=0;for(const a of S.armies)if(a.f===me&&near.has(a.p))pw+=armyPower(a);for(const pi of near)if(S.prov[pi].owner===me&&[...ADJ[pi]].some(n=>fp.has(n)))pw+=6;return facPower(f)/Math.max(1,pw);}
function nemWarOk(f,ratio){if(ratio>=0.6)return true;const k=pk1F();if(!k||pk1Cap()||provsOf(S.player).length<25)return false;const me=S.player,m=k<1?1.5:1,busy=rivals(me).some(x=>x!==f&&x!=='horde'&&atWar(me,x)),gr=grollOf(f)>=GROLL_ON;
  return(busy&&ratio>=0.4*m)||(busy&&gr&&ratio>=0.35*m)||((busy||gr||!!riseOf(f))&&ratio>=0.12&&nemLocal(f)>=1.2*m);}
// Invasionswellen: Ziel ist das größte Reich in Reichweite des historischen Schauplatzes, Einfall an seinem Rand
function invPlan(C){if(C.dom||S.scen)return null;const lon=C.lon,lat=C.lat,dd=i=>{const d=PROV_DEF[i];return(d.lon-lon)**2+(d.lat-lat)**2*1.6;};
  let tgt=null,bn=0;for(const f of PLAYABLE){if(f==='horde'||!S.fac[f]||!alive(f))continue;if(isHumanP(f)&&!pk1F())continue;const own=provsOf(f);if(own.length<8||!own.some(i=>dd(i)<=400))continue;if(own.length>bn){bn=own.length;tgt=f;}}
  {const K=S.krise;if(K&&K.a==='sturm'&&K.c===C.id&&krAn()&&provsOf(S.player).length>=5)tgt=S.player;}/* angekündigt ist angekündigt */
  if(!tgt)return null;const own=new Set(provsOf(tgt)),near=new Map();
  for(const pi of own)for(const n of ADJ[pi]){if(own.has(n)||!isAct(n)||isSeaLink(pi,n))continue;near.set(n,1);for(const m of ADJ[n])if(!own.has(m)&&isAct(m)&&!near.has(m)&&!isSeaLink(n,m))near.set(m,2);}
  let ps=[...near.keys()].filter(i=>{const o=S.prov[i].owner;return o!=='horde'&&!isHumanP(o)&&!PROV_DEF[i].cap;}).map(i=>[i,dd(i)+near.get(i)*4]).filter(x=>x[1]<=700).sort((a,b)=>a[1]-b[1]).slice(0,C.np).map(x=>x[0]);
  if(ps.length<Math.min(2,C.np)&&!isHumanP(tgt)){const fr=[...own].filter(i=>isAct(i)&&!PROV_DEF[i].cap&&[...ADJ[i]].some(n=>!own.has(n))).map(i=>[i,dd(i)]).sort((a,b)=>a[1]-b[1]);ps=ps.concat(fr.slice(0,C.np-ps.length).map(x=>x[0]));}
  return ps.length?{tgt,ps}:null;}
function crisisOf(id){const b=CRISES.find(c=>c.id===String(id).replace(/_2$/,''));if(!b)return null;return id===b.id?b:Object.assign({},b,{id,title:b.title+': die zweite Welle',armies:Math.max(2,b.armies-1)});}
function invStart(C){if(C.dom){const v=dominant()||PLAYABLE.filter(x=>x!=='horde'&&alive(x)).sort((a,b)=>provsOf(b).length-provsOf(a).length)[0];if(v&&isHumanP(v)&&pk1F()){const n=pk1F()<1?4:3;S.invW={id:C.id,due:S.turn+n,tgt:v,ps:[],t:S.turn};addLog(`⚠ Unruhe im ganzen Reich: ${C.title} droht. In ${n} Runden erheben sich die Massen in fernen Provinzen. Ordnung, Feste und Truppen in den Städten helfen.`,true,'bad');return;}spawnCrisis(C);return;}
  const P=invPlan(C);if(P&&isHumanP(P.tgt)){const n=pk1F()<1?4:3;S.invW={id:C.id,due:S.turn+n,tgt:P.tgt,ps:P.ps,t:S.turn};
    addLog(`⚠ Späher melden einen Heerzug (${C.title}): In ${n} Runden fällt er bei ${P.ps.slice(0,3).map(i=>PROV_DEF[i].name).join(', ')} ein, an der Grenze deines Reichs. Heere und Mauern dort halten ihn auf.`,true,'bad');
    try{toast('⚠ Späher melden einen Heerzug an deiner Grenze');}catch(e){}return;}
  spawnCrisis(C,P);}
function invSecond(){const e=ep(),C=CRISES.filter(c=>c.ep===e&&!c.dom&&krisePasst(c)&&S.crisis[c.id]!=null).pop();if(!C)return;const id=C.id+'_2';if(S.crisis[id]!=null||S.turn-S.crisis[C.id]<C.dur+10)return;
  const A=activeCount(),big=PLAYABLE.find(f=>f!=='horde'&&S.fac[f]&&alive(f)&&provsOf(f).length>=A*0.25);if(!big||(isHumanP(big)&&!pk1F()))return;S.crisis[id]=S.turn;invStart(crisisOf(id));}
function invOpen(){const W=S.invW;if(!W){toast('Kein Heerzug angekündigt.');return;}const C=crisisOf(W.id),n=Math.max(0,W.due-S.turn);
  showModal(`<h2>${esc(C?C.title:'Heerzug')}</h2><p class="sub">Späher melden: Einfall ${n?`in ${n} ${n===1?'Runde':'Runden'}`:'in dieser Runde'}</p><p>${esc(C?C.text:'')}</p><p class="note">${W.ps.length?`Erwartet bei ${W.ps.map(i=>esc(PROV_DEF[i].name)).join(', ')}, an der Grenze deines Reichs.`:'Erwartet in fernen Provinzen deines Reichs.'} Der Heerzug greift danach jede Runde an und zerfällt nach einiger Zeit. Was hilft: Heere in den Grenzprovinzen, Mauern, Bündnisse mit den Nachbarn.</p>`,[...(W.ps.length?[{label:'Zeigen',fn:()=>{focusProv(W.ps[0],10);}}]:[]),{label:'Schließen',cls:'primary'}]);}
function pk1Round(){if(pk1F())try{pk1CapRound();}catch(e){console.warn('Verlustgrenze',e);}try{grollRound();}catch(e){console.warn('Groll',e);}try{riseRound();}catch(e){console.warn('Aufsteiger',e);}}

