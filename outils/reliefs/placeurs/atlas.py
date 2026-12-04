"""Atlas (C1) : masses latérales et leurs surfaces articulaires, arcs antérieur et postérieur, tubercules,
facette de la dent, sillon de l'artère vertébrale, processus transverse et son foramen."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs.rachis import MX, X, composantes, paire, trous

Y, Z = np.array([0, 1., 0]), np.array([0, 0, 1.])


def chapelet(P, xs, masque, marge=.0015, rmin=.003):
    """Sphères le long d'un arc : pour chaque x, centre et rayon des sommets du masque proches de ce x."""
    out = []
    for x in xs:
        q = P[masque & (np.abs(P[:, 0] - x) < .002)]
        if len(q) < 3:
            continue
        m = q.mean(0)
        out.append((m, max(rmin, float(np.percentile(np.linalg.norm(q - m, axis=1), 85)) + marge)))
    return out


def placer(js, b):
    o = Os(js, b, 'Atlas (C1)')
    P = o.P
    cart = o.cartilage()
    comps = [c for c in composantes(o, cart[o.I].all(1)) if c['aire'] > 8e-6 and c['c'][0] > 0]
    sup = next(c for c in comps if c['n'][1] > 0)
    inf = next(c for c in comps if c['n'][1] < 0)
    # centre de l'anneau : milieu des facettes, sur la ligne médiane
    yc = float((sup['c'][1] + inf['c'][1]) / 2)
    zf = float((sup['c'][2] + inf['c'][2]) / 2)
    cen = np.array([0, yc, zf])
    out = {}
    ml = (sup['c'] - sup['n'] * .004 + inf['c'] - inf['n'] * .004) / 2
    rml = float(np.linalg.norm(sup['c'] - inf['c'])) / 2 + .004
    # première sphère sur la face antérieure, hors des facettes : point de la fiche
    av = o.tir(ml + Z * .03 - Y * .003, -Z)
    out['masse_laterale'] = dict(elements=paire([(av - Z * .002, .004), (ml, rml)]), hauteur=0)
    for cle, c in (('cavite_glenoide_atlas', sup), ('surface_articulaire_inferieure_atlas', inf)):
        # facette allongée : deux sphères le long de son grand axe
        q = c['P']
        m = q.mean(0)
        ax = np.linalg.svd(q - m)[2][0]
        L = float(np.ptp((q - m) @ ax))
        sph = [(c['c'] + ax * f * L * .25 - c['n'] * .001, L * .3 + .002) for f in (-1, 1)]
        out[cle] = dict(elements=paire(sph), hauteur=0)
    # tubercule du ligament transverse : face médiale de la masse latérale
    t = o.tir(cen, X)
    out['tubercule_ligament_transverse'] = dict(elements=paire([(t, .0035)]), hauteur=.0008, rugosite=.5)
    # arcs : sommets en avant et en arrière de l'anneau, en dedans des masses latérales
    xm = float(ml[0]) * .75
    ant = (P[:, 2] > sup['c'][2] + .004) & ~cart
    post = (P[:, 2] < sup['c'][2] - .01) & ~cart
    out['arc_anterieur'] = dict(elements=[zone(chapelet(P, np.linspace(-xm, xm, 7), ant))], hauteur=0)
    ta = o.extreme(ant & (np.abs(P[:, 0]) < .004), Z)
    out['tubercule_anterieur_atlas'] = dict(elements=[zone([(ta, .0045)])], hauteur=.001)
    fd = o.tir(cen, Z)
    out['surface_articulaire_dent'] = dict(elements=[zone([(fd, .0045)])], hauteur=-.0005)
    xp = float(ml[0]) * 1.1
    # en tête, une sphère sur la face inférieure, loin du sillon et du tubercule : point de la fiche
    arc_p = chapelet(P, np.linspace(-xp, xp, 9), post)
    dessous = o.tir(arc_p[len(arc_p) // 4][0] - Y * .02, Y)
    out['arc_posterieur'] = dict(elements=[zone([(dessous + Y * .001, .003)] + arc_p)], hauteur=0)
    tp = o.extreme(post & (np.abs(P[:, 0]) < .004), -Z)
    out['tubercule_posterieur_atlas'] = dict(elements=[zone([(tp, .005)])], hauteur=.001)
    # sillon de l'artère vertébrale : face supérieure de l'arc postérieur, derrière la masse latérale
    arc = chapelet(P, np.linspace(xp * .95, xp * .45, 5), post)
    pts = [o.tir(c + Y * .02, -Y) for c, _ in arc]
    s = o.suivre(pts, .0025, signe=-1)
    out['sillon_arteres_vertebrales'] = dict(elements=[courbe(s), courbe([p * MX for p in s])],
                                             largeur=.006, hauteur=-.0009)
    # processus transverse : de la masse latérale à l'extrémité latérale
    tip = P[P[:, 0].argmax()]
    tr = [(ml + (tip - ml) * f, None) for f in np.linspace(.6, .95, 4)]
    sph = []
    for c, _ in tr:
        q = P[np.linalg.norm(P - c, axis=1) < .007]
        if len(q) >= 3:
            m = q.mean(0)
            sph.append((m, min(.005, float(np.percentile(np.linalg.norm(q - m, axis=1), 85)) + .001)))
    out['processus_transverse_atlas'] = dict(elements=paire(sph[::-1]), hauteur=0)  # pointe d'abord
    # foramen transversaire : trou de la silhouette vue de dessus, en dehors de la masse latérale
    garde = P[:, 0] > ml[0] + .003
    t = trous(P, o.I, garde, X, Z)
    if t:
        (u, v), r = max(t, key=lambda h: h[1])
        near = garde & (np.linalg.norm(P[:, [0, 2]] - [u, v], axis=1) < r + .003)
        c = np.array([u, float(np.median(P[near, 1])), v])
        out['foramen_transversaire_atlas'] = dict(elements=paire([(c, .004)]), hauteur=0)
    else:
        print('  atlas : pas de foramen transversaire dans le maillage')
    return out
