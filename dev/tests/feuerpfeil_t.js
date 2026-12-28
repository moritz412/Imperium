// Feuerpfeile (28.12.). Aufruf: node -r ./cloud.js feuerpfeil_t.js [test|sturm|bild|mess <schwert|phalanx|reiter|elefant>]
// Messung (12 Saaten): ein Bogenschützen-Trupp gegen ein stehendes Ziel auf 60 m. "beschuss" = 120 s Pfeile; "angriff" = 60 s Vorbeschuss (ohne / normal / feuer), dann greifen Hastati aus 45 m an.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,MODUS=process.argv[2]||'test',ZIEL=process.argv[3]||'schwert',R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const u=(s,volk,kultur,rolle,epoche,x,z,extra)=>Object.assign({s,volk,kultur,rolle,epoche,x,z},extra);
const BOG={variante:'bogen'};
const G={id:'fp',n:'fp',seiten:['A','B'],text:'',einheiten:[
  u(0,'makedonien','griechisch','missile',0,0,-30,BOG), u(0,'rom','latein','sword',0,30,-60), u(0,'rom','latein','missile',0,-30,-60),
  u(0,'england','latein','missile',2,60,-60,{variante:'lang'}), u(0,'genua','latein','missile',2,-60,-60,{variante:'armbr'}), u(0,'mali','afrikanisch','missile',2,90,-60,{variante:'malibog'}),
  u(1,'rom','latein','sword',0,0,30), u(1,'makedonien','griechisch','spear',0,30,60,{variante:'phalanx'}), u(1,'rom','latein','cav',0,-30,60), u(1,'karthago','punisch','cav',0,60,60,{variante:'elef'}), u(1,'rom','latein','sword',0,-60,60)]};
const S0={id:'fps',n:'fps',seiten:['A','B'],text:'',einheiten:[
  u(0,'rom','latein','sword',0,0,-70), u(0,'makedonien','griechisch','missile',0,30,-70,BOG),
  u(1,'makedonien','griechisch','missile',0,-20,40,BOG), u(1,'makedonien','griechisch','missile',0,20,40,BOG), u(1,'rom','latein','sword',0,0,60),
  u(0,'makedonien','griechisch','missile',0,-30,-70,BOG), u(0,'rom','latein','sword',0,50,-70)]};
const NR={schwert:6,phalanx:7,reiter:8,elefant:9};
const STURM='niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&saat=5';
(async()=>{const b=await chromium.launch(),err=[];
const seite=async(q,g=G)=>{const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))err.push(m.text());});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:400000});
  await p.evaluate(g=>SCHLACHT.gefecht(g),g);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>0);await p.waitForTimeout(800);
  await p.evaluate(()=>{window.H={saat(s){let z=s*7919+17;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},
    neu(s){H.saat(s);if(SCHLACHT.phase!=='aufstellung')SCHLACHT.neu();},
    // nur die genannten Einheiten bleiben in der Mitte: [i,x,z]
    stell(L){const S=SCHLACHT,nutz=new Set(L.map(q=>q[0]));let a=0,c=0;S.kiSeiten(false,false);S.units.forEach(v=>{S.haltung(v.i,'halten');if(!nutz.has(v.i)){if(v.side===0)S.versetzen(v.i,-170,-120+30*a++);else S.versetzen(v.i,170,-120+30*c++);}});for(const[i,x,z]of L){S.versetzen(i,x,z);S.units[i].f=S.units[i].side?Math.PI:0;}},
    bis(t){const S=SCHLACHT;while(S.phase==='schlacht'&&S.schlachtZeit<t)S.rechne(.5,1/20);},
    weg(i){for(const id of[...SCHLACHT.units[i].occ])if(id>=0)SCHLACHT.stirb(id);},
    aussen(q,m){const c=SCHLACHT._ri,x=q.x,z=q.z!=null?q.z:0,dx=x-c.cx,dz=z-c.cz,l=Math.hypot(dx,dz)||1;return[x+dx/l*m,z+dz/l*m];}};});
  return p;};
if(MODUS==='mess'){
  const p=await seite('niedrig'),T=NR[ZIEL],erg={};
  for(const[art,lauf]of[['normal','beschuss'],['feuer','beschuss'],['ohne','angriff'],['normal','angriff'],['feuer','angriff']]){const L=[];
    for(let s=1;s<=12;s++)L.push(await p.evaluate(([s,T,art,lauf])=>{const S=SCHLACHT;H.neu(s);H.stell(art==='ohne'?[[T,0,30],[1,0,-110]]:[[0,0,-30],[T,0,30],[1,0,-110]]);S.start();if(art==='feuer')S.faehigkeit(0,'feuerpfeil');if(art!=='ohne')S.angriff(0,T);
        const v=S.units[T],np=v.np,o={},fl=()=>v.state==='flieht'||v.state==='geflohen'||v.strength<=0?1:0;
        if(lauf==='beschuss'){for(const t of[10,30,60,90,120]){H.bis(t);o['m'+t]=+v.morale.toFixed(1);o['t'+t]=np-v.strength;o['f'+t]=fl();}}
        else{H.bis(60);o.moralVorher=+v.morale.toFixed(1);o.toteVorher=np-v.strength;o.geflohenVorher=fl();const w=S.units[1];S.versetzen(1,v.cx,v.cz-45);S.angriff(1,T);const eigen=w.strength;let f=0,nk=0;
          for(let t=61;t<=200&&S.phase==='schlacht';t++){H.bis(t);if(!nk&&v.engaged)nk=t-60;if(fl()){f=t-60;break;}if(w.state==='flieht')break;}Object.assign(o,{flucht:f?1:0,nach:f,kontakt:nk,toteNahkampf:np-v.strength-o.toteVorher,eigeneTote:eigen-w.strength});}
        return o;},[s,T,art,lauf]));
    const m={};for(const k in L[0])m[k]=+(L.reduce((n,x)=>n+x[k],0)/L.length).toFixed(1);if(lauf==='angriff'){const f=L.filter(x=>x.flucht);m.nach=f.length?+(f.reduce((n,x)=>n+x.nach,0)/f.length).toFixed(1):0;}
    erg[art+'_'+lauf]=m;console.log('MESS '+ZIEL+' '+art+' '+lauf+' '+JSON.stringify(m));}
  const n=erg.normal_beschuss,f=erg.feuer_beschuss;
  console.log('MESS '+ZIEL+' Tote Anteil feuer/normal nach 60/90/120 s '+[60,90,120].map(t=>n['t'+t]?(f['t'+t]/n['t'+t]).toFixed(2):'-').join(' '));
  if(ZIEL==='elefant')ok('elefant: Feuerpfeile zermürben nach 30 s mehr',f.m30<n.m30,[n.m30,f.m30]);else{ok(ZIEL+': Feuerpfeile töten weniger, aber nicht null',(n.t60>f.t60||n.t60<1)&&(f.t120>0||n.t60<1),{t60:[n.t60,f.t60],t90:[n.t90,f.t90],t120:[n.t120,f.t120]});ok(ZIEL+': Feuerpfeile zermürben nach 60 s mehr',f.m60<n.m60||ZIEL==='phalanx',[n.m60,f.m60]);}ok(ZIEL+': keine Flucht in 30 s allein durch Feuerpfeile',f.f30===0,[f.f30]);
}else if(MODUS==='bild'){
  for(const[n,q]of[['tag','mittel&gel=plain&saat=4'],['abend','mittel&gel=plain&saat=5'],['nacht','mittel&gel=plain&saat=4&nacht=0']]){
    const p=await seite(q);await p.evaluate(()=>{const S=SCHLACHT;H.saat(3);H.stell([[0,0,-32],[6,0,26]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);
      for(let k=0;k<900&&!(S.geschosse.fliegend>=20&&S.schlachtZeit>10);k++)S.rechne(.05,1/20);S.rechne(.9,1/30);S.pause(true);});   // Spielkamera unverändert
    await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/bild_fp_salve_${n}.png`,timeout:120000});
    await p.evaluate(()=>{const S=SCHLACHT;S.pause(false);S.rechne(1.6,1/30);S.pause(true);});await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_fp_einschlag_${n}.png`,timeout:120000});await p.close();}
  const p=await seite(STURM.replace('niedrig','mittel'),S0);
  await p.evaluate(()=>{const S=SCHLACHT;H.saat(3);S.kiSeiten(false,true);S.start();const tor=S._wa.L.find(q=>!q.k);S._stB(0,tor);S.rechne(8,1/20);});await p.waitForTimeout(3000);await p.evaluate(()=>{const S=SCHLACHT;for(let k=0;k<600&&S._wa.ram;k++)S.rechne(.5,1/20);S.rechne(1,1/30);S.pause(true);const m=S._wa.ramM;S.kamera(.6,.55,32,m.position.x,m.position.z);});
  await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/bild_fp_ramme.png',timeout:120000});
}else if(MODUS==='sturm'){
  let p=await seite(STURM,S0);
  // Turm an der Mauer (der Trupp startet 30 m davor, der Turm rollt langsam)
  const hin="S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S._wa.tow=true;const q=S._wa.L.filter(q=>q.k&&!q.bas)[3],a=H.aussen(q,30);S.versetzen(0,a[0],a[1]);S._stB(0,q);";
  let r=await p.evaluate(hin=>{const S=SCHLACHT;H.neu(5);H.weg(2);H.weg(3);eval(hin.replace(/const q=/,'var q=').replace(/,a=/,',a='));for(let k=0;k<600&&!S._wa.towQ;k++)S.rechne(1,1/20);return{da:!!S._wa.towQ,t:Math.round(S.schlachtZeit),d:Math.round(Math.hypot(S.units[0].cx-q.x,S.units[0].cz-(q.z||0))),str:S.units[0].strength};},hin);
  ok('Belagerungsturm erreicht die Mauer',r.da,r);
  await p.close();p=await seite(STURM,S0);
  // die Mauerschützen bleiben, wo sie stehen: Turm am nächsten Abschnitt; der Sturmtrupp fällt aus, sobald der Turm steht (sonst kämpfen die Schützen)
  r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(5);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S._wa.tow=true;const w=S.units[2],d=q=>Math.hypot(q.x-w.cx,q.z-w.cz),q=S._wa.L.filter(q=>q.k&&!q.bas).sort((a,b)=>d(a)-d(b))[0],a=H.aussen(q,30);S.versetzen(0,a[0],a[1]);S._stB(0,q);
    for(let k=0;k<600&&!S._wa.towQ;k++)S.rechne(1,1/20);const da=!!S._wa.towQ;H.weg(0);for(const i of[2,3])S.faehigkeit(i,'feuerpfeil');
    const t0=S.schlachtZeit,n=[2,3].map(i=>S.units[i].strength);for(let k=0;k<200&&S._wa.towQ;k++)S.rechne(1,1/20);return{da,weg:!S._wa.towQ,nachS:Math.round(S.schlachtZeit-t0),turm:S.geschosse.fpTurm||0,leiter:q.leiter,abstand:Math.round(d(q)),mun:[2,3].map(i=>S.units[i].mun),schuetzen:n};});
  ok('Turm an der Mauer brennt ab, Weg über ihn ist weg',r.da&&r.weg&&r.turm===1&&!r.leiter,r);
  // Leitern
  r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(7);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S._wa.tow=false;const q=S._wa.L.filter(q=>q.k&&!q.bas)[3];S._stB(0,q);
    for(const i of[2,3])S.faehigkeit(i,'feuerpfeil');const c=S._ri,dx=c.cx-q.x,dz=c.cz-(q.z||0),l=Math.hypot(dx,dz);for(const i of[2,3])S.versetzen(i,q.x+dx/l*14+(i-2.5)*8*dz/l,(q.z||0)+dz/l*14-(i-2.5)*8*dx/l);
    for(let k=0;k<300&&!q.leiter&&!S.geschosse.fpGeraet;k++){S.rechne(1,1/20);for(const i of[2,3])if(k%5===0)S.angriff(i,0);}return{brand:S.geschosse.fpGeraet||0,leiter:q.leiter,t:Math.round(S.schlachtZeit),str:S.units[0].strength};});
  ok('Leitern brennen',r.brand>0,r);
  // Dächer
  r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(8);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));H.weg(2);H.weg(3);S.start();const tor=S._wa.L.find(q=>!q.k);for(const i of[1,5]){const a=H.aussen(tor,30);S.versetzen(i,a[0]+(i-3)*5,a[1]);S.faehigkeit(i,'feuerpfeil');}
    const c=H.aussen(tor,-22);S.versetzen(4,c[0],c[1]);for(let k=0;k<150;k++){S.rechne(1,1/20);if(k%5===0){S.angriff(1,4);S.angriff(5,4);}}return{dach:S.geschosse.fpDach||0,mun:[S.units[1].mun,S.units[5].mun],fz:S.units[1].fZ};});
  ok('Dächer in der Stadt fangen Feuer',r.dach>0,r);
  // Holztor mit zwei Einheiten
  r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(6);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();H.weg(2);H.weg(3);const q=S._wa.L.find(q=>!q.k),h0=q.hp;
    for(const i of[1,5]){S.faehigkeit(i,'feuerpfeil');const a=H.aussen(q,45);S.versetzen(i,a[0]+(i-3)*5,a[1]);S._stB(i,q);S.versetzen(i,S.units[i].destX,S.units[i].destZ);}
    let t1=0,h=[];for(let k=1;k<=330&&!q.offen;k++){S.rechne(1,1/20);if(!t1&&q.hp<h0)t1=k;if(k%30===0)h.push(Math.round(q.hp));}return{h0:Math.round(h0),h:h,offen:q.offen,t:Math.round(S.schlachtZeit),ab:t1,mun:[S.units[1].mun,S.units[5].mun]};});
  ok('Holztor: zwei Einheiten brennen es in 3 bis 4 min ab',r.offen&&r.t>=175&&r.t<=250,r);
  await p.close();
  // Burg
  p=await seite('niedrig&gel=plain&klima=gemaessigt&burg=1&saat=5',S0);
  r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(9);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();const q=S._wa.L.find(q=>!q.k&&!q.wehr),ram0=S._wa.ram,befehl=S._stB(0,q);
    const w=[2,3].map(i=>!!S.units[i].wehr);for(const i of[2,3])S.faehigkeit(i,'feuerpfeil');const fp=[2,3].map(i=>!!S.units[i].fp);for(let k=0;k<300&&S._wa.ram&&!q.offen;k++){S.rechne(1,1/20);if(k%5===0)for(const i of[2,3])S.angriff(i,0);}
    return{burg:!!S._bu,q:!!q,ram0,befehl,ram:S._wa.ram,offen:q&&q.offen,wehr:w,fp,brand:S.geschosse.fpGeraet||0,t:Math.round(S.schlachtZeit),str:S.units[0].strength};});
  ok('Burg: Mauerschützen schalten Feuerpfeile, Rammbock brennt',r.burg&&r.fp.every(Boolean)&&r.ram0&&!r.ram,r);
  await p.close();
}else{
  let p=await seite('niedrig');
  const L=await p.evaluate(()=>SCHLACHT.units.map(v=>({i:v.i,pak:v.def.pakId,f:SCHLACHT.faehig(v.i).liste})));
  ok('Bogen, Langbogen, Armbrust: Feuerpfeile',[0,3,4].every(i=>L[i].f.join()==='feuerpfeil'),[0,3,4].map(i=>[L[i].pak,L[i].f]));
  ok('Schwert, Wurfspeer, Reiter, Phalanx, Elefant, Westafrika: nicht',[1,2,5,6,7,8,9].every(i=>!L[i].f.includes('feuerpfeil')),[1,2,5].map(i=>[L[i].pak,L[i].f]));
  await p.evaluate(()=>{H.saat(1);H.stell([[0,0,-30],[6,0,30]]);SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(2000);
  const kn=()=>p.evaluate(()=>{const e=document.querySelector('#bFaeh'),v=SCHLACHT.units[0];return{da:!e.hidden,t:e.textContent,an:e.classList.contains('an'),fp:!!v.fp,reich:v.fern.reich,streu:v.fern.streu||1};});
  const a=await kn();await p.click('#bFaeh');await p.waitForTimeout(1500);const c=await kn();await p.screenshot({path:'/tmp/bild_fp_knopf.png',timeout:120000});await p.click('#bFaeh');await p.waitForTimeout(1500);const d=await kn();
  ok('Knopf da, ein Tipp an, ein Tipp aus',a.da&&!a.fp&&c.fp&&c.an&&!d.fp&&!d.an,[a.t,c.t,d.t]);
  ok('An: kürzer und ungenauer; aus: wie vorher',c.reich<a.reich*.75&&c.streu>=a.streu*1.5-1e-9&&d.reich===a.reich&&d.streu===a.streu,[a,c,d].map(x=>[x.reich,x.streu]));
  // Gruppenschaltung
  await p.evaluate(()=>SCHLACHT.gruppe([0,3,4]));await p.waitForTimeout(1500);const gf=()=>p.evaluate(()=>[0,3,4].map(i=>!!SCHLACHT.units[i].fp));
  await p.click('#bFaeh');await p.waitForTimeout(800);const g1=await gf();await p.click('#bFaeh');await p.waitForTimeout(800);const g2=await gf();ok('Gruppe: alle drei zusammen an und aus',g1.every(Boolean)&&!g2.some(Boolean),[g1,g2]);
  // Salve
  const s=await p.evaluate(()=>{const S=SCHLACHT;H.neu(1);H.stell([[0,0,-30],[6,0,30]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);const T=[];let n=0;for(let k=0;k<900;k++){S.rechne(.05,1/20);const g=S.geschosse.gesamt;for(;n<g;n++)T.push(S.schlachtZeit);}
    const C=[],E=[];for(const t of T){const e=E[E.length-1];if(e&&t-e[e.length-1]<1.5)e.push(t);else E.push([t]);}const eng=E.map(e=>{let m=0;for(let i=0,j=0;j<e.length;j++){while(e[j]-e[i]>.6001)i++;m=Math.max(m,j-i+1);}return m;});for(const t of T){const c=C[C.length-1];if(c&&t-c[1]<1.5){c[1]=t;c[2]++;}else C.push([t,t,1]);}return{eng,salven:C.length,dauer:C.map(c=>+(c[1]-c[0]).toFixed(2)),mann:C.map(c=>c[2]),abstand:C.slice(1).map((c,i)=>+(c[0]-C[i][0]).toFixed(1))};});
  ok('Salven: gemeinsam in höchstens 0,6 s, dann Pause',s.salven>=3&&s.eng.every(n=>n>=30)&&s.abstand.every(a=>a>5),s);
  const reit=await p.evaluate(()=>{const S=SCHLACHT;H.neu(2);H.stell([[0,0,-30],[8,0,30]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,8);let sch=0;for(let k=0;k<60;k++){S.rechne(.5,1/20);if(S.units[8].scheu)sch++;}return{sch,m:S.units[8].morale};});ok('Pferde scheuen',reit.sch>5,reit);
  const ki=await p.evaluate(()=>{const S=SCHLACHT;H.neu(2);S.kiSeiten(true,true);S.start();let n=0;for(let k=0;k<60;k++){S.rechne(1,1/20);n+=S.units.filter(v=>v.fp).length;}return n;});ok('KI im offenen Feld nutzt sie nicht',ki===0,ki);
  await p.close();
  p=await seite('niedrig&gel=plain&klima=steppe');
  const f=await p.evaluate(()=>{const S=SCHLACHT;let feld=0,l=0,n=0;for(let s=1;s<=4&&!feld;s++){H.neu(s);H.stell([[0,0,-30],[6,0,30]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);H.bis(120);feld=S.geschosse.fpFeld||0;l=S.feuer?S.feuer.L.length:-1;n=s;}return{feld,brennt:l,laeufe:n};});
  ok('Trockenes Feld kann brennen',f.feld>0,f);await p.close();
  for(const[w,txt]of[['regen','bei Regen nicht'],['schnee','bei Schnee nicht']]){p=await seite('niedrig&gel=plain&wetter='+w);
    await p.evaluate(()=>{H.stell([[0,0,-30],[6,0,30]]);SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(2000);
    const r=await p.evaluate(()=>({t:document.querySelector('#bFaeh').textContent,r:SCHLACHT.faehigkeit(0,'feuerpfeil'),fp:!!SCHLACHT.units[0].fp}));ok(w+': Knopf nicht verfügbar, mit Grund',r.r===false&&!r.fp&&r.t.includes(txt),r);await p.close();}
  // Rammbock: ohne, mit, KI
  p=await seite(STURM,S0);
  const sturm=async(kiV,feuer)=>p.evaluate(([kiV,feuer])=>{const S=SCHLACHT;H.neu(5);S.kiSeiten(false,kiV);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();const tor=S._wa.L.find(q=>!q.k),r={ram0:S._wa.ram};S._stB(0,tor);
      if(feuer)for(const i of[2,3])S.faehigkeit(i,'feuerpfeil');let fp=0;for(let k=0;k<180&&S._wa.ram&&!tor.offen;k++){S.rechne(1,1/20);fp+=S.units.filter(v=>v.side===1&&v.fp).length;}
      return Object.assign(r,{ram:S._wa.ram,offen:tor.offen,t:Math.round(S.schlachtZeit),fp});},[kiV,feuer]);
  const o0=await sturm(false,false),o1=await sturm(false,true),o2=await sturm(true,false);
  ok('Ohne Feuerpfeile brennt der Rammbock nicht',o0.ram0&&o0.ram,o0);ok('Feuerpfeile setzen den Rammbock in Brand',!o1.ram,o1);ok('KI-Verteidiger setzt sie gegen den Rammbock ein',o2.fp>0,o2);
}
ok('keine Seitenfehler',!err.length,err.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
