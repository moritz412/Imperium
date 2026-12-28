// Messung der Burg je Bauweise, Computer gegen Computer: node -r ./cloud.js burg_mess.js <art> [saaten=1,2,…,8] [stufe=2]
// Ausgabe je Schlacht: Sieg des Angreifers, Dauer, erreichter Hof, Finale; sekündlich geprüft, ob jemand in Mauer oder Fels steht und ob sich noch etwas tut.
const {chromium}=require('playwright');const PORT=process.env.PORT||'8772',ART=process.argv[2]||'hoehe',SAAT=(process.argv[3]||'1,2,3,4,5,6,7,8').split(',').map(Number),ST=+process.argv[4]||2;
(async()=>{const b=await chromium.launch(),errs=[],R=[];
 for(const saat of SAAT){const p=await b.newPage({viewport:{width:800,height:520}});p.setDefaultTimeout(900000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=${saat}&burg=${ST}&art=${ART}&bsaat=${saat}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
  const t0=Date.now();const e=await p.evaluate(saat=>{window.requestAnimationFrame=()=>0;const S=SCHLACHT,o=S._bu;let z=4711+saat*977;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    S.neu();S.kiSeiten(true,true);S.start();const at=S._wa.seite===1?0:1;let bad=0,n=0,hof=0,weg=[0,0];const Th={};
    while(S.phase==='schlacht'&&S.schlachtZeit<1300){S.rechne(2,1/20);const h=S.burg.hof;if(h>hof){hof=h;Th[h]=Math.round(S.schlachtZeit);}for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const q=S.soldat(id);if(q.st>2)continue;n++;if(o.frei(u.side===at?1:2,q.x,q.z)<-.3)bad++;}}
    const d=S.ergebnisDaten();const n_=[0,1].map(s=>d.einheiten.filter(q=>q.seite===s).reduce((a,q)=>a+q.np,0)),g_=[0,1].map(s=>d.einheiten.filter(q=>q.seite===s).reduce((a,q)=>a+q.gefallen,0));
    return{sieg:!!d.sieg,t:Math.round(S.schlachtZeit),ph:S.phase,hof,von:S.burg.von,Th,fin:d.burg.ergebnis&&d.burg.ergebnis.wahl,bad,n,n_,g_,offen:S.burg.offen,leiter:S.burg.leiter};},saat);
  R.push(e);console.log('SCHLACHT '+JSON.stringify({art:ART,saat,...e,sek:Math.round((Date.now()-t0)/1000)}));await p.close();}
 const T=R.map(r=>r.t).sort((a,b)=>a-b),med=T.length%2?T[T.length>>1]:(T[T.length/2-1]+T[T.length/2])/2,s=R.filter(r=>r.sieg).length,bad=R.reduce((a,r)=>a+r.bad,0),n=R.reduce((a,r)=>a+r.n,0);
 console.log('MESS '+JSON.stringify({art:ART,stufe:ST,n:R.length,siege:s,anteil:Math.round(s/R.length*100),median:med,von:T[0],bis:T[T.length-1],haengt:R.filter(r=>r.ph!=='ende').length,inMauer:+(bad/Math.max(1,n)*100).toFixed(3),fehler:errs.slice(0,3)}));
 await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
