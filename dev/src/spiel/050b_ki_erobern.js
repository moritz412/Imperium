/* ===================== KI: Erobern nach Provinzen (Etappe 3, Teil D) =====================
   Kleine Zuschläge in aiFaction, aiDiplomacy und kiFrieden, jeder einzeln abschaltbar und messbar (dev/tests/erobern_mess.js, KI='{…}').
   Wirkt nur mit der neuen Regel (eroAn). Gegen den Spieler bleiben Schonfrist, Übermacht und Verlustgrenze unverändert. */
// Befund (31.12., Messläufe): 35 bis 54 % der Heere der fünf größten Reiche standen fern jedes Feindes. Kriege durch Bündnisse ohne gemeinsame Grenze
// belegten die zwei erlaubten Kriege, Heere rückten nur einen Ort je Runde, und nach zwei eroberten Orten war der Sieger schon friedensbereit.
//   ziel  Provinzhauptstädte und Befreiung bevorzugen · wehr  eigene belagerte Hauptstädte entsetzen
//   front so viele Kriege mit Nachbarn (Bündniskriege in der Ferne zählen nicht mit) · zug  Heere im Hinterland rücken bis zu so viele Orte je Runde vor, zur Kriegsfront
//   satt  Orte, die ein Sieger gewinnen will, bevor er von sich aus Frieden sucht (0 = wie früher zwei) · koal  Schwelle der Koalition gegen Computerreiche (0 = wie gegen dich)
//   stark Zuschlag zur Kriegslust gegen deutlich schwächere Nachbarn, nur für große Reiche
const KI_ERO={ziel:1,wehr:1,front:2,zug:2,satt:4,koal:45,stark:.4};
const kiE=k=>eroAn()?KI_ERO[k]||0:0;
// Wert eines Angriffsziels: Provinzhauptstädte zählen, was mitfällt; Befreiung lohnt am meisten
function kiZiel(f,ti){if(!kiE('ziel'))return 0;const o=S.prov[ti].owner;if(o==='frei'){const r=PROV_DEF[ti].reg;return ep()>=2&&eroHaupt(r)===ti?.3:0;}const X=eroPlan(ti,f);if(!X)return 0;
  let v=0;if(X.frei.length)v+=.5+.25*X.frei.length;if(X.haupt)v+=.25+.3*X.mit.length+.12*X.halt.length+.06*X.markt.length;const z=(S.dip[dkey(f,o)]||{}).zg;if(z&&z[f]&&z[f].pi===ti)v+=.3;return Math.min(1.6,v);}
// Eigene belagerte Provinzhauptstädte: dorthin rücken freie Heere, wenn sie den Belagerer schlagen können
function kiNot(f){return kiE('wehr')?eroDrohung(f).map(d=>d.ti):[];}
// Kriege, die einen neuen Krieg ausschließen. Gegen dich zählt jeder Krieg wie bisher
function kiKriegFrei(f,wars){if(wars.length<2)return true;const n=kiE('front');return n>0&&wars.filter(x=>sharesBorder(f,x)).length<n;}
const kiGross=f=>provsOf(f).length>=Math.max(8,activeCount()*.05);
function kiLust(f,e){const k=kiE('stark');return k&&!isHumanP(e)&&kiGross(f)&&provsOf(e).length<provsOf(f).length*.6&&warPower(f)>=warPower(e)*1.5?k:0;}
function kiSatt(f,e,won){const n=kiE('satt');return won>=(n&&!isHumanP(e)&&kiGross(f)?n:2);}
