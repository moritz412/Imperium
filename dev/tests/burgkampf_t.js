// node -r ./cloud.js burgkampf_t.js [port] [teile] – Burgkampf: Breschen, Graben, Aufstellung, Schutz (Setzschilde, Schirme, Deckungsfeuer), Gerätebedienung, Zielzeichen.
// teile: Auswahl aus b (Bresche), g (Graben), a (Aufstellung), s (Schutz), h (Handhabung), z (Zielzeichen), k (Kolonne vor dem Tor). BILD=<ordner> für Bilder. Echtes iPad ist nicht getestet.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772',TEILE=process.argv[3]||'bgashzk',ARTEN=(process.env.ARTEN||'hoehe,ring,castello').split(',');   // ARTEN=castello: Teil s nur für eine Bauweise
const ok=(n,c,i='')=>console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));
(async()=>{const b=await chromium.launch(),errs=[];
 const seite=async(art,st,q='')=>{const p=await b.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(600000);p.on('pageerror',e=>errs.push(art+': '+e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=2&burg=${st}&art=${art}&bsaat=2${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(800);return p;};
 const hilfen=p=>p.evaluate(()=>{window.requestAnimationFrame=()=>0;const S=SCHLACHT;window.H={zufall(s){let z=4711+s*977;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},
   at(){return S._wa.seite===1?0:1;},weg(i){const u=S.units[i];for(const id of[...u.occ])if(id>=0)S.stirb(id);},neu(){H.zufall(1);if(S.phase!=='aufstellung')S.neu();S.kiSeiten(false,false);S.start();S.units.forEach((u,i)=>S.haltung(i,'halten'));},
   nah(){return S.units.map((u,i)=>i).filter(i=>{const u=S.units[i];return u.side===H.at()&&!u.fern&&!u.art&&!u.gen&&!u.def.reit;});},schuetzen(seite){return S.units.map((u,i)=>i).filter(i=>{const u=S.units[i];return u.side===seite&&u.fern&&!u.art;});},
   /* alles andere weg; zwei Einheiten der Burg bleiben weit abseits am Leben, sonst beginnt das Finale */nurLassen(L){const a=H.at();let n=0;S.units.forEach((u,i)=>{if(L.includes(i))return;if(u.side!==a&&!u.art&&!u.fern&&n<2){const w=S._bu.toW(150,n++?-70:-90);S.versetzen(i,w[0],w[1]);return;}H.weg(i);});S.rechne(.1,1/20);},zahl(i){return Math.max(0,S.units[i].strength);},
   bur(i){const u=S.units[i];return S._bu.toB(u.cx,u.cz);},setz(i,bx,bz){const w=S._bu.toW(bx,bz);S.versetzen(i,w[0],w[1]);},befehl(i,bx,bz){const w=S._bu.toW(bx,bz);S.befehl(i,w[0],w[1],true);},
   /* Lage zu einem Abschnitt: d>0 außen */lage(i,L){const b=H.bur(i);return[(b[0]-L.x)*L.n[0]+(b[1]-L.z)*L.n[1],(b[0]-L.x)*L.t[0]+(b[1]-L.z)*L.t[1]];},
   imFels(){const a=H.at();let n=0,bad=0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const q=S.soldat(id);if(q.st>2||S._em&&S._em.f.sGa[id]>1)continue;n++;if(S._bu.frei(u.side===a?1:2,q.x,q.z)<-.3)bad++;}return[bad,n];}};});

 /* ---- Breschen: erst dicht, dann begehbar ---- */
 if(TEILE.includes('b'))for(const art of['hoehe','ring','castello'])for(const st of[2,1]){const p=await seite(art,st);await hilfen(p);
  const r=await p.evaluate(()=>{const S=SCHLACHT,B=S._bre,aus={zahl:B.br.length,f:[]};if(!B.br.length)return aus;
    const lauf=(e,offen)=>{H.neu();const i=H.nah()[0];H.nurLassen([i]);if(offen)S._schaden(e.q,1e4);const L=e.L,a=B.pkt(L,e.A-1),z=B.pkt(L,-e.B-1);H.setz(i,a[0],a[1]);S.rechne(.2,1/20);H.befehl(i,z[0],z[1]);let fels=[0,0],min=99;
      for(let k=0;k<30;k++){S.rechne(2,1/20);const l=H.lage(i,L);min=Math.min(min,l[0]);if(k%3===0){const f=H.imFels();fels[0]+=f[0];fels[1]+=f[1];}}const u=S.units[i];return{d:H.lage(i,L).map(v=>+v.toFixed(1)),z:S._bu.zone(u.cx,u.cz),fels};};
    for(const e of[B.br[0],B.br[B.br.length-1]]){const zu=lauf(e,false),auf=lauf(e,true),R=S._bu.raster;let schutt=0;for(let k=0;k<R.HF.length;k++)schutt=Math.max(schutt,R.HF[k]-R.HF0[k]);aus.f.push({ring:e.q.ring,zu:[zu.z,...zu.d],auf:[auf.z,...auf.d],fels:auf.fels,schutt:+schutt.toFixed(1),innen:-e.hb});}
    return aus;});
  if(art==='castello'&&st===1)ok('castello/1: keine Bresche angeboten (Mauer steht über dem tiefen Felsgraben)',r.zahl===0,r.zahl);else ok(`${art}/${st}: Breschenziele vorhanden`,r.zahl>0,r.zahl);
  for(const f of r.f){ok(`${art}/${st} Hof ${f.ring}: geschlossen kommt niemand durch`,f.zu[0]<=f.ring,f);ok(`${art}/${st} Hof ${f.ring}: durch die Bresche begehbar, niemand in Mauer oder Fels`,f.auf[0]===f.ring+1&&f.schutt>.5&&f.fels[0]<=f.fels[1]*.01,f);}
  await p.close();}

 /* ---- Graben: erst nach dem Füllen passierbar ---- */
 if(TEILE.includes('g'))for(const art of['hoehe','ring','castello']){const p=await seite(art,2);await hilfen(p);
  const r=await p.evaluate(()=>{const S=SCHLACHT,B=S._bre,g=B.gr[0];if(!g)return null;const q=g.q,L=g.L,aus={};
    H.neu();let i=H.nah()[0];H.nurLassen([i]);const a=B.pkt(L,g.kante+6),z=B.pkt(L,g.hb+2.5);H.setz(i,a[0],a[1]);S.rechne(.2,1/20);H.befehl(i,z[0],z[1]);S.rechne(50,1/20);aus.vorher=H.lage(i,L).map(v=>+v.toFixed(1));
    H.neu();i=H.nah()[0];H.nurLassen([i]);H.setz(i,a[0],a[1]);S.rechne(.2,1/20);const nahLegen=()=>{const w=S._bu.toW(...a);for(const x of S._ger.L)if(x.art!=='ram'){x.x=w[0];x.z=w[1];}};nahLegen();aus.befehl=S._stB(i,q);const t0=S.schlachtZeit,T={};
    while(!g.voll&&S.schlachtZeit<t0+150){S.rechne(1,1/20);const s=Math.floor(g.f*3+.001);if(s>0&&!T[s])T[s]=+(S.schlachtZeit-t0).toFixed(0);if(g.f>0&&!T[0])T[0]=+(S.schlachtZeit-t0).toFixed(0);}
    aus.T=T;aus.mann=H.zahl(i);aus.fuellzeit=T[3]-T[0];
    let l=0;while(!q.leiter&&l<80){S.rechne(2,1/20);l+=2;}aus.leiter=q.leiter;H.befehl(i,z[0],z[1]);S.rechne(40,1/20);aus.nachher=H.lage(i,L).map(v=>+v.toFixed(1));aus.kante=+g.kante.toFixed(1);aus.fels=H.imFels();
    return aus;});
  ok(`${art}: Sturmstelle mit Graben`,!!r);if(r){ok(`${art}: ohne Füllen kommt niemand über den Graben`,!(r.vorher[0]<r.kante-2.5&&Math.abs(r.vorher[1])<6),r);ok(`${art}: in drei Stufen gefüllt, 30 bis 45 s Arbeit`,r.befehl&&r.T[1]&&r.T[2]&&r.T[3]&&r.fuellzeit>=28&&r.fuellzeit<=50,r.T);ok(`${art}: danach Leitern und über den Graben`,r.leiter&&r.nachher[0]<r.kante*.6&&Math.abs(r.nachher[1])<8&&r.fels[0]<=r.fels[1]*.01,r);}
  await p.close();}

 /* ---- Aufstellung: niemand schießt, niemand stirbt ---- */
 if(TEILE.includes('a'))for(const art of['hoehe','ring','castello']){const p=await seite(art,2);
  const vor=await p.evaluate(()=>SCHLACHT.units.map(u=>[u.strength,u.mun]));await p.waitForTimeout(9000);
  const r=await p.evaluate(v=>{const S=SCHLACHT,at=S._wa.seite===1?0:1;const still=S.units.every((u,i)=>u.strength===v[i][0]&&u.mun===v[i][1]);const unsicher=S.units.filter(u=>u.side===at&&!S._sw.sicher(u.cx,u.cz)).map(u=>u.name);
    window.requestAnimationFrame=()=>0;S.kiSeiten(false,false);S.start();S.units.forEach((u,i)=>S.haltung(i,'halten'));const a0=S.units.filter(u=>u.side===at).reduce((s,u)=>s+u.strength,0);S.rechne(20,1/20);return{still,unsicher,verlust:a0-S.units.filter(u=>u.side===at).reduce((s,u)=>s+Math.max(0,u.strength),0),phase:S.phase};},vor);
  ok(`${art}: vor „Beginnen“ schießt niemand, alle hinter der Schussweite`,r.still&&!r.unsicher.length,r);ok(`${art}: in den ersten 20 s ohne Befehl keine Verluste`,r.verlust===0,r.verlust);await p.close();}

 /* ---- Schutz: Setzschilde, Schirme, Deckungsfeuer, Vergleich Rammbock. Gerät liegt beim Trupp, der an der Linie „Schussweite der Burg“ losgeht ---- */
 if(TEILE.includes('s')){const M={};for(const art of ARTEN){const p=await seite(art,2);await hilfen(p);
  M[art]=await p.evaluate(()=>{const S=SCHLACHT,B=S._bre,g=B.gr[0],q=g.q,at=H.at();
    const besatzung=()=>S.units.map((u,i)=>i).filter(i=>S.units[i].side!==at&&S.units[i].fern&&!S.units[i].art);
    const setz=[0,0];for(let s=1;s<=8;s++)for(const an of[0,1]){S._sz.aus=!an;if(S.phase==='aufstellung')S.start();H.neu();H.zufall(s);const i=H.schuetzen(at)[0],D=besatzung();H.nurLassen([i,...D]);const k=S.units[D[0]],bk=S._bu.toB(k.cx,k.cz);H.setz(i,bk[0]+75,bk[1]);const n0=H.zahl(i);S.rechne(12,1/20);setz[an]+=n0-H.zahl(i);}
    S._sz.aus=false;
    const lauf=(s,o)=>{H.neu();H.zufall(s);if(o.ki)S.kiSeiten(false,true);   // Führung der Burg wie im Spiel: Schützen rücken über den Graben
     const i=H.nah()[0],D=besatzung(),A=o.deck?[H.schuetzen(at)[0]]:[];H.nurLassen([i,...D,...A]);const T=S._wa.L.find(x=>!x.k&&x.ring===0),tb=S._bu.toB(T.x,T.z);
      const a=o.ram?[S._sw.linie(tb[1])+4,tb[1]]:o.nah?B.pkt(g.L,g.kante+5):[S._sw.linie(g.L.z)+4,g.L.z],w=S._bu.toW(...a);H.setz(i,a[0],a[1]);for(const x of S._ger.L){x.x=w[0];x.z=w[1];}
      A.forEach(j=>{const c=B.pkt(g.L,g.kante+22,14);H.setz(j,c[0],c[1]);S.haltung(j,'angriff');});S.rechne(.2,1/20);const n0=H.zahl(i);S._stB(i,o.ram?T:q);let t=0;
      const ruhe=o.ki?S.units.map((u,k)=>k).filter(k=>{const u=S.units[k];return u.side!==at&&!u.fern&&!u.art&&u.strength>0;}):[];
      while((o.ram?!T.offen:!g.voll)&&t<200&&H.zahl(i)>0&&S.units[i].state!=='flieht'){ruhe.forEach((k,m)=>{const w=S._bu.toW(150,m?-90:-70);S.versetzen(k,w[0],w[1]);});S.rechne(2,1/20);t+=2;if(o.kahl&&g.schirme)for(const x of g.schirme)x.hp=0;}return[(n0-H.zahl(i))/n0*100,t];};
    const r={setz};for(const[n,o]of[['ohne',{}],['mit',{deck:1}],['kahl',{kahl:1}],['schirmOhne',{nah:1}],['schirmMit',{nah:1,deck:1}],['ram',{ram:1}],['kiOhne',{ki:1}],['kiMit',{ki:1,deck:1}]]){let v=0,t=0;for(let s=1;s<=8;s++){const x=lauf(s,o);v+=x[0];t+=x[1];}r[n]=+(v/8).toFixed(1);r[n+'Zeit']=+(t/8).toFixed(1);}return r;});
  await p.close();}
  console.log('MESSUNG Schutz (Verlust in % von 40 Mann, je 8 Saaten; setz = Gefallene Schützen in 12 s [ohne, mit] Setzschilde) '+JSON.stringify(M));
  const sum=k=>Object.values(M).reduce((a,m)=>a+m[k],0);
  ok('Setzschilde senken die Verluste der Schützen',Object.values(M).reduce((a,m)=>a+m.setz[1],0)<Object.values(M).reduce((a,m)=>a+m.setz[0],0)*.8,Object.values(M).map(m=>m.setz));
  ok('Schirme senken die Verluste beim Füllen',sum('ohne')<sum('kahl')*.85,[sum('ohne'),sum('kahl')]);ok('Deckungsfeuer senkt die Verluste beim Füllen',sum('mit')<sum('ohne')*.7,[sum('mit'),sum('ohne')]);
  for(const art of ARTEN){ok(`${art}: mit Führung der Burg kostet Füllen samt Anmarsch ohne Deckungsfeuer 28 bis 52 % (Richtwert 30 bis 45)`,M[art].kiOhne>=28&&M[art].kiOhne<=52,M[art].kiOhne);ok(`${art}: Deckungsfeuer senkt das spürbar, schützt aber nicht ganz (Ziel 12 bis 20 %)`,M[art].kiMit>=10&&M[art].kiMit<=23&&M[art].kiMit<M[art].kiOhne*.65,[M[art].kiMit,M[art].kiOhne]);}}

 /* ---- Gerät bedienen: echte Tippfolgen ---- */
 if(TEILE.includes('h')){const p=await seite('hoehe',2);
  const Z=()=>p.evaluate(()=>{const S=SCHLACHT,G=S._ger;return{frei:G.frei&&G.frei.id,g:G.L.map(g=>({id:g.id,art:g.art,u:g.u?g.u.i:-1})),u:S.units.map(u=>({wA:u.wA?u.wA.id:u.vorQ?u.vorQ.id:-1,gr:u.gr?u.gr.id:''})),z:S._sb.liste().map(e=>{const r=e.el.getBoundingClientRect();return{id:e.g.id,art:e.art,st:e.st,x:r.left+r.width/2,y:r.top+r.height/2};})};});
  const warte=async()=>{await p.waitForTimeout(600);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));};   // Zeichen werden je Bild gesetzt; auf langsamen Rechnern reicht eine feste Pause nicht
  const tipp=async(x,y)=>{await p.mouse.click(x,y);await warte();};
  const geraet=async id=>{const z=(await Z()).z.find(e=>e.id===id);if(!z)return false;await tipp(z.x,z.y);return true;};
  const karte=async i=>{const c=await p.evaluate(i=>{const d=document.querySelectorAll('#karten .karte')[SCHLACHT.units.filter(u=>u.side===0).findIndex(u=>u.i===i)];if(!d)return null;const r=d.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height*.6];},i);await tipp(c[0],c[1]);};
  const ziel=async k=>{const c=await p.evaluate(k=>{const e=SCHLACHT._zz.liste().find(e=>k?e.a===k:true);if(!e)return null;const r=e.el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.an];},k);if(!c)return null;await tipp(c[0],c[1]);return c;};
  await warte();const nah=await p.evaluate(()=>SCHLACHT.units.filter(u=>u.side===0&&!u.fern&&!u.art&&!u.gen&&!u.def.reit).map(u=>u.i)),[A,C]=nah;
  const s0=await Z();ok('Zeichen für Rammbock, Leitern, Faschinen sichtbar',['ram','lad','fasch'].every(a=>s0.z.some(e=>e.art===a)),s0.z.map(e=>e.art));
  const kameraZiel=()=>p.evaluate(()=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0);window._kam=window._kam||S._kam();S.kamera(Math.atan2(-q.nx,-q.nz),.62,75,q.x-q.nx*8,q.z-q.nz*8);}),kameraHeer=()=>p.evaluate(()=>{if(window._kam)SCHLACHT.kamera(..._kam);});
  for(const art of['ram','fasch','lad']){const g=s0.g.find(g=>g.art===art),zk=art==='ram'?'ram':art==='lad'?'leiter':'fasch';
   if(art==='lad')await p.evaluate(()=>SCHLACHT._bre.fuellen(SCHLACHT._bre.gr[0]));   // Leitern gibt es dort erst am gefüllten Graben
   await karte(A);await karte(A);await geraet(g.id);let s=await Z();ok(`${art}: antippen wählt (leuchtet)`,s.frei===g.id&&s.z.find(e=>e.id===g.id).st==='an',s.frei);
   await geraet(g.id);s=await Z();ok(`${art}: noch einmal antippen wählt ab`,!s.frei&&s.z.find(e=>e.id===g.id).st==='frei',s.frei);
   const g2=s.g.find(x=>x.id!==g.id);await geraet(g.id);await geraet(g2.id);s=await Z();ok(`${art}: Tipp auf anderes Gerät wechselt`,s.frei===g2.id,s.frei);await geraet(g2.id);
   await geraet(g.id);await karte(A);s=await Z();ok(`${art}: Gerät, dann Trupp = Trupp nimmt es`,s.u[A].gr===g.id&&!s.frei,s.u[A]);
   await kameraZiel();await warte();const z1=await ziel(zk);s=await Z();ok(`${art}: Ziel antippen gibt den Einsatz`,!!z1&&s.u[A].wA>=0,[zk,z1,s.u[A]]);
   const z2=await ziel(zk);s=await Z();ok(`${art}: Tipp auf das leuchtende Zeichen bricht ab, Gerät ist frei`,!!z2&&z2[2]&&s.u[A].wA<0&&!s.u[A].gr&&s.g.find(x=>x.id===g.id).u<0,[z2,s.u[A]]);
   await kameraHeer();await warte();s=await Z();const g3=s.z.find(e=>e.art===art&&e.st==='frei');
   if(g3){await geraet(g3.id);s=await Z();ok(`${art}: Trupp gewählt, Gerät antippen = dasselbe`,s.u[A].gr===g3.id,s.u[A]);
    await geraet(g3.id);s=await Z();ok(`${art}: Tipp auf das geführte Gerät legt es ab`,!s.u[A].gr&&s.g.find(x=>x.id===g3.id).u<0,s.u[A]);
    await karte(A);await karte(A);await geraet(g3.id);await karte(C);s=await Z();ok(`${art}: neu zugewiesen an einen anderen Trupp`,s.u[C].gr===g3.id&&!s.u[A].gr,[s.u[A],s.u[C]]);await geraet(g3.id);await karte(C);}
   else ok(`${art}: freies Gerät wieder sichtbar`,false,s.z);}
  /* in der Schlacht: Rammbock holen, abbrechen, wieder nehmen */
  await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.start();});await warte();
  let s=await Z();const ram=s.g.find(g=>g.art==='ram');if(ram){await karte(A);await geraet(ram.id);s=await Z();const h=s.u[A].gr===ram.id;await geraet(ram.id);s=await Z();ok('In der Schlacht: nehmen und wieder abstellen',h&&!s.u[A].gr&&!s.frei,s.u[A]);}
  await p.close();}

 /* ---- Zielzeichen unter der oberen Leiste, nicht auf der Hinweiszeile ---- */
 if(TEILE.includes('z'))for(const art of['hoehe','ring','castello']){const p=await seite(art,2);const r=[];
  for(const[el,d]of[[.3,60],[.75,55],[.25,120]]){r.push(await p.evaluate(async([el,d])=>{const S=SCHLACHT,q=S._wa.L.find(q=>!q.k&&q.ring===0);const i=S.units.findIndex(u=>u.side===0&&!u.fern&&!u.art&&!u.def.reit);S.waehlen?S.waehlen(i):document.querySelectorAll('#karten .karte')[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
     S.kamera(Math.atan2(-q.nx,-q.nz),el,d,q.x-q.nx*4,q.z-q.nz*4);return 1;},[el,d]));
   const c=await p.evaluate(()=>{const d=document.querySelector('#karten .karte'),r=d.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height*.6];});await p.mouse.click(c[0],c[1]);await p.waitForTimeout(2500);
   const u=await p.evaluate(()=>{if(!SCHLACHT._zz.liste().length){const d=document.querySelector('#karten .karte'),r=d.getBoundingClientRect();return null;}const R=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return r.height&&getComputedStyle(e).opacity>0?r:null;};const L=[R('kraft'),R('feinde'),R('hinweis')].filter(Boolean);
     return SCHLACHT._zz.liste().map(e=>e.el.getBoundingClientRect()).filter(a=>L.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)).length+'/'+SCHLACHT._zz.liste().length;});r.push(u);
   if(process.env.BILD||1)await p.screenshot({path:`/tmp/bild_zz_${art}_${d}.png`});}
  const L=r.filter(x=>typeof x==='string');ok(`${art}: Zielzeichen überdecken weder Leiste noch Hinweis`,L.length>0&&L.every(x=>x.startsWith('0/')),L);await p.close();}
 /* ---- Kolonne vor dem Tor: vier Trupps aufs Tor, kein Haufen auf der Brücke ---- */
 if(TEILE.includes('k'))for(const art of['hoehe','ring','castello']){const p=await seite(art,2);await hilfen(p);
  const r=await p.evaluate(()=>{const S=SCHLACHT;H.neu();const L=H.nah().slice(0,4),T=S._wa.L.find(q=>!q.k&&q.ring===0),D=[];H.nurLassen(L);L.forEach(i=>S._stB(i,T));S.rechne(45,1/20);
    const P=L.map(i=>[S.units[i].cx,S.units[i].cz]);P.forEach((a,i)=>P.slice(i+1).forEach(b=>D.push(Math.hypot(a[0]-b[0],a[1]-b[1]))));return{n:L.length,warten:L.filter(i=>S.units[i].wQ).length,abstand:+Math.min(...D).toFixed(1),amTor:P.filter(a=>Math.hypot(a[0]-T.x,a[1]-T.z)<22).length};});
  ok(`${art}: vier Trupps aufs Tor = einer vorn, die anderen dahinter in der Reihe`,r.warten===r.n-1&&r.abstand>5&&r.amTor<=1,r);await p.close();}
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,4));await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,900));process.exit(1);});
