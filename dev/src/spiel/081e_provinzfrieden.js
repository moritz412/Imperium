/* ===================== Frieden auf Provinzebene (Erobern nach Epochen, Etappe 3, Abschnitt 6) =====================
   Abgetreten werden ganze Provinzen: alle Orte des Verlierers in einer Provinz, nie sein Kernland, höchstens zwei je Frieden.
   Ohne klaren Sieg nur Provinzen, deren Hauptstadt der Sieger hält; bei klarem Sieg höchstens eine weitere. Gerechnet wird am vorhandenen Verhandlungstisch. */
const ERO_KLAR=35,ERO_FRIEDE_MAX=2;
/* Provinzen, die x an f abtreten kann. schon = liegt bereits auf dem Tisch, gabe = x gibt freiwillig (dann zählt der Kriegsstand nicht) */
function eroAbtretbar(f,x,schon,gabe){schon=schon||[];if(schon.length>=ERO_FRIEDE_MAX)return[];const kern=eroKern(x),M={},mein=new Set(provsOf(f));for(const i of provsOf(x)){const r=PROV_DEF[i].reg;if(r!==kern)(M[r]=M[r]||[]).push(i);}
  const klar=gabe||warScore(f,x)>=ERO_KLAR,offen=schon.some(r=>S.prov[eroHaupt(r)].owner!==f),z=(S.dip[dkey(f,x)]||{}).zg,ziel=z&&z[f]&&z[f].pi!=null?PROV_DEF[z[f].pi].reg:null,o=[];
  for(const reg in M){if(schon.includes(reg))continue;const hat=mein.has(eroHaupt(reg));if(!hat&&(!klar||!gabe&&offen))continue;if(!hat&&!M[reg].some(i=>[...ADJ[i]].some(n=>mein.has(n))))continue;
    o.push({reg,orte:M[reg],hat,w:M[reg].reduce((s,i)=>s+provValue(i),0)*(gabe?-1:1)+(reg===ziel?1e6:0)});}
  return o.sort((a,b)=>b.hat-a.hat||b.w-a.w);}
// Was der Verlust dem Verlierer wert ist: Verlorenes gibt er leichter her als Land, in dem noch seine Leute sitzen
function eroPreis(L,von,an){return L.reduce((s,r)=>{const O=eroOrte(r).filter(i=>S.prov[i].owner===von);return s+(S.prov[eroHaupt(r)].owner===an?.6+.4*O.length:1.6+.6*O.length);},0);}
function eroGabe(L,von){return L.reduce((s,r)=>s+eroOrte(r).filter(i=>S.prov[i].owner===von).reduce((q,i)=>q+1.2+.4*lvlOf(i),0),0);}
function eroAbtreten(von,an,L){const kern=eroKern(von);let n=0;for(const reg of L.slice(0,ERO_FRIEDE_MAX)){if(reg===kern)continue;const O=eroOrte(reg).filter(i=>S.prov[i].owner===von);if(!O.length)continue;
    for(const i of O){for(const a of S.armies)if(a.p===i&&a.f===von&&!a.boat){const w=bfsNah(i,j=>S.prov[j].owner===von&&!O.includes(j));if(w!=null){a.p=w;a.pos=null;a.st=null;a.sieg=null;}}transferProv(von,an,i);n++;}
    for(const i of eroOrte(reg))if(S.prov[i].owner===an&&S.prov[i].bes){delete S.prov[i].bes;S.prov[i].unrest=Math.min(S.prov[i].unrest||0,1.5);}delete S.ero.g[an+'|'+reg];   // der Vertrag macht die ganze Provinz sofort zu eigenem Land
    const G=S.fac[an];G.gains=G.gains.slice(0,Math.max(0,G.gains.length-O.length+1));   // ein Vertrag zählt für die Überdehnung einmal
    eroStat('vertrag',1);addLog(`${FACTIONS[von].name} tritt ${REG[reg].name} an ${FACTIONS[an].name} ab (${eroZahl(O.length)}).`,von===S.player||an===S.player,an===S.player?'good':von===S.player?'bad':'info');}
  try{refreshOwnership();}catch(e){}return n;}
// Nächster Ort über Land, der ok(j) erfüllt
function bfsNah(pi,ok){const D=new Set([pi]),q=[pi];while(q.length){const c=q.shift();for(const n of ADJ[c]){if(D.has(n)||!isAct(n))continue;if(ok(n))return n;D.add(n);q.push(n);}}return null;}
// Kriegsziele: Hauptstädte der Provinzen, in denen b an a grenzt; das Kernland zuletzt
function eroZielOrte(a,b){const kern=eroKern(b),R=new Set();for(const i of provsOf(b))if([...ADJ[i]].some(n=>S.prov[n].owner===a))R.add(PROV_DEF[i].reg);
  return[...R].map(eroHaupt).filter(h=>h!=null&&S.prov[h].owner===b).sort((x,y)=>(PROV_DEF[x].reg===kern)-(PROV_DEF[y].reg===kern)||eroOrte(PROV_DEF[y].reg).filter(i=>S.prov[i].owner===b).length-eroOrte(PROV_DEF[x].reg).filter(i=>S.prov[i].owner===b).length||PROV_DEF[y].tax-PROV_DEF[x].tax);}
// Was x von sich aus anbietet, um f loszuwerden: die Provinz, deren Hauptstadt f schon hält
function eroAngebot(f,x){if(!eroAn())return;const A=eroAbtretbar(f,x)[0];return A&&A.hat?[A.reg]:undefined;}
// Frieden zwischen Computerreichen: erst die Provinz, sonst wie bisher (Vasall, Tribut, Handschlag)
function eroKiFriede(W,L,s,kennt){if(provsOf(L).length<3)return false;const A=eroAbtretbar(W,L);if(!A.length)return false;const R=[A[0].reg];
  if(s>=ERO_KLAR+15){const B=eroAbtretbar(W,L,R)[0];if(B&&provsOf(L).length-A[0].orte.length-B.orte.length>=2)R.push(B.reg);}
  if(!aiEval(W,L,'peace',{gprv:R}).ok)return false;makePeace(W,L);eroAbtreten(L,W,R);return true;}
/* Napoleon, gemäßigt: Wer im Krieg vorn liegt und die Reichshauptstadt nimmt, bekommt ein Friedensangebot. Annehmen, verhandeln oder weiterkämpfen */
function eroNapoleon(f,v){if(!eroAn()||ep()!==4||!alive(v)||!atWar(f,v)||warScore(f,v)<20)return;const A=eroAbtretbar(f,v),R=A.length?[A[0].reg]:[];if(R.length){const B=eroAbtretbar(f,v,R)[0];if(B)R.push(B.reg);}
  if(f===S.player&&!isHumanP(v)){if(S.props.some(q=>q.from===v&&q.to===f&&q.type==='peace'))return;dip(f,v).prop=S.turn;S.props.push({from:v,to:f,type:'peace',gold:Math.round(Math.min((S.fac[v].gold||0)*.4,300*EPOCH_COST[4])),prv:R.length?R:undefined});}
  else if(!isHumanP(f)&&!isHumanP(v))kiFrieden(f,v);}
