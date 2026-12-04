"""Vertèbre type (C3-L5) : corps, pédicules, incisures, foramens, lames, processus et facettes articulaires.
Un élément par vertèbre et par côté (analyse commune dans rachis.py). Le processus épineux et le
processus transverse ne sont décrits ici que là où l'entrée régionale ne les reprend pas sous son nom :
épineux de C3 à C6 (C7, thoraciques et lombaires ont le leur), transverse de C3 à T12 (costiforme en
lombaire)."""
import numpy as np

from placeurs.rachis import TOUTES, CERVICALES, THORACIQUES, MX, nom, paire, vertebres
from osmod import zone


def placer(js, b):
    V, _ = vertebres(js, b)
    el = {k: [] for k in ('corps_vertebral', 'pedicule', 'incisure_vertebrale_superieure',
                          'incisure_vertebrale_inferieure', 'foramen_intervertebral', 'foramen_vertebral', 'lame',
                          'processus_epineux', 'processus_transverse', 'processus_articulaire_superieur',
                          'processus_articulaire_inferieur')}
    for i, v in enumerate(TOUTES):
        x = V[v]
        el['corps_vertebral'].append(zone(x.corps()))
        el['pedicule'] += paire([(x.ped, x.ped_r)])
        el['incisure_vertebrale_superieure'] += paire([(x.inc_sup, .004)])
        el['incisure_vertebrale_inferieure'] += paire([(x.inc_inf, .0045)])
        # en tête, la paroi antérieure du canal (point de la fiche : le centre du canal est dans le vide)
        paroi = x.tir(x.cc, x.ant)
        el['foramen_vertebral'].append(zone(([(paroi, .003)] if paroi is not None else []) + [(x.cc, x.rc + .0025)]))
        # foramen intervertébral : entre l'incisure inférieure de cette vertèbre et la supérieure de la suivante
        bas = V[TOUTES[i + 1]].inc_sup if i + 1 < len(TOUTES) else x.inc_inf - x.a * .01
        c = (x.inc_inf + bas) / 2
        el['foramen_intervertebral'] += paire([(c, min(.009, np.linalg.norm(bas - x.inc_inf) / 2 + .0015))])
        if i == 0:  # C2-C3
            el['foramen_intervertebral'] += paire([(x.inc_sup + x.a * .005, .006)])
        col = x.colonne()
        # la lame s'arrête avant la colonne articulaire, qui touche le pédicule en cervical
        lame = x.processus(x.ep_rac + np.array([.004, 0, 0]), col + (x.ep_rac - col) * .3, n=4, rmax=.009)
        el['lame'] += paire([(c, min(r, .0065)) for c, r in lame])
        if v in CERVICALES[:4]:
            # la pointe revient au processus épineux bifide (vertèbres cervicales)
            el['processus_epineux'].append(zone(x.processus(x.ep_rac, x.ep_rac + (x.ep_tip - x.ep_rac) * .75, n=5)))
        if v in CERVICALES + THORACIQUES:
            # en cervical, la racine est laissée au pédicule et au foramen transversaire
            r0 = (x.ped + col) / 2
            if v in CERVICALES:
                r0 = r0 + (x.tr_tip - r0) * .3
            el['processus_transverse'] += paire([(c, min(r, .006)) for c, r in x.processus(r0, x.tr_tip, n=5)])
        el['processus_articulaire_superieur'] += paire([x.facette(x.fac_sup[0])])
        el['processus_articulaire_inferieur'] += paire([x.facette(x.fac_inf[0])])
    out = {k: dict(elements=e, hauteur=0) for k, e in el.items()}
    out['processus_epineux']['maillages'] = [nom(v) for v in CERVICALES[:4]]
    out['processus_transverse']['maillages'] = [nom(v) for v in CERVICALES + THORACIQUES]
    return out
