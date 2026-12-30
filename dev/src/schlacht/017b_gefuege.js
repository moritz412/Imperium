/* ====================================================================================================
   Gefüge (28.12., nach der Bewegungsprobe): das Bild der kämpfenden Fußtruppe
   Eine zweite Schicht nur fürs Zeichnen: eigener Ort (gOX, gOZ gegen sX, sZ), eigene Drehung (gRo) und eigene Clipdaten (gAn) je Mann.
   Kampfregeln, Trefferzeiten und der Zufall der Schlacht (Math.random) bleiben unberührt; hier würfelt gfR().
   Ausnahmen mit Wirkung im Feld: umfassen() weiter unten und der Ring um Umstellte (017c_umstellt.js).
   Schalter: OPT.gefuege oder ?gefuege=alt zeigt den alten Stand.
   ==================================================================================================== */
const GFAN=(()=>{const q=OPT.gefuege!=null?OPT.gefuege:new URLSearchParams(location.search).get('gefuege');return q!=='alt'&&q!==false;})();
const GF_WEIT=140,GF_GLIED=[0,.86,.78,.78,.78,.78];   // bis zu dieser Kameraentfernung (m) · Abstand zum Vordermann je Glied (m, Erfahrungswerte aus formationen.md)
const gAn=GFAN?new Float32Array(N*12):sAn,gOX=GFAN?new Float32Array(N):sOX,gOZ=GFAN?new Float32Array(N):sOZ,gRo=GFAN?new Float32Array(N):sR;
const gfN=GFAN?N:0,gMo=new Uint8Array(gfN),gGe=new Uint8Array(gfN),gAch=new Uint8Array(gfN),gBild=new Uint16Array(gfN),gSt=new Float32Array(gfN),gBl=new Float32Array(gfN).fill(-9),gFr=new Float32Array(gfN),
  gVF=new Float32Array(gfN),gVS=new Float32Array(gfN),gAcB=new Float32Array(gfN),gC=new Array(gfN).fill(null);
const gfX=i=>GFAN?gOX[i]:0,gfY=i=>GFAN?gOZ[i]:0;   // für Blut und Lachen: dort, wo der Mann gezeichnet ist
let gfZ=-1,gfBild=0,gfSaat=99;
const gfR=()=>{gfSaat=gfSaat+0x6D2B79F5>>>0;let t=Math.imul(gfSaat^gfSaat>>>15,1|gfSaat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* Neuer Mann auf dem Platz (neues Gefecht): nichts aus der letzten Schlacht behalten. Sonst blendete gfFolge aus der alten Zeile ein, die in der
   Bewegungstextur eines anderen Pakets mitten in einem Sturz liegen kann – der Mann lag für 0,2 s zerdrückt im Gras. */
function gfNeu(i,halten){   // halten: nur die Clips neu, Platz und Drehung im Bild bleiben (Fahnenträger wechselt das Paket)
  if(!GFAN)return;for(let k=0;k<12;k++)gAn[i*12+k]=sAn[i*12+k];gSt[i]=sAn[i*12+2];gMo[i]=0;gC[i]=null;gBl[i]=-9;gFr[i]=0;gBild[i]=0;gGe[i]=gAch[i]=0;gVF[i]=gVS[i]=gAcB[i]=0;if(!halten){gOX[i]=gOZ[i]=0;gRo[i]=sR[i];}}
function gfSetze(i,c,sp,ph){   // eigener Clip mit Überblendung; ph = Anteil, bei dem er beginnt. Gibt die Dauer zurück
  const A=gAn,o=i*12,d=c.len/30/Math.abs(sp);for(let k=0;k<4;k++)A[o+4+k]=A[o+k];A[o+9]=A[o+8];
  A[o]=c.row;A[o+1]=c.len;A[o+3]=sp;A[o+8]=c.loop?1:0;A[o+2]=spielzeit-(ph?ph*c.len/30/sp:0);A[o+10]=spielzeit;gC[i]=c;gMo[i]=1;return d;}
function gfGehe(i,c,sp){   // Gangclip: Tempo nachführen, ohne dass die Beine springen
  const A=gAn,o=i*12;if(gMo[i]!==1||gC[i]!==c){gfSetze(i,c,sp,0);return;}
  const a=A[o+3];if(Math.abs(sp-a)<Math.abs(a)*.04+.015&&sp>0===a>0)return;
  let b=((spielzeit-A[o+2])*a*30)%c.len;if(b<0)b+=c.len;A[o+3]=sp;A[o+2]=spielzeit-(sp<0?b-c.len:b)/(sp*30);}
function gfFolge(i){   // zeigt, was die Kampfregeln vorgeben
  const A=gAn,o=i*12,neu=sAn[o+2]!==gSt[i];gSt[i]=sAn[o+2];
  if(gMo[i]===1){gMo[i]=0;gC[i]=null;gBl[i]=spielzeit;for(let k=0;k<4;k++)A[o+4+k]=A[o+k];A[o+9]=A[o+8];A[o+10]=spielzeit;}
  else if(neu||spielzeit-gBl[i]>.2){for(let k=0;k<12;k++)A[o+k]=sAn[o+k];return;}
  A[o]=sAn[o];A[o+1]=sAn[o+1];A[o+2]=sAn[o+2];A[o+3]=sAn[o+3];A[o+8]=sAn[o+8];}
const gfClip=(K,...L)=>{for(const n of L)if(K.clip[n])return K.clip[n];return K.clip.kampf_bereit||K.cl[C.kampf_bereit];};
const gfAktiv=u=>u.linie&&!u.fern&&u.engaged&&!u.wehr&&!gone(u)&&u.state!=='flieht'&&Math.hypot(u.mx-camera.position.x,u.mz-camera.position.z,camera.position.y-u.hoehe)<GF_WEIT;
/* Wie weit stehen die Vordersten auseinander (Mitte zu Mitte)? Vor gesenkten Sarissen hält der Gegner an den Spitzen */
const gfAbstand=(u,v)=>{const s=u.def.sar||v.def.sar;return s?2.9:u.def.speer||v.def.speer?1.4:1.34;};
/* 30.12. Geschlossene Truppe (nur Bild, nur Stufe Hoch): in geordneter Aufstellung und im Marsch stehen Glieder und Rotten ruhiger und etwas enger.
   Nur gOX/gOZ/gRo; Plätze, Treffer und Reichweiten bleiben. Nicht bei losen und wilden Truppen, an Mauern, im Handgemenge oder auf der Flucht */
const GESCHL=GFAN&&new URLSearchParams(location.search).get('glieder')!=='alt';
const geschlossen=u=>STUFE.figS>1&&!WA&&!BU&&!u.engaged&&!u.wehr&&!u.leicht&&!u.ele&&!u.wagen&&!u.art&&u.gat!=='wild'&&u.state!=='flieht'&&u.state!=='wartet'&&!gone(u);
function gliederBild(i,dt){   // gefolgt von gfFolge: Ziel ist der ruhige Platz statt des zufälligen
  const u=U[sUnit[i]];let tx=sOX[i],tz=sOZ[i],tr=sR[i];
  if(GESCHL&&sSt[i]===S_FORM&&geschlossen(u)&&!u.def.reit){
    const s=sSlot[i],ex=-((s%u.br-(u.br-1)/2)*u.abx*u.fk*.06+sJX[i]*.75),ez=-(((u.tief-1)/2-(s/u.br|0))*u.abz*u.fk*.06+sJZ[i]*.75),c=Math.cos(u.f),sn=Math.sin(u.f);
    tx+=ex*c+ez*sn;tz+=ez*c-ex*sn;tr-=sJR[i]*.7;}
  const k=Math.max(0,1-dt*3.5);gOX[i]=tx+(gOX[i]-tx)*k;gOZ[i]=tz+(gOZ[i]-tz)*k;gRo[i]=tr+wrap(gRo[i]-tr)*k*k;}
function gefuegeBild(){   // je gezeichnetem Bild einmal, vor den Instanzen
  if(!GFAN)return;const d0=spielzeit-gfZ;gfZ=spielzeit;if(d0===0)return;gfBild=gfBild%60000+1;
  const neu=d0<0||d0>.6,dt=Math.min(.12,d0);
  if(!neu)for(const u of U){if(!gfAktiv(u))continue;
    for(let c=0;c<u.br;c++){let vor=-1;for(let r=0;r<u.tief;r++){const i=u.occ[r*u.br+c];if(i<0||sSt[i]!==S_KAMPF||sRt[i])continue;
      if(sPl[i])gfMann(u,i,Math.min(9,sPl[i]-1),c,-1,dt);else gfMann(u,i,sUm[i]?0:r,c,vor,dt);gBild[i]=gfBild;if(!sUm[i]&&!sPl[i])vor=i;}}}
  if(!neu)gfPlatz(dt);wurfSchritt(dt);
  if(PF_AN)gfPferde(dt);
  for(let i=0;i<NA;i++){if(sSt[i]===S_WEG||sRt[i]||gBild[i]===gfBild)continue;
    if(neu||sSt[i]>=S_STIRBT){if(neu&&sSt[i]<S_STIRBT){gOX[i]=sOX[i];gOZ[i]=sOZ[i];}gRo[i]=neu?sR[i]:sR[i]+wrap(gRo[i]-sR[i])*Math.max(0,1-dt*3);}
    else gliederBild(i,dt);
    gGe[i]=0;gVF[i]=gVS[i]=0;gfFolge(i);}
}
/* Niemand steht im andern: gezeichnete Männer, die näher als GF_NAH sind, weichen ein Stück auseinander (nur Bild) */
const GF_NAH=.56,GF_FACH=4096,gfKopf=new Int32Array(GFAN?GF_FACH:0),gfNext=new Int32Array(gfN);
const gfFach=(a,b)=>(a*73856093^b*19349663)&(GF_FACH-1);
function gfPlatz(dt){
  gfKopf.fill(-1);const k=Math.min(.5,dt*9);
  for(let i=0;i<NA;i++){if(gBild[i]!==gfBild)continue;const x=sX[i]+gOX[i],z=sZ[i]+gOZ[i],a=Math.floor(x/GF_NAH),b=Math.floor(z/GF_NAH);
    let px=0,pz=0;
    for(let m=a-1;m<=a+1;m++)for(let n=b-1;n<=b+1;n++)for(let j=gfKopf[gfFach(m,n)];j>=0;j=gfNext[j]){
      const dx=x-sX[j]-gOX[j],dz=z-sZ[j]-gOZ[j],d2=dx*dx+dz*dz;if(d2>=GF_NAH*GF_NAH||d2<1e-6)continue;const d=Math.sqrt(d2),w=(GF_NAH-d)*k/d;px+=dx*w;pz+=dz*w;gOX[j]-=dx*w;gOZ[j]-=dz*w;}
    gOX[i]+=px;gOZ[i]+=pz;const h=gfFach(a,b);gfNext[i]=gfKopf[h];gfKopf[h]=i;}
}
/* Pferde nicht ineinander (29.12., nur Bild): ein Pferd ist ein Streifen längs der Blickrichtung, kein Punkt. Gezeichnete Pferde weichen sich und den Männern ein Stück aus;
   Plätze, Reichweiten und Treffer der Kampfregeln bleiben, deshalb wird kein Reiter wirkungslos. Gestürzte bleiben liegen, wie sie fielen. */
const PF_AN=GFAN&&new URLSearchParams(location.search).get('pferde')!=='alt';
const PF_L=.75,PF_PP=.85,PF_PM=.55,PF_MAX=3.5,PF_IT=4,   // 30.12.: breiter, weiter, öfter nachgerückt – im dichten Haufen standen sie noch ineinander
  pfZ=new Map(),pfF=[],pfNext=new Int32Array(PF_AN?N:0),_pfA=new Float32Array(PF_AN?N:0),_pfB=new Float32Array(PF_AN?N:0);
let pfdx=0,pfdz=0;
function pfNah(px,pz,x,z,sn,cs){const t=Math.max(-PF_L,Math.min(PF_L,(px-x)*sn+(pz-z)*cs));pfdx=x+sn*t-px;pfdz=z+cs*t-pz;return pfdx*pfdx+pfdz*pfdz;}   // Punkt zu Pferd; pfd = vom Punkt zum Pferd
function gfPferde(dt){
  pfZ.clear();pfF.length=0;
  for(let i=0;i<NA;i++){if(!sRt[i]||sSt[i]===S_WEG||sSt[i]>=S_STIRBT)continue;const u=U[sUnit[i]];if(u.ele||u.wagen)continue;
    const k=1-Math.min(.5,dt*.7);gOX[i]*=k;gOZ[i]*=k;_pfA[i]=gOX[i];_pfB[i]=gOZ[i];pfF.push(i);}
  if(!pfF.length)return;
  const k=Math.min(.5,dt*7);
  for(let it=0;it<PF_IT;it++){
    pfZ.clear();
    for(const i of pfF){const x=sX[i]+gOX[i],z=sZ[i]+gOZ[i],a=Math.floor(x/2.3),b=Math.floor(z/2.3),sn=Math.sin(sR[i]),cs=Math.cos(sR[i]);
      for(let m=a-1;m<=a+1;m++)for(let n=b-1;n<=b+1;n++){const h=pfZ.get(m*4096+n);for(let j=h===undefined?-1:h;j>=0;j=pfNext[j]){
        const x2=sX[j]+gOX[j],z2=sZ[j]+gOZ[j],ex=x-x2,ez=z-z2;if(ex*ex+ez*ez>(2*PF_L+PF_PP)*(2*PF_L+PF_PP))continue;
        const sn2=Math.sin(sR[j]),cs2=Math.cos(sR[j]);let best=1e9,nx=0,nz=0;   // nächster Abstand der beiden Streifen über ihre Enden und Mitten
        for(let e=-1;e<=1;e++){let d=pfNah(x+sn*PF_L*e,z+cs*PF_L*e,x2,z2,sn2,cs2);if(d<best){best=d;nx=-pfdx;nz=-pfdz;}d=pfNah(x2+sn2*PF_L*e,z2+cs2*PF_L*e,x,z,sn,cs);if(d<best){best=d;nx=pfdx;nz=pfdz;}}
        if(best>=PF_PP*PF_PP)continue;let d=Math.sqrt(best);
        if(d<.2){const s=ex*cs-ez*sn,v=s>.02?1:s<-.02?-1:(i&1?1:-1);nx=cs*v;nz=-sn*v;d=.0;}else{nx/=d;nz/=d;}   // gekreuzt oder aufeinander: seitlich auseinander
        const w=(PF_PP-d)*k*.5;gOX[i]+=nx*w;gOZ[i]+=nz*w;gOX[j]-=nx*w;gOZ[j]-=nz*w;}}
      const key=a*4096+b,h=pfZ.get(key);pfNext[i]=h===undefined?-1:h;pfZ.set(key,i);}
    // Männer: wer am Pferd steht, weicht mehr als das Tier
    for(let j=0;j<NA;j++){if(sRt[j]||sSt[j]===S_WEG||sSt[j]>=S_STIRBT)continue;const x=sX[j]+gOX[j],z=sZ[j]+gOZ[j],a=Math.floor(x/2.3),b=Math.floor(z/2.3);
      for(let m=a-1;m<=a+1;m++)for(let n=b-1;n<=b+1;n++){const h=pfZ.get(m*4096+n);for(let i=h===undefined?-1:h;i>=0;i=pfNext[i]){
        const d2=pfNah(sX[j]+gOX[j],sZ[j]+gOZ[j],sX[i]+gOX[i],sZ[i]+gOZ[i],Math.sin(sR[i]),Math.cos(sR[i]));if(d2>=PF_PM*PF_PM||d2<1e-6)continue;const d=Math.sqrt(d2),w=(PF_PM-d)*k/d;
        gOX[i]+=pfdx*w*.6;gOZ[i]+=pfdz*w*.6;gOX[j]-=pfdx*w*.4;gOZ[j]-=pfdz*w*.4;}}}
  }
  const s=2.4*dt;   // höchstens 2,4 m/s zusätzlich, nie weiter als PF_MAX vom Platz: kein Zittern, kein Springen
  for(const i of pfF){let dx=gOX[i]-_pfA[i],dz=gOZ[i]-_pfB[i],l=Math.hypot(dx,dz);if(l>s){dx*=s/l;dz*=s/l;}let x=_pfA[i]+dx,z=_pfB[i]+dz;l=Math.hypot(x,z);if(l>PF_MAX){x*=PF_MAX/l;z*=PF_MAX/l;}gOX[i]=x;gOZ[i]=z;gRo[i]=sR[i];}
}
/* Wucht des Zusammenpralls (29.12., nur Bild): beim Ansturm rennt jeder durch, bis er auf SEINEN Gegner trifft (also zu verschiedenen Zeiten); dann stößt er ihn zurück und das zweite Glied läuft auf.
   Vorher standen alle im selben Augenblick still. Kein Zufall aus der Spielsaat, keine Regel liest diese Werte; das Zurückfinden in die Reihe übernimmt gfMann */
const gWS=new Float32Array(gfN).fill(-9),gWX=new Float32Array(gfN),gWZ=new Float32Array(gfN);   // gWS: Beginn des Ansturms (scharf), -9 = nichts
const wH=(i,k)=>((i*7919+k*104729)%997)/997;
/* Wurfbahn (nur Bild): wer von Pferd oder Elefant getroffen wird, hebt ab und fällt nach der Schwerkraft zurück; waagerecht trägt ihn der Schwung aus den Kampfregeln. Kein Zufall aus der Spielsaat */
const gWH=new Float32Array(gfN),gWV=new Float32Array(gfN),gWL=[];
function wurfBild(j,v){if(!GFAN||sRt[j])return;if(!gWH[j])gWL.push(j);gWV[j]=v*(.7+.6*wH(j,5));gWH[j]=.01;}
function wurfSchritt(dt){for(let k=gWL.length-1;k>=0;k--){const j=gWL[k];gWV[j]-=9.81*dt;gWH[j]+=gWV[j]*dt;if(gWH[j]<=0||sSt[j]===S_WEG){gWH[j]=0;gWL.splice(k,1);}}}
function prallBild(u,F){if(!GFAN||!u.stoss||WA||u.reit||F.reit)return;for(const v of[u,F])for(let c=0;c<v.br*2;c++){const i=v.occ[c];if(i>=0&&!sRt[i]){gWS[i]=spielzeit;gWX[i]=gWZ[i]=0;}}}
function prallMann(u,i,f,V,dx,dz,d){   // Mann i (Einheit u) trifft auf f (Einheit V); dx,dz,d: Weg zum Gegner
  const nx=dx/d,nz=dz/d,eng=u.def.sar||V.def.sar?.35:1,a=(u.stoss?1:.35)*(.7+.6*wH(i,1)),b=(V.stoss?1:.35)*(.7+.6*wH(f,1)),w=(a-b)*1.9,v=(k)=>k*eng;
  const setz=(k,x,z)=>{gWX[k]=x;gWZ[k]=z;gWS[k]=-9;},q=(wH(i,2)-.5)*.6;
  setz(i,(nx+nz*q)*v(w>0?1.1+w:w*1.2),(nz-nx*q)*v(w>0?1.1+w:w*1.2));setz(f,(nx-nz*q)*v(w>0?1+w*1.4:w-.8),(nz+nx*q)*v(w>0?1+w*1.4:w-.8));
  const s=sSlot[i]+u.br,h=s<PRO?u.occ[s]:-1;if(h>=0&&!sRt[h])setz(h,nx*(1.3+wH(h,1)),nz*(1.3+wH(h,1)));   // der Hintermann läuft auf
}
function gfMann(u,i,r,c,vor,dt){
  const K=KIT[sKit[i]],D=u.def,act=sAct[i],f=sFoe[i],o=i*12,nx=Math.sin(u.f),nz=Math.cos(u.f),schlaegt=act===A_SCHLAG,pl=sPl[i],um=sUm[i]!==0||pl>0;
  let px=sX[i]+gOX[i],pz=sZ[i]+gOZ[i],tx=sX[i],tz=sZ[i],so=sR[i],renn=false;
  /* --- Platz im Bild --- */
  if(act===A_TREFFER||act===A_REAKT){tx=px+sVX[i]*dt;tz=pz+sVZ[i]*dt;}
  else if(WA||wankt(u,i)){tx+=sOX[i];tz+=sOZ[i];}
  else if(r===0){
    if(!um){tx+=sOX[i]*.6;tz+=sOZ[i]*.6;}
    if(f>=0&&!sRt[f]&&sRad[f]<=1&&sSt[f]===S_KAMPF){
      const fx=sX[f]+gOX[f]-tx,fz=sZ[f]+gOZ[f]-tz,d=Math.hypot(fx,fz)+1e-6,V=U[sUnit[f]];
      if(d<4.2&&u.pauseT<=0){const w=gfAbstand(u,V),halb=sFoe[f]===i&&V.linie&&!V.fern?(V.def.sar&&!D.sar?.8:D.sar&&!V.def.sar?.2:.5):1,scharf=spielzeit-gWS[i]<4,m=Math.max(-1.3,Math.min(scharf?1.7:.9,(d-w)*halb));tx+=fx/d*m;tz+=fz/d*m;
        if(scharf&&!D.sar&&!V.def.sar){const ex=sX[f]+gOX[f]-px,ez=sZ[f]+gOZ[f]-pz,e=Math.hypot(ex,ez)+1e-6;if(e<w+.12)prallMann(u,i,f,V,ex,ez,e);else renn=true;}}
      so=Math.atan2(sX[f]+gOX[f]-px,sZ[f]+gOZ[f]-pz);
    }else if(!um){   // eben erst nach vorn gerückt: bleibt vorn, bis der Mann der Kampfregeln aufgeschlossen hat
      const v=gOX[i]*nx+gOZ[i]*nz;if(v>0){slotPos(u,sSlot[i],i);const s=(_tx-sX[i])*nx+(_tz-sZ[i])*nz,w=Math.max(0,Math.min(v,s));tx+=nx*w;tz+=nz*w;}}
  }else{
    if(vor>=0){   // dicht hinter den Vordermann, jeder mit eigenem Atem; eine Welle läuft von hinten nach vorn
      const g=(D.sar?.95:GF_GLIED[Math.min(5,r)])+.05*Math.sin(spielzeit*(r>1?1.7:2.4)-r*1.3+i*1.7)+(u.pauseT>0?.12:0),q=((i*37)%17/16-.5)*.16+(u.gat==='hoplit'&&r%2?.28:0);
      let ex=sX[vor]+gOX[vor]-nx*g+nz*q-sX[i],ez=sZ[vor]+gOZ[vor]-nz*g-nx*q-sZ[i];const l=Math.hypot(ex,ez),L=r===1?1.5:2;if(l>L){ex*=L/l;ez*=L/l;}tx+=ex;tz+=ez;}
    const a=wrap(so-u.f);if(!pl&&(f<0||(sX[f]-px)*(sX[f]-px)+(sZ[f]-pz)*(sZ[f]-pz)>7.3))so=u.f+Math.max(-.35,Math.min(.35,a));
    if(pl&&f<0)so=ringBlick(u,i)+.3*Math.sin(spielzeit*.4+i*2.1);
  }
  /* --- Weg dorthin: entweder vor/zurück oder zur Seite, Tempo nach Entfernung --- */
  let dx=tx-px,dz=tz-pz,d=Math.hypot(dx,dz),v=0;
  if(gGe[i]?d<.06:d>(r===1?.13:.2))gGe[i]^=1;
  if(gGe[i]&&!(schlaegt&&d<.9)||act===A_TREFFER||act===A_REAKT){
    const s=Math.hypot(sVX[i],sVZ[i]);v=Math.max(.55,Math.min(1.3,d*2.6));if(d>.3)v=1.65;if(d>1.3)v=Math.min(3.2,d*1.7);if(d>2.4)v=d*3;if(renn)v=Math.max(v,3.6);v=Math.max(v,s*1.05);
    if(d>1e-4){const sn=Math.sin(gRo[i]),cs=Math.cos(gRo[i]);let a=dx*sn+dz*cs,q=dx*cs-dz*sn;
      if(act===A_NIX&&d<1.3&&s<1.2){if(spielzeit>gAcB[i]||Math.abs(gAch[i]?q:a)<.05){const n=Math.abs(q)>Math.abs(a)?1:0;if(n!==gAch[i])gAcB[i]=spielzeit+.45;gAch[i]=n;}if(gAch[i]){a=0;v=Math.min(v,1.1);}else{q=0;if(a<0)v=Math.min(v,1.3);}}
      const l=Math.hypot(a,q);if(l>1e-4){const w=Math.min(v*dt,l)/l;dx=(a*sn+q*cs)*w;dz=(a*cs-q*sn)*w;}else dx=dz=0;px+=dx;pz+=dz;}else dx=dz=0;
  }else dx=dz=0;
  if(gWX[i]||gWZ[i]){const w=Math.exp(-5*dt);px+=gWX[i]*dt;pz+=gWZ[i]*dt;gWX[i]*=w;gWZ[i]*=w;if(Math.abs(gWX[i])+Math.abs(gWZ[i])<.08)gWX[i]=gWZ[i]=0;}
  gOX[i]=px-sX[i];gOZ[i]=pz-sZ[i];
  {const w=wrap(so-gRo[i]),m=dt*(gGe[i]?4.2:3.2);gRo[i]+=w>m?m:w<-m?-m:w;}
  /* --- Bewegung --- */
  {const sn=Math.sin(gRo[i]),cs=Math.cos(gRo[i]),k=Math.min(1,dt*18);gVF[i]+=((dx*sn+dz*cs)/dt-gVF[i])*k;gVS[i]+=((dx*cs-dz*sn)/dt-gVS[i])*k;}
  if(act!==A_NIX||sJub[i]||u.traeger===i&&!K.clip.draengen){
    if(schlaegt){if(sAn[o+2]!==gSt[i]){gSt[i]=sAn[o+2];const h=gfHieb(u,i,r,K);if(h){gFr[i]=spielzeit+gfSetze(i,h,h.len/30/sDur[i],0);return;}gfFolge(i);return;}if(gMo[i]===1&&spielzeit<gFr[i])return;}
    gfFolge(i);gFr[i]=0;return;}
  const vv=Math.hypot(gVF[i],gVS[i]),gr=GROSS(i),geht=gMo[i]===1&&gC[i]!==null&&gC[i].speed>0;
  if(vv>(geht?.1:.22)){
    let c,w=gVF[i];
    if(vv>1.95&&w>vv*.7)c=u.stoss&&i%2?gfClip(K,'sturm','laufen'):gfClip(K,'laufen');
    else if(D.sar)c=gfClip(K,r>1?'gehen_sarissa_hoch':'gehen_sarissa','gehen');
    else if(Math.abs(gVS[i])>Math.abs(w)*(geht&&gC[i].n==='g_seit'?.8:1.25)&&K.clip.g_seit){c=K.clip.g_seit;w=gVS[i];}
    else c=gfClip(K,'g_vor','vorgehen','gehen');
    gSt[i]=sAn[o+2];gfGehe(i,c,(w<0?-1:1)*Math.max(.2,Math.min(1.9,(c.n==='g_seit'?Math.abs(w):vv)/((c.speed||1.12)*gr))));gFr[i]=0;return;}
  if(sGest[i]>0&&(sCur[i]===C.bruell||sCur[i]===C.schild_stoss||sCur[i]===C.jubeln||sCur[i]===C.stolpern||sCur[i]===C.ueberkopf)){gfFolge(i);gFr[i]=0;return;}
  if(D.sar||wankt(u,i)){gfFolge(i);gFr[i]=0;return;}
  gSt[i]=sAn[o+2];if(spielzeit<gFr[i]&&gMo[i]===1&&!geht)return;
  gfHaltung(u,i,r,K);
}
/* Schlag im Bild: Treffpunkt wie bei den Regeln in der Mitte, Dauer wird angeglichen */
function gfHieb(u,i,r,K){
  if(!K.clip.g_stich||!(u.def.schild>0)||sDmg[i]<.9)return null;const z=gfR();
  if(u.def.speer)return r?(z<.35?K.clip.g_schulter:null):z<.2?K.clip.g_stich:null;
  if(r)return z<.8?K.clip.g_schulter:null;
  return u.gat==='rom'?(z<.62?K.clip.g_stich:null):u.gat==='wild'?(z<.45?K.clip.g_hieb:z<.6?K.clip.g_stich:null):z<.35?K.clip.g_stich:z<.65?K.clip.g_hieb:null;
}
/* Haltung zwischen den Schlägen: jeder wechselt für sich, hinten wird gestemmt, gedeckt, über die Schulter gelauert */
function gfHaltung(u,i,r,K){
  const z=gfR(),sp=.7+gfR()*.6,S=u.def.schild>0,X=K.clip;let c,t=sp,halt=.6+gfR()*1.3,ph=gfR()*.5;
  if(u.pauseT>0)c=z<.4&&S?gfClip(K,"g_deckung"):z<.75?gfClip(K,'kampf_bereit'):gfClip(K,'stehen_bereit');
  else if(sPl[i]>3||sPl[i]===2&&u.qU===u.i&&z<.3)c=z<.55?gfClip(K,'kampf_bereit'):z<.9?gfClip(K,'stehen_bereit'):gfClip(K,'jubeln');   // Überzählige und Reserve
  else if(!S||!X.g_deckung)c=z<(r?.6:.25)?gfClip(K,'draengen'):gfClip(K,'kampf_bereit');
  else if(!r){if((u.gat==='hoplit'||u.fa==='schildwall')&&z<.7&&X.testudo_vorn){c=X.testudo_vorn;t=.02;}else c=z<.86?X.g_deckung:gfClip(K,'draengen');}
  else if(r===1){
    if(z<.26)c=X.g_schieben;else if(z<.42)c=gfClip(K,'draengen');else if(z<.58)c=gfClip(K,'schild_hoch');else if(z<.72)c=X.g_deckung;else if(z<.80)c=gfClip(K,'nachsetzen');else{c=X.g_schulter;t=.07;halt=.5+gfR()*.8;ph=.2+gfR()*.12;}}
  else c=z<.5?X.g_schieben:z<.72?gfClip(K,'draengen'):z<.92?X.g_deckung:gfClip(K,'schild_hoch');
  if(c.n==='schild_hoch'){t=.05;ph=.3+gfR()*.2;}
  const d=gfSetze(i,c,t,ph);if(!c.loop&&t>.1)halt=Math.min(halt,d*(1-ph)-.12);gFr[i]=spielzeit+halt;
}
/* Sturz im Bild: die weicheren Stürze der Probe statt immer derselben Todesclips. Dauer und Zufallsfolge der Regeln bleiben */
const GF_STURZ=['g_fall_knie','g_fall_seite','g_fall_hinten','g_fall_schild'];
function gfSturz(j,vorn){
  if(!GFAN||sRt[j])return;const K=KIT[sKit[j]],h=hash2(j,977);if(!K.clip.g_fall_knie||h>(vorn?.7:.35))return;
  const c=K.clip[GF_STURZ[vorn?(hash2(j,311)*4)|0:0]],o=j*12;sAn[o]=c.row;sAn[o+1]=c.len;sAn[o+8]=0;}
/* ---- Umfassen: freie Männer der hinteren Glieder lockerer Völker gehen um die Ecke des Gegners, statt hinten zu warten ---- */
const sUm=new Int8Array(N),UM_MAX=3,UM_TAKT=2.2;   // Umfassende schlagen seltener zu, sonst fielen Schlachten von Stammeskriegern um 15–35 % kürzer aus (gemessen 28.12.)
function umfassen(u,dt){
  if(formW(u).starr)return;   // die Sarissen-Phalanx schickt niemanden um die Flanke
  if(!GFAN||WA||u.gat!=='wild'||(u.umT=(u.umT||0)-dt)>0)return;u.umT=.5;
  const F=u.nahE>=0?U[u.nahE]:null,an=F&&F.linie&&!F.fern&&u.engaged&&F.engaged&&F.state!=='flieht'&&!u.kessel&&!u.fa&&!FLU&&u.pauseT<=0&&u.lnN>=3&&u.ringT>2*ZK&&Math.abs(wrap(F.f-u.f))>2.2;
  for(const sg of[-1,1]){let n=0;const frei=an&&umFrei(u,F,sg);
    for(let k=0;k<u.br;k++){const c=sg<0?k:u.br-1-k;for(let r=0;r<u.tief;r++){const i=u.occ[r*u.br+c];if(i<0||sUm[i]*sg<=0&&!(sUm[i]===0&&frei&&r>1&&k<u.br/2))continue;
      if(!frei||r<2||n>=Math.min(UM_MAX,F.tief)||sSt[i]!==S_KAMPF||i===u.genId||i===u.traeger){if(sUm[i]*sg>0)sUm[i]=0;continue;}sUm[i]=sg*++n;}}}
}
function umFrei(u,F,sg){   // steht neben der Flanke schon jemand?
  umPlatz(u,F,sg);const x=_tx,z=_tz;for(const v of U){if(v===u||v===F||gone(v)||v.state==='flieht')continue;const dx=x-v.mx,dz=z-v.mz,c=Math.cos(v.f),s=Math.sin(v.f);if(Math.abs(dx*c-dz*s)<v.rx+2.5&&Math.abs(dx*s+dz*c)<v.rz+3)return false;}
  return Math.abs(x)<FELD_X-4&&Math.abs(z)<FELD_Z-4;}
function umPlatz(u,F,m){   // Platz m (±1 vorderste Ecke, ±2 dahinter …) an der Seite von F -> _tx,_tz
  const sg=m<0?-1:1,sn=Math.sin(u.f),cs=Math.cos(u.f),q=sg*((F.br-1)/2*F.abx*F.fk+1.25),t=-(F.tief-1)/2*F.abz*F.fk+(Math.abs(m)-1)*1.15+.2;_tx=F.cx+q*cs+t*sn;_tz=F.cz-q*sn+t*cs;}
function umWeg(u,i){   // erst seitlich heraus, dann an der Ecke vorbei -> _tx,_tz
  const F=U[u.nahE],sg=sUm[i]<0?-1:1,sn=Math.sin(u.f),cs=Math.cos(u.f),x=sX[i]-F.cx,z=sZ[i]-F.cz,q=(x*cs-z*sn)*sg,t=x*sn+z*cs,b=(F.br-1)/2*F.abx*F.fk,v=-(F.tief-1)/2*F.abz*F.fk;
  if(q<b+1&&t>v-3.4){const Q=sg*(b+2.2),T=Math.min(t,v-1.4);_tx=F.cx+Q*cs+T*sn;_tz=F.cz-Q*sn+T*cs;}
  else if(q<b+1){const Q=sg*(b+2.2),T=v-1.8;_tx=F.cx+Q*cs+T*sn;_tz=F.cz-Q*sn+T*cs;}
  else umPlatz(u,F,sUm[i]);}
