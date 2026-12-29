"""Diencéphale, région sous-thalamique et hypothalamus. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    NR,PC,ME,x,y,z=k.NR,k.PC,k.ME,k.x,k.y,k.z
    # -- Diencéphale et région sous-thalamique
    pose('Interthalamic adhesion','Adhésion interthalamique','Adhesio interthalamica','Diencephalon',(.75,.38,.18),tube([(-4.4,26.8,2),(0,26.8,2),(4.4,26.8,2)],lambda t:2.1+1.2*(2*t-1)**2,12,pas=1),0)
    pose('Substantia nigra','Substance noire (locus niger)','Substantia nigra','Midbrain',(.05,.05,.07),grand(volume(k.c['Substantia nigra.l'],[1,0,-12],[18,19,12],.45,1)))
    pose('Habenular commissure','Commissure interhabénulaire','Commissura habenularum','Diencephalon',FIBRE_C,tube([(-3.4,19.4,-17.6),(0,19.9,-19.4),(3.4,19.4,-17.6)],.7,8,pas=1),0)
    pose('Lamina terminalis','Lame terminale','Lamina terminalis','Diencephalon',(.80,.62,.50),volume(lambda p:smax(np.abs(z(p)-(15.2+.16*(24-y(p))-.05*x(p)**2))-.42,np.abs(x(p))-3.4,14.6-y(p),y(p)-23.6),[-5,13,11],[5,25,19],.4,1),0)
