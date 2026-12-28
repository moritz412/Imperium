/* ===================== Geschichten Amerika und Afrika: Tzitzipandácuare, Amanirenas, Askia Muhammad (Schalter GESCH_AAM) ===================== */
const GESCH_AAM=true;
if(GESCH_AAM){
Object.assign(PEOPLE,{kusch:{name:'Kusch',color:'#8a3a22',prefix:'Heer',desc:'Das Königreich am mittleren Nil mit der Hauptstadt Meroe.',next:[]},
  sonni:{name:'Sonni Baru',color:'#6a4a2a',prefix:'Heer',desc:'Die Anhänger des Hauses Sonni.',next:[]},
  mossi_r:{name:'Mossi-Reiche',color:'#7a2a2a',prefix:'Heer',desc:'Reiterreiche südlich des Niger-Bogens.',next:[]},
  hausa_s:{name:'Hausa-Städte',color:'#2a6a5a',prefix:'Heer',desc:'Ummauerte Handelsstädte zwischen Niger und Tschadsee.',next:[]}});
Object.assign(SC_LEG,{
  tzitzi:{h:'Tzitzipandácuare',cul:['indigen'],tr:['taktiker','standhaft'],r:{n:'Kupferäxte vom See',d:'Angriff aller Heere +3 %',k:'atk',v:0.03}},
  amanirenas:{h:'Amanirenas',cul:['afrikanisch','aegyptisch'],tr:['standhaft','tapfer'],r:{n:'Der Kopf unter der Schwelle',d:'Ordnung +0,5',k:'order',v:0.5}},
  askia:{h:'Askia Muhammad',cul:['afrikanisch','berber','arabisch'],tr:['richter','ausbilder'],r:{n:'Die geeichten Maße',d:'Steuern +5 %',k:'tax',v:0.05}}});
const aamSpawn=(f,id,u,gen)=>{const i=PI[id];if(i!=null)scenArmy(f,i,u,gen);try{refreshOwnership();}catch(e){}};
const aamWahl=(t,txt,frage,flag,a,b,img)=>({t,img,txt,vo:txt,g:{cond:'choice',flag:'k_'+flag,txt:frage},rew:{gold:0},choice:[a,b]});
Object.assign(SCEN,{
 tzitzi:{n:'Herren des Sees',sub:'Tzitzipandácuare und die Purépecha',ruler:'Tzitzipandácuare',ep:3,year:1454,ypt:0.4,slot:'tarasken',people:'tarasken',cul:'indigen',turns:64,img:'am_tribut',startGold:450,
  desc:'1454. Am See von Pátzcuaro teilen sich drei Städte die Herrschaft, die einst Tariácuri begründet hat. Tzitzipandácuare will sie unter einem Herrn vereinen. Jenseits der Berge im Osten wächst der Dreibund.',
  win:'Die Purépecha blieben, was kein anderes Volk in der Nachbarschaft der Mexica war: unbesiegt von ihnen. Ihre Grenzfesten hielten, ihre Schmiede gossen Kupfer und Bronze. Erst eine Generation nach dem Fall Tenochtitlans verloren sie ihre Selbstständigkeit an die Spanier. Ihre Sprache wird in Michoacán bis heute gesprochen.',
  lose:'Die Städte am See gehen wieder eigene Wege. Wer allein steht, zahlt bald Tribut an das Hochtal.',
  feats:['Die drei Städte am See','Kupfer und Bronze','Der Sieg bei Taximaroa'],
  own:{tarasken:['michoacan'],azteken:['tenochtitlan'],samniten:['oaxaca'],tarent:['veracruz']},free:['zacatecas'],
  peopleOf:{tarasken:'tarasken',azteken:'azteken',samniten:'mixteken',tarent:'totonaken'},
  armies:[{f:'tarasken',p:'michoacan',hero:'Tzitzipandácuare',u:[['missile','tarbog'],['missile','tarbog'],['spear'],['spear'],['sword','jaguar'],['sword']]},
   {f:'tarasken',p:'michoacan',gen:'Zuangua',u:[['missile','tarbog'],['spear'],['sword']]},
   {f:'azteken',p:'tenochtitlan',gen:'Moctezuma Ilhuicamina',u:[['sword','jaguar'],['spear'],['spear'],['missile']]},
   {f:'samniten',p:'oaxaca',u:[['spear'],['missile']]},{f:'tarent',p:'veracruz',u:[['spear'],['missile']]}],
  allies:[],wars:[],cap:'michoacan',
  reveal:['neuspanien'],
  names:{michoacan:['Michoacán','Tzintzuntzan'],zacatecas:['Chichimekenland','Zacatecas'],tenochtitlan:['Anáhuac','Tenochtitlan']},
  chapter:{t:'Herren des Sees: Tzitzipandácuare und die Purépecha',img:'am_tribut',txt:'Am See von Pátzcuaro, um 1454. Die Alten erzählen von Tariácuri, der aus Jägern und Fischern ein Herrscherhaus machte und die Macht auf drei Städte verteilte: Pátzcuaro, Ihuatzio und Tzintzuntzan. Jetzt regiert in Tzintzuntzan sein Nachfahr Tzitzipandácuare. Er ist der Irecha, und er will, dass es nur einen Irecha gibt.',steps:[
   {t:'Akt I · Das Feuer des Curicaueri',txt:'Curicaueri, der Gott des Feuers, hat den Vorfahren das Land versprochen. Solange sein Holz brennt, gehört es ihnen. Errichte in Tzintzuntzan die großen Plattformen, die Yácatas: Baue den Tempel auf Stufe II.',g:{cond:'bau',k:['temple'],lv:2,p:'michoacan',txt:'Tempel II in Tzintzuntzan.'},rew:{gold:200,order:1}},
   aamWahl('Akt I · Drei Städte, ein Herr','Die Herren von Pátzcuaro und Ihuatzio sind Verwandte. Sie erinnern daran, dass Tariácuri die Macht geteilt hat. Tzitzipandácuare kann Tribut und Heeresfolge in Tzintzuntzan bündeln oder den Vettern ihre Würde lassen.','Über die drei Städte entscheiden.','tz_sitz',
     {l:'Alles nach Tzintzuntzan',d:'Steuern +12 % für 40 Runden, Ordnung −1 für 10 Runden',act:'tz_sitz'},{l:'Den Vettern ihre Würde lassen',d:'Ordnung +2 für 30 Runden',act:'tz_rat'}),
   {t:'Akt II · Der Norden',txt:'Nördlich des Sees beginnt das Land der Jäger, die die Nahua Chichimeken nennen. Auch die Vorfahren der Herren vom See rühmen sich dieser Herkunft. Wer die Wege dort hält, sichert Obsidian, Häute und Krieger. Nimm Zacatecas.',g:{hold:['zacatecas']},rew:{gold:300}},
   {t:'Akt II · Kupfer und Bronze',txt:'Die Schmiede vom See gießen Kupfer und Bronze zu Äxten, Nadeln, Zangen und Schellen, wie es kaum ein anderes Volk in Mittelamerika versteht. Gib dem Handwerk einen Ort: Baue in Tzintzuntzan einen Markt oder ein Lagerhaus auf Stufe II.',g:{cond:'bau',k:['market','lagerhaus'],lv:2,p:'michoacan',txt:'Markt oder Lagerhaus II in Tzintzuntzan.'},rew:{gold:250,tax:0.05}},
   {t:'Akt III · Die Grenze im Osten',txt:'Kaufleute berichten, dass in Tenochtitlan ein neuer Herrscher die Krieger mustert. Entlang der östlichen Grenze lässt der Irecha Posten und Wälle anlegen. Baue Mauern in Tzintzuntzan.',g:{build:['walls',1,'michoacan']},rew:{gold:200}},
   {t:'Akt III · Taximaroa',img:'am_blumenkrieg',txt:'1479 zieht Axayácatl mit dem Heer des Dreibunds nach Westen. Bei Taximaroa treffen sie auf die Krieger vom See: auf Bogenschützen, Schleuderer und Männer mit Äxten aus Kupfer. Gewinne 2 Schlachten.',g:{wins:2},rew:{gold:400}},
   {t:'Akt IV · Die Schatzkammer des Irecha',txt:'Auf den Inseln im See liegen Gold, Silber, Federn und feine Stoffe, der Schatz des Herrschers und seiner Götter. Ein volles Haus ernährt die Grenzfesten. Sammle 1000 Gold.',g:{gold:1000},rew:{gold:0}}],
   end:{t:'Der Irecha',txt:'Die Krieger des Dreibunds sind geschlagen, nur ein Teil von ihnen kehrt über die Berge zurück. Sie werden die Grenze noch oft versuchen und nicht durchbrechen. Was soll von dieser Herrschaft bleiben?',opts:[
     {l:'Die Grenzfesten',d:'Garnisonen +20 % für 40 Runden',fx:{gar:0.2}},{l:'Die Werkstätten',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das eine Haus am See',d:'Ordnung +2 für 40 Runden',fx:{order:2}}]}},
  hooks:{5:f=>{SCX.war('azteken',f);aamSpawn('azteken','tenochtitlan',[['sword','jaguar'],['sword','jaguar'],['spear'],['spear'],['missile']],'Axayácatl');addLog('Axayácatl zieht mit dem Heer des Dreibunds nach Westen.',true,'bad');}},
  gold:f=>SCX.own('zacatecas',f)},
 amanirenas:{n:'Amanirenas',sub:'Die Kandake gegen Rom',ruler:'Amanirenas',sex:'f',ep:0,year:-25,ypt:0.1,slot:'numider',people:'kusch',cul:'afrikanisch',turns:60,img:'ev_goldkarawane_af',startGold:600,
  desc:'25 v. Chr. Seit fünf Jahren ist Ägypten römisch. Der neue Präfekt behandelt die Länder südlich von Syene als Schutzgebiet und verlangt Abgaben. In Meroe herrscht die Kandake Amanirenas.',
  win:'Strabo, der den römischen Präfekten kannte, beschreibt die Kandake als eine Frau von männlichem Mut, die ein Auge verloren hatte. Ihre Gesandten trafen Augustus auf Samos. Er gewährte ihnen, was sie verlangten, und erließ den Tribut. Kusch blieb unabhängig und baute noch jahrhundertelang Tempel und Pyramiden.',
  lose:'Die Legionen stehen in Napata und bleiben. Meroe zahlt Tribut, und über die Grenze am Nil bestimmt der Präfekt in Alexandria.',
  feats:['Eine Herrscherin führt','Nubische Bogenschützen','Frieden mit Augustus'],
  own:{numider:['meroe','dongola','faras'],rom:['assuan','thebais','memphis','alexandria','numidien']},free:['alwa','beja'],
  peopleOf:{numider:'kusch'},
  armies:[{f:'numider',p:'faras',hero:'Amanirenas',u:[['missile','nubbow'],['missile','nubbow'],['missile','nubbow'],['spear'],['spear'],['spear'],['sword'],['cav']]},
   {f:'numider',p:'dongola',gen:'Prinz Akinidad',u:[['missile','nubbow'],['spear'],['sword']]},
   {f:'rom',p:'assuan',u:[['sword'],['spear']]},{f:'rom',p:'memphis',u:[['sword'],['sword'],['spear'],['cav']]}],
  allies:[],wars:[['numider','rom']],cap:'meroe',capGrace:6,
  reveal:['nubien','aegypten'],
  names:{meroe:['Meroe','Meroe'],dongola:['Napata','Napata'],faras:['Unternubien','Primis'],assuan:['Syene','Syene']},
  chapter:{t:'Amanirenas: Die Kandake gegen Rom',img:'ev_goldkarawane_af',txt:'Meroe, im Jahr 25 v. Chr. Zwischen den Pyramiden der Vorfahren und den Öfen, in denen Eisen geschmolzen wird, herrscht Amanirenas. Im Norden hat sich die Welt verändert: Kleopatra ist tot, Ägypten gehört Augustus. Sein Präfekt ließ in Philae eine Inschrift setzen, die Kusch zu einem Reich unter römischem Schutz erklärt. Nun ist ein Teil der Besatzung nach Arabien abgezogen.',steps:[
   {t:'Akt I · Syene',txt:'Syene, die Insel Elephantine und der Tempel von Philae sind schwach besetzt. Wer jetzt zuschlägt, zeigt Rom, dass Kusch keinen Schutzherrn braucht. Nimm Syene.',g:{hold:['assuan']},rew:{gold:300}},
   aamWahl('Akt I · Der Kopf des Augustus','Auf den Plätzen von Syene stehen Bildnisse des neuen Herrn Ägyptens. Die Krieger stürzen sie und bringen einen Kopf aus Bronze nach Süden, mit Augen aus Stein und Glas.','Über den Bronzekopf entscheiden.','am_kopf',
     {l:'Unter die Tempelschwelle legen',d:'Jeder, der eintritt, tritt auf den Kaiser. Ordnung +2 für 30 Runden',act:'am_kopf'},{l:'Als Pfand verwahren',d:'Händler zahlen 500 Gold Vorschuss auf den späteren Rückkauf',act:'am_pfand'}),
   {t:'Akt II · Petronius',txt:'Der Präfekt Publius Petronius sammelt, was er hat: weniger Männer als Kusch, aber in Reih und Glied geschult. Er marschiert nilaufwärts. Stelle dich ihm und gewinne eine Schlacht.',g:{wins:1},rew:{gold:300}},
   {t:'Akt II · Napata brennt nicht wieder',txt:'Napata am heiligen Berg ist die alte Stadt der Könige. Strabo berichtet, Petronius habe sie zerstört. Lass es nicht so weit kommen: Halte Napata 6 Runden.',g:{cond:'holdfor',ids:['dongola'],n:6,k:'am_napata',txt:'Napata 6 Runden halten.'},rew:{gold:300}},
   {t:'Akt III · Primis',txt:'Auf dem Felsen von Primis über dem Nil entscheidet sich, wo die Grenze läuft. Wer die Festung hält, sieht jedes Schiff. Halte Unternubien 5 Runden.',g:{cond:'holdfor',ids:['faras'],n:5,k:'am_primis',txt:'Unternubien (Primis) 5 Runden halten.'},rew:{gold:300}},
   aamWahl('Akt III · Die Gesandten','Petronius lässt ausrichten, wer Klage führe, solle sie dem Kaiser selbst vortragen. Augustus weilt auf der Insel Samos, weit jenseits des Meeres. Man kann Gesandte schicken oder weiterkämpfen.','Über die Gesandtschaft entscheiden.','am_samos',
     {l:'Gesandte nach Samos',d:'Friede mit Rom, Steuern +10 % für 40 Runden',act:'am_samos'},{l:'Weiter Krieg führen',d:'Angriff +8 % für 30 Runden',act:'am_krieg'}),
   {t:'Akt IV · Das Reich der Kandaken',txt:'Krieg und Verhandlung sind nur die halbe Herrschaft. Die Götter wollen Häuser. Baue den Tempel in Meroe auf Stufe II.',g:{build:['temple',2,'meroe']},rew:{gold:0}}],
   end:{t:'Kandake',txt:'Kein Tribut verlässt Meroe. Die Grenze liegt dort, wo die Heere von Kusch sie gehalten haben. Was soll von Amanirenas bleiben?',opts:[
     {l:'Die Bogenschützen',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}},{l:'Die Tempel',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Wege nach Norden',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}}]}},
  hooks:{2:f=>{aamSpawn('rom','assuan',[['sword','legion'],['sword','legion'],['spear'],['cav']],'Publius Petronius');addLog('Petronius zieht nilaufwärts.',true,'bad');}},
  gold:f=>SCX.own('thebais',f)},
 askia:{n:'Askia Muhammad',sub:'Die Ordnung von Gao',ruler:'Askia Muhammad',ep:3,year:1493,ypt:0.5,slot:'numider',people:'songhai',cul:'afrikanisch',turns:70,img:'ev_goldkarawane_af',startGold:500,
  desc:'1493. Sonni Ali hat am Niger ein großes Reich erobert und ist auf dem Heimweg gestorben. Sein Sohn Sonni Baru folgt ihm. Der Heerführer Muhammad Turre erkennt ihn nicht an.',
  win:'Askia Muhammad gab Songhai Ämter, Statthalter, ein stehendes Heer und geeichte Maße. Timbuktu wurde eine der großen Städte der Gelehrsamkeit. 1528, alt und erblindet, setzte ihn sein eigener Sohn ab. Sein Grab in Gao steht noch heute. Das Reich hielt bis zum Einfall aus Marokko 1591.',
  lose:'Sonni Barus Anhänger behaupten sich. Das Reich am Niger zerfällt wieder in die Herrschaften, aus denen Sonni Ali es zusammengezwungen hatte.',
  feats:['Thronstreit am Niger','Pilgerfahrt und Gelehrte','Salz- und Goldwege'],
  own:{numider:['timbuktu'],seleukiden:['gao'],rom:['mali_k'],ptolemaeer:['mossi'],araber:['air'],aksum:['hausa']},free:['numidien'],
  peopleOf:{numider:'songhai',seleukiden:'sonni',rom:'mali',ptolemaeer:'mossi_r',araber:'tuareg',aksum:'hausa_s'},
  armies:[{f:'numider',p:'timbuktu',hero:'Askia Muhammad',u:[['cav','mandinka'],['cav','mandinka'],['spear'],['spear'],['spear'],['missile','malibog'],['missile','malibog'],['sword']]},
   {f:'numider',p:'timbuktu',gen:'Umar Komdiagha',u:[['cav','mandinka'],['spear'],['missile','malibog']]},
   {f:'seleukiden',p:'gao',gen:'Sonni Baru',u:[['cav','mandinka'],['spear'],['spear'],['missile','malibog'],['sword']]},
   {f:'rom',p:'mali_k',u:[['cav','mandinka'],['spear'],['missile','malibog']]},
   {f:'ptolemaeer',p:'mossi',u:[['cav'],['spear'],['missile']]},{f:'araber',p:'air',u:[['cav'],['spear']]},{f:'aksum',p:'hausa',u:[['spear'],['missile']]}],
  allies:[],wars:[['numider','seleukiden']],cap:'timbuktu',
  reveal:['sahel_w','sahel_o','sahara'],
  names:{gao:['Gao','Gao'],timbuktu:['Timbuktu','Timbuktu']},
  chapter:{t:'Askia Muhammad: Die Ordnung von Gao',img:'ev_goldkarawane_af',txt:'Am Niger, im Frühjahr 1493. Sonni Ali hat Timbuktu und Djenné genommen und die Flüsse mit Kriegsbooten beherrscht. Er war gefürchtet, auch von den Gelehrten. Nun ist er tot. In Gao trägt sein Sohn Sonni Baru die Würde. Muhammad Turre, einer der erfahrensten Heerführer des Vaters, verlangt, dass der neue Herr sich offen zum Islam bekennt. Baru lehnt ab.',steps:[
   {t:'Akt I · Anfao',txt:'Bei Anfao, nahe Gao, stehen sich die Heere des alten Reiches gegenüber. Wer hier siegt, bekommt Flotte, Reiterei und Schatz. Nimm Gao.',g:{hold:['gao']},rew:{gold:400}},
   aamWahl('Akt I · Die Gelehrten von Timbuktu','Unter Sonni Ali sind Gelehrte aus Timbuktu geflohen. Der Askia ruft sie zurück. Sie erwarten Gehör bei Hof und Ruhe vor den Steuereinnehmern.','Über die Gelehrten entscheiden.','as_gel',
     {l:'Steuerfreiheit und Richterämter',d:'Ordnung +2 für 30 Runden, Forschung +10 % für 30 Runden',act:'as_gel'},{l:'Rat ja, Vorrechte nein',d:'Steuern +10 % für 30 Runden',act:'as_rat'}),
   {t:'Akt II · Die Pilgerfahrt',txt:'1496 bricht der Askia nach Mekka auf, mit Reitern, Fußvolk und viel Gold. In Kairo wird er als Kalif, als Stellvertreter im Land Takrur, anerkannt. Kein Gegner daheim kann ihm nun die Rechtmäßigkeit absprechen. Halte 900 Gold bereit.',g:{gold:900},rew:{order:2,gold:0}},
   {t:'Akt III · Der Salzweg',txt:'Im Norden führen die Karawanen über Agadez und die Gebirge des Aïr. Salz geht nach Süden, Gold nach Norden. Wer die Wege hält, verdient an beidem. Nimm das Aïr.',g:{hold:['air']},rew:{gold:400,tax:0.05}},
   {t:'Akt III · Die Städte der Hausa',txt:'Östlich des Niger liegen die ummauerten Städte der Hausa, mit Färbern, Gerbern und großen Märkten. Nimm das Hausaland.',g:{hold:['hausa']},rew:{gold:400}},
   {t:'Akt IV · Statthalter und Maße',txt:'Ein so großes Land regiert man nicht vom Sattel aus. Der Askia setzt Statthalter für die Provinzen ein, Aufseher für die Märkte und lässt die Maße eichen. Baue in Gao einen Markt auf Stufe II.',g:{build:['market',2,'gao']},rew:{gold:0}}],
   end:{t:'Askia',txt:'Von den Salzgruben der Wüste bis zu den Städten der Hausa gilt das Wort aus Gao. Was soll bleiben?',opts:[
     {l:'Die Ämter',d:'Ordnung +2 für 40 Runden',fx:{order:2}},{l:'Die Märkte',d:'Steuern +15 % für 40 Runden',fx:{tax:0.15}},{l:'Das stehende Heer',d:'Angriff +10 % für 40 Runden',fx:{atk:0.1}}]}},
  hooks:{},
  gold:f=>SCX.own('mossi',f)&&SCX.own('mali_k',f)}});

kampW('tz_sitz','tz_sitz',0,(f,m)=>{m('tax',0.12,40,'Alles nach Tzintzuntzan');m('order',-1,10,'Gekränkte Vettern');});
kampW('tz_rat','tz_sitz',0,(f,m)=>m('order',2,30,'Drei Städte im Einvernehmen'));
kampEin('tzitzi','Akt II · Der Norden','Akt II · Die Fischer und die Jäger','am_salz',
 'Fischer vom See, Bauern und die Nachfahren der Jäger sprechen nicht alle gleich und opfern nicht alle gleich. Der Petámuti, der oberste Priester, erzählt jedes Jahr die Geschichte der Herren vor allem Volk.','Über die Völker am See entscheiden.',
 [{l:'Eine Geschichte für alle',d:'Ordnung +1 für 40 Runden',act:'tz_eins'},{l:'Die Krieger zuerst ehren',d:'Angriff +8 % für 25 Runden',act:'tz_krieger'}]);
kampW('tz_eins','tz_eins',0,(f,m)=>m('order',1,40,'Die Rede des Petámuti'));
kampW('tz_krieger','tz_eins',0,(f,m)=>m('atk',0.08,25,'Geehrte Krieger'));
kampEin('tzitzi','Akt III · Die Grenze im Osten','Akt III · Flüchtlinge','av_tikal',
 'Familien aus dem Osten, die dem Dreibund entkommen sind, bitten um Land an der Grenze. Als Gegenleistung wollen sie dort wachen.','Über die Flüchtlinge entscheiden.',
 [{l:'Ansiedeln',d:'Ein neues Grenzheer, Ordnung −1 für 10 Runden',act:'tz_auf'},{l:'Weiterschicken',d:'+300 Gold aus den Speichern, die sonst gebraucht würden',act:'tz_ab'}]);
kampW('tz_auf','tz_auf',0,(f,m)=>{kHeer(f,'michoacan',[['spear'],['spear'],['missile','tarbog']],'Grenzwache');m('order',-1,10,'Neue Nachbarn');});
kampW('tz_ab','tz_auf',0,f=>{S.fac[f].gold+=300;});

kampW('am_kopf','am_kopf',0,(f,m)=>m('order',2,30,'Der Kaiser unter der Schwelle'));
kampW('am_pfand','am_kopf',0,f=>{S.fac[f].gold+=500;});
kampW('am_samos','am_samos',0,(f,m)=>{m('tax',0.1,40,'Friede mit Rom');try{const d=dip(f,'rom');d.st='peace';d.rel=20;}catch(e){}});
kampW('am_krieg','am_samos',0,(f,m)=>m('atk',0.08,30,'Kein Friede ohne Sieg'));
kampEin('amanirenas','Akt II · Petronius','Akt II · Das Eisen von Meroe','ev_haendler',
 'Die Öfen von Meroe brauchen Holzkohle, und die Wälder am Fluss werden licht. Die Schmiede können jetzt Pfeilspitzen für den Krieg gießen und schmieden oder Geräte für die Felder.','Über die Öfen entscheiden.',
 [{l:'Pfeilspitzen für das Heer',d:'Angriff +10 % für 25 Runden',act:'am_pfeil'},{l:'Hacken für die Felder',d:'Steuern +8 % für 30 Runden',act:'am_hacke'}]);
kampW('am_pfeil','am_pfeil',0,(f,m)=>m('atk',0.1,25,'Eisen für die Bogenschützen'));
kampW('am_hacke','am_pfeil',0,(f,m)=>m('tax',0.08,30,'Gutes Gerät'));
kampEin('amanirenas','Akt III · Primis','Akt III · Die Wüstenvölker','ev_thron',
 'Die Völker zwischen Nil und Rotem Meer kennen jeden Brunnen. Gegen Geschenke reiten sie mit Kusch, ohne Geschenke vielleicht mit dem Präfekten.','Über die Wüstenvölker entscheiden.',
 [{l:'Geschenke schicken',d:'300 Gold. Ein Trupp aus der Wüste stößt dazu',act:'am_gabe'},{l:'Brunnen selbst besetzen',d:'Ordnung +1 für 20 Runden',act:'am_brunnen'}]);
kampW('am_gabe','am_gabe',300,f=>kHeer(f,'meroe',[['cav'],['cav'],['missile','nubbow']],'Reiter der Wüste'));
kampW('am_brunnen','am_gabe',0,(f,m)=>m('order',1,20,'Gesicherte Brunnen'));

kampW('as_gel','as_gel',0,(f,m)=>{m('order',2,30,'Die Richter von Timbuktu');m('rp',0.1,30,'Gelehrte kehren zurück');});
kampW('as_rat','as_gel',0,(f,m)=>m('tax',0.1,30,'Alle zahlen'));
kampEin('askia','Akt II · Die Pilgerfahrt','Akt II · Das stehende Heer','battle_win',
 'Sonni Ali rief zu jedem Feldzug die Männer von den Feldern. Der Askia kann ein Heer halten, das immer dient, und die Bauern bei der Saat lassen.','Über das Heer entscheiden.',
 [{l:'Ein stehendes Heer',d:'Angriff +10 % für 40 Runden, Steuern −5 % für 40 Runden',act:'as_heer'},{l:'Aufgebot wie bisher',d:'Ein zusätzliches Heer in Timbuktu, Ordnung −1 für 10 Runden',act:'as_auf'}]);
kampW('as_heer','as_heer',0,(f,m)=>{m('atk',0.1,40,'Stehendes Heer');m('tax',-0.05,40,'Sold');});
kampW('as_auf','as_heer',0,(f,m)=>{kHeer(f,'timbuktu',[['spear'],['spear'],['missile','malibog']],'Aufgebot vom Fluss');m('order',-1,10,'Leere Felder');});
kampEin('askia','Akt III · Die Städte der Hausa','Akt III · Die Brüder','ev_unrest',
 'Umar Komdiagha, der Bruder des Askia, hat die Heere mit geführt. In Gao raten manche, ihm das Land im Westen zu geben. Andere warnen: Ein starker Bruder ist ein zweiter Herr.','Über den Bruder entscheiden.',
 [{l:'Ihm den Westen geben',d:'Ordnung +1 für 30 Runden',act:'as_west'},{l:'Ihn am Hof halten',d:'Steuern +6 % für 30 Runden',act:'as_hof'}]);
kampW('as_west','as_west',0,(f,m)=>m('order',1,30,'Der Bruder als Statthalter'));
kampW('as_hof','as_west',0,(f,m)=>m('tax',0.06,30,'Alles bleibt beim Askia'));
}

// ---- Entscheidungen für Republik, Hannibal und Wikinger: Frage neben der Kette (deren Schrittnummern bleiben)
function kampNeben(id,bei,t,img,txt,choice){const D=SCEN[id];if(!D.chapter.steps.some(x=>x.t===bei)){console.warn('Schritt fehlt',id,bei);return;}(D.neben=D.neben||{})[bei]={t,img,txt,choice};}
function kampNebenEv(k){const N=S.scen&&SCEN[S.scen.id].neben,q=N&&N[k];if(!q||S.scen.flags['k_'+q.choice[0].act])return null;
  return{E:{id:'st_neben',img:q.img,eb:'Geschichte · Entscheidung',title:()=>q.t,text:()=>q.txt,opts:q.choice.map(o=>({label:o.l,desc:()=>o.d,fx:()=>{scenChoice(o.act);return null;}}))},ctx:{}};}
{const _h=stHook;stHook=function(f,i){const r=_h.apply(this,arguments);try{if(S.scen&&!S.scen.over&&f===S.player){const D=SCEN[S.scen.id],st=D.chapter.steps[i];if(st&&D.neben&&D.neben[st.t])stMsg(f,{k:'neben',n:st.t});}}catch(e){console.warn('Nebenfrage',e);}return r;};}
const kW2=(a,fa,b,fb)=>{kampW(a,a,0,fa);kampW(b,a,0,fb);};
const kGold=(f,n)=>{S.fac[f].gold+=n;};
const kF=(id,nach,t,img,txt,frage,a,b)=>kampEin(id,nach,t,img,txt,frage,[{l:a[0],d:a[1],act:a[2]},{l:b[0],d:b[1],act:b[2]}]);
const kN=(id,bei,t,img,txt,a,b)=>kampNeben(id,bei,t,img,txt,[{l:a[0],d:a[1],act:a[2]},{l:b[0],d:b[1],act:b[2]}]);

// ---- Republik
kN('republik','Akt I · Der Friede von Samnium','Der Auszug der Plebejer','ev_unrest',
 'Viele Bürger sind nach den Kriegen verschuldet. Um 287 v. Chr. ziehen die Plebejer auf den Ianiculum. Der Diktator Hortensius soll entscheiden, ob ihre Beschlüsse künftig für alle Römer gelten.',
 ['Die Beschlüsse gelten für alle','Ordnung +1 für 30 Runden, Steuern −6 % für 15 Runden','re_plebs'],['Beim alten Recht bleiben','Steuern +8 % für 20 Runden, Ordnung −1 für 12 Runden','re_senat']);
kW2('re_plebs',(f,m)=>{m('order',1,30,'Lex Hortensia');m('tax',-0.06,15,'Erlassene Schulden');},'re_senat',(f,m)=>{m('tax',0.08,20,'Schulden werden eingetrieben');m('order',-1,12,'Grollende Plebs');});
kN('republik','Akt III · Die Insel','Die letzte Flotte','ev_haendler',
 'Die Staatskasse ist nach Jahren auf See erschöpft. Wohlhabende Bürger bieten an, neue Schiffe auf eigene Kosten zu stellen. Sie wollen ihr Geld zurück, wenn der Krieg gewonnen ist.',
 ['Das Angebot annehmen','600 Gold, Steuern −8 % für 30 Runden','re_leihe'],['Eine Kriegssteuer erheben','Steuern +12 % für 15 Runden, Ordnung −1 für 15 Runden','re_trib']);
kW2('re_leihe',(f,m)=>{kGold(f,600);m('tax',-0.08,30,'Rückzahlung an die Bürger');},'re_trib',(f,m)=>{m('tax',0.12,15,'Tributum');m('order',-1,15,'Kriegssteuer');});

// ---- Hannibal
kN('hannibal','Akt III · Cannae','Die Gefangenen','dip_frieden',
 'Nach seinen Siegen trennt Hannibal die Gefangenen. Die Römer behält er. Ihren italischen Verbündeten sagt er, er führe Krieg gegen Rom und nicht gegen sie.',
 ['Die Italiker ohne Lösegeld heimschicken','Ordnung +1 für 30 Runden, Steuern −6 % für 15 Runden','ha_frei'],['Für alle Lösegeld fordern','500 Gold, Angriff −5 % für 15 Runden','ha_geld']);
kW2('ha_frei',(f,m)=>{m('order',1,30,'Befreier Italiens');m('tax',-0.06,15,'Kein Lösegeld');},'ha_geld',(f,m)=>{kGold(f,500);m('atk',-0.05,15,'Italien hält zu Rom');});
kN('hannibal','Akt III · Capua','Capuas Bedingungen','dip_buendnis',
 'Capua, die zweite Stadt Italiens, will sich anschließen. Seine Bedingung: Kein Bürger Capuas darf gegen seinen Willen zum Kriegsdienst gezwungen werden.',
 ['Die Bedingung annehmen','Ordnung +1 für 30 Runden, Unterhalt +8 % für 20 Runden','ha_capua'],['Aushebungen verlangen','Ein Heer aus drei Einheiten, Ordnung −1 für 20 Runden','ha_heer']);
kW2('ha_capua',(f,m)=>{m('order',1,30,'Wort gehalten');m('upk',0.08,20,'Nur Söldner');},'ha_heer',(f,m)=>{kHeer(f,'kampanien',[['spear'],['spear'],['sword']],'Vibius');m('order',-1,20,'Zwang zum Kriegsdienst');});

// ---- Wikinger
kN('wikinger','Akt I · Das Thing','Winter in Irland','ev_wanderzug',
 'Um 841 ziehen Nordmänner an der Liffey ihre Schiffe an Land und bleiben über den Winter. Aus dem befestigten Lager wird Dublin, ein Markt für Silber und Sklaven.',
 ['Auch ein Winterlager anlegen','Steuern +8 % für 25 Runden, Unterhalt +8 % für 25 Runden','wi_long'],['Im Herbst heimfahren','Ordnung +1 für 30 Runden, Steuern −6 % für 15 Runden','wi_heim']);
kW2('wi_long',(f,m)=>{m('tax',0.08,25,'Handel im Winterlager');m('upk',0.08,25,'Wachen in der Fremde');},'wi_heim',(f,m)=>{m('order',1,30,'Höfe gut bestellt');m('tax',-0.06,15,'Kein Winterhandel');});
kN('wikinger','Akt III · Miklagard','Das Allthing in Island','ev_glaubenswelle',
 'Um das Jahr 1000 streiten auf Island Christen und Anhänger der alten Götter. Der Gesetzessprecher Thorgeir liegt einen Tag und eine Nacht unter seinem Mantel. Dann soll er sagen, welches Recht gilt.',
 ['Alle sollen getauft werden','Steuern +8 % für 30 Runden, Ordnung −1 für 12 Runden','wi_taufe'],['Bei den alten Göttern bleiben','Angriff +6 % für 20 Runden, Steuern −6 % für 20 Runden','wi_asen']);
kW2('wi_taufe',(f,m)=>{m('tax',0.08,30,'Christliche Händler');m('order',-1,12,'Alte Bräuche verboten');},'wi_asen',(f,m)=>{m('atk',0.06,20,'Odins Krieger');m('tax',-0.06,20,'Christliche Märkte meiden uns');});

// ---- Karl
kF('karl','Akt II · Die Sachsenkriege','Akt III · Das Sachsengesetz','ev_glaubenswelle',
 'Ein Gesetz für Sachsen droht mit dem Tod, wer die Taufe verweigert oder nach heidnischem Brauch Tote verbrennt. Der Gelehrte Alkuin warnt: Glaube lässt sich nicht erzwingen.','Über das Gesetz entscheiden.',
 ['Das strenge Gesetz erlassen','Steuern +8 % für 30 Runden, Unruhe in Westfalen und Engern +3','kl_streng'],['Auf Alkuin hören','Ordnung +1 für 25 Runden, Steuern −6 % für 20 Runden','kl_milde']);
kW2('kl_streng',(f,m)=>{m('tax',0.08,30,'Der Zehnt wird eingetrieben');kUnruhe(f,['sugambrer','cherusker'],3);},'kl_milde',(f,m)=>{m('order',1,25,'Mission ohne Todesstrafe');m('tax',-0.06,20,'Kein erzwungener Zehnt');});
kF('karl','Akt IV · Aachen','Akt IV · Der Heerbann','ev_heerfolge',
 'Jeder Freie soll in den Krieg ziehen, doch ein Feldzug kostet einen Bauern Ernte und Vieh. In seinen letzten Jahren lässt Karl kleinere Höfe zusammenlegen: Einer zieht, die anderen rüsten ihn aus.','Über den Heerbann entscheiden.',
 ['Die Höfe gemeinsam rüsten lassen','Unterhalt −10 % für 30 Runden, Angriff −5 % für 15 Runden','kl_hufe'],['Jeden Freien aufbieten','Angriff +6 % für 20 Runden, Ordnung −1 für 15 Runden','kl_alle']);
kW2('kl_hufe',(f,m)=>{m('upk',-0.1,30,'Geteilte Rüstung');m('atk',-0.05,15,'Kleineres Aufgebot');},'kl_alle',(f,m)=>{m('atk',0.06,20,'Volles Aufgebot');m('order',-1,15,'Verlassene Höfe');});

// ---- Harun
kF('harun','Akt I · Sommerfeldzug','Akt II · Die Grenzstädte','ev_grenzmark',
 'Zwischen Syrien und Byzanz liegt umkämpftes Land. Harun fasst die Grenzfestungen zu einem eigenen Bezirk zusammen, den Awasim, und lässt Tarsus neu besiedeln.','Über die Grenze entscheiden.',
 ['Die Festungen ausbauen','Besatzungen +25 % für 40 Runden, Steuern −6 % für 20 Runden','hr_awasim'],['Auf die Sommerzüge setzen','Angriff +6 % für 20 Runden, Besatzungen −15 % für 20 Runden','hr_zug']);
kW2('hr_awasim',(f,m)=>{m('gar',0.25,40,'Awasim');m('tax',-0.06,20,'Geld für die Grenze');},'hr_zug',(f,m)=>{m('atk',0.06,20,'Jährliche Feldzüge');m('gar',-0.15,20,'Schwache Grenzfestungen');});
kF('harun','Akt II · Übersetzer','Akt III · Die Urkunden von Mekka','ev_erbstreit',
 'Im Jahr 802 pilgert Harun nach Mekka. Al-Amin soll Kalif werden, sein Halbbruder al-Ma’mun danach folgen und bis dahin Chorasan fast selbständig regieren. Beide Urkunden werden an der Kaaba aufgehängt.','Über die Nachfolge entscheiden.',
 ['Das Reich zwischen den Brüdern ordnen','Ordnung +1 für 25 Runden, Steuern −8 % für 25 Runden','hr_teil'],['Nur al-Amin einsetzen','Steuern +6 % für 25 Runden, Unruhe in Chorasan +3','hr_amin']);
kW2('hr_teil',(f,m)=>{m('order',1,25,'Geregelte Nachfolge');m('tax',-0.08,25,'Chorasan behält Einnahmen');},'hr_amin',(f,m)=>{m('tax',0.06,25,'Alle Kassen nach Bagdad');kUnruhe(f,['chorasan'],3);});

// ---- Napoleon
kF('napoleon','Akt II · Die Krone','Akt II · Der Code civil','ev_hausgesetz',
 'Das neue Gesetzbuch kennt Gleichheit vor dem Gesetz und freies Eigentum. Napoleon will es auch in die abhängigen Länder tragen, wo Adel und Kirche auf alten Rechten bestehen.','Über das Gesetzbuch entscheiden.',
 ['Überall einführen','Steuern +8 % für 30 Runden, Ordnung −1 für 12 Runden','np_code'],['Den Ländern ihr Recht lassen','Ordnung +1 für 20 Runden, Steuern −5 % für 20 Runden','np_alt']);
kW2('np_code',(f,m)=>{m('tax',0.08,30,'Code civil');m('order',-1,12,'Adel und Klerus grollen');},'np_alt',(f,m)=>{m('order',1,20,'Alte Rechte bleiben');m('tax',-0.05,20,'Flickwerk der Gesetze');});
kF('napoleon','Akt III · Die Kontinentalsperre','Akt IV · Die Polen','dip_buendnis',
 'Im Sommer 1812 ruft der Landtag in Warschau die Wiederherstellung Polens aus und bittet um Napoleons Wort. Gibt er es, gibt es mit dem Zaren kaum noch einen Frieden.','Über Polen entscheiden.',
 ['Den Polen das Königreich zusagen','Ein polnisches Korps unter Poniatowski, Unterhalt +10 % für 20 Runden','np_polen'],['Ausweichend antworten','Ordnung +1 für 20 Runden, Angriff −5 % für 15 Runden','np_nein']);
kW2('np_polen',(f,m)=>{kHeer(f,'parisier',[['spear'],['spear'],['missile'],['cav']],'Józef Poniatowski');m('upk',0.1,20,'Ein zweites Heer in Polen');},'np_nein',(f,m)=>{m('order',1,20,'Keine neue Verpflichtung');m('atk',-0.05,15,'Enttäuschte Verbündete');});

// ---- Kastilien
kF('kastilien','Akt II · Tenochtitlan','Akt III · Die Comuneros','ev_revolt',
 'Während in Mexiko gekämpft wird, erheben sich 1520 Toledo, Segovia und andere Städte Kastiliens. Der junge König Karl ist fern, seine flämischen Räte sind verhasst, die neuen Steuern auch.','Über die Städte entscheiden.',
 ['Den Städten Zugeständnisse machen','Ordnung +1 für 30 Runden, Steuern −10 % für 20 Runden','ks_nach'],['Den Aufstand niederschlagen','Steuern +10 % für 30 Runden, Ordnung −1 für 20 Runden','ks_villalar']);
kW2('ks_nach',(f,m)=>{m('order',1,30,'Frieden mit den Städten');m('tax',-0.1,20,'Verzicht auf Abgaben');},'ks_villalar',(f,m)=>{m('tax',0.1,30,'Die Krone setzt sich durch');m('order',-1,20,'Villalar ist nicht vergessen');});
kF('kastilien','Akt III · Peru','Akt IV · Das Geleit','naval_win',
 'Französische und englische Kaper lauern den Schiffen aus Amerika auf. Die Krone kann befehlen, dass alle nur noch gemeinsam unter dem Schutz von Kriegsschiffen segeln. Das kostet, und die Kaufleute müssen warten.','Über die Fahrt entscheiden.',
 ['Nur im Geleit segeln','Steuern +8 % für 40 Runden, Unterhalt +10 % für 40 Runden','ks_flota'],['Freie Fahrt lassen','800 Gold, Steuern −6 % für 30 Runden','ks_frei']);
kW2('ks_flota',(f,m)=>{m('tax',0.08,40,'Sichere Silberfracht');m('upk',0.1,40,'Geleitschiffe');},'ks_frei',(f,m)=>{kGold(f,800);m('tax',-0.06,30,'Verluste an Kaper');});

// ---- Portugal
kF('portugal','Akt I · Das Kap der Stürme','Akt II · Tordesillas','dip_frieden',
 'Kolumbus ist für Kastilien nach Westen gesegelt, und der Papst zieht eine Linie durch den Ozean. König Johann II. will sie weiter nach Westen schieben. Das verlangt zähe Verhandlungen.','Über die Linie entscheiden.',
 ['Auf 370 Meilen im Westen bestehen','Steuern +8 % für 30 Runden, Ordnung −1 für 10 Runden','pt_westen'],['Die Linie des Papstes hinnehmen','Ordnung +1 für 25 Runden, Steuern −6 % für 25 Runden','pt_papst']);
kW2('pt_westen',(f,m)=>{m('tax',0.08,30,'Weiter Seeraum');m('order',-1,10,'Streit mit Kastilien');},'pt_papst',(f,m)=>{m('order',1,25,'Friede mit Kastilien');m('tax',-0.06,25,'Enger Seeraum');});
kF('portugal','Akt III · Goa','Akt III · Die Siedler von Goa','ev_heirat',
 'Aus Lissabon kommen zu wenige Menschen, um die Stadt zu halten. Albuquerque will, dass seine Männer Frauen aus Goa heiraten, und gibt den Paaren Land und Geld.','Über die Besiedlung entscheiden.',
 ['Die Ehen fördern','Unruhe in Goa sinkt um 4, Steuern −5 % für 20 Runden','pt_casados'],['Nur Soldaten aus Lissabon','Angriff +6 % für 20 Runden, Unterhalt +10 % für 30 Runden','pt_garnison']);
kW2('pt_casados',(f,m)=>{kUnruhe(f,['goa'],-4);m('tax',-0.05,20,'Mitgift und Land');},'pt_garnison',(f,m)=>{m('atk',0.06,20,'Geschulte Soldaten');m('upk',0.1,30,'Nachschub aus Europa');});

// ---- Ostindien
kF('ostindien','Akt I · Plassey','Akt I · Die Geschenke','ev_haendler',
 'Der neue Nawab Mir Jafar verdankt der Kompanie den Thron. Er bietet ihren Offizieren riesige Geschenke an. In London wird man eines Tages fragen, woher die Vermögen stammen.','Über die Geschenke entscheiden.',
 ['Die Offiziere annehmen lassen','900 Gold, Ordnung −1 für 20 Runden','oi_nehmen'],['Geschenke verbieten','Ordnung +1 für 30 Runden, Angriff −6 % für 12 Runden','oi_verbot']);
kW2('oi_nehmen',(f,m)=>{kGold(f,900);m('order',-1,20,'Ausgeplündertes Bengalen');},'oi_verbot',(f,m)=>{m('order',1,30,'Strengere Aufsicht');m('atk',-0.06,12,'Verärgerte Offiziere');});
kF('ostindien','Akt III · Mysore','Akt III · Die Grundsteuer','ev_hausgesetz',
 'Cornwallis will die Grundsteuer Bengalens für immer festschreiben. Die Zamindare würden Eigentümer des Landes und wüssten, was sie schulden. Steigen die Erträge, hat die Kompanie nichts davon.','Über die Steuer entscheiden.',
 ['Für immer festschreiben','Ordnung +1 für 40 Runden, Steuern −5 % für 40 Runden','oi_fest'],['Jedes Jahr neu schätzen','Steuern +10 % für 30 Runden, Ordnung −1 für 30 Runden','oi_jahr']);
kW2('oi_fest',(f,m)=>{m('order',1,40,'Feste Abgaben');m('tax',-0.05,40,'Die Steuer wächst nicht mit');},'oi_jahr',(f,m)=>{m('tax',0.1,30,'Hohe Schätzungen');m('order',-1,30,'Unsichere Bauern');});

// ---- USA
kF('usa','Akt II · Frankreich','Akt II · Valley Forge','ev_heerfolge',
 'Der Winter in Valley Forge kostet viele Soldaten das Leben. Ein Offizier aus Preußen, Friedrich Wilhelm von Steuben, bietet an, das Heer zu drillen.','Über das Heer entscheiden.',
 ['Steuben drillen lassen','Angriff +8 % für 30 Runden, Unterhalt +10 % für 20 Runden','us_steuben'],['Viele nach Hause schicken','Unterhalt −15 % für 20 Runden, Angriff −6 % für 15 Runden','us_heim']);
kW2('us_steuben',(f,m)=>{m('atk',0.08,30,'Steubens Drill');m('upk',0.1,20,'Ein stehendes Heer');},'us_heim',(f,m)=>{m('upk',-0.15,20,'Weniger Mäuler');m('atk',-0.06,15,'Ungeübte Miliz');});
kF('usa','Akt III · Die Verfassung','Akt III · Die Schulden','ev_haendler',
 'Die Staaten haben im Krieg hohe Schulden gemacht. Finanzminister Hamilton will, dass der Bund sie übernimmt. Staaten wie Virginia, die schon viel bezahlt haben, sehen nicht ein, für andere aufzukommen.','Über die Schulden entscheiden.',
 ['Der Bund übernimmt sie','Steuern +10 % für 40 Runden, Ordnung −1 für 15 Runden','us_bund'],['Jeder Staat zahlt selbst','Ordnung +1 für 20 Runden, Steuern −8 % für 30 Runden','us_staat']);
kW2('us_bund',(f,m)=>{m('tax',0.1,40,'Kredit des Bundes');m('order',-1,15,'Streit zwischen den Staaten');},'us_staat',(f,m)=>{m('order',1,20,'Die Staaten sind zufrieden');m('tax',-0.08,30,'Schlechter Kredit');});

// ---- Nürnberg
kF('nuernberg','Akt II · Die Reichskleinodien','Akt II · Die Burg','ev_hausgesetz',
 'Die Burg der Burggrafen über der Stadt ist 1420 ausgebrannt. 1427 ist Friedrich, nun Markgraf von Brandenburg, bereit, die Ruine samt Rechten zu verkaufen. Der Preis ist hoch.','Über den Kauf entscheiden.',
 ['Die Burg kaufen','Besatzungen +25 % für 40 Runden, Steuern −10 % für 20 Runden','nb_kauf'],['Das Geld behalten','Steuern +6 % für 20 Runden, Ordnung −1 für 20 Runden','nb_nein']);
kW2('nb_kauf',(f,m)=>{m('gar',0.25,40,'Die Burg gehört der Stadt');m('tax',-0.1,20,'Kaufpreis in Raten');},'nb_nein',(f,m)=>{m('tax',0.06,20,'Volle Kassen');m('order',-1,20,'Streit um die Burg');});
kF('nuernberg','Akt III · Das Landgebiet','Akt III · Die Kornhäuser','ev_ernte',
 'Eine große Stadt kann man aushungern. Der Rat lässt Getreide in Speichern lagern, und gegen 1500 entsteht ein gewaltiges neues Kornhaus. Volle Speicher binden viel Geld.','Über den Vorrat entscheiden.',
 ['Die Speicher füllen','Wachstum +15 % für 40 Runden, Steuern −8 % für 20 Runden','nb_korn'],['Das Korn verkaufen','600 Gold, Ordnung −1 für 20 Runden','nb_markt']);
kW2('nb_korn',(f,m)=>{m('grow',0.15,40,'Volle Kornhäuser');m('tax',-0.08,20,'Geld liegt im Speicher');},'nb_markt',(f,m)=>{kGold(f,600);m('order',-1,20,'Angst vor dem Hunger');});

// ---- Berlin
kF('berlin','Akt II · Die Königskrone','Akt III · Das Kantonsystem','ev_levee',
 'Werber fangen junge Männer ein, viele fliehen außer Landes. Friedrich Wilhelm I. teilt das Land in Kantone: Jedes Regiment hebt in seinem Bezirk aus, die Bauernsöhne dienen und kehren zur Ernte heim.','Über die Aushebung entscheiden.',
 ['Das Kantonsystem einführen','Unterhalt −12 % für 40 Runden, Steuern −6 % für 20 Runden','be_kanton'],['Weiter Söldner werben','Ordnung +1 für 25 Runden, Unterhalt +10 % für 30 Runden','be_werb']);
kW2('be_kanton',(f,m)=>{m('upk',-0.12,40,'Kantonisten');m('tax',-0.06,20,'Söhne fehlen auf den Höfen');},'be_werb',(f,m)=>{m('order',1,25,'Die Söhne bleiben');m('upk',0.1,30,'Teure Werbung');});
kF('berlin','Akt III · Wasserwege','Akt III · Der Oderbruch','ev_ernte',
 'An der Oder liegt ein Sumpfland, das jedes Jahr überflutet wird. Deiche und Gräben könnten daraus Äcker für Tausende Siedler machen. Friedrich soll gesagt haben, er habe im Frieden eine Provinz erobert.','Über den Oderbruch entscheiden.',
 ['Trockenlegen und besiedeln','Wachstum +18 % für 40 Runden, Steuern −10 % für 20 Runden','be_bruch'],['Die Kasse für den Krieg füllen','Steuern +8 % für 25 Runden, Wachstum −12 % für 25 Runden','be_kasse']);
kW2('be_bruch',(f,m)=>{m('grow',0.18,40,'Neue Dörfer');m('tax',-0.1,20,'Deiche und Siedler');},'be_kasse',(f,m)=>{m('tax',0.08,25,'Kriegsschatz');m('grow',-0.12,25,'Land bleibt Sumpf');});

// ---- Nobunaga
kF('nobunaga','Akt I · Das Siegel','Akt II · Freie Märkte','dip_handel',
 'In der Stadt unter der Burg Gifu dürfen nur die Zünfte handeln, die Tempel und Herren dafür bezahlen. Nobunaga kann Markt und Zunftzwang freigeben, wie es die Rokkaku vor ihm versucht haben.','Über die Märkte entscheiden.',
 ['Freien Handel ausrufen','Steuern +10 % für 30 Runden, Ordnung −1 für 15 Runden','ob_frei'],['Die Zünfte schützen','Ordnung +1 für 25 Runden, Steuern −6 % für 20 Runden','ob_zunft']);
kW2('ob_frei',(f,m)=>{m('tax',0.1,30,'Rakuichi-rakuza');m('order',-1,15,'Entmachtete Zünfte');},'ob_zunft',(f,m)=>{m('order',1,25,'Alte Rechte gewahrt');m('tax',-0.06,20,'Handel bleibt eng');});
kF('nobunaga','Akt III · Asakura und Azai','Akt III · Der Berg Hiei','ev_feuer',
 'Die Mönche des Enryaku-ji auf dem Berg Hiei haben den Truppen der Asakura und Azai Schutz gewährt. 1571 steht Nobunagas Heer am Fuß des Berges.','Über das Kloster entscheiden.',
 ['Den Berg niederbrennen','Angriff +8 % für 25 Runden, Ordnung −1 für 25 Runden','ob_brand'],['Die Mönche schonen','Ordnung +1 für 20 Runden, Unruhe in Kinai +3','ob_schon']);
kW2('ob_brand',(f,m)=>{m('atk',0.08,25,'Kein Feind im Rücken');m('order',-1,25,'Der Berg hat gebrannt');},'ob_schon',(f,m)=>{m('order',1,20,'Die Tempel atmen auf');kUnruhe(f,['kinai'],3);});

// ---- Temüjin
kF('temujin','Akt I · Ong Khan','Akt II · Die Kereit','ev_wanderzug',
 'Das Volk der Kereit ist besiegt. Temüjin kann es auf seine eigenen Verbände verteilen, damit kein Stamm mehr geschlossen gegen ihn aufsteht.','Über die Kereit entscheiden.',
 ['Auf die eigenen Verbände verteilen','Angriff +8 % für 30 Runden, Ordnung −1 für 12 Runden','tm_teil'],['Unter eigenen Führern lassen','Ein Heer der Kereit, Angriff −5 % für 20 Runden','tm_lassen']);
kW2('tm_teil',(f,m)=>{m('atk',0.08,30,'Gemischte Tausendschaften');m('order',-1,12,'Zerrissene Familien');},'tm_lassen',(f,m)=>{kHeer(f,'orchon',[['cav'],['cav'],['cav']],'Kereit');m('atk',-0.05,20,'Alte Treue bleibt');});
kF('temujin','Akt III · Die Uiguren','Akt IV · Die Belagerer','ev_gelehrte',
 'Reiter nehmen keine Mauern. Chinesische und kitanische Handwerker kennen Wurfmaschinen und Sturmgerät. Sie zu halten kostet Geld, und viele Krieger verachten diese Art zu kämpfen.','Über die Belagerer entscheiden.',
 ['Handwerker in den Dienst nehmen','Angriff +8 % für 30 Runden, Unterhalt +10 % für 30 Runden','tm_bauer'],['Auf die Reiter vertrauen','Unterhalt −10 % für 30 Runden, Angriff −6 % für 20 Runden','tm_reiter']);
kW2('tm_bauer',(f,m)=>{m('atk',0.08,30,'Belagerungsgerät');m('upk',0.1,30,'Sold für Handwerker');},'tm_reiter',(f,m)=>{m('upk',-0.1,30,'Ein leichtes Heer');m('atk',-0.06,20,'Ratlos vor Mauern');});

// ---- Dreibund
kF('dreibund','Akt I · Eins Kaninchen','Akt I · Die Speicher','ev_ernte',
 'Der Hunger ist so groß, dass Familien ihre Kinder für Mais an Händler von der Golfküste geben. In den Speichern des Herrschers liegt noch Korn.','Über die Vorräte entscheiden.',
 ['Die Speicher für alle öffnen','Ordnung +1 für 30 Runden, Angriff −6 % für 15 Runden','db_offen'],['Das Korn dem Heer lassen','Angriff +8 % für 20 Runden, Wachstum −15 % für 25 Runden','db_heer']);
kW2('db_offen',(f,m)=>{m('order',1,30,'Gespeiste Stadt');m('atk',-0.06,15,'Knappe Kost im Feld');},'db_heer',(f,m)=>{m('atk',0.08,20,'Satte Krieger');m('grow',-0.15,25,'Hungernde Familien');});
kF('dreibund','Akt III · Soconusco','Akt IV · Die Rangordnung','ev_hausgesetz',
 'Moctezuma erlässt Gesetze über Kleidung und Schmuck. Baumwolle und Federn zeigen den Rang. Die Frage ist, ob auch ein Bauernsohn durch Taten im Krieg aufsteigen darf.','Über den Rang entscheiden.',
 ['Krieger aus dem Volk erheben','Angriff +8 % für 30 Runden, Steuern −6 % für 25 Runden','db_krieger'],['Den Rang an die Geburt binden','Steuern +8 % für 30 Runden, Ordnung −1 für 15 Runden','db_adel']);
kW2('db_krieger',(f,m)=>{m('atk',0.08,30,'Aufstieg durch Gefangene');m('tax',-0.06,25,'Neue Vorrechte');},'db_adel',(f,m)=>{m('tax',0.08,30,'Der Adel führt die Abgaben');m('order',-1,15,'Verschlossene Türen');});

// ---- Atahualpa
kF('atahualpa','Akt I · Ambato','Akt II · Die Cañari','ev_revolt',
 'Die Cañari bei Tomebamba haben zu Huáscar gehalten. Atahualpas Feldherren fordern ein Exempel. Wer jetzt verschont wird, vergisst es vielleicht nicht, wer bestraft wird, sicher nicht.','Über die Cañari entscheiden.',
 ['Hart bestrafen','Angriff +8 % für 20 Runden, Ordnung −1 für 30 Runden','at_straf'],['Verschonen','Ordnung +1 für 25 Runden, Angriff −5 % für 15 Runden','at_gnade']);
kW2('at_straf',(f,m)=>{m('atk',0.08,20,'Niemand wagt Widerstand');m('order',-1,30,'Die Cañari vergessen nicht');},'at_gnade',(f,m)=>{m('order',1,25,'Gnade für die Cañari');m('atk',-0.05,15,'Zweifel an der Härte des Inka');});
kF('atahualpa','Akt II · Cajamarca','Akt II · Die Speicher der Berge','ev_ernte',
 'An den Königsstraßen liegen Reihen von Speichern voller Mais, Kartoffeln und Tuch. Davon kann das Heer leben. Oder die Dörfer liefern mehr und die Vorräte bleiben.','Über die Versorgung entscheiden.',
 ['Aus den Speichern leben','Unterhalt −12 % für 25 Runden, Wachstum −15 % für 25 Runden','at_qollqa'],['Die Dörfer liefern lassen','Steuern +10 % für 25 Runden, Ordnung −1 für 15 Runden','at_dorf']);
kW2('at_qollqa',(f,m)=>{m('upk',-0.12,25,'Versorgung aus den Speichern');m('grow',-0.15,25,'Leere Speicher');},'at_dorf',(f,m)=>{m('tax',0.1,25,'Höhere Abgaben');m('order',-1,15,'Belastete Dörfer');});

// ---- Kublai
kF('kublai','Akt II · Dadu','Akt II · Das Papiergeld','ev_haendler',
 'Kublai lässt Scheine ausgeben, die im ganzen Reich gelten sollen. Gedeckt durch Silber und Seide bleiben sie stabil. Druckt man mehr, ist die Kasse rasch voll und das Geld bald weniger wert.','Über das Geld entscheiden.',
 ['Reichlich drucken','1200 Gold, Steuern −8 % für 40 Runden','kb_druck'],['Knapp und gedeckt halten','Steuern +8 % für 30 Runden, Forschung −10 % für 20 Runden','kb_deck']);
kW2('kb_druck',(f,m)=>{kGold(f,1200);m('tax',-0.08,40,'Entwertete Scheine');},'kb_deck',(f,m)=>{m('tax',0.08,30,'Verlässliches Geld');m('rp',-0.1,20,'Kein Geld für Gelehrte');});
kF('kublai','Akt V · Der Süden','Akt V · Reis für Dadu','ev_ernte',
 'Die Hauptstadt im Norden lebt vom Reis des Südens. Man kann den Großen Kanal bis nach Norden verlängern, mit Zehntausenden Fronarbeitern, oder das Korn über das offene Meer schicken.','Über den Weg entscheiden.',
 ['Den Kanal ausbauen','Steuern +10 % für 40 Runden, Ordnung −1 für 20 Runden','kb_kanal'],['Über das Meer verschiffen','500 Gold gespart, Wachstum −10 % für 30 Runden','kb_see']);
kW2('kb_kanal',(f,m)=>{m('tax',0.1,40,'Der Große Kanal');m('order',-1,20,'Fronarbeit');},'kb_see',(f,m)=>{kGold(f,500);m('grow',-0.1,30,'Schiffe gehen im Sturm verloren');});

// ---- Zheng He
kF('zhenghe','Akt I · Die Werften von Longjiang','Akt II · Die Ladung','ev_haendler',
 'Auf den Schatzschiffen fahren über zwanzigtausend Menschen. Der Platz reicht für Seide und Porzellan als Geschenke oder für mehr Soldaten und Pferde.','Über die Ladung entscheiden.',
 ['Mehr Waren laden','Steuern +8 % für 30 Runden, Angriff −6 % für 20 Runden','zh_waren'],['Mehr Soldaten einschiffen','Angriff +8 % für 30 Runden, Unterhalt +10 % für 30 Runden','zh_sold']);
kW2('zh_waren',(f,m)=>{m('tax',0.08,30,'Tributhandel');m('atk',-0.06,20,'Wenig Bewaffnete');},'zh_sold',(f,m)=>{m('atk',0.08,30,'Starke Besatzungen');m('upk',0.1,30,'Verpflegung der Truppen');});
kF('zhenghe','Akt V · Ceylon','Akt VI · Die Kritiker','ev_denker',
 'Die Fahrten, der Feldzug nach Norden und der Bau Pekings leeren die Kassen. Finanzminister Xia Yuanji rät, die Schatzschiffe nicht mehr auszusenden.','Über die Flotte entscheiden.',
 ['Auf die Kritiker hören','Unterhalt −12 % für 30 Runden, Forschung −10 % für 30 Runden','zh_spar'],['Die Fahrten fortsetzen','Forschung +10 % für 30 Runden, Steuern −8 % für 25 Runden','zh_weiter']);
kW2('zh_spar',(f,m)=>{m('upk',-0.12,30,'Schiffe bleiben im Hafen');m('rp',-0.1,30,'Kein Wissen aus der Ferne');},'zh_weiter',(f,m)=>{m('rp',0.1,30,'Karten und Berichte');m('tax',-0.08,25,'Teure Fahrten');});

// ---- Haudenosaunee
kF('haudenosaunee','Der Pelzhandel','Gewehre oder Kessel','dip_handel',
 'Die Händler am Hudson geben für Biberfelle Kessel, Äxte und Tuch, manche auch Gewehre. Wer Gewehre will, muss weit mehr Felle bringen.','Über den Tausch entscheiden.',
 ['Vor allem Gewehre','Angriff +8 % für 30 Runden, Wachstum −12 % für 25 Runden','hd_gewehr'],['Vor allem Gerät und Tuch','Wachstum +15 % für 30 Runden, Angriff −6 % für 20 Runden','hd_kessel']);
kW2('hd_gewehr',(f,m)=>{m('atk',0.08,30,'Gewehre aus Europa');m('grow',-0.12,25,'Jäger ständig unterwegs');},'hd_kessel',(f,m)=>{m('grow',0.15,30,'Eisen im Langhaus');m('atk',-0.06,20,'Wenige Gewehre');});
kF('haudenosaunee','Die Kovenantkette','Die Trauerkriege','ev_seuche',
 'Seuchen und Krieg haben die Langhäuser geleert. Die Clanmütter können Krieger aussenden, um Gefangene zu holen, die an die Stelle der Toten treten.','Über die Trauer entscheiden.',
 ['Gefangene in die Clans aufnehmen','Wachstum +20 % für 30 Runden, Ordnung −1 für 20 Runden','hd_adopt'],['Die Toten ohne Krieg betrauern','Ordnung +1 für 30 Runden, Wachstum −10 % für 20 Runden','hd_still']);
kW2('hd_adopt',(f,m)=>{m('grow',0.2,30,'Neue Verwandte');m('order',-1,20,'Fremde am Feuer');},'hd_still',(f,m)=>{m('order',1,30,'Kondolenz am Ratsfeuer');m('grow',-0.1,20,'Leere Langhäuser');});

function scenChoiceDE(act){const Z=S.scen,f=S.player;if(!Z)return;const F=S.fac[f],cap=capitalOf(f),mod=(k,v,t,l)=>addMod(f,k,v,t,l);
  const pay=n=>{if(F.gold<n){toast('Zu wenig Gold');return false;}F.gold-=n;return true;};
  const unrestIn=(ids,n)=>{for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=Math.min(8,(S.prov[i].unrest||0)+n);}};
  const rel=(x,d)=>{try{const D=dip(f,x);D.rel=clamp((D.rel||0)+d,-100,100);}catch(e){}};
  switch(act){
  // Nürnberg
  case 'nbg_rat':Z.flags.rat=1;mod('order',2,30,'Der Rat der Patrizier');break;
  case 'nbg_zunft':Z.flags.rat=1;Z.flags.zunft=1;mod('tax',0.1,30,'Handwerker im Rat');mod('order',-1,10,'Die Patrizier murren');break;
  case 'nbg_luther':Z.flags.reform=1;Z.flags.luther=1;if(cap!=null){S.prov[cap].rel='evang';try{faithReset();}catch(e){}}mod('rp',0.1,30,'Reformation');mod('order',1,30,'Predigt in deutscher Sprache');rel('boier',-30);addLog('Nürnberg wird evangelisch.',true,'info');break;
  case 'nbg_alt':Z.flags.reform=1;F.gold+=500;rel('boier',30);unrestIn(['hermunduren'],3);break;
  // Berlin
  case 'ber_frieden':Z.flags.krieg=1;try{const d=dip(f,'nord');d.st='peace';d.truce=15;}catch(e){}mod('order',1,20,'Waffenstillstand');mod('grow',0.003,20,'Atempause');break;
  case 'ber_heer':if(!pay(300))return;Z.flags.krieg=1;if(cap!=null)scenArmy(f,cap,[['spear'],['missile','arkebus'],['cav','dragoner']],'Georg von Derfflinger');mod('atk',0.05,30,'Eigenes Heer');break;
  case 'ber_hug':Z.flags.potsdam=1;Z.flags.hug=1;if(cap!=null){popProv(cap,1.1);const P=S.prov[cap];P.b.manufaktur=Math.max(1,P.b.manufaktur||0);}mod('grow',0.005,30,'Hugenotten');mod('rp',0.1,30,'Hugenotten');addLog('Hugenotten aus Frankreich lassen sich in Berlin nieder.',true,'good');break;
  case 'ber_zu':Z.flags.potsdam=1;F.gold+=400;mod('order',1,20,'Geschlossene Tore');break;}}
function scenChoice3(act){const Z=S.scen,f=S.player;if(!Z)return;try{scenChoiceDE(act);}catch(e){console.warn('Wahl DE',e);}const F=S.fac[f],cap=capitalOf(f),mod=(k,v,t,l)=>addMod(f,k,v,t,l);
  const pay=n=>{if(F.gold<n){toast('Zu wenig Gold');return false;}F.gold-=n;return true;};
  const unrestIn=(ids,n)=>{for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=Math.min(8,(S.prov[i].unrest||0)+n);}};
  switch(act){
  case 'kleo_caesar':Z.flags.caesar=1;if(cap!=null)scenArmy(f,cap,[['sword','legion'],['sword','legion']],'Rufio');mod('order',1,20,'Schutz Caesars');break;
  case 'kleo_allein':Z.flags.caesar=1;scenFame(f,15);mod('tax',0.1,20,'Eigene Herrschaft');break;
  case 'kaleb_schiffe':Z.flags.nadschran=1;mod('tax',0.1,20,'Handel mit Byzanz');break;
  case 'kaleb_gold':Z.flags.nadschran=1;F.gold+=400;break;
  case 'kaleb_abraha':Z.flags.abraha=1;mod('order',1,30,'Statthalter Abraha');break;
  case 'kaleb_selbst':Z.flags.abraha=1;mod('tax',0.1,30,'Direkte Herrschaft');unrestIn(['jemen','nadschran','aden','asir','hadramaut','dhofar'],2);break;
  case 'harun_tribut':Z.flags.byz=1;mod('tax',0.1,30,'Tribut aus Byzanz');break;
  case 'harun_frieden':Z.flags.byz=1;try{const d=dip(f,'bithynien');d.st='peace';d.truce=15;}catch(e){}mod('order',1,20,'Gefangenenaustausch');scenFame(f,10);break;
  case 'harun_sturz':Z.flags.barmak=1;F.gold+=800;mod('order',-1,15,'Sturz der Barmakiden');break;
  case 'harun_vertrauen':Z.flags.barmak=1;mod('tax',0.1,30,'Die Barmakiden');break;
  case 'sal_ende':Z.flags.fatimid=1;scenFame(f,10);try{const d=dip(f,'seleukiden');d.rel=Math.min(100,(d.rel||0)+30);}catch(e){}break;
  case 'sal_schein':Z.flags.fatimid=1;mod('order',1,20,'Der Schein der Fatimiden');break;
  case 'sal_gnade':Z.flags.gnade=1;Z.flags.gnade_ja=1;scenFame(f,20);mod('order',2,20,'Großmut in Jerusalem');break;
  case 'sal_rache':Z.flags.gnade=1;F.gold+=600;try{cruelAdd(f,5);}catch(e){}unrestIn(['judaea','phoenikien','damaskus','nabataea'],3);break;
  case 'mong_heim':Z.flags.kurultai=1;F.gold+=800;break;
  case 'mong_horde':Z.flags.kurultai=1;scenFame(f,20);mod('order',1,30,'Die Goldene Horde');break;
  case 'ven_zara':{Z.flags.zara=1;const v=PI.venetien;if(S.prov[v].owner===f)scenArmy(f,v,[['cav','ritter'],['cav','feudal'],['spear','sergeant']],'Bonifatius von Montferrat');try{declareWar(f,'iberer',true);}catch(e){}refreshOwnership();break;}
  case 'ven_geld':Z.flags.zara=1;F.gold+=600;try{declareWar(f,'iberer',true);}catch(e){}break;
  case 'ven_haefen':Z.flags.teilung=1;for(const id of ['kreta','messenien']){const i=PI[id];if(i!=null&&S.prov[i].owner!==f){const o=S.prov[i].owner;S.prov[i][OWN()]=f;S.armies.filter(a=>a.p===i&&a.f===o).forEach(a=>{a.units=[];});}}try{removeEmpty();}catch(e){}refreshOwnership();break;
  case 'ven_gold':Z.flags.teilung=1;F.gold+=1000;break;
  case 'nap_aegypten':if(!pay(500))return;Z.flags.aegypten=1;scenFame(f,25);mod('rp',0.15,30,'Gelehrte aus Ägypten');break;
  case 'nap_bleiben':Z.flags.aegypten=1;F.gold+=400;break;
  case 'nap_kaiser':Z.flags.kaiser=1;F.people='frankreich_kaiser';applyPeople(f);mod('order',2,20,'Kaiserkrönung');scenFame(f,10);break;
  case 'nap_konsul':Z.flags.kaiser=1;mod('tax',0.1,30,'Konsulat');break;
  case 'nap_sperre':Z.flags.sperre=1;try{const d=dip(f,'briten');d.trade=false;}catch(e){}mod('tax',-0.05,20,'Kontinentalsperre');scenFame(f,10);break;
  case 'nap_schmuggel':Z.flags.sperre=1;mod('tax',0.1,20,'Schmuggel');break;
  case 'kast_kolumbus':{if(!pay(300))return;Z.flags.kolumbus=1;const h=PI.hispaniola;S.prov[h][OWN()]=f;S.prov[h].act=true;REG.karibik.provs.forEach(i=>S.known[i]=true);scenArmy(f,h,[['sword','conquist'],['missile','arkebus']],'Kolumbus');try{discover();}catch(e){}refreshOwnership();addLog('Kolumbus landet auf La Española.',true,'good');break;}
  case 'kast_gesetze':Z.flags.encomienda=1;mod('order',2,30,'Die Neuen Gesetze');mod('tax',-0.05,30,'Die Neuen Gesetze');break;
  case 'kast_encomienda':Z.flags.encomienda=1;mod('tax',0.15,30,'Encomienda');unrestIn(REG.neuspanien.provs.map(i=>PROV_DEF[i].id),3);break;
  case 'por_dias':if(!pay(200))return;Z.flags.kap=1;['swahili','madagaskar','simbabwe'].forEach(r=>REG[r]&&REG[r].provs.forEach(i=>S.known[i]=true));try{discover();}catch(e){}addLog('Dias umrundet das Kap der Guten Hoffnung.',true,'good');break;
  case 'por_gama':{if(!pay(400))return;Z.flags.gama=1;['sued_r','dekkan_r','gujarat_r'].forEach(r=>REG[r]&&REG[r].provs.forEach(i=>S.known[i]=true));const m=PI.malabar;if(S.prov[m].owner!==f)S.prov[m].fakt=f;try{discover();}catch(e){}addLog('Vasco da Gama erreicht Calicut.',true,'good');break;}
  case 'por_cabral':{Z.flags.cabral=1;const b=PI.bahia;S.prov[b][OWN()]=f;S.prov[b].act=true;REG.brasilien.provs.forEach(i=>S.known[i]=true);try{discover();}catch(e){}refreshOwnership();break;}
  case 'por_holz':Z.flags.cabral=1;F.gold+=300;break;
  case 'eic_diwani':Z.flags.diwani=1;mod('tax',0.2,30,'Diwani von Bengalen');Z.einfl=(Z.einfl||0)+20;break;
  case 'eic_nawab':Z.flags.diwani=1;mod('order',1,30,'Nawab als Partner');break;
  case 'eic_erlass':Z.flags.hunger=1;F.gold=Math.max(0,F.gold-400);mod('order',2,20,'Steuererlass');break;
  case 'eic_treiben':Z.flags.hunger=1;F.gold+=400;unrestIn(['bengalen','bihar','kalkutta','orissa'],3);Z.einfl=(Z.einfl||0)+10;break;
  case 'akb_heirat':{Z.flags.rajput=1;try{const d=dip(f,'seldsch');d.st='ally';d.rel=70;}catch(e){}if(cap!=null)scenArmy(f,cap,[['sword','rajput'],['sword','rajput']],'Man Singh');break;}
  case 'akb_krieg':Z.flags.rajput=1;scenFame(f,15);try{declareWar(f,'seldsch',true);}catch(e){}break;
  case 'akb_sulh':Z.flags.sulh=1;mod('order',2,40,'Sulh-i-kul');mod('tax',-0.05,20,'Ohne Kopfsteuer');break;
  case 'akb_alt':Z.flags.sulh=1;mod('tax',0.1,40,'Die alte Ordnung');break;
  case 'usa_erkl':Z.flags.erklaerung=1;mod('order',2,20,'Unabhängigkeitserklärung');scenFame(f,10);break;
  case 'usa_frankreich':{Z.flags.frankreich=1;try{const d=dip(f,'arverner');d.st='ally';d.rel=70;declareWar('arverner','briten',true);}catch(e){}const v=PI.virginia;if(S.prov[v].owner===f)scenArmy('arverner',v,[['spear'],['spear'],['sword','grenad'],['missile'],['art']],'Rochambeau');refreshOwnership();break;}
  case 'usa_allein':Z.flags.frankreich=1;Z.flags.usa_allein=1;scenFame(f,20);mod('atk',0.05,30,'Allein gegen das Weltreich');break;
  case 'usa_bund':Z.flags.verfassung=1;mod('tax',0.15,40,'Bundesregierung');break;
  case 'usa_staaten':Z.flags.verfassung=1;mod('order',2,40,'Rechte der Staaten');break;}}

