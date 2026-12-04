"""Axis (C2) : dent (processus odontoïde), sa facette antérieure et son col, processus articulaires
supérieurs et inférieurs, processus épineux, foramen transversaire."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs.rachis import MX, X, composantes, paire, trous

Y, Z = np.array([0, 1., 0]), np.array([0, 0, 1.])


def placer(js, b):
    o = Os(js, b, 'Axis (C2)')
    P = o.P
    cart = o.cartilage()
    comps = [c for c in composantes(o, cart[o.I].all(1)) if c['aire'] > 8e-6]
    fa = next(c for c in comps if abs(c['c'][0]) < .003 and c['n'][2] > .7)          # facette antérieure de la dent
    sup = next(c for c in comps if c['c'][0] > .004 and c['n'][1] > .5)
    inf = next(c for c in comps if c['c'][0] > .004 and c['n'][1] < -.3)
    out = {}
    # dent : du niveau des facettes supérieures à l'apex
    y0 = float(sup['c'][1])
    apex = o.extreme(np.abs(P[:, 0]) < .004, Y)
    dent = (P[:, 1] > y0) & (np.abs(P[:, 0]) < .008)
    zc = float(P[dent, 2].mean())
    ax0 = np.array([0, y0, zc])
    sph, rayons = [], []
    for f in np.linspace(.12, .9, 5):
        c = ax0 + (apex - ax0) * f
        q = o.coupe_plan(c, geo.unit(apex - ax0))
        q = q[np.linalg.norm(q - c, axis=1) < .008]
        m = q.mean(0)
        r = float(np.percentile(np.linalg.norm(q - m, axis=1), 85))
        sph.append((m, r + .0015))
        rayons.append((f, m, r))
    out['dent'] = dict(elements=[zone(sph)], hauteur=0)
    q = fa['P']
    rfa = float(np.percentile(np.linalg.norm(q - fa['c'], axis=1), 85))
    out['facette_articulaire_anterieure_dent'] = dict(elements=[zone([(fa['c'] - fa['n'] * .001, rfa + .0015)])],
                                                      hauteur=0)
    # col : rétrécissement sous la facette ; anneau de points de surface à la hauteur la plus étroite
    f, m, r = min(rayons[:3], key=lambda t: t[2])
    ang = np.radians(np.arange(-180, 181, 30))
    d = [np.cos(t) * -Z + np.sin(t) * X for t in ang]
    anneau = [o.tir(m + di * .02, -di) for di in d]
    out['col_dent'] = dict(elements=[courbe(anneau)], largeur=.003, hauteur=-.0004)
    for cle, c in (('processus_articulaire_superieur_axis', sup), ('processus_articulaire_inferieur_axis', inf)):
        rr = float(np.sqrt(c['aire'] / np.pi))
        out[cle] = dict(elements=paire([(c['c'] - c['n'] * .003, rr + .003)]), hauteur=0)
    # processus épineux : de la face postérieure du canal à la pointe
    cc = np.array([0, float(inf['c'][1]) + .004, float(sup['c'][2]) - .012])
    q = o.tir(cc, -Z)
    tip = o.extreme(np.abs(P[:, 0]) < .004, geo.unit(-Z - .4 * Y))
    sph = []
    for f in np.linspace(.3, .95, 6):
        c = q + (tip - q) * f
        s = o.coupe_plan(c, geo.unit(tip - q))
        s = s[np.linalg.norm(s - c, axis=1) < .008]
        if len(s) >= 4:
            mm = s.mean(0)
            sph.append((mm, float(np.percentile(np.linalg.norm(s - mm, axis=1), 85)) + .0015))
    out['processus_epineux_axis'] = dict(elements=[zone(sph)], hauteur=0)
    # foramen transversaire : trou de la silhouette vue de dessous ou de côté
    garde = P[:, 0] > .012
    for e1, e2 in ((X, Z), (Z, Y)):
        t = trous(P, o.I, garde, e1, e2)
        if t:
            (u, v), r = max(t, key=lambda h: h[1])
            e3 = np.cross(e1, e2)
            near = garde & (np.linalg.norm(np.c_[P @ e1, P @ e2] - [u, v], axis=1) < r + .003)
            c = e1 * u + e2 * v + e3 * float(np.median(P[near] @ e3))
            out['foramen_transversaire_axis'] = dict(elements=paire([(c, r + .002)]), hauteur=0)
            break
    else:
        print('  axis : pas de foramen transversaire dans le maillage')
    return out
