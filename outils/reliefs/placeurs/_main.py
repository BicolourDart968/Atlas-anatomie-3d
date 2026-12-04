"""Aides communes aux placeurs de la main : os longs (métacarpiens, phalanges), contacts entre os."""
import numpy as np

import geo
from osmod import Os

# Centre approximatif du carpe gauche : la base d'un os long est l'extrémité la plus proche.
CARPE = np.array([.262, .845, .02])


class OsLong:
    """Os long de la main dans le repère monde gauche. t : 0 à la base, 1 à la tête ; dors : direction
    dorsale perpendiculaire à l'axe (pouce : ongle en dehors, +x) ; radial : côté du pouce."""

    def __init__(self, js, b, nom):
        o = self.o = Os(js, b, nom)
        c, ax = o.axes()
        a = ax[0]
        s = (o.P - c) @ a
        if np.linalg.norm(o.P[s.argmin()] - CARPE) > np.linalg.norm(o.P[s.argmax()] - CARPE):
            a, s = -a, -s
        self.a, self.c, self.s0, self.L = a, c, s.min(), np.ptp(s)
        self.t = (s - s.min()) / self.L
        d = np.array([1., 0, 0]) if 'irst' in nom else np.array([0, 0, -1.])
        self.dors = geo.unit(d - (d @ a) * a)
        r = geo.unit(np.cross(a, self.dors))
        self.radial = r if r[0] > 0 or 'irst' in nom else -r
        self.cart = o.cartilage()

    def centre(self, t):
        """Centre de la coupe à la hauteur t (centre des points de coupe, pas l'axe d'inertie)."""
        p = self.c + self.a * (self.s0 + t * self.L)
        q = self.o.coupe_plan(p, self.a)
        return q.mean(0) if len(q) > 2 else p

    def surface(self, t, direction):
        """Point de surface à la hauteur t, vu depuis `direction` (perpendiculaire à l'axe)."""
        c = self.centre(t)
        d = geo.unit(np.asarray(direction, float) - (np.asarray(direction, float) @ self.a) * self.a)
        return self.o.tir(c + d * .04, -d)

    def bout(self, base, tmax=.12):
        """Sphère (centre, rayon) couvrant une extrémité : base (t < tmax) ou tête (t > 1 - tmax)."""
        m = self.t < tmax if base else self.t > 1 - tmax
        return enveloppe(self.o.P[m])

    def debut_cartilage_tete(self):
        m = self.cart & (self.t > .5)
        return float(self.t[m].min()) if m.any() else 1.


def bord(o, p):
    """Distance au bord de sa primitive du point de surface le plus proche de p ; 0 sur le cartilage."""
    q, f, _ = o.S.projeter(np.asarray(p, float)[None])
    if o.cartilage()[o.I[f[0], 0]]:
        return 0.
    degage(o, q[0], 0)  # initialise le cache
    return float(o._bord.query(q[0])[0])


def degage(o, p, rayon=.003):
    """Point d'os à moins de `rayon` de p le plus éloigné du cartilage : cuire.py bloque le déplacement sur
    4 mm au bord des primitives, et la face non articulaire de ces petits os est souvent étroite.
    Renvoie (point, distance au bord)."""
    if not hasattr(o, '_degage'):
        from scipy.spatial import cKDTree
        os_ = ~o.cartilage()
        tri = o.I[os_[o.I].all(1)]
        w = np.array([(a, b_, 1 - a - b_) for a in np.linspace(0, 1, 7) for b_ in np.linspace(0, 1, 7) if a + b_ <= 1])
        q = np.einsum('kj,tjd->tkd', w, o.P[tri]).reshape(-1, 3)
        e = np.sort(np.concatenate([o.I[:, [0, 1]], o.I[:, [1, 2]], o.I[:, [2, 0]]]), 1)
        u, n = np.unique(e, axis=0, return_counts=True)
        ib = np.unique(u[n == 1].ravel())
        o._bord = cKDTree(o.P[ib])
        o._degage = q, o._bord.query(q)[0]
    q, db = o._degage
    m = np.linalg.norm(q - p, axis=1) < rayon
    if not m.any():
        return np.asarray(p, float), 0.
    k = np.flatnonzero(m)[db[m].argmax()]
    return q[k], float(db[k])


def enveloppe(q, pct=85, marge=.001, rmin=.003):
    q = np.asarray(q, float)
    c = q.mean(0)
    return c, max(rmin, float(np.percentile(np.linalg.norm(q - c, axis=1), pct)) + marge)


def contact(o, autres, d=.0025, cartilage=True):
    """Sommets de o (cartilage seulement par défaut) à moins de d de la surface d'un des os `autres`."""
    m = np.zeros(len(o.P), bool)
    for a in autres:
        q = a.S.projeter(o.P)[0]
        m |= np.linalg.norm(q - o.P, axis=1) < d
    return m & o.cartilage() if cartilage else m


def anneau(ol, t, n=8, rayon=.004, marge=.0025):
    """Sphères posées sur la surface tout autour de l'os long, à la hauteur t ou plus bas si le cartilage
    de la tête descend plus loin de ce côté (on garde `marge` d'os dégagé)."""
    out = []
    for k in range(n):
        th = 2 * np.pi * k / n
        d = np.cos(th) * ol.dors + np.sin(th) * ol.radial
        for ti in np.arange(t, t - .2, -.001 / ol.L):
            p = ol.surface(ti, d)
            if bord(ol.o, p) >= marge:
                break
        out.append((p, rayon))
    return out
