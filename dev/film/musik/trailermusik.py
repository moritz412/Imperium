"""Trailermusik, komponiert auf den Schnitt: 120 Schlaege je Minute, 1 Schlag = 0,5 s = 12 Filmbilder, 1 Takt = 48 Bilder. d-Moll, ein Thema (D-A-B-A / F-E-D),
   erst geahnt (Celli), dann im Marsch, am Hoehepunkt im vollen Blech, zuletzt allein auf der Geige.   python3 trailermusik.py <ziel.wav>"""
import sys;from orchester import *
T0=3.5;S=.5;ENDE=T0+18*2+.6   # Vorspiel 3,5 s, dann 18 Takte
def b(takt,schl=0): return T0+(takt-1)*4*S+schl*S
vc=Instr('Strings/Cello Section/spic',off=1);vcs=Instr('Strings/Cello Section/susvib',off=1);va=Instr('Strings/Viola Section/spic',off=1);vas=Instr('Strings/Viola Section/susvib',off=1);vl=Instr('Strings/Violin Section/Spic',off=1);vls=Instr('Strings/Violin Section/susVib',off=1);vlt=Instr('Strings/Violin Section/Trem',off=1)
kb=Instr('Strings/Solo Contrabass/SusVib',off=1);kbs=Instr('Strings/Solo Contrabass/Spic',off=1);ho=Instr('Brass/F Horn/sus',off=1);hos=Instr('Brass/F Horn/stac',off=1);po=Instr('Brass/Tenor Trombone/sus',off=1);pos=Instr('Brass/Tenor Trombone/stac',off=1);tu=Instr('Brass/Tuba/sus',off=1);tus=Instr('Brass/Tuba/stac',off=1);tr=Instr('Brass/Trumpet/sus',off=1);trs=Instr('Brass/Trumpet/stac',off=1);so=Instr('Strings/Solo Violin/Arco Vib',off=0)
ST,BL,SZ,TI,SO=(Spur(ENDE) for _ in range(5))
rng=np.random.default_rng(12);w=lambda:rng.uniform(-.006,.006)
D2,F2,G2,A2,Bb1,C2,D3,E3,F3,G3,A3,Bb3,C4,D4,E4,F4,G4,A4,Bb4,C5,Cs4,D5,E5,F5,G5,A5=38,41,43,45,34,36,50,52,53,55,57,58,60,62,64,65,67,69,70,72,61,74,76,77,79,81
AK={'Dm':(D2,[D3,A3,D4,F4]),'Bb':(Bb1,[D3,F3,Bb3,D4]),'F':(F2,[C4-12,F3,A3,C4]),'C':(C2,[E3,G3,C4,E4]),'Gm':(G2-12,[D3,G3,Bb3,D4]),'A':(A2-12,[E3,A3,Cs4,E4]),'Am':(A2-12,[E3,A3,C4,E4])}
def gr(k,t,l=1.,f=1.012,d=None): TI.setze(t,schlag(f'BDrumNewhit_v{k}_rr{1+int(rng.integers(2))}_Sum.wav',l,f,d))
def pauke(m,t,l=1.,hart=True):   # Kessel 1 (Fis2) auf den Ton gestimmt
    TI.setze(t,schlag(f"Timpani/Timpani1_Hit_v{3 if hart else 1}_rr{1+int(rng.integers(2))}_Sum.wav",l,2**((m-42)/12),2.2),.15)
def becken(t,l=1.,art='ff'): TI.setze(t,schlag(f'cymbal-crash1_{art}_rr{1+int(rng.integers(2))}.wav',l),-.1)
def schwell(t,l=1.,art='Median',spitze=3.55): TI.setze(t-spitze,schlag(f'susCymb1-cresc-{art}_v1.wav',l,1,spitze+1.2,1.1),.1)
def trom(t,l=1.): TI.setze(t+w(),schlag(f'Snare2-HitSN_v{7 if l>.35 else 5}_rr{1+int(rng.integers(2))}_Sum.wav',l),.2)
def tief(t,l=1.,f0=62,f1=34,d=1.7):   # tiefer Schlag unter den grossen Treffern
    n=int(d*R);u=np.arange(n)/R;f=f1+(f0-f1)*np.exp(-u*9);y=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-u*2.6)*np.clip(u/.004,0,1);TI.setze(t,(np.tanh(y*1.6)*.62*l)[:,None].repeat(2,1).astype('float32'))
def ostinato(takt,ak,st=1.,geige=False,sechz=False):
    g,a=AK[ak];m=[a[0],a[0],a[1],a[0],a[0],a[2]if len(a)>2 else a[1],a[1],a[0]]
    for i in range(8):
        t=b(takt,i*.5);ac=1.2 if i in(0,3,6) else .75
        ST.setze(t+w(),vc.ton(m[i],.26,.9*st*ac,.10),-.35);ST.setze(t+w(),va.ton(m[i]+12,.24,.7*st*ac,.10),.3)
        if i in(0,3,6): ST.setze(t+w(),kbs.ton(g,.35,.9*st,.15),-.15)
        if geige: ST.setze(t+w(),vl.ton(m[i]+24 if m[i]+24<86 else m[i]+12,.22,.55*st*ac,.10),.45)
        if sechz:
            ST.setze(t+.125+w(),va.ton(m[i]+12,.13,.45*st,.06),.3);ST.setze(t+.125+w(),vc.ton(m[i],.13,.5*st,.06),-.35)
            if geige: ST.setze(t+.125+w(),vl.ton(m[i]+24 if m[i]+24<86 else m[i]+12,.12,.36*st,.06),.45)
def flaeche(takt,ak,laut=.4,dauer=2.,blech=0.,ein=.12):
    g,a=AK[ak];t=b(takt);ST.setze(t,kb.ton(g,dauer,laut*.9,.3,ein))
    for i,m in enumerate(a): ST.setze(t,(vcs if i<2 else vas).ton(m,dauer,laut*.55,.35,ein),-.3+.2*i)
    if blech:
        BL.setze(t,tu.ton(g if g>=29 else g+12,dauer,blech*.8,.25,.03),.1)
        for i,m in enumerate(a[:3]): BL.setze(t,po.ton(m,dauer,blech*.5,.25,.04),.15+.12*i)
def stoss(takt,schl,ak,l=1.):
    g,a=AK[ak];t=b(takt,schl);BL.setze(t,tus.ton(g if g>=29 else g+12,.4,l*.9,.2),.1)
    for i,m in enumerate(a[:3]): BL.setze(t,pos.ton(m,.35,l*.55,.2),.15+.1*i);BL.setze(t,hos.ton(m+(12 if m<55 else 0),.35,l*.4,.2),-.4)
def melodie(L,takt,instr,laut,vers=0,sp=None,pan=0.,ein=.03):   # L: (Schlag, Laenge in Schlaegen, Ton)
    for s,d,m in L: (sp or BL).setze(b(takt,s),instr.ton(m+vers,d*S*.97,laut,.22,ein),pan)
# ---------- Vorspiel (Pfuetze): Bordun, die Schritte als ferne Trommel, Becken schwillt in den Schnitt
ST.setze(0,kb.ton(D2,3.6,.42,.12,1.6));ST.setze(.4,vcs.ton(D3,3.1,.22,.1,2.2),-.3);ST.setze(1.6,vlt.ton(A4,1.85,.16,.08,1.6),.4)
for t,l in((.55,.22),(1.25,.3),(1.85,.4),(2.35,.52),(2.8,.66)): gr(5,t,l,.86,1.6)
schwell(T0-.06,.55,'Median',3.4)
# ---------- 1-2 Antike: Thema im Bass angedeutet, harter Marsch
for k,ak in((1,'Dm'),(2,'Bb')): ostinato(k,ak,.95);flaeche(k,ak,.30)
tief(b(1),1.);gr(7,b(1),1.);stoss(1,0,'Dm',1.);stoss(1,1,'Dm',.7);stoss(1,2,'Dm',1.15);gr(7,b(1,2),1.1);tief(b(1,2),.9);becken(b(1,2),.35,'mf')
for s in(3,3.5): gr(6,b(1,s),.6)
melodie([(0,2,D3),(2,2,A3)],1,ho,.45,0,pan=-.4);melodie([(0,1.5,Bb3),(1.5,.5,A3),(2,2,F3)],2,ho,.5,0,pan=-.4)
gr(7,b(2),.85);gr(6,b(2,1.5),.55);gr(7,b(2,2),1.);tief(b(2,2),.8);gr(5,b(2,3),.5);gr(5,b(2,3.5),.6)
# ---------- 3-5 Karte: weit und getragen, Pauke auf jede Eroberung (ab Schlag 2), das Thema geht auf
for k,ak,l in((3,'Dm',.42),(4,'F',.52),(5,'C',.64)):
    flaeche(k,ak,l,2.,.0 if k==3 else .22+.12*(k-4),.10);ostinato(k,ak,.42+.13*(k-3),k==5)
melodie([(0,2,D4),(2,1,A3),(3,1,D4)],3,ho,.42,0,pan=-.35);melodie([(0,1.5,F4),(1.5,.5,E4),(2,1,C4),(3,1,F4)],4,ho,.55,0,pan=-.35);melodie([(0,2,G4),(2,1,E4),(3,1,A4)],5,ho,.68,0,pan=-.35)
melodie([(0,1.5,F4),(1.5,.5,E4),(2,1,C4),(3,1,F4)],4,vls,.32,12,ST,.4,.06);melodie([(0,2,G4),(2,1,E4),(3,1,A4)],5,vls,.46,12,ST,.4,.06)
for i in range(10): t=b(3,2+i);pauke([D2,D2,F2,F2,F2,F2,C2,C2,C2,C2][i],t,.35+.06*i);gr(5 if i<6 else 6,t,.35+.05*i)
schwell(b(6)-.02,.7)
# ---------- 6-7 Ritter: Blech, Dreischlag
for k,ak in((6,'Gm'),(7,'A')): ostinato(k,ak,1.05,True);flaeche(k,ak,.4,2.,.34)
tief(b(6),.9);gr(7,b(6),1.);becken(b(6),.55);stoss(6,0,'Gm',1.);stoss(6,1,'Gm',.7);stoss(6,2,'Gm',1.25);gr(7,b(6,2),1.2);tief(b(6,2),1.1);becken(b(6,2),.5,'mf')
melodie([(0,2,G3),(2,1.5,D4),(3.5,.5,Bb3)],6,ho,.6,0,pan=-.35);melodie([(0,2,A3),(2,2,Cs4)],7,ho,.62,0,pan=-.35)
for s in(0,1,2,2.5,3,3.25,3.5,3.75): gr(6,b(7,s),.45+.12*s);
for i in range(8): trom(b(7,2+i*.25),.10+.05*i)
schwell(b(8)-.02,.8,'Short',1.5)
# ---------- 8-10 Tempo zieht an: Sechzehntel, Trommeln, Halbtakt-Schlaege
for k,ak in((8,'Dm'),(9,'Bb'),(10,'C')):
    ostinato(k,ak,1.15,True,True);flaeche(k,ak,.42,2.,.40+.06*(k-8));gr(7,b(k),1.);tief(b(k),.85);becken(b(k),.45,'mf')
    for s in(0,.75,1.5,2,2.75,3.5): stoss(k,s,ak,.55+.1*(k-8)+(.25 if s in(0,2) else 0));gr(6,b(k,s),.6)
    for i in range(16): trom(b(k,i*.25),(.34 if i%4==0 else .13)+.035*(k-8))
melodie([(0,2,D4),(2,1,F4),(3,1,E4)],8,ho,.7,0,pan=-.35);melodie([(0,2,D4),(2,1,F4),(3,1,G4)],9,ho,.75,0,pan=-.35);melodie([(0,2,G4),(2,1,E4),(3,1,C5)],10,ho,.8,0,pan=-.35)
melodie([(0,2,D4),(2,1,F4),(3,1,G4)],9,vls,.5,12,ST,.4);melodie([(0,2,G4),(2,1,E4),(3,1,C5)],10,vls,.6,12,ST,.4)
for i in range(8): gr(6,b(10,2+i*.25),.4+.08*i)
schwell(b(11)-.02,1.,'Median',3.55)
# ---------- 11-13 Hoehepunkt (Batterie): volles Orchester, das Thema in Trompeten und Hoernern, jeder Schlag ein Geschuetz
for k,ak in((11,'Dm'),(12,'F'),(13,'Gm')):
    ostinato(k,ak,1.2,True,True);flaeche(k,ak,.55,2.,.72);becken(b(k),.8 if k==11 else .6);tief(b(k),1.1)
    for s in range(4): gr(7,b(k,s),.95 if s%2==0 else .7);pauke(AK[ak][0] if AK[ak][0]>33 else AK[ak][0]+12,b(k,s),.6)
    for i in range(16): trom(b(k,i*.25),.42 if i%4==0 else .19)
for inst,v,l,sp,pan in((tr,0,.62,BL,.25),(ho,-12,.85,BL,-.35),(vls,0,.62,ST,.4)):
    melodie([(0,1.5,D5),(1.5,.5,E5),(2,2,F5)],11,inst,l,v,sp,pan);melodie([(0,1.5,A5),(1.5,.5,G5),(2,1,F5),(3,1,E5)],12,inst,l,v,sp,pan);melodie([(0,2,D5),(2,1,F5),(3,.85,G5)],13,inst,l*1.08,v,sp,pan)
# ---------- 14-15 Feld danach: der letzte Schlag verhallt, das Thema allein auf der Geige
tief(b(14),1.2,60,30,3.);gr(7,b(14),1.);TI.setze(b(14),schlag('gongHit_mf.wav',.18,1,6,3.5))
ST.setze(b(14),kb.ton(D2,5.6,.26,1.2,.5));ST.setze(b(14,1),vcs.ton(D3,4.9,.14,1.2,1.),-.3)
for s,d,m in((1,2,D5),(3,1.1,F5),(4,1.6,E5),(5.6,2.6,A4)): SO.setze(b(14,s)+.03,so.ton(m,d*S,.42,.35,.12),.12)
# ---------- 16 Tafel: Vorhalt, Atem
flaeche(16,'A',.2,1.7,0,.5);SO.setze(b(16)+.05,so.ton(Cs4+12,.9*2*.8,.32,.4,.25),.12)
schwell(b(17)-.02,.9,'Short',1.5)
# ---------- 17-18 Siegel: ein grosser Schlag, D-Dur-Schluss
tief(b(17),1.35,66,30,3.2);gr(7,b(17),1.25,.85);becken(b(17),.75);TI.setze(b(17),schlag('gongHit_fff.wav',.6,1,6,3.5))
for m,l in((26+12,.9),): BL.setze(b(17),tu.ton(m,3.0,.9,1.4,.02))
for m in(D3,A3,D4): BL.setze(b(17),po.ton(m,3.2,.62,1.4,.03),.2)
for m in(A3,D4,54+12): BL.setze(b(17),ho.ton(m,3.4,.6,1.5,.04),-.35)
for m in(D5,): BL.setze(b(17),tr.ton(m,2.8,.45,1.4,.04),.25)
for inst,m,p in((kb,D2,0),(vcs,D3,-.3),(vcs,A3,-.3),(vas,D4,.2),(vas,66,.2),(vls,A4,.4),(vls,D5,.4),(vls,D5+12,.45)): ST.setze(b(17),inst.ton(m,3.7,.55,1.5,.05),p)
for t,l in((2,.5),(3,.6),(3.5,.75),(4,1.)): gr(6,b(17,t),l*.55)
def normal(x,ziel): return x*(ziel/np.sqrt((x**2).mean()+1e-9))
st=filt(ST.b,38,'high');bl=filt(BL.b,45,'high');ti=TI.b
mix=saal(st,2.6,.34)*1.0+saal(bl,2.8,.34,.028)*.92+saal(ti,2.4,.20,.015)*.98+saal(SO.b,3.4,.55,.03)*.95
n=int(ENDE*R);mix=mix[:n];mix[-int(.8*R):]*=np.linspace(1,0,int(.8*R))[:,None]**1.4
# Steigerung ueber das ganze Stueck: Lautstaerke je Taktanfang (dB)
KU=[(0,-6),(1,-3.5),(3,-5),(5.9,-3),(6,-3),(7.9,-2.5),(8,-2),(10.9,0),(11,2.2),(13.95,2.8),(14,0),(16.9,-1),(17,3),(19,3)]
gt=np.arange(n)/R;mix*=(10**(np.interp(gt,[0 if k==0 else b(k) for k,_ in KU],[d for _,d in KU])/20))[:,None]
# sanfte Verdichtung: Bus-Kompressor 2:1
e=np.abs(mix).max(1);k=int(.012*R);h=np.maximum.reduceat(e,np.arange(0,len(e),k));g=np.zeros_like(h);z=0
for i,x in enumerate(h): z=max(x,z*np.exp(-k/R/.16));g[i]=z
sch=.62;gg=np.where(g>sch,(sch+(g-sch)*.5)/np.maximum(g,1e-6),1);mix=mix*np.interp(np.arange(n),np.arange(len(gg))*k+k/2,gg)[:,None]
mix=np.tanh(mix/np.abs(mix).max()*1.25)*.82
sf.write(sys.argv[1],mix.astype('float32'),R,subtype='FLOAT')
r=[np.sqrt((mix[int(b(i)*R):int(b(i+1)*R)]**2).mean()) for i in range(1,19) if b(i+1)*R<=n+R]
print('Ende',ENDE,'Pegel je Takt dB',[round(20*np.log10(x+1e-9),1) for x in r])
