"""Clavicule : surfaces articulaires sternale et acromiale, empreinte du ligament costo-claviculaire, sillon
subclavier, tubercule conoïde et ligne trapézoïde. La clavicule gauche court le long de x (médial en x faible) ;
s = 0 à l'extrémité sternale, 1 à l'extrémité acromiale ; les faces inférieures sont atteintes par un tir vers
le haut."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

import geo
from osmod import Os, courbe, zone


def placer(js, b):
    o = Os(js, b, 'Clavicle.l')
    P = o.P
    os_ = ~o.cartilage()
    k = np.flatnonzero(o.prim == 1)
    idx = o.prims[1]['idx']
    lab = connected_components(coo_matrix((np.ones(idx.size), (idx.ravel(), np.roll(idx, 1, 1).ravel())),
                                          shape=(len(k), len(k))), directed=False)[1]
    comps = [k[lab == i] for i in range(lab.max() + 1)]
    comps.sort(key=lambda c: P[c, 0].mean())
    stern, acrom = comps[0], comps[-1]
    x0, x1 = P[os_, 0].min(), P[os_, 0].max()
    s = (P[:, 0] - x0) / (x1 - x0)

    def section(si, larg=.02):
        m = os_ & (np.abs(s - si) < larg)
        return P[m]

    def dessous(si, f=.5):
        """Point de la face inférieure à la fraction f de la largeur avant-arrière (0 arrière, 1 avant)."""
        q = section(si)
        z = q[:, 2].min() + f * np.ptp(q[:, 2])
        x = x0 + si * (x1 - x0)
        return o.tir([x, q[:, 1].min() - .03, z], [0, 1, 0])

    out = {}
    for nom, c in (('surface_articulaire_sternale', stern), ('surface_articulaire_acromiale', acrom)):
        q = P[c]
        m = q.mean(0)
        out[nom] = zone([(m, max(.006, float(np.percentile(np.linalg.norm(q - m, axis=1), 90))))], hauteur=0)

    out['tuberosite_costo_claviculaire'] = zone([(dessous(.09, .45), .009)], hauteur=.0012, rugosite=.7)
    sil = [dessous(si, .5) for si in np.linspace(.33, .66, 6)]
    out['sillon_subclavier'] = courbe(o.suivre(sil, .004, signe=-1), largeur=.006, hauteur=-.0008)

    # tubercule conoïde : point le plus inférieur et postérieur de la jonction tiers moyen - tiers latéral
    m = os_ & (s > .64) & (s < .84)
    i = np.flatnonzero(m)[(P[m] @ geo.unit(np.array([0, -1, -.8]))).argmax()]
    T = P[i]
    out['tubercule_conoide'] = zone([(T, .008)], hauteur=.002, rugosite=.4)
    # ligne trapézoïde : face inférieure, 20 mm depuis le tubercule conoïde, oblique en avant et en dehors
    # (60° de l'axe pour rester à distance de la surface acromiale)
    d = geo.unit(np.array([.5, 0, .866]))
    a = T + np.array([.002, 0, .003])
    lt = [o.tir([p[0], T[1] - .03, p[2]], [0, 1, 0]) for p in (a + d * t for t in np.linspace(0, .020, 6))]
    out['ligne_trapezoide'] = courbe(o.suivre(lt, .003), largeur=.003, hauteur=.0009, rugosite=.5)
    return out
