// Bilderauftrag 29.12.: eine Motivliste (nach Wichtigkeit) → nacht1/items.json (erste 45 Motive), nacht2/items.json (Rest), nacht1/liste.md.
// Aufruf aus der Repo-Wurzel: node dev/pc/bilder_2912.js ; danach node dev/pc/nacht1/pruefe.js
// Hinweis zu den Prompts: FLUX.1-schnell kennt keinen Negativ-Prompt. "no church" kann eine Kirche erzeugen, deshalb wird nur beschrieben, was zu sehen sein soll.
const fs=require('fs'),path=require('path'),D=__dirname;
const STIL='Oil painting in the style of a 19th-century academic history painting, fine painterly brushwork, natural daylight, adult faces, muted earthy palette, no text, no lettering, no writing, no logos, no modern objects.';
const FMT={'16:9':' Wide cinematic 16:9 landscape format.','3:4':' Vertical portrait 3:4 format.','1:1':' Square 1:1 format, single clear subject in the centre.'};
const N1=45; // Motive in Nacht 1 (je 2 Saaten = 90 Bilder)
const L=[];
// m(Schlüssel, Gruppe, deutscher Grund, englisches Motiv, Format, Einbau: 'ersetzen' | 'neu-variante' | 'code')
const m=(k,g,w,p,r='16:9',art='ersetzen')=>L.push({k,g,w,p,r,art});
// ===== NACHT 1 =====
// 1. Grobe Fehler, sofort sichtbar
m('battle_win_steppe_m1','Fehler','Flugzeug am Himmel','Victorious Mongol horsemen around 1250 cheering on open grassland, lamellar armour, fur-trimmed caps, composite bows held high, horsehair standards, wide sky with tall white clouds');
m('hist_soeldnerkrieg_a1','Fehler','Reformationsprediger mit Kreuz (241 v. Chr.)','Mutiny of Carthage\'s mercenaries in 241 BC outside a Punic city: Libyan, Iberian, Celtic and Greek soldiers in linen and bronze crowd around their spokesman who stands on a stone block and shouts for the unpaid wages, flat-roofed whitewashed city walls behind');
m('ev_revolt_a2','Fehler','Renaissance-Kuppel und Fachwerk in der Antike','Townspeople of an ancient Hellenistic town around 200 BC rising in revolt, men and women in tunics toppling a bronze statue of a governor in the agora, stone colonnade, flat-roofed mudbrick houses, smoke behind');
m('ev_unrest_a2','Fehler','Kuppel und Fachwerk in der Antike','Angry crowd in a narrow street of a Roman republican town around 150 BC, overturned market stall, men in coarse tunics arguing with a magistrate in a toga, plastered brick houses with terracotta tile roofs, soldiers with large oval shields');
m('dip_krieg_n1','Fehler','Uniformen und Mützen des 20. Jh.','A declaration of war delivered in a baroque audience room around 1700, ambassador in a long coat, full wig and tricorne under his arm handing a sealed letter to a minister, officers in long justaucorps coats, tall window');
m('battle_win_china_a1','Fehler','moderne Helme und Uniformen','Victorious Han dynasty infantry around 100 BC raising crossbows and dagger-axe halberds, black lacquered lamellar armour, red-brown cloth caps, plain triangular pennants in black and yellow, loess hills behind');
m('battle_lose_steppe_a1','Fehler','Kanonenrohr und Kisten in der Antike','Defeated Xiongnu riders around 150 BC withdrawing across the steppe under a grey sky, felt coats and leather armour, bows in cases, a broken wooden cart and a fallen horsehair standard in the wet grass');
m('battle_lose_afrika_a1','Fehler','heutige Trikolore-Fahne','Aksumite and Nubian warriors around 100 AD retreating through a muddy highland valley after a lost battle, white cotton wraps, round hide shields, long spears, grey rain clouds over flat-topped mountains');
m('battle_lose_orient_a1','Fehler','heutige Staatsflaggen','Defeated army of the ancient Near East around 200 BC retreating at the edge of a desert, dismounted horse archers and spearmen with wicker shields, camels, abandoned gear, date palms, hazy sky');
m('ev_conq_a2','Fehler','Barock-Rathaus und Segelschiffe','A victorious ancient general on horseback accepting bread and salt from town elders before the gate of a captured Mediterranean harbour town around 200 BC, ashlar city wall, small temple, beached oared galleys');
m('hs_latium_x1','Fehler','Petersdom, Mann mit Hut (liegt in pk_glaube und pk_sys)','Ancient Rome of the Republic seen from a hill, temples with terracotta roofs on the Capitoline, the Tiber with a wooden bridge, citizens in togas on the road, umbrella pines, morning light');
m('hs_judaea_x1','Fehler','Felsendom, moderne Kleidung (liegt in pk_glaube und pk_sys)','Ancient Jerusalem around 20 BC seen intact from the Mount of Olives, the white and gold Second Temple on its great stone platform, pilgrims in tunics and mantles on the road, olive trees, peaceful evening light');
// 2. Familie und Hof in der Antike (fehlt ganz)
const fam=(k,w,p)=>m('fam_'+k+'_a1','Familie',w,p,'16:9','neu-variante');
fam('enkel','Familie Antike: Enkel','A Hellenistic royal family around 250 BC welcoming a newborn grandchild in a sunlit palace courtyard with painted columns, old king with a white ribbon diadem and himation holding the swaddled baby, mother in a draped chiton, nurse, household altar with incense');
fam('exil','Familie Antike: Verbannung','A banished Carthaginian nobleman around 250 BC leaving the harbour gate of a Punic city at dawn in a plain travelling cloak, one servant with a mule, relatives watching silently from the gate, merchant ships with painted eyes in the harbour');
fam('fremdheirat','Familie Antike: fremde Braut','A foreign bride arriving at a Persian court around 300 BC, veiled princess stepping from a curtained wagon, attendants with gift chests, nobles in long-sleeved robes and soft caps on a columned terrace');
fam('geisel','Familie Antike: Geisel','A young Gaulish man, son of a chieftain, handed over as hostage to Roman officers at a river ford around 200 BC, checked wool cloak and gold torc, father with a long moustache, soldiers with large oval shields, grey morning');
fam('lehen','Familie Antike: Stadt an den Sohn','A Hellenistic king granting a city to his adult younger son, the young man kneeling to receive a signet ring, map scroll on a table, officers in bronze cuirasses and Macedonian cloaks, marble hall open to the sea');
fam('onkelmacht','Familie Antike: mächtiger Onkel','Ptolemaic Egyptian court around 200 BC, a slight young king of about eighteen on a large throne, his powerful uncle in Greek dress standing behind with one hand on the backrest, shaven-headed priests and courtiers bowing, painted lotus columns');
fam('personalunion','Familie Antike: zwei Reiche, ein Erbe','A queen with a white ribbon diadem receiving the staffs of office of two peoples in a Hellenistic palace hall, envoys of both lands in distinctly different dress, one group Greek, one group Persian');
fam('regentschaft','Familie Antike: Regentin (Han)','An empress dowager ruling as regent in a Han dynasty palace around 180 BC, seated behind a low lacquered table in layered silk robes, the young emperor beside her, ministers in black caps kneeling with bamboo slips, red-black lacquered pillars');
fam('tochterhilfe','Familie Antike: Tochter hilft (Maurya)','A noblewoman at a Mauryan Indian court around 250 BC sending help to her father, dictating to a scribe with palm leaf and stylus, a messenger with a saddled horse in the courtyard, servants loading sacks, warm light, carved wooden pillars');
fam('verlobung','Familie Antike: Verlobung','A betrothal in a Roman atrium around 250 BC, two fathers clasping right hands before a small household altar, an adult bride in a simple tunic receiving an iron ring, mothers watching, daylight from the roof opening');
fam('zwist','Familie Antike: Bruderstreit','Two adult brothers of a Hellenistic royal house quarrelling at a banquet, one has leapt up from his couch and knocked over a bronze cup, their mother standing between them, guests in himations frozen, oil lamps and wall paintings');
// 3. Antike Bilder mit Mittelalter oder Barock
const an=(k,w,p)=>m(k,'Antike',w,p);
an('ev_thron_a1','Barocksaal mit Glasfenstern','An empty carved stone throne in a Hellenistic palace hall around 250 BC, rival claimants in tunics and cloaks arguing over a sealed scroll on a low stone table, guards with round bronze shields between painted columns, open doorway to a sunlit courtyard');
an('ev_ring_a1','mittelalterliche Bergstadt mit Kirchturm','A siege ring around a fortified hill town around 200 BC, soldiers in linen and bronze armour digging ditches and raising a timber palisade, the town on the hill with flat-roofed stone houses and a small columned temple');
an('ev_gelehrte_a1','Fachwerkhalle','Scholars in the Library of Alexandria, papyrus scrolls stacked in stone wall niches, men and a woman in Greek dress reading and measuring with a bronze instrument, open marble colonnade with daylight and a garden');
an('ev_conq_a1','Kreuzbanner','A victorious ancient general riding through the opened gate of a captured mudbrick city at sunset, soldiers with bronze helmets lining the way, townspeople watching quietly, plain cloth standards with bronze animal emblems');
an('ruler_new_a1','Zackenkrone, mittelalterlich','Acclamation of a new Hellenistic king, soldiers raising a young bearded man on a large round shield before the army, a white ribbon diadem tied around his hair, long pikes, cloth pennants in ochre and blue, bright sky');
an('ruler_death_a1','Renaissance-Straße','Funeral of an ancient king, the body on a bier carried to a tall wooden pyre outside mudbrick city walls, mourners with covered heads, soldiers with spears held point down, incense smoke, Mediterranean evening light');
an('crisis_a1','Kuppeldom','An ancient realm in crisis around 250 BC, families with ox carts fleeing burning farmsteads, a walled Mediterranean city with columned temples and tile roofs in the distance, raiding horsemen on the plain');
an('dip_krieg_a1','Zinnenburg, schwarze Balken','A Roman fetial priest hurling a spear into enemy ground as declaration of war, envoys in cloaks behind him, defenders watching from a low mudbrick wall across a dry field, full frame edge to edge');
an('dip_tribut_a1','Krone, Barockthron','Tribute bearers before a Persian king seated on a plain high-backed throne on a stone terrace with carved reliefs, delegations in different dress bringing gold vessels, folded cloth and animals, guards with spears');
an('dip_buendnis_a1','Fantasiekronen','Two bareheaded ancient rulers with grey beards and white headbands sealing an alliance with an oath at a smoking altar before a small temple, officers of two different peoples behind them');
an('hunger_a1','Mönch','Famine in an ancient city, a magistrate in a plain tunic handing out grain from large clay storage jars at a granary door, thin adults with empty bowls, mudbrick walls, harsh noon light');
an('war_triumph_a1','Zackenkrone','A victorious Roman general on horseback holding up a laurel wreath before cheering troops, bareheaded with laurel leaves in his hair, plain cloth standards in ochre and white');
an('ev_statthalterkrone_a1','Krone und Hermelin, 19. Jh.','An ancient provincial governor proclaiming himself king, tying a white ribbon diadem around his own head in a columned hall, startled officials in himations, soldiers striking their shields in approval');
an('ev_gegenkoenig_a1','Zackenkrone','A rival king acclaimed by rebellious nobles in an ancient provincial hall around 200 BC, a purple cloak being laid on his shoulders, officers swearing with raised right hands, cloth standards');
an('ev_triumph_a1','geschlossene Kutsche','Roman triumph in the Republic, the victorious general standing in an open two-wheeled chariot drawn by four horses, laurel wreath, soldiers carrying captured armour on poles, cheering crowd along stone temples');
m('av_ev_rat_x1','Klischee','Plains-Federhauben im Langhaus','A council of Haudenosaunee chiefs inside a bark longhouse around 1500, heads with roached hair and single feathers, deerskin clothing, a speaker holding up a wampum belt, central fire, clan mothers seated at the side');
m('vm_indigen_x1','Klischee','Federhaube als Sammelbild für alle Indigenen','Portrait of a Mississippian envoy from Cahokia around 1100, copper ear spools, carved shell gorget, hair in a beaded forelock, woven mantle, a great earthen mound behind','3:4');
m('mil_samurai_x1','Fehler','chinesisches Tor, Rundschilde mit Kreuz','Samurai retainers mustering before a Japanese castle gate around 1580, lacquered lamellar armour, back banners with simple round family crests in black and white, long spears, curved tile roofs and white plaster walls');
m('ev_predigt_x1','Fehler','moderne Kleidung','A friar in a plain brown habit preaching from a wooden platform to a crowd in a market square around 1400, townsfolk in hoods, caps and long wool gowns, timber houses');
// 4. Weitere Fehler
m('mil_legion_x1','Fehler','griechische Rundschilde','A Roman legion of the middle Republic around 200 BC on the march, large oval scutum shields, Montefortino helmets with horsehair plumes, javelins on the shoulder, mail shirts, a standard bearer with a wolf pelt');
m('av_ruler_tikal_x1','Klischee','Leopard, Plains-Federn','Portrait of a Classic Maya king of Tikal around 700, tall headdress of long green quetzal feathers, jade mosaic ornaments, jade ear flares and pectoral, jaguar pelt cape, painted stucco temple wall behind','1:1');
m('vk_e1_taufe_x1','Fehler','Fantasiekronen','Baptism of the Viking leader Guthrum in a river in 878, the bareheaded Dane in a white linen robe standing in the water, King Alfred beside him in a plain wool cloak with a thin gold circlet, a bishop, warriors of both sides on the bank');
m('vk_k1_kloster_x1','Fehler','Segelschiff des 17. Jh.','The monastery of Lindisfarne in 793 on a grassy tidal island, small stone church and thatched timber huts inside a low earth wall, monks in undyed habits, two Viking longships with single square sails approaching, grey sea');
m('vk_kap_jorvik_x1','Fehler','Tudor-Fachwerk','A street in Viking-age Jorvik around 900, low houses of wattle and daub with thatched roofs, craftsmen working leather, amber and antler at open stalls, muddy lane with plank walkway');
m('vk_k2_jorvik_x1','Fehler','Fachwerkstadt, gotischer Turm','Viking warriors entering Eoforwic (York) in 866 at night, crumbling Roman stone walls, low thatched wooden houses, torches and a few fires, round shields and iron helmets');
m('vk_kap_heimkehr_x1','Fehler','Segelschiffe des 17. Jh.','Three Viking longships with single square striped sails returning to a Norwegian fjord, low turf-roofed longhouses on the shore, families waiting, steep mountains');
m('ruler_new_n1','Fehler','wirkt wie Mittelalter, Schein-Signatur','Coronation of a monarch around 1700 in a baroque cathedral, king in an ermine mantle and long full wig, bishops, courtiers in silk coats and court gowns, tall candles');
m('game_win_x1','Fehler','schwarze Balken, Kapitol 19. Jh.','A great triumphal procession entering a capital city, people of many lands in historical dress of different centuries, ancient columns and medieval towers side by side, golden light, full frame edge to edge');
an('ev_revolt_a1','mittelalterliche Burg','Rebels of an ancient town around 250 BC storming the governor\'s residence, young men in tunics with tools and javelins, a burning wooden door in a colonnaded stone building, flat-roofed houses, hills behind');
an('ev_lost_a2','Fachwerk','Refugees leaving a fallen ancient harbour city around 200 BC, an old man resting on a rock in the foreground, smoke over flat roofs and a columned temple, oared galleys in the bay, grey evening');
an('ev_seuche_a1','Mönch','Plague in an ancient city, a Greek physician in a himation kneeling beside sick adults on straw mats in a colonnade, women carrying water jars, smoke from purifying fires');
an('ev_soeldner_a1','Kreuzfahrerburg','A mercenary captain of antiquity bargaining for pay at a camp table outside a mudbrick city, Balearic slingers, Cretan archers and Iberian swordsmen waiting, leather tents, silver coins');
an('ev_thronwarnung_a1','Mönchskutten','A worried ancient ruler with a ribbon diadem alone at a stone table by an oil lamp, a trusted adviser whispering a warning at his ear, two figures in cloaks half hidden behind a painted column');
an('ev_wanderzug_a1','mittelalterlicher Turm','A migrating Germanic people around 100 BC crossing a river plain with ox wagons, cattle, women and adult sons walking, warriors with spears, a small Roman wooden watchtower on the far bank');
an('ev_heirat_a1','spätere arabische Fassaden','A wedding procession in a Greek city around 250 BC at dusk, the veiled bride on a mule cart, torch bearers, flute players, guests with garlands, plastered houses with tile roofs');
an('ev_ueberfall_a1','fast wie das Händlerbild','Raiders on horseback attacking a camel caravan in a desert wadi around 200 BC, merchants defending their bales, dust, rocky cliffs, burning red evening sky');
an('ev_unrest_a1','spätere Bauernhäuser','Night unrest in a Mediterranean town around 250 BC, crowd with torches before a columned magistrate building, a line of soldiers with large shields, whitewashed flat-roofed houses');
for(const[k,p]of[['battle_win_a1','Victorious ancient infantry raising spears on a hill at sunset after battle, bronze helmets and large shields, plain cloth standards, a walled mudbrick town in the valley'],['battle_win_a2','A victorious Hellenistic cavalry commander on a rearing horse amid cheering horsemen on a battlefield, bronze cuirasses, long lances, distant smoke, open plain with low hills'],['battle_lose_a1','A beaten ancient army retreating along a muddy road under storm clouds, wounded carried on stretchers, officers on tired horses, round shields slung on backs, bare hills']])an(k,'Zinnenburg in der Antike',p);
an('war_musterung_a1','Kreuzfahrerburg','Muster of an ancient citizen army on a dusty field, men stepping forward in ranks with spears and large shields, an officer reading names from a wax tablet, a low mudbrick wall with simple square towers');
an('war_soeldner_a1','mittelalterliche Stadt, nur rote Römer','Mercenaries of many peoples receiving silver at a camp table around 220 BC, Gauls, Numidians, Iberians and Greeks in their own dress, a paymaster with scales, tents and olive trees');
for(const[k,p]of[['af_ruler_a1','Portrait of an Aksumite king around 300, white cotton garment with coloured border, simple gold headband with cloth, gold armlets, stone stela behind'],['ar_ruler_a1','Portrait of a Nabataean king around 20 BC, shoulder-length curled hair, laurel band, draped mantle, rose-red carved rock facade behind']])m(k,'Antike','mittelalterliche Prunkkrone (Kleinbild)',p,'1:1');
// ===== ab hier Nacht 2 (Grenze ist N1, nicht dieser Kommentar) =====
// 5. Weniger Europa
m('start_6','Welt','Startbilder nur Europa: Han-China','Han dynasty frontier around 100 BC, a column of crossbowmen and war chariots along a rammed-earth wall with beacon towers, loess hills, morning haze','16:9','code');
m('start_7','Welt','Startbild Westafrika','A trans-Saharan gold caravan arriving at a mud-brick city of the Mali empire around 1320, camels, horsemen in quilted armour, a great earthen mosque with protruding wooden beams standing intact','16:9','code');
m('start_8','Welt','Startbild Amerika','Tenochtitlan around 1500 seen from a causeway, canoes on the lake, twin temple pyramid standing intact, warriors in quilted cotton and feather suits, porters crossing, volcanoes behind','16:9','code');
m('start_9','Welt','Startbild Orient','An Abbasid army leaving the round city of Baghdad around 800, black banners, lancers and a camel train, palm groves by the Tigris','16:9','code');
const KUL={china:['Han dynasty China around 100 BC','silk robes with wide sleeves, black cloth caps, lacquered wooden halls with grey tile roofs'],indien:['Mauryan India around 250 BC','draped cotton garments, turbans, gold ornaments, carved wooden halls and gardens']};
const EV={heirat:'A wedding ceremony of two noble families, bride and groom both adults, kin exchanging gifts',thron:'Rival claimants and ministers arguing before an empty throne seat',erbstreit:'Adult heirs quarrelling over an inheritance at a low table, an elder raising his hand',gelehrte:'Scholars discussing and writing together with their teaching materials, students listening',haendler:'Merchants with pack animals and bales bargaining at a city gate market',krank:'A physician attending a sick ruler on a low bed, family waiting anxiously'};
for(const e in EV)for(const c in KUL)m(`ev_${e}_${c}_a1`,'Welt',`Ereignis "${e}" nur griechisch-römisch: ${c}`,`${EV[e]}, in ${KUL[c][0]}, ${KUL[c][1]}`,'16:9','code');
[['A Persian satrap hearing petitioners in a garden pavilion with water channels around 400 BC'],['A Carthaginian council of elders in a columned hall above the circular war harbour around 250 BC'],['A Gaulish chieftain\'s timber feast hall around 100 BC, a bard with a lyre, warriors with torcs, hunting dogs by the fire'],['The court of a Mauryan king around 250 BC, ministers seated on mats, an elephant with its keeper in the courtyard']].forEach((x,i)=>m('hof_szene_a'+(i+1),'Welt','Hofszene Antike',x[0],'16:9','code'));
// 6. Krisen (dev/docs/bilder_krise.md)
const ERA={a1:['around 200 BC in the ancient Mediterranean','tunics, cloaks and bronze helmets, stone and mudbrick buildings with tile or flat roofs'],m1:['around 1250 in medieval Europe','wool gowns, hoods, mail and kettle helmets, stone and timber buildings'],n1:['around 1700 in early modern Europe','long coats, tricorne hats, wigs and muskets, brick and stone buildings']};
const era=(k,g,w,p,vs)=>{for(const v of vs.split(' '))m(k+'_'+v,g,w,`${p}, ${ERA[v][0]}, ${ERA[v][1]}`,'16:9','code');};
era('kr_vorzeichen_sturm','Krise','Vorzeichen Sturm','A border sentry on a wooden watchtower at dawn looking at a long row of smoke columns on the horizon','a1 m1 n1');
era('kr_vorzeichen_bruch','Krise','Vorzeichen Bruch','A man in a travelling cloak handing out bread in a provincial town square while two soldiers look away','a1 m1 n1');
era('kr_vorzeichen_pest','Krise','Vorzeichen Pest','A ship with slack sails drifting into a silent harbour, a mooring rope lying untouched on the empty quay','m1');
era('kr_vorzeichen_konf','Krise','Vorzeichen Glaubensstreit','A council chamber with empty benches on one side while the other half stands and argues','n1');
era('kr_koalition','Krise','Koalition','Envoys signing a pact at night around a round table, a map half hidden under their hands, candlelight','n1');
era('kr_nach_gut','Krise','Krise gut überstanden','Villagers putting new roofs on their houses, adults carrying timber and tiles, the town walls standing intact behind','a1 m1 n1');
era('kr_nach_schlecht','Krise','Krise schlecht ausgegangen','An empty market square in the rain, a lone scribe counting names on a long list','a1 m1 n1');
// 7. Ereignisketten
era('ke_urkunde','Kette','geteilte Urkunde','Two halves of a sealed treaty document lying on a dark table, envoys waiting in the background','a1 m1 n1');
era('ke_vier_alte','Kette','vier Alte','Four elderly people in dusty clothes standing before a palace gate','a1 m1 n1');
era('ke_ketten','Kette','Gefangener','A barefoot prisoner in chains standing upright and silent before a seated ruler','a1 m1 n1');
era('ke_vorzimmer','Kette','Vorzimmer','A lone envoy waiting on a bench in a long corridor in evening light','a1 m1 n1');
era('ke_geisel','Kette','junge Geisel','A small hostage prince holding the reins of his horse in a courtyard, adult guards keeping a respectful distance','a1 m1');
era('ke_kanal','Kette','Schleuse','Farmers and a master builder at a half-finished stone sluice gate of a canal','a1 m1 n1');
m('ke_brunnen_x1','Kette','Wüstenbrunnen','A desert well with two ropes, camels loaded with slabs of salt, veiled caravan men drawing water','16:9','code');
era('ke_geldwechsler','Kette','Geldwechsler','A money changer with a balance scale and a sealed contract by candlelight','m1 n1');
era('ke_buch','Kette','verbotenes Buch','A hand drawing a bound book out from under a cloak in a dim alley','m1 n1');
m('ke_weber_n1','Kette','zerschlagener Webstuhl','A smashed power loom in a textile mill around 1812 in morning light, weavers and their families standing outside the factory gate','16:9','code');
// 8. Berühmte Schlachten (dev/docs/bilder_reihe.md), Cannae passt schon. Unten links ruhig für den Text.
const BT=' Main action in the upper middle of the picture, calm open ground in the lower left.';
[['gaugamela','Macedonian Companion cavalry charging into the Persian centre at Gaugamela in 331 BC, scythed chariots, dust over a wide plain'],
['talas','Battle of Talas in 751 in a river valley, Tang Chinese infantry with crossbows facing Abbasid horsemen with black banners, Turkic riders appearing behind the Chinese lines'],
['hastings','Norman knights riding uphill against the Anglo-Saxon shield wall at Hastings in 1066, kite shields, conical helmets with nasal'],
['panipat','Battle of Panipat in 1526, Babur\'s chained wagons with cannon and matchlocks facing charging war elephants'],
['nagashino','Battle of Nagashino in 1575, Japanese arquebusiers firing from behind wooden palisades beside a stream at charging horsemen'],
['tondibi','Battle of Tondibi in 1591, Songhai cavalry charging a line of Moroccan arquebusiers on the savanna near the Niger'],
['waterloo','Battle of Waterloo in 1815, British infantry in squares on a ridge, Prussian columns appearing on the horizon'],
['handan','Siege of Handan in 257 BC, a Warring States walled city, a besieging camp and a relief army arriving, crossbows and chariots'],
['syrakus','Siege of Syracuse in 213 BC, Roman ships below the sea wall, a great wooden claw and catapults of Archimedes on top of the wall'],
['ansi','Siege of Ansi in 645, a Goguryeo mountain fortress facing a huge earthen ramp built by Tang soldiers'],
['gaillard','Chateau Gaillard on its cliff above the loop of the Seine in 1204, French siege towers and tents below'],
['azcapotzalco','Aztec and allied warriors attacking the city of Azcapotzalco in 1428 over causeways and canoes, cotton armour, obsidian-edged clubs'],
['konstantinopel','The land walls of Constantinople in 1453, a huge bronze bombard with its crew facing the walls, the city behind intact'],
['wien','Vienna in 1683, star-shaped bastions and siege trenches, a relief army of cavalry descending from wooded heights'],
['saragossa','Siege of Saragossa in 1809, townspeople and soldiers defending an old city gate behind sandbags and barrels']].forEach(([k,p])=>m(`ruhm_${k}_x1`,'Ruhm','eigenes Schlachtbild statt Ersatz',p+'.'+BT,'16:9','code'));
// 9. Ambitionen (dev/docs/bilder_ambi.md)
for(const[k,w,p]of[['wahl','Ambition wählen','A ruler standing before a large painted map of the realm spread on a wall, advisers beside'],['bauen','Zeitalter des Bauens','A great building site with a wooden treadwheel crane and stonemasons at work'],['werke','Werke für die Ewigkeit','A half-finished monumental building in scaffolding rising above a city'],['haefen','Häfen','A harbour with a long stone mole and a shipyard with a hull on the slip'],['grenze','Keinen Fußbreit','A sentry post on the frontier at dawn, guards looking out over the land'],['wertung','Wertungsblatt','A chronicler finishing the last page of a chapter by a window']])era('amb_'+k,'Ambition',w,p,'a1 m1 n1');
// ---- Ausgabe ----
function rnd(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return 1000+((h>>>0)%89000);}
const items=list=>{const o=[];for(const x of list)for(const v of['a','b'])o.push({f:`${x.k}_${v}`,p:`${x.p.replace(/\.$/,'')}. ${STIL}${FMT[x.r]}`,r:x.r,g:x.g+'2912',seed:rnd(x.k+v)});return o;};
const n1=L.slice(0,N1),n2=L.slice(N1);
fs.writeFileSync(path.join(D,'nacht1/items.json'),JSON.stringify(items(n1),null,1));
fs.writeFileSync(path.join(D,'nacht2/items.json'),JSON.stringify(items(n2),null,1));
const ART={ersetzen:'ersetzt',"neu-variante":'neue Variante',code:'neu, braucht Code'};
const tab=(t,l,o)=>`## ${t}: ${l.length} Motive, ${l.length*2} Bilder\n\n| # | Schlüssel | Anlass | Format | Einbau |\n|---|---|---|---|---|\n`+l.map((x,i)=>`| ${o+i+1} | \`${x.k}\` | ${x.w} | ${x.r} | ${ART[x.art]} |`).join('\n')+'\n';
fs.writeFileSync(path.join(D,'nacht1/liste.md'),`# Bilderliste 29.12., nach Wichtigkeit (erzeugt von dev/pc/bilder_2912.js, dort ändern)

Reihenfolge: grobe Fehler, Familie/Hof der Antike, Antike mit falscher Zeit, Klischees, weitere Fehler, weniger Europa, Krisen, Ketten, Schlachten, Ambitionen.
Quellen: review_2712/medien.md (A bis D), bilder_krise.md, bilder_reihe.md, bilder_ambi.md und eine eigene Sichtung der Antike-, Amerika- und Wikinger-Bilder als Kontaktbogen (verkleinert, nicht jedes Bild in voller Größe).
"ersetzt" = gleicher Schlüssel, altes Bild überschreiben. "neue Variante" = Schlüssel in IMGLIB um a1 ergänzen. "neu, braucht Code" = ohne Codeänderung nirgends zu sehen.

Nicht enthalten, weil schon als eigene Aufträge vorbereitet: hn_* (40_hannibal), sl_* Ladebilder (41_schlacht_lade), vk_u_* und vk_k4_miklagard (42_wikinger2).

${tab('Nacht 1',n1,0)}
${tab('Nacht 2',n2,n1.length)}`);
console.log('Nacht 1:',n1.length,'Motive',n1.length*2,'Bilder · Nacht 2:',n2.length,'Motive',n2.length*2,'Bilder');
