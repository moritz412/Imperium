/* ====================================================================================================
   Umringt (31.12., Moritz vom iPad: 20 Reiter mitten in rund 380 Römern, nach über einer Minute noch 16, dann flohen fast alle davon)
   Wer steht und von drei Seiten dicht umlagert ist, ist verloren, auch bevor sein Mut bricht: die Deckung nach außen fehlt, von hinten sticht immer einer zu.
   Reiter ohne Raum zum Anreiten trifft es hart, Fußvolk maßvoll (Cannae). Bricht so eine Truppe, werden die Fliehenden zwischen den Feinden niedergemacht.
   Ausgenommen, wo geschlossene Ordnung ringsum hielt: Karree, Pikenhaufen, Speerwall (Igel). Nur Feldschlacht (WA aus), ohne Elefanten, Wagen und Geschütze.
   dmg = Faktor je Treffer statt der üblichen Deckung (014_3: L_…) · mut = Moralverlust je Sekunde (durch ZK) · an = Angreifer je Mann
   ==================================================================================================== */
const UMR={reiter:{dmg:1.25,mut:3,an:3},fuss:{dmg:1.05,mut:.8,an:MAXANG},frei:2,trupps:3,mindest:1.3,flucht:2.5,fluchtR:2.6};
const UMR_FEST=/^(gewalt|speerwall)$/,_um=new Int16Array(8),_ut=new Int16Array(128);
function umringt(u){
  if(WA||u.ele||u.wagen||u.art||!u.engaged||u.sn<=0||u.state==='flieht'||u.fa==='karree'||UMR_FEST.test(formName(u)))return false;
  if(u.reit&&(u.charge>0||u.curSpeed>2.5))return false;   // in Bewegung: noch nicht festgesetzt
  const x=u.mx,z=u.mz,R=Math.min(24,(u.rz||5)+7),R2=R*R;_um.fill(0);_ut.fill(0);let n=0;
  const x0=Math.max(0,((x-R-GX0)/ZELLE)|0),x1=Math.min(GW-1,((x+R-GX0)/ZELLE)|0),z0=Math.max(0,((z-R-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((z+R-GZ0)/ZELLE)|0);
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
    if(sSide[j]===u.side||sSt[j]>S_KAMPF)continue;const dx=sX[j]-x,dz=sZ[j]-z;if(dx*dx+dz*dz>R2)continue;_um[((Math.atan2(dx,dz)+PI)/TAU*8)&7]++;_ut[sUnit[j]]++;n++;}
  let trupps=0;for(let k=0;k<NU;k++)if(_ut[k]>=3)trupps++;
  if(n<u.strength*UMR.mindest||trupps<(u.zu?2:UMR.trupps))return false;   // mehrere Trupps, nicht nur einer, der sich herumschmiegt
  let voll=0;for(let k=0;k<8;k++){if(_um[k]<2&&FWK&&FWK.aktiv&&FWK.trennt(x,z,x+Math.sin((k+.5)/8*TAU-PI)*R,z+Math.cos((k+.5)/8*TAU-PI)*R))_um[k]=2;if(_um[k]>=2)voll++;}   // Wall oder Palisade verstellt den Weg wie ein Gegner
  if(voll<5)return false;
  let frei=0,max=0;for(let k=0;k<16;k++){frei=_um[k&7]>=2?0:frei+1;if(frei>max)max=frei;}
  return max<=(u.zu?UMR.frei+1:UMR.frei);   // offene Lücke höchstens zwei Achtel (90 bis 135 Grad)
}
let umrT_=0;
function umringtTick(dt){
  if(WA||(umrT_-=dt)>0)return;const takt=.25;umrT_=takt;
  for(const u of U){
    if(gone(u)){u.zu=false;continue;}
    if(u.state!=='flieht'){u.zu=umringt(u);if(u.zu)u.zuZ=schlachtZ;continue;}
    u.zu=false;if(!u.aus)continue;
    const p=1-Math.exp(-UMR.flucht*takt);   // aus dem Kessel geflohen: wer an einem Feind vorbei will, fällt
    for(let s=0;s<PRO;s++){const i=u.occ[s];if(i<0||sSt[i]!==S_FLIEH)continue;const f=feindNah(i,UMR.fluchtR);if(f>=0&&Math.random()<p)sterbe(i,f,1);}
  }
}
function feindNah(i,r){
  const x=sX[i],z=sZ[i],x0=Math.max(0,((x-r-GX0)/ZELLE)|0),x1=Math.min(GW-1,((x+r-GX0)/ZELLE)|0),z0=Math.max(0,((z-r-GZ0)/ZELLE)|0),z1=Math.min(GH-1,((z+r-GZ0)/ZELLE)|0);
  for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
    if(sSide[j]===sSide[i]||sSt[j]>S_KAMPF)continue;const dx=sX[j]-x,dz=sZ[j]-z;if(dx*dx+dz*dz<r*r&&!(FWK&&FWK.aktiv&&FWK.trennt(x,z,sX[j],sZ[j])))return j;}
  return -1;
}
