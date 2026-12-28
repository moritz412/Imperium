// node -r ./cloud.js balance_mess.js <fall> <saaten von-bis> [Tauschdatei.json] – Messlauf Kampfwerte ohne Bild (Computer gegen Computer, fester Zufall).
// Fälle: duell (gleiche Kosten, Rollen kreuzweise, Epoche 0-4) · feld (9 gegen 9, Spiegelheere) · vorlage (eingebaute Gefechte) · geschuetz (Geschütze und Schützen gegen stehendes Fußvolk) · jagd (Verfolgung) · kessel (Einkesselung, Elite)
// Tauschdatei: [["alter Text","neuer Text"],…] wird beim Laden in schlacht_spiel.html ersetzt – so lassen sich Werte vergleichen, ohne die Datei zu ändern. EP=0,1 begrenzt die Epochen, NUR=<Text> die Fälle, KARTE=<Saat>: anderes Gelände, NORM=1: Duelle gewöhnlicher Einheiten statt gleicher Kosten, HTML=<Datei>: andere Fassung messen, ART=1: Feldschlacht mit je einer Geschützeinheit, WEIT=15: jede Seite so viele Meter weiter hinten.
// Tote je Wuchttreffer zählen nur, solange das Ziel noch 60 % seiner Männer hat (sonst schießt das Geschütz in die Lücken).
// Je Gefecht eine Zeile „R {…}“; Auswertung: node balance_ausw.js <protokolle…>. Stürme auf Städte misst orte_mess.js.
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,FALL=process.argv[2]||'duell',[A,B]=(process.argv[3]||'1-2').split('-').map(Number),TAUSCH=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4])):[];
const EPS=(process.env.EP||'0,1,2,3,4').split(',').map(Number),NUR=process.env.NUR||'',SEITEN=+(process.env.SEITEN||3),T0=Date.now(),BUDGET=+(process.env.BUDGET||2100)*1000;
const MANN=process.env.NORM?{}:{spear:170,sword:120,missile:131,cav:43},R4=['spear','sword','cav','missile'],E=(s,rolle,epoche,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche,x,z},o||{});
const L=[];
for(let saat=A;saat<=(B||A);saat++){
 if(FALL==='duell')for(const ep of EPS)for(let i=0;i<4;i++)for(let j=i;j<4;j++){const t=saat%2,a=R4[t?j:i],b=R4[t?i:j];   // Seiten wechseln je Saat; Männer nach gleichen Kosten (Speer 60/120, Schwert 85/120, Schützen 65/100, Reiter 120/60)
   L.push({k:`e${ep} ${a}-${b}`,saat,ki:[1,1],max:900,e:[E(0,a,ep,0,-32,{mann:MANN[a]}),E(1,b,ep,0,32,{mann:MANN[b]})]});}
 if(FALL==='feld')for(const ep of EPS){const e=[];for(const s of[0,1]){const v=s?1:-1;for(const x of[-30,0,30])e.push(E(s,'sword',ep,x,60*v));for(const x of[-15,15])e.push(E(s,'spear',ep,x*3,74*v));e.push(E(s,'missile',ep,-12,40*v),E(s,'missile',ep,16,40*v),E(s,'cav',ep,72,66*v),E(s,'cav',ep,0,88*v,{tag:'gen',name:'Leibwache '+s,feldherr:'Feldherr '+s,mann:60,minFig:8,mult:{atk:1.8,def:1.8}}));if(process.env.ART)e.push(E(s,'art',ep,-40,92*v,{mann:30}));}
   L.push({k:'feld e'+ep,saat,ki:[1,1],max:1200,e});}
 if(FALL==='vorlage')for(const g of['karthago','makedonien','kelten','kreuzzug','neuzeit','napoleon'])L.push({k:g,saat,ki:[1,1],max:1200,g});
 if(FALL==='geschuetz')for(const[n,ep,o]of[['balliste',0],['onager',1],['blide',2],['bombarde',2,{variante:'bombarde'}],['kanone3',3],['kanone4',4]])for(const d of[90,150])L.push({k:`${n} ${d}m`,saat,ki:[0,0],max:150,halt:1,mutfest:saat%2,wucht:1,e:[E(0,'art',ep,0,-d/2,Object.assign({mann:30},o||{})),E(1,'sword',ep,0,d/2),E(1,'sword',ep,150,140)]});
 if(FALL==='geschuetz')for(const[n,ep,v,k]of[['wurfspeer',0,undefined,'latein'],['schleuder',0,'balear','iberisch'],['bogen',2,'lang','britisch'],['armbrust',2,'armbr','latein'],['muskete',3],['muskete4',4]])L.push({k:n+' '+(n==='wurfspeer'?35:60)+'m',saat,ki:[0,0],max:150,halt:1,mutfest:1,e:[E(0,'missile',ep,0,n==='wurfspeer'?-18:-30,{variante:v,kultur:k||'latein'}),E(1,'sword',ep,0,n==='wurfspeer'?17:30),E(1,'sword',ep,150,140)]});
 if(FALL==='jagd')for(const ep of[0,2,4])for(const v of['ohne','cav','sword','missile'])L.push({k:`jagd ${v}`,ep,saat,ki:[1,0],max:80,halt1:1,flucht:1,stand:1,e:[E(1,'sword',ep,0,10),E(1,'sword',ep,190,-140)].concat(v==='ohne'?[E(0,'sword',ep,-190,-140)]:[E(0,v,ep,0,-12)])});
 if(FALL==='kessel')for(const ep of[0,2,4]){const um=[E(0,'sword',ep,0,-24),E(0,'sword',ep,0,24),E(0,'sword',ep,-26,0),E(0,'sword',ep,26,0)],w=E(1,'sword',ep,-190,140);
   L.push({k:'kessel 4 Seiten',ep,saat,ki:[1,0],max:300,halt1:1,e:[E(1,'sword',ep,0,0),w].concat(um)},{k:'kessel 1 Seite',ep,saat,ki:[1,0],max:300,halt1:1,e:[E(1,'sword',ep,0,0),w,um[0]]});
   L.push({k:'leibwache gegen 2',ep,saat,ki:[1,0],max:300,halt1:1,e:[E(1,'sword',ep,0,0,{tier:1,rang:4}),w,um[0],um[2]]},{k:'neulinge gegen 2',ep,saat,ki:[1,0],max:300,halt1:1,e:[E(1,'sword',ep,0,0),w,um[0],um[2]]});}
}
const WEIT=+(process.env.WEIT||0);if(WEIT)for(const f of L)if(f.e)f.e=f.e.map(e=>Object.assign({},e,{z:e.z+Math.sign(e.z)*WEIT}));
const Q=L.filter(f=>!NUR||f.k.includes(NUR));let n=0;
async function arbeiter(b){const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
 await p.route(/schlacht_spiel\.html/,async r=>{let s=fs.readFileSync(process.env.HTML||__dirname+'/../proto/schlacht_spiel.html','utf8');for(const[a,z]of TAUSCH){if(s.split(a).length!==2)console.log('FEHLER Tausch '+(s.split(a).length-1)+'x: '+a.slice(0,90));s=s.split(a).join(z);}r.fulfill({body:s,contentType:'text/html; charset=utf-8'});});
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=${process.env.KARTE||0}&nacht=${process.env.NACHT||0}`.replace('&nacht=0','')+(process.env.TEMPO?'&tempo='+process.env.TEMPO:''));await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 await p.evaluate(()=>{window._raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;window._saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});
 while(Q.length&&Date.now()-T0<BUDGET){const f=Q.shift();const t0=Date.now();
  try{await p.evaluate(async f=>{let h=7;for(const c of f.k)h=h*31+c.charCodeAt(0)|0;_saat(h+f.saat*1009+(f.ep||0)*77);const S=SCHLACHT;if(S.phase==='schlacht')S.neu();
    const ok=await S.gefecht(f.g||{id:f.k+f.saat,n:'Messung',seiten:['A','B'],text:'',umgebung:'keine',einheiten:f.e});if(!ok)throw new Error('Gefecht nicht geladen');
    S.kiSeiten(!!f.ki[0],!!f.ki[1]);if(f.ki[0])S.units.forEach(u=>S.haltung(u.i,'angreifen'));/* Seite 0 steht sonst auf „halten“ und setzt nicht nach */if(f.halt)S.units.forEach(u=>S.haltung(u.i,'halten'));if(f.halt1)S.units.forEach(u=>u.side&&S.haltung(u.i,'halten'));_saat(h*3+f.saat*7919+(f.ep||0)*77);S.start();
    if(f.flucht)S.units[0].morale=0;
    window.DG=window._DG?{}:0;window._m={lk:0,la:null,z0:-1,t0:0,k0:null,U:S.units.map(()=>({w:null,f:null,ge:0,g0:0,nf:0,kes:0})),wl:[],gk:0,wn:0,nm:0};},f);
   let fertig=false;while(!fertig){fertig=await p.evaluate(f=>{const S=SCHLACHT,M=_m,t0=performance.now(),dt=f.wucht?.05:.5;
     while(S.phase==='schlacht'&&S.schlachtZeit<f.max&&performance.now()-t0<9000){
      const v=f.wucht?[S.geschosse.wucht||0,S.units[1].gef]:0;S.rechne(dt,1/20);const t=S.schlachtZeit;
      {const z=S.zaehler.schlaege+S.geschosse.gesamt+S.zaehler.ansturm+S.zaehler.kills;if(M.k0!=null){if(z!==M.z0||M.la==null){M.la=t;M.z0=z;}else M.lk=Math.max(M.lk,t-M.la);}}   // längste Lücke ohne Hieb, Schuss oder Tod nach der ersten Fühlung
      if(f.wucht&&(S.geschosse.wucht||0)===v[0]+1&&S.units[1].strength+S.units[1].gef-v[1]>=S.units[1].np*.6&&S.units[1].state!=='flieht')M.wl.push(S.units[1].gef-v[1]);
      if(f.mutfest)S.units[1].morale=S.units[1].def.mor;
      S.units.forEach((u,i)=>{const q=M.U[i];if(u.engaged&&M.k0==null)M.k0=t;if(q.w==null&&u.morale<35&&u.state!=='wartet')q.w=t;if(u.kessel)q.kes+=dt;
       const fl=u.state==='flieht'||u.state==='geflohen';if(fl&&q.f==null){q.f=t;q.g0=u.gef;q.s0=u.strength;q.nf++;}else if(!fl&&q.f!=null){q.ge+=u.gef-q.g0;q.f=null;}if(q.f!=null&&q.ff==null)q.ff=q.f;});
      if((f.flucht&&['geflohen','aufgerieben'].includes(S.units[0].state)))return true;
      if(f.k.startsWith('kessel')||f.k.includes('gegen 2'))if(['flieht','geflohen','aufgerieben'].includes(S.units[0].state)&&(['geflohen','aufgerieben'].includes(S.units[0].state)))return true;}
     return S.phase!=='schlacht'||S.schlachtZeit>=f.max;},f);}
   const r=await p.evaluate(f=>{const S=SCHLACHT,M=_m,z=S.zaehler,G=S.geschosse,s=[0,1].map(sd=>{const U=S.units.filter(u=>u.side===sd),g=k=>U.reduce((a,u)=>a+(typeof k==='function'?k(u):u[k]),0);
      return[g('np'),g('gef'),g('fled'),g('strength'),g(u=>{const q=M.U[u.i];return q.ge+(q.f!=null?u.gef-q.g0:0);}),g(u=>M.U[u.i].nf>0?1:0),g(u=>u.state==='aufgerieben'||u.strength<=0&&u.gef>=u.np*.9?1:0)];});
     const art={};for(const u of S.units){const k=u.gen?'gen':u.def.reit?'reit':u.art?'art':u.fern?'fern':'fuss',q=art[k]=art[k]||[0,0,0];q[0]+=u.np;q[1]+=u.gef;q[2]+=u.kills||0;}const kills=[0,0,0];for(const u of S.units)kills[u.art?2:u.fern?1:0]+=u.kills||0;const wk=M.U.map(q=>q.w).filter(x=>x!=null),ff=M.U.map(q=>q.ff).filter(x=>x!=null);
     return{lk:Math.round(M.lk),rest:S.schlachtZeit>800?S.units.filter(u=>u.strength>0&&u.state!=='geflohen').map(u=>[u.side,u.def.sym+(u.art?'/art':''),u.strength,u.mun,u.state,Math.round(u.cx),Math.round(u.cz),u.hasDest,u.vers]):undefined,e:S.phase==='schlacht'?'offen':S.ergebnis,t:Math.round(S.schlachtZeit),k0:M.k0==null?null:Math.round(M.k0),w:wk.length?Math.round(Math.min(...wk)):null,f:ff.length?Math.round(Math.min(...ff)):null,s,art,kl:kills,nk:[z.schlaege,z.parade,z.ausweich,z.treffer,z.ansturm,z.ansturmAbgewehrt],dg:window.DG&&Object.fromEntries(Object.entries(DG).map(([k,v])=>[k,Math.round(v*10)/10])),dt:window.DGT&&DGT.splice(0),fk:[G.gesamt,G.treffer,G.abgewehrt,G.verfehlt,G.wucht||0,G.wuchtMann||0],wl:f.wucht?M.wl:undefined,u0:f.flucht||f.k.includes('kessel')||f.k.includes('gegen')?[S.units[0].np,S.units[0].gef,S.units[0].fled,S.units[0].strength,S.units[0].state,Math.round(M.U[0].kes)]:undefined};},f);
   n++;console.log('R '+JSON.stringify(Object.assign({k:f.k,ep:f.ep,saat:f.saat,mf:f.mutfest,ms:Date.now()-t0},r)));
  }catch(e){console.log('FEHLER',f.k,f.saat,String(e.message).slice(0,300));await p.evaluate(()=>{if(SCHLACHT.phase==='schlacht')SCHLACHT.neu();}).catch(()=>0);}
 }}
(async()=>{const b=await chromium.launch();await Promise.all(Array.from({length:SEITEN},()=>arbeiter(b)));console.log('FERTIG',n,'offen',Q.length,'nach',Math.round((Date.now()-T0)/1000),'s');await b.close();})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
