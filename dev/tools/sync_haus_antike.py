#!/usr/bin/env python3
# Übernimmt dev/proto/haus_antike.js in den Schlachtkern (zwischen /*HAUSAN>*/ und /*<HAUSAN*/). Nutzt HAUS (vorher sync_haus.py).
import os
d=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(d+'/proto/haus_antike.js').read();h=h[:h.index("if(typeof module")]
p=d+'/proto/schlacht_spiel.html';t=open(p).read()
if '/*HAUSAN>*/' not in t:t=t.replace('/*<HAUS*/','/*<HAUS*/\n/*HAUSAN>*/\n/*<HAUSAN*/',1)
i=t.index('/*HAUSAN>*/')+11;j=t.index('/*<HAUSAN*/')
open(p,'w').write(t[:i]+'\n'+h+t[j:]);print('Antike Häuser übernommen',len(h))
