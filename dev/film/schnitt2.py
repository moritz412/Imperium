"""Endschnitt auf den Takt der Trailermusik (120 Schlaege je Minute: 1 Schlag = 12 Bilder, 1 Takt = 48).
   python3 schnitt2.py <teilfilme> <musik.wav> <ziel.mp4>      Stuecke liegen gepuffert in /tmp/schnitt2 (Datei loeschen = neu)"""
import os,sys,subprocess,hashlib
import numpy as np,cv2,soundfile as sf
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont
from scipy.signal import butter,sosfilt,fftconvolve
HIER=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HIER,os.path.join(HIER,'musik')]
from titel import karte,schriftrelief,licht,ton as farbton,schein,rausch,schrift
Q,MUS,ZIEL=sys.argv[1:4];W,H,B=1920,804,24;TON=os.path.join(HIER,'..','proto','ton');F=np.float32;R=48000;CA='/tmp/schnitt2';os.makedirs(CA,exist_ok=True)
L=[('pfuetze','z1_pfuetze',0,84),('antike','y1_stoss_antike',7,72),('t1','EINE GESCHICHTE.',0,24),('karte','kb1',0,144),('ritter','y1_stoss_ritter',5,60),('t2','FÜNF EPOCHEN.',0,36),
 ('piken','z1_stoss_neuzeit',3,60),('pfeile','z1_feuerpfeile',4,36),('salve','z1_salve2',4,12),('napoleon','z1_stoss_napoleon',19,36),('batterie','bz3',0,144),
 ('finale','z1_finale',2,96),('t3','WAS BLEIBT VON DIR?',0,48),('logo',None,0,110)]
def tafel(text,n):
    gr=int(H*.105);A,N=schriftrelief(W,H,text,gr,int(H*.5-gr*.56));col=np.tile(np.array([.24,.47,.74],F),(H,W,1))*(.8+.4*cv2.resize(rausch(256,30,2),(W,H))[...,None]);gl=np.full((H,W),.62,F);rng=np.random.default_rng(3)
    for i in range(n):
        e=min(1,(i+1)/3)*min(1,(n-1-i)/3);b=licht(N,col,gl,W,H,(W*(.25+.5*i/n),H*.10,W*.16),2.3,np.array([.74,.92,1.12],F),.30)*A[...,None]*e;yield farbton(schein(b,.35),rng)
def film(name,ab,n):
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',os.path.join(Q,name+'.mp4'),'-vf',f'select=between(n\\,{ab}\\,{ab+n-1})','-vsync','0','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE);k=0
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        k+=1;yield np.frombuffer(b,np.uint8).reshape(H,W,3)
    p.wait();assert k==n,(name,k,n)
v=np.ogrid[0:H,0:W];vig=(1-.38*np.clip(((v[1]-W/2)/(W*.60))**2+((v[0]-H/2)/(H*.70))**2,0,1)[...,None]).astype(F)
JAHR=['300 V. CHR.','264 V. CHR.','202 V. CHR.','146 V. CHR.','27 V. CHR.','117 N. CHR.','330 N. CHR.','568 N. CHR.','800 N. CHR.','962 N. CHR.','1204 N. CHR.']
def jahrbild(t,_c={}):
    if t not in _c:
        im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);f=ImageFont.truetype(schrift(),50);br=sum(d.textlength(c,font=f)+4 for c in t);x=(W-br)/2
        for c in t: d.text((x,H-112),c,font=f,fill=255);x+=d.textlength(c,font=f)+4
        a=np.asarray(im,F)/255;_c[t]=(a,np.clip(cv2.GaussianBlur(a,(0,0),9)*2.2,0,.75))
    return _c[t]
def kart(b,i):
    x=b.astype(F)/255;l=x.mean(2,keepdims=True);x=l+(x-l)*.88;x=x*np.array([.90,.98,1.06],F);x=x+(x*x*(3-2*x)-x)*.42
    s=max(0,min(10,i//12-1));p=(i-12-12*s)/24 if i>=12 else 1;puls=max(0,1-(i%12)/7) if i>=24 else 0
    if 24<=i: x=x*(1+.10*puls)
    a,d=jahrbild(JAHR[s]);x=x*vig*(1-d[...,None]*.8);e=min(1,i/8)*min(1,(143-i)/5+.2);x=x+(np.array([.56,.78,.95],F)*(.85+.35*puls)-x)*a[...,None]*e
    return np.clip(x*255*min(1,(i+1)/6),0,255).astype(np.uint8)
def stueck(e):
    n,d,ab,k=e;q=os.path.join(Q,(d or '')+'.mp4');sig=hashlib.md5((repr(e)+(str(os.path.getmtime(q)) if os.path.exists(q) else '')+('v4' if n=='karte' else 'v2' if n in('antike','napoleon','piken') else 'v1')).encode()).hexdigest()[:10];z=f'{CA}/{n}_{sig}.mp4'
    if os.path.exists(z): return z
    if n=='logo': G=karte('logo',k,W,H,B)
    elif n[0]=='t' and n[1:].isdigit(): G=tafel(d,k)
    else: G=film(d,ab,k)
    t=z[:-4]+'_t.mp4';c=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(B),'-i','-','-c:v','libx264','-preset','medium','-crf','18.5','-maxrate','16M','-bufsize','32M','-pix_fmt','yuv420p','-threads','1',t],stdin=subprocess.PIPE)
    for i,b in enumerate(G):
        if n=='karte': b=kart(b,i)
        if n in('antike','napoleon','piken'): b=cv2.addWeighted(b,1.55,cv2.GaussianBlur(b,(0,0),1.3),-.55,0)
        if n=='finale': b=(b*min(1,(k-1-i)/12,.35+(i+1)/10)).astype(np.uint8)
        c.stdin.write(np.ascontiguousarray(b).tobytes())
    c.stdin.close();assert c.wait()==0;os.rename(t,z);return z
# ---------------------------------------------------------------- Ton
z={};t=0
for n,_,_,k in L: z[n]=t;t+=k/B
ENDE=t;ton=np.zeros((int((ENDE+4)*R),2),F);rng=np.random.default_rng(8)
def filt(x,f,a,o=2): return sosfilt(butter(o,f,a,fs=R,output='sos'),x,axis=0)
def lade(d,_c={}):
    if d not in _c:
        r=subprocess.run(['ffmpeg','-loglevel','error','-i',os.path.join(TON,d+'.mp3'),'-f','f32le','-ac','2','-ar',str(R),'-'],stdout=subprocess.PIPE);_c[d]=np.frombuffer(r.stdout,F).reshape(-1,2)
    return _c[d]
def setz(y,s,db=0,pan=0.):
    i=int(s*R)
    if i<0: y=y[-i:];i=0
    n=min(len(y),len(ton)-i);ton[i:i+n]+=y[:n]*F(10**(db/20))*np.array([min(1,1-pan),min(1,1+pan)],F)
def T(d,s,dauer,db=0,ein=.01,aus=.3,pan=0.,tief=None,f=1.):
    x=lade(d)
    if f!=1.: i=np.arange(int(len(x)/f)-2)*f;x=x[i.astype(int)]
    x=x[:int(dauer*R)].copy()
    if tief: x=filt(x,tief,'low')
    a,b=min(len(x),int(ein*R)),min(len(x),int(aus*R))
    if a: x[:a]*=np.linspace(0,1,a)[:,None]
    if b: x[-b:]*=np.linspace(1,0,b)[:,None]
    setz(x.astype(F),s,db,pan)
# ---- Bogen: gespannte Sehne schlaegt an (kurzer, dumpfer, gedaempfter Saitenton), Holz klackt nach, Pfeil zischt mit fallender Tonhoehe davon
def sehne(f0):
    n=int(.34*R);p=int(R/f0);b=rng.uniform(-1,1,p);b=np.convolve(b,np.ones(5)/5,'same');y=np.empty(n)
    for i in range(0,n,p): y[i:i+p]=b[:min(p,n-i)];b=.90*(.5*b+.5*np.roll(b,1))
    u=np.arange(n)/R;hz=rng.standard_normal(n);klack=filt(hz,[380,1150],'band')*np.exp(-u*95)*2.6;schnalz=filt(hz,[1800,5200],'band')*np.exp(-u*240)*1.6
    return y*np.exp(-u*17)*1.1+klack+schnalz
def zisch(d,f1,f2,flamme):
    n=int(d*R);u=np.arange(n)/n;hz=rng.standard_normal(n);A=filt(hz,[f1*.7,f1*1.35],'band');C=filt(hz,[f2*.7,f2*1.35],'band');y=A*(1-u)+C*u*1.2;h=np.clip(u/.05,0,1)*np.exp(-u*3.2)
    if flamme: fl=filt(rng.standard_normal(n),420,'low')*3.2*(1+.7*np.sin(2*np.pi*(19+rng.uniform(-4,4))*u*d));y=y*.7+fl*.8
    return y*h*(1+.25*np.sin(2*np.pi*rng.uniform(26,38)*u*d))
def salve(s,n,streu,db):
    """viele Boegen fast zugleich: vorn wenige klar hoerbar, dahinter eine Masse"""
    for i in range(n):
        nah=i<5;dt=abs(rng.normal(0,streu)) if not nah else i*.022+rng.uniform(0,.012);l=(1. if nah else rng.uniform(.10,.34));p=rng.uniform(-.8,.8)
        y=sehne(rng.uniform(72,118));y=y if nah else filt(y,2600,'low');setz((y*l*.5)[:,None].repeat(2,1).astype(F),s+dt,db,p)
        y=zisch(rng.uniform(.55,.95),rng.uniform(2300,3400),rng.uniform(650,1000),True);setz((y*l*.30)[:,None].repeat(2,1).astype(F),s+dt+.035,db,p)
# ---- Pfuetze
for i,s in enumerate([.55,1.25,1.85,2.35,2.80]): T(f's_ramme_{i%3+1}',s-.01,1.,-12+i*2.4,.004,.6,0,140+50*i);T(f's_schritt_nah_{i+1}',s,.6,-9+i*1.6)
T('s_wind_1',0,3.4,-13,.8,.1);T('s_marsch_1',2.2,1.2,-8,.7,.05);T('s_ramme_2',3.20,.4,-2,.004,.25,0,500)
n=int(.3*R);u=np.arange(n)/R;y=filt(rng.standard_normal(n),[500,7000],'band')*np.clip(u/.006,0,1)*np.exp(-u*13);setz((y*.5)[:,None].repeat(2,1).astype(F),3.21,-3)
# ---- Schlachten: Klang nur auf die Bilder gelegt, die Musik traegt
a=z['antike'];T('s_kriegsgeschrei_1',a,1.4,-8,.03,.4);T('s_marsch_2',a,.9,-8);T('s_aufprall_linie_1',a+.96,2.1,0,.004,.5);T('s_schild_1',a+1.0,1,-5,.004,.3,-.3);T('s_schildstoss_1',a+1.35,1,-6,.004,.3,.3);T('s_kampflaerm_nah_1',a+1.1,1.9,-10,.2,.05);T('s_klirren_2',a+1.7,.8,-9,.004,.3,.4);T('s_schild_3',a+2.2,.8,-8,.004,.3,-.4)
k=z['karte'];T('s_wind_2',k,6,-17,.6,.8)
for i in range(10): T('s_trommel_krieg_1',k+1+i*.5,.45,-13+.4*i,.004,.2)
r=z['ritter'];T('s_huf_donner_2',r-.35,1.6,-3,.3,.3);T('s_regen_1',r,2.5,-17,.1,.1);T('s_reiter_aufprall_1',r+.97,1.6,1,.004,.4);T('s_speer_1',r+1.02,1,-6,.004,.3,-.3);T('s_wiehern_1',r+1.25,1.2,-9);T('s_kampflaerm_nah_2',r+1.2,1.3,-11,.1,.08)
p=z['piken'];T('s_marsch_2',p,1.1,-8);T('s_aufprall_linie_2',p+.98,1.5,0,.004,.4);T('s_speer_3',p+1.05,1,-5,.004,.3,.3);T('s_speer_2',p+1.4,1,-7,.004,.3,-.3);T('s_kampflaerm_nah_3',p+1.1,1.4,-10,.1,.05)
f=z['pfeile'];salve(f-.02,46,.10,-2);salve(f+.5,34,.12,-5);T('s_feuer_1',f+.1,1.4,-12,.3,.1);T('s_anfeuern_jubel_1',f,1.4,-20,.1,.3)
for q in range(9): T(f's_pfeil_treffer_{q%4+1}',f+.95+q*.055+rng.uniform(0,.03),.7,-13,.004,.2,rng.uniform(-.7,.7),None,rng.uniform(.8,1.05))
s=z['salve']
for q in range(12): T(f's_muskete_{q%5+1}',s+.10+q*.028,1.3,-7,.002,.5,rng.uniform(-.6,.6))
o=z['napoleon'];T('s_sturm_1',o,1.4,-10,.03,.2);T('s_aufprall_linie_3',o+.47,1.4,1,.004,.4);T('s_schildstoss_2',o+.6,1,-8);T('s_kampflaerm_nah_2',o+.5,1.,-10,.1,.05)
c=z['batterie']
for i in range(12):
    x=i*.5
    if x>=6: break
    T(f's_kanone_{i%3+1}',c+x,1.9,(1 if i<9 else -4),.001,1.,(-.35 if i<7 else 0),None,.92+.05*(i%3));T('s_ramme_2',c+x,.8,-5,.002,.5,0,120)
    T(f's_mauer_treffer_{i%3+1}',c+x+.16,1.,-13,.004,.5,.5)
for x in(4.75,5.25,5.75): T('s_kanone_3',c+x,1.2,-9,.001,.7,.2)
for q in range(70): T(f's_muskete_{q%5+1}',c+rng.uniform(.1,5.9),1.,-19,.002,.5,rng.uniform(.1,.8),3200)
for x in(1.2,2.2,3.2): T('s_mauer_sturz_1',c+x,1.1,-5,.004,.6,.4)
T('s_masse_fern_1',c+2.6,3.4,-12,1.2,.1)
e=z['finale'];T('s_wind_2',e+.15,6,-8,1.2,.8);T('s_feuer_1',e+.4,3.6,-20,1.,1.)
l=z['logo'];T('s_ramme_1',l,1.4,-2,.003,.8);T('s_kanone_1',l,2.2,-7,.002,1.2,0,300)
if __name__=='__main__':
    with Pool(2) as P: S=P.map(stueck,sorted(L,key=lambda e:e[0]!='logo'),1)
    M=dict(zip([e[0] for e in sorted(L,key=lambda e:e[0]!='logo')],S));open(CA+'/l.txt','w').write(''.join(f"file '{M[e[0]]}'\n" for e in L))
    m,_=sf.read(MUS,dtype='float32');n=int(ENDE*R);m=np.vstack([m,np.zeros((max(0,n-len(m)),2),F)])[:n]
    x=np.tanh(ton[:n]*.9)*.62;h=np.abs(x).max(1);k=int(.01*R);g=np.maximum.reduceat(h,np.arange(0,n,k));E_=0;d=np.empty(len(g))
    for i,w in enumerate(g): E_=max(w,E_*.93);d[i]=E_
    duck=1-.30*np.clip((d-.18)/.45,0,1);m=m*np.interp(np.arange(n),np.arange(len(d))*k,duck)[:,None]   # Musik weicht den grossen Treffern kurz aus
    y=m*.95+x*1.25;y[-int(.7*R):]*=np.linspace(1,0,int(.7*R))[:,None];wav=CA+'/m.wav';sf.write(wav,y,R,subtype='FLOAT')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',CA+'/l.txt','-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-af','alimiter=limit=0.89:attack=3:release=60:level=false,volume=-1dB','-ar','48000','-c:a','aac','-b:a','224k','-movflags','+faststart',ZIEL],check=True)
    print('Laenge',round(ENDE,2),{k:round(v,2) for k,v in z.items()},os.path.getsize(ZIEL)//1024,'KB','Musik/Geraeusch RMS',round(float(np.sqrt((m**2).mean())),3),round(float(np.sqrt((x**2).mean())),3))
