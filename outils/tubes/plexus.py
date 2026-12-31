"""Pose le plexus brachial sur l'artère axillaire : faisceaux, « M », branches terminales, affinés et aplatis contre elle.

    python outils/tubes/plexus.py DOSSIER [SORTIE] [--troncs]     DOSSIER : géométrie affichée, artère déjà posée (outils/vaisseaux/aligner.py)
    --troncs : racines, troncs, divisions et faisceaux seulement ; les branches ne bougent pas du tout

Passe en tout dernier sur data/tubes.json, après retouches.py et coucher.py ; relancé sur son résultat, il ne bouge plus que de 1 mm au plus, près des raccords.
Un nerf au contact se décrit autour de l'artère : [y de l'axe de l'artère, angle, rayon, écart], l'angle étant 0 devant, 90 en dehors et
au-dessus, -90 en dedans et au-dessous, 180 derrière. Sa section est aplatie (PLAT), la largeur couchée sur l'artère. Écart : vide entre les deux
surfaces, None au contact. Les autres points s'écrivent en clair, [x, y, z, rayon], x > 0 des deux côtés. Millimètres."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vaisseaux'))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
import numpy as np
from commun import GeoV, ROOT, cKDTree
from aligner import lignes, reparti, tangente, abscisse
from retouches import lire, ecrire, descend, long, sauver
from scipy.interpolate import CubicHermiteSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d

JEU, RA = .15, 2.5  # vide au contact ; rayon de l'artère
PLAT = 1.35  # demi-largeur = rayon x PLAT, demi-épaisseur = rayon / PLAT
B = ' of brachial plexus'

# calibre : rayon au plus (mm) selon la hauteur y ; un nerf déjà plus fin garde le sien
CALIBRES = {'Roots' + B: ([1500, 1400], [1.45, 1.45]), 'Superior trunk' + B: ([1500, 1400], [1.75, 1.75]), 'Middle trunk' + B: ([1500, 1400], [1.65, 1.65]), 'Inferior trunk' + B: ([1500, 1400], [1.8, 1.8]),
  **{f'{a} division of {t} trunk{B}': ([1500, 1300], [1.15, 1.15]) for a in ('Anterior', 'Posterior') for t in ('superior', 'middle', 'inferior')},
  'Median nerve': ([1400, 1250, 1100, 950], [1.5, 1.5, 1.45, 1.35]), 'Ulnar nerve': ([1400, 1250, 1100, 875], [1.25, 1.25, 1.25, 1.15]), 'Radial nerve': ([1400, 1290, 1200, 1100], [1.55, 1.5, 1.4, 1.25]),
  'Musculocutaneous nerve': ([1400, 1300, 1180, 1096], [1.1, .95, .8, .72]), 'Axillary nerve': ([1400, 1340], [.95, .95]),
  'Inferior subscapular nerve': ([1400, 1200], [.6, .6]), 'Superior subscapular nerve': ([1400, 1200], [.6, .6]), 'Thoracodorsal nerve': ([1400, 1200], [.6, .6]), 'Lateral pectoral nerve': ([1410, 1200], [.55, .55]), 'Medial pectoral nerve': ([1410, 1200], [.5, .5])}

# faisceaux et racines : tracés entiers
FAISCEAUX = {
  'Lateral cord' + B: [[1403, 150, .8, 2.6], [1400, 130, 1.6, 1.4], [1396, 106, 1.75, .4], [1392, 90, 1.75, None], [1388, 78, 1.6, None], [1385, 70, 1.25, None]],
  'Medial cord' + B: [[1404, 170, .8, .5], [1400, 182, 1.5, .1], [1397, 210, 1.7, None], [1393.5, 244, 1.75, None], [1390, 264, 1.75, None], [1386, 270, 1.7, None], [1382.5, 270, 1.5, None], [1380, 270, 1.2, None]],
  'Posterior cord' + B: [[1403, 162, .8, 3.4], [1399, 164, 1.65, 1.4], [1395, 168, 1.8, None], [1390, 175, 1.8, None], [1386, 180, 1.7, None], [1383, 180, 1.4, None]],
}
# branches : [début redessiné], puis la hauteur y sous laquelle le nerf garde son tracé, atteinte en douceur
BRANCHES = {
  # quitte le faisceau latéral bien au-dessus du M
  'Musculocutaneous nerve': ([[1391.5, 92, .95, None], [1388.5, 90, 1.05, .3], [1385, 89, 1.1, 1.1], [1380.5, 90, 1.1, 1.9], [1375, 91, 1.1, 3], [1369, 92, 1.1, 4.2]], 1351),
  # racine latérale, pointe du M devant l'artère, puis bord antéro-latéral de l'artère
  'Median nerve': ([[1389.5, 82, .95, None], [1386, 72, 1.05, None], [1382, 58, 1.05, None], [1378, 43, 1.05, None], [1374, 30, 1.1, None], [1370, 20, 1.3, None], [1366, 16, 1.5, None], [1358, 18, 1.5, None], [1345, 24, 1.5, None], [1330, 28, 1.5, None], [1315, 28, 1.5, None], [1300, 24, 1.5, None]], 1282),
  # quitte le faisceau médial, reste contre le bord médial de l'artère ; passe devant l'origine de l'artère subscapulaire (y 1362)
  'Ulnar nerve': ([[1384, 268, 1.1, None], [1380, 268, 1.25, None], [1374, 268, 1.25, None], [1368, 281, 1.25, None], [1362, 293, 1.25, .25], [1356, 280, 1.25, None], [1350, 272, 1.25, None], [1342, 264, 1.25, None], [1332, 255, 1.25, None], [1325, 250, 1.25, None], [1310, 246, 1.25, None], [1296, 246, 1.25, None]], 1272),
  'Radial nerve': ([[1387, 180, 1.35, None], [1383, 180, 1.5, None], [1378, 180, 1.55, None], [1372, 180, 1.55, .4], [1366, 180, 1.55, 1.6]], 1346),
  'Axillary nerve': ([[1387.5, 176, .85, None], [1384.5, 168, .95, 1.2], [1381, 158, .95, 4]], 1376),
}
RACINE_MEDIALE = [[1385, 272, .9, None], [1382.5, 289, 1, None], [1379.5, 310, 1, None], [1376.5, 331, 1, None], [1373.5, 349, 1, None], [1370.5, 363, 1, None], [1367.5, 371, .95, None], [1365, 375, .8, None]]
# divisions : (faisceau, point de passage entre la fourche et l'axe du faisceau). Les antérieures du haut et du milieu passent au-dessus de la postérieure du bas
DIVISIONS = {'Anterior division of superior trunk' + B: ('Lateral cord' + B, [92, 1411.2, -13, 1.15]), 'Anterior division of middle trunk' + B: ('Lateral cord' + B, [92, 1409.6, -15.8, 1.15]),
  'Anterior division of inferior trunk' + B: ('Medial cord' + B, [92, 1406.6, -10, 1.15]), 'Posterior division of superior trunk' + B: ('Posterior cord' + B, [92, 1412, -18, 1.15]),
  'Posterior division of middle trunk' + B: ('Posterior cord' + B, [92, 1409.8, -19.2, 1.15]), 'Posterior division of inferior trunk' + B: ('Posterior cord' + B, [92, 1405.6, -13.4, 1.15])}
# fourches : bout redessiné de chaque tronc, qui garde son tracé avant x
FOURCHES = {'superior': (72, [[78, 1421.2, -17.3], [83, 1418.9, -16.4], [86, 1417, -15.9]]), 'middle': (72, [[78, 1423.6, -22.4], [83, 1420.6, -21.5], [86, 1418.4, -20.9]]),
  'inferior': (77, [[81, 1418.6, -12.4], [84, 1416.4, -12.3], [87, 1413.6, -12.1]])}
# petites branches : (faisceau, y où elle naît, points de passage, hauteur sous laquelle elle garde son tracé)
PETITES = {
  'Superior subscapular nerve': ('Posterior cord' + B, 1393, [], (0, -31, 'z')),
  'Thoracodorsal nerve': ('Posterior cord' + B, 1389, [], (0, 1368, 'y')),
  'Inferior subscapular nerve': ('Posterior cord' + B, 1386, [], (0, -34, 'z')),
  'Medial brachial cutaneous nerve': ('Medial cord' + B, 1389, [], (0, 1379, 'y')),
  'Medial antebrachial cutaneous nerve': ('Medial cord' + B, 1384, [[115.2, 1377.5, -7.6, .72], [118.8, 1371.5, -6.8, .72], [124, 1363, -8.6, .72], [128.8, 1354, -10.2, .72]], (0, 1342, 'y')),
}

def unite(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Artere:
    def __init__(s, G, c):
        P = lignes(G, c)[0]; k = (P[:, 0] > 60) & (P[:, 1] > 1230); s.P = P[k]; s.T = tangente(gaussian_filter1d(s.P, 20, axis=0, mode='nearest')); s.y = s.P[:, 1]
        z = np.array([0, 0, 1.]); s.A = unite(z - s.T * (s.T @ z)[:, None]); L = np.cross(s.T, s.A); s.L = L * np.sign(L[:, 0:1])  # devant ; en dehors et au-dessus
    def point(s, y, th, r, e, k=PLAT):
        """point de l'axe d'un nerf autour de l'artère, et direction vers elle"""
        j = np.abs(s.y - y).argmin(); a = np.radians(th); u = s.A[j] * np.cos(a) + s.L[j] * np.sin(a); return s.P[j] + u * (RA + (JEU if e is None else e + JEU) + r / k), u

def contact(A, L, pas=2):
    """points écrits autour de l'artère -> (x, y, z, r) tous les `pas` mm"""
    Q = np.array([[y, th, r, 0 if e is None else e] for y, th, r, e in L], float); y = np.linspace(Q[0, 0], Q[-1, 0], int(abs(Q[-1, 0] - Q[0, 0])) + 1); q = PchipInterpolator(-Q[:, 0], Q)(-y)
    P = np.array([[*A.point(a[0], a[1], a[2], a[3])[0], a[2]] for a in q]); s = abscisse(P[:, :3]); n = max(3, int(round(s[-1] / pas))); return PchipInterpolator(s, P)(np.linspace(0, s[-1], n + 1))

def joindre(haut, bas, vide=0):
    """raccord doux entre deux tronçons (x, y, z, r) dont les bouts se font face"""
    a, b = haut[-1], bas[0]; d = np.linalg.norm(b[:3] - a[:3]); ta, tb = unite(a[:3] - haut[-min(3, len(haut))][:3]), unite(bas[min(2, len(bas) - 1)][:3] - b[:3]); u = np.linspace(0, 1, max(3, int(d / 3)) + 1)[1:-1, None]
    h = (2 * u ** 3 - 3 * u ** 2 + 1) * a[:3] + (u ** 3 - 2 * u ** 2 + u) * d * ta + (3 * u ** 2 - 2 * u ** 3) * b[:3] + (u ** 3 - u ** 2) * d * tb; return np.vstack([haut, np.c_[h, a[3] + (b[3] - a[3]) * u], bas])

def fil(p, d, b, pas=3):
    """courbe douce qui quitte le tronc en p[0] dans la direction d, passe par p et rejoint le tracé b"""
    m = min(len(b), 4); Z = np.vstack([p, b[:m]]); s = abscisse(Z[:, :3]); D = np.gradient(Z, s, axis=0); D[0, :3] = unite(d * .6 + unite(Z[1, :3] - Z[0, :3]) * .4); D[:, :3] = unite(D[:, :3])
    x = np.linspace(0, s[len(p)], max(3, int(s[len(p)] / pas)) + 1); return np.vstack([CubicHermiteSpline(s, Z, D)(x), b[1:]])

def aplatir(A, q, k0=PLAT):
    """section aplatie là où le nerf touche l'artère, ronde ailleurs"""
    d, j = cKDTree(A.P).query(q[:, :3]); u = unite(A.P[j] - q[:, :3]); T = tangente(q[:, :3]); W = unite(np.cross(T, u)); e = d - RA - q[:, 3]
    f = gaussian_filter1d(1 + (k0 - 1) * np.clip(1 - (e - .3) / 2.5, 0, 1) * (q[:, 1] > 1285), .8, mode='nearest')
    for i in range(1, len(W)): W[i] *= 1 if W[i] @ W[i - 1] >= 0 else -1
    return f, W

def poser(q, f, W, g):
    n = [g, 1, 1]; return {'axe': [round(float(v), 2) for p in q for v in (*(p[:3] * n), p[3])], 'plat': [round(float(v), 3) for a, w in zip(f, W) for v in (a, *(w * n))]}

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
            q = R[i]; v = q[:, :3] - T[0, :3]; q = q[(np.linalg.norm(v, axis=1) > 6) & (v @ d < 0)]; b = A(u); b[:, :3] += cote(q[-1], T[0], d) * (np.array([1, .85, .6, .35, .15]) * (len(L) > 1))[:, None]; b[:, 3] = [1.45, 1.42, 1.35, 1.2, .9]; R[i] = joindre(q, b)
        x = np.r_[np.arange(0, 18, 2), s[s > 18.5]]; T = A(x); T[:, 3] = np.interp(x, [0, 3, 12, 18], [.35, .7, r - .2, r]) if len(L) > 1 else np.interp(x, [0, 10], [.8, r]); J[k] = [ecrire(T, g)]
    J['Roots' + B + '.' + c] = [ecrire(q, g) for q in R]

def fourches(J, F, c, g):
    """chaque tronc s'élargit en ses deux divisions, qui courent d'abord côte à côte dans son bout : ni marche ni bout rond"""
    for n, (x, P) in FOURCHES.items():
        k = f'{n.capitalize()} trunk{B}'; r = CALIBRES[k][1][0]; k += '.' + c; T = lire(J[k][0], g); T = T[np.argsort(T[:, 0])]; T = np.vstack([T[T[:, 0] < x], [[*p, r] for p in P]]); s = abscisse(T[:, :3]); L = s[-1]
        A = PchipInterpolator(s, T); D = [(a, f'{a} division of {n} trunk{B}', *DIVISIONS[f'{a} division of {n} trunk{B}']) for a in ('Anterior', 'Posterior')]
        t = unite(T[-1, :3] - T[-2, :3]); e = np.subtract(D[0][3], D[1][3])[:3]; e = unite(e - t * (e @ t))  # sens où elles s'écartent
        for (a0, i, f, w), sg in zip(D, (1, -1)):
            u = np.linspace(L - 9, L, 5); a = A(u); a[:, :3] += e * sg * np.interp(u, [L - 9, L - 2, L], [.3, .85, 1.05])[:, None]; a[:, 3] = 1.15; m = F[f][3:8].copy(); m[:, :3] += cote(w, m[0], unite(m[1, :3] - m[0, :3])) * (np.array([.95, .85, .65, .4, .15]) * (n != 'inferior' or a0 == 'Posterior'))[:, None]; m[:, 3] = [1.1, 1.1, 1.05, .95, .75]
            Z = np.vstack([a, w, m]); s2 = abscisse(Z[:, :3]); J[i + '.' + c] = [ecrire(np.vstack([a, CubicHermiteSpline(s2, Z, pente(s2, Z))(np.linspace(s2[4], s2[6], 9))[1:-1], m]), g)]
        T = np.vstack([T[s < L - 11], A(np.linspace(L - 10, L, 5))]); s = abscisse(T[:, :3]); T[:, 3] = np.interp(s, [s[-1] - 8, s[-1]], [r, .7]); J[k] = [ecrire(T, g)]

def pente(s, Z): D = np.gradient(Z, s, axis=0); D[:, :3] = unite(D[:, :3]); return D

def plexus(J, G, c, troncs=False):
    g = 1 if c == 'l' else -1; A = Artere(G, c); F = {}
    for n, (Y, R) in CALIBRES.items():
        if troncs and B not in n: continue
        J[n + '.' + c] = [caler(t, Y, R) for t in J[n + '.' + c]]
    for n, L in FAISCEAUX.items():
        F[n] = q = contact(A, L); q = q[2:].copy(); s = abscisse(q[:, :3]); q[:, 3] = np.minimum(q[:, 3], np.interp(s, [0, 11], [.95 if n[0] == 'M' else .6, 1.8]))  # il grossit à mesure que ses divisions s'y fondent
        J[n + '.' + c] = [poser(q, *aplatir(A, q), g)]
    fourches(J, F, c, g); racines(J, c, g)
    if troncs: return J
    for n, (L, y) in BRANCHES.items():
        T = J[n + '.' + c]; k = max(range(len(T)), key=lambda k: long(T[k])); b = descend(lire(T[k], g)); q = joindre(contact(A, L), b[b[:, 1] < y]); T[k] = poser(q, *aplatir(A, q), g)
        if n == 'Median nerve': q = contact(A, RACINE_MEDIALE); J[n + '.' + c] = [T[k], poser(q, *aplatir(A, q, 1.25), g)]
    for n, (f, y, P, (_, v, ax)) in PETITES.items():
        T = J[n + '.' + c]; a = 'xyz'.index(ax); k = max(range(len(T)), key=lambda k: long(T[k])); b = descend(lire(T[k], g)); b = b[int(np.argmax(b[:, a] < v)):]; q = F[f]; s = np.abs(q[:, 1] - y).argmin(); r = min(b[0, 3], .7)
        p = np.vstack([[[*q[s, :3], r]]] + ([P] if P else [])); d = unite(q[min(s + 2, len(q) - 1), :3] - q[s, :3]); T[k] = ecrire(fil(p, d, b), g)
    pectoraux(J, F, A, c, g); return J

def pectoraux(J, F, A, c, g):
    """le latéral naît du faisceau latéral et croise l'artère par devant ; le médial naît du faisceau médial et passe entre l'artère et la veine"""
    n = 'Lateral pectoral nerve.' + c; T = J[n]; q = F['Lateral cord' + B]; d = q[np.abs(q[:, 1] - 1401).argmin()]
    k = min(range(len(T)), key=lambda k: min(np.linalg.norm(lire(T[k], g)[e, :3] - d[:3]) for e in (0, -1)))
    p = np.vstack([[*d[:3], .55], [*A.point(1397.5, 60, .55, .4, 1)[0], .55], [*A.point(1395, 22, .55, .9, 1)[0], .55]]); T[k] = ecrire(fil(p, p[1, :3] - p[0, :3], np.array([[114.4, 1391.6, 1.9, .55], [117.2, 1387.8, 5.8, .55]])), g)  # finit à la fourche de ses deux rameaux
    n = 'Medial pectoral nerve.' + c; T = J[n]; k = max(range(len(T)), key=lambda k: long(T[k])); b = lire(T[k], g); b = b if b[0, 2] < b[-1, 2] else b[::-1]; b = b[int(np.argmax(b[:, 2] > 10)):]; q = F['Medial cord' + B]; d = q[np.abs(q[:, 1] - 1386).argmin()]
    p = np.array([[*d[:3], .5], [*A.point(1387.5, 305, .5, .1, 1)[0], .5], [*A.point(1387.5, 350, .5, .2, 1)[0], .5], [116.3, 1386.2, 1, .5], [118.3, 1383, 6.5, .5]]); T[k] = ecrire(fil(p, p[1, :3] - p[0, :3], b, 1.5), g)

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); troncs = '--troncs' in sys.argv; sys.argv = [a for a in sys.argv if a != '--troncs']; f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8')); G = GeoV(sys.argv[1]); avant = json.dumps(J)
    for c in 'lr': plexus(J, G, c, troncs)
    sauver(J, sys.argv[2] if len(sys.argv) > 2 else f); V = json.loads(avant)
    for n in J:
        if J[n] != V[n]: a, b = (np.vstack([lire(t, 1) for t in X[n]]) for X in (V, J)); print('  %-60s %5.1f mm' % (n, cKDTree(a[:, :3]).query(b[:, :3])[0].max()))
