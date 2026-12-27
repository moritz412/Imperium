# python3 bogen_bauen.py <ordner mit png> : baut img/u_sheet2.webp (14 Spalten, alphabetisch wie U_S2 in imperium.html)
import sys,glob,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np
from PIL import Image
from truppbogen import zelle
Z=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    z=zelle(f)
    if '/W_' in f: z=cv2.warpAffine(z,np.float32([[1.12,0,-11],[0,1.12,26]]),(192,192),borderValue=(19,30,44))
    Z.append(z)
while len(Z)%14:Z.append(np.full((192,192,3),(19,30,44),np.uint8))
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../img/u_sheet2.webp')
Image.fromarray(np.vstack([np.hstack(Z[i:i+14]) for i in range(0,len(Z),14)])[:,:,::-1]).save(o,quality=80,method=6);print(os.path.getsize(o))
