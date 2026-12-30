"""Pose le plexus brachial sur l'artère axillaire : faisceaux, « M », branches terminales, affinés et aplatis contre elle.

    python outils/tubes/plexus.py DOSSIER [SORTIE]     DOSSIER : géométrie affichée, artère déjà posée (outils/vaisseaux/aligner.py)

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
  'Lateral cord' + B: [[1403, 150, 1.2, 2.6], [1400, 130, 1.6, 1.4], [1396, 106, 1.75, .4], [1392, 90, 1.75, None], [1388, 78, 1.6, None], [1385, 70, 1.25, None]],
  'Medial cord' + B: [[1404, 170, 1.2, .5], [1400, 182, 1.5, .1], [1397, 210, 1.7, None], [1393.5, 244, 1.75, None], [1390, 264, 1.75, None], [1386, 270, 1.7, None], [1382.5, 270, 1.5, None], [1380, 270, 1.2, None]],
  'Posterior cord' + B: [[1403, 162, 1.3, 3.4], [1399, 164, 1.65, 1.4], [1395, 168, 1.8, None], [1390, 175, 1.8, None], [1386, 180, 1.7, None], [1383, 180, 1.4, None]],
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
# divisions : elles gardent leur tracé jusqu'à x, puis entrent dans l'axe de leur faisceau
DIVISIONS = {'Anterior division of superior trunk' + B: ('Lateral cord' + B, 91.6), 'Anterior division of middle trunk' + B: ('Lateral cord' + B, 89), 'Anterior division of inferior trunk' + B: ('Medial cord' + B, 87.5),
  'Posterior division of superior trunk' + B: ('Posterior cord' + B, 92), 'Posterior division of middle trunk' + B: ('Posterior cord' + B, 91), 'Posterior division of inferior trunk' + B: ('Posterior cord' + B, 89.5)}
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

def plexus(J, G, c):
    g = 1 if c == 'l' else -1; A = Artere(G, c); F = {}
    for n, (Y, R) in CALIBRES.items(): J[n + '.' + c] = [caler(t, Y, R) for t in J[n + '.' + c]]
    for n, L in FAISCEAUX.items(): F[n] = q = contact(A, L); J[n + '.' + c] = [poser(q, *aplatir(A, q), g)]
    for n, (f, x) in DIVISIONS.items():
        q = lire(J[n + '.' + c][0], g); q = q[np.argsort(q[:, 0])]; q = q[(q[:, 0] < x) | (np.arange(len(q)) < 2)]; m = F[f][2:5].copy(); m[:, 3] = 1.05; J[n + '.' + c] = [ecrire(joindre(q, m), g)]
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
    sys.stdout.reconfigure(encoding='utf8'); f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8')); G = GeoV(sys.argv[1]); avant = json.dumps(J)
    for c in 'lr': plexus(J, G, c)
    sauver(J, sys.argv[2] if len(sys.argv) > 2 else f); V = json.loads(avant)
    for n in J:
        if J[n] != V[n]: a, b = (np.vstack([lire(t, 1) for t in X[n]]) for X in (V, J)); print('  %-60s %5.1f mm' % (n, cKDTree(a[:, :3]).query(b[:, :3])[0].max()))
