/* ===================== Seegebiete beherrschen (31.12., von Moritz freigegeben) =====================
   Wenige große Meere. Wer dort einen Hafen und zwei Runden lang die stärkste Flotte hat, beherrscht das Meer: Zoll vom Seehandel (income: see), eigene Überfahrten
   sind sicher, die der Kriegsgegner gesperrt (seaBlocked), auf Befehl sperrt die Streife auch feindliche Häfen (blockaded). Ein Befehl: Streife (fl.str={m,sp}).
   Vorhanden waren und bleiben: Fahrten, Seeschlacht, Blockade eines Hafens durch eine Flotte davor, Überfälle auf Handelswege (routeDanger).
   Merker in S.see={h:{Meer:{f,t}},k:{Meer:{f,n}},sp:{Ort:Flotte}}, freiwillig: alte Spielstände laufen weiter. Nur freies Spiel.
   Die Gebiete entstehen aus Punkten: Jede Seezelle gehört zu dem Meer, dessen Punkt auf dem Wasserweg am nächsten liegt. */
const meerAn=()=>!!(S&&!S.scen&&!S.mp);
const MEERE=[
  {id:'west',n:'Westliches Mittelmeer',a:'das Westliche Mittelmeer',s:[[4.5,40.3],[7,41.8],[12,40],[0.3,38],[4,37.8],[6,42.8],[10.8,38.8],[-3,36.2]]},
  {id:'adria',n:'Adria',a:'die Adria',s:[[15,43.2],[17.3,41.9],[13.4,44.8]]},
  {id:'ion',n:'Ionisches Meer',a:'das Ionische Meer',s:[[18.5,38],[19,35.5],[16.5,33.5],[14.3,34.8],[20,37]]},
  {id:'aeg',n:'Ägäis',a:'die Ägäis',s:[[25,38.4],[25.2,40],[24.4,36.7],[26.6,36.4],[28,40.7]]},
  {id:'ost',n:'Östliches Mittelmeer',a:'das Östliche Mittelmeer',s:[[30.5,34],[33,33],[28,33],[34.6,35.6],[24,33.4],[31,35.8]]},
  {id:'schw',n:'Schwarzes Meer',a:'das Schwarze Meer',s:[[34,43.3],[30,43.4],[38.5,43.2],[36.8,46]]},
  {id:'atl',n:'Atlantik',a:'den Atlantik',s:[[-11,40],[-10,44.5],[-4,45.6],[-9,35],[-12,31],[-17.5,20],[-17.6,15],[-7,50.2],[-5.2,53.6],[-9,56.5]]},
  {id:'nord',n:'Nordsee',a:'die Nordsee',s:[[3,55],[2.6,53],[6,54.6],[0,57.5],[4.5,58.4],[-0.5,50.2],[3.5,61.5]]},
  {id:'osts',n:'Ostsee',a:'die Ostsee',s:[[19.2,57],[20,59.4],[14.6,55],[18.6,55.4],[20,61.6],[26,59.9],[11.4,56.8]]},
  {id:'rot',n:'Rotes Meer',a:'das Rote Meer',s:[[38,20],[36,24.4],[41,15.6],[34.4,27.4]]},
  {id:'aden',n:'Golf von Aden',a:'den Golf von Aden',s:[[47,12.4],[53,14.2],[58,19],[60.3,22.6],[52,9]]},
  {id:'pers',n:'Persischer Golf',a:'den Persischen Golf',s:[[51,27.6],[49.6,29.2],[54,25.6],[57.4,25.2]]},
  {id:'kasp',n:'Kaspisches Meer',a:'das Kaspische Meer',s:[[51,42],[51.4,38.6],[50,45]]},
  {id:'arab',n:'Arabisches Meer',a:'das Arabische Meer',s:[[67,21],[71.4,17],[74,12],[64,24],[76.5,8]]},
  {id:'beng',n:'Golf von Bengalen',a:'den Golf von Bengalen',s:[[84,15.5],[88,19.4],[82,11.5],[90,14.5],[91,21.3]]},
  {id:'kar',n:'Karibik',a:'die Karibik',s:[[-75,15.4],[-85,19],[-67,14.6],[-90,25],[-79,24]]},
  {id:'nwat',n:'Nordwestatlantik',a:'den Nordwestatlantik',s:[[-70,38.6],[-60,43.5],[-76,32.5],[-50,45.5],[-60,49]]},
  {id:'swat',n:'Südatlantik',a:'den Südatlantik',s:[[-36,-10],[-39.5,-20],[-47,-28],[-55,-37],[-43,1],[-52,7]]},
  {id:'pazo',n:'Großer Ozean',a:'den Großen Ozean',s:[[-107,18],[-95,13.6],[-119,31.5],[-82,-3],[-79,-12],[-73,-20],[-75,-34]]},
  {id:'indo',n:'Indischer Ozean',a:'den Indischen Ozean',s:[[42.2,-4],[41.4,-10],[37.6,-20],[45,-13.6],[34.6,-26],[50.5,-6]]},
  {id:'gelb',n:'Gelbes Meer',a:'das Gelbe Meer',s:[[123,36],[120,38.6],[124,33.6]]},
  {id:'jap',n:'Japanisches Meer',a:'das Japanische Meer',s:[[134,39.4],[130.6,36.8],[138.2,41.4],[137,45]]},
  {id:'ostc',n:'Ostchinesisches Meer',a:'das Ostchinesische Meer',s:[[124,29.4],[127.4,31],[128.6,27.6],[120.6,25.4]]},
  {id:'jpaz',n:'Pazifik',a:'den Pazifik',s:[[142.6,37],[138,33.6],[134.4,32.4],[144,41.8]]},
  {id:'sued',n:'Südchinesisches Meer',a:'das Südchinesische Meer',s:[[113,18],[110,14],[116.4,21.6],[107.6,20],[107,8],[101.8,9.6],[112,6],[117.4,13]]},
  {id:'java',n:'Javasee',a:'die Javasee',s:[[110,-5],[117,-4.4],[106.4,-4],[105,-0.6],[121,3],[126,-3]]},
  {id:'anda',n:'Andamanensee',a:'die Andamanensee',s:[[95.6,12],[97,7.4],[93.4,16],[99.6,4.4]]}];
const MEER_MAX=60,MEER_K=new Map();   // so weit (Zellen) reicht ein Meer von seinen Punkten
let MEER_P=null;
/* Karte eines Schauplatzes: je Seezelle die Nummer des Meers (1…), 0 = keines */
function meerKarte(W){let M=MEER_K.get(W);if(M)return M;const N=navOf(W),n=N.gw*N.gh,id=new Uint8Array(n),d=new Uint8Array(n),q=new Int32Array(n);let a=0,e=0;const da=[];
  MEERE.forEach((m,i)=>{for(const[lo,la]of m.s){const[x,z]=toXZ(lo,la);if(worldAt(x,z)!==W)continue;const k=navSnap(N,x,z,2.5);if(k<0||id[k])continue;id[k]=i+1;q[e++]=k;if(!da.includes(i+1))da.push(i+1);}});
  while(a<e){const k=q[a++],c=k%N.gw;if(d[k]>=MEER_MAX)continue;for(const o of[c?k-1:-1,c<N.gw-1?k+1:-1,k-N.gw,k+N.gw]){if(o<0||o>=n||id[o]||!N.sea[o])continue;id[o]=id[k];d[o]=d[k]+1;q[e++]=o;}}
  M={W,N,id,da};MEER_K.set(W,M);return M;}
function meerAt(x,z){const W=worldAt(x,z);if(!W)return 0;const M=meerKarte(W);let k=navCell(M.N,x,z);if(k<0)return 0;if(!M.id[k])k=navSnap(M.N,x,z,1.6);return k<0?0:M.id[k];}
/* Meer vor einem Ort (fest) und einer Flotte */
function meerVon(pi){if(!MEER_P)MEER_P=new Map();let m=MEER_P.get(pi);if(m==null){m=0;if(coastal(pi)&&CAP[pi]){const p=fleetSeaPos(pi);m=meerAt(p.x,p.z)||meerNah(p.x,p.z);}MEER_P.set(pi,m);}return m;}
/* nächstes Meer im Umkreis (Häfen in Mündungen und Buchten, die das Raster nicht kennt) */
function meerNah(x,z){const W=worldAt(x,z);if(!W)return 0;const M=meerKarte(W),N=M.N,c=Math.floor((x-W.X0)/NAV_C),r=Math.floor((z-W.Z0)/NAV_C);let b=0,bd=1e9;for(let v=-11;v<=11;v++)for(let u=-11;u<=11;u++){const a=c+u,q=r+v;if(a<0||q<0||a>=N.gw||q>=N.gh)continue;const m=M.id[q*N.gw+a],d=u*u+v*v;if(m&&d<bd){bd=d;b=m;}}return b;}
const meerFl=fl=>fl.x==null?meerVon(fl.p):meerAt(fl.x,fl.z);
const meerHaefen=m=>{const L=[];for(let i=0;i<S.prov.length;i++)if(S.prov[i].b&&S.prov[i].b.port>0&&isAct(i)&&meerVon(i)===m)L.push(i);return L;};
const meerKueste=m=>{const L=[];for(let i=0;i<S.prov.length;i++)if(isAct(i)&&S.prov[i].b&&meerVon(i)===m)L.push(i);return L;};
const meerHerr=m=>{const h=meerAn()&&m&&S.see&&S.see.h[MEERE[m-1].id];return h&&S.fac[h.f]&&S.fac[h.f].alive?h.f:null;};
const meerMeine=f=>MEERE.map((x,i)=>i+1).filter(m=>meerHerr(m)===f);
/* So viele Schiffe braucht die Herrschaft: 2 bis 4 nach Zahl der Häfen */
const meerBraucht=H=>clamp(Math.ceil(H.length/4)+1,2,4);
function meerMacht(m){const o={};for(const fl of S.fleets||[]){if(!S.fac[fl.f]||!S.fac[fl.f].alive||meerFl(fl)!==m)continue;const q=o[fl.f]||(o[fl.f]={p:0,n:0});q.p+=fleetPower(fl);q.n+=fl.n;}return o;}
/* Überfahrt von i nach j für Reich f: 'zu' (ein Kriegsgegner beherrscht das Meer), 'frei' (eigenes Meer) oder '' */
function meerFahrt(f,i,j){if(!meerAn()||!S.see)return'';let eigen=0,n=0;for(const m of new Set([meerVon(i),meerVon(j)])){if(!m)continue;n++;const h=meerHerr(m);if(h===f)eigen++;else if(h&&atWar(f,h)){const K=meerMacht(m);if(((K[f]||{}).p||0)<.6*((K[h]||{}).p||0))return'zu';}}return n&&eigen===n?'frei':'';}
/* Hafen durch eine Streife gesperrt: die sperrende Flotte oder null */
function meerSperre(pi){const id=meerAn()&&S.see&&S.see.sp?S.see.sp[pi]:null;if(id==null)return null;const fl=(S.fleets||[]).find(x=>x.id===id),o=S.prov[pi].owner;return fl&&o!==fl.f&&o!=='frei'&&atWar(fl.f,o)&&fl.str&&fl.str.sp?fl:null;}
/* Zoll des Meeresherrn: fremde Häfen im Frieden 1,5, eigene 1, Küstenorte ohne Hafen 0,4; höchstens 5 % der Steuern (mindestens 6 Gold) */
function meerZollTeile(f){const L=[];if(!meerAn()||!S.see)return L;for(const m of meerMeine(f)){let v=0;for(const i of meerKueste(m)){const o=S.prov[i].owner,h=S.prov[i].b.port>0;if(o==='horde'||o!==f&&o!=='frei'&&(atWar(f,o)||embargoBetween(f,o)))continue;v+=h?o===f?1:1.5:.4;}L.push([m,v*EPOCH_INC[ep()]]);}return L;}
function meerZoll(f,tax){const s=meerZollTeile(f).reduce((a,x)=>a+x[1],0);return s?Math.round(Math.min(s,Math.max(6*EPOCH_INC[ep()],.05*tax))):0;}
/* Handelsweg p zwischen a und b: sichere und feindliche Seestrecken (für routeDanger) */
function meerWeg(a,b,p){const o={sicher:0,feind:0};if(!meerAn()||!S.see)return o;for(let i=1;i<p.length;i++){if(!isSeaLink(p[i-1],p[i]))continue;const h=meerHerr(meerVon(p[i]))||meerHerr(meerVon(p[i-1]));if(!h)continue;if(h===a||h===b||isAlly(a,h)||isAlly(b,h))o.sicher++;else if(atWar(a,h)||atWar(b,h))o.feind++;}return o;}

/* ---------- Streife ---------- */
const meerPunkte=m=>MEERE[m-1].s.map(([lo,la])=>{const[x,z]=toXZ(lo,la);return{x,z};});
function meerSenden(fl,m,sp){if(!fl||!m||!meerAn())return false;fl.str={m:MEERE[m-1].id,sp:sp?1:0};fl.goal=null;fl.ocean=null;meerSchritt(fl);return true;}
const meerZiel=fl=>fl.str?MEERE.findIndex(x=>x.id===fl.str.m)+1:0;
/* Ein Zug einer Streife: beschädigt heim, sonst ins Gebiet, dort Schwächere stellen oder kreuzen */
function meerSchritt(fl){const m=meerZiel(fl);if(!m||fl.mp<=.05||(fl.cargo||[]).length)return;const los=(x,z)=>{const r=moveFleetTo(fl,x,z,{str:1});if(S.fleets.includes(fl))fl.goal=null;return r;};
  if(fl.hp<45)fl.str.r=1;else if(fl.hp>=85)fl.str.r=0;
  if(fl.str.r){const h=homePort(fl);if(h!=null){const p=fleetSeaPos(h);if(Math.hypot(p.x-fl.x,p.z-fl.z)>.5)los(p.x,p.z);return;}}
  if(meerFl(fl)===m){let foe=null,bd=fl.mp;for(const o of S.fleets||[]){if(o.f===fl.f||!atWar(fl.f,o.f)||o.x==null||meerFl(o)!==m||fleetPower(fl)<fleetPower(o)*1.05)continue;if(isHumanP(o.f)&&S.turn<dif().grace)continue;const d=Math.hypot(o.x-fl.x,o.z-fl.z);if(d<bd){bd=d;foe=o;}}
    if(foe){los(foe.x,foe.z);return;}}
  const P=meerPunkte(m).filter(p=>worldAt(p.x,p.z)===worldAt(fl.x,fl.z));if(!P.length)return;
  const L=P.map(p=>({p,d:Math.hypot(p.x-fl.x,p.z-fl.z)})).sort((a,b)=>a.d-b.d),in_=meerFl(fl)===m,z=in_&&L.length>1?L.filter(q=>q.d>.8)[(S.turn+fl.id)%Math.min(2,Math.max(1,L.filter(q=>q.d>.8).length))]||L[0]:L[0];
  los(z.p.x,z.p.z);}
/* Die KI schickt müßige Flotten auf Streife in das Meer mit den meisten eigenen Häfen; Häfen sperrt sie nur im Krieg, gegen Menschen erst nach der Schonfrist */
function meerKi(f,fl){if(!meerAn()||fl.n<2||(fl.cargo||[]).length||!S.fleets.includes(fl))return;const Z={};for(const i of provsOf(f))if(S.prov[i].b.port>0){const m=meerVon(i);if(m&&worldAt(fl.x,fl.z)===worldAt(fleetSeaPos(i).x,fleetSeaPos(i).z))Z[m]=(Z[m]||0)+1;}
  const L=Object.keys(Z).sort((a,b)=>Z[b]-Z[a]);if(!L.length)return;fl.str={m:MEERE[L[0]-1].id,sp:rivals(f).some(x=>atWar(f,x)&&(!isHumanP(x)||S.turn>=dif().grace))?1:0,r:fl.str&&fl.str.r||0};}

/* ---------- Runde ---------- */
function meerRunde(){if(!meerAn())return;const E=S.see||(S.see={h:{},k:{},sp:{}}),me=S.player;E.k=E.k||{};
  for(const fl of(S.fleets||[]).slice())if(fl.str&&S.fleets.includes(fl)){fleetInit(fl);if(!alive(fl.f)){fl.str=null;continue;}const mp=fl.mp;fl.mp=fleetRange(fl);try{meerSchritt(fl);}catch(e){console.warn('Streife',e);}if(S.fleets.includes(fl)&&fl.f===me)fl.mp=Math.min(mp,fl.mp);}
  const da=new Set();for(const fl of S.fleets||[]){const m=meerFl(fl);if(m)da.add(m);}for(const id in E.h)da.add(MEERE.findIndex(x=>x.id===id)+1);
  for(const m of da){if(!m)continue;const id=MEERE[m-1].id,H=meerHaefen(m),K=meerMacht(m),br=meerBraucht(H),L=Object.keys(K).filter(f=>K[f].n>=br&&H.some(i=>S.prov[i].owner===f)).sort((a,b)=>K[b].p-K[a].p);
    const alt=meerHerr(m),best=L[0]||null,haelt=alt&&L.includes(alt)&&(alt===best||K[best].p<K[alt].p*1.15);
    if(haelt){delete E.k[id];continue;}
    if(!best){if(E.h[id])meerWechsel(m,E.h[id].f,null);delete E.h[id];delete E.k[id];continue;}
    const k=E.k[id]&&E.k[id].f===best?E.k[id]:(E.k[id]={f:best,n:0});k.n++;if(alt&&!L.includes(alt)){meerWechsel(m,alt,null);delete E.h[id];}
    if(k.n>=2){const a=E.h[id]?E.h[id].f:null;E.h[id]={f:best,t:S.turn};delete E.k[id];meerWechsel(m,a,best);}}
  meerSperren();}
/* Welche Häfen die Streifen sperren: eine Flotte je drei Schiffe einen Hafen, höchstens drei je Meer (einen, wenn die KI gegen einen Menschen fährt) */
function meerSperren(){const E=S.see,neu={},alt=E.sp||{},me=S.player;for(const fl of S.fleets||[]){if(!fl.str||!fl.str.sp||fl.str.r)continue;const m=meerFl(fl);if(!m||m!==meerZiel(fl)||meerHerr(m)!==fl.f)continue;
    const L=meerHaefen(m).filter(i=>{const o=S.prov[i].owner;if(o==='frei'||o===fl.f||!atWar(fl.f,o)||neu[i]!=null||isHumanP(o)&&S.turn<dif().grace)return false;const h=fleetSeaPos(i);return(S.fleets||[]).filter(x=>x.f===o&&x.x!=null&&Math.hypot(x.x-h.x,x.z-h.z)<2).reduce((s,x)=>s+fleetPower(x),0)<fleetPower(fl)*.8;}).sort((a,b)=>PROV_DEF[b].tax-PROV_DEF[a].tax);
    let n=clamp(Math.floor(fl.n/3),1,3-Object.keys(neu).filter(i=>meerVon(+i)===m).length);for(const i of L){if(n<=0)break;if(isHumanP(S.prov[i].owner)&&!isHumanP(fl.f)&&Object.keys(neu).some(q=>S.prov[q].owner===S.prov[i].owner))continue;neu[i]=fl.id;n--;}}
  E.sp=neu;const frisch=Object.keys(neu).map(Number).filter(i=>alt[i]==null),von=frisch.filter(i=>S.prov[i].owner===me),durch=frisch.filter(i=>{const fl=meerSperre(i);return fl&&fl.f===me;});
  if(von.length){const fl=meerSperre(von[0]);addLog(`${FACTIONS[fl.f].name} sperrt ${von.length>1?'die Häfen':'den Hafen'} von ${von.map(i=>PROV_DEF[i].city).join(', ')}.`,true,'bad');if(!(E.spT>S.turn-8)){E.spT=S.turn;meerMoment({k:'sperre',pi:von[0],f:fl.f});}}
  if(durch.length)addLog(`Deine Streife sperrt ${durch.map(i=>PROV_DEF[i].city).join(', ')}.`,true,'good');
  if(Object.keys(alt).some(i=>neu[i]==null&&S.prov[i].owner===me&&S.prov[i].b.port>0))addLog('Deine Häfen sind wieder frei.',true,'good');}
const meerKennt=m=>{const me=S.player;return meerHaefen(m).some(i=>S.prov[i].owner===me)||(S.fleets||[]).some(x=>x.f===me&&meerFl(x)===m);};
function meerWechsel(m,a,b){if(a===b)return;const M=MEERE[m-1],me=S.player;if(b===me){addLog(`Du beherrschst ${M.a}.`,true,'good');meerMoment({k:'herr',m});try{blzEreignis(me,'meer');}catch(e){}return;}
  if(b)try{blzEreignis(b,'meer');}catch(e){}
  if(a===me){addLog(b?`${FACTIONS[b].name} beherrscht jetzt ${M.a}.`:`Du beherrschst ${M.a} nicht mehr.`,true,'bad');return;}
  if(b&&(meerKennt(m)||nemF()===b&&knows(b)))addLog(`${FACTIONS[b].name} beherrscht ${M.a}.`,true,atWar(me,b)?'bad':'info');}

/* ---------- Kurze gemalte Momente (Meer, Hafen, Strom): warten, bis kein Fenster offen ist ---------- */
let MEER_W=0;
function meerMoment(q){(S.momQ=S.momQ||[]).push(q);if(S.momQ.length>3)S.momQ.splice(0,S.momQ.length-3);}
function meerZeigen(){MEER_W=0;if(!S||!S.momQ||!S.momQ.length||S.over)return;if(!$('#modal').hidden||SZ.auf||BATTLE||ESCH||busy||(S.ausQ&&S.ausQ.length)||document.getElementById('seeRahmen')){MEER_W=setTimeout(meerZeigen,900);return;}
  const q=S.momQ.shift(),z=(b,er,t,s)=>showModal(`${belKopf(b,S.turn+'_'+b,er)}<h2>${t}</h2><p>${s}</p>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);
  if(q.k==='herr'){const m=q.m;if(meerHerr(m)!==S.player){meerZeigen();return;}const I=income(S.player);z('seeherrschaft','naval_win',`Du beherrschst ${MEERE[m-1].a}`,`Deine Überfahrten sind hier sicher, deine Feinde setzen nicht mehr über.${I.see?` Der Zoll bringt ${zahl(I.see)} Gold je Runde.`:''}`);}
  else if(q.k==='sperre')z('seesperre','naval_lose',`${esc(PROV_DEF[q.pi].city)} ist vom Meer abgeschnitten`,`Die Schiffe von ${esc(FACTIONS[q.f].name)} liegen vor dem Hafen. Erst wenn sie vertrieben sind, läuft der Handel wieder.`);
  else if(q.k==='strom')z('flusshandel','ev_haendler',q.t,q.s);
  else meerZeigen();}
function meerMelden(){if(!MEER_W&&S&&S.momQ&&S.momQ.length)MEER_W=setTimeout(meerZeigen,600);}
{const _r=refresh;refresh=function(){const r=_r.apply(this,arguments);try{meerMelden();}catch(e){}return r;};}
{const _a=afterAction;afterAction=function(){const r=_a.apply(this,arguments);try{meerMelden();}catch(e){}return r;};}
setTimeout(()=>{try{pkLoad('pk_see');}catch(e){}},12000);

/* ---------- Befehl: Welches Meer soll die Flotte halten? ---------- */
const MEER_SYMB='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="mrsy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfa6"/><stop offset=".5" stop-color="#c99a4b"/><stop offset="1" stop-color="#7d5723"/></linearGradient></defs><g fill="url(#mrsy)" stroke="#2a1c0a" stroke-width=".9" stroke-linejoin="round"><path d="M22.600 5h2.600v26h-2.600z"/><path d="M26 8c8 3 12 9 13 19H26z"/><path d="M21.600 11c-6 3-10 8-11 16h11z"/><path d="M5 31h38c-2 6-6 9-11 9H16C11 40 7 37 5 31z"/></g><path d="M4 44c4-3 7-3 10 0s7 3 10 0 7-3 10 0 7 3 10 0" fill="none" stroke="#c99a4b" stroke-width="2.200"/></svg>';
/* Entfernung der Flotte zu allen Meeren auf dem Wasserweg (eine Flutung statt vieler Wegsuchen) */
function meerWeiten(fl){const W=worldAt(fl.x,fl.z);if(!W)return new Map();const M=meerKarte(W),N=M.N,n=N.gw*N.gh,d=new Uint16Array(n),q=new Int32Array(n),o=new Map();let a=0,e=0;const s=navSnap(N,fl.x,fl.z,1.6);if(s<0)return o;d[s]=1;q[e++]=s;
  while(a<e){const k=q[a++],c=k%N.gw,m=M.id[k];if(m&&!o.has(m))o.set(m,(d[k]-1)*NAV_C*.86);for(const x of[c?k-1:-1,c<N.gw-1?k+1:-1,k-N.gw,k+N.gw]){if(x<0||x>=n||d[x]||!N.sea[x])continue;d[x]=d[k]+1;q[e++]=x;}}return o;}
function meerListe(fl){const W=meerWeiten(fl),R=fleetRange(fl),jetzt=meerZiel(fl);return[...W.keys()].map(m=>{const H=meerHaefen(m),K=meerMacht(m),h=meerHerr(m),w=W.get(m),mein=H.filter(i=>S.prov[i].owner===fl.f).length;return{m,H,K,h,mein,br:meerBraucht(H),t:w<=fl.mp?0:Math.ceil((w-fl.mp)/R)};})
  .filter(x=>x.m===jetzt||x.t<=5&&(x.mein||meerKueste(x.m).some(isKnown))).sort((a,b)=>(b.m===jetzt)-(a.m===jetzt)||(b.mein>0)-(a.mein>0)||a.t-b.t).slice(0,6);}
/* Kleine Seekarte: das Meer hell, Häfen in den Farben ihrer Herren */
function meerBild(m){const[x0,z0]=toXZ(...MEERE[m-1].s[0]),W=worldAt(x0,z0),M=meerKarte(W),N=M.N,B=360,H=200;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let k=0;k<M.id.length;k++)if(M.id[k]===m){const x=k%N.gw,y=(k/N.gw)|0;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y;}
  const s=Math.max((b-a+10)/B,(d-c+10)/H),cx=(a+b)/2,cy=(c+d)/2,cv=document.createElement('canvas');cv.width=B;cv.height=H;const g=cv.getContext('2d'),I=g.createImageData(B,H),D=I.data;
  const L=new Uint8Array(B*H);   // 0 außerhalb, 1 Land, 2 fremdes, 3 dieses Meer
  const mein=(u,v)=>{for(let r=0;r<5;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const i=M.id[(v+b)*N.gw+u+a];if(i)return i===m;}return false;};
  for(let y=0;y<H;y++)for(let x=0;x<B;x++){const u=cx+(x-B/2)*s,v=cy+(y-H/2)*s;if(u<5||v<5||u>=N.gw-5||v>=N.gh-5)continue;L[y*B+x]=isLandTex(N.W.X0+(u+.5)*NAV_C,N.W.Z0+(v+.5)*NAV_C)?1:mein(Math.round(u),Math.round(v))?3:2;}
  for(let y=0;y<H;y++)for(let x=0;x<B;x++){const k=y*B+x,o=k*4,l=L[k];let ufer=0;if(l!==1)for(let r=1;r<=3&&!ufer;r++)if(L[k-r]===1&&x>=r||L[k+r]===1&&x<B-r||L[k-r*B]===1||L[k+r*B]===1)ufer=4-r;
    const w=(vnoise(x*.09,y*.09)-.5)*(l===1?30:12)+(vnoise(x*.5,y*.5)-.5)*8,F=l===1?[150,126,86]:l===3?[74+ufer*16,122+ufer*13,126+ufer*9]:l===2?[43+ufer*6,58+ufer*6,60+ufer*5]:[40,34,26];D[o]=F[0]+w;D[o+1]=F[1]+w;D[o+2]=F[2]+w;D[o+3]=255;}
  g.putImageData(I,0,0);for(const i of meerHaefen(m)){if(!isKnown(i))continue;const p=fleetSeaPos(i),x=((p.x-N.W.X0)/NAV_C-cx)/s+B/2,y=((p.z-N.W.Z0)/NAV_C-cy)/s+H/2;g.beginPath();g.arc(x,y,5.4,0,7);g.fillStyle=S.prov[i].owner==='frei'?'#cbbd9f':FACTIONS[S.prov[i].owner].color;g.fill();g.lineWidth=1.4;g.strokeStyle='#f3ead6';g.stroke();}
  return cv;}
const meerRd=t=>t<=0?'noch diese Runde':t===1?'eine Runde entfernt':`${t} Runden entfernt`;
function meerHtml(fl){const L=meerListe(fl),jetzt=meerZiel(fl),K=jetzt&&meerHaefen(jetzt).some(i=>{const o=S.prov[i].owner;return o!=='frei'&&o!==fl.f&&atWar(fl.f,o);});
  return`${hofGrund(heroImg('naval_win',fl.id,true))}${hofKopfzeile('Welches Meer soll sie halten?',`${esc(fl.name)}, ${fl.n} ${fl.n===1?'Schiff':'Schiffe'}. Sie kreuzt dort von selbst und stellt schwächere Feinde.`)}
   ${jetzt?`<nav class="mrn">${K?`<button data-mee="sp" class="${fl.str.sp?'an':''}">${fl.str.sp?'Feindliche Häfen werden gesperrt':'Auch feindliche Häfen sperren'}</button>`:''}<button data-mee="weg">Streife beenden</button></nav>`:''}
   <div class="mrk">${L.map(x=>{const my=(x.K[fl.f]||{n:0}).n+(meerFl(fl)===x.m?0:fl.n),fr=Object.keys(x.K).filter(f=>f!==fl.f).sort((a,b)=>x.K[b].p-x.K[a].p)[0],z=!x.mein?'Ohne eigenen Hafen bleibt es fremd':my<x.br?`Es braucht ${x.br} Schiffe, du hättest ${my}`:fr&&x.K[fr].n>my?`Stärker ist ${FACTIONS[fr].name} mit ${x.K[fr].n} Schiffen`:x.h===fl.f?'Du hältst es':'Stark genug für die Herrschaft';
     return`<button class="szg${x.m===jetzt?' an':''}" data-mee="m:${x.m}"><i data-meer="${x.m}"></i><span><b>${esc(MEERE[x.m-1].n)}</b><em>${x.h?`<u class="crest" style="${cst(x.h)}"></u>${x.h===fl.f?'Dein Meer':esc(FACTIONS[x.h].name)}`:'Kein Herr'}</em><small>${esc(z)}</small><small>${x.m===jetzt&&meerFl(fl)===x.m?'Hier kreuzt sie jetzt':meerFl(fl)===x.m?'Hier liegt sie schon':meerRd(x.t)}</small></span></button>`;}).join('')||'<p class="szm">Von hier ist kein bekanntes Meer zu erreichen.</p>'}</div>`;}
let MEER_FL=null;
function szMeer(id){const fl=(S.fleets||[]).find(x=>x.id===id);if(!fl||fl.f!==S.player)return;MEER_FL=id;closeModal();SZ.zeigen('mesz',meerHtml(fl),()=>refresh());SZ.el.querySelectorAll('[data-meer]').forEach(e=>e.appendChild(meerBild(+e.dataset.meer)));}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('mesz'))return;const b=e.target.closest('[data-mee]');if(!b)return;const fl=(S.fleets||[]).find(x=>x.id===MEER_FL),[k,x]=b.dataset.mee.split(':');if(!fl){SZ.weg();return;}
  if(k==='sp'&&fl.str){fl.str.sp=fl.str.sp?0:1;AUDIO.sfx('click');if(S.see)meerSperren();szMeer(fl.id);return;}
  if(k==='weg'){fl.str=null;AUDIO.sfx('click');SZ.weg();return;}
  if(k==='m'){const m=+x,sp=fl.str?fl.str.sp:0;SZ.weg();meerSenden(fl,m,sp);AUDIO.sfx('sail');toast(`${fl.name} hält jetzt Streife: ${MEERE[m-1].n}`);if(S.fleets.includes(fl)){UI.fleet=fl.id;UI.sel=fl.p;}refresh();}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="streife"]');if(!b||b.disabled||!S||busy)return;e.stopPropagation();e.preventDefault();AUDIO.sfx('click');szMeer(UI.fleet);},true);
FL_SIEG.streife='streife';
/* Im Blatt der Flotte (die Leiste liest ihre Befehle dort) */
function meerFlKnopf(fl){if(!meerAn()||fl.f!==S.player||(fl.cargo||[]).length)return'';const m=meerZiel(fl);return`<div class="row" style="margin-top:8px"><button class="btn primary" data-act="streife">Streife${m?' · '+esc(MEERE[m-1].n):''}</button></div>`;}
const meerFlZeile=fl=>{const m=meerAn()?meerZiel(fl):0;return m?`Streife: ${MEERE[m-1].n}${fl.str.r?', zur Ausbesserung':''}`:'';};
{const st=document.createElement('style');st.textContent=`
.mrn{position:absolute;right:calc(var(--r) + 66px);top:20px;display:flex;gap:6px}#szene .mrn button{min-height:46px;padding:0 16px;border-radius:8px;border:1px solid var(--ui-bronze);background:#15110bd8;font:700 17px/44px var(--ui-titel);color:var(--ui-gold)}#szene .mrn .an{background:linear-gradient(var(--ui-knopf-oben),var(--ui-knopf-unten));color:var(--ui-knopf-schrift)}
.mesz .hfk{right:calc(var(--r) + 480px)}.mrk{position:absolute;left:var(--l);right:var(--r);top:124px;bottom:max(20px,env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,340px);gap:14px;overflow-y:auto;scrollbar-width:none;align-content:start}
#szene .mrk button{display:flex;flex-direction:column;overflow:hidden;text-align:left;min-height:220px}#szene .mrk button.an{border-color:var(--ui-gold-hell);box-shadow:0 0 0 2px #ffdf9a66,0 14px 40px #0009}#szene .mrk button:active{filter:brightness(1.2)}
.mrk i{flex:1;min-height:90px;display:block;overflow:hidden;background:#241c12}.mrk canvas{width:100%;height:100%;object-fit:cover;display:block}.mrk span{display:block;padding:10px 16px 14px}.mrk b{display:block;font:700 22px/1.1 var(--ui-titel);color:var(--ui-elfenbein)}.mrk em{display:flex;gap:8px;align-items:center;font:700 16.5px/1.2 var(--ui-titel);color:var(--ui-gold);margin:5px 0 4px}.mrk em .crest{display:inline-block;width:20px;height:25px}.mrk small{display:block;font:500 15.5px/1.25 var(--ui-text);color:var(--ui-hell)}.mrk small+small{color:var(--ui-beiwort)}
body.kp .mrk{top:66px;grid-template-columns:repeat(2,minmax(0,1fr))}body.kp .mesz .hfk{right:auto}
.meern{position:absolute;left:0;top:0;pointer-events:none;text-align:center;white-space:nowrap;font:italic 500 17px/1.1 var(--ui-titel,Alegreya,serif);letter-spacing:.16em;color:#cfe0dd;text-shadow:0 1px 3px #0b1a1f,0 0 9px #0b1a1fcc;will-change:transform}.meern small{display:flex;gap:6px;align-items:center;justify-content:center;font:700 14.5px/1.2 var(--ui-titel,Alegreya,serif);letter-spacing:.02em;font-style:normal;color:#ffe9b8;margin-top:2px}.meern .crest{display:inline-block;width:15px;height:19px}
body.szkarte .meern{visibility:hidden!important}`;document.head.appendChild(st);}

/* ---------- Karte: Schimmer in der Farbe des Herrn, Name des Meers (ein Zeichenaufruf je Schauplatz, nur wenn jemand herrscht) ---------- */
const MEERSCH=new Map(),MEERLAB=[];let MEERSIG='';
const MEERMAT=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{map:{value:null},bod:TU.bod,time:TU.time,uK:{value:1},fogNear:TU.fogNear,fogFar:TU.fogFar},
  vertexShader:'varying vec2 vU;varying vec3 vW;varying float vD;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform sampler2D map,bod;uniform float time,uK,fogNear,fogFar;varying vec2 vU;varying vec3 vW;varying float vD;
void main(){vec4 c=texture2D(map,vU);if(c.a<0.02)discard;vec2 p=vW.xz;float a=texture2D(bod,p*vec2(0.05,0.11)+vec2(time*0.004,time*0.003)).r,b=texture2D(bod,p.yx*vec2(0.09,0.04)-vec2(time*0.005,0.0)).g;
 float da=smoothstep(0.0,0.40,c.a),r=clamp((c.a-0.45)/0.55,0.0,1.0),gl=smoothstep(0.35,0.95,a*0.6+b*0.55);float al=da*(0.035+0.03*gl+(0.34+0.10*gl)*r*r*r);al*=uK*(1.0-0.8*smoothstep(fogNear,fogFar,vD));
 gl_FragColor=vec4(mix(c.rgb,vec3(1.0,0.95,0.80),0.10+0.16*gl*r),al);}`});
function meerSchimmer(W){let X=MEERSCH.get(W);if(X)return X;const M=meerKarte(W),N=M.N,D=new Uint8Array(N.gw*N.gh*4),T=new THREE.DataTexture(D,N.gw,N.gh,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.LinearFilter;T.generateMipmaps=false;
  // Uferzellen, die das Fahrtenraster auslässt, gehören zum Meer daneben (sonst bliebe ein dunkler Saum)
  const id=Uint8Array.from(M.id);for(let r=0;r<3;r++){const v=Uint8Array.from(id);for(let k=N.gw;k<v.length-N.gw;k++)if(!v[k])id[k]=v[k-1]||v[k+1]||v[k-N.gw]||v[k+N.gw];}
  // Nähe zum Rand (Küste oder Nachbarmeer): dort leuchtet die Farbe, zur Mitte hin wird sie zart
  const rd=new Uint8Array(id.length),rq=[];for(let k=N.gw+1;k<id.length-N.gw-1;k++)if(id[k]&&(id[k-1]!==id[k]||id[k+1]!==id[k]||id[k-N.gw]!==id[k]||id[k+N.gw]!==id[k])){rd[k]=1;rq.push(k);}
  for(let a=0;a<rq.length;a++){const k=rq[a];if(rd[k]>8)continue;for(const o of[k-1,k+1,k-N.gw,k+N.gw])if(id[o]&&!rd[o]){rd[o]=rd[k]+1;rq.push(o);}}
  const g=new THREE.PlaneGeometry(N.gw*NAV_C,N.gh*NAV_C).rotateX(-Math.PI/2),mt=MEERMAT();mt.uniforms.map.value=T;const m=new THREE.Mesh(g,mt);m.position.set(W.X0+N.gw*NAV_C/2,.012,W.Z0+N.gh*NAV_C/2);m.renderOrder=1;m.visible=false;
  {const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));}scene.add(m);X={m,T,D,id,rd,gw:N.gw,an:false};MEERSCH.set(W,X);return X;}
function meerSync(){try{KAHN.neu();}catch(e){}const an=meerAn();if(!an){for(const X of MEERSCH.values())X.an=X.m.visible=false;for(const l of MEERLAB)l.el.style.visibility='hidden';MEERSIG='';return;}
  const H={};MEERE.forEach((x,i)=>{const h=meerHerr(i+1);if(h)H[i+1]=h;});const kn=S.known?S.known.reduce((s,v)=>s+(v?1:0),0):0,sig=CAM.th+'|'+ep()+'|'+kn+'|'+JSON.stringify(H);if(sig===MEERSIG)return;MEERSIG=sig;
  while(MEERLAB.length)MEERLAB.pop().el.remove();
  MEERE.forEach((x,i)=>{const m=i+1;if(thOfLL(x.s[0][0],x.s[0][1])!==CAM.th)return;let da=false;for(let j=0;j<S.prov.length&&!da;j++)if(isAct(j)&&isKnown(j)&&coastal(j)&&meerVon(j)===m)da=true;if(!da){delete H[m];return;}
    const P=meerPunkte(m).filter(p=>thOfXZ(p.x,p.z)===CAM.th),h=H[m],el=document.createElement('div');el.className='meern';el.innerHTML=esc(x.n)+(h?`<small><u class="crest" style="${cst(h)}"></u>${h===S.player?'dein Meer':esc(FACTIONS[h].name)}</small>`:'');labelsEl.prepend(el);MEERLAB.push({el,P,p:P[0],h});});
  const L=Object.keys(H).filter(m=>thOfLL(MEERE[m-1].s[0][0],MEERE[m-1].s[0][1])===CAM.th);for(const X of MEERSCH.values())X.an=X.m.visible=false;
  if(L.length){const p=meerPunkte(+L[0])[0],W=worldAt(p.x,p.z);if(W){const X=meerSchimmer(W),C={};for(const m of L)C[m]=new THREE.Color(FACTIONS[H[m]].color).lerp(new THREE.Color('#ffe2a0'),.18);
      for(let k=0;k<X.id.length;k++){const c=C[X.id[k]],o=k*4;if(c){X.D[o]=c.r*255;X.D[o+1]=c.g*255;X.D[o+2]=c.b*255;X.D[o+3]=115+(X.rd[k]?140*(1-(X.rd[k]-1)/9):0);}else{const q=C[X.id[k-1]||X.id[k+1]||X.id[k-X.gw]||X.id[k+X.gw]];X.D[o]=q?q.r*255:0;X.D[o+1]=q?q.g*255:0;X.D[o+2]=q?q.b*255:0;X.D[o+3]=0;}}X.T.needsUpdate=true;X.an=true;X.m.visible=!CITYV&&!BATTLE;}}
  needRender=3;}
/* je Bild: Sichtbarkeit nach Höhe, Namen an ihren Platz */
function meerFrame(){const d=CAM.d,zu=!!CITYV||!!BATTLE||!S;for(const X of MEERSCH.values()){X.m.visible=X.an&&!zu;if(X.m.visible)X.m.material.uniforms.uK.value=clamp((d-2.5)/4,.25,1);}
  for(const l of MEERLAB){if(zu||d<5||d>30){l.el.style.visibility='hidden';continue;}// der Name steht an dem Punkt des Meers, der der Bildmitte am nächsten liegt
    let b=l.p,bd=Math.hypot(b.x-CAM.tx,(b.z-CAM.tz)*1.4)*.8;for(const p of l.P){const e=Math.hypot(p.x-CAM.tx,(p.z-CAM.tz)*1.4);if(e<bd){bd=e;b=p;}}l.p=b;placeEl(l.el,b.x,.05,b.z,10);if(V.y<-.52&&UI.mode!=='idle'||V.x<-.4&&V.y>.42&&UI.mode==='idle')l.el.style.visibility='hidden';/* nicht unter Leiste und Lagekarten */if(l.el.style.visibility!=='hidden'){const g=clamp(15+(16-d)*.35,12.5,19);l.el.style.fontSize=g.toFixed(1)+'px';l.el.style.opacity=l.h?.95:.78;}}}
