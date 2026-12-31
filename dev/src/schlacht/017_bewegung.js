/* ====================================================================================================
   Bewegung: Einheitsanker (Ziel der Formation) und jeder Soldat einzeln, jedes Bild
   ==================================================================================================== */
let _wx=0,_wz=0;
function wegpunkt(u){   // Liegt ein Hindernis auf der Geraden zum Ziel, steht ein Zwischenpunkt seitlich daran vorbei (Kreis + halbe Einheitsbreite + Abstand; die Seite mit dem kürzeren Umweg, danach beibehalten) -> _wx,_wz
  const sx=u.cx,sz=u.cz,pad=(Math.min(u.np,BREIT)-1)*ABST*.5+2.5;let tx=u.destX,tz=u.destZ,hit=false,skip=-1;
  for(let it=0;it<3;it++){
    const vx=tx-sx,vz=tz-sz,L2=vx*vx+vz*vz;if(L2<64)break;
    let best=-1,bt=2;
    for(let k=0;k<HC.length;k+=3){
      if(k===skip)continue;
      const ox=HC[k],oz=HC[k+1],rr=HC[k+2]+pad,ex=ox-sx,ez=oz-sz;
      if(ex*ex+ez*ez<rr*rr*.5||(tx-ox)*(tx-ox)+(tz-oz)*(tz-oz)<rr*rr)continue;   // wir stehen schon darin / das Ziel liegt darin: hindPush regelt das
      const t=(ex*vx+ez*vz)/L2;if(t<=.02||t>=1||t>=bt)continue;
      const cx=sx+vx*t-ox,cz=sz+vz*t-oz;if(cx*cx+cz*cz>=rr*rr)continue;
      best=k;bt=t;
    }
    if(best<0)break;
    const ox=HC[best],oz=HC[best+1],rr=HC[best+2]+pad+2,l=Math.sqrt(L2),nx=-vz/l,nz=vx/l;
    let sg=u.wpK===best?u.wpS:0;
    if(!sg){const ax=ox+nx*rr,az=oz+nz*rr,bx=ox-nx*rr,bz=oz-nz*rr;
      sg=(Math.hypot(ax-sx,az-sz)+Math.hypot(tx-ax,tz-az))<=(Math.hypot(bx-sx,bz-sz)+Math.hypot(tx-bx,tz-bz))?1:-1;u.wpK=best;u.wpS=sg;}
    tx=Math.max(-FELD_X+3,Math.min(FELD_X-3,ox+nx*rr*sg));tz=Math.max(-FELD_Z+3,Math.min(FELD_Z-3,oz+nz*rr*sg));skip=best;hit=true;
  }
  if(!hit){u.wpK=-1;return false;}
  _wx=tx;_wz=tz;return true;
}
/* Reiter reiten um Truppen herum (Spieltest 23.12.): Rechteck um jede Einheit im Weg (Feinde mit Abstand, eigene stehende knapp), Umweg über die günstigere Seite -> _wx,_wz */
function truppenWeg(u){
  if(stillT>45)return false;
  const T=u.atkT>=0&&!u.anl?U[u.atkT]:null,sp=!KIS[u.side],sx=u.cx,sz=u.cz;let tx=u.destX,tz=u.destZ,hit=false,skip=null;
  for(let it=0;it<3;it++){
    let best=null,bt=2,B=null;const D=Math.hypot(tx-sx,tz-sz);if(D<6)break;
    for(const v of U){
      if(v===u||v===T||v===skip||gone(v)||v.state==='flieht'||v.state==='wartet'||u.gm&&v.gm===u.gm)continue;   // im Verband niemandem ausweichen, der mitmarschiert
      const eig=v.side===u.side;if(eig&&v.curSpeed>1&&!v.engaged||!eig&&(v.vers||!u.reit&&!sp))continue;   // Fußvolk des Computers umgeht nur die eigenen Reihen, deines auch den Feind (29.12.)
      const eng=v.engaged&&v.sn>0,ox=eng?v.mx:v.cx,oz=eng?v.mz:v.cz,L=v.rx+u.rx*(eig?.6:.8)+(eig?1.5:4),Q=v.rz+(eig?4:v.def.pike?11:8),c=Math.cos(v.f),s=Math.sin(v.f);
      const lok=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c],a=lok(sx,sz),b=lok(tx,tz);
      if(Math.abs(a[0])<L&&Math.abs(a[1])<Q||Math.abs(b[0])<L*.9&&Math.abs(b[1])<Q*.8)continue;   // schon daran vorbei oder Ziel steht dicht daneben
      let t0=0,t1=1,ok=true;for(let k=0;k<2&&ok;k++){const M=k?Q:L,d=b[k]-a[k];if(Math.abs(d)<1e-6){if(Math.abs(a[k])>=M)ok=false;continue;}let p=(-M-a[k])/d,q=(M-a[k])/d;if(p>q){const h=p;p=q;q=h;}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>=t1)ok=false;}
      if(ok&&t0<bt){bt=t0;best=v;B={ox,oz,c,s,L:L+1.5,Q:Q+1.5,a,b};}
    }
    if(!best)break;
    const {a,b,Q}=B,kante=sg=>{let L=B.L;for(let k=0,neu=true;k<6&&neu;k++){neu=false;for(const w of U){if(w===best||w===u||w===T||gone(w)||w.state==='flieht'||w.state==='wartet'||w.vers&&w.side!==u.side)continue;if(w.side===u.side?w.curSpeed>1&&!w.engaged:!u.reit&&!sp)continue;   // Nachbarn in derselben Reihe mit umgehen
      const wx=w.engaged&&w.sn>0?w.mx:w.cx,wz=w.engaged&&w.sn>0?w.mz:w.cz,lw=((wx-B.ox)*B.c-(wz-B.oz)*B.s)*sg,qw=(wx-B.ox)*B.s+(wz-B.oz)*B.c,g=w.rx+u.rx*.8+5.5;if(Math.abs(qw)<Q+w.rz+2&&Math.abs(lw-L)<g&&lw+g>L+.5){L=lw+g;neu=true;}}}return L;},weg=sg=>{const L=kante(sg),n=[sg*L,(a[1]>=0?1:-1)*Q],f=[sg*L,(b[1]>=0?1:-1)*Q],d1=Math.hypot(a[0]-n[0],a[1]-n[1]),d2=Math.hypot(n[0]-f[0],n[1]-f[1]),d3=Math.hypot(f[0]-b[0],f[1]-b[1]),wx=B.ox+sg*L*B.c,wz=B.oz-sg*L*B.s;return{L,n,f,k:d1+d2+d3+(Math.abs(wx)>FELD_X-4||Math.abs(wz)>FELD_Z-4?400:0)};};
    const p=weg(1),q=weg(-1);let sg=p.k<=q.k?1:-1;if(u.twK===best.i&&u.twS&&spielzeit-u.twZ<1&&(u.twS>0?p.k-q.k:q.k-p.k)<45)sg=u.twS;
    if(!u.reit&&(sg>0?p:q).k>Math.hypot(b[0]-a[0],b[1]-a[1])+(sp?95:55))break;   // zu weit für Männer zu Fuß
    u.twK=best.i;u.twS=sg;u.twZ=spielzeit;const w=sg>0?p:q,z=a[0]*sg>=w.L-3||Math.hypot(a[0]-w.n[0],a[1]-w.n[1])<5?w.f:w.n;
    tx=Math.max(-FELD_X+3,Math.min(FELD_X-3,B.ox+z[0]*B.c+z[1]*B.s));tz=Math.max(-FELD_Z+3,Math.min(FELD_Z-3,B.oz-z[0]*B.s+z[1]*B.c));skip=best;hit=true;
  }
  if(!hit)return false;_wx=tx;_wz=tz;return true;
}
/* Fremde Blöcke in der Nähe: Der einzelne Mann geht an ihnen entlang statt mitten hindurch (nur unterwegs, nicht im Kampf und nicht gegen das eigene Ziel) */
function bloeckeSuchen(){
  for(const u of U){const L=u.blk||(u.blk=[]);L.length=0;if(WA||gone(u)||u.ele||u.engaged||phase!=='schlacht'||stillT>45)continue;
    for(const v of U){if(v===u||v.ele||gone(v)||v.state==='flieht'||v.state==='wartet'||u.atkT===v.i)continue;
      const eig=v.side===u.side;if(eig?v.curSpeed>1&&!v.engaged:v.vers||!u.reit)continue;
      const e=v.engaged&&v.sn>0,x=e?v.mx:v.cx,z=e?v.mz:v.cz,dx=x-u.cx,dz=z-u.cz;if(dx*dx+dz*dz>4900)continue;
      L.push({x,z,c:Math.cos(v.f),s:Math.sin(v.f),hx:v.rx+(u.reit?1.2:.5),hz:v.rz+(u.reit?1.2:.5)});}}
}
let _dx=0,_dz=0;
function blockWeg(u,x,z,tx,tz,vx,vz){   // Geschwindigkeit an den Blöcken entlanglenken -> _dx,_dz
  const sp=Math.hypot(vx,vz),T=u.reit?.9:.5;
  for(const B of u.blk){
    const qx=(tx-B.x)*B.c-(tz-B.z)*B.s,qz=(tx-B.x)*B.s+(tz-B.z)*B.c;if(Math.abs(qx)<B.hx&&Math.abs(qz)<B.hz)continue;   // der eigene Platz liegt darin
    const px=(x-B.x)*B.c-(z-B.z)*B.s,pz=(x-B.x)*B.s+(z-B.z)*B.c;let wx=vx*B.c-vz*B.s,wz=vx*B.s+vz*B.c;const ix=Math.abs(px)<B.hx,iz=Math.abs(pz)<B.hz;
    if(ix&&iz){if(B.hx-Math.abs(px)<B.hz-Math.abs(pz)){wx=(px>=0?1:-1)*sp;wz*=.4;}else{wz=(pz>=0?1:-1)*sp;wx*=.4;}}
    else{const nx=px+wx*T,nz=pz+wz*T;let t0=0,t1=1,ok=true;for(let k=0;k<2&&ok;k++){const M=k?B.hz:B.hx,a=k?pz:px,d=(k?nz:nx)-a;if(Math.abs(d)<1e-6){if(Math.abs(a)>=M)ok=false;continue;}let p=(-M-a)/d,q=(M-a)/d;if(p>q){const h=p;p=q;q=h;}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>=t1)ok=false;}
      if(!ok)continue;
      if(!iz){wz=0;wx=(px+qx>=0?1:-1)*sp;}else{wx=0;wz=(pz+qz>=0?1:-1)*sp;}}
    vx=wx*B.c+wz*B.s;vz=-wx*B.s+wz*B.c;}
  _dx=vx;_dz=vz;
}
/* Freie Seite (29.12., Moritz: „Meine Einheiten taten sich schwer, in den Rücken zu fallen“): Greifen schon eigene Truppen dasselbe Ziel an und versperren den geraden Weg,
   geht die nächste außen herum und packt an der freien Seite oder im Rücken an, statt sich hinten anzustellen. Nur Truppen des Spielers, nur auf freiem Feld. -> _wx,_wz */
const ANL=[1.6,-1.6,2.1,-2.1,2.6,-2.6,Math.PI,1.1,-1.1],_anB=[];
function anlauf(u,T,dt){
  if(WA||FLU||KIS[u.side]||u.anlAus===T.i||u.ele||u.art||u.engaged||phase!=='schlacht'||T.state==='flieht'||u.fern&&u.mun>0){u.anl=null;return false;}
  const tx=T.sn>0?T.mx:T.cx,tz=T.sn>0?T.mz:T.cz,dx=u.cx-tx,dz=u.cz-tz,d=Math.hypot(dx,dz),w0=Math.atan2(dx,dz);
  if(u.anlZ!==T.i){u.anlZ=T.i;u.anl=null;u.anlT=0;u.anlF=false;}
  if(u.anlF||d<9&&!u.anl)return false;
  if((u.anlT-=dt)<=0){u.anlT=.5;_anB.length=0;
    for(const v of U)if(v!==u&&v.side===u.side&&!gone(v)&&v.state!=='flieht'&&(v.engaged?v.foeU===T.i||v.nahE===T.i:v.atkT===T.i&&(v.anl||Math.hypot(v.cx-tx,v.cz-tz)<d-4)))_anB.push(v.anl?v.anl.w:Math.atan2((v.engaged?v.mx:v.cx)-tx,(v.engaged?v.mz:v.cz)-tz));
    const frei=w=>_anB.every(b=>Math.abs(wrap(w-b))>.8);
    if(u.anl?u.anl.wart||!frei(u.anl.w):true){u.anl=null;if(_anB.length&&!frei(w0))for(const a0 of ANL){const a=(u.i&1)?-a0:a0,w=w0+a,R=Math.max(T.rx,T.rz)+u.rz+9;if(frei(w)&&Math.abs(tx+Math.sin(w)*R)<FELD_X-4&&Math.abs(tz+Math.cos(w)*R)<FELD_Z-4){u.anl={w};break;}}
      if(!u.anl&&_anB.length>3&&!frei(w0)&&d<Math.max(T.rx,T.rz)+u.rz+34)u.anl={w:w0,wart:true};}}   // ringsum besetzt: als Rückhalt stehen bleiben, statt von hinten zu drängeln; alle 0,5 s neu geprüft
  if(!u.anl)return false;
  if(u.anl.wart){const R=Math.max(T.rx,T.rz)+u.rz+17;_wx=tx+Math.sin(u.anl.w)*Math.max(R,Math.min(d,R+6));_wz=tz+Math.cos(u.anl.w)*Math.max(R,Math.min(d,R+6));return true;}
  const R=Math.max(T.rx,T.rz)+u.rz+9;_wx=tx+Math.sin(u.anl.w)*R;_wz=tz+Math.cos(u.anl.w)*R;
  if(Math.abs(wrap(u.anl.w-w0))<.22||Math.hypot(_wx-u.cx,_wz-u.cz)<5){u.anl=null;u.anlF=true;return false;}   // an der freien Seite: jetzt zupacken
  return true;}
function bewegen(dt){
  bloeckeSuchen();
  for(const u of U){
    if(gone(u))continue;
    if(u.runT>0)u.runT-=dt;
    if(WA&&u.wehrZ&&u.state!=='flieht'){if(!wehrFrei(u.wehrZ,u))u.wehrZ=null;else if(!u.engaged&&(Math.hypot(u.cx-qx(u.wehrZ,WA.b+5),u.cz-qz(u.wehrZ,WA.b+5))<2.5||ENGE_AN&&!u.hasDest&&Math.hypot(u.cx-u.wehrZ.x,u.cz-u.wehrZ.z)<16))wehrAuf(u,u.wehrZ,false);}
    if(WA&&u.wehr){if(u.state==='flieht'||u.wehr.offen)wehrAb(u);else{u.cx=qx(u.wehr,.55);u.cz=qz(u.wehr,.55);u.f=qf(u.wehr);u.hasDest=false;u.curSpeed=0;u.loose=0;u.stX=u.cx;u.stZ=u.cz;u.hoehe=BU?u.wehr.oben:H(u.cx,u.cz)+WA.h;if(phase!=='ende')u.state=u.engaged?'kampf':'steht';continue;}}
    if(u.def.sar&&(u.sarT-=dt)<=0){u.sarT=.3;const e=naechster(u,false);u.feindD=e?Math.hypot(e.cx-u.cx,e.cz-u.cz):999;}   // Abstand zum nächsten Feind (Pike gesenkt unter 40 m)
    if(u.trumT>0)u.trumT-=dt;
    if(u.state==='flieht'){
      if(u.sn>0){u.cx=u.mx;u.cz=u.mz;}
      u.f+=Math.max(-6*dt,Math.min(6*dt,wrap(u.fAng-u.f)));u.curSpeed=u.def.run;
      continue;
    }
    if(phase==='ende'){u.curSpeed=0;continue;}
    if(u.atkT>=0){const T=U[u.atkT];
      if(gone(T)){u.atkT=-1;u.hasDest=false;}else{if(anlauf(u,T,dt)){u.destX=_wx;u.destZ=_wz;}else{u.destX=T.cx;u.destZ=T.cz;}u.hasDest=true;}}
    if((u.engaged||u.qU>=0)&&u.linie){if(u.qU>=0)ringAnker(u,dt);else linienAnker(u,dt);u.curSpeed=0;u.loose=Math.max(0,u.loose-dt*.9);u.state=u.engaged?'kampf':'marsch';
      u.hoehe=H(u.cx,u.cz);u.cx=Math.max(-FELD_X,Math.min(FELD_X,u.cx));u.cz=Math.max(-FELD_Z,Math.min(FELD_Z,u.cz));if(HN){hindPush(u.cx,u.cz,1.5);u.cx=_hx;u.cz=_hz;}if(FLU&&flussPush(u.cx,u.cz,0)){u.cx=_hx;u.cz=_hz;}if(WA&&wandPush(u.cx,u.cz,BU?.3:0,BU?BU.v(u):false)){u.cx=_hx;u.cz=_hz;}continue;}
    if(u.engaged){   // Anker folgt den Kämpfenden
      if(u.sn>0){const k=Math.min(1,dt*1.5);u.cx+=(u.mx-u.cx)*k;u.cz+=(u.mz-u.cz)*k;}
      const F=u.foeU>=0?U[u.foeU]:null;
      if(F&&!formW(u).starr&&!u.umf)u.f+=Math.max(-2*dt,Math.min(2*dt,wrap(Math.atan2(F.cx-u.cx,F.cz-u.cz)-u.f)));
      u.curSpeed=0;u.loose=Math.max(0,u.loose-dt*.9);u.state='kampf';continue;
    }
    let moving=false;
    if(u.linie&&phase==='schlacht'&&(u.zT-=dt)<=0){u.zT=.25;const e=naechster(u,false);u.feindD=e?Math.hypot(e.cx-u.cx,e.cz-u.cz):999;
      // Zoegern vor dem Kontakt: kurz verlangsamen, Geschrei, dann der letzte Anlauf. Stammeskrieger, Sturmtrupps und Phalanx zoegern nicht, und wer von ihnen angestuermt wird, auch nicht.
      if(e&&!u.zogen&&u.hasDest&&!u.fern&&!u.wehr&&u.ai!=='sturm'&&u.gat!=='wild'&&u.gat!=='pike'&&e.gat!=='wild'){const l=u.feindD||1,luecke=l-(u.tief-1)/2*u.abz-(e.tief-1)/2*e.abz;
        if(luecke>8&&luecke<13&&((u.destX-u.cx)*(e.cx-u.cx)+(u.destZ-u.cz)*(e.cz-u.cz))/(l*(Math.hypot(u.destX-u.cx,u.destZ-u.cz)||1))>.75){u.zogen=true;u.zoeg=Math.max(.4,1.2-.2*(u.ein.rang||0));ereignis('kriegsgeschrei',u.cx,u.cz);}}
      else if(u.zogen&&u.feindD>40)u.zogen=false;}
    const ox0=u.cx,oz0=u.cz;
    if(u.hasDest){
      let dx=u.destX-u.cx,dz=u.destZ-u.cz,d=Math.hypot(dx,dz)||1e-3;   // nie 0: sonst NaN, wenn Einheit und Ziel aufeinanderstehen
      if(d<.6&&u.atkT<0)u.hasDest=false;
      else{
        gasseKurz=!!WA&&engHaken(u,dt);
        if(WA&&wandZiel(u.cx,u.cz,u.destX,u.destZ,BU?BU.v(u):u.reit||u.ele||!!u.art||u.side===WA.seite)){dx=_fx-u.cx;dz=_fz-u.cz;d=Math.hypot(dx,dz)||1e-3;if(d<.8&&u.atkT<0&&(BU?BU.zu:!WA.o.length))u.hasDest=false;}   // Mauer dazwischen: über Tor, Bresche oder Leiter
        else if(FLU&&furtZiel(u.cx,u.cz,u.destX,u.destZ)){dx=_fx-u.cx;dz=_fz-u.cz;d=Math.hypot(dx,dz)||1e-3;}   // Fluss dazwischen: über die Furt
        else if(FWK&&FWK.aktiv&&FWK.weg(u)){dx=FWK.x-u.cx;dz=FWK.z-u.cz;d=Math.hypot(dx,dz)||1e-3;}   // Wall oder Wagen dazwischen: durchs Tor, die Bresche, sonst davor und einreißen
        else if(!u.ele&&!u.art&&!WA&&d>10&&phase==='schlacht'&&truppenWeg(u)){dx=_wx-u.cx;dz=_wz-u.cz;d=Math.hypot(dx,dz)||1e-3;}   // Truppen im Weg: außen herum
        else if(HC.length&&d>8&&wegpunkt(u)){dx=_wx-u.cx;dz=_wz-u.cz;d=Math.hypot(dx,dz)||1e-3;}   // Hindernis im Weg: erst zum Zwischenpunkt
        gasseKurz=false;u.stX=u.cx+dx;u.stZ=u.cz+dz;
        u.stau=vordermann(u,dx/d,dz/d);
        const h=Math.atan2(dx,dz),df=wrap(h-u.f);
        u.f+=Math.max(-2.5*dt,Math.min(2.5*dt,df));
        if(u.ele&&u.run&&u.trumT<=0&&u.atkT>=0&&d>38&&d<95&&phase==='schlacht'){u.trumT=45;if(Math.random()<.7)trompetenEinheit(u);}   // gelegentlich vor dem Ansturm
        const an=phase==='schlacht'&&u.linie&&!WA&&!u.engaged&&u.atkT>=0&&!u.faNoRun&&!u.def.sar&&(!u.fern||!(u.mun>0))&&u.feindD<34;   // 26.12.: die letzten Schritte im Sturmlauf – jede Truppe mit Angriffsbefehl, beide Seiten gleich
        let sp=((u.run||an)&&!u.faNoRun)?u.def.run*(1-.3*u.muede):u.def.walk*(1-.12*u.muede);if(Math.abs(df)>1)sp*=.35;if(u.scheu)sp*=.82;sp*=u.faV;
        if(u.gm){sp=Math.min(sp,u.gm.v);const rest=Math.hypot(u.destX-u.cx,u.destZ-u.cz);let weit=rest;for(const v of u.gm.L)if(v!==u&&v.gm===u.gm&&v.hasDest&&!v.engaged&&v.state!=='flieht'&&!gone(v))weit=Math.max(weit,Math.hypot(v.destX-v.cx,v.destZ-v.cz));if(weit-rest>3)sp*=Math.max(.3,1-(weit-rest-3)/10);}   // Verband: Schritt der Langsamsten, wer vorn ist, wartet
        if(u.zoeg>0){u.zoeg-=dt;sp*=.45;if(u.run)u.runT=.7;}   // der Wille zum Ansturm bleibt
        {grad(u.cx,u.cz);const sl=(_gx*dx+_gz*dz)/d;sp*=sl>0?1-Math.min(.4,sl*2.2):1+Math.min(.12,-sl);sp*=1-.3*WF(u.cx,u.cz);if(FLU)sp*=furtK(u.cx,u.cz);if(FWK&&FWK.aktiv)sp*=FWK.tempo(u.cx,u.cz);if(WA){sp*=wandTempo(u.cx,u.cz);if(u.wA&&u.side!==WA.seite&&!u.ele)sp=Math.min(sp,WA.towU===u?.42:!u.wA.k?(u.gr&&u.gr.art==='ram'?(BU?1.2:.8):9):(BU?1.6:1.15));if(u.sz)sp=Math.min(sp,u.def.walk*.8);}}   // Rammbock 0,8 m/s, Turm 0,42, Leiterträger 1,15 (27.12.) · bergauf langsamer, Wald bremst, Furt halbiert
        if(u.sn>0&&!u.loesen){const lag=Math.hypot(u.cx-u.mx,u.cz-u.mz);sp*=Math.max(.25,Math.min(1,1-(lag-3)/6));}   // wartet auf die Soldaten
        if(u.feuW>0){u.feuW-=dt;if(FEU.an(u.cx+dx/d*5,u.cz+dz/d*5)&&!FEU.an(u.cx,u.cz))sp=0;}
        if(u.stau)sp=0;   // Gedränge: hinter der Truppe davor warten, der Befehl bleibt
        const st=Math.min(sp*dt,d);u.cx+=dx/d*st;u.cz+=dz/d*st;u.curSpeed=st/dt;moving=true;
        if((u.run||an)&&u.curSpeed>(an?1.2:2)*T_WEG)u.runT=.7;
      }
    }
    if(!moving){u.stau=null;u.curSpeed=0;u.rueck=false;u.stX=u.cx;u.stZ=u.cz;if(u.zielF!=null){const df=wrap(u.zielF-u.f);u.f+=Math.max(-1.5*dt,Math.min(1.5*dt,df));u.blF=null;u.blT=3;if(Math.abs(df)<.03)u.zielF=null;}
      if(phase==='schlacht'&&!u.ele&&!(LAU&&LAU.an)){if((u.blT=(u.blT||0)-dt)<=0){u.blT=.4+Math.random()*.2;const e=naechster(u,false),R=KIS[u.side]?150:60;u.blD=e?Math.hypot(e.cx-u.cx,e.cz-u.cz):999;u.blF=e&&u.blD<R?Math.atan2(e.cx-u.cx,e.cz-u.cz):null;}   // steht: dreht die Front zum nächsten Feind, der Spieler nur bei naher Gefahr
        if(u.blF!=null&&!u.wehr&&u.festF==null&&u.fa!=='karree'){const df=wrap(u.blF-u.f);if(Math.abs(df)>.3&&!formHaelt(u,df)){const dr=.3*(formW(u).dreh||1)*dt;u.f+=Math.max(-dr,Math.min(dr,df));}}}}
    u.hoehe=H(u.cx,u.cz);
    {const wd=WF(u.cx,u.cz),lz=Math.max(moving?1:0,.85*wd);u.loose+=(lz-u.loose)*Math.min(1,dt*(lz>u.loose?.6:.9));}   // Wald lockert die Formation
    u.cx=Math.max(-FELD_X,Math.min(FELD_X,u.cx));u.cz=Math.max(-FELD_Z,Math.min(FELD_Z,u.cz));
    if(HN){hindPush(u.cx,u.cz,1.5);u.cx=_hx;u.cz=_hz;}   // der Anker gleitet um Felsen und Häuser
    if(WA&&wandPush(u.cx,u.cz,BU?.3:0,BU?BU.v(u):false)){u.cx=_hx;u.cz=_hz;}
    if(FWK&&FWK.aktiv&&moving)FWK.anker(u,ox0,oz0);
    if(FLU&&flussPush(u.cx,u.cz,0)){u.cx=_hx;u.cz=_hz;}                  // und bleibt aus dem Tiefwasser
    u.state=moving?(u.run?'lauf':'marsch'):'steht';
  }
}
const sp2=(x,z)=>x*x+z*z;
function ansturmZiel(i){   // nächster Gegner bis 10 m vor dem Reiter (Winkel zählt mit)
  const side=sSide[i],cx=((sX[i]-GX0)/ZELLE)|0,cz=((sZ[i]-GZ0)/ZELLE)|0,fx=Math.sin(sR[i]),fz=Math.cos(sR[i]);
  let best=-1,bs=1e9;
  for(let gz=Math.max(0,cz-5);gz<=Math.min(GH-1,cz+5);gz++)for(let gx=Math.max(0,cx-5);gx<=Math.min(GW-1,cx+5);gx++)
    for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
      if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
      const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],d2=dx*dx+dz*dz,dt=(dx*fx+dz*fz)/(Math.sqrt(d2)+1e-6);
      if(dt<.8||WA&&wandTrennt(sX[i],sZ[i],sX[j],sZ[j])||FWK&&FWK.aktiv&&FWK.quer(sX[i],sZ[i],sX[j],sZ[j],1,sSide[i]))continue;const sc=d2*(2.4-dt);if(sc<bs){bs=sc;best=j;}
    }
  return best;
}
function ansturmKontakt(i){   // erster lebender Gegner in 2 m vor dem Reiter -> Aufprall
  const side=sSide[i],cx=((sX[i]-GX0)/ZELLE)|0,cz=((sZ[i]-GZ0)/ZELLE)|0,fx=Math.sin(sR[i]),fz=Math.cos(sR[i]);
  for(let gz=Math.max(0,cz-1);gz<=Math.min(GH-1,cz+1);gz++)for(let gx=Math.max(0,cx-1);gx<=Math.min(GW-1,cx+1);gx++)
    for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
      if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
      const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],d2=dx*dx+dz*dz;
      if(d2<16&&!sScheu[i]&&sRad[i]<=1&&U[sUnit[j]].fa==='karree'){sScheu[i]=1;if(Math.random()<KARREE.scheu){sCh[i]=2;sVX[i]*=-.15;sVZ[i]*=-.15;sCool[i]=.9;pferdZuck(i,P_STEIG,1.1);ereignis('wiehern',sX[i],sZ[i]);return;}}
      if(d2<16&&!sScheu[i]&&sRad[i]<=1){const v=U[sUnit[j]];   // vor einer stehenden Speerfront scheut manches Pferd
        if(v.def.speer&&sVX[j]*sVX[j]+sVZ[j]*sVZ[j]<1&&Math.abs(wrap(Math.atan2(sX[i]-sX[j],sZ[i]-sZ[j])-sR[j]))<1){sScheu[i]=1;
          if(Math.random()<.18){sCh[i]=2;sVX[i]*=-.15;sVZ[i]*=-.15;sCool[i]=.7;pferdZuck(i,P_STEIG,1.1);ereignis('wiehern',sX[i],sZ[i]);return;}}}
      if(d2<(sRad[i]>1?9:4)&&dx*fx+dz*fz>-.2&&!(WA&&wandTrennt(sX[i],sZ[i],sX[j],sZ[j]))&&!(FWK&&FWK.aktiv&&FWK.quer(sX[i],sZ[i],sX[j],sZ[j],1,side))){aufprall(i,j);return;}
    }
}
function pferdClip(i,sp,u){   // Pferd: Gangart nach tatsächlicher Geschwindigkeit, Abspielrate = Tempo / Schritttempo des Clips
  if(pT[i]>0){if(pfNur[i]&&sp>.6&&!u.ele)pT[i]=0;else return;}   // aus der Regung sofort in den Gang, sonst rutscht das Tier
  const cl=KIT[sMk[i]].pcl;let ci;
  if(u.ele){   // Elefant: Stehen, Gehen, Ansturm (Tempo je Clip aus dem Paket, vom Stützfuß gemessen); Panik hat eigenen Clip
    if(sPanK[i]){setClipP(i,P_PANIK,Math.max(.5,Math.min(1.7,sp/((cl[P_PANIK].speed||4.5)*GROSS(i)))));return;}
    if(sp<(pCur[i]===P_ST?.3:.12))ci=P_ST;else if(sp<(pCur[i]===P_ANST?1.8:2.1))ci=P_SCHR;else ci=P_ANST;
    if(ci===P_ST&&tierRegung(i,u))return;setClipP(i,ci,ci===P_ST?1:Math.max(.4,Math.min(1.8,sp/((cl[ci].speed||(ci===P_SCHR?1.8:5.5))*GROSS(i)))));return;
  }
  if(sp<(PF_STAND.has(pCur[i])?.3:.12))ci=P_ST;
  else if(sp<(pCur[i]===P_SCHR?2.2:1.9))ci=P_SCHR;   // Grenzen so, dass jeder Gang in seinem natürlichen Takt bleibt
  else if(sp<(pCur[i]===P_TRAB?4.8:4.4))ci=P_TRAB;
  else ci=(sCh[i]===1||sRush[i]>0||(u.atkT>=0&&u.run&&sp>6))?P_ANST:P_GAL;
  if(ci===P_ST){pferdSteht(i,u);return;}
  if((i*31)%7<3)ci=ci===P_GAL?P_GAL2:ci===P_ANST?P_ANST2:ci;   // knapp die Hälfte galoppiert auf der anderen Hand
  setClipP(i,ci,Math.max(.4,Math.min(1.75,sp/((cl[ci].speed||4)*GROSS(i)))));
}
const TIER_RUHE=[P_SCHARR,P_WERF,P_UMS,P_SENK,P_WERF,P_UMS],TIER_ENG=[P_TANZ,P_WERF,P_SCHARR,P_TANZ];
function tierRegung(i,u){   // Tier im Stand: ab und zu scharren, Kopf werfen, umsehen, Hals senken; nah am Feind tänzelt es. Reines Bild
  if(pCur[i]!==P_ST||Math.random()>(u.state==='kampf'?.0044:.0055))return false;
  const L=u.state==='kampf'||sFoe[i]>=0?TIER_ENG:TIER_RUHE,ci=L[Math.random()*L.length|0],c=KIT[sMk[i]].pcl[ci];if(c.loop&&ci!==P_TANZ)return false;
  const sp=.88+Math.random()*.24,d=setClipP(i,ci,sp,true);pT[i]=(ci===P_TANZ?1.6+Math.random()*2.4:d)-.05;return true;
}
/* Pferde nehmen teil (29.12.): im Handgemenge nie still (auf der Stelle stampfen, zurückweichen, drängen, Kopf hochwerfen, selten austreten oder steigen), im Stand davor
   ruhen, scharren, schnauben. Reines Bild: eigener fester Zufall je Tier, Treffer und Ausgang bleiben */
const PF_STAND=new Set([P_ST,P_TANZ,P_KAMPF,P_KAMPF2,P_ZUR,P_DRAENG,P_HOCH,P_RUH,P_SCHN,P_SCHARR,P_WERF,P_UMS,P_SENK,P_AUS,P_STEIG,P_STEIG2]);
const PF_HAND=[[P_KAMPF,.30],[P_KAMPF2,.52],[P_TANZ,.66],[P_ZUR,.76],[P_DRAENG,.86],[P_HOCH,.95],[P_AUS,.98],[P_STEIG,1]],PF_RUHE=[P_SCHARR,P_WERF,P_UMS,P_SENK,P_SCHN,P_SCHN,P_UMS,P_SCHARR];
const pfKampf=(i,u)=>phase==='schlacht'&&(u.state==='kampf'||sFoe[i]>=0);
const pfWurf=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
function pferdSteht(i,u){
  const kampf=pfKampf(i,u),gang=.86+((i*17)%13)/48;
  if(kampf){const k=++pfZahl[i],w=pfWurf(i,k),ci=PF_HAND.find(e=>w<e[1])[0],c=KIT[sMk[i]].pcl[ci],v=gang*(.92+pfWurf(i,k+.5)*.2),d=setClipP(i,ci,v,true);
    pT[i]=c.loop?1.1+pfWurf(i,k+.25)*1.9:d-.05;pfNur[i]=1;return;}
  if(Math.random()<.006){const ci=PF_RUHE[(pfWurf(i,++pfZahl[i])*PF_RUHE.length)|0];pT[i]=setClipP(i,ci,gang,true)-.05;pfNur[i]=1;return;}
  setClipP(i,(i*7)%5<2?P_RUH:P_ST,gang);
}
const umblick=i=>.5*Math.sin(spielzeit*(.22+(i%7)*.05)+i*2.4);
function wankt(u,i){   // Moral 25-35: hinten wenden sich erst einzelne, dann mehr
  if(u.morale>=35||!u.linie||u.tief<2||u.gen||u.fa||u.kessel||u.state==='flieht')return false;
  const rw=(sSlot[i]/u.br)|0;return rw>=Math.max(1,u.tief-3)&&((i*29)%23)/23<(35-u.morale)/12;
}
/* Regungen im Leerlauf: Bruellen, Waffe heben, Schild schlagen, angerempelt stolpern, sich umdrehen und rufen. Aendert nichts am Kampf. */
/* Ruhehaltungen (28.12.): Wartende lösen sich einzeln aus dem Stillstand (Gewicht auf ein Bein, Schild sinken lassen, auf die Waffe stützen, zum Nachbarn sehen);
   Platz und Blickrichtung bleiben, die Reihe bleibt erkennbar. Sobald es ernst wird, stehen sie sofort wieder */
const istRuhe=c=>c>=C.ruhe_bein&&c<=C.ruhe_blick;
function ruhe(i,c){const K=KIT[sKit[i]];if(!K.cl[c].n.startsWith('ruhe_'))return false;setClip(i,c,.3+Math.random()*.2,true);sGest[i]=5+Math.random()*9;return true;}
function eigenleben(i,u,st,sp,dt){
  if(sGest[i]>0){sGest[i]-=dt;if(sp>1.8||st===S_FLIEH||sGest[i]>0&&istRuhe(sCur[i])&&(sp>.25||st!==S_FORM||u.feindD<=45||u.fa||u.beschuss>0||u.engaged)){sGest[i]=0;sDreh[i]=0;}return;}
  sDreh[i]=0;
  if((sGT[i]-=dt)>0)return;
  const zog=u.zoeg>0;sGT[i]=zog?.4+Math.random():1.2+Math.random()*4.5;
  if(st===S_FORM&&sp<.2&&!u.fa&&!zog&&u.feindD>45&&!u.art){   // Ruhe vor dem Kampf: umsehen, Helm richten, Schultern lockern, Waffe prüfen
    const rz=Math.random();
    if(rz<.3&&!(u.beschuss>0)&&!u.engaged){ruhe(i,C.ruhe_bein+((Math.random()*4)|0));return;}
    if(rz<.55&&!u.def.speer&&!u.def.sar){const L=[C.umsehen,C.helm,C.schultern,u.fern?C.strecken:C.waffe_heben],c=L[(Math.random()*4)|0],K=KIT[sKit[i]];if(K.cl[c]!==K.cl[C.stehen_bereit])sGest[i]=setClip(i,c,.8+Math.random()*.4,true);}
    return;}
  if(st===S_FLIEH||sp>(zog?1.8:.7)||u.fa||u.fern||!u.linie||sFoe[i]>=0&&(sSlot[i]<u.br||u.def.sar))return;
  const nah=st===S_KAMPF||u.feindD<45,rw=(sSlot[i]/u.br)|0,r=Math.random();let ci,d,tp=.8+Math.random()*.45;
  if(!nah){if(r>.04)return;ci=C.schild_hoch;d=.85;}
  else if(u.def.sar){if(r>.2)return;ci=C.bruell;d=1.6;}
  else if(r<(zog?.45:.18)){ci=C.bruell;d=1.6;if(rw>1&&!zog&&Math.random()<.6){sDreh[i]=(Math.random()<.5?-1:1)*(1.6+Math.random()*1.4);ereignis('ruf_nah',sX[i],sZ[i]);}}   // Rufer: dreht sich zu den Hinteren
  else if(r<(zog?.75:.3)){ci=C.schild_stoss;d=.66;}
  else if(r<(zog?.85:.48)&&rw>1){ci=C.jubeln;d=1+Math.random()*.7;}   // Waffe hoch
  else if(r<.56&&st===S_KAMPF&&rw){ci=C.stolpern;d=.66;}   // von hinten angerempelt
  else return;
  setClip(i,ci,tp,true);sGest[i]=d/tp;
}
/* Versatz beim Zeichnen: hinten draengt und stemmt man sich, Angeschlagene weichen zurueck, Vorkaempfer treten aus der Reihe */
function versatz(i,u,st,dt){
  let v=0,q=0,n=0;const t=spielzeit;
  if(st!==S_FLIEH&&u.linie&&!u.fa){
    const rw=(sSlot[i]/u.br)|0;
    if(st===S_KAMPF){
      if(sHP[i]<=u.def.hp*.45&&rw<2&&u.def.hp>1){v=-.7;n=-.09;}
      else if(u.pauseT<=0){
        if(rw>=1&&rw<=3){const s=Math.sin(t*2.1+u.i*1.7+rw*.6+(i%5)*.25);v=(u.gat==='hoplit'?.34:.18)+s*(u.gat==='hoplit'?.2:.14);n=.09+.07*s;}
        else if(!rw){v=Math.sin(t*(.9+(i%5)*.13)+i)*.22;n=.03;}
        if(u.knall&&schlachtZ-u.knallZ<.9&&rw<2){v+=.45*Math.sin((schlachtZ-u.knallZ)*3.5);n+=.12;}
      }
      if(!rw&&i%11===3&&(u.pauseT>0||u.lueck>1.4)&&sFoe[i]<0){v=1.5;}   // Vorkaempfer zwischen den Linien
      if((i*17)%9===0)q=Math.sin(t*.45+i)*.3;
    }else if(u.zoeg>0){if(!rw&&i%9===4)v=1.3;}
    else if(u.feindD<40&&i%13===6&&!rw)v=.7;
  }
  const c=Math.cos(u.f),s=Math.sin(u.f),k=Math.min(1,dt*2.5);
  sOX[i]+=(s*v+c*q-sOX[i])*k;sOZ[i]+=(c*v-s*q-sOZ[i])*k;sNg[i]+=(n-sNg[i])*k;
}
const sTtD=new Float32Array(N),sTtT=new Float32Array(N);
function tritt(i,d,dt){if(d<sTtD[i]-.04||d>sTtD[i]+.3){sTtD[i]=d;sTtT[i]=0;return false;}if((sTtT[i]+=dt)<1.2)return false;sTtT[i]=0;return true;}
function figuren(dt){
  hashBauen();
  for(let k=0;k<NU;k++){const u=U[k];u.ax=0;u.az=0;u.an=0;}
  for(let i=0;i<NA;i++){
    let st=sSt[i];
    if(st>=S_STIRBT){
      if(st===S_STIRBT){sActT[i]-=dt;if(sActT[i]<=0)sSt[i]=S_TOT;if(sRt[i]||sVX[i]!==0||sVZ[i]!==0){sX[i]+=sVX[i]*dt;sZ[i]+=sVZ[i]*dt;const kk=Math.max(0,1-3*dt);sVX[i]*=kk;sVZ[i]*=kk;}}   // gestürztes Pferd rutscht aus
      continue;
    }
    const u=U[sUnit[i]],K=u.def,act=sAct[i],reit=sRt[i];
    if(reit){if(pT[i]>0&&pT[i]<90)pT[i]-=dt;if(sRush[i]>0)sRush[i]-=dt;}
    if(u.ele){elefTick(i,u,dt);st=sSt[i];if(st>=S_STIRBT)continue;}
    let dvx=0,dvz=0,am=BESCHL,face=0,hf=false;
    sDelay[i]-=dt;
    if(sPanK[i]){   // Panik: rennt in eine feste Richtung und trampelt alles nieder, auch Eigene
      am=3;dvx=Math.sin(sPA[i])*4.6;dvz=Math.cos(sPA[i])*4.6;hf=true;face=sPA[i];
      sTT[i]-=dt;if(sTT[i]<=0){sTT[i]=.22;elefTrampel(i,3.4,1.0,3.4,true);}
    }
    else if(sTr[i]>0){am=4;hf=true;face=sR[i];}   // Trompeten: das Tier bleibt stehen
    else if(sJub[i]){am=8;hf=true;face=u.f+sJR[i];
      if(sJub[i]===1&&sJa[i]&&phase==='ende'){const o=i*12;if((spielzeit-sAn[o+2])*sAn[o+3]*30>sAn[o+1]+20+((i*37)%80)){sAn[o+4]=sAn[o];sAn[o+5]=sAn[o+1];sAn[o+6]=sAn[o+2];sAn[o+7]=sAn[o+3];sAn[o+9]=0;sAn[o+10]=spielzeit;jubelBild(i,KIT[sKit[i]],sJit[i]);}}}   // nach einer Pause noch einmal, anders
    else if(st===S_FLIEH){
      if(sDelay[i]<=0){const sp=K.run*sJit[i]*sFSp[i]*(1-.2*sFat[i]);dvx=Math.sin(sFA[i])*sp;dvz=Math.cos(sFA[i])*sp;am=6;hf=true;face=sFA[i];}
      else am=8;
    }
    else if(act===A_WURF){am=7;face=Math.atan2(sAX[i]-sX[i],sAZ[i]-sZ[i]);hf=true;}
    else if(act!==A_NIX){
      am=7;
      if(act===A_REAKT&&(sKX[i]!==0||sKZ[i]!==0)){dvx=sKX[i];dvz=sKZ[i];}
      if(!WA&&reit&&!u.ele&&act===A_SCHLAG&&sTgt[i]>=0&&sSt[sTgt[i]]===S_FLIEH){dvx=sVX[sTgt[i]];dvz=sVZ[sTgt[i]];}   // 28.12.: Verfolger schlagen im Reiten zu, statt für jeden Hieb anzuhalten
      const f=act===A_SCHLAG?sTgt[i]:sFace[i];
      if(f>=0&&sSt[f]<=S_FLIEH){face=Math.atan2(sX[f]-sX[i],sZ[f]-sZ[i]);hf=true;}
    }
    else if(st===S_KAMPF&&reit&&sCh[i]===1){   // Ansturm: gerade auf das Ziel der Einheit, Aufprall beim ersten Gegner im Weg
      sChT[i]-=dt;
      const F=u.chF>=0?U[u.chF]:null;let ax=Math.sin(sR[i]),az=Math.cos(sR[i]),j=sCT[i];
      if(j<0||sSt[j]>S_FLIEH||(sX[j]-sX[i])*(sX[j]-sX[i])+(sZ[j]-sZ[i])*(sZ[j]-sZ[i])>400){j=sCT[i]=ansturmZiel(i);}
      if(j>=0){const tx=sX[j]-sX[i],tz=sZ[j]-sZ[i],l=Math.hypot(tx,tz)||1;ax=tx/l;az=tz/l;}
      else if(F&&F.sn>0){const tx=F.mx+(sX[i]-u.mx)*.7-sX[i],tz=F.mz+(sZ[i]-u.mz)*.7-sZ[i],l=Math.hypot(tx,tz)||1;ax=tx/l;az=tz/l;}
      const sp=K.run*sJit[i]*(1-.2*sFat[i]);dvx=ax*sp;dvz=az*sp;face=Math.atan2(ax,az);hf=true;
      ansturmKontakt(i);
      if(sCh[i]===1&&sChT[i]<=0)sCh[i]=2;
    }
    else if(st===S_KAMPF&&reit&&sRush[i]>0){   // dringt in die Reihen ein
      const sp=sImp[i]*.38;dvx=Math.sin(sR[i])*sp;dvz=Math.cos(sR[i])*sp;face=sR[i];hf=true;
      if(u.ele){sTT[i]-=dt;if(sTT[i]<=0){sTT[i]=.3;elefTrampel(i,3.4,1.2,.6,false);}}
    }
    else if(st===S_KAMPF&&u.linie){   // Linienkampf: an der Leine um den eigenen Platz
      const f=sFoe[i],gl=Math.min(3,gliedVon(i)),pl=sPl[i],wk=!pl&&wankt(u,i),um=sUm[i]!==0&&sSlot[i]>=u.br*2&&u.nahE>=0;if(pl)umPlatzRing(u,i);else if(um)umWeg(u,i);else slotPos(u,sSlot[i],i);if(WA)gangZiel(u,i);
      if(wk){_tx-=Math.sin(u.f)*2.4;_tz-=Math.cos(u.f)*2.4;}
      if(BU&&gangAmBoden(u,i)&&!u.wehr)BU.platz(u,BU.v(u));
      if(FLU&&furtZiel(sX[i],sZ[i],_tx,_tz)||WA&&gangAmBoden(u,i)&&wandZiel(sX[i],sZ[i],_tx,_tz,BU?BU.v(u):reit===1||sSide[i]===WA.seite)){_tx=_fx;_tz=_fz;}
      if(FWK&&FWK.aktiv)FWK.platz(u,i,FWK.klasse(u));
      let gx=_tx,gz=_tz;hf=true;face=u.f+sJR[i]*.6+(f<0?umblick(i)*(gl?1:.5):0);if(u.fa==='karree')face=u.f+karreeBlick(u,sSlot[i]);if(pl)face=ringBlick(u,i)+(f<0?umblick(i)*.4:0);if(wk)face=u.f+PI*(.65+sJR[i]*3);   // Wankende sehen sich nach hinten um
      if(f>=0){
        const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i],d=Math.sqrt(dx*dx+dz*dz)+1e-6;face=Math.atan2(dx,dz);
        if(u.pauseT<=0){
          const re=K.reach+(sRad[f]>1?1.3:0)+(K.sar?.5+gl*1.1:K.speer?gl*.5:0);gx=sX[f]-dx/d*re;gz=sZ[f]-dz/d*re;
          let L=(um?1.3:LEINE[gl])+(u.gat==='wild'&&u.charge>0?sWild[i]*.25:0);if(sDu[i]===f){L+=1.1;const q=((i+f)&1?1:-1)*.42;gx-=dz/d*q;gz+=dx/d*q;}   // Zweikampf: tritt vor die Reihe und umkreist den Gegner
          if(pl){if(u.qU===u.i)L=gl?.4:.9;}else if(sFrei[i]>3||(U[sUnit[f]].state==='flieht'&&u.lnN<2))L=5.5;else if(Math.abs(wrap(face-u.f))>1.2)L=Math.max(L,1.6);
          const ex=gx-_tx,ez=gz-_tz,l=Math.hypot(ex,ez);if(l>L){gx=_tx+ex/l*L;gz=_tz+ez/l*L;}
        }
      }
      if(sDelay[i]<=0){const dx=gx-sX[i],dz=gz-sZ[i],d=Math.sqrt(dx*dx+dz*dz)+1e-6;
        if(d>.18){const ds=Math.min(((u.stoss&&u.charge>0)||d>(um?1.5:5)?K.run:K.walk*1.25)*sJit[i]*(1-.25*sFat[i]),d*2.2+.1);dvx=dx/d*ds;dvz=dz/d*ds;}}
    }
    else if(st===S_KAMPF){
      const f=sFoe[i];
      if(sDelay[i]>0){hf=true;face=u.f;}
      else if(f>=0){
        const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i],d=Math.sqrt(dx*dx+dz*dz)+1e-6,reach=K.reach+(sRad[f]>1?1.3:0);
        face=Math.atan2(dx,dz);hf=true;
        if(d>reach+.3){
          let sp=(sSt[f]===S_FLIEH||d>5)?K.run:K.walk*1.3;sp*=sJit[i]*(1-.25*sFat[i]);
          const ds=Math.min(sp,(d-reach)*2.5+.2+(!WA&&sSt[f]===S_FLIEH?Math.hypot(sVX[f],sVZ[f]):0));dvx=dx/d*ds;dvz=dz/d*ds;
        }else if(d<reach-.25){dvx=-dx/d*.5;dvz=-dz/d*.5;}
      }else if(sPX[i]!==NOGOAL){   // keinen Gegner: nach vorn drängen
        const dx=sPX[i]-sX[i],dz=sPZ[i]-sZ[i],d=Math.sqrt(dx*dx+dz*dz)+1e-6;
        face=Math.atan2(dx,dz);hf=true;
        if(d>(u.qR>=0?4+(i*7)%5*.8:1.3)){const ds=Math.min(K.walk*1.3*sJit[i]*(1-.25*sFat[i]),d*1.5);dvx=dx/d*ds;dvz=dz/d*ds;}
      }else{hf=true;face=u.qR>=0?Math.atan2(U[u.qR].cx-sX[i],U[u.qR].cz-sZ[i]):u.f;}
    }
    else{   // Formation: Platz ansteuern
      if(sPl[i])umPlatzRing(u,i);else slotPos(u,sSlot[i],i);if(WA)gangZiel(u,i);
      if(sWild[i]&&u.linie&&sSlot[i]<u.br*2&&u.hasDest&&u.run&&u.feindD<30){_tx+=Math.sin(u.f)*sWild[i];_tz+=Math.cos(u.f)*sWild[i];}   // Stammeskrieger preschen einzeln vor
      if(wankt(u,i)){_tx-=Math.sin(u.f)*2.4;_tz-=Math.cos(u.f)*2.4;}
      if(BU&&gangAmBoden(u,i)&&!u.wehr)BU.platz(u,BU.v(u));
      if(FLU&&furtZiel(sX[i],sZ[i],_tx,_tz)||WA&&gangAmBoden(u,i)&&wandZiel(sX[i],sZ[i],_tx,_tz,BU?BU.v(u):reit===1||sSide[i]===WA.seite)){_tx=_fx;_tz=_fz;}   // Fluss zwischen Soldat und Platz: über die Furt
      if(RI&&ENGE_AN)nachzug(u,i);
      if(FWK&&FWK.aktiv)FWK.platz(u,i,FWK.klasse(u));
      const dx=_tx-sX[i],dz=_tz-sZ[i],d=Math.sqrt(dx*dx+dz*dz)+1e-6;
      if(sMov[i]){if(d<.12)sMov[i]=0;else if(d<.6&&u.fern&&!u.engaged&&!u.hasDest&&tritt(i,d,dt))sMov[i]=0;/* kommt nicht näher: stehen bleiben statt auf der Stelle zu treten */}else if(d>(u.fa==='schildkroete'?.16:.45)){sMov[i]=1;sDelay[i]=u.fa==='schildkroete'?0:Math.random()*.4;}
      if(sMov[i]&&sDelay[i]<=0){
        const base=((((u.hasDest&&u.run)||u.runT>0)&&!u.faNoRun)?K.run:K.walk)*(imKarreeBilden(u)?1:u.faV);   // ins Karree gehen die Männer im gewohnten Schritt, nur die Truppe als Ganzes rückt langsam
        const vmax=base*sJit[i]*(1-.25*sFat[i])*(d>2.5?1.3:d>1?1.12:1);
        const ds=Math.min(vmax,2.2*d+.15);dvx=dx/d*ds;dvz=dz/d*ds;if(u.blk&&u.blk.length&&d>1){blockWeg(u,sX[i],sZ[i],_tx,_tz,dvx,dvz);dvx=_dx;dvz=_dz;}
        if(d>(reit?1:1.5)){face=Math.atan2(dvx,dvz);hf=true;}else{face=u.f+(u.art?artPlatz(u,sSlot[i])[2]:sJR[i]);hf=true;}
      }else{face=u.fa==='karree'&&!sPl[i]?u.f+karreeBlick(u,sSlot[i]):sPl[i]?ringBlick(u,i):u.qR>=0?Math.atan2(U[u.qR].cx-sX[i],U[u.qR].cz-sZ[i]):u.f+(u.art?artPlatz(u,sSlot[i])[2]:sJR[i]);hf=true;}
    }
    if(reit&&act===A_NIX&&!sJub[i]&&(dvx!==0||dvz!==0)){   // Pferde laufen nur in Blickrichtung (keine Seitwärtsschritte)
      const l=Math.sqrt(dvx*dvx+dvz*dvz),e=Math.abs(wrap(Math.atan2(dvx,dvz)-sR[i])),k=sCh[i]===1?1:e<.35?1:e>1.5?0:(1.5-e)/1.15;   // Ansturm: Tempo bleibt, gelenkt wird über die Drehrate
      dvx=Math.sin(sR[i])*l*k;dvz=Math.cos(sR[i])*l*k;
    }
    // Feldwerk: Fliehende suchen Tor oder Bresche; wer auf einen Turm soll, geht zur Leiter
    if(FWK&&FWK.aktiv){if(st===S_FLIEH){if(sDelay[i]<=0&&(dvx||dvz)&&FWK.flucht(i,u,dvx,dvz,dt)){if(FWK.x===null){soldatWeg(i);continue;}dvx=FWK.x;dvz=FWK.z;face=Math.atan2(dvx,dvz);hf=true;}}
      else if(u.turm&&turmGang(FWK,i,u)){dvx=FWK.x;dvz=FWK.z;if(dvx||dvz){face=Math.atan2(dvx,dvz);hf=true;}}
      else if(schlachtZ-FWK.AT[i]<1.3&&!reit&&sFoe[i]<0&&sp2(dvx,dvz)<.2){face=FWK.AF[i];hf=true;}}
    // Gelände: bergauf langsamer und müder, bergab etwas schneller, Wald bremst
    let slope=0;
    if(dvx!==0||dvz!==0){
      grad(sX[i],sZ[i]);const l=Math.sqrt(dvx*dvx+dvz*dvz);slope=(_gx*dvx+_gz*dvz)/l;
      const k=(slope>0?1-Math.min(.4,slope*2.2):1+Math.min(.12,-slope))*(1-.35*WF(sX[i],sZ[i]))*(FLU?furtK(sX[i],sZ[i]):1)*(WA?wandTempo(sX[i],sZ[i]):1)*(FWK&&FWK.aktiv?FWK.tempo(sX[i],sZ[i]):1);dvx*=k;dvz*=k;
    }
    // Geschwindigkeit (Beschleunigung / Bremsen), Ort
    const ax=dvx-sVX[i],az=dvz-sVZ[i],al=Math.sqrt(ax*ax+az*az);
    if(reit){const ac=u.ele?(sPanK[i]?3:1.5):3.2;if(am>ac)am=ac;}   // Pferde beschleunigen träger, Elefanten noch träger
    const lim=((dvx*dvx+dvz*dvz)<(sVX[i]*sVX[i]+sVZ[i]*sVZ[i])?Math.max(am,reit?(u.ele?2.6:4.5):BREMS):am)*dt;
    if(al>lim){sVX[i]+=ax/al*lim;sVZ[i]+=az/al*lim;}else{sVX[i]=dvx;sVZ[i]=dvz;}
    if(FEU&&FEU.L.length&&(sVX[i]!==0||sVZ[i]!==0)&&!sPanK[i]){const vx=sVX[i],vz=sVZ[i],l=Math.sqrt(vx*vx+vz*vz),q=(reit?2.4:1.2)/l;   // niemand läuft ins Feuer: seitlich vorbei oder warten
      if(FEU.an(sX[i]+vx*q,sZ[i]+vz*q)&&!FEU.an(sX[i],sZ[i])){u.feuW=1.5;if(!FEU.an(sX[i]+Math.sign(vx)*1.4,sZ[i])&&Math.abs(vx)>.3*l)sVZ[i]=0;else if(!FEU.an(sX[i],sZ[i]+Math.sign(vz)*1.4)&&Math.abs(vz)>.3*l)sVX[i]=0;else sVX[i]=sVZ[i]=0;}}
    const ox0=sX[i],oz0=sZ[i];
    sX[i]+=sVX[i]*dt;sZ[i]+=sVZ[i]*dt;
    const sp=Math.sqrt(sVX[i]*sVX[i]+sVZ[i]*sVZ[i]);
    if(!hf&&sp>.5){face=Math.atan2(sVX[i],sVZ[i]);hf=true;}
    if(hf){face+=sDreh[i];const df=wrap(face-sR[i]),mx=(reit?(u.wagen?Math.min(1.7,.5+sp*.2):u.ele?(sPanK[i]?2.4:Math.min(1.6,.5+sp*.22)):Math.min(DREH*.62,1.4+sp*.4)):DREH)*dt;sR[i]+=df>mx?mx:df<-mx?-mx:df;}   // Wenderadius: im Stand langsam, im Lauf weit
    // Clip nach tatsächlicher Geschwindigkeit
    if(reit){
      if(act===A_NIX&&!sJub[i]){const ch=sCh[i]===1||sRush[i]>0||(u.atkT>=0&&u.run&&sp>6);if(sGest[i]>0&&!ch&&sp<(istRuhe(sCur[i])?.25:1.6))sGest[i]-=dt;else if(!ch&&sp<1.2&&!u.ele&&!u.wagen&&(sGT[i]-=dt)<0){sGT[i]=2+Math.random()*7;if(!(sp<.2&&u.feindD>45&&Math.random()<.55&&ruhe(i,[C.ruhe_bein,C.ruhe_stuetz,C.ruhe_blick][(Math.random()*3)|0])))sGest[i]=setClip(i,C.reiten_umsehen,.35+Math.random()*.8,true);}else setClip(i,(ch||K.lanze&&phase==='schlacht'&&sp>3.2&&u.feindD<70&&u.atkT>=0)&&K.lanze?C.lanze_gesenkt:C.reiten,ch&&K.lanze?1.3:Math.max(.8,Math.min(1.5,.8+sp*.12)));}
      pferdClip(i,sp,u);if(!u.wagen)reiterTakt(i,sp);
    }else if(act===A_NIX&&!sJub[i]){
      eigenleben(i,u,st,sp,dt);
      if(FWK&&st!==S_FLIEH&&sp<.35&&schlachtZ-FWK.AT[i]<1.3&&FWK.tY[i]<1){sGest[i]=0;setClip(i,i%3===0?C.draengen:i&1?C.ueberkopf:C.schlag_c,.75+((i*17)%10)/22);}   // Männer am Werk: hacken, stemmen, reißen
      else if(sGest[i]>0){}   // laufende Regung nicht ueberschreiben
      else if(st===S_FLIEH){
        if(sDelay[i]>0)setClip(i,C.kampf_bereit,sJit[i]);else setClip(i,C.fliehen,Math.max(.55,Math.min(1.7,sp/((KIT[sKit[i]].cl[C.fliehen].speed||K.run*.9)*GROSS(i)))));
      }else{
        if(st===S_FORM&&(u.fa==='schildkroete'||u.fa==='schildwall'&&sSlot[i]<u.br&&phase==='schlacht')&&K.schild>0&&!K.sar){   // Schilddach, Front und Flanken
          const c=sSlot[i]%u.br,w=(sSlot[i]/u.br)|0;setClip(i,w===0?C.testudo_vorn:c===0?C.testudo_rechts:c===u.br-1||sSlot[i]===u.np-1?C.testudo_links:C.testudo_dach,Math.max(.02,Math.min(1.2,sp/((KIT[sKit[i]].cl[C.gehen].speed||K.walk)*GROSS(i)))));
        }else{
        if(WA&&!reit&&(WA.o.length&&!u.wehr&&leiterT(sX[i],sZ[i])>=0||gangKlettert(i)))setClip(i,C.klettern,2.1);
        else if(u.art&&st===S_FORM&&u.hasDest&&sSlot[i]%u.art.crew<2&&u.art.geraet&&sp>.25&&sp<2.4)setClip(i,C.schieben,Math.max(.5,Math.min(1.5,sp/((KIT[sKit[i]].cl[C.schieben].speed||1.2)*GROSS(i)))));else{
        const cur=sCur[i],laeuft=cur===C.gehen||cur===C.laufen||cur===C.gehen_b||cur===C.laufen_b||cur===C.gehen_sarissa||cur===C.gehen_sarissa_hoch||cur===C.sturm||cur===C.sturm_b||cur===C.vorgehen;
        // Kampf: kein Trippeln – erst ab deutlichem Tempo Gehschritte, und Gehen/Stehen wechseln nicht schneller als alle 0,6 s
        if(st===S_KAMPF&&(sJa[i]&&sCur[i]===C.jubeln?sJo[i*5+4]:sAn[i*12+8])>.5&&spielzeit-sAn[i*12+10]<.6){}
        else if(sp>(st===S_KAMPF?(laeuft?.45:.6):(laeuft?.12:.3))){
          const lauf=sp>2.25||((cur===C.laufen||cur===C.laufen_b||cur===C.sturm||cur===C.sturm_b)&&sp>1.95),cl=KIT[sKit[i]].cl;
          let ci=lauf?C.laufen:C.gehen,ref=cl[ci].speed||(lauf?K.run:K.walk);   // gemessenes Schritttempo des Clips (Paket), sonst Einheitentempo
          if(sVar[i]){   // Variante _b für weniger Gleichschritt – nur, wenn ihr Schritttempo ungefähr passt
            const cb=lauf?C.laufen_b:C.gehen_b,rb=cl[cb].speed||(lauf?K.run:K.walk),r=sp/(cl[cb].speed?(lauf?2.95:1.12):rb),war=cur===cb;   // 29.12.: Wahl mit festem Maß – neue Bewegungsdaten ändern so nie den Ablauf (gleiche Saat)
            if(cl[cb]!==cl[ci]&&r>(war?.6:.75)&&r<(war?1.7:1.4)){ci=cb;ref=rb;}
          }
          if(K.sar&&!lauf&&u.feindD<40&&phase==='schlacht'){ci=(sSlot[i]/u.br|0)>=2?C.gehen_sarissa_hoch:C.gehen_sarissa;ref=cl[ci].speed||K.walk;}   // Vorrücken in Formation nahe am Feind: vorn gefällt, ab dem 3. Glied schräg nach oben
          // 26.12.: zum Feind hin mit der Waffe voran – beim Sturm gefällter Speer, vorgestrecktes oder erhobenes Schwert, Bajonett; auf den letzten Metern geduckt hinter dem Schild
          if(phase==='schlacht'&&!u.art&&(!u.fern||!(u.mun>0)||u.engaged)&&!u.fa){const nd=lauf?62:38,hz=u.nahE>=0&&U[u.nahE]?(U[u.nahE].cx-sX[i])*sVX[i]+(U[u.nahE].cz-sZ[i])*sVZ[i]:1;
            if(st===S_KAMPF||u.feindD<nd&&hz>0){const cs=lauf?((i*7)%10<(D_SPEER(K)?3:4)?C.sturm_b:C.sturm):C.vorgehen;if(cl[cs]&&cl[cs]!==cl[ci]){ci=cs;ref=cl[cs].speed||ref;}}}
          let tp=Math.max(.5,Math.min(1.9,sp/(ref*GROSS(i))));if(!lauf&&(sVX[i]*Math.sin(sR[i])+sVZ[i]*Math.cos(sR[i]))<-.3*sp)tp=-tp;   // weicht zurück: Schritte rückwärts
          if(st===S_KAMPF&&u.linie&&!K.sar&&!lauf&&tp>0&&sp<2&&i%3){tp=Math.max(.8,Math.min(1.4,sp));setClip(i,C.nachsetzen,tp,true);sGest[i]=.75/tp;sDreh[i]=0;}   // Vorruecken: Ausfallschritt statt Spaziergang
          else{const hk=ci===C.gehen&&tp>0&&u.def.hp>1&&sHP[i]<u.def.hp*.45&&!u.fa;setClip(i,spaet(i,hk?C.hinken:ci,dt),hk?tp*ref/(cl[C.hinken].speed||ref):tp);}
        }else{   // Stehen: jeder in seiner Haltung und seinem Takt
          const h=(i*13)%12,rw=(sSlot[i]/u.br)|0;let ci;
          if(K.sar&&phase==='schlacht'&&(st===S_KAMPF||u.feindD<40))ci=rw>=3?C.sarissa_hoch:rw===2?C.sarissa_schraeg:C.sarissa_bereit;
          else if(st===S_KAMPF)ci=!u.linie||u.fern?C.kampf_bereit:u.pauseT>0?(h<5?C.stehen_bereit:C.kampf_bereit):(rw&&h<(u.gat==='hoplit'?8:4))||(!rw&&(i&1)&&h<6&&sFoe[i]>=0)?C.draengen:h===6&&K.schild>0?C.schild_hoch:h===7&&rw>1?C.stehen_bereit:C.kampf_bereit;
          else if(st===S_FORM&&((u.beschuss>0&&K.schild>0)||u.fa==='schildkroete'||u.fa==='schildwall'))ci=C.schild_hoch;
          else if(u.art&&st===S_FORM)ci=(sCur[i]===C.zuenden?null:artPlatz(u,sSlot[i])[3])??C.stehen;
          else if(!(u.beschuss>0)&&!u.engaged&&(phase!=='schlacht'||u.feindD>(u.fern?u.def.fern.reich+25:95))){ci=h<5?C.stehen_b:C.stehen;const q=(h+(spielzeit+i*3.7)/(11+i%7)|0)%7;if(q<4&&!u.fa&&KIT[sKit[i]].cl[C.ruhe_bein+q].n.startsWith('ruhe_'))ci=C.ruhe_bein+q;}   // 29.12.: jeder ruht anders und wechselt für sich (Schleuderer standen alle gleich) · 26.12.: weit vom Feind steht die Truppe bei Fuß, Waffe aufrecht
          else ci=u.linie&&u.feindD<35&&h<5?C.kampf_bereit:h<3&&!u.fern?C.stehen_b:C.stehen_bereit;
          setClip(i,spaet(i,ci,dt),ci===C.sarissa_schraeg||ci===C.sarissa_hoch?sJit[i]*(.18+((i*31)%11)/100):u.fa?sJit[i]:sJit[i]*(.7+((i*31)%61)/100));}}
        }
      }
    }
    if(act!==A_NIX)sGest[i]=0;
    if(!reit&&!u.art)versatz(i,u,st,dt);
    // Ermüdung
    let ft=sFat[i];
    if(slope>.04&&sp>.3)ft+=Math.min(.02,slope*.05)*dt*WFATK*T_WEG;   // Anstieg kostet Kraft
    if(sp>2.7*T_WEG)ft+=.012*WFATK*dt*T_WEG;else if(sp>.3)ft+=.002*WFATK*dt*T_WEG;else if(st===S_KAMPF)ft+=(u.linie&&(u.pauseT>0||sSlot[i]>=u.br*2)?-.010*dt:.0025*WFATK*dt)/ZK;else if(st===S_FORM)ft-=.012*dt/ZK;
    if(WA&&st===S_KAMPF)ft+=engMuede(u,i,dt);
    sFat[i]=ft<0?0:ft>1?1:ft;
    // Abstand halten (Raster-Hash, nur Nachbarzellen)
    {
      const c=sCell[i],cx=c%GW,cz=(c/GW)|0,side=sSide[i];
      const RR=sRad[i]>1?2:1,g0=cx>=RR?cx-RR:0,g1=cx<GW-RR?cx+RR:GW-1,h0=cz>=RR?cz-RR:0,h1=cz<GH-RR?cz+RR:GH-1;
      for(let gz=h0;gz<=h1;gz++)for(let gx=g0;gx<=g1;gx++){
        for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
          if(j===i)continue;
          let dx=sX[i]-sX[j],dz=sZ[i]-sZ[j],rr,k;
          if(sSt[j]>=S_STIRBT)continue;   // über Gefallene hinweg (30.10.: Soldaten blieben an Leichenhaufen hängen)
          rr=sRad[i]+sRad[j];k=sRad[i]>1?(sRad[j]>1?.5:sPanK[i]?0:.1):sRad[j]>1?(sPanK[j]?1:.9):.5;   // Elefanten weichen kaum (in Panik gar nicht), Soldaten umso mehr
          if(sSide[j]!==side){rr+=.1;if(sCh[i]===1||sRush[i]>0||sCh[j]===1||sRush[j]>0)rr=.5;}   // Ansturm dringt ein, keine Blockwand
          const d2=dx*dx+dz*dz;if(d2>=rr*rr)continue;
          let d=Math.sqrt(d2);if(d<1e-4){dx=(i&1)?.01:-.01;dz=.005;d=.0112;}
          const ov=(rr-d)*k/d;sX[i]+=dx*ov;sZ[i]+=dz*ov;
        }
      }
    }
    // feste Umgebungsteile (Felsen, Häuser, Zäune): Kreise, aus denen Soldaten herausgeschoben werden
    if(HN){const hx=((sX[i]+HX)*.125)|0,hz=((sZ[i]+HZ)*.125)|0;
      if(hx>=0&&hz>=0&&hx<HIW&&hz<HIH){const L=HGR[hz*HIW+hx];
        if(L)for(let k=0;k<L.length;k+=3){const dx=sX[i]-L[k],dz=sZ[i]-L[k+1],rr=L[k+2]+sRad[i],d2=dx*dx+dz*dz;
          if(d2<rr*rr){const d=Math.sqrt(d2)||1e-3,nx=dx/d,nz=dz/d;sX[i]=L[k]+nx*rr;sZ[i]=L[k+1]+nz*rr;const vn=sVX[i]*nx+sVZ[i]*nz;if(vn<0){sVX[i]-=vn*nx;sVZ[i]-=vn*nz;
            const f=st===S_KAMPF?sFoe[i]:-1,gx=st===S_FLIEH?Math.sin(sFA[i]):(f>=0?sX[f]:u.stX)-sX[i],gz=st===S_FLIEH?Math.cos(sFA[i]):(f>=0?sZ[f]:u.stZ)-sZ[i],tg=(gx*-nz+gz*nx)>=0?1:-1;   // nicht frontal drücken: seitlich am Hindernis entlanggleiten, auf der Seite des Ziels
            const vt=st===S_FLIEH?3.6:1.8;sX[i]+=-nz*tg*vt*dt;sZ[i]+=nx*tg*vt*dt;}}}}}
    const oben=ENGE_AN&&gangSchritt(u,i,st,dt);   // Wehrgang und Aufgang (017e)
    if(WA&&!ENGE_AN){const zy=BU?u.wehr?(BU.lok(u.wehr,sX[i],sZ[i]),Math.abs(BU.bd)<3.4&&Math.abs(BU.bl)<u.wehr.lg/2+2?u.wehr.oben-H(sX[i],sZ[i]):0):0:u.wehr&&Math.abs(wandD(sZ[i],sX[i]))<3.2?WA.h:0;if(sWY[i]!==zy)sWY[i]+=(zy-sWY[i])*Math.min(1,dt*(zy?3.5:5));if(u.wehr&&!BU){const d=wandD(sZ[i],sX[i]),z_=d<-.55?-.55:d>1.35&&sWY[i]>WA.h*.6?1.35:null;if(z_!=null){if(RI){RI.pos(_wgs,z_);sX[i]=_wgx;sZ[i]=_wgz;}else sZ[i]=wandZ(z_);}}}
    if(BU){if(WA.o.length&&!u.wehr&&!oben&&!reit){const e=BU.bei(sX[i],sZ[i],.3);if(e&&BU.bd>-e.q.hb-2.6&&BU.bd<-e.q.hb-.1){const z=(BU.bl<-1.25?-2.5:BU.bl>1.25?2.5:0)-BU.bl,q=z*Math.min(1,dt*2.5);sX[i]+=e.q.tx*q;sZ[i]+=e.q.tz*q;}}}
    else if(WA&&WA.o.length&&!u.wehr&&!oben&&!reit){const d=wandD(sZ[i],sX[i]),s_=RI?_wgs:sX[i];if(d>-WA.b-2.4&&d<-WA.b+.3){const o=wandBei(sX[i],.3,false,sZ[i]);if(o&&o.art==='leiter'&&!o.turm){const k=dS(s_,o.s),z=(k<-1.25?-2.5:k>1.25?2.5:0)-k,q=z*Math.min(1,dt*2.5);if(RI){sX[i]+=o.q.tx*q;sZ[i]+=o.q.tz*q;}else sX[i]+=q;}}}   // unten an einer Leiter anstellen
    if(WA&&!oben&&(ENGE_AN||!u.wehr)&&wandPush(sX[i],sZ[i],sRad[i]*.6,BU?BU.v(u):reit===1)){if(st===S_FLIEH&&wandInnen(sZ[i],sX[i])&&(RI?Math.random()<.03:Math.abs(sX[i])>WA.xs-2||wandD(sZ[i])>WA.t-2)){soldatWeg(i);continue;}   // Flüchtende verschwinden in den Gassen
      sX[i]=_hx;if(_hz!==sZ[i]){sZ[i]=_hz;sVZ[i]=0;}}
    // Feldwerk: nie hindurch, auch nicht fliehend; Pferde brechen sich an Pfählen und Spanischen Reitern
    if(FWK&&FWK.aktiv){const s=FWK.schieb(sX[i],sZ[i],ox0,oz0,sRad[i]*.5,FWK.klasse(u),u.side);if(s){sX[i]=FWK.x;sZ[i]=FWK.z;sVX[i]*=.5;sVZ[i]*=.5;
      if(reit&&sp>3.5&&(s.t==='pfaehle'||s.t==='reiter')){sHP[i]-=.8;if(sCh[i]===1)sCh[i]=2;sRush[i]=0;if(sHP[i]<=0){sterbeDir(i,-sVX[i],-sVZ[i],u,1);continue;}if(pT[i]<=0)pferdZuck(i,P_STEIG,1.1);}
      else if(sCh[i]===1)sCh[i]=2;}}
    // Fluss: Tiefwasser außerhalb der Furten ist nicht begehbar; am Ufer entlang zur nächsten Furt gleiten
    if(FLU&&flussPush(sX[i],sZ[i],0)){
      if(_hx!==sX[i]){sX[i]=_hx;sVX[i]=0;}else{
      const sg=_hz>sZ[i]?1:-1;sZ[i]=_hz;if(sVZ[i]*sg<0)sVZ[i]=0;
      const fx=fordNah(sX[i]);sX[i]+=(fx>sX[i]?1:-1)*2.2*dt;}
    }
    // Feldgrenzen / Flucht aus dem Feld
    if(st===S_FLIEH){
      if(Math.abs(sX[i])>FELD_X+6||Math.abs(sZ[i])>FELD_Z+6){soldatWeg(i);continue;}
    }else{
      if(sX[i]<-FELD_X+1.5)sX[i]=-FELD_X+1.5;else if(sX[i]>FELD_X-1.5)sX[i]=FELD_X-1.5;
      if(sZ[i]<-FELD_Z+1.5)sZ[i]=-FELD_Z+1.5;else if(sZ[i]>FELD_Z-1.5)sZ[i]=FELD_Z-1.5;
    }
    if(FWK){if(FWK.aktiv&&FWK.quer(ox0,oz0,sX[i],sZ[i],FWK.klasse(u),u.side)){sX[i]=ox0;sZ[i]=oz0;sVX[i]=sVZ[i]=0;}   // letzte Sicherung an Ecken und im Gedränge
      if(u.turm||FWK.tY[i]>0)turmOben(FWK,i,u,dt);}
    u.ax+=sX[i];u.az+=sZ[i];u.an++;
  }
  for(let k=0;k<NU;k++){const u=U[k];if(u.an>0){u.mx=u.ax/u.an;u.mz=u.az/u.an;u.sn=u.an;}else u.sn=0;}
}
let tickAcc=0,kiAcc=0;
/* Festung der Neuzeit: Wer ohne Geschütze weniger als 40 % der Männer des Verteidigers übrig hat, kann sie nicht mehr nehmen */
function sturmAussichtslos(){let a=0,v=0;const s=angr();for(const u of U){if(gone(u)||u.state==='flieht')continue;if(u.side!==s)v+=u.strength;else if(!u.art)a+=u.strength;}return a<.4*v;}
function schritt(dt){
  spielzeit+=dt;
  if(phase==='schlacht'||phase==='ende')kinoTakt(dt);
  if(phase==='schlacht'){
    schlachtZ+=dt;
    tickAcc+=dt;
    while(tickAcc>=TICK){tickAcc-=TICK;kampfTick(TICK);}
    verstTick();punktTick(dt);finteTakt(dt);rufeTakt(dt);
    kiAcc+=dt;
    if(kiAcc>=.5){kiAcc=0;if(LAU&&LAU.an)lauerTick();for(const u of U){if(LAU&&(LAU.an||u.side===1&&schlachtZ<LAU.bis))continue;if(u.side===1&&KI_IV>.5){u.kiW+=.5;if(u.kiW<KI_IV-1e-6)continue;u.kiW=0;}ki(u);}}
    if(schlachtZ>90*ZK&&(aufT_+=dt)>4){aufT_=0;for(const s of[0,1]){if(!KIS[s]||REG&&!REG.kino||WA&&s!==angr()||U.some(u=>u.side===s&&u.state==='wartet'))continue;let m=0,n=0,g=0;for(const u of U){if(u.side===s){n+=u.np;if(!gone(u)&&u.state!=='flieht')m+=u.strength;}else if(!gone(u)&&u.state!=='flieht')g+=u.strength;}
      if(m>0&&(m<n*(WA?.16:.09)&&g>m*5||!WA&&m<n*.04&&m<g||BU&&!BU.st.fin&&m<n*.22&&g>m*.6))for(const u of U)if(u.side===s&&aktiv(u)&&!u.kessel)floh(u);}}   // 27.12.: klägliche Reste des Computers geben auf, statt minutenlang ziellos vor der Mauer zu laufen
    if(!WA&&!LAU&&stillT>45&&schlachtZ>120*ZK&&!U.some(u=>u.state==='wartet')){   // 28.12.: Eine Seite hat nur noch Geschütze, und seit 45 s kämpft oder schießt niemand: Sie zieht ab (beide: die schwächere). Gemessen: 6 von 300 Schlachten standen sonst bis zur Zeitgrenze
      const L=[0,1].map(sd=>U.filter(u=>u.side===sd&&aktiv(u))),m=L.map(q=>q.reduce((n,u)=>n+u.strength,0)),nur=L.map(q=>q.length>0&&q.every(u=>u.art)),sd=nur[0]&&nur[1]?(m[0]<m[1]?0:1):nur[0]?0:nur[1]?1:-1;
      if(sd>=0)for(const u of L[sd])floh(u);}
    if(WA){if(WA.kz!==zaehler.kills){WA.kz=zaehler.kills;WA.kT=0;}else WA.kT=(WA.kT||0)+dt/ZK;}
    if(WA&&(stillT>150||WA.kT>170||WA.nz&&schlachtZ>170*ZK&&sturmAussichtslos())&&schlachtZ>170*ZK&&KIS[angr()]&&phase==='schlacht'){if(ZIT&&ZIT.an&&ZIT.wahl('halten'))return;ende(angr()===1?'sieg':'niederlage');return;}   // 25.12.: führt der Computer den Sturm und kommt er zweieinhalb Minuten lang nirgends hinein, bricht er ab (28.12.: an der Neuzeit-Festung auch, wenn ihm weniger als 40 % der Gegenwehr geblieben sind)
    if(OPT.limit&&schlachtZ>=OPT.limit*T_LIMIT){   // Zeitgrenze: wer deutlich mehr Soldaten auf dem Feld hat, gewinnt; sonst der Verteidiger (OPT.zeitSieg)
      if(BU){ende(WA.seite===0?'sieg':'niederlage');return;}   // die Burg hält
      if(ZIT&&ZIT.an){ZIT.wahl('halten');return;}   // die Stadt ist genommen, die Zitadelle bleibt belagert
      if(ORTE){ende(ORTE.zeitende());return;}
      let m0=0,m1=0;for(const u of U){if(gone(u))continue;if(u.side===0)m0+=u.strength;else m1+=u.strength;}
      ende(m0>m1*1.05?'sieg':m1>m0*1.05?'niederlage':(OPT.zeitSieg||'niederlage'));
    }
  }
  bewegen(dt);
  figuren(dt);
  if(phase==='schlacht'){geschossSchritt(dt);if(FEU)FEU.schritt(dt);}
}

