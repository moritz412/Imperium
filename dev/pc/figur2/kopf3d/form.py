import cv2
from basis import *; from lm import lm
from scipy.optimize import least_squares
V='/home/claude/vorlagen/'
IV=cv2.imread(V+'gesicht_a.jpg')[...,::-1].copy();IP=cv2.imread(V+'gesicht_a_profil.jpg')[...,::-1].copy();IH=cv2.imread(V+'gesicht_a_hinten.jpg')[...,::-1].copy()
LV=lm(IV,(511,560,900,0))[0];LP=lm(IP,(420,560,900,0))[0]
def basis_lm(P):
    """Landmarken des Grundkopfs als Punkte auf der Haut"""
    M=np.array([0,-.09,1.62]);F=np.vstack([kopf(P,HAUT),AUGE]);nH=len(kopf(P,HAUT))
    U,Z=sicht(P,dreh(0),3400,(450,450),M,900,900);t,z,b=raster(U,Z,F,900,900);N=normalen(P,F);nn=(N[F[t]]*b[...,None]).sum(2);s=np.clip(nn@np.array([-.3,-.8,.45]),0,1)*.75+.25
    I=np.where((t>=0)[...,None],s[...,None]*np.array([225,180,150]),128.);q=(P[F[t]]*b[...,None]).sum(2);ey=(t>=nH);I[ey]=225;d=np.hypot(abs(q[...,0])-abs(P[TEIL==126][:,0].mean()),q[...,2]-P[TEIL==126][:,2].mean());I[ey&(d<.0058)]=(40,25,20)
    L,_=lm(I.astype('u1').copy(),(450,480,750,0));x=(L[:,0]-450)/3400+M[0];zz=(450-L[:,1])/3400+M[2]
    t2,z2,_=raster(U,Z,kopf(P,HAUT),900,900);j=np.clip(L[:,1].round().astype(int),0,899);i=np.clip(L[:,0].round().astype(int),0,899);ok=t2[j,i]>=0;y=np.where(ok,z2[j,i]+M[1],0)
    # links/rechts mitteln
    return np.c_[x,y,zz],ok
# Spiegelpaare aus den Grundpunkten
def paare(A):
    B=A*[-1,1,1];return np.argmin(((A[:,None]-B[None])**2).sum(2),1)
def ziel(P):
    A,ok=basis_lm(P);sp=paare(A)
    A=(A+A[sp]*[-1,1,1])/2
    X=np.c_[LV[:,0]-511,-LV[:,1]].astype('f8')
    # Massstab vorn: aehnlich zum Grundkopf (Augenwinkel, Gesichtshoehe)
    s=np.std(X[ok],0).mean()/np.std(A[ok][:,[0,2]],0).mean();x=X[:,0]/s;z=X[:,1]/s;z+=A[ok,2].mean()-z[ok].mean();x-=((x+x[sp])/2).mean()
    # Symmetrie halb: ein Mensch ist nie ganz gleich
    xs=(x-x[sp])/2;zs=(z+z[sp])/2;x=.5*x+.5*xs;z=.5*z+.5*zs
    y0=A[:,1];nah=x>-.01   # im Profilbild sichtbare Seite: Bild zeigt seine linke Seite (x>0)
    w=np.where(x>.004,1.,np.where(x>-.004,.3,.06))*ok
    n=len(x)
    def modell(p,y):
        R=dreh(p[0],p[1]);cr,sr=np.cos(p[2]),np.sin(p[2]);Q=(np.c_[x,y,z]-[0,-.05,1.6])@R.T;a=Q[:,0]*cr-Q[:,2]*sr;b=Q[:,0]*sr+Q[:,2]*cr;return np.c_[p[3]+a*p[5],p[4]-b*p[5]]
    def res(v):
        p=v[:6]*[1,1,1,100,100,1000];y=v[6:];d=(modell(p,y)-LP[:,:2])*w[:,None]
        return np.r_[d.ravel()/3,(y-y0)*ok*120,(y-y[sp])*250]
    v=np.r_[-60,0,0,4,5.5,3.5,y0];r=least_squares(res,v,method='trf',x_scale=np.r_[10,5,.1,1,1,1,np.full(n,.01)]);p=r.x[:6]*[1,1,1,100,100,1000];y=r.x[6:]
    d=(modell(p,y)-LP[:,:2]);print('Pose Profil',p.round(2),'Fehler px',np.abs(d[w>.9]).mean().round(2),'Massstab',round(s),'Tiefe geaendert mm',(np.abs(y-y0)[ok].mean()*1000).round(1),(np.abs(x-A[:,0])[ok].mean()*1000).round(1),(np.abs(z-A[:,2])[ok].mean()*1000).round(1))
    return A,np.c_[x,y,z],ok,sp,s,p
if __name__=='__main__':
    for n in('breit','kantig','hager','jung','alt','kraeftig'):print(n);ziel(lade(n))
