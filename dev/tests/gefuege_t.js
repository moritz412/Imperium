// node -r ./cloud.js gefuege_t.js <mess|bild|zeit> [szenen,…] [alt,neu] – Gefüge im Schlachtkern: Abstände, Gleiten, Nachrücken (mess), Bilder nah, aus Spielhöhe und als Folge (bild), Rechenzeit (zeit)
// Szenen: linie (Römer gegen Römer) · kelten (Kelten gegen Römer) · phalanx · hopliten · schildwall (fa) · kessel. Bilder: /tmp/bild_gf_<szene>_<stand>_<ansicht>.png
const{chromium}=require('playwright');const PORT=process.env.PORT||8772,ART=process.argv[2]||'mess',ALLE=['linie','kelten','phalanx','hopliten','schildwall','kessel'],SZ=(process.argv[3]&&process.argv[3]!=='alle'?process.argv[3].split(','):ALLE),ST=(process.argv[4]||'alt,neu').split(',');
const E=(s,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x,z},o||{}),KE={volk:'arverner',kultur:'keltisch',variante:'langschw'},PH={volk:'makedonien',kultur:'griechisch',rolle:'spear',variante:'phalanx'},HO={volk:'athen',kultur:'griechisch',rolle:'spear',variante:'hoplit'},SW={volk:'angelsachsen',kultur:'germanisch',rolle:'spear',epoche:1};
const F={linie:[E(0,0,-9),E(1,0,9)],kelten:[E(0,0,-9),E(1,0,9,KE)],phalanx:[E(0,0,-10,PH),E(1,0,10)],hopliten:[E(0,0,-9,HO),E(1,0,9,HO)],schildwall:[E(0,0,-10,SW),E(1,0,12,Object.assign({},KE,{epoche:1}))],kessel:[E(0,0,0),E(0,170,-140),E(1,0,16),E(1,0,-16),E(1,17,0),E(1,-17,0)]};
const med=(a,q=.5)=>a.length?a.sort((x,y)=>x-y)[Math.min(a.length-1,(a.length*q)|0)]:NaN;
(async()=>{const b=await chromium.launch();let fehler=0;for(const st of ST){const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>{fehler++;console.log('FEHLER',e.message);});await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${ART==='bild'?'mittel':'niedrig'}&klima=gemaessigt&gel=plain&acker=0&wald=0&saat=5${st==='alt'?'&gefuege=alt':''}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.evaluate(()=>{SCHLACHT.regieAus&&0;window._lauf=(s,D=1/20)=>{const S=SCHLACHT;for(let t=0;t<s-1e-6;t+=D){S.rechne(D/2,D);S._gf();}};});
 for(const sz of SZ){
  const fa=await p.evaluate(async([e,sz])=>{let z=4711;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'gf_'+sz,n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,false);S.units.forEach(u=>S.haltung(u.i,sz==='phalanx'&&u.side===0||sz==='kessel'?'halten':'angreifen'));S.start();S.pause(true);S.regieAus();
   if(sz==='schildwall')S.faehigkeit(0,'schildwall');S.kamera(1,.5,25,0,0);
   if(sz!=='kessel')S.units.forEach(u=>{if(!(sz==='phalanx'&&u.side===0))S.angriff?S.angriff(u.i,u.side?0:1):0;});return[S.units.map(u=>[u.name,u.gat,u.fa,u.def.pakId])];},[F[sz],sz]);console.log(st,sz,JSON.stringify(fa));
  if(sz==='kessel')await p.evaluate(()=>{const S=SCHLACHT;_lauf(6);S.units[0].morale=10;_lauf(7);});else await p.evaluate(()=>_lauf(9));
  if(ART==='mess'||ART==='zeit'){const r=await p.evaluate(()=>{const S=SCHLACHT,U=S.units,g=[],g3=[],ab=[],gl=[],cl={},eng=[],off=[],um=[],fu=[];let fr=0,mz=0,alt={},vorn={};
    for(let t=0;t<30;t+=.05){S.rechne(.02,.05);const q0=performance.now();S._gf();mz+=performance.now()-q0;fr++;const M={};
     for(const u of U){if(!u.engaged||u.state==='flieht')continue;let n=0;for(let s=0;s<u.br*u.tief;s++){const id=u.occ[s];if(id<0||S.soldat(id).st!==1)continue;const m=M[id]=S.bildMann(id);m.w=(s/u.br)|0;m.u=u;m.id=id;if(m.um)n++;
       const k=u.i+':'+(s%u.br);if(!m.w){if(vorn[k]!==undefined&&vorn[k].id!==id)vorn[k].t=t;if(!vorn[k])vorn[k]={};vorn[k].id=id;}
      }um.push(n);}
     if(fr%4===0)for(const id in M){const m=M[id],so=S.soldat(id),L=Object.values(M);off.push(Math.hypot(m.x-so.x,m.z-so.z));
       if(m.w===1&&!m.um){const v=M[m.u.occ[m.u.occ.indexOf(+id)-m.u.br]];if(v&&!v.um)g.push(Math.hypot(v.x-m.x,v.z-m.z));}if(m.w===2&&!m.um){const v=M[m.u.occ[m.u.occ.indexOf(+id)-m.u.br]];if(v&&!v.um)g3.push(Math.hypot(v.x-m.x,v.z-m.z));}
       let e=9,a=9;for(const q of L){if(q===m)continue;const d=Math.hypot(q.x-m.x,q.z-m.z);if(q.u.side!==m.u.side)e=Math.min(e,d);else a=Math.min(a,d);}if(!m.w)ab.push(e);eng.push(Math.min(a,e));
       const k=m.u.side+(m.w>1?'c':m.w?'b':'a');cl[k]=cl[k]||{};cl[k][m.clip]=(cl[k][m.clip]||0)+1;}
     for(const id in M){const m=M[id],a=alt[id];if(a&&a.clip===m.clip&&m.tempo){const v=Math.hypot(m.x-a.x,m.z-a.z)/.05;gl.push(Math.abs(v-Math.abs(m.sp)*m.tempo*m.gr));}else if(a&&!m.tempo){const v=Math.hypot(m.x-a.x,m.z-a.z)/.05;fu.push(v);}}alt=M;}
    return{g,g3,ab,gl,eng,off,um:um.reduce((a,x)=>Math.max(a,x),0),cl,ms:mz/fr,fu,gef:S.gefallen.slice()};});
   const k=(a,n=2)=>med(a).toFixed(n)+' / '+med(a,.9).toFixed(n);console.log(`MESS ${st} ${sz}: Glied1-2 ${k(r.g)} Glied2-3 ${k(r.g3)} | Gegner vorn ${k(r.ab)} | unter 0,45 m ${(100*r.eng.filter(x=>x<.45).length/r.eng.length).toFixed(1)}% | Gehclip gegen Weg ${k(r.gl)} m/s | Stehclip bewegt sich ${k(r.fu)} m/s | Versatz ${k(r.off)} | Umfassende max ${r.um} | ${r.ms.toFixed(3)} ms je Bild | tot ${r.gef}`);
   for(const q in r.cl){const s=Object.values(r.cl[q]).reduce((a,x)=>a+x,0);console.log('  ',q,Object.entries(r.cl[q]).sort((a,b)=>b[1]-a[1]).slice(0,11).map(([n,x])=>n+' '+Math.round(100*x/s)).join(' '));}}
  if(ART==='bild'){const W=await p.evaluate(()=>{const u=SCHLACHT.units[0];return{x:u.mx,z:u.mz,f:u.f};});const G=await p.evaluate(()=>{const S=SCHLACHT,u=S.units[0],L=[];for(const id of u.occ)if(id>=0)L.push(S.soldat(id));const fx=Math.sin(u.f),fz=Math.cos(u.f);L.sort((a,b)=>(b.x*fx+b.z*fz)-(a.x*fx+a.z*fz));const V=L.slice(0,8);return[V.reduce((a,s)=>a+s.x,0)/V.length,V.reduce((a,s)=>a+s.z,0)/V.length];});
   const bild=async(n,a,e,d,x,z)=>{await p.evaluate(q=>SCHLACHT.kamera(...q),[a,e,d,x,z]);await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/bild_gf_${sz}_${st}_${n}.png`});};
   const kes=sz==='kessel',X=kes?[W.x,W.z]:G,hx=Math.cos(W.f),hz=-Math.sin(W.f);
   await bild('nah',W.f+1.25,.16,kes?12:9,X[0]+hx*(kes?0:1),X[1]+hz*(kes?0:1));await bild('schraeg',W.f+.9,.55,kes?17:15,X[0],X[1]);await bild('spiel',W.f+1.0,.8,48,X[0],X[1]);if(sz==='kelten')await bild('ecke',W.f+1.9,.6,13,X[0]+hx*6,X[1]+hz*6);
   for(let k=0;k<4;k++){await p.evaluate(()=>_lauf(.3));await bild('f'+k,W.f+1.2,.28,kes?11:8,X[0]+hx,X[1]+hz);}
   if(sz==='kelten'||kes){await p.evaluate(()=>_lauf(8));await bild('spaet',W.f+1.0,.7,kes?20:24,X[0],X[1]);}}
 }await p.close();}
 console.log(fehler?'FAIL '+fehler+' Fehler':'PASS keine Seitenfehler');await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
