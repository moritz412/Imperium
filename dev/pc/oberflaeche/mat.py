import numpy as np, cv2
PORT=False
rng=np.random.default_rng(7)
def noise(h,w,beta,seed):
    r=np.random.default_rng(seed);f=np.fft.rfft2(r.standard_normal((h,w)));fy=np.fft.fftfreq(h)[:,None];fx=np.fft.rfftfreq(w)[None];k=np.sqrt(fy*fy+fx*fx);k[0,0]=1
    n=np.fft.irfft2(f/k**beta,(h,w));n-=n.mean();return (n/n.std()).astype(np.float32)
def licht(hgt,s):
    gx=cv2.Sobel(hgt,cv2.CV_32F,1,0);gy=cv2.Sobel(hgt,cv2.CV_32F,0,1);return -(gx+gy)*s
def risse(h,w,n,seed):
    r=np.random.default_rng(seed);m=np.zeros((h,w),np.uint8)
    for _ in range(n):
        x,y=r.uniform(0,w),r.uniform(0,h);a=r.uniform(0,6.28)
        for _ in range(int(r.uniform(30,140))):
            a+=r.normal(0,.35);nx,ny=x+np.cos(a)*7,y+np.sin(a)*7;cv2.line(m,(int(x),int(y)),(int(nx),int(ny)),int(r.uniform(90,230)),1,cv2.LINE_AA);x,y=nx,ny
    return m.astype(np.float32)/255
def put(n,a):cv2.imwrite(f'a/{n}.jpg',np.clip(a,0,255).astype(np.uint8)[:,:,::-1],[1,90])
def farbe(c,h,w):return np.ones((h,w,3),np.float32)*np.array(c,np.float32)
def putz(n,c,h=1300,w=900,seed=1,fl=(196,150,112),ab=.5):
    a=farbe(c,h,w);g=noise(h,w,1.5,seed);f=noise(h,w,.55,seed+1);a*=(1+.07*g+.035*f)[...,None]
    hg=noise(h,w,1.0,seed+2);a+=licht(hg,2.6)[...,None]
    ab_=np.clip((noise(h,w,1.25,seed+3)-2.05)*3,0,1)*ab;a=a*(1-ab_[...,None])+farbe(fl,h,w)*(1+.05*f)[...,None]*ab_[...,None]
    k=risse(h,w,5,seed+4);a=a*(1-.45*k[...,None]);put(n,a)
putz('putz_rot',(122,38,28));putz('putz_ocker',(205,164,92),500,900,20,(226,206,170),.5);putz('putz_schwarz',(38,32,30),900,900,30,(110,60,44),.35);putz('putz_creme',(226,211,180),900,900,40,(200,160,120),.3)
def marmor(n,c,h=300,w=1600,seed=60):
    a=farbe(c,h,w);v=np.abs(noise(h,w,1.7,seed));v=np.exp(-v*9);a-=v[...,None]*np.array([26,28,30]);p=np.clip(noise(h,w,.4,seed+1)-2.1,0,1);a-=p[...,None]*50;a*=(1+.03*noise(h,w,1.2,seed+2))[...,None];put(n,a)
marmor('marmor',(214,205,188))
def perg(n,c,seed,h=1300,w=900,rand=1):
    a=farbe(c,h,w);a*=(1+.035*noise(h,w,1.6,seed)+.02*noise(h,w,.6,seed+1))[...,None]
    y,x=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y)).astype(np.float32)+18*noise(h,w,1.3,seed+2);e=np.exp(-np.clip(d,0,None)/55)*rand;a-=e[...,None]*np.array([52,68,78]);a+=licht(noise(h,w,.8,seed+3),1.1)[...,None];put(n,a)
perg('perg',(233,216,176),80)
def buetten(n,c,seed,h=1300,w=900):
    a=farbe(c,h,w);a*=(1+.02*noise(h,w,1.5,seed))[...,None];y,x=np.mgrid[0:h,0:w];a-=((np.sin(y*2*np.pi/3.2)*1.3)+(np.exp(-((x%62)-31)**2/3)*4))[...,None]
    s=np.clip(noise(h,w,1.4,seed+4)-1.9,0,1)*.6;a-=s[...,None]*np.array([20,40,62]);a+=licht(noise(h,w,.6,seed+3),.9)[...,None];put(n,a)
buetten('buetten',(229,222,204),110)
def holz(n,c,seed,h=300,w=1600):
    g=noise(h,w*1,1.3,seed);g=cv2.resize(g[:, :w//14],(w,h),interpolation=cv2.INTER_CUBIC);f=noise(h,w,.5,seed+1);f=cv2.blur(f,(41,1));f/=f.std();a=farbe(c,h,w)*(1+.16*g+.09*f)[...,None];put(n,a)
holz('eiche',(84,58,36),130);holz('mahagoni',(82,36,24),140)
a=farbe((38,52,84),900,900)*(1+.05*noise(900,900,.2,150)+.04*noise(900,900,1.5,151))[...,None];put('tuch_blau',a)
# --- Bilder je Epoche umzeichnen
def lade(k):return cv2.imread(f'a/{k}.png')[:,:,::-1].astype(np.float32)
def loch(m):
    n,l,st,_=cv2.connectedComponentsWithStats(1-m);h,w=m.shape
    for i in range(1,n):
        if st[i,4]<h*w*.006:m[l==i]=1
    return m
def maske(a):
    if PORT:return np.ones(a.shape[:2],np.float32)
    h,w,_=a.shape;L=a[:h,:6].mean(1);R=a[:h,-6:].mean(1);t=np.linspace(0,1,w)[None,:,None];bg=L[:,None]*(1-t)+R[:,None]*t
    d=np.abs(a-bg).max(2);m=(d>20).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));m=loch(m);n,l,st,_=cv2.connectedComponentsWithStats(m);keep=np.isin(l,[i for i in range(1,n) if st[i,4]>h*w*.006]);return cv2.GaussianBlur(keep.astype(np.float32),(0,0),1.1)
def aus(n,rgb,m):cv2.imwrite(f'a/{n}.png',np.dstack([np.clip(rgb,0,255)[:,:,::-1],np.clip(m,0,1)*255]).astype(np.uint8))
def fresko(k):
    a=cv2.resize(lade(k),(384,384),interpolation=cv2.INTER_CUBIC);m=maske(a);b=a.clip(0,255).astype(np.uint8)
    for _ in range(3):b=cv2.bilateralFilter(b,9,28,7)
    b=b.astype(np.float32);g=b.mean(2,keepdims=True);b=np.clip(g+(b-g)*1.25,0,255);b=255*(b/255)**.62;b=np.round(b/30)*30*.65+b*.35;b=b*np.array([1.03,.93,.78])
    n=noise(384,384,.7,5);b*=(1+.05*n)[...,None];m=m*(1-.75*np.clip(noise(384,384,1.1,9)-1.7,0,1));aus('f_'+k,b,m)
def mini(k):
    a=cv2.resize(lade(k),(384,384),interpolation=cv2.INTER_CUBIC);m=maske(a);b=a.clip(0,255).astype(np.uint8)
    for _ in range(4):b=cv2.bilateralFilter(b,9,32,7)
    g=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY);k1=cv2.GaussianBlur(g.astype(np.float32),(0,0),1.1)-cv2.GaussianBlur(g.astype(np.float32),(0,0),2.4);ink=np.clip(-k1/6,0,1);b=b.astype(np.float32);q=b.mean(2,keepdims=True);b=np.clip(q+(b-q)*1.7,0,255);b=255*(b/255)**.6;b=np.round(b/36)*36;rim=np.clip(cv2.GaussianBlur(m,(0,0),1.6)*2,0,1)
    out=b*(1-ink[...,None]*.85)+np.array([52,34,24])*ink[...,None]*.85;out=out*m[...,None]+np.array([52,34,24])*(1-m[...,None]);aus('m_'+k,out,rim)
def stich(k,frei=True,s=768,p=5.2):
    a=lade(k);h0,w0=a.shape[:2];W=s;H=int(s*h0/w0);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC);m=maske(a) if frei else np.ones((H,W),np.float32)
    g=a.mean(2)/255;g=cv2.createCLAHE(2.2,(6,6)).apply((np.clip(g,0,1)*255).astype(np.uint8)).astype(np.float32)/255;g=np.clip(g,0,1)**(.62 if frei else .8);y,x=np.mgrid[0:H,0:W].astype(np.float32);bl=cv2.GaussianBlur(g,(0,0),7)*26
    d=1-g;l1=.5+.5*np.sin((y+x*.28+bl)*2*np.pi/p);l2=.5+.5*np.sin((y-x*.9+bl)*2*np.pi/p);t=np.clip((d*1.12-l1)*3.2+.5,0,1);t=np.maximum(t,np.clip((d*1.35-.62-l2)*3.2+.5,0,1)*(d>.55))
    e=cv2.GaussianBlur(g,(0,0),1.2)-cv2.GaussianBlur(g,(0,0),3);t=np.maximum(t,np.clip(-e*14-.25,0,1));t=cv2.GaussianBlur(t,(0,0),.6)*m;aus('s_'+k,np.ones((H,W,3),np.float32)*np.array([30,26,28]),t)
for r in('sword','spear','cav','missile'):fresko('u_e0_'+r);mini('u_e2_'+r);stich('u_e4_'+r)
stich('u_e4_art')
for k in('market','walls','temple','farm'):fresko(k)
for k in('b_market_e2','b_library_e2','b_walls_e2','b_temple_e2'):mini(k)
for k in('b_market_e4','b_library_e4','b_walls_e4'):stich(k)
PORT=True
fresko('gp_e0_0');mini('gp_e2_0');stich('gp_e4_0')
fresko('u_e0_sword') if False else None
