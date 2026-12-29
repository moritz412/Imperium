"""Rohschnitt 60 s: Standbilder mit langsamer Fahrt, Aufprall-Einstellungen als Bewegung, Texttafeln, Ton aus dev/proto/ton.
Aufruf: python3 animatic.py <standbild-ordner> <clip-ordner mit unterordnern antike/ritter/napoleon> <ziel.mp4>"""
import sys,os,glob,subprocess,json,re,tempfile
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
BILD,CLIPS,ZIEL=sys.argv[1:4]
TON=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','proto','ton')
W,H,FPS=1920,804,24
# Titelschrift des Spiels (Marcellus, OFL; liegt nicht im Repo), sonst Ersatz
SCHRIFT=next(f for f in (os.environ.get('SCHRIFT',''),'/tmp/trailer5/schrift/Marcellus-Regular.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf') if f and os.path.exists(f))
def clip(n): return sorted(glob.glob(os.path.join(CLIPS,n,'*.jpg')))
def still(n): return os.path.join(BILD,'bild_'+n+'.jpg')
def text(zeilen,groesse=50,y=None):
    zeilen=[z.upper() for z in zeilen]   # alle Tafeln wie der Titel
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    f=ImageFont.truetype(SCHRIFT,groesse);hz=int(groesse*1.7)
    y0=(H-hz*len(zeilen))//2 if y is None else y
    for k,z in enumerate(zeilen):
        sp=groesse*.14;b=sum(d.textlength(c,font=f)+sp for c in z)-sp;x=(W-b)/2
        for c in z: d.text((x,y0+k*hz),c,font=f,fill=235);x+=d.textlength(c,font=f)+sp
    return np.array(im,np.float32)[...,None]/255
# (Art, Sekunden, Quelle, Fahrt (zoom von, zu, x von, zu, y von, zu), Schrift im Bild)
S=[('bild',3.6,'stadt_1',(1.00,1.07,0,0,0,-.3),None),
   ('bild',3.2,'waechter_0',(1.08,1.00,-.3,.2,0,0),None),
   ('tafel',2.2,['Sie kamen wegen dieser Stadt.'],None,None),
   ('bild',2.6,'antike_vor_0',(1.02,1.10,0,0,0,0),None),
   ('bild',2.8,'antike_vor_2',(1.10,1.02,.3,-.2,0,0),None),
   ('clip',3.5,'antike',None,None),
   ('bild',2.2,'flanke_0',(1.00,1.09,0,0,0,.2),None),
   ('tafel',1.6,['Erst mit Schwertern.'],None,None),
   ('clip',2.5,'ritter',None,None),
   ('bild',2.8,'feuerpfeile_0',(1.01,1.08,-.2,.2,0,0),None),
   ('bild',2.4,'tor_0',(1.00,1.12,0,0,.1,0),None),
   ('tafel',1.5,['Dann mit Feuer.'],None,None),
   ('bild',2.4,'kanonen_1',(1.08,1.01,.4,-.2,0,0),None),
   ('bild',2.2,'kanonen_2',(1.01,1.08,-.3,0,0,0),None),
   ('tafel',1.5,['Dann mit Kanonen.'],None,None),
   ('bild',2.6,'salve_1',(1.02,1.09,-.2,.3,0,0),None),
   ('clip',3.5,'napoleon',None,None),
   ('schnell',.7,('antike',30),None,None),('schnell',.6,('ritter',30),None,None),('schnell',.5,('napoleon',26),None,None),
   ('schnell',.4,('antike',44),None,None),('schnell',.35,('ritter',44),None,None),
   ('bild',4.6,'stille_0',(1.00,1.08,0,0,.1,-.2),None),
   ('tafel',1.8,['Sie steht noch.'],None,None),
   ('bild',3.6,'heer_1',(1.10,1.00,0,0,.3,0),None),
   ('tafel',2.4,['Und jetzt gehört sie dir.'],None,None),
   ('tafel',4.8,['IMPERIUM DER EPOCHEN'],None,None)]
ENDE=59.0
ges=sum(s[1] for s in S)
TITEL=['IMPERIUM DER EPOCHEN']
fest=sum(s[1] for s in S if s[0] in('clip','schnell') or s[2]==TITEL);dehn=(ENDE-fest)/(ges-fest)   # Clips und Titel behalten ihre Laenge
zeiten={};t=0;plan=[]
for art,d,q,fahrt,schrift in S:
    d=d if art in('clip','schnell') or q==TITEL else d*dehn
    plan.append((art,round(t*FPS),round((t+d)*FPS),q,fahrt,schrift))
    zeiten.setdefault(q if art in('bild','clip') else (q[0] if art=='tafel' else 'schnell'),(t,t+d));t+=d
rng=np.random.default_rng(3)
tmp=tempfile.mkdtemp();roh=os.path.join(tmp,'bild.mp4')
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
    '-c:v','libx264','-preset','slow','-crf','23','-maxrate','3500k','-bufsize','7000k','-pix_fmt','yuv420p',roh],stdin=subprocess.PIPE)
for art,a,b,q,fahrt,schrift in plan:
    n=b-a
    if art=='bild':
        im=cv2.imread(still(q));
        if im is None: raise SystemExit('fehlt '+still(q))
        h,w=im.shape[:2];s0=W/w
    if art in('clip','schnell'):
        L=clip(q if art=='clip' else q[0])
    tx=text(q,64 if q==['IMPERIUM DER EPOCHEN'] else 46) if art=='tafel' else None
    ty=text(schrift,44,H-150) if schrift else None
    if q==['IMPERIUM DER EPOCHEN']: tx=np.maximum(tx,text(['Gedreht mit den Modellen des Spiels.'],22,H-110)*.6)
    for i in range(n):
        k=i/max(1,n-1);e=k*k*(3-2*k)*.35+k*.65
        if art=='bild':
            z0,z1,x0,x1,y0,y1=fahrt;z=z0+(z1-z0)*e;x=x0+(x1-x0)*e;y=y0+(y1-y0)*e
            sc=s0*z;ox=(w*sc-W)*(.5+x*.5);oy=(h*sc-H)*(.5+y*.5)
            M=np.float32([[sc,0,-ox],[0,sc,-oy]]);f=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        elif art=='tafel':
            f=np.zeros((H,W,3),np.float32)+tx*np.array([205,222,235],np.float32)*min(1,i/8,(n-1-i)/(14 if q==TITEL else 8))
        else:
            j=i if art=='clip' else q[1]+i
            f=cv2.imread(L[min(j,len(L)-1)]).astype(np.float32)
            if f.shape[1]!=W: f=cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4)
        if ty is not None:
            al=min(1,max(0,(i-20)/14),(n-1-i)/8);f=f*(1-al*.55*cv2.GaussianBlur(ty,(0,0),7)[...,None]*2).clip(.3,1);f=f*(1-ty*al)+ty*al*np.array([215,232,245],np.float32)
        if a==0 and i<18: f*=i/18
        if art=='bild': f+=rng.normal(0,1.6,(H,W,1)).astype(np.float32)
        enc.stdin.write(np.clip(f,0,255).astype(np.uint8).tobytes())
enc.stdin.close();enc.wait()
# ---------- Ton ----------
def z(k): return zeiten[k][0]
E=[]   # (datei, start, dauer, dB, ein, aus)
def ton(d,start,dauer,db=0,ein=.05,aus=.3): E.append((d,max(0,start),dauer,db,ein,aus))
ton('s_wind_1',0,z('antike_vor_0'),-8,1.5,1.5);ton('s_wiese_1',0,6,-14,1,1.5)
ton('s_horn_1',z('waechter_0')+.8,4,-10);ton('s_masse_fern_1',z('waechter_0'),6,-10,1.5,1);ton('s_marsch_1',z('Sie kamen wegen dieser Stadt.'),3,-12,.8,.5)
a=z('antike_vor_0');hit=z('antike')+.95
ton('m_aufmarsch_rom_b',a-1,hit-a+.6,-8,3,.25);ton('s_marsch_2',a,hit-a,-7,.5,.2);ton('s_kriegsgeschrei_1',z('antike_vor_2')+1,3,-6,.2,.6)
for k in range(10): ton(f's_schritt_nah_{k%6+1}',z('antike_vor_2')+.5+k*.28,.8,-10)
ton('s_aufprall_linie_1',hit-.08,3,1);ton('s_schild_1',hit,1.2,-3);ton('s_schildstoss_1',hit+.3,1.2,-4);ton('s_schild_dumpf_2',hit+.6,1.6,-2)
ton('m_kampf_1_a',hit,z('Erst mit Schwertern.')-hit+.3,-6,.05,.4);ton('s_kampflaerm_nah_1',hit+.8,z('Erst mit Schwertern.')-hit,-8,.4,.5)
ton('s_huf_donner_1',z('flanke_0')-.3,2.6,-3,.2,.5);ton('s_reiter_aufprall_2',z('flanke_0')+.9,2,-3);ton('s_wiehern_1',z('flanke_0')+1.2,1.5,-9)
r=z('ritter');rh=r+.95
ton('s_donner_1',z('Erst mit Schwertern.'),4,-6,.05,1);ton('s_regen_1',z('Erst mit Schwertern.'),z('feuerpfeile_0')-z('Erst mit Schwertern.'),-11,.6,.6)
ton('m_kampf_2_a',r,z('Dann mit Feuer.')-r+.3,-7,.1,.8);ton('s_huf_donner_2',r-.2,rh-r+.6,-2,.1,.3);ton('s_reiter_aufprall_1',rh-.06,2.6,1);ton('s_speer_1',rh,1.2,-5);ton('s_speer_3',rh+.4,1.2,-6);ton('s_wiehern_1',rh+.7,1.5,-8)
p=z('feuerpfeile_0')
for k in range(4): ton(f's_pfeil_{k+1}',p+.1+k*.12,1.5,-5)
ton('s_feuer_1',p+.8,4,-9,.3,1);ton('s_ramme_1',z('tor_0')-.9,1,-4);ton('s_tor_bruch_1',z('tor_0')-.05,3,1)
ka=z('kanonen_1')
ton('s_kanone_1',ka-.05,3,1);ton('s_kanone_2',ka+1.1,3,-3);ton('s_mauer_treffer_1',ka+1.7,2.5,-5);ton('s_kanone_3',z('kanonen_2')+.4,3,-4)
ton('m_kampf_3_a',ka+.5,z('salve_1')-ka,-7,.6,.5)
sa=z('salve_1');na=z('napoleon');nh=na+.95;sti=z('stille_0')
ton('m_hoehepunkt_2_a',sa-.4,sti-sa+.4,-5,1,.04)
for k in range(10): ton(f's_muskete_{k%5+1}',sa+.6+k*.035,1.8,-6)
ton('s_trommel_marsch_1',sa,na-sa,-10,.3,.3);ton('s_sturm_1',na-.2,2,-6);ton('s_aufprall_linie_3',nh-.08,2.4,1);ton('s_kampflaerm_nah_2',nh+.3,sti-nh-.3,-7,.2,.03)
t=zeiten['schnell'][0]
for k,d in enumerate([.7,.6,.5,.4,.35]): ton(f's_aufprall_linie_{k%4+1}',t,d,-1,.01,.03);t+=d
ton('s_wind_2',sti+.3,z('heer_1')-sti,-9,1.2,1);ton('s_feuer_1',sti+1,5,-18,1,1);ton('s_glocke_1',sti+2.2,4,-10);ton('m_ruhe_2_a',sti+3,z('heer_1')-sti-3,-16,2,1)
he=z('heer_1');ti=z('IMPERIUM DER EPOCHEN')
ton('m_sieg_1_a',he-.6,ti-he+.6,-6,1.5,.3);ton('s_masse_fern_2',he,ti-he,-10,1,.5);ton('s_trommel_krieg_1',he+1,ti-he-1,-9,.8,.3);ton('s_horn_3',he+1.6,3,-9)
ton('s_gong_1',ti,ENDE-ti,-1,.01,1.5);ton('s_trommel_krieg_1',ti,2,-4,.01,1)
args=['ffmpeg','-loglevel','error','-y'];fil=[];aus=[]
fehlt=[e[0] for e in E if not os.path.exists(os.path.join(TON,e[0]+'.mp3'))]
E=[e for e in E if e[0] not in fehlt]
for i,(d,st,dur,db,ein,au) in enumerate(E):
    args+=['-i',os.path.join(TON,d+'.mp3')]
    dur=min(dur,ENDE-st)
    fil.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={ein},afade=t=out:st={max(0,dur-au):.3f}:d={au},volume={db}dB,adelay={int(st*1000)}:all=1[a{i}]');aus.append(f'[a{i}]')
mix=';'.join(fil)+';'+''.join(aus)+f'amix=inputs={len(E)}:normalize=0:dropout_transition=0,apad=whole_dur={ENDE},atrim=0:{ENDE}'
wav=os.path.join(tmp,'mix.wav')
subprocess.run(args+['-filter_complex',mix+'[m]','-map','[m]','-c:a','pcm_f32le',wav],check=True)
# zweistufige Lautheit: -15 LUFS, Spitze -1 dBTP
m=subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','loudnorm=I=-15:TP=-1:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(m[m.rindex('{'):m.rindex('}')+1])
ln=f"loudnorm=I=-15:TP=-1:LRA=14:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}"
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',roh,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-af',ln,'-ar','48000','-c:a','aac','-b:a','192k','-shortest',ZIEL],check=True)
print('Tondateien',len(E),'fehlen',sorted(set(fehlt)))
for k,v in zeiten.items(): print(f'{v[0]:6.2f} {v[1]:6.2f} {k}')
