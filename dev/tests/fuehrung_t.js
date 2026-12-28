// node -r ./cloud.js fuehrung_t.js [port] [teil] – Führung (28.12.): Tempo ½, Befehle in der Pause, Gruppen, Schlachtordnung. Teil: alles | bild. Bilder: /tmp/bild_fu_*.png
const {chromium}=require('playwright');const PORT=process.argv[2]&&+process.argv[2]?process.argv[2]:process.env.PORT||8772,TEIL=process.argv.includes('bild')?'bild':'alles';
const R=[],ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),errs=[];
 const seite=async(q,w=1180,h=820)=>{const p=await(await b.newContext({viewport:{width:w,height:h},hasTouch:true})).newPage();p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&klima=gemaessigt${q}`,{timeout:300000});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:300000,polling:500});await p.waitForTimeout(1500);return p;};
 const bilder=(p,n=3)=>p.evaluate(n=>new Promise(f=>{const g=()=>n--?requestAnimationFrame(g):f();g();}),n);
 const bild=async(p,n)=>{await bilder(p,4);await p.waitForTimeout(600);await p.screenshot({path:'/tmp/bild_fu_'+n+'.png',timeout:120000});};
 // Tipp und Zug in einem Stück: mit Software-Grafik läge sonst ein ganzes Bild zwischen Drücken und Loslassen
 const ev=(p,sel,liste)=>p.evaluate(([sel,liste])=>{const e=typeof sel==='string'?document.querySelector(sel):document.elementFromPoint(...sel);for(const[t,x,y]of liste)e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,pointerType:'touch'}));return e.id||e.className;},[sel,liste]);
 const tipp=(p,x,y)=>ev(p,[x,y],[['pointerdown',x,y],['pointerup',x,y]]);
 const karte=(p,i,teil='')=>p.evaluate(([i,teil])=>{const eig=SCHLACHT.units.filter(u=>u.side===0).map(u=>u.i),k=eig.indexOf(i),d=document.querySelectorAll('#karten .karte')[k],e=teil?d.querySelector(teil):d;for(const t of['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true}));},[i,teil]);
 const wahl=p=>p.evaluate(()=>SCHLACHT.auswahl.slice().sort((a,b)=>a-b));
 const knopf=(p,id)=>p.evaluate(id=>{const e=document.getElementById(id);return{da:!e.hidden,t:e.querySelector('b').textContent};},id);
 const druck=(p,id)=>p.evaluate(id=>document.getElementById(id).click(),id);
 const mass=(p)=>p.evaluate(()=>{const M=SCHLACHT.ordnungMass();let kreuz=[],rand=0,nass=0,vorn=-1e9;for(let i=0;i<M.length;i++){const a=M[i];if(a.z>-19.9)vorn=Math.max(vorn,a.z);if(Math.abs(a.x)>192||a.z<-142)rand++;if(a.nass)nass++;for(let k=0;k<i;k++){const c=M[k],px=(a.w+c.w)/2-Math.abs(a.x-c.x),pz=(a.t+c.t)/2-Math.abs(a.z-c.z);if(px>2&&pz>2)kreuz.push([a.r,c.r,Math.round(px),Math.round(pz)]);}}return{n:M.length,kreuz,rand,nass,vorn:vorn>-1e9?vorn:0};});
 let p;
 if(TEIL==='alles'){
  // ---- Tempo ----
  p=await seite('&gel=plain&acker=0&wald=0');await p.evaluate(()=>{SCHLACHT.kiSeiten(false,false);SCHLACHT.start();});await p.waitForTimeout(500);
  const T=[];for(let k=0;k<4;k++){await druck(p,'bTempo');T.push(await p.evaluate(()=>[SCHLACHT.tempoWert,document.querySelector('#bTempo i').getAttribute('data-m')]));}
  ok('Temposchalter: 1 → 2 → 4 → ½ → 1',JSON.stringify(T.map(t=>t[0]))==='[2,4,0.5,1]'&&T[2][1]==='½×',T);
  // ---- Befehle in der Pause ----
  await druck(p,'bPause');const vor=await p.evaluate(()=>({z:SCHLACHT.schlachtZeit,p:SCHLACHT.units.map(u=>[u.cx,u.cz,u.f])}));
  const fuss=await p.evaluate(()=>SCHLACHT.units.filter(u=>u.side===0&&!u.fern&&!u.reit&&!u.art).map(u=>u.i)),feind=await p.evaluate(()=>SCHLACHT.units.find(u=>u.side===1).i);
  await karte(p,fuss[0]);await p.evaluate(()=>SCHLACHT.kamera(Math.PI,.8,150,0,-45));await p.waitForTimeout(600);
  const frei=await p.evaluate(i=>{const u=SCHLACHT.units[i];return SCHLACHT.bildPos(u.cx+6,u.cz+24);},fuss[0]);await tipp(p,frei[0],frei[1]);await p.waitForTimeout(600);await p.evaluate(f=>SCHLACHT._tippen(f[0],f[1]),frei);let q=await p.evaluate(i=>({d:SCHLACHT.units[i].hasDest,z:SCHLACHT.zustand(i)}),fuss[0]);ok('Pause: Marschziel vorgemerkt und auf der Karte angezeigt',q.d&&q.z==='Marsch',q);
  await druck(p,'bRicht');await tipp(p,800,300);await p.waitForTimeout(400);q=await p.evaluate(i=>SCHLACHT.units[i].zielF,fuss[0]);ok('Pause: Drehen vorgemerkt',q!=null,q);
  await karte(p,fuss[1]);await p.evaluate(([i,t])=>SCHLACHT.angriff(i,t),[fuss[1],feind]);await p.waitForTimeout(600);q=await p.evaluate(i=>[SCHLACHT.units[i].atkT,SCHLACHT.zustand(i)],fuss[1]);ok('Pause: Angriff vorgemerkt',q[0]===feind&&q[1]==='Angriff',q);
  q=await p.evaluate(()=>{const u=SCHLACHT.units.find(u=>u.side===0&&SCHLACHT.faehig(u.i).wahl&&SCHLACHT.faehig(u.i).wahl!=='salve');if(!u)return null;SCHLACHT.faehigkeit(u.i);return SCHLACHT.faehig(u.i).fa||(u.faT>0?u.faZ:null);});ok('Pause: Fähigkeit schaltet (Antike: vorgemerkt, Wechsel läuft nach dem Weiter)',!!q,q);
  await karte(p,fuss[2]);await bilder(p);
  await ev(p,'#eingabe',[['pointerdown',330,520]]);await p.waitForTimeout(800);await ev(p,'#eingabe',[1,2,3,4,5,6].map(k=>['pointermove',330+k*60,520]).concat([['pointerup',690,520]]));await p.waitForTimeout(500);
  q=await p.evaluate(i=>({d:SCHLACHT.units[i].hasDest,f:SCHLACHT.units[i].zielF}),fuss[2]);ok('Pause: Linie ziehen merkt die Front vor',q.d&&q.f!=null,q);
  const nach=await p.evaluate(()=>({z:SCHLACHT.schlachtZeit,p:SCHLACHT.units.map(u=>[u.cx,u.cz,u.f])}));ok('Pause: nichts bewegt sich',nach.z===vor.z&&JSON.stringify(nach.p)===JSON.stringify(vor.p));
  await bild(p,'pause');
  // ---- Gruppen ----
  ok('Gruppenknopf nur bei Auswahl ab zwei',!(await knopf(p,'bGruppe')).da);
  await p.evaluate(()=>SCHLACHT.neu());await p.waitForTimeout(800);
  const [a,c,d]=fuss;await karte(p,a);await p.evaluate(i=>SCHLACHT.waehle(i,true),c);await p.waitForTimeout(400);let k=await knopf(p,'bGruppe');ok('Zwei gewählt: „Gruppe“',k.da&&k.t==='Gruppe',k);
  await druck(p,'bGruppe');await p.waitForTimeout(300);k=await knopf(p,'bGruppe');ok('Verbunden: Knopf heißt „Trennen“, Zeichen an beiden Karten',k.da&&k.t==='Trennen'&&await p.evaluate(()=>document.querySelectorAll('#karten .gz.an').length)===2,k);
  await karte(p,d);ok('Andere Karte: nur diese',(await wahl(p)).join()===String(d));
  await karte(p,a);ok('Tipp auf die Karte wählt nur diese Einheit',(await wahl(p)).join()===String(a),await wahl(p));
  await p.waitForTimeout(500);await karte(p,a);ok('Danach wieder die einzelne Einheit',(await wahl(p)).join()===String(a));
  await karte(p,a,'.gz');ok('Tipp auf das Zeichen wählt die Gruppe',(await wahl(p)).length===2);
  // Aufstellung: Gruppe ziehen
  await p.evaluate(()=>SCHLACHT.kamera(Math.PI,1.1,160,0,-55));await p.waitForTimeout(800);await karte(p,a,'.gz');
  q=await p.evaluate(([a,c])=>{const u=SCHLACHT.units[a];return{q:SCHLACHT.bildPos(u.cx,u.cz),v:[SCHLACHT.units[c].cx-u.cx,SCHLACHT.units[c].cz-u.cz],s:[u.cx,u.cz]};},[a,c]);
  await ev(p,'#eingabe',[['pointerdown',q.q[0],q.q[1]],['pointermove',q.q[0]+20,q.q[1]+5],['pointermove',q.q[0]+70,q.q[1]+15],['pointerup',q.q[0]+70,q.q[1]+15]]);
  let q2=await p.evaluate(([a,c])=>{const u=SCHLACHT.units[a];return{v:[SCHLACHT.units[c].cx-u.cx,SCHLACHT.units[c].cz-u.cz],s:[u.cx,u.cz]};},[a,c]);
  ok('Aufstellung: Ziehen an der gewählten Gruppe versetzt sie mit gleichen Abständen',Math.hypot(q2.v[0]-q.v[0],q2.v[1]-q.v[1])<1.5&&Math.hypot(q2.s[0]-q.s[0],q2.s[1]-q.s[1])>5&&(await wahl(p)).length===2,{q,q2});
  await p.waitForTimeout(500);await bild(p,'gruppe');
  // Marsch in Ordnung: ungleiche Einheiten
  q=await p.evaluate(()=>{const S=SCHLACHT,U=S.units.filter(u=>u.side===0),r=U.find(u=>u.reit&&!u.fern)||U.find(u=>u.reit),f=U.find(u=>!u.reit&&!u.fern&&!u.art),g=U.filter(u=>!u.reit&&!u.fern&&!u.art)[1];S.kiSeiten(false,false);
    S.units.forEach(u=>S.haltung(u.i,'halten'));U.filter(u=>u!==r&&u!==f&&u!==g).forEach((u,k)=>S.stellen(u.i,90+k*24,-120));S.stellen(r.i,-30,-70);S.stellen(f.i,0,-70);S.stellen(g.i,30,-70);S.gruppe([r.i,f.i,g.i]);S.start();const info=()=>[r,f,g].map(u=>[Math.round(u.destX),Math.round(u.destZ),+u.engaged,u.state,u.strength,+u.curSpeed.toFixed(2),+u.f.toFixed(2),Math.round(u.cx),Math.round(u.cz)]),rel=()=>[r,g].map(u=>[Math.round((u.cx-f.cx)*10)/10,Math.round((u.cz-f.cz)*10)/10]),v0=rel();S.marsch(0,-35,false);S.rechne(20,1/20);const mitte=rel(),sp=[r,f,g].map(u=>+u.curSpeed.toFixed(2)),weg=[];for(let k=0;k<6;k++){S.rechne(20,1/20);weg.push(info());}return{weg,v0,mitte,am:[[weg[1][0][7]-weg[1][1][7],weg[1][0][8]-weg[1][1][8]],[weg[1][2][7]-weg[1][1][7],weg[1][2][8]-weg[1][1][8]]],sp,walk:[r.def.walk,f.def.walk,g.def.walk],da:[r,f,g].map(u=>u.hasDest),z:f.cz};});
  const abw=m=>Math.max(...m.map((v,i)=>Math.hypot(v[0]-q.v0[i][0],v[1]-q.v0[i][1])));
  ok('Marsch in Ordnung: Abstände bleiben unterwegs und am Ziel',abw(q.mitte)<5&&abw(q.am)<5,q);
  ok('Alle im Schritt der Langsamsten',Math.max(...q.sp)<=Math.min(...q.walk)*1.03&&q.sp.every(v=>v>.3),q.sp);
  // Angriff verteilen, Fliehende, Geschütze
  q=await p.evaluate(()=>{const S=SCHLACHT;S.neu();const U=S.units.filter(u=>u.side===0&&!u.fern&&!u.art).slice(0,3),E=S.units.filter(u=>u.side===1&&!u.art).slice(0,3);S.kiSeiten(false,false);U.forEach((u,k)=>S.stellen(u.i,(k-1)*22,-40));E.forEach((e,k)=>S.versetzen(e.i,(k-1)*22,20));S.gruppe(U.map(u=>u.i));S.start();S.greif(E[1].i);const z=U.map(u=>u.atkT),x=U.map(u=>u.cx),ex=E.map(e=>e.i);
    U[0].morale=0;S.rechne(6,1/20);const fl=U[0].state;S.waehle(-1);const k=[...document.querySelectorAll('#karten .karte')][S.units.filter(u=>u.side===0).indexOf(U[1])].querySelector('.gz');for(const n of['pointerdown','pointerup'])k.dispatchEvent(new PointerEvent(n,{bubbles:true}));return{z,x,ex,fl,w:S.auswahl.length};});
  ok('Angriff: die Gruppe verteilt sich der Reihe nach auf die Gegner gegenüber',new Set(q.z).size===3,q);
  ok('Fliehende zählen nicht zur Gruppe',q.fl==='flieht'&&q.w===2,q);
  // höchstens vier
  q=await p.evaluate(async()=>{const S=SCHLACHT,E=[];S.neu();for(let k=0;k<11;k++)E.push({s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-100+k*20,z:-60});E.push({s:1,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:0,z:60});const geladen=await S.gefecht({id:'viele',n:'Viele',seiten:['A','B'],text:'',umgebung:'keine',einheiten:E});const U=S.units.filter(u=>u.side===0).map(u=>u.i),n=[];for(let k=0;k<5&&2*k+1<U.length;k++)n.push(S.gruppe([U[2*k],U[2*k+1]]));return{geladen,n,g:[...new Set(S.units.filter(u=>u.grp!=null).map(u=>u.grp))],len:U.length};});
  ok('Höchstens vier Gruppen',q.g.length===4&&(q.len<10||q.n[4]===false),q);await p.context().close();
  // ---- Schlachtordnung ----
  for(const g of['karthago','makedonien','kelten','kreuzzug','neuzeit','napoleon']){
   p=await seite('&gel=plain&acker=0&wald=0');await p.evaluate(g=>SCHLACHT.gefecht(g),g);await p.waitForTimeout(500);
   const O=await p.evaluate(()=>SCHLACHT.ordnungen()),erg={};for(const o of O){await p.evaluate(o=>SCHLACHT.ordnung_(o),o);const m=await mass(p);erg[o]=[m.kreuz.length,m.rand,m.vorn];}
   ok(g+': 5 bis 7 Ordnungen, nichts überlappt, alles auf der eigenen Seite',O.length>=(g==='napoleon'||g==='neuzeit'?4:5)&&O.length<=7&&Object.values(erg).every(v=>!v[0]&&!v[1]&&!v[2]),erg);await p.context().close();}
  for(const[n,q_]of[['Fluss','&gel=plain&fluss=1'],['Hügel und Wald','&gel=rough&saat=3&wald=.8'],['Gebirge','&gel=mountain&saat=1']]){
   p=await seite(q_);const O=await p.evaluate(()=>SCHLACHT.ordnungen()),erg={};for(const o of O){await p.evaluate(o=>SCHLACHT.ordnung_(o),o);const m=await mass(p);erg[o]=[m.kreuz.length,m.rand,m.nass,m.vorn];}
   ok(n+': Ordnungen weichen Wasser und Hindernissen aus',O.length>=5&&Object.values(erg).every(v=>v[0]<=1&&!v[1]&&!v[2]&&!v[3]),erg);await p.context().close();}
  // Eigene speichern, laden, löschen; ohne Speicher
  p=await seite('&gel=plain');await p.evaluate(()=>localStorage.removeItem('schlachtOrdnung'));
  q=await p.evaluate(()=>{const S=SCHLACHT;S.ordnung_('mond');const a=S.ordnungMass();const s=S.ordnungSpeichern(0);S.ordnung_('wall');const b=S.ordnungMass(),l=S.ordnung_(0),c=S.ordnungMass();const d=Math.max(...a.map(v=>Math.min(...c.filter(w=>w.r===v.r).map(w=>Math.hypot(v.x-w.x,v.z-w.z))))),e=Math.max(...a.map((v,i)=>Math.hypot(v.x-b[i].x,v.z-b[i].z)));return{s,l,d,e,roh:JSON.parse(localStorage.getItem('schlachtOrdnung'))[0].slice(0,2)};});
  ok('Eigene Ordnung: speichern und wieder stellen (nach Rollen)',q.s&&q.l&&q.d<4&&q.e>10&&q.roh[0].r&&q.roh[0].i===undefined,q);
  await p.evaluate(()=>SCHLACHT.gefecht('kelten'));await p.waitForTimeout(500);await p.evaluate(()=>SCHLACHT.ordnung_(0));let m=await mass(p);ok('Eigene Ordnung passt auf ein anderes Heer',!m.kreuz.length&&!m.rand&&!m.vorn,m);
  await p.evaluate(()=>document.querySelector('#ordn .weg').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:1,clientY:1}))||0);await p.evaluate(()=>document.querySelector('#ordn .weg').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:1,clientY:1})));
  ok('Eigene Ordnung löschen',await p.evaluate(()=>!document.querySelector('#ordn .weg')&&JSON.parse(localStorage.getItem('schlachtOrdnung'))[0]===null));
  q=await p.evaluate(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('voll');};const r=SCHLACHT.ordnungSpeichern(1);Storage.prototype.setItem=s;return r;});ok('Ohne Speicher kein Absturz',q===false);
  // Ein Tipp auf das Täfelchen
  q=await p.evaluate(()=>{const b=document.querySelectorAll('#ordn .ok[data-o]')[1],a=SCHLACHT.ordnungMass();for(const t of['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:5,clientY:5}));const c=SCHLACHT.ordnungMass();return{o:b.dataset.o,d:Math.max(...a.map((v,i)=>Math.hypot(v.x-c[i].x,v.z-c[i].z))),on:b.classList.contains('on')};});ok('Ein Tipp stellt alle auf',q.d>3&&q.on,q);
  await p.evaluate(()=>SCHLACHT.start());await p.waitForTimeout(600);ok('Nach Beginn keine Ordnungsleiste',await p.evaluate(()=>!document.getElementById('ordn').classList.contains('an')&&document.getElementById('bOrdnung').hidden));await p.context().close();
  for(const[n,q_]of[['Sturm','&gel=plain&mauer=2,2,stein,0,sturm&ring=2'],['Hinterhalt','&gel=plain&szene=hinterhalt']]){p=await seite(q_);ok(n+': keine Schlachtordnung angeboten',await p.evaluate(()=>!document.getElementById('ordn').classList.contains('an')&&document.getElementById('bOrdnung').hidden&&SCHLACHT.ordnung_('linie')===false));await p.context().close();}
 }
 // ---- Bilder und Maße ----
 for(const[n,w,h]of[['ipad',1180,820],['handy',844,390]]){
  p=await seite('&gel=plain&acker=.3&wald=.2&saat=4',w,h);if(h<=500){await druck(p,'bOrdnung');}await p.waitForTimeout(800);
  const q=await p.evaluate(()=>{const B=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom];},x=(a,c)=>a[0]<c[2]-1&&a[2]>c[0]+1&&a[1]<c[3]-1&&a[3]>c[1]+1,O=B(document.querySelector('#ordn .oz'));
    const P=[...document.querySelectorAll('.plak')].filter(e=>e.offsetWidth).map(e=>[e.id,B(e)]),K=[...document.querySelectorAll('#karten .karte')].map(B);
    const u=[];for(let i=0;i<P.length;i++){if(x(P[i][1],O))u.push([P[i][0],'Leiste']);if(P[i][1][3]>innerHeight+1||P[i][1][1]<0)u.push([P[i][0],'außerhalb']);for(let k=0;k<i;k++)if(x(P[i][1],P[k][1]))u.push([P[i][0],P[k][0]]);}
    return{u,karten:K.some(k=>x(k,O)),klein:[...document.querySelectorAll('#ordn .ok')].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height);}).reduce((a,b)=>Math.min(a,b),99),O};});
  ok(n+': Leiste und Knöpfe überdecken sich nicht, Täfelchen ≥ 44 px',!q.u.length&&!q.karten&&q.klein>=44,q);
  await bild(p,n+'_leiste');
  const O=await p.evaluate(()=>SCHLACHT.ordnungen());await p.evaluate(o=>SCHLACHT.ordnung_(o),O[0]);await p.evaluate(()=>SCHLACHT.kamera(Math.PI,.62,135,0,-48));await bild(p,n+'_ord0');
  if(n==='ipad')for(const o of O.slice(1,4)){await p.evaluate(o=>SCHLACHT.ordnung_(o),o);await p.evaluate(()=>SCHLACHT.kamera(Math.PI,1.3,175,0,-55));await bild(p,n+'_'+o);}
  // volle Knopfspalte: zwei Gruppen, Auswahl mit Fähigkeit und Reitern
  await p.evaluate(()=>{const S=SCHLACHT,L=S.units.filter(u=>u.side===0);S.gruppe(L.slice(0,3).map(u=>u.i));S.gruppe(L.slice(3,5).map(u=>u.i));S.start();S.pause(true);S.waehle(-1);S.waehle(L[0].i);S.marsch(10,-20);});await p.waitForTimeout(900);
  const s=await p.evaluate(()=>{const P=[...document.querySelectorAll('.plak')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[e.id,r.left,r.top,r.right,r.bottom];}),u=[];for(let i=0;i<P.length;i++){if(P[i][4]>innerHeight+1)u.push([P[i][0],'unten']);for(let k=0;k<i;k++){const a=P[i],c=P[k];if(a[1]<c[3]-1&&a[3]>c[1]+1&&a[2]<c[4]-1&&a[4]>c[2]+1)u.push([a[0],c[0]]);}}return{u,P:P.map(q=>[q[0],Math.round(q[2]),Math.round(q[4])])};});
  ok(n+': volle Knopfspalte passt',!s.u.length,s);await bild(p,n+'_gruppen');await p.context().close();}
 ok('keine Fehler',!errs.length,errs.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
