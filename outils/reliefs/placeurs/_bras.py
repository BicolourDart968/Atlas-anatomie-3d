"""Aides communes aux placeurs du bras et de l'avant-bras (humérus, ulna, radius)."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


def t_de(o, p):
    """Hauteur relative (0 en bas, 1 en haut) d'un point dans le repère d'os long."""
    return float(((np.asarray(p) - o.c0) @ o.a - o.smin) / o.L)


def angle_de(o, p):
    """Angle d'un point autour de l'axe : 0° postérieur, +90° médial, 180° antérieur, -90° latéral."""
    d = np.asarray(p) - o.centre(t_de(o, p))
    return float(np.degrees(np.arctan2(d @ o.med, d @ o.post)))


def ecart(a, c):
    """Écart angulaire a - c ramené dans [-180, 180)."""
    return (np.asarray(a) - c + 180) % 360 - 180


def arete(o, ts, centre, demi, signe=1, degre=2):
    """Angle de l'arête (signe +1) ou du creux (-1) le plus marqué de chaque coupe t dans la fenêtre
    centre ± demi (degrés), sur le rayon débarrassé de la forme générale de la coupe ; renvoie une fonction
    t -> angle (polynôme ajusté, pour un tracé régulier)."""
    th = []
    for ti in ts:
        g, rg = o.rayon_angle(ti, 1.0)
        rs = np.convolve(np.r_[rg[-4:], rg, rg[:4]], np.ones(9) / 9, 'valid')
        large = np.convolve(np.r_[rg[-30:], rg, rg[:30]], np.ones(61) / 61, 'valid')
        d = ecart(g, centre)
        m = np.abs(d) <= demi
        th.append(centre + d[m][(signe * (rs - large)[m]).argmax()])
    fit = np.polyfit(ts, th, degre)
    return lambda t: float(np.polyval(fit, t))


def ilots(o, masque):
    """Composantes connexes (par les triangles) des sommets du masque, de la plus grande à la plus petite."""
    I = o.I[masque[o.I].all(1)]
    n = len(o.P)
    A = coo_matrix((np.ones(len(I) * 3), (np.r_[I[:, 0], I[:, 1], I[:, 2]], np.r_[I[:, 1], I[:, 2], I[:, 0]])), (n, n))
    _, lab = connected_components(A, directed=False)
    res = [lab == k for k in np.unique(lab[masque])]
    res = [m & masque for m in res]
    return sorted(res, key=lambda m: -m.sum())


def couvrir(o, masque, n=2, mini=.006):
    """Sphères qui couvrent les sommets du masque : n tranches le long de l'axe de l'os, centre ramené sur la
    surface (sélection : un point de la zone tombe à moins d'un rayon d'un centre)."""
    q, tq = o.P[masque], o.t[masque]
    res = []
    bornes = np.linspace(tq.min(), tq.max(), n + 1)
    for lo, hi in zip(bornes[:-1], bornes[1:]):
        s = q[(tq >= lo) & (tq <= hi)]
        if len(s):
            c = o.projeter(s.mean(0)[None])[0]
            res.append((c, max(mini, float(np.percentile(np.linalg.norm(s - c, axis=1), 85)))))
    return res


def anneau(o, t, rayon, pas=20):
    """Sphères régulièrement réparties sur le pourtour de la coupe t (col, rétrécissement)."""
    return [(o.au_angle(t, a), rayon) for a in np.arange(-180, 180, pas)]
