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
/* ---- Feste Streuteile (Kraut, Steine, Garben, Hofteile): je ein Zweitnetz mit den Exemplaren im Bild. Das Original behält alle Daten und wirft weiter die Schatten
   (Schattenkarte, Sonnenkarte), nur im Bild der Hauptkamera zeichnet es nichts. Neu gefüllt nur, wenn sich Kamera oder Bestand ändern. ---- */
const FEST=new Map();BFELD.fest=FEST;
function festeQuellen(){const L=[];if(VEG.stein)L.push(VEG.stein.m);if(GARB)L.push(GARB);for(const k of KRAM)L.push(k.m);for(const k in UMW)if(k!=='balliste')L.push(UMW[k].m);return L;}   // Balliste: ändert sich erst nach diesem Schritt
function festeNeu(m){
  if(Object.values(m.geometry.attributes).some(a=>a.isInstancedBufferAttribute))return null;   // eigene Werte je Exemplar: nicht umsortieren
  const w=new THREE.InstancedMesh(m.geometry,m.material,m.instanceMatrix.count);w.frustumCulled=false;w.castShadow=false;w.receiveShadow=m.receiveShadow;w.userData.sonne=0;w.visible=false;w.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if(m.instanceColor){w.setColorAt(0,_blF0);w.instanceColor.setUsage(THREE.DynamicDrawUsage);}scene.add(w);
  const f={w,k:'',kv:-1,kc:0,B:new Float32Array(m.instanceMatrix.count*4),ist:false,n:-1};
  const vor=m.onBeforeRender,nach=m.onAfterRender;
  m.onBeforeRender=function(r,s,c,...a){vor.call(this,r,s,c,...a);if(BFELD.an&&c===camera){f.n=m.count;m.count=0;}};
  m.onAfterRender=function(r,s,c,...a){if(f.n>=0){m.count=f.n;f.n=-1;}nach.call(this,r,s,c,...a);};
  return f;
}
const _blF0=new THREE.Color(1,1,1),
  _blS2=new THREE.Sphere(),_blM2=new THREE.Matrix4();
function festeSicht(){
  const P=BFELD.P;let kam='';for(let k=0;k<24;k++)kam+=Math.round(P[k]*1e4)+',';
  for(const m of festeQuellen()){
    let f=FEST.get(m);if(f===undefined){f=festeNeu(m);FEST.set(m,f);}if(!f)continue;
    if(!BFELD.an){f.w.visible=false;f.k='';continue;}
    f.w.geometry=m.geometry;f.w.material=m.material;f.w.receiveShadow=m.receiveShadow;
    const ver=m.instanceMatrix.version,fv=m.instanceColor?m.instanceColor.version:0,k=kam+m.count+'|'+ver+'|'+fv+'|'+m.visible;if(k===f.k)continue;f.k=k;
    const A=m.instanceMatrix.array,B=f.B,n=m.count;
    if(ver!==f.kv||n>f.kc){f.kv=ver;f.kc=n;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();   // Umkreise je Exemplar nur bei neuem Bestand
      for(let i=0;i<n;i++){_blM2.fromArray(A,i*16).premultiply(m.matrixWorld);_blS2.copy(g.boundingSphere).applyMatrix4(_blM2);B[i*4]=_blS2.center.x;B[i*4+1]=_blS2.center.y;B[i*4+2]=_blS2.center.z;B[i*4+3]=_blS2.radius+1;}}   // +1 m: Wind
    const D=f.w.instanceMatrix.array,C=m.instanceColor&&m.instanceColor.array,DC=C&&f.w.instanceColor.array;let z=0;
    for(let i=0;i<n;i++){if(!imBild(B[i*4],B[i*4+1],B[i*4+2],B[i*4+3]))continue;const o=i*16,q=z*16;for(let j=0;j<16;j++)D[q+j]=A[o+j];if(C){DC[z*3]=C[i*3];DC[z*3+1]=C[i*3+1];DC[z*3+2]=C[i*3+2];}z++;}
    f.w.count=z;f.w.visible=m.visible&&z>0;
    const I=f.w.instanceMatrix;I.updateRange.offset=0;I.updateRange.count=Math.max(1,z)*16;I.needsUpdate=true;if(C)f.w.instanceColor.needsUpdate=true;
  }
}
