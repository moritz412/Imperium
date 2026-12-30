"""Kartenmusik, komponiert wie die Schlachtmusik (Thema des Trailers, echte Einzeltoene): ruhig, erkennbare Melodie, Form Einleitung-A-A'-B-A-Schluss. python3 karte.py <zielordner> [name]"""
import sys;from satz import *
FL,OB,KL,FA,HA='Woodwinds/Flute/susvib','Woodwinds/Oboe/Vib','Woodwinds/Clarinet/susLong','Woodwinds/Bassoon/sus','Strings/Harp'
PC_,PV,PA='Strings/Cello Section/pizzT','Strings/Violin Section/Pizz','Strings/Viola Section/pizz'
AK.update(Am7=(33,[52,57,60,67]),D5=(38,[50,57,62,69]),G5=(31,[50,55,62,67]),A5=(33,[52,57,64,69]),C5=(36,[48,55,60,67]),E5=(40,[52,59,64,67]))
KORR={(SOL,69):-.12}   # die Aufnahmen eines Tons streuen (Vibrato), nur dieser liegt im Mittel zu hoch
class Karte(Satz):
    def harfe(s,k,a,l,muster=(0,1,2,3,2,1,2,1),ton=0):   # gebrochene Akkorde, jede Note leicht verschieden
        g,A=s.ak(a);s.SO.setze(s.t(k)+s.w(),I(HA,0).ton(g if g>=33 else g+12,4*s.S,l*1.05,1.2),-.2)
        for i,q in enumerate(muster):
            if q is None: continue
            s.SO.setze(s.t(k,i*4/len(muster))+s.w(),I(HA,0).ton(A[q]+ton,2.4*s.S,l*(1. if i%4==0 else .72)*s.r.uniform(.88,1.08),1.1),.15)
    def zupf(s,k,a,l,schl=(0,1.5,2,3)):   # Laute: gezupfte Streicher
        g,A=s.ak(a)
        for i,h in enumerate(schl):
            if i==0: s.ST.setze(s.t(k,h)+s.w(),I(PC_).ton(g if g>=36 else g+12,1.5*s.S,l,.3),-.25)
            for j,m in enumerate(A[1:4] if i else A[2:3]): s.ST.setze(s.t(k,h)+s.w()+j*.018,I(PA).ton(m,.9*s.S,l*.62,.25),.1+.1*j)
    def sing(s,k,Z,ins,l,v=0,pan=0.,ein=.07):   # Melodie in Takten, atmet: Betonung auf den laengeren Toenen
        for i,T in enumerate(Z):
            for h,d,m in T: s.SO.setze(s.t(k+i,h)+s.w(),I(ins,0 if ins in(HA,SOL) else 1).ton(m+v+s.tr+KORR.get((ins,m+v+s.tr),0),d*s.S*(.98 if d>=1 else .9),l*(1. if d>=1.5 else .86),.28,ein),pan)
    def hand(s,k,L,l,f=.95):   # Rahmentrommel
        for h,q in L: s.TI.setze(s.t(k,h)+s.w(),schlag(f'BDrumNewhit_v{5 if q>.6 else 3}_rr{1+int(s.r.integers(2))}_Sum.wav',l*q,f*1.35,.5,.3),-.1)
A2_=[[(0,2,62),(2,1,57),(3,1,62)],[(0,1.5,65),(1.5,.5,67),(2,2,69)],[(0,1.5,67),(1.5,.5,65),(2,1,64),(3,1,60)],[(0,4,62)]]
B1=[[(0,2,70),(2,1,69),(3,1,67)],[(0,1.5,65),(1.5,.5,67),(2,2,69)],[(0,2,67),(2,1,65),(3,1,64)],[(0,3,65),(3,1,69)]]
B2=[[(0,1.5,70),(1.5,.5,69),(2,2,67)],[(0,1.5,69),(1.5,.5,67),(2,2,65)],[(0,1,64),(1,1,65),(2,2,67)],[(0,4,69)]]
PA1,PA2,PB1,PB2=['Dm','F','C','Dm'],['Dm','F','C','Dm'],['Bb','F','C','Dm'],['Gm','F','C','Am']
GEG=[[(0,4,50)],[(0,2,53),(2,2,57)],[(0,2,55),(2,2,52)],[(0,4,50)]]   # Gegenstimme der Celli
def form(P0): return P0+PA1+PA2+PA1+PA2+PB1+PB2+PA1+PA2+P0
def rom():   # Leier (Harfe), Aulos (Oboe), Rahmentrommel; Streicher kommen erst im zweiten Durchgang
    P=form(['Dm','Dm','C','Dm']);s=Karte(76,len(P),21)
    for k,a in enumerate(P):
        T=k//4;s.harfe(k,a,.55 if T in(0,9) else .42)
        if T in(1,2,3,4,5,6,7,8): s.hand(k,[(0,1.),(1.5,.5),(2,.75),(3,.45),(3.5,.4)],.34 if T>2 else .22)
        if T>=3 and T<9: s.flaeche(k,a,.15 if T<5 else .20,ein=.7)
    s.sing(4,TH+A2_,OB,.40,0,-.1);s.sing(12,TH+A2_,FL,.40,12,.15);s.sing(12,GEG+GEG,VCS,.26,0,-.3,.2)
    s.sing(20,B1+B2,SOL,.42,0,.1,.10);s.sing(24,B2,OB,.22,0,-.25)
    s.sing(28,TH+A2_,OB,.38,0,-.15);s.sing(28,TH+A2_,FL,.30,12,.2);s.sing(28,GEG+GEG,VCS,.30,0,-.3,.2);s.sing(37,[[(0,2,64),(2,2,60)],[(0,4,62)]],OB,.24,0,-.1);return s
def mittelalter():   # Tanzschritt: gezupfte Streicher als Laute, Floete, Geige als Fidel
    P=form(['Dm','C','Dm','Dm']);s=Karte(92,len(P),22,-2)
    for k,a in enumerate(P):
        T=k//4;s.zupf(k,a,.80 if T in(0,9) else .50,(0,1.5,2,3,3.5) if T>=3 else (0,1.5,2,3))
        if T>=2 and T<9: s.hand(k,[(0,1.),(1,.35),(1.5,.55),(2,.8),(3,.55),(3.5,.45)],.30)
        if T in(3,4,7,8): s.flaeche(k,a,.17,ein=.5)
        if T in(5,6): s.harfe(k,a,.24)
    s.sing(4,TH+A2_,FL,.42,12,.1);s.sing(12,TH+A2_,SOL,.42,12,.1,.05);s.sing(12,GEG+GEG,FA,.26,0,-.25)
    s.sing(20,B1+B2,KL,.27,0,-.1);s.sing(24,B2,FL,.24,12,.2);s.sing(28,TH+A2_,SOL,.40,12,.12,.05);s.sing(28,TH+A2_,FL,.28,12,-.15);s.sing(28,GEG+GEG,VCS,.30,0,-.3,.15);return s
def china():   # fuenf Toene (D E G A C), Harfe als Guzheng, Floete als Dizi, Geige als Erhu
    M1=[[(0,1.5,74),(1.5,.5,76),(2,2,79)],[(0,1.5,81),(1.5,.5,79),(2,2,76)],[(0,1,74),(1,1,76),(2,1,72),(3,1,69)],[(0,4,74)]]
    M2=[[(0,1.5,74),(1.5,.5,76),(2,2,79)],[(0,1,84),(1,1,81),(2,2,79)],[(0,1,76),(1,1,79),(2,1,76),(3,1,72)],[(0,4,74)]]
    N1=[[(0,2,81),(2,.5,84),(2.5,1.5,81)],[(0,1.5,79),(1.5,.5,76),(2,2,79)],[(0,2,76),(2,1,74),(3,1,72)],[(0,3,69),(3,1,72)]]
    N2=[[(0,2,74),(2,2,69)],[(0,1,72),(1,1,74),(2,2,76)],[(0,1.5,79),(1.5,.5,76),(2,1,74),(3,1,72)],[(0,4,74)]]
    a1,b1=['D5','G5','Am7','D5'],['A5','C5','Am7','D5'];P=a1+a1+a1+a1+a1+b1+b1+a1+a1+a1;s=Karte(66,len(P),23)
    for k,a in enumerate(P):
        T=k//4;s.harfe(k,a,.46 if T in(0,9) else .36,(0,2,3,2,1,3,2,None) if k%2 else (0,1,2,3,None,2,3,2),0)
        if k%4==3: [s.SO.setze(s.t(k,2+i*.25),I(HA,0).ton(m,1.6,.26+.02*i,1.),.25) for i,m in enumerate((74,76,79,81,84,86,88,91))]   # Lauf ueber die Saiten
        if T>=3 and T<9: s.flaeche(k,a,.13,ein=1.)
        if k%8==0: s.TI.setze(s.t(k),schlag('BellTree_Stroke1_v1_Sum.wav',.05),.4)
        if T in(5,6,7,8): s.hand(k,[(0,1.),(2.5,.45)],.24,.8)
    s.sing(4,M1+M2,FL,.40,0,.1);s.sing(12,M1+M2,SOL,.40,0,.05,.14);s.sing(20,N1+N2,FL,.40,0,.12);s.sing(20,[[(h,d,m-12) for h,d,m in T] for T in N1+N2],VCS,.24,-12+12,-.3,.2)
    s.sing(28,M1+M2,SOL,.38,0,-.1,.14);s.sing(28,M1+M2,FL,.26,0,.2);return s
if __name__=='__main__':
    Z=sys.argv[1];os.makedirs(Z,exist_ok=True)
    for n,f in dict(rom=rom,mittelalter=mittelalter,china=china).items():
        if len(sys.argv)>2 and n not in sys.argv[2:]: continue
        f().fertig(os.path.join(Z,'Karte_komponiert_'+n.capitalize()),True,-21)
