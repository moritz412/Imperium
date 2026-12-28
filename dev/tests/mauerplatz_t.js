// node -r ./cloud.js mauerplatz_t.js – Verteidiger auf der Mauer: Antippen holt niemanden herunter, Zeichen über freien Abschnitten, Marsch erst beim zweiten Tipp, Aufgänge. Bilder /tmp/bild_mp_*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,F=[];const ok=(t,c,i)=>{console.log((c?'PASS ':'FAIL ')+t,i===undefined?'':JSON.stringify(i));if(!c)F.push(t);};
(async()=>{const b=await chromium.launch(),errs=[];
for(const[name,q]of[['ostasien','gel=plain&klima=gemaessigt&mauer=2,0,stein,0,sturm&ring=2&vert=1&stil=ostasien_cn&saat=5'],['mittelalter','gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=2&vert=1&saat=5'],['gerade','gel=plain&mauer=2,1,stein,0,sturm&vert=1&saat=5']]){
 const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(/Aufg/.test(m.text()))errs.push(name+': '+m.text());});await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
 const i0=await p.evaluate(()=>{const S=SCHLACHT,u=S.units.find(u=>u.side===0&&u.fern&&!u.art);S.start();S.kiSeiten(false,false);S.pause(true);S.waehle(u.i);const fr=S._wa.L.filter(q=>q.k&&!q.bas&&!q.offen&&!S.units.some(v=>v.wehr===q)),zq=q=>q.nx==null?S._wa.s*0+S._wzz(q):q.z,q=fr.sort((a,b)=>Math.hypot(a.x-u.cx,zq(a)-u.cz)-Math.hypot(b.x-u.cx,zq(b)-u.cz))[0];return[u.i,S._wa.L.indexOf(q),S._wa.seite,S._mp?S._mp.treppen():-1];});
 ok(name+': Verteidiger, Aufgänge gebaut',i0[2]===0&&i0[3]>0,i0);
 const schau=async(d,el)=>{await p.evaluate(([i,d,el])=>{const S=SCHLACHT,u=S.units[i],w=S._wa,q=u.wehr||w.L.find(q=>q.k&&!q.bas);const ux=q.nx==null?0:q.nx,uz=q.nz==null?1:q.nz;S.kamera(Math.atan2(ux,uz)+d,el,46,q.nx==null?q.x:q.x,u.wehr?u.mz:u.cz);},[i0[0],d,el]);await p.waitForTimeout(2500);};
 // hinauf
 await p.evaluate(([i,k])=>{const S=SCHLACHT;S._mauerAuf(k,[i]);for(let t=0;t<24&&!S.units[i].wehr;t++)S.rechne(5,1/20);S.rechne(4,1/20);},i0);
 ok(name+': Truppe steht auf der Mauer',await p.evaluate(i=>!!SCHLACHT.units[i].wehr,i0[0]));
 for(const[s,d,el]of[['aussen',Math.PI,.5],['innen',0,.5],['hoch',.6,.95]]){await schau(d,el);await p.screenshot({path:`/tmp/bild_mp_${name}_${s}.png`});}
 await schau(.6,.8);
 const pt=await p.evaluate(i=>SCHLACHT._mannPunkt(i),i0[0]);
 for(let k=0;k<3;k++){await p.mouse.click(pt[0]+k*4,pt[1]+k*2);await p.waitForTimeout(700);}
 ok(name+': Antippen lässt die Truppe oben',await p.evaluate(i=>!!SCHLACHT.units[i].wehr&&!SCHLACHT.units[i].hasDest,i0[0]),pt);
 {const r=await p.evaluate(i=>{const S=SCHLACHT,u=S.units[i],f=S.units.find(v=>v.side===1&&v.strength>0);S.angriff(i,f.i);S.rechne(8,1/20);const a=!!u.wehr;u.mun=0;S.rechne(4,1/20);return[a,!!u.wehr];},i0[0]);ok(name+': Angriffsbefehl und leerer Köcher holen niemanden herunter',r[0]&&r[1],r);}
 const z=await p.evaluate(()=>[...document.querySelectorAll('.mplatz')].filter(b=>!b.hidden).map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.left+26),Math.round(r.top+26),r.width];}));
 ok(name+': Zeichen über freien Abschnitten, groß genug',z.length>0&&z.every(x=>x[2]>=44),z);
 if(z.length&&await p.evaluate(i=>!SCHLACHT.units[i].engaged,i0[0])){const vor=await p.evaluate(i=>SCHLACHT._wa.L.indexOf(SCHLACHT.units[i].wehr),i0[0]);await p.mouse.click(z[0][0],z[0][1]);await p.waitForTimeout(300);await p.evaluate(()=>SCHLACHT.rechne(60,1/20));const nach=await p.evaluate(i=>SCHLACHT._wa.L.indexOf(SCHLACHT.units[i].wehr),i0[0]);ok(name+': Zeichen antippen: Truppe wechselt den Abschnitt',nach>=0&&nach!==vor,[vor,nach]);}
 await p.close();}
{const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(300000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
 await p.evaluate(()=>{const S=SCHLACHT;S.start();S.kiSeiten(false,false);S.pause(true);const u=S.units.find(u=>u.side===0&&!u.reit);S.waehle(u.i);window.__i=u.i;S.kamera(0,.9,90,u.cx,u.cz+20);});await p.waitForTimeout(2500);
 const a=await p.evaluate(()=>{const S=SCHLACHT,u=S.units[__i];S._tippen(597,330);const v=u.hasDest,h=S.hinweise().slice(-1)[0];S._tippen(603,334);return[v,h,u.hasDest,!!u.run];});ok('Feld: erster Tipp zeigt nur das Ziel, zweiter schickt los',a[0]===false&&a[2]===true,a);
 const c=await p.evaluate(()=>{const S=SCHLACHT,u=S.units[__i],x=u.destX;S._tippen(400,420);const y=u.destX;S._tippen(800,300);return[x,y,u.destX];});ok('Zweiter Tipp woanders verschiebt nur die Vormerkung',c[0]===c[1]&&c[1]===c[2],c);await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/bild_mp_ziel.png'});await p.waitForTimeout(4600);
 const d=await p.evaluate(()=>{const S=SCHLACHT,u=S.units[__i],x=u.destX;S._tippen(800,300);return[x,u.destX];});ok('Nach 4,5 s ist die Vormerkung erloschen',d[0]===d[1],d);
 const e=await p.evaluate(()=>{const S=SCHLACHT,f=S.units.find(u=>u.side===1);S.kamera(0,.9,80,f.cx,f.cz);return f.i;});await p.waitForTimeout(2500);const g=await p.evaluate(f=>{const S=SCHLACHT,u=S.units[__i],v=S.units[f],q=S.bildPos(v.cx,v.cz);S._tippen(q[0],q[1]);return[u.atkT,f];},e);ok('Feind antippen greift sofort an',g[0]===g[1],g);await p.close();}
 ok('keine Seitenfehler',!errs.length,errs.slice(0,4));console.log(F.length?'FEHLER '+F.length:'ALLES OK');await b.close();process.exit(F.length?1:0);})();
