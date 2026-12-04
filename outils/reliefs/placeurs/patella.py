"""Patella : face antérieure striée, base, apex, crête et surfaces articulaires de la face postérieure.

Repère du nœud gauche : z vers l'avant (face antérieure), y vers le haut, x vers le dehors (latéral)."""
import numpy as np

from osmod import Os, courbe, zone

AVANT = np.array([0, 0, 1.])
ARRIERE = -AVANT


def placer(js, b):
    o = Os(js, b, 'Patella.l')
    P = o.P
    car = o.cartilage()
    (x0, y0, _), (x1, y1, _) = P.min(0), P.max(0)
    xc = (x0 + x1) / 2
    H = y1 - y0
    out = {}

    def tir(x, y, d):
        return o.tir(np.array([x, y, P[:, 2].mean()]) + d * .05, -d)

    # face antérieure : stries verticales (relief léger, rugueux) et la face entière pour la sélection
    stries = []
    for fx in (-.3, -.15, 0, .15, .3):
        x = xc + fx * (x1 - x0)
        ys = np.linspace(y0 + .22 * H, y1 - .15 * H, 4)
        try:
            stries.append(dict(forme='courbe', points=[[round(float(v), 5) for v in tir(x, y, AVANT)] for y in ys]))
        except ValueError:
            pass
    # sphère avancée d'un centimètre : couvre la face antérieure sans atteindre la face postérieure
    centre_ant = tir(xc, y0 + .55 * H, AVANT) + AVANT * .01
    stries.append(dict(forme='zone', spheres=[[round(float(v), 5) for v in centre_ant] + [.026]], hauteur=0))
    out['face_anterieure_patella'] = dict(elements=stries, largeur=.0025, hauteur=.0004, rugosite=.5)

    # base : bord supérieur, d'un angle à l'autre ; apex : pointe inférieure
    base = [o.extreme(~car & (np.abs(P[:, 0] - x) < .004), np.array([0, 1, .3]))
            for x in np.linspace(x0 + .2 * (x1 - x0), x1 - .2 * (x1 - x0), 5)]
    out['base_patella'] = courbe(o.projeter(np.array(base)), largeur=.007, hauteur=.0008)
    apex = o.extreme(~car, np.array([0, -1, .2]))
    out['apex_patella'] = zone([(apex, .006)], hauteur=0)

    # face postérieure : crête verticale = point le plus postérieur de chaque rangée du cartilage
    q = P[car]
    cr = []
    for y in np.linspace(q[:, 1].min() + .15 * np.ptp(q[:, 1]), q[:, 1].max() - .12 * np.ptp(q[:, 1]), 5):
        r = q[np.abs(q[:, 1] - y) < .003]
        if len(r):
            cr.append(r[r[:, 2].argmin()])
    cr = np.array(cr)
    fx = np.polyfit(cr[:, 1], cr[:, 0], 1)  # tracé droit
    cr = np.array([o.tir(np.array([np.polyval(fx, p[1]), p[1], p[2]]) + ARRIERE * .05, AVANT) for p in cr])
    out['crete_patella'] = courbe(cr, largeur=.005, hauteur=0, selection_seule=True)
    xcr = float(np.mean(cr[:, 0]))
    lat, medi = q[q[:, 0] > xcr + .004], q[q[:, 0] < xcr - .004]
    out['surfaces_articulaires_patella'] = zone([(lat.mean(0), .010), (medi.mean(0), .009)], hauteur=0)
    return out
