function histOk(H,f){try{return!H.ok||!!H.ok(f);}catch(e){return true;}}
// ===== Ereignisse zu den Bildpaketen: Glaube, Asien, deutsche Länder (nur Spieler; Merker in F.hbEv mit Vorsatz x_) =====
const xOnce=(f,k)=>hbOnce(f,'x_'+k),xMark=(f,k)=>hbMark(f,'x_'+k);
function xAgo(f,k){const F=S.fac[f],t=F&&F.hbEv?F.hbEv['x_'+k]:null;return t==null?1e9:S.turn-t;}
function xForeign(f){const r=facRel(f);return r?provsOf(f).filter(pi=>S.prov[pi].rel&&S.prov[pi].rel!==r):[];}
function xUnrest(pi,d,why){const P=S.prov[pi];P.unrest=clamp((P.unrest||0)+d,0,8);if(d>0&&why)P.uw=why;}
function xPiety(f,d){try{if(kirOn(f)){const F=S.fac[f];F.piety=clamp(pietyOf(f)+d,0,100);}}catch(e){}}
function xRel(f,L,v,why){for(const x of L)try{relAdd(f,x,v,why);}catch(e){}}
const xDe=f=>!S.scen&&facCul(f)==='germanisch';
const xDeNb=f=>rivals(f).filter(x=>x!=='horde'&&facCul(x)==='germanisch');
const xKnown=f=>rivals(f).filter(x=>x!=='horde'&&knows(x)&&!atWar(f,x));
const xCity=f=>{const c=capitalOf(f);return c!=null?(PROV_DEF[c].city||PROV_DEF[c].name):'der Hauptstadt';};
Object.assign(EVIMG,{x_konzil:'re_konzil',x_mission:'re_missionar',x_schisma:'re_schisma',
  x_himmelsopfer:'oa_cn_ev_himmelsopfer',x_schatzflotte:'oa_cn_ev_schatzflotte',x_tribut:'oa_cn_ev_tribut',x_sekigahara:'oa_jp_ev_sekigahara',x_imjin:'oa_kr_ev_imjin',x_hansan:'oa_kr_ev_hansan',
  x_yam:'oa_mn_ev_yam',x_monsun:'oa_sa_ev_malakka',x_baray:'oa_sa_ev_wasserbau',
  x_hoftag:'de_ev_hoftag',x_markt:'de_ev_markt',x_duerer:'de_ev_duerer',x_hanse:'de_ev_hanse',x_kurfuersten:'de_ev_kurfuersten',x_hugenotten:'de_ev_hugenotten',x_tafelrunde:'de_ev_tafelrunde',x_napoleon:'de_ev_napoleon1806'});
EVENTS.push(
  // --- Glaube ---
  {id:'x_konzil',img:'ev_gelehrte',eb:'Glaube',title:()=>'Ein Konzil wird einberufen',text:()=>'Bischöfe und Gelehrte streiten über die rechte Lehre. Sie bitten den Herrscher, ein Konzil einzuberufen und den Streit zu entscheiden. Was dort beschlossen wird, gilt in allen Kirchen des Reiches.',
   ctx:f=>ep()>=1&&ep()<=3&&['christ','ortho','tewahedo'].includes(facRel(f))&&provsOf(f).length>=4&&xAgo(f,'konzil')>=40?{}:null,opts:[
    {label:'Ein strenges Bekenntnis beschließen',cost:()=>Math.round(60*G()),desc:()=>`Ordnung +1 für 10 Runden. In Orten fremden Glaubens Bekehrung +25 %, dort Unruhe +1${kirOn(S.player)?'. Kirchengunst +8':''}`,
     fx:f=>{xMark(f,'konzil');addMod(f,'order',1,10,'Konzil');for(const pi of xForeign(f)){const P=S.prov[pi];P.rp=Math.min(99,(P.rp||0)+25);xUnrest(pi,1,'Strenge Lehre');}xPiety(f,8);try{if(polOn(f)){const P=polOf(f);P.klerus=Math.min(100,P.klerus+5);}}catch(e){}}},
    {label:'Milde Beschlüsse fassen',cost:()=>Math.round(60*G()),desc:()=>`Ordnung +1 für 10 Runden, Unruhe −1 in Orten fremden Glaubens${kirOn(S.player)?'. Kirchengunst −4':''}`,
     fx:f=>{xMark(f,'konzil');addMod(f,'order',1,10,'Konzil');for(const pi of xForeign(f))xUnrest(pi,-1);xPiety(f,-4);}},
    {label:'Kein Konzil einberufen',desc:()=>'Der Streit schwelt weiter: Ordnung −1 für 5 Runden',fx:f=>{xMark(f,'konzil');addMod(f,'order',-1,5,'Lehrstreit');}}]},
  {id:'x_mission',img:'ev_gelehrte',eb:'Glaube',title:()=>'Wanderprediger',text:c=>`Prediger deines Glaubens wollen in die ${c.n} Orte ziehen, in denen noch anderes geglaubt wird. Sie bitten um Geleit und um Geld für Kapellen. Manche Statthalter fürchten Streit mit den Einheimischen.`,
   ctx:f=>{if(ep()<1||!['christ','ortho','evang','islam','buddh','tewahedo'].includes(facRel(f))||xAgo(f,'mission')<25)return null;const L=xForeign(f);return L.length>=2?{n:L.length}:null;},opts:[
    {label:'Die Missionare fördern',cost:()=>Math.round(50*G()),desc:()=>'In bis zu 3 Orten fremden Glaubens Bekehrung +40 %, dort Unruhe +1',fx:f=>{xMark(f,'mission');for(const pi of xForeign(f).slice(0,3)){const P=S.prov[pi];P.rp=Math.min(99,(P.rp||0)+40);xUnrest(pi,1,'Missionare');}}},
    {label:'Nur friedlich predigen lassen',desc:()=>'In bis zu 3 Orten fremden Glaubens Bekehrung +15 %',fx:f=>{xMark(f,'mission');for(const pi of xForeign(f).slice(0,3)){const P=S.prov[pi];P.rp=Math.min(99,(P.rp||0)+15);}}},
    {label:'Die Missionare zurückhalten',desc:()=>'Unruhe −1 in allen Orten fremden Glaubens',fx:f=>{xMark(f,'mission');for(const pi of xForeign(f))xUnrest(pi,-1);}}]},
  {id:'x_schisma',img:'ev_gelehrte',eb:'Glaube',hist:true,title:()=>'Das große Schisma',text:()=>'Der Papst in Rom und der Patriarch von Konstantinopel haben einander gebannt. Die Christenheit zerbricht in eine lateinische und eine griechische Kirche. Beide Seiten erwarten, dass du dich zu ihnen bekennst.',
   ctx:f=>{const r=facRel(f);if(ep()!==2||S.year<1040||S.year>1250||!['christ','ortho'].includes(r)||!xOnce(f,'schisma'))return null;const o=r==='christ'?'ortho':'christ';return rivals(f).some(x=>facRel(x)===o&&knows(x))?{r}:null;},opts:[
    {label:'Rom die Treue halten',desc:c=>`Beziehung zu katholischen Reichen +10, zu orthodoxen −10${c.r==='ortho'?'. Dein Klerus ist empört: Ordnung −1 für 8 Runden':kirOn(S.player)?'. Kirchengunst +10':''}`,
     fx:(f,c)=>{xMark(f,'schisma');xRel(f,rivals(f).filter(x=>facRel(x)==='christ'),10,'Schisma');xRel(f,rivals(f).filter(x=>facRel(x)==='ortho'),-10,'Schisma');if(c.r==='ortho')addMod(f,'order',-1,8,'Streit mit dem Klerus');else xPiety(f,10);}},
    {label:'Konstantinopel die Treue halten',desc:c=>`Beziehung zu orthodoxen Reichen +10, zu katholischen −10${c.r==='christ'?'. Dein Klerus ist empört: Ordnung −1 für 8 Runden'+(kirOn(S.player)?', Kirchengunst −10':''):''}`,
     fx:(f,c)=>{xMark(f,'schisma');xRel(f,rivals(f).filter(x=>facRel(x)==='ortho'),10,'Schisma');xRel(f,rivals(f).filter(x=>facRel(x)==='christ'),-10,'Schisma');if(c.r==='christ'){addMod(f,'order',-1,8,'Streit mit dem Klerus');xPiety(f,-10);}}},
    {label:'Zwischen beiden vermitteln',cost:()=>Math.round(80*G()),desc:()=>'Beziehung zu katholischen und orthodoxen Reichen +4, Kultur +30',
     fx:f=>{xMark(f,'schisma');xRel(f,rivals(f).filter(x=>['christ','ortho'].includes(facRel(x))),4,'Vermittlung im Schisma');S.culture[f]=(S.culture[f]||0)+30;}}]},
  // --- China ---
  {id:'x_himmelsopfer',img:'ev_ernte',eb:'Mandat des Himmels',title:()=>'Opfer am Himmelsaltar',text:()=>'Zur Wintersonnenwende zieht der Herrscher zum runden Altar im Süden der Hauptstadt und bringt dem Himmel das große Opfer dar, wie es seit alter Zeit Brauch ist. Die Beamten fragen, wie prächtig die Feier sein soll. Das Volk liest daran ab, ob der Himmel dem Herrscher gewogen bleibt.',
   ctx:f=>mandOn(f)&&S.turn>=5&&mandOf(f)<80&&xAgo(f,'opfer')>=25?{}:null,opts:[
    {label:'Das große Opfer darbringen',cost:()=>Math.round(70*G()),desc:()=>'Mandat +8, Ordnung +1 für 6 Runden',fx:f=>{xMark(f,'opfer');S.fac[f].mand=clamp(mandOf(f)+8,0,100);addMod(f,'order',1,6,'Opfer am Himmelsaltar');}},
    {label:'Ein schlichtes Opfer',desc:()=>'Mandat +3',fx:f=>{xMark(f,'opfer');S.fac[f].mand=clamp(mandOf(f)+3,0,100);}}]},
  {id:'x_schatzflotte',img:'naval_win',hist:true,title:()=>'Die Schatzflotte des Zheng He',text:()=>'Admiral Zheng He hat eine Flotte gerüstet, wie die Welt sie noch nicht gesehen hat: riesige Schiffe mit neun Masten und Hunderte Begleitschiffe. Er will bis nach Indien, Arabien und Afrika segeln, Geschenke bringen und Gesandte zurückholen. Die Beamten im Palast murren über die Kosten.',
   ctx:f=>mandOn(f)&&ep()===2&&S.year>=1405&&xOnce(f,'schatz')&&provsOf(f).some(coastal)?{}:null,opts:[
    {label:'Die Flotte aussenden',cost:()=>Math.round(150*G()),desc:()=>'Handel +15 % für 20 Runden, Mandat +5, Kultur +60, Beziehung zu allen bekannten Reichen +5',
     fx:f=>{xMark(f,'schatz');addMod(f,'trade',0.15,20,'Schatzflotte');S.fac[f].mand=clamp(mandOf(f)+5,0,100);S.culture[f]=(S.culture[f]||0)+60;xRel(f,xKnown(f),5,'Schatzflotte');}},
    {label:'Die Schiffe abwracken lassen',desc:()=>`Die Beamten sind zufrieden: Ordnung +1 für 10 Runden, +${Math.round(60*G())} Gold`,fx:f=>{xMark(f,'schatz');addMod(f,'order',1,10,'Sparsame Beamte');S.fac[f].gold+=Math.round(60*G());}}]},
  {id:'x_tribut',img:'ev_haendler',eb:'Tributsystem',title:c=>c.o?'Gesandtschaft an den Kaiserhof':'Eine Tributgesandtschaft',
   text:c=>c.o?`Deine Gesandten sollen an den Hof von ${FACTIONS[c.o].name} reisen. Dort knien sie vor dem Thron, überreichen Tribut und empfangen Gegengeschenke. Wie reich sollen die Gaben sein?`
     :`Gesandte von ${FACTIONS[c.t].name} knien im Hof deines Palastes. Sie bringen Pferde, Seide und seltene Tiere und bitten um die Gnade des Himmelssohns. Nach altem Brauch erwarten sie reichere Gegengeschenke, als sie mitgebracht haben.`,
   ctx:f=>{if(!addonOn('as')||xAgo(f,'tribut')<20)return null;if(mandOn(f)){const T=trisOf(f);return T.length?{t:rnd1x(T)}:null;}const o=triOver(f);return o?{o}:null;},opts:[
    {label:'Reich beschenken',cost:()=>Math.round(60*G()),desc:c=>c.o?`Beziehung zu ${FACTIONS[c.o].name} +12, Handel +10 % für 10 Runden`:'Beziehung zu allen Tributstaaten +10, Mandat +4',
     fx:(f,c)=>{xMark(f,'tribut');if(c.o){xRel(f,[c.o],12,'Reiche Tributgaben');addMod(f,'trade',0.1,10,'Tributhandel');}else{xRel(f,trisOf(f),10,'Gegengeschenke');S.fac[f].mand=clamp(mandOf(f)+4,0,100);}}},
    {label:'Knapp erwidern',desc:c=>c.o?`Beziehung zu ${FACTIONS[c.o].name} +3`:`+${Math.round(30*G())} Gold, Beziehung zu ${FACTIONS[c.t].name} −5`,
     fx:(f,c)=>{xMark(f,'tribut');if(c.o)xRel(f,[c.o],3,'Tributgesandtschaft');else{S.fac[f].gold+=Math.round(30*G());xRel(f,[c.t],-5,'Karge Gegengeschenke');}}}]},
  // --- Japan, Korea ---
  {id:'x_sekigahara',img:'battle_win',hist:true,title:()=>'Sekigahara (1600)',text:()=>'Die Daimyō haben sich in zwei Lager gespalten, die Ostarmee und die Westarmee. Im Herbst 1600 stehen sich bei Sekigahara im Nebel Zehntausende gegenüber. Wer hier siegt, beherrscht Japan für Generationen. Manche Fürsten des Westens warten noch ab, auf welche Seite sie sich schlagen.',
   ctx:f=>shoOn(f)&&ep()===3&&S.year>=1600&&xOnce(f,'seki')&&jpProvs(f).length>=3?{}:null,opts:[
    {label:'Die Entscheidungsschlacht schlagen',desc:()=>'Angriff +10 % für 10 Runden, Treue der Daimyō +20, in zwei Orten Unruhe +2',
     fx:f=>{xMark(f,'seki');addMod(f,'atk',0.1,10,'Sieg bei Sekigahara');const c=capitalOf(f),L=provsOf(f).filter(pi=>pi!==c);for(const pi of L){const P=S.prov[pi];P.dl=Math.min(100,(P.dl==null?60:P.dl)+20);}for(let i=0;i<Math.min(2,L.length);i++)xUnrest(rnd1x(L),2,'Sekigahara');}},
    {label:'Die Westdaimyō kaufen',cost:()=>Math.round(150*G()),desc:()=>'Treue der Daimyō +12, Ordnung +1 für 10 Runden',
     fx:f=>{xMark(f,'seki');for(const pi of provsOf(f)){const P=S.prov[pi];P.dl=Math.min(100,(P.dl==null?60:P.dl)+12);}addMod(f,'order',1,10,'Daimyō gewonnen');}}]},
  {id:'x_imjin',img:'ev_ueberfall',hist:true,title:()=>'Der Imjin-Krieg (1592)',text:()=>'Im Frühjahr 1592 landet ein riesiges japanisches Heer bei Busan. Die Samurai haben Musketen und Jahrzehnte des Krieges hinter sich, die Festungen im Süden fallen schnell. Nun ruft das Land zu den Waffen.',
   ctx:f=>facCul(f)==='koreanisch'&&ep()===3&&S.year>=1592&&xOnce(f,'imjin')&&rivals(f).some(x=>facCul(x)==='japanisch'&&provsOf(x).length>=3)?{}:null,opts:[
    {label:'Die Gerechten Heere aufbieten',desc:()=>'Bauern und Mönche greifen zu den Waffen: Garnison +30 % für 15 Runden, Ordnung +1 für 10 Runden',fx:f=>{xMark(f,'imjin');addMod(f,'gar',0.3,15,'Gerechte Heere');addMod(f,'order',1,10,'Gerechte Heere');}},
    {label:'Den Ming-Kaiser um Hilfe bitten',cost:()=>Math.round(80*G()),desc:()=>'Angriff +10 % für 12 Runden, Beziehung zu chinesischen Reichen +15',fx:f=>{xMark(f,'imjin');addMod(f,'atk',0.1,12,'Hilfe der Ming');xRel(f,rivals(f).filter(x=>facCul(x)==='chinesisch'),15,'Hilfe im Imjin-Krieg');}}]},
  {id:'x_hansan',img:'naval_win',hist:true,title:()=>'Die Schildkrötenschiffe bei Hansan',text:()=>'Admiral Yi Sun-sin lockt die japanische Flotte in die Enge von Hansan. Seine Schiffe bilden einen Halbkreis wie die Flügel eines Kranichs, vorneweg fahren die gepanzerten Schildkrötenschiffe mit dem Drachenkopf. Nach dem Sieg bittet Yi um Geld für weitere Schiffe.',
   ctx:f=>facCul(f)==='koreanisch'&&ep()===3&&!xOnce(f,'imjin')&&xAgo(f,'imjin')>=2&&xOnce(f,'hansan')&&provsOf(f).some(coastal)?{}:null,opts:[
    {label:'Mehr Schildkrötenschiffe bauen',cost:()=>Math.round(120*G()),desc:()=>'Angriff +10 % und Garnison +15 % für 15 Runden',fx:f=>{xMark(f,'hansan');addMod(f,'atk',0.1,15,'Schildkrötenschiffe');addMod(f,'gar',0.15,15,'Schildkrötenschiffe');}},
    {label:'Den Sieg feiern',desc:()=>'Ordnung +1 für 8 Runden, Kultur +40',fx:f=>{xMark(f,'hansan');addMod(f,'order',1,8,'Sieg bei Hansan');S.culture[f]=(S.culture[f]||0)+40;}}]},
  // --- Steppe, Südostasien ---
  {id:'x_yam',img:'ev_haendler',title:()=>'Die Pfeilboten des Khans',text:()=>'Ein Reich so groß wie deines braucht schnelle Nachrichten. Die Schreiber schlagen das Yam vor: Poststationen im Abstand eines halben Tagesritts, frische Pferde und Boten mit Glöckchen am Gürtel und dem Befehlstäfelchen des Khans. Die Dörfer am Weg müssen die Stationen versorgen.',
   ctx:f=>facCul(f)==='steppe'&&ep()===2&&provsOf(f).length>=8&&xOnce(f,'yam')?{}:null,opts:[
    {label:'Das Yam im ganzen Reich einrichten',cost:()=>Math.round(120*G()),desc:()=>'Ordnung +1 und Steuern +5 % für 20 Runden',fx:f=>{xMark(f,'yam');addMod(f,'order',1,20,'Yam-Post');addMod(f,'tax',0.05,20,'Yam-Post');}},
    {label:'Nur an den großen Wegen',cost:()=>Math.round(50*G()),desc:()=>'Ordnung +1 für 10 Runden',fx:f=>{xMark(f,'yam');addMod(f,'order',1,10,'Yam-Post');}}]},
  {id:'x_monsun',img:'ev_haendler',title:()=>'Der Monsun bringt die Flotten',text:c=>`Im Hafen von ${PROV_DEF[c.pi].city||PROV_DEF[c.pi].name} liegen Dschunken aus China, Daus aus Arabien und Schiffe aus Indien und Java. Alle warten auf den Wechsel des Monsuns, der sie heimträgt. Bis dahin wird gehandelt, gelagert und verzollt.`,
   ctx:f=>{if(ep()<2||ep()>3||xAgo(f,'monsun')<25)return null;const m=PI.malakka;if(m!=null&&S.prov[m].owner===f)return{pi:m};if(facCul(f)!=='suedostasiatisch')return null;const pi=provsOf(f).find(coastal);return pi!=null?{pi}:null;},opts:[
    {label:'Hohe Hafenzölle erheben',desc:()=>`+${Math.round(90*G())} Gold`,fx:f=>{xMark(f,'monsun');S.fac[f].gold+=Math.round(90*G());}},
    {label:'Zölle senken und Kaufleute anlocken',desc:()=>'Handel +15 % für 15 Runden',fx:f=>{xMark(f,'monsun');addMod(f,'trade',0.15,15,'Monsunhandel');}}]},
  {id:'x_baray',img:'ev_ernte',title:()=>'Ein großes Wasserbecken',text:()=>'Die Baumeister des Königs wollen ein Baray anlegen: ein riesiges Wasserbecken mit Dämmen und Kanälen, wie es die Könige von Angkor bauen. Es speichert den Regen des Monsuns und bewässert die Reisfelder in der Trockenzeit. Tausende Arbeiter wären jahrelang im Frondienst.',
   ctx:f=>facCul(f)==='suedostasiatisch'&&ep()>=1&&ep()<=2&&provsOf(f).length>=3&&xOnce(f,'baray')?{}:null,opts:[
    {label:'Das Baray bauen',cost:()=>Math.round(120*G()),desc:()=>'Wachstum +0,5 % für 30 Runden, Ordnung −1 für 5 Runden (Frondienst)',fx:f=>{xMark(f,'baray');addMod(f,'grow',0.005,30,'Baray');addMod(f,'order',-1,5,'Frondienst');}},
    {label:'Nur kleine Kanäle graben',cost:()=>Math.round(40*G()),desc:()=>'Wachstum +0,2 % für 15 Runden',fx:f=>{xMark(f,'baray');addMod(f,'grow',0.002,15,'Kanäle');}}]},
  // --- Deutsche Länder (nur Endlosspiel, selten, je einmal) ---
  {id:'x_hoftag',img:'ev_heirat',title:()=>'Hoftag auf der Burg',text:()=>'Der Herrscher lädt Fürsten, Bischöfe und Gesandte der Städte zum Hoftag. In der großen Halle werden Streitfälle entschieden, Lehen vergeben und Bündnisse geschlossen. Ein prächtiger Hoftag zeigt allen, wer im Reich das Sagen hat.',
   ctx:f=>xDe(f)&&ep()===2&&provsOf(f).length>=4&&xOnce(f,'hoftag')&&Math.random()<0.3?{}:null,opts:[
    {label:'Einen prächtigen Hoftag halten',cost:()=>Math.round(90*G()),desc:()=>'Ordnung +1 für 15 Runden, Beziehung zu deutschen Nachbarn +8',fx:f=>{xMark(f,'hoftag');addMod(f,'order',1,15,'Hoftag');xRel(f,xDeNb(f),8,'Hoftag');}},
    {label:'Nur die eigenen Vasallen laden',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>{xMark(f,'hoftag');addMod(f,'order',1,5,'Hoftag');}}]},
  {id:'x_markt',img:'ev_haendler',title:()=>'Markttag in der Stadt',text:()=>`Auf dem Markt von ${xCity(S.player)} drängen sich Bauern, Händler und Handwerker. Am Brunnen wird gefeilscht, vor der Kirche bieten Bäcker Lebkuchen an. Der Rat fragt, wie es künftig mit den fremden Kaufleuten gehalten werden soll.`,
   ctx:f=>{if(!xDe(f)||ep()<2||ep()>3||!xOnce(f,'markt')||Math.random()>=0.3)return null;const c=capitalOf(f);return c!=null&&S.prov[c].b.market>0?{}:null;},opts:[
    {label:'Zollfreiheit für fremde Kaufleute',desc:()=>'Handel +10 % für 15 Runden',fx:f=>{xMark(f,'markt');addMod(f,'trade',0.1,15,'Marktfreiheit');}},
    {label:'Marktzoll erheben',desc:()=>`+${Math.round(70*G())} Gold`,fx:f=>{xMark(f,'markt');S.fac[f].gold+=Math.round(70*G());}}]},
  {id:'x_duerer',img:'ev_denker',hist:true,title:()=>'In Dürers Werkstatt',text:()=>'In Nürnberg malt der Sohn eines Goldschmieds, Albrecht Dürer, wie noch keiner vor ihm. Seine Holzschnitte und Kupferstiche werden in ganz Europa verkauft. Er bietet an, auch für deinen Hof zu arbeiten.',
   ctx:f=>xDe(f)&&ep()===3&&S.year>=1495&&S.year<=1560&&xOnce(f,'duerer')&&Math.random()<0.3?{}:null,opts:[
    {label:'Ein Bildnis des Herrschers bestellen',cost:()=>Math.round(80*G()),desc:()=>'Kultur +60, Forschung +5 % für 10 Runden',fx:f=>{xMark(f,'duerer');S.culture[f]=(S.culture[f]||0)+60;addMod(f,'rp',0.05,10,'Dürers Werkstatt');}},
    {label:'Drucke für das Volk kaufen',desc:()=>'Kultur +25',fx:f=>{xMark(f,'duerer');S.culture[f]=(S.culture[f]||0)+25;}}]},
  {id:'x_hanse',img:'ev_haendler',title:()=>'Die Koggen der Hanse',text:()=>'Bauchige Koggen liegen am Kai, beladen mit Hering, Pelzen, Wachs und flandrischem Tuch. Die Kaufleute der Hanse bitten um Privilegien: eigene Kontore, niedrige Zölle und Schutz für ihre Waren.',
   ctx:f=>xDe(f)&&(ep()===2&&S.year>=1250||ep()===3&&S.year<=1620)&&xOnce(f,'hanse')&&provsOf(f).some(pi=>coastal(pi)&&PROV_DEF[pi].lat>=52)&&Math.random()<0.3?{}:null,opts:[
    {label:'Der Hanse Privilegien gewähren',desc:()=>'Handel +15 % für 20 Runden',fx:f=>{xMark(f,'hanse');addMod(f,'trade',0.15,20,'Hanse-Privilegien');}},
    {label:'Die Kaufleute besteuern',desc:()=>`+${Math.round(100*G())} Gold`,fx:f=>{xMark(f,'hanse');S.fac[f].gold+=Math.round(100*G());}}]},
  {id:'x_kurfuersten',img:'ev_heirat',hist:true,title:()=>'Die Wahl der Kurfürsten',text:()=>'Der König ist tot. Nach der Goldenen Bulle wählen sieben Kurfürsten den Nachfolger: die Erzbischöfe von Mainz, Köln und Trier, der König von Böhmen, der Pfalzgraf bei Rhein, der Herzog von Sachsen und der Markgraf von Brandenburg. Ihre Stimmen sind teuer.',
   ctx:f=>xDe(f)&&ep()===2&&S.year>=1356&&xOnce(f,'kurf')&&Math.random()<0.3?{}:null,opts:[
    {label:'Einen Kandidaten mit Gold unterstützen',cost:()=>Math.round(120*G()),desc:()=>'Ordnung +1 für 15 Runden, Beziehung zu deutschen Reichen +10',fx:f=>{xMark(f,'kurf');addMod(f,'order',1,15,'Königswahl');xRel(f,xDeNb(f),10,'Königswahl');}},
    {label:'Dem neuen König Rechte abringen',desc:()=>'Steuern +5 % für 15 Runden, Beziehung zu deutschen Reichen −5',fx:f=>{xMark(f,'kurf');addMod(f,'tax',0.05,15,'Wahlzugeständnisse');xRel(f,xDeNb(f),-5,'Königswahl');}}]},
  {id:'x_hugenotten',img:'ev_gelehrte',hist:true,title:()=>'Die Hugenotten kommen (1685)',text:()=>'König Ludwig XIV. hat den Protestanten in Frankreich den Schutz entzogen. Zehntausende fliehen, darunter Weber, Uhrmacher, Hutmacher und Ärzte. Sie fragen, ob sie sich in deinem Land niederlassen dürfen.',
   ctx:f=>xDe(f)&&ep()===3&&S.year>=1685&&xOnce(f,'hug')&&Math.random()<0.3?{}:null,opts:[
    {label:'Die Flüchtlinge aufnehmen',desc:()=>`Wachstum +0,5 % und Forschung +10 % für 30 Runden${kirOn(S.player)?', Kirchengunst −5':''}`,fx:f=>{xMark(f,'hug');addMod(f,'grow',0.005,30,'Hugenotten');addMod(f,'rp',0.1,30,'Hugenotten');xPiety(f,-5);}},
    {label:'Die Grenzen schließen',desc:()=>'Ordnung +1 für 5 Runden',fx:f=>{xMark(f,'hug');addMod(f,'order',1,5,'Grenzen geschlossen');}}]},
  {id:'x_tafelrunde',img:'ev_denker',hist:true,title:()=>'Die Tafelrunde des Königs',text:()=>'Der König lädt Philosophen und Gelehrte an seine runde Tafel. Man spricht Französisch und streitet über Vernunft, Musik und gute Regierung. Voltaire hat zugesagt, wenn der Hof die Reise bezahlt.',
   ctx:f=>xDe(f)&&ep()===3&&S.year>=1745&&xOnce(f,'tafel')&&Math.random()<0.3?{}:null,opts:[
    {label:'Die Gelehrten einladen',cost:()=>Math.round(80*G()),desc:()=>'Forschung +10 % für 15 Runden, Kultur +40',fx:f=>{xMark(f,'tafel');addMod(f,'rp',0.1,15,'Tafelrunde');S.culture[f]=(S.culture[f]||0)+40;}},
    {label:'Die Abende klein halten',desc:()=>'Kultur +15',fx:f=>{xMark(f,'tafel');S.culture[f]=(S.culture[f]||0)+15;}}]},
  {id:'x_napoleon',img:'ev_ueberfall',hist:true,title:()=>'Napoleon in Berlin (1806)',text:()=>'Nach den Schlachten von Jena und Auerstedt reitet der französische Kaiser durch das Brandenburger Tor. Die deutschen Länder sind besetzt oder zittern. Die Minister sind uneins: Frieden um jeden Preis oder das Land von Grund auf erneuern.',
   ctx:f=>xDe(f)&&ep()===4&&S.year>=1806&&xOnce(f,'nap')&&Math.random()<0.3?{}:null,opts:[
    {label:'Die Kriegsentschädigung zahlen',cost:()=>Math.round(150*G()),desc:()=>'Ruhe im Land: Ordnung +1 für 10 Runden',fx:f=>{xMark(f,'nap');addMod(f,'order',1,10,'Frieden mit Frankreich');}},
    {label:'Reformen wagen',desc:()=>'Forschung +10 % und Garnison +20 % für 20 Runden, Ordnung −1 für 5 Runden',fx:f=>{xMark(f,'nap');addMod(f,'rp',0.1,20,'Reformen');addMod(f,'gar',0.2,20,'Reformen');addMod(f,'order',-1,5,'Reformen');}}]});
// Thronwechsel: eine kompakte Meldung (Tod und Thronbesteigung) mit beiden Bildern. Folgt ein Thronstreit, trägt dieser die Nachricht.
{const _s=succeed;succeed=function(f,why){const D0=S.fac[f]&&S.fac[f].dyn,old=D0?D0.ruler:null;_s(f,why);
  try{if(f!==S.player||!old)return;const D=S.fac[f].dyn;if(!D||D.ruler===old)return;const m=S.thronMsg&&S.thronMsg.t>=S.turn-1?S.thronMsg:null;
    S.thronMsg={t:S.turn,o:m?m.o:old.n,oa:m?m.oa:old.age,n:D.ruler.n,a:D.ruler.age,h:D.house,rg:!!D.regent,rep:istRep(f)};}catch(e){}};}
function thronMsgShow(m,then){const sd=S.turn,u1=heroImg('ruler_death',sd,false),u2=heroImg('ruler_new',sd,false);
  const pic=u1||u2?`<div class="ephero evhero" style="display:flex;gap:4px;background:none;box-shadow:none">${[u1,u2].filter(Boolean).map(u=>`<div style="flex:1;border-radius:12px;background:url('${u}') center/cover"></div>`).join('')}</div>`:heroHtml('ev_thron',sd,true);
  const t=`${m.o} ist im Alter von ${m.oa} Jahren gestorben. `+(m.rep?`Die Versammlung hat ${m.n} (${m.a} Jahre) zum neuen Oberhaupt der Republik gewählt.`:m.rg?`${m.n} ist erst ${m.a} Jahre alt. Bis zur Volljährigkeit führt ein Regent die Geschäfte.`:`${m.n} (${m.a} Jahre) aus dem ${hausN(m.h)} besteigt den Thron. Der Hof trauert und huldigt zugleich.`);
  showModal(`${pic}<p class="eyebrow" style="margin:0 0 6px">${m.rep?'Republik':'Herrscherhaus'}</p><h2>${esc(m.n)} ${m.rep?'führt jetzt die Republik':'besteigt den Thron'}</h2><p class="sub">${fmtYear(S.year)}</p><p>${esc(t)}</p>`,[{label:'Weiter',cls:'primary',fn:then}]);AUDIO.sfx('horn');}
{const _e=runEvents;runEvents=function(done){const m=S.thronMsg;S.thronMsg=null;if(!m||!alive(S.player)||m.t<S.turn-2)return _e(done);
  if(S.dynQ){S.dynQ.old=m.o;return _e(done);}thronMsgShow(m,()=>_e(done));};}
// Volksfest: Bild nach dem Ausrichten (höchstens alle 6 Runden), nur wo das Bild zum Fest passt
function festPic(pi){try{if(ep()===1||(S.festPicT!=null&&S.turn-S.festPicT<6)||!heroImg('fest',pi,false))return;S.festPicT=S.turn;const d=PROV_DEF[pi];
  picMsg('fest',`${FEST_N[ep()]} in ${d.city||d.name}`,'Musik, Speisen und Spiele auf den Plätzen. Die Bürger feiern ihren Herrscher: Ordnung +3 für 4 Runden.');}catch(e){}}
// Gebäudebilder aus den Paketen: Börse für alle, Kulturbilder Ostasiens und der Steppe für passende Bauten
const BPK={boerse:'b_boerse',salpeterei:'b_salpeterei',pulvermuehle:'b_pulvermuehle',giesserei:'b_giesserei',stelen:'b_stelen',burh:'b_burh'},BPK_CUL={chinesisch:{kornspeicher:'oa_cn_kanal'},japanisch:{pfalz:'oa_jp_yashiki'},koreanisch:{pfalz:'oa_kr_palast',library:'oa_kr_seowon'},steppe:{pfalz:'oa_mn_jurten'}};
function bPkImg(k){try{let key=BPK[k];if(!key&&S&&S.player!=null&&addonOn('as')){const c=BPK_CUL[facCul(S.player)];key=c&&c[k];}return key?heroImg(key,0,false):null;}catch(e){return null;}}
// KI wählt nicht mehr stur die erste Möglichkeit, sondern zufällig unter dem, was sie sich leisten kann
function histAiPick(H,f){const A=H.opts.filter(o=>!o.cost||S.fac[f].gold>=o.cost()*2);return A.length?A[Math.floor(Math.random()*A.length)]:H.opts[H.opts.length-1];}
// Reformation als Kapitel: Nach langem Konfessionsstreit (Epoche 3, frühestens 28 Runden nach Beginn) schließen Katholiken und Protestanten Frieden. Einmal je Spiel, nur wenn es beide Seiten gibt
const RELFR_AFTER=28;
function relPeaceCheck(){if(!S||S.relFr||S.scen||ep()!==3||S.turn-S.epochTurn<RELFR_AFTER)return null;
  const live=PLAYABLE.filter(f=>S.fac[f]&&alive(f)),ev=live.filter(f=>facRel(f)==='evang'),ka=live.filter(f=>facRel(f)==='christ');if(!ev.length||!ka.length)return null;
  S.relFr=S.turn;try{chronAdd('faith','Religionsfrieden zwischen Katholiken und Protestanten');}catch(e){}
  const me=S.player,mr=facRel(me),side=mr==='evang'?ka:mr==='christ'?ev:null;
  if(!side||!alive(me)){addLog('Katholische und protestantische Mächte schließen einen Religionsfrieden. Der Konfessionsstreit ruht.',true,'info');return null;}
  const others=side.filter(x=>x!==me),names=others.slice(0,4).map(x=>FACTIONS[x].name).join(', ')+(others.length>4?' und weitere':'');
  return{E:{id:'relfrieden',img:'ev_westfalen',eb:'Religionsfrieden',title:()=>'Der Westfälische Friede (1648)',
    text:()=>`Nach Jahrzehnten der Glaubenskriege sind alle Seiten erschöpft. Gesandte katholischer und protestantischer Mächte verhandeln über einen Frieden: Jeder Herrscher bestimmt den Glauben seines Landes, die Konfessionen erkennen sich gegenseitig an.${names?' Auf der anderen Seite stehen '+names+'.':''}`,
    opts:[{label:'Den Frieden unterzeichnen',desc:()=>'Beziehung +6 zu allen Reichen der anderen Konfession, Ordnung +1 für 15 Runden. Der Konfessionsstreit endet',fx:f=>{for(const x of others)relAdd(f,x,6,'Religionsfrieden');addMod(f,'order',1,15,'Religionsfrieden');}},
      {label:'Abseits bleiben',desc:()=>'Keine Zugeständnisse. Der Konfessionsstreit endet trotzdem, die Gegenseite merkt sich deine Härte (Beziehung −3)',fx:f=>{for(const x of others)relAdd(f,x,-3,'Abseits beim Religionsfrieden');}}]},ctx:{}};}
function chainPush(f,nx,c){if(!nx)return;S.chainQ=S.chainQ||[];const q={id:nx[0],at:S.turn+nx[1],f};if(c&&Object.keys(c).length)q.c=c;S.chainQ.push(q);}
// Ruhiger Start: in der Startrunde und der ersten Runde danach keine Zufalls-, Welt- und historischen Ereignisse
function quietStart(){return!!S&&S.wsT!=null&&S.turn-S.wsT<2;}
function runEvents(done){
  if(HINTER_Q.length&&!S.mp){hinterAngebot(()=>runEvents(done));return;}
  if(S.naQ&&S.naQ.length&&alive(S.player)&&evFrei()){naZeigen(()=>runEvents(done));return;}
  const q=[],e=ep(),qs=quietStart();
  for(const H of (S.scen||qs?[]:HIST)){
    if(H.chain||H.ep!==e||S.events[H.id]||S.turn-S.epochTurn<H.after||!evFrei(q.length))continue;
    S.events[H.id]=true;
    for(const f of PLAYABLE){if(!alive(f)||isHumanP(f)||!histOk(H,f))continue;const o=histAiPick(H,f);if(o.cost)S.fac[f].gold-=o.cost();o.fx(f,{});chainPush(f,o.nx);}
    if(alive(S.player)&&histOk(H,S.player))q.push({E:H,ctx:{}});
    if(S.mp){const Q=S.mp.histQ||(S.mp.histQ={});for(const h of S.mp.humans)if(h!==S.player&&alive(h)&&histOk(H,h))(Q[h]=Q[h]||[]).push(H.id);}
  }
  if(!qs){try{const x=relPeaceCheck();if(x&&alive(S.player))q.push(x);}catch(e){console.warn('Religionsfrieden',e);}}
  // Söldner-Meuterei: einmal mit Bild melden (Einzelheiten stehen im Protokoll)
  if(S.sldMut&&alive(S.player)&&evFrei(q.length)){const M=S.sldMut;S.sldMut=null;const pts=[M.d?`${M.d} ziehen ab`:'',M.p?`${M.p} plündern`:'',M.x?`${M.x} laufen zum Feind über`:''].filter(Boolean).join(', ');
    q.push({E:{id:'sld_meuterei',img:'ev_soeldner_meuterei',eb:'Söldner',title:()=>'Die Söldner meutern',text:()=>`Die Kasse ist leer, der Sold bleibt aus. ${M.n} Söldnereinheiten verlassen das Heer: ${pts}. Söldner kämpfen nur, solange bezahlt wird.`,
      opts:[{label:'Verstanden',desc:()=>'Söldner nur halten, wenn die Kasse den doppelten Sold trägt',fx:()=>{}}]},ctx:{}});}
  if(S.chainQ&&S.chainQ.length){let pl=q.length;const due=S.chainQ.filter(c=>c.at<=S.turn&&(c.f!==S.player||evFrei(pl++)));S.chainQ=S.chainQ.filter(c=>!due.includes(c));for(const c of due){const H=HIST.find(x=>x.id===c.id);if(!H||!alive(c.f)||H.gilt&&!H.gilt(c.c||{}))continue;
    if(c.f===S.player)q.push({E:H,ctx:c.c||{}});else if(!isHumanP(c.f)){const o=histAiPick(H,c.f);if(o.cost)S.fac[c.f].gold-=o.cost();o.fx(c.f,{});chainPush(c.f,o.nx);}}}
  if(S.mp&&S.mp.histQ&&S.mp.histQ[S.player]){for(const id of S.mp.histQ[S.player]){const H=HIST.find(x=>x.id===id);if(H)q.push({E:H,ctx:{}});}delete S.mp.histQ[S.player];}
  if(alive(S.player)){try{q.push(...scenEvents());storyRound();q.push(...evTeil((stState(S.player)||{}).q,q.length,()=>stEvents(S.player)));q.push(...evTeil(S.fac[S.player].migQ,q.length,()=>migEvents(S.player)));q.push(...evTeil(null,q.length,()=>relEvents(S.player)));try{if(evFrei(q.length))q.push(...shoEvents(S.player));}catch(e){}}catch(e){console.warn('Geschichte',e);}if(!(qs&&S.turn===S.wsT))try{q.push(...evTeil(S.dipQ,q.length,()=>dipEvents(S.player)));}catch(e){console.warn('Diplomatie',e);}}
  if(S.kirQ&&S.kirQ.length&&alive(S.player)&&evFrei(q.length)){for(const x of S.kirQ.splice(0,nachWechsel(12)?1:S.kirQ.length)){const E=KIR_EV[x.k];if(E&&(!E.ok||E.ok()))q.push({E,ctx:{}});}}
  if(alive(S.player)&&!qs)try{q.push(...evTeil(S.glQ,q.length,()=>glEvents()));}catch(e){console.warn('Religion',e);}
  if(alive(S.player)&&!qs){try{q.push(...evTeil(S.welt&&S.welt.Q,q.length,()=>weltEvents()));}catch(e){console.warn('Weltgeschehen',e);}}
  if(S.polQ&&POL_EV[S.polQ]&&alive(S.player)&&evFrei(q.length)){q.push({E:POL_EV[S.polQ],ctx:{}});S.polQ=null;}
  else if(S.turn>=3&&!qs&&alive(S.player)&&evFrei(q.length)&&!(FT_AN&&q.length)&&Math.random()<0.33){
    const c=EVENTS.concat(DYN_EV).filter(E=>!(S.evLast[E.id]>S.turn-(E.id&&DYN_EV.includes(E)?14:10))).map(E=>{let ctx=null;try{ctx=E.ctx(S.player);}catch(e){}return{E,ctx};}).filter(x=>x.ctx);
    if(c.length){const x=rnd1(c);S.evLast[x.E.id]=S.turn;q.push(x);}
  }
  const next=()=>{const x=q.shift();if(!x){done();return;}showEvent(x.E,x.ctx,next);};next();
}
// Sprecher: eigene Aufnahmen (audio/<key>.mp3, Liste NARR_FILES) oder die Sprachausgabe des Geräts
const NARR_FILES=new Set([]);
// Sammeldateien: mehrere Geschichten teilen sich ein Paket (spart Dateien im Artifact)
const X_BUNDLE={nuernberg:'de',berlin:'de',nobunaga:'asien',temujin:'asien',dreibund:'amerika',atahualpa:'amerika',yisunsin:'asien2',kublai:'asien2',zhenghe:'asien3',naresuan:'asien3',haudenosaunee:'asien3',rat2:'rat'};// Haudenosaunee teilt sich die Datei mit Welle 3 (Dateigrenze des Artifacts)
const X_PACKS=new Set(['haudenosaunee','zhenghe','naresuan','yisunsin','kublai','nobunaga','temujin','dreibund','atahualpa','akbar','augustus','caesar','chronik','cuauhtemoc','hannibal','harun','hundert','kaleb','karl','kastilien','kleopatra','mansa','mongolen','napoleon','ostindien','pachacutec','portugal','saladin','suleiman','usa','venedig','wikinger','wikinger_kino','wikinger_kino2','nuernberg','berlin','stE0a','stE0b','stE1','stE2','stE3','stE4','rat','endlos','rat2','vgas','vgam','vgeu']);
const NARR=(()=>{let cfg={auto:true,rate:0.95};try{Object.assign(cfg,JSON.parse(localStorage.getItem('imperium.narr')||'{}'));}catch(e){}
  // Vorlesen ist Standard und wird aktiv abgewählt (einmalige Umstellung älterer Einstellungen)
  if(cfg.v!==3){cfg.auto=true;cfg.rec=true;cfg.v=3;try{localStorage.setItem('imperium.narr',JSON.stringify(cfg));}catch(e){}}
  const saveC=()=>{try{localStorage.setItem('imperium.narr',JSON.stringify(cfg));}catch(e){}};let au=null,voice=null;
  // Ein festes Audio-Element, beim ersten Antippen freigeschaltet: iPad erlaubt danach auch verzögertes Abspielen (Paket lädt erst)
  const AEL=new Audio();AEL.preload='auto';let unl=false;
  const unlock=()=>{if(unl)return;unl=true;try{AEL.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';const pr=AEL.play();if(pr&&pr.then)pr.then(()=>AEL.pause()).catch(()=>{unl=false;});}catch(e){unl=false;}};
  ['touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlock,{capture:true,passive:true}));
  const pick=()=>{try{const V=speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang));if(!V.length)return null;const pref=[/premium|enhanced|neural|natural/i,/anna|helena|markus|petra|yannick|viktor/i,/google/i];for(const r of pref){const v=V.find(x=>r.test(x.name));if(v)return v;}return V[0];}catch(e){return null;}};
  try{speechSynthesis.onvoiceschanged=()=>{voice=pick();};}catch(e){}
  function stop(){tok++;try{if(au){au.pause();au.onended=null;au=null;}}catch(e){}try{speechSynthesis.cancel();}catch(e){}try{AUDIO.duck&&AUDIO.duck(false);}catch(e){}}
  // Aufnahmen je Geschichte: audio/<id>.json = {schlüssel: mp3 als base64}
  // Erzähler (XTTS): audio/x_<paket>.json; vorhandene Pakete in X_PACKS. Fehlt eine Aufnahme, liest die Gerätestimme
  const PACK={},packOf=sid=>PACK[sid]||(PACK[sid]=(X_PACKS.has(sid)?fetch('audio/x_'+(X_BUNDLE[sid]||sid)+'.json').then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null)));
  // Schlüssel → Paket: chronik_*, stE*_ (Volksgeschichten je Epoche), gen_* (Endlos-Kapitel, Paket x_endlos), sonst <geschichte>_intro|_ende|_kN (Bündel über X_BUNDLE)
  const keyPack=k=>/^chronik_/.test(k)?'chronik':/^vg(as|am|eu)_/.test(k)?k.split('_')[0]:/^wikinger_(kino[56]|landnahme|wedmore)$/.test(k)?'wikinger_kino2':/^wikinger_kino/.test(k)?'wikinger_kino':/^stE/.test(k)?k.split('_')[0]:/^gen_/.test(k)?'endlos':k.replace(/_(intro|ende|k\d+)$/,'');
  let tok=0;
  function speak(keys,text,o){stop();const my=tok;o=o||{};const k=(keys||[])[0];
    // Ohne Aufnahme liest die Gerätestimme nur auf ausdrücklichen Wunsch (o.manual: Knopf „Vorlesen“); automatisch bleibt es dann still
    const miss=()=>o.manual?tts(text,o):false;
    if(k&&cfg.rec===true){const sid=keyPack(k);packOf(sid).then(P=>{if(my!==tok)return;if(P&&P[k]){try{const s0=P[k],bin=atob(s0.startsWith('data:')?s0.slice(s0.indexOf(',')+1):s0),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));au=AEL;au.volume=1;au.src=url;au.onended=()=>{URL.revokeObjectURL(url);try{AUDIO.duck&&AUDIO.duck(false);}catch(e){}if(my===tok&&o.onEnd)o.onEnd();};if(o.onAudio)o.onAudio(au);try{AUDIO.duck&&AUDIO.duck(true);}catch(e){}au.play().catch(()=>miss());}catch(e){miss();}}else miss();});return true;}
    return cfg.rec===true?miss():tts(text,o);}
  function tts(text,o){o=o||{};if(!text||typeof speechSynthesis==='undefined')return false;try{AUDIO.duck&&AUDIO.duck(true);}catch(e){}voice=voice||pick();const my=tok;
    const parts=String(text).replace(/\s+/g,' ').match(/[^.!?]+[.!?]*/g)||[text];
    parts.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t.trim());u.lang='de-DE';if(voice)u.voice=voice;u.rate=cfg.rate;u.pitch=0.95;if(o.onPart)u.onstart=()=>{if(my===tok)o.onPart(i,parts.length);};if(i===parts.length-1){u.onend=()=>{try{AUDIO.duck&&AUDIO.duck(false);}catch(e){}if(my===tok&&o.onEnd)o.onEnd();};u.onerror=u.onend;}speechSynthesis.speak(u);});return true;}
  const can=()=>true;
  const pre=sid=>{try{if(cfg.rec===true&&sid)packOf(sid);}catch(e){}};
  // Läuft gerade Erzählung oder Gerätestimme? (Berater-Stimmen warten dann nicht, sondern schweigen)
  function busy(){try{return !!(au&&!au.paused&&!au.ended)||(typeof speechSynthesis!=='undefined'&&speechSynthesis.speaking);}catch(e){return false;}}
  // Kurzer Clip mit niedriger Priorität (Berater): unterbricht nichts, kein Rückfall auf die Gerätestimme
  function clip(sid,k,o){o=o||{};if(busy())return Promise.resolve(false);const my=tok;return packOf(sid).then(P=>{if(my!==tok||busy()||!P||!P[k])return false;
    try{const s0=P[k],bin=atob(s0.startsWith('data:')?s0.slice(s0.indexOf(',')+1):s0),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));
      au=AEL;au.volume=Math.max(0,Math.min(1,o.vol==null?1:o.vol));au.src=url;au.onended=()=>{URL.revokeObjectURL(url);try{AUDIO.duck&&AUDIO.duck(false);}catch(e){}};try{AUDIO.duck&&AUDIO.duck(true);}catch(e){}
      const pr=au.play();if(pr&&pr.catch)pr.catch(()=>{try{AUDIO.duck&&AUDIO.duck(false);}catch(e){}});if(o.onPlay)o.onPlay(k,au);return true;}catch(e){return false;}});}
  const keysOf=sid=>packOf(sid).then(P=>P?Object.keys(P):[]);
  return{speak,stop,can,cfg,pre,busy,clip,keysOf,el:AEL,set:(k,v)=>{cfg[k]=v;saveC();}};})();
// ---------- Berater-Stimmen (audio/x_rat.json, XTTS): kurze Sätze bei Ratsöffnung und dringenden Warnungen ----------
// Stufen: 'aus' | 'dring' (Standard: Rat öffnen, Warnungen, seltene Reaktionen) | 'alle' (zusätzlich Ereignisse und Statthalter-Berichte)
// Höchstens 1 Satz pro Runde, nie während Erzählung, Kinoszene oder Schlacht, keine Gerätestimme als Ersatz
const RATV=(()=>{let c={on:'dring',vol:0.9};try{Object.assign(c,JSON.parse(localStorage.getItem('imperium.ratv')||'{}'));}catch(e){}
  const save=()=>{try{localStorage.setItem('imperium.ratv',JSON.stringify(c));}catch(e){}};let keys=null,kp=null;
  let K2=new Set();const getKeys=()=>keys?Promise.resolve(keys):(kp||(kp=Promise.all([NARR.keysOf('rat').catch(()=>[]),NARR.keysOf('rat2').catch(()=>[])]).then(([A,B])=>{K2=new Set(B);const K=A.concat(B);keys=K;if(!A.length)kp=null;return K;}).catch(()=>{kp=null;return[];})));
  function blocked(){try{if(c.on==='aus'||!S||S.mp)return true;if(typeof CINE!=='undefined'&&CINE)return true;if(typeof BATTLE!=='undefined'&&BATTLE)return true;if(NARR.busy())return true;if(document.hidden)return true;}catch(e){return true;}return false;}
  const st=()=>S.ratV||(S.ratV={t:-1,cd:{},alt:{}});
  // base = 'rat_<rolle>_<vo>' ohne Nummer; o.lvl 'dring'|'alle'; o.cd Abklingzeit in Runden (Standard 10)
  function say(base,o){o=o||{};try{if(!base||c.on==='aus')return;if((o.lvl||'dring')==='alle'&&c.on!=='alle')return;const V=st();if(V.t===S.turn)return;if((V.cd[base]||-99)>S.turn)return;if(blocked())return;
    getKeys().then(K=>{let vs=K.filter(k=>k.startsWith(base+'_')&&/_\d\d$/.test(k)).sort();if(!vs.length&&/^rat_statthalter_doc_/.test(base)){base='rat_statthalter_doc';vs=K.filter(k=>/^rat_statthalter_doc_\d\d$/.test(k)).sort();}if(!vs.length)return;const V=st();if(V.t===S.turn||blocked())return;const i=(V.alt[base]||0)%vs.length;
      NARR.clip(K2.has(vs[i])?'rat2':'rat',vs[i],{vol:c.vol}).then(ok=>{if(!ok)return;V.alt[base]=i+1;V.t=S.turn;V.cd[base]=S.turn+(o.cd==null?10:o.cd);try{RATV.last=vs[i];}catch(e){}try{ratSpeakFx(vs[i],o.txt);}catch(e){}});});}catch(e){}}
  return{say,cfg:c,set:(k,v)=>{c[k]=v;save();},pre:()=>{if(c.on!=='aus')getKeys();}};})();
// Sprach-id eines Ratsvorschlags: rat_<amt>_<vo>; Rüstung je Fall getrennt, Doktrin-Sätze gemeinsam
function ratVoBase(p){if(!p)return null;let v=p.vo0||'';if(!v&&p.vo){const m=String(p.vo).match(/^rat_[a-z]+_(.+)_01$/);v=m?m[1]:'';}
  if(v==='ruestung_mangel')v=p.k==='pulver'?'ruestung_pulver':p.k==='pulvermuehle'?'ruestung_muehle':'ruestung_waffen';
  if(/^doc_/.test(v)){let g='';try{g=docGrp(S.player)||'';}catch(e){}return g?'rat_statthalter_doc_'+g+'_'+v.slice(4):'rat_statthalter_doc';}try{if(v==='frieden_rat'&&wwOf(S.player)>=70)return'rat_diplomat_frieden_muede';}catch(e){}if(v==='statthalter_untreu')return'rat_statthalter_statthalter_untreu';return`rat_${p.o}_${v}`;}
// Rat geöffnet: dringendster Vorschlag, sonst höchstens alle 5 Runden eine Begrüßung
function ratVoiceOpen(){try{const R=S.rat;const L=(R&&R.L||[]).slice().sort((a,b)=>(b.urg||0)-(a.urg||0));if(L.length){RATV.say(ratVoBase(L[0]),{cd:6,txt:L[0].txt});return;}
  const o=rnd1x(['kanzler','marschall','gelehrter','statthalter'].concat(OFFICES.diplomat.rank<=facRank(S.player)&&hofOf(S.player).diplomat?['diplomat']:[]));RATV.say(`rat_${o}_gruss`,{cd:5});}catch(e){}}
// Reaktion auf Annehmen/Ablehnen: nur in einem von drei Fällen
function ratVoiceReact(o,yes){try{if(Math.random()<1/3)RATV.say(`rat_${o}_${yes?'ja':'nein'}`,{cd:3});}catch(e){}}
// Dringende Warnungen aus dem Protokoll (nur Meldungen, die das eigene Reich betreffen)
const RATV_WARN=[[/Kein Sold mehr|Staatsbankrott|Bankrott/,'rat_kanzler_warn_bankrott'],[/Hungersnot/,'rat_kanzler_warn_hunger'],[/^Aufstand in/,'rat_statthalter_warn_aufruhr'],
  [/Seuche|Pest|Pocken|Blattern|Epidemie|Krankheit ins Land/,'rat_statthalter_warn_seuche'],[/ belagert /,'rat_marschall_warn_belagerung'],[/Thronstreit|Gegenkönig|Thronfolgekrise/,'rat_kanzler_warn_thron'],
  [/Pulver/,'rat_marschall_warn_pulver'],[/verhängt .+ über /,'rat_gelehrter_warn_bann'],[/ruft .+ gegen .+ auf: /,'rat_marschall_warn_heilig'],[/Kriegsmüdigkeit \d/,'rat_kanzler_warn_muede'],[/flieht an den Hof von .*Kriegsgrund gegen dich/,'rat_diplomat_warn_praet'],[/Personalunion endet/,'rat_kanzler_warn_union_bruch'],[/Als Friedenspfand lebt/,'rat_diplomat_geisel'],[/Schisma|Glaubensspaltung|Glaubensstreit/,'rat_gelehrter_warn_glaube']];
const RATV_INFO=[[/erbt die Krone\. .+ bleibt ein eigenes/,'rat_kanzler_personalunion'],[/ verlobt\. Beziehung/,'rat_diplomat_verlobung'],[/^Regentschaft: /,'rat_kanzler_regentschaft'],[/flieht an deinen Hof/,'rat_diplomat_praet_gast']];
const RATV_P2=[[/^⚠ Putsch droht/,'rat_marschall_putsch_warnung'],[/überschreitet den Rubikon/,'rat_marschall_putsch'],[/^Thronstreit: .*Gegenkönig/,'rat_kanzler_gegenkoenig'],[/sagt sich los: .* ist jetzt ein eigenes Reich/,'rat_kanzler_abfall_reich'],[/^⚠ Die Zeitenwende naht/,'rat_kanzler_zeitenwende'],[/^Die Zeitenwende ist überstanden/,'rat_kanzler_zeitenwende_gut'],[/murren: Ohne Jahrgeld/,'rat_marschall_foederaten'],[/schicken Gesandte an deinen Hof/,'rat_kanzler_volk_neu'],[/wollen sich lossagen: In 4 Runden/,'rat_kanzler_volk_warnung'],[/sagen sich los und gründen ein eigenes Reich/,'rat_kanzler_volk_abfall'],[/^Wortbruch: /,'rat_kanzler_volk_wortbruch'],[/beruhigen sich. Vom Abfall ist keine Rede mehr/,'rat_kanzler_volk_zufrieden']];// v198: volk_zufrieden
function ratVoiceLog(text,k){try{if(!S||S.mp||S.player==null)return;for(const[re,b]of RATV_P2)if(re.test(text)){RATV.say(b,{cd:8,txt:text});return;}if(k!=='bad'){for(const[re,b]of RATV_INFO)if(re.test(text)){RATV.say(b,{cd:10,txt:text});return;}}const me=FACTIONS[S.player].name;if(String(text).indexOf(`wehrt den Angriff von ${me} auf`)>=0){RATV.say('rat_marschall_niederlage',{lvl:'alle',cd:4});return;}if(k!=='bad')return;
  let m=String(text).match(/^(.+) erklärt (.+?) den Krieg/);if(m&&m[2]===me){RATV.say('rat_marschall_warn_krieg',{cd:4,txt:text});return;}
  m=String(text).match(/Koalition zieht in den Krieg: .* gegen (.+)\.$/);if(m&&m[1]===me){RATV.say('rat_diplomat_warn_bund',{cd:8,txt:text});return;}
  for(const[re,b]of RATV_WARN)if(re.test(text)){RATV.say(b,{cd:8,txt:text});return;}}catch(e){}}
// Ereignisse aus der Reichschronik (nur Stufe „Alles“)
const RATV_EV={win:['rat_marschall_sieg'],lost:['rat_marschall_verloren'],conq:['rat_marschall_erobert'],peace:['rat_diplomat_frieden'],ally:['rat_diplomat_pakt'],wonder:['rat_kanzler_wunder'],epoch:['rat_gelehrter_epoche'],brk:['rat_gelehrter_entdeckung']};
function ratVoiceEv(k,txt){try{const b=RATV_EV[k];if(!b)return;if(k==='lost'&&!/verloren|fällt/.test(txt||''))return;RATV.say(b[0],{lvl:'alle',cd:4,txt:txt});}catch(e){}}
// Sprechanimation: Porträt des Sprechers glüht, solange der Clip läuft. Ist der Rat nicht offen, erscheint unten eine kleine Einblendung (Porträt, Amt, Satz). Nur CSS, kein Audio-Abgriff (iPad-Audio bleibt unberührt)
const RSAY={end:null};
function ratSpeakEnd(){try{const E=RSAY.end;RSAY.end=null;if(E)E();}catch(e){}}
// Einblendung so legen, dass sie Befehlsfeld und Runden-Knopf nicht verdeckt
function ratSayPlace(box){try{const st=box.style;st.left=st.right=st.top=st.bottom=st.transform=st.maxWidth='';const W=innerWidth,H=innerHeight,sh=document.getElementById('sheet'),eb=document.getElementById('endBtn');
  const vis=e=>{if(!e||e.hidden)return null;const q=e.getBoundingClientRect();return q.width>2&&q.height>2&&getComputedStyle(e).display!=='none'?q:null;};const r=vis(sh),er=vis(eb);
  if(r&&r.width>W*0.55){const b=H-r.top+10;if(b>H-220){st.top='calc(env(safe-area-inset-top,0px) + var(--sx,0px) + 120px)';st.bottom='auto';}else st.bottom=b+'px';}
  else if(r&&r.right<W*0.6){const l=r.right+12,rm=er&&er.left>l?W-er.left+12:16,mw=W-l-rm;if(mw>=240){st.left=l+'px';st.transform='none';st.maxWidth=Math.min(460,mw)+'px';}else{st.bottom=(H-r.top+10)+'px';}}
  else if(er){const mw=er.left-28;if(mw>=240){st.left='16px';st.transform='none';st.maxWidth=Math.min(460,mw)+'px';}}}catch(e){}}
function ratSpeakFx(key,txt){ratSpeakEnd();const m=String(key||'').match(/^rat_([a-z]+)_/);if(!m)return;const o=m[1]==='gov'?'statthalter':m[1];const el=NARR.el;
  let tgt=null;const md=document.getElementById('modal'),mOpen=!!(md&&!md.hidden);if(mOpen){tgt=md.querySelector(`.ratr[data-rato="${o}"] .ratp`);if(tgt&&!tgt.offsetParent)tgt=null;}
  else{for(const q of[`#jwCard:not([hidden]) .ratp[data-rato="${o}"]`,`#todo .jwrat[data-rato="${o}"] .ratp`]){const x=document.querySelector(q);if(x&&x.offsetParent){tgt=x;break;}}}
  let box=null;
  if(tgt)tgt.classList.add('speak');
  else if(mOpen){/* Fenster offen, Sprecher nicht darin: keine verwaiste Einblendung */}
  else{box=document.getElementById('ratSay');if(!box){box=document.createElement('div');box.id='ratSay';box.setAttribute('role','status');box.onclick=()=>ratSpeakEnd();document.body.appendChild(box);}
    const O=OFFICES[o]||OFFICES.statthalter||{ico:'👤'};let nm='';try{const h=hofOf(S.player)[o];nm=h&&h.n?' '+h.n:'';}catch(e){}let role='';try{role=m[1]==='gov'?'Statthalter':offName(o,S.player);}catch(e){role=o;}
    const t=String(txt||'').replace(/\s+/g,' ').trim(),tt=t.length>150?t.slice(0,147)+' …':t;
    box.innerHTML=`<span class="ratp speak">${hofPic('berater',O.ico)}</span><span class="rsb"><small>${esc(role+nm)}</small>${tt?`<b>${esc(tt)}</b>`:''}</span>`;box.classList.remove('fade');box.hidden=false;ratSayPlace(box);}
  let to=null;const off=()=>{if(to)clearTimeout(to);if(el){el.removeEventListener('ended',fin);el.removeEventListener('pause',fin);el.removeEventListener('error',fin);}if(tgt)tgt.classList.remove('speak');
    if(box){box.classList.add('fade');const b=box;try{b.querySelectorAll('.speak').forEach(x=>x.classList.remove('speak'));}catch(e){}setTimeout(()=>{if(!RSAY.end)b.hidden=true;},REDUCED?0:320);}};
  function fin(){if(RSAY.end===off)RSAY.end=null;off();}
  RSAY.end=off;if(el){el.addEventListener('ended',fin);el.addEventListener('pause',fin);el.addEventListener('error',fin);}
  const d=el&&isFinite(el.duration)&&el.duration>0?el.duration:20;to=setTimeout(fin,Math.min(30,d+1.5)*1000);}


// Kinoszene zum Auftakt einer Geschichte: Standbilder mit langsamer Kamerafahrt, Untertitel und Erzählerstimme. Tippen = weiter, Überspringen jederzeit
function cineSplit(text){return(String(text).replace(/\s+/g,' ').match(/[^.!?]+[.!?]*/g)||[text]).map(x=>x.trim()).filter(Boolean);}
function cineImgs(keys){const out=[];for(const k of keys){if(!k)continue;let u=null;if(/^img\//.test(k))u=k;else{try{u=heroImg(k,S.turn,false);}catch(e){}}if(u&&!out.includes(u))out.push(u);}if(!out.length)out.push(cineFallback());return out;}
// Rückfallbild: Die Epochenbilder zeigen Europa; für andere Kulturräume ein neutrales Bild (Karte im Kerzenlicht)
const CINE_EU=['latein','griechisch','punisch','iberisch','keltisch','germanisch','britisch','gallisch','franzoesisch','deutsch','italienisch','nordisch','slawisch','thrakisch','byzantinisch','baltisch','ungarisch','polnisch','russisch'];
function cineFallback(){let c=null;try{c=S&&facCul(S.player);}catch(e){}return(!c||CINE_EU.includes(c))?`img/ep_${ep()}.webp`:'img/load_1.webp';}
let CINE=null;
// Standbilder der Geschichten-Intros: je Geschichte ein Paket img/in_<id>.json (spart Dateien), wird erst beim Abspielen geladen
const IN_MAP={"haudenosaunee":"in_as3","zhenghe":"in_as3","naresuan":"in_as3","yisunsin":"in_as2","kublai":"in_as2","nobunaga":"in_as","temujin":"in_as","dreibund":"in_am","atahualpa":"in_am","caesar":"in_a","hannibal":"in_a","karl":"in_a","wikinger":"in_a","kleopatra":"in_a","kaleb":"in_a","augustus":"in_a","harun":"in_a","saladin":"in_m","mongolen":"in_m","mansa":"in_m","venedig":"in_m","nuernberg":"in_m","cuauhtemoc":"in_n1","suleiman":"in_n1","kastilien":"in_n1","portugal":"in_n1","akbar":"in_n1","pachacutec":"in_n1","ostindien":"in_n1","hundert":"in_n2","napoleon":"in_n2","usa":"in_n2","berlin":"in_n2"},IN_PACKS=new Set(Object.keys(IN_MAP)),IN_CACHE={};
function inPack(id){return IN_CACHE[id]||(IN_CACHE[id]=fetch(`img/${IN_MAP[id]||('in_'+id)}.json`).then(r=>r.json()).then(d=>Object.keys(d).filter(k=>k.startsWith(`in_${id}_`)).sort().map(k=>{const s=d[k],b=atob(s.slice(s.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:'image/webp'}));})).catch(e=>{delete IN_CACHE[id];throw e;}));}
function playCine(o,done){try{const ks=(o&&o.ikeys)||[],P=new Set();for(const k of ks){if(!k||/^img\//.test(k))continue;for(const v of(IMGLIB[k]||[])){const n=k+'_'+v;if(PKOF[n]&&!PKU[n])P.add(PKOF[n]);}}
  if(P.size&&!o._pw){o._pw=1;Promise.race([Promise.all([...P].map(p=>pkLoad(p).catch(()=>{}))),new Promise(z=>setTimeout(z,3000))]).then(()=>{try{const re=cineImgs(ks);if(re.length)o.imgs=re;}catch(e){}playCine(o,done);});return;}}catch(e){}
  return playCine0(o,done);}
function playCine0(o,done){try{if(CINE)CINE.end();}catch(e){}
  const sen=cineSplit(o.text),nS=Math.min(5,Math.max(1,Math.ceil(sen.length/2))),per=Math.ceil(sen.length/nS),SL=[];for(let i=0;i<sen.length;i+=per)SL.push(sen.slice(i,i+per).join(' '));
  const ofS=i=>Math.min(SL.length-1,Math.floor(i/per)),tot=sen.join(' ').length,cum=[];{let c=0;for(const t of SL){cum.push(c/tot);c+=t.length+1;}}
  const el=document.createElement('div');el.className='cine';el.innerHTML=`<div class="ci"></div><div class="ci"></div><div class="cvig"></div><div class="ctit"><p class="eyebrow">${esc(o.eb||'Geschichte')}</p><h1>${esc(o.title||'')}</h1></div><p class="ccap"></p><div class="cbar"><button class="cbtn" data-c="mute" type="button">${NARR.cfg.cineMute?'🔇':'🔊'}</button><button class="cbtn" data-c="skip" type="button">Überspringen ›</button></div><div class="cdots">${SL.map(()=>'<i></i>').join('')}</div>`;
  document.body.appendChild(el);const L=[...el.querySelectorAll('.ci')],cap=el.querySelector('.ccap'),dots=[...el.querySelectorAll('.cdots i')];let cur=-1,lay=0,timer=null,fin=false,voiced=false;
  let imgs=o.imgs&&o.imgs.length?o.imgs:cineImgs([]);
  if(o.pack&&IN_PACKS.has(o.pack))inPack(o.pack).then(u=>{if(fin||!u.length)return;packIn=true;imgs=[...u,...imgs.filter(x=>!u.includes(x))];if(!started){L[0].style.backgroundImage=PB.fix(`url('${imgs[0]}')`);}}).catch(()=>{});
  let packIn=false;const reImgs=()=>{if(packIn||!o.ikeys)return;try{const re=cineImgs(o.ikeys);if(re.length>imgs.length)imgs=re;}catch(e){}};
  const show=k=>{if(fin||k===cur||k>=SL.length)return;reImgs();cur=k;lay^=1;const a=L[lay],b=L[lay^1];a.style.backgroundImage=PB.fix(`url('${imgs[k%imgs.length]}')`);a.style.animation='none';void a.offsetWidth;a.style.animation=`cineKb${k%4} ${Math.max(9,SL[k].length*0.075+4)}s ease-out forwards`;a.classList.add('on');b.classList.remove('on');
    cap.classList.remove('on');setTimeout(()=>{if(fin)return;cap.textContent=SL[k];cap.classList.add('on');},350);dots.forEach((d,i)=>d.classList.toggle('on',i<=k));if(k>0)el.classList.add('t2');};
  const end=()=>{if(fin)return;fin=true;clearTimeout(timer);try{NARR.stop();}catch(e){}el.classList.remove('on');setTimeout(()=>{el.remove();},700);CINE=null;try{done&&done();}catch(e){console.warn(e);}};
  const auto=()=>{clearTimeout(timer);if(voiced)return;timer=setTimeout(()=>{if(cur>=SL.length-1)end();else{show(cur+1);auto();}},Math.max(4200,SL[cur].length*62));};
  CINE={end};
  let started=false;
  el.addEventListener('click',ev=>{const c=ev.target.closest('[data-c]');if(c&&c.dataset.c==='skip'){end();return;}if(!started){if(c&&c.dataset.c==='mute'){NARR.set('cineMute',!NARR.cfg.cineMute);c.textContent=NARR.cfg.cineMute?'🔇':'🔊';return;}begin();return;}if(c&&c.dataset.c==='mute'){NARR.set('cineMute',!NARR.cfg.cineMute);c.textContent=NARR.cfg.cineMute?'🔇':'🔊';if(NARR.cfg.cineMute){NARR.stop();voiced=false;auto();}return;}
    if(cur>=SL.length-1){end();return;}NARR.stop();voiced=false;show(cur+1);auto();});
  // Startbild: erst Antippen startet Stimme und Bilder (iPad gibt Ton nur nach einer Berührung frei)
  requestAnimationFrame(()=>el.classList.add('on'));{const a=L[0];a.style.backgroundImage=PB.fix(`url('${imgs[0]}')`);a.classList.add('on');}
  [700,1800,3500].forEach(ms=>setTimeout(()=>{if(fin||started)return;const i0=imgs[0];reImgs();if(imgs[0]!==i0)L[0].style.backgroundImage=PB.fix(`url('${imgs[0]}')`);},ms));
  el.insertAdjacentHTML('beforeend',`<div class="cgate"><button class="cplay" type="button" aria-label="Erzählung starten">▶</button><span>Tippen, um die Erzählung zu starten</span></div>`);
  function begin(){if(started)return;started=true;const g=el.querySelector('.cgate');if(g)g.remove();el.classList.add('run');cur=-1;lay=1;show(0);
  if(!NARR.cfg.cineMute&&NARR.can()){let heard=false;voiced=true;
    NARR.speak(o.keys||[],sen.join(' '),{onPart:i=>{heard=true;show(ofS(i));},onEnd:()=>{voiced=false;clearTimeout(timer);if(!heard){auto();return;}timer=setTimeout(end,1600);},
      onAudio:au=>{heard=true;au.addEventListener('timeupdate',()=>{if(!au.duration)return;const f=au.currentTime/au.duration;let k=0;for(let i=0;i<cum.length;i++)if(f>=cum[i]-0.01)k=i;show(k);});}});
    setTimeout(()=>{if(!heard&&!fin){voiced=false;auto();}},2600);}
  else auto();}
}
function showEvent(E,ctx,next){
  if(!E._cd)evZahl();
  if(E.cine&&!E._cd){E._cd=1;return playCine(E.cine,()=>showEvent(E,ctx,next));}
  const f=S.player,opts0=E.opts,opts=opts0.some(o=>!o.cost||S.fac[f].gold>=o.cost())?opts0:[...opts0,{label:'Nichts unternehmen',desc:()=>'Dafür fehlt gerade das Gold.',fx:()=>{}}];
  showModal(`${heroHtml(evKey(E)||E.img||((E.hist?'hist_':'ev_')+E.id),S.turn+'_'+(ctx.pi!=null?ctx.pi:''),!!E.img)}<p class="eyebrow" style="margin:0 0 6px;display:flex;align-items:center;gap:10px">${E.eb||(E.hist?'Historisches Ereignis':'Ereignis')}${E.vo&&NARR.can()?`<button class="iconbtn narrbtn" id="narrBtn" type="button" aria-label="Vorlesen">🔊 Vorlesen</button><label class="narrauto"><input type="checkbox" id="narrAuto"${NARR.cfg.auto?' checked':''}> automatisch</label>`:''}</p><h2>${esc(E.title(ctx))}</h2><p class="sub">${fmtYear(S.year)}${ctx.pi!=null?' · '+esc(PROV_DEF[ctx.pi].name):''}</p><p>${esc(E.text(ctx))}</p>
  <div class="list" style="margin-top:14px">${opts.map((o,i)=>{const c=o.cost?o.cost():0,ok=S.fac[f].gold>=c;return`<button class="rcard evopt" data-o="${i}"${ok?'':' disabled'}><b>${esc(o.label)}</b><small>${esc(o.desc(ctx))}${c?` · ${c} Gold`:''}${ok?'':' · Zu wenig Gold'}</small></button>`;}).join('')}</div>`,[]);
  AUDIO.sfx(E.hist?'horn':'tech');
  {const x=$('#dialog .dlgx');if(x)x.remove();} // Ereignisse verlangen eine Wahl: ✕ würde die Runde abbrechen
  if(E.vo&&NARR.can()){const vo=typeof E.vo==='function'?E.vo(ctx):E.vo;const nb=$('#narrBtn');if(nb)nb.onclick=()=>NARR.speak(E.vk,vo,{manual:true});const na=$('#narrAuto');if(na)na.onchange=()=>{NARR.set('auto',na.checked);if(na.checked)NARR.speak(E.vk,vo,{manual:true});else NARR.stop();};if(NARR.cfg.auto&&!E._cd)setTimeout(()=>NARR.speak(E.vk,vo),400);}
  document.querySelectorAll('.evopt').forEach(b=>b.onclick=()=>{
    if(b.disabled)return;NARR.stop();const o=opts[+b.dataset.o];if(o.cost)S.fac[f].gold-=o.cost();
    const msg=o.fx(f,ctx);chainPush(f,o.nx,E.ke?ctx:null);addLog(`${E.title(ctx)}: ${o.label}.`,true,'info');try{chronAdd('hist',`${E.title(ctx)}: ${o.label}`);}catch(e){}
    closeModal();AUDIO.sfx('click');refreshOwnership();refresh();if(msg)toast(msg);next();
  });
}

function renderSTempo(){const e=$('#stempoSeg');if(!e)return;e.innerHTML=STEMPO_N.map((n,i)=>`<button data-stempo="${i}" class="${i===stempo?'on':''}">${n}</button>`).join('');e.querySelectorAll('[data-stempo]').forEach(b=>b.onclick=()=>{stempoSetzen(+b.dataset.stempo);renderSTempo();});}
function renderBDiff(){const e=$('#bdiffSeg');if(!e)return;e.innerHTML=BDIFF_N.map((n,i)=>`<button data-bdiff="${i}" class="${i===startBDiff?'on':''}">${n}</button>`).join('');e.querySelectorAll('[data-bdiff]').forEach(b=>b.onclick=()=>{startBDiff=+b.dataset.bdiff;try{localStorage.setItem('imperium.bdiff',startBDiff);}catch(x){}renderBDiff();});}   // Schwierigkeit der neuen Echtzeitschlacht (nur Gegner in der Schlacht)
function renderDiff(){$('#diffSeg').innerHTML=DIFF.map((d,i)=>`<button data-diff="${i}" class="${i===startDiff?'on':''}">${d.name}</button>`).join('');document.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{startDiff=+b.dataset.diff;try{localStorage.setItem('imperium.diff',startDiff);}catch(e){}renderDiff();});}

