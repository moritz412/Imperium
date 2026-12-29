import pickle,sys
from warp import *
def entglanz(I,ges):
    I=I.astype('f4')/255;L=I@np.array([.3,.59,.11],'f4');weit=cv2.GaussianBlur(L,(0,0),26);u=np.clip(L-weit*1.05,0,None);h=cv2.GaussianBlur(np.clip(L-.42,0,.2)/.2,(0,0),2);return I*(1-(.62*u*h)/np.maximum(L,.05))[...,None]
def ohne_narbe(I,orte):
    m=np.zeros(I.shape[:2],'u1')
    for x,y,r in orte:cv2.circle(m,(x,y),r,255,-1)
    return cv2.inpaint(I,m,5,cv2.INPAINT_TELEA)
class Maler:
    def __init__(s,P,F,AN):
        s.P,s.F,s.AN=P,F,AN;s.B=[]
        imgs=[ohne_narbe(IV,[(697,601,20),(716,594,9),(680,603,9)]),ohne_narbe(IP,[(399,603,19),(410,585,9),(335,546,12)]),IH]
        for n,(a,I) in enumerate(zip(AN,imgs)):
            G=entglanz(I,None);U,Z=a.uv(P),a.tief(P);t,z,b=raster(U,Z,F,1024,1024)
            # Bildrand: Hintergrundfarbe nicht hineinlaufen lassen (Umriss nach aussen fortsetzen)
            m=cv2.erode(a.M.astype('u1'),np.ones((5,5)),iterations=2 if n!=1 else 3).astype(bool);from scipy.ndimage import distance_transform_edt as edt;ix=edt(~m,return_distances=False,return_indices=True)
            G=G[ix[0],ix[1]];rd=cv2.distanceTransform(m.astype('u1'),cv2.DIST_L2,5)
            s.B.append((a,G,z,np.clip(rd/14,.04,1)))
        # Hautton der Ansichten auf die Vorderansicht bringen (Wange/Hals)
    def hol(s,I,uv):
        n=len(uv);k=-(-n//8192)*8192;q=np.zeros((k,2),'f4');q[:n]=uv;q=q.reshape(-1,8192,2);r=cv2.remap(I.astype('f4'),q[...,0],q[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);return r.reshape(k,*r.shape[2:])[:n]
    def __call__(s,p,n):
        C=np.zeros((len(p),3));W=np.full(len(p),1e-9)
        for k,(a,G,z,rd) in enumerate(s.B):
            for sg in((1,) if k!=1 else (1,-1)):
                q=p*[sg,1,1];m=n*[sg,1,1];uv=a.uv(q);d=a.tief(q);v=-(m@a.R.T)[:,1];zz=s.hol(np.where(z>1e8,9,z),uv);sicht=np.clip((zz+.006-d)/.003,0,1)
                w=np.clip(v,0,1)**(5 if k==0 else 4)*sicht*s.hol(rd,uv)+(.02*np.clip(v+.15,0,1)*sicht*s.hol(rd,uv) if k else 0)
                if k==0: w*=2.2
                if k==1: w*=np.clip((q[:,0]-.000)/.02,0,1)*np.where(uv[:,0]<300,.25,1)
                C+=s.hol(G,uv)*w[:,None];W+=w
        # Oberkopf und Rest: naechste Haar-/Hautfarbe vom Hinterkopf
        c=C/W[:,None];schwach=np.clip(1-W/.012,0,1)
        if (schwach>0).any():
            a,G,_,_=s.B[2];r=p.copy();uv=a.uv(r);oben=np.clip((p[:,2]-1.66)/.02,0,1);h=s.hol(cv2.GaussianBlur(G,(0,0),1.2),np.c_[512+(uv[:,0]-512)*.8,np.clip(uv[:,1]+40+ (p[:,1]+.02)*900,130,430)]);ohrz=1.60;hh=np.clip((p[:,2]-1.585)/.03,0,1)*np.clip((p[:,1]+.055)/.02,0,1);u=np.array([.60,.38,.28])*(1-hh[:,None])+np.array([.20,.155,.13])*hh[:,None];f=h*oben[:,None]+u*(1-oben[:,None]);c=c*(1-schwach[:,None])+f*schwach[:,None]
        return np.clip(c,0,1)
def schau(P,FA,nF,maler,wink,m=2650,W=600,H=800,licht=(-.55,-.6,.55),glatt=None):
    """Prufbild wie im Spiel: Sonne seitlich, Himmel oben, warmer Boden, etwas Glanz"""
    M=np.array([0,-.03,1.615]);O=[];N0=normalen(P,FA)
    for w in wink:
        R=dreh(w);U,Z=sicht(P,R,m,(W//2,H//2-30),M,W,H);t,z,b=raster(U,Z,FA,W,H);g=t>=0;f=FA[t[g]];bb=b[g][...,None];p=(P[f]*bb).sum(1);n=(N0[f]*bb).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;c=maler(p,n)**2.2;dk=np.clip(c.mean(1)*6,0,1)
        ng=n@R.T;l=np.array(licht)/np.linalg.norm(licht);d=np.clip(ng@l,0,1);hi=.5+.5*ng[:,2];E=np.outer(d,[2.5,2.3,2.0])+np.outer(hi,[.42,.5,.62])+np.outer(1-hi,[.22,.18,.13]);h=l+[0,-1,0];h/=np.linalg.norm(h);sp=np.clip(ng@h,0,1)**28*.07*(d>0)*dk;x=c*E*.62+sp[:,None];x=x/(1+x*.35)*1.15
        I=np.full((H,W,3),.33);I[g]=np.clip(x,0,1)**(1/2.2);O.append((I*255).astype('u1'))
    return np.hstack(O)
if __name__=='__main__':
    n=sys.argv[1];P0,P,F,AN,alt,X,gut=verformen(n);FA=np.vstack([F,AUGE]);mm=Maler(P,FA,AN);pickle.dump(dict(P0=P0,P=P,F=F),open(f'm_{n}.pkl','wb'))
    I=schau(P,FA,len(F),mm,(0,-40,-90,180));cv2.imwrite('mal.jpg',I[...,::-1],[1,92])
