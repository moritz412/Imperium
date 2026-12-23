# Luftbild-Boden für die Kampagnenkarte: kachelbare Textur (1024), von oben gesehen: Gras, Erde, Büsche mit Schatten, Steine, Trampelpfade.
# RGB = Farbfaktor (128 = unverändert), A = Bewuchs (Büsche), wird im Shader mit der Landfarbe multipliziert. Aufruf: python luftboden.py ziel.webp [saat]
import sys, numpy as np, cv2
N=1024; ziel=sys.argv[1]; rs=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 7)
def um(f,a,*p,**k):   # Filter mit umlaufendem Rand
    q=np.pad(a,8,mode='wrap'); return f(q,*p,**k)[8:-8,8:-8]
def rausch(zellen,okt=5,ab=.55):   # periodisches Rauschen
    a=np.zeros((N,N),np.float32); g=1.; s=0.
    for o in range(okt):
        z=zellen*2**o
        if z>N//2: break
        k=rs.random((z,z),np.float32); k=np.pad(k,2,mode='wrap')
        m=(np.arange(N)+.5)/N*z+1.5
        a+=g*cv2.remap(k,np.tile(m.astype(np.float32),(N,1)),np.tile(m.astype(np.float32)[:,None],(1,N)),cv2.INTER_CUBIC); s+=g; g*=ab
    a/=s; return (a-a.mean())/a.std()
def wsm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
gross=rausch(3,6,.6); mittel=rausch(11,5,.6); fein=rausch(60,4,.7); korn=rs.normal(0,1,(N,N)).astype(np.float32); korn=um(cv2.GaussianBlur,korn,(0,0),.7); korn/=korn.std()
# Hangwasser: feine Rinnen aus verzogenem Gratrauschen
rinne=1-np.abs(rausch(7,5,.55))*1.9; rinne=np.clip(rinne,0,1)**3
h=.5*gross+.35*mittel+.25*fein-.5*rinne
gx=um(cv2.Sobel,h,cv2.CV_32F,1,0,ksize=3); licht=np.clip(gx/ (gx.std()*3),-1,1)
gras=np.array([.96,1.06,.86],np.float32); dorr=np.array([1.10,1.03,.84],np.float32); erde=np.array([1.09,.96,.82],np.float32)
t=wsm(-.5,.9,gross*.6+mittel*.6)[...,None]; e=wsm(.75,1.5,mittel*.7+fein*.35-gross*.4+rinne*1.1)[...,None]
C=gras*(1-t)+dorr*t; C=C*(1-e)+erde*e
C*=(1+.10*fein+.085*korn+.13*licht-.10*rinne)[...,None]
A=np.zeros((N,N),np.float32)
def klecks(x,y,r,far,hell,al):   # periodisch gemalt, Unterabtastung über shift
    for dx in(-N,0,N):
        for dy in(-N,0,N):
            X,Y=x+dx,y+dy
            if -20<X<N+20 and -20<Y<N+20: yield X,Y
def malen(ziel,x,y,r,far):
    for X,Y in klecks(x,y,r,None,None,None): cv2.circle(ziel,(int(X*16),int(Y*16)),max(1,int(r*16)),far,-1,cv2.LINE_AA,4)
schatten=np.zeros((N,N),np.uint8); busch=np.zeros((N,N),np.uint8); glanz=np.zeros((N,N),np.uint8); stein=np.zeros((N,N),np.uint8); ton=np.zeros((N,N),np.uint8)
dicht=wsm(.1,1.6,-gross*.5+rausch(9,3,.6)*.75+rinne*1.1)
n=0
while n<5200:
    x,y=rs.random(2)*N; d=dicht[int(y),int(x)]
    if rs.random()>.03+d**1.4: continue
    r=rs.uniform(1.1,2.5)*(1+.9*d*rs.random()); n+=1
    malen(schatten,x+r*1.25,y+r*.2,r*1.1,255); malen(busch,x,y,r,255); malen(ton,x,y,r,int(rs.uniform(60,255))); malen(glanz,x-r*.35,y-r*.2,r*.5,255)
for _ in range(700):
    x,y=rs.random(2)*N
    if e[int(y),int(x),0]<.25 and rs.random()<.85: continue
    r=rs.uniform(.6,1.6); malen(schatten,x+r,y+r*.2,r,190); malen(stein,x,y,r,255)
f=lambda a:um(cv2.GaussianBlur,a,(0,0),.6).astype(np.float32)[...,None]/255
C*=1-.5*f(schatten); bu=f(busch); to=f(ton)
BU=np.array([.52,.66,.42],np.float32)*(.72+.6*to); C=C*(1-bu)+BU*bu; C*=1+.42*f(glanz)*bu
st=f(stein)*.8; C=C*(1-st)+np.array([1.34,1.32,1.25],np.float32)*st
C/=C.reshape(-1,3).mean(0)   # Mittel 1: Landfarbe bleibt erhalten
rgb=np.clip(C*128,0,255).astype(np.uint8)
out=np.dstack([rgb[...,::-1],np.clip(bu[...,0]*255,0,255).astype(np.uint8)])
cv2.imwrite(ziel,rgb[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88]); print(rgb.shape,rgb.reshape(-1,3).mean(0),rgb.std())
