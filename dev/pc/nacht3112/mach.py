#!/usr/bin/env python3
# 31.12.: Porträts für Frauen und Kinder am Hof, Glaubensbund neu, Stadtansichten hinter den Statthaltern. Aufruf: python3 mach.py -> items.json (Ordner 63_hofportraets)
import json,zlib,os
OEL=' Oil painting in the style of a 19th-century academic history painting, fine painterly brushwork, muted earthy palette, no text, no lettering, no writing, no logos, no modern objects.'
P=' Head and shoulders portrait, three-quarter view, warm light from the left, plain dark brown background, dignified calm expression.'+OEL+' Vertical portrait 3:4 format.'
W=OEL+' Wide cinematic 16:9 landscape format.'
K={ # Kultur: (Frau jung, Frau alt, Kinder), Beschreibung
'rom':('Roman','around 50 BC','stola and palla over a tunic, hair parted and gathered in a low knot, small gold earrings','linen tunic with a bulla amulet'),
'griech':('Hellenistic Greek','around 280 BC','fine pleated chiton and himation, hair in a melon coiffure with a ribbon','short simple chiton'),
'kelt':('Celtic Gaulish','around 60 BC','chequered woollen dress, bronze torc, long braided reddish hair','chequered woollen tunic with a bronze brooch'),
'german':('Germanic','around 450 AD','woollen peplos dress with paired silver bow brooches and amber beads, long braided blond hair','plain woollen tunic with a leather belt'),
'nord':('Norse','around 900 AD','apron dress with two oval bronze brooches and glass beads, headscarf','woollen tunic with woven trim'),
'mittel':('Western European noble','around 1250','fitted woollen gown with a fur-lined mantle, white veil and barbette','woollen cotte with an embroidered collar'),
'byz':('Byzantine','around 1000','silk dalmatic with embroidered hem, pearl pendants, veil','silk tunic with gold-thread bands'),
'ost':('Slavic and Rus','around 1100','embroidered linen dress, fur-trimmed mantle, headband with silver temple rings','embroidered linen shirt with a red belt'),
'orient':('Persian and Arab court','around 1200','layered silk robe with patterned borders, light veil over dark hair, gold necklace','striped silk robe and small cap'),
'aegypt':('Ptolemaic Egyptian','around 150 BC','fine white linen dress, broad beaded collar, dark braided hair','white linen tunic and bead necklace'),
'indien':('Indian court','around 1000','silk sari with gold border, jewelled necklace, dark hair with jasmine flowers','cotton tunic with a coloured sash'),
'china':('Chinese court','around 750','layered silk hanfu, elegant upswept hair with jade hairpins','silk robe with cross collar'),
'japan':('Japanese court','around 1150','layered silk kimono in muted colours, long straight black hair','simple silk kimono'),
'korea':('Korean court','around 1100','silk jeogori and chima, neatly parted hair with a jade pin','silk jacket with ribbon ties'),
'steppe':('Mongol','around 1250','fur-trimmed silk deel, tall headdress, coral and silver ornaments','quilted deel with a fur cap'),
'afrika':('West African Mali','around 1330','indigo cotton wrapper with gold jewellery and a wrapped headcloth','woven cotton tunic with beads'),
'aethiop':('Ethiopian highland','around 1200','white cotton dress with coloured woven border, silver cross necklace','white cotton tunic with coloured border'),
'meso':('Aztec noble','around 1480','embroidered cotton huipil, turquoise ear ornaments, braided black hair','cotton tunic with woven border'),
'anden':('Inca noble','around 1480','fine woven anacu dress, lliclla mantle fastened with a silver tupu pin','woven uncu tunic with geometric pattern'),
'sea':('Khmer court','around 1150','silk wrap and draped shawl, gold necklace, dark hair in a topknot','cotton wrap and simple shirt'),
'neuzeit':('Western European noble','around 1600','dark velvet gown with a white lace ruff, pearls','dark doublet with a white collar'),
'napoleon':('European noble','around 1805','high-waisted muslin gown with a cashmere shawl, curled hair','short jacket with an open white collar'),
}
L=[]
def add(f,p,r,g):
    for v in'ab':L.append({'f':f'{f}_{v}','p':p,'r':r,'g':g,'seed':zlib.crc32((f+v).encode())%90000+1000})
for k,(v,z,fr,ki) in K.items():
    add(f'pt_{k}_frau',f'Portrait of an adult {v} noblewoman of about 30, {z}, wearing {fr}.'+P,'3:4','Hof3112')
    add(f'pt_{k}_dame',f'Portrait of an elderly {v} noblewoman of about 62 with grey hair and a lined, clever face, {z}, wearing {fr}.'+P,'3:4','Hof3112')
    add(f'pt_{k}_sohn',f'Portrait of the young son of a {v} ruling family, a schoolboy, {z}, wearing {ki}, fully clothed, attentive look.'+P,'3:4','Hof3112')
    add(f'pt_{k}_tochter',f'Portrait of the young daughter of a {v} ruling family, a schoolgirl, {z}, wearing {ki}, fully clothed, attentive look.'+P,'3:4','Hof3112')
for n,t in(('glaube1','Two rulers in long robes clasp hands before the open bronze doors of a temple, priests with plain incense burners at both sides, plain undecorated ochre and white banners without any emblem, morning light through the doorway'),('glaube2','Envoys of two faiths seal an alliance over an altar with olive branches and oil lamps in a columned hall, no flags, no emblems')):
    add('ev_glaubensbund_'+n,t+'.'+W,'16:9','Hof3112')
S={'china':'a walled Chinese provincial city around 1100 with tiled roofs, a drum tower and a canal','japan':'a Japanese castle town around 1580 with a white keep above wooden streets','korea':'a Korean walled town around 1400 beneath green hills','indien':'an Indian temple city around 1100 with stepped tanks and carved towers','orient':'a Persian city around 1150 with a turquoise dome, bazaar roofs and gardens','steppe':'a Mongol tent capital around 1250 with a wooden palace and herds','mittel':'a western European walled town around 1300 with a church tower, timber houses and a river bridge','ost':'a Rus city around 1100 with timber walls and onion-domed churches above a river','nord':'a Norse harbour town around 950 with longhouses and ships','afrika':'a West African city around 1330 with mud-brick towers and a busy market','meso':'a Mesoamerican lake city around 1480 with stepped pyramids and causeways','anden':'an Inca mountain town around 1480 with stone terraces','sea':'a Khmer city around 1150 with lotus towers and reservoirs','neuzeit':'a star-fortress city around 1640 with gabled houses and a cathedral','napoleon':'a European capital around 1805 with avenues, domes and a stone bridge','kelt':'a Gaulish hill town around 60 BC with thatched houses and timber-laced ramparts','german':'a Germanic village with a great hall around 450 AD at a forest edge'}
for k,t in S.items():add(f'st_{k}_statthalter','Evening view from a palace terrace over '+t+', people small in the distance.'+W,'16:9','Hof3112')
json.dump(L,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'items.json'),'w'),ensure_ascii=False,indent=0);print(len(L),len({x['f'] for x in L}))
