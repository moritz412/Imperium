/* ====================================================================================================
   Schlüsselorte in der umkämpften Stadt (27.12.2026) – eigener, zusammenhängender Block. Regeln und Zahlen: dev/docs/regeln_belagerung.md
   Schalter: GEL.mauer.orte oder ?orte=1 (Standard AUS, bis geprüft). Nur im Sturm mit Ring (RI); ohne Ring bleibt alles beim Marktplatz.
   Einhängepunkte außerhalb des Blocks (alle mit „ORTE“ zu finden): punktTick (Uhr und Deckel, stadtFaellt), punktBauen, punktWeg, ki, bannerSchritt (Zeichen, Markttext),
   verstAnkunft (Torhaus), Zeitgrenze, lm in STADTWAND (ORTE_LM: große Bauten als Anker), ergebnisDaten und SCHLACHT.orte.
   Noch NICHT umgesetzt, nur Einstiegspunkte (siehe unten „Später“): Burg mit Höfen in fester Reihenfolge, Bergfried als Finale, Zitadelle als zweiter Abschnitt.
   ==================================================================================================== */
const ORTE_LM=[];   // große Bauten der Ringstadt in Baureihenfolge: [x,z,boden,k,ry] (0 = Hauptkirche oder Tempel)
const ORTE=(function(){
  if(!RI||!PK||BU||OPT.besuch)return null;let an=!!GEL.mauer.orte,wahl=GEL.mauer.orteWahl||null;
  try{const q=new URLSearchParams(location.search);if(q.get('orte')!=null)an=q.get('orte')==='1';if(q.get('ortw'))wahl=q.get('ortw').split(',');}catch(e){}
  if(!an)return null;
  const R=9,T_NEHMEN=10,KIR_R=30,KIR_MOR=.4,ZEUG_R=14,ZEUG_T=1.5,TURM_R=42,TURM_T=4,MORAL=3,VER=3;   // Zahlen: siehe regeln_belagerung.md
  const att=1-PK.seite,vert=PK.seite,FS=GEL.mauer.form==null?GSAAT:GEL.mauer.form|0,ant=GEL.mauer.ep===0||!!GEL.mauer.stil;
  const ART={kirche:ant?['Tempel','Der Tempel','den Tempel']:GEL.mauer.art==='orient'&&GEL.mauer.ep>=2?['Moschee','Die Moschee','die Moschee']:GEL.mauer&&GEL.mauer.stil?['Tempel','Der Tempel','den Tempel']:['Kirche','Die Kirche','die Kirche'],zeughaus:['Zeughaus','Das Zeughaus','das Zeughaus'],torhaus:['Torhaus','Das Torhaus','das Torhaus'],turm:['Torturm','Der Torturm','den Torturm']};
  const NUTZ={kirche:'Truppen in der Nähe halten länger stand',zeughaus:'Schützen füllen hier Munition auf',torhaus:'das Tor steht offen, Verstärkung kommt hier herein',turm:'seine Schützen beherrschen die Straße'};
  const BILD={kirche:ant?'M12 2l10 6H2zM4 10h3v9H4zM10.5 10h3v9h-3zM17 10h3v9h-3zM2 20h20v2H2z':'M10 2h4v5h5v4h-5v11h-4V11H5V7h5z',zeughaus:'M6 3l2.5 4H7v14H5V7H3.5zM12 3l2.5 4H13v14h-2V7H9.5zM18 3l2.5 4H19v14h-2V7h-1.5z',
    torhaus:'M3 22V8l3-2V3h3v2h6V3h3v3l3 2v14h-6v-7a3 3 0 0 0-6 0v7z',turm:'M7 22V10H5V3h3v3h2.5V3h3v3H16V3h3v7h-2v12z'};
  const L=[];let gebaut=false,Z0=0,sagT=-99,gesagt=false,dom=null,_p=null;
  const fehlt=()=>Math.max(0,((L.length+1)>>1)-L.filter(o=>o.bes===att).length);   // Mehrheit aller Orte, der Markt zählt mit: so viele weitere Orte braucht der Angreifer noch
  const farbe=o=>{if(!o.ring)return;const q=o.ring.material.color;q.setHex(FARBE[o.bes]);const l=q.r*.3+q.g*.59+q.b*.11;q.setRGB((l+(q.r-l)*.5)*.8+.06,(l+(q.g-l)*.5)*.8+.05,(l+(q.b-l)*.5)*.8+.03);};
  function bau(){
    if(!gebaut){gebaut=true;
      const SP=[];for(const a of RI.stra)for(let q=RI.PR+9;q<(GROSSE?RI.rmax:95);q+=2){const p=RI.st(a,q),h=RI.haus(p[0],p[1],0),d=_wgd;if(d<RI.GA+3)break;if(h>0||RI.zp&&RI.zp.block(p[0],p[1],3))continue;SP.push([p[0],p[1],a,q,d]);}   // freie Punkte auf den Straßen
      const frei=(x,z)=>!L.some(o=>Math.hypot(o.x-x,o.z-z)<26)&&Math.hypot(x-PK.x,z-PK.z)>PK.r+R+5;
      const nah=(x,z)=>{let b=null,bd=1e9;for(const p of SP){if(!frei(p[0],p[1]))continue;const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=p;}}return b;};
      const amTor=s=>{const w=RI.win(s);let a=RI.stra[0],ad=9,b=null;for(const g of RI.stra){const d=Math.abs(Math.atan2(Math.sin(g-w),Math.cos(g-w)));if(d<ad){ad=d;a=g;}}for(const p of SP)if(p[2]===a&&frei(p[0],p[1])&&(!b||p[4]<b[4]))b=p;return b;};
      const setz=(typ,p)=>{if(!p)return null;const o={typ,name:ART[typ][0],x:p[0],z:p[1],r:R,bes:vert,akt:false,uhr:0,a:0,d:0,t:0,wZ:-99,ring:null,el:null,tor:null,T:{x:p[0],d:.01,q:{x:p[0],z:p[1],nx:0,nz:0,tx:0,tz:0}}};L.push(o);return o;};
      const G=RI.G,W=wahl||(G<2?[]:G<3?['kirche']:G<4?['kirche',FS%2?'zeughaus':'turm']:['kirche','torhaus',FS%2?'turm':'zeughaus']);
      for(const typ of W){if(!ART[typ])continue;
        if(typ==='torhaus'){const s=[...RI.tor].map(i=>RI.wrapS(i*RI.seg)).filter(s=>Math.abs(s)>1).sort((a,b)=>Math.abs(b)-Math.abs(a))[0];if(s!=null){const o=setz(typ,amTor(s));if(o)o.tor=WA.L.find(q=>!q.k&&Math.abs(dS(q.s,s))<1)||null;}}
        else if(typ==='turm')setz(typ,amTor(0));
        else{const m=ORTE_LM[typ==='kirche'?0:1],e=RI.st(RI.stra[(FS+(typ==='kirche'?1:2))%RI.stra.length],RI.PR+24);setz(typ,m&&m[2]>-300&&nah(m[0],m[1])||nah(e[0],e[1]));}}
    }
    for(const o of L)if(!o.ring){o.ring=ringBauen(FARBE[o.bes],.5);ringSetzen(o.ring,o.x,o.z,0,o.r,o.r,.35);farbe(o);scene.add(o.ring);}
  }
  function weg(){for(const o of L)if(o.ring){scene.remove(o.ring);o.ring.geometry.dispose();o.ring.material.dispose();o.ring=null;}}
  function neuS(){for(const o of L){o.bes=vert;o.akt=false;o.uhr=0;o.t=0;o.wZ=-99;farbe(o);}sagT=-99;gesagt=false;}
  function wechsel(o,s){
    o.bes=s;o.akt=true;o.uhr=0;o.wZ=schlachtZ;farbe(o);zaehler.orte=(zaehler.orte||0)+1;ereignis('horn',o.x,o.z);
    for(const u of U){if(!aktiv(u))continue;if(u.side===s)u.morale=Math.min(u.def.mor,u.morale+MORAL);else u.morale-=MORAL;}
    if(o.typ==='torhaus'&&s===att&&o.tor&&!o.tor.offen&&!(ZIT&&ZIT.an)){const q=o.tor;q.offen=q.innen=true;q.hp=0;q.leiter=false;for(let i=WA.o.length-1;i>=0;i--)if(WA.o[i].q===q)WA.o.splice(i,1);WA.o.push({q,x:q.x,s:qs(q),hw:2.9,art:'tor'});if(WA.neu)WA.neu(q);}   // Tor von innen geöffnet: wie wandOffen, aber ohne Brand und ohne filmischen Moment (nicht mehr Momente als heute)
    const n=fehlt();hinweis(s===0?o.name+' genommen: '+NUTZ[o.typ]+'.'+(att===0?n?' Noch '+n+(n>1?' Orte':' Ort')+' und der Markt.':' Jetzt den Markt!':''):ART[o.typ][1]+' ist verloren!');
  }
  function nutzen(o,dt,fremd){   // Vorteil nur für die Seite, die den Ort in dieser Schlacht erobert oder zurückerobert hat (Moritz 27.12.): am Anfang wirkt nichts
    if(!o.akt)return;
    if(o.typ==='kirche'){for(const u of U)if(u.side===o.bes&&aktiv(u)&&u.morale<u.def.mor&&Math.hypot(u.mx-o.x,u.mz-o.z)<KIR_R)u.morale=Math.min(u.def.mor,u.morale+KIR_MOR*dt);}
    else if(o.typ==='zeughaus'){o.t+=dt;if(o.t<ZEUG_T)return;o.t=0;
      for(const u of U){if(u.side!==o.bes||!u.fern||!aktiv(u)||u.engaged||u.wehr||u.salveT>0||Math.hypot(u.mx-o.x,u.mz-o.z)>ZEUG_R)continue;const v=u.fern.vorrat|0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_KAMPF&&sAmmo[id]<v)sAmmo[id]++;}}}
    else if(o.typ==='turm'){o.t-=dt;if(o.t>0)return;o.t=1;if(fremd)return;   // steht ein Feind am Aufgang, schweigt der Turm
      const u0=U.find(u=>u.side===o.bes&&aktiv(u));if(!u0)return;let b=null,bd=TURM_R;
      for(const v of U){if(v.side===o.bes||!aktiv(v)||v.sn<=0||v.vers)continue;const d=Math.hypot(v.mx-o.x,v.mz-o.z);if(d<bd&&(ZIT&&ZIT.an||wandD(v.mz,v.mx)>-1.5)){bd=d;b=v;}}
      if(b){o.t=TURM_T;const q0=gHead[0];turmSchuss(o.T,ECHT_FERN.pfeil,u0,b);gS[q0]=o.bes;}}
  }
  function tick(dt){
    if(!gebaut)bau();if(schlachtZ<Z0)neuS();Z0=schlachtZ;
    for(const o of L){let a=0,d=0;for(const u of U){if(!aktiv(u)||u.wehr||Math.hypot(u.mx-o.x,u.mz-o.z)>o.r)continue;if(u.side===att)a++;else d++;}o.a=a;o.d=d;
      const fremd=o.bes===att?d:a,eig=o.bes===att?a:d;
      if(fremd>0&&eig===0){o.uhr+=dt;if(o.uhr>=T_NEHMEN)wechsel(o,1-o.bes);}else if(fremd===0&&o.uhr>0)o.uhr=Math.max(0,o.uhr-dt*.5);
      nutzen(o,dt,fremd>0);}
    if(!gesagt&&schlachtZ>9&&L.length){gesagt=true;const n=fehlt();hinweis(att===0?'Schlüsselorte: nimm den Markt und '+(n>1?n+' weitere Orte.':'einen weiteren Ort.'):'Schlüsselorte: halte den Markt und deine Orte.');}
    if(PK.a>0&&PK.d===0&&fehlt()>0&&PK.uhr>=PK.zeit*.5-.05&&schlachtZ-sagT>40){sagT=schlachtZ;const n=fehlt();hinweis(att===0?'Der Markt allein genügt nicht: nimm noch '+(n>1?n+' Orte.':'einen Ort.'):'Der Feind steht auf dem Markt, aber ihm fehlen noch Orte.');}
  }
  function ki(u){   // vorsichtig: true = Einheit ist damit beschäftigt; alles andere bleibt bei sturmKI und der gewöhnlichen Führung
    if(!L.length||!KIS[u.side]||phase!=='schlacht'||!aktiv(u)||u.gen||u.art||u.ele||u.wehr||u.def.reit||stillT>60||schlachtZ>260&&u.side===vert)return false;
    if(u.fern){   // Schützen ohne Munition holen sie im eroberten Zeughaus
      const z=L.find(o=>o.typ==='zeughaus'&&o.akt&&o.bes===u.side);if(!z||u.engaged||!wandInnen(u.cz,u.cx)){u.zeug=false;return false;}const voll=u.fern.vorrat*u.strength;
      if(u.zeug){if(u.mun>=voll*.8){u.zeug=false;return false;}}else if(u.mun>voll*.1)return false;else u.zeug=true;
      if(Math.hypot(u.cx-z.x,u.cz-z.z)>z.r*.6){if(!(u.hasDest&&Math.hypot(u.destX-z.x,u.destZ-z.z)<4))befehl(u.i,z.x,z.z,false);}else if(u.hasDest)halt(u);
      return true;}
    if(!wandInnen(u.cz,u.cx))return false;
    const nahF=(x,z,r)=>{let e=null,ed=r;for(const v of U){if(v.side===u.side||!aktiv(v)||v.sn<=0||v.vers||v.wehr)continue;const d=Math.hypot(v.mx-x,v.mz-z);if(d<ed&&wandD(v.mz,v.mx)>-1.5){ed=d;e=v;}}return e;};
    const hin=o=>{if(Math.hypot(u.cx-o.x,u.cz-o.z)>o.r*.55){if(!(u.hasDest&&Math.hypot(u.destX-o.x,u.destZ-o.z)<4))befehl(u.i,o.x,o.z,false);}else if(u.hasDest||u.atkT>=0)halt(u);};
    if(u.side===vert){   // Wachen: je zwei Nahkämpfer über drei hinaus eine Wache, innere Orte zuerst; ein schwacher Verteidiger hält nur den Markt
      const M=U.filter(v=>v.side===vert&&!v.fern&&!v.gen&&!v.def.reit&&!v.art&&aktiv(v)),j=M.length-2-M.indexOf(u),n=Math.min(L.length,Math.max(0,(M.length-3)>>1));
      if(j<0||j>=n||M.indexOf(u)<0)return false;
      const o=L.slice().sort((p,q)=>Math.hypot(p.x-PK.x,p.z-PK.z)-Math.hypot(q.x-PK.x,q.z-PK.z))[j];if(u.engaged)return true;
      const e=nahF(o.x,o.z,30);if(e){if(u.atkT!==e.i)auftrag(u,e.i,true);return true;}hin(o);return true;}
    // Angreifer in der Stadt: zwei Nahkämpfer gehen gemeinsam zum nächsten fehlenden Ort (einer nach dem anderen), der Rest kämpft wie bisher
    if(u.engaged)return false;const need=fehlt();if(need<=0)return false;
    const A=U.filter(v=>v.side===att&&!v.fern&&!v.gen&&!v.def.reit&&!v.art&&aktiv(v)&&wandInnen(v.cz,v.cx)),k=A.indexOf(u);if(k<0||k>=2)return false;
    const e0=WA.o[0],ex=e0?e0.q.x:PK.x,ez=e0?e0.q.z:PK.z,Z=L.filter(o=>o.bes!==att).sort((p,q)=>Math.hypot(p.x-ex,p.z-ez)-Math.hypot(q.x-ex,q.z-ez)).slice(0,1);if(!Z.length)return false;
    if(nahF(u.cx,u.cz,16))return false;hin(Z[k%Z.length]);return true;
  }
  function zeige(W,Hh){   // Zeichen am Ort: Bronzescheibe in der Farbe des Besitzers, Balken nur beim Einnehmen, Name nur am Anfang und beim Wechsel
    if(!L.length)return;
    if(!dom){dom=1;_p=new THREE.Vector3();const st=document.createElement('style');st.textContent='#esch .ortz{position:fixed;left:0;top:0;display:none;pointer-events:none;text-align:center;white-space:nowrap;z-index:1;text-shadow:0 1px 3px #000,0 0 8px #000}#esch .ortz em{display:block;width:30px;height:30px;margin:0 auto;border-radius:50%;background:#1a140dd0;border:2px solid var(--oc,#d9b36a);box-shadow:0 1px 4px #000a}#esch .ortz svg{display:block;width:20px;height:20px;margin:5px;fill:var(--oc,#d9b36a)}#esch .ortz i{display:block;visibility:hidden;height:3px;width:34px;margin:3px auto 0;border-radius:2px;background:#0009}#esch .ortz.lauf i{visibility:visible}#esch .ortz u{display:block;height:100%;width:0;border-radius:2px;background:var(--of,#c4503f)}#esch .ortz span{display:none;font:600 12.5px/1.25 var(--f2);color:#eadfc8}#esch .ortz.txt span{display:block}';
      const e0=$('ortsch');e0.parentNode.appendChild(st);for(const o of L){const e=document.createElement('div');e.className='ortz';e.innerHTML='<em><svg viewBox="0 0 24 24"><path d="'+BILD[o.typ]+'"/></svg></em><i><u></u></i><span></span>';e0.parentNode.insertBefore(e,e0);o.el=e;}}
    const sicht=(phase==='aufstellung'||phase==='schlacht')&&!REG;if(phase==='aufstellung'&&Z0>0){neuS();Z0=0;}
    for(const o of L){const e=o.el;if(!e)continue;let da=false;
      if(sicht){_p.set(o.x,H(o.x,o.z)+5,o.z).project(camera);const x=(_p.x+1)*.5*W,y=(1-_p.y)*.5*Hh;
        if(_p.z<1&&x>24&&x<W-24&&y>Hh*.14&&y<Hh*.86){da=true;e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)';
          const k=(o.bes===0?1:0)+(o.uhr>0?2:0)+(phase==='aufstellung'||schlachtZ<14||o.uhr>0||schlachtZ-o.wZ<6?4:0);
          if(e._k!==k){e._k=k;e.style.setProperty('--oc',o.bes===0?'#d9b36a':'#c4503f');e.style.setProperty('--of',o.bes===0?'#c4503f':'#d9b36a');e.className='ortz'+(k&2?' lauf':'')+(k&4?' txt':'');}
          txt(e.children[2],o.name);wid(e.children[1].firstChild,o.uhr/T_NEHMEN*100);}}
      const d=da?'block':'none';if(e._d!==d){e._d=d;e.style.display=d;}}
  }
  return{L,bau,weg,tick,ki,zeige,fehlt,
    deckel:()=>fehlt()>0?Math.max(PK.uhr,PK.zeit*.5):PK.zeit,   // ohne Mehrheit läuft die Marktuhr höchstens bis zur Hälfte
    marktText:ich=>{const n=fehlt();return n?(ich?'Erst noch '+(n>1?n+' Orte':'einen Ort')+' nehmen':'Dem Feind '+(n>1?'fehlen noch '+n+' Orte':'fehlt noch ein Ort')):'';},
    ankunft:sd=>{const o=sd===att&&L.find(o=>o.typ==='torhaus'&&o.bes===sd);return o?[o.x+(Math.random()-.5)*5,o.z+(Math.random()-.5)*5]:null;},   // Torhaus: Verstärkung des Angreifers kommt hier herein
    zeitende:()=>(fehlt()<=0&&PK.a>0&&PK.d===0)===(att===0)?'sieg':'niederlage',   // Zeitgrenze: die Stadt hält, außer der Angreifer steht allein auf dem Markt und hat die Mehrheit
    get stand(){return{ver:VER,n:L.length+1,bauten:ORTE_LM.length,braucht:((L.length+1)>>1)+1,fehlt:fehlt(),orte:L.map(o=>({typ:o.typ,name:o.name,x:+o.x.toFixed(1),z:+o.z.toFixed(1),r:o.r,bes:o.bes,akt:o.akt,uhr:+o.uhr.toFixed(1),a:o.a,d:o.d,tor:o.tor?o.tor.id:null}))};},
    /* ---- Später (Regelgerüst in regeln_belagerung.md, noch nicht umgesetzt) ----
       stadtFaellt(): wird gerufen, wenn die Marktuhr voll ist. Heute false = die Schlacht endet. Hier beginnt künftig der zweite Abschnitt (zitadelle) in derselben Schlacht.
       burg(plan): Bauplan einer Burg (Ringe, Tore, Höfe, Orte, Laufwege) -> Höfe als Orte mit fester Reihenfolge; tick() gibt dann nur den jeweils nächsten Hof frei.
       bergfried(wahl): Finale nach dem innersten Hof – 'abzug' | 'feuer' | 'sturm'. */
    stadtFaellt:()=>false,burg:null,bergfried:null,zitadelle:null};
})();
/* ====================================================================================================
   Zitadelle, Teil 2 (28.12.2026): zweiter Abschnitt derselben Schlacht. Regeln: dev/docs/regeln_belagerung.md D. Nur mit fest.innen='zitadelle' und Ring.
   Fällt die Stadt, zieht sich der Rest der Stadtwache (näher als 60 m) zurück, der Angreifer wählt „Stürmen“ oder „Stadt halten“. Für den Sturm
   tauscht das Spiel den Mauerring: RI, WA.L und die Bildteile gehören dann der Zitadelle, alle Sturmregeln laufen unverändert. Einhängepunkte: überall „ZIT“.
   ==================================================================================================== */
const ZIT=ZIT_AN&&RI&&RI.zp&&PK?(()=>{
  const att=1-PK.seite,vert=PK.seite,F=RI.zp,burg=GEL.mauer.ep===0,T_HOF=burg?15:30,MAX=2,stadt=RI;   // Burg als Zitadelle (Antike): Burgregeln, 15 s und zwei Einheiten im Hof
  let ring=null,merk=null,S,tf=null,kn=null,kiT=0;
  const leer=()=>{S={an:false,wahl:null,frage:false,warte:0,besatzung:0,ergeben:0,genommen:false,gar:new Set()};};leer();
  const summe=(sd,f)=>U.reduce((n,u)=>n+(u.side===sd&&aktiv(u)&&(!f||f(u))?u.strength:0),0);
  function setze(u,x,z,f){u.cx=u.mx=u.startX=x;u.cz=u.mz=u.startZ=z;u.f=f;u.hasDest=false;u.destX=x;u.destZ=z;u.aiT=0;
    for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]>S_FLIEH)continue;sSt[id]=S_FORM;slotPos(u,s,id);sX[id]=_tx;sZ[id]=_tz;sR[id]=f+sJR[id];sWY[id]=0;gangSetzen(id,null);sVX[id]=sVZ[id]=0;sKX[id]=sKZ[id]=0;sMov[id]=0;sFoe[id]=-1;sAct[id]=A_NIX;sDelay[id]=Math.random()*.4;}}
  function frei(u){u.wA=u.wZ=u.wehrZ=null;u.wehr=null;u.atkT=-1;u.fBef=-1;u.zielF=u.festF=null;u.rueck=u.zurueck=u.loesen=u.bajo=u.reserve=false;u.engaged=false;u.zugS=null;u.sperrT=0;}
  function raus_(u,st){frei(u);u.strength=0;for(let q=0;q<PRO;q++){const id=u.i*PRO+q;if(sSt[id]<=S_FLIEH)sSt[id]=S_WEG;}u.occ.fill(-1);u.state='geflohen';}
  function beginne(){
    const D=U.filter(u=>u.side===vert&&!gone(u)&&u.state!=='wartet'&&u.strength>0),nah=D.filter(u=>u.state!=='flieht'&&Math.max(0,-zitD(F,u.cx,u.cz))<60);
    if(!nah.length)return false;
    S.an=true;if(!ring)ring=zitRing(F,stadt);
    merk={L:WA.L,fest:WA.fest,TU:WA.TU,BA:WA.BA,BT:WA.BT,lad:WA.lad,tow:WA.tow,x:PK.x,z:PK.z,r:PK.r,zeit:PK.zeit};
    for(const u of U)frei(u);
    for(const u of D)if(!nah.includes(u)){const n=u.strength;S.ergeben+=n;u.gefangen=(u.gefangen||0)+n;raus_(u);}   // abgeschnitten: ergibt sich
    for(const u of U)if(u.side===vert&&u.state==='wartet'){u.fled=(u.fled||0)+u.strength;raus_(u);}   // Verstärkung der Stadt kommt nicht mehr hinein
    const wm=merk.L.find(q=>q.k&&!q.bas),tm=merk.L.find(q=>!q.k);
    WA.L=ring.abschnitte(WA.holz,wm?wm.max:100,tm?tm.max*.9:90);WA.o.length=0;WA.towU=WA.towQ=null;WA.tow=false;WA.TU=[];WA.BA=[];WA.BT=[];WA.fest={};WA.lad=merk.lad&&stadt.G<4;   // kein Leiterangriff bei Stufe 4; die Geschütze der Stadtmauer schweigen
    RI=ring;if(WA.teile)WA.teile(true);
    const w=F.W(0,burg?1:2);PK.x=w[0];PK.z=w[1];PK.r=(F.bast?11:10.5)*F.k;PK.zeit=T_HOF;PK.uhr=0;PK.a=PK.d=0;PK.fertig=false;PK.besetzt=false;PK.los=true;
    if(PK.ring){ringSetzen(PK.ring,PK.x,PK.z,0,PK.r,PK.r,.35);ringSetzen(PK.fill,PK.x,PK.z,0,PK.r,PK.r,.3);PK.ring.material.color.setHex(FARBE[PK.seite]);PK.fill.material.color.setHex(FARBE[PK.seite]);}
    /* Besatzung: Schützen auf die Mauern zum Markt, die anderen in den Hof hinter das Tor */
    const vorn=atan_(F.fx,F.fz),mauern=WA.L.filter(q=>q.k&&!q.bas&&q.len>=11).sort((a,b)=>F.lok(b.x,b.z)[1]-F.lok(a.x,a.z)[1]),PL=[[0,8],[-6.5,5],[6.5,5],[0,2],[-8,-1],[8,-1],[0,-3.5],[-4,10],[4,10],[-9,7],[9,7],[0,5]];let k=0;
    for(const u of nah){u.state='steht';u.morale=Math.max(u.morale,u.def.mor*.75);S.gar.add(u.i);S.besatzung+=u.strength;   // hinter Mauern fasst die Wache wieder Mut
      const q=u.fern&&u.mun>0&&!u.def.reit&&!u.art&&!u.ele&&!u.gen?mauern.find(q=>wehrFrei(q,u)):null;
      if(q){setze(u,qx(q,.55),qz(q,.55),qf(q));wehrAuf(u,q,true);continue;}
      const p=F.W(PL[k%PL.length][0],PL[k%PL.length][1]);k++;setze(u,p[0],p[1],vorn);}
    /* Angreifer: wer noch vor der Stadt steht, ist jetzt durch das Haupttor herein; Geschütze fahren vor das Tor der Zitadelle */
    let a=0,g=0;for(const u of U){if(u.side!==att||gone(u)||u.state==='wartet'||u.state==='flieht')continue;u.morale=Math.min(u.def.mor,u.morale+5);
      stadt.at(u.cx,u.cz);const draussen=_wgd<3;
      if(u.art){const p=F.W((g%2?1:-1)*((g+1)>>1)*9,F.E/F.k+19);g++;if(stadt.raus(p[0],p[1],2)){p[0]=_hx;p[1]=_hz;}setze(u,p[0],p[1],vorn+PI);}
      else if(draussen){stadt.pos((a%2?1:-1)*((a+1)>>1)*8,11);let x=_wgx,z=_wgz;a++;if(stadt.raus(x,z,1.5)){x=_hx;z=_hz;}setze(u,x,z,atan_(F.X-x,F.Z-z));}
      else if(F.block(u.cx,u.cz,4)){const p=F.W(0,F.E/F.k+8);setze(u,p[0],p[1],vorn+PI);}}
    stillT=0;WA.kT=0;kiT=0;
    ereignis('horn',PK.x,PK.z);ziel.x=F.X;ziel.z=F.Z;dist=Math.min(dist,105);camSetzen();blende_();
    hinweis('Die Stadt ist gefallen. Die Zitadelle hält noch.');
    if(!KIS[att]){S.frage=true;pausiert=true;tafel();uiAktualisieren();}else S.warte=2.5;
    return true;}
  const atan_=(x,z)=>Math.atan2(x,z);
  function blende_(){const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;background:#0b0805;opacity:1;pointer-events:none;z-index:4;transition:opacity 1.1s ease .15s';$('ende').parentNode.appendChild(e);requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.opacity='0'));setTimeout(()=>e.remove(),1600);}
  const tafelZu=()=>{if(tf)tf.style.display='none';};
  function tafel(){if(!tf){const st=document.createElement('style');st.textContent='#esch #zittafel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;background:var(--holz);border:1px solid #e8c98a40;border-radius:12px;box-shadow:0 20px 60px #000d,inset 0 1px 0 #ffffff12;padding:16px 24px 18px;width:min(400px,90vw);max-height:94vh;overflow:auto;z-index:5;pointer-events:auto;text-align:center}#esch #zittafel h2{margin:0;font:700 28px/1.15 var(--f1);color:var(--gold)}#esch #zittafel p{margin:2px 0 10px;color:var(--mut);font-size:15px}#esch #zittafel .plak{display:flex;flex-direction:row;width:100%;gap:14px;text-align:left;padding:7px 0;border-top:1px solid #ffffff14;font-size:18px}#esch #zittafel .plak i{flex:none;margin:0}#esch #zittafel .plak small{position:static;width:auto;height:auto;opacity:1;overflow:visible;white-space:normal;display:block;font:500 14px/1.25 var(--f2);color:var(--mut)}#esch #zittafel .gr{display:flex;justify-content:center;gap:18px;margin:0 0 10px;font:600 14px var(--f2)}#esch #zittafel .gr b{color:#8a8478;font-weight:600}#esch #zittafel .gr b.ja{color:var(--gold)}';tf=document.createElement('div');tf.id='zittafel';$('ende').parentNode.append(st,tf);}
    const K=(id,sy,t,k)=>'<button class="plak" data-w="'+id+'"><i><img alt="" src="'+SYMB[sy]+'"></i><span><b>'+t+'</b><small>'+k+'</small></span></button>';
    tf.innerHTML='<h2>Zitadelle</h2><p>Die Stadt ist dein. '+S.besatzung+' Mann halten die '+(burg?'Burg':'Zitadelle')+'.</p>'+K('sturm','angreifen','Stürmen',T_HOF+' s allein im Hof: alles gehört dir')+K('halten','halten','Stadt halten, Zitadelle aushungern','Keine weiteren Verluste, sie fällt nach wenigen Runden');
    tf.querySelectorAll('button').forEach(b=>{b.onclick=()=>wahl(b.dataset.w);b.addEventListener('pointerdown',e=>e.stopPropagation());});tf.style.display='block';}
  function wahl(w){if(!S.an||phase!=='schlacht')return false;
    if(w==='sturm'){S.wahl='sturm';S.frage=false;S.warte=0;pausiert=false;tafelZu();hinweis(att===0?'Sturm auf die Zitadelle!':'Der Feind stürmt die Zitadelle!');uiAktualisieren();return true;}
    if(w==='halten'){S.wahl='halten';S.frage=false;pausiert=false;tafelZu();PK.fertig=true;hinweis(att===0?'Die Stadt bleibt besetzt, die Zitadelle wird ausgehungert.':'Der Feind hält die Stadt und hungert die Zitadelle aus.');ende(att===0?'sieg':'niederlage');return true;}
    return false;}
  /* Der Computer stürmt nur mit klarer Übermacht und einem Mittel gegen das Tor; schmilzt sie, lässt er ab */
  const mittel=()=>WA.ram||WA.o.length>0||WA.lad||U.some(u=>u.side===att&&aktiv(u)&&(u.art&&u.mun>0||u.ele));
  function tick(dt){if(!S.an||S.frage||PK.fertig)return;
    if(S.warte>0){if((S.warte-=dt)<=0)wahl(summe(att,u=>!u.art)>=2.2*summe(vert)&&mittel()?'sturm':'halten');return;}
    if(KIS[att]&&(kiT+=dt)>5){kiT=0;if(summe(att,u=>!u.art)<1.1*summe(vert))wahl('halten');}}
  const imHof=(x,z)=>zitD(F,x,z)>1;
  const voll=(u,x,z)=>burg&&S.an&&u.side===att&&!imHof(u.cx,u.cz)&&imHof(x,z)&&U.filter(v=>v!==u&&v.side===att&&aktiv(v)&&(imHof(v.cx,v.cz)||v.hasDest&&imHof(v.destX,v.destZ))).length>=MAX;
  const warteP=u=>F.W(((u.i%5)-2)*7,F.E/F.k+7+(u.i%2)*5);
  function ki(u){if(!S.an||!burg||!KIS[u.side]||u.side!==att||u.fern||u.art||u.engaged||!aktiv(u)||imHof(u.cx,u.cz))return false;
    const E=U.filter(v=>v.side===att&&aktiv(v)&&!v.art&&!v.fern),drin=E.filter(v=>imHof(v.cx,v.cz)).length,k=E.filter(v=>!imHof(v.cx,v.cz)).indexOf(u);if(drin+k<MAX)return false;
    const p=warteP(u);u.wA=null;if(Math.hypot(u.cx-p[0],u.cz-p[1])>3){if(!u.hasDest||Math.hypot(u.destX-p[0],u.destZ-p[1])>3)befehl(u.i,p[0],p[1],false);}else if(u.hasDest)halt(u);return true;}
  function reset(){if(!S.an){leer();return;}
    if(WA.neu)WA.neu(null);if(WA.teile)WA.teile(false);
    RI=stadt;Object.assign(WA,{L:merk.L,fest:merk.fest,TU:merk.TU,BA:merk.BA,BT:merk.BT,lad:merk.lad,tow:merk.tow});WA.o.length=0;WA.towU=WA.towQ=null;
    PK.x=merk.x;PK.z=merk.z;PK.r=merk.r;PK.zeit=merk.zeit;if(PK.ring){ringSetzen(PK.ring,PK.x,PK.z,0,PK.r,PK.r,.35);ringSetzen(PK.fill,PK.x,PK.z,0,PK.r,PK.r,.3);}
    tafelZu();if(kn){kn.hidden=true;kn.style.display='none';}leer();}
  function knopf(){const an=S.an&&att===0&&!S.frage&&phase==='schlacht';if(!kn){if(!an)return;kn=document.createElement('button');kn.className='plak';kn.id='bHalten';kn.innerHTML='<i><img alt="" src="'+SYMB.halten+'"></i><span><b>Stadt halten</b></span>';$('bLoesen').after(kn);kn.onclick=()=>wahl('halten');kn.addEventListener('pointerdown',e=>e.stopPropagation());}kn.hidden=!an;kn.style.display=an?'':'none';}
  return{S:()=>S,get an(){return S.an;},T_HOF,form:F,tick,ki,voll,warteP,wahl,reset,knopf,
    stadtFaellt(){if(S.an){S.genommen=true;return false;}return beginne();},
    ankunft:sd=>S.an?F.W((Math.random()-.5)*10,F.E/F.k+16):null,
    schild:ich=>['Zitadelle '+(ich?'einnehmen':'halten'),PK.uhr>0?'noch '+Math.ceil(T_HOF-PK.uhr)+' s'+(PK.a&&PK.d?', umkämpft':''):ich?(WA.o.length?T_HOF+' s ohne Feind im Hof stehen':'Tor aufbrechen oder eine Bresche schießen'):'Kein Feind darf '+T_HOF+' s allein im Hof stehen'],
    leiste:()=>'Zitadelle: '+Math.floor(PK.uhr)+'/'+T_HOF+' s',
    endText:sieg=>{const h=S.wahl==='halten';return att===0?(sieg?(h?'Die Stadt ist dein. Die Zitadelle wird ausgehungert.':'Stadt und Zitadelle sind dein.'):'Dein Heer ist an der Zitadelle gescheitert.'):(sieg?'Die Zitadelle hat standgehalten.':h?'Die Stadt ist gefallen. Die Zitadelle hält noch aus.':'Stadt und Zitadelle sind gefallen.');},
    daten(sieg){if(!S.an)return undefined;const angr=att===0?sieg:!sieg,h=S.wahl==='halten';return{wahl:h?'halten':'sturm',genommen:angr&&!h,besatzung:h?summe(vert,u=>S.gar.has(u.i)):0,ergeben:S.ergeben};}};
})():null;
const FAHNHOLZ=new THREE.MeshLambertMaterial({color:lin(74,54,32)}),FAHNGOLD=new THREE.MeshLambertMaterial({color:lin(214,170,84)});GMATS.push(FAHNHOLZ,FAHNGOLD);
const FAHNGEOS=new Set([FAHNEGEO,TUCHGEO,STANGEGEO,QUERGEO,SPITZGEO,KNAUFGEO]);   // gemeinsam, erst beim Abbau freigeben
function marker(){
  punktBauen();
  U.forEach(u=>{
    u.ring=ringBauen(FARBE[u.side],.35);scene.add(u.ring);
    const g=new THREE.Group(),kul=ROSTER[u.i]&&ROSTER[u.i].kultur||'latein',ep=ROSTER[u.i]&&ROSTER[u.i].epoche|0,rs=ROMSPAET(kul,ep),draco=rs&&u.def.reit&&!u.gen,hoch=!draco&&(ep===0||rs||kul==='steppe');
    const z=ep===2?maZeichen(kul,ROSTER[u.i].stamm||ROSTER[u.i].volk):ep===1&&/latein|griechisch|germanisch|britisch|keltisch|iberisch|kaukasisch/.test(kul)?spaetZeichen(kul,ROSTER[u.i].stamm||ROSTER[u.i].volk):ep>0&&/latein|griechisch|germanisch|britisch|keltisch|iberisch|kaukasisch/.test(kul)?'kreuz':FAHNZEICHEN[kul]||'raute';
    const teil=(ge,ma,x,y)=>{const o=new THREE.Mesh(ge,ma);o.position.set(x,y,0);o.castShadow=true;o.userData.sonne=0;g.add(o);return o;};
    teil(STANGEGEO,FAHNHOLZ,0,2.6);teil(SPITZGEO,FAHNGOLD,0,5.42);teil(KNAUFGEO,FAHNGOLD,0,5.2);
    if(hoch){const q=teil(QUERGEO,FAHNHOLZ,0,4.95);q.rotation.z=Math.PI/2;teil(KNAUFGEO,FAHNGOLD,-.51,4.95).scale.setScalar(.7);teil(KNAUFGEO,FAHNGOLD,.51,4.95).scale.setScalar(.7);}
    const pid=GEFECHT.fahnen?GEFECHT.fahnen[u.side]:({Frankreich:'frankrep','Österreich':'oesterreich',Spanien:'kastilien',England:'england'})[SEITE[u.side]],lf=!hoch&&!draco&&ep>=3&&landFahne(pid,FARBE[u.side],!!u.gen);
    const fl=teil(draco?dracoGeo():hoch?TUCHGEO:FAHNEGEO,fahnenStoff(draco?dracoBild(FARBE[u.side]):lf||fahnenBild(z,hoch,!!u.gen,FARBE[u.side]),hoch),hoch?0:.77,hoch?4.42:4.62);if(hoch)fl.position.z=.06;
    g.scale.setScalar(.84);u.flag=g;scene.add(g);   // Stange 4,3 m, Tuch rund 70 × 85 cm (echte Vexilla: 50 × 50 cm, für die Lesbarkeit etwas größer)
    if(u.gen){   // Feldherr: höhere Standarte in Gold, Aura-Ring (nur bei Auswahl sichtbar)
      g.scale.setScalar(1);
      u.auraR=ringBauen(0xe0b45a,.0,auraGeo);u.auraR.visible=false;scene.add(u.auraR);
    }
  });
}
function markerUpdate(t){
  RW.frame(t);
  U.forEach(u=>{
    const sichtbar=!gone(u)&&!(u.side===1&&u.vers);u.ring.visible=sichtbar;u.flag.visible=sichtbar&&u.state!=='flieht';
    if(!sichtbar){if(u.auraR)u.auraR.visible=false;return;}
    ringSetzen(u.ring,u.cx,u.cz,u.f,u.rx*u.fk,u.rz*u.fk,.3);
    const s=selM.has(u.i);
    u.ring.material.color.setHex(s?0xe0b45a:RW.feuer.has(u.i)?0xff5a2a:RW.ziel.has(u.i)?0xffb04a:FARBE[u.side]);
    u.ring.material.opacity=s?.65+.3*Math.sin(t*.006):RW.feuer.has(u.i)?.7+.25*Math.sin(t*.008):RW.ziel.has(u.i)?.5:(u.state==='flieht'?.12:.2);if(u.vers&&u.side===0)u.ring.material.opacity*=.5;u.ring.material.opacity*=Math.max(s?.25:0,Math.min(1,(dist-16)/26));if(s&&u.engaged)u.ring.material.opacity*=selM.size>2?.28:.6;   // eigene versteckte Einheit: Ring halbtransparent; nicht gewählte Ringe zurückhaltender
    const c=Math.cos(u.f),sn=Math.sin(u.f);let fx=u.cx-3.4*sn,fz=u.cz-3.4*c;
    if(u.gen&&u.genAlive&&u.genId>=0&&sSt[u.genId]<=S_FLIEH){fx=sX[u.genId]-1.1*sn+1.0*c;fz=sZ[u.genId]-1.1*c-1.0*sn;u.flag.visible=true;}   // Standarte steht beim Feldherrn
    if(u.traeger>=0&&traegerFahne(u,t)){u.flag.visible=sichtbar;}else{u.flag.position.set(WA&&u.wehr?qx(u.wehr,1.2):fx,(BU&&u.wehr?u.wehr.oben:H(fx,fz)+(WA&&u.wehr?WA.h:0)),WA&&u.wehr?qz(u.wehr,1.2):fz);u.flag.rotation.set(0,u.f,0);}
    if(u.auraR){const ag=u.genAlive&&u.genId>=0&&sSt[u.genId]<=S_KAMPF&&s&&phase!=='ende';u.auraR.visible=ag;
      if(ag){ringSetzen(u.auraR,sX[u.genId],sZ[u.genId],0,AURA_R,AURA_R,.35);u.auraR.material.opacity=.3+.1*Math.sin(t*.004);}}
  });
  const S=sel>=0?U[sel]:null,wipp=Math.sin(t*.008)*.35;
  destPfeil.visible=false;ZM.frame(t);VORM.frame(t);MP.frame();if(SBILD)SBILD.frame();
  const Z=S&&!gone(S)?(S.atkT>=0?U[S.atkT]:(S.fBef>=0?U[S.fBef]:null)):null;
  if(Z&&!gone(Z)&&phase==='schlacht'){zielPfeil.visible=true;zielPfeil.position.set(Z.cx,H(Z.cx,Z.cz)+9.5+wipp,Z.cz);}
  else zielPfeil.visible=false;
}

