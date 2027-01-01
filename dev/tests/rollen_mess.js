// node -r ./cloud.js rollen_mess.js [port] – Rollenmatrix (Schere, Stein, Papier): Paarungen je Epoche, gespiegelt, fester Zufall, ohne Zeichnen.
// EP=0,1 Epochen · SATZ=matrix,spiegel,sturm,feld,volk (PAARE=rom-franken,…) · NUR=<Teil des Namens> · N=12 Läufe je Paarung (gerade: A steht je zur Hälfte auf jeder Seite) · AB=1 erster Lauf
// SEITEN=2 Browserseiten zugleich · HTML=<Datei> andere Fassung · TAUSCH=<json> [[alt,neu],…] · FLIP=1 Seite 0 steht im Norden (Gegenprobe Gelände) · BUDGET=s
// Je Gefecht eine Zeile „R {…}“, am Ende je Paarung „ERG …“. Auswertung mehrerer Protokolle: node rollen_mess.js --ausw <protokolle…>
const fs=require('fs');
function auswerten(R){
  const G=new Map();for(const r of R){const k=r.satz+'|'+r.ep+'|'+r.k;(G.get(k)||G.set(k,[]).get(k)).push(r);}
  const M=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,P=x=>Math.round(100*x),out={};
  for(const[k,L]of[...G].sort()){const[satz,ep,name]=k.split('|'),n=L.length,a=L.filter(r=>r.sieg==='A').length,b=L.filter(r=>r.sieg==='B').length,s0=L.filter(r=>r.s0===1).length,s1=L.filter(r=>r.s0===0).length;
    const br=L.filter(r=>r.bruch!=null),nh=L.filter(r=>r.nah!=null);
    out[k]={satz,ep:+ep,name,n,a:a/n,b:b/n,s0:s0/n,s1:s1/n,t:M(L.map(r=>r.t)),bruch:br.length?M(br.map(r=>r.bruch)):null,nah:nh.length?M(nh.map(r=>r.nah)):null,va:M(L.map(r=>r.va)),vb:M(L.map(r=>r.vb))};
    console.log(`ERG ${satz} e${ep} ${name} n=${n} A=${P(a/n)}% B=${P(b/n)}% offen=${n-a-b} Seite0=${s0} Seite1=${s1} Dauer=${Math.round(out[k].t)}s Bruch=${out[k].bruch==null?'-':Math.round(out[k].bruch)+'s'} TotA=${P(out[k].va)}% TotB=${P(out[k].vb)}% Nah=${out[k].nah==null?'-':out[k].nah.toFixed(1)+'s'}`);}
  return out;
}
module.exports={auswerten};
if(require.main!==module)return;
if(process.argv[2]==='--ausw'){const R=[];for(const f of process.argv.slice(3))for(const z of fs.readFileSync(f,'utf8').split('\n'))if(z.startsWith('R {'))R.push(JSON.parse(z.slice(2)));auswerten(R);process.exit(0);}

const {chromium}=require('playwright');
const PORT=process.argv[2]||process.env.PORT||8772,N=+(process.env.N||12),AB=+(process.env.AB||1),SEITEN=+(process.env.SEITEN||2),PRO_SEITE=+(process.env.PRO_SEITE||16),
  EPS=(process.env.EP||'0,1,2,3,4').split(',').map(Number),SAETZE=(process.env.SATZ||'matrix').split(','),NUR=(process.env.NUR||'').split(',').filter(Boolean),FLIP=+(process.env.FLIP||0),
  NAT=process.env.NAT||'',TAUSCH=(process.env.TAUSCH?JSON.parse(fs.readFileSync(process.env.TAUSCH)):[]).concat(NAT?[['F=GEL.feldwerk,','F=GEL.feldwerk||window._FW,']]:[]),HTML=process.env.HTML||__dirname+'/../proto/schlacht_spiel.html',T0=Date.now(),BUDGET=+(process.env.BUDGET||2200)*1000;

/* ---- Truppen je Epoche. mann = gleiche Kosten (85 wie ein gewöhnlicher Schwerttrupp); Geschütze in ihrer üblichen Stärke ---- */
const K=JSON.parse(fs.readFileSync(__dirname+'/../proto/einheiten_kampagne.json','utf8'));
const TRUPP={ /* Kürzel: je Epoche 0…4 eine Variante ('' = Grundtruppe, null = gibt es nicht) */
  schwert:{rolle:'sword',v:['','','','','']},
  speer:{rolle:'spear',v:['','','','pikenier','']},
  schuetz:{rolle:'missile',v:['','bogen','armbr','','']},
  leicht:{rolle:'cav',v:['leichtr','leichtr','leichtr','husar','husar']},
  schwer:{rolle:'cav',v:['kata','kata','ritter','kuerass','kuerass']},
  geschuetz:{rolle:'art',v:['torsion','torsion','bombarde','','']},
  elite:{rolle:'sword',v:['evocati','varanger','husk','landsk','grenad']},
  elefant:{rolle:'cav',v:['elef','elef','elef2',null,null]},
};
function einheit(name,ep,s,x,z,o){const T=TRUPP[name],v=T.v[ep];if(v===null)return null;const V=v?K.VARIANTS[v]:null,rolle=V?V.role:T.rolle,R=K.ROLES[rolle];
  const mann=rolle==='art'?R.men:Math.round(R.men*(V&&V.m.men||1)*85/(R.cost*(V&&V.m.cost||1)));
  return Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche:ep,x,z,mann},v?{variante:v}:{},o||{});}
/* Völker der Epoche 1 (SATZ=volk): je acht Truppen, jede kostet gleich viel. Erstes Heer = Rom West oder Ost, zweites = Gegner. [Rolle, Variante, x, z] */
const F_=(n,z,R,b=26)=>R.map((r,i)=>[...r,(i-(R.length-1)/2)*b,z]),HEER={
  rom:['latein',0,[...F_(0,60,[['sword'],['sword'],['sword']],30),...F_(0,74,[['spear'],['spear']],90),...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66]]],
  ostrom:['griechisch',0,[...F_(0,60,[['sword'],['spear'],['sword']],30),['spear',null,-45,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav',null,-72,66]]],
  westgoten:['germanisch',0,[...F_(0,60,[['sword'],['spear'],['sword']],30),['spear',null,0,74],['missile',null,0,44],['cav',null,72,66],['cav',null,-72,66],['cav',null,90,74]]],
  vandalen:['germanisch',0,[...F_(0,60,[['sword'],['sword'],['spear']],30),['missile',null,0,44],['missile',null,20,44],['cav',null,72,66],['cav',null,-72,66],['cav',null,90,74]]],
  franken:['germanisch',0,[...F_(0,60,[['sword'],['sword'],['sword'],['sword']],28),...F_(0,74,[['spear'],['spear']],70),['missile',null,0,44],['cav',null,72,66]]],
  alemannen:['germanisch',0,[...F_(0,60,[['sword'],['sword'],['sword'],['sword']],28),['spear',null,0,74],['missile',null,0,44],['cav',null,72,66],['cav',null,-72,66]]],
  hunnen:['steppe',0,[['cav','hunne',-20,50],['cav','hunne',20,50],['cav','hunne',60,56],['cav','hunne',-60,56],['cav','hunne',0,64],['cav',null,84,66],['cav',null,-84,66],['spear',null,0,78]]],
  sassaniden:['persisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav','kata',-72,66],['cav','harch',92,60]]],
  jin_s:['chinesisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav',null,-72,66]]],
  briten:['keltisch',0,[...F_(0,60,[['sword'],['sword'],['sword']],30),...F_(0,74,[['spear'],['spear']],90),['missile',null,-14,44],['missile',null,14,44],['cav',null,72,66]]],
  /* Mittelalter (EP=2). Byzanz 900 bis 1200: zwei Speerträger, Fußvolk, Bogen, Reiter und Kataphrakten */
  rom2:['latein',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav',null,-72,66]],'rom'],
  rom2alt:['latein',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav',null,-72,66]],'rom'],
  byzanz:['griechisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav','kata',-72,66]]],
  byzalt:['griechisch',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav','kata',-72,66]],'byzanz'],
  abbasiden:['arabisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword','ghazi',0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['cav',null,-72,66]]],
  seldschuken:['persisch',0,[...F_(0,60,[['spear'],['sword']],40),['missile',null,0,44],['cav','harch',-40,50],['cav','harch',40,50],['cav',null,72,66],['cav',null,-72,66],['cav',null,92,74]]],
  bulgaren:['thrakisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],['missile',null,0,44],['cav',null,72,66],['cav',null,-72,66],['cav','leichtr',92,60]]],
  normannen:['latein',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['missile',null,-14,44],['missile',null,14,44],['cav',null,72,66],['cav',null,-72,66],['cav','feudal',92,74]],'sizilien_kgr'],
  hrr:['germanisch',0,[...F_(0,60,[['spear'],['sword'],['sword']],30),['spear',null,0,74],['missile',null,0,44],['cav',null,72,66],['cav',null,-72,66],['cav','feudal',92,74]]],
  frankreich:['keltisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['missile',null,-14,44],['missile','armbr',14,44],['cav',null,72,66],['cav',null,-72,66],['cav','feudal',92,74]]],
  langobarden:['germanisch',0,[...F_(0,60,[['spear'],['sword'],['sword']],30),['spear',null,0,74],['missile',null,0,44],['missile',null,20,44],['cav',null,72,66],['cav','langobr',-72,66]]],
  ungarn:['steppe',0,[...F_(0,60,[['spear'],['spear']],40),['missile',null,0,44],['cav','harch',-40,50],['cav','harch',40,50],['cav','harch',0,56],['cav',null,72,66],['cav',null,-72,66]]],
  mongolen:['steppe',0,[['spear',null,0,60],['missile',null,0,44],['cav','mongbog',-40,50],['cav','mongbog',40,50],['cav','mongbog',0,56],['cav','mongpanz',72,66],['cav','mongpanz',-72,66],['cav',null,92,74]]],
  kumanen:['steppe',0,[...F_(0,60,[['spear'],['spear']],40),['missile',null,0,44],['cav','kumane',-40,50],['cav','kumane',40,50],['cav','harch',0,56],['cav',null,72,66],['cav',null,-72,66]]],
  /* Frühe Neuzeit (EP=3): Grundheer aus zwei Spießhaufen, zwei Degen, zwei Musketen, Reitern und Geschütz; Nachbarn mit ihren Sondertruppen */
  rom3:['latein',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rom'],
  rom3alt:['latein',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rom'],
  rhom3:['griechisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rhomaeer'],
  rhom3alt:['griechisch',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rhomaeer'],
  italien3:['latein',0,[...F_(0,60,[['spear'],['sword','condott'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'italien_staaten'],
  osmanen:['steppe',0,[...F_(0,60,[['spear'],['sword']],40),...F_(0,44,[['missile','janits'],['missile','janits']],28),['cav','sipahi',72,66],['cav','sipahi',-72,66],['cav',null,92,74],['art','topcu',-55,84]]],
  frankreich3:['keltisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),...F_(0,44,[['missile'],['missile']],28),['cav','kuerass',72,66],['cav',null,-72,66],['art',null,-55,84]],'frankreich_nz'],
  kastilien:['iberisch',0,[...F_(0,60,[['spear','tercio'],['sword'],['spear','tercio']],30),...F_(0,44,[['missile'],['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]]],
  habsburg:['germanisch',0,[...F_(0,60,[['spear'],['sword','landsk'],['spear']],30),['sword','landsk',0,74],...F_(0,44,[['missile'],['missile']],28),['cav','kuerass',72,66],['art',null,-55,84]]],
  venedig:['latein',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),...F_(0,44,[['missile'],['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]]],
  /* Napoleonische Zeit (EP=4) */
  rom4:['latein',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rom'],
  rom4alt:['latein',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'rom'],
  rhom4:['griechisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'griechenland'],
  rhom4alt:['griechisch',1,[...F_(0,60,[['spear'],['sword'],['spear']],30),['sword',null,0,74],...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'griechenland'],
  italien4:['latein',0,[...F_(0,60,[['spear'],['sword','grenad'],['spear']],30),...F_(0,44,[['missile','voltig'],['missile'],['missile']],28),['cav',null,72,66],['art',null,-55,84]],'italien'],
  franz4:['keltisch',0,[...F_(0,60,[['spear'],['sword','grenad'],['spear']],30),['spear','garde',0,80],['missile',null,-14,44],['missile','voltig',14,44],['cav','kuerass',72,66],['art',null,-55,84]],'frankreich_kaiser'],
  oester4:['germanisch',0,[...F_(0,60,[['spear'],['sword','grenad'],['spear']],30),['missile',null,0,44],['missile','grenzer',26,44],['cav','kuerass',72,66],['cav','ulan',-72,66],['art',null,-55,84]],'oesterreich'],
  preus4:['germanisch',0,[...F_(0,60,[['spear'],['sword'],['spear']],30),['missile',null,-14,44],['missile','jaeger',14,44],['cav','kuerass',72,66],['cav','husar',-72,66],['art',null,-55,84]],'preussen'],
  russ4:['slawisch',0,[...F_(0,60,[['spear'],['sword','grenad'],['spear']],30),['spear',null,0,74],['missile',null,0,44],['cav','kosak',72,66],['cav',null,-72,66],['art',null,-55,84]],'russland'],
  brit4:['britisch',0,[...F_(0,60,[['spear'],['sword','hochland'],['spear']],30),...F_(0,44,[['missile'],['missile'],['missile','jaeger']],28),['cav',null,72,66],['art',null,-55,84]],'grossbritannien'],
  osman4:['steppe',0,[...F_(0,60,[['spear'],['sword']],40),...F_(0,44,[['missile','janits'],['missile','janits']],28),['cav','sipahi',72,66],['cav','sipahi',-72,66],['cav',null,92,74],['art',null,-55,84]],'osmanen'],
  romalt:['latein',1,[...F_(0,60,[['sword'],['sword'],['sword']],30),...F_(0,74,[['spear'],['spear']],90),...F_(0,44,[['missile'],['missile']],28),['cav',null,72,66]]]};
function volkHeer(n,s,ep){const[ku,alt,L,wer]=HEER[n],v=s?1:-1,volk=wer||(n==='romalt'?'rom':n);return L.map(q=>{const va=q.length>3?q[1]:null,V=va?K.VARIANTS[va]:null,x=q[q.length-2],z=q[q.length-1],R=K.ROLES[q[0]];
  return{s,volk,stamm:volk,kultur:ku,rolle:q[0],variante:va||undefined,epoche:ep,ausruestungEpoche:alt?ep-1:ep,x:x*v,z:z*v,mann:Math.round(R.men*(V&&V.m.men||1)*85/(R.cost*(V&&V.m.cost||1)))};});}
const NAMEN=Object.keys(TRUPP);
const L=[];
function lauf(satz,ep,k,fall){for(let saat=AB;saat<AB+N;saat++)L.push(Object.assign({satz,ep,k,saat},fall));}
for(const ep of EPS){
  if(SAETZE.includes('matrix'))for(let i=0;i<NAMEN.length;i++)for(let j=i+1;j<NAMEN.length;j++){const a=NAMEN[i],b=NAMEN[j];if(TRUPP[a].v[ep]===null||TRUPP[b].v[ep]===null)continue;if(a==='elefant'&&b==='geschuetz')continue;lauf('matrix',ep,a+'-'+b,{a,b});}
  if(SAETZE.includes('spiegel'))for(const a of['schwert','speer','schuetz','schwer'])lauf('spiegel',ep,a+'-'+a,{a,b:a});
  /* alt: neue gegen alte Ausrüstung, Trupp gegen Trupp (Grundtruppen Roms), danach je eine Rolle im ganzen Heer getauscht */
  if(SAETZE.includes('alt'))for(const[a,b]of[['sword','sword'],['spear','spear'],['missile','missile'],['cav','cav'],['spear','sword'],['sword','spear'],['missile','sword'],['missile','spear'],['sword','missile'],['spear','missile']])lauf('alt',ep,a+'-'+b,{a,b,alt:1});
  if(SAETZE.includes('misch'))for(const r of['sword','spear','missile','cav','art'])lauf('misch',ep,r,{heer:1,misch:r});
  if(SAETZE.includes('volk'))for(const k of(process.env.PAARE||'rom-westgoten,rom-vandalen,rom-franken,rom-alemannen,rom-hunnen,ostrom-westgoten,ostrom-hunnen,ostrom-sassaniden,rom-briten,ostrom-jin_s,rom-romalt').split(','))lauf('volk',ep,k,{heer:1,volk:k.split('-')});
  if(SAETZE.includes('feld'))lauf('feld',ep,'heer',{heer:1});
  /* Sturm: A greift an, B steht (haltung halten). front/flanke/ruecken = Richtung, aus der B getroffen wird; karree: B steht im Karree (Epoche 4) */
  if(SAETZE.includes('sturm'))for(const a of['schwer','leicht'])for(const b of['schwert','speer','schuetz','geschuetz','elite'])for(const w of['front','flanke','ruecken'])if(w==='front'||b==='speer'||b==='schwert'||b==='schuetz'&&ep===4){lauf('sturm',ep,`${a}-${b}-${w}`,{a,b,w,sturm:1});if(w==='front'&&ep===4&&b==='speer')lauf('sturm',ep,`${a}-${b}-karree`,{a,b,w,sturm:1,karree:1});}
}
const Q=L.filter(f=>!NUR.length||NUR.some(n=>(f.satz+' e'+f.ep+' '+f.k).includes(n)));
/* Spiegelheer: Punktspiegelung (x,z) -> (-x,-z), damit beide Seiten von ihren Leuten aus dasselbe Bild sehen */
function heer(ep){const e=[];for(const s of[0,1]){const v=(s?1:-1)*(FLIP?-1:1),E=(n,x,z,o)=>{const u=einheit(n,ep,s,x*v,z*v,o);if(u)e.push(u);};
  for(const x of[-30,0,30])E('schwert',x,60);for(const x of[-45,45])E('speer',x,74);for(const x of[-14,14])E('schuetz',x,44);E('schwer',72,66);E('leicht',-72,66);if(ep>=3)E('geschuetz',-55,84);}return e;}
const ERG=[];
const frist=(p,ms,was)=>{let t;return Promise.race([p,new Promise((_,n)=>{t=setTimeout(()=>n(new Error('Zeit überschritten: '+was)),ms);})]).finally(()=>clearTimeout(t));};
async function seite(b){const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(240000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.route(/schlacht_spiel\.html/,r=>{let s=fs.readFileSync(HTML,'utf8');for(const[x,y]of TAUSCH){if(s.split(x).length!==2)console.log('FEHLER Tausch '+x.slice(0,80));s=s.split(x).join(y);}r.fulfill({body:s,contentType:'text/html; charset=utf-8'});});
  await frist((async()=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});
    await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window._saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});})(),250000,'Laden');
  return p;}
function bauen(f){
  const tausch=f.saat&1?0:1;   // gerade Saat: A steht auf Seite 1
  if(f.alt){const E=(r,s,alt)=>{const R=K.ROLES[r];return{s,volk:'rom',stamm:'rom',kultur:'latein',rolle:r,epoche:f.ep,ausruestungEpoche:alt?f.ep-1:f.ep,x:0,z:32*(s?1:-1),mann:Math.round(R.men*85/R.cost)};},A=E(f.a,tausch,0),B=E(f.b,1-tausch,1);return{sa:tausch,e:tausch?[B,A]:[A,B]};}
  if(f.misch){const H='rom'+f.ep,a=volkHeer(H,tausch,f.ep),b=volkHeer(H,1-tausch,f.ep).map(u=>u.rolle===f.misch?Object.assign(u,{ausruestungEpoche:f.ep-1}):u);return{e:tausch?[...b,...a]:[...a,...b],sa:tausch};}
  if(f.volk){const a=volkHeer(f.volk[0],tausch,f.ep),b=volkHeer(f.volk[1],1-tausch,f.ep);return{e:tausch?[...b,...a]:[...a,...b],sa:tausch};}
  // NAT=england|frankreich: Heer A gehört diesem Volk (Kniffe, 004d); KNIFF=0 schaltet sie zum Vergleich ab
  if(f.heer)return{e:heer(f.ep).map(u=>NAT&&u.s===tausch?Object.assign(u,{volk:NAT,stamm:NAT}):u),sa:tausch};
  const sa=tausch,sb=1-tausch,v=FLIP?-1:1,z=s=>(s?1:-1)*v;
  if(f.sturm)return{sa,e:[einheit(f.a,f.ep,sa,0,55*z(sa)),einheit(f.b,f.ep,sb,0,-8*z(sa))]};   // Blickrichtung hängt an der Seite: A steht auf seiner Seite, B davor
  const A=einheit(f.a,f.ep,sa,0,32*z(sa)),B=einheit(f.b,f.ep,sb,0,32*z(sb));return{sa,e:sa?[B,A]:[A,B]};
}
async function gefecht(p,f){
  const{e,sa}=bauen(f);if(NAT)await p.evaluate(([sa,aus])=>{window._FW={seite:sa};window._kniffAus=aus;},[sa,process.env.KNIFF==='0']);
  await frist(p.evaluate(async([f,e,sa])=>{let h=7;for(const c of f.satz+f.ep+f.k)h=h*31+c.charCodeAt(0)|0;const s=h+Math.ceil(f.saat/2)*1009;_saat(s);const S=SCHLACHT;if(S.phase==='schlacht')S.neu();
    if(!await S.gefecht({id:'r'+s+f.saat,n:'Messung',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e}))throw new Error('Gefecht nicht geladen');
    const U=S.units,ia=f.heer?null:U.findIndex(u=>u.side===sa),ib=f.heer?null:U.findIndex(u=>u.side!==sa);
    if(f.sturm){S.kiSeiten(false,false);U.forEach(u=>S.haltung(u.i,'halten'));}else{S.kiSeiten(true,true);U.forEach(u=>S.haltung(u.i,'angreifen'));}
    _saat(s*3+f.saat*7919);S.start();
    if(f.sturm){const z=U[ib];if(f.w==='flanke')z.f+=Math.PI/2;else if(f.w==='ruecken')z.f+=Math.PI;z.festF=z.f;if(f.karree){z.faZ='karree';z.faT=.1;}}
    window._m={ia,ib,sa,bef:f.karree?8:.1,bruch:null,k1:null,nah:null};},[f,e,sa]),120000,'Aufbau');
  const max=f.heer?900:f.sturm?150:450;
  let fertig=false,runden=0;
  while(!fertig){if(++runden>150)throw new Error('zu viele Runden');fertig=await frist(p.evaluate(([f,max])=>{const S=SCHLACHT,M=_m,U=S.units,t0=performance.now();
      const weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
      const tot=sd=>{let g=0,n=0;for(const u of U)if((u.side===M.sa)===(sd===0)){g+=u.gef;n+=u.np;}return g/n;};
      while(S.phase==='schlacht'&&S.schlachtZeit<max&&performance.now()-t0<8000){
        if(f.sturm&&S.schlachtZeit>=M.bef){M.bef=S.schlachtZeit+4;const a=U[M.ia];if(!weg(a)&&!a.engaged)S.angriff(M.ia,M.ib);}
        S.rechne(.5,1/20);
        if(M.k0==null&&U.some(u=>u.engaged||u.gef>0))M.k0=S.schlachtZeit;
        if(M.k1==null&&U.some(u=>u.engaged))M.k1=S.schlachtZeit;
        if(M.bruch==null&&U.some(weg)){M.nah=M.k1==null?null:S.schlachtZeit-M.k1;M.bruch=S.schlachtZeit-(M.k0||0);M.erst=U.find(weg).side===M.sa?'A':'B';}
        if(f.sturm&&(weg(U[0])||weg(U[1]))){return true;}}
      return S.phase!=='schlacht'||S.schlachtZeit>=max;},[f,max]),120000,'Lauf');}
  return await frist(p.evaluate(f=>{const S=SCHLACHT,M=_m,U=S.units;
    const weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
    let w=null;if(f.sturm){const a=weg(U[M.ia]),b=weg(U[M.ib]);w=b&&!a?M.sa:a&&!b?1-M.sa:null;}else if(S.phase!=='schlacht')w=S.ergebnis==='sieg'?0:1;
    const q=sd=>{let g=0,n=0;for(const u of U)if((u.side===M.sa)===(sd===0)){g+=u.gef;n+=u.np;}return +(g/n).toFixed(3);};
    return{sieg:w==null?null:w===M.sa?'A':'B',s0:w==null?null:w===0?1:0,t:Math.round(S.schlachtZeit-(M.k0||0)),bruch:M.bruch==null?null:Math.round(M.bruch),nah:M.nah==null?null:+M.nah.toFixed(1),erst:M.erst,va:q(0),vb:q(1)};},f),30000,'Ergebnis');
}
async function arbeiter(b){let p=null,zahl=0;const zu=async()=>{if(p)await frist(p.close(),10000,'Schliessen').catch(()=>0);p=null;zahl=0;};
  while(Q.length&&Date.now()-T0<BUDGET){const f=Q.shift();
    try{if(zahl>=PRO_SEITE)await zu();if(!p)p=await seite(b);zahl++;const r=await gefecht(p,f);Object.assign(r,{satz:f.satz,ep:f.ep,k:f.k,saat:f.saat});ERG.push(r);console.log('R '+JSON.stringify(r));}
    catch(e){console.log('FEHLER',f.k,f.saat,String(e.message).slice(0,200));await zu();if(!f.zweit){f.zweit=1;Q.push(f);}}}}
setTimeout(()=>{console.log('ABBRUCH Gesamtzeit');auswerten(ERG);process.exit(1);},BUDGET+240000);
(async()=>{const b=await chromium.launch();await Promise.all(Array.from({length:SEITEN},()=>arbeiter(b)));auswerten(ERG);console.log('FERTIG',ERG.length,'offen',Q.length,'nach',Math.round((Date.now()-T0)/1000),'s');await frist(b.close(),20000,'Ende').catch(()=>0);process.exit(0);})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
