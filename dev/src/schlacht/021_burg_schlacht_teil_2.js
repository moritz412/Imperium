/* ====================================================================================================
   Burg in der Schlacht, Teil 2: Höfe nacheinander, Führung des Computers, Finale am Bergfried (27.12.2026). Regeln und Zahlen: dev/docs/regeln_belagerung.md B und C
   ==================================================================================================== */
if(BU){(()=>{
  const GRABEN_D=24,ERGEBEN=30,T_HOF=15,MAX=2,TURM_R=42,TURM_T=4,MUT=.4,T_FEUER=20,T_STURM=30,n=BU.n,att=1-WA.seite,vert=WA.seite,V0=GEL.mauer.schaden||0;
  const FU=BU.P.fuehrung,NAME=FU?FU.name:n===3?['Zwinger','Vorburg','Kernburg']:['Kernburg'],DEN=FU?FU.den:n===3?['den Zwinger','die Vorburg','die Kernburg']:['die Kernburg'],NOM=FU?FU.nom:n===3?['Der Zwinger','Die Vorburg','Die Kernburg']:['Die Kernburg'];
  const TN=FU?FU.turm:{n:'Bergfried',kurz:'Bergfried',im:'im Bergfried',der:'Der Bergfried',den:'den Turm'};
  const {TO,ST}=BU.WERTE,w=(x,z)=>BU.toW(x,z),bf=BU.P.tuerme.find(t=>t.id==='bergfried');
  const tor=k=>WA.L.find(q=>!q.k&&q.ring===k),stelle=k=>WA.L.find(q=>q.stelle&&q.ring===k)||null;
  /* Punkte je Hof: hinter dem Tor, hinter der Sturmstelle, Mitte (Burgmeter) */
  const inn=(g,d)=>[g.x-g.n[0]*d,g.z-g.n[1]*d];
  const POST=FU?FU.post:n===3?[[inn(TO[0],8),[42.5,14]],[inn(TO[1],11),[20,6]],[[-23.5,-6],[-24,-10]]]:[[inn(TO[0],11),[-15,3.5]]];
  const HINTEN=FU?FU.hinten:n===3?[[8,24.5],[4,2],[-33,-9]]:[[-32,-9.5]],MITTE=FU?FU.mitte:n===3?[[44,8],[20,-2],[-26,-5]]:[[-18,-4]];
  const PT=L=>L.map(p=>{const q=w(p[0],p[1]);return q;});const Wpost=POST.map(PT),Whint=PT(HINTEN),Wmit=PT(MITTE);
  const S=BU.st={kt:2,kj:0,hof:0,uhr:0,zur:0,a:0,d:0,fin:null,turmZ:0,z0:0,abgelehnt:false,turm:0,erg:null,verl:0};
  const TW=(()=>{const p=w(bf.x,bf.z);return{x:p[0],d:.01,h:27+BU.P.tuerme[0].boden*0,q:{x:p[0],z:p[1],nx:0,nz:0,tx:0,tz:0}};})();
  TW.h=bf.boden+bf.hoehe+BU.Y0-H(TW.q.x,TW.q.z);
  const boden_=u=>aktiv(u)&&!u.wehr&&u.sn>0,zoneU=u=>BU.zone(u.mx,u.mz),imHof=(s,k)=>U.filter(u=>u.side===s&&boden_(u)&&zoneU(u)===k+1);
  const nah=u=>!u.gen&&!u.art&&!u.ele&&!(u.fern&&u.mun>0);
  BU.v=u=>(BU.cu=u,u.side===WA.seite)?2:u.reit||u.ele||u.art?0:1;
  const ziel=(u,x,z,lauf,r)=>{if(Math.hypot(u.cx-x,u.cz-z)<(r||3)){if(u.hasDest&&u.atkT<0)halt(u);return;}if(u.atkT<0&&u.hasDest&&Math.hypot(u.destX-x,u.destZ-z)<2.5)return;befehlRoh(u,x,z,lauf);};
  const befehlRoh=(u,x,z,lauf)=>{u.wA=u.wZ=u.wehrZ=null;u.wQ=false;if(u.gr)GER.lass(u);wehrAb(u);BU.push(x,z,1.2,BU.v(u));u.zielF=u.festF=null;u.atkT=-1;u.fBef=-1;u.rueck=u.zurueck=u.loesen=false;u.destX=_hx;u.destZ=_hz;u.hasDest=true;u.run=!!lauf&&!u.faNoRun;};
  BU.neuStand=()=>{Object.assign(S,{kt:2,kj:0,stumm:false,alt:0,hof:0,uhr:0,zur:0,a:0,d:0,fin:null,turmZ:0,abgelehnt:false,turm:0,erg:null,imTurm:[]});BU.front=0;BU.offen.fill(false);BU.leiter.fill(false);for(const q of WA.L){q.offen=q.leiter=q.innen=false;}WA.o.length=0;if(BRE)BRE.reset();BU.neuNetz();tafelZu();marke();};
  const marke=()=>{if(!PK)return;const k=Math.min(S.hof,n-1);PK.x=Wmit[k][0];PK.z=Wmit[k][1];PK.r=9;PK.zeit=T_HOF;if(PK.ring){PK.ring.visible=PK.fill.visible=false;}};
  /* ---- Aufstellung: je Hof zwei Nahkämpfer, der Rest hinten; Schützen auf der nächsthöheren Mauer ---- */
  BU.aufstellen=()=>{let i=0,f=0;SW.neu(true);const D=ROSTER.filter(r=>r.s===vert);for(const r of D){if(r.wandOk)continue;r.wandOk=1;let p;const fern=r.werte.fern&&!r.werte.art;
      if(r.verst)p=Whint[n-1];else if(r.tag==='gen'||r.werte.reit||r.werte.art||r.werte.ele)p=[Whint[n-1][0]+(i%2?5:-5)*0,Whint[n-1][1]];else if(fern){const k=Math.min(n-1,1);p=Wmit[k];f++;}else{const k=Math.min(n-1,i>>1),j=i-k*2;p=j<2?Wpost[k][j]:Whint[n-1];i++;}
      r.x=p[0];r.z=p[1];}
    for(const r of ROSTER){if(r.s===vert||r.verst||r.wandOk)continue;r.wandOk=1;const b=BU.toB(r.x,r.z),mx=BU.P.sporn(BU.GX+80)-12,bz=Math.max(-mx,Math.min(mx,b[1])),tief=Math.max(0,Math.min(84,b[0]-BU.GX)-40),x=Math.min(BU.GX+170,SW.linie(bz)+(r.werte.fern&&!r.werte.art?7:12)+tief*.5),q=w(x,bz);r.x=q[0];r.z=q[1];}};   // hinter der Schussweite der Burg
  BU.aufMauer=()=>{S.n0=0;for(const u of U)if(u.side===vert)S.n0+=u.np;const F=U.filter(u=>u.fern&&wehrGeht(u)&&!u.ank);for(const u of F){const q=mauerFuer(u);if(q)wehrAuf(u,q,true);}postenGraben(F);SW.neu();for(const u of U)if(u.side===vert&&u.wehr==null){const k=Wpost.findIndex(L=>L.some(p=>Math.hypot(p[0]-u.cx,p[1]-u.cz)<1));u.hofZ=k<0?n-1:k;}};
  /* Liegt ein Graben vor der Mauer, sieht die Burg die Faschinen: ein Schützentrupp steht von Anfang an darüber (31.12.: seit jeder Mann einzeln über die Leiter steigt, kam er sonst erst, wenn der Graben halb voll war) */
  const postenGraben=F=>{const g=BRE&&BRE.gr[0];if(!g||!F.length)return;const d=q=>Math.hypot(q.x-g.q.x,q.z-g.q.z),nah_=u=>u.wehr&&d(u.wehr)<GRABEN_D;const u=F.find(nah_)||F[0];
    if(!nah_(u)){const q=WA.L.filter(q=>q.wehr&&!q.nurBr&&q.ring>=S.hof&&d(q)<GRABEN_D&&wehrFrei(q,u)).sort((a,b)=>d(a)-d(b))[0];if(!q)return;wehrAuf(u,q,true);}u.umz=g;};
  const mauerFuer=u=>{const r0=Math.min(n-1,n===1||BU.P.kniff&&BU.P.kniff.art==='kreuz'?S.hof:S.hof+1);return WA.L.filter(q=>q.wehr&&!q.nurBr&&q.ring>=r0&&wehrFrei(q,u)).sort((a,b)=>(a.ring-b.ring)*3+b.wert-a.wert)[0]||null;};
  BU.aufWehr=(q,u)=>q.wehr&&!q.nurBr&&q.ring>=S.hof;
  /* ---- Kniff der Bauweise ---- */
  const KN=BU.P.kniff,KT=KN&&KN.tuerme.map(t=>{const p=w(t[0],t[1]),q={x:p[0],z:p[1],nx:0,nz:0,tx:0,tz:0};return{x:p[0],d:.01,h:t[2],q};});
  const turmFeuer=(T,Z,reich)=>{const u0=U.find(u=>u.side===vert&&aktiv(u));let b=null,bd=reich;for(const v of Z){const d=Math.hypot(v.mx-T.x,v.mz-T.q.z);if(d<bd){bd=d;b=v;}}if(!u0||!b)return false;const q0=gHead[0];turmSchuss(T,ECHT_FERN.pfeil,u0,b);gS[q0]=vert;return true;};
  function kniff(dt,k,A){if(!KN)return;
    if(KN.art==='albarrana'){if(S.stumm||k!==KN.hof)return;const f=KT[0];
      if(U.some(u=>u.side===att&&boden_(u)&&Math.hypot(u.mx-f.x,u.mz-f.q.z)<10.5)){if((S.alt=(S.alt||0)+dt)>=8){S.stumm=true;ereignis('horn',f.x,f.q.z);hinweis(att===0?'Der Albarrana-Turm schweigt: Sein Zugang ist genommen.':'Der Albarrana-Turm ist abgeschnitten!');}return;}
      if((S.kt-=dt)>0)return;S.kt=KN.takt;turmFeuer(f,A.concat(U.filter(u=>u.side===att&&boden_(u)&&zoneU(u)===0)),KN.reich);return;}
    if(KN.art==='flanke'){if(k!==KN.hof||(S.kt-=dt)>0)return;S.kt=KN.takt/2;S.kj=(S.kj|0)+1;turmFeuer(KT[S.kj%KT.length],A.concat(U.filter(u=>u.side===att&&boden_(u)&&zoneU(u)===0)),KN.reich);return;}
    if(KN.art==='kreuz'){if(k!==KN.hof||!A.length||(S.kt-=dt)>0)return;S.kt=KN.takt;S.kj=(S.kj|0)+1;turmFeuer(KT[S.kj%KT.length],A,48);}}
  /* ---- Uhr des Hofs, Bergfried ---- */
  BU.tick=dt=>{
    marke();if(PK.fertig)return;
    if(S.fin){finTick(dt);return;}
    {const t=tor(S.hof);if(t.hp!==S.torHp){S.torHp=t.hp;stillT=0;WA.kT=0;}}   // wer das Tor rammt, gibt nicht auf (31.12.: der Computer brach den Sturm sonst nach drei Minuten ohne Gefallene ab)
    for(const u of U){if(u.side!==vert||u.state!=='flieht'||!zoneU(u)){u.abgT=0;continue;}if((u.abgT=(u.abgT||0)+dt)>ERGEBEN)ergeben(u);}
    const k=S.hof,A=imHof(att,k),D=imHof(vert,k);S.a=PK.a=A.length;S.d=PK.d=D.length;
    if(k===n-1){for(const u of D)if(u.morale<u.def.mor)u.morale=Math.min(u.def.mor,u.morale+MUT*dt);   // Bergfried: Mut und Pfeile, solange der Kernhof umkämpft ist
      if(A.length&&(S.turmZ-=dt)<=0){S.turmZ=TURM_T;const u0=U.find(u=>u.side===vert&&aktiv(u));let b=null,bd=TURM_R;for(const v of A){const d=Math.hypot(v.mx-TW.x,v.mz-TW.q.z);if(d<bd){bd=d;b=v;}}if(u0&&b){const q0=gHead[0];turmSchuss(TW,ECHT_FERN.pfeil,u0,b);gS[q0]=vert;}}}
    kniff(dt,k,A,D);
    if(k===n-1&&A.length&&BU.offen.concat(BU.leiter).some(Boolean)&&!U.some(u=>u.side===vert&&u.state==='wartet')){let m=0;for(const u of U)if(u.side===vert&&aktiv(u))m+=u.strength;if(m<=Math.max(12,S.n0*.09)){finale();return;}}   // der letzte Rest rettet sich in den Turm
    if(A.length&&!D.length){S.uhr+=dt;if(S.uhr>=T_HOF)genommen(k);}else if(!A.length&&S.uhr>0)S.uhr=Math.max(0,S.uhr-dt*.5);
    if(k>0&&!S.fin){const a=imHof(att,k-1).length,d=imHof(vert,k-1).length;if(d&&!a){S.zur+=dt;if(S.zur>=T_HOF){S.zur=0;S.uhr=0;S.hof=BU.front=k-1;BU.neuNetz();ereignis('horn',PK.x,PK.z);mut(vert);hinweis(vert===0?NAME[k-1]+' zurückerobert!':'Der Feind hat '+DEN[k-1]+' zurückgeholt.');}}else S.zur=0;}
    PK.uhr=S.uhr;PK.besetzt=S.uhr>0;marke();
  };
  /* Wer in der Burg flieht, kommt nicht hinaus: nach einer Weile legt er die Waffen nieder (31.12.: drei Flüchtende in einer Ecke hielten eine Schlacht offen, die Angreifer standen ewig „im Kampf“) */
  const raus=(u,k)=>{u.gefangen=(u.gefangen||0)+k;u.wehr=null;u.strength=0;for(let q=0;q<PRO;q++){const id=u.i*PRO+q;if(sSt[id]<=S_FLIEH)sSt[id]=S_WEG;}u.occ.fill(-1);u.state='geflohen';u.engaged=false;u.atkT=-1;u.hasDest=false;};
  const ergeben=u=>{raus(u,u.strength);if(att===0)hinweis(u.name+' legen die Waffen nieder.');};
  const mut=s=>{for(const u of U){if(!aktiv(u))continue;if(u.side===s)u.morale=Math.min(u.def.mor,u.morale+3);else u.morale-=3;}};
  function genommen(k){S.uhr=0;S.zur=0;stillT=0;WA.kT=0;zaehler.orte=(zaehler.orte||0)+1;ereignis('horn',PK.x,PK.z);mut(att);
    if(k===n-1){finale();return;}
    S.hof=BU.front=k+1;BU.neuNetz();for(const u of U){if(u.wehr&&u.wehr.ring===k)wehrAb(u);if(u.side===vert&&(u.hofZ||0)<=k)u.hofZ=k+1;if(u.side===att)u.wA=null;}
    hinweis(att===0?NAME[k]+' genommen. Jetzt '+DEN[k+1]+'!':NOM[k]+' ist verloren! Haltet '+DEN[k+1]+'.');marke();}
  /* ---- Finale: die letzte Besatzung sitzt im Bergfried ---- */
  function finale(){if(S.fin)return true;const L=U.filter(u=>u.side===vert&&!gone(u)),F=U.filter(u=>u.side===vert&&u.state==='geflohen'&&u.fled>0);let m=S.turm;S.imTurm=S.imTurm||[];
    for(const u of L){const k=Math.min(u.strength,Math.max(0,60-m));if(!S.imTurm.includes(u))S.imTurm.push(u);u.turmN=(u.turmN||0)+k;u.fled+=u.strength-k;m+=k;u.wehr=null;u.strength=0;for(let q=0;q<PRO;q++){const id=u.i*PRO+q;if(sSt[id]<=S_FLIEH)sSt[id]=S_WEG;}u.occ.fill(-1);u.state='geflohen';u.engaged=false;u.atkT=-1;u.hasDest=false;}
    if(m<20)for(const u of F){const k=Math.min(u.fled,20-m);if(k<=0)continue;if(!S.imTurm.includes(u))S.imTurm.push(u);u.turmN=(u.turmN||0)+k;u.fled-=k;m+=k;}
    S.turm=m;if(m<3){for(const u of S.imTurm){const k=u.turmN||0;u.turmN=0;u.gefangen=(u.gefangen||0)+k;}S.erg={wahl:'leer',turm:m,gefallen:0,gefangen:m,entkommen:0,schaden:false,abgelehnt:false};PK.fertig=true;ende(att===0?'sieg':'niederlage');return true;}   // niemand mehr da, der den Turm halten könnte
    const Z=U.filter(u=>u.side===att&&aktiv(u));for(const u of Z){u.wA=null;halt(u);}
    S.mor=L.length?L.reduce((s,u)=>s+Math.max(0,u.morale)/u.def.mor,0)/L.length:.2;S.fin={t:0,ph:S.abgelehnt?'wahl2':'wahl',dauer:0,warte:2};stillT=0;
    hinweis(att===0?'Die letzten '+S.turm+' Mann haben sich '+TN.im+' verschanzt.':'Eure letzten '+S.turm+' Mann stehen '+TN.im+'.');if(!KIS[att])tafel(S.fin.ph);return true;}
  BU.finale=finale;
  const gruende=()=>[S.mor>=.5,BU.B.vorrat!=null?BU.B.vorrat>=2:V0<.5,U.some(u=>u.side===vert&&u.state==='wartet')||!!BU.B.entsatz];
  BU.wahl=was=>{const F=S.fin;if(!F)return false;
    if(was==='abzug'){if(F.ph!=='wahl')return false;tafelZu();if(KIS[vert]){if(gruende().filter(Boolean).length>=2){ablehnen();}else schluss('abzug');}else{F.ph='antwort';tafel('antwort');}return true;}
    if(was==='annehmen'&&F.ph==='antwort'){tafelZu();schluss('abzug');return true;}
    if(was==='ausharren'&&F.ph==='antwort'){tafelZu();ablehnen();return true;}
    if((was==='feuer'||was==='sturm')&&(F.ph==='wahl'||F.ph==='wahl2')){tafelZu();F.ph=was;F.t=0;F.dauer=was==='feuer'?T_FEUER:T_STURM;F.tote=0;hinweis(was==='feuer'?(att===0?'Reisig und Pech an die Tür. Es brennt!':'Sie legen Feuer an '+TN.den+'!'):(att===0?'Sturm auf '+TN.den+'!':'Sie stürmen '+TN.den+'!'));ereignis('kriegsgeschrei',TW.x,TW.q.z);return true;}
    return false;};
  function ablehnen(){const F=S.fin;S.abgelehnt=true;F.ph='wahl2';F.warte=2;hinweis(vert===0?'Ihr harrt aus.':'Sie lehnen den Abzug ab und harren aus.');if(!KIS[att])tafel('wahl2');}
  function finTick(dt){const F=S.fin;stillT=0;WA.kT=0;
    if(U.some(u=>u.side===vert&&aktiv(u))){tafelZu();S.fin=null;S.hof=BU.front=n-1;S.uhr=0;hinweis(vert===0?'Entsatz! Der Kampf um '+(FU?DEN[n-1]:'den Kernhof')+' geht weiter.':'Der Feind bekommt Entsatz. Der Kampf um '+(FU?DEN[n-1]:'den Kernhof')+' geht weiter.');for(const u of U)if(u.side===vert)u.hofZ=n-1;return;}
    if(!U.some(u=>u.side===att&&aktiv(u))){tafelZu();ende(vert===0?'sieg':'niederlage');return;}
    if(F.ph==='wahl'||F.ph==='wahl2'){if(KIS[att]&&(F.warte-=dt)<=0){let a=0,b=0;for(const u of U)if(u.side===att){a+=u.np;b+=u.strength;}if(F.ph==='wahl'&&b<a*.5)BU.wahl('abzug');else BU.wahl(BU.B.pluendert?'feuer':'sturm');}return;}
    if(F.ph!=='feuer'&&F.ph!=='sturm')return;
    F.t+=dt;PK.uhr=F.t/F.dauer*T_HOF;
    if((F.rauch=(F.rauch||0)-dt)<=0){F.rauch=F.ph==='feuer'?.12:.9;const a=Math.random()*TAU,y=H(TW.x,TW.q.z);if(F.ph==='feuer'){const oben=Math.random()<.6,h=oben?TW.h*Math.min(1,.3+F.t/9):9+Math.random()*3,c=Math.cos(a),e=Math.sin(a);for(const fl of[0,1]){if(fl&&Math.random()<.35)continue;const px=TW.x+c*(oben?3.2:5.3),pz=TW.q.z+e*(oben?3.2:5.3),py=y+h+fl*.4;if(fl){tl(KLEIN,px,py,pz,c*.4,1.6,e*.4,.35+Math.random()*.4,1.8+Math.random()*1.2,.95,2,y-9);tl(KLEIN,px,py,pz,c*(.6+Math.random()),2+Math.random()*2.5,e*(.6+Math.random()),.8+Math.random(),.09,1,5,y-9);}else tl(WOLKEN,px,py,pz,c*.4,2.4+Math.random()*1.4,e*.4,5+Math.random()*3,3.6+Math.random()*2.4,.6,1,y-20);}}   // Flammen an Tür und Luken, Rauch über dem Turm
      else ereignis('schild',TW.x,TW.q.z);}
    if(F.ph==='sturm'){const soll=Math.floor(S.turm*Math.min(1,F.t/F.dauer));if(F.tote<soll){F.tote++;const L=U.filter(u=>u.side===att&&aktiv(u)&&nah(u)).sort((a,b)=>Math.hypot(a.mx-TW.x,a.mz-TW.q.z)-Math.hypot(b.mx-TW.x,b.mz-TW.q.z)),u=L[0];if(u&&u.strength>1){for(let q=0;q<30;q++){const id=u.occ[(Math.random()*u.np)|0];if(id>=0&&sSt[id]<=S_KAMPF){sterbeDir(id,0,1,S.imTurm[0]||u,1);break;}}}}}
    if(F.t>=F.dauer)schluss(F.ph);}
  function schluss(was){const m=S.turm,tot=was==='feuer'?Math.ceil(m/2):0,frei=was==='abzug'?m:0,gef=m-tot-frei;S.erg={wahl:was,turm:m,gefallen:tot,gefangen:gef,entkommen:frei,schaden:was==='feuer',abgelehnt:S.abgelehnt};
    let t=tot;for(const u of S.imTurm){const k=u.turmN||0;u.turmN=0;const a=Math.min(k,Math.ceil(tot*k/m),t);t-=a;u.gef+=a;gefallen[u.side]+=a;if(was==='abzug')u.fled+=k;else u.gefangen=(u.gefangen||0)+k-a;}
    S.fin=null;PK.fertig=true;tafelZu();ende(att===0?'sieg':'niederlage');}
  Object.defineProperty(BU,'stand',{get:()=>({hof:S.hof,von:n,name:NAME[Math.min(S.hof,n-1)],uhr:+S.uhr.toFixed(1),a:S.a,d:S.d,offen:BU.offen.slice(),leiter:BU.leiter.slice(),finale:S.fin?S.fin.ph:null,turm:S.turm,ergebnis:S.erg})});
  BU.imTurm=()=>S.fin?S.turm||0:0;
  BU.schild=ich=>{const k=Math.min(S.hof,n-1),F=S.fin;if(F)return[TN.kurz,F.ph==='feuer'||F.ph==='sturm'?'noch '+Math.ceil(F.dauer-F.t)+' s':'Die letzten '+S.turm+' Mann'];
    const q=stelle(k),auf=BU.offen[k]||BU.leiter[k];return[NAME[k]+(ich?' einnehmen':' halten'),S.uhr>0?'noch '+Math.ceil(T_HOF-S.uhr)+' s'+(S.a&&S.d?', umkämpft':''):ich?(auf?T_HOF+' s ohne Feind im Hof stehen':q&&WA.lad?(q.graben&&!q.graben.voll?'Tor aufbrechen oder Graben füllen, dann Leitern':'Tor aufbrechen oder Leitern anlegen'):'Erst das Tor aufbrechen'):'Kein Feind darf '+T_HOF+' s allein im Hof stehen'];};
  BU.leiste=()=>{const F=S.fin;return F?TN.kurz+(F.dauer?': noch '+Math.max(0,Math.ceil(F.dauer-F.t))+' s':''):NAME[Math.min(S.hof,n-1)]+(S.uhr>0?': noch '+Math.ceil(T_HOF-S.uhr)+' s':'');};
  BU.endText=sieg=>{const e=S.erg,z=[];if(!e)return sieg?(att===0?'Die Burg ist dein.':'Die Burg hat standgehalten.'):(att===0?'Dein Heer ist an der Burg gescheitert.':'Die Burg ist gefallen.');z.push(sieg?'Die Burg ist dein.':'Die Burg ist gefallen.');z.push(e.wahl==='leer'?TN.der+' stand leer.':e.wahl==='abzug'?e.turm+' Mann zogen frei ab.':e.wahl==='feuer'?TN.der+' brannte aus, '+e.gefangen+' Mann gefangen.':TN.der+' wurde gestürmt, '+e.gefangen+' Mann gefangen.');return z.join(' ');};
  /* ---- Tafel ---- */
  let tf=null;const txtG=()=>{const g=gruende();return[['Mut',g[0]],['Vorräte',g[1]],['Entsatz',g[2]]];};
  const tafelZu=()=>{if(tf)tf.style.display='none';};BU.tafelWeg=tafelZu;
  function tafel(art){if(!tf){const st=document.createElement('style');st.textContent='#esch #burgtafel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;background:var(--holz);border:1px solid #e8c98a40;border-radius:12px;box-shadow:0 20px 60px #000d,inset 0 1px 0 #ffffff12;padding:16px 24px 18px;width:min(400px,90vw);max-height:94vh;overflow:auto;z-index:5;pointer-events:auto;text-align:center}#esch #burgtafel h2{margin:0;font:700 28px/1.15 var(--f1);color:var(--gold)}#esch #burgtafel p{margin:2px 0 10px;color:var(--mut);font-size:15px}#esch #burgtafel .plak{display:flex;flex-direction:row;width:100%;gap:14px;text-align:left;padding:7px 0;border-top:1px solid #ffffff14;font-size:18px}#esch #burgtafel .plak i{flex:none;margin:0}#esch #burgtafel .plak small{position:static;width:auto;height:auto;opacity:1;overflow:visible;white-space:normal;display:block;font:500 14px/1.25 var(--f2);color:var(--mut)}#esch #burgtafel .gr{display:flex;justify-content:center;gap:18px;margin:0 0 10px;font:600 14px var(--f2)}#esch #burgtafel .gr b{color:#8a8478;font-weight:600}#esch #burgtafel .gr b.ja{color:var(--gold)}';
      tf=document.createElement('div');tf.id='burgtafel';$('ende').parentNode.append(st,tf);}
    const K=(id,sy,t,k)=>'<button class="plak" data-w="'+id+'"><i><img alt="" src="'+SYMB[sy]+'"></i><span><b>'+t+'</b><small>'+k+'</small></span></button>';
    tf.innerHTML='<h2>'+TN.kurz+'</h2>'+(art==='antwort'?'<p>Der Feind bietet deinen letzten '+S.turm+' Mann freien Abzug.</p><div class="gr">'+txtG().map(g=>'<b class="'+(g[1]?'ja':'')+'">'+g[0]+(g[1]?' gut':' schlecht')+'</b>').join('')+'</div>'+K('annehmen','rueckzug','Abziehen','Die Männer entkommen, die Burg ist verloren')+K('ausharren','halten','Ausharren','Fällt der Turm, sind alle tot oder gefangen')
      :'<p>'+(art==='wahl2'?'Sie lehnen den Abzug ab. ':'')+S.turm+' Mann halten '+TN.den+'.</p>'+(art==='wahl'?K('abzug','weiter','Freien Abzug anbieten','Keine Verluste, die Besatzung entkommt'):'')+K('feuer','anfeuern','Feuer legen','20 s, keine Verluste, der Turm brennt aus')+K('sturm','angreifen','Stürmen','30 s, etwa '+S.turm+' eigene Verluste, dafür Gefangene'));
    tf.querySelectorAll('button').forEach(b=>{b.onclick=()=>BU.wahl(b.dataset.w);b.addEventListener('pointerdown',e=>e.stopPropagation());});tf.style.display='block';}
  /* ---- Rückzug in den nächsten Hof (Knopf des Verteidigers) ---- */
  BU.rueckzug=()=>{const k=S.hof;if(k>=n-1)return false;const L=imHof(vert,k).sort((a,b)=>a.strength/a.np-b.strength/b.np);if(!L.length)return false;const u=L[0];u.hofZ=k+1;const p=Wpost[k+1][imHof(vert,k+1).length%2];befehl(u.i,p[0],p[1],true);hinweis(u.name+' zieht sich zurück.');return true;};
  let kn=null;BU.knopf=()=>{const an=vert===0&&phase==='schlacht'&&!S.fin&&S.hof<n-1&&imHof(0,S.hof).length>0;if(!kn){if(!an)return;kn=document.createElement('button');kn.className='plak';kn.innerHTML='<i><img alt="" src="'+SYMB.rueckzug+'"></i><span><b></b></span>';$('bLoesen').after(kn);kn.onclick=()=>BU.rueckzug();kn.addEventListener('pointerdown',e=>e.stopPropagation());}kn.hidden=!an;kn.style.display=an?'':'none';if(an)txt(kn.querySelector('b'),'Zurückziehen');};
  /* ---- Befehle: nur der nächste Ring, höchstens zwei Einheiten je Hof ---- */
  BU.darf=(u,q)=>{if(q.wehr)return false;if(q.ring===S.hof)return true;if(u.side===0&&!KIS[0])hinweis(q.ring>S.hof?'Erst '+DEN[S.hof]+' nehmen.':'Dieser Ring ist schon gefallen.');return false;};
  BU.voll=(u,x,z)=>{const k=BU.zone(x,z);if(!k||k-1!==S.hof||phase!=='schlacht')return false;return U.filter(v=>v!==u&&v.side===u.side&&boden_(v)&&(zoneU(v)===k||v.hasDest&&BU.zone(v.destX,v.destZ)===k)).length>=MAX;};
  const warte=(k,j)=>{if(k>0&&j<2){const p=FU?FU.warte[k][j]:k===1?[[44,14],[30,24]][j]:[[22,-6],[24,6]][j];return w(p[0],p[1]);}const j2=k>0?j-2:j,r=j2/3|0,bz=(j2%3-1)*18+BU.P.bruecke.nach[2];return w(k>0?Math.min(SW.linie(bz)+8,BU.GX+45)+r*12:SW.linie(bz)+8+r*13,bz);};   // ist der erste Ring genommen, rücken die Wartenden an die Mauer heran (31.12.: sie standen 160 m weit weg, jede Ablösung brauchte eine Minute)
  BU.wartePlatz=u=>{const A=U.filter(v=>v.side===att&&boden_(v)&&nah(v)&&v!==u&&zoneU(v)!==S.hof+1);return warte(S.hof,A.length);};
  /* ---- Führung des Computers ---- */
  const fern_=(u,p)=>S.hof>0&&Math.hypot(u.cx-p[0],u.cz-p[1])>30;   // weite Wege zur Ablösung im Laufschritt
  BU.ki=u=>{
    if(gone(u)||u.state==='flieht')return true;if(S.fin){if(!u.engaged)halt(u);return true;}
    const k=S.hof,z=zoneU(u);
    if(u.side===att){const T=tor(k),Q=stelle(k),auf=T.offen||Q&&Q.leiter||BU.zugang[k].length>0;
      if(u.art){if(!u.wZ&&u.mun>0){const j=U.filter(v=>v.side===att&&v.art&&aktiv(v)).indexOf(u),B=BRE?BRE.br.filter(e=>!e.offen&&e.q.ring===k).map(e=>e.q).sort((a,b)=>Math.hypot(a.x-u.cx,a.z-u.cz)-Math.hypot(b.x-u.cx,b.z-u.cz)):[];const Z=!T.offen&&(j<1||!B.length)?T:B[0];if(Z)sturmBefehl(u.i,Z);}return true;}
      if(u.engaged)return true;
      if(u.fern&&u.mun>0&&U.filter(v=>v.side===att&&aktiv(v)&&nah(v)&&!v.reit&&v.strength>v.np*.15).length>=MAX){const L=U.filter(v=>v.side===att&&v.fern&&v.mun>0&&!v.art&&aktiv(v)),j=L.indexOf(u),p=w(BU.GX+12+(j/4|0)*11,[-22,22,-38,38][j%4]);ziel(u,p[0],p[1],false,4);return true;}
      let M=U.filter(v=>v.side===att&&aktiv(v)&&nah(v)),fuss=M.filter(v=>!v.reit);if(fuss.filter(v=>v.strength>v.np*.15).length<MAX){const F=U.filter(v=>v.side===att&&aktiv(v)&&v.fern&&!v.art&&!nah(v));M=M.concat(F);fuss=fuss.concat(F);}const L=u.reit?M:fuss;   // gehen die Nahkämpfer aus, steigen die Schützen mit ein
      if(u.reit&&(fuss.length>=2||!T.offen)&&fuss.length){const j=M.filter(v=>v.reit).indexOf(u),p=w(BU.GX+52,(j%2?1:-1)*(16+j*9));ziel(u,p[0],p[1],false,5);return true;}
      if(u.reit&&!T.offen){if(!M.some(v=>v!==u&&v.wA===T))sturmBefehl(u.i,T);return true;}
      const rang=v=>(zoneU(v)===k+1?-1000:0)+(v.engaged?-500:0)+(v.hofA===k?-200:0)+(v.strength<=v.np*.15?3000:0)+Math.hypot(v.mx-T.x,v.mz-T.z)+v.i*.01;
      let R=L.slice().sort((a,b)=>rang(a)-rang(b)),i=R.indexOf(u);
      if(auf){if(i<MAX){u.hofA=k;if(u.wA)u.wA=null;let e=null,ed=1e9;for(const v of U){if(v.side===att||!boden_(v)||zoneU(v)!==k+1)continue;const d=Math.hypot(v.mx-u.cx,v.mz-u.cz)+(M.some(q=>q!==u&&q.atkT===v.i)?9:0);if(d<ed){ed=d;e=v;}}
          if(e){if(u.atkT!==e.i)auftrag(u,e.i,z===k+1||ed<30);}else{const p=i?Wmit[k]:Wpost[k][0];ziel(u,p[0],p[1],fern_(u,p),4);}return true;}
        {let e=null,ed=48;for(const v of U){if(v.side===att||!boden_(v)||zoneU(v)>k)continue;const d=Math.hypot(v.mx-u.cx,v.mz-u.cz);if(d<ed){ed=d;e=v;}}if(e){if(u.wA)u.wA=null;if(u.atkT!==e.i)auftrag(u,e.i,true);return true;}}   // wer herausfällt, bekommt es mit allen zu tun
        if(!T.offen&&(u.wA===T||!M.some(v=>v.wA===T)&&i===MAX)){if(u.wA!==T)sturmBefehl(u.i,T);return true;}
        const p=warte(k,i-MAX);if(u.wA)u.wA=null;ziel(u,p[0],p[1],fern_(u,p),4);return true;}
      const amT=M.find(v=>v.wA===T),amQ=Q&&M.find(v=>v.wA===Q);
      if(u.wA&&u.wA.ring===k){if(!u.hasDest&&!u.wQ){const g=u.wA.graben;BU.lok(u.wA,u.cx,u.cz);if(Math.abs(BU.bl)>(g&&!g.voll?15:4)||BU.bd<(g&&!g.voll?-(g.kante+u.rz+7):-9.5)||BU.bd>0)sturmBefehl(u.i,u.wA);}return true;}
      R=R.filter(v=>!v.wA);i=R.indexOf(u);
      if(auf&&i<0)return true;
      if(i===0&&!amT){sturmBefehl(u.i,T);return true;}
      if(Q&&WA.lad&&!amQ&&(amT?i===0:i===1)&&!u.reit){sturmBefehl(u.i,Q);return true;}
      const p=warte(k,Math.max(0,i-(amT?0:1)-(Q&&WA.lad&&!amQ?1:0)));ziel(u,p[0],p[1],false,4);return true;}
    /* Verteidiger */
    if(u.fern&&u.mun>0&&!u.reit&&!u.art){const g=BRE&&BRE.gr.find(g=>!g.voll&&g.k>=k&&(g.f>0||U.some(v=>v.side===att&&v.wA===g.q&&!v.wQ&&aktiv(v))));   // rückt ein Fülltrupp an oder wird gefüllt, gehen Schützen auf die Mauer darüber (31.12.: vorher kamen sie zu spät)
      if(g&&u.wehr&&!u.wehrZ&&!u.engaged&&u.umz!==g&&Math.hypot(u.cx-g.q.x,u.cz-g.q.z)>15&&U.filter(v=>v.side===vert&&v.umz===g&&aktiv(v)).length<2){const d=q=>Math.hypot(q.x-g.q.x,q.z-g.q.z),q=WA.L.filter(q=>q.wehr&&!q.nurBr&&q.ring>=k&&d(q)<24&&wehrFrei(q,u)).sort((a,b)=>d(a)-d(b))[0];if(q){u.umz=g;wehrBefehl(u.i,q);return true;}}
      if(u.wehr||u.wehrZ||u.engaged)return true;const q=mauerFuer(u);if(q){wehrBefehl(u.i,q);return true;}const p=Whint[Math.min(n-1,k+1)];ziel(u,p[0],p[1],true);return true;}
    if(u.art)return true;if(u.wehr)wehrAb(u);if(u.engaged)return true;if(u.hofZ==null||u.hofZ<k)u.hofZ=u.hofZ==null?n-1:k;
    if(u.hofZ===k&&k<n-1&&u.strength<u.np*.4&&!imHof(att,k).length)u.hofZ=k+1;   // die Geschwächten ziehen einen Hof zurück
    const G=imHof(att,k),Dk=U.filter(v=>v.side===vert&&boden_(v)&&!v.gen&&(v.hofZ||0)===k&&!(v.fern&&v.mun>0)),j=Dk.indexOf(u);
    if(u.hofZ===k&&G.length&&(j>=0&&j<MAX&&!u.gen||k===n-1&&U.filter(v=>v.side===vert&&v.engaged&&aktiv(v)).length<MAX)){let e=null,ed=1e9;for(const v of G){const d=Math.hypot(v.mx-u.cx,v.mz-u.cz);if(d<ed){ed=d;e=v;}}if(ed<32||schlachtZ>400||S.uhr>3){if(u.atkT!==e.i)auftrag(u,e.i,ed<20);return true;}}
    const br=BU.zugang[k][0],g=BRE&&BRE.gr.find(g=>g.k===k&&g.f>.6&&!g.voll);   // eine Bresche wird besetzt, hinter dem fast gefüllten Graben steht man bereit
    if(u.hofZ===k&&!u.gen&&!u.reit&&(br&&j===1||g&&!br&&j===1)){const p=br?BU.toW(br.i[0],br.i[1]):[qx(g.q,g.q.hb+3.2),qz(g.q,g.q.hb+3.2)];ziel(u,p[0],p[1],true,3);return true;}
    const p=j>=0&&j<MAX&&!u.gen&&!u.reit?Wpost[k][j]:u.hofZ>k?(()=>{const D2=U.filter(v=>v.side===vert&&boden_(v)&&!v.gen&&!v.reit&&v.hofZ===u.hofZ&&!(v.fern&&v.mun>0)),i=D2.indexOf(u);return i>=0&&i<MAX?Wpost[u.hofZ][i]:Whint[u.hofZ];})():Whint[n-1];
    ziel(u,p[0],p[1],Math.hypot(u.cx-p[0],u.cz-p[1])>22,3);return true;};
  /* ---- Tor rammen, Leitern aufrichten, Steine von oben ---- */
  BU.sturmTick=dt=>{if(S.fin)return;GER.tick(dt);if(SZ)SZ.tick();const ob=U.filter(v=>v.side===vert&&aktiv(v)&&v.sn>0&&!v.def.reit);
    for(const u of U){if(u.side!==att)continue;if(gone(u)||u.state==='flieht'){u.wA=null;continue;}if(u.wZ&&(u.wZ.offen||u.mun<=0))u.wZ=null;const q=u.wA;if(!q)continue;
      if(q.offen||q.leiter||q.ring!==S.hof){u.wA=null;if(!u.engaged&&(u.side===1||KIS[0]||!u.hasDest)&&q.ring===S.hof&&!BU.voll(u,...Wmit[S.hof])){const p=Wmit[S.hof];befehl(u.i,p[0],p[1],false);}continue;}
      if(u.wQ||q.graben&&!q.graben.voll)continue;
      BU.lok(q,u.cx,u.cz);if(u.engaged||Math.abs(BU.bl)>5||BU.bd<-10||BU.bd>0)continue;
      if(q.k&&!(u.gr&&u.gr.art==='lad'&&!u.gr.holt)){if(!u.gr&&!GER.brauch(u,'lad')){u.wA=null;if(u.side===0)hinweis('Keine Sturmleitern mehr.');}else GER.ziel(u);continue;}
      const ram=GER.ramAm(q),m=u.strength/Math.max(1,u.np);u.wT+=dt;
      const w0=ob.find(v=>v.wehr&&Math.hypot(v.cx-q.x,v.cz-q.z)<24);   // Steine wirft nur, wer oben steht, nicht wer hinter dem Tor wartet (Moritz 28.12.)
      if(w0){u.stT=(u.stT||0)-dt;if(u.stT<=0){u.stT=(1.5+Math.random()*1.2)*(w0.beschuss>0?1.3:1);for(let t=0;t<6;t++){const id=u.occ[(Math.random()*u.np)|0];if(id<0||sSt[id]>S_KAMPF)continue;if(u.fa==='schildkroete'&&Math.random()<.7||ram&&u.gr&&u.gr.art==='ram'&&!q.k&&Math.random()<.5)break;sHP[id]-=.9;spritzer(sX[id],sZ[id],0,-WA.s,3);ereignis('treffer_fern',sX[id],sZ[id]);u.morale-=.35;if(sHP[id]<=0)sterbeDir(id,0,WA.s,w0,1);break;}}}
      if(!q.k){wandSchaden(q,(u.ele?5.5:ram?3.1:1.15)*m*(1+(u.anfT>0?.2:0))*dt);if(Math.random()<dt*(ram||u.ele?.8:2)){ereignis(ram||u.ele?'ramme':'schild',qx(q,-3),qz(q,-3));staub(qx(q,-3.4),qz(q,-3.4),2,.8,.35);}}
      else{if(w0&&!w0.wehr&&u.wT>7*ZK&&Math.random()<dt*.045/ZK){u.wT=2;u.morale-=2.5;for(let t=0;t<3;t++){const id=u.occ[(Math.random()*Math.min(u.np,u.br*2))|0];if(id>=0&&sSt[id]<=S_KAMPF){sHP[id]-=1.6;if(sHP[id]<=0)sterbeDir(id,0,WA.s,w0,1);}}staub(qx(q,-4),qz(q,-4),8,1.8,.5);ereignis('leiter',qx(q,-3),qz(q,-3));hinweis(u.side===0?'Sie stoßen die Leitern um!':'Eure Männer stoßen die Leitern um!');}
        else if(u.wT>(q.ring?15:24)){wandLeiter(q);const g=u.gr;if(g){g.weg=true;g.u=null;u.gr=null;}hinweis(u.side===0?'Die Leitern stehen!':'Der Feind legt Leitern an!');}}
      if(Math.random()<dt*7){const id=u.occ[(Math.random()*Math.min(u.np,u.br))|0];if(id>=0&&sSt[id]===S_FORM&&sAct[id]===A_NIX&&!q.k&&!u.ele){const t=setClip(id,C.schlag_a,sJit[id],true);sAct[id]=A_REAKT;sActT[id]=t;sFace[id]=-1;sKX[id]=sKZ[id]=0;}}}};
  /* ---- Antippen: Sehstrahl gegen Torhäuser, Sturmstellen und (Verteidiger) Mauerstücke ---- */
  BU.an=()=>{const c=camera.position,X=att===0?WA.L.filter(q=>(!q.wehr||q.br&&!q.br.offen&&sel>=0&&U[sel]&&U[sel].art)&&q.ring>=S.hof):WA.L.filter(q=>q.wehr&&!q.nurBr);for(let t=6;t<420;t+=.9){const x=c.x+_v.x*t,y=c.y+_v.y*t,z=c.z+_v.z*t;for(const q of X){BU.lok(q,x,z);if(Math.abs(BU.bl)<(q.wehr?q.lg/2+.5:q.lat+.3)&&Math.abs(BU.bd)<q.hb+.9&&y<q.oben+2.4&&y>q.yI-3)return q;}if(y<H(x,z)-.3)break;}return null;};
  BU.platziere=(u,x,z)=>{if(u.side===att){const b=BU.toB(x,z),bx=Math.max(BU.GX+20,Math.min(BU.GX+170,b[0])),m=BU.P.sporn(bx)-9,p=w(bx,Math.max(-m,Math.min(m,b[1])));u.cx=p[0];u.cz=p[1];u.f=WA.s>0?0:PI;}
    else{let k=BU.zone(x,z);u.wehr=null;if(!k){x=Wmit[0][0];z=Wmit[0][1];k=1;}BU.push(x,z,1.5,2);u.cx=_hx;u.cz=_hz;u.hofZ=k-1;}};
  BU.tafel=tafel;
})();}
/* Befehle (auch für Tests) */
function befehl(i,x,z,laufen){
  if(LAU&&LAU.an&&laufen&&U[i]&&U[i].side===0)zuschlagen();
  const u=U[i];if(!u||gone(u)||u.state==='flieht')return false;
  if(WA){u.wA=u.wZ=u.wehrZ=null;u.wQ=false;if(GER&&u.gr)GER.lass(u);wehrAb(u);if(WA.towU===u)WA.towU=null;wandPush(x,z,3.5,BU?BU.v(u):true);x=_hx;z=_hz;if(ZIT&&ZIT.voll(u,x,z)&&!KIS[u.side]){if(u.side===0)hinweis('Im Hof ist nur Platz für zwei Einheiten.');const p=ZIT.warteP(u);x=p[0];z=p[1];}if(BU&&BU.voll(u,x,z)&&!KIS[u.side]){if(u.side===0)hinweis('Im Hof ist nur Platz für zwei Einheiten.');if(u.side!==WA.seite){const p=BU.wartePlatz(u);x=p[0];z=p[1];}}}
  u.gm=null;u.zielF=null;u.festF=null;u.atkT=-1;u.fBef=-1;u.rueck=false;u.zurueck=false;u.loesen=false;u.abzT=0;u.befZ=-1;u.destX=Math.max(-FELD_X,Math.min(FELD_X,x));u.destZ=Math.max(-FELD_Z,Math.min(FELD_Z,z));
  if(HN){hindPush(u.destX,u.destZ,3.5);u.destX=_hx;u.destZ=_hz;}   // Ziele in Felsen und Häusern auf den Rand verschieben
  if(FLU){flussPush(u.destX,u.destZ,3.5);u.destZ=_hz;}              // Ziele im Tiefwasser ans Ufer
  u.hasDest=true;u.run=!!laufen&&!u.faNoRun;
  if(u.engaged){u.sperre=2.5;u.kT=0;u.abzug=true;}   // Marschbefehl im Gefecht: löst sich vom Feind und geht bis zum Ziel durch (Verfolger schlagen in den Rücken)
  return true;
}
function angriff(i,t){
  const u=U[i],T=U[t];if(!u||!T||T.side===u.side||gone(u)||gone(T)||u.state==='flieht')return false;
  if(LAU&&LAU.an&&u.side===0)zuschlagen();
  if(WA){u.wA=u.wZ=null;u.wQ=false;if(GER&&u.gr)GER.lass(u);}
  if(u.fern&&u.mun>0){u.fBef=t;u.atkT=-1;u.hasDest=false;u.rueck=false;fernKI(u);return true;}   // Schützen: feuern auf das Ziel, rücken in Schussweite vor
  u.loesen=false;u.abzug=false;u.abzT=0;
  /* 29.12. (Moritz: „sobald sie einmal gekämpft haben, haben sie total Probleme, sich zu lösen“): Angriffsbefehl auf einen anderen Gegner löst wie der Marschbefehl vom alten; endet beim neuen Ziel (abzugTick) */
  if(u.engaged&&!KIS[u.side]&&!fechtMit(u,T)){u.sperre=2.5;u.kT=0;u.abzug=true;u.abzT=16;}
  ereignis('kriegsgeschrei',u.mx,u.mz);auftrag(u,t,true);u.befZ=KIS[u.side]?-1:t;return true;
}

