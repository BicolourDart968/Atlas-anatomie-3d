"""Arbre de vie et noyau denté lus sur l'IRM à 7 T d'Edlow et collègues, 2019 (cerveau entier ex vivo, espace MNI, 0,5 mm, licence CC0),
puis amenés dans le cervelet du modèle. Le recalage de recaler.py suit les ventricules et le tronc : dans le cervelet, plus haut et plus long
que celui de l'IRM, il se trompe de 6 à 10 mm. Celui-ci part de l'enveloppe du cervelet (étiquettes d'Allen, même espace).

  python outils/snc/recaler_cervelet.py DOSSIER      écrit DOSSIER/cervelet.npz, lu par regions/cervelet.py (une minute)
DOSSIER/sources : edlow/mni_500um.nii.gz (OpenNeuro ds002179), allen/annotation_full.nii.gz. Un seul côté est lu (x > 0), l'autre est son miroir."""
import sys,os,gzip
sys.path.insert(0,os.path.dirname(__file__))
from formes import *
from regions import cervelet
from scipy.ndimage import label,maximum_filter,binary_opening,percentile_filter,zoom
from scipy.spatial import cKDTree

def nii(f):
    b=gzip.open(os.path.join(D,'sources',f)).read();n=np.frombuffer(b,'<i2',3,42).astype(int);t={16:'<f4',768:'<u4',512:'<u2',4:'<i2',2:'u1',8:'<i4'}[int(np.frombuffer(b,'<i2',1,70)[0])]
    o=np.frombuffer(b,'<f4',12,280).reshape(3,4)[:,3];o=o if np.abs(o).max()>1 else np.frombuffer(b,'<f4',3,268)
    return np.frombuffer(b,t,int(n.prod()),int(np.frombuffer(b,'<f4',1,108)[0])).reshape(n,order='F'),np.array(o,float)
h=.5;LO_=np.array([-4.,-76,-104]);ax=[np.arange(a,b,h) for a,b in zip(LO_,(62,2,-28))];Q=np.stack(np.meshgrid(*ax,indexing='ij'),-1) # x, haut, avant
def lire(f,ordre):
    v,o=nii(f);return map_coordinates(v.astype('f4'),((Q[...,[0,2,1]]-o)/h).reshape(-1,3).T,order=ordre,mode='nearest').reshape(Q.shape[:3])
sdh=lambda m,p:((edt(~m)-edt(m))*p).astype('f4')
I=lire('edlow/mni_500um.nii.gz',1);L=lire('allen/annotation_full.nii.gz',0).astype(int)
cb=np.isin(L,[10658,10660,10668,12384,12390]);cb=edt(edt(~cb)*h<2.5)*h>2.5;coeur=edt(np.isin(L,[10658,10660,10668]))*h
tissu=cb&(gaussian_filter(I,.6)>19);tissu=edt(edt(~tissu)*h<2.)*h>2.;l,_=label(tissu);cb=l==np.bincount(l.ravel())[1:].argmax()+1 # sans l'eau autour
# -- Substance blanche : plus sombre que l'écorce voisine, reliée au centre ; l'eau (plus sombre encore) est dehors
sang=I>15.5;g=np.where(cb&sang,I,0);gris=zoom(gaussian_filter(percentile_filter(g[::2,::2,::2],88,9),2),2,order=1)[:I.shape[0],:I.shape[1],:I.shape[2]];gris=np.maximum(gris,np.where(coeur>0,28.,19.));rapport=I/gris
BL=float(np.median(I[coeur>4]));t=.785;blanc=gaussian_filter(rapport-t,.45);dedans=sdh(cb,h);blanc=np.where(((dedans<-1.4)|(coeur>1))&(I>14.5),blanc,.1);blanc=np.where(coeur>3,-.1,blanc)
l,_=label(blanc<0);s=np.bincount(l.ravel());s[0]=0;blanc=np.where(l==s.argmax(),blanc,np.maximum(blanc,.02))
# -- Noyau denté : ruban plus clair dans la substance blanche centrale
fond=gaussian_filter(np.where(coeur>1,I,BL),6);z=np.array([17.,-37,-60]);d=np.linalg.norm((Q-z)/[13,12,15],axis=-1);den=(fond+1.35)-gaussian_filter(I,.4);den=np.where((coeur>2)&(d<1),den,3.)
l,m=label(den<0);s=np.bincount(l.ravel());s[0]=0;den=np.where(l==s.argmax(),den,np.maximum(den,.3))
blanc=np.where(gaussian_filter((den<0).astype('f4'),1.2)>.04,np.minimum(blanc,-.1),blanc) # le denté est dans la substance blanche
print('blanc cm3',(blanc<0)[Q[...,0]>0].sum()*h**3/1000,'denté mm3',(den<0).sum()*h**3,'étendue',Q[den<0].min(0),Q[den<0].max(0),flush=True)
# -- Recalage : enveloppe sur enveloppe, affine puis déplacement de plus en plus fin ; la fissure primaire est placée à la main
_,X,Y,Z,P,noms,f,hull,hors,_c=cervelet.enveloppe();B0,BH=cervelet.B0,cervelet.BH
bord=lambda a,o,p:(lambda i:i*p+o)(np.argwhere((a<0)&(a>-p*1.01)))
A,B=bord(hull,B0,BH),bord(gaussian_filter(dedans,1.),LO_,h);r=np.random.default_rng(0);A=A[A[:,0]>.3];B=B[B[:,0]>.3];A=A[r.permutation(len(A))[:9000]];B=B[r.permutation(len(B))[:16000]];tb=cKDTree(B)
FP=np.array([[0,6,-48.5],[0,1,-46]]),np.array([[0,-11,-70],[0,-19,-65.]])
M=np.zeros((4,3));M[[0,1,2],[0,1,2]]=1;M[3]=B.mean(0)-A.mean(0);M[3,0]=0
def moindres(a,b): o=np.linalg.lstsq(np.c_[a[:,1:],np.ones(len(a))],b[:,1:],rcond=None)[0];q=np.zeros((4,3));q[0,0]=(a[:,0]@b[:,0])/(a[:,0]@a[:,0]);q[1:,1:]=o;return q
for i in range(60):
    q=A@M[:3]+M[3];a=B[tb.query(q)[1]];w=cKDTree(q).query(B)[1];M=moindres(np.r_[A,A[w],np.repeat(FP[0],400,0)],np.r_[a,B,np.repeat(FP[1],400,0)])
q=A@M[:3]+M[3];U=np.zeros_like(A);Up=np.zeros((2,3))
for s in (14,14,10,10,8,8,6,6,5,5,4,4):
    c=q+U;e=B[tb.query(c)[1]]-c;w=cKDTree(c).query(B)[1];S_=np.r_[A,A[w],FP[0]];R=np.r_[e,B-c[w],FP[1]-(FP[0]@M[:3]+M[3])-Up];p=np.r_[np.ones(len(A)+len(B)),np.full(2,900.)]
    k=cKDTree(S_);N=np.clip(((S_-B0)/BH).round().astype(int),0,np.array(hull.shape)-1);num=[np.bincount(np.ravel_multi_index(N.T,hull.shape),p*R[:,j],hull.size).reshape(hull.shape) for j in range(3)];den_=np.bincount(np.ravel_multi_index(N.T,hull.shape),p,hull.size).reshape(hull.shape)
    g=lambda a:gaussian_filter(a,s/BH,mode='nearest');dn=g(den_)+1e-7;pas=np.stack([g(a)/dn for a in num],-1);T=pas if s==14 and not U.any() else T+pas
    lu=lambda x:np.stack([map_coordinates(T[...,j],((x-B0)/BH).T,order=1,mode='nearest') for j in range(3)],-1);U=lu(A);Up=lu(FP[0])
c=q+U;print('recalage : écart des enveloppes, médian et 95e (mm)',np.percentile(tb.query(c)[0],[50,95]).round(2),np.percentile(cKDTree(c).query(B)[0],[50,95]).round(2),'échelle',np.diag(M[:3]).round(2),flush=True)
ax_=np.abs(P)*[1,0,0]+P*[0,1,1];W=ax_@M[:3]+M[3]+np.stack([map_coordinates(T[...,j],((ax_-B0)/BH).reshape(-1,3).T,order=1,mode='nearest').reshape(hull.shape) for j in range(3)],-1)
W[...,0]=np.abs(W[...,0]);np.savez_compressed(os.path.join(D,'cervelet.npz'),W=W.astype('f4'),lo=LO_,h=h,blanc=blanc.astype('f4'),dente=den.astype('f4'),irm=I.astype('f4'))
