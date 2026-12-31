/* ---- Waffen der Pulverzeit (31.12., Befund dev/docs/befund_napoleon_schlacht.md): Zeichen und Verhalten gehen nach der Waffe, nicht nach der alten Rolle (Speer, Schwert, Bogen). ----
   Gilt ab Ausrüstung der Frühen Neuzeit (ue>=3). Echte Speere, Säbel und Bögen behalten ihr Zeichen. */
function waffenSym(ue,pid,pak,rolle,reit,art,geraet){
  if(ue<3)return null;
  if(art)return geraet==='haubitze'?'haubitze':/kanone|bombarde/.test(geraet||'')?'kanone':null;
  if(reit){
    if(/dragoner/.test(pid))return'karabiner';
    if(/kuerass|graureiter/.test(pid)||pak==='N2_kuerass'||pak==='N2_graureiter')return'kuerass';
    if(/ulan/.test(pid)||pak==='N1_fluegelhusar')return'lanze';
    return/^(N1_reiter|N2_reiter|N2_husar)$/.test(pak)?'saebel':null;
  }
  if(!PULVER_PAK[pak])return null;
  if(pid==='garde')return'lorbeer';
  if(pak==='N2_grenadier')return'bajonett';
  return pak==='N2_jaeger'||pak==='N2_guerilla'?'buechse':'muskete';
}
/* Feuer für alle Musketen (31.12.). Schützen (Rolle missile) haben ihr Fernfeuer schon; Fußvolk, das vorher nur eine Salve hatte, und Dragoner bekommen `muske`:
   dieselbe Muskete, sie bleiben aber Nahkampftruppen (Bewegung, Sturm, Reserve wie bisher). Linie = Feuer, Grenadiere = Sturm (kürzer, schwächer), Jäger = Abstand (schon Schützen). */
const ABGL_NZ={moral:1.17,spdef:.86,grenatk:.9,nachlKanone:1.45};   // Abgleich Napoleonzeit (napo_mess.js): Feuer bricht den Mut eher, als dass es tötet · Füsiliere und Grenadiere etwas schwächer im Handgemenge · Geschütze laden länger
const MUSKE={linie:{reich:1,schaden:.7},sturm:{reich:.72,schaden:.7},reiter:{reich:.65,schaden:.75,vorrat:10},nah:45,voll:.3};   // nah: auf diese Entfernung streut die Muskete wie früher, näher weniger, ferner mehr
function muskeWerte(werte,ue,pid,pak,rolle,reit,art){
  if(ue<3)return;
  if(art){if(ue>=4&&werte.fern&&werte.fern.typ==='kanone')werte.fern.nachl=werte.fern.nachl.map(x=>x*ABGL_NZ.nachlKanone);return;}
  if(ue>=4&&!reit&&PULVER_PAK[pak]){if(rolle==='spear')werte.def*=ABGL_NZ.spdef;if(pak==='N2_grenadier'&&pid!=='garde')werte.atk*=ABGL_NZ.grenatk;}
  const K=ECHT_FERN.kugel;
  if(werte.fern){if(ue>=4&&werte.fern.typ==='kugel'){werte.fern.nah=MUSKE.nah;werte.fern.voll=MUSKE.voll;werte.fern.moral=ABGL_NZ.moral;}return;}
  if(reit?!/dragoner/.test(pid):rolle==='missile'||!PULVER_PAK[pak])return;
  const M=reit?MUSKE.reiter:pak==='N2_grenadier'&&pid!=='garde'?MUSKE.sturm:MUSKE.linie;
  werte.muske=Object.assign({},K,{reich:K.reich*M.reich,schaden:K.schaden*M.schaden,vorrat:M.vorrat||K.vorrat},ue>=4?{nah:MUSKE.nah,voll:MUSKE.voll,moral:ABGL_NZ.moral}:null,reit?{clip:'bogen_reiter'}:null);
}
