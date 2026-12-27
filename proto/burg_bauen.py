#!/usr/bin/env python3
# Baut burg.html + haus.js + burg.js zu einer eigenständigen Seite (burg_web/index.html); three.js kommt von cdnjs
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('burg.html').read()
def ohne_node(n):
    j=open(n).read();return j[:j.index("if(typeof module")]
def r(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b)
r('<!doctype html><meta charset=utf-8>','<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">')
r('<title>Höhenburg</title>','<title>Höhenburg im Hochmittelalter</title><meta name="claude:search" content="Drehbare 3D-Ansicht einer deutschen Höhenburg um 1250 mit Halsgraben, Zugbrücke, Zwinger, Vorburg, Palas und Bergfried. Probe für ein Strategiespiel. Ein Finger dreht, zwei Finger zoomen und schieben.">')
r('</style>','</style></head>')
r('<script src="../limes/lib/three.min.js"></script><script src="haus.js"></script><script src="burg.js"></script>',
  '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script><script>'+ohne_node('haus.js')+'</script><script>'+ohne_node('burg.js')+'</script>')
os.makedirs('burg_web',exist_ok=True)
open('burg_web/index.html','w').write(h+'</body></html>\n');print(len(h))
