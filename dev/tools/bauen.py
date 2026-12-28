#!/usr/bin/env python3
"""Setzt dev/src/ zu den beiden Seiten zusammen: dev/imperium.html (Spiel) und dev/proto/schlacht_spiel.html (Testseite der Schlacht).
Reihenfolge steht in dev/src/*.teile. Beide Dateien sind Erzeugnisse: nie von Hand ändern, sie liegen nicht im Repo.
Aufruf (Ordner egal): python3 dev/tools/bauen.py [--pruef]   --pruef: nur vergleichen, Ende 1 bei Abweichung"""
import os,sys
D=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));Z={'imperium':'imperium.html','schlacht':'proto/schlacht_spiel.html'};aus=0
lies=lambda p:open(p,encoding='utf8',newline='').read()
gen=set()
for k,z in Z.items():
    L=[l.strip() for l in open(f'{D}/src/{k}.teile',encoding='utf8') if l.strip() and not l.startswith('#')]
    dop=[f for f in set(L) if L.count(f)>1];fehlt=[f for f in L if not os.path.exists(f'{D}/src/{f}')]
    if dop or fehlt:sys.exit(f'{k}.teile: doppelt {dop} fehlt {fehlt}')
    T=[]
    for f in L:
        t=lies(f'{D}/src/{f}')
        T.append(t)
    s=''.join(T);gen|=set(L);alt=lies(f'{D}/{z}') if os.path.exists(f'{D}/{z}') else None
    if alt==s:print(z,'unverändert');continue
    if '--pruef' in sys.argv:print(z,'WEICHT AB: von Hand geändert oder nicht gebaut');aus=1;continue
    open(f'{D}/{z}','w',encoding='utf8',newline='').write(s);print(z,'gebaut',round(len(s.encode())/1e6,2),'MB',len(L),'Teile')
frei=[os.path.relpath(os.path.join(a,f),D+'/src') for a,_,F in os.walk(D+'/src') for f in F if f.endswith(('.js','.css','.html'))]
frei=[f for f in frei if f.replace(os.sep,'/') not in gen]
if frei:print('In keiner Liste:',*frei)
sys.exit(aus)
