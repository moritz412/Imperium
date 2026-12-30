"""Nachlieferung fuer die Luecken aus Welle 3 (mach3.py): Voelker genauer beschrieben, Hochzeiten ohne weisse Kleider, keine Europaeer. python3 mach4.py <items.json>"""
import json,zlib,os,sys,re
H=os.path.dirname(os.path.abspath(__file__));src=open(H+'/mach3.py',encoding='utf-8').read().split('\nR=[]')[0].replace("__file__","'"+H+"/mach3.py'");exec(src)
sys.path.insert(0,H+'/..');import wahl66
MENSCH=dict(na=" All people are Native American: black hair, brown skin, clean-shaven faces, no beards, no Europeans, no robes.",korea=" All people are Korean.",sea=" All people are Southeast Asian: black hair, brown skin, clean-shaven faces, no Europeans, no Romans, no suits.")
HEIR=dict(korea="bride in a colourful red and green silk hanbok with a small ornate crown, groom in a dark blue court robe",sea="bride in a gold-patterned silk skirt and sash with golden headdress and flowers, groom in patterned silk with gold armlets",na="bride in a decorated deerskin dress with shell beads, groom in decorated deerskin with a feather in his black hair")
DOPPEL=dict(E);R=[]
for r,ze in Z.items():
    da={(q.split(' ',1)[0],x.split()[0]) for q in wahl66.W[r].split(';') for x in q.split(' ',1)[1].split(',')}
    for e,p in E.items():
        for z,w in ze.items():
            if (e,z) in da: continue
            q=NA.get(e,p) if r=='na' else p
            if e=='heirat': q=f"A quiet dynastic wedding in traditional dress: {HEIR[r]}, no white dress, no veil, they bow to each other while both families watch"
            k=f'ev_{e}_{r}_{z}1';x=' No horses, no wheels, no coins, no tipis.' if r=='na' else ''
            for s in 'cdef': R.append(dict(f=f'{k}_{s}',p=f'{q}. Setting: {w}.{MENSCH[r]}{x}{STIL}',r='16:9',g='Kultur6',seed=zlib.crc32((k+s).encode())%100000))
json.dump(R,open(sys.argv[1],'w'),indent=0);print(len(R))
