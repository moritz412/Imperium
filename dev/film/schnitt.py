"""Endschnitt des Trailers aus fertigen Teilfilmen (vom Laptop, je Bilderordner ein MP4 1920x804, 24 B/s) mit Texttafeln, Abschlusslogo und Ton.
   python3 schnitt.py <ordner mit teilfilmen> <ziel.mp4>"""
import os,sys,subprocess,json,tempfile,math
import numpy as np,cv2
HIER=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HIER)
from titel import karte,schriftrelief,licht,ton as farbton,schein,rausch
Q,ZIEL=sys.argv[1],sys.argv[2];W,H,B=1920,804,24;TON=os.path.join(HIER,'..','proto','ton')
F=np.float32
# (Name, Datei oder Text, erstes Bild, Bilder)
L=[('pfuetze','z1_pfuetze',0,82),('antike','z1_stoss_antike',4,76),('t1','FÜNF EPOCHEN.',0,24),('ritter','z1_stoss_ritter',2,66),('t2','EINE GESCHICHTE.',0,30),
 ('karte','ka4',0,66),('piken','z1_stoss_neuzeit',2,66),('salve','z1_salve2',4,62),('pfeile','z1_feuerpfeile',0,46),('napoleon','z1_stoss_napoleon',2,68),
 ('finale','z1_finale',10,78),('t3','WAS BLEIBT VON DIR?',0,40),('logo',None,0,106)]
def tafel(text,n):
    """Text auf Schwarz, gleiches Bronzerelief wie das Logo; Licht wandert langsam darueber"""
    gr=int(H*.092);A,N=schriftrelief(W,H,text,gr,int(H*.5-gr*.56));col=np.tile(np.array([.24,.47,.74],F),(H,W,1))*(.8+.4*cv2.resize(rausch(256,30,2),(W,H))[...,None]);gl=np.full((H,W),.62,F);rng=np.random.default_rng(3)
    for i in range(n):
        t=i/B;e=min(1,(i+1)/4)*min(1,(n-1-i)/4);b=licht(N,col,gl,W,H,(W*(.25+.5*i/n),H*.10,W*.16),2.3,np.array([.74,.92,1.12],F),.30)*A[...,None]*e
        yield farbton(schein(b,.35),rng)
def film(name,ab,n):
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',os.path.join(Q,name+'.mp4'),'-vf',f'select=between(n\\,{ab}\\,{ab+n-1})','-vsync','0','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE);k=0
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        k+=1;yield np.frombuffer(b,np.uint8).reshape(H,W,3)
    p.wait()
    if k!=n: print('WARNUNG',name,k,'statt',n)
v=np.ogrid[0:H,0:W];vig=1-.34*np.clip(((v[1]-W/2)/(W*.60))**2+((v[0]-H/2)/(H*.70))**2,0,1)[...,None]
def grade_karte(b):   # Karte an die Filmstimmung angleichen: waermer, tiefer, Rand dunkler
    x=b.astype(F)/255;l=x.mean(2,keepdims=True);x=l+(x-l)*.86;x=x*np.array([.90,.98,1.06],F);x=x*.94;x=x+(x*x*(3-2*x)-x)*.42;return np.clip(x*vig*255,0,255).astype(np.uint8)
def alles():
    for n,d,ab,k in L:
        if n=='logo': yield from karte('logo',k,W,H,B)
        elif n[0]=='t' and n[1:].isdigit(): yield from tafel(d,k)
        else:
            for i,b in enumerate(film(d,ab,k)):
                if n=='karte': b=grade_karte(b)
                if n=='finale': b=(b*min(1,(k-1-i)/14,(i+3)/10)).astype(np.uint8)
                yield b
tmp=tempfile.mkdtemp();roh=os.path.join(tmp,'b.mp4')
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(B),'-i','-','-c:v','libx264','-preset','slow','-crf','19','-maxrate','14M','-bufsize','28M','-pix_fmt','yuv420p',roh],stdin=subprocess.PIPE)
for b in alles(): enc.stdin.write(b.tobytes())
enc.stdin.close();enc.wait()
z={};t=0
for n,_,_,k in L: z[n]=t;t+=k/B
ENDE=t;E=[]
def T(d,start,dauer,db=0,ein=.03,aus=.3,fil=''):
    if not os.path.exists(os.path.join(TON,d+'.mp3')): print('Ton fehlt',d);return
    s=max(0,start);E.append((d,s,min(dauer,ENDE-s),db,ein,aus,fil))
# ---- Pfuetze: Wind, Schritte immer lauter, Tritt, dann eine Zehntelsekunde nichts
T('s_wind_1',0,3.3,-11,.8,.08)
for i,s in enumerate([.55,1.25,1.85,2.35,2.80]): T(f's_ramme_{i%3+1}',s-.01,1.1,-13+i*2.7,.004,.6,f'lowpass=f={130+50*i},')
T('s_marsch_1',2.2,1.15,-6,.7,.05);T('s_ramme_2',3.20,.5,0,.004,.3,'lowpass=f=500,')
a=z['antike'];h=a+1.45-4/B
T('s_kriegsgeschrei_1',a,1.6,-5,.05,.3);T('s_marsch_2',a,1.3,-4,.05,.2);T('m_kampf_1_a',a,z['t1']-a+.02,-9,.2,.02);T('s_aufprall_linie_1',h-.08,2.2,2);T('s_schild_1',h,1.2,-3);T('s_schildstoss_1',h+.35,1.2,-4);T('s_kampflaerm_nah_1',h+.2,z['t1']-h-.2,-7,.2,.02)
T('s_trommel_krieg_1',z['t1']+.02,1.0,0,.005,.4);T('s_gong_1',z['t1']+.02,1.2,-9,.005,.8)
r=z['ritter']-2/B;T('s_huf_donner_2',r+.05,1.7,-1,.05,.3);T('s_regen_1',r,2.9,-13,.1,.1);T('m_kampf_1_a',r,z['t2']-r,-9,.05,.02);T('s_reiter_aufprall_1',r+1.2,2.0,2);T('s_speer_1',r+1.26,1.2,-5);T('s_wiehern_1',r+1.5,1.2,-8)
T('s_trommel_krieg_1',z['t2']+.02,1.1,0,.005,.5);T('s_gong_1',z['t2']+.02,1.5,-9,.005,1.0)
k=z['karte'];T('m_ruhe_2_a',k-.7,3.5,-6,.5,.3);T('s_wind_2',k-.2,3.0,-15,.5,.4);T('s_trommel_marsch_1',k+1.1,1.7,-9,.9,.05)
p=z['piken']-2/B;s=z['salve']-4/B;f=z['pfeile'];n=z['napoleon']-2/B;fi=z['finale']
T('m_hoehepunkt_2_a',p,fi-p,-6,.05,.05);T('s_sturm_1',p,1.5,-6);T('s_aufprall_linie_2',p+1.3,1.5,1);T('s_speer_3',p+1.4,1.2,-4);T('s_kampflaerm_nah_3',p+1.45,1.4,-8)
for q in range(12): T(f's_muskete_{q%5+1}',s+.4+q*.035,1.8,-5)
T('s_kanone_1',s+.35,2,0);T('s_kanone_2',s+1.45,1.0,-3,.01,.2)
for q in range(4): T(f's_pfeil_{q+1}',f+.02+q*.12,1.5,-3)
T('s_feuer_1',f+.3,1.7,-7,.3,.1)
for q in range(8): T(f's_muskete_{q%5+1}',n+.5+q*.035,1.5,-6)
T('s_aufprall_linie_3',n+1.4,1.5,2);T('s_kampflaerm_nah_2',n+1.5,1.3,-7,.05,.03)
T('s_wind_2',fi,z['logo']-fi,-5,.15,.4);T('s_feuer_1',fi+.2,3.4,-16,.6,.8);T('s_glocke_1',fi+.9,4.2,-10,.01,1.5)
l=z['logo'];T('s_ramme_1',l+.02,1.6,1,.004,.8);T('s_gong_1',l+.05,ENDE-l-.05,-1,.01,1.6);T('s_trommel_krieg_1',l+.02,2,-3,.004,.8);T('m_sieg_1_a',l+.1,ENDE-l-.1,-9,.4,1.4)
arg=['ffmpeg','-loglevel','error','-y'];fl=[];au=[]
for i,(d,st,du,db,ei,av,x) in enumerate(E):
    arg+=['-i',os.path.join(TON,d+'.mp3')];fl.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{du:.3f},asetpts=PTS-STARTPTS,{x}afade=t=in:d={ei},afade=t=out:st={max(0,du-av):.3f}:d={av},volume={db}dB,adelay={int(st*1000)}:all=1[a{i}]');au.append(f'[a{i}]')
fl.append(f'anoisesrc=d=0.22:c=pink:a=0.9:r=48000,highpass=f=500,lowpass=f=7500,afade=t=in:d=0.006,afade=t=out:st=0.03:d=0.19:curve=exp,aformat=channel_layouts=stereo,volume=3dB,adelay=3215:all=1[ap]')
mix=';'.join(fl)+';'+''.join(au)+f'[ap]amix=inputs={len(E)+1}:normalize=0:dropout_transition=0,apad=whole_dur={ENDE},atrim=0:{ENDE}[m]';wav=os.path.join(tmp,'m.wav')
subprocess.run(arg+['-filter_complex',mix,'-map','[m]','-c:a','pcm_f32le',wav],check=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',roh,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-af','alimiter=limit=0.89:level=false,loudnorm=I=-15:TP=-1:LRA=16','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',ZIEL],check=True)
print('Laenge',round(ENDE,2),{k:round(v,2) for k,v in z.items()},os.path.getsize(ZIEL)//1024,'KB')
