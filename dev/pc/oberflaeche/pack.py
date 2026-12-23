# Baut img/pk_fu.json (Einheiten) und img/pk_fb.json (Gebäude): freigestellt und je Epoche umgezeichnet
import json,glob,base64,io,re,sys,os
src=open('fig2.py').read();src=src[:src.rindex("for r in('sword'")];exec(src)
from PIL import Image
PAL['w']=((204,192,164),(46,40,38),.30);PAL['h']=((222,196,158),(66,40,30),.22)
D={}
for f in glob.glob('/home/claude/imperium/img/p*.json'):
    if 'pk_fu' in f or 'pk_fb' in f:continue
    D.update(json.load(open(f)))
OUT={}
def aus(n,rgb,m):
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(m,0,1)*255]).astype(np.uint8),'RGBA');bb=Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).point(lambda v:255 if v>40 else 0).getbbox();im=im.crop(bb);q=max(im.size);k=G/q;im=im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=74,method=6,alpha_quality=80);OUT[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
_m=mach
def bau(k,art,blau=False):
    Image.open(io.BytesIO(base64.b64decode(D[k].split(',')[-1]))).convert('RGB').save('a/_t.png')
    a={'w':'m','h':'s'}.get(art,art);alt=PAL[a]
    if a!=art:PAL[a]=PAL[art]
    try:_m('_t',a,'x_'+k,s=512,blau=blau)
    except Exception as e:print('FEHLT',k,e)
    PAL[a]=alt
E={'0':'f','1':'w','2':'m','3':'h','4':'s'}
def art(k):
    m=re.search(r'_e(\d)',k)
    if m:return E[m.group(1)]
    if k.startswith(('oa_','de_','av_','hb_','u_sowar','u_jaguar','u_inka','u_sp')):return 'h' if re.search('ashigaru|ming|landsk|grenad|sowar|jaguar|inka|tlax|bogen$|joseon|schild',k) else 'm'
    return 'f'
def paket(n,L,g):
    global G,OUT
    G=g;OUT={}
    for k in L:bau(k,art(k),blau=bool(re.match('u_e4_(sword|spear|cav|missile)',k)))
    json.dump(OUT,open(f'/home/claude/imperium/img/{n}.json','w'));print(n,len(OUT),os.path.getsize(f'/home/claude/imperium/img/{n}.json'))
    W=Image.new('RGB',(1600,150*((len(OUT)-1)//11+1)),(222,206,168))
    for i,(k,v) in enumerate(OUT.items()):
        q=Image.open(io.BytesIO(base64.b64decode(v.split(',')[-1]))).convert('RGBA');q.thumbnail((144,148));W.paste(q,(i%11*145,i//11*150),q)
    W.save(n+'.jpg',quality=85)
paket('pk_fu',[k for k in D if (k.startswith('u_') or '_u_' in k) and not k.startswith('u_art')],256)
paket('pk_fb',[k for k in json.load(open('/home/claude/imperium/img/pb_bau.json')) if k!='b_barracks_e3'],256)
