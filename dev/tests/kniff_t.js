// node -r ./cloud.js kniff_t.js [port] – Kniffe von Frankreich und England (004d): wirken sie, wo sie sollen, und nirgends sonst.
// BAL=england,2 node -r ./cloud.js kniff_t.js : Balance. Gleiche Heere, gleiche Zufallszahlen, einmal mit, einmal ohne Kniff (rollen_mess.js, SATZ=feld, N=12). Grenze: Verlustanteil ±5 Punkte.
const {chromium}=require('playwright'),{spawn}=require('child_process');const PORT=process.argv[2]||process.env.PORT||'8772';const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const ende=()=>{console.log(`KNIFF ${R.filter(Boolean).length}/${R.length}`);process.exit(R.every(Boolean)?0:1);};
if(process.env.BAL){const[nat,ep]=process.env.BAL.split(',');
  const lauf=an=>new Promise(res=>{const p=spawn(process.execPath,[...process.execArgv,__dirname+'/rollen_mess.js',PORT],{env:Object.assign({},process.env,{SATZ:'feld',EP:ep,N:process.env.N||'12',SEITEN:process.env.SEITEN||'3',NAT:nat,KNIFF:an?'1':'0'}),cwd:__dirname});let a='';p.stdout.on('data',d=>a+=d);p.stderr.on('data',d=>a+=d);
    p.on('close',()=>{const L=a.split('\n').filter(z=>z.startsWith('R {')).map(z=>JSON.parse(z.slice(2)));if(!L.length)console.log(a.slice(-1500));a.split('\n').filter(z=>/^FEHLER/.test(z)).slice(0,4).forEach(z=>console.log(z));res(L);});});
  (async()=>{const M={};for(const an of[true,false]){const L=await lauf(an),m=f=>L.reduce((s,r)=>s+f(r),0)/(L.length||1);M[an?'mit':'ohne']={n:L.length,siege:L.filter(r=>r.sieg==='A').length,verlA:+(100*m(r=>r.va)).toFixed(1),verlB:+(100*m(r=>r.vb)).toFixed(1),anteil:+(100*m(r=>r.va/((r.va+r.vb)||1))).toFixed(1)};console.log(an?'mit ':'ohne',JSON.stringify(M[an?'mit':'ohne']));}
    ok(`${nat} Epoche ${ep}: Verlustanteil mit Kniff höchstens 5 Punkte anders`,M.mit.n>=10&&M.ohne.n>=10&&Math.abs(M.mit.anteil-M.ohne.anteil)<=5,M);ende();})();}
else (async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:800,height:500}});p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.route(/schlacht_spiel\.html/,async r=>{const f=await r.fetch();r.fulfill({body:(await f.text()).replace('F=GEL.feldwerk,','F=GEL.feldwerk||window._FW,'),contentType:'text/html; charset=utf-8'});});
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=3`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
  const lauf=(volk,ep,fw)=>p.evaluate(async([volk,ep,fw])=>{const S=SCHLACHT;window._FW={seite:fw};if(S.phase==='schlacht')S.neu();
    const E=(rolle,x,z,s,v)=>({s,volk:v,kultur:'latein',rolle,epoche:ep,x:s?-x:x,z:s?z:-z,mann:80});const e=[];for(const s of[0,1]){const v=s?'rom':volk;e.push(E('spear',-20,60,s,v),E('missile',0,48,s,v),E('missile',26,48,s,v),E('cav',60,60,s,v),E('sword',20,62,s,v));}
    if(!await S.gefecht({id:'k'+volk+ep+fw+Math.random(),n:'Kniff',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e}))return null;S.kiSeiten(false,false);S.start();S.rechne(.5,1/20);
    const U=S.units,f=x=>U.filter(u=>u.side===x);return{fremd:f(1).filter(u=>u.vk&&vk0(u)).length,a:f(0).map(u=>[u.def.pakId,u.vk||'',u.fo,u.vkR,u.vkN]),st:S.feldwerk?S.feldwerk.stuecke.map(q=>q.art+'/'+q.seite):null};function vk0(u){return u.vk!=='';}},[volk,ep,fw]);
  const arten=o=>o.a.map(q=>q[1]).filter(Boolean);
  let o=await lauf('england',2,0);ok('England Mittelalter: vor den Langbogenschützen stehen Pfähle, sonst kein Kniff',o&&o.a.some(q=>q[0]==='M2_langbogen')&&!arten(o).length&&o.st&&o.st.filter(q=>q==='pfaehle/0').length>=1&&o.st.every(q=>q==='pfaehle/0'),o);
  o=await lauf('england',2,1);ok('England Mittelalter ohne Verteidigerrolle: keine Pfähle',o&&o.st&&!o.st.length,o&&o.st);
  o=await lauf('frankreich',2,0);ok('Frankreich Mittelalter: Reiter mit Ordonnanz (sammeln sich 1,3-fach)',o&&o.a.some(q=>q[1]==='ordonnanz'&&q[3]===1.3)&&arten(o).every(a=>a==='ordonnanz')&&!o.fremd,o&&o.a);
  o=await lauf('england',4,0);ok('England Napoleon: stehende Linie lädt schneller (0,92)',o&&o.a.some(q=>q[1]==='zug'&&q[4]===.92)&&!o.fremd,o&&o.a);
  o=await lauf('frankreich',4,0);ok('Frankreich Napoleon: Linie mit Kolonnenkniff',o&&o.a.some(q=>q[1]==='kolonne'&&q[2]==='linie')&&!o.fremd,o&&o.a);
  const w=await p.evaluate(()=>{const S=SCHLACHT,u=S.units.find(u=>u.side===0&&u.vk==='kolonne');S.haltung(u.i,'angreifen');S.angriff(u.i,S.units.findIndex(v=>v.side===1));let kol=false;for(let i=0;i<40&&!kol;i++){S.rechne(.25,1/20);kol=u.fo==='vkolonne';}return{kol,run:!!u.run};});ok('Frankreich Napoleon: im Sturmschritt Kolonne',w.kol,w);
  o=await lauf('venedig',2,0);ok('Italien Mittelalter: Fußvolk im Nahkampf hält zum Fahnenwagen (sammelt sich 1,3-fach)',o&&o.a.some(q=>q[1]==='carroccio'&&q[3]===1.3)&&arten(o).every(a=>a==='carroccio')&&o.a.filter(q=>/missile|cav/.test(q[0])).every(q=>!q[1])&&!o.fremd,o&&o.a);
  o=await lauf('kastilien',3,0);ok('Spanien Frühe Neuzeit: Tercio (Fußvolk sammelt sich 1,3-fach)',o&&o.a.some(q=>q[1]==='tercio'&&q[3]===1.3)&&arten(o).every(a=>a==='tercio')&&!o.fremd,o&&o.a);
  o=await lauf('kastilien',2,0);ok('Spanien Mittelalter: kein Kniff',o&&!arten(o).length,o&&o.a);
  o=await lauf('rom',4,0);ok('Andere Völker: kein Kniff',o&&!arten(o).length&&!o.fremd,o&&o.a);
  ok('Keine Seitenfehler',!errs.length,errs.slice(0,3));await b.close();ende();})();
