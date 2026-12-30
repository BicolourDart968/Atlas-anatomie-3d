"""Géométrie de l'atlas pour les règles des nerfs (outils/nerfs/LISEZMOI.md) : structures extraites par outils/hors-os/extraire.mjs,
lignes centrales, champs de distance signés (gardés sur disque, partagés entre les processus). Mètres ; x > 0 = gauche, y haut, z avant."""
import json, os, re, sys, tempfile
for _k in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ.setdefault(_k, '1')  # plusieurs agents à la fois
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree

ICI = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(ICI))
_src = open(os.path.join(ROOT, 'outils/hors-os/hors_os.py'), encoding='utf8').read()
exec(_src[_src.index('def skel('):_src.index('class SDF')])  # skel et par : les mêmes que hors_os.py

AX = {'ant': (0, 0, 1), 'post': (0, 0, -1), 'sup': (0, 1, 0), 'inf': (0, -1, 0), 'lat': (1, 0, 0), 'med': (-1, 0, 0)}
TUBES = ('nervous', 'arteries', 'veins')

def ecrire(f, faire):
    """écriture atomique : plusieurs agents partagent le cache"""
    fd, t = tempfile.mkstemp(dir=os.path.dirname(f), suffix='.tmp'); os.close(fd); faire(t)
    try: os.replace(t, f)
    except PermissionError:
        os.remove(t)  # un autre processus l'a écrit et le lit déjà

def diametres(V, F, P, E, p, d=.004):
    """vrai diamètre d'un tube autour des points p : aire de sa surface / (pi x longueur de sa ligne), sur +- d. Le rayon de `skel` ne
    convient pas : il compte aussi l'espacement des sommets le long du nerf (3,5 mm au lieu de 2 pour le nerf médian)."""
    t = V[np.asarray(F).reshape(-1, 3)]; n = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; L = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); k = np.maximum(np.ceil(L / .001).astype(int), 1)
    # triangles longs coupés en 16 : leur centre seul tomberait dans la section voisine
    for _ in range(2): m = (t + np.roll(t, -1, 1)) / 2; t = np.concatenate([np.stack([t[:, 0], m[:, 0], m[:, 2]], 1), np.stack([m[:, 0], t[:, 1], m[:, 1]], 1), np.stack([m[:, 2], m[:, 1], t[:, 2]], 1), m]); n = np.tile(n / 4, 4)
    e = np.repeat(np.arange(len(E)), k); s = (np.concatenate([np.arange(j) for j in k]) + .5) / k[e]; Q = P[E[e, 0]] + s[:, None] * (P[E[e, 1]] - P[E[e, 0]]); K = cKDTree(Q); A = np.bincount(K.query(t.mean(1))[1], n, len(Q)); l = L[e] / k[e]
    return np.array([A[q].sum() / max(l[q].sum(), 1e-9) / np.pi if q else 0 for q in K.query_ball_point(Q[K.query(p)[1]], d)])

def aplati(i, p):
    """`diametres` divise un périmètre par pi. Pour un nerf couché (data/tubes.json, clé `plat`), rapport qui rend le diamètre du nerf rond de
    même section aux points p ; 1 pour un tube rond."""
    global _T
    if _T is None: f = ROOT + '/data/tubes.json'; _T = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}
    k = np.ones(len(p))
    for t in _T.get(i, []):
        if not isinstance(t, dict): continue
        a = np.array(t['axe']).reshape(-1, 4); f = np.array(t['plat']).reshape(-1, 4)[:, 0]; d, j = cKDTree(a[:, :3] / 1e3).query(p); x, y = f[j], 1 / f[j]
        k = np.where(d < .008, 2 / (3 * (x + y) - np.sqrt((3 * x + y) * (x + 3 * y))), k)  # périmètre de l'ellipse, formule de Ramanujan
    return k
_T = None

def epure(P, R, nb, comp, noeud):
    """ligne d'un gros nerf sans éperons ni zigzags : deux nœuds plus proches que 1,3 fois le rayon n'en font qu'un. Autour d'un tube épais,
    `skel` pose des nœuds de côté, pris ensuite pour des fourches ou des virages (nerf sciatique étranglé à chacun d'eux)."""
    n = len(P); P = P.copy(); R = R.copy(); w = np.maximum(np.bincount(noeud[noeud >= 0], minlength=n), 1).astype(float); nb = [set(int(b) for b in v) for v in nb]; pere = np.arange(n); vif = np.ones(n, bool)
    while True:
        E = [(np.linalg.norm(P[a] - P[b]) / max(R[a], R[b]), a, b) for a in range(n) if vif[a] for b in nb[a] if a < b and max(R[a], R[b]) > .002]
        E = [e for e in E if e[0] < 1.3]
        if not E: break
        _, a, b = min(E); a, b = (a, b) if w[a] >= w[b] else (b, a)
        # un bout garde sa place : la ligne ne raccourcit pas ; un éperon (fourche -> bout tout proche) disparaît dans le tronc
        if len(nb[b]) == 1 and len(nb[a]) == 2: P[a] = P[b]
        elif not (len(nb[a]) == 1 or len(nb[b]) == 1): P[a] = (P[a] * w[a] + P[b] * w[b]) / (w[a] + w[b])
        elif len(nb[a]) == 1 and len(nb[b]) > 2: P[a] = P[b]
        R[a] = max(R[a], R[b]); w[a] += w[b]; vif[b] = False; pere[pere == b] = a
        for c in nb[b]:
            nb[c].discard(b)
            if c != a: nb[c].add(a); nb[a].add(c)
        nb[a].discard(a); nb[b] = set()
    k = np.where(vif)[0]; r = np.full(n, -1); r[k] = np.arange(len(k))
    return P[k], R[k], [[int(r[b]) for b in nb[a]] for a in k], np.asarray(comp)[k], np.where(noeud < 0, -1, r[pere[noeud]])

class Champ:
    """distance signée (négative dedans), lue par interpolation trilinéaire dans un fichier projeté en mémoire"""
    def __init__(s, f, lo, h): s.f = f; s.lo = lo; s.h = h; s.hi = lo + (np.array(f.shape) - 1) * h
    def __call__(s, P):
        P = np.atleast_2d(P); n = np.array(s.f.shape); C = np.clip(P, s.lo, s.hi); q = (C - s.lo) / s.h; i = np.minimum(q.astype(int), n - 2); t = q - i; d = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    w = (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
                    d = d + w * np.asarray(s.f[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c], float)
        return d + np.linalg.norm(P - C, axis=1)  # hors de la boîte : majorant, le sens est bon
    def grad(s, P):
        P = np.atleast_2d(P); e = s.h; g = np.stack([s(P + np.eye(3)[k] * e) - s(P - np.eye(3)[k] * e) for k in range(3)], 1)
        return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)

class ChampMiroir:
    def __init__(s, c): s.c = c; s.lo = s.hi = None
    def __call__(s, P): return s.c(np.atleast_2d(P) * [-1, 1, 1])
    def grad(s, P): return s.c.grad(np.atleast_2d(P) * [-1, 1, 1]) * [-1, 1, 1]

class Geo:
    source = None  # le modèle dont celui-ci est le miroir
    def __init__(s, d):
        s.d = d; s.meta = json.load(open(d + '/meta.json')); V = np.fromfile(d + '/v.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(d + '/i.bin', np.uint32).astype(np.int64)
        s.m = {}; a = c = 0
        for m in s.meta:
            s.m[m['id']] = [m, V[a:a + m['nv']], I[c:c + m['ni']].reshape(-1, 3)]; a += m['nv']; c += m['ni']
        s.sk = {}; s.ch = {}; s.kd = {}; s.cache = d + '/champs'; os.makedirs(s.cache, exist_ok=True)
        s.boite = {k: (v[1].min(0), v[1].max(0)) for k, v in s.m.items() if len(v[1])}
    def miroir(s):
        """le même corps vu dans un miroir : la droite prend le nom et la place de la gauche. Ainsi le côté droit se corrige comme le gauche,
        avec ses vrais voisins (aorte, œsophage, veine azygos : le corps n'est pas symétrique)"""
        h = object.__new__(Geo); h.d = s.d; h.source = s; h.cache = s.cache; h.m = {}; h.de = {}; h.sk = {}; h.ch = {}; h.kd = {}
        for i, (q, V, F) in s.m.items():
            j = i[:-2] + '.r' if i.endswith('.l') else i[:-2] + '.l' if i.endswith('.r') else i + '.l' if i + '.l' in s.m else i  # certaines copies droites n'ont pas de suffixe
            h.m[j] = [{**q, 'id': j, 'side': {1: 2, 2: 1}.get(q['side'], q['side'])}, V * [-1, 1, 1], F]; h.de[j] = i
        h.meta = [v[0] for v in h.m.values()]; h.boite = {k: (v[1].min(0), v[1].max(0)) for k, v in h.m.items() if len(v[1])}; return h
    def sys(s, i): return s.m[i][0]['sys']
    def id(s, nom, cote='l'):
        """nom anglais sans côté -> identifiant du côté demandé (les copies droites sans suffixe sont reconnues)"""
        for k in (nom + '.' + cote, nom + ' muscle.' + cote): 
            if k in s.m: return k
        if nom in s.m: return nom
        raise KeyError('structure absente : ' + nom)
    def squelette(s, i):
        """(points, rayons, voisins, composante, noeud de chaque sommet)"""
        if i not in s.sk: s.sk[i] = skel(s.m[i][1], s.m[i][2]); s.sk[i] = epure(*s.sk[i]) if s.sys(i) == 'nervous' and len(s.sk[i][0]) > 1 else s.sk[i]
        return s.sk[i]
    def oublie(s, i): s.sk.pop(i, None); s.kd.pop(i, None)
    def champ(s, i):
        if i in s.ch: return s.ch[i]
        if s.source: s.ch[i] = ChampMiroir(s.source.champ(s.de[i])); return s.ch[i]
        f = os.path.join(s.cache, re.sub(r'[^A-Za-z0-9.]+', '_', i) + '_%d.npy' % s.m[i][0]['i'])
        V, F = s.m[i][1], s.m[i][2]; pad = .012; lo = V.min(0) - pad; vol = np.prod(np.ptp(V, axis=0) + 2 * pad); h = .0008 if vol < 1.5e-3 else .0012 if vol < 6e-3 else .002
        if not os.path.exists(f):
            n = np.ceil((V.max(0) + pad - lo) / h).astype(int) + 1; m = sum(par(V, F, lo, h, n, a) for a in range(3)) >= 2
            D = ((edt(~m) - edt(m)) * h).astype(np.float16)
            def w(t):
                with open(t, 'wb') as o: np.save(o, D)
            ecrire(f, w)
        s.ch[i] = Champ(np.load(f, mmap_mode='r'), lo, h); return s.ch[i]
    def fin(s, i):
        """ligne centrale échantillonnée tous les 1 mm : (points, rayons, tangentes, arbre)"""
        if i not in s.kd:
            P, R, nb = s.squelette(i)[:3]; Q = [P]; r = [R]; T = [np.zeros_like(P)]
            for a in range(len(P)):
                for b in nb[a]:
                    if b < a: continue
                    L = np.linalg.norm(P[b] - P[a]); k = max(int(L / .001), 1); t = (np.arange(k) + .5)[:, None] / k; Q.append(P[a] + t * (P[b] - P[a])); r.append(R[a] + t[:, 0] * (R[b] - R[a])); T.append(np.repeat([(P[b] - P[a]) / max(L, 1e-9)], k, 0))
            Q = np.vstack(Q); T = np.vstack(T); K = cKDTree(Q[len(P):] if len(Q) > len(P) else Q); o = len(P) if len(Q) > len(P) else 0
            T[:o] = T[o:][K.query(P)[1]] if o else T[:o]; s.kd[i] = (Q, np.concatenate(r), T, cKDTree(Q))
        return s.kd[i]
    def proche(s, i, P):
        """point le plus proche : (distance à la surface, direction unitaire de la structure vers P, point visé). Tube : par son axe."""
        P = np.atleast_2d(P)
        if s.sys(i) in TUBES:
            Q, r, T, K = s.fin(i); d, k = K.query(P); e = P - Q[k]; e = e - T[k] * (e * T[k]).sum(1, keepdims=True) * (np.abs((e * T[k]).sum(1, keepdims=True)) < .003)
            return d - r[k], e / np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-9), Q[k]
        C = s.champ(i); d = C(P); g = C.grad(P); return d, g, P - g * d[:, None]
    def deplacer(s, i, N):
        """applique des noeuds [x,y,z,dx,dy,dz] (m, côté gauche) au maillage, comme p4Move (moteur.c, followNodes)"""
        sg = -1 if s.m[i][0]['side'] == 2 or i + '.l' in s.m else 1; V = s.m[i][1] * [sg, 1, 1]; N = np.asarray(N, float).reshape(-1, 6)
        d, k = cKDTree(N[:, :3]).query(V, k=min(2, len(N)))
        if len(N) == 1: D = N[np.zeros(len(V), int), 3:]
        else: w = 1 / (d ** 2 + 1e-8); D = (N[k][:, :, 3:] * w[:, :, None]).sum(1) / w.sum(1, keepdims=True)
        s.m[i][1] = (V + D) * [sg, 1, 1]; s.boite[i] = (s.m[i][1].min(0), s.m[i][1].max(0)); s.oublie(i)
