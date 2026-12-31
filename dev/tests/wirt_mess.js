// Messung Wirtschaft und Ordnung aus Sicht des Spielers: node -r ./cloud.js wirt_mess.js <epoche 0-4> <völker, z. B. rom,karthago> <saaten 1-3> [runden=45] [weisen=kuemmern,geld,wenig]
// Der Spieler wird nachgestellt (isHumanP bleibt echt, also gelten Viertel, Stände, Umland). Alle anderen Reiche führt die KI. Zwischen Spieler und Reichen wird jede Runde Frieden gesetzt:
// gemessen wird die Wirtschaft, nicht der Krieg. Schub: In Runde 12 und 24 erobert der Spieler je zwei Nachbarorte (Umgebung SCHUB=0 schaltet das ab).
// Weisen: kuemmern = reagiert auf Unruhe und Bedarf (Steuern, Fest, Truppen, Statthalter, Viertel, Umland, Handel, Ehe und Erbe) · geld = baut nur Einnahmen · wenig = forscht nur.
// Gegenmittel (GEGEN=1, Standard an): in Runde 8, 20 und 34 (ab Epoche 2: 8 und 26) werden die unruhigsten Orte kopiert und jede Maßnahme einzeln gegen „nichts tun“ über 8 Runden gerechnet (gleicher Zufall, ohne KI-Züge).
// Ereignisfenster sind abgeschaltet, nichts davon ist auf einem iPad gemessen. Ausgabe: je Partie eine Zeile „WMESS {json}“, alles zusammen gepackt nach /tmp/bild_wirt_*.jpg (gzip). Auswertung: wirt_ausw.js
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const E=+process.argv[2]||0,VO=(process.argv[3]||'rom').split(','),SA=String(process.argv[4]||'1'),N=+process.argv[5]||45,WE=(process.argv[6]||'kuemmern,geld,wenig').split(',');
const SAATEN=SA.includes('-')?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(SA.split('-').map(Number)):SA.split(',').map(Number);
const PORT=process.env.PORT||8772,F=process.env.HTML||path.join(__dirname,'../imperium.html'),SCHUB=process.env.SCHUB!=='0',GEGEN=process.env.GEGEN!=='0',BUDGET=(+process.env.BUDGET||2150)*1000,T0=Date.now();
const AUS=process.env.AUS||`/tmp/bild_wirt_e${E}_${VO.join('_')}_${SA.replace(/,/g,'_')}.jpg`,Z=[];

async function aufbau([e,volk,saat,schub]){
  window.showEvent=()=>{};window.picMsg=()=>{};window.toast=()=>{};window.showModal=()=>{};window.save=()=>true;window.cloudSave=()=>{};window.loadKit=()=>{};window.mapGate=()=>{};window.refresh=()=>{};window.requestAnimationFrame=()=>0;
  __saat(saat*7919+e*104729+1);
  if(e===0)newGame(volk);else{await loadWorlds();if(!prepWorld(e,volk,await wjGet(e)))throw new Error('Welt passt nicht');try{legacyInit();}catch(x){}try{grantCulTechs();}catch(x){}}
  S.diff=1;const W=window.W={r:0,ord:{},teil:{},top:{},bed:{},weg:{},ep:[],lauf:{},reihe:[],ab:[],err:[],gebaut:{},eig:{},stx:0,adel:{},vm:{}};
  const me=()=>S.player,vorrat=()=>40*EPOCH_COST[ep()];
  const typ=pi=>istHauptort(pi)?(vqIstHaupt(pi)?'H':'O'):'N';   // Provinzhauptstadt, weiterer Hauptort, Nebenort
  const norm=l=>l.replace(/\(.*?\)/g,'').replace(/veraltet/,'').trim();
  const kosten=(k,n=1)=>{W.gebaut[k]=(W.gebaut[k]||0)+n;};
  W.frieden=()=>{const f=me();for(const x of rivals(f)){const d=dip(f,x);if(d.st==='war'){d.st='peace';d.warT=0;}}};
  // Wer macht eine Ware?
  const macher=g=>{const L=ECO_CHAINS.filter(c=>c.out===g).map(c=>c.b);if(g==='wolle')L.push('sheep');if(g==='holz')L.push('lumber');if(g==='stein')L.push('quarry');if(g==='erz')L.push('mine');if(g==='edel')L.push('mine');if(g==='tuch')L.push('manufaktur');if(g==='schreib')L.push('druckerei');return[...new Set(L)].filter(k=>BUILDINGS[k]);};
  const roh=k=>{const c=ECO_CHAINS.find(c=>c.b===k);return c?c.ins:[];};
  // Warum ist der Bedarf N in Ort pi nicht gedeckt? Welche Wege stünden offen?
  W.grund=(N,pi)=>{const f=me(),F=S.fac[f],own=provsOf(f),R={};
    const L=rivals(f).filter(x=>x!=='horde'&&knows(x)&&S.fac[x].eco&&N.g.some(g=>(S.fac[x].eco.prod[g]||0)-(S.fac[x].eco.use[g]||0)>=.3&&((S.fac[x].store||{})[g]||0)>=2));
    if(L.some(x=>dip(f,x).trade))R.partner=1;else if(L.some(x=>tradeEval(x,f).ok))R.handel=1;else if(L.length)R.handelNein=1;
    let best='boden';const rang=['boden','technik','platz','rohstoff','gold','geht'],setz=v=>{if(rang.indexOf(v)>rang.indexOf(best))best=v;};
    for(const g of N.g)for(const k of macher(g)){const B=BUILDINGS[k];if(B.ep!=null&&B.ep>ep()){setz('technik');continue;}for(const o of own){if((S.prov[o].b[k]||0)>=3)continue;if(rolleGeht(f,o,k,(S.prov[o].b[k]||0)+1)){continue;}
        const r=roh(k);if(r.length&&r.some(g2=>!((F.store||{})[g2]>=1)&&!(F.eco&&F.eco.prod[g2]>0))){setz('rohstoff');continue;}
        if(vtAn(o)){const A=vqVon(o).handwerk;for(const w of A&&A.w?[A.w]:['gueter','waffen']){if(!vqPlan(o,'handwerk',w,3).some(x=>x[0]===k&&x[1]>(S.prov[o].b[k]||0)))continue;const c=vtSchritt(o,'handwerk',w);if(!c.fertig&&!c.why)setz('geht');else setz(/Gold/.test(c.why||'')?'gold':'platz');}}
        else{const c=canBuild(f,o,k);setz(c.ok?'geht':/Gold/.test(c.why)?'gold':'platz');}}}
    R.bau=best;return R;};
  // --- Handgriffe, zugleich die einzelnen Gegenmittel ---
  const H=W.H={
    steuer:()=>{S.fac[me()].taxRate='low';return 0;},
    fest:pi=>{const c=festCost(pi);return holdFest(pi)?c:null;},
    truppen:(pi,n=2)=>{const f=me();let c=0,k=0;for(let i=0;i<n;i++){const r=['spear','missile','sword'].find(r=>canRecruit(f,pi,r));if(!r||!(S.prov[pi].rec>0))break;c+=recruitCost(f,pi,r);if(!recruit(f,pi,r))break;k++;}return k?c:null;},
    marsch:pi=>{const f=me(),a=S.armies.filter(a=>a.f===f&&a.p!==pi&&!a.boat&&a.units.length&&a.goal==null&&provOrder(a.p)>=1).sort((x,y)=>x.units.length-y.units.length)[0];if(!a)return null;a.p=pi;a.mp=0;return 0;},   // vereinfacht: Heer steht sofort dort
    statth:pi=>{const f=me(),reg=PROV_DEF[pi].reg;if(govOf(f,reg))return null;const L=govCands(f,reg);let b=0,bv=-9;L.forEach((G,i)=>{const v=.5*govLv(G)+(G.t==='streng'?1:G.t==='fromm'?.5:G.t==='gierig'?-.5:0)-G.s*.1;if(v>bv){bv=v;b=i;}});const c=govCost(L[b]);return appointGov(f,reg,b)?c:null;},
    brief:pi=>{const c=kbCost();return sendKb(me(),pi)?c:null;},
    duldung:()=>{const F=S.fac[me()];if(tolOf(me())===2||!canTol(me()))return null;F.tol=2;F.tolT=S.turn;return 0;},
    geist:pi=>{if(!vtAn(pi)){for(const k of['temple','theater','wirtshaus','festplatz','kloster']){if((S.prov[pi].b[k]||0)>0&&k!=='temple')continue;const c=canBuild(me(),pi,k);if(c.ok&&startBuild(me(),pi,k))return c.cost;}return null;}const c=vtSchritt(pi,'geist','glaube');return vtStart(pi,'geist','glaube')?c.gold:null;},
    volk:pi=>{if(!vtAn(pi))return null;const c=vtSchritt(pi,'markt','volk');return vtStart(pi,'markt','volk')?c.gold:null;},
    handwerk:pi=>{if(!vtAn(pi))return null;const c=vtSchritt(pi,'handwerk','gueter');return vtStart(pi,'handwerk','gueter')?c.gold:null;},
    umland:pi=>{const reg=PROV_DEF[pi].reg;if(!umland(reg).length)return null;const X=landVon(reg);if(X&&(X.bau||X.a==='kult'&&!landAngebot(reg)))return null;const P=X&&X.a==='kult'?landAngebot(reg):landPlan(reg,'kult',1);return landStart(reg,P)?P.gold:null;},
    handel:()=>{let n=0;const f=me(),F=S.fac[f],fe=new Set(Object.keys(F.fehlt||{}).filter(g=>F.fehlt[g]>.05).concat(vqWaren()));const L=rivals(f).filter(x=>x!=='horde'&&S.fac[x].alive&&knows(x)&&!dip(f,x).trade).map(x=>{const X=S.fac[x].eco;let v=0;if(X)for(const g of fe)if((X.prod[g]||0)-(X.use[g]||0)>=.3)v+=2;return[x,v];}).sort((a,b)=>b[1]-a[1]);for(const[x]of L)if(tradeEval(x,f).ok){dip(f,x).trade=true;n++;}return n?0:null;}
  };
  const forschen=()=>{const f=me(),F=S.fac[f];if(F.res)return;const av=TECHS.filter(t=>techAvail(f,t));if(!av.length)return;const w=av.find(t=>/^wende/.test(t.id))||(W.weise==='kuemmern'&&av.find(t=>t.id==='law'||t.fx&&t.fx.order>0))||av.slice().sort((a,b)=>tCost(f,a)-tCost(f,b))[0];setResearch(f,w.id);};
  // Haus: heiraten, und wer mit 45 noch keinen Erben hat, nimmt einen an Kindes statt an
  const haus=()=>{const f=me(),D=dynOf(f);if(!D||!D.ruler)return;if(!D.ruler.sp&&marry(f,null))kosten('heirat');if(!dynHeir(f)&&D.ruler.age>=45){const C=adoptCands(f);if(C.length&&adopt(f,C[0]))kosten('adoption');}};
  const zaehl=(k,r)=>{if(r!=null)kosten(k);return r!=null;};
  // --- Bauweisen ---
  W.zug=weise=>{W.weise=weise;const f=me(),F=S.fac[f];if(!F.alive)return;forschen();if(weise==='wenig')return;
    zaehl('handel',H.handel());const own=provsOf(f);for(const pi of own){const c=canLvlUp(f,pi);if(c.ok&&startLvlUp(f,pi))kosten('aufstieg');}
    const O=own.map(pi=>[pi,provOrder(pi)]).sort((a,b)=>a[1]-b[1]),puffer=()=>F.gold-vorrat();
    if(weise==='kuemmern'){try{haus();}catch(e){W.err.push('Haus '+e.message);}
      const neg=O.filter(x=>x[1]<0).length/own.length,I=income(f);F.taxRate=neg>.3&&(I.net-.2*I.tax>0||F.gold>400*EPOCH_COST[ep()])?'low':O[0]&&O[0][1]>=2||I.net<0?'normal':F.taxRate==='low'&&!neg?'normal':F.taxRate;
      const fremd=own.filter(pi=>S.prov[pi].rel!==facRel(f)).length/own.length;if(fremd>.3)zaehl('duldung',H.duldung());
      for(const reg of new Set(own.map(i=>PROV_DEF[i].reg))){const L=own.filter(i=>PROV_DEF[i].reg===reg);if(L.length>=2&&!govOf(f,reg)&&puffer()>60*EPOCH_COST[ep()])zaehl('statthalter',H.statth(L[0]));}
      let feste=0;for(const[pi,o]of O){if(o>=0)break;const hat=S.armies.some(a=>a.f===f&&a.p===pi&&a.units.length);if(o<=-2&&!hat&&!zaehl('marsch',H.marsch(pi))&&puffer()>0&&income(f).net>0)zaehl('truppen',H.truppen(pi,1));if(feste<3&&puffer()>festCost(pi)&&!(S.prov[pi].festCd>S.turn)&&zaehl('fest',H.fest(pi)))feste++;}
    }
    // Umland
    for(const reg of landRegs()){if(!umland(reg).length)continue;const X=landVon(reg);if(X&&X.bau)continue;let P=null;if(!X){const L=landEig(reg),m=L.reduce((s,i)=>s+provOrder(i),0)/L.length,fo=F.eco?F.eco.foodR:1;
        const a=weise==='geld'?'handel':m<2?'kult':fo<.9?'korn':Object.keys(LAND).filter(a=>a!=='grenz').map(a=>[a,landGrund(reg,a)[0]]).sort((x,y)=>y[1]-x[1])[0][0];P=landPlan(reg,a,1);if(!P.L.length&&!P.mod.length)continue;}else P=landAngebot(reg);if(P&&puffer()>=P.gold-landKasse(reg)&&landStart(reg,P))kosten('umland');}
    // Hauptorte: Viertel
    // Fehlt Vierteln Werkzeug, Waffen oder Pulver ohne Aussicht auf Handel: die letzte Stadt der Liste richtet ihr Handwerk auf Waffen (nur kümmern)
    let schmiede=null;if(weise==='kuemmern'){const HO=own.filter(vtAn),not=HO.some(pi=>{const A=vqVon(pi);return Object.keys(A).some(q=>(A[q].m||0)>=3&&vqBraucht(pi,q,A[q].s,A[q].w).some(b=>!b.ok&&/Werkzeug|Waffen|pulver/.test(b.t)));});if(not&&HO.length>1&&!HO.some(pi=>{const x=vqVon(pi).handwerk;return x&&x.w==='waffen';})){schmiede=HO.filter(pi=>!isCapProv(pi)&&!S.prov[pi].vb).sort((a,b)=>lvlOf(b)-lvlOf(a))[0];}}
    for(const pi of own){if(!vtAn(pi))continue;const P=S.prov[pi];if(P.vb||siegeAt(pi))continue;const A=vqVon(pi),o=provOrder(pi);let q=[];
      if(pi===schmiede){const c=vtSchritt(pi,'handwerk','waffen');if(!c.why&&!c.fertig&&puffer()>=c.gold&&vtStart(pi,'handwerk','waffen')){kosten('waffenstadt');continue;}}
      if(weise==='geld')q=[['markt','fern'],['handwerk','gueter']];
      else{for(const k of VQ_O)if(A[k]&&A[k].e<ep()&&(A[k].a||0)>=5)q.push([k,A[k].w]);if(o<2)q.push(['geist','glaube']);if(P.sup&&(P.sup.c<.6||lvlOf(pi)>=4&&P.sup.n<.6))q.push(['handwerk','gueter']);if(o<2)q.push(['markt','volk']);
        q.push(...[['handwerk','gueter'],['geist','glaube'],['markt',A.markt&&A.markt.w||'fern'],['heer','fuss']].sort((a,b)=>(A[a[0]]?A[a[0]].s:0)-(A[b[0]]?A[b[0]].s:0)));}
      for(const[k,w0]of q){const w=A[k]&&A[k].w||w0,c=vtSchritt(pi,k,w);if(c.fertig||c.why&&!/Gold/.test(c.why))continue;if(puffer()>=(c.gold||1e9)&&vtStart(pi,k,w))kosten('viertel '+k);break;}
      if(weise==='kuemmern'&&vqIstHaupt(pi)&&!P.wb)for(const k of wzListe(pi))if(puffer()>=wzVorschau(pi,k).kosten&&wzStart(pi,k)){kosten('wahrzeichen');break;}}
    // Nebenorte: einzelne Häuser, höchstens zwei Aufträge je Runde
    if(weise==='kuemmern'){let n=0;for(const[pi,o]of O){if(n>=2)break;if(istHauptort(pi)||S.prov[pi].build||S.prov[pi].rb)continue;if(o<1&&puffer()>60&&zaehl('haus ordnung',H.geist(pi))){n++;continue;}
        const fe=Object.entries(F.fehlt||{}).filter(x=>x[1]>.3).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);let ok=false;for(const g of fe){for(const k of macher(g).concat(roh(macher(g)[0]).flatMap(macher))){const c=canBuild(f,pi,k);if(c.ok&&puffer()>c.cost&&(S.prov[pi].b[k]||0)<1&&startBuild(f,pi,k)){kosten('haus ware');n++;ok=true;break;}}if(ok)break;}}}
  };
  // Eroberung nachgestellt: zwei Nachbarorte nach den Regeln des Spiels nach einer Belagerung
  W.schub=()=>{const f=me();if(!S.fac[f].alive)return;for(let z=0;z<2;z++){const own=new Set(provsOf(f)),C=[];for(const i of own)for(const n of ADJ[i])if(!own.has(n)&&isAct(n)&&S.prov[n].owner!==f&&!isCapP(n)&&!isSeaLink(i,n)&&!C.includes(n))C.push(n);if(!C.length)return;C.sort((a,b)=>a-b);const ti=C[Math.floor(Math.random()*C.length)],von=S.prov[ti].owner;
      let a=S.armies.find(a=>a.f===f&&!a.boat&&a.units.length);if(!a)a=createArmy(f,[...own][0],['spear','sword'],0);S.armies=S.armies.filter(x=>x.p!==ti||x.f===f);try{captureBySiege(a,ti);S.capQ=[];}catch(e){W.err.push('Schub '+e.message);}W.eig[ti]=W.r;W.ab.push({r:W.r,ort:PROV_DEF[ti].id,von});}W.frieden();};
  W.messe=()=>{const f=me(),F=S.fac[f],own=provsOf(f);if(!F.alive||!own.length)return null;const e=ep(),I=income(f),X={r:W.r,ep:e,n:own.length,gold:Math.round(F.gold),tax:Math.round(I.tax),net:Math.round(I.net),upk:Math.round(I.upk),fo:Math.round(researchRate(f)*10)/10,satz:F.taxRate,handel:tradeCount(f),bl:Object.keys(F.eur||{}).length,tec:Object.keys(F.tech).length,meere:S.see?Object.keys(S.see.h).length:0,zoll:Math.round((I.see||0)*10)/10,plaetze:tradeSlots(f),o:{},ein:{},st:0,stm:0,bed:0,bedn:0,lv:[0,0,0,0,0,0]};
    for(const pi of own){const P=S.prov[pi],t=typ(pi),L=orderParts(pi),o=Math.round(L.reduce((s,p)=>s+p[1],0)*10)/10,l=lvlOf(pi);X.lv[l]++;const a=X.o[t]||(X.o[t]=[0,0,0,0]);a[0]++;a[1]+=o;if(o<0)a[2]++;if(o<=-4)a[3]++;X.ein[t]=(X.ein[t]||0)+provIncome(pi);
      if(vtAn(pi)){const V=vqVon(pi);X.st+=vqStufen(V);X.stm+=VQ_CAP[l];for(const q in V){const k=q+(V[q].s>1?' II+ '+V[q].w:' I'),z=W.vm[k]||(W.vm[k]=[0,0,{}]);z[0]++;if((V[q].m||0)>=vqNot(pi))z[1]++;for(const b of vqBraucht(pi,q,V[q].s,V[q].w))if(!b.ok){z[2][b.t]=(z[2][b.t]||0)+1;if(b.g&&W.r%5===0){const g=W.grund({id:'v',g:b.g},pi),k='V '+b.t;for(const w in g){const kk=k+'|'+(w==='bau'?'bau '+g[w]:w);W.weg[kk]=(W.weg[kk]||0)+1;}W.weg[k+'|n']=(W.weg[k+'|n']||0)+1;if(umland(PROV_DEF[pi].reg).length&&/Umland/.test(b.weg))W.weg[k+'|umland']=(W.weg[k+'|umland']||0)+1;else if(!g.partner&&!g.handel&&g.bau!=='geht'&&g.bau!=='gold')W.weg[k+'|keiner']=(W.weg[k+'|keiner']||0)+1;}}}}
      {const z=W.adel[l]||(W.adel[l]=[0,0,0]);z[0]++;if(L.some(p=>p[0]===tierName(2)+' unzufrieden'))z[1]++;if(L.some(p=>p[0]===tierName(1)+' unzufrieden'))z[2]++;}
      for(const[n,v]of L){if(v>=0)continue;const k=norm(n),q=W.teil[k]||(W.teil[k]=[0,0]);q[0]++;q[1]+=v;}W.stx++;
      if(o<0){const b=L.filter(p=>p[1]<0&&!/^Gewöhnung/.test(p[0])).sort((x,y)=>x[1]-y[1])[0];if(b){const k=norm(b[0]);W.top[k]=(W.top[k]||0)+1;}}
      // Episoden: ab dem ersten Mal unter 0 bis wieder mindestens 0
      const z=W.lauf[pi];if(o<0){if(!z)W.lauf[pi]={r:W.r,o,t,neu:W.eig[pi]!=null&&W.r-W.eig[pi]<=1?1:0,min:o};else z.min=Math.min(z.min,o);}else if(z){W.ep.push([z.t,W.r-z.r,z.min,z.neu]);delete W.lauf[pi];}
      const by=P.sup&&P.sup.by||{};for(const N of[{id:'food',lvl:1,g:['getreide']},...lvlNeeds(l)]){if(by[N.id]==null)continue;const k=N.id+'|'+l+'|'+t,q=W.bed[k]||(W.bed[k]=[0,0,0]);q[0]++;q[1]+=by[N.id];if(N.id!=='food'){X.bedn++;X.bed+=by[N.id];}if(by[N.id]<.5){q[2]++;if(W.r%5===0&&N.id!=='food'){const g=W.grund(N,pi);for(const w in g){const kk=N.id+'|'+(w==='bau'?'bau '+g[w]:w);W.weg[kk]=(W.weg[kk]||0)+1;}W.weg[N.id+'|n']=(W.weg[N.id+'|n']||0)+1;}}}}
    for(const pi in W.lauf)if(S.prov[pi].owner!==f){W.ep.push([W.lauf[pi].t,-1,W.lauf[pi].min,W.lauf[pi].neu]);delete W.lauf[pi];}
    for(const k in X.o)X.o[k][1]=Math.round(X.o[k][1]*10)/10;for(const k in X.ein)X.ein[k]=Math.round(X.ein[k]);X.bed=Math.round(X.bed*100)/100;
    if(W.r%5===0){const k=X.ki=[0,0,0,0,0,0];S.prov.forEach((P,pi)=>{if(P.act===false||P.owner==='frei'||P.owner==='horde'||P.owner===f)return;const o=provOrder(pi);k[0]++;k[1]+=o;if(o<0)k[2]++;if(o<=-4)k[3]++;if(P.sup&&lvlOf(pi)>1){k[4]++;k[5]+=P.sup.s;}});k[1]=Math.round(k[1]);k[5]=Math.round(k[5]);}return X;};
  W.aufst=0;{const _p=provNews;provNews=function(f,k,pi){if(f===S.player&&k==='revolt'&&!W.probe){W.aufst++;}return _p.apply(this,arguments);};}
  // Einzelne Gegenmittel gegen nichts tun, vom selben Stand und mit demselben Zufall
  const neuS=t=>{S=JSON.parse(t);SN_CACHE=new Map();faithReset();RCACHE.clear();WERK_C.clear();VBC={};FEAT=FEAT;};
  W.probeLauf=()=>{const f=me();if(!S.fac[f].alive)return[];const txt=JSON.stringify(S),out=[],E0=JSON.stringify(W.eig),O=provsOf(f).map(pi=>[pi,provOrder(pi)]).sort((a,b)=>a[1]-b[1]);W.probe=1;
    const wahl=[];for(const t of['H','O','N']){const x=O.find(x=>typ(x[0])===t);if(x&&x[1]<3)wahl.push(x);}
    for(const[pi,o0]of wahl){const lauf=(name,fn)=>{neuS(txt);__saat(W.r*31+pi);const F=S.fac[f],kasse=F.gold,tx0=income(f).net;let c=null;F.gold+=1e5;try{c=fn();}catch(e){W.err.push('Probe '+name+' '+e.message);}if(c==null)return null;F.gold-=1e5;const kl=F.gold;const tx1=income(f).net;if(F.gold<0)F.gold=0;
          const v=[];for(let i=0;i<8;i++){F.gold=Math.max(F.gold,0);PENDING.length=0;try{newRound();}catch(e){W.err.push('Probe Runde '+e.message);}W.frieden();v.push(S.prov[pi].owner===f?provOrder(pi):-9);}return{v,c:Math.round(c),geht:kl>=0?1:0,lauf:Math.round(tx1-tx0)};};
      const K=lauf('nichts',()=>0),t=typ(pi);if(!K)continue;
      const M={steuer:()=>H.steuer(),fest:()=>H.fest(pi),truppen:()=>H.truppen(pi,2),marsch:()=>H.marsch(pi),statthalter:()=>H.statth(pi),brief:()=>H.brief(pi),duldung:()=>H.duldung(),geist:()=>H.geist(pi),volk:()=>H.volk(pi),handwerk:()=>H.handwerk(pi),umland:()=>H.umland(pi),handel:()=>H.handel(),
        zusammen:()=>{let c=0,n=0;for(const g of[()=>H.fest(pi),()=>H.marsch(pi),()=>H.statth(pi),()=>H.geist(pi),()=>H.umland(pi)]){const r=g();if(r!=null){c+=r;n++;}}return n?c:null;}};
      const R={};for(const m in M){const x=lauf(m,M[m]);R[m]=x?[x.c,x.geht,x.lauf,...[0,2,4,7].map(i=>Math.round((x.v[i]-K.v[i])*10)/10)]:null;}
      neuS(txt);let satz={};try{const x=stadtProblem(pi);satz={t:x.t,l:x.l,z:x.z||''};}catch(e){W.err.push('Satz '+e.message);}out.push({satz,r:W.r,ort:PROV_DEF[pi].id,t,l:lvlOf(pi),o0,tax:Math.round(income(f).tax),kasse:Math.round(S.fac[f].gold),nichts:K.v,neg:orderParts(pi).filter(p=>p[1]<=-.5&&!/^Gewöhnung/.test(p[0])).map(p=>[norm(p[0]),p[1]]),R});}
    neuS(txt);W.eig=JSON.parse(E0);W.probe=0;__saat(W.r*977+5);return out;};
  W.schubAn=schub;return{n:provsOf(volk).length,name:FACTIONS[volk].name};
}
function runde([weise,probe]){const f=S.player;W.r++;PENDING.length=0;const t0=performance.now();
  if(W.schubAn&&(W.r===12||W.r===24))W.schub();
  let P=null;if(probe)P=W.probeLauf();
  try{W.zug(weise);}catch(e){W.err.push('Zug '+e.message+' '+(e.stack||'').split('\n')[1]);}
  for(const x of PLAYABLE){if(x===f||!S.fac[x]||!S.fac[x].alive)continue;try{aiDiplomacy(x);aiFaction(x);}catch(e){W.err.push('KI '+x+': '+e.message);}}
  W.frieden();PENDING.length=0;try{newRound();advanceGoals();}catch(e){W.err.push('newRound '+e.message);}S.over=false;busy=false;W.frieden();S.capQ=[];
  return{m:W.messe(),P,ms:Math.round(performance.now()-t0)};}

(async()=>{const b=await chromium.launch();let voll=false;
  for(const saat of SAATEN)for(const volk of VO)for(const weise of WE){if(voll)continue;const P0=Date.now();if(P0-T0>BUDGET){console.log('BUDGET erreicht, nicht gelaufen ab',volk,saat,weise);voll=true;continue;}
    const ctx=await b.newContext({viewport:{width:800,height:600}}),p=await ctx.newPage(),W=new Set();p.setDefaultTimeout(900000);p.on('pageerror',e=>W.add('PAGE '+e.message.slice(0,160)));p.on('console',m=>{if(m.type()==='warning'&&!/GL|GPU|Audio/.test(m.text()))W.add(m.text().slice(0,160));});
    try{await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}let z=1;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.__saat=q=>{z=q>>>0;};});
      await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
      await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
      const A=await p.evaluate(aufbau,[E,volk,saat,SCHUB]),R=[],G=[];let ms=0;
      for(let r=1;r<=N;r++){const x=await p.evaluate(runde,[weise,GEGEN&&weise!=='geld'&&(E<2?[8,20,34]:[8,26]).includes(r)]);ms+=x.ms;if(x.P)G.push(...x.P);if(!x.m){R.push({r,tot:1});break;}R.push(x.m);}
      const D=await p.evaluate(()=>({teil:W.teil,top:W.top,bed:W.bed,weg:W.weg,ep:W.ep.concat(Object.values(W.lauf).map(z=>[z.t,-2,z.min,z.neu])),aufst:W.aufst,gebaut:W.gebaut,adel:W.adel,vm:W.vm,ab:W.ab,stx:W.stx,err:[...new Set(W.err)].slice(0,8)}));
      const o={e:E,volk,name:A.name,n0:A.n,saat,weise,R,G,...D,warn:[...W].slice(0,6),ms:Math.round(ms/R.length),sek:Math.round((Date.now()-P0)/1000)};Z.push(JSON.stringify(o));
      const l=R[R.length-1],q=k=>l.o&&l.o[k]?`${k}${l.o[k][0]}:${(l.o[k][1]/l.o[k][0]).toFixed(1)}`:'';console.log(`E${E} ${volk} ${saat} ${weise}: ${R.length} Runden, Orte ${A.n}->${l.n}, Ordnung ${q('H')} ${q('O')} ${q('N')}, Aufstände ${D.aufst}, Steuern ${R[0].tax}->${l.tax}, Gold ${l.gold}, ${o.sek} s, ${o.ms} ms/Runde`);for(const x of D.err.concat(o.warn))console.log('   ! '+x);
    }catch(e){console.log(`ABBRUCH E${E} ${volk} ${saat} ${weise}:`,e.message.slice(0,400));}
    fs.writeFileSync(AUS,zlib.gzipSync(Z.join('\n')+'\n'));await ctx.close();}
  await b.close();console.log('fertig',AUS,Math.round((Date.now()-T0)/1000),'s');})();
