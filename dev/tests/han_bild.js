// node -r ./cloud.js han_bild.js <fall> [seite] – Stadtbild China der Antike (und Vergleich): Bilder /tmp/bild_han_<seite>_<fall>_<ansicht>.png und Zahlen
const {chromium}=require('playwright');const PORT=process.env.PORT||'8772',W=process.argv[2]||'han',SEITE=process.argv[3]||'schlacht_spiel';
const Q={han:'mauer=2,0,stein,0,sturm&ring=3&stil=ostasien_cn',hang:'mauer=2,0,stein,0,sturm&ring=4&stil=ostasien_cn&gross=1',cnm:'mauer=2,2,stein,0,sturm&ring=3&stil=ostasien_cn',jp:'mauer=2,0,stein,0,sturm&ring=3&stil=ostasien_jp'};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}}),errs=[];p.setDefaultTimeout(400000);p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message.slice(0,300));});p.on('console',m=>{if(/THREE\.|shader|ERROR/i.test(m.text()))console.log('KONSOLE',m.text().slice(0,400));});await p.route(/fonts\.g/,r=>r.abort());
await p.addInitScript(()=>{const G=WebGL2RenderingContext.prototype,C=window._z={a:0,t:0,ma:0,mt:0},wr=(n,f)=>{const o=G[n];G[n]=function(...a){C.a++;C.t+=f(a);return o.apply(this,a);};};
 wr('drawArrays',a=>a[0]===4?a[2]/3:0);wr('drawElements',a=>a[0]===4?a[1]/3:0);wr('drawArraysInstanced',a=>a[0]===4?a[2]/3*a[3]:0);wr('drawElementsInstanced',a=>a[0]===4?a[1]/3*a[4]:0);
 const T=()=>{if(C.a){C.ma=C.a;C.mt=C.t;}C.a=0;C.t=0;requestAnimationFrame(T);};requestAnimationFrame(T);});
const t0=Date.now();await p.goto(`http://localhost:${PORT}/dev/proto/${SEITE}.html?g=mittel&gel=plain&klima=gemaessigt&orte=1&saat=5&${Q[W]}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:300});
console.log(SEITE,W,'laden_ms',Date.now()-t0,'haeuser_ms',await p.evaluate(()=>window._hz),'kram',JSON.stringify(await p.evaluate(()=>window._kram)));
await p.addStyleTag({content:'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
const K=await p.evaluate(()=>{const R=SCHLACHT._ri,i=[...R.tor][0],g=R.pos(i*R.seg,0).slice(),aus=Math.atan2(g[0]-R.cx,g[1]-R.cz),a=R.stra[1],m=R.st(a,R.PR+24),sa=Math.atan2(m[0]-R.cx,m[1]-R.cz),
  B=R.box,pal=B.find(b=>b.art==='palast')||B.find(b=>b.art)||B[0],tmp=B.find(b=>b.art==='tempel')||pal,h=B.filter(b=>!b.art&&b.hb>2).sort((x,y)=>Math.hypot(x.x-R.cx-28,x.z-R.cz)-Math.hypot(y.x-R.cx-28,y.z-R.cz))[0]||B[1];
  return{uebersicht:[aus+.45,.72,165,R.cx,R.cz],tor:[aus+.18,.42,46,g[0],g[1]],toroben:[aus,.95,60,g[0],g[1]],gasse:[sa,.07,15,m[0],m[1]],hof:[Math.atan2(h.s,h.c)+.5,.62,21,h.x,h.z],palast:[Math.atan2(pal.s,pal.c)+.5,.5,48,pal.x,pal.z],tempel:[Math.atan2(tmp.s,tmp.c)-.4,.5,38,tmp.x,tmp.z],
   fern:[aus,.5,290,R.cx,R.cz],wall:[aus+1.35,.32,48,...R.pos((i+2.5)*R.seg,0)]};});
const bild=async(n,k)=>{await p.evaluate(k=>SCHLACHT.kamera(...k),k);await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/bild_han_${SEITE}_${W}_${n}.png`});console.log('ZAHL',n,JSON.stringify(await p.evaluate(()=>[_z.ma,Math.round(_z.mt)])));};
for(const n in K)await bild(n,K[n]);
/* Sturm: Angreifer ans Tor, das Torhaus muss durchsichtig werden */
await p.evaluate(()=>{const S=SCHLACHT,R=S._ri,i=[...R.tor][0],g=R.pos(i*R.seg,-10).slice();S.kiSeiten(false,false);S.start();S.units.forEach((u,j)=>{if(!u.side&&!u.fern&&!u.art&&j%2===0)S.versetzen(j,g[0]+(j%3-1)*5,g[1]);});S.rechne(2,1/20);});
await p.waitForTimeout(4000);await bild('torkampf',K.tor);
console.log(errs.length?'FAIL Seitenfehler':'PASS keine Seitenfehler');await b.close();})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,500));process.exit(1);});
