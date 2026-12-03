"""Hamatum : crochet (hamulus), saillie palmaire déjà présente dans le maillage, un peu accentuée."""
import numpy as np

from osmod import Os, zone


def placer(js, b):
    o = Os(js, b, 'Hamate bone.l')
    os_ = ~o.cartilage()
    z = o.P[:, 2]
    zmax = z[os_].max()
    pointe = o.extreme(os_, np.array([0, 0, 1.]))
    crochet = o.P[os_ & (z > zmax - .007)]
    n = o.S.projeter(pointe[None])[2][0]
    # pointe et milieu du crochet ; centres un peu en retrait de la surface pour une saillie large
    return {'hamulus': zone([(pointe - n * .0015, .005), (crochet.mean(0), .0045)], hauteur=.001)}
