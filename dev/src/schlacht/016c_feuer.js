/* ====================================================================================================
   Feuer und Sturm der Pulverzeit (31.12., Befund dev/docs/befund_napoleon_schlacht.md)
   Alle Musketen feuern von selbst. „Feuer halten“ lädt auf, „Salve“ entlädt alles auf einmal: beliebig oft, jeweils mit Nachladezeit; aus der Nähe erschüttert sie.
   Sturm mit dem Bajonett: kurz vor dem Zusammenprall zeigt sich, wer die Nerven behält.
   ==================================================================================================== */
const SALVE={dauer:1.6,schaden:1.25,weit:70,mut:[[25,15],[40,10],[1e9,4]],ross:1.7};   // mut: [bis Meter, Schock]
const STURM={ab:4,nah:22,pause:45,bruch:30,stock:30,ruhig:1.58,hart:3,hoechst:.72,art:{N2_grenadier:1.2,garde:1.2,schuetze:.7,flanke:.6}};
const feuerwaffe=u=>u.muske||(u.fern&&u.fern.typ==='kugel'&&!u.art&&(u.ein.epoche|0)>=3?u.fern:null);
const feuerArt=u=>u.salveT>0&&u.salveW?u.salveW:u.def.fern||u.def.muske||(u.salveT>0?salveF(u):null);
const engerBogen=u=>!!u.muske||u.fo==='linie';   // die Linie feuert nur nach vorn (etwa 70 Grad je Seite); Plänkler und Reiter frei
const imBogen=(u,v)=>!engerBogen(u)||u.def.reit||u.fa==='karree'||Math.abs(wrap(Math.atan2(v.mx-u.mx,v.mz-u.mz)-u.f))<1.25;
const darfFeuern=u=>!u.halten&&!(u.muske&&u.atkT>=0&&!(u.salveT>0));   // Fußvolk mit Angriffsbefehl stürmt, es bleibt nicht zum Schießen stehen
function geladen(u){   // Anteil der Männer mit geladenem Gewehr
  let n=0,g=0;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id<0||sSt[id]>S_FLIEH)continue;n++;if(sSt[id]===S_FORM&&sAct[id]===A_NIX&&sCool[id]<=0&&sAmmo[id]>0)g++;}
  return n?g/n:0;
}
function salveFeuern(u){
  const t=salveZiel(u);u.halten=false;if(t<0)return true;   // kein Ziel: nur wieder „Feuer frei“
  const T=U[t],F=feuerwaffe(u),g=geladen(u),d=Math.hypot(T.mx-u.mx,T.mz-u.mz);
  u.salveW=Object.assign({},F,{schaden:F.schaden*SALVE.schaden});u.salveT=SALVE.dauer;u.fZ=t;if(u.atkT>=0)halt(u);
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]===S_FORM&&sCool[id]<=0&&sAmmo[id]>0){sCool[id]=Math.random()*.3;sDelay[id]=0;}}
  const mut=SALVE.mut.find(m=>d<m[0])[1]*g*Math.max(.5,Math.min(1.4,u.strength/Math.max(1,T.strength)))*(T.def.reit?SALVE.ross:1)*altPanzer(T);
  T.morale=Math.max(0,T.morale-mut);zaehler.salven=(zaehler.salven||0)+1;
  return true;
}
function salveSchalten(u){if(!salveBereit(u))return false;if(u.halten)return salveFeuern(u);u.halten=true;return true;}
function feuerKnopf(u){   // -> [Name, kleine Zeile]
  if(!u.halten)return['Feuer halten','Feuer frei'];
  if(salveZiel(u)<0)return['Feuer frei','hält · kein Ziel'];
  const g=Math.round(geladen(u)*10)*10;return['Salve!',g>=100?'alle geladen':'geladen '+g+' %'];
}
/* Bajonettsturm: Wer die bessere Haltung hat, bleibt stehen; der andere wankt. Einmal je Angriff (Pause 45 s). */
const sturmKraft=u=>Math.max(1,u.morale)/100*(.5+.5*u.strength/Math.max(1,u.np))*(STURM.art[u.ein.variante==='garde'?'garde':u.def.pakId]||1)*(u.fern?STURM.art.schuetze:1);
function sturmProbe(u){
  if((u.ein.epoche|0)<STURM.ab||u.def.reit||u.art||u.atkT<0||u.engaged||u.sturmT>schlachtZ||phase!=='schlacht'||WA||!feuerwaffe(u))return;
  const T=U[u.atkT];if(!T||gone(T)||T.state==='flieht'||T.def.reit||T.art||T.ele||Math.hypot(T.mx-u.mx,T.mz-u.mz)>STURM.nah)return;
  u.sturmT=schlachtZ+STURM.pause*ZK;
  /* Stürmen beide aufeinander, entscheidet EIN Wurf. Zwei Proben nacheinander trafen immer zuerst die Truppe mit dem kleineren Index (Seite 0), die dann auch die zweite verlor und ohne einen Toten floh. */
  if(T.atkT===u.i&&!T.engaged&&!T.def.reit&&!T.art&&(T.ein.epoche|0)>=STURM.ab&&!(T.sturmT>schlachtZ)&&feuerwaffe(T)){
    T.sturmT=u.sturmT;const p=Math.pow(sturmKraft(u),STURM.hart),q=Math.pow(sturmKraft(T),STURM.hart),[s,v]=Math.random()<p/(p+q)?[u,T]:[T,u];
    v.morale=Math.max(FLIEH_MORAL+3,v.morale-STURM.stock);zaehler.sturmStockt=(zaehler.sturmStockt||0)+1;if(!v.side)hinweis(v.name+': Der Sturm stockt, '+s.name+' hält die Nerven.');return;}
  const flanke=Math.abs(wrap(Math.atan2(u.mx-T.mx,u.mz-T.mz)-T.f))>1.2,a=Math.pow(sturmKraft(u),STURM.hart),b=Math.pow(sturmKraft(T)*(flanke?STURM.art.flanke:T.morale>T.def.mor*.75?STURM.ruhig:1),STURM.hart);   // eine unerschütterte Front steht fester
  if(Math.random()<Math.min(STURM.hoechst,a/(a+b))){T.morale=Math.max(0,T.morale-STURM.bruch);zaehler.sturmBruch=(zaehler.sturmBruch||0)+1;ereignis('kriegsgeschrei',u.mx,u.mz);if(!u.side)hinweis(T.name+' weicht vor dem Bajonett.');}
  else{u.morale=Math.max(FLIEH_MORAL+3,u.morale-STURM.stock);zaehler.sturmStockt=(zaehler.sturmStockt||0)+1;if(!u.side)hinweis(u.name+': Der Sturm stockt im Feuer.');}
}
function feuerTick(u,dt){
  if(u.engaged)u.halten=false;
  sturmProbe(u);
  // die Linie dreht sich zu einem Ziel in Reichweite, wenn vor ihr keines steht
  const F=u.muske;if(!F||u.def.reit||u.fa||u.fZ>=0||u.hasDest||u.engaged||u.atkT>=0||u.festF!=null||u.zielF!=null||u.wehr||u.state==='flieht'||phase!=='schlacht')return;
  const e=naechster(u,false);if(!e||Math.hypot(e.mx-u.mx,e.mz-u.mz)>F.reich)return;
  const df=wrap(Math.atan2(e.mx-u.mx,e.mz-u.mz)-u.f);if(Math.abs(df)>.3&&!formHaelt(u,df))u.f+=Math.max(-.3*dt,Math.min(.3*dt,df));
}
/* Computer, maßvoll: eine Linie bleibt eine Weile im Feuer stehen, bevor sie stürmt; gegen anrückende Feinde hält er das Feuer und gibt die Salve aus der Nähe.
   true = die Truppe bleibt stehen (Aufruf alle 0,5 s) */
const KIF={halten:68,salve:32,steh:45,bis:240};
function feuerKI(u){
  const F=feuerwaffe(u);if(!F||WA||PK||u.engaged||u.ai==='sturm'||u.reserve||gone(u)||u.state==='flieht')return false;
  const T=naechster(u,false);if(!T)return false;
  const d=Math.hypot(T.mx-u.mx,T.mz-u.mz),kommt=T.curSpeed>.6&&u.kiD!=null&&u.kiD-d>.2;u.kiD=d;
  if(!u.def.reit){
    if(u.halten){if(d<KIF.salve||!kommt&&d<KIF.halten)salveFeuern(u);else if(d>SALVE.weit)u.halten=false;}
    else if(kommt&&d<KIF.halten&&d>KIF.salve&&!(u.salveT>0))u.halten=true;
  }
  if(!u.muske||u.def.pakId==='N2_grenadier'&&u.ein.variante!=='garde')return false;   // Schützen führt fernKI, Grenadiere stürmen
  if(u.mun<=0||d>F.reich*.8||d<22||T.morale<42||(u.kiF||0)>KIF.steh||schlachtZ>KIF.bis*ZK||u.def.reit&&T.def.reit)return false;
  u.kiF=(u.kiF||0)+.5;halt(u);u.run=false;return true;
}
