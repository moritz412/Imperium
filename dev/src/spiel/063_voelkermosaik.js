/* ===================== VÖLKERMOSAIK (Paket 2, Teil 4: Völker als Hoffraktionen) ===================== */
// Jede fremde Kultur mit mindestens 6 Provinzen im Reich des Spielers wird eine Hoffraktion S.vm[cul]: Zufriedenheit 0–100, ein Wunsch, eine Haltung (Angleichen / Abwarten / Identität achten).
// Zufrieden (ab 70): eigene Truppen (kulturgebundene VARIANTS, nur in ihren Provinzen) und Ordnung +1 dort. Verärgert (25 und weniger): Vorwarnung, dann Abfall über pk2Realm (zählt zur Verlustgrenze pk2Max).
// Stärke wie Paket 1/2 (pk1F): Leicht halb, in Geschichten und im Mehrspieler aus. KI: nur abgeschwächter Abfall großer Reiche und ein kleiner Zusatz in warMood.
const VM_MIN=6,VM_KEEP=4,VM_GOOD=70,VM_BAD=25;
function vmOn(){return!!(S&&!S.mp&&!S.scen&&pk1F()>0&&alive(S.player));}
function vmS(){return S.vm||(S.vm={});}
function vmName(c){return CULT[c]?CULT[c].n[ep()]:c;}
function vmProvs(c){const me=S.player;return provsOf(me).filter(pi=>S.prov[pi].cul===c);}
function vmOf(c){const V=S&&S.vm&&S.vm[c];return V&&!V.off?V:null;}
function vmProvOf(pi){if(!S||!S.vm||S.prov[pi].owner!==S.player)return null;return vmOf(S.prov[pi].cul);}
function vmState(z){return z>=VM_GOOD?'good':z<=VM_BAD?'bad':'mid';}
function vmWord(z){return z>=VM_GOOD?'zufrieden':z<=VM_BAD?'verärgert':z<40?'unruhig':'abwartend';}
// Stammverwandte: lebende, bekannte Reiche gleicher Kultur
function vmKin(c){const me=S.player;return PLAYABLE.filter(x=>x!==me&&x!=='horde'&&x!=='frei'&&alive(x)&&knows(x)&&facCul(x)===c);}
function vmAggr(x){const me=S.player,ag=S.cbAgg&&S.cbAgg[me+'<'+x];return!(ag&&S.turn-ag.t<25);} // true: der Spieler hat angefangen
const VM_WISH={
  recht:{n:'Eigenes Recht',q:'Lass uns nach unseren eigenen Gesetzen und Bräuchen richten.',g:()=>'Ordnung −0,5 im ganzen Reich für 12 Runden',z:22,fx:c=>addMod(S.player,'order',-0.5,12,'Eigenes Recht der '+vmName(c))},
  glaube:{n:'Glaubensduldung',q:'Lass uns unsere Götter in Frieden ehren, ohne Spott und ohne Zwang.',ok:c=>{const r=facRel(S.player);return vmProvs(c).filter(pi=>S.prov[pi].rel&&S.prov[pi].rel!==r).length>=2&&tolOf(S.player)!==2;},g:()=>'Klerus −10 · ihr fremder Glaube kostet 30 Runden nur halbe Ordnung',z:20,fx:c=>{try{const P=polOf(S.player);P.klerus=Math.max(0,P.klerus-10);}catch(e){}vmS()[c].dul=S.turn+30;}},
  amt:{n:'Ein Amt am Hof',q:'Einer unserer Fürsten soll an deiner Tafel sitzen und gehört werden.',g:()=>`${pk2Gold(90)} Gold · Adel −8`,cost:()=>pk2Gold(90),z:20,fx:c=>{try{const P=polOf(S.player);P.adel=Math.max(0,P.adel-8);}catch(e){}}},
  frieden:{n:'Kein Krieg gegen Stammverwandte',q:'Schwöre, dass du nicht gegen unsere Brüder ziehst.',ok:c=>{const K=vmKin(c);return K.length>0&&!K.some(x=>atWar(S.player,x));},g:c=>`20 Runden kein Angriff auf ${vmKin(c).slice(0,2).map(x=>FACTIONS[x].name).join(' und ')||'ihre Stammverwandten'} · Wortbruch: Zufriedenheit −30`,z:18,fx:c=>{vmS()[c].prom=S.turn+20;}},
  steuer:{n:'Steuernachlass',q:'Unsere Dörfer sind erschöpft. Erlass uns einen Teil der Abgaben.',g:()=>'Steuern −6 % für 8 Runden',z:20,fx:c=>addMod(S.player,'tax',-0.06,8,'Steuernachlass für die '+vmName(c))}};
const VM_POL={acc:{n:'Angleichen',d:'Ihre Provinzen nehmen schneller deine Kultur an (Angleichung +1,5 je Runde). Zufriedenheit −0,8 je Runde.'},
  none:{n:'Abwarten',d:'Keine Vorgabe. Die Angleichung läuft in gewohntem Tempo.'},
  res:{n:'Identität achten',d:'Keine Angleichung. Zufriedenheit +0,5 je Runde, fremde Kultur kostet dort nur halbe Ordnung. Ist das Volk zufrieden: Steuern +3 % (Vielvölkerreich).'}};
// Neue Bilder (assets_p2.md): vm_<kultur>_x1; bis dahin ein Krieger des Volkes aus den Einheitenbildern
const VM_PIC={latein:'legion',griechisch:'hoplit',punisch:'numid',berber:'numid',aegyptisch:'machimoi',semitisch:'kamel',persisch:'kata',kaukasisch:'harch',keltisch:'soldurii',iberisch:'scutar',germanisch:'langschw',nordisch:'berserker',britisch:'fyrd',slawisch:'falx',thrakisch:'falx',steppe:'harch',arabisch:'himkav',afrikanisch:'mandinka',indisch:'rajput',habescha:'aksumsp',indigen:'atlatl',chinesisch:'chinkat'};
function vmImgUrl(c){try{const u=heroImg('vm_'+c,c,false);if(u)return u;}catch(e){}const e=ep();
  const L=Object.keys(VARIANTS).filter(k=>{const V=VARIANTS[k];return V.g&&V.g.includes(c)&&SP_IMGS.includes(k)&&!V.pp;}),N=L.filter(k=>e>=VARIANTS[k].ep&&e<=VARIANTS[k].e1).sort((a,b)=>VARIANTS[a].g.length-VARIANTS[b].g.length);
  const k=(N.includes(VM_PIC[c])&&VARIANTS[VM_PIC[c]].g.length<=1?VM_PIC[c]:null)||N[0]||(SP_IMGS.includes(VM_PIC[c])?VM_PIC[c]:null)||L[0];
  return k?`img/u_sp_${k}.webp`:`img/ep_${e}.webp`;}
// Truppen eines zufriedenen Volkes: kulturgebundene Typen, die dein eigenes Volk nicht hat (nur in Provinzen dieses Volkes)
function vmVarsOf(c){const me=S.player,e=ep();return Object.keys(VARIANTS).filter(k=>{const V=VARIANTS[k];if(!V.g||!V.g.includes(c)||V.pp||V.ohne&&V.ohne.includes(facPid(me))||e<V.ep||e>V.e1)return false;if(V.tech&&!hasTech(me,V.tech))return false;if((V.role==='cav'||V.role==='art')&&noHorse(me,V.role))return false;return!VM_TA0(me,k);}).slice(0,3);}
function vmVarCul(k){if(!S||!S.vm)return null;const V=VARIANTS[k];if(!V||!V.g)return null;for(const c in S.vm){const X=vmOf(c);if(X&&X.z>=VM_GOOD&&V.g.includes(c)&&vmVarsOf(c).includes(k))return c;}return null;}
const VM_TA0=typeAvail;
typeAvail=function(f,k){if(VM_TA0(f,k))return true;try{if(f===S.player&&vmOn()&&vmVarCul(k))return true;}catch(e){}return false;};
function vmVarHere(k,pi){if(!S||VM_TA0(S.player,k))return true;const c=vmVarCul(k);return!!c&&S.prov[pi].cul===c;}
{const _c=canRecruit;canRecruit=function(f,pi,role,v){if(v&&f===S.player&&!vmVarHere(v,pi))return false;return _c(f,pi,role,v);};}
{const _c=canRetrain;canRetrain=function(f,a,u,k){if(f===S.player&&!vmVarHere(k,a.p)){const c=vmVarCul(k);return{ok:false,why:`Nur in Provinzen der ${c?vmName(c):'Volkes'}`};}return _c(f,a,u,k);};}
// Rundenablauf
function vmRound(){if(!vmOn())return;const me=S.player,fc=facCul(me),k=pk1F(),A=vmS(),own=provsOf(me),cnt={};
  for(const pi of own){const c=S.prov[pi].cul;if(c&&c!==fc&&CULT[c])cnt[c]=(cnt[c]||0)+1;}
  for(const c in A){const V=A[c];const n=cnt[c]||0;if(c===fc||n<VM_KEEP){if(!V.off){V.off=S.turn;V.w=null;V.wish=null;}}else if(V.off&&n>=VM_MIN){V.off=0;}}
  for(const c in cnt)if(cnt[c]>=VM_MIN&&!A[c]){A[c]={z:50,t:S.turn,pol:'none',nw:S.turn+2,cd:0,d:[]};addLog(`Die ${vmName(c)} in deinem Reich (${cnt[c]} Provinzen) schicken Gesandte an deinen Hof. Unter Hof › Stände › Völker im Reich siehst du, was sie wollen.`,true,'info');try{chronAdd('hist',`Die ${vmName(c)} schicken Gesandte an den Hof`);}catch(e){}}
  const tr=S.fac[me].taxRate||'normal',r0=facRel(me),tol=tolOf(me);
  for(const c in A){const V=A[c];if(V.off)continue;const ps=vmProvs(c),n=Math.max(1,ps.length),D=[];const add=(v,w)=>{if(Math.abs(v)<0.05)return;D.push([w,Math.round(v*10)/10]);};
    add((45-V.z)*0.02,V.z>45?'Gewohnheit':'Zeit heilt');
    if(V.pol==='acc')add(-0.8,'Angleichung gefördert');else if(V.pol==='res')add(0.5,'Identität geachtet');
    if(V.wish&&S.turn-V.wish.t>=3)add(-0.3,'Wunsch unbeantwortet');
    {const K=PLAYABLE.filter(x=>x!==me&&alive(x)&&facCul(x)===c&&atWar(me,x));if(K.length)add(K.some(vmAggr)?-1.2:-0.3,'Krieg gegen Stammverwandte');}
    {const fr=ps.filter(pi=>S.prov[pi].rel&&S.prov[pi].rel!==r0).length/n;if(fr>=0.4){if(tol===0)add(-0.6,'Ihr Glaube wird verfolgt');else if(tol===2)add(0.3,'Glaubensfreiheit');}}
    if(tr==='high')add(-0.4,'Hohe Steuern');else if(tr==='low')add(0.3,'Niedrige Steuern');
    {const nw=ps.filter(pi=>S.prov[pi].flip!=null&&S.turn-S.prov[pi].flip<10).length;if(nw)add(-Math.min(0.8,nw*0.15),'Frisch unterworfen');}
    {const ur=ps.filter(pi=>(S.prov[pi].unrest||0)>=4).length;if(ur)add(-Math.min(0.6,ur*0.2),'Aufruhr in ihren Landen');}
    if(V.prom>S.turn){const brk=PLAYABLE.filter(x=>x!==me&&alive(x)&&facCul(x)===c&&atWar(me,x)&&vmAggr(x));if(brk.length){V.prom=0;V.z=Math.max(0,V.z-30);addLog(`Wortbruch: Du hast ${FACTIONS[brk[0]].name} angegriffen. Die ${vmName(c)} fühlen sich verraten (Zufriedenheit −30).`,true,'bad');}}
    let v=0;const em=epF('vm');for(const[,x]of D)v+=(x<0?x*k:x)*em;V.z=clamp(Math.round((V.z+v)*10)/10,0,100);V.d=D;
    // Angleichung fördern
    if(V.pol==='acc')for(const pi of ps){const P=S.prov[pi];P.cp=(P.cp||0)+1.5;if(P.cp>=100&&fc){P.cul=fc;P.cp=0;addLog(`${PROV_DEF[pi].name} hat die Kultur der ${vmName(fc)} angenommen.`,true,'good');}}
    // Wünsche
    if(V.wish&&S.turn-V.wish.t>=8){V.z=Math.max(0,V.z-5);addLog(`Die Gesandten der ${vmName(c)} reisen enttäuscht ab: Ihr Wunsch (${VM_WISH[V.wish.k].n}) blieb ohne Antwort.`,true,'bad');V.wish=null;V.nw=S.turn+5;}
    if(!V.wish&&S.turn>=(V.nw||0)){const L=Object.keys(VM_WISH).filter(w=>(!VM_WISH[w].ok||VM_WISH[w].ok(c))&&w!==V.lw);if(L.length){const w=L.includes('glaube')&&Math.random()<epA('dul')?'glaube':rnd1(L);V.wish={k:w,t:S.turn};V.lw=w;try{RATV.say('rat_kanzler_volk_wunsch',{cd:8,txt:`Die ${vmName(c)} äußern einen Wunsch.`});}catch(e){}}}// v198
    // Vorwarnung und Abfall
    if(V.w!=null){if(V.z>vmBad()+5){V.w=null;addLog(`Die ${vmName(c)} beruhigen sich. Vom Abfall ist keine Rede mehr.`,true,'good');}
      else if(S.turn>=V.w){V.w=null;V.cdA=S.turn+8;if(Math.random()<0.65*k)vmRevolt(c);else{V.z=Math.min(100,V.z+4);addLog(`Die Fürsten der ${vmName(c)} zögern noch. Ihr Groll bleibt.`,true,'info');}}}
    else if(V.z<=vmBad()&&!(V.cdA>S.turn)&&S.turn>=10){V.w=S.turn+4;addLog(`⚠ Die ${vmName(c)} wollen sich lossagen: In 4 Runden fallen ihre Provinzen ab, wenn ihre Zufriedenheit nicht über ${fmtNum(vmBad()+5)} steigt. Ein Wunsch gewähren oder ihre Identität achten hilft.`,true,'bad');try{toast(`⚠ Die ${vmName(c)} murren`);}catch(e){}}}}
function vmRevolt(c){const me=S.player,V=vmS()[c],room=pk2Room(),nm=vmName(c);
  if(room<1){V.z=Math.min(100,V.z+8);addMod(me,'order',-1,4,`Unruhe der ${nm}`);addLog(`Die ${nm} erheben sich, doch zu wenige folgen dem Ruf. Ordnung −1 für 4 Runden.`,true,'bad');return null;}
  const base=pk2FreeOk(me),ok=pi=>base(pi)&&S.prov[pi].cul===c,L=vmProvs(c).filter(ok);if(!L.length)return null;
  const cap=capitalOf(me),cp=cap!=null?PROV_DEF[cap]:null;if(cp)L.sort((a,b)=>Math.hypot(PROV_DEF[b].lon-cp.lon,PROV_DEF[b].lat-cp.lat)-Math.hypot(PROV_DEF[a].lon-cp.lon,PROV_DEF[a].lat-cp.lat));
  const n=Math.min(room,clamp(Math.round(vmProvs(c).length*0.5),2,8)),ps=pk2Cluster(me,L[0],n,ok);if(!ps.length)return null;
  const sl=pk2Realm(me,ps,{name:`Bund der ${nm}`,ruler:'Fürst',k:'vm',units:clamp(2+ps.length,3,8)});if(!sl)return null;
  vmRealmFix(sl,c,ps);pk2Lose(ps.length);addMod(me,'order',-1,6,'Abfall eines Volkes');V.z=45;V.wish=null;V.nw=S.turn+4;V.cdA=S.turn+15;V.rv=(V.rv||0)+1;
  addLog(`Die ${nm} sagen sich los: ${ps.map(pi=>PROV_DEF[pi].name).join(', ')} ${ps.length>1?'folgen':'folgt'} ${dynOf(sl).ruler.n}, ihr Heer zieht gegen dich.`,true,'bad');try{chronAdd('lost',`Die ${nm} sagen sich los`);}catch(e){}pk2Queue({k:'sec',sl});try{syncTokens();}catch(e){}return sl;}
function vmRealmFix(sl,c,ps){const F=S.fac[sl];F.culO=c;try{const cnt={};for(const pi of ps){const r=S.prov[pi].rel;if(r)cnt[r]=(cnt[r]||0)+1;}let r=null,v=0;for(const x in cnt)if(cnt[x]>v){v=cnt[x];r=x;}if(r)F.rel=r;}catch(e){}
  try{const n=cGiven(sl,'m',ep());if(n)dynOf(sl).ruler.n=n;}catch(e){}if(F.pk2)F.pk2.c0=c;}
// KI: große Reiche verlieren selten ein unzufriedenes Volk (halbe Chance, höchstens alle 12 Runden ein Fall weltweit)
function vmAiRound(){if(!S||S.mp||S.scen||S.turn%6!==0||(S.vmAi||-99)+12>S.turn)return;
  for(const f of PLAYABLE){if(f==='horde'||f==='frei'||isHumanP(f)||!alive(f)||pk2Of(f))continue;const own=provsOf(f);if(own.length<35)continue;const fc=facCul(f),cnt={};
    for(const pi of own){const c=S.prov[pi].cul;if(c&&c!==fc&&CULT[c])(cnt[c]=cnt[c]||[]).push(pi);}
    for(const c in cnt){const L=cnt[c];if(L.length<8)continue;const avg=L.reduce((s,pi)=>s+provOrder(pi),0)/L.length;if(avg>-2.5)continue;if(Math.random()>=0.15)continue;
      const base=pk2FreeOk(f),ok=pi=>base(pi)&&S.prov[pi].cul===c,seed=L.find(ok);if(seed==null)continue;const ps=pk2Cluster(f,seed,clamp(Math.round(L.length*0.4),2,6),ok);if(ps.length<2)continue;
      const sl=pk2Realm(f,ps,{name:`Bund der ${vmName(c)}`,ruler:'Fürst',k:'vm',units:clamp(1+ps.length,2,6)});if(!sl)return;vmRealmFix(sl,c,ps);S.vmAi=S.turn;
      if(knows(f))addLog(`${FACTIONS[f].name}: Die ${vmName(c)} sagen sich los und gründen ein eigenes Reich (${ps.length} Provinzen).`,true,'info');return;}}}
{const _p=pk2Round;pk2Round=function(){_p();try{vmRound();}catch(e){console.warn('Völkermosaik',e);}try{vmAiRound();}catch(e){console.warn('Völkermosaik KI',e);}};}
PK2_KIND.vm={eb:'Abfall eines Volkes',img:'ev_revolt'};
// Entscheidungen
function vmGrant(c){const V=vmOf(c);if(!V||!V.wish)return false;const W=VM_WISH[V.wish.k],me=S.player,cost=W.cost?W.cost():0;if(S.fac[me].gold<cost)return false;S.fac[me].gold-=cost;
  try{W.fx(c);}catch(e){console.warn('Völkermosaik Wunsch',e);}V.z=Math.min(100,V.z+W.z);addLog(`Du gewährst den ${vmName(c)}: ${W.n}. Zufriedenheit +${W.z}.`,true,'good');try{chronAdd('hist',`Den ${vmName(c)} gewährt: ${W.n}`);}catch(e){}V.wish=null;V.nw=S.turn+6+Math.floor(Math.random()*4);return true;}
function vmDeny(c){const V=vmOf(c);if(!V||!V.wish)return false;V.z=Math.max(0,V.z-8);addLog(`Du lehnst den Wunsch der ${vmName(c)} ab (${VM_WISH[V.wish.k].n}). Zufriedenheit −8.`,true,'info');V.wish=null;V.nw=S.turn+5+Math.floor(Math.random()*3);return true;}
function vmSetPol(c,p){const V=vmOf(c);if(!V||!VM_POL[p]||V.pol===p||(V.pcd||0)>S.turn)return false;V.pol=p;V.pcd=S.turn+8;if(p==='acc')try{RATV.say('rat_kanzler_volk_angleichen',{cd:10});}catch(e){}return true;}
// Wirkungen: Ordnung in ihren Provinzen, Steuern (Vielvölkerreich), halbe Strafe für fremden Glauben bei Duldung
{const _f=faithParts;faithParts=function(pi){const o=_f(pi);try{const V=vmProvOf(pi);if(!V)return o;const c=S.prov[pi].cul,k=pk1F();
  if(V.pol==='res'){const i=o.findIndex(x=>x[0]==='Fremde Kultur');if(i>=0)o[i]=['Fremde Kultur (geachtet)',Math.round(o[i][1]*5)/10];}
  if(V.dul>S.turn){const i=o.findIndex(x=>/^Fremder Glaube/.test(x[0]));if(i>=0)o[i]=[o[i][0]+' (geduldet)',Math.round(o[i][1]*5)/10];}
  if(V.z>=VM_GOOD)o.push([`Zufriedene ${vmName(c)}`,1]);else if(V.z<=VM_BAD)o.push([`Verärgerte ${vmName(c)}`,-Math.round(10*k)/10]);}catch(e){}return o;};}
function vmSum(f,k){if(k!=='tax'||!S||!S.vm||f!==S.player||!vmOn())return 0;let n=0;for(const c in S.vm){const V=vmOf(c);if(V&&V.pol==='res'&&V.z>=VM_GOOD)n++;}return Math.min(0.09,0.03*n);}
{const _s=polSum;polSum=function(f,k){return _s(f,k)+vmSum(f,k);};}
// Identität achten: keine Angleichung in ihren Provinzen
{const _r=faithRound;faithRound=function(){const keep=[];try{if(vmOn()&&S.vm)for(const pi of provsOf(S.player)){const V=vmProvOf(pi);if(V&&V.pol==='res')keep.push([pi,S.prov[pi].cul,S.prov[pi].cp||0]);}for(const[pi]of keep)S.prov[pi].cp=-1e6;}catch(e){}
  _r();for(const[pi,c,cp]of keep){const P=S.prov[pi];if(P.owner!==S.player)continue;P.cul=c;P.cp=cp;}};}
/* ===== v204 (W3): Landnahme, Glaubenswechsel (Taufe), Danelag – Konzept dev/docs/konzept_raubzug.md (Punkt 6, „Wandel der Völker“) ===== */
// Alle Stellschrauben stehen hier oben (vorsichtige Standardwerte).
const LN={cost:150,minTurn:10,raids:3,t2:6,t3:14,eco:[0,0.1,0.2,0.3],unrest:[0,0.1,0.2,0.3],culFac:1.5,adjFac:1.2,
 setN:3,lootSet:0.8,lootBapt:0.8,buildSet:0.9,aiP:0.03,aiGap:10,aiBaptP:0.02,baptMin:2,
 ordT:10,ordV:1,rfMin:6,rfWin:20,rfP:0.4,thrMul:1.5,thrT:30,truce:10,relBapt:15,relGiver:25,relTreue:-8,relRueck:-10,fame:15};
const LN_NAME=['','Lager','Siedlung','Heimat'],LN_PAG=['germ','druiden','tengri','natur','pantheon','baal'];
function lnT0(){return S&&S.scen&&!S.scen.over?S.scen.t0:0;}
// Stufe der Landnahme (0–3); nur gültig, solange der Gründer die Provinz hält
function lnOf(pi){const P=S&&S.prov&&S.prov[pi];return P&&P.ln&&P.lnF===P.owner?P.ln:0;}
function lnSettled(f){let n=0;for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.owner===f&&lnOf(i)>=2)n++;}return n;}
function lnEco(pi){return 1+LN.eco[lnOf(pi)];}
function lnBuildMul(f,pi){return lnOf(pi)>=2&&lnSettled(f)>=LN.setN?LN.buildSet:1;}
// Beute-Faktor: ab 3 gesiedelten Provinzen ×0,8, nach der Taufe zusätzlich ×0,8
function lnLoot(f){let m=1;try{if(lnSettled(f)>=LN.setN)m*=LN.lootSet;const B=S.fac[f]&&S.fac[f].bapt;if(B&&B.c==='tauf')m*=LN.lootBapt;}catch(e){}return m;}
function lnRaids(f,reg){const F=S.fac[f];return F&&F.rzReg?(F.rzReg[reg]||0):0;}
function lnCost(){return Math.round(LN.cost*EPOCH_COST[ep()]);}
function lnCan(f,pi){const P=S.prov[pi],F=S.fac[f];if(!F||!P||P.owner!==f)return{ok:false,why:'Nicht deine Provinz'};if(!raidKind(f))return{ok:false,why:'Nur Raubvölker siedeln so'};
  if(lnOf(pi))return{ok:false,why:'Hier wird schon gesiedelt'};
  const reg=PROV_DEF[pi].reg,fc=facCul(f),cap=capitalOf(f);if(!(P.cul!==fc||(cap!=null&&PROV_DEF[cap].reg!==reg)))return{ok:false,why:'Das ist schon deine Heimat',home:true};
  const t=S.turn-lnT0();if(t<LN.minTurn)return{ok:false,why:`Frühestens ab Runde ${LN.minTurn}`};
  const n=lnRaids(f,reg);if(n<LN.raids)return{ok:false,why:`Erst ${LN.raids} Plünderungen in dieser Region nötig (bisher ${n})`};
  if(!S.armies.some(a=>a.f===f&&a.p===pi&&a.units&&a.units.length))return{ok:false,why:'Ein eigenes Heer muss in der Provinz stehen'};
  const cost=lnCost();if(F.gold<cost)return{ok:false,why:'Zu wenig Gold',cost};return{ok:true,cost};}
function lnStart(f,pi){const c=lnCan(f,pi);if(!c.ok)return false;const P=S.prov[pi];S.fac[f].gold-=c.cost;P.ln=1;P.lnF=f;P.lnT=S.turn;
  if(f===S.player){addLog(`Landnahme in ${PROV_DEF[pi].name}: Deine Leute schlagen ein Lager auf. In ${LN.t2} Runden wird daraus eine Siedlung.`,true,'good');try{chronAdd('hist',`Landnahme in ${PROV_DEF[pi].name}`);}catch(e){}scenFame(f,5);}return true;}
// Mischkultur (Danelag): Provinzen mit Landnahme gleichen sich ×1,5 schneller an, angrenzende eigene Provinzen ×1,2
function lnCulFac(pi){const P=S.prov[pi],f=P.owner;if(!f||f==='frei'||!raidKind(f))return 1;if(lnOf(pi))return LN.culFac;for(const q of ADJ[pi])if(S.prov[q].owner===f&&lnOf(q))return LN.adjFac;return 1;}
function lnCulture(snap){for(const k in snap){const i=+k,P=S.prov[i],s=snap[k];if(P.cul!==s[0])continue;const f=P.owner;if(!f||f==='frei'||f==='horde')continue;const fc=facCul(f);if(!fc||P.cul===fc)continue;
  const d=(P.cp||0)-s[1];if(d<=0)continue;const m=lnCulFac(i);if(m<=1)continue;P.cp+=d*(m-1);
  if(P.cp>=100){P.cul=fc;P.cp=0;if(f===S.player)addLog(`${PROV_DEF[i].name} hat die Kultur der ${CULT[fc]?CULT[fc].n[ep()]:'Siedler'} angenommen.`,true,'good');}}}
// Glaubenswechsel: Voraussetzungen und Nachbarn
function lnPagan(f){const r=facRel(f);return!!r&&LN_PAG.includes(r);}
function lnBaptInfo(f){const cnt={};let n=0;for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.owner!==f||lnOf(i)<2)continue;let b=false;for(const q of ADJ[i]){const o=S.prov[q].owner;if(!o||o==='frei'||o==='horde'||o===f||!S.fac[o]||!alive(o))continue;if(CHR.includes(facRel(o))){cnt[o]=(cnt[o]||0)+1;b=true;}}if(b)n++;}
  const nb=Object.keys(cnt).sort((a,b)=>(atWar(f,b)-atWar(f,a))||cnt[b]-cnt[a]);return{n,nb,giver:nb[0]||null};}
function lnBaptOk(f){const F=S.fac[f];if(!F||F.bapt||!raidKind(f)||!lnPagan(f))return false;return lnBaptInfo(f).n>=LN.baptMin;}
// Kernland (alte Heimat): Provinzen ohne Landnahme in eigener Kultur, sonst die Hauptstadt
function lnCore(f,pi){const P=S.prov[pi],F=S.fac[f];if(F&&F.kern!=null)return PROV_DEF[pi].reg===F.kern;return(lnOf(pi)===0&&P.cul===facCul(f))||pi===capitalOf(f);} // v214: nach der Übersiedlung (F.kern = Region) ist das Kernland die neue Heimat-Region
function lnBapt(f,c,ai){const F=S.fac[f];if(!F||F.bapt)return false;const I=lnBaptInfo(f),g=I.giver,old=facRel(f);F.bapt={t:S.turn,c,old,ord:[]};const me=f===S.player,B=F.bapt;
  if(c==='tauf'){const rel=g&&CHR.includes(facRel(g))?facRel(g):'christ';B.g=g;setStateRel(f,rel,'Taufe');
    for(const x of I.nb)try{relAdd(f,x,x===g?LN.relGiver:LN.relBapt,'Taufe');}catch(e){}
    if(g&&atWar(f,g))try{makePeace(f,g);dip(f,g).truce=LN.truce;}catch(e){}
    B.ord.push({v:-LN.ordV,until:S.turn+LN.ordT,l:'Unmut der alten Gefolgsleute'});B.thrT=S.turn+LN.thrT;
    if(me&&Math.random()<LN.rfP)B.rfT=S.turn+LN.rfMin+Math.floor(Math.random()*(LN.rfWin-LN.rfMin));
    if(me){addLog(`Die Taufe: ${relName(rel)} ist jetzt Staatsglaube.${g?` ${FACTIONS[g].name} und die christlichen Nachbarn begegnen dir freundlicher.`:''} Im Kernland murren die alten Gefolgsleute (Ordnung −${LN.ordV} für ${LN.ordT} Runden), die Beute sinkt auf 80 %, und ein Thronstreit wird wahrscheinlicher.`,true,'info');try{chronAdd('faith',`Die Taufe: Staatsglaube ${relName(rel)}`);}catch(e){}}
    else addLog(`${FACTIONS[f].name}: Der Anführer lässt sich taufen und schließt Frieden mit den christlichen Nachbarn.`,true,'info');}
  else{for(const x of I.nb)try{relAdd(f,x,LN.relTreue,'Treue zu den alten Göttern');}catch(e){}
    B.ord.push({v:LN.ordV,until:S.turn+LN.ordT,l:'Gefolgsleute zufrieden'});scenFame(f,LN.fame);
    if(me){addLog(`Du bleibst den alten Göttern treu. Die Gefolgsleute jubeln (Ordnung +${LN.ordV} im Kernland für ${LN.ordT} Runden), die christlichen Nachbarn werden kühler.`,true,'info');try{chronAdd('faith','Treue zu den alten Göttern');}catch(e){}}}
  return true;}
function lnEvTauf(){const f=S.player,I=lnBaptInfo(f),g=I.giver,gn=g?FACTIONS[g].name:'Die christlichen Nachbarn',rel=g&&CHR.includes(facRel(g))?facRel(g):'christ';
  return{E:{id:'ln_tauf',img:heroImg('vk_e1_taufe',0,false)?'vk_e1_taufe':'ev_mission',eb:'Glaubenswechsel',title:()=>'Taufe oder alte Götter?',
    text:()=>`Deine Siedler leben Tür an Tür mit Christen. ${gn} bietet Frieden und Freundschaft, wenn du dich taufen lässt, so wie einst Guthrum und Rollo. Doch die alten Jarle murren: Sie wollen bei Thor und Odin bleiben. ${g&&atWar(f,g)?'Der Krieg mit '+gn+' würde mit einem Waffenstillstand enden. ':''}Wie entscheidest du?`,
    opts:[{label:'Taufe annehmen',desc:()=>`Staatsglaube ${relName(rel)}. Frieden und Beziehungen besser, Beute ×0,8. Aber Ordnung −${LN.ordV} im Kernland für ${LN.ordT} Runden, Thronstreit wahrscheinlicher.`,fx:ff=>{lnBapt(ff,'tauf');return'Du bist getauft.';}},
      {label:'Den alten Göttern treu bleiben',desc:()=>`Ruhm +, Ordnung +${LN.ordV} im Kernland für ${LN.ordT} Runden. Die Beziehungen zu den Christen sinken.`,fx:ff=>{lnBapt(ff,'treue');return'Die alten Götter bleiben.';}}]},ctx:{}};}
function lnEvRueck(){const f=S.player,B=S.fac[f].bapt,old=B&&B.old;
  return{E:{id:'ln_rueck',img:'ev_thron',eb:'Rückfall der Jarle',title:()=>'Die Jarle murren',
    text:()=>'Seit der Taufe sind einige Jahre vergangen. Im Kernland opfern manche Jarle wieder heimlich den alten Göttern und fordern, dass der Hof zu ihnen zurückkehrt. Gibst du nach, oder bleibst du standhaft?',
    opts:[{label:'Nachgeben',desc:()=>`Der alte Glaube (${relName(old||'germ')}) kehrt zurück. Die Beziehungen zu den Christen sinken.`,fx:ff=>{const I=lnBaptInfo(ff);if(old)setStateRel(ff,old,'Rückfall der Jarle');for(const x of I.nb)try{relAdd(ff,x,LN.relRueck,'Rückfall');}catch(e){}if(B)B.c='rueck';return'Der alte Glaube kehrt zurück.';}},
      {label:'Standhaft bleiben',desc:()=>`Ordnung −${LN.ordV} im Kernland für ${LN.ordT} Runden.`,fx:ff=>{if(B)B.ord.push({v:-LN.ordV,until:S.turn+LN.ordT,l:'Streit mit den Jarlen'});return'Du bleibst standhaft.';}}]},ctx:{}};}
function lnRunQ(done){const Q=S&&S.lnQ;if(!Q||!Q.length||!alive(S.player)||S.mp){done();return;}const x=Q.shift();let ev=null;
  if(x.k==='ueb'){if(ubCan(S.player).ok){ubWindow(S.player,()=>lnRunQ(done));return;}S.fac[S.player].ubQ=null;lnRunQ(done);return;}
  try{if(x.k==='tauf'){if(lnBaptOk(S.player))ev=lnEvTauf();else S.fac[S.player].baptQ=0;}else if(x.k==='rueck'){const B=S.fac[S.player].bapt;if(B&&B.c==='tauf')ev=lnEvRueck();}}catch(e){console.warn('Landnahme Ereignis',e);}
  if(!ev){lnRunQ(done);return;}showEvent(ev.E,ev.ctx,()=>lnRunQ(done));}
{const _e=runEvents;runEvents=function(done){_e(()=>lnRunQ(done));};}
// Runde: Stufen, Unruhe, KI-Landnahme (selten), Taufe-Angebot, Rückfall
function lnRound(){if(!S||!S.prov)return;
  for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(!P.ln)continue;if(P.lnF!==P.owner){P.ln=0;P.lnF=null;continue;}
    const age=S.turn-(P.lnT||0),me=P.owner===S.player;
    if(P.ln===1&&age>=LN.t2){P.ln=2;if(me)addLog(`${PROV_DEF[i].name} ist jetzt eine Siedlung: Steuern und Wachstum +${Math.round(LN.eco[2]*100)} %.`,true,'good');}
    else if(P.ln===2&&age>=LN.t3){P.ln=3;if(me)addLog(`${PROV_DEF[i].name} ist jetzt eure Heimat: Steuern und Wachstum +${Math.round(LN.eco[3]*100)} %.`,true,'good');}
    if(P.unrest>0)P.unrest=Math.max(0,P.unrest-LN.unrest[P.ln]);}
  for(const f of PLAYABLE){if(!alive(f)||f==='horde')continue;const F=S.fac[f];F.settled=lnSettled(f);if(!raidKind(f))continue;
    if(F.home0==null&&F.kern==null){const cp=capitalOf(f);if(cp!=null)F.home0=PROV_DEF[cp].reg;}
    if(!isHumanP(f)){
      if((F.ubT==null||S.turn-F.ubT>=UB.again)&&Math.random()<UB.aiP&&ubCan(f).ok)try{ubDo(f,ubAiPick(f),true);}catch(e){console.warn('Übersiedlung KI',e);}
      if((F.lnAiT==null||S.turn-F.lnAiT>=LN.aiGap)&&Math.random()<LN.aiP){const L=provsOf(f).filter(pi=>lnCan(f,pi).ok);if(L.length){lnStart(f,L[Math.floor(Math.random()*L.length)]);F.lnAiT=S.turn;}}
      if(!F.bapt&&Math.random()<LN.aiBaptP&&lnBaptOk(f))lnBapt(f,'tauf',true);
    }else if(f===S.player&&!S.mp){
      if(!F.bapt&&!F.baptQ&&lnBaptOk(f)&&!(scenOn()&&S.scen.id==='wikinger')){F.baptQ=1;(S.lnQ=S.lnQ||[]).push({k:'tauf'});}
      if((F.ubQ==null||S.turn-F.ubQ>=UB.again)&&!(S.lnQ||[]).some(q=>q.k==='ueb')&&ubCan(f).ok){F.ubQ=S.turn;(S.lnQ=S.lnQ||[]).push({k:'ueb'});}
      const B=F.bapt;if(B&&B.c==='tauf'&&B.rfT!=null&&!B.rfDone&&S.turn>=B.rfT){B.rfDone=1;(S.lnQ=S.lnQ||[]).push({k:'rueck'});}}}}
{const _f=faithRound;faithRound=function(){const snap={};try{for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(P.owner&&P.owner!=='frei'&&P.owner!=='horde')snap[i]=[P.cul,P.cp||0];}}catch(e){}
  _f();try{lnCulture(snap);lnRound();}catch(e){console.warn('Landnahme',e);}};}
// Ordnung im Kernland (Taufe: Unmut, Treue: zufrieden, Rückfall-Streit)
{const _o=orderParts;orderParts=function(pi){const L=_o(pi);try{const o=S.prov[pi].owner,B=o&&o!=='frei'&&S.fac[o]&&S.fac[o].bapt;if(B&&B.ord&&B.ord.length&&lnCore(o,pi))for(const m of B.ord)if(m.until>=S.turn)L.push([m.l,m.v]);}catch(e){}return L;};}
// Thronstreit nach der Taufe einmal wahrscheinlicher (30 Runden lang)
{const _rv=dynRival;dynRival=function(f){const x=_rv(f);try{const B=S.fac[f]&&S.fac[f].bapt;if(x&&B&&B.thrT!=null&&S.turn<=B.thrT)x.p=Math.min(0.6,x.p*LN.thrMul);}catch(e){}return x;};}
// Provinzfenster
function lnHtml(pi){try{const P=S.prov[pi],f=S.player;if(!P||P.owner!==f||!raidKind(f))return'';const L=lnOf(pi),n=lnSettled(f);let h='';
  if(L){const left=L<3?Math.max(0,(L===1?LN.t2:LN.t3)-(S.turn-P.lnT)):0;
    h+=`<div class="pk2card slim"><div><span class="eyebrow">Landnahme</span><b>${LN_NAME[L]}</b><small>Steuern und Wachstum +${Math.round(LN.eco[L]*100)} %, die Unruhe sinkt.${L<3?` Nächste Stufe „${LN_NAME[L+1]}“ in ${left} ${left===1?'Runde':'Runden'}.`:' Höchste Stufe.'}</small></div></div>`;
    if(L===3){const u=ubCan(f,pi);h+=`<div class="row"><button class="btn${u.ok?' primary':''}" data-act="uebopen"${u.ok?'':' disabled'}>🏠 Die Heimat verlegen</button></div><p class="note" style="margin:2px 0 0">${u.ok?`Dein Hof zieht hierher: ${esc(ubRegName(u.newReg))} wird das Kernland. Du entscheidest, was aus ${esc(ubRegName(u.oldReg))} wird.`:esc(u.why)+'.'}</p>`;}
    const fc=facCul(f);if(fc&&P.cul&&P.cul!==fc)h+=`<p class="note" style="margin:4px 0 0">${fc==='nordisch'&&P.cul==='britisch'?'Danelag: nordische und angelsächsische Siedler mischen sich.':'Mischkultur: Siedler und Einheimische mischen sich.'} Die Angleichung geht ${Math.round((LN.culFac-1)*100)} % schneller.</p>`;
  }else{const c=lnCan(f,pi);if(!c.home){const reg=PROV_DEF[pi].reg;
    h+=`<div class="row"><button class="btn${c.ok?' primary':''}" data-act="landnahme"${c.ok?'':' disabled'}>🏕 Hier siedeln – Landnahme · ${lnCost()} Gold</button></div><p class="note" style="margin:2px 0 0">${c.ok?`Aus dem Lager wird nach ${LN.t2} Runden eine Siedlung, später die Heimat: Steuern und Wachstum +10, +20, +30 %.`:esc(c.why)+'.'} Plünderungen in dieser Region: ${lnRaids(f,reg)} von ${LN.raids}.</p>`;
    if(lnCulFac(pi)>1&&facCul(f)&&P.cul!==facCul(f))h+=`<p class="note" style="margin:4px 0 0">Nachbar einer Siedlung: Die Kultur gleicht sich ${Math.round((LN.adjFac-1)*100)} % schneller an.</p>`;}}
  if(n)h+=`<p class="note" style="margin:4px 0 0">Gesiedelte Provinzen: ${n}. ${n>=LN.setN?`Die Raub-Beute beträgt nur noch ${Math.round(lnLoot(f)*100)} %, Bauen in gesiedelten Provinzen ist 10 % günstiger.`:`Ab ${LN.setN} gesiedelten Provinzen sinkt die Raub-Beute auf 80 %, dafür wird Bauen dort 10 % günstiger.`}</p>`;
  return h;}catch(e){return'';}}
// Geschichte „Wikinger“: Schritte Landnahme und Wedmore. Die englischen Reiche und das Frankenreich sind christlich (Taufe, Frieden), der Zufallswurf der Provinzglauben gilt hier nicht.
{const _s=startScenario;startScenario=function(id){_s.apply(this,arguments);try{const D=SCEN[id];if(D&&D.christ)for(const f of D.christ){const F=S.fac[f];if(!F)continue;F.rel='christ';for(const pi of provsOf(f)){S.prov[pi].rel='christ';S.prov[pi].rp=0;}}}catch(e){console.warn('Glaube Geschichte',e);}};}
// v205 (W4): Kinosequenzen der Geschichte Wikinger (Bilder pk_vk, Erzähler audio/x_wikinger_kino.json; v215: k5/k6 mit pk_vk2 und audio/x_wikinger_kino2.json). Jede läuft nur einmal je Partie (Merker in S.scen.flags.vk_*), überspringbar wie alle Sequenzen.
const VK_KINO={intro:{eb:"Lindisfarne · 793",title:"Segel im Morgennebel",keys:['wikinger_kino1'],ikeys:["vk_k1_fjord","vk_k1_sturm","vk_k1_kloster","vk_k1_flucht","vk_k1_beute"],text:"Im Frühjahr des Jahres siebenhundertdreiundneunzig liegt Nebel über dem Fjord. Die Männer stoßen die Langschiffe ins Wasser, schmal, schnell und mit flachem Kiel. Draußen auf dem offenen Meer packt sie der Sturm, doch die Schiffe halten. Nach Tagen taucht im Westen eine Insel auf, und auf ihr ein Kloster. Lindisfarne. Die Mönche haben keine Mauern und keine Waffen, nur Bücher, Kelche und Reliquien. Als die Glocke läutet, sind die Nordmänner schon am Strand. Am Abend liegt die Beute im Sand: Silber, Seide, Gefangene. In ganz England wird man sagen, nie habe man solchen Schrecken gesehen. Für die Männer aus dem Norden aber beginnt eine neue Zeit. Wer Schiffe hat, dem gehört die Küste."},
  k2:{eb:"Themse · 865",title:"Das Große Heer",keys:['wikinger_kino2'],ikeys:["vk_k2_flotte","vk_k2_lager","vk_k2_jorvik","vk_k2_thing"],text:"Siebzig Jahre lang kommen sie im Sommer und fahren im Herbst wieder heim. Doch im Jahr achthundertfünfundsechzig ist es anders. Hunderte Schiffe laufen in die Themse ein. Die Engländer nennen es das Große Heer. Diesmal wollen die Nordmänner nicht nur rauben, sondern bleiben. Sie werfen Wälle am Fluss auf und überwintern im Land. Ein Jahr später fällt Eoforwic, die Stadt der Northumbrier. Die Dänen nennen sie Jorvik. Im Winterlager tritt das Thing zusammen. Die Jarle streiten, wem welches Land gehört, und wer als nächster König fallen soll. Ein Königreich nach dem anderen beugt sich. Nur im Süden hält noch Wessex stand."},
  k3:{eb:"Edington · 878",title:"Edington",keys:['wikinger_kino3'],ikeys:["vk_k3_burh","vk_k3_schildwall"],text:"Im Frühjahr achthundertachtundsiebzig steht alles auf einer Karte. Der König von Wessex hat sich in die Sümpfe zurückgezogen, doch er hat ein neues Heer gesammelt. Bei Edington treffen die Heere aufeinander. Schild an Schild stehen die Männer im Regen, so dicht, dass kein Speer dazwischen passt. Stundenlang drückt die Mauer aus Holz und Eisen gegen die andere. Wer zuerst weicht, ist verloren. Auf dem Hügel dahinter wachsen die Wälle der ersten Burhs, befestigte Orte, in die sich das Land retten kann. Am Ende dieses Tages entscheidet sich, ob England ein Land der Angelsachsen bleibt oder ein Land der Nordmänner wird."},
  k5:{eb:"Ostweg · 900",title:"Der Weg der Waräger",keys:['wikinger_kino5'],ikeys:["vk_k4_fluss","vk_k4_schleppe","vk_k4_stromschnellen","vk_k4_kiew","vk_k4_miklagard","vk_k4_garde"],text:"Im Osten führen keine Meere ins Innere des Landes, sondern Flüsse. Schweden und Nordmänner rudern über den Ladogasee nach Holmgard, das die Slawen Nowgorod nennen. Dann ziehen sie die Boote auf Rollen über Land, bis sie den Dnepr erreichen. An den Stromschnellen tragen sie Schiffe und Ladung am Ufer entlang, während Reiter aus der Steppe lauern. Am Ende des Flusses liegt Kiew, und weiter im Süden das Schwarze Meer. Dahinter steht die größte Stadt der Welt: Konstantinopel, das die Nordmänner Miklagard nennen. Der Kaiser bezahlt die Fremden aus dem Norden gut. Als Warägergarde schützen sie ihn mit ihren Äxten, und manche kehren reich wie Könige heim."},
  k6:{eb:"Nordmeer · 985",title:"Über das Nordmeer",keys:['wikinger_kino6'],ikeys:["vk_k5_island","vk_k5_groenland","vk_k5_vinland","vk_k5_saga"],text:"Im Westen liegt nichts als Wasser, so glaubte man. Doch um das Jahr achthundertsiebzig finden Siedler eine Insel aus Feuer und Eis. Auf Island gibt es keinen König. Einmal im Jahr treffen sich die freien Bauern am Thingplatz zwischen den Felsen und sprechen Recht. Hundert Jahre später segelt Erik der Rote, aus Island verbannt, noch weiter nach Westen und findet ein grünes Land zwischen den Gletschern. Sein Sohn Leif fährt um das Jahr tausend über das Meer und betritt eine Küste mit Wäldern, Wiesen und wildem Wein. Er nennt sie Vinland. Die Siedlung hält nicht lange. Doch fünfhundert Jahre vor Kolumbus haben Nordmänner Amerika gesehen."},
  e1:{eb:"Ende · Die Taufe",title:"Die Taufe",keys:['wikinger_kino4a'],ikeys:["vk_e1_taufe","vk_e1_vertrag","vk_e1_danelag"],text:"Nach der Schlacht kommt der Frieden, und mit ihm eine Taufe. Der Heerführer der Dänen steigt in den Fluss, und der König von Wessex hebt ihn als Pate aus dem Wasser. Ein Vertrag teilt das Land: Der Westen bleibt den Angelsachsen, der Osten wird zum Danelag, dem Land, in dem das Recht der Dänen gilt. Aus Kriegern werden Bauern, aus Lagern Dörfer. Ihre Kinder sprechen bald eine Mischung aus beiden Sprachen. Viele Wörter, die man in England bis heute spricht, kamen in diesen Jahren über das Meer. Der Jarl ist nun ein Herr über Felder und Höfe. Die alten Götter verblassen, aber die Geschichten bleiben."},
  e2:{eb:"Ende · Die alten Götter",title:"Treue zu den alten Göttern",keys:['wikinger_kino4b'],ikeys:["vk_e2_opfer","vk_e2_westen"],text:"Nicht alle beugen sich. In der Nacht brennt ein Opferfeuer, und die Männer schwören bei Odin und Thor, dass sie keinem fremden Gott dienen werden. Am Thingstein wird beschlossen: Wer bleiben will, mag bleiben. Wer frei sein will, fährt weiter. Und so stechen die Schiffe wieder in See, nach Westen, über ein Meer, das noch niemand vermessen hat. Island, Grönland, und weiter, zu einem Land mit Wäldern und wilden Trauben. Die Saga der Nordmänner endet nicht an einer Küste. Sie endet dort, wo der Horizont aufhört."}};
function vkCine(id){try{const Z=S&&S.scen;if(!Z||Z.id!=='wikinger'||S.mp||!VK_KINO[id])return null;Z.flags=Z.flags||{};if(Z.flags['vk_'+id])return null;Z.flags['vk_'+id]=1;try{pkLoad('pk_vk');pkLoad('pk_vk2');}catch(e){}const c=Object.assign({pack:null},VK_KINO[id]);c.imgs=cineImgs(c.ikeys);return c;}catch(e){console.warn('Kino',e);return null;}}
function vkEnd(id){try{const c=vkCine(id);if(c)setTimeout(()=>{try{playCine(c,()=>{});}catch(e){console.warn('Kino',e);}},60);}catch(e){}}
function stVk(sid,st,s){return st.ki===0?(st.vkey?[st.vkey]:[]):[sid+'_k'+(st.ki||s.i+1)];}
Object.assign(SC_COND,{landnahme:(f,g)=>[provsOf(f).some(pi=>PROV_DEF[pi].reg==='britannien'&&lnOf(pi)>=2)?1:0,1]});
{const _sn=scenNeed;scenNeed=function(f,g){if(g&&g.cond==='landnahme')return 16;if(g&&g.cond==='choice'&&g.flag==='wedmore')return 28;/* v218: Alfred-Phase (Chippenham-Winter, Fyrd, Edington) */return _sn(f,g);};}
/* ===== v214: Übersiedlung – „Die Heimat verlegen“ (Entscheidung Moritz 28.10.) ===== */
// Stellschrauben: again = Runden bis zur nächsten Übersiedlung/zum erneuten Angebot, unrest = Unruhe in der alten Heimat bei „behalten“,
// give = Gold je Steuer-Gold bei „aufgeben“ (provIncome schließt den Epochenfaktor schon ein), units/roles = Gefolge bei „aufgeben“,
// jarl = Größe des Jarl-Heeres bei „Lehen“ (Tribut: vorhandene Vasallenabgabe vassalTribute, ein Viertel der Steuern), aiP/aiW = KI (je Runde, Gewichte)
const UB={again:30,unrest:1,give:5,units:2,roles:{see:['sword','sword'],steppe:['cav','missile']},jarl:[2,5],aiP:0.02,aiW:{lehen:0.7,behalten:0.2,aufgeben:0.1}};
const UB_MODES=['behalten','lehen','aufgeben'];
function ubRegName(r){return r!=null&&REG[r]?REG[r].name:'der alten Heimat';}
// Region des alten Kernlands: F.kern (nach einer Übersiedlung), sonst die Region der ersten Hauptstadt (F.home0)
function ubKern(f){const F=S&&S.fac&&S.fac[f];return F?(F.kern!=null?F.kern:F.home0!=null?F.home0:null):null;}
function ubCan(f,pi){const F=S&&S.fac&&S.fac[f];if(!F||!alive(f))return{ok:false,why:'Kein Reich'};if(!raidKind(f))return{ok:false,why:'Nur Raubvölker verlegen ihre Heimat'};
  if(S.mp&&isHumanP(f))return{ok:false,why:'Nicht im Mehrspielermodus'};
  if(pi==null)pi=capitalOf(f);if(pi==null||!S.prov[pi]||S.prov[pi].owner!==f)return{ok:false,why:'Keine Heimat-Provinz'};
  if(lnOf(pi)!==3)return{ok:false,why:'Nur eine Provinz mit Landnahme-Stufe Heimat kommt in Frage'};
  if(capitalOf(f)!==pi)return{ok:false,why:'Dein Hof muss hier stehen: Verlege erst die Hauptstadt hierher'};
  if(F.ubT!=null&&S.turn-F.ubT<UB.again)return{ok:false,why:`Erst in ${UB.again-(S.turn-F.ubT)} Runden wieder möglich`};
  const nr=PROV_DEF[pi].reg,or=ubKern(f);if(or==null||or===nr)return{ok:false,why:'Die alte Heimat liegt in derselben Region'};
  const ps=provsOf(f).filter(q=>PROV_DEF[q].reg===or&&!isCapProv(q));if(!ps.length)return{ok:false,why:`Du hast keine Provinzen mehr in ${ubRegName(or)}`};
  const tax=ps.reduce((a,q)=>a+provIncome(q),0),slot=!S.mp&&!!pk2Slot();
  return{ok:true,pi,newReg:nr,oldReg:or,ps,tax:Math.round(tax),give:Math.round(tax*UB.give),tr:Math.round(tax*0.25),slot};}
// Heere der alten Heimat ziehen in die neue Heimat-Provinz
function ubArmiesHome(f,c){let n=0;for(const a of S.armies)if(a.f===f&&!a.boat&&c.ps.includes(a.p)){a.p=c.pi;a.goal=null;a.fz=null;n++;}return n;}
function ubAiPick(f){const c=ubCan(f);let r=Math.random(),k=null;for(const m of['lehen','behalten','aufgeben']){r-=UB.aiW[m];if(r<=0){k=m;break;}}k=k||'behalten';if(k==='lehen'&&!(c.ok&&c.slot))k='behalten';return k;}
function ubDo(f,mode,ai){const c=ubCan(f);if(!c.ok||!UB_MODES.includes(mode))return false;if(mode==='lehen'&&!c.slot)return false;
  const F=S.fac[f],me=f===S.player,n=c.ps.length,oldN=ubRegName(c.oldReg),newN=ubRegName(c.newReg);let msg='',sl=null;
  if(mode==='behalten'){for(const q of c.ps){const P=S.prov[q];P.unrest=Math.min(6,(P.unrest||0)+UB.unrest);P.uw='Die Jarle fühlen sich verlassen';}
    msg=`Der Hof ist übersiedelt: ${newN} ist jetzt das Kernland. Die ${n} ${n===1?'Provinz':'Provinzen'} in ${oldN} bleiben dein, doch die Jarle dort fühlen sich verlassen (Unruhe +${UB.unrest}).`;}
  else if(mode==='lehen'){ubArmiesHome(f,c);const _dw=declareWar;declareWar=function(){};// das neue Jarltum erklärt dem Lehnsherrn keinen Krieg
    try{sl=pk2Realm(f,c.ps,{name:`Jarltum ${oldN}`,ruler:orName(newPerson('m',38),f).n,k:'leh',units:0,img:'vk_e1_danelag'});}finally{declareWar=_dw;}
    if(!sl)return false;try{createArmy(sl,c.ps[0],PK2_ROLES.slice(0,clamp(1+n,UB.jarl[0],UB.jarl[1])),1);}catch(e){console.warn('Jarl-Heer',e);}// pk2Realm baut im Szenario kein Heer (pk1F = 0)
    makeVassal(f,sl);relAdd(f,sl,30,'Lehen vergeben');const R=pk2S().R[sl];if(R)R.vas=S.turn;
    msg=`Der Hof ist übersiedelt: ${newN} ist jetzt das Kernland. ${FACTIONS[sl].name} (${n} ${n===1?'Provinz':'Provinzen'}) ist dein Vasall, verbündet, und zahlt dir ein Viertel seiner Steuern, etwa ${c.tr} Gold je Runde. Deine Heere dort ziehen in die neue Heimat.`;}
  else{ubArmiesHome(f,c);F.gold+=c.give;
    for(const q of c.ps){const P=S.prov[q];P[OWN()]='frei';P.gar=Math.ceil(garMax(q)*0.7);P.unrest=0;P.rebel=0;P.build=null;P.q=null;P.ln=0;P.lnF=null;if(S.sieges&&S.sieges[q])delete S.sieges[q];}
    const roles=(UB.roles[raidKind(f)]||UB.roles.see).slice(0,UB.units);let add=0;
    for(const r of roles){const A=S.armies.filter(a=>a.f===f&&!a.boat&&PROV_DEF[a.p]&&PROV_DEF[a.p].reg===c.newReg&&a.units.length<armyMax(f)).sort((a,b)=>a.units.length-b.units.length)[0];
      if(A)A.units.push(newUnit(f,r));else createArmy(f,c.pi,[r],1);add++;}
    msg=`Der Hof ist übersiedelt: ${newN} ist jetzt das Kernland. Die ${n} ${n===1?'Provinz':'Provinzen'} in ${oldN} sind frei. Du erhältst ${c.give} Gold, ${add} ${add===1?'Einheit':'Einheiten'} Gefolge stoßen zu deinen Heeren.`;}
  F.kern=c.newReg;F.home0=c.newReg;F.ubT=S.turn;F.ubQ=S.turn;F.ubN=(F.ubN||0)+1;F.ubMode=mode;
  try{SN_CACHE.delete(f);}catch(e){}
  if(me){addLog(msg,true,'info');try{chronAdd('hist',`Heimat nach ${newN} verlegt (${mode==='lehen'?'Lehen':mode==='aufgeben'?'alte Heimat aufgegeben':'alte Heimat behalten'})`);}catch(e){}}
  else addLog(`${FACTIONS[f].name}: Der Hof zieht nach ${newN}. ${mode==='lehen'?'Die alte Heimat wird einem Jarl als Lehen gegeben.':mode==='aufgeben'?'Die alte Heimat wird aufgegeben.':'Die alte Heimat bleibt im Reich.'}`,knows(f),'info');
  try{refreshOwnership();}catch(e){}return true;}
// Fenster wie das der Taufe: Bild, Text, Knöpfe untereinander (Erklärkarten: HELP_ACT act:ueb:*)
function ubWindow(f,done){done=done||(()=>{});const c=ubCan(f);if(!c.ok){toast(c.why);done();return;}
  const F=S.fac[f],oldN=ubRegName(c.oldReg),newN=ubRegName(c.newReg),city=PROV_DEF[c.pi].city||PROV_DEF[c.pi].name,n=c.ps.length,pl=n===1?'Provinz':'Provinzen';
  const opt=(k,t,d,dis)=>`<button class="rcard evopt" data-act="ueb:${k}"${dis?' disabled':''}><b>${t}</b><small>${d}</small></button>`;
  showModal(`${heroOr('vk_kap_landnahme','ev_thron',S.turn)}<p class="eyebrow" style="margin:0 0 6px">Übersiedlung</p><h2>Die Heimat verlegen</h2><p class="sub">${fmtYear(S.year)} · ${esc(city)}</p>
    <p>Dein Hof sitzt jetzt in ${esc(city)}, mitten in ${esc(newN)}. Dein Reich hat noch ${n} ${pl} in ${esc(oldN)}, dem alten Land. Wenn du die Heimat verlegst, wird ${esc(newN)} das Kernland: Dorthin richten sich künftig die Ordnung nach Taufe und Treue. Was soll aus ${esc(oldN)} werden?</p>
    <div class="list" style="margin-top:12px">
      ${opt('behalten','Die alte Heimat behalten',`Alle ${n} ${pl} bleiben dein. Die Jarle fühlen sich verlassen: Unruhe +${UB.unrest} dort, einmalig.`)}
      ${opt('lehen','Einem Jarl als Lehen geben',c.slot?`Ein neues Jarltum übernimmt die ${n} ${pl}, wird dein Vasall und zahlt dir ein Viertel seiner Steuern: etwa ${c.tr} Gold je Runde. Deine Heere dort ziehen in die neue Heimat.`:'Gerade ist kein Jarl bereit, das Land zu übernehmen.',!c.slot)}
      ${opt('aufgeben','Die alte Heimat aufgeben',`Die ${n} ${pl} werden frei. Du erhältst sofort ${c.give} Gold und bis zu ${UB.units} Einheiten Gefolge für deine Heere in der neuen Heimat.`)}
      ${opt('spaeter','Später entscheiden','Es ändert sich nichts. Im Fenster dieser Provinz kannst du es jederzeit wählen.')}
    </div>`,[]);noX();
  document.querySelectorAll('#dialog [data-act^="ueb:"]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const k=b.dataset.act.slice(4);closeModal();
    if(k==='spaeter'){F.ubQ=S.turn;AUDIO.sfx('click');done();return;}
    if(ubDo(f,k)){AUDIO.sfx('horn');toast('Die Heimat ist verlegt');}else toast('Das geht gerade nicht');
    try{refreshOwnership();}catch(e){}refresh();done();});}
// Die erste Hauptstadt-Region merken, bevor der Hof das erste Mal zieht
{const _m=moveCap;moveCap=function(f,pi){const F=S.fac[f],old=capitalOf(f),r=_m(f,pi);try{if(r&&F&&F.home0==null&&F.kern==null&&old!=null)F.home0=PROV_DEF[old].reg;}catch(e){}return r;};}
{const _sc=scenChoice;scenChoice=function(act){try{if(act==='wedmore_tauf'||act==='wedmore_treue'){S.scen.flags.wedmore=1;lnBapt(S.player,act==='wedmore_tauf'?'tauf':'treue');vkEnd(act==='wedmore_tauf'?'e1':'e2');}}catch(e){console.warn('Wedmore',e);}return _sc(act);};}
// Nachbarn gleicher Kultur: Kriegsgrund „Landsleute befreien“, wenn ihr Volk im Reich des Spielers verärgert ist
function vmFree(f,x){if(!S||!S.vm||x!==S.player||!vmOn())return null;const c=facCul(f),V=c&&vmOf(c);if(!V||V.z>VM_BAD)return null;return provsOf(x).some(pi=>S.prov[pi].cul===c&&[...ADJ[pi]].some(q=>S.prov[q].owner===f))?c:null;}
{const _c=cbOf;cbOf=function(f,x){const out=_c(f,x);try{const c=vmFree(f,x);if(c)out.push({k:'befreien',n:'Landsleute befreien',d:`Die ${vmName(c)} im Reich von ${FACTIONS[x].name} sind verärgert und rufen um Hilfe.`});}catch(e){}return out;};}
{const _w=warMood;warMood=function(f,e,myP){const v=_w(f,e,myP);try{if(vmFree(f,e))return v+0.25;}catch(er){}return v;};}
// Oberfläche: Karten unter Hof › Stände und Völker
function vmRgba(hex,a){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return`rgba(160,120,60,${a})`;const n=parseInt(m[1],16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
function vmCardHtml(c){const V=vmOf(c),me=S.player,ps=vmProvs(c),nm=vmName(c),z=Math.round(V.z),st=vmState(V.z),col=(CULT[c]&&CULT[c].c)||'#a07a3a';
  const vars=vmVarsOf(c),W=V.wish&&VM_WISH[V.wish.k],cost=W&&W.cost?W.cost():0,pcd=(V.pcd||0)>S.turn;
  const fx=[];if(st==='good'){fx.push(`<li class="ok">✦ Ordnung +1 in ihren Provinzen</li>`);if(vars.length)fx.push(`<li class="ok">⚔ Ihre Krieger dienen dir: ${vars.map(k=>esc(VARIANTS[k].n)).join(', ')} (ausheben in ihren Provinzen)</li>`);if(V.pol==='res')fx.push(`<li class="ok">✦ Vielvölkerreich: Steuern +3 %</li>`);}
  else if(st==='bad')fx.push(`<li class="bad">⚠ Ordnung ${fmtNum(-pk1F())} in ihren Provinzen${V.w!=null?` · Abfall in ${Math.max(0,V.w-S.turn)} ${V.w-S.turn===1?'Runde':'Runden'}`:''}</li>`);
  else fx.push(`<li>Ab ${VM_GOOD}: Ordnung +1 dort${vars.length?' und eigene Truppen ('+vars.map(k=>esc(VARIANTS[k].n)).join(', ')+')':''}. Bei ${fmtNum(vmBad())} und weniger droht Abfall.</li>`);
  if(V.dul>S.turn)fx.push(`<li class="ok">✦ Glaube geduldet (noch ${V.dul-S.turn} Runden)</li>`);if(V.prom>S.turn)fx.push(`<li>✋ Friedensschwur gegenüber Stammverwandten (noch ${V.prom-S.turn} Runden)</li>`);
  const D=(V.d||[]).filter(x=>Math.abs(x[1])>=0.1).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);
  return`<div class="vmcard ${st}" id="vm_${c}" style="--vc:${col};background-image:radial-gradient(120% 120% at 0% 0%,${vmRgba(col,0.28)},transparent 62%),linear-gradient(180deg,#33291d,#1d1610)">
  <div class="vmpor" style="background-image:url('${vmImgUrl(c)}')"><span class="vmband">${ps.length} Provinzen</span></div>
  <div class="vmbody"><span class="eyebrow">Volk in deinem Reich</span><h3 class="vmname">Die ${esc(nm)}</h3>
  <div class="vmmood"><span class="vmtrack"><i style="width:${z}%"></i><s style="left:${vmBad()}%"></s><s style="left:${VM_GOOD}%"></s></span><b class="num">${z}</b><em>${vmWord(V.z)}</em></div>
  ${D.length?`<small class="muted vmwhy">${D.map(([w,x])=>`${esc(w)} ${fmtNum(x)}`).join(' · ')}</small>`:''}
  ${W?`<div class="vmwish"><span class="eyebrow">Ihr Gesandter bittet: ${esc(W.n)}</span><q>${esc(W.q)}</q><div class="row"><button class="btn primary" data-vm="g:${c}"${S.fac[me].gold<cost?' disabled':''}>Gewähren<small>${esc(W.g(c))} · Zufriedenheit +${W.z}</small></button><button class="btn" data-vm="n:${c}">Ablehnen<small>Zufriedenheit −8</small></button></div></div>`:`<p class="vmquiet">Ihre Gesandten haben gerade kein Anliegen.</p>`}
  <div class="vmpol"><span class="eyebrow">Deine Haltung</span><div class="seg">${['acc','none','res'].map(p=>`<button data-vm="p:${c}:${p}" class="${V.pol===p?'on':''}"${pcd&&V.pol!==p?' disabled':''}>${VM_POL[p].n}</button>`).join('')}</div><small>${esc(VM_POL[V.pol||'none'].d)}${pcd?` Wechsel wieder in ${V.pcd-S.turn} Runden.`:''}</small></div>
  <ul class="vmfx">${fx.join('')}</ul></div></div>`;}
// v200: Reichsvolk und Anteile der Völker (nur Anzeige)
function rkHtml(f){const fc=facCul(f);if(!fc)return'';const own=provsOf(f),n=own.length;if(!n)return'';const cnt={};for(const pi of own){const c=S.prov[pi].cul||fc;cnt[c]=(cnt[c]||0)+1;}
  const K=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||(a===fc?-1:b===fc?1:0)),rows=[];let rest=0;for(const c of K){if(c!==fc&&cnt[c]/n<0.03)rest+=cnt[c];else rows.push([c,cnt[c]]);}if(rest)rows.push([null,rest]);
  return`<div class="rkhead"><div class="rktile" data-help="Dein Reichsvolk bestimmt, welche Kultur eroberte Provinzen mit der Zeit annehmen. Die Balken zeigen, wie viele deiner Provinzen von welchem Volk bewohnt sind."><b>Reichsvolk: ${esc(vmName(fc))}</b><p>Eroberte Provinzen nehmen mit der Zeit diese Kultur an. Völker mit mindestens ${VM_MIN} Provinzen haben eine eigene Stimme am Hof.</p><div class="rkbars">${rows.map(([c,k])=>`<div class="rkrow${c===fc?' own':''}"><span>${c?esc(vmName(c)):'Weitere'}</span><span class="rkbar"><i style="width:${Math.max(2,Math.round(k/n*100))}%"></i></span><span class="n">${k} · ${Math.round(k/n*100)} %</span></div>`).join('')}</div></div></div>`;}
function vmHtml(f){if(!vmOn()||f!==S.player)return'';const fc=facCul(f),A=S.vm||{},L=Object.keys(A).filter(c=>vmOf(c)).sort((a,b)=>A[a].z-A[b].z);
  let h=rkHtml(f)+`<div class="vmhead"><h3>Völker deines Reichs</h3><p class="note">Lebt ein fremdes Volk in mindestens ${VM_MIN} deiner Provinzen, schickt es Gesandte an deinen Hof. Zufriedene Völker stellen dir eigene Krieger und halten Ordnung. Verärgerte Völker sagen sich los.</p></div>`;
  if(L.length)h+=L.map(vmCardHtml).join('');
  else{const cnt={};for(const pi of provsOf(f)){const c=S.prov[pi].cul;if(c&&c!==fc&&CULT[c])cnt[c]=(cnt[c]||0)+1;}const K=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,4);
    h+=`<div class="vmcard empty"><div class="vmbody"><p class="vmquiet">Noch hat kein fremdes Volk Gesandte geschickt.${K.length?' In deinem Reich leben: '+K.map(c=>`${esc(vmName(c))} (${cnt[c]} von ${VM_MIN})`).join(', ')+'.':''}</p></div></div>`;}
  return h;}
{const _h=polHtml;polHtml=function(f){let h=_h(f);try{if(vmOn()&&!PKST.pk_p2)pkLoad('pk_p2').then(()=>{try{if(!$('#modal').hidden&&HOF_TAB==='pol'&&document.querySelector('#dialog [data-polgift]'))openHof('pol');}catch(e){}});}catch(e){}// v200: Völkerbilder fehlten beim ersten Öffnen
  try{if(vmOn())h=`<h3 class="vmsec">Stände</h3>`+h+vmHtml(f);}catch(e){console.warn('Völkermosaik Hof',e);}return h;};}
function vmOpen(c){openHof('pol');setTimeout(()=>{try{const el=document.getElementById('vm_'+c);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}},60);}
// Provinzansicht: welches Volk hier lebt und wie zufrieden es ist
{const _h=faithHtml;faithHtml=function(pi){let h=_h(pi);try{const V=vmProvOf(pi);if(V){const c=S.prov[pi].cul,st=vmState(V.z);
  h+=`<div class="pk2line vmline${st==='bad'?' bad':''}"><span>Hier leben ${esc(vmName(c))}</span>${govBar(V.z,st==='good'?'var(--good)':st==='bad'?'var(--danger)':'#d9b04a')}<b class="num">${Math.round(V.z)}</b><em>${V.w!=null?'Abfall droht':vmWord(V.z)}</em><button class="btn" data-vm="o:${c}">Am Hof</button></div>`;}}catch(e){}return h;};}
// „Jetzt wichtig“
{const _t=todoItems;todoItems=function(){const out=_t();try{if(S&&!S.over&&vmOn()&&S.vm){let add=0;for(const c in S.vm){const V=vmOf(c);if(!V)continue;
  if(V.w!=null){out.push({k:'vmw',ico:'🏳',warn:true,pr:94,n:Math.max(0,V.w-S.turn),t:`Die ${vmName(c)} wollen sich lossagen`,go:()=>vmOpen(c)});add++;}
  else if(V.wish){out.push({k:'vmwish',ico:'📜',pr:V.z<40?60:46,t:`Die ${vmName(c)} bitten: ${VM_WISH[V.wish.k].n}`,go:()=>vmOpen(c)});add++;}}
  if(add){out.forEach((x,i)=>{if(x.ix==null)x.ix=i;});out.sort((a,b)=>(b.pr||0)-(a.pr||0)||a.ix-b.ix);}}}catch(e){console.warn('Völkermosaik Hinweise',e);}return out;};}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-vm]');if(!b||!S)return;ev.stopPropagation();ev.preventDefault();if(b.disabled)return;const[k,c,p]=b.dataset.vm.split(':');
  try{if(k==='g'){if(vmGrant(c))AUDIO.sfx('coin');}else if(k==='n'){if(vmDeny(c))AUDIO.sfx('click');}else if(k==='p'){if(vmSetPol(c,p))AUDIO.sfx('click');}else if(k==='o'){AUDIO.sfx('click');vmOpen(c);return;}
    refresh();openHof('pol');setTimeout(()=>{try{const el=document.getElementById('vm_'+c);if(el)el.scrollIntoView({block:'center'});}catch(e){}},30);}catch(e){console.warn('Völkermosaik Knopf',e);}},true);

