// Blickfeld (29.12.): nur zeichnen, was im Bild ist, ohne dass sich das Bild ändert.
//   node -r ./cloud.js blickfeld_t.js [feld|sturm|burg] [mittel|hoch]
// 1 Bild an/aus Pixel für Pixel an vier Messkameras · 2 Kamerafahrt mit schnellen Schwenks, jedes Bild an/aus · 3 gleiche Saat, gleicher Ausgang
const L=require('./blickfeld_lib.js'),R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
/* ein Bild mit Schalterstellung zeichnen; Uhr und Zufall stehen dabei fest (Rauch, Flackern, Häuser-Blende) */
const BILD=({an,fein,rand})=>{const Z=SCHLACHT._szene,gl=Z.renderer.getContext();Z.BFELD.an=an;Z.BFELD.fein=fein;Z.BFELD.rand=rand||0;if(Z.HSTADT)Z.HSTADT.sofort=true;
  window.__uhr=window.__uhr||performance.now();performance.now=()=>window.__uhr;
  for(let i=0;i<24;i++)Z.baueInstanzen();   // Sattelglättung der Reiter setzen lassen
  for(let i=0;i<2;i++){window.__zufall();SCHLACHT.schleife(window.__T);}
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,P=new Uint8Array(w*h*4);Z.renderer.setRenderTarget(null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,P);
  let fig=0,sch=0,nah=0;for(const K of Z.KIT){for(const c of K.n)fig+=c;sch+=K.ns;nah+=K.nah;}
  return{P,w,h,fig,sch,nah};};
/* aus → an → aus: gezählt wird nur, was sich beim Einschalten ändert und zwischen den beiden „aus“-Bildern gleich blieb; der Rest ist Rauschen */
const VERGL=([BILDq,o])=>{const BILD=eval(BILDq),A=BILD({an:false,fein:false}),B=BILD(o),C=BILD({an:false,fein:false}),{w,h}=A;
  const d=(X,Y,i)=>Math.max(Math.abs(X[i]-Y[i]),Math.abs(X[i+1]-Y[i+1]),Math.abs(X[i+2]-Y[i+2]));let n=0,rausch=0,max=0,x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let i=0;i<A.P.length;i+=4){if(d(A.P,C.P,i)>2){rausch++;continue;}const q=d(A.P,B.P,i);if(q>2){n++;const x=(i/4)%w,y=h-1-((i/4)/w|0);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(q>max)max=q;}}
  return{pixel:n,max,rausch,wo:n?[x0,y0,x1,y1]:null,fig:[A.fig,B.fig],sch:[A.sch,B.sch],nah:[A.nah,B.nah]};};
/* Flackern (Feuer, Rauch) kann einzelne Pixel treffen: was abweicht, wird einmal wiederholt, das kleinere Ergebnis zählt */
const vergl=async(p,o)=>{const a=await p.evaluate(VERGL,['('+BILD+')',o]);if(!a.pixel)return a;const b=await p.evaluate(VERGL,['('+BILD+')',o]);return b.pixel<a.pixel?b:a;};
const zeig=async(p,o,n)=>{await p.evaluate(([q,o])=>{eval(q)(o);},['('+BILD+')',o]);await p.screenshot({path:`/tmp/bild_bf_${n}.png`,timeout:300000});};
(async()=>{const{chromium}=require('playwright'),b=await chromium.launch(),name=process.argv[2]||'feld',stufe=process.argv[3]||'mittel';
  const p=await L.lade(b,name,stufe,'schlacht_spiel.html',900,640),K=await L.kameras(p);
  const AN={an:true,fein:false};
  for(const k in K){await L.stelle(p,K[k]);const r=await vergl(p,AN);ok(`${name} ${k}: Bild gleich`,r.pixel===0,r);
    if(r.pixel){const g=await vergl(p,{an:true,fein:false,rand:40});console.log(`INFO ${name} ${k}: mit 40 m Rand noch ${g.pixel}Pixel anders`);await zeig(p,{an:false,fein:false},`${name}_${k}_aus`);await zeig(p,AN,`${name}_${k}_an`);}
    const neu=await vergl(p,{an:true,fein:true});console.log(`INFO ${name} ${k}: mit freigewordener feiner Stufe ${neu.pixel} Pixel anders (feine Figuren ${neu.nah.join('→')})`);}
  /* Kamerafahrt: 24 Bilder, je Schritt ein großer Schwenk; Kamera und Blickziel springen */
  const S=K.spiel,schlecht=[];let summe=0,rausch=0,fig=[0,0],bilder=0;
  for(let i=0;i<24;i++){const k=[S[0]+i*.83,[.12,.3,.6,1.1][i%4],[14,45,95,28,160,8][i%6],S[3]+Math.sin(i*2.1)*40,S[4]+Math.cos(i*1.7)*40];await L.stelle(p,k);
    const q=await vergl(p,AN);summe+=q.pixel;rausch+=q.rausch;fig[0]+=q.fig[0];fig[1]+=q.fig[1];
    if(q.pixel){const g=await vergl(p,{an:true,fein:false,rand:40});schlecht.push({i,...q,mit40m:g.pixel,k:k.map(v=>+v.toFixed(1))});if(bilder++<2){await zeig(p,{an:false,fein:false},`${name}_fahrt${i}_aus`);await zeig(p,AN,`${name}_fahrt${i}_an`);}}}
  ok(`${name}: Kamerafahrt 24 Bilder ohne Unterschied (kein Aufpoppen, keine fehlenden Schatten; Figuren ${fig[0]}→${fig[1]}, Rauschen ${rausch} Pixel)`,summe===0,schlecht.slice(0,6));
  /* gleiche Saat, gleicher Ausgang: rechnen und zwischendurch aus wechselnden Richtungen zeichnen */
  const lauf=an=>(async()=>{const q=await L.lade(b,name,stufe,'schlacht_spiel.html',480,340);const h=await q.evaluate(an=>{const S=SCHLACHT,Z=S._szene;Z.BFELD.an=an;S.pause(false);const F=S._figuren;let h=0;
      for(let i=0;i<30;i++){S.rechne(2,1/20);S.kamera(i*.9,.3+(i%3)*.3,20+(i%5)*30,(i%7-3)*30,(i%4-2)*30);Z.baueInstanzen();if(i%10===0){S.pause(true);S.schleife(window.__T);S.pause(false);}}
      for(let i=0;i<F.NA;i++)h=(h*31+Math.round(F.sX[i]*1000)+Math.round(F.sZ[i]*1000)*7+F.sSt[i]*13)|0;return[h,S.gefallen.join('/'),F.U.map(u=>u.strength).join(',')];},an);await q.close();return h;})();
  const A=await lauf(false),B=await lauf(true);ok(name+': Kampf bei gleicher Saat identisch (Orte, Zustände, Verluste)',JSON.stringify(A)===JSON.stringify(B),{aus:A,an:B});
  ok('keine Seitenfehler',!p.fehler.length,p.fehler.slice(0,3));console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.stack||e);process.exit(1);});
