"""Kartenmusik mit gemeinsamem Thema: erste 30 s aus MusicGen-stereo-melody (Thema als Vorgabe thema_<n>.wav), Fortsetzung mit MusicGen-medium. musik.json: [id, thema, Prompt, Varianten]. -> <job>/musik/<id>_<v>.mp3"""
import os,sys,json,time,zlib,subprocess;B=os.environ["IMP_BASE"];J=os.environ["IMP_JOB"];H=os.path.dirname(os.path.abspath(__file__));os.environ["HF_HOME"]=os.path.join(B,"musik","hf")
try: import torchaudio
except Exception:
    print("torchaudio wird nachinstalliert",flush=True);r=subprocess.run([os.path.join(B,"tools","uv.exe"),"pip","install","--python",sys.executable,"torchaudio==2.7.1","soundfile","--index-url","https://download.pytorch.org/whl/cu128","--extra-index-url","https://pypi.org/simple"],env=dict(os.environ,UV_CACHE_DIR=os.path.join(B,".uv-cache")),capture_output=True,text=True);print(r.stdout[-600:],r.stderr[-1200:],flush=True)
import numpy as np,torch,lameenc,wave
from transformers import AutoProcessor,MusicgenMelodyForConditionalGeneration,MusicgenForConditionalGeneration
O=os.path.join(J,"musik");T=os.path.join(J,"teil");os.makedirs(O,exist_ok=True);os.makedirs(T,exist_ok=True);SR=32000;L=json.load(open(os.path.join(H,"musik2.json"),encoding="utf-8"));A=[(i,th,p,v) for i,th,p,n in L for v in range(1,n+1)]
def wav(p):
    w=wave.open(p);x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;return x.reshape(-1,w.getnchannels()).mean(1),w.getframerate()
def still(x,sr=SR):   # laengste leise Stelle in Sekunden (Fassung 1 hatte Loecher bis 27 s)
    n=sr//10;e=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1));g=max(.006,np.median(e)*.10);b=c=0
    for q in e: c=c+1 if q<g else 0;b=max(b,c)
    return b/10
def saat(s): torch.manual_seed(zlib.crc32(s.encode()))
offen=[a for a in A if not os.path.exists(os.path.join(O,f"{a[0]}_{a[3]}.mp3"))];print(len(offen),"Stuecke offen",flush=True)
erst=[a for a in offen if not os.path.exists(os.path.join(T,f"{a[0]}_{a[3]}.npy"))]
if erst:
    n="facebook/musicgen-stereo-melody";pr=AutoProcessor.from_pretrained(n);m=MusicgenMelodyForConditionalGeneration.from_pretrained(n,torch_dtype=torch.float16).to("cuda")
    for i,th,p,v in erst:
        try:
            t=time.time();saat(f"{i}{v}");x,r=wav(os.path.join(H,f"thema_{th}.wav"))
            if r!=SR: x=np.interp(np.arange(int(len(x)*SR/r))*r/SR,np.arange(len(x)),x).astype(np.float32)
            q=pr(audio=x,sampling_rate=SR,text=[p],padding=True,return_tensors="pt");q={k:(w.to("cuda",dtype=torch.float16) if w.dtype.is_floating_point else w.to("cuda")) for k,w in q.items()}
            for w_ in range(4):
                saat(f"{i}{v}n{w_}")
                with torch.no_grad(): a=m.generate(**q,do_sample=True,guidance_scale=3.0,max_new_tokens=1500)
                if still(a[0].float().cpu().numpy().mean(0))<1.3: break
            np.save(os.path.join(T,f"{i}_{v}.npy"),a[0].float().cpu().numpy());print(f"Thema {i}_{v} {time.time()-t:.0f} s",flush=True)
        except Exception as e: print("FEHLER",i,v,repr(e)[:400],flush=True);torch.cuda.empty_cache()
    del m;torch.cuda.empty_cache()
n="facebook/musicgen-medium";pr=AutoProcessor.from_pretrained(n);m=MusicgenForConditionalGeneration.from_pretrained(n,torch_dtype=torch.float16).to("cuda")
def weiter(x,p,s):
    v=x[-10*SR:];q=pr(audio=v,sampling_rate=SR,text=[p],padding=True,return_tensors="pt");q={k:(w.to("cuda",dtype=torch.float16) if w.dtype.is_floating_point else w.to("cuda")) for k,w in q.items()}
    with torch.no_grad(): a=m.generate(**q,do_sample=True,guidance_scale=3.0,max_new_tokens=1000)[0,0].float().cpu().numpy()
    f=SR//2;neu=a[len(v)-f:];k=np.linspace(0,1,f);return np.concatenate([x[:-f],x[-f:]*(1-k)+neu[:f]*k,neu[f:]])
for i,th,p,v in offen:
    try:
        f=os.path.join(T,f"{i}_{v}.npy")
        if not os.path.exists(f): continue
        t=time.time();x=np.load(f).mean(0).astype(np.float32);saat(f"w{i}{v}")
        for k_ in range(4):
            best=None
            for w_ in range(4):
                saat(f"w{i}{v}{k_}{w_}");y=weiter(x,p,20).astype(np.float32);h=still(y[-21*SR:])
                if best is None or h<best[0]: best=(h,y)
                if h<1.3: break
            x=best[1];print("  Teil",k_,"leise",best[0],flush=True)
        x-=x.mean();x*=.10/(np.sqrt((x**2).mean())+1e-9);x*=min(1,.95/np.abs(x).max());a,e=int(1.2*SR),int(5*SR);x[:a]*=np.linspace(0,1,a);x[-e:]*=np.linspace(1,0,e)**1.5
        c=lameenc.Encoder();c.set_bit_rate(112);c.set_in_sample_rate(SR);c.set_channels(1);c.set_quality(2);open(os.path.join(O,f"{i}_{v}.mp3"),"wb").write(c.encode((x*32767).astype(np.int16).tobytes())+c.flush());print(f"{i}_{v} {len(x)/SR:.0f} s Musik in {time.time()-t:.0f} s",flush=True)
    except Exception as e: print("FEHLER",i,v,repr(e)[:400],flush=True);torch.cuda.empty_cache()
print("MUSIK FERTIG",flush=True)
