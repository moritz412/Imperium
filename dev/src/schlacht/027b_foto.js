/* Fotografierte Oberflächen der antiken Stadt (28.12.): zehn Materialien, alle CC0 (ambientCG, Poly Haven; Liste in
   dev/docs/lizenzen_texturen.md). Ersetzt die gerechneten Schichten im Stapel von HAUS; Geometrie und Material bleiben gleich,
   also keine zusätzlichen Zeichenaufrufe. Stufe „niedrig“ und Telefone behalten die alten gerechneten Bilder.
   Je Material: <name>.webp (Farbe) und <name>_n.webp (Rot/Grün = Relief, Blau = Rauheit). Andere Kulturen nutzen dieselben Dateien. */
var FOTO=(()=>{
const NAMEN=['putz','putz_alt','putz_bruch','tuff','travertin','ziegelmauer','dachton','basalt','erde','holz'];
const aus=(()=>{let g=OPT.grafik;try{g=g||new URLSearchParams(location.search).get('g');if(new URLSearchParams(location.search).get('foto')==='0')return true;}catch(e){}return HANDY||g==='niedrig';})();
/* „mittel“: Fotooberflächen und Licht wie „hoch“, aber ohne Zusatzformen, ohne Putzschichten im Shader und ohne Straßenrand */
const mittel=(()=>{try{return(OPT.grafik||new URLSearchParams(location.search).get('g'))==='mittel';}catch(e){return false;}})();
let P=null,IMG=null,HIM=null;
/* nur zum Messen (tests/besuch_teile.js): ?k=env,fuell,… lässt einzelne Teile weg */
const KAUS=(()=>{try{return(new URLSearchParams(location.search).get('k')||'').split(',');}catch(e){return[];}})(),ab=k=>KAUS.indexOf(k)>=0;
const HIMMEL=['himmel_frueh','himmel_mittag','himmel_spaet'],HIM_=['kuppel_frueh','kuppel_mittag','kuppel_spaet'];
/* Himmelskuppel aus dem Foto: obere Halbkugel, nahe dem Horizont höher aufgelöst; gedreht, bis die Sonne dort steht, wo die Schatten herkommen */
let KUP=null;
function himmelBild(tz){const i=KUP&&KUP[tz];if(!i)return;const T=new THREE.Texture(i);T.wrapS=THREE.RepeatWrapping;T.minFilter=T.magFilter=THREE.LinearFilter;T.generateMipmaps=false;T.needsUpdate=true;TEXS.push(T);
  himmel.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{tH:{value:T},uDreh:{value:SONNE_AZ[tz]-Math.atan2(SD.z,SD.x)/6.2832},uHor:{value:HOR},uSun:{value:SD},uSunCol:{value:SUNC},uNb:UNB,uSatt:{value:!OPT.besuch&&bildAn('himmel')?1:0}},
    vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p.xyww;}',
    fragmentShader:STIM+'varying vec3 vD;uniform sampler2D tH;uniform float uDreh;uniform vec3 uHor;uniform vec3 uSun;uniform vec3 uSunCol;uniform float uNb,uSatt;void main(){vec3 d=normalize(vD);float e=max(d.y,0.),u=atan(d.z,d.x)/6.28318+uDreh;vec3 c=texture2D(tH,vec2(u,sqrt(asin(min(e,1.))/1.5708))).rgb;float s=max(dot(d,uSun),0.);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.+.4*uSatt)*mix(vec3(1.),vec3(.90,.96,1.06),uSatt);/* 29.12.: auch bodennah blau statt blass */c=mix(c,uHor,(1.-smoothstep(-.01,.16-.07*uSatt,d.y))*(1.-.25*uSatt));c=mix(c,min(vec3(1.),c+uSunCol*.34),pow(s,10.)*.55+pow(s,90.)*.35);/* weicher Hof um die Lichtrichtung, keine zweite Sonnenscheibe */gl_FragColor=vec4(stimmung(min(c,vec3(1.))),uNb>.5?0.:1.);}'});himmel.renderOrder=999;/* zuletzt: nur wo wirklich Himmel zu sehen ist */}
const SONNE_AZ=[.6069,.5947,.5996];
const bild=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{i.onload=i.onerror=null;ok(i);};i.onerror=()=>no(new Error(f));i.src=AS+'tex/'+f+'.webp';});
function laden(){if(aus)return Promise.resolve();
  return P||(P=Promise.all(NAMEN.flatMap(n=>[bild(n),bild(n+'_n')]).concat(HIMMEL.map(bild))).then(L=>{IMG={};NAMEN.forEach((n,i)=>IMG[n]=[L[2*i],L[2*i+1]]);HIM=L.slice(NAMEN.length*2);return Promise.all(HIM_.map(bild)).then(K=>KUP=K);}).catch(e=>{console.warn('Fotooberflächen nicht geladen',e);}));}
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
function anwenden(bau){const K=HAUS.kit;spaeter(bau);if(K.fertig&&!an)return;/* Stapel schon gerechnet: bei den alten Bildern bleiben */K.fein=false;if(!IMG||!renderer.capabilities.isWebGL2)return;an=true;K.fein=!!BESUCH&&!mittel&&!ab('fein');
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
  /* nur bei klarem Himmel: bei Regen, Nebel und Schneefall bleibt das zum Wetter gerechnete graue Licht, ohne Foto-Himmel und Gegenlicht */
  if(!NACHT&&DECK<.5&&PROBE&&HIM){licht(TAGZ);if(!ab('kuppel'))himmelBild(TAGZ);}
  /* Pflaster: die vorhandenen Polygonplatten bleiben (schärfer und echter als ein Foto davon); Abnutzung, Bordstein und Rand kommen aus STRASSE */}
/* Umgebungslicht aus einem Himmel von Poly Haven (früh, Mittag, spät; Sonnenscheibe gekappt) als Kugelflächenfunktionen in die
   vorhandene Lichtsonde gerechnet: kostet je Bildpunkt nichts (eine Umgebungskarte kostete vier Texturabfragen in jedem Material).
   Dazu die Rückstrahlung der sonnigen Wände: schwaches warmes Licht von der Gegenseite, ebenfalls in der Sonde. */
function licht(tz,ton,fuell){ton=ton||[1,1,1];const SH=Array.from({length:9},()=>[0,0,0]),basis=(x,y,z)=>[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];
  const add=(x,y,z,f,w)=>{const Y=basis(x,y,z);for(let i=0;i<9;i++)for(let k=0;k<3;k++)SH[i][k]+=f[k]*Y[i]*w;};
  if(!ab('env')){const W=64,H=32,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(HIM[tz]||HIM[1],0,0,W,H);const q=x.getImageData(0,0,W,H).data;
    for(let j=0;j<H;j++){const el=(.5-(j+.5)/H)*Math.PI,ce=Math.cos(el),dw=ce*(Math.PI/H)*(2*Math.PI/W)/Math.PI;for(let i=0;i<W;i++){const a=((i+.5)/W-.5)*2*Math.PI,o=(j*W+i)*4;add(ce*Math.cos(a),Math.sin(el),ce*Math.sin(a),[0,1,2].map(k=>(q[o+k]/255)**2*4*ton[k]),dw);}}
    PROBE.intensity*=.85;}/* gleichförmiges Himmelslicht zurücknehmen */
  if(!ab('fuell')){const d=new THREE.Vector3(-SD.x,.18,-SD.z).normalize(),f=new THREE.Color(0xffc089),st=sun.intensity*.17*(fuell==null?1:fuell);add(d.x,d.y,d.z,[f.r,f.g,f.b],st);}
  const k=1/Math.max(.05,PROBE.intensity);PROBE.sh.coefficients.forEach((c,i)=>{c.x+=SH[i][0]*k;c.y+=SH[i][1]*k;c.z+=SH[i][2]*k;});}
/* 29.12.: Himmelsaufnahme (Licht und Kuppel) auch auf freiem Feld, bei Burgen und in allen Epochen, je Klima getönt; nur bei klarem Himmel. Die Stadt (spaeter) hat sie schon. */
const KTOEN={schnee:[.985,.995,1.015],wueste:[1.08,1.0,.90],steppe:[1.04,1.0,.95],gemaessigt:[.97,1.0,1.03],wald:[.96,1.0,1.0]};
function himmelUeberall(){
  if(nach||HANDY||NACHT||DECK>=.5||!PROBE||!renderer.capabilities.isWebGL2||!bildAn('himmel'))return Promise.resolve();nach=true;
  return Promise.all([bild(HIMMEL[TAGZ]),bild(HIM_[TAGZ])]).then(([a,k])=>{if(abbauT)return;HIM=HIM||[];KUP=KUP||[];HIM[TAGZ]=a;KUP[TAGZ]=k;licht(TAGZ,KTOEN[GKL]||[1,1,1],.5);himmelBild(TAGZ);}).catch(e=>{console.warn('Himmel nicht geladen',e);});}
/* Straße: ungleiche Fugen, zweiter Maßstab, blank getretene Mitte, Bordstein, Rinne und festgetretener Gehweg am Rand (rr = Abstand zur Straßenmitte in Metern) */
const STRASSE=`{float d=abs(rr),laengs=vPq.x*.707+vPq.z*.707,gr=pn_(vPq.xz*11.);
vec3 zwei=texture2D(map,vUv*.23+.41).rgb;vec3 mm=texture2D(map,vUv,12.).rgb;diffuseColor.rgb*=1.18*mix(1.,clamp(zwei.g/max(mm.g,.02),.5,1.5),.3);
float mitte=(1.-smoothstep(.5,1.7,d))*sw;diffuseColor.rgb*=1.+.22*mitte*(.6+.7*pn_(vPq.xz*1.7));
float rand=smoothstep(2.28,2.34,d)*sw,bord=rand*(1.-smoothstep(2.6,2.66,d));
float fuge=smoothstep(.02,.05,abs(fract(laengs/.95+.3*pn_(vPq.xz*.5))-.5)*.95);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.19,.145)*(.8+.35*pn_(vPq.xz*3.)+.12*gr)*mix(.45,1.,fuge),bord*.92);
diffuseColor.rgb*=1.-.55*smoothstep(2.12,2.24,d)*(1.-smoothstep(2.28,2.33,d))*sw;
float weg=smoothstep(2.66,2.8,d)*(1.-smoothstep(4.2,5.2,d))*sw;vec3 kies=vec3(.21,.165,.11)*(.7+.5*pn_(vPq.xz*2.3)+.3*gr);diffuseColor.rgb=mix(diffuseColor.rgb,kies,weg*.7);
float gras=smoothstep(.66,.84,pn_(vPq.xz*2.1+3.)+.25*(gr-.5)+.34*(pn_(vPq.xz*23.)-.5))*smoothstep(2.6,3.4,d)*(1.-smoothstep(4.5,6.,d))*sw;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.105,.03)*(.7+.9*gr),gras*.7);
diffuseColor.rgb*=1.-.3*smoothstep(.6,.9,pn_(vPq.xz*vec2(.9,.9)+17.)+.2*(gr-.5))*(1.-mitte);}`;
return{laden,anwenden,himmelUeberall,ab,get schichten(){return !mittel&&!ab('shader');},get STRASSE(){return mittel||ab('strasse')?'':STRASSE;},get aktiv(){return !aus;},get an(){return an;}};})();
