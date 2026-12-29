"""Kopf aus EINEM Foto (von vorn): Breite, Höhe und Züge aus dem Bild, Tiefe vom Grundnetz"""
import sys; bild,grund,ziel=sys.argv[1:4]
import cv2
import numpy as np, basis
from basis import *; import form as FO
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
I=cv2.imread(bild)[...,::-1].copy();L=FO.lm(I,(511,560,900,0))[0]
from warp import maske, Ansicht, rand
h_=list(np.load('k/koerper_eu.npz')['bones']).index('Head');JB=np.load('k/koerper_k_breit.npz')['J'];P0=lade(grund)-np.load(f'k/koerper_k_{grund}.npz')['J'][h_]+JB[h_];A,ok=FO.basis_lm(P0);sp=FO.paare(A);A=(A+A[sp]*[-1,1,1])/2
X=np.c_[L[:,0]-511,-L[:,1]].astype('f8');s=np.std(X[ok],0).mean()/np.std(A[ok][:,[0,2]],0).mean();x=X[:,0]/s;z=X[:,1]/s;z+=A[ok,2].mean()-z[ok].mean();x-=((x+x[sp])/2).mean();x=.25*x+.75*(x-x[sp])/2;z=.25*z+.75*(z+z[sp])/2
Z=np.c_[x,A[:,1],z];print('Massstab',s,'mm',np.abs(Z-A)[ok].mean(0)*1000)
z0=(z*s+L[:,1])[ok].mean();a=Ansicht(I,np.eye(3),0,(511,z0-1.6*s),s,(0,-.05,1.6));P=P0.copy();F=kopf(P,HAUT,1.33);hk=np.unique(F);_,sv=cKDTree(P0[hk]).query(P0[hk]*[-1,1,1]);sv=hk[sv]
gut=ok&(np.abs(A[:,0])<np.abs(A[ok,0]).max()*.93);alt=A.copy();anker=np.array([[u,v,1.36] for u in(-.16,-.06,0,.06,.16) for v in(-.12,0,.1)])
for r in range(6):
    Q=[Z[gut],anker];M=[alt[gut],anker];U,T,t,b,m,k=rand(P,F,a);d=cv2.GaussianBlur(cv2.distanceTransform(m.astype('u1'),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype('u1'),cv2.DIST_L2,5),(0,0),4);gx=np.gradient(d,axis=1);gy=np.gradient(d,axis=0);q=[];l=[]
    for i,j in k[::14]:
        if j>880 or i<4 or i>1019 or (400<j<640 and abs(i-512)>190): continue
        nn=-np.array([gx[j,i],gy[j,i]]);nn/=np.linalg.norm(nn)+1e-9;tt=np.arange(-85,86);c=np.clip((np.array([i,j])+tt[:,None]*nn).round().astype(int),0,1023);v=a.M[c[:,1],c[:,0]];e=np.flatnonzero(v[:-1]&~v[1:])
        if not len(e): continue
        h=tt[e[np.argmin(abs(tt[e]))]];pt=(P[F[t[j,i]]]*b[j,i][:,None]).sum(0);l.append(pt);q.append(pt+a.weg(nn*h,0))
    M=np.vstack(M+[np.array(l)]);Q=np.vstack(Q+[np.array(q)]);_,ii=np.unique(M.round(4),axis=0,return_index=True);f=RBFInterpolator(M[ii],(Q-M)[ii]*.9,kernel='linear',smoothing=2e-3,neighbors=90)
    k=P[:,2]>1.36;P[k]+=f(P[k])*np.clip((P[k,2]-1.40)/.07,0,1)[:,None];P[hk]=(P[hk]+P[sv]*[-1,1,1])/2;alt=alt+f(alt);print(r,'Rand mm',np.linalg.norm(np.array(q)-np.array(l),axis=1).mean()*1000)
FA=np.vstack([F,AUGE]);np.savez_compressed(ziel,P=P.astype('f4'),J=JB,F=FA.astype('i4'),A=np.array([a.A]),R=np.array([a.R]),o=np.array([a.o]),m=np.array([a.m]),ur=np.array([a.ur]))
e=np.load('k/koerper_eu.npz');W=e['W'];n=list(e['names']);g=lambda x:W[:,n.index(x)]>.1;ey=P[g('helper-l-eye')];li=P[g('lips')];na=P[(abs(P[:,0])<.01)&(P[:,2]>1.575)&(P[:,2]<1.64)]
print('GP',((round(float(ey[:,0].mean()),4),round(float(ey[:,1].min()),4),round(float(ey[:,2].mean()),4)),(0.,round(float(li[:,1].min()),4),round(float(li[:,2].mean()),4)),tuple(na[na[:,1].argmin()].round(4).tolist())))
U,T=a.uv(P),a.tief(P);t,zz,b=raster(U,T,FA,1024,1024);N=normalen(P,FA);nn=(N[FA[t]]*b[...,None]).sum(2);q=np.clip(nn@np.array([-.4,-.75,.5]),0,1)*200+40;G=np.where((t>=0)[...,None],np.stack([q,q*.8,q*.68],2),I*.6);cv2.imwrite('frau.jpg',cv2.resize(np.hstack([I,G,I*.5+G*.5]).astype('u1'),None,fx=.6,fy=.6)[...,::-1])
