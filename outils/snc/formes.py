"""Outils communs aux régions du générateur (outils/snc/generer.py) : champs de distance du modèle, surfaces, tubes, simplification.
Coordonnées : mm, x vers la gauche, y - 1600, z vers l'avant."""
import sys,os,json,base64,struct,time,glob,pickle
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import distance_transform_edt as edt,map_coordinates,gaussian_filter
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','hors-os'))
from hors_os import Geo,par
D=sys.argv[1] if len(sys.argv)>1 else ''
G=Geo(D) if D else None
T0=time.time();H=.7;LO=np.array([-5.6,-45,-80.]);HI=np.array([58.,70,62]);N=np.ceil((HI-LO)/H).astype(int)+1
CHAMPS=['Thalamus.l','Caudate nucleus.l','Putamen.l','Globus pallidus.l','Third ventricle','Lateral ventricle.l','Corpus callosum','Fornix.l','Red nucleus.l','Base of peduncle.l','Midbrain.l','Hippocampus.l','White matter of telencephalon.l','Stria terminalis.l','Pons.l','Medulla oblongata.l','Optic tract.l','Amygdaloid body.l']
AUTRES=['Aqueduct of midbrain','Optic chiasm.l','Mamillary body.l','Olfactory sulcus.l','Choroid plexus.l'] # lus par une seule région
def mesh(i): return G.V(i)*1000-np.array([0,1600,0]),G.F(i)
def voxel(i):
    V,F=mesh(i);m=sum(par(V,F,LO,H,N,a) for a in range(3))>=2
    return gaussian_filter((edt(~m)-edt(m)).astype(np.float32)*H,.7).astype(np.float16)

# ---- Champs, surfaces et tubes
def large(i,h=.8,marge=4.,liss=.8):
    """Champ signé d'un maillage entier, même là où il sort de la grille commune (haut et pôles du cerveau)."""
    V,F=mesh(i);lo=V.min(0)-marge;n=np.ceil((np.ptp(V,axis=0)+2*marge)/h).astype(int)+1;m=sum(par(V,F,lo,h,n,a) for a in range(3))>=2;return Champ(gaussian_filter((edt(~m)-edt(m))*h,liss),lo,h)
class Champ:
    def __init__(s,a,lo=LO,h=H): s.a,s.lo,s.h=a.astype(np.float32),lo,h
    def __call__(s,p): return map_coordinates(s.a,((np.asarray(p,float)-s.lo)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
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
def reduire(V,F,cible,insiste=False):
    """Simplification par quadriques : à chaque tour, contracte ensemble les arêtes les moins coûteuses de leur voisinage.
    insiste : une arête qui retournerait un triangle est laissée de côté et les autres continuent (lames minces) ; sinon on s'arrête là."""
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(n,axis=1);n/=np.maximum(ar,1e-12)[:,None];p=np.c_[n,-np.einsum('ij,ij->i',n,V[F[:,0]])];q=np.einsum('ij,ik->ijk',p,p)*ar[:,None,None];Q=np.zeros((len(V),4,4))
    for k in range(3): np.add.at(Q,F[:,k],q)
    ecart=np.zeros(len(V),bool)
    for _ in range(200 if insiste else 80):
        if len(F)<=cible: break
        E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);a,b=E.T;q=Q[a]+Q[b];m=(V[a]+V[b])/2;l=1e-3*np.trace(q[:,:3,:3],axis1=1,axis2=2)[:,None,None]+1e-9
        x=np.linalg.solve(q[:,:3,:3]+l*np.eye(3),(-q[:,:3,3]+l[:,0]*m)[:,:,None])[:,:,0];h=np.c_[x,np.ones(len(x))];c=np.einsum('ij,ijk,ik->i',h,q,h)+1e-4*((V[a]-V[b])**2).sum(1)
        A=coo_matrix((np.ones(2*len(E)),(np.r_[a,b],np.r_[b,a])),shape=(len(V),)*2).tocsr();c[np.asarray(A[a].multiply(A[b]).sum(1)).ravel()!=2]=np.inf;c[ecart[a]|ecart[b]]=np.inf
        r=np.empty(len(E));r[np.argsort(c)]=np.arange(len(E));r[~np.isfinite(c)]=1e12;v=np.full(len(V),1e12);np.minimum.at(v,a,r);np.minimum.at(v,b,r);w=v.copy();np.minimum.at(w,a,v[b]);np.minimum.at(w,b,v[a])
        ok=(r<1e12)&(r==np.minimum(w[a],w[b]))&(r<len(E)*.5);ok&=r<=np.sort(np.r_[r[ok],1e13])[min(ok.sum(),max(1,(len(F)-cible)//2))]
        e=np.full(len(V),-1);e[a[ok]]=np.flatnonzero(ok);e[b[ok]]=np.flatnonzero(ok);K=e[F];U=np.where((K>=0)[:,:,None],x[K],V[F]);reste=np.ones(len(F),bool)
        for i,j in((0,1),(1,2),(2,0)): reste&=~((K[:,i]>=0)&(K[:,i]==K[:,j]))
        n0=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n1=np.cross(U[:,1]-U[:,0],U[:,2]-U[:,0]);z=reste&(np.einsum('ij,ij->i',n0,n1)<.3*np.linalg.norm(n0,axis=1)*np.linalg.norm(n1,axis=1));ok[K[z][K[z]>=0]]=False
        if insiste: g=K[z][K[z]>=0];ecart[a[g]]=ecart[b[g]]=True
        if not ok.any():
            if not insiste or not z.any(): break
            continue
        M=np.arange(len(V));M[b[ok]]=a[ok];V=V.copy();V[a[ok]]=x[ok];Q[a[ok]]=q[ok];F=M[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]
    u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(-1,3)
def grand(M,n=1):
    """Les n plus gros morceaux d'une surface : les miettes de voxels partent."""
    V,F=M;_,l=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),)*2),False)
    b=np.isin(l[F[:,0]],np.argsort(-np.bincount(l[F[:,0]]))[:n]);u,i=np.unique(F[b],return_inverse=True);return V[u],i.reshape(-1,3)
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
    """Faisceau : un volume continu et strié en long, de rayon R + r, qui s'évase aux bouts (f0, f1)."""
    P=courbe(P,pas);A,B=repere(P,v);n=len(P);t=np.linspace(0,1,n);e=(R*(1+f0*(1-t)**4+f1*t**4)+r)[:,None,None];m=36;w=np.arange(m)*2*np.pi/m;c=1-.10*(1-np.cos(9*w))/1.
    V=(P[:,None]+e*(c*np.cos(w))[None,:,None]*A[:,None]+e*plat*(c*np.sin(w))[None,:,None]*B[:,None]).reshape(-1,3);V=np.concatenate([V,P[:1],P[-1:]]);a=np.arange(m);b=(a+1)%m;F=[]
    for i in range(n-1): p,q=i*m+a,i*m+b;F+=[np.c_[p,q,p+m],np.c_[q,q+m,p+m]]
    F+=[np.c_[np.full(m,n*m),b,a],np.c_[np.full(m,n*m+1),(n-1)*m+a,(n-1)*m+b]];F=np.concatenate(F)
    return V,F if np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()>0 else F[:,::-1]
HCP={}
def faisceau(noms,guide,dehors=(),dedans=(),k=1.55,seuil=.45,pas=3.,rmax=16.,mini=.9,maxi=99.,bouts=(None,None)):
    """Faisceau d'après sa carte de probabilité (DOSSIER/hcp.npz, projeter_hcp.py) : un volume strié dont l'axe et la section elliptique suivent
    la carte, tranche par tranche, le long d'une ligne guide, puis repoussé hors des structures (champ, marge) et gardé dans la substance blanche."""
    if not HCP: HCP.update(np.load(os.path.join(D,'hcp.npz')))
    v=np.max([HCP[n] for n in noms],0);m=v>seuil*v.max();X=np.argwhere(m)*float(HCP['h'])+HCP['lo'];w=v[m];C=courbe(guide,pas);n=len(C);f=np.r_[[.25,.5],np.ones(n-4),[.5,.25]] if n>5 else np.ones(n)
    def plan(C):
        T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);d=X[:,None]-C[None];a=(d*T).sum(-1);r=np.linalg.norm(d-a[...,None]*T,axis=-1);p=np.exp(-(a/(pas*1.2))**2)*(np.linalg.norm(d,axis=-1)<rmax)*w[:,None]
        return T,d-a[...,None]*T,p
    for _ in range(6):
        T,q,p=plan(C);s=p.sum(0);e=(p[...,None]*q).sum(0)/np.maximum(s,1e-6)[:,None];C=C+.6*np.clip(e,-4,4)*np.minimum(1,s/3)[:,None]*f[:,None];C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
    C=ecarter(C,[(F,z+mini) for F,z in dehors],[(F,z+mini) for F,z in dedans],pas=pas);n=len(C);T,q,p=plan(C);A,B=repere(C);u=np.stack([(q*A).sum(-1),(q*B).sum(-1)],-1);s=p.sum(0);K=np.einsum('ij,ija,ijb->jab',p,u,u)/np.maximum(s,1e-6)[:,None,None];ok=s>3;i=np.arange(n)
    K=np.stack([[np.interp(i,i[ok],K[ok,a,b]) for a in (0,1)] for b in (0,1)]).transpose(2,0,1)
    for _ in range(3): K[1:-1]=(K[:-2]+2*K[1:-1]+K[2:])/4
    e,O=np.linalg.eigh(K);M=np.einsum('iab,ib,icb->iac',O,np.clip(k*np.sqrt(np.maximum(e,0)),mini,maxi),O);t=np.linspace(0,1,n)
    M*=(np.minimum(1,np.where(t<.5,1 if bouts[0] is None else bouts[0]+(1-bouts[0])*t/.15,1 if bouts[1] is None else bouts[1]+(1-bouts[1])*(1-t)/.15)))[:,None,None]
    N=44;h=np.arange(N)*2*np.pi/N;c=np.stack([np.cos(h),np.sin(h)],-1);c=np.einsum('iab,jb->ija',M,c);V=C[:,None]+c[...,:1]*A[:,None]+c[...,1:]*B[:,None]
    for _ in range(25): # chaque point du bord recule vers l'axe tant qu'il gêne, puis les sections voisines se raccordent
        g=np.zeros(V.shape[:2],bool)
        for F,z in dehors: g|=F(V)<z
        for F,z in dedans: g|=F(V)>-z
        V=np.where(g[...,None],V+.12*(C[:,None]-V),V);V[1:-1]=.15*(V[:-2]+V[2:])+.7*V[1:-1];V=np.where(g.any(1)[:,None,None],.1*(np.roll(V,1,1)+np.roll(V,-1,1))+.8*V,V)
    V=C[:,None]+(1-.11*(1-np.cos(11*h)))[None,:,None]*(V-C[:,None])*1.08
    V=np.concatenate([V.reshape(-1,3),C[:1]-T[:1]*.6,C[-1:]+T[-1:]*.6]);a=np.arange(N);b=(a+1)%N;F=[]
    for i in range(n-1): p_,q_=i*N+a,i*N+b;F+=[np.c_[p_,q_,p_+N],np.c_[q_,q_+N,p_+N]]
    F+=[np.c_[np.full(N,n*N),b,a],np.c_[np.full(N,n*N+1),(n-1)*N+a,(n-1)*N+b]];F=np.concatenate(F)
    return V,F if np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()>0 else F[:,::-1]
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
S=[];FINES=set() # FINES : maillages déjà réduits par leur région, à laisser tels quels
def pose(en,fr,la,gr,co,M,cote=1,sy='nervous'): S.append((en,fr,la,gr,sy,co,cote,*M));print('%-44s %6d tri  %5.1f s'%(en,len(M[1]),time.time()-T0),flush=True)
FIBRE_P,FIBRE_A,FIBRE_C=(.80,.42,.10),(.16,.42,.72),(.24,.55,.30);CAPS=(.78,.66,.42);VEINE,ARTERE=(.10,.22,.55),(.65,.05,.04)
def lisser_ligne(P,n):
    for _ in range(n): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    return P
def fait(n):
    """Maillage d'une structure déjà reconstruite par une autre région (region-*.pkl du dossier de travail)."""
    if not FAITS:
        for f in glob.glob(os.path.join(D,'region-*.pkl')):
            if "complements" not in f: FAITS.update({s[0]:(s[-2],s[-1]) for s in pickle.load(open(f,'rb'))})
    return FAITS[n] if n in FAITS else mesh(n)
FAITS={}
def vers(P,W,m=.3,loin=30.):
    """Prolonge le dernier bout d'un trajet dans la substance blanche, jusqu'à m mm du cortex."""
    P=np.asarray(P,float);u=P[-1]-P[-2];u/=np.linalg.norm(u);q=P[-1];o=[]
    for i in range(int(loin/.5)):
        n=q+.5*u
        if W(n[None])[0]>-m: break
        q=n
        if i%6==5: o.append(q)
    return np.concatenate([P,o]) if o else P
def _cortex(V,u,d): return V[(V@np.array(u)).argmax()]
class Contexte:
    """Champs des structures du modèle et fonctions que plusieurs régions partagent."""
    def __init__(k,c):
        T,C,P,Gp,V3,VL,CC,FX,NR,PC,ME,HI_,W,ST,PO,MO,OT,AM=(c[i] for i in CHAMPS)
        x,y,z=(lambda p:p[...,0]),(lambda p:p[...,1]),(lambda p:p[...,2])
        L=Champ(np.minimum(P.a,Gp.a));Ly=Champ(np.gradient(L.a,H,axis=1));Tx=Champ(np.gradient(T.a,H,axis=0));Vx=Champ(np.gradient(VL.a,H,axis=0));M=lambda p:np.minimum(T(p)-1.5,C(p));box=([2,9,-28],[40,48,38])
        k.__dict__.update({a:b for a,b in locals().items() if a!='k'})
def champs():
    f=os.path.join(D,'snc.npz');Z=dict(np.load(f)) if os.path.exists(f) else {};L=[k for k in CHAMPS+AUTRES if k not in Z]
    if L:
        with ProcessPoolExecutor(3) as ex: Z.update(zip(L,ex.map(voxel,L)))
        np.savez(f,**Z)
    return {k:Champ(Z[k]) for k in CHAMPS+AUTRES}
