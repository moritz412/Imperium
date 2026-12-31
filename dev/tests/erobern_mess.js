// node -r ./cloud.js erobern_mess.js <startepoche 0-4> <saaten, z. B. 1-4 oder 2,5,7> [epoche|lang] [maxRunden]
// Messbasis Erobern (Etappe 0, dev/docs/konzept_eroberung_epochen.md): ganze Partien ohne Bild, alle Reiche vom Computer, fester Zufall je Saat.
// Keine Regeln geändert: Die Funktionen des Spiels werden nur beobachtet (umhüllt und unverändert aufgerufen).
// Spielersitz: S.player = 'niemand' (ein Reich ohne Land). So wird kein Reich als Spieler behandelt; die Gegenkräfte, die nur
// gegen den Spieler wirken (Groll, Aufsteiger, Erzfeind, Verlustgrenze, Paket 2), laufen dadurch nicht.
// Ausgabe: je 5 Runden eine Zeile JSON, je Partie eine Zeile „ende“; gepackt nach AUS (Standard /tmp/bild_em_<e>_<saaten>.jpg = gzip, damit pruef.yml sie einsammelt).
// VAR=<Variante>: Regelvarianten aus erobern_hebel.js (nur im Test).
// ERO=0: alte Regel (Ort für Ort). KI='{"ziel":0}': Schalter aus KI_ERO (050b) übersteuern. DIAG=1: Zähler, warum große Reiche nicht wachsen (erobern_diag.js).
// Umgebung: HTML=<Datei>, PORT, AUS=<Datei>, BUDGET=<Sekunden, danach keine neue Partie>.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const E=+process.argv[2]||0,SA=String(process.argv[3]||'1'),MODUS=process.argv[4]||'epoche',MAXR=+process.argv[5]||(MODUS==='lang'?150:45);
const SAATEN=SA.includes('-')?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(SA.split('-').map(Number)):SA.split(',').map(Number);
const VAR=process.env.VAR||'';
const PORT=process.env.PORT||8772,F=process.env.HTML||path.join(__dirname,'../imperium.html'),AUS=process.env.AUS||`/tmp/bild_em_${MODUS}_e${E}_${SA.replace(/,/g,'_')}${VAR?'_'+VAR:''}${process.env.NAME2||''}.jpg`;
const BUDGET=(+process.env.BUDGET||2100)*1000,T0=Date.now(),ZEILEN=[];
const sichern=()=>fs.writeFileSync(AUS,zlib.gzipSync(ZEILEN.join('\n')+'\n'));

// ---------- läuft in der Seite ----------
async function aufbau([E,saat,ERO]){
  window.showEvent=()=>{};window.picMsg=()=>{};window.toast=()=>{};window.showModal=()=>{};window.save=()=>true;window.cloudSave=()=>{};window.loadKit=()=>{};window.mapGate=()=>{};
  window.requestAnimationFrame=()=>0;
  FACTIONS.niemand=Object.assign({},FACTIONS.rom,{name:'Niemand'});
  __saat(saat*7919+E*104729+1);
  if(E===0){newGame('niemand');}
  else{await loadWorlds();const txt=await wjGet(E);const s=parseSave(txt);if(!s)throw new Error('Welt passt nicht');
    // wie prepWorld, aber ohne die Vorteile des Spielersitzes (Gold-Aufstockung, cleanStart)
    S=s;S.player='niemand';S.capQ=[];S.props=[];S.bookShow=null;S.epochNews=null;for(const x in S.fac)if(S.fac[x])S.fac[x].epPend=null;S.won=false;S.over=false;S.scen=null;S.story={};S.miss=[];S.nem=null;S.finH=[];S.log=[];S.leg=null;S.rv=null;S.mp=null;S.diff=1;S.epGo=false;S.epReady=false;S.wonE={};S.worldStart=E;
    S.fac.niemand={gold:0,alive:false,born:false,count:0,people:'rom',gains:[],tech:{},res:null,saved:{},met:{},taxRate:'normal'};
    contsStart();try{houseFix();}catch(e){}S.known=PROV_DEF.map(()=>false);weltGlaube(E);try{legacyInit();}catch(e){console.warn('Vermächtnis',e);}try{grantCulTechs();}catch(e){console.warn('Kulturwissen',e);}}
  if(!S.fac.niemand)S.fac.niemand={gold:0,alive:false,born:false,count:0,people:'rom',gains:[],tech:{},met:{}};
  S.diff=1;if(typeof eroNeu==='function'){if(ERO)S.ero=eroNeu();else delete S.ero;}
  const M=window.M={r:0,ev:[],own:S.prov.map(P=>P.owner),att:{},belag:{},hat:{},err:[],haupt:null,hauptEp:-1,ende:null,frieden:0};
  const realm=o=>o&&o!=='frei'&&o!=='horde';
  const aktiv=i=>isAct(i);
  M.hauptorte=()=>{const H={};for(const R of REGION_LIST){const L=R.provs.filter(aktiv);if(!L.length)continue;const w=i=>lvlOf(i)*1e6+PROV_DEF[i].tax*1e3+(PROV_DEF[i].gar||0);const h=L.slice().sort((a,b)=>w(b)-w(a)||a-b)[0];H[PROV_DEF[h].reg]=h;}M.haupt=H;M.hauptEp=ep();};
  const regProvs={};for(const R of REGION_LIST)for(const i of R.provs)(regProvs[PROV_DEF[i].reg]=regProvs[PROV_DEF[i].reg]||[]).push(i);
  M.note=(pi,von,an,art,capVor)=>{
    const e={r:M.r,p:pi,v:von,a:an,k:art};
    if(realm(von)&&realm(an)&&M.haupt[PROV_DEF[pi].reg]===pi){const g=PROV_DEF[pi].reg,rest=regProvs[g].filter(i=>i!==pi&&aktiv(i)&&S.prov[i].owner===von);
      const c={n:rest.length,offen:0,mauer:0,burg:0,heer:0,kern:capVor!=null&&PROV_DEF[capVor].reg===g?1:0,
        vor:new Set(M.ev.filter(x=>x.v===von&&x.p!==pi&&M.r-x.r<=10&&PROV_DEF[x.p].reg===g&&x.a!==von).map(x=>x.p)).size};
      for(const i of rest){const P=S.prov[i];if(armiesAt(i).some(a=>a.f===von))c.heer++;else if(pKind(i)==='burg')c.burg++;else if((P.b.walls||0)>0||lvlOf(i)>2)c.mauer++;else c.offen++;}
      e.h=c;}
    M.ev.push(e);M.own[pi]=an;};
  // Beobachter: Eroberung im Feld oder Sturm, Übergabe nach Belagerung, Abtretung
  {const _c=concludeAttack;concludeAttack=function(ctx,win){const ti=ctx.ti,a=ctx.a,von=S.prov[ti].owner,s=S.sieges&&S.sieges[ti],bel=!!(s&&s.f===a.f&&s.t>=1),cap=realm(von)?capitalOf(von):null;M.att[a.f]=(M.att[a.f]||0)+1;
      const r=_c.apply(this,arguments);if(S.prov[ti].owner===a.f&&von!==a.f)M.note(ti,von,a.f,bel?'B':'F',cap);return r;};}
  {const _s=captureBySiege;captureBySiege=function(a,ti){const von=S.prov[ti].owner,cap=realm(von)?capitalOf(von):null,f=a.f;const r=_s.apply(this,arguments);if(S.prov[ti].owner===f&&von!==f)M.note(ti,von,f,'B',cap);return r;};}
  {const _b=startSiege;startSiege=function(a,ti){M.belag[a.f]=(M.belag[a.f]||0)+1;return _b.apply(this,arguments);};}
  {const _k=kiFrieden;kiFrieden=function(f,e){M.frieden=1;try{return _k.apply(this,arguments);}finally{M.frieden=0;}};}
  {const _t=transferProv;transferProv=function(von,an,pi){const cap=realm(von)?capitalOf(von):null;const r=_t.apply(this,arguments);M.note(pi,von,an,M.frieden?'V':'U',cap);return r;};}
  M.stand=()=>{const akt=activeCount(),n={},reg={};let frei=0;S.prov.forEach((P,i)=>{if(!aktiv(i))return;if(P.owner==='frei'){frei++;return;}n[P.owner]=(n[P.owner]||0)+1;});
    for(const g in regProvs){const L=regProvs[g].filter(aktiv),c={};for(const i of L){const o=S.prov[i].owner;if(o!=='frei')c[o]=(c[o]||0)+1;}for(const o in c)if(c[o]*2>L.length)reg[o]=(reg[o]||0)+1;}
    const R=Object.keys(n).filter(f=>f!=='horde').map(f=>[f,n[f],reg[f]||0]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]||(a[0]<b[0]?-1:1));
    const W=[];for(const k in S.dip){const d=S.dip[k];if(d.st!=='war')continue;const[a,b]=k.split('|');if(a!=='horde'&&b!=='horde'&&alive(a)&&alive(b))W.push([a,b,d.warT]);}
    for(const x of R)M.hat[x[0]]=Math.max(M.hat[x[0]]||0,x[1]);
    return{r:M.r,t:S.turn,jahr:Math.round(S.year),ep:ep(),akt,frei,horde:n.horde||0,leben:R.length,top:R[0]?{f:R[0][0],orte:R[0][1],anteil:Math.round(R[0][1]/akt*1000)/10,reg:R[0][2]}:null,reiche:R,kriege:W.length,alt:W.filter(w=>w[2]>=25)};};
  {const _d=doEpoch;doEpoch=function(){M.ende=M.stand();return _d.apply(this,arguments);};}
  M.hauptorte();
  return{stand:M.stand(),haupt:Object.keys(M.haupt).length,regionen:REGION_LIST.length,regAlle:new Set(PROV_DEF.map(d=>d.reg)).size,orteAlle:PROV_DEF.length,ziel:winTarget(),dif:dif()};
}
function runde(){
  M.r++;M.ende=null;const e0=ep(),t0=performance.now();
  PENDING.length=0;
  for(const f of PLAYABLE){if(!S.fac[f]||!S.fac[f].alive)continue;try{aiDiplomacy(f);aiFaction(f);}catch(e){M.err.push('KI '+f+': '+e.message);}}
  if(PENDING.length){M.err.push('PENDING '+PENDING.length);PENDING.length=0;}
  try{newRound();advanceGoals();if(M.tick)M.tick();}catch(e){M.err.push('newRound '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '));}
  const ms=Math.round(performance.now()-t0);
  S.over=false;busy=false;
  // Besitzwechsel, die kein Beobachter gesehen hat: Aufstand, neues Volk, Erbe, Vasall geht auf, Krisen
  S.prov.forEach((P,i)=>{if(M.own[i]!==P.owner){M.ev.push({r:M.r,p:i,v:M.own[i],a:P.owner,k:'S'});M.own[i]=P.owner;}});
  const wechsel=ep()!==e0,st=wechsel&&M.ende?M.ende:M.stand();
  if(wechsel)M.hauptorte();
  return{ms,wechsel,st};
}

(async()=>{
  const b=await chromium.launch();
  for(const saat of SAATEN){
    const dauer=(Date.now()-T0)/Math.max(1,SAATEN.indexOf(saat));
    if(saat!==SAATEN[0]&&Date.now()-T0+dauer*0.8>BUDGET){console.log('BUDGET: Saat',saat,'und folgende nicht gelaufen');break;}
    const P0=Date.now(),ctx=await b.newContext({viewport:{width:800,height:600}}),p=await ctx.newPage(),warn=new Map();p.setDefaultTimeout(900000);
    const add=k=>{const q=k.replace(/\d+/g,'#').slice(0,200);const v=warn.get(q)||[0,k.slice(0,260)];v[0]++;warn.set(q,v);};
    p.on('pageerror',e=>add('PAGE '+e.message));p.on('console',m=>{if((m.type()==='warning'||m.type()==='error')&&!/GL|GPU|Failed to load|AudioContext/.test(m.text()))add(m.type()[0]+' '+m.text());});
    try{
      await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}
        let z=1;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.__saat=q=>{z=q>>>0;};});
      await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
      await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
      const A=await p.evaluate(aufbau,[E,saat,process.env.ERO!=='0']),kopf={start:E,saat,modus:MODUS,var:VAR||undefined};
      if(process.env.KI)await p.evaluate(k=>Object.assign(KI_ERO,k),JSON.parse(process.env.KI));
      if(process.env.DIAG)await p.evaluate(require('./erobern_diag.js'));
      if(VAR)await p.evaluate(require('./erobern_hebel.js'),VAR);
      ZEILEN.push(JSON.stringify({art:'start',...kopf,haupt:A.haupt,regionen:A.regionen,regAlle:A.regAlle,orteAlle:A.orteAlle,ziel:A.ziel,dif:A.dif,...A.stand}));
      let evAb=0,ms=[],anfang=A.stand,letzter=A.stand,grund='Höchstzahl';const epEnden=[];
      for(let r=1;r<=MAXR;r++){
        const x=await p.evaluate(runde);ms.push(x.ms);letzter=x.st;
        if(x.wechsel){epEnden.push(x.st);if(MODUS==='epoche')grund='Epochenwechsel';}
        const schluss=(x.wechsel&&MODUS==='epoche')||r===MAXR;
        if(r%5===0||schluss||x.wechsel){const ev=await p.evaluate(n=>M.ev.slice(n),evAb);evAb+=ev.length;const m=ms.slice(-((r-1)%5+1));
          ZEILEN.push(JSON.stringify({art:'z',...kopf,...x.st,wechsel:x.wechsel?1:0,ms:Math.round(m.reduce((s,v)=>s+v,0)/m.length),ev:ev.map(e=>e.h?[e.r,e.p,e.v,e.a,e.k,e.h]:[e.r,e.p,e.v,e.a,e.k])}));}
        if(schluss)break;
      }
      const Z=await p.evaluate(()=>({att:M.att,H:window.H||null,ero:S.ero&&S.ero.st||null,bes:S.ero?S.prov.filter((P,i)=>eroBes(i)).length:0,belag:M.belag,hat:M.hat,err:M.err.slice(0,30),nerr:M.err.length}));
      const s=ms.slice().sort((a,b)=>a-b),erst={};
      ZEILEN.push(JSON.stringify({art:'ende',...kopf,runden:ms.length,grund,anfang,schluss:letzter,epEnden,ms:{med:s[s.length>>1],mittel:Math.round(s.reduce((a,v)=>a+v,0)/s.length),max:s[s.length-1]},att:Z.att,belag:Z.belag,hat:Z.hat,fehler:Z.err,nfehler:Z.nerr,H:Z.H,ero:Z.ero,bes:Z.bes,meldungen:[...warn.values()].sort((a,b)=>b[0]-a[0]).slice(0,20),sek:Math.round((Date.now()-P0)/1000)}));
      console.log(`E${E} Saat ${saat}: ${ms.length} Runden (${grund}), größtes ${letzter.top&&letzter.top.f} ${letzter.top&&letzter.top.orte} Orte ${letzter.top&&letzter.top.anteil} %, Reiche ${anfang.leben}->${letzter.leben}, ms med ${s[s.length>>1]}, ${Math.round((Date.now()-P0)/1000)} s, Fehler ${Z.nerr}, Meldungsarten ${warn.size}, Top5 ${letzter.reiche.slice(0,5).map(x=>x[1]).join('/')}, Regel ${JSON.stringify(Z.ero)}`);if(Z.H)console.log('   H',JSON.stringify(Z.H));
      for(const[n,t]of[...warn.values()].slice(0,5))console.log('   ',n+'x',t.slice(0,200));
      for(const t of Z.err.slice(0,5))console.log('    FEHLER',t.slice(0,200));
    }catch(e){console.log(`ABBRUCH E${E} Saat ${saat}:`,e.message.slice(0,400));}
    sichern();await ctx.close();
  }
  await b.close();console.log('fertig',AUS,Math.round((Date.now()-T0)/1000),'s');
})();
