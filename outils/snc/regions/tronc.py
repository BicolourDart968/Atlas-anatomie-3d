"""Intérieur du tronc cérébral : noyaux, faisceaux, colliculi. L'enveloppe (mésencéphale, pont, bulbe) reste celle du modèle, sur laquelle
passent les nerfs et les vaisseaux déjà corrigés ; les noyaux des nerfs crâniens restent là où les nerfs du modèle arrivent.
Places d'après la synthèse et outils/snc/regles/tronc.json. Le noyau rouge et la substance noire viennent de profonds.py."""
from formes import *

# Plan médian : z du plancher (aqueduc, 4e ventricule, canal central) selon la hauteur, lu sur le modèle.
SOL=np.array([(17,-9.6),(14,-11.3),(11,-12.4),(8,-12.9),(5,-13.3),(2,-13.5),(-1,-13.5),(-4,-13.8),(-7,-14.3),(-10,-15),(-13,-15.8),(-16,-16.9),(-19,-17.7),(-22,-18.4),(-25,-19.5),(-28,-20.7),(-31,-22),(-34,-23.6),(-37,-25),(-40,-26.4),(-43,-27.7),(-46,-28.8),(-49,-29.8),(-52,-30.8),(-55,-31.8),(-60,-33.4)],float)
def sol(y): return np.interp(-np.asarray(y,float),-SOL[:,0],SOL[:,1])
class Piece:
    """Champ signé d'une réunion de maillages sur une grille fine qui descend jusqu'à la moelle (celle des autres régions s'arrête à y = -45)."""
    lo,h,n=np.array([-3.,-70,-42]),.5,np.array([60,184,112])
    def __init__(s,ids):
        o=False
        for i in ids: V,F=mesh(i);o=o|(sum(par(V,F,s.lo,s.h,s.n,a) for a in range(3))>=2)
        s.a=gaussian_filter((edt(~o)-edt(o))*s.h,1.).astype('f4')
    def __call__(s,p): return map_coordinates(s.a,((np.asarray(p,float)-s.lo)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
def colonne(P,r,n=8,pas=1.5):
    """Colonne le long du plancher : points (x, y, distance devant le plancher médian)."""
    return tube([(x,y,float(sol(y))+d) for x,y,d in P],r,n,pas=pas)
def ruban(P,n=12,pas=1.5):
    """Ruban dont le plan tourne : points (x, y, z, demi-largeur, demi-épaisseur, direction de la largeur)."""
    C=courbe([p[:3] for p in P],pas);t=np.linspace(0,1,len(C));T=np.r_[0,np.cumsum(np.linalg.norm(np.diff([p[:3] for p in P],axis=0),axis=1))];T/=T[-1];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];s/=s[-1]
    a,b=(np.interp(s,T,[p[k] for p in P]) for k in (3,4));u=np.stack([np.interp(s,T,[p[5][k] for p in P]) for k in range(3)],-1);D=np.gradient(C,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)
    u-=D*(u*D).sum(1,keepdims=True);u/=np.linalg.norm(u,axis=1,keepdims=True);v=np.cross(D,u);w=np.arange(n)*2*np.pi/n
    V=(C[:,None]+(a[:,None]*np.cos(w))[...,None]*u[:,None]+(b[:,None]*np.sin(w))[...,None]*v[:,None]).reshape(-1,3);m=len(C);V=np.concatenate([V,C[:1],C[-1:]]);F=[]
    for i in range(m-1):
        for j in range(n): p,q=i*n+j,i*n+(j+1)%n;F+=[(p,q,p+n),(q,q+n,p+n)]
    for j in range(n): F+=[(m*n,(j+1)%n,j),(m*n+1,(m-1)*n+j,(m-1)*n+(j+1)%n)]
    return V,np.array(F)
def miroir(M): return M[0]*[-1,1,1],M[1][:,::-1]
def deux(M): return joindre([M,miroir(M)])
FA,FM,FS=(.62,.70,.84),(.86,.72,.42),(.42,.62,.86) # voies : association, motrice, sensitive
GM,GS,GV,GR=(.80,.24,.20),(.26,.46,.78),(.90,.62,.22),(.55,.40,.60) # noyaux moteurs, sensitifs, végétatifs, autres
def construire(k):
    ME,PO,MO,V4,AQ=(Piece(q) for q in (['Midbrain.l','Base of peduncle.l'],['Pons.l'],['Medulla oblongata.l'],['Fourth ventricle'],['Aqueduct of midbrain']));x,y,z=k.x,k.y,k.z
    TR=lambda p:np.min([ME(p),PO(p),MO(p)],0);ab=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1]
    bloc=lambda f,lo,hi,h=.4,m=.25:grand(volume(lambda p:smax(f(p),TR(p)+m,.12-V4(ab(p)),.12-AQ(ab(p))),lo,hi,h,2))
    TM,TP,BU,VO='Grey matter of tegmentum of midbrain','Grey matter of pontine tegmentum','Brainstem','Tracts of brainstem'
    mil=lambda p:np.maximum(np.abs(p),[1.2,0,0])*[1,0,0]+p*[0,1,1] # les deux moitiés du modèle laissent une fente au milieu
    # -- Pièces du modèle redessinées : débris retirés, espace perforé tendu sur la fosse, pyramide jusqu'à la décussation, olive à sa largeur
    pc,sn,st=Piece(['Base of peduncle.l']),k.c['Substantia nigra.l'],k.c['+ST'] # l'arrière du pied du modèle est en fait la substance noire et le bas du noyau subthalamique
    pose('Base of peduncle','Base du pédoncule','Basis pedunculi','Cerebral peduncle',(.80,.279,.195),grand(volume(lambda p:smax(pc(p)-.1,.15-sn(p),.15-st(p)),[1,-2,-13],[22,22,13],.45,1),1))
    pose('Interpeduncular fossa','Fosse interpédonculaire','Fossa interpeduncularis','Midbrain',(.80,.279,.195),grand(volume(lambda p:smax(np.abs(ME(mil(p))-.35)-.33,x(p)-5.3,.05-x(p),.3-z(p),2.8-y(p),y(p)-13.6),[-.6,2,-1],[6.5,14.5,10],.33,1),1))
    pyr=np.array([(-21,3.3,-8.6,2.7,3.),(-25,3.45,-8.6,2.8,3.3),(-29,3.4,-9.9,2.8,3.4),(-34,3.2,-12.7,2.6,3.3),(-39,2.7,-17.4,2.2,2.5),(-43.6,2.1,-20.2,1.6,1.7)]);py=lambda p,c:np.interp(-y(p),-pyr[:,0],pyr[:,c])
    pyra=lambda p:smax((np.hypot((x(p)-py(p,1))/py(p,3),(z(p)-py(p,2))/py(p,4))-1)*2.4,MO(p)+.4,.4-x(p),-43.8-y(p),np.minimum(2.3-x(p),py(p,2)-.35*py(p,4)-z(p)))
    pose('Pyramid of medulla oblongata','Pyramide de la moelle allongée','Pyramis medullae oblongatae',BU,(.88,.80,.62),grand(volume(pyra,[-.5,-45,-24],[8,-20,-3],.4,2),1))
    oc=np.array([8.5,-29.3,-14.8]);oe=ell(oc,(3.35,7.6,3.6),rot(0,27));ol=lambda p:smax(oe(p),.8-pyra(p),MO(p)+.6) # du bord de la pyramide à la saillie du modèle, comme sur l'IRM d'Edlow 2019
    pose('Olive','Olive','Oliva',BU,(.80,.62,.40),grand(volume(lambda p:ol(p),[3,-39,-23],[14,-20,-7],.42,2),1))
    # -- Mésencéphale
    pose('Red nucleus','Noyau rouge','Nucleus ruber',TM,(.78,.22,.18),grand(volume(k.NR,[0,4,-7],[11,21,8],.45,1)))
    q0=lambda p:np.hypot(x(p),(z(p)-sol(y(p))+.9)*np.where(z(p)<sol(y(p))-.9,.82,1.))
    pose('Periaqueductal gray','Substance grise périaqueducale','Substantia grisea centralis mesencephali',TM,(.72,.62,.66),volume(lambda p:smax(q0(p)-2.75,.0-AQ(ab(p)),y(p)-14.5,2.-y(p),ME(mil(p))+.3),[-5,0,-20],[5,16,-6],.4,2),0)
    pose('Nucleus of oculomotor nerve','Noyau du nerf oculomoteur','Nucleus nervi oculomotorii','Oculomotor complex',GM,colonne([(.95,3.6,1.6),(1.05,7,1.5),(1.3,10,1.5),(1.5,12.8,1.5)],lambda t:.35+.75*np.sin(np.pi*min(1,t+.12))**.5 if t<.88 else .45,9,1.))
    pose('Accessory nucleus of oculomotor nerve','Noyau accessoire du nerf oculomoteur','Nucleus accessorius nervi oculomotorii','Oculomotor complex',GV,colonne([(.42,8.6,.55),(.42,10.6,.5),(.45,12.8,.5)],.34,7,1.))
    pose('Nucleus of trochlear nerve','Noyau du nerf trochléaire','Nucleus nervi trochlearis',TM,GM,boule((1.0,2.35,float(sol(2.3))+1.5),(.75,.85,.7)))
    pose('Superior colliculus','Colliculus supérieur','Colliculus superior','Tectum of midbrain',(.80,.52,.48),grand(volume(lambda p:smax(ell((3.7,12.5,-17.6),(3.9,3.,4.),rot(0,-12))(p),ME(p)-.35,.3-AQ(p),q0(p)*-1+3.1,.12-x(p)),[-.5,8,-23],[9,17,-12],.4,2)))
    pose('Inferior colliculus','Colliculus inférieur','Colliculus inferior','Tectum of midbrain',(.72,.40,.40),grand(volume(lambda p:smax(ell((3.8,6.1,-17.8),(3.7,3.1,3.8))(p),ME(p)-.45,.3-AQ(p),q0(p)*-1+3.1,.12-x(p)),[-.5,2,-23],[9,10,-12],.4,2)))
    pose('Brachium of superior colliculus','Bras du colliculus supérieur','Brachium colliculi superioris','Tectum of midbrain',FA,tube(ecarter([(6.4,12.8,-17.8),(9.8,13.4,-17.8),(13.6,13.6,-17.6),(16.2,12.9,-17.2)],[(k.T,1.)]),.8,8,.6))
    # -- Noyaux du V : colonne sensitive du mésencéphale à la moelle, noyau moteur en dedans
    pose('Mesencephalic nucleus of trigeminal nerve','Noyau mésencéphalique du nerf trijumeau','Nucleus mesencephalicus nervi trigemini',TM,GS,tube([(2.8,12.5,-13.4),(2.95,7,-14.6),(3.7,1,-14.6),(5.1,-3.2,-13.9),(6.8,-6.2,-13.)],.36,7,pas=1.5))
    pose('Principal sensory nucleus of trigeminal nerve','Noyau principal du nerf trijumeau','Nucleus principalis nervi trigemini',TP,GS,boule((9.4,-9.2,-12),(1.35,2.3,1.6)))
    pose('Motor nucleus of trigeminal nerve','Noyau moteur du nerf trijumeau','Nucleus motorius nervi trigemini',TP,GM,boule((6.5,-9.2,-12.2),(1.05,2.,1.25)))
    pose('Spinal nucleus of trigeminal nerve','Noyau spinal du nerf trijumeau','Nucleus spinalis nervi trigemini',BU,GS,tube([(9.2,-12.2,-13),(8.5,-17,-14.8),(7.7,-22,-16.6),(7.1,-28,-18.9),(6.5,-34,-21.6),(5.7,-40,-25),(5,-46,-27.4),(4.6,-52,-29),(4.4,-59,-31)],lambda t:1.25-.25*abs(2*t-1),9))
    # -- Plancher du 4e ventricule
    pose('Nucleus of abducens nerve','Noyau du nerf abducens','Nucleus nervi abducentis',TP,GM,bloc(ell((1.95,-17.2,-16.1),(1.15,1.7,1.35)),[0,-20,-19],[4,-14,-13],.35))
    pose('Motor nucleus of facial nerve','Noyau moteur du nerf facial','Nucleus nervi facialis',TP,GM,boule((5.3,-18.6,-11.8),(1.3,2.7,1.4),rot(0,-15)))
    pose('Superior salivatory nucleus','Noyau salivaire supérieur','Nucleus salivatorius superior',TP,GV,boule((4.5,-17.4,-15.4),(.55,.9,.55)))
    pose('Inferior salivatory nucleus','Noyau salivaire inférieur','Nucleus salivatorius inferior',BU,GV,boule((2.75,-22.9,-19.2),(.45,.75,.45)))
    pose('Nucleus of hypoglossal nerve','Noyau du nerf hypoglosse','Nucleus nervi hypoglossi',BU,GM,colonne([(1.15,-23.4,1.2),(1.2,-28,1.1),(1.2,-33,1.),(1.05,-39.2,1.4)],lambda t:.68-.3*abs(2*t-1)**3,8,1.))
    pose('Posterior nucleus of vagus nerve','Noyau postérieur du nerf vague','Nucleus posterior nervi vagi',BU,GV,colonne([(2.65,-24.4,-.7),(2.75,-28,-1.),(2.45,-33,-.8),(1.75,-38.4,-.1)],lambda t:.57-.25*abs(2*t-1)**3,8,1.))
    pose('Nucleus of solitary tract','Noyau du tractus solitaire','Nucleus tractus solitarii',BU,GS,colonne([(5.,-20.2,.6),(4.5,-24.5,-.9),(4.2,-29,-2.),(3.7,-34,-2.),(2.7,-40.5,-1.2)],lambda t:.72-.2*abs(2*t-1)**3,8,1.))
    pose('Nucleus ambiguus','Noyau ambigu','Nucleus ambiguus',BU,GM,tube([(5.7,-23.6,-15.4),(5.6,-29,-17.8),(5.3,-34,-20.6),(4.6,-38.6,-23.)],.42,7,pas=1.5))
    pose('Vestibular nuclei','Noyaux vestibulaires','Nuclei vestibulares',TP,GS,bloc(ell((6.5,-19.6,-18.7),(2.1,6.6,2.6),rot(0,18)),[2,-29,-26],[11,-11,-12],.45))
    pose('Anterior cochlear nucleus','Noyau cochléaire antérieur','Nucleus cochlearis anterior',BU,GS,boule((11.4,-21.2,-17.7),(.95,1.4,1.1)))
    pose('Posterior cochlear nucleus','Noyau cochléaire postérieur','Nucleus cochlearis posterior',BU,GS,boule((11.8,-22.3,-24.4),(1.5,1.15,.6),rot(1,20)))
    pose('Locus coeruleus','Locus coeruleus (locus céruléus)','Locus caeruleus',TP,(.22,.34,.62),bloc(lambda p:np.hypot(x(p)-3.3,(z(p)-np.interp(-y(p),[-1.5,1,5,9,13],[-14.4,-15.1,-16.1,-17,-18.3]))/1.15)-1.05+.02*(y(p)+5)**2/2,[1,-14,-21],[6,3,-11],.4,.2))
    # -- Raphé : lames médianes successives, forme schématique
    pose('Raphe nuclei','Noyaux du raphé','Nuclei raphes',BU,GR,joindre([boule((0,Y,float(sol(Y))+d),(.55,h,e),rot(0,a)) for Y,h,d,e,a in ((6.5,4.2,2.9,.9,0),(-2.5,4.2,6.4,1.8,0),(-11.5,4.,6.,1.5,12),(-20.5,3.6,5.6,1.9,18),(-29,4.2,5.4,1.4,24),(-38.5,4.4,4.6,1.2,24))]),0)
    # -- Pied du pont : îlots entre les faisceaux, forme schématique
    il=[(3.2,-3.4,3.6),(6.8,-3.8,4),(10.6,-4.4,2.4),(2.,-6.8,1.2),(5.4,-6.9,-1.4),(9.2,-7.4,-.6),(12.6,-8.2,-2),(3.3,-10.4,2.4),(7.3,-10.2,2.6),(10.8,-11.2,.2),(2.2,-13.6,-.8),(5.9,-13.8,-3.),(9.2,-14.6,-2.4),(3.4,-17,-2.8),(7.2,-17.2,-3.2),(12.9,-5.4,1.),(13.6,-11.2,-3.4),(12.2,-14.2,-4.6)]
    pose('Pontine nuclei','Noyaux du pont','Nuclei pontis','Basilar part of pons',GR,joindre([boule(c,(1.55+.25*np.sin(3.*i),.75,1.05+.2*np.cos(2.*i)),rot(1,25*np.sin(5.*i)),.45) for i,c in enumerate(il)]))
    # -- Olive : ruban plissé, ouvert en dedans et en arrière ; olive supérieure et corps trapézoïde
    co=oc+[.5,0,.4]
    def oliv(p):
        q=p-co;a=np.arctan2(q[...,2],q[...,0]);s=q[...,1];d=ol(p)+1.05+.42*np.sin(9*a+.9*np.sin(s*1.1))+.2*np.sin(2.1*s+2*a)
        return smax(np.abs(d)-.34,2.-np.hypot(q[...,0]+3.4,q[...,2]+2.4),ol(p)+.2)
    pose('Principal olivary nucleus','Noyau olivaire principal (olive bulbaire)','Nucleus olivaris principalis',BU,(.82,.50,.18),grand(volume(oliv,oc-[5,8,6],oc+[5,8,6],.27,1)))
    pose('Superior olivary nucleus','Noyau olivaire supérieur','Nucleus olivaris superior',TP,GS,boule((6.3,-17.3,-8.6),(.95,1.75,1.)))
    pose('Trapezoid body','Corps trapézoïde','Corpus trapezoideum',VO,FS,joindre([deux(tube([(0,Y,-6.2-.2*i),(4,Y-.2,-6.5-.2*i),(7.6,Y-.8,-8.2-.2*i),(10,Y-2.2,-12.2),(11,-20.4,-17)],.42,6)) for i,Y in enumerate((-15.2,-16.6,-18.))]),0)
    # -- Bas du bulbe : relais des cordons postérieurs, croisements sensitif et moteur
    pose('Gracile nucleus','Noyau gracile (de Goll)','Nucleus gracilis',BU,GS,bloc(lambda p:np.hypot((x(p)-1.75)/.85,(z(p)-np.interp(-y(p),[33,40,47],[-28.4,-29.6,-30.9]))/1.1)*.9-.85+np.maximum(np.abs(y(p)+40)-5.6,0),[0,-50,-35],[5,-31,-25],.35,.35))
    pose('Cuneate nucleus','Noyau cunéiforme (de Burdach)','Nucleus cuneatus',BU,GS,bloc(lambda p:np.hypot((x(p)-4.1)/1.05,(z(p)-np.interp(-y(p),[29,36,46],[-25.6,-28,-30.2]))/1.05)*.95-.95+np.maximum(np.abs(y(p)+37)-6.2,0),[1,-48,-35],[8,-28,-22],.35,.35))
    pose('Decussation of medial lemniscus','Décussation des lemnisques médiaux (fibres arquées internes)','Decussatio lemnisci medialis',VO,FS,joindre([deux(tube([(3.2,Y-1.6,float(sol(Y))-3.),(4.1,Y-.8,float(sol(Y))+.6),(2.6,Y,float(sol(Y))+3.6),(0,Y+.5,float(sol(Y))+4.6+.1*i),(-1.3,Y+1.8,float(sol(Y))+6.6)],.24,5)) for i,Y in enumerate((-33.5,-35.,-36.5,-38.,-39.5,-41.))]),0)
    pose('Decussation of pyramids','Décussation des pyramides','Decussatio pyramidum',VO,FM,joindre([(tube if i%2 else lambda *a,**b:miroir(tube(*a,**b)))([(1.8,Y+3,float(sol(Y+3))+9.),(1.1,Y+.8,float(sol(Y))+7.6),(-1.2,Y-1.6,float(sol(Y))+5.2),(-3.6,Y-4,float(sol(Y))+3.2),(-4.4,Y-7,float(sol(Y))+1.8)],.5,6) for i,Y in enumerate((-43.4,-44.4,-45.4,-46.4,-47.4,-48.4,-49.4,-50.4,-51.4,-52.4))]),0)
    # -- Grandes voies
    pose('Medial lemniscus','Lemnisque médial (ruban de Reil)','Lemniscus medialis',VO,FS,ruban([(1.25,-35.5,-17.6,1.5,.6,(0,.4,1)),(1.25,-31,-14.4,2.6,.7,(0,.4,1)),(1.35,-25,-11.2,2.5,.75,(0,.4,1)),(2.6,-20,-8.9,2.,.85,(.8,.1,.6)),(4,-15,-7.6,2.9,.85,(1,0,-.1)),(4.9,-8,-6.9,3.3,.85,(1,0,-.15)),(6.8,-1,-7.,3.,.85,(1,0,-.35)),(9.6,5,-7.6,2.6,.8,(.8,.2,-.7)),(11.6,10.5,-6.2,2.3,.8,(.7,.3,-.8)),(11.8,15.6,-8.8,2.2,.8,(.8,.2,-.6)),(12.2,18.6,-9.4,2.,.7,(.8,.2,-.6))]))
    pose('Spinal lemniscus','Lemnisque spinal (faisceau spinothalamique)','Lemniscus spinalis',VO,(.30,.50,.74),tube([(5.2,-58,-27),(5.3,-50,-24.6),(5.8,-42,-21.6),(7.7,-34,-20.8),(8.1,-28,-18.6),(8.6,-21,-14.4),(8.8,-13,-9.6),(10.2,-5,-8.2),(11.6,2,-10.4),(11.5,9,-12.6),(11.9,14,-11.6),(13.,18.4,-10.2)],.62,7))
    pose('Lateral lemniscus','Lemnisque latéral','Lemniscus lateralis',VO,(.34,.66,.70),ruban([(6.6,-16.2,-9.2,.7,.5,(0,0,1)),(9.6,-10,-9.6,1.2,.5,(0,0,1)),(10.8,-4,-11.4,1.5,.5,(0,0,1)),(9.8,1.5,-14.4,1.5,.5,(.3,0,1)),(6.6,5.4,-17.2,1.2,.5,(.6,0,1))],8))
    pose('Medial longitudinal fasciculus','Faisceau longitudinal médial (bandelette longitudinale postérieure)','Fasciculus longitudinalis medialis',VO,(.92,.82,.46),colonne([(.85,13.5,3.3),(.85,8,3.3),(.8,2.5,3.2),(.75,-4,2.),(.72,-14,1.6),(.7,-20,1.8),(.7,-27,3.),(.7,-36,3.2),(.75,-46,4.6),(.8,-57,5.6)],.55,7,2.))
    pose('Central tegmental tract','Tractus central du tegmentum','Tractus tegmentalis centralis',VO,FA,tube([(4.8,8.2,-3.4),(4.3,3,-7.6),(3.7,-7,-9.8),(3.3,-15,-10.4),(3.3,-19,-10.8),(5.1,-22.4,-12.6),(7.2,-25.2,-14.2)],.75,8))
    pose('Decussation of superior cerebellar peduncles','Décussation des pédoncules cérébelleux supérieurs','Decussatio pedunculorum cerebellarium superiorum',VO,(.80,.66,.50),joindre([(tube if i%2 else lambda *a,**b:miroir(tube(*a,**b)))([(5.7,1.5+.1*i,-12.6),(3.2,1.7+.4*i,-10.2),(1.7,2.3+.5*i,-8.5),(0,3.+.5*i,-7.6),(-2.4,4.6+.4*i,-6.2),(-4.4,7.2+.1*i,-3.4)],.62,7) for i in range(6)]),0)
SOURCES={**{n:'cours' for n in ('Periaqueductal gray','Nucleus of oculomotor nerve','Accessory nucleus of oculomotor nerve','Nucleus of trochlear nerve','Superior colliculus','Inferior colliculus','Nucleus of abducens nerve','Motor nucleus of facial nerve','Superior salivatory nucleus','Inferior salivatory nucleus',
    'Nucleus of hypoglossal nerve','Posterior nucleus of vagus nerve','Nucleus ambiguus','Vestibular nuclei','Anterior cochlear nucleus','Posterior cochlear nucleus')},'Red nucleus':'cit168','Substantia nigra':'cit168','Substantia nigra pars compacta':'cit168','Substantia nigra pars reticulata':'cit168','Base of peduncle':'modele','Interpeduncular fossa':'cours','Pyramid of medulla oblongata':'cours','Olive':'irm','Principal olivary nucleus':'irm'}
