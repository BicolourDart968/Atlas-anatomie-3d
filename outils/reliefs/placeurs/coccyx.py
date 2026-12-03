"""Coccyx : facette de la base (au contact de l'apex du sacrum), cornes, traces de fusion entre les pièces
(sillons transversaux aux rétrécissements de la silhouette, faces pelvienne et dorsale)."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs.rachis import X, composantes, paire

Y = np.array([0, 1., 0])


def placer(js, b):
    o = Os(js, b, 'Coccyx')
    P = o.P
    sac = Os(js, b, 'Sacrum')
    cs = [c for c in composantes(sac, sac.cartilage()[sac.I].all(1)) if abs(c['c'][0]) < .003 and c['n'][1] < -.5]
    apex = cs[0]['c']
    base = o.projeter([apex])[0]
    out = {'base_coccyx': dict(elements=[zone([(base, .006)])], hauteur=0)}
    # axe de la pièce : du point de base au point le plus bas
    bas = P[P[:, 1].argmin()]
    ax = geo.unit(base - bas)
    pz = geo.unit(np.cross(X, ax))                     # face pelvienne
    haut = (P - bas) @ ax > .7 * ((base - bas) @ ax)
    corne = o.extreme(haut & (P[:, 0] > .003), geo.unit(ax - pz))
    out['cornes_coccyx'] = dict(elements=paire([(corne, .004)]), hauteur=0)
    # rétrécissements : largeur de la coupe le long de l'axe, minima locaux
    L = float((base - bas) @ ax)
    ts = np.linspace(.12, .85, 30)
    lg = []
    for t in ts:
        q = o.coupe_plan(bas + ax * L * t, ax)
        lg.append(np.ptp(q[:, 0]) if len(q) else np.inf)
    lg = np.array(lg)
    mins = [i for i in range(1, len(ts) - 1) if lg[i] < lg[i - 1] and lg[i] <= lg[i + 1]]
    el = []
    for i in mins:
        c = bas + ax * L * ts[i]
        w = lg[i] / 2 * .7
        for face in (pz, -pz):
            pts = [o.tir(c + X * x + face * .02, -face) for x in np.linspace(-w, w, 5)]
            el.append(courbe(pts))
    if not el:
        print('  coccyx : pas de rétrécissement trouvé')
    out['traces_fusion_coccyx'] = dict(elements=el, largeur=.003, hauteur=-.0004)
    return out
