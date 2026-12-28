// Figuren-Gesundheit (28.12.): keine Figur darf zerdrückt, langgezogen oder im Boden gezeichnet werden.
//   node figurheil_t.js such [schlüssel]     ein Gefecht wie besondere_t „bild“, je gezeichnetem Mann Clip, Zeile, Bild, Mischwert und Maße
// Die Maße werden auf der Seite so gerechnet wie im Vertex-Shader (Bewegungstextur, Überblendung, Looks, Neigung beim Treffer).
const PORT=process.env.PORT||8772,TEIL=process.argv[2]||'such',R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};

/* ---- läuft in der Seite ---- */
function PRUEFER(){
  window.__heil=function(opt){
    opt=opt||{};const F=SCHLACHT._figuren,{KIT,sX,sZ,sSt,sKit,sCur,CN,NA}=F,out=[];
    for(const K of KIT){const namen={};K.pk.clips.forEach(c=>namen[c.row]=c.n);
      for(const m of K.im){if(!m.visible||!m.count)continue;const g=m.geometry,P=g.attributes.position.array,BI=g.attributes.aBone.array,BW=g.attributes.aWeight.array,VG=g.attributes.aVG.array,I=g.index.array;
        const U=m.material.userData.U,tex=U.uAnimTex.value.image,D=tex.data,W=tex.width,T=U.uTime.value,half=D instanceof Uint16Array;
        const A=g.attributes.aAnim.array,B=g.attributes.aAnimAlt.array,L=g.attributes.aLoop.array,MI=m.instanceMatrix.array;
        const nv=P.length/3,Q=new Float32Array(nv*3),benutzt=[...new Set(I)],kanten=[];
        for(let t=0;t<I.length;t+=3*(opt.jede||1))for(const[a,b]of[[I[t],I[t+1]],[I[t+1],I[t+2]],[I[t+2],I[t]]])kanten.push(a,b,Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]));
        for(let k=0;k<m.count;k++){
          const an=[A[k*4],A[k*4+1],A[k*4+2],A[k*4+3]],al=[B[k*4],B[k*4+1],B[k*4+2],B[k*4+3]],lo=[L[k*4],L[k*4+1],L[k*4+2],L[k*4+3]];
          const lage=(c,lp)=>{const len=c[1];let t=Math.max(T-c[2],0)*c[3]*30,fa,fb;if(lp>.5){t=((t%len)+len)%len;fa=Math.floor(t);fb=(fa+1)%len;}else{t=c[3]<0?Math.max(len-1+t,0):Math.min(t,len-1);fa=Math.floor(t);fb=Math.min(fa+1,len-1);}return{a:c[0]+fa,b:c[0]+fb,f:t-fa,t};};
          const neu=lage(an,lo[0]%2),alt=lage(al,lo[1]%2),blN=Math.max(0,Math.min(1,(T-lo[2])/.2));
          const cache=new Map();
          const knochen=b=>{let M=cache.get(b);if(M)return M;M=new Float32Array(16);const z=(l,mm,g_)=>{for(let e=0;e<16;e++){const o=(b*4)*4+e;mm[e]+=g_*(D[l.a*W*4+o]*(1-l.f)+D[l.b*W*4+o]*l.f);}};
            if(an[0]<-.5){M[0]=M[5]=M[10]=M[15]=1;}else z(neu,M,blN<1?blN:1);if(blN<1)z(alt,M,1-blN);cache.set(b,M);return M;};
          const lk=Math.floor(lo[0]*.5);let verdeckt=0;
          for(const v of benutzt){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let X=0,Y=0,Z=0;
            if(VG[v]<254.5&&Math.floor(VG[v]/Math.pow(2,lk)+.001)%2<.5){verdeckt++;}
            else for(let j=0;j<4;j++){const w=BW[v*4+j]/255;if(w<=0)continue;const M=knochen(BI[v*4+j]);X+=w*(M[0]*x+M[4]*y+M[8]*z+M[12]);Y+=w*(M[1]*x+M[5]*y+M[9]*z+M[13]);Z+=w*(M[2]*x+M[6]*y+M[10]*z+M[14]);}
            if(lo[3]>.5){const sx=(lo[3]%256)/200-.635,sz=Math.floor(lo[3]/256)/200-.635,hh=Math.max(Y-.45,0);X+=sx*hh;Z+=sz*hh;Y-=Math.hypot(sx,sz)*.15*Math.max(0,Math.min(1,Y));}
            Q[v*3]=X;Q[v*3+1]=Y;Q[v*3+2]=Z;}
          let dehn=0,maxD=0,unten=9,oben=-9,kopf=-9,eng=9;
          for(let e=0;e<kanten.length;e+=3){const a=kanten[e]*3,b=kanten[e+1]*3,d=Math.hypot(Q[a]-Q[b],Q[a+1]-Q[b+1],Q[a+2]-Q[b+2])-kanten[e+2];if(d>.25)dehn++;if(d>maxD)maxD=d;}
          for(const v of benutzt){const y=Q[v*3+1];if(y<unten)unten=y;if(y>oben)oben=y;if(P[v*3+1]>1.55&&y>kopf)kopf=y;}
          for(const M of cache.values())for(const c of[0,4,8]){const n=Math.hypot(M[c],M[c+1],M[c+2]);if(n<eng)eng=n;}
          /* Mann dazu: der nächste mit demselben Paket (Reiter sitzen über dem Pferd) */
          let wer=-1,best=4;const px=MI[k*16+12],pz=MI[k*16+14];for(let i=0;i<NA;i++){if(KIT[sKit[i]]!==K)continue;const d=(sX[i]-px)**2+(sZ[i]-pz)**2;if(d<best){best=d;wer=i;}}
          out.push({kit:K.pk.id||K.pk.clipsArt,netz:K.im.indexOf(m),k,mann:wer,st:wer<0?null:sSt[wer],tun:wer<0?null:CN[sCur[wer]],clip:namen[an[0]]||('?'+an[0]),zeile:an[0],laenge:an[1],tempo:+an[3].toFixed(2),bild:+neu.t.toFixed(1),
            vorher:namen[al[0]]||('?'+al[0]),vZeile:al[0],vBild:+alt.t.toFixed(1),misch:+blN.toFixed(2),look:lk,neig:lo[3],dehn,maxDehn:+maxD.toFixed(2),unten:+unten.toFixed(2),oben:+oben.toFixed(2),kopf:+kopf.toFixed(2),eng:+eng.toFixed(2),verdeckt,T:+T.toFixed(2),pos:[+px.toFixed(1),+pz.toFixed(1)]});
        }
      }
    }
    return out;
  };
}

if(require.main===module)(async()=>{
  const{chromium}=require('playwright');
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.addInitScript('('+PRUEFER+')()');
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch&klima=gemaessigt&gel=plain&saat=5`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2000);
  if(TEIL==='such'){
    /* Reihenfolge wie im Bildlauf: erst eine Schlacht mit anderem Paket samt Kampf, dann die Lange Kerls auf derselben Seite */
    const zeige=async(n)=>{const L=await p.evaluate(()=>__heil());const schlimm=L.filter(x=>x.dehn>0||x.unten<-.25||x.eng<.2||x.clip[0]==='?'||x.vorher[0]==='?'||x.kopf<1.2&&x.st<3);
      console.log(`== ${n}: ${L.length} gezeichnet, ${schlimm.length} auffällig, Spielzeit ${L[0]&&L[0].T}`);for(const x of schlimm.slice(0,12))console.log('!! '+JSON.stringify(x));
      await p.screenshot({path:`/tmp/bild_heil_${n}.png`,timeout:300000});};
    for(const[k,ep,kultur,rolle]of[['almogavar',3,'iberisch','sword'],['langkerl',4,'germanisch','spear']]){
      const u=await p.evaluate(async([k,ep,kultur,rolle])=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();const o={volk:'probe',kultur,rolle,epoche:ep,mann:48};await S.gefecht({id:'b'+k,n:'Bild',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[Object.assign({s:0,variante:k,x:-6,z:0},o),Object.assign({s:0,x:6,z:0},o),Object.assign({s:1,x:0,z:90},o,{rolle:'sword'})]});return{x:S.units[0].cx,z:S.units[0].cz,f:S.units[0].f};},[k,ep,kultur,rolle]);
      await zeige(k+'_0');await p.waitForTimeout(3500);await p.evaluate(([a,e,d,x,z])=>SCHLACHT.kamera(a,e,d,x,z),[u.f+.55,.12,8,u.x+Math.sin(u.f)*2,u.z+Math.cos(u.f)*2]);await p.waitForTimeout(2200);await zeige(k+'_1');await zeige(k+'_2');
      if(k==='almogavar'){await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();for(let t=0;t<120&&S.phase==='schlacht'&&!S.units[0].engaged;t++)S.rechne(1,1/20);S.rechne(4,1/20);});await zeige(k+'_kampf');}}
    ok('keine Seitenfehler',!err.length,err);
  }
  await b.close();console.log(`${R.filter(x=>x).length}/${R.length}`);process.exit(R.every(x=>x)?0:1);
})();
module.exports={PRUEFER};
