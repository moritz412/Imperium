"""PC-Auftrag 29.12.: Gesichter und Stoffe als Vorlagen fuer die Figuren (wie Moritz' Gemini-Bilder).
python3 dev/pc/gesichter/bauen.py  ->  gesichter/items.json (Koepfe) und gesichter/stoffe_items.json
Auswertung in der Cloud: Gesichtspunkte messen, die beste Saat je Kopf waehlen, mit dev/pc/figur2/kopf3d auf den 3D-Kopf legen. Alle Personen sind erfunden und erwachsen."""
import json,os
H=os.path.dirname(os.path.abspath(__file__))
K='Front view portrait photograph of {}, head perfectly straight and centered, looking directly into the camera, neutral relaxed expression, mouth closed, eyes open, both ears visible, bare neck and shoulders, short hair combed away from the face, very soft even diffuse studio light without shadows, plain light grey background, natural skin with pores and small imperfections, sharp focus, 85mm lens, realistic color photograph. Square format, the whole head fits in the frame with space above.'
L=[('m_nord_alt','a weathered 58 year old Scandinavian man with grey short beard, deep wrinkles and pale freckled skin'),('m_germ_jung','a 24 year old northern German man with blond stubble and fair skin'),
('m_kelt_rot','a 35 year old Irish man with short red beard, freckles and light eyes'),('m_ital_alt','a 60 year old Italian man, clean shaven, receding grey hair, strong nose, lined tanned face'),
('m_griech','a 38 year old Greek man with short dark full beard and olive skin'),('m_iber','a 30 year old Spanish man with dark stubble and tanned skin'),
('m_berber','a 34 year old Berber man from the Atlas mountains with short black beard and light brown skin'),('m_arab','a 42 year old Arab man with trimmed black beard and brown skin'),
('m_pers','a 36 year old Persian man with dark moustache, short beard and olive skin'),('m_westafr','a 32 year old West African man from Ghana with very short hair and dark brown skin'),
('m_habescha','a 40 year old Ethiopian man with short beard, narrow face and brown skin'),('m_nub','a 28 year old Sudanese man, clean shaven, very dark skin'),
('m_ind','a 45 year old Indian man with full moustache and medium brown skin'),('m_han','a 33 year old Han Chinese man, clean shaven, light skin'),
('m_jap_alt','a 55 year old Japanese man with thin grey moustache and lined face'),('m_kor','a 29 year old Korean man, clean shaven'),
('m_mongol','a 40 year old Mongolian man with broad wind-burnt cheeks and thin moustache'),('m_meso','a 35 year old Maya man from Yucatan, clean shaven, reddish brown skin'),
('m_and','a 48 year old Quechua man from Peru, clean shaven, sun-tanned skin with wrinkles'),('m_prae','a 50 year old Lakota man, clean shaven, strong cheekbones, lined brown skin'),
('f_med','a 34 year old Italian woman with dark hair tied back, olive skin, no makeup'),('f_nord','a 30 year old Scandinavian woman with blond hair tied back, fair skin, no makeup'),
('f_afr','a 36 year old West African woman with short hair, dark brown skin, no makeup'),('f_ost','a 32 year old Chinese woman with black hair tied back, no makeup'),
('f_ind','a 40 year old Indian woman with black hair tied back, brown skin, no makeup'),('f_alt','a 62 year old southern European woman with grey hair tied back, wrinkled tanned face, no makeup')]
S='Flat top-down scan of {}, fills the whole square frame edge to edge, even diffuse light, no shadows, no folds, no objects, uniform scale, seamless repeating texture, sharp fine detail, realistic photograph. Square format.'
T=[('leinen','undyed handwoven linen cloth, off-white, visible irregular threads'),('wolle_grau','coarse handwoven brown-grey wool cloth, slightly felted'),('wolle_waid','handwoven wool cloth dyed with woad, faded blue'),
('wolle_ocker','handwoven wool cloth dyed ochre yellow with weld, slightly uneven'),('wolle_krapp','handwoven wool cloth dyed madder red, slightly faded'),('wolle_gruen','handwoven wool cloth dyed dull green'),
('leder_braun','worn vegetable-tanned brown leather with scratches and creases'),('leder_dunkel','old dark greased leather with cracks'),('kette','riveted iron chain mail, small round rings in regular rows'),
('bronze','hammered bronze sheet with brown patina and fine scratches'),('eisen','hammered iron plate, dull grey with fine scratches and traces of rust'),('schildholz','old painted wooden shield planks, dark red paint worn off at the grain'),
('fell_schimmel','short coat of a white grey horse, hair lying in one direction'),('fell_rappe','short coat of a black horse, hair lying in one direction, soft sheen'),('fell_fuchs','short coat of a chestnut horse, hair lying in one direction, soft sheen')]
def bau(L,P,n,g):return [{'f':f'{k}_s{q+1}','p':P.format(t),'r':'1:1','g':g,'seed':4100+i*10+q} for i,(k,t) in enumerate(L) for q in range(n)]
if __name__=='__main__':
    for f,x in(('items.json',bau(L,K,3,'Gesichter2912')),('stoffe_items.json',bau(T,S,2,'Stoffe2912'))):json.dump(x,open(os.path.join(H,f),'w'),ensure_ascii=False,indent=1);print(f,len(x))
