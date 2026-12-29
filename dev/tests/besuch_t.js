// node -r ./cloud.js besuch_t.js – Besuch der Stadt (?besuch=rom): lädt ohne Fehler, Hauptbauten je Stand, Kamera nie in einem Haus, Einwohner bewegen sich,
// Stufen ändern nur das Viertel; dazu Zahlen gegen eine Schlachtstadt. Standbild-Blick ohne Oberfläche.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch(),err=[];
const seite=async q=>{const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());const t=Date.now();await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?${q}`);
  await p.waitForFunction(b=>b?window.STADTBESUCH&&document.getElementById('lade').style.display==='none':window.SCHLACHT&&SCHLACHT.phase==='aufstellung',q.includes('besuch='));p.ladeS=(Date.now()-t)/1000;return p;};
const zahlen=async p=>{await p.waitForTimeout(4000);return p.evaluate(async()=>Object.assign({},SCHLACHT.zeichnen,await (async()=>{let m=null;for(let i=0;i<4;i++){const z=await window.__zaehlen();if(!m||z.dreiecke<m.dreiecke)m=z;}return m;})(),window.__speicher(),{heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}));};
const Z={};const namen={};
for(const stand of['klein','gross']){
  const p=await seite(`besuch=rom&stand=${stand}&g=hoch`);Z[stand+' Straße']=await zahlen(p);console.log('geladen '+stand+' s',p.ladeS);
  const st=await p.evaluate(()=>STADTBESUCH.stand);namen[stand]=st.info.map(i=>i.name);ok(stand+': Hauptbauten aller vier Viertel und Curia',['markt','handwerk','heer','geist','curia'].every(q=>st.info.some(i=>i.q===q)),namen[stand]);
  const ui=await p.evaluate(()=>[...document.querySelectorAll('#esch *')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.matches('button,[role=button]')&&+getComputedStyle(e).opacity>0).map(e=>e.textContent.trim()));ok(stand+': nur der Knopf Zurück, keine Schlacht-Knöpfe',ui.length===1&&ui[0]==='Zurück',ui);
  /* Gehen: kreuz und quer, dabei jede Stellung prüfen */
  const g=await p.evaluate(()=>{const A=STADTBESUCH,s=A.stand;let n=0,schlecht=[],eng=[],weg=0,q=7;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;};
    const ziele=s.info.map(I=>[I.x+Math.sin(I.ry)*(I.ht+2),I.z+Math.cos(I.ry)*(I.ht+2)]);for(let i=0;i<14;i++){const a=z()*6.28,r=z()*s.rmax*.8;ziele.push([s.cx+Math.sin(a)*r,s.cz+Math.cos(a)*r]);}
    for(const Zt of ziele){if(A.geheZu(Zt[0],Zt[1]))weg++;for(let i=0;i<2000&&A.zustand.weg;i++){A.schritte(1,.08);const l=A.lage();n++;if(l.inBau||!l.roh||l.nah<.45)schlecht.push([+l.x.toFixed(1),+l.z.toFixed(1),l.inBau,l.frei,l.nah]);}for(let i=0;i<60;i++)A.schritte(1,.08);const s2=A.lage().sicht;if(s2<4){const l=A.lage();eng.push([+s2.toFixed(1),+l.x.toFixed(1),+l.z.toFixed(1),+Zt[0].toFixed(1),+Zt[1].toFixed(1),+A.zustand.yaw.toFixed(2),A.zustand.weg]);}}
    return{n,schlecht:schlecht.slice(0,5),zahl:schlecht.length,eng,weg,ziele:ziele.length};});
  ok(stand+': Kamera beim Gehen nie in einem Haus',g.n>300&&g.zahl===0&&g.weg>g.ziele*.8,g);
  ok(stand+': am Ziel steht die Kamera nie vor einer Wand (Sicht mindestens 4 m)',g.eng.length===0,g.eng);
  const sch=await p.evaluate(()=>STADTBESUCH.schmuck);ok(stand+': Türen, Läden, Inschriften, Putzschäden an den Wänden',sch.tuer>20&&sch.laden>5&&sch.schrift>3&&sch.schaden>20,sch);
  ok(stand+': keine Schlachtmarken',await p.evaluate(()=>SCHLACHT.units.length===0));
  /* Zoom: von der Straße in die Luft an vielen Stellen; nie unter einem Dach, sobald sie seitlich versetzt ist */
  const zo=await p.evaluate(()=>{const A=STADTBESUCH,s=A.stand;let schlecht=[],n=0;for(let k=0;k<30;k++){const a=k*2.4,r=s.PR+(k%10)*s.rmax*.07;A.setze({x:s.cx+Math.sin(a)*r,z:s.cz+Math.cos(a)*r,h:0,yaw:a});A.geheZu(s.cx+Math.sin(a)*r,s.cz+Math.cos(a)*r);for(let i=0;i<400&&A.zustand.weg;i++)A.schritte(1,.1);
      for(let h=0;h<=1.001;h+=.05){A.setze({h,yaw:a});const l=A.lage();n++;if(l.inBau||l.y<l.dach&&h<1)schlecht.push([h.toFixed(2),+l.y.toFixed(1),l.dach]);}A.setze({h:0});}return{n,zahl:schlecht.length,schlecht:schlecht.slice(0,6)};});
  ok(stand+': Kamera beim Zoomen nie in einem Haus oder Dach',zo.zahl===0,zo);
  /* Einwohner */
  const e=await p.evaluate(()=>{const A=STADTBESUCH;const a=A.leute;A.lauf(200,.05);const b=A.lauf(1,.05);let weit=0,weg=0;b.forEach((o,i)=>{const d=Math.hypot(o.x-a[i].x,o.z-a[i].z);if(d>1.5)weg++;});
    const c=A.lauf(1,.05).map(o=>({...o})),d=A.lauf(10,.05);let gleit=0;d.forEach((o,i)=>{const s=Math.hypot(o.x-c[i].x,o.z-c[i].z);if(s>.15&&!/^(gehen|tragen)(?!\w*_steht)/.test(o.clip)&&!/^(gehen|tragen)(?!\w*_steht)/.test(c[i].clip))gleit++;});
    let klone=0,eng=0;for(let i=0;i<d.length;i++)for(let j=i+1;j<d.length;j++){const r=Math.hypot(d[i].x-d[j].x,d[i].z-d[j].z);if(r<.3)eng++;if(r<1.1&&d[i].kit===d[j].kit&&d[i].art==='steht'&&d[j].art==='steht')klone++;}
    const clips={};d.forEach(o=>clips[o.clip]=(clips[o.clip]||0)+1);return{n:d.length,weg,gleit,klone,eng,clips};});
  ok(stand+': 55 bis 115 Einwohner',e.n>=55&&e.n<=115,e.n);
  /* 60 s Spielzeit, jede Sekunde gezählt: in Wänden, hängengeblieben (15 s keine 0,5 m), ineinander */
  const m=await p.evaluate(()=>{const A=STADTBESUCH;let wand=0,haengt=0,ineinander=0,proben=0,alt=A.leute;const bsp=[],bsh=[];const wege=alt.map(()=>0);let vor=alt;
    for(let s=1;s<=60;s++){const L=A.lauf(20,.05);L.forEach((o,i)=>{proben++;if(!A.roh(o.x,o.z)){wand++;if(bsp.length<4&&s%9===0)bsp.push(o);}wege[i]+=Math.hypot(o.x-vor[i].x,o.z-vor[i].z);});
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)<.4)ineinander++;vor=L;
      if(s%15===0){L.forEach((o,i)=>{if(o.art==='geht'&&Math.hypot(o.x-alt[i].x,o.z-alt[i].z)<.5&&wege[i]<.5){haengt++;if(bsh.length<4)bsh.push(o);}wege[i]=0;});alt=L;}}
    return{bsp,bsh,proben,wand,haengt,ineinander,geher:alt.filter(o=>o.art==='geht').length};});
  ok(stand+': 60 s Spielzeit – niemand in Wänden',m.wand===0,m);ok(stand+': 60 s – höchstens 2 Fälle von 15 s Stillstand',m.haengt<=2,m.haengt);ok(stand+': 60 s – Überlappungen (unter 0,4 m) selten',m.ineinander<=30,m.ineinander);ok(stand+': viele sind unterwegs, niemand gleitet im Stand',e.weg>=e.n*.3&&e.gleit===0,e);ok(stand+': keine gleichen Nachbarn im Stand, kaum Überlappung',e.klone===0&&e.eng<=1,e);
  /* Antippen eines Hauptbaus zeigt Name und Satz */
  const t=await p.evaluate(()=>{const A=STADTBESUCH;A.zuBau('curia',14);const I=A.stand.info.find(i=>i.q==='curia'),P=A.bildschirm(I.x,3,I.z);A.tippe(P[0],P[1]);const k=document.querySelector('#bes .bk');return{P,z:A.zustand,an:k.classList.contains('an'),n:k.querySelector('b').textContent,s:k.querySelector('p').textContent};});
  ok(stand+': Antippen zeigt Name und Satz',t.an&&t.n&&t.s.length>20,t);
  {const blicke={start:null,forum:s=>[s.cx+3,s.cz+s.PR*.7,Math.PI],strasse:s=>[s.cx+Math.sin(s.stra[0])*(s.PR+14),s.cz-Math.cos(s.stra[0])*(s.PR+14),-s.stra[0]],markt:'markt'};
    for(const[n,f]of Object.entries(blicke)){if(n==='markt')await p.evaluate(()=>STADTBESUCH.zuBau('markt',10,3));else if(f){const st2=await p.evaluate(()=>STADTBESUCH.stand);await p.evaluate(q=>STADTBESUCH.stelle(...q),f(st2));}
      await p.evaluate(()=>{STADTBESUCH.lauf(100,.05);STADTBESUCH.schritte(2,.05);});Z[stand+' '+n]=await zahlen(p);
      const nah=await p.evaluate(()=>{const A=STADTBESUCH;return A.leute.filter(o=>{const P=A.bildschirm(o.x,1,o.z),c=A.zustand;return P[2]<1&&P[0]>0&&P[0]<innerWidth&&P[1]>0&&P[1]<innerHeight&&Math.hypot(o.x-c.x,o.z-c.z)<40;}).length;});Z[stand+' '+n].leuteImBild40m=nah;}}
  await p.evaluate(()=>{const s=STADTBESUCH.stand;STADTBESUCH.setze({x:s.cx,z:s.cz,h:.7});});Z[stand+' Luft']=await zahlen(p);
  await p.close();}
ok('klein und gross sind verschieden ausgebaut',JSON.stringify(namen.klein)!==JSON.stringify(namen.gross),namen);
/* Nur das Viertel wächst: Häuser und Blick bleiben über alle Stufen gleich */
const bl=[];for(const s of[0,3]){const p=await seite(`besuch=rom&blick=markt&stufe=${s}&richtung=a&ohne=1&g=niedrig`);bl.push(await p.evaluate(()=>{const st=STADTBESUCH.stand,l=STADTBESUCH.lage();return{h:JSON.stringify(st.haeuser),p:JSON.stringify(st.plots),k:[l.x,l.y,l.z].map(v=>v.toFixed(2)).join(),n:st.info.filter(i=>i.q==='markt').map(i=>i.name),ui:document.querySelector('#bes .bn').getClientRects().length}}));await p.close();}
ok('Stufe 0 und 3: gleiche Häuser, gleiche Bauplätze, gleicher Blickpunkt',bl[0].h===bl[1].h&&bl[0].p===bl[1].p&&bl[0].k===bl[1].k,bl.map(x=>[x.k,x.n]));ok('Standbild ohne Oberfläche',bl[0].ui===0&&bl[1].ui===0);
/* ohne Schalter unverändert: Schlachtstadt zum Vergleich */
{const p=await seite('mauer=2,0,stein,0,sturm&ring=4&gross=2&saat=11&plan=1&g=hoch');ok('Ohne ?besuch: Schlacht wie bisher, kein Besuch',await p.evaluate(()=>!window.STADTBESUCH&&!document.getElementById('bes')&&SCHLACHT.units.length>0));
  Z['Schlachtstadt (mit Heeren)']=await zahlen(p);
  /* kein türkiser Überlauf rund um die Sonne (alle Himmelsrichtungen, flacher Blick) */
  let tuerkis=0;for(let k=0;k<8;k++){await p.evaluate(a=>{SCHLACHT.kamera(a,.06,140,0,0);},k*Math.PI/4);await p.waitForTimeout(1500);const png=(await p.screenshot({timeout:120000,path:'/tmp/bild_himmel'+k+'.png'}));
    if(png)tuerkis+=await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height*.6|0).data;let n=0;for(let q=0;q<d.length;q+=4)if(d[q+1]>246&&d[q+2]>232&&d[q]<d[q+1]-18)n++;return n;},'data:image/png;base64,'+png.toString('base64'));}
  ok('Schlacht: kein türkiser Fleck im Himmel',tuerkis<60,tuerkis);await p.close();}
console.log('ZAHLEN '+JSON.stringify(Z,null,1));
{const S=Z['Schlachtstadt (mit Heeren)'],B=Object.entries(Z).filter(([k])=>k!=='Schlachtstadt (mit Heeren)'),zu=B.filter(([k,v])=>v.aufrufe>=S.aufrufe||v.dreiecke>=S.dreiecke);ok('Besuch unter der Schlachtstadt mit Heeren (Aufrufe und Dreiecke)',!zu.length,zu);}
ok('keine Seitenfehler',!err.length,err.slice(0,3));console.log(`${R.filter(x=>x).length}/${R.length}`);await b.close();process.exit(R.every(x=>x)?0:1);})();
