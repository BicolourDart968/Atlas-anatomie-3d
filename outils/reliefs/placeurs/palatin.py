"""Os palatin (côté gauche, le droit en miroir) : lame horizontale et épine nasale postérieure, lame
perpendiculaire, processus pyramidal, orbitaire et sphénoïdal, foramen sphéno-palatin, canaux palatins.

Les deux trous sont déjà percés dans le maillage : le foramen sphéno-palatin entre les processus orbitaire
et sphénoïdal (vers y 1.571, z .038), le grand canal palatin à l'angle postéro-latéral de la lame
horizontale ; leurs reliefs creusent seulement le pourtour."""
import numpy as np

from osmod import Os, zone
from placeurs._face import tir

BAS = (0, -1, 0)


def placer(js, b):
    o = Os(js, b, 'Palatine bone.l')
    P = o.P
    os_ = o.prim == 0
    out = {}

    def dessous(x, z):
        return tir(o, [x, 1.50, z], BAS, .001)

    def med(y, z):
        return o.tir([0., y, z], [1, 0, 0])  # face nasale, tirée depuis le plan médian

    def centre(masque):
        return o.projeter(P[masque].mean(0)[None])[0]

    # ---- lame horizontale : tiers postérieur du palais, épine nasale postérieure au bord médian ----
    out['lame_horizontale'] = zone([(dessous(.004, .046), .0045), (dessous(.005, .053), .0045),
                                    (dessous(.0115, .0465), .004)], hauteur=0)
    m = os_ & (P[:, 0] < .004) & (P[:, 1] < 1.556)
    enp = o.extreme(m, np.array([0, 0, -1.]))
    out['epine_nasale_posterieure'] = zone([(enp, .0025)], hauteur=.0012)

    # ---- lame perpendiculaire : face nasale, contre le maxillaire ----
    out['lame_perpendiculaire_palatin'] = zone([(med(1.5625, .044), .005), (med(1.567, .047), .0045),
                                                (med(1.5665, .039), .004)], hauteur=0)

    # ---- processus : pyramidal (angle des deux lames), orbitaire et sphénoïdal (haut de la lame) ----
    out['processus_pyramidal'] = zone(
        [(centre(os_ & (P[:, 0] > .016) & (P[:, 1] < 1.557) & (P[:, 2] < .048)), .0045)], hauteur=0)
    out['processus_orbitaire'] = zone([(centre(os_ & (P[:, 1] > 1.576) & (P[:, 2] > .036)), .004)], hauteur=0)
    out['processus_sphenoidal'] = zone([(centre(os_ & (P[:, 2] < .035) & (P[:, 1] > 1.565)), .0035)], hauteur=0)

    # ---- trous : pourtour du foramen sphéno-palatin, grand et petits canaux palatins ----
    out['foramen_spheno_palatin'] = zone([((.0100, 1.5715, .0380), .003)], hauteur=-.0008)
    out['canaux_palatins'] = zone([((.0115, 1.5485, .0405), .003), (dessous(.0185, .041), .0018)], hauteur=-.0008)
    return out
