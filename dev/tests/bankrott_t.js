// node -r ./cloud.js bankrott_t.js – das Bankrott-Fenster kommt nur bei Schulden und löscht nie Guthaben
const {start}=require('./krise_lib.js');const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
(async()=>{const{b,p}=await start();try{
 const r=await p.evaluate(()=>{newGame('rom');const f=S.player,F=S.fac[f],E=KIR_EV.bankrott,o={};F.gold=5000;o.voll=!!E.ok();F.gold=-300;o.schuld=!!E.ok();E.opts[0].fx(f);o.nach=F.gold;F.gold=5000;E.opts[0].fx(f);o.guthaben=F.gold;return o;});
 ok('Kein Fenster bei voller Kasse',r.voll===false,r);ok('Fenster bei Schulden',r.schuld===true,r);ok('Bankrott streicht die Schulden',r.nach===0,r);ok('Guthaben bleibt',r.guthaben===5000,r);
}catch(e){console.log('ABBRUCH '+e.message);R.push(false);}await b.close();process.exit(R.every(x=>x)?0:1);})();
