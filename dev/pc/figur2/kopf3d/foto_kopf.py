"""Kopf aus EINEM Foto (von vorn): Breite, Höhe und Züge aus dem Bild, Tiefe vom Grundnetz"""
import sys; bild,grund,ziel=sys.argv[1:4]
import os
PF=lambda g:f'k/koerper_{g}.npz' if g in('af_reif','as_reif') else f'k/koerper_k_{g}.npz'
import cv2
import numpy as np, basis
from basis import *; import form as FO
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
I=cv2.imread(bild)[...,::-1].copy();L=FO.lm(I,(511,560,900,0))[0]
import warp
from warp import Ansicht, rand
def maske(I):
    H,W=I.shape[:2];y,x=np.mgrid[0:H,0:W]/1024.-.5;q=np.zeros((H,W),bool);q[:14]=1;q[:640,:70]=1;q[:640,-70:]=1;B=lambda k:np.stack([np.ones_like(x[k]),x[k],y[k],x[k]*y[k],x[k]**2,y[k]**2,x[k]**2*y[k],(x[k]**2+y[k]**2)**2],1)
    J=cv2.GaussianBlur(I,(0,0),2).astype('f8');K=np.linalg.lstsq(B(q),J[q],rcond=None)[0];d=np.abs(J-(B(np.ones((H,W),bool))@K).reshape(H,W,3)).max(2);m=(d>20).astype('u1')
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25))),cv2.MORPH_OPEN,np.ones((13,13)));f=np.pad(m,1);f[-1]=0;cv2.floodFill(f,np.zeros((f.shape[0]+2,f.shape[1]+2),'u1'),(0,0),2);m=(f[1:-1,1:-1]!=2).astype('u1')
    n,l,st,_=cv2.connectedComponentsWithStats(m);return l==(1+st[1:,4].argmax())
warp.maske=maske
h_=list(np.load('k/koerper_eu.npz')['bones']).index('Head');JB=np.load('k/koerper_k_breit.npz')['J'];P0=np.load(PF(grund))['P'].astype('f8')-np.load(PF(grund))['J'][h_]+JB[h_];A,ok=FO.basis_lm(P0);sp=FO.paare(A);A=(A+A[sp]*[-1,1,1])/2
X=np.c_[L[:,0]-511,-L[:,1]].astype('f8');s=np.std(X[ok],0).mean()/np.std(A[ok][:,[0,2]],0).mean();x=X[:,0]/s;z=X[:,1]/s;z+=A[ok,2].mean()-z[ok].mean();CX=((x+x[sp])/2)[ok].mean();x-=CX;x=.25*x+.75*(x-x[sp])/2;z=.25*z+.75*(z+z[sp])/2
Z=np.c_[x,A[:,1],z];print('Massstab',s,'mm',np.abs(Z-A)[ok].mean(0)*1000)
z0=(z*s+L[:,1])[ok].mean();a=Ansicht(I,np.eye(3),0,(511+CX*s,z0-1.6*s),s,(0,-.05,1.6));P=P0.copy();F=kopf(P,HAUT,1.33);hk=np.unique(F);_,sv=cKDTree(P0[hk]).query(P0[hk]*[-1,1,1]);sv=hk[sv]
gut=ok&(np.abs(A[:,0])<np.abs(A[ok,0]).max()*.93);alt=A.copy();anker=np.array([[u,v,1.36] for u in(-.16,-.06,0,.06,.16) for v in(-.12,0,.1)])
for r in range(6):
    Q=[Z[gut],anker];M=[alt[gut],anker];U,T,t,b,m,k=rand(P,F,a);d=cv2.GaussianBlur(cv2.distanceTransform(m.astype('u1'),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype('u1'),cv2.DIST_L2,5),(0,0),4);gx=np.gradient(d,axis=1);gy=np.gradient(d,axis=0);q=[];l=[]
    for i,j in k[::14]:
        if j>880 or i<4 or i>1019 or (400<j<640 and abs(i-512)>190): continue
        nn=-np.array([gx[j,i],gy[j,i]]);nn/=np.linalg.norm(nn)+1e-9;tt=np.arange(-85,86);c=np.clip((np.array([i,j])+tt[:,None]*nn).round().astype(int),0,1023);v=a.M[c[:,1],c[:,0]];e=np.flatnonzero(v[:-1]&~v[1:])
        if not len(e): continue
        h=tt[e[np.argmin(abs(tt[e]))]]
        if j>L[152,1] and abs(h)>28: continue
        pt=(P[F[t[j,i]]]*b[j,i][:,None]).sum(0);l.append(pt);q.append(pt+a.weg(nn*h,0))
    M=np.vstack(M+[np.array(l)]);Q=np.vstack(Q+[np.array(q)]);_,ii=np.unique(M.round(4),axis=0,return_index=True);f=RBFInterpolator(M[ii],(Q-M)[ii]*.9,kernel='linear',smoothing=2e-3,neighbors=90)
    k=P[:,2]>1.36;P[k]+=f(P[k])*np.clip((P[k,2]-1.40)/.07,0,1)[:,None];P[hk]=(P[hk]+P[sv]*[-1,1,1])/2;alt=alt+f(alt);print(r,'Rand mm',np.linalg.norm(np.array(q)-np.array(l),axis=1).mean()*1000)
w_=np.clip((P0[:,2]-1.640)/.045,0,1);w_=(w_*w_*(3-2*w_)*.8)[:,None];P=P*(1-w_)+P0*w_   # Haar im Bild ist nicht der Schaedel
FA=np.vstack([F,AUGE]);np.savez_compressed(ziel,P=P.astype('f4'),J=JB,F=FA.astype('i4'),A=np.array([a.A]),R=np.array([a.R]),o=np.array([a.o]),m=np.array([a.m]),ur=np.array([a.ur]))
e=np.load('k/koerper_eu.npz');W=e['W'];n=list(e['names']);g=lambda x:W[:,n.index(x)]>.1;ey=P[g('helper-l-eye')];li=P[g('lips')];na=P[(abs(P[:,0])<.01)&(P[:,2]>1.575)&(P[:,2]<1.64)]
gp=[(float(ey[:,0].mean()) if ey[:,0].mean()>0 else float(np.abs(ey[:,0]).mean()),float(ey[:,1].min()),float(ey[:,2].mean())),(0.,float(li[:,1].min()),float(li[:,2].mean())),(0.,)+tuple(float(q) for q in na[na[:,1].argmin()][1:])]
# Hautton: Median der Wangen (unter den Augen, neben der Nase), ohne Glanz und Bart
W_=[];
for e_ in(33,263):
    c=L[[117,118,50,101] if e_==33 else [346,347,280,330]][:,:2].mean(0).astype(int);W_.append(I[c[1]-14:c[1]+14,c[0]-14:c[0]+14].reshape(-1,3))
W_=np.vstack(W_)/255.;hk_=W_.mean(1);hals=np.median(W_[(hk_>np.quantile(hk_,.2))&(hk_<np.quantile(hk_,.8))],0)
cv2.imwrite(ziel.replace('.npz','_m.png'),a.M.astype('u1')*255);d_=dict(np.load(ziel));np.savez_compressed(ziel,**d_,GP=np.array(gp),HALS=hals);print('GP',np.round(gp,4).tolist(),'HALS',hals.round(3))
U,T=a.uv(P),a.tief(P);t,zz,b=raster(U,T,FA,1024,1024);N=normalen(P,FA);nn=(N[FA[t]]*b[...,None]).sum(2);q=np.clip(nn@np.array([-.4,-.75,.5]),0,1)*200+40;G=np.where((t>=0)[...,None],np.stack([q,q*.8,q*.68],2),I*.6);cv2.imwrite(ziel.replace('.npz','_pruef.jpg'),cv2.resize(np.hstack([I,G,I*.5+G*.5]).astype('u1'),None,fx=.6,fy=.6)[...,::-1])
