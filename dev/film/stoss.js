/* Zusammenstoss-Regie (läuft im Schlachtkern, ändert ihn nicht): die Kampfregeln stehen still, jede Figur wird selbst geführt.
   Gelände: Mitte M, Richtung der Berührungslinie L (im Bild schräg in die Tiefe), Normale N (Seite A kommt aus -N, Seite B aus +N).
   Alles in SPIELZEIT-Sekunden; Zeitlupe macht das Tempo der Einstellung. */
const STOSS=(()=>{
  let A=[],T=0,cfg=null,Z=null;
  const rnd=(a,b)=>a+(b-a)*Z(),wahl=(...a)=>a[Z()*a.length|0];
  const reiter=a=>!!sRt[a.id];
  const welt=(l,n,f)=>{f=f||cfg;return[f.M[0]+f.L[0]*l+f.N[0]*n,f.M[1]+f.L[1]*l+f.N[1]*n];};   // jede Figur darf ein eigenes Gelaende f haben
  /* Figur in ein anderes Gelaende umsetzen (z. B. von der Linie in die Stossrichtung der Reiter): Platz und Blick bleiben */
  function umsetzen(a,f){const i=a.id,x=sX[i]-f.M[0],z=sZ[i]-f.M[1];a.f=f;a.l=x*f.L[0]+z*f.L[1];a.n=x*f.N[0]+z*f.N[1];a.blick=1;a.dreh=sR[i]-Math.atan2(f.N[0],f.N[1]);}
  function clip(a,ci,sp,neu){if(a.ci===ci&&!neu){return;}a.ci=ci;a.dauer=setClip(a.id,ci,sp||sJit[a.id],true);a.seit=T;}
  function gang(a,ci,v){const c=KIT[sKit[a.id]].cl[ci],sp=Math.max(.4,v/(c.speed||1.4));a.ci=ci;setClip(a.id,ci,sp,a.neu);a.neu=false;}
  function pferd(a,p,sp,neu){if(a.pc===p&&!neu)return;a.pc=p;setClipP(a.id,p,sp||1,true);}
  function setze(a){const i=a.id,f=a.f||cfg,[x,z]=welt(a.l,a.n,f);sX[i]=x;sZ[i]=z;sR[i]=Math.atan2(f.N[0]*a.blick,f.N[1]*a.blick)+a.dreh;sVX[i]=f.N[0]*a.vn+f.L[0]*a.vl;sVZ[i]=f.N[1]*a.vn+f.L[1]*a.vl;sWY[i]=a.y||0;sNg[i]=a.neig;sZei[i]=a.schmutz;}
  /* Figuren aus den Einheiten ziehen: seite, zu Pferd oder zu Fuss */
  function vorrat(seite,ritt,passt){const L=[];for(const u of U){if(u.side!==seite||passt&&!passt(u.def))continue;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]!==S_WEG&&!!sRt[id]===!!ritt&&!(u.genId===id))L.push(id);}}
    for(let i=L.length-1;i>0;i--){const j=Z()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]];}return L;}
  function neu(id,o){const a=Object.assign({id,l:0,n:0,vn:0,vl:0,blick:1,dreh:0,neig:0,st:'lauf',t0:0,neu:true,schmutz:0},o);sSt[id]=S_FORM;sAct[id]=0;gOX[id]=gOZ[id]=0;A.push(a);return a;}
  function rest(){const da=new Set(A.map(a=>a.id));for(const u of U){if(u.flag){u.flag.visible=false;u.flag.userData.weg=1;}u.feindD=0;u.engaged=false;u.hasDest=false;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&!da.has(id))sSt[id]=S_WEG;}}
    for(const u of U){let x=0,z=0,k=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]!==S_WEG){x+=sX[id];z+=sZ[id];k++;}}if(k){u.cx=u.mx=u.destX=x/k;u.cz=u.mz=u.destZ=z/k;}}}
  /* Sturz: die weichen Stuerze des Spiels (in die Knie, zur Seite, rueckwaerts, ueber den Schild). Niemand hebt ab; Versatz nur beim Reiteraufprall (weit>1) */
  function weichFallen(id,z){const K=KIT[sKit[id]],o=id*12,c=K.clip[['g_fall_knie','g_fall_knie','g_fall_seite','g_fall_schild','g_fall_hinten'][z]];if(!c)return false;sAn[o]=c.row;sAn[o+1]=c.len;sAn[o+3]=1;sAn[o+8]=0;return true;}
  function stirb(a,von,weit){
    if(a.st==='tot')return;a.st='tot';a.vy=0;a.y=0;a.t0=T;sSt[a.id]=S_STIRBT;const ross=weit>1.02&&a.typ==='wehr';a.vn=von*(ross?Math.min(weit,1.7)*1.35:.25);a.vl=rnd(-.15,.15);a.neig=0;
    a.ci=-1;clip(a,C.sterben_knie,1,true);weichFallen(a.id,Z()*5|0);
    staubStoss(a.l,a.n,.5,a.f);}
  function staubStoss(l,n,k,f){const[x,z]=welt(l,n,f),y=H(x,z);for(let j=0;j<5;j++)tlWolke(x+rnd(-.6,.6),y+rnd(.05,.45),z+rnd(-.6,.6),rnd(-1.4,1.4),rnd(.4,1.9),rnd(-1.4,1.4),rnd(1.8,3.4),rnd(1,2.1)*k*cfg.staub,rnd(.36,.6),0);
    erde(x,y+.05,z,3,.55*k,0,0);}
  const flug=(a,h)=>{if(a.vy||a.y>0){a.vy-=9.81*h;a.y+=a.vy*h;if(a.y<=0){a.y=0;a.vy=0;}}};
  /* ---- Stille: Gefallene liegen (Sturz laeuft im Vorlauf ab), ein Pferd steht bei seinem Reiter ---- */
  function liegt(a){}
  function pferdLos(a){pferd(a,P_ST,1,true);}
  /* ---- Fusstruppen gegen Fusstruppen: beide stürmen ---- */
  let abst=.62;const schub=()=>cfg.schub?cfg.schub*Math.max(0,T-cfg.th-.35):0;   // nach dem Stoss draengt Seite A die Linie zurueck: kein stehendes Ende
  function fuss(a,h){
    const s=a.blick,tt=T-a.t0;
    if(a.st==='lauf'){
      const halt=-s*(a.halt),d=(halt-a.n)*s,v=a.v;
      if(d<=v*h){a.n=halt;a.vn=0;a.t0=T;
        if(a.held){cfg.treffer=cfg.treffer==null?T:cfg.treffer;if(a.held==='faellt'){stirb(a,-s,1.15);a.vl=.3*s;}else{a.st='kampf';clip(a,C.schild_stoss,1.1,true);staubStoss(a.l,a.n+s*.6,.8,a.f);}return;}
        if(a.r===1&&Z()<(cfg.fall1||0)){stirb(a,-s,rnd(.4,.9));return;}
        if(a.r===1&&Z()<.16){a.st='wanken';a.vn=-s*rnd(1.2,2.2);clip(a,C.stolpern,rnd(.9,1.2),true);return;}
        if(a.r===0){const q=a.rolle!=null?a.rolle:Z();if(q<(cfg.wurf||.33)){stirb(a,-s,a.rolle!=null?1.15:rnd(.45,1.15));return;}if(q<.66){a.st='wanken';a.vn=-s*rnd(2.8,4.4);clip(a,wahl(C.stolpern,C.treffer),rnd(.9,1.2),true);}else if(q<.85){a.st='kampf';clip(a,C.schild_stoss,rnd(1,1.25),true);}else{a.st='kampf';clip(a,cfg.hieb(),rnd(1,1.2),true);}
          staubStoss(a.l,a.n,1);cfg.treffer=cfg.treffer==null?T:cfg.treffer;}
        else{a.st='draengen';clip(a,C.draengen,rnd(.9,1.2),true);}}
      else{a.vn=s*v;a.n+=a.vn*h;gang(a,a.lauf,v);a.neig=.12;}
    }else if(a.st==='wanken'){a.n+=a.vn*h;a.vn*=Math.exp(-h*4.2);a.neig=-.18*Math.exp(-tt*2);
      if(tt>.8){a.st='zurueck';a.ci=-1;a.neu=true;}
    }else if(a.st==='zurueck'){const d=(-s*abst+schub()-a.n)*s;if(d<=.05){a.st='kampf';a.ci=-1;a.vn=0;}else{a.vn=s*1.6;a.n+=a.vn*h;gang(a,C.vorgehen,1.6);}
    }else if(a.st==='draengen'){
      // hinten nachrücken, solange vorn Platz ist
      let vorn=null;for(const b of A)if(b!==a&&b.blick===s&&b.st!=='tot'&&Math.abs(b.l-a.l)<.55&&(b.n-a.n)*s>0&&(!vorn||(b.n-vorn.n)*s<0))vorn=b;
      const ziel=vorn?vorn.n-s*(abst+.2):-s*abst+schub(),d=(ziel-a.n)*s;
      if(a.geht?d>.08:d>.4)a.geht=true;else a.geht=false;
      if(a.geht){a.vn=s*Math.min(1.5,.3+d*1.6);a.n+=a.vn*h;gang(a,C.vorgehen,Math.max(.6,Math.abs(a.vn)));}
      else{a.vn=0;
        if(a.ci===C.vorgehen||a.ci==null||T>(a.bis||0)){const g=Z()<.3?wahl(C.ueberkopf,C.bruell,C.waffe_heben):C.draengen;a.ci=-1;clip(a,g,1,true);a.bis=T+Math.max(.9,a.dauer||.9)*rnd(1,1.6);}}
      a.neig=.08;
    }else if(a.st==='kampf'){a.vn*=Math.exp(-h*6);a.neig=.06+.05*Math.sin(T*3+a.l*5);
      const d=(-s*(a.held?.45:abst)+schub()-a.n)*s;if(Math.abs(d)>.08){a.n+=Math.sign(d)*s*Math.min((cfg.schub?1.3:.6)*h,Math.abs(d));}
      if(T-a.seit>Math.max(.5,a.dauer||.8)){clip(a,Z()<.6?cfg.hieb():wahl(C.abwehr_schild,C.schild_stoss,C.kampf_bereit),rnd(.9,1.15),true);}
      if(!a.held&&T-a.t0>.45&&Z()<h*(cfg.sterbe||.11)*(cfg.schub&&s<0?1.6:1))stirb(a,-s,rnd(0,cfg.schub?.8:.4));
    }else{flug(a,h);a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*4.5);a.vl*=Math.exp(-h*4.5);if(T-a.t0>.4&&!a.liegt){a.liegt=true;staubStoss(a.l,a.n,.55,a.f);}}
  }
  function marsch(a,h){if(a.st==='steht'){a.vn=0;if(a.ci==null){clip(a,a.ruhe,1,true);}return;}
    a.vn=a.blick*a.v;a.n+=a.vn*h;if(sRt[a.id]){pferd(a,a.pgal,a.v/(KIT[sMk[a.id]].cl[a.pgal].speed||1.6));clip(a,C.reiten,1);reiterTakt(a.id,a.v/6);}else gang(a,a.lauf,a.v);}
  /* ---- Reiter (von -N nach +N) gegen stehende Speere / Linie ---- */
  function ross(a,h){
    const i=a.id,tt=T-a.t0;
    if(a.st==='lauf'){a.vn=a.v;a.n+=a.v*h;pferd(a,a.pgal,a.v/(KIT[sMk[i]].cl[a.pgal].speed||7));clip(a,C.lanze_gesenkt,1);reiterTakt(i,a.v/6);sRush[i]=0;sCh[i]=1;a.staubT=(a.staubT||0)+h;
      if(a.staubT>.06){a.staubT=0;const[x,z]=welt(a.l,a.n-1.2,a.f);staub(x,z,1,rnd(1,1.8),.28);if(Z()<.25)schwaden(x,z,2.4,.14);}
      if(a.n>=a.halt){a.t0=T;cfg.treffer=cfg.treffer==null?T:cfg.treffer;if(a.r===0)staubStoss(a.l,a.n+.8,1.3,a.f);
        if(a.r===0&&a.art<.26){a.st='sturz';a.vn*=.85;sSt[i]=S_STIRBT;pferd(a,Z()<.5?P_STERB:P_STERB2,1,true);schrecken(a);sSd[i]=Z()<.5?1:-1;a.ci=-1;clip(a,C.sterben_knie,1,true);weichFallen(i,2);}
        else if(a.r===0&&a.art<.6){a.st='steig';pferd(a,P_STEIG,rnd(.9,1.1),true);a.ci=-1;clip(a,wahl(C.treffer,C.schlag_a),1,true);}
        else if(a.r===0||cfg.durch){a.st='durch';}else{a.st='halt';}}
    }else if(a.st==='sturz'){a.n+=a.vn*h;a.vn=Math.max(0,a.vn-5.5*h);if(tt>.45&&!a.liegt){a.liegt=true;staubStoss(a.l,a.n,1.4,a.f);}
    }else if(a.st==='steig'){a.vn*=Math.exp(-h*9);a.n+=a.vn*h;if(tt>1.3){a.st=cfg.durch?'durch':'halt';if(cfg.durch)a.vn=2;}
    }else if(a.st==='durch'){a.vn=Math.max(cfg.vmin||1.4,a.vn*Math.exp(-h*(cfg.brems||1.3)));a.n+=a.vn*h;if(!(T<a.zuck))pferd(a,a.vn>3.5?a.pgal:P_TRAB,a.vn/(KIT[sMk[i]].cl[a.vn>3.5?a.pgal:P_TRAB].speed||3.5));reiterTakt(i,a.vn/6);
      if(T-a.seit>.7)clip(a,wahl(C.stoss_reiter,C.schlag_reiter),1,true);
    }else if(a.st==='halt'){
      let vorn=1e9;for(const b of A)if(b!==a&&sRt[b.id]&&Math.abs(b.l-a.l)<1.1&&b.n>a.n)vorn=Math.min(vorn,b.n);
      a.vn*=Math.exp(-h*3.5);if(vorn-a.n<2.6)a.vn=Math.min(a.vn,.2);a.n+=a.vn*h;const v=a.vn;pferd(a,v>3.5?a.pgal:v>.5?P_SCHR:P_ST,v>.5?v/(KIT[sMk[i]].cl[v>3.5?a.pgal:P_SCHR].speed||2):1);
      if(T-a.seit>.9)clip(a,wahl(C.stoss_reiter,C.schlag_reiter,C.lanze_gesenkt),1,true);}
  }
  /* stehende Linie, die den Ansturm empfängt (blick -1, schaut nach -N) */
  /* Zuschauer: wer nahe steht, aber nicht getroffen wird, duckt sich oder weicht aus */
  function schrecken(a){for(const b of A){if(b===a||b.typ!=='wehr'||b.st==='tot'||b.schreck)continue;const q=b.l-a.l,d=Math.hypot(q,(b.n-a.n)*.8);if(d<3.6){b.schreck=T+.04+d*.07+rnd(0,.1);b.sq=q>=0?1:-1;b.sd=d;}}}
  function wehr(a,h){
    const tt=T-a.t0;
    if(a.st!=='tot'&&a.schreck&&a.schreck>0&&T>=a.schreck){a.schreck=-1;a.duckt=T;a.ci=-1;const weg=a.sd<2.2;clip(a,weg?wahl(C.ausweichen,C.stolpern):C.ausweichen,rnd(.9,1.2),true);if(weg){a.vl=a.sq*rnd(.7,1.5);a.vn=rnd(.6,1.6);}}
    if(a.st!=='tot'&&a.duckt!=null){const q=T-a.duckt;a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*3);a.vl*=Math.exp(-h*3);a.neig=.42*Math.sin(Math.min(1,q/.9)*3.14159);
      if(q>.9){a.duckt=null;a.neig=0;a.ruhe=null;a.st='sticht';a.seit=-9;}else{for(const b of A){if(!sRt[b.id]||b.vn<1.2)continue;const d=a.n-b.n;if(d>-.4&&d<1.75&&Math.abs(b.l-a.l)<.6){gerammt(a,b);return;}}return;}}
    if(a.st==='steht'){a.vn=0;if(a.ruhe==null)a.ruhe=cfg.spiess?(a.r===0?C.sarissa_bereit:a.r<3?C.sarissa_schraeg:C.sarissa_hoch):a.r===0?cfg.stand:wahl(C.kampf_bereit,C.stehen_bereit);clip(a,a.ruhe,1);   // Haltung einmal waehlen (staendiger Wechsel sah durchsichtig aus)
      for(const b of A){if(!sRt[b.id]||b.vn<1.2)continue;const d=a.n-b.n;if(d>-.4&&d<1.75){const q=a.l-b.l,Q=Math.abs(q);if(Q<.68){gerammt(a,b);return;}if(Q<1.15&&!a.weg){a.weg=true;a.st='weicht';a.t0=T;a.vl=Math.sign(q||1)*rnd(1.4,2.6);a.vn=b.vn*.25;a.ci=-1;clip(a,C.stolpern,rnd(1,1.3),true);return;}}}
      for(const b of A)if(sRt[b.id]&&b.r===0&&Math.abs(b.l-a.l)<1.4&&a.n-b.n<3.2&&a.n-b.n>0&&!a.stoss){a.stoss=true;if(!cfg.spiess)clip(a,C.stoss_speer,rnd(1,1.3),true);else if(a.r===0)clip(a,C.sarissa_stoss,rnd(1,1.3),true);a.st='sticht';a.t0=T;}
    }else if(a.st==='sticht'){for(const b of A){if(!sRt[b.id]||b.vn<1.2)continue;const d=a.n-b.n;if(d>-.4&&d<1.75&&Math.abs(b.l-a.l)<.7){gerammt(a,b);return;}}
      if(T-a.seit>(a.dauer||.8))clip(a,cfg.spiess?(a.r===0?wahl(C.sarissa_stoss,C.sarissa_bereit):a.r<3?C.sarissa_schraeg:C.sarissa_hoch):wahl(C.stoss_speer,C.abwehr_schild,C.kampf_bereit),rnd(.9,1.2),true);
    }else if(a.st==='weicht'){a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*3);a.vl*=Math.exp(-h*3);if(tt>.7){a.st='sticht';a.seit=-9;}
    }else if(a.st==='tot'){if(a.flug){wurfbahn(a,h);return;}flug(a,h);a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*2.6);a.vl*=Math.exp(-h*3);if(tt>.45&&!a.liegt){a.liegt=true;staubStoss(a.l,a.n,.7);}}
  }
  /* kämpfende Linie (für die Flanke): steht im Gefecht, schlägt, schiebt */
  function linie(a,h){
    if(a.st==='tot'){flug(a,h);a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*3.2);a.vl*=Math.exp(-h*3.2);return;}
    if(T-a.seit>(a.dauer||.9)||a.ci==null){const vorn=a.r<1;clip(a,vorn?(Z()<.6?cfg.hieb():wahl(C.abwehr_schild,C.schild_stoss,C.kampf_bereit)):wahl(C.draengen,C.draengen,C.ueberkopf,C.kampf_bereit),rnd(.85,1.15),true);a.dauer=Math.max(.6,a.dauer||.9)*rnd(.9,1.6);}
  }

  /* ==== Prall (29.12., zweite Fassung): Koerper mit Masse und Schwung statt fester Haltelinie. Ursachen des alten, unechten Bildes (gemessen am Tagesfilm):
     alle hielten im selben Bild auf einer Linie, der Hieb begann erst nach der Beruehrung, niemand gab Schwung weiter, Treffer und Sturz hatten nichts miteinander zu tun.
     Jetzt: welliger Ansturm, Ausholen vor der Beruehrung (Treffer faellt auf den Stoss), der Schwaechere wird zurueckgetragen, Hintermaenner laufen auf und schieben, jeder Sturz folgt auf einen sichtbaren Hieb ==== */
  const RP=.76;
  function wende(a,b,h,k){const f=cfg,dl=b.l-a.l,dn=b.n-a.n,w=Math.atan2(f.L[0]*dl+f.N[0]*dn,f.L[1]*dl+f.N[1]*dn),z=Math.atan2(f.N[0]*a.blick,f.N[1]*a.blick);let d=w-z-a.dreh;d=Math.atan2(Math.sin(d),Math.cos(d));a.dreh+=Math.max(-1,Math.min(1,d))*Math.min(1,h*(k||5));}
  function faellt(a,von,wucht,art){   // von: Richtung (+1/-1 entlang n), wucht m/s; art 4 hinten, 2 Seite, 0 Knie, 3 ueber den Schild
    if(a.st==='tot')return;const v=von*wucht;stirb(a,von,.2);if(art==null&&Z()<.45){a.ci=-1;clip(a,wahl(C.sterben_dreh,C.sterben_vorn,C.sterben_knie,C.sterben_langsam,C.sterben_hinten),rnd(.95,1.2),true);}else weichFallen(a.id,art==null?(wucht>1.2?(Z()<.7?4:2):Z()*4|0):art);a.vn=v;a.vl=rnd(-.5,.5);
    const[x,z]=welt(a.l,a.n);if(typeof spritzer==='function'&&!cfg.sauber)spritzer(x,z,cfg.N[0]*von,cfg.N[1]*von,2);}
  /* Pferd trifft Mann: Stoss zweier Massen (Pferd mit Reiter 600 kg, Mann mit Waffen 85 kg, Stosszahl .25). q = seitlicher Versatz: mittig getroffen fliegt er nach vorn, am Rand zur Seite */
  const MP=600,MM=85,EZ=.25;
  function gerammt(a,b){
    const q=a.l-b.l,sn=Math.max(-.92,Math.min(.92,q/.8)),cs=Math.sqrt(1-sn*sn),v=Math.max(0,b.vn-a.vn)*cs,va=(1+EZ)*MP/(MP+MM)*v*rnd(.82,1);
    if(a.st==='tot')return;schrecken(a);stirb(a,1,.2);a.ci=-1;clip(a,va>3?C.sterben_wurf:wahl(C.sterben_dreh,C.sterben_vorn,C.sterben_hinten),rnd(1,1.25),true);
    a.vn=va*cs+b.vn*.05;a.vl=va*sn+rnd(-.5,.5);a.vy=.26*va+rnd(.4,1.5);a.y=.02;a.flug=true;b.vn-=MM/MP*va*cs*1.5;b.gebremst=T;b.neig=.12;
    const[x,z]=welt(a.l,a.n);if(typeof spritzer==='function')spritzer(x,z,cfg.N[0],cfg.N[1],3);staubStoss(a.l,a.n,.8);if(Z()<.35&&b.st==='durch'){pferd(b,P_TREFF2,1,true);b.zuck=T+.5;}
  }
  /* Fallende und Fliegende: Wurfbahn, dann Rutschen mit Reibung (.7 g); wer im Weg steht, wird mitgerissen und nimmt die Haelfte des Schwungs */
  function wurfbahn(a,h){
    const v=Math.hypot(a.vn,a.vl);
    if(a.y>0||a.vy>0){a.vy-=9.81*h;a.y+=a.vy*h;if(a.y<=0){a.y=0;a.vy=0;if(!a.liegt){a.liegt=true;staubStoss(a.l,a.n,.5+Math.min(1,v*.15));}}}
    else if(v>0){const n=Math.max(0,v-6.9*h)/v;a.vn*=n;a.vl*=n;}
    a.n+=a.vn*h;a.l+=a.vl*h;
    if(v>1.8)for(const b of A){if(b===a||b.st==='tot'||sRt[b.id]||b.st==='weicht')continue;const dl=b.l-a.l,dn=b.n-a.n;if(dl*dl+dn*dn>.42||dl*a.vl+dn*a.vn<0)continue;const w=v*.5;a.vn*=.5;a.vl*=.5;
      if(w>1.7){stirb(b,1,.2);weichFallen(b.id,wahl(0,2,3,4));b.vn=a.vn;b.vl=a.vl+rnd(-.4,.4);b.flug=true;b.y=0;b.vy=0;}else{b.st='weicht';b.t0=T;b.vn=a.vn;b.vl=a.vl;b.ci=-1;clip(b,C.stolpern,1.1,true);}break;}
  }
  /* Klinge oder Schaft steckt kurz: der Hieb bleibt einen Augenblick am Schild oder Koerper haengen, statt hindurchzulaufen */
  function takt(a,f){const o=a.id*12,ph=(spielzeit-sAn[o+2])*sAn[o+3];sAn[o+3]=f;sAn[o+2]=spielzeit-ph/f;}
  function haengt(a,d){if(a.los_)return;a.alt=sAn[a.id*12+3];takt(a,a.alt*.12);a.los_=T+d;a.ende+=d;}
  function wankt(a,von,v,ci){a.st='wanken';a.vn=von*v;a.t0=T;a.ziel=null;a.ci=-1;clip(a,ci==null?wahl(C.stolpern,C.stolpern2==null?C.stolpern:C.stolpern2,C.treffer):ci,rnd(.95,1.2),true);}
  function holtAus(a,b,ci,sp){a.st=a.st==='lauf'?'ansatz':'hieb';a.ziel=b;a.ci=-1;clip(a,ci,sp,true);a.trifft=T+a.dauer*.5;a.ende=T+a.dauer*.95;a.wirkt=false;}
  function prallSchritt(h){const D0=cfg.pike||0,D=a=>a.durch?0:D0;
    const F=[];for(const a of A)if(a.typ==='fuss'&&a.st!=='tot')F.push(a);
    const G=new Map(),key=l=>Math.floor(l+100);for(const a of F){const k=key(a.l);let g=G.get(k);if(!g)G.set(k,g=[]);g.push(a);}
    const nah=(a,f)=>{const k=key(a.l);for(let q=k-1;q<=k+1;q++){const g=G.get(q);if(g)for(const b of g)if(b!==a&&b.st!=='tot')f(b);}};
    for(const a of F){
      if(a.los_&&T>=a.los_){a.los_=0;takt(a,a.alt);}const s=a.blick;let fe=null,fd=1e9,fr=null,rd=1e9;
      nah(a,b=>{const vor=(b.n-a.n)*s,q=Math.abs(b.l-a.l);if(b.blick!==s){const d=Math.hypot(vor,q*1.3);if(vor>-.5&&d<fd){fd=d;fe=b;}}else if(vor>.05&&q<.55&&vor<rd){rd=vor;fr=b;}});
      a.fe=fe;a.fd=fd;a.fr=fr;a.rd=rd;
      if(a.st==='lauf'){
        let vz=a.v;if(fr&&rd<.75+Math.abs(a.vn)*.16)vz=Math.min(vz,Math.max(0,fr.vn*s)+Math.max(0,rd-.8)*2.5);   // nicht in den Vordermann laufen, aber knapp und mit Schwung
        if(cfg.spitzen&&fe&&!a.spitz&&fd<cfg.spitzen){a.spitz=true;a.dreh+=rnd(-.16,.16);if(Z()<(a.r<2?.26:.1)){a.vn*=.25;faellt(a,s,rnd(.2,.7),Z()<.6?0:3);continue;}a.v*=rnd(.5,.75);}
        a.vn+=(s*vz-a.vn)*Math.min(1,h*(Math.abs(vz)<Math.abs(a.vn)?7:4));a.neig=.10+.05*a.k;
        const zu=Math.max(.5,(a.vn-(fe?fe.vn:0))*s);
        if(fe&&(a.holt?fd<zu*.26+.7+D(a):fd<1.15+D(a))){holtAus(a,fe,Z()<cfg.schildW?C.schild_stoss:cfg.hieb(),a.holt?rnd(.95,1.1):1.15);sAn[a.id*12+2]-=.10;a.trifft-=.10;a.ende-=.10;a.neig=.2;}
        else if(Math.abs(a.vn)<1.3&&fr){a.st='masse';a.ci=-1;}
        else gang(a,a.lauf,Math.max(1.2,Math.abs(a.vn)));
      }else if(a.st==='ansatz'||a.st==='hieb'){
        const lauf=a.st==='ansatz';if(!lauf){const d=a.ziel&&a.ziel.st!=='tot'?a.fd:9;a.vn+=((d>1.05+D(a)?s*1.5:d<.7+D(a)?-s*.6:0)-a.vn)*Math.min(1,h*6);}
        if(a.ziel)wende(a,a.ziel,h,6);
        if(!a.wirkt&&T>=a.trifft){a.wirkt=true;const b=a.ziel;if(b&&b.st!=='tot'&&b.typ==='fuss'){const d=Math.hypot(b.n-a.n,b.l-a.l);if(d<1.75+D(a)*1.15){const r=Z(),von=s;haengt(a,r<cfg.toetet?.16:.09);
              const[x,z]=welt((a.l+b.l)/2,(a.n+b.n)/2);if(r<cfg.toetet&&!b.held)faellt(b,von,rnd(.7,1.9)*(lauf?1.25:1));else if(r<cfg.toetet+.34)wankt(b,von,rnd(1.1,2.4));else if(b.st!=='ansatz'){b.st='abwehr';b.t0=T;b.ci=-1;clip(b,wahl(C.abwehr_schild,C.parade),1,true);b.vn+=von*.8;}
              if(cfg.treffer==null)cfg.treffer=T;if(a.r===0&&lauf)tlWolke(x,H(x,z)+rnd(.1,.5),z,rnd(-.8,.8),rnd(.5,1.5),rnd(-.8,.8),rnd(2,3.4),rnd(.8,1.7)*cfg.staub,rnd(.24,.42),0);}}}
        if(T>=a.ende){a.st='kampf';a.t0=T;a.ruhe=rnd(.05,.55);a.ci=-1;}
      }else if(a.st==='wanken'){a.vn*=Math.exp(-h*2.6);a.neig=-.16*Math.exp(-(T-a.t0)*2);if(T-a.t0>.75){a.st='kampf';a.t0=T;a.ruhe=rnd(.1,.4);a.ci=-1;}
      }else if(a.st==='abwehr'){a.vn*=Math.exp(-h*6);if(a.fe)wende(a,a.fe,h);if(T-a.t0>.6){a.st='kampf';a.t0=T;a.ruhe=rnd(0,.2);a.ci=-1;}
      }else if(a.st==='masse'){   // Hintermaenner: aufschliessen, schieben, bruellen
        if(fe&&fd<1.5+D(a)){a.st='kampf';a.t0=T;a.ruhe=.05;a.ci=-1;continue;}
        const ziel=fr?Math.min(2.6,Math.max(0,(rd-.72)*3)):2.4;a.vn+=(s*ziel-a.vn)*Math.min(1,h*4);a.neig=.1;
        if(Math.abs(a.vn)>.55){a.bis=0;gang(a,Math.abs(a.vn)>1.9?a.lauf:C.vorgehen,Math.max(.7,Math.abs(a.vn)));}
        else if(!(T<a.bis)){a.ci=-1;clip(a,Z()<.34?wahl(C.waffe_heben||C.bruell,C.bruell,C.ueberkopf):C.draengen,rnd(.85,1.2),true);a.bis=T+a.dauer*rnd(.8,1.3);}
      }else if(a.st==='kampf'){
        if(!fe||fd>2.1+D(a)){a.vn+=(s*1.9-a.vn)*Math.min(1,h*4);if(!fe&&fr&&rd<1){a.st='masse';a.ci=-1;}else gang(a,C.vorgehen,Math.max(.8,Math.abs(a.vn)));}
        else{wende(a,fe,h);a.vn+=((fd>1.15+D(a)?s*1.4:fd<.72+D(a)?-s*.7:0)-a.vn)*Math.min(1,h*6);
          if(T-a.t0>a.ruhe)holtAus(a,fe,Z()<.8?cfg.hieb():C.schild_stoss,rnd(.95,1.2));else if(a.ci<0||a.ci==null)clip(a,C.kampf_bereit,1,true);}
        a.neig=.07;}
    }
    /* Koerper gegen Koerper */
    for(let i=0;i<F.length;i++){const a=F[i];if(a.st==='tot')continue;nah(a,b=>{if(b.id<=a.id||a.st==='tot')return;const dl=b.l-a.l,dn=b.n-a.n,feind=a.blick!==b.blick,R=feind?(D0&&!a.durch&&!b.durch&&Math.abs(dl)<.42?RP+D0*.75:RP):.56,d2=dl*dl+dn*dn;if(d2>=R*R)return;
        const d=Math.sqrt(d2)+1e-4,p=(R-d)*(feind?(R>1?.08:.42):.3),nl=dl/d,nn=dn/d;a.l-=nl*p*.8;b.l+=nl*p*.8;a.n-=nn*p;b.n+=nn*p;
        const vr=(a.vn-b.vn)*(dn>0?1:-1);if(vr<=.15)return;const ka=a.k*(a.st==='wanken'?.5:1),kb=b.k*(b.st==='wanken'?.5:1),v=(ka*a.vn+kb*b.vn)/(ka+kb);
        if(!feind){const hin=dn*a.blick>0?a:b;hin.vn+=(v-hin.vn)*.5;const vorn=hin===a?b:a;vorn.vn+=(v-vorn.vn)*.45;return;}
        a.vn+=(v-a.vn)*.9;b.vn+=(v-b.vn)*.9;
        if(vr>2.6&&!(a.hatte&&b.hatte)){a.hatte=b.hatte=true;if(cfg.treffer==null)cfg.treffer=T;const sw=ka*1<kb?a:b,st=sw===a?b:a,q=Z();staubStoss((a.l+b.l)/2,(a.n+b.n)/2,.7);
          if(sw.held){}else if(q<cfg.wirft){if(R>1){faellt(sw,st.blick,rnd(.1,.5),Z()<.6?0:3);}else faellt(sw,st.blick,rnd(1.4,2.6),Z()<.75?4:2);}else if(q<cfg.wirft+.45)wankt(sw,st.blick,rnd(1.6,2.8),C.stolpern);
          if(!st.held&&Z()<.09)faellt(st,st.blick,rnd(.8,1.5),3);}
      });}
    for(const a of F){if(a.st==='tot')continue;const m=5.2;a.vn=Math.max(-m,Math.min(m,a.vn));a.n+=a.vn*h;a.vl=0;}
  }
  /* ---- Schuetzen: stehen im Glied, Salve auf Zeit, Getroffene fallen kurz nach dem Mündungsfeuer ---- */
  function schuetze(a,h){
    if(a.st==='tot'){a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*4);a.vl*=Math.exp(-h*4);return;}
    if(a.fall&&T>=a.fall){
      for(const b of A){if(b===a||b.typ!=='schuetze'||b.st==='tot'||b.blick!==a.blick)continue;const q=Math.abs(b.l-a.l);
        if(q<1.25&&!(b.duck>T-.3)){b.duck=T+rnd(.06,.3);b.tief=rnd(.2,.5)*(q<.8?1:.6);b.zuckt=false;}
        if(q<.45&&b.r===a.r+1&&!a.ersetzt){a.ersetzt=true;b.auf=T+rnd(.4,.8);b.ziel_n=a.n+a.blick*.12;b.ziel_r=a.r;}}
      faellt(a,-a.blick,rnd(.4,1.6),Z()<.4?4:Z()*3|0);return;}
    if(a.duck&&T>=a.duck){if(!a.zuckt){a.zuckt=true;a.ci=-1;clip(a,Z()<.6?C.ausweichen:C.treffer,rnd(.8,1.15),true);}const q=(T-a.duck)/1.0;a.neig=a.tief*Math.sin(Math.min(1,q)*3.14159);if(q>=1){a.duck=0;a.neig=0;a.ci=null;a.ziel=0;}}
    if(a.auf&&T>=a.auf){const d=(a.ziel_n-a.n)*a.blick;if(d<=.05){a.auf=0;a.r=a.ziel_r;a.ci=null;a.ziel=0;a.neu=true;}else{a.vn=a.blick*1.25;a.n+=a.vn*h;gang(a,C.vorgehen,1.25);a.st='steht';return;}}
    if(a.st==='steht'){a.vn=0;if(a.ci==null&&!a.duck)clip(a,a.r<2?C.bogen:wahl(C.stehen_bereit,C.stehen,C.kampf_bereit),a.r<2?.001:rnd(.8,1.1),true);if(a.ci===C.bogen&&!a.ziel){a.ziel=1;sAn[a.id*12+2]=spielzeit-820;}   // im Anschlag verharren
      if(a.schuss&&T>=a.schuss){a.schuss=0;a.t0=T;a.st='rueck';a.ci=-1;clip(a,C.treffer,1.5,true);}
    }else if(a.st==='rueck'){if(T-a.t0>.3&&!a.laedt){a.laedt=true;a.ci=-1;clip(a,C.laden!=null?C.laden:C.stehen_bereit,1,true);}}
  }
  /* ==== Pikenblock: beide Haufen im Gleichschritt, alle Gesichter in genau einer Richtung. Die vorderen vier Glieder faellen die Pike waagrecht,
     das fuenfte schraeg, die hinteren tragen sie steil. Erst treffen die Spitzen, dann fallen Maenner, die Hinteren ruecken in die Luecke, beide druecken
     auf Pikenlaenge, einzelne Rondellschuetzen (Schwert und Rundschild) schluepfen unter den Spiessen durch. ==== */
  const haltb=T_=>{const c=cfg,x=(c.g0/2-c.v*T_)-c.reich/2;return c.reich/2+(x>.5?x:x>-.5?(x+.5)*(x+.5)/2:0);};   // halber Abstand der vordersten Glieder, weich gebremst
  const druck=(l,T_)=>{const k=Math.max(0,Math.min(1,(T_-cfg.th)/.8));return k*(cfg.schieb*(T_-cfg.th)+.22*Math.sin(l*.33+1.2)+.09*Math.sin(T_*4.6+l*.6));};
  function pikeClip(a,geht){const g=a.rg;return geht?(g<4?C.gehen_sarissa:C.gehen_sarissa_hoch):g<4?C.sarissa_bereit:g===4?C.sarissa_schraeg:C.sarissa_hoch;}
  function gleich(a,ci,sp){a.ci=ci;setClip(a.id,ci,sp,true);sAn[a.id*12+2]=spielzeit-a.ph/sp;a.seit=T;}
  function fallMann(a){
    const s=a.blick;stirb(a,-s,.2);a.ci=-1;weichFallen(a.id,a.art);if(a.art===2)clip(a,C.sterben_dreh,rnd(1,1.2),true);a.vn=-s*rnd(.5,1.3);a.vl=rnd(-.25,.25);
    const[x,z]=welt(a.l,a.n);if(typeof spritzer==='function')spritzer(x,z,-cfg.N[0]*s,-cfg.N[1]*s,2);
    let k=0;for(const b of cfg.reihe[a.key])if(b!==a&&b.st!=='tot'&&b.rg>a.rg){b.rg--;b.ruck=T+.32+.17*k++;}   // die Hinterleute treten ueber den Gefallenen vor
  }
  function pike(a,h){
    const s=a.blick;
    if(a.st==='tot'){flug(a,h);a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*3.4);a.vl*=Math.exp(-h*4);if(T-a.t0>.5&&!a.liegt){a.liegt=true;staubStoss(a.l,a.n,.7);}return;}
    if(a.faellt&&T>=a.faellt){fallMann(a);return;}
    const ziel=-s*(haltb(T)+a.rg*cfg.tief)+druck(a.l,T)+a.j;
    if(a.ruck&&T<a.ruck){a.vn=0;return;}
    if(a.ruck){const d=(ziel-a.n)*s;if(Math.abs(d)<.05)a.ruck=0;else{a.n+=s*Math.sign(d)*Math.min(Math.abs(d),1.7*h);}}else a.n=ziel;
    a.vn=(a.n-(a.vor==null?a.n:a.vor))/h||0;a.vor=a.n;
    const geht=haltb(T)>cfg.reich/2+.12||!!a.ruck,ci=pikeClip(a,geht);
    if(geht){if(a.ci!==ci)gleich(a,ci,cfg.v/1.12);}
    else{
      if(a.rg<2&&T>(a.naechst||0)){if(a.naechst){gleich(a,C.sarissa_stoss,rnd(.95,1.15));a.bis=T+.75;}a.naechst=T+rnd(.7,1.7);}
      if(a.bis&&T<a.bis)return;if(a.ci!==ci){a.ph=rnd(0,1.3);gleich(a,ci,1);}
    }
    a.neig=a.rg<4?.06:0;
  }
  function brecher(a,h){
    const s=a.blick;
    if(a.st==='tot'){flug(a,h);a.n+=a.vn*h;a.vn*=Math.exp(-h*3.4);return;}
    if(a.st==='wartet'){a.n=-s*(haltb(T)-.25)+druck(a.l,T);if(haltb(T)>cfg.reich/2+.12)gang(a,C.gehen,cfg.v);else if(a.ci!==C.kampf_bereit)clip(a,C.kampf_bereit,1,true);
      if(T>=a.los){a.st='stuermt';a.ci=-1;a.neu=true;}return;}
    const ende=s*(haltb(T)-.75)+druck(a.l,T);
    if(a.st==='stuermt'){const d=(ende-a.n)*s;if(d<=.1){a.st='ficht';a.seit=-9;return;}a.vn=s*3;a.n+=a.vn*h;a.neig=.34;gang(a,C.laufen,3);return;}
    a.vn=0;a.neig=.14;a.n=ende;
    if(T-a.seit>Math.max(.45,a.dauer||.6)){clip(a,wahl(C.schlag_a,C.schlag_b,C.schild_stoss),rnd(1,1.25),true);
      if(!a.traf){let best=null,d=1.9;for(const b of A)if(b.typ==='pike'&&b.st!=='tot'&&b.blick!==s){const q=Math.hypot(b.l-a.l,b.n-a.n);if(q<d){d=q;best=b;}}if(best){best.faellt=T+a.dauer*.45;a.traf=true;}}}
  }
  return{
    get liste(){return A;},get treffer(){return cfg?cfg.treffer:null;},
    los(api,c){A=[];T=0;Z=api.zufall;cfg=Object.assign({staub:1},c);cfg.treffer=null;abst=cfg.abst||.62;cfg.baue({neu,vorrat,rnd,wahl,welt,Z});rest();for(const a of A){setze(a);gRo[a.id]=sR[a.id];a.seit=0;}
      for(const a of A){if(a.typ==='liegt'||a.typ==='pferd'){sSt[a.id]=S_STIRBT;const c=a.typ==='pferd'?C.sterben_hinten:wahl(C.sterben_hinten,C.sterben_vorn,C.sterben_knie,C.sterben_dreh,C.sterben_langsam);setClip(a.id,c,1,true);if(a.typ==='pferd')pferdLos(a);continue;}if(a.typ==='pike'){a.st='pike';a.vor=null;pike(a,0.001);}else if(a.typ==='brecher'){a.st='wartet';brecher(a,0);}else if(a.typ==='schuetze'){a.st='steht';schuetze(a,0);}else if(a.typ==='wehr'){a.st='steht';wehr(a,0);}else if(a.typ==='linie'){a.st='kampf';linie(a,0);}else if(a.typ==='ross'){ross(a,0);}else if(a.typ==='marsch'){a.st=a.st||'marsch';marsch(a,0);}else if(cfg.prall){a.k=a.k||rnd(.6,1.4);a.vn=a.blick*a.v;a.holt=a.holt==null?Z()<.8:a.holt;a.durch=cfg.pike?Z()<.22:false;gang(a,a.lauf,a.v);}else fuss(a,0);}},
    schritt(h){T+=h;if(cfg.prall)prallSchritt(h);for(const a of A){if(a.typ==='liegt')continue;if(a.typ==='pferd'){if(T%5<h)pferd(a,Z()<.5?P_UMS:P_ST,1,true);continue;}if(a.typ==='pike'){pike(a,h);setze(a);continue;}if(a.typ==='brecher'){brecher(a,h);setze(a);continue;}if(cfg.prall&&a.typ==='fuss'){if(a.st==='tot'){a.n+=a.vn*h;a.l+=a.vl*h;a.vn*=Math.exp(-h*3.6);a.vl*=Math.exp(-h*4);if(T-a.t0>.55&&!a.liegt){a.liegt=true;staubStoss(a.l,a.n,.6);}}setze(a);continue;}(a.typ==='schuetze'?schuetze:a.typ==='ross'?ross:a.typ==='wehr'?wehr:a.typ==='linie'?linie:a.typ==='marsch'?marsch:fuss)(a,h);setze(a);}if(cfg.jede)cfg.jede(T,{welt,rnd,stirb,umsetzen,A,staubStoss});},
    welt:(l,n)=>welt(l,n)
  };
})();
