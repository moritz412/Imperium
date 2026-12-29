/* ====================================================================================================
   EINWOHNER der Besuchsstadt (28.12.2026, einfache Fassung): vorhandene Körper in ziviler Kleidung (dev/pc/figur2/zivil.py).
   Gehen, tragen, stehen im Gespräch, verkaufen, arbeiten. Keine Kampfrechnung. Schrittgeschwindigkeit und Bewegungsbild sind gekoppelt.
   29.12.: Standbein/Spielbein, Gespräche mit Wechsel des Sprechers, fünf Traglasten (Griffe in lasten.py/zivil_bew.py), Statur je Person.
   ==================================================================================================== */
const STADTLEUTE=(()=>{
const KITS=['Z_mann','Z_alt','Z_arbeiter','Z_traeger','Z_haendler','Z_frau','Z_matrone'];
const FARBEN=['#d8cbae','#c3a878','#8e3f2c','#6f7550','#8a6a48','#64788a','#a5653a','#e2d9c4','#7a5a6a','#9c8a68','#b0894a','#59636a'];
const PAL={value:[]},ZEIT={value:0},CAP=96,GEHV=1.12;
let clips=null,netze=null,fleck=null,L=[],ST=null,frei=null,uhr=0,rs=5,RUNDEN=[];
/* wer steht: Träger behalten die Last oben (eigene Bewegung), die übrigen nehmen ihre Standart */
const ruhe=a=>a.gang&&a.gang.startsWith('tragen')?a.gang+'_steht':a.stand;
const tempo=(n,w)=>w*((clips[n]||{}).tempo||1),schritt=n=>(clips[n]||{}).speed||GEHV;
const z=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;},zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)%a.length];
async function laden(){
  const basis=AS+'figuren/';PAL.value=FARBEN.map(h=>new THREE.Color(h).convertSRGBToLinear());
  const d=await(await holFest(basis+'b2_zivil.json')).json(),A=F2.bewegung(d,b64);
  const tx=new THREE.DataTexture(A.f,A.w,A.h,THREE.RGBAFormat,THREE.FloatType);tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.flipY=false;tx.needsUpdate=true;TEXS.push(tx);
  clips={};for(const c of d.clips)clips[c.n]=c;const anim={value:tx},gr={value:new THREE.Vector2(A.w,A.h)};
  netze=[];for(const id of KITS){const[pk,tex]=await Promise.all([holFest(basis+'f2_'+id+'.json').then(r=>{if(!r.ok)throw new Error('Figur fehlt: '+id);return r.json();}),F2.texturen(basis+'f2_'+id,HANDY?.5:1)]);TEXS.push(tex.a,tex.n,tex.r);
    const mat=F2.material({tex,anim,gr,zeit:ZEIT,pal:PAL,palN:FARBEN.length,mensch:true,zivil:true,glatt:id==='Z_frau'||id==='Z_matrone'});GMATS.push(mat,mat.userData.depth);
    netze.push([0,1,2].map(st=>{const g=F2.geometrie(pk.stufen[st],b64);for(const k of['aAnim','aAnimAlt','aLoop','aTon']){g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(CAP*4),4));g.attributes[k].setUsage(THREE.DynamicDrawUsage);}
      const m=new THREE.InstancedMesh(g,mat,CAP);m.frustumCulled=false;m.count=0;m.customDepthMaterial=mat.userData.depth;m.castShadow=st<1;m.receiveShadow=false;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3).fill(1),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.layers.enable(2);scene.add(m);return m;}));}
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),rg=g.createRadialGradient(32,32,2,32,32,31);rg.addColorStop(0,'rgba(0,0,0,.55)');rg.addColorStop(.6,'rgba(0,0,0,.25)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);
  const pg=new THREE.PlaneGeometry(1.1,1.1);pg.rotateX(-PI/2);fleck=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),CAP);fleck.frustumCulled=false;fleck.count=0;scene.add(fleck);}
/* ---------- Wege: Metergitter, getippte Felder, ohne neue Speicheranforderung je Suche ---------- */
let N=0,X0=0,Z0=0,F=null,G=null,V=null,M=null,marke=0,HK=null,HW=null,hn=0;
function gitter(){const R=ST.RI,rm=R.rmax+2;N=Math.ceil(rm*2);X0=R.cx-rm;Z0=R.cz-rm;F=new Uint8Array(N*N);G=new Float64Array(N*N);V=new Int32Array(N*N);M=new Int32Array(N*N);HK=new Int32Array(N*N*2);HW=new Float32Array(N*N*2);
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const x=X0+i+.5,zz=Z0+j+.5;let ok=true;for(let u=-1;ok&&u<2;u++)for(let v=-1;v<2;v++)if(!frei(x+u*.45,zz+v*.45)){ok=false;break;}if(ok)F[j*N+i]=1;}
  /* nur das größte zusammenhängende Stück: in einer Tasche fände niemand je wieder einen Weg */
  const C=new Uint8Array(N*N);let best=[];for(let k=0;k<N*N;k++){if(!F[k]||C[k])continue;const Q=[k];C[k]=1;for(let h=0;h<Q.length;h++){for(const d of[1,-1,N,-N]){const e=Q[h]+d;if(F[e]&&!C[e]){C[e]=1;Q.push(e);}}}if(Q.length>best.length)best=Q;}
  F.fill(0);for(const k of best)F[k]=1;}
const zelle=(x,zz)=>Math.max(1,Math.min(N-2,(zz-Z0)|0))*N+Math.max(1,Math.min(N-2,(x-X0)|0)),mitte=k=>[X0+(k%N)+.5,Z0+(k/N|0)+.5];
function nahFrei(x,zz){let k=zelle(x,zz);if(F[k])return k;for(let r=1;r<14;r++)for(let a=-r;a<=r;a++)for(const e of[k+a-r*N,k+a+r*N,k-r+a*N,k+r+a*N])if(e>0&&e<N*N&&F[e])return e;return-1;}
function push(k,w){let i=hn++;while(i){const p=(i-1)>>1;if(HW[p]<=w)break;HK[i]=HK[p];HW[i]=HW[p];i=p;}HK[i]=k;HW[i]=w;}
function pop(){const r=HK[0],k=HK[--hn],w=HW[hn];let i=0;for(;;){let a=2*i+1;if(a>=hn)break;if(a+1<hn&&HW[a+1]<HW[a])a++;if(HW[a]>=w)break;HK[i]=HK[a];HW[i]=HW[a];i=a;}HK[i]=k;HW[i]=w;return r;}
const sicht=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)*6);for(let q=1;q<=n;q++)if(!F[zelle(ax+(bx-ax)*q/n,az+(bz-az)*q/n)])return false;return true;};
function suche(ax,az,bx,bz){const s=nahFrei(ax,az),t=nahFrei(bx,bz);if(s<0||t<0||s===t)return null;marke++;const ti=t%N,tj=t/N|0;hn=0;G[s]=0;M[s]=marke;V[s]=-1;push(s,0);let da=false,zahl=0;
  while(hn&&zahl++<14000){const a=pop();if(a===t){da=true;break;}if(M[a]===-marke)continue;const ga=G[a];M[a]=-marke;for(let d=0;d<8;d++){const e=a+[1,-1,N,-N,N+1,N-1,-N+1,-N-1][d];if(!F[e]||M[e]===-marke)continue;const eng=(!F[e+1])+(!F[e-1])+(!F[e+N])+(!F[e-N]),w=ga+(d<4?1:1.414)+eng*.7;
      if(M[e]!==marke||w<G[e]){M[e]=marke;G[e]=w;V[e]=a;push(e,w+Math.hypot(e%N-ti,(e/N|0)-tj)*1.05);}}}
  if(!da)return null;const P=[];for(let k=t;k>=0;k=V[k])P.push(mitte(k));P.reverse();const R=[];let k=0;while(k<P.length-1){let m=Math.min(P.length-1,k+24);while(m>k+1&&!sicht(P[k][0],P[k][1],P[m][0],P[m][1]))m--;R.push(P[m]);k=m;}return R;}
/* ---------- Aufstellen ---------- */
let ziele=[],FO=null;
/* FO: Blickpunkt der Kamera am Boden, dort spielt das Leben */
const freiOrt=(x,zz)=>{const k=nahFrei(x,zz);return k<0?null:mitte(k);};
const zufallsZiel=(x,zz,weit)=>{for(let i=0;i<30;i++){const q=FO&&z()<.75?[FO.x+zw(-24,24),FO.z+zw(-24,24)]:z()<.7?wahl(ziele):[x+zw(-weit,weit),zz+zw(-weit,weit)];const d=Math.hypot(q[0]-x,q[1]-zz);if(d<8||d>weit*1.6)continue;const p=freiOrt(q[0]+zw(-2,2),q[1]+zw(-2,2));if(p)return p;}return freiOrt(x+zw(-12,12),zz+zw(-12,12));};
const person=(kit,x,zz,dreh,clip,extra)=>{if(L.some(o=>Math.hypot(o.x-x,o.z-zz)<.55))return null;
  if(!(extra&&extra.art==='geht'))for(let i=0;i<KITS.length&&L.some(o=>o.art==='steht'&&o.kit===kit&&Math.hypot(o.x-x,o.z-zz)<1.15);i++)kit=(kit+1)%KITS.length;
  const gr=kit>=5?zw(.89,.98):kit===1?zw(.92,1):zw(.93,1.07), br=kit===3?zw(1,1.1):kit>=5?zw(.93,1.06):zw(.91,1.1),
    a=Object.assign({kit,x,z:zz,dreh,gr,br,stand:wahl(['stehen','stehen','stehen_b','stehen_c']),clip,alt:clip,seit:-zw(0,9),wechsel:-9,w:zw(.9,1.1),
    ton:[Math.floor(z()*FARBEN.length),Math.floor(z()*FARBEN.length),zw(.85,1.15),zw(.85,1.1)],weg:null,pause:0,art:'steht'},extra||{});
  if(a.art==='geht')a.clip=a.alt=ruhe(a);else if(clip==='stehen')a.clip=a.alt=a.stand;else if(clip==='stehen_b'&&z()<.5)a.clip=a.alt='stehen_c';
  a.w=zw(.9,1.1);L.push(a);return a;};
const setze=(a,clip,w)=>{if(a.clip===clip){return;}a.alt=a.clip;a.wOld=a.w;a.seitAlt=a.seit;a.clip=clip;a.seit=uhr-zw(0,1);a.wechsel=uhr;if(w!=null)a.w=w;};
function start(st,freiFn){FO=null;ST=st;frei=freiFn;rs=90+st.plan.saat*13;uhr=0;L=[];RUNDEN=[];gitter();const R=ST.RI,g=ST.g,anzahl=[60,86,108][g];
  ziele=[];for(let i=0;i<10;i++){const a=i/10*TAU;ziele.push([R.cx+Math.sin(a)*R.PR*.7,R.cz+Math.cos(a)*R.PR*.7]);}
  for(const a of R.stra)for(let q=R.PR+6;q<R.rmax-14;q+=9){const P=R.st(a,q);ziele.push([P[0],P[1]]);}
  for(const I of ST.info)ziele.push([I.x+Math.sin(I.ry)*(I.ht+3),I.z+Math.cos(I.ry)*(I.ht+3)]);
  const um=(x,zz,n,r,kits)=>{const p=freiOrt(x,zz);if(!p)return;const d0=z()*TAU,G=[];RUNDEN.push({g:G,t:zw(1,6),s:0});for(let i=0;i<n;i++){const w=d0+i*TAU/n+zw(-.2,.2),q=[p[0]+Math.sin(w)*r,p[1]+Math.cos(w)*r];if(!F[zelle(q[0],q[1])])continue;const a=person(kits[(i+L.length)%kits.length],q[0],q[1],w+PI,i===0?(z()<.5?'reden':'reden_b'):i===1?'zuhoeren':'stehen_b');if(a){a.dreh0=a.dreh;G.push(a);}}};
  /* Gespräche: auf dem Forum, an den Torstraßen */
  um(R.cx+R.PR*.3,R.cz+R.PR*.45,3,.75,[0,1,6]);um(R.cx-R.PR*.5,R.cz+R.PR*.1,2,.7,[5,6]);um(R.cx+R.PR*.1,R.cz-R.PR*.55,3,.8,[1,4,0]);
  um(R.cx-R.PR*.2,R.cz+R.PR*.3,3,.75,[5,1,4]);um(R.cx+R.PR*.45,R.cz-R.PR*.15,2,.65,[6,0]);   // Forum belebter
  for(const i of[0,1,2]){const P=R.st(R.stra[i%R.stra.length],R.PR+9+i*9);um(P[0]+(i-1)*1.2,P[1],2,.65,i===1?[5,0]:[2,6]);}
  /* dichter auf dem Forum und in der Hauptstraße */
  for(let i=0;i<[4,7,9][g];i++){const a=i*2.39+.4,r=R.PR*(.22+.6*((i*4)%7)/7);um(R.cx+Math.sin(a)*r,R.cz+Math.cos(a)*r,2+(i%3===0),.7,[[0,5],[1,6,4],[6,0],[3,2],[4,5,0]][i%5]);}
  for(let i=0;i<[3,5,6][g];i++){const P=R.st(R.stra[0],R.PR+2+i*6.5);um(P[0]+(i%2?2.1:-2.1),P[1]+zw(-1,1),2+(i%3===1),.65,[[5,0],[1,4],[6,6],[0,2]][i%4]);}
  const stimm=st.plan.stimmung;
  /* Hunger: eine Schlange vor dem Speicher · Unruhe: dichte Haufen um das Feuer · Fest: mehr Gruppen auf dem Forum */
  if(ST.schlange){const S=ST.schlange,p=freiOrt(S.x,S.z);if(p){let[x,zz]=p,w=Math.atan2(S.dx,S.dz);
      /* Schritt für Schritt nach hinten anstellen; wo eine Wand kommt, knickt die Schlange ab */
      for(let q=0;q<18;q++){{const u=zw(-.25,.25),X=x+Math.cos(w)*u,Z=zz-Math.sin(w)*u,f=frei(X,Z);person(wahl([0,1,5,6,0,2]),f?X:x,f?Z:zz,w+PI+zw(-.5,.5),z()<.8?'stehen':'stehen_b',{fest:1,reihe:1});}const sw=zw(.64,.95);let ok=false;
        for(const k of[0,.5,-.5,1.05,-1.05,1.6,-1.6,2.2,-2.2]){const nx=x+Math.sin(w+k)*sw,nz=zz+Math.cos(w+k)*sw;if(frei(nx,nz)&&frei(x+Math.sin(w+k)*1.4,zz+Math.cos(w+k)*1.4)&&!L.some(o=>Math.hypot(o.x-nx,o.z-nz)<.56)){x=nx;zz=nz;w+=k;ok=true;break;}}
        if(!ok)break;}}}
  if(ST.brand)for(const[dx,dz,n]of[[-3.4,1,6],[1,3.6,5],[3.4,-1.6,5],[-1.5,-3.4,4]])um(ST.brand.x+dx,ST.brand.z+dz,n,.85,[0,2,3,1,0,6]);
  if(stimm==='fest')for(let i=0;i<9;i++){const a=i*TAU/9+.2,r=R.PR*.45;um(R.cx+Math.sin(a)*r,R.cz+Math.cos(a)*r,3,.75,[5,0,6,4,1]);}
  /* Verkäuferinnen und Kunden an den Ständen */
  let n=0;for(const S of ST.staende||[]){if(n>=(g?22:12))break;const vx=Math.sin(S.ry),vz=Math.cos(S.ry);
    if(stimm==='hunger'){n++;if(n%3===0&&frei(S.x-vx*1.15,S.z-vz*1.15))person(4,S.x-vx*1.15,S.z-vz*1.15,S.ry,'stehen',{fest:1});continue;}
    if(frei(S.x-vx*1.15,S.z-vz*1.15)){person(z()<.5?4:5,S.x-vx*1.15,S.z-vz*1.15,S.ry,'bieten',{fest:1});n++;}
    if(z()<.85&&frei(S.x+vx*1.35,S.z+vz*1.35)){person(wahl([0,5,6,1]),S.x+vx*1.35+vz*zw(-.6,.6),S.z+vz*1.35-vx*zw(-.6,.6),S.ry+PI+zw(-.3,.3),z()<.5?'stehen':'reden_b');n++;}}
  for(const A of ST.arbeit||[]){const p=freiOrt(A[0],A[1]);if(p)person(2,p[0],p[1],Math.atan2(A[2]-p[0],A[3]-p[1]),'arbeiten',{fest:1});}
  /* Unterwegs */
  /* je Kit nur passende Lasten: 3 Amphore, 2 Sack, 4 Korb, 5 Krug auf dem Kopf (nur Z_frau), 0 Joch */
  const gang=[[0,'gehen'],[5,'gehen'],[3,'tragen_schulter'],[2,'tragen_schulter'],[5,'tragen_kopf'],[1,'gehen_b'],[6,'gehen'],[4,'tragen_korb'],[2,'gehen'],[5,'gehen_b'],[0,'tragen_joch'],[0,'gehen_b']];
  for(let i=0;L.length<anzahl&&i<2000;i++){const[k,c]=gang[i%gang.length],m=ziele[(i*7)%ziele.length],j=4+i/40,p=freiOrt(m[0]+zw(-j,j),m[1]+zw(-j,j));if(!p||L.some(o=>Math.hypot(o.x-p[0],o.z-p[1])<(i<400?2.2:1.1)))continue;
    person(k,p[0],p[1],z()*TAU,'stehen',{art:'geht',gang:c,v:zw(.95,1.3)*(k===1?.75:c.startsWith('tragen')?.82:1),pause:z()<.8?0:zw(1,6),spur:zw(.25,.7)});}
  for(let i=0;i<L.length;i++)if(L[i].art==='geht'&&!L[i].pause){const a=L[i];a.weg=suche(a.x,a.z,...zufallsZiel(a.x,a.z,40));if(a.weg){a.clip=a.alt=a.gang;a.w=a.v/(schritt(a.gang)*a.gr);a.dreh=Math.atan2(a.weg[0][0]-a.x,a.weg[0][1]-a.z);}}}
/* nicht auf der Kante eines belegten Felds */
const ganz=(x,zz)=>frei(x-.01,zz-.01)&&frei(x+.01,zz+.01)&&frei(x-.01,zz+.01)&&frei(x+.01,zz-.01);
/* ---------- Wer weit weg und nicht zu sehen ist, taucht in der Nähe wieder auf ---------- */
const vf=new THREE.Vector3(),sicht3=new THREE.Frustum(),pm2=new THREE.Matrix4(),kopf=new THREE.Sphere(new THREE.Vector3(),1.4);
function umziehen(cam,nah){if(!nah)return;vf.set(0,0,-1).applyQuaternion(cam.quaternion);const l=Math.hypot(vf.x,vf.z)||1,vx=vf.x/l,vz=vf.z/l,cx=cam.position.x,cz=cam.position.z;
  const neu={x:cx+vx*15,z:cz+vz*15},sprung=!FO||Math.hypot(neu.x-FO.x,neu.z-FO.z)>14;FO=neu;
  pm2.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);sicht3.setFromProjectionMatrix(pm2);
  const sieht=(x,zz)=>{kopf.center.set(x,ST.y+1,zz);return sicht3.intersectsSphere(kopf);};
  let rest=sprung?999:2;
  for(const a of L){if(rest<=0)break;if(a.art!=='geht')continue;const d=Math.hypot(a.x-FO.x,a.z-FO.z);if(d<34||(!sprung&&d<48&&sieht(a.x,a.z)))continue;
    for(let i=0;i<14;i++){const r=i<9?zw(-22,22):zw(-32,32),t=zw(-13,i<9?18:30),x=FO.x+vx*t-vz*r,zz=FO.z+vz*t+vx*r,k=zelle(x,zz);if(!F[k])continue;const dc=Math.hypot(x-cx,zz-cz);
      if(dc<4||(!sprung&&dc<24&&sieht(x,zz))||L.some(o=>o!==a&&Math.hypot(o.x-x,o.z-zz)<1.2))continue;
      a.x=x;a.z=zz;a.weg=null;a.pause=0;a.cp=null;a.ct=0;a.stau=0;const p=zufallsZiel(x,zz,40);a.weg=p&&suche(x,zz,p[0],p[1]);
      if(a.weg){a.clip=a.alt=a.gang;a.w=a.wOld=a.v/(schritt(a.gang)*a.gr);a.dreh=Math.atan2(a.weg[0][0]-x,a.weg[0][1]-zz);}else{a.clip=a.alt=ruhe(a);}rest--;break;}}}
/* ---------- Gespräche: einer spricht (mit Gesten und Pausen), die anderen hören zu und wenden sich ihm zu ---------- */
function runden(dt){for(const R of RUNDEN){const G=R.g;if(G.length<2)continue;
  if((R.t-=dt)<=0){R.t=zw(4,9);R.s=(R.s+1+Math.floor(z()*(G.length-1)))%G.length;const S=G[R.s];
    G.forEach(a=>{setze(a,a===S?(z()<.55?'reden':'reden_b'):z()<.6?'zuhoeren':a.stand,zw(.9,1.1));if(a===S)a.seit=uhr;});}
  const S=G[R.s];for(const a of G){const w=a===S?a.dreh0:a.dreh0+Math.max(-.4,Math.min(.4,Math.atan2(Math.sin(Math.atan2(S.x-a.x,S.z-a.z)-a.dreh0),Math.cos(Math.atan2(S.x-a.x,S.z-a.z)-a.dreh0))));
    a.dreh+=(w-a.dreh)*Math.min(1,dt*1.4);}}}
/* ---------- je Bild ---------- */
const m4=new THREE.Matrix4(),qu=new THREE.Quaternion(),ve=new THREE.Vector3(),sk=new THREE.Vector3(),YA=new THREE.Vector3(0,1,0),kugel=new THREE.Sphere(new THREE.Vector3(),1.4),frust=new THREE.Frustum(),pm=new THREE.Matrix4();
function tick(dt,cam,ruht){if(!netze||!ST)return;uhr+=dt;ZEIT.value=uhr;let planen=2;const cx=cam.position.x,cz=cam.position.z,nah=cam.position.y-ST.y<6;
  umziehen(cam,nah);runden(dt);
  for(const a of L){if(a.art!=='geht')continue;
    if(!a.weg){a.pause-=dt;setze(a,ruhe(a),1);if(a.pause<=0&&planen>0){planen--;const p=zufallsZiel(a.x,a.z,40);a.weg=p&&suche(a.x,a.z,p[0],p[1]);if(!a.weg)a.pause=1;}continue;}
    /* kommt jemand nicht voran: neuer Weg, und kurz ohne Ausweichen durch das Gedränge */
    a.ct=(a.ct||0)+dt;a.durch=Math.max(0,(a.durch||0)-dt);if(a.ct>4){if(a.cp&&Math.hypot(a.x-a.cp[0],a.z-a.cp[1])<.8){a.durch=3;a.weg=null;a.pause=.1;
        /* zweimal in Folge festgefahren: ein paar Schritte weiter neu ansetzen */
        if((a.fest=(a.fest||0)+1)>1){a.fest=0;for(let i=0;i<20;i++){const k=zelle(a.x+zw(-5,5),a.z+zw(-5,5)),c=mitte(k);if(F[k]&&Math.hypot(c[0]-cx,c[1]-cz)>3&&!L.some(o=>o!==a&&Math.hypot(o.x-c[0],o.z-c[1])<1.2)){a.x=c[0];a.z=c[1];break;}}}}else a.fest=0;a.cp=[a.x,a.z];a.ct=0;if(!a.weg)continue;}
    const P=a.weg[0];let tx=P[0],tz=P[1];const lx=tx-a.x,lz=tz-a.z,ld=Math.hypot(lx,lz)||1e-6;
    /* Die Stelle folgt genau dem geprüften Weg, die Figur dreht sich weich hinterher. Rechts halten, wo Platz ist */
    if(ld>1.5){const x=a.x+lx/ld*1.4-lz/ld*a.spur,zz=a.z+lz/ld*1.4+lx/ld*a.spur;if(sicht(a.x,a.z,x,zz)){tx=x;tz=zz;}}
    let w=Math.atan2(tx-a.x,tz-a.z),tempo=1,vx=Math.sin(w),vz=Math.cos(w);
    /* dem Betrachter Platz lassen; um andere herumgehen */
    let aus=false;
    if(nah&&Math.hypot(cx-a.x,cz-a.z)<1.5&&(cx-a.x)*vx+(cz-a.z)*vz>0){const s0=(cx-a.x)*vz-(cz-a.z)*vx>0?-1:1;
      for(const q of[s0*1.2,-s0*1.2,s0*2,-s0*2]){const w2=w+q;if(ganz(a.x+Math.sin(w2)*.6,a.z+Math.cos(w2)*.6)){w=w2;vx=Math.sin(w);vz=Math.cos(w);aus=true;break;}}
      if(!aus){setze(a,ruhe(a),1);continue;}}
    for(const o of L){if(a.durch)break;if(o===a)continue;const ex=o.x-a.x,ez=o.z-a.z,r=ex*ex+ez*ez;if(r<.8&&ex*vx+ez*vz>.12){const w2=w+(ex*vz-ez*vx>0?-1:1)*.9;if(frei(a.x+Math.sin(w2)*.6,a.z+Math.cos(w2)*.6)){w=w2;vx=Math.sin(w);vz=Math.cos(w);}tempo=.7;break;}}
    const e=Math.atan2(Math.sin(w-a.dreh),Math.cos(w-a.dreh));a.dreh+=Math.max(-dt*5,Math.min(dt*5,e));
    setze(a,a.gang,a.v/(schritt(a.gang)*a.gr));
    const st=a.v*dt*tempo*(Math.abs(e)>1.6?.35:1);let nx=a.x+vx*st,nz=a.z+vz*st;
    /* nie in eine Wand: sonst gerade auf den Wegpunkt, sonst neu suchen */
    if(!ganz(nx,nz)){nx=a.x+lx/ld*st;nz=a.z+lz/ld*st;if(!ganz(nx,nz)){const k=nahFrei(a.x,a.z),c=k>=0?mitte(k):null;if(c&&Math.hypot(c[0]-a.x,c[1]-a.z)>.6&&a.weg.length>1){a.weg=[c];continue;}if(c){a.x=c[0];a.z=c[1];}a.weg=null;a.pause=.2;continue;}}
    a.x=nx;a.z=nz;
    if(Math.hypot(P[0]-a.x,P[1]-a.z)<Math.max(.45,st*1.5)){a.weg.shift();if(!a.weg.length){a.weg=null;a.pause=z()<.55?zw(.1,.5):zw(2,7);}}}
  /* nie ineinander: wer unterwegs ist, weicht zur Seite (Standfiguren bleiben stehen) */
  for(const a of L){if(a.art!=='geht'||!a.weg||a.durch)continue;for(const o of L){if(o===a)continue;let ex=a.x-o.x,ez=a.z-o.z,r=ex*ex+ez*ez;if(r>=.36)continue;r=Math.sqrt(r);if(r<.01){ex=Math.sin(a.dreh+1.6);ez=Math.cos(a.dreh+1.6);r=1;}
      const q=Math.min(.6-r,dt*1.6)/r,x=a.x+ex*q,zz=a.z+ez*q;if(ganz(x,zz)){a.x=x;a.z=zz;}}}
  /* Zeichnen: Stufe nach Entfernung */
  pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frust.setFromProjectionMatrix(pm);
  const zahl=netze.map(()=>[0,0,0]);let f=0;
  for(const a of L){kugel.center.set(a.x,ST.y+1,a.z);if(!frust.intersectsSphere(kugel))continue;const d=Math.hypot(a.x-cx,cam.position.y-ST.y-1,a.z-cz),st=d<11?0:d<30?1:2,m=netze[a.kit][st],i=zahl[a.kit][st]++;
    qu.setFromAxisAngle(YA,a.dreh);ve.set(a.x,ST.y+.02,a.z);sk.set(a.gr*a.br,a.gr,a.gr*a.br);m4.compose(ve,qu,sk);m.setMatrixAt(i,m4);
    const c=clips[a.clip],o=clips[a.alt],g=m.geometry.attributes,A=g.aAnim.array,B=g.aAnimAlt.array,Lp=g.aLoop.array,T=g.aTon.array,j=i*4;
    A[j]=c.row;A[j+1]=c.len;A[j+2]=a.seit;A[j+3]=tempo(a.clip,a.w);B[j]=o.row;B[j+1]=o.len;B[j+2]=a.seitAlt!=null?a.seitAlt:a.seit;B[j+3]=tempo(a.alt,a.wOld!=null?a.wOld:a.w);Lp[j]=a.v&&a.weg?3:1;   /* 3 statt 1: unterwegs, der Rock schwingt nach (Schleife bleibt, nur x>2 liest der Kern) */
    Lp[j+1]=st===0?(/reden|bieten/.test(a.clip)?33:1):1;Lp[j+2]=a.wechsel;Lp[j+3]=0;
    T[j]=a.ton[0];T[j+1]=a.ton[1];T[j+2]=a.ton[2];T[j+3]=a.ton[3];
    sk.setScalar(1);ve.y=ST.y+.035;m4.compose(ve,qu,sk);fleck.setMatrixAt(f++,m4);}
  netze.forEach((K,k)=>K.forEach((m,st)=>{m.count=zahl[k][st];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;for(const n of['aAnim','aAnimAlt','aLoop','aTon'])m.geometry.attributes[n].needsUpdate=true;}));
  fleck.count=f;fleck.instanceMatrix.needsUpdate=true;}
return{laden,start,tick,get stand(){return L.map(a=>({x:+a.x.toFixed(2),z:+a.z.toFixed(2),kit:KITS[a.kit],clip:a.clip,v:a.art==='geht'&&a.weg?a.v:0,w:+a.w.toFixed(2),art:a.art,reihe:a.reihe}));},get ticks(){return uhr;}};})();
