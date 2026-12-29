"""Diencéphale, région sous-thalamique et hypothalamus. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    NR,PC,ME,x,y,z=k.NR,k.PC,k.ME,k.x,k.y,k.z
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
