/* ===================== Karte: Provinzhauptstädte und Provinznamen (Erobern nach Epochen, Etappe 2) =====================
   Nur Anzeige. Nah: Ortsnamen; das Stadtschild der Provinzhauptstadt trägt ein Wappen mit Goldrand, die Reichshauptstadt ein großes mit Krone.
   Fern (ab KARTE_FERN): Provinznamen, von den Orten bleiben nur die Zeichen der Hauptstädte.
   Keine neuen Netze oder Texturen: reine HTML-Schilder, die Grenzen zeichnet der vorhandene Kartenshader (051). */
const KARTE_FERN=13;
const PMARK=[];   // je Ort: 0 nichts, 1 Provinzhauptstadt, 2 Reichshauptstadt
function provMarken(){const H=S?provHaupte():new Set(),R=new Set();
  if(S)for(const f of PLAYABLE){if(f==='horde'||!alive(f))continue;const c=capitalOf(f);if(c!=null)R.add(c);}
  PLAB.forEach((el,i)=>{const m=S?R.has(i)?2:H.has(i)?1:0:PROV_DEF[i].cap?2:0;if(PMARK[i]===m)return;PMARK[i]=m;el.classList.toggle('phs',m===1);el.classList.toggle('prc',m===2);if(m!==1)el.classList.remove('nur');});}
// Schilder für die Fernsicht, je Provinz mit bekannten Orten (ergänzt die Reichsnamen aus 060)
function provNamen(parts){for(const R of REGION_LIST){const ps=R.provs.filter(i=>isAct(i)&&isKnown(i));if(ps.length)parts.push({kind:'p',ps,text:R.name,f:null});}}
{const st=document.createElement('style');st.textContent=`
.rlabel.p{font-style:italic;text-transform:none;letter-spacing:.08em;font-weight:600;color:#f3ead3;text-shadow:0 1px 2px #000,0 0 5px rgba(0,0,0,.85)}
.plabel.phs i,.plabel.prc i{width:10px;height:12px;border-radius:2px 2px 6px 6px;box-shadow:0 0 0 1.5px #ecca6c,0 0 0 3px rgba(20,12,4,.75);margin:0 2px}
.plabel.prc{font-size:16px;font-weight:700;color:#ffe9b8}
.plabel.prc i{width:18px;height:21px;border-radius:3px 3px 10px 10px;box-shadow:0 0 0 2px #ffd978,0 0 0 4px rgba(20,12,4,.8),0 0 10px rgba(255,210,110,.55);display:grid;place-items:center;margin:0 4px}
.plabel.prc i::after{content:'♛';font-style:normal;font-size:12px;line-height:1;color:#fff6d8;text-shadow:0 0 2px #000,0 1px 2px #000}
.plabel.nur{font-size:0;gap:0}.plabel.nur .dst,.plabel.nur.pcan::after,.plabel.nur.phas::after{display:none}
`;document.head.appendChild(st);}
