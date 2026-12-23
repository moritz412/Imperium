src=open('mat.py').read().split("for r in('sword'")[0]
src='\n'.join(l for l in src.split('\n') if not l.startswith(('putz(','putz_rot','marmor(','perg(','buetten(','holz(')));exec(src)
putz('putz_creme',(229,211,174),1300,900,42,(205,160,112),.3)
buetten('buetten',(238,224,190),110)
def kolor(k,frei=True,blau=False,s=768,p=5.2,ziel=None):
    global PORT
    a=lade(k);h0,w0=a.shape[:2];W=s;H=int(s*h0/w0);a=np.clip(cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC),0,255);m=maske(a) if frei else np.ones((H,W),np.float32)
    g=a.mean(2)/255;g=cv2.createCLAHE(2.2,(6,6)).apply((g*255).astype(np.uint8)).astype(np.float32)/255;gl=g**(.62 if frei else .8)
    y,x=np.mgrid[0:H,0:W].astype(np.float32);bl=cv2.GaussianBlur(gl,(0,0),7)*26;d=1-gl
    l1=.5+.5*np.sin((y+x*.28+bl)*2*np.pi/p);l2=.5+.5*np.sin((y-x*.9+bl)*2*np.pi/p);t=np.clip((d*1.12-l1)*3.2+.35,0,1);t=np.maximum(t,np.clip((d*1.35-.7-l2)*3.2+.5,0,1)*(d>.6))
    e=cv2.GaussianBlur(gl,(0,0),1.2)-cv2.GaussianBlur(gl,(0,0),3);t=np.maximum(t,np.clip(-e*14-.25,0,1));t=cv2.GaussianBlur(t,(0,0),.6)*m*.88
    b=a.astype(np.uint8)
    for _ in range(4):b=cv2.bilateralFilter(b,11,34,9)
    hsv=cv2.cvtColor(b,cv2.COLOR_RGB2HSV).astype(np.float32);S_=hsv[...,1];V=hsv[...,2];gr=np.clip((95-S_)/40,0,1)*np.clip((168-V)/25,0,1)
    hsv[...,1]=np.clip(S_*1.05+12,0,175);hsv[...,2]=255*(V/255)**.36;c=cv2.cvtColor(hsv.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
    if blau:
        gr=cv2.GaussianBlur(gr,(0,0),1.5)[...,None];c=c*(1-gr)+np.array([92,122,176],np.float32)*(.72+.5*gl[...,None])*gr
    c*=(1+.04*noise(H,W,1.2,3))[...,None];ink=np.array([44,32,30],np.float32);out=c*(1-t[...,None])+ink*t[...,None];return out,m
def raus(k,**q):
    o,m=kolor(k,**q);aus('s_'+k,o,m)
for r in('sword','spear','cav','missile','art'):raus('u_e4_'+r,blau=r!='art')
for k in('b_market_e4','b_library_e4','b_walls_e4'):raus(k)
raus('gp_e4_0',frei=False)
import json,base64,io,glob
from PIL import Image
D={}
for f in glob.glob('/home/claude/imperium/img/p*.json'):D.update(json.load(open(f)))
L=['ev_haendler_n1','ev_ernte_n1','ev_levee_n1','hist_vaterland_n1','wi_boerse_x1','ev_gelehrte_n1']
for k in L:Image.open(io.BytesIO(base64.b64decode(D[k].split(',')[-1]))).convert('RGB').save(f'a/v_{k}.png')
W=Image.new('RGB',(1500,540))
for i,k in enumerate(L):W.paste(Image.open(f'a/v_{k}.png').resize((500,265)),(i%3*500,i//3*270))
W.save('wahl.jpg')
import shutil;shutil.copy('a/v_hist_vaterland_n1.png','a/st4.png')
o,_=kolor('st4',frei=False,s=1000,p=4.6);cv2.imwrite('st4.png',o.clip(0,255).astype(np.uint8)[:,:,::-1])
