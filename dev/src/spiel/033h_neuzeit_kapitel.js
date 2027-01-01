/* ===================== Kapitel der Frühen Neuzeit für das freie Spiel (01.01.2027) =====================
   Vorher hatten alle Reiche außer den Osmanen dasselbe allgemeine Kapitel. Die Texte behaupten nur, was in dieser Partie stimmt: Der Besitz wird geprüft. */
function nzKapitel(f){
  const p=facPid(f),c=capitalOf(f);if(c==null||fremdCul(f))return null;
  const own=id=>PI[id]!=null&&S.prov[PI[id]].owner===f,ort=PROV_DEF[c].city||PROV_DEF[c].name,n=provsOf(f).length,
   auf=L=>{const N=L.map(id=>PROV_DEF[PI[id]].name);return N.length>1?N.slice(0,-1).join(', ')+' und '+N[N.length-1]:N[0];},
   bau=(k,wo)=>{const q=wo==='cap'?c:PI[wo];return[k,Math.min(3,(S.prov[q].b[k]||0)+1),wo];},
   mehr={t:'Über die Grenze',txt:'Die Nachbarn rüsten mit Kanonen auf. Wer jetzt kein Land gewinnt, gibt bald welches her. Gewinne neue Orte.',g:{up:2},rew:{gold:240,atk:.1}},
   nimm=(L,t,txt)=>{const x=L.filter(id=>PI[id]!=null&&isAct(PI[id])&&!own(id)).slice(0,4),m=x.length>1;return x.length?{t,txt:txt(auf(x),m)+` Gewinne ${m?'eine dieser Landschaften':'diese Landschaft'}.`,g:{any:[x,1]},rew:{gold:240,atk:.1}}:mehr;},
   siege={t:'Pulver und Piken',txt:'Auf den neuen Schlachtfeldern entscheidet, wer Piken, Musketen und Geschütze zusammen führt. Gewinne zwei Schlachten.',g:{wins:2},rew:{gold:300,order:1}},
   handel={t:'Wechsel und Waren',txt:'Ein Brief aus einem guten Handelshaus gilt heute so viel wie eine Truhe Gold. Schließe zwei Handelsabkommen.',g:{trade:2},rew:{gold:300,order:1}},
   kap=(t,img,txt,s1,s2,s3,end)=>({t,gen:true,stumm:1,img,txt,steps:[s1,s2,s3],end}),
   mauern=(w,wo,txt)=>({t:`Bastionen für ${w}`,txt,g:{build:bau('walls',wo)},rew:{order:1,gold:180}}),
   markt=(t,txt)=>({t,txt,g:{build:bau('market','cap')},rew:{tax:.08,gold:150}}),
   gottes=(t,txt,wo)=>({t,txt,g:{build:bau('temple',wo||'cap')},rew:{order:1,gold:180}}),
   ende=(t,txt,o)=>({t,txt,opts:o||[ST_SCHOLAR,ST_END[1],ST_END[2]]}),
   L=own('latium')?'latium':'cap',w=L==='cap'?ort:'Rom';
  if(p==='rom'||p==='westrom')return kap('Die zweite Jugend Roms','ruler_new',`In ${ort} regiert ein Kaiser, dessen Amt älter ist als jedes Königreich Europas. Ihm gehorchen ${n} Orte. Maler und Baumeister graben in den Ruinen nach Vorbildern, und junge Offiziere lesen Caesar, bevor sie Kanonen gießen.`,
    gottes('Die große Kuppel',`Die Baumeister haben die alte Kuppel des Pantheon vermessen und wollen eine größere. Baue das Gotteshaus in ${w} aus.`,L),
    nimm(['venetien','insubrien','kampanien','apulien','messana','syrakus'],'Italien ungeteilt',(a,m)=>`${a} ${m?'folgen':'folgt'} einem anderen Herrn. Solange das so ist, spotten fremde Gesandte über das Wort Kaiser.`),siege,
    ende('Rom, wieder einmal','Gelehrte streiten, ob die neue Stadt die alte übertrifft. Dass man darüber streitet, genügt dem Kaiser. Er entscheidet, was folgen soll.'));
  if(['ostrom','byzanz','rhomaeer'].includes(p)){const B=own('byzantion'),osm=PLAYABLE.some(x=>x!==f&&S.fac[x]&&alive(x)&&S.fac[x].people==='osmanen');return kap('Der Purpur und das Pulver','ev_grenzmark',`Der Basileus hält Hof in ${ort}, und noch immer nennen sich seine Untertanen Rhomäer. ${osm?'Im Osten ist ein Sultan groß geworden, der Geschütze gießen lässt, wie sie noch keine Mauer gesehen hat.':'Im Osten gibt es keinen Sultan, der das Reich bedroht. Andere Nachbarn haben dafür gelernt, Geschütze zu gießen.'}`,
    mauern(B?'Konstantinopel':ort,B?'byzantion':'cap','Hohe Mauern hielten tausend Jahre. Eine eiserne Kugel fragt nicht nach ihrem Alter. Baue die Mauern aus.'),
    nimm(['byzantion','bithynien','asia','kilikien','serdica','moesien','kreta'],'Was den Rhomäern gehörte',(a,m)=>`In ${a} ${m?'stehen':'steht'} noch Kirchen mit den Namen alter Kaiser.`),siege,
    ende('Das zweite Rom steht','Die Glocken läuten, und im Hafen liegen Schiffe aus aller Welt. Der Basileus entscheidet, was bleiben soll.'));}
  if(p==='kirchenstaat')return kap('Die Schlüssel und das Schwert','re_konzil',`In ${ort} bauen die Päpste, als käme das Ende der Welt erst nach der Einweihung. Ablass und Anleihen bezahlen die Steine. Jenseits der Alpen lesen Mönche die Rechnung mit wachsendem Zorn.`,
    gottes('Der neue Dom','Die alte Basilika ist baufällig. Der neue Bau soll alles übertreffen, was Christen je errichtet haben. Baue das Gotteshaus aus.',L),
    nimm(['aemilia','umbrien','picenum','etrurien','kampanien'],'Die Romagna',(a,m)=>`Kleine Tyrannen in ${a} nennen sich Vikare der Kirche und zahlen nichts.`),handel,
    ende('Urbi et orbi','Die Gesandten knien, und mancher meint es sogar ernst. Der Gonfaloniere entscheidet, wie er der Kirche dient.'));
  if(['italien_staaten','venedig','genua','florenz'].includes(p))return kap(p==='venedig'?'Die Serenissima':p==='genua'?'Die Stolze':'Stadt gegen Stadt',p==='venedig'||p==='genua'?'ev_seeherrschaft':'ev_haendler',p==='venedig'?`Venedig heiratet jedes Jahr das Meer und achtet darauf, dass es die Ehe hält. Der Doge trägt Gold, doch jeder Schritt wird ihm vorgeschrieben. Neue Seewege nach Indien beunruhigen den Rialto.`:`In ${ort} rechnen Bankiers mit Königen ab, und Maler verhandeln wie Fürsten. Die Städte Italiens sind reicher als manches Königreich. Das haben auch die Königreiche bemerkt.`,
    markt('Der Platz der Händler',`Wer seine Ware in ${ort} nicht verkauft, verkauft sie nirgends. Baue den Markt der Hauptstadt aus.`),
    nimm(['venetien','insubrien','ligurien','etrurien','aemilia','umbrien'],'Die Nachbarstadt',(a,m)=>`${a} ${m?'halten':'hält'} sich für klüger als ${ort}.`),handel,
    ende('Glanz und Zins','Die Bücher schließen mit Gewinn, und an den Wänden trocknen Fresken. Die Stadt entscheidet, wofür sie ihren Reichtum nutzt.'));
  if(p==='sizilien_kgr'||p==='neapel')return kap('Krone zwischen den Meeren','ev_seeherrschaft',`In ${ort} spricht der Hof Spanisch, Italienisch und im Zweifel gar nicht. Korn aus dem Süden ernährt halb Italien. Vor der Küste kreuzen Korsaren, und fremde Könige prüfen ihre alten Ansprüche.`,
    mauern(ort,'cap','Korsaren kommen ohne Kriegserklärung. Runde Türme und dicke Wälle sollen die Hauptstadt schützen. Baue die Mauern aus.'),
    nimm(['messana','syrakus','lilybaeum','kampanien','apulien','karthago'],'Beide Ufer der Meerenge',(a,m)=>`${a} ${m?'fehlen':'fehlt'} der Krone noch.`),siege,
    ende('Der Süden gehört sich selbst','Die Korsaren fahren wieder weiter draußen, und die fremden Könige prüfen andere Akten. Der Hof entscheidet, was bleiben soll.'));
  if(p==='frankreich'||p==='frankreich_nz')return kap('Der Ritterkönig','ruler_new',`Frankreich hat mehr Bauern als jeder Nachbar und einen König, der selbst in die Schlacht reitet. An der Loire entstehen Schlösser ohne Schießscharten. Ringsum schließt sich derweil ein Kreis aus Ländern, die alle mit demselben Haus verheiratet sind.`,
    markt(`Der Hof zieht nach ${ort}`,'Wo der König wohnt, kaufen zehntausend Menschen ein. Baue den Markt der Hauptstadt aus.'),
    nimm(['insubrien','ligurien','aquitanien','armorica','belgica','burgund'],'Der Zug über die Grenze',(a,m)=>`Im Archiv liegt ein alter Anspruch auf ${a}.`),siege,
    ende('Der Kreis ist gesprengt','Niemand in Europa schließt mehr Frieden, ohne in Frankreich nachzufragen. Der König entscheidet, was folgen soll.'));
  if(p==='kastilien'||p==='aragon'||p==='portugal')return kap('Hinter dem Horizont','hist_silberflotte',`In den Häfen erzählen Seeleute von Inseln, die auf keiner Karte stehen. In ${ort} hört der Hof aufmerksam zu. Die langen Kriege im eigenen Land haben Männer hinterlassen, die nichts anderes gelernt haben als zu kämpfen.`,
    markt('Das Haus der Verträge','Jede Kiste aus Übersee soll gezählt, gewogen und besteuert werden. Baue den Markt der Hauptstadt aus.'),
    nimm(['baetica','lusitanien','keltiberien','mauretanien','numidien'],'Das nahe Ufer',(a,m)=>`Ehe man die Ferne erobert, sollte das Nahe sicher sein. ${a} ${m?'sind':'ist'} es nicht.`),siege,
    ende('Ein Reich ohne Abend','Irgendwo in den Ländern der Krone scheint immer die Sonne. Der Hof entscheidet, was mit dem Silber geschieht.'));
  if(p==='habsburg'||p==='hrr')return kap('Andere mögen Kriege führen','ev_heirat',`„Du, glückliches Österreich, heirate“, sagt man in ${ort} und meint es als Kriegsplan. Die Fürsten des Reichs wählen den Kaiser und schicken ihm danach die Rechnung. Ein Mönch aus Sachsen hat Fragen, die kein Reichstag beantworten will.`,
    mauern(ort,'cap','Von Südosten kommen Gerüchte und dahinter Heere. Runde Türme halten Kanonen nicht auf, Bastionen schon. Baue die Mauern aus.'),
    nimm(['boehmen','pannonien','noricum','raetia','belgica','insubrien'],'Erbverträge',(a,m)=>`Auf dem Pergament ${m?'gehören':'gehört'} ${a} längst dem Haus.`),siege,
    ende('Das Haus bleibt oben','Die Fürsten murren und zahlen. Der Herrscher entscheidet, worauf das Reich ruhen soll.'));
  return null;}
