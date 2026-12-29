import numpy as np
from ras import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
_e=np.load('/home/claude/kopf/k/koerper_eu.npz');_F=tri(_e['F']);_n=len(_e['P'])
_c,_l=connected_components(coo_matrix((np.ones(len(_F)*2),(np.r_[_F[:,0],_F[:,1]],np.r_[_F[:,1],_F[:,2]])),shape=(_n,_n)),False)
HAUT=_F[_l[_F[:,0]]==0];AUGE=_F[np.isin(_l[_F[:,0]],[126,127])];TEIL=_l
def lade(n): return np.load(f'/home/claude/kopf/k/koerper_k_{n}.npz')['P'].astype('f8')
def kopf(P,F,z=1.40): return F[((P[:,2]>z)&(abs(P[:,0])<.17))[F].all(1)]
