"""Trailer "nur Schlachten": eine Schnittliste, zwei Schritte.
  python3 trailer.py dreh    <ordner> [breite=1280] [proben=4] [bps=24] [nur=a,b]   Bilder auf den Pruef-Rechnern rechnen (8 gleichzeitig)
  python3 trailer.py montage <ordner> <ziel.mp4> [breite=1280] [bps=24]             Siegel, Unschaerfe, Schnitt, Ton
  Endfassung in einem Befehl:  python3 trailer.py alles <ordner> <ziel.mp4> 1920 8 30
Nachtdreh der Endfassung: bash nacht.sh (prueft die Zweige, holt main, baut, dreht, schneidet).
Die Rechner-Zeit je Bild (s bei 1280 px, 4 Proben) steht in der Liste und dient nur dem Aufteilen in Auftraege."""
import sys,os,glob,json,re,shutil,subprocess,tempfile,math
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
HIER=os.path.dirname(os.path.abspath(__file__));WURZ=os.path.abspath(os.path.join(HIER,'..','..'))
TON=os.path.join(HIER,'..','proto','ton')
# (Name, Kamera, Beginn in s, Dauer in s, s je Bild, Nachunschaerfe)
LISTE=[('siegel',None,0,1.8,0,0),
 ('aufmarsch',0,0,3.0,55,.5),
 ('anmarsch',0,0,3.0,46,.5),
 ('stoss_antike',0,0,3.4,30,.5),
 ('stoss_ritter',0,0,2.8,32,.5),
 ('stoss_neuzeit',0,0,2.8,32,.5),
 ('stoss_napoleon',0,0,3.0,47,.5),
 ('feuerpfeile',0,0,3.0,24,0),
 ('salve',1,0,2.4,70,0),
 ('finale',0,0,5.0,34,.3),
 ('logo',None,0,2.8,0,0)]

# Nur fuer die Montage (gedreht wird immer nach LISTE): (Einstieg s, Laenge s, Ausschnitt-Vergroesserung, Mitte x, Mitte y)
SCHNITT={"stoss_antike":(.35,3.05,1,.5,.5),"stoss_napoleon":(0,2.75,1,.5,.5),"feuerpfeile":(0,1.9,1,.5,.5),
         "salve":(.125,2.25,1.12,.42,.5),"finale":(0,4.2,1,.5,.5)}
def schnitt(name,dauer): return SCHNITT.get(name,(0,dauer,1,.5,.5))

def pruef(*a): return subprocess.run(a,capture_output=True,text=True)
def dreh(ordner,breite=1280,proben=4,bps=24,nur=None):
    os.makedirs(ordner,exist_ok=True)
    faktor=(breite/1280)**2*(.35+.65*proben/4)
    jobs=[]
    for name,kam,t0,dauer,kost,_ in LISTE:
        if kam is None or (nur and name not in nur): continue
        ab=round(t0*bps);n=round(sum(schnitt(name,dauer)[:2])*bps);   # nur drehen, was die Montage zeigt
        st=max(1,math.ceil(n*kost*faktor/1700));g=math.ceil(n/st)
        for a in range(ab,ab+n,g):
            if all(os.path.exists(os.path.join(ordner,name,f'bild_f_{name}_{i:04d}.jpg')) for i in range(a,min(ab+n,a+g))): continue  # schon gedreht
            jobs.append((name,kam,a,min(ab+n,a+g),min(ab+n,a+g)-a,kost*faktor*min(g,n-(a-ab))))
    jobs.sort(key=lambda j:-j[5])
    print(len(jobs),'Auftraege,',round(sum(j[5] for j in jobs)/3600,1),'Rechnerstunden (Schaetzung)',flush=True)
    lauf=0;fehlt=[]
    while jobs:
        block,jobs=jobs[:8],jobs[8:];lauf+=1;pn=f'trl{lauf}_{os.path.basename(ordner)}'
        arg=[f'j{i}|node -r ./cloud.js film_t.js film {n}:{k} {a} {b} {breite} {proben} {bps}' for i,(n,k,a,b,_,_) in enumerate(block)]
        r=pruef('/home/claude/ght/pruef.sh',pn,WURZ,*arg);print(pn,r.stdout.strip()[-60:],flush=True)
        for versuch in range(90):
            r=pruef('/home/claude/ght/hol.sh',pn,'60')
            if r.returncode==0: break
        else: raise SystemExit('kein Ergebnis: '+pn)
        for f in glob.glob(f'/tmp/erg_{pn}/bild_f_*.jpg'):
            n=re.match(r'bild_f_(.+)_(\d{4})\.jpg',os.path.basename(f)).group(1)
            os.makedirs(os.path.join(ordner,n),exist_ok=True);shutil.move(f,os.path.join(ordner,n,os.path.basename(f)))
        for log in sorted(glob.glob(f'/tmp/erg_{pn}/*.log')):
            for z in open(log,errors='replace'):
                if re.search('je Bild|FEHLER|ABBRUCH|Error',z): print(' ',z.strip()[:160],flush=True)
        shutil.rmtree(f'/tmp/erg_{pn}',ignore_errors=True)
    for name,kam,t0,dauer,_,_ in LISTE:
        if kam is None or (nur and name not in nur): continue
        ist=len(glob.glob(os.path.join(ordner,name,'*.jpg')));soll=round(sum(schnitt(name,dauer)[:2])*bps);print(name,ist,'von',soll)
        if ist<soll: fehlt.append(name)
    return fehlt

# ---------- Siegel und Abschluss ----------
def schrift():
    return next(f for f in (os.environ.get('SCHRIFT',''),'/tmp/trailer5/schrift/Marcellus-Regular.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf') if f and os.path.exists(f))
def siegelbild(d):
    """Praegesiegel aus dem Adler des App-Symbols: runde Bronzemuenze mit Perlkranz."""
    ic=Image.open(os.path.join(WURZ,'icons','icon-512.png')).convert('L')
    adler=np.array(ic.crop((107,125,407,425)).resize((d,d),Image.LANCZOS),np.float32)/255
    y,x=np.mgrid[0:d,0:d];r=np.hypot(x-d/2+.5,y-d/2+.5)/(d/2);w=np.arctan2(y-d/2,x-d/2)
    hoch=adler*np.clip((.86-r)/.06,0,1)*.9
    hoch+=np.exp(-((r-.89)/.022)**2)*.8+np.exp(-((r-.975)/.018)**2)*.9
    hoch+=np.clip(np.cos(w*52),0,1)**.5*np.exp(-((r-.932)/.016)**2)*.7
    hoch=cv2.GaussianBlur(hoch.astype(np.float32),(0,0),d/600)
    gx=cv2.Sobel(hoch,cv2.CV_32F,1,0);gy=cv2.Sobel(hoch,cv2.CV_32F,0,1)
    licht=np.clip(.34+hoch*.55-(gx+gy)*.55,0,1.25)
    farbe=licht[...,None]*np.array([96,160,214],np.float32)   # BGR Bronze
    al=np.clip((1-r)*d/3,0,1)[...,None].astype(np.float32)
    return farbe.astype(np.float32),al
def zeile(W,H,text,groesse,y):
    im=Image.new('L',(W,H),0);dr=ImageDraw.Draw(im);f=ImageFont.truetype(schrift(),groesse);sp=groesse*.16
    x=(W-sum(dr.textlength(c,font=f)+sp for c in text)+sp)/2
    for c in text: dr.text((x,y),c,font=f,fill=255);x+=dr.textlength(c,font=f)+sp
    return np.array(im,np.float32)[...,None]/255
def lege(bild,farbe,al,cx,cy,s,staerke=1):
    d=farbe.shape[0];M=np.float32([[s,0,cx-d*s/2],[0,s,cy-d*s/2]]);H,W=bild.shape[:2]
    f=cv2.warpAffine(farbe,M,(W,H),flags=cv2.INTER_LINEAR);a=cv2.warpAffine(al,M,(W,H),flags=cv2.INTER_LINEAR)[...,None]*staerke
    return bild*(1-a)+f*a
def karte(art,n,W,H,bps):
    d=int(H*(.62 if art=='siegel' else .5));farbe,al=siegelbild(d);rng=np.random.default_rng(5)
    y,x=np.mgrid[0:H,0:W];glut=np.exp(-(((x-W/2)/(W*.3))**2+((y-H*.45)/(H*.5))**2))[...,None].astype(np.float32)
    titel=zeile(W,H,'IMPERIUM DER EPOCHEN',int(H*.092),int(H*(.82 if art=='siegel' else .69)))
    for i in range(n):
        t=i/bps;b=glut*np.array([10,18,32],np.float32)
        if art=='siegel':   # Schlag nach 0,35 s: Muenze faellt herab, blitzt, Schrift erscheint
            T=.35;k=min(1,t/T);s=1.55-.55*k*k;b=lege(b,farbe,al,W/2,H*.43,s,min(1,k*1.4))
            if t>=T: b+=glut*np.array([60,130,220],np.float32)*math.exp(-(t-T)*7)
            b=b*(1-titel*min(1,max(0,(t-.6)/.4)))+titel*min(1,max(0,(t-.6)/.4))*np.array([190,218,240],np.float32)
            b*=min(1,max(0,(n-1-i)/(bps*.2)))
        else:
            e=min(1,t/.5);b=lege(b,farbe,al,W/2,H*.39,1.04-.04*e,e)
            a=min(1,max(0,(t-.25)/.6));b=b*(1-titel*a)+titel*a*np.array([190,218,240],np.float32)
            b*=min(1,max(0,(n-1-i)/(bps*.35)))
        # ein schmaler Glanz laeuft einmal ueber das Metall
        g=np.exp(-((x+y*.6-(W*.25+(t-.4)*W*.55))/(W*.03))**2)[...,None].astype(np.float32)
        b+=g*b*.45
        yield np.clip(b+rng.normal(0,1.5,(H,W,1)),0,255).astype(np.uint8)

# ---------- Montage ----------
def montage(ordner,ziel,breite=1280,bps=24):
    W=breite;H={1280:544,1920:816}.get(W,round(W*.425)//2*2)
    tmp=tempfile.mkdtemp();roh=os.path.join(tmp,'bild.mp4')
    deckel=int(23e6*8/sum(schnitt(x[0],x[3])[1] for x in LISTE))-200000   # Datei bleibt unter 25 MB
    enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(bps),'-i','-',
        '-c:v','libx264','-preset','slow','-crf','21','-maxrate',str(deckel),'-bufsize',str(2*deckel),'-pix_fmt','yuv420p',roh],stdin=subprocess.PIPE)
    zeiten={};t=0
    for name,kam,t0,dauer,_,S in LISTE:
        ein,dauer,zoom,cx,cy=schnitt(name,dauer);n=round(dauer*bps);ab=round(ein*bps);zeiten[name]=(t,t+n/bps);t+=n/bps
        if kam is None:
            for b in karte(name,n,W,H,bps): enc.stdin.write(b.tobytes())
            continue
        q=os.path.join(ordner,name)
        L=sorted(glob.glob(os.path.join(q,'*.jpg')))
        if len(L)<ab+n: print('WARNUNG',name,len(L),'von',ab+n,'Bildern')
        if not L: L=[None]
        if S and L[0]:
            aus=os.path.join(tmp,name)
            subprocess.run([sys.executable,os.path.join(HIER,'unschaerfe.py'),q,f'bild_f_{name}_%04d.jpg',aus,str(S),str(W)],check=True)
            L=sorted(glob.glob(os.path.join(aus,'*.jpg')))
        for i in range(n):
            f=cv2.imread(L[min(ab+i,len(L)-1)]) if L[0] else np.zeros((H,W,3),np.uint8)
            if zoom>1:   # ruhiger Ausschnitt ohne Rundung auf ganze Bildpunkte
                hh,ww=f.shape[:2];ox=min(max(cx*ww-ww/zoom/2,0),ww-ww/zoom);oy=min(max(cy*hh-hh/zoom/2,0),hh-hh/zoom)
                f=cv2.warpAffine(f,np.float32([[zoom,0,-ox*zoom],[0,zoom,-oy*zoom]]),(ww,hh),flags=cv2.INTER_CUBIC)
            h,w=f.shape[:2]
            if w!=W: f=cv2.resize(f,(W,round(h*W/w)),interpolation=cv2.INTER_LANCZOS4);h=f.shape[0]
            if h<H: f=cv2.copyMakeBorder(f,(H-h)//2,H-h-(H-h)//2,0,0,cv2.BORDER_CONSTANT)
            elif h>H: f=f[(h-H)//2:(h-H)//2+H]
            if name=='finale': f=(f*min(1,(n-1-i)/(bps*.5))).astype(np.uint8)
            enc.stdin.write(f.tobytes())
    enc.stdin.close();enc.wait()
    ton(zeiten,t,roh,ziel,tmp);shutil.rmtree(tmp,ignore_errors=True)
    for k,v in zeiten.items(): print(f'{v[0]:6.2f} {v[1]:6.2f} {k}')

def ton(z,ENDE,roh,ziel,tmp):
    E=[]
    def T(d,start,dauer,db=0,ein=.03,aus=.3):
        if os.path.exists(os.path.join(TON,d+'.mp3')): E.append((d,max(0,start),min(dauer,ENDE-max(0,start)),db,ein,aus))
        else: print('Ton fehlt',d)
    a=lambda n:z[n][0]
    T('s_gong_1',.33,2.4,-3,.01,1.2);T('s_trommel_krieg_1',.33,1.6,-6,.01,.6)
    T('s_wind_1',a('aufmarsch')-.4,6,-10,.6,1);T('s_marsch_1',a('aufmarsch'),3.2,-5,.3,.4);T('s_marsch_2',a('anmarsch'),3.2,-4,.2,.2);T('s_horn_1',a('aufmarsch')+.2,3,-9)
    T('m_aufmarsch_rom_b',a('aufmarsch')-.3,a('stoss_antike')-a('aufmarsch')+1.75,-7,.8,.25);T('s_kriegsgeschrei_1',a('anmarsch')+1.6,2.4,-6,.2,.5)
    h=a('stoss_antike')+1.45   # Einsaetze an den gedrehten Bildern abgelesen
    T('s_aufprall_linie_1',h-.08,2.6,1);T('s_schild_1',h,1.2,-3);T('s_schildstoss_1',h+.3,1.2,-4)
    T('m_kampf_1_a',h,a('feuerpfeile')-h+.3,-6,.05,.5);T('s_kampflaerm_nah_1',h+.3,a('stoss_ritter')-h,-8,.3,.4)
    r=a('stoss_ritter');T('s_huf_donner_2',r-.2,1.4,-2,.1,.3);T('s_reiter_aufprall_1',r+1.2,2.2,1);T('s_speer_1',r+1.26,1.2,-5);T('s_wiehern_1',r+1.5,1.3,-9)
    p=a('stoss_neuzeit');T('s_sturm_1',p-.1,1.5,-7);T('s_aufprall_linie_2',p+1.3,1.6,0);T('s_speer_3',p+1.4,1.2,-5);T('s_kampflaerm_nah_3',p+1.45,1.5,-8)
    n=a('stoss_napoleon')
    for k in range(7): T(f's_muskete_{k%5+1}',n+.5+k*.035,1.6,-6)
    T('s_aufprall_linie_3',n+1.4,1.6,1);T('s_kampflaerm_nah_2',n+1.5,1.4,-8)
    f=a('feuerpfeile')
    for k in range(4): T(f's_pfeil_{k+1}',f+.05+k*.13,1.5,-4)
    T('s_feuer_1',f+.4,3,-7,.3,.6);T('m_hoehepunkt_2_a',f-.2,a('finale')-f+.3,-6,.5,.08)
    s=a('salve')
    for k in range(10): T(f's_muskete_{k%5+1}',s+.4+k*.04,1.8,-5)
    T('s_kanone_1',s+.35,2,0);T('s_kanone_2',s+1.35,.9,-4,.01,.1)
    fi=a('finale');T('s_wind_2',fi,5,-6,.5,.8);T('s_feuer_1',fi+.2,4.8,-13,.5,.8);T('s_glocke_1',fi+1,3.5,-9);T('m_ruhe_2_a',fi+.4,a('logo')-fi-.4,-12,1.2,.4)
    l=a('logo');T('s_gong_1',l+.05,ENDE-l,0,.01,1.2);T('s_trommel_krieg_1',l+.05,2,-4,.01,.8);T('m_sieg_1_a',l,ENDE-l,-8,.2,1.2)
    args=['ffmpeg','-loglevel','error','-y'];fil=[];aus=[]
    for i,(d,st,dur,db,ein,au) in enumerate(E):
        args+=['-i',os.path.join(TON,d+'.mp3')]
        fil.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={ein},afade=t=out:st={max(0,dur-au):.3f}:d={au},volume={db}dB,adelay={int(st*1000)}:all=1[a{i}]');aus.append(f'[a{i}]')
    mix=';'.join(fil)+';'+''.join(aus)+f'amix=inputs={len(E)}:normalize=0:dropout_transition=0,apad=whole_dur={ENDE},atrim=0:{ENDE}'
    wav=os.path.join(tmp,'mix.wav')
    subprocess.run(args+['-filter_complex',mix+'[m]','-map','[m]','-c:a','pcm_f32le',wav],check=True)
    m=subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','loudnorm=I=-15:TP=-1:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
    j=json.loads(m[m.rindex('{'):m.rindex('}')+1])
    ln=f"loudnorm=I=-15:TP=-1:LRA=14:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',roh,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-af',ln,'-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',ziel],check=True)

if __name__=='__main__':
    m=sys.argv[1];o=sys.argv[2].rstrip('/');a=sys.argv[3:]
    if m=='dreh': dreh(o,*(int(x) for x in a[:3]),**({'nur':a[3].split(',')} if len(a)>3 else {}))
    elif m=='montage': montage(o,a[0],*(int(x) for x in a[1:3]))
    elif m=='alles':
        ziel=a[0];b,p,f=(int(x) for x in a[1:4]) if len(a)>3 else (1920,8,30)
        for versuch in range(2):   # fehlende Bilder (Zeitgrenze, Ausfall) einmal nachdrehen
            fehlt=dreh(o,b,p,f)
            if not fehlt: break
        if fehlt: raise SystemExit('Bilder fehlen: '+', '.join(fehlt)+' - denselben Befehl noch einmal starten')
        montage(o,ziel,b,f)
    elif m=='karte': # nur Siegel/Abschluss ansehen
        for art in('siegel','logo'):
            L=list(karte(art,48,1280,544,24));cv2.imwrite(f'{o}/{art}.jpg',np.vstack([L[6],L[20],L[40]]))
