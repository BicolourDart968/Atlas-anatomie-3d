"""Axe, calibre et segments de la moelle, partagés par regions/moelle.py (moelle, enveloppes) et outils/tubes/retouches.py (racines).
Coordonnées : mm, y - 1600. Sources : largeurs Frostell 2016 ; longueur 45 cm Gray 1918 ; fin au bas de L1 Saifuddin 1998 ; niveaux des segments
d'après Ko 2004 et Frostell 2016, posés sur les vertèbres du modèle ; sac dural jusqu'à S2 (regles/moelle.json)."""
import numpy as np
from scipy.interpolate import PchipInterpolator
HAUT,BAS,SAC=-55.,-505.,-660. # haut de la moelle, pointe du cône, fond du sac dural
# y ; avant-arrière de l'axe de la moelle (celui du modèle) et du canal vertébral, mesuré à l'os
_Z=np.array([(-40,-28.8,-28.4),(-55,-28.6,-26.8),(-75,-26,-25.4),(-90,-22.8,-23.2),(-105,-22.2,-23),(-120,-23.6,-23.6),(-135,-27.6,-27),(-150,-33.3,-33),(-165,-39.2,-39.6),(-180,-46,-45.4),(-195,-52.8,-52.4),(-210,-58.7,-58.5),(-225,-63.6,-62.6),
    (-240,-67,-65.6),(-255,-69.4,-68.2),(-270,-70.9,-70),(-285,-71.9,-71.4),(-300,-72.2,-72.2),(-315,-71.7,-71.6),(-330,-70.6,-70.2),(-345,-68.8,-68.6),(-360,-66.6,-66),(-375,-64.4,-63.8),(-390,-61.4,-60.8),(-405,-57.7,-57.4),
    (-420,-53,-52.8),(-435,-48.6,-49),(-450,-44,-44.2),(-465,-39.6,-39.8),(-480,-35.4,-36),(-495,-31.6,-31.6),(-510,-29.2,-29.2),(-525,-27,-26.8),(-540,-25.6,-25.4),(-555,-25,-25),(-570,-26.6,-26.6),(-585,-29.4,-29.4),(-600,-33.8,-33.8),
    (-615,-38.2,-38.2),(-630,-43.4,-43.4),(-645,-50.4,-50.4),(-660,-60.6,-60.6),(-675,-72.4,-72.4),(-690,-81.2,-81.2),(-705,-85,-85),(-720,-87.6,-87.6)])
_p=lambda x,y:(lambda f,a,b:(lambda q:f(np.clip(-np.asarray(q,float),a,b))))(PchipInterpolator(-np.asarray(x,float),y),-x[0],-x[-1])
axe=_p(_Z[:,0],_Z[:,1]);canal=_p(_Z[:,0],_Z[:,2])
# y ; largeur, épaisseur (mm) ; part de substance grise dans la section
_C=np.array([(-40,14.4,10.4,.16),(-58,13.6,9.8,.16),(-75,12.6,8.6,.17),(-109,13.3,8.,.20),(-136,12.8,7.9,.22),(-162,10.8,7.5,.19),(-190,9.2,6.9,.14),(-240,8.6,6.4,.12),(-310,8.3,6.2,.12),(-370,8.4,6.4,.14),(-405,8.8,6.9,.19),(-437,9.5,7.6,.29),(-455,9.3,7.6,.35),
    (-470,7.9,6.8,.42),(-483,6.,5.5,.5),(-494,3.9,3.8,.55),(-501,2.3,2.3,.55),(-505,1.3,1.3,.5)])
largeur,epaisseur,gris=(_p(_C[:,0],_C[:,j]) for j in (1,2,3))
# Sac dural : demi-largeur et demi-épaisseur de la face interne
_S=np.array([(-40,11.5,9.),(-52,10.4,8.),(-75,9.2,6.9),(-109,9.,6.3),(-140,8.8,6.2),(-170,7.9,6.2),(-220,7.2,6.1),(-300,7.,6.1),(-380,7.1,6.4),(-440,7.6,6.8),(-500,8.,7.),(-560,8.2,6.8),(-600,7.8,6.5),(-625,6.8,5.8),(-642,5.2,4.6),(-654,3.2,3.),(-660,.9,.9)])
sac=lambda y:(_p(_S[:,0],_S[:,1])(y),_p(_S[:,0],_S[:,2])(y))
# Milieu de chaque segment, en part de la longueur de la moelle
SEGMENTS={**dict(zip(['C%d'%i for i in range(1,9)],[.015,.04,.07,.095,.12,.15,.18,.208])),**dict(zip(['T%d'%i for i in range(1,13)],[.238,.28,.325,.37,.42,.465,.515,.565,.615,.665,.71,.755])),
    **dict(zip(['L%d'%i for i in range(1,6)],[.8,.845,.87,.89,.91])),**dict(zip(['S%d'%i for i in range(1,6)],[.928,.944,.959,.972,.985]))}
niveau=lambda s:HAUT+(BAS-HAUT)*(SEGMENTS[s] if isinstance(s,str) else s)
def plan(y):
    """Centre, axe avant-arrière (perpendiculaire à la moelle) et tangente (vers le bas) à la hauteur y."""
    y=np.asarray(y,float);d=(axe(y-1.5)-axe(y+1.5))/3;t=np.stack([0*y,-1+0*y,d],-1);t/=np.linalg.norm(t,axis=-1,keepdims=True);n=np.stack([0*y,t[...,2],-t[...,1]],-1);return np.stack([0*y,y,axe(y)],-1),n,t
def bord(y,angle,marge=0.,sac_=False):
    """Point du bord de la moelle (ou du sac dural) : angle en degrés, 0 en dehors (à gauche), 90 en avant."""
    a=np.radians(angle);c,n,_=plan(y);L,E=(sac(y) if sac_ else (largeur(y)/2,epaisseur(y)/2));L,E=L+marge,E+marge;c=c.copy()
    if sac_: c[...,2]=canal(y)
    return c+np.stack([L*np.cos(a),0*L,0*L],-1)+n*np.asarray(E*np.sin(a))[...,None]
# Racines du modèle, de haut en bas : elles sortent du canal au foramen de leur nerf (la première, C1, y manque)
RACINES=['C%d'%i for i in range(2,9)]+['T%d'%i for i in range(1,13)]+['L1','L2']
