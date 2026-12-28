"""Structures du système nerveux central absentes du modèle, reconstruites d'après la synthèse (cours 4 à 10) et calées sur les
structures voisines du modèle : capsules, claustrum, insula, noyaux du thalamus, faisceaux, veines profondes, artères striées…

  node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous,arteries,veins,visceral
  python outils/snc/generer.py DOSSIER        écrit data/snc.json, data/snc-vaisseaux.json et complète data/index.json

Coordonnées de travail : mm, x vers la gauche, y - 1600, z vers l'avant. Seul le côté gauche est construit, le droit est son miroir.
Champs : distance signée (négative dedans) des structures du modèle, sur une grille de 0,7 mm (en cache dans DOSSIER/snc.npz).
"""
import sys,os,json,base64,struct,time
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import distance_transform_edt as edt,map_coordinates,gaussian_filter
from scipy.sparse import coo_matrix,diags
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','hors-os'))
from hors_os import Geo,par
D=sys.argv[1] if len(sys.argv)>1 else ''
G=Geo(D) if D else None
T0=time.time();H=.7;LO=np.array([-5.6,-45,-80.]);HI=np.array([58.,70,62]);N=np.ceil((HI-LO)/H).astype(int)+1
CHAMPS=['Thalamus.l','Caudate nucleus.l','Putamen.l','Globus pallidus.l','Third ventricle','Lateral ventricle.l','Corpus callosum','Fornix.l','Red nucleus.l','Base of peduncle.l','Midbrain.l','Hippocampus.l','White matter of telencephalon.l','Stria terminalis.l','Pons.l','Medulla oblongata.l','Optic tract.l','Amygdaloid body.l']
def mesh(i): return G.V(i)*1000-np.array([0,1600,0]),G.F(i)
def voxel(i):
    V,F=mesh(i);m=sum(par(V,F,LO,H,N,a) for a in range(3))>=2
    return gaussian_filter((edt(~m)-edt(m)).astype(np.float32)*H,.7).astype(np.float16)

# ---- Champs, surfaces et tubes
class Champ:
    def __init__(s,a): s.a=a.astype(np.float32)
    def __call__(s,p): return map_coordinates(s.a,((np.asarray(p,float)-LO)/H).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
    def grad(s,p):
        g=np.stack([s(p+e)-s(p-e) for e in np.eye(3)*.8],-1);return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-6)
def lisser(V,F,n,k=.5):
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V),)*2).tocsr();A.data[:]=1
    A=diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(n): V=V+k*(A@V-V)
    return V
GR={}
def memo(f):
    """Garde le dernier résultat : les structures d'une même boîte partagent la même grille de points."""
    d=[None,None]
    def g(p):
        if d[0] is not p: d[:]=[p,f(p)] # p est gardé, son identité reste donc unique
        return d[1]
    return g
def volume(f,lo,hi,h,n=2):
    """Surface f=0 (surface nets) dans la boîte lo..hi, pas h ; f : points (…,3) -> champ, négatif dedans."""
    cle=(*lo,*hi,h);lo=np.asarray(lo,float)
    if cle not in GR: GR.clear();GR[cle]=np.stack(np.meshgrid(*[np.arange(a,b+h,h) for a,b in zip(lo,hi)],indexing='ij'),-1)
    P=GR[cle];pres=np.kron(f(P[::3,::3,::3])<4*h,np.ones((3,3,3),bool))[:P.shape[0],:P.shape[1],:P.shape[2]];d=np.full(np.array(P.shape[:3])+2,9.);d[1:-1,1:-1,1:-1][pres]=f(P[pres]);lo=lo-h
    s=d<0;c=np.array(d.shape)-1;q=np.zeros((*c,3));m=np.zeros(c);K=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    v=lambda a,o:a[o[0]:a.shape[0]-1+o[0],o[1]:a.shape[1]-1+o[1],o[2]:a.shape[2]-1+o[2]]
    for a in K:
        for b in K:
            if sum(b)-sum(a)==1 and all(y>=x for x,y in zip(a,b)):
                x=v(s,a)!=v(s,b);da,db=v(d,a)[x],v(d,b)[x];t=da/(da-db);q[x]+=np.array(a)+t[:,None]*(np.array(b)-np.array(a));m[x]+=1
    on=m>0;I=-np.ones(c,int);I[on]=np.arange(on.sum());V=(q[on]/m[on][:,None]+np.argwhere(on))*h+lo;F=[]
    for a in range(3):
        u,w=(a+1)%3,(a+2)%3;s0=np.moveaxis(s,(a,u,w),(0,1,2));J=np.moveaxis(I,(a,u,w),(0,1,2));x=s0[:-1,1:-1,1:-1]!=s0[1:,1:-1,1:-1];i,j,k=np.nonzero(x);r=s0[i,j+1,k+1]
        A,B,C,E=J[i,j,k],J[i,j+1,k],J[i,j+1,k+1],J[i,j,k+1];Q=np.where(r[:,None],np.stack([A,B,C,E],1),np.stack([A,E,C,B],1));F+=[Q[:,[0,1,2]],Q[:,[0,2,3]]]
    F=np.concatenate(F);assert len(F),'surface vide';V=lisser(V,F,n);return reduire(V,F,int(120+.9*aire(V,F)))
def courbe(P,pas=2.):
    P=np.asarray(P,float)
    if len(P)<3: P=np.stack([P[0],(P[0]+P[-1])/2,P[-1]])
    Q=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,e=Q[i-1:i+3];n=max(2,int(np.ceil(np.linalg.norm(c-b)/pas)));t=np.linspace(0,1,n,endpoint=False)[:,None]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-e)*t**2+(3*b-a-3*c+e)*t**3))
    o=np.concatenate(o+[P[-1:]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];u=np.linspace(0,s[-1],max(3,int(np.ceil(s[-1]/pas))+1))
    return np.stack([np.interp(u,s,o[:,k]) for k in range(3)],1)
def reduire(V,F,cible):
    """Simplification par quadriques : à chaque tour, contracte ensemble les arêtes les moins coûteuses de leur voisinage."""
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(n,axis=1);n/=np.maximum(ar,1e-12)[:,None];p=np.c_[n,-np.einsum('ij,ij->i',n,V[F[:,0]])];q=np.einsum('ij,ik->ijk',p,p)*ar[:,None,None];Q=np.zeros((len(V),4,4))
    for k in range(3): np.add.at(Q,F[:,k],q)
    for _ in range(80):
        if len(F)<=cible: break
        E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);a,b=E.T;q=Q[a]+Q[b];m=(V[a]+V[b])/2;l=1e-3*np.trace(q[:,:3,:3],axis1=1,axis2=2)[:,None,None]+1e-9
        x=np.linalg.solve(q[:,:3,:3]+l*np.eye(3),(-q[:,:3,3]+l[:,0]*m)[:,:,None])[:,:,0];h=np.c_[x,np.ones(len(x))];c=np.einsum('ij,ijk,ik->i',h,q,h)+1e-4*((V[a]-V[b])**2).sum(1)
        A=coo_matrix((np.ones(2*len(E)),(np.r_[a,b],np.r_[b,a])),shape=(len(V),)*2).tocsr();c[np.asarray(A[a].multiply(A[b]).sum(1)).ravel()!=2]=np.inf
        r=np.empty(len(E));r[np.argsort(c)]=np.arange(len(E));r[~np.isfinite(c)]=1e12;v=np.full(len(V),1e12);np.minimum.at(v,a,r);np.minimum.at(v,b,r);w=v.copy();np.minimum.at(w,a,v[b]);np.minimum.at(w,b,v[a])
        ok=(r<1e12)&(r==np.minimum(w[a],w[b]))&(r<len(E)*.5);ok&=r<=np.sort(np.r_[r[ok],1e13])[min(ok.sum(),max(1,(len(F)-cible)//2))]
        e=np.full(len(V),-1);e[a[ok]]=np.flatnonzero(ok);e[b[ok]]=np.flatnonzero(ok);K=e[F];U=np.where((K>=0)[:,:,None],x[K],V[F]);reste=np.ones(len(F),bool)
        for i,j in((0,1),(1,2),(2,0)): reste&=~((K[:,i]>=0)&(K[:,i]==K[:,j]))
        n0=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n1=np.cross(U[:,1]-U[:,0],U[:,2]-U[:,0]);z=reste&(np.einsum('ij,ij->i',n0,n1)<.3*np.linalg.norm(n0,axis=1)*np.linalg.norm(n1,axis=1));ok[K[z][K[z]>=0]]=False
        if not ok.any(): break
        M=np.arange(len(V));M[b[ok]]=a[ok];V=V.copy();V[a[ok]]=x[ok];Q[a[ok]]=q[ok];F=M[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]
    u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(-1,3)
def aire(V,F): return np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum()/2
def repere(P,v=None):
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);n=np.array(v if v is not None else [0,1,0] if abs(T[0,1])<.8 else [1,0,0],float);A=[]
    for t in T: n=n-t*(n@t);n/=np.linalg.norm(n);A.append(n)
    A=np.array(A);return A,np.cross(T,A)
def tube(P,r,k=7,plat=1.,v=None,pas=2.):
    """Tube fermé le long de P ; r : rayon, ou fonction de t (0..1) ; plat : rapport du second rayon ; v : direction du premier."""
    P=courbe(P,pas);n=len(P);A,B=repere(P,v);t=np.linspace(0,1,n);R=(np.array([r(x) for x in t]) if callable(r) else np.full(n,float(r)))[:,None,None];w=np.arange(k)*2*np.pi/k
    V=(P[:,None]+R*(np.cos(w)[None,:,None]*A[:,None]+plat*np.sin(w)[None,:,None]*B[:,None])).reshape(-1,3);V=np.concatenate([V,P[:1],P[-1:]]);F=[]
    for i in range(n-1):
        for j in range(k): a,b=i*k+j,i*k+(j+1)%k;F+=[(a,b,a+k),(b,b+k,a+k)]
    for j in range(k): F+=[(n*k,(j+1)%k,j),(n*k+1,(n-1)*k+j,(n-1)*k+(j+1)%k)]
    return V,np.array(F)
def fibres(P,R,r=.45,k=6,f0=0.,f1=0.,plat=1.,v=None,pas=4.):
    """Faisceau : une fibre au centre, k autour à la distance R, qui s'écartent aux bouts (f0, f1)."""
    P=courbe(P,pas);A,B=repere(P,v);t=np.linspace(0,1,len(P));e=(R*(1+f0*(1-t)**4+f1*t**4))[:,None];o=[tube(P,r,5,pas=pas)]
    for w in np.arange(k)*2*np.pi/k: o.append(tube(P+e*(np.cos(w)*A+plat*np.sin(w)*B),r,5,pas=pas))
    return joindre(o)
def joindre(M):
    V,F,n=[],[],0
    for v,f in M: V.append(v);F.append(f+n);n+=len(v)
    return np.concatenate(V),np.concatenate(F)
def ecarter(P,dehors=(),dedans=(),n=60,pas=2.):
    """Repousse un trajet hors des structures (champ, marge), ou le garde dedans ; bouts fixes."""
    P=courbe(P,pas);E=P[[0,-1]].copy()
    for _ in range(n):
        for c,m in dehors: d=np.maximum(m-c(P),0);P=P+(np.minimum(d,1.)[:,None])*c.grad(P)
        for c,m in dedans: d=np.maximum(c(P)+m,0);P=P-(np.minimum(d,1.)[:,None])*c.grad(P)
        P[1:-1]+=.35*((P[:-2]+P[2:])/2-P[1:-1]);P[[0,-1]]=E
    return P
smax=lambda *a:np.max(a,0)
def ell(c,r,R=np.eye(3)):
    c,r=np.array(c,float),np.array(r,float);return lambda p:(np.linalg.norm(((p-c)@R.T)/r,axis=-1)-1)*r.min()
def rot(ax,deg):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a);i,j=[(1,2),(2,0),(0,1)][ax];M=np.eye(3);M[i,i]=M[j,j]=c;M[i,j]=s;M[j,i]=-s;return M
def boule(c,r,R=np.eye(3),h=None):
    m=max(r)+1;return volume(ell(c,r,R),np.array(c)-m,np.array(c)+m,h or min(r)/2.2,1)

# ---- Structures : S = [nom anglais, français, latin, groupe, système, couleur, côté (1 paire, 0 médiane), sommets, faces]
S=[]
def pose(en,fr,la,gr,co,M,cote=1,sy='nervous'): S.append((en,fr,la,gr,sy,co,cote,*M));print('%-44s %6d tri  %5.1f s'%(en,len(M[1]),time.time()-T0),flush=True)
FIBRE_P,FIBRE_A,FIBRE_C=(.80,.42,.10),(.16,.42,.72),(.24,.55,.30);CAPS=(.78,.66,.42);VEINE,ARTERE=(.10,.22,.55),(.65,.05,.04)
def construire(c):
    T,C,P,Gp,V3,VL,CC,FX,NR,PC,ME,HI_,W,ST,PO,MO,OT,AM=(c[k] for k in CHAMPS)
    x,y,z=(lambda p:p[...,0]),(lambda p:p[...,1]),(lambda p:p[...,2])
    L=Champ(np.minimum(P.a,Gp.a));Ly=Champ(np.gradient(L.a,H,axis=1));Tx=Champ(np.gradient(T.a,H,axis=0));Vx=Champ(np.gradient(VL.a,H,axis=0));M=lambda p:np.minimum(T(p)-1.5,C(p));box=([2,9,-28],[40,48,38])
    # -- Capsule interne : entre le noyau lenticulaire (latéral) et le noyau caudé et le thalamus (médiaux), coudée au genou
    ci=memo(lambda p:smax(.55-M(p),.6-L(p),M(p)+L(p)-7.8-.6*np.maximum(y(p)-34,0),(-.72-Ly(p))*3,17.5-y(p),y(p)-45,.5-VL(p),.5-CC(p),.4-ST(p),.6-OT(p),6.8-x(p)))
    for en,fr,la,f in (('Anterior limb of internal capsule','Bras antérieur de la capsule interne','Crus anterius capsulae internae',lambda p:13.4-z(p)),
        ('Genu of internal capsule','Genou de la capsule interne','Genu capsulae internae',lambda p:np.maximum(z(p)-13,8.4-z(p))),
        ('Posterior limb of internal capsule','Bras postérieur de la capsule interne','Crus posterius capsulae internae',lambda p:z(p)-8)):
        pose(en,fr,la,'Internal capsule',{'A':(.80,.60,.28),'G':(.80,.36,.20),'P':(.72,.66,.48)}[en[0]],volume(lambda p:np.maximum(ci(p),f(p)),*box,.8))
    # -- Du putamen au cortex de l'insula : capsule externe, claustrum, capsule extrême, puis l'insula posée sur la substance blanche
    q=memo(lambda p:L(p)/np.maximum(L(p)-W(p),.4));dom=lambda p,a,b:(np.hypot((y(p)-29-.12*(z(p)-6))/a,(z(p)-7)/b)-1)*a
    def lame(a,b,ry,rz,u,w): return lambda p:smax((a-q(p))*4.5,(q(p)-b)*4.5,dom(p,ry,rz),W(p)+.1,.6-L(p),24-x(p),L(p)-u,-w-W(p))
    for en,fr,la,gr,co,a in (('External capsule','Capsule externe','Capsula externa','Cerebral tracts',CAPS,(.06,.33,13,20,2.2,99)),('Claustrum','Claustrum (avant-mur)','Claustrum','Corpus striatum',(.62,.22,.10),(.38,.66,11.5,18,4.5,99)),('Extreme capsule','Capsule extrême','Capsula extrema','Cerebral tracts',(.70,.62,.50),(.71,.97,13,20,9,1.9))):
        pose(en,fr,la,gr,co,volume(lame(*a),[24,12,-20],[46,46,34],.6,1))
    def ins(p):
        a=np.arctan2(y(p)-13,z(p)-24+.0);a=np.degrees(a) # rayons issus du limen de l'insula, en bas et en avant
        g=np.zeros(a.shape)
        for s,w in ((58,4),(82,4),(108,6),(131,4)): g=np.maximum(g,np.exp(-((a-s)/w)**2))
        r=np.clip(np.hypot(y(p)-13,z(p)-24)/10-.35,0,1);return smax(.15-W(p),W(p)-3.1+1.7*g*r,dom(p,16.5,25)*.6,30-x(p),L(p)-13,2.8-L(p))
    pose('Insular lobe','Lobe de l\'insula (insula de Reil)','Lobus insularis','Insula',(.80,.36,.42),volume(ins,[28,8,-22],[48,50,36],.8,1))
    # -- Globe pâle : le bloc du modèle, coupé en deux par la lame médullaire interne, parallèle au putamen. Le segment interne manque en avant.
    lm=lambda p:P(p)-4.6-.9*np.maximum(z(p)-9,0)
    for en,fr,la,co,f in (('External segment of globus pallidus','Globe pâle externe','Globus pallidus lateralis',(.62,.46,.20),lambda p:lm(p)+.25),('Internal segment of globus pallidus','Globe pâle interne','Globus pallidus medialis',(.88,.76,.45),lambda p:.25-lm(p))):
        pose(en,fr,la,'Lentiform nucleus',co,volume(lambda p:np.maximum(Gp(p),f(p)),[10,15,-11],[32,38,24],.6,1))
    # -- Noyaux du thalamus, de part et d'autre de la lame médullaire interne
    a0,a1=np.array([16.5,24,-22.]),np.array([6.5,28,8.]);ax=a1-a0;Lg=np.linalg.norm(ax);ax/=Lg;la_=np.cross([0,1,0],ax);la_/=np.linalg.norm(la_);la_*=np.sign(la_[0]);up=np.cross(ax,la_);up*=np.sign(up[1])
    t=lambda p:((p-a0)@ax)/Lg;l=lambda p:(p-a0)@la_;h=lambda p:(p-a0)@up;e=.28;pl=lambda f,k=1.:lambda p:f(p)*k
    noy=[('Anterior nuclei of thalamus','Noyaux antérieurs du thalamus','Nuclei anteriores thalami',(.85,.70,.15),lambda p:smax((.80-t(p))*Lg+e,-1.2-h(p)+e)),
     ('Mediodorsal nucleus of thalamus','Noyau dorso-médian du thalamus','Nucleus mediodorsalis thalami',(.72,.30,.12),lambda p:smax((t(p)-.80)*Lg+e,(.28-t(p))*Lg+e,l(p)+.4+e,np.hypot((t(p)-.40)*Lg,h(p)+3.5)*-1+2.9)),
     ('Centromedian nucleus','Noyau intralaminaire (centre médian)','Nucleus centromedianus thalami',(.95,.92,.60),lambda p:smax(np.hypot(np.hypot((t(p)-.40)*Lg,h(p)+3.5),l(p)+1.5)-2.5,.2-0*l(p)-.5)),
     ('Ventral anterior nucleus of thalamus','Noyau ventral antérieur du thalamus','Nucleus ventralis anterior thalami',(.20,.55,.62),lambda p:smax((.68-t(p))*Lg+e,-l(p)-.4+e,np.where(t(p)>.80,h(p)+1.2+e,-9))),
     ('Ventral lateral nucleus of thalamus','Noyau ventral latéral du thalamus','Nucleus ventralis lateralis thalami',(.20,.42,.75),lambda p:smax((t(p)-.68)*Lg+e,(.50-t(p))*Lg+e,-l(p)-.4+e)),
     ('Ventral posterolateral nucleus','Noyau ventro-postéro-latéral du thalamus','Nucleus ventralis posterolateralis thalami',(.35,.22,.62),lambda p:smax((t(p)-.50)*Lg+e,(.28-t(p))*Lg+e,3.6-l(p)+e)),
     ('Ventral posteromedial nucleus','Noyau ventro-postéro-médial du thalamus','Nucleus ventralis posteromedialis thalami',(.60,.25,.60),lambda p:smax((t(p)-.50)*Lg+e,(.28-t(p))*Lg+e,l(p)-3.6+e,-l(p)-.4+e,2.9-np.hypot(np.hypot((t(p)-.40)*Lg,h(p)+3.5),l(p)+1.5))),
     ('Pulvinar','Pulvinar','Pulvinar thalami',(.42,.60,.25),lambda p:(t(p)-.28)*Lg+e)]
    for en,fr,la,co,f in noy: pose(en,fr,la,'Thalamic nuclei',co,volume(lambda p:np.maximum(T(p)+.85,f(p)),[0,13,-29],[26,39,13],.8))
    pose('Reticular nucleus of thalamus','Noyau réticulaire du thalamus','Nucleus reticularis thalami','Thalamic nuclei',(.75,.55,.45),volume(lambda p:smax(.5-T(p),T(p)-1.95,.3-Tx(p),19-y(p),y(p)-34,z(p)-7),[4,16,-26],[28,37,10],.6,1))
    # -- Diencéphale et région sous-thalamique
    pose('Interthalamic adhesion','Adhésion interthalamique','Adhesio interthalamica','Diencephalon',(.75,.38,.18),tube([(-3.8,26.2,2),(0,26.2,2),(3.8,26.2,2)],lambda t:2.1+1.2*(2*t-1)**2,12,pas=1),0)
    pose('Subthalamic nucleus','Noyau subthalamique (de Luys)','Nucleus subthalamicus','Subthalamus',(.75,.12,.10),boule((10.6,14.2,3.2),(4.6,1.5,2.9),rot(2,14)@rot(1,25)))
    pose('Zona incerta','Zona incerta','Zona incerta','Subthalamus',(.88,.62,.20),boule((9.2,16.5,2.2),(4.6,.75,3.6),rot(2,8)@rot(1,25)))
    pose('Substantia nigra','Substance noire (locus niger)','Substantia nigra','Midbrain',(.05,.05,.07),volume(lambda p:smax(ME(p)+.7,PC(p)-2.9,.7-PC(p),2.8-y(p),y(p)-12.8,3.2-x(p),.9-NR(p)),[1,0,-14],[20,15,11],.6))
    pose('Habenular commissure','Commissure interhabénulaire','Commissura habenularum','Diencephalon',FIBRE_C,tube([(-3.4,19.4,-17.6),(0,19.9,-19.4),(3.4,19.4,-17.6)],.7,8,pas=1),0)
    pose('Lamina terminalis','Lame terminale','Lamina terminalis','Diencephalon',(.80,.62,.50),volume(lambda p:smax(np.abs(z(p)-(15.2+.16*(24-y(p))-.05*x(p)**2))-.42,np.abs(x(p))-3.4,14.6-y(p),y(p)-23.6),[-5,13,11],[5,25,19],.4,1),0)
    for en,fr,la,p0,r in (('Preoptic nucleus','Noyau préoptique','Nucleus preopticus',(2.6,19.6,14.6),1.3),('Supraoptic nucleus','Noyau supraoptique','Nucleus supraopticus',(5.4,16.2,13.6),1.),('Paraventricular nucleus of hypothalamus','Noyau paraventriculaire','Nucleus paraventricularis hypothalami',(1.9,20.6,11),1.2),
        ('Anterior nucleus of hypothalamus','Noyau antérieur de l\'hypothalamus','Nucleus anterior hypothalami',(3.2,17.2,12.6),1.2),('Dorsomedial nucleus of hypothalamus','Noyau dorso-médian de l\'hypothalamus','Nucleus dorsomedialis hypothalami',(2.6,17,8.8),1.3),('Ventromedial nucleus of hypothalamus','Noyau ventro-médian de l\'hypothalamus','Nucleus ventromedialis hypothalami',(2.6,13.8,10.2),1.3),
        ('Arcuate nucleus','Noyau arqué (infundibulaire)','Nucleus arcuatus',(1.4,11.4,11.4),.9),('Posterior nucleus of hypothalamus','Noyau postérieur de l\'hypothalamus','Nucleus posterior hypothalami',(2.4,17,5.8),1.2),('Lateral hypothalamic area','Noyau latéral de l\'hypothalamus','Area hypothalamica lateralis',(6.4,17.4,9.6),2.)):
        k=sum(map(ord,en))%5;pose(en,fr,la,'Hypothalamic nuclei',[(.80,.25,.20),(.20,.50,.70),(.85,.65,.15),(.35,.60,.30),(.55,.30,.65)][k],boule(p0,(r*.8,r,r*1.25)))
    # -- Système limbique
    zz=np.linspace(-24,9,18);V,F=mesh('Hippocampus.l');o=[]
    for a in zz: s=V[np.abs(V[:,2]-a)<1.2];i=(s@np.array([-.75,-.66,0])).argmax();o.append(s[i])
    o=lisser_ligne(np.array(o),4)
    pose('Dentate gyrus','Gyrus denté (corps godronné)','Gyrus dentatus','Limbic lobe',(.55,.75,.35),tube(o,lambda t:(1.15+.35*np.cos(t*2*np.pi*17))*min(1,.4+6*t,.4+6*(1-t)),8,pas=.75))
    V,F=mesh('Corpus callosum');zz=np.linspace(-40,36,30)
    def dessus(x0,d): 
        s=np.concatenate([V[np.abs(V[:,0]-x0)<2.5]]);c0=np.array([26,-2.]);an=np.radians(np.linspace(1,190,32));o=[]
        for w in an:
            u=np.array([np.sin(w),np.cos(w)]);r=(s[:,[1,2]]-c0);v=r@u;m=np.abs(r@np.array([-u[1],u[0]]))<2.2;o.append([x0,*(c0+u*(v[m].max()+d))])
        return lisser_ligne(np.array(o),3)
    pose('Longitudinal striae','Stries longitudinales (nerfs de Lancisi)','Striae longitudinales','Limbic lobe',FIBRE_A,joindre([tube(dessus(1.3,.45)[1:-2],.4,6),tube(dessus(5.,.45)[1:-2],.4,6)]))
    cg=dessus(7.,4.5);cg=np.concatenate([[(6,19,30)],cg,[(16,14,-42),(22,8,-28),(24,4,-10),(24,2,4)]]);pose('Cingulum','Faisceau du cingulum','Cingulum','Cerebral tracts',(.55,.25,.60),fibres(cg,1.5,.6,4,.5,.4,pas=5.))
    pose('Mammillothalamic tract','Faisceau mamillo-thalamique (de Vicq d\'Azyr)','Fasciculus mammillothalamicus','Cerebral tracts',(.85,.20,.45),tube([(3.2,14,5),(3.8,18,3.6),(5,23,4.2),(6.4,28.5,6)],.7,8,pas=1.5))
    # -- Substance blanche : commissures, association, projection
    pose('Forceps minor','Forceps mineur (forceps frontal)','Forceps minor','Cerebral tracts',FIBRE_C,joindre([tube([(0,b,38),(7,b+.3,40),(14+k,b+d*.5,47),(19+2*k,b+d,58)],.6,6,pas=4) for k,(b,d) in enumerate([(31,-6),(34,-2),(37,3),(40,8),(43,14)])]))
    pose('Forceps major','Forceps majeur (forceps occipital)','Forceps major','Cerebral tracts',FIBRE_C,joindre([tube([(0,b,-41),(8,b,-44),(16+k*.6,b+d*.4,-56),(14+k,b+d,-74)],.6,6,pas=4) for k,(b,d) in enumerate([(23,-7),(26,-5),(29,-2),(32,2),(35,6)])]))
    pose('Tapetum','Tapetum','Tapetum corporis callosi','Cerebral tracts',(.40,.62,.42),volume(lambda p:smax(.3-VL(p),VL(p)-1.35,.35-Vx(p),z(p)+24,-56-z(p),.4-C(p),.4-T(p),.3-HI_(p)),[14,2,-60],[44,44,-20],.8,1))
    dw=lambda A,m=3.:ecarter(A,[(P,2.4),(VL,2.6),(C,2.4),(T,2.4)],[(W,m)],pas=4)
    for en,fr,la,A,kw in (('Superior longitudinal fasciculus','Faisceau longitudinal supérieur (arqué)','Fasciculus longitudinalis superior',[(37,42,36),(38,49,20),(39,51,0),(41,49,-18),(44,41,-33),(46,28,-36),(48,16,-26),(48,9,-10)],{}),
        ('Inferior longitudinal fasciculus','Faisceau longitudinal inférieur','Fasciculus longitudinalis inferior',[(36,-2,18),(42,1,0),(43,4,-22),(39,8,-44),(30,12,-62),(21,14,-78)],{}),
        ('Inferior fronto-occipital fasciculus','Faisceau occipito-frontal (FOF)','Fasciculus occipitofrontalis inferior',[(24,24,52),(28,18,36),(35,17,20),(37,17,0),(38,18,-22),(36,20,-44),(28,20,-62),(18,22,-78)],{}),
        ('Uncinate fasciculus','Faisceau unciné','Fasciculus uncinatus',[(20,12,46),(26,13,34),(33,14,23),(37,9,15),(38,1,14),(36,-7,20)],{})):
        pose(en,fr,la,'Cerebral tracts',{'S':(.16,.42,.72),'I':(.10,.58,.62) if 'fronto' not in en else (.25,.30,.70),'U':(.45,.62,.80)}[en[0]],fibres(dw(A),1.7,.5,6,.9,.9))
    cor=lambda n,u,d=3.:_cortex(mesh(n)[0],u,d)
    cr=[]
    for a in np.linspace(24,-14,9):
        for b,(dx,ln) in enumerate(((-.1,24),(.35,27),(.75,24))):
            o=np.array([17.5+1.6*b-.0*a,41.5-.02*(a-5)**2,a-.0]);d=np.array([dx,1,(a-5)/20]);d/=np.linalg.norm(d);cr.append(tube([o,o+d*ln*.5+[1.2*b,0,0],o+d*ln+[1.5*b,-1,0]],.55,5,pas=5))
    pose('Corona radiata','Corona radiata (couronne rayonnante de Reil)','Corona radiata','Cerebral tracts',(.80,.62,.36),joindre(cr))
    pose('Anterior thalamic radiation','Radiation thalamique antérieure','Radiatio thalamica anterior','Cerebral tracts',(.78,.50,.20),fibres([(9,29,9),(14,31,15),(19.2,32,24),(21,33,36),(22,35,50)],1.1,.45,6,.2,3.5))
    pose('Superior thalamic radiation','Radiation thalamique supérieure','Radiatio thalamica superior','Cerebral tracts',(.72,.34,.16),joindre([fibres([(14.5,32,a),(18.5,38,a-1),(22,50,a-4+k*2),(25,66,a-8+k*5)],.8,.42,4,.1,2.5) for k,a in enumerate((2,-6))]))
    pose('Optic radiation','Radiation optique (de Gratiolet)','Radiatio optica','Cerebral tracts',(.88,.72,.15),joindre([tube(ecarter(A,[(VL,1.6),(P,1.)],[(W,1.2)],pas=4),.6,6,pas=4) for A in ([(21,13,-14),(29,17,-6),(37,14,-2),(41,12,-18),(38,12,-42),(24,11,-62),(12,14,-74)],[(21,13.5,-14),(30,19,-10),(38,17,-12),(40,16,-28),(36,16,-48),(23,14,-64),(12,16,-75)],[(21,14,-15),(30,21,-15),(37,20,-22),(38,20,-36),(33,20,-52),(21,18,-66),(11,20,-76)],[(21,14.5,-16),(29,23,-20),(35,24,-30),(35,24,-44),(29,24,-58),(19,22,-68),(11,23,-77)])]))
    pose('Acoustic radiation','Radiation auditive (d\'Arnold)','Radiatio acustica','Cerebral tracts',(.20,.60,.45),fibres([(15.5,12.5,-13),(24,18,-15),(33,24,-16),(41,29,-15),(47,31,-13)],1.,.45,6,.1,2.2))
    py=[]
    for k,(cx,cy,cz) in enumerate(((13,74,-14),(22,78,-12),(32,72,-7),(41,62,-1),(47,52,4),(49,44,8))):
        a=5.5-2.1*k;b=1.1*(k-2.5)
        py.append(tube([(cx,cy,cz),(cx*.55+9,56,cz*.6),(20.5,42,1-1.3*k),(18.3,30,3.5-1.5*k),(15.6,20,3.6-1.2*k),(12.5+b*.8,10,4.2-.7*k),(8+b*.8,0,4.6-.5*k),(6+b*.7,-12,1.5-.3*k),(4+b*.4,-22,-6),(3.4+b*.35,-32,-12),(2+b*.25,-41,-17),(-1.5-b*.2,-48,-21),(-4-b*.2,-56,-24)],.62,6,pas=5))
    pose('Pyramidal tract (cortex to medulla)','Faisceau pyramidal (du cortex au bulbe)','Tractus pyramidalis','Cerebral tracts',FIBRE_P,joindre(py))
    # -- Cervelet et tronc cérébral
    pose('Middle cerebellar peduncle','Pédoncule cérébelleux moyen','Pedunculus cerebellaris medius','Cerebellar peduncles',(.72,.60,.46),tube([(13.5,-10,-7),(18.5,-11.5,-13),(20.5,-13.5,-20),(20,-15,-28),(19,-16,-35)],lambda t:6.3-1.5*t,14,.72,(0,1,0)))
    pose('Inferior cerebellar peduncle','Pédoncule cérébelleux inférieur','Pedunculus cerebellaris inferior','Cerebellar peduncles',(.62,.55,.40),tube([(6.6,-34,-22.5),(9,-27,-22),(12,-20.5,-22),(14.2,-16.5,-26),(13.5,-15.5,-32)],lambda t:2.2+.5*t,10,.8))
    def den(p):
        d=ell((13.4,-14.8,-41),(5.4,3.8,7.6),rot(1,18))(p);w=np.arctan2(p[...,1]+14.8,p[...,0]-13.4);return d+.42*np.sin(9*w)*np.clip(d+3,0,1)+.3*np.sin(p[...,2]*1.9)
    pose('Dentate nucleus','Noyau denté (olive cérébelleuse)','Nucleus dentatus','Cerebellar nuclei',(.72,.35,.15),volume(den,[5,-21,-52],[22,-8,-30],.7,1))
    pose('Emboliform nucleus','Noyau emboliforme','Nucleus emboliformis','Cerebellar nuclei',(.85,.60,.20),boule((8,-11.8,-39),(1.1,1.5,3.6),rot(1,14)))
    pose('Globose nucleus','Noyau globuleux','Nucleus globosus','Cerebellar nuclei',(.45,.60,.30),joindre([boule((5.6,-12,-37.5),(1.1,1.3,1.8)),boule((5.7,-12.4,-41.5),(1.1,1.2,1.6))]))
    pose('Fastigial nucleus','Noyau du toit (fastigial)','Nucleus fastigii','Cerebellar nuclei',(.70,.20,.20),boule((2.4,-10.6,-38.5),(1.4,1.5,2.6)))
    pose('Brachium of inferior colliculus','Bras du colliculus inférieur','Brachium colliculi inferioris','Tectum of midbrain',(.70,.60,.45),tube([(6.5,8.6,-17.6),(10,10,-16.6),(13.4,11.6,-14.4)],1.1,8,.6))
    # -- Veines profondes
    Ve=lambda *a:pose(*a,1,'veins');gr='Deep cerebral veins'
    vs=ecarter([(17.5,29,-20.5),(14.6,35.5,-13),(11.6,38.6,-5),(8.6,36.8,3),(5,32.5,8.6),(2.6,30.8,10)],[(T,.75),(C,.75)])
    Ve('Thalamostriate vein','Veine thalamo-striée','Vena thalamostriata superior',gr,VEINE,tube(vs,.7,8))
    Ve('Superior choroid vein','Veine choroïdienne supérieure','Vena choroidea superior',gr,VEINE,tube(ecarter([(15,31.5,-22),(9.5,36.6,-14),(6.4,38.4,-4),(4,35.5,4.5),(2.4,31.4,9.4)],[(T,1.),(FX,.7)]),.45,7))
    Ve('Anterior vein of septum pellucidum','Veine du septum pellucidum','Vena anterior septi pellucidi',gr,VEINE,tube([(1.1,42,26),(1.2,37,20),(1.7,33,14),(2.3,30.8,10.2)],.45,7))
    Ve('Internal cerebral vein','Veine cérébrale interne','Vena interna cerebri',gr,VEINE,tube([(2.4,30.8,10),(1.7,33.4,4),(1.3,33.8,-4),(1.3,31.6,-12),(1.2,28,-20),(1.,24.4,-26),(.3,21,-30)],lambda t:.8+.3*t,8))
    Ve('Basal vein','Veine basale (de Rosenthal)','Vena basalis',gr,VEINE,tube(ecarter([(12.5,9.4,21),(15,10,13),(20,11,5),(23.4,12.5,-3),(21,15.6,-13),(12.6,18,-23),(5,18.8,-28.4),(.6,19.6,-30.4)],[(PC,1.5),(ME,1.5),(OT,1.2),(T,1.2),(AM,1.)]),.85,8))
    pose('Great cerebral vein','Grande veine cérébrale (ampoule de Galien)','Vena magna cerebri',gr,VEINE,tube([(0,21.4,-29),(0,17,-31.6),(0,14,-36),(0,14.6,-40),(0,16.4,-43)],lambda t:1.5+1.1*np.sin(np.pi*min(1,t*1.15)),10),0,'veins')
    # -- Artères perforantes (striées) et choroïdienne antérieure
    Ar=lambda *a:pose(*a,1,'arteries');gr='Deep cerebral arteries'
    Ar('Anterior choroidal artery','Artère choroïdienne antérieure','Arteria choroidea anterior',gr,ARTERE,tube(ecarter([(10.8,4.4,21),(14.4,8,14),(19,9.4,7),(22,9.6,0),(25.4,11.6,-5),(29.4,12.6,-9)],[(OT,.9),(PC,1.),(HI_,.6)]),.5,7))
    Ar('Lateral lenticulostriate arteries','Artères striées latérales','Arteriae centrales anterolaterales, rami laterales',gr,ARTERE,joindre([tube([(20+k*1.5,9.3+k*.2,25-.2*k),(21.5+1.6*k,14.5,21-1.6*k),(25+1.6*k,20.5,17-2.6*k),(28.2+.5*k,28,14-4.2*k),(26.5,36,11-5*k),(22.5,41,9-5*k)],lambda t:.42-.2*t,6) for k in range(4)]))
    Ar('Medial lenticulostriate arteries','Artères striées médiales','Arteriae centrales anterolaterales, rami mediales',gr,ARTERE,joindre([tube([(14+k*1.7,6.8+.7*k,23.4+.4*k),(14.5+1.6*k,13,19),(17+1.5*k,19.5,14-2*k),(19+1.4*k,25,10-3.6*k),(20+k,29.5,7-4*k)],lambda t:.38-.18*t,6) for k in range(3)]))
    Ar('Recurrent artery of Heubner','Artère striée antérieure (de Heubner)','Arteria striata medialis distalis',gr,ARTERE,joindre([tube([(8.6,6.4,28),(12,6.6,29.4),(15,8.4,28),(13.6,13,25),(10+2*k,20,22+3*k),(10+2.4*k,28,22+4*k),(12+2*k,35,20+5*k)],lambda t:.46-.2*t,6) for k in range(2)]))
    Ar('Posterior central arteries','Artères striées postérieures (thalamiques)','Arteriae centrales posteriores',gr,ARTERE,joindre([tube(A,lambda t:.4-.18*t,6) for A in ([(3,1.6,9),(2.4,7,6),(3,14,1),(5,20,-3),(8,26,-3)],[(4,2,9),(3.6,8,3),(6,15,-4),(9,21,-9),(12,27,-10)],[(20.6,8.4,-8.5),(20,11,-16.5),(18.4,17,-18.5),(17,23,-17)])]))
def lisser_ligne(P,n):
    for _ in range(n): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    return P
def _cortex(V,u,d): return V[(V@np.array(u)).argmax()]

GROUPES=[('Cerebral tracts','Faisceaux de la substance blanche','Fasciculi cerebri','Telencephalon'),('Internal capsule','Capsule interne','Capsula interna','Cerebral tracts'),('Thalamic nuclei','Noyaux du thalamus','Nuclei thalami','Diencephalon'),
    ('Hypothalamic nuclei','Noyaux de l\'hypothalamus','Nuclei hypothalami','Diencephalon'),('Subthalamus','Subthalamus (région sous-thalamique)','Subthalamus','Diencephalon'),('Cerebellar nuclei','Noyaux du cervelet','Nuclei cerebelli','Cerebellum'),
    ('Deep cerebral arteries','Artères profondes du cerveau','Arteriae centrales cerebri','Systemic arteries'),('Deep cerebral veins','Veines profondes du cerveau','Venae profundae cerebri','Cranial veins'),('Lentiform nucleus','Noyau lenticulaire','Nucleus lentiformis','Corpus striatum')]
REPERES=[(*n.split('|'),s,p) for s,L in {
    'Third ventricle':[('Interventricular foramen|Foramen interventriculaire (de Monro)|Foramen interventriculare',(2.5,31,10.5)),('Supraoptic recess|Récessus supra-optique|Recessus supraopticus',(0,14.5,14.6)),('Infundibular recess|Récessus infundibulaire|Recessus infundibularis',(0,10.5,12.6)),
        ('Pineal recess|Récessus pinéal|Recessus pinealis',(0,20.4,-20.5)),('Suprapineal recess|Récessus suprapinéal|Recessus suprapinealis',(0,23,-21)),('Hypothalamic sulcus|Sillon hypothalamique (de Monro)|Sulcus hypothalamicus',(1.6,22.5,3)),('Tela choroidea of third ventricle|Toile choroïdienne du 3e ventricule|Tela choroidea ventriculi tertii',(0,32.5,-4)),('Triangular recess of third ventricle|Vulve du 3e ventricule (triangle de Schwalbe)|Recessus triangularis',(0,27.5,14))],
    'Lateral ventricle':[('Frontal horn of lateral ventricle|Corne frontale du ventricule latéral|Cornu frontale ventriculi lateralis',(8,38,30)),('Body of lateral ventricle|Corps du ventricule latéral|Pars centralis ventriculi lateralis',(8,43,2)),('Atrium of lateral ventricle|Carrefour (trigone) du ventricule latéral|Atrium ventriculi lateralis',(23,26,-33)),
        ('Occipital horn of lateral ventricle|Corne occipitale du ventricule latéral|Cornu occipitale ventriculi lateralis',(19,19,-57)),('Temporal horn of lateral ventricle|Corne temporale du ventricule latéral|Cornu temporale ventriculi lateralis',(33,12,-6)),('Calcar avis|Ergot de Morand (calcar avis)|Calcar avis',(17,17,-50)),('Collateral eminence|Éminence collatérale (éperon de Merkel)|Eminentia collateralis',(33,8,-14))],
    'Caudate nucleus':[('Head of caudate nucleus|Tête du noyau caudé|Caput nuclei caudati',(11,32,24)),('Body of caudate nucleus|Corps du noyau caudé|Corpus nuclei caudati',(14,42,2)),('Tail of caudate nucleus|Queue du noyau caudé|Cauda nuclei caudati',(27,24,-24)),('Anterior perforated substance|Espace perforé antérieur|Substantia perforata anterior',(15,13,22))],
    'Corpus callosum':[('Rostrum of corpus callosum|Bec du corps calleux|Rostrum corporis callosi',(0,26,22)),('Genu of corpus callosum|Genou du corps calleux|Genu corporis callosi',(0,37,37)),('Trunk of corpus callosum|Corps du corps calleux|Truncus corporis callosi',(0,50,5)),('Splenium of corpus callosum|Bourrelet (splénium) du corps calleux|Splenium corporis callosi',(0,26,-38))],
    'Fornix':[('Column of fornix|Pilier antérieur (colonne) du fornix|Columna fornicis',(2.4,27,13)),('Body of fornix|Corps du fornix (trigone)|Corpus fornicis',(2,37,-3)),('Crus of fornix|Pilier postérieur du fornix|Crus fornicis',(17,27,-24.5)),('Fimbria of hippocampus|Fimbria de l\'hippocampe|Fimbria hippocampi',(28.5,13.5,-12))],
    'Hypothalamus':[('Tuber cinereum|Tuber cinereum|Tuber cinereum',(0,10,8.6)),('Infundibulum of hypothalamus|Infundibulum (tige pituitaire)|Infundibulum',(0,6.5,13))],
    'Interpeduncular fossa':[('Posterior perforated substance|Espace perforé postérieur|Substantia perforata posterior',(1.5,11,1.5))],
    'Superior colliculus':[('Tectal plate|Lame tectale (quadrijumelle)|Lamina tecti',(0,10.5,-19.5)),('Brachium of superior colliculus|Bras du colliculus supérieur|Brachium colliculi superioris',(12,13,-16.5))],
    'Insular lobe':[('Limen insulae|Limen de l\'insula|Limen insulae',(34,14,24)),('Central sulcus of insula|Sillon central de l\'insula|Sulcus centralis insulae',(40,30,2))],
    'Thalamus':[('Choroidal sulcus of thalamus|Sillon choroïdien|Sulcus choroideus thalami',(8,37,-4)),('Thalamostriate sulcus|Sillon thalamo-strié (sillon opto-strié)|Sulcus terminalis',(13,37.5,-6)),('Anterior tubercle of thalamus|Tubercule antérieur du thalamus|Tuberculum anterius thalami',(7,33,8))],
    'Medial occipitotemporal gyrus (Parahippocampal*)':[('Uncus|Uncus (crochet) temporal|Uncus gyri parahippocampalis',(18,6,10)),('Hippocampal sulcus|Sillon de l\'hippocampe|Sulcus hippocampalis',(21,6,-6))],
    'Fourth ventricle':[('Median aperture of fourth ventricle|Foramen de Magendie|Apertura mediana ventriculi quarti',(0,-34,-30)),('Lateral aperture of fourth ventricle|Foramen de Luschka|Apertura lateralis ventriculi quarti',(13,-21,-20)),('Superior medullary velum|Voile médullaire supérieur (valvule de Vieussens)|Velum medullare superius',(0,-5,-25)),('Inferior medullary velum|Voile médullaire inférieur (valvule de Tarin)|Velum medullare inferius',(0,-22,-32))],
    }.items() for n,p in L]

# ---- Écriture : GLB quantifié (KHR_mesh_quantization), le côté droit réutilise la géométrie du gauche en miroir
def normales(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9)
def glb(L,chemin):
    B=b'';j=dict(asset=dict(version='2.0',generator='outils/snc/generer.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[])],nodes=[],materials=[],meshes=[],accessors=[],bufferViews=[]);co={};q=.004
    def vue(b,cible,pas=None):
        nonlocal B;B+=b'\0'*(-len(B)%4);v=dict(buffer=0,byteOffset=len(B),byteLength=len(b),target=cible)
        if pas: v['byteStride']=pas
        j['bufferViews'].append(v);B+=b;return len(j['bufferViews'])-1
    for en,fr,la,gr,sy,c,cote,V,F in L:
        if c not in co: co[c]=len(co);j['materials'].append(dict(name='SNC %d'%co[c],pbrMetallicRoughness=dict(baseColorFactor=[*c,1],metallicFactor=0,roughnessFactor=.5)))
        o=(V.min(0)+V.max(0))/2;I=np.round((V-o)/q).astype('<i2');n=np.zeros((len(V),4),'i1');n[:,:3]=np.round(normales(V,F)*127);p=np.zeros((len(V),4),'<i2');p[:,:3]=I;a=len(j['accessors']);m=len(j['meshes'])
        j['accessors']+=[dict(bufferView=vue(p.tobytes(),34962,8),componentType=5122,count=len(V),type='VEC3',min=I.min(0).tolist(),max=I.max(0).tolist()),dict(bufferView=vue(n.tobytes(),34962,4),componentType=5120,normalized=True,count=len(V),type='VEC3'),
            dict(bufferView=vue(F.astype('<u2').tobytes(),34963),componentType=5123,count=F.size,type='SCALAR')]
        assert len(V)<65536 and np.abs((V-o)/q).max()<32767
        j['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=a,NORMAL=a+1),indices=a+2,material=co[c])]));k=q/1000
        for s,x in ((('.l',1),('.r',-1)) if cote else (('',1),)): j['scenes'][0]['nodes'].append(len(j['nodes']));j['nodes'].append(dict(mesh=m,name=en+s,extras=dict(zid=en+s),scale=[x*k,k,k],translation=[x*o[0]/1000,o[1]/1000+1.6,o[2]/1000]))
    B+=b'\0'*(-len(B)%4);j['buffers']=[dict(byteLength=len(B))];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    b=struct.pack('<III',0x46546C67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B
    json.dump(dict(format='glb',glb=base64.b64encode(b).decode()),open(chemin,'w'));return len(b)
def champs():
    f=os.path.join(D,'snc.npz')
    if not os.path.exists(f):
        with ProcessPoolExecutor(3) as ex: np.savez(f,**dict(zip(CHAMPS,ex.map(voxel,CHAMPS))))
    Z=np.load(f);return {k:Champ(Z[k]) for k in CHAMPS}
# Places de data/index.json reprises : le globe pâle d'un seul bloc, et « Lentiform nucleus », dont le maillage était en fait la capsule interne.
# Le modèle garde ces deux maillages, que l'atlas ne lit plus (aucune structure ne porte leur identifiant).
REPRIS={'External segment of globus pallidus':1170,'Internal segment of globus pallidus':1737}
def index():
    """Ajoute noms, groupes, structures et repères à la fin de data/index.json (les anciens numéros ne bougent pas) ; relançable."""
    f='data/index.json';d=json.load(open(f,encoding='utf8'));k=d.get('snc') or dict(names=len(d['names']),groups=len(d['groups']),structs=len(d['structs']),landmarks=len(d['landmarks']))
    for a,n in k.items(): del d[a][n:]
    d['snc']=k;nm={n[0]:i for i,n in reversed(list(enumerate(d['names'])))};sy=[s['key'] for s in d['systems']];fi='../data/snc.glb','../data/snc-vaisseaux.glb'
    def nom(*n):
        if n[0] not in nm: nm[n[0]]=len(d['names']);d['names'].append(list(n))
        return nm[n[0]]
    gr=lambda en:max((i for i,g in enumerate(d['groups']) if d['names'][g[0]][0]==en),key=lambda i:(profondeur(d,i),-i))
    for en,fr,la,pa in GROUPES: d['groups'].append([nom(en,fr,la),gr(pa)])
    d['files']=[x for x in d['files'] if x not in fi]+list(fi);n0=len(d['files'])-2
    for s in S:
        v=s[4]!='nervous';a=nom(*s[:3])
        if s[0] in REPRIS:
            for k,(x,c) in enumerate((('.l',1),('.r',2))): d['structs'][REPRIS[s[0]]+k]=[s[0]+x,a,c,sy.index(s[4]),gr(s[3]),n0+v]
            continue
        for x,c in ((('.l',1),('.r',2)) if s[6] else (('',0),)): d['structs'].append([s[0]+x,a,c,sy.index(s[4]),gr(s[3]),n0+v])
    # Le noyau lenticulaire réunit le putamen et les deux segments du globe pâle ; le noyau caudé reste seul dans le corps strié.
    for s in d['structs']:
        if s[0][:-2] in ('Putamen','Caudate nucleus'): s[4]=gr('Lentiform nucleus' if s[0][0]=='P' else 'Corpus striatum')
    num={s[0]:i for i,s in enumerate(d['structs'])}
    for en,fr,la,z,p in REPERES:
        a=nom(en,fr,la)
        for x,c in ((1,'.l'),(-1,'.r')) if z+'.l' in num else ((1,''),): d['landmarks'].append([a,num[z+c],round(x*p[0]/1000,4),round(p[1]/1000+1.6,4),round(p[2]/1000,4)])
    for s in d['systems']:
        v={'nervous':0,'arteries':1,'veins':1}.get(s['key']) # le cœur n'a rien dans snc-vaisseaux
        if v is not None: q=[(a,b) for a,b in zip(s['files'],s['bytes']) if a<n0]+[(n0+v,TAILLE[v])];s['files'],s['bytes']=[a for a,_ in q],[b for _,b in q]
        s['n']=sum(1 for x in d['structs'] if x[3]==sy.index(s['key']))
    json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
def profondeur(d,i):
    n=0
    while i>=0: i=d['groups'][i][1];n+=1
    return n
if __name__=='__main__':
    construire(champs());S=[(*s[:-2],*reduire(*s[-2:],int(120+.9*aire(*s[-2:])))) if len(s[-1])>4000 else s for s in S]
    for s in S:
        V,F=s[-2:];v=(np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]]))).sum()/6;assert v>0,s[0]
        print('%-44s %5d tri %8.0f mm3  %s %s'%(s[0],len(F),v,V.min(0).round().astype(int),V.max(0).round().astype(int)))
    print(len(S),'structures,',sum(len(s[-1]) for s in S),'triangles')
    TAILLE=[glb([s for s in S if (s[4]!='nervous')==v],f) for v,f in ((False,'data/snc.json'),(True,'data/snc-vaisseaux.json'))];print(TAILLE);index()
