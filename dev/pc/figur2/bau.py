"""python3 bau.py <koerperordner> <ausgabe> <kit|alle> [...]"""
import sys, os, time, traceback
O, AUS = sys.argv[1:3]; W = sys.argv[3:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kits, backen2 as B
for n in (list(kits.K) if W == ['alle'] else W):
    t = time.time(); print(n)
    try: f = kits.baue(n, O); B.backe(f, 1024, 32); B.stufen(f); B.schreibe(f, n, AUS, f.art); print('  ', round(time.time() - t), 's')
    except Exception: traceback.print_exc()
