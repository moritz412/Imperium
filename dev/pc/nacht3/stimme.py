"""Alle Sprechzeilen mit TontaubeV1.1-int4 (Community-Lizenz, nicht kommerziell). Richtet beim ersten Lauf nacht3/tontaube_venv ein, startet den Dienst auf 127.0.0.1:8097,
   spricht jede Zeile, hoert sie mit Whisper gegen und wiederholt schlechte Zeilen mit anderer Saat. stimme.json: [{id,paket,rolle,text,alarm}]. Argument probe: nur eine Auswahl. -> <job>/mp3/<id>.mp3 + <job>/guete.json"""
import os,sys,json,time,base64,subprocess,urllib.request,re,difflib,io,wave,atexit
B=os.environ["IMP_BASE"];J=os.environ["IMP_JOB"];H=os.path.dirname(os.path.abspath(__file__));V=os.path.join(H,"tontaube_venv");PY=os.path.join(V,"Scripts","python.exe");UV=os.path.join(B,"tools","uv.exe");E=dict(os.environ,UV_CACHE_DIR=os.path.join(B,".uv-cache"),UV_PYTHON_INSTALL_DIR=os.path.join(B,".python"),HF_HOME=os.path.join(B,"hf"),TTS_BACKEND="lite",TTS_HOST="127.0.0.1",TTS_PORT="8097",UV_LINK_MODE="copy")
def sh(*a):
    r=subprocess.run(a,env=E,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding="utf-8",errors="replace");print(" ".join(a[1:6]),"->",r.returncode,r.stdout[-1500:],flush=True);return r.returncode
if not os.path.exists(os.path.join(V,"ok.txt")):
    if not os.path.exists(PY): sh(UV,"venv","--python","3.12",V)
    a=sh(UV,"pip","install","--python",PY,"torch==2.9.1","torchaudio==2.9.1","--index-url","https://download.pytorch.org/whl/cu128");b=sh(UV,"pip","install","--python",PY,"tontaube")
    if a or b: sys.exit("Einrichtung gescheitert")
    open(os.path.join(V,"ok.txt"),"w").write("ok")
if not os.path.exists(os.path.join(V,"ok2.txt")):   # Windows: die als "linux" markierten Pakete von Hand
    if sh(UV,"pip","install","--python",PY,"dualcodec==0.4.2","librosa>=0.10.2,<1.1","rotary-embedding-torch==0.8.3","scipy>=1.10,<2","transformers>=4.56,<5","safetensors","hf_xet","torch==2.9.1+cu128","torchaudio==2.9.1+cu128","--extra-index-url","https://download.pytorch.org/whl/cu128","--index-strategy","unsafe-best-match"): sys.exit("Zusatzpakete gescheitert")
    open(os.path.join(V,"ok2.txt"),"w").write("ok")
if not os.path.exists(os.path.join(V,"ok3.txt")):   # Triton fuer Windows (Kerne der 4-Bit-Fassung)
    if sh(UV,"pip","install","--python",PY,"triton-windows==3.5.1.post24") and sh(UV,"pip","install","--python",PY,"triton-windows"): sys.exit("Triton gescheitert")
    open(os.path.join(V,"ok3.txt"),"w").write("ok")
LOG=open(os.path.join(J,"dienst.log"),"a",encoding="utf-8");D=subprocess.Popen([PY,"-u","-c","from pydub import AudioSegment as A;o=A.from_file;A.from_file=staticmethod(lambda f,format=None,**k:o(f,format or 'wav',**k));from tontaube.cli import main;main(['serve','--host','127.0.0.1','--port','8097'])"],env=E,cwd=J,stdout=LOG,stderr=subprocess.STDOUT);atexit.register(D.kill)
def ruf(p,d=None,t=600):
    q=urllib.request.Request("http://127.0.0.1:8097"+p,data=json.dumps(d).encode() if d is not None else None,headers={"content-type":"application/json"});return json.load(urllib.request.urlopen(q,timeout=t))
for k in range(360):
    if D.poll() is not None: sys.exit("Dienst beendet, siehe dienst.log")
    try: print("Regler",json.dumps(ruf("/controls",t=5))[:600],flush=True);break
    except Exception: time.sleep(5)
else: sys.exit("Dienst antwortet nicht")
import numpy as np,lameenc
from faster_whisper import WhisperModel
W=WhisperModel("medium",device="cpu",compute_type="int8",download_root=os.path.join(B,"hf","hub"))
O=os.path.join(J,"mp3");os.makedirs(O,exist_ok=True);G={};gp=os.path.join(J,"guete.json")
if os.path.exists(gp): G=json.load(open(gp,encoding="utf-8"))
L=json.load(open(os.path.join(H,next((q for q in sys.argv[1:] if q.endswith(".json")),"stimme.json")),encoding="utf-8"));probe="probe" in sys.argv
if probe:
    R={}
    for x in sorted(L,key=lambda x:-x.get("alarm",0)): R.setdefault(x["rolle"],[]).append(x)
    L=[x for r in R.values() for x in r[:4]]
REF={r:base64.b64encode(open(os.path.join(H,"stimmref",r+".wav"),"rb").read()).decode() for r in {x["rolle"] for x in L}}
ART={"erzaehler":dict(rate=1,pause=2,pitch_range=4),"kanzler":dict(rate=2,pause=1,pitch_range=4),"marschall":dict(rate=2,pause=1,pitch_range=4),"statthalter":dict(rate=2,pause=1,pitch_range=4),"diplomat":dict(rate=2,pause=1,pitch_range=4),"gelehrter":dict(rate=1,pause=2,pitch_range=4)}
norm=lambda t:re.sub(r"[^a-zäöüß ]","",t.lower().replace("-"," ")).split()
def hoeren(x,sr):
    y=np.interp(np.arange(int(len(x)*16000/sr))*sr/16000,np.arange(len(x)),x).astype(np.float32);s,_=W.transcribe(y,language="de",beam_size=1,condition_on_previous_text=False);return " ".join(a.text for a in s)
def sprechen(x,v):
    c=dict(ART[x["rolle"]]);
    if x.get("alarm"): c.update(rate=2,pause=1,pitch_range=5)
    d=dict(text=x["text"],language="german",tag="conversational" if x.get("alarm") else "audiobook",voice_audio_b64=REF[x["rolle"]],controls=c,format="wav",temperature=[.7,.6,.8,.5][v%4])
    a=ruf("/predict",d);w=wave.open(io.BytesIO(base64.b64decode(a["audio_b64"])));y=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;return y.reshape(-1,w.getnchannels()).mean(1),w.getframerate()
def ablegen(x,sr,p):
    i=np.where(np.abs(x)>.006)[0];x=x[max(0,i[0]-int(.16*sr)):i[-1]+int(.22*sr)] if len(i) else x;x=x*min(.95/(np.abs(x).max()+1e-9),.085/(np.sqrt((x**2).mean())+1e-9))
    e=lameenc.Encoder();e.set_bit_rate(64);e.set_in_sample_rate(sr);e.set_channels(1);e.set_quality(2);open(p,"wb").write(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush());return round(len(x)/sr,2)
t0=time.time();neu=0
for n,x in enumerate(L,1):
    if x["id"] in G and os.path.exists(os.path.join(O,x["id"]+".mp3")): continue
    best=None
    for v in range(4):
        try: y,sr=sprechen(x,v);h=hoeren(y,sr)
        except Exception as e:
            txt=e.read().decode()[:300] if hasattr(e,"read") else repr(e)[:300];print("FEHLER",x["id"],txt,flush=True);time.sleep(3)
            if D.poll() is not None: sys.exit("Dienst abgestuerzt")
            continue
        q=difflib.SequenceMatcher(None,autojunk=False,a="".join(norm(x["text"])),b="".join(norm(h))).ratio();tempo=len(x["text"])/max(.3,len(y)/sr);s=q-(.06 if not 9<tempo<21 else 0)
        if best is None or s>best[0]: best=(s,y,sr,h,v,q,tempo)
        if s>.955: break
    if best: d=ablegen(best[1],best[2],os.path.join(O,x["id"]+".mp3"));G[x["id"]]=dict(q=round(best[5],3),v=best[4],s=d,tempo=round(best[6],1),gehoert=best[3].strip()[:2000]);neu+=1
    if n%5==0 or probe: json.dump(G,open(gp,"w",encoding="utf-8"),ensure_ascii=False);print(f"{n}/{len(L)} {x['id']} {G.get(x['id'],{}).get('q')} {(time.time()-t0)/max(1,neu):.1f} s je Zeile",flush=True)
json.dump(G,open(gp,"w",encoding="utf-8"),ensure_ascii=False);print("STIMMEN FERTIG",len(G),"schlecht:",[k for k,g in G.items() if g["q"]<.9][:60],flush=True)
