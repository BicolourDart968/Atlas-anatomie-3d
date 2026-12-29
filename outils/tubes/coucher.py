"""Couche les gros nerfs sur leur plan, avec une section aplatie : le sciatique sur les muscles pelvi-trochantériens et le grand adducteur, le
tibial sous l'arcade du soléaire puis sur le plan profond de la jambe. Repasse sur data/tubes.json, après retouches.py.
    python outils/tubes/coucher.py <dossier de extraire.mjs>     (generer.py l'appelle aussi, à la fin ; + <sortie> <nerf>… : ceux-là seuls)
Un tube couché s'écrit {"axe": [x,y,z,rayon, ...], "plat": [aplatissement, wx,wy,wz, ...]} : demi-largeur = rayon x aplatissement le long de w,
demi-épaisseur = rayon / aplatissement (même aire). Millimètres. Forme et rapports visés : outils/nerfs/notes/coupes-reelles.md."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
import numpy as np
from geo import Geo, ROOT, TUBES
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from retouches import lire, long, sauver

# y : la partie reposée (mm, le reste ne bouge pas) ; plat : aplatissement selon y ; rayon : rayon moyen selon y ; sens : [de, à, direction de
# l'épaisseur] là où le nerf est aplati entre deux muscles ; tour : (vaisseau, hauteurs, côté du vaisseau où il
# passe [dehors, devant]), contre lui ; decale : [de, à, décalage au départ] ; garde : [de, à] où le tracé d'origine,
# déjà bon, le retient ;
# voie : points de passage [y, x, z] du côté gauche ; evite : nerfs voisins à contourner ;
# suivent : branches déplacées avec le tronc, à la même hauteur, jusqu'à y (la dernière garde son croisement devant l'artère) ;
# lits : [de, à, muscles sur lesquels il repose, écart rattrapé au plus]
NERFS = {
  'Sciatic nerve': dict(y=(893, 588), plat=([891, 882, 868, 850, 800, 750, 640, 606, 588], [1, 1.9, 1.8, 1.55, 1.85, 1.95, 1.95, 1.6, 1]), rayon=([845, 800, 750, 640, 588], [4.5, 4.35, 4.15, 4.1, 4.46]), decale=(876, 838, [1.5, 0, 0]), lits=[
    (886, 866, ['Superior gemellus muscle'], 8), (868, 796, ['Superior gemellus muscle', 'Obturator internus', 'Inferior gemellus muscle', 'Quadratus femoris muscle'], 22), (800, 640, ['Adductor magnus'], 12)]),
  'Tibial nerve': dict(y=(526, 95), plat=([500, 465, 425, 405, 355, 340, 250, 205, 180, 110], [1, 1.5, 1.5, 1.15, 1.15, 1.45, 1.5, 1.7, 1.6, 1]), sens=[(472, 415, [1, 0, .3])], decale=(416, 374, [-1, 0, 0]), garde=(420, 346), tour=[('Posterior tibial artery', [348, 336, 322, 296, 280], [[-.4, -.9], [-.3, -.95], [.1, -1], [.55, -.85], [.9, -.45]])], lits=[
    (505, 445, ['Popliteal vein'], 12), (345, 190, ['Tibialis posterior muscle', 'Flexor digitorum longus', 'Flexor hallucis longus'], 12)]),
  'Femoral nerve': dict(y=(936, 798), plat=([918, 905, 885, 862, 845, 825, 802], [1, 1.4, 1.75, 1.65, 1.35, 1.15, 1]), rayon=([924, 885, 850, 798], [2.4, 2.65, 2.65, 2.4]), garde=(936, 798),
    sens=[(912, 880, [.55, 0, -.85])],  # à plat sur l'iliaque : l'artère circonflexe iliaque profonde passe devant (y 895)
    voie=[[905, 69.4, 32.8], [895, 68.8, 35.4], [888, 66.6, 37.4], [880, 65, 39.2], [870, 65.3, 40.4], [860, 67.2, 41.6], [850, 69.8, 43.6], [840, 72.4, 45.2], [830, 74.2, 44.4], [818, 75.7, 41.2]], lits=[(900, 852, ['Psoas major', 'Iliacus muscle'], 8)],
    evite=['Femoral branch of genitofemoral nerve'],
    suivent={'Saphenous nerve': 798, 'Anterior cutaneous branches of femoral nerve': 798, 'Medial crural cutaneous branches of saphenous nerve': 858}),
}
ECART = .25  # jeu laissé entre le nerf et ce qui l'entoure
IGNORE = re.compile(r'bursa|sheath|retinaculum|aponeurosis|Iliotibial|fascia', re.I)
ANGLES = np.linspace(0, 2 * np.pi, 12, endpoint=False)

def unite(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def doux(X, s): return gaussian_filter1d(X, s, axis=0, mode='nearest')

def coucher(B, nom, q, c):
    """q : [x, y, z, rayon] tous les millimètres, de haut en bas -> (q reposé, aplatissement, sens de la largeur)"""
    o = NERFS[nom]; P = q[:, :3].copy(); r = q[:, 3].copy(); y = P[:, 1].copy(); h_, b_ = o['y']; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    libre = np.clip(np.minimum(h_ - y, y - b_) / 14, 0, 1); libre = (libre * libre * (3 - 2 * libre))[:, None]
    if 'rayon' in o: k = y < o['rayon'][0][0]; r[k] = np.minimum(np.interp(-y[k], -np.array(o['rayon'][0], float), o['rayon'][1]), np.where(y[k] < o['y'][1], r[k], 9))
    f = np.interp(-y, -np.array(o['plat'][0], float), o['plat'][1]); L, E = r * f, r / f
    lo, hi = (P.min(0) - 25) / 1e3, (P.max(0) + 25) / 1e3
    V = [i for i, m in B.m.items() if m[0]['sys'] in ('skeletal', 'muscular', 'arteries', 'veins') and not IGNORE.search(i) and i in B.boite and (B.boite[i][0] < hi).all() and (B.boite[i][1] > lo).all()]
    V += [B.id(n, c) for n in o.get('evite', [])]
    lits = [(np.clip(np.minimum(a - y, y - b) / 8, 0, 1), [B.id(n, c) for n in N], m) for a, b, N, m in o['lits']]
    H = np.zeros_like(P); H[:, 2] = 1.  # sens de l'épaisseur, vers le lit
    ks = np.zeros((len(P), 1)); vs = np.zeros_like(P)
    for a, b, v in o.get('sens', []): k = np.clip(np.minimum(a - y, y - b) / 12, 0, 1)[:, None]; ks += k; vs += k * unite(np.array(v, float) * [1 if c == 'l' else -1, 1, 1])
    tours = []
    for n, Y, U in o.get('tour', []):
        Y = np.array(Y, float); U = np.array(U) * [1 if c == 'l' else -1, 1]; A, ra = B.fin(B.id(n, c))[:2]
        tours.append((A * 1e3, ra * 1e3, cKDTree(A * 1e3), .3 * np.clip(np.minimum(Y[0] - y, y - Y[-1]) / 10, 0, 1)[:, None], unite(np.stack([np.interp(-y, -Y, U[:, 0]), 0 * y, np.interp(-y, -Y, U[:, 1])], 1))))
    if 'decale' in o: a, b, v = o['decale']; P = P + np.clip(np.minimum(a - y, y - b) / 10, 0, 1)[:, None] * np.array(v) * [1 if c == 'l' else -1, 1, 1]
    if 'voie' in o:  # les bouts gardent le tracé d'origine
        X = np.array(o['voie'], float); X[:, 1] *= 1 if c == 'l' else -1; k = np.argsort(y); d = np.stack([X[:, a] - np.interp(X[:, 0], y[k], P[k, b]) for a, b in ((1, 0), (2, 2))], 1); f_ = PchipInterpolator([b_, *X[::-1, 0], h_], np.vstack([[0, 0], d[::-1], [0, 0]])); m = (y > b_) & (y < h_); P[np.ix_(m, [0, 2])] += f_(y[m])
    P0 = P.copy(); a, b = o.get('garde', (0, 1)); garde = .3 * np.clip(np.minimum(a - y, y - b) / 8, 0, 1)[:, None]
    def lit(P):
        """distance de l'axe au lit et direction vers lui"""
        d = np.full(len(P), 99.); g = np.zeros_like(P); w = np.zeros(len(P))
        for k, N, m in lits:
            for i in N:
                e, v, _ = B.proche(i, P / 1e3); e = e * 1e3; z = (k > 0) & (e < d); d[z] = e[z]; g[z] = -v[z]; w[z] = k[z] * (e[z] < m)
        return d, g, w
    for t in range(150):
        fin = t >= 100  # à la fin, plus que sortir des voisins
        T = unite(np.gradient(P, axis=0)); d, g, w = lit(P)
        G = unite(doux((g * w[:, None] + H * .25) * (1 - ks) + vs, 5)); H = unite(G - T * (G * T).sum(1, keepdims=True)); W = np.cross(T, H); D = np.zeros_like(P)
        if not fin: D += g * (np.clip(d - np.hypot(E * (g * H).sum(1), L * (g * W).sum(1)) - ECART, 0, 1.2) * .5 * w)[:, None]
        if not fin:
            D += (P0 - P) * garde
            for A, ra, KA, k, u in tours: _, j = KA.query(P); X = A[j] + u * (ra[j] + np.hypot(E * (u * H).sum(1), L * (u * W).sum(1)) + ECART)[:, None] - P; X[:, 1] = 0; D += X * k
        S = P[:, None] + (L[:, None] * np.cos(ANGLES))[..., None] * W[:, None] + (E[:, None] * np.sin(ANGLES))[..., None] * H[:, None]; X = S.reshape(-1, 3) / 1e3; R = np.zeros_like(P); n = np.zeros(len(P))
        for i in V:
            a, b = B.boite[i]; k = np.where(((X > a - .002) & (X < b + .002)).all(1))[0]
            if not len(k): continue
            e, v, _ = B.proche(i, X[k]); e = (.7 if B.sys(i) == 'skeletal' else ECART) - e * 1e3; m = e > 0  # l'os ne cède pas, les autres voisins se partagent le reste
            if not m.any(): continue
            M = np.zeros((len(P), len(ANGLES), 3)); M[k[m] // len(ANGLES), k[m] % len(ANGLES)] = v[m] * np.minimum(e[m], 2)[:, None]; z = np.linalg.norm(M, axis=2); j = z.argmax(1); a_ = np.arange(len(P)); p = 4 if B.sys(i) == 'skeletal' else 1; R += p * M[a_, j]; n += p * (z[a_, j] > 0)
        D += R / np.maximum(n, 1)[:, None] * .7
        P = P + doux(D, 2.5) * libre
        if t % 4 == 3: P = P + (doux(P, 4 if not fin else 3) - P) * libre * (.8 if not fin else .6)
    # quand la section tourne trop vite, on lisse le sens de la largeur
    T = unite(np.gradient(P, axis=0)); H = unite(doux(H, 6)); W = unite(np.cross(T, H)); return np.c_[P, r], f, W

def garder(q, f, W):
    """les points utiles : 0,06 mm d'écart au plus, 6 mm entre deux"""
    P = q[:, :3]; K = {0, len(P) - 1}; pile = [(0, len(P) - 1)]
    while pile:
        a, b = pile.pop()
        if b - a < 3: continue
        t = P[b] - P[a]; l = max(np.linalg.norm(t), 1e-9); v = P[a + 1:b] - P[a]; u = np.clip(v @ t / l / l, 0, 1); d = np.linalg.norm(v - u[:, None] * t, axis=1); k = a + 1 + int(d.argmax()) if d.max() > .2 else (a + b) // 2 if b - a > 7 else None
        if k: K.add(k); pile += [(a, k), (k, b)]
    K = sorted(K); return K

def _un(a):
    d, nom, c, q = a; return coucher(Geo(d), nom, q, c)

def tous(J, B, noms=None):
    """trois processus, pas plus, comme generer.py"""
    from multiprocessing import Pool
    L = []
    for nom in noms or NERFS:
        for c in 'lr':
            T = J[nom + '.' + c]; k = max(range(len(T)), key=lambda k: long(T[k])); q = lire(T[k], 1); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]
            if q[0, 1] < q[-1, 1]: q = q[::-1]; s = s[-1] - s[::-1]
            x = np.linspace(0, s[-1], int(s[-1]) + 1); L.append((T, k, q, (B.d, nom, c, np.stack([np.interp(x, s, q[:, a]) for a in range(4)], 1))))
    with Pool(3) as p: R = p.map(_un, [a[3] for a in L], 1)
    for (T, k, tel, (_, nom, c, avant)), (q, f, W) in zip(L, R):
        h_, b_ = NERFS[nom]['y']; K = [j for j in garder(q, f, W) if b_ < q[j, 1] < h_ and min(np.linalg.norm(p[:3] - q[j, :3]) for p in tel if not b_ < p[1] < h_) > 3]; print('  couché %s.%s : déplacé de %.1f mm au plus, %d points' % (nom, c, np.linalg.norm(q - avant, axis=1).max(), len(K)))
        # au-dessus et au-dessous, les points d'origine tels quels, ronds
        rond = lambda p, w: (p, 1., *w); X = [rond(p, W[K[0]]) for p in tel if p[1] >= h_] + [(q[j], f[j], *W[j]) for j in K] + [rond(p, W[K[-1]]) for p in tel if p[1] <= b_]
        T[k] = {'axe': [round(float(v), 2) for p in X for v in p[0]], 'plat': [round(float(v), 3) for p in X for v in p[1:]]}
        for n, bas in NERFS[nom].get('suivent', {}).items():
            k = np.argsort(avant[:, 1]); d = (q - avant)[k]; Y = avant[k, 1]
            for i, t in enumerate(J[n + '.' + c]): p = lire(t, 1); m = (p[:, 1] > b_) & (p[:, 1] < h_); p[m, :3] += np.stack([np.interp(p[m, 1], Y, d[:, a]) for a in range(3)], 1) * np.clip((p[m, 1] - bas) / 12, 0, 1)[:, None]; J[n + '.' + c][i] = [round(float(v), 2) for v in p.ravel()]
    return J

if __name__ == '__main__':
    f = ROOT + '/data/tubes.json'; J = tous(json.load(open(f, encoding='utf8')), Geo(sys.argv[1]), sys.argv[3:]); sauver(J, sys.argv[2] if len(sys.argv) > 2 else f)
