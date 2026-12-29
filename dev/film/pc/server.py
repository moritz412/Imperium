"""Filmrechner fuer den PC: kleiner Server nur fuer diesen Rechner (127.0.0.1). Startet Chrome oder Edge, das die Filmbilder mit der Grafikkarte rechnet, und speichert sie.
Ordner: spiel/ (Film und Kern), zwischen/ (Figuren und Bilder aus dem oeffentlichen Spiel-Repo, einmal geladen), auftrag/*.json (Listen), bilder/ (Ergebnis), protokoll.txt"""
import os,sys,json,time,threading,subprocess,urllib.request,urllib.parse,ctypes,glob,mimetypes
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
D=os.path.dirname(os.path.abspath(__file__));PORT=8799
mimetypes.add_type('text/javascript','.js');mimetypes.add_type('image/webp','.webp');mimetypes.add_type('application/json','.json')
def log(*a):
    z=time.strftime('%H:%M:%S ')+' '.join(map(str,a));print(z,flush=True);open(os.path.join(D,'protokoll.txt'),'a',encoding='utf-8').write(z+'\n')
def stand(): return open(os.path.join(D,'spiel','stand.txt')).read().strip()
def innen(basis,p):
    q=os.path.normpath(os.path.join(basis,p.lstrip('/')));return q if q.startswith(basis+os.sep) else None
def naechster():
    for f in sorted(glob.glob(os.path.join(D,'auftrag','*.json'))):
        for j in json.load(open(f,encoding='utf-8')):
            z=os.path.join(D,'bilder',j['ordner']);n=[i for i in range(j['ab'],j['bis']) if not os.path.exists(os.path.join(z,f"{i:04d}.jpg"))]
            if n: return dict(j,fehlt=n)
    return None
class S(SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def aus(s,b,typ,c=200):
        s.send_response(c);s.send_header('Content-Type',typ);s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control','no-store');s.end_headers();s.wfile.write(b)
    def do_GET(s):
        p=urllib.parse.unquote(urllib.parse.urlparse(s.path).path)
        if p=='/auftrag': return s.aus(json.dumps(naechster()).encode(),'application/json')
        typ=mimetypes.guess_type(p)[0] or 'application/octet-stream';f=innen(os.path.join(D,'spiel'),p)
        if not f: return s.aus(b'',typ,404)
        if os.path.isfile(f): return s.aus(open(f,'rb').read(),typ)
        c=innen(os.path.join(D,'zwischen',stand()),p)
        if not os.path.isfile(c):
            try:
                b=urllib.request.urlopen('https://raw.githubusercontent.com/moritz412/Imperium/'+stand()+urllib.parse.quote(p),timeout=60).read()
                os.makedirs(os.path.dirname(c),exist_ok=True);t=c+f'.{threading.get_ident()}.teil';open(t,'wb').write(b);os.replace(t,c)
            except Exception as e: log('fehlt',p,e);return s.aus(b'',typ,404)
        s.aus(open(c,'rb').read(),typ)
    def do_POST(s):
        if s.headers.get('Origin') not in(None,f'http://127.0.0.1:{PORT}'): return s.aus(b'','text/plain',403)
        q=dict(urllib.parse.parse_qsl(urllib.parse.urlparse(s.path).query));b=s.rfile.read(int(s.headers.get('Content-Length') or 0))
        if s.path.startswith('/bild'):
            f=innen(os.path.join(D,'bilder'),q['ordner']+'/'+f"{int(q['nr']):04d}.jpg")
            if f and b[:2]==b'\xff\xd8': os.makedirs(os.path.dirname(f),exist_ok=True);open(f+'.teil','wb').write(b);os.replace(f+'.teil',f)
        else: log(b.decode('utf-8','replace')[:600])
        s.aus(b'ok','text/plain')
def browser():
    for w in(r'%ProgramFiles%\Google\Chrome\Application\chrome.exe',r'%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe',r'%LocalAppData%\Google\Chrome\Application\chrome.exe',r'%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe',r'%ProgramFiles%\Microsoft\Edge\Application\msedge.exe'):
        e=os.path.expandvars(w)
        if os.path.exists(e): return e
if __name__=='__main__':
    try: ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)   # kein Ruhezustand, solange dieses Fenster offen ist
    except Exception: pass
    srv=ThreadingHTTPServer(('127.0.0.1',PORT),S);e=None if 'ohne' in sys.argv else browser();log('Filmrechner laeuft, Browser:',e)
    if e: subprocess.Popen([e,f'--app=http://127.0.0.1:{PORT}/dev/film/pc/pc.html','--user-data-dir='+os.path.join(D,'profil'),'--no-first-run','--no-default-browser-check','--force_high_performance_gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--window-size=700,420'])
    srv.serve_forever()
