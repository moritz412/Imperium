"""Bewegungsunschaerfe nachtraeglich aus Geschwindigkeitsfeldern (optischer Fluss zwischen Nachbarbildern), dazu Hochskalieren und Korn.
Die Bilder werden mit ganz kurzem Verschluss gerechnet; hier entsteht daraus eine durchgehende Spur ohne gestapelte Kanten.
Aufruf: python3 unschaerfe.py <ordner_rein> <muster wie bild_f_x_%04d.jpg> <ordner_raus> [verschluss=0.5] [breite=1920]"""
import sys,os,glob,re,numpy as np,cv2
rein,muster,raus=sys.argv[1:4]
S=float(sys.argv[4]) if len(sys.argv)>4 else .5
BR=int(sys.argv[5]) if len(sys.argv)>5 else 1920
HO=round(BR*804/1920)//2*2
nums=sorted(int(re.search(r'(\d{4})\.jpg$',f).group(1)) for f in glob.glob(os.path.join(rein,muster.replace('%04d','[0-9]'*4))))
lade=lambda i:cv2.imread(os.path.join(rein,muster%i))
os.makedirs(raus,exist_ok=True)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);dis.setFinestScale(1)
def fluss(a,b):
    f=dis.calc(a,b,None)
    return cv2.GaussianBlur(cv2.medianBlur(f,5),(0,0),1.6)
rng=np.random.default_rng(7)
for k,i in enumerate(nums):
    im=lade(i);h,w=im.shape[:2];g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    nach=fluss(g,cv2.cvtColor(lade(nums[k+1]),cv2.COLOR_BGR2GRAY)) if k+1<len(nums) else None
    vor=fluss(g,cv2.cvtColor(lade(nums[k-1]),cv2.COLOR_BGR2GRAY)) if k else None
    v=(nach-vor)*.5 if nach is not None and vor is not None else (nach if nach is not None else -vor if vor is not None else np.zeros((h,w,2),np.float32))
    l=np.linalg.norm(v,axis=2,keepdims=True);v=v*np.minimum(1,48/np.maximum(l,1e-6))*S
    N=max(1,min(31,int(np.percentile(np.linalg.norm(v,axis=2),99.5)/1.0)|1))
    if N>1:
        X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));acc=np.zeros(im.shape,np.float32);src=im.astype(np.float32)
        for t in np.linspace(-.5,.5,N):
            acc+=cv2.remap(src,X+v[...,0]*np.float32(t),Y+v[...,1]*np.float32(t),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        out=acc/N
    else: out=im.astype(np.float32)
    if (w,h)!=(BR,HO):
        out=cv2.resize(out,(BR,HO),interpolation=cv2.INTER_LANCZOS4);out+=(out-cv2.GaussianBlur(out,(0,0),1.0))*.35
    out+=cv2.resize(rng.normal(0,2.3,(HO//1,BR//1)).astype(np.float32),(BR,HO))[...,None]
    cv2.imwrite(os.path.join(raus,muster%i),np.clip(out,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])
print(len(nums),'Bilder')
