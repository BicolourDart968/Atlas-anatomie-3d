"""Cartes de probabilité des faisceaux (HCP1065, Yeh 2022, tractographie de 1065 sujets, espace MNI, licence CC BY-SA 4.0), lues dans notre repère.

  python outils/snc/projeter_hcp.py DOSSIER      écrit DOSSIER/hcp.npz, lu par `faisceau` (formes.py) : une grille de 1,5 mm par faisceau (15 s)
DOSSIER/sources/hcp1065/prob.zip (dépôt GitHub data-others/atlas) ; DOSSIER/recalage.npz vient de recaler.py. Côté gauche (x < 0 en MNI)."""
import sys,os,gzip,zipfile
import numpy as np
from scipy.ndimage import map_coordinates
D=sys.argv[1];R=np.load(os.path.join(D,'recalage.npz'));phi,LO,H=R['phi'].astype(float),R['LO'],float(R['H']);n=np.array(phi.shape[:3])
# Hors de la grille du recalage (cortex latéral, pôles, bas du bulbe) : sa partie affine, et le déplacement du bord amorti en 8 mm
G=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1)*H+LO;s=(slice(6,None,6),slice(8,-8,6),slice(8,-8,6));A=np.linalg.lstsq(np.c_[G[s].reshape(-1,3),np.ones(G[s].size//3)],phi[s].reshape(-1,3),rcond=None)[0];A[1:,0]=0;A[0,1:]=0;U=phi-(G@A[:3]+A[3])
def mni(p):
    c=((p-LO)/H).reshape(-1,3).T;d=np.maximum(np.maximum(-c,c-(n[:,None]-1)),0).max(0);w=np.exp(-(d/8)**2)
    return p@A[:3]+A[3]+np.stack([map_coordinates(U[...,a],c,order=1,mode='nearest')*w for a in range(3)],-1).reshape(p.shape)
lo,h,N=np.array([0.,-60,-86]),1.5,(48,94,102);Q=mni(np.stack(np.meshgrid(*[np.arange(k)*h+l for k,l in zip(N,lo)],indexing='ij'),-1));o={}
Z=zipfile.ZipFile(os.path.join(D,'sources','hcp1065','prob.zip'))
for f in Z.namelist():
    nom=os.path.basename(f)[:-7];cc=nom.startswith('Corpus')
    if not f.endswith('.nii.gz') or not (cc or nom.endswith('_L')): continue
    b=gzip.decompress(Z.read(f));d=np.frombuffer(b,'<i2',3,42);t={16:'<f4',4:'<i2',2:'u1',512:'<u2',64:'<f8'}[int(np.frombuffer(b,'<i2',1,70)[0])];v=np.frombuffer(b,t,int(np.prod(d.astype(int))),int(np.frombuffer(b,'<f4',1,108)[0])).reshape(d,order='F').astype('f4')
    M=np.vstack([np.frombuffer(b,'<f4',12,280).reshape(3,4),[0,0,0,1]]).astype(float);q=(Q*([1,1,1] if cc else [-1,1,1])).reshape(-1,3)[:,[0,2,1]];i=np.c_[q,np.ones(len(q))]@np.linalg.inv(M).T[:,:3]
    o[nom if cc else nom[:-2]]=map_coordinates(v,i.T,order=1,mode='constant').reshape(N).astype('f4')
np.savez_compressed(os.path.join(D,'hcp.npz'),lo=lo,h=h,**o);print(len(o),'faisceaux')
