/* ===================== Karte: Provinzhauptstädte und Provinznamen (Erobern nach Epochen, Etappe 2) =====================
   Nur Anzeige. Nah: Ortsnamen; das Stadtschild der Provinzhauptstadt trägt ein Wappen mit Goldrand, die Reichshauptstadt ein großes mit Krone.
   Fern (ab KARTE_FERN): Provinznamen, von den Orten bleiben nur die Zeichen der Hauptstädte.
   Keine neuen Netze oder Texturen: reine HTML-Schilder, die Grenzen zeichnet der vorhandene Kartenshader (051). */
function provMarken(){try{eroFahnen();}catch(e){}const H=S?provHaupte():new Set(),R=new Set();
  if(S)for(const f of PLAYABLE){if(f==='horde'||!alive(f))continue;const c=capitalOf(f);if(c!=null)R.add(c);}
  PLAB.forEach((el,i)=>{const m=S?R.has(i)?2:H.has(i)?1:0:PROV_DEF[i].cap?2:0;if(PMARK[i]===m)return;PMARK[i]=m;el.classList.toggle('phs',m===1);el.classList.toggle('prc',m===2);if(m!==1)el.classList.remove('nur');});}
// Schilder für die Fernsicht, je Provinz mit bekannten Orten (ergänzt die Reichsnamen aus 060)
function provNamen(parts){for(const R of REGION_LIST){const ps=R.provs.filter(i=>isAct(i)&&isKnown(i));if(ps.length)parts.push({kind:'p',ps,text:R.name,f:null});}}
/* Fernsicht entzerren: Provinznamen weichen Reichsnamen, Hauptstadtschildern und einander aus (nach oben oder unten), sonst bleiben sie weg.
   Ein Schild ist eine Kette von Punkten entlang der Schrift; l.aus merkt sich die Lage, damit beim Ziehen der Karte nichts springt. */
function rlPunkte(q,dy){const n=Math.max(2,Math.ceil(q.w/(q.fs*1.1))),c=Math.cos(q.an),s=Math.sin(q.an),P=[];for(let i=0;i<=n;i++){const t=(i/n-.5)*q.w;P.push(q.cx+t*c,q.cy+dy+t*s);}return{P,r:q.fs*.62,x0:q.cx-q.w/2-q.fs,x1:q.cx+q.w/2+q.fs};}
function rlTrifft(a,b){if(a.x1<b.x0||b.x1<a.x0)return false;const r=(a.r+b.r)**2;for(let i=0;i<a.P.length;i+=2)for(let j=0;j<b.P.length;j+=2)if((a.P[i]-b.P[j])**2+(a.P[i+1]-b.P[j+1])**2<r)return true;return false;}
function rlFrei(NP,FEST){PMARK.forEach((m,i)=>{if(m!==2||!isAct(i)||!isKnown(i)||PCENTER[i].th!==CAM.th)return;const c=CAP[i];RLV1.set(c.x,c.hd+.75,c.z).project(camera);if(RLV1.z>1||Math.abs(RLV1.x)>1.2||Math.abs(RLV1.y)>1.2)return;
    FEST.push(rlPunkte({cx:(RLV1.x+1)/2*innerWidth,cy:(1-RLV1.y)/2*innerHeight-10,an:0,fs:16,w:46+PROV_DEF[i].name.length*10},0));});
  for(const q of NP){let ok=null;for(const k of[q.l.aus||0,0,-1.6,1.6,-2.6,2.6,-3.8,3.8]){const p=rlPunkte(q,k*q.fs);if(!FEST.some(f=>rlTrifft(p,f))){ok=k;FEST.push(p);break;}}
    if(ok==null){q.l.el.style.visibility='hidden';continue;}q.l.aus=ok;if(ok)q.l.el.style.transform=`translate(${q.cx.toFixed(1)}px,${(q.cy+ok*q.fs).toFixed(1)}px) translate(-50%,-50%) rotate(${q.an.toFixed(3)}rad)`;}}
{const st=document.createElement('style');st.textContent=`
.rlabel.p{font-style:italic;text-transform:none;letter-spacing:.08em;font-weight:600;color:#f3ead3;text-shadow:0 1px 2px #000,0 0 5px rgba(0,0,0,.85)}
.plabel.phs i,.plabel.prc i{width:10px;height:12px;border-radius:2px 2px 6px 6px;box-shadow:0 0 0 1.5px #ecca6c,0 0 0 3px rgba(20,12,4,.75);margin:0 2px}
.plabel.prc{font-size:16px;font-weight:700;color:#ffe9b8}
.plabel.prc i{width:18px;height:21px;border-radius:3px 3px 10px 10px;box-shadow:0 0 0 2px #ffd978,0 0 0 4px rgba(20,12,4,.8),0 0 10px rgba(255,210,110,.55);display:grid;place-items:center;margin:0 4px}
.plabel.prc i::after{content:'♛';font-style:normal;font-size:12px;line-height:1;color:#fff6d8;text-shadow:0 0 2px #000,0 1px 2px #000}
.plabel.nur{font-size:0;gap:0}.plabel.nur .dst,.plabel.nur.pcan::after,.plabel.nur.phas::after{display:none}
`;document.head.appendChild(st);}
