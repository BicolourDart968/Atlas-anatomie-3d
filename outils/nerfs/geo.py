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

class Geo:
    def __init__(s, d):
        s.d = d; s.meta = json.load(open(d + '/meta.json')); V = np.fromfile(d + '/v.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(d + '/i.bin', np.uint32).astype(np.int64)
        s.m = {}; a = c = 0
        for m in s.meta:
            s.m[m['id']] = [m, V[a:a + m['nv']], I[c:c + m['ni']].reshape(-1, 3)]; a += m['nv']; c += m['ni']
        s.sk = {}; s.ch = {}; s.kd = {}; s.cache = d + '/champs'; os.makedirs(s.cache, exist_ok=True)
        s.boite = {k: (v[1].min(0), v[1].max(0)) for k, v in s.m.items() if len(v[1])}
    def sys(s, i): return s.m[i][0]['sys']
    def id(s, nom, cote='l'):
        """nom anglais sans côté -> identifiant du côté demandé (les copies droites sans suffixe sont reconnues)"""
        for k in (nom + '.' + cote, nom + ' muscle.' + cote): 
            if k in s.m: return k
        if nom in s.m: return nom
        raise KeyError('structure absente : ' + nom)
    def squelette(s, i):
        """(points, rayons, voisins, composante, noeud de chaque sommet)"""
        if i not in s.sk: s.sk[i] = skel(s.m[i][1], s.m[i][2])
        return s.sk[i]
    def oublie(s, i): s.sk.pop(i, None); s.kd.pop(i, None)
    def champ(s, i):
        if i in s.ch: return s.ch[i]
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
        sg = -1 if s.m[i][0]['side'] == 2 else 1; V = s.m[i][1] * [sg, 1, 1]; N = np.asarray(N, float).reshape(-1, 6)
        d, k = cKDTree(N[:, :3]).query(V, k=min(2, len(N)))
        if len(N) == 1: D = N[np.zeros(len(V), int), 3:]
        else: w = 1 / (d ** 2 + 1e-8); D = (N[k][:, :, 3:] * w[:, :, None]).sum(1) / w.sum(1, keepdims=True)
        s.m[i][1] = (V + D) * [sg, 1, 1]; s.boite[i] = (s.m[i][1].min(0), s.m[i][1].max(0)); s.oublie(i)
