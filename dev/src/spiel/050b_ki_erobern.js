/* ===================== KI: Erobern nach Provinzen (Etappe 3, Teil D) =====================
   Kleine Zuschläge in aiFaction, aiDiplomacy und kiFrieden, jeder einzeln abschaltbar und messbar (dev/tests/erobern_mess.js, KI='{…}').
   Wirkt nur mit der neuen Regel (eroAn). Gegen den Spieler bleiben Schonfrist, Übermacht und Verlustgrenze unverändert. */
const KI_ERO={ziel:1,wehr:1};
const kiE=k=>eroAn()?KI_ERO[k]||0:0;
// Wert eines Angriffsziels: Provinzhauptstädte zählen, was mitfällt; Befreiung lohnt am meisten
function kiZiel(f,ti){if(!kiE('ziel'))return 0;const o=S.prov[ti].owner;if(o==='frei'){const r=PROV_DEF[ti].reg;return ep()>=2&&eroHaupt(r)===ti?.3:0;}const X=eroPlan(ti,f);if(!X)return 0;
  let v=0;if(X.frei.length)v+=.5+.25*X.frei.length;if(X.haupt)v+=.25+.3*X.mit.length+.12*X.halt.length+.06*X.markt.length;const z=(S.dip[dkey(f,o)]||{}).zg;if(z&&z[f]&&z[f].pi===ti)v+=.3;return Math.min(1.6,v);}
// Eigene belagerte Provinzhauptstädte: dorthin rücken freie Heere, wenn sie den Belagerer schlagen können
function kiNot(f){return kiE('wehr')?eroDrohung(f).map(d=>d.ti):[];}
