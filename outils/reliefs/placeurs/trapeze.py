"""Trapèze : tubercule (crête palmaire verticale), surface articulaire en selle pour le 1er métacarpien."""
import numpy as np

from osmod import Os, courbe, zone
from placeurs._main import bord, contact, enveloppe


def placer(js, b):
    o = Os(js, b, 'Trapezium bone.l')
    os_ = ~o.cartilage()
    z = o.P[:, 2]
    # crête : sommets d'os les plus palmaires, alignés sur leur axe principal
    q = o.P[os_ & (z > z[os_].max() - .003)]
    c, ax = o.axes(os_ & (z > z[os_].max() - .003))
    s = (q - c) @ ax[0]
    pts = [c + ax[0] * f for f in np.linspace(s.min() * .85, s.max() * .85, 5)]
    pts = o.suivre(o.drape(pts, (0, 0, 1), pas=.002), .002)
    pts = [p for p in pts if bord(o, p) > .002]
    m1 = Os(js, b, 'First metacarpal bone.l')
    selle = contact(o, [m1], .0015)
    return {
        'tubercule_trapeze': courbe(pts, largeur=.006, hauteur=.0012),
        'surface_en_selle_trapeze': zone([enveloppe(o.P[selle], 70, 0)], hauteur=0),
    }
