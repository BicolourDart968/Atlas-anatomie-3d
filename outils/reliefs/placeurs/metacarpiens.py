"""Métacarpiens : base, tête, col, tubercules de la tête ; surface en selle du 1er ; processus styloïde du 3e."""
import numpy as np

import geo
from osmod import Os, zone
from placeurs._main import OsLong, anneau, contact, degage, enveloppe

NOMS = ('First', 'Second', 'Third', 'Fourth', 'Fifth')


def placer(js, b):
    mc = [OsLong(js, b, n + ' metacarpal bone.l') for n in NOMS]
    bases, tetes, cols, tubs = [], [], [], []
    for m in mc:
        o, os_ = m.o, ~m.cart
        bases.append(m.bout(True))
        # tête : cartilage seul, pour laisser les tubercules latéraux gagner le clic sur les côtés
        tetes.append(enveloppe(o.P[m.cart & (m.t > .5)], 70, 0))
        tc = m.debut_cartilage_tete()
        cols += anneau(m, tc - .006 / m.L, rayon=.0035)
        # tubercules : point d'os le plus saillant de chaque côté de la tête, un peu vers le dos
        haut = os_ & (m.t > tc - .1) & (m.t < tc + .1)
        for sgn in (1, -1):
            d = geo.unit(sgn * m.radial * np.cos(np.radians(25)) + m.dors * np.sin(np.radians(25)))
            tubs.append((o.extreme(haut, d), .002))
    m1, m3 = mc[0], mc[2]
    selle = contact(m1.o, [Os(js, b, 'Trapezium bone.l')], .0015)
    sty = m3.o.extreme(~m3.cart & (m3.t < .15), geo.unit(m3.dors + .6 * m3.radial - .8 * m3.a))
    sty, _ = degage(m3.o, sty, .002)
    n = m3.o.S.projeter(sty[None])[2][0]
    return {
        'base_metacarpien': zone(bases, hauteur=0),
        'surface_selle_m1': zone([enveloppe(m1.o.P[selle], 70, 0)], hauteur=0),
        'tete_metacarpien': zone(tetes, hauteur=0),
        'col_metacarpien': zone(cols, hauteur=-.0005),
        'tubercules_metacarpien': zone(tubs, hauteur=.0008),
        'processus_styloide_m3': zone([(sty - n * .001, .0035)], hauteur=.0008),
    }
