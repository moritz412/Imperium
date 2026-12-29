"""Nachtlauf-Weiche: tts.json = {"lauf":["musik/venv","nacht3/klang.py",…]} startet ein beliebiges Skript mit dem genannten Python. Protokoll <job>/lauf.log"""
import os,sys,json,subprocess,datetime
def los(J,B,D):
    v,s,*a=D["lauf"];py=os.path.join(B,*v.split("/"),"Scripts","python.exe");log=open(os.path.join(J,"lauf.log"),"a",encoding="utf-8",buffering=1)
    if os.name=="nt":
        import ctypes;ctypes.windll.kernel32.SetThreadExecutionState(0x80000000|0x00000001)
    log.write(f"--- {datetime.datetime.now():%d.%m. %H:%M:%S} {s} {a}\n");e=dict(os.environ,PYTHONIOENCODING="utf-8",PYTHONUTF8="1",IMP_BASE=B,IMP_JOB=J)
    p=subprocess.Popen([py,"-u",os.path.join(B,*s.split("/")),*a],cwd=J,env=e,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding="utf-8",errors="replace")
    for z in p.stdout: print(z,end="",flush=True);log.write(f"{datetime.datetime.now():%H:%M:%S} {z}")
    r=p.wait();log.write(f"--- Ende {r} {datetime.datetime.now():%d.%m. %H:%M:%S}\n")
