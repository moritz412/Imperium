#!/usr/bin/env python3
"""Schreibt Änderungen, die ein Werkzeug an der gebauten Seite gemacht hat, in die Teile unter dev/src/ zurück (Gegenstück zu bauen.py).
Aufruf: python3 dev/tools/rueck.py   – vergleicht dev/imperium.html und dev/proto/schlacht_spiel.html zeilenweise mit den Teilen."""
import os,re,subprocess,sys,tempfile,bisect
D=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));Z={'schlacht':'proto/schlacht_spiel.html','imperium':'imperium.html'};G={}
lies=lambda p:open(p,encoding='utf8',newline='').read()
teil=lambda t:t.split('\n')[:-1] if t.endswith('\n') else t.split('\n')
for k,z in Z.items():
    if not os.path.exists(f'{D}/{z}'):continue
    F=[l.strip() for l in open(f'{D}/src/{k}.teile') if l.strip() and l[0]!='#'];T=[lies(f'{D}/src/{f}') for f in F];alt=''.join(T);neu=lies(f'{D}/{z}')
    if alt==neu:continue
    # Teile dürfen mitten in einer Zeile enden (Kernmarken): über Zeichenstellen statt Zeilennummern zuordnen
    with tempfile.NamedTemporaryFile('w',delete=False,encoding='utf8',newline='') as a:a.write(alt)
    h=subprocess.run(['git','diff','--no-index','--no-color','--no-ext-diff','--text','-U0',a.name,f'{D}/{z}'],capture_output=True,encoding='utf8',errors='replace').stdout;os.unlink(a.name)
    Lo=alt.split('\n');Ln=neu.split('\n');po=[0];pn=[0]
    for l in Lo:po.append(po[-1]+len(l)+1)
    for l in Ln:pn.append(pn[-1]+len(l)+1)
    gr=[0]
    for t in T:gr.append(gr[-1]+len(t))
    N=list(T);v=[0]*len(T)
    for m in reversed(list(re.finditer(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',h,re.M))):
        a,n,b,c=int(m[1]),int(m[2] or 1),int(m[3]),int(m[4] or 1)
        s=po[a-1] if n else po[a];e=min(len(alt),po[a-1+n]) if n else s
        x=neu[pn[b-1]:min(len(neu),pn[b-1+c])] if c else ''
        while s<e and x and alt[s]==x[0]:s+=1;x=x[1:]
        while e>s and x and alt[e-1]==x[-1]:e-=1;x=x[:-1]
        i=max(0,bisect.bisect_right(gr,s)-1) if e>s else max(0,bisect.bisect_left(gr,s)-1)
        j=max(i,bisect.bisect_left(gr,e)-1)
        for q in range(j,i-1,-1):   # reicht die Änderung über eine Grenze, bleibt der neue Text im ersten Teil
            u,w=max(s,gr[q])-gr[q],min(e,gr[q+1])-gr[q];N[q]=N[q][:u]+(x if q==i else '')+N[q][w:];v[q]+=1
    assert ''.join(N)==neu,'Rückschreiben passt nicht: '+z
    for f,t,n in zip(F,T,N):
        if t!=n:
            if f in G and G[f]!=n:sys.exit('Widerspruch zwischen beiden Seiten in '+f)
            G[f]=n
for f,n in G.items():
    open(f'{D}/src/{f}','w',encoding='utf8',newline='').write(n);print('geändert src/'+f)
if not G:print('nichts zurückzuschreiben')
if G:subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/bauen.py'])
