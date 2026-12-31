/* ====================================================================================================
   Darstellung der Figuren, Ringe, Fahnen
   ==================================================================================================== */
/* Looks (24.12.): jede Figur trägt mehrere Köpfe, Gesichter und Schilde; welcher Mann welchen hat, steht fest. LOOKS_FUER: Einheiten, die nur bestimmte zeigen */
let sSat=new Float32Array(0),sPfK=new Float32Array(0),sPfW=new Float32Array(0);
const lookVon=(i,K)=>{if(K.mann)return sSlot[i]%3;const h=hash2(i,131);return h<.34?0:h<.58?1%K.looks:h<.80?2%K.looks:3%K.looks;};
let _li=0,SPREIZT=0;   // 2 = Elefantenführer (Beine gespreizt)
const sStoss=new Float32Array(N*3).fill(-9);   // Treffer nach Schlagrichtung: Richtung x, z und Zeitpunkt (nur Bild, keine Regel)
/* 30.12. gemeinsamer weicher Schatten unter einer geschlossenen Truppe (ein Aufruf, je Einheit 2 Dreiecke, nur Stufe Hoch) */
function truppSchatten(){
  let n=0;const M=truppMesh.instanceMatrix.array;
  if(STUFE.figS>1)for(const u of U){
    if(!geschlossen(u)||u.vers&&u.side===1)continue;
    const c=Math.cos(u.f),sn=Math.sin(u.f);let z=0,a=0,b=0,aa=0,bb=0;
    for(let s=0;s<PRO;s++){const i=u.occ[s];if(i<0||sSt[i]!==S_FORM)continue;const x=sX[i]+gOX[i]-u.cx,y=sZ[i]+gOZ[i]-u.cz,q=x*c-y*sn,l=x*sn+y*c;z++;a+=q;b+=l;aa+=q*q;bb+=l*l;}
    if(z<8||n>=TRUPP_N)continue;a/=z;b/=z;
    const hb=Math.sqrt(Math.max(0,aa/z-a*a))*1.75+1.1,ht=Math.sqrt(Math.max(0,bb/z-b*b))*1.75+1.1;if(hb>16||ht>16)continue;   // auseinandergezogen: kein gemeinsamer Schatten
    const x=u.cx+a*c+b*sn+BLV[0]*1.5,y=u.cz-a*sn+b*c+BLV[1]*1.5,h=H(x,y),
      /* an die Neigung legen */ sx=(H(x+c*hb,y-sn*hb)-H(x-c*hb,y+sn*hb))/2,sz=(H(x+sn*ht,y+c*ht)-H(x-sn*ht,y-c*ht))/2,o=n++*16;
    M[o]=2*c*hb;M[o+1]=2*sx;M[o+2]=-2*sn*hb;M[o+3]=0;M[o+4]=0;M[o+5]=1;M[o+6]=0;M[o+7]=0;M[o+8]=2*sn*ht;M[o+9]=2*sz;M[o+10]=2*c*ht;M[o+11]=0;M[o+12]=x;M[o+13]=h+.09;M[o+14]=y;M[o+15]=1;
  }
  truppMesh.count=n;truppMesh.visible=n>0;if(n)truppMesh.instanceMatrix.needsUpdate=true;
}
function stoss(j,dx,dz,k){const d=Math.hypot(dx,dz)+1e-6;sStoss[j*3]=dx/d*k;sStoss[j*3+1]=dz/d*k;sStoss[j*3+2]=spielzeit;}
function stossPaket(i,rot){const t=(spielzeit-sStoss[i*3+2])/.45;if(!(t>=0&&t<1))return 0;const e=(t<.25?Math.sin(t*2*PI):(1-(t-.25)/.75)**2)*1.25,x=sStoss[i*3]*e,z=sStoss[i*3+1]*e,c=Math.cos(rot),s=Math.sin(rot),   // vom Schlag weg, in die Achsen der Figur gedreht
  q=v=>Math.max(1,Math.min(255,Math.round((v+.635)*200)));return q(x*c-z*s)+256*q(x*s+z*c);}
const sFall=new Float32Array(N);   // wer an der Leiter stirbt, fällt aus dieser Höhe
function liegeHang(M,o,x,z,t,oben){   // Gefallene liegen am Hang bzw. auf der Rampe an (Scherung nach dem Gefälle); an Kanten bleiben sie waagrecht
  const h=(a,b)=>H(a,b)+(oben?wandHoehe(a,b):GRT?grabenY(a,b):0),e=.7;let gx=(h(x+e,z)-h(x-e,z))/(2*e),gz=(h(x,z+e)-h(x,z-e))/(2*e);if(gx*gx+gz*gz>.64)return;gx*=t;gz*=t;
  M[o+1]+=gx*M[o]+gz*M[o+2];M[o+5]+=gx*M[o+4]+gz*M[o+6];M[o+9]+=gx*M[o+8]+gz*M[o+10];}
/* Mimik (29.12.): 0 ruhig, 1 angespannt, 2 schreit, 3 tot; nur in der nahen Stufe, nur Bild */
function mimik(i,K){const z=sSt[i];if(z>=S_STIRBT)return 3;if(!K.mim)K.mim=K.cl.map(c=>/bruell|sturm|jubel|schlag_|stoss|ueberkopf|draeng|hieb|stich|schieb|nachsetz|wurf/.test(c.n)?2:/bereit|vorgehen|parade|schild|abwehr|ausweich|treffer|flieh|lauf|bogen|schuss|zielen|laden|hinken|stolper|kletter|testudo|deckung/.test(c.n)?1:0);return z===S_KAMPF?Math.max(1,K.mim[sCur[i]]||0):K.mim[sCur[i]]||0;}
function instSchreiben(K,l,rot,gr,px,py,pz,An,w,p,br){   // eine Instanz (Matrix + Clipdaten) in Kit K, Stufe l; p = Neigung nach vorn (Pferd am Hang)
  if(l<0?!BLI_W:!BLI_M){if(l===0&&!BFELD.fein)K.nah++;return;}   // Blickfeld (018b)
  const lk=(An===sAn||An===gAn||An===WAGEN.dAn)&&K.looks>1?lookVon(w/12,K):0,li=l<0?-1:K.ix[l]+lk,m=l<0?K.sch:K.im[li];let k;if(l<0)k=K.ns++;else{if(K.n[li]>=m.userData.cap)return;k=K.n[li]++;if(!l)K.nah++;_li=li;}
  const M=m.instanceMatrix.array,o=k*16,b=br||1,c=Math.cos(rot)*gr*b,s=Math.sin(rot)*gr*b,cp=p?Math.cos(p):1,sp=p?Math.sin(p):0;
  M[o]=c;M[o+1]=0;M[o+2]=-s;M[o+3]=0;M[o+4]=-sp*s;M[o+5]=cp*gr;M[o+6]=-sp*c;M[o+7]=0;M[o+8]=cp*s;M[o+9]=sp*gr;M[o+10]=cp*c;M[o+11]=0;
  M[o+12]=px;M[o+13]=py;M[o+14]=pz;M[o+15]=1;
  {const i=w/12;if((An===sAn||An===gAn||An===pAn)&&sSt[i]>=S_STIRBT)liegeHang(M,o,px,pz,Math.min(1,Math.max(0,(spielzeit-sAn[w+2])*1.6)),!!WA&&sWY[i]>.3);}
  const g=m.geometry.attributes,A=g.aAnim.array,B=g.aAnimAlt.array,L=g.aLoop.array,a=k*4,q=k*4;
  A[a]=An[w];A[a+1]=An[w+1];A[a+2]=An[w+2];A[a+3]=An[w+3];
  B[a]=An[w+4];B[a+1]=An[w+5];B[a+2]=An[w+6];B[a+3]=An[w+7];
  L[q]=An[w+8]+2*lk;L[q+1]=An[w+9]+SPREIZT+(l===0&&(An===sAn||An===gAn)?8*mimik(w/12,K):0);L[q+2]=An[w+10];L[q+3]=(An===sAn||An===gAn)&&!sRt[w/12]&&sSt[w/12]<S_STIRBT?stossPaket(w/12,rot):0;
  const T=g.aTon.array,tw=(w/12)*4;T[a]=sTon[tw];if(An===sAn||An===gAn){const z=sZei[w/12]*.44;T[a]+=T[a]<0?-z:z;}T[a+2]=sTon[tw+2];   // Nachkommateil = wie gezeichnet der Mann ist (Blut, Schmutz)
    // Kleidung bzw. Satteldecke in Volksfarbe
  if(An===sAn||An===gAn||An===WAGEN.dAn){T[a+1]=sTon[tw+1];T[a+3]=sTon[tw+3];}else{const h=hash2(tw,71),ds=U[sUnit[w/12]].def.fell==='schimmel';T[a+1]=K.kamel?KAMF+Math.floor(h*KAMELE.length):ds?FELL0+5:FELL0+Math.floor(h*FELLE.length);T[a+3]=ds?1.02+.22*hash2(tw,83):.8+.45*hash2(tw,83);}   // Reittier: Fellfarbe je Tier
}
const GEN_TON=[[1,1,1],[1,1,1]];   // Tönung des Feldherrn je Seite (aus den Wappenfarben)
function genTonSetzen(){for(let k=0;k<2;k++){const c=FARBE[k];GEN_TON[k]=[1.5,1.2-.25*((c&255)/255),.5+.35*((c&255)/255)];}}   // goldener Stich, Blauanteil der Wappenfarbe schimmert durch
/* Plätze der nahen Stufe (30.12.): höchstens STUFE.fmax je Paket – an die Nächsten, nicht an die ersten in der Liste. Gezählt wird im Bild davor. */
function nahGrenze(k){if(!k.h){k.h=new Uint16Array(64);k.gz=1e9;return;}let s=0,b=0;while(b<64&&(s+=k.h[b])<=STUFE.fmax)b++;k.gz=b>=64?1e9:Math.max(1,b)*STUFE.f0*STUFE.f0/64;k.h.fill(0);}
function baueInstanzen(){
  gefuegeBild();
  if(sSat.length<NA*3)sSat=new Float32Array(NA*3).fill(99);if(sPfK.length<NA){sPfK=new Float32Array(NA);sPfW=new Float32Array(NA);}
  const cx=camera.position.x,cz=camera.position.z,cy=camera.position.y;WAGEN.neu();
  for(const k of KIT){k.n.fill(0);k.ns=0;k.nah=0;nahGrenze(k);if(k.tint){for(const m of k.im)m.instanceColor.array.fill(1);k.tint=false;k.tintD=true;}}
  const schat=renderer.shadowMap.enabled?STUFE.figS:0,L0=STUFE.f0*STUFE.f0,L1=STUFE.f1*STUFE.f1;   // Feldherr-Tönung zurücksetzen
  let nb=0;const BM=blobMesh.instanceMatrix.array,bm=STUFE.blob;
  const blk=BFELD.an;if(blk)blickSetzen();festeSicht();const spiel=WA?4.5:0;   // spiel: Leiter und Wehrgang rücken die gezeichnete Figur
  for(let i=0;i<NA;i++){
    if(sSt[i]===S_WEG)continue;
    {const ue=U[sUnit[i]];if(ue.vers&&ue.side===1)continue;}   // versteckter Feind: nicht zeichnen
    const K=KIT[sKit[i]];
    const gr=GROSS(i)*U[sUnit[i]].def.gross,br=.93+((i*6101)%97)/97*.15;   // feste Koerpergroesse und Breite je Figur (weniger „Klonheer“, keine Zusatzdaten)
    const gy=H(sX[i],sZ[i])+(WA?Math.max(sWY[i],sSt[i]<S_STIRBT?wandHoehe(sX[i],sZ[i]):0)+(GRT?grabenY(sX[i],sZ[i]):0):0)+(FWK?FWK.tY[i]:0),rt=sRt[i];
    const dx=sX[i]-cx,dz=sZ[i]-cz,dy=cy-gy,d2=dx*dx+dz*dz+dy*dy,la=d2<NAH*NAH?0:1,l=K.v2?(d2<L0&&d2<K.gz&&K.nah<STUFE.fmax?0:d2<L1?1:2):la;   // 30.12.: Abstand zum Mann selbst (vorher zählte die Höhe des Burgbergs mit: nie die nahe Stufe)
    let imB=true;   // Blickfeld: Fußpunkt als Kugel; Reiter höher und weiter, Elefanten noch mehr; Wagen immer (führen beim Zeichnen ihre Deichsel nach)
    if(blk){const R=blickWeite(K)*gr+spiel+BFELD.rand+(rt?(U[sUnit[i]].ele?5:2.5):0),bx=sX[i]+gOX[i],bz=sZ[i]+gOZ[i],hoeher=sWY[i]+Math.abs(sFall[i]);imB=U[sUnit[i]].wagen&&rt?true:imBild(bx,gy,bz,R+Math.abs(sFall[i]));BLI_M=imB;BLI_W=schat&&!(U[sUnit[i]].wagen&&rt)?wirftInsBild(bx,gy,bz,R,hoeher):true;}
    if(K.v2&&d2<L0&&(BLI_M||!blk))K.h[d2/L0*64|0]++;
    if(rt&&U[sUnit[i]].wagen){WAGEN.zeichne(i,U[sUnit[i]],l,gr,gy,schat&&(schat>1||la===0));}
    else if(rt&&KIT[sMk[i]]){   // Reiter: Pferd am Platz, Reiter darüber (+0,62 m, 0,05 m nach hinten); Elefant: Treiber 2,45 m hoch, 1,05 m vor dem Nullpunkt; gestürzt liegt der Reiter daneben am Boden
      const ue=U[sUnit[i]],v_=sSt[i]<S_STIRBT?Math.sqrt(sVX[i]*sVX[i]+sVZ[i]*sVZ[i]):9,ru=Math.max(0,1-v_/1.4),h1=((i*53)%31)/30-.5,h2=((i*37)%23)/22-.5,
        pk=ue.ele?0:(sPfK[i]+=((sSt[i]<S_STIRBT&&v_<.9&&pfKampf(i,ue)?1:0)-sPfK[i])*.04),   // 29.12.: im Handgemenge dreht und schiebt sich das Tier, der Reiter wendet sich zum Gegner
        rp=sR[i]+(ue.ele?.12:.26)*h1*ru+pk*(.24*Math.sin(spielzeit*(.55+.2*h2)+i*2.1)+.09*Math.sin(spielzeit*1.4+i));
      let zum=0;if(pk>.02&&sFoe[i]>=0){const j=sFoe[i];zum=Math.max(-.45,Math.min(.45,wrap(Math.atan2(sX[j]-sX[i],sZ[j]-sZ[i])-rp)*.6));}if(!ue.ele)sPfW[i]+=(zum-sPfW[i])*.06;
      const rr=rp+(ue.ele?0:(.20*h2+.07*Math.sin(spielzeit*(.21+.1*h1)+i*1.7))*ru*(1-pk*.7)+sPfW[i]);   // 27.12.: im Stand steht jedes Tier etwas anders, jeder Reiter sitzt anders gedreht
      const vr=pk*(.20*Math.sin(spielzeit*(.8+.25*h1)+i*1.3)),hx=ue.ele?sX[i]:sX[i]+gOX[i]+Math.sin(rp)*vr,hz=ue.ele?sZ[i]:sZ[i]+gOZ[i]+Math.cos(rp)*vr;   // Pferd samt Reiter dort gezeichnet, wo es niemanden durchdringt
      const sn=Math.sin(rp),cs=Math.cos(rp),mh=ue.mh,mf=ue.mf,hs=ue.ele?2:1.1;
      let p=0;if(sSt[i]<S_STIRBT){p=Math.atan2(H(sX[i]+sn*hs,sZ[i]+cs*hs)-H(sX[i]-sn*hs,sZ[i]-cs*hs),hs*2);p=Math.max(-.35,Math.min(.35,p));}
      instSchreiben(KIT[sMk[i]],l,rp,gr,hx,gy,hz,pAn,i*12,p);if(schat&&(schat>1||la===0))instSchreiben(KIT[sMk[i]],-1,rp,gr,hx,gy,hz,pAn,i*12,p);
      let px,py,pz;
      if(sSt[i]>=S_STIRBT){const t=Math.min(1,(spielzeit-sAn[i*12+2])/.5),sd=sSd[i]*(ue.ele?2.4:.8)*t*gr;px=hx+cs*sd;pz=hz-sn*sd;py=gy+(H(px,pz)-H(sX[i],sZ[i]))*t+mh*gr*(1-t)*(1-t);}
      else{const SB=KIT[sMk[i]].pk.bew&&KIT[sMk[i]].pk.bew.sattel,w=i*12,q=i*3;let vo=0,ho=0;
        if(SB){const c=pAn[w+1];let t=(spielzeit-pAn[w+2])*pAn[w+3]*30;t=pAn[w+8]>.5?((t%c)+c)%c:Math.max(0,Math.min(c-1,t));const f=(pAn[w]+Math.min(c-1,t|0))*3,k=sSat[q+2]===99?1:.45;if(k===1)sSat[q+2]=0;
          sSat[q]+=(SB[f]-sSat[q])*k;sSat[q+1]+=(SB[f+1]-sSat[q+1])*k;sSat[q+2]+=(SB[f+2]-sSat[q+2])*k;vo=sSat[q];ho=sSat[q+1];p=Math.max(-.7,Math.min(.8,p+sSat[q+2]*.8));}
        const mh=ue.mh+ho,mf=ue.mf+vo,cp=Math.cos(p),sp=Math.sin(p),f=gr*(-ue.mh*(SB?Math.sin(p-sSat[q+2]*.8):sp)+mf*cp);px=hx+sn*f;pz=hz+cs*f;py=gy+gr*(mh*(SB?Math.cos(p-sSat[q+2]*.8):cp)+(SB?0:mf*sp));
        if(!ue.ele){let hieb=0;const sc=sCur[i];if(sc===C.stoss_reiter||sc===C.schlag_reiter){const c=sAn[w+1],t=(spielzeit-sAn[w+2])*sAn[w+3]*30/c;if(t>0&&t<1)hieb=Math.sin(Math.PI*t);}   // der Reiter legt sich in den Hieb
          const a=-Math.max(0,Math.min(1,(v_-2.5)/6))*(sCh[i]===1?.24:.17)+.07*h2*ru-.24*hieb,pn=p+a,hb=.94*gr;px+=sn*hb*(Math.sin(pn)-Math.sin(p));pz+=cs*hb*(Math.sin(pn)-Math.sin(p));py-=hb*(Math.cos(pn)-Math.cos(p));p=pn;}}   // im schnellen Lauf vorgelehnt, Drehpunkt ist die Hüfte
      SPREIZT=ue.ele&&sSt[i]<S_STIRBT?2:0;instSchreiben(K,l,rr,sGen[i]?gr*1.1:gr,px,py,pz,sAn,i*12,sSt[i]>=S_STIRBT?0:p);if(K.sch&&schat&&(schat>1||la===0))instSchreiben(K,-1,rr,sGen[i]?gr*1.1:gr,px,py,pz,sAn,i*12,sSt[i]>=S_STIRBT?0:p);SPREIZT=0;
    }else if(BLI_M||BLI_W){let px=sX[i]+gOX[i],pz=sZ[i]+gOZ[i],p=sSt[i]<S_STIRBT?sNg[i]*(GFAN&&gMo[i]?.4:1):0,py=GFAN?gy+gWH[i]:gy,ro=gRo[i];{const ue=U[sUnit[i]];if(sSt[i]===S_FORM&&!ue.fa&&!ue.art&&ue.feindD>40){const ru=Math.max(0,1-(Math.abs(sVX[i])+Math.abs(sVZ[i]))*2.5)*Math.min(1,(ue.feindD-40)/25);ro+=(hash2(i,37)-.5)*(GESCHL&&geschlossen(ue)?.22:.75)*ru*ru;}} /* in Ruhe schaut nicht jeder stur geradeaus */if(sSt[i]>=S_STIRBT)ro+=(hash2(i,53)-.5)*.85*Math.max(0,Math.min(1,(spielzeit-sAn[i*12+2])*1.4));   // 28.12.: Gefallene liegen nicht alle in dieselbe Richtung
      if(WA&&sSt[i]>=S_STIRBT&&(sFall[i]||sWY[i]>WA.h*.8)){const t=Math.min(1,(spielzeit-sAn[i*12+2])*1.7);if(sFall[i])py+=sFall[i]*(1-t*t);if(!BU){   // 28.12., nur Bild: wer von der Leiter fällt, landet vor der Mauer (nicht in ihr); wer auf dem Wehrgang stirbt, liegt längs darauf statt über die Kante
        const d=wandD(pz,px),s_=RI?_wgs:px,zd=sFall[i]?(d>-WA.b-1.2&&d<WA.b?-WA.b-1.2-((i*7)%5)*.22:d):Math.abs(d)<WA.b+.6?Math.max(-WA.b+.55,Math.min(WA.b-.55,d)):d,k=Math.min(1,t*1.6);
        if(!sFall[i]&&Math.abs(d)<WA.b+.6){const a=(RI?qf(wandAbschnitt(px,pz)):0)+PI/2+(i&1)*PI,dw=Math.atan2(Math.sin(a-ro),Math.cos(a-ro));ro+=dw*k;}
        if(zd!==d){const m=d+(zd-d)*k;if(RI){RI.pos(s_,m);px=_wgx;pz=_wgz;}else pz=wandZ(m);}}
      else if(sFall[i]&&WA.o.length){const e=BU.bei(px,pz,.6);if(e&&BU.bd>-e.q.hb-1.6&&BU.bd<0){const m=(-e.q.hb-1.6-BU.bd)*Math.min(1,t*1.6);px+=e.q.nx*m;pz+=e.q.nz*m;}}}if(WA&&WA.o.length&&sSt[i]<S_STIRBT&&!U[sUnit[i]].wehr&&leiterT(sX[i],sZ[i])>=0){px=_lx+((i*7)%5-2)*.03;pz=_lz;py=H(px,pz)+_ly;ro=RI?qf(wandAbschnitt(px,pz))+PI:WA.s>0?0:PI;p=0;}
      else if(BU){if(WA.o.length&&sSt[i]<S_STIRBT&&!U[sUnit[i]].wehr){const e=BU.bei(px,pz,.3);if(e&&BU.bd>-e.q.hb-2.2&&BU.bd<=-e.q.hb-.9){const d=-e.q.hb-2.2-BU.bd;px+=e.q.nx*d;pz+=e.q.nz*d;}}}
      else if(WA&&WA.o.length&&sSt[i]<S_STIRBT){const d=wandD(pz,px),s_=RI?_wgs:0;if(d>-3.7&&d<-WA.b-.45){const o=wandBei(px,.6,false,pz);if(o&&o.art==='leiter'&&!o.turm){if(RI){RI.pos(s_,-3.7);px=_wgx;pz=_wgz;}else pz=wandZ(-3.7);}}}   // Wartende stehen vor dem Leiterfuß, nicht darunter
      instSchreiben(K,l,ro,sGen[i]?gr*1.1:gr,px,py,pz,gAn,i*12,p,br);if(K.sch&&schat&&(schat>1||la===0))instSchreiben(K,-1,ro,sGen[i]?gr*1.1:gr,px,py,pz,gAn,i*12,p,br);}
    if(sGen[i]&&BLI_M){const ic=K.im[_li].instanceColor.array,q=(K.n[_li]-1)*3,tc=GEN_TON[sSide[i]];ic[q]=tc[0];ic[q+1]=tc[1];ic[q+2]=tc[2];K.tint=true;}
    if(blk&&!imBild(sX[i]+gOX[i],gy,sZ[i]+gOZ[i],rt?9:6))continue;   // Bodenfleck außerhalb des Bildes
    if(!(bm===1||(bm===2&&la===1))){   // auch mit echtem Schatten: kleiner dunkler Kern unter den Füßen, sonst schweben die Figuren (27.12.)
      const q=nb++*16,bs=rt?(U[sUnit[i]].ele?4.2:2):FERN_NEU?1.05+.55*Math.min(1,Math.max(0,(Math.sqrt(d2)-14)/40)):1.05;BM[q]=bs;BM[q+1]=BM[q+2]=BM[q+3]=BM[q+4]=0;BM[q+5]=1;BM[q+6]=BM[q+7]=BM[q+8]=BM[q+9]=0;BM[q+10]=bs;BM[q+11]=0;BM[q+12]=sX[i]+gOX[i]+BLV[2];BM[q+13]=gy+.06;BM[q+14]=sZ[i]+gOZ[i]+BLV[3];BM[q+15]=1;
    }else{   // weicher Kontaktschatten, leicht vom Licht weg versetzt
      const q=nb++*16,bs=rt?(U[sUnit[i]].ele?5.2:2.7):1.9;BM[q]=bs;BM[q+1]=0;BM[q+2]=0;BM[q+3]=0;BM[q+4]=0;BM[q+5]=1;BM[q+6]=0;BM[q+7]=0;BM[q+8]=0;BM[q+9]=0;BM[q+10]=bs;BM[q+11]=0;
      BM[q+12]=sX[i]+gOX[i]+BLV[0];BM[q+13]=gy+.07;BM[q+14]=sZ[i]+gOZ[i]+BLV[1];BM[q+15]=1;
    }
  }
  truppSchatten();
  BLI_M=BLI_W=true;WAGEN.fertig();blobMesh.count=nb;blobMesh.instanceMatrix.needsUpdate=true;
  // nur den belegten Teil der Instanzpuffer hochladen (vorher alle Plätze je Bild)
  const hoch=(m,n,farbe)=>{const g=m.geometry.attributes;m.count=n;m.visible=n>0;if(!n)return;
    for(const A of [m.instanceMatrix,g.aAnim,g.aAnimAlt,g.aLoop,g.aTon]){A.updateRange.offset=0;A.updateRange.count=n*A.itemSize;A.needsUpdate=true;}
    if(farbe){m.instanceColor.updateRange.offset=0;m.instanceColor.updateRange.count=-1;m.instanceColor.needsUpdate=true;}};
  for(const K of KIT){for(let l=0;l<K.im.length;l++)hoch(K.im[l],K.n[l],K.tint||K.tintD);K.tintD=false;if(K.sch)hoch(K.sch,K.ns,false);}
}
/* ---- Geschosse (30.10.): ein InstancedMesh je Art (Speer, Stein), Ringpuffer GN; Matrizen werden ohne Zuweisungen in die Instanz-Arrays geschrieben ---- */
function fuse(parts){   // mehrere Teile mit Einzelfarbe zu einer Geometrie
  const gs=parts.map(p=>p.g.index?p.g.toNonIndexed():p.g);let n=0;gs.forEach(g=>n+=g.attributes.position.count);
  const P=new Float32Array(n*3),Nr=new Float32Array(n*3),Co=new Float32Array(n*3);let o=0;
  gs.forEach((g,k)=>{const c=g.attributes.position.count,col=parts[k].col;P.set(g.attributes.position.array,o*3);Nr.set(g.attributes.normal.array,o*3);
    for(let i=0;i<c;i++){Co[(o+i)*3]=col.r;Co[(o+i)*3+1]=col.g;Co[(o+i)*3+2]=col.b;}o+=c;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nr,3));g.setAttribute('color',new THREE.BufferAttribute(Co,3));return g;
}
const G_STEIN=lin(44,40,36),G_TOPF=lin(190,96,44);
const gMesh=(function(){
  const schaft=new THREE.CylinderGeometry(.03,.03,1.45,5,1);schaft.rotateX(PI/2);   // Stab entlang +Z (Flugrichtung)
  const spitze=new THREE.ConeGeometry(.07,.28,5,1);spitze.rotateX(PI/2);spitze.translate(0,0,.86);
  const sg=fuse([{g:schaft,col:lin(122,88,52)},{g:spitze,col:lin(170,170,176)}]);
  const st=new THREE.SphereGeometry(.13,6,5);
  const mk=(g,vc,col)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(vc?{vertexColors:true}:{color:col}),GN);
    if(!vc){for(let i=0;i<GN;i++)m.setColorAt(i,G_STEIN);}   // Farbe je Instanz: Stein oder Tontopf
    m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;};
  return[mk(sg,true),mk(st,false,0xffffff)];
})();
function baueGeschosse(){   // Speere liegen in Flugrichtung (Bahn-Tangente), Steine nur als Punkt
  for(let k=0;k<2;k++){
    const m=gMesh[k],M=m.instanceMatrix.array;let n=0;
    for(let s=0;s<GN;s++){
      const q=k*GN+s,a=gA[q];if(!a)continue;
      const o3=q*3,o=n*16;let px,py,pz,vx,vy,vz;
      if(a===1){const t=gT[q];px=gO[o3]+gV[o3]*t;py=gO[o3+1]+gV[o3+1]*t-.5*GRAV*t*t;pz=gO[o3+2]+gV[o3+2]*t;vx=gV[o3];vy=gV[o3+1]-GRAV*t;vz=gV[o3+2];}
      if(a===1){const qx=px-camera.position.x,qy=py-camera.position.y,qz=pz-camera.position.z;if(qx*qx+qy*qy+qz*qz<16)continue;}   // direkt vor der Linse wirkt ein Speer riesig
      else{px=gO[o3];py=gO[o3+1];pz=gO[o3+2];vx=gV[o3];vy=gV[o3+1];vz=gV[o3+2];}
      if(k===1){m.setColorAt(n,gNa[q]?G_TOPF:G_STEIN);m.instanceColor.needsUpdate=true;const e=gSk[q]||1;M[o]=e;M[o+1]=0;M[o+2]=0;M[o+3]=0;M[o+4]=0;M[o+5]=gNa[q]?e*1.3:e;M[o+6]=0;M[o+7]=0;M[o+8]=0;M[o+9]=0;M[o+10]=e;M[o+11]=0;}
      else{
        const l=Math.sqrt(vx*vx+vy*vy+vz*vz)||1,fx=vx/l,fy=vy/l,fz=vz/l;let rl=Math.sqrt(fx*fx+fz*fz),rx,rz;
        if(rl<1e-4){rx=1;rz=0;}else{rx=fz/rl;rz=-fx/rl;}
        M[o]=rx;M[o+1]=0;M[o+2]=rz;M[o+3]=0;                      // rechts = hoch × vorwärts
        M[o+4]=fy*rz;M[o+5]=fz*rx-fx*rz;M[o+6]=-fy*rx;M[o+7]=0;   // oben = vorwärts × rechts
        M[o+8]=fx;M[o+9]=fy;M[o+10]=fz;M[o+11]=0;
        if(a===1&&gFT[q]&&gFT[q].axt){const w=gT[q]*15+q,c=Math.cos(w),s=Math.sin(w);for(let e=0;e<3;e++){const A=M[o+4+e],B=M[o+8+e];M[o+4+e]=A*c+B*s;M[o+8+e]=B*c-A*s;}}   // die Axt überschlägt sich
        const sk=gSk[q];if(sk!==1)for(let e=0;e<11;e++)M[o+e]*=sk;
      }
      if(k===1&&a===1&&gNa[q]&&gGl[q]!==gT[q]){gGl[q]=gT[q];tl(KLEIN,px,py+.14,pz,0,.4,0,.3,.85,1,2,py-3);}   // brennende Lunte am fliegenden Topf; bei Pause keine neue Flamme
      M[o+12]=px;M[o+13]=py;M[o+14]=pz;M[o+15]=1;n++;
      if(k===0&&a===1&&gFp[q]){const l=Math.sqrt(vx*vx+vy*vy+vz*vz)||1,fx=vx/l,fy=vy/l,fz=vz/l;fpFlamme(px+fx*.42,py+fy*.42,pz+fz*.42,fx,fy,fz,.2,3.6,(q*.618)%1);}
    }
    m.count=n;m.instanceMatrix.needsUpdate=true;
  }
  fpBild();
}
/* Geschütze (R6): je Geschütz eine Balliste (Teil aus umgebung.json) am Platz der Mannschaft; aufgegeben (bleibt stehen), wenn die ganze Bedienung tot ist oder flieht */
let artVor=false;
function baueGeschuetze(){
  if(!artVor&&U.length){artVor=true;ARTG.vor(U.map(u=>u.def.art&&u.def.art.geraet));}
  ARTG.neu();
  for(const u of U){
    const A=u.def.art;if(!A||!A.geraet||u.state==='wartet')continue;if(!u.gun)u.gun=[];
    for(let g=0;g<A.guns;g++){
      const q=u.gun[g]||(u.gun[g]={x:0,z:0,r:u.f,tot:false,weg:0});
      if(!q.tot){
        let leb=false;for(let k=0;k<A.crew;k++){const id=u.occ[g*A.crew+k];if(id>=0&&sSt[id]<=S_KAMPF){leb=true;break;}}
        if(leb||!q.gesetzt){const cs=Math.cos(u.f),sn=Math.sin(u.f),lx=(g-(A.guns-1)/2)*ART_ABST,nx=u.cx+lx*cs,nz=u.cz-lx*sn;if(q.gesetzt){const d=(nx-q.x)*sn+(nz-q.z)*cs;q.weg+=d;q.fahrt=u.hasDest&&phase==='schlacht';}q.x=nx;q.z=nz;q.r=u.f;q.gesetzt=true;}
        if(!leb)q.tot=true;
      }
      ARTG.zeichne(q,A.geraet);
    }
  }
  ARTG.fertig();
}
/* gemalte Pfeil-Marken (Sprites) für Marschziel und Angriffsziel */
function pfeilTextur(c1,c2){
  const D=128,cv=document.createElement('canvas');cv.width=cv.height=D;const x=cv.getContext('2d');
  x.translate(64,0);x.lineJoin='round';x.lineCap='round';
  const pfad=()=>{x.beginPath();x.moveTo(-15,8);x.lineTo(15,8);x.lineTo(15,70);x.lineTo(38,70);x.lineTo(0,120);x.lineTo(-38,70);x.lineTo(-15,70);x.closePath();};
  pfad();x.fillStyle='rgba(0,0,0,.35)';x.save();x.translate(4,5);x.fill();x.restore();
  const gr=x.createLinearGradient(0,8,0,120);gr.addColorStop(0,c1);gr.addColorStop(1,c2);
  pfad();x.fillStyle=gr;x.fill();x.lineWidth=6;x.strokeStyle='#2a1d0c';x.stroke();
  x.lineWidth=2;x.strokeStyle='rgba(255,245,210,.55)';x.beginPath();x.moveTo(-8,14);x.lineTo(-8,66);x.stroke();   // Pinselglanz
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return t;
}
function pfeilSprite(c1,c2){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pfeilTextur(c1,c2),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  s.scale.set(5,5,1);s.renderOrder=6;s.visible=false;scene.add(s);return s;
}
const destPfeil=pfeilSprite('#f3d27a','#b9812f'),zielPfeil=pfeilSprite('#e8705e','#8e241a');
const FARBE=OPT.farben?OPT.farben.slice():[0xb02a22,0x7a3fa0];
/* Eroberungspunkt (R8a, 31.10.): Kreis hinter dem Verteidiger (Siedlung ohne Mauern). Steht der Angreifer (nicht fliehend) im Kreis und kein Verteidiger, läuft die Uhr hoch; bei PK.zeit Sekunden siegt er.
   Verteidiger im Kreis hält die Uhr an; ohne Angreifer im Kreis sinkt sie halb so schnell zurück. */
const PKO=WA?{seite:WA.seite,x:RI?RI.cx:0,z:RI?RI.cz:wandZ(66),r:RI?RI.PR+1:17,zeit:WA.fest.innen==='zitadelle'&&!ZIT_AN?80:45}:OPT.punkt;
const PK=PKO?{seite:PKO.seite?1:0,x:PKO.x||0,r:PKO.r||22,zeit:PKO.zeit||60,uhr:0,a:0,d:0,fertig:false,los:false,besetzt:false,ring:null,fill:null}:null;
if(PK)PK.z=PKO.z!=null?PKO.z:(PK.seite?120:-120);
if(OPT.farben)FARBE.forEach((c,i)=>WURZ.style.setProperty('--sc'+i,'#'+(c+0x1000000).toString(16).slice(1)));   // Wappenfarben der Reiche für Banner und Kräftebalken
const ringGeo=new THREE.RingGeometry(.9,1,56);ringGeo.rotateX(-PI/2);
const auraGeo=new THREE.RingGeometry(.975,1,120);auraGeo.rotateX(-PI/2);   // dünner Ring für die Aura des Feldherrn
function ringBauen(farbe,op,geo){   // Ring, dessen Punkte dem Gelände folgen (eigene Geometrie, Weltkoordinaten)
  const g=(geo||ringGeo).clone();g.userData.base=Float32Array.from(g.attributes.position.array);g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:farbe,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.frustumCulled=false;m.renderOrder=1;return m;
}
function ringSetzen(m,cx,cz,rot,sx,sz,dy){
  const p=m.geometry.attributes.position,a=p.array,b=m.geometry.userData.base,c=Math.cos(rot),s=Math.sin(rot),fl=!!BU&&Math.max(sx,sz)<16,hc=fl?H(cx,cz):0;   // an der Burg laufen Marken auf Brücke und Damm nicht den Felsen hinunter
  for(let i=0;i<a.length;i+=3){const lx=b[i]*sx,lz=b[i+2]*sz,x=cx+lx*c+lz*s,z=cz-lx*s+lz*c;let h=H(x,z);if(fl&&Math.abs(h-hc)>1.4)h=hc;a[i]=x;a[i+1]=h+dy;a[i+2]=z;}
  p.needsUpdate=true;
}
/* Zielmarken (26.12.2026): jede marschierende eigene Truppe zeigt am Ziel ihren Platz mit Blickrichtung und eine Spur dorthin; gewählte hell, die anderen blass, Angriffe rot zum Gegner. */
const ZM=(()=>{let L=null;const N=16,netz=(P)=>{const g=new THREE.BufferGeometry(),v=[],ix=[];for(const[x0,z0,x1,z1,b,n]of P){const l=Math.hypot(x1-x0,z1-z0)||1,ox=-(z1-z0)/l*b,oz=(x1-x0)/l*b;for(let k=0;k<n;k++){const a=k/n,c=(k+1)/n,o=v.length/3;for(const[q,s]of[[a,-1],[a,1],[c,1],[c,-1]])v.push(x0+(x1-x0)*q+ox*s,0,z0+(z1-z0)*q+oz*s);ix.push(o,o+1,o+2,o,o+2,o+3);}}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);return g;};
  const spur=netz(Array.from({length:22},(_,k)=>[0,k/22,0,(k+.55)/22,1,1])),pf=netz([[-.34,1.16,0,1.75,.05,3],[.34,1.16,0,1.75,.05,3]]);
  const bau=()=>{L=[];for(let k=0;k<N;k++){const o={};o.k=ringBauen(0xffd98a,.9,netz([[-1,-1,1,-1,.022,10],[-1,1,1,1,.022,10],[-1,-1,-1,1,.022,5],[1,-1,1,1,.022,5]]));o.p=ringBauen(0xffd98a,.9,pf);o.s=ringBauen(0xffd98a,.6,spur);for(const q in o){o[q].visible=false;scene.add(o[q]);}L.push(o);}};
  return{frame(t){if(!L)bau();const W=REG||phase!=='schlacht'?[]:U.filter(u=>u.side===0&&(u.hasDest||pausiert&&(u.fBef>=0||u.zielF!=null&&Math.abs(wrap(u.zielF-u.f))>.05))&&!gone(u)&&u.state!=='flieht'&&u.state!=='wartet'&&!u.rueck&&!u.wehr).slice(0,N);
    L.forEach((o,k)=>{const u=W[k];if(!u){for(const q of['k','p','s'])o[q].visible=false;return;}const an=selM.has(u.i)||sel===u.i,T=u.atkT>=0?U[u.atkT]:pausiert&&u.fBef>=0?U[u.fBef]:null,x=T?T.cx:u.hasDest?u.destX:u.cx,z=T?T.cz:u.hasDest?u.destZ:u.cz,l=Math.hypot(x-u.cx,z-u.cz),c=T?0xff6a3c:0xffd98a,op=(an?.88:.30)*(pausiert?1:Math.min(1,l/6));o.k.visible=o.p.visible=!T;o.s.visible=l>5;for(const q of['k','p','s']){o[q].material.color.setHex(c);o[q].material.opacity=q==='s'?op*.62:op;}
      const w=Math.atan2(x-u.cx,z-u.cz),f=u.zielF!=null?u.zielF:w;if(!T&&(o.x!==x||o.z!==z||o.f!==f||o.u!==u)){o.x=x;o.z=z;o.f=f;o.u=u;const rx=BU&&u.wA&&!u.wA.k?Math.min(u.rx,2.9):u.rx;ringSetzen(o.k,x,z,f,rx,u.rz,.40);ringSetzen(o.p,x,z,f,Math.min(rx,u.rz*1.4),u.rz,.42);}
      if(o.s.visible)ringSetzen(o.s,u.cx,u.cz,w,.17,Math.max(1,l-(T?T.rz+1:u.rz)),.36);});},
    weg(){if(L)for(const o of L)for(const q of['k','p','s']){scene.remove(o[q]);o[q].geometry.dispose();o[q].material.dispose();}L=null;}};})();
/* Wurf- und Schussweite der gewählten Fernkämpfer (26.12.2026): heller Rand = so weit reicht es, dichtere Fläche innen = gute Trefferlage; beim Marsch zusätzlich der Rand am Ziel. Feinde in Reichweite leuchten, das Ziel pulsiert. */
const RW=(()=>{let L=null;const N=6,rand=new THREE.RingGeometry(.982,1,120,1),fl=new THREE.RingGeometry(.02,1,64,8);rand.rotateX(-PI/2);fl.rotateX(-PI/2);
  const bau=()=>{L=[];for(let k=0;k<N;k++){const o={r:ringBauen(0xffd98a,.85,rand),f:ringBauen(0xffc864,.09,fl),i:ringBauen(0xffc864,.10,fl),z:ringBauen(0xffd98a,.4,rand)};for(const q in o){o[q].visible=false;scene.add(o[q]);}L.push(o);}};
  return{ziel:new Set(),feuer:new Set(),frame(t){if(!L)bau();this.ziel.clear();this.feuer.clear();const W=REG||phase==='ende'?[]:U.filter(u=>u.side===0&&(selM.has(u.i)||sel===u.i)&&u.def.fern&&!gone(u)&&u.state!=='flieht'&&u.state!=='wartet').slice(0,N);
    L.forEach((o,k)=>{const u=W[k];if(!u){for(const q of['r','f','i','z'])o[q].visible=false;return;}const R=Math.min(u.def.fern.reich,WSICHT),leer=u.mun<=0,x=u.mx,z=u.mz;o.r.visible=o.f.visible=true;o.i.visible=!leer;const c=leer?0x8a8378:0xffd98a;o.r.material.color.setHex(c);o.r.material.opacity=leer?.35:.75+.15*Math.sin(t*.004);o.f.material.opacity=leer?.03:.085;
      if(o.x!==x||o.y!==z||o.R!==R){o.x=x;o.y=z;o.R=R;ringSetzen(o.r,x,z,0,R,R,.45);ringSetzen(o.f,x,z,0,R,R,.32);ringSetzen(o.i,x,z,0,R*.62,R*.62,.36);}
      const m=u.hasDest&&u.atkT<0;o.z.visible=!!m;if(m)ringSetzen(o.z,u.destX,u.destZ,0,R,R,.42);
      if(!leer)for(const v of U)if(v.side!==0&&!gone(v)&&!v.vers&&v.sn>0&&Math.hypot(v.mx-x,v.mz-z)<=R+3)this.ziel.add(v.i);if(u.fZ>=0)this.feuer.add(u.fZ);});},
    weg(){if(L)for(const o of L)for(const q of['r','f','i','z']){scene.remove(o[q]);o[q].geometry.dispose();o[q].material.dispose();}L=null;}};})();
function punktBauen(){
  if(!PK)return;
  PK.uhr=0;PK.fertig=false;PK.los=false;PK.besetzt=false;PK.a=PK.d=0;
  const fg=new THREE.RingGeometry(.02,.97,40,5);fg.rotateX(-PI/2);
  PK.ring=ringBauen(FARBE[PK.seite],WA?.5:.7);PK.fill=ringBauen(FARBE[PK.seite],WA?.09:.14,fg);
  ringSetzen(PK.ring,PK.x,PK.z,0,PK.r,PK.r,.35);ringSetzen(PK.fill,PK.x,PK.z,0,PK.r,PK.r,.3);
  scene.add(PK.ring);scene.add(PK.fill);if(ORTE)ORTE.bau();
}
function punktWeg(){if(ORTE)ORTE.weg();if(!PK)return;for(const o of [PK.ring,PK.fill])if(o){scene.remove(o);o.geometry.dispose();o.material.dispose();}PK.ring=PK.fill=null;}
function punktTick(dt){
  if(BU){BU.tick(dt);return;}
  if(!PK||PK.fertig)return;if(ORTE)ORTE.tick(dt);if(ZIT){ZIT.tick(dt);if(PK.fertig||phase!=='schlacht')return;}
  const att=1-PK.seite;let a=0,d=0;
  for(const u of U){if(!aktiv(u)||Math.hypot(u.mx-PK.x,u.mz-PK.z)>PK.r)continue;if(u.side===att)a++;else d++;}
  PK.a=a;PK.d=d;
  if(a>0&&d===0){
    PK.uhr=Math.min(ORTE?ORTE.deckel():PK.zeit,PK.uhr+dt);
    if(!PK.besetzt){PK.besetzt=true;hinweis(att===0?(WA?'Der Marktplatz ist besetzt – halte ihn.':'Der Kreis ist besetzt – halte ihn.'):(WA?'Der Feind steht auf dem Marktplatz!':'Der Feind besetzt die Siedlung!'));}
    if(PK.uhr>=PK.zeit&&!(ORTE&&ORTE.stadtFaellt())&&!(ZIT&&ZIT.stadtFaellt())){PK.fertig=true;hinweis(ZIT&&ZIT.an?'Die Zitadelle ist genommen!':WA?(att===0?'Die Stadt ist erobert!':'Die Stadt ist gefallen!'):att===0?'Siedlung erobert!':'Die Siedlung ist gefallen!');ende(att===0?'sieg':'niederlage');return;}
  }else if(a===0){PK.uhr=Math.max(0,PK.uhr-dt*.5);if(PK.uhr===0)PK.besetzt=false;}
  if(PK.ring){const c=a>0&&d===0?FARBE[att]:FARBE[PK.seite];PK.ring.material.color.setHex(c);PK.fill.material.color.setHex(c);if(WA)for(const m of[PK.ring,PK.fill]){const q=m.material.color,l=q.r*.3+q.g*.59+q.b*.11;q.setRGB((l+(q.r-l)*.5)*.8+.06,(l+(q.g-l)*.5)*.8+.05,(l+(q.b-l)*.5)*.8+.03);}}
}
function punktKI(u){   // vorsichtig: Angreifer schicken nach Kampfbeginn 1-2 Nahkämpfer in den Kreis, der Verteidiger hält eine Einheit dort; true = Einheit ist damit beschäftigt
  if(!PK||PK.fertig||u.fern||u.gen||u.def.reit)return false;
  const L=U.filter(v=>v.side===u.side&&!v.fern&&!v.gen&&!v.def.reit&&aktiv(v));
  const n=u.side===PK.seite?(L.length>=2?1:0):(L.length>=4?2:L.length>=2?1:0),k=L.indexOf(u);
  if(n===0||k<0)return false;
  if(u.side===PK.seite){if(k!==L.length-1)return false;}
  else{if(!PK.los&&U.some(v=>v.engaged&&!gone(v)))PK.los=true;if(!PK.los||k>=n)return false;}
  if(Math.hypot(u.mx-PK.x,u.mz-PK.z)<PK.r*.6){halt(u);return true;}
  if(!(u.hasDest&&Math.hypot(u.destX-PK.x,u.destZ-PK.z)<25))befehl(u.i,PK.x,PK.z,u.side!==PK.seite);
  return true;
}
