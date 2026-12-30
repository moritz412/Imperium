"""Kleiner Orchester-Abspieler fuer die Trailermusik: Einzeltoene aus VSCO 2 Community Edition (CC0, github.com/sgossner/VSCO-2-CE).
   ORCH = Ordner des ausgecheckten Archivs. Tonhoehe wird je Datei gemessen (Oktavangaben im Archiv sind uneinheitlich)."""
import os,re,glob,json,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
ORCH=os.environ.get('ORCH','/home/claude/orch/vsco');R=48000
PC={n:i for i,n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def lade(p,_c={}):
    if p not in _c:
        x,r=sf.read(p,dtype='float32');x=x if x.ndim==2 else np.stack([x,x],1)
        if r!=R: x=resample_poly(x,160,147,axis=0).astype('float32') if r==44100 else x
        m=np.abs(x).max(1);i=int(np.argmax(m>.06*m.max()));_c[p]=x[max(0,i-int(.004*R)):]
    return _c[p]
def grund(p,pc):
    x=lade(p).mean(1);a=int(.12*R);x=x[a:a+int(.6*R)]
    if len(x)<4000: x=lade(p).mean(1)
    x=x*np.hanning(len(x));n=1<<18;S=np.abs(np.fft.rfft(x,n))**2;ac=np.fft.irfft(S);W=[]
    for o in range(1,8):
        m=12*(o+1)+pc;t=R/(440*2**((m-69)/12))
        if t>18: W.append((ac[int(t*.985):int(t*1.015)+2].max()/ac[0],m))
    g=max(w for w,_ in W);return max(m for w,m in W if w>=.86*g)   # hoechste Lage, deren Periode wirklich passt
class Instr:
    def __init__(s,ordner,dyn=None,off=None):
        s.N={}
        for p in sorted(glob.glob(os.path.join(ORCH,ordner,'*.wav'))):
            q=re.search(r'_([A-G]#?)(-?\d)_v(\d+)',p) or re.search(r'_([A-G]#?)(-?\d)_m?([fp])',p)
            if not q: continue
            v={'f':9,'p':1}.get(q[3]) or int(q[3]);m=12*(int(q[2])+1+off)+PC[q[1]] if off is not None else grund(p,PC[q[1]])
            s.N.setdefault(m,{}).setdefault(v,[]).append(p)
        s.z=0
    def ton(s,m,dauer,laut=1.,aus=.12,ein=0.,staerke=1.,stark=True):
        b=min(s.N,key=lambda k:(abs(k-m),k));V=s.N[b];v=max(V) if stark else min(V);L=V[v];s.z+=1;x=lade(L[s.z%len(L)])
        f=2**((m-b)/12);n=min(int(dauer*R)+int(aus*R),int(len(x)/f)-2);t=np.arange(n)*f;i=t.astype(int);k=(t-i)[:,None].astype('float32');y=x[i]*(1-k)+x[i+1]*k
        sp=np.abs(y[:int(.5*R)]).max()+1e-6;y=y/sp*.5*laut
        h=np.ones(n,'float32')
        if ein: a=min(n,int(ein*R));h[:a]*=np.linspace(0,1,a)**1.3
        a=min(n,int(aus*R));h[-a:]*=np.linspace(1,0,a)**1.5
        return y*h[:,None]
def schlag(p,laut=1.,f=1.,dauer=None,aus=.4):
    x=lade(os.path.join(ORCH,'Percussion',p));n=int(len(x)/f)-2
    if dauer: n=min(n,int(dauer*R))
    t=np.arange(n)*f;i=t.astype(int);y=x[i].copy();y=y/(np.abs(y).max()+1e-6)*.8*laut;a=min(n,int(aus*R));y[-a:]*=np.linspace(1,0,a)[:,None];return y
class Spur:
    def __init__(s,ende): s.b=np.zeros((int((ende+6)*R),2),'float32')
    def setze(s,t,y,pan=0.):
        i=int(t*R)
        if i<0: y=y[-i:];i=0
        n=min(len(y),len(s.b)-i)
        if n>0: s.b[i:i+n]+=y[:n]*np.array([min(1,1-pan),min(1,1+pan)],'float32')
def saal(x,laenge=2.6,anteil=.3,vor=.022,hell=5200,seed=5):
    rng=np.random.default_rng(seed);n=int(laenge*R);t=np.arange(n)/R;h=rng.standard_normal((n,2))*np.exp(-6.2*t/laenge)[:,None];h*=np.clip(t/.03,0,1)[:,None]
    h=sosfilt(butter(1,hell,'low',fs=R,output='sos'),h,axis=0);h=sosfilt(butter(2,140,'high',fs=R,output='sos'),h,axis=0);h/=np.sqrt((h**2).sum(0))
    w=np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1);v=int(vor*R);w=np.vstack([np.zeros((v,2)),w[:-v]]);return x+anteil*w
def filt(x,f,art,o=2): return sosfilt(butter(o,f,art,fs=R,output='sos'),x,axis=0)
