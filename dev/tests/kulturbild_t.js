// Bilder je Kulturraum (v503): jedes Bild ladbar und im Spiel erreichbar, falsche Räume bekommen das allgemeine Bild. node -r ./cloud.js kulturbild_t.js [port]; Bild /tmp/bild_kultur.png
const {chromium}=require('playwright');const PORT=process.argv[2]||'8772';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}}),errs=[];p.setDefaultTimeout(300000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.route(/imperium\.html$/,r=>r.fulfill({body:require('fs').readFileSync(__dirname+'/../imperium.html'),contentType:'text/html; charset=utf-8'}));
await p.addInitScript(()=>{try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading').hidden);
let fail=0;const ok=(n,c,i='')=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n,i);};
const r=await p.evaluate(async()=>{newGame('rom');loadGame(S);closeModal();const me=S.player,F=S.fac[me],P=[...Object.keys(KU_LISTE).map(r=>'pk_ku_'+r),...Object.keys(KV_LISTE).map(r=>'pk_kv_'+r)],EV=[...new Set([KU_LISTE,KV_LISTE].flatMap(L=>Object.values(L)).flatMap(t=>t.split(' ').map(x=>x.split(':')[0])))];
 F.culO='chinesisch';S.epoch=2;const vor=heroImg('ev_thron',1,false),vorAlt=!!vor&&!Object.values(PKU).includes(vor)||!PKST.pk_ku_china;
 await Promise.all(P.map(pkLoad));const soll=P.flatMap(q=>PKREG[q]),bad=[],da=new Set();
 for(const k of soll){const i=new Image();i.src=PKU[k]||'';try{await i.decode();if(i.naturalWidth!==1024)bad.push(k);}catch(e){bad.push(k);}}
 const probe=(cul,reg)=>{F.culO=cul;TRC.reg[me]=reg;for(const E of[0,1,2,3,4]){S.epoch=E;for(const e of EV){const u=heroImg('ev_'+e,1,false);for(const k of soll)if(u===PKU[k])da.add(k);}}};
 for(const c of['chinesisch','indisch','japanisch','afrikanisch','habescha','persisch','keltisch','nordisch'])probe(c,'eu');probe('steppe','stp');probe('indigen','meso');probe('indigen','and');probe('indigen','na');probe('koreanisch','ko');probe('suedostasiatisch','sea');
 const an=(cul,reg,E,e='thron')=>{F.culO=cul;TRC.reg[me]=reg;S.epoch=E;return kulKey('ev_'+e);};
 const aus={rom:an('latein','eu',0),aegypten:an('aegyptisch','or',0),koreaMittel:an('koreanisch','ko',2),nordamerika:an('indigen','na',3),inkaMittel:an('indigen','and',2),azteken17:an('indigen','meso',3),britenNeu:an('britisch','eu',3),aethiopienMa:an('habescha','af',2)};
 const L=soll.map(k=>`<div style="width:98px;font:9px sans-serif;color:#000">${k.slice(3)}<img src="${PKU[k]}" style="width:98px"></div>`).join('');const d=document.createElement('div');d.id='bogen';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;display:flex;flex-wrap:wrap;overflow:hidden;zoom:.62';d.innerHTML=L;document.body.append(d);
 return{n:soll.length,bad,fehlt:soll.filter(k=>!da.has(k)),aus,vorAlt,vor:!!vor};});
ok(`${r.n} Bilder ladbar`,r.n>500&&!r.bad.length,r.bad.join(' '));ok('alle im Spiel erreichbar',!r.fehlt.length,r.fehlt.join(' '));ok('Bild auch vor dem Laden da',r.vor);
for(const k in r.aus)ok(k+': allgemeines Bild',r.aus[k]==='ev_thron',r.aus[k]);
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/bild_kultur.png'});ok('keine Seitenfehler',!errs.length,errs.join('|'));await b.close();console.log('FEHLER '+fail);process.exit(fail?1:0);})();
