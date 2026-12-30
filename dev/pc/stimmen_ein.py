"""Neue Sprecher (Tontaube) in die Pakete audio/x_*.json: python3 stimmen_ein.py <ordner mit mp3>. Lautheit je Satz -18 LUFS, 24 kHz mono 48 kb/s; Schreibweise der Pakete (mit oder ohne data:) bleibt."""
import sys,os,re,json,base64,subprocess
from concurrent.futures import ThreadPoolExecutor
Q=sys.argv[1];W=os.path.abspath(__file__+'/../../..');S=json.load(open(W+'/dev/pc/nacht3/stimme.json',encoding='utf-8'));ERS={'rat_marschall_nein_01':'neu_rat_marschall_nein_01_v1'}
def ff(*a): return subprocess.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True).stderr
def dauer(p): h,m,s=re.search(r'Duration: ([\d:.]+)',ff('-i',p)).group(1).split(':');return int(h)*3600+int(m)*60+float(s)
def eins(x):
    i=x['id'];q=f"{Q}/{ERS.get(i,i)}.mp3";z=f'/tmp/_st_{i}.mp3';r=re.findall(r'I:\s+(-[\d.]+) LUFS',ff('-i',q,'-af','apad=whole_dur=1,ebur128','-f','null','-'));l=float(r[-1])
    ff('-i',q,'-af',f'volume={max(-12,min(12,-18-l)):.2f}dB,alimiter=limit=0.89:level=false','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','48k','-write_xing','1',z)
    return i,x['paket'],base64.b64encode(open(z,'rb').read()).decode(),dauer(z),l
E={}
with ThreadPoolExecutor(8) as P:
    for i,p,b,d,l in P.map(eins,S): E.setdefault(p,{})[i]=(b,d,l)
v=[]
for p,D in E.items():
    f=f'{W}/audio/{p}.json';A=json.load(open(f))
    for i,(b,d,l) in D.items():
        o=A[i];open('/tmp/_o.mp3','wb').write(base64.b64decode(o.split(',')[-1]));v.append((d/max(.1,dauer('/tmp/_o.mp3')),i,round(d,1),l));A[i]=('data:audio/mpeg;base64,' if o.startswith('data:') else '')+b
    a=os.path.getsize(f);json.dump(A,open(f,'w'),separators=(',',':'));print(p,len(D),a,'->',os.path.getsize(f))
v.sort();print('kuerzer',v[:6]);print('laenger',v[-6:]);print('Median neu/alt',round(v[len(v)//2][0],2),'leiseste',sorted(x[3] for x in v)[:3])
