"""Scaphoïde : tubercule (pôle distal, face palmaire), col (rétrécissement dorsal), tête (pôle distal articulaire).
La face non articulaire du maillage est une bande étroite (2 mm au plus du cartilage) : le déplacement y est
atténué par le blocage au bord du cartilage, d'où une hauteur nominale plus forte ; le col, dorsal, est
entièrement recouvert de cartilage dans le maillage : zone de sélection seulement."""
import numpy as np

import geo
from osmod import Os, zone
from placeurs._main import contact, enveloppe


def placer(js, b):
    o = Os(js, b, 'Scaphoid bone.l')
    os_ = ~o.cartilage()
    tub = o.extreme(os_, np.array([0, 0, 1.]))
    # col : arc dorsal au milieu de l'axe long
    c, ax = o.axes()
    a = ax[0]
    d0 = geo.unit(np.array([0, 0, -1.]) - a * -a[2])
    d1 = geo.unit(np.cross(a, d0))
    col = []
    for th in np.radians([-50, -15, 15, 50]):
        d = np.cos(th) * d0 + np.sin(th) * d1
        col.append((o.tir(c + d * .03, -d), .003))
    # tête : cartilage en regard du trapèze et du trapézoïde, face distale seulement (le bord palmaire voisin
    # porte le tubercule)
    tete = contact(o, [Os(js, b, 'Trapezium bone.l'), Os(js, b, 'Trapezoid bone.l')], .0015) & (o.S.vn[:, 1] < -.3)
    return {
        'tubercule_scaphoide': zone([(tub, .004)], hauteur=.0016),
        'col_scaphoide': zone(col, hauteur=0),
        'tete_scaphoide': zone([enveloppe(o.P[tete])], hauteur=0),
    }
