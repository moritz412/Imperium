"""Kurze, saubere Einzelgeraeusche fuer die Schlacht (Moritz 29.12.: „kleiner Schnipsel je Situation“). Ein Ereignis je Datei, nie eine ganze Szene.
   Sehne, Flug, Einschlag, Schild, Klinge und Schritt sind berechnet (Koerperklang aus gedaempften Eigenschwingungen + Anschlagrauschen). python3 schnipsel.py <ziel>"""
import sys,os,subprocess,numpy as np
from scipy.signal import butter,sosfilt
R=44100;rng=np.random.default_rng(29)
def filt(x,f,a,o=2): return sosfilt(butter(o,f,a,fs=R,output='sos'),x)
def rau(n): return rng.standard_normal(n)
def huell(n,an,ab): u=np.arange(n)/R;return np.clip(u/an,0,1)*np.exp(-u/ab)
def klang(n,fs,ab,st): u=np.arange(n)/R;return sum(s*np.sin(2*np.pi*f*u+rng.uniform(0,6))*np.exp(-u/a) for f,a,s in zip(fs,ab,st))
def norm(x,p=.9): return x*p/(np.abs(x).max()+1e-9)
def sehne():   # Loslassen: Klack der Finger, dumpfe Saite, Nachschwingen des Holzes
    n=int(.42*R);f=rng.uniform(78,120);p=int(R/f);b=np.convolve(rng.uniform(-1,1,p),np.ones(9)/9,'same');y=np.empty(n)
    for i in range(0,n,p): y[i:i+p]=b[:min(p,n-i)];b=.88*(.5*b+.5*np.roll(b,1))
    u=np.arange(n)/R;holz=klang(n,[rng.uniform(170,230),rng.uniform(410,520),rng.uniform(820,1010)],[.055,.03,.018],[.8,.6,.35])*np.clip(u/.0015,0,1);klack=filt(rau(n),[1400,5200],'band')*np.exp(-u*230)
    return norm(y*np.exp(-u*15)*1.5+holz*.9+klack*1.1)
def flug():    # Pfeil zieht weg: Rauschband faellt, leises Flattern der Federn
    d=rng.uniform(.38,.7);n=int(d*R);u=np.linspace(0,1,n);f1,f2=rng.uniform(3200,4600),rng.uniform(1100,1700);h=rau(n);y=sum(filt(h,[f*.8,f*1.25],'band')*np.exp(-((u-c)/.24)**2) for c,f in((0,f1),(.33,f1*.7+f2*.3),(.66,f1*.35+f2*.65),(1,f2)))
    return norm(y*np.clip(u/.06,0,1)*np.exp(-u*3.1)*(1+.3*np.sin(2*np.pi*rng.uniform(28,42)*u*d)),.75)
def treff(art):   # Pfeil in Holz oder Erde
    n=int(.3*R);u=np.arange(n)/R
    if art=='holz': y=klang(n,[rng.uniform(190,260),rng.uniform(480,620),rng.uniform(1050,1400)],[.045,.028,.014],[1,.7,.4])+filt(rau(n),[900,4500],'band')*np.exp(-u*260)*1.2+.25*klang(n,[rng.uniform(34,52)*4],[.09],[1])*(1+np.sin(2*np.pi*38*u))
    else: y=filt(rau(n),420,'low')*np.exp(-u*48)*3+filt(rau(n),[1200,5000],'band')*np.exp(-u*120)*.35
    return norm(y*np.clip(u/.001,0,1))
def schild():  # Hieb auf Holzschild mit Leder und Eisenrand
    n=int(.5*R);u=np.arange(n)/R;g=rng.uniform(95,140);y=klang(n,[g,g*1.62,g*2.41,g*3.3,g*4.6],[.10,.075,.05,.032,.02],[1,.8,.6,.45,.3])+filt(rau(n),[500,3200],'band')*np.exp(-u*130)*1.4
    y+=.10*klang(n,[rng.uniform(1900,2600),rng.uniform(3100,3900)],[.05,.035],[1,.7]);return norm(np.tanh(y*.8)*np.clip(u/.0012,0,1))
def klinge():  # Stahl auf Stahl: unharmonische Teiltoene, sehr kurzer Anschlag, schnelles Verklingen
    n=int(.8*R);u=np.arange(n)/R;g=rng.uniform(620,980);v=np.array([1,2.76,5.40,8.93,3.94,6.71])*rng.uniform(.97,1.03,6);y=klang(n,g*v,[.16,.12,.07,.04,.09,.05],[.35,.8,.7,.45,.6,.4])+filt(rau(n),[3000,12000],'band')*np.exp(-u*170)*1.6
    if rng.random()<.5: y+=filt(rau(n),[4200,9000],'band')*huell(n,.03,.10)*.35   # Schleifen
    return norm(y*np.clip(u/.0008,0,1),.8)
def stoss():   # zwei Schilde und Koerper: tief, breit, ohne Ton
    n=int(.7*R);u=np.arange(n)/R;y=filt(rau(n),[45,190],'band')*np.exp(-u*13)*3.2+klang(n,[62,97,148],[.12,.09,.06],[1,.7,.5])+filt(rau(n),[300,1800],'band')*np.exp(-u*45)*.8;return norm(np.tanh(y)*np.clip(u/.002,0,1))
def schritt(): # Sandale oder Stiefel auf Erde
    n=int(.22*R);u=np.arange(n)/R;return norm(filt(rau(n),[70,320],'band')*np.exp(-u*42)*2.5+filt(rau(n),[1500,6000],'band')*huell(n,.012,.03)*.4,.7)
def huf():     # nur mit Reitern
    n=int(.24*R);u=np.arange(n)/R;return norm(filt(rau(n),[55,240],'band')*np.exp(-u*34)*2.6+klang(n,[rng.uniform(80,110)],[.04],[1]),.8)
ART=dict(sehne=(sehne,8),flug=(flug,8),treff_holz=(lambda:treff('holz'),6),treff_erde=(lambda:treff('erde'),5),schild=(schild,8),klinge=(klinge,8),stoss=(stoss,6),schritt=(schritt,8),huf=(huf,6))
def alle(): return {k:[f() for _ in range(n)] for k,(f,n) in ART.items()}
def mp3(x,p,r='96k'):
    x=np.asarray(x);x=x if x.ndim==2 else x[:,None];q=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','f32le','-ac',str(x.shape[1]),'-ar',str(R),'-i','-','-b:a',r,p],stdin=subprocess.PIPE);q.communicate(x.astype(np.float32).tobytes())
if __name__=='__main__':
    Z=sys.argv[1];os.makedirs(Z,exist_ok=True)
    for k,L in alle().items():
        for i,x in enumerate(L,1): mp3(x,f'{Z}/s_{k}_{i}.mp3','64k')
