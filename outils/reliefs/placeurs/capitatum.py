"""Capitatum : tubercule palmaire (discret)."""
import numpy as np

from osmod import Os, zone
from placeurs._main import degage


def placer(js, b):
    o = Os(js, b, 'Capitate bone.l')
    p, _ = degage(o, o.extreme(~o.cartilage(), np.array([0, 0, 1.])), .003)
    n = o.S.projeter(p[None])[2][0]
    return {'tubercule_capitatum': zone([(p - n * .001, .004)], hauteur=.0007)}
