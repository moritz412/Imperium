/* Filmausgabe (dev/film/). Aufruf im Ordner dev/tests:
     node -r ./cloud.js film_t.js still <einstellung[:k[.k]],…> [breite=1920] [proben=24]
     node -r ./cloud.js film_t.js film <einstellung:k> <ab> <bis> [breite=1920] [proben=8] [bps=24]   (Bilder <ab>..<bis-1>)
   Bilder nach /tmp/bild_*.jpg, Rechenzeiten ins Protokoll. */
const {chromium}=require('playwright'),fs=require('fs');
const PORT=process.env.PORT||8772,[modus,was,...rest]=process.argv.slice(2);
const sek=t=>((Date.now()-t)/1000).toFixed(1)+' s';
async function seite(b,name,w){
  const h=Math.round(w*804/1920),p=await b.newPage({viewport:{width:640,height:268}});p.setDefaultTimeout(0);
  p.on('pageerror',e=>console.log('FEHLER Seite',e.message.slice(0,400)));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/GPU stall|fonts/.test(t))console.log('Konsole',t.slice(0,300));}});
  await p.route(/fonts\.g/,r=>r.abort());
  const t=Date.now();await p.goto(`http://localhost:${PORT}/dev/film/szene.html?sz=${name}&w=${w}&h=${h}${process.env.ALT?'&alt=1':''}`);
  await p.waitForFunction(()=>window.FERTIG||window.FEHLER,null,{polling:500,timeout:900000});
  const f=await p.evaluate(()=>window.FEHLER);if(f)throw new Error(f);
  console.log(name,'geladen mit Vorlauf in',sek(t),JSON.stringify(await p.evaluate(()=>FILM.info())));return p;
}
const bild=(p,dat,url)=>fs.writeFileSync(dat,Buffer.from(url.split(',')[1],'base64'));
(async()=>{
  const b=await chromium.launch();
  if(modus==='still'){
    const w=+rest[0]||1920,n=+rest[1]||24;
    for(const s of was.split(',')){const[name,ks]=s.split(':');let p;try{p=await seite(b,name,w);
        const K=ks!=null?ks.split('.').map(Number):await p.evaluate(n=>window.SZENEN[n].kams.map((_,i)=>i),name);
        const nach=await p.evaluate(n=>window.SZENEN[n].nach||0,name);if(nach)await p.evaluate(s=>FILM.gang(s),nach);
        for(const k of K){const t=Date.now();const u=await p.evaluate(([k,n])=>{FILM.bild(k,FILM.T||0,n,1/24,true);return FILM.jpg();},[k,n]);bild(p,`/tmp/bild_${name}_${k}.jpg`,u);console.log(name,'Kamera',k,w+' px',n+' Proben',sek(t));}
        console.log(name,JSON.stringify(await p.evaluate(()=>FILM.info())));
      }catch(e){console.log('ABBRUCH',name,e.message.slice(0,600));}if(p)await p.close();}
  }else if(modus==='summe'){   // Wiederholbarkeit: Prüfsummen nach dem Vorlauf und nach <ab> gerechneten Bildern
    const p=await seite(b,was,640);console.log('SUMME 0',JSON.stringify(await p.evaluate(()=>FILM.summe())));
    const N=+rest[0]||24;for(let i=0;i<N;i++){const m=i===N-1&&rest[1]==='malen'||rest[1]==='alle';await p.evaluate(([i,m])=>{FILM.bild(0,i/24,6,1/24,m);},[i,m]);if((i+1)%6===0)console.log('SUMME',i+1,JSON.stringify(await p.evaluate(()=>FILM.summe())));}
  }else if(modus==='reihe'){   // Vorschau einer Bewegung: einzelne Bildnummern, dazwischen nur gerechnet. reihe <name[:k],…> <b,b,…> [breite] [proben]
    const F=rest[0].split(',').map(Number),w=+rest[1]||960,n=+rest[2]||4;
    for(const s of was.split(',')){const[name,k]=s.split(':');let p;try{p=await seite(b,name,w);
      for(let i=0;i<=F[F.length-1];i++){const m=F.includes(i),t=Date.now();const u=await p.evaluate(([k,i,n,m])=>{FILM.bild(k,i/24,n,1/24,m);return m?FILM.jpg():null;},[+k||0,i,m?n:1,m]);if(u){bild(p,`/tmp/bild_r_${name}_${String(i).padStart(4,'0')}.jpg`,u);console.log(name,'Bild',i,sek(t));}}
      console.log(name,JSON.stringify(await p.evaluate(()=>FILM.info())));}catch(e){console.log('ABBRUCH',name,e.message.slice(0,600));}if(p)await p.close();}
  }else{
    const[name,k]=was.split(':'),ab=+rest[0],bis=+rest[1],w=+rest[2]||1920,n=+rest[3]||8,fps=+rest[4]||24,p=await seite(b,name,w);
    const t0=Date.now();
    for(let i=0;i<bis;i++){const malen=i>=ab,t=Date.now();const u=await p.evaluate(([k,i,n,m,f])=>{FILM.bild(k,i/f,n,1/f,m);return m?FILM.jpg():null;},[+k||0,i,n,malen,fps]);
      if(u){bild(p,`/tmp/bild_f_${name}_${String(i).padStart(4,'0')}.jpg`,u);if(i%8===0)console.log('Bild',i,sek(t));}}
    console.log('Bilder',ab,'bis',bis-1,':',sek(t0),'=',((Date.now()-t0)/1000/(bis-ab)).toFixed(1),'s je Bild');
  }
  await b.close();
})();
