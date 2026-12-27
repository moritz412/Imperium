// Messung der Wesenszüge: node -r ./cloud.js wesen_mess.js [saaten=1,2] [runden=50] [systeme=aus,an] [sekunden je Lauf=110]
// Gleiche Saat ohne und mit Schalter (WESEN_MESS). Rom steht für den Spieler (isHumanP, Schonfrist, Groll, Erzfeind und Drohungen wie im Spiel), seine Heere und Bauten führt die KI, Friedensangebote nimmt es an, sonst treibt es keine Diplomatie.
// Rendern aus. Ergebnis je Lauf als Zeile „MESS {json}“ und angehängt an /tmp/ag_gegner_mess.jsonl; Auswertung: node wesen_mess.js auswerten
const fs=require('fs'),path=require('path'),OUT='/tmp/ag_gegner_mess.jsonl';
if(process.argv[2]==='auswerten'){const L=fs.readFileSync(process.argv[3]||OUT,'utf8').trim().split('\n').map(x=>JSON.parse(x)),z=x=>Math.round(x*100)/100,m=(A,f)=>A.length?z(A.reduce((s,x)=>s+f(x),0)/A.length):0;
  for(const sys of['aus','an']){const A=L.filter(x=>x.sys===sys);if(!A.length)continue;console.log(`== ${sys}: ${A.length} Läufe, Saaten ${A.map(x=>x.saat)}, Runden ${A.map(x=>x.runden)}`);
    console.log(JSON.stringify({kriegeJe10R:m(A,x=>x.kriege/x.runden*10),mitVerbuendetenJe10R:m(A,x=>x.kriegeAlle/x.runden*10),friedenJe10R:m(A,x=>x.frieden/x.runden*10),bundJe10R:m(A,x=>x.bund/x.runden*10),handelJe10R:m(A,x=>x.handel/x.runden*10),reicheAmEnde:m(A,x=>x.ende.n),groesstes:m(A,x=>x.ende.max),kriegeLaufend:m(A,x=>x.ende.kr),romProvinzen:m(A,x=>x.ende.rom),kriegeGegenRom:m(A,x=>x.romK),angriffeAufRom:m(A,x=>x.romA),verloreneOrte:m(A,x=>x.romV),angriffeAngekuendigt:m(A,x=>x.romW),anAngriffstagenAngezeigt:m(A,x=>x.romZ)}));
    console.log(' je Saat Kriege',A.map(x=>x.kriege).join('/'),' Reiche',A.map(x=>x.ende.n).join('/'),' größtes',A.map(x=>x.ende.max).join('/'),' Kriege gegen Rom',A.map(x=>x.romK).join('/'),' Angriffe auf Rom',A.map(x=>x.romA).join('/'));
    const S={};for(const x of A)for(const k in x.st){const q=S[k]||(S[k]=[0,0]);q[0]+=x.st[k][0];q[1]+=x.st[k][1];}console.log(' Stimmung → Drohung oder Krieg gegen Rom in derselben Runde:',Object.entries(S).map(([k,q])=>`${k} ${q[1]}/${q[0]}`).join('  '));const F=[...new Set(A.flatMap(x=>x.fehler))];if(F.length)console.log(' FEHLER',F.slice(0,6));}
  const T={};for(const x of L)for(const k in x.zug){const q=(T[k]=T[k]||{aus:{},an:{}})[x.sys];for(const w in x.zug[k])q[w]=(q[w]||0)+x.zug[k][w];}
  const r=(q,w)=>q.r?(q[w]||0)/q.r*100:0,f=x=>x.toFixed(1).padStart(5);console.log('Je Wesenszug, je 100 Reichsrunden, aus → an (R = Reichsrunden)');
  for(const k in T){const a=T[k].aus,b=T[k].an;console.log(k.padEnd(6),'Kriege',f(r(a,'krieg')),'→',f(r(b,'krieg')),' Bünde',f(r(a,'bund')),'→',f(r(b,'bund')),' Handel',f(r(a,'handel')),'→',f(r(b,'handel')),' Frieden je Kriegsrunde',f(a.kr?(a.frieden||0)/a.kr*100:0),'→',f(b.kr?(b.frieden||0)/b.kr*100:0),' Bünde stehend',f(r(a,'steh')),'→',f(r(b,'steh')),' R',a.r||0,b.r||0);}
  process.exit(0);}
const {chromium}=require('playwright');const SAATEN=String(process.argv[2]||'1,2').split(',').map(Number),N=+process.argv[3]||50,SYS=(process.argv[4]||'aus,an').split(','),SEK=+process.argv[5]||110,PORT=process.env.PORT||'8772',F=process.env.DATEI||path.join(__dirname,'../imperium.html');
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:900,height:620}})).newPage();const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='warning'&&/Wesen|Stimmung|Gnade|Vorwarnung/.test(m.text()))err.push(m.text().slice(0,200));});p.setDefaultTimeout(300000);
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 for(const SAAT of SAATEN)for(const sys of SYS){const t0=Date.now();
  await p.evaluate(([saat,an])=>{let s=saat*2654435761>>>0;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   window.showEvent=()=>{};window.picMsg=()=>{};window.toast=()=>{};WESEN_MESS=an;newGame('rom');loadGame(S);closeModal();S.diff=1;S.wesS=saat*7919;window.requestAnimationFrame=()=>0;window.refresh=()=>{};window.save=()=>true;window.cloudSave=()=>{};
   window.M={kriege:0,kriegeAlle:0,frieden:0,bund:0,handel:0,romK:0,romA:0,romV:0,romW:0,romZ:0,st:{},zug:{},droh:new Set()};
   const Z=(f,w,n=1)=>{if(f==='rom'||f==='horde'||!S.fac[f])return;for(const k of wesZug(f)){const q=M.zug[k]||(M.zug[k]={});q[w]=(q[w]||0)+n;}};window.Zz=Z;
   if(!window.__huelle){window.__huelle=1;
    const dw=declareWar;declareWar=function(a,b,c){const w=atWar(a,b),r=dw.apply(this,arguments);if(!w&&atWar(a,b)&&a!=='horde'&&b!=='horde'){M.kriegeAlle++;if(!c){M.kriege++;Zz(a,'krieg');if(b==='rom')M.droh.add(a);}if(b==='rom')M.romK++;}return r;};
    const wt=warThreat;warThreat=function(f,e){if(e==='rom')M.droh.add(f);return wt.apply(this,arguments);};
    const mp=makePeace;makePeace=function(a,b){const w=atWar(a,b),r=mp.apply(this,arguments);if(w&&!atWar(a,b)){M.frieden++;Zz(a,'frieden');Zz(b,'frieden');}return r;};
    const ma=makeAlliance;makeAlliance=function(a,b){const r=ma.apply(this,arguments);M.bund++;Zz(a,'bund');Zz(b,'bund');return r;};
    const tr=setTrade;setTrade=function(a,b,on){const w=dip(a,b).trade,r=tr.apply(this,arguments);if(on&&!w&&dip(a,b).trade){M.handel++;Zz(a,'handel');Zz(b,'handel');}return r;};
    const ra=resolveAttack;resolveAttack=function(a,ti){const o=S.prov[ti].owner,f=a.f,r=ra.apply(this,arguments);if(o==='rom'&&f!=='horde'){M.romA++;if(S.wesV&&S.wesV[ti]!=null)M.romW++;if(M.ziel&&M.ziel[f]===ti)M.romZ++;if(r&&r.captured)M.romV++;}return r;};}},[SAAT,sys==='an']);
  let r=0,fehler=[];
  for(r=1;r<=N;r++){const e=await p.evaluate(()=>{const err=[];PENDING.length=0;M.ziel={};M.droh.clear();const st={};
    for(const f of PLAYABLE){if(f==='rom'||f==='horde'||!S.fac[f]||!alive(f)||!provsOf(f).length)continue;Zz(f,'r');Zz(f,'kr',rivals(f).filter(x=>atWar(f,x)).length);Zz(f,'steh',bundZahl(f));if(sharesBorder(f,'rom')&&S.turn>=8)try{st[f]=wesStimmung(f).k;}catch(e){err.push('Stimmung '+e.message);}if(atWar(f,'rom')){const z=wesZiel(f,'rom');if(z)M.ziel[f]=z.ti;}}
    try{const nv=S.nem&&S.nem.vor!=null?S.nem.vor:null;for(const f of PLAYABLE)if(S.fac[f]&&alive(f)){if(f!=='rom')aiDiplomacy(f);aiFaction(f);}nemesisRound();}catch(e){err.push('KI '+e.message+' '+(e.stack||'').split('\n')[1]);}
    for(const f in st){const q=M.st[st[f]]||(M.st[st[f]]=[0,0]);q[0]++;if(M.droh.has(f))q[1]++;}
    for(const n of PENDING.splice(0)){const a=getArmy(n.aid);if(a&&!n.lager&&S.prov[n.ti].owner==='rom'&&ADJ[a.p].has(n.ti))try{battleLog(resolveAttack(a,n.ti));}catch(e){err.push('Angriff '+e.message);}}
    for(const q of S.props.splice(0))if(q.type==='peace'&&alive(q.from)&&atWar(q.from,'rom'))makePeace(q.from,'rom');if(S.nem)S.nem.news=[];
    try{newRound();advanceGoals();}catch(e){err.push('newRound '+e.message+' '+(e.stack||'').split('\n')[1]);}S.over=false;busy=false;return{err,rom:alive('rom')&&provsOf('rom').length>0};});
   fehler=fehler.concat(e.err);if(!e.rom||(Date.now()-t0)/1000>SEK)break;}
  const o=await p.evaluate(()=>{const L=PLAYABLE.filter(f=>S.fac[f]&&alive(f)&&f!=='horde').map(f=>[provsOf(f).length,f]).sort((a,b)=>b[0]-a[0]);let kr=0;for(const k in S.dip){const[a,b]=k.split('|');if(S.dip[k].st==='war'&&alive(a)&&alive(b)&&a!=='horde'&&b!=='horde')kr++;}
   const{droh,ziel,...R}=M;const wg={};for(const f in S.wg||{})for(const e of S.wg[f])wg[e.k]=(wg[e.k]||0)+1;return Object.assign(R,{ende:{n:L.length,max:L[0][0],wer:L.slice(0,3).map(x=>x[1]+' '+x[0]),kr,rom:provsOf('rom').length},wg,groesse:JSON.stringify(S).length,groesseWes:JSON.stringify([S.wes,S.wg]).length});});
  Object.assign(o,{saat:SAAT,sys,runden:Math.min(r,N),sek:Math.round((Date.now()-t0)/1000),fehler:[...new Set(fehler.concat(err))].slice(0,6)});const{zug,...kurz}=o;console.log('MESS '+JSON.stringify(kurz));fs.appendFileSync(OUT,JSON.stringify(o)+'\n');}
 await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,500));process.exit(1);});
