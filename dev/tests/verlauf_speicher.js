// Wächst der Grafikspeicher im Lauf einer Schlacht (Vorspulen bis zum Ende)? node -r ./cloud.js verlauf_speicher.js [stufe] [gefecht]
// Summen aus den WebGL-Belegungen (ohne Treiberaufschlag), alle 30 Schlachtsekunden, dazu JS-Speicher. Anlass: Absturz am iPad beim Spulen (29.12.)
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,G=process.argv[2]||'hoch',GE=process.argv[3]||'';
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--js-flags=--expose-gc']}),p=await b.newPage({viewport:{width:1148,height:802},deviceScaleFactor:2});p.setDefaultTimeout(1500000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype,M=window.__M=new Map(),akt={},fmt=f=>({[0x881A]:8,[0x8814]:16,[0x8C43]:4,[0x8058]:4,[0x81A6]:4,[0x88F0]:4,[0x8CAC]:4,[0x81A5]:2,[0x8229]:1,[0x822B]:2,[0x822D]:2,[0x822E]:4,[0x8051]:3,[0x8C41]:3}[f]||4),
    typ=t=>t===0x140B||t===0x8D61?8:t===0x1406?16:4,w=(n,f)=>{const o=P[n];P[n]=function(...a){return f.call(this,o,a);};},setz=(o,k,v)=>{if(!o)return;let e=M.get(o);if(!e)M.set(o,e={});e[k]=v;};
    w('bindTexture',function(o,a){akt[a[0]]=a[1];return o.apply(this,a);});w('bindRenderbuffer',function(o,a){akt.rb=a[1];return o.apply(this,a);});w('bindBuffer',function(o,a){akt['b'+a[0]]=a[1];return o.apply(this,a);});
    const ziel=t=>t>=0x8515&&t<=0x851A?0x8513:t;
    w('texImage2D',function(o,a){const t=ziel(a[0]);let W,H,bp;if(a.length>=9){W=a[3];H=a[4];bp=fmt(a[2]);if(a[2]===0x1908)bp=typ(a[7]);}else{const s=a[5];W=s.width;H=s.height;bp=4;}setz(akt[t],a[0]+':'+a[1],W*H*bp);return o.apply(this,a);});
    w('texStorage2D',function(o,a){let s=0;for(let i=0;i<a[1];i++)s+=Math.max(1,a[3]>>i)*Math.max(1,a[4]>>i)*fmt(a[2]);setz(akt[a[0]],'s',s*(a[0]===0x8513?6:1));return o.apply(this,a);});
    w('texImage3D',function(o,a){setz(akt[a[0]],'3:'+a[1],a[3]*a[4]*a[5]*4);return o.apply(this,a);});w('texStorage3D',function(o,a){setz(akt[a[0]],'s',a[3]*a[4]*a[5]*fmt(a[2])*(a[1]>1?4/3:1));return o.apply(this,a);});
    w('generateMipmap',function(o,a){setz(akt[a[0]],'mip',1);return o.apply(this,a);});
    w('renderbufferStorage',function(o,a){setz(akt.rb,'r',a[2]*a[3]*fmt(a[1]));return o.apply(this,a);});w('renderbufferStorageMultisample',function(o,a){setz(akt.rb,'r',a[3]*a[4]*fmt(a[2])*Math.max(1,a[1]));return o.apply(this,a);});
    w('bufferData',function(o,a){setz(akt['b'+a[0]],'p',typeof a[1]==='number'?a[1]:a[1]?a[1].byteLength:0);return o.apply(this,a);});
    for(const k of['deleteTexture','deleteRenderbuffer','deleteBuffer'])w(k,function(o,a){M.delete(a[0]);return o.apply(this,a);});
    window.__summe=()=>{const S={textur:0,ziel:0,puffer:0};for(const[o,e]of M){if('r' in e)S.ziel+=e.r;else if('p' in e)S.puffer+=e.p;else{let s=0;for(const k in e)if(k!=='mip')s+=e[k];S.textur+=s*(e.mip?4/3:1);}}for(const k in S)S[k]=Math.round(S[k]/1048576*10)/10;return S;};});

  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${G}&klima=schnee&saat=5&gel=rough`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(3000);
  if(GE){await p.evaluate(g=>SCHLACHT.gefecht(g),GE);await p.waitForFunction(g=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.aktuellesGefecht===g,GE);await p.waitForTimeout(3000);}
  const aus=async n=>console.log('SPEICHER',n,JSON.stringify(await p.evaluate(()=>{window.gc&&gc();return Object.assign(__summe(),{js:Math.round(performance.memory.usedJSHeapSize/1048576),objekte:__M.size,phase:SCHLACHT.phase,zeichnen:SCHLACHT.zeichnen});})));
  await aus('Aufstellung');await p.evaluate(()=>{SCHLACHT.kiSeiten(true,true);SCHLACHT.start();});
  for(let k=1;k<=24;k++){await p.evaluate(()=>{for(let i=0;i<10;i++)SCHLACHT.rechne(3,1/20);});await p.waitForTimeout(2500);await aus(k*30+' s');if(await p.evaluate(()=>SCHLACHT.phase==='ende')){await p.waitForTimeout(8000);await aus('nach dem Ende');break;}}
  console.log('Fehler',JSON.stringify(err.slice(0,3)));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,400));process.exit(1);});
