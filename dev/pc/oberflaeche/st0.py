src=open('mat.py').read().split("for r in('sword'")[0]
src='\n'.join(l for l in src.split('\n') if not l.startswith(('putz(','marmor(','perg(','buetten(','holz(')) );exec(src)
import json,base64,io,glob
from PIL import Image
D={}
for f in glob.glob('/home/claude/imperium/img/p*.json'):D.update(json.load(open(f)))
PORT=True
def lang(k,art):
    a=lade(k);h,w=a.shape[:2];b=cv2.resize(a,(640,int(640*h/w)),interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8);H,W=b.shape[:2]
    for _ in range(4):b=cv2.bilateralFilter(b,9,30,7)
    g=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY).astype(np.float32);b=b.astype(np.float32);q=b.mean(2,keepdims=True)
    if art=='f':b=np.clip(q+(b-q)*1.1,0,255);b=255*(b/255)**.62;b=np.round(b/28)*28*.6+b*.4;b*=np.array([1.04,.92,.76]);b*=(1+.06*noise(H,W,.7,3))[...,None]
    else:
        ink=np.clip(-(cv2.GaussianBlur(g,(0,0),1)-cv2.GaussianBlur(g,(0,0),2.4))/5,0,1)[...,None];b=np.clip(q+(b-q)*1.8,0,255);b=255*(b/255)**.58;b=np.round(b/38)*38;b=b*(1-ink*.85)+np.array([52,34,24])*ink*.85
    cv2.imwrite(f'{k}.png',b.clip(0,255).astype(np.uint8)[:,:,::-1])
lang('st0','f')
