#!/usr/bin/env python3
# 31.12., Wunsch Moritz: häufige Bilder je Kulturraum und Epoche (bisher nur europäisch). Aufruf: python3 mach3.py -> items3.json
import json,zlib,os
from mach2 import W
K={
'orient':{'a':'Parthian and Hellenistic Mesopotamia around 100 BC, mudbrick walls, horse archers, tunics and trousers','m':'the Islamic Near East around 1180, lamellar and mail, turbans, mudbrick and stone towers','n':'the Ottoman Near East around 1650, turbans, kaftans, matchlock muskets, bronze cannon, stone fortresses'},
'china':{'a':'Han dynasty China around 100 BC, lamellar armour, rammed-earth walls, timber gate towers with grey tiles','m':'Song dynasty China around 1150, lamellar armour, tall tiled gate towers, brick walls','n':'late Ming and early Qing China around 1650, brigandine coats, matchlocks, massive brick city walls'},
'japan':{'a':'Yayoi and Kofun age Japan around 300, wooden palisades, thatched storehouses on stilts, iron plate armour','m':'Kamakura Japan around 1280, samurai in lacquered yoroi armour, wooden fortifications, misty pine hills','n':'Sengoku and early Edo Japan around 1600, ashigaru with matchlocks and long spears, white castle keep on stone base'},
'korea':{'m':'Goryeo Korea around 1200, lamellar armour, granite mountain fortress, curved tiled roofs','n':'Joseon Korea around 1600, white and blue robes, black horsehair hats, granite walls, bows and cannon'},
'indien':{'a':'Mauryan India around 250 BC, timber palisades, elephants, bamboo longbows, white cotton','m':'medieval India around 1200, quilted armour, elephants, sandstone forts','n':'Mughal India around 1650, mail and plate, turbans, elephants, heavy cannon, red sandstone fortress'},
'sea':{'m':'Khmer and Javanese Southeast Asia around 1180, war elephants, wooden palisades and stone temples, tropical trees','n':'Siam and Burma around 1650, wooden stockades, war elephants, muskets, tropical river'},
'afrika':{'m':'the Mali empire around 1330, quilted cavalry, Sudanese mudbrick architecture with timber beams, savanna','n':'the Songhai and Kanem-Bornu Sahel around 1600, quilted horsemen, turbans, some muskets, mudbrick walls'},
'steppe':{'a':'the Xiongnu and Scythian steppe around 200 BC, horse archers in felt and leather, felt tents, wagons','m':'the Mongol steppe around 1230, lamellar horse archers, white felt gers, catapults of Chinese engineers','n':'Central Asian khanates around 1650, horsemen in quilted coats and fur caps, mudbrick caravan cities'},
'meso':{'m':'Aztec Mexico around 1480, quilted cotton armour, wooden swords edged with obsidian, feathered shields, stone stepped temples, no metal armour, no horses'},
'and':{'n':'the Inca Andes around 1500, woven tunics, slings and bronze-headed clubs, massive fitted polygonal stone walls, terraces, no horses'},
'na':{'m':'the Mississippian culture of North America around 1200, earthen platform mounds, log palisades, bows and clubs, no horses, no metal','n':'the Haudenosaunee woodlands of North America around 1650, bark longhouses inside a log palisade, deerskin clothing, bows and some muskets'},
}
S={
'siege':'A large army lies before a fortified settlement, siege camp with fires and shelters in the foreground, defenders on the walls, heavy evening clouds',
'evausfallblick':'View from the top of a defended wall, seen over the shoulders of watching defenders, down onto the wide siege camp of the enemy with fires and tents at night',
'dip_krieg':'An envoy throws down a gauge of war before an enthroned ruler, courtiers recoil, tense silence',
'dip_buendnis':'Two rulers clasp hands before their assembled followers, gifts are carried forward, solemn mood',
'dip_tribut':'A line of tribute bearers with chests, cloth and livestock approaches a seated ruler',
'fest':'A great public festival on the main square, musicians, dancers and food, lanterns or torches at dusk',
'war_triumph':'A victorious commander returns with his army through cheering crowds in the capital',
'war_musterung':'Recruits stand in line while officers inspect them and hand out weapons in an open yard',
'ruler_death':'Mourning court around the bier of a dead ruler covered with a cloth, dim light and incense, quiet dignity',
'ruler_new':'A new ruler takes the seat of power for the first time while dignitaries bow',
'game_win':'An ageing ruler looks from a high terrace over a vast flourishing realm in golden light',
'game_lose':'A defeated ruler sits alone in an abandoned hall, cold light through the open door, fallen banner on the floor',
'naval_win':'War vessels typical of the region return victorious into a harbour or river mouth, crews cheering',
'naval_lose':'Damaged war vessels typical of the region drift in smoke on rough water, survivors rowing away',
'ev_reform':'A ruler and learned officials study a new law on a scroll or carved tablet in a council hall',
'ev_hoftag':'A great assembly of nobles and chiefs before the ruler, lively debate',
'ev_verschwoerung':'Three nobles whisper by a single flame in a dark chamber, one looks over his shoulder',
'ev_gegenkoenig':'A rebellious noble is raised on a shield or platform by his followers and acclaimed as rival ruler',
'ev_grenzmark':'A watch post on a remote frontier, guards look out over empty country at dawn',
'ev_wanderzug':'A whole people on the move with families, animals and baggage across a wide landscape',
}
L=[]
for k,t in S.items():
    n='ev_ausfallblick' if k=='evausfallblick' else k
    for c,E in K.items():
        if c in('steppe','and','na') and k.startswith('naval'):continue
        for e,z in E.items():
            f=f'{n}_{c}_{e}1';L.append({'f':f,'p':f'{t}. Setting: {z}.'+W,'r':'16:9','g':'Kul3112','seed':zlib.crc32((f+'3').encode())%90000+1000})
    if n=='ev_ausfallblick':
        for e,z in(('a','the Roman Mediterranean around 100 BC'),('m','western Europe around 1250, mail and surcoats, stone castle'),('n','western Europe around 1640, star fortress, musketeers, trenches'),('x','Europe around 1809, bastioned fortress, shakos, long coats, siege trenches and cannon')):
            f=f'{n}_{"nap" if e=="x" else e+"1"}';L.append({'f':f,'p':f'{t}. Setting: {z}.'+W,'r':'16:9','g':'Kul3112','seed':zlib.crc32((f+'3').encode())%90000+1000})
json.dump(L,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'items3.json'),'w'),ensure_ascii=False,indent=0);print(len(L),len({x['f'] for x in L}))
