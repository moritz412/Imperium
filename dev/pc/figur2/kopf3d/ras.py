import numpy as np, numba as nb
@nb.njit(cache=True)
def _r(U,Z,F,W,H,tid,zb,ba):
    for t in range(len(F)):
        a,b,c=F[t];x0,y0=U[a];x1,y1=U[b];x2,y2=U[c];d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12: continue
        for j in range(max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for i in range(max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1)+1):
                w1=((i-x0)*(y2-y0)-(x2-x0)*(j-y0))/d;w2=((x1-x0)*(j-y0)-(i-x0)*(y1-y0))/d;w0=1-w1-w2
                if w0<-1e-6 or w1<-1e-6 or w2<-1e-6: continue
                z=w0*Z[a]+w1*Z[b]+w2*Z[c]
                if z<zb[j,i]: zb[j,i]=z;tid[j,i]=t;ba[j,i,0]=w0;ba[j,i,1]=w1;ba[j,i,2]=w2
def raster(U,Z,F,W,H):
    tid=np.full((H,W),-1,'i4');zb=np.full((H,W),1e9);ba=np.zeros((H,W,3));_r(U.astype('f8'),Z.astype('f8'),F.astype('i4'),W,H,tid,zb,ba);return tid,zb,ba
def tri(F): return np.vstack([F[:,[0,1,2]],F[:,[0,2,3]]]) if F.shape[1]==4 else F
def normalen(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
    for k in range(3): np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def dreh(gier,nick=0):
    a,b=np.radians(gier),np.radians(nick);Rz=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);Rx=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]]);return Rx@Rz
def sicht(P,R,m,ort,mitte,W,H):  # blick entlang +y; gesicht schaut -y
    Q=(P-mitte)@R.T;return np.stack([ort[0]+Q[:,0]*m,ort[1]-Q[:,2]*m],1),Q[:,1]
