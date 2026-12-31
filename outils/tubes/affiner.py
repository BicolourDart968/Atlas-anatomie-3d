"""Collatérales plus fines, passages d'un gros nerf à un petit sans ressaut, nerfs aplatis contre les artères.

    python outils/tubes/affiner.py DOSSIER [SORTIE]     DOSSIER : géométrie affichée, artères déjà au bon calibre (outils/vaisseaux/calibrer.py)

Passe en tout dernier sur data/tubes.json, après plexus.py, et une seule fois : relancé sur son résultat, il adoucirait un peu plus les tracés.
Quatre temps : `CALIBRES` (rayon au plus, le nerf entier en proportion) ; les tubes qui se suivent bout à bout sont mis en une seule ligne (`chaines`)
dont le rayon et l'axe sont adoucis à travers le raccord ; les branches suivent leur tronc et n'y sont jamais plus grosses que lui ; là où un nerf
touche une artère, sa section s'aplatit et se courbe contre elle, à aire égale (`contre`), sans entrer dans un vaisseau, un os ou un muscle
(`Voisins.pousser`). Millimètres.
Le sciatique, le tibial et le fibulaire commun gardent leur calibre (choix de Maxime, décembre 2026)."""
import os, re, sys, json
ICI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, os.path.join(ICI, '..', d)) for d in ('vaisseaux', 'nerfs')]; sys.path.insert(0, ICI)
import numpy as np
from commun import GeoV, ROOT, cKDTree, rayon_anneau
from retouches import sauver
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

# rayon (mm) du gros du nerf ; un nerf déjà plus fin garde le sien
CALIBRES = {
  # fesse et périnée : nettement plus fins que le sciatique
  'Superior gluteal nerve': .5, 'Inferior gluteal nerve': .52, 'Pudendal nerve': .58, 'Perineal nerve': .42, 'Posterior femoral cutaneous nerve': .52, 'Anterior root of posterior femoral cutaneous nerve': .42,
  'Posterior root of posterior femoral cutaneous nerve': .36, 'Superior clunial nerves': .4, 'Middle clunial nerves': .36, 'Inferior clunial nerves': .32, 'Nerve to piriformis muscle': .3, 'Nerve to quadratus femoris muscle': .3,
  # cuisse
  'Femoral nerve': 2.15, 'Saphenous nerve': .66, 'Infrapatellar branch of saphenous nerve': .34, 'Anterior cutaneous branches of femoral nerve': .38, 'Medial crural cutaneous branches of saphenous nerve': .4, 'Lateral femoral cutaneous nerve': .5,
  'Obturator nerve': 1.0, 'Anterior branch of obturator nerve': .68, 'Posterior branch of obturator nerve': .62, 'Cutaneous branch of obturator nerve': .4,
  'Iliohypogastric nerve': .44, 'Ilio-inguinal nerve': .36, 'Genitofemoral nerve': .38, 'Genital branch of genitofemoral nerve': .32, 'Femoral branch of genitofemoral nerve': .32,
  # jambe et pied
  'Superficial fibular nerve': .88, 'Deep fibular nerve': .85, 'Muscular branches of deep fibular nerve': .36, 'Medial sural cutaneous nerve': .52, 'Sural communicating branch of common fibular nerve': .42, 'Lateral sural cutaneous nerve': .45, 'Sural nerve': .58,
  'Medial plantar nerve': .95, 'Lateral plantar nerve': .85, 'Common plantar digital branches of medial plantar nerve': .46, 'Common plantar digital branches of lateral plantar nerve': .48, 'Proper plantar digital branches of medial plantar nerve': .36, 'Proper plantar digital branches of lateral plantar nerve': .38,
  'Medial dorsal cutaneous nerve of foot': .4, 'Intermediate dorsal cutaneous nerve of foot': .4, 'Dorsal digital branches of deep fibular nerve': .42, 'Dorsal digital branches of superficial fibular nerve': .36,
  # avant-bras et main
  'Superficial branch of radial nerve': .62, 'Deep branch of radial nerve': .68, 'Posterior interosseous nerve of forearm': .5, 'Anterior interosseous nerve of forearm': .45, 'Superficial branch of ulnar nerve': .6, 'Deep branch of ulnar nerve': .52, 'Dorsal branch of ulnar nerve': .48,
  'Palmar branch of median nerve': .34, 'Palmar branch of ulnar nerve': .34, '(Communicating branch of median nerve with ulnar nerve)': .38, 'Common palmar digital branches of median nerve': .55, 'Common palmar digital branches of ulnar nerve': .5,
  'Proper palmar digital branches of median nerve': .38, 'Proper palmar digital branches of ulnar nerve': .38, 'Dorsal digital branches of radial nerve': .34, 'Dorsal digital branches of ulnar nerve': .34, 'Muscular branches of radial nerve': .38, 'Muscular branches of ulnar nerve': .32,
  # cou et tronc
  'Greater occipital nerve': .72, 'Great auricular nerve': .42, 'Lesser occipital nerve': .4, 'Transverse cervical nerve': .3, 'Supraclavicular nerves': .3, 'Intercostal nerves': .55, 'Recurrent laryngeal nerve': .55, 'Superior laryngeal nerve': .45}
GROS = ('Sciatic nerve', 'Tibial nerve', 'Common fibular nerve')
# laissés tels quels : racines, ganglions, chaîne sympathique, nerfs du crâne ; plexus brachial haut et cutané médial du bras, déjà posés par plexus.py
FIXES = re.compile(r'root of spinal|[Gg]angli|Sympathetic|splanchnic|\((?!Comm)[IVX]+\)|trigeminal|andibular|axillary nerve$|Maxillary|maxillary|Ophthalmic|Lingual|alveolar|Mental|Chorda|Buccal|mylohyoid|of brachial plexus|Medial brachial cutaneous')
POUSSES = re.compile(r'\((IX|X|XI|XII)\)')  # parmi eux, ceux du cou s'écartent seulement des vaisseaux
LISSE, ECART = 5., 1.4  # axe adouci sur ces mm (écart type), déplacé de cette distance au plus
FONDU = 9.  # rayon adouci : un changement de calibre s'étale sur une trentaine de mm
JEU, APLATI = .1, .45  # contre une artère : vide laissé ; demi-largeur x (1 + APLATI), demi-épaisseur / (1 + APLATI)
PAS = .5

def unite(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def abscisse(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]
def doux(X, e, sym=True):
    """gaussienne d'écart type e (points) ; sym : les bouts ne bougent pas"""
    n = min(len(X) - 1, int(4 * e)); a, b = X[n:0:-1], X[-2:-n - 2:-1]; Y = np.concatenate([2 * X[0] - a, X, 2 * X[-1] - b] if sym else [a, X, b]); return gaussian_filter1d(Y, e, axis=0, mode='nearest')[n:n + len(X)]

def ouvrir(t):
    """colonnes : x, y, z, rayon, aplatissement, w (3), creux"""
    if isinstance(t, dict): a = np.array(t['axe'], float).reshape(-1, 4); return np.c_[a, np.array(t['plat'], float).reshape(-1, 4), np.array(t.get('creux') or [0] * len(a), float)]
    a = np.array(t, float).reshape(-1, 4); return np.c_[a, np.ones(len(a)), np.zeros((len(a), 4))]
def serrer(q):
    s = abscisse(q); q = q[np.r_[True, np.diff(s) > 1e-6]]; s = abscisse(q); n = max(2, int(np.ceil(s[-1] / PAS)) + 1); return np.stack([np.interp(np.linspace(0, s[-1], n), s, q[:, k]) for k in range(9)], 1)
def division(q):
    """avant sa division, le sciatique perd peu à peu, sur 12 cm, son aplatissement et son rayon, jusqu'à la largeur de ses deux branches"""
    q = q.copy(); y = q[:, 1]; b = y < 685; h = [541, 547, 555, 565, 580, 600, 640, 685]; m = np.where(b & (np.linalg.norm(q[:, 5:8], axis=1) > .5) & (q[:, 4] > 1.1))[0]; bas = m[y[m].argmin()]
    q[b & (y < y[bas]), 5:8] = q[bas, 5:8]
    d = 14 / max(np.median(np.diff(abscisse(q))), .1); f = np.clip(np.minimum((y - 556) / 25, (740 - y) / 25), 0, 1)[:, None]; q[:, :3] += (gaussian_filter1d(q[:, :3], d, axis=0, mode='nearest') - q[:, :3]) * f  # axe sans cassure
    y = q[:, 1]; b = y < 685
    q[b, 3] = np.minimum(q[b, 3], PchipInterpolator(h, [.7, 1.9, 2.75, 3.2, 3.45, 3.7, 3.98, 4.15])(y[b])); q[b, 4] = PchipInterpolator(h, [1, 1, 1, 1.04, 1.12, 1.27, 1.62, 1.95])(y[b]); return q

def largeur(q):
    """le sens de la largeur ne se retourne jamais d'un point au suivant ; là où le nerf est rond, il passe doucement d'une partie aplatie à l'autre"""
    if q[:, 4].max() < 1.03: return q
    q = q.copy(); m = np.where(q[:, 4] > 1.03)[0]; W = unite(q[m, 5:8]); T = unite(np.gradient(q[:, :3], axis=0)); s = np.ones(len(m))
    for k in range(1, len(m)):
        a, b, w = m[k - 1], m[k], W[k - 1] * s[k - 1]; w = w - (w @ (T[b] - T[a])) * T[b]; s[k] = 1 if w @ W[k] >= 0 else -1
    q[m, 8] *= s; W *= s[:, None]; W = np.stack([np.interp(np.arange(len(q)), m, W[:, k]) for k in range(3)], 1); W = doux(W, 4 / PAS, False); q[:, 5:8] = unite(W - T * (W * T).sum(1)[:, None]); return q

def fermer(q):
    """les points utiles : 0,08 mm sur l'axe, 0,03 sur le rayon, 0,05 sur l'aplatissement ; 7 mm entre deux au plus"""
    q = largeur(q)
    K = {0, len(q) - 1}; pile = [(0, len(q) - 1)]; E = np.array([.08, .08, .08, .03, .05, .12, .12, .12, .03])
    while pile:
        a, b = pile.pop()
        if b - a < 3: continue
        u = np.linspace(0, 1, b - a + 1)[1:-1, None]; d = np.abs((q[a + 1:b] - q[a] * (1 - u) - q[b] * u) / E).max(1); j = a + 1 + int(d.argmax()) if d.max() > 1 else (a + b) // 2 if (b - a) * PAS > 7 else None
        if j: K.add(j); pile += [(a, j), (j, b)]
    q = q[sorted(K)]; q[:, 5:8] = unite(q[:, 5:8])
    if q[:, 4].max() < 1.03: return [round(float(v), 2) for v in q[:, :4].ravel()]
    o = {'axe': [round(float(v), 2) for v in q[:, :4].ravel()], 'plat': [round(float(v), 3) for v in q[:, 4:8].ravel()]}
    return {**o, 'creux': [round(float(v), 3) for v in q[:, 8]]} if np.abs(q[:, 8]).max() > .002 else o

def chaines(N, Q, fixe):
    """tubes qui se suivent : à chaque raccord bout à bout, le plus gros continue dans la branche la plus grosse et la plus droite. -> [[(tube, sens), …], …]"""
    X = np.array([q[e, :3] for q in Q for e in (0, -1)]); A = cKDTree(X); suite = {}
    sort = lambda k: unite(Q[k // 2][(0 if k % 2 == 0 else -1), :3] - Q[k // 2][min(8, len(Q[k // 2]) - 1) if k % 2 == 0 else -min(9, len(Q[k // 2])), :3]); ray = lambda k: np.median(Q[k // 2][:16, 3] if k % 2 == 0 else Q[k // 2][-16:, 3])
    vu = set()
    for k in range(len(X)):
        if k in vu: continue
        g = [j for j in A.query_ball_point(X[k], .4) if not fixe[j // 2] and N[j // 2][-2:] == N[k // 2][-2:]]; vu.update(g); g = sorted(g, key=lambda j: -ray(j))
        if len(g) < 2: continue
        a = g[0]; L = [(ray(j) / ray(a) - 1.2 * sort(a) @ sort(j), j) for j in g[1:] if j // 2 != a // 2 and sort(a) @ sort(j) < -.3]
        if L: b = max(L)[1]; suite[a] = b; suite[b] = a
    out, pris = [], set()
    for d in [k for k in range(len(X)) if k not in suite] + list(range(len(X))):
        if d // 2 in pris: continue
        c = []; k = d
        while k is not None and k // 2 not in pris: pris.add(k // 2); c.append((k // 2, 1 if k % 2 == 0 else -1)); k = suite.get(k ^ 1)
        out.append(c)
    return out

def virage(q):
    """plus grand changement de direction (degrés) entre deux morceaux de 3 mm"""
    if len(q) < 14: return 0
    d = unite(q[6:, :3] - q[:-6, :3]); return np.degrees(np.arccos((d[6:] * d[:-6]).sum(1).clip(-1, 1))).max()

def adoucir(q, mobile):
    s = abscisse(q); L = s[-1]; r0 = q[:, 3].copy()
    if L < 6: return q
    e = min(LISSE, L / 10) / PAS; N = doux(q[:, :3], e); d = N - q[:, :3]; n = np.linalg.norm(d, axis=1); lim = min(ECART, 1.6 * np.median(q[:, 3]) + .3); d *= (lim * np.tanh(n / lim) / np.maximum(n, 1e-9))[:, None]
    m = doux(mobile.astype(float), 4 / PAS, False)[:, None]; q = q.copy(); q[:, :3] += d * np.minimum(m, mobile[:, None]) if m.min() < .99 else d
    r = q[:, 3]; b = min(FONDU, L / 8) / PAS; q[:, 3] = np.exp(doux(np.log(np.maximum(r, .05)), b, False)); m = np.minimum(s, L - s) < 25; q[m, 3] = np.minimum(q[m, 3], 1.15 * r0[m]); return q  # un bout effilé le reste

def vaisseaux(G, couche=None):
    """points d'axe : x, y, z, rayon, direction"""
    X = []
    for i in G.vaisseaux(couche):
        k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k] * 1e3
        for t in T:
            if not t: continue
            A = V[t['R']]; P = np.c_[A.mean(1), rayon_anneau(A)]; s = abscisse(P)
            if s[-1] < 5: continue
            u = np.linspace(0, s[-1], int(s[-1] / PAS) + 2); P = np.stack([np.interp(u, s, P[:, a]) for a in range(4)], 1); X.append(np.c_[P, unite(np.gradient(P[:, :3], axis=0))])
    return np.vstack(X)

def zones(c):
    """sans les contacts de moins de 8 mm : un nerf qui croise une artère ou la frôle reste rond"""
    b = np.flatnonzero(np.diff(np.r_[0, c > .1, 0])); c = c.copy()
    for i, j in zip(b[::2], b[1::2]):
        if (j - i) * PAS < 8: c[i:j] = 0
    return np.where(c > .1, c, 0)

def contre(q, A, K, libre):
    """le nerf q se couche sur l'artère la plus proche ; libre : points encore ronds et déplaçables"""
    for tour in range(3):
        P, r = q[:, :3], q[:, 3]; d, j = K.query(P, 12); g = d - A[j, 3]; b = g.argmin(1); I = np.arange(len(P)); j = j[I, b]; d = d[I, b]; ra = A[j, 3]; T = unite(np.gradient(P, axis=0)); u = A[j, :3] - P; u = unite(u - T * (u * T).sum(1)[:, None])
        k0 = q[:, 4] if tour else np.ones(len(P)); vide = d - ra - r / k0; c = np.clip(1 - (vide - .4) / 1., 0, 1) * libre * (ra > .7 * r) * (vide > -1.2 * r); long = np.abs((T * A[j, 4:7]).sum(1)); c = zones(c * np.clip((long - .6) / .25, 0, 1)); c = doux(c, 2.5 / PAS, False)
        if c.max() < .05: return q
        k = 1 + APLATI * c; W = np.cross(T, u); s = np.sign((W[1:] * W[:-1]).sum(1)); W = doux(W * np.r_[1, np.cumprod(np.where(s == 0, 1, s))][:, None], 2 / PAS, False); W = unite(W - T * (W * T).sum(1)[:, None]); h = np.cross(T, W)
        pousse = np.clip(d - ra - JEU - r / k, -1, .6) * c; pousse = doux(u * pousse[:, None], 3 / PAS, False); q = q.copy(); q[:, :3] = P + pousse; creux = c * long / (2 * np.maximum(d, .5)) * np.sign((h * u).sum(1))
        m = c > .02; q[:, 4] = np.where(m, k, q[:, 4]); q[:, 5:8] = np.where(m[:, None] | (q[:, 4:5] < 1.01), W, q[:, 5:8]); q[:, 8] = np.where(m, doux(creux, 1 / PAS, False), q[:, 8])
    return q

class Voisins:
    """ce qu'un nerf ne doit pas traverser : vaisseaux (par classe de calibre : un gros tronc tout proche ne cache pas une petite artère), os et muscles"""
    def __init__(s, G):
        A = vaisseaux(G); s.G = G; s.V = [(a, cKDTree(a[:, :3])) for lo, hi in ((0, .7), (.7, 1.6), (1.6, 3.5), (3.5, 99)) for a in [A[(A[:, 3] >= lo) & (A[:, 3] < hi)]] if len(a)]
        s.S = [i for i, m in G.m.items() if m[0]['sys'] in ('skeletal', 'muscular') and i in G.boite and i != 'Diaphragm']; s.B = np.array([np.r_[G.boite[i]] * 1e3 for i in s.S])
    def pousser(s, q, q0):
        """écarte la ligne q des vaisseaux, du côté où elle était (q0) ; dans un os ou un muscle, elle ne va pas plus loin qu'avant. Les bouts restent"""
        a = abscisse(q); bord = np.clip(np.minimum(a, a[-1] - a) / 3, 0, 1); depart = q[:, :3].copy(); q = q.copy()
        for tour in range(6):
            P = q[:, :3]; T = unite(np.gradient(P, axis=0)); D = np.zeros_like(P); H = np.cross(T, q[:, 5:8])
            for A, K in s.V:
                d, j = K.query(P); m = d < A[j, 3] + 2 * q[:, 3]
                if not m.any(): continue
                e = P - A[j, :3]; e0 = q0[:, :3] - A[j, :3]; e, e0 = [x - A[j, 4:7] * (x * A[j, 4:7]).sum(1)[:, None] for x in (e, e0)]; n = np.linalg.norm(e, axis=1); u = np.where(((e * e0).sum(1) > 0)[:, None] & (n > .15)[:, None], unite(e), unite(e0))
                k, r = q[:, 4], q[:, 3]; r = np.where(k > 1.03, r * np.hypot(k * (u * q[:, 5:8]).sum(1), (u * H).sum(1) / k), r); f = A[j, 3] + r + .04 - (e * u).sum(1); D += u * (np.clip(f, 0, 1.2) * m)[:, None]
            lo, hi = P.min(0), P.max(0)
            for i in np.where(~((s.B[:, :3] > hi) | (s.B[:, 3:] < lo)).any(1))[0]:
                m = ((P > s.B[i, :3]) & (P < s.B[i, 3:])).all(1)
                if not m.any(): continue
                C = s.G.champ(s.S[i]); d = C(P[m] / 1e3) * 1e3
                if d.min() > .4: continue
                b = .35 if s.G.m[s.S[i]][0]['sys'] == 'skeletal' else -.7; f = np.minimum(C(q0[m, :3] / 1e3) * 1e3, b) - d; f = np.clip(f, 0, 1) * (f > .02); D[m] += C.grad(P[m] / 1e3) * f[:, None]
            n = np.linalg.norm(D, axis=1)
            if n.max() < .03: break
            E = doux(D, 3 / PAS, False); E *= np.minimum(1.6, n.max() / max(np.linalg.norm(E, axis=1).max(), 1e-6)); q[:, :3] += E * bord[:, None]
        x = doux(q[:, :3] - depart, min(3., a[-1] / 12) / PAS, False) * bord[:, None]
        for f in (1, .75, .5, .25, 0):  # plutôt frôler une petite artère que faire un crochet
            q[:, :3] = depart + f * x
            if virage(q) < max(20, virage(q0) + 6): break
        return q

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8')); G = GeoV(sys.argv[1]); base = lambda n: n[:-2] if n[-2:] in ('.l', '.r') else n
    N, Q, T0 = [], [], []
    for n, T in J.items():
        q99 = np.percentile(np.concatenate([serrer(ouvrir(t))[:, 3] for t in T]), 80); m = min(1, CALIBRES.get(base(n), 99) / q99)
        for t in T: q = serrer(ouvrir(t)); q[:, 3] = np.maximum(q[:, 3] * m, np.minimum(q[:, 3], .2)); N.append(n); Q.append(q); T0.append(t)
    fixe = [bool(FIXES.search(base(n))) for n in N]; plat = [q[:, 4] > 1.05 for q in Q]; Q0 = [q.copy() for q in Q]
    # 1. chaînes adoucies
    for C in chaines(N, Q, fixe):
        if fixe[C[0][0]]: continue
        L = [Q[i][::s] for i, s in C]; b = np.cumsum([0] + [len(x) for x in L]); q = np.vstack(L); r0 = q[:, 3].copy(); mob = ~np.concatenate([plat[i][::s] for i, s in C]); q = adoucir(q, mob); g = np.concatenate([np.full(len(x), base(N[i]) in GROS) for (i, _), x in zip(C, L)])
        l = abscisse(q); loin = np.minimum(l, l[-1] - l); loin = np.minimum(loin, np.abs(l[:, None] - l[~g][None, ::4]).min(1)) if not g.all() else loin  # distance au premier nerf qui s'affine
        q[:, 3] = np.where(g & (loin > 25), np.maximum(q[:, 3], .97 * r0), q[:, 3])
        for (i, s), a, z in zip(C, b[:-1], b[1:]): Q[i] = q[a:z][::s].copy()
        for k in range(1, len(C)):  # même point, même rayon des deux côtés du raccord
            (i, s), (j, t) = C[k - 1], C[k]; e, h = (-1 if s == 1 else 0), (0 if t == 1 else -1); p = (Q[i][e, :4] + Q[j][h, :4]) / 2; Q[i][e, :4] = p; Q[j][h, :4] = p
    # 2. les branches suivent le tronc où elles naissent, jamais plus grosses que lui
    Z = np.vstack([np.c_[q, np.full(len(q), i), np.arange(len(q))] for i, q in enumerate(Q0)]); KZ = cKDTree(Z[:, :3]); neuf = np.vstack(Q); nés = []
    for i, q in enumerate(Q):
        if fixe[i]: continue
        for e in (0, -1):
            v = [a for a in KZ.query_ball_point(Q0[i][e, :3], 2.6) if Z[a, 9] != i and N[int(Z[a, 9])][-2:] == N[i][-2:]]
            if not v: continue
            a = min(v, key=lambda a: np.linalg.norm(Z[a, :3] - Q0[i][e, :3]) - Z[a, 3]); s = abscisse(q); s = s if e == 0 else s[-1] - s; rt = neuf[a, 3]
            if np.linalg.norm(Z[a, :3] - Q0[i][e, :3]) > Z[a, 3] + .4 or fixe[int(Z[a, 9])]: continue
            if Q0[i][e, 3] > Z[a, 3] * 1.02:  # aussi gros que son tronc : attaché quand même s'il arrive sur son flanc
                if 12 < Z[a, 10] < len(Q[int(Z[a, 9])]) - 13: nés.append((i, e, int(Z[a, 9]), int(Z[a, 10])))
                continue
            nés.append((i, e, int(Z[a, 9]), int(Z[a, 10])))
            q[:, :3] += ((neuf[a, :3] - Z[a, :3]) - (q[e, :3] - Q0[i][e, :3])) * (np.exp(-(s / 7) ** 2) * ~plat[i])[:, None]; q[:, 3] = np.minimum(q[:, 3], .92 * rt + s * .05)
    # 3. aplatis contre les artères ; puis chaque branche revient sur l'axe du tronc, qui a pu bouger
    Q1 = [q.copy() for q in Q]
    A = vaisseaux(G, 'arteries'); K = cKDTree(A[:, :3]); O = Voisins(G); n = 0; raccro = []
    for i, q in enumerate(Q):
        if fixe[i] and POUSSES.search(N[i]) and len(q) > 24: Q[i] = O.pousser(q, Q0[i])
        if fixe[i] or len(q) < 12: continue
        g = base(N[i]) in GROS; q = q if g else O.pousser(q, Q0[i]); x = contre(q, A, K, doux((~plat[i]).astype(float), 3 / PAS, False) * ~plat[i]); n += np.abs(x[:, 4] - q[:, 4]).max() > .1; x = x if virage(x) < max(20, virage(q) + 6) else q; Q[i] = x if g else O.pousser(x, Q0[i])
    for C in chaines(N, Q1, fixe):  # deux tubes bout à bout le restent
        for (i, s), (j, t) in zip(C[:-1], C[1:]):
            e, h = (-1 if s == 1 else 0), (0 if t == 1 else -1); p = (Q[i][e, :3] + Q[j][h, :3]) / 2
            for a, b in ((i, e), (j, h)): l = abscisse(Q[a]); l = l if b == 0 else l[-1] - l; Q[a][:, :3] += (p - Q[a][b, :3]) * np.exp(-(l / 6) ** 2)[:, None]
    for _ in range(2):  # deux fois : une branche peut elle-même porter une branche
        for i, e, j, k in nés: q = Q[i]; s = abscisse(q); s = s if e == 0 else s[-1] - s; q[:, :3] += ((Q[j][k, :3] - Q1[j][k, :3]) - (q[e, :3] - Q1[i][e, :3])) * np.exp(-(s / 6) ** 2)[:, None]
    for i, q in enumerate(Q):  # un bout qui était dans un autre nerf y est toujours : nerfs et branches ont maigri
        if fixe[i]: continue
        for e in (0, -1):
            v = [(np.linalg.norm(Z[a, :3] - Q0[i][e, :3]) - Z[a, 3], int(Z[a, 9]), int(Z[a, 10])) for a in KZ.query_ball_point(Q0[i][e, :3], 2.6) if Z[a, 9] != i and N[int(Z[a, 9])][-2:] == N[i][-2:]]
            v = [x for x in v if x[0] < -.1 and 6 < x[2] < len(Q[x[1]]) - 7]
            if not v: continue
            D = [(np.linalg.norm(Q[j][max(k - 8, 0):k + 9, :3] - q[e, :3], axis=1) - Q[j][max(k - 8, 0):k + 9, 3], j, max(k - 8, 0)) for _, j, k in v]
            if min(d.min() for d, _, _ in D) < -.15: continue
            _, j, k = min(v); T = Q[j][max(k - 8, 0):k + 9]; m = T[np.linalg.norm(T[:, :3] - q[e, :3], axis=1).argmin()]; l = abscisse(q); l = l if e == 0 else l[-1] - l; q[:, :3] += (m[:3] - q[e, :3]) * np.exp(-(l / 6) ** 2)[:, None]; raccro.append(N[i])
    for i in range(len(Q)):
        if N[i][:-2] == 'Sciatic nerve' and Q[i][:, 1].min() < 545: Q[i] = division(Q[i])
    print(len(raccro), 'bouts raccrochés'); print(n, 'tubes aplatis contre une artère'); neuf = {}
    for i, q in enumerate(Q): neuf.setdefault(N[i], []).append(T0[i] if fixe[i] and N[i][:-2] not in CALIBRES and np.abs(q[:, :3] - Q0[i][:, :3]).max() < .1 else fermer(q))
    sauver(neuf, sys.argv[2] if len(sys.argv) > 2 else f); d = [np.linalg.norm(a[:, :3] - b[:, :3], axis=1).max() for a, b in zip(Q, Q0)]
    for k in np.argsort(d)[::-1][:14]: print('  %-60s %.1f mm' % (N[k], d[k]))
