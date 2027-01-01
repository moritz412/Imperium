/* ====================================================================================================
   4  KAMPFREGELN  (feste Schritte 20 Hz; Verluste nur aus Zweikämpfen)
   ==================================================================================================== */
function flankF(b,a){   // Angriff von Einheit a auf b: Front 1, Seite 1,5, Rücken 2
  const x=a.cx-b.cx,z=a.cz-b.cz,W=b.vonW||(b.vonW={});
  if(x*x+z*z>20||W[a.i]===undefined)W[a.i]=Math.atan2(x,z);   // dicht ineinander verkeilt gilt die Richtung, aus der der Gegner kam; sonst springt „Rücken“ auf „Front“, sobald die Mitten aneinander vorbeirutschen (28.12.)
  const s=wrap(W[a.i]-b.f),d=Math.abs(s);
  return d<1.05||d<2.0&&gedeckt(b,s>0?1:-1)?1:d<2.35?1.5:2;
}
/* Steht ein eigener Trupp dicht an der Seite (Lücke unter 3 m, gleiche Front), schützt er diese Flanke. Gilt für beide Heere. */
function gedeckt(b,sg){
  if(WA)return false;const c=Math.cos(b.f),s=Math.sin(b.f);
  for(const v of U){if(v===b||v.side!==b.side||gone(v)||v.state==='flieht'||v.reit||v.art||v.sn<8||b.reit)continue;const dx=v.cx-b.cx,dz=v.cz-b.cz,q=(dx*c-dz*s)*sg,t=dx*s+dz*c;
    if(q>0&&q<b.rx+v.rx+3&&Math.abs(t)<b.rz+v.rz&&Math.abs(wrap(v.f-b.f))<.7)return true;}
  return false;}
function hashBauen(){
  for(let i=0;i<NA;i++){const c=sCell[i];if(c>=0){cHead[c]=-1;sCell[i]=-1;}}
  for(let i=0;i<NA;i++){
    if(sSt[i]===S_WEG)continue;
    let ix=((sX[i]-GX0)/ZELLE)|0,iz=((sZ[i]-GZ0)/ZELLE)|0;
    ix=ix<0?0:ix>=GW?GW-1:ix;iz=iz<0?0:iz>=GH?GH-1:iz;
    const c=iz*GW+ix;sNext[i]=cHead[c];cHead[c]=i;sCell[i]=c;
  }
}
/* Sturm (23.12.): in Tor und Bresche steht der Gegner zwangsläufig schräg und jede Flucht dicht daneben. Einheiten mit kaum Verlusten
   brachen deshalb fast nur aus diesen zwei Gründen (gemessen: je frisch geflohener Einheit Flanke -16 bis -20, Nachbarflucht -12 bis -17).
   Deshalb wachsen beide Wirkungen (für beide Seiten) mit den eigenen Verlusten von 30 % auf 100 % (voll ab etwa einem Viertel Verlust); dafür
   treffen die Steine von der Mauer härter, damit der Sturm nicht leichter wird. Feldschlacht unverändert. */
const frisch=u=>WA?Math.min(1,.3+2.8*(1-u.strength/Math.max(1,u.np))):1;
let aufT_=0;
/* ---- Eingekesselt (28.12., Moritz: „Truppen ganz vernichten, nicht nur fliehen“): Wessen Mut bricht, der flieht nur, wenn ein Weg frei ist. Stehen ringsum Gegner dicht (mindestens drei, Lücke unter 130°)
   oder liegt hinter ihm tiefes Wasser, kämpft er weiter bis zum letzten Mann, mit sinkendem Kampfwert (KESSEL_MIN); im Gedränge schützt die Reihe nicht mehr, Treffer wirken voll. Öffnet sich ein Weg, flieht er doch. Gilt für beide Seiten.
   Im Sturm auf Städte aus: dort sind Mauern und Gassen überall nah (KESSEL_STURM). ---- */
const KESSEL_R=26,KESSEL_MIN=.35,KESSEL_STURM=false;
const _kw=[];
function kesselZu(u){
  if(WA&&!KESSEL_STURM||u.ele||u.wagen||u.art||!u.engaged||u.sn<=0)return false;
  let ax=0,az=0;_kw.length=0;   // je Gegner der Winkelbereich, den er verstellt; frei bleibt die größte Lücke dazwischen
  for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.art||v.sn<6)continue;const dx=v.mx-u.mx,dz=v.mz-u.mz,d=Math.hypot(dx,dz);if(d>KESSEL_R)continue;
    const w=Math.atan2(dx,dz),h=Math.atan2(8,Math.max(5,d)),g=1/Math.max(4,d);_kw.push([w-h,w+h]);ax-=dx*g;az-=dz*g;}
  const n=_kw.length;if(!n)return false;
  if(FLU){const l=Math.hypot(ax,az)||1;for(const d of[6,12,18,23])if(flussPush(u.mx+ax/l*d,u.mz+az/l*d,0))return true;}   // Fluss im Rücken, keine Furt
  if(n<(u.kessel?2:3))return false;
  _kw.sort((p,q)=>p[0]-q[0]);let e=_kw[0][1],l=0;for(let k=1;k<n;k++){l=Math.max(l,_kw[k][0]-e);e=Math.max(e,_kw[k][1]);}l=Math.max(l,_kw[0][0]+TAU-e);
  return l<(u.kessel?3.2:2.3);   // zu bis 130° Lücke, wieder offen ab 185°
}
function kesselAn(u){u.kessel=true;u.kesZ=schlachtZ;u.kesT=0;zaehler.kessel=(zaehler.kessel||0)+1;ereignis('kriegsgeschrei',u.mx,u.mz);hinweis(u.side===0?u.name+' ist eingekesselt!':'Eingekesselt: '+u.name+' kann nicht mehr fliehen.');}
function ergeben(u){const n=u.strength;u.gefangen=(u.gefangen||0)+n;zaehler.ergeben=(zaehler.ergeben||0)+1;for(let s=0;s<PRO;s++){const id=u.i*PRO+s;if(sSt[id]<=S_FLIEH)soldatWeg(id);}u.fled=Math.max(0,u.fled-n);u.kessel=false;
  hinweis(u.side===0?u.name+' streckt die Waffen.':u.name+' ergibt sich.');}
function kesselTick(u,dt){
  if(u.morale>=FLIEH_MORAL+10){u.kessel=false;return;}   // wieder gefasst (Feldherr)
  const kz=(schlachtZ-u.kesZ)/ZK;if(kz>9&&u.strength<=u.np*.4||kz>18){ergeben(u);return;}   // 29.12.: ausweglos und aufgerieben
  if(u.zu||kesselZu(u)){u.kesT=0;return;}
  if((u.kesT+=dt)>4*ZK){u.kessel=false;if(u.morale<FLIEH_MORAL&&u.strength>0)floh(u);}
}
const kesselK=u=>(u.kessel?Math.max(KESSEL_MIN,.9-.015*(schlachtZ-u.kesZ)/ZK):1)*(u.umfK||1)*(u.finteK||1);
function floh(u){
  if(u.state==='flieht'||gone(u))return;
  if(u.fluchtZ==null)u.fluchtZ=schlachtZ;ereignis('horn',u.mx,u.mz);ereignis('flucht',u.mx,u.mz);u.aus=u.kessel||u.zuZ!=null&&schlachtZ-u.zuZ<6*ZK;u.zu=false;u.state='flieht';u.atkT=-1;u.hasDest=false;u.stance='halten';u.engaged=false;u.kT=0;
  const e=naechster(u,true);let dx=0,dz=u.side===0?-1:1;
  if(e){dx=u.cx-e.cx;dz=u.cz-e.cz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}
  u.fx=dx;u.fz=dz;u.fAng=Math.atan2(dx,dz);
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]>S_KAMPF)continue;
    sSt[id]=S_FLIEH;sFoe[id]=-1;sAct[id]=0;sKX[id]=sKZ[id]=0;sGest[id]=0;
    sDelay[id]=u.linie?(1-((s/u.br)|0)/Math.max(1,u.tief-1))*.8+Math.random()*.3:Math.random()*.7;   // die Hinteren zuerst, die Front begreift es zuletzt
    sFOff[id]=(Math.random()-.5)*.87;sFSp[id]=.9+Math.random()*.25;sFA[id]=u.fAng+sFOff[id];zaehler.fliehende++;}
  // Nachbarflucht nur, wenn die Nachbareinheit selbst schon Verluste hat oder bedrängt ist
  for(const v of U)if(v.side===u.side&&v!==u&&!gone(v)&&v.state!=='flieht'&&(v.strength<v.np||v.engaged)&&Math.hypot(v.cx-u.cx,v.cz-u.cz)<60)v.morale-=(WA?v.linie?7:4:MV_NACHBAR*(v.linie?1:.6)*Math.min(1,.3+2.8*(1-v.strength/v.np)))*frisch(v)*(!WA&&u.art?ROLLE.art.flucht:1);   // Sturm: am Tor steht alles dicht – wer kaum Verluste hat, lässt sich wenig anstecken
  let jubel=false;   // wer den Feind laufen sieht und selbst frei ist, jubelt (nur Darstellung)
  for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.engaged||v.def.reit||v.art||v.ele||v.curSpeed>.5||Math.hypot(v.mx-u.mx,v.mz-u.mz)>45)continue;
    for(let s=0;s<PRO;s++){const id=v.occ[s];if(id>=0&&sSt[id]===S_FORM&&sAct[id]===0&&Math.random()<.45){setClip(id,C.jubeln,.9+Math.random()*.4,true);sGest[id]=1+Math.random()*1.2;sDreh[id]=0;jubel=true;}}}
  if(jubel)ereignis('jubel_klein',u.mx,u.mz);
  if(sel===u.i)uiAuswahl();
}
function soldatWeg(i){   // Flüchtling verlässt das Feld
  const u=U[sUnit[i]];sSt[i]=S_WEG;slotFrei(u,i);u.strength--;u.fled++;
  if(u.strength<=0){u.strength=0;u.state='geflohen';}
}
/* Lösen auf Angriffsbefehl: kämpft die Einheit schon überwiegend gegen T? · Ende des Abzugs beim neuen Ziel · wer ein befohlenes Ziel hat, lässt sich erst auf Armlänge von anderen fangen (befZ setzt nur angriff() der Spielerseite) */
function fechtMit(u,T){let a=0,b=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]!==S_KAMPF)continue;const j=sFoe[id];if(j<0)continue;a++;if(sUnit[j]===T.i)b++;}return a?b*3>=a:Math.hypot(T.mx-u.mx,T.mz-u.mz)<u.rz+T.rz+7;}
function abzugTick(u,dt){const T=u.atkT>=0?U[u.atkT]:null;u.abzT-=dt;if(!T||gone(T)||u.abzT<=0||Math.hypot(T.mx-u.mx,T.mz-u.mz)<u.rz+T.rz+9){u.abzT=0;u.abzug=false;}}
const KNAPP2=11.6,laesst=(u,v,d2)=>u.befZ>=0&&u.befZ===u.atkT&&u.atkT!==v.i&&v.atkT!==u.i&&!u.engaged&&u.hasDest&&d2>KNAPP2;
function beginEngage(u){
  let foe=null,bd=1e9;
  for(const v of U){if(v.side===u.side||gone(v))continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<bd){bd=d;foe=v;}}
  if(u.runT>0&&foe){ereignis('kriegsgeschrei',u.mx,u.mz);u.charge=(u.reit?1.5*(u.ele?1:1-WF(u.mx,u.mz)):2)/T_WEG;if(!u.reit)foe.morale-=3+(u.def.ans>1.6?4:0);if(u.ele){foe.morale-=7;zaehler.furcht++;}}   // Ansturm (Reiterei: Wirkung erst beim Aufprall, aufprall())
  u.gm=null;u.stoss=u.runT>0;u.knall=0;u.zoeg=0;u.nahE=foe?foe.i:-1;u.ringT=0;u.pauseT=0;u.wendT=0;
  let arm=0;
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]!==S_FORM)continue;
    sSt[id]=S_KAMPF;sDelay[id]=Math.random()*.3;sRet[id]=Math.random()*.2;sPX[id]=NOGOAL;
    if(u.reit){const v=Math.hypot(sVX[id],sVZ[id]);sScheu[id]=0;sCh[id]=v>(u.ele?3.8:6)*T_WEG&&(u.ele||!WA||!engDrin(u))?1:0;sImp[id]=v;sRush[id]=0;sChT[id]=3.5;sCT[id]=-1;if(sCh[id]){sDelay[id]=0;arm++;}}}
  if(u.reit){u.chF=(u.atkT>=0&&!gone(U[u.atkT]))?u.atkT:(foe?foe.i:-1);}
  if(arm>3&&!u.ele&&Math.random()<.5)ereignis('wiehern',u.mx,u.mz);
}
function endEngage(u){
  u.zogen=false;
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]!==S_KAMPF)continue;
    sSt[id]=S_FORM;sFoe[id]=-1;sMov[id]=1;sDelay[id]=Math.random()*.4;sCh[id]=0;sRush[id]=0;}
}
const sWart=new Float32Array(N),REST_MANN=12,WART_FREI=.8;   // Zeit außer Reichweite des eigenen Ziels
function suche(i){   // Gegner für Soldat i; setzt sFoe oder das Drängel-Ziel sPX/sPZ
  const side=sSide[i],cx=((sX[i]-GX0)/ZELLE)|0,cz=((sZ[i]-GZ0)/ZELLE)|0;
  let best=-1,bs=1e12,near=-1,nd=1e12;
  const uL=U[sUnit[i]],ln=uL.linie,gl=ln?Math.min(3,gliedVon(i)):0;let R2=1e12;
  if(ln){let R=[3.6,2.9,2.3,2.1][gl];if(uL.def.sar)R+=1.3;if(uL.stoss)R+=1.6;if(sFrei[i]>3&&gl<2)R=6.5;const F=uL.foeU>=0?U[uL.foeU]:null;if(F&&F.state==='flieht'&&uL.lnN<2)R=7;R2=R*R;}
  const a=sAtt[i];   // bevorzugt der, der mich angreift -> echte Paare
  if(a>=0&&sSt[a]===S_KAMPF&&sFoe[a]===i&&sNAtt[a]<(sRad[a]>1?6:MAXANG)){const dx=sX[a]-sX[i],dz=sZ[a]-sZ[i];if(dx*dx+dz*dz<(R2<64?R2:64))best=a;}
  for(let pass=0;pass<2&&best<0;pass++){
    if(ln&&pass&&R2<40)break;
    const R=pass?SUCH2:SUCH1,g0=Math.max(0,cx-R),g1=Math.min(GW-1,cx+R),h0=Math.max(0,cz-R),h1=Math.min(GH-1,cz+R);
    for(let gz=h0;gz<=h1;gz++)for(let gx=g0;gx<=g1;gx++){
      for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
        if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
        const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],d2=dx*dx+dz*dz;if(d2>R2||FWK&&(FWK.tY[i]>1.5||FWK.tY[j]>1.5)||WA&&(gangTrennt(i,j)||wandTrennt(sX[i],sZ[i],sX[j],sZ[j]))||FWK&&FWK.aktiv&&FWK.trennt(sX[i],sZ[i],sX[j],sZ[j]))continue;
        if(d2<nd){nd=d2;near=j;}
        if(sNAtt[j]>=(sRad[j]>1?6:U[sUnit[j]].zu&&sRt[j]?UMR.reiter.an:MAXANG))continue;
        const sc=d2+(sDu[j]>=0&&sDu[j]!==i?14:0)+sNAtt[j]*6+(sSt[j]===S_FLIEH?40:0);
        if(sc<bs){bs=sc;best=j;}
      }
    }
  }
  if(best>=0){sFoe[i]=best;sNAtt[best]++;sAtt[best]=i;sPX[i]=NOGOAL;return;}
  sFoe[i]=-1;if(ln){sPX[i]=NOGOAL;return;}
  if(near>=0){sPX[i]=sX[near];sPZ[i]=sZ[near];}
  else{const e=naechster(U[sUnit[i]],false)||naechster(U[sUnit[i]],true);if(e){sPX[i]=e.mx;sPZ[i]=e.mz;}else sPX[i]=NOGOAL;}
}
function startSwing(i,f){
  const K=U[sUnit[i]].def;let ci,dm=1;const r=Math.random();
  if(K.ele){elefStampf(i,f);return;}
  if(K.sar){ci=C.sarissa_stoss;dm=1.2;}   // Pikenphalanx: Stoß mit der gesenkten Sarissa
  else if(K.speer){if(r<.62){ci=C.stoss_speer;dm=1.2;}else if(r<.9){ci=C.ueberkopf;dm=1.2;}else{ci=C.schild_stoss;dm=.5;}}
  else if(r<.22){ci=Math.random()<.4?C.schlag_a_b:C.schlag_a;dm=1;}else if(r<.35){ci=C.tiefstich;dm=1;}else if(r<.48){ci=Math.random()<.4?C.schlag_b_b:C.schlag_b;dm=1.5;}else if(r<.6){ci=C.ueberkopf;dm=1.5;}else if(r<.85){ci=C.schlag_c;dm=1.1;}else{ci=C.schild_stoss;dm=.5;}
  const dur=setClip(i,ci,sJit[i]*(1-.15*sFat[i]),true);
  sAct[i]=A_SCHLAG;sAT[i]=0;sDur[i]=dur;sHitT[i]=dur*.5;sReaT[i]=Math.max(0,dur*.5-.15);sPh[i]=0;sDmg[i]=dm;sTgt[i]=f;sOut[i]=0;
  sPer[i]=(1.1+Math.random()*.7)*ZK*(1+.4*sFat[i])*(U[sUnit[i]].linie?LTAKT*(sDu[i]===f?.8:1):1)*(sUm[i]?UM_TAKT:1);
  sFat[i]=Math.min(1,sFat[i]+(sDu[i]===f?.028:.02)*WFATK);zaehler.schlaege++;
}
/* Ergebnis des Schlags festlegen (kurz vor dem Treffer) und Verteidiger reagieren lassen */
/* ---- Enge (28.12.): Wo sich Männer zusammendrängen (Kessel, Tor, Bresche, Gasse, Furt, Hohlweg), fehlt der Platz zum Ausholen und Ausweichen. Gezählt werden lebende Männer im Umkreis von ENG_R
   aus dem vorhandenen Raster, nur in dem Augenblick, in dem ein Hieb fällt. Ab ENG_AB Nachbarn lässt der Angriff nach, bei ENG_VOLL um ENG_ATK, und niemand weicht mehr aus. Gilt für beide Seiten und überall. ---- */
const ENG_R2=1.21,ENG_AB=3,ENG_VOLL=6,ENG_ATK=.25;
function enge(i){
  const x=sX[i],z=sZ[i],x0=Math.max(0,((x-1.1-GX0)/ZELLE)|0),x1=Math.min(GW-1,((x+1.1-GX0)/ZELLE)|0),z0=Math.max(0,((z-1.1-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((z+1.1-GZ0)/ZELLE)|0);let n=-1;
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){if(sSt[j]>S_FLIEH)continue;const dx=sX[j]-x,dz=sZ[j]-z;if(dx*dx+dz*dz<ENG_R2)n+=sRt[j]?2:1;}
  return n<=ENG_AB?0:n>=ENG_VOLL?1:(n-ENG_AB)/(ENG_VOLL-ENG_AB);
}
function reaktion(i){
  const j=sTgt[i];
  if(j<0||sSt[j]>S_FLIEH){sOut[i]=0;return;}
  const UA=U[sUnit[i]],A=UA.def,D=U[sUnit[j]].def;
  if(sRt[j]&&(sCh[j]===1||sRush[j]>0)){sOut[i]=Math.random()<.5?0:3;return;}   // anstürmender Reiter: keine Abwehrbewegung, wird nicht aufgehalten (Treffer wirken weiter)
  const dh=H(sX[i],sZ[i])-H(sX[j],sZ[j]);                       // Höhenunterschied Angreifer − Verteidiger
  const nei=dh/Math.max(.8,Math.hypot(sX[i]-sX[j],sZ[i]-sZ[j])),hang=Math.max(-.18,Math.min(.22,nei*.75));   // Neigung zählt (22.12.): bergab bis +22 %, bergauf bis −18 %
  const ansF=UA.charge>0?1+(A.ans*(formW(UA).ansturm||1)-1)*.7*WANST*(1+(nei>0?Math.min(.35,nei*1.2):0)):1;   // Ansturm bergab wuchtiger
  const ang=sUm[i]?0:Math.abs(wrap(Math.atan2(sX[i]-sX[j],sZ[i]-sZ[j])-sR[j]));
  const brF=A.brecher&&D.pike?1.6:1,brD=D.brecher&&A.pike?1.5:1,pikeF=(D.pike&&!A.brecher&&UA.charge>0&&ang<1.15)?1.5:1;   // Zweihänder brechen Pikenreihen auf      // Pike: Abwehr gegen Ansturm von vorn ×1,5
  const reitM=(A.reit&&!(UA.charge>0))?.8:1;   // Reiter im Nahkampf ohne Schwung: schwächer
  const eI=enge(i),eJ=enge(j),UD=U[sUnit[j]];UA.gedr+=(eI-UA.gedr)*.04;UD.gedr+=(eJ-UD.gedr)*.04;
  const FA=formW(UA),FD=formW(UD),zD=FD.zone?formZone(sX[i],sZ[i],UD):ang<1.15?0:1,zA=FA.zone?formZone(sX[j],sZ[j],UA):0;
  const atkF=formK(UA,FA,zA,'atk')*(A.reit&&!D.reit&&!zD?formK(UD,FD,0,'reiter'):1)*(FA.umfass&&UD.flank>1&&zD?FA.umfass:1)*(FA.gegenFront&&FD.zone&&!zD?FA.gegenFront:1)*(FA.duenn?(UD.tief<=3||UD.fa==='schildwall'?FA.duenn:UD.tief>=5||D.speer?FA.tief:1):1);
  const atkE=A.atk*brF*atkF*(1-ENG_ATK*eI)*(UA.anfT>0?1.2:1)*(1-.4*sFat[i])*ansF*(1+hang)*reitM*(UA.fa==='keil'&&UA.charge>0?1.25:1)*kesselK(UA)*(WA?engPaar(UA,UD):1),defE=D.def*brD*pikeF*(D.reit?1.1:1)*(1-.4*sFat[j])*formK(UD,FD,zD?1:0,'def')*(zD===2&&FD.rueck||1)*kesselK(UD),du=sDu[i]===j,ratio=du?Math.pow(atkE/defE,1.4):atkE/defE;
  if(sRad[j]>1){sOut[i]=Math.random()<Math.min(.5,.28/ratio)?0:3;return;}   // Elefant: keine Parade, Hiebe prallen teils ab
  const fliehend=sSt[j]===S_FLIEH,steif=sAct[j]===A_TREFFER,busy=sAct[j]===A_SCHLAG;
  const offen=FD.starr&&zD>0;   // Sarissen lassen sich nicht zur Seite richten
  const pP=(ang<1.15&&!fliehend&&!steif)?Math.max(.08,Math.min(.65,.42/ratio))*(busy?.5:1)*(offen?FD.parade:1):0;     // Parade nur von vorn
  const pD=(ang<2.4&&!fliehend&&!steif)?Math.max(.02,Math.min(.3,.16/ratio*(1-sFat[j])))*(busy?.6:1)*(1-eJ):0;   // Ausweichen nicht von hinten
  const r=Math.random();
  let out=r<pP?1:r<pP+pD?2:3;
  if(out===3&&fliehend&&sRt[i]&&Math.random()>JAGD_TREFF)out=2;   // 28.12.: im vollen Lauf trifft nicht jeder Hieb
  if(out===3&&UD.linie&&!UD.kessel&&!offen&&(ang<1.15||!WA&&ang<2&&UD.flank<=1&&UD.lochT<=0)&&!fliehend&&!steif&&UD.pauseT<=0&&Math.random()<LSCHILD*(UD.leicht&&!UA.leicht?LEICHT_SCHILD:1)*(du?.93:1)*(D.schild>0?1:.8)*(1-.35*sFat[j])/(UA.charge>0?Math.max(1,A.ans*.8):1))out=1;   // geschlossene Reihe: von vorn trifft fast alles nur Schild und Deckung (22.12.)
  sOut[i]=out;
  if(out===3)return;
  if(busy)sCool[j]=.3;
  let ci;
  if(out===1)ci=D.speer?C.abwehr_schild:(Math.random()<.5?C.parade:C.abwehr_schild);else ci=C.ausweichen;
  const dur=setClip(j,ci,sJit[j]*(1-.15*sFat[j]),true);
  sAct[j]=A_REAKT;sActT[j]=dur;sFace[j]=i;sKX[j]=sKZ[j]=0;
  if(out===2){const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],d=Math.hypot(dx,dz)+1e-6;sKX[j]=dx/d*1.8;sKZ[j]=dz/d*1.8;}
}
// Gegenschlag (25.12.): Wer den Hieb abgefangen hat, schlägt sofort zurück. Die gesparte Wartezeit wird geborgt und nach dem Schlag nachgeholt – gleich viele Schläge, nur als Schlagabtausch statt nebeneinander
function gegenschlag(i,j){if(sTgt[j]!==i||sSt[j]!==S_KAMPF||sAct[j]===A_SCHLAG||sRt[j]||U[sUnit[j]].def.sar||sCool[j]<.25||sLeih[j]>0||Math.random()>.5)return;const t=Math.max(sAct[j]===A_NIX?0:sActT[j],sAct[i]===A_SCHLAG?sDur[i]-sAT[i]:0)+.05;/* erst nach dem Hieb des Gegners, sonst träfe er einen Wehrlosen */if(sCool[j]<=t)return;sLeih[j]=sCool[j]-t;sCool[j]=t;zaehler.gegen=(zaehler.gegen||0)+1;}
function wirkung(i){
  const j=sTgt[i];if(j<0||sSt[j]>S_FLIEH)return;
  const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],r=U[sUnit[i]].def.rg+.8+(sRad[j]>1?1.3:0)+(U[sUnit[i]].linie&&U[sUnit[i]].def.speer?Math.min(3,gliedVon(i))*(U[sUnit[i]].def.sar?1.15:.55)+(U[sUnit[i]].def.sar?.5:0):0);
  if(dx*dx+dz*dz>r*r)return;   // Ziel weggetreten: Fehlschlag
  let out=sOut[i];
  if(out!==3&&sAct[j]===A_TREFFER)out=3;   // inzwischen von anderem getroffen: keine Abwehr mehr
  if(out===1){zaehler.parade++;sCool[i]+=.12;{const dd=U[sUnit[j]].def;ereignis('schild_dumpf',sX[j],sZ[j]);if(Math.random()<.6)ereignis(dd.speer||dd.pakId==='A1_hastatus'?'schild':'klirren',sX[j],sZ[j]);}
    if(U[sUnit[i]].linie&&U[sUnit[j]].linie&&!U[sUnit[i]].def.sar&&!U[sUnit[j]].def.sar&&sSt[j]===S_KAMPF&&dx*dx+dz*dz<4&&Math.random()<.13){const d_=.8+Math.random()*.9;for(const[a,b]of[[i,j],[j,i]]){setClip(a,C.draengen,.9+Math.random()*.3,true);sAct[a]=A_REAKT;sActT[a]=d_;sFace[a]=b;sKX[a]=sKZ[a]=0;}const l=Math.sqrt(dx*dx+dz*dz)+1e-6,w=(sFat[i]<sFat[j]?1:-1)*.35;sKX[j]=dx/l*w;sKZ[j]=dz/l*w;sKX[i]=dx/l*w;sKZ[i]=dz/l*w;ereignis('schildstoss',sX[j],sZ[j]);}   // Schild an Schild: das Paar ringt kurz, der Müdere gibt nach
    else gegenschlag(i,j);
    return;}
  if(out===2){zaehler.ausweich++;gegenschlag(i,j);return;}
  if(out===0)return;
  trefferWirkung(i,j);
}
function trefferWirkung(i,j){
  const UA=U[sUnit[i]],UD=U[sUnit[j]];
  if(FWK&&FWK.aktiv&&Math.random()<Math.max(FWK.parade(sX[j],sZ[j],sX[i],sZ[i]),UD.zu?0:FWK.heim(sX[j],sZ[j],UD.side))){zaehler.parade++;return;}   // Hieb über Wall oder Wagen hinweg
  const ang=sUm[i]?0:Math.abs(wrap(Math.atan2(sX[i]-sX[j],sZ[i]-sZ[j])-sR[j]));   // Umfassende zählen wie von vorn, bis Formationen Wirkung bekommen (Stufe 2)
  const FD=formW(UD),zF=FD.zone?formZone(sX[i],sZ[i],UD):0;if(zF)formFlankeSagen(UD);
  const fm=Math.max(UD.lochT>0&&((sSlot[j]%UD.br)*BFN/UD.br|0)===UD.lochS?1.5:1,ang<1.15?1:ang<2.4?1.5:2,zF?zF===2?2:1.5:1);   // im Durchbruch trifft es wie aus der Flanke
  const dmg=sDmg[i]*rolleHieb(UA,UD)*formK(UD,FD,zF?1:0,'dmg')*(UA.gen?L_GEN:1)*(UD.zu&&UD.state!=='flieht'?UMR[UD.reit?'reiter':'fuss'].dmg:UD.state==='flieht'&&UA.linie?L_JAGD:UD.state==='flieht'||UD.kessel?1+Math.min(1,.05*(schlachtZ-UD.kesZ)/ZK):UA.ele||UD.ele?1:UA.linie&&UD.linie?(UD.flank<=1&&!zF&&UD.lochT<=0?L_WUNDE:L_SEITE)*(UD.leicht&&!UA.leicht?LEICHT_WUNDE:1):UA.reit&&UD.reit?L_RR:UD.reit?L_GEGEN:L_REITER)*(fm>1.6?1.35:fm>1?1.15:1)*(FLU&&imFurt(sX[j],sZ[j])?1.25:1)*(WA&&!BU&&sSide[j]!==WA.seite&&Math.abs(wandD(sZ[j],sX[j])-3)<9&&WA.o.length?.62:1);   // Sturm: an der Mauer kämpfen beide auf engem Raum, der Angreifer mit Schild voran;   // Furt: Abwehr ×0,8
  sHP[j]-=dmg;zaehler.treffer++;stoss(j,sX[j]-sX[i],sZ[j]-sZ[i],sDmg[i]<.9?.1:.16);sZei[j]=Math.min(1,sZei[j]+.3);sZei[i]=Math.min(1,sZei[i]+.12);sFat[j]=Math.min(1,sFat[j]+.01*WFATK);
  if(sHP[j]>0)ereignis(sDmg[i]<.9?'schildstoss':U[sUnit[i]].def.speer?'speer':'treffer',sX[j],sZ[j]);
  if(Math.random()<.18)staub(sX[j],sZ[j],1,.9,.3,true);
  {const ex=sX[j]-sX[i],ez=sZ[j]-sZ[i],el=Math.hypot(ex,ez)+1e-6;spritzer(sX[j]+gfX(j),sZ[j]+gfY(j),ex/el,ez/el,3+(Math.random()*4|0));if(Math.random()<.55)blutFleck(sX[j]+gfX(j)+ex/el*.4,sZ[j]+gfY(j)+ez/el*.4,.55);}
  if(fm>1)UD.morale-=.4*(fm-1);
  if(sHP[j]<=0){sterbe(j,i,fm);return;}
  if(sSt[j]===S_FLIEH)return;   // Fliehende werden nicht umgeworfen
  if(sRt[j]&&sCh[j]===1)return;   // anstürmender Reiter: Schwung, wird nicht aufgehalten
  if(sRad[j]>1){sHurt[j]+=.5;if(pT[j]<=0&&Math.random()<.25)pferdZuck(j,Math.random()<.5?P_TREFF2:P_TREFF,.8);return;}   // Elefant: wird nicht zurückgestoßen
  const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],d=Math.hypot(dx,dz)+1e-6;
  let kb=1.1,hold=0;
  if(sDmg[i]<.9||UA.ele||(UA.charge>0&&Math.random()<.4)){hold=1.2;kb=2.4;zaehler.umgeworfen++;}   // Schildstoß / Ansturm wirft um
  const dur=setClip(j,hold?C.stolpern:C.treffer,sJit[j],true);
  if(sRt[j]&&pT[j]<=0&&Math.random()<.4)pferdZuck(j,Math.random()<.45?P_TREFF2:P_TREFF,.6);
  if(sAct[j]===A_SCHLAG)sCool[j]=.3;
  sAct[j]=A_TREFFER;sActT[j]=Math.max(dur,hold);sFace[j]=i;sKX[j]=sKZ[j]=0;
  sVX[j]+=dx/d*kb;sVZ[j]+=dz/d*kb;
}
const nachT=new Int32Array(N);   // nach dem Todesstoß: 1 = Aufschrei, -(j+1) = Gnadenstoß auf j
function sterbe(j,i,fm){sterbeDir(j,sX[i]-sX[j],sZ[i]-sZ[j],U[sUnit[i]],fm);
  const z=Math.random(),du=sDu[j]===i;if(du){zaehler.duSieg=(zaehler.duSieg||0)+1;U[sUnit[i]].morale=Math.min(U[sUnit[i]].def.mor,U[sUnit[i]].morale+.35);}if(sDu[j]>=0)duellEnde(j);if(!sRt[i]&&sRad[i]<=1&&z<(du?.5:.2))nachT[i]=z<(du?.28:.09)?-(j+1):1;}
/* Wo nach dem Sturz die Brust liegt: [quer, vor] in m je Bewegung (aus den Endlagen in dev/pc/figur2/fallen.py) */
const LACHE={sterben_hinten:[0,-.85],sterben_vorn:[0,.85],sterben_knie:[-.45,.25],sterben_wurf:[0,-1.25],sterben_dreh:[0,-.9],sterben_langsam:[0,.7],sterben_seite:[-1.15,-.1],sterben_bauch:[0,1.05],sterben_starr:[0,-1.15],g_fall_knie:[.5,.02],g_fall_seite:[-.75,-.3],g_fall_hinten:[0,-1.15],g_fall_schild:[.1,.45]};
function sterbeDir(j,dx,dz,ua,fm){   // (dx,dz) zeigt vom Gefallenen zum Angreifer / Schützen; ua = Einheit des Angreifers
  const u=U[sUnit[j]];ereignis('tod',sX[j],sZ[j]);ereignis('koerperfall',sX[j],sZ[j],.55+Math.random()*.35);
  const von_vorn=(Math.sin(sR[j])*dx+Math.cos(sR[j])*dz)>=0;   // Schlag von vorn -> fällt nach hinten
  sDeath[j]=von_vorn?1:0;sFall[j]=0;if(WA)gangSturz(j);
  if(WA&&WA.o.length&&!sRt[j]){const wh=wandHoehe(sX[j],sZ[j]);if(wh>.05){let lt;if(BU){const e=BU.bei(sX[j],sZ[j],.3);lt=!!e&&e.q.leiter&&!e.q.offen&&BU.bd<-e.q.hb+.2&&!U[sUnit[j]].wehr;}else{const o=wandBei(sX[j],.6,false,sZ[j]);lt=!!o&&o.art==='leiter'&&wandD(sZ[j],sX[j])<-WA.b+.3&&!U[sUnit[j]].wehr;}   // 28.12.: am Fuß und auf der Leiter nicht in halber Höhe liegen bleiben
      if(!lt&&(BU||wandD(sZ[j],sX[j])>-WA.b-.3||wh<1.6))sWY[j]=Math.max(sWY[j],wh);else sFall[j]=wh;}}   // auf Wehrgang, Rampe und Bresche liegen bleiben, von der Leiter herunterfallen
  sSt[j]=S_STIRBT;sAct[j]=0;sFoe[j]=-1;sZei[j]=Math.max(.75,sZei[j]);fundLegen(j,u);
  let ct,z=Math.random();const wucht=!sRt[j]&&ua&&(ua.reit||ua.ele||ua.charge>0||ua.art);
  if(wucht&&von_vorn&&z<.75){ct=z<.36?C.sterben_wurf:z<.54?C.sterben_dreh:C.sterben_hinten;const l=Math.hypot(dx,dz)+1e-6,v=ua.reit||ua.ele||ua.art?5.6:2.6;sR[j]=Math.atan2(dx,dz);sVX[j]=-dx/l*v;sVZ[j]=-dz/l*v;if(ua.reit||ua.ele)wurfBild(j,2.5);}   // weggeschleudert (28.12.: nicht mehr immer dieselbe Wurf-Lage)
  else{if(!sRt[j])sVX[j]=sVZ[j]=0;ct=wucht?(z<.6?C.sterben_dreh:C.sterben_vorn):z<.18?C.sterben_dreh:z<.34?C.sterben_langsam:z<.44?C.sterben_knie:von_vorn?(z<.88?C.sterben_hinten:C.sterben_vorn):C.sterben_vorn;}
  sActT[j]=setClip(j,ct,.9+Math.random()*.25,true);if(!wucht)gfSturz(j,von_vorn);
  if(sRt[j]){   // Pferd stürzt und bleibt liegen, der Reiter wird neben ihm zur Leiche
    pT[j]=99;sCh[j]=0;sRush[j]=0;if(u.ele&&sPanK[j]===1)u.panikN=Math.max(0,u.panikN-1);sPanK[j]=0;sTr[j]=0;setClipP(j,(j*13)%5<2?P_STERB2:P_STERB,1,true);ereignis(u.ele?'elefant_tod':'pferd_tod',sX[j],sZ[j]);
    blutFleck(sX[j]+(Math.random()-.5)*1.2,sZ[j]+(Math.random()-.5)*1.2,1.6);
  }
  slotFrei(u,j);u.strength--;u.gef++;gefallen[u.side]++;zaehler.kills++;if(ua&&ua!==u)ua.kills=(ua.kills||0)+1;   // Abschüsse je Einheit (31.10., R7: Erfahrung in der Kampagne)
  staub(sX[j],sZ[j],2,1.3,.4,true);
  if(!sRt[j]){const K=KIT[sKit[j]];let c=null;if(K)for(const n in K.clip)if(K.clip[n].row===sAn[j*12]){c=n;break;}
    const o0=LACHE[c]||[0,von_vorn?-.6:.6],o=[o0[0]+(Math.random()<.5?-.28:.28),o0[1]],ro=sR[j]+(hash2(j,53)-.5)*.85,sn=Math.sin(ro),cs=Math.cos(ro);blutFleck(sX[j]+gfX(j)+cs*o[0]+sn*o[1]*1.15+sVX[j]*.3,sZ[j]+gfY(j)-sn*o[0]+cs*o[1]*1.15+sVZ[j]*.3,1.45);}   // Lache unter Rumpf und Kopf (Endlage aus fallen.py), schaut unter dem Mann hervor
  u.morale-=(u.linie?MV_TOT*40/Math.max(20,u.np):!WA&&u.reit&&!u.ele&&!u.wagen?MV_REIT*20/Math.max(10,u.np):.6)*fm*u.mkt;   // je Gefallenem; Linienkampf (22.12.): weniger, aber schwerer wiegende Verluste
  ua.morale=Math.min(ua.def.mor,ua.morale+.25);
  if(u.strength<=0){u.strength=0;u.state=u.fled>0?'geflohen':'aufgerieben';}
  if(j===u.genId&&u.genAlive)genFaellt(u,ua);
}
function rueckweichen(i,f){
  const dx=sX[i]-sX[f],dz=sZ[i]-sZ[f],d=Math.hypot(dx,dz)+1e-6;
  const dur=setClip(i,C.ausweichen,sJit[i],true);
  sAct[i]=A_REAKT;sActT[i]=dur;sFace[i]=f;sKX[i]=dx/d*1.6;sKZ[i]=dz/d*1.6;zaehler.rueckweich++;
}

/* ---- Reiterei (30.10.): Ansturm-Aufprall. Reiter i erreicht mit Tempo v den Gegner f.
   Wucht = v/8 × Ansturmwert × Richtung (Front 1, Flanke 1,6, Rücken 2). Speerträger, die von vorn und stehend getroffen werden,
   wehren ab (Pike am besten): dann nimmt der Reiter Schaden und das Pferd steigt. Sonst: Schaden, Rückstoß oder Sturz, Moralschock. ---- */
function aufprall(i,f){
  if(!REG&&!sCh[f]&&U[sUnit[i]].side===0)augenblick('flanke',i,f);
  const ua=U[sUnit[i]],ud=U[sUnit[f]],A=ua.def,D=ud.def,v=Math.hypot(sVX[i],sVZ[i])/T_WEG;
  sCh[i]=2;
  if(v<(ua.ele?4.2:5.2)||sSt[f]>S_FLIEH)return;   // zu langsam: gewöhnlicher Nahkampf
  const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i],d=Math.hypot(dx,dz)+1e-6,nx=dx/d,nz=dz/d;
  const FD=formW(ud),zR=FD.zone?formZone(sX[i],sZ[i],ud):-1;
  const ang=Math.abs(wrap(Math.atan2(sX[i]-sX[f],sZ[i]-sZ[f])-sR[f])),vorn=zR<0?ang<1.15:zR===0,hinten=zR<0?ang>2.4:zR===2;
  const stehend=sSt[f]!==S_FLIEH&&(ud.fa==='schildwall'||FD.halt>.9||sVX[f]*sVX[f]+sVZ[f]*sVZ[f]<4)&&sAct[f]!==A_TREFFER;   // Schildwall: auch beim Nachrücken in die Reihe fest
  sRush[i]=ud.fern?1.25:.9;sImp[i]=v*T_WEG;zaehler.ansturm++;   // durch Plaenkler bricht der Reiter hindurch
  ereignis('aufprall',sX[i],sZ[i]);
  const gf=!WA&&ud.linie&&!ua.ele&&ud.flank<=1&&flankF(ud,ua)<=1&&zR<=0,rr=!WA&&ud.reit&&!ud.ele&&ua.reit&&!ua.ele;   // geschlossene Front: einzelne, die sich gerade zur Seite drehen, stehen trotzdem in der Reihe (28.12.)
  const wd=ua.ele?0:WF(sX[f],sZ[f]);if(wd>.6){zaehler.waldAnsturm=(zaehler.waldAnsturm||0)+1;return;}   // zwischen Bäumen gibt es keinen geschlossenen Ansturm (28.12.)
  const w=(v/8)*WANST*(1-wd)*A.ans*(vorn?1:gf?1.2:hinten?2:1.6)*formK(ud,FD,vorn?0:1,'ross')*(ua.fa!=='keil'?1:(ua.ant?FORM.keil:formW(ua)).ritt?(ua.ant?FORM.keil:formW(ua)).ritt[ud.tief<=3?0:ud.tief>=5?2:1]:1.25);   // Keil: wuchtiger, aber verwundbar · Schildwall: Ansturm von vorn abgeschwächt
  const kar=ud.fa==='karree'&&!ua.ele,baj=!WA&&bajonett(ud);
  if(baj&&!kar&&ua.reit&&!ua.ele)ud.morale-=(vorn?BAJONETT.front:BAJONETT.einbruch)[D.speer?'speer':'sonst']*w;
  if(kar||(D.speer||baj)&&vorn&&stehend){
    const pw=kar?KARREE.halt:baj?(D.speer?BAJONETT.halt.speer:BAJONETT.halt.sonst)*(1-.25*sFat[f]):Math.min(.95,(FD.vorn&&FD.vorn.halt?1-(1-FD.vorn.halt*ud.eben)*(1+sFat[f]):(D.pike?.78:D.pakId==='A7_hoplit'?.66:.52)*(1-.25*sFat[f]))+(ud.fa==='schildwall'?.1:0));
    if(Math.random()<pw){   // Speere halten: das Pferd scheut, der Reiter stürzt oder wird getroffen
      zaehler.ansturmAbgewehrt++;
      const ci=setClip(f,C.stoss_speer,sJit[f],true);sAct[f]=A_REAKT;sActT[f]=ci;sFace[f]=i;sKX[f]=sKZ[f]=0;
      sHP[i]-=1.2*(D.pike?1.4:1)*(ua.ele?1.6:1);spritzer(sX[i],sZ[i],-nx,-nz,2);if(ua.ele){ua.morale-=2;sHurt[i]+=1.5;}
      sVX[i]=-nx*1.2;sVZ[i]=-nz*1.2;sRush[i]=0;
      if(!ua.ele)ereignis('wiehern',sX[i],sZ[i]);
      if(sHP[i]<=0){sterbeDir(i,nx,nz,ud,1);return;}
      pferdZuck(i,ua.ele?P_TRUMP:P_STEIG,ua.ele?1.5:1.3);setClip(i,C.treffer,sJit[i],true);sAct[i]=A_TREFFER;sActT[i]=1;sFace[i]=f;sKX[i]=sKZ[i]=0;sCool[i]=.8;
      return;
    }
  }
  const dmg=(gf?ANST_LINIE:rr?ANST_REITER:1.25)*w*(.75+Math.random()*.5);   // 23.12.: gestreut, sonst verpuffte der Keil an der Lebensschwelle (2,25 und 2,81 bei 3 Leben)
  sHP[f]-=dmg;zaehler.treffer++;sFat[f]=Math.min(1,sFat[f]+.03*WFATK);
  spritzer(sX[f],sZ[f],nx,nz,3+(Math.random()*3|0));if(Math.random()<.5)blutFleck(sX[f]+nx*.5,sZ[f]+nz*.5,.6);
  ud.morale-=(gf||rr?ANST_MUT:.45)*w*(ua.ele?2.2:1)*(zR>0&&FD.flanke.schock||1)+rolleStoss(ua,ud,w,vorn);
  sCool[i]=.35;formStoss(ua,ud);
  if(ua.ele){zaehler.elefAnsturm++;sTT[i]=.3;elefTrampel(i,5.5,2.2,.8*w,false);/* abgeschwächt 30.10., vorher 1,1·w */}
  if(sHP[f]<=0){sterbeDir(f,-nx,-nz,ua,vorn?1:hinten?2:1.5);}
  else if(sSt[f]!==S_FLIEH){
    const kb=3+w*1.6,umw=gf?Math.random()<.45:w>1.05||!vorn;
    const dur=setClip(f,umw?C.stolpern:C.treffer,sJit[f],true);
    if(umw)zaehler.ansturmUmgeworfen++;
    if(sAct[f]===A_SCHLAG)sCool[f]=.3;
    sAct[f]=A_TREFFER;sActT[f]=Math.max(dur,umw?1.3:.5);sFace[f]=i;sKX[f]=sKZ[f]=0;sVX[f]+=nx*kb;sVZ[f]+=nz*kb;if(umw)wurfBild(f,1.5);
  }
  staub(sX[f],sZ[f],4,1.9,.5,true);if(Math.random()<.5)schwaden(sX[f],sZ[f],3.4,.5,true);if(w>1)erde(sX[f],H(sX[f],sZ[f])+.2,sZ[f],3,.5);
  {   // Umstehende werden zur Seite gestoßen
    const cx=((sX[f]-GX0)/ZELLE)|0,cz=((sZ[f]-GZ0)/ZELLE)|0,side=sSide[i];
    for(let gz=Math.max(0,cz-1);gz<=Math.min(GH-1,cz+1);gz++)for(let gx=Math.max(0,cx-1);gx<=Math.min(GW-1,cx+1);gx++)
      for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
        if(j===f||sSide[j]===side||sSt[j]>S_KAMPF||sAct[j]===A_TREFFER)continue;
        const ex=sX[j]-sX[i],ez=sZ[j]-sZ[i];if(ex*ex+ez*ez>6.5)continue;
        const q_=(ex*nz-ez*nx)>0?1:-1;sVX[j]+=nx*1.8+nz*q_*1.3;sVZ[j]+=nz*1.8-nx*q_*1.3;   // auseinander, nicht nur nach hinten
        if(w>.9&&!sRt[j]&&sAct[j]!==A_REAKT&&Math.random()<.38){const t=setClip(j,C.stolpern,sJit[j]*(.85+Math.random()*.3),true);if(sAct[j]===A_SCHLAG)sCool[j]=.3;sAct[j]=A_TREFFER;sActT[j]=t;sFace[j]=-1;sKX[j]=sKZ[j]=0;}
      }
  }
}

const NIEDER={nachl:1.5,mutig:.3,streu:2.5,ziel:.45};   // Besatzung unter Deckungsfeuer: Nachladen ×, Anteil Unerschrockener, Streuung in m; ziel: der Fülltrupp ist ihnen wichtiger als die Deckungsschützen
/* ---- Fernkampf (30.10.): Zielwahl je Einheit, Wurfbeginn je Figur, Abwurf, Flug (Ringpuffer), Aufprall ---- */
const gA=new Uint8Array(GN*2);   // 0 frei · 1 fliegt · 2 steckt im Boden (Speere)   Index: Art*GN + Platz  (Art 0 Speer, 1 Stein)
const gO=new Float32Array(GN*6),gV=new Float32Array(GN*6),gT=new Float32Array(GN*2),gL=new Float32Array(GN*2);
const gTX=new Float32Array(GN*2),gTZ=new Float32Array(GN*2),gSX=new Float32Array(GN*2),gSZ=new Float32Array(GN*2);
const gS=new Uint8Array(GN*2),gUq=new Uint8Array(GN*2),gUz=new Uint8Array(GN*2);
const gHead=[0,0],gSk=new Float32Array(GN*2).fill(1),gNa=new Uint8Array(GN*2),gGl=new Float32Array(GN*2);   // gNa: brennender Tontopf (Naphtha)   // gSk: Größe je Geschoss (Pfeil = verkleinerter Speer)
/* ---- Freie Sicht (28.12.): Musketen, Kanonen und Ballisten schießen flach. Hügel, Häuser, Mauern und die eigene Reihe versperren ihnen den Schuss; Bögen, Schleudern, Wurfspeere, Onager und Bliden schießen im Bogen darüber.
   Ein Strahl je Einheit und Ziel, höchstens alle 0,5 s, Mitte zu Mitte. Rückgabe: '' = frei, sonst der Grund. ---- */
const BLIND=4.5;
const FLACH={kugel:1,kanone:1,bolzen:1},SICHT_AN=OPT.sicht!==false,SICHT_TXT={huegel:'Hügel im Weg',haus:'Haus im Weg',mauer:'Mauer im Weg',reihe:'eigene Reihe davor',rauch:'Rauch im Weg'},HS=[];   // HS: Häuser und große Felsen als Kreise x, z, Radius, Höhe
function sichtStrahl(u,ax,az,v){
  const bx=v.mx,bz=v.mz,dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<6)return'';
  const ya=H(ax,az)+(u.wehr?BU?u.wehr.oben-H(ax,az):WA.h:0)+1.7,yb=H(bx,bz)+(v.wehr?BU?v.wehr.oben-H(bx,bz):WA.h:0)+1.4;
  for(const w of U){if(w===u||w.side!==u.side||w.sn<4||w.wehr||w.state==='flieht'||w.state==='wartet'||gone(w)||w.art)continue;
    const ex=w.mx-ax,ez=w.mz-az,t=(ex*dx+ez*dz)/l;if(t<2||t>l+3)continue;const q=Math.abs(ex*dz-ez*dx)/l;if(q>14)continue;
    const c=Math.abs(Math.cos(w.f-Math.atan2(dx,dz))),hb=(w.br*w.abx*c+w.tief*w.abz*Math.sqrt(1-c*c))*.5*w.fk*.8;if(q>hb)continue;   // Breite der Reihe quer zum Schuss
    if(ya+(yb-ya)*Math.min(1,t/l)<H(w.mx,w.mz)+(w.reit?2.9:2.1))return'reihe';}
  const n=Math.min(48,Math.ceil(l/5));for(let k=1;k<n;k++){const t=k/n;if(H(ax+dx*t,az+dz*t)>ya+(yb-ya)*t+.5)return'huegel';}
  if(FEU&&FEU.L.length>3&&FEU.rauch(ax,az,dx,dz,l))return'rauch';
  if(FWK&&FWK.aktiv&&!(u.turm&&u.turm.oben)&&FWK.sichtSperre(ax,az,bx,bz))return'mauer';
  for(let k=0;k<HS.length;k+=4){const ex=HS[k]-ax,ez=HS[k+1]-az,t=(ex*dx+ez*dz)/l;if(t<1||t>l-1||Math.abs(ex*dz-ez*dx)/l>HS[k+2])continue;if(ya+(yb-ya)*t/l<H(HS[k],HS[k+1])+HS[k+3])return'haus';}
  if(WA&&!u.wehr&&!v.wehr){if(BU)return BU.trennt(ax,az,bx,bz)?'mauer':'';
    let d0=wandD(az,ax);for(let k=1;k<=n;k++){const t=k/n,x=ax+dx*t,z=az+dz*t,d=wandD(z,x);   // Seitenwechsel der Mauer: frei nur durch Tor oder Bresche
      if(d*d0<0){const q=(k-1+Math.abs(d0)/(Math.abs(d0)+Math.abs(d)+1e-6))/n,o=wandBei(ax+dx*q,-.3,true,az+dz*q);if(!o)return'mauer';}d0=d;
      if(RI&&k<n&&d>2&&RI.haus(x,z,0)>.3)return'haus';}}
  return'';
}
function sicht(u,v){   // mit Gedächtnis: 0,5 s je Paar, gestreut
  const F_=u.fern||u.muske;if(!SICHT_AN||!F_||!FLACH[F_.typ])return'';
  if(!u.siT){u.siT=new Float32Array(MAXU).fill(-9);u.siG=Array(MAXU).fill('');}
  if(schlachtZ-u.siT[v.i]>.5||schlachtZ<u.siT[v.i]-1){u.siT[v.i]=schlachtZ+Math.random()*.1;u.siG[v.i]=sichtStrahl(u,u.mx,u.mz,v);zaehler.sicht=(zaehler.sicht||0)+1;}
  return u.siG[v.i];
}
function sperre(u,g){   // Grund merken und dem Spieler einmal je Grund erklären
  u.sperrG=g;if(!g){u.sperrT=0;return;}u.sperrT+=TICK;
  if(u.side||KIS[0]||REG||u.sperrT<2.5||u.hasDest||SPERR_SAGT[g])return;
  if(OPT.tipp&&OPT.tipp('sicht',u))return;   // erster Fall: der kurze Hinweis des Hauptspiels statt dieser Zeile
  SPERR_SAGT[g]=1;
  hinweis(u.name+' ohne freie Sicht: '+SICHT_TXT[g]+'. '+(g==='reihe'?'Stellt sie in eine Lücke, vor die Reihe oder auf eine Anhöhe.':'Such ihnen eine andere Stellung.'));
}
let SPERR_SAGT={};
const _stO=[[14,0],[-14,0],[0,12],[26,4],[-26,4],[14,16],[-14,16],[40,8],[-40,8],[0,28]];
function stellungSuchen(u){   // nur Computer: Ist jedes Ziel in Reichweite verdeckt, sucht die Einheit den nächsten Platz mit freiem Schuss, sonst rückt sie vor
  if(!u.sperrG||u.sperrT<2||u.hasDest||u.engaged||schlachtZ<u.stelT)return false;u.stelT=schlachtZ+6;
  const T=naechster(u,false);if(!T)return false;const dx=T.cx-u.cx,dz=T.cz-u.cz,l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l;if(l<30)return false;
  const Z=U.filter(v=>v.side!==u.side&&!gone(v)&&v.sn>0&&!v.vers&&v.state!=='flieht');
  for(const[q0,v0]of _stO){const q=u.i&1?-q0:q0,x=u.cx+fz*q+fx*v0,z=u.cz-fx*q+fz*v0;if(Math.abs(x)>FELD_X-6||Math.abs(z)>FELD_Z-6||FLU&&Math.abs(z-flussZ(x))<FLHW+3||U.some(w=>w!==u&&w.side===u.side&&!gone(w)&&!w.engaged&&w.state!=='flieht'&&Math.hypot(w.cx-x,w.cz-z)<9))continue;
    if(Z.some(v=>{const d=Math.hypot(v.mx-x,v.mz-z);return d<u.fern.reich&&d>28&&!sichtStrahl(u,x,z,v);})){u.destX=x;u.destZ=z;u.hasDest=true;u.atkT=-1;u.run=false;zaehler.stellung=(zaehler.stellung||0)+1;return true;}}
  return false;
}
function fernZiel(u){   // Ziel-Einheit u.fZ : befohlene, sonst nächste in Reichweite
  const F=u.def.fern||u.def.muske;u.fZ=-1;
  if(!F||u.mun<=0||gone(u)||u.state==='flieht'||u.engaged){u.sperrG='';return;}if(LAU&&LAU.an&&u.side===0)return;   // auf der Lauer schießt niemand
  const R=Math.min(F.reich+3+(u.turm&&u.turm.oben?TURM_REICH:0),WSICHT);let gr='';
  if(u.fBef>=0){const T=U[u.fBef];if(T.side!==u.side&&!gone(T)&&T.sn>0&&!T.vers){if(Math.hypot(T.mx-u.mx,T.mz-u.mz)<=R){const g=sicht(u,T);if(!g){u.fZ=u.fBef;sperre(u,'');return;}gr=g;}}else u.fBef=-1;}
  let bw=R;
  for(const v of U){if(v.side===u.side||gone(v)||v.sn<=0||v.vers)continue;if(!imBogen(u,v))continue;
    if(BU&&u.art&&u.side===WA.seite&&!v.art&&SW.sicher(v.cx,v.cz))continue;   // die Geschütze der Burg lassen, wer hinter der Linie „Schussweite der Burg“ steht
    if(BU&&!u.art&&u.side===WA.seite&&v.art&&SW.sicher(v.cx,v.cz))continue;   // ebenso die Schützen: die Bedienung reichte sonst einen Schritt über die Linie und verlor Männer, ehe ein Befehl kam
    const d=Math.hypot(v.mx-u.mx,v.mz-u.mz)/(1+Math.max(-.12,Math.min(.25,(u.hoehe-v.hoehe)*.02))),w=(KIS[u.side]&&v.ant?d*(formW(v).ziel||1):d)*(BU&&u.side===WA.seite&&v.wA&&v.wA.graben&&!v.wA.graben.voll?NIEDER.ziel:1);if(d<R&&w<bw){const g=sicht(u,v);if(g){if(!gr)gr=g;continue;}bw=w;u.fZ=v.i;}}   // von oben weiter (22.12.)
  sperre(u,u.fZ<0&&!u.wZ?gr:'');
}
function artSchuetze(u,i){   // Geschütz: nur der erste lebende, nicht fliehende Mann der Bedienung schießt
  const c=u.art.crew,b=((sSlot[i]/c)|0)*c;
  for(let k=0;k<c;k++){const id=u.occ[b+k];if(id>=0&&sSt[id]<=S_KAMPF)return id===i;}
  return false;
}
function wurfStart(i,u){
  const F=feuerArt(u)||salveF(u),T=U[u.fZ];
  if(sVX[i]*sVX[i]+sVZ[i]*sVZ[i]>.25){sCool[i]=.3;return;}   // nur im Stehen
  if(u.wZ){const l_=(Math.random()-.5)*5,tx=qx(u.wZ,-1.2,l_),tz=qz(u.wZ,-1.2,l_);if(Math.hypot(tx-sX[i],tz-sZ[i])>F.reich){sCool[i]=.6;return;}
    sAX[i]=tx;sAZ[i]=tz;sTgt[i]=-1;const dur=setClip(i,C[F.clip],F.feuer?1:sJit[i],true);sAct[i]=A_WURF;sAT[i]=0;sDur[i]=dur;sHitT[i]=dur*F.wurfT;sPh[i]=0;sPer[i]=(F.nachl[0]+Math.random()*(F.nachl[1]-F.nachl[0]))*ZK;artSchuss(u,i,dur*F.wurfT);return;}
  let j=-1;for(let k=0;k<6;k++){const id=T.occ[(Math.random()*T.np)|0];if(id>=0&&sSt[id]<=S_FLIEH){j=id;break;}}   // Zielpunkt: eine zufällige Figur der Zieleinheit
  let tx,tz;if(j>=0){tx=sX[j];tz=sZ[j];}else{tx=T.mx;tz=T.mz;}
  const dx=tx-sX[i],dz=tz-sZ[i],d=Math.hypot(dx,dz);
  const oben=FWK&&FWK.tY[i]>1.5;   // Turm (31.12.): nur wer oben steht, schießt weiter und über den Wall
  if(d>F.reich+(oben?TURM_REICH:0)||d>WSICHT||d<3||u.turm&&!oben&&FLACH[F.typ]&&FWK.aktiv&&FWK.sichtSperre(sX[i],sZ[i],tx,tz)){sCool[i]=.4+Math.random()*.4;return;}
  if(j>=0){const tf=fpFlug(d,F);tx+=sVX[j]*tf;tz+=sVZ[j]*tf;}   // Vorhalt
  /* Niederhalten dämpft nur (31.12., Moritz: kein totaler Schutz): die meisten ducken sich, schießen seltener und unsicherer, einzelne wagen sich vor wie sonst */
  const zag=WA&&u.wehr&&u.side===WA.seite&&u.beschuss>0&&!(BU&&Math.random()<NIEDER.mutig);
  if(zag&&BU){tx+=(Math.random()-.5)*NIEDER.streu;tz+=(Math.random()-.5)*NIEDER.streu;}
  sAX[i]=tx;sAZ[i]=tz;sTgt[i]=-1;
  const dur=setClip(i,C[F.clip],F.feuer?1:sJit[i],true);   // Feuerpfeile: im Gleichtakt, als Salve
  sAct[i]=A_WURF;sAT[i]=0;sDur[i]=dur;sHitT[i]=dur*F.wurfT;sPh[i]=0;
  sPer[i]=(F.nachl[0]+Math.random()*(F.nachl[1]-F.nachl[0]))*ZK*(u.art&&u.art.geraet==='blide'?1.35:1)*(zag?BU?NIEDER.nachl:2:1)*(u.vkN||1);artSchuss(u,i,sHitT[i]);   // wer selbst unter Beschuss steht, schießt seltener
}
function artSchuss(u,i,in_){   // Gerät und Helfer wissen vorher, wann der Schuss fällt
  if(!u.art||!u.gun)return;const g=(sSlot[i]/u.art.crew)|0,q=u.gun[g];if(!q)return;q.tS=spielzeit+in_;q.dauer=Math.max(5,sPer[i]*.92);
  if(u.art.kan)for(let k=1;k<u.art.crew;k++){const id=u.occ[g*u.art.crew+k];if(id>=0&&sSt[id]===S_FORM&&sAct[id]===A_NIX&&!sMov[id]){const d=setClip(id,C.ohren,.8,true);sGest[id]=d;}}   // Hände an die Ohren
}
function abwurf(i){   // Geschoss startet: ballistische Bahn, Streuung wächst mit der Entfernung
  const u=U[sUnit[i]],F=feuerArt(u);if(!F||sAmmo[i]<=0)return;
  sAmmo[i]--;
  const k=F.typ==='stein'||F.typ==='brocken'?1:0,q=k*GN+gHead[k];gHead[k]=(gHead[k]+1)%GN;gNa[q]=F.naft?1:0;gFT[q]=F;if(!k)gFp[q]=F.feuer?1:0;gSk[q]=F.naft?1.15:F.typ==='brocken'?u.art&&u.art.geraet==='blide'?4.2:2.6:F.typ==='pfeil'?.55:F.typ==='bolzen'?1.6:F.typ==='kugel'?.001:F.typ==='kanone'?.12:F.axt?.52:1;
  if(gA[q]===1)G.fliegend--;
  const aq=u.art&&u.art.geraet&&u.gun&&u.gun[(sSlot[i]/u.art.crew)|0],am=aq&&ARTG.mund(u.art.geraet),fx=Math.sin(aq?u.f:sR[i]),fz=Math.cos(aq?u.f:sR[i]),ox=aq?aq.x+fx*am[0]:sX[i]+fx*.35,oz=aq?aq.z+fz*am[0]:sZ[i]+fz*.35,oy=aq?H(aq.x,aq.z)+am[1]:H(sX[i],sZ[i])+(WA?sWY[i]:0)+1.65+(sRt[i]?.75:0);
  const d=Math.hypot(sAX[i]-ox,sAZ[i]-oz),blei=F.typ==='kugel'||F.typ==='kanone',T=Math.max(blei?.08:.35,fpFlug(d,F));if(!k)gGl[q]=0;if(blei){pulver(ox,oy,oz,fx,fz,F.typ==='kanone');if(FEU&&F.typ==='kugel')FEU.zuend(ox+fx*3,oz+fz*3,.0006);}   // glimmende Pfropfen
  const blind=WA&&u.art&&F.typ==='brocken'&&!u.wZ&&u.fZ>=0&&!U[u.fZ].wehr&&(BU?BU.trennt(u.mx,u.mz,U[u.fZ].mx,U[u.fZ].mz):wandD(u.mz,u.mx)*wandD(U[u.fZ].mz,U[u.fZ].mx)<0),   // Wurf über die Mauer auf Männer, die niemand sieht: geschätzt, nicht gezielt (28.12.)
    sg=(STREU0+STREU1*d)*(F.nah?Math.max(.6,Math.min(1.9,d/F.nah)):1)*(F.streu||1)*(blind?BLIND:1),a=Math.random()*TAU,r=sg*Math.sqrt(Math.random());
  const tx=sAX[i]+Math.cos(a)*r,tz=sAZ[i]+Math.sin(a)*r,ty=H(tx,tz)+.9+(WA&&u.wZ&&u.wZ===WA.towQ?WA.h*.6:WA&&u.fZ>=0&&U[u.fZ].wehr?BU?U[u.fZ].wehr.oben-H(tx,tz):WA.h:0);
  const o3=q*3;gO[o3]=ox;gO[o3+1]=oy;gO[o3+2]=oz;
  gV[o3]=(tx-ox)/T;gV[o3+1]=(ty-oy)/T+.5*GRAV*T;gV[o3+2]=(tz-oz)/T;
  gT[q]=0;gL[q]=T;gA[q]=1;gTX[q]=tx;gTZ[q]=tz;gSX[q]=sX[i];gSZ[q]=sZ[i];gS[q]=sSide[i];gUq[q]=sUnit[i];gUz[q]=u.fZ>=0?u.fZ:255;
  if(u.fZ>=0){const V=U[u.fZ];V.beschuss=Math.max(V.beschuss,T+.8);}
  G.gesamt++;G.fliegend++;if(k)G.steine++;else if(F.typ==='pfeil')G.pfeile=(G.pfeile||0)+1;else G.speere++;
  u.schiessT=1.3;ereignis(k?'schleuder':F.typ==='pfeil'?'pfeil':F.typ==='kugel'?'muskete':F.typ==='kanone'?'kanone':u.art?'katapult':'wurf',sX[i],sZ[i]);
}
function durchTreffer(j,nx,nz,u0,F){   // zweiter Mann in der Schusslinie hinter j (R6)
  let b=-1,bd=9;const cx=((sX[j]-GX0)/ZELLE)|0,cz=((sZ[j]-GZ0)/ZELLE)|0;
  for(let gz=Math.max(0,cz-1);gz<=Math.min(GH-1,cz+1);gz++)for(let gx=Math.max(0,cx-1);gx<=Math.min(GW-1,cx+1);gx++)
    for(let m=cHead[gz*GW+gx];m>=0;m=sNext[m]){
      if(m===j||sSide[m]!==sSide[j]||sSt[m]>S_FLIEH)continue;
      const dx=sX[m]-sX[j],dz=sZ[m]-sZ[j],al=dx*nx+dz*nz,qu=Math.abs(dx*nz-dz*nx);if(al<.3||al>3.2||qu>.7)continue;
      if(al<bd){bd=al;b=m;}}
  if(b<0)return;
  const Ud=U[sUnit[b]];sHP[b]-=F.schaden*WFERN*.7;G.treffer++;zaehler.fernTreffer++;ereignis('treffer_fern',sX[b],sZ[b]);spritzer(sX[b],sZ[b],nx,nz,3);
  if(F.moral)Ud.morale-=F.moral*altPanzer(Ud);
  if(sHP[b]<=0)sterbeDir(b,-nx,-nz,u0,1);
}
const gFT=[];   // Geschosse der Mauertürme bringen ihre eigene Art mit
function turmSchuss(t,F,u0,v){   // Turm bei t.x schießt auf Einheit v; Zurechnung an die Verteidiger u0
  let j=-1;for(let k=0;k<6;k++){const id=v.occ[(Math.random()*v.np)|0];if(id>=0&&sSt[id]<=S_FLIEH){j=id;break;}}if(j<0)return;
  const k=F.typ==='brocken'?1:0,q=k*GN+gHead[k];gHead[k]=(gHead[k]+1)%GN;if(gA[q]===1)G.fliegend--;gFT[q]=F;gNa[q]=0;if(!k)gFp[q]=0;gSk[q]=F.typ==='brocken'?2.6:F.typ==='pfeil'?.55:F.typ==='bolzen'?1.6:.12;
  const ox=RI?qx(t.q,t.d||-2.6,-RI.seg/2):t.x+(Math.random()-.5)*2.4,oz=RI?qz(t.q,t.d||-2.6,-RI.seg/2):wandZ(t.d||-2.6),oy=H(t.x,RI?t.q.z:wandZ(0))+(t.h!=null?t.h:WA.h)+(t.h!=null?1.5:t.d?1.5:WA.nz?.6:4.6),d=Math.hypot(sX[j]-ox,sZ[j]-oz),T=Math.max(F.typ==='kanone'?.08:.35,d/F.v),r=(STREU0+STREU1*d)*(F.streu||1)*Math.sqrt(Math.random()),a=Math.random()*TAU,tx=sX[j]+sVX[j]*T+Math.cos(a)*r,tz=sZ[j]+sVZ[j]*T+Math.sin(a)*r,ty=H(tx,tz)+.9,o3=q*3;
  gO[o3]=ox;gO[o3+1]=oy;gO[o3+2]=oz;gV[o3]=(tx-ox)/T;gV[o3+1]=(ty-oy)/T+.5*GRAV*T;gV[o3+2]=(tz-oz)/T;gT[q]=0;gL[q]=T;gA[q]=1;gTX[q]=tx;gTZ[q]=tz;gSX[q]=ox;gSZ[q]=oz;gS[q]=WA.seite;gUq[q]=u0.i;gUz[q]=v.i;v.beschuss=Math.max(v.beschuss||0,T+.8);G.gesamt++;G.fliegend++;
  if(F.typ==='kanone')pulver(ox,oy,oz,0,-WA.s,true);ereignis(F.typ==='pfeil'?'pfeil':F.typ==='kanone'?'kanone':'katapult',ox,oz);
}
function festungTick(dt,ab){   // Türme schießen, solange jemand die Stadt verteidigt; Pfähle treffen Reiter, Feuer trifft, was an der Mauer steht (24.12.)
  const fe=WA.fest;if(!ab.length)return;const feind=U.filter(v=>v.side===angr()&&!gone(v)&&v.state!=='wartet'&&!v.ank);
  const tb=!fe.turm&&!WA.nz;   // v420: auch einfache Steintürme sind besetzt, aber dünn
  if(fe.turm==='schuetzen'||fe.turm==='geschuetz'||tb)for(const t of WA.TU){t.z-=dt;if(t.z>0)continue;const F=fe.turm==='schuetzen'||tb?ECHT_FERN.pfeil:GEL.mauer.ep>=3?ECHT_FERN.kanone:ECHT_FERN.bolzen,re=fe.turm==='schuetzen'?78:tb?62:170;let b=null,bd=re;for(const v of feind){const dd=wandD(v.cz,v.cx);if(dd>-1.5)continue;const d=(RI?Math.hypot(v.cx-t.x,v.cz-t.q.z):Math.hypot(v.cx-t.x,dd))-(fe.turm==='geschuetz'&&(v.art||v.ele)?60:0);if(d<bd){bd=d;b=v;}}
    if(!b){t.z=1.2;continue;}t.z=tb?5+Math.random()*2.5:fe.turm==='schuetzen'?(3.2+Math.random()*1.4)*(RI?2.1:1):F.typ==='kanone'?17+Math.random()*6:11+Math.random()*4;for(let k=0;k<(fe.turm==='schuetzen'?2:1);k++)turmSchuss(t,F,ab[0],b);}
  const bsch=Math.max(0,Math.min(1,+GEL.mauer.schaden||0));   // 25.12.: beschossene Bastionen verlieren Geschütze (ab halber Zerstörung eins, ab 80 % beide) und laden langsamer nach
  for(const t of WA.BA){t.z-=dt;if(t.z>0||!ab.length||bsch>=.8||bsch>=.5&&t===WA.BA[0])continue;let b=null,bd=150;for(const v of feind){const dd=wandD(v.cz,v.cx);if(dd>-6)continue;const d=RI?Math.hypot(v.cx-t.x,v.cz-t.zz):Math.hypot(v.cx-t.x,dd-t.d);if(d<bd){bd=d;b=v;}}if(!b){t.z=2;continue;}t.z=(13+Math.random()*5)*(1+bsch*1.2)*Math.max(1,WA.BA.length/2.5);turmSchuss(t,ECHT_FERN.kanone,ab[0],b);}   // Geschütze auf den Bastionen (v372), 28.12. schneller (vorher 22-30 s): Die Musketiere der Stadt schießen nicht mehr durch Mauern und Häuser; gemessen siegt der Angreifer damit so oft wie zuvor
  WA.feT=(WA.feT||0)-dt;if(WA.feT>0)return;WA.feT=1;const treff=(v,n,w,m)=>{for(let k=0,c=0;k<n*4&&c<n;k++){const id=v.occ[(Math.random()*v.np)|0];if(id<0||sSt[id]>S_KAMPF)continue;c++;sHP[id]-=w;spritzer(sX[id],sZ[id],0,-WA.s,3);ereignis('treffer_fern',sX[id],sZ[id]);if(sHP[id]<=0)sterbeDir(id,0,WA.s,ab[0]||v,1);}v.morale-=m;};
  for(const v of feind){const d=wandD(v.cz,v.cx),s_=RI?RI.torN():v.cx;
    if(fe.graben==='pfahl'&&d>-15&&d<-7&&Math.abs(s_)>6&&v.curSpeed>.4)treff(v,v.def.reit?2:1,v.def.reit?1.4:.5,v.def.reit?1.6:.3);
    if(fe.turm==='feuer'&&d>-11&&d<-1&&Math.random()<.34){treff(v,2,1.3,1.4);for(let k=0;k<5;k++)staub(v.cx+(Math.random()-.5)*7,RI?v.cz+(Math.random()-.5)*4:wandZ(-3-Math.random()*2.5),1,.9,.55);if(WA.towU===v&&Math.random()<.16){WA.towU=null;WA.tow=false;v.wA=null;hinweis(v.side===0?'Der Belagerungsturm brennt!':'Der feindliche Belagerungsturm brennt!');}}
    if(fe.tor==='torburg'&&Math.abs(s_)<8&&d>-10&&d<9&&Math.random()<.5)treff(v,2,1.0,.8);}
}
/* Steinbrocken und Vollkugeln (27.12., Moritz: „Das müsste doch richtig Löcher in die Formation reißen“): Einschlagkreis r, danach eine Schneise von l Metern in Flugrichtung,
   b Meter breit nach jeder Seite. Jeder Körper nimmt Wucht heraus. Wer überlebt, taumelt nach außen. Männer auf der Mauer trifft weiter der Einzeltreffer. */
const WUCHT={blide:[1.55,5.5,.75,1.5,.93],onager:[1.0,3.5,.6,1.15,.9],kanone:[.6,9,.6,1.25,.94]};   // dazu: Schadensfaktor, Restwucht je getroffenem Mann (28.12., gemessen mit balance_mess.js)
function wuchtTreffer(q,F,u0){
  const tx=gTX[q],tz=gTZ[q],side=gS[q],bl=F.typ==='brocken'&&u0.art&&u0.art.geraet==='blide',[R,L,B,DM,RE]=WUCHT[F.typ==='kanone'?'kanone':bl?'blide':'onager'],vx=gV[q*3],vz=gV[q*3+2],vl=Math.hypot(vx,vz)+1e-6,nx=vx/vl,nz=vz/vl,M=[],w=Math.max(R,L)+1;
  const x0=Math.max(0,((tx-w-GX0)/ZELLE)|0),x1=Math.min(GW-1,((tx+w-GX0)/ZELLE)|0),z0=Math.max(0,((tz-w-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((tz+w-GZ0)/ZELLE)|0);
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
    if(sSide[j]===side||sSt[j]>S_FLIEH||U[sUnit[j]].wehr)continue;
    const dx=sX[j]-tx,dz=sZ[j]-tz,d=Math.hypot(dx,dz),al=dx*nx+dz*nz,qu=dx*nz-dz*nx,rj=sRad[j]>1?1:0;
    const k=d<R+rj?1.15-.45*d/R:al>0&&al<L&&Math.abs(qu)<B+rj?.95-.45*al/L:0;if(k<=0||WA&&wandTrennt(tx,tz,sX[j],sZ[j]))continue;M.push([d,j,k,qu]);}
  if(!M.length)return 0;M.sort((a,b)=>a[0]-b[0]);let e=1,n=0;const Ud0=U[sUnit[M[0][1]]];
  for(const[,j,k,qu]of M){if(e<.3)break;const Ud=U[sUnit[j]];sHP[j]-=F.schaden*DM*WFERN*k*e*(Ud.fa==='karree'?KARREE.kugel:1)*(Ud.def.ele?1.5:1)*(Math.random()<.2?.4:1);e*=Ud.def.ele?.4:Ud.def.reit?RE-.12:Ud.fa==='karree'?.99:RE;n++;G.treffer++;zaehler.fernTreffer++;
    if(n<5){ereignis('treffer_fern',sX[j],sZ[j]);spritzer(sX[j],sZ[j],nx,nz,3);}if(n<4)blutFleck(sX[j]+nx*.4,sZ[j]+nz*.4,.6);
    if(sHP[j]<=0){sterbeDir(j,-nx,-nz,u0,1);continue;}
    if(sSt[j]===S_FLIEH)continue;
    if(sRad[j]>1){sHurt[j]+=1;Ud.morale-=.3;if(pT[j]<=0&&Math.random()<.4)pferdZuck(j,Math.random()<.5?P_TREFF2:P_TREFF,.8);continue;}
    const dur=setClip(j,C.treffer,sJit[j],true);if(sRt[j]&&pT[j]<=0)pferdZuck(j,Math.random()<.45?P_TREFF2:P_TREFF,.6);if(sAct[j]===A_SCHLAG)sCool[j]=.3;
    sAct[j]=A_TREFFER;sActT[j]=dur;sFace[j]=-1;sKX[j]=sKZ[j]=0;const s_=qu<0?-1:1;sVX[j]+=nx*.9+nz*s_*1.5;sVZ[j]+=nz*.9-nx*s_*1.5;}
  if(F.moral)Ud0.morale-=F.moral*Math.min(2.5,1+.3*(n-1));
  if(F.typ==='kanone'){krater(tx,tz,1.7+Math.random()*.7);erde(tx,H(tx,tz),tz,9,.9);}else{krater(tx,tz,bl?1.9+Math.random()*.5:1.1+Math.random()*.4);erde(tx,H(tx,tz),tz,bl?14:7,bl?1:.7);staub(tx,tz,bl?6:3,bl?1.6:1,.45);if(bl)staub(tx+nx*3,tz+nz*3,3,1.1,.35);ereignis('aufprall',tx,tz);}
  G.wucht=(G.wucht||0)+1;G.wuchtMann=(G.wuchtMann||0)+n;return n;
}
/* ---- Vollkugeln prallen auf festem Boden ab und fliegen flach weiter (28.12.): höchstens zweimal, jedes Mal kürzer und schwächer; jeder getroffene Mann kostet Schwung. Nicht bei Regen oder Schnee,
   nicht im Wald, nicht durch Mauern und Häuser, nicht einen Hang hinauf. ---- */
const WALD_DECK=.4,WALD_SCHWER=.25,ROLL=[null,null];
function abprall(q,F,n,wd){
  const st=F.roll||0;if(st>1||NASS||WET==='schnee'||GKL==='schnee'||wd>.3)return;
  const e=(1-.09*n)*(.7+Math.random()*.6);if(e<.45)return;
  const o3=q*3,l=Math.hypot(gV[o3],gV[o3+2])+1e-6,a=Math.atan2(gV[o3],gV[o3+2])+(Math.random()-.5)*.12,nx=Math.sin(a),nz=Math.cos(a),x=gTX[q],z=gTZ[q],w=(st?15:26)*e,tx=x+nx*w,tz=z+nz*w,y=H(x,z)+.15;
  if(Math.abs(tx)>FELD_X||Math.abs(tz)>FELD_Z||H(x+nx*w*.5,z+nz*w*.5)>y+1.5||H(tx,tz)>y+2||WA&&(wandTrennt(x,z,tx,tz)||RI&&RI.haus(tx,tz,0)>.2)||FLU&&Math.abs(tz-flussZ(tx))<FLHW)return;
  if(!ROLL[st]){const K=ECHT_FERN.kanone;ROLL[st]=Object.assign({},K,{roll:st+1,schaden:K.schaden*(st?.4:.65),moral:K.moral*(st?.3:.6)});}
  const p=gHead[1];gHead[1]=(p+1)%GN;const m=GN+p;if(gA[m]===1)G.fliegend--;const T=w/Math.max(30,l*(st?.35:.5)),m3=m*3;
  gFT[m]=ROLL[st];gNa[m]=0;gSk[m]=.12;gO[m3]=x;gO[m3+1]=y;gO[m3+2]=z;gV[m3]=(tx-x)/T;gV[m3+1]=(H(tx,tz)+.3-y)/T+.5*GRAV*T;gV[m3+2]=(tz-z)/T;
  gT[m]=0;gL[m]=T;gA[m]=1;gTX[m]=tx;gTZ[m]=tz;gSX[m]=gSX[q];gSZ[m]=gSZ[q];gS[m]=gS[q];gUq[m]=gUq[q];gUz[m]=gUz[q];G.fliegend++;G.abprall=(G.abprall||0)+1;
}
function geschossAufprall(q){
  const tx=gTX[q],tz=gTZ[q],side=gS[q],k=q>=GN?1:0,u0=U[gUq[q]],F=gFT[q]||u0.def.fern||u0.def.muske||salveF(u0);
  gA[q]=0;G.fliegend--;gFT[q]=null;
  if(gNa[q])brandFleck(tx,tz);
  if(FWK&&FWK.aktiv){if(gNa[q])FWK.hitze(tx,tz,.6);if(F.typ==='kanone'||F.typ==='brocken'){FWK.schaden(tx,tz,F.typ==='kanone'?70:55);FWK.hitze(tx,tz,.12);}}
  if(!k&&gFp[q])fpAufprall(tx,tz,side,u0);
  if(BU&&u0.art&&!F.roll&&side!==WA.seite){const a=u0.wZ;   // Burg: Geschütze treffen nur den befohlenen Abschnitt, nie die Sturmstelle
    if(a&&!a.stelle&&!a.offen&&Math.hypot(tx-a.x,tz-a.z)<Math.max(6,(a.lg||0)/2+1)){for(const v of U)if(v.wehr&&v.side!==side&&Math.hypot(v.cx-tx,v.cz-tz)<10)v.beschuss=Math.max(v.beschuss,3);mauerTreffer(tx,tz);wandSchaden(a,F.typ==='kanone'?8.5:F.typ==='brocken'?4.4:3.4);G.treffer++;ereignis('aufprall',tx,tz);return;}}
  if(WA&&!BU&&u0.art&&!F.roll&&side!==WA.seite&&(u0.wZ||Math.abs(wandD(tz,tx))<3.5)&&wandD(tz,tx)>-7&&wandD(tz,tx)<9&&(RI||Math.abs(tx)<60)){const a=wandAbschnitt(tx,tz);if(!a.offen){mauerTreffer(tx,tz);if(!a.bas)wandSchaden(a,F.typ==='kanone'?8.5:F.typ==='brocken'?(WA.holz?6.5:4.4):WA.holz?6:3.4);G.treffer++;ereignis('aufprall',tx,tz);return;}}
  const cx=((tx-GX0)/ZELLE)|0,cz=((tz-GZ0)/ZELLE)|0;let best=-1,bq=1;
  for(let gz=Math.max(0,cz-1);gz<=Math.min(GH-1,cz+1);gz++)for(let gx=Math.max(0,cx-1);gx<=Math.min(GW-1,cx+1);gx++)
    for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
      if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
      const dx=sX[j]-tx,dz=sZ[j]-tz,d2=dx*dx+dz*dz,q=d2/(sRad[j]>1?3.2:TREFF_R*TREFF_R);if(q<bq){bq=q;best=j;}   // Elefanten: größere Trefferfläche
    }
  if(best>=0&&WA&&WA.BT.length&&side===WA.seite&&Math.random()<.5&&WA.BT.some(b=>Math.abs(tx-b.x)<11&&Math.abs(tz-wandZ(b.d))<9)){staub(tx,tz,5,1.4,.5);erde(tx,H(tx,tz)+.8,tz,8,.8);best=-1;}   // Schanzkörbe fangen die Hälfte ab (v372)
  if(FEU&&!F.roll&&(F.typ==='kanone'||F.typ==='brocken'))FEU.zuend(tx,tz,F.typ==='kanone'?.05:.03);
  const wd=WF(tx,tz);if(best>=0&&!F.roll&&wd>.3&&Math.random()<wd*(F.typ==='kanone'||F.typ==='brocken'?WALD_SCHWER:WALD_DECK)){G.wald=(G.wald||0)+1;if(F.typ==='kanone'||F.typ==='brocken')staub(tx,tz,4,1.4,.4);best=-1;if(k)return;}   // Stamm und Geäst fangen es ab (28.12.)
  else if((F.typ==='brocken'||F.typ==='kanone')&&!(best>=0&&U[sUnit[best]].wehr)){const n=wuchtTreffer(q,F,u0);if(F.typ==='kanone')abprall(q,F,n,wd);if(n)return;}
  if(F.roll&&best<0){staub(tx,tz,3,1.1,.4);erde(tx,H(tx,tz),tz,4,.6);return;}
  if(best<0){   // Fehlschuss: Speere bleiben kurz im Boden stecken, Steine verschwinden
    G.verfehlt++;ereignis('verfehlt',tx,tz);
    if(F.typ==='kanone'){const dz=tz-gSZ[q];if(STADTWAND&&GEL.mauer.seite!==side&&Math.random()<.3&&mauerTreffer(gSX[q]+(tx-gSX[q])*Math.min(3,Math.abs((FELD_Z+30)-Math.abs(gSZ[q]))/Math.max(20,Math.abs(dz)))))return;   // zu weit: Kugel fliegt über das Feld in die Mauer
      krater(tx,tz,2.1+Math.random()*1.1);erde(tx,H(tx,tz),tz,12,1);staub(tx,tz,6,1.6,.5);return;}
    if(F.typ==='kugel'){staub(tx,tz,1,.45,.25);if(Math.random()<.4)erde(tx,H(tx,tz),tz,1,.35);return;}
    if(F.typ==='bolzen'){staub(tx,tz,2,.7,.35);erde(tx,H(tx,tz),tz,4,.55);krater(tx,tz,.8);}
    if(k===0){
      const t=gL[q],o3=q*3,vx=gV[o3],vy=gV[o3+1]-GRAV*t,vz=gV[o3+2],l=Math.hypot(vx,vy,vz)||1,dx=vx/l,dy=vy/l,dz=vz/l,gy=H(tx,tz);
      gO[o3]=tx-dx*.75;gO[o3+1]=gy-.1-dy*.75;gO[o3+2]=tz-dz*.75;gV[o3]=dx;gV[o3+1]=dy;gV[o3+2]=dz;gA[q]=2;gT[q]=7;
    }else staub(tx,tz,1,.6,.22);
    return;
  }
  const j=best,Ud=U[sUnit[j]],Kd=Ud.def;
  if(FWK&&FWK.tY[j]>1.5&&Math.random()<TURM_DECK){G.abgewehrt++;ereignis('abgewehrt',sX[j],sZ[j]);return;}   // Brüstung des Turms
  if(FWK&&FWK.aktiv&&Math.random()<FWK.deckung(sX[j],sZ[j],gSX[q],gSZ[q])*(F.typ==='kanone'||F.typ==='brocken'?.45:1)){G.abgewehrt++;ereignis('abgewehrt',sX[j],sZ[j]);return;}   // Feldwerk deckt
  if(WA&&F.typ!=='kanone'&&F.typ!=='brocken'&&(GER.schirm(Ud,j,gSX[q]-sX[j],gSZ[q]-sZ[j],!k&&gFp[q])||SZ&&SZ.faengt(Ud,j,gSX[q]-sX[j],gSZ[q]-sZ[j]))){G.abgewehrt++;ereignis('abgewehrt',sX[j],sZ[j]);return;}   // Schirme des Fülltrupps, Setzschilde
  if(WA&&Ud.wA&&!Ud.wA.k&&(BU||!Ud.hasDest)&&Ud.gr&&Ud.gr.art==='ram'&&!WA.nz&&F.typ!=='kanone'&&Math.random()<.45){G.abgewehrt++;ereignis('abgewehrt',sX[j],sZ[j]);return;}   // Schutzdach des Rammbocks vor dem Tor
  if(WA&&Ud.wehr&&F.typ!=='kanone'&&Math.random()<(BU?(Ud.beschuss>0?.82:.66):WA.fest.wall==='wehrgang'?.76:.5)){G.abgewehrt++;ereignis('abgewehrt',sX[j],sZ[j]);return;}   // Zinnen decken; an der Burg duckt sich, wer unter Beschuss steht
  const von=Math.abs(wrap(Math.atan2(gSX[q]-sX[j],gSZ[q]-sZ[j])-sR[j]));
  const FD=formW(Ud);
  if(Kd.schild>0&&von<SCHILD_WINKEL&&sSt[j]!==S_FLIEH&&sAct[j]!==A_TREFFER&&Math.random()<Math.min(.9,Kd.schild+(F.typ==='kanone'||F.typ==='brocken'?0:FD.schild||0))*(F.schildW||1)*(1-.3*Math.min(2,sSpk[j]))){   // Schild fängt es ab
    G.abgewehrt++;if(F.typ==='speer'&&sSpk[j]<9)sSpk[j]++;ereignis('abgewehrt',sX[j],sZ[j]);
    if(F.typ==='speer'&&Math.random()<.18){sHP[j]-=.9*FERN_FELD*WFERN;Ud.morale-=.3;if(sHP[j]<=0){const ex=sX[j]-gSX[q],ez=sZ[j]-gSZ[q],el=Math.hypot(ex,ez)+1e-6;G.treffer++;zaehler.fernTreffer++;sterbeDir(j,-ex/el,-ez/el,u0,1);return;}}   // der Speer geht durch den Schild
    if(sAct[j]===A_NIX){const dur=setClip(j,C.abwehr_schild,sJit[j],true);sAct[j]=A_REAKT;sActT[j]=dur;sFace[j]=-1;sKX[j]=sKZ[j]=0;}
    return;
  }
  const ex=sX[j]-gSX[q],ez=sZ[j]-gSZ[q],el=Math.hypot(ex,ez)+1e-6,nx=ex/el,nz=ez/el;
  if(F.durch&&Math.random()<.5)durchTreffer(j,nx,nz,u0,F);   // Bolzen schlägt durch: noch ein Mann dahinter
  const dmg=(u0.art?1:FERN_FELD)*F.schaden*(F.voll&&Math.random()<F.voll?2.4:1)*WFERN*((F.ungeschuetzt&&Kd.bloss)?F.ungeschuetzt:1)*(Kd.ele?1.5:1)*(F.typ==='kanone'||F.typ==='brocken'?1:(FD.fern||1)*altPanzer(Ud));   // Schildkröte: Schilde auch oben; Ring: dichtes Ziel
  sHP[j]-=dmg;G.treffer++;Ud.morale-=(formBeschuss(Ud,F,gSX[q],gSZ[q])-(F.moral||0)+rolleFern(F,Ud))*altPanzer(Ud);zaehler.fernTreffer++;stoss(j,nx,nz,F.typ==='kanone'||F.typ==='brocken'?.22:.11);sFat[j]=Math.min(1,sFat[j]+.01*WFATK);ereignis('treffer_fern',sX[j],sZ[j]);
  if(F.typ==='brocken'){krater(tx,tz,.9+Math.random()*.4);erde(tx,H(tx,tz),tz,5,.6);}
  if(F.typ==='kanone'){krater(tx,tz,1.7+Math.random()*.7);erde(tx,H(tx,tz),tz,7,.85);}
  spritzer(sX[j],sZ[j],nx,nz,3+(Math.random()*3|0));if(Math.random()<.5)blutFleck(sX[j]+nx*.4,sZ[j]+nz*.4,.5);
  if(F.moral)Ud.morale-=F.moral*altPanzer(Ud);
  if(sHP[j]<=0){sterbeDir(j,-nx,-nz,u0,1);return;}
  if(sSt[j]===S_FLIEH)return;
  if(sRad[j]>1){sHurt[j]+=1;Ud.morale-=.3;if(pT[j]<=0&&Math.random()<.3)pferdZuck(j,Math.random()<.5?P_TREFF2:P_TREFF,.8);return;}   // Elefant: zuckt, wird wild
  const dur=setClip(j,C.treffer,sJit[j],true);
  if(sRt[j]&&pT[j]<=0&&Math.random()<.4)pferdZuck(j,Math.random()<.45?P_TREFF2:P_TREFF,.6);
  if(sAct[j]===A_SCHLAG)sCool[j]=.3;
  sAct[j]=A_TREFFER;sActT[j]=dur;sFace[j]=-1;sKX[j]=sKZ[j]=0;sVX[j]+=nx*.9;sVZ[j]+=nz*.9;
}
function brandFleck(x,z){   // Naphthatopf zerplatzt: kurz Flammen, Funken und schwarzer Rauch aus den vorhandenen Teilchen
  const g=H(x,z);
  for(let k=0;k<7;k++)tl(KLEIN,x+(Math.random()-.5)*1.1,g+.2+Math.random()*.6,z+(Math.random()-.5)*1.1,(Math.random()-.5)*.5,.5+Math.random()*.9,(Math.random()-.5)*.5,.35+Math.random()*.7,.55+Math.random()*.65,1,2,g-3);
  for(let k=0;k<6;k++)tl(KLEIN,x,g+.4,z,(Math.random()-.5)*3,1+Math.random()*2.5,(Math.random()-.5)*3,.4+Math.random()*.6,.07,1,5,g);
  for(let k=0;k<3;k++)tlWolke(x+(Math.random()-.5),g+.9+Math.random()*.6,z+(Math.random()-.5),(Math.random()-.5)*.5,.6+Math.random()*.6,(Math.random()-.5)*.5,2+Math.random()*1.5,.8+Math.random()*.5,.5,1);
}
function geschossSchritt(dt){
  for(let q=0;q<GN*2;q++){
    const a=gA[q];if(!a)continue;
    if(a===1&&gNa[q]){const t=gT[q],o=q*3,x=gO[o]+gV[o]*t,y=gO[o+1]+gV[o+1]*t-.5*GRAV*t*t,z=gO[o+2]+gV[o+2]*t;if(Math.random()<dt*6)tlWolke(x,y,z,0,.3,0,.9,.28,.4,1);}   // Rauchfahne der brennenden Lunte
    if(a===2){gT[q]-=dt;if(gT[q]<=0)gA[q]=0;continue;}
    gT[q]+=dt;if(q<GN&&gFp[q])fpSpur(q);if(gT[q]>=gL[q])geschossAufprall(q);
  }
}

