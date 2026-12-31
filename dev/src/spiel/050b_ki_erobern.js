/* ===================== KI: Erobern nach Provinzen (Etappe 3, Teil D) =====================
   Kleine Zuschläge in aiFaction, aiDiplomacy und kiFrieden, jeder einzeln abschaltbar und messbar (dev/tests/erobern_mess.js, KI='{…}').
   Wirkt nur mit der neuen Regel (eroAn). Gegen den Spieler bleiben Schonfrist, Übermacht und Verlustgrenze unverändert. */
// Befund (31.12., Messläufe): 35 bis 54 % der Heere der fünf größten Reiche standen fern jedes Feindes. Kriege durch Bündnisse ohne gemeinsame Grenze
// belegten die zwei erlaubten Kriege, Heere rückten nur einen Ort je Runde, und nach zwei eroberten Orten war der Sieger schon friedensbereit.
//   ziel  Provinzhauptstädte und Befreiung bevorzugen · wehr  eigene belagerte Hauptstädte entsetzen
//   front so viele Kriege mit Nachbarn (Bündniskriege in der Ferne zählen nicht mit) · zug  Heere im Hinterland rücken bis zu so viele Orte je Runde vor, zur Kriegsfront
//   satt  Orte, die ein Sieger gewinnen will, bevor er von sich aus Frieden sucht (0 = wie früher zwei) · koal  Schwelle der Koalition gegen Computerreiche (0 = wie gegen dich)
//   stark Zuschlag zur Kriegslust der Großmächte gegen deutlich schwächere Nachbarn
// Zweiter Befund: Das größte Reich hatte 5 bis 6 Heere, obwohl 14 bis 22 erlaubt waren. Das Geld ging jede Runde zuerst in Bauten (Osmanen, Frühe Neuzeit:
// 1100 bis 1900 Gold übrig je Runde, danach nur zwei neue Einheiten). Ein Reich mit 60 Orten war im Feld kaum stärker als eines mit 20.
//   heer  Anteil des Goldes, den eine Großmacht im Krieg für Truppen zurücklegt, bevor sie baut · frei  so viele freie Orte mehr je 10 Runden darf sie nehmen
//   verw  Verwaltungsgrenze je Epoche höher, gilt für alle, auch für dich (Provinzen folgen ihren Hauptstädten) · macht  so viele Großmächte gibt es
// Dritter Befund: Mit fünffacher Übermacht standen 38 bis 44 % der Heere weiter still. Kriege ohne gemeinsame Grenze liefen endlos, hielten die
// Kriegsmüdigkeit hoch und sperrten damit neue Kriege; besiegte Kleinreiche wurden Vasallen und blieben es.
//   fern  Aussicht je Runde, dass zwei Computerreiche einen Krieg ohne gemeinsame Grenze nach sechs Runden begraben · vasall  Großmächte gliedern kleine Vasallen eher ein
//   mut   Entschlusskraft der Großmächte gegen deutlich schwächere Nachbarn (Faktor)
// Vierter Befund: Die Verlierer baten ab der vierten Kriegsrunde jede Runde um Frieden, und der Sieger nahm fast immer an (Kriege dauerten im Median 8 bis 10 Runden).
//   hart  Aussicht je Runde, dass eine Großmacht einem deutlich schwächeren Nachbarn den Frieden verweigert · muede  Kriegsmüdigkeit, bis zu der sie noch neue Kriege beginnt (sonst 50)
// Fünfter Befund: Mehr Angriff brachte mehr Eroberungen und ebenso viele Verluste (Napoleon: 154 gewonnen, 108 verloren je Partie). Sechs Heere decken keine 70 Orte.
//   halt  so viel besser verteidigt eine Großmacht ihre Orte gegen andere Computerreiche (Wachen an der Grenze). Gegen dich gilt es nicht
// Gemessen und wieder ausgebaut: mehr als sechs Einheiten je Runde ausheben (keine Wirkung)
const KI_ERO={halt:.6,druck:0,ziel:1,wehr:1,front:3,zug:2,satt:4,koal:45,stark:.4,heer:.5,frei:2,verw:6,macht:4,fern:.35,vasall:.1,mut:3,hart:.6,muede:65};
const kiE=k=>eroAn()?KI_ERO[k]||0:0;
// Wert eines Angriffsziels: Provinzhauptstädte zählen, was mitfällt; Befreiung lohnt am meisten
function kiZiel(f,ti){if(!kiE('ziel'))return 0;const o=S.prov[ti].owner;if(o==='frei'){const r=PROV_DEF[ti].reg;return ep()>=2&&eroHaupt(r)===ti?.3:0;}const X=eroPlan(ti,f);if(!X)return 0;
  let v=0;if(X.frei.length)v+=.5+.25*X.frei.length;if(X.haupt)v+=.25+.3*X.mit.length+.12*X.halt.length+.06*X.markt.length;const z=(S.dip[dkey(f,o)]||{}).zg;if(z&&z[f]&&z[f].pi===ti)v+=.3;return Math.min(1.6,v);}
// Eigene belagerte Provinzhauptstädte: dorthin rücken freie Heere, wenn sie den Belagerer schlagen können
function kiNot(f){return kiE('wehr')?eroDrohung(f).map(d=>d.ti):[];}
// Kriege, die einen neuen Krieg ausschließen. Gegen dich zählt jeder Krieg wie bisher
function kiKriegFrei(f,wars){if(wars.length<2)return true;const n=kiE('front');return n>0&&wars.filter(x=>sharesBorder(f,x)).length<n;}
// Großmächte: die größten Computerreiche der Welt ab acht Orten, je Runde einmal bestimmt
let KI_M={t:-1,s:null,m:new Set()};
function kiGross(f){if(KI_M.t!==S.turn||KI_M.s!==S.prov){const L=PLAYABLE.filter(x=>x!=='horde'&&!isHumanP(x)&&alive(x)).map(x=>[x,provsOf(x).length]).filter(x=>x[1]>=8).sort((a,b)=>b[1]-a[1]).slice(0,kiE('macht'));KI_M={t:S.turn,s:S.prov,m:new Set(L.map(x=>x[0]))};}return KI_M.m.has(f);}
function kiLust(f,e){const k=kiE('stark');return k&&!isHumanP(e)&&kiGross(f)&&provsOf(e).length<provsOf(f).length*.6&&warPower(f)>=warPower(e)*1.5?k:0;}
function kiSatt(f,e,won){const n=kiE('satt');return won>=(n&&!isHumanP(e)&&kiGross(f)?n:2);}
const kiEinh=f=>S.armies.reduce((s,a)=>s+(a.f===f?a.units.length:0),0);
function kiRuecklage(f){const k=kiE('heer');return k&&kiGross(f)&&kiEinh(f)<6+provsOf(f).length*1.8&&rivals(f).some(x=>x!=='horde'&&atWar(f,x)&&sharesBorder(f,x))?S.fac[f].gold*k:0;}
function kiHart(f,e){const k=kiE('hart');if(!k||isHumanP(f)||isHumanP(e))return false;const W=kiLust(f,e)?f:kiLust(e,f)?e:null;return!!W&&wwOf(W)<kiE('muede')&&Math.random()<k;}
//   druck  so viel leichter nimmt eine Großmacht Orte deutlich kleinerer Computerreiche (Belagerungszug, Nachschub). Gegen dich und unter Großmächten gilt es nicht
const kiHalt=(pi,att)=>{const o=S.prov[pi].owner;if(!att||att==='horde'||isHumanP(att)||o===att||isHumanP(o))return 1;if(kiE('halt')&&kiGross(o)&&!kiGross(att))return 1+kiE('halt');return kiE('druck')&&kiGross(att)&&!kiGross(o)?1/(1+kiE('druck')):1;};
const kiMuede=f=>kiE('muede')&&kiGross(f)?kiE('muede'):50;
const kiFern=(f,e,d)=>!isHumanP(f)&&!isHumanP(e)&&d.warT>=6&&Math.random()<kiE('fern')&&!sharesBorder(f,e);
const eroVerw=()=>eroAn()?KI_ERO.verw*ep():0;
