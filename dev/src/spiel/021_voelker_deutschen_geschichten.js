// ---------- Völker der deutschen Geschichten ----------
Object.assign(PEOPLE,{
  nuernberg_rs:{name:'Reichsstadt Nürnberg',color:'#b8862b',prefix:'Fähnlein',desc:'Eine freie Stadt des Reiches, regiert vom Rat der Patrizier.',next:[]},
  markgrafen:{name:'Hohenzollern in Franken',color:'#4a4a4a',prefix:'Heer',desc:'Die Burggrafen von Nürnberg, später Markgrafen von Ansbach und Kulmbach.',next:[]},
  kaiser_lux:{name:'Haus Luxemburg',color:'#c8a838',prefix:'Heer',desc:'Der Kaiser in Prag, Schutzherr der Reichsstädte.',next:[]},
  bayern_lh:{name:'Bayern-Landshut',color:'#3a6a9a',prefix:'Heer',desc:'Die reichen Herzöge an der Isar.',next:[]},
  flandern:{name:'Flandern',color:'#c0a040',prefix:'Heer',desc:'Die Grafschaft der Tuchmacher mit dem großen Markt von Brügge.',next:[]},
  reichsfuersten:{name:'Fürsten des Reiches',color:'#7a6a5a',prefix:'Heer',desc:'Herzöge, Grafen, Bischöfe und Städte zwischen Rhein und Elbe.',next:[]},
  kursachsen:{name:'Kursachsen',color:'#4a7a4a',prefix:'Regiment',desc:'Die Wettiner in Dresden.',next:[]}});
// Neue Zielbedingung: ein Gebäude aus einer Auswahl in einer Provinz auf Stufe lv. g:{cond:'bau',k:['lagerhaus','strasse'],lv:2,p:'semnonen',txt:'…'}
Object.assign(SC_COND,{
  bau:(f,g)=>{const i=PI[g.p];if(i==null||S.prov[i].owner!==f)return[0,g.lv];const b=S.prov[i].b||{};return[Math.min(g.lv,Math.max(0,...g.k.map(k=>b[k]||0))),g.lv];}});
Object.assign(SCEN,{
 // ===================== Nürnberg: Die freie Reichsstadt (1356–1525) =====================
 // Sonderregel „Rat statt Fürst“: kein Held im Heer -> keine Niederlage durch Heldentod (scenRound prüft nur Z.hero).
 nuernberg:{house:'Stromer',cul:'germanisch',n:'Nürnberg',sub:'Die freie Reichsstadt',ep:2,year:1356,ypt:2.1,slot:'germanen',turns:80,img:'ev_haendler',
  desc:'1356. Nürnberg gehört keinem Fürsten. Die Stadt untersteht nur dem Kaiser, regiert wird sie von einem Rat reicher Familien. Ihre Kaufleute reisen nach Venedig und Brügge, ihre Handwerker verarbeiten Messing, Eisen und Draht. Vor den Toren lauern die Burggrafen, die bald Markgrafen heißen werden.',
  win:'Nürnberg blieb fast fünfhundert Jahre eine freie Reichsstadt. Hier wurden die Reichskleinodien verwahrt, hier lebten Albrecht Dürer, Hans Sachs und Martin Behaim. Erst 1806, in der Zeit Napoleons, verlor die verschuldete Stadt ihre Freiheit und fiel an das neue Königreich Bayern.',
  lose:'Die Mauern halten nicht. Der Markgraf zieht in die Burg ein, und der Rat muss ihm huldigen. Aus der Stadt des Kaisers wird eine Landstadt unter vielen. Ihre Kaufleute ziehen weiter nach Augsburg.',
  feats:['Rat der Patrizier statt Fürst: kein Held, kein Heldentod','Handel mit Venedig und Brügge','Schutz durch den Kaiser','Neue Einheiten: Pikeniere, Armbrustschützen, Hellebardiere, Bombarden'],
  own:{germanen:['hermunduren'],belger:['suebi'],boier:['boier','quaden','lugier'],epirus:['vindeliker'],etrusker:['venetien'],massilia:['nervier','eburonen','atrebaten'],
   athen:['cherusker','chatten','semnonen','hermionen']},
  peopleOf:{germanen:'nuernberg_rs',belger:'markgrafen',boier:'kaiser_lux',epirus:'bayern_lh',etrusker:'venedig',massilia:'flandern',athen:'reichsfuersten'},
  armies:[{f:'germanen',p:'hermunduren',gen:'Ulman Stromer',u:[['spear','pikenier'],['spear','sergeant'],['missile','armbr'],['missile','armbr'],['sword','hellebarde'],['cav','feudal']]},
   {f:'belger',p:'suebi',gen:'Burggraf Albrecht',u:[['cav','feudal'],['cav','feudal'],['spear'],['missile']]},
   {f:'boier',p:'boier',gen:'Karl IV.',u:[['cav','ritter'],['cav','feudal'],['spear','sergeant'],['missile','armbr']]},
   {f:'epirus',p:'vindeliker',gen:'Stephan II.',u:[['cav','feudal'],['spear'],['missile']]},
   {f:'athen',p:'chatten',u:[['spear'],['missile'],['cav']]}],
  allies:[['germanen','boier']],wars:[],cap:'hermunduren',startGold:700,
  reveal:['germ_west','germ_ost','it_nord','gallien_nord','pannonien'],
  names:{hermunduren:['Reichsstadt Nürnberg','Nürnberg'],suebi:['Markgrafschaft Ansbach','Ansbach'],vindeliker:['Herzogtum Bayern','Landshut'],boier:['Böhmen','Prag'],quaden:['Mähren','Brünn'],lugier:['Schlesien','Breslau'],
   nervier:['Flandern','Brügge'],venetien:['Venedig','Venedig'],chatten:['Wetterau','Frankfurt'],hermionen:['Meißen','Meißen'],semnonen:['Mark Brandenburg','Brandenburg']},
  chapter:{t:'Nürnberg: Die freie Reichsstadt',txt:'Nürnberg liegt auf einem Sandsteinfelsen an der Pegnitz. Oben thront die Kaiserburg, darunter drängen sich Fachwerkhäuser, Kirchen und Werkstätten. Der Boden ringsum ist karg, nur Sand und Kiefernwald. Reich wird die Stadt nicht durch Getreide, sondern durch Fleiß und Handel. Ein Sprichwort sagt: Nürnberger Tand geht durch alle Land.',steps:[
   {t:'Akt I · Der Rat der Patrizier',txt:'Vor wenigen Jahren haben sich die Handwerker erhoben und den alten Rat aus der Stadt gejagt. Kaiser Karl IV. hat die Patrizier zurückgeholt. Nun sitzen wieder die alten Familien im Rat, die Stromer, Holzschuher und Tucher. Doch die Handwerker murren. Sollen sie eine Stimme bekommen?',g:{cond:'choice',flag:'rat',txt:'Über den Rat entscheiden.'},rew:{gold:0},choice:[
     {l:'Der Rat bleibt unter sich',d:'Keine Zünfte, strenge Aufsicht: Ordnung +2 für 30 Runden.',act:'nbg_rat'},{l:'Handwerker in den Rat holen',d:'Acht Meister bekommen einen Sitz: Steuern +10 % für 30 Runden, Ordnung −1 für 10 Runden.',act:'nbg_zunft'}]},
   {t:'Akt I · Die Goldene Bulle',txt:'Im Januar 1356 versammelt Karl IV. die Fürsten des Reiches in Nürnberg. Hier verkündet er ein Gesetz mit goldenem Siegel: Sieben Kurfürsten wählen künftig den König. Und jeder neue König soll seinen ersten Reichstag in Nürnberg halten. Das kostet die Stadt viel Geld, bringt ihr aber noch mehr Ansehen. Fülle die Stadtkasse, um den Hof würdig zu empfangen.',vo:'Im Januar 1356 versammelt Karl IV. die Fürsten des Reiches in Nürnberg. Hier verkündet er ein Gesetz mit goldenem Siegel: Sieben Kurfürsten wählen künftig den König. Und jeder neue König soll seinen ersten Reichstag in Nürnberg halten. Das kostet die Stadt viel Geld, bringt ihr aber noch mehr Ansehen.',g:{gold:600},rew:{order:1},img:'hist_kaiser'},
   {t:'Akt II · Nach Venedig und Brügge',txt:'Nürnberger Kaufleute ziehen mit ihren Wagen über die Alpen. In Venedig haben sie Kammern im Fondaco dei Tedeschi, dem Haus der Deutschen am Canal Grande. Dort kaufen sie Pfeffer, Seide und Baumwolle. Im Westen handeln sie in Brügge mit flandrischem Tuch. Und in vielen Städten des Reiches zahlen sie keinen Zoll. Schließe zwei Handelsabkommen.',vo:'Nürnberger Kaufleute ziehen mit ihren Wagen über die Alpen. In Venedig haben sie Kammern im Fondaco dei Tedeschi, dem Haus der Deutschen am Canal Grande. Dort kaufen sie Pfeffer, Seide und Baumwolle. Im Westen handeln sie in Brügge mit flandrischem Tuch. Und in vielen Städten des Reiches zahlen sie keinen Zoll.',g:{trade:2},rew:{tax:0.1,gold:200}},
   {t:'Akt II · Nürnberger Tand',txt:'In den Gassen wird gehämmert, gefeilt und gegossen. Rotschmiede gießen Messing, Drahtzieher ziehen Eisen zu feinen Fäden, Plattner schmieden Harnische. Zirkelschmiede fertigen Zirkel und kleine Kompasse für Reisende. Und aus den Backstuben duftet es nach Honig und Pfeffer: Die Lebküchner backen Lebkuchen. Zünfte erlaubt der Rat nicht, ein eigenes Amt prüft jede Ware. Baue ihm ein großes Haus.',vo:'In den Gassen wird gehämmert, gefeilt und gegossen. Rotschmiede gießen Messing, Drahtzieher ziehen Eisen zu feinen Fäden, Plattner schmieden Harnische. Zirkelschmiede fertigen Zirkel und kleine Kompasse für Reisende. Und aus den Backstuben duftet es nach Honig und Pfeffer: Die Lebküchner backen Lebkuchen. Zünfte erlaubt der Rat nicht, ein eigenes Amt prüft jede Ware.',g:{build:['zunfthaus',2,'hermunduren']},rew:{tax:0.1,gold:250}},
   {t:'Akt II · Die Reichskleinodien',txt:'Im Jahr 1424 geschieht Unerhörtes. Kaiser Sigismund übergibt der Stadt die Reichskleinodien: die Kaiserkrone, das Reichsschwert und die Heilige Lanze. Für ewige Zeiten sollen sie in Nürnberg bleiben. Man verwahrt sie in der Kirche des Heilig-Geist-Spitals. Einmal im Jahr werden sie auf dem Hauptmarkt gezeigt, und Pilger strömen herbei. Drei Jahre später kauft der Rat dem Burggrafen sogar seine Burg ab. Baue das Spital aus.',vo:'Im Jahr 1424 geschieht Unerhörtes. Kaiser Sigismund übergibt der Stadt die Reichskleinodien: die Kaiserkrone, das Reichsschwert und die Heilige Lanze. Für ewige Zeiten sollen sie in Nürnberg bleiben. Man verwahrt sie in der Kirche des Heilig-Geist-Spitals. Einmal im Jahr werden sie auf dem Hauptmarkt gezeigt, und Pilger strömen herbei. Drei Jahre später kauft der Rat dem Burggrafen sogar seine Burg ab.',g:{build:['hospital',2,'hermunduren']},rew:{order:1,gold:300},img:'hist_kaiser'},
   {t:'Akt III · Der Markgrafenkrieg',txt:'Die Burggrafen sind Markgrafen geworden, Herren über Ansbach und Kulmbach. Markgraf Albrecht, den sie Achilles nennen, will Nürnberg in die Knie zwingen. Im Jahr 1449 sagt er der Stadt die Fehde an. Seine Reiter verbrennen Dörfer, Mühlen und Hammerwerke. Der Rat wirbt Söldner an und lässt die Geschütze auf die Mauern bringen. Halte Nürnberg acht Runden lang.',vo:'Die Burggrafen sind Markgrafen geworden, Herren über Ansbach und Kulmbach. Markgraf Albrecht, den sie Achilles nennen, will Nürnberg in die Knie zwingen. Im Jahr 1449 sagt er der Stadt die Fehde an. Seine Reiter verbrennen Dörfer, Mühlen und Hammerwerke. Der Rat wirbt Söldner an und lässt die Geschütze auf die Mauern bringen.',g:{cond:'holdfor',ids:['hermunduren'],n:8,k:'mgk',txt:'Nürnberg 8 Runden halten.'},rew:{gold:400,atk:0.05},img:'siege'},
   {t:'Akt III · Das Landgebiet',txt:'Im Jahr 1503 stirbt Herzog Georg der Reiche von Landshut ohne Sohn. Sein Erbe soll an die Pfalz gehen, doch die Herzöge in München erheben Anspruch. Es kommt zum Krieg. Nürnberg stellt sich auf die Seite des Königs und nimmt sich, was es bekommen kann: Lauf, Hersbruck, Altdorf. So entsteht eines der größten Landgebiete aller Reichsstädte. Gewinne Land von Bayern oder vom Markgrafen.',vo:'Im Jahr 1503 stirbt Herzog Georg der Reiche von Landshut ohne Sohn. Sein Erbe soll an die Pfalz gehen, doch die Herzöge in München erheben Anspruch. Es kommt zum Krieg. Nürnberg stellt sich auf die Seite des Königs und nimmt sich, was es bekommen kann: Lauf, Hersbruck, Altdorf. So entsteht eines der größten Landgebiete aller Reichsstädte.',g:{any:[['vindeliker','suebi'],1]},rew:{gold:500,order:1}},
   {t:'Akt IV · Dürer und die Druckerpressen',txt:'Nürnberg ist eine Stadt der klugen Köpfe geworden. Anton Koberger betreibt die größte Druckerei des Reiches. 1493 erscheint bei ihm die Weltchronik des Hartmann Schedel, mit über tausend Holzschnitten. Martin Behaim baut den ältesten Globus, den es heute noch gibt. Und der Sohn eines Goldschmieds, Albrecht Dürer, malt sich selbst wie noch kein Maler vor ihm. Baue eine Bibliothek, in der sich Gelehrte und Künstler treffen.',vo:'Nürnberg ist eine Stadt der klugen Köpfe geworden. Anton Koberger betreibt die größte Druckerei des Reiches. 1493 erscheint bei ihm die Weltchronik des Hartmann Schedel, mit über tausend Holzschnitten. Martin Behaim baut den ältesten Globus, den es heute noch gibt. Und der Sohn eines Goldschmieds, Albrecht Dürer, malt sich selbst wie noch kein Maler vor ihm.',g:{build:['library',2,'hermunduren']},rew:{rp:0.15,gold:200},img:'ev_gelehrte'},
   {t:'Akt IV · Die Reformation',txt:'Aus Wittenberg kommen die Schriften Martin Luthers. Der Schuhmacher Hans Sachs dichtet auf ihn ein Lied, die Wittenbergisch Nachtigall. In den Kirchen predigt Andreas Osiander den neuen Glauben. Im März 1525 lädt der Rat zu einem Streitgespräch ins Rathaus. Danach muss er entscheiden. Doch der Kaiser bleibt beim alten Glauben, und Nürnberg ist die Stadt des Kaisers.',g:{cond:'choice',flag:'reform',txt:'Über den Glauben der Stadt entscheiden.'},rew:{gold:0},img:'hist_reformation',choice:[
     {l:'Den neuen Glauben einführen',d:'Die Stadt wird evangelisch. Forschung +10 % und Ordnung +1 für 30 Runden, der Kaiser ist verstimmt.',act:'nbg_luther'},{l:'Beim alten Glauben bleiben',d:'Der Kaiser dankt es mit 500 Gold, doch in der Stadt gärt es.',act:'nbg_alt'}]}],
   end:{t:'Des Reiches Schatzkästlein',txt:'Man nennt Nürnberg das Schatzkästlein des Reiches. Kein Fürst hat die Stadt bezwungen, und ihre Waren gehen bis nach Lissabon und Krakau. Was soll bleiben?',opts:[
     {l:'Der Nürnberger Tand',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Die Mauern und Geschütze',d:'Garnison +25 % für 40 Runden',fx:{gar:0.25}},{l:'Der Rat',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{
   2:f=>{for(const x of ['etrusker','massilia'])try{const d=dip(f,x);d.rel=Math.min(100,(d.rel||0)+25);}catch(e){}addLog('Venedig und Flandern empfangen Nürnberger Kaufleute mit offenen Armen.',true,'good');},
   5:f=>{try{declareWar('belger',f,true);}catch(e){}const m=PI.suebi;if(m!=null&&S.prov[m].owner==='belger')scenArmy('belger',m,[['cav','feudal'],['cav','feudal'],['cav','ritter'],['spear','sergeant'],['spear'],['missile','armbr'],['art','bombarde']],'Albrecht Achilles');
     const c=capitalOf(f);if(c!=null)scenArmy(f,c,[['spear','pikenier'],['missile','armbr'],['art','bombarde']],'Erhard Schürstab');addLog('Markgraf Albrecht Achilles sagt Nürnberg die Fehde an. Der Rat wirbt Söldner.',true,'bad');},
   6:f=>{try{declareWar(f,'epirus',true);}catch(e){}addLog('Der Landshuter Erbfolgekrieg beginnt.',true,'bad');},
   8:f=>{try{S.fac.boier.people='habsburg';applyPeople('boier');}catch(e){}}},
  gold:f=>provsOf(f).length>=3&&S.turn-S.scen.t0<=65},

 // ===================== Berlin: Vom Kurfürstentum zum Königreich (1640–1806) =====================
 berlin:{house:'Hohenzollern',cul:'germanisch',n:'Berlin',sub:'Vom Kurfürstentum zum Königreich',ep:3,year:1640,ypt:2.1,slot:'germanen',people:'brandenburg',turns:80,img:'hist_vaterland',
  desc:'1640. Friedrich Wilhelm ist zwanzig Jahre alt, als er Kurfürst von Brandenburg wird. Sein Land ist verwüstet, seit über zwanzig Jahren ziehen fremde Heere hindurch. Seine Gebiete sind verstreut, vom Rhein bis an die Memel. Aus diesem armen Flickenteppich soll ein Königreich werden.',
  win:'Nach der Niederlage von 1806 erneuern Stein, Hardenberg und Scharnhorst den Staat. Die Bauern werden frei, die Städte verwalten sich selbst, in Berlin entsteht eine Universität. 1813 erhebt sich Preußen gegen Napoleon. Berlin wächst zur größten Stadt Deutschlands und wird 1871 Hauptstadt eines neuen Kaiserreichs.',
  lose:'Brandenburg bleibt ein Spielball der Großen. Schweden behält die Küste, Österreich behält Schlesien. Berlin bleibt eine kleine Residenz im märkischen Sand, und kein Kurfürst trägt je eine Krone.',
  feats:['Stehendes Heer','Edikt von Potsdam: Hugenotten aufnehmen','Vom Kurfürstentum zum Königreich','Neue Einheiten: Kürassiere, Dragoner, Grenadiere, Husaren, Feldkanonen'],
  own:{germanen:['semnonen','aestier','sugambrer'],nord:['rugier','svear','gautar'],boier:['boier','quaden','lugier','noricum','raetien'],polen:['veneter_w','kotiner','gutonen'],belger:['hermionen'],
   athen:['cherusker','chatten','hermunduren','langobarden_g','chauken','suebi','vindeliker','ubier'],
   arverner:['parisier','carnuten','kaleter','lexovier','armorika','osismer','piktonen','santonen','aquitanien','tolosa','narbo','massalia','allobroger','arverner','lemoviker','bituriger','haeduer','lingonen','sequaner','treverer']},
  peopleOf:{germanen:'brandenburg',nord:'schweden',boier:'habsburg',polen:'polen',belger:'kursachsen',athen:'reichsfuersten',arverner:'frankreich_nz'},
  armies:[{f:'germanen',p:'semnonen',hero:'Friedrich Wilhelm',u:[['cav','kuerass'],['cav','dragoner'],['spear'],['spear'],['missile','arkebus'],['art','feldkan']]},
   {f:'germanen',p:'aestier',gen:'Konrad von Burgsdorff',u:[['cav','dragoner'],['spear'],['missile']]},
   {f:'nord',p:'rugier',gen:'Johan Banér',u:[['spear'],['spear'],['missile','arkebus'],['sword','landsk'],['cav','kuerass'],['art','feldkan']]},
   {f:'boier',p:'boier',gen:'Ottavio Piccolomini',u:[['spear'],['spear'],['missile','arkebus'],['cav','kuerass'],['cav','kuerass'],['art']]},
   {f:'polen',p:'veneter_w',u:[['cav','husar'],['cav','husar'],['spear'],['missile']]},
   {f:'belger',p:'hermionen',gen:'Johann Georg I.',u:[['spear'],['missile'],['cav']]}],
  allies:[['germanen','boier']],wars:[['nord','germanen']],cap:'semnonen',startGold:500,
  reveal:['germ_west','germ_ost','weichsel','skandinavien','pannonien','gallien_nord'],
  names:{semnonen:['Kurmark','Berlin'],aestier:['Herzogtum Preußen','Königsberg'],sugambrer:['Kleve und Mark','Kleve'],rugier:['Pommern','Stettin'],lugier:['Schlesien','Breslau'],hermionen:['Kursachsen','Dresden'],
   boier:['Böhmen','Prag'],quaden:['Mähren','Brünn'],noricum:['Österreich','Wien'],gutonen:['Westpreußen','Danzig'],hermunduren:['Thüringen','Jena'],cherusker:['Hannover','Hannover'],chatten:['Hessen','Kassel']},
  chapter:{t:'Berlin: Vom Kurfürstentum zum Königreich',txt:'Berlin und Cölln sind zwei kleine Städte an der Spree. Der Krieg hat die Hälfte der Menschen in der Mark getötet oder vertrieben, in den Gassen wohnen nur noch wenige tausend. Der junge Kurfürst hat in Holland studiert. Dort hat er gesehen, wie man Kanäle baut, Handel treibt und Steuern eintreibt. Das alles will er nach Brandenburg bringen.',steps:[
   {t:'Akt I · Ein verwüstetes Land',txt:'Schwedische Truppen stehen in der Mark und verlangen Quartier und Geld. Die Kaiserlichen tun es ihnen gleich. Brandenburg hat kaum eigene Soldaten, und die wenigen gehorchen eher dem Kaiser als dem Kurfürsten. Friedrich Wilhelm muss wählen: verhandeln oder rüsten.',g:{cond:'choice',flag:'krieg',txt:'Über Krieg und Frieden entscheiden.'},rew:{gold:0},choice:[
     {l:'Waffenstillstand mit Schweden',d:'Frieden mit Schweden, Ordnung +1 und Wachstum +0,3 % für 20 Runden.',act:'ber_frieden'},{l:'Ein eigenes Heer werben (300 Gold)',d:'Drei neue Einheiten, Angriff +5 % für 30 Runden.',act:'ber_heer'}]},
   {t:'Akt I · Das stehende Heer',txt:'Im Jahr 1648 endet der große Krieg mit dem Westfälischen Frieden. Brandenburg bekommt Hinterpommern, Minden und Halberstadt, später auch Magdeburg. Doch Stettin und die Odermündung bleiben schwedisch. Der Kurfürst zieht daraus eine Lehre: Wer kein eigenes Heer hat, über den entscheiden andere. Er schafft ein stehendes Heer, das auch im Frieden unter Waffen bleibt. Baue in der Kurmark eine große Kaserne.',vo:'Im Jahr 1648 endet der große Krieg mit dem Westfälischen Frieden. Brandenburg bekommt Hinterpommern, Minden und Halberstadt, später auch Magdeburg. Doch Stettin und die Odermündung bleiben schwedisch. Der Kurfürst zieht daraus eine Lehre: Wer kein eigenes Heer hat, über den entscheiden andere. Er schafft ein stehendes Heer, das auch im Frieden unter Waffen bleibt.',g:{build:['barracks',2,'semnonen']},rew:{atk:0.05,gold:200}},
   {t:'Akt II · Fehrbellin',txt:'Im Winter 1674 fallen die Schweden in die Mark ein, während der Kurfürst mit seinem Heer am Rhein steht. In Eilmärschen kehrt er zurück. Im Juni 1675 stellt er die Schweden bei Fehrbellin, fast nur mit seiner Reiterei. Sie fliehen. Von diesem Tag an nennt man ihn den Großen Kurfürsten. Gewinne zwei Schlachten.',vo:'Im Winter 1674 fallen die Schweden in die Mark ein, während der Kurfürst mit seinem Heer am Rhein steht. In Eilmärschen kehrt er zurück. Im Juni 1675 stellt er die Schweden bei Fehrbellin, fast nur mit seiner Reiterei. Sie fliehen. Von diesem Tag an nennt man ihn den Großen Kurfürsten.',g:{wins:2},rew:{gold:400,atk:0.05},img:'battle_win'},
   {t:'Akt II · Das Edikt von Potsdam',txt:'In Frankreich hat König Ludwig XIV. den Protestanten den Schutz entzogen. Weit über hunderttausend Hugenotten fliehen, darunter Weber, Uhrmacher, Hutmacher und Ärzte. Im Oktober 1685 unterschreibt der Kurfürst in Potsdam ein Edikt: Die Glaubensflüchtlinge sind in Brandenburg willkommen. Sie bekommen Land, Steuerfreiheit und eigene Kirchen. Doch nicht jeder Berliner freut sich über die Fremden.',g:{cond:'choice',flag:'potsdam',txt:'Über das Edikt entscheiden.'},rew:{gold:0},choice:[
     {l:'Die Hugenotten aufnehmen',d:'Hauptstadt +10 % Bevölkerung und eine Manufaktur, Wachstum +0,5 % und Forschung +10 % für 30 Runden.',act:'ber_hug'},{l:'Die Tore geschlossen halten',d:'400 Gold, Ordnung +1 für 20 Runden.',act:'ber_zu'}]},
   {t:'Akt II · Die Königskrone',txt:'Friedrich, der Sohn des Großen Kurfürsten, will mehr sein als ein Kurfürst. Im Reich darf es neben dem Kaiser keinen König geben. Aber das Herzogtum Preußen liegt außerhalb des Reiches. Der Kaiser stimmt zu, denn er braucht Soldaten. Am 18. Januar 1701 setzt sich Friedrich in Königsberg selbst die Krone auf. Das Fest kostet Millionen Taler. Fülle die Schatzkammer für die Krönung.',vo:'Friedrich, der Sohn des Großen Kurfürsten, will mehr sein als ein Kurfürst. Im Reich darf es neben dem Kaiser keinen König geben. Aber das Herzogtum Preußen liegt außerhalb des Reiches. Der Kaiser stimmt zu, denn er braucht Soldaten. Am 18. Januar 1701 setzt sich Friedrich in Königsberg selbst die Krone auf. Das Fest kostet Millionen Taler.',g:{gold:1200},rew:{order:2},img:'hist_kaiser'},
   {t:'Akt III · Schlesien',txt:'Der Soldatenkönig Friedrich Wilhelm I. hat seinem Sohn ein Heer von achtzigtausend Mann und eine volle Kasse hinterlassen. Der Sohn heißt Friedrich und liebt eigentlich Flöte und Bücher. Doch im Dezember 1740, ein halbes Jahr nach seiner Thronbesteigung, marschiert er in Schlesien ein. Die junge Erzherzogin Maria Theresia wird ihm das nie verzeihen. Erobere Schlesien.',vo:'Der Soldatenkönig Friedrich Wilhelm I. hat seinem Sohn ein Heer von achtzigtausend Mann und eine volle Kasse hinterlassen. Der Sohn heißt Friedrich und liebt eigentlich Flöte und Bücher. Doch im Dezember 1740, ein halbes Jahr nach seiner Thronbesteigung, marschiert er in Schlesien ein. Die junge Erzherzogin Maria Theresia wird ihm das nie verzeihen.',g:{hold:['lugier']},rew:{gold:600,tax:0.1}},
   {t:'Akt III · Wasserwege',txt:'Die Mark hat schlechte Straßen, aber viel Wasser. Schon der Große Kurfürst ließ einen Kanal von der Spree zur Oder graben. Friedrich II. lässt weitere bauen: den Plauer Kanal zur Elbe und den Finowkanal zur Oder. Auf Lastkähnen kommen Holz, Getreide und Ziegel nach Berlin. Baue an der Spree ein großes Lagerhaus oder eine Treidelstation.',vo:'Die Mark hat schlechte Straßen, aber viel Wasser. Schon der Große Kurfürst ließ einen Kanal von der Spree zur Oder graben. Friedrich II. lässt weitere bauen: den Plauer Kanal zur Elbe und den Finowkanal zur Oder. Auf Lastkähnen kommen Holz, Getreide und Ziegel nach Berlin.',g:{cond:'bau',k:['lagerhaus','strasse'],lv:2,p:'semnonen',txt:'Lagerhaus II oder Straßenstation II in der Kurmark.'},rew:{tax:0.1,gold:300}},
   {t:'Akt IV · Der Philosoph von Sanssouci',txt:'Friedrich lässt sich bei Potsdam ein Sommerschloss bauen: Sanssouci, ohne Sorge. Abends sitzt er dort mit Gelehrten an der Tafel, eine Zeit lang auch mit Voltaire. Er schafft die Folter weitgehend ab und sagt, jeder solle nach seiner Façon selig werden. Den Bauern befiehlt er, Kartoffeln anzubauen. Stärke die Akademie in Berlin.',vo:'Friedrich lässt sich bei Potsdam ein Sommerschloss bauen: Sanssouci, ohne Sorge. Abends sitzt er dort mit Gelehrten an der Tafel, eine Zeit lang auch mit Voltaire. Er schafft die Folter weitgehend ab und sagt, jeder solle nach seiner Façon selig werden. Den Bauern befiehlt er, Kartoffeln anzubauen.',g:{build:['library',2,'semnonen']},rew:{rp:0.15,order:1},img:'ev_denker'},
   {t:'Akt IV · Jena und Auerstedt',txt:'Friedrich ist seit zwanzig Jahren tot, doch sein Heer exerziert noch immer wie zu seiner Zeit. Im Oktober 1806 wird es bei Jena und Auerstedt an einem einzigen Tag geschlagen. Zwei Wochen später reitet Napoleon durch das Brandenburger Tor und lässt die Quadriga nach Paris bringen. In der wirklichen Geschichte fiel Berlin ohne Kampf. Halte Berlin acht Runden lang.',vo:'Friedrich ist seit zwanzig Jahren tot, doch sein Heer exerziert noch immer wie zu seiner Zeit. Im Oktober 1806 wird es bei Jena und Auerstedt an einem einzigen Tag geschlagen. Zwei Wochen später reitet Napoleon durch das Brandenburger Tor und lässt die Quadriga nach Paris bringen. In der wirklichen Geschichte fiel Berlin ohne Kampf.',g:{cond:'holdfor',ids:['semnonen'],n:8,k:'berlin',txt:'Berlin 8 Runden halten.'},rew:{gold:0},img:'battle_lose'}],
   end:{t:'Die Reformen',txt:'Ob Berlin fällt oder standhält: Der alte Staat hat sich überlebt. Kluge Köpfe wollen Preußen von Grund auf erneuern. Was soll zuerst kommen?',opts:[
     {l:'Die Bauernbefreiung',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Heeresreform',d:'Angriff +12 % für 40 Runden',fx:{atk:0.12}},{l:'Die Universität',d:'Forschung +20 % für 40 Runden',fx:{rp:0.2}}]}},
  hooks:{
   2:f=>{try{declareWar('nord',f,true);}catch(e){}const r=PI.rugier;if(r!=null&&S.prov[r].owner==='nord')scenArmy('nord',r,[['spear'],['spear'],['missile','arkebus'],['cav','kuerass'],['cav','dragoner'],['art','feldkan']],'Wolmar von Wrangel');addLog('Die Schweden fallen in die Mark ein.',true,'bad');},
   5:f=>{try{S.fac[f].people='preussen';applyPeople(f);}catch(e){}addLog('Brandenburg ist jetzt das Königreich Preußen.',true,'good');
     const c=capitalOf(f);if(c!=null)scenArmy(f,c,[['sword','grenad'],['sword','grenad'],['cav','kuerass'],['cav','husar'],['art','feldkan']],'Kurt Christoph von Schwerin');
     try{declareWar(f,'boier',true);}catch(e){}addLog('Krieg um Schlesien.',true,'bad');},
   8:f=>{try{S.fac.arverner.people='frankreich_kaiser';applyPeople('arverner');}catch(e){}
     for(const id of ['chatten','hermunduren']){const i=PI[id];if(i!=null&&S.prov[i].owner!==f)S.prov[i][OWN()]='arverner';}try{refreshOwnership();}catch(e){}
     try{declareWar('arverner',f,true);}catch(e){}const j=PI.hermunduren;if(j!=null&&S.prov[j].owner==='arverner')scenArmy('arverner',j,[['sword','grenad'],['sword','grenad'],['spear'],['spear'],['spear'],['missile'],['cav','kuerass'],['cav','husar'],['art','feldkan'],['art','feldkan']],'Napoleon Bonaparte');
     addLog('Napoleon marschiert durch Thüringen auf Berlin.',true,'bad');}},
  gold:f=>S.scen.flags.hug&&PI.lugier!=null&&S.prov[PI.lugier].owner===f&&S.turn-S.scen.t0<=70}
});
// Vermächtnisse (Bronze: Feldherr · Silber: + Reliquie · Gold: + Leibgarde) – SC_LEG ist ab Zeile 4241 deklariert
Object.assign(SC_LEG,{
  nuernberg:{h:'Willibald Pirckheimer',cul:['germanisch'],tr:['sparsam','ingenieur'],r:{n:'Behaims Erdapfel',d:'Forschung +6 %',k:'rp',v:0.06}},
  berlin:{h:'Friedrich der Große',cul:['germanisch','slawisch'],tr:['taktiker','ausbilder'],r:{n:'Edikt von Potsdam',d:'Bevölkerungswachstum +0,3 %',k:'grow',v:0.003}}});
// ---------- Neue Geschichten Asien und Amerika, Welle 1: Oda Nobunaga, Dschingis Khan, Dreibund, Atahualpa ----------
// Freischaltung: req:[…] (alle genannten Geschichten gewonnen) – allgemein für Bonus-Geschichten, z. B. Atahualpa nach Pachacútec, später Kublai nach Dschingis Khan.
// Stimmen: Sammeldateien audio/x_asien.json und audio/x_amerika.json (Zuordnung in X_BUNDLE), Standbilder img/in_as.json und img/in_am.json (IN_MAP).
// Fehlen die Dateien noch, liest die Gerätestimme und es erscheinen die Platzhalterbilder.
Object.assign(PEOPLE,{
  imagawa:{name:'Imagawa',color:'#6a4a8a',prefix:'Sonae',desc:'Herren von Suruga und Tōtōmi, Verwandte der Shōgune.',next:[]},
  asakura:{name:'Asakura und Azai',color:'#3a6a6a',prefix:'Sonae',desc:'Die Herren von Echizen und ihre Verbündeten am Biwa-See.',next:[]},
  miyoshi:{name:'Miyoshi',color:'#8a3a3a',prefix:'Sonae',desc:'Das Haus, das Kyōto und den Shōgun beherrscht.',next:[]},
  takeda:{name:'Takeda',color:'#a82a2a',prefix:'Sonae',desc:'Die Herren von Kai mit der berühmtesten Reiterei Japans.',next:[]},
  chosokabe:{name:'Chōsokabe',color:'#5a7a3a',prefix:'Sonae',desc:'Die aufstrebenden Herren von Tosa auf Shikoku.',next:[]},
  kereit:{name:'Kereit',color:'#4a6a8a',prefix:'Tumen',desc:'Das mächtigste Volk der mittleren Steppe am Orchon, regiert vom Ong Khan.',next:[]},
  merkit:{name:'Merkiten',color:'#6a5a3a',prefix:'Tumen',desc:'Jäger und Hirten an der Selenge im Norden.',next:[]},
  tataren:{name:'Tataren',color:'#8a6a2a',prefix:'Tumen',desc:'Reiche Hirten am Hulun-See, Verbündete der Jin.',next:[]},
  naiman:{name:'Naiman',color:'#5a5a7a',prefix:'Tumen',desc:'Ein Volk am Altai mit Schreibern und Kirchen der östlichen Christen.',next:[]},
  ongud:{name:'Önggüt',color:'#9a8a5a',prefix:'Tumen',desc:'Wächter an der Großen Mauer im Dienst der Jin.',next:[]},
  jin_j:{name:'Jin-Dynastie',color:'#c8a03a',prefix:'Mingghan',desc:'Die Dschurdschen-Kaiser in Zhongdu herrschen über Nordchina.',next:[]},
  mixteken:{name:'Mixteken und Zapoteken',color:'#8a5a2a',prefix:'Heer',desc:'Stadtstaaten in den Bergen von Oaxaca mit berühmten Goldschmieden.',next:[]}, // REL-AM
  totonaken:{name:'Totonaken',color:'#3a8a5a',prefix:'Heer',desc:'Städte an der Golfküste mit Baumwolle und Vanille.',next:[]}, // REL-AM
  kiche:{name:'Kʼicheʼ und Soconusco',color:'#2a7a7a',prefix:'Heer',desc:'Maya-Königreiche im Hochland und die Kakaoküste am Pazifik.',next:[]}, // REL-AM
  inka_n:{name:'Atahualpas Inka',color:'#b8862b',prefix:'Heer',desc:'Das Nordheer des Inka-Reiches mit seinem Lager in Quito.',next:[]}, // REL-AM
  huascar:{name:'Huáscars Cusco',color:'#a83a2a',prefix:'Heer',desc:'Der Hof von Cusco unter dem Sapa Inka Huáscar.',next:[]}}); // REL-AM
['inkakeule','inkaschl','orejon'].forEach(k=>{const V=VARIANTS[k];if(V&&V.pp)V.pp.push('inka_n','huascar');});
['jaguar','atlatl'].forEach(k=>{const V=VARIANTS[k];if(V&&V.pp)V.pp.push('mixteken','totonaken');});
Object.assign(SC_LEG,{
  nobunaga:{h:'Oda Nobunaga',cul:['japanisch'],tr:['taktiker','ungestuem'],r:{n:'Siegel Tenka fubu',d:'Angriff aller Heere +4 %',k:'atk',v:0.04}},
  temujin:{h:'Dschingis Khan',cul:['steppe'],tr:['reiter','sieggewohnt'],r:{n:'Weiße Standarte',d:'Angriff aller Heere +4 %',k:'atk',v:0.04}},
  dreibund:{h:'Tlacaelel',cul:['indigen'],tr:['baumeister','richter'],r:{n:'Tributlisten',d:'Steuern +5 %',k:'tax',v:0.05}},
  atahualpa:{h:'Atahualpa',cul:['indigen'],tr:['schnell','tapfer'],r:{n:'Die rote Quaste',d:'Ordnung +0,5',k:'order',v:0.5}}});
// Geschichten-Regeln (z. B. noJpUnify: keine automatische Reichseinigung Japans und kein Shōgun-Angebot während der Geschichte)
function scenRule(k){try{return!!(S&&S.scen&&!S.scen.over&&SCEN[S.scen.id]&&SCEN[S.scen.id].rules&&SCEN[S.scen.id].rules[k]);}catch(e){return false;}}
// v216: Regel noSubmit:{volk:'Schrittname'} – das Volk lässt sich bis zu diesem Schritt weder unterwerfen noch zu Tribut zwingen. Regel holdConquest – Eroberungen des Spielers halten besser (Garnison 60 %, Unruhe 2, kein Abfall bei eigenem Heer, Hauptstadtfall macht kriegsmüde).
function scenNoSubmit(f){try{if(!S||!S.scen||S.scen.over)return false;const D=SCEN[S.scen.id],ns=D.rules&&D.rules.noSubmit,t=ns&&ns[f];if(!t)return false;const idx=D.chapter.steps.findIndex(x=>x.t.indexOf(t)>=0);if(idx<0)return false;const s=S.story&&S.story[S.player];return!(s&&(s.done||s.end||s.i>idx));/* v218: gesperrt, solange der Schritt Wedmore läuft (Alfred-Phase); militärisch öffnet wikOpen */}catch(e){return false;}}
function holdConq(f){return f===S.player&&scenRule('holdConquest');}
// Fällt die Hauptstadt eines KI-Reiches an den Spieler: Kriegsmüdigkeit, damit Frieden wahrscheinlicher wird (ab 60 bietet die KI eher Frieden an)
function holdCapFall(f,prev,wasCap,ti){try{if(wasCap&&holdConq(f)&&prev&&prev!=='frei'&&prev!==f&&!isHumanP(prev))wwAdd(prev,Math.max(0,60-wwOf(prev)));}catch(e){}try{wikMarOffer(f,prev,wasCap,ti);}catch(e){console.warn('Marionette',e);}}
/* ===== v217 (W5): Wikinger Phase A „Raubzeit“ und Phase B „Das Große Heer“ =====
   Regeln im Szenario (SCEN.wikinger.rules): raubzeit {vol:[englische Reiche], bis:Schritt} · marionette {vol, ab:Schritt} · winterlager.
   Alles gilt nur, solange die Geschichte läuft (scenRule/scenRuleV); Endlosspiel und andere Geschichten bleiben unverändert. */
// Bildwahl: der erste Schlüssel, zu dem ein Bild vorhanden ist, gewinnt.
// TODO Job 42: Die neuen Bilder vk_u_winterlager, vk_u_marionette, vk_u_pferde, vk_u_thronstreit, vk_u_ivar kommen vom PC (Auftrag 42).
// Danach nur den Schlüssel in IMGLIB eintragen, hier ist nichts mehr zu tauschen; die Rückfallbilder dahinter bleiben als Sicherheit.
const WIK_IMG={lager:['vk_u_winterlager','vk_kap_landnahme'],marionette:['vk_u_marionette','vk_kap_jorvik'],pferde:['vk_u_pferde','vk_kap_danegeld'],thronstreit:['vk_u_thronstreit','vk_kap_thronstreit'],ivar:['vk_u_ivar','vk_kap_raubzeit']};
function wikImg(k){const L=WIK_IMG[k]||[];for(const x of L){try{if(heroImg(x,0,false))return x;}catch(e){}}return L[L.length-1]||'ev_thron';}
function scenRuleV(k){try{return S&&S.scen&&!S.scen.over&&SCEN[S.scen.id]&&SCEN[S.scen.id].rules?SCEN[S.scen.id].rules[k]:null;}catch(e){return null;}}
// Aktueller Schritt der Geschichte des Spielers (99 = alle Schritte erfüllt oder Kapitel beendet)
function scenStepI(){try{const s=S.story&&S.story[S.player];return!s?0:(s.done||s.end)?99:s.i;}catch(e){return 0;}}
const WIK_TXT_RAUB='Ihr seid ein Raubzug, kein Heer. Erobern könnt ihr erst, wenn das Thing das Große Heer beschließt.';
const WIK_TXT_WESSEX='Wessex ist noch zu stark. Erst Alfred stellt sich zur Schlacht.';
// Grund, warum das Heer a die Provinz ti nicht erobern/belagern darf (sonst null). sieg=true: auch ein Raubzug-Heer ist gesperrt (Belagern schaltet den Raubzug aus). land=true: Landung (friedliches Anlanden in freundlichem oder neutralem Land bleibt erlaubt).
function wikRaidLock(a,ti,sieg,land){try{const R=scenRuleV('raubzeit');if(!R||!a||a.f!==S.player)return null;const o=S.prov[ti].owner;if(!R.vol.includes(o))return null;
  const pact=raidPact(a.f,o);if(a.rz&&!sieg&&!pact)return null;if(!sieg&&(land?walkOk(a.f,ti):passOk(a.f,ti)))return null;
  if(scenStepI()<R.bis)return a.rz&&pact&&!sieg?'Das Danegeld ist bezahlt: Gegen dieses Reich ruht euer Raubzug, solange der Vertrag gilt.':WIK_TXT_RAUB;
  if(scenNoSubmit(o)&&!wikOpen(o))return a.rz&&pact&&!sieg?'Das Danegeld ist bezahlt: Gegen dieses Reich ruht euer Raubzug, solange der Vertrag gilt.':WIK_TXT_WESSEX;
}catch(e){}return null;}
// Rückfrage statt Angriff: Raubzug einschalten (wenn möglich) oder abbrechen. go() führt den Angriff aus, sobald der Raubzug läuft.
function wikLockModal(a,ti,go,land){const why=wikRaidLock(a,ti,false,land)||WIK_TXT_RAUB,c=canRaub(a),can=!a.rz&&c.ok,nm=PROV_DEF[ti].name;
  showModal(`${heroOr(wikImg('ivar'),'ev_thron',S.turn)}<h2>Nur ein Raubzug</h2><p class="sub">${esc(a.name)} vor ${esc(nm)}</p><p>${esc(why)}</p>
    <div class="list" style="margin-top:12px"><button class="rcard evopt" data-wk="raub"${can?'':' disabled'}><b>Raubzug einschalten und angreifen</b><small>${can?'Das Heer plündert die Provinz, zieht weiter und besetzt nichts.':a.rz?'Der Raubzug läuft schon.':'Geht gerade nicht: '+esc(c.why)+'.'}</small></button>
    <button class="rcard evopt" data-wk="no"><b>Abbrechen</b><small>Das Heer bleibt, wo es ist.</small></button></div>`,[]);
  document.querySelectorAll('#dialog [data-wk]').forEach(b=>b.onclick=()=>{if(b.disabled)return;closeModal();if(b.dataset.wk==='raub'){setRaub(a,true);if(a.rz){AUDIO.sfx('horn');toast('Raubzug begonnen');go();}else toast('Der Raubzug geht gerade nicht.');}else{AUDIO.sfx('click');refresh();}});}
function wikSiegeNote(a,pi){const lk=a&&a.rz?wikRaidLock(a,pi,true):null;return lk?`<p class="note" style="margin:0 0 6px">Belagern geht nicht: ${esc(lk)}</p>`:'';}

/* ---- Phase B: Beginn von Schritt 3 „Das Große Heer“ ---- */
function wikGrossesHeer(f){
  const home=capitalOf(f)??PI.viken,C=[['sword','husk'],['sword','husk'],['sword','husk'],['sword','berserker'],['spear','bondi'],['spear','bondi'],['missile'],['missile']];
  // Robuste Variante: Heer und Flotte entstehen nicht im Feindesland, sondern als Flotte auf See vor der Küste East Anglias (Heer an Bord, Herkunft Heimathafen). Landen wie jedes Heer an Bord.
  const a=scenArmy(f,home,C,'Ivar Ragnarsson');a.name='Ivar und Halfdan';a.wik=1;
  const hp=fleetSeaPos(PI.icener),fl={id:S.nextId++,f,p:home,x:hp.x,z:hp.z,n:3,hp:100,mp:0,mpv2:1,e:ep(),cargo:[],name:'Flotte des Großen Heeres'};fleetInit(fl);
  let front=landTargets(fl).includes(PI.icener);
  if(!front){const h2=fleetSeaPos(home);fl.x=h2.x;fl.z=h2.z;fleetInit(fl);}
  fl.mp=fleetRange(fl);S.fleets=S.fleets||[];S.fleets.push(fl);a.boat=fl.id;a.embP=home;fl.cargo.push(a.id);a.goal=null;a.pos=null;
  addLog(front?'Ivar und Halfdan, die Söhne Ragnars, kommen mit dem Großen Heer: acht Einheiten auf drei Langschiffen, vor der Küste von East Anglia. Tippe die Flotte an und lande.':'Ivar und Halfdan sammeln das Große Heer in der Heimat. Segle mit der Flotte nach England.',true,'good');
  wikThronstreit();
  const s=stState(f);if(s){s.q=s.q||[];s.q.push({k:'wik',id:'ivar'},{k:'wik',id:'pferde'},{k:'wik',id:'thron'});}
}
// Zwei Könige in Eoforwic: alle Heere Northumbrias verlieren die Hälfte ihrer Männer (jede Einheit mindestens 1)
function wikThronstreit(){let n=0,m0=0,m1=0;for(const a of S.armies){if(a.f!=='briten'||!a.units.length)continue;n++;for(const u of a.units){m0+=u.men;u.men=Math.max(1,Math.round(u.men*0.5));m1+=u.men;}}
  S.scen&&S.scen.flags&&(S.scen.flags.thronstreit=1);
  addLog(n?`Zwei Könige in Eoforwic: Osberht und Ælla streiten um den Thron. Northumbria verliert die Hälfte seiner Krieger (${n} ${n===1?'Heer':'Heere'}, ${m0-m1} Männer).`:'Zwei Könige in Eoforwic: Osberht und Ælla streiten um den Thron. Northumbria hat kein Heer mehr, das es verlieren könnte.',true,'good');return{n,lost:m0-m1};}
function wikPferdeGold(){return Math.round(200*(EPOCH_COST[ep()]||1));}
function wikPferde(ja){const f=S.player;if(!alive('vijaya'))return null;
  if(ja){const d=dip(f,'vijaya');if(d.st==='war')makePeace(f,'vijaya');d.truce=Math.max(d.truce||0,10);d.acc=S.turn+10;
    let a=S.armies.find(x=>x.wik&&x.f===f);let add=[newUnit(f,'cav'),newUnit(f,'cav')];
    if(a){const room=Math.max(0,armyMax(f)-a.units.length);a.units.push(...add.splice(0,room));}
    if(add.length){const c=capitalOf(f);const b=scenArmy(f,c,[],null);b.units=add;b.mp=maxMP(b);}
    addLog('East Anglia gibt Pferde und ein Winterquartier. Das Große Heer reitet: 2 Reiter-Einheiten, 10 Runden Waffenstillstand, freier Durchzug durch East Anglia.',true,'good');return'2 Reiter fürs Große Heer · Waffenstillstand mit East Anglia';}
  const g=wikPferdeGold();try{if(!atWar(f,'vijaya'))declareWar(f,'vijaya');}catch(e){console.warn(e);}S.fac[f].gold+=g;if(S.scen&&S.scen.flags)S.scen.flags.beute=(S.scen.flags.beute||0)+g;scenFame(f,10);
  addLog(`Das Große Heer lehnt ab und plündert East Anglia: ${g} Gold Beute. Der Krieg mit East Anglia beginnt.`,true,'good');return`+${g} Gold · Krieg mit East Anglia`;}
function wikEv(id){
  if(id==='ivar')return{E:{id:'wik_ivar',img:wikImg('ivar'),eb:'Akt II · Das Große Heer',title:()=>'Ivar und Halfdan',text:()=>'Die Söhne Ragnars sind gekommen, um Rache zu nehmen und zu bleiben. Du führst jetzt zwei Heere: dein Gefolge und das Große Heer „Ivar und Halfdan“ mit eigener Flotte. Ab jetzt zählt nicht mehr nur die Beute. Ihr dürft England erobern, außer Wessex: Dort steht noch Alfred.',opts:[{label:'Weiter',desc:()=>'Erobern ist erlaubt, nur Wessex bleibt Raubziel bis Wedmore.',fx:()=>null}]},ctx:{}};
  if(id==='pferde'){if(!alive('vijaya'))return null;return{E:{id:'wik_pferde',img:wikImg('pferde'),eb:'Akt II · Das Große Heer',title:()=>'East Anglia bietet Pferde',text:()=>'Das Große Heer überwintert in East Anglia. Der König fürchtet die Fremden und bietet Pferde und ein Winterquartier, wenn sein Land verschont bleibt. Ihr könnt auch alles nehmen, was ihr sehen könnt.',opts:[
    {label:'Pferde und Winterquartier annehmen',desc:()=>'2 Reiter fürs Große Heer, 10 Runden Waffenstillstand mit East Anglia, freier Durchzug durch sein Land.',fx:()=>wikPferde(true)},
    {label:'Ablehnen und plündern',desc:()=>`Krieg mit East Anglia, sofort ${wikPferdeGold()} Gold Beute.`,fx:()=>wikPferde(false)}]},ctx:{}};}
  if(id==='thron')return{E:{id:'wik_thron',img:wikImg('thronstreit'),eb:'Akt II · Das Große Heer',title:()=>'Zwei Könige in Eoforwic',text:()=>'In Eoforwic, das ihr Jórvík nennt, streiten Osberht und Ælla um den Thron Northumbrias. Das Reich ist gespalten, und beide Könige haben die Hälfte ihrer Krieger verloren, bevor ein Schwert der Nordmänner fiel. Jetzt ist die Zeit, zuzuschlagen.',opts:[{label:'Weiter',desc:()=>'Alle Heere Northumbrias haben die Hälfte ihrer Männer verloren.',fx:()=>null}]},ctx:{}};
  return wikEv6(id);}

/* ---- Marionettenkönig: Fällt die Hauptstadt von Northumbria, Mercia oder East Anglia (ab Schritt 3) ---- */
const WIK_KOENIG={briten:'Ecgberht',mogul:'Ceolwulf',vijaya:'ein gefügiger Thane'};
function wikMarOffer(f,prev,wasCap,ti){const R=scenRuleV('marionette');if(!R||!wasCap||f!==S.player||S.mp||!prev||!R.vol.includes(prev)||scenStepI()<R.ab)return;
  (S.marQ=S.marQ||[]).push({prev,pi:ti});}
function wikMarShow(){const q=S.marQ.shift();if(!q)return false;const f=S.player,prev=q.prev,pi=q.pi,N=FACTIONS[prev].name,n=provsOf(prev).length,kn=WIK_KOENIG[prev]||'ein Marionettenkönig',city=PROV_DEF[pi].city||PROV_DEF[pi].name;
  const can=n>0&&owner0(prev)&&!lordOf(prev);
  showModal(`${heroOr(wikImg('marionette'),'ev_conq',S.turn+'_'+pi)}<p class="eyebrow" style="margin:0 0 6px">Eroberung</p><h2>${esc(city)} ist gefallen</h2><p class="sub">${esc(N)} · ${fmtYear(S.year)}</p>
    <p>Die Hauptstadt von ${esc(N)} gehört dir. Du kannst ${esc(kn)} als Marionettenkönig einsetzen: Er herrscht in deinem Namen, zahlt Tribut, und die Schwerter ruhen. Oder du herrschst selbst und führst den Krieg weiter.</p>
    <div class="list" style="margin-top:12px"><button class="rcard evopt" data-wk="mar"${can?'':' disabled'}><b>Marionettenkönig einsetzen</b><small>${can?`${esc(N)} wird dein Vasall: Frieden, Tribut wie üblich. ${esc(city)} bleibt bei dir.`:n?'Geht gerade nicht.':`Von ${esc(N)} ist keine Provinz übrig. Niemand bleibt, den man auf den Thron setzen könnte.`}</small></button>
    <button class="rcard evopt" data-wk="self"><b>Selbst herrschen</b><small>Der Krieg geht weiter wie bisher. Die Provinzen bleiben dein, solange du sie hältst.</small></button></div>`,[]);noX();
  document.querySelectorAll('#dialog [data-wk]').forEach(b=>b.onclick=()=>{if(b.disabled)return;closeModal();wikMarDo(prev,b.dataset.wk==='mar');AUDIO.sfx(b.dataset.wk==='mar'?'horn':'click');try{refreshOwnership();}catch(e){}refresh();setTimeout(showConquest,50);});return true;}
const owner0=f=>!!(S.fac[f]&&S.fac[f].alive!==false);
function wikMarDo(prev,mar){const f=S.player,N=FACTIONS[prev].name;
  if(!mar||!provsOf(prev).length){addLog(`${N}: Du herrschst selbst. Der Krieg geht weiter.`,true,'info');return false;}
  try{makePeace(f,prev);}catch(e){}makeVassal(f,prev);const d=dip(f,prev);d.truce=Math.max(d.truce||0,10);
  if(S.scen&&S.scen.flags)(S.scen.flags.marionetten=S.scen.flags.marionetten||[]).push(prev);scenFame(f,8);
  addLog(`${WIK_KOENIG[prev]||'Ein Marionettenkönig'} sitzt nun auf dem Thron von ${N}: Das Reich ist dein Vasall, es herrscht Frieden und es zahlt Tribut.`,true,'good');return true;}

/* ---- Winterlager (ab Schritt 1, höchstens 2, nur in der Fremde) ---- */
const lagerCost=()=>Math.round(60*(EPOCH_COST[ep()]||1));
function lagerOn(pi){const P=S&&S.prov&&S.prov[pi];if(!P||P.lager==null)return false;if(P.owner===S.player)return true;delete P.lager;return false;}
function lagerList(){const o=[];if(S&&S.prov)S.prov.forEach((P,i)=>{if(P.lager!=null&&lagerOn(i))o.push(i);});return o;}
function lagerWhy(a){if(!a||a.f!==S.player)return'Kein Heer';const P=S.prov[a.p];
  if(a.boat)return'An Bord eines Schiffes gibt es kein Lager.';
  if(hnOn()&&!hnLagerShow(a))return'Hannibal schlägt sein Winterlager in Capua (Kampanien) auf, im Akt „Capua“.';
  if(P.owner!==S.player)return'Ein Lager steht nur in eigenem Land.';
  if(PROV_DEF[a.p].reg==='skandinavien')return'Daheim braucht ihr kein Lager. Es gilt für die Fremde.';
  if(lagerOn(a.p))return'Hier steht schon ein Lager.';
  if(lagerList().length>=2)return'Höchstens 2 Lager gleichzeitig.';
  if(S.fac[S.player].gold<lagerCost())return`Zu wenig Gold (${lagerCost()} nötig).`;
  return null;}
function setLager(a){const w=lagerWhy(a);if(w)return{ok:false,why:w};const P=S.prov[a.p];S.fac[S.player].gold-=lagerCost();P.lager=S.turn;P.gar=Math.max(P.gar,Math.ceil(garMax(a.p)*0.8));
  addLog(`Winterlager in ${PROV_DEF[a.p].name} aufgeschlagen. Garnison und Abwehr steigen, die Unruhe legt sich schneller.`,true,'good');return{ok:true};}
function lagerHtml(a){if((!scenRule('winterlager')||scenStepI()<1||a.f!==S.player)&&!hnLagerShow(a))return'';const P=S.prov[a.p];
  if(lagerOn(a.p))return`<p class="note" style="margin:0 0 10px">⛺ Winterlager seit Runde ${P.lager}: Garnison mindestens 80 %, Abwehr ×2, Unruhe sinkt doppelt so schnell, Heere rundum sind versorgt.</p>`;
  const w=lagerWhy(a);
  return`<div class="list" style="margin:0 0 4px"><button class="btn block" data-act="lager" data-id="${a.id}"${w?' disabled':''}><span style="display:block">⛺ Winterlager aufschlagen · ${lagerCost()} Gold<small style="display:block">${w?esc(w):'Garnison mindestens 80 %, Abwehr ×2, weniger Unruhe, Heere rundum sind versorgt. Höchstens 2 Lager.'}</small></span></button></div>`;}
function askLager(a){const w=lagerWhy(a);if(w){toast(w);return;}
  showModal(`${heroOr(wikImg('lager'),'ev_thron',S.turn)}<h2>Winterlager aufschlagen?</h2><p class="sub">${esc(a.name)} · ${esc(PROV_DEF[a.p].name)}</p><p>Das Heer baut ein befestigtes Lager, ${hnOn()?'wie Hannibal im Winter in Capua':'wie einst bei Repton'}. Solange die Provinz dir gehört, gilt: Garnison mindestens 80 % und jede Runde aufgefüllt, Abwehr gegen Angriffe ×2, Unruhe sinkt doppelt so schnell, Heere in der Nähe sind versorgt.</p><p class="note">Kostet ${lagerCost()} Gold. Höchstens 2 Lager gleichzeitig, jetzt ${lagerList().length}.</p>`,
    [{label:'Abbrechen'},{label:`Aufschlagen · ${lagerCost()} Gold`,cls:'primary',fn:()=>{const r=setLager(a);if(r.ok){AUDIO.sfx('build');toast('Winterlager steht');}else toast(r.why);refreshOwnership();refresh();}}]);}
function lagerRound(){if(!S||!S.prov)return;S.prov.forEach((P,i)=>{if(P.lager==null)return;if(P.owner!==S.player){delete P.lager;addLog(`Das Winterlager in ${PROV_DEF[i].name} ist verloren.`,true,'bad');return;}
  const m=Math.ceil(garMax(i)*0.8);if(P.gar<m)P.gar=m;});}
// Versorgung: Ein Heer bis zu drei Provinzen von einem Lager entfernt gilt als versorgt
function lagerReach(a){if(a.f!==S.player||!lagerList().length)return false;const seen=new Set([a.p]);let q=[a.p];for(let d=0;d<=3&&q.length;d++){const nx=[];for(const c of q){if(lagerOn(c))return true;for(const n of ADJ[c])if(!seen.has(n)){seen.add(n);nx.push(n);}}q=nx;}return false;}
