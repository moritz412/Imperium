# Zweite Bildstufe: sauber freigestellt (GrabCut), gedämpfte gemeinsame Farbwelt je Epoche
src=open('mat.py').read().split("for r in('sword'")[0]
src='\n'.join(l for l in src.split('\n') if not l.startswith(('putz(','putz_rot','marmor(','perg(','buetten(','holz(')));exec(src)
def frei(k,s):
    a=lade(k);m0=maske(a);d0=np.abs(a-a[:4].mean((0,1))).max(2);a8=a.clip(0,255).astype(np.uint8);h,w=m0.shape
    g=np.full((h,w),cv2.GC_PR_BGD,np.uint8);g[m0>.4]=cv2.GC_PR_FGD;g[(m0>.6)&(d0>34)]=cv2.GC_FGD;d=np.abs(a-a[:4].mean((0,1))).max(2);g[(d>75)&(m0>.6)]=cv2.GC_FGD;far=cv2.dilate((m0>.3).astype(np.uint8),np.ones((13,13)));g[far==0]=cv2.GC_BGD
    cv2.grabCut(a8[:,:,::-1].copy(),g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    m=((g==1)|(g==3)).astype(np.uint8);m=loch(m);n,l,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[i for i in range(1,n) if st[i,4]>h*w*.004]).astype(np.float32)
    H=int(s*h/w);A=np.clip(cv2.resize(a,(s,H),interpolation=cv2.INTER_CUBIC),0,255);M=cv2.resize(cv2.GaussianBlur(m,(0,0),.9),(s,H),interpolation=cv2.INTER_CUBIC);return A,np.clip((M-.35)/.4,0,1)
def ganz(k,s):
    a=lade(k);h,w=a.shape[:2];return np.clip(cv2.resize(a,(s,int(s*h/w)),interpolation=cv2.INTER_CUBIC),0,255),np.ones((int(s*h/w),s),np.float32)
def flach(a,n=4,q=26):
    b=a.astype(np.uint8)
    for _ in range(n):b=cv2.bilateralFilter(b,11,30,8)
    return b.astype(np.float32)
PAL={'f':((206,176,130),(74,44,32),.30),'m':((214,196,152),(58,42,34),.24),'s':((226,206,164),(44,38,40),.2)}
def farbig(b,art,sat):   # Entsättigen, aufhellen, in die Farbwelt der Epoche ziehen
    hell,dkl,mix=PAL[art];hell=np.array(hell,np.float32);dkl=np.array(dkl,np.float32);L=b.mean(2,keepdims=True)/255;L2=np.clip(L,0,1)**.55;c=np.clip(b/np.maximum(L*255,1),0,2.2);c=1+(c-1)*sat;c=np.clip(c*L2*255,0,255);duo=dkl*(1-L2)+hell*1.12*L2;return np.clip(c*(1-mix)+duo*mix,0,255)
def linien(a,dicke=1.1,st=5.):
    g=cv2.cvtColor(a.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32);return np.clip(-(cv2.GaussianBlur(g,(0,0),dicke)-cv2.GaussianBlur(g,(0,0),dicke*2.3))/st,0,1)
def mach(k,art,ausn,voll=False,s=640,blau=False):
    A,M=(ganz if voll else frei)(k,s);b=flach(A);H,W=M.shape
    if blau:
        hs=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32);gr=np.clip((85-hs[...,1])/40,0,1)*np.clip((165-hs[...,2])/25,0,1);gr=cv2.GaussianBlur(gr,(0,0),2)[...,None];b=b*(1-gr)+np.array([62,92,142],np.float32)*(.25+1.1*b.mean(2,keepdims=True)/255)*gr
    c=farbig(b,art,{'f':.85,'m':1.1,'s':1.0}[art]);dk=np.array(PAL[art][1],np.float32)
    if art=='f':
        c=np.round(c/22)*22*.55+c*.45;t=linien(A,1.5,9)*.55
    elif art=='m':
        c=c if voll else np.round(c/34)*34;t=linien(A,1.6,5)*.9
    else:
        g=np.clip(A.mean(2)/255,0,1);g=cv2.createCLAHE(2,(5,5)).apply((g*255).astype(np.uint8)).astype(np.float32)/255;g=g**.6;y,x=np.mgrid[0:H,0:W].astype(np.float32);bl=cv2.GaussianBlur(g,(0,0),6)*22;p=4.4;l=.5+.5*np.sin((y+x*.28+bl)*2*np.pi/p);t=np.clip(((1-g)*1.1-l)*3+.3,0,1);t=np.maximum(cv2.GaussianBlur(t,(0,0),.6)*.5,linien(A,1.3,6)*.8)
    o=c*(1-t[...,None])+dk*t[...,None]
    if art=='m' and not voll:
        r=np.clip(cv2.GaussianBlur(M,(0,0),1.8)*2.2,0,1);o=o*M[...,None]+dk*(1-M[...,None]);M=r
    aus(ausn,o,M)
for r in('sword','spear','cav','missile'):mach('u_e0_'+r,'f','x0_'+r);mach('u_e2_'+r,'m','x2_'+r);mach('u_e4_'+r,'s','x4_'+r,blau=True)
mach('u_e4_art','s','x4_art')
for k,n in(('market','x0_markt'),('walls','x0_wall'),('farm','x0_farm')):mach(k,'f',n)
for k,n in(('b_market_e2','x2_markt'),('b_walls_e2','x2_wall'),('b_temple_e2','x2_dom')):mach(k,'m',n)
for k,n in(('b_market_e4','x4_markt'),('b_walls_e4','x4_wall'),('b_library_e4','x4_aka')):mach(k,'s',n)
for e,art in((0,'f'),(2,'m'),(4,'s')):mach(f'gp_e{e}_0',art,f'x{e}_port',True,480);mach(f'st{e}',art,f'x{e}_stadt',True,1000)
