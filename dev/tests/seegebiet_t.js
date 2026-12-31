// Seegebiete: Zuordnung, Herrschaft, Zoll, Überfahrten, Hafensperre, Streife, Karte, Bilder. node -r ./cloud.js seegebiet_t.js   Bilder: /tmp/bild_see_*.png
(async()=>{const T=await require('./seefluss_lib')(),{js,ok,partie,blick,foto,kosten,warte,p}=T;
await partie('rom',0);
const z=await js(()=>{const t0=performance.now();for(let i=0;i<PROV_DEF.length;i++)if(coastal(i))meerVon(i);const ms=Math.round(performance.now()-t0),L={},ohne=[];PROV_DEF.forEach((d,i)=>{if(!coastal(i))return;const m=meerVon(i);if(!m){ohne.push(d.id);return;}(L[MEERE[m-1].id]=L[MEERE[m-1].id]||[]).push(d.id);});return{ms,L,ohne,leer:MEERE.filter(m=>!L[m.id]).map(m=>m.id)};});
for(const k in z.L)console.log('  ',k,z.L[k].length,z.L[k].join(' '));console.log('   ohne Meer:',z.ohne.join(' '),'· Rechenzeit',z.ms,'ms (Testrechner)');
ok('Fast jeder Küstenort liegt an einem Meer, jedes Meer hat Orte',z.ohne.length<=20&&!z.leer.length,{ohne:z.ohne,leer:z.leer});
const wo=await js(()=>['latium','karthago','athen','alexandria','byzantion'].map(i=>PI[i]==null?i+' fehlt':i+':'+(MEERE[meerVon(PI[i])-1]||{}).id));ok('Bekannte Häfen richtig',/latium:west/.test(wo)&&/karthago:(west|ion)/.test(wo),wo);
// Herrschaft: Flotte und Hafen, zwei Runden
const h=await js(()=>{const me='rom',c=capitalOf(me),o={};S.fleets=[];S.see=null;S.prov[c].b.port=1;const m=meerVon(c),P=meerPunkte(m)[1];S.fleets.push({id:9001,f:me,p:c,x:P.x,z:P.z,n:6,hp:100,mp:9,mpv2:1,e:0,cargo:[],name:'Flotte I'});
  o.br=meerBraucht(meerHaefen(m));meerRunde();o.r1=meerHerr(m);S.turn++;meerRunde();o.r2=meerHerr(m);o.zoll=income(me).see;o.netto=income(me).net;o.tax=income(me).tax;o.mom=(S.momQ||[]).map(x=>x.k);o.m=m;o.blz=S.fac[me].blz&&S.fac[me].blz.q;return o;});
ok('Stärkste Flotte beherrscht das Meer nach zwei Runden',h.r1===null&&h.r2==='rom',h);ok('Zoll kommt an, höchstens 5 % der Steuern oder 6 Gold',h.zoll>0&&h.zoll<=Math.max(6,h.tax*.05)+.5,h.zoll);
await js(()=>{meerSync();refresh();});await warte(2500);ok('Gemälde zur neuen Herrschaft',await js(()=>/Du beherrschst das Westliche/.test(document.querySelector('#dialog').innerText)));await foto('see_moment',2500);await js(()=>closeModal());
// Überfahrten
const u=await js(()=>{const o={},k='karthago',L=SEA_ROUTES.map(([a,b])=>[PI[a],PI[b]]).filter(([a,b])=>meerVon(a)===meerVon(PI.latium)&&meerVon(b)===meerVon(PI.latium));o.n=L.length;const[a,b]=L[0];dip('rom',k).st='peace';o.friede=meerFahrt(k,a,b);dip('rom',k).st='war';S.fleets=S.fleets.filter(x=>x.f!==k);o.feind=seaBlocked(k,a,b);o.eigen=meerFahrt('rom',a,b);o.selbst=seaBlocked('rom',a,b);
  const alt=S.see;o.gefahrMit=0;return o;});ok('Feinde setzen nicht über, wir schon, im Frieden alle',u.friede===''&&u.feind===true&&u.eigen==='frei'&&u.selbst===false,u);
// Häfen sperren
const s=await js(()=>{const o={},m=meerVon(PI.latium),kp=provsOf('karthago').filter(i=>coastal(i)&&meerVon(i)===m);let z=kp[0];if(z==null){z=S.prov.findIndex((P,i)=>coastal(i)&&isAct(i)&&meerVon(i)===m&&P.owner!=='rom');S.prov[z].owner='karthago';}S.prov[z].b.port=2;o.ort=PROV_DEF[z].id;const fl=S.fleets[0];fl.str={m:MEERE[m-1].id,sp:0};meerSperren();o.vor=blockaded(z);o.ein0=provIncome(z);fl.str.sp=1;meerSperren();o.nach=blockaded(z);o.ein1=provIncome(z);o.sperren=Object.keys(S.see.sp).length;
  dip('rom','karthago').st='peace';o.friede=blockaded(z);dip('rom','karthago').st='war';fl.str.sp=0;meerSperren();o.auf=blockaded(z);return o;});ok('Hafensperre nur auf Befehl und im Krieg, höchstens zwei bei sechs Schiffen',!s.vor&&s.nach&&!s.friede&&!s.auf&&s.sperren<=2&&s.ein1<s.ein0,s);
// Streife: fährt hin, stellt Schwächere, eigener Kurs beendet sie
const st=await js(()=>{const o={},fl=S.fleets[0],p=fleetSeaPos(PI.latium);fl.x=p.x;fl.z=p.z;fl.mp=fleetRange(fl);meerSenden(fl,MEERE.findIndex(x=>x.id==='ion')+1);o.w=[Math.hypot(fl.x-p.x,fl.z-p.z)>1,MEERE[meerFl(fl)-1].id];for(let k=0;k<5&&meerFl(fl)!==meerZiel(fl);k++){S.turn++;meerRunde();fleetRound();o.r=k+1;}o.da=MEERE[meerFl(fl)-1].id;
  const q=meerPunkte(meerZiel(fl))[0];S.fleets.push({id:9002,f:'karthago',p:PI.karthago,x:fl.x+1.2,z:fl.z,n:2,hp:60,mp:0,mpv2:1,e:0,cargo:[],name:'Punier'});o.f0=meerFl(S.fleets[1])===meerZiel(fl);fl.mp=9;const n0=S.log.length;meerSchritt(fl);o.kampf=S.log.slice(n0).some(e=>/Seeschlacht/.test(e.t));o.str=!!fl.str;fl.mp=9;moveFleetTo(fl,p.x,p.z);o.aus=!fl.str;return o;});
ok('Streife fährt von selbst ins Gebiet',st.w[0]&&st.da==='ion',st);ok('Sie stellt schwächere Feinde und bleibt auf Streife',st.f0&&st.kampf&&st.str,st);ok('Eigener Kurs beendet die Streife',st.aus);
// Befehl per Tipp
await js(()=>{const fl=S.fleets.find(x=>x.f==='rom'),q=meerPunkte(meerVon(PI.latium))[1];fl.x=q.x;fl.z=q.z;fl.mp=9;fl.hp=100;fl.n=6;S.see.h={west:{f:'rom',t:1},ion:{f:'karthago',t:1},aeg:{f:'makedonien',t:1},ost:{f:'ptolemaeer',t:1}};S.fac.karthago.alive=S.fac.makedonien.alive=S.fac.ptolemaeer.alive=true;onFleetChip(fl.id);});await warte(1500);
await foto('see_leiste',4000);const kn=await p.$$eval('#lst .lsym button',L=>L.map(x=>x.innerText.trim()));ok('Leiste der Flotte zeigt „Streife“',kn.includes('Streife'),kn);
await p.locator('#lst .lsym button',{hasText:'Streife'}).click();await warte(1200);await foto('see_wahl');const w=await js(()=>({n:document.querySelectorAll('.mrk button').length,t:document.querySelector('.mrk').innerText.replace(/\s+/g,' '),raus:[...document.querySelectorAll('.mrk button')].filter(b=>b.scrollHeight>b.clientHeight+2).length}));ok('Seite mit höchstens sechs Meeren, nichts abgeschnitten',w.n>=3&&w.n<=6&&!w.raus,w);
await p.locator('.mrk button').first().click();await warte(1500);ok('Antippen schickt die Flotte los',await js(()=>!!S.fleets.find(x=>x.f==='rom').str&&!SZ.auf));
await p.evaluate(()=>{UI.fleet=S.fleets.find(x=>x.f==='rom').id;szMeer(UI.fleet);});await foto('see_wahl_an',1200);await js(()=>SZ.weg());
// Karte: Kosten und Bilder
await js(()=>{S.see.h={};meerSync();});await blick(14,39.5,15);const k0=await kosten();await js(()=>{S.see.h={west:{f:'rom',t:1},ion:{f:'karthago',t:1},aeg:{f:'makedonien',t:1},ost:{f:'ptolemaeer',t:1}};refresh();});await warte(1500);const k1=await kosten();ok('Schimmer kostet höchstens zwei Zeichenaufrufe',k1.aufrufe-k0.aufrufe<=2,{ohne:k0.aufrufe,mit:k1.aufrufe});
await foto('see_karte_fern');await blick(12,40.5,9);await foto('see_karte_nah');await blick(16,38,22);await foto('see_karte_weit');
// Alte Stände, Geschichten
const a=await js(()=>{const o={};const t=JSON.parse(JSON.stringify(S));delete t.see;delete t.momQ;delete t.flu;loadGame(t);closeModal();o.f0=income(S.player).see;endTurn();return o;});await warte(9000);ok('Alter Spielstand läuft weiter',a.f0===0&&await js(()=>!!S.see&&!busy));
ok('In Geschichten ohne Seegebiete',await js(()=>{const m=S.scen;S.scen={id:'x'};const r=!meerAn()&&meerHerr(1)===null&&meerFahrt('rom',0,1)===''&&!fluAn()&&!blzAn();S.scen=m;return r;}));
await T.ende('SEEGEBIET');})();
