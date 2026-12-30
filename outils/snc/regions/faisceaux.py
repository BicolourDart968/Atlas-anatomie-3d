"""Substance blanche : commissures, association, projection. Trajet et largeur des grands faisceaux d'après HCP1065 (Yeh 2022), par `faisceau`,
puis éventail de leurs terminaisons d'après la même carte, par `terminaisons`.
Voir outils/snc/generer.py."""
from formes import *
import formes

class Milieu:
    """Substance blanche, sans contrainte près du plan médian : les commissures y sont dans le corps calleux."""
    def __init__(s,W): s.W=W
    def __call__(s,p): return np.where(p[...,0]<13,-9,s.W(p))
    def grad(s,p): return s.W.grad(p)
def terminaisons(noms,M,garde,n=9,seuil=.35,loin=6.,pas=8.,filtre=None,r=.42):
    """Éventail des terminaisons : du volume M vers les parties de la carte HCP qu'il n'atteint pas, par les chemins les plus probables de la carte.
    Les brins se rejoignent en s'épaississant ; garde(p) dit où ils peuvent passer. Chaque bout est un point de la carte, rien n'est inventé."""
    from scipy.spatial import cKDTree
    from scipy.sparse.csgraph import dijkstra
    H_=formes.HCP;v=np.max([H_[a] for a in noms],0);v=v/v.max();h=float(H_['h']);I=np.argwhere(v>.12);X=I*h+H_['lo'];w=v[tuple(I.T)];ok=garde(X);X,w=X[ok],w[ok]
    t=cKDTree(M[0]);d=t.query(X)[0];p=cKDTree(X).query_pairs(h*1.75,output_type='ndarray');L=np.linalg.norm(X[p[:,0]]-X[p[:,1]],axis=1)/(.04+(w[p[:,0]]+w[p[:,1]])/2);src=np.flatnonzero(d<2.2);f=np.zeros(len(X));sol=[]
    but=(w>seuil)&(d>loin)&(filtre(X) if filtre else True)
    if not but.any() or not len(src): return M
    def arbre(c):
        G=coo_matrix((np.r_[c,c,np.full(len(src),1e-6)],(np.r_[p[:,0],p[:,1],np.full(len(src),len(X))],np.r_[p[:,1],p[:,0],src])),shape=(len(X)+1,)*2).tocsr();return dijkstra(G,indices=len(X),return_predecessors=True)
    dist=arbre(L)[0][:-1];g=np.where(but&np.isfinite(dist),d,-1);choix=[]
    while len(choix)<n and g.max()>loin: i=int(g.argmax());choix.append(i);g=np.where(np.linalg.norm(X-X[i],axis=1)<pas,-1,g)
    for i in choix:
        _,pr=arbre(np.where((f[p[:,0]]>0)&(f[p[:,1]]>0),L*.25,L));c=[];j=i
        while j>=0 and j<len(X): c.append(j);j=pr[j]
        if np.linalg.norm(np.diff(X[c],axis=0),axis=1).sum()<min(38,2.2*d[i]+6): f[c]+=1;sol.append(c) # un long détour passe par un autre faisceau
    B=[]
    for c in sol:
        q=np.concatenate([X[c],M[0][t.query(X[c[-1]])[1]][None]]);e=q[[0,-1]].copy();q=gaussian_filter(q,(2.2,0),mode='nearest');q[[0,-1]]=e;fl=np.r_[f[c],f[c[-1]]]
        if len(q)>3: B.append(tube(q,lambda u,fl=fl:r*np.sqrt(np.interp(u*(len(fl)-1),np.arange(len(fl)),fl))*(.55 if u<.02 else 1),6,pas=5))
    print('   terminaisons',noms[0],len(B),flush=True);return joindre([M,*B])
def construire(k):
    T,C,P,VL,HI_,W,z,Vx=k.T,k.C,k.P,k.VL,k.HI_,k.W,k.z,k.Vx
    # -- Substance blanche : commissures, association, projection
    Wm=Milieu(W)
    libre=lambda p,HI_=k.HI_:np.all([F(p)>1. for F in (VL,P,C,T,HI_)],0)&(W(p)<-.9)&(p[...,0]>4)
    fx=lambda n,g,o=(),avant=99,**q:terminaisons([n],fx0(n,g,o,**q),libre,filtre=lambda p:p[:,2]<avant)
    fx0=lambda n,g,o=(),**q:faisceau([n] if isinstance(n,str) else n,g,[(VL,.35),(P,.35),(C,.35),(T,.35),(k.HI_,.3),*o],[(Wm,.35)],**q)
    pose('Forceps minor','Forceps mineur (forceps frontal)','Forceps minor','Cerebral tracts',FIBRE_C,fx('Corpus_Callosum_Forceps_Minor',[(0,36,35.5),(6,37,36.5),(11,42,40),(16,45,48),(17,45,56),(15,46,65)],rmax=26,bouts=(.6,.6)))
    pose('Forceps major','Forceps majeur (forceps occipital)','Forceps major','Cerebral tracts',FIBRE_C,fx('Corpus_Callosum_Forceps_Major',[(0,26,-36),(8,27,-37.5),(17,29,-42),(24,28,-50),(24,28,-60),(20,29,-70),(15,30,-80)],rmax=22,bouts=(.6,.6)))
    pose('Tapetum','Tapetum','Tapetum corporis callosi','Cerebral tracts',(.40,.62,.42),grand(volume(lambda p:smax(.3-VL(p),VL(p)-1.35,.35-Vx(p),z(p)+20,-60-z(p),.4-C(p),.4-T(p),.3-HI_(p)),[14,2,-64],[44,44,-16],.8,1)))
    AS=dict(S=(.16,.42,.72),I=(.10,.58,.62),F=(.25,.30,.70),U=(.45,.62,.80))
    pose('Superior longitudinal fasciculus','Faisceau longitudinal supérieur (arqué)','Fasciculus longitudinalis superior','Cerebral tracts',AS['S'],joindre([fx('Superior_Longitudinal_Fasciculus1',[(10.4,57,-59),(13.8,54,-50),(16.1,53.1,-40),(15.3,51.2,-30),(12.8,53,-20),(11.2,59,-10),(11.5,63.5,0),(11.2,65,10),(13.4,62.2,20)],k=1.3),
        fx('Superior_Longitudinal_Fasciculus2',[(37,65,14),(39,65,0),(39,62,-14),(37,58,-30),(41,54,-46),(47,54,-60),(46,55,-72)],k=1.15),
        fx('Superior_Longitudinal_Fasciculus3',[(61,38,13),(56,44,3),(50,46,-8),(48,46,-20),(51,46,-32),(53,48,-44),(57,55,-56)],k=1.3)]))
    pose('Inferior longitudinal fasciculus','Faisceau longitudinal inférieur','Fasciculus longitudinalis inferior','Cerebral tracts',AS['I'],fx('Inferior_Longitudinal_Fasciculus',[(51,13,36),(52,14,24),(46,12,6),(42,14,-14),(38,15,-30),(33,17,-46),(29,15,-62),(20,8,-74),(17,6,-84)],k=1.3))
    pose('Inferior fronto-occipital fasciculus','Faisceau occipito-frontal (FOF)','Fasciculus occipitofrontalis inferior','Cerebral tracts',AS['F'],fx('Inferior_Fronto_Occipital_Fasciculus',[(31,33,64),(37,32,50),(33,33,36),(28,29,25),(35,20,12),(37,16,0),(38,17,-20),(35,17,-38),(29,17,-54),(19,9,-70),(13,2,-82)],k=1.3))
    pose('Uncinate fasciculus','Faisceau unciné','Fasciculus uncinatus','Cerebral tracts',AS['U'],fx('Uncinate_Fasciculus',[(17,28,60),(18,27,50),(22,25,40),(27,22,30),(34,17,20),(37,11,15),(39,7,20),(38,4,28),(37,2,37)],k=1.6,rmax=11,mini=1.7))
    cor=lambda n,u,d=3.:_cortex(mesh(n)[0],u,d)
    cr=[]
    for a in np.linspace(26,-18,13):
        for b,(dx,ln) in enumerate(((-.1,24),(.35,27),(.75,24))):
            o=np.array([17.5+1.6*b-.0*a,41.5-.02*(a-5)**2,a-.0]);d=np.array([dx,1,(a-5)/20]);d/=np.linalg.norm(d);cr.append(tube(vers(ecarter([o,o+d*ln*.5+[1.2*b,0,0],o+d*ln*.8+[1.3*b,-.6,0]],[(VL,1.),(C,.8)],[(W,1.)],pas=3),W),.55,5,pas=5))
    pose('Corona radiata','Corona radiata (couronne rayonnante de Reil)','Corona radiata','Cerebral tracts',(.80,.62,.36),joindre(cr))
    pose('Anterior thalamic radiation','Radiation thalamique antérieure','Radiatio thalamica anterior','Cerebral tracts',(.78,.50,.20),fx('Thalamic_Radiation_Anterior',[(8,30,7),(14,33,14.5),(19,37,22),(20,43,31),(21,43,40),(25,42,48),(26,41,56),(26,40,64)],k=1.25,rmax=22,bouts=(.45,None)))
    pose('Superior thalamic radiation','Radiation thalamique supérieure','Radiatio thalamica superior','Cerebral tracts',(.72,.34,.16),fx('Thalamic_Radiation_Superior',[(14.5,31,-4),(19,38,-3),(21.5,47,-1),(22,55,-2),(20,63,-5),(18,71,-7),(16,78,-6)],k=.95,rmax=40,bouts=(.6,None),avant=30))
    pose('Optic radiation','Radiation optique (de Gratiolet)','Radiatio optica','Cerebral tracts',(.88,.72,.15),joindre([tube(ecarter(A,[(VL,1.6),(P,1.)],[(W,1.2)],pas=4),.6,6,pas=4) for A in ([(21,13,-14),(29,17,-6),(37,14,-2),(41,12,-18),(38,12,-42),(24,11,-62),(12,14,-74)],[(21,13.5,-14),(30,19,-10),(38,17,-12),(40,16,-28),(36,16,-48),(23,14,-64),(12,16,-75)],[(21,14,-15),(30,21,-15),(37,20,-22),(38,20,-36),(33,20,-52),(21,18,-66),(11,20,-76)],[(21,14.5,-16),(29,23,-20),(35,24,-30),(35,24,-44),(29,24,-58),(19,22,-68),(11,23,-77)])]))
    pose('Acoustic radiation','Radiation auditive (d\'Arnold)','Radiatio acustica','Cerebral tracts',(.20,.60,.45),fibres(ecarter([(15.6,13.2,-15.5),(20,17.2,-14.8),(26.5,16.6,-13.6),(32.5,17.6,-18.8),(40,23.5,-23),(44,28,-21.5),(47.5,30.5,-14)],[(P,1.2),(VL,1.)],[],pas=3),.8,.4,6,.2,1.4,pas=3))
    py=[]
    for k,(cx,cy,cz) in enumerate(((13,74,-14),(22,78,-12),(32,72,-7),(41,62,-1),(47,52,4),(49,44,8))):
        j=5-k;b=1.1*(j-2.5) # la jambe (k = 0) est en arrière dans la capsule et en dehors dans le pied, la face en avant et en dedans
        py.append(tube(vers(np.array([(cx,cy,cz-4),(cx*.55+10,56,cz*.8-5),(23,42,-1.5-2.4*j),(21.6,30,1.2-2.4*j),(18.6,20,3.-1.5*j),(15.3+b*.6,10,4.4-1.1*j),(9.6+b*.8,0,2.6-.5*j),(6.4+b*.7,-12,.4-.4*j),(4+b*.4,-22,-6),(3.4+b*.35,-32,-12),(2+b*.25,-41,-17),(-1.5-b*.2,-48,-21),(-4-b*.2,-56,-24)],float)[::-1],W),.62,6,pas=5))
    pose('Pyramidal tract (cortex to medulla)','Faisceau pyramidal (du cortex au bulbe)','Tractus pyramidalis','Cerebral tracts',FIBRE_P,terminaisons(['Corticospinal_Tract'],joindre(py),libre,8,filtre=lambda p:p[:,1]>45))
SOURCES={n:'hcp' for n in ('Forceps minor','Forceps major','Superior longitudinal fasciculus','Inferior longitudinal fasciculus','Inferior fronto-occipital fasciculus','Uncinate fasciculus','Anterior thalamic radiation','Superior thalamic radiation','Arcuate fasciculus','Posterior thalamic radiation')} # les deux dernières : complements.py
