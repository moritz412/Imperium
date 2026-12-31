#!/usr/bin/env python3
# 31.12.: Szenen für neue Funktionen je Kulturraum, dazu Nachbesserungen aus Auftrag 70. Aufruf: python3 mach2.py -> items2.json
import json,zlib,os
OEL=' Oil painting in the style of a 19th-century academic history painting, fine painterly brushwork, muted earthy palette, adult faces, plain banners without emblems, no text, no lettering, no writing, no signature, no logos, no modern objects.'
W=OEL+' Wide cinematic 16:9 landscape format.'
P=' Head and shoulders portrait, three-quarter view, warm light from the left, plain dark brown background, dignified calm expression.'+OEL.replace(' adult faces,','')+' Vertical portrait 3:4 format.'
R={'a1':'the Roman and Hellenistic Mediterranean around 100 BC','m1':'western Europe around 1250, mail and surcoats, stone castles','n1':'western Europe around 1640, buff coats, pikes and matchlock muskets, star fortresses','nap':'Europe around 1809, shakos, long coats, muskets and field guns','orient_m1':'the Islamic Near East around 1190, lamellar and mail, turbans, mudbrick and stone walls','ostasien_m1':'Song dynasty China around 1150, lamellar armour, tiled gate towers','indien_m1':'medieval India around 1200, quilted armour, elephants, sandstone forts'}
S={
'ev_ausfall':'At night a small gate of a besieged city opens and defenders with torches rush out against the wooden siege engines of the camp, sentries raise the alarm',
'ev_ausfall_wehr':'At dawn a siege camp after a repelled night sortie, a smoking damaged siege engine, tired soldiers repairing palisades',
'ev_mine':'Miners dig a low timber-propped tunnel by lamplight beneath a city wall, carrying baskets of earth, an officer studies the props',
'ev_mine_einsturz':'A long section of city wall sinks and cracks open in a cloud of dust while soldiers in the foreground shield their eyes',
'ev_uebergabe':'City elders walk out of an open gate and offer the keys of the city on a cushion to a mounted commander, both armies waiting silently',
'ev_uebergabe_rat':'Inside a besieged town hall worried councillors debate around a table with a nearly empty grain sack and a map, evening light',
'ev_doppelring':'View from a hill over a besieged city enclosed by two rings of earthworks and towers, one facing inward and one facing outward',
'ev_scheinflucht':'Light horsemen ride away in feigned flight and turn in the saddle while pursuing cavalry lose their order, dust over a wide plain',
'ev_provinz_faellt':'Envoys of several small towns wait in line before the tent of a victorious commander to submit, a conquered capital city on the horizon',
'ev_provinz_befreit':'Townspeople welcome returning soldiers at an open city gate with branches and bread, relief on their faces',
'ev_friedensschluss':'Two delegations sign a peace over a large table map of a province, scribes and guards around them',
'ev_seeherrschaft':'A war fleet escorts merchant ships past a harbour mouth with a lighthouse at golden hour',
'ev_seesperre':'Warships block a harbour, anchored merchant ships crowd inside, anxious traders on the quay',
'ev_flusshandel':'Loaded river barges and rafts pass a town with a landing stage, porters and oxen, early morning mist',
'ev_geistesblitz':'A scholar in a study lifts his head from instruments and drawings with sudden insight, sunlight through a window',
'ev_person_wunsch':'A decorated general asks his ruler for a favour in a quiet columned chamber, the ruler listens thoughtfully',
'ev_person_bruch':'A proud governor turns his back on a messenger with a sealed order, his guards look uneasy',
}
L=[]
def add(f,p,r):
    for v in'ab':L.append({'f':f'{f}_{v}','p':p,'r':r,'g':'Neu3112','seed':zlib.crc32((f+v+'2').encode())%90000+1000})
for k,t in S.items():
    for r,z in R.items():
        if k in('ev_scheinflucht',) and r=='nap':continue
        add(f'{k}_{r}',f'{t}. Setting: {z}.'+W,'16:9')
for k,z,m,f in(('meso','Aztec noble family around 1480, indigenous Nahua Mexican features, brown skin, straight black hair','cotton tunic with a woven border and small jade ear ornaments','embroidered white cotton huipil'),('anden','Inca noble family around 1480, indigenous Andean Quechua features, bronze skin, straight black hair','woven uncu tunic with a geometric tocapu band','woven dress and a small lliclla shawl with a silver pin')):
    add(f'pt_{k}_sohn2',f'Portrait of the young son of an {z}, a schoolboy wearing a {m}, fully clothed, attentive look.'+P,'3:4');add(f'pt_{k}_tochter2',f'Portrait of the young daughter of an {z}, a schoolgirl wearing an {f}, fully clothed, attentive look.'+P,'3:4')
for k,t in(('kelt','a Gaulish hill town around 60 BC, round and rectangular timber houses with steep thatched roofs behind a rampart of timber and stone, smoke from hearths, green hills'),('german','a Germanic village around 400 AD, long low thatched timber houses and a wooden great hall at a forest edge, cattle, no church, no stone towers'),('nord','a Norse harbour settlement around 950, turf-roofed longhouses, narrow longships with single square sails on a fjord'),('rom','a Roman provincial town around 100 AD with a forum, temple, baths and an aqueduct'),('byz','a Byzantine city around 950 with domed brick churches, a harbour and land walls'),('aethiop','an Ethiopian highland town around 1200 with round thatched houses and a rock-hewn church on a green plateau')):
    add(f'st_{k}_statthalter2','Evening view over '+t+', people small in the distance.'+W,'16:9')
json.dump(L,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'items2.json'),'w'),ensure_ascii=False,indent=0);print(len(L),len({x['f'] for x in L}))
