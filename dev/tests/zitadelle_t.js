// node -r ./cloud.js zitadelle_t.js <ep 0|2|3> – Zitadelle: Aussehen, Stadtfall, Auswahlschild, Sturm, Aushungern, Computer, Neustart. Bilder /tmp/bild_zi*.png
const {chromium}=require('playwright');const PORT=process.env.PORT||8772;
const EP=+(process.argv[2]||3),GEF={0:'karthago',2:'kreuzzug',3:'neuzeit'}[EP];let fehl=0;
const ok=(b,t)=>{console.log((b?'OK   ':'FAIL ')+t);if(!b)fehl++;};
(async()=>{const br=await chromium.launch();
 async function seite(innen){const p=await br.newPage({viewport:{width:1180,height:820}});p.setDefaultTimeout(400000);await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(()=>{const Z=window._gl={a:0,d:0};for(const C of[window.WebGL2RenderingContext,window.WebGLRenderingContext]){if(!C)continue;const q=C.prototype;for(const[n,i,m]of[['drawArrays',2],['drawElements',1],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]]){const f=q[n];if(!f)continue;q[n]=function(...x){Z.a++;if(x[0]===4)Z.d+=x[i]/3*(m?x[m]:1);return f.apply(this,x);};}}});p.on('pageerror',e=>ok(false,'Seitenfehler '+e.message));
  const t0=Date.now();await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?gel=plain&klima=gemaessigt&mauer=2,${EP},stein,0,sturm&ring=3&saat=4&fest=graben,,,,${innen}`);
  await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');console.log('Aufbau ms',Date.now()-t0,innen||'ohne');
  await p.evaluate(g=>SCHLACHT.gefecht(g),GEF);return p;}
 const last=p=>p.evaluate(()=>new Promise(r=>{let n=0;const Z=window._gl,f=()=>{if(++n===1){Z.a=0;Z.d=0;}if(n===4)return r({aufrufeJeBild:Math.round(Z.a/3),dreieckeJeBild:Math.round(Z.d/3)});requestAnimationFrame(f);};requestAnimationFrame(f);}));
 const bild=async(p,name,a,e,d,x,z)=>{await p.evaluate(([a,e,d,x,z])=>{SCHLACHT.kamera(a,e,d,x,z);},[a,e,d,x,z]);await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/bild_zi_${EP}_${name}.png`});};
 /* Zeichenlast: dieselbe Stadt ohne und mit Zitadelle */
 let p=await seite('');await p.waitForTimeout(2000);console.log('ohne',JSON.stringify(await last(p)));ok(await p.evaluate(()=>!SCHLACHT.zitadelle),'ohne Festungsteil keine Zitadelle');await p.close();
 p=await seite('zitadelle');await p.waitForTimeout(2000);console.log('mit',JSON.stringify(await last(p)),'wehr ms',await p.evaluate(()=>[window._wehrMs,window._zitMs]));
 const Z=await p.evaluate(()=>SCHLACHT.zitadelle);ok(!!Z&&!Z.an,'Zitadelle steht von Anfang an ('+JSON.stringify(Z&&{X:Math.round(Z.X),Z:Math.round(Z.Z),k:+Z.k.toFixed(2),f:[+Z.fx.toFixed(1),+Z.fz.toFixed(1)]})+')');
 const vorn=Math.atan2(Z.fx,Z.fz);
 await bild(p,'a_tor',vorn+.5,.55,75,Z.X,Z.Z);await bild(p,'b_hinten',vorn+PI_(.8),.7,85,Z.X,Z.Z);await bild(p,'c_oben',vorn,1.35,130,Z.X,Z.Z);
 /* Stadtfall mit menschlichem Angreifer: Schild */
 const fall=async p=>p.evaluate(()=>{const S=SCHLACHT;let z=77;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};S.kiSeiten(false,true);S.start();S.rechne(5,1/20);return S.zitadelleFall();});
 let f=await fall(p);ok(f===true,'Stadtfall beginnt den zweiten Abschnitt');
 let s=await p.evaluate(()=>({z:SCHLACHT.zitadelle,p:SCHLACHT.pausiert,t:(document.getElementById('zittafel')||{}).innerText,w:SCHLACHT.sturm.L.length,offen:SCHLACHT.sturm.o.length}));
 ok(s.z.an&&s.p&&!!s.t,'Schild steht, Schlacht angehalten');console.log('Schild:',(s.t||'').replace(/\n+/g,' | '));console.log('Besatzung',s.z.besatzung,'ergeben',s.z.ergeben,'Mauerstücke',s.w);ok(s.offen===0,'Zitadelle noch geschlossen');
 await p.waitForTimeout(2000);await p.screenshot({path:`/tmp/bild_zi_${EP}_d_schild.png`});
 await p.click('#zittafel button[data-w="sturm"]');
 s=await p.evaluate(()=>({z:SCHLACHT.zitadelle,p:SCHLACHT.pausiert,k:!!document.getElementById('bHalten')}));ok(s.z.wahl==='sturm'&&!s.p,'Stürmen läuft weiter');
 await p.evaluate(()=>{SCHLACHT.kiSeiten(true,true);SCHLACHT.rechne(25,1/20);});await bild(p,'e_sturm',vorn+.45,.75,80,Z.X,Z.Z);
 for(let i=0;i<60;i++){if(await p.evaluate(()=>{const t0=performance.now();while(SCHLACHT.phase==='schlacht'&&performance.now()-t0<8000)SCHLACHT.rechne(2,1/20);return SCHLACHT.phase!=='schlacht';}))break;}
 s=await p.evaluate(()=>{const S=SCHLACHT,d=S.ergebnisDaten(false);return{e:S.ergebnis,t:Math.round(S.schlachtZeit),z:S.zitadelle,d:d&&d.zitadelle,offen:S.sturm.o.map(o=>o.art)};});
 console.log('Sturm Ende',JSON.stringify({e:s.e,t:s.t,wahl:s.z.wahl,genommen:s.z.genommen,offen:s.offen,d:s.d}));ok(!!s.e&&!!s.d,'Sturm endet mit Ergebnis und Zitadellen-Daten');
 await bild(p,'f_ende',vorn+.45,.8,80,Z.X,Z.Z);
 /* Neustart: Stadtmauer und Markt wieder da */
 s=await p.evaluate(async g=>{await SCHLACHT.gefecht(g);return{z:SCHLACHT.zitadelle,ph:SCHLACHT.phase,n:SCHLACHT.sturm.L.length,o:SCHLACHT.sturm.o.length};},GEF);ok(!s.z.an&&!s.z.wahl&&s.n>20&&!s.o,'Neustart setzt zurück ('+s.n+' Abschnitte)');
 await bild(p,'g_neustart',vorn+.5,.55,75,Z.X,Z.Z);
 /* Aushungern */
 f=await fall(p);if(f){await p.click('#zittafel button[data-w="halten"]');s=await p.evaluate(()=>({e:SCHLACHT.ergebnis,d:SCHLACHT.ergebnisDaten(false).zitadelle}));ok(s.e==='sieg'&&s.d.wahl==='halten'&&!s.d.genommen&&s.d.besatzung>0,'Halten: Sieg, Zitadelle belagert '+JSON.stringify(s.d));
  await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/bild_zi_${EP}_h_halten.png`});}else ok(false,'zweiter Stadtfall nach Neustart');
 /* Computer greift an */
 s=await p.evaluate(async g=>{const S=SCHLACHT;await S.gefecht(g);S.kiSeiten(true,true);S.start();S.rechne(5,1/20);const f=S.zitadelleFall();S.rechne(8,1/20);return{f,w:S.zitadelle.wahl,p:S.pausiert};},GEF);ok(s.f&&!!s.w&&!s.p,'Computer entscheidet selbst: '+s.w);
 console.log(fehl?fehl+' FEHLER':'ALLES OK');await br.close();})();
function PI_(f){return Math.PI*f;}
