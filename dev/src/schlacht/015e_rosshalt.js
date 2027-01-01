/* ====================================================================================================
   Unterlegene Reiterei ab dem Mittelalter (01.01.2027): Rom gewann gegen gleich teure Ungarn nur jede vierte Schlacht. Mitgeschrieben zeigte sich:
   Nicht die Pfeile entschieden, sondern die zwei Reitertrupps Roms ritten nach 24 s allein in fünf ungarische und waren nach 36 s vernichtet.
   Byzantinische Lehrbücher und die Ordnung von Arsuf (1191) verlangen das Gegenteil: Die Reiter bleiben beim Fußvolk. Feldschlacht, Epochen ab ROSSH.ab.
   Messung: dev/docs/befund_epoche3.md
   ==================================================================================================== */
const ROSSH={ab:2,fach:2,nah:24};
const bogenreiter=u=>reiter(u)&&!!u.fern&&u.fern.typ==='pfeil'&&!!u.def.skirm;
/* Unterlegene Reiterei des Computers (Feind hat mindestens fach-mal so viele Reitertrupps, nach Stärke) reitet nicht allein voraus, sondern deckt den Flügel der eigenen Linie.
   Sie greift an, was an die Linie herankommt (nah Meter) oder schon mit ihr ficht, und Fliehende in der Nähe. true = Trupp geführt */
function rossHalt(u){
  if(WA||(u.ein.epoche|0)<ROSSH.ab||!reiter(u)||u.gen||u.engaged)return false;
  let e=0,m=0,L=[];for(const v of U){if(gone(v)||v.state==='flieht'||v.state==='wartet'||v.side!==u.side&&verst0(v))continue;if(reiter(v)){const w=v.strength/v.np;if(v.side===u.side)m+=w;else e+=w;}else if(v.side===u.side&&v.linie&&!v.fern)L.push(v);}
  if(!L.length||e<m*ROSSH.fach)return false;
  const zurLinie=v=>{let d=1e9;for(const l of L)d=Math.min(d,Math.hypot(l.mx-v.mx,l.mz-v.mz));return d;};
  let b=null,bs=1e9;for(const v of U){if(v.side===u.side||gone(v)||verst0(v))continue;const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d>70)continue;
    if(!(v.state==='flieht'?d<35:v.engaged?zurLinie(v)<ROSSH.nah:zurLinie(v)<ROSSH.nah&&!(bogenreiter(v)&&v.mun>0)))continue;
    const vorn=Math.abs(wrap(Math.atan2(u.cx-v.cx,u.cz-v.cz)-v.f))<1.3,sc=d*(v.def.speer&&vorn?3:1)*(v.engaged?.5:1)*(v.def.reit?.8:1);if(sc<bs){bs=sc;b=v;}}
  if(b){auftrag(u,b.i,true);return true;}
  /* Platz am nächsten Flügel, einen Schritt hinter der Linie */
  const q=u.flg||(u.flg=u.startX<0?-1:1);let l=L[0];for(const v of L)if(v.cx*q>l.cx*q)l=v;
  const vz=u.side===0?1:-1,x=Math.max(-FELD_X+6,Math.min(FELD_X-6,l.cx+q*(l.br*l.abx*.5+14))),z=Math.max(-FELD_Z+6,Math.min(FELD_Z-6,l.cz-vz*10)),d=Math.hypot(x-u.cx,z-u.cz);
  if(d>9){u.destX=x;u.destZ=z;u.hasDest=true;u.atkT=-1;u.run=d>35;}else if(u.atkT>=0)halt(u);
  return true;
}
