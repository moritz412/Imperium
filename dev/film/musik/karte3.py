"""Kartenmusik, dritte Gruppe: byzanz, napoleon, osmanen, afrika, aethiopien, indien, suedostasien, steppe, meso, anden, nordamerika. python3 karte3.py <zielordner> [name]"""
from karte2 import *
Q=lambda g,*A:(g,list(A))
AK.update(xDm=Q(38,50,57,62,65),xC=Q(36,48,55,60,64),xAm=Q(33,52,57,60,64),xF=Q(41,53,57,60,65),xG=Q(43,50,55,59,62),xGm=Q(43,50,55,58,62),xBb=Q(34,50,53,58,62),xD=Q(38,50,57,62,66),xA=Q(33,52,57,61,64),xGj=Q(43,50,55,59,67),xBm=Q(35,50,54,59,66),
 xEs=Q(39,51,55,58,63),xCm=Q(36,51,55,60,63),xD5=Q(38,50,57,62,69),xG5=Q(43,50,55,62,67),xA5=Q(33,52,57,64,69),xC5=Q(36,48,55,60,67),xF5=Q(41,53,60,65,67),xE5=Q(40,52,59,64,66),xP1=Q(38,50,57,58,62),xP2=Q(41,53,57,62,65),xP3=Q(33,51,57,62,63))
def N(t):   # '62:2 64:1 -:1 | …' -> Takte aus (Schlag, Dauer, Ton)
    Z=[]
    for T in t.split('|'):
        h=0;L=[]
        for w in T.split():
            m,d=w.split(':');d=float(d)
            if m!='-': L.append((h,d,int(m)))
            h+=d
        assert abs(h-4)<.02,(h,T);Z.append(L)
    return Z
def stueck(bpm,saat,i0,a1,a2,b,begl,stimmen):   # Einleitung, A, A', B, A'', Schluss; begl(s,k,Akkord,Teil); stimmen: (Starttakt, Melodie, Instrument, Staerke, Oktave, Ort, Einsatz)
    i0,a1,a2,b=[['x'+c for c in t.split()] for t in(i0,a1,a2,b)];P=i0+a1+a2+a1+a2+b+a1+a2+i0;s=Karte(bpm,len(P),saat)
    for k,a in enumerate(P): begl(s,k,a,k//4)
    for q in stimmen: s.sing(*q)
    return s
RAND=(0,9)
def byzanz():
    A=N('62:2 64:1 65:1 | 67:2 65:1 64:1 | 65:1 64:1 62:1 60:1 | 62:4 | 69:2 67:1 65:1 | 67:1.5 69:.5 65:2 | 64:1 65:1 64:1 60:1 | 62:4');B=N('69:2 72:2 | 70:1 69:1 67:2 | 69:1.5 67:.5 65:2 | 64:4 | 65:2 67:1 69:1 | 67:1 65:1 64:2 | 62:1 64:1 65:1 64:1 | 62:4')
    def g(s,k,a,T):
        s.harfe(k,a,.42 if T in RAND else .28,(0,None,1,None,2,None,3,None));s.flaeche(k,a,.20 if T in RAND else .26,ein=.9)
        if k%4==0: s.TI.setze(s.t(k),schlag('BellTree_Stroke1_v1_Sum.wav',.03),.4);s.hand(k,[(0,1.)],.30,.7)
    return stueck(60,41,'Dm C Am Dm','Dm C F Dm','Dm F Am Dm','F Gm F C Dm C Am Dm',g,[(4,A,VCS,.36,0,-.2,.2),(12,A,OB,.34,0,.1),(12,A,FA,.24,-12,-.25),(20,B,SOL,.34,0,.1,.12),(20,B,VCS,.24,-12,-.3,.2),(28,A,VCS,.32,0,-.2,.2),(28,A,FL,.28,12,.15)])
def napoleon():
    A=N('69:1.5 71:.5 74:2 | 73:1 71:1 69:2 | 67:1.5 69:.5 71:1 67:1 | 69:4 | 69:1.5 71:.5 74:1 78:1 | 76:1.5 74:.5 71:2 | 69:1 74:1 73:1 76:1 | 74:4');B=N('78:2 76:1 74:1 | 73:1.5 74:.5 71:2 | 71:1 74:1 73:1 71:1 | 69:4 | 78:2 79:1 78:1 | 76:1.5 74:.5 73:2 | 71:1 73:1 74:1 71:1 | 73:4')
    def g(s,k,a,T):
        gr,X=s.ak(a);s.harfe(k,a,.34 if T in RAND else .24)
        for h in(0,2): s.ST.setze(s.t(k,h)+s.w(),I(PC_).ton((gr if gr>=36 else gr+12)+(7 if h else 0),1.2*s.S,.42,.25),-.25)
        s.flaeche(k,a,.14 if T<3 else .22,ein=.4)
        if 3<=T<9: s.hand(k,[(0,.9),(1.5,.35),(2,.7),(3,.35),(3.5,.35)],.24)
    return stueck(76,42,'D G A D','D A G D','D G A D','Bm A G D D A G A',g,[(4,A,KL,.30,0,-.1),(12,A,VLS,.34,0,.2,.12),(12,A,FA,.20,-24,-.25),(20,B,OB,.34,0,-.1),(20,B,SOL,.22,0,.2,.08),(28,A,VLS,.36,0,.2,.12),(28,A,FL,.28,0,-.15)])
def osmanen():
    A=N('62:.5 63:.5 66:1 67:1 69:1 | 70:1 69:.5 67:.5 69:2 | 67:1 70:1 69:.5 67:.5 66:1 | 63:1 62:3 | 69:1 70:.5 72:.5 74:2 | 72:.5 70:.5 69:1 70:2 | 69:.5 70:.5 69:.5 67:.5 66:1 63:1 | 62:4');B=N('74:1.5 75:.5 74:1 72:1 | 70:1 72:1 74:2 | 75:1 74:.5 72:.5 70:1 72:1 | 69:4 | 70:1.5 72:.5 70:1 69:1 | 67:1 69:1 70:2 | 70:1 67:1 66:1 63:1 | 62:4')
    def g(s,k,a,T):
        oud(s,k,a,.66 if T in RAND else .46,(0,.5,1,1.5,2,2.5,3,3.5) if k%2 else (0,1,1.5,2,3))
        if T not in RAND: q=.22 if T<3 else .32;s.hand(k,[(0,1.),(1,.45),(2,.9),(2.5,.6),(3,.5)],q,.85);einzel(s,k,[(.5,.6),(1.5,.8),(3,.7),(3.5,.5)],TAP,q*.5,1.4)
        if 3<=T<9: s.flaeche(k,a,.16,ein=.5)
    return stueck(92,43,'D Es D D','D D Gm D','D Gm D D','Gm Gm Cm D5 Gm Gm Es D',g,[(4,A,KL,.36,0,-.1),(12,A,OB,.36,0,.1),(12,A,FL,.22,12,.25),(20,B,SOL,.36,0,.1,.08),(20,B,VCS,.24,-12,-.3,.12),(28,A,OB,.32,0,.1),(28,A,KL,.28,-12,-.2),(28,A,FL,.24,12,.25)])
def afrika():   # Kora (Harfe) in Dreiern, Floete, Trommeln
    d=1/3
    A=N('74:1 72:1 69:2 | 67:1 69:1 72:2 | 69:1 67:1 65:1 67:1 | 62:3 -:1 | 74:1 77:1 74:2 | 72:1 74:1 69:2 | 67:1 72:1 69:1 65:1 | 62:3 -:1');B=N('77:2 74:2 | 72:1 74:1 72:2 | 69:1 72:1 74:1 72:1 | 69:3 -:1 | 77:1 79:1 77:2 | 74:1 72:1 74:2 | 72:1 69:1 67:1 65:1 | 67:3 -:1')
    def g(s,k,a,T):
        s.harfe(k,a,.50 if T in RAND else .38,(0,2,3,1,3,2,0,3,1,2,3,1) if k%2 else (0,3,2,1,2,3,0,2,1,3,2,3))
        for i,q in enumerate((3,2,3,1,2,3)): s.SO.setze(s.t(k,(2*i+1)*d)+s.w(),I(HA,0).ton(s.ak(a)[1][q]+12,1.2,.20,.8),.3)
        if T>=2 and T<9: q=.24 if T<5 else .32;s.hand(k,[(0,1.),(4*d,.6),(2,.8),(10*d,.6)],q,.9);einzel(s,k,[(2*d,.6),(1,.5),(5*d,.8),(8*d,.6),(3,.5),(11*d,.8)],TAP,q*.5,1.2)
    return stueck(74,44,'Dm F C5 D5','Dm C5 F Dm','Dm F C5 D5','F C5 Dm Am F Dm F C5',g,[(4,A,FL,.36,0,.1),(12,A,VCS,.32,-12,-.25,.12),(12,A,FL,.22,0,.2),(20,B,FL,.36,0,.12),(20,B,KL,.24,-12,-.2),(28,A,FL,.34,0,.1),(28,A,VCS,.28,-12,-.25,.12)])
def aethiopien():   # Tizita (D E Fis A H): Krar-Leier, Masinko (Geige), grosse Trommel
    A=N('69:1 71:1 74:2 | 71:1 69:1 66:2 | 64:1 66:1 69:1 66:1 | 64:1 62:3 | 74:1 76:1 78:2 | 76:1 74:1 71:2 | 69:1 71:1 69:1 66:1 | 64:1 62:3');B=N('78:2 81:1 78:1 | 76:1 74:1 76:2 | 78:1 76:1 74:1 71:1 | 74:4 | 71:2 74:1 71:1 | 69:1 66:1 69:2 | 71:1 69:1 66:1 64:1 | 66:4')
    def g(s,k,a,T):
        s.harfe(k,a,.52 if T in RAND else .42,(0,3,2,0,3,1,2,3))
        if T>=1 and T<9: s.hand(k,[(0,1.),(1.5,.6),(2.5,.45)],.26 if T<4 else .34,.72)
        if T>=4 and T<9: einzel(s,k,[(1,.5),(2,.6),(3,.5),(3.5,.5)],TAP,.14,1.1)
        if 3<=T<9: s.flaeche(k,a,.13,ein=.9)
    return stueck(68,45,'D5 Bm D D5','D Bm D D5','D Bm A5 D5','D A5 Bm D Bm D5 Bm D',g,[(4,A,SOL,.38,0,.05,.06),(12,A,FL,.36,0,.15),(12,A,VCS,.22,-12,-.3,.15),(20,B,SOL,.36,0,.05,.06),(28,A,SOL,.34,0,-.05,.06),(28,A,FL,.28,0,.2)])
def indien():   # Yaman (D E Fis Gis A H Cis): Tanpura-Grundton, Sitar (gezupft), Bansuri, Tabla
    A=N('71:1 73:1 74:2 | 73:1 71:1 69:2 | 68:1 69:1 66:1 64:1 | 66:3 -:1 | 71:1 73:1 76:2 | 74:1 73:1 71:2 | 69:1 68:1 66:1 64:1 | 62:4');B=N('78:2 76:1 74:1 | 76:1.5 74:.5 73:2 | 71:1 73:1 74:1 73:1 | 69:4 | 78:1 80:1 81:2 | 80:1 78:1 76:2 | 74:1 73:1 71:1 73:1 | 74:4')
    S1=(62,69,66,69,71,69,66,64);S2=(66,68,69,73,71,69,68,66)
    def g(s,k,a,T):
        for h,m in((0,57),(1,62),(2,62),(3,50)): s.SO.setze(s.t(k,h)+s.w(),I(HA,0).ton(m,2.6*s.S,.34 if T in RAND else .24,1.4),-.25)
        if T>=1:
            for i,m in enumerate(S1 if k%2 else S2): s.ST.setze(s.t(k,i*.5)+s.w(),I(PA).ton(m,.8*s.S,.40*(1. if i%4==0 else .66),.25),.2)
        if T>=2 and T<9: q=.26 if T<5 else .34;s.hand(k,[(0,1.),(1.5,.4),(2,.55)],q,.95);einzel(s,k,[(.5,.7),(1,.9),(1.75,.5),(2.5,.7),(3,.9),(3.25,.4),(3.5,.7)],TAP,q*.55,1.55)
        s.flaeche(k,'xD5',.13,ein=1.)
    return stueck(72,46,'D5 D5 D5 D5','D5 D5 D5 D5','D5 D5 D5 D5','D5 D5 D5 D5 D5 D5 D5 D5',g,[(4,A,FL,.38,0,.12),(12,A,SOL,.36,0,-.1,.14),(20,B,FL,.36,0,.12),(20,B,VCS,.20,-12,-.3,.2),(28,A,FL,.34,0,.12),(28,A,SOL,.24,0,-.2,.14)])
def suedostasien():   # Pelog (D Es F A B): verzahnte Schlagfiguren (Harfe hoch), Gong, Floete
    A=N('74:2 75:1 74:1 | 70:1 69:1 70:2 | 69:1 65:1 69:1 70:1 | 69:4 | 74:1 75:1 77:2 | 75:1 74:1 70:2 | 69:1 70:1 69:1 65:1 | 62:4');B=N('81:2 77:1 75:1 | 74:3 75:1 | 77:1 75:1 74:1 70:1 | 69:4 | 70:1 74:1 75:2 | 74:1 70:1 69:2 | 65:1 69:1 70:1 69:1 | 62:4')
    F1,F2=(74,82,81,74,77,81,82,81),(81,74,77,81,74,75,77,74)
    def g(s,k,a,T):
        s.harfe(k,a,.36,(0,None,2,None,1,None,3,None))
        for i,m in enumerate(F1 if k%2 else F2): s.SO.setze(s.t(k,i*.5)+s.w()*.5,I(HA,0).ton(m,1.1,.30 if T in RAND else .22,.8),.3)
        if T>=3 and T<9:
            for i,m in enumerate((86,87,86,89)): s.SO.setze(s.t(k,i+.25)+s.w()*.5,I(HA,0).ton(m,.9,.15,.8),-.3)
        if k%2==0: s.hand(k,[(0,1.)],.38,.55)
        if T>=2 and T<9: s.hand(k,[(1.5,.5),(2,.7),(3.5,.5)],.20,1.1)
        if 3<=T<9: s.flaeche(k,a,.11,ein=1.)
    return stueck(66,47,'D5 P1 P2 D5','P1 P1 P2 P3','P1 P3 P2 D5','P2 D5 P2 P3 P3 P1 P2 D5',g,[(4,A,FL,.36,0,.1),(12,A,OB,.30,0,-.1),(12,A,FL,.18,0,.2),(20,B,FL,.36,0,.1),(20,B,VCS,.22,-12,-.3,.2),(28,A,FL,.34,0,.1),(28,A,SOL,.20,0,-.2,.14)])
def steppe():   # Pferdekopfgeige (Cello), Galopp, liegende Quinte
    A=N('62:2 65:1 67:1 | 69:3 67:1 | 65:1 67:1 65:1 62:1 | 60:4 | 62:2 65:1 67:1 | 69:2 72:2 | 69:1 67:1 65:1 60:1 | 62:4');B=N('74:3 72:1 | 69:2 72:2 | 74:1 72:1 69:1 67:1 | 69:4 | 72:2 69:1 67:1 | 65:2 67:2 | 69:1 67:1 65:1 60:1 | 62:4')
    def g(s,k,a,T):
        oud(s,k,a,.60 if T in RAND else .44,(0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75),(0,1,1,2,1,1,0,1,1,3,1,1))
        if T>=1 and T<9: s.hand(k,[(0,1.),(.5,.35),(.75,.5),(1,.7),(1.5,.35),(1.75,.5),(2,.9),(2.5,.35),(2.75,.5),(3,.7),(3.5,.35),(3.75,.5)],.17 if T<3 else .24,1.)
        s.flaeche(k,'xD5' if a!='xC5' else a,.16,ein=.8)
    return stueck(88,48,'D5 C5 D5 D5','D5 F5 Dm C5','D5 F5 C5 D5','Dm Am Dm Am F5 F5 C5 D5',g,[(4,A,VCS,.42,-12,-.15,.14),(12,A,SOL,.36,0,.1,.08),(12,A,VCS,.28,-12,-.25,.14),(20,B,FL,.36,0,.15),(20,B,VCS,.24,-12,-.3,.14),(28,A,SOL,.36,12,.1,.08),(28,A,VCS,.34,-12,-.2,.14)])
def meso():   # Tonfloeten und Trommeln, tiefe Huehuetl-Schlaege, wenig Saiten
    A=N('74:3 72:1 | 69:2 67:2 | 69:1 72:1 69:1 67:1 | 62:3 -:1 | 74:2 77:2 | 76:1 74:1 72:2 | 69:1 67:1 69:1 72:1 | 74:3 -:1');B=N('81:3 79:1 | 77:2 74:2 | 72:1 74:1 77:1 74:1 | 69:3 -:1 | 79:2 77:1 74:1 | 72:2 69:2 | 67:1 69:1 72:1 69:1 | 74:3 -:1')
    A[5]=N('77:1 74:1 72:2')[0]
    def g(s,k,a,T):
        q=.62 if T in RAND else .30+.02*min(T,6);s.hand(k,[(0,1.),(.5,.45),(1.5,.7),(2,.9),(3,.5),(3.5,.6)] if k%2 else [(0,1.),(1.5,.7),(2,.9),(2.5,.45)],q,.66)
        if T>=1: einzel(s,k,[(.75,.4),(1,.7),(2.75,.4),(3,.8),(3.5,.5)],TAP,.16,.95)
        gr,X=s.ak(a)
        for h in(0,2.5): s.ST.setze(s.t(k,h)+s.w(),I(PC_).ton(gr if gr>=36 else gr+12,1.2*s.S,.44,.3),-.2)
        if T>=3 and T<9: s.flaeche(k,a,.13,ein=.9)
    return stueck(70,49,'D5 D5 C5 D5','D5 C5 F Dm','D5 C5 F D5','F Dm C5 Am C5 F C5 D5',g,[(4,A,FL,.42,0,.1),(12,A,FL,.36,0,.15),(12,A,KL,.28,-12,-.2),(20,B,FL,.38,0,.1),(28,A,FL,.36,0,.15),(28,A,KL,.28,-12,-.2),(28,A,OB,.16,-12,.25)])
def anden():   # Panfloeten zu zweit, Charango (gezupft), Huayno-Schritt
    A=N('69:.5 72:.5 74:1 76:2 | 74:.5 72:.5 74:1 69:2 | 67:.5 69:.5 72:1 69:1 67:1 | 64:3 -:1 | 69:.5 72:.5 74:1 76:2 | 79:.5 76:.5 74:1 76:2 | 74:.5 72:.5 69:1 67:.5 69:.5 67:1 | 69:3 -:1');B=N('81:1.5 79:.5 76:2 | 79:1 76:1 74:2 | 76:1 74:.5 72:.5 74:1 72:1 | 69:3 -:1 | 72:1.5 74:.5 76:2 | 74:1 72:1 69:2 | 67:1 69:1 72:.5 69:.5 67:1 | 69:3 -:1')
    Z2=lambda Z:[[(h,d,{69:64,72:67,74:69,76:72,79:74,81:76,67:64,64:60}[m]) for h,d,m in T] for T in Z]
    def g(s,k,a,T):
        s.zupf(k,a,.62 if T in RAND else .46,(0,1,1.5,2,3,3.5));s.harfe(k,a,.24,(0,None,2,3,1,None,2,3))
        if T>=1 and T<9: s.hand(k,[(0,1.),(1,.5),(1.5,.5),(2,.9),(3,.5),(3.5,.5)],.22 if T<4 else .30,.85)
    return stueck(88,50,'Am C F Am','Am G C Am','Am C G Am','Am C C Am C Dm C Am',g,[(4,A,FL,.40,0,.15),(12,A,FL,.36,0,.2),(12,Z2(A),FL,.28,0,-.2),(20,B,FL,.38,0,.15),(20,Z2(B),KL,.24,0,-.2),(28,A,FL,.36,0,.2),(28,Z2(A),FL,.28,0,-.2),(28,A,SOL,.18,0,0,.1)])
def nordamerika():   # Holzfloete allein ueber ruhigem Trommelschlag, viel Raum
    A=N('69:3 72:1 | 74:2 72:1 69:1 | 67:1 69:1 65:2 | 62:3 -:1 | 69:2 74:2 | 77:1.5 74:.5 72:2 | 69:1 67:1 65:1 60:1 | 62:3 -:1');B=N('77:3 74:1 | 72:2 74:2 | 69:1 72:1 69:1 67:1 | 69:3 -:1 | 74:3 72:1 | 69:2 67:2 | 65:1 67:1 65:1 60:1 | 62:3 -:1')
    def g(s,k,a,T):
        s.hand(k,[(0,1.),(1,.6),(2,.9),(3,.6)],.50 if T in RAND else .30,.7);s.flaeche(k,a,.12 if T<3 else .17,ein=1.2)
        if T>=3: s.harfe(k,a,.26,(0,None,1,None,2,None,3,None))
    return stueck(58,51,'D5 D5 C5 D5','Dm Dm F D5','Dm F C5 D5','F Dm F Am Dm F C5 D5',g,[(4,A,FL,.42,0,.05),(12,A,FL,.38,0,.05),(12,A,VCS,.24,-12,-.3,.2),(20,B,FL,.38,0,.05),(20,B,SOL,.18,-12,.25,.14),(28,A,FL,.38,0,.05),(28,A,VCS,.26,-12,-.3,.2)])
if __name__=='__main__':
    Z=sys.argv[1];os.makedirs(Z,exist_ok=True)
    for f in(byzanz,napoleon,osmanen,afrika,aethiopien,indien,suedostasien,steppe,meso,anden,nordamerika):
        if len(sys.argv)>2 and f.__name__ not in sys.argv[2:]: continue
        f().fertig(os.path.join(Z,'Karte_komponiert_'+f.__name__.capitalize()),True,-21);print(f.__name__,flush=True)
