#!/usr/bin/env python3
# Übernimmt dev/proto/wehr.js in den Schlachtkern (zwischen /*WEHR>*/ und /*<WEHR*/). Quelle der Stadtmauer ist immer wehr.js.
import os
d=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(d+'/proto/wehr.js').read();h=h[:h.index("if(typeof module")]
p=d+'/proto/schlacht_spiel.html';t=open(p).read();i=t.index('/*WEHR>*/')+9;j=t.index('/*<WEHR*/')
open(p,'w').write(t[:i]+'\n'+h+t[j:]);print('Stadtmauer übernommen',len(h))
