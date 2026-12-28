// node -r ./cloud.js form_mess.js [gruppe] [port] – Messung „Formationen mit Wirkung“: Einzelgefechte, je Fall SAATEN (8) feste Saaten, Mittelwerte. Computer gegen Computer ohne Bild.
// Gruppen: phalanx · bogen · reiter · keil · peltast (ohne Angabe alle). HTML=<Datei> misst eine andere gebaute Schlachtseite (Vorher-Vergleich).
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
// 5 Peltasten (Wurfspeere, weichen aus) gegen Hopliten (Lechaion)
F.push({g:'peltast',k:'2 Peltasten gegen Hopliten',a:HO,b:VE,x:0,z:45,zwei:1,dauer:300,peltast:1});

(async()=>{const br=await chromium.launch(),Q=[];for(const f of F)if(!NUR||f.g===NUR)for(let s=1;s<=SAATEN;s++)Q.push({f,s});const R={};
async function arbeiter(){const p=await br.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(400000);p.on('pageerror',e=>console.log('FEHLER',e.message));await p.route(/fonts\.g/,r=>r.abort());
  if(process.env.HTML||TAUSCH.length)await p.route(/schlacht_spiel\.html/,r=>{let s=fs.readFileSync(process.env.HTML||__dirname+'/../proto/schlacht_spiel.html','utf8');for(const[a,z]of TAUSCH){if(s.split(a).length!==2)console.log('TAUSCH fehlt',a);s=s.replace(a,z);}r.fulfill({body:s,contentType:'text/html'});});
  let geladen='';
  while(Q.length){const{f,s}=Q.shift();const gel=f.hang?'mountain':'plain';
    try{if(geladen!==gel){await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=${gel}&gsaat=7&acker=0&wald=0&nacht=0`.replace('&nacht=0',''));await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');geladen=gel;
      await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window._saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});}
     const r=await p.evaluate(async({f,s})=>{let h=7;for(const c of f.k)h=h*31+c.charCodeAt(0)|0;_saat(h+s*1009);const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();
      // Hang: eine Stelle mit gleichmäßigem Gefälle suchen; gekämpft wird quer zum Hang (keiner steht höher)
      let ox=0,oz=0,dir=0;if(f.hang){let best=-1;for(let x=-80;x<=80;x+=10)for(let z=-60;z<=60;z+=10){const g=[S.hoehe(x+8,z)-S.hoehe(x-8,z),S.hoehe(x,z+8)-S.hoehe(x,z-8)].map(v=>v/16),m=Math.hypot(g[0],g[1]);
          const d=Math.atan2(g[0],g[1])+Math.PI/2,x2=x+Math.sin(d)*32,z2=z+Math.cos(d)*32,q=m-Math.abs(S.hoehe(x2,z2)-S.hoehe(x,z))*.05;if(m<.3&&q>best){best=q;ox=x;oz=z;dir=d;}}}
      const rot=(x,z)=>f.hang?[ox+x*Math.cos(dir)+z*Math.sin(dir),oz-x*Math.sin(dir)+z*Math.cos(dir)]:[x,z];
      const mk=(sd,o,x,z)=>{const[px,pz]=rot(x,z);return Object.assign({s:sd,epoche:0,x:px,z:pz},o);};
      const e=[mk(0,f.a,0,0),mk(1,f.b,f.x,f.z)];if(f.zwei)e.push(mk(1,f.b,f.x2!=null?f.x2:f.x+25,f.z2!=null?f.z2:f.z));
      e.push(mk(0,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},-190,-150),mk(1,{volk:'rom',kultur:'latein',rolle:'sword',mann:60},190,150));
      await S.gefecht({id:f.k+s,n:'M',seiten:['A','B'],text:'',umgebung:'keine',einheiten:e});S.kiSeiten(false,!!f.peltast);const U=S.units,A=U[0],B=U[1];U.forEach(u=>S.haltung(u.i,'halten'));
      const ziel=Math.atan2(B.cx-A.cx,B.cz-A.cz);A.f=f.x===0&&f.z<0?ziel+Math.PI:f.x&&!f.z?0:Math.abs(f.x)>20?dir:f.hang?dir:0;B.f=Math.atan2(A.cx-B.cx,A.cz-B.cz);
      for(const[u,b]of[[B,f.brB]])if(b){u.br=b;u.tief=Math.ceil(u.np/b);}
      S.start();
      const fA=f.fae||f.faeA;if(fA){S.faehigkeit(0,fA);}
      S.rechne(fA?7:.05,1/20);
      const leben=u=>{let l=0;for(let k=0;k<U.length*60;k++){const q=S.soldat(k);if(q&&q.unit===u.i&&q.st<=3)l+=Math.max(0,q.hp);}return l;};
      const L0=leben(A),t0=S.schlachtZeit,n=[A.strength,B.strength],max=f.dauer||900;
      if(f.schuss)S.angriff(1,0);else if(f.peltast){S.haltung(0,'angreifen');}else if(f.angreift==='a')S.angriff(0,1);else S.angriff(1,0);if(f.ang)S.angriff(2,0);
      const weg=u=>u.state==='flieht'||u.state==='geflohen'||u.state==='aufgerieben'||u.strength<=0;
      let kontakt=null,vA=null,vB=null;
      while(S.phase==='schlacht'&&S.schlachtZeit-t0<max){S.rechne(.5,1/20);if(kontakt==null&&(A.engaged||B.engaged))kontakt=S.schlachtZeit;
        if(f.peltast){if(!weg(A)&&!A.engaged){let b=null,bd=1e9;for(const v of U.slice(1,3))if(!weg(v)){const d=Math.hypot(v.cx-A.cx,v.cz-A.cz);if(d<bd){bd=d;b=v;}}if(b&&A.atkT!==b.i)S.angriff(0,b.i);}if(weg(A)||weg(U[1])&&weg(U[2]))break;}
        else if(!f.schuss&&(weg(A)||weg(B)&&(!f.zwei||weg(U[2]))))break;}
      const pz=(u,k)=>(n[k]-u.strength+0)/n[k],tot=u=>u.gef/u.np;
      const wb=weg(B)&&(!f.zwei||weg(U[2]));const M={enden:(weg(A)?'A':'')+(wb?'B':'')+(S.phase!=='schlacht'?'/'+S.phase:''),nei:ox||oz?Math.hypot(S.hoehe(ox+8,oz)-S.hoehe(ox-8,oz),S.hoehe(ox,oz+8)-S.hoehe(ox,oz-8))/16:0,sieg:f.schuss?0:wb&&!weg(A)?1:weg(A)&&!wb?0:.5,vA:100*tot(A),vB:100*tot(B),t:S.schlachtZeit-(kontakt!=null?kontakt:t0),lp:L0-leben(A),ab:S.geschosse.abgewehrt,tr:S.geschosse.treffer,kon:kontakt!=null?1:0};
      if(f.zwei&&f.peltast)M.vB=50*(tot(U[1])+tot(U[2]));return M;},{f,s});
     (R[f.k]=R[f.k]||[]).push(r);
    }catch(e){console.log('FEHLER',f.k,s,String(e.message).slice(0,200));geladen='';}}
  await p.close();}
await Promise.all(Array.from({length:+(process.env.SEITEN||3)},arbeiter));
for(const f of F){const L=R[f.k];if(!L)continue;const m=k=>(L.reduce((a,q)=>a+q[k],0)/L.length);
  if(f.schuss)console.log(`${f.k.padEnd(36)} n=${L.length} Leben verloren ${m('lp').toFixed(1)} · Treffer ${m('tr').toFixed(1)} · abgewehrt ${m('ab').toFixed(1)} · tot ${m('vA').toFixed(1)} %`);
  else console.log(`${f.k.padEnd(36)} n=${L.length} A siegt ${(100*m('sieg')).toFixed(0)} % · tot A ${m('vA').toFixed(1)} % · tot B ${m('vB').toFixed(1)} % · ${m('t').toFixed(0)} s · Leben A verl. ${m('lp').toFixed(1)} · Ende ${[...new Set(L.map(q=>q.enden))].map(e=>e+'×'+L.filter(q=>q.enden===e).length).join(' ')}${f.hang?' · Neigung '+m('nei').toFixed(2):''}`);}
await br.close();})();
