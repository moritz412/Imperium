import cv2,sys,numpy as np
def zelle(f):
    i=cv2.imread(f); i=cv2.edgePreservingFilter(i,flags=1,sigma_s=12,sigma_r=.18); j=cv2.resize(i,(192,192),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(j,(0,0),1.1); return cv2.addWeighted(j,1.55,b,-.55,0)
if __name__=='__main__':
    L=sys.argv[3:];n=int(sys.argv[2]);Z=[zelle(f) for f in L]
    while len(Z)%n: Z.append(np.full((192,192,3),(19,30,44),np.uint8))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(Z[i:i+n]) for i in range(0,len(Z),n)]),[cv2.IMWRITE_WEBP_QUALITY,82])
