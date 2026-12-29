"""Geraeusche mit AudioGen-medium (CC-BY-NC). klang.json: [id, Prompt, Sekunden, Anzahl]. -> <job>/klang/<id>_<n>.wav (16 kHz) + klang.json mit Messwerten; am Ende klang.zip (MP3 128)"""
import os,sys,json,time,zlib,zipfile;B=os.environ["IMP_BASE"];J=os.environ["IMP_JOB"];os.environ["HF_HOME"]=os.path.join(B,"musik","hf")
import numpy as np,torch,lameenc
from audiocraft.models import AudioGen
O=os.path.join(J,"klang");os.makedirs(O,exist_ok=True);L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"klang.json"),encoding="utf-8"));M=AudioGen.get_pretrained("facebook/audiogen-medium");W={}
def mp3(x,p):
    e=lameenc.Encoder();e.set_bit_rate(128);e.set_in_sample_rate(16000);e.set_channels(1);e.set_quality(2);open(p,"wb").write(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush())
for i,pr,s,n in L:
    try:
        if os.path.exists(os.path.join(O,f"{i}_{n}.mp3")): continue
        t=time.time();k=0
        while k<n:
            m=min(4,n-k);torch.manual_seed(zlib.crc32(f"{i}{k}".encode()));M.set_generation_params(duration=s,top_k=250,cfg_coef=3.5 if s<=4 else 3.0);w=M.generate([pr]*m).float().cpu().numpy()[:,0]
            for x in w:
                k+=1;x=x-x.mean();x=x*(.89/(np.abs(x).max()+1e-9));mp3(x,os.path.join(O,f"{i}_{k}.mp3"));a=np.abs(x);W[f"{i}_{k}"]=dict(rms=round(float(np.sqrt((x**2).mean())),3),spitze=round(float(a.argmax()/16000),2),still=round(float((a<.01).mean()),2))
        print(f"{i}: {n} in {time.time()-t:.0f} s",flush=True);json.dump(W,open(os.path.join(J,"klang_mess.json"),"w"))
    except Exception as e: print("FEHLER",i,e,flush=True);torch.cuda.empty_cache()
with zipfile.ZipFile(os.path.join(J,"klang.zip"),"w") as z:
    for f in sorted(os.listdir(O)): z.write(os.path.join(O,f),f)
    z.write(os.path.join(J,"klang_mess.json"),"klang_mess.json")
print("KLANG FERTIG",flush=True)
