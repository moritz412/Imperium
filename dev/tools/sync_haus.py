#!/usr/bin/env python3
# Übernimmt dev/proto/haus.js in den Schlachtkern (zwischen /*HAUS>*/ und /*<HAUS*/). Quelle der Häuser ist immer haus.js.
import os
d=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(d+'/proto/haus.js').read();h=h[:h.index("if(typeof module")]
p=d+'/proto/schlacht_spiel.html';t=open(p).read();i=t.index('/*HAUS>*/')+9;j=t.index('/*<HAUS*/')
open(p,'w').write(t[:i]+'\n'+h+t[j:]);print('Häuser übernommen',len(h))
