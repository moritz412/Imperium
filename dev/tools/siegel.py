"""Siegel des Spiels (Adler in Bronze, gleiches Relief wie im Trailer, dev/film/titel.py): App-Symbol und Bilder des Ladeschirms.
   python3 dev/tools/siegel.py  → dev/tools/app_icon.png, dev/tools/siegel_bild/*.webp (440 px davon eingebettet in 001_grundstil.css)"""
import os,sys,numpy as np,cv2
W=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));sys.path.insert(0,os.path.join(W,'dev','film'))
from titel import siegel,stoff,licht,glueh,g,rausch
F=np.float32
def ton(b): b=np.clip(b,0,None);b=b*(2.51*b+.03)/(b*(2.43*b+.59)+.14);return np.clip(b,0,1)**(1/2.2)
d=1400;h,ri,al,r,w=siegel(d);N,col,gl=stoff(h,d);wk=np.array([.72,.90,1.12],F)
kalt=licht(N,col,gl,d,d,(d*.22,-d*.12,d*.55),1.75,wk,.17)
glut=licht(N,col,gl,d,d,(d*.22,-d*.12,d*.55),.9,np.array([.55,.95,1.5],F),.12);m=ri*.95;um=g(m,d/55);glut=glut*(1+um[...,None]*np.array([.6,2.4,6.],F)*1.3)+glueh(m,1.02)
def aus(b,n,f):
    a=(ton(b)*255).astype(np.uint8);o=np.dstack([a,(al*255).astype(np.uint8)]);cv2.imwrite(f,cv2.resize(o,(n,n),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82]);print(f,os.path.getsize(f)//1024,'KB')
aus(kalt,560,os.path.join(W,'dev','tools','siegel_bild','siegel_kalt.webp'));aus(glut,560,os.path.join(W,'dev','tools','siegel_bild','siegel_glut.webp'))
S=1024;y,x=np.mgrid[0:S,0:S].astype(F);q=np.hypot(x-S/2,y-S*.5)/S
gr=np.array([.010,.016,.026],F)+np.exp(-(q/.40)**2)[...,None]*np.array([.012,.040,.095],F);gr=gr*(.8+.4*rausch(S,260,4))[...,None]
D=int(S*.97);o=(S-D)//2;k=cv2.resize(kalt*1.12+glueh(ri,.42),(D,D),interpolation=cv2.INTER_AREA);A=cv2.resize(al,(D,D),interpolation=cv2.INTER_AREA)
Al=np.zeros((S,S),F);Al[o:o+D,o:o+D]=A;K=np.zeros((S,S,3),F);K[o:o+D,o:o+D]=k;sch=g(np.roll(Al,S//50,0),S/50);b=gr*(1-.75*sch[...,None])*(1-Al[...,None])+K*Al[...,None]
cv2.imwrite(os.path.join(W,'dev','tools','app_icon.png'),(ton(b)*255).astype(np.uint8))
