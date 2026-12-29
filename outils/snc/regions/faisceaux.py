"""Substance blanche : commissures, association, projection. Voir outils/snc/generer.py."""
from formes import *

class Milieu:
    """Substance blanche, sans contrainte près du plan médian : les commissures y sont dans le corps calleux."""
    def __init__(s,W): s.W=W
    def __call__(s,p): return np.where(p[...,0]<13,-9,s.W(p))
    def grad(s,p): return s.W.grad(p)
def construire(k):
    T,C,P,VL,HI_,W,z,Vx=k.T,k.C,k.P,k.VL,k.HI_,k.W,k.z,k.Vx
    # -- Substance blanche : commissures, association, projection
    Wm=Milieu(W)
    pose('Forceps minor','Forceps mineur (forceps frontal)','Forceps minor','Cerebral tracts',FIBRE_C,joindre([tube(vers(ecarter([(0,b,38),(7,b+.3,40),(14+k,b+d*.5,47),(19+2*k,b+d,55)],[(VL,.8)],[(Wm,1.)],pas=3),W),.6,6,pas=4) for k,(b,d) in enumerate([(31,-6),(34,-2),(37,3),(40,8),(43,14)])]))
    pose('Forceps major','Forceps majeur (forceps occipital)','Forceps major','Cerebral tracts',FIBRE_C,joindre([tube(vers(ecarter([(0,b,-41),(8,b,-44),(16+k*.6,b+d*.4,-56),(15+k,b+d,-70)],[(VL,.8)],[(Wm,1.)],pas=3),W),.6,6,pas=4) for k,(b,d) in enumerate([(23,-7),(26,-5),(29,-2),(32,2),(35,6)])]))
    pose('Tapetum','Tapetum','Tapetum corporis callosi','Cerebral tracts',(.40,.62,.42),volume(lambda p:smax(.3-VL(p),VL(p)-1.35,.35-Vx(p),z(p)+24,-56-z(p),.4-C(p),.4-T(p),.3-HI_(p)),[14,2,-60],[44,44,-20],.8,1))
    dw=lambda A,m=3.:ecarter(A,[(P,2.4),(VL,2.6),(C,2.4),(T,2.4)],[(W,m)],pas=4)
    for en,fr,la,A,kw in (('Superior longitudinal fasciculus','Faisceau longitudinal supérieur (arqué)','Fasciculus longitudinalis superior',[(37,42,36),(38,49,20),(39,51,0),(41,49,-18),(44,41,-33),(46,28,-36),(48,16,-26),(48,9,-10)],{}),
        ('Inferior longitudinal fasciculus','Faisceau longitudinal inférieur','Fasciculus longitudinalis inferior',[(36,-2,18),(42,1,0),(43,4,-22),(39,8,-44),(30,12,-62),(21,14,-78)],{}),
        ('Inferior fronto-occipital fasciculus','Faisceau occipito-frontal (FOF)','Fasciculus occipitofrontalis inferior',[(24,24,52),(28,18,36),(35,17,20),(37,17,0),(38,18,-22),(36,20,-44),(28,20,-62),(18,22,-78)],{}),
        ('Uncinate fasciculus','Faisceau unciné','Fasciculus uncinatus',[(20,12,46),(26,13,34),(33,14,23),(37,9,15),(38,1,14),(36,-7,20)],{})):
        pose(en,fr,la,'Cerebral tracts',{'S':(.16,.42,.72),'I':(.10,.58,.62) if 'fronto' not in en else (.25,.30,.70),'U':(.45,.62,.80)}[en[0]],fibres(dw(A),1.7,.5,6,.9,.9))
    cor=lambda n,u,d=3.:_cortex(mesh(n)[0],u,d)
    cr=[]
    for a in np.linspace(26,-18,13):
        for b,(dx,ln) in enumerate(((-.1,24),(.35,27),(.75,24))):
            o=np.array([17.5+1.6*b-.0*a,41.5-.02*(a-5)**2,a-.0]);d=np.array([dx,1,(a-5)/20]);d/=np.linalg.norm(d);cr.append(tube(vers(ecarter([o,o+d*ln*.5+[1.2*b,0,0],o+d*ln*.8+[1.3*b,-.6,0]],[(VL,1.),(C,.8)],[(W,1.)],pas=3),W),.55,5,pas=5))
    pose('Corona radiata','Corona radiata (couronne rayonnante de Reil)','Corona radiata','Cerebral tracts',(.80,.62,.36),joindre(cr))
    pose('Anterior thalamic radiation','Radiation thalamique antérieure','Radiatio thalamica anterior','Cerebral tracts',(.78,.50,.20),fibres(vers(ecarter([(8,31,7),(12.6,29.5,13.6),(17.6,30.5,20),(21,32.5,30),(22,35,46)],[(C,.9),(P,.9),(VL,1.)],[(Wm,1.6)],pas=3),W,2.4),1.1,.45,6,.2,2.4,pas=3))
    pose('Superior thalamic radiation','Radiation thalamique supérieure','Radiatio thalamica superior','Cerebral tracts',(.72,.34,.16),joindre([fibres(vers(ecarter([(14.5,32,a),(19.5,38,a-1),(22.5,50,a-4+k*2),(e,62,a-7+k*4)],[(C,.8),(VL,1.)],[(Wm,1.)],pas=3),W,1.8),.8,.42,4,.1,1.6,pas=3) for a,k,e in ((2,0,28),(-4,1,24),(-1,0,36))]))
    pose('Optic radiation','Radiation optique (de Gratiolet)','Radiatio optica','Cerebral tracts',(.88,.72,.15),joindre([tube(ecarter(A,[(VL,1.6),(P,1.)],[(W,1.2)],pas=4),.6,6,pas=4) for A in ([(21,13,-14),(29,17,-6),(37,14,-2),(41,12,-18),(38,12,-42),(24,11,-62),(12,14,-74)],[(21,13.5,-14),(30,19,-10),(38,17,-12),(40,16,-28),(36,16,-48),(23,14,-64),(12,16,-75)],[(21,14,-15),(30,21,-15),(37,20,-22),(38,20,-36),(33,20,-52),(21,18,-66),(11,20,-76)],[(21,14.5,-16),(29,23,-20),(35,24,-30),(35,24,-44),(29,24,-58),(19,22,-68),(11,23,-77)])]))
    pose('Acoustic radiation','Radiation auditive (d\'Arnold)','Radiatio acustica','Cerebral tracts',(.20,.60,.45),fibres(ecarter([(15.6,13.2,-14.4),(20,16.4,-13.6),(27,16.2,-12),(33.6,17.6,-14.6),(39.6,22.4,-20.8),(44,28,-20.4),(47.5,30.5,-14)],[(P,1.2),(VL,1.)],[],pas=3),.8,.4,6,.2,1.4,pas=3))
    py=[]
    for k,(cx,cy,cz) in enumerate(((13,74,-14),(22,78,-12),(32,72,-7),(41,62,-1),(47,52,4),(49,44,8))):
        a=5.5-2.1*k;b=1.1*(k-2.5)
        py.append(tube(vers(np.array([(cx,cy,cz),(cx*.55+9,56,cz*.6),(20.5,42,1-1.3*k),(19.2,30,2.6-1.9*k),(16.2,20,3.4-1.3*k),(12.5+b*.8,10,4.2-.7*k),(8+b*.8,0,4.6-.5*k),(6+b*.7,-12,1.5-.3*k),(4+b*.4,-22,-6),(3.4+b*.35,-32,-12),(2+b*.25,-41,-17),(-1.5-b*.2,-48,-21),(-4-b*.2,-56,-24)],float)[::-1],W),.62,6,pas=5))
    pose('Pyramidal tract (cortex to medulla)','Faisceau pyramidal (du cortex au bulbe)','Tractus pyramidalis','Cerebral tracts',FIBRE_P,joindre(py))
