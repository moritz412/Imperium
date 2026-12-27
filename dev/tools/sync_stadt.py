#!/usr/bin/env python3
# Übernimmt dev/proto/stadt.js (Bebauungsplan, Höfe, Vorstadt) in den Schlachtkern (zwischen /*STADTBAU>*/ und /*<STADTBAU*/). Nach sync_haus.py aufrufen.
import os
d=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(d+'/proto/stadt.js').read();h=h[:h.index("if(typeof module")]
p=d+'/proto/schlacht_spiel.html';t=open(p).read()
if '/*STADTBAU>*/' not in t:t=t.replace('/*<WEHR*/','/*<WEHR*/\n/*STADTBAU>*/\n/*<STADTBAU*/',1)
i=t.index('/*STADTBAU>*/')+13;j=t.index('/*<STADTBAU*/')
open(p,'w').write(t[:i]+'\n'+h+t[j:]);print('Stadtbau übernommen',len(h))
