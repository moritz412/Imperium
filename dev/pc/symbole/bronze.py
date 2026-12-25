# Bronze-Symbole im Stil der vorhandenen img/ui_*-Bilder: Formen als SVG-Lagen -> Höhenrelief -> beleuchtete Bronze. Aufruf: python bronze.py <zielordner>
import sys,io,numpy as np,cv2,cairosvg
N=640
def lage(svg):
    png=cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="{N}" height="{N}"><rect width="128" height="128" fill="#000"/><g fill="#fff" stroke="none">{svg}</g></svg>'.encode())
    return cv2.imdecode(np.frombuffer(png,np.uint8),0)
def rund(m,r,h):   # gewölbte Kante: Abstand zum Rand bis r, Höhe h
    d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5);t=np.clip(d/r,0,1);return np.sqrt(1-(1-t)**2)*h
def rauschen(s,seed):
    g=np.random.default_rng(seed);o=np.zeros((N,N),np.float32)
    for q,a in((6,.5),(14,.3),(40,.2),(120,.14)):o+=a*cv2.resize(g.random((q,q),np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
    return (o-o.mean())*s
def bronze(L,seed=1):
    """L: Liste (svg, radius, höhe, art) art '+' erhaben, '-' eingraviert"""
    H=np.zeros((N,N),np.float32);A=np.zeros((N,N),np.uint8)
    for svg,r,h,a in L:
        m=lage(svg)
        if a=='+':
            q=rund(m,r,h);H=np.where(m>127,np.maximum(H*.6+q,q),H);A=np.maximum(A,m)
        elif a=='s':   # Stufe: liegt sichtbar auf dem Darunter
            q=rund(m,r,h);base=cv2.GaussianBlur(H,(0,0),6);H=np.where(m>127,base+q+3,H);A=np.maximum(A,m)
        else:H=H-cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.6)*h
    H+=rauschen(2.4,seed);H=cv2.GaussianBlur(H,(0,0),1.1)
    gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8
    n=np.dstack([-gx*1.5,-gy*1.5,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    def licht(v,p=1):v=np.array(v,np.float32);v/=np.linalg.norm(v);return np.clip((n*v).sum(2),0,1)**p
    dif=licht((-.55,-.75,.62));spec=licht((-.42,-.6,.95),26);gegen=licht((.8,.5,.4),2)
    ao=np.clip(1-(cv2.GaussianBlur(H,(0,0),11)-H)/16,.35,1.1)
    yy=np.linspace(1,0,N,dtype=np.float32)[:,None];k=(.08+.92*dif**1.25)*ao*(.74+.34*yy)+rauschen(.17,seed+3)
    pal=np.array([[14,9,5],[44,29,15],[92,65,35],[146,108,60],[214,176,112]],np.float32);t=np.clip(k,0,1)*4;i=np.clip(t.astype(int),0,3);f=(t-i)[...,None]
    C=pal[i]*(1-f)+pal[i+1]*f;C+=spec[...,None]*np.array([150,122,74])+gegen[...,None]*np.array([26,17,8])
    patina=np.clip((rauschen(1.6,seed+9)+.1)*(1.1-ao),0,.35)[...,None];C=C*(1-patina)+np.array([58,74,58])*patina
    a=A.astype(np.float32)/255;kante=cv2.GaussianBlur(a,(0,0),2.2);C*=np.clip((kante-.42)*2.4,.25,1)[...,None]
    o=np.dstack([np.clip(C[...,::-1],0,255),a*255]).astype(np.uint8)
    return cv2.resize(o,(320,320),interpolation=cv2.INTER_AREA)
def sohle(x,y,w,s=1):   # Marschsandale (caliga) von oben: Sohle, Riemen, Nägel
    g=f'<g transform="translate({x},{y}) rotate({w}) scale({s})">'
    sohl=g+'<path d="M0-34C11-34 15-24 14-13C13-4 9 2 9 11C10 20 11 33 0 34C-11 33-10 21-10 11C-11 1-16-5-15-15C-14-26-9-34 0-34Z"/></g>'
    riem=g+''.join(f'<path d="M-15 {a}Q0 {a-7} 14 {a}L13 {a+4.6}Q0 {a-2} -14 {a+4.6}Z"/>' for a in(-21,-10))+'<path d="M-2.4-27H2.4V9H-2.4Z"/><path d="M-10 12Q0 5 9 12L9.5 17Q0 10 -10.4 17Z"/><circle cx="0" cy="-13" r="4.2"/></g>'
    naht=g+'<path fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="2.4 2" d="M0-30C8-30 11-22 10-13C9-5 6 1 6 11C7 19 7 29 0 30C-7 29-7 20-7 11C-7 2-12-5-11-15C-10-24-7-30 0-30Z"/></g>'
    return sohl,riem,naht
def blatt(x,y,w,s):
    g=f'<g transform="translate({x},{y}) rotate({w}) scale({s})">';return g+'<path d="M0 0C-13-12-13-34 0-50C13-34 13-12 0 0Z"/></g>',g+'<path fill="none" stroke="#fff" stroke-width="1.7" d="M0-3V-44M0-12L-7-20M0-12L7-20M0-23L-7-31M0-23L7-31M0-33L-4.5-39M0-33L4.5-39"/></g>'
def symbole():
    a=sohle(41,46,-14,1.02);b=sohle(86,82,8,1.02)
    S={'marsch':[(a[0]+b[0],26,17,'+'),(a[2]+b[2],1,5,'-'),(a[1],10,9,'s'),(b[1],10,9,'s')]}
    S['lager']=[('<path d="M8 112Q64 100 120 112L118 119Q64 110 10 119Z"/>',12,9,'+'),
      ('<path d="M64 22L112 110H16Z"/>',48,22,'+'),('<path d="M61 6H67V26H61Z"/><path d="M67 7Q80 4 90 9Q82 14 88 20Q78 16 67 20Z"/>',8,10,'s'),
      ('<path d="M64 46L82 110H46Z"/>',3,16,'-'),('<path d="M64 24L46 110H36Z"/><path d="M64 24L82 110H92Z"/>',7,9,'s'),
      ('<path fill="none" stroke="#fff" stroke-width="1.6" d="M56 38L22 108M72 38L106 108"/>',1,5,'-'),
      ('<path d="M64 88C72 95 71 103 64 108C57 103 56 95 64 88Z"/><path d="M52 107L76 113L75 117L51 111ZM76 107L52 113L53 117L77 111Z"/>',7,11,'s')]
    # Hinterhalt: Laub, dahinter der Helm aus ui_mehrspieler (siehe hinterhalt())
    L=[(30,126,-58,1.2),(98,126,58,1.2),(14,124,-24,1.05),(114,124,24,1.05),(38,130,-20,1.3),(90,130,20,1.3),(64,132,0,1.22)]
    S['laub']=[]
    for l in L:p,r=blatt(*l);S['laub']+=[(p,18,13,'s'),(r,1,5,'-')]
    S['gewalt']=[]
    fl='<path d="M8 40C34 24 66 30 92 58L84 62C60 42 34 38 14 50Z"/><path d="M12 56C36 46 60 50 82 70L75 75C56 60 36 58 20 66Z"/><path d="M20 73C38 66 54 70 70 82L64 87C50 78 38 76 28 81Z"/>'
    c=sohle(84,76,38,1.15);S['gewalt']=[(fl,8,12,'+'),('<path fill="none" stroke="#fff" stroke-width="1.5" d="M18 42C40 32 62 38 84 56M24 58C42 52 58 56 74 69"/>',1,4,'-'),(c[0],26,17,'s'),(c[2],1,5,'-'),(c[1],10,9,'s')]
    rad=lambda x,y,r:f'<circle cx="{x}" cy="{y}" r="{r}"/>'
    S['belagern']=[('<path d="M10 88L112 78L114 88L12 98Z"/>',9,13,'+'),('<path d="M46 86L62 36L72 38L58 88ZM76 84L68 38L76 36L90 82Z"/>',8,12,'s'),('<path d="M22 84L96 20L102 27L30 92Z"/>',8,15,'s'),('<path d="M90 8Q112 6 116 26Q110 38 96 34Q84 24 90 8Z"/>',14,17,'s'),
      (rad(28,100,17)+rad(100,92,17),17,13,'s'),(rad(28,100,11)+rad(100,92,11),2,7,'-'),(''.join(f'<path transform="rotate({w} {x} {y})" d="M{x-2} {y-13}H{x+2}V{y+13}H{x-2}Z"/>' for x,y in((28,100),(100,92)) for w in(0,60,120))+rad(28,100,4.5)+rad(100,92,4.5),5,8,'s')]
    S['tor']=[('<path d="M12 116V34H22V24H34V34H42V24H54V34H74V24H86V34H94V24H106V34H116V116Z"/>',12,15,'+'),('<path d="M36 118V76A28 28 0 0 1 92 76V118Z"/>',9,13,'s'),('<path d="M43 120V77A21 21 0 0 1 85 77V120Z"/>',3,24,'-'),
      ('<path fill="none" stroke="#fff" stroke-width="1.7" d="M12 50H40M88 50H116M12 66H36M92 66H116M12 82H35M93 82H116M12 98H35M93 98H116M26 50V66M102 50V66M22 66V82M106 66V82M27 82V98M101 82V98M22 98V116M106 98V116M50 40V48M78 40V48"/>',1,5,'-'),('<path d="M43 120V84L60 92V120ZM85 120V84L68 92V120Z"/>',7,10,'s')]
    S['blick']=[('<path d="M6 66Q34 26 64 26Q94 26 122 66Q94 100 64 100Q34 100 6 66Z"/>',16,15,'+'),('<path d="M19 66Q40 38 64 38Q88 38 109 66Q88 88 64 88Q40 88 19 66Z"/>',3,20,'-'),(rad(64,63,21),21,17,'s'),(rad(64,63,8.5),2,13,'-'),
      ('<path fill="none" stroke="#fff" stroke-width="1.6" d="M64 45V51M64 75V81M46 63H52M76 63H82M51 50L55.5 54.5M72.5 71.5L77 76M77 50L72.5 54.5M55.5 71.5L51 76"/>',1,5,'-'),('<path d="M10 40Q36 10 64 10Q92 10 118 40L111 43Q88 19 64 19Q40 19 17 43Z"/>',8,12,'+')]
    return S
def hinterhalt(laub):
    import json,base64,glob
    for f in glob.glob(__file__.rsplit('/dev/',1)[0]+'/img/*.json'):
        d=json.load(open(f))
        if isinstance(d,dict) and 'ui_mehrspieler' in d:h=cv2.imdecode(np.frombuffer(base64.b64decode(d['ui_mehrspieler'].split(',')[-1]),np.uint8),-1);break
    h=h[:,h.shape[1]//2:];ys,xs=np.where(h[...,3]>40);h=h[ys.min():ys.max()+1,xs.min():xs.max()+1];k=236/h.shape[0];h=cv2.resize(h,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    o=np.zeros((320,320,4),np.float32);x=(320-h.shape[1])//2;o[14:14+h.shape[0],x:x+h.shape[1]]=h
    a=laub[...,3:].astype(np.float32)/255;sch=cv2.GaussianBlur(a,(0,0),7)[...,None]*.75;o[...,:3]*=1-sch;o=o*(1-a)+laub.astype(np.float32)*a;o[...,3]=np.maximum(o[...,3],a[...,0]*255);return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
    z=sys.argv[1]
    for i,(k,L) in enumerate(symbole().items()):
        b=bronze(L,i*7+2)
        if k=='laub':k,b='lauer',hinterhalt(b)
        cv2.imwrite(f'{z}/ui_{k}.webp',b,[cv2.IMWRITE_WEBP_QUALITY,90])
