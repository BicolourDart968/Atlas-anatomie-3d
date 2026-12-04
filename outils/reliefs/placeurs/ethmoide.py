"""Ethmoïde (os médian, reliefs pairs tracés à gauche avec symetrique=True) : lame criblée, crista galli,
lame perpendiculaire, masses latérales (lame orbitaire, cellules, cornets, bulle, processus unciné,
infundibulum), foramens ethmoïdaux. Os profond et fin : zones de sélection, très peu de relief."""
import numpy as np

from osmod import courbe, zone
from placeurs import _crane as K


def placer(js, b):
    E = K.charger(js, b, 'Ethmoid bone')
    sym = dict(symetrique=True)
    pr = lambda pts: E.projeter(np.asarray(pts, float))

    def medial(yz):
        """Face médiale de la masse latérale gauche, vue depuis la ligne médiane (à côté de la lame
        perpendiculaire) ; à défaut, point de l'os le plus proche."""
        out = []
        for y, z in yz:
            try:
                out.append(E.tir(np.array([.0015, y, z]), np.array([1., 0, 0])))
            except ValueError:
                out.append(pr([[.006, y, z]])[0])
        return np.array(out)

    out = {}
    out['lame_criblee'] = zone([(p, .005) for p in K.depuis(E, [[.004, 1.60, z] for z in (.045, .055, .065)], [0, 1, 0])],
                               hauteur=0, **sym)
    out['crista_galli'] = courbe(pr([[0, 1.600, .056], [0, 1.605, .063], [0, 1.602, .070]]), largeur=.005, hauteur=0)
    out['lame_perpendiculaire'] = zone([(p, .008) for p in pr([[0, 1.575, .045], [0, 1.575, .06], [0, 1.585, .07]])], hauteur=0)
    out['lame_orbitaire'] = zone([(p, .008) for p in K.depuis(E, [[.016, 1.588, z] for z in (.045, .058)], [1, 0, 0])],
                                 hauteur=0, **sym)
    cel = [K.charger(js, b, f'{n} cells of ethmoid bone.l').P.mean(0) for n in ('Anterior', 'Middle', 'Posterior')]
    out['cellules_ethmoidales'] = zone([(p, .006) for p in cel], hauteur=0, **sym)
    out['cornet_superieur'] = zone([(p, .005) for p in medial([(1.587, .040), (1.586, .047)])], hauteur=0, **sym)
    out['cornet_moyen'] = zone([(p, .005) for p in medial([(1.575, .046), (1.574, .055), (1.575, .064)])], hauteur=0, **sym)
    out['bulle_ethmoidale'] = zone([(pr([[.011, 1.578, .052]])[0], .004)], hauteur=.0004, **sym)
    out['processus_uncine'] = zone([(pr([[.010, 1.575, .062]])[0], .004)], hauteur=0, **sym)
    out['infundibulum'] = courbe(pr([[.0105, 1.579, .058], [.011, 1.576, .057], [.011, 1.573, .056]]),
                                 largeur=.002, hauteur=-.0004, **sym)
    out['foramens_ethmoidaux'] = zone([(p, .0025) for p in pr([[.018, 1.598, .06], [.017, 1.598, .045]])],
                                      hauteur=-.001, **sym)
    return out
