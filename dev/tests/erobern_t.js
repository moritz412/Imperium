// node -r ./cloud.js erobern_t.js [html] [port] – Erobern nach Epochen, Etappe 3: jede Zeile der Tabelle (Konzept Abschnitt 3), Heer hält, Kernland, gemischte
// Provinz, besetzt und eingegliedert, Befreiung, Frieden mit Provinzen, ein Fenster je Provinz, Lage, alter Spielstand, Geschichte. BILDER=1: Bilder nach /tmp/bild_ero_*.jpg.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'../imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772',BI=process.env.BILDER;
const R=[],ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+(typeof i==='string'?i:JSON.stringify(i)):''));};
(async()=>{const b=await chromium.launch(),errs=[],ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(900000);
  p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/Failed to load resource|WebGL|GPU|GL Driver|AudioContext/.test(m.text()))errs.push(m.type()+' '+m.text().slice(0,200));});
  await p.addInitScript(()=>{let s=4711;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'mittel',v:2,film:false}));}catch(e){}});
  await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html?probe=0`,{timeout:600000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:500});
  await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};
    // Lage bauen: Provinz gallien_nord ganz bei V, dazu ein offener Ort, eine ummauerte Stadt, eine Burg, ein Ort mit Heer, ein Ort eines Dritten
    window.LAGE=(e,{A='karthago',V='arverner',D='belger',kern=false,spieler='rom'}={})=>{newGame(spieler);S.epoch=e;S.turn=20;S.armies=[];S.sieges={};S.diff=1;const reg='gallien_nord',L=REG[reg].provs.slice();for(const i of L)S.prov[i].act=true;
      const h=provSitz(reg),X=L.filter(i=>i!==h);for(const i of L){const P=S.prov[i];P[OWN()]=V;P.lvl=i===h?4:1;P.kind=null;P.b=Object.assign({},P.b,{walls:0});P.gar=5;P.unrest=0;}
      for(const x of[A,V,D]){S.fac[x].alive=true;S.fac[x].gold=500;}const heim=PI.haeduer;S.prov[heim][OWN()]=V;S.prov[heim].act=true;S.fac[V].capP=kern?h:heim;
      const[offen,mauer,burg,heer,dritt]=X;S.prov[mauer].b.walls=1;S.prov[mauer].lvl=3;S.prov[burg].b.walls=1;S.prov[burg].lvl=3;S.prov[burg].kind='burg';S.prov[dritt][OWN()]=D;
      const hv=createArmy(V,heer,['spear','spear'],1);const nb=[...ADJ[h]].find(i=>!X.includes(i))??offen;declareWar(A,V);const a=createArmy(A,h,['sword','sword','sword','spear','cav'],1);a.sFrom=nb;
      window.Q={reg,h,offen,mauer,burg,heer,dritt,rest:X.slice(5),A,V,D,a:a.id,hv:hv.id,heim};return Q;};
    window.NIMM=(f,ti)=>{let a=S.armies.find(x=>x.f===f);if(!a)a=createArmy(f,ti,['sword','sword','sword','spear'],1);a.p=ti;a.st='belagern';a.sieg=ti;a.mp=1;S.sieges[ti]={f,aid:a.id,t:9};captureBySiege(a,ti);};
    window.WER=()=>Object.fromEntries(['h','offen','mauer','burg','heer','dritt'].map(k=>[k,S.prov[Q[k]].owner===Q.A?'A':S.prov[Q[k]].owner===Q.V?'V':S.prov[Q[k]].owner===Q.D?'D':S.prov[Q[k]].owner]));
    window.TICK=n=>{for(let k=0;k<n;k++){eroRunde();S.turn++;}};});
  const wer=o=>Object.entries(o).map(([k,v])=>k+v).join(' ');
  // ---------- Tabelle Abschnitt 3 ----------
  const soll=[ // sofort: [offen, mauer, burg] · Frist je Art (null = bleibt)
    ['Antike',['V','V','V'],[null,null,null]],['Völkerwanderung',['V','V','V'],[2,null,null]],['Mittelalter',['A','V','V'],[0,6,null]],['Frühe Neuzeit',['A','A','V'],[0,0,4]],['Napoleon',['A','A','V'],[0,0,2]]];
  for(let e=0;e<5;e++){const[n,s,fr]=soll[e];
    const r=await p.evaluate(e=>{LAGE(e);NIMM(Q.A,Q.h);const o={nach:WER(),bes:eroBes(Q.offen)?1:0,verlauf:{}};const art=['offen','mauer','burg'];for(let k=1;k<=9;k++){TICK(1);for(const x of art)if(o.verlauf[x]==null&&S.prov[Q[x]].owner===Q.A)o.verlauf[x]=k;if(k===8){o.heer8=S.prov[Q.heer].owner===Q.V;o.dritt=S.prov[Q.dritt].owner===Q.D;}}
      o.markt=e===0?[eroMarktlos(Q.offen),0]:null;return o;},e);
    const art=['offen','mauer','burg'];
    ok(`${n}: sofort ${art.map((x,i)=>x+'='+s[i]).join(' ')}`,art.every((x,i)=>r.nach[x]===s[i])&&r.nach.h==='A',wer(r.nach));
    ok(`${n}: Fristen ${art.map((x,i)=>x+'='+(fr[i]==null?'bleibt':fr[i])).join(' ')}`,art.every((x,i)=>fr[i]==null?r.verlauf[x]==null:fr[i]===0?r.verlauf[x]===1:r.verlauf[x]===fr[i]),r.verlauf);
    ok(`${n}: Heer hält den Ort, Ort des Dritten unberührt`,r.heer8&&r.dritt);
    if(e>1)ok(`${n}: Mitgefallenes ist besetzt`,r.bes===1);}
  let r=await p.evaluate(()=>{LAGE(0);const v=provIncome(Q.offen),g=garMax(Q.offen);NIMM(Q.A,Q.h);const n=[v,provIncome(Q.offen),g,garMax(Q.offen)];S.turn+=13;eroRunde();return n.concat(eroMarktlos(Q.offen));});
  ok('Antike: Ohne Markt weniger Steuern und kleinere Garnison, auf Zeit',r[1]<r[0]&&r[3]<r[2]&&r[4]===false,r);
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);getArmy(Q.hv).p=Q.burg;TICK(7);const halt=S.prov[Q.burg].owner===Q.V;getArmy(Q.hv).p=Q.heim;TICK(2);return{halt,dann:S.prov[Q.burg].owner===Q.A};});
  ok('Entsatz: Ein Heer in der Festung hält die Frist auf, zieht es ab, ergibt sie sich',r.halt&&r.dann,r);
  // ---------- Kernland ----------
  for(const e of[1,2,3,4]){r=await p.evaluate(e=>{LAGE(e,{kern:true});NIMM(Q.A,Q.h);const n=WER();TICK(8);return[n,WER(),alive(Q.V)];},e);ok(`Kernland (Epoche ${e}): nur die Stadt selbst fällt, auch später nichts`,r[2]&&[r[0],r[1]].every(o=>o.h==='A'&&o.offen==='V'&&o.mauer==='V'&&o.burg==='V'),wer(r[1]));}
  // ---------- Besetzt und eingegliedert ----------
  r=await p.evaluate(()=>{LAGE(3);const v=provIncome(Q.offen);NIMM(Q.A,Q.h);const o={st:provIncome(Q.offen)/provIncome0(Q.offen),v,re:canRecruit(Q.A,Q.offen,'spear'),rec:recMax(Q.offen),ord:orderParts(Q.offen).some(x=>x[0]==='Fremde Besatzung'),sieg:provsOf(Q.A).length-eroZaehlt(Q.A),s:eroStand(Q.A,Q.reg).r};
    const st0=JSON.stringify(eroStand(Q.A,Q.reg).orte.length);S.armies=S.armies.filter(a=>a.f!==Q.A);const n=eroStand(Q.A,Q.reg).r;let k=0;while(eroBes(Q.offen)&&k<20){TICK(1);k++;}o.dauer=k;o.erwartet=n;o.danach=provIncome(Q.offen)>0&&canRecruit(Q.A,Q.offen,'spear');o.orte=st0;return o;});
  ok('Besetzt: 40 % Steuern, keine Aushebung, Unmut, zählt nicht für den Sieg',Math.abs(r.st-.4)<.15&&!r.re&&r.rec===0&&r.ord&&r.sieg===+r.orte,r);
  ok('Eingliedern läuft von selbst und endet wie angezeigt',r.dauer===r.erwartet&&r.danach&&r.dauer<=7,[r.dauer,r.erwartet]);
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);// zweite besetzte Provinz von Hand
    const reg2='gallien_sued',L=REG[reg2].provs.filter(isAct).slice(0,2);for(const i of L){S.prov[i][OWN()]=Q.A;S.prov[i].bes={a:Q.A,v:Q.V,h:L[0],t:S.turn};}const pl=eroPlaetze(Q.A),a=eroStand(Q.A,Q.reg).dran,b=eroStand(Q.A,reg2).dran;eroZuerst(Q.A,reg2);return{pl,a,b,a2:eroStand(Q.A,Q.reg).dran,b2:eroStand(Q.A,reg2).dran};});
  ok('Ohne Statthalter nur eine Provinz zugleich, Reihenfolge wählbar',r.pl===1&&r.a!==r.b&&r.b2&&!r.a2,r);
  // ---------- Befreiung ----------
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);const vor=WER();S.armies=S.armies.filter(a=>a.f!==Q.A);TICK(2);NIMM(Q.V,Q.h);return{vor,nach:WER(),bes:S.prov.filter((P,i)=>eroBes(i)).length,un:S.prov[Q.offen].unrest,frist:S.ero.f.length};});
  ok('Befreiung: Mit der Hauptstadt kehrt alles ohne Strafe heim',r.vor.offen==='A'&&['h','offen','mauer','burg'].every(k=>r.nach[k]==='V')&&!r.bes&&r.un===0&&!r.frist,r);
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);makePeace(Q.A,Q.V);const f=S.ero.f.length;TICK(6);const b=S.prov[Q.burg].owner===Q.V;declareWar(Q.V,Q.A);NIMM(Q.V,Q.h);return{f,b,offen:WER().offen};});
  ok('Nach dem Frieden: Festung bleibt beim alten Herrn, keine Befreiung mehr',r.f===0&&r.b&&(r.offen==='A'||r.offen==='V'),r);
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);S.prov[Q.offen][OWN()]='frei';TICK(1);return S.prov[Q.offen].owner===Q.V;});ok('Aufstand im besetzten Land: Der Ort kehrt zum alten Herrn zurück',r);
  // ---------- Freie Orte ----------
  r=await p.evaluate(()=>{LAGE(2);for(const i of Q.rest.concat(Q.dritt))S.prov[i][OWN()]='frei';const nf=Q.rest.length+1;for(const i of Q.rest.concat(Q.dritt)){S.prov[i].b.walls=0;S.prov[i].lvl=1;S.prov[i].prot=null;}NIMM(Q.A,Q.h);for(const i of[Q.mauer,Q.burg,Q.heer,Q.offen])S.prov[i][OWN()]=Q.A;const m=REG[Q.reg].provs.filter(i=>S.prov[i].owner===Q.A).length*2>REG[Q.reg].provs.length;S.armies=[];TICK(1);return{m,frei:REG[Q.reg].provs.filter(i=>S.prov[i].owner==='frei').length,nf};});
  ok('Freie offene Orte schließen sich bei Hauptstadt und Mehrheit an, sonst nicht',r.m?r.frei===0:r.frei===r.nf,r);
  // ---------- Frieden ----------
  r=await p.evaluate(()=>{const o={};LAGE(3,{A:'rom'});NIMM('rom',Q.h);const d=dip('rom',Q.V);d.ws={rom:20};o.hat=eroAbtretbar('rom',Q.V).map(x=>[x.reg,x.hat,x.orte.length]);o.kern=o.hat.some(x=>x[0]===PROV_DEF[Q.heim].reg);o.max=eroAbtretbar('rom',Q.V,['a','b']).length;
    S.prov[Q.h][OWN()]=Q.V;o.ohne=eroAbtretbar('rom',Q.V).length;d.ws={rom:60};o.klar=eroAbtretbar('rom',Q.V).length;return o;});
  ok('Frieden: Provinz, deren Hauptstadt du hältst, nie das Kernland, höchstens zwei',r.hat.length===1&&r.hat[0][0]==='gallien_nord'&&r.hat[0][1]&&!r.kern&&r.max===0,r);
  ok('Ohne ihre Hauptstadt nur nach klarem Sieg',r.ohne===0&&r.klar>=1,r);
  r=await p.evaluate(()=>{LAGE(3,{A:'rom'});NIMM('rom',Q.h);const f=Q.V,d=dip('rom',f);d.ws={rom:70};d.warT=9;S.fac.rom.met=S.fac.rom.met||{};S.fac.rom.met[f]=1;for(let i=0;i<4;i++)createArmy('rom',capitalOf('rom'),['spear','sword','sword','cav'],1);TI=null;openDiplomacy(f);const A=tiAuswahl(f,'w').map(x=>x[0]);TI.w={prv:[Q.reg]};const w=tiWert(f,TI),html=tischHtml(f);tiVorschlag(f);return{A,v:w.v,zeile:/Nordgallien|Gallien/.test(html),st:dip('rom',f).st,wer:WER(),bes:S.prov.filter((P,i)=>eroBes(i)).length};});
  ok('Verhandlungstisch: Provinz als Bedingung, Vertrag überträgt alle Orte und macht sie sicher',r.A.includes('prv:gallien_nord')&&!r.A.some(x=>x.startsWith('prov:'))&&r.st==='peace'&&['h','offen','mauer','burg','heer'].every(k=>r.wer[k]==='A')&&r.wer.dritt==='D'&&!r.bes,r);
  r=await p.evaluate(()=>{LAGE(4,{kern:true});const o={};S.player=Q.A;S.fac[Q.A].met={[Q.V]:1};dip(Q.A,Q.V).ws={[Q.A]:40};S.props=[];NIMM(Q.A,Q.h);TICK(1);const q=S.props.find(x=>x.type==='peace'&&x.from===Q.V);o.krieg=atWar(Q.A,Q.V);o.q=q&&{n:(q.prv||[]).length,gold:q.gold};S.player='rom';return o;});
  ok('Napoleon: Fall der Reichshauptstadt bringt ein Angebot, keinen erzwungenen Frieden, höchstens zwei Provinzen',r.krieg&&r.q&&r.q.n<=2,r);
  r=await p.evaluate(()=>{const o=[];LAGE(3);NIMM(Q.A,Q.h);S.prov[Q.offen].bes=null;delete S.prov[Q.offen].bes;for(let k=0;k<3;k++){S.fac[Q.V].alive=true;}const d=dip(Q.A,Q.V);d.ws={[Q.A]:80};d.warT=12;o.push(eroKiFriede(Q.A,Q.V,80,false));o.push(d.st);o.push(WER());return o;});
  ok('Computerreiche schließen Frieden mit ganzer Provinz',r[0]===true&&r[1]==='peace'&&r[2].burg==='A',r);
  // ---------- Fenster, Lage, Vorschau ----------
  await p.evaluate(()=>{LAGE(3,{A:'rom'});loadGame(S);closeModal();S.known=PROV_DEF.map(()=>true);S.fac.rom.met=Object.fromEntries(PLAYABLE.map(x=>[x,1]));refreshOwnership();refresh();NIMM('rom',Q.h);showConquest();});
  r=await p.evaluate(()=>({n:document.querySelectorAll('#dialog [data-cq]').length,q:S.capQ.length,t:document.querySelector('#dialog').innerText.slice(0,400)}));ok('Ein Fenster für die ganze Provinz',r.n===3&&r.q===0&&/halten|hält|Halten/.test(r.t),r);
  if(BI){await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/bild_ero_fenster.jpg',type:'jpeg',quality:85,timeout:300000});}
  r=await p.evaluate(()=>{const g=S.fac.rom.gold,u=S.prov[Q.offen].unrest;document.querySelector('#dialog [data-cq="pluendern"]').click();const o={gold:S.fac.rom.gold-g,u:S.prov[Q.offen].unrest-u,einzeln:conqGold(Q.h,'pluendern')};S.capQ.push(Q.burg);S.prov[Q.burg][OWN()]='rom';showConquest();o.zu=$('#modal').hidden;return o;});
  ok('Plündern gilt für die ganze Provinz, der nächste Ort fragt nicht noch einmal',r.gold>r.einzeln&&r.u>=3&&r.zu,r);
  r=await p.evaluate(()=>{LAGE(3,{A:'karthago',V:'rom'});S.fac.rom.capP=PI.latium;S.fac.rom.vqH={[Q.reg]:{p:Q.h}};S.sieges={};const a=getArmy(Q.a);a.st='belagern';a.sieg=Q.h;S.sieges[Q.h]={f:'karthago',aid:a.id,t:1};const T=todoItems().find(x=>x.k==='erohpt');a.st=null;NIMM('karthago',Q.h);const F=todoItems().find(x=>x.k==='erofest');return{t:T&&[T.t,lageFolge(T)],f:F&&[F.t,lageFolge(F)],rom:alive('rom'),orte:provsOf('rom').length};});
  ok('Lage: belagerte Provinzhauptstadt mit Folge, Festung mit Runden',r.t&&/fall|fäll/.test(r.t[1])&&r.f&&/Runde/.test(r.f[1])&&r.rom&&r.orte>1,r);
  // ---------- Alter Spielstand, Geschichte, Mehrspieler ----------
  r=await p.evaluate(()=>{const o={};LAGE(3);delete S.ero;const s=parseSave(JSON.stringify(S));o.laden=!!s&&!s.ero;NIMM(Q.A,Q.h);o.alt=WER();for(let k=0;k<3;k++)eroRunde();o.alt3=WER();o.kz=cedeCands(Q.A,Q.V).length;LAGE(3);S.scen={id:'x'};o.sz=eroAn();o.szp=eroPlan(Q.h,Q.A);S.scen=null;S.mp={};o.mp=eroAn();S.mp=null;o.neu=eroAn();return o;});
  ok('Alter Spielstand: alte Regel, nichts fällt mit',r.laden&&['offen','mauer','burg'].every(k=>r.alt[k]==='V'&&r.alt3[k]==='V'),r);
  ok('Geschichten und Mehrspieler ohne neue Regel, neue Partie mit',!r.sz&&!r.szp&&!r.mp&&r.neu);
  r=await p.evaluate(()=>{LAGE(3);NIMM(Q.A,Q.h);const s=parseSave(JSON.stringify(S));return!!s.ero&&s.ero.f.length===S.ero.f.length&&!!s.prov[Q.offen].bes;});ok('Speichern und Laden behält Fristen und besetztes Land',r);
  // ---------- ganze Runden ----------
  r=await p.evaluate(()=>{newGame('rom');S.ero||(S.ero=eroNeu());for(let k=0;k<12;k++){PENDING.length=0;for(const f of PLAYABLE)if(f!==S.player&&alive(f)){aiDiplomacy(f);aiFaction(f);}PENDING.length=0;newRound();}return{t:S.turn,st:S.ero.st||{}};});ok('Zwölf Runden mit Computerreichen ohne Fehler',r.t===13&&!errs.length,[r,errs.slice(0,3)]);
  if(BI){ // Karte: besetzt, Festung mit Frist; Vorschau; Angriffsfenster; Tisch; Lage
    const ruhe=async(d)=>{if(d)await p.evaluate(d=>{const c=CAP[K.h];setTheater(PCENTER[K.h].th);camTween=null;CAM.tx=c.x;CAM.tz=c.z+.3;CAM.d=d;clampCam();applyCam();},d);for(let k=0;k<4;k++){await p.waitForTimeout(2500);await p.evaluate(()=>new Promise(z=>{needRender=6;requestAnimationFrame(()=>requestAnimationFrame(z));}));}};const bild=n=>p.screenshot({path:`/tmp/bild_ero_${n}.jpg`,type:'jpeg',quality:85,timeout:300000});
    const auf=(e,d=6.5)=>p.evaluate(async([e,d])=>{const W=await loadWorlds(),S0=S;startWorld(e,W[e].facs.some(x=>x.f==='rom')?'rom':W[e].facs[0].f);for(let k=0;k<300&&(S===S0||ep()!==e);k++)await new Promise(z=>setTimeout(z,500));closeModal();S.known=PROV_DEF.map(()=>true);S.fac[S.player].met=Object.fromEntries(PLAYABLE.map(x=>[x,1]));
      // größte fremde Provinz außerhalb des Kernlands
      let B=null;for(const g of REGION_LIST){const h=eroHaupt(g.id);if(h==null)continue;const v=S.prov[h].owner;if(!eroReich(v)||v===S.player||eroKern(v)===g.id||PCENTER[h].th!==0)continue;const n=eroOrte(g.id).filter(i=>S.prov[i].owner===v).length;if(!B||n>B.n)B={reg:g.id,h,v,n};}
      window.K=B;const O=eroOrte(B.reg).filter(i=>S.prov[i].owner===B.v&&i!==B.h);if(O[0]!=null){S.prov[O[0]].kind='burg';S.prov[O[0]].lvl=3;S.prov[O[0]].b.walls=2;S.armies=S.armies.filter(a=>!eroOrte(B.reg).includes(a.p));}
      if(!atWar(S.player,B.v))declareWar(S.player,B.v);closeModal();const nb=[...ADJ[B.h]].find(i=>isAct(i)&&!isSeaLink(i,B.h));K.nb=nb;S.prov[nb][OWN()]=S.player;const a=createArmy(S.player,nb,['sword','sword','sword','spear','cav','missile'],1);K.a=a.id;refreshOwnership();refresh();
      const c=CAP[B.h];setTheater(0);camTween=null;CAM.tx=c.x;CAM.tz=c.z+.4;CAM.d=d;clampCam();applyCam();return B;},[e,d]);
    await auf(3);await p.evaluate(()=>{UI.army=K.a;UI.sel=null;UI.mode='move';UI.preview=K.h;const c=CAP[K.h];UI.previewPt={x:c.x,y:c.hd||0,z:c.z};refresh();});await ruhe(11);await bild('vorschau');
    await p.evaluate(()=>{UI.preview=null;UI.mode='army';orderMove(getArmy(K.a),K.h);});await ruhe();await bild('angriff');
    await p.evaluate(()=>{closeModal();UI.army=null;UI.sel=null;UI.mode='idle';NIMM(S.player,K.h);S.capQ=[];refreshOwnership();refresh();});await p.evaluate(()=>{const x=S.ero.f[0];if(x){K.h0=K.h;K.h=x.pi;}});await ruhe(9);await bild('karte_besetzt');await p.evaluate(()=>{K.h=K.h0??K.h;});
    await ruhe(16);await bild('karte_fern');
    await p.evaluate(()=>{const d=dip(S.player,K.v);d.ws={[S.player]:70};d.warT=9;TI=null;openDiplomacy(K.v);TI.w={prv:[K.reg]};TI.auf='w';openDiplomacy(K.v);});await ruhe();await bild('tisch');
    await p.evaluate(()=>{try{SZ.weg();}catch(e){}closeModal();szRegion(K.reg);});await ruhe();await bild('provinz');
    await p.evaluate(()=>{SZ.weg();const me=S.player,L=REGION_LIST.map(g=>({g:g.id,h:eroHaupt(g.id)})).filter(x=>x.h!=null&&S.prov[x.h].owner===me&&eroKern(me)!==x.g),x=L.sort((a,b)=>eroOrte(b.g).filter(i=>S.prov[i].owner===me).length-eroOrte(a.g).filter(i=>S.prov[i].owner===me).length)[0];if(x){const a=createArmy(K.v,x.h,['sword','sword','spear'],1);a.st='belagern';a.sieg=x.h;S.sieges=S.sieges||{};S.sieges[x.h]={f:K.v,aid:a.id,t:1};}szLage();});await ruhe();await bild('lage');}
  ok('Keine Seiten- oder Konsolenfehler',!errs.length,errs.slice(0,5).join(' | '));
  console.log(`EROBERN ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(0);})().catch(e=>{console.log('ABBRUCH',e.stack.slice(0,900));process.exit(1);});
