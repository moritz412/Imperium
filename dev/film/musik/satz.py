"""Satzwerkzeug fuer die Schlachtmusik (gleiches Orchester und Thema wie der Trailer). Ein Stueck = Taktzahl, Tempo, Akkordfolge, Dichteverlauf 0..1; daraus entstehen Ostinato, Flaeche, Blech, Schlagwerk, Thema.
   Nahtlose Schleife: der Hall des Endes wird auf den Anfang gelegt."""
from orchester import *
_I={}
def I(n,off=1): return _I.setdefault(n,Instr(n,off=off))
VC,VCS,VA,VAS,VL,VLS,VLT,VCT='Strings/Cello Section/spic','Strings/Cello Section/susvib','Strings/Viola Section/spic','Strings/Viola Section/susvib','Strings/Violin Section/Spic','Strings/Violin Section/susVib','Strings/Violin Section/Trem','Strings/Cello Section/trem'
KB,KBS,HO,HOS,PO,POS,TU,TUS,TR,TRS='Strings/Solo Contrabass/SusVib','Strings/Solo Contrabass/Spic','Brass/F Horn/sus','Brass/F Horn/stac','Brass/Tenor Trombone/sus','Brass/Tenor Trombone/stac','Brass/Tuba/sus','Brass/Tuba/stac','Brass/Trumpet/sus','Brass/Trumpet/stac'
SOL='Strings/Solo Violin/Arco Vib'
AK={'Dm':(38,[50,57,62,65]),'Bb':(34,[50,53,58,62]),'F':(41,[48,53,57,60]),'C':(36,[52,55,60,64]),'Gm':(31,[50,55,58,62]),'A':(33,[52,57,61,64]),'Am':(33,[52,57,60,64]),'D':(38,[50,57,62,66]),'G':(31,[50,55,59,62]),'Eb':(39,[51,55,58,63])}
class Satz:
    def __init__(s,bpm,takte,saat=1,tr=0):
        s.S=60/bpm;s.n=takte;s.L=takte*4*s.S;s.r=np.random.default_rng(saat);s.tr=tr;s.ST,s.BL,s.TI,s.SO=(Spur(s.L) for _ in range(4))
    def t(s,k,h=0): return (k*4+h)*s.S
    def w(s): return s.r.uniform(0,.010)
    def ak(s,a): g,L=AK[a];return g+s.tr,[m+s.tr for m in L]
    def trom(s,k,h,l=1.,v=7,f=1.012): s.TI.setze(s.t(k,h)+s.w(),schlag(f'BDrumNewhit_v{v}_rr{1+int(s.r.integers(2))}_Sum.wav',l*s.r.uniform(.92,1.05),f))
    def snare(s,k,h,l): s.TI.setze(s.t(k,h)+s.w(),schlag(f'Snare2-HitSN_v{7 if l>.35 else 5}_rr{1+int(s.r.integers(2))}_Sum.wav',l*s.r.uniform(.85,1.1)),.2)
    def pauke(s,k,h,m,l): s.TI.setze(s.t(k,h)+s.w(),schlag(f"Timpani/Timpani1_Hit_v3_rr{1+int(s.r.integers(2))}_Sum.wav",l,2**((m+s.tr-42)/12),2.),.15)
    def becken(s,k,h=0,l=1.,a='mf'): s.TI.setze(s.t(k,h),schlag(f'cymbal-crash1_{a}_rr{1+int(s.r.integers(2))}.wav',l),-.1)
    def schwell(s,k,l=.7): s.TI.setze(s.t(k)-3.55,schlag('susCymb1-cresc-Median_v1.wav',l,1,4.7,1.1),.1)
    def tief(s,k,h=0,l=1.):
        n=int(1.7*R);u=np.arange(n)/R;f=34+28*np.exp(-u*9);y=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-u*2.6)*np.clip(u/.004,0,1);s.TI.setze(s.t(k,h),(np.tanh(y*1.6)*.6*l)[:,None].repeat(2,1).astype('float32'))
    def ost(s,k,a,st,muster=0,geige=False,s16=False):
        g,A=s.ak(a);M=[[0,0,1,0,0,2,1,0],[0,1,2,1,0,1,3,1],[0,0,0,1,0,0,2,1]][muster%3];AC=[(0,3,6),(0,4,7),(0,3,5)][muster%3]
        for i in range(8):
            t=s.t(k,i*.5);m=A[M[i]];ac=1.2 if i in AC else .74
            s.ST.setze(t+s.w(),I(VC).ton(m,.52*s.S,.9*st*ac,.10),-.35);s.ST.setze(t+s.w(),I(VA).ton(m+12,.48*s.S,.68*st*ac,.10),.3)
            if i in AC: s.ST.setze(t+s.w(),I(KBS).ton(g if g>=30 else g+12,.7*s.S,.85*st,.15),-.15)
            if geige: s.ST.setze(t+s.w(),I(VL).ton(m+24 if m+24<86 else m+12,.44*s.S,.52*st*ac,.10),.45)
            if s16:
                s.ST.setze(t+s.S/4+s.w(),I(VA).ton(m+12,.25*s.S,.42*st,.06),.3);s.ST.setze(t+s.S/4+s.w(),I(VC).ton(m,.25*s.S,.48*st,.06),-.35)
    def flaeche(s,k,a,l,takte=1,blech=0.,ein=.15,trem=False):
        g,A=s.ak(a);t=s.t(k);d=takte*4*s.S;s.ST.setze(t,I(KB).ton(g if g>=30 else g+12,d,l*.85,.4,ein))
        for i,m in enumerate(A): s.ST.setze(t,(I(VCT if trem else VCS) if i<2 else I(VAS)).ton(m,d,l*.52,.45,ein),-.3+.2*i)
        if blech:
            s.BL.setze(t,I(TU).ton(g if g>=29 else g+12,d,blech*.8,.3,.03),.1)
            for i,m in enumerate(A[:3]): s.BL.setze(t,I(PO).ton(m,d,blech*.5,.3,.05),.15+.12*i)
    def stoss(s,k,h,a,l):
        g,A=s.ak(a);t=s.t(k,h);s.BL.setze(t,I(TUS).ton(g if g>=29 else g+12,.4,l*.9,.2),.1)
        for i,m in enumerate(A[:3]): s.BL.setze(t,I(POS).ton(m,.35,l*.52,.2),.15+.1*i);s.BL.setze(t,I(HOS).ton(m+(12 if m<55 else 0),.35,l*.38,.2),-.4)
    def mel(s,k,L,ins,l,v=0,pan=0.,off=1,ein=.04,sp=None):
        for h,d,m in L: (sp or (s.ST if 'Strings' in ins else s.BL)).setze(s.t(k,h)+s.w(),I(ins,off).ton(m+v+s.tr,d*s.S*.97,l,.25,ein),pan)
    def fertig(s,pfad,schleife=True,ziel=-16.):
        x=saal(filt(s.ST.b,38,'high'),2.6,.34)+saal(filt(s.BL.b,45,'high'),2.8,.34,.028)*.9+saal(s.TI.b,2.4,.20,.015)*.95+saal(s.SO.b,3.4,.5,.03);n=int(s.L*R)
        if schleife: y=x[:n].copy();r=x[n:];y[:len(r)]+=r[:n];x=y
        else: x=x[:n+int(4*R)];k=int(3*R);x[-k:]*=np.linspace(1,0,k)[:,None]**1.4
        e=np.abs(x).max(1);k=int(.012*R);h=np.maximum.reduceat(e,np.arange(0,len(e),k));g=np.zeros_like(h);z=0
        for i,q in enumerate(h): z=max(q,z*np.exp(-k/R/.2));g[i]=z
        sch=.45*g.max();x=x*np.interp(np.arange(len(x)),np.arange(len(g))*k+k/2,np.where(g>sch,(sch+(g-sch)*.5)/np.maximum(g,1e-6),1))[:,None]
        x=x*10**(ziel/20)/np.sqrt((x**2).mean());x=np.tanh(x*1.1)/1.1;m=np.abs(x).max();x=x*min(1,.93/m);sf.write(pfad+'.wav',x.astype('float32'),R);os.system(f'ffmpeg -v error -y -i {pfad}.wav -c:a libmp3lame -b:a 128k {pfad}.mp3');print(os.path.basename(pfad),round(len(x)/R,1),'s RMS',round(20*np.log10(np.sqrt((x**2).mean())),1))
# Das Thema (wie im Trailer), in Schlaegen
TH=[[(0,2,62),(2,1,57),(3,1,62)],[(0,1.5,65),(1.5,.5,64),(2,1,60),(3,1,65)],[(0,2,67),(2,1,64),(3,1,69)],[(0,1.5,69),(1.5,.5,67),(2,2,65)]]
TB=[[(0,2,70),(2,1,69),(3,1,67)],[(0,1.5,65),(1.5,.5,67),(2,2,69)],[(0,2,67),(2,1,65),(3,1,64)],[(0,3,62),(3,1,57)]]
