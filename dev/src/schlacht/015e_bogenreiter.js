/* ====================================================================================================
   Bogenreiter ab dem Mittelalter (01.01.2027): Rom gewann gegen gleich teure Ungarn nur jede vierte Schlacht, weil das Fußvolk den Reitern nachlief.
   ross:   das ständige Ausweichen ermüdet die Pferde; sind sie erschöpft, kommen die Reiter nicht mehr weg, bis sie sich erholt haben
   schild: geschlossenes, stehendes oder gehendes Fußvolk fängt Pfeile vom Pferd besser ab (der Bogen des Reiters ist leichter)
   ziel:   Schützen zu Fuß nehmen sich zuerst die Bogenreiter vor (Entfernung × ziel)
   lassen: die Linie des Computers läuft Bogenreitern nicht nach, solange anderer Feind da ist
   Nur Feldschlacht, Epochen mit an=1. Messung: dev/docs/befund_epoche3.md
   ==================================================================================================== */
const BOGR={an:[0,0,1,1,1],ross:8,muede:.45,schild:.12,ziel:.6,lassen:1};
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
