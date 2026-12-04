"""Sternum (manubrium, corps, processus xiphoïde) : incisures jugulaire, claviculaires et costales, angle de
Louis, orifice du processus xiphoïde. Os médian : les reliefs pairs sont tracés à gauche (x > 0) avec
"symetrique". Les incisures costales sont repérées par les cartilages articulaires des trois pièces ; le
manubrium gauche n'en porte pas pour la 1re côte, on reprend alors le miroir du côté droit."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

import geo
from osmod import Os, zone, courbe

PIECES = ('Manubrium of sternum', 'Body of sternum', 'Xiphoid process')


def cartilages(o):
    """Composantes connexes du cartilage articulaire : liste de tableaux de sommets (repère monde)."""
    k = np.flatnonzero(o.prim == 1)
    idx = o.prims[1]['idx']
    lab = connected_components(coo_matrix((np.ones(idx.size), (idx.ravel(), np.roll(idx, 1, 1).ravel())),
                                          shape=(len(k), len(k))), directed=False)[1]
    return [o.P[k[lab == i]] for i in range(lab.max() + 1)]


def placer(js, b):
    man, corps, xi = [Os(js, b, n) for n in PIECES]

    def tir(orig, d):
        s = [p.S.rayons(np.asarray(orig, float), d)[0] for p in (man, corps, xi)]
        return np.asarray(orig, float) + min(s) * geo.unit(d)

    out = {}
    # incisure jugulaire : point le plus bas du bord supérieur, sur la ligne médiane
    P = man.P
    haut = (np.abs(P[:, 0]) < .003)
    J = P[np.flatnonzero(haut)[P[haut, 1].argmax()]]
    out['incisure_jugulaire'] = zone([(J, .009)], hauteur=0)
    # incisure claviculaire : coin supéro-latéral du manubrium
    m = (~man.cartilage()) & (P[:, 0] > .005) & (P[:, 1] > J[1] - .012)
    C = P[np.flatnonzero(m)[(P[m] @ geo.unit(np.array([1, 1.2, -.3]))).argmax()]]
    out['incisure_claviculaire'] = zone([(C - np.array([.003, .002, 0]), .008)], hauteur=0, symetrique=True)

    # incisures costales (côté gauche) : 1re sur le manubrium (miroir du droit), 2e à la jonction
    # manubrium-corps, 3e à 6e sur le corps, 7e à la jonction corps-xiphoïde
    cm = cartilages(man)
    q1 = max((c for c in cm if c[:, 0].mean() < -.015), key=lambda c: c[:, 1].mean())
    c1 = q1.mean(0) * [-1, 1, 1]
    cc = cartilages(corps)
    jonction = sorted([c for c in cc if abs(c[:, 0].mean()) < .003], key=lambda c: c[:, 1].mean())
    lat = sorted([c.mean(0) for c in cc if c[:, 0].mean() > .01], key=lambda p: -p[1])
    c2 = jonction[-1][jonction[-1][:, 0] > .012].mean(0)
    c7 = jonction[0][jonction[0][:, 0] > .010].mean(0)
    sph = [(c1, .008), (c2, .007)] + [(p, .008) for p in lat] + [(c7, .007)]
    out['incisures_costales'] = zone(sph, hauteur=0, symetrique=True)

    # angle de Louis : saillie transversale à la jonction, face antérieure
    yj = (man.P[:, 1].min() + corps.P[:, 1].max()) / 2
    pts = [tir([x, yj, .2], [0, 0, -1]) for x in np.linspace(-.014, .014, 7)]
    out['angle_sternal'] = courbe(pts, largeur=.014, hauteur=.0015)

    # orifice du processus xiphoïde : milieu de la face antérieure
    Px = xi.P
    yx = Px[:, 1].min() + .45 * np.ptp(Px[:, 1])
    out['orifice_xiphoide'] = zone([(tir([0, yx, .2], [0, 0, -1]), .0025)], hauteur=-.0012)
    return out
