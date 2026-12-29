"""Géométrie de l'atlas vue par les outils des vaisseaux : ceux des nerfs (outils/nerfs), où artères et veines prennent la place des nerfs.
Pour ces outils un « nerf » est un tube à replacer et un « vaisseau » un tube à éviter : ici, l'inverse. `vrai` garde la couche réelle."""
import os, pickle, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(ICI)); sys.path.insert(0, os.path.join(ROOT, 'outils/nerfs'))
import geo, regles as RG  # noqa: E402  (geo avant numpy : un seul fil par processus)
import numpy as np
from geo import Geo

est_nerf = RG.est_nerf  # la vraie, avant de la remplacer
RG.ICI = ICI  # fiches et calibres de ce dossier
VAIS = ('arteries', 'veins')

class GeoV(Geo):
    """arteries, veins -> « nervous » (à replacer) ; nerfs périphériques -> « arteries » (à éviter) ; cœur et reste du système nerveux : pleins"""
    def __init__(s, d):
        super().__init__(d); s.vrai = {i: v[0]['sys'] for i, v in s.m.items()}
        for i, v in s.m.items():
            k = v[0]['sys']; v[0]['sys'] = 'nervous' if k in VAIS else 'arteries' if k == 'nervous' and est_nerf(i) else 'snc' if k == 'nervous' else k
    def miroir(s): h = super().miroir(); h.__class__ = GeoV; h.vrai = {j: s.vrai[i] for j, i in h.de.items()}; return h
    def vaisseaux(s, k=None): return [i for i, v in s.vrai.items() if v in VAIS and (not k or v == k) and i in s.boite]

# ---- Un vaisseau est fait de tubes : des anneaux de 12 sommets enfilés sur une ligne. On les lit dans la topologie du maillage, donc même si
# ---- le tube est écrasé ou replié, et on peut les refaire neufs sur une autre ligne.
from collections import deque
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
PAS = .003  # espacement des nœuds de la ligne centrale

def unir(V, F):
    """sommets confondus réunis : (premier sommet de chacun, numéro de chaque sommet, triangles)"""
    _, k, w = np.unique(np.round(V * 2e4).astype(int), axis=0, return_index=True, return_inverse=True); w = w.ravel(); f = w[F]
    return k, w, f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]

def lire_tubes(V, F):
    """sans souder d'abord : deux tubes qui se touchent ont des sommets confondus, et soudés ils ne feraient plus des anneaux"""
    def ko(t): return sum((t[4] == q).sum() for q, x in enumerate(t[3]) if not x)
    n = np.arange(len(V)); a = _lire(V, n, n, F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])])
    if not ko(a): return a
    b = _lire(V, *unir(V, F)); return a if ko(a) <= ko(b) else b

def _lire(V, k, w, f):
    """-> (k, w, f, [anneaux ou None], composante de chaque sommet uni). anneaux : (n, m) numéros unis, tournant dans le même sens, l'un en face de l'autre ;
    poles : sommets seuls qui ferment les bouts"""
    P = V[k]; n = len(k); e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True)
    A = coo_matrix((np.ones(2 * len(u)), (np.r_[u[:, 0], u[:, 1]], np.r_[u[:, 1], u[:, 0]])), (n, n)).tocsr(); nc, cc = connected_components(A, False); bord = np.zeros(n, bool); bord[u[c == 1].ravel()] = True; dg = np.diff(A.indptr); out = []
    ind = A.indices.tolist(); ptr = A.indptr.tolist(); VO = [ind[a:b] for a, b in zip(ptr, ptr[1:])]; VS = [set(x) for x in VO]; vois = VO.__getitem__; ordre = np.argsort(cc, kind='stable'); deb = np.searchsorted(cc[ordre], np.arange(nc + 1))
    for q in range(nc):
        J = ordre[deb[q]:deb[q + 1]]; b = J[bord[J]]; out.append(None)
        if len(J) < 24: continue
        if len(b):
            s = {b[0]}; st = [b[0]]
            while st:
                for x in vois(st.pop()):
                    if bord[x] and x not in s: s.add(x); st.append(x)
        else: s = {J[np.argmax(dg[J])]}
        l = {a: 0 for a in s}; Q = deque(s)
        while Q:
            a = Q.popleft()
            for x in vois(a):
                if x not in l: l[x] = l[a] + 1; Q.append(x)
        N = [[] for _ in range(max(l.values()) + 1)]
        for a, h in l.items(): N[h].append(a)
        poles = []
        if len(N[0]) == 1: poles.append(N.pop(0)[0])
        if len(N) and len(N[-1]) == 1: poles.append(N.pop()[0])
        m = len(N[0]) if N else 0
        if len(N) < 3 or m < 6 or any(len(x) != m for x in N): continue
        try:  # ordre dans l'anneau, puis d'un anneau au suivant
            def tour(S):
                S = set(S); a = min(S); T = [a]; p = None
                while True:
                    z = [x for x in vois(T[-1]) if x in S and x != p]
                    p = T[-1]; x = next(x for x in z if x not in T[1:]) if len(T) < 3 else [x for x in z if x not in T[1:]][0]
                    if x == T[0]: break
                    T.append(x)
                assert len(T) == m; return T
            R = [tour(N[0])]
            for S in N[1:]:
                T = tour(S); best = None; av = R[-1]
                for d in (T, T[::-1]):
                    for r in range(m):
                        z = d[r:] + d[:r]
                        if z[0] in VS[av[0]] and all(z[j] in VS[av[j]] for j in range(1, m)): g = np.linalg.norm(P[z] - P[R[-1]], axis=1).sum(); best = (g, z) if best is None or g < best[0] else best
                assert best is not None; R.append(best[1])
            R = np.array(R)
        except (AssertionError, StopIteration, IndexError): continue
        out[-1] = {'R': R, 'poles': poles}
    return k, w, f, out, cc

def _tubes(s, i):
    # la topologie ne change pas quand le vaisseau bouge : gardée sur disque pour tous les processus
    if i not in s.tb:
        f = os.path.join(s.d, 'tubes', '%d.pkl' % s.m[i][0]['i'])
        if not os.path.exists(f):
            os.makedirs(os.path.dirname(f), exist_ok=True); t = lire_tubes(s.m[i][1], s.m[i][2])
            def w(p):
                with open(p, 'wb') as o: pickle.dump(t, o)
            geo.ecrire(f, w)
        with open(f, 'rb') as o: s.tb[i] = pickle.load(o)
    return s.tb[i]

def decime(C, pas):
    """anneaux gardés comme nœuds : un tous les `pas`, 5 au moins si le tube en a assez, toujours les deux bouts"""
    c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; n = int(np.clip(round(c[-1] / pas), min(4, len(C) - 1), len(C) - 1)); return np.unique(np.abs(c[:, None] - np.linspace(0, c[-1], n + 1)).argmin(0))

def rayon_anneau(Q):
    """rayon d'anneaux (n, m, 3), même écrasés : celui du cercle de même tour"""
    m = Q.shape[1]; return np.linalg.norm(Q - np.roll(Q, 1, 1), axis=2).sum(1) / (2 * m * np.sin(np.pi / m))

def _squelette(s, i):
    if i in s.sk: return s.sk[i]
    if s.vrai.get(i) not in VAIS: return Geo.squelette(s, i)
    V, F = s.m[i][1:3]; k, w, f, T, cc = s.tubes(i); V1 = V[k]; P = []; R = []; nb = []; comp = []; nd = np.full(len(k), 0); s.morceaux[i] = []
    for q, t in enumerate(T):
        J = np.where(cc == q)[0]; o = len(P)
        if t:
            A = V1[t['R']]; C = A.mean(1); r = rayon_anneau(A)
            if len(r) >= 12: r[:4] = np.maximum(r[:4], r[4]) if r[0] < .97 * r[4] else r[:4]; r[-4:] = np.maximum(r[-4:], r[-5]) if r[-1] < .97 * r[-5] else r[-4:]  # bout déjà arrondi
            g = decime(C, max(PAS, .9 * np.median(r)))
            P += list(C[g]); R += [np.median(r[max(a - 2, 0):a + 3]) for a in g]; nb += [{o + b for b in (a - 1, a + 1) if 0 <= b < len(g)} for a in range(len(g))]; comp += [q] * len(g); nd[J] = o + cKDTree(C[g]).query(V1[J])[1]; s.morceaux[i].append((o, len(g), q, g))
        else:
            z = np.full(len(k), -1); z[J] = np.arange(len(J)); g = z[f[cc[f[:, 0]] == q]]
            S = geo.skel(V1[J], g) if len(J) > 5 and len(g) else None
            if S is None or not len(S[0]): P.append(V1[J].mean(0)); R.append(np.linalg.norm(V1[J] - V1[J].mean(0), axis=1).mean()); nb.append(set()); comp.append(q); nd[J] = o; n = 1
            else: P += list(S[0]); R += list(S[1]); nb += [{o + int(b) for b in v} for v in S[2]]; comp += [q] * len(S[0]); nd[J] = o + np.maximum(S[4], 0); n = len(S[0])
            s.morceaux[i].append((o, n, q, None))
    s.sk[i] = (np.array(P), np.array(R), [set(v) for v in nb], np.array(comp), nd[w]); return s.sk[i]

def _init(s, d): _ancien(s, d); s.tb = {}; s.morceaux = {}
_ancien = GeoV.__init__; GeoV.__init__ = _init; GeoV.tubes = _tubes; GeoV.squelette = _squelette
_miroir = GeoV.miroir
def _mir(s): h = _miroir(s); h.tb = {}; h.morceaux = {}; return h
GeoV.miroir = _mir
def _poser(s, i, V): s.m[i][1] = V; s.boite[i] = (V.min(0), V.max(0)); s.oublie(i); s.ch.pop(i, None); s.tb.pop(i, None); s.morceaux.pop(i, None)
GeoV.poser = _poser

def _aretes(s, i):
    """arêtes de la ligne de i, sans les soudures entre morceaux : (points, rayons, arêtes, degré, composante)"""
    q = s.squelette(i)
    if s.ar.get(i, (None,))[0] is not q: E = np.array([(a, b) for a in range(len(q[0])) for b in q[2][a] if a < b], int).reshape(-1, 2); s.ar[i] = (q, (q[0], q[1], E, np.bincount(E.ravel(), minlength=len(q[0])), q[3]))
    return s.ar[i][1]
GeoV.aretes = _aretes; GeoV.ar = property(lambda s: s.__dict__.setdefault('_ar', {}))


# ---- Chacun son tour
# La machine est partagée : un seul calcul lourd et une seule image à la fois, en priorité basse. Le système rend le verrou si le processus meurt.
# Ailleurs que sous Windows (session cloud), pas de file.
def tour(nom):
    if os.name != 'nt' or nom in tour.pris: return
    tour.pris.add(nom)
    import ctypes, msvcrt, tempfile, time
    k = ctypes.windll.kernel32; k.GetCurrentProcess.restype = ctypes.c_void_p
    k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()), 0x4000)
    f = open(os.path.join(tempfile.gettempdir(), 'atlas-vaisseaux-' + nom + '.lock'), 'a+'); dit = False
    while True:
        try: f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1); break
        except OSError:
            if not dit: print('attend son tour (' + nom + ')', file=sys.stderr, flush=True); dit = True
            time.sleep(.5)
    tour.f.append(f)
tour.pris = set(); tour.f = []
