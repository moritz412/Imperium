/* ====================================================================================================
   Kniffe der Völker Frankreich, England (31.12.), Italien und Spanien (01.01.). Klein, von selbst, ohne neue Knöpfe. Gemessen: tests/kniff_t.js.
   en ab dem Mittelalter: Langbogenschützen der verteidigenden Seite rammen Pfähle vor sich ein (Azincourt 1415: angespitzte Pfähle vor den Schützen).
   en in Neuzeit und Napoleonzeit: Feuer in Zügen, die stehende Linie lädt etwas schneller nach (Marlboroughs Zugfeuer, Blenheim 1704; Halbinselkrieg).
   fr im Mittelalter: Ordonnanzkompanien (1445, stehende, besoldete Reiterei), sammelt sich abseits des Kampfes schneller wieder.
   (Ein wuchtigerer Ansturm war gemessen ein Nachteil: die Reiter blieben tief im Feind stecken.)
   fr zur Zeit Napoleons: die Linie geht im Sturmschritt in Kolonne vor und entwickelt sich im Stehen wieder zur Linie.
   it im Mittelalter: Fahnenwagen (Carroccio, Legnano 1176: das Fußvolk der Städte hielt um den Wagen stand), Nahkämpfer zu Fuß sammeln sich schneller.
   es in der Frühen Neuzeit: Tercio (1534 bis Rocroi 1643, berühmt für Standfestigkeit), Fußvolk sammelt sich schneller.
   Das Volk steht in ein.stamm (Kampagne) oder ein.volk. window._kniffAus schaltet alles ab (nur zum Messen).
   ==================================================================================================== */
const VK_ZUG=.92,VK_ORD=1.3;
FORM.vkolonne={n:'Angriffskolonne',ansturm:1.1,vorn:{def:1.04},flanke:{def:.93},fern:1.08,stark:'Sturm mit dem Bajonett',schwach:'Feuer'};
function vkVolk(e){const s=String(e&&(e.stamm||e.volk)||'').split(' ')[0];return /^(frankreich|frankrep|burgund|normann)/.test(s)?'fr':/^(england|grossbritannien|wessex)/.test(s)?'en':/^(venedig|toskana|florenz|genua|mailand|neapel|kirchenstaat|italien|sizilien|sardinien)/.test(s)?'it':/^(kastilien|aragon|portugal|leon|navarra|spanien)/.test(s)?'es':'';}
/* einmal je Truppe: welcher Kniff gilt */
function vkArt(u){
  const v=window._kniffAus?'':vkVolk(u.ein),ep=u.ein.epoche|0;u.vkR=1;u.vkN=1;
  if(v==='en'&&ep>=3&&PULVER_PAK[u.def.pakId])return'zug';
  if(v==='fr'&&ep===2&&u.reit&&!u.fern&&!u.ele){u.vkR=VK_ORD;return'ordonnanz';}
  if(v==='it'&&ep===2&&!u.reit&&!u.fern&&!u.ele){u.vkR=VK_ORD;return'carroccio';}
  if(v==='es'&&ep===3&&!u.reit&&!u.ele){u.vkR=VK_ORD;return'tercio';}
  if(v==='fr'&&ep>=4&&u.fo==='linie'&&!u.reit)return'kolonne';
  return'';}
/* jedes Bild aus formTick */
function vkTick(u){
  if(u.vk===undefined)u.vk=vkArt(u);
  if(u.vk==='zug')u.vkN=u.fo==='linie'&&!u.hasDest&&!u.engaged?VK_ZUG:1;
  else if(u.vk==='kolonne'){const sturm=u.run||u.runT>0||u.engaged&&u.fo==='vkolonne';u.fo=sturm?'vkolonne':'linie';}}
/* Schlachtbeginn (nach dem Feldwerk des Computers): Pfähle vor bis zu zwei Trupps Langbogen der verteidigenden englischen Seite */
function vkPfaehle(){
  if(window._kniffAus||!FWK||FWK.lager)return;
  const s=FWK.seite,f=s===0?1:-1;let n=0;
  for(const u of U){if(n>=2)break;if(u.side!==s||u.state==='wartet'||u.def.pakId!=='M2_langbogen'||vkVolk(u.ein)!=='en')continue;if(fwPlatz('pfaehle',u.cx,u.cz+f*(u.rz+4),s))n++;}
  if(n&&!REG)hinweis(s===0?'Deine Langbogenschützen rammen Pfähle ein.':'Die englischen Bogenschützen haben Pfähle eingerammt.');}
