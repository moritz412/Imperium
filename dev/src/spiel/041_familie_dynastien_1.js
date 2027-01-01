/* ===================== FAMILIE & DYNASTIEN PHASE 1 (Moritz 20.10.) =====================
   Echte Abstammung (pa = Eltern-ID), Enkel, Geschwister, Neffen, Ahnen mit Beinamen, Hausgesetze, Regentschaft mit Person,
   Ehen mit Gedächtnis (Ehepartner als Person, Blutrecht bl), Verlobungen, fremde Häuser in der Diplomatie, Familienereignisse. */
const LAWS={
  prim:{n:'Erstgeburt',d:'Söhne vor Töchtern, Töchter vor der Seitenlinie',fem:1},
  sal:{n:'Salisches Recht',d:'Nur Männer erben; über Töchter entsteht kein Anspruch',fem:0},
  sen:{n:'Seniorat',d:'Der älteste Mann des Hauses erbt, Brüder vor Söhnen',fem:0},
  best:{n:'Bestimmung durch den Herrscher',d:'Der Herrscher wählt unter seinen Söhnen; ohne Wahl erbt der fähigste',fem:0},
  wahl:{n:'Wahl',d:'Die Großen des Reiches wählen den fähigsten erwachsenen Mann des Hauses',fem:0},
  rep:{n:'Republik',d:'Niemand erbt. Stirbt das Oberhaupt, wählt die Versammlung einen Nachfolger, meist einen bekannten Feldherrn',fem:0}};
// Republiken der Zeit Napoleons (Kampagnen haben eigene Regeln); ruft sich jemand zum Kaiser aus, gilt wieder die Erbfolge
const REP_PID=new Set(['frankrep','rom_rep','usa','haiti','mexiko','zentralamerika','grosskolumbien','peru','chile','argentinien']);
function istRep(f){try{const F=S&&S.fac[f];return!!F&&!S.scen&&!F.emp&&ep()===4&&REP_PID.has(facPid(f));}catch(e){return false;}}
function lawFor(f){if(istRep(f))return'rep';try{const e=ep(),c=facCul(f),cap=capitalOf(f),d=cap!=null?PROV_DEF[cap]:null;
  if(/inka|tawantin/.test(f))return'best';if(/aztek|mexik|tenochtit|texcoc|tlacop|tlaxcal|maya|tarask/.test(f))return'wahl';
  if(c==='indigen'&&d&&d.lon<-60){if(/inka|tawantin|cusco|chimu|anden/.test(f))return'best';if(d.lat>8&&d.lat<26)return'wahl';return'prim';}
  if(/^hrr/.test(f)||(f==='polen'&&e>=3))return'wahl';
  if(/frank|frankreich/.test(f)&&e>=1)return'sal';
  if(c==='steppe'||/kiew|rus$|_rus|slawen|moskau|nowgorod|osman/.test(f))return e>=4&&!/osman/.test(f)?'prim':'sen';
  if(['chinesisch','japanisch','koreanisch','indisch','persisch','arabisch'].includes(c))return'best';
  if(c==='latein'&&e===0)return'best';
  return'prim';}catch(x){return'prim';}}
function lawOf(f){const D=S.fac[f]&&S.fac[f].dyn;if(!D)return'prim';if(istRep(f))return'rep';if(!D.law||D.law==='rep'||!LAWS[D.law])D.law=lawFor(f);return D.law;}
const BYN={weise:['der Weise','die Weise'],gerecht:['der Gerechte','die Gerechte'],kriegerisch:['der Kühne','die Kühne'],verwalter:['der Sparsame','die Sparsame'],bauherr:['der Baumeister','die Bauherrin'],volksnah:['der Gütige','die Gütige'],kaufmann:['der Reiche','die Reiche'],prunk:['der Prächtige','die Prächtige'],grausam:['der Grausame','die Grausame'],traege:['der Faule','die Träge'],kraenklich:['der Kranke','die Kränkliche']};
function bynameOf(p,reign){if(!p)return'';const w=p.sex==='f'?1:0,pos=dynPos(p);if(reign>=40&&pos>=2)return w?'die Große':'der Große';if(p.age>=74)return w?'die Alte':'der Alte';if(reign<=2&&p.age<40)return w?'die Glücklose':'der Glücklose';
  const t=(p.tr||[]).slice().sort((a,b)=>(RUL_TRAITS[b]&&RUL_TRAITS[b].neg?1:0)-(RUL_TRAITS[a]&&RUL_TRAITS[a].neg?1:0));const neg=t.filter(x=>RUL_TRAITS[x]&&RUL_TRAITS[x].neg),use=neg.length>=2?neg[0]:(t.find(x=>RUL_TRAITS[x]&&!RUL_TRAITS[x].neg)||neg[0]);return use&&BYN[use]?BYN[use][w]:'';}
function bnN(p){return p?p.n+(p.bn?' '+p.bn:''):'';}
function dynPool(D){return[...(D.kids||[]),...(D.kin||[])];}
function dynAll(D){const m=new Map();for(const p of D.dead||[])m.set(p.id,p);for(const p of dynPool(D))m.set(p.id,p);if(D.ruler)m.set(D.ruler.id,D.ruler);return m;}
// Verwandtschaft relativ zum Herrscher, aus den Eltern-IDs berechnet
function relOf(D,p,M){const R=D.ruler;if(!p||!R)return'';if(p===R)return p.sex==='f'?'Herrscherin':'Herrscher';M=M||dynAll(D);const f=p.sex==='f';
  if(p.spOf!=null){if(p.spOf===R.pa)return f?'Mutter':'Vater';return f?'Witwe':'Witwer';}
  if(p.adopt)return f?'Adoptivtochter':'Adoptivsohn';
  const par=p.pa!=null?M.get(p.pa):null,pp=par&&par.pa!=null?M.get(par.pa):null,rp=R.pa!=null?M.get(R.pa):null,gpa=rp?rp.pa:null;
  if(p.pa!=null&&p.pa===R.id)return f?'Tochter':'Sohn';
  if(p.pa!=null&&R.pa!=null&&p.pa===R.pa)return f?'Schwester':'Bruder';
  if(par&&par.pa===R.id)return f?'Enkelin':'Enkel';
  if(par&&R.pa!=null&&par.pa===R.pa)return f?'Nichte':'Neffe';
  if(p.pa!=null&&gpa!=null&&p.pa===gpa)return f?'Tante':'Onkel';
  if(par&&gpa!=null&&par.pa===gpa)return f?'Base':'Vetter';
  if(pp&&pp.pa===R.id)return f?'Urenkelin':'Urenkel';
  if(pp&&R.pa!=null&&pp.pa===R.pa)return f?'Großnichte':'Großneffe';
  return p.rel||(f?'Verwandte':'Verwandter');}
const REL_RANK={Sohn:1,Tochter:1,Adoptivsohn:1,Adoptivtochter:1,Mutter:2,Vater:2,Bruder:2,Schwester:2,Enkel:2,Enkelin:2,Neffe:3,Nichte:3,Onkel:3,Tante:3,Witwe:4,Witwer:4,Vetter:4,Base:4,Urenkel:4,Urenkelin:4,Großneffe:5,Großnichte:5};
function dynGenOf(D,p,M,d){d=d||0;if(d>6||!p)return null;const R=D.ruler;if(p===R||p.id===R.id)return 0;
  if(p.spOf!=null){const h=M.get(p.spOf);const g=h?dynGenOf(D,h,M,d+1):null;return g==null?-1:g;}
  if(p.id===R.pa)return-1;{const rp=M.get(R.pa);if(rp&&p.id===rp.pa)return-2;}
  if(p.pa!=null){const par=M.get(p.pa);if(par){const g=dynGenOf(D,par,M,d+1);if(g!=null)return g+1;}}
  const L={Bruder:0,Schwester:0,Vetter:0,Base:0,Neffe:1,Nichte:1,Onkel:-1,Tante:-1,Sohn:1,Tochter:1,Enkel:2,Enkelin:2};return L[p.rel]!=null?L[p.rel]:0;}
function dynShort(p,extra){return Object.assign({id:p.id,n:p.n,sex:p.sex,pa:p.pa!=null?p.pa:null,y:S.year,dead:1,bn:p.bn||'',e:p.e},extra||{});}
function dynDie(D,p,extra){D.dead=D.dead||[];if(!D.dead.some(x=>x.id===p.id))D.dead.push(dynShort(p,extra));}
function dynNewKid(f,par,sex){const k=orName(newPerson(sex||(Math.random()<0.5?'m':'f'),0),f);k.pa=par.id;const bl=(par.sp&&par.sp.from)||par.bl||null;if(bl&&bl!==f)k.bl=bl;return k;}
// Migration alter Häuser: Ahnen anlegen, Seitenlinie an echte Eltern hängen, Ehepartner als Personen
function dynMig(f,D){D.v=2;try{const R=D.ruler;D.dead=D.dead||[];D.out=D.out||[];
  const anc=(i,sex)=>{const p=D.past&&D.past.length>=i?D.past[D.past.length-i]:null;const a={id:(S.dynId=(S.dynId||100)+1),n:p?p.n:orName(newPerson(sex||'m',60),f).n,sex:p?p.sex||'m':(sex||'m'),pa:null,y:p?p.y:S.year,dead:1,bn:p&&p.bn||'',e:ep()};if(p)p.id=a.id;D.dead.push(a);return a;};
  if(R.pa==null){const fa=anc(1,'m'),ga=anc(2,'m');fa.pa=ga.id;R.pa=fa.id;}
  const fa=D.dead.find(x=>x.id===R.pa),gpa=fa?fa.pa:null;
  for(const k of D.kids){if(k.pa==null)k.pa=R.id;if(k.sp&&k.sp.id==null){k.sp={id:(S.dynId=(S.dynId||100)+1),n:k.sp.n,sex:k.sex==='m'?'f':'m',age:Math.max(16,k.age-2),from:k.sp.from||null,e:ep()};}if(!k.bl&&R.sp&&R.sp.from&&R.sp.from!==f)k.bl=R.sp.from;}
  let unc=null,sibD=null;
  for(const k of D.kin||[]){if(k.pa!=null)continue;const r=k.rel||'';
    if(/Bruder|Schwester/.test(r))k.pa=R.pa;
    else if(/Vetter|Base/.test(r)){if(!unc){unc={id:(S.dynId=(S.dynId||100)+1),n:orName(newPerson('m',60),f).n,sex:'m',pa:gpa,y:S.year,dead:1,bn:'',e:ep()};D.dead.push(unc);}k.pa=unc.id;}
    else if(/Neffe|Nichte/.test(r)){const b=(D.kin||[]).find(x=>/Bruder/.test(x.rel||'')&&x.age>=k.age+16&&x!==k);if(b){if(b.pa==null)b.pa=R.pa;k.pa=b.id;}else{if(!sibD){sibD={id:(S.dynId=(S.dynId||100)+1),n:orName(newPerson('m',50),f).n,sex:'m',pa:R.pa,y:S.year,dead:1,bn:'',e:ep()};D.dead.push(sibD);}k.pa=sibD.id;}}
    else k.pa=R.pa;
    if(k.sp&&k.sp.id==null)k.sp={id:(S.dynId=(S.dynId||100)+1),n:k.sp.n,sex:k.sex==='m'?'f':'m',age:Math.max(16,k.age-2),from:k.sp.from||null,e:ep()};}
  // Spieler: ein verheiratetes Geschwister mit Kind, damit der Stammbaum Zweige hat
  if(f===S.player&&!S.scen&&!(D.kin||[]).some(k=>k.pa===R.pa&&k.age>=20)){const s=orName(newPerson(Math.random()<0.6?'m':'f',Math.max(20,R.age-4-Math.floor(Math.random()*6))),f);adultTraits(s);s.pa=R.pa;
    s.sp={id:(S.dynId=(S.dynId||100)+1),n:einheirat(orName(newPerson(s.sex==='m'?'f':'m',s.age-2),f),f).n,sex:s.sex==='m'?'f':'m',age:s.age-2,from:null,e:ep()};D.kin=D.kin||[];D.kin.push(s);
    if(s.age>=24){const c=dynNewKid(f,s);c.age=Math.min(14,s.age-20+Math.floor(Math.random()*4));if(c.age>=16)adultTraits(c);D.kin.push(c);}}
  // Hausnamen eindeutig halten: zwei Reiche teilen sich kein Haus
  try{const used=new Set();for(const x in S.fac){if(x!==f&&S.fac[x]&&S.fac[x].alive&&S.fac[x].dyn&&S.fac[x].dyn.house)used.add(S.fac[x].dyn.house);}if(used.has(D.house)&&!(hausListe(f)||[]).includes(D.house))D.house=neuesHaus(f,D.house,h=>!used.has(h));}catch(x){}
  D.law=D.law||lawFor(f);dynNorm(f,D);}catch(e){console.warn('Familie Migration',e);}}
// Kinder des Herrschers in D.kids, alle übrigen Lebenden in D.kin; Beschriftungen auffrischen
function dynNorm(f,D){D=D||dynOf(f);const R=D.ruler,seen=new Set([R.id]),pool=[];for(const p of dynPool(D)){if(!p||seen.has(p.id))continue;seen.add(p.id);pool.push(p);}
  D.kids=pool.filter(p=>p.pa===R.id);D.kin=pool.filter(p=>p.pa!==R.id);const M=dynAll(D);for(const p of D.kin)p.rel=relOf(D,p,M);
  if(D.heir!=null&&!D.kids.some(k=>k.id===D.heir))D.heir=null;}
{const _do=dynOf;dynOf=function(f){const D=_do(f);if(D&&D.v!==2)dynMig(f,D);return D;};}
// Thronfolge nach Hausgesetz
dynHeir=function(f){const D=dynOf(f);if(!D)return null;const R=D.ruler,law=lawOf(f),kids=D.kids||[];
  const old=a=>[...a].sort((x,y)=>y.age-x.age),sons=kids.filter(k=>k.sex==='m'),dau=kids.filter(k=>k.sex==='f'),des=kids.find(k=>k.id===D.heir);
  if(law==='prim')return des||old(sons)[0]||old(dau)[0]||null;
  if(law==='sal')return(des&&des.sex==='m'?des:null)||old(sons)[0]||null;
  if(law==='best'){if(des&&(des.sex==='m'||!sons.length))return des;return sons.filter(k=>k.age>=16).sort((a,b)=>dynPos(b)-dynPos(a)||b.age-a.age)[0]||old(sons)[0]||old(dau)[0]||null;}
  if(law==='sen'){const sib=old((D.kin||[]).filter(k=>k.sex==='m'&&k.age>=16&&k.age<=70&&k.pa!=null&&k.pa===R.pa))[0];return sib||(des&&des.sex==='m'?des:null)||old(sons.filter(s=>s.age>=16))[0]||old(sons)[0]||old(dau)[0]||null;}
  if(law==='wahl'){const C=[...sons,...(D.kin||[]).filter(k=>k.sex==='m'&&k.age<=65)].filter(k=>k.age>=16);const sc=k=>dynPos(k)*2+(k.pa===R.id?1.5:0)+Math.min(k.age,45)/30+(des&&k.id===des.id?2:0)+(k.loyal?0.5:0);
    return C.sort((a,b)=>sc(b)-sc(a))[0]||(des||old(sons)[0])||old(dau)[0]||null;}
  return des||old(kids)[0]||null;};
function regTax(D){const q=D.rg&&D.rg.k;return q==='mutter'?0.05:q==='kanzler'?0:0.1;}
function dynRegCands(f,D,old){const R=D.ruler,L=[];const wid=dynPool(D).find(p=>p.spOf===(old&&old.id)&&p.sex==='f');if(wid)L.push({k:'mutter',n:wid.n,id:wid.id});
  const unc=(D.kin||[]).filter(p=>p.sex==='m'&&p.age>=20&&p.age<=70&&old&&p.pa!=null&&p.pa===old.pa).sort((a,b)=>dynPos(b)-dynPos(a))[0];if(unc)L.push({k:'onkel',n:unc.n,id:unc.id});
  L.push({k:'kanzler',n:'der Kanzler'});return L;}
function dynSetReg(f,D,c){D.rg={k:c.k,n:c.n,id:c.id!=null?c.id:null};if(c.k==='mutter')addMod(f,'order',1,6,'Regentin');if(c.k==='kanzler')addMod(f,'order',-1,6,'Adel murrt über den Kanzler');}
const REG_K={mutter:{l:'Die Mutter führt die Regentschaft',d:'Ordnung +1 für 6 Runden, Steuern nur −5 % statt −10 %'},onkel:{l:'Der Onkel führt die Regentschaft',d:'Heere +5 % Angriff, Steuern −10 %; ein ehrgeiziger Onkel kann nach der Krone greifen'},kanzler:{l:'Der Kanzler führt die Regentschaft',d:'Keine Steuerminderung, aber der Adel murrt: Ordnung −1 für 6 Runden'}};
function regEvFor(c){return{id:'regentschaft',img:'ev_erbstreit',eb:'Herrscherhaus',title:()=>`Wer regiert für ${c.r}?`,text:()=>`${c.r} ist erst ${c.age} Jahre alt. Bis zur Volljährigkeit muss jemand die Geschäfte führen. Der Hof erwartet deine Entscheidung.`,
  opts:c.L.map(x=>({label:REG_K[x.k].l+(x.k==='kanzler'?'':` (${x.n})`),desc:()=>REG_K[x.k].d,fx:f=>{const D=dynOf(f);if(D.rg&&D.rg.k==='mutter')addMod(f,'order',-1,6,'Regentin');if(D.rg&&D.rg.k==='kanzler')addMod(f,'order',1,6,'Adel murrt über den Kanzler');dynSetReg(f,D,x);addLog(`Regentschaft: ${x.k==='kanzler'?'Der Kanzler':x.n} führt die Geschäfte für ${D.ruler.n}.`,true,'info');}}))};}
// Thronwechsel: alter Herrscher mit Beinamen zu den Ahnen, Witwe bleibt am Hof, Regent bestimmen
{const _s=succeed;succeed=function(f,why){const F=S.fac[f];const D0=F&&F.dyn;const old=D0?D0.ruler:null;let wid=null,reign=0;
  if(D0&&old){reign=Math.max(0,S.turn-(D0.since||0));old.bn=old.bn||bynameOf(old,reign);if(old.sp&&old.sp.age!=null&&old.sp.age<80)wid=old.sp;}
  _s(f,why);
  try{const D=F&&F.dyn;if(!D||!old||D.ruler===old)return;
    if(D.past&&D.past.length){const l=D.past[D.past.length-1];if(l&&l.n===old.n){l.id=old.id;l.bn=old.bn;}}
    dynDie(D,old,{h:(D.past&&D.past.length&&D.past[D.past.length-1].h)||D.house,r:reign});
    if(wid&&wid!==D.ruler){wid.spOf=old.id;wid.pa=null;delete wid.sp;D.kin=D.kin||[];if(!D.kin.includes(wid))D.kin.push(wid);}
    dynNorm(f,D);
    if(D.regent&&D.ruler.age<16){const L=dynRegCands(f,D,old);if(f===S.player&&!S.mp&&L.length>1){dynSetReg(f,D,L[0]);S.dynRegQ={r:D.ruler.n,age:D.ruler.age,L};}else dynSetReg(f,D,L[0]);}
    else if(D.rg)delete D.rg;}catch(e){console.warn('Familie Thronfolge',e);}};}
{const _e=runEvents;runEvents=function(done){_e(()=>{if(S.dynRegQ&&!evFrei())return done();const c=S.dynRegQ;S.dynRegQ=null;if(c&&alive(S.player)&&dynOf(S.player).regent)showEvent(regEvFor(c),c,done);else done();});};}
// Ehen mit Gedächtnis: der Ehepartner kommt als echte Person aus dem anderen Haus
function dynTakePartner(g,sex,age,noRuler){const G=dynOf(g);if(!G)return null;const R=G.ruler,h=dynHeir(g);
  const C=[...(noRuler?[]:[R]),...dynPool(G)].filter(q=>q&&q.sex===sex&&q.age>=16&&q.age<=60&&!q.sp&&!q.bet&&!q.job&&q.spOf==null&&!(q===R&&G.regent));
  const sc=q=>-Math.abs(q.age-age)/4+(q===R?3:0)+(h&&q.id===h.id?2:0)+(q.pa===R.id?1:0);let q=C.sort((a,b)=>sc(b)-sc(a))[0];
  if(!q){q=orName(newPerson(sex,Math.max(16,Math.min(40,age-2+Math.floor(Math.random()*5)))),g);adultTraits(q);q.pa=R.id;if(R.sp&&R.sp.from&&R.sp.from!==g)q.bl=R.sp.from;if(dynPool(G).length<(isHumanP(g)?23:9)){G.kids=G.kids||[];G.kids.push(q);}}
  return q;}
function dynRemove(D,p){D.kids=(D.kids||[]).filter(x=>x!==p);D.kin=(D.kin||[]).filter(x=>x!==p);}
function dynWedPair(f,k,g,q){const D=dynOf(f),G=dynOf(g),M=dynAll(G),rkQ=q===G.ruler?(q.sex==='f'?'Herrscherin':'Herrscher'):relOf(G,q,M);k.bet=null;q.bet=null;
  const out=(k!==D.ruler&&(k.sex==='f'||q===G.ruler));
  if(out){const rk=relOf(D,k);dynRemove(D,k);if(k.job)dynFreeJob(f,k);k.from=f;k.rk=rk;k.hs=D.house;q.sp=k;D.out=D.out||[];D.out.push({id:k.id,n:k.n,g,to:q.n,tr:rkQ,t:S.turn});if(D.out.length>12)D.out.shift();}
  else{if(q!==G.ruler){dynRemove(G,q);if(q.job)dynFreeJob(g,q);}const sp=q;sp.from=g;sp.rk=rkQ;sp.rn=G.ruler.n;sp.hs=G.house;k.sp=sp;}
  return out;}
function dynWed(f,k,g,free){if(g==null){const sp=orName(newPerson(k.sex==='m'?'f':'m',Math.max(16,k.age-2+Math.floor(Math.random()*4))),f);einheirat(sp,f);sp.from=null;k.sp=sp;return null;}
  const q=dynTakePartner(g,k.sex==='m'?'f':'m',k.age,k===dynOf(f).ruler);if(!q)return null;if(!free)S.fac[f].gold-=marryCost();const out=dynWedPair(f,k,g,q);relAdd(f,g,WED_REL,'Heirat');dip(f,g).wed=S.turn;
  if(f===S.player){const G=dynOf(g);addLog(out?`${k.n} heiratet ${q.n} (${q===G.ruler?rankName(g):relOf(G,q)}) und zieht an den Hof von ${FACTIONS[g].name}. Beziehung +${WED_REL}, die Häuser sind verschwägert.`:`${k.n} heiratet ${q.n} aus dem ${hausN(G.house)} (${FACTIONS[g].name}). Beziehung +${WED_REL}, die Häuser sind verschwägert.`,true,'good');try{chronAdd('hist',`Hochzeit: ${k.n} und ${q.n} aus ${FACTIONS[g].name}`);}catch(e){}}
  return q;}
kidWed=function(f,k,g){if(!kidWedOk(f,k,g).ok)return false;if(g==null){dynWed(f,k,null);addMod(f,'order',1,4,'Hochzeit im Herrscherhaus');if(f===S.player)addLog(`${k.n} heiratet ${k.sp.n} aus dem eigenen Adel. Ordnung +1 für 4 Runden.`,true,'good');return true;}
  return!!dynWed(f,k,g);};
// Verlobung ab 6 Jahren: Beziehung +10 sofort, +15 bei der Hochzeit mit 16
function betCost(){return Math.round(marryCost()/2);}
function dynBetOk(f,p,g){if(!p||p.age<6||p.age>=16||p.sp||p.bet)return{ok:false,why:'Nicht möglich'};const d=dip(f,g);if(atWar(f,g))return{ok:false,why:'Krieg'};if(relation(g,f)<0)return{ok:false,why:'Lehnt ab (Beziehung zu schlecht)'};if(S.fac[f].gold<betCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function dynBetroth(f,p,g){if(!dynBetOk(f,p,g).ok)return false;const G=dynOf(g),sex=p.sex==='m'?'f':'m';
  let q=dynPool(G).filter(x=>x.sex===sex&&!x.sp&&!x.bet&&x.age>=Math.max(2,p.age-5)&&x.age<=p.age+6).sort((a,b)=>Math.abs(a.age-p.age)-Math.abs(b.age-p.age))[0];
  if(!q){q=orName(newPerson(sex,Math.max(3,p.age-1+Math.floor(Math.random()*3))),g);q.pa=G.ruler.id;G.kids=G.kids||[];G.kids.push(q);}
  S.fac[f].gold-=betCost();p.bet={g,id:q.id,n:q.n,t:S.turn};q.bet={g:f,id:p.id,n:p.n,t:S.turn};relAdd(f,g,10,'Verlobung');
  if(f===S.player){addLog(`${p.n} wird mit ${q.n} aus dem ${hausN(G.house)} (${FACTIONS[g].name}) verlobt. Beziehung +10, die Hochzeit folgt mit 16 Jahren.`,true,'good');try{chronAdd('hist',`Verlobung: ${p.n} und ${q.n} aus ${FACTIONS[g].name}`);}catch(e){}}return true;}
function dynUnbet(f,p,silent){const b=p&&p.bet;if(!b)return;const G=S.fac[b.g]&&S.fac[b.g].dyn;if(G){const q=dynPool(G).find(x=>x.id===b.id)||(G.ruler.id===b.id?G.ruler:null);if(q)q.bet=null;}p.bet=null;if(!silent){relAdd(f,b.g,-20,'Gelöste Verlobung');if(f===S.player)addLog(`Die Verlobung von ${p.n} mit ${b.n} ist gelöst. Beziehung zu ${FACTIONS[b.g].name} −20.`,true,'bad');}}
// Rundenablauf: Ehepartner altern, Kinder der verheirateten Familienmitglieder, Todesfälle, Hochzeiten der Verlobten, Ausdünnen
function dynRound3(f){const F=S.fac[f];if(!F||!F.dyn||!F.alive)return;const D=F.dyn,me=f===S.player,R=D.ruler,dy=AGE_TURN(),cap=me?24:10;
  for(const k of D.kids)if(k.pa==null){k.pa=R.id;if(R.sp&&R.sp.from&&R.sp.from!==f&&!k.bl)k.bl=R.sp.from;}
  const pool=dynPool(D);
  for(const p of pool){if(p.sp&&p.sp.age!=null)p.sp.age+=dy;if(p.age>=16&&(!p.tr||!p.tr.length)&&p.pa!==R.id)adultTraits(p);}
  // Tod erwachsener Kinder und von Ehepartnern
  for(const k of[...D.kids]){if(S.scen&&k.job)continue;// Geschichten: Helden und Amtsträger sterben nur in der Schlacht
    if(k.age>=16&&Math.random()<deathRisk(k)*0.8){if(k.job)dynFreeJob(f,k);dynRemove(D,k);if(pool.some(x=>x.pa===k.id))dynDie(D,k);if(k.bet)dynUnbet(f,k,true);if(me)addLog(`Trauer am Hof: ${k.n} ist im Alter von ${k.age} Jahren gestorben.`,true,'bad');}}
  for(const p of dynPool(D)){if(p.sp&&p.sp.age!=null&&Math.random()<deathRisk(p.sp)*0.7){if(me&&(p.pa===R.id||p.pa===R.pa))addLog(`${p.sp.n}, Ehe${p.sp.sex==='f'?'frau':'mann'} von ${p.n}, ist gestorben.`,true,'info');p.sp=null;}}
  // Geburten in den Zweigen (Enkel, Neffen); bei der KI sparsam
  const n0=1+dynPool(D).length;if(n0<cap){for(const p of dynPool(D)){if(!p.sp||p.spOf!=null)continue;const fa=p.sex==='m'?p:p.sp,mo=p.sex==='f'?p:p.sp;if(!mo||mo.age==null||mo.age<18||mo.age>42||fa.age>60)continue;
    if(!me&&p.pa!==R.id)continue;const nk=dynPool(D).filter(x=>x.pa===p.id).length;if(nk>=4)continue;if(Math.random()>=(me?0.08:0.03))continue;if(1+dynPool(D).length>=cap)break;
    const c=dynNewKid(f,p);D.kin.push(c);if(me){addLog(`Geburt im ${hausN(D.house)}: ${p.n} (${relOf(D,p)}) bekommt ${c.sex==='m'?'einen Sohn':'eine Tochter'}, ${c.n}.`,true,'good');if(p.pa===R.id&&!D.enkT){D.enkQ=c.id;}}}}
  // Hochzeit der Verlobten mit 16
  for(const p of[...dynPool(D),R]){const b=p.bet;if(!b||p.age<16)continue;const G=S.fac[b.g]&&S.fac[b.g].alive&&S.fac[b.g].dyn;const q=G?([G.ruler,...dynPool(G)].find(x=>x&&x.id===b.id)):null;
    if(!q||q.sp){p.bet=null;if(me)addLog(`Die Verlobung von ${p.n} ist erloschen: ${b.n} ist nicht mehr frei.`,true,'info');continue;}
    if(q.age<16)continue;if(atWar(f,b.g)){dynUnbet(f,p,true);if(me)addLog(`Wegen des Krieges ist die Verlobung von ${p.n} mit ${b.n} gelöst.`,true,'bad');continue;}
    const out=dynWedPair(f,p,b.g,q);relAdd(f,b.g,15,'Hochzeit');dip(f,b.g).wed=S.turn;if(b.g===S.player)addLog(`Hochzeit: ${q.n} aus deinem Haus heiratet ${p.n} aus ${FACTIONS[f].name}. Beziehung +15.`,true,'good');if(me){addLog(`Hochzeit: ${p.n} heiratet die Verlobte Person ${q.n} aus ${FACTIONS[b.g].name}${out?' und zieht an den fremden Hof':''}. Beziehung +15.`.replace('die Verlobte Person ',p.sex==='m'?'seine Verlobte ':'ihren Verlobten '),true,'good');try{chronAdd('hist',`Hochzeit: ${p.n} und ${q.n} aus ${FACTIONS[b.g].name}`);}catch(e){}}}
  if(!D.regent&&D.rg)delete D.rg;
  dynNorm(f,D);dynThin(f,D,cap);}
function dynThin(f,D,cap){const R=D.ruler,M=dynAll(D),pool=dynPool(D);if(1+pool.length>cap){const h=dynHeir(f);
  const keep=p=>p.job||p.bet||(h&&p.id===h.id)||(D.rg&&D.rg.id===p.id)||p.pa===R.id;
  const rm=pool.filter(p=>!keep(p)).map(p=>[p,(REL_RANK[relOf(D,p,M)]||6)*100+(p.age>=16?0:20)+Math.min(p.age,90)/10]).sort((a,b)=>b[1]-a[1]);
  let n=1+pool.length-cap;for(const[p]of rm){if(n<=0)break;dynRemove(D,p);n--;}}
  // Ahnen kürzen: Eltern-Kette des Herrschers und Eltern Lebender bleiben
  const lim=f===S.player?40:8;if((D.dead||[]).length>lim){const need=new Set();const rp=M.get(R.pa);need.add(R.pa);if(rp)need.add(rp.pa);for(const p of dynPool(D))need.add(p.pa);
    const L=D.dead.filter(x=>!need.has(x.id));while(D.dead.length>lim&&L.length){const x=L.shift();D.dead=D.dead.filter(y=>y!==x);}}}
{const _r=dynRound;dynRound=function(f){const D=S.fac[f]&&S.fac[f].dyn;const before=D?new Map(dynPool(D).map(p=>[p.id,p])):null;_r(f);
  try{const D2=S.fac[f]&&S.fac[f].dyn;if(D2&&before){const now=new Set([D2.ruler.id,...dynPool(D2).map(p=>p.id)]);const all=dynPool(D2);for(const[id,p]of before)if(!now.has(id)&&all.some(x=>x.pa===id))dynDie(D2,p);}dynRound3(f);}catch(e){console.warn('Familie Runde',e);}};}
{const _j=dynJump;dynJump=function(years){_j(years);try{const yy=Math.min(years||0,60);for(const f of PLAYABLE){const F=S.fac[f];if(!F||!F.alive||!F.dyn)continue;const D=F.dyn;for(const p of dynPool(D))if(p.sp&&p.sp.age!=null){p.sp.age+=yy;if(p.sp.age>80)p.sp=null;}D.law=lawFor(f);dynNorm(f,D);dynThin(f,D,f===S.player?24:10);}}catch(e){console.warn('Familie Zeitsprung',e);}};}
// Thronstreit höchstens alle 20 Runden je Haus; Groll macht Übergangene gefährlicher
{const _rv=dynRival;dynRival=function(f){const D=dynOf(f);D._rk=null;if(S.scen||S.turn-(D.lt==null?-99:D.lt)<20)return null;const x=_rv(f);if(x)D._rk=x.k.id;if(x){if(x.k.groll)x.p=Math.min(0.6,x.p*1.5);}else{const k=(D.kin||[]).find(p=>p.groll&&p.sex==='m'&&p.age>=18&&p.age<=62&&!p.loyal);if(k){D._rk=k.id;return{k,p:0.15};}}return x;};}
{const _a=dynAfter;dynAfter=function(f,old,since0,house0,why){const D=S.fac[f]&&S.fac[f].dyn;const q0=S.dynQ;_a(f,old,since0,house0,why);try{if(D){const k=D._rk!=null?(D.kin||[]).find(x=>x.id===D._rk):null;if(S.dynQ!==q0||(D.pret&&D.pret.t===S.turn)||(D._rk!=null&&(!k||k.loyal)))D.lt=S.turn;D._rk=null;}}catch(e){}};}
// Blutrecht: Kinder einer Ehe mit einem fremden Haus tragen einen Anspruch auf dessen Thron
function bloodOf(f,g){const D=S.fac[f]&&S.fac[f].dyn;if(!D)return[];return[D.ruler,...dynPool(D)].filter(p=>p&&p.bl===g);}
function weakSucc(g){const G=S.fac[g]&&S.fac[g].dyn;if(!G)return false;const h=dynHeir(g);if(G.regent)return true;if(!h)return!(G.kin||[]).some(k=>k.sex==='m'&&k.age>=16);return false;}
{const _cb=cbOf;cbOf=function(f,x){const o=_cb(f,x);try{if(x&&S.fac[x]&&S.fac[x].dyn&&!o.some(c=>c.k==='erbe')&&lawOf(x)!=='sal'&&weakSucc(x)){const b=bloodOf(f,x)[0];if(b)o.push({k:'blut',n:'Erbanspruch aus Blut',d:`${b.n} ist über die Mutter mit dem ${hausN(S.fac[x].dyn.house)} verwandt, und dessen Thronfolge ist unsicher.`});}}catch(e){}return o;};}
{const _hc=heirClaim;heirClaim=function(g){if(istRep(g))return null;try{if(lawOf(g)!=='sal'){let best=null,bv=-999;for(const x of PLAYABLE){if(x===g||x==='horde'||!alive(x))continue;if(!bloodOf(x,g).length)continue;const v=relation(g,x)+50;if(v>bv){bv=v;best=x;}}if(best)return best;}}catch(e){}return _hc(g);};}
// Fremde Häuser in der Diplomatie (nur bei Kontakt)
function kinSentences(me,g){const D=dynOf(me),G=dynOf(g),gR=G.ruler,R=D.ruler,out=[],GM=dynAll(G),DM=dynAll(D);
  if(gR.sp&&gR.sp.from===me)out.push(`${gR.sp.n}, ${gR.sex==='m'?'Gemahlin':'Gemahl'} von ${gR.n}, stammt aus deinem Haus${gR.sp.rk?` (${gR.sp.rk})`:''}.`);
  for(const q of dynPool(G))if(q.sp&&q.sp.from===me)out.push(`${q.sp.n} aus deinem Haus ist mit ${q.n} (${relOf(G,q,GM)} von ${gR.n}) verheiratet.`);
  if(R.sp&&R.sp.from===g)out.push(`${R.sex==='m'?'Deine Gemahlin':'Dein Gemahl'} ${R.sp.n} stammt aus dem ${hausN(G.house)}${R.sp.rk?` (${R.sp.rk}${R.sp.rn?' von '+R.sp.rn:''})`:''}.`);
  for(const p of dynPool(D))if(p.sp&&p.sp.from===g)out.push(`${p.n} (${relOf(D,p,DM)}) ist mit ${p.sp.n} aus dem ${hausN(G.house)} verheiratet.`);
  const bl=bloodOf(me,g);if(bl.length)out.push(`${bl.slice(0,2).map(p=>p.n).join(' und ')} ${bl.length>1?'tragen':'trägt'} das Blut aus dem ${hausN(G.house)}.`);
  const gb=bloodOf(g,me);if(gb.length)out.push(`${gb.slice(0,2).map(p=>p.n).join(' und ')} am Hof von ${FACTIONS[g].name} ${gb.length>1?'tragen':'trägt'} das Blut deines Hauses.`);
  for(const p of[R,...dynPool(D)])if(p.bet&&p.bet.g===g)out.push(`${p.n} ist mit ${p.bet.n} verlobt.`);
  return out;}
function dipHouseHtml(g){try{const me=S.player;if(!g||g===me||!S.fac[g]||!S.fac[g].alive||g==='horde'||!inContact(me,g))return'';const G=dynOf(g);if(!G)return'';const R=G.ruler,h=dynHeir(g),L=LAWS[lawOf(g)],nk=(G.kids||[]).length;
  const sp=R.sp?`${esc(R.sp.n)} (${R.sp.age!=null?R.sp.age+', ':''}${R.sp.from&&FACTIONS[R.sp.from]?'aus '+esc(FACTIONS[R.sp.from].name):'eigener Adel'})`:'unverheiratet';
  const ks=kinSentences(me,g);
  return`<div class="dphouse"><p class="note"><b>${esc(hausN(G.house))}</b> · ${esc(rankName(g))} ${esc(R.n)}, ${R.age} Jahre${(R.tr||[]).length?' · '+R.tr.map(t=>RUL_TRAITS[t]?RUL_TRAITS[t].n:'').join(', '):''}${G.regent&&G.rg?` · Regentschaft: ${esc(G.rg.k==='kanzler'?'der Kanzler':G.rg.n)}`:''}<br>Ehe: ${sp} · Erbe: ${h?`${esc(h.n)} (${h.age}${h.age<16?', minderjährig':''})`:'<span class="badc">ungewiss</span>'} · ${nk} Kind${nk===1?'':'er'} · Hausgesetz: ${esc(L.n)}</p>${ks.length?`<p class="note okc" style="margin-top:-4px">${ks.map(esc).join(' ')}</p>`:''}</div>`;}catch(e){console.warn('Haus in der Diplomatie',e);return'';}}
// Stammbaum nach Generationen (waagrecht scrollbar) und Personenblatt
const GEN_LAB={'-2':'Großeltern','-1':'Eltern','0':'Herrscher','1':'Kinder','2':'Enkel','3':'Urenkel'};
dynTreeHtml=function(f){const D=dynOf(f),R=D.ruler,h=dynHeir(f),M=dynAll(D),L=LAWS[lawOf(f)];
  const ppl=[R,...dynPool(D)],dead=(D.dead||[]).filter(x=>{const g=dynGenOf(D,x,M);return g!=null&&g<=1&&(x.id===R.pa||(M.get(R.pa)&&x.id===M.get(R.pa).pa)||ppl.some(p=>p.pa===x.id));});
  const rows={};const put=(p,dd)=>{const g=Math.max(-2,Math.min(3,dynGenOf(D,p,M)??0));(rows[g]=rows[g]||[]).push([p,dd]);};for(const p of ppl)put(p,0);for(const p of dead)put(p,1);
  const ic=p=>`${p.job?(p.job.k==='gen'?' ⚔':p.job.k==='amb'?' ✉':' ⚖'):''}${p.bet?' 💍':''}${p.sp&&p.spOf==null?' ⚭':''}${p.bl&&FACTIONS[p.bl]?' ◆':''}`;
  const card=(p,dd)=>{if(dd)return`<span class="dt2c dead"><b>† ${esc(p.n)}</b><small>${esc(p.bn||'')}${p.bn?' · ':''}${p.sex==='f'?'Ahnin':'Ahn'}</small></span>`;
    const isR=p===R,isH=h&&h.id===p.id;return`<button class="dt2c${isR?' ruler':''}${isH?' heir':''}" data-dynp="${p.id}"><b>${isR||isH?'👑 ':''}${esc(p.n)}</b><small>${esc(isR?(p.sex==='f'?'Herrscherin':'Herrscher'):relOf(D,p,M))} · ${p.age}${ic(p)}</small></button>`;};
  let s=`<h3>Stammbaum · ${esc(hausN(D.house))}</h3><p class="note" style="margin:0 0 6px">Hausgesetz: <b>${esc(L.n)}</b> – ${esc(L.d)} <span class="muted">(vereinfacht)</span>${D.regent&&D.rg?` · Regentschaft: <b>${esc(D.rg.k==='kanzler'?'der Kanzler':D.rg.n)}</b>`:''}</p><div class="dt2">`;
  for(const g of Object.keys(rows).map(Number).sort((a,b)=>a-b)){const grp=new Map();for(const[p,dd]of rows[g]){const k=g<=0?(p.pa===R.pa||p===R||p.spOf!=null?'#':dd&&g<0?'†':p.pa):p.pa;if(!grp.has(k))grp.set(k,[]);grp.get(k).push([p,dd]);}
    s+=`<div class="dt2row"><span class="dt2lab">${GEN_LAB[g]||''}</span><div class="dt2sc">${[...grp.entries()].map(([k,L2])=>{const par=M.get(k);const lab=g>0&&par?`${g===1&&k===R.id?'':'von '}${g===1&&k===R.id?'':esc(par.n)}`:'';
      L2.sort((a,b)=>(b[0]===R)-(a[0]===R)||b[0].age-a[0].age);return`<div class="dt2g">${lab?`<small>${lab}</small>`:''}<div>${L2.map(([p,dd])=>card(p,dd)).join('')}</div></div>`;}).join('')}</div></div>`;}
  s+=`</div>`;
  if((D.out||[]).length)s+=`<p class="note">In fremden Häusern: ${D.out.slice(-5).map(o=>`${esc(o.n)} → ${esc(o.to)}${FACTIONS[o.g]?' ('+esc(FACTIONS[o.g].name)+')':''}`).join(' · ')}</p>`;
  if(D.pret)s+=`<p class="dmsg no">Gegenkönig ${esc(D.pret.n)} hält ${D.pret.ps.filter(pi=>S.prov[pi].owner!==f).map(pi=>esc(PROV_DEF[pi].name)).join(', ')||'keinen Ort mehr'}. Erobere sie zurück, um den Thronstreit zu beenden.</p>`;
  s+=`<p class="note">Tippe auf eine Person für Einzelheiten und Aufträge. ⚭ verheiratet, 💍 verlobt, ◆ trägt das Blut eines anderen Hauses, ⚔ Feldherr, ⚖ Statthalter, ✉ Botschafter. Wer ein Amt hat, greift seltener nach der Krone.</p>`;return s;};
function dynSheet(f,id){const D=dynOf(f),M=dynAll(D),p=id===D.ruler.id?D.ruler:dynPool(D).find(x=>x.id===id);if(!p){openHof('fam');return;}const R=D.ruler,h=dynHeir(f),law=lawOf(f);
  const par=p.pa!=null?M.get(p.pa):null,kids=dynPool(D).filter(x=>x.pa===p.id),job=dynJobTxt(f,p);
  const row=(a,b)=>b?`<div class="dpl"><span>${a}</span><b>${b}</b></div>`:'';
  let s=`<h2>${p===R||h&&h.id===p.id?'👑 ':''}${esc(p.n)}</h2><p class="sub">${esc(p===R?(p.sex==='f'?'Herrscherin':'Herrscher'):relOf(D,p,M))} · ${p.age} Jahre · ${esc(hausN(D.house))}</p><div class="dpsheet">`;
  s+=row('Eigenschaften',(p.tr||[]).length?p.tr.map(t=>RUL_TRAITS[t]?`${esc(RUL_TRAITS[t].n)} <small class="muted">(${esc(RUL_TRAITS[t].d)})</small>`:'').join(', '):p.age<16?'noch ein Kind':'keine besonderen');
  s+=row('Eltern',par?`${esc(bnN(par))}${par.dead?' †':''}`:p.spOf!=null?`Witwe von ${esc(bnN(M.get(p.spOf)||{n:'?'}))}`:'');
  s+=row('Ehe',p.sp?`${esc(p.sp.n)}${p.sp.age!=null?', '+p.sp.age:''} · ${p.sp.from&&FACTIONS[p.sp.from]?'aus '+esc(FACTIONS[p.sp.from].name)+(p.sp.rk?' ('+esc(p.sp.rk)+')':''):'eigener Adel'}`:(p.age>=16?'unverheiratet':''));
  s+=row('Verlobt',p.bet?`${esc(p.bet.n)} aus ${esc(FACTIONS[p.bet.g]?FACTIONS[p.bet.g].name:'?')} · Hochzeit mit 16`:'');
  s+=row('Kinder',kids.length?kids.map(k=>`${esc(k.n)} (${k.age})`).join(', '):'');
  s+=row('Blut',p.bl&&FACTIONS[p.bl]?`trägt das Blut der ${esc(S.fac[p.bl]&&S.fac[p.bl].dyn?S.fac[p.bl].dyn.house:FACTIONS[p.bl].name)} – möglicher Anspruch auf ${esc(FACTIONS[p.bl].name)}`:'');
  s+=row('Amt',job?esc(job):'');s+=row('Haltung',p.loyal?'treu ergeben':p.groll?'<span class="badc">verbittert, fühlt sich übergangen</span>':'');
  s+=`</div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:10px">`;
  if(p!==R&&p.age>=16&&p.spOf==null){if(p.sex==='m')s+=`<button class="btn" data-dynjob="gen" data-p="${p.id}">Feldherr</button>`;s+=`<button class="btn" data-dynjob="gov" data-p="${p.id}">Als Statthalter einsetzen</button>`;if(!p.sp&&!p.bet)s+=`<button class="btn" data-dynwed="${p.id}">Verheiraten</button>`;}
  if(p.age>=6&&p.age<16&&!p.sp&&!p.bet&&p.spOf==null)s+=`<button class="btn" data-dynbet="${p.id}">Verloben · ${betCost()} Gold</button>`;
  if(p.bet)s+=`<button class="btn" data-dynunbet="${p.id}">Verlobung lösen (Beziehung −20)</button>`;
  if(p.pa===R.id&&!(h&&h.id===p.id)){const ok=law==='prim'||(law!=='sen'&&law!=='wahl'&&p.sex==='m');s+=ok?`<button class="btn" data-dynheir="${p.id}">Zum Erben bestimmen</button>`:`<small class="muted">${law==='sen'||law==='wahl'?'Unter diesem Hausgesetz bestimmt nicht der Herrscher den Erben.':'Unter diesem Hausgesetz erben Töchter nicht.'}</small>`;}
  s+=`</div>`;
  showModal(s,[{label:'Zurück',fn:()=>openHof('fam')}]);dynBind(f);dynBind2(f);}
function dynBind2(f){const d=$('#dialog');if(!d)return;
  d.querySelectorAll('[data-dynp]').forEach(b=>b.onclick=()=>{AUDIO.sfx('click');dynSheet(f,+b.dataset.dynp);});
  d.querySelectorAll('[data-dynheir]').forEach(b=>b.onclick=()=>{const D=dynOf(f);D.heir=+b.dataset.dynheir;AUDIO.sfx('click');const h=dynHeir(f);toast(h?`${h.n} ist nun Erbe`:'Erbe bestimmt');openHof('fam');});
  d.querySelectorAll('[data-dynunbet]').forEach(b=>b.onclick=()=>{const D=dynOf(f),p=[D.ruler,...dynPool(D)].find(x=>x.id===+b.dataset.dynunbet);if(p)dynUnbet(f,p);AUDIO.sfx('click');renderTop();openHof('fam');});
  d.querySelectorAll('[data-dynbet]').forEach(b=>b.onclick=()=>{const D=dynOf(f),p=[D.ruler,...dynPool(D)].find(x=>x.id===+b.dataset.dynbet);if(!p)return;AUDIO.sfx('click');
    const rows=marryTargets(f).map(g=>{const c=dynBetOk(f,p,g);return{g,b:esc(FACTIONS[g].name),s:c.ok?`${esc(hausN(dynOf(g).house))} · ${betCost()} Gold · Beziehung +10, bei der Hochzeit +15`:esc(c.why),dis:!c.ok};});
    dynPick(`${p.n} verloben`,rows,r=>dynBetroth(f,p,r.g));});}
{const _b=dynBind;dynBind=function(f){_b(f);try{dynBind2(f);}catch(e){console.warn('Stammbaum',e);}};}
// Neue Familienereignisse
DYN_EV.push(
  {id:'lehen',title:()=>'Ein Sohn fordert ein Lehen',text:c=>{const k=dynFind(S.player,c.id);return`${k?k.n:'Der Zweitgeborene'} ist erwachsen und will nicht länger nur bei Hof warten. Er verlangt eine eigene Provinz, die er verwalten darf, wie es seinem Rang entspricht.`;},
    ctx:f=>{const D=dynOf(f),h=dynHeir(f);if(S.scen||dynRegs(f).length<2)return null;const k=D.kids.find(x=>x.sex==='m'&&x.age>=18&&!x.job&&!x.groll&&!x.loyal&&!(h&&h.id===x.id));return k?{id:k.id}:null;},opts:[
    {label:'Eine Provinz als Apanage geben',desc:()=>'Er wird Statthalter einer Provinz und bleibt treu',fx:(f,c)=>{const k=dynFind(f,c.id);if(!k)return;const R=dynRegs(f).filter(r=>{const G=govOf(f,r);return!(G&&G.fam);});if(R.length)dynMakeGov(f,k,R[R.length-1]);k.loyal=1;}},
    {label:'Mit Gold abfinden',cost:()=>Math.round(80*G()),desc:()=>'Er bekommt Einkünfte statt Land und bleibt treu',fx:(f,c)=>{const k=dynFind(f,c.id);if(k)k.loyal=1;}},
    {label:'Ablehnen',desc:()=>'Er fühlt sich übergangen. Nach einem Thronwechsel könnte er nach der Krone greifen',fx:(f,c)=>{const k=dynFind(f,c.id);if(k)k.groll=1;}}]},
  {id:'zwist',title:()=>'Zwei Söhne sind zerstritten',text:c=>`${c.a} und ${c.b} gehen sich bei Hof aus dem Weg. Ihre Anhänger tragen den Streit bis in die Städte. Der Herrscher muss ein Machtwort sprechen.`,
    ctx:f=>{const D=dynOf(f);if(S.scen)return null;const L=D.kids.filter(x=>x.sex==='m'&&x.age>=16).sort((a,b)=>b.age-a.age);return L.length>=2&&!L[1].groll?{a:L[0].n,b:L[1].n,ia:L[0].id,ib:L[1].id}:null;},opts:[
    {label:'Den Erben stützen',desc:()=>'Ordnung +1 für 4 Runden, der andere fühlt sich übergangen',fx:(f,c)=>{const D=dynOf(f),h=dynHeir(f),o=dynFind(f,h&&h.id===c.ia?c.ib:c.ia);addMod(f,'order',1,4,'Klare Thronfolge');if(o)o.groll=1;}},
    {label:'Beide versöhnen',cost:()=>Math.round(60*G()),desc:()=>'Ein Fest und Geschenke: Ordnung +1 für 3 Runden, kein Groll',fx:(f,c)=>{addMod(f,'order',1,3,'Versöhnung im Herrscherhaus');for(const id of[c.ia,c.ib]){const k=dynFind(f,id);if(k)k.groll=0;}}},
    {label:'Den Jüngeren ins Feld schicken',desc:()=>'Er führt dein größtes Heer und hat anderes zu tun',fx:(f,c)=>{const k=dynFind(f,c.ib),A=dynGenArmies(f).sort((a,b)=>b.units.length-a.units.length)[0];if(k&&A)dynMakeGen(f,k,A.id);else if(k)k.groll=1;}}]},
  {id:'fremdheirat',title:()=>'Eine Heirat in die Fremde',text:c=>`${c.n} hat bei einem Gesandtenbesuch Gefallen an einer Verbindung mit dem ${hausN(c.h)} aus ${FACTIONS[c.g].name} gefunden. Sie bittet um deine Zustimmung.`,
    ctx:f=>{const D=dynOf(f);const p=dynPool(D).find(x=>x.sex==='f'&&x.age>=16&&x.age<=34&&!x.sp&&!x.bet&&!x.job&&x.spOf==null);if(!p)return null;const L=marryTargets(f).filter(g=>relation(g,f)>=-10);if(!L.length)return null;const g=rnd1(L);return{id:p.id,n:p.n,g,h:dynOf(g).house};},opts:[
    {label:'Zustimmen',desc:c=>`Sie zieht an den Hof von ${FACTIONS[c.g].name}. Beziehung +${WED_REL}, ohne Kosten`,fx:(f,c)=>{const p=dynFind(f,c.id);if(p&&alive(c.g))dynWed(f,p,c.g,true);}},
    {label:'Im eigenen Adel verheiraten',desc:()=>'Ordnung +1 für 3 Runden',fx:(f,c)=>{const p=dynFind(f,c.id);if(p){dynWed(f,p,null);addMod(f,'order',1,3,'Hochzeit im Herrscherhaus');}}},
    {label:'Ablehnen',desc:()=>'Nichts geschieht',fx:()=>{}}]},
  {id:'enkel',title:()=>'Der erste Enkel',text:c=>`Im ${hausN(dynOf(S.player).house)} ist der erste Enkel des Herrschers geboren: ${c.n}. Der Hof erwartet eine Feier.`,
    ctx:f=>{const D=dynOf(f);if(D.enkT||D.enkQ==null)return null;const k=dynPool(D).find(x=>x.id===D.enkQ);if(!k){D.enkQ=null;return null;}D.enkT=S.turn;return{n:k.n};},opts:[
    {label:'Ein großes Fest',cost:()=>Math.round(50*G()),desc:()=>'Ordnung +2 für 4 Runden',fx:f=>addMod(f,'order',2,4,'Fest für den Enkel')},
    {label:'Im kleinen Kreis feiern',desc:()=>'Ordnung +1 für 2 Runden',fx:f=>addMod(f,'order',1,2,'Geburt eines Enkels')}]},
  {id:'tochterhilfe',title:()=>'Hilferuf aus einem verwandten Haus',text:c=>`${c.n} aus deinem Haus lebt am Hof von ${FACTIONS[c.g].name}. ${c.war?'Das Land steht im Krieg':'Im Land gärt es'}, und sie bittet ihre Familie um Unterstützung.`,
    ctx:f=>{for(const g of rivals(f)){if(!alive(g)||g==='horde'||atWar(f,g)||!S.fac[g]||!S.fac[g].dyn)continue;const G=S.fac[g].dyn;const q=[G.ruler,...dynPool(G)].find(x=>x&&x.sp&&x.sp.from===f);if(!q)continue;const war=rivals(g).some(x=>atWar(g,x));const unrest=provsOf(g).some(pi=>(S.prov[pi].unrest||0)>=3);if(war||unrest)return{g,n:q.sp.n,war};}return null;},opts:[
    {label:'Gold schicken',cost:()=>Math.round(80*G()),desc:c=>`Beziehung zu ${FACTIONS[c.g].name} +15`,fx:(f,c)=>{if(S.fac[c.g])S.fac[c.g].gold+=Math.round(80*G());relAdd(f,c.g,15,'Hilfe für die Verwandten');}},
    {label:'Ablehnen',desc:c=>`Beziehung zu ${FACTIONS[c.g].name} −8`,fx:(f,c)=>relAdd(f,c.g,-8,'Hilfe verweigert')}]},
  {id:'onkelmacht',title:()=>'Der Regent wird mächtig',text:c=>`${c.n} führt die Regentschaft für den jungen ${dynOf(S.player).ruler.n}. Er besetzt Ämter mit eigenen Leuten, und manche am Hof fragen sich, wem die Krone eigentlich gehört.`,
    ctx:f=>{const D=dynOf(f);if(S.scen||!D.regent||!D.rg||D.rg.k!=='onkel'||D.ruler.age>=15||S.turn-(D.lt==null?-99:D.lt)<20||Math.random()>0.25)return null;const u=(D.kin||[]).find(x=>x.id===D.rg.id);return u?{id:u.id,n:u.n}:null;},opts:[
    {label:'Den Onkel entmachten',desc:()=>'Der Kanzler übernimmt, Ordnung −1 für 4 Runden; der Onkel ist verbittert',fx:(f,c)=>{const D=dynOf(f),u=dynFind(f,c.id);D.rg={k:'kanzler',n:'der Kanzler'};addMod(f,'order',-1,4,'Regent entmachtet');if(u)u.groll=1;D.lt=S.turn;}},
    {label:'Ihm vertrauen',desc:()=>'Meist bleibt er treu (Ordnung +1). Doch mit 30 % lässt er sich zum Gegenkönig ausrufen',fx:(f,c)=>{const D=dynOf(f),u=dynFind(f,c.id);if(!u)return;if(Math.random()<0.3){D.lt=S.turn;dynRevolt(f,u);delete D.rg;}else{u.loyal=1;addMod(f,'order',1,4,'Treuer Regent');}}}]});

