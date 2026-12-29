"""Schlachtmusik: python3 schlacht.py <zielordner>"""
import sys;from satz import *
Z=sys.argv[1];os.makedirs(Z,exist_ok=True)
def aufmarsch():   # die Heere ziehen auf: Marschtrommeln, Hoerner in der Ferne, langsam dichter
    s=Satz(92,24,2);P=['Dm','Dm','F','C','Dm','Dm','Bb','A']*3
    for k,a in enumerate(P):
        q=k/23;s.flaeche(k,a,.34+.2*q,blech=.0 if k<8 else .16+.16*q)
        for h in(0,2): s.trom(k,h,.55+.3*q,6)
        for h in(1,1.5,3,3.25,3.5,3.75): s.snare(k,h,.10+.16*q)
        if k%2: s.trom(k,3.5,.4,5)
        if k>=8: s.ost(k,a,.35+.35*q,2)
        if k%8==0: s.pauke(k,0,38,.6);s.becken(k,0,.25+.2*q,'mp')
        if 4<=k<8: s.mel(k,TH[k-4],HO,.42,0,-.35)
        if 12<=k<16: s.mel(k,TB[k-12],HO,.55,0,-.35);s.mel(k,TB[k-12],VLS,.3,12,.4)
        if k>=20: s.mel(k,TH[k-20],HO,.7,0,-.35);s.mel(k,TH[k-20],TR,.35,0,.25);s.mel(k,TH[k-20],VLS,.42,12,.4)
    s.schwell(20,.5);return s
def kampf(nr,bpm,tr,P,saat):   # Getuemmel: treibendes Ostinato, Schlagwerk wechselt in Wellen
    s=Satz(bpm,32,saat,tr)
    for k in range(32):
        a=P[k%len(P)];w=[.55,.75,.6,1.][k//8];ab=k%8
        s.ost(k,a,.7+.35*w,nr+(k//16),geige=w>.7,s16=w>.7);s.flaeche(k,a,.28+.12*w,blech=.10+.32*w*(w>.6))
        for h in((0,1.5,2.5) if nr%2 else (0,.75,2,2.75)): s.trom(k,h,.6+.35*w,7 if h==0 else 6)
        if w>.55:
            for i in range(16): s.snare(k,i*.25,(.26 if i%4==0 else .09)*w*1.2)
        if ab==0: s.becken(k,0,.35+.3*w,'mf');s.tief(k,0,.7*w+.2)
        if ab in(3,7): [s.trom(k,2+i*.25,.35+.07*i,6) for i in range(8)]
        for h in((0,2) if ab%2==0 else (0,1.5,3)): s.stoss(k,h,a,.35+.55*w) if w>.55 else None
        if 8<=k<16: s.mel(k,TB[k%4],HO,.6,0,-.35)
        if 24<=k: s.mel(k,TH[k%4],HO,.82,0,-.35);s.mel(k,TH[k%4],TR,.5,0,.25);s.mel(k,TH[k%4],VLS,.5,12,.4)
    s.schwell(24,.8);s.schwell(8,.5);return s
def hoehepunkt():   # die Entscheidung: volles Orchester, Thema breit im Blech
    s=Satz(120,32,7);P=['Dm','F','C','Gm','Bb','F','Gm','A']
    for k in range(32):
        a=P[k%8];s.ost(k,a,1.15,k//8,True,True);s.flaeche(k,a,.5,blech=.62);s.pauke(k,0,AK[a][0] if AK[a][0]>33 else AK[a][0]+12,.6)
        for h in range(4): s.trom(k,h,.95 if h%2==0 else .62,7)
        for i in range(16): s.snare(k,i*.25,.36 if i%4==0 else .15)
        if k%4==0: s.becken(k,0,.75,'ff');s.tief(k,0,1.)
        T=(TH if (k//4)%2==0 else TB)[k%4]
        if k//8 in(0,2,3): s.mel(k,T,HO,.85,0,-.35);s.mel(k,T,TR,.55,0 if k<16 else 12,.25);s.mel(k,T,VLS,.6,12,.4)
        else: s.mel(k,T,PO,.8,-12,.2);s.mel(k,T,HO,.6,0,-.35)
        if k%8==7: [s.trom(k,2+i*.25,.4+.08*i,6) for i in range(8)]
    s.schwell(16,.9);return s
def sieg():
    s=Satz(84,12,9);P=['D','G','D','A','Bb','C','D','D','G','A','D','D']
    D=[[(0,2,62),(2,1,57),(3,1,62)],[(0,1.5,67),(1.5,.5,66),(2,2,62)],[(0,2,66),(2,1,69),(3,1,66)],[(0,3,64),(3,1,69)],[(0,2,70),(2,1,69),(3,1,65)],[(0,1.5,67),(1.5,.5,69),(2,2,72)],[(0,4,74)],[(0,2,69),(2,2,74)],[(0,2,71),(2,2,74)],[(0,2,73),(2,2,76)],[(0,4,78)],[(0,4,74)]]
    for k,a in enumerate(P):
        s.flaeche(k,a,.5,blech=.4 if k<8 else .55,ein=.08);s.mel(k,D[k],HO,.75,0,-.35);s.mel(k,D[k],VLS,.55,0 if k<4 else 12 if D[k][0][2]<72 else 0,.4)
        if k>=4: s.mel(k,D[k],TR,.45,0,.25)
        s.trom(k,0,.8);s.trom(k,2,.45,6)
        if k%4==0: s.becken(k,0,.6,'ff');s.pauke(k,0,38,.7);s.tief(k,0,.7)
        for i in range(8): s.snare(k,2+i*.25,.05+.03*i) if k%4==3 else None
    s.schwell(4,.6);s.schwell(10,.8);return s
def niederlage():
    s=Satz(58,12,10);P=['Dm','Bb','Gm','A','Dm','F','Gm','A','Bb','Gm','Dm','Dm'];M=[(0,2,74),(2,2,77)],[(0,2,76),(2,2,74)],[(0,3,70),(3,1,69)],[(0,4,73)]
    for k,a in enumerate(P):
        s.flaeche(k,a,.34,ein=.6,trem=k in(3,7));s.trom(k,0,.35,4,.86)
        if k%4!=3 or k<4: s.mel(k,M[k%4],SOL,.42,0,.12,0,.14,s.SO)
        if k>=4: s.mel(k,[(h,d,m-24) for h,d,m in M[k%4]],VCS,.38,12,-.3,1,.12)
        if k in(4,8): s.pauke(k,0,38,.4)
    return s
def ruhe():   # vor der Schlacht: Nebel, einzelne Toene des Themas
    s=Satz(60,16,11);P=['Dm','Dm','Bb','Bb','F','C','Gm','A']*2
    for k,a in enumerate(P):
        s.flaeche(k,a,.26,ein=.8,trem=k%4==3)
        if k%2==0: s.trom(k,0,.22,4,.86);s.trom(k,.75,.14,4,.86)
        if k in(2,3,6,7): s.mel(k,TH[(k-2)%4],SOL,.32,12,.12,0,.18,s.SO)
        if k>=8: s.mel(k,TH[k%4],HO,.24,0,-.4,1,.12)
        if k>=12: s.mel(k,TH[k%4],VCS,.3,-12,-.3)
    return s
for n,f,l in(('m_ruhe_3_a',ruhe,1),('m_aufmarsch_neu_a',aufmarsch,1),('m_kampf_4_a',lambda:kampf(0,112,0,['Dm','Dm','Bb','C','Dm','F','Gm','A'],3),1),('m_kampf_5_a',lambda:kampf(1,126,-2,['Dm','Bb','F','C','Gm','Dm','Bb','A'],4),1),('m_kampf_6_a',lambda:kampf(2,104,3,['Dm','Eb','Dm','C','Bb','Gm','Eb','A'],5),1),('m_hoehepunkt_3_a',hoehepunkt,1),('m_sieg_3_a',sieg,0),('m_niederlage_3_a',niederlage,0)):
    if len(sys.argv)>2 and n not in sys.argv[2:]: continue
    f().fertig(os.path.join(Z,n),bool(l),{'m_ruhe_3_a':-24,'m_niederlage_3_a':-22,'m_aufmarsch_neu_a':-20}.get(n,-17))
