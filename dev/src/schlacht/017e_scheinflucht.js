/* ====================================================================================================
   Scheinflucht (31.12., von Moritz gewählt): Leichte Reiter und Reiterbogenschützen der Völker, für die sie belegt ist (Steppe, Parther, Numider und Mauren,
   Araber, Mamluken, Osmanen, Kosaken, Normannen bei Hastings), weichen, locken Verfolger aus der Ordnung und wenden. Wer verfolgt, ist eine Weile anfällig
   (u.finteK, über kesselK in Angriff und Abwehr). Disziplinierte fallen seltener darauf herein, jeder Versuch macht die nächsten unglaubwürdiger.
   Zustand: u.finte={t,L} beim Flüchtenden, u.finteZ/u.finteBy beim Verfolger. Im Sturm, in Geschichten und im Mehrspieler aus (GEL.finteAus). */
const FINTE_MAX=2,FINTE_PAUSE=45,FINTE_SEITE=4,FINTE_K=.5,FINTE_DAUER=12,FINTE_NACH=10,FINTE_WEG=40,FINTE_SCHOCK=12;
let FINTE={n:[0,0],bild:false,hereingefallen:0,versuche:0,t:0};
function finteNeu(){FINTE={n:[0,0],bild:false,hereingefallen:0,versuche:0,t:0};}
function finteVolk(e){const st=String(e.stamm||''),k=e.kultur||'',p=e.paket||'',ep=e.epoche|0;
  if(/normann|nordleute|sizilien_kgr/.test(st))return ep>=1&&ep<=2;
  if(k==='steppe'||/^(hunnen|skythen|parther|arsakiden|mongol|khalkha|dsungaren|awaren|petschenegen|kumanen|tataren|krimkhanat|seldsch|ungarn|chasaren|osmanen|mamluken|numider|mauren|almoraviden|almohaden|granada|cordoba)/.test(st))return true;
  if(k==='berber'||k==='arabisch')return true;
  if(k==='persisch')return ep<=1&&/skythe|st_bogen|ar_bogen/.test(p);
  return/A9_skythe|A2_numidisch|M4_tuareg|M3_mamluk|N1_sipahi|N1_kizil|N1_kosak|N2_bey/.test(p);}
function finteKann(u){
  if(!u||!u.def.reit||u.def.ele||u.wagen||u.art||u.gen||WA||GEL&&GEL.finteAus)return false;const e=u.ein;
  if(!finteVolk(e))return false;if(u.fern)return true;
  return/normann|nordleute|sizilien_kgr/.test(String(e.stamm||''))||!/kataphrakt|panzer|platten|ritter|kuerass|hetairos|graureiter/.test(e.paket||'');}
function finteFeind(u){let T=null,bd=46;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.state==='wartet'||v.vers)continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<bd){bd=d;T=v;}}return T;}
function finteGrund(u){
  if(u.finte)return'weicht zum Schein';
  if((u.finteN||0)>=FINTE_MAX||FINTE.n[u.side]>=FINTE_SEITE)return'der Feind kennt die List';
  if(schlachtZ<(u.finteAb||0))return'noch '+Math.ceil((u.finteAb-schlachtZ)/ZK)+' s';
  if(gone(u)||u.state==='flieht'||u.strength<u.np*.35)return'zu wenige Reiter';
  if(!finteFeind(u))return'kein Feind nah';
  return'';}
function finteStart(u){
  if(phase!=='schlacht'||!finteKann(u)||finteGrund(u))return false;
  const e=finteFeind(u),px=u.engaged?u.mx:u.cx,pz=u.engaged?u.mz:u.cz;
  let ax=px-e.mx,az=pz-e.mz;const l=Math.hypot(ax,az)||1;ax/=l;az/=l;
  const vor=FINTE.n[u.side]++;u.finteN=(u.finteN||0)+1;u.finteAb=schlachtZ+FINTE_PAUSE*ZK;FINTE.versuche++;
  befehl(u.i,px+ax*FINTE_WEG,pz+az*FINTE_WEG,true);if(u.engaged)u.sperre=4;
  u.loesen=true;u.sammelT=9;u.finte={t:0,uhr:0,vor,nah:new Set(),L:[]};
  ereignis('horn',u.mx,u.mz);return true;}
/* wie wahrscheinlich v hinterherläuft */
function finteP(v,u,vor){
  if(v.art||gone(v)||v.state==='flieht'||v.state==='wartet')return 0;
  if(v.engaged&&v.foeU!==u.i)return 0;   // wer selbst im Gefecht steckt, kommt nicht fort
  let p=.8;
  if(v.fo==='sar'||v.fo==='hoplit'||v.fa==='schildkroete'||v.fa==='karree')p*=.4;else if(v.def.pike)p*=.55;
  if(v.gat==='wild')p*=1.15;
  p*=1-.14*Math.max(0,v.ein.rang|0);if(v.def.mor>=70)p*=.8;if(v.aura>0||v.gen)p*=.7;
  if(v.fern&&!v.def.reit)p*=.35;if(v.ele)p*=.5;
  if(!KIS[v.side]&&v.stance==='halten'&&!v.engaged)p*=.7;
  if(v.finteMal)p*=.35;
  return p*Math.pow(.65,vor);}
function finteLock(v,u){
  v.finteZ=schlachtZ+FINTE_DAUER*ZK;v.finteBy=u.i;v.finteMal=(v.finteMal||0)+1;v.finteK=FINTE_K;v.finteTrf=false;FINTE.hereingefallen++;
  if(v.fa){v.fa=null;v.faT=0;formStand(v);}v.eng=false;faehigFk(v);v.muede=Math.min(1,v.muede+.15);v.zielF=v.festF=null;
  if(v.engaged)v.sperre=1;
  auftrag(v,u.i,true);ereignis('kriegsgeschrei',v.mx,v.mz);
  hinweis(v.side===0?v.name+' verfolgt und verliert die Ordnung!':v.name+' fällt auf die Scheinflucht herein.');}
/* Beim Computer greifen freie Nachbarn den herausgelockten Verfolger mit an */
function finteNutzen(u,v){if(!KIS[u.side])return;let n=0;for(const w of U)if(n<2&&w!==u&&w.side===u.side&&!gone(w)&&w.state!=='flieht'&&w.state!=='wartet'&&!w.engaged&&!w.finte&&!w.gen&&!w.art&&!(w.fern&&w.mun>0)&&Math.hypot(w.mx-v.mx,w.mz-v.mz)<40){auftrag(w,v.i,true);n++;}}
function finteWende(u){
  const F=u.finte;u.finte=null;u.loesen=false;u.sperre=0;
  let T=null,bd=1e9;for(const v of F.L){if(gone(v)||v.state==='flieht')continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<bd){bd=d;T=v;}}
  if(!T){halt(u);return;}
  u.f=Math.atan2(T.mx-u.mx,T.mz-u.mz);u.morale=Math.min(u.def.mor+8,u.morale+8);u.finteK=1.35;u.finteZ=schlachtZ+8*ZK;u.finteBy=-1;
  /* Die Unordnung der Verfolger zählt ab dem Kehrtmachen neu, sonst ist sie fast vorbei, wenn die Reiter zuschlagen (31.12.) */
  for(const v of F.L){v.morale-=8;if(!gone(v)&&v.state!=='flieht'){v.finteK=FINTE_K;v.finteZ=schlachtZ+FINTE_NACH*ZK;v.finteBy=-1;finteNutzen(u,v);}}
  if(u.fern&&u.mun>0)halt(u);else{auftrag(u,T.i,true);u.runT=.7;}
  ereignis('anfeuern',u.mx,u.mz);hinweis(u.side===0?u.name+' macht kehrt!':u.name+' macht plötzlich kehrt!');}
function finteTakt(dt){
  if((FINTE.t+=dt)<.25)return;const d=FINTE.t;FINTE.t=0;
  for(const u of U){
    if(u.finteZ&&schlachtZ>=u.finteZ){u.finteZ=0;u.finteK=1;u.finteBy=-1;}
    /* Zusammenprall mit einem auseinandergezogenen Verfolger: Schreck, und die Unordnung hält jetzt erst recht (einmal je Verfolger) */
    if(u.finteK<1&&!u.finteTrf&&u.engaged&&u.foeU>=0&&U[u.foeU]&&U[u.foeU].finteK>1){u.finteTrf=true;u.morale-=FINTE_SCHOCK;u.finteZ=schlachtZ+FINTE_NACH*ZK;U[u.foeU].finteZ=u.finteZ;}
    const F=u.finte;if(!F)continue;
    if(gone(u)||u.state==='flieht'||!u.loesen){u.finte=null;continue;}   // ein neuer Befehl bricht die List ab
    F.t+=d/ZK;
    for(const v of U){if(v.side===u.side||F.nah.has(v.i))continue;if(Math.hypot(v.mx-u.mx,v.mz-u.mz)>(F.t<1?30:40))continue;F.nah.add(v.i);
      if(Math.random()<finteP(v,u,F.vor)){F.L.push(v);finteLock(v,u);finteBanner(u);}}
    u.sammelT=9;
    if(F.t>=5||F.t>=3&&!u.hasDest||!F.L.length&&F.t>=4)finteWende(u);
  }
}
/* Computer: Verfolger rennen dem Fliehenden nach (in ki, vor allem anderen); eigene Reiter der passenden Völker setzen die List gelegentlich ein */
function finteKI(u){
  if(u.finte)return true;
  if(u.finteZ>schlachtZ&&u.finteBy>=0){const T=U[u.finteBy];if(!gone(T)&&T.state!=='flieht'&&!u.engaged){auftrag(u,T.i,true);return true;}return false;}
  if(!KIS[u.side]||Math.random()>.035||FINTE.n[u.side]>=2||u.strength<u.np*.45||!finteKann(u)||finteGrund(u))return false;
  const e=finteFeind(u);if(!e||e.art||e.def.reit&&e.fern)return false;
  if(!u.fern&&speerT(e)&&Math.random()<.7)return false;   // gegen Speere lohnt das Kehrtmachen selten
  /* Nur, wo die List mehr bringt als der Angriff: nicht gegen einen schon gebundenen Feind (dort lohnt die Flanke) und nicht aus einem Gefecht, das die Reiter gewinnen */
  if(e.engaged&&e.foeU!==u.i)return false;
  if(u.engaged&&(u.strength/u.np>e.strength/e.np-.05))return false;
  if(!u.engaged&&(e.fern&&e.mun>0||Math.hypot(e.mx-u.mx,e.mz-u.mz)>32))return false;
  return finteStart(u);}
/* ---------- Bild und Knopf ---------- */
// im Spiel das gemalte Bild des eigenen Kulturraums (belBild, 119), sonst das Überfallbild
const finteBildN=()=>typeof belBild==='function'&&belBild('scheinflucht')||'ev_ueberfall';
function finteBanner(u){
  if(FINTE.bild||typeof heroImg!=='function'||typeof document==='undefined')return;FINTE.bild=true;
  let url=null;try{const n=finteBildN();url=/_[a-z0-9]+$/.test(n)&&typeof pkUrl==='function'&&pkUrl(n)||heroImg('ev_ueberfall',u.i,false);}catch(e){}if(!url)return;
  const b=document.createElement('div');b.className='finteb';b.innerHTML=`<i style="background-image:url('${url}')"></i><b>Scheinflucht</b>`;
  b.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);width:300px;border:2px solid #8a6b3c;border-radius:6px;overflow:hidden;background:#1c140c;color:#f3e6c8;text-align:center;pointer-events:none;z-index:60';
  b.firstChild.style.cssText='display:block;height:130px;background:50% 40%/cover no-repeat';b.lastChild.style.cssText='display:block;font:600 20px/1.6 var(--f-display),serif';
  (document.getElementById('esch')||document.body).appendChild(b);setTimeout(()=>b.remove(),3500);}
const FINTE_SYMB='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc9a"/><stop offset=".55" stop-color="#c99a4b"/><stop offset="1" stop-color="#7d5724"/></linearGradient></defs><path d="M7 17h21c8 0 13 5 13 11s-5 11-13 11H18" fill="none" stroke="url(#b)" stroke-width="5" stroke-linecap="round"/><path d="M16 7 5 17l11 10zM22 32l-10 7 10 7z" fill="url(#b)"/></svg>');
