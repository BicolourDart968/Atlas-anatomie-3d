"""Aides communes aux placeurs du neurocrâne (frontal, pariétal, temporal, occipital, sphénoïde, ethmoïde).

Les os pairs se décrivent côté gauche (x > 0) ; pour un os médian, `deux()` ajoute le côté droit en miroir.
Les repères de data/index.json (landmarks) servent de point de départ : ce sont des positions d'étiquette,
souvent à quelques millimètres de la surface, qu'on ramène sur l'os."""
import json
import os
import subprocess

import numpy as np
from scipy.spatial import cKDTree

import geo
import glb
from osmod import ICI, Os, RACINE, courbe, zone

CENTRE = np.array([0, 1.615, -.005])  # centre de la boîte crânienne (repère monde, m)
_os = {}
_lm = None


def charger(js, b, nom):
    if nom not in _os:
        _os[nom] = Os(js, b, nom)
    return _os[nom]


def repere(i):
    """Position du repère i de data/index.json, ramenée côté gauche."""
    global _lm
    if _lm is None:
        _lm = json.load(open(os.path.join(RACINE, 'data', 'index.json'), encoding='utf8'))['landmarks']
    x, y, z = _lm[i][2:]
    return np.array([abs(x), y, z])


def externe(o, pts):
    """Point de la face externe (crânienne ou faciale) dans la direction de chaque point vu du centre du crâne."""
    out = []
    for p in np.atleast_2d(pts):
        d = geo.unit(p - CENTRE)
        try:
            out.append(o.tir(CENTRE + d * .25, -d))
        except ValueError:  # hors de l'os (bout d'une courbe prolongée sur le voisin)
            out.append(o.projeter(p[None])[0])
    return np.array(out)


def interne(o, pts, centre=CENTRE):
    """Point de la face endocrânienne : premier point touché depuis le centre vers chaque point."""
    out = []
    for p in np.atleast_2d(pts):
        d = geo.unit(p - centre)
        try:
            out.append(o.tir(centre, d))
        except ValueError:
            out.append(o.projeter(p[None])[0])
    return np.array(out)


def depuis(o, pts, dehors):
    """Point de surface tiré depuis l'extérieur selon `dehors` (vecteur, un par point ou commun)."""
    pts = np.atleast_2d(pts)
    d = geo.unit(np.broadcast_to(np.asarray(dehors, float), pts.shape))
    return np.array([o.tir(p + di * .04, -di) for p, di in zip(pts, d)])


def bord_trou(o, centre, axe, rayon):
    """Point du bord d'un trou percé dans l'os : autour du centre de l'orifice, sur la face d'où sort `axe`, le point
    de la surface tournée vers le dehors le plus près du plan de l'orifice."""
    c, axe = np.asarray(centre, float), geo.unit(np.asarray(axe, float))
    u = geo.unit(np.cross(axe, [0, 1, .1]))
    v = np.cross(axe, u)
    essais = []
    for r in (rayon, rayon + .0005, rayon + .001):
        for t in np.radians(np.arange(0, 360, 10)):
            try:
                p = o.tir(c + (np.cos(t) * u + np.sin(t) * v) * r + axe * .02, -axe)
            except ValueError:  # le rayon passe par le trou
                continue
            if o.S.projeter(p[None])[2][0] @ axe > .5:
                essais.append((abs((p - c) @ axe) + r / 2, tuple(p)))
    return np.array(min(essais)[1])


def miroir(p):
    return np.asarray(p, float) * [-1, 1, 1]


def elements(*prims, **profil):
    """Un relief fait de plusieurs primitives (branches d'un sillon, lignes parallèles). Sur un os médian, un
    relief pair se trace à gauche avec symetrique=True."""
    els = []
    for p in prims:
        els.extend(p['elements'] if 'elements' in p else [p])
    return {'elements': els, **profil}


def lisser(pts, n=5, garder_bouts=True):
    """Moyenne glissante le long d'une polyligne (n impair)."""
    pts = np.asarray(pts, float)
    if len(pts) < n:
        return pts
    k = n // 2
    q = np.vstack([np.repeat(pts[:1], k, 0), pts, np.repeat(pts[-1:], k, 0)])
    out = np.array([q[i:i + n].mean(0) for i in range(len(pts))])
    if garder_bouts:
        out[0], out[-1] = pts[0], pts[-1]
    return out


def reechantillonner(pts, pas):
    pts = np.asarray(pts, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    u = np.linspace(0, s[-1], max(2, int(round(s[-1] / pas)) + 1))
    return np.array([np.interp(u, s, pts[:, k]) for k in range(3)]).T


def bord(o, voisins, ext=True, tol=.004, centre=CENTRE):
    """Sommets du bord de la primitive osseuse (là où commence la face de suture) qui touchent les os
    `voisins` (noms -> Os), sur la face externe (vue depuis le dehors, en direction du centre du crâne) ou
    interne (vue depuis le centre). Non ordonnés."""
    os0 = o.prim == 0
    I0 = o.I[np.all(os0[o.I], 1)]
    e = np.sort(np.concatenate([I0[:, [0, 1]], I0[:, [1, 2]], I0[:, [2, 0]]]), 1)
    u, cnt = np.unique(e, axis=0, return_counts=True)
    sb = np.unique(u[cnt == 1])
    dv = np.min([cKDTree(v.P).query(o.P[sb])[0] for v in voisins.values()], axis=0)
    P = o.P[sb[dv < tol]]
    d = geo.unit(P - centre)
    if ext:
        s = o.S.rayons(centre + d * .25, -d)
        q = centre + d * .25 - d * s[:, None]
    else:
        s = o.S.rayons(np.broadcast_to(centre, P.shape), d)
        q = centre + d * s[:, None]
    return P[np.linalg.norm(q - P, axis=1) < .0015]


def ordonner(P, pas=.003, axe=None):
    """Polyligne moyenne d'un nuage allongé : tranches de `pas` le long de son axe principal (ou de `axe`)."""
    c = P.mean(0)
    a = np.linalg.svd(P - c, full_matrices=False)[2][0] if axe is None else geo.unit(np.asarray(axe, float))
    s = (P - c) @ a
    out = []
    for lo in np.arange(s.min(), s.max(), pas):
        m = (s >= lo) & (s < lo + pas)
        if m.sum():
            out.append(P[m].mean(0))
    return np.array(out)


def suture(o, voisins, pas=.004, ext=True, axe=None):
    """Tracé lissé d'une suture (bord dentelé) partagée avec `voisins`, reposé sur l'os."""
    p = ordonner(bord(o, voisins, ext), .003, axe)
    p = lisser(p, 5)
    p = reechantillonner(p, pas)
    return o.projeter(p)


def coin(o, voisins_a, voisins_b, ext=True):
    """Point où se rejoignent les bords partagés avec deux groupes d'os (angle d'un os plat)."""
    a = bord(o, voisins_a, ext)
    b_ = bord(o, voisins_b, ext)
    d = np.linalg.norm(a[:, None] - b_[None], axis=2)
    i, j = np.unravel_index(d.argmin(), d.shape)
    return (a[i] + b_[j]) / 2


def decaler(o, pts, dist, vers):
    """Courbe décalée sur la surface, perpendiculairement à elle, de dist (m, scalaire ou par point), du côté
    du point `vers` (ou à l'opposé si dist < 0)."""
    pts = np.asarray(pts, float)
    dist = np.broadcast_to(np.asarray(dist, float), (len(pts),))
    _, _, n = o.S.projeter(pts)
    t = geo.unit(np.gradient(pts, axis=0))
    e = geo.unit(np.cross(n, t))
    s = np.sign(((np.asarray(vers) - pts) * e).sum(1))
    e *= np.where(s == 0, 1, s)[:, None]
    return o.projeter(pts + e * dist[:, None])


def sur_os(noms_os, pts):
    """Pour chaque point, nom de l'os le plus proche parmi noms_os (dict nom -> Os)."""
    d = {k: np.linalg.norm(v.projeter(pts) - pts, axis=1) for k, v in noms_os.items()}
    k = list(d)
    return np.array(k)[np.argmin([d[x] for x in k], axis=0)]


def troncon(pts, masque, marge=0):
    """Plus long tronçon contigu de la polyligne où masque est vrai, prolongé de `marge` points."""
    best, cur = (0, 0), None
    for i, m in enumerate(list(masque) + [False]):
        if m and cur is None:
            cur = i
        if not m and cur is not None:
            if i - cur > best[1] - best[0]:
                best = (cur, i)
            cur = None
    a, c = max(0, best[0] - marge), min(len(pts), best[1] + marge)
    return np.asarray(pts)[a:c]


# ---- origine du muscle temporal (couche insertions) : bord supérieur = ligne temporale inférieure ----
def _insertions():
    src = os.path.join(RACINE, 'models', 'insertions.json')
    dst = os.path.join(ICI, 'cache', 'insertions.glb')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        subprocess.run(['node', os.path.join(ICI, 'decoder.cjs'), src, dst], check=True)
    return glb.lire_glb(dst)


def insertion(motif):
    """Sommets (repère monde) des zones d'insertion du côté gauche dont le nom commence par `motif`."""
    js, b = _insertions()
    W = glb.matrices_monde(js)
    P = []
    for n, nd in enumerate(js['nodes']):
        nom = (nd.get('extras') or {}).get('zid') or nd.get('name') or ''
        if 'mesh' in nd and nom.startswith(motif) and nom.endswith('l'):
            P += [glb.appliquer(W[n], p['pos']) for p in glb.primitives(js, b, nd['mesh'])]
    return np.vstack(P)


def bord_haut(P, xs, pas=.004):
    """Point le plus haut (y max) d'un nuage dans chaque tranche [x - pas/2, x + pas/2]."""
    out = []
    for x in xs:
        m = np.abs(P[:, 0] - x) < pas / 2
        if m.sum():
            out.append(P[m][P[m, 1].argmax()])
    return np.array(out)


def bord_libre(o, tol=.004):
    """Sommets du bord de la primitive osseuse loin de tout autre os du crâne (rebord d'un trou, d'une
    incisure) : on compare aux os chargés par charger()."""
    os0 = o.prim == 0
    I0 = o.I[np.all(os0[o.I], 1)]
    e = np.sort(np.concatenate([I0[:, [0, 1]], I0[:, [1, 2]], I0[:, [2, 0]]]), 1)
    u, cnt = np.unique(e, axis=0, return_counts=True)
    sb = np.unique(u[cnt == 1])
    d = np.min([cKDTree(v.P).query(o.P[sb])[0] for v in _os.values() if v is not o], axis=0)
    return o.P[sb[d > tol]]


def contour_temporal(pas=3.0):
    """Bord supérieur de l'origine du muscle temporal (faisceaux o1 à o4), en projection latérale polaire
    autour du centre de la fosse : liste de points (avant -> arrière), lissée, angle polaire par point."""
    P = insertion('Temporalis muscle.o')
    Q = np.array([0.0, 1.60])  # centre de la fosse en (z, y)
    d = P[:, [2, 1]] - Q
    a = np.degrees(np.arctan2(d[:, 1], d[:, 0]))
    r = np.linalg.norm(d, axis=1)
    phis = np.arange(-6, 181, pas)
    pts, ph = [], []
    for f in phis:
        m = np.abs(a - f) < pas
        if m.sum() < 3:
            continue
        i = np.flatnonzero(m)[r[m].argmax()]
        pts.append(P[i])
        ph.append(f)
    pts, ph = np.array(pts), np.array(ph)
    # écarte les points rentrants (rayon nettement sous la médiane locale)
    rr = np.linalg.norm(pts[:, [2, 1]] - Q, axis=1)
    med = np.array([np.median(rr[max(0, i - 3):i + 4]) for i in range(len(rr))])
    ok = rr > med - .002
    return lisser(pts[ok], 5), ph[ok]
