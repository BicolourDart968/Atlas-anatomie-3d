"""Carpe (ensemble) : gouttière carpienne. La concavité palmaire existe déjà dans le maillage ; on marque pour
la sélection les parois qui la bordent (maillages de la fiche : scaphoïde, trapèze, pisiforme, hamatum)."""
import numpy as np

from osmod import Os, zone


def placer(js, b):
    oss = {n: Os(js, b, n + ' bone.l') for n in ('Scaphoid', 'Trapezium', 'Pisiform', 'Hamate')}
    palm = np.array([0, 0, 1.])
    crochet = oss['Hamate'].extreme(~oss['Hamate'].cartilage(), palm)
    tuber = oss['Trapezium'].extreme(~oss['Trapezium'].cartilage(), palm)
    # centre du canal : entre les deux bords, en retrait vers le fond
    C = (crochet + tuber) / 2 - palm * .005
    spheres = []
    for o in oss.values():
        p = o.projeter(C[None])[0]
        spheres.append((p + (C - p) * .25, .005))
    return {'gouttiere_carpienne': zone(spheres, hauteur=0)}
