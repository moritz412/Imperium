#!/usr/bin/env python3
"""Einmalig: zerlegt dev/imperium.html und dev/proto/schlacht_spiel.html in dev/src/. Reine Textschnitte an Zeilengrenzen, nichts wird umformuliert.
Danach ist dev/src/ die Quelle, bauen.py setzt beide Seiten Byte für Byte wieder zusammen. Aufruf in dev/: python3 tools/struktur/zerlegen.py"""
import re,os,shutil,sys,unicodedata
D=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));S=D+'/src'
lies=lambda p:open(D+'/'+p,encoding='utf8',newline='').read()
I,P=lies('imperium.html'),lies('proto/schlacht_spiel.html')
MARK=[('/*ESCH-CSS-BEGIN*/','/*ESCH-CSS-END*/','css'),('<!--ESCH-DEFS-BEGIN-->','<!--ESCH-DEFS-END-->','defs.html'),('<!--ESCH-DOM-BEGIN-->','<!--ESCH-DOM-END-->','dom.html'),('//ESCH-KERN-BEGIN','//ESCH-KERN-END','js')]
def slug(t):
    t=re.sub(r'\([^)]*\)|„|“|v\d{2,3}\b|\d{1,2}\.\d{1,2}\.(\d{4})?','',t.lower())
    for a,b in zip('äöüß',('ae','oe','ue','ss')):t=t.replace(a,b)
    t=unicodedata.normalize('NFKD',t).encode('ascii','ignore').decode();t=re.split(r'[:.;–]',t)[0] or t
    w=[x for x in re.findall(r'[a-z0-9]+',t) if x not in('und','der','die','das','je','mit','fuer','im','in','auf','aus','ein','eine','von','den','paket','stufe','phase')]
    return '_'.join(w[:4])[:34] or 'teil'
BAN=re.compile(r'^(?:/\*|//) ?([=\-]{4,}) ?(.*)$')
def titel(L,i):
    m=BAN.match(L[i]);t=re.sub(r'[=\-*/]{3,}.*$','',m[2]).strip(' */')
    if not t and i+1<len(L):t=L[i+1].strip(' */=-')
    return t[:110]
ZIEL,MAX,LANG=36000,70000,20000
def teile(txt,name0):
    """-> Liste (titel, text); schneidet an Überschriften, große Datenzeilen kommen in eigene Teile"""
    L=txt.split('\n');L=[x+'\n' for x in L[:-1]]+([L[-1]] if L[-1] else []);out=[];cur=[];n=0;t=name0
    def ab(neu):
        nonlocal cur,n,t
        if cur:out.append((t,''.join(cur)))
        cur=[];n=0;t=neu
    for i,l in enumerate(L):
        if len(l)>LANG:
            alt=t;ab('');m=re.search(r'(?:const|let|var|window\.)\s*(\w+)',l);out.append(('daten '+(m[1] if m else 'block'),l));t=alt+' weiter';continue
        m=BAN.match(l)
        if m and n and (('=' in m[1] and n>ZIEL) or n>MAX or ('=' in m[1] and len(m[1])>12 and n>ZIEL*.6)):ab(titel(L,i))
        elif m and not n:t=titel(L,i) or t
        elif n>MAX*1.15 and re.match(r'(?:async )?function (\w+)\(',l):ab(t.replace(' weiter','')+' weiter')
        cur.append(l);n+=len(l)
    ab('');return out
def region(s):
    """imperium.html ohne Kern in Bereiche nach style/script/HTML zerlegen"""
    out=[];pos=0
    for m in re.finditer(r'<style[^>]*>\n|</style>\n|<script[^>]*>\n|</script>\n',s):
        g=m[0]
        if g.startswith('</'):out.append((art,s[pos:m.start()]));pos=m.start();art='html'
        else:out.append(('html',s[pos:m.end()]));pos=m.end();art='css' if 'style' in g else 'js'
    out.append(('html',s[pos:]));return [(a,t) for a,t in out if t]
if os.path.exists(S):shutil.rmtree(S)
man={'imperium':[],'schlacht':[]};nr={};inhalt={}
def neu(ordner,t,txt,ext):
    nr[ordner]=nr.get(ordner,0)+1;p=f"{ordner}/{nr[ordner]:03d}_{slug(t)}.{ext}";inhalt[p]=txt;return p
kern={}
for a,b,k in MARK:
    x=[s[s.index(a)+len(a):s.index(b)] for s in(I,P)]
    assert x[0]==x[1],'Schlachtkern nicht abgeglichen: '+k
    kern[k]=[neu('schlacht',t,tx,k) for t,tx in(teile(x[0],'kern') if k in('js','css') else [('kern '+k,x[0])])]
def seite(s,ziel,ordner):
    pos=0;st=[]
    for a,b,k in sorted(MARK,key=lambda m:s.index(m[0])):
        i,j=s.index(a)+len(a),s.index(b);st.append(('t',s[pos:i]));st.append(('k',k));pos=j
    st.append(('t',s[pos:]))
    # Bereichsart über die Schnitte hinweg mitführen: Schnitt mitten in style/script bleibt in dieser Art
    voll=s;offs=0;karte=[]
    for art,t in region(s):karte.append((offs,offs+len(t),art));offs+=len(t)
    p=0
    for typ,x in st:
        if typ=='k':
            for f in kern[x]:man[ziel].append(f)
            p+=sum(len(inhalt[f]) for f in kern[x]);continue
        e=p+len(x)
        for a,b,art in karte:
            u,v=max(a,p),min(b,e)
            if u<v:
                o={'css':'stil','html':'seite','js':'spiel'}[art] if ordner=='' else ordner
                for t,tx in(teile(s[u:v],{'css':'grundstil','html':'geruest','js':'programm'}[art]) if art!='html' else [('geruest',s[u:v])]):man[ziel].append(neu(o,t,tx,{'css':'css','html':'html','js':'js'}[art]))
        p=e
seite(I,'imperium','');seite(P,'schlacht','testseite')
for p,t in inhalt.items():
    os.makedirs(os.path.dirname(S+'/'+p),exist_ok=True);open(S+'/'+p,'w',encoding='utf8',newline='').write(t)
for k,L in man.items():open(f'{S}/{k}.teile','w',encoding='utf8').write('\n'.join(L)+'\n')
for k,o in(('imperium',I),('schlacht',P)):
    z=''.join(open(S+'/'+f,encoding='utf8',newline='').read() for f in open(f'{S}/{k}.teile').read().split())
    print(k,'gleich' if z==o else 'VERSCHIEDEN',len(man[k]),'Teile')
    if z!=o:sys.exit(1)
