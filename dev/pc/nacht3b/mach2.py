"""Zweite Welle: weitere Ereignisse je Kulturraum und Zeit (bisher fast nur Europa). Schluessel ev_<ereignis>_<raum>_<a|m|n>1, je zwei Saaten."""
import json,zlib
STIL=" Oil painting in the style of a 19th-century academic history painting, fine painterly brushwork, natural daylight, adult faces, muted earthy palette, no text, no lettering, no writing, no logos, no modern objects. Wide cinematic 16:9 landscape format."
Z=dict(
orient=dict(a="the Parthian and Persian Near East around 100 BC, long-sleeved robes, soft caps, trousers, mudbrick and columned halls",m="the Abbasid and Seljuk Middle East around 1150, turbans, embroidered kaftans, brick iwans with turquoise tiles",n="Ottoman Istanbul around 1650, turbans, fur-trimmed kaftans, tiled palace rooms with divans"),
china=dict(m="Song dynasty China around 1100, silk robes, black gauze hats, timber halls with paper screens",n="Qing dynasty China around 1720, embroidered silk coats, conical official hats, red lacquered halls"),
indien=dict(m="medieval South India around 1050 under the Cholas, dhotis, gold jewellery, carved granite temple halls",n="Mughal India around 1640, muslin robes, sashes and turbans, white marble pavilions with cusped arches"),
japan=dict(a="early Japan of the Kofun period around 400, simple hemp and silk garments, plank houses on posts",m="Kamakura Japan around 1250, layered court robes and samurai in lacquered armour, wooden halls with sliding doors",n="Edo Japan around 1700, kimono and hakama, tatami rooms with painted gold screens"),
afrika=dict(a="the kingdom of Aksum around 300, white cotton wraps, stone stelae and square stone houses in the highlands",m="the Mali empire around 1330, flowing robes and head wraps, mudbrick architecture with wooden beams",n="the kingdom of Benin and the Akan states around 1650, bright woven cloth, brass ornaments, carved wooden veranda pillars"),
meso=dict(a="the classic Maya lowlands around 400, feather headdresses, woven cotton, painted stucco palaces in the jungle",m="the Aztec capital Tenochtitlan around 1450, cotton cloaks tied at the shoulder, feather ornaments, white terraces by the lake",n="an Andean highland town around 1700, woven ponchos and shawls, stone foundations of Inca walls beneath adobe houses"),
steppe=dict(a="the Scythian and Xiongnu steppe around 150 BC, felt coats, pointed caps, horses and wagons, felt tents",m="the Mongol steppe around 1250, long deels with sashes, fur-trimmed caps, large white felt gers",n="the Kazakh and Dzungar steppe around 1700, quilted coats, fur hats, felt yurts and matchlock guns on pegs"),
nord=dict(a="Celtic and Germanic northern Europe around 100 BC, checked wool cloaks, gold torcs, thatched timber longhouses",m="Scandinavia around 1050, wool tunics and cloaks with brooches, carved timber halls by a fjord",n="Scandinavia and the Baltic around 1660, dark wool coats and white collars, timber-framed rooms with tiled stoves"))
E=dict(
feldherr="A victorious army commander on horseback on a low hill, his officers and standard bearers around him, his troops resting in the valley behind",
ernte="A rich harvest: men and women cutting and binding the local staple crop, full baskets, carts and pack animals, golden late afternoon",
conq="An army enters a surrendered town through its open gate, the town elders wait with bowed heads and offer the keys or gifts, townspeople watch silently",
lost="A defeated garrison leaves its town in a long tired column at dusk, families with bundles on their backs, smoke far behind them",
unrest="An angry crowd of townspeople argues with officials in front of a public building, raised hands, worried guards",
revolt="Armed peasants and townsmen gather at night with torches and simple weapons, a leader speaks to them from a cart",
ueberfall="Raiders on the horizon ride down on a village, villagers drive animals and children behind a fence, alarm and dust, no wounds shown",
seuche="A town under a plague: empty street, closed shutters, a physician visits a house, a priest or elder prays, muted grey light, no corpses",
soeldner="A band of foreign mercenaries with mixed equipment negotiates pay with a treasurer who counts coins on a table",
triumph="A triumphal procession through the capital, the ruler greets the cheering crowd, captured standards are carried past",
feuer="A great fire in the town at night, people form a chain with buckets from the well, sparks above the roofs",
denker="A single thinker or poet alone in contemplation at a window or in a garden with writing materials, quiet morning light")
fehlt=dict(china=dict(a="Han dynasty China around 100 BC, layered silk robes, black caps, red-black lacquered timber halls"),indien=dict(a="Mauryan India around 250 BC, draped cotton garments, turbans, carved wooden pillars and polished stone"))
R=[]
for e,p in E.items():
    for r,ze in Z.items():
        ze=dict(fehlt.get(r,{}),**ze)
        for z,w in ze.items():
            if r in('china','indien') and z=='a' and False: continue   # schon da
            k=f"ev_{e}_{r}_{z}1"
            for s in 'ab': R.append(dict(f=f"{k}_{s}",p=f"{p}. Setting: {w}.{STIL}",r="16:9",g="Kultur3",seed=zlib.crc32((k+s).encode())%100000))
json.dump(R,open('dev/pc/nacht3b/items2.json','w'),indent=0);print(len(R))
