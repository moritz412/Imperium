#!/usr/bin/env python3
"""Baut die Web-App aus dev/imperium.html neu und legt sie ins Wurzelverzeichnis des Repos (GitHub Pages).
Aufruf (im Repo-Wurzelordner):  python dev/tools/deploy.py
Danach: git add -A && git commit -m "vNNN: ..." && git push
Die Spieldaten (img/, audio/, models/, snd/, saves/) liegen bereits im Repo-Wurzelordner und werden als Quelle benutzt.
"""
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KEEP = {'.git', '.claude', 'dev', '.gitignore', 'CLAUDE.md', '_build'}
if os.path.isdir(os.path.join(ROOT, 'dev', 'src')) and subprocess.run([sys.executable, os.path.join(ROOT, 'dev', 'tools', 'bauen.py')]).returncode: sys.exit('Teile lassen sich nicht zusammensetzen')
B = os.path.join(ROOT, '_build')
# Assets aus dem Repo in einen Arbeitsordner kopieren (build.py leert den Ausgabeordner)
A = os.path.join(ROOT, '_build_assets')
if os.path.exists(A): shutil.rmtree(A)
os.makedirs(A)
for d in ('img', 'audio', 'models', 'snd', 'saves'):
    if os.path.isdir(os.path.join(ROOT, d)): shutil.copytree(os.path.join(ROOT, d), os.path.join(A, d))
# Echtzeitschlacht (I5): Figuren, Ton, Einheitendaten stehen in OFF_MAN unter proto/ (Liste: node dev/tools/off_schlacht.js)
P0 = os.path.join(ROOT, 'dev', 'proto')
for d in ('figuren', 'ton', 'kf', 'tex'):
    if os.path.isdir(os.path.join(P0, d)): shutil.copytree(os.path.join(P0, d), os.path.join(A, 'proto', d))
if os.path.exists(os.path.join(P0, 'einheiten_kampagne.json')): shutil.copy2(os.path.join(P0, 'einheiten_kampagne.json'), os.path.join(A, 'proto', 'einheiten_kampagne.json'))
r = subprocess.run([sys.executable, os.path.join(ROOT, 'dev', 'tools', 'build.py'), os.path.join(ROOT, 'dev', 'imperium.html'),
                    '--assets', A, '--out', B, '--zip', os.path.join(A, 'imperium_pwa.zip')])
if r.returncode: sys.exit('Build fehlgeschlagen')
# Dateien, die die Ableger (staedte/) aus dem Wurzelverzeichnis laden, aber nicht im OFF_MAN des Hauptspiels stehen
for rel in ('models/staedte_geb.json', 'audio/st_rom.json', 'img/st_ev.json'):
    src, dst = os.path.join(A, rel), os.path.join(B, rel)
    if os.path.exists(src) and not os.path.exists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
for n in os.listdir(ROOT):
    if n in KEEP or n == '_build_assets': continue
    p = os.path.join(ROOT, n)
    shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
for n in os.listdir(B):
    shutil.move(os.path.join(B, n), os.path.join(ROOT, n))
shutil.rmtree(B); shutil.rmtree(A)
# Testseiten (Prototypen) liegen als Quelle in dev/proto und werden nach proto/ kopiert – die Wurzel wird oben geleert!
P = os.path.join(ROOT, 'dev', 'proto')
if os.path.isdir(P): shutil.copytree(P, os.path.join(ROOT, 'proto'), dirs_exist_ok=True)
# Ableger Städte Roms: Quelle dev/staedte → staedte/ (eigene Seite neben dem Hauptspiel)
sys.path.insert(0, os.path.dirname(__file__))
import deploy_staedte; deploy_staedte.kopieren()
# Ableger Limes (Tower Defense): Quelle dev/limes → limes/
import deploy_limes; deploy_limes.bauen()
print('Fertig. Jetzt: git add -A && git commit -m "..." && git push')
