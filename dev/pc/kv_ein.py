"""Zweites Bildpaket je Kulturraum einbinden (KV_LISTE in 008, OFF_MAN). Aus der Repo-Wurzel, danach bauen.py."""
import json,glob,os,re
p='dev/src/spiel/008_programm_weiter_weiter.js';s=open(p,encoding='utf-8',newline='').read();K=set()
Z=[]
for f in sorted(glob.glob('img/pk_kv_*.json')):
    r=os.path.basename(f)[6:-5];d={}
    for k in json.load(open(f)): e,z=re.match(rf'ev_([a-z]+)_{r}_([amn])1$',k).groups();d[e]=d.get(e,'')+z
    Z.append(f"{r}:'"+' '.join(e+':'+''.join(sorted(z)) for e,z in d.items())+"'")
t="// v507: zweites Paket je Raum (Kriegs-, Land- und Volksereignisse; Auswahl dev/pc/wahl65.py)\nconst KV_LISTE={"+",\n  ".join(Z)+"};\n"
s=re.sub(r"// v507: zweites Paket.*?\};\n",'',s,flags=re.S)
a="for(const r in KU_LISTE)PKREG['pk_ku_'+r]=KU_LISTE[r].split";assert s.count(a)==1
s=s.replace(a,t+"for(const[q,L]of[['pk_ku_',KU_LISTE],['pk_kv_',KV_LISTE]])for(const r in L)PKREG[q+r]=L[r].split")
a="/^ev_(heirat|thron|erbstreit|gelehrte|haendler|krank)$/";assert s.count(a)==1
s=s.replace(a,"/^ev_[a-z]+$/");open(p,'w',encoding='utf-8',newline='').write(s)
p='dev/src/spiel/074_daten_off_man.js';s=open(p,encoding='utf-8',newline='').read()
a=re.search(r'\["img/pk_ku_steppe\.json", \d+\]',s)[0];s=s.replace(a,a+''.join(f', ["{f}", {os.path.getsize(f)}]' for f in sorted(glob.glob('img/pk_kv_*.json')) if f'"{f}"' not in s),1);open(p,'w',encoding='utf-8',newline='').write(s)
