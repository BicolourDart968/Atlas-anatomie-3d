"""Aides communes aux placeurs de la jambe et du pied (tibia, fibula, tarse, métatarsiens, phalanges)."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

import geo


def composantes(o, masque):
    """Composantes connexes (indices de sommets) des sommets du masque, les plus grandes d'abord.
    Les sommets confondus de primitives différentes sont soudés."""
    rep = geo.souder(o.P, 1e-6)
    I = rep[o.I]
    m = masque[o.I].all(1)
    e = np.concatenate([I[m][:, [0, 1]], I[m][:, [1, 2]], I[m][:, [2, 0]]])
    n = len(o.P)
    g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n))
    _, lab = connected_components(g, directed=False)
    lab = lab[rep]
    res = [np.flatnonzero((lab == k) & masque) for k in np.unique(lab[masque])]
    return sorted(res, key=len, reverse=True)


def t_de(o, p):
    """Hauteur relative (0 en bas, 1 en haut) d'un point dans le repère d'os long."""
    return float(((np.asarray(p) - o.c0) @ o.a - o.smin) / o.L)


def angle_de(o, p):
    """Angle autour de l'axe : 0° postérieur, +90° médial, 180° antérieur."""
    d = np.asarray(p) - o.centre(t_de(o, p))
    return float(np.degrees(np.arctan2(d @ o.med, d @ o.post)))


def sphere_de(P, q=90, rmin=.004):
    """Sphère qui couvre un nuage de points de surface (centre : moyenne, rayon : percentile q)."""
    c = P.mean(0)
    return c, max(rmin, float(np.percentile(np.linalg.norm(P - c, axis=1), q)))


def spheres_de(P, n=2, q=85, rmin=.004):
    """n sphères le long de l'axe principal du nuage P."""
    c = P.mean(0)
    ax = np.linalg.svd(P - c, full_matrices=False)[2][0]
    s = (P - c) @ ax
    bornes = np.linspace(s.min(), s.max(), n + 1)
    res = []
    for lo, hi in zip(bornes[:-1], bornes[1:]):
        Q = P[(s >= lo) & (s <= hi)]
        if len(Q) >= 3:
            res.append(sphere_de(Q, q, rmin))
    return res


def crete_angle(o, ts, lo, hi, lissage=2):
    """Angle du maximum local du rayon (crête déjà présente) entre lo et hi degrés (hi peut dépasser 180),
    pour chaque coupe t, lissé par un polynôme de degré `lissage`. Renvoie une fonction t -> angle."""
    th = []
    for ti in ts:
        g, rg = o.rayon_angle(ti, 1.0)
        rs = np.convolve(np.r_[rg[-3:], rg, rg[:3]], np.ones(7) / 7, 'valid')
        g = np.where(g < lo, g + 360, g)
        m = g <= hi
        th.append(g[m][rs[m].argmax()])
    f = np.polyfit(ts, th, lissage)
    return lambda t: float(np.polyval(f, t))


def le_long(o, ts, theta):
    """Points de surface aux hauteurs ts, à l'angle theta(t)."""
    return [o.au_angle(t, theta(t)) for t in ts]


def axes_pied(js, b):
    """Axes horizontaux du pied gauche : (latéral, antérieur), de la tubérosité du calcanéus à la tête du
    2e métatarsien (le pied du modèle est en rotation externe)."""
    from osmod import Os
    Y = np.array([0, 1., 0])
    c = Os(js, b, 'Calcaneus.l')
    m = Os(js, b, 'Second metatarsal bone.l')
    fz = m.P[m.P[:, 2].argmax()] - c.P[c.P[:, 2].argmin()]
    fz = geo.unit(fz - (fz @ Y) * Y)
    return geo.unit(np.cross(Y, fz)), fz


def os_court(o, masque=None):
    """Axe principal d'un petit os long (métatarsien, phalange), orienté d'arrière en avant (+z monde) :
    renvoie (centre, axe, s) avec s la position de chaque sommet le long de l'axe, de 0 (base) à 1 (tête)."""
    c, ax = o.axes(masque)
    a = ax[0] * (np.sign(ax[0][2]) or 1)
    s = (o.P - c) @ a
    return c, a, (s - s.min()) / (s.max() - s.min())


def extremites(o, q=85):
    """Sphères (centre, rayon) de la base et de la tête d'un métatarsien ou d'une phalange, et la position s
    de chaque sommet le long de l'os (0 base, 1 tête). Chaque sphère couvre le cartilage de l'extrémité et
    l'os qui l'entoure sur le premier (dernier) cinquième de la longueur."""
    _, _, s = os_court(o)
    res = []
    for m in (s < .2, s > .8):
        Q = o.P[m]
        c = Q.mean(0)
        res.append((c, max(.003, float(np.percentile(np.linalg.norm(Q - c, axis=1), q)))))
    return res[0], res[1], s
