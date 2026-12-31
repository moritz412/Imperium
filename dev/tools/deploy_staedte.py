#!/usr/bin/env python3
"""Kopiert Städte Roms (dev/staedte) nach staedte/ in der Repo-Wurzel (GitHub Pages), ohne das Hauptspiel neu zu bauen.
Aufruf (im Repo-Wurzelordner):  python dev/tools/deploy_staedte.py
deploy.py ruft dasselbe am Ende auf, weil es die Wurzel leert.
"""
import hashlib, os, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'dev', 'staedte')
DST = os.path.join(ROOT, 'staedte')

PROTO = os.path.join(ROOT, 'dev', 'proto')
TITEL = ('<h1></h1><script>try{const a=parent!==window&&parent.SEE_AUFTRAG;document.querySelector("#start h1").textContent='
         'a&&a.ort||"Vor Mylae";}catch(e){}</script>')

def see_seite():
    """Seite der Seeschlacht für die Kampagne aus dev/proto/seeschlacht.html bauen (früher von Hand kopiert und dadurch veraltet).
    Die Nummer hinter seeschlacht.js folgt dem Inhalt, damit kein Gerät alte Seite und neues Skript mischt."""
    s = open(os.path.join(PROTO, 'seeschlacht.html'), encoding='utf8').read()
    v = hashlib.md5(open(os.path.join(PROTO, 'seeschlacht.js'), 'rb').read()).hexdigest()[:8]
    for alt, neu in (('<head>', '<head><base href="../../dev/proto/">'), ('<h1>Vor Mylae</h1>', TITEL),
                     ('src="seeschlacht.js"', 'src="seeschlacht.js?v=%s"' % v)):
        assert s.count(alt) == 1, 'seeschlacht.html: Stelle nicht eindeutig: ' + alt
        s = s.replace(alt, neu)
    with open(os.path.join(SRC, 'see', 'index.html'), 'w', encoding='utf8') as f:
        f.write(s)

def kopieren():
    if not os.path.isdir(SRC):
        return
    see_seite()
    if os.path.exists(DST):
        shutil.rmtree(DST)
    shutil.copytree(SRC, DST, ignore=shutil.ignore_patterns('BACKLOG.md', 'docs', 'werkzeug'))

if __name__ == '__main__':
    kopieren()
    print('Städte Roms nach staedte/ kopiert. Jetzt: git add -A && git commit -m "..." && git push')
