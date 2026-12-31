// node -r ./cloud.js napo_mess.js <saaten von-bis> [fälle,…] – Napoleon-Schlacht messen (Befund C1/C6), ohne Bild, fester Zufall.
// HTML=<Datei>: andere Fassung messen (Vorher/Nachher). Je Gefecht eine Zeile „R {…}“, am Ende eine Tabelle. Hängt ein Gefecht, wird die Seite ersetzt.
const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772,[A,B]=(process.argv[2]||'1-20').split('-').map(Number),NUR=(process.argv[3]||'').split(',').filter(Boolean);
const SEITEN=+(process.env.SEITEN||3),TAUSCH=process.env.TAUSCH?JSON.parse(fs.readFileSync(process.env.TAUSCH)):[],T0=Date.now(),BUDGET=+(process.env.BUDGET||2000)*1000,HTML=process.env.HTML||__dirname+'/../proto/schlacht_spiel.html';
const E=(s,rolle,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche:4,x,z},o||{});
const G={variante:'grenad'},GA={variante:'garde'},K={variante:'kuerass'},H={variante:'husar'};
const feld=()=>{const e=[];for(const s of[0,1]){const v=s?1:-1;for(const x of[-30,0,30])e.push(E(s,'sword',x,60*v));for(const x of[-45,45])e.push(E(s,'spear',x,74*v));e.push(E(s,'missile',-12,40*v),E(s,'missile',16,40*v),E(s,'cav',72,66*v),E(s,'art',-55,80*v),E(s,'cav',0,88*v,{tag:'gen',name:'Leibwache '+s,feldherr:'Feldherr '+s,mann:60,minFig:8,mult:{atk:1.8,def:1.8}}));}return e;};
// art: feuer = beide stehen und feuern · sturm = Seite 0 greift an, Seite 1 steht · schuss = Geschütz auf stehendes Fußvolk · feld = Computer gegen Computer
const F={
  linie:{art:'feuer',e:[E(0,'missile',0,-30),E(1,'missile',0,30)]},
  fuesilier:{art:'feuer',e:[E(0,'spear',0,-30),E(1,'spear',0,30)]},
  spear_missile:{art:'frei',e:[E(0,'spear',0,-35),E(1,'missile',0,35)]},
  sword_missile:{art:'frei',e:[E(0,'sword',0,-35),E(1,'missile',0,35)]},
  spear_sword:{art:'frei',e:[E(0,'spear',0,-35),E(1,'sword',0,35)]},
  gren_frisch:{art:'sturm',e:[E(0,'sword',0,-35,G),E(1,'spear',0,10)]},
  gren_wankt:{art:'sturm',wankt:36,e:[E(0,'sword',0,-35,G),E(1,'spear',0,10)]},
  reiter_front:{art:'sturm',e:[E(0,'cav',0,-60,K),E(1,'spear',0,10)]},
  reiter_front_linie:{art:'sturm',e:[E(0,'cav',0,-60,K),E(1,'missile',0,10)]},
  reiter_flanke:{art:'sturm',quer:1,e:[E(0,'cav',0,-60,K),E(1,'spear',0,10)]},
  reiter_flanke_linie:{art:'sturm',quer:1,e:[E(0,'cav',0,-60,K),E(1,'missile',0,10)]},
  reiter_karree:{art:'sturm',karree:1,e:[E(0,'cav',0,-60,K),E(1,'spear',0,10)]},
  kanone_linie:{art:'schuss',e:[E(0,'art',0,-60,{mann:30}),E(1,'spear',0,60),E(1,'spear',150,140)]},
  kanone_karree:{art:'schuss',karree:1,e:[E(0,'art',0,-60,{mann:30}),E(1,'spear',0,60),E(1,'spear',150,140)]},
  feld9:{art:'feld',e:feld()},
  napoleon:{art:'feld',g:'napoleon'},
};
const Q=[];for(let saat=A;saat<=(B||A);saat++)for(const k of Object.keys(F))if(!NUR.length||NUR.includes(k))Q.push(Object.assign({k,saat},F[k]));
const ERG=[];
const frist=(p,ms,was)=>{let t;return Promise.race([p,new Promise((_,n)=>{t=setTimeout(()=>n(new Error('Zeit überschritten: '+was)),ms);})]).finally(()=>clearTimeout(t));};
async function seite(b){const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(300000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.route(/schlacht_spiel\.html/,r=>{let s=fs.readFileSync(HTML,'utf8');for(const[x,y]of TAUSCH){if(s.split(x).length!==2)console.log('FEHLER Tausch '+x);s=s.split(x).join(y);}const a='function geschossAufprall(q){';if(s.split(a).length!==2)console.log('FEHLER Zählstelle fehlt');
    s=s.split(a).join('function geschossAufprall(q){const F_=gFT[q]||U[gUq[q]].def.fern,g_=gefallen[0]+gefallen[1];_gA(q);const d_=gefallen[0]+gefallen[1]-g_;if(d_&&window._TOTE)window._TOTE[F_&&F_.typ===\'kanone\'?1:0]+=d_;}\nfunction _gA(q){');r.fulfill({body:s,contentType:'text/html; charset=utf-8'});});
  await frist((async()=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
    await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window._saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});})(),240000,'Laden');
  return p;}
async function gefecht(p,f){
  await frist(p.evaluate(async f=>{let h=7;for(const c of f.k)h=h*31+c.charCodeAt(0)|0;_saat(h+f.saat*1009);const S=SCHLACHT;if(S.phase==='schlacht')S.neu();
    const ok=await S.gefecht(f.g||{id:f.k+f.saat,n:'Messung',seiten:['A','B'],text:'',umgebung:'keine',einheiten:f.e});if(!ok)throw new Error('Gefecht nicht geladen');
    const feldF=f.art==='feld',frei=f.art==='frei';S.kiSeiten(feldF||frei,feldF||frei);S.units.forEach(u=>S.haltung(u.i,feldF||frei?'angreifen':'halten'));_saat(h*3+f.saat*7919);S.start();
    const z=S.units[1];if(f.wankt)z.morale=f.wankt;if(f.quer){z.f+=Math.PI/2;z.festF=z.f;}
    window._karree=null;if(f.karree){const u=S.units[1];u.faZ='karree';u.faT=.1;_karree=true;}window._TOTE=[0,0];window._t0=0;window._bef=0;},f),90000,f.k+' Aufbau');
  let fertig=false,runden=0;
  while(!fertig){if(++runden>80)throw new Error('zu viele Runden');fertig=await frist(p.evaluate(f=>{const S=SCHLACHT,t0=performance.now(),max=f.art==='schuss'?90:f.art==='feld'?900:420;
      const weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
      while(S.phase==='schlacht'&&S.schlachtZeit<max&&performance.now()-t0<9000){
        if(f.art==='sturm'&&S.schlachtZeit>=(f.karree?8:.1)&&S.schlachtZeit>=_bef){window._bef=S.schlachtZeit+4;const a=S.units[0];if(!weg(a)&&!a.engaged)S.angriff(0,1);}
        if(f.art==='schuss')S.units[1].morale=S.units[1].def.mor;
        S.rechne(.5,1/20);
        if(f.art!=='feld'&&f.art!=='schuss'&&(weg(S.units[0])||weg(S.units[1])))return true;}
      return S.phase!=='schlacht'||S.schlachtZeit>=max;},f),90000,f.k+' Lauf');}
  return await frist(p.evaluate(f=>{const S=SCHLACHT,U=S.units,sum=(sd,k)=>U.filter(u=>u.side===sd).reduce((a,u)=>a+u[k],0),weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
    let sieg=null;if(f.art==='feld')sieg=S.phase==='schlacht'?null:S.ergebnis==='sieg'?0:1;else{const a=weg(U[0]),b=weg(U[1]);sieg=b&&!a?0:a&&!b?1:null;}
    return{sieg,t:Math.round(S.schlachtZeit),tot:[sum(0,'gef'),sum(1,'gef')],np:[sum(0,'np'),sum(1,'np')],mus:_TOTE[0],kan:_TOTE[1],karree:_karree,schuss:S.geschosse.gesamt};},f),30000,f.k+' Ergebnis');
}
const PRO_SEITE=+(process.env.PRO_SEITE||6);
async function arbeiter(b){let p=null,zahl=0;
  while(Q.length&&Date.now()-T0<BUDGET){const f=Q.shift();
    try{if(zahl>=PRO_SEITE&&p){await frist(p.close(),10000,'Schliessen').catch(()=>0);p=null;}if(!p){p=await seite(b);zahl=0;}zahl++;const r=await gefecht(p,f);r.k=f.k;r.saat=f.saat;ERG.push(r);console.log('R '+JSON.stringify(r));}
    catch(e){console.log('FEHLER',f.k,f.saat,String(e.message).slice(0,200));if(p)await frist(p.close(),10000,'Schliessen').catch(()=>0);p=null;if(!f.zweit){f.zweit=1;Q.push(f);}}
  }}
function tabelle(){const M=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,P=x=>Math.round(x*100);
  console.log('\nFALL                 n  Sieg0% Sieg1%  Dauer  TotVerl% TotSieg%  Muskete/Kanone/Nahkampf %  ToteZiel');
  for(const k of Object.keys(F)){const L=ERG.filter(r=>r.k===k);if(!L.length)continue;const s0=L.filter(r=>r.sieg===0).length,s1=L.filter(r=>r.sieg===1).length,E_=L.filter(r=>r.sieg!=null),
    ver=M(E_.map(r=>r.tot[1-r.sieg]/r.np[1-r.sieg])),sie=M(E_.map(r=>r.tot[r.sieg]/r.np[r.sieg])),tot=L.reduce((a,r)=>a+r.tot[0]+r.tot[1],0)||1,mu=L.reduce((a,r)=>a+r.mus,0)/tot,ka=L.reduce((a,r)=>a+r.kan,0)/tot;
    console.log(k.padEnd(20)+String(L.length).padStart(3)+String(P(s0/L.length)).padStart(7)+String(P(s1/L.length)).padStart(7)+String(Math.round(M(L.map(r=>r.t)))).padStart(7)+String(P(ver)).padStart(9)+String(P(sie)).padStart(9)+'  '+(P(mu)+'/'+P(ka)+'/'+P(1-mu-ka)).padEnd(26)+M(L.map(r=>r.tot[1])).toFixed(1));}}
setTimeout(()=>{console.log('ABBRUCH Gesamtzeit');tabelle();process.exit(1);},BUDGET+200000);
(async()=>{const b=await chromium.launch();await Promise.all(Array.from({length:SEITEN},()=>arbeiter(b)));tabelle();console.log('FERTIG',ERG.length,'offen',Q.length,'nach',Math.round((Date.now()-T0)/1000),'s');await frist(b.close(),20000,'Ende').catch(()=>0);process.exit(0);})().catch(e=>{console.log('ABBRUCH',e.stack);process.exit(1);});
