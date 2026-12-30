"""Moelle épinière, queue de cheval, filum, ligament dentelé et sac dural.
La moelle du modèle est un cylindre de 49 cm, aussi large au thorax qu'au cou, qui descend jusqu'à L2. Sa section (cornes, faisceaux) est bonne : elle
est relevée une fois, puis conduite le long de l'axe avec le calibre, la part de substance grise et la fin de chaque faisceau que donnent les sources
(outils/snc/moelle_axe.py, regles/moelle.json). Les faisceaux ne sont pas des objets séparés à l'œil nu : leurs limites sont celles du schéma du cours."""
from formes import *
from regions.tronc import deux,miroir
import moelle_axe as A
from scipy.interpolate import PchipInterpolator

SP='Spinal cord';W_='White matter of spinal cord'
Y0=-200. # hauteur où la section du modèle est relevée
def coupe(M,y=Y0):
    """Contours du maillage dans le plan perpendiculaire à l'axe, en (x, avant) autour du canal central."""
    V,F=M;_,i,j=np.unique(V.round(2),axis=0,return_index=True,return_inverse=True);V,F=V[i],j.ravel()[F];F=F[(F!=np.roll(F,1,1)).all(1)]
    CC=mesh('Central canal')[0];o=np.argsort(CC[:,1]);z=lambda h:np.interp(h,CC[o,1],gaussian_filter(CC[o,2],20));c=np.array([0,y,z(y)]);t=np.array([0,-6,z(y-3)-z(y+3)]);t/=np.linalg.norm(t);n=np.array([0,t[2],-t[1]])
    d=(V-c)@t+1e-6;P=np.stack([V[:,0],(V-c)@n],1);nx={}
    for f in F[(d[F].min(1)<0)&(d[F].max(1)>0)]:
        e=[tuple(sorted((f[a],f[(a+1)%3]))) for a in range(3) if d[f[a]]*d[f[(a+1)%3]]<0];nx.setdefault(e[0],[]).append(e[1]);nx.setdefault(e[1],[]).append(e[0])
    L=[];vus=set()
    for s in nx:
        if s in vus: continue
        ch=[s];vus.add(s)
        while (q:=[e for e in nx[ch[-1]] if e not in vus]): ch.append(q[0]);vus.add(q[0])
        while (q:=[e for e in nx[ch[0]] if e not in vus]): ch.insert(0,q[0]);vus.add(q[0])
        p=np.array([P[a]+(P[b]-P[a])*d[a]/(d[a]-d[b]) for a,b in ch]);a_=.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])
        if abs(a_)>.004 and len(p)>3: L.append((abs(a_),p if a_>0 else p[::-1]))
    assert L;return [p for a_,p in sorted(L,key=lambda q:-q[0]) if a_>.08*max(q[0] for q in L)]
def reech(p,pas,mini=7):
    q=np.r_[p,p[:1]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(mini,int(round(s[-1]/pas)));u=np.arange(n)*s[-1]/n;return np.stack([np.interp(u,s,q[:,k]) for k in (0,1)],1)
class Section:
    """La section relevée, et sa mise à l'échelle à une hauteur donnée."""
    def __init__(s):
        p=reech(coupe(mesh(W_))[0],.4);m=(p[:,0].min()+p[:,0].max())/2;d=p[p[:,0]>m+.15];d=d[np.argsort(np.arctan2(d[:,1],d[:,0]-m))];p=np.concatenate([d,(d*[-1,1]+[2*m,0])[::-1]]);s.bord=p;a=np.arctan2(p[:,1],p[:,0]);o=np.argsort(a);s.a,s.r=np.r_[a[o]-2*np.pi,a[o],a[o]+2*np.pi],np.tile(np.hypot(*p[o].T),3);s.L,s.E=np.ptp(p,axis=0);s.m=(p.min(0)+p.max(0))/2
        aire_=lambda q:.5*abs(np.sum(q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1]));s.g=sum(aire_(q) for n in ('Anterior horn of spinal cord','Posterior horn of spinal cord','Lateral intermediate substance') for q in coupe(mesh(n)))/aire_(p)
        print('section du modèle : largeur %.1f, épaisseur %.1f, substance grise %.0f %%'%(s.L,s.E,100*s.g),flush=True)
    def __call__(s,p,y):
        """p : points (n, 2) de la section relevée ; y : (m,). Rend (m, n, 3)."""
        y=np.asarray(y,float);p=np.asarray(p,float);rho=np.hypot(*p.T)/np.interp(np.arctan2(p[:,1],p[:,0]),s.a,s.r);g=np.log(A.gris(y))/np.log(s.g)
        q=p[None]*np.where(rho>1e-3,np.maximum(rho,1e-3)[None]**(g[:,None]-1),1)[...,None];c,n,_=A.plan(y);q=(q-s.m)*np.stack([A.largeur(y)/s.L,A.epaisseur(y)/s.E],-1)[:,None]
        return c[:,None]+q[...,:1]*np.array([1.,0,0])+q[...,1:]*n[:,None]
def hauteurs(f0=0.,f1=1.,pas=9.):
    a,b=A.niveau(f0),A.niveau(f1);y=np.linspace(a,b,max(3,int((a-b)/pas)+1))
    if f1>.93: h=A.niveau(.9);y=np.r_[y[y>h+3],np.linspace(h,b,12)]
    return y
def moities(p,x):
    """Les deux parts d'un contour, au-delà de x de part et d'autre du plan médian : le milieu est la commissure grise."""
    o=[]
    for g in (1,-1):
        q=[]
        for a,b in zip(p,np.roll(p,-1,0)):
            u,v=a[0]*g-x,b[0]*g-x
            if u>=0: q.append(a)
            if u*v<0: q.append(a+(b-a)*u/(u-v))
        if len(q)>3: o.append(np.array(q))
    return o
def nappe(R,bouche=(True,True)):
    """Surface fermée par des anneaux (m, n, 3) successifs, de haut en bas."""
    m,n=R.shape[:2];V=np.concatenate([R.reshape(-1,3),R[0].mean(0)[None],R[-1].mean(0)[None]]);a=np.arange(n);b=(a+1)%n;F=[]
    for i in range(m-1): p,q=i*n+a,i*n+b;F+=[np.c_[p,p+n,q],np.c_[q,p+n,q+n]]
    if bouche[0]: F.append(np.c_[np.full(n,m*n),a,b])
    if bouche[1]: F.append(np.c_[np.full(n,m*n+1),(m-1)*n+b,(m-1)*n+a])
    F=np.concatenate(F);v=np.einsum('ij,ij->i',V[F[:,0]]-V[0],np.cross(V[F[:,1]]-V[0],V[F[:,2]]-V[0])).sum();return V,F if v>0 else F[:,::-1]
def mener(S_,L,f0=0.,f1=1.,pas=.75,fuse=True):
    y=hauteurs(f0,f1);o=[]
    for p in L:
        R=S_(reech(p,pas),y)
        if fuse: k=np.clip(np.minimum((y[0]-y)/6+(1 if f0<.02 else .3),(y-y[-1])/6+.3),0,1)[:,None,None];R=R.mean(1,keepdims=True)+(R-R.mean(1,keepdims=True))*k
        o.append(nappe(R))
    return joindre(o)
# nom : début et fin en part de la longueur de la moelle (regles/moelle.json), pas des contours
FIN={'Anterior horn of spinal cord':(0,.99),'Posterior horn of spinal cord':(0,.99),'Central canal':(0,1.),'Lateral intermediate substance':(0,.975),'Intermediolateral nucleus':('T1','L2'),'Intermediomedial nucleus':('T1','L2'),
    'Nucleus proprius':(0,.975),'Spinal reticular process':(0,'T1'),'Posterior fasciculus proprius':(0,.96),'Anterior fasciculus proprius':(0,.96),'Lateral fasciculus proprius':(0,.96),'Posterolateral tract':(0,.97),
    'Lateral corticospinal tract':(0,'S4'),'Anterior corticospinal tract':(0,.47),'Tectospinal tract':(0,.23),'Medial reticulospinal tract':(0,.95),'Lateral reticulospinal tract':(0,.95),'Lateral vestibulospinal tract':(0,.95),
    'Medial vestibulospinal tract':(0,.28),'Anterior spinothalamic tract':(0,.96),'Lateral spinothalamic tract':(0,.96),'Spinotectal tract':(0,.96),'Anterior spinocerebellar tract':(0,'L3'),'Posterior spinocerebellar tract':(0,'L2'),'Rubrospinal tract':(0,.2)}
part=lambda s:A.SEGMENTS[s] if isinstance(s,str) else s
_S=[]
def section():
    if not _S: _S.append(Section())
    return _S[0]
def cordons(n):
    """Gracile : tout le cordon postérieur sous T6 ; cunéiforme : seulement au-dessus."""
    s=section();G_,C_=coupe(mesh('Gracile fasciculus')),coupe(mesh('Cuneate fasciculus'),-140.)
    if n[0]=='C': return mener(s,C_,0,.48)
    C2=[p for p in C_];M=[]
    for g in G_:
        c=min(C2,key=lambda p:np.abs(p.mean(0)-g.mean(0)).sum());M.append(mener(s,[g],0,.5))
        h=np.r_[g,c];from_=__import__('scipy.spatial',fromlist=['x']).ConvexHull(h);q=h[from_.vertices];M.append(mener(s,[g],.44,.96));M.append(mener(s,[c],.47,.96))
    return joindre(M)
def construire(k):
    s=section();nom={**NOMS}
    # -- Enveloppe de la moelle : fissure médiane antérieure de 3 mm, sillon postérieur
    p=reech(s.bord,.62);p=p[np.argsort(np.arctan2(p[:,1],p[:,0]))];p=p[np.abs(p[:,0])>.42]
    an=np.arctan2(p[:,1],p[:,0]);i=np.searchsorted(an,np.pi/2);j=np.searchsorted(an,-np.pi/2);h1=(p[i-1,1]+p[i%len(p),1])/2;h0=(p[j-1,1]+p[j,1])/2
    p=np.concatenate([p[:j],[(-.16,h0+.02),(0,h0+.55),(.16,h0+.02)],p[j:i],[(.3,h1-.05),(.09,h1-1.3),(0,h1-2.7),(-.09,h1-1.3),(-.3,h1-.05)],p[i:]])
    y=hauteurs(0,1.,7.);y=np.r_[-50.,y[1:]];pose(W_,*nom[W_],nappe(s(p,y)),0)
    for n,(a,b) in FIN.items(): pose(n,*nom[n],mener(s,[q for p in coupe(mesh(n)) for q in (moities(p,.8) if n=='Lateral intermediate substance' else [p])],part(a),part(b),.6 if 'horn' in n else .9 if 'proprius' in n or 'intermediate' in n else .8),0)
    # -- Noyau spinal du nerf accessoire, C1 à C5, dans la corne antérieure
    c=[q for q in coupe(mesh('Anterior horn of spinal cord')) if q[:,0].mean()>0][0];x,z=c.mean(0);w=np.arange(8)*np.pi/4;rond=lambda x,z,a,b:np.stack([x+a*np.cos(w),z+b*np.sin(w)],1)
    pose('Nucleus of accessory nerve',*nom['Nucleus of accessory nerve'],mener(s,[rond(x+.35,z+.1,.42,.42)],.0,.135))
    c=[q for q in coupe(mesh('Intermediolateral nucleus')) if q[:,0].mean()>0][0];x,z=c.mean(0)
    pose('Lateral horn of spinal cord','Corne latérale de la moelle épinière','Cornu laterale medullae spinalis','Grey matter of spinal cord',GRISE,mener(s,[c.mean(0)+(c-c.mean(0))*1.35+[.12,0]],part('T1'),part('L2'),.4))
    q=np.concatenate(coupe(mesh('Central canal')));pose('Anterior grey commissure','Commissure grise de la moelle','Commissura grisea','Grey matter of spinal cord',GRISE,mener(s,[np.array([(.8,.40),(0,.36),(-.8,.40),(-.8,-.40),(0,-.36),(.8,-.40)])+q.mean(0)],0,.98,.45),0)
    # -- Sac dural : jusqu'à S2, manchon sur chaque racine ; arachnoïde à sa face interne
    y=np.r_[-45.2,-48,-51,-54,-58,np.arange(-63,-630,-7.),np.linspace(-630,A.SAC,9)];w=np.arange(30)*2*np.pi/30
    def anneaux(y,e): c,n,_=A.plan(y);L,E=A.sac(y);c=c.copy();c[:,2]=A.canal(y);u=np.clip((y+62)/17,0,1)**2;c[:,2]+=u*(-25-c[:,2]);L=L+u*(15.7-L);E=E+u*(20.6-E);return c[:,None]+(np.maximum(L+e,.05)[:,None]*np.cos(w))[...,None]*np.array([1.,0,0])+(np.maximum(E+e,.05)[:,None]*np.sin(w))[...,None]*n[:,None]
    coque=lambda e0,e1:joindre([nappe(anneaux(y,e1),(False,True)),(lambda M:(M[0],M[1][:,::-1]))(nappe(anneaux(y,e0)+[0,0,0],(False,True))),bague(anneaux(y[:1],e1)[0],anneaux(y[:1],e0)[0])])
    def bague(a,b): n=len(a);i=np.arange(n);j=(i+1)%n;return np.concatenate([a,b]),np.concatenate([np.c_[i,j,i+n],np.c_[j,j+n,i+n]])
    E_=[(q[0],q[1]) for q in sorties()];M=[coque(.0,.35)]
    for e,r in E_:
        i=np.array([0,min(e[1]+5.5,-52),0.]);m=A.bord(i[1],0,-.5,True);v=e-m;M.append(deux(tube([m,m+v*.5,e-v/np.linalg.norm(v)*1.],lambda t,r=r:r+1.15-.5*t,8,pas=4)))
    pose('Spinal dura',*nom['Spinal dura'],joindre(M),0)
    pose('Spinal arachnoid mater','Arachnoïde spinale','Arachnoidea mater spinalis','Meninges',(.82,.80,.74),coque(-.5,-.3),0)
    # -- Ligament dentelé : une lame de pie-mère de chaque côté, 21 dents, chacune entre deux racines
    h=[-51.]+[e[1]+9 for e,_ in E_[:1]]+[(a[0][1]+b[0][1])/2+5 for a,b in zip(E_[:19],E_[1:20])];h=np.array(h);print('ligament dentelé :',len(h),'dents, de',h[0],'à',h[-1].round(),flush=True)
    yy=np.unique(np.r_[np.concatenate([[a-2.4,a-1.1,a,a+.9,a+2.] for a in h]),np.arange(h[0]+2,h[-1]-3,-6)])[::-1];d=np.abs(yy[:,None]-h).min(1);u=np.where(d<2.5,1-.72*np.clip(d/2.4,0,1)**.7,.28);u[[0,-1]]=np.maximum(u[[0,-1]],.05)
    a0=np.array([A.bord(v,0,-.25) for v in yy]);a1=np.array([A.bord(v,0,.05,True) for v in yy]);b=a0+(a1-a0)*u[:,None];n=A.plan(yy)[1]*.11;R=np.stack([a0+n,b+n*.8,b-n*.8,a0-n],1)
    pose('Denticulate ligament','Ligament dentelé','Ligamentum denticulatum','Meninges',(.90,.86,.74),nappe(R))
    # -- Queue de cheval : racines antérieures et postérieures de L3 à S5, puis filum terminal
    N=['L3','L4','L5','S1','S2','S3','S4','S5'];Q=[]
    for i,(g,B) in enumerate(zip(N,BOUTS)):
        for av_ in (1,-1):
            y0=float(A.niveau(g))+.8*av_;y2=float(max(B[0][1]+9,A.SAC+(7+2.2*i if i>3 else 7)));f=.80-.092*i;q=[(*A.bord(y0,40*av_-4*i*av_,-.25),.34),(*A.bord(y0-7,34*av_,.45),.5)]
            for v in np.linspace(.12,1,9):
                yv=y0-7+(y2-y0+7)*v;L,E=A.sac(yv);k_=np.clip(1.25*v**.5,0,1);c,n,_=A.plan(yv);c=c.copy();c[2]=A.canal(yv);w1=A.bord(yv,30*av_,.45) if yv>-500 else c+np.array([1.2+.3*i%2,0,0])
                w2=c+np.array([1,0,0])*(L-.8)*f*1.0+n*(E-.8)*(.42*av_-.12+.10*np.sin(1.7*i))*(1.-.2*(i%2));q.append((*(w1+(w2-w1)*k_),.58))
            q+=[(b_[0],b_[1],b_[2],.58) for b_ in B];q=np.array(q);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q[:,:3],axis=0),axis=1))];t/=t[-1];f_=PchipInterpolator(t,q);n_=max(8,int(np.linalg.norm(np.diff(q[:,:3],axis=0),axis=1).sum()/9));P=f_(np.linspace(0,1,n_));Q.append(tube(P[:,:3],lambda x,f_=f_:float(f_(x)[3]),6,pas=7.))
    pose('Cauda equina',*nom['Cauda equina'],deux(joindre(Q)),0)
    yi=np.r_[A.BAS+4,A.BAS-3,np.arange(-515,A.SAC,-11),A.SAC+1.];c=np.stack([0*yi,yi,np.where(yi>A.BAS-1,A.axe(yi),A.canal(yi)-A.sac(yi)[1]*.25*np.clip((A.BAS-yi)/20,0,1))],1)
    pose('Filum terminale internum','Filum terminal interne','Filum terminale internum (pars pialis)','Meninges',(.88,.84,.70),tube(c,lambda t:.62-.12*t,8,pas=5.),0)
    X=mesh('Coccyx')[0];z=X[(np.abs(X[:,0])<4)&(X[:,1]>X[:,1].max()-9)][:,2].min();ye=np.r_[A.SAC+1.5,np.arange(-670,-716,-9)];c=np.stack([0*ye,ye,A.canal(ye)-.4],1);c=np.concatenate([c,[(0,X[:,1].max()+1,z-1.6),(0,X[:,1].max()-7,z-.7)]])
    pose('Filum terminale externum','Filum terminal externe (ligament coccygien)','Filum terminale externum (pars duralis)','Meninges',(.84,.80,.70),tube(c,lambda t:1.05-.2*t,8,pas=5.),0)
def sorties():
    """Où chaque racine du modèle sort du canal : (point, rayon), de haut en bas, à gauche."""
    J=json.load(open('data/tubes.json',encoding='utf8'));o={}
    for t in J['Posterior root of spinal nerve.l']:
        q=np.array(t).reshape(-1,4)-[0,1600,0,0];q=q if q[0,0]>q[-1,0] else q[::-1]
        if q[0,0]>8: o[tuple(q[0,:3].round(1))]=(q[0,:3],q[0,3])
    o=sorted(o.values(),key=lambda e:-e[0][1]);assert len(o)==21,len(o);return o
# Fin des racines de la queue de cheval du modèle, où leurs nerfs commencent : du sac au foramen
BOUTS=[[(11,-558,-20.5),(16.6,-564.8,-18.5)],[(12,-588,-25),(28,-593,-19.5),(46,-596.8,-18.2)],[(12,-606,-33),(28,-612.5,-25),(47.8,-616.8,-18.5)],[(9,-650,-52),(16,-658,-53),(19.8,-662.7,-46),(21.8,-664,-41)],[(4,-660,-59.5),(8,-666,-66),(11.5,-670.3,-69.2)],
    [(2.6,-668,-66.5),(5.5,-683,-76.5),(11.7,-691.8,-79.6)],[(2.,-670,-68),(3.6,-692,-81.5),(13.2,-709.6,-81.6)],[(1.4,-672,-69.5),(1.9,-697,-83),(1.9,-727,-86.5)]]
GRISE=(.70,.52,.50)
DES,ASC,PRO,NOY=(.78,.42,.34),(.38,.53,.74),(.82,.72,.52),(.58,.34,.33) # descendant, ascendant, propre, noyau
AN,PO,LA_,AL='Anterior funiculus','Posterior funiculus','Lateral funiculus','Anterolateral fasciculus';CP='Posterior horn of spinal cord';ZI_='Intermediate zone of spinal cord'
NOMS={
    'Anterior horn of spinal cord':('Corne antérieure de la moelle épinière','Cornu anterius medullae spinalis','Anterior horn of spinal cord',GRISE),
    'Posterior horn of spinal cord':('Corne postérieure de la moelle épinière','Cornu posterius medullae spinalis',CP,GRISE),
    'Central canal':('Canal central','Canalis centralis','Central structures of spinal cord',(.44,.80,.74)),
    'Lateral intermediate substance':('Substance intermédiaire latérale','Substantia intermedia lateralis',ZI_,GRISE),
    'Intermediolateral nucleus':('Noyau intermédiolatéral','Nucleus intermediolateralis',ZI_,NOY),
    'Intermediomedial nucleus':('Noyau intermédiomédial','Nucleus intermediomedialis',ZI_,NOY),
    'Nucleus proprius':('Noyau propre','Nucleus proprius',CP,NOY),
    'Spinal reticular process':('Processus réticulaire spinal','Processus reticularis spinalis',CP,NOY),
    'Posterior fasciculus proprius':('Faisceau postérieur propre','Fasciculus proprius posterior',PO,PRO),
    'Anterior fasciculus proprius':('Faisceau antérieur propre','Fasciculus proprius anterior',AN,PRO),
    'Lateral fasciculus proprius':('Faisceau latéral propre','Fasciculus proprius lateralis',LA_,PRO),
    'Posterolateral tract':('Tractus postérolatéral','Fasciculus posterolateralis',W_,ASC),
    'Lateral corticospinal tract':('Faisceau corticospinal latéral','Tractus corticospinalis lateralis',LA_,DES),
    'Anterior corticospinal tract':('Tractus corticospinal antérieur','Tractus corticospinalis anterior',AN,DES),
    'Tectospinal tract':('Tractus tectospinal','Tractus tectospinalis',AN,DES),
    'Medial reticulospinal tract':('Tractus réticulospinal médial','Tractus reticulospinalis medialis',AN,DES),
    'Lateral reticulospinal tract':('Tractus réticulospinal latéral','Tractus reticulospinalis lateralis',LA_,DES),
    'Lateral vestibulospinal tract':('Tractus vestibulospinal latéral','Tractus vestibulospinalis lateralis',AN,DES),
    'Medial vestibulospinal tract':('Tractus vestibulospinal médial','Tractus vestibulospinalis medialis',AN,DES),
    'Anterior spinothalamic tract':('Tractus spinothalamique antérieur','Tractus spinothalamicus anterior',AL,ASC),
    'Lateral spinothalamic tract':('Tractus spinothalamique latéral','Tractus spinothalamicus lateralis',AL,ASC),
    'Spinotectal tract':('Tractus spinotectal','Tractus spinotectalis',AL,ASC),
    'Anterior spinocerebellar tract':('Tractus spinocérébelleux antérieur','Tractus spinocerebellaris anterior',LA_,ASC),
    'Posterior spinocerebellar tract':('Tractus spinocérébelleux postérieur','Tractus spinocerebellaris posterior',LA_,ASC),
    'Rubrospinal tract':('Faisceau rubrospinal','Tractus rubrospinalis',LA_,DES),
    'White matter of spinal cord':('Substance blanche de la moelle épinière','Substantia alba medullae spinalis',W_,(.90,.86,.76)),
    'Nucleus of accessory nerve':('Noyau du nerf accessoire','Nucleus nervi accessorii','Anterior horn of spinal cord',NOY),
    'Spinal dura':('Dure-mère spinale','Dura spinalis','Dura',(.62,.66,.68)),
    'Cauda equina':('Queue-de-cheval','Cauda equina','Roots of nerves',(.839,.552,.072)),
}
SOURCES={'moelle':[W_,*FIN,'Nucleus of accessory nerve','Spinal dura','Cauda equina']}
