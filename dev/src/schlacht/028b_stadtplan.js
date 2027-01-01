/*STADTBAU>*/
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
    if(g.sek!=null){   /* Besuchsstadt: fester Bauplatz im Viertel, unabhängig von der Ausbaustufe. Vorderseite zum Markt, notfalls etwas kleiner */
      for(const f of[1,.9,.8,.72,.64,.56]){for(const[x,zz,h]of FR){const a=Math.atan2(x-RI.cx,-o.s*(zz-RI.cz)),da=Math.atan2(Math.sin(a-g.sek),Math.cos(a-g.sek));if(Math.abs(da)>.62||h<Math.min(g.w,g.d)*f*.3)continue;
          const q=Math.hypot(x-RI.cx,zz-RI.cz),w=q*(g.fern?-.4:1)+Math.abs(da)*14;if(w>=bw)continue;const dreh=o.plan?-o.s*(RI.dreh||0):0,ry=Math.round((Math.atan2(RI.cx-x,RI.cz-zz)-dreh)/(PI/2))*PI/2+dreh,b=kasten(x,zz,ry,g.w*f,g.d*f);if(passt(b,.2)){bw=w;best=b;}}
        if(best)break;}
      GR.push(best?nimm(best,{art:g.art,m:g,k:best.hb*2/g.w}):null);continue;}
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

