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
