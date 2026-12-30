"""Dritte Welle (30.12.): Korea, Suedostasien, Nordamerika; alle 18 Ereignisse. Lehren aus Welle 1/2: Hochzeit ohne Musiker, Ueberfall zu Fuss (Reiter schwebten), Altamerika ohne Pferde, Raeder, Muenzen."""
import json,zlib,os,sys
src=open(os.path.dirname(os.path.abspath(__file__))+'/mach2.py',encoding='utf-8').read();G={};i=src.index('STIL=');exec('import json,zlib\n'+src[i:src.index('\nR=[]')],G);STIL,E=G['STIL'],dict(G['E'])
E.update(heirat="A quiet dynastic wedding: bride and groom, both adults, bow to each other while two families stand on either side with folded hands and a few wrapped gifts",
 thron="An empty seat of power in the ruler's hall, several adult claimants and nobles in tense silence around it, guards at the entrance",
 erbstreit="Two adult brothers of the ruling house in a bitter dispute before their elders, one pointing accusingly, supporters gathering behind each of them",
 gelehrte="Scholars at work, one old teacher explaining a finding to a small attentive circle, writing materials and instruments on low tables, daylight from the side",
 haendler="Foreign merchants arriving with loaded boats and spreading out goods before local buyers, lively bargaining",
 krank="A ruler lying ill on a mat at dusk, a healer feeling the pulse, worried family waiting in the background, a single small oil flame",
 ueberfall="Raiders on foot with spears run out of the forest toward a village, villagers hurry behind a fence, alarm and dust, no wounds shown",
 seuche="A village under a plague: empty lane, a healer with herbs visits a house, an elder prays, muted grey light, no corpses",
 feldherr="A victorious army commander on foot on a low hill, his officers and standard bearers around him, his troops resting in the valley behind")
Z=dict(korea=dict(a="the Korean kingdom of Goguryeo around 400, belted jackets and wide trousers, feathered caps, timber halls with tiled roofs",m="Goryeo Korea around 1150, pale silk robes, black horsehair hats, halls with green and red painted beams",n="Joseon Korea around 1700, white hanbok, wide black horsehair hats, houses with paper windows and raised wooden floors"),
 sea=dict(a="early mainland Southeast Asia around 300, wrapped cotton cloths, bronze drums, bamboo houses on stilts by a river",m="the Khmer empire of Angkor around 1180, draped cloths, gold armlets, sandstone temple towers and wooden palaces among palms",n="Siam at Ayutthaya around 1680, silk sashes, pointed gilded hats, teak pavilions with steep layered roofs on canals"),
 na=dict(a="the Hopewell people of the Ohio valley around 100, hide and woven plant-fibre clothing, copper and shell ornaments, bark-covered houses and earthen mounds in the forest",m="the Mississippian town of Cahokia around 1150, woven cloaks, shell necklaces, thatched houses and great flat-topped earthen mounds",n="a Haudenosaunee town around 1680, bark longhouses, wool blankets and deerskin, wampum belts, wooden palisade and maize fields"))
NA=dict(thron="The empty seat of a deceased chief in the council house, several leaders in tense silence around it",gelehrte="An old teacher explains the meaning of a woven belt to a small attentive circle around the fire",haendler="Traders arrive in canoes and spread out furs, copper and shells before the townspeople, lively bargaining",
 soeldner="Warriors of an allied nation sit with the chiefs and discuss terms over a gift of furs and shell strings",denker="An old thinker sits alone on a hill above the river in quiet morning light",ernte="A rich maize harvest: women and men carry full baskets of maize, beans and squash, golden late afternoon",
 conq="Warriors enter a surrendered town through its open palisade, the elders wait calmly and offer gifts, townspeople watch silently",revolt="Townspeople gather at night with torches around the fire, a speaker stands on a tree stump",feuer="A great fire among the houses at night, people form a chain with clay vessels from the river, sparks above the roofs",
 triumph="Returning warriors walk through the town, the chief greets them, people line the way",unrest="An angry crowd of townspeople argues with the chiefs in front of the council house")
R=[]
for e,p in E.items():
    for r,ze in Z.items():
        for z,w in ze.items():
            q=NA.get(e,p) if r=='na' else p;k=f'ev_{e}_{r}_{z}1';x=' No horses, no wheels, no coins.' if r=='na' else ''
            for s in 'ab': R.append(dict(f=f'{k}_{s}',p=f'{q}. Setting: {w}.{x}{STIL}',r='16:9',g='Kultur5',seed=zlib.crc32((k+s).encode())%100000))
json.dump(R,open(sys.argv[1],'w'),indent=0);print(len(R),len({x['f'] for x in R}))
