import numpy as np, cv2
from ai_edge_litert.interpreter import Interpreter
_i=Interpreter('/home/claude/kopf/face_landmark.tflite');_i.allocate_tensors();_o=_i.get_output_details()
def lm(I,box):
    """I rgb uint8, box=(cx,cy,groesse,winkel) -> 468x3 in Bildpunkten, Guete; dreimal nachgefuehrt"""
    cx,cy,s,a=box
    for _ in range(4):
        c,si=np.cos(a),np.sin(a);M=np.array([[c*s/192,-si*s/192,cx-c*s/2+si*s/2],[si*s/192,c*s/192,cy-si*s/2-c*s/2]])
        T=cv2.warpAffine(I,M,(192,192),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP).astype('f4')/255
        _i.set_tensor(_i.get_input_details()[0]['index'],T[None]);_i.invoke();r=[_i.get_tensor(o['index']) for o in _o]
        L=[x for x in r if x.size==1404][0].reshape(-1,3);g=[float(x.ravel()[0]) for x in r if x.size==1]
        P=np.c_[L[:,0]*M[0,0]+L[:,1]*M[0,1]+M[0,2],L[:,0]*M[1,0]+L[:,1]*M[1,1]+M[1,2],L[:,2]*s/192]
        lo,hi=P[:,:2].min(0),P[:,:2].max(0);cx,cy=(lo+hi)/2;s=(hi-lo).max()*1.5;e=P[263]-P[33];a=np.arctan2(e[1],e[0]) if abs(e[0])>20 else 0
    return P,g
if __name__=='__main__':
    O=[]
    for n,b in(('gesicht_a',(511,560,900,0)),('gesicht_a_profil',(420,560,900,0))):
        I=cv2.imread(f'/home/claude/vorlagen/{n}.jpg')[...,::-1].copy();P,g=lm(I,b);print(n,g,P[[1,33,263,152,61,291,234,454]].round(0).tolist())
        for q in P:cv2.circle(I,(int(q[0]),int(q[1])),3,(0,255,0),-1)
        O.append(I)
    cv2.imwrite('lm.jpg',np.hstack(O)[...,::-1])
