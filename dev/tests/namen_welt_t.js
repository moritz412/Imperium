// Namen von Orten und Personen in allen fünf Epochen (dev/docs/ortsnamen.md).
// node -r ./cloud.js namen_welt_t.js [html] [port]   BILDER=1: Karten und Höfe nach /tmp/bild_nw_*.png (iPad quer 1180×820)   LISTE=1: je Volk eine Zeile Namen
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FILE=process.argv[2]||path.join(__dirname,'..','imperium.html'),PORT=process.argv[3]||process.env.PORT||'8772',B=process.env.BILDER;
const R=[],ok=(n,c,i)=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c||i===undefined?'':'  '+JSON.stringify(i).slice(0,1500)));};
(async()=>{const b=await chromium.launch(),errs=[];
const seite=async()=>{const p=await(await b.newContext({viewport:{width:1180,height:820},hasTouch:true})).newPage();p.setDefaultTimeout(900000);p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('console',m=>/Namen|Porträt|Ortsname/.test(m.text())&&m.type()==='warning'&&errs.push(m.text().slice(0,200)));
  await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
  await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:600000,polling:1000});
  await p.evaluate(()=>{window.showEvent=(E,c,n)=>n&&n();window.picMsg=()=>{};window.playCine=(c,cb)=>cb&&cb();});return p;};
const welt=(p,e,f)=>p.evaluate(async([e,f])=>{if(!e){newGame(f||'rom');loadGame(S);}else{const W=await loadWorlds(),x=f&&W[e].facs.find(q=>q.pid===f||q.f===f),S0=S;if(f&&!x)throw new Error('Volk fehlt '+f);startWorld(e,(x||W[e].facs[0]).f);for(let k=0;k<400&&(S===S0||ep()!==e);k++)await new Promise(z=>setTimeout(z,250));}closeModal();window.save=()=>true;window.cloudSave=()=>{};return S.player;},[e,f||null]);
const p=await seite();

/* ---------- A Orte ---------- */
await welt(p,0);
const a=await p.evaluate(()=>{const o={fehlt:[],lang:[],doppelt:[],alt:[],leer:[],reg:[]};
  for(const id in ORT)if(PI[id]==null)o.fehlt.push(id);for(const id in ORT_REG)if(!REG[id])o.fehlt.push(id);
  // Antike Landschafts- und Stammesnamen, die ab dem Mittelalter mit Grund bleiben (ortsnamen.md); alles andere aus der Antike muss sich geändert haben
  const bleibt=new Set('latium kampanien umbrien ligurien venetien syrakus messana lilybaeum sardinien_s sardinien_n korsika kyrenaika marmarika alexandria memphis pelusion zypern sinai syrien dura lydien mysien troas karien lykien pamphylien paphlagonien trapezus kappadokien lykaonien kilikien kommagene armenien attika boeotien aetolien thessalien lakonien messenien kreta makedonien chalkidike odrysen abdera epirus dalmatien dobrudscha jazygen seealpen aquitanien connacht polesien karelien skane gautar ostgauten svear trondelag vestland viken haelsingland smaland seeland gotland orkney hebriden kalmuken sewerien woronesch mordwinen beloosero samara rostow hamasien keren dahlak chersonesos'.split(' '));
  for(let e=0;e<5;e++){const N={};for(const d of PROV_DEF){if(d.ep>e)continue;const q=ortName(d.id,e);if(!q.n||!q.c||/undefined|null/.test(q.n+q.c))o.leer.push(d.id+e);if(e&&q.n.length>21)o.lang.push(q.n);
      const k=PCENTER[PI[d.id]].th+'|'+q.n;if(N[k])o.doppelt.push(e+' '+q.n+': '+N[k]+', '+d.id);N[k]=d.id;
      if(e>=2&&d.ep===0&&q.n===d.name0&&d.lon<62&&!bleibt.has(d.id))o.alt.push(e+' '+d.id+' '+q.n);}
    const M={};for(const Rg of REGION_LIST){const n=regName(Rg.id,e);if(!n)o.leer.push(Rg.id);if(n.length>28)o.lang.push(n);if(M[n])o.reg.push(e+n);M[n]=1;}}
  const s=(id)=>[0,1,2,3,4].map(e=>{const q=ortName(id,e);return q.n+'/'+q.c;}).join(' > ');o.bsp=[s('arretium'),s('parisier'),s('byzantion'),s('briganten')];o.pan=[0,1,2,3,4].map(e=>regName('pannonien',e)).join(' > ');return o;});
ok('Schlüssel der Tabelle gibt es',!a.fehlt.length,a.fehlt);ok('Jeder Ort und jede Provinz hat je Epoche einen Namen',!a.leer.length,a.leer);ok('Keine Landschaft doppelt je Epoche und Kontinent',!a.doppelt.length&&!a.reg.length,[a.doppelt,a.reg]);
ok('Namen kurz genug für die Karte',!a.lang.length,a.lang);ok('Ab dem Mittelalter keine antiken Namen ohne Grund',!a.alt.length,a.alt);
ok('Beispiele von Moritz',a.bsp[0]==='Nordetrurien/Arretium > Nordtuszien/Florentia > Mark Tuszien/Florenz > Toskana/Florenz > Toskana/Florenz'&&/^Senonen\/Lutetia .*Île-de-France\/Paris$/.test(a.bsp[1])&&/^Byzantion.*Konstantinopel.*Istanbul$/.test(a.bsp[2])&&/Isurium.*Eboracum.*York$/.test(a.bsp[3])&&/^Pannonien und Alpen.*Österreich und Ungarn$/.test(a.pan),[a.bsp,a.pan]);
for(const e of[4,2,1,3,0]){await welt(p,e);
  const k=await p.evaluate(()=>{const e=ep(),f=[];PROV_DEF.forEach((d,i)=>{const q=ortName(d.id,e),t=PLAB[i].childNodes[1];if(d.name!==q.n||d.city!==q.c)f.push(d.id);if(t&&t.nodeType===3&&t.textContent!==q.n)f.push('Schild '+d.id+' '+t.textContent);});for(const Rg of REGION_LIST)if(Rg.name!==regName(Rg.id,e))f.push(Rg.id);
    for(const K of KLIST)if(K.id.startsWith('k_')&&kName(K)!==REG[K.r[0]].name)f.push(K.id);const s=JSON.stringify(S.prov);return{f,schl:/Toskana|Eboracum/.test(s)};});
  ok('Epoche '+e+': Karte, Provinzen und Königreiche zeigen die Namen dieser Epoche',!k.f.length&&!k.schl,k);}
await welt(p,4);
const u=await p.evaluate(()=>{const o={},i=PI.byzantion,w=S.prov[i].owner;o.t=PROV_DEF[i].city;const g=PLAYABLE.find(f=>facPid(f)==='russland');S.prov[i].owner=g;ortBosporus();o.r=PROV_DEF[i].city+'/'+PLAB[i].childNodes[1].textContent;S.prov[i].owner=w;ortBosporus();o.z=PROV_DEF[i].city;
  const j=JSON.parse(JSON.stringify(S));loadGame(j);o.lade=PROV_DEF[PI.arretium].name+'/'+PROV_DEF[PI.arretium].city;window.isKnown=()=>true;o.alt=logLoc('Schlacht in Nordetrurien')===PI.arretium;o.neu=logLoc('Aufstand in Toskana')===PI.arretium;return o;});
ok('Istanbul, in russischer Hand Konstantinopel, danach wieder Istanbul',u.t==='Istanbul'&&u.r==='Konstantinopel/Konstantinopel'&&u.z==='Istanbul',u);ok('Alter Spielstand lädt, alte Meldungen finden den Ort',u.lade==='Toskana/Florenz'&&u.alt&&u.neu,u);
const sc=await p.evaluate(async()=>{const f=[];for(const id of['suleiman','austerlitz','karl','hannibal','temujin']){if(!SCEN[id])continue;try{startScenario(id);loadGame(S);closeModal();const N=SCEN[id].names||{};for(const k in N)if(PROV_DEF[PI[k]].name!==N[k][0]||PROV_DEF[PI[k]].city!==N[k][1])f.push(id+' '+k);}catch(e){f.push(id+' '+e.message);}}return f;});
ok('Geschichten behalten ihre festen Namen',!sc.length,sc);

/* ---------- B Personen ---------- */
const st=await p.evaluate(()=>{const f=[];const pr=(k,q)=>{const M=new Set(q.m.map(x=>x.trim()));for(const n of q.f)if(M.has(n))f.push(k+': '+n);if(q.m.length<4||q.f.length<2)f.push(k+' zu wenig');if([...q.m,...q.f].some(n=>!n))f.push(k+' leer');};
  for(const k in VN)VN[k].forEach(q=>pr(k,q));for(const c in CUL_NAMES)CUL_NAMES[c].forEach(q=>pr(c,q));for(const k in ASN_L)pr(k,ASN_L[k]);for(const k in AM_NAMES)pr(k,AM_NAMES[k][0]);
  const h=[];const al=[];for(const k in HAUS){if(!PEOPLE[k])h.push('kein Volk '+k);for(const L of HAUS[k])if(L){al.push(...L);if(new Set(L).size!==L.length||L.some(x=>!x))h.push(k);}}for(const c in CUL_HOUSES)al.push(...CUL_HOUSES[c]);for(const x of al){const n=hausN(x);if(/Haus (der |des |)Haus|Haus der Haus|undefined/.test(n))h.push(n);}
  return{f,h,fo:[hausN('Fabier'),hausN('Tudor'),hausN('Haus des Ezana'),hausN('Zhao'),hausN('Wolfsclan'),hausN('Habsburg-Lothringen'),hausN('Árpáden')].join('|')};});
ok('Kein Name steht zugleich bei Männern und Frauen eines Volkes',!st.f.length,st.f);ok('Häuser gehören zu echten Völkern, Form stimmt',!st.h.length&&st.fo==='Haus der Fabier|Haus Tudor|Haus des Ezana|Haus Zhao|Wolfsclan|Haus Habsburg-Lothringen|Haus der Árpáden',st);
// Je lebendem Volk 40 Personen über die echten Erzeuger: Herrscherfamilie, Feldherren, Minister, Braut und Bräutigam fremder Höfe
const pruef=()=>{const e=ep(),out={n:0,v:0,welt:0,name:[],bild:[],haus:[],liste:[]},LAT=new Set([...GEN_NAMES[0].slice(0,8),...CUL_NAMES.latein[0].m,...CUL_NAMES.latein[0].f]);
  const mitK=P=>P&&P.k?Object.assign({},P,{m:P.m.concat(P.k)}):P;   // k: Namen der Herrscherfamilie (033d)
  const pool=f=>{const c=facCul(f),v=vnPool(f,e);if(v)return v;const k=c==='japanisch'?(e<2?'jp0':'jp2'):c==='chinesisch'?(e<2?'cn0':'cn2'):c==='koreanisch'?'kr':c==='suedostasiatisch'?(asiaSub(f)==='ml'&&e<3?'ml0':asiaSub(f)):null;if(k)return k==='th'?{m:ASN_L.th.m.concat(ASN_L.th0.m),f:ASN_L.th.f}:ASN_L[k];
    if(habOf(f))return{m:HAB_M[e],f:HAB_F[e]};if(satrapOf(f)){const q=cpool(f,e)||{m:[],f:[],s:[]};return{m:OR_M[e].concat(q.m),f:OR_F[e].concat(q.f)};}return cpool(f,e);};
  const passt=(n,L)=>L.some(x=>n===x||n.endsWith(' '+x)||n.startsWith(x+' ')||n.includes(' '+x+' '));
  const KL={latein:ep()===1?['byz']:['rom','mittel'],griechisch:['griech','byz'],thrakisch:['griech','byz'],keltisch:['kelt','mittel'],britisch:['kelt','german','mittel'],germanisch:['german','mittel'],nordisch:['german','nord'],slawisch:['german','ost'],iberisch:['rom','mittel'],kaukasisch:['griech','byz','ost'],punisch:['orient'],semitisch:['orient'],arabisch:['orient'],persisch:['orient'],berber:['orient'],aegyptisch:['aegypt','orient'],afrikanisch:['afrika'],habescha:['aethiop'],indisch:['indien'],chinesisch:['china'],japanisch:['japan'],koreanisch:['korea'],suedostasiatisch:['sea'],steppe:['steppe'],indigen:['meso','anden']},EU=new Set(['latein','griechisch','thrakisch','keltisch','britisch','germanisch','nordisch','slawisch','iberisch']);
  const L=PLAYABLE.filter(f=>f!=='horde'&&S.fac[f]&&S.fac[f].alive&&provsOf(f).length);
  for(const f of L){const id=facPid(f),P=mitK(pool(f)),bc=bildCul(f);out.v++;if(!P){out.name.push(id+' ohne Vorrat');continue;}
    // Wer schon in der Startwelt lebt: Familie, Eingeheiratete, Feldherren (der historische Herrscher selbst ist ausgenommen)
    if(S.fac[f].dyn&&S.fac[f].dyn.ruler){const D0=S.fac[f].dyn,sur=!vnPool(f,e)&&['chinesisch','koreanisch','japanisch'].includes(facCul(f))?asiaSur(f,facCul(f)):'',W=[];const g=x=>x.sex==='f'?'m':'f';if(D0.ruler.sp&&!D0.ruler.sp.from)W.push([D0.ruler.sp.n,g(D0.ruler),1]);
      for(const x of[...D0.kids,...D0.kin]){W.push([x.n,x.sex,0]);if(x.sp&&!x.sp.from)W.push([x.sp.n,g(x),1]);}for(const a of S.armies)if(a.f===f&&a.gen)W.push([a.gen.n,'m',2]);
      for(const[n,sx,art]of W){out.n++;out.welt++;if(!passt(n,sx==='f'?P.f:P.m)&&!(e===0&&VN_R[id]&&n===VN_R[id][0]))out.name.push(`${id} Startwelt ${['Familie','Ehe','Feldherr'][art]} ${n}`);if(art<2&&(sur?(art===0)!==n.startsWith(sur+' '):facCul(f)==='japanisch'&&!vnPool(f,e)&&/ /.test(n)))out.name.push(`${id} Familienname ${n} im Haus ${D0.house}`);}}
    const alt=S.fac[f].dyn;delete S.fac[f].dyn;const D=dynOf(f),A=[],nimm=(x,g=f)=>A.push([x,g]);
    nimm(D.ruler);if(D.ruler.sp){nimm(D.ruler.sp);const s=vnPool(f,e)?'':asiaSur(f,facCul(f));if(s&&['chinesisch','koreanisch'].includes(facCul(f))&&D.ruler.sp.n.startsWith(s+' '))out.name.push(`${id} Gemahlin mit Familiennamen des Hauses ${D.ruler.sp.n}`);}[...D.kids,...D.kin].forEach(x=>nimm(x));for(let i=0;i<8;i++)nimm({n:newGeneral(f).n,sex:'m',age:40});for(let i=0;i<5;i++)nimm({n:newMinister('kanzler',f).n,sex:'m',age:45});
    for(const g of L.filter(x=>x!==f).sort((x,y)=>(x+f).length%3-(y+f).length%3).slice(0,3))nimm(orName(newPerson('f',20),g),g);let i=0;while(A.length<40){const sx=i%2?'f':'m',ag=[6,11,25,55][(i>>1)%4];nimm(orName(newPerson(sx,ag),f));i++;}
    for(const[x,g]of A){out.n++;const Q=g===f?P:mitK(pool(g));if(!Q)continue;const V=VN_R[facPid(g)];if(!(e===0&&V&&x.n===V[0])&&!passt(x.n,x.sex==='f'?Q.f:Q.m))out.name.push(`${id} ${x.sex} ${x.n}`);
      if(bildCul(g)!=='latein'&&facCul(g)!=='latein'&&LAT.has(x.n.split(' ')[0])&&!(Q.m.concat(Q.f)).some(y=>y.split(' ')[0]===x.n.split(' ')[0]))out.name.push(`${id} lateinisch ${x.n}`);
      // Bild: Geschlecht, Alter, Kultur
      if(x.sex==='f'||x.age<14){const[n]=hptBild(f,x,new Set()),soll=x.age<14?(x.sex==='f'?'tochter':'sohn'):x.age>=48?'dame':'frau',k=n.split('_')[1];if(!n.includes('_'+soll+'_')||!(KL[bc]||[]).concat(EU.has(bc)||bc==='kaukasisch'?(e===3?['neuzeit','ost']:e===4?['napoleon']:[]):[]).includes(k))out.bild.push(`${id} ${x.sex}${x.age} ${n} (${bc})`);}
      else{const src=kopfUrl(f,x.n,0,e).u,m=/(?:#|img\/)vm_([a-z]+)_/.exec(src);if(m?m[1]!==bc&&!(e===1&&(bc==='latein'||bc==='griechisch')&&/vm_(griechisch_m1|latein_x1)/.test(src)):(!EU.has(bc)&&/img\/gp_/.test(src)))out.bild.push(`${id} Mann ${src.slice(-30)} (${bc})`);}}
    const HL=hausListe(f)||[cHouse(f),...(houseList(f)[e]||[])];if(!HL.includes(D.house)&&!(VN_H[0][id]===D.house))out.haus.push(id+' '+D.house);for(let q=0;q<4;q++){const h=neuesHaus(f,D.house);const EIG=hausListe(f)||houseList(f)[e]||[],G=((cpool(f)||{}).s||[]);if(!h||(!EIG.includes(h)&&!G.includes(h)&&h!==D.house))out.haus.push(id+' neu '+h);}
    out.liste.push([e,id,facCul(f),bc,hausN(D.house),A.slice(0,14).map(x=>x[0].n+(x[0].sex==='f'?'♀':'')).join(', ')].join(' | '));if(alt)S.fac[f].dyn=alt;}
  return out;};
let ges=0;for(const e of[0,1,2,3,4]){await welt(p,e);const r=await p.evaluate(pruef);ges+=r.n;const w=`Epoche ${e}: ${r.v} Völker, ${r.n} Personen (davon ${r.welt} aus der Startwelt), `;
  ok(w+'Name passt zu Volk, Epoche und Geschlecht',!r.name.length,r.name);ok(w+'Porträt passt zu Geschlecht, Alter und Kultur',!r.bild.length,r.bild);ok(w+'Haus aus dem eigenen Volk',!r.haus.length,r.haus);if(process.env.LISTE)console.log(r.liste.join('\n'));
  // Völker, die in dieser Epoche entstehen können, aber nicht in der Startwelt leben: auf einen vorhandenen Platz gesetzt
  if(e){const z=await p.evaluate(([pr])=>{const e=ep(),da=new Set(PLAYABLE.filter(f=>S.fac[f]&&S.fac[f].alive).map(facPid)),neu=[];for(const Rg of REGION_LIST)for(const id of Rg.p[e-1]||[])if(!da.has(id)&&!neu.some(x=>x[0]===id))neu.push([id,Rg.id]);
      const L=PLAYABLE.filter(f=>f!=='horde'&&S.fac[f]&&S.fac[f].alive&&provsOf(f).length&&f!==S.player),o={name:[],bild:[],haus:[],n:0,v:0,liste:[]};const fn=new Function('return ('+pr+')')();
      while(neu.length){const T=neu.splice(0,L.length);PROV_DEF.forEach((d,i)=>{if(S.prov[i].owner!==S.player)S.prov[i].owner='frei';});for(const f of L)S.fac[f].alive=false;
        T.forEach(([id,rg],k)=>{const f=L[k],F=S.fac[f],frei=REG[rg].provs.filter(i=>isAct(i)&&S.prov[i].owner==='frei');if(!frei.length)return;F.alive=true;F.people=id;delete F.culO;delete F.cul;delete F.dyn;F.capP=frei[0];S.prov[frei[0]].owner=f;applyPeople(f);});faithReset();
        const r=fn();for(const k of['name','bild','haus','liste'])o[k].push(...r[k]);o.n+=r.n;o.v+=r.v;}return o;},[pruef.toString()]);ges+=z.n;
    ok(`Epoche ${e}: weitere ${z.v} mögliche Völker, ${z.n} Personen`,!z.name.length&&!z.bild.length&&!z.haus.length,[z.name,z.bild,z.haus]);if(process.env.LISTE)console.log(z.liste.join('\n'));}}
ok('Mindestens 40 Personen je Volk geprüft',ges>8000,ges);
await welt(p,3);
const dy=await p.evaluate(()=>{const f=PLAYABLE.find(x=>facPid(x)==='ming'),D=dynOf(f),h0=D.house,r=[];for(let k=0;k<6;k++){D.house=neuesHaus(f,D.house);const q=orName(newPerson('m',30),f);r.push(D.house+': '+q.n);}return{h0,r,gut:r.every(x=>{const[h,n]=x.split(': ');return n.startsWith(h+' ');})};});
ok('China: neues Haus und Familienname des Kaisers gehören zusammen',dy.gut,dy);
ok('Keine Fehler auf der Seite',!errs.length,errs.slice(0,5));

/* ---------- Bilder ---------- */
if(B){const q=await seite();const O={italien:[12.5,42.5],mitteleuropa:[11,49.5],orient:[39,35],ostasien:[115,34]};
  for(const e of[0,1,2,3,4]){await welt(q,e);await q.evaluate(()=>{S.fac[S.player].known=null;for(const x of PLAYABLE)if(S.fac[x]&&x!==S.player)(S.fac[S.player].met=S.fac[S.player].met||{})[x]=true;window.isKnown=()=>true;try{applyEpochLook();}catch(x){}rlabSig='';syncRealmLabels();provMarken();refresh();});
    for(const g in O)for(const[w,d]of[['nah',7.5],['fern',17]]){await q.evaluate(([lo,la,d])=>{closeModal();let bi=0,bd=1e9;PROV_DEF.forEach((x,i)=>{if(!isAct(i))return;const y=(x.lon-lo)**2+(x.lat-la)**2;if(y<bd){bd=y;bi=i;}});setTheater(PCENTER[bi].th);camTween=null;CAM.tx=CAP[bi].x;CAM.tz=CAP[bi].z;CAM.d=d;clampCam();applyCam();needRender=8;},[...O[g],d]);await q.waitForTimeout(3500);
      await q.evaluate(()=>new Promise(r=>{needRender=4;requestAnimationFrame(()=>requestAnimationFrame(r));}));await q.screenshot({path:`/tmp/bild_nw_karte_${g}_${e}_${w}.png`,timeout:300000});}}
  // Der echte Hof, frisches Spiel, nichts verändert
  for(const[n,e,f]of[['rom',0,'rom'],['china',3,'ming'],['japan',2,'heian'],['abbasiden',2,'abbasiden'],['azteken',3,'azteken'],['frankreich1792',4,'frankrep']]){await welt(q,e,f);await q.waitForTimeout(4000);
    await q.evaluate(()=>{const x=document.querySelector('[data-lt="hof"]');x&&x.click();});await q.waitForTimeout(6000);await q.screenshot({path:`/tmp/bild_nw_hof_${n}.png`,timeout:300000});
    const t=await q.evaluate(()=>{const x=[...document.querySelectorAll('#szene button')].find(b=>/^Familie/.test(b.textContent.trim()));if(x)x.click();return!!x;});await q.waitForTimeout(6000);if(t)await q.screenshot({path:`/tmp/bild_nw_haus_${n}.png`,timeout:300000});}}
console.log(`NAMEN ${R.filter(Boolean).length}/${R.length}`);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
