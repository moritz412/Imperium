/* ====================================================================================================
   Gedränge im Sturm (28.12., Moritz' Bild vom Alcázar: mehrere Einheiten übereinander auf der Brücke)
   Wo für zwei Truppen nebeneinander kein Platz ist (Brücke, Tor, Gasse), geht keine durch die andere: die hintere wartet in der Kolonne, bis Platz ist. Steht die vordere am selben Ziel, bleibt die hintere dahinter stehen.
   Nur im Sturm (WA), nur Fußtruppen in Reihen. Kampfregeln bleiben; auf offenem Feld ändert sich nichts.
   ==================================================================================================== */
const ENG_BREITE=11;   // m freie Breite, unter der zwei Truppen nicht nebeneinander passen
function engStelle(u,x,z,nx,nz){   // freie Breite quer zur Marschrichtung
  const v=BU?BU.v(u):false;let frei=0;for(const s of[-1,1])for(let k=1;k<=ENG_BREITE;k++){if(wandPush(x+nx*s*k,z+nz*s*k,0,v))break;frei++;}
  return frei<ENG_BREITE;}
function vordermann(u,dx,dz){   // Truppe, hinter der u warten muss (dx, dz = Marschrichtung, Länge 1); null = freie Bahn
  if(!WA||!u.linie||phase!=='schlacht')return null;
  for(const v of U){
    if(v===u||v.side!==u.side||!v.linie||v.wehr||v.sn<=0||v.stau===u&&v.hasDest&&!v.engaged||gone(v)||v.state==='flieht'||v.state==='wartet')continue;
    const rx=v.mx-u.cx,rz=v.mz-u.cz,p=rx*dx+rz*dz,G=Math.min(14,1.5+(u.sn+v.sn)/16);if(p<=-G/2||p>=G||Math.abs(rx*dz-rz*dx)>5)continue;
    const geht=v.hasDest&&!v.engaged&&v.curSpeed+(v.stau?1:0)>.2,dv=geht?Math.hypot(v.stX-v.cx,v.stZ-v.cz)||1:1;
    if(p<=.5&&!(geht&&v.i<u.i))continue;   // Kopf an Kopf: die mit der höheren Nummer lässt vor
    if(geht?((v.stX-v.cx)*dx+(v.stZ-v.cz)*dz)/dv<.5:!v.engaged&&Math.hypot(u.destX-v.mx,u.destZ-v.mz)>G+3)continue;   // entgegen oder quer: vorbei; steht sie abseits des Ziels: vorbei
    if(engStelle(u,v.mx,v.mz,dz,-dx))return v;
  }
  return null;}
