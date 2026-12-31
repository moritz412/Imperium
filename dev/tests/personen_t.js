// node -r ./cloud.js personen_t.js [teile=auswahl,antwort,szenen,takt,bild] – Personen statt Posten: Auswahl, Antworten, Rivale/treu, Ende, Speichern, alter Spielstand, Takt (1 je 10 Runden), Szenen je Kultur, Bilder
const {start}=require('./krise_lib.js'),TEIL=(process.argv[2]||'auswahl,antwort,szenen,takt,bild').split(',');const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i).slice(0,900):''));};
(async()=>{const{b,p,err}=await start();p.on('console',m=>{if(m.type()==='warning'&&/Personen/.test(m.text()))err.push(m.text().slice(0,250));});
await p.evaluate(()=>{stumm();
  // Ein Reich mit allem, was Personen haben können
  window.aufbau=async(e,f)=>{await welt(e,f);f=S.player;if(S.turn<12)S.turn=12;S.fac[f].gold=9000;const own=provsOf(f);let n=S.armies.filter(a=>a.f===f&&a.units.length).length;for(;n<3;n++)createArmy(f,capitalOf(f),['spear','spear','sword'],1);
    hofOf(f);for(const o of ['kanzler','marschall','gelehrter'])if(!S.fac[f].hof[o])appoint(f,o,0);const reg=PROV_DEF[capitalOf(f)].reg;if(REG[reg]&&!govOf(f,reg))govsOf(f)[reg]=govCands(f,reg)[0];
    const D=dynOf(f);if(!D.kids.some(k=>k.age>=16)){const k=newPerson('m',19);adultTraits(k);D.kids.push(orName(k,f));}S.pe=null;peRunde();return f;};
  window.stand=()=>JSON.parse(JSON.stringify(S));
  window.person=r=>peListe().find(x=>x.rolle===r);
});
if(TEIL.includes('auswahl')){
 let r=await p.evaluate(async()=>{saat(3);const f=await aufbau(0,'rom'),L=peListe(),z={};for(const x of L)z[x.rolle]=(z[x.rolle]||0)+1;
   const karten=L.map(x=>peZeile(x.obj)),g=person('gen'),o={n:L.length,z,karten,gen:genHtml(g.ort,true).includes('pez'),hsz:null,ids:L.map(x=>x.obj.pe.id+':'+x.obj.pe.w+':'+x.obj.pe.m)};
   const stark=S.armies.filter(a=>a.f===f&&a.units.length).sort((a,b)=>peW({rolle:'gen',obj:b.gen,ort:b})-peW({rolle:'gen',obj:a.gen,ort:a})).slice(0,2).map(a=>a.gen.n);o.stark=L.filter(x=>x.rolle==='gen').map(x=>x.n).every(n=>stark.includes(n));
   S.turn++;peRunde();o.fest=peListe().map(x=>x.obj.pe.id+':'+x.obj.pe.w+':'+x.obj.pe.m).join()===o.ids.join();
   UI.army=g.ort.id;LTAB='profil';o.hz_gen=lTablett().includes('pez');LTAB=null;UI.army=null;GVZ.reg=Object.keys(govsOf(f))[0];o.hz_gov=gvzHtml().includes('pez');return o;});
 ok('Höchstens sechs: 2 Feldherren, 2 Ämter, 1 Statthalter, 1 Familie',r.n===6&&r.z.gen===2&&r.z.off===2&&r.z.gov===1&&r.z.fam===1&&r.stark,r.z);ok('Jeder hat Wunsch und Makel als kurzen Satz',r.karten.every(k=>/class="pez/.test(k)&&!/undefined|NaN|null/.test(k)),r.karten.map(k=>k.replace(/<[^>]*>/g,'')));ok('Satz steht auf den Porträtkarten, Auswahl bleibt',r.gen&&r.hz_gen&&r.hz_gov&&r.fest,[r.gen,r.hz_gen,r.hz_gov,r.fest]);
 r=await p.evaluate(async()=>{const f=S.player,o={},L=peListe(),vor=L.map(x=>x.obj.pe.id+x.n+x.obj.pe.w+x.obj.pe.m).join();const j=stand();loadGame(j);closeModal();o.laden=peListe().map(x=>x.obj.pe.id+x.n+x.obj.pe.w+x.obj.pe.m).join()===vor;
   const a=stand();delete a.pe;for(const x of a.armies)if(x.gen)delete x.gen.pe;const F=a.fac[f];for(const m of Object.values(F.hof||{}).concat(Object.values(F.gov||{}),F.dyn.kids,F.dyn.kin))if(m)delete m.pe;loadGame(a);closeModal();T.err=[];for(let i=0;i<4;i++)runde(true);o.alt=S.pe?Object.keys(S.pe.L).length:0;o.err=[...new Set(T.err)].slice(0,3);return o;});
 ok('Speichern und Laden behält Personen, Wünsche, Makel',r.laden,r);ok('Alter Spielstand ohne Daten läuft und bekommt Personen',r.alt>0&&r.alt<=6&&!r.err.length,r);
 r=await p.evaluate(async()=>{saat(4);const f=await aufbau(0,'rom'),o={};const A=S.armies.filter(a=>a.f===f&&a.gen&&a.gen.pe);
   const a=A[0],n=a.gen.n;a.units.length=1;const c0=(S.chron||[]).length;applyLoss(a,5);removeEmpty();S.turn++;peRunde();o.schlacht=(S.chron||[]).slice(c0).map(x=>x.txt).filter(t=>t.includes(n));
   const q=person('off');q.obj.pe.a=80;q.obj.pe.warn=null;const c1=S.chron.length,n2=q.n;S.turn++;peRunde();o.warn=S.log.some(x=>x.t.includes(n2)&&/kränkelt/.test(x.t))&&!!peFinde(q.obj.pe.id);const r0=Math.random;Math.random=()=>0;for(let i=0;i<6;i++){S.turn++;peRunde();}Math.random=r0;o.alter=S.chron.slice(c1).map(x=>x.txt).filter(t=>t.includes(n2));
   o.n=peListe().length;return o;});
 ok('Tod in der Schlacht: ein Satz im Buch',r.schlacht.length===1&&/Schlacht/.test(r.schlacht[0]),r.schlacht);ok('Tod durch Alter: erst Vorwarnung, dann ein Satz im Buch',r.warn&&r.alter.length===1&&/alt geworden/.test(r.alter[0]),r);
}
if(TEIL.includes('antwort')){
 let r=await p.evaluate(async()=>{saat(5);await aufbau(0,'rom');const f=S.player,basis=stand(),out={bad:[],n:0};const neu=()=>{loadGame(JSON.parse(JSON.stringify(basis)));closeModal();peFrisch();};
   for(const rolle of['gen','off','gov','fam'])for(const[k,key]of PE_WR[rolle].map(w=>['w',w]).concat(Object.keys(PE_M).map(m=>['m',m])))for(const art of['erf','ver','abl']){neu();const x=person(rolle);if(k==='w'){x.obj.pe.w=key;x.obj.pe.x=key==='rache'?rivals(f).find(y=>alive(y)&&y!=='horde'):null;}else x.obj.pe.m=key;
     const sz=peSzene(x,k,key);if(!sz){out.bad.push('keine Szene '+rolle+' '+key);continue;}const E=peEreignis(x,sz),o=E.opts[{erf:0,ver:1,abl:2}[art]],t=E.title()+E.text()+E.opts.map(o=>o.label+o.desc()+(o.cost?o.cost():'')).join();
     if(/undefined|NaN|\[object|[{}]|null/.test(t))out.bad.push(sz.id+' '+t.slice(0,160));try{o.fx(f,{});}catch(e){out.bad.push(sz.id+' '+art+' '+e.message);}const q=x.obj.pe;out.n++;
     if(art==='erf'&&q.st!=='treu')out.bad.push('nicht treu '+sz.id);if(art==='ver'&&(q.vt!==1||q.st))out.bad.push('vertröstet '+sz.id);if(art==='abl'&&(q.st||!S.mods.some(m=>m.k==='order'&&m.v<0&&m.label===x.n)))out.bad.push('abgelehnt '+sz.id);}
   return out;});
 ok('Alle Antworten je Rolle, Wunsch und Makel: Text, Folge, Wirkung',r.n>100&&!r.bad.length,[r.n,r.bad.slice(0,6)]);
 r=await p.evaluate(async()=>{saat(6);await aufbau(0,'rom');const f=S.player,o={},basis=stand();const neu=()=>{loadGame(JSON.parse(JSON.stringify(basis)));closeModal();peFrisch();};
   for(const rolle of['gen','off','gov','fam']){neu();let x=person(rolle);const id=x.obj.pe.id,n=x.n,sz=()=>peSzene(x,'w',x.obj.pe.w);
     peEreignis(x,sz()).opts[1].fx(f,{});const F=peFolge(x,sz()).ver;peEreignis(x,sz()).opts[1].fx(f,{});const riv=x.obj.pe.st==='rival',warn=/wird dein Rivale/.test(F);
     const s=peSzene(x,'r'),E=peEreignis(x,s),vor=E.opts[2].desc();E.opts[2].fx(f,{});const bleibt=!!peFinde(id),c0=(S.chron||[]).length;for(let i=0;i<3;i++){S.turn++;peRunde();}
     o[rolle]={warn,riv,vor,bleibt,weg:!peFinde(id),buch:(S.chron||[]).slice(c0).filter(c=>c.txt.includes(n)).map(c=>c.txt)};}
   neu();{const x=person('gen'),n=x.n,c0=(S.chron||[]).length;x.obj.pe.st='treu';x.obj.pe.seit=S.turn-40;x.obj.pe.nx=S.turn;S.pe.q=null;const L=peListe();for(const y of L)if(y.obj!==x.obj)y.obj.pe.nx=S.turn+99;pePlan();o.ehrSz=S.pe.q&&S.pe.q.sz;const E=peEreignis(x,PE_SZ.find(z=>z.id===S.pe.q.sz));E.opts[0].fx(f,{});o.ehr=(S.chron||[]).slice(c0).filter(c=>c.txt.includes(n)).map(c=>c.txt);o.neuerFeldherr=x.ort.gen.n!==n||x.ort.gen!==x.obj;}
   return o;});
 for(const k of['gen','off','gov','fam'])ok(`${k}: zweimal vertröstet = Rivale (angekündigt), Bruch erst nach 3 Runden mit Satz im Buch`,r[k].warn&&r[k].riv&&/In 3 Runden/.test(r[k].vor)&&r[k].bleibt&&r[k].weg&&r[k].buch.some(t=>/losgesagt/.test(t)),r[k]);
 ok('Treu und lange im Dienst: Ehrung beendet den Weg mit Satz im Buch',/^ehr/.test(r.ehrSz)&&r.ehr.some(t=>/Ehren/.test(t))&&r.neuerFeldherr,r);
 r=await p.evaluate(async()=>{saat(7);await aufbau(0,'rom');const f=S.player,o={};const x=person('gen'),a=x.ort,G=x.obj;fhMig(G);
   const gefahr=()=>{G.hon=2;G.loy=5;G.amb=90;G.fam=0;G.pcd=null;G.pw=null;while(a.units.length<6)a.units.push(newUnit(f,'spear'));const fern=provsOf(f).concat([...Array(S.prov.length).keys()]).find(i=>{const v=a.p;a.p=i;const d=fhDist(a);a.p=v;return d>=2&&isAct(i);});a.p=fern;S.prov[fern][OWN()]=f;};
   gefahr();S.pk2={q:[]};S.pe.t=S.turn-3;fhRound();o.gesperrt=G.pw==null&&!S.pk2.q.length&&!S.pe.q;S.turn+=8;gefahr();fhRound();o.frei={pw:G.pw!=null,fenster:S.pk2.q.filter(q=>q.aid===a.id).length,sz:S.pe.q&&S.pe.q.sz};
   let n=0;const se=showEvent;showEvent=(E,c,next)=>{n++;o.opts=E.opts.length;o.eb=E.eb;E.opts[0].fx(f,c);next();};peZeig(()=>{});showEvent=se;o.n=n;o.nach={pw:G.pw,st:G.pe.st};return o;});
 ok('Ehrgeiz eines ausgewählten Feldherrn: nur bei freiem Takt, ein Fenster statt zwei, drei Antworten',r.gesperrt&&r.frei.pw&&!r.frei.fenster&&/^put/.test(r.frei.sz)&&r.n===1&&r.opts===3&&r.nach.pw==null&&r.nach.st==='treu',r);
 r=await p.evaluate(async()=>{saat(8);await aufbau(0,'rom');const x=person('off'),o={};x.obj.t='ehrgeizig';const r0=Math.random;Math.random=()=>0.001;hofRound(S.player);Math.random=r0;o.bleibt=S.fac[S.player].hof[x.ort]===x.obj;
   const pi=peOrt(x);x.obj.pe.m='grausam';x.obj.pe.mz=0;peFrisch();const v=provOrder(pi);PE_AN=false;peFrisch();const v0=provOrder(pi);o.teil=orderParts(pi).some(p=>p[0].includes(x.n));o.aus=[peZeile(x.obj),peAn()];PE_AN=true;peFrisch();o.wirk=Math.round((v-v0)*10)/10;
   S.mp={humans:['rom']};o.mp=peAn();S.mp=null;S.scen={id:'hannibal',flags:{}};o.sc=peAn();S.scen=null;const ki=PLAYABLE.find(f=>f!==S.player&&alive(f));o.ki=Object.values(S.fac[ki].hof||{}).some(m=>m&&m.pe);return o;});
 ok('Kleine sichtbare Wirkung in der Stadt; Schalter, Mehrspieler, Geschichten ohne Personen; KI unberührt',r.bleibt&&r.wirk<0&&r.wirk>=-1.5&&!r.teil&&r.aus[0]===''&&!r.aus[1]&&!r.mp&&!r.sc&&!r.ki,r);
}
if(TEIL.includes('szenen')){
 const WELTEN=[[0,'rom'],[0,'athen'],[0,'karthago'],[0,'arverner']];
 const r=await p.evaluate(async(WELTEN)=>{await loadWorlds();const out={n:PE_SZ.length,bad:[],gesehen:new Set(),kult:new Set(),ohne:[],bild:[]};
   const L=WELTEN.slice();for(let e=1;e<5;e++){const seen=new Set();for(const x of WORLDS_IDX[e].facs.map(x=>x.f)){L.push([e,x]);if(L.filter(q=>q[0]===e).length>=14)break;}}
   for(const[e,f]of L){try{await aufbau(e,f);}catch(x){out.bad.push(e+' '+f+' '+x.message);continue;}const g=peGrp(S.player);out.kult.add(e+':'+g);
     for(const x of peListe()){x.obj.pe.x=rivals(S.player).find(y=>alive(y)&&y!=='horde');const komb=PE_WR[x.rolle].map(w=>['w',w]).concat(Object.keys(PE_M).map(m=>['m',m]),[['r'],['e']],x.rolle==='gen'?[['p']]:[]);
       for(const[k,key]of komb){if(!peSzene(x,k,key))out.ohne.push([e,g,x.rolle,k,key].join(' '));}
       for(const sz of PE_SZ){if(sz.ro&&!sz.ro.includes(x.rolle)||sz.g&&!sz.g.includes(g)||sz.ep&&(ep()<sz.ep[0]||ep()>sz.ep[1])||sz.k==='p'&&x.rolle!=='gen'||sz.k==='w'&&!PE_WR[x.rolle].includes(sz.key))continue;out.gesehen.add(sz.id);
         const E=peEreignis(x,sz),txt=[E.eb,E.title(),E.text(),...E.opts.map(o=>o.label+' '+o.desc())].join(' | ');if(/undefined|NaN|\[object|[{}]|null|–|—/.test(txt))out.bad.push(sz.id+' '+txt.slice(0,200));
         const bi=peBild(sz);if(!IMGLIB[bi])out.bild.push(e+' '+g+' '+sz.id+' '+bi);}}}
   out.gesehen=out.gesehen.size;out.kult=[...out.kult];out.ohne=[...new Set(out.ohne)];return out;},WELTEN);
 ok('Mindestens 30 Szenen, alle in passenden Welten erzeugbar, Texte sauber',r.n>=30&&r.gesehen>=r.n-3&&!r.bad.length,[r.n,r.gesehen,r.bad.slice(0,5)]);ok('Jede Kultur und Epoche hat zu jedem Wunsch und Makel eine Szene',!r.ohne.length&&r.kult.length>=15,[r.kult.length,r.ohne.slice(0,8)]);ok('Jedes Szenenbild ist vorhanden',!r.bild.length,r.bild.slice(0,8));console.log('INFO Kulturen',r.kult.join(' '));
}
if(TEIL.includes('takt')){
 let rivN=0;for(const[s,wahl]of[[11,0],[12,1],[14,1],[13,2]]){const r=await p.evaluate(async([s,wahl])=>{saat(s);await aufbau(0,'rom');S.pe=null;T.ev=[];T.err=[];const PLOG=[];if(!window.peAntwort0)window.peAntwort0=peAntwort;peAntwort=function(p,sz,art){const m=peAntwort0(p,sz,art),q=p.obj.pe;PLOG.push([S.turn,sz.id,q.id,art[0],q.vt,q.st].join(':'));return m;};window.WAHL=(E,L)=>/^pe_/.test(E.id)?L.find(x=>x[1]===wahl)||L[L.length-1]:L[Math.floor(Math.random()*L.length)];
     const eig=()=>{const f=S.player;S.fac[f].gold=Math.max(S.fac[f].gold,2000);if(S.turn%15===0){aiHof(f);const c=capitalOf(f);if(c!=null){const reg=PROV_DEF[c].reg;if(REG[reg]&&!govOf(f,reg))govsOf(f)[reg]=govCands(f,reg)[0];}}};
     let max=0,i=0;for(;i<120;i++){eig();if(!runde(true))break;max=Math.max(max,Object.keys((S.pe||{}).L||{}).length);}window.WAHL=null;
     const E=T.ev.filter(x=>/^(pe|ke)_/.test(x.id)),luecke=E.slice(1).map((x,j)=>x.run-E[j].run);return{runden:i,pe:E.filter(x=>/^pe_/.test(x.id)).length,ke:E.filter(x=>/^ke_/.test(x.id)).length,min:Math.min(...luecke),max,verschieden:new Set(E.map(x=>x.id)).size,folge:PLOG.join(' '),rival:T.ev.filter(x=>/^pe_riv/.test(x.id)).length,buch:(S.pe&&S.pe.buch||[]).map(x=>x.art),err:[...new Set(T.err)].slice(0,3)};},[s,wahl]);
   ok(`Takt, Antwort ${['erfüllen','vertrösten','ablehnen'][wahl]}: höchstens eine Entscheidung je 10 Runden, Personen und Ketten zusammen`,r.min>=10&&r.pe>=2&&r.max<=6&&!r.err.length,r);if(wahl===1)rivN+=r.rival;}   // ein Rivale kann vor seiner Szene fallen: über zwei Läufe muss mindestens eine kommen
 ok('Vertrösten führt zur Rivalen-Szene (zwei Läufe zusammen)',rivN>=1,rivN);
}
if(TEIL.includes('bild')){
 await p.evaluate(()=>{showEvent=ECHT.showEvent;showModal=ECHT.showModal;window.requestAnimationFrame=ECHT.raf;refresh=ECHT.refresh;refreshOwnership=ECHT.refreshOwnership;});
 const sicht=()=>p.evaluate(()=>{const d=$('#dialog'),B=[...d.querySelectorAll('.evopt')],k=d.querySelector('.pekopf img');return{n:B.length,unten:B.length?Math.round(Math.max(...B.map(b=>b.getBoundingClientRect().bottom))):0,h:innerHeight,scroll:d.scrollHeight-d.clientHeight,kopf:!!k&&k.naturalWidth>0,quer:d.scrollWidth-d.clientWidth};});
 const ohneFilm=async()=>{for(let k=0;k<4;k++){const da=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Überspringen/.test(b.textContent)&&b.getBoundingClientRect().width);if(b){b.click();return 1;}return 0;});if(!da)break;await p.waitForTimeout(1500);}};
 let i=0;for(const[e,f,rolle,k,key]of[[0,'rom','gen','w','kommando'],[0,'rom','fam','w','heirat'],[3,'ming','off','w','amt'],[2,null,'gov','m','schuld']]){
  await p.setViewportSize({width:1180,height:820});
  const t=await p.evaluate(async([e,f,rolle,k,key])=>{saat(20);await loadWorlds();if(!f)f=WORLDS_IDX[e].facs[0].f;await aufbau(e,f);closeModal();const x=person(rolle)||peListe()[0];if(k==='w')x.obj.pe.w=key;else x.obj.pe.m=key;const sz=peSzene(x,k,key);S.pe.q={id:x.obj.pe.id,sz:sz.id};S.pe.t=-99;T.zeig=()=>{closeModal();showEvent(peEreignis(x,sz),{},()=>{});peDialog(x);};peZeig(()=>{});return sz.id;},[e,f,rolle,k,key]);
  i++;for(const[w,h]of[[1180,820],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(2500);await ohneFilm();await p.evaluate(()=>T.zeig());await p.waitForTimeout(3500);await ohneFilm();const r=await sicht();ok(`Szene ${t} ${w}x${h}: Porträt und drei Antworten sichtbar`,r.n===3&&r.kopf&&r.unten<=r.h&&r.quer<=0,r);await p.screenshot({path:`/tmp/bild_pe${i}_${w}.png`});}}
 await p.setViewportSize({width:1180,height:820});await p.evaluate(async()=>{closeModal();saat(21);await aufbau(0,'rom');closeModal();refresh();});await p.waitForTimeout(3000);await ohneFilm();await p.evaluate(()=>openHof('gen'));await p.waitForTimeout(5000);await ohneFilm();await p.screenshot({path:'/tmp/bild_pe_feldherren.png'});
 await p.evaluate(()=>{openHof('gov');});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/bild_pe_statthalter.png'});await p.evaluate(()=>{PE_AN=false;openHof('gov');});await p.waitForTimeout(2000);await p.screenshot({path:'/tmp/bild_pe_statthalter_ohne.png'});
}
ok('keine Fehler',!err.length,err.slice(0,5));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
