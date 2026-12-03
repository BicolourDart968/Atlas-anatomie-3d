"""Métatarsiens : base et tête de chacun (zones de sélection), processus styloïde du 5e (tubérosité,
insertion du court fibulaire)."""
import numpy as np

import geo
from osmod import Os, zone
from placeurs._jambe_pied import axes_pied, extremites

NOMS = ['First', 'Second', 'Third', 'Fourth', 'Fifth']


def placer(js, b):
    fx, fz = axes_pied(js, b)
    bases, tetes = [], []
    for n in NOMS:
        o = Os(js, b, n + ' metatarsal bone.l')
        base, tete, s = extremites(o)
        bases.append(base)
        tetes.append(tete)
        if n == 'Fifth':
            m = ~o.cartilage() & (s < .2)
            sty = o.extreme(m, geo.unit(fx - fz * .6))
    return {
        'base_metatarsien': zone(bases, hauteur=0),
        'tete_metatarsien': zone(tetes, hauteur=0),
        'processus_styloide_m5': zone([(sty - geo.unit(fx - fz * .6) * .003, .0075)], hauteur=.0010, rugosite=.45),
    }
