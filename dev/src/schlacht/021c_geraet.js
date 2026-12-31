/* ====================================================================================================
   Belagerungsgerät (30.12., Moritz: „einmal anwählen und auch abwählen … Gleiches gilt für Leitern oder anderes Belagerungswerkzeug“):
   Rammbock, Leitern, Faschinen und Belagerungsturm sind Dinge auf dem Feld mit eigenem Zeichen: frei, gewählt (leuchtet), geführt.
   Ein Trupp nimmt das Gerät (u.gr), ein anderer Befehl lässt es stehen, dort bleibt es nutzbar. Dazu das Füllen des Halsgrabens hinter Schirmen und die Kolonne vor dem Tor.
   ==================================================================================================== */
const SCHIRM_HP=22,SCHIRM_N=5,SCHIRM_P=.5,FUELL_S=36;   // Treffer je Schirm, Anteil der Pfeile von vorn, den die volle Reihe fängt, Sekunden für 40 Mann
var GER=WA?(()=>{
  const o={L:[],frei:null},GNAME={ram:'Rammbock',lad:'Leitern',fasch:'Faschinen',tow:'Turm'},DEN={ram:'den Rammbock',lad:'die Leitern',fasch:'die Faschinen',tow:'den Belagerungsturm'};
  const att=()=>1-WA.seite,lebt=u=>u&&!gone(u)&&u.state!=='flieht';
  o.da=g=>g.art==='ram'?WA.ram&&!WA.nz:g.art==='tow'?!!WA.tow&&!WA.towQ:g.art==='lad'?WA.lad&&!g.weg:!g.weg&&!!BRE&&BRE.gr.some(q=>!q.voll);
  o.passt=(u,g)=>!!u&&u.side===att()&&lebt(u)&&u.state!=='wartet'&&!u.art&&!u.ele&&!u.def.reit&&(g.art==='ram'||!(u.fern&&u.mun>0));
  o.neu=()=>{for(const u of U){u.gr=null;u.wQ=false;u.fuellt=-9;}o.frei=null;const L=o.L=[],leg=(art,x,z)=>L.push({art,x,z,u:null,holt:false,weg:false,id:art+L.length});
    let park;
    if(BU){const bz0=BU.P.bruecke.nach[2];park=(dz,vor)=>{const bz=bz0+dz;return BU.toW(SW.linie(bz)+(vor||2),bz);};}
    else{const P=RI?-40:-52;park=s=>RI?RI.pos(s,P).slice():[s,wandZ(P)];}
    if(WA.ram&&!WA.nz){const p=park(0);leg('ram',p[0],p[1]);}
    if(WA.lad){const nl=GEL.mauer&&GEL.mauer.geraet&&GEL.mauer.geraet.nlad||0,st=BU&&Math.max(1,BU.WERTE.ST.filter(Boolean).length),n=BU?(nl?Math.min(st,nl):st):nl||4;   // nlad: so viele Leitern wurden gebaut
      for(let k=0;k<n;k++){const p=BU?park((k?-1:1)*(12+k*2),3):park(n>4?14+k*8:17+k*11);leg('lad',p[0],p[1]);}}
    if(WA.tow){const p=BU?park(0):park(-24);leg('tow',p[0],p[1]);}
    if(BRE&&BRE.gr.length)for(let k=0;k<2;k++){const g=BRE.gr[0],bz=g.L.z+(k?9:-9);const w=BU.toW(SW.linie(bz)+4,bz);leg('fasch',w[0],w[1]);}
  };
  o.lass=u=>{const g=u.gr;if(!g)return;u.gr=null;if(g.u!==u)return;g.u=null;if(!g.holt){const v=g.art==='ram'?6.4:3,x=u.cx+Math.sin(u.f)*v,z=u.cz+Math.cos(u.f)*v;wandPush(x,z,1.6,BU?1:false);g.x=_hx;g.z=_hz;}g.holt=false;if(g.art==='tow'&&WA.towU===u)WA.towU=null;};
  o.nimm=(g,u)=>{if(g.u===u)return;if(g.u)o.lass(g.u);if(u.gr)o.lass(u);g.u=u;u.gr=g;g.holt=phase==='schlacht'&&Math.hypot(u.cx-g.x,u.cz-g.z)>14;if(g.art==='tow')WA.towU=u;};
  o.brauch=(u,art)=>{if(u.gr&&u.gr.art===art)return true;const nah=L=>L.sort((a,b)=>Math.hypot(a.x-u.cx,a.z-u.cz)-Math.hypot(b.x-u.cx,b.z-u.cz))[0];
    const g=nah(o.L.filter(g=>g.art===art&&o.da(g)&&!g.u))||nah(o.L.filter(g=>g.art===art&&o.da(g)&&g.u&&!g.u.wA&&!g.u.vorQ));
    if(!g)return false;o.nimm(g,u);return true;};
  o.ramAm=q=>!!WA.ram&&!WA.nz&&U.some(v=>v.gr&&v.gr.art==='ram'&&!v.gr.holt&&v.wA===q&&!v.wQ&&lebt(v));
  o.abbrechen=u=>{const auftrag=u.wA||u.wZ||u.vorQ;u.wA=u.wZ=u.vorQ=null;u.wQ=false;halt(u);o.lass(u);return!!auftrag;};
  /* Antippen eines Gerätzeichens. Noch einmal = abwählen; ein laufender Einsatz wird zurückgenommen */
  o.tipp=g=>{if(phase!=='aufstellung'&&phase!=='schlacht')return;VORM.weg();const s=sel>=0&&lebt(U[sel])?U[sel]:null,n=GNAME[g.art],pl=g.art==='lad'||g.art==='fasch';
    if(g.u&&s===g.u){o.frei=null;if(o.abbrechen(s)){hinweis(n+(pl?' abgelegt. Der Befehl ist zurückgenommen.':' abgestellt. Der Befehl ist zurückgenommen.'));}else select(-1);}
    else if(o.frei===g)o.frei=null;
    else if(s&&o.passt(s,g)){o.frei=null;o.nimm(g,s);hinweis(s.name+' nimmt '+DEN[g.art]+'.');}
    else if(g.u&&g.u.side===0){o.frei=null;select(g.u.i);hinweis(g.u.name+(pl?' trägt ':' führt ')+DEN[g.art]+'.');}
    else{select(-1);o.frei=g;hinweis(s?(s.def.reit?'Reiter können damit nichts anfangen. ':'Das geht mit diesem Trupp nicht. ')+'Trupp antippen, der '+DEN[g.art]+' nimmt.':'Trupp antippen, der '+DEN[g.art]+' '+(g.art==='ram'?'schieben':g.art==='tow'?'schieben':'tragen')+' soll.');}
    uiAktualisieren();};
  o.nachWahl=i=>{const g=o.frei;o.frei=null;if(g&&i>=0&&U[i]&&o.passt(U[i],g)){o.nimm(g,U[i]);hinweis(U[i].name+' nimmt '+DEN[g.art]+'.');}};
  o.lit=g=>o.frei===g||!!g.u&&selM.has(g.u.i);
  /* ---- Ziel eines Auftrags (auch nach dem Holen des Geräts) ---- */
  o.ziel=u=>{const q=u.wA;if(!q)return;let d,l=0;
    if(u.wQ){const p=o.platzKolonne(u);u.destX=p[0];u.destZ=p[1];u.hasDest=true;u.run=false;return;}
    const g=q.graben;if(g&&!g.voll){d=-(g.kante+1.6+u.rz);const an=U.filter(v=>v!==u&&v.wA===q&&!gone(v)&&!v.wQ&&v.i<u.i).length;l=an?(an%2?1:-1)*(5+an*3):0;}
    else d=BU?-q.hb-(q.k?3.4:5.6):-WA.b-(u.ele?4:3.6);
    u.destX=qx(q,d,l);u.destZ=qz(q,d,l);u.hasDest=true;u.run=!u.faNoRun&&WA.towU!==u&&(!!BU||!(q.k||WA.ram&&!u.ele));if(WA.towU===u){u.destX=qx(q,-WA.b-8.5);u.destZ=qz(q,-WA.b-8.5);}};
  /* ---- Kolonne vor dem Tor (30.12., Moritz: 300 Mann als Haufen): einer am Tor, die nächsten warten hintereinander außerhalb der Schussweite ---- */
  o.amTor=(u,q)=>U.find(v=>v!==u&&v.side===u.side&&v.wA===q&&!v.wQ&&lebt(v));
  o.platzKolonne=u=>{const L=U.filter(v=>v.side===u.side&&v.wQ&&lebt(v)),n=Math.max(0,L.indexOf(u)),bz=BU.P.bruecke.nach[2];return BU.toW(SW.linie(bz)+8+n*(Math.max(6,u.rz*2)+4),bz);};
  o.anstellen=(u,q)=>{const a=o.amTor(u,q);u.wQ=false;if(!a)return false;if(u.gr&&u.gr.art==='ram'&&!(a.gr&&a.gr.art==='ram')){a.wQ=true;o.ziel(a);return false;}u.wQ=true;return true;};
  /* ---- Halsgraben füllen ---- */
  function fuellen(u,q,dt){const g=q.graben;BU.lok(q,u.cx,u.cz);
    if(u.engaged||u.hasDest&&u.curSpeed>.5&&-BU.bd>g.kante+u.rz+5||Math.abs(BU.bl)>16||-BU.bd>g.kante+u.rz+7)return;
    u.fuellt=schlachtZ;
    if(!g.schirme){g.schirme=[];for(let k=0;k<SCHIRM_N;k++){const l=(k-(SCHIRM_N-1)/2)*1.85;g.schirme.push({x:qx(q,-(g.kante+.5),l),z:qz(q,-(g.kante+.5),l),hp:SCHIRM_HP});}}
    const T=Math.max(30,Math.min(45,FUELL_S*40/Math.max(12,u.strength)))*Math.max(1,Math.min(1.15,g.kante/25));g.f=Math.min(1,g.f+dt/T);   // ein breiter Graben (Alcázar) braucht länger
    if(Math.random()<dt*9){const id=u.occ[(Math.random()*u.np)|0];if(id>=0&&sSt[id]===S_FORM&&sAct[id]===A_NIX&&!sMov[id]){const d=setClip(id,C.speerwurf,sJit[id],true);sAct[id]=A_REAKT;sActT[id]=d;sFace[id]=-1;sKX[id]=sKZ[id]=0;if(Math.random()<.4){const x=qx(q,-(g.kante-1),(Math.random()-.5)*6),z=qz(q,-(g.kante-1),(Math.random()-.5)*6);staub(x,z,1,.9,.3);ereignis('schild_dumpf',x,z);}}}
    const st=Math.floor(g.f*3+.001);
    if(st>g.stufe){g.stufe=st;ereignis(st<3?'leiter':'horn',qx(q,-g.kante*.5),qz(q,-g.kante*.5));
      if(st<3)hinweis(u.side===0?(st===1?'Der Graben ist zu einem Drittel gefüllt.':'Zwei Drittel gefüllt. Haltet aus!'):(st===1?'Der Feind füllt den Graben.':'Der Graben ist fast voll!'));}
    if(g.f>=1){BRE.fuellen(g);for(const e of o.L)if(e.art==='fasch'&&(e.u===u||!e.u)){if(e.u)e.u.gr=null;e.u=null;e.weg=true;}
      for(const v of U)if(v.wA===q&&lebt(v)){if(v.gr&&v.gr.art==='fasch')o.lass(v);
        if(WA.lad&&o.brauch(v,'lad')){v.wT=0;o.ziel(v);}else{v.wA=null;o.lass(v);}}
      hinweis(u.side===0?(WA.lad?'Der Graben ist gefüllt. Jetzt die Leitern!':'Der Graben ist gefüllt, aber es fehlen Sturmleitern.'):'Der Feind hat den Graben gefüllt!');}}
  /* Schirm fängt Pfeile von vorn ab; brennende Pfeile zehren stärker. s = Geschoss fliegt aus Richtung (ax,az) auf den Mann zu */
  o.schirm=(Ud,j,ax,az,brennt)=>{const q=Ud.wA;if(!(Ud.fuellt>schlachtZ-.3)||!q||!q.graben||!q.graben.schirme)return false;const l=Math.hypot(ax,az)||1;if((ax*q.nx+az*q.nz)/l<.62)return false;   // nur von vorn, aus der Burg
    const L=q.graben.schirme.filter(s=>s.hp>0);if(!L.length||Math.random()>SCHIRM_P*L.length/SCHIRM_N)return false;const s=L[(Math.random()*L.length)|0];s.hp-=brennt?5:1;if(brennt)fpBrennt(s.x,s.z,1.2,6);
    if(s.hp<=0){staub(s.x,s.z,5,1.4,.5);if(!q.graben.schirme.some(v=>v.hp>0))hinweis(Ud.side===0?'Die Schirme sind zerschossen!':'Ihre Schirme sind zerschossen.');}return true;};
  /* ---- je Schritt ---- */
  o.tick=dt=>{
    for(const u of U){if(u.side!==att())continue;
      if(!lebt(u)){if(u.gr)o.lass(u);u.wQ=false;continue;}
      const g=u.gr;if(g){g.id_=1;if(!o.da(g)){u.gr=null;g.u=null;}
        else if(g.holt){if(Math.hypot(u.cx-g.x,u.cz-g.z)<9){g.holt=false;if(u.wA)o.ziel(u);else u.hasDest=false;}else if(u.wA&&!u.engaged){u.destX=g.x;u.destZ=g.z;u.hasDest=true;}}
        else{g.x=u.cx;g.z=u.cz;}}
      const q=u.wA;if(!q){u.wQ=false;continue;}
      if(u.wQ&&!o.amTor(u,q)){u.wQ=false;o.ziel(u);}
      if(BU&&q.graben&&!q.graben.voll&&!(u.gr&&u.gr.holt)){if(!u.gr)o.brauch(u,'fasch');fuellen(u,q,dt);}}
  };
  return o;})():null;
