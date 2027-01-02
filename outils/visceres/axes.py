"""Axes des organes creux (data/axes-visceres.json), qui orientent le grain de leur paroi (organField de calculs.js).

  ORIGINE=1 node outils/hors-os/extraire.mjs DOSSIER "" detaille visceral,lymphoid,heart
  python outils/visceres/axes.py DOSSIER

Un axe suit le tube de bout en bout : distance sur la surface depuis une extrémité, centre de chaque tranche, puis quelques passes de recentrage.
Écrit en dixièmes de millimètre, {structure: [x, y, z, x, y, z…]}. Les structures refaites par generer.py donnent leur axe à part.
"""
import json,sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from commun import Geo,lisser,repas

# Tubes : pas des tranches (mm), point de départ (sinon le bout le plus loin), passes de lissage.
TUBES={'Jejunum':(8,None,1),'Duodenum':(7,None,1),'Ascending colon':(9,None,6),'Transverse colon':(9,None,6),'Descending colon':(9,None,6),'Sigmoid colon':(8,None,3),'Vermiform appendix':(5,None,1),
    'Free taenia':(5,None,1),'Mesocolic taenia':(5,None,1),'Omental taenia':(5,None,1),'Oesophagus':(7,None,3),'Laryngopharynx':(8,None,2),'Oropharynx':(9,None,3),'Nasopharynx':(9,None,3),
    'Bile duct':(4,None,1),'Ureter.l':(5,None,1),'Ureter.r':(5,None,1),'Urethra':(5,None,1),'Ductus deferens.l':(4,None,1),'Ductus deferens.r':(4,None,1),'Corpus spongiosum of penis':(9,None,2),
    'Stomach':(9,(-28,1130,40),5)}
# Cavités sans axe de tube : un segment droit, du premier point au second (mm), autour duquel tournent leurs fibres.
DROITS={'Urinary bladder':((0,884,10),(0,826,-8)),
    **{n:((10,1345,20),(66,1236,62)) for n in ('Left ventricle','Right ventricle','Left atrium','Right atrium')}}

def soude(V,F):
    U,inv=np.unique(np.round(V,3),axis=0,return_inverse=True);return U,inv.ravel()[F]
def graphe(U,F):
    e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);d=np.linalg.norm(U[e[:,0]]-U[e[:,1]],axis=1)
    return coo_matrix((np.r_[d,d],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(U),)*2).tocsr()
def axe(V,F,pas,depart=None,doux=3):
    U,F=soude(V,F);G=graphe(U,F)
    if depart is None: d=dijkstra(G,indices=0);d[np.isinf(d)]=-1;d=dijkstra(G,indices=int(d.argmax()));d[np.isinf(d)]=-1;bout=np.flatnonzero((d>=0)&(d<pas*.6))
    else: bout=np.argsort(np.linalg.norm(U-depart,axis=1))[:12]
    # Tous les sommets du bout comptent pour zéro : les tranches sont alors à peu près perpendiculaires au tube.
    d=dijkstra(G,indices=bout,min_only=True);d[np.isinf(d)]=-1;n=max(4,int(d.max()/pas));b=np.minimum((d/d.max()*n).astype(int),n-1)
    C=lisser(np.array([U[(b==k)&(d>=0)].mean(0) for k in range(n)]),doux);return repas(C,min(pas*.6,5))
def ecrire(g,R):
    """R : axes déjà connus (organes refaits par generer.py)."""
    R=dict(R)
    for n,(p,depart,doux) in TUBES.items():
        if n not in R: R[n]=axe(*g[n],p,depart,doux)
        C=R[n];d=cKDTree(C).query(g[n][0])[0];print('%-28s %4d points  %6.0f mm  rayon %4.1f (%.1f a %.1f)'%(n,len(C),np.linalg.norm(np.diff(C,axis=0),axis=1).sum(),np.median(d),*np.percentile(d,[2,98])))
    for n,(a,b) in DROITS.items(): R[n]=np.linspace(a,b,8)
    json.dump({n:np.round(C*10).astype(int).ravel().tolist() for n,C in R.items()},open('data/axes-visceres.json','w'),separators=(',',':'))

if __name__=='__main__': ecrire(Geo(sys.argv[1]),{})
