"""Système limbique. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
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
    pose('Mammillothalamic tract','Faisceau mamillo-thalamique (de Vicq d\'Azyr)','Fasciculus mammillothalamicus','Cerebral tracts',(.85,.20,.45),tube([(3.2,14.5,6.6),(3.7,18.6,6.6),(4.9,23,6.),(6.4,28.5,6)],.7,8,pas=1.5))
