import re,os
p='dev/src/spiel/074_daten_off_man.js';s=open(p,encoding='utf-8',newline='').read();n=0
def f(m):
    global n
    if not os.path.exists(m[1]): return m[0]
    g=os.path.getsize(m[1]);n+=g!=int(m[2]);return f'["{m[1]}", {g}]'
s=re.sub(r'\["((?:img|audio|snd)/[^"]+)", (\d+)\]',f,s);open(p,'w',encoding='utf-8',newline='').write(s);print('Größen angepasst',n)
