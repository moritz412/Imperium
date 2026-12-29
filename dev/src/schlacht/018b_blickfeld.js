/* ====================================================================================================
   Blickfeld (29.12.): nur zeichnen, was im Bild ist – reine Darstellung, keine Regel, kein Zufall
   ==================================================================================================== */
/* an: Schalter (Tests vergleichen an/aus bei stehender Szene) · fein: nur sichtbare Figuren verbrauchen die feine Stufe (fein=false rechnet wie vorher) */
const BFELD={an:true,fein:true,P:new Float64Array(24),sx:0,sy:1,sz:0,ext:0,rand:0};   // rand: zusätzliche Meter (nur Fehlersuche im Test)
let BLI_M=true,BLI_W=true;   // gerade geschriebene Figur: im Bild? wirft sie einen Schatten ins Bild?
const _blF=new THREE.Frustum(),_blM=new THREE.Matrix4(),_blS=new THREE.Vector3();
function blickSetzen(){   // je Bild: die sechs Ebenen der Kamera, Richtung zur Sonne und Größe der Schattenkarte
  camera.updateMatrixWorld();_blF.setFromProjectionMatrix(_blM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const P=BFELD.P;for(let k=0;k<6;k++){const e=_blF.planes[k];P[k*4]=e.normal.x;P[k*4+1]=e.normal.y;P[k*4+2]=e.normal.z;P[k*4+3]=e.constant;}
  _blS.subVectors(sun.position,sun.target.position).normalize();BFELD.sx=_blS.x;BFELD.sy=Math.max(.08,_blS.y);BFELD.sz=_blS.z;
  BFELD.ext=sun.castShadow?sun.shadow.camera.right:0;
  if(BFELD.tal===undefined){let m=1e9;for(const h of HG)if(h<m)m=h;BFELD.tal=m-2.5;}   // tiefster Punkt des Geländes
}
function imBild(x,y,z,r){const P=BFELD.P;for(let k=0;k<24;k+=4)if(P[k]*x+P[k+1]*y+P[k+2]*z+P[k+3]<-r)return false;return true;}
/* Schatten ins Bild? Schlauch vom Fußpunkt sonnenabwärts. Das Gelände wirft in der Echtzeit-Karte selbst keinen Schatten: ein Mann am Burgberg schattet durch den Boden hindurch
   bis in den 25 m tieferen Graben. Der Schlauch reicht darum bis zur fernsten Stelle, an der der Strahl noch über (oder knapp an) dem Gelände liegt.
   r: Reichweite der Figur um den Fuß · hoeher: so viel höher als der Fuß kann sie gezeichnet sein (Leiter, Sturz). Draußen nur, wenn beide Enden hinter derselben Bildebene liegen. */
function schlauch(x,y,z,r,L){const P=BFELD.P,bx=x-BFELD.sx*L,by=y-BFELD.sy*L,bz=z-BFELD.sz*L;
  for(let k=0;k<24;k+=4)if(P[k]*x+P[k+1]*y+P[k+2]*z+P[k+3]<-r&&P[k]*bx+P[k+1]*by+P[k+2]*bz+P[k+3]<-r)return false;
  return true;}
function wirftInsBild(x,y,z,r,hoeher){
  if(BFELD.ext){const t=sun.target.position,dx=x-t.x,dy=y-t.y,dz=z-t.z,e=BFELD.ext+r;if(Math.abs(dx*LR.x+dy*LR.y+dz*LR.z)>e||Math.abs(dx*LU.x+dy*LU.y+dz*LU.z)>e)return false;}   // außerhalb der Schattenkarte: wirft ohnehin nichts
  const oben=r+hoeher,ende=(oben+Math.max(0,y-BFELD.tal))/BFELD.sy;
  if(!schlauch(x,y,z,r,ende))return false;   // auch im tiefsten Fall nicht im Bild
  let L=ende;while(L>8&&y+oben-BFELD.sy*L<H(x-BFELD.sx*L,z-BFELD.sz*L)-2.5)L-=8;   // 2,5 m: Gräben liegen unter der Geländehöhe
  return schlauch(x,y,z,r,Math.min(ende,Math.max(8,L)+8));
}
/* Reichweite einer Figurenart um ihren Fußpunkt: aus der Ruhehaltung (lange Lanzen, Piken) plus Spiel für die Bewegung */
function blickWeite(K){
  if(K.weite)return K.weite;const A=K.im[0].geometry.attributes.position.array;let m=0;for(let v=0;v<A.length;v+=3){const d=A[v]*A[v]+A[v+1]*A[v+1]+A[v+2]*A[v+2];if(d>m)m=d;}
  return K.weite=Math.min(9,Math.sqrt(m))*1.2+1.6;
}
