"""Cervelet et tronc cérébral. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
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
