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
      for(const m of K.im){if(!m.visible||!m.count)continue;const g=m.geometry,P=g.attributes.position.array,BI=g.attributes.aBone.array,BW=g.attributes.aWeight.array,VG=g.attributes.aVG.array.filter((_,i)=>i%4===0),I=g.index.array;
        const U=m.material.userData.U,D=U.uAnimTex.value.image.data,W=U.uAnimTex.value.image.width,T=U.uTime.value;
        const A=g.attributes.aAnim.array,B=g.attributes.aAnimAlt.array,L=g.attributes.aLoop.array,MI=m.instanceMatrix.array;
        const benutzt=[...new Set(I)],Q=new Float32Array(P.length),mensch=W>=93,wert=D instanceof Uint16Array?h=>{const e=h>>10&31,m=h&1023;return(h>>15?-1:1)*(e?Math.pow(2,e-15)*(1+m/1024):0);}:v=>v,haupt=v=>{let j=0;for(let q=1;q<4;q++)if(BW[v*4+q]>BW[v*4+j])j=q;return BI[v*4+j];};
        const fuss=mensch?benutzt.filter(v=>{const b_=haupt(v);return b_>=2&&b_<=5||b_>=27&&b_<=30;}):[];   // Beine wie im Shader (SPREIZ)
        const leib=benutzt.filter(v=>!mensch||haupt(v)<31);   // ohne Zusatzknochen (Muskete, Sehne, Pfeil: ungenutzt liegen sie unter dem Boden)
        let ruhe=0;for(const v of leib)ruhe=Math.max(ruhe,P[v*3+1]);
        for(let k=0;k<m.count;k++){
          const an=[A[k*4],A[k*4+1],A[k*4+2],A[k*4+3]],al=[B[k*4],B[k*4+1],B[k*4+2],B[k*4+3]],lo=[L[k*4],L[k*4+1],L[k*4+2],L[k*4+3]];
          const lage=(c,lp)=>{const len=c[1];let t=Math.max(T-c[2],0)*c[3]*30,fa,fb;if(lp>.5){t=((t%len)+len)%len;fa=Math.floor(t);fb=(fa+1)%len;}else{t=c[3]<0?Math.max(len-1+t,0):Math.min(t,len-1);fa=Math.floor(t);fb=Math.min(fa+1,len-1);}return{a:c[0]+fa,b:c[0]+fb,f:t-fa,t};};
          const neu=lage(an,lo[0]%2),alt=lage(al,lo[1]%2),blN=Math.max(0,Math.min(1,(T-lo[2])/.2)),cache=new Map();
          const knochen=b=>{let M=cache.get(b);if(M)return M;M=new Float32Array(16);const z=(l,g_)=>{for(let r=0;r<3;r++)for(let c=0;c<4;c++){const o=b*12+r*4+c;M[c*4+r]+=g_*(wert(D[l.a*W*4+o])*(1-l.f)+wert(D[l.b*W*4+o])*l.f);}};
            z(neu,blN);if(blN<1)z(alt,1-blN);cache.set(b,M);return M;};
          const lk=Math.floor(lo[0]*.5);
          for(const v of benutzt){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let X=0,Y=0,Z=0;
            if(!(VG[v]<254.5&&Math.floor(VG[v]/Math.pow(2,lk)+.001)%2<.5))for(let j=0;j<4;j++){const w=BW[v*4+j]/255;if(w<=0)continue;const M=knochen(BI[v*4+j]);X+=w*(M[0]*x+M[4]*y+M[8]*z+M[12]);Y+=w*(M[1]*x+M[5]*y+M[9]*z+M[13]);Z+=w*(M[2]*x+M[6]*y+M[10]*z+M[14]);}
            if(lo[3]>.5){const sx=(lo[3]%256)/200-.635,sz=Math.floor(lo[3]/256)/200-.635,hh=Math.max(Y-.45,0);X+=sx*hh;Z+=sz*hh;Y-=Math.hypot(sx,sz)*.15*Math.max(0,Math.min(1,Y));}
            Q[v*3]=X;Q[v*3+1]=Y;Q[v*3+2]=Z;}
          let unten=9,oben=-9,endlich=true,fussU=9;for(const v of benutzt)if(!isFinite(Q[v*3]+Q[v*3+1]+Q[v*3+2]))endlich=false;
          for(const v of leib){const y=Q[v*3+1];if(y<unten)unten=y;if(y>oben)oben=y;}for(const v of fuss)if(Q[v*3+1]<fussU)fussU=Q[v*3+1];
          const enge=M=>Math.min(...[0,4,8].map(c=>Math.hypot(M[c],M[c+1],M[c+2])));
          let eng=9;for(const M of cache.values())eng=Math.min(eng,enge(M));const rumpf=enge(knochen(0));
          const cn=namen[an[0]],ca=namen[al[0]];
          let wer=-1,best=4;const px=MI[k*16+12],pz=MI[k*16+14];for(let i=0;i<NA;i++){if(KIT[sKit[i]]!==K)continue;const d=(sX[i]-px)**2+(sZ[i]-pz)**2;if(d<best){best=d;wer=i;}}
          out.push({kit:K.pk.id,netz:K.im.indexOf(m),k,mann:wer,st:wer<0?null:sSt[wer],clip:cn?cn.n:'?',zeile:an[0],bild:+neu.t.toFixed(1),vorher:ca?ca.n:'?',vZeile:al[0],vBild:+alt.t.toFixed(1),misch:+blN.toFixed(2),neig:lo[3],
            fremd:!cn||cn.len!==an[1]||!ca||ca.len!==al[1],unten:+unten.toFixed(2),oben:+oben.toFixed(2),ruhe:+ruhe.toFixed(2),fuss:+fussU.toFixed(2),rumpf:+rumpf.toFixed(2),eng:+eng.toFixed(2),endlich,T:+T.toFixed(2)});
        }
      }
    }
    return out;
  };
  /* kaputt = fremde oder ungültige Zeile, Rumpf zusammengefallen, Fuß eines Lebenden tief im Boden oder riesig */
  window.__kaputt=x=>x.fremd||!x.endlich||x.rumpf<.5&&!/^sterben|^g_|sturz|fall/.test(x.clip+x.vorher)||x.fuss<-.5&&x.st<3&&!/^sterben|^g_|sturz|fall|kniet/.test(x.clip+x.vorher)||x.oben>x.ruhe+4.5;   // oben: lange Piken ragen weit über den Mann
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

/* ---- ohne Browser: alle Pakete in dev/proto/figuren ---- */
function statisch(){
  const fs=require('fs'),path=require('path'),W=path.join(__dirname,'..'),F=path.join(W,'proto','figuren');
  const lies=f=>fs.readFileSync(path.join(W,'src','schlacht',f),'utf8');
  const sold=lies('014_3_einheiten_soldaten.js'),motor=lies('005_1_figurenmotor.js');
  const holen=(t,name)=>{const m=t.match(new RegExp('const '+name+'=([\\[{][\\s\\S]*?[\\]}]);'));if(!m)throw new Error(name+' nicht gefunden');return eval('('+m[1]+')');};
  const CN=holen(sold,'CN'),ALT=holen(sold,'ALT'),ERS=holen(sold,'CN_ERSATZ'),RIT=holen(sold,'RIT'),PFN=holen(sold,'PFN'),EFN=holen(sold,'EFN');
  const b64=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
  const bewegung=eval('('+motor.slice(motor.indexOf('function bewegung('),motor.indexOf('function geometrie('))+')');
  const BEW={},bew=a=>BEW[a]||(BEW[a]=(d=>({d,t:bewegung(d,b64)}))(JSON.parse(fs.readFileSync(path.join(F,'b2_'+a+'.json')))));
  const tot=n=>/^sterben|^g_/.test(n),pflicht=(n,art,rit)=>/^(sterben_(vorn|hinten|knie|wurf|dreh|langsam)|treffer|stolpern|schlag_a|schlag_b$|laufen|gehen|fliehen|sturm|vorgehen)$/.test(n)
    ||({bogen:/^bogen$/,r_bogen:/^bogen_reiter$/,wurf:/^speerwurf$/,r_wurf:/^wurf_reiter$/,schleuder:/^(schleuder|speerwurf)$/,muskete:/^laden$/,sarissa:/^(sarissa_stoss|gehen_sarissa(_hoch)?)$/}[art]||/$^/).test(n);
  const paket=fs.readdirSync(F).filter(f=>/^f2_.*\.json$/.test(f)).map(f=>f.slice(3,-5)).sort();
  const zeilen=[],knochen=[],ersatz=[],masse=[],dreh=new Set();let nClip=0,nBild=0;
  for(const id of paket){
    const pk=JSON.parse(fs.readFileSync(path.join(F,'f2_'+id+'.json'))),{d,t}=bew(pk.clips),nb=d.bones.length,clip={};d.clips.forEach(c=>clip[c.n]=c);
    const rit=!!clip.reiten,tier=clip.galopp?PFN:clip.stampfen&&clip.trompeten?EFN:null;
    const namen=tier||CN,wahl=n=>tier?clip[n]||clip.stehen:(rit&&RIT[n]&&clip[RIT[n]])||clip[n]||clip[ERS[n]]||clip.stehen||d.clips[0];
    const nutz=new Set();for(const n of namen){const c=wahl(n);if(!c||!(c.len>0)||c.row<0||c.row+c.len>d.h){zeilen.push(id+':'+n);continue;}nutz.add(c);
      for(const a of(!tier&&ALT[c.n])||[])if(clip[a])nutz.add(clip[a]);
      if(!tier&&pflicht(n,pk.clips,rit)&&c.n==='stehen')ersatz.push(id+':'+n);}
    let max=0;for(const s_ of pk.stufen){const BI=new Uint8Array(b64(s_.si)),BW=new Uint8Array(b64(s_.sw));for(let i=0;i<s_.n*4;i++)if(BW[i])max=Math.max(max,BI[i]);}if(max>=nb)knochen.push(`${id}: Knochen ${max} von ${nb}`);
    /* Gelenke aus den Knochenmatrizen: Ruhelage j (Blender) -> three, je Clipbild mit der Matrix des Knochens */
    const J=d.j.map(j=>[j[0],j[2],-j[1]]),kopfR=Math.max(...J.filter((_,i)=>d.bones[i].p!==-2).map(j=>j[1])),gl=d.bones.map((b_,i)=>b_.p>=0?Math.hypot(...[0,1,2].map(k=>J[i][k]-J[b_.p][k])):0),G=J.map(()=>[0,0,0]);
    for(const c of nutz){nClip++;let unten=9,oben=-9,dehn=0,nan=false;
      for(let f=0;f<c.len;f+=2){nBild++;const row=c.row+f;
        for(let i=0;i<nb;i++){if(d.bones[i].p===-2)continue;const e=(row*nb+i)*12,[x,y,z]=J[i];for(let k=0;k<3;k++)G[i][k]=t.f[e+k*4]*x+t.f[e+k*4+1]*y+t.f[e+k*4+2]*z+t.f[e+k*4+3];if(!isFinite(G[i][1]))nan=true;unten=Math.min(unten,G[i][1]);oben=Math.max(oben,G[i][1]);}
        for(let i=0;i<nb;i++){const p_=d.bones[i].p;if(p_>=0)dehn=Math.max(dehn,Math.abs(Math.hypot(G[i][0]-G[p_][0],G[i][1]-G[p_][1],G[i][2]-G[p_][2])-gl[i]));}}
      if(nan||dehn>.03||unten<(tier?-.7:-.6)||oben>kopfR*1.7+.5||!tot(c.n)&&!tier&&oben<kopfR*.45)masse.push(`${id}:${c.n} Gelenke ${unten.toFixed(2)}..${oben.toFixed(2)} (Ruhe ${kopfR.toFixed(2)}), Gliedlänge ±${dehn.toFixed(2)}`);}
    /* Überblendung zwischen zwei Haltungen Lebender: dreht sich die Hüfte um mehr als 120°, fällt der Mann dabei zusammen */
    const L=[...nutz].filter(c=>!tot(c.n)),h=c=>t.f.subarray(c.row*nb*12,c.row*nb*12+12);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=h(L[i]),B=h(L[j]);let sp=0;for(let k=0;k<3;k++)for(let l=0;l<3;l++)sp+=A[k*4+l]*B[k*4+l];if((sp-1)/2<-.5)dreh.add(`${pk.clips}: ${L[i].n} ↔ ${L[j].n}`);}
  }
  console.log(`${paket.length} Pakete, ${Object.keys(BEW).length} Bewegungssätze, ${nClip} Paket-Clips, ${nBild} Bilder gerechnet`);
  ok('jede erreichbare Bewegung hat in jedem Paket eine gültige Zeile',!zeilen.length,zeilen.slice(0,20));
  ok('kein Paket spricht Knochen an, die sein Bewegungssatz nicht hat',!knochen.length,knochen);
  for(let i=ersatz.length-1;i>=0;i--)if(/^Z_/.test(String(ersatz[i])))ersatz.splice(i,1);   // Bürger der Besuchsstadt kämpfen nie
  ok('Sturz, Hieb, Treffer und Gang fallen nirgends still auf „stehen“ zurück',!ersatz.length,{n:ersatz.length,bsp:ersatz.slice(0,24)});
  ok('Maße je Clipbild (Gelenkhöhe, Boden, Gliedlänge) in allen Paketen möglich',!masse.length,{n:masse.length,bsp:masse.slice(0,16)});
  ok('keine zwei Haltungen Lebender mit mehr als 120° Hüftdrehung',!dreh.size,[...dreh].slice(0,16));
}
(async()=>{
  if(TEIL==='wechsel')await wechsel();else if(TEIL==='lauf')await lauf(+process.argv[3]||0,+process.argv[4]||99);else statisch();
  console.log(`${R.filter(x=>x).length}/${R.length}`);process.exit(R.every(x=>x)?0:1);
})();
