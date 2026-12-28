// iPad unverändert (v463): node -r ./cloud.js ipad_vgl.js <alte imperium.html> – Lage, Größe und Schrift aller sichtbaren Teile und das Bild je Seite, vorher gegen nachher
const fs=require('fs'),path=require('path'),{chromium,oeffne,SPIEL,RUHE,SEITEN,SEITEN_START}=require('./iphone_seiten');
const ALT=path.resolve(process.argv[2]||path.join(__dirname,'_alt.html'));let fehl=0;
const SIG=()=>{const o=[];for(const w of document.querySelectorAll('#ruhm,#frei,#start,#modal,#szene,#lst,#bote')){if(w.hidden||getComputedStyle(w).display==='none')continue;for(const e of[w,...w.querySelectorAll('*')]){const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||!r.height||c.display==='none'||c.visibility==='hidden'||e.closest('svg')&&e.tagName!=='svg'||e.matches('.rszo,.dkn'))continue;o.push([w.id,e.tagName,String(e.getAttribute('class')||''),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),c.fontSize,(e.childElementCount?'':e.textContent).slice(0,30)].join('|'));}}return o;};
(async()=>{const b=await chromium.launch();
for(const[w,h]of[[1194,834],[1180,820]].filter(g=>!process.argv[3]||g[0]==process.argv[3])){const D={};
  for(const[stand,datei]of[['alt',ALT],['neu',null]]){const{ctx,p,err}=await oeffne(b,{width:w,height:h},datei);D[stand]={};
    await p.addStyleTag({content:'#loading{display:none!important}*,*:before,*:after{animation:none!important;transition:none!important;caret-color:transparent!important}#gl{visibility:hidden!important}'});
    const seite=async([n,fn,warte])=>{try{await p.evaluate(()=>window.__seed(99));await p.evaluate(fn);}catch(e){console.log(stand,n,'öffnet nicht',e.message.slice(0,100));}await p.waitForTimeout((warte||1500)+800);
      const sig=await p.evaluate(SIG),bild=await p.screenshot({path:`/tmp/bild_${stand}_${w}_${n}.png`});D[stand][n]={sig,bild};};
    for(const s of SEITEN_START)await seite(s);await p.evaluate(()=>{for(const q of['#ruhm','#frei']){const e=document.querySelector(q);if(e)e.hidden=true;}FREI=null;});
    await p.evaluate(SPIEL);await p.waitForTimeout(3000);for(const s of SEITEN){await p.evaluate(RUHE);await p.waitForTimeout(300);await seite(s);}
    if(err.length)console.log(stand,'Meldungen:',JSON.stringify(err.slice(0,4)));await ctx.close();}
  // Bildpunkte im Browser vergleichen
  const q=await b.newPage();
  for(const n in D.alt){const a=D.alt[n],c=D.neu[n];const weg=a.sig.filter(x=>!c.sig.includes(x)),neu=c.sig.filter(x=>!a.sig.includes(x));
    const px=await q.evaluate(async([x,y])=>{const l=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height).data;};const A=await l(x),B=await l(y);let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>30)n++;return n/(A.length/4);},[a.bild.toString('base64'),c.bild.toString('base64')]);
    const gleich=!weg.length&&!neu.length;if(!gleich)fehl++;console.log((gleich?'PASS ':'FAIL ')+`${w}×${h} ${n}: ${a.sig.length} Teile, abweichend ${weg.length}/${neu.length}, Bildpunkte ${(px*100).toFixed(2)} %`+(gleich?'':' '+JSON.stringify([weg.slice(0,3),neu.slice(0,3)])));
    if(px<.002){fs.rmSync(`/tmp/bild_alt_${w}_${n}.png`,{force:true});fs.rmSync(`/tmp/bild_neu_${w}_${n}.png`,{force:true});}}
  await q.close();}
console.log(fehl?fehl+' Seiten weichen ab':'iPad: alle Seiten gleich');await b.close();process.exit(fehl?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
