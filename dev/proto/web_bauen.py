#!/usr/bin/env python3
# Baut viertel.html + haus.js zu einer eigenständigen Seite (viertel_web/index.html) mit Fingersteuerung und Bildratenmessung
import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('viertel.html').read();j=open('haus.js').read();j=j[:j.index("if(typeof module")]
def r(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b)
r('<!doctype html><meta charset=utf-8>','<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">')
r('<title>Probeviertel</title>','<title>Probeviertel im Mittelalter</title><meta name="claude:search" content="Drehbare 3D-Ansicht eines mittelalterlichen Stadtviertels mit Marktplatz, Kirche, Fachwerkhäusern, Höfen und Marktständen. Probe für die Städte eines Strategiespiels. Ein Finger dreht, zwei Finger zoomen und schieben. Ein Knopf misst die Bildrate.">')
r("</style>","#w{position:fixed;inset:0;display:grid;place-items:center;background:#2b2a27;color:#eee3cc;font:18px/1.5 Georgia,serif;text-align:center;padding:24px}#m{position:fixed;right:12px;bottom:12px;min-height:44px;background:#5a2a20;color:#f3e6c8;border:1px solid #a88445;border-radius:4px;font:16px Georgia,serif;padding:8px 14px}#f{position:fixed;left:12px;bottom:12px;background:rgba(24,20,15,.72);color:#eee3cc;font:15px/1.4 Georgia,serif;padding:8px 12px;border-radius:4px;pointer-events:none}@media(max-width:600px){#f{bottom:66px}}</style></head>")
r("<body>",'<body><div id="w">Das Viertel wird gebaut …<br>Das dauert ein paar Sekunden.</div><button id="m">Durch die Stadt gehen und messen</button><div id="f">Ein Finger dreht, zwei Finger zoomen und schieben</div>')
r('<script src="../limes/lib/three.min.js"></script><script src="haus.js"></script>','<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script><script>'+j+'</script>')
k=h.index("<script>\nconst R=");e=h.rindex("</script>");b=h[k+8:e]
def s(a,c):
    global b
    assert b.count(a)==1,(b.count(a),a[:80]);b=b.replace(a,c)
s("window.fertig=true;","window.fertig=true;document.getElementById('w').remove();")
i=b.index("let az=.05");b=b[:i]+"""let az=.55,el=.5,ab=62,zi=[0,3,2],P=new Map(),d0=0,m0=0,x0=0,an=0;const E=R.domElement,drin=p=>info.HL.some(q=>Math.hypot(q.c.x-p[0],q.c.z-p[2])<(q.f>2?9:4.4)&&p[1]<(q.f>2?26:q.c.y*2+1));
const mal_=()=>{an=0;const c=Math.cos(el),pos=q=>[zi[0]+Math.sin(az)*c*q,Math.max(1.2,zi[1]+Math.sin(el)*q),zi[2]+Math.cos(az)*c*q];let q=ab;while(q>1.5&&drin(pos(q)))q-=.6;bild(pos(q),zi,50);},neu=()=>{if(!an)an=requestAnimationFrame(mal_);};
R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
E.onpointerdown=e=>{if(e.isPrimary)P.clear();P.set(e.pointerId,[e.clientX,e.clientY]);d0=0;try{E.setPointerCapture(e.pointerId);}catch(x){}};E.onpointerup=E.onpointercancel=e=>{P.delete(e.pointerId);d0=0;};
E.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const x=e.clientX,y=e.clientY;if(P.size===1){az-=(x-a[0])*.005;el=Math.max(-.05,Math.min(1.35,el+(y-a[1])*.004));}P.set(e.pointerId,[x,y]);if(P.size===2){const[q,s]=[...P.values()],d=Math.hypot(q[0]-s[0],q[1]-s[1]),m=(q[1]+s[1])/2,n=(q[0]+s[0])/2;if(d0){ab=Math.max(4,Math.min(150,ab*d0/d));const f=ab*.0016,dx=(n-x0)*f,dz=(m-m0)*f;zi[0]=Math.max(-50,Math.min(50,zi[0]-dx*Math.cos(az)-dz*Math.sin(az)));zi[2]=Math.max(-50,Math.min(55,zi[2]+dx*Math.sin(az)-dz*Math.cos(az)));}d0=d;m0=m;x0=n;}neu();};
E.onwheel=e=>{ab=Math.max(4,Math.min(150,ab*(1+e.deltaY*.001)));neu();};addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;neu();});neu();
/* Messung: 14 Sekunden – Straße, Markt, dann aufsteigen und über die Dächer */
document.getElementById('m').onclick=e=>{const k=e.target,fz=document.getElementById('f');k.disabled=true;k.textContent='läuft …';const Z=[];let t0=0,dr=0;const g=q=>q*q*(3-2*q),lauf=t=>{if(!t0)t0=t;Z.push(t);const s=(t-t0)/14000;if(s<1){let p,z;if(s<.55){const u=s/.55;p=[.6*Math.sin(u*8),1.75,50-u*46];z=[Math.sin(u*6)*3,3+u*3,p[2]-16];}else{const u=g((s-.55)/.45),w=u*2.2;p=[Math.sin(w)*46*u,1.75+u*34,4+Math.cos(w)*40*u];z=[0,3+3*(1-u),-12*(1-u)];}bild(p,z,52);dr=Math.max(dr,R.info.render.triangles);requestAnimationFrame(lauf);}
  else{const D=Z.slice(1).map((v,i)=>v-Z[i]).sort((a,b)=>a-b),m=D.reduce((a,b)=>a+b,0)/D.length,l=D[Math.min(D.length-1,Math.floor(D.length*.95))];fz.textContent='Im Schnitt '+Math.round(1000/m)+' Bilder je Sekunde, an schweren Stellen '+Math.round(1000/l)+' (bis '+Math.round(dr/1000)+' Tausend Dreiecke)';k.disabled=false;k.textContent='Noch einmal messen';}};requestAnimationFrame(lauf);};
"""
h=h[:k]+"<script>\nsetTimeout(()=>{try{"+b+"\nObject.assign(window,{C,R});}catch(x){const w=document.getElementById('w');if(w)w.textContent='Die 3D-Ansicht ließ sich nicht starten: '+x.message;console.warn(x);}},60);\n</script></body></html>"
open('viertel_web/index.html','w').write(h);print(len(h))
