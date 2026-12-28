/* Umkämpfte Stadt (27.12.2026): Bebauungsplan und Kleinkram. plan() rechnet nur Grundrisse (ohne Three.js, in Node prüfbar): große Bauten, geschlossene Straßenfronten,
   Hinterhäuser und Höfe in den Blöcken, die RI.haus() als bebaubar kennt. Straßen, Gasse und Markt bleiben, wie das Spiel sie kennt. kram() baut daraus Höfe, Schuppen, Gärten,
   Marktstände, Rinnen und die Vorstadt als wenige feste Netze. */
const STADTBAU=(()=>{
const PI=Math.PI,TAU=PI*2;
/* o={RI,s:Richtung,ep,rnd,sperr:[schon gesetzte Rechtecke],gross:[{art,w,d,ort:'markt'|'kirche'|'block'|'rand',pflicht}]}; Rechteck: {x,z,ry,c,s,hb,ht}, Vorderseite nach (s,c) */
function plan(o){const{RI,rnd:z}=o,wahl=a=>a[Math.floor(z()*a.length)],zw=(a,b)=>a+(b-a)*z();
  const BX=o.sperr||[],GR=[],HA=[],HOF=[],LUE=[],A={gross:GR,haeuser:HA,hof:HOF,luecken:LUE,box:BX};
  /* Baufläche einmal im Halbmeterraster, danach nur noch nachsehen */
  const HW=RI.rmax||112,HN=Math.ceil(HW*4)+1,HR=new Float32Array(HN*HN);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HR[j*HN+i]=RI.haus(RI.cx-HW+i*.5,RI.cz-HW+j*.5,0);
  const haus=(x,zz)=>{const i=Math.round((x-RI.cx+HW)*2),j=Math.round((zz-RI.cz+HW)*2);return i<0||j<0||i>=HN||j>=HN?0:HR[j*HN+i];};
  const kasten=(x,zz,ry,b,t)=>({x,z:zz,ry,c:Math.cos(ry),s:Math.sin(ry),hb:b/2,ht:t/2});
  const punkt=(b,u,v)=>[b.x+u*b.hb*b.c+v*b.ht*b.s,b.z-u*b.hb*b.s+v*b.ht*b.c];
  const innen=(b,pad)=>{const nu=Math.max(1,Math.ceil(b.hb/.9)),nv=Math.max(1,Math.ceil(b.ht/.9));for(let i=-nu;i<=nu;i++)for(let j=-nv;j<=nv;j++){if(Math.abs(i)<nu&&Math.abs(j)<nv&&(i+j&1))continue;const p=punkt(b,i/nu,j/nv);if(haus(p[0],p[1])<=(pad||0))return false;}return true;};
  const trifft=(a,b,tol)=>{const dx=b.x-a.x,dy=b.z-a.z,r=Math.hypot(a.hb,a.ht)+Math.hypot(b.hb,b.ht);if(dx*dx+dy*dy>r*r)return false;
    for(const[p,q]of[[a,b],[b,a]])for(const[ex,ez,l]of[[p.c,-p.s,p.hb],[p.s,p.c,p.ht]]){const w=Math.abs(q.c*ex-q.s*ez)*q.hb+Math.abs(q.s*ex+q.c*ez)*q.ht;if(Math.abs(dx*ex+dy*ez)>l+w-tol)return false;}return true;};
  const passt=(b,pad,tol)=>innen(b,pad)&&!BX.some(q=>trifft(b,q,q.art?.02:tol==null?.12:tol));
  const nimm=(b,m)=>{Object.assign(b,m||{});BX.push(b);return b;};
  /* freie Fläche im Raster, für die Suche nach Bauplätzen */
  const R0=Math.ceil(RI.rmax||110),FR=[];for(let i=-R0;i<=R0;i+=2)for(let j=-R0;j<=R0;j+=2){const x=RI.cx+i,zz=RI.cz+j,h=haus(x,zz);if(h>2)FR.push([x,zz,h]);}
  /* nächste Kante eines Blocks: Richtung zur Straße, Gasse oder zum Markt */
  const kante=(x,zz)=>{const e=.7,h=RI.haus(x,zz,0),gx=RI.haus(x+e,zz,0)-h,gz=RI.haus(x,zz+e,0)-h;return Math.atan2(-gx,-gz);};
  const PLZ=RI.plz||[],GAS=RI.gas||[],SL=PLZ.length||GAS.length?RI.rmax:104,mass=Math.max(1,(FR.length*4)/9000);   // große Stadt: weitere Plätze und Gassen, Mengen nach Fläche
  const markt=(a)=>{const q=RI.mr(a);return[RI.cx+Math.sin(a)*q,RI.cz-o.s*Math.cos(a)*q];};
  const marktP=a=>{const p=markt(a),q=markt(a+.02),l=Math.hypot(q[0]-p[0],q[1]-p[1]);let nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;if(nx*(p[0]-RI.cx)+nz*(p[1]-RI.cz)<0){nx=-nx;nz=-nz;}return[p[0],p[1],nx,nz];};
  /* ---- große Bauten ---- */
  for(const g of o.gross){let best=null,bw=1e9;
    if(g.ort==='markt'){for(let k=0;k<90;k++){const a=(k+z()*.6)/90*TAU,[x,zz,nx,nz]=marktP(a),b=kasten(x+nx*(g.d/2+.25),zz+nz*(g.d/2+.25),Math.atan2(-nx,-nz),g.w,g.d);const w=z()+(g.fern&&GR.length&&GR[GR.length-1]?-Math.min(1.4,Math.hypot(b.x-GR[GR.length-1].x,b.z-GR[GR.length-1].z)/30):0);if(w<bw&&passt(b,.08)){bw=w;best=b;}}}
    else for(const[x,zz,h]of FR){if(h<Math.min(g.w,g.d)*.42)continue;const r0=kante(x,zz);for(let k=0;k<4;k++){const b=kasten(x,zz,r0+k*PI/2,g.w,g.d);let nah=1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1],[1,0],[-1,0]]){const p=punkt(b,u,v),dx=p[0]-RI.cx,dy=p[1]-RI.cz;nah=Math.min(nah,Math.hypot(dx,dy)-RI.mr(Math.atan2(dx,-o.s*dy)));}
          if(g.ort==='kirche'&&nah<9)continue;let w=(g.ort==='rand'?-nah*.05:nah*.03)+z()*.5+k%2*.1;if(g.ort==='kirche'){for(const q of GR)if(q&&/kirche|kapelle|tempel/.test(q.art))w-=Math.min(3,Math.hypot(q.x-x,q.z-zz)/18);for(const q of PLZ)w-=Math.max(0,1.6-Math.max(0,Math.hypot(q.x-x,q.z-zz)-Math.min(q.hb,q.ht)-Math.min(g.w,g.d)/2)*.16);}
          if(w<bw&&passt(b,.25)){bw=w;best=b;}}}
    GR.push(best?nimm(best,{art:g.art,m:g}):null);}
  /* ---- geschlossene Fronten ---- */
  const versuch=(P,M,klasse,tol)=>{const[x,zz,ex,ez]=P,rz=Math.atan2(-ex,-ez);for(const kb of[1,.84,.7])for(const kt of[1,.8,.62]){const b=Math.max(M.min,M.b*kb),t=Math.max(M.tmin,M.t*kt),vs=M.vor*(kb===1?1:.4),k=kasten(x+ex*(t/2+.12+vs),zz+ez*(t/2+.12+vs),rz+M.dr,b,t);if(passt(k,.04,tol))return nimm(k,{h:M.h,r:M.r,zeile:klasse});}return null;};
  const maß=(kl)=>{const e=o.ep,ant=e<=1,reich=kl==='markt'?zw(.7,1):kl==='strasse'?zw(.3,.85):kl==='gasse'?zw(0,.45):zw(0,.35);
    const b=kl==='markt'?zw(6,8):kl==='strasse'?zw(5.1,7.4):zw(4.4,6.2),t=kl==='markt'?zw(7.2,8.2):kl==='strasse'?zw(6.2,7.8):zw(4.6,6);
    const h=ant?(kl==='markt'?(z()<.4?8.7:7.3):kl==='strasse'?(z()<.45?7.3:4.6):z()<.2?7.3:4.6):(kl==='markt'?8.4:kl==='strasse'?(z()<.45?8.4:6):z()<.42?6:3.4);
    return{b:b*(ant?1.08:1)*(SL>104?1.15:1),t:t*(SL>104?1.08:1),h,r:reich,min:4.2,tmin:4,vor:zw(0,kl==='gasse'?.5:.22),dr:o.plan?0:zw(-.035,.035)};};
  const front=(n,at,kl,tol)=>{let l=0,vor=null;while(l<n){const M=maß(kl),P=at(l+M.b/2);if(!P){l+=.6;vor=null;continue;}const k=versuch(P,M,kl,tol);if(k){l+=(M.b+k.hb*2)/2;if(z()<.10){LUE.push([k,1.5]);l+=1.5;}else l+=.02;vor=k;}else l+=.3;}};
  {let n=0;const S=[0];for(let i=1;i<=360;i++){const p=markt((i-1)/360*TAU),q=markt(i/360*TAU);S.push(n+=Math.hypot(q[0]-p[0],q[1]-p[1]));}   // Marktfront
    front(n,l=>{let i=1;while(i<360&&S[i]<l)i++;return marktP((i-1+(l-S[i-1])/(S[i]-S[i-1]))/360*TAU);},'markt',1);}
  for(const a of RI.stra)for(const s of[-1,1])front(SL,l=>{const q=RI.PR+2+l,m=RI.st(a,q),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'strasse',1);
  for(const q of PLZ)for(let k=0;k<4;k++){const u=k&1?q.ht:q.hb,v=k&1?q.hb:q.ht,w=q.ry+k*PI/2,nx=Math.sin(w),nz=Math.cos(w);front(u*2,l=>[q.x+nx*v+nz*(l-u),q.z+nz*v-nx*(l-u),nx,nz],k?'strasse':'markt',1);}
  /* Linienzug einer Gasse: Punkt auf der Hauslinie der Seite e */
  const zugAt=(g,e)=>{const S=[0];for(let i=1;i<g.P.length;i++)S.push(S[i-1]+Math.hypot(g.P[i][0]-g.P[i-1][0],g.P[i][1]-g.P[i-1][1]));return[S[S.length-1],l=>{let i=1;while(i<S.length-1&&S[i]<l)i++;const a=g.P[i-1],b=g.P[i],k=(l-S[i-1])/(S[i]-S[i-1]||1),n=S[i]-S[i-1]||1,tx=(b[0]-a[0])/n,tz=(b[1]-a[1])/n;return[a[0]+(b[0]-a[0])*k+tz*e*g.b,a[1]+(b[1]-a[1])*k-tx*e*g.b,tz*e,-tx*e];}];};
  GAS.forEach((g,i)=>{for(const e of[-1,1]){const[n,at]=zugAt(g,e);front(n,at,g.b>2.5&&(i*7%5<3)?'strasse':'gasse',1);}});
  front(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'gasse',1.1);
  /* ---- Hinterhäuser: Flügel quer an der Rückseite, dann freie Bauten im Blockinneren ---- */
  for(const h of HA.concat(BX.filter(b=>b.zeile))){if(z()>(o.dicht||.62)||h.ht<2)continue;const s=z()<.5?-1:1,b=zw(3.9,4.8),t=zw(4,7);for(const kt of[1,.7]){const T=Math.max(3.6,t*kt),q=s*(h.hb-b/2-.05),v=-(h.ht+T/2-.35),x=h.x+q*h.c+v*h.s,zz=h.z-q*h.s+v*h.c,k=kasten(x,zz,h.ry+(z()<.5?0:PI),b,T);
      if(innen(k,.3)&&!BX.some(p=>p!==h&&trifft(k,p,.15))){nimm(k,{h:h.h>5&&z()<.4?6:3.4,r:h.r*.5,zeile:'hinten'});break;}}}
  const richt=(x,zz)=>{let bd=1e9,ry=0;for(const b of HV){const d=(b.x-x)**2+(b.z-zz)**2;if(d<bd){bd=d;ry=b.ry;}}return ry;},HV=BX.filter(b=>b.zeile&&b.zeile!=='hinten');A.richt=richt;
  for(let k=0;k<1500*mass;k++){const f=wahl(FR);if(!f)break;if(f[2]<4)continue;const b=zw(4.2,5.6),t=zw(4,5.4),q=kasten(f[0]+zw(-1,1),f[1]+zw(-1,1),richt(f[0],f[1])+wahl([0,PI/2,PI,-PI/2]),b,t);if(z()<(o.leer||.1))continue;const weit=kasten(q.x,q.z,q.ry,b+.5,t+.5);if(passt(weit,.2,.0))nimm(q,{h:z()<.25?6:3.4,r:zw(0,.3),zeile:'hinten'});}
  for(const b of BX)if(b.zeile)HA.push(b);
  /* ---- Höfe: was frei bleibt. Abstand zum nächsten Haus und zur Straße bestimmt den Inhalt ---- */
  const abst=(x,zz)=>{let m=haus(x,zz);if(m<=0)return 0;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(X*X+Z*Z>500)continue;const u=Math.max(0,Math.abs(X*b.c-Z*b.s)-b.hb),w=Math.max(0,Math.abs(X*b.s+Z*b.c)-b.ht),d=Math.hypot(u,w);if(d<m)m=d;}for(const h of HOF){const d=Math.hypot(h.x-x,h.z-zz)-h.r;if(d<m)m=d;}return m;};A.abst=abst;
  for(const[art,r,n]of[['garten',2.3,40],['garten',1.7,40],['baum',1.5,26],['schuppen',1.35,46],['holz',1,40],['mist',1,14],['busch',.75,60]].map(q=>[q[0],q[1],Math.round(q[2]*(1+(mass-1)*(q[0]==='garten'||q[0]==='baum'?.8:.45)))])){for(let k=0,c=0;k<n*22&&c<n;k++){const f=wahl(FR);if(!f)break;const x=f[0]+zw(-1.4,1.4),zz=f[1]+zw(-1.4,1.4),d=abst(x,zz);if(d<r+.1)continue;HOF.push({art,x,z:zz,r:Math.min(d-.1,r*1.5),ry:richt(x,zz)+(z()<.5?PI/2:0)});c++;}}
  /* Mauern und Zäune: Lücken in der Straßenfront schließen, soweit dahinter ein Hof liegt */
  const ZA=A.zaun=[];const frei=(x,zz)=>{if(haus(x,zz)<=.05)return false;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(Math.abs(X*b.c-Z*b.s)<b.hb+.05&&Math.abs(X*b.s+Z*b.c)<b.ht+.05)return false;}return true;};
  const linie=(n,at,art)=>{let an=null,le=null;for(let l=0;l<=n;l+=.6){const P=at(l),f=P&&frei(P[0]+P[2]*.35,P[1]+P[3]*.35);if(f){const p=[P[0]+P[2]*.35,P[1]+P[3]*.35];if(!an)an=p;le=p;if(Math.hypot(p[0]-an[0],p[1]-an[1])>3){ZA.push([an[0],an[1],p[0],p[1],art]);an=p;}}else{if(an&&Math.hypot(le[0]-an[0],le[1]-an[1])>.5)ZA.push([an[0],an[1],le[0],le[1],art]);an=null;}}};
  for(const a of RI.stra)for(const s of[-1,1])linie(SL>104?SL:100,l=>{const m=RI.st(a,RI.PR+2+l),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'mauer');
  linie(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'zaun');
  for(const g of GAS)for(const e of[-1,1]){const[n,at]=zugAt(g,e);linie(n,at,z()<.4?'zaun':'mauer');}
  linie(TAU*(RI.PR+6),l=>marktP(l/(RI.PR+6)),'mauer');
  return A;}

/* Vorstadt vor den Toren: Gärten, Zäune, ausgebrannte und stehende Hütten neben der Straße. Nur aus RI gerechnet, damit Bodenkarte und Bild dieselbe Lage haben. */
function vorstadt(RI,s,saat,gross){let q=(saat*131+977)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},L=[];
  const tore=[...RI.tor].map(i=>RI.wrapS(i*RI.seg));for(const t of tore)for(const e of[-1,1]){let l=9+z()*3;for(let k=0;k<(RI.G>2?4:3);k++){const haupt=Math.abs(t)<1,d=-(22+z()*17),S=t+e*(l+3);l+=7.5+z()*7;
      let nah=1e9;for(const o of tore)if(o!==t)nah=Math.min(nah,Math.abs(RI.wrapS(o-S)));if(nah<16)continue;const p=RI.pos(S,d).slice(),p1=RI.pos(S,d+1).slice();if(Math.abs(p[1])>gross[1]-14||Math.abs(p[0])>gross[0]-14)continue;
      const art=haupt?(k===1?'ruine':'garten'):(z()<.55?'huette':z()<.3?'ruine':'garten');L.push({art,x:p[0],z:p[1],ry:Math.atan2(p1[0]-p[0],p1[1]-p[1])+PI+(z()-.5)*.5,r:art==='garten'?4.2:3.4,k:z()});}}
  return L;}

/* Umland der großen Stadt (GEL.mauer.gross): Zeilen an den Torwegen, Handwerk am Rand, Felder, Obstwiesen, Heu. Am Haupttor hat der Verteidiger fast alles niedergebrannt (freies Feld für den Sturm);
   Antike: Gräber an der Straße und Landgüter; Neuzeit: Schussfeld frei, nur weit draußen Felder. hart = steht als Hindernis im Feld. */
function umland(RI,s,saat,gross,ep){let q=(saat*173+3511)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},zw=(a,b)=>a+(b-a)*z(),L=[],ant=ep<=1,nz=ep>=3,tore=[...RI.tor],weg=(i,d)=>RI.pos(i*RI.seg+Math.sin(d*.07+i)*d*.10,-d).slice(),
    WG=[];for(const i of tore)for(let d=16;d<104;d+=4)WG.push(weg(i,d));const X=gross[0]-14,Z=gross[1]-14,
    frei=(x,zz,r,wr)=>{if(Math.abs(x)>X||Math.abs(zz)>Z)return false;RI.at(x,zz);const p=RI.dv?RI.dv(x,zz):0;if(p>-20-r*.6)return false;for(const w of WG)if(Math.hypot(w[0]-x,w[1]-zz)<r*wr+2.6)return false;return!L.some(o=>Math.hypot(o.x-x,o.z-zz)<o.r+r+.6);},
    setz=(art,x,zz,ry,r,m,wr)=>{if(!frei(x,zz,r,wr==null?1:wr))return false;L.push(Object.assign({art,x,z:zz,ry,r,k:z()},m));return true;};
  if(!nz)for(const i of tore){const haupt=i===0,D=haupt?62:84;for(const e of[-1,1])for(let d=zw(25,30),k=0;d<D;k++){const a=weg(i,d),b=weg(i,d+1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*e,nzz=(b[0]-a[0])/l*e,f=(art,r,ab,m)=>setz(art,a[0]+nx*ab,a[1]+nzz*ab,Math.atan2(-nx,-nzz)+zw(-.12,.12),r,m,.72),w=z();let r=4.2;
        if(ant&&w<.55){r=2.1;f('grab',2.1,zw(5.2,6.4));}
        else if(haupt&&w<.72||d<44&&w<.45){r=3.9;f('ruine',3.6,zw(7.6,9));}
        else if(haupt)f(w<.86?'garten':'karren',w<.86?4.2:2.4,w<.86?zw(8,10):5.4);
        else if(w<.60){r=4.6;f('huette',4.3,zw(7.8,8.8),{hart:2.7,b:zw(5.4,7.4),t:zw(4.8,6),h:z()<.4?6:3.4});}
        else if(w<.68&&!L.some(o=>o.art==='schenke')){r=6;f('schenke',5.6,9.4,{hart:3.7});}
        else if(w<.78){r=5;f('schmiede',4.6,8.6,{hart:2.8});}
        else if(w<.90)f('garten',4.4,8.8);else f('schuppen',3.4,8,{hart:2.2});
        d+=r*2+zw(.6,3.4);}
    if(!haupt)for(let k=0;k<6;k++){const p=weg(i,zw(30,70));if(setz('karren',p[0]+zw(-4.6,4.6),p[1]+zw(-4.6,4.6),z()*6,1.2,{fl:1},0))break;}}
  const rand=(art,n,r,d0,d1,m,vorn)=>{for(let k=0,c=0;k<n*40&&c<n;k++){const S=zw(-.5,.5)*RI.L;if(!vorn&&Math.abs(S)<78)continue;const d=-zw(d0,d1),a=RI.pos(S,d).slice(),b=RI.pos(S,d+1).slice();if(setz(art,a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1])+zw(-.5,.5),r,m))c++;}};
  if(!nz){if(ant)rand('landgut',2,10,48,86,{hart:0});else{rand('muehle',2,3.6,40,80,{hart:1.6});}rand('gerber',1,5.2,24,32,{hart:0});rand('ziegelei',1,6.6,38,76,{hart:0});rand('obst',3,8,34,84);rand('schuppen',3,3.4,34,84,{hart:2.2});}
  rand('feld',nz?4:8,9.5,nz?98:30,nz?120:90,null,!nz);rand('heu',nz?3:6,2.6,nz?96:30,nz?120:86,null,true);
  return L;}

/* ---- Kleinkram: ein Netz für die Stadt, eines für die Vorstadt ---- */
function kram(o){const{A,RI,yb,H,Z,antik}=o,K=HAUS.kit;K.material();K.saat((o.saat|0)%99991+5);const{q4,wo,rein,mal,lin,z,zw,wahl,UV}=K,mat=K.mat(Z),aus=[];K.DET=1;
  const HO=lin('#7d6044'),HG=lin('#a39884'),ST=antik?[.92,.84,.70]:[.78,.74,.66],GR=[[.30,.50,.18],[.42,.50,.24],[.24,.40,.17],[.50,.46,.22]],kahl=Z.schnee;
  const box=(m,x0,y0,z0,x1,y1,z1,c,ohne)=>K.kasten(m,x0,y0,z0,x1,y1,z1,c,ohne||'u');
  const pflanze=(x,zz,h,r,c)=>{for(let k=0;k<3;k++){const a=z()*3+k*1.05,X=Math.cos(a)*r,Q=Math.sin(a)*r;q4('stroh',[x-X,.1,zz-Q],[x+X,.1,zz+Q],[x+X*.5+zw(-.05,.05),h,zz+Q*.5],[x-X*.5,h*zw(.8,1.1),zz-Q*.5],[[0,0],[r,0],[r*.8,h/2],[r*.2,h/2]],c,[.55,.55,1.1,1.1]);}};
  const busch=(x,zz,r)=>{const c=mal(wahl(GR),zw(.6,.85));wo(x,0,zz,z()*6,()=>{K.rohr('stroh',r*.45,r*.04,r*1.35,7,c,1,r*.62);wo(r*.7,0,r*.3,1,()=>K.rohr('stroh',r*.35,r*.04,r*.85,6,mal(c,1.15),1,r*.42));});};
  const beet=(b,t)=>{const n=Math.max(1,Math.floor(t/.95));for(let i=0;i<n;i++){const Q=-t/2+(i+.5)*t/n;box('erde',-b/2,-.05,Q-.3,b/2,.14,Q+.3,[.60,.50,.40]);if(kahl)continue;const c=wahl(GR),hh=zw(.25,.55);for(let u=-b/2+.3;u<b/2-.1;u+=zw(.45,.7))if(z()<.88)pflanze(u,Q,hh*zw(.7,1.2),.2,mal(c,zw(.8,1.25)));}};
  const zaun=(l,art)=>{if(art==='mauer'){const h=zw(1.7,2.2),n=Math.max(1,Math.round(l/2.6));for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n+.02,e=zw(-.12,.12);box(antik?'putz':'stein',a,-.2,-.16,b,h+e,.16,mal(ST,zw(.86,1.04)));q4(antik||z()<.6?'ziegel':'stein',[a,h+e-.03,.3],[b,h+e-.03,.3],[b,h+e+.18,0],[a,h+e+.18,0],UV('ziegel',b-a,.35),[.86,.78,.72]);q4('ziegel',[b,h+e-.03,-.3],[a,h+e-.03,-.3],[a,h+e+.18,0],[b,h+e+.18,0],UV('ziegel',b-a,.35),[.8,.72,.66]);}}
    else{const n=Math.max(2,Math.round(l/1.5));for(let i=0;i<=n;i++){const x=-l/2+i*l/n;box('holz',x-.05,-.2,-.05,x+.05,zw(1.05,1.35),.05,mal(HG,zw(.7,1.1)));}for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n,c=mal(HG,zw(.75,1.1)),e=zw(-.07,.07);if(z()<.07)continue;q4('stroh',[a,.02,.03],[b,.02,.03],[b,.92+e,.03],[a,.95,.03],[[0,0],[.95,0],[.95,.8],[0,.8]],mal(c,2.0));box('holz',a,.93+e*.5,-.03,b,1.0+e*.5,.05,c);}}};
  const strecke=(x0,z0,x1,z1,art)=>{const l=Math.hypot(x1-x0,z1-z0);if(l<.4)return;wo((x0+x1)/2,0,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0),()=>zaun(l,art));};
  const schuppen=(b,t,arm)=>{const h=zw(1.9,2.3),hh=h+zw(.6,.9),c=mal(HG,zw(.7,1));for(const s of[-1,1])q4('holz',[s*b/2,-.1,-t/2],[s*b/2,-.1,t/2],[s*b/2,h,t/2],[s*b/2,hh,-t/2],[[0,0],[0,t],[h,t],[hh,0]],mal(c,.85));q4('holz',[b/2,-.1,-t/2],[-b/2,-.1,-t/2],[-b/2,hh,-t/2],[b/2,hh,-t/2],[[0,0],[0,b],[hh,b],[hh,0]],mal(c,.8));q4('holz',[-b/2,-.1,t/2-.08],[b*.1,-.1,t/2-.08],[b*.1,h,t/2-.08],[-b/2,h,t/2-.08],[[0,0],[0,b*.6],[h,b*.6],[h,0]],c);
    for(const x of[b*.12,b/2-.1])box('holz',x,-.1,t/2-.14,x+.12,h,t/2-.02,HO);const m=arm?'stroh':z()<.5&&!antik?'holz':'ziegel';q4(m,[-b/2-.25,h-.1,t/2+.35],[b/2+.25,h-.1,t/2+.35],[b/2+.25,hh+.05,-t/2-.12],[-b/2-.25,hh+.05,-t/2-.12],m==='holz'?[[0,0],[0,b],[t,b],[t,0]]:UV(m,b+.5,t+.6),m==='holz'?mal(HG,1.1):m==='stroh'?[1,.94,.78]:[.88,.80,.74]);q4('holz',[-b/2-.25,h-.2,t/2+.35],[b/2+.25,h-.2,t/2+.35],[b/2+.25,h-.08,t/2+.35],[-b/2-.25,h-.08,t/2+.35],UV('holz',b,.12),mal(HO,.8));};
  const holz=(l)=>{for(let r=0;r<3;r++)box('holz',-l/2+r*.05,r*.3,-.35+zw(-.03,.03),l/2-r*.05,r*.3+.31,.3+zw(-.04,.04),mal(HO,zw(.7,1.05)),r?'u':'u');for(const s of[-1,1])box('holz',s*(l/2+.05)-.05,0,-.05,s*(l/2+.05)+.05,1.2,.05,HO);};
  const mist=r=>{K.rohr('erde',r,r*.25,.7*r,7,[.48,.36,.22],0,.12);for(let k=0;k<4;k++){const a=z()*6;q4('stroh',[Math.cos(a)*r,.05,Math.sin(a)*r],[Math.cos(a+.5)*r,.05,Math.sin(a+.5)*r],[Math.cos(a+.3)*r*.5,.52*r,Math.sin(a+.3)*r*.5],[Math.cos(a)*r*.5,.52*r,Math.sin(a)*r*.5],UV('stroh',.8,.8),[.9,.78,.45]);}};
  const fass=(x,zz,s=1)=>wo(x,0,zz,0,()=>{K.rohr('holz',.27*s,.33*s,.45*s,8,HO,1);wo(0,.45*s,0,0,()=>K.rohr('holz',.33*s,.26*s,.45*s,8,mal(HO,.95)));});
  const krug=(x,zz,s=1)=>wo(x,0,zz,0,()=>{const c=lin(wahl(['#a5673f','#8f5a3c','#b07a4c']));K.rohr('putz',.12*s,.26*s,.38*s,7,c,1);wo(0,.38*s,0,0,()=>K.rohr('putz',.26*s,.12*s,.3*s,7,c));});
  const kiste=(x,zz)=>wo(x,0,zz,z()*3,()=>box('holz',-.3,0,-.26,.3,zw(.4,.55),.26,mal(HO,zw(.8,1.2))));
  const sack=(x,zz)=>wo(x,0,zz,z()*6,()=>K.rohr('stoff',.24,.08,zw(.5,.7),6,lin(wahl(['#a8946c','#9c8a68','#b5a27c'])),0,.06));
  const heu=(x,zz,r)=>wo(x,0,zz,z()*6,()=>K.rohr('stroh',r,r*.12,r*1.5,8,[1.05,.92,.55],0,r*.28));
  const rad=(x,y,zz,r)=>wo(x,y,zz,0,()=>{const n=10;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(w,q,t)=>[Math.sin(w)*q,Math.cos(w)*q,t];q4('holz',p(a,r*.80,.05),p(b,r*.80,.05),p(b,r,.05),p(a,r,.05),[[0,0],[.3,0],[.3,.1],[0,.1]],HO);q4('holz',p(a,r,-.05),p(b,r,-.05),p(b,r,.05),p(a,r,.05),[[0,0],[.3,0],[.3,.1],[0,.1]],mal(HO,.6));}for(let i=0;i<3;i++)rein(new THREE.Matrix4().makeRotationZ(i*1.047),()=>box('holz',-r*.85,-.035,-.03,r*.85,.035,.03,HO,'hlr'));});
  const karren=(voll)=>{rein(new THREE.Matrix4().makeRotationZ(voll?0:.22).setPosition(0,.62,0),()=>{box('holz',-1.1,0,-.6,1.1,.07,.6,HO,'');for(const s of[-.6,.55])box('holz',-1.1,.07,s,1.1,.42,s+.05,mal(HO,.85));for(const s of[-.42,.4])box('holz',1,-.02,s,2.6,.05,s+.07,mal(HO,.9));if(voll)wo(-.1,.05,0,1.57,()=>K.rohr('stroh',.62,.28,.75,7,[1,.88,.55],0,.12));});for(const s of[-.74,.74])rad(0,.58,s,.58);};
  const stand=(c)=>{const h=zw(1.95,2.15);for(const x of[-1.25,1.25])for(const q of[-.75,.75])box('holz',x-.05,0,q-.05,x+.05,h+(q<0?.45:0),q+.05,HO);box('holz',-1.3,.8,-.05,1.3,.88,.72,mal(HO,1.1),'');box('holz',-1.25,.1,.62,1.25,.8,.66,mal(HO,.75));const n=6;for(let i=0;i<n;i++){const x0=-1.45+2.9*i/n,x1=-1.45+2.9*(i+1)/n,e=q=>-.10*Math.sin((q+1.45)/2.9*PI),k=i%2?c:[.62,.56,.45];q4('stoff',[x0,h+e(x0),1.1],[x1,h+e(x1),1.1],[x1,h+.52+e(x1),-.88],[x0,h+.52+e(x0),-.88],[[x0,0],[x1,0],[x1,1.6],[x0,1.6]],k);q4('stoff',[x0,h-.22+e(x0),1.12],[x1,h-.22+e(x1),1.12],[x1,h+e(x1),1.1],[x0,h+e(x0),1.1],[[x0,0],[x1,0],[x1,.2],[x0,.2]],mal(k,.8));}
    for(let i=0;i<6;i++)wo(-1.05+i*.42,.88,zw(.15,.5),0,()=>z()<.6?K.rohr('holz',.13,.18,.16,6,lin('#a58453')):K.rohr('putz',.07,.12,.24,6,lin('#a5673f')));for(let i=0;i<5;i++)wo(-1.05+i*.5,1.03,.32,0,()=>K.rohr('stroh',.13,.03,.1,5,wahl([[.55,.16,.10],[.40,.48,.16],[.75,.48,.16],[.62,.55,.36]])));};
  const brunnen=()=>K.brunnen();
  const stroh=(x,zz,y,n,rr)=>{for(let i=0;i<n;i++){const X=x+zw(-rr,rr),Q=zz+zw(-rr,rr),l=zw(.35,.9),a=z()*3.14,dx=Math.cos(a)*l/2,dy=Math.sin(a)*l/2,w=zw(.25,.6);q4('stroh',[X-dx+dy*w,y,Q-dy-dx*w],[X+dx+dy*w,y,Q+dy-dx*w],[X+dx-dy*w,y+.01,Q+dy+dx*w],[X-dx-dy*w,y+.01,Q-dy+dx*w],[[0,0],[l,0],[l,w],[0,w]],mal([.80,.68,.42],zw(.6,1)));}};
  /* Umland der großen Stadt: Vorderseite (+z) zum Weg */
  const satt=(b,t,y,h,m,c)=>{for(const e of[-1,1])q4(m,[e*(b/2+.25),y,-t/2-.25],[e*(b/2+.25),y,t/2+.25],[0,y+h,t/2+.25],[0,y+h,-t/2-.25],UV(m,t+.5,Math.hypot(b/2,h)),c);for(const e of[-1,1])q4('holz',[-b/2,y,e*t/2],[b/2,y,e*t/2],[0,y+h,e*t/2],[0,y+h,e*t/2],[[0,0],[0,b],[h,b/2],[h,b/2]],mal(HG,.8));};
  const UML={
    schuppen:()=>{schuppen(zw(5,6.4),zw(4,4.8),z()<.5);wo(3.6,0,.6,1.57,()=>holz(1.6));if(z()<.6)heu(-3.6,.8,.8);},
    schmiede:()=>{schuppen(6,4.6,0);box('stein',1.4,-.2,-2.1,2.7,3.9,-.9,mal(ST,.7));box('stein',.6,0,-1.4,1.4,.9,-.6,[.30,.27,.25]);K.rohr('holz',.32,.30,.55,8,HO,0);box('stein',-.32,.55,-.13,.36,.82,.13,[.22,.22,.24]);wo(-3.7,0,.5,1.57,()=>holz(1.7));wo(-2,0,3.1,.1,()=>rad(0,.6,0,.6));fass(2.6,2.7,.9);},
    schenke:()=>{box('holz',4.4,0,3.4,4.56,4.3,3.56,HO);box('holz',4.3,4.0,3.4,4.66,4.12,5.0,HO);q4('holz',[4.48,2.95,3.8],[4.48,2.95,4.9],[4.48,3.9,4.9],[4.48,3.9,3.8],[[0,0],[0,1],[1,1],[1,0]],antik?[.62,.26,.18]:[.55,.40,.16]);for(const x of[-2.6,1.2]){box('holz',x,.72,4.6,x+2.2,.80,5.4,mal(HO,1.1),'');box('holz',x+.2,0,4.9,x+.35,.72,5.1,HO);box('holz',x+1.85,0,4.9,x+2,.72,5.1,HO);for(const Q of[4.2,5.65])box('holz',x,.40,Q,x+2.2,.46,Q+.25,HO,'');}for(let k=0;k<3;k++)fass(-4+k*.75,4.3,zw(.9,1.05));fass(-3.6,5,.9);strecke(-5,-4,-5,3,'zaun');stroh(0,5,.05,4,3);},
    muehle:()=>{const w=mal(HG,.8);for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationY(k*PI/2+PI/4),()=>{box('stein',1.9,-.2,-.4,2.7,.5,.4,mal(ST,.8));rein(new THREE.Matrix4().makeRotationZ(-.92).setPosition(.1,2.6,0),()=>box('holz',-.1,-.13,-.13,3.2,.13,.13,HO));});box('holz',-.28,0,-.28,.28,3.0,.28,HO);
      wo(0,2.7,0,0,()=>{box('holz',-1.75,0,-2.1,1.75,4.6,2.1,w);satt(3.5,4.2,4.6,1.7,'holz',mal(HG,.62));box('holz',-.12,3.6,2.1,.12,3.84,3.0,HO);rein(new THREE.Matrix4().makeRotationZ(zw(.2,1.2)).setPosition(0,3.7,2.9),()=>{for(let k=0;k<4;k++)rein(new THREE.Matrix4().makeRotationZ(k*PI/2),()=>{box('holz',-.07,.2,-.05,.07,6.4,.05,HO,'');for(let i=0;i<9;i++)box('holz',-.05,1.3+i*.6,-.02,1.1,1.36+i*.6,.03,HO,'lr');box('holz',1.06,1.3,-.02,1.12,6.2,.03,HO,'');if(k<3)q4('stoff',[.08,1.3,.05],[1.06,1.3,.05],[1.06,k?6.1:4,.05],[.08,k?6.1:4,.05],[[0,0],[1,0],[1,5],[0,5]],[.80,.75,.64]);});});
        rein(new THREE.Matrix4().makeRotationX(-.42).setPosition(0,.2,-2),()=>box('holz',-.1,-.1,-5.6,.1,.1,0,HO,''));for(let k=0;k<7;k++)box('holz',.5,-.35-k*.38,-2.6-k*.36,1.5,-.27-k*.38,-2.3-k*.36,HO,'');});for(let k=0;k<3;k++)sack(zw(-2,2),zw(2.6,3.4));},
    gerber:()=>{schuppen(6.4,3.4,1);for(let k=0;k<5;k++){const x=-4.4+k*2.1,Q=3.3+(k%2)*.7;for(const e of[-.75,.75])box('holz',x+e-.05,0,Q-.05,x+e+.05,2.1,Q+.05,HO);box('holz',x-.85,1.95,Q-.04,x+.85,2.05,Q+.04,HO);if(z()<.85)q4('stoff',[x-.62,.35,Q],[x+.6,.42,Q],[x+.66,1.9,Q],[x-.66,1.9,Q],[[0,0],[1,0],[1,1.3],[0,1.3]],wahl([[.52,.36,.22],[.62,.50,.36],[.40,.27,.17]]));}for(let k=0;k<4;k++)wo(4.4,0,-1.6+k*1.5,0,()=>{K.rohr('holz',.62,.66,.75,9,mal(HO,.8),0);K.rohr('erde',.56,.05,.70,9,[.16,.11,.07],0,.01);});},
    ziegelei:()=>{K.rohr('stein',2.5,1.7,3.4,12,[.62,.42,.32],1);wo(0,3.4,0,0,()=>K.rohr('stein',1.7,.7,1.3,12,[.5,.34,.27],1));box('stein',-.9,0,1.7,.9,1.6,3.1,[.45,.32,.26]);box('erde',-.55,0,3.1,.55,1.1,3.14,[.05,.04,.035]);wo(-5,0,-1,0,()=>schuppen(4.4,3,0));for(let k=0;k<4;k++){const x=3.6+(k%2)*1.8,Q=-2+(k>>1)*2.2;box('ziegel',x,0,Q,x+1.3,zw(.6,1.3),Q+1.6,[1,.62,.46]);}wo(-3.4,0,3.2,.4,()=>holz(2.2));},
    feld:v=>{const b=16,t=10.5,n=9,c=v.k<.4?[.92,.78,.44]:v.k<.7?[.36,.46,.20]:[.62,.52,.30],h=v.k<.4?.62:.26;for(let i=0;i<n;i++){const Q=-t/2+(i+.5)*t/n,a=-b/2+zw(0,.6),e=b/2-zw(0,v.k>.7?3:.6);box('erde',a,-.06,Q-.42,e,.10,Q+.42,[.56,.46,.36]);if(!kahl)for(let u=a+.1;u<e-1;u+=2.6){if(z()<.12)continue;const w=Math.min(e,u+2.5),hh=h*zw(.75,1.2),m=mal(c,zw(.8,1.15));for(const f of[-.26,.2])q4('stroh',[u,.05,Q+f-.05],[w,.05,Q+f+.05],[w,hh,Q+f+.12],[u,hh,Q+f],[[0,0],[1.1,0],[1.1,.3],[0,.3]],m,[.5,.5,1.1,1.1]);}}
      const E=[[-b/2-.7,-t/2-.6],[b/2+.7,-t/2-.6],[b/2+.7,t/2+.6],[-b/2-.7,t/2+.6]],o=v.k*4|0;for(let i=0;i<4;i++){const p=E[i],q=E[(i+1)%4],m=i===o?.45:1;strecke(p[0],p[1],p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m,'zaun');}},
    obst:()=>{for(const[a,b,c,d]of[[-7,-6,7,-6],[-7,-6,-7,6],[7,-6,7,2]])strecke(a,b,c,d,'zaun');for(let k=0;k<3;k++)wo(zw(-5,5),0,zw(-4,4),0,()=>{K.rohr('holz',.2,.32,.4,7,mal(HO,1.1),1);});wo(-5,0,5,.3,()=>karren(0));},
    heu:()=>{heu(0,0,zw(1.1,1.5));heu(2.3,zw(-.8,.8),zw(.9,1.3));if(z()<.5)heu(-1.9,1.2,.9);for(const x of[0,2.3])box('holz',x-.04,0,-.04,x+.04,zw(2.4,2.9),.04,HO);stroh(1,1.4,.05,6,2.2);},
    karren:()=>{karren(z()<.4);for(let k=0;k<4;k++){const x=zw(-2.4,2.4),Q=zw(.9,2);z()<.5?sack(x,Q):z()<.5?kiste(x,Q):fass(x,Q,.8);}stroh(0,1,.05,4,1.8);},
    landgut:v=>{const p=(x,Q)=>{for(let i=0;i<4;i++){const P=[[-9,-7],[9,-7],[9,8],[-9,8]],a=P[i],b=P[(i+1)%4];if(i===2){strecke(a[0],a[1],2,8,'mauer');strecke(-2,8,b[0],b[1],'mauer');}else strecke(a[0],a[1],b[0],b[1],'mauer');}};p();wo(5.4,0,4.6,0,()=>beet(4.4,4));for(let k=0;k<5;k++)krug(-1.6+k*.6,-.6,1.2);heu(-6.4,5.4,1);},
    grab:v=>{const c=wahl([[.92,.86,.74],[.86,.78,.66],[.80,.74,.66]]),q=v.k;box('stein',-1.5,-.3,-1.5,1.5,.35,1.5,mal(c,.8));if(q<.30){wo(0,.35,0,0,()=>K.rohr('stein',1.35,1.35,1.5,14,c,1));wo(0,1.85,0,0,()=>K.rohr('erde',1.25,.3,.9,12,[.50,.52,.30],0));}else if(q<.68){box('putz',-1.15,.35,-1.15,1.15,2.7,1.15,c);for(const x of[-1.12,.9])box('putz',x,.35,1.15,x+.22,2.5,1.32,mal(c,1.05));q4('putz',[-.55,.9,1.17],[.55,.9,1.17],[.55,2.1,1.17],[-.55,2.1,1.17],[[0,0],[.4,0],[.4,.5],[0,.5]],mal(c,.55));box('putz',-1.35,2.7,-1.35,1.35,2.9,1.5,mal(c,1.05));wo(0,2.9,0,0,()=>satt(2.5,2.6,0,.75,'ziegel',[.88,.74,.62]));}
      else{box('putz',-.62,.35,-.35,.62,1.2,.35,c);box('putz',-.5,1.2,-.26,.5,zw(2.7,3.3),.26,mal(c,1.04));box('putz',-.8,1.12,-.45,.8,1.24,.45,c);wo(2,0,.6,0,()=>{box('putz',-.32,-.1,-.12,.32,zw(1.1,1.5),.12,mal(c,.9));});}}};
  const fertig=()=>{if(!K.zahl())return null;const m=K.netz();m.material=mat;m.castShadow=m.receiveShadow=true;aus.push(m);return m;};
  const hier=(x,zz,ry,f,y)=>wo(x,y==null?yb:y,zz,ry,f);
  /* ---- in der Stadt ---- */
  /* große Stadt: Kleinkram in vier Vierteln, damit Unsichtbares wegfällt */
  const VT=RI.plz&&RI.plz.length?4:1,vt=(x,zz)=>VT<2?0:(x>RI.cx?1:0)+(zz>RI.cz?2:0);for(let V_=0;V_<VT;V_++){
  K.beginn();
  for(const h of A.hof){if(vt(h.x,h.z)!==V_)continue;const r=h.r;hier(h.x,h.z,h.ry,()=>{if(h.art==='garten'){beet(r*1.45,r*1.35);if(r>2.2)strecke(-r*.8,-r*.78,r*.8,-r*.78,'zaun');}else if(h.art==='schuppen')schuppen(r*1.45,r*1.15,z()<.4);else if(h.art==='holz')holz(Math.min(2.4,r*1.6));else if(h.art==='mist')mist(Math.min(1.1,r*.8));else if(h.art==='busch')busch(0,0,Math.min(.9,r));});}
  for(const q of A.zaun)if(vt(q[0],q[1])===V_)hier(0,0,0,()=>strecke(q[0],q[1],q[2],q[3],q[4]));
  /* Straßen: Karren, Ware und Stroh vor den Häusern, dicht an der Wand */
  for(const b of A.haeuser){if(b.zeile==='hinten'||vt(b.x,b.z)!==V_)continue;const P=(u,v)=>[b.x+u*b.c+(b.ht+v)*b.s,b.z-u*b.s+(b.ht+v)*b.c],q=z(),u=zw(-.6,.6)*b.hb;if(q<.10&&b.zeile!=='gasse'){const p=P(u*.3,.95);hier(p[0],p[1],b.ry+zw(-.12,.12),()=>karren(z()<.5));}
    else if(q<.42){for(let k=0;k<1+z()*3;k++){const p=P(u+k*.62,.42);hier(p[0],p[1],b.ry,()=>{const w=z();w<.35?fass(0,0,zw(.8,1)):w<.6?kiste(0,0):antik||w<.75?krug(0,0,zw(.8,1.2)):sack(0,0);});}}else if(q<.55){const p=P(u,.4);hier(p[0],p[1],b.ry,()=>holz(1.5));}
    if(z()<.5){const p=P(u,1.1);stroh(p[0],p[1],yb+.035,3,1.2);}}
  if(V_<VT-1)fertig();}
  /* Markt: Stände am Rand, Brunnen, Heu, Stroh */
  const T=RI.stra,frei=a=>!T.some(b=>Math.abs(Math.atan2(Math.sin(a-RI.sa(b,RI.PR+3)),Math.cos(a-RI.sa(b,RI.PR+3))))*(RI.PR+3)<RI.SB+1.6),n=Math.round(TAU*(RI.PR+3)/4.6),FB=[lin('#8e3b2c'),lin('#3f5a6d'),lin('#5b6b41'),lin('#94733a')];let br=null;
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+zw(-.04,.04);if(!frei(a))continue;const q=RI.mr(a)-1.6,x=RI.cx+Math.sin(a)*q,zz=RI.cz-o.s*Math.cos(a)*q,ry=Math.atan2(RI.cx-x,RI.cz-zz);if(!br&&!o.denkmal){br=1;hier(x+(RI.cx-x)*.09,zz+(RI.cz-zz)*.09,ry,brunnen);continue;}
    const w=z();hier(x,zz,ry+zw(-.15,.15),()=>{if(w<.52)stand(FB[i%4]);else if(w<.66)karren(1);else if(w<.80){fass(-.5,0);fass(.2,.1,.9);kiste(.9,0);sack(-1,.3);}else if(w<.88)heu(0,0,1);});if(z()<.6)stroh(x,zz,yb+.035,5,1.8);}
  for(const p of RI.plz||[]){const P=(u,v)=>[p.x+u*p.c+v*p.s,p.z-u*p.s+v*p.c],m=Math.max(1,Math.round(p.hb*2/5.2));hier(...P(0,0),p.ry,()=>{if(antik){box('stein',-1.2,0,-1.2,1.2,.4,1.2,ST);wo(0,.4,0,0,()=>K.rohr('stein',.95,.95,.7,12,mal(ST,1.1),0));}else brunnen();});for(const e of[-1,1])for(let i=0;i<m;i++){if(z()<.35)continue;const q=P(-p.hb+(i+.5)*p.hb*2/m,e*(p.ht-1.9));hier(q[0],q[1],p.ry+(e>0?PI:0)+zw(-.12,.12),()=>{const w=z();w<.55?stand(FB[(i+(e>0?2:0))%4]):w<.75?karren(1):(fass(0,0),kiste(.8,.1),sack(-.7,.2));});}stroh(p.x,p.z,yb+.03,10,p.ht*.8);}
  for(let k=0;k<46;k++){const a=z()*TAU,q=zw(3,RI.PR+2);stroh(RI.cx+Math.sin(a)*q,RI.cz+Math.cos(a)*q,yb+.03,1,.5);}
  fertig();
  /* ---- vor den Toren ---- */
  K.beginn();
  for(const v of o.vor||[]){const y=H(v.x,v.z)-.02;hier(v.x,v.z,v.ry,()=>{
      const gart=(b,t)=>{const e=()=>zw(-.9,.9),E=[[-b/2+e(),-t/2+e()],[b/2+e(),-t/2+e()],[b/2+e(),t/2+e()],[-b/2+e(),t/2+e()]],aus_=z()*4|0;for(let i=0;i<4;i++){const p=E[i],q=E[(i+1)%4],m=zw(.35,.65);if(i===aus_)strecke(p[0],p[1],p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m,'zaun');else strecke(p[0],p[1],q[0],q[1],'zaun');}wo(0,0,0,zw(-.12,.12)+(z()<.4?PI/2:0),()=>beet(b*.62,t*.62));for(let i=0;i<4;i++)busch(zw(-.42,.42)*b,(z()<.5?-1:1)*t*.40,zw(.4,.8));};
      if(v.fern)return;if(UML[v.art])UML[v.art](v);
      else if(v.art==='garten')gart(zw(6,9.5),zw(5,7.5));
      else if(v.art==='ruine'){const kz=[.16,.14,.125];for(let i=0;i<9;i++){const s=i<4?-1:1,u=-2.6+(i%4)*1.45;box(antik?'putz':'stein',u,-.2,s*2-.18,u+1.5,zw(.25,1.25),s*2+.18,mal(ST,zw(.38,.7)));}for(const s of[-1,1])box('stein',s*2.8-.17,-.2,-2,s*2.8+.17,zw(.3,1.4),1.2,mal(ST,.5));
        for(let i=0;i<5;i++)rein(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(zw(-.2,.2),z()*3,zw(-.5,.5))).setPosition(zw(-2,2),.4,zw(-1.4,1.4)),()=>box('holz',-1.7,-.09,-.09,1.7,.09,.09,kz,''));for(const x of[-2.5,2.4])box('holz',x-.1,-.2,-1.9,x+.1,zw(1.8,3),-1.7,kz);K.rohr('erde',2.1,.4,.35,8,[.22,.19,.16]);}
      else{wo(3.9,0,-.4,1.57,()=>holz(1.8));for(const[a,b,c,d]of[[-4.4,-3.4,-4.4,2.6],[-4.4,-3.4,2.6,-3.4]])strecke(a,b,c,d,'zaun');fass(-2.8,2.9);wo(-7.2,0,-.6,zw(-.2,.2),()=>gart(zw(4.5,6),zw(5,7.5)));}},y);
    if(v.art!=='ruine'&&v.art!=='grab'&&v.art!=='feld')wo(0,0,0,0,()=>stroh(v.x+2,v.z+2,y+.06,3,2));}
  fertig();K.DET=0;
  /* Karrenspuren auf den Wegen zum Tor: durchscheinendes dunkles Band, wirft keinen Schatten */
  {const P=[],C=[],N=[];for(const L of o.wege||[])for(let i=1;i<L.length;i++){const e=k=>{const a=L[Math.max(0,k-1)],b=L[Math.min(L.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l,Math.min(1,k/3,(L.length-1-k)/6)];},E=[e(i-1),e(i)];
        for(const u of[-.82,.82,-.5,1.2])for(const s of[-1,1]){const br=.24,p=(k,w)=>{const Q=L[i-1+k],x=Q[0]+E[k][0]*(u+.12*Math.sin((i+k)*1.3+u)+w),zz=Q[1]+E[k][1]*(u+.12*Math.sin((i+k)*1.3+u)+w);return[x,H(x,zz)+.05,zz];},A_=p(0,0),B_=p(1,0),A2=p(0,s*br),B2=p(1,s*br),al=k=>E[k][2]*(Math.abs(u)>.6&&Math.abs(u)<1?.62:.28)*(.7+.3*Math.sin((i+k)*.9+u*5));
          for(const[q,k,c]of s>0?[[A_,0,1],[B2,1,0],[B_,1,1],[A_,0,1],[A2,0,0],[B2,1,0]]:[[A_,0,1],[B_,1,1],[B2,1,0],[A_,0,1],[B2,1,0],[A2,0,0]]){P.push(...q);N.push(0,1,0);C.push(.075,.055,.036,c*Math.max(0,al(k)));}}}
    if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.renderOrder=1;aus.push(m);}}
  return{netze:aus,mat,dreiecke:aus.reduce((a,m)=>a+m.geometry.attributes.position.count/3,0)};}
/* ---- Umland außerhalb Mitteleuropas und in der Neuzeit (28.12.) ----
   umlandTyp() wählt den Kulturraum, land() nur die Lage (ohne Three.js), malen() das Bild. Gemalt wird mit den Bausteinen und dem Bildatlas der Stadt (schlacht_spiel.html, STADTWAND):
   keine neuen Bilder, keine neuen Zeichenaufrufe, Farben und Dächer folgen dem Baustil. Tabelle: dev/docs/stadtbild_kulturen.md. */
/* Region innerhalb Ostasiens aus Kulturname und Lage: 'korea', 'chinanord', 'chinasued', 'china' (Breite unbekannt) oder '' (nicht Korea/China). Grenze Nord/Süd am Huai (33,5°) */
function region(o){const{stil,kultur,breite,laenge}=o,k=kultur||'';if(stil&&stil!=='ostasien_cn')return'';
  if(k==='koreanisch'||stil&&laenge>=124.3&&laenge<=131&&breite>=33&&breite<=41.5)return'korea';
  if(!stil&&k!=='chinesisch')return'';return breite==null?'china':breite>=33.5?'chinanord':'chinasued';}
function umlandTyp(o){const{ep,art,stil,klima,flora,kultur}=o,k=kultur||'';
  if(art==='holz')return flora==='karg'?'nordam':/kelt|brit/.test(k)?'holzkelt':/german|nord/.test(k)?'holzgerm':/slaw/.test(k)?'holzslaw':'holz';
  if(stil)return/^ostasien_jp/.test(stil)?'japan':/^ostasien/.test(stil)?region(o)||'china':{suedost:'suedost',indien:'indien',afrika:'afrika',habescha:'habescha',meso:'meso',anden:'anden'}[stil]||null;
  return art==='orient'||klima==='wueste'?'orient':ep>=3?'neuzeit':null;}   // null: Mitteleuropa und Mittelmeer bis zum Mittelalter wie bisher (umland/vorstadt)
/* je Kulturraum: am Weg [Art, Gewicht], in der Fläche [Art, Anzahl große Stadt] */
const LAND={
  neuzeit:{weg:[['haus',5],['garten',2],['scheune',2],['wirtshaus',1]],flaeche:[['landhaus',3],['muehle',3],['feld',10],['obst',4],['heu',5],['scheune',3]]},
  orient:{weg:[['lehmhaus',5],['palmgarten',2],['gehoeft',2],['obstgarten',1]],flaeche:[['palmgarten',4],['obstgarten',3],['friedhof',2],['ofen',1],['gehoeft',3],['brunnen',1],['feld',3]]},
  china:{weg:[['hof',5],['garten',2],['speicher',1],['bambus',1]],flaeche:[['reis',12],['feld',3],['hof',3],['speicher',3],['bambus',5],['schrein',1]]},
  japan:{weg:[['hof',5],['garten',2],['speicher',1],['bambus',1]],flaeche:[['reis',12],['hof',3],['speicher',3],['bambus',5],['schrein',2],['feld',2]]},
  suedost:{weg:[['pfahlhaus',5],['garten',1],['speicher',1],['palmen',2]],flaeche:[['reis',10],['pfahlhaus',4],['speicher',2],['palmen',6],['obst',2]]},
  indien:{weg:[['lehmhaus',4],['gehoeft',2],['garten',1],['obst',1]],flaeche:[['reis',6],['feld',6],['obst',4],['brunnen',2],['ofen',1],['schrein',1],['gehoeft',3]]},
  holz:{weg:[['langhaus',4],['grubenhaus',2],['garten',2],['speicher',1],['pferch',1]],flaeche:[['feld',9],['heu',5],['pferch',3],['langhaus',3],['speicher',3],['grubenhaus',2]]},
  chinanord:{weg:[['hof',6],['garten',2],['speicher',1]],flaeche:[['feld',13],['hof',5],['speicher',3],['garten',2],['schrein',1]]},
  chinasued:{weg:[['hof',5],['garten',1],['speicher',1],['bambus',2]],flaeche:[['reis',17],['hof',4],['speicher',2],['bambus',6],['schrein',1]]},
  korea:{weg:[['hof',6],['garten',2],['speicher',1]],flaeche:[['reis',8],['feld',5],['hof',5],['speicher',2],['garten',2],['bambus',2],['schrein',1]]},
  holzkelt:{weg:[['kelthaus',5],['garten',2],['speicher',1],['pferch',1]],flaeche:[['feld',9],['heu',5],['pferch',3],['kelthaus',5],['speicher',3]]},
  holzgerm:{weg:[['langhaus',5],['grubenhaus',2],['garten',1],['pferch',1]],flaeche:[['feld',9],['heu',5],['pferch',3],['langhaus',4],['speicher',2],['grubenhaus',2]]},
  holzslaw:{weg:[['blockhaus',5],['garten',2],['speicher',1],['grubenhaus',1],['pferch',1]],flaeche:[['feld',9],['heu',5],['pferch',2],['blockhaus',5],['speicher',3],['grubenhaus',1]]},
  nordam:{weg:[['rindenhaus',4],['garten',2],['gestell',2]],flaeche:[['feld',12],['gestell',5],['rindenhaus',3]]},
  meso:{weg:[['lehmhaus',4],['garten',2],['speicher',1]],flaeche:[['feld',11],['garten',3],['lehmhaus',3],['obst',3],['speicher',2]]},
  anden:{weg:[['steinhaus',5],['pferch',1],['speicher',1]],flaeche:[['terrasse',8],['feld',4],['speicher',4],['pferch',3],['steinhaus',3]]},
  afrika:{weg:[['rundhof',5],['speicher',1],['pferch',2]],flaeche:[['feld',9],['rundhof',4],['pferch',4],['speicher',3],['obst',2]]},
  habescha:{weg:[['rundhof',5],['pferch',1],['feld',1]],flaeche:[['terrasse',5],['feld',7],['rundhof',4],['pferch',3],['obst',2]]}};
/* Art: [Radius, Abstand der Mitte vom Weg, fester Bau] */
const MASSE={haus:[5.4,9,1],wirtshaus:[6.6,10,1],scheune:[5.6,9,1],landhaus:[13,18,1],muehle:[5,10,1],lehmhaus:[5,8.5,1],gehoeft:[8,11,1],palmgarten:[7.5,11],obstgarten:[7.5,11],friedhof:[9,13],ofen:[5,9,1],brunnen:[3,6],
  hof:[8.5,11.5,1],speicher:[3.2,7,1],schrein:[3.6,8],reis:[9.5,13],bambus:[3.5,8],palmen:[4,8],pfahlhaus:[5.4,9,1],langhaus:[7,10,1],grubenhaus:[3.6,7,1],pferch:[5.5,9],rindenhaus:[7,10,1],gestell:[3.5,7],steinhaus:[4.6,8,1],
  rundhof:[7,10,1],kelthaus:[6.2,9.5,1],blockhaus:[4.8,8,1],terrasse:[9,13],garten:[5,8.6],feld:[9.5,13],obst:[8.6,12],heu:[2.6,6],ruine:[4,8.4],karren:[2.4,5.4]};
function land(o){const{RI,gross,typ,ep,big,hart,nass}=o;let q=((o.saat|0)*199+4801)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},zw=(a,b)=>a+(b-a)*z(),L=[],T=LAND[typ];if(!T)return L;
  const nz=ep>=3,d0=nz?62:25,d1=nz?122:big?100:78,weg=(i,d)=>RI.pos(i*RI.seg+Math.sin(d*.07+i)*d*.10,-d).slice(),WG=[];for(const i of RI.tor)for(let d=14;d<134;d+=3.5)WG.push(weg(i,d));
  /* Lage zur Mauerlinie selbst gerechnet (RI.dv gibt es nur bei der großen Stadt): außerhalb und mindestens m entfernt */
  const M_=[];for(let q=0;q<RI.L;q+=4)M_.push(RI.pos(q,0).slice());
  const draussen=(x,zz,m)=>{let in_=false,mm=1e9;for(let i=0,j=M_.length-1;i<M_.length;j=i++){const a=M_[i],b=M_[j];if(a[1]>zz!==b[1]>zz&&x<(b[0]-a[0])*(zz-a[1])/(b[1]-a[1])+a[0])in_=!in_;const d=(a[0]-x)**2+(a[1]-zz)**2;if(d<mm)mm=d;}return!in_&&mm>m*m;};
  const X=gross[0]-14,Z=gross[1]-14,frei=(x,zz,r,wr,dm)=>{if(Math.abs(x)>X||Math.abs(zz)>Z||nass&&nass(x,zz)||(o.sperr||[]).some(c=>Math.hypot(c[0]-x,c[1]-zz)<c[2]+r))return false;if(!draussen(x,zz,dm+r*.6))return false;for(const w of WG)if(Math.hypot(w[0]-x,w[1]-zz)<r*wr+2.6)return false;return!L.some(p=>Math.hypot(p.x-x,p.z-zz)<p.r+r+.6);},
    setz=(art,x,zz,ry,wr,dm)=>{const M=MASSE[art],r=M[0];if(!frei(x,zz,r,wr,dm||(nz?58:20)))return false;const e={art,x,z:zz,ry,r,k:z(),atlas:1};if(/feld|reis|terrasse/.test(art))e.fl=1;if(hart&&M[2])e.hart=Math.min(3,r*.6);L.push(e);return true;},
    los=A=>{let s=0;for(const a of A)s+=a[1];let w=z()*s;for(const a of A)if((w-=a[1])<0)return a[0];return A[0][0];};
  /* Zeilen an den Torwegen; vor dem Haupttor hat der Verteidiger niedergebrannt */
  for(const i of RI.tor){const haupt=i===0;for(const e of[-1,1])for(let d=d0+zw(0,6);d<d1;){const a=weg(i,d),b=weg(i,d+1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*e,nnz=(b[0]-a[0])/l*e;
      const art=haupt&&d<d0+30?(z()<.6?'ruine':'karren'):haupt?(z()<.3?'ruine':z()<.6?'garten':'feld'):los(T.weg),M=MASSE[art],ab=M[1]+zw(-.4,1.2);
      const ok=setz(art,a[0]+nx*ab,a[1]+nnz*ab,Math.atan2(-nx,-nnz)+zw(-.12,.12),.7);d+=ok?M[0]*2+zw(.5,4):4;}}
  /* Fläche davor und an den Seiten */
  for(const[art,n]of T.flaeche){const anz=Math.max(1,Math.round(n*(big?1:.55))),innen=art==='feld'||art==='reis'||art==='terrasse';for(let k=0,c=0;k<anz*50&&c<anz;k++){const S=zw(-.5,.5)*RI.L;if(!innen&&Math.abs(S)<52&&z()<.85)continue;const d=-zw(nz?70:30,nz?135:big?118:96),a=RI.pos(S,d).slice(),b=RI.pos(S,d+1).slice();
      if(setz(art,a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1])+zw(-.4,.4),1,nz&&(innen||art==='obst')?40:0))c++;}}
  return L;}
/* Bild: B = {ort,lage,quader,vier,satteldach,walmdach,schweif,rundum,ballen,H,lin,stein,putz,dach,holzf,z,BAEU,typ,kahl,wasser(Name der Stadt am See)} */
function malen(L,B){const{ort,lage,quader,vier,satteldach,walmdach,schweif,rundum,H,lin,stein,putz,dach,holzf,z,BAEU,typ,kahl}=B,zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)],mal=(c,f)=>c.map(v=>v*f);
  const erde=lin(150,122,88),acker=lin(132,104,74),stroh=lin(214,184,118),reet=lin(178,152,104),lehm=typ==='orient'||typ==='indien'||typ==='afrika'||typ==='meso'?lin(206,168,122):lin(180,156,120),dunkel=lin(44,36,28),russ=lin(62,54,46),
    fam=/^china|^korea/.test(typ)?'china':/^holz/.test(typ)?'holz':typ,GR=[lin(128,158,62),lin(108,140,58),lin(146,160,72)],KORN=[lin(206,180,112),lin(186,160,96),lin(146,152,82)],LAUB=[lin(92,122,52),lin(108,134,56),lin(80,110,48)],FELL=[lin(158,128,92),lin(132,108,80)];
  /* Weltlage eines Punkts im Bauteil und Gelände darunter */
  const klump=(mx,my,mz,r,hy,col)=>{const R=[0,1,2,3,4].map(()=>r*zw(.75,1.3)),P=(i,o)=>{const a=i/5*6.283;return[mx+Math.sin(a)*R[i%5],my+o,mz+Math.cos(a)*R[i%5]];};for(let i=0;i<5;i++)for(const e of[-1,1]){const T=[mx,my+e*hy,mz];vier(P(i,0),P(i+1,0),T,T,11,mal(col,e>0?zw(.95,1.15):zw(.65,.8)),[0,0,.45,.45],1.1);}};
  const welt=(x,zz)=>{const O=lage();return[O.x+x*O.c+zz*O.s,O.z-x*O.s+zz*O.c];},g=(x,zz)=>{const p=welt(x,zz);return H(p[0],p[1])-lage().y;};
  const baum=(art,x,zz,s)=>{const p=welt(x,zz);BAEU.push([art,p[0],H(p[0],p[1]),p[1],s,z()*6.28]);};
  const flach=(x0,z0,x1,z1,dy,c,nx=2,nz_=2,zelle=16)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz_;j++){const a=x0+(x1-x0)*i/nx,b=x0+(x1-x0)*(i+1)/nx,c0=z0+(z1-z0)*j/nz_,c1=z0+(z1-z0)*(j+1)/nz_;vier([a,g(a,c1)+dy,c1],[b,g(b,c1)+dy,c1],[b,g(b,c0)+dy,c0],[a,g(a,c0)+dy,c0],zelle,c,null,.95);}};
  /* Mauer, Flechtzaun und Dornhecke folgen dem Gelände */
  const zug=(x0,z0,x1,z1,art,h,c)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/(art==='dorn'?1.5:art==='mauer'?5:3.6))),laengs=Math.abs(x1-x0)>Math.abs(z1-z0);
    for(let i=0;i<n;i++){const ax=x0+(x1-x0)*i/n,az=z0+(z1-z0)*i/n,bx=x0+(x1-x0)*(i+1)/n,bz=z0+(z1-z0)*(i+1)/n,mx=(ax+bx)/2,mz=(az+bz)/2,y=g(mx,mz),s=l/n+.04;
      if(art==='kappe')quader(mx,y+h-.04,mz,laengs?s:.6,y+h+.14,laengs?.6:s,8,8,8,c);
      else if(art==='putz')quader(mx,y-.4,mz,laengs?s:.42,y+h,laengs?.42:s,16,16,16,c);
      else if(art==='mauer'){const hh=h*zw(.92,1.06);quader(mx,y-.4,mz,laengs?s:.42,y+hh,laengs?.42:s,12,12,12,mal(c,zw(.88,1.04)));}
      else if(art==='dorn')klump(mx,y+h*.4,mz,.72,h*.55,mal(lin(124,108,76),zw(.8,1.15)));
      else{quader(ax,y-.3,az,.11,y+h+.2,.11,15,15,15,holzf);for(const q of[.45,.9])vier([ax,g(ax,az)+h*q-.12,az],[bx,g(bx,bz)+h*q-.12,bz],[bx,g(bx,bz)+h*q+.1,bz],[ax,g(ax,az)+h*q+.1,az],15,mal(holzf,zw(.8,1.15)));}}};
  const hecke=(b,t,art,h,c,tor=2.6,v=0)=>{const x=b/2,y=t/2;zug(-x,-y,x,-y,art,h,c);zug(-x,-y,-x,y,art,h,c);zug(x,-y,x,y,art,h,c);if(tor<b){zug(-x,y,-tor/2+v,y,art,h,c);zug(tor/2+v,y,x,y,art,h,c);}};
  /* Haus: Front (+z) mit Fassadenbild, Seiten Mauerwerk bzw. Holz; dach: 'flach'|'sattel'|'walm'|'schweif'|'stroh' */
  const haus=(x,zz,b,t,h,o={})=>{const y=Math.min(g(x-b/2,zz+t/2),g(x+b/2,zz+t/2),g(x-b/2,zz-t/2),g(x+b/2,zz-t/2)),c=o.c||wahl(putz),f=o.f==null?(z()*4|0):o.f,s=o.s==null?12:o.s,Y=y+h;
    quader(x,y-.8,zz,b,Y,t,f,s,o.dach==='flach'?12:null,c);
    if(o.dach==='flach'){for(const e of[-1,1]){quader(x,Y,zz+e*(t/2-.16),b,Y+.45,.32,12,12,12,mal(c,1.04));quader(x+e*(b/2-.16),Y,zz,.32,Y+.45,t-.6,12,12,12,mal(c,.96));}
      for(let i=0;i<Math.floor(b/2.2);i++)quader(x-b/2+1+i*2.2,Y-.45,zz+t/2+.14,.16,Y-.28,.36,15,15,15,holzf);}
    else if(o.dach==='stroh'){walmdach(x,Y,zz,b,t,o.rh||t*.55,11,o.dc||mal(stroh,zw(.85,1.05)),o.ue||.6);quader(x,Y+(o.rh||t*.55)-.12,zz,Math.max(.4,b-t),Y+(o.rh||t*.55)+.14,.4,11,11,11,mal(reet,.8));}
    else if(o.dach==='walm')walmdach(x,Y,zz,b,t,o.rh||t*.3,o.zd||8,o.dc||wahl(dach),o.ue||.45);
    else if(o.dach==='schweif')schweif(x,Y,zz,b,t,o.rh||t*.4,8,o.dc||wahl(dach),o.ue||.8,.3);
    else satteldach(x,Y,zz,b,t,o.rh||t*.38,o.zd||8,o.dc||wahl(dach),o.gz==null?12:o.gz,c,o.ue||.4);
    return Y;};
  const rundhaus=(x,zz,r,h,c,stein_)=>{const y=Math.min(g(x-r,zz),g(x+r,zz),g(x,zz+r),g(x,zz-r));rundum(x,zz,10,[[r,y-.6],[r*.97,y+h]],12,c);rundum(x,zz,10,[[r+.55,y+h-.15],[r*.5,y+h+r*.62],[0,y+h+r*1.12]],11,mal(stroh,zw(.82,1.02)));
    vier([x-.45,y,zz+r+.03],[x+.45,y,zz+r+.03],[x+.4,y+1.5,zz+r+.01],[x-.4,y+1.5,zz+r+.01],16,dunkel);};
  const krug=(x,zz,s=1)=>{const y=g(x,zz);rundum(x,zz,6,[[.14*s,y],[.36*s,y+.32*s],[.3*s,y+.62*s],[.15*s,y+.72*s],[.19*s,y+.8*s]],12,lin(176,116,78));};
  const palme=(x,zz,h)=>{const y=g(x,zz),nx=zw(-.6,.6),nz_=zw(-.6,.6),sc=lin(150,122,86);for(let i=0;i<3;i++){const a=i/3,b=(i+1)/3,P=(q,r,e)=>[x+nx*q*q+Math.cos(e)*r,y+h*q-.2,zz+nz_*q*q+Math.sin(e)*r];for(let k=0;k<4;k++){const e=k/4*6.283,f=(k+1)/4*6.283;vier(P(a,.26-a*.08,e),P(a,.26-a*.08,f),P(b,.25-b*.08,f),P(b,.25-b*.08,e),15,sc);}}
    const tx=x+nx,tz=zz+nz_,ty=y+h-.25,w0=zw(0,1);for(let k=0;k<7;k++){const a=w0+k*.9+zw(-.2,.2),dx=Math.cos(a),dz=Math.sin(a),l=zw(2.6,3.4),c=mal(wahl(LAUB),zw(1.25,1.55)),m=[tx+dx*l*.5,ty+zw(.45,.9),tz+dz*l*.5],e=[tx+dx*l,ty+zw(-.9,.1),tz+dz*l];
      vier([tx,ty,tz],[tx,ty,tz],[m[0]-dz*.5,m[1],m[2]+dx*.5],[m[0]+dz*.5,m[1],m[2]-dx*.5],11,c);vier([m[0]+dz*.5,m[1],m[2]-dx*.5],[m[0]-dz*.5,m[1],m[2]+dx*.5],e,e,11,mal(c,.9));}
    if(h>4)for(const[dx,dz]of[[.34,0],[0,.34]])vier([tx-dx,ty-.7,tz-dz],[tx+dx,ty-.7,tz+dz],[tx+dx*.5,ty,tz+dz*.5],[tx-dx*.5,ty,tz-dz*.5],11,lin(190,116,42));};
  const bambus=(x,zz,r)=>{for(let i=0;i<14;i++){const a=z()*6.28,q=Math.sqrt(z())*r,X=x+Math.cos(a)*q,Z=zz+Math.sin(a)*q,y=g(X,Z),h=zw(4,6.8),nx=Math.cos(a)*zw(.2,.9),nz_=Math.sin(a)*zw(.2,.9);vier([X-.07,y-.2,Z],[X+.07,y-.2,Z],[X+nx+.05,y+h,Z+nz_],[X+nx-.05,y+h,Z+nz_],15,lin(176,188,96));
      if(i%2)klump(X+nx,y+h-.3,Z+nz_,zw(.55,.95),zw(.7,1.2),mal(lin(124,160,66),zw(.85,1.15)));}};
  const karre=(x,zz,ry)=>{const y=g(x,zz),c=Math.cos(ry),s=Math.sin(ry),P=(u,v,h)=>[x+u*c+v*s,y+h,zz-u*s+v*c];
    for(const[a,b,h0,h1,v]of[[-1.1,1.1,.62,.74,-.6],[-1.1,1.1,.62,.74,.6]])vier(P(a,v,h0),P(b,v,h0),P(b,v,h1+.3),P(a,v,h1+.3),15,holzf);vier(P(-1.1,.6,.66),P(1.1,.6,.66),P(1.1,-.6,.66),P(-1.1,-.6,.66),15,mal(holzf,.85));
    for(const v of[-.74,.74])for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;vier(P(Math.cos(a)*.4,v,.58+Math.sin(a)*.4),P(Math.cos(b)*.4,v,.58+Math.sin(b)*.4),P(Math.cos(b)*.58,v,.58+Math.sin(b)*.58),P(Math.cos(a)*.58,v,.58+Math.sin(a)*.58),15,mal(holzf,.7));}
    vier(P(1.1,.1,.6),P(2.7,.1,.05),P(2.7,-.1,.05),P(1.1,-.1,.6),15,holzf);};
  const heuh=(x,zz,r)=>{const y=g(x,zz);rundum(x,zz,9,[[r*.85,y-.2],[r,y+r*.55],[r*.72,y+r*1.15],[0,y+r*1.75]],11,mal(stroh,zw(.85,1.05)));quader(x,y,zz,.1,y+r*2.2,.1,15,15,15,holzf);};
  /* Saat: geschlossener Bestand mit leicht welliger Oberfläche und ungleichem Rand, folgt dem Gelände. Im Schnee nur Stoppeln. */
  const saat=(b,t,c,h)=>{const nx=Math.max(2,Math.round(b/4.5)),nq=Math.max(3,Math.round(t/2.4)),hh=(kahl?.12:1)*h*.4,P=[];
    for(let i=0;i<=nq;i++){const R=[];for(let k=0;k<=nx;k++){const rand=i===0||i===nq||k===0||k===nx,u=-b/2+k*b/nx+zw(-.8,.8)*(rand?1.6:.6),q=-t/2+i*t/nq+zw(-.35,.35)*(rand?2.4:1);
        R.push([u,g(u,q)+(rand?.03:hh*zw(.7,1.2)),q]);}P.push(R);}
    for(let i=0;i<nq;i++){const m=mal(c,zw(.72,.82));for(let k=0;k<nx;k++){const u=z()*.3,v=.27+z()*.05;vier(P[i+1][k],P[i+1][k+1],P[i][k+1],P[i][k],11,mal(m,zw(.9,1.08)),[u,v,u+.7,v+.15],1.1);   /* Ausschnitt zwischen den Reetbaendern: Halme ohne Streifen */}}};
  const mais=(b,t)=>{if(kahl)return;for(let Q=-t/2+.8;Q<t/2;Q+=1.6)for(let u=-b/2+.8+zw(0,1);u<b/2-zw(0,1.5);u+=1.5){if(z()<.12)continue;const x=u+zw(-.3,.3),Z=Q+zw(-.3,.3),y=g(x,Z),h=zw(1.1,1.8),c=mal(wahl(GR),zw(1.1,1.4));for(const a of[zw(0,1),zw(1.8,2.8)]){const dx=Math.cos(a)*.42,dz=Math.sin(a)*.42;vier([x-dx*.3,y,Z-dz*.3],[x+dx*.3,y,Z+dz*.3],[x+dx,y+h*.8,Z+dz],[x-dx,y+h*.8,Z-dz],11,c,[.1,0,.5,.5],1.25);}quader(x,y+h*.72,Z,.07,y+h*1.12,.07,15,15,15,stroh);}};
  const gemuese=(b,t)=>{const n=Math.max(2,Math.floor(t/1.7));for(let i=0;i<n;i++){const Q=-t/2+(i+.5)*t/n;flach(-b/2,Q-.34,b/2,Q+.34,.1,mal(acker,.92),3,1);if(!kahl){const c=wahl(GR);for(let u=-b/2+.4;u<b/2-.2;u+=zw(.9,1.35))if(z()<.85){const y=g(u,Q),r=zw(.24,.4),h=zw(.3,.5),k=mal(c,zw(.95,1.35));vier([u-r,y,Q],[u+r,y,Q],[u+r*.6,y+h,Q],[u-r*.6,y+h,Q],11,k);vier([u,y,Q-r],[u,y,Q+r],[u,y+h,Q+r*.6],[u,y+h,Q-r*.6],11,mal(k,.85));}}}};
  const ART={
    ruine:()=>{const holzig=fam==='holz'||typ==='nordam'||typ==='japan'||typ==='suedost',c=mal(holzig?holzf:lehm,holzig?.55:.82),b=zw(2.2,3.4),t=zw(1.6,2.4);
      for(const[ax,az,bx,bz]of[[-b,-t,b,-t],[b,-t,b,t],[b,t,-b,t],[-b,t,-b,-t]]){const n=Math.max(2,Math.round(Math.hypot(bx-ax,bz-az)/1.1)),voll=z();for(let i=0;i<n;i++){if(z()<.3+voll*.3)continue;const x=ax+(bx-ax)*(i+.5)/n,Q=az+(bz-az)*(i+.5)/n,y=g(x,Q),h=zw(.2,1)*(voll<.35?2.2:1);quader(x,y-.4,Q,ax===bx?.34:Math.abs(bx-ax)/n+.02,y+h,ax===bx?Math.abs(bz-az)/n+.02:.34,12,12,12,mal(c,zw(.7,1.05)));}}
      for(let i=0;i<4;i++){const x=zw(-b,b),Q=zw(-t,t),dx=zw(-2,2),dz=zw(-1.5,1.5),y=g(x,Q);vier([x,y+.08,Q],[x+dx,y+zw(.1,1.1),Q+dz],[x+dx+.14,y+zw(.2,1.2),Q+dz+.12],[x+.14,y+.2,Q+.12],15,russ);}
      for(let i=0;i<16;i++){const x=zw(-b-1,b+1),Q=zw(-t-1,t+1),y=g(x,Q),r=zw(.14,.42);quader(x,y-.1,Q,r*1.6,y+r*.8,r,12,12,12,mal(z()<.3?russ:c,zw(.7,1.1)));}},
    karren:()=>{karre(0,0,zw(-.4,.4));for(let i=0;i<4;i++){const x=zw(-2,2),Q=zw(.9,2.2);if(z()<.5)krug(x,Q,zw(.8,1.2));else quader(x,g(x,Q),Q,.6,g(x,Q)+zw(.35,.55),.5,15,15,15,holzf);}},
    heu:()=>{heuh(0,0,zw(1.1,1.5));heuh(2.4,zw(-.8,.8),zw(.8,1.2));},
    feld:v=>{const hirse=fam==='china'||typ==='afrika'||typ==='indien'||typ==='orient';if(typ==='meso'||typ==='nordam')mais(15,11);else saat(16,11,typ==='anden'||typ==='habescha'?KORN[v.k*3|0]:hirse&&v.k<.6?lin(196,164,84):KORN[v.k*3|0],typ==='afrika'?1.2:hirse&&v.k<.6?1:.55);
      if(typ==='orient'){flach(-8.6,-6.4,8.6,-5.7,.09,lin(72,92,92),6,1);for(const e of[-5.55,-6.55])zug(-8.6,e,8.6,e,'mauer',.22,lehm);}
      else if(v.k>.7&&typ==='neuzeit')for(let i=0;i<9;i++){const x=zw(-7,7),Q=zw(-4.5,4.5),y=g(x,Q);rundum(x,Q,6,[[.5,y],[.14,y+.85],[.3,y+1.15],[0,y+1.3]],11,stroh);}},
    reis:v=>{const xs=[-8.4+zw(-.8,.8),zw(-2,2),8.4+zw(-.8,.8)],zs=[-6.4+zw(-.6,.6),zw(-1.4,1.4),6.4+zw(-.6,.6)];for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1],reif=(v.k*7+i*3+j)%3|0;flach(x0+.15,z0+.15,x1-.15,z1-.15,.1,reif===1?lin(168,160,104):lin(142,168,162),3,2);
        if(!kahl)for(let a=z0+.7;a<z1-.4;a+=.95)for(let u=x0+.6+zw(0,.4);u<x1-.5;u+=.95){if(reif===2&&z()<.8)continue;const X=u+zw(-.15,.15),y=g(X,a)+.1,h=reif===1?.48:.32,c=mal(reif===1?lin(226,204,100):lin(150,186,78),zw(.95,1.25));vier([X-.24,y,a+.12],[X+.24,y,a+.12],[X+.34,y+h,a-.1],[X-.34,y+h,a-.1],11,c,[.2,0,.45,.3],1.3);}}
      for(const x of xs)zug(x,zs[0],x,zs[2],'mauer',.26,lin(178,148,104));for(const q of zs)zug(xs[0],q,xs[2],q,'mauer',.26,lin(178,148,104));},
    terrasse:v=>{for(let i=0;i<4;i++){const Q=6-i*3.6,hh=.45*i;const y=Math.max(g(-7,Q),g(7,Q),g(0,Q));quader(0,y-1,Q,15,y+.35+hh,.5,12,12,12,mal(stein,zw(.85,1)));quader(0,y-1,Q-1.8,14.6,y+.22+hh,3.1,12,12,16,acker,3,acker);
        if(!kahl)for(let u=-6.6;u<6.6;u+=1.5){if(z()<.12)continue;const c=mal(v.k<.5?lin(222,198,110):GR[i%3],zw(1,1.3));for(const e of[-1,1])vier([u,y+hh+.22,Q-1.8+e*.5],[u+1.3,y+hh+.22,Q-1.8+e*.5],[u+1.3,y+hh+.7,Q-1.8+e*.15],[u,y+hh+.7,Q-1.8+e*.15],11,c,[0,0,.5,.4]);}}},
    garten:v=>{const m=typ==='orient'||typ==='indien'||fam==='china';hecke(8.4,6.8,m?'mauer':typ==='afrika'||typ==='habescha'?'dorn':'zaun',m?1.3:.95,fam==='china'?stein:lehm,2);gemuese(6.6,5);if(v.k<.45)baum('laub',-3,-2.4,.34);},
    obst:v=>{hecke(13,11,typ==='indien'?'mauer':'zaun',1,lehm,3);const art=typ==='orient'?'olive':'laub';for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(z()<.45)baum(art,i*4.1+zw(-.6,.6),j*3.5+zw(-.5,.5),zw(.36,.5));},
    palmgarten:v=>{hecke(12,10.5,'mauer',2.1,mal(lehm,.96),2.2,zw(-2,2));flach(-5.7,-5,5.7,5,.04,lin(150,146,86),4,4);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(z()<.55)palme(i*3.6+zw(-.8,.8),j*3.2+zw(-.7,.7),zw(4.6,7.6));flach(-5.4,-1.9,5.4,-1.4,.08,lin(76,98,96),4,1);gemuese(4.4,3);},
    palmen:()=>{for(let i=0;i<4;i++)palme(zw(-3,3),zw(-3,3),zw(4.5,8));},
    bambus:()=>bambus(0,0,3),
    obstgarten:v=>{hecke(12,10.5,'mauer',2,mal(v.k<.5?stein:lehm,.95),2.2);flach(-5.7,-5,5.7,5,.04,lin(146,138,86),4,4);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(z()<.36)baum(z()<.7?'olive':'laub',i*3.6+zw(-.5,.5),j*3.2+zw(-.5,.5),zw(.34,.48));quader(4.2,g(4.2,-3.6),-3.6,2.6,g(4.2,-3.6)+2.4,2.2,3,12,12,lehm);},
    friedhof:v=>{if(v.k<.6)hecke(16,13,'mauer',.85,mal(stein,.9),3);for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){if(z()<.5)continue;const x=i*2+zw(-.4,.4),Q=j*2.3+zw(-.3,.3),y=g(x,Q),c=mal(stein,zw(.9,1.15));quader(x,y-.1,Q,.62,y+.24,1.5,12,12,12,mal(lehm,zw(.85,1.05)));quader(x,y-.1,Q-.86,.34,y+zw(.6,1.05),.14,16,16,16,c);if(z()<.3)quader(x,y-.1,Q+.82,.3,y+.5,.12,16,16,16,c);}
      baum('olive',7,-5,.4);},
    ofen:()=>{const y=g(0,0);rundum(0,0,12,[[2.6,y-.4],[2.4,y+1.8],[1.9,y+3],[1,y+3.6],[.5,y+3.7],[.45,y+4.1]],12,lin(166,108,80),3);rundum(0,0,8,[[.45,y+4.1],[0,y+4.05]],16,dunkel);vier([-.6,y,2.64],[.6,y,2.64],[.45,y+1.2,2.56],[-.45,y+1.2,2.56],16,dunkel);
      for(let k=0;k<5;k++){const x=3.6+(k%2)*1.5,Q=-2.4+(k>>1)*2.1,Y=g(x,Q);quader(x,Y-.1,Q,1.2,Y+zw(.45,1.15),1.6,12,12,12,lin(188,124,90));}for(let k=0;k<8;k++){const x=-3.4-(k%2)*.8,Q=-2+(k>>1)*1.1,Y=g(x,Q);quader(x,Y,Q,.62,Y+.14,.9,16,16,16,lehm);}krug(2.8,2.6,1.2);},
    brunnen:()=>{const y=g(0,0),n=10;rundum(0,0,n,[[1.25,y-.4],[1.25,y+.8],[.9,y+.8],[.9,y+.2]],12,stein,3);rundum(0,0,n,[[.9,y+.35],[0,y+.35]],16,lin(50,70,74));for(const e of[-1.3,1.3])quader(e,y,0,.18,y+2.3,.18,15,15,15,holzf);quader(0,y+2.2,0,2.9,y+2.36,.18,15,15,15,holzf);krug(1.9,.8);krug(2.3,.3,.8);flach(1.4,-.3,5,.3,.06,lin(76,98,96),3,1);},
    lehmhaus:v=>{const flachd=typ!=='indien'||v.k<.45,h=zw(3.2,4),o={c:v.k<.33?mal(stein,.95):wahl(putz),f:typ==='meso'?1:(v.k*4|0),dach:flachd&&!(typ==='meso'&&v.k<.5)?'flach':'stroh',rh:2,s:typ==='orient'&&v.k<.33?12:3};
      haus(-1,-.6,6,4.8,h,o);if(v.k<.7)haus(3.2,-1.2,2.6,3.6,h+(v.k<.35?1.9:-.9),Object.assign({},o,{dach:'flach'}));zug(2,1.8,4.8,1.8,'mauer',1.5,o.c);zug(4.8,1.8,4.8,.6,'mauer',1.5,o.c);krug(-3.6,2.5);if(z()<.6)krug(-3,2.8,.75);
      if(typ==='orient'&&z()<.5){const y=g(-1,3);for(const x of[-3,1])quader(x,y,3.4,.14,y+2.3,.14,15,15,15,holzf);vier([-3.2,y+2.2,3.6],[1.2,y+2.2,3.6],[1.2,y+2.6,1.8],[-3.2,y+2.6,1.8],11,reet);}},
    gehoeft:v=>{const c=wahl(putz),d=typ==='indien'?'stroh':'flach',o={c,dach:d,rh:1.8,s:3};haus(0,-4.2,9,3.8,3.8,o);haus(-5,.2,3,4.6,3,o);if(v.k<.6)haus(5,-.6,3,3.6,2.8,o);zug(-6.4,2.6,-6.4,5,'mauer',2,c);zug(6.4,-4,6.4,5,'mauer',2,c);zug(-6.4,5,-1.3,5,'mauer',2,c);zug(1.3,5,6.4,5,'mauer',2,c);
      for(let i=0;i<3;i++)krug(2+i*.7,-1.6,zw(.9,1.4));if(typ==='orient')palme(2.6,1.8,zw(4.5,6.5));else baum('laub',2.6,1.6,.36);},
    haus:v=>{const h=v.k<.4?zw(3.6,4.4):zw(5.8,6.8);haus(0,-1,v.k<.4?7.6:8.4,6,h,{dach:v.k<.5?'walm':'sattel',rh:v.k<.5?2.6:3,f:v.k*4|0,s:12});const y=g(2.4,-1);quader(2.4,y+h+1,-1,.7,y+h+3.6,.7,12,12,12,lin(150,104,84));
      hecke(9,3.2,'zaun',.9,lehm,1.6);if(z()<.6)baum('laub',-4.6,-3.2,.42);},
    wirtshaus:()=>{const h=6.8,y=g(0,0);haus(-1,-2,10,6.4,h,{dach:'walm',rh:3,f:0});haus(5.2,.6,3.6,6,3.4,{dach:'sattel',rh:1.6,f:3});for(const x of[-4,0])quader(x,y+.6,3.2,2.2,y+.76,.9,15,15,15,holzf);karre(2,5,1.5);for(let i=0;i<3;i++)rundum(-5.4+i*.7,2.2,8,[[.3,y],[.38,y+.45],[.3,y+.9],[0,y+.9]],15,holzf);},
    scheune:v=>{haus(0,-1,9,6,zw(3.2,4),{c:mal(holzf,zw(.75,.95)),f:15,s:15,gz:15,dach:'sattel',rh:2.8,zd:v.k<.5?11:8,dc:v.k<.5?mal(reet,.9):null});vier([-1.6,g(0,2),2.03],[1.6,g(0,2),2.03],[1.6,g(0,2)+2.7,2.03],[-1.6,g(0,2)+2.7,2.03],16,dunkel);karre(3,4,.3);if(z()<.6)heuh(-4,3.6,1);},
    landhaus:v=>{const y=g(0,-4),c=wahl([lin(230,218,190),lin(214,190,140),lin(222,204,188)]);haus(0,-5,13,7.4,7.2,{c,f:4+(v.k*4|0),s:5,dach:'walm',rh:3});for(const e of[-1,1]){haus(e*8.6,-2,3.8,8,3.8,{c,f:5,s:4,dach:'walm',rh:1.8});for(const x of[2.4,-2.4])quader(e*2.6+x*.4,y+8.6,-5,.6,y+11,.6,12,12,12,lin(170,140,116));}
      for(let i=0;i<4;i++)quader(-2.4+i*1.6,y,-.9,.34,y+3.4,.34,12,12,12,lin(228,220,200));quader(0,y+3.4,-1,5.8,y+3.9,.9,12,12,12,lin(228,220,200));satteldach(0,y+3.9,-1,5.8,1,1,12,c,12,c,.1);
      hecke(24,21,'mauer',1.5,lin(196,184,160),4);flach(-1.7,-.4,1.7,10.4,.07,lin(184,168,138),2,5);for(const e of[-1,1])for(let i=0;i<3;i++){if(i<2)baum(i%2?'laub':'zypresse',e*3.4,1.6+i*3.4,i%2?.3:.5);klump(e*7,g(e*7,3+i*2.6)+.5,3+i*2.6,.8,.6,LAUB[i]);}baum('laub',-10,6,.55);baum('laub',10,-8,.6);},
    muehle:v=>{const y=g(0,0),h=v.k<.6?8.4:6.6;rundum(0,0,10,[[3,y-.6],[2.2,y+h]],v.k<.6?12:15,v.k<.6?lin(218,206,184):mal(holzf,.85),3);rundum(0,0,10,[[2.5,y+h-.1],[1.7,y+h+1.3],[0,y+h+2.2]],10,lin(96,86,80));
      vier([-.55,y,2.95],[.55,y,2.95],[.5,y+1.9,2.76],[-.5,y+1.9,2.76],14,lin(190,170,140));const zz=3,cy=y+h-.6,w=zw(.15,.9);quader(0,cy-.16,2.6,.34,cy+.16,1.1,15,15,15,holzf);
      for(let k=0;k<4;k++){const a=w+k*1.5708,c=Math.cos(a),s=Math.sin(a),P=(r,q,d=0)=>[c*r-s*q,cy+s*r+c*q,zz+d];vier(P(.2,-.07),P(6.2,-.07),P(6.2,.07),P(.2,.07),15,holzf);vier(P(1.4,.1,.02),P(6,.1,.02),P(6,1.25,.02),P(1.4,1.25,.02),16,k<3?lin(226,218,196):mal(holzf,.9));
        for(let i=0;i<=5;i++)vier(P(1.4+i*.92,.07,.05),P(1.5+i*.92,.07,.05),P(1.5+i*.92,1.3,.05),P(1.4+i*.92,1.3,.05),15,holzf);vier(P(1.4,1.24,.05),P(6,1.24,.05),P(6,1.34,.05),P(1.4,1.34,.05),15,holzf);}
      for(let i=0;i<4;i++){const x=zw(-2.6,2.6),Q=zw(3.4,4.6);klump(x,g(x,Q)+.3,Q,.34,.34,lin(186,170,134));}karre(4.6,1.6,1.2);},
    kelthaus:v=>{const w=()=>mal(lin(168,140,100),zw(.8,1.05));rundhaus(-.8,-.8,zw(2.9,3.4),1.5,w());if(v.k<.55)rundhaus(3.6,1.8,1.7,1.3,w());else{for(let i=0;i<3;i++)krug(3.2+i*.6,1.4,1.1);heuh(3.8,-2.6,.8);}
      for(let i=0;i<14;i++){const a=.5+i/14*5.3,b=.5+(i+1)/14*5.3;zug(Math.sin(a)*5.8,Math.cos(a)*5.8,Math.sin(b)*5.8,Math.cos(b)*5.8,'zaun',.9,holzf);}},
    blockhaus:v=>{const b=zw(5.4,6.6),t=zw(4,4.6),y=Math.min(g(-b/2,0),g(b/2,0),g(0,-t/2),g(0,t/2)),h=2.2,c=mal(holzf,zw(.95,1.4));quader(0,y-.6,0,b-.3,y+h,t-.3,15,15,null,mal(c,.5));
      for(let i=0;i<7;i++){const y0=y+i*h/7,y1=y0+h/7*.82,k=mal(c,zw(.85,1.2));for(const e of[-1,1]){quader(0,y0,e*(t/2-.14),b+.45,y1,.26,15,15,15,k);quader(e*(b/2-.14),y0+h/14,0,.26,y1+h/14,t+.45,15,15,15,k);}}   // liegende Stämme mit überstehenden Köpfen
      satteldach(0,y+h+.1,0,b,t,t*.62,11,mal(v.k<.5?reet:lin(150,132,104),zw(.7,.95)),15,mal(c,.8),.55);vier([-.5,y,t/2+.04],[.5,y,t/2+.04],[.5,y+1.65,t/2+.04],[-.5,y+1.65,t/2+.04],16,dunkel);
      quader(b/2+.9,g(b/2+.9,.5),.5,.9,g(b/2+.9,.5)+.8,2,15,15,15,mal(holzf,.8));},
    hof:v=>{if(typ==='korea'){hanok(v);return;}if(typ==='chinanord'){nordhof(v);return;}if(typ==='chinasued'){suedhof(v);return;}const jp=typ==='japan',d=jp&&v.k<.55?'stroh':'schweif',o={dach:d,rh:d==='stroh'?3:2,s:12,f:v.k*4|0};haus(0,-4,9.6,4.8,3.4,o);haus(-5,.8,3.4,4.4,2.8,Object.assign({},o,{dach:jp?'sattel':'schweif',rh:1.4}));
      if(jp){zug(-7,5,-1.4,5,'zaun',1.3,holzf);zug(1.4,5,7,5,'zaun',1.3,holzf);zug(7,-4,7,5,'zaun',1.3,holzf);zug(-7,3.2,-7,5,'zaun',1.3,holzf);}
      else{if(v.k<.6)haus(5,.8,3.4,4.4,2.8,Object.assign({},o,{rh:1.4}));const c=v.k<.5?lin(196,176,146):lin(170,166,158);for(const[a,b,e,f]of[[-7,5,-1.5,5],[1.5,5,7,5],[7,-6,7,5],[-7,-6,-7,5],[-7,-6,7,-6]]){zug(a,b,e,f,'mauer',2,c);zug(a,b,e,f,'mauer',2.14,lin(96,94,92));}
        const y=g(0,5);for(const e of[-1.3,1.3])quader(e,y,5,.36,y+2.6,.5,15,15,15,holzf);schweif(0,y+2.6,5,3,.8,.8,8,dach[0],.4,.2);}
      krug(2.6,-1,1.3);krug(3.3,-.8);if(z()<.5)baum('laub',3.6,2.4,.34);},
    speicher:v=>{if(typ==='afrika'||typ==='habescha'){for(const[x,Q,r]of[[0,0,1.1],[2.2,.8,.8]]){const y=g(x,Q);for(let i=0;i<4;i++)quader(x+(i%2-.5)*r,y-.1,Q+((i>>1)-.5)*r,.3,y+.45,.3,12,12,12,stein);rundum(x,Q,9,[[r*.7,y+.45],[r*1.1,y+1.2],[r*.9,y+1.9]],12,lehm);rundum(x,Q,9,[[r*1.25,y+1.8],[0,y+3]],11,stroh);}return;}
      if(typ==='anden'){rundhaus(0,0,1.7,2.4,mal(stein,.95));return;}const y=g(0,0),d=typ==='china'?'schweif':typ==='japan'&&v.k<.5?'schweif':'stroh',c=typ==='china'?wahl(putz):mal(holzf,.95);for(const x of[-1.5,0,1.5])for(const q of[-1.1,1.1]){quader(x,y-.3,q,.22,y+1.2,.22,15,15,15,holzf);quader(x,y+1.2,q,.55,y+1.32,.55,15,15,15,mal(holzf,.8));}
      quader(0,y+1.32,0,3.8,y+3,2.8,15,15,15,c);if(d==='schweif')schweif(0,y+3,0,3.8,2.8,1.5,8,dach[0],.6,.25);else walmdach(0,y+3,0,3.8,2.8,1.9,11,mal(stroh,.95),.55);vier([-.5,y+1.4,1.42],[.5,y+1.4,1.42],[.5,y+2.6,1.42],[-.5,y+2.6,1.42],16,dunkel);vier([-.4,y,2.7],[.4,y,2.7],[.4,y+1.35,1.45],[-.4,y+1.35,1.45],15,holzf);},
    schrein:()=>{const y=g(0,0);quader(0,y-.6,0,5,y+.55,4.4,12,12,12,stein);quader(0,y+.55,-.4,2.8,y+3,2.4,14,12,null,typ==='indien'?lin(226,214,190):mal(holzf,.8));
      if(typ==='indien'){for(let i=0;i<4;i++)quader(0,y+3+i*.55,-.4,2.6-i*.6,y+3.55+i*.55,2.2-i*.5,12,12,12,lin(226,214,190));rundum(0,-.4,8,[[.3,y+5.2],[.5,y+5.55],[0,y+6]],12,lin(200,150,90));}else schweif(0,y+3,-.4,2.8,2.4,1.8,8,dach[0],.9,.4);
      for(const x of[-1.9,1.9]){quader(x,y+.55,1.5,.4,y+1.4,.4,16,16,16,stein);quader(x,y+1.4,1.5,.6,y+1.75,.6,12,12,12,stein);}for(let i=0;i<2;i++)quader(0,y-.6,2.4+i*.4,1.8,y+.35-i*.18,.5,12,12,12,stein);baum(typ==='indien'?'laub':'pinie',-4,-1,.55);},
    pfahlhaus:v=>{const y=g(0,0),b=6.6,t=4.8;for(const x of[-b/2+.3,0,b/2-.3])for(const q of[-t/2+.3,t/2-.3])quader(x,y-.4,q-.6,.24,y+1.9,.24,15,15,15,holzf);quader(0,y+1.75,.1,b+.5,y+1.95,t+1.6,15,15,15,mal(holzf,.85));
      quader(0,y+1.95,-.6,b,y+4.3,t,v.k*4|0,15,null,mal(holzf,zw(.85,1.15)));satteldach(0,y+4.3,-.6,b,t,3.1,11,mal(stroh,zw(.82,1)),15,holzf,.8);
      vier([1.6,y,4],[2.6,y,4],[2.6,y+1.9,2.4],[1.6,y+1.9,2.4],15,holzf);for(let i=-3;i<=0;i++)quader(i*1.05,y+1.95,2.5,.1,y+2.85,.1,15,15,15,holzf);quader(-1.6,y+2.8,2.5,3.3,y+2.9,.1,15,15,15,holzf);krug(-2,1.2,1.2);},
    langhaus:v=>{const b=zw(9.5,12.5),t=zw(5,5.8),y=g(0,0),c=mal(holzf,zw(.72,1.05));quader(0,y-.8,0,b,y+2.1,t,v.k<.5?1:0,15,null,v.k<.6?c:wahl(putz));
      for(let x=-b/2;x<=b/2+.1;x+=b/5)for(const e of[-1,1])quader(x,y-.4,e*(t/2+.05),.18,y+2.2,.18,15,15,15,holzf);satteldach(0,y+2.1,0,b,t,t*.66,11,mal(stroh,zw(.78,1)),15,c,.75);
      for(const e of[-1,1])for(const s of[-1,1])vier([e*(b/2+.7),y+2.1+t*.66-.25,s*.14],[e*(b/2+.72),y+2.1+t*.66-.25,s*.14+.01],[e*(b/2+.72),y+2.1+t*.66+.7,-s*.5],[e*(b/2+.7),y+2.1+t*.66+.7,-s*.5+.14],15,holzf);
      zug(-b/2,t/2+2.4,-1.6,t/2+2.4,'zaun',.95,holzf);for(let i=0;i<3;i++){const x=b/2+1,Q=-1+i*.5;quader(x,g(x,Q),Q,1.6,g(x,Q)+.3+i*.1,.42,15,15,15,mal(holzf,zw(.7,1)));}},
    grubenhaus:()=>{const y=g(0,0);quader(0,y-.6,0,4,y+.55,3.2,15,15,null,mal(holzf,.7));satteldach(0,y+.55,0,4,3.2,2.3,11,mal(reet,zw(.75,1)),15,mal(holzf,.6),.55);vier([2.04,y,-.5],[2.04,y,.5],[2.04,y+1.25,.5],[2.04,y+1.25,-.5],16,dunkel);krug(2.8,1,.9);},
    pferch:v=>{hecke(9,7.6,typ==='afrika'||typ==='habescha'?'dorn':typ==='anden'?'mauer':'zaun',typ==='anden'?.9:1.15,mal(stein,.9),2);flach(-4,-3.4,4,3.4,.05,lin(128,108,78),3,3);
      for(let i=0;i<5;i++){const x=zw(-3,3),Q=zw(-2.6,2.6),y=g(x,Q),c=typ==='anden'?lin(208,190,160):wahl(FELL),a=z()<.5?1:-1;klump(x,y+.72,Q,.48,.34,c);klump(x+a*.34,y+.7,Q,.42,.3,c);klump(x+a*.72,y+(typ==='anden'?1.35:.98),Q,.18,typ==='anden'?.35:.2,c);for(const[dx,dz]of[[-.2,-.2],[-.2,.2],[.35,-.2],[.35,.2]])quader(x+a*dx,y,Q+dz,.09,y+.5,.09,15,15,15,mal(c,.6));}},
    rindenhaus:()=>{const y=g(0,0),b=11,t=5.6,c=lin(188,154,116);const R=[[t/2,0],[t/2*.98,1.9],[t/2*.7,3.3],[t/2*.3,4],[0,4.15]];for(const e of[-1,1])for(let i=0;i<R.length-1;i++)for(let k=0;k<6;k++){const a=-b/2+k*b/6,d=a+b/6,m=mal(c,zw(.78,1.12));vier([a,y+R[i][1]-(i?0:.5),e*R[i][0]],[d,y+R[i][1]-(i?0:.5),e*R[i][0]],[d,y+R[i+1][1],e*R[i+1][0]],[a,y+R[i+1][1],e*R[i+1][0]],15,m);}
      for(const e of[-1,1]){for(let i=0;i<R.length-1;i++)vier([e*b/2,y+R[i][1]-(i?0:.5),R[i][0]],[e*b/2,y+R[i][1]-(i?0:.5),-R[i][0]],[e*b/2,y+R[i+1][1],-R[i+1][0]],[e*b/2,y+R[i+1][1],R[i+1][0]],15,mal(c,.8));vier([e*(b/2+.02),y,-.5],[e*(b/2+.02),y,.5],[e*(b/2+.02),y+1.8,.5],[e*(b/2+.02),y+1.8,-.5],16,dunkel);}
      for(const x of[-3,1.4])quader(x,y+3.9,0,.5,y+4.3,1.2,16,16,16,dunkel);},
    gestell:()=>{const y=g(0,0);for(const x of[-1.8,0,1.8])quader(x,y-.2,0,.12,y+2,.12,15,15,15,holzf);for(const h of[1.2,1.95])quader(0,y+h,0,3.9,y+h+.08,.1,15,15,15,holzf);for(let i=0;i<9;i++){const x=-1.6+i*.4;vier([x,y+1.25,.06],[x+.2,y+1.25,.06],[x+.2,y+1.95,.02],[x,y+1.95,.02],11,i%3?lin(198,160,80):lin(150,90,60));}for(let i=0;i<3;i++)krug(zw(-1.5,1.5),zw(.9,1.8));},
    steinhaus:v=>{const c=mal(stein,zw(.8,1.02)),o={c,s:12,f:12,gz:12,dach:'stroh',rh:2.8};haus(-.4,-.6,6.2,4.4,2.6,o);vier([-.9,g(0,2),1.64],[.1,g(0,2),1.64],[0,g(0,2)+1.7,1.64],[-.8,g(0,2)+1.7,1.64],16,dunkel);zug(-4,3,-1.4,3,'mauer',.8,c);zug(.8,3,3.6,3,'mauer',.8,c);if(v.k<.5)rundhaus(3.8,-1.6,1.3,2,c);krug(2.4,2);},
    rundhof:v=>{const st=typ==='habescha',c=()=>st?mal(stein,zw(.82,1)):wahl(putz);rundhaus(-1.2,-2.6,2.5,2.2,c());rundhaus(3.4,.4,1.8,1.9,c());if(v.k<.65)rundhaus(-3.8,1.8,1.7,1.8,c());if(v.k<.3)haus(2.6,-3.8,3.2,3,2.4,{c:c(),dach:'stroh',rh:1.6});
      for(const[a,b,d,e]of[[-6,-5.6,6,-5.6],[6,-5.6,6,5],[-6,-5.6,-6,5],[-6,5,-1.4,5],[1.6,5,6,5]])zug(a,b,d,e,st?'mauer':v.k<.5?'dorn':'zaun',st?1.1:1.2,stein);krug(.4,.6,1.3);krug(1,.9);}};
  /* Korea: Hanok – Steinsockel, helle Wände zwischen dunklem Holz, geschwungenes graues Ziegeldach, Ondol-Kamin, niedrige Feldsteinmauer mit Ziegelkappe */
  function hanok(v){const wand=lin(232,224,206),ho=lin(74,56,40),grau=lin(104,108,112),
    fl=(x,zz,b,t,dach_)=>{const y=Math.min(g(x-b/2,zz),g(x+b/2,zz),g(x,zz-t/2),g(x,zz+t/2));quader(x,y-.6,zz,b+.5,y+.55,t+.5,12,12,12,mal(stein,.9),1.5);quader(x,y+.55,zz,b,y+2.6,t,16,16,null,wand);
      for(let i=0;i<=Math.round(b/1.9);i++){const X=x-b/2+i*b/Math.round(b/1.9);quader(X,y+.55,zz+t/2+.04,.15,y+2.6,.1,15,15,15,ho);}for(const h of[.6,1.45,2.45])quader(x,y+h,zz+t/2+.06,b+.1,y+h+.12,.08,15,15,15,ho);
      for(let i=0;i<Math.round(b/1.9);i+=2){const X=x-b/2+(i+.5)*b/Math.round(b/1.9);vier([X-.5,y+.72,zz+t/2+.03],[X+.5,y+.72,zz+t/2+.03],[X+.5,y+2.4,zz+t/2+.03],[X-.5,y+2.4,zz+t/2+.03],16,lin(150,128,96));}
      if(dach_)walmdach(x,y+2.6,zz,b,t,1.7,11,mal(stroh,zw(.82,.95)),.7);else{schweif(x,y+2.65,zz,b,t,1.55,8,mal(grau,zw(.9,1.08)),1.0,.36);quader(x,y+4.1,zz,Math.max(.6,b-t)+.5,y+4.36,.34,8,8,8,mal(grau,.6));}};
    fl(0,-3.6,8.4,3.8,false);fl(-4.6,.6,3.2,3.6,v.k>.62);const y=g(3.6,-6);quader(5,y-.3,-4.6,.75,y+2.3,.75,12,12,12,mal(stein,.75),1);quader(5,y+2.3,-4.6,1.0,y+2.45,1.0,8,8,8,mal(grau,.6));   // Ondol-Kamin neben dem Haus
    const st=mal(stein,.95);for(const[a,b,e,f]of[[-7,5,-1.3,5],[1.3,5,7,5],[7,-6.4,7,5],[-7,-6.4,-7,5],[-7,-6.4,7,-6.4]]){zug(a,b,e,f,'mauer',1.05,st);zug(a,b,e,f,'kappe',1.07,mal(grau,.7));}
    const y5=g(0,5);for(const e of[-1.15,1.15])quader(e,y5,5,.24,y5+2.1,.3,15,15,15,ho);schweif(0,y5+2.1,5,2.4,.9,.7,8,grau,.45,.18);for(let i=0;i<5;i++)krug(2.6+(i%3)*.75,.6+(i/3|0)*.8,1.05+(i%2)*.3);}
  /* Nordchina: Lehmziegel, gerade Satteldächer mit grauen Ziegeln, hohe Lehmmauern, kahler Hof */
  function nordhof(v){const c=v.k<.5?lin(190,160,116):lin(168,148,118),grau=lin(112,110,106),
    fl=(x,zz,b,t,h)=>{const y=Math.min(g(x-b/2,zz),g(x+b/2,zz),g(x,zz-t/2),g(x,zz+t/2));quader(x,y-.6,zz,b,y+h,t,12,12,null,c,1.4);satteldach(x,y+h,zz,b,t,t*.3,8,mal(grau,zw(.85,1.05)),12,c,.25);quader(x,y+h+t*.3-.05,zz,b+.6,y+h+t*.3+.18,.28,8,8,8,mal(grau,.65));
      vier([x-.5,y,zz+t/2+.03],[x+.5,y,zz+t/2+.03],[x+.5,y+2,zz+t/2+.03],[x-.5,y+2,zz+t/2+.03],16,lin(96,58,40));for(const e of[-1,1])vier([x+e*b*.3-.5,y+1,zz+t/2+.03],[x+e*b*.3+.5,y+1,zz+t/2+.03],[x+e*b*.3+.5,y+1.9,zz+t/2+.03],[x+e*b*.3-.5,y+1.9,zz+t/2+.03],16,lin(176,164,138));};
    fl(0,-3.8,9.2,4,3);fl(-5,.9,3,4.2,2.5);if(v.k<.65)fl(5,.9,3,4.2,2.5);for(const[a,b,e,f]of[[-7,5,-1.2,5],[1.2,5,7,5],[7,-6.2,7,5],[-7,-6.2,-7,5],[-7,-6.2,7,-6.2]])zug(a,b,e,f,'mauer',2.3,mal(c,.94));
    const y=g(0,5);for(const e of[-1.15,1.15])quader(e,y,5,.5,y+2.6,.7,12,12,12,c);satteldach(0,y+2.6,5,2.8,.9,.55,8,grau,12,c,.2);krug(2.4,-.6,1.2);krug(3,-.3,.9);}
  /* Südchina: weiße Wände, schwarze Ziegel, Stufengiebel (Pferdekopfmauern) */
  function suedhof(v){const w=lin(236,232,222),sw=lin(62,66,74),
    fl=(x,zz,b,t,h)=>{const y=Math.min(g(x-b/2,zz),g(x+b/2,zz),g(x,zz-t/2),g(x,zz+t/2)),rh=t*.3;quader(x,y-.6,zz,b,y+h,t,16,16,null,w);satteldach(x,y+h,zz,b,t,rh,8,mal(sw,zw(.9,1.1)),12,w,.3);
      for(const e of[-1,1]){const X=x+e*(b/2+.02);for(const[q,hh]of[[.9,.42],[.56,rh*.75+.45],[.24,rh+.62]]){quader(X,y+h-.2,zz,.3,y+h+hh,t*q+.25,16,16,16,w);quader(X,y+h+hh,zz,.46,y+h+hh+.16,t*q+.55,8,8,8,sw);}}
      vier([x-.55,y,zz+t/2+.03],[x+.55,y,zz+t/2+.03],[x+.55,y+2,zz+t/2+.03],[x-.55,y+2,zz+t/2+.03],16,dunkel);for(const e of[-1,1])vier([x+e*b*.3-.3,y+h-1.1,zz+t/2+.03],[x+e*b*.3+.3,y+h-1.1,zz+t/2+.03],[x+e*b*.3+.3,y+h-.6,zz+t/2+.03],[x+e*b*.3-.3,y+h-.6,zz+t/2+.03],16,dunkel);};
    fl(0,-3.6,8.6,4.4,4.4);fl(-5,.9,3.2,4,3);if(v.k<.6)fl(5,.9,3.2,4,3);for(const[a,b,e,f]of[[-7,5,-1.3,5],[1.3,5,7,5],[7,-6,7,5],[-7,-6,-7,5],[-7,-6,7,-6]]){zug(a,b,e,f,'putz',2,w);zug(a,b,e,f,'kappe',2,sw);}
    krug(2.6,-.4,1.2);if(v.k>.4)baum('laub',3.6,2.4,.34);}
  for(const v of L){const f=ART[v.art];if(!f)continue;ort(v.x,H(v.x,v.z),v.z,v.ry);f(v);}
  ort(0,0,0,0);}
/* ---- Hausmix Byzanz, Süden, Orient (Mittelalter, 28.12.): eigene Musterhäuser für HAUS.stadt aus denselben Bildern (Putz, Bruchstein, Ziegel, Holz), kein neuer Grafikspeicher.
   L-Einträge wie beim Fachwerk (NEUH): Haus {x,y,z,ry,b,t,h,r,pi}, großer Bau {kirche:1,art,s}. Grundflächen bleiben die des Bebauungsplans. ---- */
const PUTZ={byz:['#c9a583','#d8c5a2','#b98c70','#cbb795','#c7996b','#b7a68a','#d3b794','#bfa183'],sued:['#d9c39a','#cf9d66','#c4836a','#e0d3b6','#d2b27a','#bda986','#cc9f82','#ddc9a2'],orient:['#d9bd8e','#cfa877','#e2cfa8','#c4a07a','#dcc7a0','#b9986f','#e8dcc0','#c9ad84']};
/* Mitteleuropa bleibt Fachwerk ('nord' → null). Kultur = Mehrheit der Verteidiger */
function mixWahl(o){const{kultur,orient,klima}=o,k=kultur||'';if(orient)return'orient';if(/griech/.test(k))return'byz';if(/arab|semit|berber|pers|aegypt|kaukas/.test(k))return'orient';if(/iberisch|latein|punisch/.test(k))return klima==='schnee'?null:'sued';return klima==='mittelmeer'&&!/german|nord|slaw|brit|kelt/.test(k)?'sued':null;}
function mix(L,Z,bau){const K=HAUS.kit;K.material();const{q4,kasten,rohr,wo,rein,mal,lin,UV,zw}=K;
  const BS=[.84,.78,.66],ZB=[.92,.70,.56],DU=[.16,.13,.10],HO=lin('#76573a'),HG=lin('#8d7a60'),W1=[1,1,1],bodenC=[.86,.74,.56],dachC=bau==='byz'?[[1,.86,.74],[.92,.76,.66],[1.06,.94,.8]]:[[1.08,.9,.74],[1,.84,.72],[.94,.82,.72],[1.12,.98,.82]],LD=['#5c6a4e','#7a5236','#4e5d66','#80683f'].map(lin);
  const det=()=>K.DET;
  /* Viereck mit Bild im festen Maßstab */
  const f=(m,a,b,c,d,col)=>{const w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||Math.hypot(c[0]-d[0],c[1]-d[1],c[2]-d[2]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);q4(m,a,b,c,d,UV(m,w,h),col);};
  const flaeche=(x0,y0,x1,y1,zz,m,col)=>f(m,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],col);
  /* Öffnung in der Wandebene z=0 (Blick nach +z): dunkle Fläche, Gewände, Bogen, Läden */
  const oeff=(x,y,b,h,o={})=>{const m=o.rahmen||'stein',rc=o.rc||mal(BS,1.05),r=b/2,cx=x+r,or_=bau==='orient',n=det()||or_?3:6;flaeche(x,y,x+b,y+h,.02,'glas',o.tor?[.25,.18,.12]:[.55,.55,.55]);
    if(o.bogen&&!(or_&&det()===2)){for(let i=0;i<n;i++){const a=Math.PI*i/n,c=Math.PI*(i+1)/n,P=(w,q,zz=.025)=>[cx-Math.cos(w)*q,y+h+Math.sin(w)*q,zz];q4('glas',[cx,y+h,.02],[cx,y+h,.02],P(c,r,.02),P(a,r,.02),[[0,0],[0,0],[1,1],[0,1]],o.tor?[.25,.18,.12]:[.55,.55,.55]);if(det()<2)f(m,P(a,r,.05),P(c,r,.05),P(c,r+.2,.05),P(a,r+.2,.05),rc);}}
    if(det()===2)return;
    if(o.tor){for(let i=0;i<4;i++)kasten('holz',x+i*b/4+.01,y,-.01,x+(i+1)*b/4-.01,y+h,.05,mal(HO,zw(.6,.85)),'h');}
    if(or_&&det())return;
    if(det()===0||!o.bogen){kasten(m,x-.14,y-.12,-.02,x+b+.14,y,.12,rc,'h');if(!o.bogen)kasten(m,x-.14,y+h,-.02,x+b+.14,y+h+.16,.08,rc,'h');}
    if(det())return;
    if(or_){if(o.gitter)for(const q of[.33,.67])kasten('holz',x+b*q-.025,y,.02,x+b*q+.025,y+h,.07,mal(HO,.7),'hou');return;}   // Orient: tiefe Leibung ohne Rahmenwerk, spart Dreiecke
    for(const e of[x-.09,x+b])kasten(m,e,y,-.02,e+.09,y+h,.06,rc,'hou');
    if(!o.tor)kasten('holz',cx-.025,y,.02,cx+.025,y+h,.05,mal(HO,1.1),'h');
    if(o.laden)for(const s of[-1,1])wo(s<0?x-.02:x+b+.02,y,.07,s<0?-.22:.22,()=>{const X=s<0?-r-.04:0;kasten('holz',X,0,0,X+r+.04,h,.05,o.laden);for(const q of[.18,.78])kasten('holz',X,h*q,.05,X+r+.04,h*q+.07,.07,mal(o.laden,.6));});
    if(o.gitter)for(let i=1;i<4;i++)kasten('holz',x+b*i/4-.02,y,.02,x+b*i/4+.02,y+h,.07,mal(HO,.7),'h');};
  /* Fensterreihe einer Wand der Breite w */
  const reihe=(w,y,b,h,o,abst=2.2,doppelt)=>{const n=Math.max(1,Math.floor((w-.8)/abst));for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;if(doppelt&&(i+n)%2){oeff(x-b-.08,y,b*.85,h,o);oeff(x+.08+b*.15,y,b*.85,h,o);}else oeff(x-b/2,y,b,h,o);}};
  /* Wand mit Sockel und (Byzanz) Ziegelbändern */
  const wand=(w,h,m,col,band,y0=0)=>{flaeche(-w/2,y0-(y0?0:.3),w/2,h,0,m,col);if(band&&det()<2)for(let y=y0+.9;y<h-.3;y+=1.35)flaeche(-w/2,y,w/2,y+.34,.012,'ziegel',ZB);};
  const vierSeiten=(w,d,fn)=>{wo(0,0,d/2,0,()=>fn(w,0));wo(w/2,0,0,Math.PI/2,()=>fn(d,1));wo(0,0,-d/2,Math.PI,()=>fn(w,2));wo(-w/2,0,0,-Math.PI/2,()=>fn(d,3));};
  /* Dächer */
  const walm=(w,d,y,st,col,ue=.35)=>{const x=w/2+ue,zz=d/2+ue,H=Math.min(x,zz)*st,lang=x>=zz,a=lang?x-zz:0,b=lang?0:zz-x,A=[-x,y,zz],B=[x,y,zz],C=[x,y,-zz],D=[-x,y,-zz],F=[-a,y+H,b],G=[a,y+H,b],Q=[-a,y+H,-b],R=[a,y+H,-b];
    f('ziegel',A,B,lang?G:G,lang?F:F,col);f('ziegel',C,D,Q,R,mal(col,.94));f('ziegel',B,C,R,G,mal(col,.97));f('ziegel',D,A,F,Q,mal(col,.97));
    if(det()<2){for(const[p,q]of[[A,B],[B,C],[C,D],[D,A]])f('holz',[p[0],y-.1,p[2]],[q[0],y-.1,q[2]],q,p,mal(HO,.8));
      if(lang)kasten('ziegel',-a,y+H-.04,-.12,a,y+H+.09,.12,mal(col,.75));else kasten('ziegel',-.12,y+H-.04,-b,.12,y+H+.09,b,mal(col,.75));}return H;};
  const sattel=(w,d,y,st,col,m,wc,ue=.4)=>{const x=w/2+ue*.6,hz=d/2+ue,H=d/2*st,ya=y-ue*st;f('ziegel',[-x,ya,hz],[x,ya,hz],[x,y+H,0],[-x,y+H,0],col);f('ziegel',[x,ya,-hz],[-x,ya,-hz],[-x,y+H,0],[x,y+H,0],mal(col,.94));
    for(const s of[-1,1])q4(m,[s*w/2,y,s*d/2],[s*w/2,y,-s*d/2],[s*w/2,y+H,0],[s*w/2,y+H,0],UV(m,d,H),wc);
    if(det()<2){for(const s of[-1,1])f('holz',[-x,ya-.1,s*hz],[x,ya-.1,s*hz],[x,ya,s*hz],[-x,ya,s*hz],mal(HO,.8));kasten('ziegel',-x,y+H-.04,-.12,x,y+H+.09,.12,mal(col,.75));}return H;};
  const flachdach=(w,d,y,m,col,p=.55)=>{flaeche_o(-w/2,-d/2,w/2,d/2,y,'erde',bodenC);
    if(bau==='orient'&&det()===2){vierSeiten(w,d,B=>flaeche(-B/2,y,B/2,y+p,0,m,col));return;}   /* fern: Bruestung nur als Aussenflaeche */
    for(const s of[-1,1]){kasten(m,-w/2,y,s*d/2-(s>0?.28:0),w/2,y+p,s*d/2+(s<0?.28:0),col,'u');kasten(m,s*w/2-(s>0?.28:0),y,-d/2+.28,s*w/2+(s<0?.28:0),y+p,d/2-.28,col,'u');}};
  const flaeche_o=(x0,z0,x1,z1,y,m,col)=>f(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col);
  const kuppel=(x,y,zz,r,h,m,col,tambur=0,tc,tm)=>{if(m==='putz')col=mal(col,.82);const n=det()===2?7:det()?(bau==='orient'?8:10):14;wo(x,y,zz,0,()=>{if(tambur){rohr(tm||m,r*1.04,r*1.04,tambur,n,tc||col,1);if(bau==='orient'?!det():det()<2)for(let i=0;i<8;i++)wo(0,0,0,i*Math.PI/4,()=>oeff(-.18,tambur*.3,.36,tambur*.38,{bogen:1,rahmen:'ziegel',rc:ZB}));}
      const R=[[1,0],[.93,.38],[.72,.70],[.40,.91],[0,1]];for(let i=0;i<R.length-1;i++)wo(0,tambur+R[i][1]*h,0,0,()=>rohr(m,r*1.08*R[i][0],r*1.08*R[i+1][0],(R[i+1][1]-R[i][1])*h,n,col,1));});};
  /* Arkade vor dunkler Laibung: Pfeiler, Bögen, Zwickel */
  const arkade=(w,h,n,m,col)=>{const b=w/n;flaeche(-w/2,0,w/2,h,.015,'glas',[.45,.4,.34]);for(let i=0;i<=n;i++){const x=-w/2+i*b;kasten(m,x-.22,-.2,0,x+.22,h,.3,col,'h');}
    const k=det()?4:8,r=b/2-.22,ya=h-r-.2;for(let i=0;i<n;i++){const cx=-w/2+(i+.5)*b;for(let j=0;j<k;j++){const a=Math.PI*j/k,c=Math.PI*(j+1)/k,P=w_=>[cx-Math.cos(w_)*r,ya+Math.sin(w_)*r,.3],T=w_=>[cx-Math.cos(w_)*r,h,.3];f(m,P(a),P(c),T(c),T(a),col);if(det()===0)f('ziegel',[...P(a).slice(0,2),.31],[...P(c).slice(0,2),.31],[cx-Math.cos(c)*(r+.14),ya+Math.sin(c)*(r+.14),.31],[cx-Math.cos(a)*(r+.14),ya+Math.sin(a)*(r+.14),.31],ZB);}}
    flaeche(-w/2,h-.2,w/2,h+.05,.32,m,mal(col,1.08));};
  const kamin=(x,y,zz,c)=>{kasten('stein',x-.24,y-.4,zz-.24,x+.24,y+1,zz+.24,c,'u');kasten('ziegel',x-.32,y+1,zz-.32,x+.32,y+1.1,zz+.32,ZB);};
  const gitterErker=(x,y,b,h)=>{kasten('holz',x,y,0,x+b,y+h,.55,mal(HO,1.05),'h');kasten('holz',x-.12,y+h,-.02,x+b+.12,y+h+.1,.72,mal(HG,.9));flaeche(x+.12,y+.25,x+b-.12,y+h-.2,.56,'glas',[.35,.3,.25]);
    if(!det()){for(let i=1;i<4;i++)kasten('holz',x+b*i/4-.02,y+.25,.55,x+b*i/4+.02,y+h-.2,.6,mal(HG,1.1),'h');for(let i=1;i<3;i++)kasten('holz',x+.1,y+.25+(h-.45)*i/3-.02,.55,x+b-.1,y+.25+(h-.45)*i/3+.02,.6,mal(HG,1.1),'h');for(const e of[x+.15,x+b-.27])kasten('holz',e,y-.45,0,e+.12,y,.42,mal(HO,.7),'h');}};
  const PU=W1;   // Putz trägt die Farbe der Instanz
  /* ---- Wohnhäuser: (w,d,g,i) um die Mitte, Front +z ---- */
  const HAUSBAU={
    byz:(w,d,g,i)=>{const h=[3.3,5.9,8.3][g],stein=i%3!==1,dc=dachC[i%3],erker=g&&i%3===1,h0=2.9,vor=erker?.55:0,ark=g&&i%4===2,m=stein?'stein':'putz',c=stein?BS:PU;
      vierSeiten(w,d,(B,s)=>{const unten=erker&&s===0?h0:h;wand(B,unten,erker?'stein':m,erker?BS:c,stein||erker);
        if(s===0){if(ark)arkade(B-.3,h0,Math.max(2,Math.round(B/2.2)),'stein',BS);else{oeff(i%2?-B/2+.6:B/2-1.7,0,1.1,1.65,{bogen:1,tor:1,rahmen:'ziegel',rc:ZB});oeff(i%2?B/2-1.5:-B/2+.8,1.2,.75,.8,{gitter:1,rahmen:'ziegel',rc:ZB});}}
        if(!erker||s)for(let e=1;e<=g;e++)if(s===0||(s+i+e)%2===0)reihe(B,e*2.75+.45,.62,1.05,{bogen:1,rahmen:'ziegel',rc:ZB},2.3,s===0);
        if(!g&&s&&(s+i)%2)oeff(-.35,1.3,.7,.75,{rahmen:'ziegel',rc:ZB});});
      if(erker){wo(0,0,d/2+vor,0,()=>{wand(w,h,'putz',PU,0,h0);for(let e=1;e<=g;e++)reihe(w,e*2.75+.55,.66,1.05,{bogen:1,rahmen:'ziegel',rc:ZB},2.1,1);});for(const s of[-1,1])f('putz',[s*w/2,h0,d/2+(s>0?vor:0)],[s*w/2,h0,d/2+(s>0?0:vor)],[s*w/2,h,d/2+(s>0?0:vor)],[s*w/2,h,d/2+(s>0?vor:0)],PU);
        f('holz',[-w/2,h0,d/2],[w/2,h0,d/2],[w/2,h0,d/2+vor],[-w/2,h0,d/2+vor],mal(HO,.6));for(let k=0,n=Math.round(w/1.5);k<=n;k++){const x=-w/2+.15+(w-.3)*k/n;rein(new THREE.Matrix4().makeRotationX(.72).setPosition(x,h0-.5,d/2),()=>kasten('stein',-.11,0,-.05,.11,.82,.17,mal(BS,.9)));}}
      wo(0,0,vor/2,0,()=>{if(i%4===3||!g)sattel(w,d+vor,h,.34,dc,m,c);else walm(w,d+vor,h,.42,dc);});if(det()<2&&i%2)kamin(w*.24,h+.7,-d*.18,mal(BS,.85));},
    sued:(w,d,g,i)=>{const h=[3.4,6,8.4][g],stein=i%2===0,m=stein?'stein':'putz',c=stein?mal(BS,[1,1.08,.94][i%3]):PU,dc=dachC[i%4],laden=LD[i%4],ark=g&&i%5===2,loggia=g>1&&i%3===0,h0=2.9;
      vierSeiten(w,d,(B,s)=>{wand(B,loggia&&s===0?h-2.3:h,ark&&s===0?'stein':m,ark&&s===0?BS:c);
        if(s===0){if(ark)arkade(B-.3,h0,Math.max(2,Math.round(B/2.4)),'stein',BS);else{const tx=i%2?-B/2+.55:B/2-1.65;oeff(tx,0,1.1,1.75,{bogen:1,tor:1});oeff(i%2?B/2-1.55:-B/2+.7,1.15,.8,.95,{gitter:1});if(B>5.6)oeff(-.3,1.15,.7,.9,{gitter:1});}}
        for(let e=1;e<=(loggia&&s===0?g-1:g);e++)if(s===0||(s+i+e)%3!==0)reihe(B,e*2.75+.5,.78,1.15,{laden:s===0||det()===0&&e===1?laden:null,bogen:i%4===3&&e===1},2.4);
        if(!g&&s&&(s+i)%2)oeff(-.35,1.4,.7,.8,{laden});});
      if(loggia){const y=h-2.3,n=Math.max(2,Math.round(w/1.8));flaeche(-w/2,y,w/2,h,d/2-1.3,'putz',mal(PU,.45));f('holz',[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,d/2-1.3],[-w/2,y,d/2-1.3],HO);for(let k=0;k<=n;k++){const x=-w/2+.14+(w-.28)*k/n;kasten(stein?'stein':'putz',x-.14,y,d/2-.28,x+.14,h-.2,d/2,c,'u');}kasten('holz',-w/2,h-.24,d/2-.3,w/2,h,d/2+.02,HO);kasten('holz',-w/2,y+.85,d/2-.1,w/2,y+.95,d/2,HO);}
      if(i%4===1&&g)walm(w,d,h,.38,dc,.55);else sattel(w,d,h,.4,dc,m,c,.55);if(det()<2)kamin(w*(i%2?.26:-.26),h+.5,-d*.2,mal(BS,.9));},
    orient:(w,d,g,i)=>{const h=[3.4,6,8.2][g],stein=i%4===1,m=stein?'stein':'putz',c=stein?mal(BS,1.04):PU,hof=w>=5.4&&d>=5.4&&i%3!==2,fl=(B,s,yy)=>{if(det()===2&&s)return;if(s===0){oeff(i%2?-B/2+.6:B/2-1.6,0,1,1.7,{bogen:i%2,tor:1});if(g&&i%3===0)gitterErker(i%2?.0:-Math.min(2.2,B-1),3.1,Math.min(2.2,B-1.4),1.9);else if(g)reihe(B,3.5,.6,.95,{gitter:1,bogen:i%3===1},2.4);else oeff(i%2?B/2-1.4:-B/2+.7,1.9,.6,.6,{gitter:1});}
          else if((s+i)%2===0)reihe(B,yy-1.5,.5,.7,{gitter:1,bogen:s===2&&i%2},2.8);if(s===0&&g>1)reihe(B,6,.55,.9,{gitter:1,bogen:1},2.2);};
      const balken=(B,yy)=>{if(!det())for(let k=0,n=Math.round(B/1.8);k<n;k++){const x=-B/2+B*(k+.5)/n;kasten('holz',x-.07,yy-.45,-.05,x+.07,yy-.3,.32,mal(HO,.8),'hou');}};
      if(!hof){vierSeiten(w,d,(B,s)=>{wand(B,h,m,c);if(i%2&&s===0)balken(B,h);fl(B,s,h);});flachdach(w,d,h,m,mal(c,1.03));
        if(i%5===4&&det()<2){kuppel(0,h,0,Math.min(w,d)*.24,Math.min(w,d)*.18,'putz',mal(PU,1.06),.4);}else{const x=-w/2+1.3,zz=-d/2+1.2;kasten(m,x-1.1,h,zz-.9,x+1.1,h+1.9,zz+.9,c,'u');wo(x,0,zz+.91,0,()=>oeff(-.4,h,.8,1.3,{tor:1}));}
        if(i%2&&!det()){const tc=[.72,.55,.36];for(const x of[-.2,w/2-.7])for(const zz of[.4,d/2-.7])kasten('holz',x-.04,h,zz-.04,x+.04,h+2,zz+.04,HO,'u');f('stoff',[-.35,h+1.9,d/2-.55],[w/2-.55,h+1.9,d/2-.55],[w/2-.55,h+2.12,.25],[-.35,h+2.12,.25],tc);}
        return;}
      /* Hofhaus: hinterer Flügel, ein Seitenflügel, Hofmauer mit Tor */
      const tb=Math.max(2.6,d*.42),sb=Math.max(2,w*.34),s0=i%2?1:-1,hs=g?h-2.4:2.9,hm=2.7,zr=-d/2+tb/2,sx=s0*(w/2-sb/2),zs=(-d/2+tb+d/2)/2,sl=d-tb;
      wo(0,0,zr,0,()=>{vierSeiten(w,tb,(B,s)=>{wand(B,h,m,c);if(s===0){reihe(B,.9,.6,1,{bogen:1,gitter:1},2.3);for(let e=1;e<=g;e++)reihe(B,e*2.7+.5,.65,1.1,{bogen:1},2.1);balken(B,h);}else if((s+i)%2===0)reihe(B,h-1.5,.5,.7,{gitter:1},2.8);});flachdach(w,tb,h,m,mal(c,1.03));});
      wo(sx,0,zs,0,()=>{vierSeiten(sb,sl,(B,s)=>{if(s===2)return;wand(B,hs,m,c);if(s===(s0>0?3:1))reihe(B,.9,.55,.9,{gitter:1},2.2);if(s===0&&g)oeff(-.3,hs-1.4,.6,.8,{gitter:1,bogen:1});});flachdach(sb,sl,hs,m,c,.45);});
      const x0=s0>0?-w/2:-w/2+sb,x1=s0>0?w/2-sb:w/2;
      wo((x0+x1)/2,0,d/2-.2,0,()=>{const B=x1-x0;kasten(m,-B/2,-.3,-.2,B/2,hm,.2,c);kasten('ziegel',-B/2,hm,-.28,B/2,hm+.1,.28,ZB);wo(0,0,.2,0,()=>oeff(-.55,0,1.1,1.7,{bogen:1,tor:1}));});
      kasten(m,(s0>0?x0:x1-.3),-.3,-d/2+tb,(s0>0?x0+.3:x1),hm,d/2-.4,c,'u');flaeche_o(x0,-d/2+tb,x1,d/2-.4,.06,'pflaster',[.95,.86,.7]);
      if(!det()){const bx=(x0+x1)/2+(x1-x0)*.18*-s0,bz=d/2-1.5;kasten('holz',bx-.09,0,bz-.09,bx+.09,2.2,bz+.09,HO,'u');for(let k=0;k<3;k++)wo(bx+zw(-.3,.3),1.9+k*.45,bz+zw(-.3,.3),k,()=>rohr('stroh',.75-k*.16,.1,.8,7,[.34,.5,.2],1,.25));}}};
  /* ---- große Bauten ---- */
  const haupt=(w,h,d,m,c,band,fn)=>vierSeiten(w,d,(B,s)=>{wand(B,h,m,c,band);fn&&fn(B,s);});
  const BOGEN={bogen:1,rahmen:'ziegel',rc:ZB},TOR={bogen:1,tor:1,rahmen:'ziegel',rc:ZB};
  const apsis=(zz,r,h,m,c,dc)=>wo(0,0,zz,0,()=>{rohr(m,r,r,h,det()===2?8:14,c,1);wo(0,h,0,0,()=>rohr('ziegel',r+.2,0,r*.6,det()===2?8:14,dc,1));if(det()<2)for(const a of[2.55,3.14,3.73])wo(0,0,0,a,()=>wo(0,0,r,0,()=>oeff(-.28,h*.4,.56,h*.24,BOGEN)));});
  const hofmauer=(w,z0,z1,h,m,c)=>{for(const s of[-1,1])kasten(m,s*w/2-(s>0?.4:0),-.3,z0,s*w/2+(s<0?.4:0),h,z1,c);kasten(m,-w/2,-.3,z1-.4,-1.4,h,z1,c);kasten(m,1.4,-.3,z1-.4,w/2,h,z1,c);kasten(m,-1.9,h-.2,z1-.5,1.9,h+1,z1+.1,c);wo(0,0,z1+.11,0,()=>oeff(-1.1,0,2.2,2,TOR));flaeche_o(-w/2,z0,w/2,z1,.07,'pflaster',[.92,.86,.74]);};
  const GROSS={
    byz:{kirche:()=>{const dc=[.86,.72,.66],blei=[.46,.49,.52];   // Kreuzkuppelkirche, verkleinert und ohne Vorbild: Vorhof, Vorhalle, Kreuzarme, Tambour mit Kuppel, Apsis
          hofmauer(12.6,5.4,15.4,2.8,'stein',BS);wo(0,0,3.6,0,()=>{haupt(12.6,4.6,3.6,'stein',BS,1,(B,s)=>{if(s===0){oeff(-.8,0,1.6,2.4,TOR);for(const x of[-4.6,-2.9,2.2,3.9])oeff(x,1.2,.7,1.4,BOGEN);}});sattel(12.6,3.6,4.6,.42,dc,'stein',BS);});
          wo(0,0,-4.7,0,()=>{haupt(12.6,5.6,13,'stein',BS,1,(B,s)=>{if(s%2)reihe(B,2.2,.6,1.5,BOGEN,2.6,1);});walm(12.6,13,5.6,.22,dc,.3);
            for(const[bb,tt,r]of[[5.6,13.2,Math.PI/2],[12.8,5.6,0]])wo(0,0,0,r,()=>{const L2=r?tt:bb,T2=r?bb:tt;wo(0,0,0,0,()=>{for(const s of[-1,1]){wo(s*L2/2,0,0,s*Math.PI/2,()=>{flaeche(-T2/2,4.5,T2/2,8,0,'stein',BS);flaeche(-T2/2,6.2,T2/2,6.55,.012,'ziegel',ZB);reihe(T2,5,.6,1.5,BOGEN,1.6);});}for(const s of[-1,1])flaeche_seite(L2,T2,s);sattel(L2,T2,8,.45,dc,'stein',BS,.3);});});
            kuppel(0,8.4,0,2.9,2.4,'glas',blei,2.8,BS,'stein');});
          apsis(-11.6,2.5,6.2,'stein',BS,dc);for(const s of[-1,1])wo(s*4.4,0,0,0,()=>apsis(-11.2,1.3,4.4,'stein',BS,dc));},
      kapelle:()=>{wo(0,0,-.5,0,()=>{haupt(7.4,4.6,10,'stein',BS,1,(B,s)=>{if(s===0)oeff(-.7,0,1.4,2.2,TOR);else if(s%2)reihe(B,1.8,.55,1.4,BOGEN,3);});walm(7.4,10,4.6,.34,dachC[1]);kuppel(0,5.3,-.6,2.1,1.7,'ziegel',dachC[1],1.9,BS,'stein');});apsis(-5.4,1.7,3.8,'stein',BS,dachC[1]);},
      rathaus:()=>{haupt(10.6,8,13.4,'stein',BS,1,(B,s)=>{if(s===0){arkade(B-.6,3.4,4,'stein',BS);reihe(B,4.7,.7,1.6,BOGEN,2.4,1);}else{reihe(B,1.3,.6,1,BOGEN,3.2);reihe(B,4.7,.7,1.6,BOGEN,2.8);}});walm(10.6,13.4,8,.4,dachC[0],.5);},
      zunft:()=>{haupt(9,5.4,10,'stein',BS,1,(B,s)=>{arkade(B-.4,3.4,s%2?4:3,'stein',BS);if(s===0)reihe(B,4,.5,.8,BOGEN,2);});walm(9,10,5.4,.4,dachC[2],.5);},
      speicher:()=>{wo(0,0,0,Math.PI/2,()=>{haupt(12.8,6.6,8.4,'stein',BS,1,(B,s)=>{if(s===1)oeff(-1.3,0,2.6,2.8,TOR);if(s%2===0){for(let x=-B/2+2;x<B/2-1;x+=2.6){kasten('stein',x-.35,-.3,0,x+.35,5,.45,BS,'h');}reihe(B,4.6,.5,.7,BOGEN,2.6);}});sattel(12.8,8.4,6.6,.42,dachC[1],'stein',BS);});}},
    sued:{kirche:()=>{const c=mal(BS,1.1),dc=dachC[0];   // Basilika mit niedrigen Ziegeldächern und eckigem Glockenturm
          wo(-1,0,0,0,()=>{haupt(6.6,9.4,27,'stein',c,0,(B,s)=>{if(s===0){oeff(-1.1,0,2.2,3,{bogen:1,tor:1});oeff(-.7,6,1.4,.01,{bogen:1});}else if(s%2)reihe(B,7,.6,1.3,{bogen:1},3.6);});
            wo(0,0,0,Math.PI/2,()=>sattel(27,6.6,9.4,.42,dc,'stein',c,.4));
            for(const s of[-1,1]){const x0=s*3.3,x1=s*5.6;f('stein',[s>0?x0:x1,-.3,13],[s>0?x1:x0,-.3,13],[s>0?x1:x0,s>0?4.8:6,13],[s>0?x0:x1,s>0?6:4.8,13],c);f('stein',[s>0?x1:x0,-.3,-13],[s>0?x0:x1,-.3,-13],[s>0?x0:x1,s>0?6:4.8,-13],[s>0?x1:x0,s>0?4.8:6,-13],c);
              wo(x1,0,0,s*Math.PI/2,()=>{wand(26,4.8,'stein',c);reihe(26,2,.55,1.4,{bogen:1},3.4);for(let x=-11;x<12;x+=4.4)kasten('stein',x-.3,-.3,0,x+.3,4.2,.4,c,'h');});
              f('ziegel',s>0?[x1+.35,4.7,13.2]:[x1-.35,4.7,-13.2],s>0?[x1+.35,4.7,-13.2]:[x1-.35,4.7,13.2],s>0?[x0,6.2,-13.2]:[x0,6.2,13.2],s>0?[x0,6.2,13.2]:[x0,6.2,-13.2],dc);}
            apsis(-13.5,2.9,6.8,'stein',c,dc);});
          wo(4.6,0,-11.6,0,()=>{haupt(3.6,17,3.6,'stein',c,0,(B,s)=>{oeff(-.95,13.6,.8,1.6,{bogen:1});oeff(.15,13.6,.8,1.6,{bogen:1});oeff(-.3,9,.6,1,{bogen:1});if(det()<2)for(const y of[8,12.8])kasten('stein',-B/2-.08,y,-.02,B/2+.08,y+.24,.12,mal(c,1.08),'h');});walm(3.6,3.6,17,.6,dc,.35);});},
      kapelle:()=>{const c=mal(BS,1.08);wo(0,0,0,0,()=>{haupt(6.8,5,11,'stein',c,0,(B,s)=>{if(s===0){oeff(-.8,0,1.6,2.2,{bogen:1,tor:1});oeff(-.4,4,.8,.01,{bogen:1});}else if(s%2)reihe(B,2,.55,1.3,{bogen:1},3.6);});wo(0,0,0,Math.PI/2,()=>sattel(11,6.8,5,.45,dachC[0],'stein',c));kasten('stein',-1,6.3,5.1,-.55,8.4,5.55,c);kasten('stein',.55,6.3,5.1,1,8.4,5.55,c);kasten('stein',-1.1,8.4,5.05,1.1,8.75,5.6,c);});apsis(-5.5,2,3.8,'stein',c,dachC[0]);},
      rathaus:()=>{haupt(10.6,8.6,12.6,'stein',BS,0,(B,s)=>{if(s===0){arkade(B-.6,3.6,4,'stein',BS);reihe(B,5.2,.8,1.6,{bogen:1},2.4,1);}else{reihe(B,1.3,.6,1,{},3.2);reihe(B,5.2,.8,1.6,{bogen:1},3);}});walm(10.6,12.6,8.6,.36,dachC[0],.7);wo(3.4,0,-4.6,0,()=>{haupt(3,14,3,'stein',mal(BS,.95),0,()=>oeff(-.4,11.6,.8,1.3,{bogen:1}));walm(3,3,14,.55,dachC[0]);});},
      zunft:()=>{haupt(9,5.2,10,'stein',BS,0,(B,s)=>{arkade(B-.4,3.5,3,'stein',BS);if(s===0)reihe(B,4,.6,.8,{},2.4);});walm(9,10,5.2,.36,dachC[3],.6);},
      speicher:()=>{wo(0,0,0,Math.PI/2,()=>{haupt(12.8,6.4,8.4,'stein',mal(BS,.94),0,(B,s)=>{if(s===1)oeff(-1.3,0,2.6,2.7,{bogen:1,tor:1});if(s%2===0)reihe(B,4.2,.55,.9,{gitter:1},2.4);});sattel(12.8,8.4,6.4,.42,dachC[2],'stein',mal(BS,.94),.55);});}},
    orient:{kirche:()=>{const c=mal(PU,1.02);   // Gebetshaus ohne Vorbild und ohne Zeichen: Hof mit Arkaden und Brunnen, Halle mit Kuppel, schlanker Turm
          hofmauer(13,1,15.4,4.2,'putz',c);for(const s of[-1,1])wo(s*4.2,0,8,-s*Math.PI/2,()=>{arkade(12.6,3.6,5,'putz',c);f('ziegel',[-6.4,3.5,2.3],[6.4,3.5,2.3],[6.4,4.3,0],[-6.4,4.3,0],dachC[0]);});
          wo(0,0,8.4,0,()=>{rohr('stein',1.5,1.5,.6,8,BS,1);flaeche_o(-1,-1,1,1,.45,'glas',[.5,.7,.75]);rohr('stein',.25,.2,1.4,6,BS,0);});
          wo(0,0,-7,0,()=>{haupt(13,7,16,'putz',c,0,(B,s)=>{if(s===0){oeff(-1.5,0,3,3.4,{bogen:1,tor:1,rc:ZB,rahmen:'ziegel'});for(const x of[-5,-3.4,2.6,4.2])oeff(x,1,.8,1.8,{bogen:1,gitter:1});flaeche(-2.6,0,-2.1,6.2,.1,'stein',BS);flaeche(2.1,0,2.6,6.2,.1,'stein',BS);flaeche(-2.6,5.6,2.6,6.2,.1,'stein',BS);}else reihe(B,3.6,.6,1.5,{bogen:1,gitter:1},2.8);});flachdach(13,16,7,'putz',c,.7);
            kuppel(0,7,-1.5,4.4,3.8,'glas',[.42,.55,.5],1.8,c,'putz');for(const x of[-4.6,4.6])for(const zz of[5,-6])kuppel(x,7,zz,1.3,1,'putz',c,.3);});
          wo(5.2,0,2.2,0,()=>{haupt(2.6,11,2.6,'stein',BS,0);kasten('stein',-1.75,11,-1.75,1.75,11.3,1.75,mal(BS,1.08));rohr_y(11.3,1.05,.95,4.4,8,c);wo(0,15.7,0,0,()=>rohr('stein',1.55,1.55,.22,8,mal(BS,1.08),0));rohr_y(15.9,.7,.7,2,8,c);kuppel(0,17.9,0,.72,1.2,'glas',[.42,.55,.5]);});},
      kapelle:()=>{haupt(7.6,4.2,13,'stein',BS,0,(B,s)=>{if(s===0)oeff(-.7,0,1.4,2.2,{bogen:1,tor:1});else reihe(B,2.6,.4,.6,{gitter:1},3.4);});flachdach(7.6,13,4.2,'stein',BS,.4);kuppel(0,4.2,-2.6,2.8,2.2,'putz',mal(PU,1.06),.6);for(const x of[-2,2])for(const zz of[2,4.8])kuppel(x,4.2,zz,1.2,.85,'putz',mal(PU,1.06),.2);},
      rathaus:()=>{const c=PU;haupt(10.6,7.4,13.4,'putz',c,0,(B,s)=>{if(s===0){flaeche(-2.2,-.3,2.2,8.8,.1,'stein',BS);wo(0,0,.11,0,()=>oeff(-1.4,0,2.8,4.6,{bogen:1,tor:1,rc:ZB,rahmen:'ziegel'}));for(const x of[-4.6,3.5]){gitterErker(x,4,1.4,2);oeff(x+.3,1.4,.8,1.1,{gitter:1});}}else reihe(B,4.6,.6,1.4,{bogen:1,gitter:1},2.6);});flachdach(10.6,13.4,7.4,'putz',c,.8);kuppel(0,7.4,-3,2.4,2,'putz',mal(c,1.08),.8);},
      zunft:()=>{haupt(9,4,10.4,'stein',BS,0,(B,s)=>{if(s%2===0)oeff(-1.2,0,2.4,2.3,{bogen:1,tor:1,rc:ZB,rahmen:'ziegel'});else arkade(B-.6,3.2,4,'stein',BS);});flachdach(9,10.4,4,'stein',BS,.4);for(let zz=-3.4;zz<4;zz+=3.4)for(const x of[-2.1,2.1])kuppel(x,4,zz,1.6,1.15,'putz',mal(PU,1.05),.2);},
      speicher:()=>{const c=mal(BS,1.02),H=4.8;for(const[x,zz,b,t]of[[0,-4.9,8.8,3.6],[-3.2,1.7,2.4,9.6],[3.2,1.7,2.4,9.6]])wo(x,0,zz,0,()=>{haupt(b,H,t,'stein',c,0,(B,s)=>{if(b<3&&s===(x<0?1:3))arkade(B-.4,3,4,'stein',c);else if(s%2)oeff(-.25,3,.5,.8,{gitter:1});});flachdach(b,t,H,'stein',c,.5);});
          wo(0,0,6.1,0,()=>{kasten('stein',-2,H-.9,-.6,2,H+1,.5,c);for(const s of[-1,1])kasten('stein',s*1.9-(s>0?.6:0),-.3,-.6,s*1.9+(s<0?.6:0),H-.9,.5,c);flaeche(-1.3,3.1,1.3,H-.9,.3,'glas',[.3,.22,.15]);});flaeche_o(-2,-3.1,2,6.5,.07,'erde',bodenC);}}};
  function flaeche_seite(L2,T2,s){f('stein',[s>0?-L2/2:L2/2,4.5,s*T2/2],[s>0?L2/2:-L2/2,4.5,s*T2/2],[s>0?L2/2:-L2/2,8,s*T2/2],[s>0?-L2/2:L2/2,8,s*T2/2],BS);}
  function rohr_y(y,r0,r1,h,n,c){wo(0,y,0,0,()=>rohr('putz',r0,r1,h,n,c,1));}
  const MUSTER=[[4.6,4.8,0],[5.4,5.4,0],[6.2,5.8,0],[4.8,6.2,1],[5.6,6.6,1],[6.4,6.8,1],[7.6,7,1],[5.2,6.4,2],[6.4,6.8,2],[7.6,7,2],[5.8,6,1],[5,5.6,0]];
  const bauen3=(fn,seed)=>{const G=[];for(let q=0;q<3;q++){K.DET=q;K.sd=seed;K.leer();K.W=q<2?1+seed%7*.6:0;fn();G.push(K.netz().geometry);}K.DET=0;K.W=0;return G;};
  const S=HAUS.stadt(L,Z,{bau(mu){K.material();MUSTER.forEach(([w,d,g],i)=>mu.push({w,g,d,G:bauen3(()=>HAUSBAU[bau](w,d,g,i),900+i*7919)}));
      let j=20;for(const a in GROSS[bau]){if(!L.some(h=>h.art===a))continue;mu.push({art:a,w:1,g:9,d:1,k:1,G:bauen3(GROSS[bau][a],900+j++*7919)});}},
    wahl(h,i,mu){if(h.kirche){const k=mu.findIndex(m=>m.art===(h.art||'kirche'));return k<0?mu.length-1:k;}const g=h.h>7.2?2:h.h>4.9?1:0;let best=0,bw=1e9;mu.forEach((m,k)=>{if(m.g!==g)return;const e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))*.6+K.ht(i,k,5)*.5;if(e<bw){bw=e;best=k;}});return best;}});
  return S;}
const mixPutz=(bau,i)=>{const c=new THREE.Color(PUTZ[bau][((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
return{plan,vorstadt,umland,kram,region,umlandTyp,land,malen,mix,mixWahl,mixPutz};})();
if(typeof module!=='undefined')module.exports=STADTBAU;
