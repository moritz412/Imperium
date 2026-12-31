// node -r ./cloud.js freng_t.js [port] – Frankreich/England im Mittelalter: Haus- und Burgwahl, niemand in Mauern, Weg vom Tor zum Markt, Zeichenaufrufe und gerechneter Grafikspeicher gegen die antike Stadt.
// Häuser/Straßen/Wege der umkämpften Stadt im Einzelnen: stadt_t.js M - schlacht_spiel "&bau=fr" bzw. "&bau=en".
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
const INIT=()=>{const G=WebGL2RenderingContext.prototype,C=window._z={a:0,t:0,ma:0,mt:0,buf:0,tex:0,rb:0,mBuf:0,mTex:0,mRb:0},wr=(n,f)=>{const o=G[n];G[n]=function(...a){f.call(this,a);return o.apply(this,a);};};
  for(const[n,f]of[['drawArrays',a=>a[0]===4?a[2]/3:0],['drawElements',a=>a[0]===4?a[1]/3:0],['drawArraysInstanced',a=>a[0]===4?a[2]/3*a[3]:0],['drawElementsInstanced',a=>a[0]===4?a[1]/3*a[4]:0]])wr(n,a=>{C.a++;C.t+=f(a);});
  const g={},M=new Map(),set=(o,art,n)=>{const d=n-(M.get(o)||0);M.set(o,n);C[art]+=d;const m='m'+art[0].toUpperCase()+art.slice(1);C[m]=Math.max(C[m],C[art]);};wr('bindBuffer',a=>{g['b'+a[0]]=a[1];});wr('bufferData',a=>{const o=g['b'+a[0]];if(o)set(o,'buf',typeof a[1]==='number'?a[1]:a[4]?a[4]*a[1].BYTES_PER_ELEMENT:a[1]?a[1].byteLength:0);});wr('deleteBuffer',a=>{if(a[0])set(a[0],'buf',0);});
  wr('bindTexture',a=>{g['t'+a[0]]=a[1];});const bpp=f=>({0x8814:16,0x881A:8,0x8D62:4,0x8C43:4,0x8229:1,0x8040:1,0x822B:2,0x8CAC:4,0x88F0:4,0x81A6:4,0x81A5:2,0x8D70:16,0x8D88:4,0x822E:4,0x822F:4,0x881B:8,0x822D:2,0x1903:1}[f]||4);
  const cube=t=>t>=0x8515&&t<=0x851A;wr('texStorage2D',a=>{const o=g['t'+a[0]];if(o)set(o,'tex',a[3]*a[4]*bpp(a[2])*(a[1]>1?1.334:1)*(a[0]===0x8513?6:1));});wr('texStorage3D',a=>{const o=g['t'+a[0]];if(o)set(o,'tex',a[3]*a[4]*a[5]*bpp(a[2])*(a[1]>1?1.334:1));});
  wr('texImage2D',a=>{const o=g['t'+(cube(a[0])?0x8513:a[0])];if(!o||a[1]>0)return;let w,h;if(a.length>=9){w=a[3];h=a[4];}else{const q=a[5];w=q&&(q.width||q.videoWidth)||0;h=q&&(q.height||q.videoHeight)||0;}const n=w*h*bpp(a[2]);if(cube(a[0]))set(o,'tex',n*6);else set(o,'tex',n);o._b=n;});wr('texImage3D',a=>{const o=g['t'+a[0]];if(o&&a[1]===0){set(o,'tex',a[3]*a[4]*a[5]*bpp(a[2]));o._b=a[3]*a[4]*a[5]*bpp(a[2]);}});wr('generateMipmap',a=>{const o=g['t'+a[0]];if(o&&o._b)set(o,'tex',o._b*1.334);});wr('deleteTexture',a=>{if(a[0])set(a[0],'tex',0);});
  wr('bindRenderbuffer',a=>{g.r=a[1];});wr('renderbufferStorage',a=>{if(g.r)set(g.r,'rb',a[2]*a[3]*bpp(a[1]));});wr('renderbufferStorageMultisample',a=>{if(g.r)set(g.r,'rb',a[1]*a[3]*a[4]*bpp(a[2]));});wr('deleteRenderbuffer',a=>{if(a[0])set(a[0],'rb',0);});
  const T=()=>{C.ma=Math.max(C.ma,C.a);C.mt=Math.max(C.mt,C.t);C.a=0;C.t=0;requestAnimationFrame(T);};requestAnimationFrame(T);};
(async()=>{const b=await chromium.launch(),errs=[];
 const seite=async q=>{const p=await b.newPage({viewport:{width:1000,height:640}});p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(q+' '+e.message.slice(0,200)));await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(INIT);
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&klima=gemaessigt&orte=1&saat=1${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:300});await p.waitForTimeout(2500);return p;};
 const messen=p=>p.evaluate(async()=>{const S=SCHLACHT,g=S._wa&&S._wa.L.find(q=>!q.k&&(q.ring||0)===0);const C=window._z,aus={auf:0,mb:0};const bl=g?[[.9,.55,120],[3.14159,.95,190]]:[[.9,.5,110],[.5,.62,170]];
   for(const[w,el,d]of bl){S.kamera(w,el,d,g?g.x:0,g?g.z:0);const H=S._szene.HSTADT;if(H)H.sofort=true;for(let i=0;i<4;i++)await new Promise(z=>requestAnimationFrame(z));aus.auf=Math.max(aus.auf,S._info().calls);}aus.mb=+((C.buf+C.tex+C.rb)/1048576).toFixed(1);return aus;});
 // 1) Städte: Wahl, Kollision, Wege, Aufwand
 const M={};
 for(const[n,q]of[['antik','&mauer=2,0,stein,0,sturm&ring=3'],['ohne','&mauer=2,2,stein,0,sturm&ring=3'],['fr','&mauer=2,2,stein,0,sturm&ring=3&bau=fr'],['en','&mauer=2,2,stein,0,sturm&ring=3&bau=en']]){const p=await seite(q);
  const o=await p.evaluate(()=>{const S=SCHLACHT,RI=S._ri,H=S._szene.HSTADT,B=RI.box;const o={bau:H&&H.bau||null,box:JSON.stringify(B.map(h=>[h.x,h.z,h.hb,h.ht].map(v=>+v.toFixed(1)))),haeuser:B.length};
    let drin=0,n=0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const s=S.soldat(id);if(s.st>2)continue;n++;if(RI.haus(s.x,s.z,0)>.6)drin++;}o.drin=drin;o.leute=n;
    const T=[...RI.tor].map(i=>RI.pos(i*RI.seg,5).slice());const lauf=a=>{let x=a[0],z=a[1],k=0;while(k++<2500){if(Math.hypot(RI.cx-x,RI.cz-z)<4)return true;const w=S._wz(x,z,RI.cx,RI.cz,1);x=w[0];z=w[1];if(RI.haus(x,z,.1)>.6)return false;}return false;};o.tore=T.length;o.wege=T.filter(lauf).length;return o;});
  o.mess=await messen(p);M[n]=o;await p.close();}
 ok('Hauswahl: Frankreich und England bekommen eigene Häuser, ohne Volk bleibt es beim Alten',M.fr.bau==='fr'&&M.en.bau==='en'&&M.ohne.bau!=='fr'&&M.ohne.bau!=='en'&&M.antik.bau!=='fr',[M.antik.bau,M.ohne.bau,M.fr.bau,M.en.bau]);
 ok('Grundrisse (Trefferflächen) gleich wie ohne Volk',M.fr.box===M.ohne.box&&M.en.box===M.ohne.box,[M.ohne.haeuser,M.fr.haeuser,M.en.haeuser]);
 for(const n of['fr','en']){const o=M[n];ok(n+': niemand steckt in Häusern',o.drin===0&&o.leute>400,[o.drin,o.leute]);ok(n+': Weg von jedem Tor zum Markt frei',o.tore>0&&o.wege===o.tore,[o.wege,o.tore]);
  ok(n+': Zeichenaufrufe höchstens wie die größere der bisherigen Städte (antik, Mittelalter)',o.mess.auf<=Math.max(M.antik.mess.auf,M.ohne.mess.auf),{[n]:o.mess.auf,antik:M.antik.mess.auf,ohne:M.ohne.mess.auf});
  ok(n+': Grafikspeicher (gerechnet) höchstens wie antike Stadt oder höchstens 5 MB über der bisherigen Mittelalterstadt',o.mess.mb<=M.antik.mess.mb||o.mess.mb<=M.ohne.mess.mb+5,{[n]:o.mess.mb,antik:M.antik.mess.mb,ohne:M.ohne.mess.mb});}
 // 2) Burgen
 for(const[art,v]of[['hoehe','fr'],['ring','en']]){const W={};for(const n of['ohne',v]){const p=await seite(`&burg=2&bsaat=3&art=${art}${n==='ohne'?'':'&bau='+n}`);
   const o=await p.evaluate(()=>{const S=SCHLACHT,o=S._bu,P=o.P;let bad=0,n=0;const at=S.units.find(u=>u.wehr)?S.units.find(u=>u.wehr).side^1:0;for(const u of S.units)if(!u.wehr)for(const id of u.occ){if(id<0)continue;const q=S.soldat(id);if(q.st>2)continue;n++;if(o.frei(u.side===at?1:2,q.x,q.z)<-.3)bad++;}
     return{volk:P.volk||null,tuerme:P.tuerme.length,kegel:P.tuerme.filter(t=>t.dach==='kegel').length,bad,n};});o.mess=await messen(p);W[n]=o;await p.close();}
  ok(`Burg ${v}: eigene Türme`,W[v].volk===v&&!W.ohne.volk&&W[v].tuerme>W.ohne.tuerme&&(v!=='fr'||W[v].kegel>=W[v].tuerme-1),W);ok(`Burg ${v}: niemand steckt in Mauer oder Fels`,W[v].bad===0&&W[v].n>100,[W[v].bad,W[v].n]);
  ok(`Burg ${v}: Grafikspeicher höchstens 5 MB mehr`,W[v].mess.mb<=W.ohne.mess.mb+5,[W.ohne.mess.mb,W[v].mess.mb,'Aufrufe',W.ohne.mess.auf,W[v].mess.auf]);}
 // 3) Wahl in der Kampagne
 {const p=await b.newPage();p.setDefaultTimeout(400000);p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/imperium.html`);await p.waitForFunction(()=>document.getElementById('loading')&&document.getElementById('loading').hidden,null,{polling:1000});
  const w=await p.evaluate(()=>{const s0=S,f=e=>{S={epoch:e,fac:{}};return{fr:volkBauVon('frankreich',0),bu:volkBauVon('burgund',0),en:volkBauVon('england',0),rom:volkBauVon('rom',0)};};const m=f(2),a=f(0),n=f(3);S=s0;return{m,a,n};});
  ok('Kampagne: Volk nur im Mittelalter',w.m.fr==='fr'&&w.m.bu==='fr'&&w.m.en==='en'&&!w.m.rom&&!w.a.fr&&!w.n.en,w);await p.close();}
 console.log('NICHT GEPRÜFT  Bilder je Sekunde, echtes iPad, Neuzeit und Napoleon (noch nicht gebaut)');
 ok('Keine Seitenfehler',errs.length===0,errs.slice(0,3));await b.close();console.log(`FRENG ${R.filter(Boolean).length}/${R.length}`);process.exit(R.every(Boolean)?0:1);})();
