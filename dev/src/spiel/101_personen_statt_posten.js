/* ===================== PERSONEN STATT POSTEN (28.12., dev/docs/konzept_personen.md) =====================
   Höchstens sechs Leute (2 Feldherren, 2 Amtsträger, 1 Statthalter, 1 Familienmitglied) bekommen einen Wunsch und einen Makel.
   Alles hängt am Menschen selbst (obj.pe), S.pe hält nur Kennungen, Takt und wartende Szene: höchstens eine Entscheidung je PE_ABSTAND Runden,
   gemeinsam gezählt mit den Ereignisketten. Wesen, Gedächtnis, Vorzeichen: 101b. Geschichten: 101c. Vorderseite des Hofs: 107c. Nur der Spieler; KI, Mehrspieler und erzählte Kampagnen bleiben unberührt. Schalter PE_AN. */
let PE_AN=true;
const PE_ABSTAND=10,PE_START=8,PE_PLATZ={gen:2,off:2,gov:1,fam:1},PE_MAX=6;
const peAn=()=>{try{return PE_AN&&!!S&&!S.scen&&!S.mp&&!!S.fac[S.player]&&alive(S.player);}catch(e){return false;}};
const peS=()=>{const P=S.pe||(S.pe={});if(!P.L)Object.assign(P,{L:{},n:P.n||0,t:P.t==null?-99:P.t,q:null,used:{},hist:P.hist||[],last:P.last||''});return P;};
// ---------- Kultur, Titel, Anrede ----------
function peGrp(f){const c=facCul(f),e=ep();if(c==='chinesisch')return'china';if(c==='japanisch')return'japan';if(c==='koreanisch')return'korea';if(c==='suedostasiatisch')return'suedost';if(c==='kaukasisch')return'med';
  if(['aegyptisch','semitisch','berber'].includes(c))return e>=2?'orient':'alt';if(c==='persisch')return e>=1?'orient':'alt';if(c==='arabisch')return e>=1?'orient':'alt';return CUL_GRP[c]||'med';}
const peAm=f=>{try{return facCul(f)==='indigen'?amGroup(f):'';}catch(e){return'';}};
function peRang(p){const f=S.player,e=ep(),g=peGrp(f),am=peAm(f),rom=facCul(f)==='latein'&&e===0;
  if(p.rolle==='off')return offName(p.ort,f);
  if(p.rolle==='fam')return p.obj.sex==='f'?(p.obj.rel||'Tochter des Hauses'):(p.obj.rel||'Sohn des Hauses');
  if(p.rolle==='gov')return fruehAmt('gov',f)||(rom?'Prokonsul':({orient:'Wali',indien:'Subahdar',steppe:'Darughachi',china:'Cishi',japan:'Shugo',korea:'Gwanchalsa',suedost:'Bupati'})[g]||(am==='anden'?'Tocricoc':am==='meso'?'Calpixqui':am==='nord'?'Sachem':'Statthalter'));
  return maFeldherr(f)||(rom?'Legat':({orient:'Emir',indien:'Senapati',steppe:'Noyan',japan:'Taishō',china:'General',korea:'Dowonsu'})[g]||(am==='meso'?'Tlacateccatl':am==='nord'?'Kriegshäuptling':am==='mapuche'?'Toqui':['Feldherr','Heerführer','Feldhauptmann','General','General'][e]));}
function peHerr(){const f=S.player,g=peGrp(f);let w=false;try{w=dynOf(f).ruler.sex==='f';}catch(e){}return g==='steppe'&&!w?'mein Khan':g==='orient'?(w?'Gebieterin':'Gebieter'):w?'Herrin':'Herr';}
// Bild zur Szene: passend zu Zeit und Kultur (vorhandene Bilder)
function peBild(sz){const f=S.player,g=peGrp(f),e=ep(),am=peAm(f),k=sz.k,mil=k==='p'||k==='r'||['kommando','rache','ruhe','grausam','zorn'].includes(sz.key);
  const L=g==='china'?(mil?['battle_win_china','oa_cn_ev_tribut']:['oa_cn_ev_tribut']):g==='japan'?(e>=1?['mil_samurai','battle_win_japan']:['battle_win_japan']):g==='korea'?['battle_win_korea']:g==='steppe'?(mil?['mil_tumen','oa_mn_ev_kurultai']:['oa_mn_ev_kurultai']):
    g==='suedost'?['oa_sa_ev_malakka','oa_sa_ev_wasserbau']:g==='indien'?(e>=2&&!mil?['mil_mansab','battle_win_indien']:['battle_win_indien']):g==='orient'?(mil?[e>=3?'mil_kapikulu':'mil_iqta','battle_win_orient']:sz.key==='amt'?['weisheit_ar','ev_karawane_ar']:['ev_karawane_ar']):g==='alt'?['battle_win_pers','battle_win_orient']:
    g==='afrika'?(facCul(f)==='habescha'?['hb_ev_zemene']:mil?['mil_sahel']:['ev_goldkarawane_af']):g==='amerika'?(am==='nord'?['av_ev_rat']:am==='anden'?(mil?['battle_win_anden']:['mil_mita']):mil?['battle_win_meso']:['av_ev_tlaxcala','battle_win_meso']):
    [({amt:'ev_thron',kommando:'ev_feldherr',rache:'ev_feldherr',bau:'ev_gelehrte',heirat:'ev_heirat',ruhe:'ev_thronwarnung',geiz:'ev_haendler',zorn:'ev_aufruhr',trunk:'ev_krank',schuld:'ev_haendler',eitel:'ev_denker',grausam:'ev_aufruhr'})[sz.key]||(k==='e'?'ev_thron':k==='p'?'ev_feldherr':'ev_thronwarnung')];
  return L.find(q=>{try{return heroImg(q,1,false);}catch(x){return false;}})||L[0];}
// ---------- Wer ist wichtig? ----------
const peHex=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;h^=h>>>13;h=Math.imul(h,0x2c1b3c6d)>>>0;return(h^h>>>15)>>>0;};
// Roh gelesen (ohne Nebenwirkungen): peAlle läuft auch beim Berechnen von Ordnung und Gehältern
function peAlle(){const f=S.player,F=S.fac[f],O=[];
  for(const a of S.armies)if(a.f===f&&a.units.length&&a.levy==null&&a.gen&&!a.gen.leg)O.push({rolle:'gen',obj:a.gen,n:a.gen.n,ort:a});
  const H=F.hof||{},R=facRank(f);for(const o of OKEYS){const m=H[o];if(m&&!(OFFICES[o].rank>R))O.push({rolle:'off',obj:m,n:m.n,ort:o});}
  const GS=F.gov||{};for(const r in GS){const G=GS[r];if(G&&REG[r]&&regOwn(f,r).length)O.push({rolle:'gov',obj:G,n:G.n,ort:r});}
  const D=F.dyn;if(D){const da=new Set(O.map(x=>x.n));for(const k of(D.kids||[]).concat(D.kin||[]))if((k.age>=16||k.pe)&&!da.has(k.n)&&!(k.job&&['gen','gov'].includes(k.job.k)))O.push({rolle:'fam',obj:k,n:k.n,ort:null});}
  return O;}
// Gewicht für die Auswahl: die stärksten Feldherren, die wichtigsten Ämter, die größte Region, der Erbe
function peW(p){const f=S.player,o=p.obj;if(p.rolle==='gen')return o.lvl*1000+(o.hon||0)*200+p.ort.units.length*10+Math.min(9,o.xp/100);if(p.rolle==='off')return(7-OKEYS.indexOf(p.ort))*10+o.s;if(p.rolle==='gov')return regTax(f,p.ort);
  const D=dynOf(f),h=dynHeir(f);const erb=h&&h.id===o.id;/* wer übergangen wurde, hat mehr zu erzählen als der Erbe */return(erb?100:0)+(D.kids.includes(o)?50:0)+o.age/10+(!erb&&h&&o.age>=18&&o.spOf==null?(o.sex==='m'?110:55)+dynPos(o)*8:0);}
const peFinde=id=>peAlle().find(p=>p.obj.pe&&p.obj.pe.id===id&&!p.obj.pe.ende)||null;
const peListe=()=>{const P=peS(),A=peAlle();return Object.keys(P.L).map(id=>A.find(p=>p.obj.pe&&p.obj.pe.id===+id)).filter(Boolean);};
function peOrt(p){const f=S.player;if(p.rolle==='gen')return S.prov[p.ort.p].owner===f?p.ort.p:capitalOf(f);if(p.rolle==='gov')return regOwn(f,p.ort).sort((a,b)=>lvlOf(b)-lvlOf(a)||a-b)[0];return capitalOf(f);}
const peFeind=f=>rivals(f).filter(x=>x!=='horde'&&alive(x)&&provsOf(x).length&&knows(x)&&(atWar(f,x)||relation(x,f)<-20)).sort((a,b)=>atWar(f,b)-atWar(f,a)||relation(a,f)-relation(b,f))[0]||null;
// ---------- Wunsch und Makel ----------
const PE_WR={gen:['kommando','rache','heirat','amt','ruhe'],off:['amt','bau','heirat','ruhe'],gov:['bau','ruhe','amt','heirat'],fam:['kommando','amt','heirat','bau','rache']};
const PE_M={geiz:'Geizig',zorn:'Jähzornig',trunk:'Trinkt',schuld:'Verschuldet',eitel:'Eitel',grausam:'Grausam'};
// Nicht alle wollen dasselbe: was schon jemand aus dem Kreis will, kommt zuletzt
function peWunsch(p,nicht){const f=S.player,x=peFeind(f),D=dynOf(f),da=new Set(peListe().filter(q=>q.obj!==p.obj).map(q=>q.obj.pe.w)),L0=PE_WR[p.rolle].filter(w=>w!==nicht&&!(w==='rache'&&!x)&&!(w==='heirat'&&p.rolle==='fam'&&(p.obj.sp||p.obj.bet||p.obj.spOf!=null))),L1=L0.filter(w=>!da.has(w)),L=L1.length?L1:L0;const w=L[peHex(p.n+w_(p)+S.turn)%L.length];return{w,x:w==='rache'?x:null};}
function w_(p){return p.rolle+(p.obj.pe?p.obj.pe.erf:0);}
function peNeu(p){const P=peS(),o=p.obj,h=peHex(p.n+'|'+p.rolle+S.player),tr=o.tr||[],m=tr.includes('grausam')?'grausam':tr.includes('trinker')?'trunk':o.t==='gierig'?'geiz':o.t==='korrupt'?'schuld':(L=>L[h%L.length])((da=>Object.keys(PE_M).filter(k=>!da.has(k)))(new Set(peListe().map(q=>q.obj.pe.m)))||[])||Object.keys(PE_M)[h%6];
  o.pe={id:++P.n,m,vt:0,erf:0,st:'',a:Math.min(46,Math.floor(o.age||28+h%14)),seit:S.turn,nx:S.turn+2,k:h>>3&1};Object.assign(o.pe,peWunsch(p));P.L[o.pe.id]={rolle:p.rolle,n:p.n,e:ep(),ln:S.logN||0,fe:0};peGanz(p);return o.pe;}
function peWahl(){hofOf(S.player);dynOf(S.player);const P=peS(),A=peAlle();
  for(const rolle in PE_PLATZ){const C=A.filter(p=>p.rolle===rolle&&!(p.obj.pe&&p.obj.pe.ende)).sort((a,b)=>!!b.obj.pe-!!a.obj.pe||peW(b)-peW(a));let n=C.filter(p=>p.obj.pe&&P.L[p.obj.pe.id]).length;
    for(const p of C){if(n>=PE_PLATZ[rolle]||Object.keys(P.L).length>=PE_MAX)break;if(p.obj.pe&&P.L[p.obj.pe.id])continue;peNeu(p);n++;}}}
// ---------- Kleine Wirkungen: Makel, Treue, Rivale ----------
const peMakelAn=q=>!(q.mz>S.turn);
function peKlein(p){const q=p.obj.pe,o={order:0,mor:0,gold:0};if(!q)return o;const x=q.st==='rival'?2:1;
  if(peMakelAn(q)){if(q.m==='grausam')o.order-=1*x;else if(q.m==='zorn')o.order-=.5*x;else if(q.m==='schuld'||q.m==='eitel')o.gold+=Math.round(3*EPOCH_INC[ep()])*x;else if(p.rolle==='gen')o.mor-=3*x;else o.order-=.5*x;}
  if(q.tg==='gerecht'||q.tg==='beliebt'){if(p.rolle!=='gen')o.order+=.5;}else if(q.tg==='tapfer'&&p.rolle==='gen')o.mor+=2;
  if(q.st==='treu'){if(p.rolle==='gen')o.mor+=3;else o.order+=.5;}o.order=Math.max(-1.5,o.order);return o;}
function peWirkTxt(p){const K=peKlein(p),L=[],pi=peOrt(p);if(K.order&&pi!=null)L.push(`Ordnung ${keZ(K.order)} in ${keDo(pi)}`);if(K.mor)L.push(`Moral ${keZ(K.mor)}`);if(K.gold)L.push(`kostet ${K.gold} Gold je Runde`);return L.join(', ');}
let PE_C=null;function peCache(){const k=S.turn+'|'+S.player+'|'+ep()+'|'+S.armies.reduce((h,a)=>h*31+a.p|0,S.armies.length)+'|'+(S.pe?S.pe.r||0:0);if(PE_C&&PE_C.S===S&&PE_C.k===k)return PE_C;const C=PE_C={S,k,o:{},gold:0};if(peAn()&&S.pe&&S.pe.L)for(const p of peListe()){const K=peKlein(p),pi=peOrt(p);C.gold+=K.gold;if(K.order&&pi!=null){const L=C.o[pi]=C.o[pi]||[],da=L.reduce((s,x)=>s+x[1],0),v=Math.max(K.order,Math.min(0,-1.5-da));if(v)L.push([`${p.n}`,v]);}}return C;}
const peFrisch=()=>{PE_C=null;if(S&&S.pe)S.pe.r=(S.pe.r||0)+1;};
{const _o=orderParts;orderParts=function(pi){const L=_o.apply(this,arguments);if(PE_AN&&S&&S.pe&&S.prov[pi]&&S.prov[pi].owner===S.player){const z=peCache().o[pi];if(z)return L.concat(z);}return L;};
 const _g=genFx;genFx=function(a,k){let v=_g.apply(this,arguments);if(k==='mor'&&PE_AN&&a&&a.gen&&a.gen.pe&&!a.gen.pe.ende&&S&&a.f===S.player&&S.pe&&S.pe.L&&S.pe.L[a.gen.pe.id])v+=peKlein({rolle:'gen',obj:a.gen}).mor;return v;};
 const _h=hofCost;hofCost=function(f){const v=_h.apply(this,arguments);return PE_AN&&S&&S.pe&&f===S.player?v+peCache().gold:v;};}
// Kurzer Satz auf der Porträtkarte, dort wo der Mensch schon steht
function peWill(p){const q=p.obj.pe;return({amt:'Will einen höheren Rang',kommando:p.rolle==='gen'?'Will ein größeres Kommando':'Will ein eigenes Kommando',rache:`Will Rache an ${q.x&&FACTIONS[q.x]?peReich(q.x):'einem alten Feind'}`,bau:'Will einen Bau, der bleibt',heirat:'Sucht eine Heirat',ruhe:'Will Ruhe an der Grenze'})[q.w];}
function peZeile(o){try{if(!peAn()||!o||!o.pe||o.pe.ende||!S.pe||!S.pe.L||!S.pe.L[o.pe.id])return'';const p=peListe().find(x=>x.obj===o);if(!p)return'';const q=o.pe,w=peMakelAn(q)?peWirkTxt(p):'';
const n=peNaehe(p);return`<span class="pez${n<2?' riv':''}">${esc(peWill(p))}. ${peEigen(q)}${w?` (${esc(w)})`:''}. <b>${PE_NAH[n]}</b></span>`;}catch(e){console.warn('Personen',e);return'';}}
const peZw=(n,g)=>{const w=['null','eine','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf'][n]||'viele';return g?w[0].toUpperCase()+w.slice(1):w;},peSeit=r=>r<12?'Seit einiger Zeit':r<30?'Seit Jahren':'Seit vielen Jahren';
// ---------- Was er getan hat ---------- (jede Szene nimmt darauf Bezug)
const peV=(o,s)=>{const w=o.sex==='f';return s.replace(/\{(er|Er|ihm|ihn|Ihm|Ihn|sein|Sein|seine|Seine|seiner|seinen|Seinen|seinem|seines)\}/g,(m,k)=>w?({er:'sie',Er:'Sie',ihm:'ihr',ihn:'sie',Ihm:'Ihr',Ihn:'Sie',sein:'ihr',Sein:'Ihr',seine:'ihre',Seine:'Ihre',seiner:'ihrer',seinen:'ihren',Seinen:'Ihren',seinem:'ihrem',seines:'ihres'})[k]:k);};
function peTat(p){const o=p.obj,q=o.pe,f=S.player,r=Math.max(1,S.turn-q.seit),L=[];
  if(p.rolle==='gen'){const d=o.dd||{};if(d.c)L.push(`{Er} hat dir ${d.c===1?'eine Stadt':`${peZw(d.c)} Städte`} erobert.`);if(d.w)L.push(`${d.w===1?'Eine Schlacht':`${peZw(d.w,1)} Schlachten`} hat {er} für dich gewonnen.`);if(d.d)L.push(`${d.d===1?'Einmal':`${d.d}-mal`} hat {er} einen Angriff auf dein Land abgewehrt.`);if(o.hon)L.push(`Im Heer nennt man {ihn} „${genTitle(o,f)}“.`);if(!L.length&&d.l)L.push(`{Er} hat eine Niederlage überstanden und das Heer zusammengehalten.`);
    if(!L.length){const n=p.ort.units.length===1?'eine Einheit':`${p.ort.units.length} Einheiten`,w=PROV_DEF[p.ort.p].name;L.push(r<5?`Noch hat {er} für dich keine Schlacht geschlagen, doch {er} führt ${n} in ${w}.`:`${peSeit(r)} führt {er} ${n} in ${w}.`);}}
  else if(p.rolle==='off'){L.push(o.xp>=40?`Seit vielen Jahren versieht {er} {sein} Amt, und niemand am Hof kennt es besser.`:r<5?`Das Amt als ${peRang(p)} versieht {er} erst seit Kurzem, doch die Schreiber gehorchen {ihm} schon.`:`${peSeit(r)} dient {er} dir als ${peRang(p)}.`);}
  else if(p.rolle==='gov'){const g=REG[p.ort].name,n=(o.rep&&o.rep.b.length)||0;const d=S.turn-(o.since==null?q.seit:o.since);L.push(n?`${n===1?'Ein Bau ist':`${n} Bauten sind`} zuletzt unter {ihm} in ${g} entstanden.`:d<5?`${g} untersteht {ihm} erst seit Kurzem, und {er} führt die Provinz in deinem Namen.`:`${peSeit(d)} hält {er} ${g} für dich.`);}
  else{const D=dynOf(f),h=dynHeir(f);L.push(h&&h.id===o.id?`{Er} ist ${Math.floor(o.age)} Jahre alt und soll einmal deinen Platz einnehmen.`:`{Er} ist ${Math.floor(o.age)} Jahre alt und hat dem ${hausN(D.house)} bisher ohne Amt und ohne Klage gedient.`);}
  // Herkunft und Wesen erzählen mit; was in den letzten 40 Runden schon zu lesen war, bleibt weg
  const hk=peHerkunft(p);if(/^(Sohn|Enkel|Dritter|Zweiter|Pfarrers|Schüler)/.test(hk))L.push(`{Er} ist ${hk} und schämt sich dessen nicht.`);else if(/^Aus /.test(hk))L.push(`{Er} stammt ${hk.replace(/^Aus/,'aus')}.`);else if(/^Deine? (?!alter)/.test(hk))L.push(`{Er} ist ${hk.replace(/^D/,'d')} und erinnert dich daran.`);
  if(PE_TSATZ[q.tg])L.push(PE_TSATZ[q.tg]);
  const T=peS().ts||{},frei=x=>T[peHex(x)]==null||S.turn-T[peHex(x)]>=40,F=L.map(x=>peV(o,x)).filter(frei),M=(q.g||[]).filter(x=>x.g!==3&&x.g!==2&&S.turn>x.t&&frei(x.s)).pop();peTat.L=[F[0],M&&M.s].filter(Boolean);return peTat.L.join(' ');}
// ---------- Szenen ---------- k: w Wunsch, m Makel, r Rivale, e Ehrung, p Putsch · key · g Kulturraum · ep · ro Rolle · a: Antwort „erfüllen“
const PE_SZ=[];
{const Z=(id,k,key,t,s,a,x)=>PE_SZ.push(Object.assign({id,k,key,t,s,a},x||{}));
/* Rang */
Z('amt1','w','amt','Ein Platz näher am Thron','{n} bittet um ein Wort unter vier Augen. {tat} Nun will {er} einen Rang, den man {ihm} auch ansieht: einen Titel, einen Platz beim Empfang, ein Siegel.','Den Rang verleihen');
Z('amt_rom','w','amt','Die purpurne Borte','{tat} {n} erinnert daran, dass Männer mit weniger Verdienst längst den Purpursaum tragen. {Er} will auf die Liste für das nächste hohe Amt.','Seinen Namen auf die Liste setzen',{g:['med'],ep:[0,0]});
Z('amt_mit','w','amt','Ein Banner mit eigenem Wappen','{n} hat sich ein Wappen zeichnen lassen und legt es auf deinen Tisch. {tat} {Er} will Titel und Banner, die auch {seine} Kinder führen dürfen.','Ihm Titel und Banner geben',{g:['med','nord'],ep:[1,2]});
Z('amt_neu','w','amt','Das Patent','{tat} {n} weiß, dass in den Ämtern inzwischen Papiere zählen. {Er} will ein Patent mit deiner Unterschrift und den Rang, der darin steht.','Das Patent unterschreiben',{ep:[3,4]});
Z('amt_ori','w','amt','Ein Ehrengewand','{n} erscheint in einem schlichten Mantel, und jeder im Saal versteht. {tat} {Er} bittet um das Ehrengewand und den Titel, der dazugehört.','Das Gewand anlegen lassen',{g:['orient','indien']});
Z('amt_oa','w','amt','Die Rangtafel','Auf der Rangtafel steht {n} weit unten. {tat} {Er} bittet in aller Form darum, um eine Stufe erhoben zu werden.','Ihn eine Stufe erheben',{g:['china','korea','japan','suedost']});
Z('amt_ste','w','amt','Der Sitz zur Rechten','Beim Gelage sitzt {n} am Zelteingang. {tat} {Er} fragt laut, wann jemand wie {er} zur Rechten des Herrschers sitzen darf.','Ihm den Ehrensitz geben',{g:['steppe']});
Z('amt_am','w','amt','Federn für den Verdienten','{tat} {n} tritt barfuß vor dich, wie es sich gehört, und bittet um Federschmuck und Sandalen, die nur die Ersten tragen dürfen.','Ihm den Schmuck zusprechen',{g:['amerika']});
/* Kommando */
Z('kom1','w','kommando','Mehr Männer','„Gib mir mehr, {herr}, und ich bringe mehr zurück.“ {tat} {n} will ein Kommando, das {seinem} Namen entspricht.','Das Kommando geben');
Z('kom_fam','w','kommando','Nicht länger zusehen','{tat} {n} hat genug davon, die Feldzüge aus den Berichten zu kennen. {Er} will selbst Männer führen.','Ihm Männer anvertrauen',{ro:['fam']});
Z('kom_vet','w','kommando','Die alten Kameraden','Vor deinem Tor warten Männer, die unter {n} gedient haben. {tat} Sie wollen wieder unter {ihm} stehen, und {er} will sie haben.','Die Veteranen unterstellen',{ro:['gen']});
Z('kom_ste','w','kommando','Ein eigener Flügel','{n} zeichnet drei Striche in die Asche: Mitte, linker Flügel, rechter Flügel. {tat} Den rechten will {er} führen.','Ihm den Flügel geben',{g:['steppe','orient']});
Z('kom_sp','w','kommando','Die neue Waffe','{tat} {n} hat die neuen Regimenter beim Üben gesehen und will nicht mit dem alten Haufen ins nächste Feld.','Ihm frische Truppen geben',{ep:[3,4],ro:['gen']});
/* Rache */
Z('rach1','w','rache','Eine offene Rechnung','{n} spricht den Namen {xn} aus, als hätte er einen Geschmack. {tat} {Er} verlangt, dass du {ihm} freie Hand gegen diesen Feind versprichst.','Vergeltung zusagen');
Z('rach2','w','rache','Der Bruder','An der Grenze zu {x} ist einer aus dem Haus von {n} erschlagen worden. {tat} {Er} will keine Entschädigung, {er} will eine Antwort.','Ihm die Antwort versprechen',{ep:[0,2]});
Z('rach3','w','rache','Die Denkschrift','{n} legt zwanzig Seiten über den Umgang mit {x} vor. {tat} Auf der letzten steht, was {er} von dir erwartet: Härte.','Den harten Kurs beschließen',{ep:[3,4]});
/* Bau */
Z('bau1','w','bau','Etwas, das bleibt','{tat} {n} rollt Pläne für einen Bau in {ort} aus. {Er} will, dass man später noch weiß, wer hier gedient hat.','Den Bau bezahlen');
Z('bau_ant','w','bau','Wasser für die Unterstadt','{tat} {n} will in {ort} eine Zisterne mit Säulenhalle stiften, auf deine Kosten und mit beiden Namen am Stein.','Die Steine bezahlen',{g:['med','alt'],ep:[0,0]});
Z('bau_mit','w','bau','Ein Haus für die Toten','{tat} {n} denkt an {sein} Ende und will in {ort} eine Kapelle bauen, in der man auch für dich betet.','Die Kapelle stiften',{g:['med','nord'],ep:[1,2]});
Z('bau_ori','w','bau','Ein Brunnen mit Namen','{tat} {n} möchte in {ort} einen Brunnen und eine Herberge für Reisende errichten. Die Inschrift hat {er} schon entworfen.','Die Stiftung ausstatten',{g:['orient','indien','afrika'],ep:[1,4]});
Z('bau_oa','w','bau','Die Halle der Schriften','{tat} {n} bittet um Holz und Handwerker für eine Schule in {ort}, mit Lehrsaal, Archiv und einem Baum im Hof.','Die Halle errichten',{g:['china','korea','japan','suedost']});
Z('bau_am','w','bau','Stufen aus Stein','{tat} {n} will in {ort} eine Plattform aus behauenem Stein aufschütten lassen, damit die Feste dort gehalten werden.','Träger und Steine stellen',{g:['amerika']});
/* Heirat */
Z('heir1','w','heirat','Eine Frage der Familie','{n} hat eine Verbindung im Auge und braucht dein Wort und eine Mitgift, die sich sehen lassen kann. {tat}','Die Ehe stiften');
Z('heir_adel','w','heirat','Über {seinem} Stand','{tat} {n} will in eine der alten Familien von {ort} heiraten. Deren Oberhaupt lässt wissen, dass nur dein Fürwort die Tür öffnet.','Selbst werben',{ep:[0,2]});
Z('heir_ste','w','heirat','Brautpferde','{tat} {n} will die Tochter eines verbündeten Anführers holen. Der Vater verlangt Pferde, mehr, als {n} besitzt.','Die Pferde stellen',{g:['steppe']});
Z('heir_bue','w','heirat','Die Kaufmannstochter','{tat} {n} will eine Frau aus einem Handelshaus in {ort} heiraten. Am Hof rümpft man die Nase, und {er} bittet um deinen Segen samt Geschenk.','Den Segen geben',{ep:[2,4]});
/* Ruhe an der Grenze */
Z('ruhe1','w','ruhe','Die Nächte an der Grenze','{tat} {n} berichtet von Bauern bei {ort}, die nur noch bewaffnet aufs Feld gehen. {Er} verlangt Männer und Wälle.','Die Grenze besetzen');
Z('ruhe_gen','w','ruhe','Ein Heer braucht Schlaf','{tat} Nun sagt {n} ohne Umschweife: Die Männer sind müde. {Er} will feste Posten bei {ort}, bevor wieder marschiert wird.','Feste Posten einrichten',{ro:['gen']});
Z('ruhe_gov','w','ruhe','Verlassene Höfe','{n} zählt auf, wie viele Höfe um {ort} leer stehen. {tat} Ohne Wachen, sagt {er}, ziehen die Nächsten auch.','Wachen schicken',{ro:['gov']});
/* Makel: geizig */
Z('geiz1','m','geiz','Die Abrechnung','{n} hat jedes Seil und jeden Sack nachgezählt und will {seinen} Anteil, bevor {er} weiterarbeitet. {tat}','Den Anteil zahlen');
Z('geiz_gen','m','geiz','Die Beute bleibt im Zelt','Im Heer murrt man: {n} hat die Beute noch immer nicht verteilt. {tat} {Er} meint, sie stehe {ihm} zu.','Die Männer aus deiner Kasse bezahlen',{ro:['gen']});
/* Makel: jähzornig */
Z('zorn1','m','zorn','Der zerschlagene Krug','{n} hat im Zorn einen Schreiber blutig geschlagen. Dessen Familie steht vor deinem Tor. {tat} {Er} erwartet, dass du {ihn} deckst.','Die Familie entschädigen');
Z('zorn_gen','m','zorn','Ein Offizier weniger','{n} hat vor allen Männern einen Unterführer niedergeschlagen. {tat} Jetzt verlangt {er}, dass der Geschlagene gehen muss, nicht {er}.','Den Unterführer abfinden',{ro:['gen']});
/* Makel: trinkt */
Z('trunk1','m','trunk','Der Stuhl blieb leer','Zum dritten Mal ist {n} nicht zum Rat erschienen. {tat} Heute bittet {er}, nüchtern und leise, um Nachsicht und einen guten Arzt.','Den Arzt bezahlen');
Z('trunk_ant','m','trunk','Ungemischter Wein','Beim Gastmahl hat {n} den Wein ohne Wasser getrunken und einen Gesandten beleidigt. {tat} {Er} bittet dich, das mit Geschenken zu glätten.','Dem Gesandten Geschenke senden',{ep:[0,1]});
/* Makel: verschuldet */
Z('schuld1','m','schuld','Die Gläubiger','Drei Geldverleiher warten in deinem Vorraum, alle wegen {n}. {tat} {Er} bittet dich, ein einziges Mal, um Hilfe.','Die Schulden begleichen');
Z('schuld_gov','m','schuld','Die Provinzkasse','{n} hat sich beim Würfeln und beim Bauen am eigenen Haus übernommen. {tat} Bevor {er} in die Kasse greift, fragt {er} dich.','{Seine} Schulden tilgen',{ro:['gov']});
/* Makel: eitel */
Z('eitel1','m','eitel','Ein Fest für einen Mann','{tat} {n} findet, davon rede man zu wenig, und wünscht ein Fest mit {seinem} Namen an erster Stelle.','Das Fest ausrichten');
Z('eitel_bild','m','eitel','Das Standbild','{tat} {n} hat bereits einen Bildhauer bestellt. Fehlt nur deine Erlaubnis, das Werk in {ort} aufzustellen, und das Geld dafür.','Das Standbild bezahlen',{g:['med','alt','indien','amerika']});
Z('eitel_lied','m','eitel','Der Sänger','{n} hat einen Sänger mitgebracht, der {seine} Taten vorträgt, sehr lange und sehr frei. {tat} Nun soll er auf deine Kosten durchs Land ziehen.','Den Sänger entlohnen',{ep:[0,2]});
/* Makel: grausam */
Z('grau1','m','grausam','Die Pfähle am Weg','{n} hat in {ort} ohne Urteil strafen lassen, zur Abschreckung, wie {er} sagt. {tat} {Er} will, dass du es im Nachhinein billigst.','Es billigen und die Familien abfinden');
Z('grau_gen','m','grausam','Kein Pardon','Gefangene, die sich ergeben hatten, sind auf Befehl von {n} erschlagen worden. {tat} {Er} steht vor dir und bereut nichts.','{Ihn} decken und Blutgeld zahlen',{ro:['gen']});
/* Rivale */
Z('riv1','r','','Kühle am Hof','{n} grüßt knapp und geht früh. {tat} Zweimal hast du {ihn} hingehalten. Inzwischen sammelt {er} Leute um sich, die ebenfalls warten.','Sich mit ihm aussprechen und zahlen');
Z('riv_brief','r','','Ein abgefangener Brief','Deine Wachen bringen dir ein Schreiben von {n} an Fremde. Noch steht nichts darin, was den Kopf kostet. {tat}','{Ihn} mit Ehren zurückgewinnen');
Z('riv_gen','r','','Die Männer schauen auf ihn','Im Lager von {n} trinkt man auf den Feldherrn und nicht mehr auf dich. {tat}','Selbst ins Lager gehen und zahlen',{ro:['gen']});
Z('riv_fam','r','','Zwei Tische','{n} hält eigene Tafel, und wer dort sitzt, fehlt an deiner. {tat}','Versöhnung mit Geschenken',{ro:['fam']});
/* Ehrung */
Z('ehr1','e','','Ein letzter Wunsch','{n} ist grau geworden in deinem Dienst. {tat} Nun will {er} gehen, aber nicht leise.','Öffentlich ehren und ziehen lassen');
Z('ehr_rom','e','','Der Kranz','{tat} Der Rat schlägt vor, {n} mit Kranz und Umzug zu verabschieden. {Er} tut, als wäre {ihm} das unangenehm.','Den Umzug ausrichten',{g:['med'],ep:[0,0]});
Z('ehr_land','e','','Ein Haus auf dem Land','{tat} {n} träumt von Obstbäumen und ruhigen Morgen. {Er} bittet um {seinen} Abschied in Ehren.','Mit Landgut und Dank entlassen',{ep:[1,4]});
/* Putsch */
Z('put1','p','','Der Feldherr sammelt Getreue','{n} führt das Heer in {ort} nicht mehr nur in deinem Namen. {tat} Seine Forderung liegt auf dem Tisch, und jeder weiß, was eine Absage heißt.','Die Forderung erfüllen');
Z('put2','p','','Boten aus dem Lager','Offiziere von {n} melden, {er} habe die Eide der Männer auf sich selbst erneuern lassen. {tat}','Nachgeben, bevor er marschiert');}
function peSzene(p,k,key){const P=peS(),f=S.player,g=peGrp(f),e=ep();const L=PE_SZ.filter(z=>z.k===k&&(!key||z.key===key)&&(!z.g||z.g.includes(g))&&(!z.ep||e>=z.ep[0]&&e<=z.ep[1])&&(!z.ro||z.ro.includes(p.rolle))&&!(p.obj.sex==='f'&&['heir_adel','heir_ste','heir_bue'].includes(z.id)));
  const L4=L.filter(z=>P.used[z.id]==null||S.turn-P.used[z.id]>=40);if(L4.length)L.splice(0,L.length,...L4);else if(k!=='p')return null;
  if(!L.length)return null;const w=z=>(P.used[z.id]==null?100:S.turn-P.used[z.id])+((z.g?3:0)+(z.ro?2:0)+(z.ep?1:0));return L.sort((a,b)=>w(b)-w(a)||peHex(a.id+S.turn)-peHex(b.id+S.turn))[0];}
const PE_PREIS={amt:90,kommando:100,rache:60,bau:130,heirat:80,ruhe:90,geiz:70,zorn:70,trunk:60,schuld:120,eitel:80,grausam:80};
const PE_EFF={amt:[['adel',-4]],kommando:[],rache:[['rel',-15],['atk',.04,10]],bau:[['order',.5,15],['kul',20]],heirat:[['order',.5,8],['adel',-3]],ruhe:[['mann',5],['order',.5,8]],
  geiz:[],zorn:[],trunk:[],schuld:[],eitel:[['kul',20]],grausam:[['order',-.5,6]]};
const peKost=v=>Math.round(pk2Gold(v)/10)*10;
function peZiel(p){return p.rolle==='gen'?'Sein Heer bekommt einen neuen Feldherrn':p.rolle==='off'?'Das Amt wird frei':p.rolle==='gov'?`${REG[p.ort].name} steht ohne Statthalter`:'Vom Hof hörst du nichts mehr von ihm';}
function peVerratTxt(p){return p.rolle==='gen'?`In 3 Runden geht er${p.ort.units.length>1?' und nimmt eine Einheit mit':''}`:p.rolle==='off'?`In 3 Runden verlässt er den Hof, ${peKost(60)} Gold fehlen danach`:p.rolle==='gov'?`In 3 Runden legt er sein Amt nieder, Unruhe +1 in ${REG[p.ort].name}`:peV(p.obj,'In 3 Runden verlässt {er} den Hof im Zorn und kann nach einem Thronwechsel nach der Krone greifen');}
function peLoy(p,d){const o=p.obj;if(p.rolle==='gen'){fhMig(o);o.loy=clamp(o.loy+d,0,100);if(d>0)o.amb=Math.max(0,o.amb-d/2);}else if(p.rolle==='gov'){govMigrate(o);o.loy=clamp(o.loy+d,0,100);}else if(p.rolle==='off'){minMigrate(o);o.loy=clamp(o.loy+d,0,100);}else if(d>0){o.loyal=1;o.groll=0;}}
function peWelt(p,L){const q=p.obj.pe,c={x:q.x,pi:peOrt(p)};for(const[k,v,d]of L){if((k==='rel')&&!c.x)continue;if(k==='mann'&&c.pi==null)continue;KE_FX[k](S.player,c,v,d,p.n);}}
const peWeltTxt=(p,L)=>{const q=p.obj.pe,c={x:q.x,pi:peOrt(p)};return L.length?keTxt(L.filter(([k])=>!(k==='rel'&&!c.x||k==='mann'&&c.pi==null)),c):'';};
// Ende eines Weges: ein Satz im Buch des Reiches
const PE_ENDE={alter:p=>`${p} ist alt geworden und gestorben`,schlacht:p=>`${p} ist in der Schlacht gefallen`,verrat:p=>`${p} hat sich im Zorn von dir losgesagt`,ehre:p=>`${p} wird in Ehren verabschiedet`,weg:p=>`${p} scheidet aus deinem Dienst`,bann:p=>`${p} geht in die Verbannung`};
// Kurze Würdigung: was geschah, woher er kam, woran man sich erinnert
function peBuch(n,rang,art,q,E,o){const s=PE_ENDE[art](`${rang} ${n}`),P=peS(),w=art==='weg'&&!(q&&q.erf)?'':peWuerde(n,q,E);try{chronAdd(art==='ehre'?'hero':'hist',`${s}.${w}`);}catch(e){}addLog(s+'.'+w,true,art==='ehre'?'good':art==='weg'?'info':'bad');if(art!=='weg')peGedenk(n,rang,art,q,E,o);P.buch=(P.buch||[]).concat([{t:S.turn,art,s}]).slice(-20);}
function peRaus(p,art){const f=S.player,q=p.obj.pe,P=peS(),rang=peRang(p),E=Object.assign({},P.L[q.id],{hk:peHerkunft(p),rolle:p.rolle});q.ende=art;delete P.L[q.id];if(P.q&&P.q.id===q.id)P.q=null;
  if(art==='verrat'&&peAbfall(p));
  else if(p.rolle==='gen'){const a=p.ort;if(art==='verrat'&&a.units.length>1)a.units.pop();if(a.gen===p.obj)fhNewGen(a,p.obj);}
  else if(p.rolle==='off'){delete S.fac[f].hof[p.ort];if(art==='verrat')S.fac[f].gold-=Math.min(Math.max(0,S.fac[f].gold),peKost(60));}
  else if(p.rolle==='gov'){delete govsOf(f)[p.ort];if(art==='verrat')for(const pi of regOwn(f,p.ort))S.prov[pi].unrest=Math.min(6,(S.prov[pi].unrest||0)+1);}
  else if(art==='verrat'){p.obj.groll=1;p.obj.loyal=0;}
  peBuch(p.n,rang,art,q,E,p.obj);peFrisch();}
function peAntwort(p,sz,art){const o=p.obj,q=o.pe,f=S.player;q.last=art;q.nx=S.turn+20;let m='';const G=PE_GAB[sz.key];
  if(sz.k==='e'){if(art==='erf'){peWelt(p,[['order',1,10]]);peRaus(p,'ehre');return`${p.n} geht in Ehren.`;}if(art==='abl'){peLoy(p,-10);q.nx=S.turn+60;}return art==='ver'?`${p.n} bleibt vorerst.`:`${p.n} bleibt im Dienst.`;}
  if(sz.k==='r'){q.rsz=S.turn;if(art==='erf'){peGut(p,'Du hast dich mit {ihm} ausgesprochen, als es fast zu spät war.',20);q.erf++;m=`${p.n} reicht dir die Hand.`;}else if(art==='abl'){if((q.vz||[]).length<2)peZeichen(p);q.ab=S.turn+3;addLog(`${p.n} bricht mit dir. ${peVerratTxt(p)}.`,true,'bad');m=`${p.n} bricht mit dir.`;}else m=`${p.n} bleibt verbittert.`;peFrisch();return m;}
  if(art==='erf'){q.st='treu';q.vt=0;q.kr=0;q.vz=[];q.erf++;peLoy(p,25);if(G)peMerk(p,G[0],1);if(PE_ECHO['w_'+sz.key])peSaat('w_'+sz.key,18+peHex(p.n)%8,{id:q.id});
    if(sz.k==='p'){o.pw=null;o.pcd=S.turn+20;peLoy(p,5);}
    else{peWelt(p,PE_EFF[sz.key]);if(sz.k==='w'){if(sz.key==='kommando'&&p.rolle==='gen')genXP(p.ort,150);else if(sz.key==='kommando')peWelt(p,[['mann',4]]);if(sz.key==='heirat'&&p.rolle==='fam'&&!o.sp&&!o.bet)try{dynWed(f,o,null);}catch(e){}Object.assign(q,peWunsch(p,q.w));}else q.mz=S.turn+25;}
    m=`${p.n} steht treu zu dir.`;}
  else if(art==='ver'){q.vt++;peLoy(p,-5);peMerk(p,'Du hast {ihn} warten lassen.',-1);if(q.vt>=2){peRival(p);q.nx=S.turn+10;m=`${p.n} fragt kein drittes Mal.`;}else{if(q.st==='treu')q.st='';q.nx=S.turn+PE_ABSTAND;m=`${p.n} wartet.`;}}
  else{if(q.st==='treu')q.st='';q.vt=0;q.kr=(q.kr||0)+.75;q.kt=S.turn;peLoy(p,-15);if(G)peMerk(p,G[1],-1);if(sz.k==='w')peSaat('w_nein',17,{id:q.id});peWelt(p,[['order',-.5,6]]);if(sz.k==='p')o.amb=Math.min(100,(o.amb||0)+5);else if(sz.k==='w'){if(sz.key==='rache')peWelt(p,[['rel',5]]);Object.assign(q,peWunsch(p,q.w));}if(q.kr>=1.5)peRival(p);m=`${p.n} nimmt es zur Kenntnis.`;}
  peFrisch();return m;}
function peFolge(p,sz){const q=p.obj.pe,o=p.obj,er=s=>peV(o,s),L={};const dz=(...x)=>x.filter(Boolean).join('. ')+'.';
  if(sz.k==='e')return{erf:dz('Ordnung +1 für 10 Runden',peZiel(p),'Ein Satz im Buch des Reiches'),ver:er('{Er} bleibt und fragt später wieder.'),abl:er('{Er} dient weiter, aber gekränkt.')};
  if(sz.k==='r')return{erf:er('Ihr sprecht euch aus. {Er} steht wieder zu dir.'),ver:er('{Er} bleibt verbittert und sucht sich andere Freunde.'),abl:dz(peVerratTxt(p))};
  if(sz.k==='p')return{erf:er('Die Putschgefahr ist vorbei, {er} steht wieder zu dir.'),ver:`Die Gefahr bleibt: In 3 Runden greift er vielleicht nach der Krone.${q.vt>=1?' Ein drittes Mal fragt er nicht.':''}`,abl:'Er ist gekränkt, Ordnung −0,5 für 6 Runden. In 3 Runden greift er vielleicht nach der Krone.'};
  const w=sz.k==='w';
  return{erf:dz(er('{Er} steht fest zu dir'),peWeltTxt(p,PE_EFF[sz.key]),w&&sz.key==='kommando'?(p.rolle==='gen'?'Feldherr +150 Erfahrung':peWeltTxt(p,[['mann',4]])):'',w?'':'Der Makel ruht 25 Runden'),
    ver:q.vt>=1?er('Zum zweiten Mal vertröstet: {Er} wendet sich von dir ab.'):er('{Er} wartet. Ein zweites Mal wartet {er} nicht.'),
    abl:dz(er('{Er} ist gekränkt'),peWeltTxt(p,[['order',-.5,6]].concat(w&&sz.key==='rache'?[['rel',5]]:[])),q.st==='treu'?er('Das Vertrauen ist angeschlagen'):'',w?'':'Der Makel wirkt weiter')};}
function peEreignis(p,sz){const F=peFolge(p,sz),tat0=/\{tat\}/.test(sz.s)?peTat(p):'',tl=tat0?peTat.L:[];
  // Steht die Tat am Anfang, trägt sie den Namen: „Bostar hat dir eine Stadt erobert. Er will …“
  let tat=tat0,st=sz.s;if(tat0&&/^\{tat\} (Nun sagt )?\{n\}/.test(st)){const m=/^(Er|Sie)(?= )/.exec(tat0)||/ (er|sie)(?= )/.exec(tat0);if(m){tat=tat0.slice(0,m.index)+(m[0][0]===' '?' ':'')+p.n+tat0.slice(m.index+m[0].length);st=st.replace(/^\{tat\} \{n\}/,'{tat} {Er}').replace(/^\{tat\} Nun sagt \{n\}/,'{tat} Nun sagt {er}');}}
  const fill=(s,k)=>peFuell(p,s===sz.s?st:s,{tat},k);
  const preis=sz.k==='r'?150:sz.k==='e'?60:sz.k==='p'?110:PE_PREIS[sz.key];
  return{id:'pe_'+sz.id,img:peBild(sz),tl,pb:sz.k==='r'||sz.k==='p'?'bruch':sz.key==='amt'||sz.key==='kommando'||sz.k==='e'?'wunsch':'',eb:`${peRang(p)} · ${p.n}`,title:()=>fill(sz.t,1),text:()=>fill(sz.s),
    opts:[{label:fill(sz.a,1),cost:()=>peKost(preis),desc:()=>F.erf,fx:()=>peAntwort(p,sz,'erf')},
      {label:sz.k==='r'?'Abwarten':'Vertrösten',desc:()=>F.ver,fx:()=>peAntwort(p,sz,'ver')},
      {label:sz.k==='r'?'Mit ihm brechen':sz.k==='e'?'Weiterdienen lassen':'Ablehnen',desc:()=>F.abl,fx:()=>peAntwort(p,sz,'abl')}]};}
const peFrei=()=>S.turn-peS().t>=PE_ABSTAND;
function peTakt(art){const P=peS();P.pz=art==='ke'?0:(P.pz||0)+1;P.t=S.turn;P.last=art;P.hist=P.hist.concat([S.turn]).slice(-60);}
// Wer ist dran? Putsch vor Rivale vor Ehrung, sonst wer am längsten wartet: abwechselnd Wunsch und Makel
function pePlan(){const P=peS();if(P.q&&(P.q.ohne||peFinde(P.q.id)))return;P.q=null;if(S.turn<PE_START||!peFrei())return;// erst planen, wenn der Takt frei ist: sonst käme der Vertröstete nie zum Zug
  const L=peListe().filter(p=>!(p.obj.pe.ab)&&p.obj.pe.nx<=S.turn&&!(p.rolle==='gen'&&p.obj.pw!=null)),ernst=L.some(p=>p.obj.pe.st==='rival'),wart=L.some(p=>p.obj.pe.vt),ehrt=L.some(p=>p.obj.pe.st==='treu'&&(S.turn-p.obj.pe.seit>=30||p.obj.pe.a>=58));
  // Verbitterte zuerst, dann was wiederkehrt, dann wer schon einmal wartet, dann neue Geschichten; jede dritte Entscheidung bleibt ein Wunsch
  const g=ernst?null:peGWahl()||(!ehrt&&!wart&&(P.nw||0)%3!==2||!L.length?peGNeu():null);if(g){P.q={id:g.p?g.p.obj.pe.id:null,sz:g.z.id,c:g.c,ohne:g.p?0:1,neu:g.z.folge?0:1};return;}if(!L.length)return;
  const rang=p=>{const q=p.obj.pe;return q.st==='rival'?0:q.st==='treu'&&(S.turn-q.seit>=30||q.a>=58)?1:q.vt?1.5:q.kr?1.7:2;}/* Gekränkte melden sich eher wieder */;L.sort((a,b)=>rang(a)-rang(b)||(a.obj.pe.z||0)-(b.obj.pe.z||0)||peHex(a.n+S.turn)-peHex(b.n+S.turn));
  for(const p of L){const q=p.obj.pe,r=rang(p);let sz=null;if(r===0)sz=peSzene(p,'r');else if(r===1)sz=peSzene(p,'e');
    if(!sz){if(q.w==='rache'&&!(q.x&&alive(q.x)&&provsOf(q.x).length))Object.assign(q,peWunsch(p,'rache'));const K=q.k%2&&peMakelAn(q)?['m','w']:['w','m'];for(const k of K){if(k==='m'&&!peMakelAn(q))continue;sz=peSzene(p,k,k==='w'?q.w:q.m);if(sz)break;}}
    if(sz){P.q={id:q.id,sz:sz.id};return;}}}
function peRunde(){if(!peAn()||quietStart()||S.turn<PE_START-3)return;const P=peS(),f=S.player,dy=AGE_TURN();peFrisch();
  // Wer fehlt? Wechsel des Amts mitnehmen, sonst Ende mit einem Satz
  {for(const a of S.armies)if(a.f===f)genOf(a);hofOf(f);const A=peAlle();for(const id in P.L){const E=P.L[id];let p=A.find(x=>x.obj.pe&&x.obj.pe.id===+id);
    if(!p){const n=A.find(x=>x.n===E.n&&!x.obj.pe);if(n&&E.q){n.obj.pe=E.q;E.rolle=n.rolle;p=n;}}
    if(p){peGanz(p);E.q=Object.assign({},p.obj.pe);E.ln=S.logN||0;E.rang=peRang(p);E.rolle=p.rolle;E.hk=peHerkunft(p);E.o={face:p.obj.face,e:p.obj.e,kp:p.obj.kp,sex:p.obj.sex};continue;}
    const tot=E.fe||S.log.some(x=>x.n>E.ln&&x.t.includes(E.n)&&/gefallen|in der Schlacht/.test(x.t)),art=E.e<ep()?'alter':tot?'schlacht':S.log.some(x=>x.n>E.ln&&x.t.includes(E.n)&&/sagt sich los|ruft zum Putsch|ruft er sich zum Herrscher/.test(x.t))?'verrat':'weg';
    delete P.L[id];if(P.q&&P.q.id===+id)P.q=null;if(art==='schlacht'||art==='verrat'||E.q&&(E.q.erf||E.q.vt||E.q.last))peBuch(E.n,E.rang||'Dein Diener',art,E.q,E,E.o);}}
  peWahl();
  for(const p of peListe()){const q=p.obj.pe,E=P.L[q.id];
    if(q.ab&&S.turn>=q.ab||peKette(p)){peRaus(p,'verrat');continue;}
    if(p.rolle!=='fam'){q.a+=dy/4;
      if(q.a>=62&&!q.warn){q.warn=S.turn;addLog(`${p.n} (${peRang(p)}) wird alt und kränkelt.`,true,'warn');}
      else if(q.warn&&q.a>=66&&S.turn-q.warn>=4&&!((q.vt||q.st==='rival')&&S.turn-q.warn<50)/* offene Geschichten gehen erst zu Ende */&&Math.random()<deathRisk({age:q.a})){peRaus(p,'alter');continue;}}
    if(!E.q)E.q=Object.assign({},q);E.rang=peRang(p);}
  peWahl();{const n=provsOf(f).length;if(P.pn!=null&&n<P.pn)P.vl=S.turn;P.pn=n;}peEcho();peFrisch();pePlan();}
// Vor den Ereignissen der Runde: Ereignisketten teilen sich den Takt mit den Personen
function peVor(){if(!peAn())return;const P=peS();let offen=peFrei();const Q=(S.chainQ||[]).filter(c=>c.f===S.player&&/^ke_/.test(c.id)&&c.at<=S.turn);
  for(const c of Q){const H=HIST.find(x=>x.id===c.id);if(!H||H.gilt&&!H.gilt(c.c||{}))continue;if(offen&&!(P.q&&((P.pz||0)<2||/^put/.test(P.q.sz)))){offen=false;peTakt('ke');}else c.at=S.turn+1;}}
function peZeig(done){if(!peAn()){done();return;}const P=peS();if(!P.q||!peFrei()||!evFrei()){done();return;}const x=P.q;P.q=null;const p=x.ohne?null:peFinde(x.id),gz=PE_G.find(z=>z.id===x.sz),sz=gz||PE_SZ.find(z=>z.id===x.sz);
  if(!p&&!x.ohne||!sz||sz.k==='p'&&p.obj.pw==null||quietStart()){done();return;}
  peTakt('pe');P.used[sz.id]=S.turn;if(p){p.obj.pe.z=S.turn;if(!gz)p.obj.pe.k++;}if(!gz||x.neu)P.nw=(P.nw||0)+1;
  const E=gz?peGEreignis(gz,p,x.c||{}):peEreignis(p,sz);if(E.tl){P.ts=P.ts||{};for(const k in P.ts)if(S.turn-P.ts[k]>45)delete P.ts[k];for(const q of E.tl)P.ts[peHex(q)]=S.turn;}showEvent(E,{},done);peDialog(p,E,x.c);}
// Gemälde des Kulturraums und Porträt ins Bild der Szene
function peDialog(p,E,c){const d=$('#dialog');if(!d||p&&!p.obj.pe)return;d.classList.add('pedlg');const b=document.querySelector('#dialog .ephero, #modal .ephero');
  if(b&&E&&E.pb){const n=['wunsch','bruch'].includes(E.pb)?peGemalt(E.pb):null,u=n&&pkUrl(n);if(u)b.style.backgroundImage=`url('${u}')`;else if(n)b.dataset.sys=n;}
  const bild=p?peGesicht(p):hofImg({f:S.player,n:c&&c.kn||'',face:1,e:ep()}),w=document.createElement('div');w.className='pekopf';w.innerHTML=`${bild}${p?`<p>${E&&E.tl&&E.tl.some(x=>x.includes(peHerkunft(p).slice(4)))?'':`<b>${esc(peHerkunft(p))}.</b> `}<span>${esc(peEigen(p.obj.pe))}. ${esc(peVerhalten(p))}</span></p>`:c&&c.n?`<p><b>${esc(c.kn)}</b>, Sohn von ${esc(c.n)}</p>`:''}`;
  if(b&&$('#modal').classList.contains('vbild')){b.after(w);return;}   // großer Schirm: das Gemälde füllt alles, der Mensch steht über dem Text
  if(b){const h=document.createElement('div');h.className='pebild';b.before(h);h.append(b,w);}else d.prepend(w);}
const peGesicht=p=>p.obj.pe.kp?hofImg({kp:p.obj.pe.kp}):p.rolle==='gen'?genPortrait(p.ort,''):p.rolle==='gov'?hofImg(govKopfM(p.obj)):p.rolle==='fam'?hzPort(S.player,p.obj):minPort(p.obj,'');
function peAufgerieben(a){if(a&&!a.units.length&&S.pe&&S.pe.L&&a.f===S.player&&a.gen&&a.gen.pe&&S.pe.L[a.gen.pe.id])S.pe.L[a.gen.pe.id].fe=1;}
{const _al=applyLoss;applyLoss=function(a){const r=_al.apply(this,arguments);try{peAufgerieben(a);}catch(e){}return r;};
 const _ca=concludeAttack;concludeAttack=function(ctx){const r=_ca.apply(this,arguments);try{peAufgerieben(ctx.a);for(const d of ctx.defArmies)peAufgerieben(d);}catch(e){}return r;};
 const _n=newRound;newRound=function(){const r=_n.apply(this,arguments);try{peRunde();}catch(e){console.warn('Personen',e);}return r;};
 const _e=runEvents;runEvents=function(done){try{peVor();}catch(e){console.warn('Personen',e);}_e(()=>{try{peZeig(done);}catch(e){console.warn('Personen',e);done();}});};
 const _c=closeModal;closeModal=function(){try{$('#dialog').classList.remove('pedlg');}catch(e){}return _c.apply(this,arguments);};
 // Ehrgeiz der Feldherren läuft für diese Leute über die Szene: kein zweites Fenster, und gewarnt wird nur, wenn der Takt frei ist
 const _f=fhRound;fhRound=function(){if(!peAn()||!S.pe||!S.pe.L)return _f.apply(this,arguments);const T=peListe().filter(p=>p.rolle==='gen');let frei=peFrei();
   for(const p of T){const G=p.obj;if(G.pw!=null)continue;if(frei&&fhOk(p.ort)&&fhDanger(p.ort)&&!(G.pcd>S.turn)){frei=false;continue;}G.pcd=Math.max(G.pcd||0,S.turn+1);}
   const r=_f.apply(this,arguments);const Q=S.pk2&&S.pk2.q;if(Q)for(let i=Q.length-1;i>=0;i--){if(Q[i].k!=='feld')continue;const p=T.find(p=>p.ort.id===Q[i].aid&&p.obj.pw!=null);if(!p)continue;const sz=peSzene(p,'p');if(sz){Q.splice(i,1);peS().q={id:p.obj.pe.id,sz:sz.id};}}return r;};
 // Ein ehrgeiziger Amtsträger aus dem Kreis geht nicht mehr stillschweigend
 const _h=hofRound;hofRound=function(f){const L=[];if(peAn()&&f===S.player&&S.pe&&S.fac[f].hof)for(const o of OKEYS){const m=S.fac[f].hof[o];if(m&&m.pe&&!m.pe.ende)L.push([o,m]);}const r=_h.apply(this,arguments);for(const[o,m]of L)if(!S.fac[f].hof[o])S.fac[f].hof[o]=m;return r;};
 // Die Hofforderung des Sohnes (Lehen) kommt für die ausgewählte Person über ihren Wunsch
 const E=DYN_EV.find(x=>x.id==='lehen');if(E){const c=E.ctx;E.ctx=f=>{const r=c(f);if(!r)return r;if(PE_AN&&f===S.player&&S.pe&&S.pe.L){const k=dynFind(f,r.id);if(k&&k.pe&&S.pe.L[k.pe.id])return null;}return r;};}
 const st=document.createElement('style');st.textContent=`.pez{display:block;font:italic 500 14.5px/1.3 Alegreya,serif;color:#d9c493;margin-top:3px}.pez b{font-style:normal;color:#a5cf80}.pez.riv b{color:#e58a62}
#dialog.pedlg{max-width:680px}.pebild{position:relative;margin-bottom:8px}.pebild .ephero{margin-bottom:0!important}.pekopf{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:12px;padding:24px 10px 8px;background:linear-gradient(transparent,#0d0a07e8 70%)}.pekopf img{width:84px;height:106px;border-radius:8px;border:2px solid #b08a48;box-shadow:0 4px 14px #000a;flex:none;background:#211a12}.pekopf p{margin:0!important;font-size:15.5px;line-height:1.3;color:#f0e3c4;text-shadow:0 1px 4px #000}.pekopf b{color:#ffdf9a}
.hzu .pez{font-size:17px;margin-top:10px}
#modal.vbild #dialog.pedlg>.pekopf{position:static;background:none;padding:0;margin:0 0 12px!important;align-items:center;gap:16px}#modal.vbild .pekopf img{width:104px;height:130px}#modal.vbild .pekopf p{font-size:17px;line-height:1.35}
@media (max-height:560px) and (orientation:landscape){#dialog.pedlg{display:grid;grid-template-columns:168px minmax(0,1fr);grid-auto-rows:min-content;column-gap:12px;align-content:start;width:min(800px,96vw)!important;max-width:96vw!important;max-height:98vh!important;padding:10px!important}#dialog.pedlg>*{grid-column:2;margin:0!important;min-width:0}#dialog.pedlg .pebild{grid-column:1;grid-row:1/span 4;align-self:stretch;min-height:140px}#dialog.pedlg .pebild .ephero{position:absolute;inset:0;height:auto!important;min-height:0!important;margin:0!important;border-radius:10px}#dialog.pedlg .pekopf{top:0;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;padding:6px;text-align:center;border-radius:10px}#dialog.pedlg .pekopf img{width:60px;height:72px}#dialog.pedlg .pekopf p{font-size:12.5px}#dialog.pedlg .pekopf p b+span{display:none}#dialog.pedlg h2{font-size:18px;line-height:1.15;margin:0 0 3px!important}#dialog.pedlg p.eyebrow{font-size:11.5px;letter-spacing:.04em}#dialog.pedlg .sub{display:none}#dialog.pedlg>p{font-size:14px;line-height:1.25}#dialog.pedlg .list{grid-column:1/-1;margin-top:8px!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#dialog.pedlg .rcard{margin:0;padding:6px 8px;min-height:44px}#dialog.pedlg .rcard b{font-size:14.5px}#dialog.pedlg .rcard small{font-size:12px;line-height:1.2}}`;document.head.appendChild(st);}
