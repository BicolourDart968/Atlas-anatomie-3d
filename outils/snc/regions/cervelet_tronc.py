"""Cervelet et tronc cérébral. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    # -- Cervelet et tronc cérébral
    pose('Middle cerebellar peduncle','Pédoncule cérébelleux moyen','Pedunculus cerebellaris medius','Cerebellar peduncles',(.72,.60,.46),tube([(13.5,-10,-7),(18.5,-11.5,-13),(20.5,-13.5,-20),(20,-15,-28),(19,-16,-35)],lambda t:6.3-1.5*t,14,.72,(0,1,0)))
    pose('Inferior cerebellar peduncle','Pédoncule cérébelleux inférieur','Pedunculus cerebellaris inferior','Cerebellar peduncles',(.62,.55,.40),tube([(6.6,-34,-22.5),(9,-27,-22),(12,-20.5,-22),(14.2,-16.5,-26),(13.5,-15.5,-32)],lambda t:2.2+.5*t,10,.8))
    pose('Brachium of inferior colliculus','Bras du colliculus inférieur','Brachium colliculi inferioris','Tectum of midbrain',(.70,.60,.45),tube([(6.5,8.6,-17.6),(10,10,-16.6),(13.4,11.6,-14.4)],1.1,8,.6))
