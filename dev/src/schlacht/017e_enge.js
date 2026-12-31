/* ====================================================================================================
   Enge und Wehrgang (31.12.2026, Moritz: „Die Positionierung auf der Mauer selbst, funktioniert das mittlerweile sauber“, „Kommen Truppen auch in den engen Gängen gut klar und finden da dann andere Schlachten statt.“)
   Nur im Sturm auf Stadt und Burg. Regeln und Messwerte: dev/docs/enge.md. Schalter: ?enge=alt zeigt den Stand davor.
   1 Wehrgang: Plätze zwischen den Türmen, hinauf und herunter über Treppe (Stadt) oder Leiter (Burg), hinüber zum Nachbarabschnitt oben entlang
   2 Enge: schmale tiefe Reihe, nur zwei Glieder fechten, Waffen zählen anders, Ablösung, Steine von oben
   3 Bronzezeichen und ein Satz
   ==================================================================================================== */
const ENGE_AN=!!WA&&new URLSearchParams(location.search).get('enge')!=='alt';
/* ---- 1 Wehrgang ---- */
const GA_UNTEN=1,GA_OBEN=2,GA_AUF=3,GA_AB=4,sGa=new Uint8Array(N),sGq=new Uint8Array(N),sGt=new Float32Array(N);   // Lage je Mann, Abschnitt (Index in WA.L), Weg auf der Treppe in m
const TURM_HALB=4.1,_ga=[0,0,0];
function turmDa(q,ende){   // steht am Anfang (oder Ende) des Abschnitts ein Turm?
  if(BU||!q)return false;if(RI)return ende?RI.turmAn(WA.L.find(p=>Math.abs(dS(p.s,q.s+RI.seg))<1)||q):RI.turmAn(q);
  return Math.abs(q.k)===3?ende===q.k<0:false;}
function gangMass(q){   // freier Gang: Mitte (längs) und Länge
  if(q._gm)return q._gm;let a=-(q.lg||14.5)/2,b=-a;if(!BU&&!WA.nz&&!(RI&&RI.zit)){const tor=r=>{const p=RI?WA.L.find(p=>Math.abs(dS(p.s,q.s+r*RI.seg))<1):null;return RI?!!p&&!p.k:Math.abs(q.k)===1&&q.k*r<0;};a=turmDa(q,false)?-8.5+TURM_HALB:tor(-1)?-6.2:a;b=turmDa(q,true)?8.5-TURM_HALB:tor(1)?6.2:b;}   // neben dem Tor reicht der Torturm hereinelse if(BU){a+=.7;b-=.7;}
  return q._gm={m:(a+b)/2,lg:b-a};}
function gangPlatz(u,s,id){   // Platz auf dem Wehrgang -> _tx,_tz; reicht die Länge nicht für zwei Glieder, stehen drei
  const q=u.wehr,g=gangMass(q),gl=!BU&&u.np/2*.62>g.lg?3:2,n=Math.max(1,Math.ceil(u.np/gl)),c=s%n,rw=(s/n)|0,ab=Math.min(.86,g.lg/n),l=g.m+(c-(n-1)/2)*ab+(rw&1?ab*.25:0)+sJX[id]*(ab<.7?.12:.3),d=gl===3?.02+rw*.64:.05+rw*.85;
  _tx=qx(q,d,l);_tz=qz(q,d,l);}
/* Aufgang eines Abschnitts: Fuß f, Kopf k, Standplatz oben o (Weltmeter), Höhe h über dem Fuß, Länge der Steigung L. Dieselben Maße nutzt das Bild (treppen in 020b) */
function aufgang(q){
  if(q._auf)return q._auf;const A={};
  if(BU){let bl=0,bf=-99;const g=gangMass(q),hb=q.hb;for(const l of[0,2,-2,3.5,-3.5,5,-5]){if(Math.abs(l)>g.lg/2)continue;const x=qx(q,hb+2.3,l),z=qz(q,hb+2.3,l),f=Math.min(1.2,BU.frei(2,x,z))-Math.abs(l)*.02-(HN&&(hindPush(x,z,.8),Math.hypot(_hx-x,_hz-z)>.01)?1:0);if(f>bf){bf=f;bl=l;}}
    A.leiter=true;A.l=bl;A.fx=qx(q,hb+2.3,bl);A.fz=qz(q,hb+2.3,bl);A.kx=qx(q,hb+.8,bl);A.kz=qz(q,hb+.8,bl);A.ox=qx(q,hb-.2,bl);A.oz=qz(q,hb-.2,bl);A.y=q.oben;}
  else{const h=WA.h,n=Math.max(6,Math.round(h/.34)),lauf=Math.min(.42,9.5/n),D=(WA.nz?2.7:WA.b)+.85,re=q.k%2?1:-1;
    const P=RI?RI.pos(q.s-RI.seg*.3,D).slice():[0,0],Q=RI?RI.pos(q.s+RI.seg*.3,D).slice():[1,0];let ry=Math.atan2(-(Q[1]-P[1]),Q[0]-P[0]);if(Math.cos(ry-qf(q))<0)ry+=PI;
    const ex=Math.cos(ry),ez=-Math.sin(ry),nx=-Math.sin(ry),nz=-Math.cos(ry),x=qx(q,D),z=qz(q,D),w=re*n/2*lauf;
    Object.assign(A,{D,n,lauf,re,ry,x,z,fx:x-ex*(w+re*.5),fz:z-ez*(w+re*.5),kx:x+ex*(w-re*.4),kz:z+ez*(w-re*.4)});A.ox=A.kx-nx*(D-.95);A.oz=A.kz-nz*(D-.95);A.y=null;}
  A.L=Math.hypot(A.kx-A.fx,A.kz-A.fz);if(A.leiter)A.L=Math.max(A.L,A.y-H(A.fx,A.fz));A.G=A.L+Math.hypot(A.ox-A.kx,A.oz-A.kz);A.frei=0;return q._auf=A;}
const gangSpur=(A,i)=>(i&1?1:-1)*(A.leiter?.42:.36);   // je zwei nebeneinander
const gangHoch=(q,x,z)=>BU?q.oben-H(x,z):WA.h;   // Höhe des Gangs über dem Gelände bei x,z
function gangOrt(A,t,sp){   // Punkt auf dem Aufgang nach t Metern -> _ga = x, z, Höhe über Gelände
  const s=Math.min(1,t/A.L),w=t>A.L?(t-A.L)/Math.max(.01,A.G-A.L):0,x=t>A.L?A.kx+(A.ox-A.kx)*w:A.fx+(A.kx-A.fx)*s,z=t>A.L?A.kz+(A.oz-A.kz)*w:A.fz+(A.kz-A.fz)*s,u=H(A.fx,A.fz),o=A.y!=null?A.y:H(A.ox,A.oz)+WA.h;
  const l=sp?sp/(Math.hypot(A.kx-A.fx,A.kz-A.fz)||1):0,X=x-(A.kz-A.fz)*l,Z=z+(A.kx-A.fx)*l;   // sp: linke oder rechte Spur
  _ga[0]=X;_ga[1]=Z;_ga[2]=Math.max(0,u+(o-u)*s-H(X,Z));}
/* Burg: Nachbarabschnitte desselben Rings hängen am Eck oder durch einen Turm zusammen. Gibt den Punkt, an dem sich beide Mauerlinien treffen (auf einer Linie: die Mitte dazwischen) */
function burgEck(a,b){if(!a||!b||!a.wehr||!b.wehr||a.ring!==b.ring||a.offen||b.offen)return null;const M=a._eck||(a._eck=new Map());if(M.has(b))return M.get(b);
  const dx=b.x-a.x,dz=b.z-a.z,D=a.tx*b.tz-a.tz*b.tx;let P=null;if(Math.hypot(dx,dz)<34){if(Math.abs(D)<.12){if(Math.abs(dx*a.nx+dz*a.nz)<1.5)P=[(a.x+b.x)/2,(a.z+b.z)/2];}else{const t=(dx*b.tz-dz*b.tx)/D,x=a.x+a.tx*t,z=a.z+a.tz*t;if(Math.hypot(x-a.x,z-a.z)<24&&Math.hypot(x-b.x,z-b.z)<24)P=[x,z];}}
  M.set(b,P);return P;}
function gangOben(a,b){   // führt der Gang oben von a nach b? Höchstens drei Abschnitte, keine Bresche, niemand steht dazwischen
  if(a===b)return true;if(BU)return!!burgEck(a,b);if(!a||!b||RI&&RI.zit)return false;const S=RI?RI.seg:WA.seg,d=dS(qs(b),qs(a)),n=Math.round(Math.abs(d)/S),r=d<0?-1:1;if(n>3)return false;
  for(let k=1;k<n;k++){const p=WA.L.find(p=>Math.abs(dS(qs(p),qs(a)+r*k*S))<1);if(!p||p.bas||p.k&&p.offen||U.some(v=>v.wehr===p&&!gone(v)))return false;}return true;}
const gangSeg=q=>q.k?q:WA.L.filter(p=>p.k&&!p.bas&&!p.offen).sort((a,b)=>Math.abs(dS(qs(a),qs(q)))-Math.abs(dS(qs(b),qs(q))))[0]||null;   // über dem Tor gibt es keinen Aufgang: der nächste zählt
function gangBleibt(u,q){if(!u.wehr)return false;if(u.wehr===q)return true;const m=u.gOb;if(m&&m.a===q&&m.b===u.wehr&&schlachtZ-m.t<.5)return m.ok;const ok=gangOben(q,u.wehr);u.gOb={a:q,b:u.wehr,t:schlachtZ,ok};return ok;}
const gangAmBoden=(u,i)=>ENGE_AN?sGa[i]===GA_UNTEN||!u.wehr&&!sGa[i]:!u.wehr;   // gelten Mauer und Häuser für diesen Mann?
function gangSetzen(id,q){if(!ENGE_AN)return;sGa[id]=q?GA_OBEN:0;sGq[id]=q?WA.L.indexOf(q):0;sGt[id]=0;}
function gangZiel(u,i){   // nach slotPos: Umweg über den Aufgang -> _tx,_tz
  if(!ENGE_AN)return;let a=sGa[i];if(!a){if(!u.wehr)return;a=sGa[i]=GA_UNTEN;}
  if(a===GA_UNTEN){if(!u.wehr)return;const A=aufgang(u.wehr);_tx=A.fx;_tz=A.fz;return;}
  if(a===GA_OBEN&&BU&&u.wehr&&u.wehr!==WA.L[sGq[i]]&&gangBleibt(u,WA.L[sGq[i]])){const P=burgEck(WA.L[sGq[i]],u.wehr);_tx=P[0];_tz=P[1];return;}   // erst ans Eck
  if(a===GA_OBEN&&!gangBleibt(u,WA.L[sGq[i]])){const s=gangSeg(WA.L[sGq[i]]);if(s){const A=aufgang(s);_tx=A.ox;_tz=A.oz;}}}
function gangSchritt(u,i,st,dt){   // Höhe und Weg auf Treppe und Gang. true = Mauer und Häuser gelten für ihn nicht
  let a=sGa[i];if(!a){if(sWY[i])sWY[i]=sWY[i]<.02?0:sWY[i]*Math.max(0,1-dt*5);return false;}
  let q=WA.L[sGq[i]];
  if(a===GA_UNTEN){if(sWY[i])sWY[i]*=Math.max(0,1-dt*5);if(!u.wehr||st===S_FLIEH){sGa[i]=0;return false;}
    const A=aufgang(u.wehr);if(Math.hypot(sX[i]-A.fx,sZ[i]-A.fz)>1.7||A.frei>spielzeit&&A.frei<spielzeit+3)return false;A.frei=spielzeit+(A.leiter?.31:.24);sGa[i]=GA_AUF;sGq[i]=WA.L.indexOf(u.wehr);sGt[i]=0;return true;}
  if(q.k&&q.offen){sGa[i]=0;return false;}   // Bresche: wer noch lebt, liegt im Schutt
  if(a===GA_OBEN){
    if(!gangBleibt(u,q)||st===S_FLIEH){const s=gangSeg(q);if(!s){sGa[i]=0;return false;}const A=aufgang(s),dx=A.ox-sX[i],dz=A.oz-sZ[i],d=Math.hypot(dx,dz);
      if(st===S_FLIEH&&d>.1){const v=Math.min(3.2*dt,d);sX[i]+=dx/d*v-sVX[i]*dt;sZ[i]+=dz/d*v-sVZ[i]*dt;}
      if(d<1.6&&!(A.frei>spielzeit&&A.frei<spielzeit+3)){A.frei=spielzeit+(st===S_FLIEH?.18:A.leiter?.31:.24);sGa[i]=GA_AB;sGq[i]=WA.L.indexOf(s);sGt[i]=A.G;return true;}}
    if(BU&&u.wehr&&u.wehr!==q&&gangBleibt(u,q)){const P=burgEck(q,u.wehr);if(Math.hypot(P[0]-sX[i],P[1]-sZ[i])<1.4){q=u.wehr;sGq[i]=WA.L.indexOf(q);}}   // am Eck: ab hier gilt der neue Abschnitt
    else if(BU){BU.lok(q,sX[i],sZ[i]);const d=Math.max(-q.hb+.55,Math.min(q.hb+.45,BU.bd)),m=q.lg/2,l=Math.abs(BU.bl)>m+1?BU.bl:Math.max(-m,Math.min(m,BU.bl));if(d!==BU.bd||l!==BU.bl){sX[i]=qx(q,d,l);sZ[i]=qz(q,d,l);}}
    else{const d=wandD(sZ[i],sX[i]),e=d<(WA.holz?-.05:-.55)?(WA.holz?-.05:-.55):d>1.35?1.35:null;if(e!=null){if(RI){RI.pos(_wgs,e);sX[i]=_wgx;sZ[i]=_wgz;}else sZ[i]=wandZ(e);}if(u.wehr!==q){const p=wandAbschnitt(sX[i],sZ[i]);if(p!==q)sGq[i]=WA.L.indexOf(p);}}
    sWY[i]=gangHoch(q,sX[i],sZ[i]);return true;}
  /* auf der Treppe: er folgt dem Aufgang, nicht den Kräften des Gedränges */
  if(a===GA_AUF&&(!u.wehr||st===S_FLIEH))a=sGa[i]=GA_AB;else if(a===GA_AB&&u.wehr===q&&st!==S_FLIEH)a=sGa[i]=GA_AUF;
  const A=aufgang(q),r=a===GA_AUF?1:-1,v=(A.leiter&&sGt[i]<A.L?1.15:1.45)*(st===S_FLIEH?1.6:1)*sJit[i];sGt[i]+=r*v*dt;
  if(sGt[i]>=A.G){sGa[i]=GA_OBEN;sWY[i]=gangHoch(q,sX[i],sZ[i]);return true;}
  if(sGt[i]<=0){sGa[i]=0;sWY[i]=0;return false;}
  gangOrt(A,sGt[i],gangSpur(A,i));const k=r>0&&sGt[i]<.8||r<0&&sGt[i]>A.G-.8?Math.min(1,dt*9):1;sX[i]+=(_ga[0]-sX[i])*k;sZ[i]+=(_ga[1]-sZ[i])*k;sWY[i]=_ga[2];
  const s=sGt[i]<A.L,wx=s?A.kx-A.fx:A.ox-A.kx,wz=s?A.kz-A.fz:A.oz-A.kz,l=Math.hypot(wx,wz)||1;sVX[i]=wx/l*r*v;sVZ[i]=wz/l*r*v;sR[i]+=wrap(Math.atan2(wx,wz)+(r<0&&!A.leiter?PI:0)-sR[i])*Math.min(1,dt*8);return true;}
const gangKlettert=i=>ENGE_AN&&sGa[i]>GA_OBEN&&BU&&sGt[i]<aufgang(WA.L[sGq[i]]).L;
const gangSturz=j=>{if(ENGE_AN&&sGa[j]>GA_OBEN){sFall[j]=sWY[j];sWY[j]=0;}sGa[j]=0;};   // auf der Treppe getroffen: er fällt hinunter
/* Kämpfen nur Männer auf gleicher Höhe? Vorher fochten Männer im Hof mit Männern oben auf der Mauer */
function gangTrennt(i,j){if(!ENGE_AN||sGa[i]<GA_OBEN&&sGa[j]<GA_OBEN)return false;return Math.abs(Math.max(sWY[i],wandHoehe(sX[i],sZ[i]))-Math.max(sWY[j],wandHoehe(sX[j],sZ[j])))>1.7;}
/* Steht der Feind unten am Aufgang, geht die Besatzung hinunter, statt unerreichbar oben zu stehen. Beim Spieler kommt erst ein Hinweis, zehn Sekunden später stellt sie sich, wenn er nichts tut */
function gangUnterlaufen(u,dt){if(!u.wehr||u.engaged){u.gUT=0;return;}const A=aufgang(u.wehr);let n=0;for(const v of U)if(v.side!==u.side&&!v.wehr&&!gone(v)&&v.state!=='flieht'&&v.linie&&(!BU?wandInnen(v.mz,v.mx):true)&&Math.hypot(v.mx-A.fx,v.mz-A.fz)<9){BU?BU.lok(u.wehr,v.mx,v.mz):0;if(!BU||BU.bd>0)n++;}
  u.gUT=n?(u.gUT||0)+dt:0;const ich=u.side===0&&!KIS[0];if(ich&&u.gUT>4&&!u.gUW){u.gUW=true;hinweis('Der Feind steht am Aufgang unter '+u.name+'.');}if(!n)u.gUW=false;if(u.gUT>(ich?14:4)){u.gUT=0;u.gUW=false;const T=naechster(u,false);wehrAb(u);if(T)u.atkT=T.i;if(ich)hinweis(u.name+' stellt sich dem Feind am Aufgang.');}}

/* ---- 2 Enge ---- */
const ENG_MASS=10.5,ENG_SEITE=6.5,ENG_TAKT=.4;   // m freie Breite, ab der es eng ist · so weit wird je Seite gesehen · s zwischen zwei Prüfungen
function engBreite(u,x,z,nx,nz){const v=BU?BU.v(u):false;let b=0;for(const s of[-1,1])for(let k=.5;k<=ENG_SEITE;k+=.5){if(wandPush(x+nx*s*k,z+nz*s*k,0,v))break;b+=.5;}return b;}
function engReihe(u,b){if(b===u.br)return;const b0=u.br;u.br=b;u.tief=Math.ceil(u.np/b);u.rx+=(b-b0)*u.abx/2;u.rz=Math.max(u.reit?3.2:2.2,u.tief*u.abz/2);if(u.bf)u.bf.fill(0);}
const engWaffe=u=>u.def.sar||u.def.pike?.62:u.reit&&!u.ele?.6:u.def.speer?.9:u.def.brecher?1.12:u.def.schild>0&&!u.fern?1.12:1;   // Verhältniswert: gleiche Waffen heben sich auf
const engPaar=(a,b)=>ENGE_AN&&Math.max(a.eng||0,b.eng||0)>.5?engWaffe(a)/engWaffe(b):1;
const engDrin=u=>ENGE_AN&&u.eng>.5;
const engGlied=(u,i)=>!engDrin(u)||gliedVon(i)<2;   // hinter dem zweiten Glied kommt keiner an den Feind
function engWerfer(u){   // Verteidiger über der Truppe: Leute auf der Mauer nahebei oder Bewohner auf den Dächern der Gasse
  if(BU)return null;   // an der Burg schießen Mauer, Türme und Bergfried schon in den Hof
  let w=null,d0=16,da=null,d1=34;for(const v of U){if(v.side!==WA.seite||gone(v)||v.state==='flieht'||v.sn<=0)continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(v.wehr&&!v.engaged&&d<d0){d0=d;w=v;}else if(d<d1){d1=d;da=v;}}
  if(w)return w;if(!RI||!RI.haus||RI.zit||!da)return null;const a=Math.cos(u.f),b=-Math.sin(u.f);return RI.haus(u.mx+a*6,u.mz+b*6,0)>0||RI.haus(u.mx-a*6,u.mz-b*6,0)>0?da:null;}
function engStein(u,w){let j=-1;for(let k=0;k<8;k++){const id=u.occ[(Math.random()*u.np)|0];if(id>=0&&sSt[id]<=S_KAMPF){j=id;break;}}if(j<0)return;
  if(u.fa==='schildkroete'&&Math.random()<.7)return;sHP[j]-=.9;zaehler.dachstein=(zaehler.dachstein||0)+1;u.morale-=.3;ereignis('treffer_fern',sX[j],sZ[j]);const y=H(sX[j],sZ[j]);for(let k=0;k<2;k++)tl(KLEIN,sX[j]+(Math.random()-.5)*.6,y+4.2+k*.9,sZ[j]+(Math.random()-.5)*.6,0,-5,0,.75,.5,.95,3,y);staub(sX[j],sZ[j],2,.8,.35);if(sHP[j]<=0)sterbeDir(j,0,WA.s,w,1);}
let engUhr=0;
function engeTick(dt){
  if(!ENGE_AN||phase!=='schlacht')return;const lauf=(engUhr-=dt)<=0;if(lauf)engUhr=ENG_TAKT;
  for(const u of U){if(gone(u)||u.state==='wartet'){u.eng=0;continue;}
    if(lauf){let e=0;if(u.wehr)e=1;else if(u.sn>0&&!u.art&&!u.wagen&&(BU?BU.zone(u.mx,u.mz)>0:wandD(u.mz,u.mx)>-WA.b-1)){
        let dx=Math.sin(u.f),dz=Math.cos(u.f);if(u.hasDest&&!u.engaged){const l=Math.hypot(u.stX-u.cx,u.stZ-u.cz);if(l>1){dx=(u.stX-u.cx)/l;dz=(u.stZ-u.cz)/l;}}
        const b=engBreite(u,u.cx,u.cz,dz,-dx),v=Math.min(4,u.rz);u.engB=Math.min(b,engBreite(u,u.cx+dx*v,u.cz+dz*v,dz,-dx)||b);e=u.engB<ENG_MASS?1:0;}
      u.engT=e?Math.min(1.2,(u.engT||0)+ENG_TAKT):Math.max(0,(u.engT||0)-ENG_TAKT*.6);u.eng=e&&u.wehr?1:u.engT>=.8?1:u.engT<=0?0:u.eng||0;
      /* schmal und tief von selbst, danach wieder breit. Im Handgemenge bleibt die Reihe, wie sie ist */
      if(!u.wehr&&!u.ele&&!u.fa&&!(u.engaged&&u.lnN>0)){
        if(u.eng&&u.engB>0){const w=Math.max(3,Math.min(u.engV||u.br,Math.round((u.engB+.3)/(u.abx*u.fk))));if(w<u.br){if(!u.engV)u.engV=u.br;engReihe(u,w);}else if(u.engV&&w>u.br+1)engReihe(u,w);}
        else if(!u.eng&&u.engV&&!u.engaged){engReihe(u,u.engV);u.engV=0;}}
      if(u.wehr)gangUnterlaufen(u,ENG_TAKT);}
    if(!u.eng||u.state==='flieht')continue;
    if(u.engaged&&u.linie){u.ablT=(u.ablT||0)+dt;   // Ablösung: das erste Glied tritt zurück, ohne dass der Kampf ruht
      if(u.ablT>11*ZK&&u.pauseT<=0){let a=0,b=0,n=0;for(let c=0;c<u.br;c++){const i=u.occ[c],j=u.occ[u.br+c];if(i>=0&&j>=0){a+=sFat[i];b+=sFat[j];n++;}}
        if(n&&(a-b)/n>.05){u.ablT=0;abloesen(u);engNach(u);zaehler.abloesung=(zaehler.abloesung||0)+1;}else u.ablT-=2*ZK;}}
    if(u.side!==WA.seite&&!u.ele&&!wehrSturm(u)&&(u.steinT=(u.steinT==null?3*ZK:u.steinT)-dt)<=0){const w=engWerfer(u);u.steinT=(5+Math.random()*4)*ZK;if(w)engStein(u,w);}
  }}
const wehrSturm=u=>!!u.wA||!BU&&wandD(u.mz,u.mx)<WA.b;   // vor der Mauer werfen schon die Regeln in sturmTick
function engNach(u){   // das zweite Glied holt sich Frische aus dem dritten
  for(let c=0;c<u.br;c++){const a=u.occ[u.br+c],b=2*u.br+c<PRO?u.occ[2*u.br+c]:-1;if(a<0||b==null||b<0||a===u.genId||b===u.genId||a===u.traeger||b===u.traeger||sFat[a]<sFat[b]+.04)continue;u.occ[u.br+c]=b;u.occ[2*u.br+c]=a;sSlot[b]=u.br+c;sSlot[a]=2*u.br+c;sFoe[a]=sFoe[b]=-1;}}
const engMuede=(u,i,dt)=>engDrin(u)&&!u.reit&&u.linie?(sSlot[i]<u.br?.0022:sSlot[i]>=u.br*2?-.006:0)*dt/ZK:0;   // vorn ermüdet man schneller, hinten schöpft man Atem

/* Hängt der Anker an einer Hausecke (gleiche Stelle, freier Weg gemeldet), geht die Truppe kurz von Feld zu Feld statt in langen Geraden */
let gasseKurz=false;
function engHaken(u,dt){if(!ENGE_AN||BU)return false;if(u.hakT>0){u.hakT-=dt;return true;}if(!u.hasDest||u.stau||u.engaged||u.state==='flieht'||u.wA){u.hakU=0;return false;}
  if(u.hakX==null||Math.hypot(u.cx-u.hakX,u.cz-u.hakZ)>.7){u.hakX=u.cx;u.hakZ=u.cz;u.hakU=0;}else if((u.hakU=(u.hakU||0)+dt)>2.5){u.hakU=0;u.hakT=9;zaehler.haken=(zaehler.haken||0)+1;}return u.hakT>0;}

/* Abgehängte in der Stadt: Liegt ein Haus zwischen dem Mann und seinem weit entfernten Platz, blieb er vor der Wand stehen. Dann geht er auf den Gassen zum Anker der Truppe (Wellensuche im 2-m-Raster, nur bei Bedarf) */
const NZ_C=2,NZ_R=40,NZ_N=2*NZ_R+1;
function nzFeld(u){const F=u.nzF;if(F&&schlachtZ-F.t>=0&&schlachtZ-F.t<3&&Math.hypot(F.x-u.cx,F.z-u.cz)<6)return F;
  const D=F?F.D.fill(-1):new Int16Array(NZ_N*NZ_N).fill(-1),x0=u.cx-NZ_R*NZ_C,z0=u.cz-NZ_R*NZ_C,v=false,Q=[NZ_R*NZ_N+NZ_R];D[Q[0]]=0;
  for(let h=0;h<Q.length;h++){const k=Q[h],a=k%NZ_N,b=(k/NZ_N)|0;for(const[da,db]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=a+da,d=b+db,j=d*NZ_N+c;if(c<0||d<0||c>=NZ_N||d>=NZ_N||D[j]!==-1)continue;const x=x0+c*NZ_C,z=z0+d*NZ_C;if(RI.haus(x,z,.2)>0||wandPush(x,z,0,v)){D[j]=-2;continue;}D[j]=D[k]+1;Q.push(j);}}
  return u.nzF={t:schlachtZ,x:u.cx,z:u.cz,x0,z0,D};}
function nachzug(u,i){   // _tx,_tz: Platz des Mannes -> nächste Gassenecke
  if(!RI||!RI.haus||RI.zit||BU||u.wehr)return;const x=sX[i],z=sZ[i],dx=_tx-x,dz=_tz-z,d=Math.hypot(dx,dz);if(d<14)return;
  let zu=d>30;for(let s=1;s<d&&!zu;s+=1)zu=RI.haus(x+dx*s/d,z+dz*s/d,.8)>0;if(!zu)return;   // weit abgehängt: immer über die Gassen (an der Ecke reicht der Körper weiter als der Grundriss)
  const F=nzFeld(u);let a=Math.round((x-F.x0)/NZ_C),b=Math.round((z-F.z0)/NZ_C),weg=false;
  for(let n=0;n<3;n++){let w=a>=0&&b>=0&&a<NZ_N&&b<NZ_N&&F.D[b*NZ_N+a]>=0?F.D[b*NZ_N+a]:1e9,na=a,nb=b;for(let db=-1;db<=1;db++)for(let da=-1;da<=1;da++){const c=a+da,e=b+db;if(c<0||e<0||c>=NZ_N||e>=NZ_N)continue;const q=F.D[e*NZ_N+c];if(q>=0&&q<w&&(!da||!db||F.D[b*NZ_N+c]>=0&&F.D[e*NZ_N+a]>=0)){w=q;na=c;nb=e;}}if(na===a&&nb===b)break;a=na;b=nb;weg=true;}
  if(weg){_tx=F.x0+a*NZ_C;_tz=F.z0+b*NZ_C;}}

/* ---- 3 Zeichen „Enge“ und ein Satz ---- */
const EZ=(()=>{let box=null;const K=[],_p=new THREE.Vector3(),MAX=3;let gesagt=null,wann=-99,runde=-1;
  const BILD='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 6h10v36H5zM33 6h10v36H33z" fill="currentColor"/><path d="M24 9l6 9h-3.500v21h-5V18H18z" fill="currentColor"/></svg>';
  const satz=u=>u.reit?['reit','Enge: Reiter haben hier keinen Anlauf.']:u.def.sar||u.def.pike?['pike','Enge: Lange Spieße sind hier im Weg.']:u.wehr?['wehr','Enge: Auf dem Wehrgang ficht Mann gegen Mann.']:['gasse','Enge: Nur die vorderste Reihe kämpft, Übermacht zählt wenig.'];
  return{frame(W,Hh){if(!ENGE_AN)return;const L=[];if(phase==='schlacht'&&!REG)for(const u of U){if(u.side!==0||!u.eng||!u.engaged||gone(u)||u.state==='flieht')continue;
        if(schlachtZ<runde){gesagt=null;wann=-99;}runde=schlachtZ;gesagt=gesagt||new Set();const[a,t]=satz(u);if(!gesagt.has(a)&&gesagt.size<2&&schlachtZ-wann>20){gesagt.add(a);wann=schlachtZ;hinweis(t);}
        _p.set(u.mx,(u.wehr?H(u.mx,u.mz)+gangHoch(u.wehr,u.mx,u.mz):H(u.mx,u.mz))+3.4,u.mz);const d=_p.distanceTo(camera.position);if(d>190)continue;_p.project(camera);if(_p.z>1)continue;const x=(_p.x+1)/2*W,y=(1-_p.y)/2*Hh;if(x<100||x>W-100||y<110||y>Hh-150||L.some(o=>Math.hypot(o[0]-x,o[1]-y)<90))continue;L.push([x,y]);if(L.length>=MAX)break;}
      if(!L.length){if(box&&!box.hidden)box.hidden=true;return;}if(!box){box=document.createElement('div');box.id='engz';WURZ.appendChild(box);}box.hidden=false;
      while(K.length<L.length){const e=document.createElement('div');e.className='engz';e.innerHTML=BILD+'<em>Enge</em>';box.appendChild(e);K.push(e);}
      K.forEach((e,k)=>{const p=L[k];e.hidden=!p;if(p)e.style.transform='translate('+(p[0]+30).toFixed(1)+'px,'+(p[1]-17).toFixed(1)+'px)';});},
    zahl(){return box&&!box.hidden?K.filter(e=>!e.hidden).length:0;}};})();
const ENGE_MESS={get f(){return{sX,sZ,sWY,sR,sSt,sFoe,sAct,sUnit,sSide,sSlot,sRt,NA,sGa};},h:H,wd:(x,z)=>wandD(z,x),wh:(x,z)=>wandHoehe(x,z),q:(q,d,l)=>[qx(q,d,l),qz(q,d,l)],qf:q=>qf(q),frei:(q,u)=>wehrFrei(q,u),auf:(u,q)=>wehrAuf(u,q,true),ab:u=>wehrAb(u),push:(x,z,p,u)=>wandPush(x,z,p,BU?BU.v(u):false)?[_hx,_hz]:null,
  breit:(u,x,z,nx,nz)=>{let b=0;for(const s of[-1,1])for(let k=.25;k<=ENG_BREITE;k+=.25){if(wandPush(x+nx*s*k,z+nz*s*k,0,BU?BU.v(u):false))break;b+=.25;}return b;},zeichen:()=>EZ.zahl(),
  tr:ENGE_AN?(x,z,y)=>WA.L.some(q=>{if(!q._auf)return false;const A=q._auf,l2=(A.kx-A.fx)**2+(A.kz-A.fz)**2,t=((x-A.fx)*(A.kx-A.fx)+(z-A.fz)*(A.kz-A.fz))/l2;if(t<-.1||t>1.15)return Math.hypot(x-A.kx,z-A.kz)<1.2;const X=A.fx+(A.kx-A.fx)*t,Z=A.fz+(A.kz-A.fz)*t;if(Math.hypot(x-X,z-Z)>.9)return false;gangOrt(A,Math.max(0,Math.min(1,t))*A.L);return A.leiter||Math.abs(y-_ga[2])<.8;}):null};   // nur für Tests
