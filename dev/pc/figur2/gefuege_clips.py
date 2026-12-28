"""Übernimmt die Gefüge-Bewegungen der Probe (g_*, aus probe_b2_<art>.json, gebaut von probe_paare.py) in die Bewegungspakete des Spiels (b2_<art>.json).
Hängt nur Bilder hinten an, alte Zeilen bleiben unverändert; ein zweiter Aufruf ersetzt die g_-Clips.
Aufruf (im Ordner dev/pc/figur2):  python3 gefuege_clips.py ../../proto/figuren      danach Größen in OFF_MAN anpassen (074_daten_off_man.js)"""
import sys, json, base64, os, numpy as np
D = sys.argv[1]
CLIPS = ['g_vor', 'g_seit', 'g_deckung', 'g_stich', 'g_schulter', 'g_schieben', 'g_hieb', 'g_fall_knie', 'g_fall_seite', 'g_fall_hinten', 'g_fall_schild']
TEMPO = {'g_vor': .90, 'g_seit': .68}   # Schritttempo in m/s bei Abspielrate 1 (Gang der Probe)
for art in ('schwert', 'lang', 'speer'):
    A, B = (json.load(open(f'{D}/{p}b2_{art}.json')) for p in ('', 'probe_')); n = len(A['bones']); assert A['j'] == B['j'] and A['bones'] == B['bones']
    lies = lambda d: (np.frombuffer(base64.b64decode(d['q']), '<i2').reshape(-1, n, 4), np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(-1, 3))
    (qa, ha), (qb, hb) = lies(A), lies(B)
    alt = [c for c in A['clips'] if not c['n'].startswith('g_')]; h = max(c['row'] + c['len'] for c in alt); Q, H = [qa[:h]], [ha[:h]]; A['clips'] = alt
    for name in CLIPS:
        c = next(c for c in B['clips'] if c['n'] == name); r, l = c['row'], c['len']; Q.append(qb[r:r + l]); H.append(hb[r:r + l])
        e = {'n': name, 'row': h, 'len': l, 'loop': c['loop']}
        if name in TEMPO: e['speed'] = TEMPO[name]
        A['clips'].append(e); h += l
    A['h'] = h; b = lambda a, t: base64.b64encode(np.concatenate(a).astype(t).tobytes()).decode(); A['q'], A['hip'] = b(Q, '<i2'), b(H, '<f4')
    p = f'{D}/b2_{art}.json'; json.dump(A, open(p, 'w'), separators=(',', ':')); print(art, h, 'Bilder', os.path.getsize(p))
