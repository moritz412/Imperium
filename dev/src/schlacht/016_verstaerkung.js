/* ---- Verstärkung (R5, 31.10.): Einheiten mit Beschreibung verst:{t,rand} warten (state 'wartet', unsichtbar, zählen nicht). Regel je Seite: die nächste (kleinste t) trifft ein, wenn
   ihre Zeit t erreicht ist UND weniger als VERST_MAX Einheiten auf dem Feld stehen (fliehende zählen mit, bis sie das Feld verlassen haben) UND seit der letzten Ankunft der Seite 10 s vergangen sind;
   hat die Seite gar keine kampffähige Einheit mehr auf dem Feld, kommt sie sofort. Eintritt am Rand (links/rechts/hinten), eigene Einheiten marschieren ein Stück ins Feld. ---- */
const VERST_MAX=10,VERST_GES=16,VERST_ABST=10,verstLetzt=[-99,-99];
function verstTick(){
  for(let sd=0;sd<2;sd++){
    let w=null;for(const u of U)if(u.side===sd&&u.state==='wartet'&&(!w||u.ank.t<w.ank.t))w=u;
    if(!w)continue;
    let feld=0,ges=0,leer=true;for(const u of U)if(!gone(u)&&u.state!=='wartet'){ges++;if(u.side===sd){feld++;if(u.state!=='flieht')leer=false;}}
    const platz=feld<VERST_MAX||feld<VERST_MAX+3&&ges<VERST_GES;   // 29.12.: sind auf dem Feld weniger Truppen übrig, darf auch die elfte kommen (sie stand sonst bis zum Schluss auf „rückt nach“)
    if(leer||(schlachtZ>=w.ank.t&&platz&&schlachtZ-verstLetzt[sd]>=VERST_ABST)){
      if(w.ank.grp==null)verstAnkunft(w,0,1);
      else{const G=U.filter(u=>u.side===sd&&u.state==='wartet'&&u.ank.grp===w.ank.grp).slice(0,Math.max(1,Math.max(VERST_MAX-feld,ges<VERST_GES?Math.min(VERST_MAX+3-feld,VERST_GES-ges):0)));G.forEach((u,k)=>verstAnkunft(u,k,G.length));heerAnkunft(G);}}
  }
}
/* Ein ganzes Heer trifft ein (Zange, 23.12.): aus der Richtung, in der es auf der Karte steht. In Flanke oder Rücken erschüttert es den Gegner und macht den eigenen Reihen Mut. */
function heerAnkunft(G){
  const u=G[0],sd=u.side,rd=u.ank.rand,wo=rd==='ruecken'?(sd===0?'im Rücken des Feindes':'in deinem Rücken'):rd==='hinten'?(sd===0?'hinter deinen Reihen':'hinter dem Feind'):'von '+((rd==='links')?'rechts':'links');   // Blick des Spielers nach +z: x>0 liegt links
  const n=u.ank.heer||(sd===0?'Verstärkung':'Ein feindliches Heer');hinweis(n+' erscheint '+wo+'!');ereignis('horn',u.cx,u.cz);
  if(rd!=='hinten')for(const v of U){if(gone(v)||v.state==='wartet'||v.state==='flieht')continue;if(v.side===sd)v.morale=Math.min(v.def.mor,v.morale+5);else v.morale-=rd==='ruecken'?8:5;}
  if(sd===0)for(const v of G)befehl(v.i,v.ank.ex,v.ank.ez,false);
  augenblick('heer',u.i,G.length);
}
function verstAnkunft(u,k=0,n=1){
  const sd=u.side,zs=sd===0?-1:1,rd=BU?'hinten':u.ank.rand==='ruecken'&&WA?'rechts':u.ank.rand,vs=(k-(n-1)/2)*24,rs=rd==='ruecken'?-1:1;let x=0,z=zs*(FELD_Z-12),f=sd===0?0:PI,ex=0,ez=zs*80;
  if(rd==='links'){x=-FELD_X+12;z=zs*50;f=PI/2;ex=-FELD_X+80;ez=z;}else if(rd==='rechts'){x=FELD_X-12;z=zs*50;f=-PI/2;ex=FELD_X-80;ez=z;}
  if(rd==='ruecken'){z=-zs*(FELD_Z-12);f=sd===0?PI:0;ez=-zs*84;x=ex=vs;}else if(rd==='hinten')x=ex=vs;else{z+=vs;ez=z;}
  if(GROSSE&&sd!==WA.seite){if(rd==='hinten')ez=zs*(FELD_Z-34);if(wandD(ez,ex)>-30){RI.pos(_wgs,-30);ex=_wgx;ez=_wgz;}}   // große Stadt: Ziel der Verstärkung liegt vor der Mauer
  z=Math.max(-FELD_Z+8,Math.min(FELD_Z-8,z));u.ank.ex=ex;u.ank.ez=ez;
  if(WA&&sd===WA.seite){if(RI){x=RI.cx+(Math.random()-.5)*8;z=RI.cz;ex=x;ez=z;f=sd===0?0:PI;}else{x=(Math.random()-.5)*50;z=wandZ(WA.t-9);f=sd===0?0:PI;ex=x;ez=wandZ(40);}}
  {const o=ZIT&&sd!==WA.seite&&ZIT.ankunft(sd)||ORTE&&ORTE.ankunft(sd);if(o){x=ex=u.ank.ex=o[0];z=ez=u.ank.ez=o[1];}}
  u.state='steht';u.ank.da=true;u.ank.zeit=Math.round(schlachtZ);verstLetzt[sd]=schlachtZ;
  u.cx=u.mx=u.startX=x;u.cz=u.mz=u.startZ=z;u.f=f;u.hasDest=false;u.aiT=0;
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0)continue;sSt[id]=S_FORM;slotPos(u,s,id);sX[id]=_tx;sZ[id]=_tz;sR[id]=f+sJR[id];sVX[id]=sVZ[id]=0;sKX[id]=sKZ[id]=0;sMov[id]=0;sFoe[id]=-1;sDelay[id]=Math.random()*.5;}
  if(sd===0)befehl(u.i,ex,ez,false);
  if(u.ank.grp==null)hinweis((sd===0?'Verstärkung trifft ein: ':'Feindliche Verstärkung: ')+u.name+' ('+(rd==='hinten'?'von hinten':'von '+(rd==='links'?'rechts':'links'))+')');
}
function ende(was){
  sPanK.fill(0);sTr.fill(0);sTw.fill(0);
  phase='ende';ergebnis=was;gA.fill(0);G.fliegend=0;if(was==='sieg'){ereignis('sieg_jubel',ziel.x,ziel.z);ereignis('rf_sieg',ziel.x,ziel.z);}
  const gew=was==='sieg'?0:1;
  for(let i=0;i<NA;i++){
    const st=sSt[i];if(st!==S_FORM&&st!==S_KAMPF)continue;
    sSt[i]=S_FORM;sFoe[i]=-1;sAct[i]=A_NIX;sKX[i]=sKZ[i]=0;sVX[i]=sVZ[i]=0;
    if(sSide[i]===gew){sJub[i]=1;setClip(i,C.jubeln,sJit[i],true);}
    else{sJub[i]=2;setClip(i,C.stehen_bereit,sJit[i],true);}
  }
  augenblick('ende',was);uiEnde();
}

/* ====================================================================================================
   5  KI  (einfach und vorsichtig)
   ==================================================================================================== */
let stillT=0;const verst0=v=>v.vers&&!(stillT>45&&KIS[1-v.side]);
function naechster(u,mitFl){
  let best=null,bd=1e9;
  for(const v of U){if(v.side===u.side||gone(v)||verst0(v))continue;if(!mitFl&&v.state==='flieht')continue;
    const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;best=v;}}
  return best;
}
/* ---- Verstecken im Wald (R3, 31.10.): versteckt = Mittelpunkt im Wald (WF>=.5), nicht im Kampf/Schuss/Lauf, kein Feind nah (40 m, Reiter 50 m, Fernkämpfer +10 m). Entdeckt/Angriff: 10 s sichtbar.
   Versteckte Einheiten sind für die Gegenseite unsichtbar (naechster, fernZiel, Banner, Figuren, Feindliste). Angriff aus dem Versteck: Moralschock beim Ziel. ---- */
const VERS_WF=.5,VERS_AUF=10,VERS_SCHOCK=8;
function versteckTick(dt){
  for(const u of U){
    if(gone(u)||u.state==='flieht'||u.strength<=0){u.vers=false;u.aufT=0;continue;}
    const war=u.vers;if(u.aufT>0)u.aufT-=dt;
    const aktiv=u.engaged||u.schiessT>0||u.salveT>0||u.runT>0||(u.hasDest&&u.run)||u.state==='lauf';
    if(aktiv){
      if(war){   // Angriff aus dem Versteck
        let T=u.engaged&&u.foeU>=0?U[u.foeU]:u.fZ>=0?U[u.fZ]:u.atkT>=0?U[u.atkT]:null;
        if(T&&(T.side===u.side||gone(T)||(u.fZ<0&&!u.engaged&&Math.hypot(T.cx-u.cx,T.cz-u.cz)>70)))T=null;
        if(T){T.morale=Math.max(0,T.morale-VERS_SCHOCK);if(T.m0!=null)T.m0=Math.max(0,T.m0-VERS_SCHOCK);zaehler.hinterhalt++;hinweis('Hinterhalt! '+u.name+' schlägt aus dem Wald zu.');}
      }
      u.vers=false;u.aufT=VERS_AUF;continue;
    }
    let ok=u.aufT<=0&&WF(u.cx,u.cz)>=VERS_WF;
    if(ok){const R=LAU&&LAU.an&&u.side===0?30:(u.def.reit?50:40)+(u.fern?10:0);   // vorbereiteter Hinterhalt: Pferde gehalten, alle still
      for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.strength<=0)continue;if(Math.hypot(v.cx-u.cx,v.cz-u.cz)<R){ok=false;u.aufT=VERS_AUF;break;}}}
    u.vers=ok;
  }
}
function vorVerstecktem(u){   // nur versteckte Gegner im Feld: ohne Auftrag in ihre Richtung vorrücken (wie bisher), ohne sie als Ziel zu sehen
  if(u.hasDest)return;let b=null,bd=1e9;
  for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht')continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;b=v;}}
  if(b){u.destX=b.cx;u.destZ=b.cz;u.hasDest=true;u.atkT=-1;u.run=false;}
}
/* ---- Fähigkeiten (31.10., R1): Schildkröte, Keil, Schildwall (An/Aus) und Wurfsalve (einmal) ---- */
function faehigListe(u){if(fpKann(u))return['feuerpfeil'];let L=FAEH[u.def.pakId]||[];
  if(u.ant&&!u.def.reit&&!u.fern&&u.gat==='wild'&&u.def.schild>0){const n=u.ein.kultur==='germanisch'&&!u.def.speer?'keil':'schildwall';L=L.filter(x=>x==='salve').concat(n);}   // Kelten: Schildwall (Caesar, BG I 24) · Germanen: Speere Schildwall, Schwerter Keil (Tacitus, Germ. 6)
  if(u.def.reit&&!u.fern&&!u.wagen&&!u.def.wagen&&!L.includes('keil'))L=L.concat('keil');if(u.def.ele||u.def.art)return[];L=L.filter(n=>n==='keil'?u.def.reit||u.ant&&u.gat==='wild':!u.def.reit&&!(n==='salve'&&u.fern));return feuerwaffe(u)&&!u.def.reit?['salve'].concat(L.filter(n=>n!=='salve')):L;}
function salveZiel(u){const F=feuerwaffe(u);let b=-1,bd=F?Math.min(SALVE.weit,F.reich*.85):PULVER_PAK[u.def.pakId]?54:30;for(const v of U){if(v.side===u.side||gone(v)||v.sn<=0||v.vers||F&&!imBogen(u,v))continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<bd){bd=d;b=v.i;}}return b;}
function salveBereit(u){if(feuerwaffe(u))return phase==='schlacht'&&!u.engaged&&!gone(u)&&u.state!=='flieht';return phase==='schlacht'&&!u.salveVerbr&&u.salveT<=0&&!u.engaged&&!u.fern&&!gone(u)&&u.state!=='flieht'&&u.fa!=='schildkroete'&&salveZiel(u)>=0;}
function salveGrund(u){return u.salveT>0?'wirft':u.salveVerbr?'verbraucht':u.engaged?'im Nahkampf':salveZiel(u)<0?'kein Ziel':'';}
function faehigWahl(u){const L=faehigListe(u);if(!L.length)return null;if(L.includes('salve')&&salveBereit(u))return'salve';return L.find(n=>n!=='salve')||'salve';}
function faehigFk(u){u.fk=u.fa==='schildkroete'?.62:u.fa==='schildwall'?FORM_K.eng:u.eng?FORM_K.eng:FORM_K.locker;}
function faehigAnwenden(u,n){
  if(!u||gone(u)||u.state==='flieht'||phase!=='schlacht'||!faehigListe(u).includes(n))return false;
  if(n==='feuerpfeil')return fpSchalten(u,!u.fp);
  if(n==='salve'&&feuerwaffe(u))return salveSchalten(u);
  if(n==='salve'){
    if(!salveBereit(u))return false;
    u.fZ=salveZiel(u);u.salveT=7;u.salveVerbr=true;halt(u);
    for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_FLIEH){sAmmo[id]=1;sCool[id]=Math.random()*1.2;}}
    return true;
  }
  if(u.ant){   // Antike: der Wechsel dauert, im Nahkampf geht er nicht
    if(u.faT>0){u.faT=0;formStand(u);if(u.faZ===(u.fa===n?null:n))return true;}
    if(u.engaged){if(!u.side)hinweis(u.name+': Im Nahkampf lässt sich die Ordnung nicht wechseln.');return false;}
    u.faZ=u.fa===n?null:n;u.faT=FORM_WECHSEL[n];u.faV=Math.min(u.faV,.5);u.faNoRun=true;u.run=false;u.runT=0;return true;
  }
  u.fa=u.fa===n?null:n;formStand(u);faehigFk(u);return true;
}
function salveEnde(u){u.salveT=0;u.fZ=-1;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0)sAmmo[id]=0;}}
function salveTick(u,dt){
  if(feuerwaffe(u)){if((u.salveT-=dt)<=0){u.salveT=0;u.salveW=null;}return;}
  u.salveT-=dt;let rest=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_FLIEH)rest+=sAmmo[id];}
  if(u.engaged||u.state==='flieht'||gone(u)||rest===0||u.salveT<=0||(u.fZ>=0&&gone(U[u.fZ])))salveEnde(u);
}
function kiFaehig(u){   // vorsichtig: Schildwall gegen anstürmende Reiter von vorn, Schildkröte nur unter Beschuss
  const L=faehigListe(u);if(!L.length||gone(u)||u.state==='flieht'||u.faT>0)return;
  if((u.ein.epoche|0)===1&&!WA&&!u.fern&&L.includes('salve')&&!u.salveVerbr&&(!u.atkT||u.atkT<0||Math.hypot(U[u.atkT].mx-u.mx,U[u.atkT].mz-u.mz)<30)&&salveBereit(u)){if(u.fa==='schildkroete')faehigAnwenden(u,'schildkroete');else faehigAnwenden(u,'salve');return;}   // Wurfpfeile der Comitatenses, Äxte der Franken: einmal kurz vor dem Zusammenstoß
  if(u.salveT>0)return;
  const weit=u.ant?18:0;   // Antike: der Wechsel dauert, also früher anfangen
  if(L.includes('schildwall')){
    let drohend=false,nah=false;
    for(const v of U){if(v.side===u.side||gone(v)||!v.def.reit||v.def.ele||v.state==='flieht')continue;
      const dx=v.cx-u.cx,dz=v.cz-u.cz,d=Math.hypot(dx,dz);if(d<75+weit)nah=true;
      if(d<55+weit&&v.hasDest&&v.run&&Math.abs(wrap(Math.atan2(dx,dz)-u.f))<1.3)drohend=true;}
    if(u.fa!=='schildwall'&&drohend&&!u.engaged)faehigAnwenden(u,'schildwall');
    else if(u.fa==='schildwall'&&!nah)faehigAnwenden(u,'schildwall');
    return;
  }
  if(L.includes('schildkroete')){
    const feind=u.ant&&U.some(v=>v.side!==u.side&&!gone(v)&&v.state!=='flieht'&&!v.fern&&Math.hypot(v.cx-u.cx,v.cz-u.cz)<65);   // vor dem Nahkampf wieder lösen
    if(u.fa!=='schildkroete'&&u.beschuss>0&&!u.engaged&&u.salveT<=0&&!feind)faehigAnwenden(u,'schildkroete');
    else if(u.fa==='schildkroete'&&(u.beschuss<=0||u.engaged||feind))faehigAnwenden(u,'schildkroete');
  }
}
function auftrag(u,t,laufen){
  if(u.atkT===t&&u.run===(laufen&&!u.faNoRun))return;
  u.gm=null;u.atkT=t;u.run=laufen&&!u.faNoRun;u.hasDest=true;u.destX=U[t].cx;u.destZ=U[t].cz;
}
function halt(u){u.gm=null;u.atkT=-1;u.hasDest=false;}
function autoZiel(u){   // Haltung „Angreifen“
  if(u.loesen)return;
  const T=naechster(u,false);let tgt=null,run=true;
  if(T&&Math.hypot(T.cx-u.cx,T.cz-u.cz)<45)tgt=T;
  else{const F=naechster(u,true);if(F&&F.state==='flieht'&&Math.hypot(F.cx-u.cx,F.cz-u.cz)<80)tgt=F;}
  if(tgt)auftrag(u,tgt.i,run);
}
/* Plänkler (Velites, Balearen): schießen im Stehen, weichen Nahkämpfern aus; der Spieler kann sie näher an ein Ziel führen */
let _nv=null,_nd=0;
function naechsterNahk(u){   // nächste feindliche Einheit, die im Nahkampf gefährlich ist -> _nv,_nd
  _nv=null;_nd=1e9;
  for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.vers)continue;if(v.fern&&v.mun>0||WA&&wandTrennt(u.cx,u.cz,v.cx,v.cz))continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<_nd){_nd=d;_nv=v;}}
}
/* Plänkler weichen nicht in die eigenen Linien (29.12., gemessen: bis 97 % der Männer standen im eigenen Fußvolk): Liegt auf dem Weg ein eigener Nahkampftrupp, wird schräg oder seitlich ausgewichen */
function inEigenen(u,x,z){const eb=u.br*u.abx/2;
  for(const v of U){if(v===u||v.side!==u.side||v.fern||!v.linie||gone(v)||v.state==='flieht'||v.state==='wartet')continue;
    const rx=x-v.mx,rz=z-v.mz,sn=Math.sin(v.f),cs=Math.cos(v.f);if(Math.abs(rx*cs-rz*sn)<v.br*v.abx*v.fk/2+eb*.3&&Math.abs(rx*sn+rz*cs)<v.tief*v.abz*v.fk/2+1.2)return true;}
  return false;}
function freierRueckweg(u,x,z,weit){
  for(const a of[0,.6,-.6,1.15,-1.15,1.6,-1.6]){const c=Math.cos(a),s=Math.sin(a),dx=x*c-z*s,dz=x*s+z*c,px=u.cx+dx*weit,pz=u.cz+dz*weit;
    if(Math.abs(px)>FELD_X-4||Math.abs(pz)>FELD_Z-4)continue;let frei=true;for(let t=3;t<weit+3&&frei;t+=3)if(inEigenen(u,u.cx+dx*Math.min(t,weit),u.cz+dz*Math.min(t,weit)))frei=false;if(frei)return[dx,dz];}
  return[x,z];}
function fernKI(u){   // true = Fernkampf-Verhalten führt die Einheit (Aufruf alle 0,5 s)
  const F=u.fern;if(!F||u.bajo&&!u.art)return false;
  if(WA&&u.wehr){if(u.mun>0||!KIS[u.side])return true;wehrAb(u);return false;}if(WA&&u.wehrZ)return true;
  if(u.mun<=0)return!!u.art;   // Geschütze ohne Bolzen bleiben stehen
  if(gone(u)||u.state==='flieht'||u.engaged)return true;
  if(u.weichT>0)u.weichT-=(u.side===1?KI_IV:.5);
  const eigen=u.side===0&&!KIS[0];
  if(!eigen&&F.typ==='kugel'){   // Musketen (22.12.): in Schussweite vorrücken, feuern; Bajonettangriff, wenn der Gegner wankt, der Vorrat schwindet oder die Zeit drängt
    const T=naechster(u,false);if(!T)return true;const d=Math.hypot(T.cx-u.cx,T.cz-u.cz)||1,wankt=T.morale<38||T.strength<T.np*.55;
    if(d<62&&(wankt||u.mun<u.strength*5||schlachtZ>(210+u.i*9)*ZK)||schlachtZ>330*ZK){u.bajo=true;auftrag(u,T.i,true);return false;}
    if(musketFluegel(u,d))return true;
    if(d>F.reich*.74){if(!u.hasDest){u.destX=T.cx+(u.cx-T.cx)/d*F.reich*.62;u.destZ=T.cz+(u.cz-T.cz)/d*F.reich*.62;u.hasDest=true;u.atkT=-1;u.run=false;}}
    else if(u.sperrG){if((WA||!stellungSuchen(u))&&!u.hasDest&&u.sperrT>(WA?4:8)&&d>(WA?16:34)){u.destX=T.cx;u.destZ=T.cz;u.vorS=true;u.hasDest=true;u.atkT=-1;u.run=false;}else if(u.vorS&&u.hasDest&&d<(WA?16:34))u.hasDest=u.vorS=false;}   // 28.12.: verdeckt – andere Stellung suchen oder näher heran, bis das Ziel frei liegt
    else if(u.hasDest&&d<F.reich*.66)u.hasDest=false;
    return true;
  }
  naechsterNahk(u);
  // 26.12.: nur ausweichen, wenn der Gegner wirklich kommt (oder schon fast da ist), und nur so weit, dass der nächste Wurf noch reicht
  const vor=_nv&&u.nvI===_nv.i&&u.nvD!=null?u.nvD-_nd:0;if(_nv){u.nvI=_nv.i;u.nvD=_nd;}const kommt=_nv&&vor>.35&&(_nv.curSpeed||0)>.5,nahW=Math.min(F.weich,F.reich*.62);
  if(u.rueck&&u.hasDest&&!kommt&&_nd>Math.min(F.reich*.55,F.weich*.8)){u.hasDest=false;u.rueck=false;u.weichT=1;}
  if(u.plaenk&&_nv&&(_nd<nahW&&kommt||_nd<7)&&u.weichT<=0&&(u.rueck||!(eigen&&u.hasDest))){   // Nahkämpfer zu nah: zurückweichen (nicht, wenn der Spieler marschieren lässt)
    const ax=u.cx-_nv.cx,az=u.cz-_nv.cz,l=Math.hypot(ax,az)||1,weit=Math.max(9,Math.min(F.rueck,F.reich*.9-_nd));
    const[rx,rz]=freierRueckweg(u,ax/l,az/l,weit);u.destX=Math.max(-FELD_X+4,Math.min(FELD_X-4,u.cx+rx*weit));u.destZ=Math.max(-FELD_Z+4,Math.min(FELD_Z-4,u.cz+rz*weit));
    u.hasDest=true;u.atkT=-1;u.run=true;u.rueck=true;u.zurueck=true;u.weichT=2.5;
    return true;
  }
  if(u.rueck&&u.hasDest)return true;
  if(!eigen&&u.def.reit){   // Reiter-Plänkler (Feind): in Wurfweite heranreiten, werfen, bei Nahkämpfern wieder ausweichen
    if(u.wagen){const T=naechster(u,false);if(T&&T.fern&&!T.reit)return false;}   // Streitwagen fahren Schützen nieder, statt sich beschießen zu lassen
    u.zurueck=false;
    if(!u.hasDest&&u.fZ<0){
      const T=naechster(u,false);
      if(T){const d=Math.hypot(T.cx-u.cx,T.cz-u.cz);
        const FR=Math.min(F.reich,WSICHT-8);if(d>FR*.9){const l=d||1;u.destX=T.cx+(u.cx-T.cx)/l*FR*.7;u.destZ=T.cz+(u.cz-T.cz)/l*FR*.7;u.hasDest=true;u.atkT=-1;u.run=d>40;}}
    }
    return true;
  }
  if(!eigen){if(!WA&&u.sperrG&&stellungSuchen(u))return true;   // Feind-KI: nach dem Ausweichen zurück auf den Platz vor der Linie
    if(u.zurueck&&!u.hasDest&&(!_nv||_nd>F.weich*2.2)){u.destX=u.startX;u.destZ=u.startZ;u.hasDest=true;u.run=false;u.atkT=-1;u.zurueck=false;}
    else if(!WA&&!u.art&&stillT>15&&!u.hasDest&&u.fZ<0){const T=naechster(u,false);if(T){const d=Math.hypot(T.cx-u.cx,T.cz-u.cz)||1,R=Math.min(F.reich,WSICHT-8)*.8;if(d>R){u.destX=T.cx+(u.cx-T.cx)/d*R;u.destZ=T.cz+(u.cz-T.cz)/d*R;u.hasDest=true;u.atkT=-1;u.run=false;}}}   // 28.12.: stehen sich nur noch Schützen außer Reichweite gegenüber, rücken sie vor (sonst stand die Schlacht bis zur Zeitgrenze)
    return true;
  }
  if(!u.hasDest&&(u.fBef>=0||u.stance==='angreifen')){   // Spieler: in Schussweite an das Ziel heranführen
    const T=u.fBef>=0?U[u.fBef]:naechster(u,false);
    if(T&&!gone(T)){const d=Math.hypot(T.cx-u.cx,T.cz-u.cz);
      const FR=Math.min(F.reich,WSICHT-8);if(d>FR*.85){const l=d||1;u.destX=T.cx+(u.cx-T.cx)/l*FR*.75;u.destZ=T.cz+(u.cz-T.cz)/l*FR*.75;u.hasDest=true;u.atkT=-1;u.run=false;}}
  }
  return true;
}
/* Reiterei lösen: Nahkampf abbrechen, ~40 m zurückreiten, sammeln (danach kann neu angestürmt werden) */
function loesen(u,w){
  if(!u.def.reit||u.def.ele||gone(u)||u.state==='flieht'||u.loesen)return false;
  const e=u.foeU>=0?U[u.foeU]:naechster(u,true);
  let ax=0,az=u.side===0?-1:1;
  if(e){ax=u.mx-e.cx;az=u.mz-e.cz;const l=Math.hypot(ax,az)||1;ax/=l;az/=l;}
  const px=u.engaged?u.mx:u.cx,pz=u.engaged?u.mz:u.cz;
  befehl(u.i,px+ax*(w||40),pz+az*(w||40),true);
  if(u.engaged)u.sperre=5;   // Wenden braucht Zeit
  u.loesen=true;u.sammelT=3.5;u.reitW=null;zaehler.loesen++;
  if(sel===u.i)uiAuswahl();
  return true;
}
/* ---- Feldherr: lebt, Aura, Sammeln, Anfeuern, Tod ---- */
function genU(side){for(const u of U)if(u.gen&&u.side===side&&u.genAlive&&u.genId>=0&&sSt[u.genId]<=S_FLIEH)return u;return null;}   // eigener Feldherr noch auf dem Feld (auch fliehend)
function genFaellt(u,ua){   // starker Moralschock für die ganze Seite, kleiner Gewinn für den Gegner
  u.genAlive=false;sGen[u.genId]=0;zaehler.feldherrTod++;
  for(const v of U){if(gone(v))continue;
    if(v.side===u.side){v.morale=Math.max(0,v.morale-GEN_SCHOCK);v.m0=Math.max(0,v.m0-GEN_SCHOCK);}   // m0 mit, damit die Aura den Schock nicht abmildert
    else v.morale=Math.min(v.def.mor,v.morale+4);}
  ereignis('horn',u.mx,u.mz);
  hinweis(u.side===0?u.gname+' ist gefallen! Dein Heer verliert den Mut.':'Der Feldherr ('+u.gname+') ist gefallen! Der Feind wankt.');
  if(sel===u.i)uiAuswahl();
}
function sammelEinheit(v){   // fliehende Einheit kehrt um
  v.state='steht';v.hasDest=false;v.atkT=-1;v.engaged=false;v.festT=8*ZK;v.morale=Math.min(v.def.mor,Math.max(FLIEH_MORAL+10,v.morale+30));
  for(let s=0;s<PRO;s++){const id=v.occ[s];if(id>=0&&sSt[id]===S_FLIEH&&!sPanK[id]){sSt[id]=S_FORM;sDelay[id]=0;sFoe[id]=-1;}}
  zaehler.gesammelt++;
}
function sammeln(side){   // Fliehende im Umkreis kehren um (Moral nicht völlig gebrochen), andere Einheiten gewinnen etwas Moral
  const g=genU(side);if(!g||phase!=='schlacht'||schlachtZ<FK[side].s)return false;
  const gx=sX[g.genId],gz=sZ[g.genId];let n=0,m=0;
  for(const v of U){if(v.side!==side||gone(v)||Math.hypot(v.mx-gx,v.mz-gz)>SAMMEL_R)continue;
    if(v.state==='flieht'){if(v.morale>=8&&v.sn>0){sammelEinheit(v);n++;}}
    else if(v.morale<v.def.mor-8){v.morale=Math.min(v.def.mor,v.morale+12);m++;}}
  if(!n&&!m){if(side===0)hinweis('Niemand in der Nähe braucht Sammeln.');return false;}
  FK[side].s=schlachtZ+SAMMEL_CD;ereignis('horn',gx,gz);ereignis('feldherr_ruf',gx,gz);
  hinweis(side===0?g.gname+' sammelt die Truppen'+(n?' ('+n+' Einheit'+(n>1?'en':'')+' kehr'+(n>1?'en':'t')+' um).':'.'):'Der Feind sammelt seine Truppen.');
  if(sel>=0)uiAuswahl();return true;
}
function anfeuern(side){   // Moral und Angriff (+20 %, 20 s) im Umkreis
  const g=genU(side);if(!g||phase!=='schlacht'||schlachtZ<FK[side].a)return false;
  const gx=sX[g.genId],gz=sZ[g.genId];let n=0;
  for(const v of U){if(v.side!==side||gone(v)||v.state==='flieht'||Math.hypot(v.mx-gx,v.mz-gz)>ANF_R)continue;
    v.morale=Math.min(v.def.mor+8,v.morale+12);v.anfT=ANF_DAUER;n++;}
  if(!n)return false;
  FK[side].a=schlachtZ+ANF_CD;zaehler.angefeuert++;ereignis('anfeuern',gx,gz);
  hinweis(side===0?g.gname+' feuert die Truppen an: Angriff +20 % für '+ANF_DAUER+' s.':'Der Feind wird angefeuert.');
  if(sel>=0)uiAuswahl();return true;
}
function genKI(u){   // Feind-Feldherr: bleibt als Reserve hinter der Linie, greift spät oder nur Schwache und Fliehende an
  if(gone(u)||u.state==='flieht'||u.loesen)return;
  if(u.engaged){u.nahT+=KI_IV;if(u.def.reit&&!u.def.ele&&u.nahT>=4*ZK&&u.strength<u.np*.6){u.nahT=0;loesen(u);}return;}
  u.nahT=0;let best=null,bs=1e9;
  const spaet=schlachtZ>150*ZK;
  let rest=0;for(const v of U)if(v.side===u.side&&v!==u&&aktiv(v))rest++;
  const frei=rest===0||schlachtZ>300*ZK;   // letzte Einheit oder sehr spät: kein Verstecken mehr (sonst endete die Schlacht nie)
  for(const v of U){if(v.side===u.side||gone(v)||v.sn<=0)continue;
    const d=Math.hypot(v.cx-u.cx,v.cz-u.cz),schwach=v.state==='flieht'||v.strength<v.np*.5||v.morale<30;
    if(!frei&&!schwach&&!(spaet&&d<60&&!v.def.speer&&!v.ele))continue;
    if(!frei&&d>90)continue;
    const sc=d*(v.def.speer?2:1);if(sc<bs){bs=sc;best=v;}}
  if(best&&(frei||u.strength>=u.np*.6)){auftrag(u,best.i,true);return;}
  if(u.atkT>=0)halt(u);
  if(!u.hasDest&&Math.hypot(u.startX-u.cx,u.startZ-u.cz)>8){u.destX=u.startX;u.destZ=u.startZ;u.hasDest=true;u.run=false;}
}
function genFaehigKI(u){   // Feind-Feldherr nutzt Sammeln/Anfeuern (Leicht: nur Sammeln)
  const g=genU(u.side);if(g!==u||phase!=='schlacht')return;
  const gx=sX[u.genId],gz=sZ[u.genId];let fl=0,kaempft=0;
  for(const v of U){if(v.side!==u.side||gone(v)||Math.hypot(v.mx-gx,v.mz-gz)>SAMMEL_R)continue;
    if(v.state==='flieht'&&v.morale>=8)fl++;else if(v.engaged)kaempft++;}
  if((!BD||BD.sam)&&fl>0&&sammeln(u.side))return;
  if((!BD||BD.anf)&&kaempft>=2&&schlachtZ>20)anfeuern(u.side);
}
/* Feind-Reiterei (vorsichtig): meidet Speere von vorn, sucht Flanke/Rücken oder Fernkämpfer, löst sich nach dem Ansturm, wenn sie verliert */
function reitKI(u){
  if(gone(u)||u.state==='flieht'||u.loesen)return;
  if(u.engaged){
    u.nahT+=KI_IV;
    const F=u.foeU>=0?U[u.foeU]:null;
    if((!BD||BD.loesen)&&u.nahT>=5*ZK&&(u.pr>.2||u.strength<u.np*.65||(F&&F.def.speer&&u.nahT>=7*ZK))){u.nahT=0;loesen(u);}
    return;
  }
  u.nahT=0;if(rossHalt(u))return;
  let best=null,bs=1e9;
  for(const v of U){
    if(v.side===u.side||gone(v)||verst0(v))continue;
    const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);let sc=d;
    if(v.fern&&v.mun>0)sc*=(!BD||BD.gezielt)?.55:.9;else if(v.def.speer)sc*=v.def.pike?2.6:1.9;
    if(v.fa==='karree')sc*=4;
    if(v.state==='flieht')sc*=.5;if(v.def.reit)sc*=1.3;
    if(sc<bs){bs=sc;best=v;}
  }
  if(!best){vorVerstecktem(u);return;}
  const d=Math.hypot(best.cx-u.cx,best.cz-u.cz);
  const ang=Math.abs(wrap(Math.atan2(u.cx-best.cx,u.cz-best.cz)-best.f));   // 0 = wir stehen vor ihm, π = hinter ihm
  const ph=best.ant&&(best.fo==='sar'||best.fo==='hoplit'),front=best.def.speer&&ang<(ph?1.5:1.3)&&best.state!=='flieht';
  if(front&&d>(ph?12:30)&&(!BD||BD.flanke)){   // Speere von vorn: erst um die Flanke herum
    const fx=Math.sin(best.f),fz=Math.cos(best.f),rx=fz,rz=-fx,sg=((u.cx-best.cx)*rx+(u.cz-best.cz)*rz)>=0?1:-1;
    const hb=(Math.min(best.np,ph?best.br:BREIT)-1)*ABST*.5+16;
    const wx=Math.max(-FELD_X+6,Math.min(FELD_X-6,best.cx+rx*sg*(hb+14)-fx*14)),wz=Math.max(-FELD_Z+6,Math.min(FELD_Z-6,best.cz+rz*sg*(hb+14)-fz*14));
    u.destX=wx;u.destZ=wz;u.hasDest=true;u.atkT=-1;u.run=Math.hypot(wx-u.cx,wz-u.cz)>45;u.fBef=-1;
    return;
  }
  auftrag(u,best.i,true);
}
const HALT=[false,false];   // Höhenstellung aufgegeben, je Seite
function hoeheHalten(u){
  if(!LP||LFORM!=='hoehenzug'||(LP.vs<0?0:1)!==u.side||HALT[u.side]||u.ai==='sturm')return false;
  if(schlachtZ<2)return true;
  if(schlachtZ>150*ZK)HALT[u.side]=true;
  else for(const w of U){if(w.side!==u.side||gone(w)||w.def.reit)continue;if(w.beschuss>0)w.bsZ=(w.bsZ||0)+.5;if(w.linie&&(w.engaged||w.strength<w.np*.85||(w.bsZ||0)>9)){HALT[u.side]=true;break;}
    for(const v of U)if(v.side!==w.side&&!gone(v)&&!v.def.reit&&!v.fern&&v.sn>0&&Math.hypot(v.cx-w.cx,v.cz-w.cz)<34){HALT[u.side]=true;break;}}
  return!HALT[u.side];
}
const KIS=[false,true];   // welche Seite die Computer-Führung hat (Seite 0 = Spieler; nur Tests schalten sie, kiSeiten)
const NZ_BAJO=300*ZK;   // ab dann gehen Musketiere ohne freie Sicht im Sturm mit dem Bajonett durch einen offenen Weg (sturmKI)
function ki(u){
  if(WA&&u.fern&&KIS[u.side])fpKI(u);
  if(NACHT&&!NACHT.wach&&u.side!==NACHT.von&&KIS[u.side]&&schlachtZ<18*ZK&&!u.engaged&&!(u.gen))return;   // überrascht: die Reihen stehen erst nach einer Weile
  if(ZIT&&ZIT.ki(u))return;
  if(!gone(u)&&u.state!=='flieht'&&finteKI(u))return;
  if(FWK&&FWK.aktiv&&FWK.ki(u))return;
  if(ORTE&&!(ZIT&&ZIT.an)&&ORTE.ki(u))return;
  if(WA&&KIS[u.side]&&!gone(u)&&u.state!=='flieht'){if(u.gen&&u.genAlive)genFaehigKI(u);if(sturmKI(u)){if(u.fern&&u.side===WA.seite)fernKI(u);return;}}
  if(u.gen&&KIS[u.side]&&u.genAlive){genFaehigKI(u);genKI(u);return;}
  if(gone(u)||u.state==='flieht')return;
  if(RUHIG&&!WA&&u.fern&&!u.art&&KIS[u.side]&&!u.engaged&&schlachtZ>300*ZK&&!(u.schiessT>0)&&!U.some(v=>v.side===u.side&&!gone(v)&&v.state!=='flieht'&&!v.fern&&!v.def.reit)){   // nur noch Schützen und Reiter: die Schützen gehen heran, sonst standen sich beide nur gegenüber
    const T=naechster(u,false)||naechster(u,true);if(T&&Math.hypot(T.cx-u.cx,T.cz-u.cz)>u.fern.reich*.6){auftrag(u,T.i,false);return;}}
  if(KIS[u.side]&&(karreeKI(u)||feuerKI(u)))return;
  if(u.fern&&fernKI(u))return;
  if(!KIS[u.side]){if(u.stance==='angreifen'&&!u.engaged&&u.atkT<0)autoZiel(u);return;}
  kiFaehig(u);
  if(u.def.reit){reitKI(u);return;}
  if(u.engaged)return;
  if(u.reserve){   // eine Einheit bleibt zurück, bis die Linie wankt oder es lange dauert
    if(schlachtZ>(WA||HINT||PK?40:130)*ZK||U.some(v=>v.side===u.side&&!v.reserve&&!gone(v)&&!v.def.reit&&(v.state==='flieht'||v.strength<v.np*.6)))u.reserve=false;
    else{halt(u);return;}
  }
  if(PK&&punktKI(u))return;
  let T=naechster(u,false)||naechster(u,true);if(!T){vorVerstecktem(u);return;}
  let d=Math.hypot(T.cx-u.cx,T.cz-u.cz);
  if(hoeheHalten(u)){halt(u);return;}   // 22.12.: wer den Höhenzug hat, lässt den Gegner kommen
  if(u.linie&&u.ai!=='sturm'&&T.state!=='flieht'){   // 22.12.: nicht stapeln – freien Gegner nehmen oder umfassen
    const belegt=v=>{let n=0;for(const w of U)if(w!==u&&w.side===u.side&&w.linie&&!gone(w)&&w.state!=='flieht'&&(w.nahE===v.i&&w.engaged||w.atkT===v.i&&Math.hypot(w.cx-v.cx,w.cz-v.cz)<d-2))n++;return n;};
    if(belegt(T)){
      let b=null,bd=d+45;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.vers||v===T||v.def.reit)continue;const q=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(q<bd&&!belegt(v)){bd=q;b=v;}}
      if(b){T=b;d=bd;}
      else if((!BD||BD.flanke)&&d>14){   // alle belegt: um den Flügel in die Seite
        const fx=Math.sin(T.f),fz=Math.cos(T.f),rx=fz,rz=-fx,sg=u.umS||(u.umS=((u.cx-T.cx)*rx+(u.cz-T.cz)*rz)>=0?1:-1),q=(u.cx-T.cx)*rx*sg+(u.cz-T.cz)*rz*sg,l=(u.cx-T.cx)*fx+(u.cz-T.cz)*fz;
        if(q<13||l>9){const wx=T.cx+rx*sg*20+fx*Math.min(l,4),wz=T.cz+rz*sg*20+fz*Math.min(l,4);
          u.destX=Math.max(-FELD_X+6,Math.min(FELD_X-6,wx));u.destZ=Math.max(-FELD_Z+6,Math.min(FELD_Z-6,wz));u.hasDest=true;u.atkT=-1;u.run=false;return;}
        auftrag(u,T.i,true);return;
      }
    }
  }
  if(u.ai==='sturm'){auftrag(u,T.i,true);return;}                // Kelten stürmen zuerst
  // geschlossene Linie: nicht weit vor den anderen
  let dm=1e9;for(const v of U){if(v.side!==u.side||v===u||v.ai==='sturm'||v.ai==='reit'||v.fern||gone(v)||v.state==='flieht')continue;
    const e=naechster(v,false);if(e)dm=Math.min(dm,Math.hypot(e.cx-v.cx,e.cz-v.cz));}
  if(d>40&&d<dm-8&&dm<1e8&&stillT<30){halt(u);return;}   // 25.12.: die letzte Einheit wartet nicht mehr auf Nachbarn, die es nicht gibt
  auftrag(u,T.i,d<35&&u.ai==='spaet');                           // Iberer laufen zuletzt, Libyer marschieren
}

