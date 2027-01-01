/* Feldzeichen des Mittelalters (Epoche 2, 31.12.): vorher trugen alle Reiche Europas dasselbe dicke Kreuz.
   Grundfarbe bleibt die der Seite, nur das Zeichen nennt das Volk. Byzanz: Kreuz mit vier Feuerstählen (Münzen und Flaggen des 13. und 14. Jh.),
   Reich und Rom: Adler, Frankreich: Lilie, Normannen Siziliens: geschachtes Schrägband der Hauteville, Papst: Schlüssel, Nordleute: Rabe, Ungarn: Doppelkreuz. */
function maZeichen(kul,stamm,ep){const s=String(stamm||'');
  if(ep>=3){if(/^osman/.test(s))return'mond';if(/^(kastil|spanien|burgund)/.test(s))return'astkreuz';if(/^(habsburg|brandenburg)/.test(s))return'adler';if(/^(oesterreich|preuss|russland)/.test(s))return'adler';if(/^(england|grossbrit)/.test(s))return'kreuz';}   // Frühe Neuzeit: burgundisches Astkreuz der spanischen Truppen
 
  if(/^(ostrom|byzanz|rhomaeer)/.test(s))return'stahlkreuz';if(/^kirchenstaat/.test(s))return'schluessel';if(/^(rom|westrom|hrr|ostfranken)/.test(s))return'adler';if(/^frankreich/.test(s))return'lilie';
  if(/^(sizilien|nordleute)/.test(s))return'schach';if(/^(wikinger|daenemark|sveak|jarl)/.test(s))return'rabe';if(/^ungarn/.test(s))return'doppelkreuz';if(kul==='griechisch')return'stahlkreuz';
  return/latein|germanisch|britisch|keltisch|iberisch|kaukasisch|nordisch/.test(kul)?'tatzenkreuz':FAHNZEICHEN[kul]||'raute';}
/* wie spaetMalen: Bild ist verschoben, Mitte 0,0, Halbmesser r, Farbe gesetzt */
function maMalen(x,z,r){const pf=(f,...L)=>{x.beginPath();x.moveTo(L[0]*r,L[1]*r);for(let i=2;i<L.length;i+=2)x.lineTo(L[i]*r,L[i+1]*r);if(f)x.fill();else x.stroke();},spiegel=f=>{for(const s of[-1,1]){x.save();x.scale(s,1);f(s);x.restore();}};
  if(z==='tatzenkreuz'){for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2);pf(1,-.1,0,-.36,-1.08,.36,-1.08,.1,0);x.restore();}return true;}
  if(z==='stahlkreuz'){x.fillRect(-r*.1,-r*1.12,r*.2,r*2.24);x.fillRect(-r*1.35,-r*.1,r*2.7,r*.2);x.lineWidth=r*.11;for(const a of[-1,1])for(const b of[-1,1]){x.save();x.translate(a*r*.68,b*r*.6);x.scale(a,1);x.beginPath();x.moveTo(-r*.24,-r*.34);x.lineTo(-r*.24,r*.34);x.stroke();
      for(const c of[-1,1]){x.beginPath();x.arc(-r*.2,c*r*.17,r*.17,-Math.PI/2,Math.PI/2);x.stroke();}x.restore();}return true;}
  if(z==='adler'){spiegel(()=>{x.beginPath();x.moveTo(r*.08,-r*.42);x.quadraticCurveTo(r*.4,-r*.9,r*.82,-r*1.04);x.quadraticCurveTo(r*1.2,-r*.7,r*1.12,-r*.1);x.lineTo(r*.96,r*.34);x.lineTo(r*.86,-r*.02);x.lineTo(r*.74,r*.5);x.lineTo(r*.62,r*.06);x.lineTo(r*.48,r*.5);x.lineTo(r*.36,r*.06);x.lineTo(r*.1,r*.24);x.fill();pf(1,.05,.42,.42,.66,.52,.92,.3,.8,.2,.94,.05,.7);});
    x.beginPath();x.ellipse(0,0,r*.2,r*.56,0,0,7);x.fill();pf(1,-.1,.42,.1,.42,.26,1.12,0,1,-.26,1.12);x.beginPath();x.arc(0,-r*.66,r*.2,0,7);x.fill();pf(1,.08,-.84,.48,-.62,.1,-.54);return true;}
  if(z==='lilie'){x.beginPath();x.moveTo(0,-r*1.15);x.quadraticCurveTo(r*.42,-r*.5,r*.14,r*.2);x.lineTo(-r*.14,r*.2);x.quadraticCurveTo(-r*.42,-r*.5,0,-r*1.15);x.fill();
    spiegel(()=>{x.beginPath();x.moveTo(r*.16,r*.2);x.quadraticCurveTo(r*.3,-r*.62,r*.78,-r*.6);x.quadraticCurveTo(r*1.12,-r*.5,r*.98,-r*.04);x.quadraticCurveTo(r*.86,-r*.3,r*.68,-r*.22);x.quadraticCurveTo(r*.48,-r*.1,r*.44,r*.2);x.fill();pf(1,.1,.42,.5,.42,.4,.86,.24,.7,.1,.8);});x.fillRect(-r*.56,r*.22,r*1.12,r*.18);pf(1,-.13,.42,.13,.42,.1,.84,0,1.1,-.1,.84);return true;}
  if(z==='schach'){x.save();x.rotate(-.5);const n=9,q=r*.3;for(let i=0;i<n;i++)for(let j=0;j<3;j++)if((i+j)%2===0)x.fillRect((i-n/2)*q,(j-1.5)*q,q+.5,q+.5);x.lineWidth=r*.07;for(const s of[-1,1])pf(0,-1.35,s*.45,1.35,s*.45);x.restore();return true;}
  if(z==='schluessel'){x.lineWidth=r*.15;for(const s of[-1,1]){x.save();x.scale(s,1);x.rotate(.62);pf(0,0,-1,0,.62);x.beginPath();x.arc(0,r*.84,r*.24,0,7);x.stroke();x.fillRect(0,-r*1.05,r*.42,r*.4);x.save();x.globalCompositeOperation='destination-out';x.restore();x.restore();}return true;}
  if(z==='astkreuz'){x.save();x.rotate(Math.PI/4);for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2);x.fillRect(-r*.13,-r*1.25,r*.26,r*1.3);for(const[y,s]of[[-.95,1],[-.68,-1],[-.41,1]])pf(1,s*.1,y-.12,s*.4,y-.2,s*.34,y+.02,s*.1,y+.12);x.restore();}x.restore();return true;}
  if(z==='mond'){x.beginPath();x.arc(0,0,r*.95,.62,Math.PI*2-.62);x.arc(r*.3,0,r*.74,Math.PI*2-.86,.86,true);x.fill();return true;}
  if(z==='doppelkreuz'){x.fillRect(-r*.11,-r*1.12,r*.22,r*2.24);x.fillRect(-r*.5,-r*.78,r,r*.2);x.fillRect(-r*.8,-r*.26,r*1.6,r*.22);return true;}
  if(z==='rabe'){x.beginPath();x.moveTo(-r*1.15,-r*.02);x.quadraticCurveTo(-r*.75,-r*.42,-r*.42,-r*.2);x.quadraticCurveTo(-r*.1,-r*.95,r*.72,-r*1.02);x.quadraticCurveTo(r*.52,-r*.72,r*.7,-r*.62);x.quadraticCurveTo(r*.42,-r*.42,r*.56,-r*.26);x.lineTo(r*1.18,r*.3);x.lineTo(r*.96,r*.36);x.lineTo(r*1.02,r*.54);x.lineTo(r*.42,r*.34);x.quadraticCurveTo(-r*.2,r*.5,-r*.5,r*.14);x.quadraticCurveTo(-r*.7,-r*.02,-r*1.15,-r*.02);x.fill();x.lineWidth=r*.09;pf(0,-.06,.3,-.12,.8);pf(0,.18,.32,.2,.8);return true;}
  return false;}
/* Mauern in byzantinischer Bauweise: setzt die Kampagne (gel.wehrbau), auf der Testseite ?kultur=griechisch. Bild wie immer in WEHR (028) */
function byzBau(){return typeof GEL!=='undefined'&&GEL&&GEL.wehrbau==='byz'||OPT.standalone&&new URLSearchParams(location.search).get('kultur')==='griechisch'?'byz':null;}
