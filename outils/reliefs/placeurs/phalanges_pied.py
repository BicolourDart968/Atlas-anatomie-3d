"""Phalanges du pied : base de chaque phalange, trochlée (tête) des proximales et moyennes, tubérosité des
distales (zones ; légère saillie rugueuse pour la tubérosité)."""
import numpy as np

from osmod import Os, zone
from placeurs._jambe_pied import extremites

ORTEILS = ['first', 'second', 'third', 'fourth', 'fifth']


def placer(js, b):
    bases, troch, tub = [], [], []
    for rang in ('Proximal', 'Middle', 'Distal'):
        for orteil in ORTEILS:
            if rang == 'Middle' and orteil == 'first':
                continue
            o = Os(js, b, f'{rang} phalanx of {orteil} finger of foot.l')
            base, tete, s = extremites(o, 80)
            bases.append(base)
            if rang == 'Distal':
                # houppe : bout de la phalange, côté plantaire
                m = s > .75
                c = o.P[m].mean(0) - np.array([0, 1., 0]) * .0008
                tub.append((c, max(.0025, tete[1] * .9)))
            else:
                troch.append(tete)
    return {
        'base_phalange_pied': zone(bases, hauteur=0),
        'trochlee_phalange_pied': zone(troch, hauteur=0),
        'tuberosite_phalange_distale_pied': zone(tub, hauteur=.0005, rugosite=.5),
    }
