"""Naviculaire : tubérosité, saillie médiale et un peu plantaire (insertion du tibial postérieur)."""
import numpy as np

import geo
from osmod import Os, zone

X, Y, Z = np.eye(3)


def placer(js, b):
    o = Os(js, b, 'Navicular bone.l')
    t = o.extreme(~o.cartilage(), geo.unit(-X - Y * .45 - Z * .2))
    return {'tuberosite_naviculaire': zone([(t + X * .003, .0075)], hauteur=.0016, rugosite=.6)}
