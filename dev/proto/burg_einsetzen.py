#!/usr/bin/env python3
# Setzt burg.js (ohne Node-Ende) zwischen /*BURG>*/ und /*<BURG*/ in schlacht_spiel.html ein. Nach jeder Änderung an burg.js aufrufen.
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b=open('burg.js').read();b=b[:b.index("if(typeof module")]
s=open('schlacht_spiel.html').read();a=s.index('/*BURG>*/');e=s.index('/*<BURG*/')
s=s[:a]+'/*BURG>*/\n/* Kopie von dev/proto/burg.js (Quelle dort), eingesetzt mit dev/proto/burg_einsetzen.py */\n'+b+s[e:]
open('schlacht_spiel.html','w').write(s);print('eingesetzt',len(b))
