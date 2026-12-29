// Grafikspeicher und Ladezeit alt/neu (rechnerisch aus den WebGL-Belegungen, ohne Treiberaufschlag): node -r ./cloud.js licht_speicher.js <stufe> [alt.html]
const path=require('path'),{chromium}=require('playwright');const PORT=process.env.PORT||8772,G=process.argv[2]||'hoch',ALT=process.argv[3];
const Q='gel=plain&klima=mittelmeer&mauer=2,0,stein,0,sturm&ring=3&saat=5&tz=1';
(async()=>{const b=await chromium.launch();
for(const[n,z,alt]of[['v486',ALT?'':'&licht=v486',ALT],['jetzt, licht=v486','&licht=v486'],['neu','']]){const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());if(alt)await p.route(/schlacht_spiel\.html/,r=>r.fulfill({path:path.resolve(__dirname,alt),contentType:'text/html'}));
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
  const T=Date.now();
  try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${G}&${Q}${z}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');const L=Date.now()-T;
    await p.waitForTimeout(4000);await p.evaluate(g=>{if(g!=='niedrig'&&SCHLACHT.bildFest)SCHLACHT.bildFest();},G);await p.waitForTimeout(5000);
    console.log('SPEICHER',G,n,'MB',JSON.stringify(await p.evaluate(()=>__summe())),'geladen nach',Math.round(L/100)/10,'s');
  }catch(e){console.log('FEHLER',n,String(e.message).slice(0,200));}if(err.length)console.log('SEITENFEHLER',n,err[0].slice(0,300));await p.close();}
await b.close();})();
