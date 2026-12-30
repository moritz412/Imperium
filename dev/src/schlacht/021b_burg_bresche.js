/* ====================================================================================================
   Burg: Breschen und der Halsgraben (30.12., Moritz: „Mauern, die ich einschieße, sollen zerbrechen, man soll durchlaufen können“; „Der Graben läuft durch“).
   Breschenziel ist nur ein Mauerabschnitt, hinter dem ein Hof liegt und den man von außen erreicht (davor höchstens ein Graben, den der Schutt füllt, kein Fels).
   Offene Bresche: das Höhenraster wird zum Trümmerkegel aufgeschüttet, die Sperrflächen geben den Streifen frei (Fußvolk, keine Reiter).
   Halsgraben vor der Sturmstelle: erst füllen (021c), dann trägt er und dort können Leitern stehen. Alles in Burgmetern, wie BU.
   ==================================================================================================== */
var BRE=BU?(()=>{
  const R=BU.raster,{M,ZO,W,HG,D,HF,HF0,HW,HH}=R,P=BU.P,KA=BU.KA,Y0=BU.Y0,o={br:[],gr:[],bereit:false};
  const h0=(x,z)=>{let fx=x-KA[0],fz=z-KA[2];fx=fx<0?0:fx>HW-1.01?HW-1.01:fx;fz=fz<0?0:fz>HH-1.01?HH-1.01:fz;const i=fx|0,j=fz|0,tx=fx-i,tz=fz-j,q=j*HW+i;return HF0[q]*(1-tx)*(1-tz)+HF0[q+1]*tx*(1-tz)+HF0[q+HW]*(1-tx)*tz+HF0[q+HW+1]*tx*tz;};
  const mz=(x,z)=>{const i=(x-KA[0])/D|0,j=(z-KA[2])/D|0;return i<0||j<0||i>=W||j>=HG?x>BU.GX+7&&Math.abs(z)<P.sporn(x)-1.5?1:0:M[j*W+i];};   // außerhalb des Rasters liegt das freie Feld
  const fest=(x,z,r)=>P.tuerme.some(t=>t.form==='rund'?Math.hypot(x-t.x,z-t.z)<t.r+r:Math.abs(x-t.x)<t.b/2+r&&Math.abs(z-t.z)<t.t/2+r)||P.bauten.some(g=>{const c=Math.cos(g.ry),e=Math.sin(g.ry),dx=x-g.x,dz=z-g.z;return Math.abs(dx*c-dz*e)<g.b/2+r&&Math.abs(dx*e+dz*c)<g.t/2+r;});
  const lage=q=>{const a=BU.toB(q.x,q.z),b=BU.toB(q.x-q.nx,q.z-q.nz),n=[b[0]-a[0],b[1]-a[1]];return{x:a[0],z:a[1],n,t:[-n[1],n[0]]};};   // n zeigt nach außen
  const pkt=(L,d,l)=>[L.x+L.n[0]*d+L.t[0]*(l||0),L.z+L.n[1]*d+L.t[1]*(l||0)];
  const zellen=(L,d0,d1,hw,fn)=>{for(let j=0;j<HG;j++)for(let i=0;i<W;i++){const x=KA[0]+(i+.5)*D,z=KA[2]+(j+.5)*D,dx=x-L.x,dz=z-L.z,d=dx*L.n[0]+dz*L.n[1],l=dx*L.t[0]+dz*L.t[1];if(d>=d0&&d<=d1&&Math.abs(l)<=hw)fn(j*W+i,x,z,d,l);}};
  const hoeher=(L,d0,d1,hw,yAt)=>{for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const dx=KA[0]+i-L.x,dz=KA[2]+j-L.z,d=dx*L.n[0]+dz*L.n[1],l=Math.abs(dx*L.t[0]+dz*L.t[1]);if(d<d0||d>d1||l>hw+1.4)continue;const q=j*HW+i,y=yAt(d),k=l<=hw?1:1-(l-hw)/1.4;if(y>HF[q])HF[q]+=(y-HF[q])*k;}};
  /* ---- welche Abschnitte taugen zur Bresche, wo liegt der Graben ---- */
  o.init=()=>{if(o.bereit)return;o.bereit=true;
    for(const q of WA.L){if(!q.wehr)continue;const L=lage(q),hb=q.hb,hw=Math.min(3.3,q.lg/2-.4),yi=q.yI;if(hw<2)continue;   // 36 m nur, wenn der äußere Ring sonst keine Stelle hätte (Schutt über den breiten Graben)
      let A=0;for(let d=hb+.6;d<=hb+22;d+=.5){const p=pkt(L,d);if(fest(p[0],p[1],.3))break;if(h0(p[0],p[1])<yi-13)break;if([-1.6,0,1.6].every(l=>{const a=pkt(L,d,l);return mz(a[0],a[1])===1;})){A=d;break;}}
      if(!A)continue;const pa=pkt(L,A+2),ya=h0(pa[0],pa[1]);if(yi-ya>4.2||ya-yi>3.5||mz(pa[0],pa[1])!==1)continue;
      let B=0;for(let d=hb+.6;d<=hb+5;d+=.5){if([-1.4,0,1.4].every(l=>{const a=pkt(L,-d,l);return mz(a[0],a[1])===1;})){B=d;break;}}
      if(!B||[0,1,2,3,4].some(k=>{const a=pkt(L,-hb-(B-hb)*k/4);return fest(a[0],a[1],.2);}))continue;
      const zz=d=>{const p=pkt(L,d),w=BU.toW(p[0],p[1]);return BU.zone(w[0],w[1]);};if(zz(A+1.5)!==q.ring||zz(-B-1)!==q.ring+1)continue;   // davor liegt der Hof davor, dahinter wirklich der nächste
      const e={q,L,hw,hb,A:A+2.5,B:Math.max(B+1.5,hb+3.2),i:o.br.length,yi,ya,offen:false,stufe:0};o.br.push(e);q.br=e;BU.br[e.i]=false;
      zellen(L,-e.B,e.A,hw-.25,(c,x,z)=>{if(!M[c]&&!fest(x,z,.3))M[c]=50+e.i;});}
    for(const q of WA.L){if(!q.stelle)continue;const L=lage(q),s=q.stelle,r=P.rampen.find(r=>r.damm&&Math.hypot(r.nach[0]-s.x,r.nach[1]-s.z)<s.hb+1.5);if(!r)continue;
      const lang=Math.hypot(r.von[0]-s.x,r.von[1]-s.z),kante=Math.min(lang,Math.max(s.hb+4,(BU.GX+6.8-L.x)/(L.n[0]||1))),y0=r.nach[2]+Y0,y1=r.von[2]+Y0;
      const g={q,L,k:q.ring,hb:s.hb,hw:4.1,lang,kante,y0,y1,yAt:d=>y0+(y1-y0)*Math.max(0,Math.min(1,(d-s.hb)/Math.max(1,lang-s.hb))),f:0,voll:false,stufe:0,schirme:null};o.gr.push(g);q.graben=g;
      zellen(L,s.hb+.2,lang+.3,g.hw-.3,c=>{if(!M[c])M[c]=40+g.k;});}
    BU.neuNetz();};
  o.reset=()=>{HF.set(HF0);for(const e of o.br){e.offen=false;e.stufe=0;BU.br[e.i]=false;}for(const g of o.gr){g.f=0;g.voll=false;g.stufe=0;g.schirme=null;}BU.voll_.fill(false);for(const z of BU.zugang)z.length=0;o.bildReset();};
  /* ---- Bresche offen: Schutt aufschütten, Weg frei ---- */
  o.oeffne=q=>{const e=q.br;if(!e||e.offen)return;e.offen=true;BU.br[e.i]=true;const{L,hb,A,B,yi}=e,yc=yi+.9,pa=pkt(L,A),ya=h0(pa[0],pa[1]);
    hoeher(L,-B,A,e.hw,d=>d>hb+.3?yc+(ya-yc)*Math.min(1,(d-hb-.3)/(A-hb-.3)):d>-hb-.3?yc:yc+(yi-yc)*Math.min(1,(-hb-.3-d)/(B-hb-.3)));
    BU.zugang[q.ring].push({a:pkt(L,A-.8),i:pkt(L,-B+.6),e});BU.neuNetz();};
  o.fuellen=g=>{if(g.voll)return;g.voll=true;g.f=1;BU.voll_[g.k]=true;hoeher(g.L,g.hb-.4,g.lang+.5,g.hw,g.yAt);BU.neuNetz();};
  o.offene=k=>o.br.filter(e=>e.offen&&(k==null||e.q.ring===k));
  /* ================= Bild ================= */
  let gruppe=null;const G=()=>{if(!gruppe){gruppe=new THREE.Group();scene.add(gruppe);}return gruppe;};
  const welt=(x,z)=>BU.toW(x,z),wp=(L,d,l,y)=>{const p=pkt(L,d,l),w=welt(p[0],p[1]);return[w[0],y==null?H(w[0],w[1]):y,w[1]];};
  const heil=new Map();   // Netz -> heile Fassung
  /* Zinnen weg, Ausbruch, Bresche: Die Mauerflächen am Abschnitt werden fein zerlegt und auf eine zackige Oberkante heruntergesetzt (das Netz hat dort sonst keine Ecken) */
  const kerben=()=>{for(const[m,g0]of heil)if(m.geometry!==g0){m.geometry.dispose();m.geometry=g0;}
    const je=new Map();for(const e of o.br){if(!e.stufe)continue;const m=BU.R.meshes[P.ringe.findIndex(r=>r.id===BU.WERTE.RF[e.q.ring])];if(!m)continue;(je.get(m)||je.set(m,[]).get(m)).push(e);}
    for(const[m,E]of je){if(!heil.has(m))heil.set(m,m.geometry);m.geometry=kerbe(heil.get(m),E);}};
  function kerbe(g0,E){const g=g0.index?g0.toNonIndexed():g0,N=Object.keys(g.attributes),A=N.map(k=>g.attributes[k]),W_=A.reduce((s,a)=>s+a.itemSize,0),ip=N.indexOf('position'),iv=N.indexOf('aU'),ab_=A.map((a,i)=>A.slice(0,i).reduce((s,x)=>s+x.itemSize,0));
    const ecke=i=>{const v=new Array(W_);A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)v[ab_[k]+c]=a.array[i*a.itemSize+c];});return v;},px=ab_[ip],pv=iv<0?-1:ab_[iv]+1,Z=N.map(()=>[]);
    let vk=0;for(let i=0;pv>=0&&!vk&&i+2<g.attributes.position.count;i+=3){const t=[ecke(i),ecke(i+1),ecke(i+2)];for(const[a,b]of[[0,1],[1,2],[2,0]]){const u=t[a],v=t[b],dy=u[px+1]-v[px+1];if(Math.abs(dy)>1&&Math.abs(u[px]-v[px])<.05&&Math.abs(u[px+2]-v[px+2])<.05){vk=(u[pv]-v[pv])/dy;break;}}}   // Texturhöhe je Meter Mauer
    const rau=(e,l)=>{const s=Math.sin(Math.floor(l/.75+40)*12.9898+e.i*7.1)*43758.5453;return s-Math.floor(s);};
    const kappe=(e,l)=>{const q=e.q,oben=q.oben-Y0,yi=e.yi-Y0,hw=e.hw,al=Math.abs(l),rand=Math.max(0,(al-hw*.55)/(hw*.45+1.3));
      if(e.stufe===1)return oben-.35+(rau(e,l)*1.1-.55)+rand*rand*2;if(e.stufe===2){const t=Math.max(0,1-al/(hw+.6));return oben+.4-(oben-yi)*.55*Math.sqrt(t)+(rau(e,l)-.5)*1.3;}return yi+.55+rau(e,l)*.8+Math.pow(rand,2.2)*(oben-yi);};
    const lk=(e,v)=>{const dx=v[px]-e.L.x,dz=v[px+2]-e.L.z;return[dx*e.L.n[0]+dz*e.L.n[1],dx*e.L.t[0]+dz*e.L.t[1]];};
    const gib=(t,e)=>{for(const v of t){const w=v.slice();if(e){const[d,l]=lk(e,w);if(Math.abs(d)<=e.hb+1.5&&Math.abs(l)<=e.hw+1.3){const cap=kappe(e,l),y=w[px+1];if(y>cap){w[px+1]=cap;if(pv>=0)w[pv]+=(cap-y)*vk;}}}A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)Z[k].push(w[ab_[k]+c]);});}};
    const teile=(t,e,tief)=>{const L=t.map(v=>lk(e,v)[1]);let b=0,bd=0;for(let k=0;k<3;k++){const d=Math.abs(L[k]-L[(k+1)%3]);if(d>bd){bd=d;b=k;}}if(bd<=.5||tief>9){gib(t,e);return;}const a=t[b],c=t[(b+1)%3],r=t[(b+2)%3],h=a.map((x,i)=>(x+c[i])/2);teile([a,h,r],e,tief+1);teile([h,c,r],e,tief+1);};
    for(let i=0;i+2<g.attributes.position.count;i+=3){const t=[ecke(i),ecke(i+1),ecke(i+2)];const e=E.find(e=>{const q=t.map(v=>lk(e,v)),d=q.map(p=>p[0]),l=q.map(p=>p[1]);return Math.max(...d)>=-e.hb-1.5&&Math.min(...d)<=e.hb+1.5&&Math.max(...l)>=-e.hw-1.3&&Math.min(...l)<=e.hw+1.3;});if(e)teile(t,e,0);else gib(t,null);}
    const n=new THREE.BufferGeometry();N.forEach((k,i)=>n.setAttribute(k,new THREE.BufferAttribute(new A[i].array.constructor(Z[i]),A[i].itemSize,A[i].normalized)));n.computeBoundingSphere();if(g!==g0)g.dispose();return n;}
  const weg=m=>{if(m){G().remove(m);m.geometry.dispose();}};
  function truemmer(e){weg(e.m1);weg(e.m2);e.m1=e.m2=null;if(!e.stufe)return;const{L,hb,hw,q}=e,P_=[],seed=e.i*97+e.stufe;let s=seed+5;const zf=()=>(s=(s*16807)%2147483647)/2147483647;
    const lege=(d,l,r,heb)=>{const w=wp(L,d,l);P_.push([w[0],w[1]+(heb||0)+r*.25,w[2],r]);};
    if(e.stufe<3){for(let k=0;k<(e.stufe===1?18:42);k++)lege(hb+.3+zf()*zf()*3.2,(zf()-.5)*hw*1.7,.14+zf()*zf()*.45);
      e.m2=TRM.risse((l,y)=>wp(L,hb+.09,l,y),hw,e.yi+.3,e.stufe===1?q.oben-1.1:q.oben-(q.oben-e.yi)*.55-.4,e.stufe,seed);G().add(e.m2);}
    else{for(let k=0;k<170;k++){const d=-e.B+.4+zf()*(e.A+e.B-1),l=(zf()-.5)*2*(hw+.7),rand=Math.abs(l)>hw*.6;lege(d,l,(rand?.3:.14)+zf()*zf()*(rand?.75:.42),-.05);}
      for(let k=0;k<22;k++)lege((zf()-.5)*(hb*2+2),(k%2?1:-1)*(hw+.1+zf()*.6),.45+zf()*.55,zf()*.8);   // Blöcke an den Bruchkanten
      const nu=12,nv=26;e.m2=TRM.decke(nu,nv,(u,v)=>{const l=(u-.5)*2*(hw+1.2),d=-e.B+v*(e.A+e.B),p=pkt(L,d,l),w=welt(p[0],p[1]),y=H(w[0],w[1]);return y-h0(p[0],p[1])>.12||Math.abs(d)<hb+.5?[w[0],y+.06,w[1]]:null;},seed,0x8d8373);G().add(e.m2);}
    e.m1=TRM.schutt(P_,seed);G().add(e.m1);}
  /* Die Füllung ist ein Damm mit Böschung, keine Kiste: die Flanken laufen 1 zu 2 aus und sind mit Faschinenlagen belegt */
  const BOESCH=.5,sohle=g=>{let y=g.y0;for(let d=g.hb;d<g.kante;d+=.5){const p=pkt(g.L,d);y=Math.min(y,h0(p[0],p[1]));}return y;};   // tiefster Punkt des Grabens: von dort wächst die Füllung waagrecht
  function fuellBild(g){if(!g.f){weg(g.m1);weg(g.m2);g.m1=g.m2=null;g.st_=0;return;}
    if(!g.m1){const P_=[];let s=g.k*31+17;const zf=()=>(s=(s*16807)%2147483647)/2147483647,N=260,a0=welt(g.L.x,g.L.z),a1=welt(g.L.x+g.L.n[0],g.L.z+g.L.n[1]),ryw=Math.atan2(a1[0]-a0[0],a1[1]-a0[1]),tal=sohle(g);
      const lege=(d,l,h,ry,art)=>{const p=pkt(g.L,d,l),w=welt(p[0],p[1]);P_.push([w[0],h,w[1],ry,art,h-g.yAt(d)]);};   // letzter Wert: Höhe unter der Krone (Reihenfolge des Wachsens)
      for(let k=0;k<N;k++){const d=g.hb+.5+zf()*(g.kante-g.hb-.3),l=(zf()-.5)*2*(g.hw-.5),p=pkt(g.L,d,l),lo=h0(p[0],p[1]),u=Math.min(1,(k+zf()*18)/(N*.96)),y=tal+(g.yAt(d)-tal)*u;if(g.yAt(d)-lo<.5||y<lo-.2)continue;lege(d,l,y+.05,ryw+(zf()-.5)*.7,zf()<.72?0:zf()<.6?1:2);}
      for(const sn of[-1,1])for(let tief=.45;tief<12;tief+=.85)for(let d=g.hb+1+(tief%1.7>.85?1:0);d<g.kante;d+=2){const l=sn*(g.hw-.25+tief*BOESCH+(zf()-.5)*.3),p=pkt(g.L,d,l),y=g.yAt(d)-tief;if(y<h0(p[0],p[1])+.1)continue;lege(d+(zf()-.5)*.5,l,y,ryw+Math.PI/2+(zf()-.5)*.35,0);}
      P_.sort((a,b)=>a[5]-b[5]);g.m1=TRM.fuellung(P_,g.k*5+3);G().add(g.m1);}
    const e=g.m1.userData.ende,n=Math.max(1,Math.min(e.length,Math.ceil(e.length*Math.max(.04,g.f))));g.m1.geometry.setDrawRange(0,e[n-1]);
    const st=Math.min(3,Math.floor(g.f*3+.001));if(st!==g.st_){g.st_=st;weg(g.m2);g.m2=null;if(st){const rau=(a,b)=>Math.sin(a*17.3+b*29.7),tal=sohle(g);
      g.m2=TRM.decke(10,22,(u,v)=>{const rand=u===0||u===1,l=(u-.5)*2*(g.hw-.3+(st<3?0:.5))+(rand?rau(u,v*7)*.35:0),d=g.hb+.2+v*(g.kante-g.hb+.6),p=pkt(g.L,d,l),w=welt(p[0],p[1]),lo=h0(p[0],p[1]),hi=g.yAt(d);return hi-lo<.5?null:[w[0],tal+(hi-tal)*(st/3)-(st<3?.3:.05)+(st<3?.35:.12)*rau(u*3,v*11),w[1]];},g.k+st*7,0x5d4a31,
        q=>{const b=BU.toB(q[0],q[2]),l=(b[0]-g.L.x)*g.L.t[0]+(b[1]-g.L.z)*g.L.t[1],d=(b[0]-g.L.x)*g.L.n[0]+(b[1]-g.L.z)*g.L.n[1],aus=Math.max(0,q[1]-h0(b[0],b[1]))*BOESCH,p=pkt(g.L,d,l+(l<0?-aus:aus)),w=welt(p[0],p[1]);return[w[0],Math.min(h0(p[0],p[1])-.2,aus?1e9:q[1]),w[1]];});G().add(g.m2);}}}
  o.bild=()=>{let neu=false;for(const e of o.br){const q=e.q,s=e.offen?3:q.hp<q.max*.34?2:q.hp<q.max*.67?1:0;if(s!==e.stufe){e.stufe=s;truemmer(e);neu=true;}else if(s&&!e.m1&&!e.m2)truemmer(e);}
    if(neu)kerben();for(const g of o.gr){const k=Math.round(g.f*60);if(k!==g.k_){g.k_=k;fuellBild(g);}}};
  o.bildReset=()=>{for(const e of o.br){weg(e.m1);weg(e.m2);e.m1=e.m2=null;}for(const g of o.gr){weg(g.m1);weg(g.m2);g.m1=g.m2=null;g.k_=0;g.st_=0;}if(heil.size)kerben();};
  o.pkt=pkt;o.h0=h0;o.init();
  return o;})():null;
