"""Kartenmusik, zweite Gruppe: griechen, orient, japan, neuzeit, kelten. Eigene Tonleiter und Melodie je Raum, Bauweise wie karte.py. python3 karte2.py <zielordner> [name]"""
from karte import *
AK.update(Em=(40,[52,55,59,64]),Eb2=(39,[51,55,58,63]),Cm=(36,[51,55,60,63]),D4=(38,[50,55,57,62]),GEs=(43,[50,55,58,62]),AEs=(45,[50,57,62,67]),D5h=(38,[50,57,62,69]))
def einzel(s,k,L,n,l,f=1.,pan=.2,aus=.3):   # Schlagzeug aus einer Aufnahme: L = [(Schlag, Staerke)]
    for h,q in L: s.TI.setze(s.t(k,h)+s.w(),schlag(n,l*q*s.r.uniform(.9,1.06),f,1.2,aus),pan)
def oud(s,k,a,l,schl,M=(0,1,2,1,3,2,1,2)):   # Laute: Einzeltoene statt Akkorde
    g,A=s.ak(a);s.ST.setze(s.t(k)+s.w(),I(PC_).ton(g if g>=36 else g+12,1.6*s.S,l,.35),-.2)
    for i,h in enumerate(schl): s.ST.setze(s.t(k,h)+s.w(),I(PA).ton(A[M[i%len(M)]],.8*s.S,l*(.8 if h%1==0 else .6),.25),.12)
def griechen():   # e-phrygisch: Leier, Doppelfloete (Oboe mit liegendem Grundton), Handtrommel
    A1=[[(0,1.5,76),(1.5,.5,77),(2,1,79),(3,1,76)],[(0,1,77),(1,1,76),(2,2,72)],[(0,1.5,74),(1.5,.5,76),(2,1,77),(3,1,74)],[(0,4,76)]]
    A2=[[(0,1.5,76),(1.5,.5,79),(2,2,81)],[(0,1,81),(1,1,79),(2,2,77)],[(0,1,79),(1,1,77),(2,1,76),(3,1,74)],[(0,4,76)]]
    B=[[(0,2,81),(2,1,83),(3,1,84)],[(0,1.5,83),(1.5,.5,81),(2,2,79)],[(0,1,77),(1,1,79),(2,1,81),(3,1,77)],[(0,3,76),(3,1,79)],[(0,2,81),(2,1,79),(3,1,77)],[(0,1.5,79),(1.5,.5,77),(2,2,76)],[(0,1,74),(1,1,76),(2,1,77),(3,1,74)],[(0,4,76)]]
    a1,a2,b=['Em','F','Dm','Em'],['Am','F','G','Em'],['Am','Em','F','Em','F','C','Dm','Em'];i0=['Em','F','Em','Em'];P=i0+a1+a2+a1+a2+b+a1+a2+i0;s=Karte(80,len(P),31)
    for k,a in enumerate(P):
        T=k//4;s.harfe(k,a,.52 if T in(0,9) else .42,(0,2,1,2,3,2,1,2))
        if 1<=T<=8: s.hand(k,[(0,1.),(1,.4),(1.5,.55),(2.5,.7),(3,.4)],.20 if T<3 else .30,1.05)
        if T>=3 and T<9: s.flaeche(k,a,.13 if T<5 else .18,ein=.7)
        if T in(1,2) and k%2==0: s.SO.setze(s.t(k),I(OB,1).ton(64,8*s.S,.13,.5,.3),.3)
    s.sing(4,[[(h,d,m-12) for h,d,m in T] for T in A1+A2],OB,.38,0,-.1);s.sing(12,A1+A2,FL,.38,0,.15);s.sing(20,B,SOL,.38,0,.1,.09);s.sing(24,B[4:],OB,.20,-12,-.25)
    s.sing(28,A1+A2,FL,.34,0,.15);s.sing(28,A1+A2,OB,.28,-12,-.2);return s
def orient():   # d-hidschas: Oud, Ney (Floete), Geige, Rhythmus Maqsum
    A1=[[(0,2,69),(2,.5,70),(2.5,.5,69),(3,1,67)],[(0,1.5,66),(1.5,.5,67),(2,2,69)],[(0,1,70),(1,1,69),(2,1,67),(3,1,66)],[(0,1,63),(1,3,62)]]
    A2=[[(0,2,69),(2,.5,70),(2.5,.5,72),(3,1,74)],[(0,1.5,72),(1.5,.5,70),(2,2,69)],[(0,.5,70),(.5,.5,69),(1,1,67),(2,.5,69),(2.5,.5,67),(3,1,66)],[(0,1,63),(1,3,62)]]
    B=[[(0,2,74),(2,1,75),(3,1,74)],[(0,1.5,72),(1.5,.5,70),(2,2,72)],[(0,1,70),(1,1,72),(2,1,70),(3,1,69)],[(0,4,69)],[(0,1.5,67),(1.5,.5,69),(2,2,70)],[(0,1,72),(1,1,70),(2,1,69),(3,1,67)],[(0,1.5,67),(1.5,.5,66),(2,2,63)],[(0,4,62)]]
    a1,a2,b=['D','D','Gm','D'],['D','Gm','Cm','D'],['Gm','Cm','Gm','D5h','Gm','Cm','Eb2','D'];i0=['D','Eb2','D','D'];P=i0+a1+a2+a1+a2+b+a1+a2+i0;s=Karte(84,len(P),32)
    for k,a in enumerate(P):
        T=k//4;oud(s,k,a,.72 if T in(0,9) else .52,(0,.5,1.5,2,3,3.5) if k%2 else (0,1,1.5,2,2.5,3))
        if 1<=T<=8:
            q=.20 if T<3 else .30;s.hand(k,[(0,1.),(2,.85)],q);einzel(s,k,[(.5,.8),(1.5,.8),(3,.7)]+([(3.5,.35)] if k%2 else []),'Conga-Tap1_v1_rr1_Sum.wav' if os.path.exists(f'{ORCH}/Percussion/Conga-Tap1_v1_rr1_Sum.wav') else TAP,q*.55,1.35)
        if T>=3 and T<9: s.flaeche(k,a,.12 if T<5 else .17,ein=.8)
    s.sing(4,A1+A2,FL,.40,12,.12);s.sing(12,A1+A2,SOL,.40,0,.05,.10);s.sing(20,B,FL,.38,12,.15);s.sing(20,B,VCS,.24,-12,-.3,.15);s.sing(28,A1+A2,SOL,.36,0,.08,.10);s.sing(28,A1+A2,FL,.24,12,-.2);return s
def japan():   # d-miyakobushi (D Es G A B): Koto (Harfe), Shakuhachi (Floete), grosse Trommel, viel Luft
    A1=[[(0,3,74),(3,1,75)],[(0,2,74),(2,2,70)],[(0,1,69),(1,1,70),(2,2,74)],[(0,4,69)]];A2=[[(0,2,74),(2,1,75),(3,1,79)],[(0,3,81),(3,1,79)],[(0,1,75),(1,1,74),(2,1,70),(3,1,69)],[(0,4,74)]]
    B=[[(0,2,81),(2,2,82)],[(0,1,81),(1,1,79),(2,2,75)],[(0,2,74),(2,1,75),(3,1,79)],[(0,4,74)],[(0,2,79),(2,1,81),(3,1,79)],[(0,2,75),(2,2,74)],[(0,1,70),(1,1,69),(2,2,67)],[(0,4,69)]]
    a1,a2,b=['D4','GEs','GEs','AEs'],['D4','AEs','GEs','D4'],['AEs','GEs','D4','D4','GEs','D4','GEs','AEs'];i0=['D4','AEs','GEs','D4'];P=i0+a1+a2+b+a1+a2+i0;s=Karte(58,len(P),33)
    for k,a in enumerate(P):
        T=k//4;s.harfe(k,a,.46 if T in(0,7) else .36,[(0,None,2,3,None,2,None,1),(0,1,None,3,2,None,None,None)][k%2],12 if k%4==3 else 0)
        if T in(1,2,5,6) and k%4==3: [s.SO.setze(s.t(k,2+i*.34),I(HA,0).ton(m,1.8,.24,1.),.25) for i,m in enumerate((86,82,81,79,75,74))]
        if k%4==0 and T: s.hand(k,[(0,1.),(3,.35),(3.5,.5)],.34,.68)
        if T in(3,4,5,6): s.flaeche(k,a,.12,ein=1.2)
    s.sing(4,A1+A2,FL,.40,0,.1);s.sing(12,B,VCS,.34,-12,-.2,.2);s.sing(16,B[4:],FL,.26,0,.2);s.sing(20,A1+A2,FL,.40,0,.1);s.sing(20,A1+A2,SOL,.20,0,-.25,.2);return s
def neuzeit():   # Suite: Bass und Cembalo-Ersatz (Harfe), Streicher, Oboe; Trailerthema als Sarabande mit Leitton
    A2n=[[(0,2,62),(2,1,65),(3,1,69)],[(0,1.5,70),(1.5,.5,69),(2,2,67)],[(0,1.5,69),(1.5,.5,67),(2,1,65),(3,1,64)],[(0,4,62)]]
    A1n=TH[:1]+[[(0,1.5,65),(1.5,.5,64),(2,1,60),(3,1,65)],[(0,2,67),(2,1,64),(3,1,67)],[(0,1.5,69),(1.5,.5,67),(2,2,65)]]
    B=[[(0,2,70),(2,1,69),(3,1,70)],[(0,1.5,72),(1.5,.5,70),(2,2,69)],[(0,1,70),(1,1,69),(2,1,67),(3,1,65)],[(0,2,64),(2,2,61)],[(0,1.5,62),(1.5,.5,64),(2,2,65)],[(0,1.5,67),(1.5,.5,69),(2,2,70)],[(0,1,69),(1,1,67),(2,1,65),(3,1,64)],[(0,4,61)]]
    a1,a2,b=['Dm','F','C','F'],['Dm','Gm','A','Dm'],['Bb','F','Gm','A','Dm','Gm','Dm','A'];i0=['Dm','Gm','A','Dm'];P=i0+a1+a2+a1+a2+b+a1+a2+i0;s=Karte(80,len(P),34)
    for k,a in enumerate(P):
        T=k//4;g,A=s.ak(a);s.harfe(k,a,.42 if T in(0,9) else .30,(0,2,3,2,1,2,3,2))
        for h in(0,1,2,3): s.ST.setze(s.t(k,h)+s.w(),I(PC_).ton((g if g>=36 else g+12)+(12 if h==2 else 0),.9*s.S,.42 if h==0 else .28,.25),-.25)
        s.flaeche(k,a,.13 if T<3 else .22,ein=.35)
    s.sing(4,A1n+A2n,OB,.38,0,-.1);s.sing(12,A1n+A2n,VLS,.34,12,.2,.12);s.sing(12,A1n+A2n,OB,.18,0,-.2);s.sing(20,B,SOL,.38,12,.1,.07);s.sing(20,B,FA,.20,-12,-.25);s.sing(28,A1n+A2n,VLS,.36,12,.2,.12);s.sing(28,A1n+A2n,OB,.28,0,-.2);return s
def kelten():   # d-dorisch, wiegender Dreier: Harfe, Floete (Pfeife), Fidel, Rahmentrommel
    d=1/3
    def Z(*L): return [[(h*d,q*d*.98,m) for h,q,m in T] for T in L]
    A1=Z([(0,3,74),(3,2,69),(5,1,72),(6,3,74),(9,2,76),(11,1,77)],[(0,3,76),(3,3,72),(6,5,67),(11,1,71)],[(0,2,72),(2,1,74),(3,2,76),(5,1,74),(6,3,72),(9,3,69)],[(0,12,74)]);A2=Z([(0,3,74),(3,2,69),(5,1,72),(6,3,74),(9,2,76),(11,1,77)],[(0,3,79),(3,2,77),(5,1,76),(6,6,72)],[(0,2,74),(2,1,72),(3,3,69),(6,2,67),(8,1,69),(9,3,72)],[(0,12,74)])
    B=Z([(0,5,81),(5,1,79),(6,3,77),(9,3,81)],[(0,3,79),(3,3,76),(6,6,72)],[(0,3,74),(3,2,76),(5,1,77),(6,3,79),(9,3,76)],[(0,9,74),(9,3,79)],[(0,5,81),(5,1,79),(6,3,77),(9,3,74)],[(0,3,76),(3,3,79),(6,6,76)],[(0,3,74),(3,3,72),(6,3,71),(9,3,69)],[(0,12,74)])
    a1,a2,b=['Dm','C','Am','Dm'],['Dm','C','G','Dm'],['Dm','C','G','Dm','F','C','G','Dm'];i0=['Dm','C','Dm','Dm'];P=i0+a1+a2+a1+a2+b+a1+a2+i0;s=Karte(66,len(P),35)
    for k,a in enumerate(P):
        T=k//4;s.harfe(k,a,.50 if T in(0,9) else .40,(0,1,2,3,2,1,0,1,2,3,2,1))
        if 2<=T<=8: s.hand(k,[(0,1.),(2*d,.4),(1,.55),(5*d,.4),(2,.85),(8*d,.4),(3,.55),(11*d,.45)],.22 if T<5 else .30,1.)
        if T>=3 and T<9: s.flaeche(k,a,.13 if T<5 else .17,ein=.7)
    s.sing(4,A1+A2,FL,.38,0,.1);s.sing(12,A1+A2,SOL,.38,0,-.05,.05);s.sing(20,B,FL,.36,0,.15);s.sing(20,B,VCS,.24,-12,-.3,.15);s.sing(28,A1+A2,SOL,.36,0,-.1,.05);s.sing(28,A1+A2,FL,.28,0,.2);return s
TAP=sorted(os.path.basename(p) for p in glob.glob(f'{ORCH}/Percussion/Conga-Tap1_v1*'))[0]
if __name__=='__main__':
    Z=sys.argv[1];os.makedirs(Z,exist_ok=True)
    for n,f in dict(griechen=griechen,orient=orient,japan=japan,neuzeit=neuzeit,kelten=kelten).items():
        if len(sys.argv)>2 and n not in sys.argv[2:]: continue
        f().fertig(os.path.join(Z,'Karte_komponiert_'+n.capitalize()),True,-21)
