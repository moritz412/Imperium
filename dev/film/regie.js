/* Film-Regie (läuft im Schlachtkern). Fester Zeitschritt, feste Saat: jede Einstellung ist einzeln wiederholbar. */
window.FILM=(()=>{
  let ALT=/[?&]alt=1/.test(location.search);   // alt=1: ohne die Massnahmen gegen Flimmern (nur zum Messen)
  let fuell=null,SZ,BW,BH,zeit=0,uhr=0,bildNr=0,saat=1,propsZeit=0;
  const PINS=[],echt=Math.random;
  const zufall=()=>{saat=(saat*16807)%2147483647;return saat/2147483647;};
  const mitSaat=f=>{Math.random=zufall;try{return f();}finally{Math.random=echt;}};
  const weich=k=>k<0?0:k>1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;

  /* ---- Helfer für die Einstellungen ---- */
  const leute=i=>{const u=U[i],a=[];for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_FLIEH)a.push(id);}return a;};
  function stell(i,x,z,f,unordnung){
    const u=U[i];if(!u)return;u.cx=u.mx=u.startX=u.destX=x;u.cz=u.mz=u.startZ=u.destZ=z;u.f=f;u.hasDest=false;u.zielF=f;
    for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0)continue;slotPos(u,s,id);const j=unordnung||0;sX[id]=_tx+(zufall()-.5)*j;sZ[id]=_tz+(zufall()-.5)*j;sR[id]=f;sWY[id]=0;sVX[id]=sVZ[id]=0;}
  }
  function front(ids,ax,az){let b=-1e9;for(const i of ids)for(const id of leute(i)){const v=sX[id]*ax+sZ[id]*az;if(v>b)b=v;}return b;}
  /* einzelner Mann an fester Stelle (Wächter, Fahnenträger): übrige der Einheit verschwinden */
  function einzel(i,x,z,f,h,rest){const L=leute(i);L.forEach((id,k)=>{if(k){sSt[id]=S_WEG;}});const id=L[0];PINS.push({id,x,z,f,h:h||0,u:U[i]});if(U[i].flag)U[i].flag.userData.weg=1;return id;}
  function pinnen(){for(const p of PINS){const u=p.u;u.cx=u.mx=p.x;u.cz=u.mz=p.z;u.f=p.f;u.hasDest=false;sX[p.id]=p.x;sZ[p.id]=p.z;sR[p.id]=p.f;sWY[p.id]=p.h;sVX[p.id]=sVZ[p.id]=0;}}
  /* n Figuren der Einheiten ids fallen lassen (Feld der Gefallenen) */
  function faelle(ids,anteil){for(const i of ids){const u=U[i],g=U.find(v=>v.side!==u.side);for(const id of leute(i))if(zufall()<anteil)sterbeDir(id,zufall()-.5,zufall()-.5,g,zufall()<.5?1:0);}}
  const rauchQ=[];   // stehende Rauch- und Dunstquellen: {x,y,z,gr,al,rate,art,steig}
  function rauch(q){rauchQ.push(Object.assign({acc:0},q));}
  function rauchSchritt(h){for(const q of rauchQ){q.acc+=h*q.rate;while(q.acc>=1){q.acc-=1;const x=q.x+(zufall()-.5)*(q.br||2),z=q.z+(zufall()-.5)*(q.tf||2);tlWolke(x,H(x,z)+q.y+zufall()*(q.hb||1),z,(q.wx||.5)+(zufall()-.5)*.6,q.steig==null?1.4:q.steig,(q.wz||0)+(zufall()-.5)*.6,q.leben||9,q.gr*(.7+zufall()*.6),q.al,q.art==null?1:q.art);}}}
  function marschStaub(h,k){if(!k)return;for(const u of U){if(gone(u)||u.sn<=0)continue;for(const id of leute(u.i)){const v=Math.hypot(sVX[id],sVZ[id]);if(v<1.1)continue;
    if(Math.random()<h*k*(sRt[id]?2.6:.16)*Math.min(3,v/1.3)){const bx=sX[id]-sVX[id]/v*(sRt[id]?1.8:.6),bz=sZ[id]-sVZ[id]/v*(sRt[id]?1.8:.6);if(Math.random()<(sRt[id]?.5:.3))schwaden(bx,bz,sRt[id]?2.6:1.4,.16);else staub(bx,bz,1,sRt[id]?1.7:.9,.26);}}}}
  /* z der Mauerlinie (Abstand d, >0 in der Stadt) bei x */
  const mz=(x,d)=>{for(let z=-120;z<150;z+=.25)if(wandD(z,x)>=(d||0))return z;return 0;};
  const krone=x=>H(x,mz(x,.3))+WA.h;
  /* Einheit i als lose Gruppe neu setzen: nur die Plätze P=[[x,z],…] bleiben, der Rest verschwindet */
  function streu(i,P,f){const L=leute(i),u=U[i];L.forEach((id,k)=>{if(k>=P.length){sSt[id]=S_WEG;return;}sX[id]=P[k][0];sZ[id]=P[k][1];sR[id]=f;sWY[id]=0;});let x=0,z=0;for(const p of P){x+=p[0];z+=p[1];}u.cx=u.mx=u.destX=x/P.length;u.cz=u.mz=u.destZ=z/P.length;u.f=f;u.hasDest=false;}
  const halten=ids=>{for(const i of ids){const u=U[i];u.stance='halten';befehl(i,u.cx,u.cz,false);}};
  const API=()=>({uhr:()=>spielzeit,leute,pos:id=>[sX[id],H(sX[id],sZ[id])+1.6,sZ[id]],streu,halten,mz,krone,U,H,WA,RI,stell,front,leute,einzel,faelle,rauch,befehl,angriff,sturm:(i,q)=>sturmBefehl(i,q),umHide,wehrAuf,fpSchalten,wandSchaden,wandOffen,schwaden,staub,tlWolke,PROPS,zufall,sterbeDir,STADT:STADTWAND,PI,fund:(k,x,z)=>FUND.leg(k,x,z,{farbe:0x8e2a20}),C,P_GAL,P_ANST,sRt,sX,sZ,sSt,S_FORM,S_WEG,PFUETZE,BFELD});

  /* ---- ein Rechenschritt ---- */
  function schrittEins(h){
    uhr+=h;
    if(SZ.stoss){spielzeit+=h;STOSS.schritt(h);staubEmission(h);TRITT.schritt();KTRIT.laden();staubSchritt(h);spritzSchritt(h);rauchSchritt(h);return;}   // Regie fuehrt, Kampfregeln stehen still
    schritt(h);pinnen();
    if(!SZ.heil)for(const u of U)if(u.state!=='flieht'&&!SZ.brechen)u.morale=Math.max(u.morale,u.def.mor*.85);
    marschStaub(h,SZ.staub==null?1:SZ.staub);rauchSchritt(h);
    if(SZ.jede)SZ.jede(h,zeit,API());
    staubEmission(h);TRITT.schritt();KTRIT.laden();if(FEU)FEU.bild(h);staubSchritt(h);spritzSchritt(h);
  }
  function vor(dt){if(dt<=0)return;const n=Math.max(1,Math.ceil(dt*48-1e-6)),h=dt/n;for(let k=0;k<n;k++)schrittEins(h);}

  /* ---- Kamera ---- */
  function kamera(K,t){
    const c=typeof K==='function'?K(t,API()):K,b=c.beben||0;
    const px=c.p[0]+(Math.sin(t*23)+Math.sin(t*37)*.5)*b,pz=c.p[2]+Math.cos(t*19)*b*.6,py=(c.abs?0:H(px,pz))+c.p[1]+(Math.sin(t*29)+Math.sin(t*17)*.6)*b;
    const l=[c.l[0],(c.abs?0:H(c.l[0],c.l[2]))+c.l[1],c.l[2]];
    return Object.assign({},c,{P:new THREE.Vector3(px,py,pz),L:new THREE.Vector3(...l)});
  }
  const HA_=(n,b)=>{let f=1,r=0;while(n>0){f/=b;r+=f*(n%b);n=n/b|0;}return r;};
  function anwenden(c,s,n){   // Linse, Kantenglättung und Sonne je Probe versetzt
    camera.near=c.nah||.5;camera.far=3400;camera.fov=c.fov;camera.aspect=BW/BH;camera.position.copy(c.P);camera.lookAt(c.L);camera.updateMatrixWorld();
    const f=c.f||c.P.distanceTo(c.L),a=c.auf||0;
    const r=Math.sqrt((s+.5)/n)*a,w=s*2.39996,ax=Math.cos(w)*r,ay=Math.sin(w)*r;
    const R=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),O=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
    camera.position.addScaledVector(R,ax).addScaledVector(O,ay);
    const px=BH/(2*Math.tan(c.fov*PI/360));
    camera.setViewOffset(BW,BH,-ax*px/f+(HA_(s+1,2)-.5),ay*px/f+(HA_(s+1,3)-.5),BW,BH);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(fuell){const v=c.P.clone().sub(c.L);v.y=0;v.normalize();fuell.position.copy(c.L).addScaledVector(v,60);fuell.position.y+=26;fuell.target.position.copy(c.L);fuell.target.updateMatrixWorld();fuell.updateMatrixWorld();}   // Aufhellung aus Kamerarichtung
    himmel.position.copy(camera.position);
    /* Schattenkarte der Sonne: Mitte und Ausdehnung je Kamera, je Probe leicht versetzt = weiche Schatten */
    const d=c.P.distanceTo(c.L),q=c.schatten||[c.L.x+(c.P.x-c.L.x)*.25,c.L.z+(c.P.z-c.L.z)*.25,Math.min(120,Math.max(22,d*.9))],ext=q[2],sc=sun.shadow.camera;
    sc.left=-ext;sc.right=ext;sc.top=ext;sc.bottom=-ext;sc.near=1;sc.far=900;sc.updateProjectionMatrix();shExt=ext;
    const jr=Math.sqrt((s+.5)/n)*(SZ.weich==null?.011:SZ.weich),jw=s*2.39996*1.7,T=new THREE.Vector3(q[0],H(q[0],q[1]),q[1]);
    sun.target.position.copy(T);sun.position.copy(SD).addScaledVector(LR,Math.cos(jw)*jr).addScaledVector(LU,Math.sin(jw)*jr).normalize().multiplyScalar(400).add(T);sun.target.updateMatrixWorld();sun.updateMatrixWorld();
    if(SONNE_AN)nahWerfer();
    ziel.set(c.L.x,H(c.L.x,c.L.z),c.L.z);dist=d;
  }
  function szeneBereit(t){
    for(const K of KIT)K.mat.userData.U.uTime.value=spielzeit;UWT.value=40+t;
    GRAS[0].uni.uCen.value.set((camera.position.x+ziel.x)/2,(camera.position.z+ziel.z)/2);GRAS[1].uni.uCen.value.set(ziel.x,ziel.z);
    nSchritt(1000*(50+t));lodUpdate(true);if(HSTADT)HSTADT.tick(camera);
    baueInstanzen();baueGeschosse();baueGeschuetze();try{markerUpdate(1000*(50+t));}catch(e){}
    if(WA&&WA.bild)WA.bild(spielzeit);
    for(const u of U){for(const o of[u.ring,u.auraR])if(o)o.visible=false;if(u.flag&&(u.flag.userData.weg||SZ.ohneFahnen&&!(u.traeger>=0)))u.flag.visible=false;}
    if(PK)for(const o of[PK.ring,PK.fill])if(o)o.visible=false;
    zielPfeil.visible=destPfeil.visible=false;
    tlHoch();PROPS.bild(propsZeit);PFUETZE.bild(t);
  }

  /* ---- ein Filmbild: n Proben über den offenen Verschluss (180 Grad). malen=false: nur rechnen (Vorlauf eines Teilstücks) ---- */
  function bild(k,T,n,dt,malen){
    return mitSaat(()=>{
      const K=SZ.kams[k],tempo=SZ.tempo?SZ.tempo(T):1,offen=dt*(SZ.verschluss||.5);
      const bildschirm=f=>{Math.random=echt;try{f();}finally{Math.random=zufall;}};   // Zeichnen darf die Saat der Rechnung nicht verbrauchen
      if(malen)bildschirm(()=>OPTIK.start(BW,BH));
      for(let s=0;s<n;s++){
        const d=s?offen/(n-1||1):0;zeit=T+offen*(s/Math.max(1,n-1));propsZeit+=d*tempo;vor(d*tempo);
        const c=kamera(K,zeit);if(!ALT&&c.korn==null)c.o=Object.assign({korn:.25},c.o);anwenden(c,s,n);szeneBereit(zeit);
        if(malen)bildschirm(()=>{if(s===0&&SPIEGEL.an){SPIEGEL.zeichne();SPIEGEL.zeichne();}
          PFUETZE.spiegeln();OPTIK.probe(n,Object.assign({zeit:zeit},SZ.o,c.o),ALT?s+n*bildNr:s);});   // Nebel-Streuung je Bild gleich: sonst rauscht und flimmert der Dunst
      }
      let url=null;
      if(malen){bildschirm(()=>OPTIK.ende(Object.assign({zeit:T+bildNr*.04},ALT?{}:{korn:.25},SZ.o,K.o||{},typeof K==='function'?kamera(K,zeit).o:{})));url=renderer.domElement;}
      bildNr++;zeit=T+dt;const rest=dt-offen;propsZeit+=rest*tempo;vor(rest*tempo);
      return url;
    });
  }

  /* Spiesse und Piken: Schaefte etwas dicker (unter einem Bildpunkt flimmern sie), bei den Film-Pikenieren das Ende hinter der Hand kuerzer (ragte in den Hintermann) */
  function schaefte(){const fertig=new Set();KIT.forEach((K,ki)=>{const pike=ki===KITIX.M2_pike||ki===KITIX.M2_gewalthaufe;
    for(const m of[...K.im,K.sch]){if(!m)continue;const g=m.geometry,P=g.attributes.position,B=g.attributes.aBone,G=g.attributes.aWeight;if(!B||fertig.has(P))continue;fertig.add(P);
      const L=[];for(let i=0;i<P.count;i++)if(B.getX(i)===22&&G.array[i*4]>250)L.push(new THREE.Vector3().fromBufferAttribute(P,i));else L.push(null);
      const W=L.filter(Boolean);if(W.length<6)continue;const weit=q=>W.reduce((a,p)=>p.distanceToSquared(q)>a.distanceToSquared(q)?p:a,W[0]);
      let a=weit(W[0]),b=weit(a);if(b.y<a.y){const t=a;a=b;b=t;}const d=b.clone().sub(a),len=d.length();if(len<1.7)continue;
      const hand=pike?.30:0,v=new THREE.Vector3(),q=new THREE.Vector3();
      L.forEach((p,i)=>{if(!p)return;let t=v.copy(p).sub(a).dot(d)/(len*len);q.copy(a).addScaledVector(d,t);const quer=v.copy(p).sub(q);if(quer.length()>.13||pike&&Math.abs(t-hand)<.05)return;
        if(pike&&t<hand)t=hand-(hand-t)*.5;quer.multiplyScalar(1.55);P.setXYZ(i,a.x+d.x*t+quer.x,a.y+d.y*t+quer.y,a.z+d.z*t+quer.z);});
      P.needsUpdate=true;}});}
  async function laden(sz,w,h){
    SZ=sz;BW=w;BH=h;ALT=ALT||!!sz.alt;
    const G={id:'film',n:'Film',seiten:['A','B'],text:'',einheiten:SZ.heer.map(e=>Object.assign({},e))};
    GEFECHTE.unshift(G);const warte=beginne(G,'hoch');let an=true;(function r(){if(!an)return;schleife(performance.now());requestAnimationFrame(r);})();
    await warte;an=false;
    await new Promise(r=>setTimeout(r,200));
    if(SZ.vorher)await SZ.vorher(API());
    mitSaat(()=>{
      saat=4242+(SZ.saat||0)*7919;
      STUFE=Object.assign({},STUFEN.hoch,{f0:SZ.f0||110,f1:SZ.f1||320,fmax:100000,blob:2});lodR=SZ.baumNah||170;
      NACHB.setze(false);renderer.setPixelRatio(1);renderer.setSize(BW,BH,false);
      if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.mapSize.setScalar(SZ.schattenKarte||4096);sun.shadow.radius=1;sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=true;
      $('lade').style.display='none';WURZ.style.display='none';
      document.body.appendChild(renderer.domElement);renderer.domElement.style.cssText='position:fixed;left:0;top:0;width:'+BW+'px;height:'+BH+'px;display:block';
      if(SONNE.faellig)SONNE.backe(true);
      pMax=PN;WOLKEN.leer(PN);KLEIN.leer(SN);
      if(!ALT)schaefte();
      if(SZ.fuell){fuell=new THREE.DirectionalLight(SZ.fuell[0],SZ.fuell[1]);scene.add(fuell,fuell.target);}
      if(SZ.rauchNah){tlMat.vertexShader=tlMat.vertexShader.replace('smoothstep(3.,14.,d)','smoothstep(.8,4.5,d)');tlMat.needsUpdate=true;}   // Kamera fliegt durch den Rauch
      phase='schlacht';pausiert=false;KIS[0]=KIS[1]=false;tickAcc=0;kiAcc=0;
      if(WA){WA.ram=false;WA.tow=false;WA.towQ=WA.towU=null;WA.lad=!!SZ.leitern;WA.ramAsche=0;if(WA.neu)WA.neu(null);}
      if(SZ.stoss)STOSS.los(API(),SZ.stoss(API()));else SZ.los(API());
      /* Vorlauf */
      uhr=0;zeit=-1;const h_=1/30;
      while(uhr<(SZ.vorMax||SZ.vor||0)){schrittEins(h_);if(SZ.bis&&SZ.bis(front,U))break;}
      window.VORLAUF=Math.round(uhr*100)/100;zeit=0;bildNr=0;
      if(SZ.dann)SZ.dann(API());
    });
  }
  /* Prüfsumme über Lage, Blick und Zustand aller Figuren: gleiche Zahl auf zwei Rechnern = wiederholbar */
  const summe=()=>{let h=0;for(const u of U)for(const id of leute(u.i))h=(Math.imul(h,31)+Math.round(sX[id]*100)*7+Math.round(sZ[id]*100)*3+Math.round(sR[id]*100)+sSt[id]+Math.round(sVar[id]))|0;return{h,uhr:Math.round(uhr*100)/100,spielzeit:Math.round(spielzeit*1000)/1000,saat};};
  return{laden,bild,summe,ev:code=>eval(code),   // nur Messung: Blick in den Kern
    info:()=>({pakete:U.filter((u,i)=>i%4===0).map(u=>u.def.pakId),vorlauf:window.VORLAUF,einheiten:U.length,figuren:U.reduce((s,u)=>s+leute(u.i).length,0),...OPTIK.info,fern:U.filter(u=>u.fern).slice(0,4).map(u=>[u.i,u.fern.typ,!!u.fp,u.fZ,!!u.wZ,u.state,u.mun]),front:WA?[-90,-60,-30,0,30,60,90].map(x=>{for(let z=-150;z<120;z++)if(wandD(z,x)>=0)return[x,z];return[x,null];}):null,sonne:SD.toArray().map(v=>+v.toFixed(2)),
      spitzen:[0,1].map(sd=>U.filter(u=>u.side===sd).slice(0,6).map(u=>[u.i,Math.round(u.cx),Math.round(u.cz),u.state]))}),
    png:()=>renderer.domElement.toDataURL('image/png'),jpg:()=>renderer.domElement.toDataURL('image/jpeg',.94),
    gang(sek){mitSaat(()=>{for(let t=0;t<sek-1e-6;t+=1/30){vor(1/30*(SZ.tempo?SZ.tempo(zeit):1));zeit+=1/30;propsZeit+=1/30;}});}};
})();
