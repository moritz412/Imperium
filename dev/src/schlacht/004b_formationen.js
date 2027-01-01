/* ====================================================================================================
   Formationen mit Wirkung (28.12., Moritz: „Die ganzen Formationen sollen natürlich auch Effekte und Werte haben“). Konzept und Quellen: dev/docs/formationen_werte.md
   ALLE Werte stehen in dieser Tabelle. FORM_EPOCHEN trennt nur noch das Verhalten: davor (Antike, Völkerwanderung) dauert ein Wechsel und geht nicht im Nahkampf, danach schaltet der Knopf sofort wie bisher.
   Übliche Ordnung ab dem Mittelalter: formSpaet. *_alt sind die bisherigen Knopf-Wirkungen für Truppen ohne eigenen Eintrag.
   vorn / flanke (Seite und Rücken) einer Truppe IN dieser Ordnung: def Abwehr · atk Angriff gegen einen Gegner dort · dmg erlittener Schaden je Treffer · ross Wucht eines Reiteransturms von dort ·
   halt Chance, den Ansturm mit den Speeren zu brechen · reiter Angriff feindlicher Reiter im Nahkampf von vorn · moral Moralverlust bei Flankenangriff · hinten zusätzlich im Rücken · rueck weiterer Abwehrfaktor bei Hieben in den Rücken · schock Moralverlust durch einen Reiteransturm von dort
   ritt Ansturmfaktor eines Reiterkeils gegen dünne (bis 3 Glieder), mittlere, tiefe (ab 5) Linie
   zone: Front und Flanke nach der Lage zum Block (auch Umfassende zählen) · starr: Flanke ohne Schildreihe, nur noch parade-Anteil der Parade, kein eigenes Umfassen · dreh Drehtempo · fern Schaden durch Geschosse ·
   schild zusätzliche Schildchance gegen Geschosse von vorn · tempo · steht kein Laufen · eben Anteil, um den Hang und Wald die Vorteile nehmen · ziel Gewicht für feindliche Schützen (KI; kleiner = lieber)
   ==================================================================================================== */
const FORM_EPOCHEN=2,FORM_WECHSEL={schildwall:4,keil:4,schildkroete:5};   // Sekunden je Wechsel
const FORM_HANG={ab:.05,steil:8,starr:.3};   // Unebenheit: ab dieser Neigung, wie schnell sie wirkt, Abwehrverlust der starren Phalanx
const FORM={
  // Polybios XVIII 28–32: vorn unwiderstehlich, solange geschlossen und auf ebenem Boden; die hinteren Glieder können sich nicht umdrehen; schräge Sarissen fangen einen Teil der Geschosse.
  sar:{n:'Sarissen-Phalanx',vorn:{def:1.4,atk:1.35,dmg:.75,ross:.25,halt:.95,reiter:.6},flanke:{def:.7,atk:.45,dmg:1.15,ross:1,schock:.4,moral:.7,hinten:1.6},rueck:.72,zone:true,starr:true,parade:.4,dreh:.25,fern:.8,schild:0,tempo:.95,eben:1,ziel:.9,
    stark:'Fußvolk und Reiter von vorn',schwach:'Flanke und Rücken, Geschosse, Hang und Wald'},
  // Hopliten: großer Rundschild (Thuk. V 71); Lechaion 390 v. Chr. (Xenophon, Hell. IV 5): Peltasten, die man nicht einholt, reiben eine Abteilung auf.
  hoplit:{n:'Hopliten-Schildwall',vorn:{def:1.15,atk:1,dmg:.9,ross:.5,halt:.8,reiter:.8},flanke:{def:.6,atk:.6,dmg:1.3,ross:1.25,moral:1.2,hinten:1.3},rueck:.8,zone:true,starr:false,dreh:.4,fern:1,schild:.15,tempo:.88,eben:.5,ziel:1.1,
    stark:'Fußvolk und Reiter von vorn',schwach:'Umfassen, Plänkler auf Abstand'},
  // derselbe mit „Schildwall“ geschlossen
  hoplit_wall:{n:'Geschlossener Schildwall',vorn:{def:1.3,atk:.95,dmg:.9,ross:.4,halt:.85,reiter:.8},flanke:{def:.65,atk:.65,dmg:1.25,ross:1.05,moral:1.2},zone:true,starr:false,dreh:.3,fern:.8,schild:.25,tempo:.85,steht:true,eben:.5,ziel:1.3,
    stark:'Ansturm und Pfeile von vorn',schwach:'Umfassen, langer Beschuss'},
  // Schildwall der Kelten und Germanen (Caesar, BG I 24–25 und I 52)
  wand:{n:'Schildwall',vorn:{def:1.2,atk:.95,dmg:.95,ross:.5,reiter:.9},flanke:{def:.9,atk:.9,dmg:1.05,ross:1.1,moral:1.2},zone:true,dreh:.5,fern:.8,schild:.25,tempo:1,steht:true,ziel:1.3,
    stark:'Ansturm und Pfeile von vorn',schwach:'Umfassen, langer Beschuss'},
  // Freier Kampf: wuchtiger Ansturm, die freien Männer drängen an die Flanken (Kelten allgemein, wahrscheinlich)
  frei:{n:'Freier Kampf',ansturm:1.15,umfass:1.15,gegenFront:.93,ziel:1,stark:'offene Flanken, Ansturm',schwach:'geschlossene Front, langer Kampf'},
  // Keil zu Fuß (Tacitus, Germania 6) und zu Pferd
  keil:{n:'Keil',vorn:{def:.85,atk:1,ross:1.18},flanke:{def:.8,atk:.9,dmg:1.1,ross:1.2},zone:true,duenn:1.25,tief:.85,bruch:12,ritt:[1.45,1.25,1.05],ziel:1,stark:'dünne Linien und Schildwall',schwach:'tiefe Linien, Speere, Umfassen'},
  // Schildkröte (Cassius Dio XLIX 30): gegen Pfeile, nicht für den Nahkampf
  kroete:{n:'Schildkröte',vorn:{def:.75,atk:.8,ross:1.4},flanke:{def:.75,atk:.8,ross:1.4},fern:.25,tempo:.4,steht:true,ziel:1.6,stark:'Pfeile und Wurfspeere',schwach:'Nahkampf, Reiter, Geschütze'},
  // Ring (orbis), wenn eingekreist (017c): keine Flanke, dichtes Ziel
  ring:{n:'Ring',fern:1.25,ziel:.7,stark:'Umfassen (keine Flanke)',schwach:'Beschuss, langer Kampf'},
  // ---------- Mittelalter, Frühe Neuzeit, Napoleon ----------
  // tiefer Pikenhaufen: kann nach allen Seiten Front machen (ohne zone), aber dicht gedrängt ein Ziel (Bicocca 1522)
  gewalt:{n:'Pikenhaufen',vorn:{def:1.15,atk:1.1,dmg:.9,ross:.4,halt:.9,reiter:.7},flanke:{def:.9,atk:.9},fern:1.2,stark:'Reiter und Fußvolk von vorn',schwach:'Pfeile und Kugeln'},
  speer:{n:'Speerlinie',vorn:{def:1.05,ross:.75,halt:.8},flanke:{def:.9,moral:1.1},zone:true,fern:1.1,stark:'Reiter von vorn',schwach:'Flanke, Beschuss'},
  // „Schildwall“ der Speere ab dem Mittelalter: Schiltron (Falkirk 1298: hielt die Reiter, fiel den Bogen zum Opfer)
  speerwall:{n:'Speerwall',vorn:{def:1.2,dmg:.9,ross:.35,halt:.95,reiter:.8},flanke:{def:.8,ross:1.1,moral:1.1},zone:true,dreh:.4,fern:1.25,tempo:.8,steht:true,stark:'Reiter von vorn',schwach:'Pfeile und Kugeln, Umfassen'},
  haie:{n:'Ritter en haie',ansturm:1.12,vorn:{def:.92},flanke:{def:.9},stark:'Fußvolk ohne Speere im Ansturm',schwach:'Speere von vorn, langer Nahkampf'},
  rkeil:{n:'Reiterkeil',vorn:{def:.85,ross:1/.85},flanke:{def:.85,ross:1/.85},ritt:[1.45,1.25,1.05],stark:'dünne Linien',schwach:'tiefe Linien, Speere'},
  schwarm:{n:'Offener Schwarm',vorn:{def:.85,ross:1.2},flanke:{def:.85,ross:1.2},fern:.75,stark:'Pfeile und Kugeln',schwach:'Nahkampf, Reiteransturm'},
  // Feuerlinie: dünnes Ziel, aber empfindliche Flanken
  linie:{n:'Feuerlinie',vorn:{def:1},flanke:{def:.85,atk:.85,dmg:1.05,ross:1.25,moral:1.15},fern:.85,stark:'Beschuss (dünnes Ziel)',schwach:'Flanke, Rücken, Reiter von der Seite'},
  kolonne:{n:'Angriffskolonne',ansturm:1.15,vorn:{def:1.05},flanke:{def:.9},fern:1.3,stark:'Sturm mit dem Bajonett',schwach:'Feuer'},
  plaenkler:{n:'Plänklerkette',vorn:{def:.8,ross:1.6},flanke:{def:.8,ross:1.6},fern:.5,stark:'Beschuss',schwach:'Reiter, Nahkampf'},
  attacke:{n:'Attacke mit blankem Säbel',ansturm:1.12,vorn:{def:.95},flanke:{def:.9},stark:'Schützen und offene Reihen',schwach:'Speere von vorn, langer Nahkampf'},
  // --- bisherige Knopf-Wirkung ab dem Mittelalter (Truppen ohne eigenen Eintrag) ---
  wand_alt:{vorn:{def:1.2,ross:.5},tempo:1,steht:true},
  keil_alt:{vorn:{def:.85,ross:1/.85},flanke:{def:.85,ross:1/.85}},
  kroete_alt:{vorn:{atk:.8},flanke:{atk:.8},fern:.25,tempo:.4,steht:true},
};
const FORM_LEER={};
/* übliche Ordnung einer Einheit (ohne Knopf) */
const FORM_HAIE=/^(M1_panzerreiter|M2_ritter|M2_templer|M2_plattenreiter|M3_kataphrakt)$/,FORM_SAEBEL=/^(N1_reiter|N1_fluegelhusar|N2_reiter|N2_kuerass|N2_husar|N2_graureiter)$/;
function formSpaet(K,r){
  const p=r.paket||K.pakId,ep=r.epoche|0;if(K.ele||K.art||K.wagen)return'';
  if(K.reit)return K.fern?'schwarm':FORM_HAIE.test(p)?'haie':ep>2&&FORM_SAEBEL.test(p)?'attacke':'';
  if(K.sar)return'gewalt';
  if(p==='N2_jaeger'||p==='N2_guerilla')return'plaenkler';
  if(p==='N2_grenadier')return'kolonne';
  if(PULVER_PAK[p])return'linie';
  return K.speer&&ep<4&&!/^U1_/.test(p)?'speer':'';   // Amerika: Einzelkampf, keine Ordnung (gemessen: ein Bonus machte es zu stark)
}
const formGrund=(K,r,gat)=>(r.epoche|0)>=FORM_EPOCHEN?formSpaet(K,r):K.reit||K.ele||K.art?'':K.sar?'sar':gat==='hoplit'?'hoplit':gat==='wild'&&!K.fern?'frei':'';
const formName=u=>u.fa==='karree'?'karree':u.fa==='schildkroete'?(u.ant?'kroete':'kroete_alt'):u.fa==='keil'?(u.ant&&!u.reit?'keil':u.reit&&u.ein.epoche===2?'rkeil':'keil_alt'):u.fa==='schildwall'?(!u.ant?(u.def.speer?'speerwall':'wand_alt'):u.fo==='sar'?'sar':u.fo==='hoplit'?'hoplit_wall':'wand'):u.qU===u.i?'ring':u.fo;
const formW=u=>FORM[formName(u)]||FORM_LEER;
/* Keil zu Fuß beim Zusammenprall: eine dünne Linie oder ein Schildwall bricht in der Mitte auf, an tiefen Reihen und Speeren bleibt er stecken */
function formBruch(u,F){
  const T=formW(u);if(!T.bruch||u.reit||!F.linie)return;
  if(F.def.speer&&F.fa!=='schildwall'||F.tief>=5){u.morale-=T.bruch/3;return;}
  if(F.tief>3&&F.fa!=='schildwall')return;
  F.morale-=T.bruch*frisch(F);F.lochT=Math.max(F.lochT||0,7*ZK);F.lochS=2;zaehler.durchbruch=(zaehler.durchbruch||0)+1;
}
/* Lage eines Punktes zum Block der Einheit: 0 vorn · 1 Seite · 2 Rücken */
function formZone(x,z,u){
  const dx=x-u.mx,dz=z-u.mz,s=Math.sin(u.f),c=Math.cos(u.f),vor=dx*s+dz*c,quer=Math.abs(dx*c-dz*s),b=u.br*u.abx*u.fk*.5+.6,t=Math.min(u.tief,Math.ceil(u.strength/u.br))*u.abz*u.fk*.5;
  if(vor<-t-.3&&quer<=b)return 2;
  if(quer>b&&vor<t-1)return 1;   // erst wer hinter der vordersten Reihe steht; breitere Gegner vorn bleiben „vorn“
  return vor<0?1:0;
}
/* Wert der Seite (vorn/flanke) mit Gelände: Vorteile schrumpfen am Hang und im Wald */
const formK=(u,T,z,k)=>{const q=z?T.flanke:T.vorn;if(!q)return 1;let v=q[k];if(v==null)return 1;if(!T.eben||z)return v;if(k==='ross'?v<1:v>1!==(k==='dmg'))v=1+(v-1)*u.eben;return T.starr&&k==='def'?v*(1-(1-u.eben)*FORM_HANG.starr):v;};   // die starre Phalanx gerät am Hang in Unordnung
const formFlankMut=u=>{const q=formW(u).flanke;return q?(q.moral||1)*(u.flank>1.6&&q.hinten||1):1;};
function formStand(u){const T=formW(u);u.faV=T.tempo||1;u.faNoRun=!!T.steht;if(u.faNoRun){u.run=false;u.runT=0;}}
function formTick(u,dt){
  vkTick(u);const T=formW(u);
  if(T.eben){grad(u.cx,u.cz);u.eben=1-T.eben*Math.min(1,Math.max(0,Math.min(1,(Math.hypot(_gx,_gz)-FORM_HANG.ab)*FORM_HANG.steil))+Math.min(1,WF(u.cx,u.cz)*1.2));}else u.eben=1;
  if(u.faT>0){
    if(u.engaged&&u.faZ||u.state==='flieht'||gone(u)){u.faT=0;formStand(u);if(!u.side&&!gone(u)&&u.state!=='flieht')hinweis(u.name+': Im Nahkampf lässt sich die Ordnung nicht wechseln.');}   // ein begonnenes Auflösen läuft zu Ende, sonst säße die Truppe in der Ordnung fest
    else if((u.faT-=dt)<=0){u.faT=0;u.fa=u.faZ;formStand(u);faehigFk(u);}
  }
}
/* Überrumpelt (28.12., Moritz: „Flanke und Rücken müssen klar spürbar sein“). Ursache vorher: jede Linie drehte sich vor und nach dem Kontakt in wenigen Sekunden zum Angreifer, die Flanke erlosch.
   wende: so nah (m) dreht eine stehende Truppe nicht mehr von selbst, wenn vor ihr (vorn, m) schon ein Gegner steht · frei: dasselbe ohne Gegner vorn (Befehl „Drehen“ geht immer) · seite/ruecken: Kampfwert, solange sie so gefasst bleibt · mutS/mutR: Moralschock beim Erkennen ·
   loese: Sekunden ohne Nahkampf, bis sie sich neu geordnet hat. Ausgenommen: lockere Truppen, Elefanten, Geschütze, Stürme auf Städte. */
const FORM_UMF={wende:45,frei:16,vorn:70,seite:.8,ruecken:.75,mutS:7,mutR:9,loese:6};
const formLose=u=>u.leicht||u.fo==='plaenkler'||u.fo==='schwarm'||u.ele||!!u.art;
const formHaelt=(u,df)=>!WA&&!formLose(u)&&Math.abs(df)>.6&&u.blD<(formGebunden(u)?FORM_UMF.wende:FORM_UMF.frei);
/* Steht vor der Front ein Gegner? Nur dann hält die Truppe sie; sonst wendet sie sich dem einzigen Angreifer zu, solange Zeit bleibt (kein ständiges Nachdrehen von Hand) */
function formGebunden(u){for(const v of U)if(v.side!==u.side&&!gone(v)&&v.state!=='flieht'&&v.state!=='wartet'&&!v.vers){const x=v.cx-u.cx,z=v.cz-u.cz;if(x*x+z*z<FORM_UMF.vorn*FORM_UMF.vorn&&Math.abs(wrap(Math.atan2(x,z)-u.f))<1.05)return true;}return false;}
function formFlanke(u,dt){   // nach dem Bestimmen von u.flank
  if(WA||u.state==='flieht'||formLose(u)){u.umf=0;u.umfK=1;return;}
  if(!u.engaged){if(u.umf&&(u.umfT+=dt)>FORM_UMF.loese){u.umf=0;u.umfK=1;}return;}
  u.umfT=0;
  if(u.flank>1&&u.flank>(u.umf||1)){const r=u.flank>1.6;u.morale-=((r?FORM_UMF.mutR:FORM_UMF.mutS)-(u.umf?FORM_UMF.mutS:0))*(u.reit?r?1.8:2.8:1);u.umf=u.flank;u.umfK=r?FORM_UMF.ruecken:FORM_UMF.seite;}
}
/* Geschoss von der Seite oder von hinten erschüttert stärker */
function formBeschuss(u,F,x,z){const w=Math.abs(wrap(Math.atan2(x-u.mx,z-u.mz)-u.f));return(F.moral||0)*(w>2.35?2:w>1.05?1.5:1)+(w>1.05&&!WA&&!formLose(u)?(w>2.35?.5:.3):0);}
/* Reiterstoß im ganzen Gefecht: der Keil reißt eine dünne Linie auf und bleibt in einer tiefen stecken; Ritter en haie überreiten Reiter und Lockere. Höchstens alle 20 s je Truppe. */
const FORM_STOSS={duenn:14,tief:10,haie:14,pause:20};
function formStoss(a,d){
  if(WA||!a.reit||a.ele||d.state==='flieht'||a.stossT>schlachtZ)return;
  if(a.fa==='keil'){
    if(d.reit)return;
    if(d.tief<=3){d.morale-=FORM_STOSS.duenn;d.lochT=Math.max(d.lochT||0,7*ZK);d.lochS=2;}else if(d.tief>=5)a.morale-=FORM_STOSS.tief;else return;
  }else if(a.fo==='haie'&&(d.reit&&d.fo!=='haie'&&d.fo!=='attacke'||formLose(d)||d.fern))d.morale-=FORM_STOSS.haie;else return;   // tief gestaffelte Reiter mit Pistolen lösten die dünne Ritterlinie im 16. Jh. ab, sie erschrecken vor ihr nicht
  a.stossT=schlachtZ+FORM_STOSS.pause*ZK;
}
/* erster Flankentreffer auf eine Phalanx: ein kurzer Hinweis (im Hauptspiel abschaltbar wie alle Hinweise) */
let formGesagt=false;
function formFlankeSagen(u){
  if(formGesagt||REG||u.fo!=='sar'&&u.fo!=='hoplit')return;formGesagt=true;
  if(OPT.tipp&&OPT.tipp('flanke',u))return;
  if(!OPT.onEnde)hinweis(u.side===0?u.name+' wird in der Flanke getroffen – dort ist die Phalanx schwach.':'Flanke! Die feindliche Phalanx ist dort schwach.');
}
