"""Géométrie commune au placement et à la cuisson : soudure, normales, projection sur la surface,
coupes planes, courbes de Catmull-Rom, lancer de rayons, occlusion des creux."""
import numpy as np
from scipy.spatial import cKDTree


def unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v, axis=-1, keepdims=True)
    return v / np.where(n > 0, n, 1)


SOUDURE = 1e-4  # 0,1 mm : chaque primitive est quantifiée par Draco sur sa propre boîte, une jonction
                # entre primitives a donc des sommets voisins à un pas de quantification près


def souder(pos, tol=SOUDURE):
    """Indice du représentant (le plus petit) de chaque sommet parmi ses voisins à moins de tol."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    pr = cKDTree(pos).query_pairs(tol, output_type='ndarray')
    n = len(pos)
    _, lab = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(n, n)), directed=False)
    premier = np.full(lab.max() + 1, n)
    np.minimum.at(premier, lab, np.arange(n))
    return premier[lab]


def normales(pos, idx):
    """Normales de sommet pondérées par l'aire des triangles."""
    a, b, c = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]
    fn = np.cross(b - a, c - a)
    n = np.zeros_like(pos)
    for k in range(3):
        np.add.at(n, idx[:, k], fn)
    return unit(n)


def sommets_de_bord(idx, rep=None):
    """Masque des sommets sur une arête de bord (arête portée par un seul triangle)."""
    f = rep[idx] if rep is not None else idx
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
    u, cnt = np.unique(e, axis=0, return_counts=True)
    m = np.zeros(int(f.max()) + 1, bool)
    m[u[cnt == 1].reshape(-1)] = True
    return m


def point_triangle(p, a, b, c):
    """Point le plus proche de p sur les triangles abc (vectorisé, Ericson 5.1.5)."""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(-1), (ac * ap).sum(-1)
    bp = p - b
    d3, d4 = (ab * bp).sum(-1), (ac * bp).sum(-1)
    cp = p - c
    d5, d6 = (ab * cp).sum(-1), (ac * cp).sum(-1)
    va, vb, vc = d3 * d6 - d5 * d4, d5 * d2 - d1 * d6, d1 * d4 - d3 * d2
    den = np.where(va + vb + vc == 0, 1e-30, va + vb + vc)
    v, w = vb / den, vc / den
    out = a + ab * v[..., None] + ac * w[..., None]
    sel = lambda m, val: np.where(m[..., None], val, out)
    # régions des arêtes et des sommets
    m = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0)
    t = (d4 - d3) / np.where((d4 - d3) + (d5 - d6) == 0, 1e-30, (d4 - d3) + (d5 - d6))
    out = sel(m, b + (c - b) * t[..., None])
    m = (vb <= 0) & (d2 >= 0) & (d6 <= 0)
    t = d2 / np.where(d2 - d6 == 0, 1e-30, d2 - d6)
    out = sel(m, a + ac * t[..., None])
    m = (vc <= 0) & (d1 >= 0) & (d3 <= 0)
    t = d1 / np.where(d1 - d3 == 0, 1e-30, d1 - d3)
    out = sel(m, a + ab * t[..., None])
    out = sel((d6 >= 0) & (d5 <= d6), c)
    out = sel((d3 >= 0) & (d4 <= d3), b)
    out = sel((d1 <= 0) & (d2 <= 0), a)
    return out


class Surface:
    """Maillage triangulé avec requêtes de proximité."""

    def __init__(self, pos, idx):
        self.pos, self.idx = np.asarray(pos, float), np.asarray(idx)
        self.tri = self.pos[self.idx]
        self.cen = self.tri.mean(1)
        self.arbre = cKDTree(self.cen)
        self.fn = unit(np.cross(self.tri[:, 1] - self.tri[:, 0], self.tri[:, 2] - self.tri[:, 0]))
        self.vn = normales(self.pos, self.idx)

    def projeter(self, pts, k=24):
        """Point de surface le plus proche, indice du triangle, normale (lisse) en ce point."""
        pts = np.atleast_2d(pts)
        _, cand = self.arbre.query(pts, k=min(k, len(self.cen)))
        t = self.tri[cand]
        q = point_triangle(pts[:, None, :], t[..., 0, :], t[..., 1, :], t[..., 2, :])
        d = np.linalg.norm(q - pts[:, None, :], axis=-1)
        j = d.argmin(1)
        r = np.arange(len(pts))
        q, f = q[r, j], cand[r, j]
        # normale lisse : barycentrique des normales de sommet
        a, b, c = self.tri[f, 0], self.tri[f, 1], self.tri[f, 2]
        w = barycentriques(q, a, b, c)
        vn = self.vn[self.idx[f]]
        n = unit((vn * w[..., None]).sum(1))
        return q, f, n

    def rayons(self, orig, dirs, tmin=1e-5, sortie=False):
        """Distance du premier impact de chaque rayon (inf si aucun). Brute force par paquets.
        sortie : ne compter que les faces par lesquelles le rayon sort (normale dans le sens du rayon),
        pour mesurer une épaisseur sans s'arrêter sur une coque intérieure en double."""
        orig, dirs = np.atleast_2d(orig), unit(np.atleast_2d(dirs))
        a, e1, e2 = self.tri[:, 0], self.tri[:, 1] - self.tri[:, 0], self.tri[:, 2] - self.tri[:, 0]
        out = np.full(len(orig), np.inf)
        for s in range(0, len(orig), 64):
            o, d = orig[s:s + 64, None, :], dirs[s:s + 64, None, :]
            h = np.cross(d, e2)
            det = (e1 * h).sum(-1)
            ok = np.abs(det) > 1e-14
            inv = 1 / np.where(ok, det, 1)
            sv = o - a
            u = (sv * h).sum(-1) * inv
            qv = np.cross(sv, e1)
            v = (d * qv).sum(-1) * inv
            t = (e2 * qv).sum(-1) * inv
            hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > tmin) & (~sortie | (det < 0))
            out[s:s + 64] = np.where(hit, t, np.inf).min(1)
        return out


def barycentriques(p, a, b, c):
    v0, v1, v2 = b - a, c - a, p - a
    d00, d01, d11 = (v0 * v0).sum(-1), (v0 * v1).sum(-1), (v1 * v1).sum(-1)
    d20, d21 = (v2 * v0).sum(-1), (v2 * v1).sum(-1)
    den = np.where(d00 * d11 - d01 * d01 == 0, 1e-30, d00 * d11 - d01 * d01)
    v = (d11 * d20 - d01 * d21) / den
    w = (d00 * d21 - d01 * d20) / den
    return np.stack([1 - v - w, v, w], -1)


def coupe(pos, idx, origine, normale):
    """Points d'intersection du maillage avec un plan (milieux des segments, non ordonnés)."""
    s = (pos - origine) @ normale
    pts = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        a, b = idx[:, i], idx[:, j]
        m = (s[a] > 0) != (s[b] > 0)
        t = s[a][m] / (s[a][m] - s[b][m])
        pts.append(pos[a][m] + (pos[b][m] - pos[a][m]) * t[:, None])
    return np.concatenate(pts)


def catmull_rom(pts, pas=0.001):
    """Courbe de Catmull-Rom uniforme passant par les points, échantillonnée environ tous les `pas` m.
    Même formule que dans app.js (reliefAt)."""
    p = np.asarray(pts, float)
    if len(p) < 2:
        return p
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(len(p) - 1):
        p0, p1, p2, p3 = q[i], q[i + 1], q[i + 2], q[i + 3]
        n = max(2, int(np.ceil(np.linalg.norm(p2 - p1) / pas)))
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2
                          + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(p[-1:])
    return np.vstack(out)


def aires_sommets(pos, idx):
    """Aire de surface associée à chaque sommet (tiers des triangles adjacents)."""
    t = pos[idx]
    a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 6
    out = np.zeros(len(pos))
    for k in range(3):
        np.add.at(out, idx[:, k], a)
    return out


def cavite(pos, nrm, rayon, aires=None):
    """Creux à l'échelle `rayon` : moyenne (pondérée par l'aire) de la hauteur des voisins au-dessus du
    plan tangent, rapportée au rayon (0 sur une surface plane ou convexe, vers 1 au fond d'un creux étroit)."""
    if aires is None:
        aires = np.ones(len(pos))
    arbre = cKDTree(pos)
    out = np.zeros(len(pos))
    for s in range(0, len(pos), 4096):
        sl = slice(s, s + 4096)
        voisins = arbre.query_ball_point(pos[sl], rayon)
        for k, v in enumerate(voisins):
            i = s + k
            if len(v) < 4:
                continue
            d = pos[v] - pos[i]
            h = d @ nrm[i]
            r = np.linalg.norm(d, axis=1)
            w = np.clip(1 - r / rayon, 0, 1) * aires[v]
            out[i] = (np.clip(h / rayon, 0, None) * w).sum() / max(w.sum(), 1e-9)
    return out
