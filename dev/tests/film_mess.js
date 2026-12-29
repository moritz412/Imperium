/* Misst Zittern und Stuerze in den Regie-Einstellungen: je Figur und Filmbild Ort, Blick, Clip und Knochen (nachgerechnet wie im Shader).
     node -r ./cloud.js film_mess.js <einstellung,…> [bilder=84] [proben=8]
   Zaehlt Spruenge und gibt "MESS <einstellung> {json}" aus; Ende mit Fehler, wenn eine Grenze gerissen ist. */
const {chromium}=require('playwright');
const PORT=process.env.PORT||8772,[was,nb,np]=process.argv.slice(2),BILDER=+nb||84,PROBEN=+np||8;
/* Grenzen je Einstellung (Anteil der Figuren-Bilder bzw. Meter) */
const GRENZE={neustart:0,posen:.002,blick:.0005,ruck:.002,flugHoch:.12,versatzFuss:1.0,versatzReiter:2.0,kameraRuck:.02};
function seiteMess(PRO_){
  const E=window.__M={F:[],prev:new Map()};
  const punkte=new Map();   // je Kit ~48 Ecken der nahen Figur
  const pk=K=>{let p=punkte.get(K);if(p)return p;const g=K.im[0].geometry.attributes,n=g.position.count,L=[];for(let j=0;j<48;j++){const i=(j*n/48)|0;L.push({p:[g.position.getX(i),g.position.getY(i),g.position.getZ(i)],b:[0,1,2,3].map(k=>g.aBone.array[i*4+k]),w:[0,1,2,3].map(k=>g.aWeight.array[i*4+k]/255)});}punkte.set(K,L);return L;};
  const clipPose=(T,L,row,len,start,sp,loop)=>{let fT=Math.max(spielzeit-start,0)*sp*30,a,b;if(loop){fT=((fT%len)+len)%len;a=Math.floor(fT);b=(a+1)%len;}else{fT=sp<0?Math.max(len-1+fT,0):Math.min(fT,len-1);a=Math.floor(fT);b=Math.min(a+1,len-1);}
    const f=fT-a,D=T.data,W=T.width,out=new Float32Array(L.length*3);
    for(let v=0;v<L.length;v++){const q=L[v];let x=0,y=0,z=0;for(let i=0;i<4;i++){const w=q.w[i];if(!w)continue;const oa=((row+a)*W+q.b[i]*4)*4,ob=((row+b)*W+q.b[i]*4)*4,m=k=>D[oa+k]*(1-f)+D[ob+k]*f;
          x+=w*(m(0)*q.p[0]+m(4)*q.p[1]+m(8)*q.p[2]+m(12));y+=w*(m(1)*q.p[0]+m(5)*q.p[1]+m(9)*q.p[2]+m(13));z+=w*(m(2)*q.p[0]+m(6)*q.p[1]+m(10)*q.p[2]+m(14));}
      out[v*3]=x;out[v*3+1]=y;out[v*3+2]=z;}return out;};
  E.bild=(n,kam)=>{const F={kam,L:[]};
    for(const a of STOSS.liste){if(a.typ==='liegt'||a.typ==='pferd')continue;const i=a.id,rt=sRt[i],K=KIT[sKit[i]],A=rt?sAn:gAn,o=i*12,T=K.mat.userData.U.uAnimTex.value.image,L=pk(K);
      let P=clipPose(T,L,A[o],A[o+1],A[o+2],A[o+3],A[o+8]>.5);const bl=Math.min(1,Math.max(0,(spielzeit-A[o+10])/.2));
      if(bl<1){const Q=clipPose(T,L,A[o+4],A[o+5],A[o+6],A[o+7],A[o+9]>.5);for(let k=0;k<P.length;k++)P[k]=Q[k]+(P[k]-Q[k])*bl;}
      let c='?';for(const m in K.clip)if(K.clip[m].row===A[o]){c=m;break;}
      F.L.push({i,typ:a.typ,st:a.st,c,seit:A[o+10],x:sX[i]+gOX[i],z:sZ[i]+gOZ[i],y:rt?0:sWY[i],r:rt?sR[i]:gRo[i],P:Array.from(P,v=>Math.round(v*1000)/1000)});}
    E.F.push(F);};
  E.aus=()=>{const F=E.F,H_=new Map();for(let f=0;f<F.length;f++)for(const q of F[f].L){let h=H_.get(q.i);if(!h)H_.set(q.i,h=[]);h.push(Object.assign({f},q));}
    const M={figuren:H_.size,bilder:F.length,neustart:0,posen:0,blick:0,ruck:0,flugHoch:0,versatzFuss:0,versatzReiter:0,kameraRuck:0,clipWechselJeSek:0},wer={},stuerze=[];let n=0,wechsel=0;
    const zaehl=(k,q)=>{M[k]++;const key=k+':'+q.typ+'/'+q.st+'/'+q.c;wer[key]=(wer[key]||0)+1;};
    for(const h of H_.values()){
      for(let k=1;k<h.length;k++){const a=h[k-1],b=h[k];n++;
        if(b.seit!==a.seit){wechsel++;if(b.seit-a.seit<.2&&a.seit>0)zaehl('neustart',b);}
        let d=0;for(let v=0;v<b.P.length;v+=3)d=Math.max(d,Math.hypot(b.P[v]-a.P[v],b.P[v+1]-a.P[v+1],b.P[v+2]-a.P[v+2]));
        if(d>.45)zaehl('posen',b);
        const w=Math.atan2(Math.sin(b.r-a.r),Math.cos(b.r-a.r));if(Math.abs(w)>.26)zaehl('blick',b);
        if(k>1){const z=h[k-2],ax=b.x-2*a.x+z.x,az=b.z-2*a.z+z.z;if(Math.hypot(ax,az)>.09&&b.st!=='tot'&&b.st!=='sturz')zaehl('ruck',b);}}
      const s=h.findIndex(q=>q.st==='tot'||q.st==='sturz');
      if(s>0){const a=h[s-1],e=h[h.length-1];const mitte=q=>{let x=0,z=0,unten=9;for(let v=0;v<q.P.length;v+=3){x+=q.P[v];z+=q.P[v+2];unten=Math.min(unten,q.P[v+1]);}const m=q.P.length/3,c=Math.cos(q.r),sn=Math.sin(q.r);x/=m;z/=m;return[q.x+x*c+z*sn,q.z-x*sn+z*c,unten+q.y];};
        const m0=mitte(a);let hoch=0,weg=0;for(let k=s;k<h.length;k++){const m=mitte(h[k]);hoch=Math.max(hoch,m[2]);weg=Math.max(weg,Math.hypot(m[0]-m0[0],m[1]-m0[1]));}
        const reiter=a.typ==='ross';stuerze.push({c:e.c,hoch,weg,reiter});M.flugHoch=Math.max(M.flugHoch,hoch);const key=reiter?'versatzReiter':'versatzFuss';M[key]=Math.max(M[key],weg);}}
    for(let k=2;k<F.length;k++){const a=F[k].kam,b=F[k-1].kam,c=F[k-2].kam;M.kameraRuck=Math.max(M.kameraRuck,Math.hypot(a[0]-2*b[0]+c[0],a[1]-2*b[1]+c[1],a[2]-2*b[2]+c[2]));}
    for(const k of['neustart','posen','blick','ruck'])M[k+'Anteil']=+(M[k]/n).toFixed(5);
    M.clipWechselJeSek=+(wechsel/n*24).toFixed(2);M.stuerze=stuerze.length;
    const nachClip={};for(const s of stuerze){const c=nachClip[s.c]=nachClip[s.c]||{n:0,hoch:0,weg:0};c.n++;c.hoch=Math.max(c.hoch,+s.hoch.toFixed(2));c.weg=Math.max(c.weg,+s.weg.toFixed(2));}
    for(const k of['flugHoch','versatzFuss','versatzReiter','kameraRuck'])M[k]=+M[k].toFixed(3);
    M.nachClip=nachClip;M.wer=Object.fromEntries(Object.entries(wer).sort((a,b)=>b[1]-a[1]).slice(0,14));return M;};
}
(async()=>{
  const b=await chromium.launch();let schlecht=0;
  for(const name of was.split(',')){
    const p=await b.newPage({viewport:{width:640,height:268}});p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('FEHLER Seite',e.message.slice(0,300)));
    await p.route(/fonts\.g/,r=>r.abort());await p.goto(`http://localhost:${PORT}/dev/film/szene.html?sz=${name}&w=480&h=201`);
    await p.waitForFunction(()=>window.FERTIG||window.FEHLER,null,{polling:500,timeout:900000});const f=await p.evaluate(()=>window.FEHLER);if(f)throw new Error(f);
    await p.evaluate(s=>FILM.ev(s),'('+seiteMess+')()');
    for(let i=0;i<BILDER;i++)await p.evaluate(([i,n])=>{FILM.bild(0,i/24,n,1/24,false);FILM.ev('__M.bild('+i+',[camera.position.x,camera.position.y,camera.position.z])');},[i,PROBEN]);
    const M=await p.evaluate(()=>window.__M.aus());console.log('MESS',name,JSON.stringify(M));
    const riss=[];for(const k of['neustart','posen','blick','ruck'])if(M[k+'Anteil']>GRENZE[k])riss.push(k);for(const k of['flugHoch','versatzFuss','versatzReiter','kameraRuck'])if(M[k]>GRENZE[k])riss.push(k);
    console.log(riss.length?'FAIL':'PASS',name,riss.join(' '));schlecht+=riss.length?1:0;await p.close();}
  await b.close();process.exit(schlecht?1:0);
})();
