"""Vertèbres lombaires L1-L5 : processus costiformes, processus mamillaires et accessoires (petits
tubercules sculptés), processus épineux, plateau inférieur de L5."""
import numpy as np

from placeurs.rachis import LOMBAIRES, X, paire, vertebres
from osmod import zone


def placer(js, b):
    V, _ = vertebres(js, b)
    el = {k: [] for k in ('processus_costiforme', 'processus_mamillaire', 'processus_accessoire',
                          'processus_epineux_lombaire', 'plateau_inferieur_l5')}
    for v in LOMBAIRES:
        x = V[v]
        a, ant = x.a, x.ant
        col = x.colonne()
        rac = (x.ped + col) / 2
        el['processus_costiforme'] += paire(x.processus(rac, x.tr_tip, n=6))
        # mamillaire : bord postérieur du processus articulaire supérieur
        fs = x.fac_sup[0]
        mam = x.autour(fs['c'], .012, -ant + .5 * X)
        el['processus_mamillaire'] += paire([(mam, .0035)])
        # accessoire : face postéro-inférieure de la racine du costiforme
        r0 = rac + (x.tr_tip - rac) * .25
        acc = x.autour(r0, .009, -ant - .4 * a)
        el['processus_accessoire'] += paire([(acc, .003)])
        el['processus_epineux_lombaire'].append(zone(x.processus(x.ep_rac, x.ep_tip, n=7, rmax=.016)))
        if v == 'L5':
            pl = x.pl_inf['P']
            c = x.pl_inf['c']
            el['plateau_inferieur_l5'].append(zone([(c, float(np.percentile(np.linalg.norm(pl - c, axis=1), 90)) + .001)]))
    out = {k: dict(elements=e, hauteur=0) for k, e in el.items()}
    out['processus_mamillaire']['hauteur'] = .0011
    out['processus_accessoire']['hauteur'] = .0009
    return out
