"""Vorspann und Abschlusslogo des Trailers: Bronzesiegel (Adler des App-Symbols) als Relief, je Bild neu beleuchtet.
   python3 titel.py siegel|logo <ordner> [breite] [bps]   schreibt PNG-freie JPG-Bilder; karte(art,n,W,H,bps) liefert Bilder (BGR) fuer trailer.py
   Vorspann: gluehendes Metall laeuft in die Praegung, ein Schlag, das Siegel kuehlt ab. Abschluss: Licht streift ueber Siegel und Schriftzug."""
import os,sys,math
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
HIER=os.path.dirname(os.path.abspath(__file__))
F=np.float32
def schrift(): return next(f for f in (os.environ.get('SCHRIFT',''),'/tmp/trailer5/schrift/Marcellus-Regular.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf') if f and os.path.exists(f))
def g(a,s): return cv2.GaussianBlur(a.astype(F),(0,0),s)
def sst(a,b,x): x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def rausch(n,gr,saat):
    r=np.random.default_rng(saat);a=np.zeros((n,n),F);k=1.;t=0
    for o in range(5):
        m=max(2,int(n/gr*2**o));m=min(m,n);a+=cv2.resize(r.random((m,m)).astype(F),(n,n),interpolation=cv2.INTER_CUBIC)*k;t+=k;k*=.55
    return a/t
def siegel(d):
    """Hoehe, Rillen (gluehen), Deckung"""
    ic=Image.open(os.path.join(HIER,'adler_vorlage.png')).convert('L');q=ic.size[0]/512
    # Schriftreste des App-Symbols (Bereich oben zwischen den Fluegeln) mit dem Nachbarmuster fuellen: sie gehoeren nicht zum Trailer-Siegel
    a_=np.array(ic);m_=np.zeros(a_.shape,np.uint8);m_[int(80*q):int(128*q),int(98*q):int(424*q)]=255;kl=cv2.resize(a_,(512,512),interpolation=cv2.INTER_AREA);mk=cv2.resize(m_,(512,512));kl=cv2.inpaint(kl,mk,9,cv2.INPAINT_TELEA).astype(F)
    kl=kl*(mk==0)+(g(kl,14)*.35+45+rausch(512,40,6)*38)*(mk>0);wei=g((mk>0).astype(F),5);kl0=cv2.resize(a_,(512,512),interpolation=cv2.INTER_AREA).astype(F);kl=kl0*(1-wei)+kl*wei*(mk>0)+kl0*wei*(mk==0)
    ic=Image.fromarray(np.where(cv2.resize(wei,a_.shape[::-1])>.02,cv2.resize(kl,a_.shape[::-1]),a_).clip(0,255).astype(np.uint8))
    e=ic.crop(tuple(int(v*q) for v in(57,104,455,440)));e=e.resize((int(d*.74),int(d*.74*336/398)),Image.LANCZOS);e=np.array(e,F)/255
    y,x=np.mgrid[0:d,0:d].astype(F);u=(x-d/2+.5)/(d/2);v=(y-d/2+.5)/(d/2);r=np.hypot(u,v);w=np.arctan2(v,u)
    mi=float(np.median(e));A=np.full((d,d),mi,F);ey,ex=np.mgrid[0:e.shape[0],0:e.shape[1]];ra=np.minimum(np.minimum(ex,e.shape[1]-1-ex),np.minimum(ey,e.shape[0]-1-ey));e=mi+(e-mi)*sst(0,d*.035,ra.astype(F));oy=int(d*.5-e.shape[0]*.5);ox=int(d*.5-e.shape[1]*.5);A[oy:oy+e.shape[0],ox:ox+e.shape[1]]=e
    fein=A-g(A,d*.012);grob=g(A,d*.004);maske=(1-sst(.60,.72,r))
    h=(.35+.55*sst(.18,.62,grob)+fein*1.1)*maske+.30*(1-maske)
    ring=lambda c,b:np.exp(-((r-c)/b)**4)
    h+=ring(.765,.016)*.45+ring(.965,.030)*.75
    perl=np.clip(np.cos(w*60),0,1)**.6*np.exp(-((r-.905)/.020)**2);h+=perl*.55
    # Kranz aus Blaettern zwischen den Ringen
    n=44;ph=(w/(2*math.pi)*n)%1;bl=0
    for s,c in((1,.815),(-1,.85)):
        p=(ph+(r-c)*9*s*1.)%1;bl=np.maximum(bl,np.clip(1-((p-.5)/.42)**2,0,1)*np.exp(-((r-c)/.026)**2)*(1-.35*np.exp(-((p-.5)/.05)**2)))
    h+=bl*.42
    rille=np.exp(-((r-.735)/.010)**2)+np.exp(-((r-.880)/.008)**2)+np.exp(-((r-.930)/.007)**2)+np.clip(-fein*9-.12,0,1)*maske*1.1
    h-=np.clip(rille,0,1)*.16
    h=h*(.93+.14*rausch(d,d/9,3))+rausch(d,d/60,4)*.05
    return h.astype(F),np.clip(rille,0,1).astype(F),np.clip((1-r)*d/3,0,1).astype(F),r,w
def stoff(h,d,st=1.0):
    """Normalen und Farbe (BGR, linear): Bronze, in den Vertiefungen dunkle Patina mit etwas Gruenspan"""
    H=g(h,max(.6,d/1400));gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)*d/900*st*2.6;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)*d/900*st*2.6
    N=np.dstack([-gx,-gy,np.ones_like(gx)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
    tief=np.clip(.5-(H-g(H,d*.02))*3.2,0,1);p=rausch(d,d/6,8)
    col=np.array([.095,.24,.47],F)*(1-.72*tief[...,None])+np.array([.085,.115,.075],F)*(tief*sst(.45,.62,p))[...,None]*.9
    glatt=.34+.42*(1-tief)*(.6+.8*rausch(d,d/40,9))
    return N.astype(F),col.astype(F),glatt.astype(F)
def warp(a,M,W,H): return cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_AREA if M[0,0]<.6 else cv2.INTER_LINEAR)
def lage(d,cx,cy,s,kip,dreh=0):
    """Scheibe leicht im Raum gekippt"""
    c=d/2;f=3.2*c;K,L=math.sin(kip),math.cos(kip);a=math.cos(dreh);b=math.sin(dreh);P=[];Q=[]
    for x,y in((-1,-1),(1,-1),(1,1),(-1,1)):
        X,Y=(x*a-y*b)*c,(x*b+y*a)*c;z=Y*K;Y*=L;k=f/(f-z);P.append([x*c+c,y*c+c]);Q.append([cx+X*k*s,cy+Y*k*s])
    return cv2.getPerspectiveTransform(np.array(P,F),np.array(Q,F))
def licht(N,col,gl,W,H,lp,st,farbe,umg):
    """Ein nahes Licht plus dunkler Raum; lp in Bildpunkten, z zum Betrachter"""
    y,x=np.mgrid[0:H,0:W].astype(F);L=np.dstack([lp[0]-x,lp[1]-y,np.full_like(x,lp[2])]);ab=np.linalg.norm(L,axis=2);L/=ab[...,None]
    V=np.dstack([(W/2-x)/(W*1.4),(H/2-y)/(W*1.4),np.ones_like(x)]);V/=np.linalg.norm(V,axis=2,keepdims=True)
    h=L+V;h/=np.linalg.norm(h,axis=2,keepdims=True);nl=np.clip((N*L).sum(2),0,1);nh=np.clip((N*h).sum(2),0,1);m=12+110*gl
    ab=1/(1+(ab/(W*.42))**2);sp=nh**m*(m+8)/26*nl
    # Spiegelung eines schmalen Fensters im dunklen Raum
    R=2*(N*V).sum(2)[...,None]*N-V;fen=np.exp(-((R[...,1]+.62)/.20)**2)*np.exp(-(R[...,0]/.75)**2)
    o=col*(umg+nl*ab*st*1.5)[...,None]*farbe+(col*2.1+.02)*((sp*ab*st*1.25)[...,None]*farbe+(fen*umg*2.2)[...,None]*np.array([1.15,1.,.86],F))
    return o
GLUT=np.array([.055,.40,1.75],F)
def glueh(m,heiss):
    """Farbe nach Hitze: dunkelrot, orange, gelbweiss"""
    q=np.clip(m*heiss,0,1.6)[...,None];return q**1.5*GLUT*1.9+np.clip(q-.62,0,1)**1.4*np.array([.75,2.4,3.0],F)
def schein(b,st):
    H,W=b.shape[:2];k=cv2.resize(np.clip(b-.55,0,6),(W//4,H//4),interpolation=cv2.INTER_AREA);z=g(k,W/420)*.55+g(k,W/130)*.5+g(k,W/46)*.45
    return b+cv2.resize(z,(W,H))*st
def ton(b,rng):
    H,W=b.shape[:2];y,x=np.mgrid[0:H,0:W].astype(F);v=1-.55*np.clip(((x-W/2)/(W*.62))**2+((y-H/2)/(H*.80))**2,0,1)
    b=np.clip(b,0,None)*v[...,None];b=b*(2.51*b+.03)/(b*(2.43*b+.59)+.14);b=np.clip(b,0,1)**(1/2.2)*255
    return np.clip(b+rng.normal(0,1.6,(H,W,1)),0,255).astype(np.uint8)
def funken(b,L,t,W):
    """Funken als Leuchtspuren (Wurfbahn); L: t0,x,y,vx,vy,dauer,groesse"""
    H=b.shape[0];z=np.zeros((H,W,3),F)
    for t0,x,y,vx,vy,da,gr in L:
        q=t-t0
        if q<0 or q>da: continue
        G=W*.42;p=lambda s:(x+vx*s*(1-.25*s),y+vy*s+G*s*s*.5);a=p(max(0,q-.022));c=p(q);k=1-q/da
        cv2.line(z,(int(a[0]*16),int(a[1]*16)),(int(c[0]*16),int(c[1]*16)),tuple(float(v) for v in np.array([.35,1.5,3.6])*k*gr),max(1,round(W/1280*gr)),cv2.LINE_AA,4)
    return b+z+g(z,W/300)*1.2
def staub(W,H,n,saat):
    r=np.random.default_rng(saat);return[(r.random()*W,r.random()*H,r.uniform(.3,1),r.uniform(0,6.28),r.uniform(-.6,.6)) for _ in range(n)]
def glimmen(b,S,t,W,H,st):
    z=np.zeros((H,W,3),F)
    for x,y,k,p,v in S:
        X=(x+W*.03*v*t+W*.006*math.sin(t*1.3+p))%W;Y=(y-H*.10*k*t)%H;f=.5+.5*math.sin(t*(2+3*k)+p)
        cv2.circle(z,(int(X*16),int(Y*16)),int(16*W/1280*(.6+1.1*k)),tuple(float(c) for c in np.array([.10,.55,1.4])*k*f*st),-1,cv2.LINE_AA,4)
    return b+g(z,W/900)
def schriftrelief(W,H,text,gr,y):
    im=Image.new('L',(W,H),0);dr=ImageDraw.Draw(im);f=ImageFont.truetype(schrift(),gr);sp=gr*.15
    x=(W-sum(dr.textlength(c,font=f)+sp for c in text)+sp)/2
    for c in text: dr.text((x,y),c,font=f,fill=255);x+=dr.textlength(c,font=f)+sp
    a=np.array(im,F)/255;m=(a>.5).astype(np.uint8);di=cv2.distanceTransform(m,cv2.DIST_L2,5);h=np.clip(di/(gr*.055),0,1)**.8   # abgeschraegte Kanten wie gemeisselt
    h=g(h,gr/90);gx=cv2.Sobel(h,cv2.CV_32F,1,0)*1.5;gy=cv2.Sobel(h,cv2.CV_32F,0,1)*1.5;N=np.dstack([-gx,-gy,np.full_like(gx,.8)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
    return a,N.astype(F)
def karte(art,n,W,H,bps):
    d=1500 if W>1400 else 1100;h,ri,al,r,w=siegel(d);N,col,gl=stoff(h,d);rng=np.random.default_rng(5);S=staub(W,H,46 if art=='siegel' else 60,3)
    SCHLAG=1.55;FU=[]
    for _ in range(260):
        a=rng.uniform(0,2*math.pi);v=rng.gamma(2.2,.16)*W;FU.append((SCHLAG+rng.uniform(0,.05),W/2+math.cos(a)*H*.36*rng.random()**.3,H*.5+math.sin(a)*H*.36*rng.random()**.3,math.cos(a)*v,math.sin(a)*v*.8-W*.08,rng.uniform(.35,1.15),rng.uniform(.7,1.9)))
    if art!='siegel': tA,tN=schriftrelief(W,H,'IMPERIUM DER EPOCHEN',int(H*.112),int(H*.752));tgl=np.full((H,W),.62,F);tcol=np.tile(np.array([.20,.43,.70],F),(H,W,1))*(.8+.4*cv2.resize(rausch(256,30,2),(W,H))[...,None])
    y,x=np.mgrid[0:H,0:W].astype(F);grund=np.exp(-(((x-W/2)/(W*.42))**2+((y-H*.5)/(H*.62))**2))[...,None]
    for i in range(n):
        t=i/bps
        if art=='siegel':
            v=t-SCHLAG;nach=v>=0
            if nach: s=(H*.86/d)*(1+.05*math.exp(-v*6)+.012*v);cx,cy,kip,dr=W/2,H*.5+H*.012*math.exp(-v*9)*math.cos(v*42),.10*math.exp(-v*1.4),0
            else: k=t/SCHLAG;s=(H*2.55/d)*(1-.16*k);cx,cy,kip,dr=W*(.60-.13*k),H*(1.10-.38*k),.62-.10*k,-.25+.22*k   # nah und flach ueber die Praegung
            M=lage(d,cx,cy,s,kip,dr);A=warp(al,M,W,H)[...,None];Nw=warp(N,M,W,H);cw=warp(col,M,W,H);gw=warp(gl,M,W,H)
            weg=(w+math.pi/2)%(2*math.pi)/(2*math.pi);front=sst(0,.10,(t/1.25)*1.12-np.minimum(weg,1-weg)*2*.86-(.735-r).clip(0,1)*.35)   # laeuft von oben beidseitig herum und nach innen
            heiss=1.05 if not nach else 1.55*math.exp(-v*2.3)
            m=warp((ri*front).astype(F),M,W,H);fl=.86+.14*math.sin(t*23)*math.sin(t*9.1)
            if nach: b=licht(Nw,cw,gw,W,H,(W*(.18+.34*v),H*.02,W*.20),min(1,.25+v*1.3)*1.9,np.array([.72,.90,1.12],F),.10+.05*min(1,v))
            else: b=licht(Nw,cw,gw,W,H,(W*.5,-H*.2,W*.25),.32,np.array([1.25,1.0,.80],F),.055)
            um=g(m,W/70)*heiss;b=b*(1+um[...,None]*np.array([.6,2.4,6.],F)*1.6)+glueh(m,heiss*fl)
            b=b*A+grund*np.array([.004,.008,.014],F)*(1-A)
            if nach: b+=(grund*.5+.10)*np.array([.9,2.1,3.4],F)*math.exp(-v*11)*1.7
            else:   # Schaerfentiefe: nur ein Streifen scharf
                u=g(b,W/230);kk=sst(.16,.44,np.abs(y/H-.50))[...,None];b=b*(1-kk)+u*kk
            b=glimmen(b,S,t,W,H,.9);b=funken(b,FU,t,W);b=schein(b,.75)
            e=min(1,t/.35);b=b*e
            rest=(n-1-i)/bps
            if rest<.10: b=b+(.10-rest)/.10*np.array([1.2,1.7,2.0],F)*.9   # heller Schnitt in die erste Schlacht
        else:
            e=sst(0,.9,np.float32(t));s=(H*.62/d)*(1.05-.05*sst(0,3.6,np.float32(t)));M=lage(d,W/2,H*.385,s,.05)
            A=warp(al,M,W,H)[...,None];Nw=warp(N,M,W,H);cw=warp(col,M,W,H);gw=warp(gl,M,W,H)
            lx=W*(.10+.60*(1-math.exp(-t*.62)));wk=np.array([.72,.90,1.12],F);st=1.25+.9*math.exp(-((t-1.3)/1.0)**2)
            b=licht(Nw,cw,gw,W,H,(lx,-H*.02,W*.17),st,wk,.13)
            m=warp(ri,M,W,H);b=b+glueh(m,.95*math.exp(-t*1.5))
            sch=g(np.roll(A[...,0],int(H*.02),0),W/70)[...,None];b=b*A+(grund*np.array([.010,.018,.030],F)*(1-.8*sch))*(1-A)
            an=sst(0,.16,(t-.55)*.62-x/W*.62)[...,None]*tA[...,None]   # Schrift erscheint mit dem Lichtstreif von links nach rechts
            tb=licht(tN,tcol,tgl,W,H,(W*(-.05+.46*(t-.4)),H*.62,W*.10),1.25,wk,.22);vor=np.exp(-((x/W-((t-.55)*1.0-.05))/.05)**2)[...,None]*tA[...,None]
            b=b*(1-an)+tb*an+vor*np.array([.35,1.1,2.3],F)*.8
            li=np.exp(-((y-H*.735)/(H*.0016))**2)*sst(0,.05,.25*sst(.9,1.9,np.float32(t))-np.abs(x/W-.5));b+=li[...,None]*np.array([.12,.30,.50],F)
            b=glimmen(b,S,t,W,H,.7);b=schein(b,.55)*float(e);rest=(n-1-i)/bps;b=b*min(1,rest/.55)
        yield ton(b,rng)
if __name__=='__main__':
    art,ordner=sys.argv[1:3];W=int(sys.argv[3]) if len(sys.argv)>3 else 1280;bps=int(sys.argv[4]) if len(sys.argv)>4 else 24;nur=[float(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else None
    H={1280:544,1920:816,960:408}.get(W,round(W*.425)//2*2);os.makedirs(ordner,exist_ok=True);n=round({'siegel':3.0,'logo':4.6}[art]*bps)
    for i,b in enumerate(karte(art,n,W,H,bps)):
        if nur is None or any(abs(i/bps-v)<.5/bps for v in nur): cv2.imwrite(os.path.join(ordner,f'{art}_{i:04d}.jpg'),b,[cv2.IMWRITE_JPEG_QUALITY,93])
