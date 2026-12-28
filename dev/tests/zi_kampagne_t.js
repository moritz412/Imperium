// node -r ./cloud.js zi_kampagne_t.js – Folge „Stadt halten“ auf der Karte: Merker, Anzeige, Fall nach drei Runden, Besitzerwechsel.
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:620}});p.setDefaultTimeout(300000);const err=[];p.on('pageerror',e=>err.push(e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});await p.route(/fonts\.g/,r=>r.abort());
 await p.route(/\.html$/,r=>r.fulfill({body:fs.readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
 await p.goto(`http://localhost:${PORT}/imperium.html`,{timeout:300000});await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:300000});
 const R=await p.evaluate(()=>{newGame('rom');loadGame(S);closeModal();const R=[],ok=(t,c)=>R.push((c?'PASS ':'FAIL ')+t),pi=S.prov.findIndex((P,i)=>P.owner===S.player&&isAct(i)),P=S.prov[pi],alt='frei',hat=()=>S.log.filter(e=>/Zitadelle/.test(e.t)).length;
  zitNachSchlacht(pi,alt,{captured:true},{wahl:'sturm'});ok('Sturm: kein Merker',!P.zit);
  zitNachSchlacht(pi,alt,{captured:false},{wahl:'halten',besatzung:80});ok('nicht erobert: kein Merker',!P.zit);
  zitNachSchlacht(pi,alt,{captured:true},{wahl:'halten',besatzung:80});ok('Halten: Merker und Meldung',P.zit&&P.zit.r===3&&P.zit.n===80&&hat()===1);
  ok('Stadtseite nennt die Zitadelle: '+stadtProblem(pi).l,/Zitadelle/.test(stadtProblem(pi).t));
  zitRunde();zitRunde();ok('nach zwei Runden noch eingeschlossen',P.zit&&P.zit.r===1);zitRunde();ok('nach drei Runden gefallen',!P.zit&&hat()===2);
  zitNachSchlacht(pi,alt,{captured:true},{wahl:'halten',besatzung:5});P.owner='frei';zitRunde();ok('Besitzerwechsel löscht den Merker',!P.zit);P.owner=S.player;
  zitNachSchlacht(pi,alt,{captured:true},{wahl:'halten',besatzung:5});siegeRound();ok('Rundenwechsel zählt mit (siegeRound)',P.zit&&P.zit.r===2);return R;});
 R.forEach(z=>console.log(z));console.log(err.length?'FAIL Seitenfehler '+err.slice(0,3).join(' | '):'PASS keine Seitenfehler');await b.close();})();
