/* ====================================================================================================
   Karree und Bajonett gegen Reiter (31.12., ab Ausrüstung der Napoleonzeit)
   Karree: ein Knopf, 5 s Aufbau, Front nach allen Seiten. Reiter scheuen; dafür ein dichtes Ziel für Geschütze und Salven, langsam, wenig Gewehre je Seite.
   Linie: von vorn wehrt das Bajonett (bei allen Musketentruppen gleich) einen Teil des Ansturms ab, von der Seite bricht sie ein.
   ==================================================================================================== */
const KARREE={t:5,glied:1.35,abstand:1.3,halt:.97,scheu:.55,mut:3,kugel:2.9};
const BAJONETT={halt:{speer:.08,sonst:.82},front:{speer:.24,sonst:.12},einbruch:{speer:.2,sonst:.62}};   // halt: Füsiliere (Rolle Speer) reichen ohnehin aus den hinteren Gliedern, so hält jede Linie von vorn etwa gleich
FORM.karree={n:'Karree',vorn:{def:1.2,ross:.3,reiter:.6},flanke:{def:1.2,ross:.3,reiter:.6},fern:1.35,tempo:.35,steht:true,stark:'Reiter von allen Seiten',schwach:'Geschütze und Salven'};
FAEH_NAME.karree='Karree';
const bajonett=u=>(u.ein.epoche|0)>=4&&!u.def.reit&&!u.art&&!!feuerwaffe(u);
const inKarree=u=>u.fa==='karree';
const karreeKann=u=>!!u&&!WA&&bajonett(u)&&!gone(u)&&u.state!=='flieht';
function karreeSchalten(u,an){
  if(!karreeKann(u)||phase!=='schlacht')return false;
  const soll=an?'karree':null,ist=u.faT>0?u.faZ:u.fa;if(ist===soll)return true;
  if(u.engaged){if(!u.side)hinweis(u.name+': Im Nahkampf lässt sich die Ordnung nicht wechseln.');return false;}
  u.halten=false;if(an)halt(u);
  u.faZ=soll;u.faT=KARREE.t;u.faV=Math.min(u.faV,.35);u.faNoRun=true;u.run=false;u.runT=0;return true;
}
/* Plätze: zwei Glieder auf den vier Seiten. -> _kx, _kz (zur Einheit), Rückgabe: Seite 0 vorn, 1, 2 hinten, 3 */
let _kx=0,_kz=0;
function karreeOrt(u,s){
  const aussen=Math.ceil(u.np*.58),r=s<aussen?0:1,m=r?u.np-aussen:aussen,k=r?s-aussen:s,t=(k+.5)/m*4,q=Math.min(3,t|0),f=t-q,h=Math.max(1.2,aussen/4*KARREE.abstand/2)-r*KARREE.glied,a=-h+2*h*f;
  if(q===0){_kx=a;_kz=h;}else if(q===1){_kx=h;_kz=-a;}else if(q===2){_kx=-a;_kz=-h;}else{_kx=-h;_kz=a;}
  return q;
}
const karreeBlick=(u,s)=>[0,PI/2,PI,-PI/2][karreeOrt(u,s)];
const imKarreeBilden=u=>u.fa==='karree'&&!(u.faT>0&&u.faZ===null)||u.faT>0&&u.faZ==='karree';
/* In der Front eines Karrees schießt nur die Seite, die zum Ziel zeigt */
function karreeSchuss(u,i){if(!inKarree(u))return true;const T=U[u.fZ];return!T||Math.abs(wrap(Math.atan2(T.mx-u.mx,T.mz-u.mz)-u.f-karreeBlick(u,sSlot[i])))<1.1;}
/* Reiter vor dem Karree verlieren den Mut */
function karreeTick(u,dt){if(u.reit&&!u.ele&&u.engaged&&u.foeU>=0&&inKarree(U[u.foeU]))u.morale-=KARREE.mut*dt/ZK;}
/* Computer: Karree gegen nahe Reiter, danach zurück in die Linie. true = bleibt stehen */
function karreeKI(u){
  if(!karreeKann(u)||u.def.pakId==='N2_jaeger'&&!imKarreeBilden(u))return false;
  let nah=false,droht=false;
  for(const v of U){if(v.side===u.side||gone(v)||!v.def.reit||v.def.ele||v.state==='flieht'||v.vers||v.strength<6||v.def.fern)continue;
    const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<75)nah=true;if(d<(v.curSpeed>3?55:28))droht=true;}
  if(droht&&!u.engaged){if(!imKarreeBilden(u))karreeSchalten(u,true);u.karT=schlachtZ+6*ZK;}
  else if(imKarreeBilden(u)&&!nah&&!(u.karT>schlachtZ))karreeSchalten(u,false);
  if(imKarreeBilden(u)){if(!u.engaged)halt(u);return true;}
  return false;
}
