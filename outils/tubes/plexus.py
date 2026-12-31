"""Pose le plexus brachial sur l'artère axillaire : faisceaux, « M », branches terminales, affinés et aplatis contre elle.

    python outils/tubes/plexus.py DOSSIER [SORTIE] [--troncs]     DOSSIER : géométrie affichée, artère déjà posée (outils/vaisseaux/aligner.py)
    --troncs : racines, troncs, divisions et faisceaux seulement ; les branches ne bougent pas du tout

Passe sur data/tubes.json après retouches.py et coucher.py, juste avant affiner.py ; relancé sur son résultat, il ne bouge plus que de 1 mm au plus, près des raccords.
Un nerf au contact se décrit autour de l'artère : [y de l'axe de l'artère, angle, demi-largeur, demi-épaisseur, écart], l'angle étant 0 devant, 90 en
dehors et au-dessus, -90 en dedans et au-dessous, 180 derrière. C'est un ruban posé à plat, courbé comme l'artère (`creux`). Écart : vide entre les
deux surfaces. À une fourche, chaque branche commence dans le ruban du tronc, à sa place dans la largeur (1 mm de côté = 17°), pendant que le tronc
s'efface dessous : ni marche ni bout rond. Les autres points s'écrivent en clair, [x, y, z, rayon], x > 0 des deux côtés. Millimètres."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vaisseaux'))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
import numpy as np
from commun import GeoV, ROOT, cKDTree, rayon_anneau
from aligner import lignes, reparti, tangente, abscisse, troncs as arteres
from retouches import lire, ecrire, descend, long, sauver
from scipy.interpolate import CubicHermiteSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d

JEU = .15  # vide au contact
E = .77  # troncs, divisions et racines : échelle de leur calibre et de leurs décalages
B = ' of brachial plexus'

# calibre : rayon au plus (mm) selon la hauteur y ; un nerf déjà plus fin garde le sien
CALIBRES = {'Roots' + B: ([1500, 1400], [1.12, 1.12]), 'Superior trunk' + B: ([1500, 1400], [1.35, 1.35]), 'Middle trunk' + B: ([1500, 1400], [1.27, 1.27]), 'Inferior trunk' + B: ([1500, 1400], [1.38, 1.38]),
  **{f'{a} division of {t} trunk{B}': ([1500, 1300], [.88, .88]) for a in ('Anterior', 'Posterior') for t in ('superior', 'middle', 'inferior')},
  'Median nerve': ([1400, 1100, 950], [1.15, 1.15, 1.1]), 'Ulnar nerve': ([1400, 1100, 875], [.97, .97, .92]), 'Radial nerve': ([1400, 1200, 1100], [1.13, 1.1, 1.02]),
  'Musculocutaneous nerve': ([1400, 1300, 1180, 1096], [.82, .75, .65, .55]), 'Axillary nerve': ([1400, 1340], [.8, .75])}
# collatérales des plexus et branches cutanées : rayon au plus, partout. Nettement plus fines que les nerfs du bras, pour que ceux-ci se lisent d'abord
COLLATERALES = {'Inferior subscapular nerve': .36, 'Superior subscapular nerve': .36, 'Thoracodorsal nerve': .38, 'Lateral pectoral nerve': .34, 'Medial pectoral nerve': .32, 'Long thoracic nerve': .4,
  'Dorsal scapular nerve': .34, 'Subclavian nerve': .28, 'Suprascapular nerve': .55, 'Muscular branches of axillary nerve': .5, 'Superior lateral brachial cutaneous nerve': .36,
  'Medial antebrachial cutaneous nerve': .48, 'Anterior branch of medial antebrachial cutaneous nerve': .42, 'Posterior branch of medial antebrachial cutaneous nerve': .4, 'Lateral antebrachial cutaneous nerve': .5, 'Posterior antebrachial cutaneous nerve': .4,
  'Supraclavicular nerves': .42, 'Transverse cervical nerve': .45, 'Great auricular nerve': .55, 'Lesser occipital nerve': .5, 'Phrenic nerve': .62,
  'Iliohypogastric nerve': .52, 'Ilio-inguinal nerve': .4, 'Genitofemoral nerve': .42, 'Genital branch of genitofemoral nerve': .38, 'Femoral branch of genitofemoral nerve': .38, 'Lateral femoral cutaneous nerve': .7,
  'Superior gluteal nerve': .85, 'Inferior gluteal nerve': .85, 'Posterior femoral cutaneous nerve': .8, 'Inferior clunial nerves': .48, 'Pudendal nerve': .95, 'Nerve to piriformis muscle': .4, 'Nerve to quadratus femoris muscle': .4}

# faisceaux : tracés entiers
FAISCEAUX = {
  'Lateral cord' + B: [[1400, 130, .35, .35, 1.4], [1396, 106, 1.5, .72, .4], [1392, 90, 1.7, .72, 0], [1388, 83, 1.6, .7, 0], [1385, 78, .95, .6, 0], [1382, 74, .3, .3, 0]],
  'Medial cord' + B: [[1400, 182, .35, .35, .1], [1397, 210, 1.35, .72, 0], [1393.5, 244, 1.7, .72, 0], [1390, 262, 1.7, .72, 0], [1386, 268, 1.6, .7, 0], [1383, 271, .95, .6, 0], [1380, 273, .3, .3, 0]],
  'Posterior cord' + B: [[1399, 164, .35, .35, 1.4], [1395, 168, 1.6, .74, 0], [1390, 174, 1.75, .74, 0], [1386, 179, 1.6, .72, 0], [1383, 181, .95, .6, 0], [1380, 181, .3, .3, 0]],
}
# branches : [début redessiné], puis la hauteur y sous laquelle le nerf garde son tracé, atteinte en douceur
BRANCHES = {
  # quitte le faisceau latéral bien au-dessus du M
  'Musculocutaneous nerve': ([[1394.5, 109, .4, .4, 0], [1391.5, 103, .8, .64, 0], [1388, 97, .88, .68, 0], [1385, 94, .88, .7, .5], [1380.5, 92, .85, .74, 1.6], [1375, 92, .82, .78, 2.9], [1369, 92, .8, .8, 4.2]], 1351),
  # racine latérale, pointe du M devant l'artère, puis bord antéro-latéral de l'artère
  'Median nerve': ([[1393, 78, .4, .4, 0], [1390, 74, .8, .64, 0], [1386, 67, .98, .68, 0], [1382, 56, 1, .68, 0], [1378, 44, 1, .68, 0], [1374, 34, 1.08, .69, 0], [1370, 25, 1.35, .71, 0], [1366, 18, 1.62, .74, 0], [1361, 16, 1.72, .76, 0], [1345, 24, 1.72, .76, 0], [1330, 28, 1.7, .76, 0], [1315, 28, 1.65, .78, 0], [1300, 24, 1.55, .82, 0]], 1282),
  # quitte le faisceau médial, reste contre le bord médial de l'artère ; passe devant l'origine de l'artère subscapulaire (y 1362)
  'Ulnar nerve': ([[1390, 249, .4, .4, 0], [1387, 253, .8, .64, 0], [1383, 256, 1.1, .68, 0], [1379, 258, 1.3, .7, 0], [1374, 264, 1.35, .7, 0], [1368, 280, 1.35, .7, 0], [1362, 293, 1.35, .7, .25], [1356, 281, 1.35, .7, 0], [1350, 272, 1.35, .7, 0], [1342, 264, 1.35, .7, 0], [1332, 255, 1.35, .7, 0], [1325, 250, 1.35, .7, 0], [1310, 246, 1.3, .72, 0], [1296, 246, 1.2, .78, 0]], 1272),
  'Radial nerve': ([[1390, 183, .4, .4, 0], [1387, 185, .95, .66, 0], [1383, 183, 1.4, .74, 0], [1378, 181, 1.65, .77, 0], [1372, 180, 1.6, .8, .4], [1366, 180, 1.45, .88, 1.6]], 1346),
  'Axillary nerve': ([[1390.5, 160, .4, .4, 0], [1387.5, 161, .72, .62, 0], [1384.5, 157, .8, .7, 1], [1381, 151, .8, .8, 3.8]], 1376),
}
RACINE_MEDIALE = [[1389, 277, .4, .4, 0], [1386, 283, .85, .64, 0], [1382.5, 295, .98, .68, 0], [1379.5, 311, 1, .68, 0], [1376.5, 330, 1, .68, 0], [1373.5, 345, 1, .68, 0], [1370.5, 356, .98, .68, 0], [1367.5, 362, .9, .66, 0], [1364, 364, .7, .55, 0], [1361.5, 365, .3, .3, 0]]
# divisions : (faisceau, point de passage entre la fourche et l'axe du faisceau, place dans la largeur du faisceau, en degrés). Les antérieures du haut et du milieu passent au-dessus de la postérieure du bas
DIVISIONS = {'Anterior division of superior trunk' + B: ('Lateral cord' + B, [92, 1411.2, -13, .88], -14), 'Anterior division of middle trunk' + B: ('Lateral cord' + B, [92, 1409.6, -15.8, .88], 14),
  'Anterior division of inferior trunk' + B: ('Medial cord' + B, [92, 1406.6, -10, .88], 0), 'Posterior division of superior trunk' + B: ('Posterior cord' + B, [92, 1412, -18, .88], -16),
  'Posterior division of middle trunk' + B: ('Posterior cord' + B, [92, 1409.8, -19.2, .88], 2), 'Posterior division of inferior trunk' + B: ('Posterior cord' + B, [92, 1405.6, -13.4, .88], 18)}
# fourches : bout redessiné de chaque tronc, qui garde son tracé avant x
FOURCHES = {'superior': (72, [[78, 1421.2, -17.3], [83, 1418.9, -16.4], [86, 1417, -15.9]]), 'middle': (72, [[78, 1423.6, -22.4], [83, 1420.6, -21.5], [86, 1418.4, -20.9]]),
  'inferior': (77, [[81, 1418.6, -12.4], [84, 1416.4, -12.3], [87, 1413.6, -12.1]])}
# petites branches : (faisceau, y où elle naît, points de passage, hauteur sous laquelle elle garde son tracé). Le nerf cutané médial du bras n'y est pas : il ne bouge plus
PETITES = {
  'Superior subscapular nerve': ('Posterior cord' + B, 1393, [], (0, -31, 'z')),
  'Thoracodorsal nerve': ('Posterior cord' + B, 1389, [], (0, 1368, 'y')),
  'Inferior subscapular nerve': ('Posterior cord' + B, 1386, [], (0, -34, 'z')),
  'Medial antebrachial cutaneous nerve': ('Medial cord' + B, 1388, [[115.2, 1377.5, -7.6, .48], [118.8, 1371.5, -6.8, .48], [124, 1363, -8.6, .48], [128.8, 1354, -10.2, .48]], (0, 1342, 'y')),
}

def unite(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Artere:
    def __init__(s, G, c):
        P = lignes(G, c)[0]; k = (P[:, 0] > 60) & (P[:, 1] > 1230); s.P = P[k]; s.T = tangente(gaussian_filter1d(s.P, 20, axis=0, mode='nearest')); s.y = s.P[:, 1]
        z = np.array([0, 0, 1.]); s.A = unite(z - s.T * (s.T @ z)[:, None]); L = np.cross(s.T, s.A); s.L = L * np.sign(L[:, 0:1])  # devant ; en dehors et au-dessus
        X = []  # rayon de l'artère le long de son axe (calibrer.py le fait varier)
        for i in arteres(c): k, w, f, T, cc = G.tubes(i); A = G.m[i][1][k][max((t for t in T if t), key=lambda t: len(t['R']))['R']][4:-4] * 1e3; X.append(np.c_[A.mean(1) * [1 if c == 'l' else -1, 1, 1], rayon_anneau(A)])
        X = np.vstack(X); s.r = gaussian_filter1d(X[cKDTree(X[:, :3]).query(s.P)[1], 3], 20, mode='nearest')
    def point(s, y, th, h, e=0):
        """point de l'axe d'un nerf autour de l'artère, h : sa demi-épaisseur"""
        j = np.abs(s.y - y).argmin(); a = np.radians(th); u = s.A[j] * np.cos(a) + s.L[j] * np.sin(a); return s.P[j] + u * (s.r[j] + JEU + e + h)

def contact(A, L, pas=2):
    """points écrits autour de l'artère -> (x, y, z, r, k) tous les `pas` mm ; demi-largeur r x k, demi-épaisseur r / k"""
    Q = np.array(L, float); y = np.linspace(Q[0, 0], Q[-1, 0], int(2 * abs(Q[-1, 0] - Q[0, 0])) + 1); q = PchipInterpolator(-Q[:, 0], Q)(-y)
    P = np.array([[*A.point(a[0], a[1], a[3], a[4]), np.sqrt(a[2] * a[3]), np.sqrt(a[2] / a[3])] for a in q]); P[:, :3] = gaussian_filter1d(P[:, :3], 1.5, axis=0, mode='nearest')
    s = abscisse(P[:, :3]); n = max(3, int(round(s[-1] / pas))); return PchipInterpolator(s, P)(np.linspace(0, s[-1], n + 1))

def joindre(haut, bas, vide=0):
    """raccord doux entre deux tronçons (x, y, z, r) dont les bouts se font face"""
    a, b = haut[-1], bas[0]; d = np.linalg.norm(b[:3] - a[:3]); ta, tb = unite(a[:3] - haut[-min(3, len(haut))][:3]), unite(bas[min(2, len(bas) - 1)][:3] - b[:3]); u = np.linspace(0, 1, max(3, int(d / 3)) + 1)[1:-1, None]
    h = (2 * u ** 3 - 3 * u ** 2 + 1) * a[:3] + (u ** 3 - 2 * u ** 2 + u) * d * ta + (3 * u ** 2 - 2 * u ** 3) * b[:3] + (u ** 3 - u ** 2) * d * tb; return np.vstack([haut, np.c_[h, a[3:] + (b[3:] - a[3:]) * u], bas])

def adoucir(q, L=14, s=2.5):
    """ôte les angles des L premiers millimètres, sans bouger le départ"""
    a = abscisse(q[:, :3]); u = np.arange(0, L + 4 * s); x = PchipInterpolator(a, q)(u); e = np.vstack([2 * x[0] - x[:0:-1], x]); y = gaussian_filter1d(e, s, axis=0, mode='nearest')[len(x) - 1:]
    w = np.clip((L - u) / 4, 0, 1)[:, None]; return np.vstack([(y * w + x * (1 - w))[:int(L) + 1:2], q[a > L + 1]])

def fil(p, d, b, pas=3):
    """courbe douce qui quitte le tronc en p[0] dans la direction d, passe par p et rejoint le tracé b"""
    m = min(len(b), 4); Z = np.vstack([p, b[:m]]); s = abscisse(Z[:, :3]); D = np.gradient(Z, s, axis=0); D[0, :3] = unite(d * .6 + unite(Z[1, :3] - Z[0, :3]) * .4); D[:, :3] = unite(D[:, :3])
    x = np.linspace(0, s[len(p)], max(3, int(s[len(p)] / pas)) + 1); return naissance(np.vstack([CubicHermiteSpline(s, Z, D)(x), b[1:]]))

def naissance(q):
    """fine au départ, au cœur du tronc : son bout ne ressort pas"""
    q = q.copy(); q[:, 3] = np.minimum(q[:, 3], np.interp(abscisse(q[:, :3]), [0, 5], [.25, max(q[:6, 3].max(), .25)])); return q

def poser(A, q, g):
    """ruban : large et courbé contre l'artère là où il la touche, rond ailleurs. k inconnu (nan) : déduit de la distance à l'artère"""
    d, j = cKDTree(A.P).query(q[:, :3]); T = tangente(q[:, :3]); u = unite(A.P[j] - q[:, :3]); u = unite(u - T * (u * T).sum(1)[:, None]); W = np.cross(T, u); k = q[:, 4]; n = np.isnan(k)
    e = d - A.r[j] - q[:, 3] / np.where(n, 1.3, k); c = np.clip(1 - (e - .3) / 2.5, 0, 1) * (q[:, 1] > 1285); k = np.where(n, 1 + .4 * c, k); k[n] = gaussian_filter1d(k, 1.5, mode='nearest')[n]; c = gaussian_filter1d(c / (2 * d), 1, mode='nearest')
    m = [g, 1, 1]; return {'axe': [round(float(v), 2) for p in q for v in (*(p[:3] * m), p[3])], 'plat': [round(float(v), 3) for a, w in zip(k, W) for v in (a, *(w * m))], 'creux': [round(float(v) * -g, 3) for v in c]}

def nu(q): return np.c_[q, np.full(len(q), np.nan)]

def caler(t, Y, R):
    """calibre au plus R(Y), sans toucher au reste du tube"""
    a = np.array(t['axe'] if isinstance(t, dict) else t, float).reshape(-1, 4); a[:, 3] = np.minimum(a[:, 3], np.interp(-a[:, 1], -np.array(Y, float), R)); v = [round(float(x), 2) for x in a.ravel()]; return {**t, 'axe': v} if isinstance(t, dict) else v

def cote(w, p, t):
    """côté de l'axe (point p, direction t) par lequel arrive un nerf qui vient de w"""
    e = np.asarray(w)[:3] - p[:3]; return unite(e - t * (e @ t))

def racines(J, c, g):
    """les racines se fondent dans leur tronc au lieu de finir en bout rond à son début : côte à côte d'abord, puis dans son axe, pendant qu'il grossit"""
    R = [lire(t, g) for t in J['Roots' + B + '.' + c]]; R = [q if q[0, 0] < q[-1, 0] else q[::-1] for q in R]
    for n in FOURCHES:
        k = f'{n.capitalize()} trunk{B}'; r = CALIBRES[k][1][0]; k += '.' + c; T = lire(J[k][0], g); T = T[np.argsort(T[:, 0])]; s = abscisse(T[:, :3]); A = PchipInterpolator(s, T); d = unite(A(4)[:3] - T[0, :3])
        L = [i for i, q in enumerate(R) if np.linalg.norm(A(np.linspace(0, 18, 37))[:, :3] - q[-1, :3], axis=1).min() < 2]; u = np.array([5, 7.5, 10, 13, 16.])
        for i in L:
            q = R[i]; v = q[:, :3] - T[0, :3]; q = q[(np.linalg.norm(v, axis=1) > 6) & (v @ d < 0)]; b = A(u); b[:, :3] += cote(q[-1], T[0], d) * (np.array([1, .85, .6, .35, .15]) * E * (len(L) > 1))[:, None]; b[:, 3] = np.array([1.45, 1.42, 1.35, 1.2, .9]) * E; R[i] = joindre(q, b)
        x = np.r_[np.arange(0, 18, 2), s[s > 18.5]]; T = A(x); T[:, 3] = np.interp(x, [0, 3, 12, 18], [.3, .55, r - .15, r]) if len(L) > 1 else np.interp(x, [0, 10], [.65, r]); J[k] = [ecrire(T, g)]
    J['Roots' + B + '.' + c] = [ecrire(q, g) for q in R]

def fourches(J, A0, c, g):
    """chaque tronc s'élargit en ses deux divisions, qui courent d'abord côte à côte dans son bout : ni marche ni bout rond"""
    for n, (x, P) in FOURCHES.items():
        k = f'{n.capitalize()} trunk{B}'; r = CALIBRES[k][1][0]; k += '.' + c; T = lire(J[k][0], g); T = T[np.argsort(T[:, 0])]; T = np.vstack([T[T[:, 0] < x], [[*p, r] for p in P]]); s = abscisse(T[:, :3]); L = s[-1]
        A = PchipInterpolator(s, T); D = [(a, f'{a} division of {n} trunk{B}', *DIVISIONS[f'{a} division of {n} trunk{B}']) for a in ('Anterior', 'Posterior')]
        t = unite(T[-1, :3] - T[-2, :3]); e = np.subtract(D[0][3], D[1][3])[:3]; e = unite(e - t * (e @ t))  # sens où elles s'écartent
        for (a0, i, f, w, th), sg in zip(D, (1, -1)):
            u = np.linspace(L - 9, L, 5); a = A(u); a[:, :3] += e * sg * np.interp(u, [L - 9, L - 2, L], [.3, .85, 1.05])[:, None] * E; a[:, 3] = .88; a = np.c_[a, np.ones(5)]
            v = 1.25 if not th else .6 if f[0] == 'P' else .82; m = contact(A0, [[y, t + th * p, v if h > .5 else h, h, o] for (y, t, _, _, o), p, h in zip(FAISCEAUX[f][:3], (.9, 1, .8), (.68, .64, .4))])  # dans sa part du ruban du faisceau, puis il s'y perd
            Z = np.vstack([a, [*w, 1], m]); s2 = abscisse(Z[:, :3]); J[i + '.' + c] = [poser(A0, np.vstack([a, CubicHermiteSpline(s2, Z, pente(s2, Z))(np.linspace(s2[4], s2[6], 9))[1:-1], m]), g)]
        T = np.vstack([T[s < L - 11], A(np.linspace(L - 10, L, 5))]); s = abscisse(T[:, :3]); T[:, 3] = np.interp(s, [s[-1] - 8, s[-1]], [r, .55]); J[k] = [ecrire(T, g)]

def pente(s, Z): D = np.gradient(Z, s, axis=0); D[:, :3] = unite(D[:, :3]); return D

def plexus(J, G, c, troncs=False):
    g = 1 if c == 'l' else -1; A = Artere(G, c); F = {}
    for n, (Y, R) in CALIBRES.items():
        if troncs and B not in n: continue
        J[n + '.' + c] = [caler(t, Y, R) for t in J[n + '.' + c]]
    for n, r in ({} if troncs else COLLATERALES).items(): J[n + '.' + c] = [caler(t, [1700, 0], [r, r]) for t in J[n + '.' + c]]
    for n, L in FAISCEAUX.items(): F[n] = contact(A, L); J[n + '.' + c] = [poser(A, F[n], g)]
    fourches(J, A, c, g); racines(J, c, g)
    if troncs: return J
    for n, (L, y) in BRANCHES.items():
        T = J[n + '.' + c]; k = max(range(len(T)), key=lambda k: long(T[k])); b = descend(lire(T[k], g)); T[k] = poser(A, joindre(contact(A, L), nu(b[b[:, 1] < y])), g)
        if n == 'Median nerve': J[n + '.' + c] = [T[k], poser(A, contact(A, RACINE_MEDIALE), g)]
    for n, (f, y, P, (_, v, ax)) in PETITES.items():
        T = J[n + '.' + c]; a = 'xyz'.index(ax); k = max(range(len(T)), key=lambda k: long(T[k])); b = descend(lire(T[k], g)); b = b[int(np.argmax(b[:, a] < v)):]; q = F[f]; s = np.abs(q[:, 1] - y).argmin(); r = min(b[0, 3], .7)
        p = np.vstack([[[*q[s, :3], r]]] + ([P] if P else [])); d = unite(q[min(s + 2, len(q) - 1), :3] - q[s, :3]); T[k] = ecrire(fil(p, d, b), g)
    n = 'Medial brachial cutaneous nerve.' + c; T = J[n]; k = max(range(len(T)), key=lambda k: long(T[k])); T[k] = ecrire(naissance(descend(lire(T[k], g))), g)  # son tracé ne bouge pas
    pectoraux(J, F, A, c, g); return J

def pectoraux(J, F, A, c, g):
    """le latéral naît du faisceau latéral, croise l'artère par devant et se continue sans angle dans son grand rameau ; le médial naît du faisceau médial et passe entre l'artère et la veine"""
    n = 'Lateral pectoral nerve.' + c; T = [lire(t, g) for t in J[n]]; r = COLLATERALES[n[:-2]]; q = F['Lateral cord' + B]; d = q[np.abs(q[:, 1] - 1399).argmin()]; pres = lambda t, p: min(np.linalg.norm(t[e, :3] - p) for e in (0, -1))
    k = min(range(len(T)), key=lambda k: pres(T[k], [35.9, 1299, 93])); b = descend(T[k]); b = b[b[:, 2] > 14]; L = [t for i, t in enumerate(T) if i != k and pres(t, d[:3]) > 6]  # le début est refait
    p = np.array([[*d[:3], r], [*A.point(1396, 62, r, .3), r], [*A.point(1392.5, 28, r, 1), r], [115.2, 1387.2, 5.4, r]]); m = fil(p, p[1, :3] - p[0, :3], b, 2); m = adoucir(m, 24); a = m[:, :3]
    for i, t in enumerate(L):  # le petit rameau latéral en part tangentiellement
        t = descend(t)
        if t[0, 1] > 1378 and t[-1, 0] > 130: o = t[t[:, 0] > 124]; j = np.abs(a[:, 1] - 1389.5).argmin(); L[i] = fil(np.array([[*a[j], r]]), unite(a[j + 1] - a[j]), o, 2)
    J[n] = [ecrire(t, g) for t in [m] + L]
    n = 'Medial pectoral nerve.' + c; T = J[n]; r = COLLATERALES[n[:-2]]; k = max(range(len(T)), key=lambda k: long(T[k])); b = lire(T[k], g); b = b if b[0, 2] < b[-1, 2] else b[::-1]; b = b[int(np.argmax(b[:, 2] > 17)):]; q = F['Medial cord' + B]; d = q[np.abs(q[:, 1] - 1388).argmin()]
    p = np.array([[*d[:3], r], [*A.point(1387.5, 300, r, .4), r], [*A.point(1387, 332, r, 1.6), r]]); T[k] = ecrire(adoucir(fil(p, p[1, :3] - p[0, :3], b, 1.5), 24), g)

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); troncs = '--troncs' in sys.argv; sys.argv = [a for a in sys.argv if a != '--troncs']; f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8')); G = GeoV(sys.argv[1]); avant = json.dumps(J)
    for c in 'lr': plexus(J, G, c, troncs)
    sauver(J, sys.argv[2] if len(sys.argv) > 2 else f); V = json.loads(avant)
    for n in J:
        if J[n] != V[n]: a, b = (np.vstack([lire(t, 1) for t in X[n]]) for X in (V, J)); print('  %-60s %5.1f mm' % (n, cKDTree(a[:, :3]).query(b[:, :3])[0].max()))
