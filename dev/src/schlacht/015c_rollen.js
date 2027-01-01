/* ====================================================================================================
   Schere, Stein, Papier (31.12., Moritz: „einzelne Truppen wie Artillerie halten zu lange gegen Reiterei durch“).
   Wer wen schlägt, steht in dev/docs/rollen.md; gemessen mit dev/tests/rollen_mess.js, geprüft mit truppenrollen_t.js.
   Nur Feldschlacht: Im Sturm auf Stadt und Burg (WA) gilt alles wie bisher.
   ==================================================================================================== */
const ROLLE={art:{reiter:8,fuss:2.5,weit:18,flucht:.3},   // Mutverlust je Sekunde der Kanoniere ohne Deckung im Nahkampf; Deckung: eigenes Fußvolk so nah (m); flucht: so wenig steckt ihre Flucht die Nachbarn an
  schuetz:{reiter:5},speer:{schwert:.7,hieb:1.35,stich:.8,flanke:.35},ross:{hieb:.5,mut:.5,stoss:.35,schuetz:.5},
  reiter:{hieb:1,mut:5},ele:{speer:6,schwert:3,treffer:2},fern:{mut:[0,1.3,1,.3,0]},
  zaeh:[.93,.58,.64,.94,.85]};   // Mutverlust je Epoche im Feld: gleicht aus, dass Rollen schneller brechen (Dauer und Tote der Schlacht wie zuvor)
const rolleZaeh=u=>WA||u.art?1:ROLLE.zaeh[u.ein.epoche|0];
/* 0 = leichte Reiter, 1 = schwere (aus der Kampagnenstärke der Reiterart) */
const rossWucht=u=>{if(u.wucht==null){const V=KAMP.VARIANTS[u.ein.id];u.wucht=Math.max(0,Math.min(1,((V&&V.m.str||1)-.9)/.45));}return u.wucht;};
const gelockt=u=>u.finteZ>schlachtZ&&u.finteBy>=0;
const reiter=u=>u.def.reit&&!u.ele&&!u.wagen;
const schwertT=u=>!u.def.reit&&!u.art&&!u.fern&&!u.def.speer;
const speerT=u=>!u.def.reit&&!u.art&&u.def.speer;
const schuetzT=u=>!u.def.reit&&!u.art&&!!u.fern&&(u.ein.epoche|0)<4;   // die Linie mit Bajonett (Napoleon) hat eigene Werte (BAJONETT)
/* Kanoniere sind gedeckt, solange eigenes Fußvolk dicht bei ihnen steht oder eine Schanze sie schützt */
function artGedeckt(u){
  for(const v of U)if(v!==u&&v.side===u.side&&!v.art&&!v.def.reit&&!v.fern&&!gone(v)&&v.state!=='flieht'&&v.strength>=8&&Math.hypot(v.mx-u.mx,v.mz-u.mz)<ROLLE.art.weit)return true;
  return !!(FWK&&FWK.aktiv&&FWK.heim(u.mx,u.mz,u.side)>0);
}
/* Mutverlust von u, der mit F im Nahkampf steht (Aufruf je Kampfschritt) */
function rolleMut(u,F,dt){
  if(WA)return 0;
  if(u.art)return artGedeckt(u)?0:(F.def.reit?ROLLE.art.reiter:ROLLE.art.fuss)*dt;
  const z=dt/ZK,alt=(u.ein.epoche|0)<4;
  if(u.ele)return(speerT(F)?ROLLE.ele.speer:schwertT(F)?ROLLE.ele.schwert:0)*z;
  if(F.ele||u.fa==='karree')return 0;
  if(speerT(u)&&schwertT(F)&&alt&&u.flank<=1)return ROLLE.speer.schwert*(u.def.pike?.6:1)*z;
  if(!reiter(F))return 0;
  if(schuetzT(u)&&WF(u.mx,u.mz)<.35)return ROLLE.schuetz.reiter*z;
  if(schwertT(u)&&alt)return ROLLE.ross.mut*rossWucht(F)*z;
  if(reiter(u))return ROLLE.reiter.mut*Math.max(0,rossWucht(F)-rossWucht(u))*z;
  return 0;
}
/* Faktor auf den Schaden eines Hiebs von a auf d */
function rolleHieb(a,d){
  if(WA||a.ele||d.ele||d.fa==='karree')return 1;
  if(reiter(a)&&gelockt(d))return 1.7;   // Verfolger in Unordnung: die gewendeten Reiter treffen ungedeckte Männer
  const alt=(a.ein.epoche|0)<4;
  if(alt&&schwertT(a)&&speerT(d)&&d.flank<=1)return d.def.pike?1+(ROLLE.speer.hieb-1)*.6:ROLLE.speer.hieb;
  if(alt&&speerT(a)&&schwertT(d))return ROLLE.speer.stich;
  if(reiter(a)&&reiter(d)){const q=rossWucht(a)-rossWucht(d);return 1+q*(q>0?ROLLE.reiter.hieb:ROLLE.reiter.hieb*.4);}
  if(alt&&reiter(a)&&(schwertT(d)||schuetzT(d)))return 1+ROLLE.ross.hieb*rossWucht(a);
  return 1;
}
/* zusätzlicher Mutverlust je Aufprall eines Reiters (w = Wucht dieses Anpralls) */
function rolleStoss(a,d,w,vorn){
  if(WA||!reiter(a)||(a.ein.epoche|0)>=4||d.fa==='karree')return 0;
  if(speerT(d))return vorn&&!gelockt(d)?0:ROLLE.speer.flanke*w;
  return(schwertT(d)?ROLLE.ross.stoss*rossWucht(a):schuetzT(d)?ROLLE.ross.schuetz*(.5+rossWucht(a)):0)*w;
}
/* zusätzlicher Mutverlust je Treffer aus der Ferne: offenes Schwert- und Speerfußvolk zermürbt, Elefanten werden unruhig */
function rolleFern(F,d){
  if(WA||F.typ==='kanone'||F.typ==='brocken')return 0;
  if(d.ele)return ROLLE.ele.treffer;
  return schwertT(d)&&d.fa!=='schildwall'&&d.fa!=='schildkroete'?ROLLE.fern.mut[d.ein.epoche|0]*(F.zermuerbt||1):0;
}
/* Napoleonzeit: Fußvolk mit Ausrüstung der Frühen Neuzeit (Brustpanzer, tiefe Haufen, lange Übung) bricht im Musketenfeuer nicht gleich. Sonst verlor das gleich teure alte Heer neun von zehn Schlachten */
const altPanzer=u=>(u.ein.epoche|0)===4&&u.ein.ausruestungEpoche===3&&!u.def.reit&&!u.art&&!WA?NAP_WERT.feuer:1;
/* Für das Truppenfenster (i): [stark gegen, schwach gegen] in wenigen Worten, aus der gemessenen Matrix (dev/docs/rollen.md) */
function rolleText(u){
  const K=u.def,nz=(u.ein.epoche|0)>=4;
  if(u.art)return['Fußvolk auf Abstand','Reiter und Nahkampf, wenn kein Fußvolk sie deckt'];
  if(u.ele)return['Reiter und Schwertfußvolk','Speere und Wurfspeere'];
  if(u.wagen)return null;
  if(K.reit)return rossWucht(u)>=.5?['Schützen, Geschütze, leichte Reiter, jede Flanke',nz?'Karree und Bajonett von vorn':'Speere, Piken und geschlossenes Fußvolk von vorn']
    :['Geschütze und '+(nz?'Flanken':'Schützen'),nz?'schwere Reiter, stehende Linien':'Speere und schwere Reiter'];
  if(nz)return u.fern||u.muske?(K.speer?['Reiter von vorn und im Karree','Geschütze, Reiter in der Flanke']:['im Feuer und Sturm, je nach Truppe','Reiter in der Flanke, Geschütze']):null;
  if(K.speer)return['Reiter von vorn','Schwertkämpfer, Angriffe in Flanke und Rücken'];
  if(u.fern)return['Schwertfußvolk auf Abstand, Elefanten','Reiter im offenen Feld'];
  return['Speere und Geschütze im Nahkampf',(u.ein.epoche|0)===0?'Fernkämpfer, schwere Reiter in der Flanke':'Pfeile im Freien, schwere Reiter in der Flanke'];
}
