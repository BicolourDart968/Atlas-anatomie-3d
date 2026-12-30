"""Structures absentes jusqu'ici, posées d'après les pièces déjà reconstruites (`fait`) : parties de noyaux, petites voies, plexus choroïdes
des 3e et 4e ventricules, replis de la dure-mère, moelle. Schématiques : placées par les règles d'outils/snc/regles, sans source 3D.
Cette région se construit après toutes les autres."""
from formes import *
from regions.tronc import Piece,sol,colonne,deux,FA,FM,FS,GM,GS,GV,GR

class Local:
    """Champ signé d'un ou de plusieurs maillages, sur une grille serrée autour d'eux."""
    def __init__(s,M,h=.45,marge=5.,liss=.6):
        V=np.concatenate([m[0] for m in M]);s.h=h;s.lo=V.min(0)-marge;s.n=np.ceil((np.ptp(V,axis=0)+2*marge)/h).astype(int)+1;o=False
        for v,f in M: o=o|(sum(par(v,f,s.lo,h,s.n,a) for a in range(3))>=2)
        s.a=gaussian_filter((edt(~o)-edt(o))*h,liss).astype('f4')
    def __call__(s,p): return map_coordinates(s.a,((np.asarray(p,float)-s.lo)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
    def interieur(s): i=np.argwhere(s.a<0);return i*s.h+s.lo
def pente(f,p,e=.3): return np.stack([f(p+d)-f(p-d) for d in np.eye(3)*e],-1)/(2*e)
def guide(P,dehors=(),dedans=(),n=50,pas=1.5):
    """Comme `ecarter`, pour des champs sans gradient."""
    P=courbe(P,pas);E=P[[0,-1]].copy()
    for _ in range(n):
        for f,m in dehors: P=P+np.clip(m-f(P),0,.8)[:,None]*pente(f,P)
        for f,m in dedans: P=P-np.clip(f(P)+m,0,.8)[:,None]*pente(f,P)
        P[1:-1]+=.35*((P[:-2]+P[2:])/2-P[1:-1]);P[[0,-1]]=E
    return P
def capsule(p,L,r):
    """Distance à une ligne brisée, moins r."""
    d=np.full(np.shape(p)[:-1],99.);L=np.array(L,float)
    for a,b in zip(L,L[1:]): t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.minimum(d,np.linalg.norm(p-a-t[...,None]*(b-a),axis=-1))
    return d-r
def construire(k):
    T,C,P,VL,W,PC,x,y,z=k.T,k.C,k.P,k.VL,k.W,k.PC,k.x,k.y,k.z
    F=lambda *n,**o:Local([fait(i) for i in n],**o)
    boite=lambda f,m=1.:(f.lo+4,f.lo+f.h*f.n-4)
    TR=Piece(['Midbrain.l','Pons.l','Medulla oblongata.l']);V4=Piece(['Fourth ventricle'])
    ab=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1];VO,BU,TP,TM='Tracts of brainstem','Brainstem','Grey matter of pontine tegmentum','Grey matter of tegmentum of midbrain'
    bloc=lambda f,lo,hi,h=.4,m=.3:grand(volume(lambda p:smax(f(p),TR(p)+m,.12-V4(ab(p))),lo,hi,h,2))
    # -- Substance noire : la compacte contre la calotte, la réticulée contre le pied
    SN=F('Substantia nigra',h=.35,liss=.5);q=SN.interieur();c=np.quantile(PC(q),.63);on=lambda p:PC(p)-c+.28*np.sin(y(p)*1.7)+.2*np.sin(x(p)*2.1+1);a,b=boite(SN)
    pose('Substantia nigra pars compacta','Substance noire, partie compacte','Pars compacta substantiae nigrae','Midbrain',(.05,.04,.06),grand(volume(lambda p:smax(SN(p)+.05,.06-on(p)),a,b,.4,1),2))
    pose('Substantia nigra pars reticulata','Substance noire, partie réticulée','Pars reticulata substantiae nigrae','Midbrain',(.34,.24,.20),grand(volume(lambda p:smax(SN(p)+.05,on(p)+.06),a,b,.4,1)))
    # -- Quatre noyaux vestibulaires dans la plage commune
    VN=F('Vestibular nuclei',h=.35,liss=.4);a,b=boite(VN);sup=lambda p:-16.8-y(p);lat=ell((8.,-18.2,-18.2),(1.5,1.7,1.7));med=lambda p:x(p)-6.45+.10*(y(p)+19)
    for en,fr,la,f,co in (('Superior vestibular nucleus','Noyau vestibulaire supérieur (de Bechterew)','Nucleus vestibularis superior',lambda p:sup(p)+.06,(.30,.52,.84)),
        ('Lateral vestibular nucleus','Noyau vestibulaire latéral (de Deiters)','Nucleus vestibularis lateralis',lambda p:smax(lat(p),.06-sup(p)),(.16,.34,.62)),
        ('Medial vestibular nucleus','Noyau vestibulaire médial (de Schwalbe)','Nucleus vestibularis medialis',lambda p:smax(med(p)+.06,.06-sup(p),.12-lat(p)),(.40,.60,.80)),
        ('Inferior vestibular nucleus','Noyau vestibulaire inférieur (de Roller)','Nucleus vestibularis inferior',lambda p:smax(.06-med(p),.06-sup(p),.12-lat(p)),(.24,.44,.58))):
        pose(en,fr,la,TP,co,grand(volume((lambda f:lambda p:smax(VN(p)+.05,f(p)))(f),a,b,.35,1)))
    # -- Formation réticulée : deux colonnes le long du raphé
    RN=F('Red nucleus');S0=lambda p:sol(y(p))
    col=lambda x0,d,rx,rz,y0,y1:(lambda p:smax((np.hypot((x(p)-x0(y(p)))/rx,(z(p)-S0(p)-d(y(p)))/rz)-1)*rx,y0-y(p),y(p)-y1,.3-RN(p)))
    pose('Medial reticular formation','Formation réticulée médiale','Formatio reticularis medialis',BU,(.70,.52,.62),bloc(col(lambda h:2.3,lambda h:np.interp(-h,[-14,0,20,40,50],[3.6,4.6,4.6,4.2,5.]),1.05,1.9,-48,13),[0,-50,-34],[5,15,-3],.5,.4))
    pose('Lateral reticular formation','Formation réticulée latérale','Formatio reticularis lateralis',BU,(.60,.42,.54),bloc(col(lambda h:np.interp(-h,[-10,0,20,40],[5.6,5.4,5.,3.9]),lambda h:np.interp(-h,[-10,0,20,40],[1.6,3.8,3.4,3.]),1.1,1.5,-44,9),[2,-46,-34],[9,11,-3],.5,.4))
    # -- Bulbe : area postrema, cunéiforme accessoire, olives accessoires
    pose('Area postrema','Area postrema','Area postrema',BU,(.74,.44,.36),bloc(lambda p:smax(ell((1.15,-33.4,-24.4),(.95,2.,1.5))(p),V4(ab(p))-.75),[-.5,-37,-28],[3,-30,-20],.25,.15))
    pose('Accessory cuneate nucleus','Noyau cunéiforme accessoire (de Monakow)','Nucleus cuneatus accessorius',BU,GS,bloc(ell((6.3,-32.4,-26.2),(.8,2.1,.9)),[4,-36,-30],[9,-29,-23],.35,.35))
    o=np.array([8.5,-29.3,-14.8])
    pose('Medial accessory olivary nucleus','Noyau olivaire accessoire médial','Nucleus olivaris accessorius medialis',BU,(.82,.50,.18),boule(o+[-3.9,-.8,-.6],(.38,3.6,1.2),rot(1,25)))
    pose('Dorsal accessory olivary nucleus','Noyau olivaire accessoire postérieur','Nucleus olivaris accessorius posterior',BU,(.82,.50,.18),boule(o+[-4.2,.2,-2.5],(.95,2.8,.3),rot(0,8)))
    # -- Petites voies du tronc
    t=lambda P,r,n=6,m=.45:tube(guide(P,dedans=[(lambda p:TR(ab(p)),m)]),r,n)
    pose('Trigeminal lemniscus','Lemnisque trigéminal (quinto-thalamique)','Lemniscus trigeminalis',VO,(.36,.58,.86),t([(8.6,-8.8,-11.2),(4,-6.6,-9.4),(0,-4.6,-8.9),(-5,-1,-8.4),(-9.,5,-9.2),(-10.8,10.5,-7.8),(-11.4,15.4,-9.8),(-12.,19.2,-10.4)],.5))
    pose('Dorsal longitudinal fasciculus','Faisceau longitudinal dorsal (de Schütz)','Fasciculus longitudinalis posterior',VO,FA,colonne([(.7,14,.6),(.7,6,.6),(.7,-4,.45),(.7,-16,.45),(.6,-28,.45),(.55,-37,.6)],.26,6,2.))
    pose('Tectospinal tract of brainstem','Tractus tectospinal (partie du tronc)','Tractus tectospinalis',VO,(.90,.66,.34),t([(3.4,11.4,-16.4),(4.1,9.6,-12.2),(2.4,7.6,-9.2),(0,6.6,-8.6),(-.95,4,-8.9),(-.95,-4,-10.4),(-.9,-20,-14.3),(-.9,-30,-17.),(-.9,-45,-22.6),(-1.,-57,-26.6)],.34))
    pose('Rubrospinal tract of brainstem','Tractus rubrospinal (partie du tronc)','Tractus rubrospinalis',VO,(.86,.36,.26),t([(3.8,8.8,-1.2),(1.9,6.8,-3.2),(0,5.6,-4.6),(-4,3.4,-7.),(-8.2,-3,-10.4),(-9.8,-12,-10.),(-9.6,-21,-15.6),(-9.8,-28,-20.4),(-8.8,-34,-23.),(-6.4,-46,-25.4),(-5.4,-57,-27.6)],.42))
    pose('Anterior spinocerebellar tract of brainstem','Tractus spinocérébelleux antérieur (partie du tronc)','Tractus spinocerebellaris anterior',VO,FS,t([(6.6,-57,-27),(7.4,-46,-25),(9.8,-36,-22.4),(11.4,-26,-18.4),(12.2,-15,-11),(12.4,-6,-12.4),(10.4,-1,-16.2),(8.4,-3.,-20.4),(6.6,-7,-26)],.45,6,.7))
    pose('Medullary striae of fourth ventricle','Stries médullaires du 4e ventricule','Striae medullares ventriculi quarti',BU,(.92,.88,.74),grand(volume(lambda p:smax(np.abs(V4(ab(p))-.03)-.24,np.min([np.abs(y(p)+21.3+.75*i+.05*i*x(p)-.08*x(p))-.2 for i in range(4)],0),S0(p)-5.5-z(p),.25-x(p),x(p)-10.5),[-.2,-26,-28],[11,-19,-14],.22,1),4))
    # -- Plexus choroïdes des 3e et 4e ventricules, dans le toit
    bosse=lambda p:.28*np.sin(3.1*y(p)+1.7*x(p))+.28*np.sin(2.7*z(p)+2.3*x(p));ROUGE=(.66,.22,.22)
    def plan(p,L):
        d=99.
        for (a,b),(c_,e) in zip(L,L[1:]): u=np.array([c_-a,e-b]);q=np.stack([x(p)-a,y(p)-b],-1);s=np.clip(q@u/(u@u),0,1);d=np.minimum(d,np.linalg.norm(q-s[...,None]*u,axis=-1))
        return d
    pose('Choroid plexus of fourth ventricle','Plexus choroïde du 4e ventricule','Plexus choroideus ventriculi quarti','Cranial pia',ROUGE,(lambda M:reduire(*M,2200,True))(grand(volume(lambda p:(lambda v,q:smax(v+.12,-v-1.5+bosse(p),plan(q,[(.9,-32.5),(1.,-23.5),(3,-21.6),(8,-21.4),(13,-21.)])-1.05-bosse(p),z(p)-S0(p)+1.6+.12*x(q)))(V4(ab(p)),ab(p)),[-14,-34,-36],[14,-19,-14],.38,1),3)),0)
    V3=F('Third ventricle',h=.35,liss=.5)
    pose('Choroid plexus of third ventricle','Plexus choroïde du 3e ventricule','Plexus choroideus ventriculi tertii','Cranial pia',ROUGE,(lambda M:reduire(*M,1400,True))(grand(volume(lambda p:smax(V3(p)+.05,-V3(p+[0,2.1,0])+.5*bosse(p),.12-np.abs(x(p)),-19.5-z(p),z(p)-8.6,21-y(p)),[-2.5,20,-21],[2.5,34,10],.3,1),2)),0)
    # -- Capsule interne : fibres derrière et sous le noyau lenticulaire
    CP=F('Posterior limb of internal capsule');CI=(.72,.60,.38);hors=lambda p:smax(.3-T(p),.4-VL(p),.3-C(p),.35-P(p),.12-CP(p),W(p)+.6)
    pose('Retrolentiform part of internal capsule','Partie rétrolenticulaire de la capsule interne','Pars retrolentiformis capsulae internae','Internal capsule',CI,grand(volume(lambda p:smax(ell((27.5,25.5,-17.),(5.2,7.5,4.6),rot(1,-25))(p),hors(p)),[18,14,-25],[38,38,-8],.6,2)))
    pose('Sublentiform part of internal capsule','Partie sous-lenticulaire de la capsule interne','Pars sublentiformis capsulae internae','Internal capsule',CI,grand(volume(lambda p:smax(ell((26.5,17.6,-9.5),(8.,4.,7.5),rot(1,-12))(p),hors(p),.3-k.OT(p),.3-k.HI_(p),.3-k.AM(p)),[17,12,-19],[36,24,0],.55,2)))
    # -- Lames médullaires du noyau lenticulaire, noyau basal, amygdale
    GE,GI=F('External segment of globus pallidus',h=.4),F('Internal segment of globus pallidus',h=.4);AM=k.AM
    lame=lambda A,B:(lambda p:smax(np.abs(A(p)-B(p))/2-.34,A(p)-1.3,B(p)-1.3));a,b=boite(GE);a=np.minimum(a,boite(GI)[0]);b=np.maximum(b,boite(GI)[1])
    pose('Medullary laminae of lentiform nucleus','Lames médullaires du noyau lenticulaire','Laminae medullares nuclei lentiformis','Corpus striatum',(.90,.86,.76),(lambda M:reduire(*M,2200,True))(grand(joindre([volume(lame(k.P,GE),a,b,.66,1),volume(lame(GE,GI),a,b,.66,1)]),2)))
    AC=F('Anterior commissure')
    pose('Basal nucleus of Meynert','Noyau basal (de Meynert)','Nucleus basalis','Corpus striatum',(.78,.48,.40),grand(volume(lambda p:smax(ell((16.5,16.8,9.),(5.4,.95,3.6),rot(2,6))(p),.3-GE(p),.3-GI(p),.3-k.P(p),.3-AC(p),.3-k.OT(p),.3-AM(p),.3-PC(p)),[7,12,3],[26,22,16],.4,2)))
    AL=Local([mesh('Amygdaloid body.l')],h=.45);q=AL.interieur();u=np.array([-.80,.55,-.2]);h=np.quantile(q@u,.875);a,b=boite(AL);ce=ell(q.mean(0)+[-.6,3.,-3.2],(2.9,2.6,2.7))
    pose('Basolateral nuclear group of amygdaloid body','Groupe basolatéral de l\'amygdale','Pars basolateralis corporis amygdaloidei','Basal forebrain',(.70,.42,.34),grand(volume(lambda p:smax(AL(p)+.1,p@u-h+.1,.1-ce(p)),a,b,.55,1)))
    pose('Corticomedial nuclear group of amygdaloid body','Groupe corticomédial de l\'amygdale','Pars corticomedialis corporis amygdaloidei','Basal forebrain',(.84,.58,.40),grand(volume(lambda p:smax(AL(p)+.1,h+.1-p@u,.1-ce(p)),a,b,.5,1)))
    pose('Central nucleus of amygdaloid body','Noyau central de l\'amygdale','Nucleus centralis corporis amygdaloidei','Basal forebrain',(.56,.26,.30),grand(volume(lambda p:smax(AL(p)+.1,ce(p)),a,b,.45,1)))
    # -- Faisceaux du télencéphale
    CT='Cerebral tracts';dw=lambda A,m=1.6,*d:ecarter(A,[(P,1.4),(VL,1.4),(C,1.),(T,1.),*d],[(W,m)],pas=3)
    from regions.faisceaux import terminaisons
    libre=lambda p:np.all([F_(p)>1. for F_ in (VL,P,C,T,k.HI_)],0)&(W(p)<-.9)&(p[...,0]>4)
    fx=lambda n,g,**q:terminaisons([n],faisceau([n],g,[(VL,.35),(P,.35),(C,.35),(T,.35),(k.HI_,.3)],[(W,.35)],**q),libre)
    pose('Arcuate fasciculus','Faisceau arqué','Fasciculus arcuatus',CT,(.22,.50,.80),fx('Arcuate_Fasciculus',[(54,40,22),(49,45,12),(42,47,-4),(38,43,-17),(37,35,-29),(41,25,-38),(49,14,-43),(58,8,-40),(60,6,-32)],k=1.3,rmax=13))
    pose('Superior fronto-occipital fasciculus','Faisceau occipito-frontal supérieur','Fasciculus occipitofrontalis superior',CT,(.40,.56,.78),fibres(ecarter([(15.5,40,33),(15.8,46,18),(16.8,48.4,0),(19,45,-16),(25,36,-31)],[(VL,1.),(C,1.),(T,2.)],[(W,1.)],pas=3),.6,.35,4,.8,.8,pas=3))
    pose("Meyer's loop",'Boucle (anse) de Meyer','Ansa Meyeri',CT,(.96,.80,.20),joindre([tube(ecarter(A,[(VL,.9),(P,.8),(AM,.8),(k.HI_,.8)],[(W,.8)],pas=2.5),.55,6,pas=2.5) for A in ([(21.5,12.5,-13),(27,15.5,-6),(32.5,15.,.5),(37.5,12.,3.),(39.5,9.5,-3),(40,9,-16),(38,8.5,-34),(27,8,-56),(13,9,-73)],[(21.5,13,-13.5),(27.5,16.2,-8),(33,16.2,-2),(38.4,13.6,.5),(40.6,11,-6),(41,10.4,-18),(38.6,10,-36),(28,9.4,-57),(13.5,10.4,-74)],[(21.5,13.4,-14),(28,17,-10),(34,17.4,-5),(39.4,15,-3),(41.6,12.6,-10),(41.6,12,-22),(39,11.4,-38),(28.6,11,-58),(13.8,12,-75)])]))
    pose('Posterior thalamic radiation','Radiation thalamique postérieure (du pulvinar)','Radiatio thalamica posterior',CT,(.86,.60,.24),fx('Thalamic_Radiation_Posterior',[(16,23,-19),(23,27,-22),(27,33,-30),(27,37,-40),(25,40,-50),(22,45,-62),(18,47,-74),(15,47,-84)],k=1.25,rmax=22,bouts=(.5,None)))
    cn=lambda i:[(48+.4*i,45-2*i,6+i),(38,48-i,6+.6*i),(24,44.5,8.4+.4*i),(19.4,37,9.8+.5*i),(16.6,29.4,10.6+.4*i),(14.6,20.5,7.4+.3*i),(12.4-.6*i,10,5.8+.3*i),(7.4-.4*i,0,3.2),(5.2-.3*i,-10,.6),(3.8,-19,-6.)]
    pose('Corticonuclear fibres','Fibres cortico-nucléaires (faisceau géniculé)','Fibrae corticonucleares',CT,(.90,.54,.16),joindre([tube(vers(np.array(cn(i),float)[::-1],W),.5,6,pas=3) for i in (-1,0,1)]))
    fp=lambda i:[(17,74-abs(i)*3,14-10*i),(21,63,13-9*i),(24.4,54,12.6-6*i),(22.4,43,13.4-2.*i),(18.6,32,13-1.*i),(15.4,22,10-.6*i),(12.,13.5,7.8),(9.4-.5*i,7,6.4),(5.6-.4*i,-1,3.4),(3.8,-8-1.5*i,.4)]
    pose('Frontopontine fibres','Fibres fronto-pontiques','Fibrae frontopontinae',CT,(.94,.66,.30),joindre([tube(vers(ecarter(np.array(fp(i),float)[::-1],[(C,.6),(P,.6),(k.Gp,.9)],pas=3),W),.5,6,pas=3) for i in (-1,0,1)]))
    pose('Medial forebrain bundle','Faisceau médian du télencéphale','Fasciculus medialis telencephali',CT,(.70,.44,.66),fibres([(3.4,23,19.5),(5.2,19.4,15),(6.6,17.6,10.5),(5.4,15.6,6),(3.4,12.2,.6),(1.9,7.5,-2.6),(1.7,2.4,-6)],.5,.26,5,.5,.4,pas=2))
    GF=(.80,.70,.44)
    pose('Ansa lenticularis','Anse lenticulaire','Ansa lenticularis',CT,GF,joindre([tube([(18-i,20.4,3+2.2*i),(15-.6*i,17.6,6.4+1.4*i),(11-.3*i,16.6,8.8+.6*i),(8,18.6,7.4+.3*i),(6.6,21.4,3.4),(7,24,1)],.34,6,pas=1.5) for i in (0,1,2)]))
    fin=lambda M:reduire(*grand(M),900,True)
    ZI,SU=F('Zona incerta',h=.35,liss=.4),F('Subthalamic nucleus',h=.35,liss=.4);nappe=lambda A,B,d,e:(lambda p:smax(np.abs(A(p)-B(p))/2-e,A(p)-d,B(p)-d))
    pose('Lenticular fasciculus','Faisceau lenticulaire (champ H2 de Forel)','Fasciculus lenticularis',CT,GF,joindre([fin(volume(lambda p:smax(nappe(ZI,SU,1.5,.24)(p),.15-T(p)),[1,12,-6],[17,23,7],.36,1)),*(tube([(17.8,21.8,-.6+1.8*i),(15.2,19.,-1.+1.5*i),(12.4,17.6,-1.4+1.4*i)],.32,6,pas=1.5) for i in (0,1,2))]))
    pose('Thalamic fasciculus','Faisceau thalamique (champ H1 de Forel)','Fasciculus thalamicus',CT,GF,fin(volume(nappe(ZI,T,1.6,.26),[1,13,-6],[16,24,7],.36,1)))
    pose('Nigrostriatal fibres','Fibres nigro-striées','Fibrae nigrostriatales',CT,(.46,.36,.50),joindre([tube(q,.3,6,pas=2) for q in ([(9.6,11,1.5),(12,15.2,5.6),(14.4,19.2,7),(18.6,24.6,9.6),(24,29.6,8.4)],[(8.6,11,2.6),(11,15.4,6),(13.4,20.4,8.6),(16.6,27.4,12.6),(20,34,16)],[(7.6,11,3.6),(10,15.6,6.8),(12.4,20.6,10),(13.8,27.6,15.6),(12.6,33.4,19.6)])]))
    # -- Dure-mère : faux du cervelet, diaphragme de la selle, cavum trigéminal ; granulations arachnoïdiennes
    DU='Cranial dura';DM=(.80,.74,.66);SO=mesh('Occipital sinus')[0];ys=np.arange(-41,-15,2.5);L=np.array([(0,h,SO[np.abs(SO[:,1]-h)<2][:,2].mean()+.8) for h in ys])
    VE=F('Tuber of vermis','Pyramis of vermis','Uvula of vermis','Folium of vermis',h=.6)
    pose('Falx cerebelli','Faux du cervelet','Falx cerebelli',DU,DM,grand(volume(lambda p:smax(np.abs(x(p))-.45,capsule(p*[0,1,1],L,5.6*np.clip((y(p)+46)/12,.35,1)),.5-VE(p)),[-1.5,-46,-78],[1.5,-10,-40],.45,1)),0)
    HY=Local([mesh('Adenohypophysis'),mesh('Neurohypophysis')],h=.4)
    pose('Diaphragma sellae','Diaphragme de la selle','Diaphragma sellae',DU,DM,grand(volume(lambda p:smax(np.abs(y(p)-5.6-.03*(z(p)-14)**2/2)-.32,(np.hypot(x(p)/6.6,(z(p)-15.5)/5.6)-1)*5,.7-HY(p),2.7-np.hypot(x(p),z(p)-15.)),[-8,3,8],[8,9,24],.36,1)),0)
    V,G5=mesh('Trigeminal nerve (V).l');NV=Local([(V,G5)],h=.45)
    pose('Trigeminal cave','Cavum trigéminal (de Meckel)','Cavum trigeminale',DU,DM,(lambda M:reduire(*M,1200,True))(grand(volume(lambda p:smax(np.abs(NV(p)-.95)-.3,2.-z(p),z(p)-14.5),[6,-24,-4],[27,-4,16],.42,1))))
    SS=mesh('Superior sagittal sinus')[0];al=np.random.default_rng(3);G=[]
    for i,zz in enumerate(np.linspace(-52,44,17)):
        s=SS[np.abs(SS[:,2]-zz)<5];r=al.uniform(.9,1.7);G.append(boule((al.uniform(2.6,5.4),s[:,1].max()-al.uniform(2.6,3.8),zz),(r,r*.85,r*1.1),h=.8))
    pose('Arachnoid granulations','Granulations arachnoïdiennes (de Pacchioni)','Granulationes arachnoideae','Meninges',(.86,.82,.74),joindre(G))
    # -- Moelle : lignes suivies à distance fixe de l'axe, dans la corne postérieure et devant le canal
    CO=mesh('Posterior horn of spinal cord')[0];CO=CO[CO[:,0]>.1];CC=mesh('Central canal')[0];hs=np.arange(-58,-538,-6.);ax=lisser_ligne(np.array([[0,h,np.interp(h,*(lambda s:(s[:,1],s[:,2]))(CC[np.argsort(CC[:,1])]))] for h in hs]),3)
    tg=np.gradient(ax,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);ar=np.cross(tg,[1,0,0]);ar*=-np.sign(ar[:,2:]);bout,base=[],[]
    for c_,d,n in zip(ax,tg,ar):
        s=CO[np.abs((CO-c_)@d)<4]
        if len(s)<6: s=CO[np.argsort(np.abs((CO-c_)@d))[:24]]
        e=(s-c_)@n;j=s[e>np.quantile(e,.85)];i=s[e<np.quantile(e,.4)];bout.append(c_+[j[:,0].mean(),0,0]+n*(np.quantile(e,.97)-.55));base.append(c_+[i[:,0].min()+1.05,0,0]+n*(e.min()+1.5))
    bout,base=lisser_ligne(np.array(bout),2),lisser_ligne(np.array(base),2)
    pose('Substantia gelatinosa','Substance gélatineuse (de Rolando)','Substantia gelatinosa','Posterior horn of spinal cord',(.86,.60,.56),tube(bout,.62,7,.7,pas=5.))
    m=(hs<-150)&(hs>-430);pose('Posterior thoracic nucleus','Noyau thoracique postérieur (colonne de Clarke)','Nucleus thoracicus posterior','Posterior horn of spinal cord',(.62,.30,.34),tube(base[m],.45,7,pas=6.))
    av=ax-ar*1.15;pose('Anterior white commissure','Commissure blanche antérieure de la moelle','Commissura alba anterior','White matter of spinal cord',(.92,.88,.78),tube(av,1.5,8,.17,v=(1,0,0),pas=6.),0)
    # -- Pièces du modèle redessinées à la bonne place
    HC=Local([mesh('Hippocampal commissure')],h=.35,liss=.3)
    pose('Hippocampal commissure','Commissure hippocampale','Commissura hippocampi','Commissural fibres of telencephalon',(.90,.84,.68),fin(volume(lambda p:smax(np.minimum(HC(p),np.abs(HC(p))-.12),np.abs(x(p))-12,-27.5-z(p),z(p)+11),[-13,26,-29],[13,38,-10],.35,1)),0)
    pose('Stria terminalis','Strie terminale','Stria terminalis','Telencephalon',(.88,.80,.56),tube(ecarter([(24.5,13,3.5),(26.4,13,-4),(27.3,16,-14),(25.4,24,-23),(18.5,33.5,-20.5),(12.8,37,-13),(10.8,38,-6),(9.4,36.5,2),(6.2,31,8.8),(4,24.4,12.6),(3.6,18.5,14.6)],[(VL,.75),(T,.6),(C,.5)],pas=1.5),.5,7,pas=1.5))
    MD=[F(n,h=.45) for n in ('Mediodorsal nucleus of thalamus','Anterior nuclei of thalamus')]
    pose('Stria medullaris thalami','Strie médullaire thalamique','Stria medullaris thalami','White matter of diencephalon',(.90,.84,.62),tube(guide([(4.9,19.6,14.2),(4.4,25,10.8),(3.4,29,6),(2.6,30.5,0),(2.4,30.4,-6),(2.6,28.6,-12),(2.9,25,-16.6),(2.8,20.4,-18)],[(m,.5) for m in MD]),.45,7,pas=1.5))
    pose('Mamillary body','Corps mamillaire','Corpus mammillare','Diencephalon',(.92,.86,.72),boule((3.05,12.6,7.1),(2.55,2.6,2.65)))
    for n in GARDE: # segment bulbaire, jusqu'au noyau
        V,f_=mesh(n);h=V[(V[:,1]>-57)&(V[:,0]>.1)].mean(0);v=fait(n.replace('fasciculus','nucleus'))[0];b=v[v[:,1]<v[:,1].min()+2].mean(0)
        pose(n,*GARDE[n],joindre([reduire(V,f_,3000,True),deux(tube([h-[0,1.5,0],h,(h+b)/2,b+[0,1.2,0]],.8,8,.75))]),0)
GARDE={'Gracile fasciculus':('Faisceau gracile','Fasciculus gracilis','Posterior funiculus',(.62,.72,.86)),
    'Cuneate fasciculus':('Faisceau cunéiforme','Fasciculus cuneatus','Posterior funiculus',(.62,.72,.86))}
