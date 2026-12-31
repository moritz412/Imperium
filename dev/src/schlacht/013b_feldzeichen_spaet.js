/* Feldzeichen der Völkerwanderung (Epoche 1): vorher trugen Rom, Goten, Franken und Briten dasselbe dicke Kreuz.
   Rom: Vexillum mit Christogramm im Kranz, Reiterei der Draco (Windsack mit Bronzekopf). Germanen: Zeichen je Volk nach Fibeln und Beschlägen. */
const ROMSPAET=(kul,ep)=>ep===1&&/latein|griechisch/.test(kul);
function spaetZeichen(kul,stamm){const s=String(stamm||'');
  if(/latein|griechisch/.test(kul))return'christo';if(!/germanisch|iberisch/.test(kul))return FAHNZEICHEN[kul]||'raute';
  return/gote|gepid/.test(s)?'adlerfibel':/frank/.test(s)?'axt':/vandal|sachs|angel/.test(s)?'eber':'raute';}
/* malt in ein bereits verschobenes Bild (Mitte 0,0, Halbmesser r, Farbe gesetzt); true = gemalt */
function spaetMalen(x,z,r){
  if(z==='christo'){x.lineWidth=r*.17;x.lineCap='butt';const st=(a,b,c,d)=>{x.beginPath();x.moveTo(a*r,b*r);x.lineTo(c*r,d*r);x.stroke();};
    st(-.52,-.5,.52,.62);st(.52,-.5,-.52,.62);st(0,-.86,0,.86);x.beginPath();x.arc(r*.03,-r*.56,r*.25,-Math.PI/2,Math.PI/2);x.stroke();x.lineWidth=r*.09;x.beginPath();x.arc(0,0,r*1.12,0,7);x.stroke();return true;}
  if(z==='adlerfibel'){for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(r*.1,-r*.42);x.quadraticCurveTo(r*.55,-r*1.0,r*1.12,-r*.78);x.lineTo(r*1.2,r*.62);x.lineTo(r*.98,r*.36);x.lineTo(r*.92,r*.74);x.lineTo(r*.72,r*.34);x.lineTo(r*.62,r*.66);x.lineTo(r*.42,r*.2);x.lineTo(r*.12,r*.3);x.fill();x.restore();}   // Adler mit hängenden Schwingen
    x.beginPath();x.ellipse(0,r*.05,r*.24,r*.56,0,0,7);x.fill();x.beginPath();x.moveTo(-r*.12,r*.45);x.lineTo(r*.12,r*.45);x.lineTo(r*.36,r*1.12);x.lineTo(0,r*.98);x.lineTo(-r*.36,r*1.12);x.fill();x.beginPath();x.arc(0,-r*.68,r*.24,0,7);x.fill();x.beginPath();x.moveTo(r*.06,-r*.92);x.quadraticCurveTo(r*.5,-r*.9,r*.46,-r*.52);x.lineTo(r*.12,-r*.6);x.fill();return true;}
  if(z==='axt'){for(const s of[-1,1]){x.save();x.scale(s,1);x.rotate(.62);x.fillRect(-r*.07,-r*1.05,r*.14,r*2.1);x.beginPath();x.moveTo(r*.05,-r*.95);x.quadraticCurveTo(r*.3,-r*.86,r*.62,-r*1.08);x.quadraticCurveTo(r*.78,-r*.68,r*.56,-r*.32);x.quadraticCurveTo(r*.34,-r*.62,r*.05,-r*.62);x.fill();x.restore();}return true;}
  if(z==='eber'){x.beginPath();x.moveTo(-r*1.1,r*.05);x.quadraticCurveTo(-r*.95,-r*.5,-r*.35,-r*.55);x.lineTo(r*.3,-r*.62);x.quadraticCurveTo(r*.75,-r*.5,r*1.15,r*.12);x.lineTo(r*1.05,r*.28);x.lineTo(r*.62,r*.2);x.lineTo(r*.5,r*.7);x.lineTo(r*.3,r*.7);x.lineTo(r*.22,r*.28);x.lineTo(-r*.5,r*.28);x.lineTo(-r*.6,r*.7);x.lineTo(-r*.8,r*.7);x.lineTo(-r*.85,r*.2);x.fill();
    for(let i=0;i<6;i++){x.beginPath();x.moveTo(r*(-.6+i*.18),-r*.55);x.lineTo(r*(-.53+i*.18),-r*.86);x.lineTo(r*(-.44+i*.18),-r*.55);x.fill();}return true;}
  return false;}
let DRACOGEO=null;
/* Schlauch entlang x wie das Fahnentuch (−0,75 am Mast bis +1,15), Maul offen, Kopf in Bronze */
function dracoGeo(){if(DRACOGEO)return DRACOGEO;const L=[[-.80,.20],[-.74,.215],[-.58,.15],[-.50,.13],[-.42,.165],[-.1,.15],[.25,.125],[.6,.09],[.9,.055],[1.15,.012]],n=8,P=[],U=[],I=[];
  L.forEach(([x,r],i)=>{for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,auf=i===0?(Math.cos(a)>0?.05:-.05):0;P.push(x+(i===0&&Math.cos(a)>0?-.09:0),Math.cos(a)*r*1.12+auf,Math.sin(a)*r);U.push((x+.9)/2.05,k/n);}});
  for(let i=0;i<L.length-1;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return DRACOGEO=g;}
function dracoBild(farbe,gold){const key='draco'+farbe+(gold?'g':'');if(FAHNTEX[key])return FAHNTEX[key];
  const W=256,H_=64,cv=document.createElement('canvas');cv.width=W;cv.height=H_;const x=cv.getContext('2d'),c=new THREE.Color(farbe),l={};c.getHSL(l);c.setHSL(l.h,l.s*.85,Math.min(.46,l.l*.85));x.fillStyle='#'+c.getHexString();x.fillRect(0,0,W,H_);
  for(let i=0;i<22;i++)for(let j=0;j<8;j++){x.strokeStyle='rgba(20,10,6,.45)';x.lineWidth=1.6;x.beginPath();x.arc(52+i*10,j*8+(i%2)*4,5,-1.4,1.4);x.stroke();}
  x.fillStyle='#d9ae58';for(const a of[92,140,188])x.fillRect(a,0,7,H_);x.fillStyle=gold?'#f0c868':'#c79a4a';x.fillRect(0,0,52,H_);
  x.fillStyle='rgba(60,34,12,.6)';x.fillRect(48,0,4,H_);x.fillRect(0,0,7,H_);for(const y of[H_*.12,H_*.88]){x.fillStyle='#2a140a';x.beginPath();x.arc(26,y,4.5,0,7);x.fill();}
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return FAHNTEX[key]=t;}
