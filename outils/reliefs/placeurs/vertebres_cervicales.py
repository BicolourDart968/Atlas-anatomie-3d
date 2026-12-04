"""Vertèbres cervicales C3-C7 : processus semi-lunaires, foramen transversaire, tubercules antérieur et
postérieur, sillon du nerf spinal, processus épineux bifide (C3-C6) et processus épineux de C7.
Le maillage ne montre pas la bifidité des épineux : on sculpte deux tubercules de part et d'autre de la
pointe et une encoche médiane."""
import numpy as np

import geo
from placeurs.rachis import CERVICALES, MX, X, nom, paire, vertebres
from osmod import courbe, zone


def placer(js, b):
    V, _ = vertebres(js, b)
    el = {k: [] for k in ('processus_semi_lunaire', 'foramen_transversaire', 'tubercule_anterieur_transverse',
                          'tubercule_posterieur_transverse', 'sillon_nerf_spinal', 'processus_epineux_bifide',
                          'processus_epineux_c7')}
    for v in CERVICALES:
        x = V[v]
        a, ant = x.a, x.ant
        # processus semi-lunaire : rebord latéral relevé du plateau supérieur
        q = x.P - x.cb
        m = (q @ ant > x.fb) & (q @ ant < x.fa) & (x.P[:, 0] > x.hw * .5) & (x.P[:, 0] < x.hw * 1.2) & (q @ a > 0)
        un = x.o.extreme(m, geo.unit(a + .35 * X))
        el['processus_semi_lunaire'] += paire([(un - a * .001, .0045)])
        # foramen transversaire
        ft = x.foramen_transversaire()
        if ft is not None:
            el['foramen_transversaire'] += paire([(ft[0], ft[1] + .003)])
            cft = ft[0]
        else:
            print(f'  {v} : pas de foramen transversaire dans le maillage')
            cft = x.cb + X * (x.hw + .005) + ant * x.fb
        # tubercules : extrémités antérieure et postérieure du processus transverse, en dehors du foramen
        lat = x.P[:, 0] > cft[0] + .002
        ta = x.o.extreme(lat & ~x.cart, geo.unit(ant + .7 * X - .2 * a))
        tp = x.o.extreme(lat & ~x.cart & ((x.P - cft) @ ant < 0), geo.unit(-.3 * ant + X - .2 * a))
        el['tubercule_anterieur_transverse'] += paire([(ta, .0035)])
        el['tubercule_posterieur_transverse'] += paire([(tp, .0035)])
        # sillon du nerf spinal : face supérieure du processus transverse, du foramen vers l'entre-deux tubercules
        fin = (ta + tp) / 2
        pts = [cft + (fin - cft) * f for f in np.linspace(.15, .85, 5)]
        haut = [x.tir(p + a * .02, -a) for p in pts]
        haut = [h if h is not None else x.o.projeter([p + a * .003])[0] for h, p in zip(haut, pts)]
        if len(haut) >= 3:
            s = x.o.suivre(haut, .002, signe=-1)
            el['sillon_nerf_spinal'].append(courbe(s))
            el['sillon_nerf_spinal'].append(courbe([p * MX for p in s][::-1]))
        if v != 'C7':
            # bifidité : deux tubercules de part et d'autre de la pointe, encoche médiane
            t = x.ep_tip
            g = x.o.projeter([t + X * .0028 + ant * .0015])[0]
            el['processus_epineux_bifide'] += [zone([(g, .003), (g * MX, .003)], hauteur=.0009),
                                               zone([(t, .0022)], hauteur=-.0007)]
        else:
            el['processus_epineux_c7'].append(zone(x.processus(x.ep_rac, x.ep_tip, n=7)))
            el['processus_epineux_c7'].append(zone([(x.ep_tip, .004)], hauteur=.0006))
    out = {k: dict(elements=e) for k, e in el.items()}
    out['processus_semi_lunaire']['hauteur'] = 0
    out['foramen_transversaire']['hauteur'] = 0
    out['sillon_nerf_spinal'].update(largeur=.004, hauteur=-.0007)
    out['processus_epineux_bifide']['hauteur'] = 0
    out['processus_epineux_c7']['hauteur'] = 0
    for k in ('tubercule_anterieur_transverse', 'tubercule_posterieur_transverse'):
        out[k]['hauteur'] = .0009
    return out
