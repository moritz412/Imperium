import numpy as np
from PIL import Image
D=1024;h=np.fromfile('/tmp/berg/b.raw','<f4').reshape(D,D)
lo,hi=np.percentile(h,[.3,99.8]);n=np.clip((h-lo)/(hi-lo),0,1)
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2
print('grad',np.percentile(np.hypot(gx,gy),[50,90,99]))
k=1.0;q=1/np.sqrt(1+k*k*(gx*gx+gy*gy));nx=-gx*k*q;ny=-gy*k*q
rgb=np.stack([nx*.5+.5,ny*.5+.5,n],-1);Image.fromarray((rgb*255+.5).astype('uint8')).save('/tmp/berg/berge.png')
sh=np.clip((nx*-.72+ny*-.3+q*.62),0,1);Image.fromarray((sh*255).astype('uint8')).save('/tmp/berg/sh.png')
np.save('/tmp/berg/n.npy',n)
