// Feuerpfeile (28.12.). Aufruf: node -r ./cloud.js feuerpfeil_t.js [test|bild|mess <schwert|phalanx|reiter|elefant>]
// Messung: 8 Saaten, ein Bogenschützen-Trupp gegen ein stehendes Ziel auf 60 m; "beschuss" = nur Pfeile (30/60 s), "angriff" = 30 s Pfeile, dann greifen Hastati an.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,MODUS=process.argv[2]||'test',ZIEL=process.argv[3]||'schwert',R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const u=(s,volk,kultur,rolle,epoche,x,z,extra)=>Object.assign({s,volk,kultur,rolle,epoche,x,z},extra);
const G={id:'fp',n:'fp',seiten:['A','B'],text:'',einheiten:[
  u(0,'makedonien','griechisch','missile',0,0,-30,{variante:'bogen'}), u(0,'rom','latein','sword',0,30,-60), u(0,'rom','latein','missile',0,-30,-60),
  u(0,'england','latein','missile',2,60,-60,{variante:'lang'}), u(0,'genua','latein','missile',2,-60,-60,{variante:'armbr'}), u(0,'mali','afrikanisch','missile',2,90,-60,{variante:'malibog'}),
  u(1,'rom','latein','sword',0,0,30), u(1,'makedonien','griechisch','spear',0,30,60,{variante:'phalanx'}), u(1,'rom','latein','cav',0,-30,60), u(1,'karthago','punisch','cav',0,60,60,{variante:'elef'}), u(1,'rom','latein','sword',0,-60,60)]};
const S0={id:'fps',n:'fps',seiten:['A','B'],text:'',einheiten:[
  u(0,'rom','latein','sword',0,0,-70), u(0,'makedonien','griechisch','missile',0,30,-70,{variante:'bogen'}),
  u(1,'makedonien','griechisch','missile',0,-20,40,{variante:'bogen'}), u(1,'makedonien','griechisch','missile',0,20,40,{variante:'bogen'}), u(1,'rom','latein','sword',0,0,60)]};
const NR={schwert:6,phalanx:7,reiter:8,elefant:9};
(async()=>{const b=await chromium.launch(),err=[];
const seite=async(q,g=G,vp={width:1194,height:834})=>{const p=await b.newPage({viewport:vp});p.setDefaultTimeout(400000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))err.push(m.text());});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:400000});
  await p.evaluate(g=>SCHLACHT.gefecht(g),g);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>0);await p.waitForTimeout(800);
  await p.evaluate(()=>{window.H={saat(s){let z=s*7919+17;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},
    // nur die genannten Einheiten bleiben in der Mitte: [i,x,z]
    stell(L){const S=SCHLACHT,nutz=new Set(L.map(q=>q[0]));let a=0,c=0;S.kiSeiten(false,false);S.units.forEach(v=>{S.haltung(v.i,'halten');if(!nutz.has(v.i)){if(v.side===0)S.versetzen(v.i,-170,-120+30*a++);else S.versetzen(v.i,170,-120+30*c++);}});for(const[i,x,z]of L){S.versetzen(i,x,z);S.units[i].f=S.units[i].side?Math.PI:0;}},
    bis(t){const S=SCHLACHT;while(S.phase==='schlacht'&&S.schlachtZeit<t)S.rechne(.5,1/20);}};});
  return p;};
if(MODUS==='mess'){
  const p=await seite('niedrig'),T=NR[ZIEL],erg={};
  for(const art of['ohne','normal','feuer'])for(const lauf of art==='ohne'?['angriff']:['beschuss','angriff']){const L=[];
    for(let s=1;s<=8;s++){L.push(await p.evaluate(([s,T,art,lauf])=>{const S=SCHLACHT;H.saat(s);if(S.phase!=='aufstellung')S.neu();H.stell([[0,0,-30],[T,0,30],[1,0,-110]]);S.start();if(art==='feuer')S.faehigkeit(0,'feuerpfeil');if(art!=='ohne')S.angriff(0,T);
        const v=S.units[T],np=v.np,z=()=>({tote:np-v.strength,moral:+v.morale.toFixed(1),flucht:v.state==='flieht'||v.state==='geflohen'?1:0});
        H.bis(30);const a=z(),o={np,t30:a.tote,m30:a.moral,f30:a.flucht};
        if(lauf==='beschuss'){H.bis(60);const c=z();Object.assign(o,{t60:c.tote,m60:c.moral,f60:c.flucht});}
        else{const w=S.units[1];S.versetzen(1,v.cx,v.cz-28);S.angriff(1,T);let fl=0,nk=0,mk=0;const eigen=w.strength;for(let t=31;t<=150&&S.phase==='schlacht';t++){H.bis(t);if(!nk&&v.engaged){nk=t-30;mk=v.morale;}if(v.state==='flieht'||v.strength<=0){fl=t-30;break;}if(w.state==='flieht')break;}Object.assign(o,{flucht:fl?1:0,nach:fl,kontakt:nk,moralKontakt:+mk.toFixed(1),eigeneTote:eigen-w.strength,feindRest:v.strength});}
        return o;},[s,T,art,lauf]));}
    const m={};for(const k in L[0])m[k]=+(L.reduce((n,x)=>n+x[k],0)/L.length).toFixed(1);if(lauf==='angriff'){const f=L.filter(x=>x.flucht);m.nach=f.length?+(f.reduce((n,x)=>n+x.nach,0)/f.length).toFixed(1):0;}
    erg[art+'_'+lauf]=m;console.log('MESS '+ZIEL+' '+art+' '+lauf+' '+JSON.stringify(m));}
  const n=erg.normal_beschuss,f=erg.feuer_beschuss;
  ok(ZIEL+': normale Pfeile töten mehr',n.t60>f.t60,[n.t60,f.t60]);ok(ZIEL+': Feuerpfeile zermürben in 30 s klar mehr',f.m30<n.m30-8,[n.m30,f.m30,n.m60,f.m60]);ok(ZIEL+': keine Flucht in 30 s allein durch Pfeile',f.f30===0,[f.f30]);
}else if(MODUS==='bild'){
  for(const[n,q]of[['tag','mittel&gel=plain&saat=4'],['abend','mittel&gel=plain&saat=5'],['nacht','mittel&gel=plain&saat=4&nacht=0']]){
    const p=await seite(q);await p.evaluate(()=>{const S=SCHLACHT;H.saat(3);H.stell([[0,0,-28],[6,0,28]]);S.start();S.waehle(0);S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);for(let k=0;k<600&&!(S.geschosse.fliegend>=14&&S.schlachtZeit>8);k++)S.rechne(.1,1/20);S.pause(true);S.kamera(1.57,.28,46,0,0);});
    await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_fp_${n}.png`,timeout:120000});
    await p.evaluate(()=>SCHLACHT.kamera(.5,.5,30,0,-18));await p.waitForTimeout(2000);await p.screenshot({path:`/tmp/bild_fp_${n}_nah.png`,timeout:120000});await p.close();}
  const p=await seite('mittel&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&saat=5',S0);
  await p.evaluate(()=>{const S=SCHLACHT;H.saat(3);S.kiSeiten(false,true);S.start();const tor=S._wa.L.find(q=>!q.k);S._stB(0,tor);for(let k=0;k<400&&!S.units.some(v=>v.side===1&&v.fp);k++)S.rechne(.5,1/20);for(let k=0;k<200&&S.geschosse.fliegend<10;k++)S.rechne(.1,1/20);S.pause(true);const v=S.units[0];S.waehle(0);S.kamera(.6,.55,60,v.cx,v.cz);});
  await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/bild_fp_sturm.png',timeout:120000});
  await p.evaluate(()=>{const S=SCHLACHT;S.pause(false);for(let k=0;k<300&&S._wa.ram;k++)S.rechne(.5,1/20);S.rechne(1,1/20);S.pause(true);const v=S.units[0];S.kamera(.6,.45,38,v.cx,v.cz);});
  await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/bild_fp_ramme.png',timeout:120000});
}else{
  let p=await seite('niedrig');
  const L=await p.evaluate(()=>SCHLACHT.units.map(v=>({i:v.i,pak:v.def.pakId,f:SCHLACHT.faehig(v.i).liste,typ:v.fern&&v.fern.typ,reit:v.reit})));console.log(JSON.stringify(L));
  ok('Bogen, Langbogen, Armbrust: Feuerpfeile',[0,3,4].every(i=>L[i].f.join()==='feuerpfeil'),[0,3,4].map(i=>[L[i].pak,L[i].f]));
  ok('Schwert, Wurfspeer, Reiter, Phalanx, Elefant, Westafrika: nicht',[1,2,5,6,7,8,9].every(i=>!L[i].f.includes('feuerpfeil')),[1,2,5].map(i=>[L[i].pak,L[i].f]));
  await p.evaluate(()=>{H.saat(1);H.stell([[0,0,-30],[6,0,30]]);SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(2000);
  const kn=()=>p.evaluate(()=>{const e=document.querySelector('#bFaeh');return{da:!e.hidden,t:e.textContent,an:e.classList.contains('an'),op:e.style.opacity,fp:!!SCHLACHT.units[0].fp,reich:SCHLACHT.units[0].fern.reich,nachl:SCHLACHT.units[0].fern.nachl};});
  const a=await kn();await p.click('#bFaeh');await p.waitForTimeout(1500);const c=await kn();await p.screenshot({path:'/tmp/bild_fp_knopf.png',timeout:120000});await p.click('#bFaeh');await p.waitForTimeout(1500);const d=await kn();
  ok('Knopf da, ein Tipp an, ein Tipp aus',a.da&&!a.fp&&c.fp&&c.an&&/an/.test(c.t)&&!d.fp&&!d.an,[a,c,d]);
  ok('An: kürzer und langsamer; aus: wie vorher',c.reich<a.reich*.75&&c.nachl[0]>a.nachl[0]*1.3&&d.reich===a.reich,[a.reich,c.reich,d.reich]);
  await p.evaluate(()=>SCHLACHT.waehle(1));await p.waitForTimeout(1500);const e=await kn();ok('Schwertträger: kein Feuerpfeil-Knopf',!/Feuerpfeil/.test(e.t),e);
  const art=await p.evaluate(()=>{const S=SCHLACHT;S.pause(false);S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);let max=0;for(let k=0;k<60;k++){S.rechne(.5,1/20);max=Math.max(max,S.geschosse.fliegend);}return{max,ges:S.geschosse.gesamt,m:S.units[6].morale};});ok('Feuerpfeile fliegen und wirken',art.ges>10&&art.m<62,art);
  const reit=await p.evaluate(()=>{const S=SCHLACHT;H.saat(2);S.neu();H.stell([[0,0,-30],[8,0,30]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,8);let sch=0;for(let k=0;k<60;k++){S.rechne(.5,1/20);if(S.units[8].scheu)sch++;}return{sch,m:S.units[8].morale};});ok('Pferde scheuen',reit.sch>5,reit);
  const ki=await p.evaluate(()=>{const S=SCHLACHT;H.saat(2);S.neu();S.kiSeiten(true,true);S.start();let n=0;for(let k=0;k<60;k++){S.rechne(1,1/20);n+=S.units.filter(v=>v.fp).length;}return n;});ok('KI im offenen Feld nutzt sie nicht',ki===0,ki);
  await p.close();
  for(const[w,txt]of[['regen','bei Regen nicht'],['schnee','bei Schnee nicht']]){p=await seite('niedrig&gel=plain&wetter='+w);
    await p.evaluate(()=>{H.stell([[0,0,-30],[6,0,30]]);SCHLACHT.start();SCHLACHT.pause(true);SCHLACHT.waehle(0);});await p.waitForTimeout(2000);
    const r=await p.evaluate(()=>({t:document.querySelector('#bFaeh').textContent,r:SCHLACHT.faehigkeit(0,'feuerpfeil'),fp:!!SCHLACHT.units[0].fp}));ok(w+': Knopf nicht verfügbar, mit Grund',r.r===false&&!r.fp&&r.t.includes(txt),r);await p.close();}
  // Belagerung
  p=await seite('niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&saat=5',S0);
  const sturm=async(kiV,feuer)=>p.evaluate(([kiV,feuer])=>{const S=SCHLACHT;H.saat(5);if(S.phase!=='aufstellung')S.neu();S.kiSeiten(false,kiV);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();const tor=S._wa.L.find(q=>!q.k),r={ram0:S._wa.ram};S._stB(0,tor);
      if(feuer)for(const v of S.units)if(v.side===1&&v.fern)S.faehigkeit(v.i,'feuerpfeil');let fp=0;for(let k=0;k<180&&S._wa.ram&&!tor.offen;k++){S.rechne(1,1/20);fp+=S.units.filter(v=>v.side===1&&v.fp).length;}
      return Object.assign(r,{ram:S._wa.ram,offen:tor.offen,t:Math.round(S.schlachtZeit),fp});},[kiV,feuer]);
  const o0=await sturm(false,false),o1=await sturm(false,true),o2=await sturm(true,false);
  ok('Ohne Feuerpfeile brennt der Rammbock nicht',o0.ram0&&o0.ram,o0);ok('Feuerpfeile setzen den Rammbock in Brand',!o1.ram,o1);ok('KI-Verteidiger setzt sie gegen den Rammbock ein',o2.fp>0,o2);
  const tor=await p.evaluate(()=>{const S=SCHLACHT;H.saat(6);S.neu();S.kiSeiten(false,false);S.start();for(const v of S.units)if(v.side===1&&v.fern)for(const id of[...v.occ])if(id>=0)S.stirb(id);const q=S._wa.L.find(q=>!q.k),h0=q.hp,i=1;S.faehigkeit(i,'feuerpfeil');const r=S._stB(i,q);for(let k=0;k<300&&q.hp>h0-10;k++)S.rechne(1,1/20);const v=S.units[i];return{r,phase:S.phase,t:Math.round(S.schlachtZeit),d:Math.round(Math.hypot(v.cx-q.x,v.cz-q.z)),pos:[Math.round(v.cx),Math.round(v.cz)],tor:[Math.round(q.x),Math.round(q.z||0)],hasDest:v.hasDest,state:v.state,engaged:v.engaged,str:v.strength,fz:v.fZ,h0:Math.round(h0),h1:Math.round(q.hp),ram:S._wa.ram,wz:!!S.units[i].wZ,mun:S.units[i].mun};});
  ok('Holztor nimmt Feuerschaden durch Schützen; neue Schlacht: Rammbock wieder heil',tor.r&&tor.h1<tor.h0&&tor.ram,tor);
}
ok('keine Seitenfehler',!err.length,err.slice(0,4));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
