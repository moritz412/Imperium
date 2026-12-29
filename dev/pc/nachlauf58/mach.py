import json,sys
S=" Oil painting in the style of a 19th-century academic history painting, fine painterly brushwork, natural daylight, adult faces, muted earthy palette, no text, no lettering, no writing, no logos, no modern objects."
F={'16:9':" Wide cinematic 16:9 landscape format.",'1:1':" Square 1:1 format, single clear subject in the centre."}
M={
'av_ruler_tikal_x1':('1:1',"Portrait of a Maya king of Tikal around 700, broad calm human face with rounded ears covered by large round jade ear discs, tall headdress of green quetzal feathers and carved jaguar head, heavy jade collar, white limestone temple in the haze behind"),
'mil_samurai_x1':('16:9',"Japanese samurai around 1180 on horseback in lacquered lamellar armour laced with red and blue silk, long asymmetric bows, plain red and white pennants, wooden gate with a thatched roof, pine trees and a misty mountain"),
'mil_legion_x1':('16:9',"Roman legionaries of the late republic marching in close order on a dusty road, each man carries a tall curved rectangular red shield and a javelin, chain mail, bronze helmets with cheek guards, a bare bronze eagle standard, dry hills"),
'hs_latium_x1':('16:9',"Republican Rome around 200 BC, brick and plaster houses with flat terracotta tile roofs, a low temple with painted wooden columns on a rocky hill, a wooden bridge over the muddy Tiber, men in white togas on a dirt road, umbrella pines"),
'ev_gelehrte_a1':('16:9',"Greek scholars around 250 BC in an open colonnade, bearded men in draped himations unrolling long papyrus scrolls on a stone bench, a bronze armillary sphere, shelves with round scroll ends, blue sea between the columns"),
'ev_lost_a2':('16:9',"An ancient Mediterranean town of about 200 BC taken by the enemy, families with bundles and a donkey leaving through a stone gate, low flat-roofed mudbrick houses, black smoke from burning wooden roofs, foreign spearmen with round shields on the wall"),
'battle_win_a2':('16:9',"Victorious Hellenistic soldiers around 200 BC on a dry plain, living brown cavalry horse held by its rider, spearmen in linen armour raising round bronze shields, captured shields piled on the grass, evening light, bare hills"),
'fam_zwist_a1':('16:9',"Two royal brothers of a Hellenistic house around 250 BC shouting at each other across a low marble table with a map on papyrus, embroidered cloaks, white ribbon diadems, an old mother between them, painted red plaster wall with columns"),
'amb_wahl_a1':('16:9',"A Hellenistic king around 250 BC with a white ribbon diadem standing on a palace terrace at dawn, looking over a harbour with oared galleys and a plain with marching troops, two advisers wait behind him"),
'amb_wahl_n1':('16:9',"A monarch around 1750 in a plain blue coat standing at a tall window of a study, hand on a brass globe seen from behind, below in the courtyard a regiment parades and cranes stand at an unfinished building"),
'amb_wertung_a1':('16:9',"Ancient stonemasons around 200 BC finishing a tall marble victory monument with carved figures of soldiers and ships, an old king in a himation watching from below, citizens and children around, warm evening light"),
'fam_exil_a1':('16:9',"A banished Carthaginian nobleman around 250 BC in a plain travelling cloak boarding a small merchant ship with one square sail and a painted eye on the bow, a servant carries a chest, relatives watch silently from the stone quay, dawn"),
'ke_ketten_n1':('16:9',"Convicts around 1780 in torn linen shirts, long trousers and wooden clogs, chained at the ankles, breaking stones for a fortress wall, a guard in a tricorne and long coat with a musket, grey morning"),
}
L=[]
for k,(r,p) in M.items():
    for i,s in enumerate('cdef'): L.append(dict(f=f'{k}_{s}',p=p+'.'+S+F[r],r=r,g='Nachlauf58',seed=61000+len(L)*37))
json.dump(L,open(sys.argv[1],'w'),indent=0);print(len(L))
