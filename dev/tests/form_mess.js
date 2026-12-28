// node -r ./cloud.js form_mess.js [gruppe] [port] – Messung „Formationen mit Wirkung“: Einzelgefechte, je Fall SAATEN (8) feste Saaten, Mittelwerte. Computer gegen Computer ohne Bild.
// Gruppen: phalanx · bogen · reiter · keil · peltast · volk · spaet (Epochen 2–4, Einzelgefechte) · volk2 · volk3 · volk4 (ohne Angabe alle). HTML=<Datei> misst eine andere gebaute Schlachtseite (Vorher-Vergleich).
const {chromium}=require('playwright'),fs=require('fs');
const PORT=process.argv[3]||process.env.PORT||8772,NUR=process.argv[2]||'',SAATEN=+(process.env.SAATEN||8),TAUSCH=process.env.TAUSCH?JSON.parse(fs.readFileSync(process.env.TAUSCH,'utf8')):[];
const PH={volk:'makedonien',kultur:'griechisch',variante:'phalanx',rolle:'spear',mann:170},HO={volk:'sparta',kultur:'griechisch',variante:'hoplit',rolle:'spear',mann:150},
  RO={volk:'rom',kultur:'latein',rolle:'sword',mann:120},KE={volk:'arverner',kultur:'keltisch',rolle:'sword',mann:150},GE={volk:'sueben',kultur:'germanisch',rolle:'sword',mann:130},
  BO={volk:'persien',kultur:'persisch',rolle:'missile',mann:130},CAV={volk:'makedonien',kultur:'griechisch',rolle:'cav',mann:45},VE={volk:'rom',kultur:'latein',rolle:'missile',mann:131};
const F=[];
// 1 Phalanx gegen Schwert: A steht (Blick +z), B greift an
const ORT={frontal:[0,32],seite:[18,0],ruecken:[0,-20]};
for(const[n,[x,z]]of Object.entries(ORT)){F.push({g:'phalanx',k:'Phalanx-Schwert '+n,a:PH,b:RO,x,z});F.push({g:'phalanx',k:'Hoplit-Schwert '+n,a:Object.assign({},HO,{mann:170}),b:RO,x,z});}
// vorn gebunden, ein zweiter Trupp kommt dazu: von vorn (Vergleich) oder von der Seite
for(const[n,o]of[['Phalanx',PH],['Hopliten',Object.assign({},HO,{mann:170})]])for(const[m,[x,z]]of[['beide vorn',[7,30]],['einer seitlich',[30,3]]])F.push({g:'phalanx',k:n+'-2 Schwert '+m,a:o,b:RO,x:0,z:14,zwei:1,x2:x,z2:z,ang:1,dauer:600});
F.push({g:'phalanx',k:'Phalanx-Schwert Hang',a:PH,b:RO,x:0,z:32,hang:1});
// 2 Bogen gegen stehende Ziele, gleiche Entfernung, 60 s
for(const[n,o,fae]of[['Phalanx',PH],['Hopliten',HO],['Hopliten geschlossen',HO,'schildwall'],['Schildwall Kelten',KE,'schildwall'],['Schildkröte',RO,'schildkroete'],['freier Kampf',KE],['Römer offen',RO]])
  F.push({g:'bogen',k:'Bogen auf '+n,a:Object.assign({},o,{mann:150}),b:BO,x:0,z:55,fae,dauer:60,schuss:1});
// 3 Reiter frontal und seitlich
for(const[n,o]of[['Phalanx',PH],['Hopliten',HO],['Schwert',RO]])for(const[m,[x,z]]of[['frontal',[0,70]],['seitlich',[70,0]]])F.push({g:'reiter',k:'Reiter-'+n+' '+m,a:o,b:CAV,x,z,dauer:45});
// 4 Keil gegen dünne und tiefe Linie (a = Angreifer mit oder ohne Keil, b = Linie)
for(const[n,br]of[['dünn',20],['tief',6]])for(const k of['ohne','Keil']){F.push({g:'keil',k:'Germanen '+k+' gegen Linie '+n,a:GE,b:RO,x:0,z:40,faeA:k==='Keil'?'keil':0,brB:br,angreift:'a'});
  F.push({g:'keil',k:'Reiter '+k+' gegen Linie '+n,a:CAV,b:RO,x:0,z:60,faeA:k==='Keil'?'keil':0,brB:br,angreift:'a',dauer:45});}
// 6 Völker gegeneinander: je 8 Einheiten bei gleichen Kosten (Mann = Grundzahl der Rolle / Preisfaktor der Sondertruppe), Seiten wechseln je Saat
const VOLK={Rom:{volk:'rom',kultur:'latein'},Makedonien:{volk:'makedonien',kultur:'griechisch',v:{spear:'phalanx'}},Griechen:{volk:'sparta',kultur:'griechisch',v:{spear:'hoplit'}},Kelten:{volk:'arverner',kultur:'keltisch'},Germanen:{volk:'sueben',kultur:'germanisch'}};
const MANN={spear:170,sword:120,missile:131,cav:43},PREIS={phalanx:+(process.env.P_PH||1.3),hoplit:+(process.env.P_HO||1.15)};
const heer=(N,s)=>{const o=VOLK[N],v=s?1:-1,e=(rolle,x,z)=>{const va=o.v&&!(process.env.OHNE||'').split(',').includes(N)&&o.v[rolle];return Object.assign({s,volk:o.volk,kultur:o.kultur,rolle,epoche:0,x,z:z*v,mann:Math.round(MANN[rolle]/(PREIS[va]||1))},va?{variante:va}:{});};
  return[e('spear',-14,50),e('spear',14,50),e('sword',-40,50),e('sword',40,50),e('missile',-18,62),e('missile',18,62),e('cav',-66,52),e('cav',66,52)];};
const NAMEN=Object.keys(VOLK);NAMEN.forEach((a,i)=>NAMEN.slice(i+1).forEach(b=>F.push({g:'volk',k:a+' – '+b,A:a,B:b,heer:1,a:{},b:{},x:0,z:50,dauer:900})));
// 7 Epochen 2–4 (Mittelalter, Frühe Neuzeit, Napoleon): typische Paarungen vorn/Seite/Rücken, gegen Reiter, gegen Geschosse
const L=(rolle,mann,x)=>Object.assign({volk:'x',kultur:'latein',rolle,mann},x),E2=o=>Object.assign({},o,{epoche:2}),E3=o=>Object.assign({},o,{epoche:3}),E4=o=>Object.assign({},o,{epoche:4});
const SPAET={2:{sw:L('sword',150),rt:L('cav',45),bg:L('missile',130),
    a:{Speerträger:[L('spear',150)],Speerwall:[L('spear',150),'schildwall'],Pikeniere:[L('spear',150,{variante:'pikenier'})]},k:{Ritter:L('cav',45),'Ritter Keil':L('cav',45,{_f:'keil'})},r:{Bogenreiter:L('cav',45,{kultur:'steppe',variante:'mongbog'})}},
  3:{sw:L('sword',150),rt:L('cav',45),bg:L('missile',130),a:{Pikeniere:[L('spear',150)],Pikenwall:[L('spear',150),'schildwall'],Musketiere:[L('missile',150)]},k:{Reiter:L('cav',45)},r:{}},
  4:{sw:L('sword',150),rt:L('cav',45),bg:L('missile',130),a:{Linie:[L('spear',150)],Grenadiere:[L('sword',150)],'Jäger':[L('missile',150,{variante:'jaeger'})]},k:{Reiter:L('cav',45)},r:{}}};
for(const[ep,Q]of Object.entries(SPAET)){const M=o=>{const c=Object.assign({},o,{epoche:+ep});delete c._f;return c;},g='spaet',t='E'+ep+' ';
  for(const[n,[o,fae]]of Object.entries(Q.a)){
    for(const[m,[x,z]]of Object.entries(ORT))F.push({g,k:t+n+'-Schwert '+m,a:M(o),b:M(Q.sw),x,z,fae});
    for(const[m,[x,z]]of[['frontal',[0,70]],['seitlich',[70,0]]])F.push({g,k:t+'Reiter auf '+n+' '+m,a:M(o),b:M(Q.rt),x,z,fae,dauer:45});
    F.push({g,k:t+'Beschuss auf '+n,a:M(o),b:M(Q.bg),x:0,z:55,fae,dauer:60,schuss:1});}
  for(const[n,o]of Object.entries(Q.k))for(const br of[20,6])F.push({g,k:t+n+' gegen Schwert '+(br>9?'dünn':'tief'),a:M(o),b:M(Q.sw),x:0,z:60,faeA:o._f,brB:br,angreift:'a',dauer:45});
  for(const[n,o]of Object.entries(Q.r)){F.push({g,k:t+'Beschuss auf '+n,a:M(o),b:M(Q.bg),x:0,z:55,dauer:60,schuss:1});F.push({g,k:t+n+'-Schwert Nahkampf',a:M(o),b:M(Q.sw),x:0,z:32});}
}
// 9 Flanke und Rücken: gleiche Truppe gegen gleiche Truppe (A steht, B greift an; ausgegeben wird der Sieg des Angreifers B)
const GL={0:{Schwert:RO,Phalanx:PH,Hopliten:HO,Kelten:KE},1:{Schwert:L('sword',130,{kultur:'germanisch'}),Speer:L('spear',150,{kultur:'germanisch'})},2:{Speer:L('spear',150),Schwert:L('sword',130),Reiter:L('cav',45)},
  3:{Pike:L('spear',150),Schwert:L('sword',130),Reiter:L('cav',45)},4:{Linie:L('spear',150),Grenadiere:L('sword',130),Reiter:L('cav',45),Musketenfeuer:L('missile',130)}};
for(const[ep,Q]of Object.entries(GL))for(const[n,o]of Object.entries(Q))for(const[m,dreh]of[['vorn',0],['Seite',Math.PI/2],['Rücken',Math.PI]]){const e=Object.assign({},o,{epoche:+ep});F.push({g:'flanke'+ep,k:'E'+ep+' gleich '+n+' '+m,a:e,b:e,x:0,z:30,dreh,dauer:900,gleich:1,frei:!!process.env.FREI});}
// Reiterstoß im ganzen Gefecht (lange Dauer, 90 Reiter, damit der Ausgang offen ist)
for(const[ep,a,b]of[[0,CAV,RO],[2,L('cav',45),L('sword',130)]])for(const[n,br]of[['dünn',20],['tief',6]])for(const k of['ohne','Keil'])F.push({g:'stoss',k:'E'+ep+' Reiter '+k+' gegen Linie '+n,a:Object.assign({},a,{epoche:ep,mann:90}),b:Object.assign({},b,{epoche:ep}),x:0,z:60,faeA:k==='Keil'?'keil':0,brB:br,angreift:'a',dauer:600});
for(const[n,o]of[['Reiter',L('cav',60,{kultur:'arabisch'})],['Bogner',L('missile',200)],['Schwert',L('sword',130)]])F.push({g:'stoss',k:'E2 Ritter en haie gegen '+n,a:L('cav',60,{epoche:2}),b:Object.assign({},o,{epoche:2}),x:0,z:60,angreift:'a',dauer:600});
F.push({g:'peltast',k:'1 Peltast gegen Hopliten',a:HO,b:VE,x:0,z:45,dauer:300,peltast:1});
// 8 Völker der Epochen 2–4 bei gleichen Kosten (Mann = Grundzahl / Preisfaktor der Sondertruppe)
const KOST={lang:1.3,mongbog:1.05,tercio:1.45,janits:1.35,samurai:1.4,teppo:1.15,fluegelh:1.6,jaguar:1.2,voltig:.8,garde:1.5,jaeger:1.3};
const OHNE=(process.env.OHNE||'').split(',');
const VS={2:{England:['england','latein',{missile:'lang'}],Byzanz:['byzanz','griechisch'],Araber:['araber','arabisch'],Mongolen:['mongolen','steppe',{cav:'mongbog'}],China:['song','chinesisch']},
  3:{Spanien:['spanien','iberisch',{spear:'tercio'}],Osmanen:['osmanen','arabisch',{missile:'janits'}],Polen:['polen','slawisch',{cav:'fluegelh'}],Japan:['japan','japanisch',{sword:'samurai',missile:'teppo'}],Azteken:['azteken','indigen',{sword:'jaguar'}]},
  4:{Frankreich:['frankreich','latein',{missile:'voltig'}],England:['grossbritannien','latein',{missile:'jaeger'}],Russland:['russland','slawisch'],Osmanen:['osmanen','arabisch'],China:['qing','chinesisch']}};
for(const[ep,V]of Object.entries(VS)){const heerE=(N,s)=>{const[volk,kultur,v0={}]=V[N],v=OHNE.includes(N)?{}:v0,r=s?1:-1,e=(rolle,x,z)=>{const va=v[rolle];return Object.assign({s,volk,kultur,rolle,epoche:+ep,x,z:z*r,mann:Math.round(MANN[rolle]/(KOST[va]||1))},va?{variante:va}:{});};
    return[e('spear',-14,50),e('spear',14,50),e('sword',-40,50),e('sword',40,50),e('missile',-18,62),e('missile',18,62),e('cav',-66,52),e('cav',66,52)];};
  const N=Object.keys(V);N.forEach((a,i)=>N.slice(i+1).forEach(b=>F.push({g:'volk'+ep,k:'E'+ep+' '+a+' – '+b,A:a,B:b,heer:heerE,a:{},b:{},x:0,z:50,dauer:900})));}
// 5 Peltasten (Wurfspeere, weichen aus) gegen Hopliten (Lechaion)
F.push({g:'peltast',k:'2 Peltasten gegen Hopliten',a:HO,b:VE,x:0,z:45,zwei:1,dauer:300,peltast:1});

if(process.env.DEBUG)for(const f of F)if(new RegExp(process.env.DEBUG).test(f.k))f.dbg=1;
(async()=>{const br=await chromium.launch(),Q=[];for(const f of F)if(!NUR||f.g===NUR)for(let s=1;s<=SAATEN;s++)Q.push({f,s});const R={};
async function laden(p,gel){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=${gel}&gsaat=7&acker=0&wald=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window._saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});}
async function arbeiter(){const p=await br.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
  if(process.env.HTML||TAUSCH.length)await p.route(/schlacht_spiel\.html/,r=>{let s=fs.readFileSync(process.env.HTML||__dirname+'/../proto/schlacht_spiel.html','utf8');for(const[a,z]of TAUSCH){if(s.split(a).length!==2)console.log('TAUSCH fehlt',a);s=s.replace(a,z);}r.fulfill({body:s,contentType:'text/html'});});
  let geladen='';
  while(Q.length){const{f,s}=Q.shift();if(f.heer){const t=s%2,H=typeof f.heer==='function'?f.heer:heer,e=H(t?f.B:f.A,0).concat(H(t?f.A:f.B,1));try{if(geladen!=='plain'){await laden(p,'plain');geladen='plain';}const r=await p.evaluate(async({e,k,s})=>{let h=7;for(const c of k)h=h*31+c.charCodeAt(0)|0;_saat(h+s*1009);const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:k+s,n:'V',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(true,true);S.units.forEach(u=>S.haltung(u.i,'angreifen'));S.start();while(S.phase==='schlacht'&&S.schlachtZeit<900)S.rechne(5,1/20);const rest=sd=>S.units.filter(u=>u.side===sd&&u.state!=='flieht'&&u.state!=='geflohen').reduce((a,u)=>a+u.strength,0);return{w:S.ergebnis==='sieg'?0:S.ergebnis==='niederlage'?1:rest(0)>rest(1)?0:1,off:S.phase==='schlacht'?1:0,t:S.schlachtZeit};},{e,k:f.k,s});(R[f.k]=R[f.k]||[]).push({wA:(t?r.w===1:r.w===0)?1:0,t:r.t,off:r.off});}catch(x){console.log('FEHLER',f.k,s,String(x.message).slice(0,200));geladen='';}continue;}const gel=f.hang?'mountain':'plain';
    try{if(geladen!==gel){await laden(p,gel);geladen=gel;}
     const r=await p.evaluate(async({f,s})=>{let h=7;for(const c of f.k)h=h*31+c.charCodeAt(0)|0;_saat(h+s*1009);const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();
      // Hang: eine Stelle mit gleichmäßigem Gefälle suchen; gekämpft wird quer zum Hang (keiner steht höher)
      let ox=0,oz=0,dir=0;if(f.hang){let best=-1;for(let x=-80;x<=80;x+=10)for(let z=-60;z<=60;z+=10){const g=[S.hoehe(x+8,z)-S.hoehe(x-8,z),S.hoehe(x,z+8)-S.hoehe(x,z-8)].map(v=>v/16),m=Math.hypot(g[0],g[1]);
          const d=Math.atan2(g[0],g[1])+Math.PI/2,x2=x+Math.sin(d)*32,z2=z+Math.cos(d)*32,q=m-Math.abs(S.hoehe(x2,z2)-S.hoehe(x,z))*.05;if(m<.3&&q>best){best=q;ox=x;oz=z;dir=d;}}}
      const rot=(x,z)=>f.hang?[ox+x*Math.cos(dir)+z*Math.sin(dir),oz-x*Math.sin(dir)+z*Math.cos(dir)]:[x,z];
      const mk=(sd,o,x,z)=>{const[px,pz]=rot(x,z);return Object.assign({s:sd,epoche:0,x:px,z:pz},o);};
      const e=[mk(0,f.a,0,0),mk(1,f.b,f.x,f.schuss?200:f.z)];if(f.zwei)e.push(mk(1,f.b,f.x2!=null?f.x2:f.x+25,f.z2!=null?f.z2:f.z));
      if(f.gleich&&f.dreh&&!f.frei)e.push(mk(1,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},-0+Math.sin(f.dreh)*55,Math.cos(f.dreh)*55));   // ein Gegner steht vor der Front und bindet sie; FREI=1: allein (sie darf sich zuwenden)
      e.push(mk(0,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},-190,-150),mk(1,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},190,150));
      await S.gefecht({id:f.k+s,n:'M',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,!!f.peltast);const U=S.units,A=U[0],B=U[1];U.forEach(u=>S.haltung(u.i,'halten'));
      const ziel=Math.atan2(B.cx-A.cx,B.cz-A.cz);A.f=f.x===0&&f.z<0?ziel+Math.PI:f.x&&!f.z?0:Math.abs(f.x)>20?dir:f.hang?dir:0;B.f=Math.atan2(A.cx-B.cx,A.cz-B.cz);if(f.gleich)A.f=ziel+f.dreh;
      for(const[u,b]of[[B,f.brB]])if(b){u.br=b;u.tief=Math.ceil(u.np/b);}
      S.start();
      const fA=f.fae||f.faeA;if(fA){S.faehigkeit(0,fA);}
      S.rechne(fA||f.schuss?7:.05,1/20);if(f.schuss){S.versetzen(1,f.x,f.z);B.f=Math.PI;}   // Schützen erst in Reichweite, wenn die Ordnung steht: sonst verschießen sie ihren Vorrat vorher
      const leben=u=>{let l=0;for(let k=0;k<U.length*60;k++){const q=S.soldat(k);if(q&&q.unit===u.i&&q.st<=3)l+=Math.max(0,q.hp);}return l;};
      const L0=leben(A),t0=S.schlachtZeit,n=[A.strength,B.strength],max=f.dauer||900;
      if(f.schuss)S.angriff(1,0);else if(f.peltast){S.haltung(0,'angreifen');}else if(f.angreift==='a')S.angriff(0,1);else S.angriff(1,0);if(f.ang)S.angriff(2,0);
      const weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
      let kontakt=null,vA=null,vB=null,M0=null;
      while(S.phase==='schlacht'&&S.schlachtZeit-t0<max){S.rechne(.5,1/20);if(f.dbg&&s===1&&Math.round((S.schlachtZeit-t0)*2)%6===0){const q=u=>[u.strength,Math.round(u.morale),u.state[0],u.engaged?1:0,u.flank,u.umf||0,+u.f.toFixed(1),Math.round(u.mx),Math.round(u.mz),Math.round(u.mun||0)].join('/');(M0=M0||[]).push(Math.round(S.schlachtZeit-t0)+' A '+q(A)+' B '+q(B));}if(kontakt==null&&(A.engaged||B.engaged))kontakt=S.schlachtZeit;
        if(f.peltast&&!f.zwei){if(weg(A)||weg(B))break;if(!A.engaged&&A.atkT!==B.i)S.angriff(0,B.i);}else if(f.peltast){if(!weg(A)&&!A.engaged){let b=null,bd=1e9;for(const v of U.slice(1,3))if(!weg(v)){const d=Math.hypot(v.cx-A.cx,v.cz-A.cz);if(d<bd){bd=d;b=v;}}if(b&&A.atkT!==b.i)S.angriff(0,b.i);}if(weg(A)||weg(U[1])&&weg(U[2]))break;}
        else if(!f.schuss&&(weg(A)||weg(B)&&(!f.zwei||weg(U[2]))))break;}
      const pz=(u,k)=>(n[k]-u.strength+0)/n[k],tot=u=>u.gef/u.np;
      const wb=weg(B)&&(!f.zwei||weg(U[2]));const M={enden:(weg(A)?'A':'')+(wb?'B':'')+(S.phase!=='schlacht'?'/'+S.phase:''),nei:ox||oz?Math.hypot(S.hoehe(ox+8,oz)-S.hoehe(ox-8,oz),S.hoehe(ox,oz+8)-S.hoehe(ox,oz-8))/16:0,sieg:f.schuss?0:wb&&!weg(A)?1:weg(A)&&!wb?0:.5,vA:100*tot(A),vB:100*tot(B),t:S.schlachtZeit-(kontakt!=null?kontakt:t0),lp:L0-leben(A),ab:S.geschosse.abgewehrt,tr:S.geschosse.treffer,kon:kontakt!=null?1:0};
      if(M0)M.dbg=M0.slice(0,14);if(f.zwei&&f.peltast)M.vB=50*(tot(U[1])+tot(U[2]));return M;},{f,s});
     if(r.dbg)console.log('DBG '+f.k+'\n  '+r.dbg.join('\n  '));(R[f.k]=R[f.k]||[]).push(r);
    }catch(e){console.log('FEHLER',f.k,s,String(e.message).slice(0,200));geladen='';}}
  await p.close();}
await Promise.all(Array.from({length:+(process.env.SEITEN||3)},arbeiter));
for(const G of['volk','volk2','volk3','volk4']){const V={};let T=[];for(const f of F)if(f.g===G&&R[f.k]){const L=R[f.k],w=L.reduce((a,q)=>a+q.wA,0),n=L.length;(V[f.A]=V[f.A]||[0,0]);(V[f.B]=V[f.B]||[0,0]);V[f.A][0]+=w;V[f.A][1]+=n;V[f.B][0]+=n-w;V[f.B][1]+=n;T.push(...L.map(q=>q.t));console.log(f.k.padEnd(26),f.A,'siegt',w,'von',n,'· offen',L.reduce((a,q)=>a+q.off,0),'·',(L.reduce((a,q)=>a+q.t,0)/n).toFixed(0),'s');}
  if(T.length)console.log(G.toUpperCase()+' Siegquote '+Object.entries(V).map(([k,v])=>k+' '+(100*v[0]/v[1]).toFixed(0)+' % ('+v[1]+')').join(' · ')+' · mittlere Dauer '+(T.reduce((a,b)=>a+b,0)/T.length).toFixed(0)+' s');}
for(const f of F){const L=R[f.k];if(!L||f.heer)continue;const m=k=>(L.reduce((a,q)=>a+q[k],0)/L.length);
  if(f.gleich)console.log(`${f.k.padEnd(36)} n=${L.length} Angreifer siegt ${(100-100*m('sieg')).toFixed(0)} % · ${m('t').toFixed(0)} s`);else if(f.schuss)console.log(`${f.k.padEnd(36)} n=${L.length} Leben verloren ${m('lp').toFixed(1)} · Treffer ${m('tr').toFixed(1)} · abgewehrt ${m('ab').toFixed(1)} · tot ${m('vA').toFixed(1)} %`);
  else console.log(`${f.k.padEnd(36)} n=${L.length} A siegt ${(100*m('sieg')).toFixed(0)} % · tot A ${m('vA').toFixed(1)} % · tot B ${m('vB').toFixed(1)} % · ${m('t').toFixed(0)} s · Leben A verl. ${m('lp').toFixed(1)} · Ende ${[...new Set(L.map(q=>q.enden))].map(e=>e+'×'+L.filter(q=>q.enden===e).length).join(' ')}${f.hang?' · Neigung '+m('nei').toFixed(2):''}`);}
await br.close();})();
