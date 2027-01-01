/* ====================================================================================================
   Bogenreiter ab dem Mittelalter (01.01.2027): Rom gewann gegen gleich teure Ungarn nur jede vierte Schlacht, weil das Fußvolk den Reitern nachlief.
   ross:   das ständige Ausweichen ermüdet die Pferde; sind sie erschöpft, kommen die Reiter nicht mehr weg, bis sie sich erholt haben
   schild: geschlossenes, stehendes oder gehendes Fußvolk fängt Pfeile vom Pferd besser ab (der Bogen des Reiters ist leichter)
   ziel:   Schützen zu Fuß nehmen sich zuerst die Bogenreiter vor (Entfernung × ziel)
   lassen: die Linie des Computers läuft Bogenreitern nicht nach, solange anderer Feind da ist
   Nur Feldschlacht, Epochen mit an=1. Messung: dev/docs/befund_epoche3.md
   ==================================================================================================== */
const BOGR={an:[0,0,1,1,1],ross:8,muede:.45,schild:.12,ziel:.6,lassen:1,halt:2,nah:24};
const bogenreiter=u=>u.def.reit&&!u.ele&&!u.wagen&&!!u.fern&&u.fern.typ==='pfeil'&&!!u.def.skirm;
const bogrAn=u=>!WA&&BOGR.an[u.ein.epoche|0]===1;
const bogrRoss=u=>bogrAn(u)&&bogenreiter(u)?BOGR.ross:1;
const bogrErschoepft=u=>bogrAn(u)&&bogenreiter(u)&&u.muede>BOGR.muede;
const bogrSchild=(d,a)=>bogrAn(d)&&d.linie&&!d.run&&!d.engaged&&bogenreiter(a)?BOGR.schild:0;
const bogrZiel=(u,v)=>bogrAn(u)&&!u.def.reit&&!u.art&&bogenreiter(v)&&v.mun>0?BOGR.ziel:1;
/* nächster Feind für die Linie: Bogenreiter mit Pfeilen nur, wenn sonst niemand da oder der Reiter schon dicht heran ist */
function bogrStatt(u,T){
  if(!BOGR.lassen||!T||!bogrAn(u)||!u.linie||!bogenreiter(T)||T.mun<=0||bogrErschoepft(T)||Math.hypot(T.cx-u.cx,T.cz-u.cz)<14)return T;
  let b=null,bd=1e9;for(const v of U){if(v.side===u.side||gone(v)||verst0(v)||v.state==='flieht'||bogenreiter(v)&&v.mun>0)continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;b=v;}}
  return b||T;
}
/* Unterlegene Reiterei des Computers (Feind hat mindestens halt-mal so viele Pferde) reitet nicht allein voraus, sondern deckt den Flügel der eigenen Linie.
   Sie greift an, was an die Linie herankommt (nah Meter) oder schon mit ihr ficht, und Fliehende in der Nähe. true = Trupp geführt */
function rossHalt(u){
  if(!BOGR.halt||!bogrAn(u)||!reiter(u)||u.gen||u.engaged)return false;
  let e=0,m=0,L=[];for(const v of U){if(gone(v)||v.state==='flieht'||v.state==='wartet')continue;if(reiter(v)){if(v.side===u.side)m+=v.strength;else e+=v.strength;}else if(v.side===u.side&&v.linie&&!v.fern)L.push(v);}
  if(!L.length||e<m*BOGR.halt)return false;
  const zurLinie=v=>{let d=1e9;for(const l of L)d=Math.min(d,Math.hypot(l.mx-v.mx,l.mz-v.mz));return d;};
  let b=null,bs=1e9;for(const v of U){if(v.side===u.side||gone(v)||verst0(v))continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d>70)continue;
    if(!(v.state==='flieht'?d<35:v.engaged?zurLinie(v)<BOGR.nah:zurLinie(v)<BOGR.nah&&!(bogenreiter(v)&&v.mun>0&&!bogrErschoepft(v))))continue;
    const vorn=Math.abs(wrap(Math.atan2(u.cx-v.cx,u.cz-v.cz)-v.f))<1.3,sc=d*(v.def.speer&&vorn?3:1)*(v.engaged?.5:1)*(v.def.reit?.8:1);if(sc<bs){bs=sc;b=v;}}
  if(b){auftrag(u,b.i,true);return true;}
  /* Platz am nächsten Flügel, einen Schritt hinter der Linie */
  const q=u.flg||(u.flg=u.startX<0?-1:1);let l=L[0];for(const v of L)if(v.cx*q>l.cx*q)l=v;
  const vz=u.side===0?1:-1,x=Math.max(-FELD_X+6,Math.min(FELD_X-6,l.cx+q*(l.br*l.abx*.5+14))),z=Math.max(-FELD_Z+6,Math.min(FELD_Z-6,l.cz-vz*10)),d=Math.hypot(x-u.cx,z-u.cz);
  if(d>9){u.destX=x;u.destZ=z;u.hasDest=true;u.atkT=-1;u.run=d>35;}else if(u.atkT>=0)halt(u);
  return true;
}
