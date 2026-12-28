/* ===================== FUNKTIONEN AUS DEN EINZELGESCHICHTEN (gelten überall) ===================== */
// Belagerungsring: 2 Runden Bau, danach hungert die Stadt schneller aus, Entsatz kämpft gegen +30 %
const ringOn=s=>!!(s&&s.ringT!=null&&S.turn>=s.ringT);
function ringBuild(a){const s=siegeAt(a.sieg);if(!s||s.ringT!=null)return false;s.ringT=S.turn+2;if(a.f===S.player)addLog(`${a.name} baut einen Belagerungsring um ${PROV_DEF[a.sieg].name}. Fertig in 2 Runden.`,true,'info');return true;}
function ringRound(){if(!S.sieges)return;for(const k of Object.keys(S.sieges)){const s=S.sieges[k];if(!s)continue;const a=getArmy(s.aid);if(!a)continue;
  if(s.ringT==null&&!isHumanP(a.f)&&Math.random()<0.25)ringBuild(a);
  if(ringOn(s)){const P=S.prov[+k];P.gar=Math.max(0,Math.round(P.gar*0.85));if(s.t>=6&&!armiesAt(+k).some(x=>x.f===P.owner))try{captureBySiege(a,+k);}catch(e){}}}}
// Brücke schlagen: hebt den Flussnachteil zwischen zwei Provinzen für 10 Runden auf
const bKey=(i,j)=>i<j?i+'-'+j:j+'-'+i;
function bridged(i,j){return!!(S&&S.bridges&&S.bridges[bKey(i,j)]>=S.turn);}
function bridgeTargets(a){if(!a||a.boat)return[];return[...ADJ[a.p]].filter(j=>isAct(j)&&!isSeaLink(a.p,j)&&riverXraw(a.p,j)&&!bridged(a.p,j));}
function canBridge(a){const inf=a.units.filter(u=>u.r==='sword'||u.r==='spear').length;return a.mp>0&&inf>=2&&S.fac[a.f].gold>=bridgeCost();}
const bridgeCost=()=>Math.round(40*EPOCH_COST[ep()]);
function buildBridge(a,j){if(!canBridge(a))return false;S.fac[a.f].gold-=bridgeCost();S.bridges=S.bridges||{};S.bridges[bKey(a.p,j)]=S.turn+10;a.mp=0;
  if(S.scen)S.scen.flags.bridge=(S.scen.flags.bridge||0)+1;if(a.f===S.player)addLog(`${a.name} schlägt eine Brücke nach ${PROV_DEF[j].name}. Sie hält 10 Runden.`,true,'good');try{buildRivers&&(RIV_KN=-1);}catch(e){}return true;}
// Bund der Unterworfenen: harte Eroberer riskieren einen gemeinsamen Aufstand
function cruelAdd(f,v){const F=S.fac[f];if(!F)return;F.cruel=(F.cruel||0)+v;}
function bundRound(){for(const f of PLAYABLE){const F=S.fac[f];if(!F||!alive(f)||!F.cruel)continue;F.cruel=Math.max(0,F.cruel-0.05);if(F.cruel<5)continue;
  const fc=facCul(f),cand=provsOf(f).filter(pi=>!isCapProv(pi)&&S.prov[pi].cul!==fc&&!armiesAt(pi).some(a=>a.f===f)).slice(0,3);if(cand.length<2)continue;
  F.cruel=2;for(const pi of cand){const P=S.prov[pi];P[OWN()]='frei';P.gar=Math.max(P.gar,8);P.unrest=0;}
  if(f===S.player)addLog(`Bund der Unterworfenen: ${cand.map(pi=>PROV_DEF[pi].name).join(', ')} erheben sich gemeinsam gegen deine harte Herrschaft.`,true,'bad');
  if(S.scen&&f===S.player)S.scen.flags.bund=(S.scen.flags.bund||0)+1;}}

/* ===================== EINZELGESCHICHTEN ===================== */
// Feste Startlage, Held, Missionen (über das Geschichten-System), Sieg und Niederlage, eigene Regeln. Keine Epochenwechsel.
const SC_PEOPLE={senat_rom:{name:'Römischer Senat',color:'#7d2430',prefix:'Legio',desc:'Der Senat in Rom und seine Feldherren.',next:[]},
  helvetii:{name:'Helvetier',color:'#6e8f5a',prefix:'Zug',desc:'Ein keltisches Volk auf Wanderschaft.',next:[]},
  ariovist:{name:'Sueben des Ariovist',color:'#5b6f86',prefix:'Gefolge',desc:'Germanen, die im Land der Sequaner sitzen.',next:[]},
  gallbund:{name:'Gallischer Bund',color:'#2f7a52',prefix:'Heer',desc:'Die Stämme Galliens unter Vercingetorix.',next:[]},
  britannier:{name:'Britannier',color:'#7a5a8a',prefix:'Heer',desc:'Die Stämme jenseits des Kanals.',next:[]}};
Object.assign(PEOPLE,SC_PEOPLE);
// Völker der historischen Startwelten (dev/tools/welten, 23.12.)
Object.assign(PEOPLE,{ostfranken:{name:'Ostfrankenreich',color:'#a8842c',prefix:'Heerbann',desc:'Aus dem Osten des Karlsreiches wird ein eigenes Königtum. Noch gehorchen die Herzöge nur, wenn sie wollen.'},
 kroatien:{name:'Königreich Kroatien',color:'#a8433c',prefix:'Družina',desc:'Ein junges Königreich zwischen Adria und Save, eingeklemmt zwischen Ungarn, Bulgaren und Byzanz.'},
 boehmen:{name:'Herzogtum Böhmen',color:'#b0605a',prefix:'Družina',desc:'Die Přemysliden herrschen von Prag aus über ein Land hinter Bergen.'},
 petschenegen:{name:'Petschenegen',color:'#93844a',prefix:'Horde',desc:'Acht Stämme, tausend Zelte. Wer durch die Steppe will, zahlt oder kämpft.'},
 schottland:{name:'Königreich Schottland',color:'#3d62a0',prefix:'Schiltron',desc:'Ein raues Land mit einem Nachbarn, der es gern hätte.'},
 deutschorden:{name:'Deutscher Orden',color:'#8d8d88',prefix:'Banner',desc:'Ein Staat aus Ritterbrüdern an der Ostsee. Die großen Zeiten sind vorbei, die Burgen stehen noch.'},
 florenz:{name:'Republik Florenz',color:'#b04a42',prefix:'Compagnia',desc:'Banken, Maler und Verschwörer. Die Medici sind vertrieben und warten.'},
 schweiz:{name:'Eidgenossenschaft',color:'#b83a34',prefix:'Gewalthaufen',desc:'Bauern und Städter ohne König. Ihre Spießer kämpfen für jeden, der zahlt.'},
 lodi:{name:'Sultanat Delhi',color:'#5a8a5a',prefix:'Heer',desc:'Die Lodi herrschen über den Norden Indiens. Hinter den Pässen sammelt ein Timuride seine Reiter.'},
 toskana:{name:'Großherzogtum Toskana',color:'#b07a48',prefix:'Regiment',desc:'Ein kleines, gut verwaltetes Land unter einem Habsburger.'},
 algier:{name:'Regentschaft Algier',color:'#3f8a6a',prefix:'Odschak',desc:'Der Dey dient dem Sultan dem Namen nach. Seine Korsaren dienen ihm wirklich.'}});
// Zielbedingungen, die nur Geschichten kennen: [Stand, Ziel]
const SC_COND={
  rhein:(f,s)=>[Math.min(1,S.scen.flags.bridge||0)+(['ubier','suebi','sugambrer','chatten'].some(id=>S.scen.flags['in_'+id])?1:0),2],
  rubikon:(f,s)=>[S.scen.flags.rubikon?1:0,1],
  ruhm:(f,s)=>[Math.min(s.n||100,Math.round(S.scen.ruhm||0)),s.n||100]};
const SCEN={
 caesar:{cul:'latein',n:'Cäsar',sub:'Vom Prokonsul zum Diktator',ep:0,year:-58,ypt:0.2,slot:'rom',people:'rom',turns:70,img:'battle_win',
  desc:'58 v. Chr. Gaius Julius Cäsar ist Prokonsul, hoch verschuldet und von vielen im Senat gehasst. Gallien verspricht Ruhm und Beute. Jeder Sieg macht ihn mächtiger und verdächtiger. Am Ende wartet ein kleiner Fluss namens Rubikon.',win:'So endet der Weg vom Prokonsul zum Herrn über Rom. In der wirklichen Geschichte lebt Cäsar nach dem Bürgerkrieg nur noch wenige Jahre. Er reformiert den Kalender, der bis heute seinen Namen trägt. An den Iden des März 44 vor Christus fällt er unter den Dolchen von Senatoren, die er begnadigt hatte.',lose:'Die Chronik verzeichnet einen anderen Ausgang: Cäsar kehrt nicht als Sieger zurück. Seine Gläubiger fordern ihr Geld, seine Feinde einen Prozess, und sein Name bleibt eine Fußnote in den Annalen der Republik.',
  feats:['Ruhm und Einfluss im Senat','Belagerungsring','Brücke schlagen','Bund der Unterworfenen','Neue Einheiten: Evocati, Gallische Hilfsreiter, Soldurii, Streitwagen, Reiter mit Fußkämpfern'],
  own:{rom:['narbo','tolosa','allobroger','seealpen','ligurien','taurini','insubrien','cenomanen','aemilia','venetien','liburnien','dalmatien'],
   samniten:['latium','sabina','etrurien','arretium','umbrien','picenum','samnium','hirpinien','kampanien','apulien','tarent','lukanien','bruttium','syrakus','messana','lilybaeum','sardinien_s','sardinien_n','korsika','edetaner','contestaner','carpetaner','turdetaner','gades','malaka','oretaner','tarraco','ilergeten','attika','boeotien','achaia','thessalien','makedonien','chalkidike','epirus','karthago','byzacena'],
   massilia:['massalia'],iberer:['helvetier'],germanen:['suebi','sequaner','vindeliker'],arverner:['arverner','lemoviker','bituriger','carnuten'],belger:['remer','nervier','atrebaten','treverer'],briten:['cantium','trinovanten','belgae_b','icener','dobunner']},
  peopleOf:{samniten:'senat_rom',iberer:'helvetii',germanen:'ariovist',briten:'britannier'},
  armies:[{f:'rom',p:'allobroger',hero:'Gaius Julius Cäsar',u:[['sword','legion'],['sword','legion'],['sword','legion'],['sword','legion'],['cav','auxreit'],['missile','schleud'],['art','torsion']]},
   {f:'rom',p:'aemilia',gen:'Titus Labienus',u:[['sword','legion'],['sword','legion'],['spear','socii'],['cav','auxreit']]},
   {f:'iberer',p:'helvetier',u:[['sword','langschw'],['sword','langschw'],['spear'],['spear'],['cav'],['missile']]},
   {f:'germanen',p:'sequaner',gen:'Ariovist',u:[['sword','langschw'],['sword','langschw'],['cav','germreit'],['cav','germreit'],['spear'],['missile']]},
   {f:'belger',p:'nervier',u:[['sword','langschw'],['sword'],['spear'],['cav']]},{f:'arverner',p:'arverner',u:[['sword','soldurii'],['sword'],['spear'],['cav']]},
   {f:'briten',p:'cantium',u:[['cav','streitw'],['cav','streitw'],['sword'],['spear']]},
   {f:'samniten',p:'latium',gen:'Gnaeus Pompeius',u:[['sword','legion'],['sword','legion'],['sword','legion'],['spear','socii'],['cav']]},{f:'samniten',p:'carpetaner',u:[['sword','legion'],['sword','legion'],['spear']]}],
  allies:[['rom','samniten'],['rom','massilia']],wars:[['rom','iberer'],['rom','germanen']],cap:'narbo',
  reveal:['gallien_sued','gallien_mitte','gallien_nord','it_nord','it_mitte','britannien','germ_west','helvetier','pannonien'],
  names:{aemilia:['Gallia Cisalpina','Bononia'],narbo:['Narbonensis','Narbo Martius'],latium:['Latium','Rom']},
  rules:{senat:true},
  chapter:{t:'Cäsar: Vom Prokonsul zum Diktator',txt:'Rom, im Frühjahr 58 vor Christus. Gaius Julius Cäsar ist zweiundvierzig Jahre alt und schuldet halb Rom Geld. Als Prokonsul erhält er drei Provinzen und vier Legionen. Seine Gläubiger warten auf Beute, seine Feinde im Senat auf einen Fehler. Cäsar weiß: Er braucht Siege, viele und große. Und er braucht sie schnell, bevor man ihn nach Rom zurückruft.',steps:[
   {t:'Akt I · Die Helvetier',txt:'Bote um Bote erreicht Genava am Genfer See: Das ganze Volk der Helvetier ist aufgebrochen, mit Frauen, Kindern, Wagen und Vieh. Sie wollen nach Westen, mitten durch die römische Provinz. Cäsar lässt die Brücke über die Rhone einreißen und hebt in Eile neue Legionen aus. Wer diesen Zug aufhält, ist in Rom ein gemachter Mann.',g:{any:[['helvetier','sequaner'],1]},rew:{gold:200}},
   {t:'Akt I · Ariovist',txt:'Die Haeduer, Roms alte Freunde, knien vor Cäsar. Der Suebenkönig Ariovist hat sich im Land der Sequaner festgesetzt, nimmt Geiseln und verlangt Tribut. Seine Krieger gelten als unbesiegbar, und im römischen Lager schreiben die Soldaten schon ihre Testamente. Cäsar spricht vor den Offizieren: Wenn niemand folgt, geht er allein mit der zehnten Legion.',g:{hold:['sequaner','suebi']},rew:{gold:250,atk:0.05}},
   {t:'Akt I · Die Belger',txt:'Im Norden, jenseits der Seine, schwören die belgischen Stämme einen Bund gegen Rom. Am Fluss Sabis fallen die Nervier aus dem Wald über das römische Lager her, noch während die Legionäre schanzen. Cäsar reißt einem Soldaten den Schild aus der Hand und stellt sich in die vorderste Reihe. Der Norden Galliens ist ein harter Boden.',g:{any:[['remer','nervier','atrebaten','bellovaker','eburonen','ambianer'],3]},rew:{gold:300}},
   {t:'Akt I · Die Veneter',txt:'An der Küste des Ozeans halten die Veneter römische Offiziere fest. Ihre Schiffe sind hoch, aus Eiche, mit Segeln aus Leder, und Rammsporne prallen an ihnen ab. Cäsar lässt an der Loire eine Flotte bauen. Seine Seesoldaten binden Sicheln an lange Stangen, um die Taue der feindlichen Rahen zu kappen. Baue eine Flotte und erobere ihr Land.',vo:'An der Küste des Ozeans halten die Veneter römische Offiziere fest. Ihre Schiffe sind hoch, aus Eiche, mit Segeln aus Leder, und Rammsporne prallen an ihnen ab. Cäsar lässt an der Loire eine Flotte bauen. Seine Seesoldaten binden Sicheln an lange Stangen, um die Taue der feindlichen Rahen zu kappen.',g:{any:[['armorika','osismer'],1]},rew:{gold:250,tax:0.1}},
   {t:'Akt II · Die Rheinbrücke',txt:'Germanische Reiter setzen immer wieder über den Rhein. Cäsar will ihnen zeigen, dass kein Fluss Rom aufhält. In nur zehn Tagen rammen seine Pioniere schräge Pfähle in den Strom und legen eine Brücke darüber. Jenseits des Wassers beginnt ein Land ohne Städte, voller Wälder und Gerüchte. Schlage eine Brücke und ziehe in das Land jenseits des Flusses.',vo:'Germanische Reiter setzen immer wieder über den Rhein. Cäsar will ihnen zeigen, dass kein Fluss Rom aufhält. In nur zehn Tagen rammen seine Pioniere schräge Pfähle in den Strom und legen eine Brücke darüber. Jenseits des Wassers beginnt ein Land ohne Städte, voller Wälder und Gerüchte.',g:{cond:'rhein',txt:'Eine Brücke schlagen und mit einem Heer in Ubier, Sueben, Sugambrer oder Chatten einziehen.'},rew:{gold:200}},
   {t:'Akt II · Britannien',txt:'Jenseits des Kanals liegt Britannien. In Rom erzählt man von Zinn, Perlen und Kriegern, die bemalt in die Schlacht ziehen. Ein Sturm zerschlägt die erste Flotte, und am Ufer warten Streitwagen. Doch eine Landung auf der Insel am Rand der Welt wäre ein Triumph, von dem man noch lange sprechen wird.',g:{any:[['cantium','trinovanten','belgae_b'],1]},rew:{gold:300,order:1}},
   {t:'Akt III · Vercingetorix',txt:'Im Winter 53 auf 52 vor Christus brennt Gallien. Ein junger Arverner namens Vercingetorix hat die zerstrittenen Stämme geeint. Er verbrennt die eigenen Dörfer, damit die Legionen hungern. Überall erheben sich Völker, die längst als unterworfen galten. Jetzt zeigt sich, ob Cäsars Gallien nur ein Wort im Senat war.',g:{wins:3},rew:{gold:300,atk:0.1}},
   {t:'Akt III · Alesia',txt:'Vercingetorix hat sich mit achtzigtausend Mann auf dem Hügel von Alesia verschanzt. Cäsar lässt einen Ring aus Gräben, Wällen und Türmen um die Stadt ziehen, und dann einen zweiten nach außen, denn ein riesiges Entsatzheer ist unterwegs. Zwischen zwei Mauern entscheidet sich das Schicksal Galliens. Schließe die Stadt mit einem Belagerungsring ein und nimm sie.',vo:'Vercingetorix hat sich mit achtzigtausend Mann auf dem Hügel von Alesia verschanzt. Cäsar lässt einen Ring aus Gräben, Wällen und Türmen um die Stadt ziehen, und dann einen zweiten nach außen, denn ein riesiges Entsatzheer ist unterwegs. Zwischen zwei Mauern entscheidet sich das Schicksal Galliens.',g:{hold:['mandubier','arverner']},rew:{gold:400,order:2}},
   {t:'Akt IV · Der Rubikon',txt:'Januar 49 vor Christus. Der Senat befiehlt Cäsar, sein Heer zu entlassen und als Privatmann nach Rom zu kommen. Ohne Amt erwartet ihn dort der Prozess. Am Ufer des Rubikon, der Grenze seiner Provinz, steht er im Morgengrauen vor seinen Soldaten. Ein Schritt über das Wasser bedeutet Bürgerkrieg.',g:{cond:'rubikon',txt:'Am Rubikon entscheiden.'},rew:{gold:0},choice:[
     {l:'Den Rubikon überschreiten',d:'Krieg gegen den Senat. Einfluss zählt nicht mehr, nur noch Siege.',act:'rubikon'},
     {l:'Das Heer entlassen',d:'Die Republik bleibt. Die Geschichte endet hier mit einem stillen Ende.',act:'entlassen'}]},
   {t:'Akt IV · Bürgerkrieg',txt:'Die Würfel sind gefallen. Rom öffnet die Tore, Pompeius und die Senatoren fliehen über die Adria. In Hispanien stehen ihre Legionen, in Italien zögern die Städte. Cäsar begnadigt Gegner, die sich ergeben, und lässt den Staatsschatz öffnen. Wer jetzt zögert, verliert alles.',g:{hold:['etrurien','latium','kampanien']},rew:{gold:500}}],
   end:{t:'Diktator',txt:'Cäsar zieht als Sieger in Rom ein. Der Senat überhäuft ihn mit Ehren und ernennt ihn zum Diktator. Doch in den Säulenhallen wird schon geflüstert, er wolle König werden. Was macht Cäsar aus seiner Macht?',opts:[
     {l:'Diktator auf Lebenszeit',d:'Ordnung +2 und Angriff +10 % für 40 Runden',fx:{order:2,atk:0.1}},{l:'Die Republik erneuern',d:'Ordnung +3 für 40 Runden',fx:{order:3}},{l:'Den Kalender reformieren',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}}]}},
  hooks:{6:f=>{const L=provsOf(f).filter(pi=>['gallien_mitte','gallien_nord'].includes(PROV_DEF[pi].reg)).slice(0,3);for(const pi of L){S.prov[pi][OWN()]='arverner';S.prov[pi].gar=Math.max(8,S.prov[pi].gar);}
     const A=S.fac.arverner;if(!A.alive){A.alive=true;A.born=true;}A.people='gallbund';applyPeople('arverner');declareWar('arverner',f,true);
     const c=PI.arverner;if(S.prov[c].owner!=='arverner'&&L.length)S.prov[L[0]][OWN()]='arverner';const p0=S.prov[c].owner==='arverner'?c:L[0];if(p0!=null){const a=scenArmy('arverner',p0,[['sword','soldurii'],['sword','soldurii'],['sword','langschw'],['sword','langschw'],['spear'],['cav'],['cav'],['missile']]);a.gen.n='Vercingetorix';a.gen.lvl=4;}
     addLog('Vercingetorix ruft die Stämme Galliens zum Aufstand. Mehrere Provinzen fallen ab.',true,'bad');}},
  gold:(f)=>S.turn-S.scen.t0<=50&&!S.scen.flags.bund&&provsOf(f).filter(pi=>['gallien_mitte','gallien_nord'].includes(PROV_DEF[pi].reg)).length>=12}
};
function scenArmy(f,pi,units,gen){const a=createArmy(f,pi,[],1);a.units=units.map(([r,v])=>newUnit(f,r,v));a.mp=maxMP(a);if(gen){a.gen.n=gen;a.gen.lvl=Math.max(a.gen.lvl||1,3);}return a;}
function scenOn(){return!!(S&&S.scen&&!S.scen.over);}
function startScenario(id){const D=SCEN[id];if(!D)return;newGame(D.slot);S.addons=Object.assign({},S.addons,{af:true,am:true,as:true});// Geschichten bringen ihre Weltteile immer mit
  for(let e=1;e<=D.ep;e++){S.turn=S.epochTurn+EPOCH_MIN;try{doEpoch();}catch(er){console.warn('Geschichte Epoche',er);}}
  S.epochNews=null;S.bookShow=null;S.books=[];for(const f in S.fac)if(S.fac[f])S.fac[f].epPend=null;
  S.scen={id,t0:S.turn,ruhm:0,einfl:D.rules&&D.rules.senat?60:null,flags:{},over:false};S.year=D.year;
  // Besitz
  const setP=new Set();for(const f in D.own)for(const id2 of D.own[f]){const i=PI[id2];if(i==null)continue;const P=S.prov[i];P[OWN()]=f;P.act=true;P.unrest=0;setP.add(i);const F=S.fac[f];if(!F.alive){F.alive=true;F.born=true;F.gold=Math.max(F.gold||0,200);}}
  for(const id2 of D.free||[]){const i=PI[id2];if(i==null)continue;const P=S.prov[i];P[OWN()]='frei';P.act=true;P.unrest=0;setP.add(i);}// Provinzen ohne Herrn für die Geschichte
  for(const f in (D.peopleOf||{})){S.fac[f].people=D.peopleOf[f];}
  if(D.cul)S.fac[D.slot].culO=D.cul;
  // Geliehene Reichs-Slots (z. B. Chimor im Slot von Epirus): Kultur aus den Szenario-Provinzen, nicht aus der alten Hauptstadt
  for(const f in D.own){if(f===D.slot||!S.fac[f])continue;const ids=D.own[f].map(x=>PI[x]).filter(i=>i!=null);if(!ids.length)continue;const c=capitalOf(f);if(c!=null&&ids.includes(c))continue;const cnt={};for(const i of ids){const k=S.prov[i].cul;cnt[k]=(cnt[k]||0)+1;}const best=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(best)S.fac[f].culO=best;}
  // Verstreute Altbesitze geliehener Slots an den Nachbarn abgeben, Hauptstadt ins Szenario-Gebiet
  {const keep=new Set(Object.keys(D.own));for(const f in D.own){if(f===D.slot||!S.fac[f]||!S.fac[f].culO||f===D.slot)continue;const ids=new Set(D.own[f].map(x=>PI[x]).filter(i=>i!=null));if(!ids.size)continue;
    S.fac[f].capP=[...ids][0];
    for(let pass=0;pass<4;pass++)for(const i of provsOf(f)){if(ids.has(i))continue;const cnt={};for(const q of ADJ[i]||[]){const o=S.prov[q].owner;if(o&&o!==f&&!keep.has(o)&&S.fac[o]&&S.fac[o].alive)cnt[o]=(cnt[o]||0)+1;}const to=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||provsOf(b).length-provsOf(a).length)[0];if(to){S.prov[i][OWN()]=to;S.prov[i].unrest=Math.max(S.prov[i].unrest||0,2);}}
    S.armies=S.armies.filter(a=>a.f!==f||ids.has(a.p)||S.prov[a.p].owner===f);}}
  for(const f in S.fac)if(S.fac[f]&&typeof S.fac[f].gold==='number')S.fac[f].gold=Math.round(S.fac[f].gold);
  for(const f in S.fac)if(S.fac[f]){delete S.fac[f].cul;delete S.fac[f].rel;delete S.fac[f].culK;}
  for(const f of PLAYABLE)if(S.fac[f])try{applyPeople(f);}catch(e){}
  // Heere: alte in den Geschichtsprovinzen weg, neue aufstellen
  S.armies=S.armies.filter(a=>!setP.has(a.p)&&provsOf(a.f).length>0);
  for(const a of S.armies)if(noHorse(a.f,'art'))a.units=a.units.map(u=>(u.r==='cav'&&noHorse(a.f,'cav'))||u.r==='art'?newUnit(a.f,u.r):u);
  for(const A of D.armies){const i=PI[A.p];if(i==null)continue;const a=scenArmy(A.f,i,A.u,A.hero||A.gen);if(A.hero){a.hero=true;a.gen.lvl=5;S.scen.hero=a.id;}}
  for(const f of PLAYABLE){const F=S.fac[f];if(F&&F.alive&&provsOf(f).length===0){F.alive=false;S.armies=S.armies.filter(a=>a.f!==f);}}
  try{initDiplomacy();}catch(e){}
  for(const[a,b]of D.allies||[]){const d=dip(a,b);d.st='ally';d.rel=60;}
  for(const[a,b]of D.wars||[]){try{declareWar(a,b,true);}catch(e){const d=dip(a,b);d.st='war';}}
  S.known=PROV_DEF.map(()=>false);for(const r of D.reveal||[]){if(REG[r])REG[r].provs.forEach(i=>S.known[i]=true);else if(PI[r]!=null)S.known[PI[r]]=true;}discover();
  for(const x of PLAYABLE)if(S.fac[x]){S.fac[x].dyn=null;S.fac[x].cand=null;S.fac[x].hof={};}
  try{if(D.house)dynOf(D.slot).house=D.house;}catch(e){}
  try{const R=dynOf(D.slot).ruler;const hero=D.armies.find(x=>x.hero);if(R&&hero){R.n=D.ruler||hero.hero;R.age=42;if(D.sex)R.sex=D.sex;}}catch(e){}
  if(PI[D.cap]!=null)S.fac[D.slot].capP=PI[D.cap];for(const f in (D.caps||{})){const i=PI[D.caps[f]];if(i!=null&&S.fac[f]&&S.prov[i].owner===f)S.fac[f].capP=i;}// v202: eigene Hauptstädte je Reich
  // v212: Häfen und Startflotten aus dem Szenario (Wikinger starten mit Langschiffen)
  for(const id2 of D.ports||[]){const i=PI[id2];if(i!=null)S.prov[i].b.port=Math.max(S.prov[i].b.port||0,1);}
  for(const Q of D.fleets||[]){const i=PI[Q.p];if(i==null||!S.fac[Q.f])continue;try{const h=fleetSeaPos(i);S.fleets=S.fleets||[];S.fleets.push({id:S.nextId++,f:Q.f,p:i,x:h.x,z:h.z,n:Q.n||1,hp:100,mp:fleetRange(null),mpv2:1,e:ep(),cargo:[],name:Q.name||fleetName(Q.f)});}catch(er){console.warn('Startflotte',er);}}
  if(D.startGold)S.fac[D.slot].gold=D.startGold;S.story={};S.miss=[];S.startN=provsOf(S.player).length;cleanStart(S.player);
  try{const C=D.chapter;[D.img,C.img,...C.steps.map(x=>x.img),...Object.values((typeof CINE_EXTRA!=='undefined'&&CINE_EXTRA[id])||{})].forEach(k=>{if(k)heroImg(k,1,false);});}catch(e){}
  addLog(`${D.n}: ${D.sub}.`,true,'info');}
function scenNames(){if(!S||!S.scen)return;const D=SCEN[S.scen.id];for(const id in (D.names||{})){const i=PI[id];if(i==null)continue;const d=PROV_DEF[i];d.name=D.names[id][0];d.city=D.names[id][1];}}
// Runde: Ruhm, Einfluss, Niederlage
function scenRound(){if(!scenOn())return;const D=SCEN[S.scen.id],f=S.player,Z=S.scen;
  for(const a of S.armies)if(a.f===f){const id=PROV_DEF[a.p].id;Z.flags['in_'+id]=1;}
  if(D.rules&&D.rules.senat&&!Z.flags.rubikon){Z.einfl=Math.max(0,(Z.einfl||0)-1);
    if((S.turn-Z.t0)%12===11){(Z.q=Z.q||[]).push('senat');}
    // Warnung mit Gegenmaßnahme, bevor der Einfluss ausgeht (nicht erst bei der nächsten Zwölf-Runden-Sitzung)
    if(Z.einfl>20)Z.flags.senWarn=0;else if(Z.einfl<=12&&!Z.flags.senWarn){Z.flags.senWarn=1;(Z.q=Z.q||[]).push('senat');addLog(`${D.sen?D.sen.bar:'Einfluss'} ist gefährlich niedrig (${Math.round(Z.einfl)}). Fällt er auf null, ist die Geschichte gescheitert.`,true,'bad');}
    if(Z.einfl<=0){scenLose(D.sen?D.sen.lose:'Der Senat hat dich abberufen. Ohne Freunde in Rom endet deine Laufbahn vor Gericht.');return;}}
  // Der Held stirbt nur in der Schlacht. Verschwindet sein Heer anders (Auflösung, Zusammenlegung, Mangel, Seuche), übernimmt er ein anderes Heer oder eine Leibwache.
  if(Z.hero!=null&&!S.armies.some(a=>a.id===Z.hero&&a.units.length)){const hn=D.armies.find(x=>x.hero).hero;
    if(Z.heroFell){scenLose(`${hn} ist gefallen.`);return;}
    let nb=S.armies.filter(a=>a.f===f&&a.units.length).sort((a,b)=>b.units.length-a.units.length)[0];
    if(!nb){const cp0=PI[D.cap]!=null&&S.prov[PI[D.cap]].owner===f?PI[D.cap]:(provsOf(f)[0]);if(cp0!=null){try{nb=createArmy(f,cp0,['spear','sword']);}catch(e){nb=null;}}}
    if(nb){Z.hero=nb.id;try{nb.hero=hn;}catch(e){}addLog(`${hn} übernimmt den Befehl über ${nb.name||'ein Heer'}.`,true,'info');}
    else{scenLose(`${hn} hat kein Heer mehr.`);return;}}
  // Hauptstadt verloren: nicht sofort Niederlage – 3 Runden zum Zurückerobern (bei Aufstand/Abfall 5), mit Warnung
  const cp=PI[D.cap];if(cp!=null){const o=S.prov[cp].owner;if(o!==f){const reb=o==='frei'||!S.fac[o]||!PLAYABLE.includes(o),lim=Math.max(reb?5:3,D.capGrace||0);
      if(Z.capT==null){Z.capT=S.turn;addLog(`${PROV_DEF[cp].name} ist verloren! Erobere die Stadt in ${lim} Runden zurück, sonst ist die Geschichte gescheitert.`,true,'bad');}
      else if(S.turn-Z.capT>=lim){scenLose(`${PROV_DEF[cp].name} ist verloren.`);return;}
      else addLog(`${PROV_DEF[cp].name}: noch ${lim-(S.turn-Z.capT)} ${lim-(S.turn-Z.capT)===1?'Runde':'Runden'}, um die Stadt zurückzugewinnen.`,true,'bad');}
    else if(Z.capT!=null){Z.capT=null;addLog(`${PROV_DEF[cp].name} ist wieder in deiner Hand.`,true,'good');}}
  {const left=D.turns+(Z.ext||0)-(S.turn-Z.t0);if(left===10||left===3)addLog(`Geschichte: Noch ${left} Runden bis zum Ende der Frist.`,true,'bad');}
  if(S.turn-Z.t0>D.turns+(Z.ext||0)){scenLose('Die Zeit ist abgelaufen.');return;}}
let HOFD=null,HOFT=-1;
function hofDist(pi){if(!S||!S.scen||S.scen.over)return null;const D=SCEN[S.scen.id];if(!D.rules||!D.rules.wanderhof||S.prov[pi].owner!==S.player)return null;if(HOFT!==S.turn||!HOFD){HOFT=S.turn;const h=S.armies.find(a=>a.id===S.scen.hero);HOFD=h?bfsDist(S.player,[h.p]):null;}if(!HOFD)return null;const d=HOFD[pi];if(d==null||!isFinite(d))return 6;return d<=2?d:d>5?d:null;}
function scenFame(f,d){if(scenOn()&&f===S.player)S.scen.ruhm=(S.scen.ruhm||0)+d;}
function scenLose(why){const Z=S.scen;if(!Z||Z.over)return;try{hnEndMark(false,why);}catch(e){}Z.over=true;Z.res='lose';Z.why=why;(Z.q=Z.q||[]).push('lose');addLog(`Niederlage: ${why}`,true,'bad');}
function scenWin(quiet){const Z=S.scen;if(!Z||Z.over)return;try{if(!quiet)hnEndMark(true);}catch(e){}Z.over=true;const D=SCEN[Z.id];let r='Bronze';try{if(D.gold&&D.gold(S.player))r='Gold';else if(S.turn-Z.t0<=D.turns*0.8)r='Silber';}catch(e){}Z.res=quiet?'still':'win';Z.rank=r;
  try{const W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}');if(!quiet&&(!W[Z.id]||['Bronze','Silber','Gold'].indexOf(r)>['Bronze','Silber','Gold'].indexOf(W[Z.id])))W[Z.id]=r;localStorage.setItem('imperium.scenWins',JSON.stringify(W));}catch(e){}try{winsSync();}catch(e){}
  if(!quiet)try{achStory();achWin();}catch(e){}(Z.q=Z.q||[]).push('win');}
function scenEvents(){const out=[];if(!S||!S.scen||!S.scen.q||!S.scen.q.length)return out;const Z=S.scen,D=SCEN[Z.id];
  for(const k of Z.q.splice(0)){
    if(k==='senat')out.push({E:{id:'scen_senat',img:'ev_thron',eb:`${D.n} · ${D.sen?D.sen.eb:'Der Senat'}`,title:()=>D.sen?D.sen.title:'Der Senat stellt Forderungen',text:()=>`${D.sen?D.sen.txt:'Deine Gegner im Senat verlangen Rechenschaft über deine Kriege.'} ${D.sen?D.sen.bar:'Einfluss'} jetzt ${Math.round(Z.einfl)}. Fällt er auf null, wirst du abberufen.`,
      opts:[{label:D.sen?D.sen.gift:'Geschenke nach Rom schicken',cost:()=>Math.round(220*G()),desc:()=>'Einfluss +20',fx:()=>{Z.einfl+=20;return null;}},{label:'Siege für dich sprechen lassen',desc:()=>`Einfluss +${Math.round(Math.min(25,(Z.ruhm||0)/4))} (aus deinem Ruhm), Ruhm −10`,fx:()=>{Z.einfl+=Math.min(25,(Z.ruhm||0)/4);Z.ruhm=Math.max(0,(Z.ruhm||0)-10);return null;}},{label:'Die Forderung ignorieren',desc:()=>'Einfluss −15',fx:()=>{Z.einfl-=15;return null;}}]},ctx:{}});
    if(k==='win'||k==='lose')out.push({E:{id:'scen_end',cine:(()=>{try{return hnEndCine();}catch(e){return null;}})(),img:(()=>{try{const hi=hnEndInfo(k==='win');if(hi)return hi.img;}catch(e){}try{const c=capitalOf(S.player)??provsOf(S.player)[0];return c!=null?battleKey(k==='win',c):(k==='win'?'battle_win':'battle_lose');}catch(e){return k==='win'?'battle_win':'battle_lose';}})(),eb:`Einzelgeschichte · ${D.n}`,title:()=>{try{const hi=hnEndInfo(Z.res==='win');if(hi&&Z.res!=='still')return hi.title;}catch(e){}return Z.res==='win'?`Sieg: ${D.sub}`:Z.res==='still'?'Ein stilles Ende':'Niederlage';},
      text:()=>{try{const hi=hnEndInfo(Z.res==='win');if(hi&&Z.res!=='still')return hi.text+(Z.res==='win'?` Wertung: ${Z.rank}. Du kannst frei weiterspielen oder eine andere Geschichte beginnen.`:' Du kannst frei weiterspielen oder es noch einmal versuchen.');}catch(e){}return Z.res==='win'?`${D.win?D.win+' ':''}Die Geschichte ist erfüllt. Wertung: ${Z.rank}. Du kannst frei weiterspielen oder eine andere Geschichte beginnen.`:Z.res==='still'?'Cäsar entlässt seine Legionen und kehrt als Privatmann nach Rom zurück. Seine Feinde bringen ihn vor Gericht, seine Freunde schweigen. Die Republik bleibt bestehen, und sein Name verblasst in den Büchern. Die Geschichte endet hier.':`${Z.why} ${D.lose?D.lose+' ':''}Du kannst frei weiterspielen oder es noch einmal versuchen.`;},
      opts:[{label:'Das Buch des Reiches',desc:()=>'Die Chronik dieser Geschichte mit Nachwort',fx:()=>{setTimeout(()=>{try{openReichBook('last');}catch(e){console.warn(e);}},80);return null;}},{label:'Rückblick ansehen',desc:()=>'Karte im Zeitraffer, größte Schlachten, Herrscher und Bewertung',fx:()=>{setTimeout(()=>{try{openReview();}catch(e){console.warn(e);}},80);return null;}},{label:'Frei weiterspielen',desc:()=>'Ohne Ziele der Geschichte, im normalen Spiel',fx:()=>null},{label:'Zum Startmenü',desc:()=>'Die Partie bleibt gespeichert',fx:()=>{setTimeout(()=>{try{showStart();}catch(e){location.reload();}},50);return null;}}]},ctx:{}});}
  return out;}
function scenHtml(){if(!S||!S.scen)return'';const Z=S.scen,D=SCEN[Z.id];if(Z.over)return`<p class="note">${esc(D.n)}: ${Z.res==='win'?'gewonnen ('+Z.rank+')':Z.res==='still'?'still beendet':'verloren'}. Freies Spiel.</p>`;
  const left=D.turns+(Z.ext||0)-(S.turn-Z.t0);let h=`<div class="scenbar"><b>${esc(D.n)}</b> <span class="muted">noch ${left} Runden</span> · Ruhm ${Math.round(Z.ruhm||0)}`;
  if(D.rules&&D.rules.senat&&!Z.flags.rubikon)h+=` · ${D.sen?D.sen.bar:'Einfluss im Senat'} <b style="color:${Z.einfl<20?'var(--danger)':'inherit'}">${Math.round(Z.einfl)}</b> <button class="btn small" data-act="scenbribe">${D.sen?D.sen.btn:'Freunde in Rom'} (${Math.round(150*G())} Gold)</button>`;
  try{if(hnKeltOn()){const K=Z.flags.hn_kelt;h+=` · <span title="Sieg +15, Plündern keltischen Landes −20, 3 Runden ohne Sieg −5 je Runde. Ab 50 stellen die Kelten Krieger, unter 20 laufen sie davon.">Kelten-Treue</span> <span class="pbar" style="display:inline-block;width:70px;vertical-align:middle;margin:0 4px"><i style="width:${Math.round(K)}%;background:${K<20?'#c2412f':K>=50?'#6aa84f':'#d6a43a'}"></i></span><b style="color:${K<20?'var(--danger)':'inherit'}">${Math.round(K)}</b>`+hnSoeldBtn();}}catch(e){}
  try{if(hnRatOn())h+=hnRatBar(Z);}catch(e){}
  h+=rmBar();
  return h+'</div>';}
function scenChoice(act){const Z=S.scen;if(!Z)return;try{if(rmOn())rmChoice(act);}catch(e){console.warn('Wahl Republik',e);}try{scenChoiceAS(act);}catch(e){console.warn('Wahl AS',e);}try{scenChoiceK(act);}catch(e){console.warn('Wahl Entscheidung',e);}try{scenChoice2(act);}catch(e){console.warn('Wahl',e);}if(act==='rubikon'){Z.flags.rubikon=1;const f=S.player;for(const x of PLAYABLE)if(x==='samniten'&&alive(x))try{const d=dip(f,x);d.st='peace';declareWar(f,x,true);}catch(e){}addLog('Alea iacta est: Cäsar überschreitet den Rubikon. Krieg gegen den Senat.',true,'bad');scenFame(f,20);}
  if(act==='entlassen'){scenWin(true);}}


/* ===== v272 (R1): Die Republik – Akt I Der Krieg um Italien: Konsulwahl mit Versprechen, Bundesgenossen, Triumph, Sentinum =====
   Gilt nur in der Geschichte „republik“ (rmOn). Zustand in S.scen.flags (rm_*), Bundesgenossen an P.bund. */
const rmOn=()=>{try{return!!(S&&S.scen&&!S.scen.over&&S.scen.id==='republik'&&!S.mp);}catch(e){return false;}};
const rmFl=()=>(S.scen.flags=S.scen.flags||{});
const rmQ=m=>{const s=stState(S.player);if(s){s.q=s.q||[];s.q.push(Object.assign({k:'rm'},m));}};
const RM_KON=[   // Männer der Zeit; m = Wahlversprechen (siehe RM_VER), fx gilt ein Jahr (4 Runden)
 {n:'Quintus Fabius Rullianus',w:'Der alte Feldherr',d:'Fünfmal Konsul. Er wartet, bis der Feind müde ist.',fx:{atk:.10},m:'sieg'},
 {n:'Publius Decius Mus',w:'Der Opferbereite',d:'Sein Vater weihte sich in der Schlacht den Göttern. Die Soldaten lieben ihn.',fx:{atk:.06,def:.06},m:'land'},
 {n:'Appius Claudius Caecus',w:'Der Baumeister',d:'Straße und Wasserleitung tragen seinen Namen. Feinde hat er im ganzen Senat.',fx:{tax:.12},m:'bau'},
 {n:'Lucius Volumnius',w:'Der Mann des Volkes',d:'Ohne Ahnenbilder, aber mit offenem Ohr. Bündnisse kosten in seinem Jahr halb so viel Gold.',fx:{order:1},bund:.5,m:'bund'},
 {n:'Lucius Papirius Cursor',w:'Der Strenge',d:'Bei ihm schläft keine Wache. Die Männer fürchten ihn mehr als die Samniten.',fx:{def:.15},m:'sieg'},
 {n:'Manius Curius Dentatus',w:'Der Unbestechliche',d:'Er isst aus Tongeschirr und lehnt jedes Geschenk ab.',fx:{order:2},m:'schatz'},
 {n:'Lucius Postumius Megellus',w:'Der Ehrgeizige',d:'Er will den Triumph, mit dem Senat oder gegen ihn.',fx:{atk:.15,order:-1},m:'land'},
 {n:'Lucius Cornelius Scipio Barbatus',w:'Der Gebildete',d:'Tapfer und klug, so steht es auf seinem Grab.',fx:{rp:.15},m:'bund'},
 {a:2,n:'Publius Valerius Laevinus',w:'Der Standhafte',d:'Er verliert gegen Pyrrhus und stellt sich am nächsten Tag wieder auf.',fx:{def:.15},m:'sieg'},
 {a:2,n:'Gaius Fabricius Luscinus',w:'Der Ehrliche',d:'Pyrrhus will ihn kaufen und dann mit einem Elefanten erschrecken. Beides misslingt.',fx:{order:2},m:'bund'},
 {a:2,n:'Tiberius Coruncanius',w:'Der Rechtsgelehrte',d:'Er lehrt das Recht als Erster öffentlich, für jeden, der zuhört.',fx:{rp:.15,order:.5},m:'bau'},
 {a:2,n:'Manius Curius Dentatus',w:'Der Unbestechliche',d:'Er kennt die Samniten und fürchtet keine Elefanten.',fx:{atk:.12},m:'sieg'},
 {a:2,n:'Spurius Carvilius Maximus',w:'Der Eroberer',d:'Aus erbeuteten Rüstungen lässt er ein Standbild gießen, das man vom Albaner Berg aus sieht.',fx:{atk:.08,tax:.06},m:'land'},
 {a:2,n:'Quintus Ogulnius Gallus',w:'Der Münzmeister',d:'In seinem Jahr prägt Rom die ersten eigenen Silbermünzen.',fx:{tax:.15},m:'schatz'},
 {a:3,n:'Appius Claudius Caudex',w:'Der Wagemutige',d:'Er setzt bei Nacht über die Meerenge, auf geliehenen Booten.',fx:{atk:.12},m:'land'},
 {a:3,n:'Gaius Duilius',w:'Der Mann der Schiffe',d:'Sein Denkmal auf dem Forum trägt die Schnäbel der Feinde.',fx:{atk:.06,tax:.06},m:'bau'},
 {a:3,n:'Marcus Atilius Regulus',w:'Der Eidestreue',d:'Er gibt sein Wort und hält es, auch als es ihn das Leben kostet.',fx:{atk:.15,def:-.05},m:'sieg'},
 {a:3,n:'Lucius Caecilius Metellus',w:'Der Elefantenfänger',d:'Bei Panormus erbeutet er über hundert Tiere und führt sie durch Rom.',fx:{def:.15},m:'sieg'},
 {a:3,n:'Aulus Atilius Calatinus',w:'Der Vertraute',d:'Alle Stämme sagen, er sei der erste Mann des Volkes gewesen.',fx:{order:2},m:'schatz'},
 {a:3,n:'Gaius Lutatius Catulus',w:'Der Letzte Versuch',d:'Die Kasse ist leer. Reiche Bürger zahlen die Flotte aus eigener Tasche.',fx:{tax:.15},m:'schatz'}];
const rmAkt=()=>{const i=scenStepI();return i<5?1:i<9?2:3;};
const rmBauSum=ids=>ids.reduce((n,i)=>S.prov[i].owner===S.player?n+Object.values(S.prov[i].b||{}).reduce((a,v)=>a+(typeof v==='number'?v:0),0):n,0);
const RM_VER={   // Versprechen: Text, Stand [ist, soll]
 sieg:{t:'eine Schlacht gewinnen',p:K=>[stW(S.player)-K.w0,1]},land:{t:'eine Provinz erobern oder verbünden',p:K=>[provsOf(S.player).length-K.p0,1]},
 bund:{t:'einen Bundesgenossen gewinnen',p:K=>[(rmFl().rm_bund||0)-K.b0,1]},bau:{t:'zwei Bauten vollenden',p:K=>[rmBauSum(K.ids)-K.s0,2]},schatz:{t:'am Jahresende 350 Gold in der Kasse haben',p:K=>[Math.floor(S.fac[S.player].gold),350]}};
const RM_FXN={atk:'Angriff',def:'Verteidigung',tax:'Steuern',rp:'Forschung',order:'Ordnung'};
const rmFxT=fx=>Object.keys(fx).map(k=>`${RM_FXN[k]} ${fx[k]>0?'+':'−'}${k==='order'?Math.abs(fx[k]):Math.round(Math.abs(fx[k])*100)+' %'}`).join(', ');
function rmStart(f){const Z=S.scen;Z.ruhm=15;const F=rmFl();F.rm_bund=0;F.rm_ok=0;F.rm_w=stW(f);rmWahl();}
function rmWahl(){const F=rmFl();F.rm_next=S.turn+4;const old=F.rm_last||[];let L=RM_KON.map((k,i)=>i).filter(i=>(RM_KON[i].a||1)===rmAkt()&&!old.includes(i)&&!(RM_KON[i].m==='bund'&&!rmBundCand().length));
  if(!F.rm_last)L=[0,2,3];else for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
  const out=[];for(const i of L){if(out.length<3&&!out.some(j=>RM_KON[j].m===RM_KON[i].m))out.push(i);}rmQ({id:'wahl',L:out});}
function rmGewaehlt(i){const F=rmFl(),K=RM_KON[i],f=S.player;F.rm_last=[i,...(F.rm_last||[])].slice(0,3);const ids=provsOf(f).slice();
  F.rm_kon={i,t:S.turn,w0:stW(f),p0:provsOf(f).length,b0:F.rm_bund||0,ids,s0:rmBauSum(ids)};for(const k in K.fx)addMod(f,k,K.fx[k],4,`Konsul ${K.n}`);
  // Aushebung: jedes neue Konsulpaar stellt frische Männer auf
  const A=S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat&&S.prov[a.p].owner===f&&a.units.length<armyMax(f)).sort((a,b)=>a.units.length-b.units.length);let wo='';
  if(A.length){A[0].units.push(newUnit(f,'sword','manipel'));wo=A[0].name;}else{const c=PI.latium;if(S.prov[c].owner===f){scenArmy(f,c,[['sword','manipel'],['spear','socii']],K.n);wo='Rom';}}
  const L=S.prov[PI.latium];if(L.owner===f)L.gar=Math.max(L.gar,Math.min(30,L.gar+4));
  try{const D=dynOf(f);D.ruler.n=K.n;D.ruler.sex='m';D.ruler.age=45;}catch(e){}
  addLog(`${K.n} ist Konsul. Er hat versprochen: ${RM_VER[K.m].t}.${wo?` Die neue Aushebung stellt eine Einheit (${wo}).`:''}`,true,'info');}
function rmJahr(){const F=rmFl(),Kn=F.rm_kon;if(!Kn)return;const K=RM_KON[Kn.i],[c,n]=RM_VER[K.m].p(Kn),ok=c>=n;F.rm_kon=null;
  if(ok){F.rm_ok=(F.rm_ok||0)+1;scenFame(S.player,10);S.fac[S.player].gold+=120;addLog(`${K.n} hat Wort gehalten (${RM_VER[K.m].t}). Ruhm +10, 120 Gold.`,true,'good');}
  else{scenFame(S.player,-5);S.scen.ruhm=Math.max(0,S.scen.ruhm);addMod(S.player,'order',-0.5,4,'Gebrochenes Versprechen');addLog(`${K.n} hat sein Versprechen gebrochen (${RM_VER[K.m].t}). Ruhm −5, Ordnung −0,5 für ein Jahr.`,true,'bad');}
  F.rm_bil={n:K.n,ok,t:RM_VER[K.m].t};}
/* ---- Bundesgenossen ---- */
const rmIt=pi=>/^it_/.test(PROV_DEF[pi].reg)||(pi===PI.messana&&scenStepI()>=9);
function rmBundCand(){const f=S.player;return S.prov.map((P,i)=>i).filter(i=>rmIt(i)&&isAct(i)&&S.prov[i].owner==='frei'&&[...ADJ[i]].some(n=>S.prov[n].owner===f&&(!isSeaLink(i,n)||i===PI.messana)));}
function rmBundPreis(){const F=rmFl(),n=F.rm_bund||0,K=F.rm_kon?RM_KON[F.rm_kon.i]:null;return{r:Math.min(30,6+4*n),g:Math.round((40+15*n)*(K&&K.bund||1))};}
function rmBundWhy(pi){const c=rmBundPreis();if((S.scen.ruhm||0)<c.r)return`Rom ist hier noch nicht angesehen genug (${c.r} Ruhm nötig).`;if(S.fac[S.player].gold<c.g)return`${c.g} Gold nötig.`;if(siegeAt(pi))return'Die Stadt wird belagert.';return null;}
function rmBund(pi){const f=S.player,F=rmFl();if(!rmOn()||!rmBundCand().includes(pi)||rmBundWhy(pi))return false;const c=rmBundPreis(),P=S.prov[pi];S.fac[f].gold-=c.g;S.scen.ruhm-=c.r;
  P[OWN()]=f;P.unrest=0;P.bund=1;P.integ=60;F.rm_bund=(F.rm_bund||0)+1;let wo='Garnison';
  const a=S.armies.filter(x=>x.f===f&&x.units.length&&!x.boat&&x.units.length<armyMax(f)).sort((x,y)=>(ADJ[pi].has(y.p)?1:0)-(ADJ[pi].has(x.p)?1:0)||x.units.length-y.units.length)[0];
  if(a){a.units.push(newUnit(f,'spear','socii'));wo=a.name;}else P.gar+=4;
  addLog(`${PROV_DEF[pi].name} wird Bundesgenosse Roms. Die Stadt behält ihre Gesetze und schickt Männer (${wo}).`,true,'good');try{refreshOwnership();}catch(e){}return true;}
function rmBundHtml(pi){try{if(!rmOn())return'';if(S.prov[pi].bund&&S.prov[pi].owner===S.player)return'<p class="note" style="margin:4px 0">Bundesgenosse Roms: eigene Gesetze, keine Unruhe durch die Übernahme.</p>';if(!rmBundCand().includes(pi))return'';const c=rmBundPreis(),w=rmBundWhy(pi);
  return`<div class="row" style="margin:6px 0"><button class="btn primary" data-act="rmbund" data-p="${pi}"${w?' disabled':''}>Als Bundesgenossen gewinnen · ${c.r} Ruhm, ${c.g} Gold</button></div><p class="note" style="margin:2px 0 6px">${w||'Die Provinz kommt ohne Kampf zu dir und stellt sofort eine Einheit Socii. Bundesgenossen zahlen mehr als die Hälfte ihres Solds selbst.'} Dein Ruhm: ${Math.round(S.scen.ruhm||0)}.</p>`;}catch(e){return'';}}
/* ---- Sentinum: das Heer des großen Bundes ---- */
function rmSentinum(f){const F=rmFl();if(F.rm_sen)return;F.rm_sen='lauf';F.rm_senT=S.turn;const fr=S.fac.samniten;fr.alive=true;fr.born=true;fr.gold=Math.max(fr.gold||0,200);
  const T=['umbrien','picenum','arretium','etrurien','aemilia','samnium','hirpinien','apulien','lukanien'].map(id=>PI[id]).find(i=>i!=null&&S.prov[i].owner!==f);if(T==null){F.rm_sen='won';return;}
  if(S.prov[T].owner!=='samniten'){S.prov[T][OWN()]='samniten';S.prov[T].gar=Math.min(S.prov[T].gar,6);}F.rm_senP=T;if(!atWar(f,'samniten'))try{declareWar('samniten',f,true);}catch(e){}
  const mk=(gen,name,u)=>{const a=scenArmy('samniten',T,u,gen);a.name=name;a.rmSen=1;a.hold=S.turn+1;return a.id;};
  F.rm_ids=[mk('Gellius Egnatius','Heer des Gellius Egnatius',[['spear'],['spear'],['sword'],['sword'],['missile']]),mk('Brennus der Senonen','Gallische Senonen',[['sword','langschw'],['sword','langschw'],['sword'],['cav']]),mk('Lars Tolumnius','Aufgebot der Etrusker',[['spear'],['spear'],['missile']])];F.rm_n=3;F.rm_b=[];
  try{refreshOwnership();}catch(e){}addLog(`Der große Bund sammelt sich in ${PROV_DEF[T].name}: Samniten, Gallier und Etrusker mit 12 Einheiten.`,true,'bad');rmQ({id:'sentinum',p:T});}
function rmSenRound(){const F=rmFl();if(F.rm_sen!=='lauf')return;const B=F.rm_b=F.rm_b||[];for(const id of F.rm_ids||[])if(!B.includes(id)&&!S.armies.some(x=>x.id===id&&x.units.length))B.push(id);
  if(B.length>=F.rm_n){rmSenWon();return;}
  const age=S.turn-F.rm_senT,L=S.armies.filter(x=>x.rmSen&&x.units.length&&!B.includes(x.id));
  if(!atWar(S.player,'samniten')){try{declareWar('samniten',S.player,true);}catch(e){}addLog('Solange der große Bund im Feld steht, gibt es keinen Frieden.',true,'bad');}
  for(const x of L)x.hold=S.turn+1;   // die Heere bleiben beisammen und getrennt: sonst legte die KI sie zusammen
  if(age<10){if(age===7)addLog('Der große Bund bricht bald auf: In drei Runden ziehen die Heere gegen Rom.',true,'bad');}
  else if((age-10)%3===0){   // Aufbruch nach Rom: alle drei Runden greift das stärkste Heer eine römische Nachbarprovinz an
    const x=L.sort((a,b)=>armyMen(b)-armyMen(a))[0],T=[...ADJ[x.p]].filter(n=>S.prov[n].owner===S.player&&!isSeaLink(x.p,n)).sort((a,b)=>(PROV_DEF[b].id==='latium')-(PROV_DEF[a].id==='latium')||S.prov[a].gar-S.prov[b].gar)[0];
    if(T!=null)try{x.mp=maxMP(x);const res=resolveAttack(x,T);addLog(res&&res.win?`${x.name} bricht in ${PROV_DEF[T].name} ein!`:`${PROV_DEF[T].name} schlägt ${x.name} zurück.`,true,res&&res.win?'bad':'good');}catch(e){console.warn('Bund greift an',e);}}}
function rmSenWon(){const F=rmFl();if(F.rm_sen!=='lauf')return;F.rm_sen='won';scenFame(S.player,20);for(const x of S.armies)if(x.rmSen)delete x.hold;
  addLog('Sentinum! Der große Bund ist zerschlagen. Ruhm +20.',true,'good');if(F.rm_dev)rmQ({id:'decius'});F.rm_tri=S.turn;rmQ({id:'triumph',g:1});}
function rmTally(A,D,aWon){try{if(!rmOn())return;const F=rmFl(),f=S.player;
  for(const[L,lost]of[[A,!aWon],[D,aWon]])for(const x of L)if(x.rmSen&&lost&&F.rm_b&&!F.rm_b.includes(x.id)){F.rm_b.push(x.id);delete x.rmSen;addLog(`${x.name} ist geschlagen.`,true,'good');}
  try{rmPyrTally(A,D,aWon);}catch(e){console.warn('Pyrrhus-Bilanz',e);}
  const win=(A.some(x=>x.f===f)&&aWon)||(D.some(x=>x.f===f)&&!aWon);if(win){scenFame(f,5);F.rm_sieg=(F.rm_sieg||0)+1;}
  if(F.rm_sen==='lauf'&&F.rm_b&&F.rm_b.length>=F.rm_n)rmSenWon();
  else if(win&&F.rm_sieg>=3&&S.turn-(F.rm_tri==null?-99:F.rm_tri)>=8){F.rm_tri=S.turn;F.rm_sieg=0;rmQ({id:'triumph'});}}catch(e){console.warn('Republik-Bilanz',e);}}
function rmRound(){if(!rmOn())return;const F=rmFl();if(F.rm_next==null)return;rmSenRound();try{rmPyrRound();}catch(e){console.warn('Pyrrhus',e);}if(S.turn>=F.rm_next){rmJahr();rmWahl();}}
SC_COND.rmbund=(f,g)=>[Math.min(g.n||1,rmFl().rm_bund||0),g.n||1];
SC_COND.sentinum=()=>{const F=rmFl();return F.rm_sen==='won'?[1,1]:[Math.min((F.rm_b||[]).length,(F.rm_n||3)-1),F.rm_n||3];};
SC_COND.rmfriede=f=>[['samnium','hirpinien'].filter(id=>S.prov[PI[id]].owner===f).length+Math.min(5,S.prov.filter((P,i)=>P.owner===f&&/^it_/.test(PROV_DEF[i].reg)&&i!==PI.samnium&&i!==PI.hirpinien).length),7];
{const _sn=scenNeed;scenNeed=function(f,g){if(g&&g.cond==='sentinum')return 14;if(g&&g.cond==='rmfriede')return 16;if(g&&g.cond==='rmbund')return 6;if(g&&(g.cond==='pyrrhus'||g.cond==='benevent'))return 16;if(g&&g.cond==='rmflotte')return 10;return _sn(f,g);};}
const RM_LEG=50;
function rmLegWhy(){const F=rmFl();if((S.scen.ruhm||0)<RM_LEG)return`${RM_LEG} Ruhm nötig.`;if(F.rm_legT!=null&&S.turn-F.rm_legT<4)return`Erst in ${4-(S.turn-F.rm_legT)} Runden wieder möglich.`;if(S.prov[PI.latium].owner!==S.player)return'Latium ist nicht in deiner Hand.';return null;}
function rmLegion(){if(!rmOn()||rmLegWhy())return false;const f=S.player,c=PI.latium;S.scen.ruhm-=RM_LEG;rmFl().rm_legT=S.turn;const u=[['sword','manipel'],['spear','socii']],a=S.armies.find(x=>x.f===f&&x.p===c&&!x.boat&&x.units.length&&x.units.length+2<=armyMax(f));
  if(a)a.units.push(...u.map(([x,v])=>newUnit(f,x,v)));else scenArmy(f,c,u);addLog('Roms Ansehen zieht Freiwillige an: Eine neue Legion sammelt sich in Latium.',true,'good');return true;}
function rmBar(){try{if(!rmOn())return'';const F=rmFl(),Kn=F.rm_kon;let h=` · Bundesgenossen ${F.rm_bund||0}`;if(Kn){const K=RM_KON[Kn.i],[c,n]=RM_VER[K.m].p(Kn),ok=c>=n;
  h+=`<div style="margin-top:4px">Konsul <b>${esc(K.n)}</b> <span class="muted">(${rmFxT(K.fx)})</span><br>Versprechen: ${RM_VER[K.m].t} · <b style="color:${ok?'#8fbf6a':'inherit'}">${ok?'erfüllt':K.m==='schatz'?`${Math.max(0,c)} von ${n}`:'offen'}</b> · Neuwahl in ${Math.max(0,F.rm_next-S.turn)} Runden</div>`;}
  const w=rmLegWhy();h+=`<div style="margin-top:6px"><button class="btn small" data-act="rmlegion"${w?' disabled':''} title="${esc(w||'Zwei Einheiten in Latium')}">Legion ausheben (${RM_LEG} Ruhm)</button></div>`;return h;}catch(e){return'';}}
function rmEv(id,m){const F=rmFl(),f=S.player;{const e2=rmEv2(id,m);if(e2)return e2;}
  if(id==='wahl'){const B=F.rm_bil;F.rm_bil=null;return{E:{id:'rm_wahl',img:'rm_wahl',eb:'Rom wählt',title:()=>'Wer wird Konsul?',text:()=>`${B?(B.ok?`${B.n} hat Wort gehalten. `:`${B.n} ist an seinem Versprechen gescheitert. `):''}Jeder Bewerber bringt seine Stärke mit und verspricht dem Volk etwas. Hält er es bis zur nächsten Wahl, wächst Roms Ruhm. Bricht er es, murrt die Stadt. Mit jeder Wahl hebt Rom außerdem eine neue Einheit aus.`,
    opts:m.L.map(i=>{const K=RM_KON[i];return{label:K.n,desc:()=>`${K.w}. ${K.d} ${rmFxT(K.fx)}. Verspricht: ${RM_VER[K.m].t}.`,fx:()=>{rmGewaehlt(i);return null;}};})},ctx:{}};}
  if(id==='sentinum'){const pn=PROV_DEF[m.p].name;return{E:{id:'rm_sentinum',img:'rm_sentinum',eb:'Akt I · Sentinum',title:()=>'Der große Bund lagert vor uns',text:()=>`In ${pn} stehen drei Heere: Samniten, gallische Senonen und Etrusker, zusammen zwölf Einheiten. Sie warten zehn Runden, dann ziehen sie gegen Rom. Wie gehst du vor?`,opts:[
    {label:'Etrurien plündern lassen',cost:()=>120,desc:()=>'Eine kleine Truppe verwüstet das Land der Etrusker. Ihr Aufgebot kehrt um, der Bund hat drei Einheiten weniger. So machten es die Konsuln wirklich.',fx:()=>{const x=S.armies.find(a=>a.id===F.rm_ids[2]);if(x){x.units=[];S.armies=S.armies.filter(a=>a!==x);}F.rm_ids=F.rm_ids.slice(0,2);F.rm_n=2;addLog('Die Etrusker ziehen ab, um ihre Felder zu schützen.',true,'good');return'Das Aufgebot der Etrusker zieht ab.';}},
    {label:'Decius weiht sich den Göttern',desc:()=>'Angriff +20 % für 8 Runden. Siegt Rom bei Sentinum, bezahlt Decius Mus mit seinem Leben.',fx:()=>{F.rm_dev=1;addMod(f,'atk',.2,8,'Die Weihe des Decius');return'Die Männer schwören, ihm zu folgen.';}},
    {label:'Mit Fabius abwarten',desc:()=>'Verteidigung +20 % und Angriff +5 % für 8 Runden. Fabius lässt die Gallier sich müde kämpfen.',fx:()=>{addMod(f,'def',.2,8,'Der Plan des Fabius');addMod(f,'atk',.05,8,'Der Plan des Fabius');return'Fabius wartet auf seine Stunde.';}}]},ctx:{}};}
  if(id==='decius')return{E:{id:'rm_decius',img:'rm_decius',eb:'Akt I · Sentinum',title:()=>'Decius Mus ist gefallen',text:()=>'Als sein Flügel wich, sprach Decius die alten Worte, trieb sein Pferd in die dichtesten Reihen der Gallier und kam nicht zurück. Fabius ließ den Leichnam einen Tag lang suchen und hielt ihm selbst die Grabrede. Drei Generationen seiner Familie sollen so gestorben sein.',opts:[{label:'Rom trauert',desc:()=>'Ruhm +5',fx:()=>{scenFame(f,5);const a=S.armies.find(x=>x.f===f&&x.gen&&/Decius/.test(x.gen.n));if(a)a.gen.n='Lucius Livius Denter';return null;}}]},ctx:{}};
  if(id==='triumph'){const c=PI.latium;return{E:{id:'rm_triumph',img:'ev_triumph',eb:m.g===2?'Triumph über Pyrrhus':m.g?'Triumph über den großen Bund':'Der Senat bewilligt einen Triumph',title:()=>'Der Feldherr zieht durch die Stadt',text:()=>'Vier weiße Pferde ziehen den Wagen über die Heilige Straße. Vor ihm gehen die Gefangenen und die Wagen mit der Beute, hinter ihm singen die Soldaten Spottlieder. Ein Sklave hält ihm den Kranz über das Haupt und flüstert: Bedenke, dass du ein Mensch bist. Was geschieht mit der Beute?',opts:[
    {label:'Ein Fest für das Volk',desc:()=>'Ordnung +2 für 8 Runden, Ruhm +5',fx:()=>{addMod(f,'order',2,8,'Triumph');scenFame(f,5);return'Ganz Rom feiert.';}},
    {label:'Einen Tempel geloben',desc:()=>'In Latium entsteht ein Tempel (eine Stufe), Ruhm +10',fx:()=>{const P=S.prov[c];if(P.owner===f)P.b.temple=Math.min(3,(P.b.temple||0)+1);scenFame(f,10);return'Der Tempel wird gelobt.';}},
    {label:'Beute an die Soldaten',desc:()=>'Alle Heere gewinnen Erfahrung und füllen ihre Reihen auf',fx:()=>{for(const a of S.armies)if(a.f===f&&a.units.length&&!a.boat){gainXP(a,60);for(const u of a.units)u.men=Math.max(u.men,Math.round(unitStat(f,u.r,u.v).men*.9));}return'Die Legionen jubeln.';}}]},ctx:{}};}
  return null;}

/* ---- Akt II: Zeitsprung, Pyrrhus (Zermürbung), Beneventum ---- */
function rmSprung(f,y){const alt=S.year;try{hauYear(y);}catch(e){}for(const a of S.armies)if(a.f===f)for(const u of a.units)u.men=Math.max(u.men,Math.round(unitStat(f,u.r,u.v).men*.95));S.fac[f].gold+=150;if(S.year>alt)addLog(`${S.year-alt} Jahre vergehen. Die Heere sind wieder aufgefüllt.`,true,'info');}
SC_COND.pyrrhus=()=>{const F=rmFl(),y=F.rm_py;return!y?[0,50]:[y.ende?50:Math.max(0,Math.min(49,Math.round(rmPyrLoss()*100))),50];};
SC_COND.benevent=()=>[rmFl().rm_ben==='won'?1:0,1];
SC_COND.rmflotte=(f,g)=>[Math.min(g.n,(S.fleets||[]).filter(x=>x.f===f).reduce((n,x)=>n+x.n,0)),g.n];
const rmPyrA=()=>{const y=rmFl().rm_py;return y?S.armies.find(a=>a.id===y.id&&a.units.length):null;};
const rmPyrLoss=()=>{const y=rmFl().rm_py,a=rmPyrA();return!y?0:!a?1:1-armyMen(a)/y.m0;};
function rmPyrLand(f,nr){const F=rmFl();if(nr===2&&F.rm_ben)return;const E=S.fac.epirus;E.alive=true;E.born=true;E.gold=Math.max(E.gold||0,300);
  const own=i=>S.prov[i].owner===f;let T=['tarent','lukanien','bruttium','apulien'].map(id=>PI[id]).find(i=>!own(i));
  if(T==null){T=PI.tarent;S.prov[T][OWN()]='tarent';S.fac.tarent.alive=true;S.prov[T].gar=Math.max(S.prov[T].gar,8);for(const a of S.armies)if(a.p===T&&a.f===f){const b=[...ADJ[T]].find(n=>own(n));if(b!=null)a.p=b;}addLog('Tarent öffnet Pyrrhus die Tore und vertreibt die römische Besatzung.',true,'bad');}
  if(S.prov[T].owner!=='tarent'&&S.prov[T].owner!=='epirus'){S.prov[T][OWN()]='epirus';}
  for(const x of['epirus','tarent'])if(alive(x)&&!atWar(f,x))try{declareWar(x,f,true);}catch(e){}
  try{const d=dip('epirus','tarent');d.st='ally';d.rel=60;}catch(e){}
  const u=nr===1?[['cav','elef'],['cav','elef'],['cav'],['cav'],['spear'],['spear'],['spear'],['spear'],['sword'],['sword'],['missile'],['missile']]:[['cav','elef'],['cav','elef'],['cav'],['cav'],['spear'],['spear'],['spear'],['sword'],['sword'],['missile']];
  const a=scenArmy('epirus',T,u,'Pyrrhus von Epirus');a.name='Heer des Pyrrhus';a.hold=S.turn+1;a.gen.lvl=5;for(const x of a.units)x.men=Math.round(x.men*(x.v==='elef'?1:nr===1?1.25:1.1));try{refreshOwnership();}catch(e){}
  if(nr===1){F.rm_py={id:a.id,m0:armyMen(a),t:S.turn,sch:0};addLog(`Pyrrhus landet in ${PROV_DEF[T].name}: zwölf Einheiten, darunter zwei mit Kriegselefanten.`,true,'bad');rmQ({id:'pyrrhus',p:T});}
  else{F.rm_ben='lauf';F.rm_py={id:a.id,m0:armyMen(a),t:S.turn,sch:0,nr:2};addLog(`Pyrrhus ist aus Sizilien zurück und steht in ${PROV_DEF[T].name}.`,true,'bad');rmQ({id:'benevent',p:T});}}
const RM_ITAL=['rom','tarent','epirus','samniten','etrusker','senonen','insubrer','veneter','ligurer','boier'];   // nur diese Mächte erobern in der Republik in Italien
function rmSueden(f){   // Nach Tarents Fall zerfällt der Widerstand: fremde Besitzer im Süden werden frei (gemessen: Makedonien, mit Rom verbündet, hielt Lukanien und Bruttium)
  rmFl().rm_sued=1;const S1=['lukanien','bruttium','samnium','hirpinien','apulien','daunien','tarent'].map(id=>PI[id]),n=[];S.prov.forEach((P,i)=>{const o=P.owner;if(o==='frei'||isHumanP(o)||!/^it_/.test(PROV_DEF[i].reg))return;if(S1.includes(i)||['tarent','epirus','samniten'].includes(o)){S.armies=S.armies.filter(a=>a.p!==i||a.f!==o);P[OWN()]='frei';P.gar=Math.max(P.gar||0,9);n.push(PROV_DEF[i].name);}});
  if(!n.length)return;try{refreshOwnership();}catch(e){}addLog(`Ohne Tarent zerfällt der Widerstand im Süden. Frei und ohne Schutzherrn: ${n.join(', ')}. Rom kann sie als Bundesgenossen gewinnen.`,true,'good');}
function rmTarent(f){for(const P of S.prov)if(P.owner==='epirus'&&/^it_/.test(PROV_DEF[S.prov.indexOf(P)].reg)){const T=S.fac.tarent;T.alive=true;T.born=true;P[OWN()]='tarent';}const i=PI.tarent;if(S.prov[i].owner!==f){if(S.prov[i].owner!=='tarent')S.prov[i][OWN()]='tarent';S.fac.tarent.alive=true;try{const d=dip(f,'tarent');d.truce=0;if(!atWar(f,'tarent'))declareWar(f,'tarent',true);}catch(e){}}try{refreshOwnership();}catch(e){}}
function rmInsel(F){const st=scenStepI(),f=S.player;if(st<9)return;   // Sizilien gehört in Akt III Karthago oder Rom, sonst sperrt ein Verbündeter (gemessen: Syrakus in Lilybaeum) das Ziel
  for(const [id,z] of [['messana','frei'],['lilybaeum','karthago']]){const i=PI[id],P=S.prov[i],o=P.owner;if(o===f||o==='karthago'||o==='frei'&&id==='messana'||z==='karthago'&&!alive('karthago'))continue;S.armies=S.armies.filter(a=>a.p!==i||a.f===f||a.f==='karthago');P[OWN()]=z;P.gar=Math.max(P.gar||0,12);try{refreshOwnership();}catch(e){}addLog(z==='frei'?'Die Mamertiner werfen die fremde Besatzung aus Messana.':'Karthago setzt sich wieder in Lilybaeum fest.',true,'info');}
  if(st===10){if(F.rm_werft==null)F.rm_werft=S.turn;if(!F.rm_leihe&&S.turn-F.rm_werft>=4&&S.fac[f].gold<300){F.rm_leihe=1;S.fac[f].gold+=400;addLog('Die Staatskasse ist leer. Reiche Bürger strecken das Geld für die Flotte vor: +400 Gold.',true,'good');}}}
function rmPyrRound(){const F=rmFl();if(scenStepI()===9&&!F.rm_sued)rmSueden(S.player);rmInsel(F);if(F.rm_benT!=null&&S.turn>=F.rm_benT&&!F.rm_ben)rmPyrLand(S.player,2);const y=F.rm_py;if(y&&y.ende&&!y.weg){y.weg=1;const x=rmPyrA();if(x)S.armies=S.armies.filter(q=>q!==x);}if(!y||y.ende)return;const a=rmPyrA(),f=S.player;
  if(!a||(!y.nr&&rmPyrLoss()>=.5)){rmPyrEnde();return;}
  a.hold=S.turn+1;if(!atWar(f,'epirus'))try{declareWar('epirus',f,true);}catch(e){}
  if((y.pause||0)>S.turn)return;const age=S.turn-y.t;if(age<3||age%3)return;   // alle drei Runden greift Pyrrhus eine römische Nachbarprovinz an
  const T=[...ADJ[a.p]].filter(n=>S.prov[n].owner===f&&!isSeaLink(a.p,n)).sort((p,q)=>S.prov[p].gar-S.prov[q].gar)[0];
  if(T==null){const w=[...ADJ[a.p]].filter(n=>isAct(n)&&!isSeaLink(a.p,n)&&/^it_/.test(PROV_DEF[n].reg)).find(n=>[...ADJ[n]].some(m=>S.prov[m].owner===f));if(w!=null)a.p=w;return;}
  a.mp=maxMP(a);const res=resolveAttack(a,T);addLog(res&&res.win?`Pyrrhus siegt in ${PROV_DEF[T].name}. Es hat ihn viele seiner besten Männer gekostet.`:`${PROV_DEF[T].name} hält gegen Pyrrhus.`,true,res&&res.win?'bad':'good');}
function rmPyrTally(A,D,aWon){const F=rmFl(),y=F.rm_py;if(!y||y.ende)return;const inA=A.find(x=>x.id===y.id),inD=D.find(x=>x.id===y.id),a=inA||inD;if(!a)return;const sieg=inA?aWon:!aWon;y.sch++;
  if(sieg&&a.units.length){for(const u of a.units)u.men=Math.max(1,Math.round(u.men*.9));addLog(`Ein Pyrrhussieg: Das Heer des Königs hat ${Math.round(rmPyrLoss()*100)} % seiner Männer verloren.`,true,'info');}
  if(y.nr&&!sieg){F.rm_ben='won';y.ende=1;scenFame(S.player,20);addLog('Beneventum! Pyrrhus ist geschlagen und verlässt Italien. Ruhm +20.',true,'good');try{makePeace(S.player,'epirus');}catch(e){}F.rm_tri=S.turn;rmQ({id:'elefanten'});rmQ({id:'triumph',g:2});return;}
  if(!y.nr&&y.sch===1)rmQ({id:'kineas'});}
function rmPyrEnde(){const F=rmFl(),y=F.rm_py,a=rmPyrA();if(!y||y.ende)return;y.ende=1;if(a)S.armies=S.armies.filter(x=>x!==a);
  if(y.nr){if(F.rm_ben!=='won'){F.rm_ben='won';scenFame(S.player,15);addLog('Das Heer des Pyrrhus hat sich aufgelöst. Er verlässt Italien.',true,'good');try{makePeace(S.player,'epirus');}catch(e){}}}
  else{scenFame(S.player,15);addLog('Pyrrhus gibt Italien vorerst auf und segelt nach Sizilien. Ruhm +15.',true,'good');rmQ({id:'fort'});}}
/* ---- Akt III: Hieron, Krieg mit Karthago, Flotte, Enterbrücke ---- */
function rmHieron(f){const M=S.prov[PI.messana];if(M.owner!==f){for(const a of S.armies)if(a.p===PI.messana&&a.f!==f){const b=[...ADJ[a.p]].find(n=>S.prov[n].owner===a.f);if(b!=null)a.p=b;else a.units=[];}M[OWN()]='frei';M.gar=Math.max(9,Math.min(12,M.gar));try{refreshOwnership();}catch(e){}}rmQ({id:'hieron'});}
function rmPunisch(f){if(!atWar(f,'karthago'))try{const d=dip(f,'karthago');d.truce=0;d.nap=0;if(d.st==='ally')d.st='peace';declareWar('karthago',f,true);}catch(e){}addLog('Karthago will Rom nicht auf Sizilien dulden. Der Krieg beginnt.',true,'bad');rmQ({id:'wrack'});}
function rmMylae(f){try{SCX.fleet('karthago','messana',2,'Flotte des Hannibal Gisko');}catch(e){}rmQ({id:'rabe'});}
{const _fp=fleetPower;fleetPower=function(fl){const p=_fp(fl);try{return rmOn()&&fl.f===S.player&&rmFl().rm_rabe?p*1.35:p;}catch(e){return p;}};}
const rmHafen=()=>['latium','kampanien','bruttium','messana','lukanien','tarent'].map(id=>PI[id]).find(i=>S.prov[i].owner===S.player);
// Der Gegner des laufenden Schritts schließt keinen Frieden: Ein Waffenstillstand würde das Ziel zehn Runden lang sperren
function rmKeinFriede(x){try{if(!rmOn())return false;const i=scenStepI();return x==='samniten'?i>=1&&i<=4:x==='epirus'?i===6||i===7&&!!rmFl().rm_ben:x==='tarent'?i>=6&&i<=9:x==='karthago'&&i>=10&&i<=12;}catch(e){return false;}}
function rmChoice(act){const f=S.player,F=rmFl();if(act==='rm_gesandte'){F.rm_tar=1;addMod(f,'order',1,12,'Gerechter Krieg');scenFame(f,5);addLog('Postumius spricht schlechtes Griechisch, das Theater lacht, und jemand beschmutzt seine Toga. Lacht nur, sagt er, dieses Kleid werdet ihr mit Blut waschen.',true,'info');}
  if(act==='rm_marsch'){F.rm_tar=1;addMod(f,'atk',.1,8,'Marsch auf Tarent');}if(F.rm_tar&&alive('tarent')&&!atWar(f,'tarent'))try{declareWar(f,'tarent',true);}catch(e){}}
function rmEv2(id,m){const F=rmFl(),f=S.player,E=(o)=>({E:o,ctx:{}}),W=[{label:'Weiter',desc:()=>'',fx:()=>null}];
  if(id==='pyrrhus')return E({id:'rm_pyrrhus',img:'rm_pyrrhus',eb:'Akt II · Pyrrhus',title:()=>'Der König und seine Elefanten',text:()=>`Pyrrhus steht in ${PROV_DEF[m.p].name}. Alle drei Runden greift er an. Er ist stark, aber sein Nachschub liegt jenseits des Meeres: Nach jedem Sieg verliert er ein Zehntel der Männer, die ihm noch bleiben. Halte deine Städte, schlage zu, wenn er geschwächt ist, und wähle gegen die Elefanten den Plan „Gassen öffnen“.`,opts:[{label:'Die Mauern verstärken',cost:()=>120,desc:()=>'Garnison +6 in allen Provinzen neben Pyrrhus',fx:()=>{for(const n of ADJ[m.p])if(S.prov[n].owner===f)S.prov[n].gar+=6;return'Die Städte rüsten sich.';}},{label:'Alle Männer zu den Fahnen',desc:()=>'Zwei neue Einheiten in Rom, Ordnung −1 für 8 Runden',fx:()=>{const c=PI.latium;if(S.prov[c].owner===f)scenArmy(f,c,[['sword','manipel'],['spear','socii']],'Publius Valerius Laevinus');addMod(f,'order',-1,8,'Aushebung');return'Selbst die Ärmsten werden bewaffnet.';}},{label:'Abwarten',desc:()=>'Keine Kosten',fx:()=>null}]});
  if(id==='kineas')return E({id:'rm_kineas',img:'rm_kineas',eb:'Akt II · Der Senat',title:()=>'Kineas bietet Frieden',text:()=>'Pyrrhus schickt seinen Redner Kineas nach Rom. Er merkt sich über Nacht die Namen aller Senatoren und verspricht einen milden Frieden, wenn Rom den Süden aufgibt. Viele nicken schon. Da lässt sich der blinde Appius Claudius in die Kurie tragen.',opts:[{label:'Auf Appius Claudius hören',desc:()=>'Kein Frieden, solange Pyrrhus in Italien steht. Ruhm +10, Verteidigung +10 % für 8 Runden.',fx:()=>{scenFame(f,10);addMod(f,'def',.1,8,'Die Rede des Appius');return'Kineas berichtet, der Senat sei eine Versammlung von Königen gewesen.';}},{label:'Auf Zeit verhandeln',desc:()=>'Pyrrhus hält sechs Runden still, die Heere füllen sich auf. Ruhm −10.',fx:()=>{S.scen.ruhm=Math.max(0,S.scen.ruhm-10);if(F.rm_py)F.rm_py.pause=S.turn+6;for(const a of S.armies)if(a.f===f)for(const u of a.units)u.men=Math.max(u.men,Math.round(unitStat(f,u.r,u.v).men*.9));return'Die Gesandten reisen hin und her.';}}]});
  if(id==='fort')return E({id:'rm_fort',img:'naval_win',eb:'Akt II · Pyrrhus',title:()=>'Pyrrhus segelt nach Sizilien',text:()=>'Die Griechen Siziliens rufen den König gegen Karthago. Er lässt eine Besatzung zurück und nimmt die Schiffe. Beim Ablegen soll er gesagt haben: Was für einen Ringplatz hinterlassen wir da den Römern und Karthagern. Er wird wiederkommen.',opts:W});
  if(id==='benevent')return E({id:'rm_benevent',img:'ev_feldherr',eb:'Akt II · Beneventum',title:()=>'Die letzte Schlacht des Königs',text:()=>`Pyrrhus steht mit zehn Einheiten in ${PROV_DEF[m.p].name}. Diesmal zählt nur der Sieg. Was lässt der Konsul vorbereiten?`,opts:[{label:'Brandpfeile gegen die Elefanten',cost:()=>120,desc:()=>'Die Tiere gehen durch: Pyrrhus verliert seine beiden Elefanten-Einheiten.',fx:()=>{const a=rmPyrA();if(a){a.units=a.units.filter(u=>u.v!=='elef');F.rm_py.m0=armyMen(a);}return'Ein verwundetes Jungtier ruft nach seiner Mutter, und die Herde stürmt durch die eigenen Reihen.';}},{label:'Auf dem Hügel lagern',desc:()=>'Verteidigung +25 % für 8 Runden',fx:()=>{addMod(f,'def',.25,8,'Lager bei Beneventum');return'Curius wartet auf gute Zeichen.';}},{label:'Im Morgengrauen angreifen',desc:()=>'Angriff +15 % für 6 Runden',fx:()=>{addMod(f,'atk',.15,6,'Angriff im Morgengrauen');return'Die Fackeln des Königs sind in der Nacht erloschen, sein Heer hat sich verirrt.';}}]});
  if(id==='elefanten')return E({id:'rm_eleph',img:'sc_hannibal',eb:'Akt II · Beneventum',title:()=>'Aus schlechtem Ausgang wird guter',text:()=>'Die Stadt Maleventum heißt von nun an Beneventum, guter Ausgang. Im Triumph führt Curius vier Elefanten durch Rom, die ersten, die man hier je gesehen hat. Pyrrhus stirbt zwei Jahre später in einer Gasse von Argos. Eine alte Frau hat ihm vom Dach einen Ziegel auf den Kopf geworfen.',opts:W});
  if(id==='hieron')return E({id:'rm_hieron',img:'ev_haendler',eb:'Akt III · Sizilien',title:()=>'Hieron von Syrakus',text:()=>'König Hieron belagert die Mamertiner mit gutem Recht. Er ist reich, klug und noch unentschieden. Ein Bündnis mit ihm wäre Korn und Hafen zugleich. Archimedes, ein junger Verwandter des Königs, zeichnet Kreise in den Sand.',opts:[{label:'Hieron ein Bündnis anbieten',cost:()=>150,desc:()=>'Syrakus wird Verbündeter Roms. So kam es wirklich, und er blieb fünfzig Jahre treu.',fx:()=>{if(alive('syrakus')&&S.prov[PI.syrakus].owner==='syrakus'){try{if(atWar(f,'syrakus'))makePeace(f,'syrakus');const d=dip(f,'syrakus');d.st='ally';d.rel=70;}catch(e){}return'Syrakus steht zu Rom.';}scenFame(f,5);return'Hieron herrscht nicht mehr. Sein Volk dankt Rom dennoch.';}},{label:'Keine Bindungen eingehen',desc:()=>'Ruhm +5',fx:()=>{scenFame(f,5);return null;}}]});
  if(id==='wrack')return E({id:'rm_wrack',img:'naval_win',eb:'Akt III · Die Flotte',title:()=>'Das Wrack am Strand',text:()=>'Der gestrandete Fünfruderer liegt halb im Sand. Die Zimmerleute haben jede Planke gezeichnet. Wie baut Rom seine erste Flotte?',opts:[{label:'Bäume fällen, sofort bauen',cost:()=>200,desc:()=>'Zwei Kriegsschiffe und ein Hafen stehen sofort bereit. Sechzig Tage vom Baum zum Schiff, schreibt Plinius.',fx:()=>{const i=rmHafen();if(i!=null){S.prov[i].b.port=Math.max(1,S.prov[i].b.port||0);SCX.fleet(f,PROV_DEF[i].id,2,'Erste Flotte Roms');}return'Die ersten Schiffe laufen vom Stapel.';}},{label:'Einen Hafen anlegen',desc:()=>'Kostenloser Hafen, die Schiffe baust du selbst.',fx:()=>{const i=rmHafen();if(i!=null)S.prov[i].b.port=Math.max(1,S.prov[i].b.port||0);return'Der Hafen ist fertig.';}}]});
  if(id==='rabe')return E({id:'rm_rabe',img:'naval_win',eb:'Akt III · Mylae',title:()=>'Der Rabe',text:()=>'Ein Unbekannter bringt dem Konsul eine Zeichnung: eine Brücke am Mast, elf Meter lang, mit einem Eisendorn wie der Schnabel eines Raben. Fällt sie, hängt der Feind fest. Bei Sturm macht sie die Schiffe schwer.',opts:[{label:'Alle Schiffe umrüsten',cost:()=>100,desc:()=>'Kampfkraft deiner Flotten +35 % in dieser Geschichte',fx:()=>{F.rm_rabe=1;return'Die Raben sitzen an den Masten.';}},{label:'Lieber rudern üben',desc:()=>'Eine zusätzliche Flotte mit einem Schiff',fx:()=>{const i=rmHafen();if(i!=null)SCX.fleet(f,PROV_DEF[i].id,1,'Übungsflotte');return'Bänke am Strand, Takt der Flöte.';}}]});
  return null;}

