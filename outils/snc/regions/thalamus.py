"""Noyaux du thalamus. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    T,y,z,Tx=k.T,k.y,k.z,k.Tx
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
