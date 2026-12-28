// Figuren-Gesundheit (28.12.): keine Figur darf zerdrückt, langgezogen oder im Boden gezeichnet werden.
//   node figurheil_t.js statisch        alle Pakete ohne Browser: Zeilen, Ersatzclips, Knochen, Maße je Clipbild
//   node -r ./cloud.js figurheil_t.js wechsel   Schlacht mit Gefecht, danach anderes Heer: keine Zeile aus dem alten Heer
//   node -r ./cloud.js figurheil_t.js lauf [von] [bis]   alle Beispielgefechte, Aufstellung und 90 s Kampf, Maße je gezeichnetem Mann
// Die Maße werden so gerechnet wie im Vertex-Shader (Bewegungstextur, Überblendung, Looks, Neigung beim Treffer).
const PORT=process.env.PORT||8772,TEIL=process.argv[2]||'statisch',R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};

/* ---- läuft in der Seite ---- */
function PRUEFER(){
  window.__heil=function(){
    const F=SCHLACHT._figuren,{KIT,sX,sZ,sSt,sKit,sCur,CN,NA}=F,out=[];
    for(const K of KIT){const namen={};K.pk.clips.forEach(c=>namen[c.row]=c);
      for(const m of K.im){if(!m.visible||!m.count)continue;const g=m.geometry,P=g.attributes.position.array,BI=g.attributes.aBone.array,BW=g.attributes.aWeight.array,VG=g.attributes.aVG.array,I=g.index.array;
        const U=m.material.userData.U,D=U.uAnimTex.value.image.data,W=U.uAnimTex.value.image.width,T=U.uTime.value;
        const A=g.attributes.aAnim.array,B=g.attributes.aAnimAlt.array,L=g.attributes.aLoop.array,MI=m.instanceMatrix.array;
        const benutzt=[...new Set(I)],Q=new Float32Array(P.length);let ruhe=0;for(const v of benutzt)ruhe=Math.max(ruhe,P[v*3+1]);
        for(let k=0;k<m.count;k++){
          const an=[A[k*4],A[k*4+1],A[k*4+2],A[k*4+3]],al=[B[k*4],B[k*4+1],B[k*4+2],B[k*4+3]],lo=[L[k*4],L[k*4+1],L[k*4+2],L[k*4+3]];
          const lage=(c,lp)=>{const len=c[1];let t=Math.max(T-c[2],0)*c[3]*30,fa,fb;if(lp>.5){t=((t%len)+len)%len;fa=Math.floor(t);fb=(fa+1)%len;}else{t=c[3]<0?Math.max(len-1+t,0):Math.min(t,len-1);fa=Math.floor(t);fb=Math.min(fa+1,len-1);}return{a:c[0]+fa,b:c[0]+fb,f:t-fa,t};};
          const neu=lage(an,lo[0]%2),alt=lage(al,lo[1]%2),blN=Math.max(0,Math.min(1,(T-lo[2])/.2)),cache=new Map();
          const knochen=b=>{let M=cache.get(b);if(M)return M;M=new Float32Array(16);const z=(l,g_)=>{for(let e=0;e<16;e++){const o=b*16+e;M[e]+=g_*(D[l.a*W*4+o]*(1-l.f)+D[l.b*W*4+o]*l.f);}};
            z(neu,blN);if(blN<1)z(alt,1-blN);cache.set(b,M);return M;};
          const lk=Math.floor(lo[0]*.5);
          for(const v of benutzt){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let X=0,Y=0,Z=0;
            if(!(VG[v]<254.5&&Math.floor(VG[v]/Math.pow(2,lk)+.001)%2<.5))for(let j=0;j<4;j++){const w=BW[v*4+j]/255;if(w<=0)continue;const M=knochen(BI[v*4+j]);X+=w*(M[0]*x+M[4]*y+M[8]*z+M[12]);Y+=w*(M[1]*x+M[5]*y+M[9]*z+M[13]);Z+=w*(M[2]*x+M[6]*y+M[10]*z+M[14]);}
            if(lo[3]>.5){const sx=(lo[3]%256)/200-.635,sz=Math.floor(lo[3]/256)/200-.635,hh=Math.max(Y-.45,0);X+=sx*hh;Z+=sz*hh;Y-=Math.hypot(sx,sz)*.15*Math.max(0,Math.min(1,Y));}
            Q[v*3]=X;Q[v*3+1]=Y;Q[v*3+2]=Z;}
          let unten=9,oben=-9,endlich=true;for(const v of benutzt){const y=Q[v*3+1];if(!isFinite(y+Q[v*3]+Q[v*3+2]))endlich=false;if(y<unten)unten=y;if(y>oben)oben=y;}
          const enge=M=>Math.min(...[0,4,8].map(c=>Math.hypot(M[c],M[c+1],M[c+2])));
          let eng=9;for(const M of cache.values())eng=Math.min(eng,enge(M));const rumpf=enge(knochen(0));
          const cn=namen[an[0]],ca=namen[al[0]];
          let wer=-1,best=4;const px=MI[k*16+12],pz=MI[k*16+14];for(let i=0;i<NA;i++){if(KIT[sKit[i]]!==K)continue;const d=(sX[i]-px)**2+(sZ[i]-pz)**2;if(d<best){best=d;wer=i;}}
          out.push({kit:K.pk.id,netz:K.im.indexOf(m),k,mann:wer,st:wer<0?null:sSt[wer],clip:cn?cn.n:'?',zeile:an[0],bild:+neu.t.toFixed(1),vorher:ca?ca.n:'?',vZeile:al[0],vBild:+alt.t.toFixed(1),misch:+blN.toFixed(2),neig:lo[3],
            fremd:!cn||cn.len!==an[1]||!ca||ca.len!==al[1],unten:+unten.toFixed(2),oben:+oben.toFixed(2),ruhe:+ruhe.toFixed(2),rumpf:+rumpf.toFixed(2),eng:+eng.toFixed(2),endlich,T:+T.toFixed(2)});
        }
      }
    }
    return out;
  };
  /* kaputt = fremde oder ungültige Zeile, Rumpf zusammengefallen, tief im Boden oder riesig */
  window.__kaputt=x=>x.fremd||!x.endlich||x.rumpf<.5&&!/^sterben|^g_|sturz|fall/.test(x.clip+x.vorher)||x.unten<-.8||x.oben>x.ruhe*1.8+1;
}

async function seite(extra=''){
  const{chromium}=require('playwright');
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.addInitScript('('+PRUEFER+')()');
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=leicht&klima=gemaessigt&gel=plain&saat=5${extra}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');await p.waitForTimeout(2000);
  return{b,p,err};
}
/* n gezeichnete Bilder lang jedes Bild prüfen */
const bilder=(p,n)=>p.evaluate(n=>new Promise(fertig=>{const s={proben:0,n:0,kaputt:[],nK:0,eng:9};let k=0;const f=()=>requestAnimationFrame(()=>{const L=__heil();s.proben++;s.n+=L.length;for(const x of L){s.eng=Math.min(s.eng,x.eng);if(__kaputt(x)){s.nK++;if(s.kaputt.length<6)s.kaputt.push(x);}}if(++k<n)f();else fertig(s);});f();}),n);

async function wechsel(){
  const{b,p,err}=await seite();
  const stell=(rolle,variante,ep,kultur)=>p.evaluate(async([rolle,variante,ep,kultur])=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();const o={volk:'probe',kultur,epoche:ep,mann:48};
    await S.gefecht({id:'w'+ep+rolle,n:'Wechsel',seiten:['A','B'],text:'',umgebung:'keine',einheiten:[Object.assign({s:0,rolle,variante,x:-8,z:0},o),Object.assign({s:0,rolle,x:8,z:0},o),Object.assign({s:1,rolle:'sword',x:-8,z:26},o),Object.assign({s:1,rolle:'sword',x:8,z:26},o)]});},[rolle,variante,ep,kultur]);
  for(const[alt,neu]of[[['sword','almogavar',3,'iberisch'],['spear','langkerl',4,'germanisch']],[['sword',undefined,0,'latein'],['spear',undefined,3,'germanisch']]]){
    await stell(...alt);
    await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();for(let t=0;t<120&&!S.units[0].engaged;t++)S.rechne(1,1/20);const u=S.units[0];S.kamera(u.f+1.3,.4,30,u.cx,u.cz);});
    await bilder(p,40);   // im Handgemenge gezeichnet: die Darstellung (Gefüge) führt eigene Clips
    await p.evaluate(()=>SCHLACHT.pause(true));
    await stell(...neu);await p.evaluate(()=>{const S=SCHLACHT,u=S.units[0];S.kamera(u.f+.5,.3,30,u.cx,u.cz);});
    const s=await bilder(p,12);
    ok(`Heerwechsel Epoche ${alt[2]} → ${neu[2]}: keine Zeile aus dem alten Heer, kein Mann zerdrückt (${s.n} Maße)`,s.n>100&&s.nK===0,{kaputt:s.nK,beispiele:s.kaputt});
    await p.screenshot({path:`/tmp/bild_heil_wechsel${neu[2]}.png`,timeout:300000});}
  ok('keine Seitenfehler',!err.length,err);await b.close();
}

async function lauf(von,bis){
  const{b,p,err}=await seite();
  const ids=await p.evaluate(()=>SCHLACHT.gefechte),pakete=new Set();console.log('Gefechte',ids.length,ids.join(' '));
  for(const id of ids.slice(von,bis)){
    await p.evaluate(async id=>{const S=SCHLACHT;if(S.phase==='schlacht')S.neu();await S.gefecht(id);const u=S.units[0];S.kamera(u.f+.5,.6,60,u.cx,u.cz);},id);
    const sum={n:0,nK:0,kaputt:[],eng:9,t:0};const plus=s=>{sum.n+=s.n;sum.nK+=s.nK;sum.eng=Math.min(sum.eng,s.eng);for(const x of s.kaputt)if(sum.kaputt.length<5)sum.kaputt.push(x);};
    plus(await bilder(p,6));   // Aufstellung
    await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();});
    for(let i=0;i<15;i++){const z=await p.evaluate(()=>{const S=SCHLACHT;if(S.phase==='schlacht'){S.rechne(6,1/20);const L=S.units.filter(u=>u.state!=='wartet'),u=L.find(u=>u.engaged)||L[0];S.kamera(u.f+1,.6,60,u.cx,u.cz);}return{t:S.schlachtZeit,ph:S.phase};});sum.t=z.t;plus(await bilder(p,3));if(z.ph!=='schlacht')break;}
    (await p.evaluate(()=>SCHLACHT.pakete)).forEach(x=>pakete.add(x));
    ok(`${id}: Aufstellung und ${Math.round(sum.t)} s Kampf, ${sum.n} Maße`,sum.n>0&&sum.nK===0,{kaputt:sum.nK,engstesGelenk:sum.eng,beispiele:sum.kaputt});}
  console.log('geladene Pakete',pakete.size,[...pakete].sort().join(' '));
  ok('keine Seitenfehler',!err.length,err);await b.close();
}

(async()=>{
  if(TEIL==='wechsel')await wechsel();else if(TEIL==='lauf')await lauf(+process.argv[3]||0,+process.argv[4]||99);else statisch();
  console.log(`${R.filter(x=>x).length}/${R.length}`);process.exit(R.every(x=>x)?0:1);
})();
