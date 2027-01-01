/* ===================== Mittelalter: Rom, Byzanz und die Nachbarn um 900 (31.12.) =====================
   Anlass: Der Kaiser Roms hieß nach dem Wechsel „Signore von Rom“ oder „König von Italien“, am Hof saßen um 900 „Ludovico Medici“ und „Francesco Farnese“
   mit Barett und Halskrause, Byzanz führte ein „Archon“ und Frankreich ein „Fürst von Königreich Frankreich“.
   Nur freies Spiel. Befund und Quellen: dev/docs/befund_epoche2.md */
{const Q=(e,m,s,k,f)=>({e:[e,2],frei:1,m:m.split(','),s:s.split(','),k:k.split(','),f:f.split(',')});
 // Stadtadel Roms im 10. und 11. Jahrhundert
 const rom=Q(2,'Theophylakt,Alberich,Crescentius,Johannes,Gregor,Benedikt,Sergius,Demetrius,Stephan,Leo,Georg,Petrus,Adrian,Romanus',
  'von Tusculum,Crescenzi,Frangipani,Pierleoni,Conti,Savelli,Annibaldi,Tebaldi,Corsi,Cenci,von Palestrina,vom Aventin,vom Caelius',
  'Konstantin,Leo,Johannes,Theodor,Alberich,Anastasius,Gregor,Markian,Valentin,Romanus,Hadrian,Julian','Marozia,Theodora,Stefania,Konstantia,Tullia,Rogata,Emilia,Theodoranda');
 for(const k of['rom','westrom'])(VN[k]=VN[k]||[]).unshift(rom);
 // Ostrom ohne Umbenennung: dieselben Geschlechter wie Byzanz
 const b=(VN.byzanz||[]).find(x=>x.e[0]<=2&&x.e[1]>=2);if(b)(VN.ostrom=VN.ostrom||[]).unshift(Object.assign({},b,{e:[2,3],frei:1}));
 HAUS.rom[2]=HAUS.westrom[2]=['Haus des Theophylakt','Tusculum','Crescentier','Frangipani'];HAUS.ostrom[2]=HAUS.byzanz[2];}
// ---------- Kaiser bleibt Kaiser ----------
const KAISER_MA={rom:'des Römischen Reichs',westrom:'im Westen',ostrom:'der Rhomäer',byzanz:'der Rhomäer',rhomaeer:'der Rhomäer',hrr:'des Heiligen Römischen Reichs'};
const kaiserMa=f=>spFrei()&&ep()>=2&&!!KAISER_MA[facPid(f)];
const byzMa=f=>spFrei()&&ep()===2&&['ostrom','byzanz'].includes(facPid(f));
const romMa=f=>spFrei()&&ep()===2&&['rom','westrom'].includes(facPid(f));
/* Reiche, deren Name schon sagt, wer dort herrscht. r: ab dieser Rangstufe gilt wieder der erworbene Titel, 4: nie */
const MIN_TITEL={fatimiden:['Kalif',4],abbasiden:['Kalif',4],cordoba:['Kalif',4],angelsachsen:['König',2],wessex:['König',2],mercia:['König',2],northumbria:['König',2],asturien:['König',2],aragon:['König',2],schottland:['König',2],daenemark:['König',2],wikinger:['König',2],sveakoenige:['König',2],kroatien:['König',2],italien:['König',2]};
const NAMEN_TITEL=[['Königreich ','König',2],['Großfürstentum ','Großfürst',2],['Großherzogtum ','Großherzog',2],['Herzogtum ','Herzog',1],['Fürstentum ','Fürst',1],['Emirat ','Emir',1],['Sultanat ','Sultan',2]];
function namTitel(f){if(!spFrei()||ep()<2)return null;{const N=nzTitel(f)||napTitel(f);if(N)return N;}const n=FACTIONS[f].name;if(ep()===2){const M=MIN_TITEL[facPid(f)];if(M&&!fremdCul(f))return{t:M[0],r:M[1],w:{Kalif:'Kalifat',König:'Königreich'}[M[0]],g:/^(Kalifat|Königreich) /.test(n)?'von '+n.replace(/^(Kalifat von|Königreich) /,''):dessen(n)};}
  for(const[a,t,r]of NAMEN_TITEL)if(n.startsWith(a))return{t,r,w:a.trim(),g:'von '+n.slice(a.length).replace(/^von /,'')};return null;}
// Rom unter dem Papst: Alberich herrschte 932 bis 954 als „Fürst und Senator aller Römer“, vor ihm Theophylakt als Patricius
function maTitel(f){if(kaiserMa(f)){const t=KAISER_MA[facPid(f)]==='der Rhomäer'?'Basileus':'Kaiser';return[[t,t,t,t],['Kaiserreich','Kaiserreich','Kaiserreich','Kaiserreich']];}
  if(!spFrei()||ep()!==2)return null;const p=facPid(f);
  if(p==='kirchenstaat')return[['Patricius','Patricius','Princeps','Princeps'],['Patrimonium Petri','Patrimonium Petri','Fürstentum','Fürstentum']];
  if(p==='sizilien_kgr')return[['Graf','Herzog','König','König'],['Grafschaft','Herzogtum','Königreich','Königreich']];
  if(p==='langobarden')return[['Fürst','Herzog','König','König'],['Fürstentum','Herzogtum','Königreich','Königreich']];return null;}
// ---------- Ämter ----------
const OFF_MA={byz:{kanzler:'Logothet der Staatskasse',marschall:'Domestikos der Scholen',gelehrter:'Protasekretis',baumeister:'Baumeister',diplomat:'Logothet des Dromos',heermeister:'Stratopedarch',statthalter:'Parakoimomenos',gov:'Strategos'},
 rom:{kanzler:'Arcarius',marschall:'Magister Militum',gelehrter:'Protoscriniar',baumeister:'Magister Operum',diplomat:'Legat',heermeister:'Comes Stabuli',statthalter:'Vestararius',gov:'Dux'},
 papst:{kanzler:'Arcarius',marschall:'Bannerträger der Kirche',gelehrter:'Protoscriniar',diplomat:'Legat',heermeister:'Magister Militum',statthalter:'Vestararius',gov:'Rektor'},
 sizilien:{marschall:'Marschall',gelehrter:'Hofkaplan',diplomat:'Gesandter',heermeister:'Ammiratus',statthalter:'Großjustitiar',gov:'Justitiar'},
 eu:{marschall:'Marschall',gelehrter:'Hofkaplan',diplomat:'Gesandter',heermeister:'Bannerherr',statthalter:'Seneschall',gov:'Graf'}};
function maAmt(o,f){const p=facPid(f),g=byzMa(f)?'byz':romMa(f)?'rom':p==='kirchenstaat'?'papst':p==='sizilien_kgr'?'sizilien':KOPF_EU.has(facCul(f))?'eu':null;return g?OFF_MA[g][o]||null:steppeAmt(o,f);}
const maFeldherr=f=>nzFeldherr(f)||napFeldherr(f)||(byzMa(f)?'Turmarch':romMa(f)?'Tribun':null);
// ---------- Staatsform ----------
function staatsformMa(f){if(nzFrei())return staatsformNz(f);if(napFrei())return staatsformNap(f);if(!spFrei()||ep()!==2)return null;if(byzMa(f))return'Kaiserreich, in Themen geteilt';if(romMa(f))return'Kaiserreich';if(facPid(f)==='kirchenstaat')return'Patrimonium Petri';if(facPid(f)==='venedig')return'Republik unter dem Dogen';
  return{chinesisch:'Kaiserreich',japanisch:'Kaiserhof',koreanisch:'Königreich',suedostasiatisch:'Königreich',indisch:'Königreich',steppe:'Khanat',arabisch:'Kalifat und Emirate',persisch:'Emirat',berber:'Emirat',semitisch:'Emirat',aegyptisch:'Emirat',punisch:'Emirat',afrikanisch:'Königreich',habescha:'Königreich'}[facCul(f)]||null;}
// ---------- Reformen: In Rom und Byzanz gab es keine Lehnsordnung ----------
const REF_MA={byz:{lehnsrecht:'Soldatengüter',stadtrecht:'Buch des Eparchen',ritter:'Garde der Tagmata'},rom:{lehnsrecht:'Neues Kaiserrecht',stadtrecht:'Zünfte der Stadt',ritter:'Miliz der Scholen'}};
const refName=(r,f)=>{const g=byzMa(f)?'byz':romMa(f)?'rom':null;return g&&REF_MA[g][r.id]||r.n;};
/* ---------- Gesichter: vorhandene Bilder, deren Kleidung um 900 bis 1300 möglich ist. Barett, Halskrause und Uniform bleiben draußen ---------- */
const MA_KOPF={latein:['gp_e2_0','gp_e2_1','vm_latein_x1','vm_nordisch_m1'],griechisch:['vm_griechisch_m1','gp_e1_1','vm_kaukasisch_m1','vm_latein_x1'],germanisch:['gp_e2_0','gp_e2_1','vm_nordisch_m1']};
const MA_ERSATZ={latein:['vm_iberisch_x1','hof_berater_orient','vm_griechisch_m1','vm_kaukasisch_m1','hof_berater_rom','vm_thrakisch_x1'],griechisch:['hof_berater_orient','vm_iberisch_x1','gp_e2_0','gp_e2_1','vm_nordisch_m1','vm_thrakisch_x1'],
 germanisch:['vm_keltisch_m1','vm_iberisch_x1','hof_berater_orient','vm_nordisch_x1','vm_germanisch_x1','vm_kaukasisch_m1']};
const maKopf=(f,L)=>spFrei()&&L[bildCul(f)]||null;
// Der Hof von Byzanz tagt im Marmorsaal, nicht unter Kreuzrittern in der gotischen Halle
const maSaal=()=>byzMa(S.player)?'img/ev_thron_a1.webp':null;
// Bildpakete früh holen, sonst zeigt das erste Öffnen von Stadt und Hof das Ersatzbild
function maVorladen(){if(!S||!spFrei()||ep()<2||ep()>3)return;if(ep()===3)nzVorladen();setTimeout(()=>{try{const c=capitalOf(S.player);if(c!=null)stzBild(c);maSaal();}catch(e){}},1500);}
// ---------- Nach einem Sprung von Jahrzehnten hat der neue Herrscher Frau und Kinder, sonst erlischt sein Haus mit ihm ----------
function familieNach(f){const D=S.fac[f]&&S.fac[f].dyn;if(!D||D.pu||istRep(f)||!D.ruler||D.kids.length||D.ruler.age<22)return;const r=D.ruler,da=new Set([r.n].concat(D.kin.map(k=>k.n))),nam=p=>{p.e=ep();for(let i=0;i<8;i++){orName(p,f);if(!da.has(p.n))break;}da.add(p.n);return p;};
  if(r.age>58)r.age=50+Math.floor(Math.random()*9);
  if(!r.sp){const sp=nam(newPerson(r.sex==='m'?'f':'m',clamp(r.age-6,18,44)));sp.from=null;r.sp=einheirat(sp,f)||sp;}
  const alt=Math.max(2,Math.min(r.age-20,24));for(let i=0;i<2;i++){const k=nam(newPerson(i?(Math.random()<.5?'f':'m'):(Math.random()<.75?'m':'f'),Math.max(1,Math.round(alt*(i?.45:.9)))));if(k.age>=16)adultTraits(k);D.kids.push(k);}}
function familienNach(jahre){if(!spFrei()||jahre<25)return;for(const f of PLAYABLE)if(f!=='horde'&&S.fac[f]&&S.fac[f].alive)try{familieNach(f);}catch(e){console.warn('Familie',e);}}
// Laufende Spielstände: Bewerber mit falschen Namen neu ausrufen, Namen von Hof und Haus des Spielers bleiben. Einmal je Spielstand
function mittelalterHeilen(){if(!spFrei()||S.mp||ep()!==2||S.e2heil)return;S.e2heil=1;const F=S.fac[S.player];if(F&&F.alive&&(romMa(S.player)||byzMa(S.player))){F.cand=null;F.govC={};}}
// ---------- Kapitel: prüfen, was der Spieler wirklich hält ----------
function maKapitel(f){if(nzFrei())return nzKapitel(f);if(napFrei())return napKapitel(f);if(!spFrei()||ep()!==2)return null;const p=facPid(f),own=id=>PI[id]!=null&&S.prov[PI[id]].owner===f,da=id=>PI[id]!=null&&isAct(PI[id]),c=capitalOf(f);if(c==null)return null;
  const ort=PROV_DEF[c].city||PROV_DEF[c].name,fehlt=L=>L.filter(id=>da(id)&&!own(id)),auf=L=>{const n=L.map(id=>PROV_DEF[PI[id]].name);return n.length>1?n.slice(0,-1).join(', ')+' und '+n[n.length-1]:n[0];},
   bau=(k,wo)=>{const q=wo==='cap'?c:PI[wo];return[k,Math.min(3,(S.prov[q].b[k]||0)+1),wo];},
   nimm=(L,t,txt,sonst)=>{const x=fehlt(L).slice(0,4);return x.length?{t,txt:txt(auf(x),x.length),g:{any:[x,1]},rew:{gold:240,atk:.1}}:sonst;},
   mehr={t:'Neues Land',txt:'Wer nur bewahrt, was er hat, sieht zu, wie die Nachbarn wachsen. Gewinne neue Orte.',g:{up:2},rew:{gold:240,atk:.1}},
   siege={t:'Im Feld',txt:'Der Ruf eines Heeres hält länger als eine Mauer. Gewinne zwei Schlachten.',g:{wins:2},rew:{gold:300,order:1}};
  if(romMa(f)){const W=own('latium')?'latium':'cap',w=W==='cap'?ort:'Rom';return{t:'Das Reich, das nicht unterging',gen:true,stumm:1,img:'ev_grenzmark',txt:`Tausend Jahre nach Caesar regiert in ${ort} noch immer ein Kaiser. Ihm gehorchen ${provsOf(f).length} Orte. Ringsum bauen Fürsten Burgen auf jeden Hügel und nennen sich Könige. Sie bewundern Rom, und sie warten auf seine Schwäche.`,steps:[
     {t:`Die Mauern von ${w}`,txt:`Zwischen den alten Türmen weiden Ziegen, und durch manche Bresche passt ein Karren. Lass die Mauern von ${w} ausbauen.`,g:{build:bau('walls',W)},rew:{order:1,gold:180}},
     nimm(['venetien','insubrien','kampanien','apulien','messana','syrakus'],'Italien ganz',(a,n)=>`${a} ${n>1?'gehören':'gehört'} einem anderen Herrn. Ein Kaiser, der Italien teilt, muss jedem Gesandten erklären, warum. Gewinne ${n>1?'eine dieser Landschaften':'diese Landschaft'}.`,mehr),siege],
    end:{t:'Rom bleibt Rom',txt:'Die neuen Könige schicken Geschenke statt Heere. Der Kaiser entscheidet, worauf sein Reich künftig ruht.',opts:[{l:'Die Städte stärken',d:'Steuern +10 % für 40 Runden',fx:{tax:.1}},ST_END[1],ST_END[0]]}};}
  if(byzMa(f)){const W=own('byzantion')?'byzantion':'cap',w=W==='cap'?ort:'Konstantinopel';return{t:'Die Rhomäer',gen:true,stumm:1,img:'dip_tribut',txt:`Sie nennen sich Rhomäer, Römer, und beten auf Griechisch. ${own('byzantion')?'In Konstantinopel':'In '+ort} hält der Basileus Hof mit Gold, Seide und Zeremoniell. Bauern in den Themen bestellen ihr Land und ziehen dafür in den Krieg. An den Grenzen warten Bulgaren, Araber und bald neue Reiter aus dem Osten.`,steps:[
     {t:`Die Mauern von ${w}`,txt:`Viele Heere standen vor ${w} und zogen wieder ab. Das soll so bleiben. Baue die Mauern aus.`,g:{build:bau('walls',W)},rew:{order:1,gold:180}},
     nimm(['syrien','kilikien','melitene','serdica','moesien','kreta'],'Die Rückkehr',(a,n)=>`${a} ${n>1?'gehorchten':'gehorchte'} einst dem Kaiser. In den Kirchen dort nennt man seinen Namen noch. Gewinne ${n>1?'eine dieser Landschaften':'diese Landschaft'}.`,mehr),siege],
    end:{t:'Der Purpur hält',txt:'Die Feinde des Reichs zählen ihre Toten, und in der Hauptstadt läuten die Glocken. Der Basileus entscheidet, was bleiben soll.',opts:[{l:'Die Themen neu ordnen',d:'Garnison +25 % für 40 Runden',fx:{gar:.25}},ST_END[1],ST_END[0]]}};}
  if(p==='kirchenstaat'){const W=own('latium')?'latium':'cap';return{t:'Das Erbe des Petrus',gen:true,stumm:1,img:'re_konzil',txt:`Der Kaiser ist fort, geblieben ist der Papst. In ${ort} streiten die Adelsfamilien um jeden Turm und um den Stuhl Petri dazu. Wer die Stadt führt, schützt den Papst und lenkt mit ihm die halbe Christenheit.`,steps:[
     {t:'Ein Haus für die Pilger',txt:'Aus ganz Europa kommen Pilger, und ihre Münzen kommen mit. Baue das Gotteshaus aus.',g:{build:bau('temple',W)},rew:{order:1,gold:180}},
     nimm(['etrurien','umbrien','picenum','aemilia','kampanien'],'Das Patrimonium',(a,n)=>`Eine alte Schenkung verspricht dem heiligen Petrus auch ${a}. Pergament allein öffnet kein Tor. Gewinne ${n>1?'eine dieser Landschaften':'diese Landschaft'}.`,mehr),{t:'Freunde in der Ferne',txt:'Ein Segen wiegt mehr, wenn dahinter Handel steht. Schließe zwei Handelsabkommen.',g:{trade:2},rew:{gold:300,order:1}}],
    end:{t:'Die Stadt gehorcht',txt:'Die Türme der Familien schweigen. Der Princeps entscheidet, wie er Rom führen will.',opts:[ST_END[0],ST_END[1],ST_END[2]]}};}
  if(p==='sizilien_kgr')return{t:'Drei Sprachen, ein Hof',gen:true,stumm:1,img:'ev_seeherrschaft',txt:`Am Hof in ${ort} schreiben die Kanzlisten Latein, Griechisch und Arabisch. Normannische Ritter, griechische Beamte und arabische Baumeister dienen demselben Herrn. Das Reich ist jung, und das Meer ringsum gehört vielen.`,steps:[
     {t:`Der Hafen des Reiches`,txt:'Wer die Meerenge hält, verdient an jedem Schiff. Baue den Markt der Hauptstadt aus.',g:{build:bau('market','cap')},rew:{tax:.08,gold:150}},
     nimm(['messana','syrakus','lilybaeum','kampanien','apulien','karthago'],'Der Süden',(a,n)=>`${a} ${n>1?'fehlen':'fehlt'} noch. Gewinne ${n>1?'eine dieser Landschaften':'diese Landschaft'}.`,mehr),siege],
    end:{t:'Die Krone des Südens',txt:'Kein Kaiser und kein Kalif kann das Königreich mehr übergehen. Der Herrscher entscheidet, was bleiben soll.',opts:[ST_END[2],ST_END[1],ST_END[0]]}};
  return null;}
