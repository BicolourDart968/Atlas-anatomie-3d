"""Géométrie des muscles pour les règles (outils/muscles/LISEZMOI.md). Reprend outils/nerfs/geo.py (extraction, repères d'axes) et ajoute :
le champ de déplacement de data/muscles.json (même calcul que `flesh` de calculs.js), des champs de distance qui supportent les coques
superposées (ventre et tendons d'un muscle), des points régulièrement espacés sur la surface. Mètres ; x > 0 = gauche, y haut, z avant."""
import fcntl, glob, hashlib, json, os, re, sys, tempfile, time
ICI = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(ICI))
sys.path.append(os.path.join(ROOT, 'outils/nerfs'))
import geo as nerfs  # noqa: E402  (fixe aussi un fil par processus)
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
from scipy.spatial import cKDTree

AX = {k: np.array(v, float) for k, v in nerfs.AX.items()}
MU = 'muscular'
# pièces de la couche musculaire qui ne sont pas des muscles : mesurées seulement si une fiche le demande
AUTRES = re.compile(r'bursa|sheath|retinaculum|aponeurosis|ligament|Linea alba|tarsus|Trochlea of|Iliotibial|arch|tendinous ring|Perineal body', re.I)
POIDS_N = .004  # 4 mm d'écart par unité de normale : les deux faces d'un muscle mince ne se suivent pas aveuglément

def creneau(n=2):
    """au plus n calculs lourds à la fois sur la machine : attend son tour"""
    while True:
        for k in range(n):
            f = open(os.path.join(tempfile.gettempdir(), 'atlas-muscles-%d.lock' % k), 'w')
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); creneau.f = f; return
            except OSError: f.close()
        time.sleep(1)

def souder(V):
    """numéro du point de chaque sommet (sommets confondus à 0,05 mm près) et nombre de points"""
    k = np.round(V * 2e4).astype(np.int64); _, w = np.unique(k, axis=0, return_inverse=True); w = w.ravel(); return w, int(w.max()) + 1 if len(w) else 0

def normales(V, F):
    """normales pondérées par l'aire, communes aux sommets confondus : sans cela une arête vive se déchirerait"""
    w, n = souder(V); c = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros((n, 3))
    for k in range(3): np.add.at(N, w[F[:, k]], c)
    return (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12))[w]

def poids(V, N, noeuds, h):
    """matrice creuse sommets x noeuds : (1-q)^4 (4q+1), q = distance (position, normale) / h, normalisée ; 0 loin de tout noeud"""
    from scipy.sparse import csr_matrix
    A = np.hstack([V, N * POIDS_N]); B = np.hstack([noeuds[:, :3], noeuds[:, 3:6] * POIDS_N])
    L = cKDTree(B).query_ball_point(A, h * .9999); n = np.array([len(x) for x in L]); i = np.repeat(np.arange(len(V)), n)
    j = np.concatenate([np.asarray(x, int) for x in L]) if n.sum() else np.zeros(0, int)
    q = np.linalg.norm(A[i] - B[j], axis=1) / h; w = (1 - q) ** 4 * (4 * q + 1); s = np.bincount(i, w, len(V))
    return csr_matrix((w / np.maximum(s[i], 1e-12), (i, j)), (len(V), len(B)))

def appliquer(V, F, fiche):
    """V (x positif) déplacé par une entrée de data/muscles.json : {h: mm, n: [x,y,z, nx,ny,nz, dx,dy,dz, …]} (x,y,z en dixièmes de mm, normales et déplacements en centièmes)"""
    K = np.asarray(fiche['n'], float).reshape(-1, 9); K = np.hstack([K[:, :3] / 1e4, K[:, 3:6] / 100, K[:, 6:] / 1e5])
    return V + poids(V, normales(V, F), K, fiche['h'] / 1e3) @ K[:, 6:]

def _traversees(V, F, lo, h, n, ax):
    """nombre signé de surfaces franchies avant chaque voxel le long de ax : non nul = dedans, même là où deux coques se superposent"""
    u, v = [k for k in range(3) if k != ax]; Q = (V - lo) / h + 1e-4 * np.array([.37, .71, .53]); T = Q[F]; U = T[:, :, u]; W = T[:, :, v]; Z = T[:, :, ax]
    u0 = np.ceil(U.min(1)).astype(int); u1 = np.floor(U.max(1)).astype(int); w0 = np.ceil(W.min(1)).astype(int); w1 = np.floor(W.max(1)).astype(int)
    nu = np.maximum(u1 - u0 + 1, 0); nw = np.maximum(w1 - w0 + 1, 0); c = nu * nw; t = np.repeat(np.arange(len(F)), c); k = np.arange(c.sum()) - np.repeat(np.cumsum(c) - c, c)
    pu = u0[t] + k // np.maximum(nw[t], 1); pw = w0[t] + k % np.maximum(nw[t], 1)
    a, b, c_, d, e, f = U[t, 0], W[t, 0], U[t, 1], W[t, 1], U[t, 2], W[t, 2]; det = (c_ - a) * (f - b) - (e - a) * (d - b); ok = np.abs(det) > 1e-12; det_ = np.where(ok, det, 1)
    B = ((pu - a) * (f - b) - (e - a) * (pw - b)) / det_; G = ((c_ - a) * (pw - b) - (pu - a) * (d - b)) / det_
    ok &= (B >= 0) & (G >= 0) & (B + G <= 1) & (pu >= 0) & (pw >= 0) & (pu < n[u]) & (pw < n[v])
    z = Z[t, 0] + B * (Z[t, 1] - Z[t, 0]) + G * (Z[t, 2] - Z[t, 0]); D = np.zeros((n[u], n[v], n[ax] + 1), np.int32); zi = np.clip(np.ceil(z).astype(int), 0, n[ax])
    np.add.at(D, (pu[ok], pw[ok], zi[ok]), np.sign(det[ok]).astype(np.int32)); C = np.cumsum(D, 2); T_ = C[:, :, -1:]
    # rayon qui sort par un trou : on ne garde que les voxels dedans vus des deux bouts
    return np.moveaxis((C[:, :, :-1] != 0) & (C[:, :, :-1] - T_ != 0), 2, ax)

class Corps(nerfs.Geo):
    def __init__(s, d, depl=None):
        """depl : dictionnaire de data/muscles.json, ou None pour le modèle avant correction"""
        super().__init__(d); s.cache = d + '/champs-m'; os.makedirs(s.cache + '/mobiles', exist_ok=True); s.pt = {}; s.no = {}; s.depl = {}
        for k in s.m: s.m[k][1] = s.m[k][1].copy()
        s.brut = {}
        for k in [k for k in s.m if s.sys(k) == MU]: s.poser(k, depl)
    def base(s, i): return i[:-2] if i[-2:] in ('.l', '.r') else i
    def signe(s, i): return -1 if i.endswith('.r') or (i + '.l') in s.m else 1
    def fiche(s, i, depl):
        b = s.base(i); return (depl or {}).get(b + ('.r' if s.signe(i) < 0 else '.l')) or (depl or {}).get(b)
    def poser(s, i, depl):
        """remet la pièce à sa place d'origine puis applique le déplacement"""
        V0 = s.brut.setdefault(i, s.m[i][1]); f = s.fiche(i, depl); sg = [s.signe(i), 1, 1]; F = s.m[i][2]
        if f: V = appliquer(V0 * sg, F[:, ::-1] if sg[0] < 0 else F, f) * sg
        else: V = V0
        s.bouger(i, V)
    def bouger(s, i, V):
        s.m[i][1] = V; s.boite[i] = (V.min(0), V.max(0))
        for c in (s.sk, s.kd, s.ch, s.pt, s.no): c.pop(i, None)
    def muscles(s, cote=None): return [k for k in s.m if s.sys(k) == MU and not AUTRES.search(k) and (cote is None or k.endswith('.' + cote) or (k[-2:] not in ('.l', '.r') and (cote == 'l' or (k + '.l') in s.m)))]
    def id(s, nom, cote='l'):
        if nom in s.m and nom[-2:] in ('.l', '.r'): return nom
        for k in (nom + '.' + cote, nom + ' muscle.' + cote, nom, nom + ' muscle'):
            if k in s.m: return k
        raise KeyError('structure absente : ' + nom)
    def points(s, i, pas=.0015):
        """points de la surface, un par `pas` environ : sommets et triangles recoupés"""
        if i not in s.pt:
            V, F = s.m[i][1], s.m[i][2]; t = V[F]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; ok = a > 1e-12; t = t[ok]; a = a[ok]
            k = np.maximum(np.ceil(a / pas ** 2).astype(int), 1); j = np.repeat(np.arange(len(t)), k); m = np.arange(len(j)) - np.repeat(np.cumsum(k) - k, k)
            r1 = np.sqrt((m + .5) / k[j]); r2 = (m * .6180339887) % 1; P = (1 - r1)[:, None] * t[j, 0] + (r1 * (1 - r2))[:, None] * t[j, 1] + (r1 * r2)[:, None] * t[j, 2]
            n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); s.pt[i] = (P, (a / k)[j], (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12))[j])
        return s.pt[i]
    def arbre(s, i):
        if i not in s.kd or not isinstance(s.kd[i], cKDTree): s.kd[i] = cKDTree(s.points(i)[0])
        return s.kd[i]
    def champ(s, i):
        """distance signée, négative dedans ; gardée sur disque sous l'empreinte de la forme"""
        if i in s.ch: return s.ch[i]
        g = i[:-2] + '.l' if i.endswith('.r') else i + '.l'
        if g in s.m and g != i:  # os et muscles sont symétriques dans le modèle : un seul champ pour les deux côtés, si c'est bien le cas
            A, B = s.m[g][1], s.m[i][1] * [-1, 1, 1]
            if len(A) == len(B) and np.abs(np.sort(A, 0) - np.sort(B, 0)).max() < 2e-5: s.ch[i] = nerfs.ChampMiroir(s.champ(g)); return s.ch[i]
        V, F = s.m[i][1], s.m[i][2]; mob = i in s.brut and V is not s.brut[i]; f = os.path.join(s.cache + ('/mobiles' if mob else ''), re.sub(r'[^A-Za-z0-9.]+', '_', i)[:80] + '_' + hashlib.sha1(V.tobytes() + F.tobytes()).hexdigest()[:12] + '.npy')
        pad = .008; lo = V.min(0) - pad; vol = np.prod(np.ptp(V, axis=0) + 2 * pad); h = max(.0006, min(.002, (vol / 6e6) ** (1 / 3)))
        if not os.path.exists(f):
            n = np.ceil((V.max(0) + pad - lo) / h).astype(int) + 1; m = sum(_traversees(V, F, lo, h, n, a).astype(np.int8) for a in range(3)) >= 2
            D = ((edt(~m) - edt(m)) * h).astype(np.float32); D += np.where(m, h / 2, -h / 2); D = D.astype(np.float16)
            def w(t):
                with open(t, 'wb') as o: np.save(o, D)
            nerfs.ecrire(f, w)
        elif mob: os.utime(f)
        s.ch[i] = nerfs.Champ(np.load(f, mmap_mode='r'), lo, h); return s.ch[i]
    def boites(s, a, b, m=.002):
        A, B = s.boite[a], s.boite[b]; return bool((A[0] - m <= B[1]).all() and (B[0] - m <= A[1]).all())
    def profond(s, a, b):
        """profondeur de chaque point de la surface de a dans b (0 dehors)"""
        P = s.points(a)[0]; lo, hi = s.boite[b]; k = np.where(((P >= lo) & (P <= hi)).all(1))[0]; d = np.zeros(len(P))
        if len(k): d[k] = np.maximum(-s.champ(b)(P[k]), 0)
        return d
    def volume(s, i):
        C = s.champ(i); C = getattr(C, 'c', C); return float((np.asarray(C.f) < 0).sum()) * C.h ** 3 * 1e6  # cm3

def origine(G):
    """le même corps, avant toute correction ; partage avec G ce qui ne change pas"""
    B = Corps.__new__(Corps); B.__dict__.update({**G.__dict__, 'ch': {}, 'pt': {}, 'kd': {}, 'no': {}, 'sk': {}, 'boite': {**G.boite}, 'm': {k: [v[0], G.brut.get(k, v[1]), v[2]] for k, v in G.m.items()}})
    for k, V in G.brut.items(): B.boite[k] = (V.min(0), V.max(0))
    return B

def nettoyer(d):
    """les champs des formes d'essai, oubliés depuis une demi-heure"""
    for f in glob.glob(d + '/champs-m/mobiles/*.npy'):
        try:
            if time.time() - os.path.getmtime(f) > 1800: os.remove(f)
        except OSError: pass

def charger(d, sans=False, fichier=None):
    f = fichier or os.path.join(ROOT, 'data/muscles.json')
    return Corps(d, None if sans or not os.path.exists(f) else json.load(open(f, encoding='utf8')))
