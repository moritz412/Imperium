/* Fotografierte Oberflächen der antiken Stadt (28.12.): zehn Materialien, alle CC0 (ambientCG, Poly Haven; Liste in
   dev/docs/lizenzen_texturen.md). Ersetzt die gerechneten Schichten im Stapel von HAUS; Geometrie und Material bleiben gleich,
   also keine zusätzlichen Zeichenaufrufe. Stufe „niedrig“ und Telefone behalten die alten gerechneten Bilder.
   Je Material: <name>.webp (Farbe) und <name>_n.webp (Rot/Grün = Relief, Blau = Rauheit). Andere Kulturen nutzen dieselben Dateien. */
var FOTO=(()=>{
const NAMEN=['putz','putz_alt','putz_bruch','tuff','travertin','ziegelmauer','dachton','basalt','erde','holz'];
const aus=(()=>{let g=OPT.grafik;try{g=g||new URLSearchParams(location.search).get('g');if(new URLSearchParams(location.search).get('foto')==='0')return true;}catch(e){}return HANDY||g==='niedrig';})();
let P=null,IMG=null,HIM=null,rt=null;
const HIMMEL=['himmel_frueh','himmel_mittag','himmel_spaet'];
const bild=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(f));i.src=AS+'tex/'+f+'.webp';});
function laden(){if(aus)return Promise.resolve();
  return P||(P=Promise.all(NAMEN.flatMap(n=>[bild(n),bild(n+'_n')]).concat(HIMMEL.map(bild))).then(L=>{IMG={};NAMEN.forEach((n,i)=>IMG[n]=[L[2*i],L[2*i+1]]);HIM=L.slice(NAMEN.length*2);}).catch(e=>{console.warn('Fotooberflächen nicht geladen',e);}));}
/* Pixel in Kantenlänge s, erste Zeile = unten (v wächst nach oben) */
const pixel=(img,s,hell=1)=>{const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d',{willReadFrequently:true});if(hell!==1)x.filter='brightness('+hell+')';x.translate(0,s);x.scale(1,-1);x.drawImage(img,0,0,s,s);return x.getImageData(0,0,s,s).data;};
/* Schicht für den Stapel: Farbe + Rauheit (NS), Relief (NR) */
function schicht(name,NS,NR){const[fi,ni]=IMG[name],a=new Uint8Array(pixel(fi,NS)),d=pixel(ni,NS),dn=pixel(ni,NR),n=new Uint8Array(NR*NR*4);
  for(let i=0;i<NS*NS;i++)a[i*4+3]=d[i*4+2];
  for(let i=0;i<NR*NR;i++){const x=dn[i*4]/127.5-1,y=dn[i*4+1]/127.5-1;n[i*4]=dn[i*4];n[i*4+1]=dn[i*4+1];n[i*4+2]=127.5+127.5*Math.sqrt(Math.max(0,1-x*x-y*y));n[i*4+3]=255;}
  return{foto:{a,n},st:1,rau:.9};}
const tast=(D,S)=>(u,v)=>{const x=((u%1+1)%1*S)|0,y=((v%1+1)%1*S)|0,o=(y*S+x)*4;return[D[o]/255,D[o+1]/255,D[o+2]/255];};
let an=false;
/* vor HAUS.kit.material(): Bilder in den Stapel einsetzen und echte Maße (Meter je Bild) setzen */
function anwenden(bau){const K=HAUS.kit;spaeter(bau);if(K.fertig&&!an)return;/* Stapel schon gerechnet: bei den alten Bildern bleiben */K.fein=false;if(!IMG||!renderer.capabilities.isWebGL2)return;an=true;K.fein=!!BESUCH;
  const NS=512,NR=256,E=K.EIGEN;K.NS=NS;K.NR=NR;K.schichten=14;K.foto=true;
  /* erst bei Bedarf rechnen; bilder() darf die Schlüssel später neu belegen */
  const lege=(k,n)=>{let c=null;Object.defineProperty(E,k,{configurable:true,enumerable:true,get:()=>c||(c=schicht(n,NS,NR)),set:v=>Object.defineProperty(E,k,{configurable:true,enumerable:true,writable:true,value:v})});};
  lege('putz','putz');lege('putzalt','putz_alt');lege('putzbruch','putz_bruch');lege('marmor','travertin');lege('stein','tuff');lege('holz','holz');lege('pflaster','basalt');lege('erde','erde');
  if(bau!=='kelt')lege('fachwand','ziegelmauer');
  /* Dachziegel: Tegula und Imbrex bleiben gerechnet (richtige Maße), Ton und Körnung aus dem Foto, je Ziegel ein anderer Ausschnitt */
  const alt=E.ziegel,ton=tast(pixel(IMG.dachton[0],512),512);
  if(alt&&alt.fn&&!alt.istFoto){const ht=K.ht;E.ziegel={st:alt.st,rau:alt.rau,istFoto:1,fn:(u,v)=>{const c=alt.fn(u,v),X=Math.floor(u*4+.5),Y=Math.floor(v*4),p=ton(u*.8+ht(X&3,Y&3,81),v*.8+ht(X&3,Y&3,83)),l=(c[0]*.3+c[1]*.55+c[2]*.15)/.44,m=(c[1]/Math.max(.05,c[0])>.9?.55:0);
      return[p[0]*l*(1-m)+c[0]*m,p[1]*l*(1-m)+c[1]*m,p[2]*l*(1-m)+c[2]*m,c[3],c[4]];}};}
  /* Fernbild der Wand: dieselbe Putzkörnung wie nah, damit beim Stufenwechsel nichts umspringt */
  const fa=E.fassade,pu=tast(pixel(IMG.putz[0],512),512);
  if(fa&&fa.fn&&!fa.istFoto)E.fassade={st:fa.st,rau:fa.rau,istFoto:1,fn:(u,v)=>{const c=fa.fn(u,v),p=pu(u*1.96,v*1.96),k=(p[0]+p[1]+p[2])/2.36;return[c[0]*k,c[1]*k,c[2]*k,c[3],c[4]];}};
  Object.assign(K.MASS,{putz:2.2,stein:3,holz:1.6,pflaster:4,erde:3});if(bau!=='kelt')K.MASS.fachwand=2.2;}
/* Licht und Straßenpflaster entstehen schon beim Aufbau des Feldes, die Bilder sind erst danach da: beim Häuserbau nachsetzen */
let nach=false;
function spaeter(bau){if(nach||!IMG||!renderer.capabilities.isWebGL2)return;nach=true;
  if(!NACHT&&licht(TAGZ)){scene.environment=rt.texture;/* gleichförmiges Himmelslicht zurücknehmen */if(PROBE)PROBE.intensity*=.62;sun.color.lerp(new THREE.Color(1,1,1),.2);TEXS.push(rt);}
  const p=bau==='rom'&&pflaster();if(!p)return;let n=0;
  scene.traverse(o=>{if(!o.isMesh||!o.userData.pflaster)return;const m=o.material;if(m.map)m.map.dispose();if(m.normalMap)m.normalMap.dispose();m.map=p[0];m.normalMap=p[1];m.needsUpdate=true;n++;});
  if(n)TEXS.push(...p);}
/* Straßenpflaster: Basalt in großen Vielecken für römische Städte */
function pflaster(){
  const mach=(img,hell)=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');if(hell!==1)x.filter='brightness('+hell+')';x.drawImage(img,0,0,1024,1024);const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.anisotropy=8;return T;};
  const n=document.createElement('canvas');n.width=n.height=512;const x=n.getContext('2d');x.drawImage(IMG.basalt[1],0,0,512,512);const d=x.getImageData(0,0,512,512),D=d.data;
  for(let i=0;i<D.length;i+=4){const a=D[i]/127.5-1,b=D[i+1]/127.5-1;D[i+2]=127.5+127.5*Math.sqrt(Math.max(0,1-a*a-b*b));}x.putImageData(d,0,0);
  const N=new THREE.CanvasTexture(n);N.wrapS=N.wrapT=THREE.RepeatWrapping;N.anisotropy=4;return[mach(IMG.basalt[0],1.55),N];}
/* Umgebungslicht und Spiegelung aus einem Himmel von Poly Haven (früh, Mittag, spät; Sonnenscheibe gekappt).
   Ersetzt einen Teil des gleichförmigen Himmelslichts: Schatten werden heller, nach oben blauer, vom Boden her warm. */
function licht(tz){if(!HIM)return false;
  const im=HIM[tz]||HIM[1],c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d',{willReadFrequently:true});x.translate(0,128);x.scale(1,-1);x.drawImage(im,0,0);
  const q=x.getImageData(0,0,256,128).data,d=new Uint8Array(q.length);
  for(let i=0;i<q.length;i+=4){const v=[0,1,2].map(k=>(q[i+k]/255)**2*3.2),m=Math.max(v[0],v[1],v[2],1e-4),e=Math.floor(Math.log2(m))+1,f=255/2**e;d[i]=v[0]*f;d[i+1]=v[1]*f;d[i+2]=v[2]*f;d[i+3]=e+128;}
  const T=new THREE.DataTexture(d,256,128,THREE.RGBAFormat,THREE.UnsignedByteType);T.encoding=THREE.RGBEEncoding;T.minFilter=T.magFilter=THREE.NearestFilter;T.generateMipmaps=false;T.needsUpdate=true;
  const pm=new THREE.PMREMGenerator(renderer);rt=pm.fromEquirectangular(T);pm.dispose();T.dispose();return true;}
return{laden,anwenden,get an(){return an;}};})();
