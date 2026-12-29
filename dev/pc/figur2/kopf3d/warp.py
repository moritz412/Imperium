import sys,pickle
from form import *
from scipy.interpolate import RBFInterpolator
def maske(I):
    g=np.median(np.r_[I[:60].reshape(-1,3),I[:300,:60].reshape(-1,3)],0);d=np.abs(cv2.GaussianBlur(I,(0,0),2).astype('f4')-g).max(2)
    # Hintergrundverlauf: flutfuellung
    m=(d>22).astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((13,13)));f=np.pad(m,1);h=np.zeros((f.shape[0]+2,f.shape[1]+2),'u1');cv2.floodFill(f,h,(0,0),2);return (f[1:-1,1:-1]!=2)
class Ansicht:   # Kamera je Bild: Welt -> Bildpunkt
    def __init__(s,I,R,rol,o,m,ur): s.I=I;s.R=R;s.rol=rol;s.o=np.array(o);s.m=m;s.ur=np.array(ur);s.M=maske(I);c,q=np.cos(rol),np.sin(rol);s.A=np.array([[c,0,-q],[-q,0,-c]])@np.array(R)
    def uv(s,P): return s.o+((P-s.ur)@s.A.T)*s.m
    def weg(s,d,n):   # Bildverschiebung (px) -> Raum; im Profil nur Tiefe und Hoehe, sonst Bildebene
        d=np.asarray(d)/s.m
        if n!=1: return d@s.A
        yz=d@np.linalg.inv(s.A[:,1:]).T;return np.concatenate([np.zeros_like(yz[...,:1]),yz],-1)
    def tief(s,P): return ((P-s.ur)@s.R.T)[:,1]
def ansichten(A,X,ok,s,p):
    z0=(X[:,2]*s+LV[:,1])[ok].mean()  # v = z0 - z*s
    vorn=Ansicht(IV,np.eye(3),0,(511,z0-1.6*s),s,(0,-.05,1.6)); prof=Ansicht(IP,dreh(p[0],p[1]),p[2],(p[3],p[4]),p[5],(0,-.05,1.6))
    hint=Ansicht(IH,np.diag([-1.,-1,1]),0,(512,z0-1.6*s),s,(0,-.05,1.6)); return vorn,prof,hint
def rand(P,F,a,H=1024):
    U,Z=a.uv(P),a.tief(P);t,z,b=raster(U,Z,F,H,H);m=(t>=0);k=m&~(cv2.erode(m.astype('u1'),np.ones((3,3)),borderValue=1)>0);j,i=np.nonzero(k);return U,Z,t,b,m,np.c_[i,j]
OHR_F=np.array([(690,431),(738,455),(752,500),(738,555),(690,608),(638,649),(607,628),(628,585),(622,558),(640,450),(650,500),(735,500),(705,510)],'f8')
OHR_N=np.array([(735,478),(772,492),(782,545),(765,590),(728,630),(680,658),(655,662),(682,612),(684,580),(690,500),(692,545),(762,550),(750,540)],'f8')
def ohrpunkte():
    import os
    if os.path.exists('ohr.npz'): o=np.load('ohr.npz');return o['t'],o['b']
    d=pickle.load(open('w_breit.pkl','rb'));P,F=d['P'],d['F'];z=np.load('an1.npz');a=Ansicht(IP,dreh(*z['g']),float(z['r']),z['o'],float(z['m']),(0,-.05,1.6));U,Z=a.uv(P),a.tief(P);t,_,b=raster(U,Z,F,1024,1024)
    j,i=OHR_N[:,1].astype(int),OHR_N[:,0].astype(int);assert (t[j,i]>=0).all();np.savez('ohr.npz',t=F[t[j,i]],b=b[j,i]);return F[t[j,i]],b[j,i]
def verformen(name,runden=7):
    P0=lade(name);A,X,ok,sp,s,p=ziel(P0);X=(X+X[sp]*[-1,1,1])/2;X[:,1]+=.0027*np.exp(-(X[:,0]/.022)**2);AN=ansichten(A,X,ok,s,p);P=P0.copy();F=kopf(P,HAUT,1.33)
    gut=ok.copy()
    # unscharfe Randpunkte (Gesichtsoval seitlich) schwaecher: nicht als feste Punkte
    innen=np.abs(A[:,0])<np.abs(A[gut,0]).max()*.93;gut&=innen
    alt=A.copy();anker=np.array([[x,y,1.36] for x in(-.16,-.06,0,.06,.16) for y in(-.12,0,.1)])
    TO,BO=ohrpunkte();mitte_=np.abs(A[:,0])<.008
    from scipy.spatial import cKDTree
    hk=np.unique(F);_,sv=cKDTree(P0[hk]).query(P0[hk]*[-1,1,1]);sv=hk[sv]
    def spiegeln(P): P[hk]=(P[hk]+P[sv]*[-1,1,1])/2
    def ohr(P,a=AN[1]):   # Ohr als Ganzes in der Profilebene schieben/drehen/strecken, weich auslaufend
        po=(P[TO]*BO[...,None]).sum(1);uv=a.uv(po);K=np.linalg.lstsq(np.c_[uv,np.ones(len(uv))],OHR_F,rcond=None)[0];d,_=cKDTree(po).query(P[hk]);w=np.clip((.058-d)/.044,0,1);w=w*w*(3-2*w);u=a.uv(P[hk]);v=a.weg(np.c_[u,np.ones(len(u))]@K-u,1)*w[:,None]*(P[hk,0]>0)[:,None]
        P[hk]+=v;q=np.zeros_like(P);q[hk]=v;P[hk]+=q[sv]*[-1,1,1]
    for r in range(runden):
        Q=[X[gut]];L=[alt[gut]];g2=gut;Q=[X[g2]];L=[alt[g2]]
        ohr(P) if r in(1,3,5) else None;po=(P[TO]*BO[...,None]).sum(1);L+=[po,po*[-1,1,1]];Q+=[po,po*[-1,1,1]]
        for n,a in enumerate(AN):
            U,Z,t,b,m,k=rand(P,F,a);d=cv2.GaussianBlur(cv2.distanceTransform(m.astype('u1'),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype('u1'),cv2.DIST_L2,5),(0,0),4);gx=np.gradient(d,axis=1);gy=np.gradient(d,axis=0)
            sel=k[::14];sel=sel[(sel[:,1]<(880 if n==0 else 820 if n==2 else 960))&(sel[:,0]>4)&(sel[:,0]<1019)]
            q=[];l=[]
            for i,j in sel:
                nn=-np.array([gx[j,i],gy[j,i]]);nn/=np.linalg.norm(nn)+1e-9;tt=np.arange(-85,86);c=np.clip((np.array([i,j])+tt[:,None]*nn).round().astype(int),0,1023);v=a.M[c[:,1],c[:,0]]
                e=np.flatnonzero(v[:-1]&~v[1:]);
                if not len(e): continue
                h=tt[e[np.argmin(abs(tt[e]))]]
                if n==1 and i<420 and 400<j<900: continue
                if n!=1 and 420<j<655 and abs(i-512)>200: continue
                pt=(P[F[t[j,i]]]*b[j,i][:,None]).sum(0);l.append(pt);q.append(pt+a.weg(nn*h,n))
            print(r,n,len(l),'Rand mm',(np.linalg.norm(np.array(q)-np.array(l),axis=1).mean()*1000).round(2));Q.append(np.array(q));L.append(np.array(l))
        L=np.vstack(L+[anker]);Q=np.vstack(Q+[anker]);u,ii=np.unique(L.round(4),axis=0,return_index=True)
        f=RBFInterpolator(L[ii],(Q-L)[ii]*.9,kernel='linear',smoothing=3e-3 if r<2 else 1.2e-3,neighbors=90)
        k=P[:,2]>1.36;D=f(P[k])*np.clip((P[k,2]-1.40)/.07,0,1)[:,None];P[k]+=D;spiegeln(P)
        alt=alt+f(alt);pass
        # Haut nach dem Verziehen leicht glaetten
        print(' Landmarken mm',(np.linalg.norm(alt-X,axis=1)[gut].mean()*1000).round(2))
    # Haut rund ums Ohr und am Kieferwinkel glaetten (Ohr selbst bleibt)
    E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);nz=np.bincount(E.ravel(),minlength=len(P)).astype('f8')
    po=(P[TO]*BO[...,None]).sum(1);po=np.vstack([po,po*[-1,1,1]]);d=np.full(len(P),9.);d[hk],_=cKDTree(po).query(P[hk]);n0=normalen(P,F)
    from matplotlib.path import Path
    uv=np.where((P[:,0]>0)[:,None],AN[1].uv(P),AN[1].uv(P*[-1,1,1]));drin=Path(OHR_F[[0,1,2,3,4,5,6,7,8,9]]).contains_points(uv,radius=9)&(np.abs(P[:,0])>.055)&(d<.03)
    w=np.clip((d-.004)/.008,0,1)*np.clip((.055-d)/.02,0,1)*~drin
    w*=np.clip((np.abs(P[:,0])-.045)/.012,0,1)
    for it in range(50):
        S=np.zeros_like(P)
        for i,j in((0,1),(1,0)):np.add.at(S,E[:,i],P[E[:,j]])
        P+=(S/np.maximum(nz,1)[:,None]-P)*(w*(.6 if it%2==0 else -.615))[:,None]
    return P0,P,F,AN,alt,X,gut
if __name__=='__main__':
    n=sys.argv[1];P0,P,F,AN,alt,X,gut=verformen(n);pickle.dump(dict(P0=P0,P=P,F=F,alt=alt,X=X,gut=gut),open(f'w_{n}.pkl','wb'));O=[]
    FA=np.vstack([F,AUGE])
    for a in AN:
        U,Z=a.uv(P),a.tief(P);t,z,b=raster(U,Z,FA,1024,1024);N=normalen(P,FA)@a.R.T;nn=(N[FA[t]]*b[...,None]).sum(2);q=np.clip(nn@np.array([-.4,-.75,.5]),0,1)*200+40
        G=np.where((t>=0)[...,None],np.stack([q,q*.8,q*.68],2),a.I*.6);O.append(np.vstack([a.I,G,(a.I*.5+G*.5)]))
    cv2.imwrite('warp.jpg',cv2.resize(np.hstack(O),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA)[...,::-1])
